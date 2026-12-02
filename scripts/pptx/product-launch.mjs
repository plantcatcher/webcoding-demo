// 衡宇 Watch Ultra 2 · 产品发布会 PPTX（10 页，纯黑极简科技风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: '050505', card: '101012', ink: 'F5F5F7', muted: '86868B', dim: '48484E',
  accent: 'FF5C1F', accent2: 'FF9D3D', line: '2A2A2E',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '产品发布会';
  pptx.title = '衡宇 Watch Ultra 2 · 新品发布会';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN',
  };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.bg };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei',
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const card = (s, x, y, w, h, fill = C.card) =>
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, rectRadius: 0.12,
      fill: { color: fill }, line: { color: C.line, width: 1 },
    });
  const kicker = (s, label, center = false) =>
    txt(s, label, center ? 0.75 : 0.75, center ? 1.15 : 0.45, 11.8, 0.3, {
      fontSize: 11, color: C.accent, charSpacing: 4, bold: true, align: center ? 'center' : 'left',
    });
  const eyebrow = (s, label) => txt(s, label, 0.75, 0.45, 11, 0.3, { fontSize: 11, color: C.accent, charSpacing: 3, bold: true });
  const head = (s, label, title) => { eyebrow(s, label); txt(s, title, 0.75, 0.8, 11.8, 0.8, { fontSize: 30, bold: true }); };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: C.dim, align: 'right' });

  // 1 封面
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addShape(pptx.ShapeType.ellipse, { x: 0.75, y: 0.68, w: 0.22, h: 0.22, fill: { color: C.accent } });
    txt(s, '衡宇科技  HENGYU', 1.1, 0.62, 6, 0.36, { fontSize: 14, bold: true });
    txt(s, 'HENGYU NEW PRODUCT LAUNCH · 2026', 0.75, 1.7, 9, 0.4, { fontSize: 12, color: C.accent, charSpacing: 4 });
    s.addText([
      { text: '衡宇', options: { color: C.ink, breakLine: true } },
      { text: 'Watch ', options: { color: C.ink } },
      { text: 'Ultra 2', options: { color: C.accent } },
    ], { x: 0.75, y: 2.15, w: 11.5, h: 2.2, fontSize: 56, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, '超越时间的，不止时间。', 0.75, 4.5, 10, 0.5, { fontSize: 20, color: C.muted });
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 5.35, w: 11.8, h: 0, line: { color: C.line, width: 1 } });
    [['发布会', '衡宇 2026 冬季新品发布会'], ['日期', '2026.12.08 · 19:00'], ['地点', '衡宇中心 · 北京']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 4.0, 5.6, 3.8, 0.3, { fontSize: 11, color: C.dim });
      txt(s, v, 0.75 + i * 4.0, 5.95, 3.8, 0.45, { fontSize: 16, bold: true });
    });
    num(s, 1);
  }

  // 2 开场大数字
  {
    const s = slide();
    txt(s, '三年，只为一块表', 0.75, 0.9, 11.8, 0.4, { fontSize: 14, color: C.accent, charSpacing: 3, align: 'center', bold: true });
    s.addText([
      { text: '187', options: { color: C.ink, fontSize: 170, bold: true } },
      { text: ' 项', options: { color: C.ink, fontSize: 44, bold: true } },
    ], { x: 0.75, y: 1.3, w: 11.8, h: 3.2, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', margin: 0 });
    txt(s, '自研技术专利，藏进 42 克的机身里', 0.75, 4.6, 11.8, 0.5, { fontSize: 20, color: C.muted, align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: 3.2, y: 5.5, w: 6.9, h: 0, line: { color: C.line, width: 1 } });
    [['36 个月', '研发周期'], ['2,400 人', '研发团队'], ['11 轮', '整机推倒重来']].forEach(([v, l], i) => {
      txt(s, v, 2.2 + i * 3.2, 5.8, 3.2, 0.5, { fontSize: 22, bold: true, align: 'center' });
      txt(s, l, 2.2 + i * 3.2, 6.35, 3.2, 0.3, { fontSize: 11, color: C.dim, align: 'center' });
    });
    num(s, 2);
  }

  // 3 产品亮相
  {
    const s = slide();
    // 纯形状绘制手表：表带 / 表身 / 表冠 / 表盘 / 心率线
    const cx = 3.3; // 表身中心 x
    s.addShape(pptx.ShapeType.roundRect, { x: cx - 0.95, y: 0.55, w: 1.9, h: 1.1, rectRadius: 0.15, fill: { color: '1B1B1F' }, line: { color: C.line, width: 1 } });
    s.addShape(pptx.ShapeType.roundRect, { x: cx - 0.95, y: 6.15, w: 1.9, h: 1.1, rectRadius: 0.15, fill: { color: '1B1B1F' }, line: { color: C.line, width: 1 } });
    s.addShape(pptx.ShapeType.roundRect, { x: cx - 1.45, y: 1.5, w: 2.9, h: 4.8, rectRadius: 0.75, fill: { color: '2E2E33' }, line: { color: '55555C', width: 1.5 } });
    s.addShape(pptx.ShapeType.roundRect, { x: cx - 1.24, y: 1.72, w: 2.48, h: 4.36, rectRadius: 0.6, fill: { color: '000000' }, line: { color: '000000', width: 1 } });
    // 表冠
    s.addShape(pptx.ShapeType.roundRect, { x: cx + 1.42, y: 2.4, w: 0.22, h: 0.75, rectRadius: 0.1, fill: { color: '3A3A3F' } });
    // 表盘内容
    txt(s, '21:08', cx - 1.24, 2.75, 2.48, 0.7, { fontSize: 28, bold: true, align: 'center' });
    txt(s, '12月8日 周二', cx - 1.24, 3.45, 2.48, 0.3, { fontSize: 9, color: C.muted, align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: cx - 0.9, y: 4.6, w: 1.8, h: 0, line: { color: C.accent, width: 2, beginArrowType: 'none', endArrowType: 'none' } });
    s.addShape(pptx.ShapeType.chevron, { x: cx - 0.3, y: 4.35, w: 0.6, h: 0.5, fill: { color: C.accent }, rotate: 0 });
    txt(s, '68 BPM', cx - 1.24, 4.85, 2.48, 0.35, { fontSize: 12, color: C.accent, align: 'center', bold: true });
    // 右侧文案
    txt(s, 'FIRST LOOK', 6.3, 1.7, 5.5, 0.4, { fontSize: 12, color: C.accent, charSpacing: 5, bold: true });
    s.addText([
      { text: '衡宇 Watch', options: { color: C.ink, breakLine: true } },
      { text: 'Ultra 2', options: { color: C.accent } },
    ], { x: 6.3, y: 2.2, w: 6, h: 2.2, fontSize: 52, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, '一块表，从此不再需要「下一代」。', 6.3, 4.6, 6, 0.5, { fontSize: 18, color: C.muted });
    num(s, 3);
  }

  // 4 设计工艺
  {
    const s = slide(); head(s, 'DESIGN', '航天级工艺，一寸一寸打磨');
    const crafts = [
      ['钛合金一体成型', '五级航天钛中框，CNC 精铣 217 分钟，比上代减重 18%，硬度提升 3 倍。', '-18%', '整机重量'],
      ['蓝宝石微晶玻璃', '2.5D 热弯工艺，莫氏硬度 9 级，户外强光下依然清晰锐利。', '3000 nit', '峰值亮度'],
      ['三款配色', '曜石黑、霜岩银、落日橙——阳极氧化上色，三年如新不褪色。', '3 色', '阳极氧化工艺'],
    ];
    crafts.forEach(([t, d, v, l], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 4.4);
      s.addShape(pptx.ShapeType.roundRect, {
        x: x + 0.3, y: 2.2, w: 3.2, h: 1.15, rectRadius: 0.1,
        fill: { color: ['3A3A40', '1C2A44', 'B84C14'][i] }, line: { type: 'none' },
      });
      txt(s, t, x + 0.3, 3.65, 3.2, 0.45, { fontSize: 17, bold: true });
      txt(s, d, x + 0.3, 4.2, 3.2, 1.3, { fontSize: 12, color: C.muted, valign: 'top' });
      s.addShape(pptx.ShapeType.line, { x: x + 0.3, y: 5.55, w: 3.2, h: 0, line: { color: C.line, width: 1 } });
      txt(s, v, x + 0.3, 5.7, 1.9, 0.5, { fontSize: 20, bold: true, color: C.accent });
      txt(s, l, x + 2.1, 5.78, 1.4, 0.35, { fontSize: 10, color: C.dim, align: 'right' });
    });
    num(s, 4);
  }

  // 5 健康监测
  {
    const s = slide(); head(s, 'HEALTH', '身体的每一次心跳，都被认真对待');
    card(s, 0.75, 1.9, 5.3, 4.55);
    s.addText([
      { text: '8', options: { color: C.accent, fontSize: 88, bold: true } },
      { text: ' 通道', options: { color: C.ink, fontSize: 24, bold: true } },
    ], { x: 1.1, y: 2.3, w: 4.6, h: 1.5, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, '光学心率传感器', 1.1, 3.85, 4.6, 0.4, { fontSize: 15, color: C.muted });
    // 心电图折线（三段折线模拟）
    const pts = [[1.2, 5.2], [2.1, 5.2], [2.4, 4.7], [2.8, 5.7], [3.1, 5.2], [4.2, 5.2], [4.5, 4.7], [4.9, 5.7], [5.2, 5.2]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      s.addShape(pptx.ShapeType.line, {
        x: x1, y: y1, w: x2 - x1, h: y2 - y1,
        line: { color: C.accent, width: 2.5 }, flipV: y2 < y1,
      });
    }
    txt(s, '全天候 · 无感监测', 1.1, 5.9, 4.6, 0.35, { fontSize: 11, color: C.dim });
    const feats = [
      ['血氧饱和度', '全天候连续监测，低于阈值主动提醒'],
      ['睡眠分期', '深睡 / 浅睡 / REM 四段式分析，附改善建议'],
      ['压力与情绪', 'HRV 压力指数，配合呼吸引导训练'],
      ['ECG 心电图', '二类医疗器械认证，30 秒出报告'],
    ];
    feats.forEach(([t, d], i) => {
      const y = 1.9 + i * 1.2;
      card(s, 6.35, y, 6.2, 1.05);
      s.addShape(pptx.ShapeType.ellipse, { x: 6.65, y: y + 0.42, w: 0.16, h: 0.16, fill: { color: C.accent } });
      txt(s, t, 6.95, y + 0.14, 5.4, 0.38, { fontSize: 15, bold: true });
      txt(s, d, 6.95, y + 0.55, 5.4, 0.35, { fontSize: 11, color: C.muted });
    });
    num(s, 5);
  }

  // 6 续航
  {
    const s = slide();
    txt(s, 'BATTERY LIFE', 0.75, 0.9, 11.8, 0.4, { fontSize: 13, color: C.accent, charSpacing: 5, align: 'center', bold: true });
    s.addText([
      { text: '21', options: { color: C.accent, fontSize: 180, bold: true } },
      { text: ' 天', options: { color: C.ink, fontSize: 46, bold: true } },
    ], { x: 0.75, y: 1.25, w: 11.8, h: 3.3, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', margin: 0 });
    txt(s, '一次充电，三周陪伴。出差旅行，充电器可以留在家里。', 0.75, 4.65, 11.8, 0.5, { fontSize: 20, color: C.muted, align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: 3.2, y: 5.55, w: 6.9, h: 0, line: { color: C.line, width: 1 } });
    [['14 天', '重度使用'], ['90 分钟', '快速充满'], ['10 分钟', '应急充电用一天']].forEach(([v, l], i) => {
      txt(s, v, 2.2 + i * 3.2, 5.85, 3.2, 0.5, { fontSize: 22, bold: true, align: 'center' });
      txt(s, l, 2.2 + i * 3.2, 6.4, 3.2, 0.3, { fontSize: 11, color: C.dim, align: 'center' });
    });
    num(s, 6);
  }

  // 7 规格对比
  {
    const s = slide(); head(s, 'SPECS', '比 Ultra 更强，强在哪里');
    const rows = [
      ['', 'Watch Ultra', 'Watch Ultra 2'],
      ['屏幕亮度', '1500 nit', '3000 nit'],
      ['典型续航', '10 天', '21 天'],
      ['心率传感器', '4 通道', '8 通道'],
      ['卫星通信', '✕', '✓ 双向北斗消息'],
      ['整机重量', '51 g', '42 g'],
      ['存储空间', '8 GB', '32 GB'],
    ];
    rows.forEach((row, ri) => {
      const y = 1.75 + ri * 0.62;
      if (ri === 0) s.addShape(pptx.ShapeType.rect, { x: 0.75, y, w: 11.8, h: 0.62, fill: { color: '1A1A1E' } });
      else if (ri % 2 === 0) s.addShape(pptx.ShapeType.rect, { x: 0.75, y, w: 11.8, h: 0.62, fill: { color: '0D0D0F' } });
      const widths = [4.3, 3.5, 4.0];
      let x = 0.75;
      row.forEach((cell, ci) => {
        txt(s, cell, x + 0.3, y + 0.12, widths[ci] - 0.6, 0.4, {
          fontSize: 14, bold: ri === 0 || ci === 2,
          color: ci === 2 ? C.accent2 : ci === 0 ? C.muted : C.muted, align: ci === 0 ? 'left' : 'center',
        });
        x += widths[ci];
      });
    });
    txt(s, '全系 5ATM 防水 · 支持 100+ 运动模式 · 搭载衡宇 H2 穿戴芯片', 0.75, 6.55, 11.8, 0.4, { fontSize: 13, color: C.muted, align: 'center' });
    num(s, 7);
  }

  // 8 价格
  {
    const s = slide();
    txt(s, 'PRICE', 0.75, 0.95, 11.8, 0.4, { fontSize: 13, color: C.accent, charSpacing: 5, align: 'center', bold: true });
    s.addText([
      { text: '¥', options: { color: C.ink, fontSize: 40, bold: true } },
      { text: '2,499', options: { color: C.accent, fontSize: 150, bold: true } },
      { text: ' 起', options: { color: C.muted, fontSize: 40, bold: true } },
    ], { x: 0.75, y: 1.4, w: 11.8, h: 3, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', margin: 0 });
    txt(s, '旗舰配置，一半的价格。', 0.75, 4.55, 11.8, 0.5, { fontSize: 20, color: C.muted, align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: 2.5, y: 5.5, w: 8.3, h: 0, line: { color: C.line, width: 1 } });
    [['曜石黑 / 霜岩银', '¥2,499'], ['落日橙 · 钛金属特别版', '¥2,999'], ['以旧换新补贴', '最高 ¥500']].forEach(([k, v], i) => {
      txt(s, k, 1.8 + i * 3.5, 5.8, 3.5, 0.3, { fontSize: 11, color: C.dim, align: 'center' });
      txt(s, v, 1.8 + i * 3.5, 6.15, 3.5, 0.5, { fontSize: 22, bold: true, align: 'center' });
    });
    num(s, 8);
  }

  // 9 发售信息
  {
    const s = slide(); head(s, 'AVAILABILITY', '什么时候，能戴上它');
    s.addShape(pptx.ShapeType.line, { x: 1.1, y: 2.6, w: 11.1, h: 0, line: { color: C.line, width: 1 } });
    const steps = [
      ['12.08', '今晚 21:00 · 预售开启', '衡宇官网、官方 App 同步开启，预售赠磁吸快充底座。'],
      ['12.15', '全渠道正式发售', '官网 / 京东 / 天猫 / 线下 68 家衡宇之家同步现货。'],
      ['12.20', '钛金属特别版上市', '落日橙配色限量发售，每台附独立编号铭牌。'],
    ];
    steps.forEach(([d, t, p], i) => {
      const x = 1.0 + i * 4.0;
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.05, y: 2.45, w: 0.3, h: 0.3, fill: { color: C.accent } });
      txt(s, d, x, 2.95, 3.5, 0.8, { fontSize: 36, bold: true });
      txt(s, t, x, 3.8, 3.6, 0.45, { fontSize: 16, bold: true });
      txt(s, p, x, 4.3, 3.5, 1.0, { fontSize: 12, color: C.muted, valign: 'top' });
    });
    card(s, 0.75, 5.75, 11.8, 0.85, '170B05');
    txt(s, '→ 预售期间下单，享 12 期免息 + 一年延保，限量 20,000 台。', 1.05, 5.9, 11.2, 0.5, { fontSize: 15, color: C.accent2 });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    txt(s, 'HENGYU', 0.75, 1.5, 11.8, 0.4, { fontSize: 12, color: C.accent, charSpacing: 6, align: 'center', bold: true });
    txt(s, '超越时间的，不止时间。', 0.75, 2.1, 11.8, 1.2, { fontSize: 46, bold: true, align: 'center' });
    txt(s, '衡宇 Watch Ultra 2 · 2026.12.15 正式发售', 0.75, 3.5, 11.8, 0.5, { fontSize: 17, color: C.muted, align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: 2.5, y: 4.45, w: 8.3, h: 0, line: { color: C.line, width: 1 } });
    [['官网', 'hengyu.example'], ['官方微博', '@衡宇科技'], ['服务热线', '400-888-0000']].forEach(([k, v], i) => {
      txt(s, k, 2.7 + i * 3.2, 4.75, 3, 0.3, { fontSize: 11, color: C.dim, align: 'center' });
      txt(s, v, 2.7 + i * 3.2, 5.1, 3, 0.4, { fontSize: 15, bold: true, align: 'center' });
    });
    txt(s, '感谢观看 · 衡宇科技 2026 冬季新品发布会', 0.75, 6.4, 11.8, 0.45, { fontSize: 14, color: C.dim, align: 'center' });
    num(s, 10);
  }

  return pptx;
}
