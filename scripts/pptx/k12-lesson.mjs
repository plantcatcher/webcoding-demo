// 观潮 · 小学语文 K12 教学课件 PPTX（10 页，童趣课堂风）
import PptxGenJS from 'pptxgenjs';

const C = {
  cream: 'FFF9EF', ink: '3D3A35', muted: '8A7F6E',
  orange: 'FF8C42', orangeDeep: 'F06F1F', orangeSoft: 'FFE9D6',
  blue: '4DABF7', blueDeep: '2B8FE0', blueSoft: 'E3F2FD',
  green: '8CE99A', greenDeep: '3FAE5E', greenSoft: 'E8F9EC',
  yellow: 'FFD43B', pink: 'FFB3C1', line: 'F0E2CD', white: 'FFFFFF',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '小学语文教学课件';
  pptx.title = '观潮 · 四年级语文课件';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN',
  };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.cream };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei',
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const card = (s, x, y, w, h, fill = C.white, radius = 0.25) =>
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, rectRadius: radius,
      fill: { color: fill }, line: { color: C.line, width: 1.5 },
    });
  // 虚线边框卡（贴纸感）
  const dashCard = (s, x, y, w, h, borderColor, fill = C.white, radius = 0.25) =>
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, rectRadius: radius,
      fill: { color: fill }, line: { color: borderColor, width: 1.5, dashType: 'dash' },
    });
  const eyebrow = (s, label) => {
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 0.42, w: 0.28 + label.length * 0.19, h: 0.38, rectRadius: 0.19,
      fill: { color: C.orangeSoft }, line: { color: C.orange, width: 1, dashType: 'dash' },
    });
    txt(s, label, 0.7, 0.42, 0.28 + label.length * 0.19, 0.38, { fontSize: 11, color: C.orangeDeep, bold: true, align: 'center' });
  };
  const head = (s, label, title) => { eyebrow(s, label); txt(s, title, 0.7, 0.88, 11.9, 0.7, { fontSize: 28, bold: true }); };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.0, 7.05, 1.0, 0.25, { fontSize: 9, color: 'D5BFA0', bold: true, align: 'right' });
  // 小星星
  const star = (s, x, y, size, color) =>
    s.addShape(pptx.ShapeType.star5, { x, y, w: size, h: size, fill: { color }, line: { type: 'none' } });
  // 太阳
  const sun = (s, x, y, size) => {
    s.addShape(pptx.ShapeType.ellipse, { x, y, w: size, h: size, fill: { color: C.yellow }, line: { color: 'FFB43C', width: 1.5, dashType: 'dash' } });
    s.addShape(pptx.ShapeType.ellipse, { x: x + size * 0.18, y: y + size * 0.15, w: size * 0.5, h: size * 0.42, fill: { color: 'FFF2C4' }, line: { type: 'none' } });
  };
  // 云朵（三圆组合）
  const cloud = (s, x, y, scale = 1) => {
    s.addShape(pptx.ShapeType.ellipse, { x, y: y + 0.18 * scale, w: 0.75 * scale, h: 0.5 * scale, fill: { color: C.white }, line: { color: 'D6E8FA', width: 1 } });
    s.addShape(pptx.ShapeType.ellipse, { x: x + 0.42 * scale, y, w: 0.95 * scale, h: 0.68 * scale, fill: { color: C.white }, line: { color: 'D6E8FA', width: 1 } });
    s.addShape(pptx.ShapeType.ellipse, { x: x + 1.05 * scale, y: y + 0.22 * scale, w: 0.7 * scale, h: 0.46 * scale, fill: { color: C.white }, line: { color: 'D6E8FA', width: 1 } });
  };
  // 提示胶囊条
  const tipBar = (s, text, y = 6.35) => {
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y, w: 11.9, h: 0.55, rectRadius: 0.28,
      fill: { color: C.blueSoft }, line: { color: C.blue, width: 1, dashType: 'dash' },
    });
    txt(s, text, 0.95, y + 0.06, 11.5, 0.42, { fontSize: 13, color: C.blueDeep });
  };

  // 1 封面
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.cream } });
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 5.9, w: 13.333, h: 1.6, fill: { color: 'E9F5FF' }, line: { type: 'none' } });
    sun(s, 0.9, 0.7, 1.3);
    cloud(s, 9.6, 0.8, 1.1);
    cloud(s, 7.6, 1.6, 0.65);
    cloud(s, 10.9, 5.6, 0.8);
    star(s, 2.6, 1.1, 0.32, C.pink);
    star(s, 8.6, 0.55, 0.26, C.yellow);
    star(s, 1.1, 5.7, 0.28, C.green);
    // 品牌
    s.addShape(pptx.ShapeType.roundRect, { x: 0.7, y: 0.6, w: 0.5, h: 0.5, rectRadius: 0.14, fill: { color: C.orange }, line: { type: 'none' } });
    txt(s, '语', 0.7, 0.6, 0.5, 0.5, { fontSize: 20, bold: true, color: C.white, align: 'center' });
    txt(s, '小小语文课堂  HAPPY CHINESE CLASS', 1.35, 0.67, 6, 0.36, { fontSize: 13, bold: true });
    // 单元胶囊
    s.addShape(pptx.ShapeType.roundRect, { x: 0.7, y: 2.15, w: 3.7, h: 0.45, rectRadius: 0.22, fill: { color: C.blueSoft }, line: { color: C.blue, width: 1, dashType: 'dash' } });
    txt(s, '人教版 · 四年级上册 · 第一单元', 0.7, 2.15, 3.7, 0.45, { fontSize: 12, bold: true, color: C.blueDeep, align: 'center' });
    // 观潮两个色块大字
    s.addShape(pptx.ShapeType.roundRect, { x: 0.75, y: 2.85, w: 2.05, h: 2.05, rectRadius: 0.35, fill: { color: C.orange }, line: { type: 'none' }, rotate: -3 });
    txt(s, '观', 0.75, 2.85, 2.05, 2.05, { fontSize: 88, bold: true, color: C.white, align: 'center', rotate: -3 });
    s.addShape(pptx.ShapeType.roundRect, { x: 3.05, y: 2.85, w: 2.05, h: 2.05, rectRadius: 0.35, fill: { color: C.blue }, line: { type: 'none' }, rotate: 2.5 });
    txt(s, '潮', 3.05, 2.85, 2.05, 2.05, { fontSize: 88, bold: true, color: C.white, align: 'center', rotate: 2.5 });
    txt(s, '天下第一潮 · 钱塘江大潮的奇妙景象', 5.5, 3.4, 6.8, 0.5, { fontSize: 19, color: C.muted });
    txt(s, '主讲老师：陈老师', 5.5, 4.05, 6, 0.4, { fontSize: 15, bold: true, color: C.orangeDeep });
    // 底部信息
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 6.35, w: 5.8, h: 0, line: { color: 'E8D3B3', width: 1.5, dashType: 'dash' } });
    [['授课年级', '四年级'], ['学科', '语文'], ['主讲老师', '陈老师']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 2.1, 6.5, 1.9, 0.28, { fontSize: 10, color: C.muted });
      txt(s, v, 0.75 + i * 2.1, 6.78, 1.9, 0.38, { fontSize: 16, bold: true, color: C.orangeDeep });
    });
    num(s, 1);
  }

  // 2 学习目标
  {
    const s = slide(); head(s, 'GOALS · 学习目标', '这节课，我们要学会什么？');
    const goals = [
      ['✏️', '识字写字', '会认「潮、据、堤」等 12 个生字，会写「潮、阔、滚」等 15 个字，读准多音字「薄」。', C.orangeSoft, C.orangeDeep],
      ['📖', '朗读感悟', '有感情地朗读课文，边读边想象画面，感受钱塘江大潮的壮观气势。', C.blueSoft, C.blueDeep],
      ['🌟', '积累表达', '学习作者按顺序、抓特点的观察方法，积累「人声鼎沸、山崩地裂」等好词。', C.greenSoft, C.greenDeep],
    ];
    goals.forEach(([icon, t, d, soft, deep], i) => {
      const x = 0.7 + i * 4.05;
      card(s, x, 1.95, 3.8, 3.7, C.white, 0.35);
      s.addShape(pptx.ShapeType.ellipse, { x: x + 1.45, y: 2.3, w: 0.95, h: 0.95, fill: { color: soft }, line: { color: deep, width: 1, dashType: 'dash' } });
      txt(s, icon, x + 1.45, 2.3, 0.95, 0.95, { fontSize: 26, align: 'center' });
      txt(s, t, x + 0.3, 3.45, 3.2, 0.5, { fontSize: 20, bold: true, color: deep, align: 'center' });
      txt(s, d, x + 0.4, 4.1, 3.0, 1.4, { fontSize: 12, color: C.muted, align: 'center', valign: 'top' });
    });
    tipBar(s, '💡 小提示：带着问题读课文，收获会更大哦！');
    num(s, 2);
  }

  // 3 课前导入
  {
    const s = slide(); head(s, 'WARM-UP · 课前导入', '同学们，你见过大海吗？');
    dashCard(s, 0.7, 1.95, 4.7, 4.2, C.orange, C.orangeSoft, 0.35);
    txt(s, '想一想，说一说', 1.05, 2.25, 4, 0.45, { fontSize: 18, bold: true, color: C.orangeDeep });
    ['大海是什么颜色的？', '海浪拍打岸边是什么声音？', '如果海浪像一堵墙一样高，你会害怕还是兴奋？'].forEach((q, i) => {
      txt(s, `?  ${q}`, 1.05, 2.95 + i * 0.95, 4.1, 0.85, { fontSize: 14, valign: 'top' });
    });
    card(s, 5.7, 1.95, 6.9, 4.2, C.white, 0.35);
    s.addShape(pptx.ShapeType.roundRect, { x: 6.05, y: 2.25, w: 1.7, h: 0.4, rectRadius: 0.2, fill: { color: C.blue }, line: { type: 'none' } });
    txt(s, '情境小故事', 6.05, 2.25, 1.7, 0.4, { fontSize: 11, bold: true, color: C.white, align: 'center' });
    txt(s, '农历八月十八，海宁盐官镇的大堤上挤满了人。大家踮着脚、伸长脖子，望着江面 —— 因为今天，钱塘江大潮要来了！', 6.05, 2.95, 6.2, 1.4, { fontSize: 14, valign: 'top' });
    txt(s, '大潮到底有多壮观？让我们跟着课文一起去看看吧！', 6.05, 4.5, 6.2, 0.6, { fontSize: 14, bold: true, color: C.orangeDeep, valign: 'top' });
    // 海浪半圆
    for (let i = 0; i < 7; i++) {
      s.addShape(pptx.ShapeType.ellipse, { x: 5.7 + i * 1.0, y: 5.62, w: 1.05, h: 0.8, fill: { color: i % 2 ? C.blue : '9ED2FA' }, line: { type: 'none' } });
    }
    num(s, 3);
  }

  // 4 生字词学习
  {
    const s = slide(); head(s, 'NEW WORDS · 生字词', '生字宝宝来排队');
    const chars = [
      ['cháo', '潮', '潮水 观潮', '左右结构 · 三点水'],
      ['jù', '据', '据说 根据', '左右结构 · 提手旁'],
      ['dī', '堤', '大堤 堤岸', '左右结构 · 提土旁'],
      ['pàn', '盼', '盼望 期盼', '左右结构 · 目字旁'],
      ['gǔn', '滚', '滚动 翻滚', '左右结构 · 三点水'],
    ];
    chars.forEach(([py, ch, word, info], i) => {
      const x = 0.7 + i * 2.42;
      card(s, x, 1.95, 2.22, 3.55, C.white, 0.28);
      txt(s, py, x, 2.15, 2.22, 0.4, { fontSize: 15, bold: true, color: C.orangeDeep, align: 'center' });
      // 米字格：外框 + 十字虚线
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.36, y: 2.6, w: 1.5, h: 1.5, rectRadius: 0.1, fill: { color: 'FFFDF7' }, line: { color: 'D8B98A', width: 1.5, dashType: 'dash' } });
      s.addShape(pptx.ShapeType.line, { x: x + 1.11, y: 2.65, w: 0, h: 1.4, line: { color: 'F3DCC0', width: 1, dashType: 'dash' } });
      s.addShape(pptx.ShapeType.line, { x: x + 0.41, y: 3.35, w: 1.4, h: 0, line: { color: 'F3DCC0', width: 1, dashType: 'dash' } });
      txt(s, ch, x + 0.36, 2.6, 1.5, 1.5, { fontSize: 44, bold: true, align: 'center' });
      txt(s, word, x, 4.25, 2.22, 0.4, { fontSize: 13, bold: true, color: C.blueDeep, align: 'center' });
      txt(s, info, x, 4.7, 2.22, 0.35, { fontSize: 10, color: C.muted, align: 'center' });
    });
    // 好词积累胶囊条
    s.addShape(pptx.ShapeType.roundRect, { x: 0.7, y: 5.9, w: 11.9, h: 0.85, rectRadius: 0.42, fill: { color: C.greenSoft }, line: { color: C.greenDeep, width: 1.5, dashType: 'dash' } });
    s.addShape(pptx.ShapeType.roundRect, { x: 0.95, y: 6.12, w: 1.5, h: 0.42, rectRadius: 0.21, fill: { color: C.greenDeep }, line: { type: 'none' } });
    txt(s, '好词积累', 0.95, 6.12, 1.5, 0.42, { fontSize: 11, bold: true, color: C.white, align: 'center' });
    txt(s, '人声鼎沸    风平浪静    齐头并进    山崩地裂    漫天卷地', 2.65, 6.05, 9.7, 0.55, { fontSize: 16, bold: true, color: C.greenDeep });
    num(s, 4);
  }

  // 5 课文朗读
  {
    const s = slide(); head(s, 'READING · 课文朗读', '大声朗读，想象画面');
    card(s, 0.7, 1.95, 7.1, 4.5, C.white, 0.35);
    s.addShape(pptx.ShapeType.roundRect, { x: 1.05, y: 2.25, w: 2.2, h: 0.4, rectRadius: 0.2, fill: { color: C.orangeSoft }, line: { type: 'none' } });
    txt(s, '课文片段 · 潮来时', 1.05, 2.25, 2.2, 0.4, { fontSize: 11, bold: true, color: C.orangeDeep, align: 'center' });
    s.addText([
      { text: '午后一点左右，从远处传来隆隆的响声，好像闷雷滚动。顿时', options: { color: C.ink } },
      { text: '人声鼎沸', options: { color: C.blueDeep, bold: true } },
      { text: '，有人告诉我们，潮来了！我们踮着脚往东望去，江面还是', options: { color: C.ink } },
      { text: '风平浪静', options: { color: C.greenDeep, bold: true } },
      { text: '，看不出有什么变化。', options: { color: C.ink, breakLine: true } },
      { text: '过了一会儿，响声越来越大，只见东边水天相接的地方出现了一条白线，人群又沸腾起来。', options: { color: C.ink } },
    ], { x: 1.05, y: 2.95, w: 6.4, h: 3.2, fontSize: 14, fontFace: 'Microsoft YaHei', valign: 'top', lineSpacing: 30, margin: 0 });
    txt(s, '朗读小锦囊', 8.15, 2.0, 4, 0.5, { fontSize: 18, bold: true, color: C.blueDeep });
    const tips = [
      ['🔊', '声音越来越响', '「隆隆的响声」要读得低沉、由远及近'],
      ['🎵', '节奏越来越快', '潮来时语速加快，读出紧张与激动'],
      ['🧠', '脑子里的电影', '闭上眼睛，你「看」到了什么画面？'],
    ];
    tips.forEach(([icon, t, d], i) => {
      const y = 2.6 + i * 1.35;
      dashCard(s, 8.15, y, 4.45, 1.15, C.blue, C.blueSoft, 0.2);
      txt(s, icon, 8.35, y + 0.25, 0.6, 0.6, { fontSize: 20, align: 'center' });
      txt(s, t, 9.05, y + 0.12, 3.4, 0.4, { fontSize: 13, bold: true, color: C.blueDeep });
      txt(s, d, 9.05, y + 0.55, 3.4, 0.5, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    num(s, 5);
  }

  // 6 课文解析
  {
    const s = slide(); head(s, 'ANALYSIS · 课文解析', '大潮的三个乐章');
    const stages = [
      ['1', '潮来前', C.greenDeep, '63C983', [['江面', '风平浪静，薄雾笼罩'], ['人群', '人山人海，昂首东望']], '心情：焦急盼望 🕐'],
      ['2', '潮来时', C.orangeDeep, 'FFA25E', [['样子', '一条白线 → 白色城墙'], ['声音', '闷雷滚动 → 山崩地裂']], '心情：惊叹震撼 ⚡'],
      ['3', '潮去后', C.blueDeep, '71BDF9', [['余波', '漫天卷地，风号浪吼'], ['江面', '恢复平静，水位大涨']], '心情：回味无穷 🌊'],
    ];
    stages.forEach(([n, t, deep, light, rows, mood], i) => {
      const x = 0.7 + i * 4.3;
      card(s, x, 1.95, 3.85, 3.95, C.white, 0.3);
      s.addShape(pptx.ShapeType.roundRect, { x, y: 1.95, w: 3.85, h: 0.62, rectRadius: 0.2, fill: { color: deep }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.18, y: 2.08, w: 0.36, h: 0.36, fill: { color: light }, line: { type: 'none' } });
      txt(s, n, x + 0.18, 2.08, 0.36, 0.36, { fontSize: 13, bold: true, color: C.white, align: 'center' });
      txt(s, t, x + 0.62, 2.0, 3.1, 0.5, { fontSize: 17, bold: true, color: C.white });
      rows.forEach(([k, v], ri) => {
        txt(s, `${k}：${v}`, x + 0.3, 2.85 + ri * 0.65, 3.3, 0.55, { fontSize: 12.5, color: C.muted });
      });
      txt(s, mood, x + 0.3, 4.4, 3.3, 0.45, { fontSize: 13, bold: true, color: deep });
      // 波浪线示意：三个半圆
      for (let w = 0; w < 3; w++) {
        s.addShape(pptx.ShapeType.arc, { x: x + 0.35 + w * 0.55, y: 5.15, w: 0.5, h: 0.3, line: { color: light, width: 2 }, adjustPoint: 0.5 });
      }
      if (i < 2) txt(s, '→', x + 3.87, 3.5, 0.45, 0.6, { fontSize: 24, bold: true, color: 'E0C9A4', align: 'center' });
    });
    tipBar(s, '🔍 写作秘诀：作者是按「潮来前 → 潮来时 → 潮去后」的时间顺序写的哦！');
    num(s, 6);
  }

  // 7 佳句赏析
  {
    const s = slide(); head(s, 'GOOD SENTENCE · 佳句赏析', '这句话为什么写得妙？');
    dashCard(s, 0.9, 1.9, 11.5, 1.75, C.orange, C.white, 0.3);
    star(s, 11.75, 1.62, 0.5, C.yellow);
    s.addText([
      { text: '浪潮越来越近，犹如', options: { color: C.ink } },
      { text: '千万匹白色战马', options: { color: C.orangeDeep, bold: true } },
      { text: '齐头并进，浩浩荡荡地飞奔而来；那声音如同', options: { color: C.ink } },
      { text: '山崩地裂', options: { color: C.blueDeep, bold: true } },
      { text: '，好像大地都被震得颤动起来。', options: { color: C.ink } },
    ], { x: 1.4, y: 2.15, w: 10.5, h: 1.3, fontSize: 17, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', lineSpacing: 34, margin: 0 });
    const exs = [
      ['🔍', '找到了比喻', '把「浪潮」比作「千万匹白色战马」，写出了大潮的颜色、形状和气势。', C.orangeDeep],
      ['👂', '调动了感官', '眼睛看到「白色战马」，耳朵听到「山崩地裂」，画面和声音都有了。', C.blueDeep],
      ['💭', '我也试一试', '仿写：暴雨越来越大，犹如＿＿＿＿，＿＿＿＿地倾泻而下。', C.greenDeep],
    ];
    exs.forEach(([icon, t, d, deep], i) => {
      const x = 0.7 + i * 4.05;
      card(s, x, 4.0, 3.8, 2.55, C.white, 0.32);
      txt(s, icon, x, 4.2, 3.8, 0.55, { fontSize: 26, align: 'center' });
      txt(s, t, x + 0.3, 4.85, 3.2, 0.45, { fontSize: 16, bold: true, color: deep, align: 'center' });
      txt(s, d, x + 0.35, 5.4, 3.1, 1.0, { fontSize: 11.5, color: C.muted, align: 'center', valign: 'top' });
    });
    num(s, 7);
  }

  // 8 课堂互动
  {
    const s = slide(); head(s, 'ACTIVITY · 课堂互动', '我是小导游');
    card(s, 0.7, 1.95, 7.1, 4.5, C.white, 0.35);
    s.addShape(pptx.ShapeType.roundRect, { x: 1.05, y: 2.25, w: 2.5, h: 0.42, rectRadius: 0.21, fill: { color: C.orange }, line: { type: 'none' } });
    txt(s, '小组活动 · 8 分钟', 1.05, 2.25, 2.5, 0.42, { fontSize: 11, bold: true, color: C.white, align: 'center' });
    txt(s, '任务说明', 1.05, 2.9, 3, 0.45, { fontSize: 18, bold: true, color: C.orangeDeep });
    txt(s, '假如你是钱塘江畔的小导游，要向游客介绍「钱塘江大潮」。请小组合作，设计一段 1 分钟的导游词。', 1.05, 3.45, 6.4, 1.0, { fontSize: 13, color: C.muted, valign: 'top' });
    const steps = ['四人一组，选一名「小导游」', '用上课文里的好词好句', '加上动作和表情，上台展示'];
    steps.forEach((t, i) => {
      const y = 4.6 + i * 0.58;
      s.addShape(pptx.ShapeType.roundRect, { x: 1.05, y, w: 6.4, h: 0.46, rectRadius: 0.23, fill: { color: C.orangeSoft }, line: { type: 'none' } });
      txt(s, `${['①', '②', '③'][i]}  ${t}`, 1.3, y + 0.03, 6.0, 0.4, { fontSize: 12.5, bold: true, color: C.orangeDeep });
    });
    dashCard(s, 8.15, 1.95, 4.45, 4.5, C.greenDeep, C.greenSoft, 0.35);
    txt(s, '⭐ 评分小星星', 8.5, 2.25, 3.8, 0.45, { fontSize: 16, bold: true, color: C.greenDeep });
    [['声音响亮'], ['用好课文词语'], ['有动作表情'], ['小组合作好']].forEach(([label], i) => {
      const y = 2.95 + i * 0.65;
      txt(s, label, 8.5, y, 2.2, 0.4, { fontSize: 13 });
      for (let st = 0; st < 3; st++) {
        star(s, 10.45 + st * 0.55, y + 0.02, 0.34, st < 2 ? C.yellow : 'EFE0C8');
      }
    });
    txt(s, '得 10 颗星星的小组，当选「金牌导游团」！', 8.5, 5.65, 3.85, 0.55, { fontSize: 11.5, bold: true, color: C.greenDeep, valign: 'top' });
    num(s, 8);
  }

  // 9 小结与作业
  {
    const s = slide(); head(s, 'SUMMARY · 小结与作业', '今天我们收获了什么？');
    // 思维导图
    s.addShape(pptx.ShapeType.ellipse, { x: 2.75, y: 1.95, w: 1.5, h: 1.5, fill: { color: C.orange }, line: { type: 'none' }, rotate: -3 });
    txt(s, '观潮', 2.75, 1.95, 1.5, 1.5, { fontSize: 22, bold: true, color: C.white, align: 'center', rotate: -3 });
    const branches = [
      ['顺序', '潮来前 → 潮来时 → 潮去后', C.orange],
      ['好词', '人声鼎沸 · 山崩地裂', C.blue],
      ['写法', '比喻 + 声音 + 画面', C.greenDeep],
      ['感受', '大自然的神奇壮观', C.pink],
    ];
    branches.forEach(([k, v, color], i) => {
      const y = 3.7 + i * 0.72;
      card(s, 0.85, y, 5.5, 0.58, C.white, 0.28);
      s.addShape(pptx.ShapeType.roundRect, { x: 1.05, y: y + 0.1, w: 0.95, h: 0.38, rectRadius: 0.19, fill: { color }, line: { type: 'none' } });
      txt(s, k, 1.05, y + 0.1, 0.95, 0.38, { fontSize: 11.5, bold: true, color: C.white, align: 'center' });
      txt(s, v, 2.2, y + 0.08, 4.0, 0.42, { fontSize: 12.5, color: C.muted });
    });
    // 作业卡
    card(s, 7.0, 1.95, 5.6, 4.6, C.white, 0.35);
    txt(s, '📒 今日作业', 7.35, 2.25, 4, 0.5, { fontSize: 18, bold: true, color: C.blueDeep });
    const hws = [
      ['朗读打卡', '把课文第 3、4 自然段读给爸爸妈妈听'],
      ['生字练习', '田字格本上把 15 个生字各写两遍，注意笔顺'],
      ['小练笔', '仿照课文写法，写一写你见过的雨、雪或风（100 字）'],
    ];
    hws.forEach(([t, d], i) => {
      const y = 2.95 + i * 1.15;
      s.addShape(pptx.ShapeType.roundRect, { x: 7.35, y, w: 4.9, h: 0.95, rectRadius: 0.18, fill: { color: C.blueSoft }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.roundRect, { x: 7.55, y: y + 0.26, w: 0.42, h: 0.42, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.blue, width: 1.5 } });
      txt(s, t, 8.15, y + 0.08, 3.9, 0.38, { fontSize: 13, bold: true, color: C.blueDeep });
      txt(s, d, 8.15, y + 0.45, 3.95, 0.45, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.cream } });
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 5.6, w: 13.333, h: 1.9, fill: { color: 'EAFAF0' }, line: { type: 'none' } });
    sun(s, 10.7, 0.7, 1.25);
    cloud(s, 1.1, 1.0, 1.0);
    cloud(s, 8.2, 5.3, 0.65);
    star(s, 3.2, 1.3, 0.3, C.pink);
    star(s, 9.3, 1.9, 0.26, C.yellow);
    star(s, 2.2, 5.9, 0.26, C.blue);
    txt(s, 'SEE YOU NEXT TIME', 0.75, 1.5, 11.8, 0.4, { fontSize: 13, bold: true, color: C.blueDeep, charSpacing: 4, align: 'center' });
    txt(s, '同学们再见！', 0.75, 2.05, 11.8, 1.2, { fontSize: 52, bold: true, color: C.orangeDeep, align: 'center' });
    txt(s, '今天的大潮壮观吗？别忘了完成作业哦～', 0.75, 3.4, 11.8, 0.5, { fontSize: 16, color: C.muted, align: 'center' });
    // 下节课预告
    dashCard(s, 4.4, 4.35, 4.55, 2.1, C.greenDeep, C.white, 0.3);
    s.addShape(pptx.ShapeType.roundRect, { x: 5.9, y: 4.6, w: 1.55, h: 0.4, rectRadius: 0.2, fill: { color: C.greenDeep }, line: { type: 'none' } });
    txt(s, '下节课预告', 5.9, 4.6, 1.55, 0.4, { fontSize: 11, bold: true, color: C.white, align: 'center' });
    txt(s, '《走月亮》', 4.4, 5.15, 4.55, 0.55, { fontSize: 24, bold: true, align: 'center' });
    txt(s, '跟着阿妈，在月光下散步 🌙', 4.4, 5.8, 4.55, 0.4, { fontSize: 13, color: C.muted, align: 'center' });
    num(s, 10);
  }

  return pptx;
}
