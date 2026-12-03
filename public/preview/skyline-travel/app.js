const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}
function animateNum(el, end, suffix = '') {
  if (reduce) { el.textContent = end + suffix; return; }
  const start = performance.now(), dur = 900;
  const step = t => {
    const p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e).toLocaleString('zh-CN') + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function clock() {
  $('#nowTime').textContent = new Date().toLocaleString('zh-CN', { hour12: false }) + ' · 数据模拟中';
}
clock(); setInterval(clock, 1000);

const kpiData = [
  { label: '今日执飞航班', value: 1286, c: 'var(--cyan)', note: '<em>↑ 5.2%</em> 较昨日' },
  { label: '平均准点率', value: 89.4, c: 'var(--green)', note: '<em>↑ 2.4%</em> 近 7 日最佳' },
  { label: '延误航班', value: 47, c: 'var(--amber)', note: '其中 6 班延误 > 60 分' },
  { label: '在途旅客', value: 182400, c: 'var(--blue)', note: '峰值预计 16:30' },
];
$('#kpis').innerHTML = kpiData.map(k => `<div class="kpi"><label>${k.label}</label><b data-v="${k.value}" style="--c:${k.c}">0</b><small>${k.note}</small></div>`).join('');
function renderKpis(animate = true) {
  $$('.kpi b').forEach((el, i) => {
    const base = kpiData[i].value, v = animate ? base : base;
    animateNum(el, v, i === 1 ? '%' : i === 3 ? '' : '');
  });
}
renderKpis();

// SVG 航线图
const airports = [
  { id: 'PEK', name: '北京', x: 610, y: 120, hub: true },
  { id: 'SHA', name: '上海', x: 700, y: 210, hub: true },
  { id: 'CAN', name: '广州', x: 520, y: 320, hub: true },
  { id: 'CTU', name: '成都', x: 300, y: 230, hub: false },
  { id: 'XIY', name: '西安', x: 430, y: 170, hub: false },
  { id: 'HGH', name: '杭州', x: 660, y: 245, hub: false },
  { id: 'SYX', name: '三亚', x: 420, y: 360, hub: false },
  { id: 'URC', name: '乌鲁木齐', x: 120, y: 130, hub: false },
];
const routes = [
  { from: 'PEK', to: 'CAN', no: 'CA1301', st: 'normal', p: 62 },
  { from: 'SHA', to: 'CTU', no: 'MU5402', st: 'normal', p: 38 },
  { from: 'PEK', to: 'URC', no: 'CA1289', st: 'delay', p: 75 },
  { from: 'CAN', to: 'HGH', no: 'CZ3810', st: 'normal', p: 21 },
  { from: 'XIY', to: 'SYX', no: 'HU7288', st: 'delay', p: 55 },
  { from: 'CTU', to: 'SHA', no: 'MU5411', st: 'normal', p: 44 },
];
$('#airports').innerHTML = airports.map(a => `
  <g class="airport ${a.hub ? 'hub' : ''}" data-id="${a.id}" transform="translate(${a.x},${a.y})">
    <circle r="${a.hub ? 8 : 6}"/><circle r="18" fill="url(#glow)" opacity=".35"/>
    <text y="-14">${a.name} ${a.id}</text>
  </g>`).join('');
$('#routes').innerHTML = routes.map((r, i) => {
  const a = airports.find(x => x.id === r.from), b = airports.find(x => x.id === r.to);
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 45;
  return `<path id="r${i}" class="route ${r.st}" d="M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}" data-i="${i}"/>
    <circle class="route-dot" r="4" fill="${r.st === 'delay' ? '#f0b35c' : '#4fd1c5'}" style="color:${r.st === 'delay' ? '#f0b35c' : '#4fd1c5'}">
      <animateMotion dur="${8 + i * 2}s" repeatCount="indefinite" begin="-${(8 + i * 2) * r.p / 100}s"><mpath href="#r${i}"/></animateMotion>
    </circle>`;
}).join('');
$('#routes').addEventListener('click', e => {
  const p = e.target.closest('.route'); if (!p) return;
  const r = routes[+p.dataset.i];
  $('#routeInfo').innerHTML = `<b>${r.no}</b> · ${airports.find(a => a.id === r.from).name} → ${airports.find(a => a.id === r.to).name} · 状态：${r.st === 'normal' ? '准点' : '延误 35 分钟'} · 飞行进度 ${r.p}% · 高度 ${9200 + r.p * 8} 米`;
});
$('#airports').addEventListener('click', e => {
  const g = e.target.closest('.airport'); if (!g) return;
  const a = airports.find(x => x.id === g.dataset.id);
  $('#routeInfo').innerHTML = `<b>${a.name} ${a.id}</b> · ${a.hub ? '枢纽机场' : '干线机场'} · 今日进出港 ${(a.hub ? 186 : 64) + Math.floor(Math.random() * 20)} 架次`;
});

// 准点率趋势图
const trend = [82, 84, 83, 87, 86, 88, 89.4];
const pts = trend.map((v, i) => `${20 + i * 60},${155 - (v - 78) / 14 * 130}`);
$('#chartLine').setAttribute('d', 'M' + pts.join(' L'));
$('#chartArea').setAttribute('d', 'M' + pts.join(' L') + ` L${20 + 6 * 60},170 L20,170 Z`);
$('#chartGrid').innerHTML = [30, 70, 110, 150].map(y => `<line x1="0" y1="${y}" x2="400" y2="${y}" stroke="#1e3d55" stroke-width="1" stroke-dasharray="4 5"/>`).join('');
$('#chartDots').innerHTML = pts.map((p, i) => {
  const [x, y] = p.split(',');
  return `<circle cx="${x}" cy="${y}" r="4" fill="#0f2333" stroke="#4fd1c5" stroke-width="2"><title>${trend[i]}%</title></circle>`;
}).join('');

// 航班动态
const flights = [
  { no: 'CA1301', from: '北京 PEK', to: '广州 CAN', plan: '08:30', real: '08:30', st: 'ok', gate: 'A12', note: '已起飞 · 巡航高度 10400 米' },
  { no: 'MU5402', from: '上海 SHA', to: '成都 CTU', plan: '09:15', real: '09:20', st: 'ok', gate: 'B07', note: '登机完成 · 预计准点到达' },
  { no: 'CA1289', from: '北京 PEK', to: '乌鲁木齐 URC', plan: '10:00', real: '10:35', st: 'delay', gate: 'A21', note: '流量控制 · 延误 35 分钟' },
  { no: 'CZ3810', from: '广州 CAN', to: '杭州 HGH', plan: '10:40', real: '10:40', st: 'board', gate: 'C03', note: '正在登机 · 已登机 78%' },
  { no: 'HU7288', from: '西安 XIY', to: '三亚 SYX', plan: '11:20', real: '11:55', st: 'delay', gate: 'D11', note: '目的地雷雨 · 延误 35 分钟' },
  { no: 'MU5411', from: '成都 CTU', to: '上海 SHA', plan: '12:05', real: '12:05', st: 'ok', gate: 'B18', note: '计划起飞' },
  { no: 'CA1832', from: '北京 PEK', to: '上海 SHA', plan: '13:30', real: '—', st: 'cancel', gate: '—', note: '航班取消 · 已安排签转' },
  { no: 'CZ6740', from: '广州 CAN', to: '北京 PEK', plan: '14:10', real: '14:10', st: 'board', gate: 'A08', note: '开始登机' },
];
const labels = { all: '全部', ok: '准点', delay: '延误', board: '登机中', cancel: '取消' };
let activeFilter = 'all';
$('#flightTabs').innerHTML = Object.entries(labels).map(([k, v]) => `<button class="${k === 'all' ? 'active' : ''}" data-f="${k}">${v}</button>`).join('');
function renderFlights() {
  $('#flightBody').innerHTML = flights.map((f, i) => `
    <tr data-i="${i}" class="${activeFilter !== 'all' && f.st !== activeFilter ? 'hide' : ''}">
      <td class="flight-code">${f.no}</td><td>${f.from} → ${f.to}</td><td>${f.plan}</td><td>${f.real}</td>
      <td><span class="status ${f.st}">${labels[f.st]}</span></td><td>${f.gate}</td>
    </tr>`).join('');
  $$('#flightBody tr').forEach(tr => { if (tr.classList.contains('hide')) tr.style.display = 'none'; else tr.style.display = ''; });
}
renderFlights();
$('#flightTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  activeFilter = b.dataset.f;
  $$('#flightTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderFlights(); $('#flightDetail').classList.remove('show');
});
$('#flightBody').addEventListener('click', e => {
  const tr = e.target.closest('tr'); if (!tr) return;
  const f = flights[+tr.dataset.i];
  $('#flightDetail').innerHTML = `<b>${f.no}</b> · ${f.from} → ${f.to}<div>计划 ${f.plan} / 实际 ${f.real} · 登机口 ${f.gate}</div><div>${f.note}</div>`;
  $('#flightDetail').classList.add('show');
});
$('#mFlights').textContent = '1,286';
$('#mDelay').textContent = '18 分';
$('#mCancel').textContent = '3';

// 值机进度
const checkins = [
  { no: 'CZ3810', route: '广州 → 杭州', pct: 78 },
  { no: 'CA1289', route: '北京 → 乌鲁木齐', pct: 54 },
  { no: 'MU5402', route: '上海 → 成都', pct: 92 },
  { no: 'CZ6740', route: '广州 → 北京', pct: 31 },
];
function renderCheckins() {
  $('#checkinList').innerHTML = checkins.map((c, i) => `
    <div class="checkin-row"><div class="checkin-top"><span>${c.no} · ${c.route}</span><b>${c.pct}%</b></div><div class="bar"><div class="${c.pct < 50 ? 'warn' : ''}" style="width:${c.pct}%"></div></div></div>`).join('');
  const avg = Math.round(checkins.reduce((s, c) => s + c.pct, 0) / checkins.length);
  $('#checkinPill').textContent = `总体 ${avg}%`;
}
renderCheckins();

// 天气
const weathers = [
  { city: '北京 PEK', icon: '☀️', temp: '18℃', note: '能见度 10km' },
  { city: '上海 SHA', icon: '⛅', temp: '21℃', note: '东风 3 级' },
  { city: '广州 CAN', icon: '🌦️', temp: '26℃', note: '阵雨 · 注意延误' },
  { city: '成都 CTU', icon: '🌤️', temp: '19℃', note: '能见度 8km' },
  { city: '西安 XIY', icon: '🌧️', temp: '15℃', note: '小雨 ·  beware' },
  { city: '三亚 SYX', icon: '⛈️', temp: '28℃', note: '雷雨预警' },
];
$('#weatherList').innerHTML = weathers.map(w => `
  <div class="weather"><span class="wi">${w.icon}</span><div><b>${w.city}</b><small>${w.note}</small></div><span class="wt">${w.temp}</span></div>`).join('');

// 10 秒模拟刷新
setInterval(() => {
  checkins.forEach(c => { c.pct = Math.min(100, c.pct + Math.floor(Math.random() * 4)); });
  renderCheckins();
  kpiData[0].value += Math.floor(Math.random() * 3);
  kpiData[3].value += Math.floor(Math.random() * 80);
  $$('.kpi b').forEach((el, i) => animateNum(el, kpiData[i].value, i === 1 ? '%' : ''));
}, 10000);

$('#refreshBtn').addEventListener('click', () => {
  renderKpis(); renderCheckins();
  toast('数据已刷新 · 最新运行态势');
});
$('#alertBtn').addEventListener('click', () => toast('3 条告警：2 条延误预警 · 1 条雷雨预警'));
$('#hamburger').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$$('.side-nav a').forEach(a => a.addEventListener('click', () => {
  $$('.side-nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active'); $('#sidebar').classList.remove('open');
}));
