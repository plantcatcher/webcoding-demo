/* 墨言书法 · 书法工作室落地页 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 书体风格切换：同一句话五种写法 ---------- */
const styles = [
  { key: 'seal', name: '篆书', font: "'Ma Shan Zheng',cursive", meta: '线条圆匀，藏锋起笔。写字像在描一根不断气的丝线，<b>《峄山碑》</b>是这个字体的标准答案。', color: '#f6f1e4' },
  { key: 'clerical', name: '隶书', font: "'ZCOOL XiaoWei',serif", meta: '蚕头燕尾，一波三折。横画收笔微微上挑，<b>《曹全碑》</b>的秀逸最适合作入门。', color: '#f6f1e4' },
  { key: 'regular', name: '楷书', font: "'Noto Serif SC',serif", meta: '一笔一画，端正分明。先把「永」字的八种笔法练熟，<b>欧阳询</b>的严谨会帮你立住骨架。', color: '#f6f1e4' },
  { key: 'running', name: '行书', font: "'Ma Shan Zheng',cursive", meta: '笔断意连，牵丝往来。字与字之间有呼吸般的连带，<b>《兰亭序》</b>是绕不开的高峰。', color: '#e8cfa0' },
  { key: 'cursive', name: '草书', font: "'Ma Shan Zheng',cursive", meta: '删繁就简，一气呵成。看似狂放，实际每一笔都有出处，<b>《自叙帖》</b>是被膜拜的教科书。', color: '#f6f1e4' },
];
function initStyles() {
  $('#styleTabs').innerHTML = styles.map((s, i) => `<button type="button" data-i="${i}" class="${i === 0 ? 'active' : ''}">${s.name}</button>`).join('');
  function show(i) {
    const s = styles[i];
    $$('#styleTabs button').forEach((b) => b.classList.toggle('active', +b.dataset.i === i));
    const word = $('#stageWord');
    word.style.fontFamily = s.font;
    word.style.color = s.color;
    word.style.letterSpacing = i >= 3 ? '.16em' : i === 1 ? '.22em' : '.1em';
    word.textContent = '静水流深';
    $('#stageMeta').innerHTML = `<b>${s.name}</b> · ${s.meta}`;
    if (!REDUCED) { word.style.animation = 'none'; void word.offsetWidth; word.style.animation = ''; }
  }
  $('#styleTabs').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (b) show(+b.dataset.i);
  });
  show(0);
}

/* ---------- 永字八法笔法演示 ---------- */
const strokes = [
  { mark: '丶', name: '侧（点）', note: '侧锋落笔，轻按即收，像一枚石子投进水里。' },
  { mark: '一', name: '勒（横）', note: '逆锋起笔，中段提行，收笔顿住——像勒住一匹马。' },
  { mark: '丨', name: '努（竖）', note: '中锋直下，笔杆垂直，力送到末端再回锋。' },
  { mark: '亅', name: '趯（钩）', note: '竖画到底后驻笔，突然向左上挑出，快而利落。' },
  { mark: '㇀', name: '策（提）', note: '右下轻按后向右上挑起，像策马扬鞭的一瞬。' },
  { mark: '丿', name: '掠（撇）', note: '起笔重，行笔渐轻，末端撇出如掠过水面的燕尾。' },
  { mark: '㇏', name: '啄（短撇）', note: '短促有力，像鸟啄食，一触即收。' },
  { mark: '乀', name: '磔（捺）', note: '一波三折，末端铺毫展开再提笔，收得漂亮。' },
];
function initStrokes() {
  $('#strokeList').innerHTML = strokes.map((s, i) => `<button type="button" data-i="${i}"><i>${s.mark}</i>${s.name}</button>`).join('');
  $('#strokeList').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i;
    $$('#strokeList button').forEach((n) => n.classList.toggle('active', n === b));
    $('#strokeNote').textContent = strokes[i].note;
    const brush = $('#movingBrush');
    brush.classList.remove('play'); void brush.offsetWidth;
    if (!REDUCED) brush.classList.add('play');
    toast(`正在演示「${strokes[i].name}」`);
  });
}

/* ---------- 盖章交互 ---------- */
const seals = [
  { text: '写 得 不 好\n但 很 开 心', name: '闲章 · 写得不好但很开心' },
  { text: '墨\n言', name: '名章 · 墨言' },
  { text: '静 水\n流 深', name: '闲章 · 静水流深' },
  { text: '一 日\n一 笔', name: '闲章 · 一日一笔' },
];
let sealIndex = 0;
function initSeal() {
  $('#sealOptions').innerHTML = seals.map((s, i) => `<button type="button" data-i="${i}" class="${i === 0 ? 'active' : ''}">${s.name}<b>点击选中这枚印章</b></button>`).join('');
  $('#sealOptions').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    sealIndex = +b.dataset.i;
    $$('#sealOptions button').forEach((n) => n.classList.toggle('active', n === b));
    $('#stampSlot').innerHTML = '<span style="font-size:11px">印章已选好，点下方盖章</span>';
    toast(`已选中「${seals[sealIndex].name.split(' · ')[1]}」`);
  });
  $('#stampBtn').addEventListener('click', () => {
    const slot = $('#stampSlot');
    slot.innerHTML = `<div class="stamp-mark">${seals[sealIndex].text.replace(/\n/g, '<br>')}</div>`;
    toast('啪！朱红落纸，这幅字完成了');
  });
}

/* ---------- 报名表单 ---------- */
function initForm() {
  $('#signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#sName'), phone = $('#sPhone'), course = $('#sCourse'), level = $('#sLevel');
    const err = $('#sError');
    [name, phone, course, level].forEach((i) => i.classList.remove('err'));
    err.hidden = true;
    const fail = (input, msg) => { if (input) input.classList.add('err'); err.textContent = msg; err.hidden = false; if (input) input.focus(); };
    if (!name.value.trim()) return fail(name, '请填写你的称呼');
    if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) return fail(phone, '请输入正确的 11 位手机号');
    if (!course.value) return fail(course, '请选择意向课程');
    if (!level.value) return fail(level, '请选择你的书法基础');
    const btn = $('.signup-submit'); btn.disabled = true; btn.textContent = '提交中…';
    setTimeout(() => {
      btn.disabled = false; btn.innerHTML = '提交报名 <span>→</span>';
      $('#successText').innerHTML = `${name.value.trim()}，已为你登记 <b>${course.value}</b><br>基础：${level.value} · 教务老师 24 小时内联系你`;
      $('#successCode').textContent = 'MY' + String(Math.floor(100000 + Math.random() * 900000));
      $('#successMask').hidden = false;
      $('#signupForm').reset();
    }, 800);
  });
  $('#successClose').addEventListener('click', () => { $('#successMask').hidden = true; toast('期待在墨言见到你'); });
  $('#successMask').addEventListener('click', (e) => { if (e.target === e.currentTarget) $('#successMask').hidden = true; });
}

/* ---------- 全局 ---------- */
function countUp() {
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    if (REDUCED) { el.textContent = target >= 1000 ? target.toLocaleString() + '+' : target; return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(el);
        const t0 = performance.now();
        (function step(t) {
          const p = Math.min(1, (t - t0) / 1400);
          const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
          el.textContent = v >= 1000 ? v.toLocaleString() + '+' : v;
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    io.observe(el);
  });
}
function initGlobal() {
  const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.sec-head, .about-card, .style-tabs, .brush-canvas, .seal-inner, .course-card, .signup, .voice-grid blockquote').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
}
initStyles();
initStrokes();
initSeal();
initForm();
countUp();
initGlobal();
