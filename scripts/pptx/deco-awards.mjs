// 星辉之夜 · Art Deco 颁奖典礼 PPTX（10 页，墨绿黑金装饰艺术风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: '0F1F1C', deep: '0A1715', card: '152B26', ink: 'F0E9D8', muted: '9D967C',
  gold: 'C9A959', goldHi: 'E8C96A', goldLine: '6E5A2E',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '颁奖典礼';
  pptx.title = '星辉之夜 · 2026 年度颁奖典礼';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN',
  };

  const W = 13.333, H = 7.5, CX = W / 2;
  const slide = (deep = false) => {
    const s = pptx.addSlide();
    s.background = { color: deep ? C.deep : C.bg };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei',
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const hline = (s, x, y, w, color = C.goldLine, width = 0.75) =>
    s.addShape(pptx.ShapeType.line, { x, y, w, h: 0, line: { color, width } });
  const vline = (s, x, y, h, color = C.goldLine, width = 0.75) =>
    s.addShape(pptx.ShapeType.line, { x, y, w: 0, h, line: { color, width } });
  // 阶梯状三层递进细线边框
  const stepFrame = (s, inset = 0.22) => {
    [inset, inset + 0.07, inset + 0.14].forEach((m, i) => {
      s.addShape(pptx.ShapeType.rect, {
        x: m, y: m, w: W - m * 2, h: H - m * 2,
        fill: { type: 'none' }, line: { color: C.goldLine, width: i === 0 ? 1.2 : 0.6 },
      });
    });
  };
  // 放射状太阳光线：从中心点向下/向上散开的金色长三角（细三角）
  const sunburst = (s, cx, cy, radius, up = false, count = 15) => {
    const span = 150; // 扇形总角度
    for (let i = 0; i < count; i++) {
      const ang = (up ? 270 - span / 2 : 90 - span / 2) + (span / (count - 1)) * i;
      const rad = (ang * Math.PI) / 180;
      const x2 = cx + Math.cos(rad) * radius;
      const y2 = up ? cy - Math.abs(Math.sin(rad)) * radius : cy + Math.abs(Math.sin(rad)) * radius;
      s.addShape(pptx.ShapeType.line, {
        x: Math.min(cx, x2), y: Math.min(cy, y2),
        w: Math.abs(x2 - cx) || 0.01, h: Math.abs(y2 - cy) || 0.01,
        flipH: x2 < cx, flipV: up,
        line: { color: C.goldLine, width: 0.75, transparency: 45 },
      });
    }
  };
  // 菱形分隔符 ◇—◇
  const ornament = (s, cy, cx = CX) => {
    const dz = 0.09;
    [[cx - 1.5, true], [cx + 1.5, false]].forEach(([x, fillIt]) => {
      s.addShape(pptx.ShapeType.diamond, {
        x: x - dz, y: cy - dz, w: dz * 2, h: dz * 2,
        fill: fillIt ? { color: C.gold } : { type: 'none' },
        line: { color: C.gold, width: 1 },
      });
    });
    hline(s, cx - 1.28, cy, 1.05, C.gold, 0.75);
    hline(s, cx + 0.23, cy, 1.05, C.gold, 0.75);
  };
  // 装饰性几何边框角
  const cornerDeco = (s) => {
    const m = 0.48, len = 0.5, len2 = 0.3, off = 0.09;
    [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => {
      hline(s, sx > 0 ? x : x - len, y, len, C.goldHi, 1.5);
      vline(s, x, sy > 0 ? y : y - len, len, C.goldHi, 1.5);
      hline(s, sx > 0 ? x + off : x - off - len2 * sx * sx, y + off * sy, len2, C.gold, 0.75);
      vline(s, x + off * sx, sy > 0 ? y + off : y - off - len2, len2, C.gold, 0.75);
    });
  };
  // 六边形金色印章徽章
  const hexBadge = (s, cx, cy, size, ch) => {
    s.addShape(pptx.ShapeType.hexagon, {
      x: cx - size / 2, y: cy - size / 2, w: size, h: size,
      fill: { color: C.gold }, line: { color: C.goldHi, width: 1 },
    });
    txt(s, ch, cx - size / 2, cy - size / 2, size, size, { fontSize: size * 34, bold: true, color: C.deep, align: 'center' });
  };
  const eyebrow = (s, label, center = false) =>
    txt(s, label, center ? 0.75 : 0.75, 0.45, W - 1.5, 0.3, { fontSize: 10.5, color: C.gold, charSpacing: 4, bold: true, align: center ? 'center' : 'left', fontFace: 'Georgia' });
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.75, 0.8, 11.8, 0.8, { fontSize: 28, bold: true, charSpacing: 2 });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: C.gold, align: 'right', fontFace: 'Georgia' });
  const cardFrame = (s, x, y, w, h) => {
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: C.card, transparency: 30 }, line: { color: C.goldLine, width: 1.2 } });
    s.addShape(pptx.ShapeType.rect, { x: x + 0.07, y: y + 0.07, w: w - 0.14, h: h - 0.14, fill: { type: 'none' }, line: { color: C.goldLine, width: 0.5, transparency: 40 } });
  };

  // ============ 1 封面 ============
  {
    const s = slide(true);
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: H, fill: { color: C.deep } });
    sunburst(s, CX, 8.9, 4.6, true);
    stepFrame(s);
    cornerDeco(s);
    txt(s, '星辉传媒集团    STARLIGHT MEDIA GROUP', 0.75, 1.05, W - 1.5, 0.4, { fontSize: 14, bold: true, charSpacing: 5, align: 'center', color: C.ink });
    ornament(s, 1.75);
    txt(s, '2026 年度颁奖典礼 · 暨年会晚宴', 0.75, 2.05, W - 1.5, 0.35, { fontSize: 12.5, color: C.gold, charSpacing: 5, align: 'center' });
    txt(s, '星辉之夜', 0.75, 2.5, W - 1.5, 1.5, { fontSize: 72, bold: true, color: C.goldHi, align: 'center', charSpacing: 18 });
    txt(s, 'S T A R R Y   N I G H T   G A L A', 0.75, 4.05, W - 1.5, 0.4, { fontSize: 13, color: C.gold, align: 'center', fontFace: 'Georgia', charSpacing: 3 });
    txt(s, '爵士回响 · 致敬每一个发光的名字', 0.75, 4.55, W - 1.5, 0.35, { fontSize: 14, color: C.muted, align: 'center', charSpacing: 4 });
    hline(s, 4.7, 5.35, 3.93, C.gold, 0.75);
    [['日期 DATE', '2026.12.28'], ['地点 VENUE', '星辉大剧院'], ['着装 DRESS', '黑金晚礼服']].forEach(([k, v], i) => {
      txt(s, k, 2.9 + i * 2.9, 5.6, 2.6, 0.3, { fontSize: 9.5, color: C.gold, align: 'center', fontFace: 'Georgia', charSpacing: 1 });
      txt(s, v, 2.9 + i * 2.9, 5.95, 2.6, 0.4, { fontSize: 16, bold: true, align: 'center', charSpacing: 2 });
    });
    num(s, 1);
  }

  // ============ 2 今夜流程 ============
  {
    const s = slide(); head(s, 'PROGRAM OF THE EVENING', '今夜流程 · 节目单');
    const items = [
      ['18:00', '红毯签到 · 爵士迎宾', '三层大堂酒廊，香槟与留声机旋律中启幕'],
      ['19:00', '开场致辞', '集团董事长致欢迎词，回顾星辉十二年'],
      ['19:30', '颁奖典礼 · 四大奖项', '最佳新人 / 杰出团队 / 创新突破 / 十年忠诚'],
      ['20:40', '晚宴 · 五道式晚宴', '主厨定制菜单，乐队现场演奏摇摆爵士'],
      ['21:30', '演出与自由舞会', '员工乐队压轴献唱，舞池开放至午夜'],
    ];
    items.forEach(([t, h, p], i) => {
      const y = 1.75 + i * 1.0;
      hline(s, 2.2, y, 8.9, C.goldLine, 0.5);
      txt(s, t, 2.2, y + 0.14, 1.15, 0.5, { fontSize: 17, bold: true, color: C.goldHi, align: 'center', fontFace: 'Georgia' });
      s.addShape(pptx.ShapeType.diamond, { x: 3.62, y: y + 0.33, w: 0.14, h: 0.14, fill: { type: 'none' }, line: { color: C.gold, width: 1 } });
      hline(s, 3.76, y + 0.4, 0.55, C.gold, 0.75);
      txt(s, h, 4.5, y + 0.1, 5.4, 0.4, { fontSize: 16, bold: true, charSpacing: 1 });
      txt(s, p, 4.5, y + 0.5, 6.6, 0.35, { fontSize: 11, color: C.muted });
    });
    hline(s, 2.2, 6.75, 8.9, C.goldLine, 0.5);
    num(s, 2);
  }

  // ============ 3 开场致辞 ============
  {
    const s = slide();
    stepFrame(s, 0.18);
    ornament(s, 1.0);
    txt(s, 'OPENING ADDRESS', 0.75, 1.2, W - 1.5, 0.3, { fontSize: 11, color: C.gold, charSpacing: 5, align: 'center', fontFace: 'Georgia', bold: true });
    txt(s, '开场致辞', 0.75, 1.55, W - 1.5, 0.7, { fontSize: 30, bold: true, align: 'center', charSpacing: 6 });
    const quote = [
      '「十二年前，我们在一间十平米的阁楼里剪出第一条片子；',
      '今夜，一千四百位星辉人坐满了这座剧院。',
      '电影会散场，舞台会落幕，但每一个认真发光的你，永远不会谢幕。」',
    ];
    quote.forEach((q, i) => {
      txt(s, q, 0.75, 2.55 + i * 0.62, W - 1.5, 0.5, {
        fontSize: 16.5, align: 'center', color: i === 2 ? C.goldHi : C.ink, charSpacing: 1,
      });
    });
    cardFrame(s, 4.35, 4.75, 4.63, 1.3);
    hexBadge(s, 5.15, 5.4, 0.85, '陆');
    txt(s, '陆之远', 5.75, 4.95, 3, 0.45, { fontSize: 19, bold: true, charSpacing: 3 });
    txt(s, '星辉传媒集团 · 创始人 / 董事长兼 CEO', 5.75, 5.45, 3.1, 0.35, { fontSize: 10.5, color: C.muted });
    num(s, 3);
  }

  // ============ 4 年度回顾 ============
  {
    const s = slide(); head(s, 'THE YEAR 2026', '年度回顾 · 大事件');
    const stats = [
      ['28', '出品影视作品', '覆盖院线电影、网剧与纪录长片'],
      ['9.6 亿', '全年总票房', '同比 2025 年增长 47%'],
      ['17', '斩获行业大奖', '含三项国际影展最佳影片'],
      ['1,400', '星辉家人', '分布在 6 座城市的工作室'],
    ];
    stats.forEach(([v, t, d], i) => {
      const x = 0.75 + i * 3.05;
      cardFrame(s, x, 1.85, 2.8, 2.9);
      txt(s, v, x, 2.25, 2.8, 0.85, { fontSize: 34, bold: true, color: C.goldHi, align: 'center', fontFace: 'Georgia' });
      txt(s, t, x, 3.25, 2.8, 0.4, { fontSize: 14.5, bold: true, align: 'center', charSpacing: 1 });
      txt(s, d, x + 0.25, 3.8, 2.3, 0.75, { fontSize: 10.5, color: C.muted, align: 'center', valign: 'top' });
    });
    hline(s, 0.75, 5.15, 11.8, C.goldLine, 0.5);
    [['03', '《潮汐以北》刷新国产纪录片票房纪录'], ['07', '星辉虚拟制片棚 · 正式启用'], ['10', '青年导演扶持计划签约第 100 位新人']].forEach(([m, t], i) => {
      const x = 0.75 + i * 4.05;
      txt(s, m, x, 5.55, 0.65, 0.5, { fontSize: 19, bold: true, color: C.gold, fontFace: 'Georgia' });
      txt(s, t, x + 0.75, 5.5, 3.1, 0.85, { fontSize: 11, color: C.muted, valign: 'mid' });
    });
    num(s, 4);
  }

  // 奖项页通用绘制
  const awardHead = (s, kicker, title) => {
    sunburst(s, CX, -2.4, 5.5, false);
    ornament(s, 0.95);
    txt(s, kicker, 0.75, 1.15, W - 1.5, 0.3, { fontSize: 10.5, color: C.gold, charSpacing: 4, align: 'center', fontFace: 'Georgia', bold: true });
    txt(s, title, 0.75, 1.5, W - 1.5, 0.95, { fontSize: 40, bold: true, color: C.goldHi, align: 'center', charSpacing: 10 });
  };

  // ============ 5 年度最佳新人 ============
  {
    const s = slide();
    awardHead(s, 'AWARD NO.1 · ROOKIE OF THE YEAR', '年度最佳新人');
    cardFrame(s, 2.35, 2.75, 8.63, 3.7);
    hexBadge(s, 3.35, 3.6, 0.95, '沈');
    txt(s, '沈青梧', 4.1, 3.1, 5.5, 0.55, { fontSize: 26, bold: true, charSpacing: 4 });
    txt(s, '内容事业群 · 剧集中心 · 编剧', 4.1, 3.7, 5.5, 0.35, { fontSize: 11.5, color: C.gold });
    hline(s, 2.85, 4.35, 7.6, C.goldLine, 0.5);
    txt(s, '入职十一个月，独立执笔的短剧《晚风信箱》全网播放破 4 亿，豆瓣开分 8.7。评委给出的颁奖词是——「她让三分钟的故事，装下了三十年的心事。」',
      2.85, 4.55, 7.6, 1.0, { fontSize: 12.5, valign: 'top', lineSpacing: 20 });
    hline(s, 2.85, 5.7, 7.6, C.goldLine, 0.5);
    [['入职 · 2026.01', 2.85], ['代表作 · 《晚风信箱》', 5.45], ['得票 · 87%', 8.35]].forEach(([t, x]) =>
      txt(s, t, x, 5.9, 2.5, 0.35, { fontSize: 10.5, color: C.muted }));
    num(s, 5);
  }

  // ============ 6 年度杰出团队 ============
  {
    const s = slide();
    awardHead(s, 'AWARD NO.2 · TEAM OF THE YEAR', '年度杰出团队');
    cardFrame(s, 1.55, 2.7, 10.23, 3.85);
    txt(s, '《潮汐以北》制片组', 2.1, 3.0, 5.9, 0.55, { fontSize: 24, bold: true, charSpacing: 2 });
    txt(s, '在北纬 53 度的极寒海岛上坚守 118 天，完成中国影史首部全程冬季实景拍摄的海洋纪录片。没有一名成员中途下岛，没有一个人要求补光替拍。',
      2.1, 3.7, 5.8, 1.15, { fontSize: 12.5, valign: 'top', lineSpacing: 20 });
    const tags = ['票房 2.1 亿', '拍摄 118 天', '素材 900+ 小时'];
    tags.forEach((t, i) => {
      const x = 2.1 + i * 1.95;
      s.addShape(pptx.ShapeType.rect, { x, y: 5.15, w: 1.75, h: 0.45, fill: { type: 'none' }, line: { color: C.gold, width: 1 } });
      txt(s, t, x, 5.15, 1.75, 0.45, { fontSize: 11, color: C.goldHi, align: 'center' });
    });
    vline(s, 8.35, 3.05, 3.25, C.goldLine, 0.5);
    txt(s, '获奖成员名单', 8.7, 3.0, 2.9, 0.35, { fontSize: 12, color: C.gold, bold: true, charSpacing: 2 });
    ['导演 · 江晚舟', '制片 · 方砚秋', '摄影 · 白鹤声 / 纪云帆', '灯光 · 邵一鸣', '录音 · 崔念真', '后期 · 黎书衡'].forEach((m, i) => {
      s.addShape(pptx.ShapeType.diamond, { x: 8.72, y: 3.55 + i * 0.45 + 0.09, w: 0.1, h: 0.1, fill: { type: 'none' }, line: { color: C.gold, width: 0.75 } });
      txt(s, m, 8.95, 3.5 + i * 0.45, 2.75, 0.35, { fontSize: 11, color: C.ink });
    });
    num(s, 6);
  }

  // ============ 7 年度创新突破 ============
  {
    const s = slide();
    awardHead(s, 'AWARD NO.3 · INNOVATION OF THE YEAR', '年度创新突破');
    cardFrame(s, 2.35, 2.75, 8.63, 3.7);
    hexBadge(s, 3.35, 3.6, 0.95, '光');
    txt(s, '「光影工坊」虚拟制片系统', 4.1, 3.1, 6.6, 0.55, { fontSize: 24, bold: true, charSpacing: 1 });
    txt(s, '技术中心 · 虚拟制片实验室', 4.1, 3.7, 5.5, 0.35, { fontSize: 11.5, color: C.gold });
    hline(s, 2.85, 4.35, 7.6, C.goldLine, 0.5);
    txt(s, '一套自主研发的全链路虚拟制片管线，让剧组在棚内「一天拍完雪山、沙漠与海」。全年为 9 个项目缩短 31% 拍摄周期，节约外景成本 2,300 万元。',
      2.85, 4.55, 7.6, 1.0, { fontSize: 12.5, valign: 'top', lineSpacing: 20 });
    hline(s, 2.85, 5.7, 7.6, C.goldLine, 0.5);
    [['研发周期 · 26 个月', 2.85], ['专利 · 14 项', 5.45], ['降本 · 2,300 万元', 8.05]].forEach(([t, x]) =>
      txt(s, t, x, 5.9, 2.6, 0.35, { fontSize: 10.5, color: C.muted }));
    num(s, 7);
  }

  // ============ 8 十年忠诚员工 ============
  {
    const s = slide();
    txt(s, 'A DECADE OF DEVOTION', 0.75, 0.45, W - 1.5, 0.3, { fontSize: 10.5, color: C.gold, charSpacing: 4, bold: true, align: 'center', fontFace: 'Georgia' });
    txt(s, '十年忠诚 · 最长情的致敬', 0.75, 0.8, W - 1.5, 0.7, { fontSize: 28, bold: true, align: 'center', charSpacing: 3 });
    txt(s, '他们把人生最好的十年，留在了同一张片尾字幕表里。', 0.75, 1.6, W - 1.5, 0.4, { fontSize: 13, color: C.muted, align: 'center', charSpacing: 2 });
    const people = [
      ['许', '许砚秋', '行政中心 · 制片统筹', '2016 年 3 月入职'],
      ['高', '高敬亭', '技术中心 · 放映工程', '2016 年 5 月入职'],
      ['阮', '阮清嘉', '内容事业群 · 文学策划', '2016 年 8 月入职'],
      ['钟', '钟向晚', '市场中心 · 发行总监', '2016 年 11 月入职'],
    ];
    people.forEach(([ch, name, role, since], i) => {
      const x = 0.75 + i * 3.05;
      cardFrame(s, x, 2.35, 2.8, 3.3);
      hexBadge(s, x + 1.4, 3.15, 0.9, ch);
      txt(s, name, x, 3.8, 2.8, 0.45, { fontSize: 18, bold: true, align: 'center', charSpacing: 3 });
      txt(s, role, x + 0.15, 4.3, 2.5, 0.35, { fontSize: 10.5, color: C.gold, align: 'center' });
      txt(s, since, x + 0.15, 4.85, 2.5, 0.35, { fontSize: 10, color: C.muted, align: 'center' });
    });
    txt(s, '十周年纪念 · 赠定制金质司徽与终身观影礼 · 全场起立致敬', 0.75, 6.1, W - 1.5, 0.4, { fontSize: 12.5, color: C.goldHi, align: 'center', charSpacing: 3 });
    num(s, 8);
  }

  // ============ 9 展望 2027 ============
  {
    const s = slide();
    stepFrame(s, 0.18);
    txt(s, 'LOOKING TO 2027', 0.75, 0.65, W - 1.5, 0.3, { fontSize: 10.5, color: C.gold, charSpacing: 4, bold: true, align: 'center', fontFace: 'Georgia' });
    txt(s, '展望 · 2027', 0.75, 1.0, W - 1.5, 0.7, { fontSize: 30, bold: true, align: 'center', charSpacing: 4 });
    txt(s, '新的一年，星辉只做三件事——', 0.75, 1.85, W - 1.5, 0.4, { fontSize: 13.5, color: C.muted, align: 'center', charSpacing: 3 });
    const goals = [
      ['壹', '讲好十个中国故事', '启动「山河系列」院线片计划'],
      ['贰', '点亮百座县城影院', '公益放映走进 100 个县域'],
      ['叁', '成就千位青年影人', '扶持计划扩容至 1,000 个名额'],
    ];
    goals.forEach(([n, t, d], i) => {
      const x = 1.35 + i * 3.75;
      cardFrame(s, x, 2.5, 3.45, 2.9);
      txt(s, n, x, 2.8, 3.45, 0.85, { fontSize: 40, bold: true, color: C.goldHi, align: 'center' });
      txt(s, t, x + 0.2, 3.8, 3.05, 0.45, { fontSize: 15.5, bold: true, align: 'center', charSpacing: 1 });
      txt(s, d, x + 0.2, 4.35, 3.05, 0.7, { fontSize: 11, color: C.muted, align: 'center', valign: 'top' });
    });
    txt(s, '银幕会暗下，但我们眼里的光不会。', 0.75, 6.0, W - 1.5, 0.5, { fontSize: 17, bold: true, color: C.goldHi, align: 'center', charSpacing: 4 });
    num(s, 9);
  }

  // ============ 10 尾页 ============
  {
    const s = slide(true);
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: H, fill: { color: C.deep } });
    sunburst(s, CX, -1.4, 4.6, false);
    stepFrame(s);
    cornerDeco(s);
    txt(s, 'THE NIGHT IS YOURS', 0.75, 1.35, W - 1.5, 0.35, { fontSize: 11, color: C.gold, charSpacing: 5, align: 'center', fontFace: 'Georgia', bold: true });
    txt(s, '敬每一个发光的你', 0.75, 1.85, W - 1.5, 1.2, { fontSize: 52, bold: true, color: C.goldHi, align: 'center', charSpacing: 12 });
    txt(s, 'TO EVERY SHINING SOUL', 0.75, 3.15, W - 1.5, 0.35, { fontSize: 11.5, color: C.gold, align: 'center', fontFace: 'Georgia', charSpacing: 4 });
    ornament(s, 3.85);
    txt(s, '颁奖典礼到此礼成 · 晚宴正式开席', 0.75, 4.15, W - 1.5, 0.4, { fontSize: 14, color: C.muted, align: 'center', charSpacing: 2 });
    txt(s, '请移步三层宴会厅，今夜菜单由主厨与星光共同定制', 0.75, 4.55, W - 1.5, 0.4, { fontSize: 14, color: C.muted, align: 'center', charSpacing: 2 });
    txt(s, 'C H E E R S', 0.75, 5.3, W - 1.5, 0.9, { fontSize: 40, bold: true, color: C.gold, align: 'center', fontFace: 'Georgia', charSpacing: 8 });
    num(s, 10);
  }

  return pptx;
}
