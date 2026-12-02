/* 山房 · 连锁餐饮门店经营看板 demo（全部数据为模拟） */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function countUp(el, target, opts = {}) {
  const { decimals = 0, dur = 900 } = opts;
  const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  if (REDUCED) { el.textContent = fmt(target); return; }
  const start = performance.now();
  const from = parseFloat(el.dataset.v || '0');
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = fmt(from + (target - from) * easeOut(p));
    if (p < 1) requestAnimationFrame(tick);
    else el.dataset.v = target;
  };
  requestAnimationFrame(tick);
}

/* ---------- 数据 ---------- */
const HOURS = ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'];
const stores = [
  {
    id: 'wulin', name: '山房 · 武林总店', state: 'busy', meta: '32 桌 · 排队 9 桌',
    kpi: { turn: 3.8, seat: 92, serve: 12.4, revenue: 64200 },
    lunch: [4, 18, 52, 47, 21, 8, 0], dinner: [2, 5, 16, 44, 58, 41, 12],
    channel: [62, 26, 12],
  },
  {
    id: 'qianjiang', name: '山房 · 钱江新城店', state: 'on', meta: '24 桌 · 无需排队',
    kpi: { turn: 2.9, seat: 78, serve: 13.8, revenue: 41600 },
    lunch: [2, 14, 44, 38, 16, 6, 0], dinner: [1, 4, 12, 33, 41, 30, 9],
    channel: [55, 33, 12],
  },
  {
    id: 'binjiang', name: '山房 · 滨江天街店', state: 'on', meta: '20 桌 · 无需排队',
    kpi: { turn: 2.4, seat: 71, serve: 11.6, revenue: 33800 },
    lunch: [3, 12, 38, 30, 14, 5, 0], dinner: [1, 3, 10, 27, 34, 24, 8],
    channel: [48, 40, 12],
  },
  {
    id: 'xixi', name: '山房 · 西溪湿地店', state: 'on', meta: '16 桌 · 景区店',
    kpi: { turn: 1.8, seat: 64, serve: 14.9, revenue: 24500 },
    lunch: [2, 10, 30, 34, 22, 9, 0], dinner: [1, 2, 7, 18, 24, 16, 5],
    channel: [71, 18, 11],
  },
];
const channelNames = [
  { name: '堂食', color: '#c23616' }, { name: '外卖平台', color: '#e8853d' }, { name: '到店自提', color: '#f0a832' },
];
const dishes = [
  { emoji: '🐟', name: '招牌千岛湖鱼头', sales: { all: 186, lunch: 82, dinner: 104 }, price: 168, tag: '招牌' },
  { emoji: '🍖', name: '东坡焖肉', sales: { all: 164, lunch: 74, dinner: 90 }, price: 78, tag: '招牌' },
  { emoji: '🦆', name: '杭式酱鸭', sales: { all: 142, lunch: 66, dinner: 76 }, price: 58 },
  { emoji: '🥬', name: '干锅手撕包菜', sales: { all: 128, lunch: 71, dinner: 57 }, price: 32 },
  { emoji: '🍤', name: '龙井虾仁', sales: { all: 117, lunch: 43, dinner: 74 }, price: 98, tag: '时令' },
  { emoji: '🥘', name: '腌笃鲜砂锅', sales: { all: 98, lunch: 55, dinner: 43 }, price: 68 },
  { emoji: '🍜', name: '片儿川', sales: { all: 92, lunch: 64, dinner: 28 }, price: 28 },
  { emoji: '🍮', name: '桂花糖藕', sales: { all: 81, lunch: 38, dinner: 43 }, price: 26 },
];
const cloudWords = [
  { w: '上菜慢', size: 30, n: 47, quote: '「鱼头等了四十多分钟，催了两次才来，孩子都快睡着了。」—— 大众点评 · 3 天前' },
  { w: '排队久', size: 24, n: 35, quote: '「周末排了一个半小时，建议提前线上取号。」—— 美团 · 1 天前' },
  { w: '偏咸', size: 20, n: 26, quote: '「酱鸭有点咸了，配米饭还行，单吃齁得慌。」—— 大众点评 · 2 天前' },
  { w: '空调冷', size: 16, n: 18, quote: '「靠窗位置空调直吹，服务员帮忙调了还是冷。」—— 美团 · 4 天前' },
  { w: '停车难', size: 15, n: 15, quote: '「饭点地库全满，绕了两圈才停下。」—— 大众点评 · 5 天前' },
  { w: '分量小', size: 13, n: 12, quote: '「东坡肉好吃但一人一块就没了。」—— 美团 · 6 天前' },
  { w: '吵', size: 12, n: 9, quote: '「大堂太吵，说话要靠喊，下次订包间。」—— 大众点评 · 1 周前' },
  { w: 'WiFi弱', size: 11, n: 6, quote: '「店里信号差，WiFi 也连不上。」—— 美团 · 1 周前' },
];
let curStore = stores[0];
let meal = 'all';

/* ---------- 门店切换 ---------- */
function renderPicker() {
  $('#pickerMenu').innerHTML = stores.map((s) => `
    <li data-id="${s.id}" class="${s.id === curStore.id ? 'active' : ''}" role="option">
      <span class="dot ${s.state}"></span>${s.name.replace('山房 · ', '')}
      ${s.id === curStore.id ? '<span class="check">✓</span>' : `<small>${s.meta}</small>`}
    </li>`).join('');
  $$('#pickerMenu li').forEach((li) => li.addEventListener('click', () => {
    curStore = stores.find((s) => s.id === li.dataset.id);
    $('#pickerName').textContent = curStore.name;
    closePicker(); renderPicker(); applyStore();
    toast(`已切换到「${curStore.name}」`);
  }));
}
function closePicker() {
  $('#pickerMenu').hidden = true;
  $('#pickerBtn').setAttribute('aria-expanded', 'false');
  $('#storePicker').classList.remove('open');
}
function applyStore() {
  const k = curStore.kpi;
  countUp($('#kpiTurn'), k.turn, { decimals: 1 });
  countUp($('#kpiSeat'), k.seat);
  countUp($('#kpiServe'), k.serve, { decimals: 1 });
  countUp($('#kpiRevenue'), k.revenue);
  renderHeat(); renderChannel(); renderDishes();
}

/* ---------- 客流热力 ---------- */
function heatColor(v, max) {
  const f = v / max;
  if (f === 0) return '#f5edde';
  if (f < 0.35) return '#f7e5c8';
  if (f < 0.6) return '#f0b469';
  if (f < 0.85) return '#e8853d';
  return '#c23616';
}
function renderHeat() {
  const rows = [
    { label: '午市', data: curStore.lunch, offset: 0, len: 7 },
    { label: '晚市', data: curStore.dinner, offset: 7, len: 7 },
  ];
  const max = Math.max(...curStore.lunch, ...curStore.dinner, 1);
  $('#heatWrap').innerHTML = rows.map((row) => `
    <div class="heat-row"><span class="heat-row-label">${row.label}</span>
      <div class="heat-cells">${HOURS.map((h, hi) => {
        const inRange = hi >= row.offset && hi < row.offset + row.len;
        const v = inRange ? row.data[hi - row.offset] : 0;
        const c = heatColor(v, max);
        const hot = v / max >= 0.6;
        return `<button class="heat-cell${hot && v ? ' hot' : ''}" style="background:${c}" data-mealtime="${row.label}" data-hour="${h}" data-v="${v}" ${v ? '' : 'disabled'}>
          <small>${h}时</small><b>${v || '—'}</b>
        </button>`;
      }).join('')}</div>
    </div>`).join('');
  $$('.heat-cell:not([disabled])').forEach((cell) => cell.addEventListener('click', () => {
    $$('.heat-cell').forEach((c) => c.classList.remove('sel'));
    cell.classList.add('sel');
    const v = +cell.dataset.v, h = cell.dataset.hour, m = cell.dataset.mealtime;
    const tables = Math.round(v * 0.9);
    const share = Math.round(v / (curStore.lunch.concat(curStore.dinner).reduce((a, b) => a + b, 0)) * 100);
    $('#heatDetail').innerHTML = `<b>${h}:00 – ${+h + 1}:00</b>（${m}）进店 <b>${v}</b> 桌 / ${Math.round(v * 2.6)} 人次 · 占全天客流 <b>${share}%</b> · ${v / max >= 0.85 ? '<b>高峰时段</b>，建议提前备货并增派传菜人手' : v / max >= 0.6 ? '客流较大，注意控制出餐节奏' : '客流平稳'}`;
  }));
}

/* ---------- 渠道环形图 ---------- */
function renderChannel() {
  const svg = $('#channelSvg');
  const R = 70, CIRC = 2 * Math.PI * R;
  let acc = 0;
  const data = curStore.channel;
  svg.innerHTML = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="#f2ebdd" stroke-width="24"/>` +
    data.map((pct, i) => {
      const len = (pct / 100) * CIRC;
      const seg = `<circle class="seg" data-i="${i}" cx="100" cy="100" r="${R}" fill="none" stroke="${channelNames[i].color}" stroke-width="24" stroke-dasharray="${len - 2.5} ${CIRC - len + 2.5}" stroke-dashoffset="${-acc}"/>`;
      acc += len;
      return seg;
    }).join('');
  $('#channelLegend').innerHTML = channelNames.map((c, i) =>
    `<li data-i="${i}"><i style="background:${c.color}"></i><b>${c.name}</b><span>${data[i]}%</span></li>`).join('');
  const focus = (i) => {
    svg.classList.add('dim');
    $$('.seg', svg).forEach((s) => s.classList.toggle('hot', +s.dataset.i === i));
    $$('#channelLegend li').forEach((li) => li.classList.toggle('hot', +li.dataset.i === i));
    $('#donutPct').textContent = data[i] + '%';
    $('#donutName').textContent = channelNames[i].name;
  };
  const reset = () => {
    svg.classList.remove('dim');
    $$('#channelLegend li').forEach((li) => li.classList.remove('hot'));
    $('#donutPct').textContent = data[0] + '%';
    $('#donutName').textContent = '堂食';
  };
  reset();
  $$('.seg', svg).forEach((s) => {
    s.addEventListener('mouseenter', () => focus(+s.dataset.i));
    s.addEventListener('mouseleave', reset);
  });
  $$('#channelLegend li').forEach((li) => {
    li.addEventListener('mouseenter', () => focus(+li.dataset.i));
    li.addEventListener('mouseleave', reset);
  });
}

/* ---------- 差评关键词云 ---------- */
function renderCloud() {
  const shuffled = [...cloudWords].sort(() => 0.5 - Math.random());
  $('#cloud').innerHTML = shuffled.map((c, i) =>
    `<button data-i="${cloudWords.indexOf(c)}" style="font-size:${c.size}px;color:${c.size >= 20 ? '#c23616' : c.size >= 15 ? '#a85a2a' : '#96826d'};opacity:${0.75 + c.size / 100}">${c.w}</button>`).join('');
  $$('#cloud button').forEach((btn) => btn.addEventListener('click', () => {
    const c = cloudWords[+btn.dataset.i];
    $$('#cloud button').forEach((b) => b.classList.remove('sel'));
    btn.classList.add('sel');
    toast(`「${c.w}」近 7 天被提及 ${c.n} 次`);
    $('.cloud-note').innerHTML = `${c.quote}`;
  }));
}

/* ---------- 菜品排行 ---------- */
function renderDishes() {
  const factor = curStore.kpi.revenue / 64200;
  const list = [...dishes].map((d) => ({ ...d, n: Math.round(d.sales[meal] * factor) })).sort((a, b) => b.n - a.n);
  const max = list[0].n || 1;
  $('#dishGrid').innerHTML = list.map((d, i) => `
    <div class="dish"><span class="dish-rank">${i + 1}</span><span class="dish-emoji">${d.emoji}</span>
      <div class="dish-info"><div class="dish-head"><b>${d.name}${d.tag ? `<em class="dish-tag">${d.tag}</em>` : ''}</b><span>¥${d.price}</span></div>
      <div class="dish-bar"><i data-pct="${(d.n / max * 100).toFixed(1)}"></i></div></div>
      <div class="dish-sales"><b>${d.n}</b>份</div>
    </div>`).join('');
  requestAnimationFrame(() => setTimeout(() =>
    $$('.dish-bar i').forEach((bar) => { bar.style.width = '0'; requestAnimationFrame(() => bar.style.width = bar.dataset.pct + '%'); }), 40));
}

function updateClock() {
  const now = new Date();
  $('#clock').textContent = `${now.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' })} ${now.toLocaleTimeString('zh-CN', { hour12: false })}`;
}

function init() {
  renderPicker(); renderCloud(); updateClock();
  setInterval(updateClock, 1000);
  applyStore();
  $('#pickerBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    const menu = $('#pickerMenu');
    const open = menu.hidden;
    menu.hidden = !open;
    $('#pickerBtn').setAttribute('aria-expanded', String(open));
    $('#storePicker').classList.toggle('open', open);
  });
  document.addEventListener('click', (e) => { if (!$('#storePicker').contains(e.target)) closePicker(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePicker(); });
  $('#mealTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    $$('#mealTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    meal = btn.dataset.meal; renderDishes();
  });
  $('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#refreshBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget; btn.textContent = '↻ 同步中…'; btn.disabled = true;
    setTimeout(() => {
      $('#statusText').textContent = '已同步 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
      btn.textContent = '↻ 同步 POS'; btn.disabled = false;
      toast('POS 数据同步完成');
    }, 800);
  });
}
init();
