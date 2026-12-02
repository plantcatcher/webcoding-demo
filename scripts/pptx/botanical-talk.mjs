// 城市里的植物猎手 · 植物图鉴科普讲座 PPTX（10 页，十九世纪图鉴/标本风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'F4EAD5', card: 'F8F1DE', ink: '2E2A20', body: '463F31', soft: '5A5142',
  green: '4A6741', greenDk: '2D4A33', brown: '6B4F35', rust: '8A5A33',
  line: '8C7449', lineSoft: 'C4B28C', gold: 'D9B232',
};
const NUMS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖', '拾'];

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '植物科普讲座';
  pptx.title = '城市里的植物猎手 · 身边的五十种野草';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN',
  };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.paper };
    // 图版双线框
    s.addShape(pptx.ShapeType.rect, { x: 0.35, y: 0.32, w: 12.63, h: 6.86, fill: { type: 'none' }, line: { color: C.line, width: 1 } });
    s.addShape(pptx.ShapeType.rect, { x: 0.45, y: 0.42, w: 12.43, h: 6.66, fill: { type: 'none' }, line: { color: C.lineSoft, width: 0.75 } });
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei',
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const hline = (s, x, y, w, color = C.line, width = 1) =>
    s.addShape(pptx.ShapeType.line, { x, y, w, h: 0, line: { color, width } });
  const card = (s, x, y, w, h, fill = C.card) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { color: C.line, width: 1 } });
  const plateNo = (s, roman) =>
    txt(s, `PLATE ${roman} · 图版${NUMS[['I','II','III','IV','V','VI','VII','VIII','IX','X'].indexOf(roman)]}`, 4.17, 0.13, 5, 0.28, { fontSize: 10, color: C.brown, charSpacing: 4, align: 'center', fontFace: 'Georgia' });
  const num = (s, n) =>
    txt(s, `第 ${NUMS[n - 1]} 页 · 共 拾 页`, 10.6, 7.08, 2.4, 0.28, { fontSize: 10, color: C.brown, align: 'right', fontFace: 'Microsoft YaHei' });
  const head = (s, label, title) => {
    txt(s, label, 1.5, 0.62, 10.3, 0.3, { fontSize: 11, color: C.green, charSpacing: 4, bold: true, align: 'center' });
    txt(s, title, 1.5, 0.95, 10.3, 0.75, { fontSize: 28, bold: true, align: 'center', color: C.greenDk });
    hline(s, 6.07, 1.78, 1.2, C.line, 1);
  };
  const leaf = (s, x, y, w, h, rotate = 0, color = C.green) =>
    s.addShape(pptx.ShapeType.teardrop, { x, y, w, h, rotate, fill: { color }, line: { color: C.greenDk, width: 0.75 } });

  // 1 封面
  {
    const s = slide();
    txt(s, '溪山自然博物馆 · 公众博物讲座 第廿七期', 1.5, 0.85, 10.3, 0.35, { fontSize: 13, color: C.brown, charSpacing: 4, align: 'center', bold: true });
    hline(s, 2.6, 1.55, 3.2, C.line); hline(s, 7.5, 1.55, 3.2, C.line);
    txt(s, 'PLATE I · 图版壹', 5.85, 1.4, 1.65, 0.3, { fontSize: 10, color: C.brown, charSpacing: 3, align: 'center', fontFace: 'Georgia' });
    txt(s, '城市里的植物猎手', 1.0, 1.95, 11.33, 1.15, { fontSize: 54, bold: true, align: 'center', color: C.greenDk, charSpacing: 6 });
    txt(s, '—— 身边的五十种野草 ——', 1.0, 3.25, 11.33, 0.45, { fontSize: 19, color: C.brown, align: 'center', charSpacing: 8 });
    txt(s, 'Herbarium Urbanum · Flora of the City, Vol. I', 1.0, 3.8, 11.33, 0.4, { fontSize: 14, color: C.brown, align: 'center', italic: true, fontFace: 'Georgia' });
    hline(s, 2.6, 4.7, 8.1, C.line); hline(s, 2.6, 4.77, 8.1, C.lineSoft, 0.75);
    [['主讲人', '植物学博士 林苔'], ['讲座地点', '博物馆西翼报告厅'], ['讲座日期', '五月廿三日']].forEach(([k, v], i) => {
      txt(s, k, 2.15 + i * 3.4, 5.0, 2.8, 0.3, { fontSize: 11, color: C.brown, align: 'center', charSpacing: 2 });
      txt(s, v, 2.15 + i * 3.4, 5.35, 2.8, 0.4, { fontSize: 15, bold: true, align: 'center', color: C.greenDk });
    });
    // 右下角标本签 + 蒲公英绒球
    card(s, 10.15, 5.35, 2.35, 1.35);
    txt(s, 'No. 0027', 10.3, 5.45, 2.0, 0.28, { fontSize: 10, bold: true, color: C.rust, fontFace: 'Georgia' });
    txt(s, 'Taraxacum officinale F. H. Wigg.', 10.3, 5.72, 2.1, 0.28, { fontSize: 9, italic: true, fontFace: 'Georgia' });
    txt(s, '城市路旁 · 林苔 采', 10.3, 6.2, 2.0, 0.26, { fontSize: 9, color: C.brown });
    hline(s, 10.3, 6.14, 2.0, C.lineSoft, 0.75);
    s.addShape(pptx.ShapeType.line, { x: 9.7, y: 4.6, w: 0.35, h: 1.15, line: { color: '55663F', width: 1.5 } });
    s.addShape(pptx.ShapeType.ellipse, { x: 9.55, y: 4.15, w: 0.5, h: 0.5, fill: { color: 'E6E2CF' }, line: { color: 'B3A780', width: 1 } });
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide(); plateNo(s, 'II'); head(s, 'INDEX · 总目', '内容总目');
    const items = [
      ['壹', '什么是植物猎手', '第 3 页', '城市缝隙里的绿'],
      ['贰', '识花入门：先读一片叶', '第 4 页', '五种基本叶形'],
      ['叁', '图鉴一 · 蒲公英', '第 5 页', 'Taraxacum officinale'],
      ['肆', '图鉴二 · 车前草', '第 6 页', 'Plantago asiatica'],
      ['伍', '图鉴三 · 酢浆草', '第 7 页', 'Oxalis corniculata'],
      ['陆', '观察记录法 · 四季日历', '第 8 – 9 页', '做一册自然笔记'],
    ];
    items.forEach(([n, t, p, note], i) => {
      const y = 2.1 + i * 0.72;
      txt(s, n, 2.1, y, 0.55, 0.45, { fontSize: 18, bold: true, color: C.rust });
      txt(s, t, 2.75, y, 4.3, 0.45, { fontSize: 16, bold: true, color: C.greenDk });
      // 点线
      s.addShape(pptx.ShapeType.line, { x: 7.1, y: y + 0.3, w: 2.3, h: 0, line: { color: C.brown, width: 1, dashType: 'sysDot' } });
      txt(s, p, 9.5, y, 1.2, 0.45, { fontSize: 13, color: C.ink });
      txt(s, note, 10.75, y + 0.03, 1.85, 0.4, { fontSize: 10, italic: i >= 2 && i <= 4, color: C.rust, fontFace: i >= 2 && i <= 4 ? 'Georgia' : 'Microsoft YaHei' });
    });
    txt(s, '「翻书之前，先去楼下看看。」', 9.4, 6.55, 3.1, 0.35, { fontSize: 13, color: C.rust, italic: true });
    num(s, 2);
  }

  // 3 什么是植物猎手
  {
    const s = slide(); plateNo(s, 'III'); head(s, '第壹章 · INTRODUCTION', '什么是「植物猎手」？');
    txt(s, '十八、十九世纪的博物学家，背着标本夹与黄铜放大镜，远渡重洋寻找新种——人们称他们为植物猎手。他们要攀上高山，穿越雨林，才能遇见一株从未被命名的花。', 0.95, 2.1, 6.1, 1.15, { fontSize: 13, color: C.body, valign: 'top', lineSpacingMultiple: 1.5 });
    txt(s, '而今天的城市里，每一条路沿、每一块砖缝、每一段废弃的铁轨，都藏着同样顽强的生命。它们不需要远征——你只需要弯下腰。', 0.95, 3.3, 6.1, 1.0, { fontSize: 13, color: C.body, valign: 'top', lineSpacingMultiple: 1.5 });
    s.addShape(pptx.ShapeType.rect, { x: 0.95, y: 4.5, w: 0.07, h: 1.5, fill: { color: C.green } });
    s.addShape(pptx.ShapeType.rect, { x: 1.02, y: 4.5, w: 6.03, h: 1.5, fill: { color: 'EFF3E2' } });
    txt(s, '❝ 所谓猎手，不过是比别人多看了一眼的人。', 1.3, 4.75, 5.6, 0.5, { fontSize: 15, bold: true, color: C.greenDk });
    txt(s, '—— 林苔 《城市草本手记》序', 1.3, 5.35, 5.6, 0.35, { fontSize: 11, color: C.brown, align: 'right' });
    // 右侧标本卡
    card(s, 7.5, 2.05, 4.9, 4.35);
    txt(s, '野草之力', 7.5, 2.25, 4.9, 0.4, { fontSize: 15, bold: true, align: 'center', color: C.greenDk, charSpacing: 4 });
    txt(s, 'Vires Herbarum', 7.5, 2.65, 4.9, 0.28, { fontSize: 10, align: 'center', color: C.brown, italic: true, fontFace: 'Georgia' });
    hline(s, 7.8, 3.05, 4.3, C.line);
    const weeds = [
      ['砖缝蒲公英', '根可穿透 30 厘米厚的压实土层'],
      ['墙头瓦松', '在滴水不存的瓦楞里度过整个夏天'],
      ['铁轨蓼草', '追随枕木与碎石，沿着铁路进城'],
      ['石阶卷柏', '干旱时蜷成枯草，遇雨一夜返青'],
    ];
    weeds.forEach(([t, d], i) => {
      const y = 3.2 + i * 0.68;
      leaf(s, 7.85, y + 0.06, 0.16, 0.26, 35);
      txt(s, t, 8.15, y, 1.5, 0.32, { fontSize: 12, bold: true, color: C.greenDk });
      txt(s, d, 9.5, y, 2.85, 0.45, { fontSize: 10, color: C.soft, valign: 'top' });
      if (i < 3) hline(s, 7.85, y + 0.55, 4.2, C.lineSoft, 0.5);
    });
    txt(s, '采集人按：它们没有一寸良田，却从不缺席任何一个春天。', 7.85, 5.95, 4.2, 0.35, { fontSize: 10.5, color: C.rust, italic: true });
    num(s, 3);
  }

  // 4 识花入门：叶形
  {
    const s = slide(); plateNo(s, 'IV'); head(s, '第贰章 · FOLIA', '识花入门：先读一片叶');
    const leaves = [
      ['披针形', 'Lanceolatum', '狭长如矛头，中部最宽。\n代表：柳叶、夹竹桃', 0],
      ['卵形', 'Ovatum', '基部宽圆，先端渐尖。\n代表：车前草、桑', 0],
      ['掌状裂', 'Palmatum', '裂片如手掌张开。\n代表：蓖麻、梧桐', 0],
      ['羽状复叶', 'Pinnatum', '小叶沿中轴成对排列。\n代表：槐、蕨', 0],
      ['锯齿缘', 'Serratum', '叶缘如细锯向前。\n代表：蒲公英、薄荷', 0],
    ];
    leaves.forEach(([name, latin, desc], i) => {
      const x = 0.95 + i * 2.42;
      card(s, x, 2.05, 2.2, 4.0);
      // 叶片示意：不同朝向/大小的泪滴形组合
      if (i === 0) leaf(s, x + 0.98, 2.35, 0.28, 1.3, 0);
      else if (i === 1) leaf(s, x + 0.85, 2.4, 0.55, 1.05, 0);
      else if (i === 2) {
        leaf(s, x + 0.95, 2.3, 0.3, 0.75, 0); leaf(s, x + 0.68, 2.5, 0.28, 0.68, -38); leaf(s, x + 1.22, 2.5, 0.28, 0.68, 38);
        leaf(s, x + 0.5, 2.85, 0.24, 0.55, -70); leaf(s, x + 1.45, 2.85, 0.24, 0.55, 70);
      } else if (i === 3) {
        s.addShape(pptx.ShapeType.line, { x: x + 1.1, y: 2.3, w: 0, h: 1.35, line: { color: C.greenDk, width: 1.5 } });
        for (let k = 0; k < 3; k++) {
          leaf(s, x + 0.72, 2.4 + k * 0.4, 0.34, 0.2, -120);
          leaf(s, x + 1.14, 2.4 + k * 0.4, 0.34, 0.2, 120);
        }
      } else leaf(s, x + 0.85, 2.35, 0.55, 1.15, 0, '5D7A50');
      hline(s, x + 0.25, 3.85, 1.7, C.lineSoft, 0.75);
      txt(s, name, x, 3.95, 2.2, 0.35, { fontSize: 14, bold: true, align: 'center', color: C.greenDk, charSpacing: 2 });
      txt(s, latin, x, 4.32, 2.2, 0.3, { fontSize: 10, italic: true, align: 'center', color: C.brown, fontFace: 'Georgia' });
      txt(s, desc, x + 0.15, 4.68, 1.9, 1.2, { fontSize: 9.5, color: C.soft, align: 'center', valign: 'top', lineSpacingMultiple: 1.35 });
    });
    txt(s, '叶形是植物递出的第一张名片——先问叶子，再问花。「记牢了！」', 1.5, 6.35, 10.3, 0.4, { fontSize: 14, bold: true, align: 'center', color: C.greenDk });
    num(s, 4);
  }

  // 物种页共用
  const species = (n, roman, cnTitle, latinName, family, labelRows, keys, note, figLabel, drawFig) => {
    const s = slide(); plateNo(s, roman);
    // 左侧图框
    card(s, 0.95, 0.85, 4.5, 5.55);
    txt(s, figLabel, 1.15, 1.0, 2, 0.3, { fontSize: 11, bold: true, color: C.rust, fontFace: 'Georgia' });
    drawFig(s);
    hline(s, 1.25, 5.5, 3.9, C.line);
    txt(s, `${latinName}\na. 植株    b. 花部    c. 果实`, 1.15, 5.6, 4.1, 0.7, { fontSize: 10, italic: false, align: 'center', fontFace: 'Georgia', color: C.ink, lineSpacingMultiple: 1.3, valign: 'top' });
    // 右侧信息
    txt(s, cnTitle, 5.95, 1.0, 6.4, 0.4, { fontSize: 15, bold: true, color: C.rust, charSpacing: 3 });
    txt(s, latinName, 5.95, 1.42, 6.4, 0.65, { fontSize: 30, italic: true, color: C.greenDk, fontFace: 'Georgia' });
    txt(s, family, 5.95, 2.12, 6.4, 0.32, { fontSize: 12, color: C.brown, charSpacing: 2 });
    hline(s, 5.95, 2.5, 4.2, C.line);
    // 标签表
    labelRows.forEach(([k, v], i) => {
      const y = 2.68 + i * 0.48;
      s.addShape(pptx.ShapeType.rect, { x: 5.95, y, w: 6.4, h: 0.48, fill: { color: i % 2 ? C.card : 'F1E7CF' }, line: { color: C.lineSoft, width: 0.5 } });
      txt(s, k, 6.1, y, 1.0, 0.48, { fontSize: 11, color: C.brown, charSpacing: 2 });
      txt(s, v, 7.25, y, 5.0, 0.48, { fontSize: 12, bold: true, color: C.ink });
    });
    // 识别要点
    txt(s, '识别要点  Notae diagnosticae', 5.95, 4.35, 6, 0.35, { fontSize: 13, bold: true, color: C.greenDk, charSpacing: 2 });
    keys.forEach((k, i) => {
      leaf(s, 6.05, 4.82 + i * 0.52, 0.14, 0.22, 35);
      txt(s, k, 6.35, 4.78 + i * 0.52, 6.0, 0.48, { fontSize: 11, color: C.body, valign: 'top' });
    });
    txt(s, note, 5.95, 6.35, 6.4, 0.35, { fontSize: 12, color: C.rust, italic: true });
    num(s, n);
    return s;
  };

  // 5 图鉴一：蒲公英
  {
    species(5, 'V', '图鉴一 · 蒲公英', 'Taraxacum officinale', '菊科 COMPOSITAE · 蒲公英属 Taraxacum',
      [['花期', '三月至九月，全年可再花'], ['生境', '路旁、草坪、荒地、砖缝'], ['株高', '10 – 25 厘米，莲座状基生叶']],
      ['叶缘倒向深锯齿形如狮齿，属名由此而来', '折断茎叶，立见白色乳汁渗出', '果序绒球状，瘦果各撑一柄冠毛小伞'],
      '一吹就散的不是花，是五十次远行。', 'Fig. 1',
      (s) => {
        const cx = 3.2, baseY = 5.2;
        // 基生叶 5 片（锯齿用细长菱形组合近似：以泪滴形旋转放射）
        [-58, -28, 0, 28, 58].forEach((deg, i) => {
          leaf(s, cx - 0.09 + Math.sin(deg * Math.PI / 180) * 0.45, baseY - 1.5 - (i === 2 ? 0.25 : 0), 0.22, 1.55, deg, '4E6A41');
        });
        // 花葶 + 黄花
        s.addShape(pptx.ShapeType.line, { x: cx - 0.5, y: baseY, w: -0.15, h: -2.6, line: { color: '55663F', width: 1.5 } });
        s.addShape(pptx.ShapeType.ellipse, { x: cx - 0.98, y: baseY - 2.95, w: 0.66, h: 0.66, fill: { color: C.gold }, line: { color: 'C4932A', width: 1.25 } });
        s.addShape(pptx.ShapeType.ellipse, { x: cx - 0.78, y: baseY - 2.75, w: 0.26, h: 0.26, fill: { color: 'C4932A' } });
        // 绒球
        s.addShape(pptx.ShapeType.line, { x: cx + 0.5, y: baseY, w: 0.2, h: -2.9, line: { color: '55663F', width: 1.5 } });
        s.addShape(pptx.ShapeType.ellipse, { x: cx + 0.33, y: baseY - 3.6, w: 0.78, h: 0.78, fill: { color: 'E6E2CF', transparency: 25 }, line: { color: 'B3A780', width: 1 } });
        s.addShape(pptx.ShapeType.ellipse, { x: cx + 0.62, y: baseY - 3.31, w: 0.2, h: 0.2, fill: { color: 'B3A780' } });
      });
  }

  // 6 图鉴二：车前草
  {
    species(6, 'VI', '图鉴二 · 车前草', 'Plantago asiatica', '车前科 PLANTAGINACEAE · 车前属 Plantago',
      [['花期', '五月至九月'], ['生境', '路旁、田埂、操场边，尤喜踩踏之处'], ['株高', '花葶高 15 – 45 厘米，叶全部基生']],
      ['卵形叶铺开如莲座，弧形叶脉清晰可见', '细长花葶从叶心抽出，顶端结圆柱花穗', '越是人踩车碾的硬地，越是贴地生根'],
      '《诗经》里的「芣苢」，就是它了。', 'Fig. 2',
      (s) => {
        const cx = 3.2, baseY = 5.2;
        // 莲座叶丛（宽卵形叶旋转放射）
        [-62, -26, 8, 38, 66].forEach((deg, i) => {
          leaf(s, cx - 0.3 + Math.sin(deg * Math.PI / 180) * 0.3, baseY - 1.7, 0.62, 1.7, deg, '5D7A50');
        });
        // 三支花葶 + 圆柱花穗
        [[-0.6, -2.7], [0.1, -3.1], [0.75, -2.4]].forEach(([dx, top]) => {
          s.addShape(pptx.ShapeType.line, { x: cx + dx, y: baseY, w: dx * 0.25, h: top, line: { color: '55663F', width: 1.5 } });
          s.addShape(pptx.ShapeType.roundRect, {
            x: cx + dx + dx * 0.25 - 0.08, y: baseY + top - 0.85, w: 0.17, h: 0.85,
            rectRadius: 0.08, fill: { color: 'C9BD97' }, line: { color: C.brown, width: 0.75 },
          });
        });
      });
  }

  // 7 图鉴三：酢浆草
  {
    species(7, 'VII', '图鉴三 · 酢浆草', 'Oxalis corniculata', '酢浆草科 OXALIDACEAE · 酢浆草属 Oxalis',
      [['花期', '三月至十月，黄色五瓣小花'], ['生境', '花盆、花坛、砖缝，全城分布'], ['株高', '5 – 20 厘米，常伏地蔓生']],
      ['三枚倒心形小叶组成「幸运草」，入夜折合下垂', '茎叶含草酸，嚼之有酸味', '蒴果熟时一碰即炸，种子弹出半米之外'],
      '四叶的罕见，三叶的才是故乡。', 'Fig. 3',
      (s) => {
        const cx = 3.0, baseY = 5.2;
        // 三组三出复叶
        [[cx - 0.9, 0], [cx, -0.5], [cx + 0.9, 0.2]].forEach(([sx, dy]) => {
          s.addShape(pptx.ShapeType.line, { x: sx, y: baseY, w: 0.05, h: -1.9 + dy, line: { color: '55663F', width: 1.25 } });
          const topX = sx + 0.05, topY = baseY - 1.9 + dy;
          // 三枚心形小叶（用 tearDrop 旋转 180 近似倒心形）
          leaf(s, topX - 0.42, topY - 0.3, 0.38, 0.34, -160, '5D7A50');
          leaf(s, topX + 0.06, topY - 0.3, 0.38, 0.34, 160, '5D7A50');
          leaf(s, topX - 0.17, topY - 0.52, 0.38, 0.34, 180, '5D7A50');
        });
        // 五瓣黄花
        s.addShape(pptx.ShapeType.line, { x: cx + 0.35, y: baseY, w: 0.3, h: -3.0, line: { color: '55663F', width: 1.25 } });
        const fx = cx + 0.65, fy = baseY - 3.05;
        for (let k = 0; k < 5; k++) {
          const ang = (k * 72 - 90) * Math.PI / 180;
          s.addShape(pptx.ShapeType.ellipse, {
            x: fx + Math.cos(ang) * 0.2 - 0.14, y: fy + Math.sin(ang) * 0.2 - 0.14,
            w: 0.28, h: 0.28, fill: { color: 'E8C94E' }, line: { color: 'C4932A', width: 0.5 },
          });
        }
        s.addShape(pptx.ShapeType.ellipse, { x: fx - 0.08, y: fy - 0.08, w: 0.16, h: 0.16, fill: { color: 'C4932A' } });
      });
  }

  // 8 观察记录法
  {
    const s = slide(); plateNo(s, 'VIII'); head(s, '第肆章 · SCHEDA', '观察记录法：做一册自然笔记');
    // 左侧采集签
    card(s, 0.95, 2.05, 6.6, 4.35);
    txt(s, '采集记录签  Specimen Label', 1.25, 2.25, 4.5, 0.38, { fontSize: 15, bold: true, color: C.greenDk, charSpacing: 2 });
    txt(s, 'No. 0028', 6.1, 2.28, 1.25, 0.32, { fontSize: 11, bold: true, color: C.rust, fontFace: 'Georgia', align: 'right' });
    hline(s, 1.25, 2.72, 6.0, C.line);
    const rows = [
      ['采集日期 Date', '2026 年 5 月 12 日 清晨', '天气 Weather', '晴，微风'],
      ['海拔 Alt.', '约 28 米', '采集地 Locality', '城南 · 青溪路旧铁轨段北侧'],
      ['生境 Habitat', '碎石坡地，向阳，伴生狗尾草', '采集人 Collector', '林苔 与观察小组一行七人'],
    ];
    rows.forEach(([k1, v1, k2, v2], i) => {
      const y = 2.85 + i * 0.95;
      s.addShape(pptx.ShapeType.rect, { x: 1.25, y, w: 3.0, h: 0.95, fill: { type: 'none' }, line: { color: C.lineSoft, width: 0.75 } });
      s.addShape(pptx.ShapeType.rect, { x: 4.25, y, w: 3.0, h: 0.95, fill: { type: 'none' }, line: { color: C.lineSoft, width: 0.75 } });
      txt(s, k1, 1.4, y + 0.08, 2.7, 0.28, { fontSize: 9, color: C.brown, fontFace: 'Georgia' });
      txt(s, v1, 1.4, y + 0.36, 2.7, 0.5, { fontSize: 10.5, bold: true, valign: 'top' });
      txt(s, k2, 4.4, y + 0.08, 2.7, 0.28, { fontSize: 9, color: C.brown, fontFace: 'Georgia' });
      txt(s, v2, 4.4, y + 0.36, 2.75, 0.5, { fontSize: 10.5, bold: true, valign: 'top' });
    });
    txt(s, '※ 野花草本请只记录、少采撷；拍照即是最好的采集。', 1.25, 5.9, 6.0, 0.35, { fontSize: 11, color: C.rust, italic: true });
    // 右侧四法则
    const rules = [
      ['一', '先拍照，再速写', '照片留证，铅笔速写留神——手比眼更懂得记住形状。'],
      ['二', '记下四要素', '日期、天气、地点、生境，缺一，十年后便再也读不懂这页笔记。'],
      ['三', '写下你的问题', '「它为什么长在这里？」比「它叫什么名字」更接近博物学。'],
      ['四', '同一株，看一年', '选中楼下的一棵野草，每月回访一次，你会拥有一部私人植物志。'],
    ];
    rules.forEach(([n, t, d], i) => {
      const y = 2.05 + i * 1.1;
      card(s, 7.85, y, 4.55, 1.0);
      txt(s, n, 8.05, y + 0.22, 0.55, 0.55, { fontSize: 20, bold: true, color: C.rust, align: 'center' });
      txt(s, t, 8.7, y + 0.1, 3.6, 0.35, { fontSize: 13, bold: true, color: C.greenDk });
      txt(s, d, 8.7, y + 0.45, 3.6, 0.5, { fontSize: 9.5, color: C.soft, valign: 'top' });
    });
    num(s, 8);
  }

  // 9 四季观察日历
  {
    const s = slide(); plateNo(s, 'IX'); head(s, '附录 · CALENDARIUM', '四季观察日历：月月有花看');
    const rows = [
      ['一月', '腊梅 · 结香', '七月', '木槿 · 鸭跖草'],
      ['二月', '迎春 · 婆婆纳（早春第一抹蓝）', '八月', '紫薇 · 葱兰'],
      ['三月', '蒲公英 · 紫花地丁 · 荠菜', '九月', '桂花 · 马鞭草'],
      ['四月', '酢浆草 · 二月兰 · 阿拉伯婆婆纳', '十月', '木芙蓉 · 野菊'],
      ['五月', '车前草 · 一年蓬 · 苦荬菜', '十一月', '野菊 · 枇杷（初花）'],
      ['六月', '合欢 · 马齿苋 · 狗尾草抽穗', '十二月', '枇杷 · 茶梅'],
    ];
    const x0 = 1.6, widths = [1.1, 4.35, 1.1, 4.35];
    // 表头
    s.addShape(pptx.ShapeType.rect, { x: x0, y: 2.05, w: 10.9, h: 0.5, fill: { color: 'E4EBD3' }, line: { color: C.line, width: 1 } });
    let x = x0;
    ['月份', '城中可见之花', '月份', '城中可见之花'].forEach((h, ci) => {
      txt(s, h, x + 0.2, 2.05, widths[ci] - 0.4, 0.5, { fontSize: 12, bold: true, color: C.greenDk, align: ci % 2 ? 'left' : 'center' });
      x += widths[ci];
    });
    rows.forEach((row, ri) => {
      const y = 2.55 + ri * 0.62;
      if (ri % 2) s.addShape(pptx.ShapeType.rect, { x: x0, y, w: 10.9, h: 0.62, fill: { color: C.card, transparency: 35 } });
      s.addShape(pptx.ShapeType.rect, { x: x0, y, w: 10.9, h: 0.62, fill: { type: 'none' }, line: { color: C.lineSoft, width: 0.5 } });
      let cx = x0;
      row.forEach((cell, ci) => {
        txt(s, cell, cx + 0.2, y, widths[ci] - 0.4, 0.62, {
          fontSize: 12, bold: ci % 2 === 0, color: ci % 2 === 0 ? C.rust : C.body, align: ci % 2 === 0 ? 'center' : 'left',
        });
        cx += widths[ci];
      });
    });
    txt(s, '真正的博物学家从不抱怨季节——十二月也有花在开。「去验证吧！」', 1.5, 6.5, 10.3, 0.4, { fontSize: 13, bold: true, align: 'center', color: C.greenDk });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    hline(s, 2.6, 1.55, 3.2, C.line); hline(s, 7.5, 1.55, 3.2, C.line);
    txt(s, 'PLATE X · 图版拾', 5.85, 1.4, 1.65, 0.3, { fontSize: 10, color: C.brown, charSpacing: 3, align: 'center', fontFace: 'Georgia' });
    txt(s, '万物皆有名字，', 1.0, 2.0, 11.33, 0.9, { fontSize: 42, bold: true, align: 'center', color: C.greenDk, charSpacing: 4 });
    txt(s, '等你去问。', 1.0, 2.95, 11.33, 0.9, { fontSize: 42, bold: true, align: 'center', color: C.green, charSpacing: 4 });
    txt(s, '下一次蹲下身时，你已经是一位植物猎手。', 1.0, 4.0, 11.33, 0.4, { fontSize: 15, color: C.brown, align: 'center', charSpacing: 3 });
    txt(s, '林 苔', 1.0, 4.55, 11.33, 0.6, { fontSize: 26, bold: true, align: 'center', color: C.greenDk, italic: true });
    txt(s, '谨识 · 溪山自然博物馆西翼报告厅', 1.0, 5.2, 11.33, 0.32, { fontSize: 11, color: C.brown, align: 'center', charSpacing: 2 });
    hline(s, 2.6, 5.75, 8.1, C.line); hline(s, 2.6, 5.82, 8.1, C.lineSoft, 0.75);
    [['讲座主办', '溪山自然博物馆 · 公众教育部'], ['系列', '博物夜谈 · 第廿七期'], ['通讯', 'museum@xishan-nhm.example']].forEach(([k, v], i) => {
      txt(s, k, 2.0 + i * 3.5, 6.05, 3.2, 0.3, { fontSize: 10, color: C.brown, align: 'center', charSpacing: 2 });
      txt(s, v, 2.0 + i * 3.5, 6.38, 3.2, 0.35, { fontSize: 12, bold: true, align: 'center', color: C.greenDk });
    });
    num(s, 10);
  }

  return pptx;
}
