/* ===== 铁馆 FITLAB ===== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toastWrap').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = '.3s'; setTimeout(() => el.remove(), 320); }, 2000);
}

/* ---------- 导航 ---------- */
const header = $('#siteHeader');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#burger').addEventListener('click', () => $('#mobileNav').classList.toggle('open'));
$$('#mobileNav a').forEach((a) => a.addEventListener('click', () => $('#mobileNav').classList.remove('open')));

/* ---------- 跑马灯复制 ---------- */
const ticker = $('#tickerIn');
ticker.innerHTML += ticker.innerHTML;

/* ---------- 数字滚动 ---------- */
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    countIO.unobserve(en.target);
    const el = en.target, target = +el.dataset.count;
    if (reduced) { el.textContent = target.toLocaleString(); return; }
    const t0 = performance.now();
    (function tick(t) {
      const k = Math.min(1, (t - t0) / 1400);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: .5 });
$$('[data-count]').forEach((el) => countIO.observe(el));

/* ---------- 课程表 ---------- */
const WEEK = [
  { day: '周一', en: 'MON', classes: [
    { time: '07:00', dur: '60min', name: '晨间唤醒体能', coach: '老K', intensity: 2, cap: 12, booked: 9 },
    { time: '12:15', dur: '45min', name: '午休极速燃脂', coach: 'Vivian', intensity: 4, cap: 16, booked: 16 },
    { time: '19:30', dur: '75min', name: '力量举基础班', coach: '大熊', intensity: 3, cap: 10, booked: 6 },
  ]},
  { day: '周二', en: 'TUE', classes: [
    { time: '07:00', dur: '60min', name: '壶铃流动训练', coach: 'Vivian', intensity: 3, cap: 12, booked: 7 },
    { time: '18:30', dur: '60min', name: '上肢推举专项', coach: '大熊', intensity: 4, cap: 10, booked: 8 },
    { time: '20:00', dur: '60min', name: '核心与稳定', coach: '小舟', intensity: 2, cap: 14, booked: 5 },
  ]},
  { day: '周三', en: 'WED', classes: [
    { time: '12:15', dur: '45min', name: '午休极速燃脂', coach: 'Vivian', intensity: 4, cap: 16, booked: 11 },
    { time: '19:30', dur: '90min', name: '硬拉技术工坊', coach: '老K', intensity: 4, cap: 8, booked: 8 },
  ]},
  { day: '周四', en: 'THU', classes: [
    { time: '07:00', dur: '60min', name: '晨间唤醒体能', coach: '小舟', intensity: 2, cap: 12, booked: 4 },
    { time: '18:30', dur: '60min', name: '下肢深蹲专项', coach: '大熊', intensity: 4, cap: 10, booked: 9 },
    { time: '20:00', dur: '60min', name: '柔韧与拉伸', coach: 'Vivian', intensity: 1, cap: 16, booked: 6 },
  ]},
  { day: '周五', en: 'FRI', classes: [
    { time: '12:15', dur: '45min', name: '午休极速燃脂', coach: 'Vivian', intensity: 4, cap: 16, booked: 13 },
    { time: '19:30', dur: '75min', name: '力量举基础班', coach: '老K', intensity: 3, cap: 10, booked: 7 },
  ]},
  { day: '周六', en: 'SAT', classes: [
    { time: '10:00', dur: '90min', name: '周末力量大课', coach: '大熊', intensity: 5, cap: 14, booked: 12 },
    { time: '14:00', dur: '60min', name: '零基础入门班', coach: '小舟', intensity: 2, cap: 12, booked: 10 },
    { time: '16:00', dur: '60min', name: '体能循环挑战', coach: '老K', intensity: 5, cap: 16, booked: 9 },
  ]},
  { day: '周日', en: 'SUN', classes: [
    { time: '10:30', dur: '60min', name: '柔韧与拉伸', coach: 'Vivian', intensity: 1, cap: 16, booked: 8 },
    { time: '15:00', dur: '90min', name: '硬拉技术工坊', coach: '老K', intensity: 4, cap: 8, booked: 5 },
  ]},
];
// JS getDay(): 0=周日 ... 6=周六 → WEEK 索引：周一=0
const todayIdx = (new Date().getDay() + 6) % 7;
const dayTabs = $('#dayTabs');
const classList = $('#classList');
const myBookings = new Set();

dayTabs.innerHTML = WEEK.map((d, i) => `
  <button class="day-tab${i === todayIdx ? ' active today' : ''}" data-day="${i}" role="tab">
    ${d.day}<small>${d.en}</small>
  </button>`).join('');

function classKey(dayIdx, ci) { return `${dayIdx}-${ci}`; }

function renderClasses(dayIdx) {
  const d = WEEK[dayIdx];
  if (!d.classes.length) {
    classList.innerHTML = `<div class="empty-day">今天场馆休息整理，自由力量区照常 24 小时开放。</div>`;
    return;
  }
  classList.innerHTML = d.classes.map((c, ci) => {
    const full = c.booked >= c.cap;
    const mine = myBookings.has(classKey(dayIdx, ci));
    return `
    <div class="class-row" style="animation-delay:${ci * 70}ms">
      <div class="class-time">${c.time}<small>${c.dur}</small></div>
      <div class="class-info"><b>${c.name}</b><small>教练 ${c.coach} · 满 ${c.cap} 人开班</small></div>
      <div class="class-intensity" title="强度 ${c.intensity}/5">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= c.intensity ? 'on' : ''}"></i>`).join('')}</div>
      <div class="cap class-cap">${c.booked}/${c.cap} 人</div>
      <button class="class-book${full && !mine ? ' full' : ''}${mine ? ' booked' : ''}" data-day="${dayIdx}" data-ci="${ci}">
        ${mine ? '已预约 ✓' : full ? '已满员' : '预约'}
      </button>
    </div>`;
  }).join('');
}

dayTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.day-tab');
  if (!btn) return;
  $$('.day-tab').forEach((t) => t.classList.toggle('active', t === btn));
  renderClasses(+btn.dataset.day);
});
classList.addEventListener('click', (e) => {
  const btn = e.target.closest('.class-book');
  if (!btn || btn.classList.contains('full')) return;
  const key = classKey(+btn.dataset.day, +btn.dataset.ci);
  const c = WEEK[+btn.dataset.day].classes[+btn.dataset.ci];
  if (myBookings.has(key)) {
    myBookings.delete(key);
    c.booked -= 1;
    toast(`已取消「${c.name}」的预约`);
  } else {
    myBookings.add(key);
    c.booked += 1;
    toast(`已预约 ${WEEK[+btn.dataset.day].day} ${c.time}「${c.name}」`);
  }
  renderClasses(+btn.dataset.day);
});
renderClasses(todayIdx);

/* ---------- 教练 ---------- */
const COACHES = [
  { name: '大熊', emoji: '🐻', spec: 'POWERLIFTING', desc: '力量举三项总成绩 620kg，专治各种「硬拉腰疼」。上课话不多，保护的手永远比你的杠铃先到。', marks: ['NSCA-CSCS', '执教 9 年'] },
  { name: 'Vivian', emoji: '🦊', spec: 'HIIT / 体能', desc: '前 CrossFit 半决赛选手，燃脂课号称「国贸第一魔鬼」。但拉伸课上又温柔得判若两人。', marks: ['ACE-CPT', '执教 7 年'] },
  { name: '老K', emoji: '🐺', spec: '力量技术', desc: '举重队退役，最擅长把复杂动作拆成三步口诀。硬拉技术工坊一座难求，建议提前一周约。', marks: ['国职高级', '执教 11 年'] },
  { name: '小舟', emoji: '🐰', spec: '零基础入门', desc: '专门带「第一次进健身房」的会员。自创 4 周入门路径，让社恐也能安心练完第一堂课。', marks: ['NSCA-CPT', '执教 5 年'] },
];
$('#coachGrid').innerHTML = COACHES.map((c) => `
  <div class="ccard reveal">
    <span class="c-avatar">${c.emoji}</span>
    <h4>${c.name}</h4>
    <span class="c-spec">${c.spec}</span>
    <p>${c.desc}</p>
    <div class="c-marks">${c.marks.map((m) => `<span>${m}</span>`).join('')}</div>
  </div>`).join('');

/* ---------- 价格 ---------- */
const PLANS = [
  {
    name: '体验周卡', desc: '先试试，再决定', monthly: 9.9, yearly: 9.9, fixed: true, hot: false,
    note: '一次性 · 每人限购一次',
    feats: [['7 天不限次进出', 1], ['全部团课随便上', 1], ['一次免费体态评估', 1], ['专属训练计划', 0], ['guest 带朋友 1 次', 0]],
  },
  {
    name: '标准会籍', desc: '大多数人的选择', monthly: 268, yearly: 214, hot: true,
    note: '',
    feats: [['24 小时不限次进出', 1], ['全部团课随便上', 1], ['每月一次体态评估', 1], ['专属训练计划', 1], ['三家门店通用', 1]],
  },
  {
    name: '铁人年卡', desc: '练出来的都是狠人', monthly: 218, yearly: 174, hot: false,
    note: '一次签约 12 个月',
    feats: [['标准会籍全部权益', 1], ['每月 2 节私教课', 1], ['训练计划每 4 周更新', 1], ['guest 带朋友 4 次/月', 1], ['比赛报名内部通道', 1]],
  },
];
let billing = 'monthly';
const planGrid = $('#planGrid');
const btInk = $('#btInk');

function moveBtInk(btn) {
  btInk.style.width = btn.offsetWidth + 'px';
  btInk.style.transform = `translateX(${btn.offsetLeft - 5}px)`;
}
function renderPlans() {
  planGrid.innerHTML = PLANS.map((p) => {
    const price = p.fixed ? p.monthly : p[billing];
    const note = p.fixed ? p.note
      : billing === 'yearly'
        ? `年付合计 ¥${Math.round(price * 12)} · 已省 ¥${Math.round((p.monthly - price) * 12)}`
        : `切换年付每月省 ¥${Math.round(p.monthly - p.yearly)}`;
    return `
    <div class="plan${p.hot ? ' hot' : ''}">
      ${p.hot ? '<span class="hot-tag">最受欢迎</span>' : ''}
      <h3>${p.name}</h3>
      <p class="p-desc">${p.desc}</p>
      <div class="p-price"><b>¥${price % 1 ? price.toFixed(1) : price}</b><span> / 月</span></div>
      <p class="p-note">${note}</p>
      <ul>${p.feats.map(([f, ok]) => `<li class="${ok ? '' : 'no'}">${f}</li>`).join('')}</ul>
      <button class="btn ${p.hot ? 'btn-neon' : 'btn-ghost'} p-btn" data-plan="${p.name}">${p.fixed ? '9.9 元开练' : '立即开通'}</button>
    </div>`;
  }).join('');
}
$('.billing-toggle').addEventListener('click', (e) => {
  const btn = e.target.closest('.bt-opt');
  if (!btn) return;
  billing = btn.dataset.billing;
  $$('.bt-opt').forEach((b) => b.classList.toggle('active', b === btn));
  moveBtInk(btn);
  renderPlans();
});
planGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.p-btn');
  if (btn) toast(`演示页 ·「${btn.dataset.plan}」开通流程待接入`);
});
addEventListener('resize', () => moveBtInk($('.bt-opt.active')));
renderPlans();
moveBtInk($('.bt-opt.active'));
setTimeout(() => moveBtInk($('.bt-opt.active')), 300);

/* ---------- BMI 计算器 ---------- */
const ARC_LEN = 276;
const gaugeArc = $('#gaugeArc');
const needle = $('#gaugeNeedle');
const bmiNumber = $('#bmiNumber');
const bmiLabel = $('#bmiLabel');
const bmiAdvice = $('#bmiAdvice');
const bmiVerdict = $('#bmiVerdict');

const BMI_BANDS = [
  { max: 18.5, key: 'thin', color: '#38bdf8', label: '体重偏低', advice: '建议：以增肌为目标，每周 3 次力量训练 + 每公斤体重 1.6g 蛋白质。推荐「零基础入门班」，先把动作模式打牢。' },
  { max: 24, key: 'fit', color: '#c8f31d', label: '标准范围', advice: '建议：保持得不错！可以追求更高目标 —— 力量举基础班或体能循环挑战，把「标准」练成「强壮」。' },
  { max: 28, key: 'over', color: '#ff5a1f', label: '超重', advice: '建议：力量 + 有氧组合拳效果最好。每周 2 次午休极速燃脂 + 1 次力量课，三个月腰围通常能小 5cm 以上。' },
  { max: 99, key: 'fat', color: '#ef4444', label: '肥胖', advice: '建议：先从低冲击开始，避免跑步伤膝。柔韧拉伸 + 壶铃流动 + 饮食记录，到店可免费做一次完整体态评估。' },
];

function calcBMI() {
  const h = parseFloat($('#bmiHeight').value);
  const w = parseFloat($('#bmiWeight').value);
  if (!h || !w || h < 100 || h > 230 || w < 25 || w > 250) {
    bmiNumber.textContent = '--.-';
    bmiNumber.style.color = '';
    bmiLabel.textContent = '等待输入';
    gaugeArc.style.strokeDashoffset = ARC_LEN;
    needle.style.transform = 'rotate(-90deg)';
    bmiVerdict.innerHTML = '输入身高体重，仪表实时出结果 →';
    $$('.bmi-scale span').forEach((s) => s.classList.remove('hit'));
    bmiAdvice.textContent = 'BMI = 体重(kg) ÷ 身高²(m)，是WHO 推荐的初筛指标。';
    return;
  }
  const bmi = w / Math.pow(h / 100, 2);
  const clamped = Math.min(35, Math.max(15, bmi));
  const ratio = (clamped - 15) / 20;
  const band = BMI_BANDS.find((b) => bmi < b.max);
  bmiNumber.textContent = bmi.toFixed(1);
  bmiNumber.style.color = band.color;
  bmiLabel.textContent = band.label;
  bmiLabel.style.color = band.color;
  gaugeArc.style.strokeDashoffset = ARC_LEN * (1 - ratio);
  gaugeArc.style.stroke = band.color;
  gaugeArc.style.filter = `drop-shadow(0 0 8px ${band.color}88)`;
  needle.style.transform = `rotate(${-90 + ratio * 180}deg)`;
  $$('.bmi-scale span').forEach((s) => s.classList.toggle('hit', s.dataset.range === band.key));
  bmiAdvice.textContent = band.advice;
  bmiVerdict.innerHTML = `你的 BMI 是 <b>${bmi.toFixed(1)}</b>，属于「${band.label}」。`;
}
$('#bmiHeight').addEventListener('input', calcBMI);
$('#bmiWeight').addEventListener('input', calcBMI);

/* ---------- 打卡热力图 ---------- */
// 确定性伪随机
function seededRandom(seed) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
const rand = seededRandom(42);
const WEEKS = 16;
const heatData = [];
for (let w = 0; w < WEEKS; w++) {
  const week = [];
  for (let d = 0; d < 7; d++) {
    // 前期稀疏、后期变勤，周末略高
    const base = 0.18 + (w / WEEKS) * 0.5 + (d >= 5 ? 0.12 : 0);
    const r = rand();
    let level = 0;
    if (r < base) level = r < base * 0.3 ? 4 : r < base * 0.55 ? 3 : r < base * 0.8 ? 2 : 1;
    week.push(level);
  }
  heatData.push(week);
}
const PARTS = ['胸 + 三头', '背 + 二头', '腿 + 核心', '肩 + 手臂', '体能循环', '拉伸恢复', '全身力量'];
const heatGrid = $('#heatGrid');
const today = new Date();
const cells = [];
heatData.forEach((week, wi) => {
  week.forEach((level, di) => {
    const cell = document.createElement('span');
    cell.className = `heat-cell l${level}`;
    const date = new Date(today);
    date.setDate(date.getDate() - ((WEEKS - 1 - wi) * 7 + (6 - di)));
    cell.dataset.date = `${date.getMonth() + 1}月${date.getDate()}日`;
    cell.dataset.level = level;
    if (level > 0) cell.dataset.part = PARTS[(wi * 7 + di) % PARTS.length];
    heatGrid.appendChild(cell);
    cells.push(cell);
  });
});

// 统计
const totalSessions = cells.reduce((s, c) => s + (+c.dataset.level > 0 ? 1 : 0), 0);
$('#heatTotal').textContent = totalSessions;
const weeklyCounts = heatData.map((wk) => wk.filter((l) => l > 0).length);
let streak = 0, maxStreak = 0;
weeklyCounts.forEach((n) => { streak = n >= 2 ? streak + 1 : 0; maxStreak = Math.max(maxStreak, streak); });
$('#heatStreak').textContent = maxStreak;
$('#heatRate').textContent = Math.round((weeklyCounts.filter((n) => n >= 2).length / WEEKS) * 100) + '%';

// 悬浮提示
const heatTip = $('#heatTip');
const heatCard = $('.heat-card');
heatGrid.addEventListener('mouseover', (e) => {
  const cell = e.target.closest('.heat-cell');
  if (!cell) return;
  const level = +cell.dataset.level;
  heatTip.innerHTML = level
    ? `<b>${cell.dataset.date}</b><br>训练：${cell.dataset.part}<br>强度 ${'●'.repeat(level)}${'○'.repeat(4 - level)}`
    : `<b>${cell.dataset.date}</b><br>休息日`;
  heatTip.hidden = false;
  const cr = heatCard.getBoundingClientRect();
  const er = cell.getBoundingClientRect();
  heatTip.style.left = Math.min(cr.width - 170, Math.max(0, er.left - cr.left - 40)) + 'px';
  heatTip.style.top = (er.top - cr.top - heatTip.offsetHeight - 10) + 'px';
});
heatGrid.addEventListener('mouseleave', () => { heatTip.hidden = true; });

/* ---------- 滚动显现 ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('visible');
    io.unobserve(en.target);
  });
}, { threshold: .12 });
$$('.reveal').forEach((el) => io.observe(el));
