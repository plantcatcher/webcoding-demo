/* Little Harbor — interactions */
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
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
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
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => {
    mnav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }));
  $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* scrollspy */
  const spyLinks = $$('.nav-links a');
  const spyTargets = spyLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          spyLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-42% 0px -52% 0px' });
    spyTargets.forEach(t => spy.observe(t));
  }

  /* ---------- reveal ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.1 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  /* ---------- count-up ---------- */
  function runCounter(el) {
    const to = parseFloat(el.dataset.to);
    const fmt = v => Math.round(v).toLocaleString('en-US');
    if (reduced) { el.textContent = fmt(to); return; }
    const dur = 1500, t0 = performance.now();
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); countIO.unobserve(e.target); } });
  }, { threshold: 0.6 });
  $$('.count').forEach(c => countIO.observe(c));

  /* ---------- hero parallax ---------- */
  const heroVisual = $('#heroVisual');
  const heroScene = $('#heroScene');
  if (heroVisual && heroScene && !reduced) {
    heroVisual.addEventListener('mousemove', e => {
      const r = heroVisual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      heroScene.style.transform = `translate(${(-x * 16).toFixed(1)}px, ${(-y * 12).toFixed(1)}px)`;
    });
    heroVisual.addEventListener('mouseleave', () => { heroScene.style.transform = ''; });
  }

  /* ============================================================
     Day timeline tabs
     ============================================================ */
  const DAY = {
    morning: {
      caption: 'Sunrise over the bay · 6:30 am',
      sky: ['#f7e6cd', '#eec6a4'], sun: '#f6cf95', sunX: 200, sunY: 140, sea: '#8aa091',
    },
    afternoon: {
      caption: 'High light on the water · 1:00 pm',
      sky: ['#e6efe7', '#cfe0d3'], sun: '#fbf0cf', sunX: 150, sunY: 100, sea: '#7d9a8b',
    },
    evening: {
      caption: 'Low tide at dusk · 8:00 pm',
      sky: ['#e8c9b4', '#b58b82'], sun: '#f4d8b0', sunX: 110, sunY: 196, sea: '#6c7f78',
    },
  };
  const dayTabs = $$('.day-tab');
  const dayPanels = $$('.day-panel');
  function setDay(key) {
    dayTabs.forEach(t => {
      const on = t.dataset.tab === key;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    dayPanels.forEach(p => { p.hidden = p.id !== 'panel-' + key; });
    const d = DAY[key];
    const a = $('#skyA'), b = $('#skyB'), sun = $('#daySun');
    if (a) a.setAttribute('stop-color', d.sky[0]);
    if (b) b.setAttribute('stop-color', d.sky[1]);
    if (sun) {
      sun.setAttribute('fill', d.sun);
      sun.setAttribute('cx', d.sunX);
      sun.setAttribute('cy', d.sunY);
    }
    $('#dayCaption').textContent = d.caption;
  }
  dayTabs.forEach(t => {
    t.addEventListener('click', () => setDay(t.dataset.tab));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const i = dayTabs.indexOf(t);
      const next = dayTabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + dayTabs.length) % dayTabs.length];
      next.focus();
      setDay(next.dataset.tab);
    });
  });

  /* ============================================================
     Packages billing toggle
     ============================================================ */
  const billWeekly = $('#billWeekly');
  const billMonthly = $('#billMonthly');
  let billing = 'weekly';
  function setBilling(mode) {
    billing = mode;
    billWeekly.classList.toggle('on', mode === 'weekly');
    billMonthly.classList.toggle('on', mode === 'monthly');
    billWeekly.setAttribute('aria-pressed', String(mode === 'weekly'));
    billMonthly.setAttribute('aria-pressed', String(mode === 'monthly'));
    $$('.pkg-amt').forEach(el => {
      const v = mode === 'weekly' ? el.dataset.weekly : el.dataset.monthly;
      el.style.opacity = '0';
      setTimeout(() => {
        el.textContent = '$' + Number(v).toLocaleString('en-US');
        el.style.opacity = '1';
      }, reduced ? 0 : 130);
    });
    $$('.pkg-per').forEach(el => { el.textContent = mode === 'weekly' ? '/ week' : '/ month'; });
    $$('.compare-note').forEach(el => {
      el.textContent = mode === 'weekly'
        ? 'Prices shown are per week of stay. A 12% discount applies to full monthly bookings. Insurance receipts provided for out-of-network reimbursement.'
        : 'Monthly prices include the 12% long-stay discount. Nights listed assume a four-week month; longer stays are prorated. Insurance receipts provided.';
    });
  }
  billWeekly.addEventListener('click', () => setBilling('weekly'));
  billMonthly.addEventListener('click', () => setBilling('monthly'));

  /* package CTAs preselect in booking */
  $$('.pkg-cta').forEach(a => a.addEventListener('click', () => {
    const name = a.dataset.package;
    const sel = $('#bPackage');
    if (sel && name) sel.value = name;
    toast(`${name} selected — we'll pick up the conversation from there.`);
  }));

  /* ============================================================
     Suite illustrations + lightbox modal
     ============================================================ */
  function suiteSVG(s, idx) {
    const uid = 'suite' + idx;
    const p = s.pal;
    return `<svg viewBox="0 0 360 270" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="${uid}wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${p.wallA}"/><stop offset="1" stop-color="${p.wallB}"/>
        </linearGradient>
        <linearGradient id="${uid}win" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${p.skyA}"/><stop offset="1" stop-color="${p.skyB}"/>
        </linearGradient>
      </defs>
      <rect width="360" height="270" fill="url(#${uid}wall)"/>
      <path d="M0 214h360v56H0z" fill="${p.floor}"/>
      <path d="M0 214h360" stroke="${p.line}" stroke-width="1.5"/>
      <!-- arched window -->
      <path d="M212 208V116a62 62 0 0 1 124 0v92Z" fill="${p.skyB}"/>
      <path d="M220 208V118a54 54 0 0 1 108 0v90Z" fill="url(#${uid}win)"/>
      <circle cx="292" cy="150" r="15" fill="${p.sun}" opacity=".85"/>
      <path d="M220 178c20-8 38-4 54 2s38 6 54 0v28H220z" fill="${p.sea}" opacity=".7"/>
      <path d="M274 70v138M220 150h108" stroke="#fffaf0" stroke-width="3" opacity=".8"/>
      <path d="M212 208V116a62 62 0 0 1 124 0v92" fill="none" stroke="${p.trim}" stroke-width="3"/>
      <!-- bed -->
      <rect x="30" y="168" width="132" height="12" rx="2" fill="${p.wood}"/>
      <rect x="30" y="180" width="132" height="34" rx="2" fill="${p.linen}"/>
      <path d="M30 190h132" stroke="${p.linenShade}" stroke-width="2"/>
      <rect x="38" y="152" width="38" height="18" rx="4" fill="#fffaf0"/>
      <rect x="82" y="156" width="34" height="14" rx="4" fill="${p.linenShade}"/>
      <rect x="30" y="152" width="7" height="62" rx="2" fill="${p.wood}"/>
      <rect x="24" y="214" width="10" height="16" rx="2" fill="${p.wood}"/>
      <rect x="158" y="214" width="10" height="16" rx="2" fill="${p.wood}"/>
      <!-- side table + lamp -->
      <rect x="172" y="186" width="30" height="28" rx="2" fill="${p.wood}"/>
      <path d="M182 186v-20h10v20z" fill="${p.trim}"/>
      <path d="M176 166h22l-3-10h-16z" fill="${p.lamp}"/>
      <!-- plant -->
      <path d="M64 214c-2-20 2-30 10-38" stroke="${p.leaf}" stroke-width="2" fill="none"/>
      <ellipse cx="68" cy="196" rx="9" ry="5" fill="${p.leaf}" transform="rotate(-18 68 196)"/>
      <ellipse cx="78" cy="180" rx="9" ry="5" fill="${p.leaf2}" transform="rotate(16 78 180)"/>
      <ellipse cx="74" cy="166" rx="8" ry="4.5" fill="${p.leaf}" transform="rotate(-10 74 166)"/>
      <path d="M58 214h16l-2 16H60z" fill="${p.pot}"/>
      <!-- rug -->
      <ellipse cx="120" cy="238" rx="66" ry="10" fill="${p.rug}" opacity=".6"/>
      ${s.extra || ''}
    </svg>`;
  }

  const SUITES = [
    {
      name: 'The Tidewater', tag: 'Corner suite', meta: 'Bay view · 44 m² · king bed',
      price: 3200, rate: 'From $3,200 / week',
      desc: 'Our largest corner room, with two tall windows meeting the morning light and a reading chair deep enough to disappear into.',
      facts: [['Size', '44 m²'], ['View', 'Open bay'], ['Sleeps', '2 + baby'], ['Bath', 'Soaking tub']],
      list: ['King bed with partner trundle', 'Soaking tub & rain shower', 'Private balcony', 'Blackout curtains', 'Nursing chair by the window', 'Nespresso & herbal bar'],
      pal: { wallA: '#f6ecdc', wallB: '#ecdfc9', floor: '#d9c7ab', line: '#cbb89a', skyA: '#f9e5c8', skyB: '#edc39f', sun: '#f6cf95', sea: '#8aa091', trim: '#b89a78', wood: '#a9704f', linen: '#fbf5e8', linenShade: '#e8d9c2', lamp: '#d9a58c', leaf: '#7d9384', leaf2: '#8ba08f', pot: '#c48f6b', rug: '#d9a58c' },
    },
    {
      name: 'The Meadow', tag: 'Garden suite', meta: 'Garden view · 38 m² · king bed',
      price: 2950, rate: 'From $2,950 / week',
      desc: 'Ground floor, with a private garden door and a lawn that catches the afternoon sun. The quietest suite in the house.',
      facts: [['Size', '38 m²'], ['View', 'Garden'], ['Sleeps', '2 + baby'], ['Bath', 'Walk-in shower']],
      list: ['King bed with partner trundle', 'Private garden terrace', 'Walk-in shower', 'Blackout curtains', 'Daybed for visitors', 'Record player & vinyl'],
      pal: { wallA: '#eef0e4', wallB: '#e1e7d6', floor: '#cfd0b8', line: '#b9c0a4', skyA: '#e9f0e3', skyB: '#cfe0d3', sun: '#fbf0cf', sea: '#7d9a8b', trim: '#a7b195', wood: '#a9704f', linen: '#fbf5e8', linenShade: '#e2e6d3', lamp: '#b9c7b4', leaf: '#6d8273', leaf2: '#8ba08f', pot: '#b98f6a', rug: '#b9c7b4' },
    },
    {
      name: 'The Lantern', tag: 'Loft suite', meta: 'Skylight · 40 m² · king bed',
      price: 3050, rate: 'From $3,050 / week',
      desc: 'Top floor under a wide skylight, so the room fills with weather. Star-gazing from the bed is, we are told, a highlight.',
      facts: [['Size', '40 m²'], ['View', 'Skylight'], ['Sleeps', '2 + baby'], ['Bath', 'Rain shower']],
      list: ['King bed under the skylight', 'Rain shower', 'Reading nook', 'Blackout blind', 'Telescope (really)', 'Herbal tea bar'],
      pal: { wallA: '#f4e9dd', wallB: '#e8d9c8', floor: '#d6c3a8', line: '#c7b193', skyA: '#e8d9e2', skyB: '#c9b5c8', sun: '#f4d8b0', sea: '#7d859a', trim: '#b08f78', wood: '#a9704f', linen: '#fbf5e8', linenShade: '#e6d6c4', lamp: '#c9a5b8', leaf: '#6d8273', leaf2: '#7d9384', pot: '#c48f6b', rug: '#c9a5b8' },
    },
    {
      name: 'The Harbor Master', tag: 'Family suite', meta: 'Bay view · 56 m² · two rooms',
      price: 3750, rate: 'From $3,750 / week',
      desc: 'Two connecting rooms for families with a toddler in tow — a proper bed for them, a door that closes for you.',
      facts: [['Size', '56 m²'], ['View', 'Bay'], ['Sleeps', '4 + baby'], ['Bath', 'Tub + shower']],
      list: ['King bed + twin room', 'Connecting door', 'Tub and shower', 'Toddler-safe fittings', 'Sibling welcome kit', 'Private balcony'],
      pal: { wallA: '#f6e9d7', wallB: '#ecd8bf', floor: '#d6bf9f', line: '#c5ab88', skyA: '#f7dfc0', skyB: '#e8b892', sun: '#f6cf95', sea: '#83978c', trim: '#b08f6c', wood: '#a9704f', linen: '#fbf5e8', linenShade: '#e7d4ba', lamp: '#d9a58c', leaf: '#6d8273', leaf2: '#8ba08f', pot: '#b98f6a', rug: '#d9a58c' },
    },
    {
      name: 'The Driftwood', tag: 'Classic suite', meta: 'Courtyard view · 32 m² · queen bed',
      price: 2750, rate: 'From $2,750 / week',
      desc: 'Compact and considered — everything within reach of the bed, for the days when walking to the kettle feels like a journey.',
      facts: [['Size', '32 m²'], ['View', 'Courtyard'], ['Sleeps', '2 + baby'], ['Bath', 'Walk-in shower']],
      list: ['Queen bed', 'Walk-in shower', 'Kettle by the bed', 'Blackout curtains', 'Woven reading chair', 'Fragrance-free linens'],
      pal: { wallA: '#f1e8da', wallB: '#e6d8c4', floor: '#d2c1a6', line: '#c3ae91', skyA: '#eee8da', skyB: '#d8cdb8', sun: '#f2dcb4', sea: '#8d9482', trim: '#ad9477', wood: '#a9704f', linen: '#fbf5e8', linenShade: '#e5d7c1', lamp: '#c7b193', leaf: '#6d8273', leaf2: '#7d9384', pot: '#b98f6a', rug: '#c7b193' },
    },
    {
      name: 'The Haven', tag: 'Twin suite', meta: 'Bay view · 42 m² · twin beds',
      price: 2950, rate: 'From $2,950 / week',
      desc: 'Twin beds and a generous sofa, favoured by grandmothers who come to help and end up staying the week.',
      facts: [['Size', '42 m²'], ['View', 'Bay'], ['Sleeps', '3 + baby'], ['Bath', 'Soaking tub']],
      list: ['Two full beds', 'Sofa bed for a helper', 'Soaking tub', 'Blackout curtains', 'Two armchairs', 'Wide doorway access'],
      pal: { wallA: '#f5ecdf', wallB: '#eadecb', floor: '#d7c6ac', line: '#c8b496', skyA: '#f5e3ca', skyB: '#e6c6a6', sun: '#f6cf95', sea: '#8aa091', trim: '#b59a79', wood: '#a9704f', linen: '#fbf5e8', linenShade: '#e7d9c3', lamp: '#d9b8a0', leaf: '#6d8273', leaf2: '#8ba08f', pot: '#c48f6b', rug: '#d9b8a0' },
    },
  ];

  const suiteGrid = $('#suiteGrid');
  SUITES.forEach((s, i) => {
    const card = document.createElement('article');
    card.className = 'suite-card reveal';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `View details for ${s.name}`);
    card.innerHTML = `
      <div class="suite-art">
        ${suiteSVG(s, i)}
        <span class="suite-tag">${s.tag}</span>
        <span class="suite-hint">View suite →</span>
      </div>
      <div class="suite-body">
        <h3>${s.name}</h3>
        <p class="suite-meta">${s.meta}</p>
        <p class="suite-body-text">${s.desc}</p>
        <p class="suite-price">${s.rate}</p>
      </div>`;
    card.addEventListener('click', () => openSuite(i));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSuite(i); }
    });
    suiteGrid.appendChild(card);
    revealIO.observe(card);
  });

  const modal = $('#suiteModal');
  const modalCard = $('.modal-card', modal);
  let lastFocus = null;
  let modalIndex = -1;

  function openSuite(i) {
    modalIndex = i;
    const s = SUITES[i];
    $('#modalArt').innerHTML = suiteSVG(s, 'm' + i);
    $('#modalKicker').textContent = s.tag;
    $('#modalTitle').textContent = s.name;
    $('#modalDesc').textContent = s.desc;
    $('#modalFacts').innerHTML = s.facts.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('');
    $('#modalList').innerHTML = s.list.map(x => `<li>${x}</li>`).join('');
    const book = $('#modalBook');
    book.dataset.suite = s.name;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modalClose').focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('#modalClose').addEventListener('click', closeModal);
  $('.modal-overlay', modal).addEventListener('click', closeModal);
  document.addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') {
      const f = $$('button, a[href], input, select, textarea', modalCard).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#modalBook').addEventListener('click', () => {
    const sel = $('#bPackage');
    const name = $('#modalBook').dataset.suite;
    if (sel) sel.value = '';
    closeModal();
    $('#booking').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    toast(`${name} noted — tell us a little about your dates and we'll reply.`);
  });

  /* ============================================================
     Testimonials carousel
     ============================================================ */
  const STORIES = [
    {
      quote: 'I arrived barely able to hold a thought, let alone a baby. By the second week I was reading a novel. That is the whole review.',
      name: 'Mara Ellison', meta: 'First baby · stayed 3 weeks', initials: 'ME', hue: '#8c4f37',
    },
    {
      quote: 'Nobody made me feel dramatic for crying at breakfast. Someone simply brought more toast and sat with me until I was done.',
      name: 'Priya Raman', meta: 'Second baby · stayed 2 weeks', initials: 'PR', hue: '#6d8273',
    },
    {
      quote: 'My partner learned to swaddle, burp and make a decent cup of tea in the same afternoon. Worth every penny for that alone.',
      name: 'Daniel Okafor', meta: 'Partner · Full Tide', initials: 'DO', hue: '#9a6b4f',
    },
    {
      quote: 'After a difficult caesarean I felt like a patient everywhere. Here I was just a mother who needed looking after. The difference was everything.',
      name: 'Hana Sørensen', meta: 'First baby · stayed 4 weeks', initials: 'HS', hue: '#7d8f6f',
    },
  ];
  const track = $('#carouselTrack');
  const dotsWrap = $('#carDots');
  let carIndex = 0;
  let carTimer = null;
  let carPaused = false;

  STORIES.forEach((s, i) => {
    const slide = document.createElement('div');
    slide.className = 'car-slide' + (i === 0 ? ' on' : '');
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${i + 1} of ${STORIES.length}`);
    slide.innerHTML = `
      <p class="car-quote">${s.quote}</p>
      <div class="car-who">
        <span class="car-av" style="background:${s.hue}">${s.initials}</span>
        <div><b>${s.name}</b><span>${s.meta}</span></div>
      </div>`;
    track.appendChild(slide);
    const dot = document.createElement('button');
    dot.className = 'car-dot' + (i === 0 ? ' on' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Story ${i + 1}`);
    dot.setAttribute('aria-selected', String(i === 0));
    dot.addEventListener('click', () => { goCar(i); restartCar(); });
    dotsWrap.appendChild(dot);
  });
  const slides = $$('.car-slide', track);
  const dots = $$('.car-dot', dotsWrap);
  function goCar(i) {
    carIndex = (i + STORIES.length) % STORIES.length;
    slides.forEach((s, j) => s.classList.toggle('on', j === carIndex));
    dots.forEach((d, j) => { d.classList.toggle('on', j === carIndex); d.setAttribute('aria-selected', String(j === carIndex)); });
  }
  function startCar() {
    if (reduced || carPaused) return;
    stopCar();
    carTimer = setInterval(() => goCar(carIndex + 1), 6200);
  }
  function stopCar() { if (carTimer) clearInterval(carTimer); carTimer = null; }
  function restartCar() { stopCar(); startCar(); }
  $('#carPrev').addEventListener('click', () => { goCar(carIndex - 1); restartCar(); });
  $('#carNext').addEventListener('click', () => { goCar(carIndex + 1); restartCar(); });
  const carousel = $('#carousel');
  carousel.addEventListener('mouseenter', () => { carPaused = true; stopCar(); });
  carousel.addEventListener('mouseleave', () => { carPaused = false; startCar(); });
  carousel.addEventListener('focusin', () => { carPaused = true; stopCar(); });
  carousel.addEventListener('focusout', () => { carPaused = false; startCar(); });
  carousel.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { goCar(carIndex - 1); restartCar(); }
    if (e.key === 'ArrowRight') { goCar(carIndex + 1); restartCar(); }
  });
  startCar();

  /* ============================================================
     Booking form
     ============================================================ */
  const form = $('#bookForm');
  function setErr(input, errEl, msg) {
    errEl.textContent = msg || '';
    input.classList.toggle('err', !!msg);
    return !msg;
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    const name = $('#bName'), email = $('#bEmail'), date = $('#bDate');
    ok = setErr(name, $('#eBName'), name.value.trim().length >= 2 ? '' : 'Please tell us your name.') && ok;
    ok = setErr(email, $('#eBEmail'), /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) ? '' : 'That email doesn’t look quite right.') && ok;
    let dateMsg = '';
    if (!date.value) dateMsg = 'A due date or birth date helps us plan.';
    else {
      const chosen = new Date(date.value + 'T12:00:00');
      const min = new Date(); min.setDate(min.getDate() - 300); min.setHours(0, 0, 0, 0);
      const max = new Date(); max.setDate(max.getDate() + 320); max.setHours(0, 0, 0, 0);
      if (chosen < min || chosen > max) dateMsg = 'Please pick a date within the next ten months.';
    }
    ok = setErr(date, $('#eBDate'), dateMsg) && ok;

    if (!ok) { toast('A couple of details need attention.'); return; }
    $('#bSuccess').hidden = false;
    toast('Request received — welcome to the harbor. 🌿');
    form.querySelectorAll('input, textarea').forEach(f => { f.value = ''; });
    $('#bPackage').selectedIndex = 0;
  });
  $$('#bookForm input').forEach(inp => inp.addEventListener('input', () => {
    inp.classList.remove('err');
    const errEl = inp.parentElement.querySelector('.bf-err');
    if (errEl) errEl.textContent = '';
  }));

  /* ============================================================
     FAQ accordion
     ============================================================ */
  $$('.faq-item').forEach(item => {
    const q = $('.faq-q', item);
    const a = $('.faq-a', item);
    q.addEventListener('click', () => {
      const open = q.getAttribute('aria-expanded') === 'true';
      $$('.faq-item').forEach(other => {
        const oq = $('.faq-q', other), oa = $('.faq-a', other);
        oq.setAttribute('aria-expanded', 'false');
        oa.style.maxHeight = '';
      });
      if (!open) {
        q.setAttribute('aria-expanded', 'true');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
})();

