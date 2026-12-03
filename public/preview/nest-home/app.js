/* 栖屋 · 智能家居落地页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 场景联动房屋 ---------- */
const scenes = {
  home: {
    rooms: ['entry', 'living', 'kitchen', 'garden'],
    status: '回家场景已就绪 · 玄关灯渐亮，空调调至 26℃',
    steps: ['18:30:01 门锁识别 · 玄关灯 30% 渐亮', '18:30:03 客厅窗帘拉开 60%', '18:30:06 空调启动 · 制冷 26℃', '18:30:08 新风切换至回家模式'],
  },
  away: {
    rooms: ['garden'],
    status: '离家场景已执行 · 全屋断电，安防布防中',
    steps: ['08:40:01 一键关闭全屋灯光', '08:40:02 空调与地暖断电', '08:40:04 门窗传感器布防', '08:40:05 花园滴灌保持独立运行'],
  },
  sleep: {
    rooms: ['bed', 'garden'],
    status: '睡眠场景已就绪 · 主卧夜灯 5%，门窗已落锁',
    steps: ['23:00:01 主卧灯光渐暗至 5%', '23:00:03 全屋窗帘闭合', '23:00:05 门窗落锁 · 安防在家布防', '23:00:06 地暖保持 20℃ 保温'],
  },
  movie: {
    rooms: ['living'],
    status: '观影场景已就绪 · 客厅灯 10%，幕布缓缓落下',
    steps: ['20:15:01 客厅灯渐暗至 10%', '20:15:02 电动幕布落下', '20:15:04 音响切换观影声道', '20:15:05 门外摄像头推送勿扰提示'],
  },
};
let currentScene = 'home';
let stepTimers = [];
function applyScene(key) {
  const s = scenes[key]; if (!s) return;
  currentScene = key;
  $('#houseArt').dataset.scene = key;
  $$('.room').forEach((room) => room.classList.toggle('lit', s.rooms.includes(room.dataset.room)));
  const status = $('#statusText');
  status.textContent = s.status;
  const box = status.parentElement;
  box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
  $$('.scene-card').forEach((c) => c.classList.toggle('active', c.dataset.scene === key));
  // 场景执行时间线逐条浮现
  stepTimers.forEach(clearTimeout); stepTimers = [];
  const tl = $('#sceneTimeline');
  tl.innerHTML = '<span class="tl-label">执行日志</span>' + s.steps.map((t, i) => `<span class="tl-item" style="animation-delay:${i * 90}ms">${t}</span>`).join('');
  const items = $$('.tl-item', tl);
  if (REDUCED) items.forEach((el) => el.classList.add('in'));
  else items.forEach((el, i) => stepTimers.push(setTimeout(() => el.classList.add('in'), 120 + i * 180)));
  recomputeEnergy();
}
$('#sceneGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('.scene-card'); if (!btn) return;
  applyScene(btn.dataset.scene);
  toast(`场景「${$('b', btn).textContent}」已下发到 36 件设备`);
});

/* ---------- 能耗滑杆 ---------- */
const energyBase = [
  { key: '空调与新风', base: 42, color: 'cyan' },
  { key: '照明系统', base: 24, color: 'blue' },
  { key: '厨房电器', base: 19, color: 'purple' },
  { key: '待机与安防', base: 15, color: 'amber' },
];
const sceneFactor = { home: 1, away: .42, sleep: .6, movie: 1.12 };
let level = 60;
function renderBars() {
  const total = energyBase.reduce((a, b) => a + b.base, 0);
  const factor = sceneFactor[currentScene] || 1;
  const items = energyBase.map((it) => ({
    ...it,
    kw: +(it.base / 100 * total * (level / 60) * factor * .057).toFixed(2),
    pct: Math.round(it.base * (level / 60) * factor),
  }));
  const sum = items.reduce((a, b) => a + b.kw, 0);
  $('#energyBars').innerHTML = items.map((it, i) => `
    <div class="bar-row"><span>${it.key}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, it.pct)}%"></div></div><span class="bar-val">${it.kw} kW</span></div>`).join('');
  const labels = ['节能模式', '标准模式', '舒适模式', '全开模式'];
  $('#levelLabel').textContent = `${labels[Math.min(3, Math.floor((level - 10) / 23))]} · ${level}%`;
  const tips = [
    '空调占比较高，调高 1℃ 约可省 ¥18/月',
    '当前为标准模式，栖屋已自动避开峰电时段',
    '舒适模式下照明柔和度提升，注意夜间用眼',
    '全开模式较标准模式多耗约 62%，建议按需开启',
  ];
  $('#energyTip').textContent = tips[Math.min(3, Math.floor((level - 10) / 23))];
  return sum;
}
function recomputeEnergy() {
  const power = renderBars();
  const animateNum = (el, target, decimals) => {
    const from = parseFloat(el.textContent) || 0;
    if (REDUCED) { el.textContent = target.toFixed(decimals); return; }
    const t0 = performance.now(), dur = 400;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = (from + (target - from) * (1 - Math.pow(1 - p, 3))).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };
  animateNum($('#powerKw'), Math.max(.4, power), 1);
  animateNum($('#todayKwh'), 7.2 + power * 4.8, 1);
  animateNum($('#monthFee'), 96 + power * 72, 0);
  animateNum($('#saveRate'), Math.max(5, Math.round(32 - level * .13)), 0);
  const ring = $('.meter-ring');
  ring.style.background = `radial-gradient(circle,#122b3e 58%,transparent 60%),conic-gradient(var(--cyan) 0 ${Math.min(350, level * 3.4)}deg,rgba(140,180,230,.14) ${Math.min(350, level * 3.4)}deg 360deg)`;
}
$('#energyRange').addEventListener('input', (e) => { level = +e.target.value; recomputeEnergy(); });

/* ---------- 设备卡片 ---------- */
const devices = [
  { ico: '💡', name: '客厅主灯', room: '客厅 · 智能调光', on: true },
  { ico: '❄️', name: '中央空调', room: '全屋 · 制冷 26℃', on: true },
  { ico: '🪟', name: '电动窗帘', room: '客厅 · 开合 60%', on: true },
  { ico: '🔐', name: '智能门锁', room: '玄关 · 已上锁', on: true },
  { ico: '📷', name: '门口摄像头', room: '室外 · 24h 录制', on: true },
  { ico: '💧', name: '花园滴灌', room: '阳光房 · 定时中', on: true },
  { ico: '🔊', name: '背景音响', room: '客厅 · 待机', on: false },
  { ico: '🕯️', name: '香薰灯', room: '主卧 · 待机', on: false },
];
function renderDevices() {
  $('#deviceGrid').innerHTML = devices.map((d, i) => `
    <button class="dev-card ${d.on ? '' : 'off'}" data-i="${i}" type="button" aria-pressed="${d.on}">
      <span class="dev-ico">${d.ico}</span><span class="dev-info"><b>${d.name}</b><small>${d.room}</small></span><span class="dev-switch"></span>
    </button>`).join('');
  updateDevCount();
}
function updateDevCount() {
  const on = devices.filter((d) => d.on).length;
  $('#onCount').textContent = on;
  $('#offCount').textContent = devices.length - on;
}
$('#deviceGrid').addEventListener('click', (e) => {
  const card = e.target.closest('.dev-card'); if (!card) return;
  const d = devices[+card.dataset.i];
  d.on = !d.on;
  card.classList.toggle('off', !d.on);
  card.setAttribute('aria-pressed', String(d.on));
  updateDevCount();
  recomputeEnergy();
  toast(`「${d.name}」已${d.on ? '开启' : '关闭'}`);
});

/* ---------- 预约表单 ---------- */
$('#ctaForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#ctaName'), phone = $('#ctaPhone'), msg = $('#formMsg');
  name.classList.remove('err'); phone.classList.remove('err'); msg.classList.remove('err');
  if (!name.value.trim()) { name.classList.add('err'); msg.textContent = '请先填写您的称呼'; msg.classList.add('err'); name.focus(); return; }
  if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) { phone.classList.add('err'); msg.textContent = '请输入正确的 11 位手机号'; msg.classList.add('err'); phone.focus(); return; }
  msg.textContent = `已收到，${name.value.trim()}！勘测顾问将在 30 分钟内与您联系。`;
  $('#ctaForm').reset();
});

/* ---------- 全局 ---------- */
function countUp() {
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    if (REDUCED) { el.textContent = target >= 1000 ? target.toLocaleString() + '+' : target; return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(el);
        const t0 = performance.now(), dur = 1200;
        (function step(t) {
          const p = Math.min(1, (t - t0) / dur);
          const v = target * (1 - Math.pow(1 - p, 3));
          el.textContent = target % 1 ? v.toFixed(2) : Math.round(v) + (target >= 1000 ? '+' : '');
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: .4 });
    io.observe(el);
  });
}
function initGlobal() {
  const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
}
renderDevices();
applyScene('home');
countUp();
initGlobal();
