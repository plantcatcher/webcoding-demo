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
  const start = performance.now(), dur = 850;
  const step = t => {
    const p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function clock() { $('#nowTime').textContent = new Date().toLocaleString('zh-CN', { hour12: false }) + ' · 模拟数据'; }
clock(); setInterval(clock, 1000);

const kpis = [
  { label: '在线充电桩', value: 486, c: 'var(--cyan)', unit: ' 台', note: '覆盖率 98.2%' },
  { label: '今日充电量', value: 12840, c: 'var(--green)', unit: ' kWh', note: '↑ 8.4% 较昨日' },
  { label: '当前负载率', value: 68, c: 'var(--amber)', unit: '%', note: '晚高峰预计 82%' },
  { label: '今日订单', value: 1246, c: 'var(--blue)', unit: ' 单', note: '平均时长 42 分钟' },
];
$('#kpis').innerHTML = kpis.map(k => `<div class="kpi"><label>${k.label}</label><b style="--c:${k.c}">0</b><small>${k.note}</small></div>`).join('');
$$('.kpi b').forEach((el, i) => animateNum(el, kpis[i].value, kpis[i].unit));

const stations = [
  { id: 'S01', name: '城西银泰站', x: 110, y: 90, total: 24, busy: 18 },
  { id: 'S02', name: '滨江星光站', x: 320, y: 70, total: 32, busy: 12 },
  { id: 'S03', name: '钱江新城站', x: 560, y: 110, total: 40, busy: 31 },
  { id: 'S04', name: '运河广场站', x: 180, y: 260, total: 20, busy: 8 },
  { id: 'S05', name: '未来科技城站', x: 470, y: 265, total: 36, busy: 15 },
  { id: 'S06', name: '萧山机场站', x: 640, y: 270, total: 28, busy: 22 },
];
$('#stationPins').innerHTML = stations.map((s, i) => `
  <g class="pin ${s.busy / s.total > .7 ? 'busy' : ''}" data-i="${i}" transform="translate(${s.x},${s.y})">
    <circle class="pin-pulse" r="12"/><circle r="11"/><text y="4">⚡</text>
  </g>`).join('');
$('#stationPins').addEventListener('click', e => {
  const p = e.target.closest('.pin'); if (!p) return;
  const s = stations[+p.dataset.i], free = s.total - s.busy;
  $('#stationInfo').innerHTML = `<b>${s.name}</b> · ${s.id} · 共 ${s.total} 桩 · 使用中 ${s.busy} · 空闲 ${free} · 利用率 ${Math.round(s.busy / s.total * 100)}%`;
  toast(`${s.name} · 空闲 ${free} 个充电桩`);
});

const posts = [
  { id: 'A-01', type: '快充', kw: 120, busy: true, pct: 68 },
  { id: 'A-02', type: '快充', kw: 120, busy: false, pct: 0 },
  { id: 'A-03', type: '慢充', kw: 7, busy: true, pct: 42 },
  { id: 'B-01', type: '快充', kw: 60, busy: true, pct: 91 },
  { id: 'B-02', type: '慢充', kw: 7, busy: false, pct: 0 },
  { id: 'B-03', type: '快充', kw: 120, busy: false, pct: 0 },
  { id: 'C-01', type: '慢充', kw: 7, busy: true, pct: 25 },
  { id: 'C-02', type: '快充', kw: 60, busy: false, pct: 0 },
  { id: 'C-03', type: '慢充', kw: 7, busy: true, pct: 77 },
];
const labels = { all: '全部', fast: '快充', slow: '慢充', free: '空闲' };
let activePost = 'all';
$('#postTabs').innerHTML = Object.entries(labels).map(([k, v]) => `<button class="${k === 'all' ? 'active' : ''}" data-f="${k}">${v}</button>`).join('');
function renderPosts() {
  $('#postGrid').innerHTML = posts.map((p, i) => {
    const hide = activePost === 'fast' ? p.type !== '快充' : activePost === 'slow' ? p.type !== '慢充' : activePost === 'free' ? p.busy : false;
    return `<div class="post ${p.busy ? 'busy' : ''}" data-i="${i}" style="${hide ? 'display:none' : ''}">
      <div class="post-top"><span>${p.id}</span><span>${p.kw}kW</span></div><b>${p.type}桩</b>
      <span class="status">${p.busy ? '充电中 ' + p.pct + '%' : '空闲可用'}</span></div>`;
  }).join('');
  const fast = posts.filter(p => p.busy && p.type === '快充').length;
  const slow = posts.filter(p => p.busy && p.type === '慢充').length;
  $('#fastCount').textContent = fast; $('#slowCount').textContent = slow;
  $('#freeCount').textContent = posts.filter(p => !p.busy).length;
  const pct = Math.round((fast + slow) / posts.length * 100);
  $('#gaugeText').textContent = pct + '%';
  $('#gaugeArc').style.strokeDashoffset = 283 * (1 - pct / 100);
}
renderPosts();
$('#postTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  activePost = b.dataset.f;
  $$('#postTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderPosts();
});
$('#postGrid').addEventListener('click', e => {
  const c = e.target.closest('.post'); if (!c) return;
  const p = posts[+c.dataset.i];
  p.busy = !p.busy; p.pct = p.busy ? 5 : 0;
  renderPosts();
  toast(`${p.id} ${p.busy ? '已启动充电' : '已停止充电并复位'}`);
});

const energy = [820, 940, 1120, 980, 760, 640, 880, 1240, 1580, 1720, 1460, 980];
const hours = ['08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'];
function renderEnergy() {
  const max = Math.max(...energy);
  $('#energyBars').innerHTML = energy.map((v, i) => `<div class="bar-col" data-i="${i}" title="${v} kWh"><i style="height:${v / max * 130}px"></i><span>${hours[i]}</span></div>`).join('');
}
renderEnergy();
$('#energyBars').addEventListener('click', e => {
  const c = e.target.closest('.bar-col'); if (!c) return;
  toast(`${hours[+c.dataset.i]}:00 · 充电量 ${energy[+c.dataset.i]} kWh`);
});

const orders = [
  { icon: '🚗', car: '浙A·D2F35', station: '城西银泰站 A-01', kwh: 42, amt: 58.8, time: '14:20—15:02' },
  { icon: '🚙', car: '浙B·8K21L', station: '滨江星光站 B-03', kwh: 56, amt: 78.4, time: '14:05—14:58' },
  { icon: '🚘', car: '沪C·6Y09M', station: '钱江新城站 C-02', kwh: 30, amt: 42, time: '13:40—14:15' },
  { icon: '🚗', car: '浙A·3P77Q', station: '未来科技城站 A-02', kwh: 48, amt: 67.2, time: '13:12—14:04' },
];
$('#orderList').innerHTML = orders.map((o, i) => `
  <div class="order" data-i="${i}"><span class="oi">${o.icon}</span><div><b>${o.car}</b><small>${o.station} · ${o.kwh} kWh · ${o.time}</small></div><span class="amt">¥${o.amt.toFixed(1)}</span></div>`).join('');
$('#orderList').addEventListener('click', e => {
  const o = e.target.closest('.order'); if (!o) return;
  const d = orders[+o.dataset.i];
  $('#orderDetail').innerHTML = `<b>${d.car}</b> · ${d.station}<br />充电量 ${d.kwh} kWh · 电费 ¥${d.amt.toFixed(1)} · 服务时间 ${d.time}<br /><span style="color:var(--green)">支付状态：已完成</span>`;
  $('#orderDetail').classList.add('show');
});
$('#exportBtn').addEventListener('click', () => toast('报表已生成 · 演示页面不提供真实文件'));
$('#alertBtn').addEventListener('click', () => toast('2 条告警：钱江新城站负载 78% · 机场站 1 桩离线'));

const priceTypes = [
  { name: '谷时 00:00—08:00', rate: .68 },
  { name: '平时 08:00—18:00', rate: 1.12 },
  { name: '峰时 18:00—22:00', rate: 1.58 },
];
let priceIdx = 1;
$('#priceTypes').innerHTML = priceTypes.map((p, i) => `<button class="${i === priceIdx ? 'active' : ''}" data-i="${i}">${p.name}</button>`).join('');
function renderPrice() {
  const kwh = +$('#kwhRange').value;
  $('#kwhVal').textContent = kwh + ' kWh';
  $('#priceResult').textContent = '¥' + (kwh * priceTypes[priceIdx].rate).toFixed(1);
}
$('#kwhRange').addEventListener('input', renderPrice);
$('#priceTypes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  priceIdx = +b.dataset.i;
  $$('#priceTypes button').forEach((x, i) => x.classList.toggle('active', i === priceIdx));
  renderPrice();
});
renderPrice();

// 每 8 秒模拟刷新桩状态与利用率
setInterval(() => {
  const p = posts[Math.floor(Math.random() * posts.length)];
  if (Math.random() > .5) { p.busy = !p.busy; p.pct = p.busy ? Math.floor(Math.random() * 30) + 5 : 0; renderPosts(); }
}, 8000);

$('#hamburger').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$$('.side-nav a').forEach(a => a.addEventListener('click', () => {
  $$('.side-nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active'); $('#sidebar').classList.remove('open');
}));
