import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';

const docs = new URL('../docs/', import.meta.url);
const readJSON = (name) => JSON.parse(readFileSync(new URL(`data/${name}.json`, docs), 'utf8'));
const { sections, families, relations, facets } = readJSON('taxonomy');
const tracks = readJSON('tracks');

function byId(entries, context) {
  const index = new Map();
  for (const entry of entries) {
    assert.match(entry.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `Invalid ID in ${context}`);
    assert(!index.has(entry.id), `Duplicate ID in ${context}: ${entry.id}`);
    index.set(entry.id, entry);
  }
  return index;
}

function validateSources(sources) {
  for (const { label, url } of sources) {
    assert(label && new URL(url).protocol === 'https:', `Invalid source: ${url}`);
  }
}

const sectionsById = byId(sections, 'sections');
const familiesById = byId(families, 'families');
const entriesById = byId(families.flatMap((family) => family.genres), 'entries');
const entryTypes = byId(facets.entryType, 'entry types');
const soundFacets = byId(facets.sound, 'sound facets');
const rhythmFacets = byId(facets.rhythm, 'rhythm facets');
for (const option of [...entryTypes.values(), ...soundFacets.values(), ...rhythmFacets.values()]) {
  assert(option.label, `Missing facet label: ${option.id}`);
}
assert.deepEqual(new Set(families.map((family) => family.section)), new Set(sectionsById.keys()),
  'Each section must exist and contain a family');

const parents = new Map();
for (const family of families) {
  assert(family.genres.length > 0, `Empty family: ${family.id}`);
  const entriesInFamily = new Set(family.genres.map((entry) => entry.id));
  validateSources(family.sources);
  for (const entry of family.genres) {
    assert(entry.name && entry.english && entry.description && entry.origin && entry.era && entry.listen.length,
      `Missing catalog information: ${entry.id}`);
    assert(Array.isArray(entry.aliases), `Missing aliases array: ${entry.id}`);
    assert(entryTypes.has(entry.entryType), `Unknown entry type for ${entry.id}: ${entry.entryType}`);
    if (entry.parent !== undefined) {
      assert(entriesInFamily.has(entry.parent) && entry.id !== entry.parent,
        `Invalid parent for ${entry.id}: ${entry.parent}`);
      parents.set(entry.id, [entry.parent]);
    }
    assert(entry.sources?.length || family.sources.length, `Missing sources for ${entry.id}`);
    validateSources(entry.sources ?? []);
    for (const [axis, allowed] of [['rhythm', rhythmFacets], ['sound', soundFacets]]) {
      assert(Array.isArray(entry[axis]), `Missing ${axis} list: ${entry.id}`);
      assert.equal(new Set(entry[axis]).size, entry[axis].length, `Repeated ${axis} for ${entry.id}`);
      for (const id of entry[axis]) assert(allowed.has(id), `Unknown ${axis} for ${entry.id}: ${id}`);
    }
  }
}

const relationKeys = new Set();
const influences = new Map(Array.from(entriesById.keys(), (id) => [id, []]));
for (const { from, to, kind, note } of relations) {
  assert(entriesById.has(from) && entriesById.has(to) && from !== to, `Broken relation: ${from} → ${to}`);
  assert(kind === 'influence' || kind === 'compare', `Unknown relation type: ${kind}`);
  assert(note, `Missing relation explanation: ${from} → ${to}`);
  const key = [kind, ...[from, to].sort()].join(':');
  assert(!relationKeys.has(key), `Repeated relation: ${key}`);
  relationKeys.add(key);
  if (kind === 'influence') influences.get(from).push(to);
}

function assertAcyclic(edges, label) {
  const visited = new Set();
  function visit(id, path) {
    assert(!path.has(id), `${label} cycle through ${[...path, id].join(' → ')}`);
    if (visited.has(id)) return;
    path.add(id);
    for (const target of edges.get(id) ?? []) visit(target, path);
    path.delete(id);
    visited.add(id);
  }
  for (const id of edges.keys()) visit(id, new Set());
}
assertAcyclic(parents, 'Parent');
assertAcyclic(influences, 'Influence');

const audio = new URL('audio/', docs);
const trackIds = Object.keys(tracks);
assert.deepEqual(new Set(readdirSync(audio).filter((name) => name.endsWith('.mp3'))),
  new Set(trackIds.map((id) => `${id}.mp3`)), 'Audio files and the track manifest differ');
for (const id of trackIds) {
  assert(entriesById.get(id)?.song?.title, `Missing song metadata for ${id}`);
  const { durationSeconds, previewEndSeconds } = tracks[id];
  assert(durationSeconds > 0, `Missing track duration for ${id}`);
  if (previewEndSeconds !== undefined) {
    assert(Number.isFinite(previewEndSeconds) && previewEndSeconds > 0 && previewEndSeconds < durationSeconds,
      `Invalid preview end for ${id}: ${previewEndSeconds}`);
  }
  assert(statSync(new URL(`${id}.mp3`, audio)).size > 0, `Empty audio file for ${id}`);
}
console.log(`${sectionsById.size} sections, ${familiesById.size} families, ${entriesById.size} entries, ${parents.size} parent links, ${relations.length} associations, ${trackIds.length} tracks validated.`);
