/* 知屿学苑 · 在线课程商城 */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STORE_KEY = 'course-market:v1';
  const DISCOUNT_THRESHOLD = 199;
  const DISCOUNT_AMOUNT = 20;
  const MAX_QTY = 20;
  const money = (n) => '¥' + Math.round(n).toLocaleString('en-US');
  const pad = (n) => String(n).padStart(2, '0');

  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const starsHTML = (rating) => {
    const n = Math.max(0, Math.min(5, Math.round(rating)));
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  };

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ---------- 分类 ---------- */
  const CATEGORIES = [
    { id: 'all', name: '全部' },
    { id: 'design', name: '设计' },
    { id: 'programming', name: '编程' },
    { id: 'language', name: '语言' },
    { id: 'career', name: '职场' },
  ];
  const catName = (id) => (CATEGORIES.find((c) => c.id === id) || CATEGORIES[0]).name;

  /* ---------- 课程封面：12 种不同的纯 SVG 图形 ---------- */
  const COVER_ART = {
    ui: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="UI 设计系统封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eceefb"/><stop offset="1" stop-color="#f7ecd4"/></linearGradient><linearGradient id="${u}-card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f6f3ea"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><g stroke="#3d4a8f" stroke-opacity=".08"><path d="M0 60h400M0 120h400M0 180h400M0 240h400M80 0v300M160 0v300M240 0v300M320 0v300"/></g><circle cx="330" cy="62" r="42" fill="#c98a2d" opacity=".16"/><rect x="62" y="58" width="190" height="132" rx="22" fill="url(#${u}-card)" stroke="#d8cfbf"/><rect x="82" y="78" width="92" height="14" rx="7" fill="#3d4a8f"/><rect x="82" y="102" width="142" height="9" rx="4.5" fill="#cfc8ba"/><rect x="82" y="120" width="110" height="9" rx="4.5" fill="#cfc8ba"/><g><rect x="82" y="146" width="42" height="24" rx="12" fill="#eceefb" stroke="#3d4a8f"/><rect x="132" y="146" width="42" height="24" rx="12" fill="#f7ecd4" stroke="#c98a2d"/><rect x="182" y="146" width="42" height="24" rx="12" fill="#e7efe7" stroke="#3e7c4f"/></g><path d="M286 202l34-38 20 20 38-48" fill="none" stroke="#3e7c4f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="330" cy="62" r="18" fill="#c98a2d"/><path d="M324 62h12M330 56v12" stroke="#fffdf8" stroke-width="4" stroke-linecap="round"/><path d="M78 226c30-18 58-18 86 0s56 18 84 0 50-14 72-4" fill="none" stroke="#3d4a8f" stroke-width="6" stroke-linecap="round" opacity=".55"/></svg>`,
    brand: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="品牌视觉封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7ecd4"/><stop offset="1" stop-color="#f3eee4"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><circle cx="200" cy="142" r="96" fill="#eceefb"/><circle cx="200" cy="142" r="72" fill="#fffdf8" stroke="#3d4a8f" stroke-width="4"/><path d="M154 176c22-42 70-42 92 0-20 18-72 18-92 0Z" fill="#c98a2d"/><path d="M168 158c18-24 48-28 66-12" fill="none" stroke="#3e7c4f" stroke-width="8" stroke-linecap="round"/><rect x="76" y="210" width="248" height="34" rx="17" fill="#3d4a8f"/><rect x="96" y="220" width="130" height="10" rx="5" fill="#f7ecd4"/><rect x="278" y="218" width="30" height="18" rx="9" fill="#c98a2d"/><g fill="#fffdf8" stroke="#3d4a8f" stroke-width="3"><rect x="72" y="70" width="52" height="52" rx="10"/><rect x="276" y="70" width="52" height="52" rx="10"/><rect x="72" y="178" width="52" height="52" rx="10"/><rect x="276" y="178" width="52" height="52" rx="10"/></g><path d="M88 92h20M88 104h30M292 92h20M292 104h30M88 200h20M88 212h30M292 200h20M292 212h30" stroke="#c98a2d" stroke-width="5" stroke-linecap="round"/></svg>`,
    js: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="JavaScript 编程封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c3768"/><stop offset="1" stop-color="#3d4a8f"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><rect x="54" y="48" width="292" height="204" rx="22" fill="#fffdf8"/><rect x="54" y="48" width="292" height="42" rx="22" fill="#eceefb"/><circle cx="78" cy="69" r="6" fill="#c94f43"/><circle cx="98" cy="69" r="6" fill="#c98a2d"/><circle cx="118" cy="69" r="6" fill="#3e7c4f"/><g font-family="monospace" font-size="18" fill="#23201c"><text x="80" y="118">const</text><text x="132" y="118" fill="#3d4a8f">course</text><text x="192" y="118">=</text><text x="220" y="118" fill="#3e7c4f">{</text><text x="248" y="118">title:</text><text x="306" y="118" fill="#c98a2d">"知屿"</text><text x="248" y="144">price: 199</text><text x="220" y="170" fill="#3e7c4f">};</text><text x="80" y="210" fill="#8a8278">// learn by building</text></g><path d="M286 220l24-28 16 16 30-38" fill="none" stroke="#3e7c4f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="330" cy="120" r="10" fill="#f7ecd4"/></svg>`,
    python: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Python 数据分析封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7efe7"/><stop offset="1" stop-color="#f7ecd4"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><rect x="58" y="58" width="284" height="184" rx="24" fill="#fffdf8" stroke="#d8cfbf"/><g><rect x="86" y="180" width="30" height="42" rx="8" fill="#3d4a8f"/><rect x="132" y="150" width="30" height="72" rx="8" fill="#3e7c4f"/><rect x="178" y="126" width="30" height="96" rx="8" fill="#c98a2d"/><rect x="224" y="104" width="30" height="118" rx="8" fill="#3d4a8f" opacity=".75"/></g><path d="M80 122c42-34 76-40 116-22s74 18 116-8" fill="none" stroke="#c98a2d" stroke-width="8" stroke-linecap="round"/><g fill="#23201c"><circle cx="92" cy="86" r="8"/><circle cx="132" cy="66" r="8"/><circle cx="178" cy="76" r="8"/><circle cx="226" cy="58" r="8"/><circle cx="286" cy="70" r="8"/></g><path d="M286 210c24-24 48-24 72 0-24 22-48 22-72 0Z" fill="#3e7c4f" opacity=".9"/><path d="M306 210a26 26 0 0 1 34 0" fill="none" stroke="#fffdf8" stroke-width="8" stroke-linecap="round"/></svg>`,
    rust: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rust 系统编程封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a2b24"/><stop offset="1" stop-color="#5a3a24"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><circle cx="200" cy="148" r="82" fill="#f7ecd4"/><circle cx="200" cy="148" r="58" fill="#23201c"/><g fill="#c98a2d"><rect x="188" y="76" width="24" height="34" rx="6"/><rect x="188" y="186" width="24" height="34" rx="6"/><rect x="118" y="136" width="34" height="24" rx="6"/><rect x="248" y="136" width="34" height="24" rx="6"/></g><circle cx="200" cy="148" r="34" fill="#3d4a8f"/><path d="M200 128l18 10v20l-18 10-18-10v-20l18-10Z" fill="#f7ecd4"/><path d="M200 142l10 6v12l-10 6-10-6v-12l10-6Z" fill="#c98a2d"/><g stroke="#f7ecd4" stroke-opacity=".5" stroke-width="3"><path d="M92 82h44M264 82h44M92 214h44M264 214h44"/><circle cx="86" cy="82" r="7" fill="#3e7c4f"/><circle cx="314" cy="82" r="7" fill="#3e7c4f"/><circle cx="86" cy="214" r="7" fill="#3e7c4f"/><circle cx="314" cy="214" r="7" fill="#3e7c4f"/></g></svg>`,
    english: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="商务英语口语封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7ecd4"/><stop offset="1" stop-color="#eceefb"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><g><rect x="62" y="62" width="190" height="88" rx="22" fill="#fffdf8" stroke="#3d4a8f" stroke-width="3"/><path d="M92 150l-8 28 42-28" fill="#fffdf8" stroke="#3d4a8f" stroke-width="3"/><rect x="88" y="86" width="118" height="12" rx="6" fill="#3d4a8f"/><rect x="88" y="106" width="86" height="9" rx="4.5" fill="#cfc8ba"/><rect x="88" y="120" width="104" height="9" rx="4.5" fill="#cfc8ba"/></g><g><rect x="188" y="150" width="168" height="82" rx="22" fill="#3d4a8f"/><path d="M246 232l10-28 44 28" fill="#3d4a8f"/><rect x="214" y="172" width="102" height="11" rx="5.5" fill="#f7ecd4"/><rect x="214" y="190" width="72" height="8" rx="4" fill="#b9c2ec"/><rect x="214" y="204" width="88" height="8" rx="4" fill="#b9c2ec"/></g><g fill="#c98a2d"><circle cx="104" cy="222" r="8"/><circle cx="132" cy="238" r="5"/><circle cx="160" cy="222" r="8"/><circle cx="188" cy="238" r="5"/><circle cx="216" cy="222" r="8"/></g><text x="318" y="90" font-family="serif" font-size="58" font-weight="900" fill="#c98a2d">Aa</text><path d="M78 262c70-22 154-22 244 0" stroke="#3e7c4f" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/></svg>`,
    japanese: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="日语 N3 语法听力封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e2dc"/><stop offset="1" stop-color="#f7ecd4"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><circle cx="200" cy="132" r="78" fill="#c94f43"/><circle cx="200" cy="132" r="58" fill="#fffdf8"/><g stroke="#3d4a8f" stroke-width="5" stroke-linecap="round"><path d="M200 92v80M160 112l80 40M160 152l80-40"/></g><path d="M74 214c34-20 62-20 96 0s62 20 96 0 62-20 96 0" fill="none" stroke="#3d4a8f" stroke-width="8" stroke-linecap="round"/><path d="M74 240c34-20 62-20 96 0s62 20 96 0 62-20 96 0" fill="none" stroke="#c98a2d" stroke-width="8" stroke-linecap="round"/><g fill="#3e7c4f"><circle cx="96" cy="96" r="7"/><circle cx="304" cy="96" r="7"/><circle cx="74" cy="180" r="7"/><circle cx="326" cy="180" r="7"/></g><text x="318" y="76" font-family="serif" font-size="34" font-weight="900" fill="#3d4a8f">N3</text></svg>`,
    voice: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="普通话播音表达封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eceefb"/><stop offset="1" stop-color="#e7efe7"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><rect x="176" y="56" width="48" height="96" rx="24" fill="#3d4a8f"/><path d="M132 104c0-42 30-70 68-70s68 28 68 70" fill="none" stroke="#3d4a8f" stroke-width="10" stroke-linecap="round"/><path d="M112 128c0-56 40-92 88-92s88 36 88 92" fill="none" stroke="#c98a2d" stroke-width="10" stroke-linecap="round" opacity=".75"/><rect x="188" y="152" width="24" height="42" rx="12" fill="#3d4a8f"/><path d="M156 194h88v14c0 24-18 40-44 40s-44-16-44-40v-14Z" fill="#23201c"/><g fill="#3e7c4f"><rect x="86" y="226" width="12" height="34" rx="6"/><rect x="110" y="212" width="12" height="48" rx="6"/><rect x="134" y="196" width="12" height="64" rx="6"/><rect x="158" y="184" width="12" height="76" rx="6"/><rect x="182" y="206" width="12" height="54" rx="6"/><rect x="206" y="192" width="12" height="68" rx="6"/><rect x="230" y="214" width="12" height="46" rx="6"/><rect x="254" y="226" width="12" height="34" rx="6"/><rect x="278" y="218" width="12" height="42" rx="6"/><rect x="302" y="230" width="12" height="30" rx="6"/></g></svg>`,
    product: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="产品经理实战封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7ecd4"/><stop offset="1" stop-color="#eceefb"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><g><rect x="58" y="70" width="86" height="164" rx="18" fill="#fffdf8" stroke="#d8cfbf"/><rect x="160" y="70" width="86" height="164" rx="18" fill="#fffdf8" stroke="#d8cfbf"/><rect x="262" y="70" width="86" height="164" rx="18" fill="#fffdf8" stroke="#d8cfbf"/><rect x="72" y="88" width="58" height="10" rx="5" fill="#3d4a8f"/><rect x="174" y="104" width="58" height="10" rx="5" fill="#c98a2d"/><rect x="276" y="88" width="58" height="10" rx="5" fill="#3e7c4f"/></g><g fill="#f7ecd4" stroke="#3d4a8f" stroke-width="2"><rect x="74" y="116" width="54" height="34" rx="9"/><rect x="176" y="132" width="54" height="34" rx="9"/><rect x="278" y="116" width="54" height="34" rx="9"/></g><circle cx="200" cy="206" r="48" fill="none" stroke="#c98a2d" stroke-width="10"/><circle cx="200" cy="206" r="28" fill="none" stroke="#3d4a8f" stroke-width="8"/><circle cx="200" cy="206" r="10" fill="#3e7c4f"/><path d="M200 158v-24M248 206h24M152 206h-24" stroke="#3d4a8f" stroke-width="7" stroke-linecap="round"/></svg>`,
    data: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="数据分析师转行封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7efe7"/><stop offset="1" stop-color="#eceefb"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><rect x="56" y="60" width="288" height="180" rx="24" fill="#fffdf8" stroke="#d8cfbf"/><rect x="78" y="84" width="120" height="12" rx="6" fill="#3d4a8f"/><rect x="226" y="80" width="84" height="20" rx="10" fill="#f7ecd4" stroke="#c98a2d"/><g><rect x="82" y="170" width="28" height="42" rx="8" fill="#3d4a8f"/><rect x="124" y="146" width="28" height="66" rx="8" fill="#3e7c4f"/><rect x="166" y="126" width="28" height="86" rx="8" fill="#c98a2d"/><rect x="208" y="106" width="28" height="106" rx="8" fill="#3d4a8f" opacity=".75"/><rect x="250" y="136" width="28" height="76" rx="8" fill="#8a8278" opacity=".7"/></g><path d="M78 118c50-42 92-46 142-22s82 24 116-10" fill="none" stroke="#c94f43" stroke-width="7" stroke-linecap="round" stroke-dasharray="10 10"/><g fill="#23201c"><circle cx="88" cy="84" r="6"/><circle cx="136" cy="70" r="6"/><circle cx="188" cy="76" r="6"/><circle cx="244" cy="60" r="6"/></g><text x="300" y="220" font-family="serif" font-size="26" font-weight="900" fill="#3e7c4f">+38%</text></svg>`,
    freelance: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="自由职业接单定价封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eceefb"/><stop offset="1" stop-color="#f3e2dc"/></linearGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><circle cx="314" cy="86" r="54" fill="#f7ecd4" stroke="#c98a2d" stroke-width="6"/><text x="314" y="102" text-anchor="middle" font-family="serif" font-size="34" font-weight="900" fill="#a96f1f">¥</text><rect x="70" y="126" width="180" height="104" rx="22" fill="#fffdf8" stroke="#d8cfbf"/><rect x="94" y="150" width="92" height="12" rx="6" fill="#3d4a8f"/><rect x="94" y="172" width="126" height="8" rx="4" fill="#cfc8ba"/><rect x="94" y="188" width="104" height="8" rx="4" fill="#cfc8ba"/><rect x="94" y="206" width="72" height="14" rx="7" fill="#f7ecd4" stroke="#c98a2d"/><path d="M268 208l32-40 20 18 38-54" fill="none" stroke="#3e7c4f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><g fill="#3d4a8f"><circle cx="86" cy="78" r="7"/><circle cx="116" cy="58" r="7"/><circle cx="146" cy="78" r="7"/></g></svg>`,
    ai: (u) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AI 提示词内容运营封面"><defs><linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#23201c"/><stop offset="1" stop-color="#3d4a8f"/></linearGradient><radialGradient id="${u}-orb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f7ecd4"/><stop offset="1" stop-color="#c98a2d" stop-opacity="0"/></radialGradient></defs><rect width="400" height="300" fill="url(#${u}-bg)"/><circle cx="200" cy="146" r="96" fill="url(#${u}-orb)"/><g stroke="#f7ecd4" stroke-opacity=".35" stroke-width="2"><path d="M96 92l52 32M304 92l-52 32M96 208l52-32M304 208l-52-32M200 54v58M200 246v-58"/></g><g fill="#f7ecd4"><circle cx="200" cy="146" r="18" fill="#c98a2d"/><circle cx="96" cy="92" r="10"/><circle cx="304" cy="92" r="10"/><circle cx="96" cy="208" r="10"/><circle cx="304" cy="208" r="10"/><circle cx="148" cy="84" r="8"/><circle cx="252" cy="84" r="8"/><circle cx="148" cy="216" r="8"/><circle cx="252" cy="216" r="8"/></g><path d="M200 122l12 24 26 4-19 18 5 26-24-13-24 13 5-26-19-18 26-4 12-24Z" fill="#fffdf8"/><text x="200" y="152" text-anchor="middle" font-family="serif" font-size="18" font-weight="900" fill="#23201c">AI</text></svg>`,
  };
  const coverSVG = (c, uid) => COVER_ART[c.art](uid);

  /* ---------- 课程数据 ---------- */
  const COURSES = [
    {
      id: 'ui-system', cat: 'design', title: 'UI 设计系统实战营', price: 399, oldPrice: 699, sales: 12680, rating: 4.9, lessons: 36, hours: '18 小时', level: '进阶实战', lecturer: '林一舟', published: '2026-11-20', hot: true, art: 'ui',
      tags: ['实战', 'Figma', '作品集'],
      desc: '从 token、组件库到页面模板，带你搭建一套能落地的设计系统。课程以三个真实后台改版项目为主线，重点训练你把风格稿推进成可交付规范的能力。',
      chapters: ['导学：设计系统解决什么问题', '第 1 章 设计 token 与基础规范', '第 2 章 组件库拆解与命名', '第 3 章 页面模板与响应式', '第 4 章 设计评审与交付清单'],
    },
    {
      id: 'brand-visual', cat: 'design', title: '品牌视觉与包装设计入门到商用', price: 459, oldPrice: 799, sales: 9320, rating: 4.8, lessons: 32, hours: '16 小时', level: '零基础可入门', lecturer: '顾南声', published: '2026-10-12', hot: false, art: 'brand',
      tags: ['品牌', 'AI辅助', '印刷'],
      desc: '用一套方法完成 logo、主视觉、包装与延展应用。课程强调商业场景下的可读性、印刷工艺与版本管理，适合想接品牌设计单的创作者。',
      chapters: ['导学：品牌不是画得好看就够了', '第 1 章 品牌定位与视觉关键词', '第 2 章 Logo 与标准字系统', '第 3 章 包装结构与印刷文件', '第 4 章 商用提案与报价思路'],
    },
    {
      id: 'js-fullstack', cat: 'programming', title: 'JavaScript 全栈开发实战', price: 599, oldPrice: 999, sales: 18940, rating: 4.9, lessons: 48, hours: '32 小时', level: '进阶实战', lecturer: '陈屿', published: '2026-11-28', hot: true, art: 'js',
      tags: ['前端', 'Node.js', '项目'],
      desc: '以一个可上线的课程商城为主线，串联前端交互、接口设计、数据库与部署。每周一个里程碑，期末提交可运行的作品集项目。',
      chapters: ['导学：全栈项目怎么拆任务', '第 1 章 接口与数据建模', '第 2 章 前端状态与渲染', '第 3 章 购物车与结算流程', '第 4 章 测试、部署与上线'],
    },
    {
      id: 'python-data', cat: 'programming', title: 'Python 数据分析与办公自动化', price: 529, oldPrice: 889, sales: 15470, rating: 4.8, lessons: 40, hours: '26 小时', level: '零基础可入门', lecturer: '苏晚', published: '2026-09-30', hot: false, art: 'python',
      tags: ['Python', '表格', '脚本'],
      desc: '用 pandas、openpyxl 与常见办公场景讲清楚数据清洗、透视分析与报表自动化。课后素材都是真实脱敏表格，练完就能带回工位。',
      chapters: ['导学：数据分析的最小闭环', '第 1 章 读取与清洗常见脏数据', '第 2 章 分组统计与透视表', '第 3 章 自动生成周报', '第 4 章 可视化与汇报口径'],
    },
    {
      id: 'rust-systems', cat: 'programming', title: 'Rust 系统编程入门：从内存安全到性能优化', price: 459, oldPrice: 799, sales: 8420, rating: 4.7, lessons: 30, hours: '20 小时', level: '进阶实战', lecturer: '沈确', published: '2026-08-18', hot: false, art: 'rust',
      tags: ['Rust', '性能', '底层'],
      desc: '不背八股，直接读写文件、解析协议、处理并发。课程用三个小型命令行工具带你理解所有权、生命周期与错误处理的真实用途。',
      chapters: ['导学：为什么系统工具需要 Rust', '第 1 章 所有权与借用实战', '第 2 章 文件与命令行解析', '第 3 章 并发与异步入门', '第 4 章 性能分析与优化'],
    },
    {
      id: 'business-english', cat: 'language', title: '商务英语口语速成：开会、谈判与汇报', price: 369, oldPrice: 629, sales: 11230, rating: 4.8, lessons: 30, hours: '15 小时', level: '零基础可入门', lecturer: '王芊', published: '2026-11-05', hot: true, art: 'english',
      tags: ['口语', '面试', '打卡'],
      desc: '围绕 30 个高频职场场景训练表达：发言、追问、异议、总结与收尾。每天一段 shadowing，配套 AI 口语点评与场景模板。',
      chapters: ['导学：职场口语不是背单词', '第 1 章 开场、寒暄与破冰', '第 2 章 会议发言与追问', '第 3 章 谈判让步与异议处理', '第 4 章 汇报结论与下一步'],
    },
    {
      id: 'japanese-n3', cat: 'language', title: '日语 N3 语法与听力突破', price: 429, oldPrice: 729, sales: 7680, rating: 4.7, lessons: 36, hours: '18 小时', level: '中级进阶', lecturer: '林小满', published: '2026-07-22', hot: false, art: 'japanese',
      tags: ['日语', 'N3', '考级'],
      desc: '按 JLPT N3 真题题型重组语法与听力训练，重点攻克「読解」「聴解」两大失分区。每节课含精听、跟读与错题归因。',
      chapters: ['导学：N3 复习路线图', '第 1 章 て形与可能形复习', '第 2 章 逻辑连接与敬语变体', '第 3 章 听力场景题技巧', '第 4 章 模拟测试与错题复盘'],
    },
    {
      id: 'mandarin-voice', cat: 'language', title: '普通话与播音表达训练营', price: 329, oldPrice: 559, sales: 6890, rating: 4.6, lessons: 24, hours: '12 小时', level: '零基础可入门', lecturer: '江黎', published: '2026-10-03', hot: false, art: 'voice',
      tags: ['表达', '播音', '普通话'],
      desc: '从气息、咬字到情绪节奏，训练你在会议、直播与面试中让表达更稳。每节课都有录音对比与教师批改点。',
      chapters: ['导学：表达清晰先于辞藻华丽', '第 1 章 气息与基础咬字', '第 2 章 句群停顿与重音', '第 3 章 新闻播报与访谈语气', '第 4 章 即兴表达与应急救场'],
    },
    {
      id: 'product-zero', cat: 'career', title: '产品经理从 0 到 1 实战课', price: 649, oldPrice: 1099, sales: 14320, rating: 4.9, lessons: 42, hours: '24 小时', level: '进阶实战', lecturer: '韩叙', published: '2026-11-15', hot: true, art: 'product',
      tags: ['产品', '需求', '复盘'],
      desc: '用一个完整的产品课题走完用户访谈、需求拆解、原型验证、指标复盘与汇报。课程强调“可被质疑的判断”，而不是模板套话。',
      chapters: ['导学：产品经理的最小能力模型', '第 1 章 访谈提纲与证据分级', '第 2 章 需求树与边界条件', '第 3 章 原型、数据与实验设计', '第 4 章 路演汇报与复盘'],
    },
    {
      id: 'data-analyst', cat: 'career', title: '数据分析师转行路径：SQL、表格与业务复盘', price: 589, oldPrice: 989, sales: 10560, rating: 4.8, lessons: 38, hours: '22 小时', level: '零基础可入门', lecturer: '何田', published: '2026-09-08', hot: false, art: 'data',
      tags: ['转行', 'SQL', '简历'],
      desc: '面向非技术背景转行者，把 SQL、Excel/Sheets 与业务口径串成可展示作品。课后附模拟面试题与作品集模板。',
      chapters: ['导学：转行作品集比证书更重要', '第 1 章 SQL 查询与表连接', '第 2 章 指标口径与异动分析', '第 3 章 看板与周报复盘', '第 4 章 简历、作品集与面试'],
    },
    {
      id: 'freelance-pricing', cat: 'career', title: '自由职业接单与定价实战', price: 499, oldPrice: 849, sales: 9140, rating: 4.7, lessons: 28, hours: '16 小时', level: '进阶实战', lecturer: '米夏', published: '2026-10-25', hot: false, art: 'freelance',
      tags: ['自由职业', '报价', '客户'],
      desc: '从作品包装、客户筛选到报价单、合同边界与尾款管理，帮你把技能变成可重复的接单系统。案例覆盖设计、编程与内容服务。',
      chapters: ['导学：自由职业先要会说不', '第 1 章 作品集与服务边界', '第 2 章 报价单与里程碑付款', '第 3 章 需求变更与合同保护', '第 4 章 客户复购与转介绍'],
    },
    {
      id: 'ai-content-ops', cat: 'career', title: 'AI 提示词与内容运营复盘课', price: 449, oldPrice: 799, sales: 13580, rating: 4.8, lessons: 32, hours: '18 小时', level: '零基础可入门', lecturer: '唐知远', published: '2026-12-02', hot: true, art: 'ai',
      tags: ['AI', '运营', '复盘'],
      desc: '把 AI 当生产工具而不是玄学：提示词模板、事实核查、内容分发与数据复盘一起练。每节课都有可复用的 SOP 与评测清单。',
      chapters: ['导学：AI 内容要过事实与品牌两道关', '第 1 章 提示词结构与版本管理', '第 2 章 选题、脚本与初稿流水线', '第 3 章 事实核查与品牌语气', '第 4 章 发布、复盘与迭代'],
    },
  ];
  const getCourse = (id) => COURSES.find((c) => c.id === id);

  /* ---------- 状态与持久化 ---------- */
  const DEFAULT_STATE = {
    cart: {},
    category: 'all',
    query: '',
    sort: 'hot',
    checkout: { name: '', phone: '', email: '', note: '' },
    orders: [],
  };
  function loadState() {
    const s = JSON.parse(JSON.stringify(DEFAULT_STATE));
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return s;
      if (raw.cart && typeof raw.cart === 'object') {
        Object.entries(raw.cart).forEach(([id, qty]) => {
          const n = Math.round(Number(qty));
          if (getCourse(id) && Number.isFinite(n)) s.cart[id] = Math.min(MAX_QTY, Math.max(1, n));
        });
      }
      if (CATEGORIES.some((c) => c.id === raw.category)) s.category = raw.category;
      if (typeof raw.query === 'string') s.query = raw.query.slice(0, 80);
      if (['hot', 'new', 'price-asc', 'price-desc'].includes(raw.sort)) s.sort = raw.sort;
      if (raw.checkout && typeof raw.checkout === 'object') {
        s.checkout.name = String(raw.checkout.name || '').slice(0, 20);
        s.checkout.phone = String(raw.checkout.phone || '').replace(/\D/g, '').slice(0, 11);
        s.checkout.email = String(raw.checkout.email || '').slice(0, 60);
        s.checkout.note = String(raw.checkout.note || '').slice(0, 160);
      }
      if (Array.isArray(raw.orders)) {
        s.orders = raw.orders.filter((o) => o && typeof o.no === 'string').slice(0, 10);
      }
    } catch { /* 损坏草稿静默回退 */ }
    return s;
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* 存储不可用时静默 */ }
  }
  let state = loadState();
  let lastFocus = null;
  let lastOrder = null;

  /* ---------- 购物车计算 ---------- */
  function cartEntries() {
    return COURSES.map((c) => ({ course: c, qty: state.cart[c.id] || 0 })).filter((x) => x.qty > 0);
  }
  const cartCount = () => cartEntries().reduce((n, x) => n + x.qty, 0);
  const cartSubtotal = () => cartEntries().reduce((n, x) => n + x.course.price * x.qty, 0);
  const discountOf = (subtotal) => (subtotal >= DISCOUNT_THRESHOLD ? DISCOUNT_AMOUNT : 0);
  const cartTotal = () => {
    const sub = cartSubtotal();
    return sub - discountOf(sub);
  };

  /* ---------- 筛选与排序 ---------- */
  function courseMatches(c) {
    const q = state.query.trim().toLowerCase();
    if (state.category !== 'all' && c.cat !== state.category) return false;
    if (!q) return true;
    const hay = [c.title, c.lecturer, c.desc, catName(c.cat), ...c.tags].join(' ').toLowerCase();
    return hay.includes(q);
  }
  function currentCourses() {
    const list = COURSES.filter(courseMatches);
    const sorted = [...list];
    if (state.sort === 'new') sorted.sort((a, b) => b.published.localeCompare(a.published));
    else if (state.sort === 'price-asc') sorted.sort((a, b) => a.price - b.price || b.sales - a.sales);
    else if (state.sort === 'price-desc') sorted.sort((a, b) => b.price - a.price || b.sales - a.sales);
    else sorted.sort((a, b) => b.sales - a.sales || b.rating - a.rating);
    return sorted;
  }

  /* ---------- 渲染：分类 tabs ---------- */
  function renderTabs() {
    const box = $('#courseTabs');
    box.innerHTML = CATEGORIES.map((cat) => {
      const count = cat.id === 'all' ? COURSES.length : COURSES.filter((c) => c.cat === cat.id).length;
      const active = state.category === cat.id;
      return `<button type="button" class="course-tab${active ? ' active' : ''}" role="tab" aria-selected="${active}" data-cat="${cat.id}">${cat.name}<em>${count}</em></button>`;
    }).join('');
    $$('[data-cat]', box).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.category === btn.dataset.cat) return;
        state.category = btn.dataset.cat;
        saveState();
        renderTabs();
        renderGrid();
        $('#courses').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  /* ---------- 渲染：课程网格 ---------- */
  function metaIcon(path) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }
  const ICONS = {
    star: metaIcon('<path d="m12 3 2.7 5.7 6.2.8-4.5 4.3 1.1 6.2L12 17.1 6.5 20l1.1-6.2L3.1 9.5l6.2-.8L12 3Z"/>'),
    users: metaIcon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
    clock: metaIcon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  };
  const tagClass = { '新课': 't-new', '热门': 't-hot', '职场实战': 't-career' };
  function renderGrid() {
    const list = currentCourses();
    $('#resultCount').innerHTML = `当前分类：<b>${catName(state.category)}</b> · 共 <b>${list.length}</b> 门课程${state.query.trim() ? ` · 关键词「${escapeHtml(state.query.trim())}」` : ''}`;
    $('#emptyState').hidden = list.length > 0;
    $('#courseGrid').innerHTML = list.map((c, i) => `
      <article class="course-card" style="animation-delay:${Math.min(i * 35, 280)}ms">
        <div class="course-art">${coverSVG(c, 'card-' + c.id)}<span class="course-cat">${catName(c.cat)}</span>${c.hot ? '<span class="course-hot">热销</span>' : ''}</div>
        <div class="course-body">
          <h3 class="course-title">${escapeHtml(c.title)}</h3>
          <p class="course-lecturer">${escapeHtml(c.lecturer)} 讲师</p>
          <div class="course-meta">
            <span title="评分">${ICONS.star}${c.rating.toFixed(1)}</span>
            <span title="已售">${ICONS.users}${c.sales.toLocaleString('en-US')} 人已购</span>
            <span title="课时">${ICONS.clock}${c.lessons} 节 · ${c.hours}</span>
          </div>
          <div class="course-tags">${c.tags.map((t) => `<span class="${tagClass[t] || ''}">${escapeHtml(t)}</span>`).join('')}</div>
          <div class="course-price-row">
            <div class="course-price"><span class="cur">¥</span><span class="num">${c.price}</span><span class="old">¥${c.oldPrice}</span></div>
            <div class="course-actions">
              <button type="button" class="btn btn-detail" data-detail="${c.id}" aria-label="查看${escapeHtml(c.title)}详情">详情</button>
              <button type="button" class="btn btn-buy" data-buy="${c.id}" aria-label="将${escapeHtml(c.title)}加入购物车">加入购物车</button>
            </div>
          </div>
        </div>
      </article>
    `).join('');
  }

  /* ---------- 渲染：购物车 ---------- */
  function renderCart() {
    const entries = cartEntries();
    const count = cartCount();
    const sub = cartSubtotal();
    const disc = discountOf(sub);
    const total = sub - disc;
    const badge = $('#cartBadge');
    badge.hidden = count === 0;
    badge.textContent = count > 99 ? '99+' : count;
    $('#drawerCount').textContent = `${entries.length} 门课程 · 共 ${count} 份`;
    const items = $('#cartItems');
    if (!entries.length) {
      items.innerHTML = `<div class="cart-empty"><svg viewBox="0 0 80 80" width="64" height="64" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="#eceefb"/><path d="M28 42h24M40 30v24" stroke="#3d4a8f" stroke-width="5" stroke-linecap="round"/></svg>购物车还是空的<br><small>去挑几门喜欢的课吧</small></div>`;
    } else {
      items.innerHTML = entries.map(({ course, qty }) => `
        <div class="cart-line">
          <div class="cart-thumb">${coverSVG(course, 'thumb-' + course.id)}</div>
          <div class="cart-line-info">
            <strong>${escapeHtml(course.title)}</strong>
            <small>${escapeHtml(course.lecturer)} · ¥${course.price} / 份</small>
            <span class="qty-control">
              <button type="button" data-act="minus" data-id="${course.id}" aria-label="减少${escapeHtml(course.title)}数量" ${qty <= 1 ? 'disabled' : ''}>−</button>
              <output aria-live="polite">${qty}</output>
              <button type="button" data-act="plus" data-id="${course.id}" aria-label="增加${escapeHtml(course.title)}数量" ${qty >= MAX_QTY ? 'disabled' : ''}>＋</button>
            </span>
          </div>
          <div class="cart-line-side">
            <span class="cart-line-price">${money(course.price * qty)}</span>
            <button type="button" class="remove-btn" data-act="remove" data-id="${course.id}" aria-label="移除${escapeHtml(course.title)}">移除</button>
          </div>
        </div>
      `).join('');
    }
    $('#cartSubtotal').textContent = money(sub);
    $('#cartDiscount').textContent = '-' + money(disc);
    $('#cartTotal').textContent = money(total);
    const tip = $('#cartTip');
    const foot = $('.cart-foot');
    foot.style.display = entries.length ? '' : 'none';
    if (!entries.length) {
      tip.textContent = '满 ¥199 减 ¥20';
      tip.classList.remove('ok');
    } else if (disc > 0) {
      tip.textContent = '已享满 ¥199 减 ¥20';
      tip.classList.add('ok');
    } else {
      tip.textContent = `再购 ${money(DISCOUNT_THRESHOLD - sub)} 可减 ¥${DISCOUNT_AMOUNT}`;
      tip.classList.remove('ok');
    }
    $('#checkoutBtn').disabled = !entries.length;
  }

  function addToCart(id, qty = 1, silent = false) {
    const c = getCourse(id);
    if (!c) return false;
    const cur = state.cart[id] || 0;
    const next = cur + qty;
    if (next > MAX_QTY) {
      if (!silent) toast(`「${c.title}」单门课程最多加入 ${MAX_QTY} 份`);
      return false;
    }
    state.cart[id] = next;
    saveState();
    renderCart();
    if (!silent) toast(`已加入购物车：${c.title}`);
    return true;
  }

  /* ---------- 弹层与焦点管理 ---------- */
  function anyDialogOpen() {
    return !$('#courseModal').hidden || !$('#checkoutModal').hidden || $('#cartDrawer').classList.contains('open');
  }
  function openCourseModal(c) {
    lastFocus = document.activeElement;
    const body = $('#courseModalBody');
    body.innerHTML = `
      <div class="course-detail">
        <div class="course-detail-cover">${coverSVG(c, 'modal-' + c.id)}</div>
        <div class="course-detail-body">
          <span class="detail-cat"><i></i>${catName(c.cat)}课程</span>
          <h3 id="courseModalTitle">${escapeHtml(c.title)}</h3>
          <p class="detail-lecturer">讲师：${escapeHtml(c.lecturer)} · 最近更新 ${escapeHtml(c.published)}</p>
          <div class="detail-rating"><span class="stars" aria-label="评分 ${c.rating} 分">${starsHTML(c.rating)}</span><strong>${c.rating.toFixed(1)}</strong><small>· ${c.sales.toLocaleString('en-US')} 人已购</small></div>
          <p class="detail-desc">${escapeHtml(c.desc)}</p>
          <div class="detail-meta">
            <div><span>课时</span><b>${c.lessons} 节</b></div>
            <div><span>总时长</span><b>${c.hours}</b></div>
            <div><span>难度</span><b>${escapeHtml(c.level)}</b></div>
            <div><span>讲师</span><b>${escapeHtml(c.lecturer)}</b></div>
          </div>
          <div class="detail-tags">${c.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join('')}</div>
          <div class="chapter-box">
            <h4>章节大纲</h4>
            <ol class="chapter-list">${c.chapters.map((ch, i) => `<li><b>${pad(i + 1)}</b><span>${escapeHtml(ch)}</span></li>`).join('')}</ol>
          </div>
          <div class="detail-buy">
            <div class="detail-price"><span class="cur">¥</span><span class="num">${c.price}</span><span class="old">¥${c.oldPrice}</span></div>
            <div class="detail-actions">
              <button type="button" class="btn btn-outline" id="modalAddBtn">加入购物车</button>
              <button type="button" class="btn btn-primary" id="modalBuyBtn">立即购买</button>
            </div>
          </div>
        </div>
      </div>`;
    $('#courseModal').hidden = false;
    document.body.classList.add('no-scroll');
    $('#courseModalClose').focus();
    $('#modalAddBtn').addEventListener('click', () => {
      if (addToCart(c.id, 1, true)) {
        toast(`已加入购物车：${c.title}`);
        $('#modalAddBtn').textContent = '已加入 ✓';
      }
    });
    $('#modalBuyBtn').addEventListener('click', () => {
      addToCart(c.id, 1, true);
      closeCourseModal(false);
      openCheckout();
    });
  }
  function closeCourseModal(restore = true) {
    $('#courseModal').hidden = true;
    if (!anyDialogOpen()) document.body.classList.remove('no-scroll');
    if (restore && lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }

  function openCart(restoreFocus = true) {
    lastFocus = document.activeElement;
    renderCart();
    $('#cartMask').hidden = false;
    $('#cartDrawer').classList.add('open');
    $('#cartDrawer').setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    $('#cartClose').focus();
  }
  function closeCart(restoreFocus = true) {
    $('#cartMask').hidden = true;
    $('#cartDrawer').classList.remove('open');
    $('#cartDrawer').setAttribute('aria-hidden', 'true');
    if (!anyDialogOpen()) document.body.classList.remove('no-scroll');
    if (restoreFocus && lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }

  function currentDialog() {
    if (!$('#checkoutModal').hidden) return $('.modal-card', $('#checkoutModal'));
    if (!$('#courseModal').hidden) return $('.modal-card', $('#courseModal'));
    if ($('#cartDrawer').classList.contains('open')) return $('#cartDrawer');
    return null;
  }
  function trapTab(e) {
    if (e.key !== 'Tab') return;
    const dialog = currentDialog();
    if (!dialog) return;
    const focusables = $$('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])', dialog).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ---------- 结算 ---------- */
  function renderCheckoutSummary() {
    const entries = cartEntries();
    const sub = cartSubtotal();
    const disc = discountOf(sub);
    const total = sub - disc;
    $('#checkoutSummary').innerHTML = `
      <div class="co-line"><span>课程数量</span><strong>${entries.length} 门 / ${cartCount()} 份</strong></div>
      <div class="co-line"><span>商品小计</span><strong>${money(sub)}</strong></div>
      <div class="co-line"><span>满 ¥199 减 ¥20</span><strong>-${money(disc)}</strong></div>
      <div class="co-total"><span>应付合计</span><strong>${money(total)}</strong></div>`;
  }
  function openCheckout() {
    if (!cartEntries().length) {
      toast('购物车还是空的，先挑几门课吧');
      return;
    }
    renderCheckoutSummary();
    lastFocus = $('#cartBtn');
    $('#checkoutForm').hidden = false;
    $('#orderSuccess').hidden = true;
    $('#buyerName').value = state.checkout.name;
    $('#buyerPhone').value = state.checkout.phone;
    $('#buyerEmail').value = state.checkout.email;
    $('#orderNote').value = state.checkout.note;
    ['nameError', 'phoneError', 'emailError'].forEach((id) => { $('#' + id).hidden = true; });
    $$('.text-field', $('#checkoutForm')).forEach((f) => f.classList.remove('invalid'));
    $('#checkoutModal').hidden = false;
    document.body.classList.add('no-scroll');
    setTimeout(() => $('#buyerName').focus(), 30);
  }
  function closeCheckout(restore = true) {
    $('#checkoutModal').hidden = true;
    if (!anyDialogOpen()) document.body.classList.remove('no-scroll');
    if (restore && lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
    else if (!restore) $('#cartBtn').focus({ preventScroll: true });
  }
  function makeOrderNo() {
    const d = new Date();
    const date = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let tail = '';
    for (let i = 0; i < 4; i++) tail += chars[Math.floor(Math.random() * chars.length)];
    return `KM-${date}-${tail}`;
  }
  function maskPhone(v) {
    return v.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  }
  function showFieldError(id, msg, field) {
    const el = $('#' + id);
    el.textContent = msg;
    el.hidden = false;
    field.classList.add('invalid');
    markShake(field);
  }
  function hideFieldError(id, field) {
    $('#' + id).hidden = true;
    field.classList.remove('invalid');
  }
  function markShake(el) {
    if (!el || reduceMotion) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }
  function validateCheckout() {
    let first = null;
    const name = $('#buyerName').value.trim();
    const phone = $('#buyerPhone').value.trim();
    const email = $('#buyerEmail').value.trim();
    const nameField = $('#buyerName').closest('.text-field');
    const phoneField = $('#buyerPhone').closest('.text-field');
    const emailField = $('#buyerEmail').closest('.text-field');
    if (!name) {
      showFieldError('nameError', '请填写姓名', nameField);
      first = first || $('#buyerName');
    } else hideFieldError('nameError', nameField);
    if (!phone) {
      showFieldError('phoneError', '请填写手机号', phoneField);
      first = first || $('#buyerPhone');
    } else if (!/^1[3-9]\d{9}$/.test(phone)) {
      showFieldError('phoneError', '请输入 11 位有效手机号（1 开头）', phoneField);
      first = first || $('#buyerPhone');
    } else hideFieldError('phoneError', phoneField);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFieldError('emailError', '邮箱格式不正确', emailField);
      first = first || $('#buyerEmail');
    } else hideFieldError('emailError', emailField);
    if (first) {
      first.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      first.focus({ preventScroll: true });
      toast('请先补全标红的订单信息');
      return false;
    }
    return true;
  }
  function submitOrder() {
    if (!validateCheckout()) return;
    const entries = cartEntries();
    const sub = cartSubtotal();
    const disc = discountOf(sub);
    const total = sub - disc;
    const name = $('#buyerName').value.trim();
    const phone = $('#buyerPhone').value.trim();
    const email = $('#buyerEmail').value.trim();
    const note = $('#orderNote').value.trim();
    const order = {
      no: makeOrderNo(),
      createdAt: new Date().toISOString(),
      items: entries.map(({ course, qty }) => ({ id: course.id, title: course.title, lecturer: course.lecturer, qty, price: course.price })),
      subtotal: sub,
      discount: disc,
      total,
      buyer: { name, phone: maskPhone(phone), email },
      note,
    };
    state.orders.unshift(order);
    state.orders = state.orders.slice(0, 10);
    state.cart = {};
    state.checkout = { name: '', phone: '', email: '', note: '' };
    saveState();
    renderCart();
    lastOrder = order;
    $('#orderNo').textContent = order.no;
    $('#orderSummary').innerHTML = order.items.map((it) => `<div><dt>${escapeHtml(it.title)} × ${it.qty}</dt><dd>${money(it.price * it.qty)}</dd></div>`).join('') + `<div><dt>买家</dt><dd>${escapeHtml(order.buyer.name)} · ${escapeHtml(order.buyer.phone)}</dd></div>`;
    $('#orderTotal').textContent = money(order.total);
    $('#checkoutForm').hidden = true;
    $('#orderSuccess').hidden = false;
    $('#successTitle').textContent = entries.length === 1 ? '课程权益已开通' : '批量课程权益已开通';
    toast('订单已生成，购物车已清空');
    setTimeout(() => $('#finishOrderBtn').focus(), 30);
  }
  function receiptText() {
    if (!lastOrder) return '';
    const o = lastOrder;
    const lines = [
      '【知屿学苑 · 模拟订单】',
      `订单编号：${o.no}`,
      `商品小计：${money(o.subtotal)}`,
      `满减优惠：-${money(o.discount)}`,
      `实付金额：${money(o.total)}`,
      ...o.items.map((it) => `- ${it.title} × ${it.qty}（${money(it.price)} / 份）`),
      `买家：${o.buyer.name} · ${o.buyer.phone}`,
    ];
    return lines.join('\n');
  }
  async function copyOrder() {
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
      $('#copyOrderBtn').textContent = '已复制 ✓';
      toast('订单信息已复制到剪贴板');
    } catch {
      toast('复制失败，请手动截图保存订单信息');
    }
  }

  /* ---------- 事件绑定 ---------- */
  function bindEvents() {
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

    // 搜索与排序
    const search = $('#courseSearch');
    search.value = state.query;
    search.addEventListener('input', () => {
      state.query = search.value.slice(0, 80);
      saveState();
      renderGrid();
    });
    const sort = $('#courseSort');
    sort.value = state.sort;
    sort.addEventListener('change', () => {
      state.sort = sort.value;
      saveState();
      renderGrid();
    });
    $('#resetFilters').addEventListener('click', () => {
      state.category = 'all';
      state.query = '';
      state.sort = 'hot';
      search.value = '';
      sort.value = 'hot';
      saveState();
      renderTabs();
      renderGrid();
      toast('已清除筛选条件');
    });
    $$('[data-footer-cat]').forEach((a) => {
      a.addEventListener('click', () => {
        state.category = a.dataset.footerCat;
        saveState();
        renderTabs();
        renderGrid();
      });
    });

    // 课程卡事件委托
    $('#courseGrid').addEventListener('click', (e) => {
      const detailBtn = e.target.closest('[data-detail]');
      const buyBtn = e.target.closest('[data-buy]');
      if (detailBtn) {
        const c = getCourse(detailBtn.dataset.detail);
        if (c) openCourseModal(c);
        return;
      }
      if (buyBtn) {
        const c = getCourse(buyBtn.dataset.buy);
        if (c) {
          addToCart(c.id, 1, true);
          toast(`已加入购物车：${c.title}`);
          openCart();
        }
      }
    });

    // 课程弹窗关闭
    $$('[data-close-course]').forEach((el) => el.addEventListener('click', () => closeCourseModal()));

    // 购物车
    $('#cartBtn').addEventListener('click', () => openCart());
    $('#cartClose').addEventListener('click', () => closeCart());
    $('#cartMask').addEventListener('click', () => closeCart());
    $('#continueBtn').addEventListener('click', () => closeCart());
    $('#cartItems').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const id = btn.dataset.id;
      const act = btn.dataset.act;
      const c = getCourse(id);
      if (!c) return;
      if (act === 'remove') {
        delete state.cart[id];
        saveState();
        renderCart();
        toast(`已移除：${c.title}`);
      } else if (act === 'plus') {
        if ((state.cart[id] || 0) >= MAX_QTY) {
          toast(`「${c.title}」单门课程最多加入 ${MAX_QTY} 份`);
          return;
        }
        state.cart[id] = (state.cart[id] || 0) + 1;
        saveState();
        renderCart();
      } else if (act === 'minus') {
        const next = (state.cart[id] || 0) - 1;
        if (next <= 0) delete state.cart[id];
        else state.cart[id] = next;
        saveState();
        renderCart();
      }
    });
    $('#checkoutBtn').addEventListener('click', () => {
      closeCart(false);
      openCheckout();
    });

    // 结算弹窗
    $$('[data-close-checkout]').forEach((el) => el.addEventListener('click', () => closeCheckout()));
    $('#checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      submitOrder();
    });
    $('#copyOrderBtn').addEventListener('click', copyOrder);
    $('#finishOrderBtn').addEventListener('click', () => closeCheckout(false));
    ['buyerName', 'buyerPhone', 'buyerEmail', 'orderNote'].forEach((id) => {
      const input = $('#' + id);
      input.addEventListener('input', () => {
        if (id === 'buyerPhone') {
          const digits = input.value.replace(/\D/g, '').slice(0, 11);
          if (digits !== input.value) input.value = digits;
          state.checkout.phone = digits;
          if (/^1[3-9]\d{9}$/.test(digits)) hideFieldError('phoneError', input.closest('.text-field'));
        } else if (id === 'buyerEmail') {
          state.checkout.email = input.value.slice(0, 60);
          if (!input.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) hideFieldError('emailError', input.closest('.text-field'));
        } else if (id === 'buyerName') {
          state.checkout.name = input.value.slice(0, 20);
          if (input.value.trim()) hideFieldError('nameError', input.closest('.text-field'));
        } else {
          state.checkout.note = input.value.slice(0, 160);
        }
        saveState();
      });
    });

    // 全局键盘：Esc 关闭、Tab 焦点圈定
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('#checkoutModal').hidden) closeCheckout();
        else if (!$('#courseModal').hidden) closeCourseModal();
        else if ($('#cartDrawer').classList.contains('open')) closeCart();
        else if (!mm.hidden) closeMenu();
        return;
      }
      trapTab(e);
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
  renderTabs();
  renderGrid();
  renderCart();
  bindEvents();
  initReveal();
})();
