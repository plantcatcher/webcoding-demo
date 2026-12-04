/* Hearthside Realty — interactions */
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
  window.addEventListener('scroll', () => {
    topnav.classList.toggle('scrolled', window.scrollY > 8);
    $('#toTop').classList.toggle('show', window.scrollY > 620);
  }, { passive: true });
  $('#navBurger').addEventListener('click', () => mnav.classList.toggle('open'));
  $$('#mnav a').forEach(a => a.addEventListener('click', () => mnav.classList.remove('open')));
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

  ['navTour', 'mnavTour'].forEach(id => {
    const b = $('#' + id);
    if (b) b.addEventListener('click', () => {
      mnav.classList.remove('open');
      $('#tour').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  /* ---------- reveal ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  /* ---------- count-up ---------- */
  function runCounter(el) {
    const to = parseFloat(el.dataset.to);
    const suffix = el.dataset.suffix || '';
    const fmt = v => Math.round(v).toLocaleString('en-US') + suffix;
    if (reduced) { el.textContent = fmt(to); return; }
    const dur = 1400, t0 = performance.now();
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); countIO.unobserve(e.target); } });
  }, { threshold: 0.5 });
  $$('.count').forEach(c => countIO.observe(c));

  /* ============================================================
     House illustration generator — pure SVG, parametric by type
     ============================================================ */
  const SKIES = [
    { a: '#fce9c8', b: '#f5d9a5', sun: '#f0b84e', name: 'dawn' },
    { a: '#dcebe4', b: '#bcd6c6', sun: '#f5d98a', name: 'midday' },
    { a: '#fbe2c4', b: '#eec493', sun: '#e8975a', name: 'golden' },
    { a: '#e4ecdf', b: '#c8d8be', sun: '#f0cf7a', name: 'soft' },
  ];

  function houseSVG(l, idx) {
    const sky = SKIES[l.palette % SKIES.length];
    const uid = 'h' + idx;
    const body = l.colors[0], roof = l.colors[1], trim = l.colors[2], door = l.colors[3];
    let house = '';
    if (l.type === 'condo') {
      // mid-rise block with window grid + balconies
      const rows = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const x = 118 + c * 24, y = 62 + r * 34;
          const lit = (r + c + idx) % 3 === 0;
          rows.push(`<rect x="${x}" y="${y}" width="15" height="20" rx="1.5" fill="${lit ? '#f5c65f' : '#dfe9e4'}" stroke="${trim}" stroke-width="1.6"/>`);
        }
      }
      house = `
        <rect x="106" y="46" width="112" height="122" rx="3" fill="${body}"/>
        <rect x="106" y="46" width="112" height="9" rx="3" fill="${roof}"/>
        ${rows.join('')}
        <rect x="148" y="140" width="28" height="28" rx="2" fill="${door}"/>
        <rect x="112" y="168" width="100" height="4" fill="${trim}" opacity=".5"/>`;
    } else if (l.type === 'townhome') {
      // tall narrow rowhouse, three floors
      house = `
        <rect x="124" y="52" width="76" height="116" fill="${body}"/>
        <rect x="118" y="44" width="88" height="10" rx="2" fill="${roof}"/>
        <rect x="136" y="66" width="20" height="22" rx="1.5" fill="#f5c65f" stroke="${trim}" stroke-width="1.6"/>
        <rect x="166" y="66" width="20" height="22" rx="1.5" fill="#dfe9e4" stroke="${trim}" stroke-width="1.6"/>
        <rect x="136" y="96" width="20" height="22" rx="1.5" fill="#dfe9e4" stroke="${trim}" stroke-width="1.6"/>
        <rect x="166" y="96" width="20" height="22" rx="1.5" fill="#f5c65f" stroke="${trim}" stroke-width="1.6"/>
        <rect x="136" y="128" width="20" height="22" rx="1.5" fill="#f5c65f" stroke="${trim}" stroke-width="1.6"/>
        <rect x="166" y="126" width="22" height="42" rx="2" fill="${door}"/>
        <rect x="160" y="168" width="34" height="4" fill="${trim}" opacity=".6"/>`;
    } else if (l.modern) {
      // flat-roof modern: wide box, glass panel
      house = `
        <rect x="88" y="96" width="150" height="72" rx="2" fill="${body}"/>
        <rect x="82" y="88" width="162" height="11" rx="3" fill="${roof}"/>
        <rect x="100" y="108" width="72" height="48" rx="2" fill="#bcd6d2" stroke="${trim}" stroke-width="2"/>
        <path d="M124 108v48M148 108v48M100 132h72" stroke="${trim}" stroke-width="1.6"/>
        <rect x="186" y="112" width="34" height="24" rx="1.5" fill="#f5c65f" stroke="${trim}" stroke-width="1.6"/>
        <rect x="186" y="142" width="18" height="26" rx="1.5" fill="${door}"/>
        <rect x="88" y="168" width="150" height="4" fill="${trim}" opacity=".4"/>`;
    } else {
      // cottage: gable roof, chimney, arched door
      house = `
        <rect x="104" y="102" width="118" height="66" fill="${body}"/>
        <path d="M94 104 163 58l69 46z" fill="${roof}"/>
        <rect x="196" y="64" width="14" height="24" fill="${roof}"/>
        <rect x="193" y="58" width="20" height="7" rx="2" fill="${trim}"/>
        <rect x="120" y="118" width="26" height="24" rx="2" fill="#f5c65f" stroke="${trim}" stroke-width="1.8"/>
        <path d="M120 130h26M133 118v24" stroke="${trim}" stroke-width="1.5"/>
        <rect x="180" y="118" width="26" height="24" rx="2" fill="#dfe9e4" stroke="${trim}" stroke-width="1.8"/>
        <path d="M180 130h26M193 118v24" stroke="${trim}" stroke-width="1.5"/>
        <path d="M150 168v-32a13 13 0 0 1 26 0v32z" fill="${door}"/>
        <circle cx="171" cy="150" r="2" fill="#c9a227"/>`;
    }
    const treeX = l.type === 'condo' ? 62 : 48;
    return `<svg viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${sky.a}"/><stop offset="1" stop-color="${sky.b}"/>
      </linearGradient></defs>
      <rect width="320" height="210" fill="url(#${uid})"/>
      <circle cx="${268 - idx * 17 % 60}" cy="42" r="17" fill="${sky.sun}" opacity=".9"/>
      <ellipse cx="${70 + idx * 23 % 90}" cy="48" rx="30" ry="9" fill="#fff" opacity=".55"/>
      <ellipse cx="${94 + idx * 23 % 90}" cy="42" rx="20" ry="7" fill="#fff" opacity=".45"/>
      <rect y="168" width="320" height="42" fill="#8fa37c"/>
      <rect y="168" width="320" height="6" fill="#7c9170"/>
      <g>
        <rect x="${treeX}" y="128" width="7" height="42" fill="#4a3120"/>
        <circle cx="${treeX + 3}" cy="118" r="24" fill="#3d6b4a"/>
        <circle cx="${treeX - 12}" cy="130" r="15" fill="#4a7d56"/>
        <circle cx="${treeX + 17}" cy="132" r="14" fill="#4a7d56"/>
      </g>
      <g>
        <rect x="272" y="140" width="6" height="30" fill="#4a3120"/>
        <circle cx="275" cy="132" r="17" fill="#3d6b4a"/>
      </g>
      ${house}
    </svg>`;
  }

  /* ---------- listings data ---------- */
  const LISTINGS = [
    {
      id: 1, name: 'The Chestnut Craftsman', type: 'house', price: 685000, beds: 4, baths: 3, sqft: 2380,
      addr: '214 Chestnut Lane, Old Maplewood', days: 2, isNew: true, modern: false, palette: 0,
      colors: ['#e8dfc8', '#5c3b28', '#8a6a35', '#6d4a2f'],
      desc: 'A 1928 craftsman with its original oak built-ins, a reading nook under the stairs, and a garden the neighbors genuinely envy.',
      facts: { 'Year built': '1928', 'Lot size': '0.21 acres', 'Garage': '2-car detached', 'HOA': 'None' },
    },
    {
      id: 2, name: 'Birchwood Glass House', type: 'house', price: 1240000, beds: 4, baths: 3, sqft: 2950,
      addr: '8 Birchwood Heights, North Ridge', days: 5, isNew: true, modern: true, palette: 1,
      colors: ['#e5e2d8', '#37473f', '#5c6b60', '#a8593c'],
      desc: 'Floor-to-ceiling glass facing the valley, radiant-heated floors, and a kitchen island that seats six opinionated teenagers.',
      facts: { 'Year built': '2019', 'Lot size': '0.34 acres', 'Garage': '2-car attached', 'HOA': '$95/mo' },
    },
    {
      id: 3, name: 'Willow Court Townhome', type: 'townhome', price: 445000, beds: 3, baths: 2, sqft: 1640,
      addr: '17 Willow Court, Riverside', days: 9, isNew: false, modern: false, palette: 2,
      colors: ['#c97e5a', '#4a3120', '#7a4a35', '#2d5a44'],
      desc: 'Brick-front townhome steps from the river path. Rooftop terrace, zero lawn to mow, and a bakery at the end of the block.',
      facts: { 'Year built': '2007', 'Lot size': '0.04 acres', 'Garage': '1-car + storage', 'HOA': '$140/mo' },
    },
    {
      id: 4, name: 'The Fernhill Flat', type: 'condo', price: 315000, beds: 2, baths: 2, sqft: 1080,
      addr: '502 Fernhill Ave, Unit 4B', days: 14, isNew: false, modern: false, palette: 3,
      colors: ['#b8c4b0', '#37473f', '#5c6b60', '#c9a227'],
      desc: 'Sunlit corner unit above the bookstore. Concrete-quiet walls, a proper bathtub, and the friendliest condo board in town.',
      facts: { 'Year built': '1998', 'Floor': '4 of 6', 'Parking': '1 underground', 'HOA': '$210/mo' },
    },
    {
      id: 5, name: 'Applegate Orchard House', type: 'house', price: 875000, beds: 5, baths: 4, sqft: 3420,
      addr: '91 Applegate Road, East Orchards', days: 21, isNew: false, modern: false, palette: 2,
      colors: ['#f0e6d0', '#7a4a35', '#8a6a35', '#1e3d2f'],
      desc: 'A working heirloom-apple orchard of 40 trees comes with the house. Cider press negotiable; the pie recipes are not.',
      facts: { 'Year built': '1961', 'Lot size': '1.2 acres', 'Garage': '3-car + barn', 'HOA': 'None' },
    },
    {
      id: 6, name: 'Larch Street Starter', type: 'house', price: 389000, beds: 2, baths: 1, sqft: 1140,
      addr: '1330 Larch Street, South End', days: 3, isNew: true, modern: false, palette: 0,
      colors: ['#dfe6d8', '#5c6b60', '#4a5a50', '#a8593c'],
      desc: 'The perfect first front door: one level, new roof, raised garden beds already planted, and a porch swing that conveys.',
      facts: { 'Year built': '1954', 'Lot size': '0.12 acres', 'Garage': 'Carport', 'HOA': 'None' },
    },
    {
      id: 7, name: 'The Rowan Penthouse', type: 'condo', price: 720000, beds: 3, baths: 2, sqft: 1850,
      addr: '1 Rowan Tower, Penthouse', days: 11, isNew: false, modern: false, palette: 1,
      colors: ['#8a9a90', '#2c3f36', '#5c6b60', '#e8dfc8'],
      desc: 'Top-floor corner with 270° valley views, a wraparound terrace, and sunsets that will ruin other apartments for you.',
      facts: { 'Year built': '2015', 'Floor': '9 of 9', 'Parking': '2 underground', 'HOA': '$380/mo' },
    },
    {
      id: 8, name: 'Hazel Dell Modern', type: 'house', price: 1560000, beds: 5, baths: 4, sqft: 4100,
      addr: '3 Hazel Dell Lane, North Ridge', days: 30, isNew: false, modern: true, palette: 3,
      colors: ['#d8d2c2', '#2c2419', '#4a5a50', '#c9a227'],
      desc: 'Architect-designed passive house with a cantilevered studio, blackened-steel cladding, and a moss roof the deer respect.',
      facts: { 'Year built': '2022', 'Lot size': '0.5 acres', 'Garage': '2-car + studio', 'HOA': 'None' },
    },
  ];

  const money = v => '$' + v.toLocaleString('en-US');
  const grid = $('#listingGrid');

  /* ---------- filter state ---------- */
  const state = { min: 150, max: 1800, beds: 0, baths: 0, type: 'any', sort: 'new' };
  $('#resultTotal').textContent = LISTINGS.length;

  function fmtK(v) { return v >= 1000 ? '$' + (v / 1000).toFixed(v % 1000 ? 2 : 1).replace(/\.0$/, '') + 'M' : '$' + v + 'k'; }

  function matches(l) {
    const pK = l.price / 1000;
    if (pK < state.min || pK > state.max) return false;
    if (state.beds && l.beds < state.beds) return false;
    if (state.baths && l.baths < state.baths) return false;
    if (state.type !== 'any' && l.type !== state.type) return false;
    return true;
  }

  function sortList(list) {
    const s = [...list];
    if (state.sort === 'asc') s.sort((a, b) => a.price - b.price);
    else if (state.sort === 'desc') s.sort((a, b) => b.price - a.price);
    else if (state.sort === 'beds') s.sort((a, b) => b.beds - a.beds || a.price - b.price);
    else s.sort((a, b) => a.days - b.days);
    return s;
  }

  function renderListings() {
    const list = sortList(LISTINGS.filter(matches));
    grid.innerHTML = '';
    $('#emptyState').hidden = list.length > 0;
    $('#resultCount').textContent = list.length;
    list.forEach((l, i) => {
      const card = document.createElement('article');
      card.className = 'lcard';
      card.style.animationDelay = reduced ? '0s' : (i * 0.06) + 's';
      card.innerHTML = `
        <div class="illus">
          ${houseSVG(l, i)}
          <div class="lbadges">
            ${l.isNew ? '<span class="lbadge new">New</span>' : ''}
            <span class="lbadge">${l.days}d on market</span>
          </div>
          <span class="lexpand-hint">Tap for details</span>
        </div>
        <div class="lbody">
          <div class="lprice-row">
            <span class="lprice">${money(l.price)}</span>
            <span class="ltype">${l.type}</span>
          </div>
          <p class="laddr"><b style="color:var(--ink)">${l.name}</b> · ${l.addr}</p>
          <div class="lspecs">
            <span><i>🛏</i> ${l.beds} bd</span>
            <span><i>🛁</i> ${l.baths} ba</span>
            <span><i>⌂</i> ${l.sqft.toLocaleString()} sqft</span>
            <span style="margin-left:auto;color:var(--gold)">details <span class="chev">▼</span></span>
          </div>
          <div class="ldetails"><div class="ldetails-inner">
            <p>${l.desc}</p>
            <div class="lfacts">${Object.entries(l.facts).map(([k, v]) => `<span>${k}: <b>${v}</b></span>`).join('')}</div>
            <button class="ltour-btn" data-prop="${l.name}">Book a tour of this home</button>
          </div></div>
        </div>`;
      card.addEventListener('click', e => {
        if (e.target.closest('.ltour-btn')) {
          const sel = $('#tProp');
          sel.value = e.target.closest('.ltour-btn').dataset.prop;
          $('#tour').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
          toast('Great choice — finish the form and we will confirm.');
          e.stopPropagation();
          return;
        }
        card.classList.toggle('open');
      });
      grid.appendChild(card);
    });
  }

  /* ---------- dual-thumb price slider ---------- */
  const minR = $('#priceMin'), maxR = $('#priceMax');
  function syncPriceUI() {
    state.min = +minR.value; state.max = +maxR.value;
    const lo = Math.min(state.min, state.max), hi = Math.max(state.min, state.max);
    state.min = lo; state.max = hi;
    $('#priceLabel').textContent = fmtK(lo) + ' – ' + fmtK(hi);
    const range = 1800 - 150;
    $('#drFill').style.left = ((lo - 150) / range * 100) + '%';
    $('#drFill').style.width = ((hi - lo) / range * 100) + '%';
  }
  function guardPair(changed, other) {
    // keep thumbs at least 75k apart by pushing the other thumb
    if (+changed.value + 75 > +other.value && changed === minR) other.value = +changed.value + 75;
    if (+other.value + 75 > +changed.value && changed === maxR) minR.value = +changed.value - 75;
  }
  minR.addEventListener('input', () => { guardPair(minR, maxR); syncPriceUI(); renderListings(); });
  maxR.addEventListener('input', () => { guardPair(maxR, minR); syncPriceUI(); renderListings(); });
  syncPriceUI();

  /* ---------- chips ---------- */
  function chipGroup(el, key) {
    el.addEventListener('click', e => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      $$('.chip', el).forEach(c => c.classList.remove('on'));
      chip.classList.add('on');
      state[key] = key === 'type' ? chip.dataset.v : +chip.dataset.v;
      renderListings();
    });
  }
  chipGroup($('#bedChips'), 'beds');
  chipGroup($('#bathChips'), 'baths');
  chipGroup($('#typeChips'), 'type');

  $('#sortSel').addEventListener('change', e => { state.sort = e.target.value; renderListings(); });

  $('#resetFilters').addEventListener('click', () => {
    minR.value = 150; maxR.value = 1800;
    syncPriceUI();
    state.beds = 0; state.baths = 0; state.type = 'any'; state.sort = 'new';
    $$('.chip-row').forEach(row => {
      $$('.chip', row).forEach(c => c.classList.remove('on'));
      $('.chip', row).classList.add('on');
    });
    $('#sortSel').value = 'new';
    renderListings();
    toast('Filters reset — the whole market is back.');
  });

  renderListings();

  /* ---------- populate tour property select ---------- */
  const propSel = $('#tProp');
  LISTINGS.forEach(l => {
    const o = document.createElement('option');
    o.value = l.name;
    o.textContent = `${l.name} — ${money(l.price)}`;
    propSel.appendChild(o);
  });

  /* ---------- mortgage calculator ---------- */
  const C = 2 * Math.PI * 48; // donut circumference
  const cEls = { price: $('#cPrice'), down: $('#cDown'), rate: $('#cRate'), term: $('#cTerm') };
  function trackFill(input) {
    const pct = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty('--fill', pct + '%');
  }
  function calc() {
    const price = +cEls.price.value;
    const downPct = +cEls.down.value;
    const rate = +cEls.rate.value;
    const years = +cEls.term.value;
    const down = price * downPct / 100;
    const principal = price - down;
    const r = rate / 100 / 12;
    const n = years * 12;
    const monthly = r === 0 ? principal / n : principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    const totalPaid = monthly * n;
    const interest = totalPaid - principal;

    $('#cPriceLabel').textContent = money(price);
    $('#cDownLabel').textContent = downPct + '% · ' + money(Math.round(down));
    $('#cRateLabel').textContent = rate.toFixed(2).replace(/\.?0+$/, '') + '%';
    $('#cTermLabel').textContent = years + ' years';
    $('#cMonthly').textContent = '$' + Math.round(monthly).toLocaleString('en-US');
    $('#cLoanAmt').textContent = money(Math.round(principal));
    $('#cInterest').textContent = money(Math.round(interest));
    $('#cTotal').textContent = money(Math.round(totalPaid));

    const totalCost = principal + interest;
    const lenP = principal / totalCost * C;
    const lenI = interest / totalCost * C;
    const dp = $('#donutPrincipal'), di = $('#donutInterest');
    dp.setAttribute('stroke-dasharray', `${lenP} ${C}`);
    dp.setAttribute('stroke-dashoffset', '0');
    di.setAttribute('stroke-dasharray', `${lenI} ${C}`);
    di.setAttribute('stroke-dashoffset', `${-lenP}`);
  }
  Object.values(cEls).forEach(inp => {
    trackFill(inp);
    inp.addEventListener('input', () => { trackFill(inp); calc(); });
  });
  calc();

  /* ---------- neighborhoods ---------- */
  const HOODS = [
    {
      name: 'Old Maplewood', tagline: 'Canopy streets, front porches, the good Halloween block.',
      price: '$640k median', walk: 88, schools: 92, commute: 62, hue: ['#e8dfc8', '#5c3b28'],
    },
    {
      name: 'Riverside', tagline: 'Coffee on the water path, kayaks in July, zero chain stores.',
      price: '$470k median', walk: 94, schools: 74, commute: 81, hue: ['#c97e5a', '#4a3120'],
    },
    {
      name: 'North Ridge', tagline: 'Modern builds, big sky, ten quiet minutes from everything.',
      price: '$1.1M median', walk: 54, schools: 96, commute: 58, hue: ['#e5e2d8', '#37473f'],
    },
  ];
  function hoodSVG(h, i) {
    const uid = 'hd' + i;
    const houses = [];
    for (let x = 0; x < 6; x++) {
      const bx = 18 + x * 50, bh = 26 + ((x * 13 + i * 7) % 20);
      houses.push(`
        <rect x="${bx}" y="${86 - bh}" width="34" height="${bh}" fill="${x % 2 ? '#d8cdb2' : h.hue[0]}"/>
        <path d="M${bx - 3} ${88 - bh} l20 -14 20 14z" fill="${h.hue[1]}"/>
        <rect x="${bx + 6}" y="${92 - bh}" width="8" height="8" fill="#f5c65f" opacity=".9"/>
        <rect x="${bx + 20}" y="${92 - bh}" width="8" height="8" fill="#f5c65f" opacity=".6"/>`);
    }
    return `<svg viewBox="0 0 320 105" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#dcebe4"/><stop offset="1" stop-color="#f5e3bd"/>
      </linearGradient></defs>
      <rect width="320" height="105" fill="url(#${uid})"/>
      <circle cx="272" cy="24" r="13" fill="#f0b84e" opacity=".85"/>
      <rect y="86" width="320" height="19" fill="#8fa37c"/>
      ${houses.join('')}
    </svg>`;
  }
  const hoodGrid = $('#hoodGrid');
  HOODS.forEach((h, i) => {
    const card = document.createElement('div');
    card.className = 'hood-card reveal';
    card.innerHTML = `
      <div class="hood-illus">${hoodSVG(h, i)}</div>
      <div class="hood-body">
        <h3>${h.name}</h3>
        <p class="hood-tagline">${h.tagline}</p>
        <div class="hood-stats">
          <div class="hstat"><label>Walk score <b>${h.walk}</b></label><div class="hbar"><i data-w="${h.walk}"></i></div></div>
          <div class="hstat"><label>Schools <b>${h.schools}</b></label><div class="hbar"><i data-w="${h.schools}"></i></div></div>
          <div class="hstat"><label>Easy commute <b>${h.commute}</b></label><div class="hbar"><i data-w="${h.commute}"></i></div></div>
          <p class="hood-tagline" style="margin:6px 0 0;font-weight:600;color:var(--green)">${h.price}</p>
        </div>
      </div>`;
    hoodGrid.appendChild(card);
    revealIO.observe(card);
  });
  // animate bars when visible
  const barIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      $$('.hbar i', e.target).forEach((bar, j) => {
        setTimeout(() => { bar.style.width = bar.dataset.w + '%'; }, reduced ? 0 : j * 160);
      });
      barIO.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  $$('.hood-card').forEach(c => barIO.observe(c));

  /* ---------- tour form validation ---------- */
  const form = $('#tourForm');
  function setErr(input, errEl, msg) {
    errEl.textContent = msg || '';
    input.classList.toggle('err', !!msg);
    return !msg;
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    const name = $('#tName'), email = $('#tEmail'), phone = $('#tPhone'), date = $('#tDate');

    ok = setErr(name, $('#eName'), name.value.trim().length >= 2 ? '' : 'Please tell us your name.') && ok;
    ok = setErr(email, $('#eEmail'), /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) ? '' : 'That email doesn’t look right.') && ok;
    const digits = phone.value.replace(/\D/g, '');
    ok = setErr(phone, $('#ePhone'), !phone.value.trim() || digits.length >= 10 ? '' : 'A full phone number has at least 10 digits.') && ok;
    let dateMsg = '';
    if (!date.value) dateMsg = 'Pick a day that suits you.';
    else {
      const chosen = new Date(date.value + 'T12:00:00');
      const today = new Date(); today.setHours(0, 0, 0, 0);
      if (chosen < today) dateMsg = 'Time travel aside, please pick a future date.';
      else if (chosen.getDay() === 0 || chosen.getDay() === 1) dateMsg = 'We rest Sun–Mon — any Tue–Sat works.';
    }
    ok = setErr(date, $('#eDate'), dateMsg) && ok;

    if (!ok) {
      toast('A couple of fields need attention.');
      return;
    }
    $('#tSuccess').hidden = false;
    toast('Tour request received — see you soon!');
    form.querySelectorAll('input, textarea').forEach(f => { if (f.type !== 'submit') f.value = ''; });
    propSel.selectedIndex = 0;
  });
  // clear error as user types
  $$('#tourForm input').forEach(inp => inp.addEventListener('input', () => {
    inp.classList.remove('err');
    const errEl = inp.parentElement.querySelector('.tf-err');
    if (errEl) errEl.textContent = '';
  }));
})();
