/* Railnocturne — overnight trains, slow travel */
(() => {
  'use strict';
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ============ data ============ */
  const ROUTES = [
    {
      id: 'caledonian', name: 'The Caledonian Highlander',
      from: 'London Euston', to: 'Fort William', dep: '21:15', arr: '09:57', plus: true,
      hours: '13h 30m', km: 819, base: 189, terrain: 'mountain', moonType: 'crescent',
      note: 'Britain’s most magical mile: the West Highland line at dawn',
      pts: [{ x: 500, y: 356, n: 'London Euston', t: '21:15' }, { x: 448, y: 240, n: 'Crewe', t: '00:58' }, { x: 402, y: 146, n: 'Glasgow', t: '06:12' }, { x: 346, y: 70, n: 'Fort William', t: '09:57' }]
    },
    {
      id: 'nightjet', name: 'Venice Nightjet',
      from: 'Vienna', to: 'Venice', dep: '20:13', arr: '08:42', plus: true,
      hours: '12h 29m', km: 765, base: 149, terrain: 'snow', moonType: 'full',
      note: 'Alpine passes by starlight, the lagoon for breakfast',
      pts: [{ x: 560, y: 100, n: 'Vienna', t: '20:13' }, { x: 508, y: 186, n: 'Villach', t: '00:21' }, { x: 466, y: 272, n: 'Udine', t: '06:38' }, { x: 428, y: 336, n: 'Venice', t: '08:42' }]
    },
    {
      id: 'heritage', name: 'Orient Heritage',
      from: 'Paris', to: 'Istanbul', dep: '18:22', arr: '17:40', plus2: true,
      hours: '2 nights', km: 2963, base: 890, terrain: 'plains', moonType: 'crescent',
      note: 'The 1883 classic, restored — brass, mahogany and civility',
      pts: [{ x: 168, y: 118, n: 'Paris', t: '18:22' }, { x: 336, y: 128, n: 'Strasbourg', t: '21:04' }, { x: 470, y: 168, n: 'Vienna', t: '08:10' }, { x: 588, y: 202, n: 'Budapest', t: '12:45' }, { x: 690, y: 260, n: 'Bucharest', t: '04:30' }, { x: 810, y: 304, n: 'Istanbul', t: '17:40' }]
    },
    {
      id: 'zephyr', name: 'California Zephyr',
      from: 'Chicago', to: 'Emeryville', dep: '14:00', arr: '16:10', plus2: true,
      hours: '2 nights', km: 3924, base: 326, terrain: 'plains', moonType: 'full',
      note: 'The Rockies and the Sierra from a glass observation car',
      pts: [{ x: 262, y: 108, n: 'Chicago', t: '14:00' }, { x: 376, y: 160, n: 'Omaha', t: '22:05' }, { x: 488, y: 214, n: 'Denver', t: '07:15' }, { x: 600, y: 260, n: 'Salt Lake City', t: '23:05' }, { x: 712, y: 298, n: 'Reno', t: '08:36' }, { x: 788, y: 336, n: 'Emeryville', t: '16:10' }]
    },
    {
      id: 'ghan', name: 'The Ghan',
      from: 'Adelaide', to: 'Darwin', dep: '12:15', arr: '17:30', plus2: true,
      hours: '2 nights', km: 2979, base: 689, terrain: 'desert', moonType: 'crescent',
      note: 'Fifty-four hours through the red heart of a continent',
      pts: [{ x: 468, y: 336, n: 'Adelaide', t: '12:15' }, { x: 492, y: 268, n: 'Port Augusta', t: '17:40' }, { x: 512, y: 178, n: 'Alice Springs', t: '13:45' }, { x: 532, y: 92, n: 'Katherine', t: '09:15' }, { x: 546, y: 52, n: 'Darwin', t: '17:30' }]
    },
    {
      id: 'nordland', name: 'Aurora Nordland',
      from: 'Stockholm', to: 'Narvik', dep: '18:11', arr: '13:11', plus: true,
      hours: '19h 00m', km: 1517, base: 219, terrain: 'forest', moonType: 'full',
      note: 'Nineteen hours north, into the land of the aurora',
      pts: [{ x: 556, y: 328, n: 'Stockholm', t: '18:11' }, { x: 520, y: 284, n: 'Uppsala', t: '18:55' }, { x: 470, y: 182, n: 'Boden', t: '06:40' }, { x: 432, y: 118, n: 'Kiruna', t: '10:27' }, { x: 404, y: 92, n: 'Abisko', t: '11:42' }, { x: 372, y: 66, n: 'Narvik', t: '13:11' }]
    }
  ];

  const TIERS = {
    couchette: {
      key: 'couchette', tier: 'Tier I', name: 'Couchette', mult: 1, tagline: null,
      desc: 'The sociable classic — a snug bunk in a shared four-berth compartment, strangers who become friends by midnight.',
      amen: ['Real mattress pad, duvet and pillow', 'Shared washroom at the corridor end', 'Breakfast basket delivered at dawn', 'Reading lamp and night blind at every bunk'],
      priceNote: 'per traveler'
    },
    sleeper: {
      key: 'sleeper', tier: 'Tier II', name: 'Sleeper', mult: 2.2, tagline: 'most loved',
      desc: 'Your own lockable compartment. By day a sofa and a window seat; by night, proper beds made up while you dine.',
      amen: ['Private compartment for 1–3 travelers', 'Washbasin, towels and toiletries', 'Attendant service and evening turndown', 'Hot breakfast served in your compartment'],
      priceNote: 'per traveler'
    },
    grand: {
      key: 'grand', tier: 'Tier III', name: 'Grand Suite', mult: 4.4, tagline: null,
      desc: 'A rolling hotel room: double bed, en-suite shower, armchair by the window, and dinner in the dining car included.',
      amen: ['Double bed with hotel-grade linen', 'Private en-suite shower and WC', 'Three-course dining-car supper included', 'Champagne on boarding, priority berths'],
      priceNote: 'per traveler'
    }
  };

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* ============ toast ============ */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
  }

  /* ============ nav ============ */
  const topnav = $('#topnav');
  const burger = $('#navBurger');
  const mnav = $('#mnav');
  window.addEventListener('scroll', () => {
    topnav.classList.toggle('scrolled', window.scrollY > 8);
    $('#toTop').classList.toggle('show', window.scrollY > 620);
  }, { passive: true });
  burger.addEventListener('click', () => mnav.classList.toggle('open'));
  $$('a', mnav).forEach(a => a.addEventListener('click', () => mnav.classList.remove('open')));
  $('#mnavBook').addEventListener('click', () => {
    mnav.classList.remove('open');
    $('#booking').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  });
  $('#navBook').addEventListener('click', () => {
    $('#booking').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  });
  $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));

  /* scrollspy */
  const spyLinks = $$('.nav-links a');
  const spySections = spyLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        spyLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  spySections.forEach(s => spy.observe(s));

  /* ============ reveal + counters ============ */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('vis');
        revealIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  if (!RM) $$('.reveal').forEach(el => revealIO.observe(el));
  else $$('.reveal').forEach(el => el.classList.add('vis'));

  function countUp(el) {
    const to = +el.dataset.to;
    const suffix = el.dataset.suffix || '';
    const fmt = n => n.toLocaleString('en-US') + suffix;
    if (RM) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1400;
    (function frame(t) {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(to * e));
      if (p < 1) requestAnimationFrame(frame);
    })(t0);
  }
  const cntIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { countUp(en.target); cntIO.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  $$('.count').forEach(el => cntIO.observe(el));

  /* ============ hero train parallax-lite (skip — scene is in-flow) ============ */

  /* ============ map ============ */
  const mapBase = $('#mapBase');
  const mapRouteG = $('#mapRoute');
  const mapOverlay = $('#mapOverlay');

  function renderMapBase() {
    const gr = [];
    for (let i = 1; i < 6; i++) gr.push(`<line x1="${i * 166}" y1="0" x2="${i * 166}" y2="420" stroke="#232c58" stroke-width="1" opacity=".5"/>`);
    for (let i = 1; i < 4; i++) gr.push(`<line x1="0" y1="${i * 105}" x2="1000" y2="${i * 105}" stroke="#232c58" stroke-width="1" opacity=".5"/>`);
    const stars = [[90, 60], [230, 40], [420, 74], [640, 46], [830, 70], [940, 130], [120, 200], [880, 220]]
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.3 : 1.7}" fill="#fff" opacity=".35"/>`).join('');
    const compass = `
      <g transform="translate(70 62)" opacity=".85">
        <circle r="21" fill="none" stroke="#c9a227" stroke-width="1.2" opacity=".8"/>
        <circle r="15" fill="none" stroke="#c9a227" stroke-width=".7" opacity=".5"/>
        <path d="M0 -15 4 0 0 15 -4 0Z" fill="#c9a227"/>
        <text y="-27" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" fill="#c9a227" font-weight="700">N</text>
      </g>`;
    const engine = `
      <g transform="translate(818 342)" opacity=".55">
        <rect x="20" y="10" width="52" height="20" rx="4" fill="#2c3560"/>
        <rect x="0" y="16" width="18" height="14" rx="3" fill="#2c3560"/>
        <rect x="58" y="2" width="8" height="10" rx="2" fill="#2c3560"/>
        <rect x="26" y="14" width="8" height="8" rx="1.5" fill="#ffb454"/>
        <rect x="38" y="14" width="8" height="8" rx="1.5" fill="#ffb454" opacity=".7"/>
        <circle cx="14" cy="33" r="5" fill="none" stroke="#2c3560" stroke-width="3"/>
        <circle cx="34" cy="33" r="5" fill="none" stroke="#2c3560" stroke-width="3"/>
        <circle cx="54" cy="33" r="5" fill="none" stroke="#2c3560" stroke-width="3"/>
        <path d="M-8 40h100" stroke="#2c3560" stroke-width="2"/>
      </g>`;
    mapBase.innerHTML = gr.join('') + stars + compass + engine +
      `<text class="map-note" x="908" y="34" text-anchor="middle">not to scale —</text>
       <text class="map-note" x="908" y="48" text-anchor="middle">drawn for dreamers</text>`;
  }

  function curvePath(pts) {
    if (pts.length === 2) {
      const [a, b] = pts;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      const cx = mx - dy * 0.14 * (len / 100), cy = my + dx * 0.14 * (len / 100);
      return `M${a.x} ${a.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`;
    }
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
      d += ` Q${p0.x} ${p0.y} ${mx} ${my}`;
    }
    const last = pts[pts.length - 1];
    d += ` T${last.x} ${last.y}`;
    return d;
  }

  function flip(mid, lo, hi) { return lo + hi - mid; }

  function renderMap(route) {
    const d = curvePath(route.pts);
    const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    tmp.setAttribute('d', d);
    const len = Math.ceil(tmp.getTotalLength());

    /* station labels — nudge to nearest edge */
    const W = 1000, H = 420;
    const stations = route.pts.map((p, i) => {
      const end = i === 0 || i === route.pts.length - 1;
      const dists = [
        { side: 'top', v: p.y },
        { side: 'bottom', v: H - p.y },
        { side: 'left', v: p.x },
        { side: 'right', v: W - p.x }
      ].sort((a, b) => a.v - b.v);
      const s = dists[0].side;
      let tx, ty, anchor = 'middle', lx = null, ly = null;
      if (s === 'top') { tx = p.x; ty = Math.max(16, p.y - 14); anchor = 'middle'; lx = tx; ly = 10; }
      else if (s === 'bottom') { tx = p.x; ty = Math.min(H - 8, p.y + 26); lx = tx; ly = H - 6; }
      else if (s === 'left') { tx = Math.max(8, p.x - 12); ty = p.y - 10; anchor = 'start'; lx = 8; ly = ty + 14; }
      else { tx = Math.min(W - 8, p.x + 12); ty = p.y - 10; anchor = 'end'; lx = W - 8; ly = ty + 14; }
      const delay = RM ? 0 : (0.5 + i * 0.28).toFixed(2);
      return `
        <g class="station-pop" style="animation-delay:${delay}s;transform-origin:${p.x}px ${p.y}px">
          <circle cx="${p.x}" cy="${p.y}" r="${end ? 7 : 4.5}" fill="${end ? '#ffb454' : '#141c3f'}" stroke="${end ? '#ffe4ae' : '#c9a227'}" stroke-width="${end ? 2.5 : 2}"/>
          ${end ? `<circle cx="${p.x}" cy="${p.y}" r="12" fill="none" stroke="#ffb454" stroke-width="1" opacity=".4"/>` : ''}
          <text class="map-label ${end ? 'end' : ''}" x="${tx}" y="${ty}" text-anchor="${anchor}">${p.n}</text>
          <text class="map-time" x="${lx}" y="${ly}" text-anchor="${anchor}">${p.t}</text>
        </g>`;
    }).join('');

    const drawing = RM
      ? `<path d="${d}" fill="none" stroke="#c9a227" stroke-width="2.2" stroke-dasharray="1 8" stroke-linecap="round"/>`
      : `
        <path d="${d}" fill="none" stroke="#ffb454" stroke-width="3" stroke-linecap="round"
          stroke-dasharray="${len}" stroke-dashoffset="${len}"
          style="animation:mapDraw 1.5s cubic-bezier(.5,0,.3,1) forwards" opacity=".9"/>
        <path d="${d}" fill="none" stroke="#c9a227" stroke-width="2.2" stroke-dasharray="1 8" stroke-linecap="round"
          opacity="0" style="animation:mapDashIn .5s ease 1.7s forwards"/>`;

    let trainDot;
    if (RM) {
      const mid = tmp.getPointAtLength(len * 0.55);
      trainDot = `<g transform="translate(${mid.x} ${mid.y})">
        <circle r="10" fill="#ffb454" opacity=".16"/><circle r="4.5" fill="#ffe4ae"/><circle r="2" fill="#ffb454" cx="10"/>
      </g>`;
    } else {
      trainDot = `<g visibility="hidden">
        <set attributeName="visibility" to="visible" begin="1.6s"/>
        <circle r="10" fill="#ffb454" opacity=".16"/>
        <circle r="4.5" fill="#ffe4ae"/>
        <circle r="2.2" fill="#ffb454" cx="10"/>
        <animateMotion dur="7s" repeatCount="indefinite" rotate="auto" path="${d}"/>
      </g>`;
    }

    mapRouteG.innerHTML = drawing;
    mapOverlay.innerHTML = stations + trainDot;

    /* header */
    $('#mapName').textContent = route.name;
    $('#mapMeta').textContent = `${route.from} → ${route.to} · ${route.hours} · ${route.km.toLocaleString('en-US')} km`;
    const suffix = route.plus2 ? '<em>+2</em>' : route.plus ? '<em>+1</em>' : '';
    $('#mapTimes').innerHTML = `<span><i>dep</i> ${route.dep}</span><span class="mt-arrow">→</span><span><i>arr</i> ${route.arr} ${suffix}</span>`;
  }

  /* inject keyframes for map drawing */
  const styleEl = document.createElement('style');
  styleEl.textContent = `@keyframes mapDraw{to{stroke-dashoffset:0}}@keyframes mapDashIn{to{opacity:1}}`;
  document.head.appendChild(styleEl);

  /* ============ route cards ============ */
  function vignette(route) {
    const starPts = [[40, 22], [110, 14], [180, 30], [252, 18], [322, 26], [290, 44], [70, 44], [150, 48]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#fff" opacity=".55"/>`).join('');
    const moon = route.moonType === 'crescent'
      ? `<circle cx="320" cy="30" r="13" fill="#efe6cd"/><circle cx="325" cy="26" r="11" fill="#141c3f"/>`
      : `<circle cx="320" cy="30" r="12" fill="#efe6cd"/><circle cx="320" cy="30" r="20" fill="#efe6cd" opacity=".14"/>`;
    let hills = '';
    if (route.terrain === 'mountain') {
      hills = `<path d="M0 132 60 74l42 34 50-44 46 38 44-30 52 40 46-22 40 26v16H0z" fill="#131a3e"/>
               <path d="M42 90 60 74l18 16-8-2-4-6-6 6-8 2z" fill="#4a5590" opacity=".7"/>
               <path d="M136 84 152 64l16 18-7-3-5-7-5 7z" fill="#4a5590" opacity=".6"/>`;
    } else if (route.terrain === 'snow') {
      hills = `<path d="M0 132 48 88l40 26 56-46 48 36 50-28 54 36 44-20 40 24v16H0z" fill="#1a2450"/>
               <path d="M128 88 144 68l18 20-8-3-5-8-6 8z" fill="#8d97c4" opacity=".8"/>
               <path d="M226 88 242 76l14 14-6-2-4-6-5 6z" fill="#8d97c4" opacity=".7"/>`;
    } else if (route.terrain === 'forest') {
      const pines = [30, 78, 128, 182, 240, 292, 340].map((x, i) =>
        `<path d="M${x} 132v-14l-9 0 9-16-8 0 12-20 12 20-8 0 9 16-9 0v14z" fill="#0a0f29" transform="translate(${i % 2 ? 6 : 0} ${-(i % 3) * 4})"/>`
      ).join('');
      hills = `<path d="M0 132q90-20 180-10t180 6v4H0z" fill="#0d1330"/>${pines}`;
    } else if (route.terrain === 'desert') {
      hills = `<path d="M0 132q70-26 150-10t210 6v4H0z" fill="#231a3e"/>
               <path d="M0 132q110-10 190 2t170 0v-2H0z" fill="#18122e"/>`;
    } else {
      hills = `<path d="M0 132q80-18 170-8t190 4v4H0z" fill="#101737"/>
               <path d="M250 132q40-22 90-14t20 14z" fill="#131a3e"/>`;
    }
    return `<svg viewBox="0 0 360 132" preserveAspectRatio="xMidYMid slice">
      <rect width="360" height="132" fill="#10173a"/>
      <rect width="360" height="132" fill="url(#vg)"/>
      <defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a0f27"/><stop offset="1" stop-color="#232c58"/>
      </linearGradient></defs>
      ${starPts}${moon}${hills}
      <rect x="0" y="124" width="360" height="8" fill="#080c20"/>
      <g transform="translate(140 96)">
        <rect x="0" y="6" width="88" height="18" rx="4" fill="#1a2148"/>
        <rect x="8" y="10" width="9" height="8" rx="1.5" fill="#ffb454"/>
        <rect x="21" y="10" width="9" height="8" rx="1.5" fill="#ffca7a"/>
        <rect x="34" y="10" width="9" height="8" rx="1.5" fill="#ffb454" opacity=".85"/>
        <rect x="47" y="10" width="9" height="8" rx="1.5" fill="#10173a"/>
        <rect x="60" y="10" width="9" height="8" rx="1.5" fill="#f5a83e"/>
        <rect x="73" y="10" width="9" height="8" rx="1.5" fill="#ffb454" opacity=".8"/>
        <circle cx="14" cy="26" r="3.4" fill="#060a1c" stroke="#2c3560" stroke-width="1.5"/>
        <circle cx="74" cy="26" r="3.4" fill="#060a1c" stroke="#2c3560" stroke-width="1.5"/>
      </g>
    </svg>`;
  }

  const routeGrid = $('#routeGrid');
  let selectedRoute = ROUTES[0].id;

  function renderRouteCards() {
    routeGrid.innerHTML = ROUTES.map(r => `
      <article class="route-card ${r.id === selectedRoute ? 'on' : ''}" data-id="${r.id}" tabindex="0" role="button" aria-pressed="${r.id === selectedRoute}">
        <div class="rc-vign">${vignette(r)}</div>
        <div class="rc-body">
          <h3 class="rc-name">${r.name}</h3>
          <p class="rc-ends">${r.from} → ${r.to}</p>
          <div class="rc-meta">
            <span>dep <b>${r.dep}</b></span>
            <span>arr <b>${r.arr}${r.plus2 ? ' +2' : r.plus ? ' +1' : ''}</b></span>
            <span><b>${r.hours}</b></span>
            <span><b>${r.km.toLocaleString('en-US')}</b> km</span>
          </div>
          <div class="rc-foot">
            <span class="rc-price">from <b>$${r.base}</b> / berth</span>
            <span class="rc-map-btn">view line</span>
          </div>
        </div>
      </article>`).join('');
    $$('.route-card', routeGrid).forEach(card => {
      const act = () => selectRoute(card.dataset.id, true);
      card.addEventListener('click', act);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); }
      });
    });
  }

  function selectRoute(id, announce) {
    selectedRoute = id;
    const route = ROUTES.find(r => r.id === id);
    renderMap(route);
    $$('.route-card', routeGrid).forEach(c => {
      const on = c.dataset.id === id;
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', on);
    });
    if (announce) {
      $('#mapPanel').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' });
      toast(`${route.name} traced on the night map`);
    }
    /* keep calculators in sync */
    calcState.route = id;
    $('#calcRoute').value = id;
    updateCalc();
    $('#bRoute').value = id;
  }

  /* ============ cabins ============ */
  const PANEL = '#221d45';
  const BRASSL = '#c9a227';
  const AMBERW = '#ffb454';

  function shell(inner) {
    return `<svg viewBox="0 0 400 200">
      <rect x="10" y="8" width="380" height="184" rx="20" fill="#181340" stroke="#c9a227" stroke-width="2"/>
      <rect x="10" y="8" width="380" height="184" rx="20" fill="none" stroke="#000" stroke-width=".5" opacity=".3"/>
      <rect x="24" y="20" width="352" height="160" rx="10" fill="${PANEL}"/>
      <rect x="24" y="20" width="352" height="7" rx="3" fill="${BRASSL}" opacity=".55"/>
      ${inner}
      <rect x="24" y="173" width="352" height="7" rx="3" fill="${BRASSL}" opacity=".4"/>
    </svg>`;
  }
  const windowSvg = (x, w) => `
    <rect x="${x}" y="36" width="${w}" height="50" rx="8" fill="#0d1330" stroke="${BRASSL}" stroke-width="1.6"/>
    <circle cx="${x + 14}" cy="50" r="1.4" fill="#fff" opacity=".7"/>
    <circle cx="${x + w - 16}" cy="60" r="1.2" fill="#fff" opacity=".55"/>
    <circle cx="${x + w * .5}" cy="44" r="1" fill="#fff" opacity=".5"/>
    <path d="M${x + 6} 84q${w / 2 - 6}-14 ${w - 12} 0v2h-${w - 12}z" fill="#1a2450"/>
    <rect x="${x}" y="36" width="${w}" height="50" rx="8" fill="none" stroke="#000" stroke-width=".4" opacity=".3"/>
    <circle cx="${x + w - 18}" cy="46" r="6" fill="#efe6cd" opacity=".85"/>
    <circle cx="${x + w - 15}" cy="44" r="5" fill="#0d1330"/>`;
  const ceilingGlow = cx => `
    <ellipse cx="${cx}" cy="40" rx="52" ry="13" fill="${AMBERW}" opacity=".13"/>
    <circle cx="${cx}" cy="27" r="4" fill="${AMBERW}"/>`;
  const floorLine = `<rect x="24" y="166" width="352" height="3" fill="#16113a"/>`;

  function couchetteSvg() {
    const bunk = (x, y) => `
      <rect x="${x}" y="${y}" width="112" height="12" rx="4" fill="#39306b"/>
      <rect x="${x + 3}" y="${y - 4}" width="106" height="6" rx="3" fill="#4a3f80"/>
      <rect x="${x + 5}" y="${y - 4}" width="22" height="6" rx="3" fill="#f5efe2"/>`;
    return shell(`
      ${ceilingGlow(200)}
      ${windowSvg(150, 100)}
      ${bunk(48, 96)}${bunk(48, 134)}
      ${bunk(240, 96)}${bunk(240, 134)}
      <rect x="196" y="86" width="6" height="76" rx="3" fill="${BRASSL}" opacity=".7"/>
      <path d="M199 96h12M199 116h12M199 136h12M199 156h12" stroke="${BRASSL}" stroke-width="2.5" opacity=".7"/>
      <circle cx="60" cy="72" r="2.6" fill="${BRASSL}"/><rect x="55" y="76" width="10" height="12" rx="2" fill="#6d5730"/>
      ${floorLine}
    `);
  }

  function sleeperSvg() {
    return shell(`
      ${ceilingGlow(200)}
      ${windowSvg(158, 110)}
      <rect x="46" y="118" width="128" height="34" rx="6" fill="#39306b"/>
      <rect x="46" y="112" width="128" height="10" rx="4" fill="#4a3f80"/>
      <rect x="52" y="104" width="26" height="14" rx="4" fill="#f5efe2"/>
      <rect x="84" y="106" width="24" height="12" rx="4" fill="#e8dfc8"/>
      <rect x="46" y="152" width="128" height="10" rx="4" fill="#2a2354"/>
      <rect x="230" y="124" width="94" height="8" rx="3" fill="#4a3f80" transform="rotate(38 230 128)"/>
      <rect x="318" y="94" width="34" height="6" rx="3" fill="#f5efe2"/>
      <rect x="318" y="102" width="34" height="4" rx="2" fill="${BRASSL}" opacity=".6"/>
      <circle cx="335" cy="88" r="4" fill="#8d97c4" opacity=".8"/>
      <rect x="322" y="146" width="30" height="16" rx="3" fill="#2a2354"/>
      <rect x="326" y="150" width="22" height="8" rx="2" fill="#e8dfc8"/>
      ${floorLine}
    `);
  }

  function grandSvg() {
    return shell(`
      ${ceilingGlow(150)}${ceilingGlow(300)}
      ${windowSvg(80, 120)}
      <rect x="214" y="120" width="140" height="36" rx="6" fill="#39306b"/>
      <rect x="214" y="113" width="140" height="10" rx="4" fill="#4a3f80"/>
      <rect x="220" y="104" width="30" height="14" rx="4" fill="#f5efe2"/>
      <rect x="254" y="104" width="30" height="14" rx="4" fill="#f5efe2"/>
      <rect x="214" y="156" width="140" height="10" rx="4" fill="#2a2354"/>
      <path d="M214 156h140" stroke="${BRASSL}" stroke-width="1.4" opacity=".7"/>
      <rect x="60" y="104" width="26" height="48" rx="10" fill="#39306b"/>
      <rect x="60" y="146" width="30" height="10" rx="4" fill="#2a2354"/>
      <rect x="36" y="120" width="16" height="32" rx="3" fill="#6d5730"/>
      <circle cx="44" cy="112" r="7" fill="${AMBERW}" opacity=".9"/>
      <circle cx="44" cy="112" r="12" fill="${AMBERW}" opacity=".18"/>
      <rect x="360" y="96" width="4" height="58" rx="2" fill="${BRASSL}" opacity=".8"/>
      <path d="M352 96h16M352 154h16" stroke="${BRASSL}" stroke-width="2" opacity=".8"/>
      ${floorLine}
    `);
  }

  const TIER_SVG = { couchette: couchetteSvg, sleeper: sleeperSvg, grand: grandSvg };

  const cabinGrid = $('#cabinGrid');
  function renderCabins() {
    cabinGrid.innerHTML = Object.values(TIERS).map(t => `
      <article class="cabin-card ${calcState.tier === t.key ? 'on' : ''}" data-tier="${t.key}">
        ${t.tagline ? `<span class="cabin-badge">${t.tagline}</span>` : ''}
        <div class="cabin-cut">${TIER_SVG[t.key]()}</div>
        <div class="cb-body">
          <span class="cb-tier">${t.tier}</span>
          <h3 class="cb-name">${t.name}</h3>
          <p class="cb-desc">${t.desc}</p>
          <ul class="cb-amen">${t.amen.map(a => `<li>${a}</li>`).join('')}</ul>
          <div class="cb-price"><b>×${t.mult}</b><span>of route fare · ${t.priceNote}</span></div>
        </div>
      </article>`).join('');
    $$('.cabin-card', cabinGrid).forEach(card => {
      card.addEventListener('click', () => setTier(card.dataset.tier));
    });
  }

  function setTier(key) {
    calcState.tier = key;
    $$('.tier-chip').forEach(c => c.classList.toggle('on', c.dataset.tier === key));
    $$('.cabin-card', cabinGrid).forEach(c => c.classList.toggle('on', c.dataset.tier === key));
    updateCalc();
  }

  /* ============ calculator ============ */
  const calcState = { route: ROUTES[0].id, tier: 'couchette', pax: 2, date: null };
  const money = n => '$' + Math.round(n).toLocaleString('en-US');

  function initCalc() {
    const sel = $('#calcRoute');
    sel.innerHTML = ROUTES.map(r => `<option value="${r.id}">${r.name} — ${r.from} → ${r.to}</option>`).join('');
    sel.value = calcState.route;
    sel.addEventListener('change', () => {
      calcState.route = sel.value;
      /* light-touch sync: highlight matching card without scrolling */
      selectedRoute = sel.value;
      renderMap(ROUTES.find(r => r.id === sel.value));
      $$('.route-card', routeGrid).forEach(c => c.classList.toggle('on', c.dataset.id === sel.value));
      updateCalc();
    });
    $$('.tier-chip').forEach(c => c.addEventListener('click', () => setTier(c.dataset.tier)));
    $('#paxMinus').addEventListener('click', () => {
      calcState.pax = Math.max(1, calcState.pax - 1);
      $('#paxCount').textContent = calcState.pax;
      updateCalc();
    });
    $('#paxPlus').addEventListener('click', () => {
      calcState.pax = Math.min(6, calcState.pax + 1);
      $('#paxCount').textContent = calcState.pax;
      updateCalc();
    });
    const d = $('#calcDate');
    const today = new Date();
    const iso = dt => dt.toISOString().slice(0, 10);
    d.min = iso(today);
    const maxD = new Date(today); maxD.setMonth(maxD.getMonth() + 11);
    d.max = iso(maxD);
    const def = new Date(today); def.setDate(def.getDate() + 21);
    d.value = iso(def);
    calcState.date = def;
    d.addEventListener('change', () => {
      calcState.date = d.value ? new Date(d.value + 'T12:00:00') : null;
      updateCalc();
    });
  }

  function fareLines(route, tierKey, pax, date) {
    const lines = [];
    const base = route.base;
    const tierMult = TIERS[tierKey].mult;
    const perBerth = base * tierMult;
    lines.push([`Base fare · ${TIERS[tierKey].name}`, money(perBerth)]);
    lines.push([`× ${pax} traveler${pax > 1 ? 's' : ''}`, money(perBerth * pax)]);
    let subtotal = perBerth * pax;
    if (pax >= 2) {
      const disc = subtotal * (pax >= 4 ? 0.10 : 0.05);
      lines.push([pax >= 4 ? 'Group of 4+ saving (−10%)' : 'Traveling together saving (−5%)', '−' + money(disc)]);
      subtotal -= disc;
    }
    if (date) {
      const dow = date.getDay();
      if (dow === 5 || dow === 0 || dow === 6) {
        const wk = subtotal * 0.12;
        lines.push(['Weekend departure supplement (+12%)', '+' + money(wk)]);
        subtotal += wk;
      }
    }
    const fees = 9 * pax + 4;
    lines.push(['Berth reservation + carbon offset', money(fees)]);
    return { lines, total: subtotal + fees, perBerth };
  }

  function updateCalc() {
    const route = ROUTES.find(r => r.id === calcState.route);
    const { lines, total } = fareLines(route, calcState.tier, calcState.pax, calcState.date);
    $('#crRoute').textContent = route.name;
    $('#crTier').textContent = `${TIERS[calcState.tier].name} · ${calcState.pax} traveler${calcState.pax > 1 ? 's' : ''}` +
      (calcState.date ? ` · ${calcState.date.getDate()} ${MONTHS[calcState.date.getMonth()]}` : '');
    $('#crLines').innerHTML = lines.map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('');
    $('#crTotal').textContent = money(total);
    $('#crPer').textContent = `${money(total / calcState.pax)} per traveler, all in`;
  }

  /* ============ journey timeline ============ */
  const STOPS = [
    { time: '18:11', name: 'Stockholm Central', tag: 'departure', text: 'Board from 17:30. The attendant takes your ticket, the whistle sounds, and the city slides backward into the dusk.' },
    { time: '19:40', name: 'Dinner in the bistro car', tag: 'evening', text: 'Swedish meatballs or the vegetarian plankstek, eaten to the rhythm of the points. Tables are shared — so are the stories.' },
    { time: '21:30', name: 'Berths made up', tag: 'turndown', text: 'Return to find sofas transformed into beds, curtains drawn, a chocolate on each pillow. The train rocks you north.' },
    { time: '06:38', name: 'Boden', tag: 'night stop', text: 'Half awake, half dreaming: snow on the platform lamps, breath like smoke. The Arctic is close now — back to sleep.' },
    { time: '09:12', name: 'Crossing the Arctic Circle', tag: 'morning', text: 'Coffee appears as the line crosses 66°33′. In winter the sun barely rises; in summer it never quite set. Either way, magic.' },
    { time: '10:27', name: 'Kiruna', tag: 'iron country', text: 'The world’s largest iron-ore mine glides past, followed by a hundred kilometers of silent birch forest and frozen mires.' },
    { time: '11:42', name: 'Abisko', tag: 'aurora country', text: 'The station sign reads “aurora sky station”. In season, eight guests out of ten see the lights from this very line.' },
    { time: '13:11', name: 'Narvik', tag: 'arrival', text: 'Nineteen hours after Stockholm: fjords, mountains, salt air. You arrived rested, fed, and slightly in love with trains.' }
  ];

  function renderTimeline() {
    $('#tlNodes').innerHTML = STOPS.map(s => `
      <div class="tl-node">
        <span class="tl-pin"></span>
        <div class="tl-card">
          <span class="tl-tag">${s.tag}</span>
          <span class="tl-time">${s.time}</span>
          <h4>${s.name}</h4>
          <p>${s.text}</p>
        </div>
      </div>`).join('');
  }

  function initTimeline() {
    renderTimeline();
    const nodes = $$('.tl-node');
    if (!RM) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('vis');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.3 });
      nodes.forEach(n => io.observe(n));
    } else nodes.forEach(n => n.classList.add('vis'));

    const spine = $('.tl-spine');
    const fill = $('#tlFill');
    const moon = $('#tlMoon');
    const icon = $('#tlIconPath');
    const MOON_PATH = 'M20 13.2A8.1 8.1 0 0 1 10.8 4 8.2 8.2 0 1 0 20 13.2z';
    const SUN_PATH = 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4';
    function update() {
      const tl = $('#timeline');
      const r = tl.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.62 - r.top) / r.height));
      fill.style.height = (p * 100).toFixed(2) + '%';
      moon.style.top = (p * 100).toFixed(2) + '%';
      icon.setAttribute('d', p > 0.62 ? SUN_PATH : MOON_PATH);
      icon.setAttribute('fill', p > 0.62 ? '#e3c86a' : '#ffb454');
      if (RM) fill.style.height = '100%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    if (RM) { moon.style.top = '100%'; icon.setAttribute('d', SUN_PATH); }
  }

  /* ============ booking ============ */
  function initBooking() {
    $('#bRoute').innerHTML = '<option value="">Choose your line…</option>' +
      ROUTES.map(r => `<option value="${r.id}">${r.name} — ${r.from} → ${r.to}</option>`).join('');
    const d = $('#bDate');
    const iso = dt => dt.toISOString().slice(0, 10);
    d.min = iso(new Date());
    const maxD = new Date(); maxD.setMonth(maxD.getMonth() + 11);
    d.max = iso(maxD);
  }

  const REFC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const makeRef = () => 'RN-' + Array.from({ length: 5 }, () => REFC[Math.floor(Math.random() * REFC.length)]).join('');

  function setErr(input, errEl, msg) {
    errEl.textContent = msg || '';
    input.classList.toggle('err', !!msg);
    return !msg;
  }

  function initBookingForm() {
    const form = $('#bookForm');
    const name = $('#bName'), email = $('#bEmail'), route = $('#bRoute'),
      date = $('#bDate'), tier = $('#bTier'), pax = $('#bPax');
    const pairs = [
      [name, $('#eName')], [email, $('#eEmail')], [route, $('#eRoute')],
      [date, $('#eDate')], [tier, $('#eTier')]
    ];
    pairs.forEach(([inp, err]) => inp.addEventListener('input', () => setErr(inp, err, '')));
    pairs.forEach(([inp, err]) => inp.addEventListener('change', () => setErr(inp, err, '')));

    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      ok = setErr(name, $('#eName'), name.value.trim().length >= 2 ? '' : 'We need a name for the manifest — two letters or more.') && ok;
      const emOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
      ok = setErr(email, $('#eEmail'), emOk ? '' : 'That email doesn’t look right — confirmation needs somewhere to land.') && ok;
      ok = setErr(route, $('#eRoute'), route.value ? '' : 'Choose a line — the night train needs a direction.') && ok;

      let dateMsg = '';
      let dObj = null;
      if (!date.value) dateMsg = 'Pick a departure date.';
      else {
        dObj = new Date(date.value + 'T12:00:00');
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const lead = (dObj - today) / 86400000;
        if (dObj < today) dateMsg = 'That train already left — choose a date in the future.';
        else if (lead < 2) dateMsg = 'Berths need 48 hours to prepare — pick a date at least two days out.';
        else if (dObj > new Date(date.max + 'T12:00:00')) dateMsg = 'We only release timetables eleven months ahead.';
      }
      ok = setErr(date, $('#eDate'), dateMsg) && ok;
      ok = setErr(tier, $('#eTier'), tier.value ? '' : 'Couchette, Sleeper or Grand Suite — how will you sleep?') && ok;

      if (!ok) {
        toast('A few details still need attention');
        const firstErr = $('.tf-field input.err, .tf-field select.err');
        if (firstErr) firstErr.focus();
        return;
      }

      /* build the ticket */
      const r = ROUTES.find(x => x.id === route.value);
      const nPax = +pax.value;
      const { total } = fareLines(r, tier.value, nPax, dObj);
      $('#tkFrom').textContent = r.from;
      $('#tkTo').textContent = r.to;
      $('#tkDep').textContent = r.dep;
      $('#tkArr').innerHTML = r.arr + (r.plus2 ? ' <em>+2</em>' : r.plus ? ' <em>+1</em>' : '');
      $('#tkClass').textContent = TIERS[tier.value].name.toUpperCase();
      $('#tkName').textContent = name.value.trim();
      $('#tkDate').textContent = `${dObj.getDate()} ${MONTHS[dObj.getMonth()]} ${dObj.getFullYear()}`;
      $('#tkPax').textContent = nPax + (nPax > 1 ? ' travelers' : ' traveler');
      const coach = String(Math.floor(Math.random() * 8) + 1).padStart(2, '0');
      const berth = Math.floor(Math.random() * 36) + 1;
      $('#tkBerth').textContent = `Coach ${coach} · Berth ${berth}`;
      $('#tkFare').textContent = money(total);
      const ref = makeRef();
      $('#tkRef').textContent = ref;
      $('#tkStubRef').textContent = ref;

      const wrap = $('#ticketWrap');
      form.hidden = true;
      wrap.hidden = false;
      /* replay ticket animation */
      const tk = $('#ticket');
      tk.style.animation = 'none';
      void tk.offsetWidth;
      tk.style.animation = '';
      wrap.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
      toast('Berth held — happy travels');
    });

    $('#bookAgain').addEventListener('click', () => {
      $('#ticketWrap').hidden = true;
      form.hidden = false;
      form.reset();
      $('#booking').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
    });
  }

  /* ============ faq ============ */
  function initFaq() {
    $$('.faq-item').forEach(item => {
      const q = $('.faq-q', item);
      const a = $('.faq-a', item);
      q.addEventListener('click', () => {
        const open = item.classList.contains('open');
        $$('.faq-item.open').forEach(o => {
          o.classList.remove('open');
          $('.faq-a', o).style.maxHeight = '0px';
          $('.faq-q', o).setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          item.classList.add('open');
          a.style.maxHeight = a.scrollHeight + 'px';
          q.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ============ boot ============ */
  renderMapBase();
  initCalc();
  renderRouteCards();
  renderCabins();
  renderMap(ROUTES[0]);
  updateCalc();
  initTimeline();
  initBooking();
  initBookingForm();
  initFaq();
})();
