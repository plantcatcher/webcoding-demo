// 构成主义研究所 · 基础构成工作坊 PPTX（10 页，包豪斯/构成主义风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'F2EDE0', ink: '111111', red: 'D32F2F', blue: '1E5AA8',
  yellow: 'F0B429', muted: '5C5748', cream: 'FFFFFF',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '设计工作坊课程介绍';
  pptx.title = '基础构成工作坊 · 构成主义研究所';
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
  const box = (s, x, y, w, h, fill = C.paper) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { color: C.ink, width: 1.5 } });
  const solid = (s, x, y, w, h, fill) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { type: 'none' } });
  const circle = (s, x, y, d, fill) =>
    s.addShape(pptx.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color: fill }, line: { type: 'none' } });
  const tri = (s, x, y, w, h, fill, rot = 0) =>
    s.addShape(pptx.ShapeType.triangle, { x, y, w, h, fill: { color: fill }, line: { type: 'none' }, rotate: rot });
  const eyebrow = (s, label) => {
    solid(s, 0.72, 0.52, 0.55, 0.24, C.red);
    txt(s, label, 1.45, 0.42, 10, 0.35, { fontSize: 12, color: C.ink, charSpacing: 3, bold: true });
  };
  const head = (s, label, title) => { eyebrow(s, label); txt(s, title, 0.75, 0.85, 11.8, 0.75, { fontSize: 30, bold: true }); };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: C.muted, align: 'right' });

  // 1 封面
  {
    const s = slide();
    // 右侧几何构成
    circle(s, 8.6, 0.9, 3.4, C.red);
    tri(s, 7.2, 4.3, 2.6, 2.3, C.blue);
    solid(s, 10.4, 4.5, 1.9, 1.9, C.yellow);
    s.addShape(pptx.ShapeType.ellipse, { x: 6.5, y: 1.1, w: 1.05, h: 1.05, fill: { type: 'none' }, line: { color: C.ink, width: 7 } });
    s.addShape(pptx.ShapeType.rect, { x: 8.6, y: 3.35, w: 2.6, h: 0.18, fill: { color: C.ink }, rotate: -45, line: { type: 'none' } });
    // 半圆（黑，用上半圆形状模拟）
    s.addShape(pptx.ShapeType.pie, { x: 7.6, y: 6.35, w: 1.2, h: 1.2, fill: { color: C.ink }, line: { type: 'none' } });
    // 品牌区
    solid(s, 0.75, 0.6, 0.32, 0.32, C.ink);
    circle(s, 1.0, 0.85, 0.15, C.red);
    txt(s, '构成主义研究所  INSTITUT FÜR KOMPOSITION', 1.4, 0.55, 7, 0.4, { fontSize: 14, bold: true });
    txt(s, 'GRUNDKURS · 基础课程系列 2026 春季', 0.75, 1.75, 8, 0.35, { fontSize: 12, color: C.blue, charSpacing: 4, bold: true });
    s.addText([
      { text: '基础构成', options: { color: C.ink, breakLine: true } },
      { text: '工作坊', options: { color: C.red } },
    ], { x: 0.75, y: 2.2, w: 7.5, h: 2.3, fontSize: 54, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0, lineSpacing: 62 });
    txt(s, '圆、三角、方 —— 从一个点开始，重建你对形式的全部理解', 0.75, 4.6, 8, 0.4, { fontSize: 15 });
    solid(s, 0.75, 5.35, 6.9, 0.035, C.ink);
    [['课程周期', '4 周 · 48 课时'], ['面向人群', '设计零基础'], ['开课时间', '2026.03.07']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 2.4, 5.55, 2.2, 0.3, { fontSize: 10.5, color: C.muted, bold: true });
      txt(s, v, 0.75 + i * 2.4, 5.9, 2.3, 0.4, { fontSize: 15, bold: true });
    });
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide(); head(s, 'INHALT · 目录', '四次课，四个关键词');
    // 角落几何装饰
    solid(s, 12.35, 0, 0.98, 0.98, C.red);
    circle(s, 12.63, 6.8, 1.4, C.blue); // 圆心在右下角外，呈现四分之一圆
    const items = [
      ['01', '什么是构成', '三种基本形与它们的性格', 'c'],
      ['02', '形式追随功能', '工作坊的立场与方法', 't'],
      ['03', '四周课程与练习', '形态、色彩、网格、综合', 's'],
      ['04', '导师与报名', '谁来教、怎么学、如何加入', 'r'],
    ];
    items.forEach(([n, t, d, shp], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.1 + Math.floor(i / 2) * 2.25;
      box(s, x, y, 5.75, 2.0);
      if (shp === 'c') circle(s, x + 0.4, y + 0.72, 0.55, C.red);
      else if (shp === 't') tri(s, x + 0.4, y + 0.68, 0.58, 0.52, C.blue);
      else if (shp === 's') solid(s, x + 0.4, y + 0.72, 0.55, 0.55, C.yellow);
      else s.addShape(pptx.ShapeType.ellipse, { x: x + 0.4, y: y + 0.72, w: 0.55, h: 0.55, fill: { type: 'none' }, line: { color: C.ink, width: 4 } });
      txt(s, n, x + 1.15, y + 0.55, 1.1, 0.8, { fontSize: 34, bold: true, fontFace: 'Arial' });
      txt(s, t, x + 2.25, y + 0.5, 3.4, 0.5, { fontSize: 19, bold: true });
      txt(s, d, x + 2.25, y + 1.1, 3.4, 0.4, { fontSize: 12, color: C.muted });
    });
    num(s, 2);
  }

  // 3 什么是构成
  {
    const s = slide(); head(s, '01 / FORM · 形态', '一切形式，都可以还原为三种基本形');
    const cards = [
      { shape: 'c', color: C.red, name: '圆形', lat: 'KREIS', temper: '完整 · 循环 · 永恒', tc: C.red, d: '没有起点也没有终点，视线沿着边缘不停转动。圆是太阳、是瞳孔、是句号 —— 版面中的注意力磁石。' },
      { shape: 't', color: C.blue, name: '三角形', lat: 'DREIECK', temper: '方向 · 动势 · 张力', tc: C.blue, d: '三个顶点永远指向某处。三角是箭头、是山峰、是感叹 —— 版面中最不安分、最有行动感的角色。' },
      { shape: 's', color: C.yellow, name: '正方形', lat: 'QUADRAT', temper: '稳定 · 秩序 · 理性', tc: 'B07F10', d: '四边相等、四角垂直，像一张平放的桌子。方是网格、是建筑、是逗号 —— 版面中最可靠的结构骨架。' },
    ];
    cards.forEach((c, i) => {
      const x = 0.75 + i * 4.05;
      box(s, x, 1.95, 3.8, 4.55);
      if (c.shape === 'c') circle(s, x + 1.32, 2.3, 1.15, c.color);
      else if (c.shape === 't') tri(s, x + 1.28, 2.28, 1.24, 1.12, c.color);
      else solid(s, x + 1.38, 2.32, 1.05, 1.05, c.color);
      txt(s, `${c.name}  ${c.lat}`, x + 0.3, 3.7, 3.2, 0.45, { fontSize: 17, bold: true });
      txt(s, c.temper, x + 0.3, 4.2, 3.2, 0.35, { fontSize: 12.5, bold: true, color: c.tc, charSpacing: 2 });
      solid(s, x + 0.3, 4.62, 3.2, 0.025, C.ink);
      txt(s, c.d, x + 0.3, 4.8, 3.2, 1.5, { fontSize: 11.5, color: C.muted, valign: 'top', lineSpacing: 19 });
    });
    num(s, 3);
  }

  // 4 工作坊理念
  {
    const s = slide();
    // 右侧几何构成
    circle(s, 8.9, 0.7, 2.9, C.red);
    solid(s, 8.0, 4.7, 1.7, 1.7, C.yellow);
    tri(s, 10.3, 4.1, 2.3, 2.0, C.blue);
    s.addShape(pptx.ShapeType.rect, { x: 10.6, y: 1.0, w: 0.2, h: 3.6, fill: { color: C.ink }, rotate: 35, line: { type: 'none' } });
    txt(s, '02 / HALTUNG · 立场', 0.75, 0.85, 8, 0.35, { fontSize: 12, color: C.blue, charSpacing: 4, bold: true });
    txt(s, '「', 0.55, 1.3, 1.2, 1.2, { fontSize: 66, bold: true, color: C.red });
    s.addText([
      { text: '形式', options: { color: C.ink } },
      { text: '追随', options: { color: C.ink, highlight: C.yellow } },
      { text: '功能', options: { color: C.ink } },
    ], { x: 1.6, y: 1.7, w: 8, h: 1.4, fontSize: 52, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, 'FORM FOLLOWS FUNCTION', 1.65, 3.25, 8, 0.4, { fontSize: 14, color: C.muted, charSpacing: 7, bold: true, fontFace: 'Arial' });
    const notes = [
      ['c', C.red, '不装饰 —— 每一个形都回答「你在这里做什么」'],
      ['t', C.blue, '不设限 —— 几何是全世界的通用语言'],
      ['y', C.yellow, '不空洞 —— 美来自精确，而非堆砌'],
    ];
    notes.forEach(([shp, col, t], i) => {
      const y = 4.15 + i * 0.62;
      if (shp === 'c') circle(s, 1.65, y + 0.1, 0.24, col);
      else if (shp === 't') tri(s, 1.65, y + 0.1, 0.26, 0.23, col);
      else circle(s, 1.65, y + 0.1, 0.24, col);
      txt(s, t, 2.1, y, 8.5, 0.45, { fontSize: 14.5, bold: false });
    });
    txt(s, '这句话是一百年前那场设计革命的起点，也是本工作坊全部练习的唯一评判标准。', 1.65, 6.25, 9, 0.4, { fontSize: 12, color: C.muted });
    num(s, 4);
  }

  // 5 课程结构
  {
    const s = slide(); head(s, '03 / LEHRPLAN · 教学计划', '四周课程结构');
    const weeks = [
      ['W1', '形态', 'FORM', C.red, '点线面的关系训练；用圆、三角、方做 20 组黑白构成小品，学会「少即是多」的取舍。', '产出：构成小品册 × 20'],
      ['W2', '色彩', 'FARBE', C.blue, '三原色的性格与克制；限色海报练习 —— 只允许使用红、蓝、黄、黑四色完成一张海报。', '产出：限色海报 × 2'],
      ['W3', '网格', 'RASTER', C.yellow, '网格是看不见的几何；拆解经典版式，用 8 栏网格重排一份混乱的真实文案。', '产出：网格版式 × 3'],
      ['W4', '综合', 'SYNTHESE', C.ink, '形态、色彩、网格三线合一；自由选题结课创作，全体评议、公开展览。', '产出：结课作品 × 1 + 展览'],
    ];
    weeks.forEach(([wk, name, lat, col, d, out], i) => {
      const x = 0.75 + i * 3.0;
      box(s, x, 1.95, 2.8, 4.6);
      solid(s, x, 1.95, 2.8, 1.25, col);
      const hc = col === C.yellow ? C.ink : C.paper;
      txt(s, wk, x + 0.25, 2.12, 2, 0.3, { fontSize: 11, color: hc, charSpacing: 3, bold: true, fontFace: 'Arial' });
      txt(s, name, x + 0.25, 2.38, 2.3, 0.55, { fontSize: 24, bold: true, color: hc });
      txt(s, lat, x + 0.25, 2.9, 2, 0.25, { fontSize: 9, color: hc, charSpacing: 3, fontFace: 'Arial' });
      txt(s, d, x + 0.25, 3.4, 2.3, 2.2, { fontSize: 11.5, color: C.muted, valign: 'top', lineSpacing: 19 });
      solid(s, x + 0.25, 5.72, 2.3, 0.025, C.ink);
      txt(s, out, x + 0.25, 5.85, 2.35, 0.55, { fontSize: 11, bold: true, valign: 'top' });
    });
    num(s, 5);
  }

  // 6 教学方法
  {
    const s = slide(); head(s, '03 / METHODE · 方法', '做中学：练习 · 评议 · 重构');
    const steps = [
      ['01', '练习', 'ÜBUNG', C.red, '当堂限时命题创作，手比脑先动。禁止参考任何现成作品，只允许参考基本形。'],
      ['02', '评议', 'KRITIK', C.blue, '作品贴满整面墙，逐张公开评议。只说画面本身，不说「我喜欢」或「我不喜欢」。'],
      ['03', '重构', 'UMBAU', C.yellow, '带着评议意见当场推翻重来。第二稿必须删掉第一稿里最得意的一个元素。'],
    ];
    steps.forEach(([n, name, lat, col, d], i) => {
      const x = 0.75 + i * 4.05;
      box(s, x, 2.0, 3.5, 3.1);
      circle(s, x + 1.32, 2.3, 0.85, col);
      txt(s, n, x + 1.32, 2.3, 0.85, 0.85, { fontSize: 20, bold: true, color: col === C.yellow ? C.ink : C.paper, align: 'center', fontFace: 'Arial' });
      txt(s, `${name}  ${lat}`, x, 3.35, 3.5, 0.45, { fontSize: 17, bold: true, align: 'center' });
      txt(s, d, x + 0.3, 3.95, 2.9, 1.0, { fontSize: 11.5, color: C.muted, valign: 'top', lineSpacing: 18 });
      if (i < 2) {
        // 黑色几何箭头
        solid(s, x + 3.58, 3.3, 0.32, 0.09, C.ink);
        tri(s, x + 3.85, 3.16, 0.3, 0.36, C.ink, 90);
      }
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 5.6, w: 0.14, h: 0.8, fill: { color: C.red }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 0.89, y: 5.6, w: 11.66, h: 0.8, fill: { color: 'F5E3DC' }, line: { type: 'none' } });
    txt(s, '→ 一个循环 90 分钟。四周下来，每位学员平均经历 16 次完整的推翻与重建。', 1.2, 5.75, 11, 0.5, { fontSize: 14.5 });
    num(s, 6);
  }

  // 7 学员作品方向
  {
    const s = slide(); head(s, '03 / PROJEKTE · 练习项目', '四类练习，四个方向');
    solid(s, 12.45, 6.6, 0.88, 0.9, C.blue);
    const projs = [
      ['海报构成', '用三种基本形完成活动海报，训练视觉层级与留白。', '第 1–2 周', (x0) => {
        circle(s, x0 + 0.35, 2.35, 0.75, C.red);
        tri(s, x0 + 1.35, 2.42, 0.68, 0.6, C.blue);
        solid(s, x0 + 1.0, 3.2, 0.42, 0.42, C.yellow);
      }],
      ['字体与字标', '几何造字练习，为虚构品牌设计一套字母字标。', '第 2–3 周', (x0) => {
        txt(s, 'A', x0 + 0.3, 2.2, 1.0, 1.15, { fontSize: 54, bold: true, fontFace: 'Arial' });
        circle(s, x0 + 1.5, 2.85, 0.5, C.red);
      }],
      ['立体构成', '纸材立体模型，把平面构成翻译成空间构成。', '第 3 周', (x0) => {
        s.addShape(pptx.ShapeType.rect, { x: x0 + 0.3, y: 2.5, w: 0.62, h: 0.62, fill: { color: C.yellow }, rotate: 12, line: { type: 'none' } });
        circle(s, x0 + 1.1, 2.85, 0.52, C.red);
        tri(s, x0 + 1.7, 2.45, 0.62, 0.58, C.blue);
      }],
      ['摄影蒙太奇', '剪切与拼贴日常照片，练习解构与重新叙事。', '第 4 周', (x0) => {
        s.addShape(pptx.ShapeType.rect, { x: x0 + 0.28, y: 2.42, w: 0.85, h: 0.62, fill: { color: C.ink }, rotate: -7, line: { type: 'none' } });
        s.addShape(pptx.ShapeType.rect, { x: x0 + 1.05, y: 2.7, w: 0.72, h: 0.55, fill: { color: C.blue }, rotate: 5, line: { type: 'none' } });
        s.addShape(pptx.ShapeType.rect, { x: x0 + 1.72, y: 2.38, w: 0.68, h: 0.58, fill: { color: C.red }, rotate: -3, line: { type: 'none' } });
      }],
    ];
    projs.forEach(([name, d, tag, draw], i) => {
      const x = 0.75 + i * 3.0;
      box(s, x, 1.95, 2.8, 4.55);
      draw(x);
      solid(s, x, 3.72, 2.8, 0.028, C.ink);
      txt(s, name, x + 0.25, 3.9, 2.3, 0.45, { fontSize: 16, bold: true });
      txt(s, d, x + 0.25, 4.4, 2.3, 1.1, { fontSize: 11.5, color: C.muted, valign: 'top', lineSpacing: 18 });
      txt(s, tag, x + 0.25, 5.85, 1.6, 0.35, { fontSize: 10, bold: true, color: C.paper, fill: { color: C.ink }, align: 'center' });
    });
    num(s, 7);
  }

  // 8 导师
  {
    const s = slide(); head(s, '04 / MEISTER · 导师', '三位主讲导师');
    const team = [
      ['陆 之衡', '形态课程主讲', '平面设计教育者，曾任柏林某设计学院访问讲师，研究基础形态教学十二年，坚信「手感比理论先到位」。', 'c'],
      ['白 羽纶', '色彩课程主讲', '视觉传达设计师，专注限色印刷与海报系统，作品三次入选国际海报三年展，上课只带四支马克笔。', 't'],
      ['陈 方隅', '网格与综合主讲', '编辑设计师出身，为多家出版社建立版式网格系统，擅长把混乱的信息排成呼吸顺畅的版面。', 's'],
    ];
    team.forEach(([name, role, bio, shp], i) => {
      const x = 0.75 + i * 4.05;
      box(s, x, 1.95, 3.8, 4.35);
      const cx = x + 1.45, cy = 2.25, sz = 0.95;
      if (shp === 'c') {
        solid(s, cx, cy, sz, sz, C.red);
        circle(s, cx + sz * 0.24, cy + sz * 0.24, sz * 0.52, C.paper);
      } else if (shp === 't') {
        circle(s, cx, cy, sz, C.blue);
        tri(s, cx + sz * 0.28, cy + sz * 0.26, sz * 0.44, sz * 0.4, C.paper);
      } else {
        solid(s, cx, cy, sz, sz, C.yellow);
        solid(s, cx + sz * 0.24, cy + sz * 0.24, sz * 0.52, sz * 0.52, C.ink);
      }
      txt(s, name, x, 3.4, 3.8, 0.45, { fontSize: 18, bold: true, align: 'center' });
      txt(s, role, x, 3.88, 3.8, 0.35, { fontSize: 11, color: C.muted, align: 'center', bold: true, charSpacing: 1 });
      txt(s, bio, x + 0.3, 4.4, 3.2, 1.7, { fontSize: 11.5, color: C.muted, valign: 'top', lineSpacing: 18 });
    });
    txt(s, '另有两位助教全程随堂 · 师生比 1 : 6 · 每位学员每周一次一对一评议', 0.75, 6.6, 11.8, 0.4, { fontSize: 12, color: C.muted, align: 'center' });
    num(s, 8);
  }

  // 9 报名信息
  {
    const s = slide(); head(s, '04 / ANMELDUNG · 报名', '2026 春季班 · 限额 24 人');
    tri(s, 11.6, 0.9, 1.4, 1.2, C.red);
    s.addShape(pptx.ShapeType.ellipse, { x: 10.35, y: 1.35, w: 0.62, h: 0.62, fill: { type: 'none' }, line: { color: C.ink, width: 4 } });
    const items = [
      ['c', '开课时间', '2026 年 3 月 7 日 — 3 月 29 日', '每周六、日 09:30–16:30 · 共 4 个全天'],
      ['t', '上课地点', '构成主义研究所 · 二层大厅', '城南纺织旧厂区 B7 栋（地铁 4 号线织造站）'],
      ['s', '课程费用', '¥ 2,400 / 人', '含全部纸张、颜料与印刷材料费 · 学生凭证明 8 折'],
      ['k', '报名方式', '官网预约 → 到店面谈 15 分钟', 'kurs@komposition.example · 3 月 1 日截止'],
    ];
    items.forEach(([shp, k, v, d], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 1.95 + Math.floor(i / 2) * 1.9;
      box(s, x, y, 5.75, 1.7);
      if (shp === 'c') circle(s, x + 0.35, y + 0.28, 0.5, C.red);
      else if (shp === 't') tri(s, x + 0.35, y + 0.26, 0.52, 0.46, C.blue);
      else if (shp === 's') solid(s, x + 0.35, y + 0.28, 0.5, 0.5, C.yellow);
      else s.addShape(pptx.ShapeType.rect, { x: x + 0.42, y: y + 0.33, w: 0.38, h: 0.38, fill: { color: C.ink }, rotate: 45, line: { type: 'none' } });
      txt(s, k, x + 1.1, y + 0.2, 4.4, 0.3, { fontSize: 11, color: C.muted, bold: true, charSpacing: 1 });
      txt(s, v, x + 1.1, y + 0.52, 4.5, 0.45, { fontSize: 16, bold: true });
      txt(s, d, x + 1.1, y + 1.02, 4.5, 0.5, { fontSize: 11, color: C.muted, valign: 'top' });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 5.85, w: 0.14, h: 0.75, fill: { color: C.red }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 0.89, y: 5.85, w: 11.66, h: 0.75, fill: { color: 'F5E3DC' }, line: { type: 'none' } });
    txt(s, '→ 无需任何基础，但需要完整出席四个周末。缺席一次，循环就断了。', 1.2, 5.98, 11, 0.5, { fontSize: 14.5 });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    // 右侧几何收尾构成
    circle(s, 8.8, 1.0, 2.9, C.red);
    tri(s, 7.4, 4.35, 2.4, 2.1, C.blue);
    solid(s, 10.3, 4.6, 1.75, 1.75, C.yellow);
    s.addShape(pptx.ShapeType.ellipse, { x: 6.55, y: 1.25, w: 1.0, h: 1.0, fill: { type: 'none' }, line: { color: C.ink, width: 6 } });
    s.addShape(pptx.ShapeType.rect, { x: 8.7, y: 3.6, w: 2.4, h: 0.16, fill: { color: C.ink }, rotate: -45, line: { type: 'none' } });
    txt(s, 'SCHLUSS · 结语', 0.75, 1.0, 8, 0.35, { fontSize: 12, color: C.blue, charSpacing: 4, bold: true });
    s.addText([
      { text: '艺术与技术的', options: { color: C.ink } },
      { text: '新统一', options: { color: C.red } },
    ], { x: 0.75, y: 1.6, w: 7.5, h: 1.3, fontSize: 44, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, 'THE NEW UNITY OF ART AND TECHNOLOGY —— 下一个春天，从一张白纸和三个几何形开始。', 0.75, 3.1, 7.2, 0.7, { fontSize: 13, color: C.muted, lineSpacing: 20 });
    solid(s, 0.75, 4.15, 6.9, 0.035, C.ink);
    [['课程咨询', 'kurs@komposition.example'], ['研究所地址', '城南纺织旧厂区 B7 栋'], ['官方网站', 'komposition.example']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 2.4, 4.35, 2.3, 0.3, { fontSize: 10.5, color: C.muted, bold: true });
      txt(s, v, 0.75 + i * 2.4, 4.7, 2.4, 0.55, { fontSize: 12.5, bold: true, valign: 'top' });
    });
    txt(s, '构成主义研究所 · 基础构成工作坊 · 期待在教室里见到你', 0.75, 6.15, 7.5, 0.4, { fontSize: 13.5, bold: true, charSpacing: 1 });
    num(s, 10);
  }

  return pptx;
}
