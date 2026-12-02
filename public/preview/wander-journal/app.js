/* ===== 远行笔记 WANDER JOURNAL ===== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toastWrap').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = '.3s'; setTimeout(() => el.remove(), 320); }, 2000);
}

/* ---------- 游记数据 ---------- */
const TAG_NAMES = { mountain: '山野', city: '城市漫游', water: '湖海', food: '风味人间' };
const ARTICLES = [
  {
    id: 'yulong', prov: '云南', tag: 'mountain', scene: 'sc-yulong', date: '2025-11',
    title: '在玉龙雪山 4680 的石碑前，我们谁都没说话',
    desc: '氧气瓶是心理安慰，真正管用的是走慢点。那天云散开的二十分钟，整座雪山像刚被擦亮的银器。',
    readtime: 14, cost: '¥1,860/人', days: '4 天',
    body: [
      '上索道前，导游反复交代：不要跑、不要跳、不要激动。我们当时笑他夸张，直到在 4506 的平台走了二十级台阶，心脏像被人攥住一样咚咚地撞。',
      '真正的震撼发生在中午十一点二十。积压了一上午的云忽然散开一道缝，阳光打在扇子陡的雪壁上，整座山从灰蓝变成刺眼的银白。周围所有人都停下手里的动作，没人说话，只有风声。那一刻你忽然理解了为什么纳西人把它当神山。',
      '下山的路上我们达成了共识：雪山不需要征服，它只需要被看见。',
    ],
    quote: '雪山不需要征服，它只需要被看见。',
    facts: [['4680m', '最高到达'], ['-6°C', '垭口温度'], ['20min', '云散窗口']],
  },
  {
    id: 'dali', prov: '云南', tag: 'water', scene: 'sc-dali', date: '2025-09',
    title: '洱海骑行记：四十公里风和一路的白族酸辣鱼',
    desc: '环洱海东路修好之后，骑行再也不是苦差事。风是真的大，酸辣鱼也是真的值得。',
    readtime: 11, cost: '¥980/人', days: '3 天',
    body: [
      '洱海边的风有个讲究：上午从湖往岸吹，下午反过来。本地人告诉我们，顺时针骑，风永远是顺的。亲测是真的。',
      '骑到挖色镇已经是下午四点，随便钻进一家白族院子改的小馆。酸辣鱼用的是当天的小鲫鱼，酸木瓜的酸和辣椒的冲在汤里打架，配着洱海里捞的银鱼煎蛋，两个人吃到扶墙出门，结账八十六块。',
    ],
    quote: '有些路必须骑得慢，因为风景是有速度的。',
    facts: [['42km', '环湖骑行'], ['¥86', '两人酸辣鱼'], ['3h', '顺时针顺风']],
  },
  {
    id: 'chongqing', prov: '重庆', tag: 'city', scene: 'sc-chongqing', date: '2025-06',
    title: '重庆 48 小时：在 8D 城市里彻底放弃导航',
    desc: '导航说「您已到达目的地」，我抬头看，目的地在我头顶四十米的桥上。',
    readtime: 13, cost: '¥1,200/人', days: '2 天',
    body: [
      '在重庆，导航是善意的谎言。它告诉你直线距离三百米，却没说这中间隔着一座山、两条江和十七层楼的落差。第二天我们索性关了导航，跟着本地人的脚步走，反而哪里都到了。',
      '凌晨一点的观音桥，火锅店的蒸汽混着江风。邻桌的重庆大叔看我们点微辣，痛心疾首地摇头：「你们这个吃法，是对火锅的侮辱。」然后把他那桌的鸭血分了我们一半。',
    ],
    quote: '重庆的神奇在于：你以为在一楼，其实在别人的二十二楼。',
    facts: [['22层', '洪崖洞错觉'], ['¥68', '人均火锅'], ['1点', '凌晨的观音桥']],
  },
  {
    id: 'xinjiang', prov: '新疆', tag: 'mountain', scene: 'sc-xinjiang', date: '2024-09',
    title: '独库公路：一天之内穿过四季',
    desc: '早上在草原穿短袖，中午在达坂裹羽绒服，傍晚在峡谷里看落日把岩壁烧成赤金。',
    readtime: 18, cost: '¥3,600/人', days: '6 天',
    body: [
      '独库公路每年只开放不到五个月。九月我们赶在它关闭前的倒数第二周上路，那拉提的草已经黄了，但正是这种黄绿交杂，让草原看起来像一块巨大的旧地毯。',
      '翻过哈希勒根达坂时海拔 3400 米，车外温度 2 度，雪山触手可及。两小时前我们还在二十多度的草原上吃西瓜。司机师傅说，这条路他跑了十一年，每年六月通车前，都要向修路人鞠一躬——168 位筑路官兵长眠在乔尔玛。',
    ],
    quote: '有些公路通向远方，有些公路本身就是远方。',
    facts: [['561km', '全程'], ['3400m', '最高达坂'], ['168位', '筑路英烈']],
  },
  {
    id: 'xiamen', prov: '福建', tag: 'water', scene: 'sc-xiamen', date: '2024-05',
    title: '厦门的慢，是沙茶面汤底的那种浓',
    desc: '在八市转了三个小时，最后坐在骑楼下吃了一碗十五块的沙茶面。旅行的意义有时候就这么简单。',
    readtime: 9, cost: '¥860/人', days: '3 天',
    body: [
      '八市是厦门的胃。早上七点，海鲜摊的冰块还冒着白气，土笋冻的阿婆已经开始切第一板。我们花三个小时转完这个市场，手上多了一袋五香卷、两个馅饼和一身鱼腥气。',
      '正午在骑楼下躲太阳，随便进了一家没有招牌的沙茶面。汤头浓得挂勺，碱水面筋道，加一份鸭血一份豆腐，十五块。隔壁桌的阿伯看我们拍照，淡淡说了一句：「食饭皇帝大。」意思是吃饭比天大，别拍了，趁热。',
    ],
    quote: '食饭皇帝大。',
    facts: [['¥15', '一碗沙茶面'], ['3h', '八市漫游'], ['7点', '最佳逛市时间']],
  },
  {
    id: 'mogao', prov: '甘肃', tag: 'city', scene: 'sc-mogao', date: '2023-10',
    title: '莫高窟第 220 窟：黑暗中站了四十年的一盏灯',
    desc: '讲解员的手电扫过壁画的那一刻，一千三百年前的长安舞会，在我们眼前重新开场。',
    readtime: 15, cost: '¥2,400/人', days: '4 天',
    body: [
      '莫高窟的窟内没有灯，为的是保护颜料。讲解员打开冷光手电，光束落在 220 窟的《药师经变》上：乐队二十七人，舞者两对，琵琶横抱，舞姿是失传已久的胡旋。画于贞观十六年，距今一千三百八十年。',
      '那位讲解员五十多岁，在莫高窟讲了二十六年。她说最难受的不是枯燥，而是每隔几年回同一个窟，都能看出颜色又淡了一点。「我们不是在讲解，」她说，「我们是在替它们记得。」',
    ],
    quote: '我们不是在讲解，我们是在替它们记得。',
    facts: [['1380年', '壁画年龄'], ['¥238', 'A类票'], ['8个', '普通游客可进窟数']],
  },
  {
    id: 'jilin', prov: '黑龙江', tag: 'mountain', scene: 'sc-jilin', date: '2023-01',
    title: '雪乡之外的东北：在零下三十度等一场雾凇',
    desc: '雾凇是可遇不可求的。凌晨五点蹲守的第三个早晨，松花江给了我们一场盛大的补偿。',
    readtime: 12, cost: '¥1,900/人', days: '4 天',
    body: [
      '雾凇需要三个条件同时成立：气温够低、水汽够足、风够小。我们在松花江边蹲了三个凌晨，前两天都扑了空，睫毛上的霜化了又结。',
      '第三天五点四十，天蒙蒙亮，江雾像牛奶一样漫上来，两岸的柳树一夜之间全部变成了白色珊瑚。日出的光是粉的，照在雾凇上，整个世界安静得像一幅没挂起来的画。旁边架着三脚架的大爷说，他等了十一年，这样的极品雾凇只见过四次。',
    ],
    quote: '雾凇不欠任何人一场盛开，所以它来的时候才格外隆重。',
    facts: [['-30°C', '凌晨气温'], ['3个', '蹲守的凌晨'], ['5:40', '雾凇时刻']],
  },
  {
    id: 'guilin', prov: '广西', tag: 'water', scene: 'sc-guilin', date: '2022-04',
    title: '漓江竹筏：二十元人民币背面的风景，比钱上好看',
    desc: '船工说黄布倒影要看运气，我们运气不错——江面平得像一块没打磨的镜子。',
    readtime: 10, cost: '¥1,100/人', days: '3 天',
    body: [
      '从杨堤到兴坪的竹筏是机动筏，马达声有点吵，但船工会在最美的地方熄火，让筏子顺着水漂。那几分钟里只有水声和鸟叫，两岸的喀斯特山峰一座接一座，像有人在江边摆了一排绿色的屏风。',
      '到了黄布倒影，二十元人民币背面的取景地，船工停下来让我们拍照。他说在这里撑了十九年筏，最好的倒影出现在雨后初晴的早晨，「山水都一样，不一样的是水面。」',
    ],
    quote: '山水都一样，不一样的是水面。',
    facts: [['19年', '船工龄'], ['4h', '漂流全程'], ['¥20', '人民币同款']],
  },
  {
    id: 'lhasa', prov: '西藏', tag: 'mountain', scene: 'sc-yulong', date: '2021-07',
    title: '火车进藏：四十二小时，从盆地慢慢升上高原',
    desc: '不要飞进拉萨。火车翻唐古拉山口时的耳鸣和窗外掠过的藏羚羊，是进藏仪式的一部分。',
    readtime: 16, cost: '¥3,200/人', days: '8 天',
    body: [
      'Z264，广州到拉萨，我们坐了成都之后的精华段。列车过了格尔木开始供氧，半夜翻唐古拉山口 5072 米，耳鸣像坐飞机起降。但清晨醒来，窗外是羌塘草原，藏羚羊一群一群掠过，远处的念青唐古拉在晨光里发蓝。',
      '到拉萨的第一天哪都别去，就在甜茶馆坐着。八毛钱一杯甜茶，杯子空了就放钱在桌上，阿佳（大姐）会提着壶过来续。隔壁桌的老爷爷用不太流利的汉语告诉我们：他每天喝二十一杯子。我们数了数桌上的零钱，信了。',
    ],
    quote: '火车是进藏的仪式，高原需要慢慢地抵达。',
    facts: [['5072m', '唐古拉山口'], ['42h', '全程车程'], ['¥0.8', '一杯甜茶']],
  },
];
const PROV_ARTICLES = {};
ARTICLES.forEach((a) => { (PROV_ARTICLES[a.prov] = PROV_ARTICLES[a.prov] || []).push(a); });

/* ---------- 装备数据 ---------- */
const GEAR = [
  { id: 'g1', emoji: '🎒', name: '40L 登山包', note: '背了九年，拉链换过两次，还能再战' },
  { id: 'g2', emoji: '🥾', name: '中帮徒步鞋', note: '防水比颜值重要，湿了脚什么都完了' },
  { id: 'g3', emoji: '🧥', name: '三合一冲锋衣', note: '高原的下午五点，比冬天讲道理' },
  { id: 'g4', emoji: '💊', name: '小药包', note: '布洛芬 + 蒙脱石散 + 创可贴，救过三次命' },
  { id: 'g5', emoji: '🔦', name: '头灯', note: '凌晨看日出、半夜找厕所，双手自由' },
  { id: 'g6', emoji: '🥤', name: '保温杯', note: '高原上的一口热水，顶半瓶氧气' },
  { id: 'g7', emoji: '📷', name: '微单 + 35mm', note: '十年只带一个定焦，逼自己走近了拍' },
  { id: 'g8', emoji: '📓', name: '牛皮笔记本', note: '信号消失的地方，它是唯一的云端' },
];
const gearOwned = new Set(JSON.parse(localStorage.getItem('wander-gear') || '[]'));

/* ---------- 状态 ---------- */
const state = { tag: 'all', prov: null, search: '' };

/* ---------- 地图 ---------- */
const VISITED = [...new Set(ARTICLES.map((a) => a.prov))];
// 省份锚点（相对 viewBox 560x460 的百分比定位）
const PROV_POS = {
  '新疆': [26, 28], '西藏': [28, 54], '云南': [47, 72], '四川': [51, 55],
  '重庆': [58, 58], '甘肃': [53, 29], '福建': [77, 68], '广西': [56, 76],
  '黑龙江': [89, 14], '广东': [66, 75],
};
function initMap() {
  $$('.prov').forEach((g) => {
    const prov = g.dataset.prov;
    if (VISITED.includes(prov)) {
      g.classList.add('visited');
      g.style.cursor = 'pointer';
      g.addEventListener('click', () => toggleProv(prov));
      // 图钉
      const pos = PROV_POS[prov];
      if (pos) {
        const pin = document.createElement('span');
        pin.className = 'pin';
        pin.style.left = pos[0] + '%';
        pin.style.top = pos[1] + '%';
        $('#mapPins').appendChild(pin);
      }
    } else {
      g.classList.add('dimmed');
    }
  });
  renderMapSide();
}
function toggleProv(prov) {
  if (state.prov === prov) {
    state.prov = null;
    toast('已取消省份筛选');
  } else {
    state.prov = prov;
    toast(`只看「${prov}」的游记 · 再点一次取消`);
  }
  $$('.prov').forEach((g) => {
    g.classList.toggle('active', g.dataset.prov === state.prov);
    g.classList.toggle('dimmed', !VISITED.includes(g.dataset.prov) || (state.prov && g.dataset.prov !== state.prov));
    if (!state.prov && VISITED.includes(g.dataset.prov)) g.classList.remove('dimmed');
  });
  $('#mapHint').textContent = state.prov ? `正在筛选「${state.prov}」· 点击其他省份可切换` : '点击涂色省份查看当地游记';
  renderMapSide();
  renderJournal();
}
function renderMapSide() {
  const list = $('#msList');
  if (state.prov) {
    const arr = PROV_ARTICLES[state.prov] || [];
    $('#msTitle').textContent = `${state.prov} · ${arr.length} 篇游记`;
    list.innerHTML = arr.length
      ? arr.map((a) => `<div class="ms-row"><span class="ms-prov">${TAG_NAMES[a.tag]}</span><span style="flex:1">${a.title.slice(0, 18)}…</span><span class="ms-n">${a.date}</span></div>`).join('')
      : '<p class="ms-empty">这个省份的游记还在路上</p>';
    return;
  }
  $('#msTitle').textContent = '旅途分布';
  const rows = Object.entries(PROV_ARTICLES)
    .map(([p, arr]) => ({ p, n: arr.length }))
    .sort((a, b) => b.n - a.n);
  const max = Math.max(...rows.map((r) => r.n));
  list.innerHTML = rows.map((r) => `
    <div class="ms-row">
      <span class="ms-prov">${r.p}</span>
      <div class="ms-bar"><div class="ms-fill" style="width:${(r.n / max) * 100}%"></div></div>
      <span class="ms-n">${r.n} 篇</span>
    </div>`).join('');
}

/* ---------- 游记网格 ---------- */
function visibleArticles() {
  let list = ARTICLES.filter((a) => state.tag === 'all' || a.tag === state.tag);
  if (state.prov) list = list.filter((a) => a.prov === state.prov);
  if (state.search) {
    const q = state.search.toLowerCase();
    list = list.filter((a) =>
      a.title.toLowerCase().includes(q) || a.desc.includes(q) || a.prov.includes(q) || TAG_NAMES[a.tag].includes(q)
    );
  }
  return list;
}
function renderJournal() {
  const list = visibleArticles();
  $('#emptyState').hidden = list.length > 0;
  const hint = $('#filterHint');
  const active = [];
  if (state.prov) active.push(`省份「<b>${state.prov}</b>」`);
  if (state.search) active.push(`关键词「<b>${state.search}</b>」`);
  if (active.length) {
    hint.hidden = false;
    hint.innerHTML = `${active.join(' + ')} · 共 <b>${list.length}</b> 篇 <button class="chip" id="clearFilter" style="margin-left:8px;padding:3px 10px;font-size:11px">清除全部 ×</button>`;
  } else hint.hidden = true;
  $('#journalGrid').innerHTML = list.map((a) => `
    <article class="jcard" data-id="${a.id}">
      <div class="jc-visual"><div class="scene ${a.scene}"></div></div>
      <div class="jc-body">
        <div class="jc-meta"><span class="jc-prov">${a.prov}</span><span class="jc-tag">${TAG_NAMES[a.tag]}</span><span class="jc-date">${a.date}</span></div>
        <h3>${a.title}</h3>
        <p class="jc-desc">${a.desc}</p>
        <div class="jc-foot"><span>⏱ ${a.readtime} 分钟</span><span>${a.days}</span><span class="jc-read">读全文 →</span></div>
      </div>
    </article>`).join('');
}
$('#tagChips').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  $$('#tagChips .chip').forEach((c) => c.classList.toggle('active', c === chip));
  state.tag = chip.dataset.tag;
  renderJournal();
});
let searchTimer;
$('#searchInput')?.addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = e.target.value.trim();
    renderJournal();
  }, 220);
});
$('#filterHint').addEventListener('click', (e) => {
  if (!e.target.closest('#clearFilter')) return;
  state.search = '';
  if ($('#searchInput')) $('#searchInput').value = '';
  if (state.prov) toggleProv(state.prov); // 复用切换逻辑取消省份
  renderJournal();
});
$('#journalGrid').addEventListener('click', (e) => {
  const card = e.target.closest('.jcard');
  if (!card) return;
  const a = ARTICLES.find((x) => x.id === card.dataset.id);
  if (a) openArticle(a);
});

/* ---------- 游记详情 ---------- */
const overlay = $('#overlay');
const articleModal = $('#articleModal');
function openArticle(a) {
  $('#amBody').innerHTML = `
    <div class="am-hero"><div class="scene ${a.scene}" style="position:absolute;inset:0"></div></div>
    <div class="am-meta"><span class="jc-prov">${a.prov}</span><span>${TAG_NAMES[a.tag]}</span><span>·</span><span>${a.date}</span><span>·</span><span>⏱ ${a.readtime} 分钟读完</span></div>
    <h3>${a.title}</h3>
    ${a.body.map((p) => `<p class="am-p">${p}</p>`).join('')}
    <blockquote class="am-quote">${a.quote}</blockquote>
    <div class="am-facts">
      ${a.facts.map(([b, l]) => `<div><b>${b}</b><span>${l}</span></div>`).join('')}
    </div>`;
  articleModal.hidden = false;
  requestAnimationFrame(() => articleModal.classList.add('open'));
  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add('show'));
  document.body.classList.add('locked');
}
function hideLayers() {
  articleModal.classList.remove('open');
  setTimeout(() => { articleModal.hidden = true; }, 280);
  overlay.classList.remove('show');
  setTimeout(() => { overlay.hidden = true; }, 300);
  document.body.classList.remove('locked');
}
$('#amClose').addEventListener('click', hideLayers);
overlay.addEventListener('click', hideLayers);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideLayers(); });

/* ---------- 装备清单 ---------- */
function renderGear() {
  $('#gearGrid').innerHTML = GEAR.map((g) => `
    <button class="gitem${gearOwned.has(g.id) ? ' owned' : ''}" data-id="${g.id}">
      <span class="gi-emoji">${g.emoji}</span>
      <span><b>${g.name}</b><small>${g.note}</small></span>
      <span class="gi-check">✓</span>
    </button>`).join('');
  const n = gearOwned.size;
  $('#gearCount').textContent = n;
  $('#gearFill').style.width = (n / 8) * 100 + '%';
  $('#gearMsg').textContent =
    n === 0 ? '点选你已有的装备' :
    n <= 3 ? '轻装上阵型 · 很多东西可以路上买' :
    n <= 6 ? '装备党雏形 · 该有的都有了' :
    n === 8 ? '满级背包客 · 随时可以出发！' : '老驴了 · 再补一两件就齐活';
  try { localStorage.setItem('wander-gear', JSON.stringify([...gearOwned])); } catch {}
}
$('#gearGrid').addEventListener('click', (e) => {
  const item = e.target.closest('.gitem');
  if (!item) return;
  const id = item.dataset.id;
  if (gearOwned.has(id)) gearOwned.delete(id); else gearOwned.add(id);
  renderGear();
});

/* ---------- 数字滚动 ---------- */
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    countIO.unobserve(en.target);
    const el = en.target, target = +el.dataset.count;
    if (reduced) { el.textContent = target.toLocaleString(); return; }
    const t0 = performance.now();
    (function tick(t) {
      const k = Math.min(1, (t - t0) / 1500);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: .5 });
$$('[data-count]').forEach((el) => countIO.observe(el));

/* ---------- Hero 视差 ---------- */
if (!reduced) {
  const layers = $$('.mt');
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y > 700) return;
    layers.forEach((l) => {
      l.style.transform = `translateY(${y * +l.dataset.depth}px)`;
    });
  }, { passive: true });
}

/* ---------- 导航 / 滚动显现 / 汉堡 ---------- */
addEventListener('scroll', () => $('#siteHeader').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#burger').addEventListener('click', () => $('#mobileNav').classList.toggle('open'));
$$('#mobileNav a').forEach((a) => a.addEventListener('click', () => $('#mobileNav').classList.remove('open')));
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('visible');
    io.unobserve(en.target);
  });
}, { threshold: .12 });
$$('.reveal').forEach((el) => io.observe(el));

/* ---------- 订阅 ---------- */
$('#subForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const mail = $('#subMail').value.trim();
  const msg = $('#subMsg');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
    msg.textContent = '邮箱格式好像不对，再检查一下？';
    msg.className = 'sub-msg err';
    return;
  }
  msg.textContent = '✉ 订阅成功！下一封月信，从路上寄给你。';
  msg.className = 'sub-msg ok';
  toast('已加入同路人名单（演示）');
  e.target.reset();
});

/* ---------- 初始化 ---------- */
initMap();
renderJournal();
renderGear();
