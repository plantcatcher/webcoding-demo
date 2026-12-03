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
function clock() { $('#nowTime').textContent = new Date().toLocaleString('zh-CN', { hour12: false }) + ' · 三号基地'; }
clock(); setInterval(clock, 1000);

const kpis = [
  { label: '在线传感器', value: 42, c: 'var(--green)', unit: ' 个', note: '覆盖 3 个种植区' },
  { label: '今日灌溉量', value: 1280, c: 'var(--lime)', unit: ' L', note: '比昨日节约 12%' },
  { label: '平均温度', value: 26, c: 'var(--amber)', unit: ' ℃', note: '适宜范围 22—28℃' },
  { label: '预计采收', value: 860, c: 'var(--green)', unit: ' kg', note: '未来 7 天' },
];
$('#kpis').innerHTML = kpis.map(k => `<div class="kpi"><label>${k.label}</label><b style="--c:${k.c}">0</b><small>${k.note}</small></div>`).join('');
$$('.kpi b').forEach((el, i) => animateNum(el, kpis[i].value, kpis[i].unit));

const zones = [
  { name: 'A 区 · 番茄', temp: 26.4, hum: 68, light: 12400, soil: 62, status: '正常' },
  { name: 'B 区 · 草莓', temp: 29.2, hum: 54, light: 15800, soil: 41, status: '需关注' },
  { name: 'C 区 · 生菜', temp: 23.8, hum: 74, light: 9200, soil: 70, status: '正常' },
];
const plantXs = [[70, 110, 150, 190, 230], [330, 370, 410, 450, 490], [590, 630, 665]];
$('#plants').innerHTML = plantXs.flatMap((xs, z) => xs.map((x, i) => `
  <g transform="translate(${x},${260 + (i % 2) * 8})" style="cursor:pointer" class="plant" data-z="${z}">
    <path d="M0 0 V-32" stroke="#5fd0a0" stroke-width="3"/>
    <path d="M0 -18 Q-14 -30 -18 -22 Q-10 -14 0 -18" fill="#86efac" opacity=".85"/>
    <path d="M0 -26 Q14 -38 18 -30 Q10 -22 0 -26" fill="#4fd1c5" opacity=".8"/>
  </g>`)).join('');
function zoneClick(z) {
  const zone = zones[z];
  $('#zoneInfo').innerHTML = `<b>${zone.name}</b> · 温度 ${zone.temp}℃ · 湿度 ${zone.hum}% · 光照 ${zone.light} lux · 土壤含水 ${zone.soil}% · 状态：${zone.status}`;
  $('#envRows').innerHTML = [
    ['空气温度', zone.temp + ' ℃', zone.temp > 28],
    ['空气湿度', zone.hum + ' %', zone.hum < 55],
    ['光照强度', zone.light.toLocaleString() + ' lux', false],
    ['土壤含水', zone.soil + ' %', zone.soil < 50],
  ].map(([n, v, w]) => `<div class="env-row ${w ? 'warn' : ''}"><span>${n}</span><b>${v}</b></div>`).join('');
  const score = Math.round(100 - Math.abs(zone.temp - 26) * 4 - Math.abs(zone.hum - 68) * .6 - Math.max(0, 55 - zone.soil));
  $('#envText').textContent = score;
  $('#envArc').style.strokeDashoffset = 251 * (1 - Math.max(0, score) / 100);
  toast(`${zone.name} · ${zone.status}`);
}
$$('.zone').forEach(g => g.addEventListener('click', () => zoneClick(+g.dataset.i)));
$('#plants').addEventListener('click', e => {
  const p = e.target.closest('.plant'); if (p) zoneClick(+p.dataset.z);
});
zoneClick(0);

const sensorData = {
  temp: { label: '温度 ℃', vals: [23.2, 23.8, 24.6, 25.1, 26.0, 26.8, 27.2, 26.5, 25.8, 25.2, 24.6, 24.1], min: 20, max: 30 },
  hum: { label: '湿度 %', vals: [62, 64, 63, 66, 68, 71, 69, 72, 74, 73, 70, 68], min: 40, max: 90 },
  light: { label: '光照 klux', vals: [0, 0, 2, 6, 11, 15, 18, 16, 12, 7, 2, 0], min: 0, max: 20 },
  soil: { label: '土壤含水 %', vals: [68, 66, 64, 61, 58, 55, 52, 49, 62, 68, 70, 69], min: 30, max: 80 },
};
let sensorType = 'temp';
function renderSensor() {
  const d = sensorData[sensorType], n = d.vals.length;
  $('#sensorGrid').innerHTML = [40, 80, 120, 160].map(y => `<line x1="0" y1="${y}" x2="640" y2="${y}" stroke="#24514b" stroke-dasharray="4 5"/>`).join('');
  const pts = d.vals.map((v, i) => `${20 + i * 54},${185 - (v - d.min) / (d.max - d.min) * 150}`);
  $('#sensorLine').setAttribute('d', 'M' + pts.join(' L'));
  $('#sensorArea').setAttribute('d', 'M' + pts.join(' L') + ' L614,190 L20,190 Z');
  $('#sensorDots').innerHTML = pts.map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3" fill="#4fd1c5"/>`).join('');
  $('#sensorLabels').innerHTML = ['06', '08', '10', '12', '14', '16', '18'].map(x => `<span>${x}:00</span>`).join('');
}
$('#sensorTabs').innerHTML = Object.entries(sensorData).map(([k, v]) => `<button class="${k === sensorType ? 'active' : ''}" data-k="${k}">${v.label}</button>`).join('');
$('#sensorTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  sensorType = b.dataset.k;
  $$('#sensorTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderSensor();
});
renderSensor();

const valves = [
  { id: 'V1', name: 'A 区滴灌', on: false },
  { id: 'V2', name: 'B 区喷灌', on: false },
  { id: 'V3', name: 'C 区滴灌', on: false },
  { id: 'V4', name: '苗床喷淋', on: false },
  { id: 'V5', name: '果园微喷', on: false },
  { id: 'V6', name: '蓄水池补水', on: false },
];
function renderValves() {
  $('#valves').innerHTML = valves.map((v, i) => `
    <div class="valve ${v.on ? 'on' : ''}" data-i="${i}"><span class="vi">${v.on ? '💧' : '🚰'}</span><b>${v.name}</b><small>${v.on ? '灌溉中' : '已关闭'} · ${v.id}</small></div>`).join('');
}
renderValves();
$('#valves').addEventListener('click', e => {
  const v = e.target.closest('.valve'); if (!v) return;
  const valve = valves[+v.dataset.i]; valve.on = !valve.on;
  renderValves(); toast(`${valve.name} ${valve.on ? '已开启' : '已关闭'}`);
});
$('#durationRange').addEventListener('input', e => { $('#durationVal').textContent = e.target.value + ' 分钟'; });
$('#runBtn').addEventListener('click', () => {
  const active = valves.filter(v => v.on);
  if (!active.length) { toast('请先选择要灌溉的区域'); return; }
  toast(`已启动 ${active.length} 个区域 · 时长 ${$('#durationRange').value} 分钟`);
});

const harvest = [
  { icon: '🍅', name: 'A 区 · 樱桃番茄', qty: '180 kg', date: '12/06' },
  { icon: '🍓', name: 'B 区 · 红颜草莓', qty: '96 kg', date: '12/07' },
  { icon: '🥬', name: 'C 区 · 奶油生菜', qty: '240 kg', date: '12/08' },
  { icon: '🍅', name: 'A 区 · 串收番茄', qty: '150 kg', date: '12/10' },
  { icon: '🌿', name: '苗床 · 香草组合', qty: '42 kg', date: '12/11' },
];
$('#harvestList').innerHTML = harvest.map(h => `
  <div class="harvest"><span class="hi">${h.icon}</span><div><b>${h.name}</b><small>预计产量 ${h.qty}</small></div><span class="date">${h.date}</span></div>`).join('');
$('#exportBtn').addEventListener('click', () => toast('采收计划已生成 · 演示页面不提供真实文件'));
$('#alertBtn').addEventListener('click', () => toast('2 条提醒：B 区温度偏高 · C 区土壤含水偏低'));

const alerts = [
  { icon: '🌡️', title: 'B 区温度 29.2℃ 超过适宜上限', time: '10 分钟前' },
  { icon: '💧', title: 'C 区土壤含水 41%，建议灌溉', time: '32 分钟前' },
  { icon: '✅', title: 'A 区晨间通风已完成', time: '2 小时前' },
];
$('#alerts').innerHTML = alerts.map(a => `<div class="alert"><span class="ai">${a.icon}</span><div><b>${a.title}</b><small>${a.time}</small></div></div>`).join('');

$('#hamburger').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$$('.side-nav a').forEach(a => a.addEventListener('click', () => {
  $$('.side-nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active'); $('#sidebar').classList.remove('open');
}));
