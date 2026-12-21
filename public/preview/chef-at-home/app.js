/* 灶边 ZAOBIAN · 私厨到家预约 */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STORE_KEY = 'chef-at-home:v1';
  const TODAY = '2026-12-22';
  const FEE_THRESHOLD = 888;
  const FEE = 60;
  const OVERAGE_PER = 98;
  const MIN_GUESTS = 2;
  const MAX_GUESTS = 16;
  const MONTHS = [
    { y: 2026, m: 11 },
    { y: 2027, m: 0 },
  ];
  const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const money = (n) => '¥' + Math.round(n).toLocaleString('en-US');
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ---------- 数据：套餐 ---------- */
  const PACKAGES = [
    {
      id: 'home', name: '四人家常宴', forWho: '2–4 人小家庭', price: 688, base: 4, dishes: 6, hours: '3 小时',
      reps: ['红烧肉', '清炒时蔬', '番茄蛋花汤', '桂花糖藕'],
      iconBg: '#f3e7d1', iconColor: '#b98a45',
      icon: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20h28c0 7-6 11-14 11S6 27 6 20Z"/><path d="M4 19h32"/><path d="M30 22c3 0 5 1.5 5 3.5"/><path d="M15 15c-2-2.5 2-4 0-6.5M22 15c-2-2.5 2-4 0-6.5"/></svg>`,
    },
    {
      id: 'reunion', name: '六人团圆宴', forWho: '5–6 人家庭聚餐', price: 1088, base: 6, dishes: 8, hours: '3.5 小时',
      reps: ['松鼠鳜鱼', '盐焗鸡', '腌笃鲜', '桂花糖藕', '红烧肉'],
      iconBg: '#e7efe7', iconColor: '#2e4f3f', featured: true,
      icon: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="14"/><circle cx="20" cy="20" r="8"/><path d="M20 12v16M12 20h16M14.5 14.5l11 11M25.5 14.5l-11 11"/></svg>`,
    },
    {
      id: 'feast', name: '十人府宴', forWho: '8–10 人宴请', price: 1888, base: 10, dishes: 12, hours: '4.5 小时',
      reps: ['佛跳墙', '清蒸东星斑', '脆皮乳鸽', '花胶鸡汤', '蟹粉狮子头'],
      iconBg: '#f7e4dc', iconColor: '#c24a2c',
      icon: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 26h26c0 6-5 9-13 9s-13-3-13-9Z"/><path d="M5 25h30"/><path d="M12 21c0-4 3-6 8-6s8 2 8 6"/><path d="M20 15v-4M16 12l4-4 4 4"/></svg>`,
    },
    {
      id: 'party', name: '生日派对宴', forWho: '6–8 人派对聚会', price: 1388, base: 8, dishes: 9, hours: '4 小时',
      reps: ['黑松露和牛粒', '香煎牛排', '奶油蘑菇汤', '提拉米苏', '鲜果拼盘'],
      iconBg: '#fdf0dc', iconColor: '#a3762f',
      icon: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 32h22V21c0-3-2-5-5-5H14c-3 0-5 2-5 5v11Z"/><path d="M9 25c3 2 5 2 7 0s4-2 7 0 5 2 8 0"/><path d="M20 16v-5M20 8v.5"/><path d="M14 16v-3M26 16v-3M26 10v.5M14 10v.5"/></svg>`,
    },
  ];
  const getPkg = (id) => PACKAGES.find((p) => p.id === id) || PACKAGES[1];

  /* ---------- 数据：菜单 ---------- */
  const tagClass = { '辣': 't-hot', '海鲜': 't-sea', '素食': 't-veg', '招牌': 't-sig', '儿童友好': 't-kid' };
  const DISHES = [
    {
      id: 'd1', name: '老醋蜇头', cat: '凉菜', desc: '海蜇头冰镇后拌入三年陈醋与蒜末，脆得在嘴里咯吱响。', tags: ['海鲜'],
      bg: '#e9f0e5', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="134" rx="74" ry="12" fill="#8a7a5e" opacity=".25"/><rect x="34" y="42" width="132" height="88" rx="22" fill="#fffaf0"/><rect x="46" y="54" width="108" height="64" rx="16" fill="#f2ecdd"/><path d="M60 96c10-20 22-26 36-20s20 18 34 14 16-14 24-6" stroke="#b9d2ae" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M66 110c12-14 24-16 36-10s22 10 34 2" stroke="#d6e4c8" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M76 78c10-10 22-12 34-6" stroke="#9d6b3e" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="132" cy="84" r="5" fill="#c24a2c"/><circle cx="120" cy="112" r="4" fill="#c24a2c"/><circle cx="84" cy="104" r="3.5" fill="#5f8f4e"/><path d="M144 104l10 10M154 104l-10 10" stroke="#5f8f4e" stroke-width="3" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'd2', name: '口水鸡', cat: '凉菜', desc: '三黄鸡浸熟冰镇，淋一勺现熬红油，麻辣鲜香里带一点回甜。', tags: ['辣', '招牌'],
      bg: '#fbe8dd', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="134" rx="72" ry="12" fill="#8a5a3e" opacity=".25"/><circle cx="100" cy="84" r="58" fill="#fffaf0"/><circle cx="100" cy="84" r="46" fill="#f0e3cf"/><circle cx="100" cy="86" r="36" fill="#c4482a"/><circle cx="100" cy="86" r="30" fill="#d8623a"/><g fill="#f3dfc4"><rect x="78" y="70" width="20" height="30" rx="7" transform="rotate(-14 88 85)"/><rect x="98" y="74" width="20" height="32" rx="7" transform="rotate(8 108 90)"/><rect x="88" y="60" width="20" height="26" rx="7" transform="rotate(28 98 73)"/></g><path d="M78 92c8 6 16 8 24 6M100 96c8 2 16 0 22-4" stroke="#f7d9a0" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="82" cy="104" r="3" fill="#fff3d6"/><circle cx="120" cy="106" r="3" fill="#fff3d6"/><circle cx="110" cy="66" r="3.5" fill="#5f8f4e"/><circle cx="88" cy="62" r="3" fill="#5f8f4e"/><path d="M132 78l8-6M64 78l-8-6" stroke="#2e4f3f" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'd3', name: '桂花糖藕', cat: '凉菜', desc: '糯米灌进七孔藕，红糖慢炖两小时，撒一把金桂。', tags: ['素食', '儿童友好'],
      bg: '#f6ecd9', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="132" rx="72" ry="12" fill="#8a6a3e" opacity=".22"/><ellipse cx="100" cy="86" rx="64" ry="44" fill="#4f3a2a"/><ellipse cx="100" cy="84" rx="56" ry="36" fill="#6b4c35"/><g fill="#f1dcc0" stroke="#b98a45" stroke-width="2"><ellipse cx="82" cy="78" rx="17" ry="15"/><ellipse cx="108" cy="72" rx="16" ry="14"/><ellipse cx="106" cy="98" rx="17" ry="14"/><ellipse cx="78" cy="100" rx="15" ry="13"/></g><g fill="#a8763c"><circle cx="82" cy="78" r="3.2"/><circle cx="76" cy="85" r="2.6"/><circle cx="88" cy="84" r="2.6"/><circle cx="108" cy="72" r="3"/><circle cx="102" cy="79" r="2.4"/><circle cx="114" cy="77" r="2.4"/><circle cx="106" cy="98" r="3.2"/><circle cx="99" cy="104" r="2.5"/><circle cx="113" cy="103" r="2.5"/><circle cx="78" cy="100" r="2.8"/><circle cx="73" cy="106" r="2.2"/><circle cx="84" cy="106" r="2.2"/></g><g fill="#e7a33c"><circle cx="128" cy="62" r="2.6"/><circle cx="134" cy="88" r="2"/><circle cx="70" cy="64" r="2.2"/><circle cx="96" cy="54" r="2.4"/><circle cx="118" cy="112" r="2.2"/><circle cx="66" cy="96" r="1.8"/></g></svg>`,
    },
    {
      id: 'd4', name: '红烧肉', cat: '热菜', desc: '五花三层小火慢煨九十分钟，糖色透亮，入口即化不腻口。', tags: ['招牌'],
      bg: '#f8e6d2', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="136" rx="66" ry="10" fill="#8a5a3e" opacity=".25"/><path d="M42 82c0-8 5-12 58-12s58 4 58 12v20c0 16-20 28-58 28s-58-12-58-28V82Z" fill="#3a2a20"/><ellipse cx="100" cy="82" rx="58" ry="20" fill="#5a4030"/><ellipse cx="100" cy="82" rx="50" ry="15" fill="#7a3020"/><g><rect x="64" y="66" width="24" height="22" rx="7" fill="#a8442a"/><rect x="88" y="62" width="25" height="23" rx="7" fill="#c25a30"/><rect x="113" y="68" width="23" height="21" rx="7" fill="#8f3a22"/><rect x="78" y="76" width="25" height="21" rx="7" fill="#b34c28"/><rect x="103" y="78" width="24" height="20" rx="7" fill="#9c4024"/></g><path d="M68 72c5-4 12-4 17 0M92 68c6-4 12-4 17 0M116 73c5-3 11-3 15 0" stroke="#f0a878" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".8"/><circle cx="92" cy="80" r="2.5" fill="#5f8f4e"/><circle cx="112" cy="84" r="2.5" fill="#5f8f4e"/><circle cx="126" cy="76" r="2.5" fill="#5f8f4e"/></svg>`,
    },
    {
      id: 'd5', name: '松鼠鳜鱼', cat: '热菜', desc: '鳜鱼改花刀炸至蓬松，浇上现炒的酸甜茄汁，上桌还在滋啦响。', tags: ['海鲜', '招牌', '儿童友好'],
      bg: '#fbeed6', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="128" rx="84" ry="20" fill="#fffaf0"/><ellipse cx="100" cy="126" rx="70" ry="14" fill="#f7efdf"/><path d="M44 110c10-22 34-44 62-44 22 0 36 12 44 26l-16 6 18 12-20 4 12 12c-20 8-44 4-60-2-12-4-26-6-40-14Z" fill="#d98432"/><path d="M86 70l8 14M104 68l8 14M120 74l8 12M78 84l10 10M96 86l10 12M114 92l12 10" stroke="#f6c36a" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M60 94c14 10 38 14 62 8" stroke="#c24a2c" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/><circle cx="86" cy="80" r="2.6" fill="#f8e2b0"/><circle cx="120" cy="88" r="2.6" fill="#f8e2b0"/><circle cx="138" cy="84" r="3.4" fill="#3a2a20"/><circle cx="132" cy="76" r="2.2" fill="#5f8f4e"/><path d="M150 72l-8-10 12 2" fill="#d98432"/></svg>`,
    },
    {
      id: 'd6', name: '麻婆豆腐', cat: '热菜', desc: '嫩豆腐配牛肉末与郫县豆瓣，起锅前撒一把汉源花椒面。', tags: ['辣', '素食'],
      bg: '#f7e2d8', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="136" rx="64" ry="10" fill="#8a5a3e" opacity=".25"/><path d="M42 84c0-8 6-12 58-12s58 4 58 12v18c0 18-22 28-58 28s-58-10-58-28V84Z" fill="#26211e"/><ellipse cx="100" cy="84" rx="58" ry="20" fill="#40362f"/><ellipse cx="100" cy="84" rx="50" ry="15" fill="#b83c24"/><g fill="#f8ead2"><rect x="66" y="72" width="18" height="16" rx="4"/><rect x="90" y="68" width="18" height="17" rx="4"/><rect x="114" y="74" width="18" height="15" rx="4"/><rect x="80" y="84" width="18" height="15" rx="4"/><rect x="104" y="84" width="18" height="15" rx="4"/><rect x="128" y="84" width="12" height="13" rx="4"/></g><g fill="#6b2a18"><circle cx="76" cy="76" r="2.6"/><circle cx="100" cy="82" r="2.8"/><circle cx="122" cy="72" r="2.4"/><circle cx="90" cy="92" r="2.6"/><circle cx="116" cy="94" r="2.4"/></g><g fill="#5f8f4e"><circle cx="86" cy="70" r="2.6"/><circle cx="110" cy="72" r="2.4"/><circle cx="100" cy="96" r="2.6"/><circle cx="70" cy="88" r="2.2"/></g></svg>`,
    },
    {
      id: 'd7', name: '黑松露和牛粒', cat: '热菜', desc: 'M5 和牛大火快煎锁汁，刨上新鲜黑松露，香气先声夺人。', tags: ['招牌'],
      bg: '#ece5da', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="130" rx="80" ry="16" fill="#2f2b27" opacity=".3"/><rect x="30" y="40" width="140" height="92" rx="16" fill="#3a3733"/><rect x="40" y="50" width="120" height="72" rx="11" fill="#4d4842"/><g fill="#7a3b26"><rect x="64" y="74" width="24" height="22" rx="6" transform="rotate(-8 76 85)"/><rect x="92" y="68" width="25" height="23" rx="6" transform="rotate(6 104 79)"/><rect x="118" y="78" width="23" height="21" rx="6" transform="rotate(-4 129 88)"/><rect x="82" y="92" width="24" height="20" rx="6" transform="rotate(4 94 102)"/></g><path d="M66 78c6-3 12-3 17 0M95 73c6-3 12-3 17 0" stroke="#c9845c" stroke-width="2.4" stroke-linecap="round" fill="none"/><g fill="#1f1c19"><ellipse cx="104" cy="64" rx="15" ry="4" transform="rotate(-12 104 64)"/><ellipse cx="72" cy="100" rx="11" ry="3.4" transform="rotate(10 72 100)"/><ellipse cx="136" cy="98" rx="9" ry="3" transform="rotate(-8 136 98)"/></g><g fill="#5f8f4e"><circle cx="116" cy="70" r="2.6"/><circle cx="88" cy="66" r="2.2"/><circle cx="130" cy="90" r="2.4"/></g><path d="M62 62c8 2 14 6 18 12" stroke="#b98a45" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`,
    },
    {
      id: 'd8', name: '清炒时蔬', cat: '热菜', desc: '当日现摘的时令青菜，猛火快炒，只放一点盐与蒜片。', tags: ['素食'],
      bg: '#e9f0e3', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="132" rx="74" ry="12" fill="#7a8a5e" opacity=".25"/><circle cx="100" cy="84" r="58" fill="#fffaf0"/><circle cx="100" cy="84" r="46" fill="#f3eedf"/><g fill="#6fa058"><path d="M70 92c-2-20 10-34 26-36 4 16-4 32-26 36Z"/><path d="M100 96c-4-20 6-38 24-42 8 16-2 34-24 42Z"/><path d="M86 104c14-14 32-12 38 4-14 8-28 6-38-4Z"/></g><path d="M78 88c8-10 14-18 18-26M110 90c6-12 10-22 12-30" stroke="#b7d2a4" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="86" cy="100" r="4" fill="#f4ead0"/><circle cx="116" cy="84" r="3.4" fill="#f4ead0"/><circle cx="100" cy="72" r="3" fill="#f4ead0"/><path d="M58 80l-8-6M142 78l8-4" stroke="#c24a2c" stroke-width="3.4" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'd9', name: '腌笃鲜', cat: '汤羹', desc: '咸肉、鲜肉与春笋同炖三小时，汤色乳白，鲜得眉毛都要掉了。', tags: ['招牌'],
      bg: '#f1ebdf', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="140" rx="68" ry="10" fill="#7a6a52" opacity=".28"/><path d="M46 84c0-6 4-10 54-10s54 4 54 10v22c0 18-22 30-54 30s-54-12-54-30V84Z" fill="#6b4a32"/><ellipse cx="100" cy="84" rx="54" ry="18" fill="#8a6242"/><ellipse cx="100" cy="84" rx="46" ry="13" fill="#f2e3c4"/><g fill="#fff0d0"><rect x="68" y="78" width="22" height="10" rx="4" transform="rotate(-8 79 83)"/><rect x="94" y="74" width="24" height="11" rx="4" transform="rotate(6 106 79)"/><rect x="108" y="86" width="22" height="10" rx="4" transform="rotate(-4 119 91)"/></g><g fill="#c98a5a"><rect x="78" y="88" width="20" height="9" rx="3" transform="rotate(5 88 92)"/><rect x="96" y="84" width="18" height="9" rx="3" transform="rotate(-6 105 88)"/></g><circle cx="124" cy="80" r="3" fill="#5f8f4e"/><circle cx="72" cy="90" r="2.6" fill="#5f8f4e"/><g stroke="#b98a45" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"><path d="M86 64c-6-8 6-12 0-20"/><path d="M108 64c-6-8 6-12 0-20"/></g></svg>`,
    },
    {
      id: 'd10', name: '松茸鸡汤', cat: '汤羹', desc: '散养老母鸡清炖，起锅前放鲜松茸片与几粒枸杞，汤清味厚。', tags: ['招牌', '儿童友好'],
      bg: '#f8ecd6', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="136" rx="62" ry="10" fill="#8a6a3e" opacity=".25"/><circle cx="100" cy="86" r="56" fill="#fffaf0"/><circle cx="100" cy="86" r="46" fill="#e3b862"/><circle cx="100" cy="86" r="39" fill="#f0cd7e"/><g fill="#fff3d6"><ellipse cx="84" cy="82" rx="16" ry="9"/><ellipse cx="112" cy="78" rx="14" ry="8"/><ellipse cx="104" cy="98" rx="15" ry="8"/></g><g fill="#c9a06a"><rect x="72" y="64" width="20" height="10" rx="4" transform="rotate(-18 82 69)"/><rect x="102" y="60" width="22" height="10" rx="4" transform="rotate(12 113 65)"/><rect x="120" y="86" width="20" height="9" rx="4" transform="rotate(-10 130 90)"/></g><circle cx="92" cy="94" r="3.4" fill="#c24a2c"/><circle cx="116" cy="94" r="3" fill="#c24a2c"/><circle cx="78" cy="96" r="2.6" fill="#5f8f4e"/><circle cx="108" cy="72" r="2.6" fill="#5f8f4e"/><path d="M140 106c6 2 10 6 10 12" stroke="#e0c9a0" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`,
    },
    {
      id: 'd11', name: '蟹粉拌面', cat: '主食', desc: '手擀细面铺上现拆蟹粉与蟹黄，趁热拌开，每根面都挂满鲜味。', tags: ['海鲜', '招牌'],
      bg: '#f8e9cf', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="136" rx="66" ry="10" fill="#8a6a3e" opacity=".25"/><path d="M42 82c0-8 6-12 58-12s58 4 58 12v20c0 20-24 32-58 32s-58-12-58-32V82Z" fill="#2e4f3f"/><ellipse cx="100" cy="82" rx="58" ry="20" fill="#3d6452"/><ellipse cx="100" cy="82" rx="50" ry="15" fill="#e9c987"/><g stroke="#f8e6b8" stroke-width="4" stroke-linecap="round" fill="none"><path d="M64 82c10-8 20-8 30 0s20 8 36 0"/><path d="M70 90c10-6 20-6 30 0s20 6 34 0"/><path d="M74 74c10-6 18-6 28 0s18 6 28 0"/></g><ellipse cx="100" cy="80" rx="18" ry="9" fill="#e08a2c"/><circle cx="94" cy="78" r="2.6" fill="#f6c36a"/><circle cx="105" cy="82" r="2.4" fill="#f6c36a"/><circle cx="100" cy="74" r="2" fill="#f6c36a"/><g fill="#5f8f4e"><circle cx="84" cy="86" r="2.6"/><circle cx="118" cy="86" r="2.6"/><circle cx="112" cy="74" r="2.2"/></g><path d="M64 62l62-22" stroke="#8a5a36" stroke-width="4" stroke-linecap="round"/><path d="M70 68l62-22" stroke="#a8764a" stroke-width="4" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'd12', name: '桂花酒酿圆子', cat: '甜品', desc: '糯米小圆子浮在甜酒酿里，点几粒枸杞与糖桂花，暖胃收尾。', tags: ['素食', '儿童友好'],
      bg: '#f5ecdf', svg: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="136" rx="58" ry="10" fill="#8a7a5e" opacity=".25"/><path d="M48 78c0-6 4-10 52-10s52 4 52 10v16c0 22-22 38-52 38s-52-16-52-38V78Z" fill="#e9dfcc"/><ellipse cx="100" cy="78" rx="52" ry="18" fill="#f7f0e2"/><ellipse cx="100" cy="78" rx="44" ry="13" fill="#fdf7e8"/><g fill="#fffdf8" stroke="#e3d6bd" stroke-width="1.6"><circle cx="80" cy="78" r="8"/><circle cx="98" cy="72" r="8"/><circle cx="116" cy="78" r="8"/><circle cx="88" cy="86" r="7"/><circle cx="108" cy="86" r="7"/><circle cx="126" cy="88" r="6"/></g><circle cx="98" cy="72" r="2.6" fill="#c24a2c"/><circle cx="116" cy="78" r="2.2" fill="#c24a2c"/><g fill="#e7a33c"><circle cx="72" cy="74" r="2"/><circle cx="104" cy="88" r="2"/><circle cx="130" cy="80" r="1.8"/><circle cx="90" cy="68" r="1.8"/><circle cx="122" cy="92" r="1.6"/></g><path d="M142 70c8-14 4-25-6-27 2 10-2 19-10 24 4 6 10 8 16 3Z" fill="#e9dfcc"/><path d="M132 56c-2 6-5 11-10 15" stroke="#c9b896" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`,
    },
  ];
  const MENU_TABS = ['全部', '凉菜', '热菜', '汤羹', '主食', '甜品'];

  /* ---------- 数据：主厨 ---------- */
  const CHEFS = [
    {
      name: '陈砚秋', cuisine: '淮扬菜 · 本帮菜', years: '18 年', rating: '4.9', sig: '松鼠鳜鱼',
      bio: '前上海老字号本帮菜主厨，刀工细、火候稳，最擅长把浓油赤酱做得干干净净。',
      bg: '#f3e7d1', skin: '#f4d3b6', hair: '#3b2a20', apron: '#2e4f3f', style: 'chef',
      extra: `<path d="M30 34c0-10 8-17 18-17s18 7 18 17Z" fill="#fffaf0"/><rect x="30" y="33" width="36" height="5" rx="2.5" fill="#e5dccb"/>`,
      svg: `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#f3e7d1"/><circle cx="40" cy="36" r="17" fill="#f4d3b6"/><path d="M23 32c1-11 8-17 17-17s16 6 17 17c-5-4-10-6-17-6s-12 2-17 6Z" fill="#3b2a20"/><path d="M29 34h22c4-10 16-12 22-6l-4 8c-4-4-10-3-12 3Z" fill="#fffaf0"/><rect x="27" y="33" width="26" height="5" rx="2.5" fill="#e5dccb"/><circle cx="34" cy="39" r="1.6" fill="#2b211a"/><circle cx="46" cy="39" r="1.6" fill="#2b211a"/><path d="M36 45c3 2 6 2 9 0" stroke="#a35c44" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M16 80c2-14 10-22 24-22s22 8 24 22Z" fill="#2e4f3f"/><path d="M32 58h16l-4 22h-8Z" fill="#fffaf0"/><path d="M34 62h12M34 67h12" stroke="#e5dccb" stroke-width="2"/><path d="M54 64h8M60 64v10" stroke="#c24a2c" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    },
    {
      name: '林晏', cuisine: '川菜 · 湘菜', years: '12 年', rating: '4.8', sig: '口水鸡',
      bio: '成都人，做菜讲究「一菜一格」。辣椒面自己舂，花椒油自己熬，辣得有层次。',
      bg: '#f6e2d8', skin: '#f0c9a6', hair: '#1f1a17', apron: '#c24a2c', style: 'chef',
      svg: `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#f6e2d8"/><circle cx="40" cy="36" r="17" fill="#f0c9a6"/><path d="M23 34c0-12 7-19 17-19s17 7 17 19c-3-5-6-8-9-9-4 3-9 4-14 4-4 0-8 1-11 5Z" fill="#1f1a17"/><path d="M26 26c8-10 20-11 28-3l-2 5c-8-6-16-6-24 3Z" fill="#fffaf0"/><rect x="26" y="26" width="28" height="5" rx="2.5" fill="#e5dccb"/><circle cx="34" cy="39" r="1.6" fill="#2b211a"/><circle cx="46" cy="39" r="1.6" fill="#2b211a"/><path d="M35 45c3 2 7 2 10 0" stroke="#a35c44" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M16 80c2-14 10-22 24-22s22 8 24 22Z" fill="#c24a2c"/><path d="M32 58h16l-4 22h-8Z" fill="#fffaf0"/><path d="M34 62h12M34 67h12" stroke="#e5dccb" stroke-width="2"/></svg>`,
    },
    {
      name: '周既白', cuisine: '粤菜 · 汤羹', years: '15 年', rating: '4.9', sig: '松茸鸡汤',
      bio: '广州师傅，煲汤是一绝。选料舍得下本，火候掐得准，汤清而不寡、浓而不腻。',
      bg: '#e6efe7', skin: '#f1d0b0', hair: '#6b6b66', apron: '#223c30', style: 'chef',
      svg: `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#e6efe7"/><circle cx="40" cy="36" r="17" fill="#f1d0b0"/><path d="M23 34c0-11 7-18 17-18s17 7 17 18c-4-6-9-8-17-8s-13 2-17 8Z" fill="#6b6b66"/><path d="M26 27c8-8 22-8 28 0l-2 5c-8-5-16-5-24 0Z" fill="#fffaf0"/><circle cx="34" cy="39" r="4.4" fill="none" stroke="#8a6a4a" stroke-width="1.5"/><circle cx="46" cy="39" r="4.4" fill="none" stroke="#8a6a4a" stroke-width="1.5"/><path d="M38.4 39h3.2" stroke="#8a6a4a" stroke-width="1.5"/><path d="M36 46c3 1.6 6 1.6 9 0" stroke="#a35c44" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M16 80c2-14 10-22 24-22s22 8 24 22Z" fill="#223c30"/><path d="M32 58h16l-4 22h-8Z" fill="#f8f3ea"/><path d="M34 62h12M34 67h12" stroke="#e5dccb" stroke-width="2"/><path d="M52 68c4-4 8-4 12 0" stroke="#b98a45" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
    },
    {
      name: '苏曼', cuisine: '西餐 · 融合料理', years: '9 年', rating: '4.9', sig: '黑松露和牛粒',
      bio: '蓝带毕业，摆盘审美在线。擅长把西式技法融进中餐食材，派对宴和生日宴最拿手。',
      bg: '#f7ecd8', skin: '#f6d8bd', hair: '#7a4a2a', apron: '#b98a45', style: 'chef',
      svg: `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#f7ecd8"/><path d="M22 38c0-13 8-21 18-21s18 8 18 21c0 12-6 22-18 22s-18-10-18-22Z" fill="#7a4a2a"/><circle cx="40" cy="37" r="15" fill="#f6d8bd"/><path d="M25 33c2-9 8-13 15-13s13 4 15 13c-5-4-10-5-15-5s-10 1-15 5Z" fill="#7a4a2a"/><path d="M28 28c7-7 17-7 24 0l-1 4c-7-4-15-4-22 0Z" fill="#fffaf0"/><circle cx="34" cy="39" r="1.6" fill="#2b211a"/><circle cx="46" cy="39" r="1.6" fill="#2b211a"/><path d="M36 45c3 2 6 2 8 0" stroke="#b85c50" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="27" cy="42" r="1.6" fill="#e7a33c"/><circle cx="53" cy="42" r="1.6" fill="#e7a33c"/><path d="M16 80c2-14 10-22 24-22s22 8 24 22Z" fill="#b98a45"/><path d="M32 58h16l-4 22h-8Z" fill="#fffaf0"/><path d="M34 62h12M34 67h12" stroke="#e5dccb" stroke-width="2"/></svg>`,
    },
  ];

  /* ---------- 数据：预约选项 ---------- */
  const SESSIONS = [
    { id: 'lunch', label: '午宴', time: '11:30' },
    { id: 'dinner1', label: '晚宴', time: '17:30' },
    { id: 'dinner2', label: '晚宴', time: '19:00' },
  ];
  const ADDONS = [
    { id: 'clean', name: '餐后深度清洁', desc: '灶台、油烟机表面一并擦净', price: 88 },
    { id: 'wine', name: '侍酒服务', desc: '醒酒、分杯与餐酒搭配', price: 128 },
    { id: 'kids', name: '儿童餐', desc: '少盐少油，单独分餐摆盘', price: 68 },
    { id: 'birthday', name: '生日布置', desc: '桌花、气球与手写贺卡', price: 168 },
    { id: 'extraDish', name: '加菜一道', desc: '主厨当日现定，菜单任选', price: 98 },
  ];
  const PREFS = ['不吃辣', '无海鲜', '素食', '少油少盐', '儿童友好'];

  /* ---------- 初始状态与持久化 ---------- */
  const DEFAULT_STATE = {
    pkg: 'reunion', guests: 6, date: null, session: 'dinner1',
    addons: [], prefs: [], name: '', phone: '', note: '',
  };

  function isDateSelectable(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    return dateStr >= TODAY && MONTHS.some(({ y, m }) => dateStr === iso(y, m, Number(dateStr.slice(8, 10))) && dateStr.slice(0, 7) === `${y}-${pad(m + 1)}`);
  }
  function loadState() {
    const s = { ...DEFAULT_STATE, addons: [], prefs: [] };
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return s;
      if (PACKAGES.some((p) => p.id === raw.pkg)) s.pkg = raw.pkg;
      if (Number.isFinite(raw.guests)) s.guests = Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, Math.round(raw.guests)));
      if (typeof raw.date === 'string' && isDateSelectable(raw.date)) s.date = raw.date;
      if (SESSIONS.some((x) => x.id === raw.session)) s.session = raw.session;
      if (Array.isArray(raw.addons)) s.addons = raw.addons.filter((id) => ADDONS.some((a) => a.id === id));
      if (Array.isArray(raw.prefs)) s.prefs = raw.prefs.filter((p) => PREFS.includes(p));
      if (typeof raw.name === 'string') s.name = raw.name.slice(0, 20);
      if (typeof raw.phone === 'string') s.phone = raw.phone.replace(/\D/g, '').slice(0, 11);
      if (typeof raw.note === 'string') s.note = raw.note.slice(0, 160);
    } catch { /* 忽略损坏草稿 */ }
    return s;
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* 存储不可用时静默 */ }
  }
  let state = loadState();
  let menuTab = '全部';
  let calMonth = 0;
  let lastReceipt = null;

  /* ---------- 计价 ---------- */
  function calc() {
    const pkg = getPkg(state.pkg);
    const over = Math.max(0, state.guests - pkg.base);
    const overage = over * OVERAGE_PER;
    const chosenAddons = ADDONS.filter((a) => state.addons.includes(a.id));
    const addonSum = chosenAddons.reduce((t, a) => t + a.price, 0);
    const subtotal = pkg.price + overage + addonSum;
    const fee = subtotal >= FEE_THRESHOLD ? 0 : FEE;
    const total = subtotal + fee;
    const dishes = pkg.dishes + (state.addons.includes('extraDish') ? 1 : 0);
    const gap = Math.max(0, FEE_THRESHOLD - subtotal);
    return { pkg, over, overage, chosenAddons, addonSum, subtotal, fee, total, dishes, gap };
  }

  /* ---------- 日期工具 ---------- */
  function dateLabel(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const wd = new Date(y, m - 1, d).getDay();
    return `${y} 年 ${m} 月 ${d} 日 · ${WEEKDAYS[wd]}`;
  }
  function sessionLabel(id) {
    const s = SESSIONS.find((x) => x.id === id) || SESSIONS[1];
    return `${s.label} ${s.time}`;
  }
  function checkPhone(v) { return /^1[3-9]\d{9}$/.test(v); }

  /* ---------- 渲染：套餐卡 ---------- */
  function renderPackages() {
    const grid = $('#packageGrid');
    grid.innerHTML = PACKAGES.map((p) => `
      <article class="pkg-card${p.featured ? ' featured' : ''}">
        ${p.featured ? '<span class="pkg-ribbon">最受欢迎</span>' : ''}
        <div class="pkg-top">
          <span class="pkg-icon" style="background:${p.iconBg};color:${p.iconColor}" aria-hidden="true">${p.icon}</span>
          <div>
            <h3 class="pkg-name">${p.name}</h3>
            <p class="pkg-for">${p.forWho}</p>
          </div>
        </div>
        <div class="pkg-price"><span class="cur">¥</span><span class="num">${p.price.toLocaleString('en-US')}</span><span class="unit">起 / 整场</span></div>
        <ul class="pkg-specs">
          <li><span>基础人数</span><b>${p.base} 人</b></li>
          <li><span>菜品数量</span><b>${p.dishes} 道</b></li>
          <li><span>上门时长</span><b>${p.hours}</b></li>
        </ul>
        <div class="pkg-dishes">${p.reps.map((r) => `<span>${r}</span>`).join('')}</div>
        <button type="button" class="btn btn-outline btn-sm" data-pick-pkg="${p.id}">选这个套餐 →</button>
      </article>
    `).join('');
    $$('[data-pick-pkg]', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pkg = btn.dataset.pickPkg;
        const pkg = getPkg(state.pkg);
        if (state.guests < MIN_GUESTS) state.guests = MIN_GUESTS;
        saveState();
        renderPkgChoose();
        syncAll();
        $('#booking').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        toast(`已选择「${pkg.name}」，接着挑一个日子吧`);
      });
    });
  }

  /* ---------- 渲染：菜单 ---------- */
  function renderMenuTabs() {
    const tabs = $('#menuTabs');
    tabs.innerHTML = MENU_TABS.map((t) => {
      const n = t === '全部' ? DISHES.length : DISHES.filter((d) => d.cat === t).length;
      return `<button type="button" class="menu-tab${menuTab === t ? ' active' : ''}" role="tab" aria-selected="${menuTab === t}" data-menu-tab="${t}">${t}<em>${n}</em></button>`;
    }).join('');
    $$('[data-menu-tab]', tabs).forEach((b) => {
      b.addEventListener('click', () => {
        if (menuTab === b.dataset.menuTab) return;
        menuTab = b.dataset.menuTab;
        renderMenuTabs();
        renderMenu();
      });
    });
  }
  function renderMenu() {
    const list = menuTab === '全部' ? DISHES : DISHES.filter((d) => d.cat === menuTab);
    $('#menuCount').innerHTML = `当前分类：<b>${menuTab}</b> · 共 <b>${list.length}</b> 道菜品${menuTab === '全部' ? '（凉菜 3 · 热菜 5 · 汤羹 2 · 主食 1 · 甜品 1）' : ''}`;
    $('#menuGrid').innerHTML = list.map((d, i) => `
      <article class="dish-card" style="animation-delay:${Math.min(i * 35, 300)}ms">
        <div class="dish-art" style="background:${d.bg}">${d.svg}</div>
        <div class="dish-body">
          <span class="dish-cat">${d.cat}</span>
          <h3 class="dish-name">${d.name}</h3>
          <p class="dish-desc">${d.desc}</p>
          <div class="dish-tags">${d.tags.map((t) => `<span class="${tagClass[t] || ''}">${t}</span>`).join('')}</div>
        </div>
      </article>
    `).join('');
  }

  /* ---------- 渲染：主厨 ---------- */
  function renderChefs() {
    $('#chefGrid').innerHTML = CHEFS.map((c) => `
      <article class="chef-card">
        <div class="chef-top">
          <span class="chef-avatar" aria-hidden="true">${c.svg}</span>
          <span class="chef-rating"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.7 5.7 6.2.8-4.5 4.3 1.1 6.2L12 17.1 6.5 20l1.1-6.2L3.1 9.5l6.2-.8L12 3Z"/></svg>${c.rating}</span>
        </div>
        <h3 class="chef-name">${c.name}</h3>
        <p class="chef-cuisine">${c.cuisine}</p>
        <div class="chef-meta"><span>从业 ${c.years}</span><span>认证主厨</span></div>
        <p class="chef-bio">${c.bio}</p>
        <div class="chef-sig"><i></i><span>招牌菜 <b>${c.sig}</b></span></div>
      </article>
    `).join('');
  }

  /* ---------- 渲染：预约表单 ---------- */
  function renderPkgChoose() {
    const box = $('#pkgChoose');
    box.innerHTML = PACKAGES.map((p) => {
      const sel = state.pkg === p.id;
      return `<button type="button" class="pkg-opt${sel ? ' selected' : ''}" role="radio" aria-checked="${sel}" data-pkg-opt="${p.id}">
        <span class="radio-dot" aria-hidden="true"></span>
        <span class="pkg-opt-text"><strong>${p.name}</strong><small>${p.base} 人基础 · ${p.dishes} 道菜</small></span>
        <span class="pkg-opt-price">¥${p.price.toLocaleString('en-US')}</span>
      </button>`;
    }).join('');
    $$('[data-pkg-opt]', box).forEach((b) => {
      b.addEventListener('click', () => {
        state.pkg = b.dataset.pkgOpt;
        saveState();
        renderPkgChoose();
        syncAll();
      });
    });
  }

  function renderGuests() {
    $('#guestNum').textContent = state.guests;
    $('#guestMinus').disabled = state.guests <= MIN_GUESTS;
    $('#guestPlus').disabled = state.guests >= MAX_GUESTS;
    const pkg = getPkg(state.pkg);
    const over = Math.max(0, state.guests - pkg.base);
    $('#guestHint').innerHTML = over > 0
      ? `已超出基础人数 <b>${over}</b> 位，每位 +¥98（+${money(over * OVERAGE_PER)}）`
      : `2–16 人，超出基础人数每位 +¥98`;
  }

  function renderSessions() {
    const row = $('#sessionRow');
    row.innerHTML = SESSIONS.map((s) => {
      const sel = state.session === s.id;
      return `<button type="button" class="chip${sel ? ' selected' : ''}" role="radio" aria-checked="${sel}" data-session="${s.id}">${s.label}<small>${s.time}</small></button>`;
    }).join('');
    $$('[data-session]', row).forEach((b) => {
      b.addEventListener('click', () => {
        state.session = b.dataset.session;
        saveState();
        renderSessions();
        syncAll();
      });
    });
  }

  function renderAddons() {
    const grid = $('#addonGrid');
    grid.innerHTML = ADDONS.map((a) => {
      const chk = state.addons.includes(a.id);
      return `<label class="addon${chk ? ' checked' : ''}">
        <input type="checkbox" value="${a.id}" ${chk ? 'checked' : ''} data-addon>
        <span class="addon-box" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8.5 3.2 3.2L13 4.8"/></svg></span>
        <span class="addon-text"><strong>${a.name}</strong><small>${a.desc}</small></span>
        <span class="addon-price">+¥${a.price}</span>
      </label>`;
    }).join('');
    $$('[data-addon]', grid).forEach((input) => {
      input.addEventListener('change', () => {
        const id = input.value;
        if (input.checked) {
          if (!state.addons.includes(id)) state.addons.push(id);
        } else {
          state.addons = state.addons.filter((x) => x !== id);
        }
        input.closest('.addon').classList.toggle('checked', input.checked);
        saveState();
        syncAll();
      });
    });
  }

  function renderPrefs() {
    const row = $('#prefRow');
    row.innerHTML = PREFS.map((p) => {
      const sel = state.prefs.includes(p);
      return `<button type="button" class="chip pref${sel ? ' selected' : ''}" aria-pressed="${sel}" data-pref="${p}">${p}</button>`;
    }).join('');
    $$('[data-pref]', row).forEach((b) => {
      b.addEventListener('click', () => {
        const p = b.dataset.pref;
        if (state.prefs.includes(p)) state.prefs = state.prefs.filter((x) => x !== p);
        else state.prefs.push(p);
        saveState();
        renderPrefs();
        syncAll();
      });
    });
  }

  /* ---------- 渲染：日历 ---------- */
  function renderCalendar() {
    const { y, m } = MONTHS[calMonth];
    $('#calTitle').textContent = `${y} 年 ${m + 1} 月`;
    $('#calPrev').disabled = calMonth === 0;
    $('#calNext').disabled = calMonth === MONTHS.length - 1;
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    let html = '';
    for (let i = 0; i < first; i++) html += '<span class="cal-empty" aria-hidden="true"></span>';
    for (let d = 1; d <= days; d++) {
      const key = iso(y, m, d);
      const disabled = key < TODAY;
      const sel = state.date === key;
      const today = key === TODAY;
      html += `<button type="button" class="cal-day${sel ? ' selected' : ''}${today ? ' today' : ''}" data-date="${key}" ${disabled ? 'disabled' : ''} aria-label="${dateLabel(key)}${disabled ? '（不可预约）' : ''}" aria-pressed="${sel}">${d}</button>`;
    }
    const grid = $('#calGrid');
    grid.innerHTML = html;
    $$('[data-date]', grid).forEach((b) => {
      b.addEventListener('click', () => {
        state.date = b.dataset.date;
        hideError('dateError');
        saveState();
        renderCalendar();
        syncAll();
      });
    });
    const selEl = $('#calSelected');
    if (state.date) {
      selEl.textContent = `已选：${dateLabel(state.date)}`;
      selEl.classList.remove('unset');
    } else {
      selEl.textContent = '尚未选择日期（最早可约 12 月 22 日）';
      selEl.classList.add('unset');
    }
  }

  /* ---------- 金额滚动 ---------- */
  let totalRaf = 0;
  let shownTotal = null;
  function animateTotal(target) {
    const el = $('#sumTotal');
    if (shownTotal === null || reduceMotion) {
      shownTotal = target;
      el.textContent = money(target);
      return;
    }
    if (shownTotal === target) { el.textContent = money(target); return; }
    const from = shownTotal;
    const t0 = performance.now();
    const dur = 500;
    cancelAnimationFrame(totalRaf);
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const v = from + (target - from) * e;
      el.textContent = money(v);
      if (p < 1) {
        totalRaf = requestAnimationFrame(tick);
      } else {
        shownTotal = target;
        el.textContent = money(target);
      }
    };
    shownTotal = target;
    totalRaf = requestAnimationFrame(tick);
  }

  /* ---------- 同步费用明细 ---------- */
  function syncAll() {
    const c = calc();
    renderGuests();
    // 套餐
    $('#summaryPkgName').textContent = c.pkg.name;
    $('#summarySub').textContent = `${c.pkg.dishes} 道菜 · 约 ${c.pkg.hours} · 适合 ${c.pkg.base} 人`;
    $('#sumBase').textContent = money(c.pkg.price);
    // 超员
    const overLine = $('#sumOverageLine');
    $('#sumOverageLabel').textContent = `超员加价（超 ${c.over} 位 × ¥98）`;
    $('#sumOverage').textContent = c.overage > 0 ? '+' + money(c.overage) : money(0);
    overLine.classList.toggle('dim', c.over === 0);
    // 加购
    $('#sumAddons').textContent = c.addonSum > 0 ? '+' + money(c.addonSum) : money(0);
    // 上门费
    const feeLine = $('#sumFeeLine');
    $('#sumFee').textContent = c.fee === 0 ? '免收' : money(c.fee);
    feeLine.classList.toggle('free', c.fee === 0);
    const tip = $('#sumFeeHint');
    if (c.fee === 0) {
      tip.textContent = '已满 ¥888，上门费已免收';
      tip.classList.add('ok');
    } else {
      tip.textContent = `再选 ${money(c.gap)} 即可免上门费`;
      tip.classList.remove('ok');
    }
    // 合计
    animateTotal(c.total);
    // meta
    $('#sumDishes').textContent = `${c.dishes} 道`;
    $('#sumDate').textContent = state.date ? dateLabel(state.date) : '未选择';
    $('#sumSession').textContent = sessionLabel(state.session);
    $('#sumGuests').textContent = `${state.guests} 人`;
    $('#sumPrefs').textContent = state.prefs.length ? state.prefs.join('、') : '暂无';
  }

  /* ---------- 错误与校验 ---------- */
  function showError(id, msg) {
    const el = $('#' + id);
    el.textContent = msg;
    el.hidden = false;
  }
  function hideError(id) {
    const el = $('#' + id);
    if (!el) return;
    el.hidden = true;
  }
  function markShake(el) {
    if (!el || reduceMotion) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }
  function validate() {
    let firstInvalid = null;
    // 日期
    if (!state.date) {
      showError('dateError', '请先在上方日历中选择一个用餐日期');
      markShake($('#calendar'));
      firstInvalid = firstInvalid || $('#calGrid .cal-day:not(:disabled)');
    } else {
      hideError('dateError');
    }
    // 姓名
    const nameField = $('#contactName').closest('.text-field');
    if (!state.name.trim()) {
      showError('nameError', '请填写联系人称呼');
      nameField.classList.add('invalid');
      markShake(nameField);
      firstInvalid = firstInvalid || $('#contactName');
    } else {
      hideError('nameError');
      nameField.classList.remove('invalid');
    }
    // 手机号
    const phoneField = $('#contactPhone').closest('.text-field');
    if (!state.phone) {
      showError('phoneError', '请填写手机号码，方便主厨出发前联系');
      phoneField.classList.add('invalid');
      markShake(phoneField);
      firstInvalid = firstInvalid || $('#contactPhone');
    } else if (!checkPhone(state.phone)) {
      showError('phoneError', '请输入 11 位有效手机号（1 开头）');
      phoneField.classList.add('invalid');
      markShake(phoneField);
      firstInvalid = firstInvalid || $('#contactPhone');
    } else {
      hideError('phoneError');
      phoneField.classList.remove('invalid');
    }
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      if (firstInvalid.focus) firstInvalid.focus({ preventScroll: true });
      toast('还有信息没填对，请检查标红的项目');
      return false;
    }
    return true;
  }

  /* ---------- 成功模态框 ---------- */
  function makeBookingNo(dateStr) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let tail = '';
    for (let i = 0; i < 4; i++) tail += chars[Math.floor(Math.random() * chars.length)];
    return `ZB-${dateStr.replace(/-/g, '')}-${tail}`;
  }
  function openSuccess() {
    const c = calc();
    const no = makeBookingNo(state.date);
    const rows = [
      ['预约套餐', `${c.pkg.name}（${c.dishes} 道菜）`],
      ['用餐日期', dateLabel(state.date)],
      ['用餐场次', sessionLabel(state.session)],
      ['用餐人数', `${state.guests} 人${c.over > 0 ? `（超基础 ${c.over} 位）` : ''}`],
      ['饮食偏好', state.prefs.length ? state.prefs.join('、') : '无'],
      ['加购服务', c.chosenAddons.length ? c.chosenAddons.map((a) => a.name).join('、') : '无'],
      ['上门费', c.fee === 0 ? '已满 ¥888 免收' : money(c.fee)],
      ['联系人', `${state.name.trim()} · ${state.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}`],
    ];
    if (state.note.trim()) rows.push(['备注', state.note.trim()]);
    $('#receiptNo').textContent = no;
    $('#receiptList').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapeHtml(v)}</dd></div>`).join('');
    $('#receiptTotal').textContent = money(c.total);
    lastReceipt = { no, rows, total: c.total, raw: Object.assign({}, state, { addons: [...state.addons], prefs: [...state.prefs] }), calced: c };
    const modal = $('#successModal');
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    $('#copyReceipt').textContent = '复制预约信息';
    setTimeout(() => $('#modalClose').focus(), 30);
  }
  function closeModal() {
    $('#successModal').hidden = true;
    document.body.classList.remove('no-scroll');
    $('#submitBtn').focus({ preventScroll: true });
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function receiptText() {
    if (!lastReceipt) return '';
    const lines = ['【灶边 ZAOBIAN · 预约确认】', `预约编号：${lastReceipt.no}`, ...lastReceipt.rows.map(([k, v]) => `${k}：${v}`), `预估合计：${money(lastReceipt.total)}（食材费另计，实报实销）`];
    return lines.join('\n');
  }
  async function copyReceipt() {
    const text = receiptText();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (!ok) throw new Error('copy failed');
      }
      $('#copyReceipt').textContent = '已复制 ✓';
      toast('预约信息已复制到剪贴板');
    } catch {
      toast('复制失败，请手动长按或截图保存预约信息');
    }
  }

  /* ---------- 绑定事件 ---------- */
  function bindEvents() {
    // 导航滚动阴影
    const nav = $('#nav');
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 汉堡菜单
    const burger = $('#hamburger');
    const mm = $('#mobileMenu');
    const closeMenu = () => {
      mm.hidden = true;
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    };
    burger.addEventListener('click', () => {
      const open = mm.hidden;
      mm.hidden = !open;
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    $$('a', mm).forEach((a) => a.addEventListener('click', closeMenu));

    // 人数步进
    $('#guestMinus').addEventListener('click', () => {
      if (state.guests <= MIN_GUESTS) return;
      state.guests--;
      saveState();
      syncAll();
    });
    $('#guestPlus').addEventListener('click', () => {
      if (state.guests >= MAX_GUESTS) {
        toast('单场最多接待 16 位客人，更多请咨询企业团建家宴');
        return;
      }
      state.guests++;
      saveState();
      syncAll();
    });

    // 日历翻月
    $('#calPrev').addEventListener('click', () => {
      if (calMonth > 0) { calMonth--; renderCalendar(); }
    });
    $('#calNext').addEventListener('click', () => {
      if (calMonth < MONTHS.length - 1) { calMonth++; renderCalendar(); }
    });

    // 联系人输入（回填 + 校验联动）
    const nameInput = $('#contactName');
    const phoneInput = $('#contactPhone');
    const noteInput = $('#bookingNote');
    nameInput.value = state.name;
    phoneInput.value = state.phone;
    noteInput.value = state.note;
    nameInput.addEventListener('input', () => {
      state.name = nameInput.value.slice(0, 20);
      saveState();
      if (state.name.trim()) {
        hideError('nameError');
        nameInput.closest('.text-field').classList.remove('invalid');
      }
    });
    phoneInput.addEventListener('input', () => {
      const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
      if (digits !== phoneInput.value) phoneInput.value = digits;
      state.phone = digits;
      saveState();
      if (checkPhone(digits)) {
        hideError('phoneError');
        phoneInput.closest('.text-field').classList.remove('invalid');
      }
    });
    phoneInput.addEventListener('blur', () => {
      if (state.phone && !checkPhone(state.phone)) {
        showError('phoneError', '请输入 11 位有效手机号（1 开头）');
        phoneInput.closest('.text-field').classList.add('invalid');
      }
    });
    noteInput.addEventListener('input', () => {
      state.note = noteInput.value.slice(0, 160);
      saveState();
    });

    // 提交
    $('#submitBtn').addEventListener('click', () => {
      if (!validate()) return;
      openSuccess();
    });

    // 模态框关闭
    $$('[data-close]', $('#successModal')).forEach((el) => el.addEventListener('click', closeModal));
    $('#copyReceipt').addEventListener('click', copyReceipt);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('#successModal').hidden) closeModal();
        else if (!mm.hidden) closeMenu();
      }
    });

    // FAQ 手风琴
    const faqItems = $$('.faq-item');
    faqItems.forEach((item) => {
      const btn = $('.faq-q', item);
      const panel = $('.faq-a', item);
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        faqItems.forEach((other) => {
          other.classList.remove('open');
          $('.faq-q', other).setAttribute('aria-expanded', 'false');
          $('.faq-a', other).style.maxHeight = '0px';
        });
        if (!isOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      });
    });
    window.addEventListener('resize', () => {
      const open = $('.faq-item.open .faq-a');
      if (open) open.style.maxHeight = open.scrollHeight + 'px';
    });
  }

  /* ---------- 滚动显现 ---------- */
  function initReveal() {
    const els = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- 启动 ---------- */
  renderPackages();
  renderMenuTabs();
  renderMenu();
  renderChefs();
  renderPkgChoose();
  renderSessions();
  renderAddons();
  renderPrefs();
  // 若草稿日期在 2027 年 1 月，打开对应月份
  if (state.date) {
    const ym = state.date.slice(0, 7);
    const idx = MONTHS.findIndex(({ y, m }) => ym === `${y}-${pad(m + 1)}`);
    if (idx >= 0) calMonth = idx;
  }
  renderCalendar();
  syncAll();
  bindEvents();
  initReveal();
})();
