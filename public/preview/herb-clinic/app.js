/* 本草堂 · 中医馆落地页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 体质问卷 ---------- */
const quiz = [
  {
    q: '大多时候，你的手脚温度是？',
    sub: '想想这个冬天，坐在办公室里的感觉',
    opts: [
      { t: '手脚温暖，冬天也不太凉', type: 'pinghe' },
      { t: '手脚偏凉，秋天就开始冰', type: 'yangxu' },
      { t: '手心脚心发热，怕热出汗', type: 'yinxu' },
      { t: '手脚还好，但身体沉、易困', type: 'tanshi' },
    ],
  },
  {
    q: '你的睡眠通常是？',
    sub: '包括入睡速度和半夜醒来的情况',
    opts: [
      { t: '入睡快，一觉到天亮', type: 'pinghe' },
      { t: '入睡慢，半夜易醒，多梦', type: 'yinxu' },
      { t: '睡得着但怎么睡都累，白天犯困', type: 'tanshi' },
      { t: '怕冷蜷缩才睡得沉，夜尿多', type: 'yangxu' },
    ],
  },
  {
    q: '舌苔大概是下面哪种？',
    sub: '对着镜子伸舌头看看，自然光下更准',
    opts: [
      { t: '淡红舌，薄白苔，不腻', type: 'pinghe' },
      { t: '舌淡胖，边有齿痕，苔白', type: 'yangxu' },
      { t: '舌红少苔，甚至有裂纹', type: 'yinxu' },
      { t: '舌苔厚腻，口黏口苦', type: 'tanshi' },
    ],
  },
  {
    q: '情绪和压力上来时，你更常？',
    sub: '选最接近的一项就好',
    opts: [
      { t: '能自己消化，睡一觉就好', type: 'pinghe' },
      { t: '烦躁易怒，口干长痘', type: 'yinxu' },
      { t: '闷着不说，胸口发堵，爱叹气', type: 'qiyu' },
      { t: '容易泄气，没精神，懒得动', type: 'yangxu' },
    ],
  },
  {
    q: '你的大便情况更接近？',
    sub: '这一题往往最能说明问题',
    opts: [
      { t: '成形顺畅，每天一次', type: 'pinghe' },
      { t: '偏稀，吃点凉的就拉肚子', type: 'yangxu' },
      { t: '干结费力，两三天一次', type: 'yinxu' },
      { t: '黏腻不爽，冲不干净', type: 'tanshi' },
    ],
  },
];
const constitutions = {
  pinghe: { name: '平和质', emoji: '🌾', en: 'BALANCED CONSTITUTION', tags: ['气血调和', '睡眠安稳', '适应力强'], desc: '你的身体状态比较均衡，是值得保持的好底子。没有明显偏颇，不需要刻意进补。', advice: '维持规律作息与饮食即可。每季换季时喝点轻微的时令茶饮，比如秋分后的百合银耳汤。' },
  yangxu: { name: '阳虚质', emoji: '🕯️', en: 'YANG DEFICIENCY', tags: ['畏寒肢冷', '精神疲乏', '喜热饮'], desc: '身体的「火力」偏弱，代谢慢，容易怕冷、困倦。冬天手脚冰凉、夜尿多也与此有关。', advice: '少碰生冷，早餐可以吃<span>姜枣茶配热粥</span>。每晚用 40℃ 左右热水泡脚 15 分钟，微微出汗即可。' },
  yinxu: { name: '阴虚质', emoji: '🌙', en: 'YIN DEFICIENCY', tags: ['手足心热', '口干少津', '睡眠浅'], desc: '身体的「水分」不足，容易虚火上升。表现常是手心发热、口干、入睡难、半夜醒。', advice: '避免熬夜与辛辣烧烤。可以用<span>麦冬、百合各 5 克</span>泡水代茶，晚饭七分饱。' },
  tanshi: { name: '痰湿质', emoji: '🌫️', en: 'PHLEGM-DAMPNESS', tags: ['身体困重', '舌苔厚腻', '易犯困'], desc: '体内水湿运化不畅，容易身体沉、头昏、饭后犯困。舌苔厚腻是典型信号。', advice: '减少甜腻油炸，主食里加点<span>薏米、赤小豆</span>。每天快走 30 分钟，微微出汗最好。' },
  qiyu: { name: '气郁质', emoji: '🍃', en: 'QI STAGNATION', tags: ['情绪闷滞', '胸胁不舒', '爱叹气'], desc: '气机运行不畅，情绪容易堵在心里。常伴随胸口发闷、叹气后舒服一点。', advice: '给自己固定的运动时间，快走、八段锦都好。可以用<span>玫瑰花 3 朵 + 陈皮 3 克</span>泡水，疏肝理气。' },
};
let qIndex = 0;
const answers = new Array(quiz.length).fill(null);
function renderQuiz() {
  const q = quiz[qIndex];
  $('#quizProgress').innerHTML = quiz.map((_, i) => `<span class="qp-seg ${i < qIndex ? 'done' : i === qIndex ? 'current' : ''}"></span>`).join('');
  $('#quizBody').innerHTML = `<h3>${q.q}</h3><p class="q-sub">${q.sub}</p><div class="q-options">${q.opts.map((o, i) => `
    <button type="button" class="q-opt ${answers[qIndex] === i ? 'active' : ''}" data-i="${i}"><i>${answers[qIndex] === i ? '✓' : String.fromCharCode(65 + i)}</i>${o.t}</button>`).join('')}</div>`;
  $('#quizCounter').textContent = `第 ${qIndex + 1} / ${quiz.length} 题`;
  $('#quizPrev').disabled = qIndex === 0;
  $('#quizNext').disabled = answers[qIndex] === null;
  $('#quizNext').textContent = qIndex === quiz.length - 1 ? '生成报告 →' : '下一题 →';
}
$('#quizBody').addEventListener('click', (e) => {
  const btn = e.target.closest('.q-opt'); if (!btn) return;
  answers[qIndex] = +btn.dataset.i;
  $$('.q-opt').forEach((b) => b.classList.toggle('active', b === btn));
  $('#quizNext').disabled = false;
});
$('#quizPrev').addEventListener('click', () => { if (qIndex > 0) { qIndex--; renderQuiz(); } });
$('#quizNext').addEventListener('click', () => {
  if (answers[qIndex] === null) return;
  if (qIndex < quiz.length - 1) { qIndex++; renderQuiz(); return; }
  const tally = {};
  answers.forEach((i, qi) => { const t = quiz[qi].opts[i].type; tally[t] = (tally[t] || 0) + 2; });
  // 「平和质」默认权重较低，更接近真实问卷逻辑
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
  const c = constitutions[top[0]];
  const report = $('#quizReport');
  report.innerHTML = `
    <div class="report-card">
      <div class="report-head"><span class="report-emoji">${c.emoji}</span><div><b>${c.name}</b><small>${c.en}</small></div></div>
      <p>${c.desc}</p>
      <div class="report-tags">${c.tags.map((t) => `<span>· ${t}</span>`).join('')}</div>
      <div class="report-advice"><b>调养建议 · </b>${c.advice}</div>
      <p class="report-warn">* 本结果由五题简版问卷生成，仅供日常参考，不能替代医师面诊。</p>
    </div>`;
  report.classList.remove('flash'); void report.offsetWidth; report.classList.add('flash');
  toast(`体质辨识完成：${c.name}`);
  report.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest' });
});

/* ---------- 穴位 SVG 点击 ---------- */
const acupoints = [
  { name: '百会穴', pos: '头顶正中，两耳尖连线中点', effect: '醒脑开窍、升提阳气', how: '用指腹顺时针按揉 1–2 分钟，力度以微微酸胀为宜。适合午后犯困、头昏时。' },
  { name: '风池穴', pos: '后颈部，枕骨下两侧凹陷处', effect: '疏风解表、缓解颈项僵硬', how: '双手拇指按住两侧，其余手指托住后脑，向内上方按揉 1 分钟。落枕、久坐后很实用。' },
  { name: '足三里', pos: '小腿外侧，膝下四横指处', effect: '健脾和胃、补气养身', how: '拇指按揉 2 分钟，饭后半小时进行。民间说「常按足三里，胜吃老母鸡」。' },
  { name: '合谷穴', pos: '手背虎口处，第二掌骨中点', effect: '疏风解表、通络镇痛', how: '用另一只手拇指按压 1 分钟，有酸胀感即可。牙痛、头痛时可作辅助。孕妇慎用。' },
  { name: '涌泉穴', pos: '足底前部凹陷处，约足底前 1/3', effect: '滋阴降火、安神助眠', how: '睡前搓热手心，交替揉搓两脚涌泉各 100 下，有助入睡。' },
];
function showAcu(i) {
  const a = acupoints[i];
  const box = $('#acuDetail');
  box.innerHTML = `<b>${a.name}</b><p>${a.how}</p><div class="acu-meta"><span>📍 ${a.pos}</span><span>✦ ${a.effect}</span></div>`;
  box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
  $$('.point').forEach((p) => p.classList.toggle('active', +p.dataset.acu === i));
  toast(`已选中：${a.name}`);
}
$$('.point').forEach((p) => {
  p.addEventListener('click', () => showAcu(+p.dataset.acu));
  p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showAcu(+p.dataset.acu); } });
});

/* ---------- 药材抽屉 ---------- */
const herbs = [
  { n: '当归', f: '补血活血 · 调经止痛', d: '甘肃岷县产，三年生，切片油润。' },
  { n: '黄芪', f: '补气升阳 · 固表止汗', d: '内蒙古野生黄芪，横切面菊花心明显。' },
  { n: '陈皮', f: '理气健脾 · 燥湿化痰', d: '新会五年陈，香气沉而不冲。' },
  { n: '枸杞', f: '滋补肝肾 · 明目', d: '宁夏中宁产地，颗粒饱满色红。' },
  { n: '茯苓', f: '利水渗湿 · 健脾宁心', d: '安徽岳西茯苓块，断面细腻。' },
  { n: '白术', f: '健脾益气 · 燥湿利水', d: '浙江於术，断面黄白，香气清。' },
  { n: '甘草', f: '补脾益气 · 调和诸药', d: '新疆甘草，味甜回甘，炙用更温。' },
  { n: '百合', f: '养阴润肺 · 清心安神', d: '湖南龙山西洋百合，瓣薄色白。' },
  { n: '川芎', f: '活血行气 · 祛风止痛', d: '四川都江堰产，香气浓烈。' },
  { n: '麦冬', f: '养阴润肺 · 益胃生津', d: '浙江慈溪麦冬，粒小质优。' },
  { n: '山药', f: '补脾养胃 · 生津益肺', d: '河南铁棍山药片，粉质细腻。' },
  { n: '玫瑰花', f: '疏肝解郁 · 活血调经', d: '山东平阴玫瑰，低温烘干留香。' },
];
$('#cabinet').innerHTML = herbs.map((h, i) => `
  <button class="drawer" type="button" data-i="${i}" aria-label="拉开${h.n}抽屉">
    <span class="drawer-face"><span class="drawer-label">${h.n}</span><span class="drawer-no">第 ${String(i + 1).padStart(3, '0')} 格</span><span class="drawer-handle"></span></span>
    <span class="drawer-info"><b>${h.n} · ${h.f}</b>${h.d}</span>
  </button>`).join('');
$('#cabinet').addEventListener('click', (e) => {
  const btn = e.target.closest('.drawer'); if (!btn) return;
  const open = btn.classList.toggle('open');
  if (open) toast(`第 ${String(+btn.dataset.i + 1).padStart(3, '0')} 格 · ${herbs[+btn.dataset.i].n}`);
});

/* ---------- 预约表单 ---------- */
$('#bookForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#bName'), phone = $('#bPhone'), date = $('#bDate'), doc = $('#bDoc'), err = $('#bError');
  [name, phone, date, doc].forEach((i) => i.classList.remove('err')); err.hidden = true;
  const fail = (input, msg) => { if (input) input.classList.add('err'); err.textContent = msg; err.hidden = false; if (input) input.focus(); };
  if (!name.value.trim()) return fail(name, '请填写就诊人姓名');
  if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) return fail(phone, '请输入正确的 11 位手机号');
  if (!date.value) return fail(date, '请选择就诊日期');
  if (date.value < date.min) return fail(date, '就诊日期不能早于今天');
  if (!doc.value) return fail(doc, '请选择坐诊医师');
  const btn = $('#bookForm button[type=submit]');
  btn.disabled = true; btn.textContent = '提交中…';
  setTimeout(() => {
    btn.disabled = false; btn.textContent = '提交预约 →';
    const d = new Date(date.value + 'T00:00:00');
    $('#successText').innerHTML = `${name.value.trim()}，已为你预约 <b>${d.getMonth() + 1} 月 ${d.getDate()} 日</b> ${doc.value}的门诊。<br>请预留 40 分钟，带上既往检查报告更好。`;
    $('#successCode').textContent = 'BC' + String(Math.floor(100000 + Math.random() * 900000));
    $('#successMask').hidden = false;
    $('#bookForm').reset();
  }, 800);
});
$('#successClose').addEventListener('click', () => { $('#successMask').hidden = true; toast('本草堂等你来喝茶'); });
$('#successMask').addEventListener('click', (e) => { if (e.target === e.currentTarget) $('#successMask').hidden = true; });

/* ---------- 全局 ---------- */
$('#bDate').min = new Date().toISOString().split('T')[0];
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
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (target >= 1000 ? '+' : '');
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: .4 });
  io.observe(el);
});
const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
$$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));

renderQuiz();
