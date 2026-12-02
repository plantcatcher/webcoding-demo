// 北辰科技 · 融资路演 PPTX（12 页，深蓝投行风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: '071225', paper: '0D1C34', ink: 'F2F6FF', muted: '8FA4C4',
  blue: '5B8CFF', cyan: '38D6D0', gold: 'F5C86B', line: '2A3C5C',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '融资路演';
  pptx.title = '北辰科技 · 融资路演 2026';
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
  const card = (s, x, y, w, h, fill = C.paper) =>
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, rectRadius: 0.12,
      fill: { color: fill }, line: { color: C.line, width: 1 },
    });
  const eyebrow = (s, label) => txt(s, label, 0.75, 0.45, 11, 0.3, { fontSize: 11, color: C.blue, charSpacing: 3, bold: true });
  const head = (s, label, title) => { eyebrow(s, label); txt(s, title, 0.75, 0.8, 11.8, 0.8, { fontSize: 30, bold: true }); };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 12`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: C.muted, align: 'right' });

  // 1 封面
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    txt(s, 'N', 0.75, 0.6, 0.4, 0.4, { fontSize: 20, bold: true, color: C.bg, fill: { color: C.blue }, align: 'center' });
    txt(s, '北辰科技  NORTHSTAR LABS', 1.25, 0.62, 6, 0.36, { fontSize: 13, bold: true });
    txt(s, '融资路演 · 2026 春季', 0.75, 1.8, 8, 0.4, { fontSize: 13, color: C.cyan, charSpacing: 4 });
    s.addText([
      { text: '让每一份数据', options: { color: C.ink, breakLine: true } },
      { text: '都成为增长的引擎', options: { color: C.cyan } },
    ], { x: 0.75, y: 2.3, w: 11.5, h: 2, fontSize: 46, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, '企业级 AI 数据分析平台 · Pre-A 轮融资计划', 0.75, 4.35, 10, 0.4, { fontSize: 17, color: C.muted });
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 5.1, w: 11.8, h: 0, line: { color: C.line, width: 1 } });
    [['融资轮次', 'Pre-A'], ['融资金额', '¥ 3,000 万'], ['发布日期', '2026.03']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 3.5, 5.35, 3, 0.3, { fontSize: 11, color: C.muted });
      txt(s, v, 0.75 + i * 3.5, 5.7, 3, 0.45, { fontSize: 20, bold: true });
    });
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide(); head(s, 'AGENDA', '今天的分享');
    const items = [
      ['01', '市场机会', '数据智能的拐点已经到来'],
      ['02', '产品与方案', '从洞察到行动的完整闭环'],
      ['03', '商业模式', '可复制、可扩张的收入结构'],
      ['04', '团队与规划', '把愿景变成现实的 execute'],
    ];
    items.forEach(([n, t, d], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.0 + Math.floor(i / 2) * 2.2;
      card(s, x, y, 5.75, 1.9);
      txt(s, n, x + 0.35, y + 0.5, 1.2, 0.7, { fontSize: 34, bold: true, color: C.blue });
      txt(s, t, x + 1.6, y + 0.45, 3.8, 0.45, { fontSize: 21, bold: true });
      txt(s, d, x + 1.6, y + 1.0, 3.9, 0.4, { fontSize: 13, color: C.muted });
    });
    num(s, 2);
  }

  // 3 市场痛点
  {
    const s = slide(); head(s, '01 / MARKET', '企业数据，正在成为最被浪费的资产');
    const stats = [
      ['83%', '企业坐拥数据却不会用', '多数企业的 analytics 投入停留在看板搭建，无法回答业务问题。'],
      ['6.4 天', '平均数据决策周期', '从提出问题到拿到可信结论，业务团队等不起，机会在等待中流失。'],
      ['¥120 亿', '2026 中国数据智能市场', '年复合增长率 38.5%，渗透率仍不足 15%，窗口期正在打开。'],
    ];
    stats.forEach(([v, t, d], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 3.3);
      txt(s, v, x + 0.3, 2.2, 3.2, 0.9, { fontSize: 34, bold: true, color: C.blue });
      txt(s, t, x + 0.3, 3.15, 3.2, 0.5, { fontSize: 16, bold: true });
      txt(s, d, x + 0.3, 3.8, 3.2, 1.2, { fontSize: 12, color: C.muted, valign: 'top' });
    });
    card(s, 0.75, 5.6, 11.8, 0.8, '102A42');
    txt(s, '→ 市场不缺 BI 工具，缺的是能把数据翻译成决策的 AI 助手。', 1.0, 5.75, 11.3, 0.5, { fontSize: 15, color: C.cyan });
    num(s, 3);
  }

  // 4 解决方案
  {
    const s = slide(); head(s, '02 / PRODUCT', '北辰：从「看数据」到「做决策」');
    const flow = [
      ['🗄️', '接入数据', '20+ 数据源\n5 分钟连通'], ['🧠', 'AI 洞察', '自然语言提问\n自动生成分析'],
      ['📈', '行动建议', '预测 + 归因\n可执行策略'], ['🔁', '持续进化', '反馈闭环\n模型越用越准'],
    ];
    flow.forEach(([icon, t, d], i) => {
      const x = 0.75 + i * 3.05;
      card(s, x, 1.9, 2.8, 1.7);
      txt(s, icon, x, 2.05, 2.8, 0.45, { fontSize: 22, align: 'center' });
      txt(s, t, x, 2.5, 2.8, 0.4, { fontSize: 15, bold: true, align: 'center' });
      txt(s, d, x + 0.15, 2.95, 2.5, 0.55, { fontSize: 10, color: C.muted, align: 'center', valign: 'top' });
      if (i < 3) txt(s, '→', x + 2.8, 2.4, 0.25, 0.5, { fontSize: 20, color: C.blue, align: 'center' });
    });
    card(s, 0.75, 4.0, 5.75, 2.5);
    txt(s, '核心能力', 1.05, 4.25, 5, 0.4, { fontSize: 18, bold: true });
    ['对话式分析：像聊天一样问业务数据', '自动异常检测：问题发生前主动预警', '根因归因：告诉你「为什么」而不只是「是什么」'].forEach((t, i) =>
      txt(s, `• ${t}`, 1.05, 4.8 + i * 0.5, 5.2, 0.4, { fontSize: 13, color: C.muted }));
    card(s, 6.8, 4.0, 5.75, 2.5, '122A4A');
    txt(s, '差异化壁垒', 7.1, 4.25, 5, 0.4, { fontSize: 18, bold: true, color: C.cyan });
    ['行业语义层：沉淀 200+ 业务指标知识', '私有化部署：数据不出企业内网', '人机协同：每个结论都可追溯证据链'].forEach((t, i) =>
      txt(s, `• ${t}`, 7.1, 4.8 + i * 0.5, 5.2, 0.4, { fontSize: 13, color: C.muted }));
    num(s, 4);
  }

  // 5 产品演示
  {
    const s = slide(); head(s, '02 / PRODUCT', '一句话，完成一次深度分析');
    card(s, 1.1, 1.85, 11.1, 4.7);
    txt(s, '● ● ●  北辰 Copilot · 工作台', 1.4, 2.05, 10, 0.35, { fontSize: 11, color: C.muted });
    s.addShape(pptx.ShapeType.line, { x: 1.4, y: 2.45, w: 10.5, h: 0, line: { color: C.line, width: 1 } });
    txt(s, '你', 1.4, 2.7, 0.5, 0.4, { fontSize: 12, bold: true, color: C.bg, fill: { color: C.blue }, align: 'center' });
    card(s, 2.0, 2.65, 8.8, 0.7, '162A4C');
    txt(s, '「上周五华东区销售额为什么下滑？」', 2.2, 2.75, 8.4, 0.5, { fontSize: 15 });
    txt(s, 'N', 1.4, 3.7, 0.5, 0.4, { fontSize: 12, bold: true, color: C.bg, fill: { color: C.cyan }, align: 'center' });
    card(s, 2.0, 3.6, 9.6, 2.1, '162A4C');
    txt(s, '已定位主因：物流延迟导致 3 个重点 SKU 缺货，影响销售额约 ¥186 万（占总降幅 72%）。', 2.25, 3.8, 9.0, 0.6, { fontSize: 14, breakLine: false });
    const bars = [64, 82, 45, 93, 71, 36, 55];
    bars.forEach((v, i) => s.addShape(pptx.ShapeType.rect, {
      x: 2.4 + i * 1.15, y: 5.3 - v / 130, w: 0.7, h: v / 130,
      fill: { color: i === 3 ? C.cyan : C.blue },
    }));
    txt(s, '建议：优先补货 SKU-A，预计 3 天内恢复 →', 2.25, 5.36, 8.5, 0.32, { fontSize: 12, color: C.cyan });
    txt(s, '分析耗时 8 秒 · 传统人工分析平均 6.4 天', 0.75, 6.7, 11.8, 0.4, { fontSize: 14, color: C.muted, align: 'center' });
    num(s, 5);
  }

  // 6 商业模式
  {
    const s = slide(); head(s, '03 / BUSINESS', '三层收入，健康增长');
    const prices = [
      ['SaaS 订阅', '¥3,600', '/ 年起', '面向成长型企业的标准版，包含全部核心分析能力。', 62],
      ['私有化部署', '¥30 万', '/ 年起', '金融、政企客户的本地化方案，含定制语义层与运维支持。', 28],
      ['增值服务', '¥10%', '抽成', '基于平台的数据咨询、行业模板市场与专家服务。', 10],
    ];
    prices.forEach(([tier, p, unit, d, share], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.85, 3.8, 3.1);
      txt(s, tier, x + 0.3, 2.1, 3.2, 0.35, { fontSize: 12, color: C.blue, bold: true, charSpacing: 2 });
      txt(s, `${p} ${unit}`, x + 0.3, 2.5, 3.2, 0.7, { fontSize: 30, bold: true });
      txt(s, d, x + 0.3, 3.3, 3.2, 0.9, { fontSize: 12, color: C.muted, valign: 'top' });
      s.addShape(pptx.ShapeType.rect, { x: x + 0.3, y: 4.35, w: 3.2, h: 0.12, fill: { color: '1E3050' } });
      s.addShape(pptx.ShapeType.rect, { x: x + 0.3, y: 4.35, w: 3.2 * share / 100, h: 0.12, fill: { color: C.cyan } });
      txt(s, `收入占比 ${share}%`, x + 0.3, 4.55, 3.2, 0.3, { fontSize: 10, color: C.muted });
    });
    const metrics = [['¥ 480 万', '2025 ARR'], ['+ 210%', '同比增长'], ['92%', '客户续费率'], ['118 天', '回本周期']];
    metrics.forEach(([v, l], i) => {
      const x = 0.75 + i * 3.0;
      txt(s, v, x, 5.4, 2.8, 0.6, { fontSize: 26, bold: true, align: 'center', color: C.cyan });
      txt(s, l, x, 6.1, 2.8, 0.3, { fontSize: 11, color: C.muted, align: 'center' });
    });
    num(s, 6);
  }

  // 7 增长数据
  {
    const s = slide(); head(s, '03 / TRACTION', '被验证的增长曲线');
    card(s, 0.75, 1.85, 8.0, 4.7);
    const data = [16, 24, 35, 48, 66, 82, 100];
    const labels = ['24 Q1', 'Q2', 'Q3', 'Q4', '25 Q1', 'Q2', 'Q3'];
    const baseY = 5.9, maxH = 3.6;
    data.forEach((v, i) => {
      const x = 1.3 + i * 1.05, h = maxH * v / 100;
      s.addShape(pptx.ShapeType.rect, { x, y: baseY - h, w: 0.6, h, fill: { color: i >= 4 ? C.cyan : C.blue } });
      txt(s, labels[i], x - 0.2, 6.0, 1.0, 0.3, { fontSize: 9, color: C.muted, align: 'center' });
    });
    txt(s, 'ARR（万元）', 1.0, 2.1, 3, 0.3, { fontSize: 10, color: C.muted });
    [['40+', '付费企业客户'], ['12,000+', '日活跃分析师'], ['NPS 61', '客户净推荐值']].forEach(([v, l], i) => {
      const y = 2.0 + i * 1.5;
      card(s, 9.1, y, 3.45, 1.25);
      txt(s, v, 9.3, y + 0.15, 3.0, 0.55, { fontSize: 26, bold: true, color: C.cyan });
      txt(s, l, 9.3, y + 0.75, 3.0, 0.3, { fontSize: 11, color: C.muted });
    });
    num(s, 7);
  }

  // 8 客户案例
  {
    const s = slide(); head(s, '03 / CASES', '他们已经在用北辰做决策');
    const cases = [
      ['云栖零售', '「以前周一晨会要花两小时对数，现在打开北辰问一句就够了。」', '报表时间 -85%\n库存周转 +23%', '数据平台负责人 · 陈女士'],
      ['远航物流', '「异常预警帮我们在大促前拦下三次爆仓风险，非常值。」', '异常响应提前 3 天\n履约成本 -12%', '运营 VP · 刘先生'],
      ['和光医疗', '「私有化部署满足了合规要求，AI 归因比我们原来的模型准得多。」', '分析效率 ×6\n合规审计 100% 通过', 'CIO · 张博士'],
    ];
    cases.forEach(([brand, quote, result, by], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 4.5);
      txt(s, brand, x + 0.3, 2.15, 3.2, 0.45, { fontSize: 19, bold: true, color: C.blue });
      txt(s, quote, x + 0.3, 2.75, 3.2, 1.65, { fontSize: 13, valign: 'top' });
      txt(s, result, x + 0.3, 4.5, 3.2, 1.0, { fontSize: 12, color: C.cyan, valign: 'top' });
      txt(s, `— ${by}`, x + 0.3, 5.75, 3.2, 0.4, { fontSize: 10, color: C.muted });
    });
    num(s, 8);
  }

  // 9 竞争矩阵
  {
    const s = slide(); head(s, '01 / COMPETITION', '为什么是我们');
    const rows = [
      ['', '传统 BI', '通用大模型', '北辰科技'],
      ['业务语义理解', '✕', '△', '✓'],
      ['结论可追溯', '✓', '✕', '✓'],
      ['私有化 + 合规', '△', '✕', '✓'],
      ['部署周期', '3-6 个月', '1 周', '5 分钟'],
    ];
    rows.forEach((row, ri) => {
      const y = 1.9 + ri * 0.85;
      if (ri === 0) s.addShape(pptx.ShapeType.rect, { x: 0.75, y, w: 11.8, h: 0.85, fill: { color: '162A4C' } });
      else if (ri % 2 === 0) s.addShape(pptx.ShapeType.rect, { x: 0.75, y, w: 11.8, h: 0.85, fill: { color: '0C1B32' } });
      const widths = [4.3, 2.5, 2.5, 2.5];
      let x = 0.75;
      row.forEach((cell, ci) => {
        txt(s, cell, x + 0.3, y + 0.2, widths[ci] - 0.6, 0.5, {
          fontSize: 14, bold: ri === 0 || ci === 3,
          color: ci === 3 ? C.cyan : C.ink, align: ci === 0 ? 'left' : 'center',
        });
        x += widths[ci];
      });
    });
    txt(s, '我们不替代 BI，也不做通用聊天机器人 —— 我们专注企业决策场景的最后一公里。', 0.75, 6.5, 11.8, 0.4, { fontSize: 14, color: C.muted, align: 'center' });
    num(s, 9);
  }

  // 10 团队
  {
    const s = slide(); head(s, '04 / TEAM', '把愿景变成现实的团队');
    const team = [
      ['林', '林 澈', '创始人 & CEO', '前字节跳动数据平台负责人，10 年企业级数据产品经验。'],
      ['周', '周 未', '联合创始人 & CTO', '清华 NLP 博士，主导过 3 个千万级用户的推荐系统。'],
      ['苏', '苏 晴', 'VP of Product', '从 0 到 1 打造过两款企业 SaaS，深知客户要的不是功能。'],
      ['何', '何 川', '首席科学家', '机器学习顶会 20+ 篇论文，负责归因与预测算法。'],
    ];
    team.forEach(([initial, name, role, bio], i) => {
      const x = 0.75 + i * 3.05;
      card(s, x, 1.9, 2.8, 4.2);
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.95, y: 2.2, w: 0.9, h: 0.9, fill: { color: [C.blue, C.cyan, C.gold, 'B5A1FF'][i] } });
      txt(s, initial, x + 0.95, 2.2, 0.9, 0.9, { fontSize: 24, bold: true, color: C.bg, align: 'center' });
      txt(s, name, x, 3.35, 2.8, 0.45, { fontSize: 18, bold: true, align: 'center' });
      txt(s, role, x, 3.85, 2.8, 0.35, { fontSize: 11, color: C.cyan, align: 'center' });
      txt(s, bio, x + 0.25, 4.4, 2.3, 1.4, { fontSize: 11, color: C.muted, align: 'center', valign: 'top' });
    });
    txt(s, '核心团队 18 人 · 来自字节 / 阿里 / 腾讯 / 清华 · 平均司龄 3.2 年', 0.75, 6.5, 11.8, 0.4, { fontSize: 12, color: C.muted, align: 'center' });
    num(s, 10);
  }

  // 11 资金规划
  {
    const s = slide(); head(s, '04 / ROADMAP', '资金用途与里程碑');
    card(s, 0.75, 1.9, 5.75, 4.6);
    txt(s, '¥3,000 万怎么花', 1.05, 2.15, 5, 0.45, { fontSize: 18, bold: true });
    [['产品研发', 48], ['市场拓展', 30], ['团队建设', 14], ['运营储备', 8]].forEach(([label, pct], i) => {
      const y = 2.9 + i * 0.8;
      txt(s, label, 1.05, y, 1.5, 0.4, { fontSize: 13, color: C.muted });
      s.addShape(pptx.ShapeType.rect, { x: 2.6, y: y + 0.12, w: 2.7, h: 0.16, fill: { color: '1E3050' } });
      s.addShape(pptx.ShapeType.rect, { x: 2.6, y: y + 0.12, w: 2.7 * pct / 100, h: 0.16, fill: { color: C.blue } });
      txt(s, `${pct}%`, 5.4, y, 0.8, 0.4, { fontSize: 13, bold: true, color: C.cyan, align: 'right' });
    });
    card(s, 6.8, 1.9, 5.75, 4.6);
    txt(s, '18 个月里程碑', 7.1, 2.15, 5, 0.45, { fontSize: 18, bold: true });
    [['Q2 2026', '完成 A 轮产品升级，客户数突破 100 家'], ['Q4 2026', 'ARR 突破 2,000 万，实现单月盈亏平衡'], ['Q4 2027', '覆盖 500 家企业，启动 A 轮融资']].forEach(([q, t], i) => {
      const y = 2.9 + i * 1.1;
      txt(s, q, 7.1, y, 2, 0.4, { fontSize: 13, bold: true, color: C.blue });
      txt(s, t, 7.1, y + 0.4, 5, 0.5, { fontSize: 12, color: C.muted });
    });
    num(s, 11);
  }

  // 12 结尾
  {
    const s = slide();
    txt(s, 'THE NEXT CHAPTER', 0.75, 1.6, 11.8, 0.4, { fontSize: 12, color: C.cyan, charSpacing: 5, align: 'center' });
    txt(s, '一起，把数据变成决策力', 0.75, 2.3, 11.8, 1.1, { fontSize: 42, bold: true, align: 'center' });
    txt(s, '北辰科技 Pre-A 轮融资 · 期待与您同行', 0.75, 3.5, 11.8, 0.5, { fontSize: 17, color: C.muted, align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: 2.5, y: 4.4, w: 8.3, h: 0, line: { color: C.line, width: 1 } });
    [['投资人关系', 'ir@northstar.example'], ['商务合作', 'biz@northstar.example'], ['官网', 'northstar.example']].forEach(([k, v], i) => {
      txt(s, k, 2.7 + i * 3.2, 4.7, 3, 0.3, { fontSize: 11, color: C.muted, align: 'center' });
      txt(s, v, 2.7 + i * 3.2, 5.05, 3, 0.4, { fontSize: 14, bold: true, align: 'center' });
    });
    txt(s, '感谢聆听 · Q & A', 0.75, 6.3, 11.8, 0.5, { fontSize: 20, color: C.cyan, align: 'center' });
    num(s, 12);
  }

  return pptx;
}
