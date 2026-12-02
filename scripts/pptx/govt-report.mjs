// 云州市星辰区发改委员会 · 2026 年度重点工作汇报 PPTX（10 页，庄重红金政务风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'FAF6EE', paperDeep: 'F3ECDC', ink: '2B2220', muted: '857568',
  red: '9E1B1B', redDeep: '7C1212', redDark: '6D1010',
  gold: 'C9A227', goldSoft: 'E6C96F', cream: 'FDF3DF', line: 'E4D8C0',
  card: 'FFFDF8',
};
const SERIF = 'SimSun';
const W = 13.333, H = 7.5;

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '政务工作汇报';
  pptx.title = '云州市星辰区发改委员会 · 2026 年度重点工作汇报';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: SERIF, bodyFontFace: SERIF, lang: 'zh-CN',
  };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.paper };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: SERIF,
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const rect = (s, x, y, w, h, fill, lineOpt) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: lineOpt || { type: 'none' } });
  const card = (s, x, y, w, h, fill = C.card) =>
    s.addShape(pptx.ShapeType.rect, {
      x, y, w, h, fill: { color: fill }, line: { color: C.line, width: 1 },
    });

  // 圆形五角星徽章
  const seal = (s, cx, cy, r) => {
    s.addShape(pptx.ShapeType.ellipse, {
      x: cx - r - 0.09, y: cy - r - 0.09, w: 2 * (r + 0.09), h: 2 * (r + 0.09),
      fill: { type: 'none' }, line: { color: C.gold, width: 0.75, transparency: 35 },
    });
    s.addShape(pptx.ShapeType.ellipse, {
      x: cx - r, y: cy - r, w: 2 * r, h: 2 * r,
      fill: { color: C.redDeep }, line: { color: C.gold, width: 1.5 },
    });
    txt(s, '★', cx - r, cy - r - 0.05, 2 * r, 2 * r, {
      fontSize: r * 42, bold: true, color: C.goldSoft, align: 'center',
    });
  };

  // 内页页头：红色横幅标题栏 + 金线分隔 + 徽章
  const head = (s, eyebrow, title) => {
    rect(s, 0.65, 0.5, 12.0, 1.08, C.red);
    rect(s, 0.65, 0.5, 0.12, 1.08, C.gold);
    rect(s, 0.65, 1.58, 12.0, 0.06, C.redDeep);
    txt(s, eyebrow, 1.0, 0.66, 9.5, 0.28, { fontSize: 10, color: C.goldSoft, charSpacing: 3, bold: true });
    txt(s, title, 1.0, 0.94, 9.8, 0.52, { fontSize: 22, bold: true, color: C.cream, charSpacing: 1 });
    seal(s, 11.95, 1.04, 0.33);
    // 金线分隔
    rect(s, 0.65, 1.86, 12.0, 0.045, C.gold);
    rect(s, 1.8, 1.98, 9.7, 0.015, 'E0CEA0');
    return 2.35; // 内容起始 y
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.1, 7.08, 0.9, 0.25, { fontSize: 9, color: C.muted, align: 'right' });

  // 封面/尾页红色横幅标题（带金边内框与金色裙边）
  const banner = (s, cx, y, w, text, sub) => {
    const h = 1.55;
    rect(s, cx - w / 2, y, w, h, C.red);
    rect(s, cx - w / 2, y + h - 0.18, w, 0.18, C.redDeep);
    // 金色内框（四边细线模拟）
    const bx = cx - w / 2 + 0.16, bw = w - 0.32, by = y + 0.14, bh = h - 0.28;
    rect(s, bx, by, bw, 0.02, C.goldSoft);
    rect(s, bx, by + bh, bw, 0.02, C.goldSoft);
    rect(s, bx, by, 0.02, bh, C.goldSoft);
    rect(s, bx + bw, by, 0.02, bh, C.goldSoft);
    // 金色裙边
    s.addShape(pptx.ShapeType.trapezoid, {
      x: cx - w / 2 + 0.1, y: y + h, w: w - 0.2, h: 0.14, fill: { color: C.gold },
      rotate: 180, flipV: true, line: { type: 'none' },
    });
    txt(s, text, cx - w / 2, y + 0.12, w, 0.75, {
      fontSize: 34, bold: true, color: C.cream, align: 'center', charSpacing: 4,
    });
    txt(s, sub, cx - w / 2, y + 0.92, w, 0.4, {
      fontSize: 12, color: C.goldSoft, align: 'center', charSpacing: 6,
    });
  };

  // 封面/尾页缎带装饰角（红色三角 + 金色斜条）
  const ribbons = (s) => {
    s.addShape(pptx.ShapeType.rtTriangle, {
      x: W - 1.5, y: 0, w: 1.5, h: 1.5, fill: { color: C.red }, line: { type: 'none' },
      flipH: false, flipV: false, rotate: 90,
    });
    s.addShape(pptx.ShapeType.rtTriangle, {
      x: W - 0.95, y: 0, w: 0.95, h: 0.95, fill: { color: C.redDeep }, line: { type: 'none' }, rotate: 90,
    });
    s.addShape(pptx.ShapeType.line, {
      x: W - 1.15, y: 0.28, w: 1.0, h: 0.88, line: { color: C.gold, width: 1.5 },
    });
    s.addShape(pptx.ShapeType.rtTriangle, {
      x: 0, y: H - 1.5, w: 1.5, h: 1.5, fill: { color: C.red }, line: { type: 'none' }, rotate: 270,
    });
    s.addShape(pptx.ShapeType.rtTriangle, {
      x: 0, y: H - 0.95, w: 0.95, h: 0.95, fill: { color: C.redDeep }, line: { type: 'none' }, rotate: 270,
    });
    s.addShape(pptx.ShapeType.line, {
      x: 0.15, y: H - 1.15, w: 1.0, h: 0.88, line: { color: C.gold, width: 1.5 },
    });
  };

  // ---------- 1 封面 ----------
  {
    const s = slide();
    ribbons(s);
    seal(s, W / 2, 1.25, 0.5);
    txt(s, '云州市星辰区发展和改革委员会', 0.7, 1.95, 11.9, 0.6, {
      fontSize: 28, bold: true, align: 'center', charSpacing: 8,
    });
    txt(s, 'DEVELOPMENT AND REFORM COMMISSION · XINGCHENG DISTRICT · YUNZHOU', 0.7, 2.6, 11.9, 0.3, {
      fontSize: 8, color: C.muted, align: 'center', charSpacing: 4,
    });
    banner(s, W / 2, 3.25, 8.6, '2026 年度重点工作汇报', '笃 行 致 远 启 新 程 · 踔 厉 奋 发 谱 新 篇');
    // 金双线
    rect(s, 2.6, 5.6, 8.1, 0.03, C.gold);
    rect(s, 3.4, 5.72, 6.5, 0.012, 'E0CEA0');
    [['汇报单位', '发展和改革委员会'], ['汇报时间', '2026 年 12 月'], ['密级', '内部资料 · 注意保存']].forEach(([k, v], i) => {
      const x = 2.4 + i * 3.2;
      txt(s, k, x, 5.95, 3, 0.28, { fontSize: 10, color: C.muted, align: 'center', charSpacing: 2 });
      txt(s, v, x, 6.28, 3, 0.4, { fontSize: 14, bold: true, align: 'center' });
    });
    num(s, 1);
  }

  // ---------- 2 目录 ----------
  {
    const s = slide();
    head(s, 'CONTENTS', '目  录');
    const items = [
      ['一', '2026 年度工作回顾', '项目建设 · 民生保障 · 营商环境'],
      ['二', '存在的问题与不足', '直面短板弱项 · 诚恳查摆剖析'],
      ['三', '2027 年工作思路', '总体要求 · 主要预期目标'],
      ['四', '重点任务部署', '分季度安排 · 节点化推进'],
    ];
    items.forEach(([n, t, d], i) => {
      const x = 0.9 + (i % 2) * 5.95, y = 2.5 + Math.floor(i / 2) * 2.05;
      card(s, x, y, 5.55, 1.75);
      rect(s, x, y, 5.55, 0.06, C.gold);
      s.addShape(pptx.ShapeType.ellipse, {
        x: x + 0.4, y: y + 0.42, w: 0.95, h: 0.95,
        fill: { color: C.redDeep }, line: { color: C.gold, width: 1.25 },
      });
      txt(s, n, x + 0.4, y + 0.4, 0.95, 0.95, { fontSize: 26, bold: true, color: C.cream, align: 'center' });
      txt(s, t, x + 1.65, y + 0.38, 3.7, 0.45, { fontSize: 19, bold: true, charSpacing: 1 });
      txt(s, d, x + 1.65, y + 0.95, 3.75, 0.4, { fontSize: 12, color: C.muted });
    });
    num(s, 2);
  }

  // ---------- 3 年度工作总览 ----------
  {
    const s = slide();
    head(s, '第一部分 · 年度工作回顾', '主要指标完成情况');
    const stats = [
      ['86', '个', '重点项目全速推进', '年度计划项目 86 个全部开工，竣工投产 52 个，开工率、竣工率均创历史新高。'],
      ['128.6', '亿元', '累计完成投资额', '占年度计划投资 107.2%，同比提高 5.4 个百分点，投资增速居全市第二位。'],
      ['30', '项', '民生实事全面完成', '区票决民生实事项目 30 项如期办结，惠及群众 42 万人次，满意度测评 98.6%。'],
    ];
    stats.forEach(([v, u, t, d], i) => {
      const x = 0.9 + i * 4.0;
      card(s, x, 2.5, 3.65, 2.9);
      rect(s, x, 5.34, 3.65, 0.06, C.red);
      s.addText([
        { text: v, options: { fontSize: 40, bold: true, color: C.red } },
        { text: ` ${u}`, options: { fontSize: 15, bold: true, color: C.gold } },
      ], { x: x + 0.3, y: 2.75, w: 3.1, h: 0.75, fontFace: SERIF, valign: 'mid', margin: 0 });
      txt(s, t, x + 0.3, 3.6, 3.1, 0.4, { fontSize: 15, bold: true });
      txt(s, d, x + 0.3, 4.1, 3.1, 1.1, { fontSize: 11, color: C.muted, valign: 'top', lineSpacingMultiple: 1.35 });
    });
    rect(s, 0.9, 5.85, 11.5, 0.75, 'F5EBCF');
    rect(s, 0.9, 5.85, 0.09, 0.75, C.gold);
    txt(s, '全年各项工作稳步推进、稳中提质，主要预期目标全部实现，高质量发展基础更加坚实。', 1.3, 5.95, 10.8, 0.55, {
      fontSize: 14, color: C.redDeep, bold: true,
    });
    num(s, 3);
  }

  // ---------- 4 项目建设 ----------
  {
    const s = slide();
    head(s, '重点工作之一 · 项目建设', '大抓项目、抓大项目，投资支撑持续增强');
    const projs = [
      ['云州科技产业园二期', '提前 40 天', true, 100],
      ['星澜大道改造工程', '按期推进', true, 92],
      ['滨江生态廊道建设', '按期推进', true, 88],
      ['数字经济孵化基地', '略有滞后 · 已督办', false, 75],
    ];
    projs.forEach(([name, tag, ok, pct], i) => {
      const y = 2.45 + i * 0.92;
      card(s, 0.9, y, 11.5, 0.78);
      txt(s, name, 1.2, y + 0.06, 3.9, 0.32, { fontSize: 14, bold: true });
      txt(s, tag, 4.5, y + 0.08, 2.1, 0.28, {
        fontSize: 10, bold: true, align: 'center',
        color: ok ? C.red : '7D6110',
        fill: { color: ok ? 'F3DEDD' : 'F2E4B8' },
      });
      txt(s, `${pct}%`, 6.75, y + 0.05, 0.8, 0.34, { fontSize: 15, bold: true, color: C.red, align: 'right' });
      rect(s, 1.2, y + 0.5, 11.0, 0.14, C.paperDeep);
      rect(s, 1.2, y + 0.5, 11.0 * pct / 100, 0.14, C.red);
    });
    // 底部指标
    const y0 = 6.25;
    rect(s, 0.9, y0 - 0.12, 11.5, 0.02, C.gold);
    [['128.6', '亿元 · 累计完成投资'], ['52', '个 · 竣工投产项目'], ['98.5%', '项目开工率']].forEach(([v, l], i) => {
      const x = 0.9 + i * 3.95;
      txt(s, v, x, y0 + 0.08, 3.6, 0.42, { fontSize: 24, bold: true, color: C.red, align: 'center' });
      txt(s, l, x, y0 + 0.55, 3.6, 0.28, { fontSize: 10, color: C.muted, align: 'center' });
    });
    num(s, 4);
  }

  // ---------- 5 民生保障 ----------
  {
    const s = slide();
    head(s, '重点工作之二 · 民生保障', '用心用情办好民生实事');
    const cols = [
      ['教', '教育事业', ['新建改扩建公办中小学 4 所，新增学位 4,500 个', '普惠性幼儿园覆盖率达 92%', '「双减」课后服务实现全覆盖']],
      ['医', '医疗健康', ['区人民医院新院区主体封顶，新增床位 600 张', '基层医疗机构标准化率 100%', '家庭医生签约覆盖 38 万人']],
      ['养', '养老服务', ['建成社区养老服务站 12 个、老年食堂 18 家', '适老化改造完成 1,200 户', '65 岁以上老人免费体检全覆盖']],
    ];
    cols.forEach(([em, t, items], i) => {
      const x = 0.9 + i * 4.0;
      card(s, x, 2.5, 3.65, 3.05);
      rect(s, x, 2.5, 3.65, 0.06, C.red);
      s.addShape(pptx.ShapeType.ellipse, {
        x: x + 1.38, y: 2.78, w: 0.9, h: 0.9, fill: { color: C.redDeep }, line: { color: C.gold, width: 1.25 },
      });
      txt(s, em, x + 1.38, 2.76, 0.9, 0.9, { fontSize: 22, bold: true, color: C.cream, align: 'center' });
      txt(s, t, x, 3.78, 3.65, 0.4, { fontSize: 16, bold: true, align: 'center', charSpacing: 3 });
      items.forEach((it, j) => txt(s, `◆ ${it}`, x + 0.28, 4.28 + j * 0.42, 3.15, 0.38, { fontSize: 10.5, color: C.muted, valign: 'top' }));
    });
    rect(s, 0.9, 5.85, 11.5, 0.75, 'F5EBCF');
    rect(s, 0.9, 5.85, 0.09, 0.75, C.gold);
    txt(s, '坚持财力优先保障民生，民生支出占一般公共预算支出 76.3%，民生答卷写满获得感。', 1.3, 5.95, 10.8, 0.55, {
      fontSize: 14, color: C.redDeep, bold: true,
    });
    num(s, 5);
  }

  // ---------- 6 营商环境 ----------
  {
    const s = slide();
    head(s, '重点工作之三 · 营商环境', '深化「放管服」改革，办事只进一扇门');
    const rows = [
      ['企业开办', '改革前 3.5 个工作日', '改革后 0.5 个工作日', 1.0, 0.07, '压缩 86%'],
      ['工程建设项目审批', '改革前 120 天', '改革后 45 天', 1.0, 0.38, '压缩 62.5%'],
      ['不动产登记', '改革前 5 个工作日', '改革后 1 个工作日', 1.0, 0.14, '压缩 80%'],
    ];
    rows.forEach(([name, before, after, bw, aw, comp], i) => {
      const y = 2.45 + i * 1.15;
      card(s, 0.9, y, 11.5, 1.0);
      txt(s, name, 1.2, y + 0.3, 2.5, 0.4, { fontSize: 14, bold: true });
      const barW = 5.6;
      rect(s, 3.9, y + 0.16, barW * bw, 0.13, 'B3A48F');
      txt(s, before, 9.6, y + 0.05, 1.8, 0.3, { fontSize: 9.5, color: C.muted });
      rect(s, 3.9, y + 0.62, barW * aw, 0.13, C.red);
      txt(s, after, 9.6, y + 0.51, 1.8, 0.3, { fontSize: 9.5, color: C.red, bold: true });
      txt(s, comp, 11.3, y + 0.24, 0.95, 0.52, {
        fontSize: 12, bold: true, color: C.redDeep, align: 'center',
        fill: { color: 'F2E4B8' }, line: { color: C.gold, width: 1 },
      });
    });
    const y0 = 6.15;
    rect(s, 0.9, y0 - 0.12, 11.5, 0.02, C.gold);
    [['97.6%', '政务服务网办率'], ['1,856', '项 · 「最多跑一次」事项'], ['99.2%', '企业群众满意度']].forEach(([v, l], i) => {
      const x = 0.9 + i * 3.95;
      txt(s, v, x, y0 + 0.06, 3.6, 0.42, { fontSize: 24, bold: true, color: C.red, align: 'center' });
      txt(s, l, x, y0 + 0.53, 3.6, 0.28, { fontSize: 10, color: C.muted, align: 'center' });
    });
    num(s, 6);
  }

  // ---------- 7 存在问题与不足 ----------
  {
    const s = slide();
    head(s, '第二部分 · 存在的问题与不足', '正视差距、刀刃向内，认真查摆短板弱项');
    const probs = [
      ['一', '重大项目储备不足', '10 亿元以上产业项目仅 6 个，投资后劲存在隐忧；部分项目前期工作不深不细，影响落地进度。',
        '整改方向：滚动充实重大项目储备库至 100 个以上，做实「十五五」项目前期。'],
      ['二', '民生服务供给仍有短板', '优质教育、医疗资源分布不均衡，城乡差距仍然明显；养老床位供需缺口约 800 张。',
        '整改方向：推进集团化办学与医联体建设，实施养老服务提质三年行动。'],
      ['三', '改革攻坚力度仍需加大', '部分审批事项隐性门槛尚未根除，惠企政策「免申即享」覆盖面仅 58%；基层创新活力有待释放。',
        '整改方向：推行极简审批与承诺制改革，力争免申即享覆盖率提升至 85%。'],
    ];
    probs.forEach(([n, t, d, fix], i) => {
      const y = 2.45 + i * 1.52;
      card(s, 0.9, y, 11.5, 1.38);
      rect(s, 0.9, y, 0.1, 1.38, C.red);
      rect(s, 1.3, y + 0.3, 0.78, 0.78, 'F6EDEE');
      s.addShape(pptx.ShapeType.rect, {
        x: 1.3, y: y + 0.3, w: 0.78, h: 0.78, fill: { type: 'none' }, line: { color: C.red, width: 1.5 },
      });
      txt(s, n, 1.3, y + 0.28, 0.78, 0.78, { fontSize: 22, bold: true, color: C.red, align: 'center' });
      txt(s, t, 2.4, y + 0.14, 9.6, 0.38, { fontSize: 15, bold: true });
      txt(s, d, 2.4, y + 0.55, 9.6, 0.35, { fontSize: 11, color: C.muted });
      rect(s, 2.4, y + 0.95, 9.6, 0.34, 'F5EBCF');
      rect(s, 2.4, y + 0.95, 0.06, 0.34, C.gold);
      txt(s, fix, 2.6, y + 0.96, 9.3, 0.32, { fontSize: 10.5, color: '7D6110' });
    });
    num(s, 7);
  }

  // ---------- 8 2027 年工作思路 ----------
  {
    const s = slide();
    head(s, '第三部分 · 2027 年工作思路', '稳中求进、以进促稳、先立后破');
    // 左侧总体要求
    rect(s, 0.9, 2.5, 4.7, 3.8, C.redDeep);
    const bx = 1.06, by = 2.66, bw = 4.38, bh = 3.48;
    rect(s, bx, by, bw, 0.02, C.goldSoft);
    rect(s, bx, by + bh, bw, 0.02, C.goldSoft);
    rect(s, bx, by, 0.02, bh, C.goldSoft);
    rect(s, bx + bw, by, 0.02, bh, C.goldSoft);
    rect(s, 1.25, 2.85, 1.55, 0.42, C.gold);
    txt(s, '总体要求', 1.25, 2.87, 1.55, 0.38, {
      fontSize: 14, bold: true, color: C.redDeep, align: 'center', charSpacing: 4,
    });
    txt(s, '坚持以高质量发展为首要任务，全面深化重点领域改革，锚定「产业升级、城市提质、民生改善」三条主线，扎实推动经济实现质的有效提升和量的合理增长。', 1.3, 3.5, 3.9, 2.6, {
      fontSize: 13, color: C.cream, valign: 'top', lineSpacingMultiple: 1.6,
    });
    // 右侧六格目标
    const tgts = [
      ['6.5%', '地区生产总值预期增长'], ['8%', '固定资产投资预期增长'],
      ['100', '个 · 重点项目谋划储备'], ['85%', '惠企政策免申即享覆盖率'],
      ['28', '项 · 民生实事重点推进'], ['92%', '新增学位供给完成率'],
    ];
    tgts.forEach(([v, l], i) => {
      const x = 5.95 + (i % 2) * 3.35, y = 2.5 + Math.floor(i / 2) * 1.32;
      card(s, x, y, 3.1, 1.16);
      rect(s, x, y, 3.1, 0.05, C.gold);
      txt(s, v, x, y + 0.16, 3.1, 0.5, { fontSize: 24, bold: true, color: C.red, align: 'center' });
      txt(s, l, x, y + 0.72, 3.1, 0.3, { fontSize: 9.5, color: C.muted, align: 'center' });
    });
    num(s, 8);
  }

  // ---------- 9 重点任务部署 ----------
  {
    const s = slide();
    head(s, '第四部分 · 重点任务部署', '分季度安排，节点化推进、清单化落实');
    const qs = [
      ['第一季度', ['完成 100 个重点项目储备库入库评审', '数字经济孵化基地复工攻坚', '出台营商环境 4.0 版改革方案']],
      ['第二季度', ['启动星澜大道二期等 12 个新项目开工', '民生实事票决项目全面铺开', '上半年投资「双过半」督查']],
      ['第三季度', ['重点项目百日攻坚专项行动', '养老服务站二期 10 个建成投用', '免申即享政策覆盖率中期评估']],
      ['第四季度', ['全年投资 132 亿元目标冲刺', '民生实事项目验收与满意度测评', '「十五五」规划重点项目对接']],
    ];
    qs.forEach(([q, items], i) => {
      const x = 0.9 + i * 2.95;
      card(s, x, 2.5, 2.7, 3.0);
      rect(s, x, 2.5, 2.7, 0.55, C.red);
      rect(s, x, 3.05, 2.7, 0.05, C.gold);
      txt(s, q, x, 2.55, 2.7, 0.45, { fontSize: 15, bold: true, color: C.cream, align: 'center', charSpacing: 3 });
      items.forEach((it, j) => {
        s.addShape(pptx.ShapeType.diamond, {
          x: x + 0.28, y: 3.4 + j * 0.72 + 0.09, w: 0.11, h: 0.11, fill: { color: C.gold }, line: { type: 'none' },
        });
        txt(s, it, x + 0.52, 3.4 + j * 0.72, 2.0, 0.62, { fontSize: 10, color: C.muted, valign: 'top', lineSpacingMultiple: 1.3 });
      });
    });
    rect(s, 0.9, 5.85, 11.5, 0.75, 'F5EBCF');
    rect(s, 0.9, 5.85, 0.09, 0.75, C.gold);
    txt(s, '实行「一个项目、一名领导、一套班子、一抓到底」推进机制，确保各项任务落地见效。', 1.3, 5.95, 10.8, 0.55, {
      fontSize: 14, color: C.redDeep, bold: true,
    });
    num(s, 9);
  }

  // ---------- 10 尾页 ----------
  {
    const s = slide();
    ribbons(s);
    seal(s, W / 2, 1.35, 0.5);
    banner(s, W / 2, 2.35, 7.6, '真抓实干 · 奋勇争先', '为建设高质量发展示范城区而不懈奋斗');
    txt(s, '以上汇报，如有不当之处，敬请各位领导、同志们批评指正。', 0.7, 4.5, 11.9, 0.45, {
      fontSize: 15, color: C.muted, align: 'center',
    });
    rect(s, 3.4, 5.3, 6.5, 0.03, C.gold);
    rect(s, 4.0, 5.42, 5.3, 0.012, 'E0CEA0');
    [['汇报单位', '云州市星辰区发展和改革委员会'], ['汇报时间', '2026 年 12 月']].forEach(([k, v], i) => {
      const x = 3.1 + i * 3.6;
      txt(s, k, x, 5.62, 3.6, 0.28, { fontSize: 10, color: C.muted, align: 'center', charSpacing: 2 });
      txt(s, v, x, 5.93, 3.6, 0.38, { fontSize: 13, bold: true, align: 'center' });
    });
    txt(s, '汇报完毕 · 谢谢大家', 0.7, 6.5, 11.9, 0.5, {
      fontSize: 22, bold: true, color: C.red, align: 'center', charSpacing: 6,
    });
    num(s, 10);
  }

  return pptx;
}
