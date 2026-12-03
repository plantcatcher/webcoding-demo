const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}
function animateNum(el, end, suffix = '') {
  if (reduce) { el.textContent = end + suffix; return; }
  const start = performance.now(), dur = 1100;
  const step = (t) => {
    const p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e).toLocaleString('zh-CN') + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function observeReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .1 });
  document.querySelectorAll('.service-card,.team-card,.growth-box,.book-card').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

const services = [
  { icon: '🩺', color: '#ffeadf', name: '儿童保健门诊', desc: '身高体重、发育评估、喂养指导，一次把家长最担心的都聊透。', tag: '0—6 岁', dept: '儿童保健' },
  { icon: '🌬️', color: '#e2f4ff', name: '呼吸过敏专科', desc: '咳嗽、哮喘、鼻炎的系统管理，雾化室里有动画和贴纸。', tag: '季节性高发', dept: '呼吸过敏' },
  { icon: '🦷', color: '#fff1d6', name: '儿童齿科', desc: '涂氟、窝沟封闭、行为诱导，先看动画再张嘴。', tag: '无痛优先', dept: '儿童齿科' },
  { icon: '🧠', color: '#eee7ff', name: '发育行为门诊', desc: '专注力、语言、社交发展评估，给家庭可执行的陪伴方案。', tag: '耐心评估', dept: '发育行为' },
  { icon: '🍼', color: '#dcf5ec', name: '新生儿随访', desc: '出院后 72 小时到家访视，黄疸、喂养、睡眠一站式答疑。', tag: '上门服务', dept: '新生儿随访' },
  { icon: '💉', color: '#ffe4e6', name: '疫苗与预防', desc: '接种计划提醒、留观区绘本角，打针也有仪式感。', tag: '预约免排队', dept: '疫苗接种' },
];
$('#serviceGrid').innerHTML = services.map((s, i) => `
  <article class="service-card" data-i="${i}">
    <div class="s-icon" style="background:${s.color}">${s.icon}</div>
    <h3>${s.name}</h3><p>${s.desc}</p>
    <div class="s-foot"><span>${s.tag}</span><span>了解详情 →</span></div>
  </article>`).join('');
$('#deptSelect').innerHTML = services.map(s => `<option>${s.dept}</option>`).join('') + '<option>综合咨询</option>';
$('#serviceGrid').addEventListener('click', (e) => {
  const card = e.target.closest('.service-card'); if (!card) return;
  const s = services[+card.dataset.i];
  $('#deptSelect').value = s.dept;
  $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  toast(`已为你选择「${s.name}」`);
});

const clouds = [
  { label: '候诊 4 人', icon: '🧸' }, { label: '诊室 22℃', icon: '🌡️' },
  { label: '动画：小熊刷牙', icon: '📺' }, { label: '候诊 6 人', icon: '🧸' },
  { label: '今日已看 38 人', icon: '✅' }, { label: '绘画角开放中', icon: '🎨' },
];
const positions = [[8, 12], [58, 8], [30, 45], [70, 52], [12, 72], [52, 78]];
function renderClouds() {
  $('#cloudSky').innerHTML = clouds.map((c, i) => `
    <button class="sky-cloud" style="left:${positions[i][0]}%;top:${positions[i][1]}%;animation-duration:${9 + i * 2}s;animation-delay:${-i * 3}s" data-i="${i}">
      <span class="tag">${c.icon} ${c.label}</span>
    </button>`).join('');
  const stats = [
    { n: 4 + Math.floor(Math.random() * 4), t: '当前候诊', s: '人' },
    { n: 22, t: '诊室温度', s: '℃' },
    { n: 38 + Math.floor(Math.random() * 6), t: '今日接诊', s: '人' },
  ];
  $('#cloudStats').innerHTML = stats.map(x => `<div><b>${x.n}${x.s}</b><span>${x.t}</span></div>`).join('');
  $('#cloudTime').textContent = new Date().toLocaleTimeString('zh-CN', { hour12: false });
}
renderClouds();
$('#cloudSky').addEventListener('click', (e) => {
  const cloud = e.target.closest('.sky-cloud'); if (!cloud) return;
  document.querySelectorAll('.sky-cloud').forEach(c => c.classList.remove('active'));
  cloud.classList.add('active');
  toast(cloud.querySelector('.tag').textContent);
});
setInterval(renderClouds, 6000);

const stages = [
  { max: 6, title: '新生儿期 · 0—6 个月', desc: '会追视人脸、发出咿呀声，俯卧能短暂抬头。', tip: '建议：每天 15 分钟俯卧练习，多和宝宝面对面说话。', tags: ['追视练习', '俯卧抬头', '黄疸随访'] },
  { max: 12, title: '婴儿期 · 7—12 个月', desc: '能独坐、会爬，开始理解「不可以」，认生明显。', tip: '建议：布置安全的爬行区，用绘本建立睡前仪式。', tags: ['辅食添加', '爬行探索', '睡眠仪式'] },
  { max: 36, title: '幼儿期 · 1—3 岁', desc: '走得稳、词汇量爆发，开始有强烈的主见。', tip: '建议：用选择题代替命令句，每天亲子共读 20 分钟。', tags: ['语言爆发', '如厕准备', '情绪管理'] },
  { max: 72, title: '学龄前 · 3—6 岁', desc: '能跑跳、会讲完整故事，同伴关系变得重要。', tip: '建议：保证每天 2 小时户外，关注视力与牙齿。', tags: ['视力筛查', '社交游戏', '牙齿涂氟'] },
  { max: 180, title: '学龄期 · 6—15 岁', desc: '身高稳步增长，自我意识增强，学业压力初现。', tip: '建议：每年记录生长曲线，睡眠不少于 9 小时。', tags: ['生长曲线', '体态关注', '心理支持'] },
];
function renderGrowth() {
  const m = +$('#ageRange').value;
  $('#ageVal').textContent = m >= 12 ? `${(m / 12).toFixed(m % 12 ? 1 : 0)} 岁` : `${m} 个月`;
  const s = stages.find(x => m <= x.max) || stages.at(-1);
  $('#mTitle').textContent = s.title; $('#mDesc').textContent = s.desc; $('#mTip').textContent = s.tip;
  $('#stageTags').innerHTML = s.tags.map(t => `<span>${t}</span>`).join('');
  const pct = Math.round(m / 180 * 100);
  $('#rulerFill').style.width = pct + '%'; $('#rulerMarker').style.left = pct + '%';
}
$('#ageRange').addEventListener('input', renderGrowth);
renderGrowth();

const team = [
  { n: '林一诺', role: '院长 · 儿童呼吸', initial: '林', c: 'linear-gradient(135deg,#ff9d8b,#ff6f7d)', bio: '孩子们叫她「听肺机的林阿姨」。擅长把哮喘管理讲成一场闯关游戏。', a: '12 年', b: '3.2k 家庭' },
  { n: '周小满', role: '儿童保健 · 发育评估', initial: '周', c: 'linear-gradient(135deg,#7fd4ea,#5aa8dc)', bio: '家庭教育硕士，最擅长对「我家孩子是不是慢了」说：先别急，我们一起看。', a: '9 年', b: '2.8k 家庭' },
  { n: '胡桃', role: '儿童齿科 · 行为诱导', initial: '胡', c: 'linear-gradient(135deg,#ffcf6b,#f5a742)', bio: '诊室里养了三只玩具恐龙，她说：先看恐龙刷牙，再轮到你。', a: '7 年', b: '1.9k 家庭' },
  { n: '阿布', role: '新生儿随访 · 上门访视', initial: '布', c: 'linear-gradient(135deg,#9ad9b6,#4fbf9b)', bio: '骑着小电动车跑遍滨江，包里永远有温水和小熊贴纸。', a: '6 年', b: '1.5k 宝宝' },
];
$('#teamGrid').innerHTML = team.map(t => `
  <article class="team-card">
    <div class="avatar" style="background:${t.c}">${t.initial}</div>
    <h3>${t.n}</h3><div class="role">${t.role}</div><p>${t.bio}</p>
    <div class="team-stats"><span><b>${t.a}</b>从业</span><span><b>${t.b}</b>服务</span></div>
  </article>`).join('');

$('#bookForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#formError');
  const name = f.name.value.trim(), phone = f.phone.value.trim();
  const fields = [f.name, f.phone, f.age, f.date];
  fields.forEach(x => x.classList.remove('input-error'));
  let bad = null, msg = '';
  if (!name) { bad = f.name; msg = '请填写家长称呼'; }
  else if (!/^1[3-9]\d{9}$/.test(phone)) { bad = f.phone; msg = '请输入正确的 11 位手机号'; }
  else if (!f.age.value || +f.age.value < 0 || +f.age.value > 216) { bad = f.age; msg = '请填写有效的孩子月龄'; }
  else if (!f.date.value) { bad = f.date; msg = '请选择就诊日期'; }
  if (bad) { bad.classList.add('input-error'); err.textContent = msg; bad.focus(); return; }
  err.textContent = '';
  const btn = f.querySelector('button'); btn.textContent = '正在送出…'; btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '预约成功 ✓'; btn.disabled = false;
    toast(`${name}，预约已提交 · 编号 CR${Math.floor(100000 + Math.random() * 900000)}`);
    setTimeout(() => { btn.innerHTML = '送出预约 <span>→</span>'; f.reset(); $('#deptSelect').value = '儿童保健'; }, 2200);
  }, reduce ? 0 : 800);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', (e) => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
document.querySelectorAll('[data-count]').forEach(el => observeCount(el));
function observeCount(el) {
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) { animateNum(el, +el.dataset.count, el.dataset.count === '49' ? '' : '+'); io.disconnect(); }
  }, { threshold: .5 });
  io.observe(el);
}
observeReveal();
