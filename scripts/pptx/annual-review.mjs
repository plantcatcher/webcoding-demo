// 沈一苇 · 2026 个人年终总结 PPTX（10 页，暖色 editorial 杂志风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'F7F3EC', ink: '1D1A16', muted: '7A6F5E',
  terra: 'C8502E', terraDeep: 'A83E21', oat: 'E8DDCA',
  card: 'FCFAF4', hair: 'CFC5B2', softInk: '4A4235',
};
const SERIF = 'Noto Serif SC';
const SANS = 'Microsoft YaHei';

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '个人年终总结述职';
  pptx.title = '沈一苇 · 2026 个人年终总结';
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: SERIF, bodyFontFace: SANS, lang: 'zh-CN' };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.paper };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 16, fontFace: SANS,
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const hline = (s, x, y, w, weight = 1, color = C.ink, dash) =>
    s.addShape(pptx.ShapeType.line, { x, y, w, h: 0, line: { color, width: weight, ...(dash ? { dashType: 'dash' } : {}) } });
  const vline = (s, x, y, h, weight = 1, color = C.hair, dash) =>
    s.addShape(pptx.ShapeType.line, { x, y, w: 0, h, line: { color, width: weight, ...(dash ? { dashType: 'dash' } : {}) } });
  const num = (s, n) =>
    txt(s, `${String(n).padStart(2, '0')} / 10`, 12.35, 7.05, 0.75, 0.25, { fontSize: 9, color: C.muted, align: 'right', fontFace: SERIF });
  const head = (s, label, title, chap) => {
    txt(s, label, 0.75, 0.5, 9, 0.28, { fontSize: 10, color: C.terra, charSpacing: 3, bold: true });
    txt(s, title, 0.75, 0.82, 10.6, 0.65, { fontSize: 27, bold: true, fontFace: SERIF });
    if (chap) txt(s, chap, 11.3, 1.2, 1.8, 0.28, { fontSize: 10, color: C.muted, align: 'right', fontFace: SERIF });
    hline(s, 0.75, 1.66, 11.83, 1.4);
  };
  // 竖排装饰文字（逐字换行模拟竖排）
  const vtext = (s, chars, x, y, opt = {}) =>
    txt(s, chars.split('').join('\n'), x, y, 0.42, chars.length * 0.32, {
      fontSize: 12, color: 'B0A48C', fontFace: SERIF, align: 'center', valign: 'top', lineSpacing: 17, ...opt,
    });

  // ============ 1 封面 ============
  {
    const s = slide();
    vtext(s, '岁聿云暮复盘以观', 12.5, 1.6);
    // 刊头 masthead：上下双线
    hline(s, 0.75, 0.75, 11.83, 2.2);
    hline(s, 0.75, 1.15, 11.83, 0.75);
    txt(s, '个人年度工作述职', 0.75, 0.78, 4, 0.34, { fontSize: 11, bold: true, charSpacing: 2 });
    txt(s, 'ANNUAL REVIEW ● 2026 年 12 月刊', 4.5, 0.78, 8.1, 0.34, { fontSize: 10, color: C.terra, align: 'right', charSpacing: 2 });
    // 标题区
    txt(s, 'YEAR IN REVIEW · 2 0 2 6', 0.75, 1.55, 8, 0.3, { fontSize: 11, color: C.muted, charSpacing: 3, fontFace: SERIF });
    txt(s, '2026\n年度总结', 0.7, 1.95, 7.5, 2.5, { fontSize: 54, bold: true, fontFace: SERIF, valign: 'top', lineSpacing: 60 });
    // 印章
    s.addShape(pptx.ShapeType.roundRect, { x: 10.35, y: 1.95, w: 0.95, h: 0.95, rectRadius: 0.06, fill: { color: C.terra }, rotate: 5 });
    txt(s, '沈', 10.35, 1.95, 0.95, 0.95, { fontSize: 30, bold: true, color: C.paper, align: 'center', fontFace: SERIF, rotate: 5 });
    // 年度关键词
    s.addShape(pptx.ShapeType.rect, { x: 0.78, y: 4.68, w: 1.9, h: 0.05, fill: { color: C.terra } });
    txt(s, [
      { text: '年度关键词 · ', options: { color: C.ink } },
      { text: '以终为始', options: { color: C.terra, bold: true } },
    ], { x: 0.75, y: 4.85, w: 8, h: 0.6, fontSize: 24, bold: true, fontFace: SERIF, valign: 'mid', margin: 0 });
    txt(s, 'DESIGN WITH THE END IN MIND', 4.7, 5.05, 5, 0.3, { fontSize: 10, color: C.muted, italic: true, fontFace: SERIF, charSpacing: 1 });
    txt(s, '把一年的设计工作，摊开在阳光下晒一晒。', 0.75, 5.55, 9, 0.32, { fontSize: 12.5, color: C.muted });
    // 底部三栏
    hline(s, 0.75, 6.15, 11.83, 0.75, C.hair);
    [['述职人', '沈一苇'], ['职位', '高级产品设计师'], ['汇报周期', '2026.01 — 2026.12']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 3.4, 6.35, 3, 0.28, { fontSize: 10.5, color: C.muted, charSpacing: 1 });
      txt(s, v, 0.75 + i * 3.4, 6.68, 3.2, 0.4, { fontSize: 15.5, bold: true, fontFace: SERIF });
    });
    num(s, 1);
  }

  // ============ 2 目录 ============
  {
    const s = slide(); head(s, 'CONTENTS', '目录', 'INDEX · 2026');
    const items = [
      ['01', '年度概览', '一年做了哪些事 · THE YEAR IN NUMBERS'],
      ['02', '重点项目深读', '两个案例，回看过程 · SELECTED WORKS'],
      ['03', '数据与能力', '落地成果与个人成长 · NUMBERS & GROWTH'],
      ['04', '反思与展望', '诚实的不足与 2027 · REFLECTION & AHEAD'],
    ];
    items.forEach(([n, t, d], i) => {
      const x = 0.75 + (i % 2) * 5.75, y = 2.1 + Math.floor(i / 2) * 2.35;
      s.addShape(pptx.ShapeType.rect, { x, y, w: 5.45, h: 2.05, fill: { color: C.card }, line: { color: C.hair, width: 0.75 } });
      s.addShape(pptx.ShapeType.rect, { x, y, w: 5.45, h: 0.06, fill: { color: C.ink } });
      txt(s, n, x + 0.35, y + 0.45, 1.3, 0.9, { fontSize: 34, color: C.terra, italic: true, bold: true, fontFace: SERIF });
      txt(s, t, x + 1.7, y + 0.5, 3.6, 0.5, { fontSize: 19, bold: true, fontFace: SERIF });
      txt(s, d, x + 1.7, y + 1.15, 3.6, 0.6, { fontSize: 11, color: C.muted, valign: 'top' });
    });
    num(s, 2);
  }

  // ============ 3 年度概览 ============
  {
    const s = slide(); head(s, 'CHAPTER 01 · OVERVIEW', '这一年，手上的事都在这儿', 'P.03');
    const stats = [
      ['4', '个重点项目', '覆盖会员体系、电商改版、新人引导与品牌焕新。'],
      ['286 张', '高保真设计稿', '含 63 个可复用组件，资产库全年更新 12 版。'],
      ['47', '场设计评审', '主持 31 场，参与跨团队评审 16 场，通过率 89%。'],
      ['12', '次用户访谈', '沉淀 4 份画像报告，全部进入产品规划输入。'],
    ];
    stats.forEach(([v, t, d], i) => {
      const x = 0.75 + i * 3.02;
      s.addShape(pptx.ShapeType.rect, { x, y: 1.95, w: 2.85, h: 0.06, fill: { color: C.terra } });
      txt(s, v, x, 2.1, 2.85, 0.75, { fontSize: 32, bold: true, fontFace: SERIF });
      txt(s, t, x, 2.9, 2.85, 0.35, { fontSize: 14.5, bold: true, fontFace: SERIF });
      txt(s, d, x, 3.3, 2.7, 0.85, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacing: 15 });
    });
    // 季度时间线
    hline(s, 0.75, 4.45, 11.83, 0.75, C.hair);
    const qt = [
      ['Q1', '入职融入 · 会员体系改版启动'], ['Q2', '会员改版上线 · 品牌焕新协作'],
      ['Q3', '杉竹市集新版立项与设计'], ['Q4', '新版上线 · 新人引导实验'],
    ];
    qt.forEach(([q, t], i) => {
      const x = 0.75 + i * 3.02;
      vline(s, x, 4.65, 0.85, 2.5, C.oat);
      txt(s, q, x + 0.2, 4.62, 1, 0.32, { fontSize: 14, italic: true, bold: true, color: C.terra, fontFace: SERIF });
      txt(s, t, x + 0.2, 4.98, 2.65, 0.65, { fontSize: 10, color: C.muted, valign: 'top', lineSpacing: 14 });
    });
    // Pull quote
    txt(s, '“', 0.75, 5.75, 0.8, 0.9, { fontSize: 44, color: C.terra, fontFace: SERIF });
    txt(s, '把每一件小事做完，再做下一件。', 1.6, 6.05, 10, 0.65, { fontSize: 24, bold: true, fontFace: SERIF });
    num(s, 3);
  }

  // ============ 案例页 helper ============
  const caseSlide = (n, page, no, title, kpiV, kpiL, role, bg, proc, result) => {
    const s = slide(); head(s, 'CHAPTER 02 · SELECTED WORKS', `案例${['一', '二'][n - 4]} · ${title}`, `P.0${page}`);
    vtext(s, `历时${no === '01' ? '十四' : '十一'}周`, 12.55, 1.9, { fontSize: 10, color: 'C99A85', lineSpacing: 14 });
    // 左栏
    txt(s, no, 0.75, 1.95, 1.5, 0.8, { fontSize: 34, italic: true, color: C.terra, fontFace: SERIF });
    txt(s, title, 0.75, 2.8, 3.6, 1.0, { fontSize: 21, bold: true, fontFace: SERIF, valign: 'top', lineSpacing: 30 });
    hline(s, 0.75, 4.05, 3.5, 1.8);
    txt(s, kpiV, 0.75, 4.2, 3.5, 0.7, { fontSize: 32, bold: true, color: C.terra, fontFace: SERIF });
    txt(s, kpiL, 0.75, 4.92, 3.5, 0.3, { fontSize: 11, color: C.muted });
    hline(s, 0.75, 5.3, 3.5, 0.75);
    s.addShape(pptx.ShapeType.roundRect, { x: 0.75, y: 5.55, w: 3.4, h: 0.5, rectRadius: 0.05, fill: { color: C.oat } });
    txt(s, role, 0.95, 5.6, 3.2, 0.4, { fontSize: 10.5 });
    vline(s, 4.55, 2.0, 4.6, 0.75, C.hair);
    // 右栏三卡
    const cols = [['背景', bg], ['过程', proc], ['成果', result]];
    cols.forEach(([label, body], i) => {
      const y = 2.0 + i * 1.62;
      s.addShape(pptx.ShapeType.roundRect, { x: 4.9, y, w: 7.65, h: 1.42, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.hair, width: 0.75 } });
      s.addShape(pptx.ShapeType.rect, { x: 4.9, y, w: 0.07, h: 1.42, fill: { color: C.terra } });
      txt(s, label, 5.2, y + 0.3, 0.9, 0.8, { fontSize: 15, bold: true, color: C.terra, fontFace: SERIF });
      vline(s, 6.15, y + 0.22, 0.98, 0.75, C.hair, true);
      txt(s, body, 6.4, y + 0.12, 6.0, 1.2, { fontSize: 11, color: C.softInk, valign: 'mid', lineSpacing: 16 });
    });
    num(s, page);
    return s;
  };

  // ============ 4 重点项目一 ============
  caseSlide(4, 4, '01', '「绿洲社区」会员体系 2.0', '+21%', '续费率提升 · 上线 90 天', '角色：主设计师 · 全程独立主导',
    '老体系已 3 年未动：权益杂乱、视觉陈旧，续费率连续 6 个季度走低，运营侧反馈「讲不清会员到底值在哪」。',
    '从 9 次用户访谈出发，重排权益信息架构；设计双轨成长体系，输出 40+ 组件并建立动态权益看板，全程 5 轮评审逐版收敛。',
    '上线 90 天，续费率提升 21%，会员页满意度 4.6 / 5；会员大礼包成为全年拉新效果最好的运营素材。');

  // ============ 5 重点项目二 ============
  caseSlide(5, 5, '02', '「杉竹市集」App 全新改版', '+34%', '下单转化提升 · 全量上线', '角色：设计负责人 · 带 2 名设计师',
    'App 页面信息过载，新用户下单转化低于大盘 18 个百分点；底层设计语言停留在旧版系统，迭代成本逐年升高。',
    '设计可视化「编辑级」框架；搭建新版设计系统与动效规范；发起 3 次可用性测试，联动研发做 6 次设计走查，一次通过率 92%。',
    '新版上线，下单转化率提升 34%，崩溃率下降 0.08 pt，差评提及界面问题减少六成；被收录进公司年度设计案例库。');

  // ============ 6 数据成果 ============
  {
    const s = slide(); head(s, 'CHAPTER 03 · NUMBERS', '设计落地后，业务指向上行', 'P.06');
    const rows = [
      ['会员续费率', 68, '+21%', true, '上线 90 天 · 对照 A 组'],
      ['下单转化率', 88, '+34%', false, '杉竹市集新版 · 全量后'],
      ['会员页 NPS', 61, '+14 分', true, '上线前后用户调研'],
      ['设计交付效率', 47, '+30%', false, '组件库复用后出稿时长'],
    ];
    rows.forEach(([label, pct, val, isTerra, note], i) => {
      const y = 2.05 + i * 1.08;
      txt(s, label, 0.75, y + 0.12, 1.95, 0.35, { fontSize: 13, bold: true, fontFace: SERIF, align: 'right' });
      const tx = 2.95, tw = 5.4;
      s.addShape(pptx.ShapeType.rect, { x: tx, y, w: tw, h: 0.62, fill: { color: C.oat } });
      s.addShape(pptx.ShapeType.rect, { x: tx, y, w: tw * pct / 100, h: 0.62, fill: { color: isTerra ? C.terra : C.ink } });
      txt(s, val, tx, y + 0.1, tw * pct / 100 - 0.15, 0.42, { fontSize: 13, bold: true, color: C.paper, align: 'right', fontFace: SERIF });
      txt(s, note, tx + tw + 0.2, y + 0.16, 1.35, 0.6, { fontSize: 8.5, color: C.muted, valign: 'mid', lineSpacing: 11 });
    });
    // 右侧引言
    vline(s, 9.95, 2.0, 4.3, 0.75, C.hair, true);
    txt(s, '数字是诚实的，\n过程也是。', 10.2, 2.15, 2.4, 1.6, { fontSize: 21, bold: true, fontFace: SERIF, lineSpacing: 30, valign: 'top' });
    s.addShape(pptx.ShapeType.rect, { x: 10.2, y: 4.1, w: 0.35, h: 0.18, fill: { color: C.terra } });
    txt(s, '2026 全年设计主导项\n落地业务指标', 10.65, 3.9, 2.1, 0.65, { fontSize: 10, color: C.ink, lineSpacing: 14, valign: 'top' });
    txt(s, '数据口径：与数据团队共验，含全量前后 30 天对照；灰字为观测口径说明。', 10.2, 4.9, 2.35, 1.3, { fontSize: 8.5, color: C.muted, valign: 'top', lineSpacing: 12 });
    num(s, 6);
  }

  // ============ 7 能力与成长 ============
  {
    const s = slide(); head(s, 'CHAPTER 03 · GROWTH', '能力矩阵：今年长出的几根筋骨', 'P.07');
    // 左侧矩阵卡
    s.addShape(pptx.ShapeType.roundRect, { x: 0.75, y: 1.95, w: 6.9, h: 4.75, rectRadius: 0.08, fill: { color: C.card }, line: { color: C.hair, width: 0.75 } });
    const skills = [['视觉表现', 90, '4.5'], ['交互逻辑', 82, '4.1'], ['设计系统', 78, '3.9'], ['数据解读', 64, '3.2'], ['用户研究', 56, '2.8']];
    skills.forEach(([name, pct, score], i) => {
      const y = 2.3 + i * 0.72;
      txt(s, name, 1.1, y, 1.3, 0.32, { fontSize: 12, bold: true, fontFace: SERIF, align: 'right' });
      const tx = 2.6, tw = 3.9;
      s.addShape(pptx.ShapeType.roundRect, { x: tx, y: y + 0.04, w: tw, h: 0.26, rectRadius: 0.13, fill: { color: C.oat } });
      s.addShape(pptx.ShapeType.roundRect, { x: tx, y: y + 0.04, w: tw * pct / 100, h: 0.26, rectRadius: 0.13, fill: { color: C.terra } });
      txt(s, score, tx + tw + 0.15, y - 0.02, 0.6, 0.35, { fontSize: 14, italic: true, bold: true, color: C.terra, fontFace: SERIF });
    });
    txt(s, '自评 + 直属主管 360° 评议，满分 5 分；深色为 2026 年末，浅痕为年初水位。', 1.1, 6.05, 6.2, 0.45, { fontSize: 9.5, color: C.muted, lineSpacing: 13 });
    hline(s, 1.1, 5.98, 6.2, 0.5, C.hair, true);
    // 右侧成长卡
    const grows = [
      ['学会了', '把设计决策写成一页纸讲清楚：背景、假设、权衡，一次评审通过率先做到位。'],
      ['正在练', '用数据说话 —— 已能独立读转化漏斗、定 A/B 实验的样本与终点。'],
      ['明年要啃', '系统性的用户研究方法：招募、访谈提纲、洞察沉淀，不再依赖用研同学兜底。'],
    ];
    grows.forEach(([t, d], i) => {
      const y = 2.0 + i * 1.55;
      hline(s, 8.05, y, 4.5, 1.6);
      txt(s, t, 8.05, y + 0.12, 4.5, 0.38, { fontSize: 15, bold: true, color: C.terra, fontFace: SERIF });
      txt(s, d, 8.05, y + 0.52, 4.4, 0.85, { fontSize: 10.5, color: C.softInk, valign: 'top', lineSpacing: 15 });
    });
    num(s, 7);
  }

  // ============ 8 不足与反思 ============
  {
    const s = slide(); head(s, 'CHAPTER 04 · REFLECTION', '不回避的部分：三个没做好的地方', 'P.08');
    const flaws = [
      ['其一', '节奏失控', 'Q3 同时接三个项目，两份稿子压线交付，质量靠返工兜底。', '接需求先看带宽，敢于说不；排期留 20% 缓冲，写进周报公开。'],
      ['其二', '商业思维偏弱', '大部分时间还在「把界面做好」，对收入结构、获客成本缺少直觉。', '每月跟着运营过一次大盘数据，把设计语言翻译成生意语言。'],
      ['其三', '带教投入不足', '两位新同学的培养计划执行零散，评审多为指出问题，少讲方法。', '固定双周带教例会，先讲为什么，再讲怎么改。'],
    ];
    flaws.forEach(([no, t, d, fix], i) => {
      const x = 0.75 + i * 4.05;
      // 阴影错位层 + 卡体
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.08, y: 2.28, w: 3.8, h: 3.35, rectRadius: 0.07, fill: { color: 'EBC9B8' } });
      s.addShape(pptx.ShapeType.roundRect, { x, y: 2.2, w: 3.8, h: 3.35, rectRadius: 0.07, fill: { color: C.oat }, line: { color: C.hair, width: 0.5 } });
      // 凸出标签
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.3, y: 1.95, w: 1.0, h: 0.5, rectRadius: 0.05, fill: { color: C.terra } });
      txt(s, no, x + 0.3, 1.98, 1.0, 0.44, { fontSize: 12, bold: true, color: C.paper, align: 'center', fontFace: SERIF, charSpacing: 2 });
      txt(s, t, x + 0.3, 2.62, 3.2, 0.45, { fontSize: 18, bold: true, fontFace: SERIF });
      txt(s, d, x + 0.3, 3.15, 3.2, 0.95, { fontSize: 11, color: C.softInk, valign: 'top', lineSpacing: 16 });
      hline(s, x + 0.3, 4.25, 3.2, 0.5, 'A89C83', true);
      txt(s, [
        { text: '教训  ', options: { bold: true, color: C.terraDeep, fontFace: SERIF } },
        { text: fix, options: { color: C.terraDeep } },
      ], { x: x + 0.3, y: 4.4, w: 3.2, h: 1.0, fontSize: 10.5, valign: 'top', lineSpacing: 15, margin: 0 });
    });
    txt(s, '“', 0.75, 5.85, 0.8, 0.9, { fontSize: 44, color: C.terra, fontFace: SERIF });
    txt(s, '复盘不是否定自己，是给明年的自己递一把梯子。', 1.6, 6.15, 10.5, 0.6, { fontSize: 21, bold: true, fontFace: SERIF });
    num(s, 8);
  }

  // ============ 9 2027 规划 ============
  {
    const s = slide(); head(s, 'CHAPTER 04 · LOOKING AHEAD', '2027：少做一点，做深一点', 'P.09');
    // 左：年度目标
    txt(s, '三个年度目标', 0.75, 1.95, 5, 0.4, { fontSize: 16, bold: true, fontFace: SERIF });
    hline(s, 0.75, 2.42, 5.4, 1.6);
    const goals = [
      ['G1', '设计系统全量落地', '组件复用率从 63% 提到 85%，协作成本再降一档。'],
      ['G2', '主导一条新业务线设计', '从 0 到 1 参与定义，而不只是承接需求。'],
      ['G3', '用研能力补位', '独立完成 2 轮完整的质性研究，输出团队级方法库。'],
    ];
    goals.forEach(([g, t, d], i) => {
      const y = 2.7 + i * 1.35;
      txt(s, g, 0.75, y, 0.9, 0.4, { fontSize: 16, italic: true, bold: true, color: C.terra, fontFace: SERIF });
      hline(s, 0.75, y + 0.44, 0.8, 1, C.terra);
      txt(s, t, 1.75, y - 0.02, 4.4, 0.4, { fontSize: 14.5, bold: true, fontFace: SERIF });
      txt(s, d, 1.75, y + 0.42, 4.4, 0.65, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacing: 14 });
    });
    // 分隔虚线 + 右侧路线图
    vline(s, 6.55, 1.95, 4.9, 0.75, C.hair, true);
    txt(s, '季度路线图', 6.9, 1.95, 5, 0.4, { fontSize: 16, bold: true, fontFace: SERIF });
    hline(s, 6.9, 2.42, 5.65, 1.6);
    const qms = [
      ['Q1', '系统审计与组件梳理'], ['Q2', '新业务线立项与设计 0→1'],
      ['Q3', '首轮用研 · 设计全量上线'], ['Q4', '复盘迭代 · 团队方法库沉淀'],
    ];
    qms.forEach(([q, t], i) => {
      const y = 2.7 + i * 0.92;
      s.addShape(pptx.ShapeType.roundRect, { x: 6.9, y, w: 5.65, h: 0.72, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.hair, width: 0.75 } });
      s.addShape(pptx.ShapeType.roundRect, { x: 7.1, y: y + 0.13, w: 0.75, h: 0.46, rectRadius: 0.05, fill: { color: C.terra } });
      txt(s, q, 7.1, y + 0.16, 0.75, 0.4, { fontSize: 13, italic: true, bold: true, color: C.paper, align: 'center', fontFace: SERIF });
      txt(s, t, 8.1, y + 0.18, 4.3, 0.4, { fontSize: 12.5, fontFace: SERIF });
    });
    s.addShape(pptx.ShapeType.rect, { x: 6.92, y: 6.55, w: 1.9, h: 0.045, fill: { color: C.terra } });
    txt(s, '原则：以终为始 —— 先想清楚要交什么，再决定做什么。', 6.9, 6.62, 5.7, 0.4, { fontSize: 11.5, bold: true, color: C.terraDeep, fontFace: SERIF });
    num(s, 9);
  }

  // ============ 10 尾页 ============
  {
    const s = slide();
    vtext(s, '感谢每一位同行者', 0.75, 1.7);
    // 虚线圆环装饰
    s.addShape(pptx.ShapeType.ellipse, { x: 10.9, y: 4.9, w: 3.6, h: 3.6, fill: { type: 'none' }, line: { color: 'D8967B', width: 1.2, dashType: 'dash' } });
    // 刊头
    hline(s, 0.75, 0.75, 11.83, 2.2);
    hline(s, 0.75, 1.15, 11.83, 0.75);
    txt(s, 'ANNUAL REVIEW 2026', 0.75, 0.78, 4.5, 0.34, { fontSize: 11, bold: true, charSpacing: 2 });
    txt(s, 'FINAL PAGE', 9.5, 0.78, 3.1, 0.34, { fontSize: 10, color: C.terra, align: 'right', charSpacing: 2 });
    txt(s, 'THE END · 来年再会', 1.35, 1.7, 6, 0.35, { fontSize: 11, color: C.terra, charSpacing: 4, bold: true });
    txt(s, [
      { text: '谢谢这一年的', options: { color: C.ink, breakLine: true } },
      { text: '每一次同行', options: { color: C.terra } },
    ], { x: 1.35, y: 2.25, w: 9, h: 2.1, fontSize: 44, bold: true, fontFace: SERIF, valign: 'mid', margin: 0, lineSpacing: 54 });
    hline(s, 1.35, 4.85, 11.2, 0.75, C.hair);
    [['述职人', '沈一苇 · 高级产品设计师'], ['邮箱', 'shenyiwei@example.com'], ['作品集', 'yiwei.design']].forEach(([k, v], i) => {
      txt(s, k, 1.35 + i * 3.9, 5.05, 3.5, 0.28, { fontSize: 10.5, color: C.muted, charSpacing: 1 });
      txt(s, v, 1.35 + i * 3.9, 5.38, 3.7, 0.4, { fontSize: 14.5, bold: true, fontFace: SERIF });
    });
    txt(s, '2027，我们继续在路上。', 1.35, 6.25, 8, 0.5, { fontSize: 17, bold: true, color: C.terra, fontFace: SERIF });
    num(s, 10);
  }

  return pptx;
}
