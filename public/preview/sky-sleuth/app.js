/* Sky Sleuth — constellation connect-the-stars quiz */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const SVGNS = 'http://www.w3.org/2000/svg';
  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- data
     Star coordinates are simplified from real bright-star relative positions,
     normalized so each constellation spans about a 0-1 box. Sequence order is
     the tapping order; consecutive stars are joined by trace lines. */

  const CONSTELLATIONS = [
    {
      key: 'orion',
      name: 'Orion',
      epithet: 'The Hunter',
      fact: 'Orion the Hunter dominates winter evenings. The three belt stars in a neat row point down-left toward Sirius, the brightest star in the night sky. Reddish Betelgeuse marks one shoulder - an aging red supergiant large enough to swallow the orbit of Mars.',
      stars: [
        { n: 'Betelgeuse', x: 0.22, y: 0.20, m: 1.15 },
        { n: 'Bellatrix', x: 0.78, y: 0.24, m: 0.9 },
        { n: 'Alnitak', x: 0.56, y: 0.46, m: 0.95 },
        { n: 'Alnilam', x: 0.53, y: 0.50, m: 1.0 },
        { n: 'Mintaka', x: 0.50, y: 0.54, m: 0.95 },
        { n: 'Saiph', x: 0.34, y: 0.80, m: 0.9 },
        { n: 'Rigel', x: 0.68, y: 0.86, m: 1.2 },
      ],
    },
    {
      key: 'ursa-major',
      name: 'Ursa Major',
      epithet: 'The Big Dipper',
      fact: 'The Big Dipper is not a constellation on its own but an asterism inside Ursa Major, the Great Bear. Follow the two stars at the end of the bowl upward and they point straight to Polaris, the North Star - a compass that has guided travelers for centuries.',
      stars: [
        { n: 'Alkaid', x: 0.90, y: 0.16, m: 1.0 },
        { n: 'Mizar', x: 0.72, y: 0.24, m: 0.95 },
        { n: 'Alioth', x: 0.56, y: 0.30, m: 0.95 },
        { n: 'Megrez', x: 0.40, y: 0.36, m: 0.85 },
        { n: 'Phecda', x: 0.34, y: 0.58, m: 0.9 },
        { n: 'Merak', x: 0.12, y: 0.62, m: 0.9 },
        { n: 'Dubhe', x: 0.09, y: 0.40, m: 1.0 },
      ],
    },
    {
      key: 'cassiopeia',
      name: 'Cassiopeia',
      epithet: 'The Seated Queen',
      fact: 'Cassiopeia, the vain queen of Greek myth, was sentenced to circle the celestial pole forever - sometimes seated, sometimes hanging upside down. Her bright W (or M) never sets from mid-northern latitudes, which makes her one of the easiest shapes to find.',
      stars: [
        { n: 'Caph', x: 0.10, y: 0.62, m: 0.9 },
        { n: 'Schedar', x: 0.30, y: 0.36, m: 1.0 },
        { n: 'Gamma Cas', x: 0.50, y: 0.52, m: 1.05 },
        { n: 'Ruchbah', x: 0.72, y: 0.26, m: 0.9 },
        { n: 'Segin', x: 0.92, y: 0.44, m: 0.85 },
      ],
    },
    {
      key: 'cygnus',
      name: 'Cygnus',
      epithet: 'The Swan',
      fact: 'Cygnus the Swan flies south along the Milky Way, which is why the cross-shaped constellation is also called the Northern Cross. Its tail star Deneb is a blue-white supergiant shining from roughly 2,600 light-years away - one of the most luminous stars visible to the naked eye.',
      stars: [
        { n: 'Albireo', x: 0.20, y: 0.82, m: 0.95 },
        { n: 'Sadr', x: 0.48, y: 0.50, m: 1.0 },
        { n: 'Delta Cyg', x: 0.72, y: 0.72, m: 0.85 },
        { n: 'Gienah', x: 0.66, y: 0.22, m: 0.85 },
        { n: 'Deneb', x: 0.80, y: 0.12, m: 1.15 },
      ],
    },
    {
      key: 'scorpius',
      name: 'Scorpius',
      epithet: 'The Scorpion',
      fact: 'Scorpius is the scorpion that stung Orion, so legend keeps them on opposite sides of the sky - you can never see both at once. Its heart is red Antares, the "rival of Mars", and its curving tail dips low over southern summer horizons into the Milky Way.',
      stars: [
        { n: 'Acrab', x: 0.30, y: 0.12, m: 0.9 },
        { n: 'Dschubba', x: 0.38, y: 0.22, m: 0.9 },
        { n: 'Pi Sco', x: 0.44, y: 0.32, m: 0.85 },
        { n: 'Antares', x: 0.47, y: 0.45, m: 1.25 },
        { n: 'Tau Sco', x: 0.53, y: 0.60, m: 0.85 },
        { n: 'Epsilon Sco', x: 0.58, y: 0.70, m: 0.85 },
        { n: 'Shaula', x: 0.70, y: 0.80, m: 0.95 },
        { n: 'Lesath', x: 0.76, y: 0.72, m: 0.9 },
        { n: 'Sargas', x: 0.82, y: 0.60, m: 0.85 },
      ],
    },
    {
      key: 'leo',
      name: 'Leo',
      epithet: 'The Lion',
      fact: 'Leo the Lion wears a backward question mark of stars called the Sickle, outlining the head and mane. Its brightest star, Regulus, sits almost exactly on the ecliptic - the Sun, Moon and planets all pass close by it as they move through the sky.',
      stars: [
        { n: 'Eta Leo', x: 0.26, y: 0.26, m: 0.8 },
        { n: 'Algieba', x: 0.40, y: 0.17, m: 0.9 },
        { n: 'Adhafera', x: 0.48, y: 0.27, m: 0.85 },
        { n: 'Ras Elased', x: 0.56, y: 0.20, m: 0.85 },
        { n: 'Ras Elased Aus.', x: 0.44, y: 0.44, m: 0.8 },
        { n: 'Regulus', x: 0.30, y: 0.56, m: 1.15 },
        { n: 'Chertan', x: 0.62, y: 0.52, m: 0.85 },
        { n: 'Zosma', x: 0.68, y: 0.26, m: 0.9 },
        { n: 'Denebola', x: 0.90, y: 0.14, m: 1.0 },
      ],
    },
  ];

  const DIFFS = {
    novice: { label: 'Novice', decoys: 5, guide: true, nextGlow: true, timeLimit: 0 },
    standard: { label: 'Standard', decoys: 8, guide: false, nextGlow: false, timeLimit: 0 },
    expert: { label: 'Expert', decoys: 12, guide: false, nextGlow: false, timeLimit: 45 },
  };

  const BEST_KEY = 'skysleuth.best';
  const W = 600;
  const H = 440;
  const PAD = 46;

  /* ---------------------------------------------------------------- dom */

  const board = $('#board');
  const boardWrap = $('#boardWrap');
  const hudScore = $('#hudScore');
  const hudCombo = $('#hudCombo');
  const comboX = $('#comboX');
  const hudLevel = $('#hudLevel');
  const hudTimeWrap = $('#hudTimeWrap');
  const hudTimeLabel = $('#hudTimeLabel');
  const hudTime = $('#hudTime');
  const hintBtn = $('#hintBtn');
  const hintCount = $('#hintCount');
  const clueEyebrow = $('#clueEyebrow');
  const clueName = $('#clueName');
  const clueNote = $('#clueNote');
  const clueShape = $('#clueShape');
  const startScreen = $('#startScreen');
  const endScreen = $('#endScreen');
  const factCard = $('#factCard');
  const factShape = $('#factShape');
  const factEyebrow = $('#factEyebrow');
  const factName = $('#factName');
  const factBody = $('#factBody');
  const factProgress = $('#factProgress');
  const factNextBtn = $('#factNextBtn');
  const toastEl = $('#toast');
  const liveStatus = $('#liveStatus');
  const runProgress = $('#runProgress');
  const runProgressBar = $('#runProgressBar');

  /* ---------------------------------------------------------------- state */

  const state = {
    phase: 'idle', // idle | playing | leveldone | ended
    diff: null,
    levels: [],
    levelIndex: 0,
    nextIndex: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    hintsLeft: 2,
    correctTotal: 0,
    wrongTotal: 0,
    totalStars: 0,
    runElapsed: 0,
    levelElapsed: 0,
    levelDeadline: 0,
    results: [],
  };

  let tickTimer = null;
  let lastTick = 0;
  let toastTimer = null;
  let hintCooldown = 0;
  let starEls = [];

  /* ---------------------------------------------------------------- helpers */

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const fmtTime = (sec) => {
    const s = Math.max(0, Math.round(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  };

  const live = (msg) => { liveStatus.textContent = msg; };

  const readBest = () => {
    try {
      const raw = localStorage.getItem(BEST_KEY);
      if (!raw) return {};
      const obj = JSON.parse(raw);
      return obj && typeof obj === 'object' ? obj : {};
    } catch (e) {
      return {};
    }
  };

  const writeBest = (best) => {
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify(best));
    } catch (e) { /* storage unavailable - scores just won't persist */ }
  };

  const refreshBestLabels = () => {
    const best = readBest();
    document.querySelectorAll('.diff-best').forEach((el) => {
      const key = el.getAttribute('data-best');
      const val = best[key];
      el.textContent = typeof val === 'number' && val > 0 ? `Best ${val.toLocaleString()}` : 'No best yet';
    });
  };

  const comboMult = () => Math.min(2, 1 + 0.1 * Math.max(0, state.combo - 1));

  const updateHud = () => {
    hudScore.textContent = state.score.toLocaleString();
    const showCombo = state.combo >= 2 && state.phase === 'playing';
    hudCombo.hidden = !showCombo;
    if (showCombo) comboX.textContent = `×${comboMult().toFixed(1)}`;
    hudLevel.textContent = state.levels.length
      ? `Level ${state.levelIndex + 1} / ${state.levels.length}`
      : 'Level - / -';
    hintCount.textContent = state.hintsLeft;
    hintBtn.disabled = state.phase !== 'playing' || state.hintsLeft <= 0 || state.nextIndex >= currentLevel().stars.length;
  };

  const bumpScore = () => {
    hudScore.classList.remove('bump');
    void hudScore.offsetWidth;
    hudScore.classList.add('bump');
  };

  const setProgress = () => {
    const totalLvls = state.levels.length || 1;
    const lvlFrac = state.phase === 'playing' || state.phase === 'leveldone'
      ? state.nextIndex / currentLevel().stars.length
      : 0;
    const pct = Math.round(((state.levelIndex + lvlFrac) / totalLvls) * 100);
    runProgressBar.style.width = `${pct}%`;
    runProgress.setAttribute('aria-valuenow', String(pct));
  };

  /* ---------------------------------------------------------------- svg helpers */

  const svgEl = (tag, attrs) => {
    const el = document.createElementNS(SVGNS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  };

  // Fit normalized 0-1 constellation coords into the board with padding.
  const fitPoints = (stars) => {
    const xs = stars.map((s) => s.x);
    const ys = stars.map((s) => s.y);
    const minX = Math.min(...xs); const maxX = Math.max(...xs);
    const minY = Math.min(...ys); const maxY = Math.max(...ys);
    const spanX = Math.max(maxX - minX, 0.01);
    const spanY = Math.max(maxY - minY, 0.01);
    const availW = W - PAD * 2;
    const availH = H - PAD * 2;
    const scale = Math.min(availW / spanX, availH / spanY);
    const offX = PAD + (availW - spanX * scale) / 2;
    const offY = PAD + (availH - spanY * scale) / 2;
    return stars.map((s) => ({
      ...s,
      px: offX + (s.x - minX) * scale,
      py: offY + (s.y - minY) * scale,
    }));
  };

  const miniShapeSVG = (stars, lineColor) => {
    const svg = svgEl('svg', { viewBox: '0 0 44 44', 'aria-hidden': 'true' });
    const xs = stars.map((s) => s.x);
    const ys = stars.map((s) => s.y);
    const minX = Math.min(...xs); const maxX = Math.max(...xs);
    const minY = Math.min(...ys); const maxY = Math.max(...ys);
    const spanX = Math.max(maxX - minX, 0.01);
    const spanY = Math.max(maxY - minY, 0.01);
    const scale = Math.min(34 / spanX, 34 / spanY);
    const offX = 5 + (34 - spanX * scale) / 2;
    const offY = 5 + (34 - spanY * scale) / 2;
    const pts = stars.map((s) => [
      offX + (s.x - minX) * scale,
      offY + (s.y - minY) * scale,
    ]);
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    svg.appendChild(svgEl('path', {
      d: path, fill: 'none', stroke: lineColor, 'stroke-width': '1.1',
      'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: '.8',
    }));
    pts.forEach((p) => {
      svg.appendChild(svgEl('circle', { cx: p[0], cy: p[1], r: 1.7, fill: '#f8f2e4' }));
    });
    return svg;
  };

  /* ---------------------------------------------------------------- starfield backdrop */

  const buildStarfield = () => {
    const field = $('#starfield');
    const count = window.innerWidth < 700 ? 46 : 90;
    for (let i = 0; i < count; i++) {
      const d = document.createElement('i');
      d.className = 'dust';
      d.style.left = `${Math.random() * 100}%`;
      d.style.top = `${Math.random() * 100}%`;
      d.style.opacity = String(0.25 + Math.random() * 0.6);
      d.style.setProperty('--tw', `${(2.6 + Math.random() * 4).toFixed(1)}s`);
      d.style.setProperty('--twd', `${(Math.random() * 4).toFixed(1)}s`);
      const size = Math.random() < 0.18 ? 2.2 : 1.6;
      d.style.width = `${size}px`;
      d.style.height = `${size}px`;
      field.appendChild(d);
    }
  };

  /* ---------------------------------------------------------------- board build */

  const currentLevel = () => state.levels[state.levelIndex] || { stars: [], con: CONSTELLATIONS[0] };

  const pickDecoys = (mainPts, count) => {
    const decoys = [];
    let guard = 0;
    while (decoys.length < count && guard < 600) {
      guard++;
      const x = PAD * 0.7 + Math.random() * (W - PAD * 1.4);
      const y = PAD * 0.7 + Math.random() * (H - PAD * 1.4);
      const clashMain = mainPts.some((p) => Math.hypot(p.px - x, p.py - y) < 46);
      const clashDecoy = decoys.some((d) => Math.hypot(d.x - x, d.y - y) < 34);
      if (!clashMain && !clashDecoy) {
        decoys.push({ x, y, m: 0.55 + Math.random() * 0.35 });
      }
    }
    return decoys;
  };

  const clearBoard = () => {
    while (board.firstChild) board.removeChild(board.firstChild);
    starEls = [];
  };

  const buildBoard = () => {
    clearBoard();
    const lvl = currentLevel();
    const pts = lvl.pts;
    const diff = DIFFS[state.diff];

    // defs: gradient for the traced lines
    const defs = svgEl('defs', {});
    const grad = svgEl('linearGradient', { id: 'traceGradient', x1: '0', y1: '0', x2: '1', y2: '0' });
    grad.appendChild(svgEl('stop', { offset: '0', 'stop-color': '#7ce7ff' }));
    grad.appendChild(svgEl('stop', { offset: '1', 'stop-color': '#f5cf82' }));
    defs.appendChild(grad);
    board.appendChild(defs);

    // board-embedded faint dust stars for texture
    const dustG = svgEl('g', { 'aria-hidden': 'true' });
    for (let i = 0; i < 26; i++) {
      dustG.appendChild(svgEl('circle', {
        cx: (Math.random() * W).toFixed(1),
        cy: (Math.random() * H).toFixed(1),
        r: (0.5 + Math.random() * 0.9).toFixed(2),
        fill: 'rgba(248,242,228,.2)',
      }));
    }
    board.appendChild(dustG);

    // novice guide lines: faint full shape
    if (diff.guide) {
      const guideG = svgEl('g', { 'aria-hidden': 'true' });
      for (let i = 1; i < pts.length; i++) {
        guideG.appendChild(svgEl('line', {
          class: 'guide-line',
          x1: pts[i - 1].px, y1: pts[i - 1].py,
          x2: pts[i].px, y2: pts[i].py,
        }));
      }
      board.appendChild(guideG);
    }

    // trace lines (hidden until lit)
    const traceG = svgEl('g', { id: 'traceLayer', 'aria-hidden': 'true' });
    for (let i = 1; i < pts.length; i++) {
      const len = Math.hypot(pts[i].px - pts[i - 1].px, pts[i].py - pts[i - 1].py);
      const line = svgEl('line', {
        class: 'trace-line',
        x1: pts[i - 1].px, y1: pts[i - 1].py,
        x2: pts[i].px, y2: pts[i].py,
        'stroke-dasharray': len.toFixed(1),
        'stroke-dashoffset': len.toFixed(1),
      });
      line.dataset.len = len.toFixed(1);
      traceG.appendChild(line);
    }
    board.appendChild(traceG);

    // decoy stars
    const decoys = pickDecoys(pts, diff.decoys);
    decoys.forEach((d) => {
      const g = svgEl('g', { class: 'decoy', transform: `translate(${d.x} ${d.y})` });
      const r = 2 + d.m * 1.6;
      g.appendChild(svgEl('circle', { class: 'star-glow', r: r * 2.4 }));
      g.appendChild(svgEl('circle', { class: 'star-core', r }));
      board.appendChild(g);
    });

    // main stars - shuffled draw order so Tab order does not leak the answer
    const order = shuffle(pts.map((_, i) => i));
    order.forEach((seqIndex) => {
      const p = pts[seqIndex];
      const g = svgEl('g', {
        class: 'main-star',
        transform: `translate(${p.px} ${p.py})`,
        tabindex: '0',
        role: 'button',
        'aria-label': 'Star',
      });
      g.dataset.seq = String(seqIndex);
      const r = 2.6 + p.m * 2.2;
      g.appendChild(svgEl('circle', { class: 'star-hit-focus', r: 15 }));
      g.appendChild(svgEl('circle', { class: 'star-hit', r: 15, fill: 'transparent' }));
      g.appendChild(svgEl('circle', { class: 'star-glow', r: r * 2.6 }));
      g.appendChild(svgEl('circle', { class: 'star-core', r }));
      board.appendChild(g);
      starEls[seqIndex] = g;
    });

    markNextStar();
  };

  const markNextStar = () => {
    const diff = DIFFS[state.diff] || DIFFS.standard;
    starEls.forEach((g) => {
      if (g) g.classList.remove('novice-next');
    });
    const lvl = currentLevel();
    if (diff.nextGlow && state.phase === 'playing' && state.nextIndex < lvl.stars.length) {
      const el = starEls[state.nextIndex];
      if (el && !el.classList.contains('done')) el.classList.add('novice-next');
    }
  };

  /* ---------------------------------------------------------------- floating score text */

  const popScore = (x, y, text, cls) => {
    const t = svgEl('text', {
      class: `score-pop ${cls}`, x, y: y - 14, 'text-anchor': 'middle', 'font-size': '13',
    });
    t.textContent = text;
    board.appendChild(t);
    setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, REDUCED ? 60 : 1050);
  };

  /* ---------------------------------------------------------------- timer */

  const stopTick = () => {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  };

  const renderTime = () => {
    const diff = DIFFS[state.diff];
    if (diff && diff.timeLimit) {
      hudTimeLabel.textContent = 'Left';
      const left = Math.max(0, diff.timeLimit - state.levelElapsed);
      hudTime.textContent = fmtTime(left);
      hudTimeWrap.classList.toggle('low', left <= 10 && state.phase === 'playing');
    } else {
      hudTimeLabel.textContent = 'Time';
      hudTime.textContent = fmtTime(state.runElapsed);
      hudTimeWrap.classList.remove('low');
    }
  };

  const startTick = () => {
    stopTick();
    lastTick = performance.now();
    tickTimer = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(1, (now - lastTick) / 1000);
      lastTick = now;
      if (state.phase !== 'playing') return;
      state.runElapsed += dt;
      state.levelElapsed += dt;
      renderTime();
      const diff = DIFFS[state.diff];
      if (diff.timeLimit && state.levelElapsed >= diff.timeLimit) {
        failLevel();
      }
    }, 200);
  };

  /* ---------------------------------------------------------------- game flow */

  const setupLevels = () => {
    state.levels = shuffle(CONSTELLATIONS).map((con) => ({
      con,
      stars: con.stars,
      pts: fitPoints(con.stars),
      correct: 0,
      wrong: 0,
      hints: 0,
      taps: 0,
      failed: false,
    }));
    state.totalStars = state.levels.reduce((n, l) => n + l.stars.length, 0);
  };

  const setClue = () => {
    const lvl = currentLevel();
    const diff = DIFFS[state.diff];
    clueShape.innerHTML = '';
    clueShape.appendChild(miniShapeSVG(lvl.stars, 'rgba(124,231,255,.55)'));
    clueName.textContent = lvl.con.name;
    clueEyebrow.textContent = `${lvl.con.epithet} · ${lvl.stars.length} bright stars`;
    if (state.diff === 'novice') {
      clueNote.textContent = 'Guide lines are faintly drawn - follow them from the start.';
    } else if (diff.timeLimit) {
      clueNote.textContent = `${diff.timeLimit} seconds on the clock. Decoys everywhere - trust your memory.`;
    } else {
      clueNote.textContent = 'No guides here. Recall the shape and tap the stars in order.';
    }
  };

  const startLevel = (index) => {
    state.levelIndex = index;
    state.nextIndex = 0;
    state.levelElapsed = 0;
    state.combo = 0;
    state.phase = 'playing';
    factCard.hidden = true;
    buildBoard();
    setClue();
    renderTime();
    updateHud();
    setProgress();
    markNextStar();
    const lvl = currentLevel();
    live(`Level ${index + 1}. Find ${lvl.stars.length} stars of ${lvl.con.name} in order.`);
  };

  const startRun = (diffKey) => {
    state.diff = diffKey;
    setupLevels();
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.hintsLeft = 2;
    state.correctTotal = 0;
    state.wrongTotal = 0;
    state.runElapsed = 0;
    state.results = [];
    startScreen.hidden = true;
    endScreen.hidden = true;
    factCard.hidden = true;
    startTick();
    startLevel(0);
    toast(`${DIFFS[diffKey].label} sky - trace the constellations in order`);
  };

  const lightTrace = (index) => {
    // index = the star sequence position just lit; draw segment from index-1 to index
    const traceG = board.querySelector('#traceLayer');
    if (!traceG) return;
    const lines = traceG.querySelectorAll('.trace-line');
    const line = lines[index - 1];
    if (!line) return;
    if (REDUCED) {
      line.style.strokeDashoffset = '0';
    } else {
      // force layout so the transition runs from the hidden state
      void line.getBoundingClientRect();
      line.style.strokeDashoffset = '0';
    }
  };

  const correctTap = (seqIndex, x, y) => {
    const el = starEls[seqIndex];
    const lvl = currentLevel();

    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const speedBonus = Math.max(0, 100 - Math.round(state.levelElapsed * 4));
    const gain = Math.round(100 * comboMult()) + speedBonus;
    state.score += gain;
    state.correctTotal += 1;
    lvl.correct += 1;
    lvl.taps += 1;

    el.classList.add('done');
    el.classList.remove('hint-pulse');
    el.setAttribute('tabindex', '-1');
    popScore(x, y, `+${gain}`, 'plus');
    if (seqIndex >= 1) lightTrace(seqIndex);

    state.nextIndex += 1;
    bumpScore();
    updateHud();
    setProgress();
    markNextStar();

    if (state.nextIndex >= lvl.stars.length) {
      completeLevel();
    } else {
      live(`${lvl.con.name}: ${state.nextIndex} of ${lvl.stars.length} stars traced.`);
    }
  };

  const wrongTap = (x, y) => {
    const lvl = currentLevel();
    state.combo = 0;
    state.score = Math.max(0, state.score - 25);
    state.wrongTotal += 1;
    lvl.wrong += 1;
    lvl.taps += 1;
    popScore(x, y, '-25', 'minus');
    boardWrap.classList.remove('shake');
    void boardWrap.offsetWidth;
    boardWrap.classList.add('shake');
    updateHud();
    live('Wrong star. 25 points lost.');
  };

  const flashWrongStar = (el) => {
    el.classList.add('flash-wrong');
    setTimeout(() => el.classList.remove('flash-wrong'), REDUCED ? 80 : 450);
  };

  const handleStarHit = (el) => {
    if (state.phase !== 'playing') return;
    const seq = parseInt(el.dataset.seq, 10);
    if (el.classList.contains('done')) return;
    const x = parseFloat(el.getAttribute('transform').split('(')[1]);
    const y = parseFloat(el.getAttribute('transform').split(' ')[1]);
    if (seq === state.nextIndex) {
      correctTap(seq, x, y);
    } else {
      flashWrongStar(el);
      wrongTap(x, y);
    }
  };

  const handleBoardClick = (e) => {
    if (state.phase !== 'playing') return;
    const starG = e.target.closest && e.target.closest('.main-star');
    if (starG) {
      handleStarHit(starG);
      return;
    }
    // tapped empty sky or a decoy - count as a miss
    const pt = boardPoint(e);
    if (pt) wrongTap(pt.x, pt.y);
  };

  const boardPoint = (e) => {
    const rect = board.getBoundingClientRect();
    if (!rect.width) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const completeLevel = () => {
    const lvl = currentLevel();
    state.score += 200;
    bumpScore();
    state.phase = 'leveldone';
    updateHud();
    setProgress();
    markNextStar();
    live(`${lvl.con.name} complete. Bonus 200 points.`);
    const delay = REDUCED ? 150 : 950;
    setTimeout(() => showFactCard(false), delay);
  };

  const failLevel = () => {
    const lvl = currentLevel();
    lvl.failed = true;
    state.combo = 0;
    state.phase = 'leveldone';
    toast('Time is up - the sky moved on');
    updateHud();
    markNextStar();
    live(`Time up. ${lvl.con.name} unfinished.`);
    const delay = REDUCED ? 100 : 700;
    setTimeout(() => showFactCard(true), delay);
  };

  const showFactCard = (failed) => {
    const lvl = currentLevel();
    state.results[state.levelIndex] = {
      key: lvl.con.key,
      name: lvl.con.name,
      starCount: lvl.stars.length,
      correct: lvl.correct,
      wrong: lvl.wrong,
      taps: lvl.taps,
      hints: lvl.hints,
      failed,
    };
    factShape.innerHTML = '';
    factShape.appendChild(miniShapeSVG(lvl.stars, failed ? 'rgba(240,128,143,.55)' : 'rgba(63,174,124,.6)'));
    factEyebrow.textContent = failed ? 'Constellation escaped' : 'Constellation traced';
    factEyebrow.classList.toggle('failed', failed);
    factName.textContent = `${lvl.con.name} · ${lvl.con.epithet}`;
    factBody.textContent = lvl.con.fact;
    factProgress.textContent = `${state.levelIndex + 1} of ${state.levels.length}`;
    factNextBtn.textContent = state.levelIndex + 1 >= state.levels.length ? 'See results →' : 'Next constellation →';
    factCard.hidden = false;
    factNextBtn.focus();
  };

  const advanceFromFact = () => {
    factCard.hidden = true;
    if (state.levelIndex + 1 >= state.levels.length) {
      showEndScreen();
    } else {
      startLevel(state.levelIndex + 1);
    }
  };

  /* ---------------------------------------------------------------- end screen */

  const showEndScreen = () => {
    state.phase = 'ended';
    stopTick();
    hudTimeWrap.classList.remove('low');

    const diff = DIFFS[state.diff];
    const tapsTotal = state.correctTotal + state.wrongTotal;
    const accuracy = tapsTotal ? Math.round((state.correctTotal / tapsTotal) * 100) : 0;

    $('#endDiffLabel').textContent = `${diff.label} run`;
    $('#endScore').textContent = state.score.toLocaleString();
    $('#statAcc').textContent = `${accuracy}%`;
    $('#statTime').textContent = fmtTime(state.runElapsed);
    $('#statCombo').textContent = `×${Math.min(2, 1 + 0.1 * Math.max(0, state.bestCombo - 1)).toFixed(1)}`;
    $('#statStars').textContent = `${state.correctTotal} / ${state.totalStars}`;

    // per-level breakdown
    const listEl = $('#endLevels');
    listEl.innerHTML = '';
    state.results.forEach((r) => {
      if (!r) return;
      const li = document.createElement('li');
      const mark = document.createElement('span');
      mark.className = `lv-mark ${r.failed ? 'fail' : 'ok'}`;
      mark.textContent = r.failed ? '✗' : '✓';
      const name = document.createElement('span');
      name.className = 'lv-name';
      name.textContent = r.name;
      const detail = document.createElement('span');
      detail.className = 'lv-detail';
      const acc = r.taps ? Math.round((r.correct / r.taps) * 100) : 0;
      const parts = [`${r.correct}/${r.starCount} stars`];
      if (r.wrong) parts.push(`${r.wrong} miss${r.wrong > 1 ? 'es' : ''}`);
      parts.push(`${acc}%`);
      if (r.hints) parts.push(`${r.hints} hint${r.hints > 1 ? 's' : ''}`);
      detail.textContent = parts.join(' · ');
      li.appendChild(mark);
      li.appendChild(name);
      li.appendChild(detail);
      listEl.appendChild(li);
    });

    // best score persistence
    const best = readBest();
    const prevBest = typeof best[state.diff] === 'number' ? best[state.diff] : 0;
    const isNewBest = state.score > prevBest && state.score > 0;
    if (isNewBest) {
      best[state.diff] = state.score;
      writeBest(best);
    }
    $('#endBestTag').hidden = !isNewBest;
    const bestNow = Math.max(prevBest, state.score);
    $('#endBestLine').textContent = bestNow > 0
      ? `Best on ${diff.label}: ${bestNow.toLocaleString()}${isNewBest ? ' - a new record for this device' : ''}`
      : 'Finish with points on the board to set a record.';
    refreshBestLabels();

    updateHud();
    setProgress();
    endScreen.hidden = false;
    $('#replayBtn').focus();
    live(`Night complete. Final score ${state.score}. Accuracy ${accuracy} percent.`);
  };

  /* ---------------------------------------------------------------- hints */

  const useHint = () => {
    if (state.phase !== 'playing') return;
    if (state.hintsLeft <= 0) {
      toast('No hints left this run');
      return;
    }
    const now = performance.now();
    if (now - hintCooldown < 900) return;
    hintCooldown = now;

    const lvl = currentLevel();
    if (state.nextIndex >= lvl.stars.length) return;

    state.hintsLeft -= 1;
    lvl.hints += 1;
    state.score = Math.max(0, state.score - 50);
    const el = starEls[state.nextIndex];
    if (el) {
      el.classList.remove('hint-pulse');
      void el.getBoundingClientRect();
      el.classList.add('hint-pulse');
      setTimeout(() => el.classList.remove('hint-pulse'), REDUCED ? 400 : 3400);
    }
    updateHud();
    toast('Hint used: the next star is glowing (-50 pts)');
    live('Hint revealed the next star. 50 points deducted.');
  };

  /* ---------------------------------------------------------------- events */

  board.addEventListener('click', handleBoardClick);

  board.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const starG = e.target.closest && e.target.closest('.main-star');
    if (!starG) return;
    e.preventDefault();
    handleStarHit(starG);
  });

  hintBtn.addEventListener('click', useHint);

  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'h') return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (state.phase === 'playing' && !factCard.hidden) return;
    useHint();
  });

  document.querySelectorAll('.diff-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-diff');
      if (!DIFFS[key]) return;
      document.querySelectorAll('.diff-card').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      startRun(key);
    });
  });

  factNextBtn.addEventListener('click', advanceFromFact);

  $('#replayBtn').addEventListener('click', () => {
    startRun(state.diff || 'standard');
  });

  $('#changeDiffBtn').addEventListener('click', () => {
    endScreen.hidden = true;
    startScreen.hidden = false;
    state.phase = 'idle';
    clearBoard();
    updateHud();
    const first = document.querySelector('.diff-card');
    if (first) first.focus();
  });

  /* ---------------------------------------------------------------- init */

  buildStarfield();
  refreshBestLabels();
  hudLevel.textContent = 'Choose a difficulty';
  renderTime();
  updateHud();
})();
