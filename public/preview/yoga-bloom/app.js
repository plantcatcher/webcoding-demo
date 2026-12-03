const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}
function observeReveal() {
  const io = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .08 });
  $$('.three-col article,.class-card,.studio-layout,.book-card').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

const classes = [
  { name: '晨光流瑜伽', icon: '🌅', color: '#f7ead6', level: '入门', goal: '舒展', time: '周二 / 周四 07:00', price: 0, desc: '用 40 分钟把睡僵的身体叫醒，节奏缓慢，结束后有一杯温热的桂花乌龙。' },
  { name: '肩颈修复', icon: '🧣', color: '#e4ede2', level: '入门', goal: '修复', time: '周一 / 周三 12:30', price: 129, desc: '针对久坐人群的斜方肌与胸椎，一节课后你会重新感觉到肩膀的存在。' },
  { name: '哈他基础', icon: '🪷', color: '#eae5f0', level: '入门', goal: '放松', time: '每日 10:00', price: 139, desc: '从呼吸到山式，把基础体式讲透。零基础完全跟得上，老师会走到你身边。' },
  { name: '阴瑜伽', icon: '🌙', color: '#dfe8ee', level: '进阶', goal: '放松', time: '周五 19:30', price: 159, desc: '每个体式停留 3—5 分钟，在安静中让筋膜慢慢松开。带毯子和眼枕来就好。' },
  { name: '流瑜伽进阶', icon: '🔥', color: '#f3e0d8', level: '进阶', goal: '塑形', time: '周二 / 周六 18:30', price: 169, desc: '串联流畅、有挑战但不逞强。适合已规律练习三个月以上的同学。' },
  { name: '睡前修复', icon: '✨', color: '#ece8da', level: '入门', goal: '修复', time: '每日 20:30', price: 119, desc: '靠墙倒置、婴儿式与呼吸，帮你把一天的紧绷留在教室里。' },
];
$('#clsSelect').innerHTML = classes.map(c => `<option>${c.name}</option>`).join('');
let activeFilter = '全部';
const filters = ['全部', '入门', '进阶', '放松', '修复', '塑形'];
$('#filters').innerHTML = filters.map(f => `<button class="${f === activeFilter ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
function renderClasses() {
  $('#classGrid').innerHTML = classes.map((c, i) => `
    <article class="class-card ${(activeFilter === '全部' || c.level === activeFilter || c.goal === activeFilter) ? '' : 'hide'}" data-i="${i}">
      <div class="class-icon" style="background:${c.color}">${c.icon}</div>
      <h3>${c.name}</h3><p>${c.desc}</p>
      <div class="class-meta"><span>${c.level}</span><span>${c.goal}</span><span>${c.time}</span></div>
      <div class="class-foot"><b>${c.price ? '¥' + c.price : '免费'}</b><span>${c.price ? '/ 节 · 预约体验 →' : '首次体验 →'}</span></div>
    </article>`).join('');
}
renderClasses();
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  activeFilter = b.dataset.f;
  $$('#filters button').forEach(x => x.classList.toggle('active', x === b));
  renderClasses();
});
$('#classGrid').addEventListener('click', e => {
  const card = e.target.closest('.class-card'); if (!card) return;
  $('#clsSelect').value = classes[+card.dataset.i].name;
  $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  toast(`已选择「${classes[+card.dataset.i].name}」`);
});

const phases = [
  { name: '吸气', word: '吸 气', sec: 4, cls: 'inhale' },
  { name: '屏息', word: '屏 息', sec: 7, cls: 'inhale' },
  { name: '呼气', word: '呼 气', sec: 8, cls: 'exhale' },
];
let breathTimer = null, phaseIdx = 0, secLeft = 0, cycles = 0, running = false;
function updateBreath() {
  const p = phases[phaseIdx];
  $('#phaseName').textContent = p.name; $('#phaseCount').textContent = secLeft + 's';
  $('#breathWord').textContent = p.word;
  $('#cycleCount').textContent = `已完成 ${cycles} / 3 轮`;
  $('#breathRing').classList.toggle('inhale', p.cls === 'inhale');
  $('#breathRing').classList.toggle('exhale', p.cls === 'exhale');
}
function tick() {
  if (!running) return;
  secLeft--;
  if (secLeft <= 0) {
    phaseIdx++;
    if (phaseIdx >= phases.length) {
      phaseIdx = 0; cycles++;
      if (cycles >= 3) { stopBreath(true); return; }
    }
    secLeft = phases[phaseIdx].sec;
  }
  updateBreath();
}
function stopBreath(done = false) {
  running = false; clearInterval(breathTimer); breathTimer = null;
  $('#breathBtn').textContent = done ? '完成 ✓ 再来一轮' : '继续练习 ▶';
  $('#phaseName').textContent = done ? '练习完成' : '已暂停';
  $('#breathWord').textContent = done ? '🍃' : '暂 停';
  $('#breathRing').classList.remove('inhale', 'exhale');
  if (done) toast('三轮呼吸完成，感觉肩颈松一点了吗？');
}
function resetBreath() {
  stopBreath(); phaseIdx = 0; secLeft = 0; cycles = 0;
  $('#breathBtn').textContent = '开始练习 ▶'; $('#phaseCount').textContent = '—';
  $('#cycleCount').textContent = '已完成 0 / 3 轮'; $('#phaseName').textContent = '准备就绪';
  $('#breathWord').textContent = '吸 气';
}
$('#breathBtn').addEventListener('click', () => {
  if (running) { stopBreath(); return; }
  if (cycles >= 3) resetBreath();
  running = true;
  if (secLeft <= 0) secLeft = phases[phaseIdx].sec;
  $('#breathBtn').textContent = '暂停练习 ❚❚';
  updateBreath();
  breathTimer = setInterval(tick, 1000);
});
$('#resetBtn').addEventListener('click', resetBreath);
updateBreath();

const spots = [
  { b: '🪟 落地窗', s: '西侧整面落地窗，傍晚 5 点的光会刚好落在第三张垫子上。阴瑜伽课我们常关灯，只留窗外的天色。' },
  { b: '🕯️ 香薰角', s: '课前 20 分钟点雪松与佛手柑。如果对气味敏感，告诉老师，我们会换到无香区。' },
  { b: '🪴 42 盆绿植', s: '不是装饰，是学员送的。每盆都有名字，龟背竹叫「大福」，琴叶榕叫「站姿」。' },
  { b: '📚 小书架', s: '两百来本关于身体与呼吸的书，可以带走，下次还回来就好。' },
];
$('#spots').innerHTML = spots.map((s, i) => `<button class="spot ${i === 0 ? 'active' : ''}" data-i="${i}"><b>${s.b}</b><small>${s.s}</small></button>`).join('');
$('#spots').addEventListener('click', e => {
  const b = e.target.closest('.spot'); if (!b) return;
  $$('.spot').forEach(x => x.classList.toggle('active', x === b));
});

$('#bookForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#err');
  const name = f.name.value.trim(), phone = f.phone.value.trim();
  [f.name, f.phone, f.date].forEach(x => x.classList.remove('input-error'));
  let bad = null, msg = '';
  if (!name) { bad = f.name; msg = '请填写你的称呼'; }
  else if (!/^1[3-9]\d{9}$/.test(phone)) { bad = f.phone; msg = '请输入正确的 11 位手机号'; }
  else if (!f.date.value) { bad = f.date; msg = '请选择期望日期'; }
  if (bad) { bad.classList.add('input-error'); err.textContent = msg; bad.focus(); return; }
  err.textContent = '';
  const btn = f.querySelector('button'); btn.textContent = '正在为你留位…'; btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '预约成功 ✓'; btn.disabled = false;
    toast(`${name}，${f.cls.value} 已预约 · 我们明晚前联系你`);
    setTimeout(() => { btn.innerHTML = '预约免费体验 <span>→</span>'; f.reset(); }, 2200);
  }, reduce ? 0 : 800);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
observeReveal();
