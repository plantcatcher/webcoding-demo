/* ============================================================
   STREAMROW — all interactions: hero rotation, rows, cards,
   my-list, mock video player, toasts, nav scroll.
   ============================================================ */
'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- DATA ---------------- */
const TITLES = [
  { id: 'neon-harbor',   name: 'Neon Harbor',      genre: 'Sci-Fi',       year: 2026, seasons: '2 Seasons', rating: 'TV-MA', score: 97, pat: 'grid',    glyph: '🌃', c1: '#1a0f2e', c2: '#ff2d78', desc: 'In a rain-slick port city run on smuggled light, a disgraced signal pirate discovers a broadcast that can rewrite memories — and everyone wants the frequency.' },
  { id: 'ashfall',       name: 'Ashfall Dynasty',  genre: 'Drama',        year: 2026, seasons: '1 Season',  rating: 'TV-MA', score: 95, pat: 'beams',   glyph: '🏔️', c1: '#2b0e0e', c2: '#ff6a3d', desc: 'Three generations of a firefighting dynasty feud over land, legacy and the one winter the mountain fought back.' },
  { id: 'starlight-ramen', name: 'Starlight Ramen', genre: 'Comedy',      year: 2026, seasons: '3 Seasons', rating: 'TV-PG', score: 92, pat: 'sun',     glyph: '🍜', c1: '#33200a', c2: '#ffd65a', desc: 'A night-shift noodle shop that only opens for astronauts, insomniacs and heartbroken chefs. Best broth this side of the stratosphere.' },
  { id: 'hollow-crown',  name: 'The Hollow Crown of Eldermere', genre: 'Fantasy', year: 2025, seasons: '2 Seasons', rating: 'TV-14', score: 91, pat: 'moon', glyph: '👑', c1: '#101b33', c2: '#5f7fff' },
  { id: 'orbital',       name: 'Orbital',          genre: 'Thriller',     year: 2026, seasons: '1 Season',  rating: 'TV-MA', score: 94, pat: 'orbs',    glyph: '🛰️', c1: '#060d1f', c2: '#6de0ff' },
  { id: 'paper-koi',     name: 'Paper Koi',        genre: 'Anime',        year: 2025, seasons: '1 Season',  rating: 'TV-PG', score: 96, pat: 'waves',   glyph: '🎏', c1: '#3d1030', c2: '#ff8ab8' },
  { id: 'midnight-cartographer', name: 'The Midnight Cartographer', genre: 'Mystery', year: 2025, seasons: '2 Seasons', rating: 'TV-14', score: 89, pat: 'dots', glyph: '🗺️', c1: '#0d1f16', c2: '#4ee1a0' },
  { id: 'salt-cinder',   name: 'Salt & Cinder',    genre: 'Drama',        year: 2024, seasons: '4 Seasons', rating: 'TV-MA', score: 90, pat: 'stripes', glyph: '🔥', c1: '#26130c', c2: '#e0803d' },
  { id: 'quantum-hearts', name: 'Quantum Hearts',  genre: 'Comedy',       year: 2026, seasons: '1 Season',  rating: 'TV-14', score: 87, pat: 'orbs',    glyph: '💘', c1: '#2b0b28', c2: '#c23bff' },
  { id: 'deep-static',   name: 'Deep Static',      genre: 'Documentary',  year: 2025, seasons: 'Limited Series', rating: 'TV-PG', score: 93, pat: 'noise', glyph: '📡', c1: '#0a1626', c2: '#3d9fff' },
  { id: 'clockwork-manor', name: 'Clockwork Manor', genre: 'Mystery',     year: 2026, seasons: '1 Season',  rating: 'TV-PG', score: 88, pat: 'tri',     glyph: '🕰️', c1: '#241a08', c2: '#d9a441' },
  { id: 'mecha-requiem', name: 'Mecha Requiem',    genre: 'Anime',        year: 2026, seasons: '2 Seasons', rating: 'TV-14', score: 95, pat: 'grid',    glyph: '🤖', c1: '#14060f', c2: '#ff3d6e' },
  { id: 'glass-house',   name: 'The Glass House',  genre: 'Thriller',     year: 2025, seasons: '3 Seasons', rating: 'TV-MA', score: 86, pat: 'beams',   glyph: '🏛️', c1: '#0c1a1a', c2: '#3dd9c1' },
  { id: 'prairie',       name: 'Prairie of Lost Stars', genre: 'Documentary', year: 2026, seasons: 'Limited Series', rating: 'TV-G', score: 91, pat: 'moon', glyph: '🌾', c1: '#0e1c33', c2: '#7f9fff' },
  { id: 'static-bloom',  name: 'Static Bloom',     genre: 'Sci-Fi',       year: 2025, seasons: '1 Season',  rating: 'TV-14', score: 84, pat: 'dots',    glyph: '🌸', c1: '#1c0d24', c2: '#b06bff' },
  { id: 'whiteout-pass', name: 'Whiteout Pass',    genre: 'Thriller',     year: 2024, seasons: '2 Seasons', rating: 'TV-MA', score: 88, pat: 'noise',   glyph: '❄️', c1: '#12222e', c2: '#a8d8ff' },
  { id: 'culinary-heist', name: 'The Last Culinary Heist', genre: 'Comedy', year: 2026, seasons: '1 Season', rating: 'TV-PG', score: 90, pat: 'sun',     glyph: '🥘', c1: '#241005', c2: '#ff9a3d' },
  { id: 'violet-frequency', name: 'Violet Frequency', genre: 'Drama',     year: 2025, seasons: '2 Seasons', rating: 'TV-14', score: 85, pat: 'waves',   glyph: '📻', c1: '#190b33', c2: '#8a6bff' },
];
const byId = Object.fromEntries(TITLES.map(t => [t.id, t]));

const HERO_IDS = ['neon-harbor', 'ashfall', 'starlight-ramen'];
const HERO_ART = { 'neon-harbor': 'neon', 'ashfall': 'ashfall', 'starlight-ramen': 'ramen' };
const HERO_HUE = { 'neon-harbor': '#6de0ff', 'ashfall': '#ffb03d', 'starlight-ramen': '#ffd65a' };

const TRENDING = ['orbital', 'mecha-requiem', 'neon-harbor', 'salt-cinder', 'clockwork-manor', 'paper-koi', 'whiteout-pass', 'starlight-ramen', 'deep-static', 'quantum-hearts'];
const CONTINUE = [
  { id: 'ashfall', pct: 72, left: 'S1 E5 · 18m left' },
  { id: 'paper-koi', pct: 34, left: 'S1 E3 · 41m left' },
  { id: 'orbital', pct: 91, left: 'S1 E8 · 6m left' },
  { id: 'midnight-cartographer', pct: 12, left: 'S2 E1 · 52m left' },
  { id: 'glass-house', pct: 58, left: 'S3 E4 · 24m left' },
  { id: 'violet-frequency', pct: 44, left: 'S1 E6 · 30m left' },
];
const TOP10 = ['neon-harbor', 'mecha-requiem', 'orbital', 'ashfall', 'paper-koi', 'clockwork-manor', 'starlight-ramen', 'culinary-heist', 'whiteout-pass', 'deep-static'];
const ORIGINALS = ['neon-harbor', 'ashfall', 'starlight-ramen', 'mecha-requiem', 'culinary-heist', 'prairie', 'clockwork-manor', 'static-bloom'];
const GENRE_ROWS = [
  { label: 'Sci-Fi & Beyond', match: t => t.genre === 'Sci-Fi' },
  { label: 'Anime Nights', match: t => t.genre === 'Anime' },
  { label: 'Thrillers & Mysteries', match: t => ['Thriller', 'Mystery'].includes(t.genre) },
  { label: 'Documentaries', match: t => t.genre === 'Documentary' },
];

const state = { myList: new Set(), liked: new Set(), heroIndex: 0 };

/* ---------------- HELPERS ---------------- */
const $ = s => document.querySelector(s);
const toastEl = $('#toast');
let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* ---------------- CARD RENDERING ---------------- */
function cardHTML(t, opts = {}) {
  const wide = opts.wide ? ' wide' : '';
  const newTag = (t.year >= 2026 && !opts.hideNew) ? '<span class="new-tag">NEW</span>' : '';
  const topTag = t.score >= 94 ? '<span class="top-tag">TOP RATED</span>' : '';
  const cw = opts.cw ? `<div class="cw-bar"><i style="width:${opts.cw.pct}%"></i></div>` : '';
  const cwLabel = opts.cw ? `<div class="cw-label"><span>${esc(opts.cw.left)}</span><span>${opts.cw.pct}%</span></div>` : '';
  const inList = state.myList.has(t.id) ? ' in-list' : '';
  const liked = state.liked.has(t.id) ? ' liked' : '';
  return `
  <article class="card${wide}" data-id="${t.id}" tabindex="0" role="button" aria-label="${esc(t.name)}">
    <div class="poster pat-${t.pat}" style="--c1:${t.c1};--c2:${t.c2}">
      ${newTag}${topTag}
      <div class="glyph" aria-hidden="true">${t.glyph}</div>
      <div class="shade"></div>
      <span class="psub">StreamRow ${t.genre === 'Documentary' ? 'Docs' : 'Series'}</span>
      <h3 class="ptitle">${esc(t.name)}</h3>
      ${cw}
    </div>
    <div class="overlay">
      <div class="ov-actions">
        <button class="ov-btn ov-play" data-act="play" aria-label="Play ${esc(t.name)}">▶</button>
        <button class="ov-btn ov-add${inList}" data-act="add" aria-label="Toggle My List">${state.myList.has(t.id) ? '✓' : '+'}</button>
        <button class="ov-btn ov-like${liked}" data-act="like" aria-label="Like">${liked ? '♥' : '♡'}</button>
      </div>
      <div class="ov-meta"><b>${t.score}% Match</b> · ${t.year} · ${t.rating}</div>
      <div class="ov-genre">${t.genre} · ${t.seasons}</div>
    </div>
    ${cwLabel}
  </article>`;
}

function wireCards(scope) {
  scope.querySelectorAll('.card').forEach(card => {
    const id = card.dataset.id;
    card.addEventListener('click', e => {
      const btn = e.target.closest('[data-act]');
      if (btn) {
        e.stopPropagation();
        const act = btn.dataset.act;
        if (act === 'play') openPlayer(id);
        else if (act === 'add') toggleList(id);
        else if (act === 'like') toggleLike(id);
      } else {
        openPlayer(id);
      }
    });
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target === card) openPlayer(id);
    });
  });
}

/* refresh add/like button states everywhere a title appears */
function refreshCardStates(id) {
  document.querySelectorAll(`.card[data-id="${id}"]`).forEach(card => {
    const add = card.querySelector('[data-act="add"]');
    const like = card.querySelector('[data-act="like"]');
    if (add) {
      add.textContent = state.myList.has(id) ? '✓' : '+';
      add.classList.toggle('in-list', state.myList.has(id));
    }
    if (like) {
      like.textContent = state.liked.has(id) ? '♥' : '♡';
      like.classList.toggle('liked', state.liked.has(id));
    }
  });
  updateHeroListBtn();
}

/* ---------------- ROWS ---------------- */
function buildRow({ key, label, sub, ids, cw, billboard, cls }) {
  const sec = document.createElement('section');
  sec.className = 'row-block reveal' + (cls ? ' ' + cls : '');
  if (key) sec.id = 'row-' + key;
  const cards = cw
    ? cw.map(c => cardHTML(byId[c.id], { wide: true, cw: c, hideNew: true })).join('')
    : ids.map(id => cardHTML(byId[id])).join('');
  let inner;
  if (billboard) {
    inner = ids.map((id, i) => `
      <div class="bill-card">
        <span class="bill-num" aria-hidden="true">${i + 1}</span>
        ${cardHTML(byId[id])}
      </div>`).join('');
  } else {
    inner = cards;
  }
  sec.innerHTML = `
    <div class="row-head"><h2>${esc(label)}</h2>${sub ? `<span class="row-sub">${esc(sub)}</span>` : ''}</div>
    <div class="row-wrap">
      <button class="row-arrow left" aria-label="Scroll left">‹</button>
      <div class="row-scroller">${inner}</div>
      <button class="row-arrow right" aria-label="Scroll right">›</button>
    </div>`;
  return sec;
}

function wireRowArrows(sec) {
  const scroller = sec.querySelector('.row-scroller');
  const left = sec.querySelector('.row-arrow.left');
  const right = sec.querySelector('.row-arrow.right');
  if (!scroller || !left) return;
  const step = () => Math.max(260, scroller.clientWidth * 0.75);
  left.addEventListener('click', () => scroller.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
  right.addEventListener('click', () => scroller.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
  const update = () => {
    left.disabled = scroller.scrollLeft <= 4;
    right.disabled = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 4;
  };
  scroller.addEventListener('scroll', update, { passive: true });
  update();
}

const rowsHost = $('#rows');
const rowDefs = [
  { key: 'trending', label: 'Trending Now', sub: 'What everyone is binging this week', ids: TRENDING },
  { key: 'continue', label: 'Continue Watching', sub: 'Pick up where you left off', cw: CONTINUE },
  { key: 'top10', label: 'Top 10 on StreamRow Today', billboard: true, ids: TOP10, cls: 'billboard' },
  { key: 'originals', label: 'StreamRow Originals', sub: 'Only here. Always ad-free.', ids: ORIGINALS },
  ...GENRE_ROWS.map((g, i) => ({ key: 'genre' + i, label: g.label, ids: TITLES.filter(g.match).map(t => t.id) })),
];
rowDefs.forEach(def => {
  const sec = buildRow(def);
  rowsHost.appendChild(sec);
  wireRowArrows(sec);
  wireCards(sec);
});

/* ---------------- MY LIST ---------------- */
function renderMyListRow() {
  const sec = $('#row-mylist');
  const scroller = $('#myListScroller');
  const count = state.myList.size;
  const badge = $('#listBadge');
  badge.textContent = count;
  badge.classList.toggle('on', count > 0);
  if (count === 0) {
    sec.classList.add('hidden');
    return;
  }
  sec.classList.remove('hidden');
  $('#myListSub').textContent = count + (count === 1 ? ' title saved' : ' titles saved');
  scroller.innerHTML = [...state.myList].map(id => cardHTML(byId[id])).join('');
  wireCards(sec);
  wireRowArrows(sec);
  sec.classList.add('in');
}

function toggleList(id) {
  const t = byId[id];
  if (state.myList.has(id)) {
    state.myList.delete(id);
    toast(`Removed “${t.name}” from My List`);
  } else {
    state.myList.add(id);
    toast(`Added “${t.name}” to My List`);
  }
  renderMyListRow();
  refreshCardStates(id);
}

function toggleLike(id) {
  const t = byId[id];
  if (state.liked.has(id)) {
    state.liked.delete(id);
  } else {
    state.liked.add(id);
    toast(`You liked “${t.name}” — we will recommend more like it`);
  }
  refreshCardStates(id);
}

/* ---------------- HERO ---------------- */
const heroSlides = $('#heroSlides');
const heroContent = $('#heroContent');
const heroIndicator = $('#heroIndicator');
const heroTitle = $('#heroTitle');
const heroMeta = $('#heroMeta');
const heroDesc = $('#heroDesc');

HERO_IDS.forEach((id, i) => {
  const slide = document.createElement('div');
  slide.className = 'hero-slide' + (i === 0 ? ' active' : '');
  slide.dataset.art = HERO_ART[id];
  slide.innerHTML = `<div class="hero-backdrop"></div><div class="ember-drift" style="--hc:${HERO_HUE[id]}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>`;
  heroSlides.appendChild(slide);
});
HERO_IDS.forEach((id, i) => {
  const bar = document.createElement('button');
  bar.className = 'ind-bar' + (i === 0 ? ' active' : '');
  bar.setAttribute('role', 'tab');
  bar.setAttribute('aria-label', 'Feature ' + byId[id].name);
  bar.innerHTML = `<span class="ind-label">${esc(byId[id].name.toUpperCase())}</span><span class="ind-track"><span class="ind-fill"></span></span>`;
  bar.addEventListener('click', () => goHero(i, true));
  heroIndicator.appendChild(bar);
});

function fillHero(id) {
  const t = byId[id];
  heroTitle.textContent = t.name;
  heroMeta.innerHTML = `<span class="score">${t.score}% Match</span><span>${t.year}</span><span class="chip">${t.rating}</span><span>${t.seasons}</span><span class="chip hd">4K HDR</span><span>${t.genre}</span>`;
  heroDesc.textContent = t.desc || '';
  heroContent.dataset.current = id;
  updateHeroListBtn();
}

function updateHeroListBtn() {
  const id = heroContent.dataset.current;
  if (!id) return;
  const btn = $('#heroList');
  const inList = state.myList.has(id);
  btn.classList.toggle('in-list', inList);
  $('#heroListIcon').textContent = inList ? '✓' : '+';
}

function goHero(i, manual) {
  state.heroIndex = i;
  const slides = heroSlides.children;
  [...slides].forEach((s, j) => s.classList.toggle('active', j === i));
  [...heroIndicator.children].forEach((b, j) => {
    b.classList.remove('active');
    if (j === i) {
      // restart CSS progress animation
      void b.offsetWidth;
      b.classList.add('active');
    }
  });
  heroContent.classList.add('switching');
  setTimeout(() => {
    fillHero(HERO_IDS[i]);
    heroContent.classList.remove('switching');
  }, reduceMotion ? 0 : 380);
  if (manual) restartHeroTimer();
}
fillHero(HERO_IDS[0]);

let heroTimer = null;
let heroHovered = false;
function restartHeroTimer() {
  clearInterval(heroTimer);
  if (reduceMotion) return;
  heroTimer = setInterval(() => {
    if (heroHovered || document.hidden) return;
    goHero((state.heroIndex + 1) % HERO_IDS.length);
  }, 6000);
}
restartHeroTimer();
const heroSec = $('#hero');
heroSec.addEventListener('mouseenter', () => {
  heroHovered = true;
  heroIndicator.querySelectorAll('.ind-fill').forEach(f => { f.style.animationPlayState = 'paused'; });
});
heroSec.addEventListener('mouseleave', () => {
  heroHovered = false;
  heroIndicator.querySelectorAll('.ind-fill').forEach(f => { f.style.animationPlayState = ''; });
});

$('#heroPlay').addEventListener('click', () => openPlayer(heroContent.dataset.current || HERO_IDS[0]));
$('#heroList').addEventListener('click', () => toggleList(heroContent.dataset.current || HERO_IDS[0]));
$('#heroInfo').addEventListener('click', () => {
  const t = byId[heroContent.dataset.current || HERO_IDS[0]];
  toast(`“${t.name}” — ${t.genre}, ${t.seasons}. Full synopsis page is not part of this demo.`);
});

/* ---------------- PLAYER MODAL ---------------- */
const modal = $('#playerModal');
const shell = $('#playerShell');
const scene = $('#scene');
const pPlay = $('#pPlay');
const pFill = $('#pFill');
const pKnob = $('#pKnob');
const pTime = $('#pTime');
const pName = $('#pName');
const pProgress = $('#pProgress');
const volSlider = $('#volSlider');
const volPop = $('#volPop');
const volIcon = $('#volIcon');
const CLIP = 134; // seconds of fake runtime

let playing = false;
let cur = 0;
let tickTimer = null;

function fmt(s) {
  s = Math.max(0, Math.floor(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
function paintProgress() {
  const pct = (cur / CLIP) * 100;
  pFill.style.width = pct + '%';
  pKnob.style.left = pct + '%';
  pTime.textContent = fmt(cur) + ' / ' + fmt(CLIP);
}
function setPlaying(on) {
  playing = on;
  pPlay.textContent = on ? '❚❚' : '▶';
  scene.classList.toggle('paused', !on);
  clearInterval(tickTimer);
  if (on) {
    tickTimer = setInterval(() => {
      cur += 1;
      if (cur >= CLIP) {
        cur = CLIP;
        setPlaying(false);
      }
      paintProgress();
    }, 1000);
  }
}
function openPlayer(id) {
  const t = byId[id];
  if (!t) return;
  $('#sceneTitle').textContent = t.name.toUpperCase();
  $('#playerTag').textContent = 'NOW SCREENING · ' + t.genre.toUpperCase();
  pName.textContent = t.name + ' — official trailer (simulated)';
  cur = 0;
  paintProgress();
  shell.classList.remove('expanded');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  setPlaying(true);
}
function closePlayer() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  setPlaying(false);
  cur = 0;
  paintProgress();
}
pPlay.addEventListener('click', () => {
  if (!playing && cur >= CLIP) cur = 0;
  setPlaying(!playing);
});
pProgress.addEventListener('click', e => {
  const r = pProgress.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  cur = ratio * CLIP;
  paintProgress();
});
$('#playerClose').addEventListener('click', closePlayer);
modal.addEventListener('click', e => { if (e.target === modal) closePlayer(); });
document.addEventListener('keydown', e => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') closePlayer();
  if (e.key === ' ') { e.preventDefault(); pPlay.click(); }
  if (e.key === 'ArrowRight') { cur = Math.min(CLIP, cur + 5); paintProgress(); }
  if (e.key === 'ArrowLeft') { cur = Math.max(0, cur - 5); paintProgress(); }
});
$('#pExpand').addEventListener('click', () => {
  shell.classList.toggle('expanded');
  toast(shell.classList.contains('expanded') ? 'Expanded view — press ⛶ again to shrink' : 'Back to standard view');
});
let volPopTimer = null;
function applyVolume() {
  const v = Number(volSlider.value);
  volSlider.style.setProperty('--fill', v + '%');
  $('#volEq').style.setProperty('--vol', (v / 100).toFixed(2));
  volIcon.textContent = v === 0 ? '🔇' : v < 45 ? '🔉' : '🔊';
  volPop.textContent = volIcon.textContent + ' ' + v + '%';
  volPop.classList.add('show');
  clearTimeout(volPopTimer);
  volPopTimer = setTimeout(() => volPop.classList.remove('show'), 900);
}
volSlider.addEventListener('input', applyVolume);
applyVolume();

/* ---------------- NAV ---------------- */
const nav = $('#nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 24);
}, { passive: true });
nav.classList.toggle('scrolled', window.scrollY > 24);

$('#menuBtn').addEventListener('click', () => $('#navLinks').classList.toggle('open'));
document.querySelectorAll('#navLinks a').forEach(a => {
  a.addEventListener('click', () => $('#navLinks').classList.remove('open'));
});

/* ---------------- REVEAL ON SCROLL ---------------- */
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}
