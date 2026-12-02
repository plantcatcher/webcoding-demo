/* 皓齿口腔 · 落地页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 种植五步可视化 ---------- */
const implantSteps = [
  {
    no: '一', title: '第一步 · 检查评估', time: '约 40 分钟', pain: '无创检查',
    desc: '口内检查 + 3D-CT 拍片，评估牙槽骨的高度、密度和神经位置。医生用数字化软件在电脑上预演整个种植过程，这一步就能把风险全部排除。',
    layers: [],
  },
  {
    no: '二', title: '第二步 · 植入种植体', time: '单颗约 30 分钟', pain: '局部麻醉 · 基本无痛',
    desc: '在局部麻醉下，通过 3D 打印的手术导板把纯钛种植体精准植入牙槽骨，创口只有 3-4 毫米。纯钛是目前与人体相容性最好的金属材料。',
    layers: ['screw'],
  },
  {
    no: '三', title: '第三步 · 骨结合期', time: '3 – 6 个月', pain: '正常生活 · 无感',
    desc: '种植体表面的微孔结构会引导骨细胞慢慢长入，与牙槽骨牢牢「长」在一起——这就是骨结合。期间佩戴临时牙冠，吃饭说话都不受影响。',
    layers: ['screw', 'fuseFx'],
  },
  {
    no: '四', title: '第四步 · 安装基台', time: '约 20 分钟', pain: '微创操作',
    desc: '骨结合完成后，在种植体上安装连接基台，相当于给新牙打好「地基桩」。取模后送技工所定制全瓷牙冠，颜色按邻牙一比一调配。',
    layers: ['screw', 'abutment'],
  },
  {
    no: '五', title: '第五步 · 戴冠完成', time: '约 30 分钟', pain: '无痛装配',
    desc: '全瓷牙冠就位，咬合调试到自然状态。至此种植牙全部完成——咀嚼力可恢复到真牙的 90% 以上，只要维护得当，可以用几十年。',
    layers: ['screw', 'abutment', 'crown'],
  },
];
let curStep = 0;
const stepLayers = ['screw', 'fuseFx', 'abutment', 'crown'];
function renderStepList() {
  $('#stepList').innerHTML = implantSteps.map((s, i) => `
    <button type="button" data-i="${i}" class="${i === 0 ? 'active' : ''}"><i>${i + 1}</i>${['检查', '植入', '骨结合', '基台', '戴冠'][i]}</button>`).join('');
  $('#stepList').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    showStep(+btn.dataset.i);
  });
}
function showStep(i) {
  curStep = i;
  const st = implantSteps[i];
  $$('#stepList button').forEach((b) => {
    const bi = +b.dataset.i;
    b.classList.toggle('active', bi === i);
    b.classList.toggle('done', bi < i);
  });
  // 图层显隐
  stepLayers.forEach((id) => {
    const el = $('#' + id);
    const on = st.layers.includes(id);
    const wasHidden = el.getAttribute('opacity') === '0';
    el.setAttribute('opacity', on ? '1' : '0');
    if (on && wasHidden && !REDUCED) {
      el.classList.remove('entering'); void el.getBoundingClientRect(); el.classList.add('entering');
    }
  });
  $('#gapMark').setAttribute('opacity', st.layers.length === 0 ? '1' : '0');
  // 文案
  const title = $('#stepTitle'), desc = $('#stepDesc');
  title.textContent = st.title;
  desc.textContent = st.desc;
  $('#stepTime').textContent = '⏱ ' + st.time;
  $('#stepPain').textContent = '✚ ' + st.pain;
  $('#stageLabel').textContent = ['缺牙状态 · 等待修复', '植入纯钛种植体', '骨结合进行中 · 骨细胞长入', '安装连接基台', '全瓷牙冠就位 · 修复完成'][i];
  if (!REDUCED) { title.classList.remove('swap'); void title.offsetWidth; title.classList.add('swap'); }
}

/* ---------- 美白对比滑杆 ---------- */
function initCompare() {
  const scene = $('.cmp-scene');
  const after = $('#cmpAfter');
  const handle = $('#cmpHandle');
  const afterIn = $('.cmp-after-in');
  const fixWidth = () => {
    afterIn.style.width = scene.offsetWidth + 'px';
  };
  const setP = (p) => {
    p = Math.max(2, Math.min(98, p));
    after.style.width = p + '%';
    handle.style.left = p + '%';
  };
  fixWidth();
  addEventListener('resize', fixWidth);
  // 覆盖整个场景的隐形 range 负责可访问性，pointer 拖拽负责跟手体验
  const range = $('#cmpRange');
  range.addEventListener('input', () => setP(+range.value));
  let dragging = false;
  const posToP = (clientX) => {
    const r = scene.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * 100;
  };
  scene.addEventListener('pointerdown', (e) => {
    dragging = true;
    scene.setPointerCapture(e.pointerId);
    setP(posToP(e.clientX));
    range.value = Math.round(posToP(e.clientX));
  });
  scene.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    setP(posToP(e.clientX));
    range.value = Math.round(posToP(e.clientX));
  });
  scene.addEventListener('pointerup', () => { dragging = false; });
  scene.addEventListener('pointercancel', () => { dragging = false; });
  setP(50);
}

/* ---------- 医生团队 ---------- */
const doctors = [
  { name: '林望舒', role: '院长 · 种植学科带头人', dept: 'implant', av: '林', c1: '#7db9e8', c2: '#3d8fd1', certs: ['主任医师', 'ICOI 种植院士', '20 年临床'], desc: '原省口腔医院种植科主任，完成种植手术 8000 余例。擅长全口无牙颌即刻负重，患者都叫他「林半口」。', meta: ['20 年临床', '种植 8000+ 例'] },
  { name: '苏漫', role: '正畸中心主任', dept: 'ortho', av: '苏', c1: '#8fd0b5', c2: '#3da86e', certs: ['副主任医师', '隐适美认证讲师', '正畸硕士'], desc: '华西口腔正畸学硕士，隐形矫正病例数全市前三。坚持每例患者亲自设计方案，复诊从不让助理代劳。', meta: ['15 年临床', '矫正 2600+ 例'] },
  { name: '陈屿', role: '儿童齿科主任', dept: 'kids', av: '陈', c1: '#f5c89b', c2: '#e8935a', certs: ['主治医师', '儿童行为引导认证', '儿牙专科'], desc: '诊间常备贴纸和绘本，擅长给「看牙恐惧症」小朋友做行为引导。理念是：第一次看牙的体验，决定孩子一生的口腔健康。', meta: ['11 年临床', '儿牙 9000+ 例'] },
  { name: '何静姝', role: '综合牙科主任', dept: 'general', av: '何', c1: '#a9b8e8', c2: '#6d85c9', certs: ['副主任医师', '显微根管专科', '美学修复'], desc: '显微镜下做根管的「保牙派」，能保的牙绝不拔。前牙美学修复案例多次入选行业病例年鉴。', meta: ['16 年临床', '根管 5000+ 例'] },
];
function renderDoctors() {
  $('#docGrid').innerHTML = doctors.map((d) => `
    <article class="doc-card">
      <div class="doc-avatar" style="background:linear-gradient(145deg,${d.c1},${d.c2})">${d.av}</div>
      <h3>${d.name}</h3>
      <span class="doc-role">${d.role}</span>
      <div class="doc-certs">${d.certs.map((c) => `<span>${c}</span>`).join('')}</div>
      <p>${d.desc}</p>
      <div class="doc-meta">${d.meta.map((m) => `<span>${m}</span>`).join('')}</div>
    </article>`).join('');
}

/* ---------- 价格手风琴 ---------- */
const priceData = [
  {
    key: 'implant', ico: '🦷', bg: 'linear-gradient(145deg,#bfe0f7,#6db3e8)', name: '种植牙', range: '¥3,980 – 15,800 /颗',
    rows: [
      { name: '韩国登腾种植体', desc: '含基台+全瓷冠+手术费', price: '¥3,980 /颗' },
      { name: '瑞士 ITI 种植体', desc: '含基台+全瓷冠+手术费', price: '¥8,800 /颗' },
      { name: '即刻种植（即拔即种）', desc: '在常规价基础上加收', price: '+¥1,500 /颗' },
      { name: '半口即刻负重', desc: '4-6 颗植体恢复半口', price: '¥58,000 起' },
      { name: '骨粉骨膜（如需）', desc: '按实际用量计费', price: '¥1,200 起' },
    ],
  },
  {
    key: 'ortho', ico: '😁', bg: 'linear-gradient(145deg,#c4ecdd,#6fc7a3)', name: '牙齿矫正', range: '¥12,800 – 42,000 /全口',
    rows: [
      { name: '金属自锁托槽', desc: '含全程复诊与保持器', price: '¥12,800 起' },
      { name: '陶瓷半隐形托槽', desc: '含全程复诊与保持器', price: '¥16,800 起' },
      { name: '国产隐形矫正', desc: '含全部牙套与复诊', price: '¥22,000 起' },
      { name: '隐适美隐形矫正', desc: '含全部牙套与复诊', price: '¥36,000 起' },
      { name: '儿童早期干预矫正', desc: 'MRC/功能矫治器', price: '¥6,800 起' },
    ],
  },
  {
    key: 'white', ico: '✨', bg: 'linear-gradient(145deg,#d8e8fb,#9ec2ef)', name: '美白修复', range: '¥980 – 4,800',
    rows: [
      { name: '冷光美白（单次）', desc: '提亮 4-8 个色阶', price: '¥980 /次' },
      { name: '冷光美白（疗程×3）', desc: '顽固着色推荐', price: '¥2,400' },
      { name: '瓷贴面', desc: '前牙美学修复 每颗', price: '¥2,800 起/颗' },
      { name: '全瓷冠修复', desc: '每颗 含备牙戴冠', price: '¥2,200 起/颗' },
    ],
  },
  {
    key: 'kids', ico: '🧒', bg: 'linear-gradient(145deg,#ffe0c7,#f5b37e)', name: '儿童齿科', range: '¥99 – 680',
    rows: [
      { name: '全口涂氟', desc: '建议每半年一次', price: '¥99 /次' },
      { name: '窝沟封闭', desc: '每颗牙', price: '¥120 /颗' },
      { name: '乳牙拔除', desc: '含表麻', price: '¥80 起/颗' },
      { name: '儿童预成冠', desc: '乳牙大面积龋坏修复', price: '¥680 /颗' },
    ],
  },
  {
    key: 'general', ico: '🪥', bg: 'linear-gradient(145deg,#e6d9ee,#b494cc)', name: '综合治疗', range: '¥198 – 2,600',
    rows: [
      { name: '超声波洁牙', desc: '含抛光+牙周检查', price: '¥198 /次' },
      { name: '树脂补牙', desc: '3M 纳米树脂 每颗', price: '¥280 起/颗' },
      { name: '显微根管治疗', desc: '前牙/后牙', price: '¥980 / 1,800 起' },
      { name: '复杂智齿拔除', desc: '含微创器械与缝合', price: '¥800 起/颗' },
    ],
  },
];
function renderPrice() {
  $('#priceAcc').innerHTML = priceData.map((cat, ci) => `
    <div class="acc-item ${ci === 0 ? 'open' : ''}" data-i="${ci}">
      <button class="acc-head" type="button">
        <span class="acc-ico" style="background:${cat.bg}">${cat.ico}</span>
        <h3>${cat.name}</h3>
        <span class="acc-range">${cat.range}</span>
        <span class="acc-arrow">▼</span>
      </button>
      <div class="acc-body">
        <div class="acc-table">
          ${cat.rows.map((r) => `
            <div class="acc-row">
              <span class="a-name">${r.name}</span>
              <span class="a-desc">${r.desc}</span>
              <span class="a-dots"></span>
              <span class="a-price">${r.price}</span>
            </div>`).join('')}
        </div>
      </div>
    </div>`).join('');
  const setHeights = () => {
    $$('.acc-item').forEach((item) => {
      const body = $('.acc-body', item);
      body.style.maxHeight = item.classList.contains('open') ? body.scrollHeight + 'px' : '0px';
    });
  };
  setHeights();
  addEventListener('resize', setHeights);
  $('#priceAcc').addEventListener('click', (e) => {
    const head = e.target.closest('.acc-head'); if (!head) return;
    const item = head.parentElement;
    const willOpen = !item.classList.contains('open');
    $$('.acc-item').forEach((it) => it.classList.remove('open'));
    if (willOpen) item.classList.add('open');
    setHeights();
  });
}

/* ---------- 挂号三级联动 ---------- */
const deptDoctors = {
  implant: ['林望舒（主任医师）', '高晟（主治医师）'],
  ortho: ['苏漫（副主任医师）', '陆一帆（主治医师）'],
  white: ['何静姝（副主任医师）', '文茜（主治医师）'],
  kids: ['陈屿（主治医师）', '方糖（执业医师）'],
  general: ['何静姝（副主任医师）', '赵祁（主治医师）'],
};
const deptNames = { implant: '种植牙中心', ortho: '牙齿正畸中心', white: '美学美白中心', kids: '儿童齿科中心', general: '综合牙科' };
const slotTimes = ['09:00', '09:40', '10:20', '11:00', '13:30', '14:10', '14:50', '15:30', '16:10'];
const book = { dept: '', doc: '', date: '', slot: '' };
function hashStr(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h; }
function initBook() {
  const deptSel = $('#fDept'), docSel = $('#fDoc'), dateInput = $('#fDate');
  deptSel.innerHTML = '<option value="">选择科室</option>' +
    Object.entries(deptNames).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  const today = new Date();
  dateInput.min = today.toISOString().split('T')[0];
  const maxD = new Date(today.getTime() + 13 * 86400000);
  dateInput.max = maxD.toISOString().split('T')[0];

  deptSel.addEventListener('change', () => {
    book.dept = deptSel.value; book.doc = ''; book.slot = '';
    if (!book.dept) {
      docSel.innerHTML = '<option value="">请先选科室</option>';
      docSel.disabled = true; dateInput.disabled = true;
      $('#slotGrid').innerHTML = '<span class="slot-empty">请先选择医生和日期</span>';
      return;
    }
    docSel.innerHTML = '<option value="">选择医生</option>' +
      deptDoctors[book.dept].map((d) => `<option>${d}</option>`).join('');
    docSel.disabled = false;
    $('#slotGrid').innerHTML = '<span class="slot-empty">再选择医生和日期</span>';
    toast('已选择「' + deptNames[book.dept] + '」');
  });
  docSel.addEventListener('change', () => {
    book.doc = docSel.value; book.slot = '';
    dateInput.disabled = !book.doc;
    if (book.doc) {
      $('#slotGrid').innerHTML = '<span class="slot-empty">最后选择就诊日期</span>';
    }
  });
  dateInput.addEventListener('change', () => {
    book.date = dateInput.value; book.slot = '';
    renderSlots();
  });
}
function renderSlots() {
  const grid = $('#slotGrid');
  if (!book.doc || !book.date) return;
  // 伪随机但确定性的占用：同一医生同一天结果固定
  const seed = hashStr(book.doc + book.date);
  const day = new Date(book.date + 'T00:00:00').getDay();
  grid.innerHTML = slotTimes.map((t, i) => {
    // 周日部分医生休息：上午不可用
    const sundayOff = day === 0 && i < 4;
    const taken = sundayOff || ((seed >> i) & 3) === 1;
    return `<button type="button" data-t="${t}" ${taken ? 'disabled' : ''}>${t}</button>`;
  }).join('');
  $$('button', grid).forEach((b) => b.addEventListener('click', () => {
    if (b.disabled) return;
    book.slot = b.dataset.t;
    $$('button', grid).forEach((x) => x.classList.toggle('active', x === b));
  }));
}
function initBookForm() {
  $('#bookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#fName'), phone = $('#fPhone');
    const err = $('#fError');
    [name, phone, $('#fDept'), $('#fDoc'), $('#fDate')].forEach((i) => i.classList.remove('err'));
    err.hidden = true;
    const fail = (input, msg) => {
      if (input) input.classList.add('err');
      err.textContent = msg; err.hidden = false;
      if (input && input.focus) input.focus();
    };
    if (!name.value.trim()) return fail(name, '请填写患者姓名');
    if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) return fail(phone, '请输入正确的 11 位手机号');
    if (!book.dept) return fail($('#fDept'), '请选择就诊科室');
    if (!book.doc) return fail($('#fDoc'), '请选择医生');
    if (!book.date) return fail($('#fDate'), '请选择就诊日期');
    if (!book.slot) return fail(null, '请点选一个就诊时段');
    const submit = $('#bookSubmit');
    submit.disabled = true; submit.textContent = '挂号中…';
    setTimeout(() => {
      submit.disabled = false; submit.textContent = '确认挂号';
      const d = new Date(book.date + 'T00:00:00');
      const dateStr = `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
      $('#successText').innerHTML = `${name.value.trim()}，已为您预约<br><b>${dateStr} ${book.slot}</b> · ${deptNames[book.dept]}<br>接诊医生：<b>${book.doc.split('（')[0]}</b>`;
      $('#successCode').textContent = 'HC' + String(Math.floor(100000 + Math.random() * 900000));
      $('#successMask').hidden = false;
    }, 800);
  });
  $('#successClose').addEventListener('click', () => {
    $('#successMask').hidden = true;
    $('#bookForm').reset();
    book.dept = book.doc = book.date = book.slot = '';
    $('#fDoc').innerHTML = '<option value="">请先选科室</option>';
    $('#fDoc').disabled = true;
    $('#fDate').disabled = true;
    $('#slotGrid').innerHTML = '<span class="slot-empty">请先选择医生和日期</span>';
    toast('期待您的到访');
  });
  $('#successMask').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) $('#successMask').hidden = true;
  });
}

/* ---------- 服务卡跳转 ---------- */
function initSvcGoto() {
  $$('.svc-card').forEach((card) => card.addEventListener('click', () => {
    const target = card.dataset.goto;
    $(target).scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  }));
}

/* ---------- 滚动数字 ---------- */
function countUp() {
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const render = (v) => target % 1 ? v.toFixed(1) : target >= 1000 ? Math.round(v).toLocaleString() + '+' : Math.round(v);
    if (REDUCED) { el.textContent = render(target); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(el);
        const t0 = performance.now(), dur = 1400;
        (function step(t) {
          const p = Math.min(1, (t - t0) / dur);
          el.textContent = render(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    io.observe(el);
  });
}

/* ---------- 全局交互 ---------- */
function initGlobal() {
  const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.svc-card, .doc-card, .voice-card, .sec-head, .svg-stage, .step-panel, .white-copy, .compare-box, .book-inner, .acc-item').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
  // ESC 关闭弹层
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#successMask').hidden) $('#successMask').hidden = true;
  });
}

renderStepList();
showStep(0);
initCompare();
renderDoctors();
renderPrice();
initBook();
initBookForm();
initSvcGoto();
countUp();
initGlobal();
