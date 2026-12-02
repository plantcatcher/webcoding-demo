// 远川研究院 · 固态电池行业深度研报 PPTX（10 页，白底金融研报风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'FFFFFF', ink: '14213D', muted: '5D6B8A', faint: '8B97B3',
  up: 'D63031', down: '00A86B',
  line: 'D9DEE9', hairline: 'E8EBF2', shade: 'F4F6FA', shade2: 'ECEFF6',
  navy2: '33456E', navy3: '46587E', navy4: '6D80A4', navy5: '9AA8C4',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '行业深度研究';
  pptx.title = '2026 中国固态电池行业深度研究 · 远川研究院';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN',
  };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.paper };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei',
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const box = (s, x, y, w, h, fill = C.paper, lineColor = C.line) =>
    s.addShape(pptx.ShapeType.rect, {
      x, y, w, h, fill: { color: fill }, line: { color: lineColor, width: 1 },
    });
  // 研报式页眉（第 2-10 页）
  const rptHead = (s) => {
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0.52, w: 13.333, h: 0.02, fill: { color: C.ink } });
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0.575, w: 13.333, h: 0.008, fill: { color: C.ink } });
    txt(s, [
      { text: '远川研究院', options: { bold: true, color: C.ink } },
      { text: ' · 行业深度报告 · 固态电池', options: { color: C.muted } },
    ], 0.75, 0.12, 7.5, 0.32, { fontSize: 10 });
    txt(s, '2026-12-03 · 评级：买入（维持）', 9.0, 0.12, 3.6, 0.32, { fontSize: 9, color: C.faint, align: 'right' });
  };
  const head = (s, label, title) => {
    txt(s, label, 0.75, 0.78, 11, 0.3, { fontSize: 10, color: C.up, charSpacing: 3, bold: true });
    txt(s, title, 0.75, 1.1, 11.8, 0.65, { fontSize: 26, bold: true });
  };
  const num = (s, n) => txt(s, `${n} / 10`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: C.faint, align: 'right' });
  const hline = (s, x, y, w, color = C.line, width = 1) =>
    s.addShape(pptx.ShapeType.line, { x, y, w, h: 0, line: { color, width } });

  // 通用数据表绘制：rows[行][列]，col0 为行头
  const table = (s, rows, x, y, widths, rowH, opt = {}) => {
    const totalW = widths.reduce((a, b) => a + b, 0);
    rows.forEach((row, ri) => {
      const isHead = ri === 0;
      const yy = y + ri * rowH;
      let xx = x;
      if (isHead) s.addShape(pptx.ShapeType.rect, { x, y: yy, w: totalW, h: rowH, fill: { color: C.ink } });
      row.forEach((cell, ci) => {
        const cellOpt = typeof cell === 'object' ? cell : { text: cell };
        if (!isHead) {
          const fill = cellOpt.fill !== undefined ? cellOpt.fill
            : ci === 0 ? (ri % 2 === 0 ? C.shade2 : C.shade)
            : (ri % 2 === 0 ? C.paper : C.shade);
          if (fill) s.addShape(pptx.ShapeType.rect, { x: xx, y: yy, w: widths[ci], h: rowH, fill: { color: fill } });
        }
        txt(s, cellOpt.text, xx + 0.08, yy, widths[ci] - 0.16, rowH, {
          fontSize: opt.fontSize || 11,
          bold: isHead || ci === 0 || !!cellOpt.bold,
          color: isHead ? 'FFFFFF' : (cellOpt.color || C.ink),
          align: ci === 0 ? 'left' : (opt.align || 'left'),
        });
        xx += widths[ci];
      });
    });
    // 顶底粗线
    const totalH = rows.length * rowH;
    s.addShape(pptx.ShapeType.rect, { x, y: y - 0.01, w: totalW, h: 0.02, fill: { color: C.ink } });
    s.addShape(pptx.ShapeType.rect, { x, y: y + totalH, w: totalW, h: 0.02, fill: { color: C.ink } });
    return totalH;
  };

  // ===== 1 封面 =====
  {
    const s = slide();
    // 相框双线
    box(s, 0.55, 0.5, 12.23, 6.5, C.paper, C.ink);
    box(s, 0.67, 0.62, 11.99, 6.26, 'FFFFFF', C.line);
    // 报头
    s.addShape(pptx.ShapeType.rect, { x: 1.0, y: 0.98, w: 0.5, h: 0.5, fill: { color: C.ink } });
    txt(s, '远', 1.0, 0.98, 0.5, 0.5, { fontSize: 16, bold: true, color: 'FFFFFF', align: 'center' });
    txt(s, '远川研究院', 1.65, 0.92, 3.5, 0.35, { fontSize: 15, bold: true, charSpacing: 4 });
    txt(s, 'YUANCHUAN CAPITAL RESEARCH', 1.65, 1.27, 4.5, 0.22, { fontSize: 7, color: C.faint, charSpacing: 2 });
    box(s, 9.3, 1.0, 3.0, 0.42, C.shade, C.line);
    txt(s, '行业深度报告 · 电力设备及新能源', 9.3, 1.0, 3.0, 0.42, { fontSize: 9, color: C.muted, align: 'center' });
    hline(s, 1.0, 1.72, 11.3, C.ink, 2.5);
    hline(s, 1.0, 1.78, 11.3, C.ink, 0.75);
    // 标题区
    txt(s, '行业深度研究 · INDUSTRY DEEP REPORT', 1.0, 2.15, 10, 0.35, { fontSize: 12, color: C.up, charSpacing: 4, bold: true });
    txt(s, [
      { text: '2026 中国固态电池', options: { breakLine: true } },
      { text: '行业深度研究', options: {} },
    ], { x: 1.0, y: 2.55, w: 11.3, h: 1.9, fontSize: 44, bold: true, fontFace: 'Microsoft YaHei', color: C.ink, valign: 'mid', margin: 0 });
    txt(s, '技术拐点临近，产业化元年开启 —— 从「实验室奇迹」到「产线现实」的价值重估', 1.0, 4.5, 11.3, 0.4, { fontSize: 14, color: C.muted });
    // 评级徽章 + 事实
    s.addShape(pptx.ShapeType.rect, { x: 1.0, y: 5.05, w: 0.85, h: 0.44, fill: { color: C.up } });
    txt(s, '评级', 1.0, 5.05, 0.85, 0.44, { fontSize: 10, bold: true, color: 'FFFFFF', align: 'center' });
    s.addShape(pptx.ShapeType.rect, { x: 1.85, y: 5.05, w: 1.95, h: 0.44, fill: { color: C.paper }, line: { color: C.up, width: 1.5 } });
    txt(s, '买入（维持）', 1.85, 5.05, 1.95, 0.44, { fontSize: 14, bold: true, color: C.up, align: 'center' });
    [['首次覆盖', '2025.09.16'], ['本报告日期', '2026.12.03'], ['报告页数', '32 页']].forEach(([k, v], i) => {
      txt(s, k, 4.3 + i * 2.5, 5.0, 2.3, 0.25, { fontSize: 9, color: C.faint });
      txt(s, v, 4.3 + i * 2.5, 5.25, 2.3, 0.3, { fontSize: 12, bold: true });
    });
    // 分析师
    hline(s, 1.0, 5.85, 11.3, C.ink, 1);
    const team = [
      ['首席分析师', '沈知远  S0940523120008'],
      ['联席分析师', '顾晚晴  S0940524010002'],
      ['研究助理', '陆乘风'],
    ];
    team.forEach(([role, name], i) => {
      const xx = 1.0 + i * 3.85;
      txt(s, role, xx, 5.98, 3.6, 0.25, { fontSize: 9, color: C.faint, charSpacing: 1 });
      txt(s, name, xx, 6.22, 3.6, 0.3, { fontSize: 12, bold: true });
      if (i < 2) s.addShape(pptx.ShapeType.line, { x: xx + 3.68, y: 5.95, w: 0, h: 0.6, line: { color: C.hairline, width: 1 } });
    });
    txt(s, '本报告为虚构示例内容，仅用于模板演示，不构成任何投资建议', 1.0, 6.62, 11.3, 0.25, { fontSize: 8, color: C.faint });
    num(s, 1);
  }

  // ===== 2 核心观点 =====
  {
    const s = slide(); rptHead(s); head(s, '核心观点 · KEY POINTS', '投资要点：产业化元年，重估固态产业链');
    const points = [
      ['01', '产业化拐点已至，2027 年进入量产元年', '预计 2026 年半固态电池装车量达 42GWh，全固态完成中试定型；2027 年半固态渗透率突破 8%，全固态小批量上车验证。材料体系成本曲线在 2026-2028 年陡峭下移。'],
      ['02', '市场规模五年八倍，2030 年剑指 2,800 亿', '预计 2030 年中国固态电池市场规模达 2,816 亿元，2026-2030 年复合增速 71.4%；车用动力占比超六成，低空飞行器与高端消费电子构成第二成长曲线。'],
      ['03', '硫化物路线胜出概率最大，但氧化物先放量', '硫化物凭借最高离子电导率成为全固态主流共识；氧化物因工艺成熟度率先在消费电子半固态放量；聚合物路线退守柔性器件等细分场景。'],
      ['04', '材料端弹性大于电芯端，正极与电解质最受益', '固态电解质与高镍富锂正极合计占电芯成本约 47%；干法电极、等静压设备迎来从 0 到 1 的订单弹性。'],
      ['05', '维持行业「买入」评级，关注三条配置主线', '建议关注：（1）量产进度领先的电芯龙头；（2）卡位固态电解质前驱体的材料平台型公司；（3）率先绑定主机厂、进入车规验证的设备与工艺供应商。'],
    ];
    points.forEach(([n, t, d], i) => {
      const y = 1.95 + i * 1.0;
      box(s, 0.75, y, 11.8, 0.88);
      txt(s, n, 1.0, y + 0.18, 0.8, 0.5, { fontSize: 24, bold: true, color: C.up });
      s.addShape(pptx.ShapeType.rect, { x: 1.85, y: y + 0.22, w: 0.09, h: 0.16, fill: { color: C.ink } });
      txt(s, t, 2.05, y + 0.1, 10.3, 0.32, { fontSize: 13.5, bold: true });
      txt(s, d, 2.05, y + 0.43, 10.3, 0.4, { fontSize: 9.5, color: C.muted, valign: 'top' });
    });
    num(s, 2);
  }

  // ===== 3 行业概览 =====
  {
    const s = slide(); rptHead(s); head(s, '一、行业概览 · MARKET', '市场规模五年八倍，渗透率爬坡加速');
    // 左：市场规模柱状图
    box(s, 0.75, 1.95, 6.9, 4.55);
    txt(s, [
      { text: '图表 1：中国固态电池市场规模（亿元）', options: { bold: true } },
      { text: '  资料来源：远川研究院测算', options: { fontSize: 8, color: C.faint } },
    ], 1.0, 2.12, 6.4, 0.3, { fontSize: 11 });
    const data = [126, 388, 764, 1198, 1846, 2816];
    const labels = ['2025', '2026E', '2027E', '2028E', '2029E', '2030E'];
    const baseY = 5.85, maxH = 2.9;
    s.addShape(pptx.ShapeType.rect, { x: 1.35, y: baseY, w: 5.9, h: 0.018, fill: { color: C.ink } });
    data.forEach((v, i) => {
      const x = 1.5 + i * 0.97, h = maxH * v / 2816;
      s.addShape(pptx.ShapeType.rect, { x, y: baseY - h, w: 0.55, h, fill: { color: i === 5 ? C.navy3 : C.ink } });
      txt(s, v.toLocaleString('en-US'), x - 0.2, baseY - h - 0.3, 0.95, 0.25, { fontSize: 9, bold: true, align: 'center' });
      txt(s, labels[i], x - 0.2, baseY + 0.08, 0.95, 0.25, { fontSize: 9, color: C.muted, align: 'center' });
    });
    // 右上：渗透率面积图（用折线+散点近似）
    box(s, 7.9, 1.95, 4.65, 2.6);
    txt(s, [
      { text: '图表 2：半固态渗透率（车用，%）', options: { bold: true } },
      { text: '  资料来源：远川研究院测算', options: { fontSize: 8, color: C.faint } },
    ], 8.1, 2.1, 4.3, 0.3, { fontSize: 10 });
    const pen = [[8.35, 4.05], [9.1, 3.8], [9.85, 3.35], [10.6, 2.9], [11.35, 2.55]]; // 底部高=值低
    for (let i = 0; i < pen.length - 1; i++) {
      const [x1, y1] = pen[i], [x2, y2] = pen[i + 1];
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx) * 180 / Math.PI;
      s.addShape(pptx.ShapeType.line, {
        x: x1, y: y1, w: dx, h: dy, line: { color: C.up, width: 2 },
      });
    }
    pen.forEach(([x, y]) => s.addShape(pptx.ShapeType.ellipse, { x: x - 0.05, y: y - 0.05, w: 0.1, h: 0.1, fill: { color: C.up } }));
    txt(s, '23.6%', 11.7, 2.3, 0.7, 0.3, { fontSize: 12, bold: true, color: C.up, align: 'right' });
    txt(s, '2025          2026E          2027E          2028E         2030E', 8.35, 4.12, 3.9, 0.25, { fontSize: 7.5, color: C.faint });
    // 右下：三格数字条
    box(s, 7.9, 4.75, 4.65, 1.75);
    [['71.4%', '2026-2030 CAGR', C.up], ['42 GWh', '2026 半固态装车量', C.ink], ['+208%', '2026 市场规模增速', C.up]].forEach(([v, l, color], i) => {
      const yy = 4.9 + i * 0.52;
      txt(s, v, 8.15, yy, 1.8, 0.4, { fontSize: 17, bold: true, color });
      txt(s, l, 10.0, yy + 0.04, 2.4, 0.32, { fontSize: 9.5, color: C.muted });
      if (i < 2) hline(s, 8.15, yy + 0.48, 4.15, C.hairline, 0.75);
    });
    hline(s, 0.75, 6.7, 11.8, C.hairline, 0.75);
    txt(s, '注：市场规模含半固态与全固态电池，按电芯出货口径测算；E 为预测值。', 0.75, 6.78, 11.8, 0.25, { fontSize: 8.5, color: C.faint });
    num(s, 3);
  }

  // ===== 4 技术路线对比 =====
  {
    const s = slide(); rptHead(s); head(s, '二、技术路线 · TECHNOLOGY', '三条路线殊途同归，硫化物是「终局答案」');
    const hi = (text) => ({ text, color: C.up, bold: true });
    const low = (text) => ({ text, color: C.down });
    table(s, [
      ['', '硫化物路线', '氧化物路线', '聚合物路线'],
      ['室温离子电导率', hi('10⁻² S/cm（最高）'), '10⁻³ ~ 10⁻⁴ S/cm', low('10⁻⁵ S/cm 以下')],
      ['界面接触难度', low('较难（需加压）'), low('难（刚性脆性）'), hi('易（柔性好）')],
      ['工艺成熟度', '中试阶段', hi('率先量产（半固态）'), hi('成熟（但性能受限）')],
      ['电芯能量密度', hi('≥ 500 Wh/kg（目标）'), '350-400 Wh/kg', low('≤ 300 Wh/kg')],
      ['主要瓶颈', '空气敏感、成本高', '固-固界面阻抗', '高温性能与安全边界'],
      ['量产节奏判断', hi('2027 全固态上车验证'), '2026 消费电子放量', '柔性器件等细分市场'],
      ['远川观点', hi('全固态主流共识 · 终局答案'), '过渡形态先行者', low('技术天花板明显')],
    ], 0.75, 1.95, [2.9, 3.0, 3.0, 2.9], 0.52, { fontSize: 10.5 });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 6.25, w: 0.07, h: 0.5, fill: { color: C.up } });
    s.addShape(pptx.ShapeType.rect, { x: 0.82, y: 6.25, w: 11.73, h: 0.5, fill: { color: C.shade } });
    txt(s, '→ 产业链共识正在收敛：半固态看氧化物、全固态看硫化物，材料端卡位比电芯端竞速更具投资确定性。', 1.05, 6.25, 11.3, 0.5, { fontSize: 12, color: C.ink });
    num(s, 4);
  }

  // ===== 5 产业链拆解 =====
  {
    const s = slide(); rptHead(s); head(s, '三、产业链 · VALUE CHAIN', '上中下游拆解：价值量向材料与设备集中');
    const tiers = [
      ['上游 · 材料与设备', C.ink, [
        ['固态电解质', '占成本 ~28% · 弹性最大'], ['高镍/富锂正极', '占成本 ~19%'],
        ['锂金属负极', '占成本 ~11%'], ['干法电极设备', '从 0 到 1 · 新增量环节'],
      ]],
      ['中游 · 电芯制造', C.up, [
        ['半固态电芯', '2026 年规模出货'], ['全固态电芯', '中试线密集投产'],
        ['等静压/叠片工艺', '良率是核心壁垒'], ['Pack 轻量化', '结构件同步受益'],
      ]],
      ['下游 · 应用场景', C.navy3, [
        ['新能源乘用车', '2030 需求占比 ~63%'], ['eVTOL 低空飞行器', '高能量密度刚需'],
        ['高端消费电子', '最先兑现的现金流'], ['储能与特种电源', '远期增量市场'],
      ]],
    ];
    tiers.forEach(([tier, barColor, items], i) => {
      const x = 0.75 + i * 4.15;
      box(s, x, 1.9, 3.8, 2.75);
      s.addShape(pptx.ShapeType.rect, { x, y: 1.9, w: 3.8, h: 0.07, fill: { color: barColor } });
      txt(s, tier, x + 0.25, 2.05, 3.3, 0.35, { fontSize: 13, bold: true });
      hline(s, x + 0.25, 2.45, 3.3, C.hairline, 0.75);
      items.forEach(([b, d], j) => {
        const yy = 2.58 + j * 0.52;
        txt(s, b, x + 0.25, yy, 3.3, 0.27, { fontSize: 11, bold: true });
        txt(s, d, x + 0.25, yy + 0.24, 3.3, 0.22, { fontSize: 8.5, color: C.muted });
      });
      if (i < 2) txt(s, '→', x + 3.82, 3.0, 0.33, 0.5, { fontSize: 20, color: C.faint, align: 'center' });
    });
    // 成本结构条
    box(s, 0.75, 4.95, 11.8, 1.75);
    txt(s, [
      { text: '图表 3：全固态电芯成本结构拆分', options: { bold: true } },
      { text: '  资料来源：远川研究院拆解测算', options: { fontSize: 8, color: C.faint } },
    ], 1.0, 5.1, 8, 0.3, { fontSize: 11 });
    const segs = [
      ['28% 固态电解质', 28, C.ink], ['19% 正极材料', 19, C.navy2], ['11% 锂金属负极', 11, C.navy3],
      ['16% 制造与设备摊销', 16, C.navy4], ['26% 集流体及其他', 26, C.navy5],
    ];
    let cx = 1.0;
    const cw = 11.3;
    segs.forEach(([label, pct, color]) => {
      const w = cw * pct / 100;
      s.addShape(pptx.ShapeType.rect, { x: cx, y: 5.5, w, h: 0.85, fill: { color } });
      txt(s, label, cx, 5.5, w - 0.05, 0.85, { fontSize: pct > 12 ? 10 : 8, bold: true, color: 'FFFFFF', align: 'center' });
      cx += w;
    });
    num(s, 5);
  }

  // ===== 6 竞争格局 =====
  {
    const s = slide(); rptHead(s); head(s, '四、竞争格局 · COMPETITION', '2026E 国内半固态电芯出货份额（远川测算）');
    // 左：份额条形
    box(s, 0.75, 1.95, 6.4, 4.6);
    txt(s, [
      { text: '图表 4：主要厂商份额（虚构公司示例）', options: { bold: true } },
      { text: '  资料来源：远川研究院测算', options: { fontSize: 8, color: C.faint } },
    ], 1.0, 2.12, 5.9, 0.3, { fontSize: 11 });
    const shares = [
      ['华曜新能源', 31.2], ['宸光动力', 23.4], ['岚芯科技', 14.9],
      ['曜石能源', 9.8], ['澎远锂电', 6.5], ['其他合计', 14.2],
    ];
    shares.forEach(([name, pct], i) => {
      const y = 2.6 + i * 0.62;
      txt(s, name, 1.0, y, 1.5, 0.4, { fontSize: 10.5, bold: true });
      s.addShape(pptx.ShapeType.rect, { x: 2.55, y: y + 0.06, w: 3.2, h: 0.26, fill: { color: C.shade2 } });
      s.addShape(pptx.ShapeType.rect, { x: 2.55, y: y + 0.06, w: 3.2 * pct / 36, h: 0.26, fill: { color: i === 5 ? C.faint : C.ink } });
      txt(s, `${pct}%`, 5.85, y, 1.0, 0.4, { fontSize: 11, bold: true, align: 'right' });
    });
    // 右：梯队
    box(s, 7.4, 1.95, 5.15, 4.6);
    txt(s, '图表 5：量产进度梯队判断', 7.65, 2.12, 4.6, 0.3, { fontSize: 11, bold: true });
    const tierData = [
      ['第一梯队', C.up, '华曜新能源、宸光动力——2026 年半固态出货超 5GWh，全固态中试线贯通，进入主机厂 A 样验证。'],
      ['第二梯队', C.ink, '岚芯科技、曜石能源——半固态规模交付但电芯自研比例低，全固态仍处小试放大阶段。'],
      ['第三梯队', C.faint, '澎远锂电及新晋跨界者——依赖外购电解质膜，量产节奏落后龙头 12-18 个月。'],
    ];
    tierData.forEach(([tag, color, d], i) => {
      const y = 2.55 + i * 1.05;
      s.addShape(pptx.ShapeType.rect, { x: 7.65, y, w: 0.95, h: 0.32, fill: { color } });
      txt(s, tag, 7.65, y, 0.95, 0.32, { fontSize: 9, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, d, 7.65, y + 0.38, 4.65, 0.62, { fontSize: 9.5, color: C.muted, valign: 'top' });
    });
    hline(s, 7.65, 5.75, 4.65, C.hairline, 0.75);
    txt(s, [
      { text: '集中度判断：CR5 达 85.8%，但排名远未固化 —— 全固态定型将引发 ', options: {} },
      { text: '份额重排', options: { color: C.up, bold: true } },
      { text: '。', options: {} },
    ], 7.65, 5.85, 4.65, 0.6, { fontSize: 9.5, color: C.muted, valign: 'top' });
    num(s, 6);
  }

  // ===== 7 重点公司分析 =====
  {
    const s = slide(); rptHead(s);
    txt(s, '五、重点公司 · COMPANY', 0.75, 0.78, 8, 0.3, { fontSize: 10, color: C.up, charSpacing: 3, bold: true });
    txt(s, '华曜新能源（虚构示例）—— 半固态领跑者', 0.75, 1.1, 8.5, 0.65, { fontSize: 25, bold: true });
    txt(s, [
      { text: '评级：买入', options: { color: C.up, bold: true, breakLine: true } },
      { text: '目标价 ¥86.00', options: { color: C.ink, bold: true, fontSize: 12 } },
    ], { x: 9.6, y: 0.95, w: 2.95, h: 0.8, fontSize: 15, fontFace: 'Microsoft YaHei', align: 'right', valign: 'mid', margin: 0 });
    const up = (t) => ({ text: t, color: C.up });
    table(s, [
      ['财务指标（人民币）', '2024A', '2025A', '2026E', '2027E', '2028E'],
      ['营业收入（亿元）', '186.4', '241.8', '352.6', '498.3', '672.1'],
      ['同比增速', up('+24.6%'), up('+29.7%'), up('+45.8%'), up('+41.3%'), up('+34.9%')],
      ['归母净利润（亿元）', '18.2', '23.5', '36.8', '55.4', '78.9'],
      ['同比增速', up('+18.4%'), up('+29.1%'), up('+56.6%'), up('+50.5%'), up('+42.4%')],
      ['毛利率', '19.8%', '21.2%', '23.6%', '24.9%', '25.7%'],
      ['EPS（元）', '1.82', '2.35', '3.68', '5.54', '7.89'],
    ], 0.75, 2.0, [3.3, 1.7, 1.7, 1.7, 1.7, 1.7], 0.44, { fontSize: 10.5, align: 'center' });
    // 三格关键事实
    box(s, 0.75, 5.35, 11.8, 0.85);
    [['固态业务收入占比（2026E）', '22.4%'], ['全固态中试线产能', '2 GWh'], ['研发投入占比', '6.8%']].forEach(([k, v], i) => {
      const x = 1.0 + i * 3.9;
      txt(s, k, x, 5.45, 3.4, 0.25, { fontSize: 9, color: C.faint });
      txt(s, v, x, 5.7, 3.4, 0.42, { fontSize: 20, bold: true, color: C.up });
      if (i < 2) s.addShape(pptx.ShapeType.line, { x: x + 3.65, y: 5.5, w: 0, h: 0.55, line: { color: C.hairline, width: 1 } });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 6.35, w: 0.07, h: 0.42, fill: { color: C.up } });
    s.addShape(pptx.ShapeType.rect, { x: 0.82, y: 6.35, w: 11.73, h: 0.42, fill: { color: C.shade } });
    txt(s, '→ 投资逻辑：半固态出货兑现现金流、全固态领先验证给期权价值，「业绩 + 产业趋势」双击。', 1.05, 6.35, 11.3, 0.42, { fontSize: 11.5 });
    txt(s, '注：A 为已审计实际值，E 为远川研究院预测；公司为虚构示例，数据不构成投资建议。', 0.75, 6.85, 11.8, 0.22, { fontSize: 8, color: C.faint });
    num(s, 7);
  }

  // ===== 8 盈利预测与估值 =====
  {
    const s = slide(); rptHead(s); head(s, '六、估值 · VALUATION', '盈利预测与可比公司估值');
    const up = (t) => ({ text: t, color: C.up });
    // 左面板
    box(s, 0.75, 1.95, 5.75, 4.15);
    txt(s, [
      { text: '图表 6：板块盈利预测汇总', options: { bold: true } },
      { text: '  资料来源：远川研究院', options: { fontSize: 8, color: C.faint } },
    ], 1.0, 2.12, 5.3, 0.3, { fontSize: 11 });
    table(s, [
      ['指标', '2025A', '2026E', '2027E', '2028E'],
      ['收入合计（亿元）', '612', '894', '1,286', '1,742'],
      ['净利合计（亿元）', '54', '88', '136', '196'],
      ['净利增速', up('+31%'), up('+63%'), up('+55%'), up('+44%')],
      ['平均毛利率', '20.4%', '22.8%', '24.3%', '25.1%'],
    ], 1.0, 2.5, [2.05, 0.83, 0.83, 0.83, 0.86], 0.48, { fontSize: 9.5, align: 'center' });
    // 右面板
    box(s, 6.8, 1.95, 5.75, 4.15);
    txt(s, [
      { text: '图表 7：可比公司 PE 对比', options: { bold: true } },
      { text: '  资料来源：虚构行情数据', options: { fontSize: 8, color: C.faint } },
    ], 7.05, 2.12, 5.3, 0.3, { fontSize: 11 });
    table(s, [
      ['公司', '市值（亿）', '2026E PE', '2027E PE'],
      [{ text: '华曜新能源', fill: 'FDF0F0', bold: true }, { text: '2,980', fill: 'FDF0F0' }, { text: '32.4', fill: 'FDF0F0', color: C.up, bold: true }, { text: '21.6', fill: 'FDF0F0', color: C.up, bold: true }],
      ['宸光动力', '1,640', '38.9', '26.3'],
      ['岚芯科技', '586', { text: '45.2', color: C.down }, '31.8'],
      ['曜石能源', '214', { text: '51.6', color: C.down }, '35.4'],
      [{ text: '行业平均', fill: C.shade2, bold: true }, { text: '—', fill: C.shade2 }, { text: '42.0', fill: C.shade2, bold: true }, { text: '28.8', fill: C.shade2, bold: true }],
    ], 7.05, 2.5, [1.75, 1.2, 1.2, 1.2], 0.44, { fontSize: 9.5, align: 'center' });
    // 结论
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 6.35, w: 0.07, h: 0.5, fill: { color: C.up } });
    s.addShape(pptx.ShapeType.rect, { x: 0.82, y: 6.35, w: 11.73, h: 0.5, fill: { color: C.shade } });
    txt(s, '→ 华曜新能源 2027E PE 仅 21.6 倍，低于行业均值 28.8 倍；给予 2027E 30 倍 PE，对应目标价 ¥86.00，较现价约 +42% 空间，维持「买入」。', 1.05, 6.35, 11.35, 0.5, { fontSize: 11.5 });
    num(s, 8);
  }

  // ===== 9 风险提示 =====
  {
    const s = slide(); rptHead(s); head(s, '七、风险提示 · RISK FACTORS', '风险提示：技术、成本、节奏与竞争的四重考验');
    const risks = [
      ['RISK 01', '产业化进度不及预期', '全固态电池界面阻抗、循环寿命等关键指标的车规验证周期长，若 2027 年定型进度推迟，产业链出货与收入确认将整体后移，高估值环节面临回撤压力。'],
      ['RISK 02', '成本下降曲线不及预期', '硫化物电解质当前成本为液态电解液体系的 8-10 倍，降本高度依赖硫化锂前驱体规模化与干法工艺良率爬坡，降本斜率若放缓将拖累经济性验证。'],
      ['RISK 03', '技术路线切换风险', '若卤化物、复合电解质等新体系在界面稳定性上取得突破，现有硫化物/氧化物的产能布局可能面临路线切换带来的减值与重投入风险。'],
      ['RISK 04', '竞争加剧与估值波动', '整车厂自研电芯、海外巨头专利布局可能压缩国内厂商窗口期；板块主题性交易活跃，业绩兑现前估值波动显著放大，需警惕流动性风险。'],
    ];
    risks.forEach(([tag, t, d], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.05 + Math.floor(i / 2) * 2.25;
      box(s, x, y, 5.75, 2.0);
      s.addShape(pptx.ShapeType.rect, { x, y, w: 5.75, h: 0.05, fill: { color: C.up } });
      txt(s, tag, x + 0.3, y + 0.18, 2, 0.28, { fontSize: 9, color: C.up, charSpacing: 3, bold: true });
      txt(s, t, x + 0.3, y + 0.48, 5.2, 0.4, { fontSize: 15, bold: true });
      txt(s, d, x + 0.3, y + 0.95, 5.15, 0.95, { fontSize: 10, color: C.muted, valign: 'top' });
    });
    num(s, 9);
  }

  // ===== 10 尾页（免责声明） =====
  {
    const s = slide(); rptHead(s);
    txt(s, '重要声明 · DISCLAIMER', 0.75, 0.85, 11, 0.3, { fontSize: 10, color: C.up, charSpacing: 3, bold: true });
    txt(s, '免责声明与分析师声明', 0.75, 1.18, 11.8, 0.6, { fontSize: 26, bold: true });
    // 左：免责声明
    box(s, 0.75, 2.0, 5.75, 3.9, C.shade);
    txt(s, '免责声明', 1.0, 2.2, 5.2, 0.4, { fontSize: 15, bold: true });
    hline(s, 1.0, 2.62, 5.25, C.ink, 1.5);
    txt(s, '本演示模板中的全部内容，包括「远川研究院」机构名称、分析师姓名与执业编号、公司名称、财务数据、盈利预测、评级与目标价，均为虚构示例，仅用于展示幻灯片模板的设计样式，不构成任何证券投资建议或投资参考依据。\n\n任何真实机构发布的证券研究报告，仅得向该机构客户或签约专业投资者提供。本模板不引用、不复制任何真实研究报告的内容与版式，设计风格为原创。', 1.0, 2.8, 5.25, 3.0, { fontSize: 10, color: C.muted, valign: 'top', lineSpacingMultiple: 1.4 });
    // 右：分析师声明 + 评级说明
    box(s, 6.8, 2.0, 5.75, 3.9, C.shade);
    txt(s, '分析师声明', 7.05, 2.2, 5.2, 0.4, { fontSize: 15, bold: true });
    hline(s, 7.05, 2.62, 5.25, C.ink, 1.5);
    txt(s, '本报告署名分析师在此声明（模板示例文案）：以勤勉审慎的职业态度，独立、客观地出具本报告；研究观点独立形成，不受任何第三方授意或影响；本人薪酬的任何部分不曾、不与、也将不会与本报告中的具体推荐意见直接或间接相关。', 7.05, 2.75, 5.25, 1.35, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.35 });
    txt(s, '投资评级说明', 7.05, 4.15, 5.2, 0.35, { fontSize: 13, bold: true });
    hline(s, 7.05, 4.52, 5.25, C.ink, 1.5);
    const scale = [
      ['买入', '未来 6 个月相对大盘涨幅 15% 以上', C.up],
      ['增持', '未来 6 个月相对大盘涨幅 5% ~ 15%', C.ink],
      ['中性', '未来 6 个月相对大盘涨幅 -5% ~ 5%', C.ink],
      ['减持', '未来 6 个月相对大盘跌幅 5% 以上', C.ink],
    ];
    scale.forEach(([r, d, color], i) => {
      const yy = 4.62 + i * 0.32;
      txt(s, r, 7.05, yy, 0.9, 0.3, { fontSize: 10.5, bold: true, color });
      txt(s, d, 8.0, yy, 4.3, 0.3, { fontSize: 10, color: C.muted });
    });
    // 底部
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 6.25, w: 11.8, h: 0.02, fill: { color: C.ink } });
    txt(s, '远川研究院 · 电力设备及新能源团队', 0.75, 6.42, 8, 0.3, { fontSize: 12, bold: true });
    txt(s, '上海市浦东新区远川金融广场 T3 · 42 层（虚构地址） · research@yuanchuan.example', 0.75, 6.75, 8.5, 0.28, { fontSize: 9, color: C.faint });
    txt(s, '谢谢阅读 · END OF REPORT', 9.3, 6.45, 3.25, 0.4, { fontSize: 13, bold: true, color: C.muted, align: 'right', charSpacing: 2 });
    num(s, 10);
  }

  return pptx;
}
