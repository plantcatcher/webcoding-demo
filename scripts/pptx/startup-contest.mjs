// 拾光农场 · 挑战杯创业大赛路演 PPTX（10 页，青春活力撞色 Memphis 风）
import PptxGenJS from 'pptxgenjs';

const C = {
  cream: 'FFF8E9', paper: 'FFFFFF', ink: '1C1917', muted: '78716C',
  green: '22C55E', dgreen: '15803D', yellow: 'FACC15', orange: 'FB923C',
  softg: 'DCFCE7', softy: 'FEF9C3', softo: 'FFEDD5',
};
const SHADOW = { type: 'outer', color: C.ink, opacity: 0.85, blur: 1, angle: 45, offset: 4 };

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '大学生创业大赛路演';
  pptx.title = '拾光农场 · 挑战杯创业大赛路演';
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
  const card = (s, x, y, w, h, fill = C.paper) =>
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, rectRadius: 0.1,
      fill: { color: fill }, line: { color: C.ink, width: 1.75 }, shadow: SHADOW,
    });
  const pill = (s, label, x, y, w, fill, color = C.paper) => {
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h: 0.32, rectRadius: 0.16, fill: { color: fill }, line: { color: C.ink, width: 1 },
    });
    txt(s, label, x, y, w, 0.32, { fontSize: 9.5, bold: true, color, align: 'center', charSpacing: 2 });
  };
  const eyebrow = (s, label) => {
    const w = 0.22 + label.length * 0.15;
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 0.42, w: Math.min(w, 4.5), h: 0.34, rectRadius: 0.08, fill: { color: C.ink }, rotate: -1,
    });
    txt(s, label, 0.7, 0.42, Math.min(w, 4.5), 0.34, { fontSize: 10, color: C.cream, charSpacing: 2.5, bold: true, align: 'center' });
  };
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.7, 0.85, 12, 0.7, { fontSize: 27, bold: true });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.25, 7.05, 0.85, 0.25, { fontSize: 9, color: C.muted, align: 'right', bold: true });
  const hi = (text, color) => [{ text, options: { color: C.ink, highlight: color } }];
  const tri = (s, x, y, size = 0.4, color = C.yellow, rotate = 18) =>
    s.addShape(pptx.ShapeType.triangle, { x, y, w: size, h: size * 0.85, fill: { color }, line: { color: C.ink, width: 1.5 }, rotate });
  const ringShape = (s, x, y, size = 0.45, color = C.green) =>
    s.addShape(pptx.ShapeType.ellipse, { x, y, w: size, h: size, fill: { color: C.cream }, line: { color, width: 3 } });

  // 1 封面
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.cream } });
    // 斜切色块
    s.addShape(pptx.ShapeType.rect, { x: 10.6, y: -1.5, w: 4.2, h: 11, fill: { color: C.yellow }, rotate: -18 });
    s.addShape(pptx.ShapeType.rect, { x: 9.6, y: -1.5, w: 1.7, h: 11, fill: { color: C.green }, rotate: -18 });
    // Memphis 装饰
    tri(s, 0.8, 1.1);
    ringShape(s, 11.2, 1.2);
    s.addShape(pptx.ShapeType.ellipse, { x: 1.5, y: 5.6, w: 0.14, h: 0.14, fill: { color: C.green } });
    s.addShape(pptx.ShapeType.ellipse, { x: 1.85, y: 5.6, w: 0.14, h: 0.14, fill: { color: C.green } });
    s.addShape(pptx.ShapeType.ellipse, { x: 2.2, y: 5.6, w: 0.14, h: 0.14, fill: { color: C.green } });
    txt(s, '+', 8.6, 0.75, 0.5, 0.5, { fontSize: 28, bold: true, color: C.ink });
    // 贴纸徽章
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.75, y: 1.35, w: 4.4, h: 0.5, rectRadius: 0.08, fill: { color: C.ink }, rotate: -2,
    });
    txt(s, '「挑战杯」中国大学生创业计划竞赛', 0.75, 1.35, 4.4, 0.5, { fontSize: 12.5, bold: true, color: C.yellow, align: 'center', rotate: -2 });
    // 大标题（绿色衬底）
    s.addShape(pptx.ShapeType.rect, { x: 0.72, y: 2.85, w: 5.5, h: 0.42, fill: { color: C.green }, rotate: -2 });
    txt(s, '拾光农场', 0.75, 2.0, 8, 1.15, { fontSize: 66, bold: true, charSpacing: 2 });
    txt(s, 'S H I G U A N G   F A R M', 0.78, 3.3, 6, 0.3, { fontSize: 11, bold: true, color: C.muted, charSpacing: 1 });
    // slogan
    s.addShape(pptx.ShapeType.rect, { x: 4.42, y: 4.14, w: 2.35, h: 0.3, fill: { color: C.yellow }, rotate: -2 });
    txt(s, '让每一份剩饭，', 0.75, 3.85, 4.0, 0.6, { fontSize: 24, bold: true });
    txt(s, '都长成春天', 4.32, 3.85, 3.5, 0.6, { fontSize: 24, bold: true });
    txt(s, '校园剩饭变有机肥的循环农业平台', 0.75, 4.55, 8, 0.4, { fontSize: 15, color: C.muted });
    // 元信息
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 5.35, w: 9.2, h: 0, line: { color: C.ink, width: 1.75 } });
    [['参赛单位', '南溪大学'], ['参赛赛道', '乡村振兴与农业农村现代化'], ['项目阶段', '试运营 · 已盈利']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 3.2, 5.6, 3, 0.3, { fontSize: 10.5, color: C.muted });
      txt(s, v, 0.75 + i * 3.2, 5.95, 3.1, 0.4, { fontSize: 14.5, bold: true });
    });
    num(s, 1);
  }

  // 2 痛点
  {
    const s = slide(); head(s, '01 / PAIN POINT', '食堂的剩饭，正在变成昂贵的垃圾');
    tri(s, 12.3, 0.6, 0.35);
    const stats = [
      ['75 克', '每人每餐被倒掉的粮食', '打多了、不合口、赶时间——剩餐倒在泔水桶里只要一秒钟。'],
      ['460 吨/年', '一所万人高校的剩饭量', '按在校生 1.2 万人估算，堆起来能装满 30 辆重型卡车。'],
      ['¥13.8 万/年', '学校为清运付出的成本', '每吨厨余清运处理费约 300 元，还得忍受异味与蚊蝇投诉。'],
    ];
    stats.forEach(([v, t, d], i) => {
      const x = 0.7 + i * 4.1;
      card(s, x, 2.0, 3.85, 3.2);
      // 胶带
      s.addShape(pptx.ShapeType.roundRect, {
        x: x + 1.4, y: 1.82, w: 1.1, h: 0.32, rectRadius: 0.04, fill: { color: C.yellow }, line: { color: C.ink, width: 1 }, rotate: -3,
      });
      txt(s, v, x + 0.3, 2.55, 3.3, 0.85, { fontSize: 32, bold: true, color: C.dgreen });
      txt(s, t, x + 0.3, 3.45, 3.3, 0.45, { fontSize: 15, bold: true });
      txt(s, d, x + 0.3, 4.05, 3.3, 1.0, { fontSize: 11.5, color: C.muted, valign: 'top' });
    });
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 5.65, w: 11.9, h: 0.85, rectRadius: 0.1, fill: { color: C.ink }, rotate: -0.4,
    });
    txt(s, '剩饭不是垃圾，是放错地方的资源。', 0.7, 5.65, 11.9, 0.85, { fontSize: 17, bold: true, color: C.yellow, align: 'center', rotate: -0.4 });
    num(s, 2);
  }

  // 3 解决方案：循环图
  {
    const s = slide(); head(s, '02 / SOLUTION', '一个闭环，把剩饭种回餐桌');
    ringShape(s, 12.1, 6.3, 0.35);
    const cx = 6.67, cy = 4.35, rx = 4.15, ry = 1.95;
    // 虚线圆环
    s.addShape(pptx.ShapeType.ellipse, {
      x: cx - 2.9, y: cy - 1.45, w: 5.8, h: 2.9, fill: { color: C.cream }, line: { color: C.green, width: 2.5, dashType: 'dash' },
    });
    // 中心
    s.addShape(pptx.ShapeType.ellipse, {
      x: cx - 0.95, y: cy - 0.95, w: 1.9, h: 1.9, fill: { color: C.yellow }, line: { color: C.ink, width: 1.75 }, shadow: SHADOW,
    });
    txt(s, '拾光循环', cx - 0.95, cy - 0.5, 1.9, 0.45, { fontSize: 15, bold: true, align: 'center' });
    txt(s, '全程不出校园\n运输半径 < 2km', cx - 0.95, cy - 0.02, 1.9, 0.6, { fontSize: 8.5, color: C.ink, align: 'center', valign: 'top' });
    // 五个节点
    const nodes = [
      [0, '1', '剩饭回收', '档口扫码预约\n勤工助学收运'],
      [72, '2', '高温发酵', '联合实验室菌剂\n24 小时腐熟'],
      [144, '3', '有机肥产出', '无臭无害\n合格率 100%'],
      [216, '4', '校园农场', '荒地变菜园\n劳动教育基地'],
      [288, '5', '蔬菜回供', '直供食堂师生\n循环再次开始'],
    ];
    nodes.forEach(([deg, n, t, d]) => {
      const rad = (deg * Math.PI) / 180;
      const nx = cx + rx * Math.sin(rad), ny = cy - ry * Math.cos(rad);
      card(s, nx - 1.05, ny - 0.62, 2.1, 1.24);
      s.addShape(pptx.ShapeType.ellipse, {
        x: nx - 0.14, y: ny - 0.52, w: 0.28, h: 0.28, fill: { color: C.green }, line: { color: C.ink, width: 1 },
      });
      txt(s, n, nx - 0.14, ny - 0.52, 0.28, 0.28, { fontSize: 10, bold: true, color: C.paper, align: 'center' });
      txt(s, t, nx - 1.0, ny - 0.2, 2.0, 0.32, { fontSize: 12.5, bold: true, align: 'center' });
      txt(s, d, nx - 1.0, ny + 0.13, 2.0, 0.48, { fontSize: 8.5, color: C.muted, align: 'center', valign: 'top' });
    });
    // 箭头（顺时针）
    [36, 108, 180, 252, 324].forEach((deg) => {
      const rad = (deg * Math.PI) / 180;
      const ax = cx + rx * Math.sin(rad), ay = cy - ry * Math.cos(rad);
      txt(s, '➤', ax - 0.2, ay - 0.2, 0.4, 0.4, { fontSize: 16, color: C.ink, align: 'center', rotate: deg + 90 });
    });
    num(s, 3);
  }

  // 4 产品与服务
  {
    const s = slide(); head(s, '02 / PRODUCT', '三件武器，让循环真正转起来');
    txt(s, '+', 12.2, 0.7, 0.4, 0.4, { fontSize: 24, bold: true });
    const biz = [
      ['📱', C.green, 'TOOL', C.softg, C.dgreen, '拾光回收小程序', '食堂档口扫码预约，勤工助学团队按点上门收运，全程称重溯源。', ['档口一键预约收运', '光盘打卡积分激励', '回收数据实时看板']],
      ['📦', C.yellow, 'RETAIL', C.softy, 'A16207', '有机肥订阅', '¥19.9/月配送到家，面向校园周边阳台种植家庭与社区花园。', ['每月一袋腐熟有机肥', '附赠种子包与种植手册', '次月复购率 47%']],
      ['🌱', C.orange, 'COURSE', C.softo, 'C2410C', '农场体验课', '校园农场里的劳动教育实践课，也承接亲子活动与团建定制。', ['劳动教育学分共建课程', '周末亲子种植场', '班级 / 社团包场定制']],
    ];
    biz.forEach(([ico, icobg, tag, tagbg, tagc, t, d, list], i) => {
      const x = 0.7 + i * 4.1;
      card(s, x, 1.95, 3.85, 4.6);
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.3, y: 2.2, w: 0.72, h: 0.72, fill: { color: icobg }, line: { color: C.ink, width: 1.5 } });
      txt(s, ico, x + 0.3, 2.2, 0.72, 0.72, { fontSize: 20, align: 'center' });
      pill(s, tag, x + 2.7, 2.4, 0.95, tagbg, tagc);
      txt(s, t, x + 0.3, 3.15, 3.3, 0.45, { fontSize: 17, bold: true });
      txt(s, d, x + 0.3, 3.68, 3.3, 0.85, { fontSize: 11, color: C.muted, valign: 'top' });
      s.addShape(pptx.ShapeType.line, { x: x + 0.3, y: 4.68, w: 3.25, h: 0, line: { color: C.muted, width: 1, dashType: 'dash' } });
      list.forEach((li, j) => {
        s.addShape(pptx.ShapeType.ellipse, { x: x + 0.32, y: 4.92 + j * 0.45 + 0.1, w: 0.14, h: 0.14, fill: { color: icobg }, line: { color: C.ink, width: 1 } });
        txt(s, li, x + 0.58, 4.92 + j * 0.45, 3.0, 0.35, { fontSize: 11.5 });
      });
    });
    num(s, 4);
  }

  // 5 试运营数据
  {
    const s = slide(); head(s, '03 / TRACTION', '三个月试点，循环真的转起来了');
    card(s, 0.7, 1.9, 7.6, 4.4);
    txt(s, '每周回收量（吨）· 2026.03 — 2026.06 东校区试点', 1.0, 2.1, 7, 0.3, { fontSize: 10.5, color: C.muted, bold: true });
    const data = [12, 18, 16, 26, 34, 31, 44, 52, 58, 70, 83, 96];
    const baseY = 5.85, maxH = 3.1;
    data.forEach((v, i) => {
      const x = 1.1 + i * 0.58, h = (maxH * v) / 100;
      s.addShape(pptx.ShapeType.rect, {
        x, y: baseY - h, w: 0.4, h, fill: { color: i >= 9 ? C.yellow : C.green }, line: { color: C.ink, width: 1 },
      });
      if (i % 3 === 0 || i === 11) txt(s, `W${i + 1}`, x - 0.12, 5.92, 0.65, 0.25, { fontSize: 8, color: C.muted, align: 'center' });
    });
    s.addShape(pptx.ShapeType.line, { x: 1.0, y: baseY, w: 7.0, h: 0, line: { color: C.ink, width: 1.5 } });
    const sides = [
      ['28.6 吨', '累计回收剩饭，产出有机肥 9.2 吨'],
      ['3,400+', '小程序注册用户，覆盖全校 28% 师生'],
      ['47%', '肥料订阅次月复购率，远超预期'],
    ];
    sides.forEach(([v, l], i) => {
      const y = 2.0 + i * 1.5;
      card(s, 8.6, y, 4.0, 1.3);
      txt(s, v, 8.9, y + 0.15, 3.5, 0.5, { fontSize: 24, bold: true, color: C.dgreen });
      txt(s, l, 8.9, y + 0.7, 3.5, 0.45, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    txt(s, '试点范围：南溪大学东校区 3 个食堂 · 12 个合作档口 · 已实现单月盈亏平衡', 0.7, 6.55, 11.9, 0.4, { fontSize: 11.5, color: C.muted, align: 'center' });
    num(s, 5);
  }

  // 6 商业模式
  {
    const s = slide(); head(s, '04 / BUSINESS', '三笔收入，同一吨剩饭赚三次');
    const prices = [
      ['B 端 · 食堂服务费', C.softg, C.dgreen, '¥90', '/ 吨', '按清运量阶梯计费，比传统清运便宜 60%，食堂省钱我们更赚钱。', 52],
      ['C 端 · 肥料订阅', C.softy, 'A16207', '¥19.9', '/ 月', '阳台种植家庭的按月订阅，叠加种子包与种植周边电商。', 31],
      ['课程 · 活动收入', C.softo, 'C2410C', '¥59', '/ 人次', '劳动教育课、亲子种植与团建包场，利润率最高的业务线。', 17],
    ];
    prices.forEach(([tier, tagbg, tagc, p, unit, d, share], i) => {
      const x = 0.7 + i * 4.1;
      card(s, x, 1.95, 3.85, 3.3);
      pill(s, tier, x + 0.3, 2.2, 2.1, tagbg, tagc);
      txt(s, `${p} ${unit}`, x + 0.3, 2.68, 3.3, 0.65, { fontSize: 28, bold: true });
      txt(s, d, x + 0.3, 3.45, 3.3, 0.85, { fontSize: 11, color: C.muted, valign: 'top' });
      s.addShape(pptx.ShapeType.rect, { x: x + 0.3, y: 4.5, w: 3.25, h: 0.14, fill: { color: 'EDE9E3' }, line: { color: C.ink, width: 0.75 } });
      s.addShape(pptx.ShapeType.rect, { x: x + 0.3, y: 4.5, w: (3.25 * share) / 100, h: 0.14, fill: { color: C.green } });
      txt(s, `收入占比 ${share}%`, x + 0.3, 4.72, 3.2, 0.3, { fontSize: 10, color: C.muted, bold: true });
    });
    s.addShape(pptx.ShapeType.line, { x: 0.7, y: 5.6, w: 11.9, h: 0, line: { color: C.ink, width: 1.5 } });
    const metrics = [['58%', '综合毛利率'], ['14 个月', '单校盈亏平衡'], ['¥720', '单吨剩饭综合产值'], ['¥3.2', '单用户获取成本']];
    metrics.forEach(([v, l], i) => {
      const x = 0.7 + i * 3.0;
      txt(s, v, x, 5.85, 2.9, 0.55, { fontSize: 24, bold: true, align: 'center', color: C.dgreen });
      txt(s, l, x, 6.48, 2.9, 0.3, { fontSize: 10.5, color: C.muted, align: 'center' });
    });
    num(s, 6);
  }

  // 7 团队
  {
    const s = slide(); head(s, '05 / TEAM', '四个学生，一支跨学科战队');
    tri(s, 0.5, 6.6, 0.32);
    const team = [
      ['穗', C.green, C.paper, '陈 穗', '项目负责人 · 环境工程大三', '「光盘打卡」社群发起人，3 个月召集 800 名志愿者，负责战略与对外合作。'],
      ['野', C.yellow, C.ink, '周 野', '技术负责人 · 农学院研一', '主攻堆肥菌剂方向，核心期刊论文 1 篇，把发酵周期压缩到 24 小时。'],
      ['澄', C.orange, C.paper, '许 澄', '产品负责人 · 计算机大三', '独立开发拾光小程序，校黑客松一等奖，负责产品与数据系统。'],
      ['笑', C.dgreen, C.paper, '韩 笑', '品牌运营 · 视觉传达大二', '运营账号 3 个月涨粉 1.2 万，一手包办全套品牌视觉与活动传播。'],
    ];
    team.forEach(([initial, avbg, avc, name, role, bio], i) => {
      const x = 0.7 + i * 3.1;
      card(s, x, 1.95, 2.85, 4.35);
      s.addShape(pptx.ShapeType.ellipse, {
        x: x + 1.02, y: 2.25, w: 0.85, h: 0.85, fill: { color: avbg }, line: { color: C.ink, width: 1.5 }, shadow: SHADOW,
      });
      txt(s, initial, x + 1.02, 2.25, 0.85, 0.85, { fontSize: 22, bold: true, color: avc, align: 'center' });
      txt(s, name, x, 3.3, 2.85, 0.45, { fontSize: 17, bold: true, align: 'center' });
      txt(s, role, x, 3.8, 2.85, 0.35, { fontSize: 10, color: C.dgreen, align: 'center', bold: true });
      txt(s, bio, x + 0.28, 4.35, 2.3, 1.6, { fontSize: 10.5, color: C.muted, align: 'center', valign: 'top' });
    });
    txt(s, '指导老师：环境学院 秦教授 · 农学院 杜副教授 联合指导 | 学校创业孵化基地入驻团队', 0.7, 6.55, 11.9, 0.4, { fontSize: 11, color: C.muted, align: 'center' });
    num(s, 7);
  }

  // 8 竞争与壁垒
  {
    const s = slide(); head(s, '06 / MOAT', '不是没人做，是没人像我们这样做');
    const rows = [
      ['', '传统清运公司', '厨余设备厂商', '拾光农场'],
      ['校园场景适配', '✕', '△', '✓'],
      ['资源闭环利用', '✕', '△', '✓'],
      ['处理成本', '¥300/吨', '设备 ¥8 万起', '¥90/吨'],
      ['学生参与感', '✕', '✕', '✓'],
    ];
    rows.forEach((row, ri) => {
      const y = 1.85 + ri * 0.62;
      if (ri === 0) s.addShape(pptx.ShapeType.rect, { x: 0.7, y, w: 11.9, h: 0.62, fill: { color: C.ink } });
      else if (ri % 2 === 0) s.addShape(pptx.ShapeType.rect, { x: 0.7, y, w: 11.9, h: 0.62, fill: { color: 'F3FBF0' } });
      const widths = [4.4, 2.5, 2.5, 2.5];
      let x = 0.7;
      row.forEach((cell, ci) => {
        const isOurs = ci === 3;
        if (ri === 0 && isOurs) s.addShape(pptx.ShapeType.rect, { x, y, w: widths[ci], h: 0.62, fill: { color: C.yellow } });
        txt(s, cell, x + 0.25, y + 0.1, widths[ci] - 0.5, 0.42, {
          fontSize: 12.5, bold: ri === 0 || isOurs,
          color: ri === 0 ? (isOurs ? C.ink : C.cream) : isOurs ? C.dgreen : ci === 0 ? C.muted : C.ink,
          align: ci === 0 ? 'left' : 'center',
        });
        x += widths[ci];
      });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.7, y: 1.85, w: 11.9, h: 0.62 * 5, fill: { color: C.cream, transparency: 100 }, line: { color: C.ink, width: 1.75 } });
    const moats = [
      ['场景闭环', '校内自产自销，运输半径 < 2km，别人进不来'],
      ['菌剂配方', '与农学院联合实验室，发酵周期仅 24 小时'],
      ['社群网络', '3,400 名校园用户 + 劳动教育课程体系绑定'],
    ];
    moats.forEach(([t, d], i) => {
      const x = 0.7 + i * 4.1;
      card(s, x, 5.35, 3.85, 1.25);
      txt(s, `🛡 ${t}`, x + 0.3, 5.55, 3.3, 0.4, { fontSize: 14, bold: true });
      txt(s, d, x + 0.3, 5.98, 3.35, 0.5, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    num(s, 8);
  }

  // 9 财务与融资
  {
    const s = slide(); head(s, '07 / FINANCE', '¥80 万启动资金，三年跑通 20 所高校');
    card(s, 0.7, 1.95, 5.5, 4.55);
    txt(s, '¥80 万怎么花', 1.0, 2.2, 4.5, 0.4, { fontSize: 16, bold: true });
    [['发酵设备场地', 40], ['农场建设', 25], ['运营与市场', 20], ['小程序迭代', 15]].forEach(([label, pct], i) => {
      const y = 2.85 + i * 0.68;
      txt(s, label, 1.0, y, 1.75, 0.35, { fontSize: 11.5, color: C.muted, bold: true });
      s.addShape(pptx.ShapeType.rect, { x: 2.8, y: y + 0.1, w: 2.2, h: 0.16, fill: { color: 'EDE9E3' }, line: { color: C.ink, width: 0.75 } });
      s.addShape(pptx.ShapeType.rect, { x: 2.8, y: y + 0.1, w: (2.2 * pct) / 40, h: 0.16, fill: { color: i % 2 ? C.yellow : C.green } });
      txt(s, `${pct}%`, 5.05, y, 0.75, 0.35, { fontSize: 12, bold: true, color: C.dgreen, align: 'right' });
    });
    s.addShape(pptx.ShapeType.line, { x: 1.0, y: 5.75, w: 4.9, h: 0, line: { color: C.muted, width: 1, dashType: 'dash' } });
    txt(s, '资金来源：大赛奖金 + 学校创业扶持 + 天使投资', 1.0, 5.9, 4.9, 0.45, { fontSize: 10.5, color: C.muted });

    card(s, 6.5, 1.95, 6.1, 4.55);
    txt(s, '三年营收预测（万元）', 6.8, 2.2, 5, 0.4, { fontSize: 16, bold: true });
    const fc = [
      ['60', '2027', '深耕南溪大学 单校模型打磨', 0.75, C.green],
      ['240', '2028', '复制 6 所高校 区域菌剂代工', 2.1, C.yellow],
      ['780', '2029', '覆盖 20 所高校 课程体系输出', 3.35, C.orange],
    ];
    fc.forEach(([v, yr, desc, h, color], i) => {
      const x = 7.1 + i * 1.85;
      txt(s, v, x, 5.95 - h - 0.4, 1.5, 0.38, { fontSize: 16, bold: true, color: C.dgreen, align: 'center' });
      s.addShape(pptx.ShapeType.rect, {
        x, y: 5.95 - h, w: 1.5, h, fill: { color }, line: { color: C.ink, width: 1.5 },
      });
      txt(s, yr, x, 6.02, 1.5, 0.3, { fontSize: 12, bold: true, align: 'center' });
      txt(s, desc, x - 0.1, 6.32, 1.7, 0.55, { fontSize: 8.5, color: C.muted, align: 'center', valign: 'top' });
    });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.cream } });
    tri(s, 1.1, 1.2);
    tri(s, 11.8, 5.9, 0.45, C.green, -20);
    ringShape(s, 11.3, 1.4);
    ringShape(s, 1.6, 5.3, 0.35, C.yellow);
    txt(s, '+', 3.1, 0.9, 0.5, 0.5, { fontSize: 28, bold: true });
    txt(s, '+', 10.2, 6.2, 0.5, 0.5, { fontSize: 24, bold: true });
    // 贴纸徽章
    s.addShape(pptx.ShapeType.roundRect, {
      x: 5.27, y: 1.15, w: 2.8, h: 0.48, rectRadius: 0.08, fill: { color: C.ink }, rotate: 2,
    });
    txt(s, 'THANK YOU · 请多指教', 5.27, 1.15, 2.8, 0.48, { fontSize: 11.5, bold: true, color: C.yellow, align: 'center', rotate: 2 });
    // 大标题（黄色衬底第二行）
    txt(s, '让每一份剩饭', 0.75, 1.95, 11.85, 1.0, { fontSize: 44, bold: true, align: 'center' });
    s.addShape(pptx.ShapeType.rect, { x: 4.55, y: 3.52, w: 4.2, h: 0.4, fill: { color: C.yellow }, rotate: -1.5 });
    txt(s, '都长成春天', 0.75, 2.95, 11.85, 1.0, { fontSize: 44, bold: true, align: 'center' });
    txt(s, '评委老师，请和我们一起，把循环种进更多校园。', 0.75, 4.15, 11.85, 0.45, { fontSize: 15, color: C.muted, align: 'center', bold: true });
    s.addShape(pptx.ShapeType.line, { x: 2.7, y: 4.95, w: 7.9, h: 0, line: { color: C.ink, width: 1.75 } });
    [['团队邮箱', 'hi@shiguang.example'], ['微信公众号', '拾光农场 SHIGUANG'], ['基地地址', '南溪大学创业孵化基地 3-208']].forEach(([k, v], i) => {
      txt(s, k, 2.6 + i * 2.95, 5.2, 2.9, 0.3, { fontSize: 10, color: C.muted, align: 'center' });
      txt(s, v, 2.6 + i * 2.95, 5.55, 2.9, 0.4, { fontSize: 12.5, bold: true, align: 'center' });
    });
    txt(s, '拾光农场团队 · 感谢聆听 · Q & A', 0.75, 6.45, 11.85, 0.45, { fontSize: 15, color: C.dgreen, align: 'center', bold: true, charSpacing: 1 });
    num(s, 10);
  }

  return pptx;
}
