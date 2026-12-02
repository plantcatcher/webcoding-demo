// 宋人四雅 · 水墨风文化讲座 PPTX（10 页，宣纸/墨色/朱砂风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'F5F0E6', paperDeep: 'ECE4D3', card: 'FBF7EC',
  ink: '2B2B2B', soft: '6B6B6B', faint: 'A39A89',
  red: 'B03A2E', redDeep: '8E2C22', line: 'C9BFA8', mtn: '4A4A44',
};
const W = 13.333, H = 7.5;
const KAI = 'KaiTi'; // 楷体，标题/书法字
const SERIF = 'KaiTi';
const BODY = 'Microsoft YaHei';

// 竖排：逐字换行模拟
const vertical = (str) => [...str.replace(/\s/g, '')].join('\n');

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '文化讲座';
  pptx.title = '宋人四雅 · 文渊阁文化讲座';
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: KAI, bodyFontFace: BODY, lang: 'zh-CN' };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.paper };
    // 细线双框边饰
    s.addShape(pptx.ShapeType.rect, { x: 0.35, y: 0.35, w: W - 0.7, h: H - 0.7, fill: { type: 'none' }, line: { color: C.line, width: 0.75 } });
    s.addShape(pptx.ShapeType.rect, { x: 0.43, y: 0.43, w: W - 0.86, h: H - 0.86, fill: { type: 'none' }, line: { color: 'E0D7C3', width: 0.5 } });
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: BODY,
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const card = (s, x, y, w, h, fill = C.card) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { color: C.line, width: 1 } });
  // 印章：红底白字 2×2
  const seal = (s, chars, x, y, size = 0.62) => {
    s.addShape(pptx.ShapeType.rect, { x, y, w: size, h: size, fill: { color: C.red }, line: { color: C.redDeep, width: 1 } });
    txt(s, `${chars[0]}${chars[1]}\n${chars[2]}${chars[3]}`, x, y + 0.01, size, size, {
      fontSize: size * 26, color: 'F8F1E6', fontFace: KAI, align: 'center', valign: 'mid', lineSpacingMultiple: 0.85,
    });
  };
  // 远山：三角叠加
  const mountains = (s, baseY = 6.2) => {
    const tri = (x, y, w, h, transparency) =>
      s.addShape(pptx.ShapeType.triangle, { x, y, w, h, fill: { color: C.mtn, transparency }, line: { type: 'none' } });
    tri(-0.8, baseY - 1.6, 5.4, 1.7, 62);
    tri(3.4, baseY - 1.1, 4.2, 1.2, 74);
    tri(6.6, baseY - 1.5, 5.6, 1.6, 66);
    tri(9.8, baseY - 0.8, 4.4, 0.9, 82);
    s.addShape(pptx.ShapeType.rect, { x: 0, y: baseY + 0.15, w: W, h: H - baseY - 0.15, fill: { color: C.paper }, line: { type: 'none' } });
  };
  const eyebrow = (s, label) => txt(s, label, 0.85, 0.62, 8, 0.35, { fontSize: 12, color: C.red, charSpacing: 5, bold: true, fontFace: SERIF });
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.85, 1.0, 11.6, 0.75, { fontSize: 28, bold: true, fontFace: SERIF, charSpacing: 3 });
    s.addShape(pptx.ShapeType.rect, { x: 0.88, y: 1.82, w: 1.35, h: 0.05, fill: { color: C.red }, line: { type: 'none' } });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 11.9, 6.98, 0.95, 0.25, { fontSize: 9, color: C.faint, align: 'right' });
  const note = (s, text, x, y, w, h = 0.5) =>
    s.addText(text, { x, y, w, h, fontSize: 15, color: C.ink, fontFace: BODY, valign: 'mid', margin: 0, align: 'left' });
  const takeaway = (s, text, y = 6.1) => {
    s.addShape(pptx.ShapeType.rect, { x: 0.85, y, w: 0.07, h: 0.62, fill: { color: C.red }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 0.92, y, w: 11.4, h: 0.62, fill: { color: 'F3E9DC' }, line: { type: 'none' } });
    txt(s, text, 1.25, y + 0.08, 10.9, 0.46, { fontSize: 14, fontFace: SERIF, charSpacing: 1 });
  };

  // 1 封面
  {
    const s = slide();
    // 墨晕
    s.addShape(pptx.ShapeType.ellipse, { x: 10.2, y: -1.6, w: 4.6, h: 4.6, fill: { color: 'D8CDBC', transparency: 45 }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 10.9, y: -0.9, w: 3.2, h: 3.2, fill: { color: 'C9BBA4', transparency: 55 }, line: { type: 'none' } });
    mountains(s, 6.05);
    seal(s, '文渊阁印', 0.85, 0.62, 0.52);
    txt(s, '文渊阁 · 文化讲座 第廿七期', 1.55, 0.66, 8, 0.4, { fontSize: 13, color: C.soft, charSpacing: 4, fontFace: SERIF });
    // 竖排大标题（自右向左排布）
    txt(s, vertical('宋人四雅'), 8.1, 1.35, 1.5, 4.3, {
      fontSize: 66, bold: true, fontFace: KAI, align: 'center', valign: 'mid', lineSpacingMultiple: 1.05,
    });
    seal(s, '沈墨白印', 7.15, 1.5, 0.66);
    txt(s, vertical('点茶焚香插花挂画'), 6.15, 1.5, 0.62, 4.1, { fontSize: 19, fontFace: SERIF, align: 'center', color: C.ink, lineSpacingMultiple: 1.3 });
    txt(s, vertical('从四般闲事里看见宋代的生活美学'), 5.45, 1.5, 0.55, 4.1, { fontSize: 13, fontFace: SERIF, align: 'center', color: C.soft, lineSpacingMultiple: 1.4 });
    // 底部信息
    s.addShape(pptx.ShapeType.line, { x: 0.85, y: 5.5, w: 4.1, h: 0, line: { color: C.line, width: 1 } });
    [['主讲人', '沈墨白'], ['身份', '文渊阁主理人'], ['讲期', '丙午年 · 冬月']].forEach(([k, v], i) => {
      txt(s, k, 0.85, 5.62 + i * 0.5, 1.1, 0.35, { fontSize: 10, color: C.faint, charSpacing: 2 });
      txt(s, v, 2.0, 5.62 + i * 0.5, 3.0, 0.35, { fontSize: 14, bold: true, fontFace: SERIF });
    });
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide(); head(s, '目 录', '四般闲事，一场清欢');
    const items = [
      ['壹', '何为四雅', '《梦粱录》里的宋代日常', '茶'],
      ['贰', '点茶与焚香', '雪沫乳花 · 一炉清香', '香'],
      ['叁', '插花与挂画', '瓶中立春 · 壁上观山', '花'],
      ['肆', '重拾雅趣', '宋式美学与当代生活', '画'],
    ];
    items.forEach(([n, t, d, glyph], i) => {
      const y = 2.15 + i * 1.12;
      card(s, 0.85, y, 9.4, 0.95);
      s.addShape(pptx.ShapeType.rect, { x: 0.85, y, w: 0.07, h: 0.95, fill: { color: C.red }, line: { type: 'none' } });
      txt(s, n, 1.15, y + 0.1, 0.85, 0.75, { fontSize: 30, color: C.red, fontFace: SERIF, align: 'center' });
      txt(s, t, 2.25, y + 0.12, 4.4, 0.42, { fontSize: 19, bold: true, fontFace: SERIF, charSpacing: 3 });
      txt(s, d, 2.25, y + 0.53, 5.5, 0.32, { fontSize: 11.5, color: C.soft, charSpacing: 1 });
      txt(s, glyph, 9.25, y + 0.1, 0.85, 0.75, { fontSize: 26, color: 'C9BCA0', fontFace: KAI, align: 'center', rotate: -6 });
    });
    // 右侧竖排点缀
    txt(s, vertical('焚香点茶挂画插花'), 11.35, 2.1, 0.6, 4.4, { fontSize: 16, fontFace: KAI, color: 'B5A88D', align: 'center', lineSpacingMultiple: 1.5 });
    num(s, 2);
  }

  // 3 引言：何为四雅
  {
    const s = slide(); head(s, '壹 · 引 言', '四般闲事，不宜累家');
    // 竖排引文块
    card(s, 0.85, 2.15, 4.6, 4.15);
    txt(s, vertical('烧香点茶挂画插花'), 3.7, 2.5, 0.75, 3.3, { fontSize: 20, fontFace: KAI, align: 'center', lineSpacingMultiple: 1.5 });
    txt(s, vertical('四般闲事不宜累家'), 2.9, 2.5, 0.75, 3.3, { fontSize: 20, fontFace: KAI, align: 'center', lineSpacingMultiple: 1.5 });
    txt(s, vertical('南宋吴自牧梦粱录'), 1.35, 2.5, 0.5, 3.3, { fontSize: 11, fontFace: SERIF, color: C.faint, align: 'center', lineSpacingMultiple: 1.6 });
    seal(s, '梦粱录印', 4.35, 5.55, 0.5);
    const cards = [
      ['何为「闲事」', '宋人口中的「闲事」，并非无所事事，而是不为功利、只为性情而做的功课。茶要亲手点，香要亲自焚，花要按时令插，画要因雅集而挂。'],
      ['「不宜累家」何解', '四雅虽是闲事，却要合度得宜，不使其成为家累。宋代士人的分寸感正在于此：风雅是生活的点缀，而非炫耀的资本。'],
      ['为何独盛于宋', '科举成熟、市民经济繁荣，文人阶层壮大。审美从庙堂走向书斋，从贵族走向士庶，「雅」第一次成为普通人可学、可及的生活方式。'],
    ];
    cards.forEach(([t, d], i) => {
      const y = 2.15 + i * 1.45;
      s.addShape(pptx.ShapeType.rect, { x: 5.95, y: y + 0.05, w: 0.05, h: 1.15, fill: { color: C.red, transparency: 35 }, line: { type: 'none' } });
      txt(s, t, 6.25, y, 5.5, 0.4, { fontSize: 15.5, bold: true, fontFace: SERIF, charSpacing: 2 });
      txt(s, d, 6.25, y + 0.42, 6.1, 0.95, { fontSize: 11, color: C.soft, valign: 'top', lineSpacingMultiple: 1.35 });
    });
    num(s, 3);
  }

  // 4 点茶
  {
    const s = slide(); head(s, '贰 · 点 茶', '碾玉为尘，击拂生花');
    const flow = [
      ['一', '碾茶', '团饼炙干碾作尘，色贵青白，末贵细腻'],
      ['二', '罗茶', '绢罗细筛去粗梗，罗细则茶浮'],
      ['三', '候汤', '蟹眼过后鱼眼生，汤嫩沫短汤老茶熟'],
      ['四', '击拂', '茶筅环回击拂，七汤点罢，沫饽如雪'],
    ];
    flow.forEach(([n, t, d], i) => {
      const x = 0.85 + i * 2.95;
      card(s, x, 2.05, 2.75, 1.72);
      s.addShape(pptx.ShapeType.ellipse, { x: x + 1.08, y: 2.2, w: 0.58, h: 0.58, fill: { color: C.paper }, line: { color: C.red, width: 1.5 } });
      txt(s, n, x + 1.08, 2.2, 0.58, 0.58, { fontSize: 17, color: C.red, fontFace: SERIF, align: 'center' });
      txt(s, t, x, 2.86, 2.75, 0.38, { fontSize: 16, bold: true, fontFace: SERIF, align: 'center', charSpacing: 6 });
      txt(s, d, x + 0.18, 3.24, 2.4, 0.48, { fontSize: 9.5, color: C.soft, align: 'center', valign: 'top', lineSpacingMultiple: 1.25 });
      if (i < 3) txt(s, '·', x + 2.75, 2.65, 0.2, 0.5, { fontSize: 22, color: C.red, align: 'center', bold: true });
    });
    card(s, 0.85, 4.05, 5.7, 2.5);
    txt(s, '建盏：为点茶而生的黑', 1.15, 4.25, 5, 0.4, { fontSize: 15, bold: true, fontFace: SERIF, charSpacing: 1 });
    [
      '兔毫 —— 盏黑纹褐，如兔毫丝缕，「茶色白，宜黑盏」',
      '油滴 —— 釉面银斑点点，如沸油溅雪，隐隐生辉',
      '曜变 —— 斑核周围晕彩变幻，宋人亦视为神品',
    ].forEach((t, i) => txt(s, `◦ ${t}`, 1.15, 4.78 + i * 0.52, 5.2, 0.42, { fontSize: 11, color: C.soft }));
    card(s, 6.75, 4.05, 5.7, 2.5);
    s.addShape(pptx.ShapeType.rect, { x: 6.75, y: 4.05, w: 5.7, h: 0.07, fill: { color: C.red }, line: { type: 'none' } });
    txt(s, '斗茶：宋人的胜负心', 7.05, 4.25, 5, 0.4, { fontSize: 15, bold: true, fontFace: SERIF, charSpacing: 1 });
    [
      '一斗汤色 —— 沫饽纯白为上，青白次之，黄白为下',
      '二斗水痕 —— 汤花贴盏久聚不散者胜，谓之「咬盏」',
      '胜负之间 —— 斗的不是茶，是手上功夫与心里静气',
    ].forEach((t, i) => txt(s, `◦ ${t}`, 7.05, 4.78 + i * 0.52, 5.2, 0.42, { fontSize: 11, color: C.soft }));
    num(s, 4);
  }

  // 5 焚香
  {
    const s = slide(); head(s, '贰 · 焚 香', '隔火熏香，静坐观烟');
    // 左侧香炉场景
    card(s, 0.85, 2.1, 3.6, 4.35, 'F2EBDC');
    // 烟气（细长三角模拟）
    s.addShape(pptx.ShapeType.triangle, { x: 2.42, y: 2.45, w: 0.3, h: 1.5, fill: { color: '9B968A', transparency: 70 }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.triangle, { x: 2.6, y: 2.6, w: 0.24, h: 1.3, fill: { color: '9B968A', transparency: 78 }, line: { type: 'none' } });
    // 炉盖、炉身、炉足
    s.addShape(pptx.ShapeType.trapezoid, { x: 2.28, y: 4.0, w: 0.75, h: 0.35, fill: { color: '4A4438' }, line: { type: 'none' }, rotate: 180 });
    s.addShape(pptx.ShapeType.ellipse, { x: 2.5, y: 3.85, w: 0.3, h: 0.2, fill: { color: '33302A' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 1.75, y: 4.3, w: 1.8, h: 1.05, fill: { color: '3E3A31' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 1.5, y: 4.42, w: 0.22, h: 0.5, fill: { color: '45413A' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 3.58, y: 4.42, w: 0.22, h: 0.5, fill: { color: '45413A' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.trapezoid, { x: 2.05, y: 5.25, w: 1.2, h: 0.25, fill: { color: '33302A' }, line: { type: 'none' } });
    txt(s, '博山炉影 · 隔火熏香', 0.85, 5.95, 3.6, 0.35, { fontSize: 10, color: C.faint, align: 'center', charSpacing: 3 });
    // 右侧卡片
    card(s, 4.85, 2.1, 7.6, 1.95);
    txt(s, '沉檀龙麝 · 香之四方', 5.15, 2.28, 6, 0.38, { fontSize: 15, bold: true, fontFace: SERIF, charSpacing: 1 });
    txt(s, '沉香 —— 香中君子，清远幽深，宋人最重      檀香 —— 温润醇和，宜冬日暖阁\n龙脑 —— 清凉醒神，多与他香和合          龙涎 —— 聚香定香，一两值千金', 5.15, 2.72, 7.1, 1.2, { fontSize: 11.5, color: C.soft, valign: 'top', lineSpacingMultiple: 1.5 });
    card(s, 4.85, 4.25, 7.6, 2.2);
    s.addShape(pptx.ShapeType.rect, { x: 4.85, y: 4.25, w: 7.6, h: 0.07, fill: { color: C.red }, line: { type: 'none' } });
    txt(s, '隔火之妙', 5.15, 4.45, 6, 0.38, { fontSize: 15, bold: true, fontFace: SERIF, charSpacing: 2 });
    txt(s, '宋人焚香不见明火：炭火埋灰，上覆银叶云母，香丸置于其上，只闻其味，不见其烟。火急则焦，火缓则散，恰在将燃未燃之间，香韵最足。', 5.15, 4.9, 7.0, 0.95, { fontSize: 11.5, color: C.soft, valign: 'top', lineSpacingMultiple: 1.4 });
    txt(s, '品香如品茶，急不得，也慢不得。', 5.15, 5.95, 7, 0.35, { fontSize: 12, color: C.red, fontFace: SERIF, charSpacing: 1 });
    num(s, 5);
  }

  // 6 插花
  {
    const s = slide(); head(s, '叁 · 插 花', '一瓶之微，可见四时');
    card(s, 0.85, 2.15, 4.7, 3.9);
    txt(s, '宋人瓶花三则', 1.15, 2.35, 4, 0.4, { fontSize: 15, bold: true, fontFace: SERIF, charSpacing: 2 });
    const rules = [
      ['简', '一枝两枝便足，多则俗。瓶花之妙，在于少而精。'],
      ['疏', '高下疏密，俯仰呼应，如画中之留白。'],
      ['意', '不求形似求意态，取其傲雪、凌波、出尘之姿。'],
    ];
    rules.forEach(([ch, d], i) => {
      const y = 2.95 + i * 1.05;
      txt(s, ch, 1.15, y, 0.75, 0.85, { fontSize: 30, color: C.red, fontFace: KAI, align: 'center' });
      txt(s, d, 2.05, y + 0.08, 3.3, 0.85, { fontSize: 10.5, color: C.soft, valign: 'top', lineSpacingMultiple: 1.3 });
    });
    // 时令花材表
    const rows = [
      ['时令', '花材', '花意', '宜配之器'],
      ['春', '海棠 · 蔷薇 · 牡丹', '富贵温柔', '青瓷胆瓶'],
      ['夏', '莲 · 栀子 · 茉莉', '清凉出尘', '铜觚 · 竹筒'],
      ['秋', '菊 · 桂 · 芙蓉', '疏朗高洁', '白瓷梅瓶'],
      ['冬', '梅 · 山茶 · 水仙', '凌寒傲骨', '黑釉小罐'],
    ];
    rows.forEach((row, ri) => {
      const y = 2.15 + ri * 0.78;
      s.addShape(pptx.ShapeType.rect, {
        x: 5.85, y, w: 6.6, h: 0.78,
        fill: { color: ri === 0 ? 'E4DAC5' : ri % 2 === 0 ? 'F1EADA' : 'FBF7EC' },
        line: { color: C.line, width: 0.5 },
      });
      const widths = [0.9, 2.5, 1.5, 1.7];
      let x = 5.85;
      row.forEach((cell, ci) => {
        txt(s, cell, x + 0.15, y + 0.2, widths[ci] - 0.3, 0.42, {
          fontSize: ri === 0 ? 10.5 : 11.5, bold: ri === 0 || ci === 0,
          color: ci === 0 ? C.ink : C.soft, fontFace: ci === 0 ? SERIF : BODY,
          charSpacing: ci === 0 ? 2 : 0,
        });
        x += widths[ci];
      });
    });
    takeaway(s, '宋人插花不问贵贱，贵在一双能看见时节的眼睛。', 6.25);
    num(s, 6);
  }

  // 7 挂画
  {
    const s = slide(); head(s, '叁 · 挂 画', '壁上千里，卧游之趣');
    // 左侧立轴写形
    card(s, 0.85, 2.1, 3.6, 4.35, 'F2EBDC');
    s.addShape(pptx.ShapeType.rect, { x: 1.6, y: 2.45, w: 2.1, h: 0.14, fill: { color: '4A4438' }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 1.75, y: 2.59, w: 1.8, h: 2.9, fill: { color: 'FAF5EA' }, line: { color: C.line, width: 0.75 } });
    s.addShape(pptx.ShapeType.triangle, { x: 1.85, y: 3.9, w: 1.6, h: 1.0, fill: { color: C.mtn, transparency: 65 }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.triangle, { x: 2.45, y: 4.3, w: 1.05, h: 0.75, fill: { color: '2B2B2B', transparency: 55 }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 3.15, y: 2.8, w: 0.26, h: 0.26, fill: { color: C.red }, line: { type: 'none' }, rotate: 2 });
    txt(s, '墨', 3.15, 2.8, 0.26, 0.26, { fontSize: 9, color: 'F8F1E6', fontFace: KAI, align: 'center' });
    s.addShape(pptx.ShapeType.rect, { x: 1.68, y: 5.49, w: 1.94, h: 0.16, fill: { color: '3A362D' }, line: { type: 'none' } });
    txt(s, '立轴形制 · 晴挂山水雨挂竹', 0.85, 5.95, 3.6, 0.35, { fontSize: 10, color: C.faint, align: 'center', charSpacing: 2 });
    // 右侧卡片
    card(s, 4.85, 2.1, 7.6, 1.95);
    txt(s, '挂轴三式', 5.15, 2.28, 6, 0.38, { fontSize: 15, bold: true, fontFace: SERIF, charSpacing: 2 });
    [
      '立轴 —— 高堂悬一轴，山水花鸟随季节更替',
      '手卷 —— 案头徐徐展，如沿江而行，移步换景',
      '册页 —— 一开一景，便于三五知己传观品题',
    ].forEach((t, i) => txt(s, `◦ ${t}`, 5.15, 2.75 + i * 0.42, 7.1, 0.36, { fontSize: 11.5, color: C.soft }));
    card(s, 4.85, 4.25, 7.6, 2.2);
    s.addShape(pptx.ShapeType.rect, { x: 4.85, y: 4.25, w: 7.6, h: 0.07, fill: { color: C.red }, line: { type: 'none' } });
    txt(s, '挂画之雅，在于「换」', 5.15, 4.45, 6, 0.38, { fontSize: 15, bold: true, fontFace: SERIF, charSpacing: 1 });
    txt(s, '宋人挂画从不一劳永逸：晴日挂山水，雨天挂墨竹；客至换名迹，独坐换小品。画因时、因人、因心境而换，壁上一尺之地，便是主人心境的晴雨表。', 5.15, 4.9, 7.0, 0.95, { fontSize: 11.5, color: C.soft, valign: 'top', lineSpacingMultiple: 1.4 });
    txt(s, '郭熙所谓「不下堂筵，坐穷泉壑」，正是卧游之意。', 5.15, 5.95, 7, 0.35, { fontSize: 12, color: C.red, fontFace: SERIF });
    num(s, 7);
  }

  // 8 宋式生活美学
  {
    const s = slide(); head(s, '肆 · 美 学', '四雅背后：简、淡、雅、静');
    const aes = [
      ['简', '删繁就简', '宋瓷无多花饰，瓶花不过两三枝。少，不是匮乏，而是把余地留给想象。'],
      ['淡', '平淡天真', '汤色贵白、香韵贵幽、画境贵远。绚烂之极归于平淡，是宋人审美的底色。'],
      ['雅', '雅俗之辨', '雅不在器物贵贱，而在用心与否。亲手点一盏茶，便胜满桌珍馐。'],
      ['静', '静观自得', '点茶候汤、隔火听香，都要时间。慢下来，心才装得下山水与花香。'],
    ];
    aes.forEach(([ch, t, d], i) => {
      const x = 0.85 + i * 2.95;
      card(s, x, 2.2, 2.75, 3.6);
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.86, y: 2.5, w: 1.05, h: 1.05, fill: { color: 'F3E9DC' }, line: { color: C.red, width: 1.5 } });
      txt(s, ch, x + 0.86, 2.5, 1.05, 1.05, { fontSize: 34, fontFace: KAI, color: C.ink, align: 'center' });
      txt(s, t, x, 3.75, 2.75, 0.4, { fontSize: 14.5, bold: true, fontFace: SERIF, align: 'center', charSpacing: 4 });
      txt(s, d, x + 0.3, 4.25, 2.15, 1.4, { fontSize: 10, color: C.soft, valign: 'top', lineSpacingMultiple: 1.35 });
    });
    takeaway(s, '四雅不是复古的表演，而是一套安顿身心的生活秩序。', 6.2);
    num(s, 8);
  }

  // 9 当代实践
  {
    const s = slide(); head(s, '肆 · 实 践', '今人如何重拾雅趣');
    const items = [
      ['一', '晨起一盏茶', '不必宋式点茶，一只素杯、三分钟专心冲泡，便是一天的定场诗。'],
      ['二', '案头一支香', '读书写字前焚一小段线香，以香气为界，把琐事关在门外。'],
      ['三', '每周一枝花', '应季而取，一枝即可。看它在瓶中开落，便是看四时流转。'],
      ['四', '家中一面「换画墙」', '留一面白墙，字画、照片、孩子的涂鸦轮流上墙，让家常换常新。'],
      ['五', '以茶叙代饭局', '约三两好友，不劝酒、不劝菜，一壶茶、一炉香，清谈半日。'],
    ];
    items.forEach(([n, t, d], i) => {
      const y = 2.0 + i * 0.82;
      card(s, 0.85, y, 10.6, 0.7);
      s.addShape(pptx.ShapeType.rect, { x: 1.05, y: y + 0.11, w: 0.48, h: 0.48, fill: { color: C.red }, line: { type: 'none' } });
      txt(s, n, 1.05, y + 0.11, 0.48, 0.48, { fontSize: 15, color: 'F8F1E6', fontFace: SERIF, align: 'center' });
      txt(s, t, 1.75, y + 0.08, 3.3, 0.54, { fontSize: 14.5, bold: true, fontFace: SERIF, charSpacing: 1 });
      txt(s, d, 5.15, y + 0.08, 6.1, 0.54, { fontSize: 11, color: C.soft });
    });
    // 右侧竖排点缀
    txt(s, vertical('雅事不必远求'), 11.85, 2.1, 0.55, 3.6, { fontSize: 15, fontFace: KAI, color: 'B5A88D', align: 'center', lineSpacingMultiple: 1.5 });
    takeaway(s, '雅，从来不是花钱买回来的，而是肯为日常多花一点心思。', 6.35);
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    s.addShape(pptx.ShapeType.ellipse, { x: -1.8, y: -1.6, w: 4.4, h: 4.4, fill: { color: 'D8CDBC', transparency: 50 }, line: { type: 'none' } });
    mountains(s, 6.05);
    // 竖排诗句（原创）
    txt(s, vertical('一炉烟暖一瓯春'), 7.6, 1.15, 1.1, 3.9, { fontSize: 34, fontFace: KAI, align: 'center', lineSpacingMultiple: 1.25 });
    txt(s, vertical('满室青山赠与君'), 6.25, 1.15, 1.1, 3.9, { fontSize: 34, fontFace: KAI, align: 'center', lineSpacingMultiple: 1.25 });
    // 落款
    txt(s, vertical('文渊阁主理人沈墨白谨识'), 5.2, 1.35, 0.5, 2.9, { fontSize: 12, fontFace: SERIF, color: C.soft, align: 'center', lineSpacingMultiple: 1.5 });
    seal(s, '文渊之印', 4.55, 1.5, 0.62);
    txt(s, '丙午年冬月 · 文渊阁夜话', 0.85, 5.1, 5, 0.35, { fontSize: 11, color: C.faint, charSpacing: 3, fontFace: SERIF });
    txt(s, '感谢聆听 · 愿君案头常有花，杯中常有茶', 0.85, 5.6, 11.6, 0.5, { fontSize: 17, color: C.red, fontFace: SERIF, charSpacing: 2 });
    num(s, 10);
  }

  return pptx;
}
