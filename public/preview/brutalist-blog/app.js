/* ============ 混凝土之声 CONCRETE · 交互 ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 文章数据 ---------- */
const TAG_CLASS = { '技术': 'tag-tech', '文化': 'tag-culture', '锐评': 'tag-spicy' };
const SHADOWS = ['#ffde00', '#ff3b30', '#2b5cff', '#ff7a00'];

const POSTS = [
  {
    slug: 'typescript-hoax',
    tag: '技术',
    title: 'TypeScript 是前端圈最大的集体自我感动',
    excerpt: '我们花了三年时间给鸭子类型穿上西装，然后管这个叫工程化。',
    date: '2026-11-24', read: '8 分钟',
    quote: '类型系统的边际收益是递减的，而维护它的成本是递增的 — 这个交叉点，比大多数人以为的来得早得多。',
    body: [
      '先声明：我写 TypeScript，天天写，写了五年。这不是一篇外行人的呓语，这是一篇受害者家属的控诉。',
      'TS 社区喜欢说「类型即文档」。这话没错，但没人告诉你后半句：这份文档的维护成本是原文档的三倍，而且会随着代码腐坏同步腐坏。any 像蟑螂，你消灭不尽，只能假装看不见。',
      '大重构时类型帮你抓住的每一个错误，都是你当初为了写对类型多花的那二十分钟利息。我们不是在写程序，我们是在供养一个类型神庙 — 每天上供、磕头、忏悔，换取编译器一句「无错」的赦免。',
      '更可笑的是，社区把「会写复杂类型体操」当成工程师的荣耀。朋友，如果你需要用递归条件类型去描述一个对象，那不是类型系统强大，是你的 API 设计失败了。类型应该是护栏，不是杂技团。',
      { quote: '类型系统的边际收益是递减的，而维护它的成本是递增的 — 这个交叉点，比大多数人以为的来得早得多。' },
      '我的建议很简单：小项目别碰 TS，大项目浅尝辄止。把花在类型体操上的时间省下来写测试 — 测试保证程序对，类型只保证程序「看起来对」。',
    ],
  },
  {
    slug: 'algorithm-taste',
    tag: '文化',
    title: '算法没有品味，它只是把你嚼碎了喂回给你',
    excerpt: '你以为你在刷内容，其实是内容在刷你。推荐系统不关心你是谁，只关心你停多久。',
    date: '2026-11-19', read: '6 分钟',
    quote: '算法时代最大的幻觉，是「我的喜好是我的」。你的喜好是模型参数，可训练、可预测、可售卖。',
    body: [
      '每次打开短视频 App，你都在进行一场不对等的谈判：你出注意力，它出多巴胺。问题是，它知道你的底牌，你连它的规则都不清楚。',
      '推荐系统的优化目标从来不是「让你更好」，而是「让你别走」。这两件事的差别，就是信息茧房的全部秘密。愤怒比愉悦留存高，焦虑比平静点击多 — 于是你被喂了一嘴情绪的垃圾食品。',
      '有人说「我可以用脚投票」。错了，你的脚也是它训练出来的。你看的每一条内容都在微调你的口味，三个月后你以为自己喜欢这个，其实你是被腌制入味的。',
      '创作端同样在被改造。标题要炸、封面要黄、前三秒必须有钩子 — 这不是创作，这是给算法的接口写实现。全网的创作者在给一个不领工资的老板打工，这个老板叫留存率。',
      { quote: '算法时代最大的幻觉，是「我的喜好是我的」。你的喜好是模型参数，可训练、可预测、可售卖。' },
      '解药很老土：主动订阅，主动搜索，主动关掉。这个博客没有推荐系统，文章按时间排列 — 我觉得这是对你最基本的尊重。',
    ],
  },
  {
    slug: '5g-disappointment',
    tag: '锐评',
    title: '五年过去了，5G 除了测速截图还改变了什么？',
    excerpt: '当年发布会上的远程手术和自动驾驶，如今都活在 4G 也跑得动的短视频里。',
    date: '2026-11-12', read: '7 分钟',
    quote: '当一个技术的发布会开始拼命讲未来，通常是因为它的现在没什么可讲。',
    body: [
      '2019 年的发布会你们还记得吗？远程手术、车联网、智慧城市、万物互联。五年过去了，5G 用户感知最强的应用场景是：测速截图发朋友圈。',
      '别误会，我不反对技术进步。我反对的是把技术当营销杠杆 — 先吹一个十年的牛换股价，再把两年的交付塞进报表，最后用下一个十年的牛来掩盖上一个。',
      '元宇宙死得更快，连葬礼都没有。如今 AI 继承了同样的剧本：发布会越来越像科幻电影点映，落地的东西越来越像搜索引擎套了个壳。',
      { quote: '当一个技术的发布会开始拼命讲未来，通常是因为它的现在没什么可讲。' },
      '真正的技术革命来的时候是悄无声息的。电力普及的时候没有人天天开「电力行业峰会」，因为大家忙着用电。等哪天没人再讨论 AI 了，AI 才算真的成了。',
    ],
  },
  {
    slug: 'rss-never-died',
    tag: '技术',
    title: 'RSS 没死，死的是我们对互联网的想象',
    excerpt: '我们曾相信互联网是去中心化的乌托邦，最后却住进了几家平台圈养的数据农场。',
    date: '2026-11-05', read: '9 分钟',
    quote: 'RSS 死了，但杀它的不是技术迭代，是商业模式。开放的协议养不活广告帝国，圈养的timeline才可以。',
    body: [
      'RSS 没有输给任何技术，它是被围剿的。平台们心照不宣地杀死了它，因为开放的订阅协议是流量闭环的敌人 — 你在阅读器里看完了全文，广告曝光量找谁要去？',
      'Google Reader 关闭那天，互联网失去的不是一个产品，是一种阅读伦理：我订阅你，因为我信任你，而不是因为算法把你塞进了我的嘴。',
      '现在的「订阅」是什么？是关注一个账号，然后祈祷平台的大手愿意把ta的内容发给你看。你订不订阅根本不重要，算法觉得你需要才重要。这不叫订阅，这叫配给。',
      '所以我把这个博客的 RSS 放在最显眼的位置。它简陋、原始、二十年没变过 — 但它把选择权完整地还给你。全文输出，按时间排列，没有任何一个环节在算计你的停留时长。',
      { quote: 'RSS 死了，但杀它的不是技术迭代，是商业模式。开放的协议养不活广告帝国，圈养的timeline才可以。' },
      '互联网时代最性感的词曾经是「开放」。如今它变成了「留存」「转化」「私域」。我们得到了更滑的屏幕，失去了更宽的互联网。这笔买卖，亏大了。',
    ],
  },
  {
    slug: 'attention-ui',
    tag: '文化',
    title: '注意力经济的设计原罪：为什么所有 App 都长得越来越像老虎机',
    excerpt: '下拉刷新就是拉杆，红点就是 jackpot。你不是用户，你是坐在屏幕前的赌徒。',
    date: '2026-10-28', read: '6 分钟',
    quote: '你的「刷一会儿」，是他们整个部门背着的 KPI。这是一场你注定会输的军备竞赛：你只有意志力，他们有整个行为科学实验室。',
    body: [
      '下拉刷新的手势，和老虎机拉杆在行为学上是同构的：不确定奖励 + 极低操作成本 + 即时反馈。这不是巧合，这是被写进 PRD 的设计目标。',
      '无限滚动消灭了「读完」这个概念。报纸有最后一版，书有最后一页，而信息流没有 — 因为「没有尽头」本身就是产品功能。你以为是你在刷，其实是你在一个永远没有出口的走廊里跑步。',
      '红点、推送、连击奖励、限时动态 — 每一代产品经理都在给老虎机加装新的杠杆。而你我以为自己在「放松」，其实是在被一整套行为科学系统精确收割。',
      { quote: '你的「刷一会儿」，是他们整个部门背着的 KPI。这是一场你注定会输的军备竞赛：你只有意志力，他们有整个行为科学实验室。' },
      '我敬佩的设计师，是那些敢问「这个功能对用户好，还是对留存好」的人。两者答案经常不一样，而后者几乎总是赢。这个行业欠用户一句实话：你不是客户，你是商品。',
    ],
  },
  {
    slug: 'digital-detox',
    tag: '锐评',
    title: '当代年轻人戒不掉的不是手机，是「错过恐惧」',
    excerpt: '数字排毒营收着三千块教你放下手机 — 这本身就是这个时代最好笑的行为艺术。',
    date: '2026-10-21', read: '5 分钟',
    quote: '真正的数字极简不是扔掉手机，而是重新夺回「我为什么打开它」的决定权。工具归位，人归位。',
    body: [
      '周末数字排毒营，三千块一位，活动内容是几个人围坐一圈不玩手机。朋友们，这就是我们这个时代的幽默：连「不看手机」都成了一门生意，而且要靠手机打广告。',
      '你以为你戒不掉的是手机，其实你戒不掉的是 FOMO — 错过恐惧。群里没人找你，但万一呢？热搜没你什么事，但万一呢？这个「万一」，就是平台财报上的日活。',
      '手机本身是无辜的。地图、相机、电子书、即时通讯 — 这些是好东西。有问题的是那个无限下拉的深渊，是把「杀时间」做成核心指标的产品逻辑。',
      { quote: '真正的数字极简不是扔掉手机，而是重新夺回「我为什么打开它」的决定权。工具归位，人归位。' },
      '最后留个作业：今晚把手机放在另一个房间充电，躺着，什么都不干，就发呆。如果你能撑过二十分钟不焦虑 — 恭喜，你还拥有你自己。',
    ],
  },
];

/* ---------- 锯齿徽章：齿轮路径 + 环形文字 ---------- */
(function buildBadge() {
  const N = 14, cx = 100, cy = 100, rOut = 94, rIn = 80;
  let d = '';
  for (let i = 0; i < N * 2; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = (Math.PI / N) * i - Math.PI / 2;
    const x = (cx + r * Math.cos(a)).toFixed(1);
    const y = (cy + r * Math.sin(a)).toFixed(1);
    d += (i === 0 ? 'M' : 'L') + x + ',' + y;
  }
  $('#gearPath').setAttribute('d', d + 'Z');
  $('#badgeText').textContent = 'CONCRETE · INDEPENDENT VOICE · 独立刺耳 · 不迎合 ·';
})();

/* ---------- Toast ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
}

/* ---------- 移动导航 ---------- */
const burger = $('#burger'), mnav = $('#mnav');
burger.addEventListener('click', () => {
  const open = mnav.classList.toggle('open');
  burger.textContent = open ? '✕' : '☰';
});
$$('a', mnav).forEach(a => a.addEventListener('click', () => {
  mnav.classList.remove('open');
  burger.textContent = '☰';
}));

/* ---------- 砸入动画 ---------- */
const slamIO = new IntersectionObserver(es => {
  es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); slamIO.unobserve(e.target); }
  });
}, { threshold: .15 });
function watchSlam(el) {
  if (reduced) { el.classList.add('in'); return; }
  slamIO.observe(el);
}
$$('.slam').forEach(watchSlam);

/* ---------- 文章卡片渲染 ---------- */
const grid = $('#postGrid');
const rotOf = i => (i % 2 === 0 ? -1 : 1) * (1.5 + (i % 3) * 0.5); // -2° ~ 2° 之间交替
let curTag = 'all';

function cardHTML(p, i) {
  return `
    <button class="card slam" style="--sc:${SHADOWS[i % SHADOWS.length]}" data-slug="${p.slug}" aria-label="阅读：${p.title}">
      <span class="tag-sticker ${TAG_CLASS[p.tag]}" style="--rot:${rotOf(i).toFixed(1)}deg">${p.tag}</span>
      <h3 class="card-title">${p.title}</h3>
      <p class="card-excerpt">${p.excerpt}</p>
      <div class="card-meta"><span>${p.date} · ${p.read}</span><span class="card-more">读全文 →</span></div>
    </button>`;
}

function renderPosts() {
  const list = curTag === 'all' ? POSTS : POSTS.filter(p => p.tag === curTag);
  $('#postCount').textContent = list.length;
  grid.innerHTML = list.map(cardHTML).join('');
  $$('.card', grid).forEach((c, i) => {
    if (!reduced) c.style.animationDelay = (i * 70) + 'ms';
    watchSlam(c);
    c.addEventListener('click', () => openReader(c.dataset.slug));
  });
}
renderPosts();

/* ---------- 标签筛选 ---------- */
$('#filters').addEventListener('click', e => {
  const btn = e.target.closest('.fbtn');
  if (!btn) return;
  $$('.fbtn').forEach(b => b.classList.toggle('on', b === btn));
  curTag = btn.dataset.tag;
  renderPosts();
});

/* ---------- 今日锐评 ---------- */
const HOT = POSTS.find(p => p.slug === 'algorithm-taste');
$('#hotDate').textContent = HOT.date + ' · ' + HOT.read;
$('#hotTitle').textContent = HOT.title;
$('#hotQuote').textContent = '「' + HOT.quote + '」';
$('#hotBtn').addEventListener('click', () => openReader(HOT.slug));

/* ---------- 阅读弹层 ---------- */
const reader = $('#reader');
function openReader(slug) {
  const p = POSTS.find(x => x.slug === slug);
  if (!p) return;
  const bandColor = { '技术': '#2b5cff', '文化': '#ff7a00', '锐评': '#ff3b30' }[p.tag];
  $('#readerBand').style.setProperty('--bc', bandColor);
  $('.reader-panel', reader).style.setProperty('--bc', bandColor);
  const tagEl = $('#readerTag');
  tagEl.className = 'tag-sticker ' + TAG_CLASS[p.tag];
  tagEl.textContent = p.tag;
  $('#readerMeta').textContent = p.date + ' · ' + p.read + ' · 混凝土之声';
  $('#readerTitle').textContent = p.title;
  $('#readerContent').innerHTML = p.body.map(b =>
    typeof b === 'string' ? `<p>${b}</p>` : `<blockquote>${b.quote}</blockquote>`
  ).join('');
  reader.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.reader-panel', reader).scrollTop = 0;
}
function closeReader() {
  reader.hidden = true;
  document.body.style.overflow = '';
}
reader.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) closeReader();
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !reader.hidden) closeReader();
});

/* ---------- 订阅表单 ---------- */
const emailOK = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
$('#subForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = $('#subEmail').value.trim();
  const msg = $('#subMsg');
  if (!emailOK(email)) {
    msg.textContent = '✗ 这邮箱看着不太对，再检查一遍？';
    msg.className = 'sub-msg err';
    return;
  }
  msg.textContent = '✓ 搞定！每周三篇，直送 ' + email + '（演示）';
  msg.className = 'sub-msg ok';
  toast('订阅成功 — 欢迎光临混凝土之下');
  e.target.reset();
});
