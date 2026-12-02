/* 爪爪宠物生活馆 · 落地页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 服务卡 ---------- */
const services = [
  { key: 'wash', ico: '🛁', name: '精致洗护', tag: '人气第一', price: 68, unit: '起/次', bg: 'linear-gradient(145deg,#ffd9ae,#f0a35e)', desc: '进口低敏浴液两洗一护，含剪指甲、清耳朵、挤肛门腺、剃脚毛全套基础护理。' },
  { key: 'board', ico: '🏠', name: '度假寄养', tag: '全程监控', price: 88, unit: '起/天', bg: 'linear-gradient(145deg,#b5dfc5,#6fbf94)', desc: '独立恒温房间，猫犬分区。每天两次遛放/陪玩，照片视频定时发给家长。' },
  { key: 'medical', ico: '🩺', name: '医疗护理', tag: '驻店兽医', price: 50, unit: '起/次', bg: 'linear-gradient(145deg,#b8c8ee,#8ba4dd)', desc: '执业兽医驻店，基础体检、疫苗驱虫、绝育术后护理、老年宠慢病管理。' },
  { key: 'train', ico: '🎓', name: '行为训练', tag: '见效付款', price: 299, unit: '起/课', bg: 'linear-gradient(145deg,#f3b8b8,#e08a8a)', desc: '一对一行为矫正：暴冲、护食、吠叫、分离焦虑。每课附书面训练报告。' },
];
function renderServices() {
  $('#serviceGrid').innerHTML = services.map((s) => `
    <article class="svc-card" data-key="${s.key}">
      <div class="svc-ico" style="background:${s.bg}">${s.ico}</div>
      <h3>${s.name}<span class="svc-tag">${s.tag}</span></h3>
      <p>${s.desc}</p>
      <div class="svc-foot">
        <span class="svc-price">¥<b>${s.price}</b><small>${s.unit}</small></span>
        <span class="svc-go">去估价 <span>→</span></span>
      </div>
    </article>`).join('');
  $$('.svc-card').forEach((card) => card.addEventListener('click', () => {
    calcState.svc = card.dataset.key;
    renderSvcPicks();
    calc();
    $('#quote').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    toast(`已选中「${services.find((s) => s.key === card.dataset.key).name}」，继续选规格吧`);
  }));
}

/* ---------- 寄养余位模拟 ---------- */
const floors = [
  { id: 'floorCat', prefix: 'C', count: 8, label: '喵星人静养区' },
  { id: 'floorDog', prefix: 'D', count: 8, label: '汪星人阳光区' },
  { id: 'floorVip', prefix: 'V', count: 7, label: '豪华套房' },
];
// 初始状态：free 可订 / busy 已入住 / hold 已预订
let roomState = {};
function seedRooms() {
  floors.forEach((f) => {
    roomState[f.id] = [];
    for (let i = 1; i <= f.count; i++) {
      const r = Math.random();
      roomState[f.id].push(r < 0.42 ? 'busy' : r < 0.58 ? 'hold' : 'free');
    }
  });
}
const stateText = { free: '可预订', busy: '已入住', hold: '已预订待入住' };
function renderRooms(fresh) {
  floors.forEach((f) => {
    const box = $('#' + f.id);
    box.classList.remove('fresh');
    box.innerHTML = roomState[f.id].map((st, i) => {
      const no = f.prefix + String(i + 1).padStart(2, '0');
      return `<div class="room ${st}" style="animation-delay:${i * 35}ms">${no}<span class="tip">${no} 房 · ${stateText[st]}</span></div>`;
    }).join('');
    if (fresh && !REDUCED) { void box.offsetWidth; box.classList.add('fresh'); }
  });
  const all = Object.values(roomState).flat();
  const free = all.filter((s) => s === 'free').length;
  $('#freeCount').textContent = free + ' 间';
  $('#occRate').textContent = Math.round((all.filter((s) => s === 'busy').length / all.length) * 100) + '%';
  const now = new Date();
  $('#refreshTime').textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
}
function tickRooms() {
  // 每 8 秒随机翻 1-2 间房，模拟实时变化
  const n = 1 + Math.floor(Math.random() * 2);
  for (let k = 0; k < n; k++) {
    const f = floors[Math.floor(Math.random() * floors.length)];
    const idx = Math.floor(Math.random() * roomState[f.id].length);
    const cur = roomState[f.id][idx];
    roomState[f.id][idx] = cur === 'free' ? (Math.random() < 0.7 ? 'hold' : 'busy') : cur === 'hold' ? 'busy' : 'free';
  }
  renderRooms(true);
}

/* ---------- 估价器 ---------- */
const weights = {
  cat: [['s', '3kg 以下', 1], ['m', '3–6kg', 1.2], ['l', '6kg 以上', 1.45]],
  dog: [['s', '5kg 以下', 1], ['m', '5–15kg', 1.4], ['l', '15–30kg', 1.9], ['xl', '30kg 以上', 2.4]],
  other: [['s', '小型（兔/豚鼠）', 1], ['m', '中型', 1.15]],
};
const svcBase = { wash: 68, board: 88, medical: 50, train: 299 };
const svcUnit = { wash: '次', board: '天', medical: '次', train: '课' };
const svcName = { wash: '基础洗护', board: '寄养', medical: '医疗护理', train: '行为训练课' };
const svcIco = { wash: '🛁', board: '🏠', medical: '🩺', train: '🎓' };
const svcDesc = { wash: '两洗一护全套', board: '恒温独立房', medical: '体检/疫苗/护理', train: '一对一矫正' };
const addons = [
  { key: 'spa', name: '精油 SPA +¥40', price: 40 },
  { key: 'fur', name: '去毛开结 +¥50', price: 50 },
  { key: 'style', name: '造型修剪 +¥88', price: 88 },
  { key: 'pickup', name: '3km 内接送 +¥30', price: 30 },
];
const calcState = { type: 'cat', weight: 's', svc: 'wash', days: 3, addons: new Set() };

function renderWeights() {
  $('#petWeight').innerHTML = weights[calcState.type].map(([v, label], i) =>
    `<button type="button" data-v="${v}" class="${i === 0 ? 'active' : ''}">${label}</button>`).join('');
  calcState.weight = weights[calcState.type][0][0];
}
function renderSvcPicks() {
  $('#svcPicks').innerHTML = Object.keys(svcBase).map((k) => `
    <button type="button" class="svc-pick ${calcState.svc === k ? 'active' : ''}" data-v="${k}">
      <span class="sp-ico">${svcIco[k]}</span>
      <span><b>${svcName[k]}</b><small>${svcDesc[k]} · ¥${svcBase[k]}/${svcUnit[k]}</small></span>
    </button>`).join('');
  $('#dayField').hidden = calcState.svc !== 'board';
}
function renderAddons() {
  $('#addonPicks').innerHTML = addons.map((a) =>
    `<button type="button" data-v="${a.key}">${a.name}</button>`).join('');
}
function weightFactor() {
  const w = weights[calcState.type].find(([v]) => v === calcState.weight);
  return w ? w[2] : 1;
}
function calc() {
  let base = svcBase[calcState.svc];
  if (calcState.svc !== 'train' && calcState.svc !== 'medical') base = Math.round(base * weightFactor());
  if (calcState.svc === 'board') base *= calcState.days;
  const extra = [...calcState.addons].reduce((sum, k) => sum + addons.find((a) => a.key === k).price, 0);
  const total = base + extra;
  // 数字滚动
  const out = $('#priceOut');
  const from = parseInt(out.textContent.replace(/\D/g, ''), 10) || 0;
  if (REDUCED) { out.textContent = total; }
  else {
    const t0 = performance.now(), dur = 450;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur);
      out.textContent = Math.round(from + (total - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
    const badge = $('#pawBadge');
    badge.classList.remove('bounce'); void badge.offsetWidth; badge.classList.add('bounce');
  }
  const wLabel = (weights[calcState.type].find(([v]) => v === calcState.weight) || [])[1] || '';
  const typeName = { cat: '猫咪', dog: '狗狗', other: '小宠' }[calcState.type];
  let detail = `${svcName[calcState.svc]} · ${typeName} ${wLabel}`;
  if (calcState.svc === 'board') detail += ` × ${calcState.days} 天`;
  if (extra) detail += ` · 加购 ¥${extra}`;
  $('#priceDetail').textContent = detail;
}
function initCalc() {
  $('#petType').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    calcState.type = btn.dataset.v;
    $$('#petType button').forEach((b) => b.classList.toggle('active', b === btn));
    renderWeights(); calc();
  });
  $('#petWeight').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    calcState.weight = btn.dataset.v;
    $$('#petWeight button').forEach((b) => b.classList.toggle('active', b === btn));
    calc();
  });
  $('#svcPicks').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    calcState.svc = btn.dataset.v;
    renderSvcPicks(); calc();
  });
  $('#addonPicks').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    const k = btn.dataset.v;
    calcState.addons.has(k) ? calcState.addons.delete(k) : calcState.addons.add(k);
    btn.classList.toggle('active', calcState.addons.has(k));
    calc();
  });
  $('#dayRange').addEventListener('input', (e) => {
    calcState.days = +e.target.value;
    $('#dayNum').textContent = calcState.days + ' 天';
    calc();
  });
  renderWeights(); renderSvcPicks(); renderAddons(); calc();
}

/* ---------- 预约表单 ---------- */
function initForm() {
  const dateInput = $('#fDate');
  dateInput.min = new Date().toISOString().split('T')[0];
  $('#book').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#fName'), phone = $('#fPhone'), time = $('#fTime');
    const err = $('#fError');
    [name, phone, dateInput].forEach((i) => i.classList.remove('err'));
    err.hidden = true;
    const fail = (input, msg) => {
      if (input) input.classList.add('err');
      err.textContent = msg; err.hidden = false;
      if (input) input.focus();
    };
    if (!name.value.trim()) return fail(name, '请填写您的称呼');
    if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) return fail(phone, '请输入正确的 11 位手机号');
    if (!dateInput.value) return fail(dateInput, '请选择到店日期');
    if (dateInput.value < dateInput.min) return fail(dateInput, '日期不能早于今天');
    if (!time.value) return fail(null, '请选择到店时段');
    const submit = $('#bookSubmit');
    submit.disabled = true; submit.textContent = '提交中…';
    setTimeout(() => {
      submit.disabled = false; submit.textContent = '提交预约';
      const d = new Date(dateInput.value + 'T00:00:00');
      const dateStr = `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
      const pet = $('#fPet').value.trim();
      const price = $('#priceOut').textContent;
      $('#successText').innerHTML = `${name.value.trim()}，已为${pet ? '「' + pet + '」' : '您的毛孩子'}预约 <b>${dateStr}</b> 到店<br>当前估价 <b>¥${price}</b>（以实际评估为准）`;
      $('#successCode').textContent = 'PAW' + String(Math.floor(100000 + Math.random() * 900000));
      $('#successMask').hidden = false;
    }, 800);
  });
  $('#successClose').addEventListener('click', () => {
    $('#successMask').hidden = true;
    $('#book').reset();
    toast('爪爪期待见到你们');
  });
  $('#successMask').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) $('#successMask').hidden = true;
  });
}

/* ---------- 滚动数字 ---------- */
function countUp() {
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    if (REDUCED) { el.textContent = target >= 1000 ? target.toLocaleString() + '+' : target; return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(el);
        const t0 = performance.now(), dur = 1400;
        (function step(t) {
          const p = Math.min(1, (t - t0) / dur);
          const v = target * (1 - Math.pow(1 - p, 3));
          el.textContent = target % 1 ? v.toFixed(1) : Math.round(v) >= 1000 ? Math.round(v).toLocaleString() + '+' : Math.round(v);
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
    $$('.svc-card, .voice-card, .team-card, .sec-head, .board-copy, .board-panel, .calc-panel, .book-form').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
}

renderServices();
seedRooms();
renderRooms(true);
setInterval(tickRooms, 8000);
initCalc();
initForm();
countUp();
initGlobal();
