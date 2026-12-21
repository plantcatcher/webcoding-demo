/* 丰年集 · 新春年货精选店 */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const STORE_KEY = 'fengnian-cart-v1';

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

/* ---------- 数据 ---------- */
const CATS = ['坚果炒货', '腊味年菜', '茶酒饮品', '糕点糖果', '春联装饰', '鲜果冻货'];

const PRODUCTS = [
  {
    id: 'p1', name: '丰年·六福坚果礼盒', cat: '坚果炒货', art: 'nuts', tint: '#fbe6c8',
    isGift: true, isNew: false, badge: '热卖', badgeCls: '', sold: 3268, added: 5,
    tags: ['六种坚果', '独立小袋', '低温烘焙'],
    desc: '开心果、碧根果、夏威夷果、巴旦木、腰果、山核桃六罐独立装，低温烘焙不油腻。送礼体面，自己吃也停不下来。',
    variants: [
      { name: '标准装 480g', price: 89, orig: 108, stock: 42 },
      { name: '礼盒装 780g', price: 139, orig: 168, stock: 26 },
      { name: '家庭装 1.2kg', price: 199, stock: 0 },
    ],
  },
  {
    id: 'p2', name: '柴火烟熏·腊味三拼', cat: '腊味年菜', art: 'cured', tint: '#f8dccf',
    isGift: false, isNew: false, badge: '年味', badgeCls: '', sold: 2140, added: 4,
    tags: ['松柏枝熏制', '湘西土猪', '三拼一盒'],
    desc: '湘西土猪后腿肉，松柏枝慢火熏足 36 天。腊肉、腊肠、腊排骨一盒凑齐，上锅蒸一蒸就是一桌硬菜。',
    variants: [
      { name: '尝鲜装 400g', price: 68, orig: 78, stock: 48 },
      { name: '礼盒装 800g', price: 128, orig: 148, stock: 20 },
      { name: '家庭装 1.2kg', price: 178, stock: 0 },
    ],
  },
  {
    id: 'p3', name: '佛跳墙团圆盆菜', cat: '腊味年菜', art: 'pencai', tint: '#f7dcc6',
    isGift: true, isNew: false, badge: '年夜饭C位', badgeCls: 'gold', sold: 1580, added: 7,
    tags: ['加热即食', '十二种食材', '年夜饭硬菜'],
    desc: '鲍鱼、海参、花胶、鹅掌等十二种食材分层码放，解冻后加热 25 分钟就能端上年夜饭桌，厨房小白也能撑场面。',
    variants: [
      { name: '4人份 1.8kg', price: 298, stock: 16 },
      { name: '6人份 2.6kg', price: 438, stock: 9 },
      { name: '8-10人份 4kg', price: 628, stock: 4 },
    ],
  },
  {
    id: 'p4', name: '明前龙井·新春茶礼', cat: '茶酒饮品', art: 'tea', tint: '#e7efdf',
    isGift: true, isNew: false, badge: '送礼首选', badgeCls: 'gold', sold: 1876, added: 6,
    tags: ['明前头采', '狮峰产区', '配白瓷盖碗'],
    desc: '狮峰山头采明前嫩芽，豆香清冽、回甘持久。浅金礼盒配一具白瓷盖碗，送长辈稳当又体面。',
    variants: [
      { name: '双罐装 100g', price: 168, orig: 198, stock: 35 },
      { name: '礼盒装 250g', price: 328, orig: 368, stock: 18 },
      { name: '茶具礼盒', price: 468, stock: 0 },
    ],
  },
  {
    id: 'p5', name: '桂花米酒·岁酒双瓶', cat: '茶酒饮品', art: 'wine', tint: '#fbe9cf',
    isGift: true, isNew: true, badge: '新品', badgeCls: 'green', sold: 964, added: 12,
    tags: ['3 度微醺', '古法发酵', '金桂增香'],
    desc: '糯米古法发酵 90 天，开坛点上当季金桂。酒精度只有 3 度，甜润不辣喉，一家老小都能抿上一口。',
    variants: [
      { name: '单瓶 500ml', price: 39, orig: 45, stock: 70 },
      { name: '双瓶礼盒', price: 76, orig: 88, stock: 28 },
      { name: '六瓶整箱', price: 199, stock: 12 },
    ],
  },
  {
    id: 'p6', name: '手打红糖年糕', cat: '糕点糖果', art: 'ricecake', tint: '#fbe8cf',
    isGift: false, isNew: false, badge: '年味', badgeCls: '', sold: 2456, added: 3,
    tags: ['当季新米', '千锤手打', '煎着更香'],
    desc: '当季新米泡足一夜，木甑蒸透后千锤手打，再裹一层红糖与桂花。切片煎到两面金黄，就是小时候灶台边的味道。',
    variants: [
      { name: '原味 500g', price: 26, stock: 60 },
      { name: '红糖桂花 500g', price: 32, stock: 46 },
      { name: '三味组合 1.5kg', price: 88, stock: 22 },
    ],
  },
  {
    id: 'p7', name: '八格描金·糖瓜果盒', cat: '糕点糖果', art: 'candybox', tint: '#f9dfd3',
    isGift: true, isNew: false, badge: '茶几C位', badgeCls: 'gold', sold: 1320, added: 2,
    tags: ['八格分装', '描金铁盒', '可当收纳'],
    desc: '糖瓜、牛轧糖、芝麻酥、琥珀核桃八格分装，描金铁盒盖一揭开就是茶几上的年味。盒子吃完还能留着做收纳。',
    variants: [
      { name: '八格标准', price: 79, orig: 89, stock: 38 },
      { name: '八格加大', price: 119, stock: 20 },
      { name: '十二格豪华', price: 168, stock: 0 },
    ],
  },
  {
    id: 'p8', name: '手写春联·福字礼包', cat: '春联装饰', art: 'couplet', tint: '#f9ded8',
    isGift: false, isNew: false, badge: '原创手写', badgeCls: 'gold', sold: 2840, added: 8,
    tags: ['毛笔手写', '金粉墨', '含无痕胶点'],
    desc: '毛笔蘸金粉墨手写，上下联、横批、福字成套配好，还附一卷无痕胶点。往门上一贴，年就算正式开始了。',
    variants: [
      { name: '基础款', price: 39, orig: 45, stock: 88 },
      { name: '全套礼包', price: 69, orig: 79, stock: 52 },
      { name: '手写定制款', price: 109, stock: 0 },
    ],
  },
  {
    id: 'p9', name: '蔚县非遗·剪纸窗花', cat: '春联装饰', art: 'papercut', tint: '#f6e3d9',
    isGift: false, isNew: false, badge: '非遗手作', badgeCls: '', sold: 1108, added: 1,
    tags: ['非遗点彩', '静电吸附', '十二款不重样'],
    desc: '河北蔚县点彩剪纸，生肖羊、连年有余、喜上眉梢十二款不重样。静电吸附不伤玻璃，来年撕下也不留胶。',
    variants: [
      { name: '生肖羊年款 6 张', price: 29, orig: 35, stock: 44 },
      { name: '十二张全家福', price: 49, stock: 36 },
      { name: '精品装裱版', price: 89, stock: 12 },
    ],
  },
  {
    id: 'p10', name: '烫金压岁红包·十二枚', cat: '春联装饰', art: 'redpacket', tint: '#f8dfd6',
    isGift: false, isNew: true, badge: '新品', badgeCls: 'green', sold: 742, added: 11,
    tags: ['浮雕烫金', '加厚卡纸', '十二款吉语'],
    desc: '加厚朱红卡纸配浮雕烫金，十二款吉语不重样，封口贴一按就牢。装上压岁钱，孩子攥在手里都舍不得拆。',
    variants: [
      { name: '十二枚装', price: 19, orig: 25, stock: 120 },
      { name: '二十四枚装', price: 35, stock: 64 },
      { name: '烫金礼盒装', price: 58, stock: 24 },
    ],
  },
  {
    id: 'p11', name: '四会砂糖橘·5斤装', cat: '鲜果冻货', art: 'orange', tint: '#fdeccb',
    isGift: false, isNew: false, badge: '热卖', badgeCls: '', sold: 3012, added: 10,
    tags: ['现摘现发', '皮薄好剥', '清甜多汁'],
    desc: '现摘现发的四会砂糖橘，皮薄好剥、汁水清甜，几乎不酸。摆在茶几上，一晚上能被亲戚家小孩消灭半箱。',
    variants: [
      { name: '5斤装', price: 59, orig: 69, stock: 80 },
      { name: '9斤装', price: 98, stock: 45 },
      { name: '礼盒装 6斤', price: 88, stock: 20 },
    ],
  },
  {
    id: 'p12', name: '东北冻梨·5斤装', cat: '鲜果冻货', art: 'pear', tint: '#e5edf2',
    isGift: false, isNew: false, badge: '年味', badgeCls: '', sold: 886, added: 9,
    tags: ['三冻三化', '冰沙果肉', '解腻神器'],
    desc: '秋子梨经霜三冻三化，外皮乌黑、果肉冰沙。年夜饭吃到腻，来一颗化冻的冻梨，解腻又清爽。',
    variants: [
      { name: '5斤装', price: 49, stock: 50 },
      { name: '8斤装', price: 72, stock: 26 },
      { name: '精品大果 5斤', price: 69, stock: 0 },
    ],
  },
];

const BUNDLES = [
  {
    id: 'b1', tag: '走亲访友', name: '走亲礼盒 · 体面三件套', save: 40,
    desc: '坚果 + 龙井 + 手写春联，一进门就让人觉得你「会挑」。',
    items: [
      { id: 'p1', name: '礼盒装 780g' },
      { id: 'p4', name: '双罐装 100g' },
      { id: 'p8', name: '全套礼包' },
    ],
  },
  {
    id: 'b2', featured: true, tag: '孝敬长辈', name: '长辈礼盒 · 温补四样', save: 52,
    desc: '盆菜撑场面，好茶配岁酒，年夜饭和饭后茶都替你安排好了。',
    items: [
      { id: 'p3', name: '4人份 1.8kg' },
      { id: 'p4', name: '礼盒装 250g' },
      { id: 'p5', name: '双瓶礼盒' },
    ],
  },
  {
    id: 'b3', tag: '同事分享', name: '分享礼盒 · 办公室人人有份', save: 17,
    desc: '坚果、糖瓜、红包再加一箱砂糖橘，茶水间分一圈，人缘直接拉满。',
    items: [
      { id: 'p1', name: '标准装 480g' },
      { id: 'p7', name: '八格标准' },
      { id: 'p10', name: '十二枚装' },
      { id: 'p11', name: '5斤装' },
    ],
  },
];

/* ---------- 商品纯 SVG 插画 ---------- */
function productSvg(p) {
  const shadow = '<ellipse cx="100" cy="174" rx="62" ry="9" fill="#5a1c14" opacity=".12"/>';
  const arts = {
    nuts: `${shadow}
      <ellipse cx="76" cy="66" rx="13" ry="10" fill="#d9a25f" transform="rotate(-18 76 66)"/>
      <path d="M70 62c4 6 8 8 12 7" stroke="#b57a3c" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="104" cy="60" rx="14" ry="11" fill="#c98a4b"/>
      <path d="M97 60c3-5 11-5 14 0m-14 0c3 5 11 5 14 0" stroke="#8f5a2a" stroke-width="2" fill="none"/>
      <ellipse cx="128" cy="68" rx="12" ry="9" fill="#e7b877" transform="rotate(16 128 68)"/>
      <path d="M123 68c3-3 7-3 10 0" stroke="#b57a3c" stroke-width="2" fill="none"/>
      <rect x="36" y="82" width="128" height="86" rx="10" fill="#b8232a"/>
      <rect x="36" y="82" width="128" height="86" rx="10" fill="none" stroke="#8a1a1f" stroke-width="2"/>
      <rect x="28" y="70" width="144" height="28" rx="8" fill="#d93a2b"/>
      <rect x="28" y="70" width="144" height="9" rx="4" fill="#ef6a4f" opacity=".5"/>
      <rect x="88" y="68" width="24" height="100" fill="#e7c47a"/>
      <rect x="88" y="68" width="24" height="100" fill="none" stroke="#c99a3f" stroke-width="1.5"/>
      <rect x="42" y="108" width="116" height="12" fill="#e7c47a" opacity=".92"/>
      <circle cx="100" cy="136" r="20" fill="#f6d98b" stroke="#b8232a" stroke-width="3"/>
      <text x="100" y="144" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="22" fill="#b8232a">丰</text>
      <g fill="#f6d98b" opacity=".85"><circle cx="50" cy="94" r="2.4"/><circle cx="150" cy="94" r="2.4"/><circle cx="50" cy="154" r="2.4"/><circle cx="150" cy="154" r="2.4"/></g>
      <path d="M42 150h30M128 150h30" stroke="#f6d98b" stroke-width="2" stroke-linecap="round" opacity=".5"/>`,
    cured: `${shadow}
      <rect x="30" y="30" width="140" height="11" rx="5.5" fill="#8a5a3a"/>
      <rect x="30" y="30" width="140" height="4" rx="2" fill="#a87650" opacity=".7"/>
      <path d="M62 40v14M100 40v16M138 40v14" stroke="#c9a26b" stroke-width="3" stroke-linecap="round"/>
      <path d="M62 56c-16 8-20 30-12 48 6 14 18 22 28 16" fill="none" stroke="#9e3b2a" stroke-width="15" stroke-linecap="round"/>
      <path d="M62 56c-16 8-20 30-12 48 6 14 18 22 28 16" fill="none" stroke="#d08068" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 12" opacity=".85"/>
      <rect x="84" y="54" width="36" height="102" rx="9" fill="#b3542f"/>
      <rect x="84" y="54" width="36" height="14" rx="7" fill="#f2d3ae"/>
      <rect x="84" y="142" width="36" height="14" rx="7" fill="#ecc59b"/>
      <path d="M88 84h28M88 106h28M88 128h28" stroke="#8a3a22" stroke-width="2" stroke-dasharray="3 5" opacity=".55"/>
      <path d="M100 70v84" stroke="#7a2a1e" stroke-width="2" opacity=".32"/>
      <path d="M140 56c14 6 20 22 17 42-2 12-8 20-16 22" fill="none" stroke="#a8462b" stroke-width="16" stroke-linecap="round"/>
      <path d="M142 64c9 8 12 24 8 40" fill="none" stroke="#f2d3ae" stroke-width="3" stroke-dasharray="5 7" opacity=".75"/>
      <g fill="#ecc59b" stroke="#a8462b" stroke-width="2"><circle cx="150" cy="130" r="8"/><circle cx="139" cy="142" r="7"/><circle cx="151" cy="152" r="7"/></g>
      <g fill="#e7c47a"><circle cx="48" cy="126" r="2.2"/><circle cx="156" cy="86" r="2.2"/><circle cx="66" cy="162" r="2"/></g>`,
    pencai: `${shadow}
      <g stroke="#c99a3f" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5">
        <path d="M74 66c-6-8 6-13 0-22"/><path d="M100 58c-6-8 6-13 0-22"/><path d="M126 66c-6-8 6-13 0-22"/>
      </g>
      <path d="M30 108c-8 2-10 10-3 14M170 108c8 2 10 10 3 14" stroke="#6f3a26" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M32 100h136c0 40-26 66-68 66s-68-26-68-66Z" fill="#6f3a26"/>
      <path d="M32 100h136c0 14-30 22-68 22s-68-8-68-22Z" fill="#8a4a30"/>
      <rect x="26" y="92" width="148" height="14" rx="7" fill="#f6d98b" stroke="#c99a3f" stroke-width="2"/>
      <ellipse cx="100" cy="99" rx="56" ry="15" fill="#e0a23f"/>
      <ellipse cx="100" cy="96" rx="17" ry="10" fill="#7a3d22"/>
      <ellipse cx="100" cy="94" rx="10" ry="6" fill="#a85a34"/>
      <path d="M68 98c0-12 10-18 20-14 6 2 6 10 0 14-6 4-14 4-20 0Z" fill="#ef7d3f"/>
      <path d="M88 90c6-6 12-4 14 2" stroke="#ffd2a1" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M112 102c0-12 10-18 20-14 6 2 6 10 0 14-6 4-14 4-20 0Z" fill="#ef7d3f"/>
      <g fill="#4f8a56"><circle cx="76" cy="106" r="6.5"/><circle cx="85" cy="110" r="5.5"/><circle cx="119" cy="110" r="5.5"/><circle cx="129" cy="105" r="6.5"/></g>
      <g fill="#f2d08a"><circle cx="64" cy="92" r="4.5"/><circle cx="139" cy="93" r="4.5"/><circle cx="100" cy="111" r="4.5"/></g>
      <rect x="88" y="126" width="24" height="34" rx="3" fill="#d93a2b"/>
      <text x="100" y="150" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="20" fill="#f6d98b">福</text>
      <path d="M44 146h30M126 146h30" stroke="#f6d98b" stroke-width="2" opacity=".4" stroke-linecap="round"/>`,
    tea: `${shadow}
      <circle cx="88" cy="112" r="66" fill="#e7efdf" opacity=".75"/>
      <rect x="46" y="58" width="68" height="104" rx="10" fill="#2f6b4f"/>
      <rect x="42" y="46" width="76" height="20" rx="6" fill="#c99a3f"/>
      <rect x="42" y="46" width="76" height="7" rx="3.5" fill="#e7c47a" opacity=".7"/>
      <rect x="58" y="80" width="44" height="62" rx="6" fill="#fbf1df" stroke="#c99a3f" stroke-width="2"/>
      <path d="M80 116c-12-8-14-22-2-32 10 8 12 22 2 32Z" fill="#2f6b4f"/>
      <path d="M80 116c8-6 10-18 2-28" stroke="#c99a3f" stroke-width="2" fill="none"/>
      <text x="80" y="136" text-anchor="middle" font-family="'Noto Serif SC',serif" font-weight="700" font-size="11" fill="#2f6b4f">明前龙井</text>
      <ellipse cx="146" cy="158" rx="34" ry="9" fill="#fffaf0" stroke="#c99a3f" stroke-width="2"/>
      <path d="M118 128h56c-2 18-12 28-28 28s-26-10-28-28Z" fill="#fffaf0" stroke="#c99a3f" stroke-width="2"/>
      <path d="M122 126c4-12 44-12 48 0Z" fill="#fffaf0" stroke="#c99a3f" stroke-width="2"/>
      <circle cx="146" cy="116" r="4" fill="#c99a3f"/>
      <path d="M136 128h20" stroke="#d9c8a8" stroke-width="2"/>
      <g stroke="#c99a3f" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".55"><path d="M140 102c-4-6 4-10 0-16"/><path d="M154 102c-4-6 4-10 0-16"/></g>
      <g stroke="#c99a3f" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".55"><path d="M72 82c-4-6 4-10 0-16"/><path d="M86 82c-4-6 4-10 0-16"/></g>
      <g fill="#e7c47a"><circle cx="132" cy="92" r="2.2"/><circle cx="166" cy="134" r="2.2"/><circle cx="48" cy="140" r="2.2"/></g>`,
    wine: `${shadow}
      <circle cx="100" cy="114" r="68" fill="#fbe9cf" opacity=".85"/>
      <rect x="108" y="100" width="50" height="64" rx="14" fill="#f3dfc2" stroke="#d9b98a" stroke-width="2"/>
      <rect x="120" y="76" width="22" height="30" fill="#f3dfc2" stroke="#d9b98a" stroke-width="2"/>
      <rect x="115" y="66" width="32" height="14" rx="4" fill="#b8232a"/>
      <rect x="115" y="62" width="32" height="6" rx="3" fill="#e7c47a"/>
      <rect x="112" y="112" width="42" height="34" rx="6" fill="#d93a2b" opacity=".9"/>
      <text x="133" y="134" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="18" fill="#f6d98b">福</text>
      <rect x="40" y="88" width="60" height="78" rx="16" fill="#fbf1df" stroke="#d9b98a" stroke-width="2"/>
      <rect x="56" y="62" width="28" height="34" fill="#fbf1df" stroke="#d9b98a" stroke-width="2"/>
      <rect x="51" y="52" width="38" height="16" rx="4" fill="#b8232a"/>
      <rect x="51" y="48" width="38" height="7" rx="3.5" fill="#e7c47a"/>
      <path d="M70 92c14 8 16 22 2 30-10-8-12-22-2-30Z" fill="#b8232a"/>
      <text x="70" y="142" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="22" fill="#b8232a">岁酒</text>
      <rect x="86" y="98" width="72" height="28" rx="4" fill="none" stroke="#c99a3f" stroke-width="2" opacity=".55"/>
      <g fill="#f0b93f"><circle cx="114" cy="66" r="4"/><circle cx="122" cy="62" r="4"/><circle cx="120" cy="72" r="4"/><circle cx="128" cy="68" r="3.5"/></g>
      <g fill="#f0b93f"><circle cx="42" cy="74" r="4"/><circle cx="50" cy="70" r="4"/><circle cx="48" cy="80" r="4"/></g>
      <g fill="#e7c47a"><circle cx="158" cy="94" r="2.4"/><circle cx="28" cy="108" r="2.4"/><circle cx="164" cy="156" r="2"/></g>`,
    ricecake: `${shadow}
      <ellipse cx="100" cy="152" rx="70" ry="16" fill="#fffaf0" stroke="#d93a2b" stroke-width="3"/>
      <ellipse cx="100" cy="150" rx="52" ry="10" fill="#f6e7c8"/>
      <g stroke="#d9a85a" stroke-width="2">
        <rect x="52" y="122" width="96" height="24" rx="12" fill="#e8b35f"/>
        <rect x="56" y="98" width="88" height="24" rx="12" fill="#f7ecd2"/>
        <rect x="62" y="74" width="76" height="24" rx="12" fill="#e8b35f"/>
        <rect x="52" y="112" width="96" height="12" rx="6" fill="#c8823a" opacity=".65"/>
      </g>
      <path d="M60 132h74" stroke="#b86a2c" stroke-width="3" stroke-linecap="round" opacity=".6"/>
      <path d="M66 108h66" stroke="#d9a85a" stroke-width="2" stroke-linecap="round" opacity=".6"/>
      <g fill="#b8232a"><circle cx="72" cy="120" r="3"/><circle cx="92" cy="118" r="3"/><circle cx="114" cy="120" r="3"/><circle cx="132" cy="118" r="2.6"/></g>
      <g fill="#f0b93f"><circle cx="84" cy="86" r="3"/><circle cx="104" cy="84" r="3"/><circle cx="122" cy="86" r="3"/></g>
      <path d="M138 132 172 62M148 136 176 70" stroke="#8a5a3a" stroke-width="4" stroke-linecap="round"/>
      <g stroke="#c99a3f" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".6"><path d="M74 60c-5-7 5-12 0-20"/><path d="M100 54c-5-7 5-12 0-20"/><path d="M126 60c-5-7 5-12 0-20"/></g>`,
    candybox: `${shadow}
      <circle cx="142" cy="56" r="34" fill="#b8232a" stroke="#e7c47a" stroke-width="3"/>
      <circle cx="142" cy="56" r="24" fill="none" stroke="#e7c47a" stroke-width="1.6" stroke-dasharray="3 4"/>
      <text x="142" y="64" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="24" fill="#f6d98b">丰</text>
      <rect x="28" y="80" width="144" height="84" rx="12" fill="#b8232a"/>
      <rect x="28" y="80" width="144" height="84" rx="12" fill="none" stroke="#8a1a1f" stroke-width="2"/>
      <rect x="36" y="88" width="128" height="68" rx="8" fill="#8a1a1f"/>
      <g fill="#fff3dc">
        <rect x="42" y="94" width="28" height="26" rx="5"/><rect x="73" y="94" width="28" height="26" rx="5"/><rect x="104" y="94" width="28" height="26" rx="5"/><rect x="135" y="94" width="23" height="26" rx="5"/>
        <rect x="42" y="124" width="28" height="26" rx="5"/><rect x="73" y="124" width="28" height="26" rx="5"/><rect x="104" y="124" width="28" height="26" rx="5"/><rect x="135" y="124" width="23" height="26" rx="5"/>
      </g>
      <circle cx="52" cy="104" r="5" fill="#e7c47a"/><circle cx="61" cy="109" r="5" fill="#f0b93f"/><circle cx="54" cy="113" r="4" fill="#d93a2b"/>
      <rect x="80" y="101" width="14" height="12" rx="3" fill="#f6d9a0"/><rect x="84" y="105" width="6" height="4" rx="2" fill="#d93a2b"/>
      <circle cx="113" cy="106" r="6" fill="#4f8a56"/><circle cx="122" cy="111" r="4" fill="#e7c47a"/>
      <path d="M141 104c4-5 12-5 15 0-3 6-11 6-15 0Z" fill="#f08a2c"/><circle cx="148" cy="104" r="2.6" fill="#ffd2a1"/>
      <rect x="48" y="132" width="16" height="12" rx="3" fill="#d93a2b"/><rect x="52" y="136" width="8" height="4" rx="2" fill="#f6d98b"/>
      <circle cx="82" cy="136" r="5" fill="#f0b93f"/><circle cx="91" cy="141" r="5" fill="#e0a94c"/><circle cx="84" cy="145" r="4" fill="#f6d9a0"/>
      <circle cx="113" cy="137" r="6" fill="#b8232a"/><circle cx="122" cy="142" r="4.5" fill="#f08a2c"/>
      <circle cx="146" cy="137" r="5.5" fill="#f6d9a0" stroke="#c99a3f" stroke-width="1.5"/><circle cx="152" cy="146" r="3.5" fill="#4f8a56"/>
      <path d="M28 150h144" stroke="#f6d98b" stroke-width="2" opacity=".4"/>`,
    couplet: `${shadow}
      <rect x="44" y="22" width="112" height="26" rx="3" fill="#c0241f" stroke="#f0c96f" stroke-width="2"/>
      <text x="100" y="41" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="17" fill="#f6d98b" letter-spacing="3">喜气洋洋</text>
      <rect x="30" y="58" width="34" height="108" rx="2" fill="#b8232a" stroke="#f0c96f" stroke-width="1.6"/>
      <text x="47" y="76" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="14" fill="#f6d98b"><tspan x="47" dy="0">五</tspan><tspan x="47" dy="13">福</tspan><tspan x="47" dy="13">临</tspan><tspan x="47" dy="13">门</tspan><tspan x="47" dy="13">贺</tspan><tspan x="47" dy="13">丰</tspan><tspan x="47" dy="13">年</tspan></text>
      <circle cx="47" cy="55" r="3.4" fill="#c99a3f"/><circle cx="47" cy="169" r="3.4" fill="#c99a3f"/>
      <rect x="136" y="58" width="34" height="108" rx="2" fill="#b8232a" stroke="#f0c96f" stroke-width="1.6"/>
      <text x="153" y="76" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="14" fill="#f6d98b"><tspan x="153" dy="0">三</tspan><tspan x="153" dy="13">阳</tspan><tspan x="153" dy="13">开</tspan><tspan x="153" dy="13">泰</tspan><tspan x="153" dy="13">迎</tspan><tspan x="153" dy="13">新</tspan><tspan x="153" dy="13">岁</tspan></text>
      <circle cx="153" cy="55" r="3.4" fill="#c99a3f"/><circle cx="153" cy="169" r="3.4" fill="#c99a3f"/>
      <g transform="rotate(45 100 118)"><rect x="76" y="94" width="48" height="48" rx="3" fill="#d93a2b" stroke="#f0c96f" stroke-width="2"/></g>
      <text x="100" y="128" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="30" fill="#f6d98b">福</text>
      <g fill="#e7c47a"><circle cx="100" cy="84" r="2.5"/><circle cx="70" cy="150" r="2.5"/><circle cx="130" cy="150" r="2.5"/></g>`,
    papercut: `${shadow}
      <rect x="36" y="26" width="128" height="132" rx="8" fill="#fbf1df" stroke="#8a5a3a" stroke-width="5"/>
      <path d="M100 26v132M36 92h128" stroke="#8a5a3a" stroke-width="4"/>
      <circle cx="100" cy="92" r="52" fill="#d93a2b"/>
      <circle cx="100" cy="92" r="52" fill="none" stroke="#b8232a" stroke-width="4" stroke-dasharray="5 4"/>
      <circle cx="100" cy="92" r="42" fill="#fbf1df"/>
      <circle cx="100" cy="92" r="42" fill="none" stroke="#d93a2b" stroke-width="5" stroke-dasharray="7 4"/>
      <circle cx="100" cy="92" r="34" fill="#d93a2b"/>
      <ellipse cx="100" cy="96" rx="18" ry="17" fill="#fbf1df"/>
      <path d="M84 86c-8-2-14 4-13 11 1 6 8 10 14 7" fill="none" stroke="#fbf1df" stroke-width="6" stroke-linecap="round"/>
      <path d="M116 86c8-2 14 4 13 11-1 6-8 10-14 7" fill="none" stroke="#fbf1df" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="88" cy="80" rx="5" ry="3.5" fill="#fbf1df" transform="rotate(-28 88 80)"/>
      <ellipse cx="112" cy="80" rx="5" ry="3.5" fill="#fbf1df" transform="rotate(28 112 80)"/>
      <circle cx="94" cy="93" r="2.2" fill="#b8232a"/><circle cx="106" cy="93" r="2.2" fill="#b8232a"/>
      <path d="M96 102c2 3 6 3 8 0" stroke="#b8232a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g fill="#f6d98b"><circle cx="56" cy="46" r="4"/><circle cx="144" cy="46" r="4"/><circle cx="56" cy="138" r="4"/><circle cx="144" cy="138" r="4"/></g>
      <g transform="rotate(45 150 142)"><rect x="140" y="132" width="20" height="20" fill="#d93a2b" stroke="#f6d98b" stroke-width="1.5"/></g>
      <text x="150" y="148" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="14" fill="#f6d98b">福</text>`,
    redpacket: `${shadow}
      <g transform="rotate(-14 69 110)">
        <rect x="40" y="64" width="58" height="92" rx="7" fill="#c0241f" stroke="#e7c47a" stroke-width="2"/>
        <path d="M40 74c18 18 40 18 58 0" fill="none" stroke="#e7c47a" stroke-width="2"/>
        <circle cx="69" cy="112" r="12" fill="none" stroke="#e7c47a" stroke-width="2"/>
        <text x="69" y="118" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="15" fill="#e7c47a">福</text>
      </g>
      <g transform="rotate(6 128 108)">
        <rect x="96" y="58" width="64" height="100" rx="7" fill="#d93a2b" stroke="#e7c47a" stroke-width="2"/>
        <path d="M96 70c20 22 44 22 64 0" fill="#b8232a" stroke="#e7c47a" stroke-width="2"/>
        <circle cx="128" cy="112" r="14" fill="#e7c47a"/>
        <text x="128" y="119" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="18" fill="#b8232a">羊</text>
        <path d="M110 142h36" stroke="#f6d98b" stroke-width="2" stroke-linecap="round" opacity=".8"/>
        <circle cx="104" cy="148" r="2" fill="#f6d98b"/><circle cx="152" cy="148" r="2" fill="#f6d98b"/>
      </g>
      <g transform="rotate(-2 94 127)">
        <rect x="64" y="86" width="60" height="82" rx="7" fill="#b8232a" stroke="#e7c47a" stroke-width="2"/>
        <path d="M64 96c14 16 32 16 46 0" fill="none" stroke="#e7c47a" stroke-width="2"/>
        <text x="94" y="140" text-anchor="middle" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="24" fill="#f6d98b">压岁</text>
      </g>
      <g fill="#e7c47a"><circle cx="36" cy="80" r="2.6"/><circle cx="172" cy="118" r="2.6"/><circle cx="44" cy="152" r="2"/><circle cx="164" cy="58" r="3"/></g>`,
    orange: `${shadow}
      <circle cx="72" cy="94" r="22" fill="#f08a2c"/><circle cx="118" cy="90" r="24" fill="#ff9b38"/>
      <circle cx="146" cy="102" r="18" fill="#f08a2c"/><circle cx="48" cy="104" r="16" fill="#ffa445"/>
      <circle cx="96" cy="76" r="20" fill="#ffa445"/>
      <circle cx="104" cy="80" r="17" fill="#f08a2c" opacity=".55"/>
      <g fill="#fff" opacity=".35"><ellipse cx="64" cy="86" rx="6" ry="4" transform="rotate(-28 64 86)"/><ellipse cx="110" cy="80" rx="7" ry="4.5" transform="rotate(-28 110 80)"/></g>
      <g fill="#3f7a4c"><path d="M96 58c4-12 16-16 24-12-4 10-14 16-24 12Z"/><path d="M96 58c-10-8-22-6-26 0 8 8 18 8 26 0Z"/></g>
      <path d="M34 108h132l-12 50H46L34 108Z" fill="#c99a3f"/>
      <path d="M34 108h132l-4 16H38Z" fill="#e7c47a"/>
      <path d="M52 128v26M76 128v26M100 128v26M124 128v26M148 128v26" stroke="#a87a2a" stroke-width="2" opacity=".6"/>
      <path d="M40 144h120" stroke="#a87a2a" stroke-width="2" opacity=".45"/>
      <rect x="88" y="132" width="32" height="20" rx="4" fill="#d93a2b"/>
      <text x="104" y="147" text-anchor="middle" font-family="'Noto Serif SC',serif" font-weight="900" font-size="12" fill="#f6d98b">5斤</text>
      <g fill="#f6d98b"><circle cx="46" cy="72" r="2.2"/><circle cx="152" cy="74" r="2.2"/></g>`,
    pear: `${shadow}
      <circle cx="100" cy="106" r="68" fill="#dfeaf2" opacity=".85"/>
      <path d="M70 84c0-12 8-16 10-24 2-8 14-8 16 0 2 8 10 12 10 24 10 14 12 44-2 56-9 8-33 8-42 0-14-12-12-42 8-56Z" fill="#3a2a2c"/>
      <path d="M82 60c3 2 5 5 6 9" stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"/>
      <path d="M86 56c2-5 6-8 11-8" stroke="#6b4a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M122 100c0-10 7-14 8-21 2-7 12-7 14 0 1 7 8 11 8 21 9 12 10 38-1 48-8 7-28 7-36 0-11-10-10-36 7-48Z" fill="#4a3436"/>
      <path d="M132 78c3 2 4 4 5 8" stroke="#fff" stroke-width="3" opacity=".22" stroke-linecap="round"/>
      <g transform="rotate(-16 96 138)">
        <ellipse cx="94" cy="140" rx="26" ry="20" fill="#3a2a2c"/>
        <ellipse cx="94" cy="140" rx="21" ry="15" fill="#f6f0dc"/>
        <ellipse cx="94" cy="140" rx="9" ry="6" fill="#d8c9a6"/>
        <g fill="#3a2a2c"><circle cx="78" cy="138" r="2"/><circle cx="110" cy="136" r="2"/><circle cx="94" cy="130" r="1.6"/></g>
      </g>
      <g stroke="#8fb4cf" stroke-width="2" stroke-linecap="round">
        <path d="M160 58v14M153 65h14M156 61l8 8M164 61l-8 8"/>
        <path d="M36 98v12M30 104h12M33 101l6 6M39 101l-6 6"/>
      </g>
      <g fill="#fff"><circle cx="116" cy="40" r="2.4"/><circle cx="48" cy="56" r="2"/><circle cx="164" cy="128" r="2"/><circle cx="66" cy="164" r="2"/></g>`,
  };
  return `<svg viewBox="0 0 200 190" aria-hidden="true">${arts[p.art] || ''}</svg>`;
}

/* ---------- 状态 ---------- */
const state = { cat: 'all', giftsOnly: false, q: '', sort: 'default' };
let cart = loadCart();
let detail = null;
let lastDetailFocus = null;
let lastCartFocus = null;
let lastModalFocus = null;

function findProduct(id) { return PRODUCTS.find((p) => p.id === id); }
function findVariant(p, name) { return p ? p.variants.find((v) => v.name === name) : undefined; }
function minPrice(p) { return Math.min(...p.variants.map((v) => v.price)); }

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.map((l) => {
      const p = findProduct(l.id);
      const v = findVariant(p, l.name);
      if (!p || !v || v.stock <= 0) return null;
      const qty = Math.max(1, Math.min(Number(l.qty) || 1, v.stock));
      return { id: p.id, name: v.name, qty };
    }).filter(Boolean);
  } catch {
    return [];
  }
}
function saveCart() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch {}
}
function bumpCart() {
  const el = $('#cartCount');
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

/* ---------- 分类胶囊 / 页脚分类 ---------- */
function renderCatPills() {
  const pills = $('#catPills');
  pills.innerHTML = ['all', ...CATS].map((cat) =>
    `<button type="button" data-cat="${cat}" class="${cat === 'all' ? 'active' : ''}" aria-pressed="${cat === 'all'}">${cat === 'all' ? '全部' : cat}</button>`
  ).join('');
  pills.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cat]');
    if (btn) setCategory(btn.dataset.cat);
  });
  $('#footerCats').innerHTML = CATS.map((cat) =>
    `<li><button type="button" data-cat="${cat}">${cat}</button></li>`
  ).join('');
  $('#footerCats').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    setCategory(btn.dataset.cat, { scroll: true });
  });
}
function setCategory(cat, { scroll = false } = {}) {
  state.cat = cat;
  $$('#catPills button').forEach((b) => {
    const on = b.dataset.cat === cat;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  renderProducts();
  if (scroll) $('#products').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

/* ---------- 礼盒搭配 ---------- */
function bundleLines(b) {
  return b.items.map((it) => {
    const p = findProduct(it.id);
    const v = findVariant(p, it.name);
    return { ...it, p, v };
  });
}
function renderBundles() {
  $('#bundleGrid').innerHTML = BUNDLES.map((b, i) => {
    const items = bundleLines(b);
    const sum = items.reduce((s, it) => s + it.v.price, 0);
    const price = sum - b.save;
    return `<article class="bundle-card ${b.featured ? 'featured' : ''}" data-reveal style="--d:${i * 0.08}s">
      <span class="bundle-tag">${b.tag}</span>
      <div class="bundle-thumbs">${items.map((it) => `<span class="b-thumb">${productSvg(it.p)}</span>`).join('')}</div>
      <h3>${b.name}</h3>
      <p class="bundle-desc">${b.desc}</p>
      <ul class="bundle-items">${items.map((it) => `<li><span>${it.p.name}</span><em>${it.name}</em></li>`).join('')}</ul>
      <div class="bundle-price-row">
        <span class="bundle-price"><small>组合价</small><b>${price}</b></span>
        <span class="bundle-save">立省 ¥${b.save}<s>单买 ¥${sum}</s></span>
      </div>
      <button type="button" class="btn btn-primary bundle-add" data-bundle="${b.id}">一键加购整套</button>
    </article>`;
  }).join('');
}
function addBundle(id) {
  const b = BUNDLES.find((x) => x.id === id);
  if (!b) return;
  let added = 0;
  let capped = false;
  b.items.forEach((it) => {
    const p = findProduct(it.id);
    const v = findVariant(p, it.name);
    if (!p || !v || v.stock <= 0) return;
    const line = cart.find((l) => l.id === it.id && l.name === it.name);
    const cur = line ? line.qty : 0;
    if (cur >= v.stock) { capped = true; return; }
    if (line) line.qty += 1;
    else cart.push({ id: it.id, name: it.name, qty: 1 });
    added += 1;
  });
  saveCart();
  renderCart();
  if (added > 0) bumpCart();
  if (added === 0 && capped) { toast('这些规格已经加到库存上限啦'); return; }
  openCart();
  toast(`已把「${b.name}」整套加入购物袋${capped ? '（部分规格已达库存上限）' : ''}`);
}

/* ---------- 商品列表 ---------- */
function getFiltered() {
  const q = state.q.trim().toLowerCase();
  const list = PRODUCTS.filter((p) => {
    if (state.cat !== 'all' && p.cat !== state.cat) return false;
    if (state.giftsOnly && !p.isGift) return false;
    if (q) {
      const hay = [p.name, p.desc, p.cat, ...p.tags, ...p.variants.map((v) => v.name)].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (state.sort === 'sales') list.sort((a, b) => b.sold - a.sold);
  else if (state.sort === 'priceAsc') list.sort((a, b) => minPrice(a) - minPrice(b));
  else if (state.sort === 'priceDesc') list.sort((a, b) => minPrice(b) - minPrice(a));
  else if (state.sort === 'newest') list.sort((a, b) => b.added - a.added);
  return list;
}
function renderProducts() {
  const list = getFiltered();
  const grid = $('#productGrid');
  grid.innerHTML = list.map((p, i) => {
    const cheapest = p.variants.reduce((a, b) => (b.price < a.price ? b : a));
    return `<article class="product" data-id="${p.id}" tabindex="0" role="button" aria-label="查看「${p.name}」详情" style="--i:${Math.min(i, 10)}">
      ${p.badge ? `<span class="product-badge ${p.badgeCls}">${p.badge}</span>` : ''}
      ${p.isGift ? '<span class="gift-mark">礼盒</span>' : ''}
      <div class="product-art" style="--tint:${p.tint}">${productSvg(p)}</div>
      <div class="product-info">
        <span class="cat">${p.cat}</span>
        <h3>${p.name}</h3>
        <p class="desc">${p.desc}</p>
        <div class="product-meta">${p.variants.length} 种规格 · 已售 ${p.sold.toLocaleString()} 件</div>
        <div class="product-bottom">
          <span class="product-price"><b>${cheapest.price}</b><small>起</small>${cheapest.orig ? `<s>¥${cheapest.orig}</s>` : ''}</span>
          <button type="button" class="quick-add" data-add="${p.id}" aria-label="将「${p.name}」加入购物袋"><span class="qa-plus">＋</span><span class="qa-text">加入购物袋</span></button>
        </div>
      </div>
    </article>`;
  }).join('');
  $('#resultCount').innerHTML = `共 <b>${list.length}</b> 件年货`;
  $('#emptyState').hidden = list.length > 0;
  grid.hidden = list.length === 0;
  const q = state.q.trim();
  const chip = $('#searchChip');
  chip.hidden = !q;
  if (q) chip.textContent = `搜索：「${q}」 ×`;
}
function quickAdd(id) {
  const p = findProduct(id);
  if (!p) return;
  const v = p.variants.find((x) => x.stock > 0) || p.variants[0];
  const added = addToCart(id, v.name, 1);
  if (added > 0) toast(`已加入购物袋 · ${p.name}（${v.name}）`);
}
function resetFilters() {
  state.cat = 'all';
  state.giftsOnly = false;
  state.sort = 'default';
  state.q = '';
  $('#giftOnly').checked = false;
  $('#sortSelect').value = 'default';
  $('#navSearch').value = '';
  $('#mobileSearch').value = '';
  $('#searchClear').hidden = true;
  $$('#catPills button').forEach((b) => {
    const on = b.dataset.cat === 'all';
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  renderProducts();
}

/* ---------- 详情抽屉 ---------- */
function openDetail(id, trigger) {
  const p = findProduct(id);
  if (!p) return;
  const vi = Math.max(0, p.variants.findIndex((v) => v.stock > 0));
  detail = { p, vi, qty: 1 };
  lastDetailFocus = trigger || document.activeElement;
  renderDetail();
  const d = $('#detailDrawer');
  d.classList.add('open');
  d.setAttribute('aria-hidden', 'false');
  syncBackdrop();
  setTimeout(() => { if (d.classList.contains('open')) d.focus({ preventScroll: true }); }, 80);
}
function closeDetail() {
  const d = $('#detailDrawer');
  if (!d.classList.contains('open')) return;
  d.classList.remove('open');
  d.setAttribute('aria-hidden', 'true');
  detail = null;
  syncBackdrop();
  if (lastDetailFocus && document.contains(lastDetailFocus)) lastDetailFocus.focus({ preventScroll: true });
}
function renderDetail() {
  if (!detail) return;
  const { p, vi, qty } = detail;
  const v = p.variants[vi];
  const stock = v.stock;
  const body = $('#detailBody');
  body.innerHTML = `
    <div class="detail-art" style="--tint:${p.tint}">
      ${productSvg(p)}
      <span class="variant-flag ${stock === 0 ? 'out' : ''}"><i></i>${v.name}${stock === 0 ? ' · 补货中' : ''}</span>
    </div>
    <p class="detail-cat">${p.cat}${p.isGift ? ' · 礼盒装' : ''}</p>
    <h2 class="detail-name">${p.name}</h2>
    <p class="detail-desc">${p.desc}</p>
    <div class="detail-tags">${p.tags.map((t) => `<span>${t}</span>`).join('')}</div>
    <div class="spec-group">
      <b>选择规格</b>
      <div class="variant-opts" role="group" aria-label="选择规格">
        ${p.variants.map((x, i) => `<button type="button" class="variant-btn ${i === vi ? 'active' : ''}" data-vi="${i}" aria-pressed="${i === vi}" ${x.stock === 0 ? 'disabled' : ''}>
          <span>${x.name}</span><small>¥${x.price}</small>${x.stock === 0 ? '<span class="oos">补货中</span>' : ''}
        </button>`).join('')}
      </div>
    </div>
    <div class="detail-price">
      <b>${v.price}</b>
      ${v.orig ? `<s>¥${v.orig}</s>` : ''}
      <small>${p.variants.length > 1 ? '按所选规格计价' : '含税价'}</small>
    </div>
    <p class="stock-line ${stock === 0 ? 'out' : ''}">${stock === 0 ? '该规格补货中，预计 3 天后到货' : `✓ 现货 ${stock} 件 · 16:00 前下单当天发出`}</p>
    <div class="qty-row">
      <span>数量</span>
      <div class="qty-ctrl">
        <button type="button" data-q="-1" aria-label="减少数量" ${qty <= 1 ? 'disabled' : ''}>−</button>
        <b aria-live="polite">${qty}</b>
        <button type="button" data-q="1" aria-label="增加数量" ${qty >= stock || stock === 0 ? 'disabled' : ''}>＋</button>
      </div>
    </div>
    <button type="button" class="btn btn-primary detail-add" id="detailAdd" ${stock === 0 ? 'disabled' : ''}>${stock === 0 ? '暂时缺货 · 补货中' : `加入购物袋 · ¥${v.price * qty}`}</button>
    <p class="detail-promo">满 ¥299 减 ¥40 · 顺丰包邮 · 除夕前必达</p>`;

  $$('.variant-btn', body).forEach((btn) => btn.addEventListener('click', () => {
    if (!detail) return;
    detail.vi = Number(btn.dataset.vi);
    detail.qty = 1;
    renderDetail();
    const active = $('.variant-btn.active', body);
    if (active) active.focus({ preventScroll: true });
  }));
  $$('[data-q]', body).forEach((btn) => btn.addEventListener('click', () => {
    if (!detail) return;
    const cur = detail.p.variants[detail.vi];
    const next = Math.max(1, Math.min(cur.stock, detail.qty + Number(btn.dataset.q)));
    if (next !== detail.qty) { detail.qty = next; renderDetail(); }
  }));
  const addBtn = $('#detailAdd', body);
  if (addBtn) addBtn.addEventListener('click', () => {
    if (!detail) return;
    const cur = detail.p;
    const variant = cur.variants[detail.vi];
    if (variant.stock === 0) return;
    const want = detail.qty;
    const added = addToCart(cur.id, variant.name, want);
    if (added > 0) {
      toast(`已加入购物袋 · ${cur.name}（${variant.name}）×${added}`);
      closeDetail();
    }
  });
}

/* ---------- 购物袋 ---------- */
function addToCart(id, name, qty = 1) {
  const p = findProduct(id);
  const v = findVariant(p, name);
  if (!p || !v || v.stock <= 0) return 0;
  const line = cart.find((l) => l.id === id && l.name === name);
  const cur = line ? line.qty : 0;
  if (cur >= v.stock) {
    toast(`「${v.name}」库存仅剩 ${v.stock} 件`);
    return 0;
  }
  const next = Math.min(cur + qty, v.stock);
  const added = next - cur;
  if (line) line.qty = next;
  else cart.push({ id, name, qty: next });
  saveCart();
  renderCart();
  bumpCart();
  return added;
}
function computeTotals() {
  const lines = cart.map((l) => {
    const p = findProduct(l.id);
    const v = findVariant(p, l.name);
    return { ...l, p, v, line: v.price * l.qty };
  });
  const subtotal = lines.reduce((s, l) => s + l.line, 0);
  let bundleSave = 0;
  const hits = [];
  BUNDLES.forEach((b) => {
    const sets = Math.min(...b.items.map((it) => {
      const l = lines.find((x) => x.id === it.id && x.name === it.name);
      return l ? l.qty : 0;
    }));
    if (sets > 0) {
      const save = b.save * sets;
      bundleSave += save;
      hits.push({ name: b.name.split(' · ')[0], sets, save });
    }
  });
  const fullReduce = subtotal >= 299 ? 40 : 0;
  const total = Math.max(0, subtotal - bundleSave - fullReduce);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  return { lines, subtotal, bundleSave, hits, fullReduce, total, count };
}
function renderCart() {
  const t = computeTotals();
  $('#cartCount').textContent = t.count;
  $('#cartTitleCount').textContent = `(${t.count})`;
  const itemsEl = $('#cartItems');
  itemsEl.innerHTML = t.lines.map((l) => `<div class="cart-item" data-key="${l.id}|${l.name}">
    <span class="mini" style="--tint:${l.p.tint}">${productSvg(l.p)}</span>
    <div class="ci-body">
      <b>${l.p.name}</b>
      <span class="ci-spec">${l.name} · 单价 ¥${l.v.price}</span>
      <div class="ci-bottom">
        <span class="ci-price">¥${l.line}</span>
        <div class="ci-qty">
          <button type="button" data-act="minus" aria-label="减少数量">−</button>
          <span>${l.qty}</span>
          <button type="button" data-act="plus" aria-label="增加数量" ${l.qty >= l.v.stock ? 'disabled' : ''}>＋</button>
          <button type="button" class="del" data-act="del" aria-label="删除该商品">×</button>
        </div>
      </div>
    </div>
  </div>`).join('');
  const empty = t.lines.length === 0;
  itemsEl.hidden = empty;
  $('#cartEmpty').hidden = !empty;
  $('#shipBox').hidden = empty;
  $('#cartFoot').hidden = empty;
  if (!empty) {
    const pct = Math.min(100, Math.round((t.subtotal / 299) * 100));
    $('#shipFill').style.width = pct + '%';
    $('#shipPct').textContent = pct + '%';
    if (t.subtotal >= 299) {
      $('#shipText').textContent = '已满足顺丰包邮 · 已减 ¥40';
      $('#shipBox').classList.add('done');
    } else {
      $('#shipText').textContent = `再买 ¥${299 - t.subtotal} 即可享顺丰包邮`;
      $('#shipBox').classList.remove('done');
    }
  }
  $('#sumSubtotal').textContent = `¥${t.subtotal}`;
  $('#rowBundle').hidden = t.bundleSave <= 0;
  if (t.bundleSave > 0) {
    $('#sumBundle').textContent = `−¥${t.bundleSave}`;
    $('#bundleHint').textContent = `（${t.hits.map((h) => `${h.name}${h.sets > 1 ? ` ×${h.sets}` : ''}`).join('、')}）`;
  }
  $('#rowFull').hidden = t.fullReduce <= 0;
  if (t.fullReduce > 0) $('#sumFull').textContent = `−¥${t.fullReduce}`;
  $('#rowHint').hidden = t.fullReduce > 0;
  if (t.fullReduce <= 0) $('#fullHint').textContent = `再买 ¥${299 - t.subtotal} 可减 ¥40`;
  $('#cartTotal').textContent = `¥${t.total}`;
  $('#checkoutBtn').textContent = `去结算 · ¥${t.total}`;
}
function openCart(trigger) {
  lastCartFocus = trigger || document.activeElement;
  const d = $('#cartDrawer');
  d.classList.add('open');
  d.setAttribute('aria-hidden', 'false');
  syncBackdrop();
  setTimeout(() => { if (d.classList.contains('open')) d.focus({ preventScroll: true }); }, 80);
}
function closeCart() {
  const d = $('#cartDrawer');
  if (!d.classList.contains('open')) return;
  d.classList.remove('open');
  d.setAttribute('aria-hidden', 'true');
  syncBackdrop();
  if (lastCartFocus && document.contains(lastCartFocus)) lastCartFocus.focus({ preventScroll: true });
}
function syncBackdrop() {
  const anyOpen = $('#detailDrawer').classList.contains('open') || $('#cartDrawer').classList.contains('open') || !$('#orderModal').hidden;
  $('#backdrop').hidden = !anyOpen;
  document.body.classList.toggle('no-scroll', anyOpen);
}

/* ---------- 下单成功弹窗 ---------- */
function openOrderModal(order) {
  $('#orderCard').innerHTML = `
    <div class="order-seal" aria-hidden="true">
      <svg viewBox="0 0 78 78" width="78" height="78">
        <circle cx="39" cy="39" r="37" fill="#b8232a"/>
        <circle cx="39" cy="39" r="31" fill="none" stroke="#f6d98b" stroke-width="2" stroke-dasharray="3 4"/>
        <path d="m25 40 10 10 19-21" fill="none" stroke="#f6d98b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    <h2 id="orderTitle">下单成功</h2>
    <p class="order-sub">年货已备好，我们正在为你打包封箱。</p>
    <div class="order-box">
      <div class="order-row"><span>订单编号</span><b>${order.no}</b></div>
      <div class="order-row"><span>年货件数</span><b>${order.count} 件</b></div>
      <div class="order-row"><span>预计送达</span><b>${order.eta}</b></div>
      <div class="order-row"><span>配送方式</span><b>顺丰包邮 · 除夕前必达</b></div>
      <div class="order-row total"><span>实付金额</span><b>${order.total}</b></div>
    </div>
    <button type="button" class="btn btn-primary" id="orderCloseBtn">继续逛逛</button>
    <p class="order-demo">演示订单：不产生真实扣款与物流，订单信息仅用于展示交互。</p>`;
  lastModalFocus = document.activeElement;
  $('#orderModal').hidden = false;
  syncBackdrop();
  $('#orderCloseBtn').focus();
}
function closeOrderModal() {
  if ($('#orderModal').hidden) return;
  $('#orderModal').hidden = true;
  syncBackdrop();
  if (lastModalFocus && document.contains(lastModalFocus)) lastModalFocus.focus({ preventScroll: true });
}

/* ---------- 搜索 / 菜单 / 事件 ---------- */
const navSearch = $('#navSearch');
const mobileSearch = $('#mobileSearch');

function scrollToProducts() {
  $('#products').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}
function setSearch(val, source) {
  state.q = val;
  if (source !== navSearch) navSearch.value = val;
  if (source !== mobileSearch) mobileSearch.value = val;
  $('#searchClear').hidden = navSearch.value.length === 0;
  renderProducts();
  if (source === navSearch && val.trim().length === 1) scrollToProducts();
}
navSearch.addEventListener('input', () => setSearch(navSearch.value, navSearch));
mobileSearch.addEventListener('input', () => setSearch(mobileSearch.value, mobileSearch));
[navSearch, mobileSearch].forEach((inp) => inp.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    closeMobileMenu();
    scrollToProducts();
  }
}));
$('#searchClear').addEventListener('click', () => {
  setSearch('', navSearch);
  navSearch.focus();
});
$('#searchChip').addEventListener('click', () => {
  setSearch('', navSearch);
});

const hamburger = $('#hamburger');
function closeMobileMenu() {
  const menu = $('#mobileMenu');
  if (menu.hidden) return;
  menu.hidden = true;
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
}
hamburger.addEventListener('click', () => {
  const menu = $('#mobileMenu');
  if (menu.hidden) {
    menu.hidden = false;
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
  } else {
    closeMobileMenu();
  }
});
$$('#mobileMenu a').forEach((a) => a.addEventListener('click', closeMobileMenu));

$('#productGrid').addEventListener('click', (e) => {
  const addBtn = e.target.closest('.quick-add');
  if (addBtn) { e.stopPropagation(); quickAdd(addBtn.dataset.add); return; }
  const card = e.target.closest('.product');
  if (card) openDetail(card.dataset.id, card);
});
$('#productGrid').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  if (e.target.closest('.quick-add')) return;
  const card = e.target.closest('.product');
  if (!card) return;
  e.preventDefault();
  openDetail(card.dataset.id, card);
});
$('#bundleGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('.bundle-add');
  if (btn) addBundle(btn.dataset.bundle);
});
$('#giftOnly').addEventListener('change', (e) => {
  state.giftsOnly = e.target.checked;
  renderProducts();
});
$('#sortSelect').addEventListener('change', (e) => {
  state.sort = e.target.value;
  renderProducts();
});
$('#emptyReset').addEventListener('click', resetFilters);
$('#detailClose').addEventListener('click', closeDetail);
$('#cartClose').addEventListener('click', closeCart);
$('#backdrop').addEventListener('click', () => { closeDetail(); closeCart(); });
$('#cartToggle').addEventListener('click', (e) => openCart(e.currentTarget));
$('#cartEmptyBtn').addEventListener('click', () => { closeCart(); scrollToProducts(); });
$('#cartItems').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const row = btn.closest('.cart-item');
  if (!row) return;
  const [id, ...rest] = row.dataset.key.split('|');
  const name = rest.join('|');
  const line = cart.find((l) => l.id === id && l.name === name);
  if (!line) return;
  const p = findProduct(id);
  const v = findVariant(p, name);
  const act = btn.dataset.act;
  if (act === 'minus') {
    line.qty -= 1;
    if (line.qty <= 0) cart = cart.filter((l) => l !== line);
  } else if (act === 'plus') {
    if (line.qty >= v.stock) { toast(`「${v.name}」库存仅剩 ${v.stock} 件`); return; }
    line.qty += 1;
  } else if (act === 'del') {
    cart = cart.filter((l) => l !== line);
    toast(`已移除「${p.name}」`);
  }
  saveCart();
  renderCart();
});
$('#checkoutBtn').addEventListener('click', () => {
  const t = computeTotals();
  if (!t.count) { toast('购物袋还是空的，先挑几件年货吧'); return; }
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const no = `FN${ymd}${String(Math.floor(1000 + Math.random() * 9000))}`;
  const order = { no, count: t.count, total: `¥${t.total}`, eta: '2 月 4 日前（除夕前）' };
  cart = [];
  saveCart();
  renderCart();
  closeCart();
  openOrderModal(order);
});
$('#orderModal').addEventListener('click', (e) => {
  if (e.target === $('#orderModal') || e.target.closest('#orderCloseBtn')) closeOrderModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('#orderModal').hidden) { closeOrderModal(); return; }
  if ($('#detailDrawer').classList.contains('open')) { closeDetail(); return; }
  if ($('#cartDrawer').classList.contains('open')) { closeCart(); return; }
  closeMobileMenu();
});
document.addEventListener('click', (e) => {
  const menu = $('#mobileMenu');
  if (!menu.hidden && !e.target.closest('#mobileMenu') && !e.target.closest('#hamburger')) closeMobileMenu();
});

window.addEventListener('scroll', () => {
  $('#nav').classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });

/* ---------- 滚动入场 & 导航高亮 ---------- */
function initReveal() {
  const els = $$('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  els.forEach((el) => io.observe(el));
}
function initScrollSpy() {
  const navAnchors = $$('.nav-links a');
  if (!('IntersectionObserver' in window)) return;
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${en.target.id}`));
    });
  }, { rootMargin: '-40% 0px -52% 0px' });
  ['bundles', 'products', 'promise'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });
}

/* ---------- 启动 ---------- */
renderCatPills();
renderBundles();
renderProducts();
renderCart();
initReveal();
initScrollSpy();
