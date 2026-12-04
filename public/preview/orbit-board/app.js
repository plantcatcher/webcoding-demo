/* OrbitBoard · solar system learning dashboard — real planetary data */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Planetary data (real values) ---------- */
const AU_KM = 149_597_870.7;
const EARTH_D = 12742;
const PLANETS = [
  { id: 'mercury', name: 'Mercury', color: '#c9b8a8', distAU: 0.387, diamKm: 4879, mass: 0.330, gravity: 3.7, dayH: 4222.6, dayLabel: '4,222.6 h', yearD: 88, moons: 0, period: 0.241, fact: 'Despite being closest to the Sun, Mercury is not the hottest planet — with almost no atmosphere, its night side plunges to −180 °C.' },
  { id: 'venus', name: 'Venus', color: '#e8c96a', distAU: 0.723, diamKm: 12104, mass: 4.867, gravity: 8.9, dayH: 2802, dayLabel: '2,802 h (retrograde)', yearD: 225, moons: 0, period: 0.615, fact: 'Venus spins backwards, and so slowly that a single Venusian day is longer than its entire year.' },
  { id: 'earth', name: 'Earth', color: '#6ea8ff', distAU: 1, diamKm: 12742, mass: 5.972, gravity: 9.8, dayH: 24, dayLabel: '24 h', yearD: 365, moons: 1, period: 1, fact: 'Earth is the densest planet in the solar system — and the only one known to host life.' },
  { id: 'mars', name: 'Mars', color: '#ff7a4d', distAU: 1.524, diamKm: 6779, mass: 0.642, gravity: 3.7, dayH: 24.7, dayLabel: '24.7 h', yearD: 687, moons: 2, period: 1.881, fact: 'Olympus Mons on Mars is nearly three times the height of Mount Everest — the tallest volcano in the solar system.' },
  { id: 'jupiter', name: 'Jupiter', color: '#f2a65a', distAU: 5.203, diamKm: 139820, mass: 1898, gravity: 24.8, dayH: 9.9, dayLabel: '9.9 h', yearD: 4333, moons: 95, period: 11.86, fact: 'The Great Red Spot is a storm wider than Earth that has been raging for at least 190 years.' },
  { id: 'saturn', name: 'Saturn', color: '#ffd98a', distAU: 9.537, diamKm: 116460, mass: 568, gravity: 10.4, dayH: 10.7, dayLabel: '10.7 h', yearD: 10759, moons: 146, period: 29.45, fact: 'Saturn is less dense than water — in a big enough ocean, it would float.', ring: true },
  { id: 'uranus', name: 'Uranus', color: '#7fe3e0', distAU: 19.191, diamKm: 50724, mass: 86.8, gravity: 8.9, dayH: 17.2, dayLabel: '17.2 h (retrograde)', yearD: 30687, moons: 28, period: 84.02, fact: 'Uranus rolls around the Sun on its side, tilted 98° — probably knocked over by a collision long ago.' },
  { id: 'neptune', name: 'Neptune', color: '#5b8cff', distAU: 30.07, diamKm: 49244, mass: 102, gravity: 11.2, dayH: 16.1, dayLabel: '16.1 h', yearD: 60190, moons: 16, period: 164.8, fact: 'Neptune hosts the fastest winds in the solar system, screaming along at up to 2,100 km/h.' },
];
const fmtInt = (n) => n.toLocaleString('en-US');

/* ---------- Toast ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2100);
}

/* ---------- Header date ---------- */
const now = new Date();
const fmtDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
$('#todayLine').textContent = `${fmtDate.format(now)} · telemetry nominal`;

$('#bellBtn').addEventListener('click', () => toast('Transmission received: Saturn now has 146 confirmed moons.'));
$('#profileBtn').addEventListener('click', () => toast('Cadet profile syncing is a demo-only feature.'));

/* ---------- Sidebar ---------- */
const sidebar = $('#sidebar');
$('#menuBtn').addEventListener('click', () => sidebar.classList.toggle('open'));
document.addEventListener('click', (e) => {
  if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !e.target.closest('#menuBtn')) {
    sidebar.classList.remove('open');
  }
});
$$('.side-nav a').forEach((a) => a.addEventListener('click', (e) => {
  $$('.side-nav a').forEach((n) => n.classList.remove('active'));
  a.classList.add('active');
  sidebar.classList.remove('open');
  const target = document.querySelector(a.getAttribute('href'));
  if (target) { e.preventDefault(); target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
}));

/* ---------- Persistent stats ---------- */
const store = {
  get(k, fb) { try { const v = localStorage.getItem('ob:' + k); return v == null ? fb : JSON.parse(v); } catch { return fb; } },
  set(k, v) { try { localStorage.setItem('ob:' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const dateKey = (d = new Date()) => d.toISOString().slice(0, 10);
let explored = store.get('explored', []);
let stats = store.get('stats', { correct: 0, total: 0 });
let streak = store.get('streak', { count: 0, last: null });
let quizState = store.get('quiz', {}); // { [date]: 'correct' | 'wrong' }

function renderStats() {
  $('#statWorlds').textContent = String(explored.length);
  $('#worldDots').innerHTML = PLANETS.map((p) =>
    `<i class="${explored.includes(p.id) ? 'on' : ''}" style="--pc:${p.color}" title="${p.name}${explored.includes(p.id) ? ' · explored' : ''}"></i>`).join('');
  $('#statStreak').textContent = String(streak.count);
  $('#sideStreak').textContent = String(streak.count);
  if (streak.count === 0) $('#streakNote').textContent = 'Answer today’s question to ignite your streak.';
  else if (streak.last === dateKey()) $('#streakNote').textContent = 'Today’s answer is in the log — see you tomorrow.';
  else $('#streakNote').textContent = 'Answer today’s question to keep it burning.';
  if (stats.total === 0) {
    $('#statAcc').textContent = '—';
    $('#accCount').textContent = '';
  } else {
    $('#statAcc').textContent = Math.round((stats.correct / stats.total) * 100) + '%';
    $('#accCount').textContent = `of ${stats.total} answer${stats.total > 1 ? 's' : ''}`;
    $('#accNote').textContent = `${stats.correct} correct · ${stats.total - stats.correct} missed — data stays in this browser.`;
  }
}

/* ---------- Orrery ---------- */
const NS = 'http://www.w3.org/2000/svg';
const CX = 320, CY = 320;
const orbitR = (p) => 26 + Math.sqrt(p.distAU) * 47.3;
const planetR = (p) => 2.7 + Math.pow(p.diamKm / EARTH_D, 0.42) * 4.4;
const svg = $('#orrerySvg');
svg.innerHTML = `
  <defs>
    <radialGradient id="sunGrad"><stop offset="0%" stop-color="#fff3d6"/><stop offset="45%" stop-color="#ffd98a"/><stop offset="100%" stop-color="#ff9a3d"/></radialGradient>
    <radialGradient id="sunHalo"><stop offset="0%" stop-color="rgba(255,217,138,.34)"/><stop offset="100%" stop-color="rgba(255,217,138,0)"/></radialGradient>
  </defs>
  <g id="orbits"></g>
  <circle cx="${CX}" cy="${CY}" r="46" fill="url(#sunHalo)"/>
  <circle cx="${CX}" cy="${CY}" r="15" class="sun-glow"/>
  <circle cx="${CX}" cy="${CY}" r="15" fill="none" stroke="rgba(255,243,214,.55)" stroke-width="1"/>
  <g id="planetLayer"></g>`;
const orbitsG = svg.querySelector('#orbits');
const layerG = svg.querySelector('#planetLayer');

PLANETS.forEach((p, i) => {
  const o = document.createElementNS(NS, 'circle');
  o.setAttribute('cx', CX); o.setAttribute('cy', CY);
  o.setAttribute('r', orbitR(p).toFixed(1));
  o.setAttribute('class', 'orbit');
  o.dataset.id = p.id;
  orbitsG.appendChild(o);

  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'planet-dot');
  g.setAttribute('role', 'button');
  g.setAttribute('tabindex', '0');
  g.setAttribute('aria-label', `Inspect ${p.name}`);
  g.dataset.id = p.id;
  const r = planetR(p);
  g.innerHTML = `
    <circle class="hitring" r="${Math.max(13, r + 7)}"/>
    <circle class="selring" r="${(r + 5.5).toFixed(1)}" style="display:none"/>
    ${p.ring ? `<ellipse class="rings" rx="${(r * 2.15).toFixed(1)}" ry="${(r * 0.72).toFixed(1)}"/>` : ''}
    <circle class="body" r="${r.toFixed(1)}" fill="${p.color}"/>
    ${p.id === 'earth' ? `<circle class="moonlet" r="1.5" fill="#cfd8e8"/>` : ''}
    <text y="${(r + 14).toFixed(1)}">${p.name}</text>`;
  layerG.appendChild(g);
  const select = () => selectPlanet(p.id, true);
  g.addEventListener('click', select);
  g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); } });
  p._el = g;
  p._angle = i * 0.9 + 0.6; // staggered start positions
});

let speed = 1;
let paused = false;
let selected = 'earth';

function placePlanets() {
  PLANETS.forEach((p) => {
    const r = orbitR(p);
    const x = CX + r * Math.cos(p._angle);
    const y = CY + r * Math.sin(p._angle);
    p._el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const m = p._el.querySelector('.moonlet');
    if (m) {
      const ma = p._angle * 7;
      m.setAttribute('cx', (Math.cos(ma) * (planetR(p) + 4.5)).toFixed(1));
      m.setAttribute('cy', (Math.sin(ma) * (planetR(p) + 4.5)).toFixed(1));
    }
  });
}
placePlanets();

if (!reduce) {
  let lastT;
  const step = (t) => {
    if (lastT == null) lastT = t;
    const dt = Math.min(0.1, (t - lastT) / 1000);
    lastT = t;
    if (!paused) {
      PLANETS.forEach((p) => { p._angle += speed * dt * (Math.PI * 2 / 8) / p.period; });
      placePlanets();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

$('#speedSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  speed = parseFloat(b.dataset.s);
  $$('#speedSeg button').forEach((x) => x.classList.toggle('active', x === b));
  if (reduce) toast('Orbit speed set — enable motion to see it spin.');
});
$('#pauseBtn').addEventListener('click', () => {
  paused = !paused;
  $('#pauseBtn').textContent = paused ? '▶' : '⏸';
  $('#pauseBtn').setAttribute('aria-label', paused ? 'Resume orrery' : 'Pause orrery');
  toast(paused ? 'Orrery paused — time stands still.' : 'Orrery running again.');
});

function selectPlanet(id, announce) {
  selected = id;
  const p = PLANETS.find((x) => x.id === id);
  $$('.planet-dot').forEach((g) => {
    const on = g.dataset.id === id;
    g.classList.toggle('sel', on);
    g.querySelector('.selring').style.display = on ? '' : 'none';
  });
  $$('.orbit').forEach((o) => o.classList.toggle('sel', o.dataset.id === id));
  renderDetail(p);
  renderMoonSel();
  if (announce && !explored.includes(id)) {
    explored.push(id);
    store.set('explored', explored);
    renderStats();
    if (explored.length === 8) toast('All eight worlds explored — cartographer rank unlocked!');
  }
}
function renderDetail(p) {
  const distKm = Math.round(p.distAU * AU_KM / 1e6);
  $('#detailPanel').innerHTML = `
    <div class="detail-head">
      <span class="detail-orb${p.ring ? ' ring' : ''}" style="background:radial-gradient(circle at 34% 32%, ${p.color}, color-mix(in srgb, ${p.color} 55%, #050914));--pcglow:${p.color}55"></span>
      <div><b>${p.name}</b><small>Planet ${PLANETS.indexOf(p) + 1} of 8 · orrery target</small></div>
    </div>
    <div class="detail-rows">
      <div class="drow"><span>Diameter</span><b>${fmtInt(p.diamKm)} km</b></div>
      <div class="drow"><span>Mass</span><b>${p.mass} ×10²⁴ kg</b></div>
      <div class="drow"><span>Gravity</span><b>${p.gravity} m/s²</b></div>
      <div class="drow"><span>Distance from Sun</span><b>${p.distAU} AU · ${distKm} M km</b></div>
      <div class="drow"><span>Day length</span><b>${p.dayLabel}</b></div>
      <div class="drow"><span>Year length</span><b>${fmtInt(p.yearD)} Earth days</b></div>
      <div class="drow"><span>Confirmed moons</span><b>${p.moons}</b></div>
    </div>
    <div class="detail-fact"><em>Did you know</em>${p.fact}</div>
    <div class="detail-btns">
      <button class="mini-btn" data-act="compare">Compare ${p.name}</button>
      <button class="mini-btn" data-act="scale">Scale lab</button>
    </div>`;
  $$('.detail-btns .mini-btn', $('#detailPanel')).forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.act === 'compare') {
      cmpA = p.id;
      $('#cmpA').value = cmpA;
      renderCompare(true);
      $('#compare').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    } else {
      $('#scale').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }));
}

/* ---------- Compare lab ---------- */
const CMP_METRICS = [
  { key: 'diamKm', label: 'Diameter', fmt: (v) => `${fmtInt(v)} km` },
  { key: 'gravity', label: 'Surface gravity', fmt: (v) => `${v} m/s²` },
  { key: 'dayH', label: 'Day length', fmt: (v) => `${fmtInt(Math.round(v * 10) / 10)} h` },
  { key: 'distAU', label: 'Distance from Sun', fmt: (v) => `${v} AU` },
];
let cmpA = 'earth', cmpB = 'jupiter';
$('#cmpA').innerHTML = PLANETS.map((p) => `<option value="${p.id}">${p.name}</option>`).join('');
$('#cmpB').innerHTML = $('#cmpA').innerHTML;
$('#cmpA').value = cmpA; $('#cmpB').value = cmpB;
$('#cmpA').addEventListener('change', () => { cmpA = $('#cmpA').value; renderCompare(true); });
$('#cmpB').addEventListener('change', () => { cmpB = $('#cmpB').value; renderCompare(true); });

function renderCompare(animate) {
  const a = PLANETS.find((p) => p.id === cmpA);
  const b = PLANETS.find((p) => p.id === cmpB);
  $('#cmpBody').innerHTML = `
    <div class="cmp-names">
      <span class="n a" style="--pc:${a.color}"><i></i>${a.name}</span>
      <span class="n b" style="--pc:${b.color}"><i></i>${b.name}</span>
    </div>
    ${CMP_METRICS.map((m) => {
      const va = a[m.key], vb = b[m.key];
      const mx = Math.max(va, vb);
      const wa = Math.max(2.5, (va / mx) * 100);
      const wb = Math.max(2.5, (vb / mx) * 100);
      return `<div class="cmp-row">
        <div class="cmp-lab">${m.label}</div>
        <div class="cmp-bars" style="--pca:${a.color};--pcb:${b.color}">
          <div class="cmp-track ta"><div class="cmp-fill" data-w="${wa.toFixed(1)}"></div></div>
          <div class="cmp-val">${m.fmt(va)}<br>${m.fmt(vb)}</div>
          <div class="cmp-track tb"><div class="cmp-fill" data-w="${wb.toFixed(1)}"></div></div>
        </div>
      </div>`;
    }).join('')}`;
  const fills = $$('.cmp-fill', $('#cmpBody'));
  const apply = () => fills.forEach((f) => { f.style.width = f.dataset.w + '%'; });
  if (animate && !reduce) requestAnimationFrame(() => requestAnimationFrame(apply));
  else { fills.forEach((f) => { f.style.transition = 'none'; }); apply(); }
}
renderCompare(true);

/* ---------- Scale lab ---------- */
const ANALOGIES = [
  { max: 5, text: 'At this scale Earth is a marble — Jupiter a grapefruit you could palm.' },
  { max: 20, text: 'At this scale Earth is an orange — the Moon sits 6 metres away.' },
  { max: 30, text: 'At this scale Earth is a basketball — the Moon sits 7 metres away, the Sun is a 26-metre sphere 2.8 kilometres off.' },
  { max: 60, text: 'At this scale Earth is a beach ball — Mercury shrinks to a golf ball.' },
  { max: 151, text: 'At this scale Earth is a giant exercise ball — Neptune is still a 280-metre walk away.' },
];
const objects = [
  { mm: 2, obj: 'a grain of sand' }, { mm: 6, obj: 'a peppercorn' }, { mm: 15, obj: 'a marble' },
  { mm: 25, obj: 'a grape' }, { mm: 42, obj: 'a golf ball' }, { mm: 67, obj: 'a tennis ball' },
  { mm: 90, obj: 'an orange' }, { mm: 200, obj: 'a grapefruit' }, { mm: 240, obj: 'a basketball' },
  { mm: 400, obj: 'a beach ball' }, { mm: 700, obj: 'an exercise ball' }, { mm: 1200, obj: 'a small car' },
  { mm: 999999, obj: 'a small building' },
];
function nearestObj(mm) {
  let best = objects[0];
  for (const o of objects) { if (Math.abs(Math.log(o.mm / mm)) < Math.abs(Math.log(best.mm / mm))) best = o; }
  return best.obj;
}
function fmtLenSmart(mm) {
  if (mm < 10) return `${+(mm).toFixed(1)} mm`;
  if (mm < 1000) return `${+(mm / 10).toFixed(1)} cm`;
  if (mm < 1e5) return `${+(mm / 1000).toFixed(2)} m`;
  return `${+(mm / 1e6).toFixed(2)} km`;
}
const scaleNum = $('#scaleNum'), scaleUnit = $('#scaleUnit'), scaleRange = $('#scaleRange');
function renderScale() {
  let v = parseFloat(scaleNum.value);
  if (!Number.isFinite(v)) return;
  v = Math.min(150, Math.max(1, v));
  const unit = scaleUnit.value;
  const mm = unit === 'cm' ? v * 10 : unit === 'in' ? v * 25.4 : v;
  scaleRange.value = String(Math.round(v));
  const analogy = ANALOGIES.find((a) => mm <= a.max * 10) || ANALOGIES[ANALOGIES.length - 1];
  $('#scaleAnalogy').textContent = analogy.text;
  const rows = PLANETS.map((p) => {
    const diaMm = (p.diamKm / EARTH_D) * mm;
    const distScaled = (p.distAU * AU_KM / EARTH_D) * mm; // km-to-km ratio preserved, expressed in mm
    return { p, diaMm, distMm: distScaled };
  });
  rows.sort((x, y) => y.diaMm - x.diaMm);
  $('#scaleList').innerHTML = rows.map(({ p, diaMm, distMm }) => `
    <div class="srow${p.id === 'earth' ? ' earth' : ''}" style="--pc:${p.color}">
      <span class="sw"></span>
      <span class="nm">${p.name}</span>
      <span class="vals"><b>${fmtLenSmart(diaMm)}</b> · ${fmtLenSmart(distMm)} away <span class="obj">${nearestObj(diaMm)}</span></span>
    </div>`).join('');
}
scaleNum.addEventListener('input', renderScale);
scaleUnit.addEventListener('change', renderScale);
scaleRange.addEventListener('input', () => { scaleNum.value = scaleRange.value; renderScale(); });
renderScale();

/* ---------- Moons chart ---------- */
const moonTotal = PLANETS.reduce((s, p) => s + p.moons, 0);
$('#moonTotal').textContent = `${moonTotal} moons total`;
const maxMoon = Math.max(...PLANETS.map((p) => p.moons));
$('#moonChart').innerHTML = PLANETS.map((p) => `
  <button class="mcol" data-id="${p.id}" style="--pc:${p.color}" aria-label="${p.name}, ${p.moons} moons">
    <span class="mnum">${p.moons}</span>
    <span class="mbar" data-h="${(Math.max(2.5, (p.moons / maxMoon) * 100)).toFixed(1)}"></span>
    <span class="mname">${p.name}</span>
  </button>`).join('');
$$('.mcol').forEach((c) => c.addEventListener('click', () => {
  selectPlanet(c.dataset.id, true);
  $('#orrery').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}));
function renderMoonSel() {
  $$('.mcol').forEach((c) => c.classList.toggle('sel', c.dataset.id === selected));
}
const bars = $$('.mbar');
const growBars = () => bars.forEach((b) => { b.style.height = b.dataset.h + '%'; });
if (reduce) { bars.forEach((b) => { b.style.transition = 'none'; }); growBars(); }
else requestAnimationFrame(() => requestAnimationFrame(growBars));

/* ---------- Data table ---------- */
let sortKey = null, sortDir = 1;
function renderTable() {
  let rows = [...PLANETS];
  if (sortKey) rows.sort((a, b) => (a[sortKey] - b[sortKey]) * sortDir);
  $('#dataRows').innerHTML = rows.map((p) => `
    <tr style="--pc:${p.color}">
      <td class="pname"><i></i>${p.name}</td>
      <td class="sc">${p.distAU}</td>
      <td class="sc">${fmtInt(p.diamKm)}</td>
      <td class="sc">${p.mass}</td>
      <td class="sc">${p.gravity}</td>
      <td class="sc">${p.dayLabel}</td>
      <td class="sc">${fmtInt(p.yearD)} d</td>
      <td class="sc">${p.moons}</td>
    </tr>`).join('');
}
renderTable();
$$('.sort-btn').forEach((btn) => btn.addEventListener('click', () => {
  const key = btn.dataset.key;
  if (sortKey === key) sortDir *= -1; else { sortKey = key; sortDir = 1; }
  $$('.sort-btn').forEach((b) => b.classList.remove('desc'));
  if (sortDir === -1) btn.classList.add('desc');
  renderTable();
  toast(`Sorted by ${key === 'distAU' ? 'distance' : key === 'diamKm' ? 'diameter' : key === 'dayH' ? 'day length' : key === 'yearD' ? 'year length' : key} · ${sortDir === 1 ? 'ascending' : 'descending'}`);
}));

/* ---------- Daily quiz ---------- */
const QUESTIONS = [
  { q: 'Which planet has the most confirmed moons?', opts: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], a: 1, ex: 'Saturn leads with 146 confirmed moons — Jupiter follows with 95.' },
  { q: 'Which planet spins on its side, tilted about 98°?', opts: ['Neptune', 'Mercury', 'Uranus', 'Mars'], a: 2, ex: 'Uranus rolls around the Sun like a barrel — a day-night cycle there lasts 21 Earth years.' },
  { q: 'Olympus Mons, the tallest volcano in the solar system, sits on…', opts: ['Venus', 'Earth', 'Mercury', 'Mars'], a: 3, ex: 'Olympus Mons rises about 22 km — nearly three times the height of Everest.' },
  { q: 'Which planet’s day is longer than its year?', opts: ['Venus', 'Mercury', 'Neptune', 'Saturn'], a: 0, ex: 'Venus takes 225 Earth days to orbit the Sun but 243 to spin once — backwards.' },
  { q: 'Which planet is the densest in the solar system?', opts: ['Jupiter', 'Earth', 'Mercury', 'Saturn'], a: 1, ex: 'Earth edges out Mercury thanks to its compressed iron core — 5.51 g/cm³.' },
  { q: 'How long is one year on Neptune in Earth years?', opts: ['29 years', '84 years', '165 years', '12 years'], a: 2, ex: 'Neptune has completed only one full orbit since its discovery in 1846.' },
  { q: 'Roughly how far is Earth from the Sun?', opts: ['1 million km', '150 million km', '1.5 billion km', '15 million km'], a: 1, ex: 'One astronomical unit is about 149.6 million kilometres — light takes 8 minutes to cross it.' },
  { q: 'The Great Red Spot is a giant storm on…', opts: ['Saturn', 'Neptune', 'Jupiter', 'Mars'], a: 2, ex: 'It is wider than Earth and has been raging since at least the 1830s.' },
  { q: 'Which planet would float in a big enough bathtub?', opts: ['Saturn', 'Uranus', 'Jupiter', 'Venus'], a: 0, ex: 'Saturn’s mean density is 0.69 g/cm³ — less than water.' },
  { q: 'Which world has the fastest winds in the solar system?', opts: ['Jupiter', 'Mars', 'Uranus', 'Neptune'], a: 3, ex: 'Neptune’s winds reach 2,100 km/h — faster than the speed of sound on Earth.' },
];
function dayOfYear() {
  const d = new Date();
  return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
}
let quizMode = 'daily'; // 'daily' | 'practice'
let quizIdx = dayOfYear() % QUESTIONS.length;
let practiceIdx = -1;
let answered = false;

function renderQuiz() {
  const today = dateKey();
  const q = QUESTIONS[quizIdx];
  answered = false;
  const state = quizMode === 'daily' ? quizState[today] : null;
  $('#quizQ').textContent = q.q;
  $('#quizFeedback').hidden = true;
  $('#quizOpts').innerHTML = q.opts.map((o, i) => `
    <button class="qopt" data-i="${i}"><span class="key">${'ABCD'[i]}</span><span>${o}</span></button>`).join('');
  if (quizMode === 'daily' && state) {
    $('#quizStatePill').textContent = state === 'correct' ? 'Answered · correct' : 'Answered · missed';
    $('#quizStatePill').className = 'pill ' + (state === 'correct' ? 'mint' : 'bad');
    lockOptions(q, state === 'correct' ? q.a : -1, state);
    $('#quizMeta').textContent = 'Come back tomorrow — or practice below';
    $('#quizNext').textContent = 'Practice question';
  } else {
    $('#quizStatePill').textContent = quizMode === 'daily' ? 'Unanswered' : 'Practice mode';
    $('#quizStatePill').className = 'pill' + (quizMode === 'practice' ? ' cyan' : '');
    $('#quizMeta').textContent = quizMode === 'daily' ? `Question ${quizIdx + 1} of ${QUESTIONS.length} · one shot per day` : 'Practice answers don’t affect your streak';
    $('#quizNext').textContent = quizMode === 'daily' ? 'Skip to practice' : 'Next practice';
  }
  $$('.qopt').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.i)));
}
function lockOptions(q, correctPick, state) {
  answered = true;
  $$('.qopt').forEach((b) => {
    const i = +b.dataset.i;
    b.disabled = true;
    if (i === q.a) b.classList.add('correct');
    else if (i === correctPick) b.classList.add('wrong');
    else b.classList.add('dim');
  });
  const fb = $('#quizFeedback');
  fb.hidden = false;
  fb.className = 'quiz-feedback ' + (state === 'correct' ? 'ok' : 'no');
  fb.innerHTML = state === 'correct'
    ? `<b>Correct — nicely navigated.</b><span>${q.ex}</span>`
    : `<b>Not quite — the answer is ${q.opts[q.a]}.</b><span>${q.ex}</span>`;
}
function answer(i) {
  if (answered) return;
  const q = QUESTIONS[quizIdx];
  const right = i === q.a;
  lockOptions(q, i, right ? 'correct' : 'wrong');
  stats.total += 1;
  if (right) stats.correct += 1;
  store.set('stats', stats);
  if (quizMode === 'daily') {
    const today = dateKey();
    quizState[today] = right ? 'correct' : 'wrong';
    store.set('quiz', quizState);
    if (right && streak.last !== today) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      streak.count = streak.last === dateKey(y) ? streak.count + 1 : 1;
      streak.last = today;
      store.set('streak', streak);
      toast(`Streak ${streak.count} — keep the orbit warm!`);
    } else if (!right) {
      toast('Logged for today — the streak awaits tomorrow.');
    }
    renderStats();
    renderQuizStatePill(right);
  }
}
function renderQuizStatePill(right) {
  $('#quizStatePill').textContent = right ? 'Answered · correct' : 'Answered · missed';
  $('#quizStatePill').className = 'pill ' + (right ? 'mint' : 'bad');
}
$('#quizNext').addEventListener('click', () => {
  quizMode = 'practice';
  practiceIdx = (practiceIdx + 1) % QUESTIONS.length;
  if (practiceIdx === dayOfYear() % QUESTIONS.length) practiceIdx = (practiceIdx + 1) % QUESTIONS.length;
  quizIdx = practiceIdx;
  renderQuiz();
  $('#quiz').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
});
renderQuiz();
selectPlanet('earth', false);
renderStats();
