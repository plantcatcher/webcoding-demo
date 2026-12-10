/* Everafter Studio — interactions */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
  }

  /* ---------- nav ---------- */
  const topnav = $('#topnav');
  const mnav = $('#mnav');
  const burger = $('#navBurger');
  window.addEventListener('scroll', () => {
    topnav.classList.toggle('scrolled', window.scrollY > 8);
    $('#toTop').classList.toggle('show', window.scrollY > 620);
  }, { passive: true });
  burger.addEventListener('click', () => {
    const open = mnav.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => {
    mnav.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }));
  $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  const spyLinks = $$('.nav-links a');
  const spyTargets = spyLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        spyLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  spyTargets.forEach(t => spy.observe(t));

  /* ---------- reveal ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  /* ---------- self-drawing hero flora ---------- */
  const flora = $('.flora');
  if (flora) {
    const parts = $$('.draw, .draw-c', flora);
    parts.forEach(p => {
      let len = 0;
      try { len = p.getTotalLength(); } catch (_) { len = 0; }
      if (!len) len = 600;
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = reduced ? 0 : len;
    });
    flora.classList.add('measured');
  }

  /* ---------- count-up ---------- */
  function runCounter(el) {
    const to = parseFloat(el.dataset.to);
    const fmt = v => Math.round(v).toLocaleString('en-US');
    if (reduced) { el.textContent = fmt(to); return; }
    const dur = 1600, t0 = performance.now();
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); countIO.unobserve(e.target); } });
  }, { threshold: 0.05, rootMargin: '0px 0px 8% 0px' });
  $$('.count').forEach(c => countIO.observe(c));

  /* ============================================================
     Portfolio scene generator — pure line-art SVG vignettes
     ============================================================ */
  const PAPER = '#f5f0e6';
  const INK = '#2b2620';
  const BRASS = '#a68a5b';
  const SW = 1.7; // stroke width

  function archScene() {
    let florals = '';
    const cluster = [[88, 74], [200, 52], [312, 74]];
    cluster.forEach(([cx, cy], k) => {
      for (let i = 0; i < 4; i++) {
        const x = cx + i * 12 - 18, y = cy + (i % 2) * 9 - 4;
        florals += `<circle cx="${x}" cy="${y}" r="${5 + (i + k) % 3 * 1.6}" stroke="${BRASS}" stroke-width="1.2" fill="none"/>`;
      }
    });
    return `
      <path d="M60 296 V150 A140 140 0 0 1 340 150 V296" stroke="${INK}" stroke-width="${SW + .6}" fill="none"/>
      <path d="M76 296 V154 A124 124 0 0 1 324 154 V296" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>
      ${florals}
      <path d="M60 200 q 30 14 60 0 M340 200 q -30 14 -60 0" stroke="${BRASS}" stroke-width="1.1" fill="none"/>
      <path d="M20 296 h360" stroke="${INK}" stroke-width="${SW}" />
      <path d="M120 296 q 80 -26 160 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".45"/>
      <g stroke="${INK}" stroke-width="1" opacity=".55">
        <path d="M40 296 q 4 -30 -6 -44 M52 296 q 8 -26 2 -46" fill="none"/>
        <path d="M360 296 q -4 -30 6 -44 M348 296 q -8 -26 -2 -46" fill="none"/>
      </g>
      <circle cx="200" cy="26" r="9" stroke="${BRASS}" stroke-width="1.2" fill="none" opacity=".8"/>`;
  }

  function ballroomScene() {
    let candles = '';
    for (let i = 0; i < 5; i++) {
      const x = 108 + i * 46;
      candles += `<line x1="${x}" y1="238" x2="${x}" y2="214" stroke="${INK}" stroke-width="1.3"/>
        <circle cx="${x}" cy="209" r="3.2" stroke="${BRASS}" stroke-width="1.1" fill="none"/>
        <path d="M${x} 202 v-6" stroke="${BRASS}" stroke-width=".9" opacity=".7"/>`;
    }
    return `
      <path d="M200 6 v18" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="200" cy="30" r="4" stroke="${INK}" stroke-width="1.2" fill="none"/>
      <path d="M200 34 v34" stroke="${INK}" stroke-width="1.6"/>
      <path d="M200 46 c -34 0 -58 8 -66 26 c -4 10 -2 20 4 27 M200 46 c 34 0 58 8 66 26 c 4 10 2 20 -4 27" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M200 46 c -20 0 -34 6 -40 18 c -3 7 -1 14 3 19 M200 46 c 20 0 34 6 40 18 c 3 7 1 14 -3 19" stroke="${INK}" stroke-width="1" fill="none" opacity=".55"/>
      <g stroke="${INK}" stroke-width="1.2" fill="none">
        <path d="M134 72 q -4 -10 2 -16 M266 72 q 4 -10 -2 -16"/>
        <path d="M160 64 q -3 -8 2 -13 M240 64 q 3 -8 -2 -13"/>
      </g>
      <g stroke="${BRASS}" stroke-width="1" fill="none" opacity=".9">
        <circle cx="136" cy="54" r="2.6"/><circle cx="264" cy="54" r="2.6"/>
        <circle cx="162" cy="49" r="2.4"/><circle cx="238" cy="49" r="2.4"/>
        <path d="M170 92 v10 M200 96 v14 M230 92 v10" />
        <circle cx="170" cy="106" r="2"/><circle cx="200" cy="114" r="2.2"/><circle cx="230" cy="106" r="2"/>
      </g>
      <circle cx="200" cy="128" r="4.5" stroke="${BRASS}" stroke-width="1.2" fill="none"/>
      <path d="M40 246 h320" stroke="${INK}" stroke-width="${SW + .3}"/>
      <path d="M48 246 v-12 h304 v12" stroke="${INK}" stroke-width="1" fill="none" opacity=".55"/>
      ${candles}
      <ellipse cx="200" cy="228" rx="15" ry="5.5" stroke="${BRASS}" stroke-width="1.1" fill="none"/>
      <path d="M48 296 v-50 M352 296 v-50" stroke="${INK}" stroke-width="${SW}"/>
      <path d="M20 296 h360" stroke="${INK}" stroke-width="${SW}"/>`;
  }

  function coastalScene() {
    let waves = '';
    for (let i = 0; i < 4; i++) {
      const y = 234 + i * 15;
      waves += `<path d="M${180 + i * 6} ${y} q 22 -8 44 0 t 44 0 t 44 0 t 44 0" stroke="${INK}" stroke-width="1.1" fill="none" opacity="${.62 - i * .11}"/>`;
    }
    return `
      <circle cx="316" cy="62" r="20" stroke="${BRASS}" stroke-width="1.3" fill="none"/>
      <circle cx="316" cy="62" r="28" stroke="${BRASS}" stroke-width=".7" fill="none" opacity=".4"/>
      <path d="M172 196 h210" stroke="${INK}" stroke-width="1" opacity=".45"/>
      ${waves}
      <path d="M20 296 V196 l 34 -10 l 22 -30 l 18 -6 l 12 -28 l 26 -14 l 14 8 l -6 24 l 10 10 l -8 30 l 8 18 l -4 30 l 16 8 l -8 20 v40 z" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M64 186 l 24 -8 M78 158 l 20 -4 M96 134 l 16 -6" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>
      <path d="M132 116 q 6 -8 14 -2 l -8 10 z" stroke="${BRASS}" stroke-width="1.1" fill="none"/>
      <g stroke="${INK}" stroke-width="1" fill="none" opacity=".75">
        <path d="M212 96 q 5 -8 12 0 M232 86 q 5 -8 12 0 M198 110 q 5 -8 12 0"/>
      </g>
      <path d="M300 196 q 14 -26 40 -30 M302 196 q 26 -10 50 -4" stroke="${BRASS}" stroke-width="1.2" fill="none"/>
      <circle cx="342" cy="166" r="4.2" stroke="${BRASS}" stroke-width="1.1" fill="none"/>
      <circle cx="352" cy="192" r="3.4" stroke="${BRASS}" stroke-width="1.1" fill="none"/>`;
  }

  function vineyardScene() {
    let rows = '';
    for (let i = 0; i < 5; i++) {
      const y = 168 + i * 26;
      rows += `<path d="M20 ${y} q 90 ${-10 - i * 2} 180 0 q 90 ${10 + i * 2} 180 0" stroke="${INK}" stroke-width="1.2" fill="none" opacity="${.75 - i * .1}"/>`;
    }
    let posts = '';
    for (let i = 0; i < 6; i++) {
      const x = 58 + i * 56;
      posts += `<line x1="${x}" y1="${176 + (i % 2) * 4}" x2="${x}" y2="${206 + (i % 2) * 4}" stroke="${INK}" stroke-width="1.4"/>`;
    }
    return `
      <path d="M20 150 h360" stroke="${INK}" stroke-width="1" opacity=".4"/>
      <path d="M20 150 q 60 -34 120 -20 q 80 18 140 -8 q 50 -16 100 -2 v30" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M250 128 v-52 h76 v52" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M242 76 l46 -30 l46 30" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M280 128 v-26 h16 v26" stroke="${INK}" stroke-width="1.2" fill="none"/>
      <rect x="256" y="88" width="12" height="12" stroke="${BRASS}" stroke-width="1.1" fill="none"/>
      ${rows}${posts}
      <circle cx="70" cy="56" r="15" stroke="${BRASS}" stroke-width="1.2" fill="none" opacity=".85"/>`;
  }

  function greenhouseScene() {
    let panes = '';
    for (let i = 1; i < 5; i++) {
      panes += `<line x1="${60 + i * 56}" y1="150" x2="${60 + i * 56}" y2="296" stroke="${INK}" stroke-width=".9" opacity=".45"/>`;
    }
    for (let i = 0; i < 3; i++) {
      panes += `<line x1="60" y1="${186 + i * 36}" x2="340" y2="${186 + i * 36}" stroke="${INK}" stroke-width=".9" opacity=".45"/>`;
    }
    return `
      <path d="M60 296 V150 L200 66 L340 150 V296" stroke="${INK}" stroke-width="${SW + .5}" fill="none"/>
      <path d="M200 66 V296 M200 66 L60 150 M200 66 L340 150" stroke="${INK}" stroke-width="1" fill="none" opacity=".55"/>
      ${panes}
      <path d="M60 150 h280" stroke="${INK}" stroke-width="${SW}"/>
      <g stroke="${BRASS}" stroke-width="1.2" fill="none">
        <path d="M118 296 v-40 q 0 -14 12 -14 q 12 0 12 14 v40"/>
        <circle cx="130" cy="230" r="7"/>
        <path d="M130 223 q -8 -10 -2 -20 M130 223 q 8 -10 2 -20"/>
      </g>
      <g stroke="${INK}" stroke-width="1.1" fill="none" opacity=".8">
        <path d="M252 296 v-30 q 14 -2 16 -18 q 12 8 2 20 q 14 0 16 12 q 8 6 2 16"/>
        <path d="M232 296 v-22 q -12 -2 -14 -14 q -10 6 -2 16"/>
      </g>
      <path d="M20 296 h360" stroke="${INK}" stroke-width="${SW}"/>
      <circle cx="90" cy="96" r="4" stroke="${BRASS}" stroke-width="1.1" fill="none" opacity=".7"/>
      <circle cx="314" cy="110" r="3" stroke="${BRASS}" stroke-width="1" fill="none" opacity=".55"/>`;
  }

  function manorScene() {
    let windows = '';
    const pos = [[92, 168], [136, 168], [92, 210], [136, 210], [264, 168], [308, 168], [264, 210], [308, 210]];
    pos.forEach(([x, y], i) => {
      const lit = i % 3 === 0;
      windows += `<rect x="${x}" y="${y}" width="20" height="28" stroke="${lit ? BRASS : INK}" stroke-width="1.2" fill="none" opacity="${lit ? 1 : .6}"/>
        <path d="M${x + 10} ${y} v28 M${x} ${y + 14} h20" stroke="${lit ? BRASS : INK}" stroke-width=".8" opacity=".6"/>`;
    });
    return `
      <path d="M60 296 V150 h280 V296" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M48 150 h304 M52 150 l148 -58 l148 58" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M176 150 v-34 h48 v34" stroke="${INK}" stroke-width="1.4" fill="none"/>
      <path d="M170 116 l30 -20 l30 20" stroke="${INK}" stroke-width="1.4" fill="none"/>
      ${windows}
      <path d="M188 296 v-52 a12 12 0 0 1 24 0 v52" stroke="${INK}" stroke-width="1.5" fill="none"/>
      <path d="M200 244 v52" stroke="${INK}" stroke-width=".9"/>
      <path d="M170 296 h60 M176 290 h48 M182 284 h36" stroke="${INK}" stroke-width="1" opacity=".7"/>
      <path d="M20 296 h360" stroke="${INK}" stroke-width="${SW}"/>
      <g stroke="${BRASS}" stroke-width="1.1" fill="none">
        <circle cx="70" cy="270" r="12"/><circle cx="88" cy="278" r="8"/>
        <circle cx="330" cy="270" r="12"/><circle cx="312" cy="278" r="8"/>
      </g>
      <path d="M200 96 v-22 M194 78 h12" stroke="${BRASS}" stroke-width="1.2"/>`;
  }

  function terraceScene() {
    return `
      <path d="M20 296 h360" stroke="${INK}" stroke-width="${SW}"/>
      <path d="M60 296 v-70 h120 v70" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M60 226 a60 44 0 0 1 120 0" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M120 182 v-16 M113 170 h14" stroke="${BRASS}" stroke-width="1.2"/>
      <rect x="82" y="244" width="16" height="24" stroke="${INK}" stroke-width="1.1" fill="none" opacity=".7"/>
      <rect x="140" y="244" width="16" height="24" stroke="${INK}" stroke-width="1.1" fill="none" opacity=".7"/>
      <path d="M212 296 v-44 q 0 -20 20 -20 h40 q 20 0 20 20 v44" stroke="${INK}" stroke-width="1.5" fill="none"/>
      <path d="M226 232 v-8 h52 v8" stroke="${INK}" stroke-width="1.2" fill="none"/>
      <path d="M300 296 v-24 M316 296 v-24" stroke="${INK}" stroke-width="1" opacity=".6"/>
      <path d="M210 200 q 30 -14 60 0 q 30 14 62 2" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>
      <path d="M236 176 q 24 -10 48 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".4"/>
      <circle cx="330" cy="80" r="18" stroke="${BRASS}" stroke-width="1.2" fill="none"/>
      <path d="M330 52 v-10 M330 118 v-10 M302 80 h-10 M368 80 h-10" stroke="${BRASS}" stroke-width="1" opacity=".6"/>
      <g stroke="${BRASS}" stroke-width="1.1" fill="none">
        <path d="M338 296 v-30 q 2 -12 12 -14 q -2 12 -4 16 q 8 -4 12 2 q -8 4 -10 10 q 8 0 8 8"/>
      </g>`;
  }

  function highlandScene() {
    return `
      <path d="M20 296 h360" stroke="${INK}" stroke-width="${SW}"/>
      <path d="M30 210 q 60 -80 110 -20 q 30 -52 70 -10 q 40 -60 90 -6 q 30 -30 60 0" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M140 190 q 12 -18 26 -4 M280 174 q 12 -16 24 -2" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>
      <path d="M20 240 q 90 -14 180 0 q 90 14 180 0" stroke="${INK}" stroke-width="1.2" fill="none" opacity=".7"/>
      <path d="M20 258 q 90 -12 180 0 q 90 12 180 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>
      <path d="M20 276 q 90 -10 180 0 q 90 10 180 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".35"/>
      <g stroke="${INK}" stroke-width="1.2" fill="none">
        <path d="M96 296 v-26 l10 -10 l10 10 v26"/>
        <path d="M96 270 h20" opacity=".6"/>
      </g>
      <g stroke="${BRASS}" stroke-width="1.1" fill="none">
        <path d="M266 296 q 2 -22 -8 -32 M276 296 q 0 -24 10 -34 M286 296 q 4 -18 -2 -28"/>
      </g>
      <path d="M150 96 q 6 -9 14 0 M172 86 q 6 -9 14 0 M196 98 q 6 -9 14 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".7"/>
      <circle cx="80" cy="70" r="14" stroke="${BRASS}" stroke-width="1.1" fill="none" opacity=".8"/>`;
  }

  function lakesideScene() {
    let reeds = '';
    for (let i = 0; i < 5; i++) {
      const x = 44 + i * 12;
      reeds += `<path d="M${x} 296 q ${i % 2 ? 4 : -4} -34 ${i % 2 ? 2 : -2} -52" stroke="${INK}" stroke-width="1.1" fill="none" opacity=".7"/>`;
    }
    return `
      <path d="M20 296 h360" stroke="${INK}" stroke-width="${SW}"/>
      ${reeds}
      <path d="M120 236 q 80 -20 160 0 q -80 20 -160 0 z" stroke="${INK}" stroke-width="1.5" fill="none"/>
      <path d="M150 236 q 50 -10 100 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>
      <path d="M200 236 v-72 l40 56 z" stroke="${INK}" stroke-width="${SW}" fill="none"/>
      <path d="M200 164 v-14" stroke="${BRASS}" stroke-width="1.3"/>
      <path d="M20 258 q 90 -10 180 0 q 90 10 180 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".4"/>
      <path d="M20 272 q 90 -8 180 0 q 90 8 180 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".28"/>
      <circle cx="312" cy="70" r="20" stroke="${BRASS}" stroke-width="1.2" fill="none"/>
      <circle cx="312" cy="70" r="27" stroke="${BRASS}" stroke-width=".7" fill="none" opacity=".4"/>
      <path d="M104 130 q 6 -9 14 0 M130 118 q 6 -9 14 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".7"/>
      <g stroke="${BRASS}" stroke-width="1.1" fill="none">
        <circle cx="330" cy="252" r="5"/><circle cx="346" cy="262" r="3.6"/>
      </g>`;
  }

  const SCENES = {
    arch: archScene, ballroom: ballroomScene, coastal: coastalScene,
    vineyard: vineyardScene, greenhouse: greenhouseScene, manor: manorScene,
    terrace: terraceScene, highland: highlandScene, lakeside: lakesideScene,
  };

  function sceneSVG(key, uid) {
    return `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">
      <defs>
        <radialGradient id="vg${uid}" cx="50%" cy="42%" r="75%">
          <stop offset="0" stop-color="#fbf7ee"/><stop offset="1" stop-color="${PAPER}"/>
        </radialGradient>
      </defs>
      <rect width="400" height="320" fill="url(#vg${uid})"/>
      ${SCENES[key]()}
    </svg>`;
  }

  /* ---------- portfolio data ---------- */
  const WORKS = [
    {
      id: 'rosemoor', scene: 'arch', style: 'garden',
      title: 'Eleanor & James', place: 'Rosemoor Estate, Connecticut', guests: 118, season: 'Late spring',
      brief: 'A garden ceremony beneath a florist-built arch of garden roses and jasmine, followed by a single long table on the lawn.',
      story: [
        'Eleanor arrived with one immovable image: walking toward James through an arch that looked as though the garden had grown it themselves. Over four months, our floral architect built exactly that — four hundred stems of garden rose, jasmine and trailing amaranthus on a hidden copper frame.',
        'Dinner was one continuous table for 118, candlelit end to end. When the string quartet packed away and the guests refused to leave the lawn, we considered it the truest review a wedding can receive.',
      ],
      detail: 'Signature detail — place cards hand-lettered on pressed rose petals from the estate garden itself.',
    },
    {
      id: 'wren', scene: 'ballroom', style: 'ballroom',
      title: 'Sofia & Alexander', place: 'The Wren Ballroom, Chicago', guests: 220, season: 'Midwinter',
      brief: 'A candlelit black-tie evening in a 1929 ballroom — five hundred candles, one orchestra, zero electric light after dusk.',
      story: [
        'The brief was a single sentence: "We want the room to feel like a held breath." Working with the ballroom\'s original brass chandeliers — dimmed to their lowest ember — we lit dinner entirely by candle: five hundred pillars in smoked glass, mirrored to infinity by the room\'s gilded panels.',
        'The cake cutting happened at midnight by design, because Alexander\'s grandmother once told him the best moments of a party are the ones that feel slightly illicit. She was right, and she danced until one.',
      ],
      detail: 'Signature detail — a twelve-piece orchestra hidden behind a lattice of winter greenery, unheard until the first dance.',
    },
    {
      id: 'amalfi', scene: 'coastal', style: 'coastal',
      title: 'Priya & Daniel', place: 'Cliffs of Positano, Amalfi Coast', guests: 64, season: 'Early autumn',
      brief: 'A cliffside ceremony above the Tyrrhenian, with dinner in a lemon grove halfway down the hill.',
      story: [
        'Sixty-four guests, three hundred stairs, one unforgettable descent. The ceremony sat on a private terrace cut into the cliff face, timed to the minute the sun touched the water — a calculation we rehearsed three evenings running.',
        'Dinner followed in the lemon grove below, where the family who farmed it for four generations insisted on cooking the first course themselves. We have learned to say yes to that sort of offer.',
      ],
      detail: 'Signature detail — a brass telescope at the reception entrance, aimed at the exact horizon point of the ceremony vows.',
    },
    {
      id: 'provence', scene: 'vineyard', style: 'destination',
      title: 'Camille & Olivier', place: 'Domaine de la Brune, Provence', guests: 96, season: 'High summer',
      brief: 'A working vineyard wedding among the rows — harvest table, lavender light, dancing until the mistral relented.',
      story: [
        'Camille grew up two valleys away and wanted the wedding to taste like her childhood. The menu came entirely from within fifteen kilometers; the wine came from the rows the guests were seated beside, harvested the autumn before the engagement.',
        'A mistral wind arrived uninvited at nine o\'clock, as it does. The contingency plan — a sail-cloth canopy rigged in forty minutes by our production team — became, honestly, the most photographed structure of the evening.',
      ],
      detail: 'Signature detail — each guest received a cutting from the vineyard\'s oldest vine, wrapped in linen, to plant at home.',
    },
    {
      id: 'palm', scene: 'greenhouse', style: 'garden',
      title: 'Margot & Henry', place: 'The Palm Conservatory, London', guests: 88, season: 'Early spring',
      brief: 'A glasshouse ceremony under the palms — rain on the roof, candlelight inside, not a single cut flower.',
      story: [
        'Margot is a botanist; the rule was that nothing growing could be cut for the wedding. Every arrangement was a living plant, loaned or potted, and afterwards rehomed to the guests\' gardens — a compliance challenge our designer still speaks of with pride.',
        'It rained all evening, which in a Victorian glasshouse is not a problem but a soundtrack. Eighty-eight people dined under palm fronds in what one guest described as "the world\'s most civilized thunderstorm."',
      ],
      detail: 'Signature detail — the guest book was a propagation journal; each attendee signed beside a cutting they would receive in spring.',
    },
    {
      id: 'whitehall', scene: 'manor', style: 'ballroom',
      title: 'Anna & Christopher', place: 'Whitehall Manor, Virginia', guests: 180, season: 'Late autumn',
      brief: 'A grand estate weekend — ceremony on the portico, dinner in the candlelit great hall, brunch in the stables.',
      story: [
        'Three days, one estate, and a guest list spanning four generations. The ceremony took the portico at golden hour; the great hall held dinner beneath portraits the family swore were watching approvingly.',
        'Our favorite production note of that year: the farewell brunch in the converted stables, where the estate\'s two elderly horses were formally invited and attended in floral halters, on their best behavior throughout.',
      ],
      detail: 'Signature detail — a string arrangement of the couple\'s first-ever concert song, kept secret from them until the aisle.',
    },
    {
      id: 'santorini', scene: 'terrace', style: 'destination',
      title: 'Natalia & Marcus', place: 'Imerovigli, Santorini', guests: 42, season: 'Early summer',
      brief: 'Forty-two guests on a caldera terrace — white architecture, brass light, and a dinner that ended at sunrise.',
      story: [
        'The smallest wedding of that year, and somehow the loudest. The ceremony occupied a private terrace at the caldera\'s edge, white linen and brass lanterns against the blue — the only color the couple permitted, beyond the sea itself.',
        'Dinner was meant to end at midnight. At four in the morning the musicians were still playing and the staff of the taverna below had joined the dancing. We adjusted the checkout times. This is what planners are for.',
      ],
      detail: 'Signature detail — handwritten letters from absent grandparents, read aloud as the sun rose over the caldera.',
    },
    {
      id: 'highland', scene: 'highland', style: 'destination',
      title: 'Fiona & Alistair', place: 'Loch Corven, Scottish Highlands', guests: 74, season: 'Late summer',
      brief: 'A lochside bothy wedding — tweed, heather, a ceilidh band, and weather that behaved exactly once it mattered.',
      story: [
        'Scotland in August is a negotiation with the sky, and we arrived with three separate weather plans laminated. In the end the loch gave us a stillness so complete that the mountains doubled themselves in the water, and the ceremony happened outdoors as dreamed.',
        'The ceilidh that followed was, by the band\'s own measure, the most enthusiastic of their thirty-year career. Several guests required shoe repairs. We count both facts as successes.',
      ],
      detail: 'Signature detail — heather cut from the hillside braided into every napkin, dried afterwards as keepsakes.',
    },
    {
      id: 'lakecomo', scene: 'lakeside', style: 'coastal',
      title: 'Giulia & Sebastian', place: 'Villa Balbianello, Lake Como', guests: 130, season: 'Early autumn',
      brief: 'Arrival by wooden boat, ceremony in the loggia, dinner on the water\'s edge as the ferries dimmed their lights.',
      story: [
        'There is only one correct way to arrive at a Lake Como wedding, and it is by boat. One hundred thirty guests crossed the water in a flotilla of polished mahogany runabouts, timed so the couple arrived last, exactly as the loggia candles were lit.',
        'The villa permits no amplified music — a restriction we turned into the evening\'s luxury: a string sextet, unamplified voices, and speeches you actually had to lean in to hear. Nobody reached for a phone all night.',
      ],
      detail: 'Signature detail — the couple\'s departure boat circled back once, purely so the photographer could catch the wake in lantern light.',
    },
  ];

  /* ---------- render portfolio ---------- */
  const grid = $('#worksGrid');
  let currentFilter = 'all';

  function renderWorks() {
    const list = WORKS.filter(w => currentFilter === 'all' || w.style === currentFilter);
    grid.innerHTML = '';
    $('#worksEmpty').hidden = list.length > 0;
    list.forEach((w, i) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'work';
      card.style.animationDelay = reduced ? '0s' : (i * 0.07) + 's';
      card.setAttribute('aria-label', `Open case study: ${w.title}, ${w.place}`);
      card.innerHTML = `
        <div class="work-illus">
          ${sceneSVG(w.scene, w.id)}
          <div class="work-veil">
            <b>${w.title}</b>
            <span>${w.place} · ${w.guests} guests</span>
          </div>
        </div>
        <div class="work-body">
          <h3>${w.title}</h3>
          <span class="w-meta">${w.style} · ${w.guests} guests</span>
        </div>`;
      card.addEventListener('click', () => openModal(w));
      grid.appendChild(card);
    });
  }

  $('#filterRow').addEventListener('click', e => {
    const chip = e.target.closest('.fchip');
    if (!chip) return;
    $$('#filterRow .fchip').forEach(c => c.classList.remove('on'));
    chip.classList.add('on');
    currentFilter = chip.dataset.f;
    renderWorks();
  });
  renderWorks();

  /* ---------- modal ---------- */
  const modal = $('#modal');
  let lastFocus = null;
  function openModal(w) {
    lastFocus = document.activeElement;
    $('#modalIllus').innerHTML = sceneSVG(w.scene, 'm' + w.id);
    $('#modalKicker').textContent = `Case study · ${w.style} wedding`;
    $('#modalTitle').textContent = w.title;
    $('#modalFacts').innerHTML = `
      <span>Location · <b>${w.place}</b></span>
      <span>Guests · <b>${w.guests}</b></span>
      <span>Season · <b>${w.season}</b></span>`;
    $('#modalStory').innerHTML = `
      <p class="detail-line">${w.brief}</p>
      ${w.story.map(p => `<p>${p}</p>`).join('')}
      <p class="detail-line">${w.detail}</p>`;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modalClose').focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalBackdrop').addEventListener('click', closeModal);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
  $('#modalInquire').addEventListener('click', () => {
    closeModal();
    $('#inquire').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    toast('Tell us what moved you — we will take it from there.');
  });

  /* ---------- testimonials carousel ---------- */
  const VOICES = [
    {
      quote: 'Isabeau asked us what we wanted the evening to feel like — not look like. That single question rearranged everything, and the wedding that followed felt like stepping inside our own best memory.',
      who: 'Eleanor & James Whitfield', where: 'Rosemoor Estate, Connecticut',
    },
    {
      quote: 'On the day itself we never once saw a clipboard, a headset, or a problem. We later learned there had been several problems. That is the entire review.',
      who: 'Priya & Daniel Mehta', where: 'Positano, Amalfi Coast',
    },
    {
      quote: 'We are both rather exacting people, and we were out-exacted at every turn. The timeline ran to the minute; the mistral wind was treated as a vendor with its own contract.',
      who: 'Camille & Olivier Fabre', where: 'Domaine de la Brune, Provence',
    },
    {
      quote: 'Our guests still talk about the candlelight, the strings, the horses at brunch. We talk about the fact that we spent our wedding weekend as guests at our own wedding.',
      who: 'Anna & Christopher Hale', where: 'Whitehall Manor, Virginia',
    },
    {
      quote: 'Forty-two people, one terrace, and a dinner that refused to end. Everafter did not plan our wedding so much as conduct it — quietly, from somewhere behind the lanterns.',
      who: 'Natalia & Marcus Voss', where: 'Imerovigli, Santorini',
    },
  ];
  const slidesEl = $('#slides');
  const dotsEl = $('#carDots');
  let carIdx = 0, carTimer = null;

  VOICES.forEach((v, i) => {
    const s = document.createElement('div');
    s.className = 'slide' + (i === 0 ? ' on' : '');
    s.innerHTML = `<blockquote>“${v.quote}”</blockquote><p class="who">${v.who}</p><p class="where">${v.where}</p>`;
    slidesEl.appendChild(s);
    const d = document.createElement('button');
    d.className = 'car-dot' + (i === 0 ? ' on' : '');
    d.setAttribute('aria-label', `Testimonial ${i + 1}`);
    d.addEventListener('click', () => { goSlide(i); restartAuto(); });
    dotsEl.appendChild(d);
  });

  function goSlide(i) {
    carIdx = (i + VOICES.length) % VOICES.length;
    $$('.slide', slidesEl).forEach((s, j) => s.classList.toggle('on', j === carIdx));
    $$('.car-dot', dotsEl).forEach((d, j) => d.classList.toggle('on', j === carIdx));
  }
  function restartAuto() {
    clearInterval(carTimer);
    if (!reduced) carTimer = setInterval(() => goSlide(carIdx + 1), 6000);
  }
  $('#carPrev').addEventListener('click', () => { goSlide(carIdx - 1); restartAuto(); });
  $('#carNext').addEventListener('click', () => { goSlide(carIdx + 1); restartAuto(); });
  restartAuto();

  /* ---------- tier buttons prefill ---------- */
  $$('.t-btn').forEach(btn => btn.addEventListener('click', () => {
    const tier = btn.dataset.tier;
    const sel = $('#qTier');
    [...sel.options].forEach(o => { if (o.text.replace(/\s+/g, ' ').trim() === tier) sel.value = o.value || o.text; });
    sel.value = tier;
    toast('A fine choice — tell us about the two of you below.');
  }));

  /* ---------- inquiry form ---------- */
  const form = $('#inqForm');
  function setErr(input, errEl, msg) {
    if (errEl) errEl.textContent = msg || '';
    input.classList.toggle('err', !!msg);
    return !msg;
  }
  const undecided = $('#qUndecided');
  const dateInput = $('#qDate');
  undecided.addEventListener('change', () => {
    dateInput.disabled = undecided.checked;
    if (undecided.checked) { dateInput.value = ''; setErr(dateInput, $('#eDate'), ''); }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    const name = $('#qName1'), email = $('#qEmail'), dest = $('#qDest'), guests = $('#qGuests'), budget = $('#qBudget');

    ok = setErr(name, $('#eName1'), name.value.trim().length >= 2 ? '' : 'May we have your name?') && ok;
    ok = setErr(email, $('#eEmail'), /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) ? '' : 'That email doesn’t look quite right.') && ok;

    let dateMsg = '';
    if (!undecided.checked) {
      if (!dateInput.value) dateMsg = 'A date, or tick the box below if undecided.';
      else {
        const chosen = new Date(dateInput.value + 'T12:00:00');
        const today = new Date(); today.setHours(0, 0, 0, 0);
        if (chosen < today) dateMsg = 'That date has already passed — lucky guests.';
        else {
          const months = (chosen - today) / (1000 * 60 * 60 * 24 * 30.4);
          if (months < 2) dateMsg = 'We lovingly require at least two months’ notice.';
        }
      }
    }
    ok = setErr(dateInput, $('#eDate'), dateMsg) && ok;

    ok = setErr(dest, $('#eDest'), dest.value.trim().length >= 2 ? '' : 'Even “somewhere warm” will do — but do tell us something.') && ok;
    ok = setErr(guests, $('#eGuests'), guests.value ? '' : 'A rough guess is perfectly fine.') && ok;
    ok = setErr(budget, $('#eBudget'), budget.value ? '' : 'Honesty here serves you — we plan accordingly.') && ok;

    if (!ok) {
      toast('A few fields need a moment of attention.');
      return;
    }
    form.querySelectorAll('.f-row, .f-field, .f-submit').forEach(el => { el.style.display = 'none'; });
    $('#qSuccess').hidden = false;
    toast('Inquiry received — welcome to Everafter.');
  });
  $$('#inqForm input, #inqForm select').forEach(inp => inp.addEventListener('input', () => {
    inp.classList.remove('err');
    const errEl = inp.closest('.f-field')?.querySelector('.f-err');
    if (errEl) errEl.textContent = '';
  }));
})();
