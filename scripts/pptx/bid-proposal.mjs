// 白桦创意 · 星洲银行竞标提案 PPTX（10 页，高端咨询风：米灰纸底 × 墨绿深棕 × 琥珀）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'F2F0EB', card: 'FAF9F5', ink: '33291F', inkDeep: '241C14',
  olive: '3D4A3A', oliveDeep: '2C3629', espresso: '3E2F25',
  amber: 'C99B2F', muted: '8A7F6E', faint: 'B3A996', line: 'DDD5C5', lineSoft: 'E8E2D4',
};
const SERIF = 'Georgia';
const SANS = 'Microsoft YaHei';

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9 (13.333 × 7.5 in)
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '竞标提案';
  pptx.title = '白桦创意 · 星洲银行 2027 年度品牌整合营销提案';
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: SANS, bodyFontFace: SANS, lang: 'zh-CN' };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.paper };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: SANS,
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const card = (s, x, y, w, h, fill = C.card) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { color: C.line, width: 1 } });
  const hline = (s, x, y, w, color = C.line, width = 1) =>
    s.addShape(pptx.ShapeType.line, { x, y, w, h: 0, line: { color, width } });
  const eyebrow = (s, label) => txt(s, label, 0.8, 0.42, 11, 0.3, { fontSize: 11, color: C.amber, charSpacing: 3, bold: true, fontFace: SERIF });
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.8, 0.76, 12, 0.72, { fontSize: 26, bold: true, color: C.inkDeep });
    hline(s, 0.8, 1.62, 11.73);
  };
  const pageno = (s) => txt(s, 'XZB-2027-BID-041', 0.8, 7.08, 3, 0.24, { fontSize: 8, color: C.faint, charSpacing: 2 });
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 11.7, 7.08, 0.95, 0.24, { fontSize: 9, color: C.faint, align: 'right', fontFace: SERIF });
  const cornerFrame = (s) => {
    // 四角琥珀 L 形细线
    const L = 1.15, m = 0.42, w = 1.5;
    s.addShape(pptx.ShapeType.line, { x: m, y: m, w: L, h: 0, line: { color: C.amber, width: w } });
    s.addShape(pptx.ShapeType.line, { x: m, y: m, w: 0, h: L, line: { color: C.amber, width: w } });
    s.addShape(pptx.ShapeType.line, { x: 13.333 - m - L, y: 7.5 - m, w: L, h: 0, line: { color: C.amber, width: w } });
    s.addShape(pptx.ShapeType.line, { x: 13.333 - m, y: 7.5 - m - L, w: 0, h: L, line: { color: C.amber, width: w } });
  };

  // 1 封面
  {
    const s = slide(); cornerFrame(s);
    s.addShape(pptx.ShapeType.rect, { x: 0.85, y: 0.95, w: 0.42, h: 0.42, fill: { color: C.olive } });
    txt(s, 'B', 0.85, 0.95, 0.42, 0.42, { fontSize: 20, bold: true, color: 'F4EFE2', align: 'center', fontFace: SERIF });
    txt(s, '白桦创意', 1.42, 1.0, 2.4, 0.34, { fontSize: 14, bold: true, color: C.espresso });
    txt(s, 'BIRCH & PARTNERS', 2.85, 1.05, 4, 0.26, { fontSize: 10, color: C.muted, charSpacing: 2, fontFace: SERIF });
    txt(s, '竞标提案 · COMPETITIVE PROPOSAL', 0.85, 2.0, 9, 0.35, { fontSize: 12, color: C.olive, charSpacing: 4 });
    s.addText([
      { text: '让银行重新成为', options: { color: C.olive, breakLine: true } },
      { text: '生活的主角', options: { color: C.inkDeep } },
    ], { x: 0.85, y: 2.45, w: 11.5, h: 1.9, fontSize: 44, bold: true, fontFace: SERIF, valign: 'mid', margin: 0 });
    txt(s, '星洲银行 2027 年度品牌整合营销服务 · 竞标方案', 0.85, 4.5, 10, 0.4, { fontSize: 15, color: C.muted });
    hline(s, 0.85, 5.2, 11.6);
    [['致', '星洲银行股份有限公司'], ['投标方', '白桦创意咨询有限公司'], ['项目编号', 'XZB-2027-BID-041']].forEach(([k, v], i) => {
      txt(s, k, 0.85 + i * 3.9, 5.45, 3.6, 0.28, { fontSize: 10, color: C.faint, charSpacing: 2 });
      txt(s, v, 0.85 + i * 3.9, 5.78, 3.6, 0.4, { fontSize: 15, color: C.ink });
    });
    txt(s, 'CONFIDENTIAL · 仅供评审使用', 0.85, 7.08, 5, 0.24, { fontSize: 8, color: C.faint, charSpacing: 3 });
    num(s, 1);
  }

  // 2 我们对贵行的理解
  {
    const s = slide(); head(s, '01 · UNDERSTANDING', '贵行要的不是一次传播，而是一次品牌资产的重建');
    const items = [
      ['01', '品牌认知断层', '星洲银行在 35 岁以上客群中是「稳健可靠」的代名词，但在年轻客群中近乎隐形 —— 品牌正在被代际交替稀释。'],
      ['02', '沟通语言错位', '利率、安全、规模 —— 银行惯用的叙事与年轻一代的「生活方式语言」存在系统性错位，信任无法被翻译成偏爱。'],
      ['03', '渠道体验割裂', '线上 App、线下网点、社交媒体三套面孔，品牌资产无法在触点之间累积，每一次触达都在从零开始。'],
    ];
    items.forEach(([n, t, d], i) => {
      const x = 0.8 + i * 4.05;
      s.addShape(pptx.ShapeType.rect, { x, y: 2.05, w: 3.65, h: 0.045, fill: { color: C.olive } });
      txt(s, n, x, 2.25, 2, 0.55, { fontSize: 26, bold: true, color: C.amber, fontFace: SERIF });
      txt(s, t, x, 2.95, 3.5, 0.42, { fontSize: 17, bold: true, color: C.inkDeep });
      txt(s, d, x, 3.5, 3.5, 1.7, { fontSize: 12, color: C.muted, valign: 'top', lineSpacingMultiple: 1.5 });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.8, y: 5.75, w: 0.05, h: 0.72, fill: { color: C.amber } });
    s.addShape(pptx.ShapeType.rect, { x: 0.85, y: 5.75, w: 11.68, h: 0.72, fill: { color: 'F4EFE2' } });
    txt(s, '以上三点，正是本次整合营销必须一次性回答的问题 —— 重建认知、统一语言、贯通体验。', 1.1, 5.85, 11.2, 0.52, { fontSize: 14, color: C.olive, bold: true });
    pageno(s); num(s, 2);
  }

  // 3 市场挑战与机会
  {
    const s = slide(); head(s, '02 · MARKET', '银行业年轻化的窗口，正在收窄 —— 但尚未关闭');
    card(s, 0.8, 1.95, 7.1, 4.7);
    txt(s, '18–30 岁用户首选银行渠道占比（%）', 1.05, 2.15, 6, 0.3, { fontSize: 10, color: C.muted });
    const data = [92, 64, 47, 28, 11];
    const labels = ['手机银行', '短视频', '社交平台', '线下网点', '传统广告'];
    const baseY = 6.1, maxH = 3.3;
    data.forEach((v, i) => {
      const x = 1.25 + i * 1.3, h = maxH * v / 100;
      s.addShape(pptx.ShapeType.rect, { x, y: baseY - h, w: 0.72, h, fill: { color: i === 0 ? C.amber : C.olive } });
      txt(s, labels[i], x - 0.35, baseY + 0.08, 1.45, 0.28, { fontSize: 9, color: C.muted, align: 'center' });
    });
    [['76%', '年轻用户表示「记不清任何一家银行的广告」'], ['3.4 年', '年轻客群更换主银行的平均周期，且逐年缩短'], ['¥4.6 万亿', '2027 年年轻客群可投资金融资产规模预估']].forEach(([v, l], i) => {
      const y = 2.1 + i * 1.55;
      hline(s, 8.3, y + 0.12, 0.001);
      s.addShape(pptx.ShapeType.rect, { x: 8.25, y, w: 0.018, h: 1.25, fill: { color: C.line } });
      txt(s, v, 8.55, y, 4, 0.6, { fontSize: 30, bold: true, color: C.espresso, fontFace: SERIF });
      txt(s, l, 8.55, y + 0.66, 3.9, 0.6, { fontSize: 11, color: C.muted, valign: 'top' });
    });
    pageno(s); num(s, 3);
  }

  // 4 核心策略
  {
    const s = slide(); head(s, '03 · STRATEGY', '核心策略：让银行重新成为生活的主角');
    s.addShape(pptx.ShapeType.rect, { x: 0.8, y: 2.25, w: 0.06, h: 3.6, fill: { color: C.amber } });
    txt(s, '银行不该是生活的「办事大厅」，\n而该是生活叙事的共谋者。', 1.25, 2.3, 6.9, 1.5, { fontSize: 22, bold: true, color: C.inkDeep, valign: 'top', lineSpacingMultiple: 1.35 });
    txt(s, '我们不再追问「年轻人喜欢什么」，而是回答一个更本质的问题：在每一个值得被记住的人生时刻 —— 第一笔工资、第一次创业、第一个家 —— 星洲银行以什么身份在场？答案不是赞助商，而是主角之一。', 1.25, 4.0, 6.7, 2.0, { fontSize: 13, color: C.muted, valign: 'top', lineSpacingMultiple: 1.55 });
    const steps = [
      ['移位', '从「金融功能」叙事移位到「人生时刻」叙事'],
      ['代言', '让用户真实故事取代银行的自我表扬'],
      ['贯通', '线上内容、线下网点、产品界面，同一套语言，同一套视觉'],
    ];
    steps.forEach(([b, d], i) => {
      const y = 2.25 + i * 1.3;
      card(s, 8.3, y, 4.2, 1.1);
      txt(s, b, 8.55, y + 0.1, 1.1, 0.9, { fontSize: 18, bold: true, color: C.amber, fontFace: SERIF });
      txt(s, d, 9.7, y + 0.12, 2.65, 0.86, { fontSize: 11, color: C.ink, lineSpacingMultiple: 1.35 });
    });
    pageno(s); num(s, 4);
  }

  // 5 创意概念
  {
    const s = slide(); head(s, '04 · CREATIVE', '大创意：「账户里的 365 天」—— 用一年生活讲清一家银行');
    txt(s, 'BIG IDEA', 0.8, 2.0, 3, 0.3, { fontSize: 10, color: C.amber, charSpacing: 4, bold: true, fontFace: SERIF });
    s.addText([
      { text: '账户里的', options: { color: C.inkDeep } },
      { text: ' 365 ', options: { color: C.olive, fontFace: SERIF } },
      { text: '天', options: { color: C.inkDeep } },
    ], { x: 0.8, y: 2.35, w: 6.6, h: 0.85, fontSize: 36, bold: true, fontFace: SANS, valign: 'mid', margin: 0 });
    txt(s, '跟拍 12 位真实用户的一年：账户流水背后，是婚礼、创业、留学与深夜的便利店。星洲银行只在最对的时刻出现 —— 不喧哗，但从未缺席。', 0.8, 3.35, 6.4, 1.1, { fontSize: 13, color: C.muted, valign: 'top', lineSpacingMultiple: 1.5 });
    ['12 支生活纪录片短片 + 年度品牌主题片', '「365 天账单」H5：用户生成自己的年度生活故事', '网点「时刻橱窗」：把真实用户故事放进城市街角'].forEach((t, i) => {
      const y = 4.7 + i * 0.52;
      s.addShape(pptx.ShapeType.rect, { x: 0.8, y: y + 0.14, w: 0.5, h: 0.018, fill: { color: C.amber } });
      txt(s, t, 1.5, y, 5.8, 0.4, { fontSize: 12, color: C.ink });
    });
    // 右侧色块拼贴
    const tiles = [
      [8.0, 2.0, 2.3, 4.45, C.olive, 'E9E4D3', '影像基调', '胶片质感 · 手持镜头'],
      [10.45, 2.0, 2.05, 2.15, C.espresso, 'E9E2D8', '主视觉色', '墨绿 × 暖米 × 琥珀'],
      [10.45, 4.3, 2.05, 2.15, C.amber, '3A2E14', '字标系统', '衬线标题 · 留白优先'],
    ];
    tiles.forEach(([x, y, w, h, fill, fg, t1, t2]) => {
      s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill } });
      txt(s, `${t1}\n${t2}`, x + 0.22, y + h - 1.1, w - 0.4, 0.9, { fontSize: 11, color: fg, valign: 'bottom', lineSpacingMultiple: 1.4 });
    });
    pageno(s); num(s, 5);
  }

  // 6 服务内容与交付
  {
    const s = slide(); head(s, '05 · SCOPE', '四大服务模块，覆盖品牌整合营销的完整闭环');
    const mods = [
      ['Ⅰ', '品牌战略与定位', ['品牌资产审计与人群研究', '年度品牌策略屋与传播主题', '视觉与语言体系焕新指引'], '交付：品牌策略手册 · 视觉指引'],
      ['Ⅱ', '创意与内容制作', ['年度大创意与战役企划', '12 支纪实短片 + 品牌主题片', '社交媒体日常内容矩阵'], '交付：创意企划案 · 成片素材库'],
      ['Ⅲ', '媒介与触点整合', ['全媒体投放策略与排期', '网点「时刻橱窗」改造方案', 'App 与私域内容协同'], '交付：媒介排期表 · 触点改造图'],
      ['Ⅳ', '效果追踪与优化', ['品牌健康度季度追踪', '战役复盘与归因分析', '月度优化建议报告'], '交付：季度追踪报告 · 复盘档案'],
    ];
    mods.forEach(([rn, t, list, out], i) => {
      const x = 0.8 + i * 3.0;
      card(s, x, 1.95, 2.8, 4.6);
      s.addShape(pptx.ShapeType.rect, { x, y: 1.95, w: 2.8, h: 0.05, fill: { color: i % 2 ? C.amber : C.olive } });
      txt(s, rn, x + 0.25, 2.2, 1.6, 0.5, { fontSize: 24, bold: true, color: C.amber, fontFace: SERIF });
      txt(s, t, x + 0.25, 2.8, 2.4, 0.4, { fontSize: 15, bold: true, color: C.inkDeep });
      list.forEach((li, j) => txt(s, `— ${li}`, x + 0.25, 3.35 + j * 0.62, 2.4, 0.55, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.2 }));
      hline(s, x + 0.25, 5.85, 2.3, C.line, 0.75);
      txt(s, out, x + 0.25, 5.95, 2.4, 0.5, { fontSize: 8.5, color: C.olive, valign: 'top' });
    });
    pageno(s); num(s, 6);
  }

  // 7 项目团队
  {
    const s = slide(); head(s, '06 · TEAM', '一个懂金融、更懂生活的服务团队');
    const team = [
      ['顾', '顾 远山', '项目总顾问 · 创始人', '深耕金融品牌 16 年，主持过 3 家全国性银行的整体品牌焕新。', C.olive],
      ['沈', '沈 以宁', '策略合伙人', '前国际咨询公司品牌策略总监，以「结论先行」的方法论著称。', C.espresso],
      ['陆', '陆 知白', '执行创意总监', '纪录片导演出身，作品获国内外广告节 12 项大奖，擅长真实叙事。', C.amber],
      ['乔', '乔 安歌', '客户总监', '服务银行与保险客户 9 年，以零逾期交付记录管理的项目超过 40 个。', '6B7F67'],
    ];
    team.forEach(([ini, name, role, bio, avc], i) => {
      const x = 0.8 + i * 3.0;
      card(s, x, 1.95, 2.8, 3.95);
      s.addShape(pptx.ShapeType.ellipse, { x: x + 1.0, y: 2.25, w: 0.8, h: 0.8, fill: { color: avc } });
      txt(s, ini, x + 1.0, 2.25, 0.8, 0.8, { fontSize: 22, bold: true, color: 'F4EFE2', align: 'center', fontFace: SERIF });
      txt(s, name, x, 3.25, 2.8, 0.42, { fontSize: 17, bold: true, color: C.inkDeep, align: 'center' });
      txt(s, role, x, 3.72, 2.8, 0.32, { fontSize: 10, color: C.amber, align: 'center' });
      txt(s, bio, x + 0.3, 4.2, 2.2, 1.5, { fontSize: 10.5, color: C.muted, align: 'center', valign: 'top', lineSpacingMultiple: 1.45 });
    });
    txt(s, '项目常驻团队 9 人 · 策略 / 创意 / 制作 / 媒介四条线并行 · 贵行专属服务群 7×12 小时响应', 0.8, 6.35, 11.7, 0.35, { fontSize: 12, color: C.muted, align: 'center' });
    pageno(s); num(s, 7);
  }

  // 8 案例背书
  {
    const s = slide(); head(s, '07 · PROOF', '我们服务过的金融机构，都完成了年轻化转身');
    const cases = [
      ['临', '临川农商银行', '区域银行品牌焕新 · 2025', '以「家乡的一万种可能」系列纪实短片，把一家县域银行讲成了年轻人的乡愁符号。',
        [['+212%', '30 岁以下新开户'], ['4.8 亿', '全网话题曝光'], ['金奖', '财经传媒大奖']], C.olive],
      ['岭', '岭东信托', '高净值品牌内容体系 · 2024', '将晦涩的财富管理语言改写为「家庭时间资产」叙事，重塑内容获客漏斗。',
        [['×3.6', '有效咨询线索'], ['67%', '内容获客占比'], ['11 个月', '认知提升周期']], C.espresso],
      ['砚', '砚台保险经纪', '年轻化整合战役 · 2024', '「人生下半场」跨屏战役打通社交媒体与线下顾问体系，让保险第一次被主动讨论。',
        [['+89%', '25-35 岁咨询量'], ['NPS +24', '净推荐值变化'], ['银奖', '整合营销案例']], C.amber],
    ];
    cases.forEach(([mark, name, sub, desc, stats, mc], i) => {
      const x = 0.8 + i * 4.05;
      card(s, x, 1.95, 3.68, 4.65);
      s.addShape(pptx.ShapeType.rect, { x: x + 0.28, y: 2.22, w: 0.52, h: 0.52, fill: { color: mc } });
      txt(s, mark, x + 0.28, 2.22, 0.52, 0.52, { fontSize: 16, bold: true, color: 'F4EFE2', align: 'center', fontFace: SERIF });
      txt(s, name, x + 0.95, 2.24, 2.6, 0.32, { fontSize: 15, bold: true, color: C.inkDeep });
      txt(s, sub, x + 0.95, 2.56, 2.6, 0.26, { fontSize: 8.5, color: C.faint });
      hline(s, x + 0.28, 2.95, 3.1, C.line, 0.75);
      txt(s, desc, x + 0.28, 3.1, 3.12, 1.35, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.45 });
      hline(s, x + 0.28, 4.55, 3.1, C.line, 0.75);
      stats.forEach(([v, l], j) => {
        const sx = x + 0.28 + j * 1.07;
        txt(s, v, sx, 4.7, 1.05, 0.5, { fontSize: 14, bold: true, color: C.olive, fontFace: SERIF });
        txt(s, l, sx, 5.25, 1.05, 0.6, { fontSize: 7.5, color: C.faint, valign: 'top' });
      });
    });
    pageno(s); num(s, 8);
  }

  // 9 服务报价与周期
  {
    const s = slide(); head(s, '08 · COMMERCIAL', '透明分阶段报价，费用与交付严格挂钩');
    const rows = [
      ['第一阶段', '品牌审计 · 策略定位 · 视觉指引', '2027.01 — 03', '¥ 1,860,000'],
      ['第二阶段', '大创意企划 · 短片制作 · 战役上线', '2027.03 — 08', '¥ 4,920,000'],
      ['第三阶段', '媒介执行 · 触点改造 · 内容运营', '2027.06 — 12', '¥ 2,380,000'],
      ['第四阶段', '效果追踪 · 季度复盘 · 年度总结', '2027.04 — 12', '¥ 940,000'],
      ['合计', '年度整合营销全案服务', '12 个月', '¥ 10,100,000'],
    ];
    const cols = [[0.8, 1.7, '阶段'], [2.5, 5.5, '服务内容'], [8.0, 2.0, '周期'], [10.0, 2.5, '费用（含税）']];
    // 表头
    s.addShape(pptx.ShapeType.rect, { x: 0.8, y: 1.95, w: 11.7, h: 0.5, fill: { color: C.olive } });
    cols.forEach(([x, w, label]) => txt(s, label, x + 0.2, 1.98, w - 0.4, 0.44, { fontSize: 11, bold: true, color: 'F2F0EB', charSpacing: 2, fontFace: SERIF }));
    rows.forEach((row, ri) => {
      const y = 2.45 + ri * 0.52;
      if (ri === rows.length - 1) s.addShape(pptx.ShapeType.rect, { x: 0.8, y, w: 11.7, h: 0.52, fill: { color: 'F0E8D4' } });
      else s.addShape(pptx.ShapeType.rect, { x: 0.8, y, w: 11.7, h: 0.52, fill: { color: C.card }, line: { color: C.lineSoft, width: 0.5 } });
      row.forEach((cell, ci) => {
        const [x, w] = cols[ci];
        txt(s, cell, x + 0.2, y + 0.03, w - 0.4, 0.46, {
          fontSize: ci === 3 ? 13 : 11.5,
          bold: ri === rows.length - 1 || ci === 3,
          color: ci === 3 ? (ri === rows.length - 1 ? C.amber : C.espresso) : (ci === 0 ? C.muted : C.ink),
          fontFace: ci === 3 ? SERIF : SANS,
          align: ci === 3 ? 'right' : 'left',
        });
      });
    });
    // 付款节奏
    txt(s, '付款节奏', 0.8, 5.35, 3, 0.35, { fontSize: 14, bold: true, color: C.inkDeep });
    const pays = [['30%', '合同签订后 15 日内', 30, C.card], ['40%', '阶段成果验收后', 40, 'EDEBDD'], ['20%', '年度战役上线后', 20, 'F0E8D4'], ['10%', '年度复盘交付后', 10, 'E9E0DB']];
    const totalW = 11.7;
    let px = 0.8;
    pays.forEach(([pct, label, share, fill], i) => {
      const w = totalW * share / 100;
      s.addShape(pptx.ShapeType.rect, { x: px, y: 5.8, w: w - 0.02, h: 0.85, fill: { color: fill }, line: { color: C.line, width: 0.5 } });
      txt(s, pct, px + 0.15, 5.88, w - 0.3, 0.35, { fontSize: 16, bold: true, color: C.espresso, fontFace: SERIF });
      txt(s, label, px + 0.15, 6.24, w - 0.3, 0.3, { fontSize: 8.5, color: C.muted });
      px += w;
    });
    txt(s, '媒介采买费用实报实销，收取 5% 服务费 · 以上报价有效期至 2027 年 1 月 31 日', 0.8, 6.78, 11.7, 0.26, { fontSize: 8.5, color: C.faint });
    pageno(s); num(s, 9);
  }

  // 10 尾页
  {
    const s = slide(); cornerFrame(s);
    txt(s, 'EPILOGUE', 0.85, 1.35, 11.6, 0.35, { fontSize: 12, color: C.olive, charSpacing: 5 });
    s.addText([
      { text: '期待与星洲银行', options: { color: C.inkDeep } },
      { text: '同行', options: { color: C.olive } },
    ], { x: 0.85, y: 1.85, w: 11.6, h: 1.1, fontSize: 42, bold: true, fontFace: SERIF, valign: 'mid', margin: 0 });
    txt(s, '我们珍视的从来不是一份合同，而是一段能共同写进案例史的合作。', 0.85, 3.15, 11, 0.4, { fontSize: 15, color: C.muted });
    hline(s, 0.85, 3.95, 11.6);
    [['项目联络', '乔安歌 · 客户总监'], ['电子邮箱', 'proposal@birchpartners.example'], ['标书编号', 'XZB-2027-BID-041']].forEach(([k, v], i) => {
      txt(s, k, 0.85 + i * 3.9, 4.2, 3.7, 0.28, { fontSize: 10, color: C.faint, charSpacing: 2 });
      txt(s, v, 0.85 + i * 3.9, 4.55, 3.7, 0.4, { fontSize: 14, color: C.ink });
    });
    txt(s, '本提案内容未经书面许可，不得向第三方披露 · 白桦创意咨询有限公司 敬呈', 0.85, 6.2, 11.6, 0.35, { fontSize: 10, color: C.faint });
    num(s, 10);
  }

  return pptx;
}
