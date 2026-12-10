/* Growbook · 芽芽记 — baby growth & vaccine dashboard (vanilla JS) */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DAY = 86400000;
const pad2 = (n) => String(n).padStart(2, '0');
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

/* ---------- demo clock & birth date ---------- */
const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);
const BIRTH = new Date(2026, 3, 7); // 2026-04-07
const daysAlive = Math.max(1, Math.round((TODAY - BIRTH) / DAY) + 1);

function addMonths(date, n) {
  const d = new Date(date);
  const day = d.getDate();
  d.setMonth(d.getMonth() + n);
  if (d.getDate() < day) d.setDate(0);
  return d;
}
function ageText() {
  let months = (TODAY.getFullYear() - BIRTH.getFullYear()) * 12 + (TODAY.getMonth() - BIRTH.getMonth());
  if (TODAY.getDate() < BIRTH.getDate()) months--;
  months = Math.max(0, months);
  const anchor = addMonths(BIRTH, months);
  const rest = Math.max(0, Math.round((TODAY - anchor) / DAY));
  return `${months} 个月 ${rest} 天`;
}
const fmtDot = (d) => `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
const fmtCN = (d) => `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · 周${'日一二三四五六'[d.getDay()]}`;

/* ---------- toast ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
}

/* ---------- greeting ---------- */
(function greeting() {
  const h = new Date().getHours();
  const who = h < 11 ? '早上好' : h < 18 ? '下午好' : '晚上好';
  $('#greetTitle').textContent = `${who}，妈妈`;
  $('#todayLine').textContent = `${fmtCN(TODAY)} · 芽芽出生第 ${daysAlive} 天`;
  $('#dayCount').textContent = String(daysAlive);
  const babyMeta = $('.baby-meta small');
  if (babyMeta) babyMeta.textContent = `女宝 · ${ageText()}`;
})();

/* ---------- view switching ---------- */
const VIEWS = ['overview', 'growth', 'logs', 'vaccines', 'milestones'];
let currentView = 'overview';
const viewTitle = { overview: '概览', growth: '成长曲线', logs: '喂养睡眠', vaccines: '疫苗', milestones: '里程碑' };

function switchView(name, opts = {}) {
  if (!VIEWS.includes(name)) return;
  currentView = name;
  VIEWS.forEach((v) => {
    const el = $('#view-' + v);
    if (el) el.hidden = v !== name;
  });
  $$('.nav-item').forEach((b) => {
    const on = b.dataset.view === name;
    b.classList.toggle('active', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  $$('.tab').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
  $$('.brand').forEach((b) => b.setAttribute('aria-label', `芽芽记 · ${viewTitle[name]}`));
  if (name === 'growth') requestAnimationFrame(drawGrowth);
  if (!opts.silent) {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
}
$$('.nav-item, .tab').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
$$('[data-view]').forEach((el) => {
  if (el.classList.contains('nav-item') || el.classList.contains('tab')) return;
  el.addEventListener('click', (e) => { e.preventDefault(); switchView(el.dataset.view); });
});
$$('[data-goto]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.goto)));

/* ============================================================
   LOGS
   ============================================================ */
const TYPES = {
  milk: { label: '母乳 / 配方奶', short: '奶', ico: '🍼', unit: 'ml', def: 180, max: 400, step: 10 },
  solid: { label: '辅食', short: '辅食', ico: '🥣', unit: 'g', def: 60, max: 300, step: 10 },
  sleep: { label: '睡眠', short: '睡眠', ico: '🌙', unit: '分钟', def: 90, max: 720, step: 5 },
  diaper: { label: '尿布', short: '尿布', ico: '🧷', unit: '次', def: 1, max: 10, step: 1 },
};

let logs = [
  { id: 1, type: 'milk', time: '05:40', amount: 190, note: '配方奶 · 6 勺' },
  { id: 2, type: 'milk', time: '09:10', amount: 170, note: '配方奶 · 喝得很香' },
  { id: 3, type: 'solid', time: '11:30', amount: 60, note: '南瓜米糊小半碗' },
  { id: 4, type: 'sleep', time: '13:00', amount: 85, note: '午睡 · 1 小时 25 分' },
  { id: 5, type: 'milk', time: '14:20', amount: 160, note: '母乳 · 亲喂' },
  { id: 6, type: 'diaper', time: '15:05', amount: 1, note: '湿尿布' },
  { id: 7, type: 'sleep', time: '16:30', amount: 45, note: '黄昏小盹' },
  { id: 8, type: 'milk', time: '18:40', amount: 130, note: '配方奶 · 剩 20 ml' },
  { id: 9, type: 'sleep', time: '06:45', amount: 615, note: '夜间长觉 · 10 小时 15 分' },
];
let logSeq = 10;
let logFilter = 'all';

const minsToText = (m) => {
  const h = Math.floor(m / 60), r = Math.round(m % 60);
  if (h && r) return `${h} 小时 ${r} 分`;
  if (h) return `${h} 小时`;
  return `${r} 分`;
};
const timeKey = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const sortedLogs = () => [...logs].sort((a, b) => timeKey(b.time) - timeKey(a.time) || b.id - a.id);

function logTotals() {
  const milk = logs.filter((l) => l.type === 'milk').reduce((s, l) => s + l.amount, 0);
  const feed = logs.filter((l) => l.type === 'milk' || l.type === 'solid').length;
  const sleepMin = logs.filter((l) => l.type === 'sleep').reduce((s, l) => s + l.amount, 0);
  const solid = logs.filter((l) => l.type === 'solid').length;
  const diaper = logs.filter((l) => l.type === 'diaper').length;
  return { milk, feed, sleepMin, solid, diaper };
}

function amountText(l) {
  if (l.type === 'sleep') return minsToText(l.amount);
  if (l.type === 'diaper') return `${l.amount} 次`;
  return `${l.amount} ${TYPES[l.type].unit}`;
}

function renderLogs() {
  const list = $('#logList');
  const rows = sortedLogs().filter((l) => {
    if (logFilter === 'milk') return l.type === 'milk' || l.type === 'solid';
    if (logFilter === 'sleep') return l.type === 'sleep';
    return true;
  });
  if (!rows.length) {
    list.innerHTML = `<li class="log-empty"><span>🌱</span>这个分类还没有记录，去左边记一笔吧</li>`;
  } else {
    list.innerHTML = rows.map((l) => {
      const t = TYPES[l.type];
      return `<li class="log-row" data-id="${l.id}">
        <span class="log-time">${l.time}</span>
        <span class="log-ico ${l.type}" aria-hidden="true">${t.ico}</span>
        <div class="log-main"><b>${t.label}</b><small>${l.note || '—'}</small></div>
        <span class="log-amount ${l.type}">${amountText(l)}</span>
      </li>`;
    }).join('');
  }
  const tot = logTotals();
  $('#logMilkTotal').innerHTML = `${tot.milk}<small>ml</small>`;
  $('#logFeedCount').innerHTML = `${tot.feed}<small>次</small>`;
  $('#logSleepTotal').innerHTML = `${(tot.sleepMin / 60).toFixed(1)}<small>h</small>`;
  $('#logSolidCount').innerHTML = `${tot.solid}<small>顿</small>`;
  $('#logDiaperCount').innerHTML = `${tot.diaper}<small>次</small>`;
  const sub = $('#logListSub');
  if (sub) sub.textContent = `共 ${logs.length} 条记录 · 按时间倒序`;
}

function syncOverview() {
  const tot = logTotals();
  const milkTarget = 700;
  const milkPct = Math.round((tot.milk / milkTarget) * 100);
  $('#ovMilk').textContent = String(tot.milk);
  $('#ovMilkBar').style.width = `${clamp(milkPct, 0, 100)}%`;
  $('#ovMilkFoot').innerHTML = `目标 ${milkTarget} ml · 已完成 ${milkPct}%`;
  const pill = $('#ovMilkPill');
  pill.textContent = milkPct >= 90 ? '达标' : milkPct >= 70 ? '加油' : '偏少';
  pill.classList.toggle('good', milkPct >= 90);

  const sleepH = tot.sleepMin / 60;
  const sleepTarget = 14;
  $('#ovSleep').textContent = sleepH.toFixed(1);
  $('#ovSleepBar').style.width = `${clamp(Math.round((sleepH / sleepTarget) * 100), 0, 100)}%`;
  const night = logs.filter((l) => l.type === 'sleep' && timeKey(l.time) < 8 * 60).reduce((s, l) => s + l.amount, 0);
  const naps = tot.sleepMin - night;
  $('#ovSleepFoot').textContent = `夜间 ${(night / 60).toFixed(1)} h · 日间小睡 ${(naps / 60).toFixed(1)} h`;
  $('#ovSleepPill').textContent = `${sleepH.toFixed(1)} h`;

  feedWeek[6] = tot.milk;
  renderBars();
}

/* type chips */
let curType = 'milk';
const amountInput = $('#logAmount');
const amountLabel = $('#amountLabel');
const amountUnit = $('#amountUnit');
const logNote = $('#logNote');

function setType(type) {
  curType = type;
  $$('#typeChips .chip').forEach((c) => {
    const on = c.dataset.type === type;
    c.classList.toggle('active', on);
    c.setAttribute('aria-checked', on ? 'true' : 'false');
  });
  const t = TYPES[type];
  amountLabel.textContent = type === 'sleep' ? '时长' : type === 'diaper' ? '次数' : type === 'solid' ? '份量' : '奶量';
  amountUnit.textContent = `(${t.unit})`;
  amountInput.value = String(t.def);
  amountInput.max = String(t.max);
  amountInput.step = String(t.step);
  amountInput.min = '1';
  logNote.placeholder = type === 'sleep' ? '例如：午睡，抱着哄了 5 分钟' : type === 'diaper' ? '例如：湿尿布 / 便便' : type === 'solid' ? '例如：南瓜米糊小半碗' : '例如：喝得很香，剩了 20 ml';
}
$$('#typeChips .chip').forEach((c) => c.addEventListener('click', () => setType(c.dataset.type)));

$('#logForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const err = $('#logError');
  const time = $('#logTime').value;
  const amount = Number(amountInput.value);
  err.hidden = true;
  if (!time) {
    err.textContent = '请选择记录时间';
    err.hidden = false;
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    err.textContent = '请填写一个大于 0 的数值';
    err.hidden = false;
    return;
  }
  const t = TYPES[curType];
  const note = logNote.value.trim() || t.label;
  logs.push({ id: logSeq++, type: curType, time, amount: Math.round(amount), note });
  logNote.value = '';
  renderLogs();
  syncOverview();
  $$('.lt-item').forEach((el) => el.classList.remove('flash'));
  void $('.lt-item').offsetWidth;
  $('.lt-item').classList.add('flash');
  toast(`已记录 · ${time} ${t.label} ${amountText({ type: curType, amount })}`);
});
$$('#logFilter button').forEach((b) => b.addEventListener('click', () => {
  logFilter = b.dataset.f;
  $$('#logFilter button').forEach((x) => x.classList.toggle('active', x === b));
  renderLogs();
}));
setType('milk');

/* ============================================================
   7-day feed bars
   ============================================================ */
let feedWeek = [620, 690, 710, 640, 680, 600, 650];
function renderBars() {
  const host = $('#feedBars');
  const max = Math.max(...feedWeek, 760) * 1.04;
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(TODAY.getTime() - i * DAY);
    days.push(i === 0 ? '今天' : `${d.getMonth() + 1}/${d.getDate()}`);
  }
  host.innerHTML = feedWeek.map((v, i) => `
    <div class="bcol${i === 6 ? ' today' : ''}" title="${days[i]} · ${v} ml">
      <span class="bval">${v}</span>
      <div class="btrack"><div class="bbar" data-h="${Math.round((v / max) * 100)}"></div></div>
      <span class="blabel">${days[i]}</span>
    </div>`).join('');
  const bars = $$('.bbar', host);
  requestAnimationFrame(() => bars.forEach((b) => { b.style.height = b.dataset.h + '%'; }));
  const avg = Math.round(feedWeek.reduce((s, v) => s + v, 0) / 7);
  const pill = $('#weekAvgPill');
  if (pill) pill.textContent = `日均 ${avg} ml`;
}

/* ============================================================
   GROWTH DATA
   ============================================================ */
const MONTHS = Array.from({ length: 13 }, (_, i) => i);
const GROWTH = {
  weight: {
    name: '体重', unit: 'kg', dec: 1,
    p3: [2.5, 3.4, 4.3, 5.0, 5.6, 6.0, 6.4, 6.7, 6.9, 7.1, 7.4, 7.6, 7.8],
    p50: [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6],
    p97: [4.4, 5.8, 7.1, 8.0, 8.7, 9.3, 9.8, 10.3, 10.7, 11.0, 11.4, 11.7, 12.0],
    baby: [3.4, 4.5, 5.6, 6.4, 7.0, 7.6, 8.1, 8.5, 8.9],
    pct: [50, 55, 60, 62, 61, 60, 61, 62, 62],
  },
  height: {
    name: '身高', unit: 'cm', dec: 1,
    p3: [46.1, 50.8, 54.4, 57.3, 59.7, 61.7, 63.3, 64.8, 66.2, 67.5, 68.7, 69.9, 71.0],
    p50: [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 69.2, 70.6, 72.0, 73.3, 74.5, 75.7],
    p97: [53.7, 58.6, 62.4, 65.5, 68.0, 70.1, 71.9, 73.5, 75.0, 76.5, 77.9, 79.2, 80.5],
    baby: [50.0, 54.6, 58.4, 61.5, 64.0, 66.2, 68.0, 69.9, 71.5],
    pct: [48, 52, 57, 60, 61, 62, 60, 59, 58],
  },
  head: {
    name: '头围', unit: 'cm', dec: 1,
    p3: [32.1, 35.1, 36.9, 38.3, 39.4, 40.3, 41.0, 41.7, 42.2, 42.6, 43.0, 43.4, 43.6],
    p50: [34.5, 37.3, 39.1, 40.5, 41.6, 42.6, 43.3, 44.0, 44.5, 45.0, 45.4, 45.8, 46.1],
    p97: [36.9, 39.5, 41.3, 42.7, 43.8, 44.8, 45.6, 46.3, 46.8, 47.3, 47.8, 48.2, 48.6],
    baby: [34.5, 37.2, 39.1, 40.5, 41.5, 42.4, 43.2, 43.9, 44.5],
    pct: [50, 54, 58, 60, 61, 61, 62, 62, 61],
  },
};
let metric = 'weight';
const measurementDate = (m) => new Date(BIRTH.getTime() + m * 30.4375 * DAY);
const metricDateLabel = (m) => (m === 8 ? fmtDot(new Date(TODAY.getTime() - 4 * DAY)) : fmtDot(measurementDate(m)));

/* ---------- growth chart ---------- */
const G = { w: 720, h: 380, l: 50, r: 30, t: 26, b: 44 };

function bandPath(xs, top, bottom) {
  const fwd = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${top[i].toFixed(1)}`).join(' ');
  const back = xs.map((x, i) => `L${x.toFixed(1)},${bottom[i].toFixed(1)}`).reverse().join(' ');
  return `${fwd} ${back} Z`;
}

function drawGrowth() {
  const cfg = GROWTH[metric];
  const svg = $('#growthSvg');
  const xs = MONTHS.map((m) => G.l + (m / 12) * (G.w - G.l - G.r));
  const all = [...cfg.p3, ...cfg.p97];
  const yMin = Math.floor((Math.min(...all) - (cfg.unit === 'kg' ? 0.4 : 1.4)) * 2) / 2;
  const yMax = Math.ceil((Math.max(...all) + (cfg.unit === 'kg' ? 0.4 : 1.4)) * 2) / 2;
  const ys = (v) => G.t + ((yMax - v) / (yMax - yMin)) * (G.h - G.t - G.b);

  const p15 = cfg.p50.map((v, i) => v - 0.45 * (v - cfg.p3[i]));
  const p85 = cfg.p50.map((v, i) => v + 0.45 * (cfg.p97[i] - v));

  let grid = '';
  const steps = 5;
  for (let i = 0; i <= steps; i++) {
    const v = yMin + ((yMax - yMin) / steps) * i;
    const y = ys(v);
    grid += `<line x1="${G.l}" y1="${y.toFixed(1)}" x2="${G.w - G.r}" y2="${y.toFixed(1)}" class="${i === 0 ? 'major' : ''}"/>`;
    grid += `<text x="${G.l - 10}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="g-axis">${v.toFixed(cfg.dec)}</text>`;
  }
  for (let m = 0; m <= 12; m += 2) {
    const x = xs[m];
    grid += `<line x1="${x.toFixed(1)}" y1="${G.t}" x2="${x.toFixed(1)}" y2="${G.h - G.b}"/>`;
    grid += `<text x="${x.toFixed(1)}" y="${G.h - G.b + 20}" text-anchor="middle" class="g-axis">${m}月</text>`;
  }
  const babyX = cfg.baby.map((_, m) => xs[m]);
  const babyY = cfg.baby.map(ys);
  const area = `${babyX.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${babyY[i].toFixed(1)}`).join(' ')} L${babyX[babyX.length - 1].toFixed(1)},${G.h - G.b} L${babyX[0].toFixed(1)},${G.h - G.b} Z`;
  const line = babyX.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${babyY[i].toFixed(1)}`).join(' ');

  let dots = '';
  cfg.baby.forEach((v, m) => {
    const x = babyX[m], y = babyY[m];
    const label = `${fmtDot(measurementDate(m))} · ${v.toFixed(cfg.dec)} ${cfg.unit}`;
    dots += `<circle class="g-dot-hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" data-m="${m}" data-v="${v}" data-pct="${cfg.pct[m]}" data-date="${measurementDate(m).getTime()}" tabindex="0" role="button" aria-label="${label}，第 ${cfg.pct[m]} 百分位"></circle>`;
    dots += `<circle class="g-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" data-m="${m}"/>`;
  });
  const last = babyX.length - 1;

  svg.innerHTML = `
    <defs>
      <linearGradient id="babyFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7ec4aa" stop-opacity=".34"/>
        <stop offset="1" stop-color="#7ec4aa" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g class="g-grid">${grid}</g>
    <path class="g-band" d="${bandPath(xs, cfg.p3.map(ys), cfg.p97.map(ys))}"/>
    <path class="g-band2" d="${bandPath(xs, p15.map(ys), p85.map(ys))}"/>
    <path class="g-mid" d="${cfg.p50.map((v, i) => `${i ? 'L' : 'M'}${xs[i].toFixed(1)},${ys(v).toFixed(1)}`).join(' ')}"/>
    <path class="g-baby-area" d="${area}"/>
    <path class="g-baby" d="${line}"/>
    <text x="${(babyX[last] + 9).toFixed(1)}" y="${(babyY[last] - 10).toFixed(1)}" class="g-endlabel">${cfg.baby[last].toFixed(cfg.dec)}</text>
    <g id="gDots">${dots}</g>`;

  $('#growthTitle').textContent = `${cfg.name}曲线 · ${cfg.unit}`;
  const tip = $('#chartTip');
  tip.hidden = true;

  const showTip = (m, v, pct, dateMs) => {
    const x = babyX[m], y = babyY[m];
    tip.hidden = false;
    tip.style.left = `${(x / G.w) * 100}%`;
    tip.style.top = `${(y / G.h) * 100}%`;
    $('#tipVal').textContent = `${v.toFixed(cfg.dec)} ${cfg.unit}`;
    $('#tipDate').textContent = fmtDot(new Date(dateMs));
    $('#tipPct').textContent = `第 ${pct} 百分位 · ${m} 月龄`;
    $$('.g-dot', svg).forEach((d) => d.classList.toggle('active', Number(d.dataset.m) === m));
  };

  $$('#gDots .g-dot-hit').forEach((hit) => {
    const fire = () => showTip(Number(hit.dataset.m), Number(hit.dataset.v), Number(hit.dataset.pct), Number(hit.dataset.date));
    hit.addEventListener('pointerenter', fire);
    hit.addEventListener('focus', fire);
    hit.addEventListener('click', fire);
  });

  const facts = $('#growthFacts');
  const latest = cfg.baby[cfg.baby.length - 1];
  const prev = cfg.baby[cfg.baby.length - 2];
  const diff = latest - prev;
  facts.innerHTML = `
    <div><span>出生${cfg.name}</span><b>${cfg.baby[0].toFixed(cfg.dec)} <small>${cfg.unit}</small></b></div>
    <div><span>最新${cfg.name}</span><b>${latest.toFixed(cfg.dec)} <small>${cfg.unit}</small></b></div>
    <div><span>较上月</span><b>${diff >= 0 ? '+' : ''}${diff.toFixed(cfg.dec)} <small>${cfg.unit}</small></b></div>
    <div><span>最新百分位</span><b>P${cfg.pct[cfg.pct.length - 1]} <small>WHO</small></b></div>`;

  const tipText = {
    weight: '连续两个月体重增速放缓不必焦虑，只要百分位曲线没有大幅下滑，就属于正常生长节奏。',
    height: '身高受遗传影响大，短期测量误差也大。建议固定时间、同一量板测量，看长期趋势而非单次数字。',
    head: '头围反映大脑发育，前 12 个月增长最快。若短期增长过快或停滞，及时咨询儿保医生。',
  };
  $('#growthTipText').textContent = tipText[metric];

  $$('#growthSeg button').forEach((b) => b.classList.toggle('active', b.dataset.metric === metric));
  renderMeasureTable();
}

function renderMeasureTable() {
  const rows = [];
  for (let m = 8; m >= 3; m--) {
    const date = m === 8 ? new Date(TODAY.getTime() - 4 * DAY) : measurementDate(m);
    rows.push(`<tr>
      <td>${fmtDot(date)}</td>
      <td>${m} 月</td>
      <td class="num">${GROWTH.weight.baby[m].toFixed(1)} kg</td>
      <td class="num">${GROWTH.height.baby[m].toFixed(1)} cm</td>
      <td class="num">${GROWTH.head.baby[m].toFixed(1)} cm</td>
      <td><span class="pct-chip">P${GROWTH.weight.pct[m]}</span></td>
    </tr>`);
  }
  $('#measureRows').innerHTML = rows.join('');
}
$$('#growthSeg button').forEach((b) => b.addEventListener('click', () => {
  metric = b.dataset.metric;
  drawGrowth();
}));

/* ---------- overview growth sparkline ---------- */
(function peek() {
  const w = 300, h = 96, pad = 8;
  const vals = GROWTH.weight.baby;
  const min = Math.min(...vals) - 0.3, max = Math.max(...vals) + 0.3;
  const pts = vals.map((v, i) => {
    const x = pad + (i / (vals.length - 1)) * (w - pad * 2);
    const y = pad + ((max - v) / (max - min)) * (h - pad * 2);
    return [x, y];
  });
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${h} L${pts[0][0].toFixed(1)},${h} Z`;
  const dots = pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === pts.length - 1 ? 3.6 : 2}" fill="${i === pts.length - 1 ? '#2f7d6c' : '#fff'}" stroke="#2f7d6c" stroke-width="1.6"/>`).join('');
  $('#peekChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="peekFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7ec4aa" stop-opacity=".28"/><stop offset="1" stop-color="#7ec4aa" stop-opacity="0"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#peekFade)"/>
    <path d="${line}" fill="none" stroke="#2f7d6c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    ${dots}
  </svg>`;
})();

/* ============================================================
   VACCINES
   ============================================================ */
const VAX = [
  { id: 'bcg', name: '卡介苗', dose: '第 1 剂', ageM: 0, done: true, site: '出生医院产科', tag: '免费' },
  { id: 'hepb1', name: '乙肝疫苗', dose: '第 1 剂', ageM: 0, done: true, site: '出生医院产科', tag: '免费' },
  { id: 'hepb2', name: '乙肝疫苗', dose: '第 2 剂', ageM: 1, done: true, site: '社区卫生服务中心', tag: '免费' },
  { id: 'polio1', name: '脊灰灭活疫苗', dose: '第 1 剂', ageM: 2, done: true, site: '社区卫生服务中心', tag: '免费' },
  { id: 'polio2', name: '脊灰疫苗', dose: '第 2 剂', ageM: 3, done: true, site: '社区卫生服务中心', tag: '免费' },
  { id: 'penta1', name: '百白破疫苗', dose: '第 1 剂', ageM: 3, done: true, site: '社区卫生服务中心', tag: '免费' },
  { id: 'penta2', name: '百白破疫苗', dose: '第 2 剂', ageM: 4, done: false, site: '社区卫生服务中心', tag: '免费', overdue: true },
  { id: 'mmr1', name: '麻腮风疫苗', dose: '第 1 剂', ageM: 8, date: '2026-12-20', done: false, site: '社区卫生服务中心 · 预防接种门诊', tag: '免费', next: true },
  { id: 'hepa', name: '甲肝疫苗', dose: '第 1 剂', ageM: 18, done: false, site: '社区卫生服务中心', tag: '免费' },
  { id: 'varicella', name: '水痘疫苗', dose: '第 1 剂', ageM: 12, done: false, site: '社区卫生服务中心', tag: '自费' },
  { id: 'pcv', name: '13 价肺炎疫苗', dose: '加强针', ageM: 12, done: false, site: '社区卫生服务中心', tag: '自费' },
  { id: 'influenza', name: '流感疫苗', dose: '年度接种', ageM: 6, date: '2026-12-28', done: false, site: '社区卫生服务中心', tag: '自费' },
];

const vaxDate = (v) => (v.date ? new Date(v.date) : addMonths(BIRTH, v.ageM));
let vaxState = VAX.map((v) => ({ ...v }));

function vaxStatus(v) {
  if (v.done) return 'done';
  if (v.next) return 'next';
  return v.overdue ? 'overdue' : 'plan';
}

function renderVaccines() {
  const list = $('#vaxTimeline');
  const order = { next: 0, overdue: 1, plan: 2, done: 3 };
  const rows = [...vaxState].sort((a, b) => {
    const sa = vaxStatus(a), sb = vaxStatus(b);
    if (sa === 'done' && sb === 'done') return a.ageM - b.ageM || a.name.localeCompare(b.name);
    if (sa === 'done' || sb === 'done') return sa === 'done' ? 1 : -1;
    return order[sa] - order[sb] || a.ageM - b.ageM;
  });
  list.innerHTML = rows.map((v) => {
    const st = vaxStatus(v);
    const d = vaxDate(v);
    const rawDays = Math.round((d - TODAY) / DAY);
    const dateTxt = st === 'done' ? `已接种 · ${fmtDot(d)}`
      : rawDays < 0 ? `${fmtDot(d)} · 已逾期 ${-rawDays} 天，尽快补种`
      : st === 'next' ? `${fmtDot(d)} · 还有 ${rawDays} 天`
      : fmtDot(d);
    const badge = st === 'done' ? '<span class="vax-badge done">已完成</span>'
      : st === 'next' ? '<span class="vax-badge next">下一针</span>'
      : st === 'overdue' ? '<span class="vax-badge next">待补种</span>'
      : '<span class="vax-badge plan">待安排</span>';
    const nodeIcon = st === 'done' ? '✓' : st === 'next' ? '•' : '';
    return `<li class="vax-item ${st}">
      <div class="vax-node"><span>${nodeIcon}</span></div>
      <div class="vax-body">
        <div class="vax-head"><b>${v.name} · ${v.dose}</b>${badge}</div>
        <div class="vax-meta"><span>📅 ${dateTxt}</span><span>📍 ${v.site}</span><span>${v.tag}</span></div>
        <button class="vax-toggle ${v.done ? 'checked' : ''}" data-id="${v.id}" aria-pressed="${v.done}">${v.done ? '✓ 已接种' : '标记已接种'}</button>
      </div>
    </li>`;
  }).join('');

  $$('.vax-toggle', list).forEach((b) => b.addEventListener('click', () => {
    const v = vaxState.find((x) => x.id === b.dataset.id);
    if (!v) return;
    if (v.done) {
      v.done = false;
      if (!vaxState.some((x) => x.next && !x.done)) v.next = true;
      toast(`已撤销「${v.name}」的接种记录`);
    } else {
      v.done = true;
      const wasNext = v.next;
      v.next = false;
      if (wasNext) {
        const upcoming = vaxState.filter((x) => !x.done).sort((a, b) => a.ageM - b.ageM);
        if (upcoming.length) upcoming[0].next = true;
        toast(`太棒了！「${v.name}」已标记为已接种`);
      } else {
        toast(`「${v.name}」已标记为已接种`);
      }
    }
    renderVaccines();
    renderNextVax();
  }));

  const done = vaxState.filter((v) => v.done).length;
  const total = vaxState.length;
  const pct = Math.round((done / total) * 100);
  $('#vaxDoneCount').textContent = String(done);
  $('#vaxTotalCount').textContent = String(total);
  $('#vaxProgressBar').style.width = `${pct}%`;
  $('#vaxProgressTxt').textContent = `${pct}%`;
}

function renderNextVax() {
  const upcoming = vaxState.filter((v) => !v.done).sort((a, b) => a.ageM - b.ageM);
  const next = upcoming.find((v) => v.next) || upcoming[0];
  if (!next) {
    $('#nextVaxName').textContent = '全部接种完成';
    $('#nextVaxSub').textContent = '按时接种，一针都没落下';
    $('#nextVaxDate').textContent = '保持关注年度流感疫苗';
    $('#nextVaxSite').textContent = '—';
    $('#nextVaxDays').textContent = '✓';
    $('#nextVaxState').textContent = '已完成';
    $('#nextVaxState').className = 'pill mint';
    $('#vaxRing').setAttribute('stroke-dashoffset', '0');
    return;
  }
  const d = vaxDate(next);
  const rawDays = Math.round((d - TODAY) / DAY);
  const days = Math.max(0, rawDays);
  const late = rawDays < 0;
  $('#nextVaxName').textContent = `${next.name} · ${next.dose}`;
  $('#nextVaxSub').textContent = late ? '这一针已经逾期，尽快联系接种门诊补种'
    : days === 0 ? '就是今天，记得带上接种证'
    : days <= 14 ? '快到了，记得提前预约' : '按国家免疫规划自动排期';
  $('#nextVaxDate').textContent = fmtCN(d);
  $('#nextVaxSite').textContent = next.site;
  $('#nextVaxDays').textContent = late ? String(-rawDays) : String(days);
  $('#nextVaxUnit').textContent = late ? '天逾期' : '天';
  const state = $('#nextVaxState');
  state.textContent = late ? `已逾期 ${-rawDays} 天` : days === 0 ? '就是今天' : `还有 ${days} 天`;
  state.className = 'pill ' + (late || days <= 14 ? 'sand' : 'mint');
  // ring: full circle 314; more urgent => fuller ring
  const progress = late ? 1 : clamp(1 - days / 60, 0.08, 1);
  $('#vaxRing').setAttribute('stroke-dashoffset', String(Math.round(314 * (1 - progress))));
  $('#nextVaxCard').dataset.days = String(days);
}

/* overview quick mark button */
$('#markNextBtn').addEventListener('click', () => {
  const upcoming = vaxState.filter((v) => !v.done).sort((a, b) => a.ageM - b.ageM);
  const next = upcoming.find((v) => v.next) || upcoming[0];
  if (!next) { toast('所有疫苗都已完成接种'); return; }
  next.done = true;
  next.next = false;
  const after = vaxState.filter((v) => !v.done).sort((a, b) => a.ageM - b.ageM);
  if (after.length) after[0].next = true;
  renderVaccines();
  renderNextVax();
  toast(`已标记「${next.name}」接种完成，下一针已自动排期`);
});
$('#vaxRemindBtn').addEventListener('click', () => toast('提醒已设置 · 接种前 3 天会通知你'));

/* ============================================================
   INIT
   ============================================================ */
renderLogs();
syncOverview();
renderBars();
renderVaccines();
renderNextVax();
drawGrowth();

/* notification bell */
$('#bellBtn').addEventListener('click', () => {
  toast('今日提醒 · 18:40 的奶已记录，晚上记得补充维生素 D');
});

/* keyboard shortcuts for views: 1-5 */
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input,textarea,select')) return;
  const i = Number(e.key);
  if (i >= 1 && i <= 5) switchView(VIEWS[i - 1]);
});

/* redraw growth chart on resize if visible */
let rzTimer;
window.addEventListener('resize', () => {
  clearTimeout(rzTimer);
  rzTimer = setTimeout(() => { if (currentView === 'growth') drawGrowth(); }, 160);
});
