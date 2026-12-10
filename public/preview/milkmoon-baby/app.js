/* 奶月 MilkMoon · 婴幼儿洗护产品页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const money = (n) => '¥' + n.toLocaleString('zh-CN');

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2100);
}

/* ================= 产品数据 ================= */
const VIEW_INFO = {
  wash:   { name: '洗发沐浴露', spec: '400 ml · 燕麦氨基酸' },
  lotion: { name: '舒缓润肤乳', spec: '400 ml · 神经酰胺 NP' },
  balm:   { name: '护臀舒缓霜', spec: '50 g · 氧化锌 + 乳木果油' },
  set:    { name: '舒缓三件套', spec: '洗护 + 润肤 + 护臀 · 礼盒装' },
};
const SIZES = {
  200: { price: 168, was: 208, sku: 'MM-BATH-200', stock: 286, name: '洗发沐浴露 · 200ml', view: 'wash' },
  400: { price: 258, was: 318, sku: 'MM-BATH-400', stock: 143, name: '洗发沐浴露 · 400ml', view: 'wash' },
  set: { price: 398, was: 498, sku: 'MM-SET-3', stock: 52, name: '舒缓三件套 · 礼盒', view: 'set' },
};
const SCENTS = {
  free:  { label: '无香精', suffix: 'F', stockMod: 0 },
  light: { label: '淡香（燕麦奶香）', suffix: 'L', stockMod: -17 },
};
const state = { size: '200', scent: 'free', qty: 1, view: 'wash' };

/* ================= 画廊 ================= */
function setView(view, fromThumb) {
  state.view = view;
  $$('#stageArt .p-view').forEach((el) => el.classList.toggle('is-active', el.dataset.view === view));
  $$('#thumbs .thumb').forEach((el) => {
    const on = el.dataset.view === view;
    el.classList.toggle('is-active', on);
    el.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  const info = VIEW_INFO[view];
  const cap = $('#stageCaption');
  cap.innerHTML = `<b>${info.name}</b><span>${info.spec}</span>`;
  const art = $('#stageArt');
  art.style.transform = 'translateY(-6px)';
  setTimeout(() => { art.style.transform = ''; }, 180);
  if (fromThumb) toast(`已切换至「${info.name}」`);
}

$('#thumbs').addEventListener('click', (e) => {
  const btn = e.target.closest('.thumb');
  if (btn) setView(btn.dataset.view, true);
});

/* ================= 规格 / 香型 ================= */
function currentStock() {
  return SIZES[state.size].stock + SCENTS[state.scent].stockMod;
}
function updatePurchase() {
  const size = SIZES[state.size];
  const scent = SCENTS[state.scent];
  const sku = `${size.sku}-${scent.suffix}`;
  $('#pPrice').textContent = size.price;
  $('#pWas').textContent = money(size.was);
  $('#pSave').textContent = `省 ${money(size.was - size.price)}`;
  $('#pSku').textContent = sku;
  const stock = currentStock();
  $('#pStock').textContent = stock < 60 ? `紧张（仅剩 ${stock} 件）` : `充足（${stock} 件）`;
  $('#sizeLabel').textContent = state.size === 'set' ? '三件套' : `${state.size} ml`;
  $('#scentLabel').textContent = state.scent === 'free' ? '无香精' : '淡香';
  $('#addPrice').textContent = money(size.price * state.qty);
  $('#sbName').textContent = size.name;
  $('#sbPrice').textContent = money(size.price);
  const sbUse = $('#stickyBuy use');
  if (sbUse) sbUse.setAttribute('href', '#prod-' + (state.size === 'set' ? 'set' : 'wash'));
  $$('#sizeRow .opt').forEach((b) => b.classList.toggle('is-active', b.dataset.size === state.size));
  $$('#scentRow .opt').forEach((b) => b.classList.toggle('is-active', b.dataset.scent === state.scent));
  $('#qty').value = state.qty;
}
$('#sizeRow').addEventListener('click', (e) => {
  const btn = e.target.closest('.opt');
  if (!btn) return;
  state.size = btn.dataset.size;
  updatePurchase();
  toast(`已选择：${SIZES[state.size].name}`);
});
$('#scentRow').addEventListener('click', (e) => {
  const btn = e.target.closest('.opt');
  if (!btn) return;
  state.scent = btn.dataset.scent;
  updatePurchase();
  toast(`已选择：${SCENTS[state.scent].label}`);
});

/* ================= 数量 ================= */
function setQty(n) {
  state.qty = Math.max(1, Math.min(20, n || 1));
  updatePurchase();
}
$('#qtyMinus').addEventListener('click', () => setQty(state.qty - 1));
$('#qtyPlus').addEventListener('click', () => setQty(state.qty + 1));
$('#qty').addEventListener('input', (e) => {
  const v = e.target.value.replace(/[^\d]/g, '');
  e.target.value = v;
  if (v) state.qty = Math.max(1, Math.min(20, +v));
  $('#addPrice').textContent = money(SIZES[state.size].price * state.qty);
});
$('#qty').addEventListener('blur', () => setQty(state.qty));

/* ================= 购物袋 ================= */
let cart = [];
const cartKey = (size, scent) => size + '-' + scent;

function cartQty() { return cart.reduce((a, x) => a + x.qty, 0); }
function cartSubtotal() { return cart.reduce((a, x) => a + x.price * x.qty, 0); }

function renderCart() {
  const n = cartQty();
  const badge = $('#cartCount');
  badge.textContent = n;
  badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop');
  $('#drawerCount').textContent = n;
  const total = cartSubtotal();
  $('#drawerTotal').textContent = money(total);
  const left = 299 - total;
  $('#drawerShip').textContent = left > 0 ? `再买 ${money(left)} 即可免运费` : '已享顺丰包邮 · 48 小时内发出';
  $('#drawerBody').innerHTML = cart.length ? cart.map((x) => `
    <div class="cart-line" data-key="${x.key}">
      <span class="cl-thumb"><svg viewBox="0 0 420 500"><use href="#prod-${x.view}"/></svg></span>
      <div class="cl-info">
        <b>${x.name}</b>
        <small>${x.scentLabel} · SKU ${x.sku}</small>
        <div class="cl-qty">
          <button data-act="minus" aria-label="减少">−</button><span>${x.qty}</span><button data-act="plus" aria-label="增加">+</button>
        </div>
      </div>
      <div class="cl-right">
        <span class="cl-price">${money(x.price * x.qty)}</span>
        <button class="cl-del" data-act="del" aria-label="移除">×</button>
      </div>
    </div>`).join('') : '<p class="drawer-empty"><span>☾</span>购物袋还空着。<br>挑一套温和的，把洗澡变成晚安仪式。</p>';
}

function addToCart() {
  const size = SIZES[state.size];
  const scent = SCENTS[state.scent];
  const key = cartKey(state.size, state.scent);
  const existing = cart.find((x) => x.key === key);
  if (existing) existing.qty = Math.min(99, existing.qty + state.qty);
  else cart.push({
    key, name: size.name, price: size.price, qty: state.qty,
    scentLabel: scent.label, sku: `${size.sku}-${scent.suffix}`,
    view: state.size === 'set' ? 'set' : 'wash',
  });
  renderCart();
  openDrawer();
  toast(`已加入购物袋 · ${size.name} × ${state.qty}`);
  const btn = $('#addCart');
  btn.classList.add('added');
  setTimeout(() => btn.classList.remove('added'), 900);
}

function openDrawer() {
  $('#drawerMask').hidden = false;
  $('#cartDrawer').classList.add('open');
  $('#cartDrawer').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeDrawer() {
  $('#cartDrawer').classList.remove('open');
  $('#cartDrawer').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  setTimeout(() => { $('#drawerMask').hidden = true; }, 380);
}

$('#addCart').addEventListener('click', addToCart);
$('#sbAdd').addEventListener('click', addToCart);
$('#cartBtn').addEventListener('click', () => { renderCart(); openDrawer(); });
$('#drawerClose').addEventListener('click', closeDrawer);
$('#drawerMask').addEventListener('click', closeDrawer);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

$('#drawerBody').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const line = btn.closest('.cart-line');
  const item = cart.find((x) => x.key === line.dataset.key);
  if (!item) return;
  if (btn.dataset.act === 'plus') item.qty = Math.min(99, item.qty + 1);
  if (btn.dataset.act === 'minus') item.qty--;
  if (btn.dataset.act === 'del' || item.qty <= 0) {
    cart = cart.filter((x) => x !== item);
    toast('已从购物袋移除');
  }
  renderCart();
});

$('#checkoutBtn').addEventListener('click', () => {
  if (!cart.length) { toast('购物袋空空的，先挑一套吧'); return; }
  toast(`演示模板：已为你准备结算 ${money(cartSubtotal())}`);
});

/* ================= 成分 ================= */
const INGREDIENTS = [
  {
    cn: '水', inci: 'Aqua', purpose: '配方基底', pct: '基底',
    tags: ['nofrag', 'noalcohol', 'nopres'],
    desc: '经过三重纯化的去离子水，是整个配方的溶剂。我们不用自来水直接灌装，避免水中矿物质残留刺激宝宝皮肤。',
  },
  {
    cn: '燕麦氨基酸表活', inci: 'Sodium Cocoyl Isethionate', purpose: '温和清洁', pct: '12%',
    tags: ['nofrag', 'noalcohol', 'nopres'],
    desc: '从椰子油与燕麦中提取的氨基酸系表面活性剂，pH 5.5 弱酸性，接近宝宝皮肤本身。起泡细腻，冲一遍就干净，不需要反复揉搓。',
  },
  {
    cn: '胶态燕麦', inci: 'Colloidal Oatmeal', purpose: '舒缓干痒', pct: '3%',
    tags: ['nofrag', 'noalcohol', 'nopres'],
    desc: '把整粒燕麦研磨成微米级粉末悬浮在水中，能在皮肤表面形成一层保湿膜。是皮肤科常用的舒缓成分，对湿疹期皮肤友好。',
  },
  {
    cn: '甘油', inci: 'Glycerin', purpose: '吸湿保湿', pct: '5%',
    tags: ['nofrag', 'noalcohol', 'nopres'],
    desc: '植物来源的保湿剂，把空气中的水分「抓」到角质层里。洗后皮肤不紧绷，靠的就是它。',
  },
  {
    cn: '神经酰胺 NP', inci: 'Ceramide NP', purpose: '修护屏障', pct: '0.5%',
    tags: ['nofrag', 'noalcohol', 'nopres'],
    desc: '皮肤角质层里天然存在的脂质之一。宝宝的屏障还没发育完全，补充神经酰胺能帮助减少水分流失，降低外界刺激。',
  },
  {
    cn: '乳木果油', inci: 'Butyrospermum Parkii Butter', purpose: '封闭滋润', pct: '4%',
    tags: ['nofrag', 'noalcohol', 'nopres'],
    desc: '西非乳木果树果实的油脂，富含脂肪酸。在皮肤表面形成一层透气的保护膜，适合干燥、脱屑的部位。',
  },
  {
    cn: '燕麦奶香（淡香版）', inci: 'Avena Sativa Extract', purpose: '自然气味', pct: '0.2%',
    tags: ['noalcohol', 'nopres'],
    desc: '仅「淡香」版本含有。来自燕麦本身的天然气味，不额外添加合成香精。无香精版本完全不含此成分。',
  },
  {
    cn: '苯氧乙醇（淡香版微量）', inci: 'Phenoxyethanol', purpose: '体系稳定', pct: '<0.1%',
    tags: ['nofrag', 'noalcohol'],
    desc: '仅用于「淡香」版本的稳定性保障，添加量远低于法规上限。追求极致纯净的家长可选择无香精版本，全程不含任何防腐体系。',
  },
  {
    cn: '柠檬酸', inci: 'Citric Acid', purpose: '调节 pH', pct: '微量',
    tags: ['nofrag', 'noalcohol', 'nopres'],
    desc: '食品级柠檬酸，把配方 pH 稳定在 5.5 左右，与宝宝健康皮肤的弱酸性环境一致。',
  },
  {
    cn: '生育酚（维生素 E）', inci: 'Tocopherol', purpose: '抗氧化', pct: '0.1%',
    tags: ['nofrag', 'noalcohol', 'nopres'],
    desc: '天然维生素 E，保护配方中的植物油不被氧化变质。它不是防腐剂，而是让油脂成分保持新鲜的抗氧化剂。',
  },
];
const TAG_LABEL = { nofrag: '无香精', noalcohol: '无酒精', nopres: '无防腐剂' };
const TAG_CLASS = { nofrag: 'b-frag', noalcohol: 'b-alc', nopres: 'b-pres' };

/* 用数据回填筛选按钮计数，避免硬编码与成分表不一致 */
function syncIngCounts() {
  const count = (f) => f === 'all' ? INGREDIENTS.length : INGREDIENTS.filter((i) => i.tags.includes(f)).length;
  $$('#ingFilter .chip').forEach((c) => {
    const n = c.querySelector('i');
    if (n) n.textContent = count(c.dataset.f);
  });
}

function renderIngredients(filter = 'all') {
  const list = $('#ingList');
  list.innerHTML = INGREDIENTS.map((ing, i) => {
    const show = filter === 'all' || ing.tags.includes(filter);
    const badges = ing.tags.map((t) => `<span class="ib ${TAG_CLASS[t]}">${TAG_LABEL[t]}</span>`).join('');
    return `
    <article class="ing-item${show ? '' : ' hide'}" data-tags="${ing.tags.join(',')}">
      <button class="ing-btn" aria-expanded="false">
        <span class="ing-idx">${String(i + 1).padStart(2, '0')}</span>
        <span class="ing-name"><b>${ing.cn}</b><small>${ing.inci}</small></span>
        <span class="ing-badges">${badges}</span>
        <span class="ing-plus" aria-hidden="true"></span>
      </button>
      <div class="ing-detail"><div class="ing-detail-in"><div class="ing-detail-body">
        <dl>
          <dt>INCI 名称</dt><dd class="inci">${ing.inci}</dd>
          <dt>添加目的</dt><dd>${ing.purpose} · 约占 ${ing.pct}</dd>
        </dl>
        <p>${ing.desc}</p>
        <p class="ing-note">配方依据：EWG Skin Deep 评分 · 国家化妆品安全技术规范（2022 版）</p>
      </div></div></div>
    </article>`;
  }).join('');
  const any = list.querySelectorAll('.ing-item:not(.hide)').length;
  $('#ingHint').textContent = any ? `当前显示 ${any} 种成分，点击展开查看 INCI 与添加目的。` : '该筛选下暂无成分。';
}

$('#ingList').addEventListener('click', (e) => {
  const btn = e.target.closest('.ing-btn');
  if (!btn) return;
  const item = btn.closest('.ing-item');
  const open = item.classList.contains('open');
  // 一次只展开一条，保持版面安静
  $$('#ingList .ing-item.open').forEach((el) => {
    el.classList.remove('open');
    el.querySelector('.ing-btn').setAttribute('aria-expanded', 'false');
  });
  if (!open) {
    item.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
});

$('#ingFilter').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  $$('#ingFilter .chip').forEach((c) => c.classList.toggle('is-active', c === chip));
  renderIngredients(chip.dataset.f);
});

/* ================= 评价 ================= */
const AV_COLORS = ['#8aa6b2', '#c9b394', '#a3b0a0', '#b9a2a8', '#9c9fb3', '#c2a98c'];
const REVIEWS = [
  {
    name: '豆豆妈妈', age: '6–12 个月', stars: 5, time: '3 天前', likes: 42,
    tags: ['洗后不干', '无香不刺鼻'], color: '#8aa6b2',
    text: '宝宝从出生就有湿疹，换过三个牌子都泛红。这套用了两周，洗澡后小腿不再起皮屑了。无香精版本真的没有味道，凑近闻只有很淡很淡的燕麦味，安心。',
  },
  {
    name: '小满爸爸', age: '1–2 岁', stars: 5, time: '1 周前', likes: 28,
    tags: ['泡沫细腻', '宝宝不抗拒'], color: '#c9b394',
    text: '最怕洗头时泡沫进眼睛。这个是真的不辣眼睛，女儿现在会自己喊「泡泡」。泵头一按的量刚好够洗全身，不用挤半天。',
  },
  {
    name: '阿桃', age: '0–6 个月', stars: 4, time: '1 周前', likes: 15,
    tags: ['成分透明'], color: '#a3b0a0',
    text: '冲着成分表买的，10 种成分确实干净。扣一星是因为 200ml 用得有点快，一个月就没了，建议直接上 400ml 或者三件套更划算。',
  },
  {
    name: '一颗西柚', age: '2 岁以上', stars: 5, time: '2 周前', likes: 33,
    tags: ['回购第 3 套', '洗后不干'], color: '#b9a2a8',
    text: '已经回购第三套了。儿子三岁半，皮肤还是很敏感，这款洗完全身滑滑的不用急着涂乳液也不紧绷。护臀霜对红屁屁也有效，换尿布前薄涂一层。',
  },
  {
    name: '凌晨三点', age: '6–12 个月', stars: 5, time: '3 周前', likes: 21,
    tags: ['无香不刺鼻'], color: '#9c9fb3',
    text: '新手妈妈焦虑期，把成分一条条查过 EWG 才下单。客服还发了第三方检测报告，这点很加分。用下来宝宝皮肤稳定，没有出现任何不适。',
  },
];

function starRow(n, cls = 'rc-stars') {
  return `<span class="${cls}">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
}
function renderReviews() {
  $('#reviewList').innerHTML = REVIEWS.map((r, i) => `
    <article class="review-card" style="animation-delay:${i * 55}ms">
      <div class="rc-head">
        <span class="rc-avatar" style="background:${r.color}">${r.name.slice(0, 1)}</span>
        <div class="rc-meta">
          <b>${r.name}<span class="rc-verified">已购买</span></b>
          <small>${r.age} · ${r.time}</small>
        </div>
        ${starRow(r.stars)}
      </div>
      <p class="rc-body">${r.text}</p>
      <div class="rc-tags">${r.tags.map((t) => `<span class="rc-tag">#${t}</span>`).join('')}</div>
      <div class="rc-foot">
        <button class="like-btn" data-likes="${r.likes}">♡ 有帮助 ${r.likes}</button>
        <span>已购买：${SIZES.set.name}</span>
      </div>
    </article>`).join('');
}
$('#reviewList').addEventListener('click', (e) => {
  const btn = e.target.closest('.like-btn');
  if (!btn) return;
  const liked = btn.classList.toggle('liked');
  const base = +btn.dataset.likes;
  btn.textContent = `${liked ? '♥' : '♡'} 有帮助 ${base + (liked ? 1 : 0)}`;
});

/* 写评价 */
let rfStars = 0;
$('#writeBtn').addEventListener('click', () => {
  const form = $('#reviewForm');
  form.hidden = false;
  form.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
  $('#rfName').focus({ preventScroll: true });
});
$('#rfCancel').addEventListener('click', () => { $('#reviewForm').hidden = true; });
$('#rfStars').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  rfStars = +btn.dataset.v;
  $$('#rfStars button').forEach((b) => b.classList.toggle('on', +b.dataset.v <= rfStars));
  $('#rfStarLabel').textContent = ['', '不太满意', '一般', '还不错', '很满意', '非常推荐'][rfStars];
});
$('#reviewForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#rfName').value.trim();
  const text = $('#rfText').value.trim();
  if (!rfStars) { toast('先点星星打个分吧'); return; }
  if (!name) { $('#rfName').focus(); toast('请填写昵称'); return; }
  if (text.length < 8) { $('#rfText').focus(); toast('评价内容再写详细一点（至少 8 字）'); return; }
  const review = {
    name, age: $('#rfAge').value, stars: rfStars, time: '刚刚', likes: 0,
    tags: ['新评价'], color: AV_COLORS[Math.floor(Math.random() * AV_COLORS.length)], text,
  };
  REVIEWS.unshift(review);
  renderReviews();
  $('#reviewForm').hidden = true;
  $('#rfText').value = ''; $('#rfName').value = '';
  rfStars = 0;
  $$('#rfStars button').forEach((b) => b.classList.remove('on'));
  $('#rfStarLabel').textContent = '点击星星打分';
  toast('评价已发布，谢谢你分享');
});

/* ================= 订阅 ================= */
$('#nlForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('#nlEmail').value.trim();
  const msg = $('#nlMsg');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    msg.textContent = '邮箱格式好像不太对，再检查一下？';
    msg.className = 'nl-msg err';
    return;
  }
  msg.textContent = '订阅成功，第一封月亮信正在路上 ☾';
  msg.className = 'nl-msg ok';
  $('#nlEmail').value = '';
});

/* ================= 滚动 / 导航 ================= */
const onScroll = () => {
  $('#top').classList.toggle('scrolled', scrollY > 8);
  const sticky = $('#stickyBuy');
  sticky.classList.toggle('show', scrollY > 460);
  // 兜底：快速跳转时 IntersectionObserver 可能漏判超高区块，这里按位置补触发
  if (!REDUCED) {
    $$('.reveal:not(.in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.94 && r.bottom > 0) el.classList.add('in');
    });
  }
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

$('#burger').addEventListener('click', () => {
  const nav = $('#nav');
  const open = nav.classList.toggle('open');
  $('#burger').classList.toggle('open', open);
  $('#burger').setAttribute('aria-expanded', open ? 'true' : 'false');
});
$$('#nav a').forEach((a) => a.addEventListener('click', () => {
  $('#nav').classList.remove('open');
  $('#burger').classList.remove('open');
  $('#burger').setAttribute('aria-expanded', 'false');
}));

/* scrollspy */
const spyLinks = $$('#nav a');
const spySections = spyLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
if (spySections.length) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      spyLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  spySections.forEach((s) => spy.observe(s));
}

/* reveal */
$$('.sec-head, .ing-layout, .ritual-in, .review-layout, .story-in, .cert-in').forEach((el) => el.classList.add('reveal'));
if (REDUCED) {
  $$('.reveal').forEach((el) => el.classList.add('in'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
}

/* 滚动数字 */
$$('[data-count]').forEach((el) => {
  const target = parseFloat(el.dataset.count);
  const fmt = (v) => target >= 1000 ? Math.round(v).toLocaleString('zh-CN') : String(Math.round(v));
  if (REDUCED) { el.textContent = fmt(target); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(el);
      const t0 = performance.now(), dur = 1400;
      (function step(t) {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: .5 });
  io.observe(el);
});

/* 评分分布条入场 */
if (!REDUCED) {
  const distEl = $('#dist');
  if (distEl) {
    $$('#dist .dist-bar i').forEach((i) => { i.style.width = '0'; });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        $$('#dist .dist-bar i').forEach((i, k) => setTimeout(() => { i.style.width = ''; }, k * 90));
      });
    }, { threshold: .4 });
    io.observe(distEl);
  }
}

/* ================= 初始化 ================= */
syncIngCounts();
renderIngredients('all');
renderReviews();
renderCart();
updatePurchase();


