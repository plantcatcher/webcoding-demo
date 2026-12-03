/* 它之家 · 宠物领养平台 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 动物卡片：品种 + 年龄双维筛选 ---------- */
const pets = [
  { id: 1, name: '年糕', kind: 'cat', breed: '中华田园猫 · 奶牛', age: 'young', ageText: '3 个月', emoji: '🐱', badge: '新到', traits: ['亲人', '已驱虫', '会用手'], story: '菜市场门口的纸箱里被捡到，当时只剩一口气。现在能吃能睡能拆家，最喜欢的玩具是塑料袋。', days: '已等待 12 天' },
  { id: 2, name: '阿黄', kind: 'dog', breed: '中华田园犬', age: 'senior', ageText: '6 岁', emoji: '🐕', badge: '等最久', traits: ['稳定', '会坐', '不护食'], story: '在公交站等了三年，风雨无阻。志愿者喂了它三年，它终于愿意跟着上车。', days: '已等待 1080 天' },
  { id: 3, name: '布丁', kind: 'cat', breed: '英短蓝白', age: 'adult', ageText: '2 岁', emoji: '🐈', badge: '颜值担当', traits: ['粘人', '已绝育', '疫苗齐'], story: '因主人搬家无法带走而送来。刚到时躲在床底三天，现在每天蹲门口等志愿者来摸肚子。', days: '已等待 46 天' },
  { id: 4, name: '可乐', kind: 'dog', breed: '拉布拉多混血', age: 'young', ageText: '8 个月', emoji: '🐶', badge: '三条腿', traits: ['活泼', '已绝育', '亲和'], story: '车祸后截掉一条后腿，曾被判定「没人要」。如今三条腿跑得比谁都快，外号「闪电」。', days: '已等待 87 天' },
  { id: 5, name: '芝麻', kind: 'cat', breed: '狸花猫', age: 'adult', ageText: '4 岁', emoji: '🐅', badge: '捕鼠高手', traits: ['独立', '已绝育', '爱晒太阳'], story: '原是仓库看仓猫，仓库拆迁后被送来。不爱被人抱，但会在你工作时安静趴在脚边。', days: '已等待 63 天' },
  { id: 6, name: '棉花', kind: 'dog', breed: '比熊', age: 'senior', ageText: '9 岁', emoji: '🐩', badge: '温柔老伴', traits: ['安静', '已绝育', '不拆家'], story: '老主人去世后无人照料。眼睛有点花，听力也下降了，但闻到蛋糕味还是会很努力地走过来。', days: '已等待 132 天' },
  { id: 7, name: '瓜子', kind: 'cat', breed: '橘猫', age: 'young', ageText: '5 个月', emoji: '🐈', badge: '新到', traits: ['贪吃', '已驱虫', '超粘人'], story: '在小区车库被喂大的小橘，见人就翻肚皮。已经胖到抱起来需要两只手。', days: '已等待 8 天' },
  { id: 8, name: '局长', kind: 'dog', breed: '柴犬', age: 'adult', ageText: '3 岁', emoji: '🦊', badge: '表情包', traits: ['聪明', '已绝育', '爱散步'], story: '因主人出国无法带走。傲娇又深情，散步时永远走在你前面三步，但每走十步会回头看你一眼。', days: '已等待 71 天' },
];
let petKind = 'all', petAge = 'all';
const ageName = { young: '幼年', adult: '成年', senior: '老年' };
function renderPets() {
  const list = pets.filter((p) => (petKind === 'all' || p.kind === petKind) && (petAge === 'all' || p.age === petAge));
  const kindName = petKind === 'all' ? '全部毛孩子' : petKind === 'cat' ? '猫咪' : '狗狗';
  $('#resultNote').textContent = `共 ${list.length} 只${kindName}${petAge !== 'all' ? ' · ' + ageName[petAge] : ''}，点开卡片看它的故事`;
  $('#petEmpty').hidden = list.length > 0;
  $('#petGrid').innerHTML = list.map((p, i) => `
    <article class="pet-card" data-id="${p.id}" style="animation-delay:${REDUCED ? 0 : i * 45}ms" tabindex="0" role="button" aria-label="查看${p.name}的档案">
      <div class="pet-art ${p.kind}-art"><span class="pet-badge ${p.badge === '新到' ? 'new' : ''}">${p.badge}</span><span class="pet-emoji">${p.emoji}</span></div>
      <div class="pet-info"><h3>${p.name}</h3><span class="breed">${p.breed} · ${p.ageText}</span>
        <div class="pet-tags">${p.traits.map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="pet-foot"><span>${p.days}</span><b>看档案 →</b></div>
      </div>
    </article>`).join('');
  $$('.pet-card').forEach((card) => {
    const open = () => openPet(pets.find((p) => p.id === +card.dataset.id));
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
}
function openPet(p) {
  if (!p) return;
  const box = $('#petModalCard');
  box.innerHTML = `<button class="modal-close" type="button" aria-label="关闭">×</button>
    <div class="modal-emoji">${p.emoji}</div>
    <h2>${p.name} <span class="m-breed">· ${p.breed} · ${p.ageText}</span></h2>
    <p class="m-story">${p.story}</p>
    <div class="m-facts"><div>性格标签<b>${p.traits.join(' · ')}</b></div><div>等待时间<b>${p.days}</b></div><div>健康状态<b>已绝育 · 疫苗齐全</b></div><div>适合家庭<b>${p.age === 'senior' ? '安静陪伴型' : '有耐心即可'}</b></div></div>
    <button class="modal-apply" type="button">申请见见 ${p.name} →</button>`;
  $('#petModal').hidden = false;
  $('.modal-close', box).addEventListener('click', () => { $('#petModal').hidden = true; });
  $('.modal-apply', box).addEventListener('click', () => {
    $('#petModal').hidden = true;
    const sel = $('#aPet');
    if (![...sel.options].some((o) => o.value === p.name)) sel.add(new Option(p.name + ' · ' + p.breed, p.name));
    sel.value = p.name;
    $('#apply').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    toast(`已为你选中「${p.name}」，填完申请就能见面啦`);
  });
}
function initPets() {
  $('#petFilters').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('age-btn')) {
      petAge = b.dataset.age;
      $$('.age-btn').forEach((n) => n.classList.toggle('active', n === b));
    } else {
      petKind = b.dataset.kind;
      $$('#petFilters button:not(.age-btn)').forEach((n) => n.classList.toggle('active', n === b));
    }
    renderPets();
  });
  $('#petModal').addEventListener('click', (e) => { if (e.target === e.currentTarget) $('#petModal').hidden = true; });
  $('#aPet').innerHTML = '<option value="">请选择（可后续调整）</option>' + pets.map((p) => `<option>${p.name} · ${p.breed}</option>`).join('');
  renderPets();
}

/* ---------- 领养流程 ---------- */
const steps = [
  { no: '壹', title: '填写申请', desc: '告诉我们你的生活状态、养宠经验，以及想见见谁。' },
  { no: '贰', title: '电话沟通', desc: '志愿者 48 小时内联系你，聊聊你和它的性格是否合适。' },
  { no: '叁', title: '见面互动', desc: '来救助站和它相处一小时，看它会不会主动靠近你。' },
  { no: '肆', title: '家访试养', desc: '我们来看看阳台是否封窗，再给它 30 天试养期。' },
  { no: '伍', title: '正式回家', desc: '签领养协议，办免疫登记，从此它有了名字和归处。' },
];
function initSteps() {
  $('#steps').innerHTML = steps.map((s, i) => `<div class="step" data-i="${i}"><span class="step-no">${s.no}</span><div><h3>${s.title}</h3><p>${s.desc}</p></div></div>`).join('');
  $('#steps').addEventListener('click', (e) => {
    const b = e.target.closest('.step'); if (!b) return;
    toast(`第 ${+b.dataset.i + 1} 步 · ${steps[+b.dataset.i].title}`);
  });
}

/* ---------- 多步申请表单 ---------- */
let page = 0;
const wizardPages = () => $$('.wiz-page');
function validatePage(p) {
  const err = $('#aError'); err.hidden = true;
  const ids = p === 0 ? ['aName', 'aPhone', 'aCity'] : p === 1 ? ['aHome', 'aExp', 'aFamily'] : ['aPet'];
  for (const id of ids) {
    const el = $('#' + id);
    el.classList.remove('err');
    if (!el.value.trim()) { el.classList.add('err'); err.textContent = id === 'aPhone' ? '请填写手机号' : `请填写/选择「${$('label[for=' + id + ']').textContent}」`; err.hidden = false; el.focus(); return false; }
    if (id === 'aPhone' && !/^1[3-9]\d{9}$/.test(el.value.trim())) { el.classList.add('err'); err.textContent = '请输入正确的 11 位手机号'; err.hidden = false; el.focus(); return false; }
  }
  return true;
}
function showPage(n) {
  page = n;
  wizardPages().forEach((p) => { p.hidden = +p.dataset.page !== n; });
  $$('#wizardSteps span').forEach((s, i) => { s.classList.toggle('active', i === n); s.classList.toggle('done', i < n); });
  $('#wizPrev').hidden = n === 0;
  $('#wizNext').textContent = n === 2 ? '提交申请 →' : '下一步 →';
  $('#aError').hidden = true;
}
function initWizard() {
  showPage(0);
  $('#wizPrev').addEventListener('click', () => showPage(page - 1));
  $('#wizNext').addEventListener('click', () => {
    if (!validatePage(page)) return;
    if (page < 2) { showPage(page + 1); return; }
    const btn = $('#wizNext'); btn.disabled = true; btn.textContent = '提交中…';
    setTimeout(() => {
      btn.disabled = false; btn.textContent = '提交申请 →';
      $('#successText').innerHTML = `${$('#aName').value.trim()}，你选择了 <b>${$('#aPet').value || '由我们推荐'}</b><br>志愿者会在 48 小时内联系你安排见面`;
      $('#successCode').textContent = 'TM' + String(Math.floor(100000 + Math.random() * 900000));
      $('#successMask').hidden = false;
      $('#applyForm').reset(); showPage(0);
    }, 800);
  });
  $('#applyForm').addEventListener('submit', (e) => e.preventDefault());
  $('#successClose').addEventListener('click', () => { $('#successMask').hidden = true; toast('谢谢你给它们一个机会'); });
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
    $$('.sec-head, .about-card, .pet-card, .step, .story-card, .wizard').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
}
initPets();
initSteps();
initWizard();
countUp();
initGlobal();
