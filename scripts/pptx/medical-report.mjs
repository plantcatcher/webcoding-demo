// 仁和医院 · 护理质量与安全年度汇报 PPTX（10 页，医疗洁净风，内容完全虚构）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: 'FFFFFF', paper: 'F7FBFC', mint: 'ECF8FA', ink: '123A44', muted: '5B7A86',
  teal: '0891B2', tealDeep: '0E7490', tealSoft: '67C5D8',
  red: 'EF6A73', line: 'D9ECEF', grid: 'C4DDE4',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9 → 13.333 x 7.5 英寸
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '护理质量与安全年度汇报';
  pptx.title = '仁和医院护理部 · 2026 年度护理质量与安全汇报';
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
  const eyebrow = (s, label) => txt(s, label, 0.85, 0.42, 11, 0.3, { fontSize: 11, color: C.teal, charSpacing: 3, bold: true });
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.85, 0.78, 11.8, 0.75, { fontSize: 28, bold: true });
    s.addShape(pptx.ShapeType.roundRect, { x: 0.85, y: 1.62, w: 0.72, h: 0.07, rectRadius: 0.035, fill: { color: C.teal }, line: { type: 'none' } });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.0, 7.05, 1.0, 0.25, { fontSize: 9, color: C.muted, align: 'right' });
  // 斜线折线：pptxgenjs line 只占轴对齐包围盒，负斜率需要 flipV
  const pline = (s, x1, y1, x2, y2, color = C.teal, width = 2) => {
    s.addShape(pptx.ShapeType.line, {
      x: Math.min(x1, x2), y: Math.min(y1, y2),
      w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
      line: { color, width }, flipV: (x2 > x1) !== (y2 > y1),
    });
  };
  // 红十字徽章：圆形底 + 两条白色矩形
  const crossBadge = (s, cx, cy, d) => {
    s.addShape(pptx.ShapeType.ellipse, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: C.red }, line: { type: 'none' } });
    const bw = d * 0.5, bh = d * 0.15;
    s.addShape(pptx.ShapeType.roundRect, { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh, rectRadius: bh / 2, fill: { color: 'FFFFFF' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.roundRect, { x: cx - bh / 2, y: cy - bw / 2, w: bh, h: bw, rectRadius: bh / 2, fill: { color: 'FFFFFF' }, line: { type: 'none' } });
  };
  // 心电图折线（区域 x,y,w,h 内的标准化心电波形）
  const ecgPts = [[0, 50], [14, 50], [18, 40], [22, 58], [26, 50], [36, 50], [40, 12], [44, 88], [48, 50], [58, 50], [63, 38], [70, 50], [100, 50]];
  const drawEcg = (s, x, y, w, h, color = C.tealSoft) => {
    const pts = ecgPts.map(([px, py]) => [x + w * px / 100, y + h * py / 100]);
    for (let i = 0; i < pts.length - 1; i++) pline(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], color, 2.2);
  };

  // ============ 1 封面 ============
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addShape(pptx.ShapeType.roundRect, { x: 9.4, y: -1.6, w: 5.6, h: 5.6, rectRadius: 2.8, fill: { color: C.mint }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.roundRect, { x: -2.2, y: 5.6, w: 5.2, h: 5.2, rectRadius: 2.6, fill: { color: 'F2FAFB' }, line: { type: 'none' } });
    crossBadge(s, 1.15, 0.95, 0.55);
    txt(s, '仁和医院', 1.55, 0.72, 3.5, 0.45, { fontSize: 16, bold: true, color: C.tealDeep });
    txt(s, 'RENHE HOSPITAL · NURSING DEPT', 4.0, 0.82, 5, 0.3, { fontSize: 9.5, color: C.muted, charSpacing: 2 });
    txt(s, '护理部 · 2026 年度质量与安全汇报', 0.85, 2.05, 9, 0.4, { fontSize: 13, color: C.teal, charSpacing: 4, bold: true });
    s.addText([
      { text: '以专业守护生命', options: { color: C.ink, breakLine: true } },
      { text: '用温度照护人心', options: { color: C.teal } },
    ], { x: 0.85, y: 2.55, w: 11.5, h: 1.9, fontSize: 44, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0, lineSpacing: 52 });
    txt(s, '2026 年度护理质量与安全工作报告 · 全院护理单元全覆盖', 0.85, 4.6, 10, 0.4, { fontSize: 15, color: C.muted });
    s.addShape(pptx.ShapeType.line, { x: 0.85, y: 5.35, w: 11.6, h: 0, line: { color: C.line, width: 1 } });
    [['汇报科室', '护理部'], ['汇报人', '沈知微 主任'], ['汇报日期', '2026.12']].forEach(([k, v], i) => {
      txt(s, k, 0.85 + i * 3.4, 5.6, 3, 0.3, { fontSize: 11, color: C.muted });
      txt(s, v, 0.85 + i * 3.4, 5.92, 3, 0.45, { fontSize: 19, bold: true });
    });
    drawEcg(s, 8.6, 6.35, 4.2, 0.85);
    num(s, 1);
  }

  // ============ 2 目录 ============
  {
    const s = slide(); head(s, 'CONTENTS', '汇报框架');
    const items = [
      ['01', '质量核心指标', '跌倒 / 压疮 / 满意度年度总览'],
      ['02', '不良事件分析', '事件分布与根因追溯'],
      ['03', '静脉治疗安全', '重点项目改进前后对比'],
      ['04', '优质护理服务', '患者满意度与口碑反馈'],
      ['05', '人力与培训', '能级结构与分层培训完成率'],
      ['06', '院感防控', '手卫生与感染指标管控'],
    ];
    items.forEach(([n, t, d], i) => {
      const x = 0.85 + (i % 2) * 5.95, y = 2.0 + Math.floor(i / 2) * 1.62;
      card(s, x, y, 5.65, 1.42);
      txt(s, n, x + 0.3, y + 0.36, 1.1, 0.7, { fontSize: 30, bold: true, color: C.tealSoft });
      txt(s, t, x + 1.45, y + 0.28, 3.9, 0.45, { fontSize: 19, bold: true });
      txt(s, d, x + 1.45, y + 0.82, 4.0, 0.35, { fontSize: 12, color: C.muted });
    });
    num(s, 2);
  }

  // ============ 3 质量核心指标 ============
  {
    const s = slide(); head(s, '01 / KEY INDICATORS', '核心指标持续改善，安全底座更加牢固');
    const stats = [
      ['住院患者跌倒发生率', '0.032‰', '▼ 同比下降 27.3%', '全年上报跌倒事件 14 例，均为 1-2 级轻度伤害，无重度伤害事件。', true],
      ['院内获得性压疮发生率', '0.015‰', '▼ 同比下降 34.8%', '高危患者 Braden 评估覆盖率 100%，2 期及以上压疮零发生。', true],
      ['住院患者护理满意度', '98.6%', '▲ 同比提升 2.4 pt', '第三方测评月均回访 2,600 人次，连续 8 个月保持 98% 以上。', false],
      ['给药差错发生率', '0.008‰', '▼ 同比下降 42.9%', '双人核对 + PDA 扫码闭环执行率 99.7%，差错均为拦截前发现。', true],
    ];
    stats.forEach(([label, v, trend, d, down], i) => {
      const x = 0.85 + i * 3.0;
      card(s, x, 1.95, 2.78, 3.75);
      txt(s, label, x + 0.25, 2.15, 2.3, 0.6, { fontSize: 11.5, color: C.muted, bold: true, valign: 'top' });
      txt(s, v, x + 0.25, 2.75, 2.3, 0.7, { fontSize: 30, bold: true, color: C.teal });
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.25, y: 3.5, w: 1.75, h: 0.32, rectRadius: 0.16, fill: { color: down ? 'E4F5EE' : C.mint }, line: { type: 'none' } });
      txt(s, trend, x + 0.25, 3.52, 1.75, 0.28, { fontSize: 9, bold: true, color: down ? '0E9F6E' : C.tealDeep, align: 'center' });
      txt(s, d, x + 0.25, 4.0, 2.3, 1.55, { fontSize: 10, color: C.muted, valign: 'top', lineSpacing: 15 });
    });
    s.addShape(pptx.ShapeType.roundRect, { x: 0.85, y: 6.0, w: 11.6, h: 0.75, rectRadius: 0.1, fill: { color: C.mint }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 0.85, y: 6.0, w: 0.08, h: 0.75, fill: { color: C.teal }, line: { type: 'none' } });
    txt(s, '护理质量不是查出来的，是一次一次规范操作守出来的。', 1.15, 6.12, 11, 0.5, { fontSize: 14, bold: true, color: C.tealDeep });
    num(s, 3);
  }

  // ============ 4 不良事件分析 ============
  {
    const s = slide(); head(s, '02 / ADVERSE EVENTS', '不良事件：从「上报」走向「溯源改进」');
    // 左：类型分布
    card(s, 0.85, 1.9, 5.5, 4.85);
    txt(s, '2026 年护理不良事件类型分布（共 87 例）', 1.15, 2.1, 5.0, 0.4, { fontSize: 14, bold: true });
    const types = [
      ['跌倒 / 坠床', 36.8, '32 例 · 36.8%'], ['管路滑脱', 24.1, '21 例 · 24.1%'],
      ['给药相关', 17.2, '15 例 · 17.2%'], ['压疮相关', 12.6, '11 例 · 12.6%'], ['其他', 9.3, '8 例 · 9.3%'],
    ];
    types.forEach(([label, pct, note], i) => {
      const y = 2.7 + i * 0.66;
      txt(s, label, 1.15, y, 1.35, 0.32, { fontSize: 10.5, bold: true });
      s.addShape(pptx.ShapeType.roundRect, { x: 2.55, y: y + 0.05, w: 2.2, h: 0.22, rectRadius: 0.11, fill: { color: C.mint }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.roundRect, { x: 2.55, y: y + 0.05, w: 2.2 * pct / 40, h: 0.22, rectRadius: 0.11, fill: { color: C.teal }, line: { type: 'none' } });
      txt(s, note, 4.85, y, 1.4, 0.32, { fontSize: 9.5, color: C.tealDeep, bold: true, align: 'right' });
    });
    txt(s, '* 非惩罚性上报机制运行第三年，主动上报率提升至 96%，漏报率降至历史最低。', 1.15, 6.25, 4.9, 0.45, { fontSize: 9.5, color: C.muted, valign: 'top' });
    // 右：鱼骨图
    card(s, 6.65, 1.9, 5.85, 4.85);
    txt(s, '跌倒事件根因分析（鱼骨图）', 6.95, 2.1, 5.2, 0.4, { fontSize: 14, bold: true });
    const fx = 7.0, fy = 4.55; // 脊柱起点与高度
    const spineW = 4.35;
    pline(s, fx, fy, fx + spineW, fy, C.teal, 2.5); // 脊柱
    // 鱼头
    s.addShape(pptx.ShapeType.ellipse, { x: fx + spineW + 0.05, y: fy - 0.42, w: 0.84, h: 0.84, fill: { color: C.tealDeep }, line: { type: 'none' } });
    txt(s, '跌倒事件', fx + spineW + 0.05, fy - 0.3, 0.84, 0.6, { fontSize: 9, bold: true, color: 'FFFFFF', align: 'center', valign: 'mid', lineSpacing: 11 });
    // 鱼骨支线（上2下2）
    const branches = [[0.55, -1], [2.35, -1], [0.55, 1], [2.35, 1]];
    branches.forEach(([bx, dir]) => {
      pline(s, fx + bx, fy, fx + bx - 0.95, fy + dir * 1.15, C.tealSoft, 2);
    });
    // 根因标签
    const chips = [
      [0.55, -1, '人员因素', '夜间人力紧张 · 新入职经验不足'],
      [2.35, -1, '环境因素', '卫生间湿滑 · 床栏使用不规范'],
      [0.55, 1, '流程因素', '风险评估未动态更新'],
      [2.35, 1, '患者因素', '高龄 · 服用镇静类药物'],
    ];
    chips.forEach(([bx, dir, t, d]) => {
      const ty = fy + dir * 1.15 + (dir < 0 ? -0.75 : 0.05);
      const tx = fx + bx - 1.15;
      txt(s, t, tx, ty, 1.9, 0.3, { fontSize: 10.5, bold: true, color: C.tealDeep });
      txt(s, d, tx, ty + 0.32, 1.95, 0.45, { fontSize: 8.5, color: C.muted, valign: 'top', lineSpacing: 11 });
    });
    num(s, 4);
  }

  // ============ 5 静脉治疗安全 ============
  {
    const s = slide(); head(s, '03 / KEY PROJECT', '重点项目：静脉治疗安全专项改进');
    card(s, 0.85, 1.95, 7.3, 4.7);
    txt(s, '改进前后关键指标对比', 1.15, 2.15, 5, 0.4, { fontSize: 15, bold: true });
    const rows = [
      ['留置针规范固定率', 82.5, '82.5%', 98.2, '98.2%'],
      ['静脉炎发生率', 23.3, '3.5‰', 7.3, '1.1‰'],
      ['导管相关血流感染', 10, '2 例', 1.5, '0 例'],
    ];
    rows.forEach(([label, bPct, bTxt, aPct, aTxt], i) => {
      const y = 2.75 + i * 1.05;
      txt(s, label, 1.15, y, 2.2, 0.6, { fontSize: 11.5, bold: true });
      // 改进前
      s.addShape(pptx.ShapeType.roundRect, { x: 3.45, y: y + 0.02, w: 3.3, h: 0.22, rectRadius: 0.11, fill: { color: 'EDF3F5' }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.roundRect, { x: 3.45, y: y + 0.02, w: Math.max(3.3 * bPct / 100, 0.15), h: 0.22, rectRadius: 0.11, fill: { color: C.grid }, line: { type: 'none' } });
      txt(s, bTxt, 6.85, y - 0.03, 0.7, 0.3, { fontSize: 10, color: C.muted, bold: true });
      // 改进后
      s.addShape(pptx.ShapeType.roundRect, { x: 3.45, y: y + 0.36, w: 3.3, h: 0.22, rectRadius: 0.11, fill: { color: 'EDF3F5' }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.roundRect, { x: 3.45, y: y + 0.36, w: Math.max(3.3 * aPct / 100, 0.15), h: 0.22, rectRadius: 0.11, fill: { color: C.teal }, line: { type: 'none' } });
      txt(s, aTxt, 6.85, y + 0.31, 0.7, 0.3, { fontSize: 10, color: C.tealDeep, bold: true });
    });
    txt(s, '■ 改进前（2025）', 1.15, 6.05, 2.4, 0.3, { fontSize: 9.5, color: '8FB3BE' });
    txt(s, '■ 改进后（2026）', 3.6, 6.05, 2.4, 0.3, { fontSize: 9.5, color: C.tealDeep });
    // 右：措施
    const measures = [
      ['① 标准化固定流程', '修订《静脉治疗操作手册》，推行「高举平台 + U 型固定」双标准。'],
      ['② 全员分层考核', '静疗专科护士一对一督导，操作考核通过率 100%。'],
      ['③ 每日巡查闭环', '留置针每日评估记录电子化，异常 24 小时内追踪整改。'],
    ];
    measures.forEach(([t, d], i) => {
      const y = 1.95 + i * 1.62;
      card(s, 8.45, y, 4.05, 1.45);
      txt(s, t, 8.75, y + 0.18, 3.6, 0.35, { fontSize: 13, bold: true, color: C.tealDeep });
      txt(s, d, 8.75, y + 0.6, 3.55, 0.75, { fontSize: 10, color: C.muted, valign: 'top', lineSpacing: 14 });
    });
    num(s, 5);
  }

  // ============ 6 优质护理服务 ============
  {
    const s = slide(); head(s, '04 / QUALITY CARE', '患者满意度：连续 12 个月稳步上行');
    // 左：折线图
    card(s, 0.85, 1.95, 7.1, 4.75);
    txt(s, '2026 年月度护理满意度（%）', 1.15, 2.15, 5, 0.4, { fontSize: 14, bold: true });
    const data = [96.2, 96.5, 96.8, 97.0, 96.9, 97.2, 97.4, 97.5, 97.8, 98.0, 98.3, 98.6];
    const lo = 95.8, hi = 99.0;
    const gx = 1.3, gy = 2.75, gw = 5.9, gh = 3.3; // 绘图区
    // 网格线
    for (let i = 0; i <= 4; i++) {
      pline(s, gx, gy + gh * i / 4, gx + gw, gy + gh * i / 4, C.line, 0.75);
    }
    const pts = data.map((v, i) => [gx + gw * i / 11, gy + gh - gh * (v - lo) / (hi - lo)]);
    for (let i = 0; i < pts.length - 1; i++) pline(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], C.teal, 2.2);
    pts.forEach(([px, py]) => {
      s.addShape(pptx.ShapeType.ellipse, { x: px - 0.045, y: py - 0.045, w: 0.09, h: 0.09, fill: { color: 'FFFFFF' }, line: { color: C.teal, width: 1.75 } });
    });
    txt(s, '98.6', pts[11][0] - 0.55, pts[11][1] - 0.4, 0.7, 0.3, { fontSize: 12, bold: true, color: C.teal, align: 'right' });
    ['1月', '3月', '5月', '7月', '9月', '11月'].forEach((m, i) => {
      txt(s, m, gx - 0.2 + gw * (i * 2) / 11, gy + gh + 0.12, 0.6, 0.25, { fontSize: 8.5, color: C.muted });
    });
    txt(s, '年度均值 97.5% · 12 月达 98.6%，创近三年新高', 1.15, 6.35, 6.5, 0.3, { fontSize: 10, color: C.muted });
    // 右：感言卡
    const voices = [
      ['「住院九天，护士姑娘每天半夜都轻手轻脚来查房，我母亲喊疼的时候，她们比我们还着急。」', '陈女士', '心内科 3 床患者家属 · 2026.08', C.red],
      ['「术前紧张得睡不着，责任护士小周给我画了张手术流程图，一条一条讲清楚，心里一下就踏实了。」', '吴先生', '普外科 12 床患者 · 2026.11', C.teal],
    ];
    voices.forEach(([q, name, by, avColor], i) => {
      const y = 1.95 + i * 1.85;
      card(s, 8.25, y, 4.25, 1.7);
      txt(s, q, 8.5, y + 0.15, 3.8, 0.95, { fontSize: 10.5, valign: 'top', lineSpacing: 15 });
      s.addShape(pptx.ShapeType.ellipse, { x: 8.5, y: y + 1.2, w: 0.36, h: 0.36, fill: { color: avColor }, line: { type: 'none' } });
      txt(s, name[0], 8.5, y + 1.2, 0.36, 0.36, { fontSize: 11, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, `${name} · ${by}`, 8.95, y + 1.22, 3.4, 0.3, { fontSize: 9.5, color: C.muted, bold: true });
    });
    s.addShape(pptx.ShapeType.roundRect, { x: 8.25, y: 5.75, w: 4.25, h: 0.95, rectRadius: 0.12, fill: { color: C.tealDeep }, line: { type: 'none' } });
    txt(s, '1,842', 8.55, 5.9, 1.8, 0.6, { fontSize: 26, bold: true, color: 'FFFFFF' });
    txt(s, '全年收到书面表扬与锦旗', 10.15, 6.0, 2.3, 0.45, { fontSize: 10.5, color: 'D8F0F4' });
    num(s, 6);
  }

  // ============ 7 人力与培训 ============
  {
    const s = slide(); head(s, '05 / WORKFORCE', '能级进阶 + 分层培训，打造学习型护理团队');
    // 左：能级结构
    card(s, 0.85, 1.95, 6.3, 4.8);
    txt(s, '护士能级结构（在编 486 人）', 1.15, 2.15, 5, 0.4, { fontSize: 14, bold: true });
    const levels = [
      ['N4 专家', 28, '28 人', C.teal], ['N3 骨干', 110, '110 人', C.tealSoft], ['N2 熟练', 212, '212 人', C.tealSoft],
      ['N1 初级', 113, '113 人', C.tealSoft], ['N0 新入职', 23, '23 人', C.tealSoft],
    ];
    levels.forEach(([tag, cnt, note, tagColor], i) => {
      const y = 2.75 + i * 0.68;
      s.addShape(pptx.ShapeType.roundRect, { x: 1.15, y, w: 1.15, h: 0.34, rectRadius: 0.08, fill: { color: i < 2 ? tagColor : (i === 2 ? C.mint : 'F3F9FA') }, line: { type: 'none' } });
      txt(s, tag, 1.15, y, 1.15, 0.34, { fontSize: 9.5, bold: true, color: i < 2 ? 'FFFFFF' : C.tealDeep, align: 'center' });
      s.addShape(pptx.ShapeType.roundRect, { x: 2.45, y: y + 0.05, w: 3.2, h: 0.22, rectRadius: 0.11, fill: { color: 'F0F7F9' }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.roundRect, { x: 2.45, y: y + 0.05, w: Math.max(3.2 * cnt / 220, 0.12), h: 0.22, rectRadius: 0.11, fill: { color: C.teal }, line: { type: 'none' } });
      txt(s, note, 5.7, y, 1.2, 0.32, { fontSize: 10.5, bold: true, color: C.tealDeep, align: 'right' });
    });
    txt(s, 'N2 及以上占比 71.9%，较上年提升 5.2 个百分点，梯队结构持续优化。', 1.15, 6.2, 5.8, 0.4, { fontSize: 9.5, color: C.muted });
    // 右：培训卡
    const trains = [
      ['100%', '分层培训完成率', '全年完成院内培训 96 场，专科培训 24 场，人均学时 62.5 小时。', 100],
      ['97.8%', '年度考核合格率', '理论 + 操作双轨考核，不合格者一对一辅导补考后全部达标。', 97.8],
    ];
    trains.forEach(([v, t, d, pct], i) => {
      const y = 1.95 + i * 2.0;
      card(s, 7.45, y, 5.05, 1.85);
      txt(s, v, 7.75, y + 0.2, 1.8, 0.6, { fontSize: 28, bold: true, color: C.teal });
      txt(s, t, 9.6, y + 0.25, 2.8, 0.35, { fontSize: 13, bold: true });
      txt(s, d, 9.6, y + 0.68, 2.7, 0.95, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacing: 13 });
      s.addShape(pptx.ShapeType.roundRect, { x: 7.75, y: y + 1.45, w: 4.45, h: 0.14, rectRadius: 0.07, fill: { color: 'EDF6F8' }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.roundRect, { x: 7.75, y: y + 1.45, w: 4.45 * pct / 100, h: 0.14, rectRadius: 0.07, fill: { color: C.teal }, line: { type: 'none' } });
    });
    // 底部三格统计
    s.addShape(pptx.ShapeType.roundRect, { x: 7.45, y: 5.95, w: 5.05, h: 0.8, rectRadius: 0.12, fill: { color: C.mint }, line: { type: 'none' } });
    [['36', '专科护士持证'], ['12', '外出进修人次'], ['5.2 年', '平均护龄']].forEach(([v, l], i) => {
      const x = 7.6 + i * 1.7;
      txt(s, v, x, 6.03, 1.55, 0.4, { fontSize: 16, bold: true, color: C.tealDeep, align: 'center' });
      txt(s, l, x, 6.42, 1.55, 0.28, { fontSize: 8.5, color: C.muted, align: 'center' });
    });
    num(s, 7);
  }

  // ============ 8 院感防控 ============
  {
    const s = slide(); head(s, '06 / INFECTION CONTROL', '院感防控：把「手卫生」刻进肌肉记忆');
    // 英雄卡
    card(s, 0.85, 1.95, 11.6, 2.6);
    txt(s, '96.8%', 1.25, 2.3, 2.9, 1.0, { fontSize: 44, bold: true, color: C.teal });
    txt(s, '手卫生依从性', 1.3, 3.4, 2.6, 0.4, { fontSize: 15, bold: true });
    s.addShape(pptx.ShapeType.roundRect, { x: 4.3, y: 2.5, w: 1.9, h: 0.38, rectRadius: 0.19, fill: { color: C.mint }, line: { type: 'none' } });
    txt(s, '▲ 同比提升 3.1 pt', 4.3, 2.54, 1.9, 0.3, { fontSize: 10, bold: true, color: C.tealDeep, align: 'center' });
    // Q1-Q4 迷你柱状图
    const qH = [52, 64, 78, 95];
    qH.forEach((v, i) => {
      const bx = 8.3 + i * 0.85, bh = 1.5 * v / 100;
      s.addShape(pptx.ShapeType.roundRect, { x: bx, y: 4.05 - bh, w: 0.55, h: bh, rectRadius: 0.05, fill: { color: i === 3 ? C.teal : C.tealSoft }, line: { type: 'none' } });
      txt(s, `Q${i + 1}`, bx - 0.05, 4.12, 0.65, 0.25, { fontSize: 8.5, color: C.muted, align: 'center' });
    });
    txt(s, '隐蔽式观察全年 4,200 个手卫生时机，正确率 92.4%。', 1.25, 4.0, 6.5, 0.35, { fontSize: 10, color: C.muted });
    // 三张小卡
    const ics = [
      ['0.86%', '院内感染发生率', '低于年度控制目标 1.2%，重点科室 ICU 同比下降 0.4 pt。'],
      ['99.2%', '消毒灭菌合格率', '全年抽检 1,180 件次，覆盖全部消毒供应环节。'],
      ['98.5%', '医疗废物规范处置率', '分类、交接、转运全程可追溯，零违规外流。'],
    ];
    ics.forEach(([v, t, d], i) => {
      const x = 0.85 + i * 3.95;
      card(s, x, 4.85, 3.7, 1.95);
      txt(s, v, x + 0.3, 5.05, 3.1, 0.6, { fontSize: 27, bold: true, color: C.teal });
      txt(s, t, x + 0.3, 5.7, 3.1, 0.35, { fontSize: 12.5, bold: true });
      txt(s, d, x + 0.3, 6.1, 3.1, 0.6, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacing: 13 });
    });
    num(s, 8);
  }

  // ============ 9 2027 工作计划 ============
  {
    const s = slide(); head(s, '07 / PLAN 2027', '2027 年工作计划：PDCA 闭环，向卓越再进一步');
    const pdca = [
      ['P', '计划 Plan', '修订 12 项护理质量标准，上线跌倒风险智能评估系统。', C.teal],
      ['D', '执行 Do', '全院推广静疗、压疮、管路三大安全包，专科护士驻点督导。', C.tealDeep],
      ['C', '检查 Check', '月度质量查房 + 季度第三方测评，数据实时上墙公示。', C.tealSoft],
      ['A', '处理 Act', '不良事件 48 小时内根因分析，改进措施 30 天复盘销项。', C.red],
    ];
    pdca.forEach(([letter, t, d, color], i) => {
      const x = 0.85 + (i % 2) * 5.95, y = 1.95 + Math.floor(i / 2) * 1.55;
      card(s, x, y, 5.65, 1.35);
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.3, y: y + 0.32, w: 0.72, h: 0.72, rectRadius: 0.14, fill: { color }, line: { type: 'none' } });
      txt(s, letter, x + 0.3, y + 0.32, 0.72, 0.72, { fontSize: 26, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, t, x + 1.25, y + 0.22, 4.2, 0.4, { fontSize: 15, bold: true });
      txt(s, d, x + 1.25, y + 0.68, 4.25, 0.6, { fontSize: 10, color: C.muted, valign: 'top', lineSpacing: 13 });
    });
    // 目标卡
    const goals = [
      ['跌倒发生率', '≤ 0.025‰'], ['护理满意度', '≥ 99.0%'], ['专科护士新增', '+ 20 人'], ['手卫生依从性', '≥ 98.0%'],
    ];
    goals.forEach(([label, v], i) => {
      const x = 0.85 + i * 3.0;
      s.addShape(pptx.ShapeType.roundRect, { x, y: 5.35, w: 2.75, h: 1.25, rectRadius: 0.12, fill: { color: 'FAFDFE' }, line: { color: C.tealSoft, width: 1.25, dashType: 'dash' } });
      txt(s, label, x, 5.55, 2.75, 0.3, { fontSize: 10.5, color: C.muted, align: 'center' });
      txt(s, v, x, 5.9, 2.75, 0.5, { fontSize: 19, bold: true, color: C.tealDeep, align: 'center' });
    });
    num(s, 9);
  }

  // ============ 10 尾页 ============
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: 'FDFEFE' } });
    s.addShape(pptx.ShapeType.roundRect, { x: 9.9, y: -2.0, w: 6, h: 6, rectRadius: 3, fill: { color: C.mint }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.roundRect, { x: -2.5, y: 5.4, w: 5.5, h: 5.5, rectRadius: 2.75, fill: { color: 'F2FAFB' }, line: { type: 'none' } });
    crossBadge(s, 6.67, 1.55, 0.9);
    txt(s, 'PATIENT-FIRST CARE', 0.85, 2.15, 11.6, 0.35, { fontSize: 11, color: C.teal, charSpacing: 5, align: 'center', bold: true });
    s.addText([
      { text: '以患者为中心', options: { color: C.ink, breakLine: true } },
      { text: '做有温度的护理', options: { color: C.teal } },
    ], { x: 0.85, y: 2.55, w: 11.6, h: 1.75, fontSize: 40, bold: true, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', margin: 0, lineSpacing: 48 });
    txt(s, '仁和医院护理部 · 2026 年度质量与安全汇报到此结束', 0.85, 4.4, 11.6, 0.4, { fontSize: 14, color: C.muted, align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: 3.0, y: 5.1, w: 7.3, h: 0, line: { color: C.line, width: 1 } });
    [['汇报人', '沈知微'], ['职务', '护理部主任'], ['汇报日期', '2026.12.18']].forEach(([k, v], i) => {
      txt(s, k, 3.1 + i * 2.8, 5.35, 2.6, 0.3, { fontSize: 10.5, color: C.muted, align: 'center' });
      txt(s, v, 3.1 + i * 2.8, 5.68, 2.6, 0.4, { fontSize: 15, bold: true, align: 'center' });
    });
    txt(s, '谢谢聆听 · 恳请各位领导专家批评指正', 0.85, 6.35, 11.6, 0.45, { fontSize: 17, bold: true, color: C.teal, align: 'center' });
    drawEcg(s, 9.0, 0.6, 3.6, 0.72);
    num(s, 10);
  }

  return pptx;
}
