/* ===== 星火编程 SPARK·CODE ===== */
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

/* ---------- 导航 ---------- */
const header = $('#siteHeader');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#burger').addEventListener('click', () => $('#mobileNav').classList.toggle('open'));
$$('#mobileNav a').forEach((a) => a.addEventListener('click', () => $('#mobileNav').classList.remove('open')));

/* ---------- Hero 漂浮符号视差 ---------- */
if (!reduced && matchMedia('(pointer:fine)').matches) {
  const shapes = $$('.float-shape');
  $('.hero').addEventListener('mousemove', (e) => {
    const cx = innerWidth / 2, cy = innerHeight / 2;
    const dx = (e.clientX - cx) / cx, dy = (e.clientY - cy) / cy;
    shapes.forEach((s) => {
      const d = +s.dataset.depth || 30;
      s.style.transform = `translate(${dx * d}px, ${dy * d}px)`;
    });
  });
}

/* ---------- 打字机代码演示 ---------- */
const PROGRAMS = [
  [
    '# 第一课：和计算机打招呼',
    'name = input("你叫什么名字？")',
    'print("你好，" + name + "！")',
    'for i in range(3):',
    '    print("🚀 倒计时", 3 - i)',
    'print("点火，发射！")',
  ],
  [
    '# 第五课：画一朵太阳花',
    'import turtle',
    't = turtle.Turtle()',
    'for petal in range(12):',
    '    t.circle(60)',
    '    t.left(30)',
    'print("我的花开好啦 🌻")',
  ],
  [
    '# 第十二课：猜数字游戏',
    'import random',
    'answer = random.randint(1, 100)',
    'guess = int(input("猜猜看："))',
    'if guess == answer:',
    '    print("🎉 猜对了，你真厉害！")',
  ],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function colorize(line) {
  if (/^\s*#/.test(line)) return `<span style="color:#5f7ba6">${esc(line)}</span>`;
  // 单遍 token 替换，避免关键字正则匹配进已插入的 HTML 标签
  const re = /("(?:[^"]*)")|\b(import|for|in|if|print|input|range|int|random)\b|\b(\d+)\b/g;
  let out = '', last = 0, m;
  while ((m = re.exec(line)) !== null) {
    out += esc(line.slice(last, m.index));
    if (m[1]) out += `<span style="color:#fbbf24">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span style="color:#7dd3fc">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span style="color:#f472b6">${esc(m[3])}</span>`;
    last = m.index + m[0].length;
  }
  out += esc(line.slice(last));
  return out;
}

const typeTarget = $('#typeTarget');
const typeCaret = $('#typeCaret');
if (reduced) {
  typeTarget.innerHTML = PROGRAMS[0].map(colorize).join('\n');
  typeCaret.style.display = 'none';
} else {
  let prog = 0, lineIdx = 0, charIdx = 0, doneLines = [];
  function typeStep() {
    const lines = PROGRAMS[prog];
    const line = lines[lineIdx];
    if (charIdx <= [...line].length) {
      const partial = [...line].slice(0, charIdx).join('');
      typeTarget.innerHTML = doneLines.map(colorize).join('\n') + (doneLines.length ? '\n' : '') + esc(partial);
      charIdx++;
      const ch = [...line][charIdx - 1] || '';
      const delay = ch === '，' || ch === '，' ? 160 : 34 + Math.random() * 40;
      setTimeout(typeStep, delay);
    } else {
      doneLines.push(line);
      lineIdx++;
      charIdx = 0;
      if (lineIdx >= lines.length) {
        setTimeout(() => {
          prog = (prog + 1) % PROGRAMS.length;
          lineIdx = 0; charIdx = 0; doneLines = [];
          typeTarget.innerHTML = '';
          typeStep();
        }, 3200);
      } else {
        setTimeout(typeStep, 300);
      }
    }
  }
  typeStep();
}

/* 火箭彩蛋 */
const rocket = $('.rocket');
rocket.style.cursor = 'pointer';
rocket.title = '点我点火';
rocket.addEventListener('click', () => {
  if (reduced) { toast('🚀 点火成功，冲出大气层！'); return; }
  rocket.classList.remove('fly');
  void rocket.offsetWidth;
  rocket.classList.add('fly');
  toast('🚀 点火成功，冲出大气层！');
  setTimeout(() => rocket.classList.remove('fly'), 1600);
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
      const k = Math.min(1, (t - t0) / 1400);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: .5 });
$$('[data-count]').forEach((el) => countIO.observe(el));

/* ---------- 跑马灯复制 ---------- */
const ticker = $('#tickerIn');
ticker.textContent = (ticker.textContent + ' ').repeat(2).trim() + ' ';
ticker.innerHTML += ticker.innerHTML;

/* ---------- 课程体系 tabs ---------- */
const COURSES = {
  scratch: {
    title: 'Scratch 图形化启蒙', badge: '6-8 岁', emoji: '🧩', visual: 'cpv-scratch',
    desc: '用积木块代替代码，零基础也能在一节课内做出能动的小游戏。重点不是语法，而是「先把想法拆成步骤」的计算思维。',
    modules: [
      ['舞台与角色', '认识坐标系，让小猫听懂你的指挥'],
      ['循环与条件', '做出会躲障碍物的跑酷小游戏'],
      ['变量与计分', '给游戏加上分数、生命和排行榜'],
      ['项目创作周', '独立完成一件可分享的原创作品'],
    ],
    meta: ['8 人满班', '90 分钟 / 课', '48 课时 / 年', '作品一键分享'],
    stats: [['12+', '原创小游戏'], ['100%', '零基础可入学'], ['1:4', '师生配比'], ['3', '阶段成果展']],
  },
  python: {
    title: 'Python 人工智能进阶', badge: '9-12 岁', emoji: '🐍', visual: 'cpv-python',
    desc: '从积木过渡到真实代码。用 Python 画图、做数据分析、调用 AI 接口，孩子会发现：原来刷屏的推荐算法，自己也能写一个。',
    modules: [
      ['语法基础', '变量、分支、循环，用海龟画图画出来'],
      ['数据与算法', '列表字典排序，分析全班身高数据'],
      ['AI 初体验', '训练一个能识别猫狗的图像分类器'],
      ['综合项目', '做自己的聊天机器人或天气小助手'],
    ],
    meta: ['6 人满班', '120 分钟 / 课', '60 课时 / 年', 'Python 等级考试'],
    stats: [['20+', '实战小项目'], ['92%', '等级考试通过率'], ['1:3', '师生配比'], ['4', '黑客马拉松']],
  },
  oi: {
    title: '信奥竞赛冲刺', badge: '13 岁+', emoji: '🏆', visual: 'cpv-oi',
    desc: '面向 CSP-J/S 与 NOIP 的系统化竞赛训练。C++ 语法、数据结构到动态规划逐级打穿，历届学员获奖率 71%。',
    modules: [
      ['C++ 核心语法', '指针、STL 与复杂度分析一步到位'],
      ['数据结构', '栈队列树图，每种结构配 20 道真题'],
      ['算法进阶', '搜索、贪心、动态规划专题突破'],
      ['模拟赛冲刺', '每月全真模拟赛 + 逐题讲评'],
    ],
    meta: ['4 人竞赛小班', '180 分钟 / 课', '全年集训', '赛前封闭营'],
    stats: [['71%', '学员获奖率'], ['214', '累计获奖人次'], ['1:2', '答疑配比'], ['12', '全真模拟赛']],
  },
};

const panel = $('#coursePanel');
const tabs = $$('.age-tab');
const ink = $('#tabInk');

function moveInk(btn) {
  ink.style.width = btn.offsetWidth + 'px';
  ink.style.transform = `translateX(${btn.offsetLeft - 6}px)`;
}
function renderCourse(key) {
  const c = COURSES[key];
  panel.classList.remove('show');
  setTimeout(() => {
    panel.innerHTML = `
      <div class="cp-info">
        <h3>${c.title}<small>${c.badge}</small></h3>
        <p class="cp-desc">${c.desc}</p>
        <ul class="cp-modules">
          ${c.modules.map((m, i) => `<li><span class="mod-num" style="background:${['#ff6b35', '#2563eb', '#16a34a', '#9333ea'][i]}">${String(i + 1).padStart(2, '0')}</span><div><b>${m[0]}</b><small>${m[1]}</small></div></li>`).join('')}
        </ul>
        <div class="cp-meta">${c.meta.map((m) => `<span>${m}</span>`).join('')}</div>
      </div>
      <div class="cp-side">
        <div class="cp-visual ${c.visual}">
          <div class="cp-blocks"><i style="left:10%;top:18%;width:52px;height:26px;transform:rotate(-8deg)"></i><i style="right:12%;top:12%;width:70px;height:26px;transform:rotate(6deg)"></i><i style="left:16%;bottom:16%;width:60px;height:26px;transform:rotate(4deg)"></i><i style="right:18%;bottom:12%;width:46px;height:26px;transform:rotate(-10deg)"></i></div>
          <span class="big-emoji">${c.emoji}</span>
        </div>
        <div class="cp-stats">
          ${c.stats.map((s) => `<div class="cp-stat"><b>${s[0]}</b><small>${s[1]}</small></div>`).join('')}
        </div>
      </div>`;
    panel.classList.add('show');
  }, reduced ? 0 : 160);
}

$('#ageTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.age-tab');
  if (!btn) return;
  tabs.forEach((t) => { t.classList.toggle('active', t === btn); t.setAttribute('aria-selected', t === btn); });
  moveInk(btn);
  renderCourse(btn.dataset.age);
});
addEventListener('resize', () => moveInk($('.age-tab.active')));

/* ---------- 师资 ---------- */
const TEACHERS = [
  { name: '周弈辰', tag: '竞赛组负责人', avatar: '弈', color: '#2563eb', desc: '前 ACM 区域赛金牌，带出过 6 位 CSP-S 一等奖。讲课像打比赛，节奏快但一步都不跳。', badges: ['清华计算机系', '8 年教龄'] },
  { name: '林小满', tag: 'Scratch 教研组长', avatar: '满', color: '#ff6b35', desc: '儿童发展心理学硕士，擅长把抽象概念变成厨房和操场的比喻。孩子们叫她「满姐姐」。', badges: ['北师大硕士', '儿童心理认证'] },
  { name: '陈知远', tag: 'Python 主讲', avatar: '远', color: '#16a34a', desc: '前大厂算法工程师，写过三年推荐系统。最爱做的事是把 AI 论文翻译成小学生能懂的实验。', badges: ['前字节工程师', 'AI 方向'] },
  { name: '苏叶', tag: '教学总监', avatar: '叶', color: '#9333ea', desc: '星火课程体系设计者，每年重写 30% 教案。坚持「教案不过夜，反馈不过周」。', badges: ['12 年教龄', '课程体系设计'] },
];
$('#teacherGrid').innerHTML = TEACHERS.map((t) => `
  <div class="tcard reveal">
    <span class="t-avatar" style="background:linear-gradient(135deg,${t.color},${t.color}cc)">${t.avatar}</span>
    <h4>${t.name}</h4>
    <span class="t-tag">${t.tag}</span>
    <p>${t.desc}</p>
    <div class="t-badges">${t.badges.map((b) => `<span>${b}</span>`).join('')}</div>
  </div>`).join('');

/* ---------- 学员作品 ---------- */
const WORKS = [
  { title: '逃出迷宫', author: '小核桃 · 7 岁', likes: 326, desc: 'Scratch · 键盘控制小猫走出随机迷宫', art: `<div class="maze-lines"></div><div class="maze-dot"></div>`, cls: 'art-maze' },
  { title: '电子宠物猫', author: '朵朵 · 8 岁', likes: 458, desc: 'Scratch · 喂食、清洁、心情值养成系统', art: `<div class="pet-face wc-art"><div class="pet-eyes"><i></i><i></i></div><div class="pet-mouth"></div></div>`, cls: 'art-pet' },
  { title: '音乐灯光秀', author: '阿哲 · 10 岁', likes: 289, desc: 'Python · 分析节拍让音符跟着跳舞', art: `<div class="wc-art"><span class="music-note">♪</span> <span class="music-note">♫</span> <span class="music-note">♬</span></div>`, cls: 'art-music' },
  { title: '火星救援机器人', author: '大圣 · 11 岁', likes: 512, desc: 'Python · 寻路算法指挥机器人收集矿石', art: `<div class="robot-head wc-art"><div class="robot-eyes"><i></i><i></i></div></div>`, cls: 'art-robot' },
  { title: '星际快递', author: '丫丫 · 9 岁', likes: 377, desc: 'Scratch · 重力模拟的飞船投递游戏', art: `<div class="rocket-stars"></div><span class="big wc-art">🚀</span>`, cls: 'art-rocket' },
  { title: '开心农场记账本', author: '乐乐 · 12 岁', likes: 264, desc: 'Python · 给农场作物记账并画收成曲线', art: `<div class="farm-sun"></div><div class="farm-house wc-art"></div>`, cls: 'art-farm' },
];
$('#workGrid').innerHTML = WORKS.map((w) => `
  <article class="wcard reveal">
    <div class="wcover ${w.cls}">${w.art}</div>
    <div class="wbody">
      <h4>${w.title}</h4>
      <p>${w.desc}</p>
      <div class="wmeta"><span class="who">${w.author}</span><span class="likes">♥ ${w.likes}</span></div>
    </div>
  </article>`).join('');
$('#workGrid').addEventListener('click', (e) => {
  const card = e.target.closest('.wcard');
  if (card) toast('演示页 · 学员作品扫码体验入口');
});

/* ---------- 试听表单 ---------- */
const form = $('#trialForm');
function setErr(input, errEl, msg) {
  errEl.textContent = msg || '';
  input.closest('.field').classList.toggle('invalid', !!msg);
  return !msg;
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#fName'), phone = $('#fPhone'), age = $('#fAge'), campus = $('#fCampus');
  const okName = setErr(name, $('#errName'), name.value.trim().length >= 2 ? '' : '请填写家长称呼（至少 2 个字）');
  const okPhone = setErr(phone, $('#errPhone'), /^1[3-9]\d{9}$/.test(phone.value.trim()) ? '' : '请填写正确的 11 位手机号');
  const okAge = setErr(age, $('#errAge'), age.value ? '' : '请选择孩子年龄');
  const okCampus = setErr(campus, $('#errCampus'), campus.value ? '' : '请选择意向校区');
  if (!(okName && okPhone && okAge && okCampus)) {
    toast('还有信息没填好，检查一下红色提示');
    return;
  }
  const btn = $('#trialSubmit');
  btn.disabled = true;
  btn.textContent = '提交中…';
  setTimeout(() => {
    btn.textContent = '已预约 ✓';
    btn.style.background = '#16a34a';
    btn.style.boxShadow = '0 6px 0 #15803d';
    $('#trialSuccess').hidden = false;
    toast('🎉 试听预约成功');
    form.querySelectorAll('input,select').forEach((el) => { el.disabled = true; });
  }, 900);
});
form.addEventListener('input', (e) => {
  const f = e.target.closest('.field');
  if (f && f.classList.contains('invalid')) {
    f.classList.remove('invalid');
    const err = f.querySelector('.err');
    if (err) err.textContent = '';
  }
});

/* ---------- 校区 ---------- */
const CAMPUSES = [
  { name: '望京 SOHO 校区', addr: '朝阳区望京 SOHO T3 座 12 层 · 地铁 15 号线望京东站', open: '本周六 10:00 / 14:00 有试听场' },
  { name: '中关村创业大街校区', addr: '海淀区中关村创业大街 6 号楼 3 层 · 地铁 4 号线中关村站', open: '本周日 10:00 / 16:00 有试听场' },
  { name: '徐汇滨江校区', addr: '上海市徐汇区龙腾大道 2879 号 2 层 · 地铁 11 号线云锦路站', open: '本周六 14:00 / 16:30 有试听场' },
];
const campusList = $('#campusList');
const mapTip = $('#mapTip');
campusList.innerHTML = CAMPUSES.map((c, i) => `
  <div class="campus-item${i === 0 ? ' active' : ''}" data-campus="${i}" tabindex="0">
    <b>${c.name}</b>
    <span class="ci-addr">${c.addr}</span>
    <span class="ci-open">● ${c.open}</span>
  </div>`).join('');

function selectCampus(i) {
  $$('.campus-item').forEach((el) => el.classList.toggle('active', +el.dataset.campus === i));
  $$('.map-pin').forEach((el) => el.classList.toggle('active', +el.dataset.campus === i));
  const c = CAMPUSES[i];
  mapTip.hidden = false;
  mapTip.innerHTML = `<b>${c.name}</b><br>${c.addr}<br><span style="color:var(--green);font-weight:700">● ${c.open}</span>`;
}
campusList.addEventListener('click', (e) => {
  const item = e.target.closest('.campus-item');
  if (item) selectCampus(+item.dataset.campus);
});
$$('.map-pin').forEach((pin) => pin.addEventListener('click', () => selectCampus(+pin.dataset.campus)));
selectCampus(0);

/* ---------- 滚动显现 ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('visible');
    io.unobserve(en.target);
  });
}, { threshold: .12 });
$$('.reveal').forEach((el) => io.observe(el));

/* 初始渲染 */
moveInk(tabs[0]);
renderCourse('scratch');
setTimeout(() => moveInk($('.age-tab.active')), 300);
