const index = document.querySelector('#index');
const detail = document.querySelector('#detail');
const search = document.querySelector('#search');
const audioOnly = document.querySelector('#audio-only');
const count = document.querySelector('#catalog-count');
const facetPanel = document.querySelector('#catalog-filters');
const facetCount = document.querySelector('#facet-count');
const clearFacets = document.querySelector('#clear-facets');
const filters = {
  entryType: document.querySelector('#entry-type-filter'),
  rhythm: document.querySelector('#rhythm-filter'),
  sound: document.querySelector('#sound-filter'),
};

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function drawRecord() {
  const canvas = document.querySelector('#grooves');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.fillStyle = '#262a23';
  ctx.fillRect(0, 0, width, height);
  for (let y = 17; y < height; y += 15) {
    for (let x = 14; x < width; x += 15) {
      ctx.fillStyle = 'rgba(216,231,171,.14)';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.translate(373, 254);
  for (let r = 9; r < 268; r += 3) {
    const wobble = Math.sin(r * .14) * 4 + Math.cos(r * .42) * 2;
    const highlight = Math.abs(Math.sin(r * .063));
    ctx.beginPath();
    for (let i = 0; i <= 400; i++) {
      const a = i / 400 * 2 * Math.PI;
      const radius = r + wobble * Math.sin(3 * a + r * .023) + Math.sin(a * 7) * r * .014;
      const x = Math.cos(a) * radius * 1.045;
      const y = Math.sin(a) * radius * .92;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(${162 + 34 * highlight},${186 + 32 * highlight},${83 + 27 * highlight},${.26 + .56 * highlight})`;
    ctx.lineWidth = 1.15;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, 2 * Math.PI);
  ctx.fillStyle = '#d7f569';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, 2 * Math.PI);
  ctx.fillStyle = '#262a23';
  ctx.fill();
}

function genreLink(genre, className) {
  const link = element('a', className);
  link.href = `#${genre.id}`;
  link.append(element('span', '', genre.name));
  if (className === 'genre-link' && genre.english !== genre.name) {
    link.append(element('span', 'english', genre.english));
  }
  return link;
}

function limitPreview(player, end) {
  function stopAtEnd() {
    if (player.currentTime < end) return;
    player.pause();
    if (player.currentTime > end) player.currentTime = end;
  }
  player.addEventListener('seeking', stopAtEnd);
  player.addEventListener('timeupdate', stopAtEnd);
  player.addEventListener('play', () => {
    if (player.currentTime >= end - 0.1) player.currentTime = 0;
  });
}

function trackCard(genre, track) {
  const song = genre.song;
  if (!song) return element('p', 'track-pending', '样曲待制作');
  const card = element('section', 'track');
  card.setAttribute('aria-label', '样曲');
  const mark = element('span', 'track-mark', '♫');
  mark.setAttribute('aria-hidden', 'true');
  const title = element('div');
  title.append(element('p', 'song-title', song.title));
  const type = song.mode === 'instrumental' ? '器乐' : '人声';
  title.append(element('p', 'song-type', `由 Mureka AI 生成 · ${type}`));
  card.append(mark, title);
  if (!track) {
    card.append(element('p', 'track-status', '试听文件尚未上架，制作提示和歌词见下方。'));
    return card;
  }
  const player = element('audio');
  const source = `./audio/${genre.id}.mp3`;
  const end = track.previewEndSeconds;
  player.src = end ? `${source}#t=0,${end}` : source;
  player.controls = true;
  player.preload = 'none';
  player.setAttribute('aria-label', `播放《${song.title}》`);
  if (end) limitPreview(player, end);
  player.addEventListener('error', () => {
    if (!card.querySelector('.playback-error')) {
      card.append(element('p', 'playback-error', '暂时无法播放。请刷新页面后再试。'));
    }
  });
  card.append(player);
  if (end) {
    const original = element('a', 'track-original', '打开含片尾标识的原版');
    original.href = source;
    original.target = '_blank';
    original.rel = 'noopener';
    card.append(original);
  }
  return card;
}

function relatedSection(links) {
  const block = element('section', 'related-block');
  const list = element('ul', 'related');
  for (const { genre, label, note } of links) {
    const item = element('li');
    const heading = element('div', 'relation-heading');
    heading.append(element('span', 'relation-label', label), genreLink(genre, ''));
    item.append(heading, element('p', 'relation-note', note));
    list.append(item);
  }
  block.append(element('h4', '', '风格之间的联系'), list);
  return block;
}

function subtypeSection(children) {
  const section = element('section', 'related-block');
  const list = element('ul', 'subtype-list');
  for (const child of children) {
    const item = element('li');
    item.append(genreLink(child, ''));
    list.append(item);
  }
  section.append(element('h4', '', '直接子类'), list);
  return section;
}

function sourceList(sources) {
  const group = element('details', 'details-notes');
  const list = element('ul', 'reference-list');
  const seenUrls = new Set();
  for (const { label, url } of sources) {
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    const item = element('li');
    const link = element('a', '', label);
    link.href = url;
    item.append(link);
    list.append(item);
  }
  group.append(element('summary', '', '查阅资料'), list);
  return group;
}

function facetTags(genre, facets, applyFacet) {
  const group = element('ul', 'tags facet-tags');
  group.setAttribute('aria-label', '可筛选的声音特征');
  for (const axis of ['rhythm', 'sound']) {
    for (const id of genre[axis]) {
      const item = element('li');
      const label = facets[axis].get(id);
      const tag = element('button', '', label);
      tag.type = 'button';
      tag.setAttribute('aria-label', `筛选${label}`);
      tag.addEventListener('click', () => applyFacet(axis, id));
      item.append(tag);
      group.append(item);
    }
  }
  return group;
}

function renderDetail(genre, { track, relations, facets, applyFacet, ancestors, children }) {
  const { family, section, song } = genre;
  const path = element('nav', 'breadcrumb', `${section.name} / ${family.name}`);
  path.setAttribute('aria-label', '分类路径');
  for (const ancestor of ancestors) path.append(' / ', genreLink(ancestor, ''));
  const heading = element('h3', '', genre.name);
  heading.tabIndex = -1;
  const description = element('p', 'genre-description', genre.description);
  const metadata = element('dl', 'meta');
  const fields = [['类型', facets.entryType.get(genre.entryType)], ['起源或主要场景', genre.origin], ['时期', genre.era]];
  if (genre.aliases.length) fields.push(['别名', genre.aliases.join(' / ')]);
  for (const [label, value] of fields) {
    const pair = element('div');
    pair.append(element('dt', '', label), element('dd', '', value));
    metadata.append(pair);
  }
  const listen = element('ul', 'tags');
  for (const point of genre.listen) listen.append(element('li', '', point));
  const content = [path, heading];
  if (genre.english !== genre.name) content.push(element('p', 'subtitle', genre.english));
  else heading.style.marginBottom = '16px';
  content.push(description, metadata, element('p', 'listen-title', '听辨线索'), listen);
  const tags = facetTags(genre, facets, applyFacet);
  if (tags.childElementCount) content.push(tags);
  if (song || !children.length) content.push(trackCard(genre, track));
  if (children.length) content.push(subtypeSection(children));
  if (relations.length) content.push(relatedSection(relations));
  if (song) {
    const notes = element('details', 'details-notes');
    notes.append(element('summary', '', song.lyrics ? '制作提示与原始歌词' : '制作提示'), element('p', '', song.prompt));
    if (song.lyrics) notes.append(element('pre', '', song.lyrics));
    content.push(notes);
  }
  const sources = [...(genre.sources ?? []), ...family.sources];
  if (sources.length) content.push(sourceList(sources));
  detail.replaceChildren(...content);
}

async function loadJSON(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function searchable(text) {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[-‐‑–—]+/g, ' ');
}

async function start() {
  const [{ sections, families, relations, facets }, tracks] = await Promise.all([
    loadJSON('./data/taxonomy.json?v=23'), loadJSON('./data/tracks.json?v=17'),
  ]);
  const facetLabels = Object.fromEntries(Object.entries(facets).map(([axis, choices]) =>
    [axis, new Map(choices.map(({ id, label }) => [id, label]))]));
  for (const [axis, select] of Object.entries(filters)) {
    select.add(new Option('全部', ''));
    for (const [id, label] of facetLabels[axis]) select.add(new Option(label, id));
  }
  facetPanel.hidden = false;
  const sectionById = new Map(sections.map(section => [section.id, section]));
  const genres = new Map();
  for (const family of families) {
    const section = sectionById.get(family.section);
    for (const genre of family.genres) {
      const words = [section.name, family.name, family.english, genre.id, genre.name, genre.english,
        ...genre.aliases, genre.description, genre.origin, genre.era, ...genre.listen,
        facetLabels.entryType.get(genre.entryType), ...genre.rhythm.map(id => facetLabels.rhythm.get(id)),
        ...genre.sound.map(id => facetLabels.sound.get(id))];
      genres.set(genre.id, { ...genre, family, section, searchText: searchable(words.join(' ')) });
    }
  }
  const childrenByParent = new Map();
  for (const genre of genres.values()) {
    if (!genre.parent) continue;
    if (!childrenByParent.has(genre.parent)) childrenByParent.set(genre.parent, []);
    childrenByParent.get(genre.parent).push(genre);
  }

  function ancestorsOf(genre) {
    const ancestors = [];
    for (let parent = genres.get(genre.parent); parent; parent = genres.get(parent.parent)) ancestors.unshift(parent);
    return ancestors;
  }

  const linksByGenre = new Map(Array.from(genres.keys(), id => [id, []]));
  for (const { from, to, kind, note } of relations) {
    const isInfluence = kind === 'influence';
    linksByGenre.get(from).push({ genre: genres.get(to), label: isInfluence ? '影响了' : '对照听', note });
    linksByGenre.get(to).push({ genre: genres.get(from), label: isInfluence ? '受其影响' : '对照听', note });
  }
  const openFamilies = new Set();
  const openBranches = new Set();
  const label = `${sections.length} 个分区 · ${families.length} 个家族 · ${genres.size} 个条目 · ${Object.keys(tracks).length} 首试听`;
  let selected = null;

  function renderGenre(genre, { matches, visible, filtering }) {
    const item = element('li');
    const row = element('div', 'genre-row');
    const link = genreLink(genre, 'genre-link');
    if (genre.id === selected) link.setAttribute('aria-current', 'true');
    if (!matches.has(genre.id)) {
      link.classList.add('genre-context');
      link.append(element('span', 'visually-hidden', '（匹配条目的上级）'));
    }
    row.append(link);
    item.append(row);

    const children = childrenByParent.get(genre.id)?.filter(child => visible.has(child.id));
    if (children?.length) {
      const childList = element('ul', 'genre-children');
      childList.id = `children-${genre.id}`;
      for (const child of children) childList.append(renderGenre(child, { matches, visible, filtering }));
      const toggle = element('button', 'branch-toggle');
      toggle.type = 'button';
      toggle.setAttribute('aria-controls', childList.id);
      const setOpen = (open) => {
        childList.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', `${open ? '收起' : '展开'}${genre.name}的子类`);
        toggle.textContent = open ? '−' : '+';
      };
      setOpen(filtering || openBranches.has(genre.id));
      toggle.addEventListener('click', () => {
        const open = childList.hidden;
        setOpen(open);
        if (open) openBranches.add(genre.id);
        else openBranches.delete(genre.id);
      });
      row.prepend(toggle);
      item.append(childList);
    }
    return item;
  }

  function renderIndex() {
    const terms = searchable(search.value).trim().split(/\s+/).filter(Boolean);
    const { value: entryType } = filters.entryType;
    const { value: rhythm } = filters.rhythm;
    const { value: sound } = filters.sound;
    const activeFacets = [entryType, rhythm, sound].filter(Boolean).length;
    const filtering = terms.length > 0 || audioOnly.checked || activeFacets > 0;
    facetCount.textContent = activeFacets ? `已选 ${activeFacets} 项` : '';
    clearFacets.hidden = activeFacets === 0;
    const sectionGroups = new Map(sections.map(section => [section.id, []]));
    let visibleCount = 0;
    for (const family of families) {
      const matching = family.genres.filter(genre =>
        (!audioOnly.checked || tracks[genre.id]) && (!entryType || genre.entryType === entryType) &&
        (!rhythm || genre.rhythm.includes(rhythm)) && (!sound || genre.sound.includes(sound)) &&
        terms.every(term => genres.get(genre.id).searchText.includes(term)));
      if (!matching.length) continue;
      visibleCount += matching.length;
      const group = element('details', 'family');
      group.style.setProperty('--family', family.color);
      group.open = filtering || openFamilies.has(family.id);
      group.addEventListener('toggle', () => {
        if (filtering || !group.isConnected) return;
        if (group.open) openFamilies.add(family.id);
        else openFamilies.delete(family.id);
      });
      const summary = element('summary');
      summary.append(element('span', 'family-dot'), element('span', '', family.name), element('span', 'family-en', family.english));
      const list = element('ul');
      const matches = new Set(matching.map(genre => genre.id));
      const visible = new Set(matches);
      for (const genre of matching) {
        for (const ancestor of ancestorsOf(genre)) visible.add(ancestor.id);
      }
      for (const genre of family.genres) {
        if (!genre.parent && visible.has(genre.id)) list.append(renderGenre(genres.get(genre.id), { matches, visible, filtering }));
      }
      group.append(summary, element('p', 'family-description', family.description), list);
      sectionGroups.get(family.section).push(group);
    }
    const groups = [];
    for (const section of sections) {
      const matches = sectionGroups.get(section.id);
      if (!matches.length) continue;
      const group = element('section', 'catalog-section');
      group.append(element('h3', 'catalog-section-title', section.name), ...matches);
      groups.push(group);
    }
    count.textContent = filtering ? `${visibleCount} 个匹配条目` : label;
    index.replaceChildren(...(groups.length ? groups : [element('p', 'empty', '没有匹配条目。试试其他关键词或调整筛选条件。')]));
  }

  function applyFacet(axis, id) {
    search.value = '';
    filters[axis].value = id;
    facetPanel.open = true;
    renderIndex();
    filters[axis].focus();
  }

  function select(id, focus = false) {
    const genre = genres.get(id);
    if (!genre) return;
    if (selected !== id) {
      selected = id;
      const ancestors = ancestorsOf(genre);
      const children = childrenByParent.get(id) ?? [];
      openFamilies.add(genre.family.id);
      for (const ancestor of ancestors) openBranches.add(ancestor.id);
      if (children.length) openBranches.add(id);
      renderIndex();
      renderDetail(genre, {
        track: tracks[id], relations: linksByGenre.get(id), facets: facetLabels, applyFacet, ancestors, children,
      });
    }
    if (focus) detail.querySelector('h3').focus();
  }

  const initial = location.hash.slice(1);
  select(genres.has(initial) ? initial : 'swing');
  if (genres.has(initial)) detail.scrollIntoView({ behavior: 'instant', block: 'start' });
  search.addEventListener('input', renderIndex);
  audioOnly.addEventListener('change', renderIndex);
  facetPanel.addEventListener('change', renderIndex);
  clearFacets.addEventListener('click', () => {
    for (const select of Object.values(filters)) select.value = '';
    renderIndex();
    filters.entryType.focus();
  });
  window.addEventListener('hashchange', () => select(location.hash.slice(1) || 'swing'));
  document.querySelector('.atlas-grid').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const id = link.hash.slice(1);
    if (!genres.has(id)) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    select(id, true);
  });
}

drawRecord();
start().catch(() => {
  detail.replaceChildren(element('p', 'loading', '目录加载失败。请刷新页面后再试。'));
});
