/* Bandpath · IELTS study dashboard demo — all data is simulated */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Date ---------- */
const now = new Date(2026, 11, 3); // demo "today" — Thursday, 3 December 2026
const fmtDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
$('#today').textContent = `${fmtDate.format(now)} · 18 days until test day`;

/* ---------- Toast ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2100);
}

/* ---------- Sidebar (mobile) ---------- */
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

/* ---------- Band gauge ---------- */
const BAND = 6.5, BAND_MAX = 9;
function gaugeAngle(band) { return -90 + (band / BAND_MAX) * 180; }
function initGauge() {
  const frac = BAND / BAND_MAX;
  requestAnimationFrame(() => {
    $('#gaugeFill').style.strokeDashoffset = String(100 - frac * 100);
    $('#gaugeNeedle').style.transform = `rotate(${gaugeAngle(BAND)}deg)`;
  });
  if (reduce) { $('#bandNow').textContent = BAND.toFixed(1); return; }
  const el = $('#bandNow');
  const t0 = performance.now();
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / 1100);
    el.textContent = (BAND * (1 - Math.pow(1 - p, 3))).toFixed(1);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Weekly hours ring ---------- */
const HOURS_GOAL = 12, HOURS_BASE = 3.74, HOURS_PER_TASK = 0.72;
const RING_C = 2 * Math.PI * 56;
function setRing(hours) {
  const h = Math.min(HOURS_GOAL, hours);
  $('#hoursRing').style.strokeDashoffset = String(RING_C * (1 - h / HOURS_GOAL));
  $('#hoursNum').textContent = h.toFixed(1);
  const left = Math.max(0, HOURS_GOAL - h);
  $('.hours-note').textContent = left > 0
    ? `${left.toFixed(1)}h to go — your best week yet.`
    : 'Weekly goal complete — outstanding work.';
}

/* ---------- Planner data ---------- */
const dayTasks = [
  { day: 'Mon', date: 30, tasks: [{ t: 'Listening drill · Section 3', m: 25, done: true }, { t: 'Vocabulary review · 20 words', m: 15, done: true }] },
  { day: 'Tue', date: 1, tasks: [{ t: 'Reading · Passage 2 timed', m: 30, done: true }, { t: 'Task 1 chart description', m: 20, done: true }] },
  { day: 'Wed', date: 2, tasks: [{ t: 'Listening · Section 4', m: 25, done: true }, { t: 'Speaking Part 1 recording', m: 15, done: true }] },
  { day: 'Thu', date: 3, tasks: [
    { t: 'Listening drill · Section 3', m: 25, done: true },
    { t: 'Vocabulary review · 20 words', m: 15, done: true },
    { t: 'Task 2 essay outline', m: 40, done: false },
    { t: 'Speaking recording · Part 2', m: 20, done: false },
  ] },
  { day: 'Fri', date: 4, tasks: [{ t: 'Reading · Passage 3 timed', m: 30, done: false }, { t: 'Vocabulary review · 20 words', m: 15, done: false }] },
  { day: 'Sat', date: 5, tasks: [{ t: 'Full mock · Listening + Reading', m: 60, done: false }, { t: 'Review mock errors', m: 30, done: false }] },
  { day: 'Sun', date: 6, tasks: [{ t: 'Writing Task 2 · full essay', m: 40, done: false }, { t: 'Speaking mock · Part 3', m: 20, done: false }] },
];
const TODAY_IDX = 3; // Thursday
const todayTasks = dayTasks[TODAY_IDX].tasks;
let selectedDay = TODAY_IDX;

function renderTodo() {
  const done = todayTasks.filter((t) => t.done).length;
  $('#todoCount').textContent = `${done} / ${todayTasks.length}`;
  $('#todoBar').style.width = `${(done / todayTasks.length) * 100}%`;
}
function renderWeek() {
  $('#week').innerHTML = dayTasks.map((d, i) => {
    const done = d.tasks.filter((t) => t.done).length;
    return `<button class="day${i === selectedDay ? ' sel' : ''}${i === TODAY_IDX ? ' today' : ''}" data-i="${i}" role="tab" aria-selected="${i === selectedDay}">
      <span class="day-name">${d.day}</span>
      <span class="day-date">${d.date}</span>
      <span class="day-bars">${d.tasks.map((t) => `<i class="${t.done ? 'on' : ''}"></i>`).join('')}</span>
      <span class="day-count">${done}/${d.tasks.length}</span>
    </button>`;
  }).join('');
  $$('.day').forEach((b) => b.addEventListener('click', () => {
    selectedDay = +b.dataset.i;
    renderWeek(); renderDayPanel();
  }));
  const fullDays = dayTasks.filter((d) => d.tasks.every((t) => t.done)).length;
  $('#weekDone').textContent = `${fullDays} / 7 days`;
  const totalDone = dayTasks.flatMap((d) => d.tasks).filter((t) => t.done).length;
  setRing(HOURS_BASE + totalDone * HOURS_PER_TASK);
}
function renderDayPanel() {
  const d = dayTasks[selectedDay];
  const label = selectedDay === TODAY_IDX ? 'Today' : selectedDay < TODAY_IDX ? 'Earlier this week' : 'Coming up';
  $('#dayPanel').innerHTML = `
    <div class="day-panel-head"><b>${d.day}, ${d.date} Dec · ${d.tasks.length} tasks</b><small>${label}</small></div>
    <div class="day-tasks">${d.tasks.map((t, i) => `
      <button class="day-task${t.done ? ' done' : ''}" data-i="${i}" aria-pressed="${t.done}">
        <span class="check" aria-hidden="true"></span><span class="day-label">${t.t}</span><em>${t.m}m</em>
      </button>`).join('')}</div>`;
  $$('.day-task').forEach((b) => b.addEventListener('click', () => {
    const t = d.tasks[+b.dataset.i];
    t.done = !t.done;
    renderWeek(); renderDayPanel();
    if (selectedDay === TODAY_IDX) syncTodayFromPlanner();
    toast(t.done ? `✓ ${t.t} complete` : `Reopened: ${t.t}`);
  }));
}
function syncTodayFromPlanner() {
  todayTasks.forEach((t, i) => { t.done = dayTasks[TODAY_IDX].tasks[i].done; });
  $$('#todoList li').forEach((li, i) => {
    li.classList.toggle('done', todayTasks[i].done);
    li.querySelector('.check').setAttribute('aria-pressed', String(todayTasks[i].done));
  });
  renderTodo();
}
function initTodo() {
  $$('#todoList li').forEach((li, i) => {
    const btn = li.querySelector('.check');
    btn.addEventListener('click', () => {
      todayTasks[i].done = !todayTasks[i].done;
      dayTasks[TODAY_IDX].tasks[i].done = todayTasks[i].done;
      li.classList.toggle('done', todayTasks[i].done);
      btn.setAttribute('aria-pressed', String(todayTasks[i].done));
      renderTodo(); renderWeek();
      if (selectedDay === TODAY_IDX) renderDayPanel();
      toast(todayTasks[i].done ? 'Nice — one step closer.' : 'Task reopened.');
    });
  });
  renderTodo();
}

/* ---------- Score trend chart ---------- */
const SERIES = {
  L: { name: 'Listening', color: '#2563eb', data: [5.5, 5.5, 6.0, 6.0, 6.5, 6.0, 6.5, 6.5, 7.0, 6.5, 7.0, 7.0] },
  R: { name: 'Reading', color: '#22d3ee', data: [5.0, 5.5, 5.5, 6.0, 6.0, 5.5, 6.0, 6.0, 6.5, 6.0, 6.5, 6.5] },
  W: { name: 'Writing', color: '#f97316', data: [5.0, 5.0, 5.5, 5.5, 5.5, 5.5, 5.5, 6.0, 6.5, 6.0, 6.0, 6.0] },
  S: { name: 'Speaking', color: '#b8f24a', data: [5.5, 5.5, 6.0, 6.0, 6.0, 6.0, 6.0, 6.5, 6.5, 6.5, 6.5, 6.5] },
};
const DATES = ['Sep 15', 'Sep 22', 'Sep 29', 'Oct 6', 'Oct 13', 'Oct 20', 'Oct 27', 'Nov 3', 'Nov 10', 'Nov 17', 'Nov 24', 'Dec 1'];
const PAD = { l: 34, r: 16, t: 20, b: 30 };
const Y_MIN = 4.5, Y_MAX = 8;
const active = { L: true, R: true, W: true, S: true, T: true };
let shown = 12;
let chartGeom = { W: 760, H: 300 };

const xAt = (i, n) => PAD.l + (n <= 1 ? 0 : (i * (chartGeom.W - PAD.l - PAD.r)) / (n - 1));
const yAt = (v) => PAD.t + ((Y_MAX - v) / (Y_MAX - Y_MIN)) * (chartGeom.H - PAD.t - PAD.b);
function smooth(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const mx = (x0 + x1) / 2;
    d += ` C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  return d;
}

function renderChart(animate) {
  const svg = $('#trendChart');
  const box = svg.getBoundingClientRect();
  chartGeom = { W: Math.max(260, Math.round(box.width)), H: Math.round(box.height) || 300 };
  const { W, H } = chartGeom;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const count = shown;
  let out = '<defs>';
  for (const k of Object.keys(SERIES)) {
    out += `<linearGradient id="g-${k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${SERIES[k].color}" stop-opacity=".13"/><stop offset="1" stop-color="${SERIES[k].color}" stop-opacity="0"/></linearGradient>`;
  }
  out += '</defs>';
  for (let v = Y_MIN; v <= Y_MAX + 0.01; v += 0.5) {
    const y = yAt(v);
    const major = Number.isInteger(v);
    out += `<line class="grid-line" x1="${PAD.l}" y1="${y}" x2="${W - PAD.r}" y2="${y}" opacity="${major ? 1 : .5}"/>`;
    if (major) out += `<text class="axis-txt" x="${PAD.l - 8}" y="${y + 3}" text-anchor="end">${v.toFixed(1)}</text>`;
  }
  const labelEvery = count > 8 ? (W < 520 ? 4 : 2) : (W < 400 ? 2 : 1);
  for (let i = 0; i < count; i++) {
    if (i % labelEvery !== 0 && i !== count - 1) continue;
    out += `<text class="axis-txt" x="${xAt(i, count)}" y="${H - 8}" text-anchor="middle">${DATES[i]}</text>`;
  }
  const ty = yAt(7.5);
  out += `<line class="target-line ${active.T ? '' : 'off'}" id="targetLine" x1="${PAD.l}" y1="${ty}" x2="${W - PAD.r}" y2="${ty}"/>`;
  out += `<text class="axis-txt" id="targetTxt" x="${W - PAD.r}" y="${ty - 7}" text-anchor="end" fill="#8aa0c4" opacity="${active.T ? 1 : 0}">target 7.5</text>`;

  Object.keys(SERIES).forEach((k, si) => {
    const s = SERIES[k];
    const vals = s.data.slice(s.data.length - count);
    const pts = vals.map((v, i) => [xAt(i, count), yAt(v)]);
    const path = smooth(pts);
    const area = `${path} L${pts[pts.length - 1][0]},${H - PAD.b} L${pts[0][0]},${H - PAD.b} Z`;
    out += `<g class="series-g" data-key="${k}" ${active[k] ? '' : 'opacity="0"'}>
      <path d="${area}" fill="url(#g-${k})"/>
      <path class="series" d="${path}" stroke="${s.color}" ${animate ? `style="stroke-dasharray:4000;stroke-dashoffset:4000;animation:draw 1.2s ${si * 0.1}s cubic-bezier(.2,.8,.2,1) forwards"` : ''}/>
      ${pts.map((p, i) => `<circle class="dot" data-key="${k}" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="4" fill="${s.color}"/>`).join('')}
    </g>`;
  });
  for (let i = 0; i < count; i++) {
    const step = count > 1 ? (W - PAD.l - PAD.r) / (count - 1) : W;
    out += `<rect class="hit" data-i="${i}" x="${xAt(i, count) - step / 2}" y="${PAD.t}" width="${step}" height="${H - PAD.t - PAD.b}"/>`;
  }
  svg.innerHTML = out;
  bindChartHover(count);
}

let keyframesInjected = false;
function injectDrawKeyframes() {
  if (keyframesInjected) return;
  keyframesInjected = true;
  const st = document.createElement('style');
  st.textContent = '@keyframes draw{to{stroke-dashoffset:0}}';
  document.head.appendChild(st);
}

function bindChartHover(count) {
  const tip = $('#chartTip');
  const svg = $('#trendChart');
  $$('.hit', svg).forEach((rect) => {
    rect.addEventListener('mousemove', () => {
      const i = +rect.dataset.i;
      const { W, H } = chartGeom;
      let rows = '';
      for (const k of Object.keys(SERIES)) {
        if (!active[k]) continue;
        const v = SERIES[k].data.slice(SERIES[k].data.length - count)[i];
        rows += `<span><i style="background:${SERIES[k].color}"></i>${SERIES[k].name}<b class="mono" style="margin-left:auto">${v.toFixed(1)}</b></span>`;
      }
      tip.innerHTML = `<b>${DATES[i]}</b>${rows}`;
      tip.style.left = `${Math.max(86, Math.min(W - 86, xAt(i, count)))}px`;
      const lastL = SERIES.L.data.slice(SERIES.L.data.length - count)[i];
      tip.style.top = `${Math.max(60, yAt(lastL))}px`;
      tip.hidden = false;
      $$('.dot', svg).forEach((d) => { d.style.r = +d.dataset.i === i ? '6' : '4'; });
    });
    rect.addEventListener('mouseleave', () => {
      tip.hidden = true;
      $$('.dot', svg).forEach((d) => { d.style.r = '4'; });
    });
  });
}

$('#rangeSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('#rangeSeg button').forEach((x) => x.classList.remove('active'));
  b.classList.add('active');
  shown = +b.dataset.n;
  renderChart(!reduce);
  toast(`Showing last ${shown} mock tests`);
});

$('#legend').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.key;
  active[k] = !active[k];
  b.classList.toggle('off', !active[k]);
  if (k === 'T') {
    $('#targetLine')?.classList.toggle('off', !active[k]);
    const tt = $('#targetTxt');
    if (tt) tt.style.opacity = active[k] ? 1 : 0;
  } else {
    const g = $('#trendChart').querySelector(`.series-g[data-key="${k}"]`);
    if (g) g.style.opacity = active[k] ? 1 : 0;
  }
});

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => renderChart(false), 160);
});

/* ---------- Skills bars ---------- */
function initSkills() {
  $$('.mini-bar i').forEach((i, idx) => {
    setTimeout(() => { i.style.width = i.style.getPropertyValue('--w'); }, 120 + idx * 90);
  });
}

/* ---------- Vocabulary flip cards ---------- */
const WORDS = [
  { w: 'ubiquitous', p: '/juːˈbɪk.wɪ.təs/', pos: 'adjective', d: 'present, appearing or found everywhere', ex: '“Smartphones are now ubiquitous in daily life.”' },
  { w: 'mitigate', p: '/ˈmɪt.ɪ.ɡeɪt/', pos: 'verb', d: 'to make something less severe or harmful', ex: '“Planting trees can mitigate urban heat.”' },
  { w: 'compelling', p: '/kəmˈpel.ɪŋ/', pos: 'adjective', d: 'convincing and persuasive; holding attention', ex: '“She made a compelling case for public transport.”' },
  { w: 'disparity', p: '/dɪˈspær.ə.ti/', pos: 'noun', d: 'a great difference between things', ex: '“The disparity in income has widened.”' },
  { w: 'resilient', p: '/rɪˈzɪl.i.ənt/', pos: 'adjective', d: 'able to recover quickly from difficulty', ex: '“A resilient economy adapts to shocks.”' },
  { w: 'pragmatic', p: '/præɡˈmæt.ɪk/', pos: 'adjective', d: 'dealing with things sensibly and realistically', ex: '“We need a pragmatic approach to housing.”' },
];
let queue = [];
let flipped = false;

function showWord() {
  flipped = false;
  const card = $('#flipCard');
  card.classList.remove('flipped');
  if (!queue.length) {
    card.hidden = true;
    $('.flip-scene').hidden = true;
    $('#vocabActions').hidden = true;
    $('#vocabDone').hidden = false;
    $('#vocabLeft').textContent = '0 left';
    renderQueueDots();
    return;
  }
  const w = WORDS[queue[0]];
  $('#vWord').textContent = w.w;
  $('#vPhon').textContent = w.p;
  $('#vPos').textContent = w.pos;
  $('#vDef').textContent = w.d;
  $('#vEx').textContent = w.ex;
  $('#vocabLeft').textContent = `${queue.length} left`;
  renderQueueDots();
}
function renderQueueDots() {
  $('#queueDots').innerHTML = WORDS.map((_, i) => `<i class="${queue.includes(i) ? 'on' : ''}"></i>`).join('');
}
function resetQueue(silent) {
  queue = WORDS.map((_, i) => i);
  $('#flipCard').hidden = false;
  $('.flip-scene').hidden = false;
  $('#vocabActions').hidden = false;
  $('#vocabDone').hidden = true;
  showWord();
  if (!silent) toast('Vocabulary queue restarted');
}
function flipCard() {
  flipped = !flipped;
  $('#flipCard').classList.toggle('flipped', flipped);
}
$('#flipCard').addEventListener('click', flipCard);
$('#flipCard').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCard(); }
});
$('#vocabActions').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const q = b.dataset.q;
  const idx = queue.shift();
  if (q === 'again') {
    queue.push(idx);
    toast(`“${WORDS[idx].w}” moved to the back`);
  } else {
    toast(q === 'easy' ? `“${WORDS[idx].w}” mastered` : `“${WORDS[idx].w}” reviewed`);
  }
  showWord();
  if (!queue.length) toast('Queue cleared — well done!');
});
$('#vocabReset').addEventListener('click', () => resetQueue(false));

/* ---------- Mock tests table ---------- */
const MOCKS = [
  { date: 'Nov 24', type: 'Full mock', L: 7.0, R: 6.5, W: 6.0, S: 6.5 },
  { date: 'Nov 17', type: 'Full mock', L: 6.5, R: 6.0, W: 6.0, S: 6.5 },
  { date: 'Nov 10', type: 'Full mock', L: 7.0, R: 6.5, W: 6.5, S: 6.5 },
  { date: 'Nov 3', type: 'Listening + Reading', L: 6.5, R: 6.0, W: null, S: null },
  { date: 'Oct 27', type: 'Writing + Speaking', L: null, R: null, W: 6.0, S: 6.5 },
  { date: 'Oct 20', type: 'Full mock', L: 6.0, R: 5.5, W: 5.5, S: 6.0 },
];
let sortDesc = true;
let sortActive = false;
function overall(m) {
  const vals = [m.L, m.R, m.W, m.S].filter((v) => v != null);
  return vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 2) / 2 : null;
}
function badgeClass(v) { return v >= 7 ? 'hi' : v >= 6.5 ? 'mid' : 'lo'; }
function renderMocks() {
  const rows = MOCKS.map((m) => ({ ...m, o: overall(m) }));
  if (sortActive) {
    rows.sort((a, b) => (a.o ?? 0) - (b.o ?? 0));
    if (sortDesc) rows.reverse();
  }
  $('#mockRows').innerHTML = rows.map((m) => `<tr>
    <td class="date">${m.date}</td><td class="type">${m.type}</td>
    <td class="sc">${m.L ?? '—'}</td><td class="sc">${m.R ?? '—'}</td>
    <td class="sc">${m.W ?? '—'}</td><td class="sc">${m.S ?? '—'}</td>
    <td>${m.o == null ? '<span class="sc">—</span>' : `<span class="badge ${badgeClass(m.o)}">${m.o.toFixed(1)}</span>`}</td>
  </tr>`).join('');
  const th = $('#sortOverall');
  th.classList.toggle('active', sortActive);
  th.classList.toggle('desc', sortActive && sortDesc);
}
$('#sortOverall').addEventListener('click', () => {
  if (!sortActive) { sortActive = true; sortDesc = true; }
  else sortDesc = !sortDesc;
  renderMocks();
  toast(`Sorted by Overall · ${sortDesc ? 'high to low' : 'low to high'}`);
});

$('#bellBtn').addEventListener('click', () => toast('2 reminders · mock test Sat 9:00'));

/* ---------- Init ---------- */
injectDrawKeyframes();
initGauge();
initSkills();
initTodo();
renderWeek();
renderDayPanel();
renderChart(!reduce);
renderMocks();
resetQueue(true);
