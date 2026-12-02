/* 鲜丰 FreshMart · 生鲜电商运营看板 demo（全部数据为模拟） */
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
  if (REDUCED) { el.textContent = target.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }); return; }
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = (target * easeOut(p)).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- 数据 ---------- */
const state = { gmv: 186420, orders: 2147 };
const products = [
  { emoji: '🍓', name: '丹东九九草莓 500g', price: 39.9 },
  { emoji: '🍒', name: '智利车厘子 J级 250g', price: 45.5 },
  { emoji: '🥑', name: '墨西哥牛油果 4 粒装', price: 29.9 },
  { emoji: '🍊', name: '赣南脐橙 2.5kg', price: 32.8 },
  { emoji: '🥬', name: '有机上海青 400g', price: 8.9 },
  { emoji: '🥩', name: '谷饲牛腱子 500g', price: 68.0 },
  { emoji: '🦐', name: '南美白虾 500g', price: 45.9 },
  { emoji: '🥛', name: '娟姗鲜牛奶 950ml', price: 19.9 },
  { emoji: '🍄', name: '云南鲜松茸 100g', price: 88.0 },
  { emoji: '🥚', name: '可生食鲜鸡蛋 15 枚', price: 25.8 },
  { emoji: '🍇', name: '阳光玫瑰青提 500g', price: 36.5 },
  { emoji: '🐟', name: '舟山带鱼段 400g', price: 28.9 },
];
const members = ['陈**', '林**', '王**', '赵**', '许**', '沈**', '顾**', '孟**', '韩**', '唐**'];
const stores = ['静安店', '徐汇店', '浦东店', '虹口店', '长宁店', '闵行店'];

const trendData = [
  { d: '11/27', gmv: 14.2, orders: 1620 }, { d: '11/28', gmv: 15.8, orders: 1785 },
  { d: '11/29', gmv: 13.6, orders: 1542 }, { d: '11/30', gmv: 16.9, orders: 1903 },
  { d: '12/01', gmv: 18.4, orders: 2066 }, { d: '12/02', gmv: 16.6, orders: 1981 },
  { d: '12/03', gmv: 18.6, orders: 2147 },
];
const categories = [
  { name: '水果', pct: 34, color: '#2f9e5f' }, { name: '蔬菜', pct: 22, color: '#8bc34a' },
  { name: '肉禽蛋', pct: 18, color: '#e4572e' }, { name: '水产海鲜', pct: 12, color: '#3d8bc4' },
  { name: '乳品烘焙', pct: 9, color: '#f5b04c' }, { name: '其他', pct: 5, color: '#b9b3a6' },
];
const top5 = [
  { emoji: '🍒', name: '智利车厘子 J级', sales: 1284, gmv: '5.84万' },
  { emoji: '🍓', name: '丹东九九草莓', sales: 1092, gmv: '4.36万' },
  { emoji: '🥩', name: '谷饲牛腱子', sales: 763, gmv: '5.19万' },
  { emoji: '🥛', name: '娟姗鲜牛奶', sales: 712, gmv: '1.42万' },
  { emoji: '🍊', name: '赣南脐橙', sales: 658, gmv: '2.16万' },
];
const stocks = [
  { emoji: '🍓', name: '丹东九九草莓', left: 12, unit: '盒', pct: 8, level: 'danger' },
  { emoji: '🦐', name: '南美白虾', left: 26, unit: '份', pct: 18, level: 'danger' },
  { emoji: '🍇', name: '阳光玫瑰青提', left: 43, unit: '盒', pct: 27, level: 'warn' },
  { emoji: '🍄', name: '云南鲜松茸', left: 9, unit: '份', pct: 12, level: 'danger' },
];

/* ---------- 迷你趋势线 ---------- */
function drawSparklines() {
  $$('.spark').forEach((el) => {
    let seed = Number(el.dataset.seed) * 997 + 23;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const pts = Array.from({ length: 18 }, (_, i) => {
      const y = 20 - rnd() * 16 - i * 0.15;
      return `${(i / 17 * 110).toFixed(1)},${Math.max(2, y).toFixed(1)}`;
    }).join(' ');
    el.innerHTML = `<svg viewBox="0 0 110 24" width="100%" height="24"><polyline points="${pts}" fill="none" stroke="${el.dataset.color}" stroke-width="1.5" opacity=".8"/></svg>`;
  });
}

/* ---------- 7 日趋势折线 ---------- */
const W = 720, H = 260, PADL = 44, PADR = 44, PADT = 20, PADB = 34;
function scaleX(i) { return PADL + (i / (trendData.length - 1)) * (W - PADL - PADR); }
function scaleY(v, min, max) { return PADT + (1 - (v - min) / (max - min)) * (H - PADT - PADB); }
function smoothPath(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` Q${x0 + (mx - x0) * 0.9},${y0} ${mx},${(y0 + y1) / 2} T${x1},${y1}`;
  }
  return d;
}
function drawTrend() {
  const svg = $('#trendSvg');
  const gmvVals = trendData.map((t) => t.gmv);
  const ordVals = trendData.map((t) => t.orders);
  const gMin = Math.min(...gmvVals) - 1.5, gMax = Math.max(...gmvVals) + 1.5;
  const oMin = Math.min(...ordVals) - 150, oMax = Math.max(...ordVals) + 150;
  const gPts = trendData.map((t, i) => [scaleX(i), +scaleY(t.gmv, gMin, gMax).toFixed(1)]);
  const oPts = trendData.map((t, i) => [scaleX(i), +scaleY(t.orders, oMin, oMax).toFixed(1)]);
  const gPath = smoothPath(gPts), oPath = smoothPath(oPts);
  const areaD = `${gPath} L${gPts[gPts.length - 1][0]},${H - PADB} L${gPts[0][0]},${H - PADB} Z`;
  const gridLines = [0.25, 0.5, 0.75].map((f) => {
    const y = PADT + f * (H - PADT - PADB);
    return `<line x1="${PADL}" x2="${W - PADR}" y1="${y}" y2="${y}" stroke="#e8eee0" stroke-dasharray="3 4"/>`;
  }).join('');
  const xLabels = trendData.map((t, i) => `<text x="${scaleX(i)}" y="${H - 10}" text-anchor="middle" font-size="10" fill="#8a9881" font-family="JetBrains Mono,monospace">${t.d}</text>`).join('');
  svg.innerHTML = `
    <defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2f9e5f" stop-opacity=".22"/><stop offset="1" stop-color="#2f9e5f" stop-opacity="0"/>
    </linearGradient></defs>
    <line x1="${PADL}" x2="${W - PADR}" y1="${H - PADB}" y2="${H - PADB}" stroke="#dbe4d2"/>
    ${gridLines}${xLabels}
    <path d="${areaD}" fill="url(#areaGrad)"/>
    <path class="line-draw" d="${oPath}" fill="none" stroke="#f5b04c" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/>
    <path class="line-draw" d="${gPath}" fill="none" stroke="#2f9e5f" stroke-width="2.5" stroke-linecap="round"/>
    <g id="hoverUI" opacity="0">
      <line id="crossX" y1="${PADT}" y2="${H - PADB}" x1="0" x2="0" stroke="#9db3a0" stroke-dasharray="3 3"/>
      <circle id="dotG" r="4.5" fill="#fff" stroke="#2f9e5f" stroke-width="2.5"/>
      <circle id="dotO" r="4" fill="#fff" stroke="#f5b04c" stroke-width="2"/>
    </g>
    <rect id="hoverPad" x="${PADL}" y="0" width="${W - PADL - PADR}" height="${H - PADB}" fill="transparent"/>`;
  const pad = $('#hoverPad'), hoverUI = $('#hoverUI'), tip = $('#chartTip');
  pad.addEventListener('mousemove', (e) => {
    const rect = svg.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const svgX = ratio * W;
    const idx = Math.round((svgX - PADL) / (W - PADL - PADR) * (trendData.length - 1));
    const i = Math.max(0, Math.min(trendData.length - 1, idx));
    const x = gPts[i][0];
    hoverUI.setAttribute('opacity', '1');
    $('#crossX').setAttribute('x1', x); $('#crossX').setAttribute('x2', x);
    $('#dotG').setAttribute('cx', x); $('#dotG').setAttribute('cy', gPts[i][1]);
    $('#dotO').setAttribute('cx', x); $('#dotO').setAttribute('cy', oPts[i][1]);
    const t = trendData[i];
    tip.hidden = false;
    tip.innerHTML = `<span class="tip-date">12月${t.d.split('/')[1]}日</span><br>GMV <b>¥${t.gmv}万</b> · 订单 <b>${t.orders}</b> 单`;
    const wrapRect = $('#chartWrap').getBoundingClientRect();
    const px = rect.left - wrapRect.left + ratio * rect.width;
    tip.style.left = px + 'px';
    tip.style.top = (rect.top - wrapRect.top + (gPts[i][1] / H) * rect.height) + 'px';
  });
  pad.addEventListener('mouseleave', () => { hoverUI.setAttribute('opacity', '0'); tip.hidden = true; });
  // 绿色主线生长动画（琥珀虚线保持静态点线样式）
  if (!REDUCED) {
    const main = $$('.line-draw', svg).find((p) => p.getAttribute('stroke') === '#2f9e5f');
    if (main) {
      const len = main.getTotalLength();
      main.style.strokeDasharray = `${len}`;
      main.style.strokeDashoffset = len;
      main.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.3,.7,.3,1)';
      requestAnimationFrame(() => requestAnimationFrame(() => { main.style.strokeDashoffset = '0'; }));
      setTimeout(() => { main.style.strokeDasharray = 'none'; }, 1800);
    }
  }
}

/* ---------- 品类环形图 ---------- */
function drawDonut() {
  const svg = $('#donutSvg');
  const R = 70, CIRC = 2 * Math.PI * R;
  let acc = 0;
  const segs = categories.map((c, i) => {
    const len = (c.pct / 100) * CIRC;
    const seg = `<circle class="seg" data-i="${i}" cx="100" cy="100" r="${R}" fill="none" stroke="${c.color}" stroke-width="26" stroke-dasharray="${len - 2.5} ${CIRC - len + 2.5}" stroke-dashoffset="${-acc}"/>`;
    acc += len;
    return seg;
  }).join('');
  svg.innerHTML = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="#f0f4ea" stroke-width="26"/>${segs}`;
  $('#donutLegend').innerHTML = categories.map((c, i) =>
    `<li data-i="${i}"><i style="background:${c.color}"></i><b>${c.name}</b><span>${c.pct}%</span></li>`).join('');
  const focus = (i) => {
    svg.classList.add('dim');
    $$('.seg', svg).forEach((s) => s.classList.toggle('hot', +s.dataset.i === i));
    $$('#donutLegend li').forEach((li) => li.classList.toggle('hot', +li.dataset.i === i));
    $('#donutPct').textContent = categories[i].pct + '%';
    $('#donutName').textContent = categories[i].name;
  };
  const reset = () => {
    svg.classList.remove('dim');
    $$('#donutLegend li').forEach((li) => li.classList.remove('hot'));
    $('#donutPct').textContent = '18.6万';
    $('#donutName').textContent = '今日 GMV';
  };
  reset();
  $$('.seg', svg).forEach((s) => {
    s.addEventListener('mouseenter', () => focus(+s.dataset.i));
    s.addEventListener('mouseleave', reset);
  });
  $$('#donutLegend li').forEach((li) => {
    li.addEventListener('mouseenter', () => focus(+li.dataset.i));
    li.addEventListener('mouseleave', reset);
  });
}

/* ---------- 实时订单流 ---------- */
function makeOrder() {
  const items = [];
  const n = 1 + Math.floor(Math.random() * 2);
  const picked = [...products].sort(() => Math.random() - 0.5).slice(0, n);
  let total = 0;
  picked.forEach((p) => { const q = 1 + Math.floor(Math.random() * 2); total += p.price * q; items.push({ ...p, q }); });
  const now = new Date();
  return {
    emoji: items[0].emoji,
    title: items.map((i) => i.name.split(' ')[0]).join(' 等'),
    desc: `${members[Math.floor(Math.random() * members.length)]} · ${stores[Math.floor(Math.random() * stores.length)]} · ${items.reduce((s, i) => s + i.q, 0)} 件商品`,
    price: +total.toFixed(1),
    time: now.toLocaleTimeString('zh-CN', { hour12: false }),
  };
}
function renderOrder(o, flash) {
  return `<li class="order-item${flash ? ' flash' : ''}">
    <span class="order-emoji">${o.emoji}</span>
    <div class="order-info"><b>${o.title}</b><small>${o.desc}</small></div>
    <div class="order-price"><b>¥${o.price.toFixed(1)}</b><small>${o.time}</small></div>
  </li>`;
}
function initStream() {
  const stream = $('#orderStream');
  const seed = Array.from({ length: 8 }, makeOrder);
  stream.innerHTML = seed.map((o) => renderOrder(o, false)).join('');
  let count = seed.length;
  $('#navOrderCount').textContent = count + '+';
  if (REDUCED) return;
  setInterval(() => {
    const o = makeOrder();
    stream.insertAdjacentHTML('afterbegin', renderOrder(o, true));
    while (stream.children.length > 8) stream.lastElementChild.remove();
    count++;
    $('#navOrderCount').textContent = count + '+';
    // GMV 与订单量随之微涨
    state.gmv += o.price; state.orders += 1;
    $('#kpiGmv').textContent = Math.round(state.gmv).toLocaleString('en-US');
    $('#kpiOrders').textContent = state.orders.toLocaleString('en-US');
  }, 2800);
}

/* ---------- TOP5 ---------- */
function renderTop5() {
  const max = top5[0].sales;
  $('#topList').innerHTML = top5.map((t, i) => `
    <li><span class="top-rank">${i + 1}</span><span class="top-emoji">${t.emoji}</span>
      <div class="top-info"><div class="top-head"><b>${t.name}</b><span>GMV ${t.gmv}</span></div>
      <div class="top-bar"><i data-pct="${(t.sales / max * 100).toFixed(1)}"></i></div></div>
      <div class="top-sales"><b>${t.sales.toLocaleString()}</b>件</div>
    </li>`).join('');
  requestAnimationFrame(() => setTimeout(() =>
    $$('.top-bar i').forEach((bar) => bar.style.width = bar.dataset.pct + '%'), 60));
}

/* ---------- 库存预警 ---------- */
function renderStock() {
  $('#stockList').innerHTML = stocks.map((s, i) => `
    <li class="${s.level === 'danger' ? 'danger' : ''}" data-i="${i}">
      <span class="stock-emoji">${s.emoji}</span>
      <div class="stock-info"><b>${s.name}</b><small>仅剩 ${s.left} ${s.unit} · 安全库存 100 ${s.unit}</small></div>
      <div class="stock-level"><small>${s.pct}%</small><div class="stock-bar"><i style="width:${s.pct}%"></i></div></div>
      <button class="restock-btn" data-i="${i}">一键补货</button>
    </li>`).join('');
  $$('.restock-btn').forEach((btn) => btn.addEventListener('click', () => {
    const li = btn.closest('li');
    btn.textContent = '✓ 已申请'; btn.classList.add('done');
    li.querySelector('.stock-bar i').style.width = '100%';
    li.querySelector('.stock-level small').textContent = '100%';
    li.classList.remove('danger');
    toast(`已为「${stocks[+btn.dataset.i].name}」提交补货申请`);
  }));
}

function updateClock() {
  const now = new Date();
  $('#clock').textContent = `${now.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' })} ${now.toLocaleTimeString('zh-CN', { hour12: false })} · 今日实时经营数据`;
}

function init() {
  drawSparklines(); drawTrend(); drawDonut(); initStream(); renderTop5(); renderStock(); updateClock();
  setInterval(updateClock, 1000);
  countUp($('#kpiGmv'), state.gmv, { dur: 1400 });
  countUp($('#kpiOrders'), state.orders, { dur: 1200 });
  countUp($('#kpiAov'), 86.8, { decimals: 1, dur: 1100 });
  countUp($('#kpiRepurchase'), 41.2, { decimals: 1, dur: 1100 });
  $('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#exportBtn').addEventListener('click', () => toast('经营日报已生成，发送至邮箱'));
  $('#refreshBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget; btn.textContent = '↻ 同步中…'; btn.disabled = true;
    setTimeout(() => {
      drawTrend();
      $('#statusText').textContent = '数据已同步 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
      btn.textContent = '↻ 刷新数据'; btn.disabled = false;
      toast('经营数据已更新');
    }, 700);
  });
}
init();
