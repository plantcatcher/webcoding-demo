const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}, text) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (text != null) el.textContent = text;
  return el;
};
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function animateNum(el, end, suffix = '') {
  const start = performance.now();
  const dur = 900;
  const step = now => {
    const p = Math.min((now - start) / dur, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e).toLocaleString('zh-CN') + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const lines = [
  { id: 'L1', name: '1号线', color: '#4fd1c5', path: 'M70,300 L180,300 L180,190 L330,190 L330,95 L520,95' },
  { id: 'L2', name: '2号线', color: '#f0b35c', path: 'M95,70 L220,70 L220,160 L430,160 L430,300 L630,300' },
  { id: 'L3', name: '3号线', color: '#a98bff', path: 'M80,350 L260,350 L260,250 L520,250 L520,130 L650,130' }
];
const stations = [
  { id: 's1', name: '西站', x: 70, y: 300, line: 'L1', flow: 4.2, crowd: 62 },
  { id: 's2', name: '中央广场', x: 180, y: 190, line: 'L1', flow: 7.8, crowd: 86 },
  { id: 's3', name: '科技园', x: 330, y: 95, line: 'L1', flow: 5.6, crowd: 58 },
  { id: 's4', name: '东枢纽', x: 520, y: 95, line: 'L1', flow: 3.9, crowd: 44 },
  { id: 's5', name: '北门', x: 95, y: 70, line: 'L2', flow: 3.1, crowd: 38 },
  { id: 's6', name: '文化宫', x: 220, y: 160, line: 'L2', flow: 6.4, crowd: 74 },
  { id: 's7', name: '体育中心', x: 430, y: 160, line: 'L2', flow: 9.1, crowd: 93 },
  { id: 's8', name: '南湖', x: 630, y: 300, line: 'L2', flow: 2.8, crowd: 31 },
  { id: 's9', name: '机场路', x: 80, y: 350, line: 'L3', flow: 4.7, crowd: 56 },
  { id: 's10', name: '大学城', x: 260, y: 250, line: 'L3', flow: 8.3, crowd: 81 },
  { id: 's11', name: '博物馆', x: 520, y: 250, line: 'L3', flow: 5.2, crowd: 49 },
  { id: 's12', name: '会展中心', x: 650, y: 130, line: 'L3', flow: 6.9, crowd: 69 }
];
const trains = [
  { id: 'G01', line: 'L1', from: '西站', to: '东枢纽', status: '正常', next: '中央广场', eta: 2 },
  { id: 'G02', line: 'L1', from: '东枢纽', to: '西站', status: '正常', next: '科技园', eta: 4 },
  { id: 'G03', line: 'L1', from: '西站', to: '东枢纽', status: '晚点', next: '中央广场', eta: 7 },
  { id: 'G04', line: 'L2', from: '北门', to: '南湖', status: '正常', next: '文化宫', eta: 3 },
  { id: 'G05', line: 'L2', from: '南湖', to: '北门', status: '正常', next: '体育中心', eta: 5 },
  { id: 'G06', line: 'L3', from: '机场路', to: '会展中心', status: '正常', next: '大学城', eta: 2 },
  { id: 'G07', line: 'L3', from: '会展中心', to: '机场路', status: '正常', next: '博物馆', eta: 6 },
  { id: 'G08', line: 'L3', from: '机场路', to: '会展中心', status: '晚点', next: '大学城', eta: 9 }
];
const alerts = [
  { text: '体育中心站 C 口扶梯客流拥堵', time: '刚刚', level: '警告', resolved: false },
  { text: '1号线 G03 次列车晚点约 4 分钟', time: '3 分钟前', level: '警告', resolved: false },
  { text: '大学城站 A 闸机恢复通行', time: '8 分钟前', level: '提示', resolved: false }
];
let activeLine = 'ALL';
let selectedStation = null;

function renderKpis() {
  const data = [
    ['在线列车', '128', ' 列', '+8 列备用'],
    ['今日客流', '286', ' 万人次', '↑ 6.2% 同比'],
    ['平均准点率', '98.6', '%', '高于目标值'],
    ['当前告警', '3', ' 件', '2 件待处理']
  ];
  $('#kpis').innerHTML = data.map(([label, val, suffix, note]) =>
    `<div class="kpi"><span>${label}</span><b data-val="${val}" data-suffix="${suffix}">0</b><em>${note}</em></div>`
  ).join('');
  $$('#kpis b').forEach(el => animateNum(el, parseFloat(el.dataset.val), el.dataset.suffix));
}
function renderMap() {
  const bg = $('#gridBg');
  for (let x = 0; x <= 700; x += 50) bg.appendChild(svgEl('line', { x1: x, y1: 0, x2: x, y2: 400, stroke: '#112a3c', 'stroke-width': 1 }));
  for (let y = 0; y <= 400; y += 50) bg.appendChild(svgEl('line', { x1: 0, y1: y, x2: 700, y2: y, stroke: '#112a3c', 'stroke-width': 1 }));
  const lg = $('#lineLegend');
  lg.innerHTML = lines.map(l => `<span><i style="background:${l.color}"></i>${l.name}</span>`).join('');
  const ln = $('#metroLines');
  lines.forEach(l => {
    ln.appendChild(svgEl('path', { d: l.path, fill: 'none', stroke: l.color, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .28 }));
    ln.appendChild(svgEl('path', { d: l.path, fill: 'none', stroke: l.color, 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  });
  const sn = $('#metroStations');
  stations.forEach(s => {
    const color = lines.find(l => l.id === s.line).color;
    const g = svgEl('g', { class: 'station-node', 'data-id': s.id, tabindex: 0, role: 'button', 'aria-label': s.name });
    g.appendChild(svgEl('circle', { cx: s.x, cy: s.y, r: 8, fill: '#0a1c2c', stroke: color, 'stroke-width': 3 }));
    g.appendChild(svgEl('circle', { cx: s.x, cy: s.y, r: 3, fill: color }));
    g.appendChild(svgEl('text', { x: s.x + 12, y: s.y + 4, fill: '#a8c4d4', 'font-size': 11 }), s.name);
    g.addEventListener('click', () => selectStation(s.id));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectStation(s.id); } });
    sn.appendChild(g);
  });
  const mv = $('#trainsMoving');
  const route = lines[0].path;
  [0, 1, 2].forEach((i) => {
    const c = svgEl('circle', { r: 5, fill: '#fff', opacity: .9 });
    const anim = svgEl('animateMotion', { dur: `${16 + i * 4}s`, repeatCount: 'indefinite', begin: `${-i * 5}s`, path: route });
    c.appendChild(anim);
    mv.appendChild(c);
  });
}
function selectStation(id) {
  selectedStation = stations.find(s => s.id === id);
  const s = selectedStation;
  const color = lines.find(l => l.id === s.line).color;
  const level = s.crowd > 85 ? '拥挤' : s.crowd > 65 ? '较拥挤' : '舒适';
  $('#stationInfo').innerHTML = `📍 <b>${s.name}</b> · ${lines.find(l => l.id === s.line).name} · 当前进站 <b>${s.flow.toFixed(1)} 万</b> · 拥挤度 <b style="color:${color}">${s.crowd}%（${level}）</b><br>站台通行正常 · 建议 ${s.crowd > 80 ? '错峰出行' : '按常态通行'}`;
  $$('.station-node').forEach(g => g.querySelector('circle').setAttribute('stroke-width', g.dataset.id === id ? 5 : 3));
  toast(`已选中 ${s.name}`);
}
function renderFlow() {
  const hourly = [1.2, 2.4, 4.8, 8.6, 7.2, 5.4, 4.9, 6.1, 9.3, 8.1, 5.7, 3.4];
  const max = 10;
  const pts = hourly.map((v, i) => [16 + i * (368 / 11), 175 - (v / max) * 155]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  $('#flowLine').setAttribute('d', d);
  $('#flowAreaPath').setAttribute('d', `${d} L384,175 L16,175 Z`);
  const grid = $('#flowGrid');
  for (let i = 0; i <= 4; i++) {
    grid.appendChild(svgEl('line', { x1: 16, y1: 20 + i * 38.75, x2: 384, y2: 20 + i * 38.75, stroke: '#1c3a4d', 'stroke-dasharray': '3 4' }));
  }
  const dots = $('#flowDots');
  pts.forEach((p, i) => {
    const c = svgEl('circle', { cx: p[0], cy: p[1], r: 3, fill: '#4fd1c5', stroke: '#0e2334', 'stroke-width': 2 });
    const title = svgEl('title');
    title.textContent = `${String(5 + i).padStart(2, '0')}:00 · ${hourly[i]} 万人次`;
    c.appendChild(title);
    dots.appendChild(c);
  });
  animateNum($('#flowNow'), 9.3, ' 万');
  animateNum($('#crowdNow'), 68, '%');
}
function renderStations() {
  $('#stationList').innerHTML = stations.slice().sort((a, b) => b.flow - a.flow).slice(0, 6).map(s => {
    const level = s.crowd > 85 ? 'busy' : s.crowd > 65 ? 'warn' : '';
    return `<div class="station-row" data-id="${s.id}"><span>${s.name}</span><b>${s.flow.toFixed(1)}万</b><div class="bar"><i style="width:${s.crowd}%"></i></div><span class="tag ${level}">${s.crowd}%</span></div>`;
  }).join('');
  $$('.station-row').forEach(row => row.addEventListener('click', () => {
    selectStation(row.dataset.id);
    $('#map').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
}
function renderTrains() {
  const lineObj = lines.find(l => l.id === activeLine);
  const list = trains.filter(t => activeLine === 'ALL' || t.line === activeLine);
  $('#trainList').innerHTML = list.map(t => {
    const color = lines.find(l => l.id === t.line).color;
    return `<div class="train-row" data-id="${t.id}"><b>${t.id}</b><div><span style="color:${color}">${lines.find(l => l.id === t.line).name}</span> ${t.from} → ${t.to}<small>下一站：${t.next} · 约 ${t.eta} 分钟</small></div><em class="${t.status === '晚点' ? 'delay' : ''}">${t.status}</em><em>${t.eta}′</em></div>`;
  }).join('');
  $$('.train-row').forEach(row => row.addEventListener('click', () => {
    const t = trains.find(x => x.id === row.dataset.id);
    toast(`${t.id} 当前位于 ${t.next} 附近 · ${t.status}`);
  }));
}
function renderLineTabs() {
  $('#lineTabs').innerHTML = ['ALL', ...lines.map(l => l.id)].map(id =>
    `<button data-line="${id}" class="${id === activeLine ? 'active' : ''}">${id === 'ALL' ? '全部' : lines.find(l => l.id === id).name}</button>`
  ).join('');
  $$('#lineTabs button').forEach(b => b.addEventListener('click', () => {
    activeLine = b.dataset.line;
    renderLineTabs();
    renderTrains();
  }));
}
function renderAlerts() {
  $('#alertsList').innerHTML = alerts.map((a, i) =>
    `<div class="alert ${a.resolved ? 'resolved' : ''}">⚠️<div><b>${a.text}</b><small>${a.level} · ${a.time}${a.resolved ? ' · 已确认' : ''}</small></div><button data-i="${i}">${a.resolved ? '已确认' : '确认'}</button></div>`
  ).join('');
  $$('#alertsList button').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.i;
    alerts[i].resolved = true;
    renderAlerts();
    toast('事件已确认');
  }));
}
function renderTransfer() {
  const opts = stations.map(s => `<option value="${s.id}">${s.name}（${lines.find(l => l.id === s.line).name}）</option>`).join('');
  $('#fromStation').innerHTML = opts;
  $('#toStation').innerHTML = opts;
  $('#toStation').value = 's7';
}
function planTrip() {
  const from = stations.find(s => s.id === $('#fromStation').value);
  const to = stations.find(s => s.id === $('#toStation').value);
  if (!from || !to) return;
  if (from.id === to.id) { toast('起点和终点不能相同'); return; }
  const sameLine = from.line === to.line;
  const minutes = sameLine ? 8 + Math.abs(stations.indexOf(to) - stations.indexOf(from)) * 3 : 18 + Math.abs(stations.indexOf(to) - stations.indexOf(from)) * 2;
  const transfer = sameLine ? '无需换乘' : `${lines.find(l => l.id === from.line).name} → ${lines.find(l => l.id === to.line).name}，换乘 1 次`;
  $('#planResult').innerHTML = `🧭 ${from.name} → ${to.name}<br>预计用时 <b>${minutes} 分钟</b> · ${transfer}<br>途经 ${sameLine ? '同一线路直达' : '中央广场换乘枢纽'} · 建议 ${to.crowd > 80 ? '避开当前高峰' : '正常出行'}`;
  toast('行程规划完成');
}
function tickTime() {
  const d = new Date();
  $('#nowTime').textContent = `${d.toLocaleDateString('zh-CN')} ${d.toLocaleTimeString('zh-CN', { hour12: false })} · 线网实时数据`;
}
$('#hamburger').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#alertBtn').addEventListener('click', () => toast('当前 3 件运营事件：体育中心拥堵、G03 晚点、大学城闸机恢复'));
$('#handleAll').addEventListener('click', () => { alerts.forEach(a => a.resolved = true); renderAlerts(); toast('全部事件已确认'); });
$('#planBtn').addEventListener('click', planTrip);
$$('.side-nav a').forEach(a => a.addEventListener('click', () => {
  $$('.side-nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active');
  $('#sidebar').classList.remove('open');
}));
renderKpis();
renderMap();
renderFlow();
renderStations();
renderLineTabs();
renderTrains();
renderAlerts();
renderTransfer();
tickTime();
setInterval(tickTime, 1000);
