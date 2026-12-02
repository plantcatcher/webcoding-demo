// 星桥集团 · 新员工高效沟通工作坊 PPTX（10 页，清新教学卡片风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: 'FFFFFF', ink: '173133', muted: '5C7270',
  teal: '0D9488', tealDeep: '0F766E', tealInk: '0D5A54', tealMid: '14B8A6',
  tealSoft: 'E6F6F3', tealLine: 'C8ECE5', panel: 'F3FAF7',
  yellow: 'FBBF24', yellowSoft: 'FDF3D7', yellowInk: '92610A',
  red: 'E2604F', redSoft: 'FDECEA', line: 'DCEBE6',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '企业培训课件';
  pptx.title = '星桥集团 · 新员工高效沟通工作坊';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN',
  };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.bg };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei',
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const card = (s, x, y, w, h, fill = 'FFFFFF', lineColor = C.line) =>
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, rectRadius: 0.12,
      fill: { color: fill }, line: { color: lineColor, width: 1 },
    });
  const eyebrow = (s, label) =>
    txt(s, label, 0.75, 0.4, 6.4, 0.34, { fontSize: 11, color: C.tealDeep, bold: true, charSpacing: 2, fill: { color: C.tealSoft } });
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.75, 0.85, 11.8, 0.72, { fontSize: 28, bold: true });
  };
  const num = (s, n) =>
    txt(s, `${String(n).padStart(2, '0')} / 10`, 12.0, 7.05, 1.0, 0.25, { fontSize: 9, color: '9DBBB4', align: 'right' });

  // 1 封面
  {
    const s = slide();
    // 柔和的装饰圆斑
    s.addShape(pptx.ShapeType.ellipse, { x: 10.3, y: -2.0, w: 5.2, h: 5.2, fill: { color: 'EAF6F2' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: -1.6, y: 4.9, w: 4.4, h: 4.4, fill: { color: 'FDF4DC' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 10.8, y: 5.2, w: 1.6, h: 1.6, fill: { type: 'none' }, line: { color: '9FD8CC', width: 1.5, dashType: 'dash' } });
    txt(s, '星', 0.75, 0.6, 0.42, 0.42, { fontSize: 16, bold: true, color: 'FFFFFF', fill: { color: C.teal }, align: 'center' });
    txt(s, '星桥集团  HUMAN RESOURCES · 企业内训', 1.3, 0.63, 7, 0.36, { fontSize: 13, bold: true });
    txt(s, '内训课程 · 第 12 期', 0.75, 1.7, 8, 0.4, { fontSize: 13, color: C.tealDeep, charSpacing: 4, bold: true });
    txt(s, '新员工', 0.75, 2.25, 11.5, 1.1, { fontSize: 46, bold: true });
    s.addText([
      { text: '高效沟通工作坊', options: { color: C.teal } },
      { text: '  ▁▁▁▁', options: { color: C.yellow, bold: true } },
    ], { x: 0.75, y: 3.35, w: 11.5, h: 1.1, fontSize: 46, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, '从「说清楚」到「说到位」· 一场带练习的沟通课', 0.75, 4.55, 10, 0.4, { fontSize: 16, color: C.muted });
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 5.25, w: 11.8, h: 0, line: { color: C.tealLine, width: 1.5, dashType: 'dash' } });
    [['讲师', '何老师 · 组织发展部'], ['课程时长', '3 小时 · 含演练'], ['适合人群', '入职 6 个月内新员工']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 4.0, 5.5, 3.8, 0.3, { fontSize: 11, color: C.muted });
      txt(s, v, 0.75 + i * 4.0, 5.85, 3.8, 0.45, { fontSize: 17, bold: true, color: C.tealInk });
    });
    num(s, 1);
  }

  // 2 课程地图
  {
    const s = slide(); head(s, 'COURSE MAP', '今天这 3 小时，我们这样走');
    const mods = [
      ['01', '🧭', '看见问题', '沟通失败的三个典型误区，先找到自己常踩的坑。', '09:00 – 09:35', C.teal],
      ['02', '🪜', '核心模型', '学习「沟通四步法」，一套什么场合都能套用的表达结构。', '09:35 – 10:30', C.yellow],
      ['03', '🎭', '场景演练', '向上汇报 + 跨部门协作，两大高频场景实战练习。', '10:30 – 11:30', C.teal],
      ['04', '🧰', '带走工具', '30 天行动清单与推荐书单，课后持续练，才算学会。', '11:30 – 12:00', C.yellow],
    ];
    mods.forEach(([n, icon, t, d, time, color], i) => {
      const x = 0.75 + i * 3.05, y = 1.95, w = 2.8, h = 3.5;
      card(s, x, y, w, h);
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.3, y, w: w - 0.6, h: 0.09, rectRadius: 0.04, fill: { color }, line: { type: 'none' } });
      txt(s, n, x + 1.55, y + 0.22, 1.1, 0.7, { fontSize: 30, bold: true, color: 'E7F0ED', align: 'right' });
      txt(s, icon, x + 0.28, y + 0.35, 1, 0.6, { fontSize: 26 });
      txt(s, t, x + 0.28, y + 1.05, w - 0.56, 0.45, { fontSize: 17, bold: true });
      txt(s, d, x + 0.28, y + 1.6, w - 0.56, 1.15, { fontSize: 11, color: C.muted, valign: 'top', lineSpacing: 16 });
      txt(s, time, x + 0.28, y + 2.85, 1.7, 0.36, { fontSize: 10, bold: true, color: C.tealDeep, fill: { color: C.tealSoft }, align: 'center' });
    });
    card(s, 0.75, 5.85, 11.8, 0.8, C.tealSoft, C.tealLine);
    txt(s, '💡 今天的课堂规则：少听多练 —— 每个模块结束，都有你开口的环节。', 1.05, 6.02, 11.2, 0.5, { fontSize: 14, color: C.tealInk });
    num(s, 2);
  }

  // 3 为什么沟通会失败
  {
    const s = slide(); head(s, 'MODULE 1 · 看见问题', '为什么沟通会失败：三个高频误区');
    const mis = [
      ['🗣️', '只顾自己说', '默认对方知道背景，张嘴就是结论和细节，对方跟不上也接不住。', '自检：上次汇报，你铺垫了多久？', '超过 3 分钟还没进入重点，大概率在说给自己听。'],
      ['🙊', '不敢问', '怕显得不专业，遇到含糊的要求不敢确认，靠猜执行，返工率极高。', '自检：这周有没有「我以为」？', '「我以为您要的是……」后面跟着的，往往是返工。'],
      ['⛓️', '消息断裂', '口头答应、群里随手一说就以为传达到了，实际没人对结果负责。', '自检：重要事项有留痕吗？', '会后 10 分钟内的一行确认，能省下十倍的解释。'],
    ];
    mis.forEach(([icon, t, d, qb, qa], i) => {
      const x = 0.75 + i * 4.05, y = 1.9, w = 3.8, h = 4.35;
      card(s, x, y, w, h);
      txt(s, icon, x + 0.3, y + 0.28, 1, 0.6, { fontSize: 26 });
      txt(s, t, x + 0.3, y + 0.95, w - 0.6, 0.45, { fontSize: 18, bold: true });
      txt(s, d, x + 0.3, y + 1.5, w - 0.6, 1.0, { fontSize: 11.5, color: C.muted, valign: 'top', lineSpacing: 16 });
      // 便签纸
      card(s, x + 0.3, y + 2.62, w - 0.6, 1.42, C.yellowSoft, 'F2D98D');
      // 顶部胶带
      s.addShape(pptx.ShapeType.roundRect, { x: x + w / 2 - 0.42, y: y + 2.5, w: 0.84, h: 0.2, rectRadius: 0.05, fill: { color: 'F6D477', transparency: 25 }, line: { type: 'none' } });
      txt(s, qb, x + 0.5, y + 2.78, w - 1.0, 0.55, { fontSize: 11, bold: true, color: C.yellowInk, valign: 'top' });
      txt(s, qa, x + 0.5, y + 3.34, w - 1.0, 0.6, { fontSize: 10, color: '8A7A54', valign: 'top', lineSpacing: 14 });
    });
    num(s, 3);
  }

  // 4 沟通四步法
  {
    const s = slide(); head(s, 'MODULE 2 · 核心模型', '沟通四步法：把「说」变成「送达」');
    const steps = [
      ['1', '目的先行', '一句话说清「我要什么」：寻求决策、同步进度，还是请求支持。', '开场 30 秒黄金位', C.teal],
      ['2', '背景对齐', '补上对方缺的上下文：数据、时间线、相关人，不假设对方都记得。', '只给必要的，不给全部', C.tealDeep],
      ['3', '方案与影响', '给出建议方案，说清收益与代价，让听的人做选择题而不是问答题。', '带 2 个方案，不做甩锅人', C.tealMid],
      ['4', '行动收口', '确认下一步：谁、在什么时间、交付什么，当场复述，会后留痕。', '不口头散场', C.yellow],
    ];
    steps.forEach(([n, t, d, hint, color], i) => {
      const x = 0.75 + i * 3.05, y = 1.95, w = 2.72, h = 3.3;
      card(s, x, y, w, h);
      s.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.09, fill: { color }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.3, y: y + 0.3, w: 0.62, h: 0.62, fill: { color: color === C.yellow ? C.yellow : C.teal }, line: { type: 'none' } });
      txt(s, n, x + 0.3, y + 0.3, 0.62, 0.62, { fontSize: 18, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, t, x + 0.3, y + 1.1, w - 0.6, 0.42, { fontSize: 16, bold: true });
      txt(s, d, x + 0.3, y + 1.62, w - 0.6, 1.05, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacing: 15 });
      txt(s, hint, x + 0.3, y + 2.78, w - 0.6, 0.36, { fontSize: 9.5, bold: true, color: C.yellowInk, fill: { color: C.yellowSoft }, align: 'center' });
      if (i < 3) txt(s, '›', x + 2.72, y + 1.3, 0.33, 0.7, { fontSize: 26, bold: true, color: C.tealLine, align: 'center' });
    });
    card(s, 0.75, 5.75, 11.8, 0.8, C.tealSoft, C.tealLine);
    txt(s, '🎯 判断一次沟通是否成功，只看一件事：对方接下来能不能直接行动。', 1.05, 5.92, 11.2, 0.5, { fontSize: 14, color: C.tealInk });
    num(s, 4);
  }

  // 5 场景演练一：向上汇报
  {
    const s = slide(); head(s, 'MODULE 3 · 场景演练一', '向上汇报：同一件事，两种说法');
    // 左：低效
    card(s, 0.75, 1.9, 5.75, 4.65, C.panel);
    txt(s, '✗ 常见但低效的说法', 1.05, 2.12, 3, 0.36, { fontSize: 12, bold: true, color: C.red, fill: { color: C.redSoft }, align: 'center' });
    card(s, 1.05, 2.7, 5.15, 1.95, 'FFFFFF');
    txt(s, '王经理，那个项目……有点问题。就是供应商那边好像进度慢了，我上周问过他们一次，他们说要排期，然后这周还没回我。我有点担心，不知道会不会影响上线……您看怎么办？', 1.3, 2.85, 4.65, 1.65, { fontSize: 11.5, valign: 'top', lineSpacing: 16 });
    txt(s, '❌ 问题不清：什么是「有点问题」？\n❌ 没有方案：把问答题抛给经理\n❌ 没有收口：沟通在这里就断了', 1.05, 4.95, 5.2, 1.4, { fontSize: 11, color: C.muted, valign: 'top', lineSpacing: 19 });
    // 右：高效
    card(s, 6.8, 1.9, 5.75, 4.65, C.panel);
    txt(s, '✓ 套用四步法的说法', 7.1, 2.12, 3, 0.36, { fontSize: 12, bold: true, color: C.tealDeep, fill: { color: C.tealSoft }, align: 'center' });
    card(s, 7.1, 2.7, 5.15, 1.95, C.teal, C.teal);
    s.addText([
      { text: '王经理，想和您对一下 A 项目的排期决策，预计 2 分钟。\n', options: {} },
      { text: '背景：', options: { bold: true, color: C.yellowSoft } },
      { text: '供应商交付延迟 4 天，会影响联调窗口。\n', options: {} },
      { text: '方案：', options: { bold: true, color: C.yellowSoft } },
      { text: '一是加派 2 名测试并行；二是砍掉非核心功能保上线。\n', options: {} },
      { text: '建议选方案一，您看是否同意？', options: { bold: true, color: C.yellowSoft } },
      { text: '确认后我今天 17 点前下发调整后的排期。', options: {} },
    ], { x: 7.35, y: 2.85, w: 4.65, h: 1.65, fontSize: 11, color: 'EAFCFA', fontFace: 'Microsoft YaHei', valign: 'top', margin: 0, lineSpacing: 16 });
    txt(s, '✓ 目的先行：2 分钟 + 要什么决策\n✓ 带方案：选择题代替问答题\n✓ 行动收口：明确时间、明确动作', 7.1, 4.95, 5.2, 1.4, { fontSize: 11, color: C.tealInk, valign: 'top', lineSpacing: 19 });
    num(s, 5);
  }

  // 6 场景演练二：跨部门协作
  {
    const s = slide(); head(s, 'MODULE 3 · 场景演练二', '跨部门协作：先听懂对方的世界');
    const roles = [
      ['市', '市场部', 'KPI：声量 · 线索量', '「传播节奏快，热点不等人，最怕流程卡住错过窗口期。」', 'EBA02E'],
      ['研', '研发部', 'KPI：稳定 · 交付质量', '「需求一变再变，最后背锅的是研发的代码和排期。」', C.teal],
      ['财', '财务部', 'KPI：合规 · 预算控制', '「不是不配合，而是手续必须齐全，金额必须有出处。」', '5B8FC0'],
    ];
    roles.forEach(([ch, name, kpi, voice, color], i) => {
      const x = 0.75 + i * 4.05, y = 1.9, w = 3.8, h = 2.15;
      card(s, x, y, w, h);
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.25, y: y + 0.25, w: 0.62, h: 0.62, rectRadius: 0.1, fill: { color }, line: { type: 'none' } });
      txt(s, ch, x + 0.25, y + 0.25, 0.62, 0.62, { fontSize: 18, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, name, x + 1.0, y + 0.2, w - 1.3, 0.4, { fontSize: 15, bold: true });
      txt(s, kpi, x + 1.0, y + 0.6, w - 1.3, 0.32, { fontSize: 10.5, bold: true, color: C.tealDeep });
      card(s, x + 0.25, y + 1.05, w - 0.5, 0.85, C.panel, C.panel);
      txt(s, voice, x + 0.4, y + 1.15, w - 0.8, 0.65, { fontSize: 10.5, color: C.muted, italic: true, valign: 'top', lineSpacing: 15 });
    });
    // 话术三段式
    card(s, 0.75, 4.35, 11.8, 2.15, 'FFFFFF', C.tealLine);
    txt(s, '🪄 协作话术三段式', 1.05, 4.55, 4, 0.4, { fontSize: 14, bold: true, color: C.tealDeep });
    const flow = [
      ['先讲共同目标', '「我们都想让新品 618 前上线……」'],
      ['再说我方需要的支持', '「需要研发本周五前确认接口排期」'],
      ['最后给可行性与感谢', '「如果排期紧，我们可以缩减范围，辛苦了」'],
    ];
    flow.forEach(([t, d], i) => {
      const x = 1.05 + i * 3.95, y = 5.15, w = 3.5, h = 1.1;
      card(s, x, y, w, h, C.tealSoft, C.tealSoft);
      txt(s, t, x + 0.22, y + 0.12, w - 0.44, 0.36, { fontSize: 12, bold: true, color: C.tealInk });
      txt(s, d, x + 0.22, y + 0.5, w - 0.44, 0.55, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacing: 13 });
      if (i < 2) txt(s, '→', x + 3.5, y + 0.3, 0.42, 0.5, { fontSize: 18, bold: true, color: C.teal, align: 'center' });
    });
    num(s, 6);
  }

  // 7 课堂练习
  {
    const s = slide(); head(s, 'WORKSHOP · 动手时间', '课堂练习：三道思考题');
    txt(s, '⏱️ 小组讨论 · 5 分钟', 0.75, 1.62, 3.2, 0.42, { fontSize: 13, bold: true, color: C.yellowInk, fill: { color: C.yellowSoft }, align: 'center' });
    const quiz = [
      ['Q1', '领导说「这个方案再优化一下」，你会用什么句式确认他到底想要什么？请写出一句话。', '提示：用四步法第 1 步「目的先行」反问回去'],
      ['Q2', '你想请数据组帮忙跑一张报表，但他们手头排满了需求。你会怎么开口，让对方愿意帮你？', '提示：先讲共同目标，再说支持方式'],
      ['Q3', '你在群里通知了开会时间，但只有一半人到场。问题出在哪一步？下次你会加什么动作？', '提示：想想「行动收口」缺了什么'],
    ];
    quiz.forEach(([n, q, tip], i) => {
      const x = 0.75 + i * 4.05, y = 2.3, w = 3.8, h = 3.45;
      card(s, x, y, w, h);
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.28, y: y + 0.28, w: 0.62, h: 0.55, rectRadius: 0.1, fill: { color: C.teal }, line: { type: 'none' } });
      txt(s, n, x + 0.28, y + 0.28, 0.62, 0.55, { fontSize: 13, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, q, x + 0.28, y + 1.0, w - 0.56, 1.55, { fontSize: 12, bold: true, valign: 'top', lineSpacing: 17 });
      txt(s, tip, x + 0.28, y + 2.72, w - 0.56, 0.5, { fontSize: 9.5, color: C.yellowInk, fill: { color: C.yellowSoft }, align: 'center' });
    });
    txt(s, '每组派 1 位代表分享，其余组补充 —— 说错了没关系，课堂就是用来试错的。', 0.75, 6.15, 11.8, 0.4, { fontSize: 12.5, color: C.muted, align: 'center' });
    num(s, 7);
  }

  // 8 常见问答 FAQ
  {
    const s = slide(); head(s, 'Q & A · 高频疑问', '新员工最常问的四个沟通问题');
    const faqs = [
      ['领导很忙，我什么时候找他最合适？', '找他的「决策窗口」而不是「空闲时间」：提前用一行字预约（「关于 X，有 2 个方案想请您定，需要 5 分钟」），让他知道你要什么、花多久。'],
      ['对方迟迟不回消息，催还是不催？', '催，但要带上下文地催：复述事项 + 截止时间 + 一句「如果这周排不开，请告诉我，我来协调」—— 把台阶递过去，比催促本身更有用。'],
      ['会上被突然提问，没准备怎么办？', '先复述问题确认理解，再给边界内的答案：「这个问题我确认一下数据，今天 17 点前回复您」—— 诚实的时间承诺，好过现场硬答。'],
      ['跨部门对方案有分歧，谁来拍板？', '不写「谁都不服」的结论，而是把分歧点列成对比表，带着各自的理由升级给双方共同的上一级决策 —— 升级不是告状，是推进。'],
    ];
    faqs.forEach(([q, a], i) => {
      const y = 1.85 + i * 1.22, x = 0.75, w = 11.8, h = 1.08;
      card(s, x, y, w, h);
      txt(s, q, x + 0.3, y + 0.12, w - 1.1, 0.38, { fontSize: 13.5, bold: true });
      s.addShape(pptx.ShapeType.ellipse, { x: x + w - 0.62, y: y + 0.14, w: 0.34, h: 0.34, fill: { color: C.tealSoft }, line: { type: 'none' } });
      txt(s, '+', x + w - 0.62, y + 0.13, 0.34, 0.34, { fontSize: 13, bold: true, color: C.tealDeep, align: 'center' });
      s.addShape(pptx.ShapeType.rect, { x: x + 0.3, y: y + 0.58, w: 0.04, h: 0.36, fill: { color: C.tealLine }, line: { type: 'none' } });
      txt(s, a, x + 0.5, y + 0.52, w - 0.95, 0.5, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    num(s, 8);
  }

  // 9 课后行动清单
  {
    const s = slide(); head(s, 'ACTION · 课后 30 天', '把课堂搬回工位：行动清单');
    const cks = [
      ['每次发消息前，先写一句「我要什么」', '即日起 · 每日'],
      ['向上汇报练习四步法：至少实战 3 次并复盘', '第 1 – 2 周'],
      ['重要沟通后 10 分钟内，用一行字复述确认', '即日起 · 每日'],
      ['约一位跨部门伙伴喝咖啡，了解对方的 KPI 与痛点', '第 3 – 4 周'],
    ];
    cks.forEach(([t, when], i) => {
      const y = 1.95 + i * 1.05, x = 0.75, w = 7.2, h = 0.9;
      card(s, x, y, w, h);
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.25, y: y + 0.27, w: 0.36, h: 0.36, rectRadius: 0.07, fill: { color: 'FFFFFF' }, line: { color: C.teal, width: 1.5 } });
      txt(s, '✓', x + 0.25, y + 0.27, 0.36, 0.36, { fontSize: 12, bold: true, color: C.teal, align: 'center' });
      txt(s, t, x + 0.8, y + 0.12, w - 1.1, 0.4, { fontSize: 12.5, bold: true });
      txt(s, when, x + 0.8, y + 0.5, 1.7, 0.28, { fontSize: 9.5, bold: true, color: C.tealDeep, fill: { color: C.tealSoft }, align: 'center' });
    });
    // 推荐阅读
    card(s, 8.25, 1.95, 4.3, 4.3, C.panel, C.tealLine);
    txt(s, '📚 推荐阅读', 8.55, 2.2, 3.5, 0.42, { fontSize: 15, bold: true });
    [['《关键对话》', '高压下的沟通技巧'], ['《非暴力沟通》', '区分观察与评论'], ['《金字塔原理》', '结构化表达入门']].forEach(([b, d], i) => {
      const y = 2.78 + i * 0.85;
      txt(s, b, 8.55, y, 3.6, 0.36, { fontSize: 12.5, bold: true });
      txt(s, d, 8.55, y + 0.36, 3.6, 0.3, { fontSize: 10, color: C.muted });
    });
    txt(s, '完成后在内训平台打卡，HR 会追踪 30 天进展 📈', 8.55, 5.45, 3.7, 0.55, { fontSize: 10.5, color: C.tealInk, fill: { color: C.tealSoft }, align: 'center' });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    s.addShape(pptx.ShapeType.ellipse, { x: 10.3, y: -2.0, w: 5.2, h: 5.2, fill: { color: 'EAF6F2' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: -1.6, y: 4.9, w: 4.4, h: 4.4, fill: { color: 'FDF4DC' }, line: { type: 'none' } });
    txt(s, 'SEE YOU AT WORK', 0.75, 0.95, 8, 0.4, { fontSize: 12, color: C.tealDeep, charSpacing: 4, bold: true });
    s.addText([
      { text: '好好说话，', options: { color: C.ink } },
      { text: '就是竞争力', options: { color: C.teal } },
    ], { x: 0.75, y: 1.5, w: 11.5, h: 1.15, fontSize: 42, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 3.0, w: 11.8, h: 0, line: { color: C.tealLine, width: 1.5, dashType: 'dash' } });
    // 假二维码占位：马赛克拼块
    const qx = 0.75, qy = 3.45, qw = 1.9;
    card(s, qx, qy, qw, qw, 'FFFFFF', C.line);
    const cells = [
      [0.15, 0.15], [0.4, 0.15], [0.9, 0.15], [1.4, 0.15],
      [0.15, 0.4], [0.65, 0.4], [1.15, 0.4],
      [0.4, 0.65], [0.9, 0.65], [1.4, 0.65], [0.15, 0.9],
      [0.65, 0.9], [1.15, 0.9], [0.4, 1.15], [0.9, 1.15], [1.4, 1.15],
      [0.15, 1.4], [0.65, 1.4], [1.15, 1.4], [1.4, 1.4],
    ];
    cells.forEach(([cx, cy]) => {
      s.addShape(pptx.ShapeType.rect, { x: qx + 0.15 + cx * 0.55, y: qy + 0.15 + cy * 0.55, w: 0.13, h: 0.13, fill: { color: C.tealInk }, line: { type: 'none' } });
    });
    txt(s, '扫码反馈课程评价', qx - 0.3, qy + qw + 0.12, 2.5, 0.3, { fontSize: 10.5, color: C.muted, align: 'center' });
    // 联系方式
    [['讲师 · 何老师', 'h.shuyan@starbridge.example'], ['内训项目组', 'learning@starbridge.example'], ['下一期预告', '《结构化思维入门》 12 月 18 日']].forEach(([k, v], i) => {
      const y = 3.45 + i * 0.75;
      txt(s, k, 3.3, y, 2.2, 0.3, { fontSize: 11, color: C.muted });
      txt(s, v, 3.3, y + 0.32, 6.5, 0.38, { fontSize: 14.5, bold: true, color: C.tealInk });
    });
    txt(s, '谢谢参与 · 星桥集团人力资源部出品', 0.75, 6.4, 11.8, 0.5, { fontSize: 16, bold: true, color: C.tealDeep });
    num(s, 10);
  }

  return pptx;
}
