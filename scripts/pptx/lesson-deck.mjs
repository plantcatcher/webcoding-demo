// 读懂气候变化 · 公开课课件 PPTX（10 页，明亮课堂风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'FDFBF6', ink: '202B28', muted: '62716C', green: '2E8B70', greenSoft: 'E6F3ED',
  blue: '3A7BBE', blueSoft: 'E8F1FA', orange: 'E08A3C', red: 'E2604F', line: 'E3E8E3',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.title = '读懂气候变化 · 公开课课件';
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN' };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.paper };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, { x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0, ...opt });
  const card = (s, x, y, w, h, fill = 'FFFFFF') =>
    s.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { color: C.line, width: 1 } });
  const head = (s, tag, title) => {
    txt(s, tag, 0.75, 0.5, 11, 0.4, { fontSize: 12, color: C.green, bold: true });
    txt(s, title, 0.75, 0.95, 11.8, 0.8, { fontSize: 30, bold: true });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: 'A8B5AE', align: 'right' });

  // 1 封面
  {
    const s = slide();
    s.background = { color: 'EFF8F3' };
    s.addShape(pptx.ShapeType.ellipse, { x: 8.6, y: 1.1, w: 3.6, h: 3.6, fill: { color: '2E8B70' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 9.3, y: 1.7, w: 1.0, h: 0.5, fill: { color: '88C9A8' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 10.5, y: 2.6, w: 0.8, h: 0.9, fill: { color: '88C9A8' } });
    txt(s, '通识公开课 · 第 04 讲', 0.75, 1.4, 6, 0.5, { fontSize: 13, color: C.green, bold: true });
    s.addText([
      { text: '读懂', options: { color: C.ink, breakLine: true } },
      { text: '气候变化', options: { color: C.green } },
    ], { x: 0.75, y: 2.1, w: 7.5, h: 2.4, fontSize: 56, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, '从数据到行动，理解我们共同的未来', 0.75, 4.6, 7.5, 0.5, { fontSize: 18, color: C.muted });
    ['时长 45 分钟', '适合 12 岁以上', '无需基础'].forEach((t, i) => {
      card(s, 0.75 + i * 2.25, 5.4, 2.05, 0.6, 'FFFFFF');
      txt(s, t, 0.75 + i * 2.25, 5.4, 2.05, 0.6, { fontSize: 11, color: C.muted, align: 'center' });
    });
    num(s, 1);
  }

  // 2 学习目标
  {
    const s = slide(); head(s, '本课目标', '学完这节课，你将能够…');
    const goals = [
      ['01', '区分天气与气候', '用时间尺度解释两者的根本差异'],
      ['02', '读懂关键数据', '理解温度曲线与碳排放图表在说什么'],
      ['03', '识别影响与应对', '说出气候变化的三大影响与两类行动'],
    ];
    goals.forEach(([n, t, d], i) => {
      const y = 2.0 + i * 1.45;
      card(s, 0.75, y, 11.8, 1.2);
      s.addShape(pptx.ShapeType.roundRect, { x: 1.05, y: y + 0.22, w: 0.8, h: 0.75, rectRadius: 0.1, fill: { color: [C.greenSoft, C.blueSoft, 'FDF0DC'][i] } });
      txt(s, n, 1.05, y + 0.22, 0.8, 0.75, { fontSize: 20, bold: true, color: [C.green, C.blue, C.orange][i], align: 'center' });
      txt(s, t, 2.1, y + 0.25, 4, 0.45, { fontSize: 19, bold: true });
      txt(s, d, 2.1, y + 0.72, 8, 0.35, { fontSize: 12, color: C.muted });
    });
    txt(s, '💡 课中设有 2 道互动小题，边学边练效果更好。', 0.75, 6.5, 11.8, 0.4, { fontSize: 13, color: C.muted });
    num(s, 2);
  }

  // 3 概念辨析
  {
    const s = slide(); head(s, '核心概念', '天气 ≠ 气候');
    const cards = [
      ['🌦️ 天气 WEATHER', '今天', '今天下午有雷阵雨，气温 26℃', ['时间尺度：分钟到天', '变化快，难以预测长期', '例子：一场暴雨、一个晴天'], C.blueSoft, C.blue],
      ['🌍 气候 CLIMATE', '三十年平均', '上海 7 月平均气温约 29℃，常年多雨', ['时间尺度：30 年及以上', '稳定但有长期趋势', '例子：地中海气候、季风气候'], C.greenSoft, C.green],
    ];
    cards.forEach(([label, badge, desc, list, bg, fg], i) => {
      const x = 0.75 + i * 6.05;
      card(s, x, 1.9, 5.75, 4.4);
      s.addShape(pptx.ShapeType.rect, { x, y: 1.9, w: 5.75, h: 0.7, fill: { color: bg } });
      txt(s, label, x + 0.3, 1.95, 5, 0.6, { fontSize: 16, bold: true, color: fg });
      txt(s, badge, x + 0.3, 2.8, 2, 0.35, { fontSize: 10, color: 'FFFFFF', fill: { color: C.muted }, align: 'center' });
      txt(s, desc, x + 0.3, 3.25, 5.1, 0.7, { fontSize: 15, bold: true, valign: 'top' });
      list.forEach((t, j) => txt(s, `• ${t}`, x + 0.3, 4.1 + j * 0.5, 5.1, 0.4, { fontSize: 12, color: C.muted }));
    });
    txt(s, '🔑 一句话记忆：天气是今天的衣服，气候是衣柜里的四季。', 0.75, 6.5, 11.8, 0.4, { fontSize: 14, color: C.green, bold: true, align: 'center' });
    num(s, 3);
  }

  // 4 互动题一
  {
    const s = slide(); head(s, '✏️ 互动时间', '哪句话在说「气候」？');
    const opts = [
      ['A', '今天北京最高气温 35℃', false], ['B', '撒哈拉沙漠常年炎热干燥', true],
      ['C', '明天下午有阵雨', false], ['D', '昨晚下了一场大雪', false],
    ];
    opts.forEach(([k, t, ok], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.0 + Math.floor(i / 2) * 1.6;
      card(s, x, y, 5.75, 1.35, ok ? C.greenSoft : 'FFFFFF');
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.25, y: y + 0.35, w: 0.6, h: 0.6, fill: { color: ok ? C.green : 'EEF2ED' } });
      txt(s, k, x + 0.25, y + 0.35, 0.6, 0.6, { fontSize: 14, bold: true, color: ok ? 'FFFFFF' : C.muted, align: 'center' });
      txt(s, t, x + 1.05, y + 0.35, 4.4, 0.6, { fontSize: 16 });
    });
    txt(s, '（网页版可点击选项即时反馈，PPT 版答案为 B）', 0.75, 5.6, 11.8, 0.4, { fontSize: 11, color: C.muted, align: 'center' });
    num(s, 4);
  }

  // 5 温度曲线
  {
    const s = slide(); head(s, '关键数据', '地球正在变暖，而且速度在加快');
    card(s, 0.75, 1.9, 11.8, 3.8);
    txt(s, '全球平均气温变化（相对 1951–1980 年平均，℃）', 1.05, 2.1, 8, 0.35, { fontSize: 11, color: C.muted });
    // 折线用形状近似：逐段小矩形连接
    const pts = [[1.4, 5.2], [2.4, 5.1], [3.4, 5.25], [4.4, 4.9], [5.4, 5.0], [6.4, 4.6], [7.4, 4.4], [8.4, 4.0], [9.4, 3.5], [10.4, 3.0], [11.4, 2.5]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const up = y2 < y1; // 向上的线段：取正高度 + 垂直翻转（OOXML 不允许负的 cy）
      s.addShape(pptx.ShapeType.line, {
        x: x1, y: up ? y2 : y1, w: x2 - x1, h: Math.abs(y2 - y1), flipV: up,
        line: { color: C.red, width: 3 },
      });
    }
    ['1880', '1920', '1960', '2000', '2024'].forEach((l, i) =>
      txt(s, l, 1.2 + i * 2.5, 5.3, 1.2, 0.3, { fontSize: 10, color: '9AABA3', align: 'center' }));
    [['+1.2℃', '2024 年较工业化前升温'], ['10 年', '有记录以来最热的十年'], ['2015', '《巴黎协定》签署年份']].forEach(([v, l], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 5.9, 3.8, 1.0);
      txt(s, v, x + 0.2, 6.0, 1.5, 0.4, { fontSize: 20, bold: true, color: C.red });
      txt(s, l, x + 1.8, 6.0, 1.8, 0.6, { fontSize: 10, color: C.muted });
    });
    num(s, 5);
  }

  // 6 主要原因
  {
    const s = slide(); head(s, '为什么会这样', '人类活动是主因');
    const causes = [
      ['🏭', '化石燃料燃烧', '煤、石油、天然气用于发电、交通与工业，释放大量 CO₂。', '约占排放 73%'],
      ['🌳', '森林砍伐', '树木吸收 CO₂ 的能力下降，储存的碳重新进入大气。', '约占排放 11%'],
      ['🐄', '农业与畜牧', '水稻田和反刍动物排放甲烷，其增温效应比 CO₂ 更强。', '约占排放 10%'],
    ];
    causes.forEach(([icon, t, d, share], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 2.0, 3.8, 4.0);
      txt(s, icon, x + 0.3, 2.25, 3, 0.7, { fontSize: 32 });
      txt(s, t, x + 0.3, 3.0, 3.2, 0.5, { fontSize: 18, bold: true });
      txt(s, d, x + 0.3, 3.65, 3.2, 1.3, { fontSize: 12, color: C.muted, valign: 'top' });
      txt(s, share, x + 0.3, 5.2, 3.2, 0.4, { fontSize: 12, color: C.green, bold: true });
    });
    txt(s, '数据来源：IPCC 第六次评估报告（示意化呈现）', 0.75, 6.5, 11.8, 0.3, { fontSize: 10, color: '9AABA3', align: 'right' });
    num(s, 6);
  }

  // 7 现实影响
  {
    const s = slide(); head(s, '真实世界', '气候变化离我们并不远');
    const impacts = [
      ['01', '🌡️', '极端高温', '热浪更频繁、更持久，威胁健康与城市电网。'],
      ['02', '🌊', '海平面上升', '冰川融化与海水膨胀，沿海城市面临淹没风险。'],
      ['03', '🌾', '粮食与生态', '降雨模式改变，作物减产，物种栖息地被打破。'],
    ];
    impacts.forEach(([n, icon, t, d], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 2.0, 3.8, 3.8);
      s.addShape(pptx.ShapeType.rect, { x, y: 2.0, w: 3.8, h: 0.08, fill: { color: [C.red, C.blue, C.green][i] } });
      txt(s, n, x + 2.9, 2.2, 0.7, 0.5, { fontSize: 24, bold: true, color: 'F0F3EF', align: 'right' });
      txt(s, icon, x + 0.3, 2.5, 3, 0.7, { fontSize: 30 });
      txt(s, t, x + 0.3, 3.3, 3.2, 0.5, { fontSize: 18, bold: true });
      txt(s, d, x + 0.3, 3.9, 3.2, 1.4, { fontSize: 12, color: C.muted, valign: 'top' });
    });
    card(s, 0.75, 6.05, 11.8, 0.7, C.greenSoft);
    txt(s, '排放增加 → 温室效应加剧 → 全球升温 → 极端天气频发 → 影响人类与生态', 0.95, 6.1, 11.4, 0.5, { fontSize: 13, color: C.green, bold: true, align: 'center' });
    num(s, 7);
  }

  // 8 互动题二
  {
    const s = slide(); head(s, '✏️ 再想一想', '下面哪项属于「适应」气候变化的行动？');
    const opts = [
      ['A', '改用可再生能源发电', false], ['B', '植树造林增加碳汇', false],
      ['C', '城市修建海绵设施应对暴雨', true], ['D', '工厂升级设备减少排放', false],
    ];
    opts.forEach(([k, t, ok], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.0 + Math.floor(i / 2) * 1.6;
      card(s, x, y, 5.75, 1.35, ok ? C.greenSoft : 'FFFFFF');
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.25, y: y + 0.35, w: 0.6, h: 0.6, fill: { color: ok ? C.green : 'EEF2ED' } });
      txt(s, k, x + 0.25, y + 0.35, 0.6, 0.6, { fontSize: 14, bold: true, color: ok ? 'FFFFFF' : C.muted, align: 'center' });
      txt(s, t, x + 1.05, y + 0.35, 4.4, 0.6, { fontSize: 15 });
    });
    txt(s, '提示：「减缓」是减少原因，「适应」是应对已经发生的影响。（PPT 版答案为 C）', 0.75, 5.6, 11.8, 0.4, { fontSize: 11, color: C.muted, align: 'center' });
    num(s, 8);
  }

  // 9 行动
  {
    const s = slide(); head(s, '从我做起', '每个人都能参与的改变');
    const cols = [
      ['🚲 个人行动', ['绿色出行：步行、骑行、公共交通', '节约用电，空调调高 1℃', '减少一次性用品与食物浪费', '理性消费，延长物品使用寿命']],
      ['🏙️ 社会行动', ['支持可再生能源与低碳政策', '参与社区植树与节能改造', '关注气候信息，传播可靠知识', '把气候议题带进工作和学校']],
    ];
    cols.forEach(([title, items], i) => {
      const x = 0.75 + i * 6.05;
      card(s, x, 1.9, 5.75, 3.9);
      txt(s, title, x + 0.3, 2.15, 5, 0.5, { fontSize: 20, bold: true });
      items.forEach((t, j) => txt(s, `✓ ${t}`, x + 0.35, 2.9 + j * 0.65, 5.1, 0.5, { fontSize: 13, color: C.muted }));
    });
    card(s, 0.75, 6.0, 11.8, 0.8, C.greenSoft);
    txt(s, '「我们不是第一代面对气候问题的人，但我们是最后一代能改变它的人。」', 0.95, 6.05, 11.4, 0.7, { fontSize: 14, bold: true, color: C.ink, align: 'center' });
    num(s, 9);
  }

  // 10 总结
  {
    const s = slide(); head(s, '课堂小结', '三句话，记住这节课');
    const sums = [
      '天气是短期的，气候是长期的。',
      '人类活动导致的温室气体排放是变暖主因。',
      '减缓排放 + 适应影响，个人与社会都有一份责任。',
    ];
    sums.forEach((t, i) => {
      const y = 1.95 + i * 1.15;
      card(s, 0.75, y, 11.8, 0.95);
      s.addShape(pptx.ShapeType.ellipse, { x: 1.0, y: y + 0.15, w: 0.65, h: 0.65, fill: { color: C.green } });
      txt(s, String(i + 1), 1.0, y + 0.15, 0.65, 0.65, { fontSize: 18, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, t, 1.9, y + 0.2, 10, 0.55, { fontSize: 17, bold: true });
    });
    card(s, 0.75, 5.55, 11.8, 0.9, 'FFFFFF');
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 5.55, w: 11.8, h: 0.9, fill: { color: 'FFFFFF' }, line: { color: 'A9D5C1', width: 2, dashType: 'dash' } });
    txt(s, '课后任务：记录自己一周的碳足迹，找出一个可以减少的环节。', 0.95, 5.65, 11.4, 0.6, { fontSize: 14, color: C.green, bold: true, align: 'center' });
    txt(s, '谢谢聆听 · Q & A', 0.75, 6.7, 11.8, 0.4, { fontSize: 15, color: C.muted, align: 'center' });
    num(s, 10);
  }

  return pptx;
}
