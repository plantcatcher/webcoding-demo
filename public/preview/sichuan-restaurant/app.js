/* 蜀味堂 · 川湘菜馆落地页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 招牌菜 ---------- */
const signatures = [
  { emoji: '🍲', name: '牛油老灶火锅', tag: '镇店', spice: 3, price: 88, unit: '锅底', desc: '三十一味香料炒足四小时，牛油红亮，越煮越香不返苦。', bg: 'linear-gradient(150deg,#8e0e18,#c8202e)' },
  { emoji: '🥩', name: '水煮牛肉', tag: '必点', spice: 3, price: 68, unit: '份', desc: '牛里脊现切现浆，滚油泼下去的一刻，花椒的麻香炸满整屋。', bg: 'linear-gradient(150deg,#a3121f,#e8402f)' },
  { emoji: '🐔', name: '歌乐山辣子鸡', tag: '招牌', spice: 2, price: 58, unit: '份', desc: '在辣椒堆里找鸡丁才够江湖。鸡块炸到酥香，连骨头都是脆的。', bg: 'linear-gradient(150deg,#c23c10,#e8853d)' },
  { emoji: '🩸', name: '重庆毛血旺', tag: '经典', spice: 3, price: 62, unit: '份', desc: '鸭血滑嫩、毛肚脆弹、午餐肉厚切，一盆红油见真章。', bg: 'linear-gradient(150deg,#7a0d16,#a3121f)' },
  { emoji: '🐟', name: '沸腾鱼', tag: '人气', spice: 2, price: 78, unit: '份', desc: '草鱼现杀切片，七成油温锁住鲜嫩，上桌时油还在沸腾。', bg: 'linear-gradient(150deg,#b5540e,#e8a23d)' },
  { emoji: '🍆', name: '鱼香茄子煲', tag: '下饭', spice: 1, price: 32, unit: '份', desc: '泡辣椒与姜蒜的黄金配比，酸甜微辣，米饭杀手第一名。', bg: 'linear-gradient(150deg,#6e3d8e,#a05ab5)' },
];
const chiliStr = (n) => '🌶'.repeat(n) + '<span style="opacity:.25">' + '🌶'.repeat(3 - n) + '</span>';
function renderSignatures() {
  $('#dishGrid').innerHTML = signatures.map((d) => `
    <article class="dish-card reveal">
      <div class="dish-visual" style="background:${d.bg}">
        <span class="plate" style="background:rgba(255,250,240,.92)">${d.emoji}</span>
        <span class="spice">${chiliStr(d.spice)}</span>
      </div>
      <div class="dish-body">
        <h3>${d.name}<span class="dish-tagline">${d.tag}</span></h3>
        <p>${d.desc}</p>
        <div class="dish-foot">
          <span class="dish-price">¥<b>${d.price}</b> /${d.unit}</span>
          <span class="dish-order">订座来尝 <span>→</span></span>
        </div>
      </div>
    </article>`).join('');
  $$('.dish-card').forEach((card) => card.addEventListener('click', () => {
    $('#book').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    toast(`想吃「${card.querySelector('h3').firstChild.textContent}」？先订个座吧`);
  }));
}

/* ---------- 菜单 ---------- */
const menuData = {
  hot: [
    { name: '水煮牛肉', desc: '牛里脊 · 莴笋尖打底', price: 68, spicy: 3 },
    { name: '歌乐山辣子鸡', desc: '三黄鸡 · 满天星干辣椒', price: 58, spicy: 2 },
    { name: '重庆毛血旺', desc: '鸭血 · 毛肚 · 黄喉', price: 62, spicy: 3 },
    { name: '沸腾鱼', desc: '鲜活草鱼 · 现杀现片', price: 78, spicy: 2 },
    { name: '回锅肉', desc: '二刀坐墩肉 · 郫县豆瓣', price: 42, spicy: 1 },
    { name: '麻婆豆腐', desc: '胆水豆腐 · 牛肉臊子', price: 28, spicy: 2 },
    { name: '干煸四季豆', desc: '芽菜肉末 · 干香微辣', price: 26, spicy: 1 },
    { name: '鱼香茄子煲', desc: '泡椒鱼香味 · 砂锅上桌', price: 32, spicy: 1 },
  ],
  cold: [
    { name: '夫妻肺片', desc: '牛肉牛杂 · 红油秘制', price: 38, spicy: 2 },
    { name: '口水鸡', desc: '土公鸡 · 麻辣鲜香', price: 36, spicy: 2 },
    { name: '蒜泥白肉', desc: '二刀肉 · 复制酱油', price: 34, spicy: 1 },
    { name: '泡椒凤爪', desc: '野山椒泡制 · 脆爽', price: 26, spicy: 2 },
    { name: '川北凉粉', desc: '豌豆凉粉 · 红油旋子', price: 16, spicy: 2 },
    { name: '烧椒皮蛋', desc: '炭火烧椒 · 溏心皮蛋', price: 18, spicy: 1 },
  ],
  soup: [
    { name: '酸萝卜老鸭汤', desc: '散养老鸭 · 炖足三小时', price: 58, spicy: 0 },
    { name: '番茄牛尾汤', desc: '牛尾慢煨 · 酸甜开胃', price: 48, spicy: 0 },
    { name: '酸菜粉丝汤', desc: '老坛酸菜 · 红薯粉丝', price: 18, spicy: 1 },
    { name: '豌豆尖酥肉汤', desc: '现炸酥肉 · 时令豌豆尖', price: 28, spicy: 0 },
  ],
  staple: [
    { name: '重庆小面', desc: '碱水面 · 油辣子飘香', price: 12, spicy: 2 },
    { name: '红油抄手', desc: '手包抄手 · 皮薄馅足', price: 16, spicy: 2 },
    { name: '担担面', desc: '芽菜肉臊 · 麻酱打底', price: 14, spicy: 1 },
    { name: '红糖糍粑', desc: '手工糯米 · 黄豆粉红糖', price: 18, spicy: 0 },
    { name: '酱油炒饭', desc: '隔夜饭猛火 · 猪油香', price: 12, spicy: 0 },
    { name: '冰粉', desc: '手搓冰粉 · 红糖山楂', price: 8, spicy: 0 },
  ],
};
const catNames = { hot: '热菜', cold: '凉菜', soup: '汤羹', staple: '主食' };
function renderMenu(cat) {
  $('#menuList').innerHTML = menuData[cat].map((m, i) => `
    <div class="menu-item" style="animation-delay:${i * 45}ms">
      <span class="m-name">${m.name}</span>
      <span class="m-desc">${m.desc}</span>
      <span class="m-dots"></span>
      <span class="m-spicy">${'🌶'.repeat(m.spicy)}</span>
      <span class="m-price">¥${m.price}</span>
    </div>`).join('');
}

/* ---------- 订座表单 ---------- */
function initForm() {
  const picker = $('#guestPicker');
  let guests = 4;
  picker.addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    guests = +btn.dataset.n;
    $$('button', picker).forEach((b) => b.classList.toggle('active', b === btn));
  });
  // 日期下限为今天
  const dateInput = $('#fDate');
  const today = new Date();
  dateInput.min = today.toISOString().split('T')[0];

  $('#bookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#fName'), phone = $('#fPhone'), time = $('#fTime');
    const err = $('#fError');
    [name, phone].forEach((i) => i.classList.remove('err'));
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
      submit.disabled = false; submit.textContent = '提交订座';
      const d = new Date(dateInput.value + 'T00:00:00');
      const dateStr = `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
      $('#successText').innerHTML = `${name.value.trim()}，已为您预留 <b>${dateStr} ${time.value.split(' ')[0]}</b> 的 <b>${guests === 10 ? '10 人以上' : guests + ' 人'}</b> 座位`;
      $('#successCode').textContent = 'SWT' + String(Math.floor(100000 + Math.random() * 900000));
      $('#successMask').hidden = false;
    }, 800);
  });
  $('#successClose').addEventListener('click', () => {
    $('#successMask').hidden = true;
    $('#bookForm').reset();
    $$('button', picker).forEach((b) => b.classList.toggle('active', b.dataset.n === '4'));
    toast('期待您光临蜀味堂');
  });
  $('#successMask').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) $('#successMask').hidden = true;
  });
}

/* ---------- 全局交互 ---------- */
function initGlobal() {
  // 顶栏滚动态
  const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // 汉堡菜单
  $('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  // 入场动画
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.dish-card, .voice-card, .sec-head, .scene-copy, .scene-art, .book-inner, .visit-info, .map-card, .menu-item').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
  // 菜单 tab
  $('#menuTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    $$('#menuTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    renderMenu(btn.dataset.cat);
  });
}

renderSignatures();
renderMenu('hot');
initForm();
initGlobal();
