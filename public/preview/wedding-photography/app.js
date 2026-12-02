/* 白纱纪 BlancVeil · 婚纱摄影工作室落地页 demo（全部数据为虚构） */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toastless() {}
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

/* ---------- 花瓣雨 ---------- */
(function petals() {
  if (REDUCED) return;
  const box = $('#petals');
  const N = window.innerWidth < 720 ? 10 : 18;
  for (let i = 0; i < N; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.setProperty('--sz', (8 + Math.random() * 10).toFixed(0) + 'px');
    p.style.setProperty('--dur', (9 + Math.random() * 8).toFixed(1) + 's');
    p.style.setProperty('--delay', (-Math.random() * 14).toFixed(1) + 's');
    p.style.setProperty('--sway', (Math.random() * 120 - 60).toFixed(0) + 'px');
    box.appendChild(p);
  }
})();

/* ---------- 金色光标 ---------- */
(function glow() {
  if (REDUCED || matchMedia('(hover: none)').matches) return;
  const glow = $('#glowCursor');
  let x = -999, y = -999, cx = x, cy = y;
  document.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; });
  (function loop() {
    cx += (x - cx) * 0.12; cy += (y - cy) * 0.12;
    glow.style.left = cx + 'px'; glow.style.top = cy + 'px';
    requestAnimationFrame(loop);
  })();
})();

/* ---------- 导航 ---------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 30), { passive: true });
nav.classList.toggle('scrolled', scrollY > 30);
$('#navBurger').addEventListener('click', () => $('#navLinks').classList.toggle('open'));
$$('#navLinks a').forEach((a) => a.addEventListener('click', () => $('#navLinks').classList.remove('open')));

/* ---------- 入场动画 + 数字滚动 ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    io.unobserve(en.target);
  });
}, { threshold: 0.15 });
$$('.reveal').forEach((el) => io.observe(el));

const statIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    const target = +el.dataset.count;
    if (REDUCED) { el.textContent = target.toLocaleString(); statIO.unobserve(el); return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 1600);
      el.textContent = Math.round(target * easeOut(p)).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    statIO.unobserve(el);
  });
}, { threshold: 0.5 });
$$('[data-count]').forEach((el) => statIO.observe(el));

/* ---------- 客片画廊 ---------- */
const galData = [
  { cat: 'indoor', scene: 'scene-indoor', tag: '室内光影', title: '晨光白纱系列', sub: '陆小姐 & 周先生 · 主婚纱' },
  { cat: 'travel', scene: 'scene-travel', tag: '旅拍远方', title: '洱海日出之约', sub: '温先生 & 林小姐 · 大理' },
  { cat: 'chinese', scene: 'scene-chinese', tag: '中式囍韵', title: '凤凰披囍服', sub: '苏小姐 & 陈先生 · 明制' },
  { cat: 'forest', scene: 'scene-forest', tag: '森系呼吸', title: '苔藓与松涛', sub: '叶小姐 & 何先生 · 植物园' },
  { cat: 'indoor', scene: 'scene-indoor', tag: '室内光影', title: '油画布光肖像', sub: '许小姐 & 郑先生 · 复古棚' },
  { cat: 'travel', scene: 'scene-travel', tag: '旅拍远方', title: '荒漠星河之下', sub: '倪先生 & 孟小姐 · 中卫' },
  { cat: 'chinese', scene: 'scene-chinese', tag: '中式囍韵', title: '秀禾金丝嫁衣', sub: '秦小姐 & 任先生 · 新中式' },
  { cat: 'forest', scene: 'scene-forest', tag: '森系呼吸', title: '薄雾溪谷漫步', sub: '甘先生 & 季小姐 · 莫干山' },
];
function renderGallery() {
  $('#galGrid').innerHTML = galData.map((g) => `
    <div class="gal-item" data-cat="${g.cat}">
      <div class="gal-scene ${g.scene}"></div>
      <span class="gal-tag">${g.tag}</span>
      <div class="gal-label"><b>${g.title}</b><small>${g.sub}</small></div>
    </div>`).join('');
}
renderGallery();
$('#galFilter').addEventListener('click', (e) => {
  const btn = e.target.closest('button'); if (!btn) return;
  $$('#galFilter button').forEach((b) => b.classList.toggle('active', b === btn));
  const cat = btn.dataset.cat;
  $$('.gal-item').forEach((item) => {
    const show = cat === 'all' || item.dataset.cat === cat;
    if (show) {
      item.classList.remove('hide');
      item.style.animation = 'none';
      if (!REDUCED) {
        requestAnimationFrame(() => {
          item.style.animation = 'fadeUp .5s cubic-bezier(.2,.7,.2,1)';
        });
      }
    } else {
      item.classList.add('hide');
    }
  });
});

/* ---------- 套餐卡联动 ---------- */
let selectedPkg = '倾心套餐';
$$('.pkg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedPkg = btn.dataset.pkg;
    $$('#pkgTabs button').forEach((b) => b.classList.toggle('active', b.dataset.pkg === selectedPkg));
  });
});
$('#pkgTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('button'); if (!btn) return;
  selectedPkg = btn.dataset.pkg;
  $$('#pkgTabs button').forEach((b) => b.classList.toggle('active', b === btn));
});

/* ---------- 档期迷你日历 ---------- */
const bookedDays = {
  '2027-1': [2, 9, 17, 24],
  '2027-2': [6, 14, 20],
  '2027-3': [7, 13, 21, 28],
  '2027-4': [4, 10, 18, 24],
  '2027-5': [1, 2, 8, 15],
};
let calYear = 2027, calMonth = 1; // 2027 年 1-5 月（春季档期）
let pickedDate = null;
const monthNames = ['1 月', '2 月', '3 月', '4 月', '5 月'];
function renderCal() {
  const key = `${calYear}-${calMonth}`;
  const full = bookedDays[key] || [];
  const first = new Date(calYear, calMonth - 1, 1);
  const firstDow = (first.getDay() + 6) % 7; // 周一为 0
  const daysInMonth = new Date(calYear, calMonth, 0).getDate();
  const today = new Date();
  let cells = '';
  for (let i = 0; i < firstDow; i++) cells += '<button type="button" class="cal-day blank" tabindex="-1"></button>';
  for (let d = 1; d <= daysInMonth; d++) {
    const dow = (firstDow + d - 1) % 7;
    const isWeekend = dow >= 5;
    const isFull = full.includes(d);
    const isToday = today.getFullYear() === calYear && today.getMonth() + 1 === calMonth && today.getDate() === d;
    const isPicked = pickedDate && pickedDate.y === calYear && pickedDate.m === calMonth && pickedDate.d === d;
    cells += `<button type="button" class="cal-day ${isWeekend && !isFull ? 'weekend' : ''} ${isFull ? 'full' : ''} ${isPicked ? 'picked' : ''} ${isToday ? 'today-mark' : ''}" data-d="${d}" ${isFull ? 'disabled' : ''}>${d}</button>`;
  }
  $('#miniCal').innerHTML = `
    <div class="cal-head"><b>2027 年 ${monthNames[calMonth - 1]}</b>
      <div class="cal-nav">
        <button type="button" id="calPrev" ${calMonth === 1 ? 'disabled' : ''}>‹</button>
        <button type="button" id="calNext" ${calMonth === 5 ? 'disabled' : ''}>›</button>
      </div>
    </div>
    <div class="cal-dows">${['一', '二', '三', '四', '五', '六', '日'].map((d) => `<span>${d}</span>`).join('')}</div>
    <div class="cal-days">${cells}</div>`;
  $('#calPrev')?.addEventListener('click', () => { if (calMonth > 1) { calMonth--; renderCal(); } });
  $('#calNext')?.addEventListener('click', () => { if (calMonth < 5) { calMonth++; renderCal(); } });
}
renderCal();
$('#miniCal').addEventListener('click', (e) => {
  const btn = e.target.closest('.cal-day:not(.blank):not(.full)');
  if (!btn) return;
  pickedDate = { y: calYear, m: calMonth, d: +btn.dataset.d };
  $('#fDate').value = `2027-${calMonth}-${btn.dataset.d}`;
  $('#errDate').textContent = '';
  renderCal();
});

/* ---------- 表单校验 ---------- */
$('#fPhone').addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 11);
});
$('#bookForm').addEventListener('submit', (e) => {
  e.preventDefault();
  let ok = true;
  const name = $('#fName').value.trim();
  const phone = $('#fPhone').value.trim();
  if (!name) {
    $('#errName').textContent = '请填写您的称呼'; $('#fName').classList.add('invalid'); ok = false;
  } else { $('#errName').textContent = ''; $('#fName').classList.remove('invalid'); }
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    $('#errPhone').textContent = '请填写 11 位有效手机号'; $('#fPhone').classList.add('invalid'); ok = false;
  } else { $('#errPhone').textContent = ''; $('#fPhone').classList.remove('invalid'); }
  if (!pickedDate) {
    $('#errDate').textContent = '请在日历上选择期望拍摄日期'; ok = false;
  } else $('#errDate').textContent = '';
  if (!ok) return;
  const btn = $('#submitBtn');
  btn.disabled = true; btn.textContent = '正在查询档期…';
  setTimeout(() => {
    btn.textContent = '✓ 已收到您的查询';
    $('#formOk').hidden = false;
    $('#formOk').innerHTML = `${name}，已为您锁定 <b>2027 年 ${pickedDate.m} 月 ${pickedDate.d} 日</b>「${selectedPkg}」的候选档期。<br>顾问 棠棠 将在 2 小时内致电 ${phone.slice(0, 3)}****${phone.slice(7)} 与您确认细节。`;
  }, 900);
});
