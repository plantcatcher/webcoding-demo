/* ===== 方糖 CUBESUGAR · UI/UX 设计工作室 ===== */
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

/* ---------- 案例数据 ---------- */
/* mock 类型: phone-<screen>（手机）/ browser-<variant>（浏览器）/ ds（设计系统板） */
const CASES = [
  {
    id: 'xinfin', cat: 'app', bg: 'cm-bg1', mock: 'mp-finance',
    name: '薪薪金融 App 5.0 全量改版', tags: ['金融', 'App 改版'],
    desc: '理财超市信息过载，用户买基金靠「猜」。重构为「目标导向」的财富管理路径。',
    result: '+34%', resultLabel: '首页到购买转化率',
    client: '薪薪金融', duration: '8 周', year: '2025', pages: '86 页',
    process: {
      research: {
        title: '28 个访谈后，我们推翻了客户的初版需求',
        desc: '客户 initially 想要「更炫的理财超市」。但 12 场用户访谈 + 漏斗数据拆解显示：流失不是发生在「选品」，而是「看不懂风险等级」。真正的问题是信任，不是视觉。',
        points: ['12 场深度用户访谈 + 3 场内部 stakeholder 工作坊', '漏斗分析：68% 用户在风险测评页流失', '竞品走查 9 款，建立「信任设计」机会点矩阵'],
      },
      wireframe: {
        title: '把「超市货架」改成「理财向导」',
        desc: '线框阶段推了 4 版信息架构。最终方案砍掉了一级导航里的「超市」tab，改为按「活钱 / 稳健 / 进取」三个目标组织，风险测评从拦路页变成场景化引导。',
        points: ['4 轮线框评审，186 张线框图', '关键路径从 7 步压缩到 4 步', '5 位目标用户远程可用性测试，任务完成率 92%'],
      },
      hifi: {
        title: '金融产品的「可靠感」是可以被设计出来的',
        desc: '深蓝紫主色传递稳健，圆角收敛到 8px 保持专业感。数字全部换用等宽字体，涨跌红绿做了色盲友好校验。核心动效只有一处：资产总览的数字滚动——克制，但每天都有人看到。',
        points: ['112 个高保真页面 + 交互标注', '无障碍：色盲模式校验 + 字号放大 130% 不破版', 'Lottie 动效标注 14 处，开发还原度 97%'],
      },
    },
    results: [['+34%', '首页到购买转化'], ['-52%', '风险测评流失率'], ['4.8', 'AppStore 评分（5 万+）']],
  },
  {
    id: 'migrat', cat: 'web', bg: 'cm-bg4', mock: 'bb-travel',
    name: '候鸟旅行 · 定制游官网重构', tags: ['旅行', 'Web 产品'],
    desc: '定制游决策周期长。把「销售话术页」改造成「目的地灵感库 + 透明报价器」。',
    result: '+61%', resultLabel: '留资率提升',
    client: '候鸟旅行', duration: '6 周', year: '2025', pages: '42 页',
    process: {
      research: {
        title: '用户不缺目的地，缺的是「大概要多少钱」',
        desc: '调研发现定制游用户最大的心理障碍是价格不透明——「不敢问，怕被当冤大头」。原官网通篇情怀文案，唯一的报价入口藏在三级页面。',
        points: ['200 份问卷 + 8 场访谈，锁定「价格焦虑」为核心障碍', '客服录音分析：73% 咨询电话第一句问价格', '决策旅程地图：从种草到签约平均 23 天'],
      },
      wireframe: {
        title: '首页第一屏就给出价格锚点',
        desc: '新架构把「透明报价计算器」提升到首屏，目的地页按「适合谁 / 玩几天 / 花多少」三段式重组。线框在内部经历了激烈争论——销售团队担心报价透明会吓跑客户，我们用 AB 测试方案说服了他们。',
        points: ['目的地页三段式信息架构', '报价器前置到首屏，3 步出区间价', '顾问人设模块：真人照片 + 从业年限'],
      },
      hifi: {
        title: '编辑感旅行杂志风，大留白 + 大字标题',
        desc: '视觉走「杂志编辑部」路线：衬线大标题、跨栏图片、目的地手绘地图。报价器做成聊天式交互，降低表单的压迫感。移动端优先设计——71% 流量来自手机。',
        points: ['杂志网格系统 + 自定义衬线标题字', '聊天式报价器交互设计', '移动端首屏加载优化方案（LCP < 2s）'],
      },
    },
    results: [['+61%', '留资率提升'], ['3.2min', '平均停留时长翻倍'], ['-38%', '客服重复咨询量']],
  },
  {
    id: 'maitian', cat: 'system', bg: 'cm-bg6', mock: 'ds',
    name: '麦田课堂 · 全端设计系统', tags: ['教育', '设计系统'],
    desc: '三条业务线三套视觉，组件重复造轮子。一套系统统一 Web / App / 小程序。',
    result: '186 个', resultLabel: '标准化组件',
    client: '麦田课堂', duration: '10 周', year: '2024', pages: '系统级',
    process: {
      research: {
        title: '先盘点：同一个按钮居然有 17 种写法',
        desc: '组件审计是设计系统的第一步。我们把三条业务线的界面全部截图归档，发现仅「主按钮」就有 17 种变体，弹窗 23 种。团队一半的设计时间都花在重复劳动上。',
        points: ['全量界面审计：1200+ 张截图归档分类', '组件重复率统计：按钮 17 种 / 弹窗 23 种 / 表单 15 种', '与前端共建：token 命名体系对齐 CSS 变量'],
      },
      wireframe: {
        title: '先定规则，再画组件',
        desc: '设计系统的骨架不是组件库，而是设计原则与 token。先用两周确定色彩体系（功能色先于品牌色）、间距阶梯（4px 基数）、字阶（1.25 倍率），组件只是这些规则的组合。',
        points: ['设计 token 三层架构：全局 / 语义 / 组件', '4px 间距阶梯 + 1.25 字阶倍率', '深色模式 token 同步定义'],
      },
      hifi: {
        title: '186 个组件，每个都有「使用说明书」',
        desc: '每个组件不仅有多状态变体，还附带使用场景说明、错误用法示例、无障碍标注。文档直接写在 Figma 里，配合线上 Storybook。交付后设计师新需求评审时间缩短了 40%。',
        points: ['186 个组件 × 平均 8 种状态', '每个组件附「正确 / 错误」对照示例', 'Figma 变量 + Storybook 双端同步'],
      },
    },
    results: [['186', '标准化组件'], ['-40%', '需求评审时间'], ['3端', 'Web/App/小程序统一']],
  },
  {
    id: 'yuanqi', cat: 'app', bg: 'cm-bg2', mock: 'mp-food',
    name: '元气食谱 · 减脂餐 App 从 0 到 1', tags: ['健康', 'App 从 0 到 1'],
    desc: '创业团队第一版产品。MVP 策略：只做「拍照识热量 + 一周餐单」两个核心功能。',
    result: '12 万', resultLabel: '上线半年下载量',
    client: '元气食谱', duration: '6 周', year: '2024', pages: '58 页',
    process: {
      research: {
        title: '创始人想做 12 个功能，我们砍到 2 个',
        desc: '第一次需求会上创始人列了 12 个功能。通过用户旅程分析，我们发现减脂人群的核心闭环只有「吃了什么 → 知道多少卡 → 下顿怎么吃」。其余都是 V2 的事。',
        points: ['减脂人群旅程地图：3 个核心痛点时刻', 'MVP 功能优先级矩阵（价值 × 成本）', '种子用户群 50 人，全程参与验证'],
      },
      wireframe: {
        title: '拍照识热量必须三步内完成',
        desc: '核心功能的使用场景是「吃饭时」，可能单手操作。线框反复打磨拍照流程：打开 App → 大按钮拍照 → 识别结果确认，全程不超过三步，按钮热区全部在拇指可达区。',
        points: ['核心路径三步封顶的硬性原则', '单手操作热力图校验全部关键按钮', '识别失败的兜底流程设计'],
      },
      hifi: {
        title: '食物要有食欲，数据要有成就感',
        desc: '暖橙色系刺激食欲但不焦虑，热量数字大且带进度环。打卡完成时的彩带动效做了 5 版——最终选了最「轻」的一版，因为减脂人群不需要被过度刺激的羞耻感设计。',
        points: ['暖橙食欲色系 + 大字热量卡片', '反「羞耻感」设计原则贯穿全案', '打卡彩带动效 5 版迭代'],
      },
    },
    results: [['12万+', '半年下载量'], ['4.9', 'AppStore 评分'], ['41%', '次周留存（品类均值 25%）']],
  },
  {
    id: 'qingning', cat: 'app', bg: 'cm-bg3', mock: 'mp-health',
    name: '青柠健康 · 睡眠管理 App', tags: ['健康', 'App 改版'],
    desc: '深色系夜间界面设计。睡前场景下，每一个像素亮度都经过计算。',
    result: '+27%', resultLabel: '付费订阅转化',
    client: '青柠健康', duration: '5 周', year: '2025', pages: '44 页',
    process: {
      research: {
        title: '睡前 30 分钟，用户到底在怎么用这个 App？',
        desc: '我们通过日记法研究了 15 位用户的真实睡前场景：躺床上、关灯、单手、眼睛已经疲劳。结论是——这个场景下「少即是多」不是审美选择，是生理需求。',
        points: ['日记法研究：15 位用户 × 7 天睡前记录', '夜间使用场景亮度测试', '睡眠科学顾问参与信息设计评审'],
      },
      wireframe: {
        title: '核心屏只有一个按钮',
        desc: '睡前主屏最终版只有一个「开始睡眠」按钮和今夜的睡眠目标。统计、社区、课程全部退到二层。这是一次极其克制的信息架构练习。',
        points: ['主屏单按钮的激进方案', '所有次要功能退居二层的导航重构', '起夜场景：一键微光模式'],
      },
      hifi: {
        title: '用真实环境光传感器数据校准深色界面',
        desc: '不是简单反白。我们测量了真实卧室在熄灯后的环境亮度，把界面的最高亮度压到行业常见深色模式的一半。动效全部改用缓慢的呼吸节奏（4-6s 周期），与入睡心率同步。',
        points: ['界面峰值亮度校准到 0.5nit 级别', '呼吸节奏动效系统（4-6s 周期）', '圆环睡眠评分已成为品牌记忆点'],
      },
    },
    results: [['+27%', '付费订阅转化'], ['32min', '平均入睡时间缩短'], ['68%', '用户称「界面帮助放松」']],
  },
  {
    id: 'bear', cat: 'web', bg: 'cm-bg5', mock: 'bb-saas',
    name: '白熊物流 · SaaS 调度后台', tags: ['物流', 'B 端 SaaS'],
    desc: '调度员每天面对 8 小时的系统。效率优先：快捷键、批量操作、异常高亮。',
    result: '-44%', resultLabel: '单票处理时长',
    client: '白熊物流', duration: '7 周', year: '2024', pages: '96 页',
    process: {
      research: {
        title: '坐在调度员旁边看了三天，记了 40 页笔记',
        desc: 'B 端设计脱离现场就是耍流氓。我们驻场观察调度员的完整工作流，发现他们 70% 时间在处理「异常件」，但系统把异常信息埋在三级页面。真正的需求是「异常前置」而不是「界面美化」。',
        points: ['驻场观察 3 天 × 6 位调度员', '操作热力分析：找出 5 个高频低效路径', '异常处理流程的完整时间线还原'],
      },
      wireframe: {
        title: '为「扫一眼就做决定」而设计',
        desc: '调度员看单屏的时间平均只有 3 秒。线框阶段确立了「三色异常体系」：红色必须立即处理、黄色需要关注、灰色可以忽略。表格密度提供三档可调，老调度员用最密的一档。',
        points: ['三色异常优先级视觉体系', '表格密度三档可调', '全键盘操作流设计（F1-F12 快捷键）'],
      },
      hifi: {
        title: 'B 端也可以好看，但好看必须服务效率',
        desc: '浅灰冷色调降低长时间使用的视觉疲劳，品牌蓝只用在主行动按钮。地图大屏模式做了专门的投影适配。上线后调度员的学习成本几乎为零——因为每个界面都对应他们原来的心智模型。',
        points: ['低疲劳冷灰视觉体系', '地图调度大屏模式', '新旧系统对照迁移指南'],
      },
    },
    results: [['-44%', '单票处理时长'], ['0 培训', '调度员零培训上手'], ['99.2%', '系统月活跃度']],
  },
];
const CAT_NAMES = { app: 'App 设计', web: '网页产品', system: '设计系统' };

/* ---------- 案例 mockup 渲染 ---------- */
function mockHTML(c, big = false) {
  if (c.mock === 'ds') {
    return `<div class="mock-scale"><div class="ds-board">
      <div class="ds-swatches"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="ds-row"><span class="ds-btn1"></span><span class="ds-btn2"></span></div>
      <div class="ds-input"></div>
      <div class="ds-type"><b>Aa 思源黑体</b><br>12 / 14 / 16 / 20 / 28</div>
    </div></div>`;
  }
  if (c.mock.startsWith('mp-')) {
    return `<div class="mock-scale"><div class="mini-phone"><div class="mp-screen ${c.mock}"></div></div></div>`;
  }
  // browser
  const rows = c.mock === 'bb-travel' ? '<div class="bb-rows"><i></i><i></i></div>' : '<div class="bb-cards"><i></i><i></i><i></i></div>';
  return `<div class="mock-scale"><div class="browser ${c.mock}">
    <div class="br-top"><i></i><i></i><i></i><span class="br-url"></span></div>
    <div class="br-body"></div>${rows}
  </div></div>`;
}

/* ---------- 案例网格 ---------- */
let caseCat = 'all';
function renderCases() {
  const list = CASES.filter((c) => caseCat === 'all' || c.cat === caseCat);
  $('#caseGrid').innerHTML = list.map((c) => `
    <article class="case-card" data-id="${c.id}">
      <div class="cc-mock ${c.bg}">${mockHTML(c)}</div>
      <div class="cc-body">
        <div class="cc-tags">${c.tags.map((t) => `<span>${t}</span>`).join('')}<span>${CAT_NAMES[c.cat]}</span></div>
        <h3>${c.name}</h3>
        <p class="cc-desc">${c.desc}</p>
        <div class="cc-result"><b>${c.result}</b><span>${c.resultLabel}</span><span class="cc-arrow">→</span></div>
      </div>
    </article>`).join('');
}
$('#caseChips').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  $$('#caseChips .chip').forEach((x) => x.classList.toggle('active', x === chip));
  caseCat = chip.dataset.cat;
  renderCases();
});

/* ---------- 案例详情 ---------- */
const overlay = $('#overlay');
const caseModal = $('#caseModal');
function wireframeViz() {
  return `<div class="cmv-wire"><div class="wf"></div><div class="wf w2"></div><div class="wf"></div></div>`;
}
function researchViz() {
  const notes = ['用户说：看不懂风险等级', '漏斗在第 3 步流失', '想要有人情味的服务', '价格！价格！价格！', '竞品都太复杂', '手机上操作为主', '信任是第一位的', '别让我思考'];
  return `<div class="cmv-notes">${notes.map((n) => `<span>${n}</span>`).join('')}</div>`;
}
function hifiViz(c) {
  return mockHTML(c, true);
}
function openCase(c) {
  const stages = [
    { key: 'research', label: '① 调研', viz: researchViz() },
    { key: 'wireframe', label: '② 线框', viz: wireframeViz() },
    { key: 'hifi', label: '③ 高保真', viz: hifiViz(c) },
  ];
  $('#cmBody').innerHTML = `
    <div class="cm-hero ${c.bg}">${mockHTML(c, true)}</div>
    <p class="cm-kicker">${c.tags.join(' · ')} / ${CAT_NAMES[c.cat]}</p>
    <h3 class="cm-title">${c.name}</h3>
    <div class="cm-meta">
      <div>客户<b>${c.client}</b></div>
      <div>周期<b>${c.duration}</b></div>
      <div>年份<b>${c.year}</b></div>
      <div>规模<b>${c.pages}</b></div>
    </div>
    <div class="cm-tabs" role="tablist">
      ${stages.map((s, i) => `<button class="cm-tab${i === 0 ? ' active' : ''}" data-stage="${s.key}" role="tab">${s.label}</button>`).join('')}
    </div>
    ${stages.map((s, i) => {
      const p = c.process[s.key];
      return `<div class="cm-stage${i === 0 ? ' active' : ''}" data-stage="${s.key}">
        <div class="cm-stage-grid">
          <div>
            <h4>${p.title}</h4>
            <p>${p.desc}</p>
            <ul class="cm-points">${p.points.map((x) => `<li>${x}</li>`).join('')}</ul>
          </div>
          <div class="cm-visual">${s.viz}</div>
        </div>
      </div>`;
    }).join('')}
    <div class="cm-results">
      ${c.results.map(([b, l]) => `<div class="cm-result"><b>${b}</b><span>${l}</span></div>`).join('')}
    </div>`;
  caseModal.hidden = false;
  requestAnimationFrame(() => caseModal.classList.add('open'));
  showOverlay();
  document.body.classList.add('locked');
  // tab 切换
  $$('.cm-tab', caseModal).forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('.cm-tab', caseModal).forEach((t) => t.classList.toggle('active', t === tab));
      $$('.cm-stage', caseModal).forEach((st) => st.classList.toggle('active', st.dataset.stage === tab.dataset.stage));
    });
  });
}
$('#caseGrid').addEventListener('click', (e) => {
  const card = e.target.closest('.case-card');
  if (!card) return;
  const c = CASES.find((x) => x.id === card.dataset.id);
  if (c) openCase(c);
});
function showOverlay() {
  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add('show'));
}
function hideLayers() {
  caseModal.classList.remove('open');
  setTimeout(() => { caseModal.hidden = true; }, 280);
  overlay.classList.remove('show');
  setTimeout(() => { overlay.hidden = true; }, 300);
  document.body.classList.remove('locked');
}
$('#cmClose').addEventListener('click', hideLayers);
overlay.addEventListener('click', hideLayers);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideLayers(); });

/* ---------- 报价计算器 ---------- */
const calc = { type: 'app', base: 8, pages: 20, mult: 1, fee: 1, feeLabel: '标准工期', typeLabel: '移动 App', levelLabel: '品牌定制' };
let shownPrice = 0;

function computePrice() {
  // 基础价 + 页面超出部分按页计费 + 系数
  const perPage = { app: 0.32, web: 0.26, mini: 0.22, system: 0.18 }[calc.type];
  const included = { app: 15, web: 15, mini: 12, system: 0 }[calc.type];
  const extraPages = Math.max(0, calc.pages - included);
  let price = (calc.base + extraPages * perPage) * calc.mult * calc.fee;
  price = Math.round(price * 10) / 10;
  return price;
}
function renderCalc(bump = true) {
  const price = computePrice();
  const lo = Math.round(price * 0.85 * 10) / 10;
  const hi = Math.round(price * 1.2 * 10) / 10;
  $('#calcRange').innerHTML = `参考区间 <b>¥${lo}万 — ¥${hi}万</b>（视需求复杂度浮动）`;
  const perPage = { app: 0.32, web: 0.26, mini: 0.22, system: 0.18 }[calc.type];
  const included = { app: 15, web: 15, mini: 12, system: 0 }[calc.type];
  const extraPages = Math.max(0, calc.pages - included);
  const rows = [
    [`${calc.typeLabel} · 基础价`, `¥${calc.base}万`],
    [`超出 ${calc.pages > included ? extraPages : 0} 页 × ¥${perPage}万`, `¥${Math.round(extraPages * perPage * 100) / 100}万`],
    [`设计要求 · ${calc.levelLabel}`, `× ${calc.mult}`],
    [`工期 · ${calc.feeLabel}`, `× ${calc.fee}`],
  ];
  $('#calcBreakdown').innerHTML = rows.map(([k, v]) => `<div class="cr-line"><span>${k}</span><span>${v}</span></div>`).join('')
    + `<div class="cr-line total"><span>预估合计</span><span>¥${price}万</span></div>`;
  // 数字滚动
  const el = $('#calcPrice');
  if (reduced) { el.textContent = price; return; }
  const from = shownPrice, to = price;
  if (from !== to && bump) {
    const wrap = $('.cr-price');
    wrap.classList.remove('bump');
    void wrap.offsetWidth;
    wrap.classList.add('bump');
    const t0 = performance.now();
    (function tick(t) {
      const k = Math.min(1, (t - t0) / 500);
      const v = from + (to - from) * (1 - Math.pow(1 - k, 3));
      el.textContent = Math.round(v * 10) / 10;
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  } else {
    el.textContent = price;
  }
  shownPrice = price;
}
$('#calcTypes').addEventListener('click', (e) => {
  const btn = e.target.closest('.ctype');
  if (!btn) return;
  $$('.ctype').forEach((b) => b.classList.toggle('active', b === btn));
  calc.type = btn.dataset.type;
  calc.base = +btn.dataset.base;
  calc.typeLabel = btn.textContent.trim().split('¥')[0].trim();
  renderCalc();
});
$('#calcLevels').addEventListener('click', (e) => {
  const btn = e.target.closest('.clevel');
  if (!btn) return;
  $$('.clevel').forEach((b) => b.classList.toggle('active', b === btn));
  calc.mult = +btn.dataset.mult;
  calc.levelLabel = btn.querySelector('b').textContent;
  renderCalc();
});
$('#calcSpeed').addEventListener('click', (e) => {
  const btn = e.target.closest('.cspeed');
  if (!btn) return;
  $$('.cspeed').forEach((b) => b.classList.toggle('active', b === btn));
  calc.fee = +btn.dataset.fee;
  calc.feeLabel = btn.textContent.trim().split('·')[1]?.trim().split(/（|\+|-/)[0] || btn.textContent;
  calc.feeLabel = { '1.3': '加急', '1': '标准', '0.9': '从容' }[btn.dataset.fee];
  renderCalc();
});
const range = $('#pagesRange');
range.addEventListener('input', () => {
  calc.pages = +range.value;
  $('#pagesOut').textContent = `${calc.pages} 页`;
  const pct = ((calc.pages - 5) / (120 - 5)) * 100;
  range.style.setProperty('--fill', pct + '%');
  renderCalc(false);
  // 拖动时价格即时更新（无 bump 动画）
  const price = computePrice();
  $('#calcPrice').textContent = price;
  shownPrice = price;
  // 但明细同步
  renderCalc(false);
});
// 初始化滑杆填充
range.style.setProperty('--fill', ((20 - 5) / 115) * 100 + '%');

/* ---------- Hero 手机屏幕轮播 ---------- */
const screens = $$('#heroScreen .scr');
let scrIdx = 0;
if (!reduced && screens.length) {
  setInterval(() => {
    scrIdx = (scrIdx + 1) % screens.length;
    screens.forEach((s, i) => s.classList.toggle('active', i === scrIdx));
  }, 3200);
}

/* ---------- logo 墙：复制一份实现无缝滚动 ---------- */
const track = $('#marqueeTrack');
track.innerHTML += track.innerHTML;

/* ---------- 数字滚动 ---------- */
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    countIO.unobserve(en.target);
    const el = en.target, target = +el.dataset.count;
    if (reduced) { el.textContent = target; return; }
    const t0 = performance.now();
    (function tick(t) {
      const k = Math.min(1, (t - t0) / 1300);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: .5 });
$$('[data-count]').forEach((el) => countIO.observe(el));

/* ---------- 联系表单 ---------- */
$('#contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#cName'), mail = $('#cMail'), msg = $('#cMsg');
  let ok = true;
  const check = (input, errEl, valid, msgText) => {
    errEl.textContent = valid ? '' : msgText;
    input.closest('.cfield').classList.toggle('invalid', !valid);
    if (!valid) ok = false;
  };
  check(name, $('#errCName'), name.value.trim().length >= 2, '称呼至少两个字');
  check(mail, $('#errCMail'), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim()), '请填写正确的邮箱');
  check(msg, $('#errCMsg'), msg.value.trim().length >= 10, '多写两句吧，至少 10 个字');
  if (!ok) return;
  const btn = $('#cSubmit');
  btn.disabled = true;
  btn.textContent = '发送中…';
  setTimeout(() => {
    btn.textContent = '发送 · 预约 30 分钟聊聊';
    btn.disabled = false;
    $('#cSuccess').hidden = false;
    toast('已收到你的预约（演示）');
    e.target.reset();
  }, 900);
});

/* ---------- 导航 / 滚动显现 / 汉堡 ---------- */
addEventListener('scroll', () => $('#siteHeader').classList.toggle('scrolled', scrollY > 8), { passive: true });
const burger = $('#burger'), mobileNav = $('#mobileNav');
burger.addEventListener('click', () => mobileNav.classList.toggle('open'));
$$('#mobileNav a').forEach((a) => a.addEventListener('click', () => mobileNav.classList.remove('open')));

const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('visible');
    io.unobserve(en.target);
  });
}, { threshold: .12 });
$$('.reveal').forEach((el) => io.observe(el));

/* ---------- 初始化 ---------- */
renderCases();
renderCalc(false);
