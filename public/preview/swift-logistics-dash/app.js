/* 疾风 SwiftLog · 物流配送运营监控台 demo（全部数据为模拟） */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function countUp(el, target, opts = {}) {
  const { decimals = 0, dur = 1200 } = opts;
  const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  if (REDUCED) { el.textContent = fmt(target); return; }
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = fmt(target * easeOut(p));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- 城市与区域数据 ---------- */
const regions = {
  all:   { orders: 29658, dtr: 97.4, time: 21.6, abnormal: 23 },
  east:  { orders: 11204, dtr: 98.1, time: 18.4, abnormal: 7 },
  south: { orders: 7832,  dtr: 97.6, time: 22.1, abnormal: 6 },
  north: { orders: 6417,  dtr: 96.8, time: 24.7, abnormal: 6 },
  west:  { orders: 4205,  dtr: 96.2, time: 26.9, abnormal: 4 },
};
const regionName = { all: '全部区域', east: '华东', south: '华南', north: '华北', west: '西南' };
let curRegion = 'all';
let kpiOrders = regions.all.orders;
let kpiAbnormal = regions.all.abnormal;

/* ---------- 城市配送地图 ---------- */
const cities = [
  { id: 'sh', name: '上海', x: 585, y: 172, hub: true,  load: 92, online: 214 },
  { id: 'hz', name: '杭州', x: 540, y: 210, hub: true,  load: 78, online: 156 },
  { id: 'nj', name: '南京', x: 505, y: 160, hub: true,  load: 65, online: 121 },
  { id: 'sz', name: '苏州', x: 565, y: 150, hub: false, load: 54, online: 88 },
  { id: 'nb', name: '宁波', x: 585, y: 240, hub: false, load: 47, online: 64 },
  { id: 'hf', name: '合肥', x: 450, y: 145, hub: false, load: 38, online: 52 },
  { id: 'wx', name: '无锡', x: 548, y: 142, hub: false, load: 41, online: 47 },
  { id: 'wz', name: '温州', x: 548, y: 285, hub: false, load: 33, online: 38 },
  { id: 'xz', name: '徐州', x: 480, y: 92,  hub: false, load: 29, online: 31 },
];
const routes = [
  ['sh', 'hz'], ['sh', 'nj'], ['nj', 'hf'], ['sh', 'sz'], ['hz', 'nb'],
  ['hz', 'wz'], ['nj', 'xz'], ['sz', 'wx'], ['nj', 'sz'],
];
function drawMap() {
  const svg = $('#cityMap');
  const cityById = Object.fromEntries(cities.map((c) => [c.id, c]));
  const routeEls = routes.map(([a, b], i) => {
    const A = cityById[a], B = cityById[b];
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2 - 18;
    return `<path class="route-line" id="route${i}" d="M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}" fill="none" stroke="#1d6fd8" stroke-width="1.6" stroke-opacity=".45" stroke-dasharray="5 6"/>
      <circle class="route-pkg" r="3.2" fill="#0e9fd8"><animateMotion dur="${(4 + i * 0.7).toFixed(1)}s" repeatCount="indefinite" path="M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}"/></circle>`;
  }).join('');
  const cityEls = cities.map((c) => {
    const r = c.hub ? 9 : 6;
    const color = c.hub ? '#1d6fd8' : '#0e9fd8';
    return `<g class="city-node" data-id="${c.id}" style="cursor:pointer">
      <circle cx="${c.x}" cy="${c.y}" r="${r + 7}" fill="${color}" opacity=".14">
        ${REDUCED ? '' : `<animate attributeName="r" values="${r + 4};${r + 11};${r + 4}" dur="2.6s" repeatCount="indefinite"/>`}
      </circle>
      <circle cx="${c.x}" cy="${c.y}" r="${r}" fill="${color}" stroke="#fff" stroke-width="2"/>
      <circle cx="${c.x}" cy="${c.y}" r="2.5" fill="#fff"/>
      <text x="${c.x}" y="${c.y + r + 16}" text-anchor="middle" font-size="11" fill="#42556e" font-weight="600">${c.name}</text>
    </g>`;
  }).join('');
  // 简化地块装饰
  svg.innerHTML = `
    <defs>
      <radialGradient id="mapGlow" cx=".6" cy=".35" r=".8">
        <stop offset="0" stop-color="#dcebfb" stop-opacity=".9"/><stop offset="1" stop-color="#dcebfb" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="720" height="380" fill="url(#mapGlow)"/>
    <path d="M60 320 Q180 260 300 300 T600 285 L700 300" fill="none" stroke="#c8d9ec" stroke-width="10" stroke-linecap="round" opacity=".5"/>
    <path d="M80 80 Q200 40 340 70 T640 60" fill="none" stroke="#c8d9ec" stroke-width="8" stroke-linecap="round" opacity=".4"/>
    <text x="28" y="352" font-size="10" fill="#9db2ca">※ 示意地图 · 不代表真实地理比例</text>
    ${routeEls}${cityEls}`;
  const tip = $('#mapTip');
  $$('.city-node', svg).forEach((g) => {
    const c = cityById[g.dataset.id];
    g.addEventListener('mouseenter', () => {
      tip.hidden = false;
      tip.innerHTML = `${c.name}${c.hub ? ' · 分拨中心' : ' · 配送网点'}<br>负荷率 <b>${c.load}%</b> · 在线骑手 <b>${c.online}</b>`;
      const wrapRect = svg.parentElement.getBoundingClientRect();
      const rect = svg.getBoundingClientRect();
      tip.style.left = (rect.left - wrapRect.left + (c.x / 720) * rect.width) + 'px';
      tip.style.top = (rect.top - wrapRect.top + (c.y / 380) * rect.height) + 'px';
    });
    g.addEventListener('mouseleave', () => { tip.hidden = true; });
    g.addEventListener('click', () => toast(`${c.name}网点详情：负荷 ${c.load}%，骑手 ${c.online} 人`));
  });
}

/* ---------- 实时动态流 ---------- */
const feedTypes = [
  { ico: '📦', cls: '', tpl: (o) => [`${o.city}网点已揽收`, `运单 ${o.no} · ${o.courier} 揽收 ${o.item}`] },
  { ico: '🚚', cls: '', tpl: (o) => [`干线发车 · ${o.city}方向`, `运单 ${o.no} · 沪A${rnd(10000, 99999)} 已驶离分拨`] },
  { ico: '✅', cls: 'good', tpl: (o) => [`${o.city}已签收`, `运单 ${o.no} · 收件人 ${o.name} 本人签收`] },
  { ico: '🏢', cls: '', tpl: (o) => [`到达${o.city}分拨中心`, `运单 ${o.no} · 自动分拣线扫描入仓`] },
  { ico: '⚠️', cls: 'warn', tpl: (o) => [`${o.city}派送异常`, `运单 ${o.no} · ${pick(['收件地址不详', '电话联系不上', '包裹外包装破损', '客户要求改期'])}`] },
];
const cityPool = ['上海', '杭州', '南京', '苏州', '宁波', '合肥', '无锡', '温州'];
const namePool = ['王**', '李**', '张**', '陈**', '周**', '吴**', '徐**', '孙**'];
const courierPool = ['骑手 刘一帆', '骑手 赵子昂', '骑手 钱小北', '骑手 孙穆清', '骑手 李望舒'];
const itemPool = ['文件包裹', '3C 数码', '生鲜冷链', '服饰箱包', '医药急件', '家居大件'];
function makeFeedItem() {
  const type = Math.random() < 0.14 ? feedTypes[4] : pick(feedTypes.slice(0, 4));
  const o = {
    city: pick(cityPool), no: 'SF' + rnd(100000000, 999999999),
    name: pick(namePool), courier: pick(courierPool), item: pick(itemPool),
  };
  const [title, desc] = type.tpl(o);
  const now = new Date();
  return { type, title, desc, time: now.toLocaleTimeString('zh-CN', { hour12: false }) };
}
function pushFeed(initial = false) {
  const list = $('#feedList');
  const item = makeFeedItem();
  const li = document.createElement('li');
  if (!initial && !REDUCED) li.classList.add('fresh');
  li.innerHTML = `<span class="feed-ico ${item.type.cls}">${item.type.ico}</span>
    <div class="feed-body"><b>${item.title}</b><small>${item.desc}</small></div>
    <span class="feed-time">${item.time}</span>`;
  list.prepend(li);
  while (list.children.length > 9) list.lastElementChild.remove();
  if (!initial) {
    // 联动：妥投签收单会让今日单量微涨
    if (item.type.cls === 'good' || Math.random() < 0.5) {
      kpiOrders += rnd(1, 4);
      $('#kpiOrders').textContent = kpiOrders.toLocaleString('en-US');
    }
    if (item.type.cls === 'warn') {
      kpiAbnormal += 1;
      $('#kpiAbnormal').textContent = kpiAbnormal;
    }
  }
}
function initFeed() {
  for (let i = 0; i < 8; i++) pushFeed(true);
  if (!REDUCED) setInterval(() => pushFeed(false), 3000);
}

/* ---------- 时效分布柱状图 ---------- */
const histData = [
  { label: '12h 内', val: 2841, pct: 9.6 },
  { label: '12-24h', val: 15238, pct: 51.4 },
  { label: '24-36h', val: 6892, pct: 23.2 },
  { label: '36-48h', val: 3104, pct: 10.5 },
  { label: '48-72h', val: 1283, pct: 4.3 },
  { label: '72h 以上', val: 300, pct: 1.0 },
];
const HW = 720, HH = 260, HPL = 42, HPR = 16, HPT = 20, HPB = 34;
function drawHist() {
  const svg = $('#histSvg');
  const max = Math.max(...histData.map((d) => d.val));
  const bw = (HW - HPL - HPR) / histData.length;
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = HPT + (1 - f) * (HH - HPT - HPB);
    return `<line x1="${HPL}" x2="${HW - HPR}" y1="${y}" y2="${y}" stroke="#eef2f8"/>
      <text x="${HPL - 8}" y="${y + 3.5}" text-anchor="end" font-size="9" fill="#9aa7ba">${(max * f / 1000).toFixed(0)}k</text>`;
  }).join('');
  const bars = histData.map((d, i) => {
    const h = (d.val / max) * (HH - HPT - HPB);
    const x = HPL + i * bw + bw * 0.2;
    const w = bw * 0.6;
    const y = HH - HPB - h;
    const fill = i === 1 ? 'url(#barGradHot)' : 'url(#barGrad)';
    return `<g class="hist-bar" data-i="${i}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" class="bar-rect" style="transform-origin:${x + w / 2}px ${HH - HPB}px"/>
      <text x="${x + w / 2}" y="${y - 7}" text-anchor="middle" font-size="10" fill="#42556e" font-weight="600" font-family="JetBrains Mono,monospace">${d.pct}%</text>
      <text x="${x + w / 2}" y="${HH - HPB + 18}" text-anchor="middle" font-size="10" fill="#64748b">${d.label}</text>
    </g>`;
  }).join('');
  svg.innerHTML = `
    <defs>
      <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7cc5f0"/><stop offset="1" stop-color="#1d6fd8"/>
      </linearGradient>
      <linearGradient id="barGradHot" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#35d6a2"/><stop offset="1" stop-color="#12996a"/>
      </linearGradient>
    </defs>
    ${grid}
    <line x1="${HPL}" x2="${HW - HPR}" y1="${HH - HPB}" y2="${HH - HPB}" stroke="#dce4ef"/>
    ${bars}`;
  const tip = $('#histTip');
  $$('.hist-bar', svg).forEach((g) => {
    const d = histData[+g.dataset.i];
    g.addEventListener('mouseenter', () => {
      tip.hidden = false;
      tip.innerHTML = `<span class="tip-sub">时效 ${d.label}</span><br>妥投 <b>${d.val.toLocaleString()}</b> 单<br>占比 <b>${d.pct}%</b>`;
      const rect = g.querySelector('rect').getBoundingClientRect();
      const wrapRect = svg.parentElement.getBoundingClientRect();
      tip.style.left = (rect.left - wrapRect.left + rect.width / 2) + 'px';
      tip.style.top = (rect.top - wrapRect.top) + 'px';
    });
    g.addEventListener('mouseleave', () => { tip.hidden = true; });
  });
  if (!REDUCED) {
    $$('.bar-rect', svg).forEach((r, i) => {
      r.style.transform = 'scaleY(0)';
      r.style.transition = `transform .9s cubic-bezier(.2,.8,.2,1) ${i * 0.08}s`;
      requestAnimationFrame(() => requestAnimationFrame(() => { r.style.transform = 'scaleY(1)'; }));
    });
  }
}

/* ---------- 异常件环形图 ---------- */
const abnormalData = [
  { name: '地址不详', val: 8, color: '#e8930c' },
  { name: '联系不上', val: 6, color: '#1d6fd8' },
  { name: '外包装破损', val: 4, color: '#e04a3a' },
  { name: '客户改期', val: 3, color: '#0e9fd8' },
  { name: '其他', val: 2, color: '#94a3b8' },
];
function drawDonut() {
  const svg = $('#donutSvg');
  const total = abnormalData.reduce((s, d) => s + d.val, 0);
  const cx = 100, cy = 100, r = 72, sw = 24;
  const C = 2 * Math.PI * r;
  let acc = 0;
  svg.innerHTML = abnormalData.map((d, i) => {
    const frac = d.val / total;
    const dash = `${(frac * C - 3).toFixed(1)} ${(C - frac * C + 3).toFixed(1)}`;
    const off = (-acc * C + C * 0.25).toFixed(1);
    acc += frac;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${d.color}" stroke-width="${sw}"
      stroke-dasharray="${dash}" stroke-dashoffset="${off}" stroke-linecap="butt" data-i="${i}" class="donut-seg"/>`;
  }).join('');
  const legend = $('#donutLegend');
  legend.innerHTML = abnormalData.map((d, i) => `
    <li data-i="${i}"><i style="background:${d.color}"></i><b>${d.name}</b><small>${d.val} 件 · ${(d.val / total * 100).toFixed(0)}%</small></li>`).join('');
  const segs = $$('.donut-seg', svg);
  const rows = $$('li', legend);
  function focus(i) {
    segs.forEach((s, j) => {
      s.style.strokeWidth = j === i ? '32' : sw;
      s.style.opacity = j === i ? '1' : '.3';
    });
    rows.forEach((li, j) => li.classList.toggle('hot', j === i));
    if (i === -1) {
      segs.forEach((s) => { s.style.strokeWidth = sw; s.style.opacity = '1'; });
      rows.forEach((li) => li.classList.remove('hot'));
      $('#donutVal').textContent = total;
      $('#donutLabel').textContent = '今日异常';
    } else {
      $('#donutVal').textContent = abnormalData[i].val;
      $('#donutLabel').textContent = abnormalData[i].name;
    }
  }
  segs.forEach((s, i) => {
    s.addEventListener('mouseenter', () => focus(i));
    s.addEventListener('mouseleave', () => focus(-1));
  });
  rows.forEach((li, i) => {
    li.addEventListener('mouseenter', () => focus(i));
    li.addEventListener('mouseleave', () => focus(-1));
  });
}

/* ---------- 快递员效能排行 ---------- */
const couriers = [
  { name: '刘一帆', area: '上海·静安', delivered: 132, ontime: 99.2, complaints: 0, score: 98 },
  { name: '赵子昂', area: '杭州·西湖', delivered: 127, ontime: 98.6, complaints: 0, score: 96 },
  { name: '钱小北', area: '南京·鼓楼', delivered: 118, ontime: 97.9, complaints: 1, score: 93 },
  { name: '孙穆清', area: '苏州·工业园', delivered: 109, ontime: 98.1, complaints: 0, score: 92 },
  { name: '李望舒', area: '宁波·鄞州', delivered: 101, ontime: 96.4, complaints: 1, score: 88 },
  { name: '周既明', area: '合肥·蜀山', delivered: 94, ontime: 95.8, complaints: 0, score: 85 },
];
function renderRank() {
  const max = Math.max(...couriers.map((c) => c.delivered));
  $('#rankList').innerHTML = couriers.map((c, i) => `
    <div class="rank-row">
      <span class="rank-no ${i < 3 ? 'top' + (i + 1) : ''}">${i + 1}</span>
      <div class="rank-info"><b>${c.name}</b><small>${c.area}</small></div>
      <div class="rank-bar-wrap">
        <div class="rank-bar"><i data-w="${(c.delivered / max * 100).toFixed(1)}"></i></div>
        <div class="rank-meta"><span>妥投 <b>${c.delivered}</b> 件</span><span>准时率 <b>${c.ontime}%</b></span><span>投诉 <b>${c.complaints}</b> 起</span></div>
      </div>
      <div class="rank-score"><b>${c.score}</b><small>效能分</small></div>
    </div>`).join('');
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        $$('.rank-bar i').forEach((b) => { b.style.width = b.dataset.w + '%'; });
        io.disconnect();
      });
    }, { threshold: 0.25 });
    io.observe($('#rankList'));
  } else {
    $$('.rank-bar i').forEach((b) => { b.style.width = b.dataset.w + '%'; });
  }
}

/* ---------- 区域切换 ---------- */
function applyRegion(key) {
  curRegion = key;
  const r = regions[key];
  kpiOrders = r.orders;
  kpiAbnormal = r.abnormal;
  countUp($('#kpiOrders'), r.orders, { dur: 900 });
  countUp($('#kpiDtr'), r.dtr, { decimals: 1, dur: 900 });
  countUp($('#kpiTime'), r.time, { decimals: 1, dur: 900 });
  countUp($('#kpiAbnormal'), r.abnormal, { dur: 700 });
}

function updateClock() {
  const now = new Date();
  $('#clock').textContent = `${now.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' })} ${now.toLocaleTimeString('zh-CN', { hour12: false })} · 今日实时运营数据`;
}

function init() {
  drawMap(); initFeed(); drawHist(); drawDonut(); renderRank(); updateClock();
  setInterval(updateClock, 1000);
  countUp($('#kpiOrders'), kpiOrders, { dur: 1300 });
  countUp($('#kpiDtr'), regions.all.dtr, { decimals: 1, dur: 1100 });
  countUp($('#kpiTime'), regions.all.time, { decimals: 1, dur: 1100 });
  countUp($('#kpiAbnormal'), kpiAbnormal, { dur: 900 });
  $('#regionTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    $$('#regionTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    applyRegion(btn.dataset.region);
    toast(`已切换至${regionName[btn.dataset.region]}数据视图`);
  });
  $('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#syncBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget; btn.textContent = '同步中…'; btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = '↻ 同步数据'; btn.disabled = false;
      drawHist();
      $('#statusText').textContent = '已同步 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
      toast('运营数据已同步至最新');
    }, 800);
  });
}
init();
