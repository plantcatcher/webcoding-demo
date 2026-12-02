// 砰！设计 BANG! DESIGN · 孟菲斯波普风工作室介绍 PPTX（10 页）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'FDFBF4', ink: '141414', white: 'FFFFFF', cream: 'F6F2E8',
  pink: 'FF6B9D', blue: '4361EE', yellow: 'FFD23F', mint: '06D6A0', orange: 'FF8C42',
  muted: '6E675C',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9 (13.333 x 7.5 in)
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '创意工作室介绍';
  pptx.title = '砰！设计 BANG! DESIGN · 创意工作室介绍';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN',
  };
  const ST = pptx.ShapeType;

  const slide = (bg = C.paper) => {
    const s = pptx.addSlide();
    s.background = { color: bg };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei',
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const rect = (s, x, y, w, h, fill, opt = {}) =>
    s.addShape(ST.rect, { x, y, w, h, fill: { color: fill }, ...opt });
  const shape = (s, type, x, y, w, h, fill, opt = {}) =>
    s.addShape(type, { x, y, w, h, fill: fill ? { color: fill } : { type: 'none' }, ...opt });
  // 孟菲斯硬阴影卡：纯色块错位阴影 + 白底黑边主体
  const memCard = (s, x, y, w, h, shadow = C.pink, opt = {}) => {
    rect(s, x + 0.09, y + 0.09, w, h, shadow);
    rect(s, x, y, w, h, opt.fill || C.white, { line: { color: C.ink, width: 2 }, rotate: opt.rotate || 0, rectRadius: 0 });
    if (opt.rotate) {
      // 阴影随卡片一起转观感更好，这里简化：不旋转阴影
    }
    return { x, y, w, h };
  };
  // 几何散件
  const tri = (s, x, y, size, color, rotate = 0) =>
    shape(s, ST.triangle, x, y, size, size * 0.88, color, { line: { color: C.ink, width: 1.5 }, rotate });
  const ring = (s, x, y, size, color) =>
    shape(s, ST.donut, x, y, size, size, color);
  const semi = (s, x, y, w, color, rotate = 0) =>
    shape(s, ST.pie, x, y, w, w, color, { line: { color: C.ink, width: 1.5 }, angleRange: [180, 360], rotate });
  const dot = (s, x, y, size, color) =>
    shape(s, ST.ellipse, x, y, size, size, color);
  const plus = (s, x, y, size, color = C.ink) => {
    const t = size * 0.3;
    rect(s, x + (size - t) / 2, y, t, size, color);
    rect(s, x, y + (size - t) / 2, size, t, color);
  };
  const banana = (s, x, y, size, color, rotate = 0) =>
    shape(s, ST.moon, x, y, size, size, color, { rotate });
  const wave = (s, x, y, w, color, rotate = 0) =>
    shape(s, ST.wave, x, y, w, w * 0.28, color, { rotate });
  const star = (s, x, y, size, color, rotate = 0) =>
    shape(s, ST.star16, x, y, size, size, color, { rotate });
  // 锯齿线：teeth 个齿
  const zig = (s, x, y, w, teeth, color = C.ink, amp = 0.12, lw = 2.2) => {
    const seg = w / teeth;
    for (let i = 0; i < teeth; i++) {
      s.addShape(ST.line, { x: x + i * seg, y, w: seg / 2, h: amp, flipV: true, line: { color, width: lw } });
      s.addShape(ST.line, { x: x + i * seg + seg / 2, y, w: seg / 2, h: amp, line: { color, width: lw } });
    }
  };
  // 波点阵
  const dotGrid = (s, x, y, cols, rows, color = C.ink, gap = 0.28, r = 0.05) => {
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++)
        shape(s, ST.ellipse, x + i * gap, y + j * gap, r * 2, r * 2, color);
  };
  const eyebrow = (s, label) => {
    rect(s, 0.62, 0.42, 0.18 + label.length * 0.115 + 1.2, 0.38, C.ink);
    txt(s, label, 0.72, 0.45, 6.5, 0.32, { fontSize: 10.5, color: C.yellow, charSpacing: 2, bold: true });
    rect(s, 0.62 + 0.18 + label.length * 0.115 + 1.2 - 0.5, 0.42 + 0.38, 0.5, 0.1, C.pink);
  };
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.6, 0.9, 12.2, 0.75, { fontSize: 28, bold: true });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.15, 7.08, 0.95, 0.25, { fontSize: 9, color: C.muted, align: 'right', charSpacing: 2 });
  // 标题关键词彩色高亮底块（先画色块再写字）
  const hl = (s, x, y, w, h, color) => rect(s, x, y + h * 0.52, w, h * 0.44, color);

  // ============ 1 封面 ============
  {
    const s = slide();
    // 散点
    tri(s, 0.4, 0.5, 0.55, C.pink, -14);
    tri(s, 11.7, 0.4, 0.5, C.yellow, 22);
    ring(s, 0.7, 5.4, 0.55, C.pink);
    semi(s, 10.1, 6.1, 0.7, C.blue, 160);
    dotGrid(s, 0.35, 2.4, 4, 3);
    dotGrid(s, 11.1, 2.5, 4, 3, C.blue);
    plus(s, 12.6, 4.3, 0.4, C.pink);
    plus(s, 2.5, 6.9, 0.35);
    banana(s, 11.3, 5.5, 0.85, C.yellow, -30);
    shape(s, ST.cloud, 1.8, 0.35, 0.8, 0.55, C.orange, { line: { color: C.ink, width: 1.5 }, rotate: 8 });
    wave(s, 6.0, 0.15, 1.6, C.pink);
    wave(s, 0.3, 6.9, 1.4, C.blue, 180);
    zig(s, 7.0, 7.1, 1.8, 4);
    // 斜条纹块
    for (let i = 0; i < 5; i++)
      s.addShape(ST.line, { x: 8.35 + i * 0.14, y: 0.4, w: 0.3, h: 0.42, line: { color: C.blue, width: 2.2 } });
    // 品牌
    rect(s, 0.62, 0.55, 0.72, 0.62, C.pink, { line: { color: C.ink, width: 2 }, rotate: -4 });
    txt(s, '砰!', 0.62, 0.55, 0.72, 0.62, { fontSize: 15, bold: true, color: C.white, align: 'center', rotate: -4 });
    txt(s, '砰！设计', 1.5, 0.58, 2.2, 0.5, { fontSize: 20, bold: true });
    txt(s, 'BANG! DESIGN STUDIO', 3.6, 0.66, 3.5, 0.35, { fontSize: 10, color: C.muted, charSpacing: 3, bold: true });
    // 爆炸对话框
    star(s, 5.7, 1.45, 2.75, C.yellow, 8);
    shape(s, ST.ellipse, 6.06, 1.78, 2.0, 1.55, C.paper, { line: { color: C.ink, width: 2.5 } });
    txt(s, '砰！', 6.06, 1.95, 2.0, 0.85, { fontSize: 33, bold: true, color: C.pink, align: 'center' });
    txt(s, 'BOOM·BOOM·BOOM', 6.06, 2.85, 2.0, 0.3, { fontSize: 6.5, color: C.muted, align: 'center', charSpacing: 2 });
    // 大标题
    hl(s, 1.7, 3.62, 3.1, 0.85, C.pink);
    s.addText([
      { text: '一家', options: { color: C.ink } },
      { text: '会放烟花', options: { color: C.ink } },
      { text: '的', options: { color: C.ink, breakLine: true } },
      { text: '创意工作室', options: { color: C.ink } },
    ], { x: 1.6, y: 3.3, w: 9.5, h: 1.9, fontSize: 40, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0, lineSpacingMultiple: 1.2 });
    txt(s, '品牌视觉 / 包装设计 / 空间体验 / 周边好玩 · 成立第 7 年', 1.65, 5.25, 9, 0.4, { fontSize: 14, color: C.muted });
    s.addShape(ST.line, { x: 1.65, y: 5.95, w: 8.6, h: 0, line: { color: C.ink, width: 2 } });
    [['坐标', '杭州 · 转塘'], ['服务客户', '120+ 品牌'], ['团队信条', '先玩起来']].forEach(([k, v], i) => {
      txt(s, k, 1.65 + i * 3.0, 6.2, 2.8, 0.3, { fontSize: 10.5, color: C.muted, charSpacing: 1 });
      txt(s, v, 1.65 + i * 3.0, 6.5, 2.8, 0.42, { fontSize: 16, bold: true });
    });
    num(s, 1);
  }

  // ============ 2 我们是谁 ============
  {
    const s = slide();
    tri(s, 12.15, 0.85, 0.5, C.orange, 30);
    ring(s, 0.35, 6.5, 0.5, C.blue);
    plus(s, 6.4, 0.4, 0.32, C.pink);
    semi(s, 12.5, 5.9, 0.65, C.yellow, -20);
    dotGrid(s, 11.7, 3.4, 4, 3, C.pink);
    head(s, 'WHO WE ARE · 我们是谁', '一群拒绝无聊的设计「顽童」');
    txt(s, '2019 年，三个美院毕业生在转塘一间月租 1,800 元的仓库里挂了块牌子：砰！设计。', 0.7, 1.95, 7.2, 0.95, { fontSize: 16, bold: true, lineSpacingMultiple: 1.35, valign: 'top' });
    txt(s, '我们不喜欢「高级感」「性冷淡」「甲方要什么就做什么」。我们相信颜色是会说话的，三角形是有脾气的，一条歪歪扭扭的线比一把直尺更有生命力。七年过去，仓库变成了两层小楼，但墙上那句话还在——', 0.7, 2.95, 7.1, 1.35, { fontSize: 12.5, color: C.muted, lineSpacingMultiple: 1.5, valign: 'top' });
    // 引语卡
    memCard(s, 0.85, 4.5, 6.6, 1.35, C.ink, { fill: C.yellow });
    txt(s, '「设计不是装修房子，\n是往房子里扔一颗糖衣炮弹。」', 1.15, 4.68, 6.1, 1.0, { fontSize: 16.5, bold: true, lineSpacingMultiple: 1.3 });
    // 数据卡
    const facts = [
      ['7 年', '越活越幼稚，越做越认真', C.pink],
      ['26 人', '一半是设计师，一半是「杂学家」', C.blue],
      ['120+', '服务过的品牌，遍布吃喝玩住', C.yellow],
      ['31 座', '国内外设计奖项，都用来压泡面', C.mint],
    ];
    facts.forEach(([v, d, fc], i) => {
      const x = 8.35 + (i % 2) * 2.5, y = 1.95 + Math.floor(i / 2) * 2.05;
      rect(s, x + 0.08, y + 0.08, 2.32, 1.85, fc);
      rect(s, x, y, 2.32, 1.85, C.white, { line: { color: C.ink, width: 2 }, rotate: i % 2 ? 1 : -1 });
      txt(s, v, x + 0.15, y + 0.2, 2.05, 0.6, { fontSize: 25, bold: true, color: fc === C.yellow ? C.orange : fc });
      txt(s, d, x + 0.15, y + 0.9, 2.05, 0.8, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.3 });
    });
    // 手风琴波浪线
    for (let i = 0; i < 9; i++) wave(s, 0.7 + i * 1.35, 6.35, 1.3, i % 2 ? C.blue : C.pink);
    num(s, 2);
  }

  // ============ 3 我们相信的事 ============
  {
    const s = slide();
    shape(s, ST.cloud, 0.5, 0.5, 0.85, 0.6, C.mint, { line: { color: C.ink, width: 1.5 }, rotate: -10 });
    tri(s, 12.0, 6.2, 0.55, C.yellow, 64);
    zig(s, 12.75, 1.0, 0.001, 1, C.orange); // 竖向锯齿简化为小波浪
    wave(s, 12.55, 1.6, 1.2, C.orange, 90);
    dotGrid(s, 0.4, 6.2, 4, 2, C.blue);
    head(s, 'CREED · 信条', '好设计，让人心跳加速');
    const lines = [
      ['01', '无聊是设计的天敌，安全是最大的冒险', '天敌', C.pink],
      ['02', '先让自己笑出声，再拿给客户看', '自己笑出声', C.blue],
      ['03', '每个品牌都该有自己的怪脾气', '怪脾气', C.orange],
      ['04', '好看和好用打架时，两个都要赢', '两个都要赢', C.mint],
    ];
    lines.forEach(([no, text, key, cn], i) => {
      const left = i % 2 === 0;
      const x = left ? 0.85 : 2.4, y = 2.05 + i * 1.22;
      rect(s, x + 0.08, y + 0.08, 9.9, 1.0, cn);
      rect(s, x, y, 9.9, 1.0, C.white, { line: { color: C.ink, width: 2 }, rotate: left ? -0.6 : 0.5 });
      txt(s, no, x + 0.3, y + 0.18, 0.95, 0.62, { fontSize: 26, bold: true, color: cn });
      txt(s, text, x + 1.4, y + 0.15, 8.2, 0.68, { fontSize: 18.5, bold: true });
    });
    num(s, 3);
  }

  // ============ 4 服务项目 ============
  {
    const s = slide();
    ring(s, 0.4, 0.8, 0.5, C.mint);
    wave(s, 10.7, 0.25, 1.5, C.pink, 12);
    banana(s, 0.3, 6.5, 0.8, C.blue, 35);
    head(s, 'SERVICES · 服务项目', '四件我们特别擅长搞大的事');
    const svcs = [
      ['No.1', '品牌视觉', 'Logo、VI 系统、字体、色彩性格——给品牌一张过目不忘的脸。', '60+ 案例', C.pink, 'tri', -2],
      ['No.2', '包装设计', '货架上三米之外先声夺人，拆开包装时让人「哇」出声。', '38 款上市', C.blue, 'ring', 1.6],
      ['No.3', '空间体验', '门店、快闪、展览——让人走进去就不想出来的三维游乐场。', '14 个空间', C.yellow, 'semi', -1.4],
      ['No.4', '周边好玩', '贴纸、玩偶、联名小物——把品牌做成粉丝愿意收藏的玩具。', '200+ SKU', C.mint, 'pop', 2],
    ];
    svcs.forEach(([no, t, d, tag, sc, icon, rot], i) => {
      const x = 0.65 + i * 3.14, y = 2.05;
      rect(s, x + 0.09, y + 0.09, 2.85, 4.5, sc);
      rect(s, x, y, 2.85, 4.5, C.white, { line: { color: C.ink, width: 2 }, rotate: rot });
      rect(s, x + 0.25, y + 0.3, 0.75, 0.34, C.ink, { rotate: -2 });
      txt(s, no, x + 0.25, y + 0.3, 0.75, 0.34, { fontSize: 9.5, bold: true, color: C.white, align: 'center', rotate: -2 });
      const ix = x + 1.08, iy = y + 0.95, isz = 0.7;
      if (icon === 'tri') tri(s, ix, iy, isz, C.pink);
      else if (icon === 'ring') ring(s, ix, iy, isz, C.blue);
      else if (icon === 'semi') semi(s, ix, iy + 0.35, isz, C.orange);
      else shape(s, ST.cloud, ix - 0.05, iy + 0.05, isz + 0.1, isz * 0.72, C.mint, { line: { color: C.ink, width: 1.8 } });
      txt(s, t, x + 0.2, y + 1.95, 2.45, 0.5, { fontSize: 19, bold: true, align: 'center' });
      txt(s, d, x + 0.32, y + 2.55, 2.2, 1.25, { fontSize: 10.5, color: C.muted, align: 'center', valign: 'top', lineSpacingMultiple: 1.45 });
      rect(s, x + 0.83, y + 3.9, 1.2, 0.4, sc, { line: { color: C.ink, width: 1.5 } });
      txt(s, tag, x + 0.83, y + 3.9, 1.2, 0.4, { fontSize: 9.5, bold: true, align: 'center' });
    });
    num(s, 4);
  }

  // ============ 5 案例一：咕噜星球 ============
  {
    const s = slide(C.cream);
    // 水磨石碎块
    const terr = [
      [C.pink, 0.8, 0.9, 0.65, 20], [C.blue, 3.0, 4.4, 0.5, -40], [C.yellow, 2.0, 6.4, 0.6, 70],
      [C.mint, 5.4, 0.6, 0.45, 110], [C.orange, 7.8, 5.9, 0.55, 15], [C.pink, 10.0, 1.1, 0.42, -65],
      [C.blue, 11.9, 3.8, 0.62, 45], [C.mint, 12.1, 6.5, 0.48, -25], [C.yellow, 6.5, 6.8, 0.44, 88],
      [C.orange, 4.7, 3.0, 0.35, 33], [C.mint, 8.9, 3.4, 0.4, -52], [C.pink, 0.7, 3.6, 0.38, 12],
    ];
    terr.forEach(([c, x, y, sz, r]) =>
      shape(s, ST.triangle, x, y, sz, sz, c, { rotate: r, line: { type: 'none' }, transparency: 66 }));
    head(s, 'CASE 01 · 包装 × 品牌', '「咕噜星球」气泡水：让货架自己吵起来');
    // 左：任务与坏主意
    memCard(s, 0.7, 1.95, 6.3, 2.55, C.orange);
    txt(s, ' 任务 ', 0.95, 2.15, 1.0, 0.35, { fontSize: 10, bold: true, color: C.yellow, fill: { color: C.ink } });
    txt(s, '新锐气泡水品牌「咕噜星球」要在三个月内杀进便利店冷柜——对手是几十个花花绿绿的成熟品牌。', 0.95, 2.55, 5.8, 0.75, { fontSize: 11, color: C.muted, valign: 'top', lineSpacingMultiple: 1.4 });
    txt(s, ' 我们的「坏主意」 ', 0.95, 3.35, 1.9, 0.35, { fontSize: 10, bold: true, color: C.yellow, fill: { color: C.ink } });
    txt(s, '把罐身画成一场小型爆炸：每款口味一颗水果星球，气泡从罐口炸到手写体 logo 上。货架远处看是色块，近处看是表情。', 0.95, 3.75, 5.8, 0.68, { fontSize: 11, color: C.muted, valign: 'top', lineSpacingMultiple: 1.35 });
    // 成果数据
    const res = [
      ['+340%', '上市首季终端动销超出客户预期', C.pink],
      ['2,600 家', '半年内进驻便利门店数', C.blue],
      ['8,100 万', '小红书话题曝光', C.orange],
    ];
    res.forEach(([v, d, rc], i) => {
      const x = 0.7 + i * 2.16;
      rect(s, x + 0.07, 4.78, 2.0, 1.5, rc);
      rect(s, x, 4.7, 2.0, 1.5, C.white, { line: { color: C.ink, width: 2 } });
      txt(s, v, x + 0.12, 4.85, 1.8, 0.5, { fontSize: 16.5, bold: true, color: rc });
      txt(s, d, x + 0.12, 5.4, 1.78, 0.72, { fontSize: 8.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.3 });
    });
    // 右：易拉罐场景
    memCard(s, 7.45, 1.95, 5.15, 4.45, C.blue);
    const cans = [
      [C.pink, '桃气星球', 8.05, 2.75, 0],
      [C.mint, '青柠彗星', 9.5, 2.5, -3],
      [C.blue, '蓝柑黑洞', 10.95, 2.85, 2.5],
    ];
    cans.forEach(([cc, nm, x, y, rot]) => {
      rect(s, x + 0.06, y + 0.06, 1.05, 2.35, C.ink);
      rect(s, x, y, 1.05, 2.35, cc, { line: { color: C.ink, width: 2 }, rotate: rot, rectRadius: 0.18 });
      shape(s, ST.ellipse, x + 0.3, y + 0.55, 0.45, 0.45, C.white, { line: { color: C.ink, width: 1.5 } });
      dot(s, x + 0.38, y + 0.68, 0.07, C.ink);
      dot(s, x + 0.6, y + 0.68, 0.07, C.ink);
      txt(s, nm, x - 0.15, y + 1.55, 1.35, 0.5, { fontSize: 11, bold: true, color: C.white, align: 'center', rotate: rot });
    });
    rect(s, 8.75, 5.65, 2.6, 0.5, C.yellow, { line: { color: C.ink, width: 2 }, rotate: -1.5 });
    txt(s, '▲ 2025 年度包装之星 · 金奖', 8.75, 5.65, 2.6, 0.5, { fontSize: 10, bold: true, align: 'center', rotate: -1.5 });
    num(s, 5);
  }

  // ============ 6 案例二：回声唱片 ============
  {
    const s = slide(C.cream);
    const terr = [
      [C.blue, 1.0, 1.4, 0.58, 15], [C.pink, 3.5, 5.3, 0.46, -55], [C.yellow, 1.6, 6.7, 0.54, 40],
      [C.orange, 7.0, 0.75, 0.42, 80], [C.mint, 9.4, 6.2, 0.52, -20], [C.pink, 11.3, 1.5, 0.5, 60],
      [C.yellow, 12.2, 4.5, 0.46, -75], [C.blue, 5.6, 6.7, 0.48, 105], [C.orange, 8.1, 3.2, 0.37, 28],
    ];
    terr.forEach(([c, x, y, sz, r]) =>
      shape(s, ST.triangle, x, y, sz, sz, c, { rotate: r, line: { type: 'none' }, transparency: 66 }));
    head(s, 'CASE 02 · 空间 × 体验', '「回声唱片」：一间会自己打碟的店');
    // 左：唱片场景
    memCard(s, 0.7, 1.95, 5.15, 4.45, C.pink);
    const viny = [
      [2.0, 2.6, 1.75, C.pink], [4.1, 2.35, 1.3, C.yellow], [4.75, 3.85, 1.0, C.mint],
    ];
    viny.forEach(([x, y, d, lc]) => {
      shape(s, ST.ellipse, x, y, d, d, '1C1C1C', { line: { color: C.ink, width: 2 } });
      shape(s, ST.ellipse, x + d * 0.14, y + d * 0.14, d * 0.72, d * 0.72, '2E2E2E', { line: { color: '1C1C1C', width: 1 } });
      shape(s, ST.ellipse, x + d * 0.33, y + d * 0.33, d * 0.34, d * 0.34, lc, { line: { color: C.ink, width: 1.5 } });
    });
    txt(s, '♪', 1.05, 2.15, 0.6, 0.6, { fontSize: 26, bold: true, color: C.blue, rotate: -14 });
    txt(s, '♫', 5.0, 5.15, 0.55, 0.55, { fontSize: 22, bold: true, color: C.orange, rotate: 10 });
    rect(s, 1.95, 5.65, 2.65, 0.5, C.yellow, { line: { color: C.ink, width: 2 }, rotate: -1.5 });
    txt(s, '▲ 2026 商业空间设计年鉴 · 入选', 1.9, 5.65, 2.75, 0.5, { fontSize: 9.5, bold: true, align: 'center', rotate: -1.5 });
    // 右：文案 + 数据
    memCard(s, 6.3, 1.95, 6.3, 2.55, C.mint);
    txt(s, ' 任务 ', 6.55, 2.15, 1.0, 0.35, { fontSize: 10, bold: true, color: C.yellow, fill: { color: C.ink } });
    txt(s, '老牌唱片店「回声」客流逐年下滑，老板想把 120㎡ 的老店改成年轻人愿意逛一下午的地方。', 6.55, 2.55, 5.8, 0.75, { fontSize: 11, color: C.muted, valign: 'top', lineSpacingMultiple: 1.4 });
    txt(s, ' 我们的「坏主意」 ', 6.55, 3.35, 1.9, 0.35, { fontSize: 10, bold: true, color: C.yellow, fill: { color: C.ink } });
    txt(s, '把整家店做成一张放大的唱片：环形货架是音轨，试音间是糖果色「太空舱」，收银台做成巨型黑胶唱机，连地面都铺着声波条纹。', 6.55, 3.75, 5.8, 0.68, { fontSize: 11, color: C.muted, valign: 'top', lineSpacingMultiple: 1.35 });
    const res2 = [
      ['×5.6', '重开后周末日均客流倍数', C.blue],
      ['47 分钟', '顾客平均停留时长（原 9 分钟）', C.pink],
      ['+180%', '黑胶销量同比增长', C.mint],
    ];
    res2.forEach(([v, d, rc], i) => {
      const x = 6.3 + i * 2.16;
      rect(s, x + 0.07, 4.78, 2.0, 1.5, rc);
      rect(s, x, 4.7, 2.0, 1.5, C.white, { line: { color: C.ink, width: 2 } });
      txt(s, v, x + 0.12, 4.85, 1.8, 0.5, { fontSize: 16.5, bold: true, color: rc });
      txt(s, d, x + 0.12, 5.4, 1.78, 0.72, { fontSize: 8.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.3 });
    });
    num(s, 6);
  }

  // ============ 7 工作方式 ============
  {
    const s = slide();
    tri(s, 0.35, 0.7, 0.5, C.yellow, -20);
    plus(s, 12.4, 0.95, 0.34, C.pink);
    semi(s, 12.55, 6.3, 0.62, C.blue, 200);
    head(s, 'PROCESS · 工作方式', '先玩起来：一条不笔直的路');
    const steps = [
      ['STEP 1', '脑暴狂欢', '白板贴满、咖啡因超标，再烂的点子也先写下来', '第 1 周', C.pink, 0],
      ['STEP 2', '快速原型', '48 小时出第一版丑东西，先看骨头再看皮', '第 2-3 周', C.yellow, 0.55],
      ['STEP 3', '亲手推翻', '最疼的一步：自己当最苛刻的甲方，枪毙平庸方案', '第 4 周', C.blue, 0],
      ['STEP 4', '惊艳重来', '带着推翻后的清醒重做，这次一稿就过', '第 5-6 周', C.mint, 0.55],
    ];
    steps.forEach(([no, t, d, time, hc, dy], i) => {
      const x = 0.7 + i * 3.15, y = 2.2 + dy;
      rect(s, x + 0.09, y + 0.09, 2.6, 3.0, hc);
      rect(s, x, y, 2.6, 3.0, C.white, { line: { color: C.ink, width: 2 }, rotate: i % 2 ? 1.4 : -1.6 });
      rect(s, x + 0.22, y + 0.28, 0.95, 0.36, hc, { line: { color: C.ink, width: 1.5 } });
      txt(s, no, x + 0.22, y + 0.28, 0.95, 0.36, { fontSize: 9.5, bold: true, align: 'center' });
      txt(s, t, x + 0.22, y + 0.85, 2.2, 0.5, { fontSize: 17.5, bold: true });
      txt(s, d, x + 0.22, y + 1.45, 2.15, 0.95, { fontSize: 10, color: C.muted, valign: 'top', lineSpacingMultiple: 1.4 });
      txt(s, time, x + 0.22, y + 2.5, 2.1, 0.3, { fontSize: 9, bold: true, color: C.muted, charSpacing: 1 });
      // 锯齿连接
      if (i < 3) zig(s, x + 2.66, 3.45 + dy * 0.5, 0.44, 2, C.ink, 0.14, 2);
    });
    // 底部标语
    rect(s, 3.1, 6.05, 7.2, 0.72, C.pink);
    rect(s, 3.0, 5.95, 7.2, 0.72, C.ink, { rotate: -0.5 });
    txt(s, '平均每个项目要亲手「杀死」 3.5 个方案 —— 但客户永远只看见最好的那一个。', 3.15, 6.02, 7.0, 0.58, { fontSize: 12, bold: true, color: C.paper, align: 'center', rotate: -0.5 });
    num(s, 7);
  }

  // ============ 8 团队 ============
  {
    const s = slide();
    dotGrid(s, 0.35, 0.4, 4, 3);
    wave(s, 10.9, 7.0, 1.6, C.blue, -6);
    head(s, 'TEAM · 团伙作案', '核心「搞事」五人组');
    const team = [
      ['彭大炮', '创始人 / 创意总监', '美院退学选手，负责拍板和拍桌子，口头禅「再大点！」', C.pink, 'tri', -1.6],
      ['齐刘海', '联合创始人 / 设计总监', '像素眼强迫症，一根线歪 0.5mm 都逃不过她的眼睛', C.blue, 'ring', 1.4],
      ['老白', '空间设计主理', '前舞台剧美术，坚信每个空间都该有「哇塞时刻」', C.yellow, 'pop', -1.2],
      ['阿蕉', '插画 / 周边主理', '随身带速写本，画过的香蕉可以绕工作室三圈', C.mint, 'semi', 1.8],
      ['丁一', '客户伙伴 / 灭火队长', '唯一不穿花衬衫的人，负责把狂想翻译成工期表', C.orange, 'plus', -1.8],
    ];
    team.forEach(([nm, role, bio, mc, icon, rot], i) => {
      const x = 0.55 + i * 2.56, y = 2.0;
      rect(s, x + 0.08, y + 0.08, 2.32, 4.35, mc);
      rect(s, x, y, 2.32, 4.35, C.white, { line: { color: C.ink, width: 2 }, rotate: rot });
      // 吉祥物
      const gx = x + 0.82, gy = y + 0.4, gz = 0.72;
      if (icon === 'tri') tri(s, gx, gy, gz, C.pink);
      else if (icon === 'ring') ring(s, gx, gy, gz, C.blue);
      else if (icon === 'pop') shape(s, ST.cloud, gx - 0.05, gy + 0.1, gz + 0.1, gz * 0.68, C.yellow, { line: { color: C.ink, width: 1.8 } });
      else if (icon === 'semi') semi(s, gx, gy + 0.36, gz, C.mint);
      else plus(s, gx + 0.12, gy + 0.12, 0.5, C.orange);
      // 眼睛
      dot(s, gx + gz * 0.26, gy + gz * 0.48, 0.08, C.ink);
      dot(s, gx + gz * 0.58, gy + gz * 0.48, 0.08, C.ink);
      txt(s, nm, x + 0.15, y + 1.4, 2.0, 0.45, { fontSize: 16.5, bold: true, align: 'center' });
      txt(s, role, x + 0.1, y + 1.9, 2.1, 0.32, { fontSize: 9, bold: true, color: mc === C.yellow ? C.orange : mc, align: 'center' });
      txt(s, bio, x + 0.24, y + 2.35, 1.85, 1.5, { fontSize: 9.5, color: C.muted, align: 'center', valign: 'top', lineSpacingMultiple: 1.45 });
    });
    num(s, 8);
  }

  // ============ 9 客户与伙伴 ============
  {
    const s = slide();
    ring(s, 12.4, 0.6, 0.5, C.mint);
    tri(s, 0.35, 6.4, 0.5, C.yellow, -30);
    head(s, 'PARTNERS · 客户与伙伴', '一起搞过事情的好朋友');
    const logos = [
      ['咕噜星球', '气泡水 · 合作 3 年', C.pink, 'star'],
      ['回声唱片', '唱片零售 · 合作 2 年', C.blue, 'disc'],
      ['晒太阳咖啡', '连锁咖啡 · 合作 4 年', C.yellow, 'sun'],
      ['苔藓公园', '植物生活方式 · 合作 2 年', C.mint, 'leaf'],
      ['橘猫造物', '文创杂货 · 合作 5 年', C.orange, 'semi'],
      ['不睡书店', '独立书店 · 合作 3 年', C.pink, 'moon'],
      ['霹雳滑板', '街头运动 · 合作 1 年', C.blue, 'bolt'],
      ['爆米花剧场', '喜剧厂牌 · 合作 2 年', C.mint, 'pop'],
    ];
    logos.forEach(([nm, meta, lc, icon], i) => {
      const x = 0.7 + (i % 4) * 3.14, y = 2.0 + Math.floor(i / 4) * 2.0;
      rect(s, x + 0.07, y + 0.07, 2.85, 1.7, lc);
      rect(s, x, y, 2.85, 1.7, C.white, { line: { color: C.ink, width: 2 }, rotate: i % 2 ? 0.7 : -0.8 });
      const gx = x + 0.35, gy = y + 0.42, gz = 0.62;
      if (icon === 'star') star(s, gx, gy, gz, lc);
      else if (icon === 'disc') {
        shape(s, ST.ellipse, gx, gy, gz, gz, lc, { line: { color: C.ink, width: 1.5 } });
        shape(s, ST.ellipse, gx + 0.16, gy + 0.16, gz - 0.32, gz - 0.32, C.white, { line: { color: C.ink, width: 1 } });
        shape(s, ST.ellipse, gx + 0.26, gy + 0.26, gz - 0.52, gz - 0.52, lc);
      } else if (icon === 'sun') shape(s, ST.sun, gx, gy, gz, gz, lc, { line: { color: C.ink, width: 1.2 } });
      else if (icon === 'leaf') shape(s, ST.teardrop, gx, gy, gz, gz, lc, { line: { color: C.ink, width: 1.5 }, rotate: 45 });
      else if (icon === 'semi') semi(s, gx, gy + 0.31, gz, lc);
      else if (icon === 'moon') shape(s, ST.moon, gx, gy, gz, gz, lc);
      else if (icon === 'bolt') shape(s, ST.lightningBolt, gx, gy, gz, gz, lc, { line: { color: C.ink, width: 1.2 } });
      else shape(s, ST.cloud, gx - 0.05, gy + 0.08, gz + 0.1, gz * 0.66, lc, { line: { color: C.ink, width: 1.5 } });
      txt(s, nm, x + 1.15, y + 0.35, 1.6, 0.4, { fontSize: 14, bold: true });
      txt(s, meta, x + 1.15, y + 0.82, 1.6, 0.55, { fontSize: 8.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.3 });
    });
    txt(s, '还有 100+ 品牌挤不下这页 —— 85% 的客户做完第一单，会带着第二单回来。', 0.7, 6.35, 11.9, 0.45, { fontSize: 12, color: C.muted, align: 'center' });
    num(s, 9);
  }

  // ============ 10 尾页 ============
  {
    const s = slide();
    // 大爆炸底纹
    star(s, 4.05, 0.9, 5.3, C.pink, 5);
    shape(s, ST.ellipse, 5.15, 2.0, 3.1, 3.1, C.paper, { line: { color: C.ink, width: 2.5 } });
    tri(s, 0.75, 0.95, 0.55, C.pink, 24);
    ring(s, 11.7, 0.75, 0.55, C.pink);
    banana(s, 1.0, 5.7, 0.85, C.blue, 40);
    dotGrid(s, 10.6, 6.0, 4, 2, C.pink);
    plus(s, 1.55, 3.6, 0.36);
    plus(s, 12.3, 4.0, 0.34, C.pink);
    zig(s, 4.8, 0.42, 1.9, 4);
    txt(s, "LET'S MAKE SOME NOISE", 0.75, 1.15, 11.8, 0.4, { fontSize: 12, bold: true, color: C.ink, charSpacing: 5, align: 'center' });
    hl(s, 5.0, 3.65, 3.3, 0.85, C.yellow);
    s.addText([
      { text: '来呀，', options: { breakLine: true } },
      { text: '一起搞事情！', options: {} },
    ], { x: 1.6, y: 1.95, w: 10.1, h: 2.6, fontSize: 44, bold: true, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', margin: 0, lineSpacingMultiple: 1.15 });
    txt(s, '不管你是初创品牌还是老牌大厂，只要你敢玩，我们就敢接。', 0.75, 4.6, 11.8, 0.4, { fontSize: 14, color: C.muted, align: 'center' });
    s.addShape(ST.line, { x: 2.4, y: 5.35, w: 8.5, h: 0, line: { color: C.ink, width: 2 } });
    [['商务合作', 'hello@bangdesign.example'], ['电话', '0571-8888-BANG'], ['工作室', '杭州转塘 · 糖仓库艺术区 3 号楼']].forEach(([k, v], i) => {
      txt(s, k, 2.0 + i * 3.4, 5.6, 3.4, 0.3, { fontSize: 10, color: C.muted, align: 'center', charSpacing: 1 });
      txt(s, v, 2.0 + i * 3.4, 5.95, 3.4, 0.4, { fontSize: 12.5, bold: true, align: 'center' });
    });
    txt(s, '砰！设计 BANG! DESIGN · 让品牌大声一点', 0.75, 6.7, 11.8, 0.45, { fontSize: 15, bold: true, color: C.pink, align: 'center', charSpacing: 2 });
    num(s, 10);
  }

  return pptx;
}
