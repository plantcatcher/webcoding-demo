// 星桥 App 3.0 项目复盘 PPTX（10 页，工程蓝图风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: '16357A', deep: '0F2760', ink: 'FFFFFF', muted: 'B9CBE8', dim: '8FA9D4',
  hi: 'FFD54A', warn: 'FF5A5A', orange: 'FF9F43',
  line: '4A6499', grid: '24458F',
};
const MONO = 'JetBrains Mono';
const HEI = 'Microsoft YaHei';

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9 → 13.333 × 7.5 in
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '项目复盘';
  pptx.title = '星桥 App 3.0 · 项目复盘';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: HEI, bodyFontFace: HEI, lang: 'zh-CN',
  };

  // ---------- helpers ----------
  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.bg };
    // 蓝图白线网格底纹
    for (let x = 0.667; x < 13.333; x += 0.667) {
      s.addShape(pptx.ShapeType.line, { x, y: 0, w: 0, h: 7.5, line: { color: C.grid, width: 0.5 } });
    }
    for (let y = 0.667; y < 7.5; y += 0.667) {
      s.addShape(pptx.ShapeType.line, { x: 0, y, w: 13.333, h: 0, line: { color: C.grid, width: 0.5 } });
    }
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: HEI,
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const box = (s, x, y, w, h, opt = {}) =>
    s.addShape(pptx.ShapeType.rect, {
      x, y, w, h, line: { color: C.line, width: 1 }, ...opt,
    });
  const fillBox = (s, x, y, w, h, color, opt = {}) =>
    box(s, x, y, w, h, { fill: { color }, ...opt });
  const eyebrow = (s, label) => {
    const w = Math.min(11, 0.35 + label.length * 0.128);
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 0.42, w, h: 0.34, line: { color: C.hi, width: 0.75 } });
    txt(s, label, 0.86, 0.42, w, 0.34, { fontSize: 10, color: C.hi, fontFace: MONO, charSpacing: 2 });
  };
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.75, 0.88, 11.8, 0.7, { fontSize: 26, bold: true });
  };
  const num = (s, n) =>
    txt(s, `${String(n).padStart(2, '0')} / 10`, 11.93, 7.05, 1.0, 0.25, { fontSize: 9, color: C.dim, align: 'right', fontFace: MONO });
  // 尺寸标注线：▏◂—— 文字 ——▸▎
  const dimLine = (s, x, y, w, label, color = C.hi) => {
    s.addShape(pptx.ShapeType.line, { x, y: y - 0.02, w: 0, h: 0.26, line: { color, width: 1.2 } });
    s.addShape(pptx.ShapeType.line, { x: x + w, y: y - 0.02, w: 0, h: 0.26, line: { color, width: 1.2 } });
    s.addShape(pptx.ShapeType.line, { x, y: y + 0.11, w, h: 0, line: { color, width: 1.2 } });
    txt(s, `◂  ${label}  ▸`, x, y + 0.16, w, 0.3, { fontSize: 9.5, color, align: 'center', fontFace: MONO });
  };
  // 便签贴（黄色便签 + 轻微旋转 + 顶部胶带条）
  const sticky = (s, x, y, w, h, text, opt = {}) => {
    s.addShape(pptx.ShapeType.rect, {
      x, y, w, h, fill: { color: C.hi }, rotate: opt.rotate ?? -2,
      shadow: { type: 'outer', blur: 6, offset: 3, angle: 90, color: '000000', opacity: 0.4 },
    });
    s.addShape(pptx.ShapeType.rect, { x: x + w / 2 - 0.55, y: y - 0.09, w: 1.1, h: 0.16, fill: { color: 'FFFFFF', transparency: 55 }, rotate: opt.rotate ?? -2 });
    txt(s, text, x + 0.14, y + 0.1, w - 0.28, h - 0.2, {
      fontSize: opt.fontSize ?? 10.5, color: C.deep, bold: true, valign: 'top', rotate: opt.rotate ?? -2,
    });
  };
  // 手绘圈（椭圆白描边）
  const handCircle = (s, x, y, w, h, color = C.hi) =>
    s.addShape(pptx.ShapeType.ellipse, { x, y, w, h, line: { color, width: 1.75 }, rotate: -4 });

  // ---------- 1 封面 ----------
  {
    const s = slide();
    box(s, 0.28, 0.28, 12.77, 6.94, { line: { color: C.line, width: 0.75 } });
    box(s, 0.42, 0.42, 12.49, 6.66, { line: { color: C.line, width: 0.5, dashType: 'dash' } });
    // 品牌
    box(s, 0.75, 0.62, 0.42, 0.42, { line: { color: C.ink, width: 1.5 } });
    txt(s, '桥', 0.75, 0.62, 0.42, 0.42, { fontSize: 15, bold: true, align: 'center' });
    txt(s, [
      { text: '星桥团队 ', options: { color: C.ink, bold: true, fontFace: HEI } },
      { text: ' STUDIO STARBRIDGE', options: { color: C.dim, fontFace: MONO, fontSize: 10 } },
    ], { x: 1.32, y: 0.62, w: 6, h: 0.42, fontSize: 14, valign: 'mid', margin: 0 });
    // kicker
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 2.02, w: 4.7, h: 0, line: { color: C.hi, width: 1, dashType: 'dash' } });
    txt(s, 'PROJECT: STAR-3.0 · RETRO REPORT', 0.75, 1.62, 8, 0.35, { fontSize: 12, color: C.hi, fontFace: MONO, charSpacing: 3 });
    // 主标题
    txt(s, '项目复盘', 0.72, 2.2, 9, 1.5, { fontSize: 72, bold: true, charSpacing: 4 });
    txt(s, 'P O S T - M O R T E M', 0.78, 3.72, 9, 0.4, { fontSize: 15, color: C.dim, fontFace: MONO, charSpacing: 5 });
    // 尺寸标注线
    dimLine(s, 0.78, 4.55, 4.9, 'SCALE 1:1 · 工期 15 周 · 延期 +3 周');
    // 副文案
    txt(s, '延期 3 周，但核心指标全部超额达标 —— 我们把它拆到零件级，\n看看哪些学费值得再交一次。', 0.78, 5.15, 7.5, 0.85, { fontSize: 13, color: C.muted, valign: 'top' });
    // 手绘圈 + 批注
    handCircle(s, 9.7, 1.55, 3.0, 1.15);
    txt(s, '复盘人：阿澈', 9.7, 1.55, 3.0, 1.15, { fontSize: 13, bold: true, color: C.hi, align: 'center', rotate: -4 });
    txt(s, '↙ 图号 RETRO-2026-018', 9.9, 2.85, 3.0, 0.35, { fontSize: 9.5, color: C.dim, fontFace: MONO, rotate: -3 });
    // 底部图纸标题栏
    const tbY = 6.15, tbW = 11.83, cells = [
      ['项目代号', 'STAR-3.0'], ['图纸编号', 'RETRO-2026-018'], ['版本', 'REV. A'], ['密级', '内部公开'], ['日期', '2026-11-28'],
    ];
    box(s, 0.75, tbY, tbW, 0.85, { fill: { color: C.deep, transparency: 20 }, line: { color: C.line, width: 1 } });
    const cw = tbW / cells.length;
    cells.forEach(([k, v], i) => {
      if (i > 0) s.addShape(pptx.ShapeType.line, { x: 0.75 + i * cw, y: tbY, w: 0, h: 0.85, line: { color: C.line, width: 0.75 } });
      txt(s, k, 0.9 + i * cw, tbY + 0.08, cw - 0.3, 0.28, { fontSize: 9, color: C.dim });
      txt(s, v, 0.9 + i * cw, tbY + 0.38, cw - 0.3, 0.36, { fontSize: 11, bold: true, fontFace: MONO });
    });
    num(s, 1);
  }

  // ---------- 2 目录 ----------
  {
    const s = slide(); head(s, 'CONTENTS · 目录', '这份图纸怎么看');
    const items = [
      ['01', '项目档案', '把项目摊开在图纸上：目标 / 周期 / 团队 / 预算'],
      ['02', '结果总览', 'KPI 目标 vs 实际，包括那 3 周延期'],
      ['03', '时间线还原', '计划轨 vs 实际轨的双轨甘特图'],
      ['04', '做对了什么', '三个值得写进 SOP 的成功动作'],
      ['05', '踩过的坑', '需求变更、联调阻塞、发布回滚，诚实记录'],
      ['06', '数据说话', '改版前后核心指标硬对比'],
      ['07', '沉淀与 SOP', '把学费变成资产的流程改进清单'],
      ['08', '结语', '复盘的意义不在追责'],
    ];
    items.forEach(([n, t, d], i) => {
      const x = 0.75 + (i % 2) * 6.0, y = 1.85 + Math.floor(i / 2) * 1.28;
      box(s, x, y, 5.7, 1.08, { fill: { color: C.ink, transparency: 96 }, line: { color: i === 7 ? C.hi : C.line, width: 1, dashType: i === 7 ? 'dash' : 'solid' } });
      txt(s, n, x + 0.28, y + 0.22, 0.9, 0.6, { fontSize: 24, bold: true, color: C.hi, fontFace: MONO });
      txt(s, t, x + 1.25, y + 0.16, 4.2, 0.4, { fontSize: 15, bold: true });
      txt(s, d, x + 1.25, y + 0.58, 4.3, 0.35, { fontSize: 10, color: C.muted });
    });
    num(s, 2);
  }

  // ---------- 3 项目档案 ----------
  {
    const s = slide(); head(s, 'SEC.01 / PROJECT SHEET · 技术参数表', '项目档案：先把边界条件写清楚');
    const rows = [
      ['项目名称', '星桥 App 3.0 大版本改版'],
      ['项目代号', 'PROJECT: STAR-3.0'],
      ['核心目标', 'DAU +20% · 次日留存 ≥42% · 崩溃率 ≤0.2%'],
      ['立项日期', '2026-05-06'],
      ['原计划上线', '2026-09-15（后延至 10-06）'],
      ['团队配置', '产品 2 · 设计 2 · 前端 4 · 后端 5 · 测试 2 = 15 人'],
      ['预算执行', '¥218 万 / ¥240 万（执行率 91%）'],
      ['项目经理', '阿澈 · PMO 直属'],
    ];
    const tx = 0.75, ty = 1.85, tw = 7.6, rh = 0.55;
    box(s, tx, ty, tw, rh * rows.length, { fill: { color: C.ink, transparency: 96 } });
    rows.forEach(([k, v], i) => {
      const y = ty + i * rh;
      if (i > 0) s.addShape(pptx.ShapeType.line, { x: tx, y, w: tw, h: 0, line: { color: C.grid, width: 0.75 } });
      if (i % 2 === 0) s.addShape(pptx.ShapeType.rect, { x: tx, y, w: tw, h: rh, fill: { color: C.ink, transparency: 96 } });
      s.addShape(pptx.ShapeType.line, { x: tx + 1.9, y, w: 0, h: rh, line: { color: C.grid, width: 0.75 } });
      txt(s, k, tx + 0.2, y + 0.1, 1.6, 0.35, { fontSize: 10.5, color: C.dim });
      txt(s, v, tx + 2.1, y + 0.1, 5.3, 0.35, { fontSize: 11.5 });
    });
    // 右侧便签 + 尺寸标注 + 图号框
    sticky(s, 8.9, 1.95, 3.55, 1.35, '需求冻结在 W4 才补上 —— 如果立项时就有，能省 2 周。', { fontSize: 11 });
    dimLine(s, 8.9, 3.85, 3.5, '总周期 15 周 / 计划 12 周');
    dimLine(s, 8.9, 4.55, 3.5, '人力投入 ≈ 180 人·周');
    box(s, 8.9, 5.35, 3.5, 0.85, { line: { color: C.line, width: 1 } });
    txt(s, 'DWG NO. STAR-3.0-A-001', 9.1, 5.45, 3.2, 0.3, { fontSize: 9.5, color: C.dim, fontFace: MONO });
    txt(s, 'SHEET 1 OF 10', 9.1, 5.78, 3.2, 0.3, { fontSize: 9.5, color: C.dim, fontFace: MONO });
    num(s, 3);
  }

  // ---------- 4 结果总览 ----------
  {
    const s = slide(); head(s, 'SEC.02 / KPI REVIEW · 验收记录', '结果总览：四项超额，一项如实记');
    const kpis = [
      ['DAU 增长', '+20% → +28.6%', '+20%', '+28.6%', 0.66, 0.94, false, '✓ 超额'],
      ['次日留存', '42% → 47.3%', '42%', '47.3%', 0.7, 0.79, false, '✓ 超额'],
      ['崩溃率（越低越好）', '≤0.20% → 0.08%', '≤0.20%', '0.08%', 0.6, 0.24, false, '✓ 超额'],
      ['交付时间', '12 周 → 15 周', 'W12', 'W15', 0.8, 1.0, true, '✕ 延期 +3 周'],
    ];
    kpis.forEach(([name, range, target, actual, tp, ap, late, verdict], i) => {
      const y = 1.78 + i * 1.06;
      box(s, 0.75, y, 11.8, 0.94, {
        fill: { color: late ? C.warn : C.ink, transparency: late ? 94 : 96 },
        line: { color: late ? C.warn : C.line, width: 1 },
      });
      txt(s, name, 1.0, y + 0.12, 2.7, 0.36, { fontSize: 12.5, bold: true });
      txt(s, range, 1.0, y + 0.5, 2.7, 0.28, { fontSize: 8.5, color: C.dim, fontFace: MONO });
      const bx = 3.95, bw = 6.4;
      [['目标', target, tp, false], ['实际', actual, ap, true]].forEach(([tag, val, pct, isAct], ri) => {
        const by = y + 0.14 + ri * 0.36;
        txt(s, tag, bx, by - 0.02, 0.55, 0.26, { fontSize: 8, color: C.dim, fontFace: MONO });
        if (isAct) {
          s.addShape(pptx.ShapeType.rect, {
            x: bx + 0.6, y: by, w: bw * pct, h: 0.22,
            fill: { color: late ? C.warn : C.hi },
          });
        } else {
          s.addShape(pptx.ShapeType.rect, {
            x: bx + 0.6, y: by, w: bw * pct, h: 0.22,
            fill: { color: C.ink, transparency: 80 }, line: { color: C.ink, width: 0.5, dashType: 'dash' },
          });
        }
        txt(s, val, bx + 0.66 + bw * pct, by - 0.02, 1.2, 0.26, { fontSize: 9, bold: true, fontFace: MONO, color: isAct ? (late ? C.warn : C.hi) : C.muted });
      });
      box(s, 11.1, y + 0.24, 1.25, 0.46, { line: { color: late ? C.warn : C.hi, width: 1 }, fill: { color: late ? C.warn : C.hi, transparency: 90 } });
      txt(s, verdict, 11.1, y + 0.24, 1.25, 0.46, { fontSize: 9.5, bold: true, color: late ? C.warn : C.hi, align: 'center' });
    });
    box(s, 0.75, 6.15, 11.8, 0.62, { line: { color: C.hi, width: 1, dashType: 'dash' }, fill: { color: C.hi, transparency: 93 } });
    txt(s, '→ 延期全部源于需求变更与外部联调，质量与结果没有妥协 —— 这是本次复盘最重要的定性。', 1.0, 6.15, 11.4, 0.62, { fontSize: 12.5, color: C.hi });
    num(s, 4);
  }

  // ---------- 5 时间线还原 ----------
  {
    const s = slide(); head(s, 'SEC.03 / TIMELINE · 计划轨 vs 实际轨', '时间线还原：三周，具体丢在哪');
    const gx = 2.85, gw = 9.45, colW = gw / 15, top = 2.1;
    // 周刻度
    for (let i = 0; i < 15; i++) {
      txt(s, `W${i + 1}`, gx + i * colW, 1.82, colW, 0.24, { fontSize: 7.5, color: C.dim, fontFace: MONO });
      s.addShape(pptx.ShapeType.line, { x: gx + i * colW, y: top, w: 0, h: 3.75, line: { color: C.grid, width: 0.5, dashType: 'dash' } });
    }
    const rows = [
      // [名称, 计划起/宽(周), 实际起/宽(周), 实际色, 批注]
      ['需求与原型', 0, 2, 0, 2, C.hi, ''],
      ['UI 设计', 1, 3, 1, 3, C.hi, ''],
      ['前端开发', 3, 5, 3, 6, C.hi, '+1 周 · 需求变更'],
      ['后端开发', 3, 5, 3, 6, C.hi, ''],
      ['联调测试', 8, 3, 9, 4, C.orange, '+2 周 · 第三方接口延期'],
      ['灰度发布', 11, 1, 13, 1, C.warn, '回滚 1 次'],
      ['全量上线', 12, 1, 14, 1, C.hi, ''],
    ];
    rows.forEach(([name, ps, pw, as_, aw, color, flag], i) => {
      const y = top + i * 0.53;
      txt(s, name, 0.75, y + 0.02, 1.95, 0.4, { fontSize: 10.5, color: C.muted, align: 'right' });
      // 计划条（虚线空心）
      s.addShape(pptx.ShapeType.rect, {
        x: gx + ps * colW + 0.03, y, w: pw * colW - 0.06, h: 0.17,
        line: { color: C.ink, width: 0.75, dashType: 'dash' },
      });
      // 实际条（实心）
      s.addShape(pptx.ShapeType.rect, {
        x: gx + as_ * colW + 0.03, y: y + 0.24, w: aw * colW - 0.06, h: 0.17,
        fill: { color },
      });
      if (flag) txt(s, flag, gx + 14.99 * colW - 3.4, y + 0.02, 3.4, 0.4, { fontSize: 8, color: C.warn, fontFace: MONO, align: 'right' });
    });
    // 图例
    const lg = [['计划', null], ['实际', C.hi], ['外部阻塞', C.orange], ['事故 / 回滚', C.warn]];
    lg.forEach(([label, color], i) => {
      const x = 0.75 + i * 2.1;
      if (color) s.addShape(pptx.ShapeType.rect, { x, y: 6.28, w: 0.42, h: 0.14, fill: { color } });
      else s.addShape(pptx.ShapeType.rect, { x, y: 6.28, w: 0.42, h: 0.14, line: { color: C.ink, width: 0.75, dashType: 'dash' } });
      txt(s, label, x + 0.52, 6.18, 1.5, 0.32, { fontSize: 10, color: C.muted });
    });
    txt(s, '延期分布：需求变更 +1 周 · 外部联调 +2 周 · 回滚返工已含在内', 7.2, 6.18, 5.35, 0.32, { fontSize: 9.5, color: C.dim, align: 'right', fontFace: MONO });
    num(s, 5);
  }

  // ---------- 6 做对了什么 ----------
  {
    const s = slide(); head(s, 'SEC.04 / WHAT WORKED · 亮黄色 = 保持', '做对了什么：三个动作写进肌肉记忆');
    const wins = [
      ['KEEP · 01', '架构评审前置', '需求评审的同一周做完技术架构评审，提前锁死接口契约。', '联调阶段接口返工 -70%', '这一步救了后端'],
      ['KEEP · 02', '每日站会 + 阻塞升级机制', '任何阻塞超过 24 小时自动升级到项目经理，不等人来催。', '阻塞平均解决 1.8 天', '比上个项目快一倍'],
      ['KEEP · 03', '灰度分批 + 自动回滚预案', '发布前先写好回滚脚本与触发条件，5%→30%→100% 三批走。', '回滚决策 20 分钟内完成', '真出事时救了一命'],
    ];
    wins.forEach(([tag, title, desc, stat, note], i) => {
      const x = 0.75 + i * 4.05;
      box(s, x, 1.95, 3.75, 4.3, { fill: { color: C.ink, transparency: 96 } });
      s.addShape(pptx.ShapeType.rect, { x, y: 1.95, w: 3.75, h: 0.09, fill: { color: C.hi } });
      box(s, x + 0.3, 2.35, 1.35, 0.36, { line: { color: C.hi, width: 0.75 } });
      txt(s, tag, x + 0.3, 2.35, 1.35, 0.36, { fontSize: 9, color: C.hi, align: 'center', fontFace: MONO });
      txt(s, title, x + 0.3, 2.95, 3.15, 0.7, { fontSize: 15.5, bold: true, valign: 'top' });
      txt(s, desc, x + 0.3, 3.75, 3.15, 1.1, { fontSize: 11, color: C.muted, valign: 'top' });
      s.addShape(pptx.ShapeType.line, { x: x + 0.3, y: 5.0, w: 3.15, h: 0, line: { color: C.line, width: 0.75, dashType: 'dash' } });
      txt(s, stat, x + 0.3, 5.2, 3.15, 0.7, { fontSize: 14, bold: true, color: C.hi, fontFace: MONO });
      handCircle(s, x + 1.55, 5.75, 2.0, 0.42, C.hi);
      txt(s, note, x + 1.5, 5.75, 2.1, 0.42, { fontSize: 8.5, color: C.hi, align: 'center', rotate: -3 });
    });
    num(s, 6);
  }

  // ---------- 7 踩过的坑 ----------
  {
    const s = slide(); head(s, 'SEC.05 / PITFALLS · 红色警示区', '踩过的坑：当时的决策 vs 事后看来');
    const pits = [
      ['PIT · 01', '需求变更失控', '变更 14 次 · 7 次 W8 后', '业务方在开发中期持续追加需求，「小改动」累积吃掉两周缓冲。',
        '照单全收，怕得罪业务方，用加班消化。', 'W4 冻结 + 变更委员会评估，「小改动」也要排期计价。'],
      ['PIT · 02', '外部联调阻塞', '空等 2 周', '第三方支付渠道接口延期交付，联调窗口被整体压缩，测试挤到最后。',
        '干等对方排期，每周邮件催一次。', 'Mock 服务先行开发，真实联调只验收；合同写明接口交付违约条款。'],
      ['PIT · 03', '灰度发布回滚', '5% 阶段崩溃率飙升', '首晚灰度崩溃率冲到 0.9%，定位为低端机型的图片缓存 OOM。',
        '20 分钟果断回滚，先止血再排查 —— 这步没错。', '灰度准入清单加低端机型自动化巡检，OOM 本可以提前拦住。'],
    ];
    pits.forEach(([tag, title, stat, desc, then, now], i) => {
      const y = 1.78 + i * 1.72;
      box(s, 0.75, y, 11.8, 1.58, { fill: { color: C.warn, transparency: 95 }, line: { color: C.warn, width: 0.75 } });
      s.addShape(pptx.ShapeType.rect, { x: 0.75, y: y + 0.12, w: 0.07, h: 1.34, fill: { color: C.warn } });
      box(s, 1.05, y + 0.16, 1.0, 0.32, { line: { color: C.warn, width: 0.75 } });
      txt(s, tag, 1.05, y + 0.16, 1.0, 0.32, { fontSize: 8.5, color: C.warn, align: 'center', fontFace: MONO });
      txt(s, title, 2.2, y + 0.12, 4.5, 0.4, { fontSize: 13.5, bold: true });
      txt(s, stat, 8.2, y + 0.16, 4.1, 0.32, { fontSize: 9, color: C.warn, align: 'right', fontFace: MONO });
      txt(s, desc, 2.2, y + 0.52, 10.1, 0.32, { fontSize: 10, color: C.muted });
      box(s, 1.05, y + 0.9, 5.55, 0.56, { line: { color: C.dim, width: 0.5, dashType: 'dash' } });
      txt(s, [
        { text: '当时的决策  ', options: { color: C.dim, bold: true, fontSize: 8.5 } },
        { text: then, options: { color: C.muted } },
      ], { x: 1.2, y: y + 0.9, w: 5.3, h: 0.56, fontSize: 9.5, valign: 'mid', margin: 0 });
      box(s, 6.85, y + 0.9, 5.55, 0.56, { line: { color: C.hi, width: 0.75, dashType: 'dash' }, fill: { color: C.hi, transparency: 94 } });
      txt(s, [
        { text: '事后看来  ', options: { color: C.hi, bold: true, fontSize: 8.5 } },
        { text: now, options: { color: C.ink } },
      ], { x: 7.0, y: y + 0.9, w: 5.3, h: 0.56, fontSize: 9.5, valign: 'mid', margin: 0 });
    });
    num(s, 7);
  }

  // ---------- 8 数据说话 ----------
  {
    const s = slide(); head(s, 'SEC.06 / MEASUREMENT · 计量记录', '数据说话：改版前后硬对比');
    const rows = [
      ['指标', '改版前 v2.8', '改版后 v3.0', '变化', '备注'],
      ['冷启动耗时', '2.8 s', '1.6 s', '-42.9%', '预加载 + 懒初始化'],
      ['崩溃率', '0.35%', '0.08%', '-77%', 'OOM 治理专项'],
      ['DAU', '112 万', '144 万', '+28.6%', '上线后 30 天均值'],
      ['次日留存', '38.4%', '47.3%', '+8.9 pt', '新引导流程贡献约 5 pt'],
      ['应用商店评分', '4.2', '4.6', '+0.4', '差评关键词减少 61%'],
      ['客服工单 / 周', '1,240', '870', '-29.8%', '设置项自助化改造'],
    ];
    const widths = [2.6, 1.9, 1.9, 1.5, 3.9];
    const tx = 0.75, ty = 1.85, rh = 0.56;
    rows.forEach((row, ri) => {
      const y = ty + ri * rh;
      if (ri === 0) s.addShape(pptx.ShapeType.rect, { x: tx, y, w: 11.8, h: rh, fill: { color: C.hi, transparency: 85 } });
      else s.addShape(pptx.ShapeType.rect, { x: tx, y, w: 11.8, h: rh, fill: { color: C.ink, transparency: ri % 2 ? 96 : 98 } });
      let x = tx;
      row.forEach((cell, ci) => {
        txt(s, cell, x + 0.2, y + 0.1, widths[ci] - 0.4, 0.36, {
          fontSize: ri === 0 ? 10 : 11.5,
          bold: ri === 0 || ci === 0 || ci === 3,
          color: ri === 0 ? C.hi : ci === 3 ? C.hi : ci === 4 ? C.muted : ci === 1 || ci === 2 ? C.ink : C.ink,
          fontFace: ci === 1 || ci === 2 || ci === 3 ? MONO : HEI,
        });
        x += widths[ci];
      });
    });
    box(s, tx, ty, 11.8, rh * rows.length, { line: { color: C.line, width: 1 } });
    sticky(s, 8.6, 6.1, 3.8, 0.85, '统计口径：全量后 30 天 vs 改版前 30 天，剔除大促异常周。', { rotate: 1.5, fontSize: 9.5 });
    num(s, 8);
  }

  // ---------- 9 沉淀与 SOP ----------
  {
    const s = slide(); head(s, 'SEC.07 / SOP CHECKLIST · 已并入《星桥研发手册 v2.1》', '沉淀与 SOP：把学费变成资产');
    const items = [
      ['需求冻结机制', '立项后 W4 冻结需求，之后变更一律过变更委员会并重新排期。', 'W1 起生效', true],
      ['外部依赖 Mock 先行', '第三方接口先用 Mock 服务并行开发，真实联调只做验收。', '已执行', true],
      ['灰度准入清单', '发布前强制过低端机型巡检、性能基线、回滚脚本演练三项检查。', '已执行', true],
      ['双周轻复盘', '项目进行中也做 30 分钟小复盘，问题不等结项才发现。', '已执行', true],
      ['自动化 UI 回归覆盖 80%', '核心链路脚本化，目标下个版本前完成，目前 62%。', '进行中 62%', false],
    ];
    items.forEach(([title, desc, status, done], i) => {
      const y = 1.8 + i * 0.92;
      const ac = done ? C.hi : C.orange;
      box(s, 0.75, y, 11.8, 0.78, {
        fill: { color: C.ink, transparency: 96 },
        line: { color: done ? C.line : ac, width: 1, dashType: done ? 'solid' : 'dash' },
      });
      // 勾选框
      box(s, 1.1, y + 0.21, 0.36, 0.36, { line: { color: ac, width: 1.5 } });
      txt(s, done ? '✓' : '…', 1.1, y + 0.19, 0.36, 0.36, { fontSize: 13, bold: true, color: ac, align: 'center' });
      txt(s, title, 1.75, y + 0.1, 3.6, 0.34, { fontSize: 12.5, bold: true });
      txt(s, desc, 1.75, y + 0.44, 7.6, 0.28, { fontSize: 9.5, color: C.muted });
      box(s, 10.35, y + 0.2, 1.95, 0.38, { line: { color: ac, width: 0.75, dashType: 'dash' } });
      txt(s, status, 10.35, y + 0.2, 1.95, 0.38, { fontSize: 9, color: ac, align: 'center', fontFace: MONO });
    });
    dimLine(s, 3.9, 6.7, 5.5, 'SOP 不是文档，是下个项目的起跑线', C.dim);
    num(s, 9);
  }

  // ---------- 10 尾页 ----------
  {
    const s = slide();
    box(s, 0.28, 0.28, 12.77, 6.94, { line: { color: C.line, width: 0.75 } });
    box(s, 0.42, 0.42, 12.49, 6.66, { line: { color: C.line, width: 0.5, dashType: 'dash' } });
    txt(s, 'FINAL NOTE · 结语', 0.78, 0.9, 6, 0.35, { fontSize: 12, color: C.hi, fontFace: MONO, charSpacing: 3 });
    s.addShape(pptx.ShapeType.line, { x: 0.78, y: 1.32, w: 3.1, h: 0, line: { color: C.hi, width: 1, dashType: 'dash' } });
    s.addText([
      { text: '复盘的意义不在追责', options: { color: C.ink, breakLine: true } },
      { text: '在于把学费变成资产', options: { color: C.hi } },
    ], { x: 0.75, y: 1.55, w: 11.8, h: 1.9, fontSize: 38, bold: true, fontFace: HEI, valign: 'mid', margin: 0 });
    txt(s, '感谢每一位在深夜里改 bug、在白板前吵需求、在灰度当晚守在监控前的人。', 0.78, 3.6, 11, 0.4, { fontSize: 13, color: C.muted });
    // 签名墙
    s.addShape(pptx.ShapeType.line, { x: 0.78, y: 4.35, w: 11.75, h: 0, line: { color: C.line, width: 1, dashType: 'dash' } });
    const signs = [
      ['阿澈', '阿澈', '项目经理'], ['岑岑', '岑岑', '产品设计'], ['Ray', 'Ray', '前端负责人'],
      ['岚', '岚', '后端负责人'], ['Momo', 'Momo', '测试负责人'], ['老周', '老周', '数据与运维'],
    ];
    signs.forEach(([sig, name, role], i) => {
      const x = 0.78 + i * 2.0, rot = i % 2 ? 1.2 : -1;
      box(s, x, 4.65, 1.8, 1.5, { fill: { color: C.ink, transparency: 96 }, rotate: rot });
      txt(s, sig, x, 4.78, 1.8, 0.55, { fontSize: 22, color: C.hi, align: 'center', fontFace: 'Zhi Mang Xing', rotate: rot });
      txt(s, name, x, 5.4, 1.8, 0.3, { fontSize: 10.5, bold: true, align: 'center', rotate: rot });
      txt(s, role, x, 5.72, 1.8, 0.26, { fontSize: 8.5, color: C.dim, align: 'center', rotate: rot });
    });
    txt(s, 'STUDIO STARBRIDGE · 下一个项目见', 0.78, 6.6, 11.75, 0.35, { fontSize: 11, color: C.dim, fontFace: MONO, charSpacing: 3, align: 'center' });
    num(s, 10);
  }

  return pptx;
}
