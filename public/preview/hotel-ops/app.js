const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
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
  const step = now => {
    const p = Math.min((now - start) / 900, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = (Number.isInteger(end) ? Math.round(end * e) : (end * e).toFixed(1)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const roomStatus = { vacant: '空房', occupied: '在住', dirty: '待清洁', maintain: '维修' };
const roomCycle = ['vacant', 'dirty', 'occupied'];
const roomsByFloor = {
  8: ['801','802','803','804','805','806','807','808'].map((n, i) => ({ n, s: ['vacant','occupied','occupied','dirty','vacant','occupied','maintain','vacant'][i] })),
  7: ['701','702','703','704','705','706','707','708'].map((n, i) => ({ n, s: ['occupied','occupied','vacant','dirty','occupied','vacant','occupied','vacant'][i] })),
  6: ['601','602','603','604','605','606','607','608'].map((n, i) => ({ n, s: ['vacant','occupied','occupied','occupied','dirty','vacant','occupied','vacant'][i] }))
};
let activeFloor = 8;
const baseRates = { deluxe: 680, standard: 480, suite: 980 };
const dayFactors = { weekday: 1, weekend: 1.25, holiday: 1.6 };
const dayNames = { weekday: '工作日', weekend: '周末', holiday: '节假日' };
let activeDay = 'weekday';
const orders = [
  { id: 'QD1028', guest: '周先生', room: '豪华江景房', nights: 2, amount: '¥1,520', status: '已确认' },
  { id: 'QD1027', guest: '林女士', room: '行政套房', nights: 1, amount: '¥1,088', status: '已入住' },
  { id: 'QD1026', guest: '陈先生', room: '高级双床房', nights: 3, amount: '¥1,680', status: '已确认' },
  { id: 'QD1025', guest: '吴女士', room: '豪华江景房', nights: 2, amount: '¥1,360', status: '待确认' },
  { id: 'QD1024', guest: '张先生', room: '高级双床房', nights: 1, amount: '¥560', status: '已退房' }
];
const services = [
  { icon: '🧺', text: '802 房间需要补充毛巾', time: '5 分钟前', done: false },
  { icon: '🍵', text: '705 房间需要送餐服务', time: '12 分钟前', done: false },
  { icon: '🔧', text: '807 房间空调维修已完成', time: '半小时前', done: true }
];
let orderSeq = 1029;

function renderKpis() {
  const data = [
    ['今日入住率', '86.5', '%', '↑ 5.2% 较上周'],
    ['今日 RevPAR', '586', ' 元', '每间可售房收入'],
    ['在住房源', '138', ' 间', '共 160 间客房'],
    ['今日预估营收', '9.2', ' 万元', '↑ 8.1% 较昨日']
  ];
  $('#kpis').innerHTML = data.map(([label, val, suffix, note]) =>
    `<div class="kpi"><span>${label}</span><b data-v="${val}" data-s="${suffix}">0</b><em>${note}</em></div>`
  ).join('');
  $$('#kpis b').forEach(el => animateNum(el, parseFloat(el.dataset.v), el.dataset.s));
}
function renderFloorTabs() {
  $('#floorTabs').innerHTML = Object.keys(roomsByFloor).sort((a,b) => b-a).map(f =>
    `<button data-f="${f}" class="${+f === activeFloor ? 'active' : ''}">${f} 层</button>`
  ).join('');
  $$('#floorTabs button').forEach(b => b.addEventListener('click', () => {
    activeFloor = +b.dataset.f;
    renderFloorTabs();
    renderRooms();
  }));
}
function renderRooms() {
  const list = roomsByFloor[activeFloor];
  $('#roomGrid').innerHTML = list.map((r, i) =>
    `<button class="room ${r.s}" data-i="${i}" aria-label="${r.n} ${roomStatus[r.s]}"><b>${r.n}</b><small>${roomStatus[r.s]}</small></button>`
  ).join('');
  $$('.room').forEach(btn => btn.addEventListener('click', () => {
    const i = +btn.dataset.i;
    const r = list[i];
    const next = roomCycle[(roomCycle.indexOf(r.s) + 1) % roomCycle.length];
    r.s = next;
    renderRooms();
    toast(`${r.n} 已切换为「${roomStatus[next]}」`);
  }));
  const all = Object.values(roomsByFloor).flat();
  const counts = Object.keys(roomStatus).map(s => `${roomStatus[s]} ${all.filter(r => r.s === s).length}`);
  $('#roomSummary').innerHTML = `<span>当前楼层 <b>${activeFloor}F</b></span><span>${counts.join(' · ')}</span>`;
}
function renderOccupancy() {
  const pct = 86.5;
  const arc = $('#occArc');
  const circumference = 2 * Math.PI * 68;
  arc.setAttribute('stroke-dasharray', circumference);
  arc.setAttribute('stroke-dashoffset', circumference * (1 - pct / 100));
  animateNum($('#occPct'), pct, '%');
  const week = [72, 78, 81, 75, 86, 92, 86.5];
  $('#occBars').innerHTML = week.map((v, i) =>
    `<div class="bar-item" title="周${'一二三四五六日'[i]} ${v}%"><i style="height:${v}%"></i><span>${'一二三四五六日'[i]}</span></div>`
  ).join('');
}
function renderPrice() {
  const type = $('#roomType').value;
  const nights = +$('#nights').value;
  const factor = dayFactors[activeDay];
  const base = baseRates[type];
  const price = Math.round(base * factor);
  $('#nightsVal').textContent = `${nights} 晚`;
  $('#basePrice').textContent = `¥${base}`;
  $('#factorVal').textContent = `×${factor.toFixed(2)}`;
  $('#totalPrice').textContent = `¥${(price * nights).toLocaleString('zh-CN')}`;
}
function renderRevenue() {
  const data = [['官方直订', 42, '¥38,640'], ['OTA 平台', 31, '¥28,520'], ['企业协议', 18, '¥16,560'], ['会员复购', 9, '¥8,280']];
  $('#revList').innerHTML = data.map(([name, pct, val]) =>
    `<div class="rev-row"><span>${name}</span><div class="rev-bar"><i style="width:${pct}%"></i></div><b>${val}</b></div>`
  ).join('');
}
function renderOrders() {
  $('#orderList').innerHTML = orders.map((o, i) =>
    `<div class="order" data-i="${i}"><b>${o.id}</b><div>${o.guest} · ${o.room}<small>${o.nights} 晚 · ${o.status}</small></div><span>${o.amount}</span><em>${o.status}</em></div>`
  ).join('');
  $$('.order').forEach(row => row.addEventListener('click', () => {
    const o = orders[+row.dataset.i];
    toast(`${o.id} · ${o.guest} · ${o.room} · ${o.nights} 晚 · ${o.amount} · ${o.status}`);
  }));
}
function renderServices() {
  $('#serviceList').innerHTML = services.map((s, i) =>
    `<div class="service ${s.done ? 'done' : ''}"><em>${s.icon}</em><div>${s.text}<small>${s.time}</small></div><button data-i="${i}">${s.done ? '已完成' : '处理'}</button></div>`
  ).join('');
  $$('#serviceList button').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.i;
    if (services[i].done) { toast('该工单已完成'); return; }
    services[i].done = true;
    renderServices();
    toast('工单已处理完成');
  }));
}
function tickTime() {
  const d = new Date();
  $('#nowTime').textContent = `${d.toLocaleDateString('zh-CN')} ${d.toLocaleTimeString('zh-CN', { hour12: false })} · 栖点·滨江店`;
}
$('#hamburger').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#alertBtn').addEventListener('click', () => toast('2 条提醒：今日 4 间待清洁、2 间维修待跟进'));
$('#dayChips').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  activeDay = b.dataset.day;
  $$('#dayChips button').forEach(x => x.classList.toggle('active', x === b));
  renderPrice();
});
$('#nights').addEventListener('input', renderPrice);
$('#roomType').addEventListener('change', renderPrice);
$('#applyPrice').addEventListener('click', () => {
  const type = $('#roomType option:checked').textContent.split(' · ')[0];
  toast(`${type} ${dayNames[activeDay]}推荐价已应用`);
});
$('#refreshOrders').addEventListener('click', () => {
  const guests = ['赵女士','黄先生','孙女士','李先生','郑女士'];
  const rtypes = ['豪华江景房','高级双床房','行政套房'];
  orders.unshift({
    id: `QD${orderSeq++}`,
    guest: guests[Math.floor(Math.random() * guests.length)],
    room: rtypes[Math.floor(Math.random() * rtypes.length)],
    nights: 1 + Math.floor(Math.random() * 3),
    amount: `¥${(500 + Math.floor(Math.random() * 15) * 100).toLocaleString('zh-CN')}`,
    status: '待确认'
  });
  renderOrders();
  toast('已模拟一笔新预订');
});
$$('.side-nav a').forEach(a => a.addEventListener('click', () => {
  $$('.side-nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active');
  $('#sidebar').classList.remove('open');
}));
renderKpis();
renderFloorTabs();
renderRooms();
renderOccupancy();
renderPrice();
renderRevenue();
renderOrders();
renderServices();
tickTime();
setInterval(tickTime, 1000);
