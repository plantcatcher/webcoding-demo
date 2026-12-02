// 寂庵 SABI-AN · 侘寂风茶室品牌手册 PPTX（10 页，大地色系）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'E8E0D0', paperDeep: 'DDD2BC', dry: 'C9B99B', clay: 'A08872',
  wall: '8A7A5F', ink: '3A3532', inkSoft: '6F655A', inkFaint: '97897A',
  rust: 'A5694F', cream: 'F5EFE1', card: 'EFE7D6',
};

const FONT = 'Microsoft YaHei';

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '品牌手册';
  pptx.title = '寂庵 SABI-AN · 茶室品牌手册';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: FONT, bodyFontFace: FONT, lang: 'zh-CN',
  };

  const slide = (bg = C.paper) => {
    const s = pptx.addSlide();
    s.background = { color: bg };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 16, fontFace: FONT,
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  // 竖排小注：逐字换行模拟竖排日文
  const vnote = (s, text, dark = false) =>
    txt(s, text.split('').join('\n'), 12.72, 1.0, 0.45, 5.6, {
      fontSize: 9, color: dark ? '9A9082' : C.inkFaint, align: 'center', valign: 'top', lineSpacingMultiple: 1.5,
    });
  const head = (s, label, title, dark = false) => {
    txt(s, label, 0.7, 0.5, 11, 0.3, { fontSize: 11, color: dark ? C.clay : C.wall, charSpacing: 3, bold: true });
    txt(s, title, 0.7, 0.85, 11.6, 0.75, { fontSize: 27, bold: true, color: dark ? C.paper : C.ink });
    // 苇线：偏左一小截，不做满宽
    s.addShape(pptx.ShapeType.rect, { x: 0.72, y: 1.72, w: 0.95, h: 0.028, fill: { color: C.clay } });
  };
  const num = (s, n, dark = false) =>
    txt(s, `${String(n).padStart(2, '0')} / 10`, 12.15, 7.05, 0.85, 0.25, {
      fontSize: 9, color: dark ? '8A8072' : C.inkFaint, align: 'right', charSpacing: 2,
    });
  // 印章：锈赤小方块 + 白字，微旋转
  const seal = (s, x, y, rotate = 3) => {
    s.addShape(pptx.ShapeType.roundRect, { x, y, w: 0.42, h: 0.82, rectRadius: 0.05, fill: { color: C.rust }, rotate });
    txt(s, '寂\n庵', x, y, 0.42, 0.82, { fontSize: 11, bold: true, color: C.cream, align: 'center', rotate });
  };
  // 圆相：带缺口的粗描边圆（缺口以纸色/底色矩形遮掉右上）
  const enso = (s, x, y, size, ringColor, bgColor) => {
    s.addShape(pptx.ShapeType.ellipse, { x, y, w: size, h: size * 0.96, fill: { type: 'none' }, line: { color: ringColor, width: 5 } });
    s.addShape(pptx.ShapeType.rect, { x: x + size * 0.52, y: y - 0.06, w: size * 0.55, h: 0.32, fill: { color: bgColor }, rotate: -18 });
  };

  // ———— 1 封面 ————
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.paper } });
    // 茶渍晕斑
    s.addShape(pptx.ShapeType.ellipse, { x: 10.6, y: -1.4, w: 4.6, h: 4.2, fill: { color: C.paperDeep, transparency: 55 } });
    s.addShape(pptx.ShapeType.ellipse, { x: -1.2, y: 5.9, w: 3.0, h: 2.8, fill: { color: C.paperDeep, transparency: 60 } });
    enso(s, 1.15, 1.45, 3.6, C.ink, C.paper);
    txt(s, '· 寂庵 SABI-AN · 茶室品牌手册', 0.7, 0.5, 8, 0.35, { fontSize: 12, color: C.inkSoft, charSpacing: 4 });
    txt(s, '寂\n庵', 1.9, 1.85, 2.1, 3.4, { fontSize: 88, bold: true, color: C.ink, align: 'center', lineSpacingMultiple: 1.05 });
    seal(s, 4.15, 4.35, 3.5);
    txt(s, 'TEA HOUSE · BRAND GUIDELINES', 5.6, 2.35, 6.4, 0.35, { fontSize: 11, color: C.clay, charSpacing: 5 });
    txt(s, '一间离城四十公里的茶室。\n我们给土、火与时间以位置，\n给不完美以名字。', 5.6, 2.95, 6.2, 1.9, { fontSize: 14, color: C.inkSoft, valign: 'top', lineSpacingMultiple: 1.9 });
    vnote(s, '不完美的無常的不完整的美');
    s.addShape(pptx.ShapeType.line, { x: 0.7, y: 6.05, w: 11.5, h: 0, line: { color: C.inkFaint, width: 0.75 } });
    [['版本', 'V1.0'], ['修订', '2026.03'], ['用途', '合作方 · 设计师共用']].forEach(([k, v], i) => {
      txt(s, k, 0.7 + i * 3.6, 6.25, 3.2, 0.28, { fontSize: 10, color: C.inkFaint, charSpacing: 2 });
      txt(s, v, 0.7 + i * 3.6, 6.55, 3.2, 0.4, { fontSize: 15, bold: true });
    });
    num(s, 1);
  }

  // ———— 2 品牌理念 ————
  {
    const s = slide(); head(s, '01 · 理念 PHILOSOPHY', '侘寂是什么');
    vnote(s, '侘び　寂び　うつくしさはものの中に');
    // 侘（偏上）
    txt(s, '侘', 1.0, 1.85, 2.2, 1.9, { fontSize: 76, bold: true, color: C.ink });
    txt(s, 'w a b i', 3.3, 2.6, 2.4, 0.4, { fontSize: 13, color: C.clay, charSpacing: 4 });
    txt(s, '简朴之中的丰盈', 1.05, 3.85, 5, 0.45, { fontSize: 17, bold: true, charSpacing: 2 });
    txt(s, '粗茶与素陶，胜过金玉满堂。删去装饰之后，剩下的一点素，恰好盛下全部的心意。侘，是主动选择的少，是空出来的余地。', 1.05, 4.35, 4.9, 1.5, { fontSize: 12, color: C.inkSoft, valign: 'top', lineSpacingMultiple: 1.7 });
    txt(s, '出自「侘茶」之传统 —— 千利休把茶席从唐物的奢华里搬回草庵', 1.05, 6.0, 4.9, 0.75, { fontSize: 9.5, color: C.inkFaint, valign: 'top', lineSpacingMultiple: 1.5 });
    // 苇线分隔
    s.addShape(pptx.ShapeType.rect, { x: 6.62, y: 2.1, w: 0.022, h: 4.3, fill: { color: C.wall } });
    // 寂（偏下，错落）
    txt(s, '寂', 7.35, 2.35, 2.2, 1.9, { fontSize: 76, bold: true, color: C.ink });
    txt(s, 's a b i', 9.65, 3.1, 2.4, 0.4, { fontSize: 13, color: C.clay, charSpacing: 4 });
    txt(s, '时间留下的痕迹', 7.4, 4.35, 5, 0.45, { fontSize: 17, bold: true, charSpacing: 2 });
    txt(s, '铁壶生锈、木柱开裂、石阶生苔。这些不是损坏，是时间在器物上写的字。寂，是不拒绝老去，是让使用成为完成。', 7.4, 4.85, 4.9, 1.5, { fontSize: 12, color: C.inkSoft, valign: 'top', lineSpacingMultiple: 1.7 });
    txt(s, '原义为「随时间而风化之美」，俳句里常形容一种安静的旧气', 7.4, 6.4, 4.9, 0.6, { fontSize: 9.5, color: C.inkFaint, valign: 'top', lineSpacingMultiple: 1.5 });
    txt(s, '合在一起，侘寂是：接受无常与残缺，并从中看见温柔。', 0.7, 6.95, 11.8, 0.35, { fontSize: 13, bold: true, color: C.clay, align: 'center' });
    num(s, 2);
  }

  // ———— 3 品牌故事 ————
  {
    const s = slide(); head(s, '02 · 故事 STORY', '一间老町屋，和一只没烧好的碗');
    vnote(s, 'ものがたり　庵のはじまり');
    // 竖排引文卡
    s.addShape(pptx.ShapeType.rect, { x: 0.95, y: 2.05, w: 2.6, h: 4.7, fill: { color: C.card }, line: { color: C.paperDeep, width: 1 } });
    txt(s, '器に歳月あり心に柔らかさあり'.split('').join('\n'), 2.45, 2.35, 0.7, 4.2, { fontSize: 15, bold: true, color: C.ink, align: 'center', valign: 'top', lineSpacingMultiple: 1.35 });
    txt(s, '器物有岁月人心有柔软'.split('').join('\n'), 1.5, 2.85, 0.55, 3.6, { fontSize: 10, color: C.inkFaint, align: 'center', valign: 'top', lineSpacingMultiple: 1.5 });
    const story = [
      ['2019 · 京都', '创始人沈未迟在京都北白川借住一间百年町屋。町屋歪斜、漏风、木柱上有前任主人留下的刀痕 —— 却是他住过最安心的地方。'],
      ['2021 · 陶窑', '他与陶人朋友合烧了一窑茶碗。最好的一只歪斜、釉色不匀，窑变在碗底积出一小潭深色。朋友说烧坏了，他却每天用那只碗喝茶。'],
      ['2023 · 寂庵', '离城四十公里的山坳里，一座废弃夯土屋被改成茶室。不修直、不磨平、不填满 —— 取名「寂庵」，给那只没烧好的碗安一个家。'],
    ];
    story.forEach(([t, d], i) => {
      const x = 4.2 + [0, 0.55, 0.2][i], y = 2.1 + i * 1.55; // 错落不齐头
      s.addShape(pptx.ShapeType.rect, { x, y: y + 0.05, w: 0.03, h: 1.25, fill: { color: C.clay } });
      txt(s, t, x + 0.28, y, 6, 0.35, { fontSize: 12, bold: true, color: C.clay, charSpacing: 2 });
      txt(s, d, x + 0.28, y + 0.38, 7.6, 1.0, { fontSize: 11.5, color: C.inkSoft, valign: 'top', lineSpacingMultiple: 1.55 });
    });
    txt(s, '※ 我们至今仍用那只歪碗待客。客人问起，故事就从这里开始。', 4.4, 6.85, 8, 0.3, { fontSize: 10, color: C.inkFaint });
    num(s, 3);
  }

  // ———— 4 色彩体系 ————
  {
    const s = slide(); head(s, '03 · 色彩 COLOR', '向大地借来的五种颜色');
    vnote(s, 'いろ　大地より借りる');
    const colors = [
      ['灰纸', 'はいがみ', 'E8E0D0', C.paper, '和纸与旧书的底色，所有版面的基面。占 60% 以上。'],
      ['枯野', 'かれの', 'C9B99B', C.dry, '入冬草原与枯山水沙纹，用于分隔、底衬与留白呼吸。'],
      ['陶土', 'とうど', 'A08872', C.clay, '未上釉的陶胎。品牌的强调色，只点在最想说的地方。'],
      ['土壁', 'つちかべ', '8A7A5F', C.wall, '夯土墙与茶室壁面。用于标题小字与次级信息。'],
      ['墨黒', 'すみ', '3A3532', C.ink, '炭与旧墨。正文唯一允许的重色，绝不纯黑。'],
    ];
    colors.forEach(([name, jp, hex, fill, desc], i) => {
      const x = 0.85 + i * 2.5, y = 2.0 + (i % 2 === 0 ? -0.2 : 0.25); // 色卡错落
      // 手捏陶形：椭圆微旋转模拟不规则
      s.addShape(pptx.ShapeType.ellipse, { x, y, w: 1.85, h: 1.95, fill: { color: fill }, line: { color: C.inkFaint, width: 0.5 }, rotate: [-4, 3, -2, 5, -3][i] });
      txt(s, `${name}  ${jp}`, x - 0.1, y + 2.15, 2.3, 0.35, { fontSize: 13, bold: true });
      txt(s, `#${hex}`, x - 0.1, y + 2.5, 2.3, 0.28, { fontSize: 9.5, bold: true, color: C.clay, charSpacing: 1 });
      txt(s, desc, x - 0.1, y + 2.82, 2.15, 1.15, { fontSize: 9.5, color: C.inkSoft, valign: 'top', lineSpacingMultiple: 1.5 });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.85, y: 6.6, w: 0.04, h: 0.4, fill: { color: C.clay } });
    txt(s, '禁忌：不用纯白 #FFFFFF，不用纯黑 #000000，不用任何荧光色。', 1.05, 6.6, 11, 0.4, { fontSize: 12, color: C.inkSoft, bold: true });
    num(s, 4);
  }

  // ———— 5 字体与排版 ————
  {
    const s = slide(); head(s, '04 · 排版 TYPE', '字与字之间，要能过风');
    vnote(s, 'もじ　あいだをあける');
    // 竖排示范卡
    s.addShape(pptx.ShapeType.rect, { x: 0.95, y: 2.0, w: 1.7, h: 4.5, fill: { color: C.card }, line: { color: C.paperDeep, width: 1 } });
    txt(s, '一服の茶に季節が宿る'.split('').join('\n'), 1.5, 2.3, 0.6, 4.0, { fontSize: 14, bold: true, color: C.ink, align: 'center', valign: 'top', lineSpacingMultiple: 1.4 });
    txt(s, '茶 烟 起 处', 3.2, 2.05, 5.5, 0.85, { fontSize: 33, bold: true, charSpacing: 6 });
    txt(s, 'SABI-AN TEA HOUSE', 3.25, 2.95, 5, 0.3, { fontSize: 10, color: C.clay, charSpacing: 4 });
    txt(s, '竖排引诗意，横排说实事。同一版面中二者只居其一为主，另一为小注。字距默认放宽 0.08em，标题放宽至 0.2em —— 字与字之间要能过风。', 3.25, 3.35, 6.0, 1.2, { fontSize: 11.5, color: C.inkSoft, valign: 'top', lineSpacingMultiple: 1.6 });
    const scale = [
      ['大', '标题 · 思源宋体 900 · 字距 0.2em'],
      ['中', '副题 · 明朝体 600 · 字距 0.1em'],
      ['小', '正文 · 思源宋体 400 · 行高 1.9'],
      ['注', '竖排小注 · 枯野色 · 永远置于画面边缘'],
    ];
    scale.forEach(([tag, rule], i) => {
      const y = 4.75 + i * 0.48;
      s.addShape(pptx.ShapeType.line, { x: 3.25, y, w: 6.0, h: 0, line: { color: C.paperDeep, width: 0.75 } });
      txt(s, tag, 3.3, y + 0.08, 0.5, 0.32, { fontSize: 12, bold: true, color: C.clay });
      txt(s, rule, 3.9, y + 0.08, 5.6, 0.32, { fontSize: 10, color: C.inkSoft });
    });
    // 微旋转纸卡：三条死规矩
    s.addShape(pptx.ShapeType.roundRect, { x: 10.0, y: 2.3, w: 2.75, h: 4.2, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.paperDeep, width: 1 }, rotate: -1.5 });
    txt(s, '三条死规矩', 10.25, 2.6, 2.3, 0.4, { fontSize: 13, bold: true, charSpacing: 2, rotate: -1.5 });
    txt(s, '— 正文行长不超过 28 字，宁可多分段。\n\n— 不用斜体，不用下划线，加粗只用于一个词。\n\n— 每页留白不少于六成，空的比满的贵。', 10.25, 3.15, 2.3, 3.1, { fontSize: 9.5, color: C.inkSoft, valign: 'top', lineSpacingMultiple: 1.55, rotate: -1.5 });
    num(s, 5);
  }

  // ———— 6 图形元素（墨纸反色页） ————
  {
    const s = slide(C.ink);
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.ink } });
    head(s, '05 · 图形 FORMS', '三种形状，不许多', true);
    vnote(s, 'かたち　かんぺきでないかたち', true);
    const forms = [
      ['圆相', 'えんそう', '禅僧一笔画成的圆。永远不闭合，缺口朝向右上 —— 留出无常进出的门。一个版面最多出现一次。', -0.3],
      ['陶形', 'かたち', '手捏陶土的不规则团块。用于承载色块与照片遮罩，边缘永远不许是正圆或直角矩形。', 0],
      ['苇线', 'あしせん', '细如苇茎的一线，粗细不超过 0.5pt。只做分隔，不做框 —— 寂庵的版面里没有围墙。', 0.3],
    ];
    forms.forEach(([name, jp, desc, dy], i) => {
      const x = 0.95 + i * 4.15, y = 2.1 + dy;
      if (i === 0) { // 圆相
        s.addShape(pptx.ShapeType.ellipse, { x: x + 0.9, y: y + 0.1, w: 1.5, h: 1.44, fill: { type: 'none' }, line: { color: C.paper, width: 4 }, rotate: 8 });
        s.addShape(pptx.ShapeType.rect, { x: x + 1.7, y: y + 0.02, w: 0.9, h: 0.26, fill: { color: C.ink }, rotate: -18 });
      } else if (i === 1) { // 陶形
        s.addShape(pptx.ShapeType.ellipse, { x: x + 0.75, y: y + 0.25, w: 1.35, h: 1.2, fill: { color: C.clay }, rotate: -7 });
        s.addShape(pptx.ShapeType.ellipse, { x: x + 2.15, y: y + 0.85, w: 0.6, h: 0.55, fill: { color: C.clay }, rotate: 12 });
      } else { // 苇线
        [1.9, 1.4, 0.95].forEach((w, j) => {
          s.addShape(pptx.ShapeType.rect, { x: x + 0.7 + j * 0.5, y: y + 0.45 + j * 0.42, w, h: 0.022, fill: { color: C.paper } });
        });
      }
      txt(s, `${name}  ${jp}`, x, y + 1.85, 3.6, 0.4, { fontSize: 15, bold: true, color: C.paper, charSpacing: 2 });
      txt(s, desc, x, y + 2.3, 3.5, 1.5, { fontSize: 10.5, color: 'B9AE9B', valign: 'top', lineSpacingMultiple: 1.65 });
    });
    txt(s, '禁止：图标库、emoji、阴影渐变堆砌。形是从土里来的，不是从软件里来的。', 0.7, 6.7, 11.8, 0.4, { fontSize: 12.5, bold: true, color: C.dry, align: 'center' });
    num(s, 6, true);
  }

  // ———— 7 空间应用 ————
  {
    const s = slide(); head(s, '06 · 空间 SPACE', '四叠半之间，放下一个下午');
    vnote(s, 'くうかん　まのけんちく');
    // 场景卡
    s.addShape(pptx.ShapeType.rect, { x: 0.9, y: 2.0, w: 4.9, h: 4.8, fill: { color: C.card }, line: { color: C.paperDeep, width: 1 } });
    // 障子木格（4×3）
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      s.addShape(pptx.ShapeType.rect, { x: 1.2 + c * 0.58, y: 2.3 + r * 0.52, w: 0.5, h: 0.44, fill: { color: 'F2EADA' }, line: { color: C.wall, width: 0.5 } });
    }
    // 榻榻米三块
    for (let i = 0; i < 3; i++) {
      s.addShape(pptx.ShapeType.rect, { x: 1.2 + i * 1.5, y: 5.85, w: 1.42, h: 0.75, fill: { color: i === 1 ? 'A1916C' : 'AB9A74' } });
    }
    // 地炉 + 铁壶
    s.addShape(pptx.ShapeType.rect, { x: 3.9, y: 4.6, w: 1.5, h: 0.9, fill: { color: '94836A' }, line: { color: '5A4C3C', width: 1.5 } });
    s.addShape(pptx.ShapeType.ellipse, { x: 4.3, y: 4.15, w: 0.75, h: 0.62, fill: { color: '332D26' } });
    s.addShape(pptx.ShapeType.arc, { x: 4.42, y: 3.9, w: 0.5, h: 0.5, line: { color: '3C352C', width: 1.5 }, angleRange: [180, 360] });
    const space = [
      ['榻榻米 · 四叠半', '席面永远朝同一个方向铺，客位背对壁龛。赤足入内，声音自然放低 —— 空间替我们完成了第一句寒暄。'],
      ['障子 · 光先来', '和纸糊的木格门。正午的光被滤成灰纸色，落在茶碗上只剩一小片。品牌物料的「光感」以此为准。'],
      ['地炉 · 时间的中心', '屋子正中挖出的方形炉，炭火常年不熄。器物会旧、人会散，炉火是这间屋子唯一不换的东西。'],
    ];
    space.forEach(([t, d], i) => {
      const x = 6.45 + (i === 1 ? 0.5 : 0), y = 2.15 + i * 1.6;
      txt(s, `— ${t}`, x, y, 6, 0.4, { fontSize: 14.5, bold: true, charSpacing: 1 });
      txt(s, d, x, y + 0.45, 6.0, 1.0, { fontSize: 11, color: C.inkSoft, valign: 'top', lineSpacingMultiple: 1.6 });
    });
    num(s, 7);
  }

  // ———— 8 器物与包装 ————
  {
    const s = slide(); head(s, '07 · 器物 OBJECTS', '每一件器物，都留着手作的痕迹');
    vnote(s, 'うつわ　てのあと');
    const objects = [
      ['抹茶碗', '乐烧手捏 · 每只都歪一点', '6B5A49'],
      ['茶杓', '煤竹削制 · 三节取一', '8D7753'],
      ['枣形茶罐', '山中漆器 · 素髹无纹', '4A3C2F'],
      ['和纸包装', '楮纸手抄 · 麻绳一匝', 'E0D4BA'],
    ];
    objects.forEach(([name, note, fill], i) => {
      const x = 0.85 + i * 3.1, y = 2.05 + (i % 2 === 0 ? -0.2 : 0.2);
      s.addShape(pptx.ShapeType.roundRect, { x, y, w: 2.75, h: 3.7, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.paperDeep, width: 1 } });
      if (i === 3) { // 和纸包装：方形纸包 + 麻绳 + 小印
        s.addShape(pptx.ShapeType.rect, { x: x + 0.72, y: y + 0.55, w: 1.3, h: 1.15, fill: { color: 'EFE6D2' }, line: { color: C.dry, width: 1 }, rotate: -2 });
        s.addShape(pptx.ShapeType.rect, { x: x + 0.68, y: y + 1.05, w: 1.38, h: 0.05, fill: { color: '8D7753' }, rotate: -2 });
        s.addShape(pptx.ShapeType.rect, { x: x + 1.62, y: y + 0.68, w: 0.26, h: 0.26, fill: { color: C.rust }, rotate: 4 });
      } else {
        s.addShape(pptx.ShapeType.ellipse, { x: x + 0.78, y: y + 0.7, w: 1.2, h: i === 1 ? 1.35 : 1.0, fill: { color: fill }, rotate: [-3, 7, 2][i] });
      }
      txt(s, name, x + 0.28, y + 2.2, 2.3, 0.4, { fontSize: 15, bold: true, charSpacing: 2 });
      txt(s, note, x + 0.28, y + 2.65, 2.25, 0.75, { fontSize: 9.5, color: C.inkFaint, valign: 'top', lineSpacingMultiple: 1.5 });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.85, y: 6.35, w: 0.04, h: 0.62, fill: { color: C.clay } });
    txt(s, '包装原则：不用覆膜、不用烫金、不用丝带。纸要能再被揉皱，绳要能再被解开 —— 所有包装拆完之后，都还能回到土里。', 1.05, 6.35, 11.6, 0.7, { fontSize: 12, color: C.inkSoft, lineSpacingMultiple: 1.5, valign: 'top' });
    num(s, 8);
  }

  // ———— 9 品牌语调 ————
  {
    const s = slide(); head(s, '08 · 语调 VOICE', '说话要轻，轻到客人自己凑过来');
    vnote(s, 'こえ　しずかにいう');
    const rows = [
      ['场景', '该说 ✓', '不该说 ✕'],
      ['介绍茶室', '「离城四十公里，一座会漏风的老房子。」', '「沉浸式禅意美学空间」'],
      ['介绍茶', '「今年的焙茶，火稍重了些，适合阴天。」', '「匠心臻选，一口入魂」'],
      ['面对瑕疵', '「碗沿有一处窑裂，那是它自己的地图。」', '「每一只都是孤品，升值空间巨大」'],
      ['邀请', '「炉上有水，路过就来坐。」', '「恭候您的莅临」'],
    ];
    rows.forEach(([scene, yes, no], ri) => {
      const y = 2.05 + ri * 0.88;
      const xOff = ri === 0 ? 0 : (ri % 2 === 0 ? 0.2 : 0); // 行轻微错位
      if (ri === 0) s.addShape(pptx.ShapeType.line, { x: 0.9, y: y + 0.75, w: 11.6, h: 0, line: { color: C.inkFaint, width: 1 } });
      else s.addShape(pptx.ShapeType.line, { x: 0.9, y: y + 0.78, w: 11.6, h: 0, line: { color: C.paperDeep, width: 0.75 } });
      txt(s, scene, 0.95 + xOff, y, 2.0, 0.68, { fontSize: 12, bold: ri === 0, color: ri === 0 ? C.inkFaint : C.ink, charSpacing: 1 });
      txt(s, yes, 3.1 + xOff, y, 4.9, 0.68, { fontSize: ri === 0 ? 10 : 11, color: ri === 0 ? C.inkFaint : C.ink, valign: 'mid', lineSpacingMultiple: 1.3 });
      txt(s, `✕ ${no}`, 8.3 + xOff, y, 4.1, 0.68, {
        fontSize: ri === 0 ? 10 : 11, color: ri === 0 ? C.inkFaint : C.inkFaint, valign: 'mid',
        strike: ri !== 0,
      });
    });
    const rules = [
      ['永远', '说具体的：温度、天气、器皿的名字。'],
      ['从不', '用「极致」「赋能」「尊享」这类词。'],
      ['宁可', '少说一句，也别多喊一声。'],
    ];
    rules.forEach(([tag, rule], i) => {
      const x = 0.95 + i * 4.1;
      s.addShape(pptx.ShapeType.roundRect, { x, y: 6.55, w: 0.72, h: 0.36, rectRadius: 0.05, fill: { color: C.clay }, rotate: -1 });
      txt(s, tag, x, 6.55, 0.72, 0.36, { fontSize: 11, bold: true, color: C.cream, align: 'center', rotate: -1 });
      txt(s, rule, x + 0.9, 6.55, 3.1, 0.4, { fontSize: 10, color: C.inkSoft });
    });
    num(s, 9);
  }

  // ———— 10 尾页（墨纸反色） ————
  {
    const s = slide(C.ink);
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.ink } });
    enso(s, 9.6, 4.5, 2.6, '8A8072', C.ink);
    txt(s, '茶烟起处即是心安'.split('').join('\n'), 1.6, 1.1, 1.3, 5.4, { fontSize: 30, bold: true, color: C.paper, align: 'center', valign: 'top', lineSpacingMultiple: 1.5 });
    txt(s, '心安は即ち此処にあり'.split('').join('\n'), 3.15, 1.65, 0.55, 4.4, { fontSize: 11, color: '8A8072', align: 'center', valign: 'top', lineSpacingMultiple: 1.6 });
    s.addShape(pptx.ShapeType.line, { x: 5.0, y: 3.6, w: 7.3, h: 0, line: { color: '5A5248', width: 0.75 } });
    [['茶室预约', 'visit@sabi-an.example'], ['品牌合作', 'brand@sabi-an.example'], ['址', '杭州 · 临安 山坳里七号']].forEach(([k, v], i) => {
      txt(s, k, 5.0 + i * 2.55, 3.85, 2.4, 0.3, { fontSize: 10, color: '8A8072', charSpacing: 2 });
      txt(s, v, 5.0 + i * 2.55, 4.2, 2.5, 0.55, { fontSize: 11, bold: true, color: C.paper, valign: 'top' });
    });
    seal(s, 5.05, 5.35, -3);
    txt(s, '寂庵 · SABI-AN 2026', 5.65, 5.45, 4, 0.35, { fontSize: 11, color: '8A8072', charSpacing: 2 });
    num(s, 10, true);
  }

  return pptx;
}
