const index = document.querySelector('#index');
const detail = document.querySelector('#detail');
const search = document.querySelector('#search');
const count = document.querySelector('#catalog-count');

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

function trackCard(genre, track) {
  const song = genre.song;
  const card = element('section', 'track');
  card.setAttribute('aria-label', '样曲');
  const mark = element('span', 'track-mark', '♫');
  mark.setAttribute('aria-hidden', 'true');
  const title = element('div');
  title.append(element('p', 'song-title', song.title));
  const type = song.mode === 'instrumental' ? '器乐' : '人声';
  title.append(element('p', 'song-type', `MUREKA · ${type}`));
  card.append(mark, title);
  if (!track) {
    card.append(element('p', 'track-status', '试听文件尚未上架，制作提示和歌词见下方。'));
    return card;
  }
  const player = element('audio');
  player.src = `./audio/${genre.id}.mp3`;
  player.controls = true;
  player.preload = 'none';
  player.setAttribute('aria-label', `播放《${song.title}》`);
  player.addEventListener('error', () => {
    if (!card.querySelector('.playback-error')) {
      card.append(element('p', 'playback-error', '暂时无法播放。请刷新页面后再试。'));
    }
  });
  card.append(player);
  return card;
}

function renderDetail(genre, genres, tracks) {
  const { family, song } = genre;
  const path = element('p', 'breadcrumb', `音乐 / ${family.name}`);
  const heading = element('h3', '', genre.name);
  heading.tabIndex = -1;
  const description = element('p', 'genre-description', genre.description);
  const metadata = element('dl', 'meta');
  for (const [label, value] of [['起源', genre.origin], ['时期', genre.era]]) {
    const pair = element('div');
    pair.append(element('dt', '', label), element('dd', '', value));
    metadata.append(pair);
  }
  const listen = element('ul', 'tags');
  for (const point of genre.listen) listen.append(element('li', '', point));
  const related = element('section', 'related-block');
  const relatedLinks = element('ul', 'related');
  for (const id of genre.related) {
    const item = element('li');
    item.append(genreLink(genres.get(id), ''));
    relatedLinks.append(item);
  }
  related.append(element('h4', '', '相关风格'), relatedLinks);
  const notes = element('details', 'details-notes');
  notes.append(element('summary', '', song.lyrics ? '制作提示与原始歌词' : '制作提示'), element('p', '', song.prompt));
  if (song.lyrics) notes.append(element('pre', '', song.lyrics));
  const content = [path, heading];
  if (genre.english !== genre.name) content.push(element('p', 'subtitle', genre.english));
  else heading.style.marginBottom = '16px';
  content.push(description, metadata, element('p', 'listen-title', '听辨线索'), listen,
    trackCard(genre, tracks[genre.id]), related, notes);
  detail.replaceChildren(...content);
}

async function loadJSON(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function start() {
  const [{ families }, tracks] = await Promise.all([
    loadJSON('./data/taxonomy.json'), loadJSON('./data/tracks.json'),
  ]);
  const genres = new Map(families.flatMap(family => family.genres.map(genre => [genre.id, { ...genre, family }])));
  const openFamilies = new Set();
  const label = `${families.length} 个曲风家族 · ${genres.size} 种子风格 · ${Object.keys(tracks).length} 首试听`;
  let selected = null;

  function renderIndex() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const sections = [];
    let visibleCount = 0;
    for (const family of families) {
      const matching = family.genres.filter(genre => {
        const words = [family.name, family.english, genre.id, genre.name, genre.english,
          genre.description, genre.origin, genre.era, ...genre.listen].join(' ').toLowerCase();
        return terms.every(term => words.includes(term));
      });
      if (!matching.length) continue;
      visibleCount += matching.length;
      const group = element('details', 'family');
      group.style.setProperty('--family', family.color);
      group.open = terms.length > 0 || openFamilies.has(family.id);
      group.addEventListener('toggle', () => {
        if (terms.length) return;
        if (group.open) openFamilies.add(family.id);
        else openFamilies.delete(family.id);
      });
      const summary = element('summary');
      summary.append(element('span', 'family-dot'), element('span', '', family.name), element('span', 'family-en', family.english));
      const list = element('ul');
      for (const genre of matching) {
        const item = element('li');
        const link = genreLink(genre, 'genre-link');
        if (genre.id === selected) link.setAttribute('aria-current', 'true');
        item.append(link);
        list.append(item);
      }
      group.append(summary, element('p', 'family-description', family.description), list);
      sections.push(group);
    }
    count.textContent = terms.length ? `${visibleCount} 种匹配风格` : label;
    index.replaceChildren(...(sections.length ? sections : [element('p', 'empty', '没有匹配风格。试试“爵士”或“合成器”。')]));
  }

  function select(id, focus = false) {
    const genre = genres.get(id);
    if (!genre) return;
    if (selected !== id) {
      selected = id;
      openFamilies.add(genre.family.id);
      renderIndex();
      renderDetail(genre, genres, tracks);
    }
    if (focus) detail.querySelector('h3').focus();
  }

  const initial = location.hash.slice(1);
  select(genres.has(initial) ? initial : 'swing');
  if (genres.has(initial)) detail.scrollIntoView({ behavior: 'instant', block: 'start' });
  search.addEventListener('input', renderIndex);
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
