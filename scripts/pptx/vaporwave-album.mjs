// 午夜飞行电台《棕榈树购物中心》· 蒸汽波风专辑企划 PPTX（10 页）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: '241535', bgDeep: '1B1030', ink: 'FDF3FF', muted: 'B9A0D4',
  pink: 'FF71CE', purple: 'B967FF', cyan: '01CDFE', green: '05FFA1', gold: 'FFD319',
  line: '5A3A7A', paper: '2E1B4A', cream: 'FDF6EC', coffee: '3A2354',
  sky1: '6B2D8F', sky2: 'C14AA4', dark: '160A26',
};
const FONT = 'Microsoft YaHei';

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9 → 13.333 x 7.5 in
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '蒸汽波音乐企划';
  pptx.title = '午夜飞行电台 · 《棕榈树购物中心》专辑企划';
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: FONT, bodyFontFace: FONT, lang: 'zh-CN' };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.bg };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: FONT,
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const card = (s, x, y, w, h, fill = C.paper, lineColor = C.line) =>
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, rectRadius: 0.1,
      fill: { color: fill }, line: { color: lineColor, width: 1 },
    });
  const rect = (s, x, y, w, h, color, opt = {}) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color }, line: { type: 'none' }, ...opt });
  const hline = (s, x, y, w, color = C.line, weight = 1) =>
    s.addShape(pptx.ShapeType.line, { x, y, w, h: 0, line: { color, width: weight } });
  const eyebrow = (s, label) => txt(s, label, 0.75, 0.42, 11, 0.3, { fontSize: 11, color: C.cyan, charSpacing: 3, bold: true });
  const head = (s, label, title, opt = {}) => { eyebrow(s, label); txt(s, title, 0.75, 0.78, 11.9, opt.h || 0.85, { fontSize: opt.size || 28, bold: true, valign: 'top' }); };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 11.85, 7.05, 1.15, 0.25, { fontSize: 9, color: C.muted, align: 'right' });

  // 条纹落日：金粉椭圆 + 背景色条纹切割下半部
  const stripedSun = (s, cx, cy, d) => {
    s.addShape(pptx.ShapeType.ellipse, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: 'FF9A5C' }, line: { type: 'none' } });
    const bands = [[0.02, 0.03], [0.1, 0.05], [0.2, 0.07], [0.32, 0.09], [0.46, 0.11], [0.62, 0.13], [0.8, 0.16]];
    bands.forEach(([off, th]) => {
      rect(s, cx - d / 2, cy + off * d / 2 + d * 0.02, d, th * d, C.sky2);
    });
  };
  // 网格地面：水平渐密线 + 汇聚斜线
  const gridFloor = (s, horizonY) => {
    const left = -1, right = 14.33, vpX = 6.667;
    const rows = [0, 0.35, 0.85, 1.5, 2.3, 3.25];
    rows.forEach((dy, i) => {
      hline(s, left, horizonY + dy, right - left, i === 0 ? C.pink : '9A4F9E', i === 0 ? 1.6 : 1);
    });
    for (let i = -6; i <= 6; i++) {
      const footX = vpX + i * 2.3;
      const topX = vpX + i * 0.55;
      s.addShape(pptx.ShapeType.line, {
        x: Math.min(topX, footX), y: horizonY, w: Math.abs(footX - topX), h: 3.25,
        flipH: footX < topX, line: { color: '8A4A92', width: 0.75 },
      });
    }
  };
  // 粉紫天空底色（封面/尾页）
  const skyBg = (s) => {
    rect(s, 0, 0, 13.333, 1.9, '31164F');
    rect(s, 0, 1.9, 13.333, 1.7, C.sky1);
    rect(s, 0, 3.6, 13.333, 1.35, C.sky2);
    rect(s, 0, 4.95, 13.333, 2.55, C.bgDeep);
  };
  // 棕榈剪影（简化）
  const palm = (s, x, y, scale = 1) => {
    s.addShape(pptx.ShapeType.ellipse, { x: x - 0.09 * scale, y: y + 0.5 * scale, w: 0.18 * scale, h: 2.1 * scale, fill: { color: C.dark }, line: { type: 'none' }, rotate: 6 });
    [[-38, 0.62], [-14, 0.3], [8, 0.26], [30, 0.55]].forEach(([rot, w]) => {
      s.addShape(pptx.ShapeType.ellipse, {
        x: x - w * scale * 0.62, y: y - 0.05 * scale + Math.abs(rot) * 0.004 * scale,
        w: w * scale * 1.35, h: 0.3 * scale, fill: { color: C.dark }, line: { type: 'none' }, rotate: rot,
      });
    });
  };

  // ============ 1 封面 ============
  {
    const s = slide();
    skyBg(s);
    stripedSun(s, 6.667, 4.35, 3.4);
    gridFloor(s, 4.95);
    palm(s, 1.15, 2.6, 1.1);
    palm(s, 12.1, 2.9, 0.85);
    // REC + 时间戳
    s.addShape(pptx.ShapeType.ellipse, { x: 0.5, y: 0.42, w: 0.18, h: 0.18, fill: { color: 'FF3B6F' }, line: { type: 'none' } });
    txt(s, 'REC', 0.78, 0.32, 0.9, 0.35, { fontSize: 13, color: C.ink, charSpacing: 3, fontFace: 'Courier New', bold: true });
    txt(s, 'PM 5:23  1989.12.03', 9.8, 0.32, 3.0, 0.35, { fontSize: 12, color: C.ink, align: 'right', fontFace: 'Courier New' });
    txt(s, '午夜飞行电台  ·  MIDNIGHT FLIGHT RADIO', 0.75, 1.05, 11.8, 0.4, { fontSize: 14, color: C.ink, charSpacing: 4, align: 'center', bold: true });
    s.addText([
      { text: '棕榈树购物中心', options: { color: C.ink, breakLine: true } },
      { text: 'P A L M   M A L L', options: { color: C.gold, fontFace: 'Courier New', fontSize: 30 } },
    ], { x: 0.75, y: 1.75, w: 11.8, h: 2.1, fontSize: 54, bold: true, fontFace: FONT, align: 'center', valign: 'mid', margin: 0, charSpacing: 6 });
    txt(s, '一张蒸汽波概念专辑 · 发布企划案 · 第一版', 0.75, 3.95, 11.8, 0.4, { fontSize: 15, color: 'FFE3F4', align: 'center', charSpacing: 2 });
    hline(s, 3.5, 5.7, 6.3, 'D88AC0', 1);
    [['出品厂牌', '午夜飞行电台'], ['企划周期', '2026.12 — 2027.06'], ['载体', 'CD · 磁带 · 黑胶']].forEach(([k, v], i) => {
      txt(s, k, 2.4 + i * 3.4, 5.85, 3, 0.3, { fontSize: 10.5, color: 'D8A8D4', align: 'center' });
      txt(s, v, 2.4 + i * 3.4, 6.18, 3, 0.42, { fontSize: 15, bold: true, align: 'center', color: C.ink });
    });
    txt(s, '夢・音楽・永遠', 0.35, 2.2, 0.35, 3.4, { fontSize: 12, color: 'E8B8E0', charSpacing: 6, valign: 'top' });
    num(s, 1);
  }

  // ============ 2 目录 · Win95 窗口 ============
  {
    const s = slide();
    head(s, 'MENU / 目 録', '本次企划的内容');
    const wx = 1.5, wy = 1.7, ww = 10.3, wh = 5.15;
    // 窗口体
    s.addShape(pptx.ShapeType.rect, { x: wx + 0.1, y: wy + 0.12, w: ww, h: wh, fill: { color: '120722' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: wx, y: wy, w: ww, h: wh, fill: { color: 'F2E9F5' }, line: { color: 'FFFFFF', width: 1.5 } });
    // 标题栏（粉紫渐变用两段近似）
    rect(s, wx + 0.06, wy + 0.06, ww - 0.12, 0.42, C.purple);
    rect(s, wx + ww * 0.55, wy + 0.06, ww * 0.45 - 0.12, 0.42, C.pink);
    txt(s, 'C:\\PALM_MALL\\菜单.EXE', wx + 0.25, wy + 0.08, 5.5, 0.38, { fontSize: 11, color: 'FFFFFF', bold: true, fontFace: 'Courier New' });
    txt(s, '_  □  ×', wx + ww - 1.8, wy + 0.08, 1.6, 0.38, { fontSize: 11, color: 'FFFFFF', align: 'right', fontFace: 'Courier New' });
    txt(s, '文件(F)    编辑(E)    查看(V)    帮助(H)', wx + 0.25, wy + 0.52, 6, 0.3, { fontSize: 9.5, color: '6A5488', fontFace: 'Courier New' });
    hline(s, wx + 0.1, wy + 0.86, ww - 0.2, 'CBB8DD', 1);
    const items = [
      ['01', '专辑概念', '一座贩卖黄昏的购物中心', '概念'],
      ['02', '曲目列表', '十首歌的磁带两面', '曲名'],
      ['03', '视觉体系', '色板、字体与图形规范', '視覚'],
      ['04', '主打歌企划', '《霓虹喷泉》MV 分镜', '映像'],
      ['05', '发布计划', '预售、首发与巡演', '発売'],
      ['06', '周边企划', '磁带、黑胶与怀旧小物', '商品'],
      ['07', '传播策略', '线上平台与线下快闪', '拡散'],
      ['08', '联系与尾声', '在永恒的五点钟等你', '終わり'],
    ];
    items.forEach(([n, t, d, jp], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = wx + 0.35 + col * 4.95, y = wy + 1.05 + row * 0.92;
      s.addShape(pptx.ShapeType.rect, { x, y, w: 4.7, h: 0.78, fill: { color: 'FDFBFF' }, line: { color: 'D9C8E8', width: 1 } });
      txt(s, n, x + 0.15, y + 0.14, 0.65, 0.5, { fontSize: 20, color: C.purple, bold: true, fontFace: 'Courier New' });
      txt(s, t, x + 0.85, y + 0.08, 3.2, 0.34, { fontSize: 13.5, bold: true, color: C.coffee });
      txt(s, d, x + 0.85, y + 0.44, 3.2, 0.28, { fontSize: 9, color: '8B74A8' });
      txt(s, jp, x + 4.18, y + 0.08, 0.4, 0.62, { fontSize: 10, color: 'E84A9A', align: 'center', valign: 'top' });
    });
    hline(s, wx + 0.1, wy + wh - 0.42, ww - 0.2, 'CBB8DD', 1);
    txt(s, '就绪  |  8 个对象  |  内存 64K', wx + 0.25, wy + wh - 0.38, 6, 0.3, { fontSize: 9, color: '6A5488', fontFace: 'Courier New' });
    num(s, 2);
  }

  // ============ 3 专辑概念 ============
  {
    const s = slide();
    head(s, 'CONCEPT / 概 念', '一个永不打烊的购物中心，贩卖 1989 年的黄昏', { size: 26 });
    // 左侧概念长文
    rect(s, 0.75, 1.95, 0.09, 1.95, C.pink);
    txt(s, '在每个人的记忆里，都有一座永远五点钟的购物中心：喷泉还在循环水流，自动扶梯缓缓上行，食品广场飘着冰淇淋的甜味，而广播里放的，正是这张专辑。',
      1.05, 1.95, 6.1, 1.5, { fontSize: 14.5, color: C.ink, valign: 'top', lineSpacingMultiple: 1.5 });
    txt(s, '《棕榈树购物中心 PALM MALL》是一场有意识的「记忆伪造」——为从未经历过 1989 年的一代人，造一个他们从未去过、却无比怀念的下午。我们把千禧年前后的电梯音乐、城市流行与商场环境音切碎、降速、裹上磁带的嘶嘶底噪，再用现代电子低频重新缝合。',
      1.05, 3.6, 6.1, 1.55, { fontSize: 11.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.5 });
    txt(s, '它不是怀旧，而是对「怀旧」这件事本身的模拟：一种属于模拟信号时代的、缓慢而温柔的失重感。',
      1.05, 5.3, 6.1, 1.0, { fontSize: 11.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.5 });
    // 右侧三张关键词卡
    const kws = [
      ['时间设定', '下午 5:23 · 永恒 · 太阳永远悬在地平线上，永远不落下。', '黄昏'],
      ['空间设定', '三层中庭 · 霓虹喷泉 · 棕榈盆栽 · 已经关店的电器橱窗。', '空間'],
      ['声音设计', '降速采样 + 磁带底噪 + 远远的商场广播 + 喷泉环境声。', '音色'],
    ];
    kws.forEach(([t, d, jp], i) => {
      const y = 1.95 + i * 1.62;
      card(s, 7.5, y, 5.05, 1.42, '321E52');
      txt(s, t, 7.8, y + 0.12, 3.6, 0.38, { fontSize: 15, bold: true, color: C.pink });
      txt(s, d, 7.8, y + 0.55, 4.1, 0.75, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.3 });
      txt(s, jp, 12.05, y + 0.12, 0.4, 1.15, { fontSize: 10, color: 'D88AC0', valign: 'top', align: 'center' });
    });
    // 石膏几何装饰
    s.addShape(pptx.ShapeType.hexagon, { x: 6.3, y: 6.35, w: 0.55, h: 0.6, fill: { color: 'CFC3E8' }, line: { type: 'none' }, rotate: 12 });
    s.addShape(pptx.ShapeType.ellipse, { x: 5.6, y: 6.6, w: 0.32, h: 0.32, fill: { color: '8F7CC0' }, line: { type: 'none' } });
    txt(s, '音楽は記憶の容器', 12.75, 2.0, 0.35, 4.2, { fontSize: 11, color: '9A6FB8', charSpacing: 5, valign: 'top' });
    num(s, 3);
  }

  // ============ 4 曲目列表 ============
  {
    const s = slide();
    head(s, 'TRACKLIST / 曲 目', '磁带两面，十段黄昏');
    const sideA = [
      ['A1', '自动扶梯上行时', 'Escalator Ascending', "4'12\""],
      ['A2', '食品广场圆舞曲', 'Food Court Waltz', "3'48\""],
      ['A3', '霓虹喷泉（主打）', 'Neon Fountain ★', "5'02\""],
      ['A4', '试衣间的镜子', 'Fitting Room Mirror', "4'37\""],
      ['A5', '打烊广播', 'Closing Announcement', "2'56\""],
    ];
    const sideB = [
      ['B1', '停车场星空', 'Parking Lot Stars', "5'44\""],
      ['B2', '收银台的告别', 'Checkout Farewell', "4'21\""],
      ['B3', '故障的霓虹灯', 'Flickering Neon', "3'59\""],
      ['B4', '空调机房摇篮曲', 'AC Room Lullaby', "4'05\""],
      ['B5', '永夜中庭（终曲）', 'Eternal Atrium', "7'07\""],
    ];
    const drawSide = (tracks, x, side, sub, jp, accent) => {
      card(s, x, 1.85, 5.7, 4.35, '321E52', accent);
      txt(s, `${side}  ${sub}`, x + 0.3, 2.0, 3.6, 0.4, { fontSize: 15, bold: true, color: C.gold });
      txt(s, jp, x + 3.9, 2.02, 1.5, 0.36, { fontSize: 11, color: C.muted, align: 'right' });
      hline(s, x + 0.3, 2.52, 5.1, accent, 1);
      tracks.forEach(([n, cn, en, dur], i) => {
        const y = 2.68 + i * 0.68;
        txt(s, n, x + 0.3, y, 0.55, 0.35, { fontSize: 12, color: accent === C.pink ? C.purple : C.cyan, fontFace: 'Courier New', bold: true });
        txt(s, cn, x + 0.9, y, 2.4, 0.35, { fontSize: 12.5, bold: true });
        txt(s, en, x + 3.15, y + 0.03, 1.75, 0.3, { fontSize: 8.5, color: C.muted, fontFace: 'Courier New' });
        txt(s, dur, x + 4.85, y, 0.6, 0.35, { fontSize: 11, color: C.gold, align: 'right', fontFace: 'Courier New' });
      });
    };
    drawSide(sideA, 0.75, 'SIDE A', '日落方向', '午後の散歩', C.pink);
    drawSide(sideB, 6.85, 'SIDE B', '深夜方向', '深夜の夢', C.cyan);
    txt(s, "全长 45 分 59 秒 · 按磁带 A/B 面结构设计 · 两面结尾均含隐藏环境音轨", 0.75, 6.55, 11.8, 0.35, { fontSize: 11.5, color: C.muted, align: 'center' });
    num(s, 4);
  }

  // ============ 5 视觉体系 ============
  {
    const s = slide();
    head(s, 'VISUAL / 視 覚', '专辑视觉语言规范');
    // 色板
    card(s, 0.75, 1.8, 6.3, 2.3);
    txt(s, '色板', 1.05, 1.95, 3, 0.35, { fontSize: 14, bold: true });
    const sws = [
      [C.pink, '#FF71CE', '日落粉'], [C.purple, '#B967FF', '幻紫'], [C.cyan, '#01CDFE', '喷泉蓝'],
      [C.green, '#05FFA1', '霓虹绿'], [C.gold, '#FFD319', '夕阳金'], ['241535', '#241535', '暮空紫'],
    ];
    sws.forEach(([c, hex, name], i) => {
      const x = 1.05 + (i % 3) * 1.95, y = 2.4 + Math.floor(i / 3) * 0.85;
      rect(s, x, y, 1.55, 0.4, c);
      txt(s, `${hex} ${name}`, x, y + 0.42, 1.75, 0.26, { fontSize: 8.5, color: C.muted, fontFace: 'Courier New' });
    });
    // 字体
    card(s, 0.75, 4.3, 6.3, 2.3);
    txt(s, '字体', 1.05, 4.45, 3, 0.35, { fontSize: 14, bold: true });
    [['标题（中文）', '宋黑之间，柔而重', 15, C.ink], ['标题（西文）', 'PALM MALL', 15, C.gold], ['数据 / 时间戳', 'PM 5:23  1989.12.03', 12, C.cyan]].forEach(([label, demo, size, color], i) => {
      const y = 4.95 + i * 0.52;
      txt(s, label, 1.05, y, 1.9, 0.35, { fontSize: 9.5, color: C.muted });
      txt(s, demo, 3.0, y, 3.9, 0.38, { fontSize: size, color, bold: true, fontFace: i === 2 ? 'Courier New' : FONT });
    });
    // 图形元素
    card(s, 7.3, 1.8, 5.25, 2.3);
    txt(s, '图形元素', 7.6, 1.95, 3, 0.35, { fontSize: 14, bold: true });
    // 小落日
    s.addShape(pptx.ShapeType.ellipse, { x: 7.85, y: 2.5, w: 0.95, h: 0.95, fill: { color: 'FF9A5C' }, line: { type: 'none' } });
    rect(s, 7.85, 3.05, 0.95, 0.06, C.paper); rect(s, 7.85, 3.2, 0.95, 0.09, C.paper); rect(s, 7.85, 3.36, 0.95, 0.12, C.paper);
    txt(s, '条纹落日', 7.7, 3.55, 1.25, 0.28, { fontSize: 9, color: C.muted, align: 'center' });
    // 小网格
    for (let i = 0; i < 4; i++) hline(s, 9.35, 2.75 + i * 0.22, 1.0, '9A4F9E', 0.75);
    for (let i = 0; i < 5; i++) s.addShape(pptx.ShapeType.line, { x: 9.35 + i * 0.25, y: 2.55, w: 0, h: 1.05, line: { color: '8A4A92', width: 0.75 } });
    txt(s, '网格地面', 9.22, 3.55, 1.25, 0.28, { fontSize: 9, color: C.muted, align: 'center' });
    // 小棕榈
    s.addShape(pptx.ShapeType.ellipse, { x: 11.0, y: 2.85, w: 0.09, h: 0.75, fill: { color: C.dark }, line: { type: 'none' }, rotate: 5 });
    s.addShape(pptx.ShapeType.ellipse, { x: 10.82, y: 2.52, w: 0.45, h: 0.14, fill: { color: C.dark }, line: { type: 'none' }, rotate: -18 });
    s.addShape(pptx.ShapeType.ellipse, { x: 11.02, y: 2.52, w: 0.45, h: 0.14, fill: { color: C.dark }, line: { type: 'none' }, rotate: 18 });
    txt(s, '棕榈剪影', 10.62, 3.55, 1.25, 0.28, { fontSize: 9, color: C.muted, align: 'center' });
    // 小石膏
    s.addShape(pptx.ShapeType.hexagon, { x: 12.0, y: 2.55, w: 0.5, h: 0.95, fill: { color: 'CFC3E8' }, line: { type: 'none' } });
    txt(s, '石膏几何', 11.7, 3.55, 1.1, 0.28, { fontSize: 9, color: C.muted, align: 'center' });
    // 使用规范
    card(s, 7.3, 4.3, 5.25, 2.3);
    txt(s, '使用规范', 7.6, 4.45, 3, 0.35, { fontSize: 14, bold: true });
    ['落日条纹不可与网格地面分离使用', '粉紫为底、蓝绿点缀，绿色仅用于行动号召', '时间日期一律 VHS 等宽字体加 PM 前缀', '假名装饰竖排两侧，不参与正文排版'].forEach((t, i) => {
      txt(s, `◆ ${t}`, 7.6, 4.92 + i * 0.42, 4.7, 0.36, { fontSize: 9.5, color: C.muted });
    });
    num(s, 5);
  }

  // ============ 6 主打歌企划 ============
  {
    const s = slide();
    head(s, 'MUSIC VIDEO / 映 像', '《霓虹喷泉》MV：一场五分钟的无重力黄昏');
    const scenes = [
      ['SC.01', '开场 · 喷泉苏醒', '镜头贴着水面推进，喷泉池底的霓虹灯一盏盏亮起，水柱第一次升起，时间戳打出 PM 5:23。', '00:00 — 00:47', 'FF9A5C'],
      ['SC.02', '主歌 · 无人中庭', '一镜到底穿过空无一人的中庭，自动扶梯在运行，盆栽棕榈的剪影投在网格地面上。', '00:47 — 02:10', 'B967FF'],
      ['SC.03', '副歌 · 水静止了', '副歌第一拍，所有水柱悬停在半空，水珠折射出镀铬色，镜头绕喷泉一周，时间感彻底失重。', '02:10 — 03:28', '01CDFE'],
      ['SC.04', '结尾 · 太阳没落下', '镜头退出商场天窗，落日还在原地，霓虹灯全部熄灭又亮起一次，画面定格成专辑封面。', '03:28 — 05:02', 'FF71CE'],
    ];
    scenes.forEach(([sc, t, d, dur, accent], i) => {
      const x = 0.75 + i * 3.05;
      card(s, x, 1.95, 2.8, 4.35);
      txt(s, sc, x + 0.22, 2.12, 1.2, 0.3, { fontSize: 10, color: C.cyan, fontFace: 'Courier New', bold: true });
      // 场景小插图
      rect(s, x + 0.22, 2.5, 2.36, 1.35, i % 2 === 0 ? '6B2D8F' : '31164F');
      s.addShape(pptx.ShapeType.ellipse, { x: x + 1.05, y: 2.72, w: 0.7, h: 0.7, fill: { color: accent }, line: { type: 'none' } });
      rect(s, x + 0.22, 3.5, 2.36, 0.35, C.paper);
      txt(s, t, x + 0.22, 4.0, 2.4, 0.4, { fontSize: 13, bold: true, color: C.pink });
      txt(s, d, x + 0.22, 4.45, 2.38, 1.3, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.35 });
      txt(s, dur, x + 0.22, 5.85, 2.2, 0.3, { fontSize: 9.5, color: C.gold, fontFace: 'Courier New' });
    });
    txt(s, '全片无人物出镜 · 一次拍摄 + 三组后期 VHS 颗粒 · 定格帧即封面', 0.75, 6.55, 11.8, 0.35, { fontSize: 11.5, color: C.muted, align: 'center' });
    num(s, 6);
  }

  // ============ 7 发布计划 ============
  {
    const s = slide();
    head(s, 'RELEASE / 発 売', '五个月，把黄昏铺开');
    // 贯穿线
    rect(s, 0.9, 2.35, 11.5, 0.05, C.pink);
    rect(s, 7.15, 2.35, 5.25, 0.05, C.cyan);
    const nodes = [
      ['2027.01.09  PM 5:23', '主打单曲上线', '《霓虹喷泉》+ MV 全网首发，封面视觉同步公开。', 'SINGLE', C.pink],
      ['2027.02.14  PM 5:23', '实体预售开启', '磁带 / CD / 黑胶三载体预售，磁带含独占隐藏曲目。', 'PRE-ORDER', C.purple],
      ['2027.03.20  PM 5:23', '专辑正式发行', '十曲完整版上线，同步发布「商场广播」整轨混音版。', 'ALBUM', C.cyan],
      ['2027.04—06  PM 5:23', '五城试听巡演', '上海 · 杭州 · 成都 · 广州 · 北京「中庭之夜」Listening Party。', 'TOUR', C.gold],
    ];
    nodes.forEach(([stamp, t, d, tag, accent], i) => {
      const x = 0.75 + i * 3.05;
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.35, y: 2.18, w: 0.36, h: 0.36, fill: { color: C.bg }, line: { color: accent, width: 2.5 } });
      card(s, x, 2.85, 2.8, 3.15);
      txt(s, stamp, x + 0.2, 3.02, 2.5, 0.42, { fontSize: 10, color: C.ink, fontFace: 'Courier New', fill: { color: '4A2A6A' }, align: 'center' });
      txt(s, t, x + 0.22, 3.6, 2.4, 0.42, { fontSize: 14.5, bold: true });
      txt(s, d, x + 0.22, 4.1, 2.4, 1.2, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.35 });
      txt(s, tag, x + 0.22, 5.5, 2.2, 0.3, { fontSize: 10, color: C.green, fontFace: 'Courier New', charSpacing: 2 });
    });
    txt(s, '発売スケジュール', 12.75, 2.0, 0.35, 3.6, { fontSize: 11, color: '9A6FB8', charSpacing: 5, valign: 'top' });
    num(s, 7);
  }

  // ============ 8 周边企划 ============
  {
    const s = slide();
    head(s, 'MERCH / 商 品', '把购物中心搬回家');
    const merch = [
      ['高保真磁带', '粉紫双壳 · 附手写歌词内页\n独占隐藏曲《退勤广播》', '¥ 98', '限量 800 盘', 'cassette'],
      ['夕阳色黑胶', '粉紫双拼溅胶 · 12 寸 45 转\n附网格地平线印刷封套', '¥ 268', '限量 500 张', 'vinyl'],
      ['「五点钟」T 恤', '米色水洗棉 · 背后条纹落日\n胸前刺绣 PM 5:23', '¥ 189', '常贩', 'tee'],
      ['霓虹贴纸包', '落日 / 棕榈 / 假名 / 网格\n镭射膜 · 12 枚入', '¥ 39', '随单赠送', 'sticker'],
    ];
    merch.forEach(([t, d, price, limit, icon], i) => {
      const x = 0.75 + i * 3.05;
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.08, y: 2.0, w: 2.8, h: 3.95, rectRadius: 0.08, fill: { color: '120722' }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.roundRect, { x, y: 1.9, w: 2.8, h: 3.95, rectRadius: 0.08, fill: { color: C.cream }, line: { color: 'E8DCC8', width: 1 } });
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.2, y: 2.08, w: 0.16, h: 0.16, fill: { color: C.bg }, line: { color: 'D9C8A8', width: 1 } });
      // 图标区
      const iy = 2.4;
      if (icon === 'cassette') {
        rect(s, x + 0.75, iy, 1.3, 0.85, C.pink);
        rect(s, x + 0.88, iy + 0.1, 1.04, 0.24, 'FFFFFF');
        s.addShape(pptx.ShapeType.ellipse, { x: x + 0.95, y: iy + 0.48, w: 0.24, h: 0.24, fill: { color: C.cream }, line: { color: C.coffee, width: 1 } });
        s.addShape(pptx.ShapeType.ellipse, { x: x + 1.6, y: iy + 0.48, w: 0.24, h: 0.24, fill: { color: C.cream }, line: { color: C.coffee, width: 1 } });
      } else if (icon === 'vinyl') {
        s.addShape(pptx.ShapeType.ellipse, { x: x + 0.95, y: iy - 0.05, w: 0.95, h: 0.95, fill: { color: '2A1345' }, line: { color: '4A2A6A', width: 1 } });
        s.addShape(pptx.ShapeType.ellipse, { x: x + 1.25, y: iy + 0.25, w: 0.35, h: 0.35, fill: { color: C.pink }, line: { type: 'none' } });
      } else if (icon === 'tee') {
        s.addShape(pptx.ShapeType.homePlate, { x: x + 0.95, y: iy - 0.02, w: 0.9, h: 0.95, fill: { color: 'EFE3F8' }, line: { color: 'C9B8DD', width: 1 }, rotate: 90 });
        s.addShape(pptx.ShapeType.ellipse, { x: x + 1.24, y: iy + 0.28, w: 0.32, h: 0.32, fill: { color: C.gold }, line: { type: 'none' } });
      } else {
        rect(s, x + 1.1, iy, 0.7, 0.7, C.cyan);
        txt(s, '夢', x + 1.1, iy, 0.7, 0.7, { fontSize: 16, color: 'FFFFFF', align: 'center', bold: true });
      }
      txt(s, t, x + 0.2, 3.5, 2.4, 0.4, { fontSize: 13.5, bold: true, color: C.coffee, align: 'center' });
      txt(s, d, x + 0.2, 3.95, 2.4, 0.85, { fontSize: 9, color: '8B74A8', align: 'center', valign: 'top', lineSpacingMultiple: 1.35 });
      txt(s, price, x + 0.2, 4.9, 2.4, 0.5, { fontSize: 22, bold: true, color: 'E84A9A', align: 'center', fontFace: 'Courier New' });
      txt(s, limit, x + 0.2, 5.4, 2.4, 0.3, { fontSize: 9, color: '8B74A8', align: 'center' });
    });
    txt(s, '全部周边沿用专辑视觉规范 · 磁带与黑胶的溅胶配色即专辑主色板', 0.75, 6.35, 11.8, 0.35, { fontSize: 11.5, color: C.muted, align: 'center' });
    num(s, 8);
  }

  // ============ 9 传播策略 ============
  {
    const s = slide();
    head(s, 'PROMOTION / 拡 散', '让「黄昏」出现在三条动线上');
    const cards = [
      ['ONLINE 01', '网易云音乐', ['上线「晚间五点半」主题歌单企划，联动 6 位氛围音乐博主', '评论区置顶「你记忆里的商场广播」征集，剪辑成 B5 曲尾环境音', '专辑页定制落日渐变色皮肤'], '目标 · 首周评论 8,000+'],
      ['ONLINE 02', '小红书 / 抖音', ['发起「PM 5:23」打卡挑战：五点半拍一张天空，配乐用主打歌', '发布 Win95 风格专辑预告海报模板，开放二创', '15 秒 MV 切片 × 蒸汽波视觉话题页'], '目标 · 话题播放 3,000 万+'],
      ['OFFLINE 03', '线下快闪 · 中庭之夜', ['五城老商场中庭搭建霓虹喷泉装置，整点循环播放专辑', '入场发放「购物小票」歌单，集齐五城小票换限定徽章', '与复古游戏厅、旧书店联名夜间票根'], '目标 · 单城到场 1,500 人'],
    ];
    cards.forEach(([tag, t, items, kpi], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.85, 3.8, 4.0);
      rect(s, x + 0.1, 1.94, 3.6, 0.06, [C.pink, C.purple, C.cyan][i]);
      txt(s, tag, x + 0.28, 2.08, 2.5, 0.3, { fontSize: 9.5, color: C.cyan, fontFace: 'Courier New', charSpacing: 2 });
      txt(s, t, x + 0.28, 2.42, 3.3, 0.45, { fontSize: 16, bold: true, color: C.pink });
      items.forEach((li, j) => {
        txt(s, `▸ ${li}`, x + 0.28, 3.0 + j * 0.68, 3.3, 0.64, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.25 });
      });
      txt(s, kpi, x + 0.28, 5.35, 3.3, 0.35, { fontSize: 10.5, color: C.gold, fontFace: 'Courier New' });
    });
    rect(s, 0.75, 6.15, 0.09, 0.6, C.pink);
    card(s, 0.75, 6.12, 11.8, 0.66, '3A2058');
    txt(s, '→ 核心动作只有一个：占领黄昏时分的五点半，让听专辑成为一种下班仪式。', 1.05, 6.2, 11.3, 0.5, { fontSize: 13.5, color: C.pink, bold: true });
    num(s, 9);
  }

  // ============ 10 尾页 ============
  {
    const s = slide();
    skyBg(s);
    stripedSun(s, 6.667, 4.55, 2.5);
    gridFloor(s, 4.95);
    palm(s, 1.0, 3.0, 0.95);
    palm(s, 12.3, 3.3, 0.7);
    txt(s, 'SEE YOU IN THE DUSK', 0.75, 1.0, 11.8, 0.35, { fontSize: 12, color: C.cyan, charSpacing: 6, align: 'center', fontFace: 'Courier New' });
    txt(s, '在永恒的五点钟，等你', 0.75, 1.55, 11.8, 1.0, { fontSize: 44, bold: true, align: 'center', charSpacing: 5 });
    txt(s, '《棕榈树购物中心 PALM MALL》· 2027 年春季发行', 0.75, 2.7, 11.8, 0.42, { fontSize: 15, color: 'FFE3F4', align: 'center', charSpacing: 2 });
    hline(s, 3.5, 5.55, 6.3, 'D88AC0', 1);
    [['厂牌邮箱', 'hello@mfradio.example'], ['商务合作', 'biz@mfradio.example'], ['厂牌主页', 'mfradio.example']].forEach(([k, v], i) => {
      txt(s, k, 2.2 + i * 3.4, 5.7, 3, 0.3, { fontSize: 10.5, color: 'D8A8D4', align: 'center' });
      txt(s, v, 2.2 + i * 3.4, 6.02, 3, 0.4, { fontSize: 13, bold: true, align: 'center', fontFace: 'Courier New' });
    });
    txt(s, '午夜飞行电台 · MIDNIGHT FLIGHT RADIO · EST. 1989（其实没有）', 0.75, 6.65, 11.8, 0.35, { fontSize: 11.5, color: C.gold, align: 'center', fontFace: 'Courier New' });
    txt(s, '夢で会いましょう', 12.6, 1.9, 0.35, 3.2, { fontSize: 11, color: 'E8B8E0', charSpacing: 5, valign: 'top' });
    num(s, 10);
  }

  return pptx;
}
