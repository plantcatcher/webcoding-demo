/* 码小芽 · 少儿编程学院试听课预约 */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STORE_KEY = 'kids-code-academy:v1';
  const TODAY = '2026-12-30';
  const MONTHS = [
    { y: 2026, m: 11 },
    { y: 2027, m: 0 },
  ];
  const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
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

  /* ---------- 数据：试听课程 ---------- */
  const COURSES = [
    {
      id: 'scratch', name: 'Scratch 图形化编程', sub: '6–8 岁 · 入门班', duration: '90 分钟', price: '免费试听',
      desc: '通过拖拽积木块编程，孩子在 90 分钟内独立完成一个互动游戏项目，体验从想法到成品的完整创造过程。',
      highlights: ['零基础友好', '趣味游戏项目', '家长旁听区'],
      iconBg: '#e0f2fb', iconColor: '#2f8bc4',
      icon: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="8" width="28" height="24" rx="6"/><path d="M12 16h16M12 22h10"/><circle cx="28" cy="26" r="4"/><path d="M28 24v4M26 26h4"/></svg>`,
    },
    {
      id: 'python', name: 'Python 文本编程', sub: '9–12 岁 · 进阶班', duration: '90 分钟', price: '免费试听', featured: true,
      desc: '从积木过渡到真实代码，孩子用 Python 写出第一个会思考的程序。试听课聚焦基础语法与逻辑思维训练。',
      highlights: ['真实代码体验', '逻辑思维训练', '项目制学习'],
      iconBg: '#ffe9d9', iconColor: '#e05f1f',
      icon: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8l8 12-8 12M24 8l8 12-8 12"/><path d="M20 14l-4 12"/></svg>`,
    },
    {
      id: 'algo', name: '算法竞赛班', sub: '10–15 岁 · 精英班', duration: '120 分钟', price: '免费试听',
      desc: '面向有一定编程基础的孩子，通过算法思维与竞赛真题训练，为信息学奥赛与科技类升学储备实力。',
      highlights: ['竞赛真题训练', '思维能力提升', '升学规划指导'],
      iconBg: '#e8f5e9', iconColor: '#2e7d32',
      icon: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8h24v24H8z"/><path d="M14 14h12M14 20h8M14 26h10"/><circle cx="30" cy="30" r="6"/><path d="M34 34l4 4"/></svg>`,
    },
  ];
  const getCourse = (id) => COURSES.find((c) => c.id === id) || COURSES[0];

  /* ---------- 数据：师资团队 ---------- */
  const TEACHERS = [
    {
      name: '林晓阳', sub: 'Scratch 课程负责人', years: '8 年', rating: '4.9', sig: '趣味化教学',
      bio: '前互联网公司产品经理，擅长把抽象的编程概念变成孩子能理解的游戏故事。课堂氛围轻松，孩子们都爱叫她“林姐姐”。',
      bg: '#ffe9d9', skin: '#ffd9b8', hair: '#3b2a20', style: 'pigtail',
      svg: `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#ffe9d9"/><circle cx="40" cy="36" r="17" fill="#ffd9b8"/><path d="M23 34c0-12 7-19 17-19s17 7 17 19c-3-5-6-8-9-9-4 3-9 4-14 4-4 0-8 1-11 5Z" fill="#3b2a20"/><path d="M22 32c-6-4-8-10-6-16 6 2 10 6 12 10" fill="#3b2a20"/><path d="M58 32c6-4 8-10 6-16-6 2-10 6-12 10" fill="#3b2a20"/><circle cx="34" cy="39" r="1.8" fill="#2b211a"/><circle cx="46" cy="39" r="1.8" fill="#2b211a"/><path d="M36 45c3 2 6 2 9 0" stroke="#a35c44" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M16 80c2-14 10-22 24-22s22 8 24 22Z" fill="#ff7a3d"/><path d="M30 58h20l-3 22H33Z" fill="#fffaf0"/><path d="M32 62h16M32 67h16" stroke="#ffe9d9" stroke-width="2"/></svg>`,
    },
    {
      name: '陈志远', sub: 'Python 课程负责人', years: '10 年', rating: '4.8', sig: '严谨又有趣',
      bio: '计算机专业硕士，曾在知名互联网公司任职算法工程师。教学风格严谨但不失温度，擅长用生活中的例子解释编程逻辑。',
      bg: '#e0f2fb', skin: '#f1d0b0', hair: '#1f1a17', style: 'glasses',
      svg: `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#e0f2fb"/><circle cx="40" cy="36" r="17" fill="#f1d0b0"/><path d="M23 34c0-12 7-19 17-19s17 7 17 19c-4-6-9-8-17-8s-13 2-17 8Z" fill="#1f1a17"/><circle cx="34" cy="38" r="4" fill="none" stroke="#2b211a" stroke-width="1.6"/><circle cx="46" cy="38" r="4" fill="none" stroke="#2b211a" stroke-width="1.6"/><path d="M38 38h4" stroke="#2b211a" stroke-width="1.6"/><circle cx="34" cy="38" r="1.2" fill="#2b211a"/><circle cx="46" cy="38" r="1.2" fill="#2b211a"/><path d="M36 46c3 2 6 2 9 0" stroke="#a35c44" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M16 80c2-14 10-22 24-22s22 8 24 22Z" fill="#4aa8e0"/><path d="M30 58h20l-3 22H33Z" fill="#fffaf0"/><path d="M32 62h16M32 67h16" stroke="#e0f2fb" stroke-width="2"/></svg>`,
    },
    {
      name: '苏婉清', sub: '算法竞赛班导师', years: '7 年', rating: '4.9', sig: '竞赛金牌教练',
      bg: '#e8f5e9', skin: '#f6d8bd', hair: '#7a4a2a', style: 'bun',
      bio: '全国青少年信息学奥赛金牌教练，带队多次获得省级一等奖。教学中注重思维方法的传授，而非死记硬背。',
      svg: `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#e8f5e9"/><path d="M20 36c0-12 9-20 20-20s20 8 20 20c0 10-5 18-12 21v8h-16v-8c-7-3-12-11-12-21Z" fill="#7a4a2a"/><circle cx="40" cy="36" r="15" fill="#f6d8bd"/><circle cx="28" cy="34" r="4" fill="#7a4a2a"/><circle cx="52" cy="34" r="4" fill="#7a4a2a"/><circle cx="34" cy="40" r="1.8" fill="#2b211a"/><circle cx="46" cy="40" r="1.8" fill="#2b211a"/><path d="M36 46c3 2 6 2 9 0" stroke="#b85c50" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M16 80c2-14 10-22 24-22s22 8 24 22Z" fill="#43a047"/><path d="M30 58h20l-3 22H33Z" fill="#fffaf0"/><path d="M32 62h16M32 67h16" stroke="#e8f5e9" stroke-width="2"/></svg>`,
    },
    {
      name: '赵天宇', sub: '创意项目导师', years: '6 年', rating: '4.7', sig: '游戏化教学',
      bio: '独立游戏开发者出身，擅长将编程知识融入游戏设计。孩子们在他的课堂上总能做出让人惊叹的小游戏作品。',
      bg: '#fff8dc', skin: '#ffd9b8', hair: '#c9842a', style: 'short',
      svg: `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#fff8dc"/><circle cx="40" cy="36" r="17" fill="#ffd9b8"/><path d="M23 34c0-11 7-18 17-18s17 7 17 18c-3-4-6-6-9-7-4 2-9 3-14 3-4 0-8 1-11 4Z" fill="#c9842a"/><path d="M26 28c7-8 17-9 24-2l-1 4c-7-5-15-5-22 2Z" fill="#fffaf0"/><circle cx="34" cy="39" r="1.8" fill="#2b211a"/><circle cx="46" cy="39" r="1.8" fill="#2b211a"/><path d="M35 46c3 2.5 7 2.5 10 0" stroke="#a35c44" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M14 80c2-13 9-20 26-20s24 7 26 20Z" fill="#ffc93c"/><path d="M30 58h20l-3 22H33Z" fill="#fffaf0"/><path d="M32 62h16M32 67h16" stroke="#fff8dc" stroke-width="2"/></svg>`,
    },
  ];

  /* ---------- 数据：学员作品 ---------- */
  const WORKS = [
    {
      name: '小猫接金币', age: '8 岁 · Scratch', tags: ['游戏', '动画'], tagClass: 't-scratch',
      desc: '用 Scratch 制作的经典小游戏，包含得分系统、生命值与关卡设计。',
      bg: '#e0f2fb',
      svg: `<svg viewBox="0 0 200 160"><rect x="20" y="20" width="160" height="120" rx="16" fill="#bfe8fb"/><circle cx="50" cy="50" r="18" fill="#fff3c4"/><path d="M30 120c10-30 40-40 70-30s60 20 70-10" stroke="#7fc98a" stroke-width="6" fill="none" stroke-linecap="round"/><g transform="translate(80 70)"><rect x="0" y="0" width="40" height="30" rx="8" fill="#ff7a3d"/><circle cx="14" cy="10" r="4" fill="#fffaf0"/><circle cx="26" cy="10" r="4" fill="#fffaf0"/><path d="M16 20c3 3 7 3 10 0" stroke="#fffaf0" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="8" y="-10" width="6" height="12" rx="3" fill="#ffc93c"/><rect x="26" y="-10" width="6" height="12" rx="3" fill="#ffc93c"/></g><g transform="translate(140 90)"><circle cx="0" cy="0" r="8" fill="#ffc93c"/><circle cx="0" cy="0" r="4" fill="#e0a92e"/></g><g transform="translate(60 100)"><circle cx="0" cy="0" r="8" fill="#ffc93c"/><circle cx="0" cy="0" r="4" fill="#e0a92e"/></g></svg>`,
    },
    {
      name: '天气预报助手', age: '10 岁 · Python', tags: ['实用工具', 'API'], tagClass: 't-python',
      desc: '调用天气 API 制作的命令行天气查询工具，支持多城市切换与预警提示。',
      bg: '#ffe9d9',
      svg: `<svg viewBox="0 0 200 160"><rect x="20" y="20" width="160" height="120" rx="12" fill="#2b2620"/><rect x="30" y="30" width="140" height="100" rx="8" fill="#1a1714"/><text x="45" y="55" font-size="14" fill="#4aa8e0" font-family="monospace">$ python weather.py</text><text x="45" y="75" font-size="12" fill="#8d8578" font-family="monospace">查询城市: 上海</text><text x="45" y="95" font-size="12" fill="#43a047" font-family="monospace">当前温度: 18°C</text><text x="45" y="115" font-size="12" fill="#ffc93c" font-family="monospace">天气: 多云转晴</text><circle cx="150" cy="50" r="16" fill="#ffc93c" opacity=".8"/></svg>`,
    },
    {
      name: '迷宫生成器', age: '11 岁 · Python', tags: ['算法', '生成器'], tagClass: 't-algo',
      desc: '用递归回溯算法生成随机迷宫，支持难度调节与自动寻路验证。',
      bg: '#e8f5e9',
      svg: `<svg viewBox="0 0 200 160"><rect x="20" y="20" width="160" height="120" rx="12" fill="#f0f7f0"/><g fill="#43a047"><rect x="40" y="40" width="20" height="20"/><rect x="80" y="40" width="20" height="20"/><rect x="120" y="40" width="20" height="20"/><rect x="60" y="60" width="20" height="20"/><rect x="100" y="60" width="20" height="20"/><rect x="140" y="60" width="20" height="20"/><rect x="40" y="80" width="20" height="20"/><rect x="80" y="80" width="20" height="20"/><rect x="120" y="80" width="20" height="20"/></g><g fill="#fffaf0" stroke="#43a047" stroke-width="2"><rect x="140" y="40" width="20" height="20"/><rect x="60" y="40" width="20" height="20"/><rect x="100" y="40" width="20" height="20"/><rect x="40" y="60" width="20" height="20"/><rect x="120" y="60" width="20" height="20"/><rect x="60" y="80" width="20" height="20"/><rect x="140" y="80" width="20" height="20"/><rect x="100" y="100" width="20" height="20"/></g><circle cx="50" cy="50" r="6" fill="#4aa8e0"/><path d="M50 56v20h40" stroke="#ff7a3d" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
    },
    {
      name: '弹球大作战', age: '9 岁 · Scratch', tags: ['游戏', '物理'], tagClass: 't-game',
      desc: 'Scratch 制作的打砖块游戏，加入粒子特效、音效与多关卡设计。',
      bg: '#fff8dc',
      svg: `<svg viewBox="0 0 200 160"><rect x="20" y="20" width="160" height="120" rx="12" fill="#2b2620"/><g fill="#ffc93c"><rect x="40" y="40" width="24" height="12" rx="3"/><rect x="76" y="40" width="24" height="12" rx="3"/><rect x="112" y="40" width="24" height="12" rx="3"/><rect x="148" y="40" width="24" height="12" rx="3"/></g><circle cx="100" cy="90" r="10" fill="#ff7a3d"/><rect x="80" y="120" width="40" height="8" rx="4" fill="#4aa8e0"/><path d="M60 60l10-10M140 60l-10-10" stroke="#43a047" stroke-width="3" stroke-linecap="round"/></svg>`,
    },
    {
      name: '单词记忆卡片', age: '7 岁 · Scratch', tags: ['教育', '动画'], tagClass: 't-scratch',
      desc: '帮助孩子记忆英语单词的互动卡片应用，包含发音、例句与小游戏环节。',
      bg: '#e0f2fb',
      svg: `<svg viewBox="0 0 200 160"><rect x="20" y="20" width="160" height="120" rx="12" fill="#f0f8fc"/><rect x="50" y="40" width="100" height="80" rx="10" fill="#fffaf0" stroke="#4aa8e0" stroke-width="3"/><text x="100" y="75" text-anchor="middle" font-size="24" fill="#2b2620" font-weight="bold">Apple</text><text x="100" y="95" text-anchor="middle" font-size="14" fill="#8d8578">苹果</text><circle cx="45" cy="50" r="8" fill="#ff7a3d"/><circle cx="155" cy="50" r="8" fill="#43a047"/><circle cx="45" cy="110" r="8" fill="#ffc93c"/><circle cx="155" cy="110" r="8" fill="#4aa8e0"/></svg>`,
    },
    {
      name: '计算器程序', age: '12 岁 · Python', tags: ['实用工具', 'GUI'], tagClass: 't-python',
      desc: '用 Python Tkinter 制作的图形化计算器，支持基本运算、历史记录与单位换算。',
      bg: '#ffe9d9',
      svg: `<svg viewBox="0 0 200 160"><rect x="20" y="20" width="160" height="120" rx="12" fill="#fff5ee"/><rect x="50" y="40" width="100" height="100" rx="10" fill="#2b2620"/><rect x="60" y="50" width="80" height="20" rx="4" fill="#3d3832"/><text x="140" y="65" text-anchor="end" font-size="14" fill="#fffaf0" font-family="monospace">123+456</text><g fill="#4a4438"><rect x="60" y="80" width="16" height="16" rx="3"/><rect x="82" y="80" width="16" height="16" rx="3"/><rect x="104" y="80" width="16" height="16" rx="3"/><rect x="126" y="80" width="16" height="16" rx="3"/><rect x="60" y="102" width="16" height="16" rx="3"/><rect x="82" y="102" width="16" height="16" rx="3"/><rect x="104" y="102" width="16" height="16" rx="3"/><rect x="126" y="102" width="16" height="16" rx="3"/><rect x="60" y="124" width="16" height="16" rx="3"/><rect x="82" y="124" width="16" height="16" rx="3"/><rect x="104" y="124" width="16" height="16" rx="3"/><rect x="126" y="124" width="16" height="16" rx="3" fill="#ff7a3d"/></g></svg>`,
    },
    {
      name: '排序可视化', age: '13 岁 · Python', tags: ['算法', '可视化'], tagClass: 't-algo',
      desc: '用 matplotlib 可视化冒泡排序、快速排序等经典算法的执行过程，直观理解算法复杂度。',
      bg: '#e8f5e9',
      svg: `<svg viewBox="0 0 200 160"><rect x="20" y="20" width="160" height="120" rx="12" fill="#f0f7f0"/><g fill="#43a047"><rect x="40" y="100" width="12" height="40"/><rect x="56" y="90" width="12" height="50"/><rect x="72" y="80" width="12" height="60"/><rect x="88" y="70" width="12" height="70"/><rect x="104" y="60" width="12" height="80"/><rect x="120" y="50" width="12" height="90"/><rect x="136" y="40" width="12" height="100"/></g><path d="M35 60 Q100 20 165 60" stroke="#4aa8e0" stroke-width="3" fill="none" stroke-dasharray="5,3"/><text x="100" y="30" text-anchor="middle" font-size="12" fill="#2f8bc4" font-family="monospace">O(n log n)</text></svg>`,
    },
    {
      name: '贪吃蛇大作战', age: '10 岁 · Scratch', tags: ['游戏', '经典'], tagClass: 't-game',
      desc: 'Scratch 制作的贪吃蛇游戏，加入多人对战模式与障碍物设计。',
      bg: '#fff8dc',
      svg: `<svg viewBox="0 0 200 160"><rect x="20" y="20" width="160" height="120" rx="12" fill="#1a1714"/><g fill="#43a047"><rect x="50" y="50" width="12" height="12"/><rect x="62" y="50" width="12" height="12"/><rect x="74" y="50" width="12" height="12"/><rect x="74" y="62" width="12" height="12"/><rect x="74" y="74" width="12" height="12"/></g><circle cx="140" cy="80" r="8" fill="#ff7a3d"/><circle cx="120" cy="60" r="8" fill="#ffc93c"/><rect x="40" y="40" width="12" height="12" fill="#4aa8e0"/><rect x="100" y="100" width="12" height="12" fill="#4aa8e0"/></svg>`,
    },
  ];

  /* ---------- 数据：试听时段 ---------- */
  const SESSIONS = [
    { id: 'sat_am', label: '周六上午', time: '09:30–11:00' },
    { id: 'sat_pm', label: '周六下午', time: '14:00–15:30' },
    { id: 'sun_all', label: '周日全天', time: '10:00–12:00' },
  ];

  /* ---------- 初始状态与持久化 ---------- */
  const DEFAULT_STATE = {
    course: 'scratch', age: '', childName: '', childExp: '',
    date: null, session: 'sat_am',
    parentName: '', phone: '', note: '',
  };

  function isDateSelectable(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    return MONTHS.some(({ y, m }) => dateStr === iso(y, m, Number(dateStr.slice(8, 10))) && dateStr.slice(0, 7) === `${y}-${pad(m + 1)}`);
  }
  function loadState() {
    const s = { ...DEFAULT_STATE };
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return s;
      if (COURSES.some((c) => c.id === raw.course)) s.course = raw.course;
      if (Number.isFinite(raw.age)) s.age = String(Math.min(15, Math.max(6, Math.round(raw.age))));
      if (typeof raw.childName === 'string') s.childName = raw.childName.slice(0, 20);
      if (typeof raw.childExp === 'string') s.childExp = raw.childExp.slice(0, 160);
      if (typeof raw.date === 'string' && isDateSelectable(raw.date)) s.date = raw.date;
      if (SESSIONS.some((x) => x.id === raw.session)) s.session = raw.session;
      if (typeof raw.parentName === 'string') s.parentName = raw.parentName.slice(0, 20);
      if (typeof raw.phone === 'string') s.phone = raw.phone.replace(/\D/g, '').slice(0, 11);
      if (typeof raw.note === 'string') s.note = raw.note.slice(0, 160);
    } catch { /* 忽略损坏草稿 */ }
    return s;
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* 存储不可用时静默 */ }
  }
  let state = loadState();
  let calMonth = 0;
  let lastReceipt = null;

  /* ---------- 日期工具 ---------- */
  function dateLabel(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const wd = new Date(y, m - 1, d).getDay();
    return `${y} 年 ${m} 月 ${d} 日 · ${WEEKDAYS[wd]}`;
  }
  function sessionLabel(id) {
    const s = SESSIONS.find((x) => x.id === id) || SESSIONS[0];
    return `${s.label} ${s.time}`;
  }
  function checkPhone(v) { return /^1[3-9]\d{9}$/.test(v); }
  function checkAge(v) { return /^\d+$/.test(v) && Number(v) >= 6 && Number(v) <= 15; }

  /* ---------- 渲染：师资团队 ---------- */
  function renderTeachers() {
    $('#teacherGrid').innerHTML = TEACHERS.map((t, i) => `
      <article class="teacher-card reveal" style="transition-delay:${i * 80}ms">
        <div class="teacher-top">
          <span class="teacher-avatar" aria-hidden="true">${t.svg}</span>
          <span class="teacher-rating"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.7 5.7 6.2.8-4.5 4.3 1.1 6.2L12 17.1 6.5 20l1.1-6.2L3.1 9.5l6.2-.8L12 3Z"/></svg>${t.rating}</span>
        </div>
        <h3 class="teacher-name">${t.name}</h3>
        <p class="teacher-sub">${t.sub}</p>
        <div class="teacher-meta"><span>教龄 ${t.years}</span><span>持证教师</span></div>
        <p class="teacher-bio">${t.bio}</p>
        <div class="teacher-sig"><i></i><span>教学特色 <b>${t.sig}</b></span></div>
      </article>
    `).join('');
  }

  /* ---------- 渲染：学员作品画廊 ---------- */
  function renderWorks() {
    $('#galleryGrid').innerHTML = WORKS.map((w, i) => `
      <article class="work-card reveal" style="animation-delay:${Math.min(i * 40, 320)}ms">
        <div class="work-art" style="background:${w.bg}">${w.svg}</div>
        <div class="work-body">
          <span class="work-age">${w.age}</span>
          <h3 class="work-name">${w.name}</h3>
          <p class="work-desc">${w.desc}</p>
          <div class="work-tags">${w.tags.map((t) => `<span class="${w.tagClass}">${t}</span>`).join('')}</div>
        </div>
      </article>
    `).join('');
  }

  /* ---------- 渲染：试听课程选择 ---------- */
  function renderCourseChoose() {
    const box = $('#courseChoose');
    box.innerHTML = COURSES.map((c, i) => {
      const sel = state.course === c.id;
      return `<button type="button" class="course-opt${sel ? ' selected' : ''}${c.featured ? ' featured' : ''}" role="radio" aria-checked="${sel}" data-course-opt="${c.id}" style="transition-delay:${i * 60}ms">
        <span class="radio-dot" aria-hidden="true"></span>
        <span class="course-opt-text"><strong>${c.name}</strong><small>${c.sub} · ${c.duration}</small></span>
      </button>`;
    }).join('');
    $$('[data-course-opt]', box).forEach((b) => {
      b.addEventListener('click', () => {
        state.course = b.dataset.courseOpt;
        saveState();
        renderCourseChoose();
        syncSummary();
      });
    });
  }

  /* ---------- 渲染：试听时段 ---------- */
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
        syncSummary();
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
        syncSummary();
      });
    });
    const selEl = $('#calSelected');
    if (state.date) {
      selEl.textContent = `已选：${dateLabel(state.date)}`;
      selEl.classList.remove('unset');
    } else {
      selEl.textContent = '尚未选择日期（最早可约 12 月 30 日）';
      selEl.classList.add('unset');
    }
  }

  /* ---------- 同步摘要 ---------- */
  function syncSummary() {
    const course = getCourse(state.course);
    $('#summaryCourseName').textContent = course.name;
    $('#summarySub').textContent = `${course.sub} · ${course.duration}`;
    $('#sumCourse').textContent = course.name;
    $('#sumChild').textContent = state.childName && state.age ? `${state.childName}（${state.age} 岁）` : state.childName || state.age ? `${state.childName || '孩子'}（${state.age || '待定'} 岁）` : '待填写';
    $('#sumDate').textContent = state.date ? dateLabel(state.date) : '未选择';
    $('#sumSession').textContent = sessionLabel(state.session);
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
    // 课程（必选，默认有值但校验）
    if (!COURSES.some((c) => c.id === state.course)) {
      toast('请选择试听课程');
      firstInvalid = firstInvalid || $('#courseChoose');
    }
    // 孩子年龄
    const ageField = $('#childAge').closest('.text-field');
    if (!state.age) {
      showError('ageError', '请填写孩子年龄');
      ageField.classList.add('invalid');
      markShake(ageField);
      firstInvalid = firstInvalid || $('#childAge');
    } else if (!checkAge(state.age)) {
      showError('ageError', '请输入 6–15 岁之间的有效年龄');
      ageField.classList.add('invalid');
      markShake(ageField);
      firstInvalid = firstInvalid || $('#childAge');
    } else {
      hideError('ageError');
      ageField.classList.remove('invalid');
    }
    // 孩子称呼
    const childNameField = $('#childName').closest('.text-field');
    if (!state.childName.trim()) {
      showError('childNameError', '请填写孩子称呼');
      childNameField.classList.add('invalid');
      markShake(childNameField);
      firstInvalid = firstInvalid || $('#childName');
    } else {
      hideError('childNameError');
      childNameField.classList.remove('invalid');
    }
    // 日期
    if (!state.date) {
      showError('dateError', '请先在上方日历中选择一个试听日期');
      markShake($('#calendar'));
      firstInvalid = firstInvalid || $('#calGrid .cal-day:not(:disabled)');
    } else {
      hideError('dateError');
    }
    // 时段（必选，默认有值但校验）
    if (!SESSIONS.some((s) => s.id === state.session)) {
      toast('请选择试听时段');
      firstInvalid = firstInvalid || $('#sessionRow');
    }
    // 家长称呼
    const parentNameField = $('#parentName').closest('.text-field');
    if (!state.parentName.trim()) {
      showError('parentNameError', '请填写家长称呼');
      parentNameField.classList.add('invalid');
      markShake(parentNameField);
      firstInvalid = firstInvalid || $('#parentName');
    } else {
      hideError('parentNameError');
      parentNameField.classList.remove('invalid');
    }
    // 手机号
    const phoneField = $('#parentPhone').closest('.text-field');
    if (!state.phone) {
      showError('phoneError', '请填写手机号码，方便我们与您确认试听安排');
      phoneField.classList.add('invalid');
      markShake(phoneField);
      firstInvalid = firstInvalid || $('#parentPhone');
    } else if (!checkPhone(state.phone)) {
      showError('phoneError', '请输入 11 位有效手机号（1 开头）');
      phoneField.classList.add('invalid');
      markShake(phoneField);
      firstInvalid = firstInvalid || $('#parentPhone');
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
    return `MX-${dateStr.replace(/-/g, '')}-${tail}`;
  }
  function openSuccess() {
    const course = getCourse(state.course);
    const no = makeBookingNo(state.date);
    const rows = [
      ['试听课程', `${course.name}（${course.sub}）`],
      ['孩子信息', `${state.childName.trim()}（${state.age} 岁）`],
      ['试听日期', dateLabel(state.date)],
      ['试听时段', sessionLabel(state.session)],
      ['家长信息', `${state.parentName.trim()} · ${state.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}`],
    ];
    if (state.childExp.trim()) rows.push(['编程基础', state.childExp.trim()]);
    if (state.note.trim()) rows.push(['备注', state.note.trim()]);
    $('#receiptNo').textContent = no;
    $('#receiptList').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapeHtml(v)}</dd></div>`).join('');
    lastReceipt = { no, rows, raw: Object.assign({}, state) };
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
    const lines = ['【码小芽 · 试听课预约确认】', `预约编号：${lastReceipt.no}`, ...lastReceipt.rows.map(([k, v]) => `${k}：${v}`), '试听费用：免费'];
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

    // 日历翻月
    $('#calPrev').addEventListener('click', () => {
      if (calMonth > 0) { calMonth--; renderCalendar(); }
    });
    $('#calNext').addEventListener('click', () => {
      if (calMonth < MONTHS.length - 1) { calMonth++; renderCalendar(); }
    });

    // 孩子信息输入
    const ageInput = $('#childAge');
    const childNameInput = $('#childName');
    const childExpInput = $('#childExp');
    const parentNameInput = $('#parentName');
    const phoneInput = $('#parentPhone');
    const noteInput = $('#bookingNote');
    ageInput.value = state.age;
    childNameInput.value = state.childName;
    childExpInput.value = state.childExp;
    parentNameInput.value = state.parentName;
    phoneInput.value = state.phone;
    noteInput.value = state.note;

    ageInput.addEventListener('input', () => {
      const v = ageInput.value.replace(/\D/g, '').slice(0, 2);
      if (v !== ageInput.value) ageInput.value = v;
      state.age = v;
      saveState();
      if (checkAge(v)) {
        hideError('ageError');
        ageInput.closest('.text-field').classList.remove('invalid');
      }
      syncSummary();
    });
    ageInput.addEventListener('blur', () => {
      if (state.age && !checkAge(state.age)) {
        showError('ageError', '请输入 6–15 岁之间的有效年龄');
        ageInput.closest('.text-field').classList.add('invalid');
      }
    });

    childNameInput.addEventListener('input', () => {
      state.childName = childNameInput.value.slice(0, 20);
      saveState();
      if (state.childName.trim()) {
        hideError('childNameError');
        childNameInput.closest('.text-field').classList.remove('invalid');
      }
      syncSummary();
    });
    childExpInput.addEventListener('input', () => {
      state.childExp = childExpInput.value.slice(0, 160);
      saveState();
    });

    parentNameInput.addEventListener('input', () => {
      state.parentName = parentNameInput.value.slice(0, 20);
      saveState();
      if (state.parentName.trim()) {
        hideError('parentNameError');
        parentNameInput.closest('.text-field').classList.remove('invalid');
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
  renderTeachers();
  renderWorks();
  renderCourseChoose();
  renderSessions();
  // 若草稿日期在 2027 年 1 月，打开对应月份
  if (state.date) {
    const ym = state.date.slice(0, 7);
    const idx = MONTHS.findIndex(({ y, m }) => ym === `${y}-${pad(m + 1)}`);
    if (idx >= 0) calMonth = idx;
  }
  renderCalendar();
  syncSummary();
  bindEvents();
  initReveal();
})();
