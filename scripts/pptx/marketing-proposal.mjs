// 山雾茶事 MISTTEA · 2026 夏季新品营销方案 PPTX（10 页，奶油杂志风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'FDF6EC', white: 'FFFDF7', ink: '26221D',
  pink: 'F1546C', yellow: 'FFC531', green: '6AA84F',
  muted: '7A7263', line: '26221D',
  pinkSoft: 'FDE2E6', yellowSoft: 'FFF0C8', greenSoft: 'E5F0DA',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '品牌营销方案';
  pptx.title = '山雾茶事 MISTTEA · 2026 夏季新品上市营销方案';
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
  const card = (s, x, y, w, h, fill = C.white) =>
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, rectRadius: 0.14,
      fill: { color: fill }, line: { color: C.line, width: 1.75 },
      shadow: { type: 'outer', color: '26221D', opacity: 0.2, blur: 2, offset: 3, angle: 45 },
    });
  // 贴纸标签：倾斜无法实现，用色块+粗边框模拟
  const sticker = (s, label, x, y, w, fill, color = C.ink) => {
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h: 0.42, rectRadius: 0.1,
      fill: { color: fill }, line: { color: C.line, width: 1.5 },
    });
    txt(s, label, x, y, w, 0.42, { fontSize: 12, bold: true, color, align: 'center', charSpacing: 1 });
  };
  const head = (s, label, title, fill, tcolor) => {
    sticker(s, label, 0.75, 0.5, 1.9, fill, tcolor);
    txt(s, title, 0.75, 1.1, 11.8, 0.75, { fontSize: 30, bold: true });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: C.muted, align: 'right', bold: true });
  // 圆点阵装饰
  const dots = (s, x, y, cols, rows, gap = 0.28) => {
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        s.addShape(pptx.ShapeType.ellipse, {
          x: x + c * gap, y: y + r * gap, w: 0.07, h: 0.07,
          fill: { color: 'B8AE9C' }, line: { type: 'none' },
        });
  };

  // 1 封面
  {
    const s = slide();
    // 右上黄色大色块 + 左下珊瑚粉圆 + 绿色圆环
    s.addShape(pptx.ShapeType.roundRect, {
      x: 10.2, y: -1.8, w: 5, h: 5, rectRadius: 2.5,
      fill: { color: C.yellow }, line: { type: 'none' },
    });
    s.addShape(pptx.ShapeType.ellipse, { x: -1.5, y: 5.8, w: 3.2, h: 3.2, fill: { color: C.pink }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 10.6, y: 4.9, w: 1.7, h: 1.7, fill: { type: 'none' }, line: { color: C.green, width: 6 } });
    dots(s, 0.75, 2.2, 8, 3);
    dots(s, 9.9, 5.9, 6, 3);
    // 品牌行
    s.addShape(pptx.ShapeType.roundRect, { x: 0.75, y: 0.7, w: 0.52, h: 0.52, rectRadius: 0.12, fill: { color: C.ink }, line: { type: 'none' } });
    txt(s, '雾', 0.75, 0.7, 0.52, 0.52, { fontSize: 18, bold: true, color: C.yellow, align: 'center' });
    txt(s, '山雾茶事  MISTTEA', 1.42, 0.72, 5, 0.48, { fontSize: 16, bold: true });
    // 贴纸 + 主标题
    sticker(s, 'NEW DROP · 夏日限定', 0.75, 2.0, 2.75, C.pink, 'FFFFFF');
    s.addText([
      { text: '把夏天', options: { color: C.ink, breakLine: true } },
      { text: '泡进茶里', options: { color: C.pink } },
    ], { x: 0.75, y: 2.65, w: 10.5, h: 2.1, fontSize: 52, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    // 高亮下划线
    s.addShape(pptx.ShapeType.rect, { x: 0.8, y: 4.28, w: 4.3, h: 0.22, fill: { color: C.yellow }, line: { type: 'none' } });
    txt(s, '2026 夏季新品上市 · 整合营销方案', 0.75, 4.85, 9, 0.45, { fontSize: 19, color: C.muted });
    // 底部信息
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 5.75, w: 11.8, h: 0, line: { color: C.ink, width: 1.75 } });
    [['提案方', '青空创意 品牌部'], ['Campaign 周期', '2026.05 — 08'], ['版本', 'V1.0']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 3.4, 5.95, 3, 0.3, { fontSize: 11, color: C.muted });
      txt(s, v, 0.75 + i * 3.4, 6.28, 3, 0.45, { fontSize: 17, bold: true });
    });
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide(); head(s, 'INDEX', '这份方案，聊什么', C.yellow);
    dots(s, 11.7, 0.6, 5, 3);
    const items = [
      ['01', '市场洞察', '年轻人怎么喝茶'],
      ['02', '新品介绍', '三款夏日限定，先喝为敬'],
      ['03', '创意与节奏', '主题、传播阶段与内容规划'],
      ['04', '渠道与达人', '声量从哪里来'],
      ['05', '预算与目标', '钱怎么花，怎么算赢'],
    ];
    const colors = [C.pink, C.yellow, C.green, C.pink, C.yellow];
    items.forEach(([n, t, d], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.1 + Math.floor(i / 2) * 1.65;
      card(s, x, y, 5.75, 1.4);
      txt(s, n, x + 0.35, y + 0.32, 1.1, 0.75, { fontSize: 32, bold: true, color: colors[i] });
      txt(s, t, x + 1.55, y + 0.22, 3.9, 0.5, { fontSize: 20, bold: true });
      txt(s, d, x + 1.55, y + 0.78, 4, 0.4, { fontSize: 12.5, color: C.muted });
    });
    num(s, 2);
  }

  // 3 市场洞察
  {
    const s = slide(); head(s, '01 / INSIGHT', '这届年轻人，正在重新定义喝茶', C.green, 'FFFFFF');
    dots(s, 11.7, 0.6, 5, 3);
    const stats = [
      ['68%', '下单主力是 Z 世代', '18-28 岁贡献了近七成现制茶饮订单，一杯茶是社交货币，也是情绪出口。', C.pink],
      ['4.2 次', '每周人均茶饮消费', '高频、低决策成本，「好喝」之外，「好拍」「好玩」决定复购。', 'D9A200'],
      ['¥2,300 亿', '2026 现制茶饮市场', '规模持续增长但同质化严重，新品窗口期只有 6-8 周，声量必须抢跑。', C.green],
    ];
    stats.forEach(([v, t, d, color], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 2.05, 3.8, 3.2);
      txt(s, v, x + 0.3, 2.35, 3.2, 0.85, { fontSize: 32, bold: true, color });
      txt(s, t, x + 0.3, 3.3, 3.2, 0.5, { fontSize: 16, bold: true });
      txt(s, d, x + 0.3, 3.95, 3.2, 1.1, { fontSize: 12, color: C.muted, valign: 'top' });
    });
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.75, y: 5.7, w: 11.8, h: 0.85, rectRadius: 0.12,
      fill: { color: C.yellow }, line: { color: C.line, width: 1.75 },
    });
    txt(s, '→ 年轻人买的不是一杯茶，是一个可以分享的夏天。', 1.05, 5.85, 11.2, 0.55, { fontSize: 17, bold: true });
    num(s, 3);
  }

  // 4 新品介绍
  {
    const s = slide(); head(s, '02 / PRODUCTS', '三款夏日限定，先喝为敬', C.pink, 'FFFFFF');
    dots(s, 11.7, 0.6, 5, 3);
    const prods = [
      ['云雾西瓜冰', 'WATERMELON CLOUD', '手捣麒麟瓜 × 高山云雾绿茶，顶部是咸话梅奶盖，第一口像咬进一整个夏天。', '¥19', C.pink, '主打'],
      ['一颗柠檬海', 'LEMON OCEAN', '整颗香水柠檬现切暴打，融入蝶豆花渐变蓝冰，分层像海，拍照自带滤镜。', '¥16', C.yellow, '颜值担当'],
      ['冷萃青梅露', 'GREEN PLUM BREW', '12 小时低温冷萃青梅，气泡水打底微酸回甘，0 负担，夏日续命水。', '¥17', C.green, '清爽系'],
    ];
    prods.forEach(([name, en, desc, price, color, tag], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 2.1, 3.8, 4.15);
      // 纯形状杯子：杯身 + 液体 + 吸管
      const cx = x + 1.72;
      s.addShape(pptx.ShapeType.roundRect, { x: cx, y: 2.45, w: 0.62, h: 1.05, rectRadius: 0.14, fill: { color: 'FFFFFF' }, line: { color: C.line, width: 1.5 } });
      s.addShape(pptx.ShapeType.roundRect, { x: cx + 0.05, y: 2.85, w: 0.52, h: 0.6, rectRadius: 0.1, fill: { color }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.rect, { x: cx + 0.18, y: 2.22, w: 0.09, h: 0.45, fill: { color: C.ink }, line: { type: 'none' }, rotate: 15 });
      sticker(s, tag, x + 2.55, 2.0, 1.1, color, color === C.yellow ? C.ink : 'FFFFFF');
      txt(s, name, x + 0.2, 3.68, 3.4, 0.5, { fontSize: 20, bold: true, align: 'center' });
      txt(s, en, x + 0.2, 4.2, 3.4, 0.3, { fontSize: 9, color: C.muted, align: 'center', charSpacing: 2, bold: true });
      txt(s, desc, x + 0.35, 4.6, 3.1, 0.95, { fontSize: 11, color: C.muted, valign: 'top', align: 'center' });
      txt(s, price, x + 0.2, 5.55, 3.4, 0.55, { fontSize: 26, bold: true, color: color === C.yellow ? 'D9A200' : color, align: 'center' });
    });
    txt(s, '全线升级 0 香精现萃茶底 · 7 月 1 日全国 320 家门店同步上市', 0.75, 6.55, 11.8, 0.4, { fontSize: 13, color: C.muted, align: 'center' });
    num(s, 4);
  }

  // 5 Campaign 创意
  {
    const s = slide(); head(s, '03 / BIG IDEA', 'Campaign 主题', C.yellow);
    dots(s, 11.7, 0.6, 5, 3);
    // 左侧大创意
    s.addShape(pptx.ShapeType.ellipse, { x: 0.5, y: 2.2, w: 5.6, h: 3.6, fill: { color: C.yellowSoft }, line: { type: 'none' } });
    txt(s, '把夏天', 1.0, 2.6, 4.9, 0.95, { fontSize: 40, bold: true, align: 'center' });
    txt(s, '泡进茶里', 1.0, 3.55, 4.9, 0.95, { fontSize: 40, bold: true, color: C.pink, align: 'center' });
    sticker(s, 'SOAK YOUR SUMMER', 1.35, 4.75, 2.2, C.pink, 'FFFFFF');
    sticker(s, '#泡一杯夏天', 3.75, 4.95, 1.8, C.green, 'FFFFFF');
    // 右侧阐述
    txt(s, '为什么是「泡」？', 6.5, 2.1, 6, 0.45, { fontSize: 16, bold: true });
    txt(s, '泡茶是动作，浸泡是状态——这个夏天不想卷了，只想泡着。一语双关，把产品工艺和年轻人的情绪焊在一起。', 6.5, 2.55, 5.9, 0.95, { fontSize: 12.5, color: C.muted, valign: 'top' });
    txt(s, '核心场景', 6.5, 3.65, 6, 0.45, { fontSize: 16, bold: true });
    txt(s, '空调房、露营地、海边音乐节、傍晚的天台——每一杯山雾，都是「泡夏天」的入场券。', 6.5, 4.1, 5.9, 0.85, { fontSize: 12.5, color: C.muted, valign: 'top' });
    sticker(s, '主话题 #泡一杯夏天', 6.5, 5.15, 2.3, C.pink, 'FFFFFF');
    sticker(s, 'slogan：先泡为敬', 9.0, 5.15, 2.1, C.yellow, C.ink);
    sticker(s, '暗号：这杯我泡了', 6.5, 5.75, 2.2, C.green, 'FFFFFF');
    num(s, 5);
  }

  // 6 传播节奏
  {
    const s = slide(); head(s, '03 / ROADMAP', '三波节奏，层层引爆', C.green, 'FFFFFF');
    dots(s, 11.7, 0.6, 5, 3);
    s.addShape(pptx.ShapeType.line, { x: 1.2, y: 2.45, w: 10.9, h: 0, line: { color: C.ink, width: 1.5, dashType: 'dash' } });
    const steps = [
      ['5.15 — 5.31', '预热期 · 悬念种草', ['悬念海报「这个夏天有点东西」倒计时', 'KOC 盲测笔记 100 篇铺设搜索', '门店杯套预告，扫码抽免单券'], C.pink],
      ['6.01 — 6.20', '爆发期 · 集中引爆', ['头部 KOL 首发开箱 + 主题曲短视频', '抖音挑战赛 #泡一杯夏天 上线', '新品上市直播，首发 5 折券 3 万张'], C.yellow],
      ['6.21 — 8.15', '延续期 · 长尾沉淀', ['三城快闪店巡回（成都 / 上海 / 广州）', 'UGC 二创激励，晒图赢年度畅饮卡', '会员积分翻倍，复购券定向召回'], C.green],
    ];
    steps.forEach(([date, title, points, color], i) => {
      const x = 0.75 + i * 4.05;
      s.addShape(pptx.ShapeType.ellipse, { x: x + 1.65, y: 2.28, w: 0.34, h: 0.34, fill: { color }, line: { color: C.line, width: 1.5 } });
      card(s, x, 2.9, 3.8, 3.6);
      sticker(s, date, x + 0.3, 3.15, 1.7, color, color === C.yellow ? C.ink : 'FFFFFF');
      txt(s, title, x + 0.3, 3.75, 3.2, 0.45, { fontSize: 15.5, bold: true });
      points.forEach((p, j) =>
        txt(s, `• ${p}`, x + 0.3, 4.3 + j * 0.65, 3.25, 0.6, { fontSize: 11, color: C.muted, valign: 'top' }));
    });
    num(s, 6);
  }

  // 7 渠道矩阵
  {
    const s = slide(); head(s, '04 / CHANNELS', '声量从哪里来', C.pink, 'FFFFFF');
    dots(s, 11.7, 0.6, 5, 3);
    const chs = [
      ['小红书', '种草主阵地：新品测评、点单攻略、隐藏菜单，抢占「夏天喝什么」搜索心智。', '种草 · 搜索', C.pinkSoft, C.pink],
      ['抖音', '破圈放大器：挑战赛 + 达人剧情短视频 + 直播带货，打爆单品种草转化闭环。', '破圈 · 转化', C.yellowSoft, 'D9A200'],
      ['线下快闪', '体验打卡地：三城「泡夏补给站」，限定周边 + 互动装置，反哺线上二次传播。', '体验 · 打卡', C.greenSoft, C.green],
      ['微信私域', '留存沉淀池：会员社群专属福利、拼团裂变、积分翻倍，把声量变成复购。', '留存 · 复购', 'ECE7DD', C.ink],
    ];
    chs.forEach(([name, desc, tag, soft, color], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.1 + Math.floor(i / 2) * 2.05;
      card(s, x, y, 5.75, 1.8);
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.3, y: y + 0.4, w: 1.0, h: 1.0, rectRadius: 0.2, fill: { color: soft }, line: { color: C.line, width: 1.5 } });
      txt(s, name.slice(0, 1), x + 0.3, y + 0.4, 1.0, 1.0, { fontSize: 24, bold: true, color, align: 'center' });
      txt(s, name, x + 1.55, y + 0.28, 3, 0.45, { fontSize: 18, bold: true });
      txt(s, desc, x + 1.55, y + 0.78, 3.95, 0.85, { fontSize: 11, color: C.muted, valign: 'top' });
      sticker(s, tag, x + 4.15, y + 0.18, 1.4, C.paper, C.ink);
    });
    txt(s, '策略：小红书种、抖音爆、线下沉、私域留 —— 四轮驱动，互相导流。', 0.75, 6.45, 11.8, 0.4, { fontSize: 14, bold: true, align: 'center' });
    num(s, 7);
  }

  // 8 KOL 投放
  {
    const s = slide(); head(s, '04 / KOL PLAN', '达人分层投放计划', C.yellow);
    dots(s, 11.7, 0.6, 5, 3);
    const rows = [
      ['头部达人', '3 位', '500 万+', '首发开箱 · 定制剧情视频', '40%', C.pink],
      ['腰部达人', '25 位', '50 — 200 万', '场景化种草 · 点单攻略', '35%', 'D9A200'],
      ['KOC 素人', '120 位', '1 — 10 万', '真实测评 · 门店探店笔记', '25%', C.green],
    ];
    // 表头
    s.addShape(pptx.ShapeType.roundRect, { x: 0.75, y: 2.0, w: 11.8, h: 0.62, rectRadius: 0.1, fill: { color: C.ink }, line: { type: 'none' } });
    const widths = [2.4, 1.3, 2.0, 4.1, 2.0];
    const heads = ['层级', '数量', '粉丝量级', '内容形式', '预算占比'];
    let hx = 0.75;
    heads.forEach((h, ci) => {
      txt(s, h, hx + 0.25, 2.08, widths[ci] - 0.4, 0.45, { fontSize: 13, bold: true, color: C.yellow });
      hx += widths[ci];
    });
    rows.forEach((row, ri) => {
      const y = 2.72 + ri * 0.72;
      card(s, 0.75, y, 11.8, 0.62);
      let x = 0.75;
      row.slice(0, 4).forEach((cell, ci) => {
        txt(s, ci === 0 ? `● ${cell}` : cell, x + 0.25, y + 0.09, widths[ci] - 0.4, 0.45, {
          fontSize: 13, bold: ci === 0, color: ci === 0 ? row[5] : C.ink,
        });
        x += widths[ci];
      });
      txt(s, row[4], x + 0.25, y + 0.06, widths[4] - 0.4, 0.5, { fontSize: 17, bold: true, color: row[5] });
    });
    const notes = [
      ['选人标准', '美食 / 生活方式垂类优先，近 30 天互动率 ≥ 5%，拒绝「数据好看的僵尸号」。'],
      ['投放节奏', '头部打前阵定调性，腰部在爆发期密集铺量，KOC 全程渗透保证长尾热度。'],
      ['效果兜底', '与达人约定 CPM 保底，头部合作含 1 条追加授权，素材可用于官方二投。'],
    ];
    notes.forEach(([t, d], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 5.15, 3.8, 1.55);
      txt(s, `● ${t}`, x + 0.3, 5.32, 3.2, 0.4, { fontSize: 14, bold: true, color: [C.pink, 'D9A200', C.green][i] });
      txt(s, d, x + 0.3, 5.75, 3.25, 0.85, { fontSize: 11, color: C.muted, valign: 'top' });
    });
    num(s, 8);
  }

  // 9 预算与 KPI
  {
    const s = slide(); head(s, '05 / BUDGET & KPI', '¥300 万，怎么花，怎么算赢', C.green, 'FFFFFF');
    dots(s, 11.7, 0.6, 5, 3);
    card(s, 0.75, 2.05, 6.1, 4.6);
    txt(s, '预算分配', 1.1, 2.3, 4, 0.45, { fontSize: 18, bold: true });
    const funds = [
      ['KOL 投放', 40, C.pink], ['平台流量采买', 25, C.yellow],
      ['线下快闪', 20, C.green], ['创意与制作', 15, C.ink],
    ];
    funds.forEach(([label, pct, color], i) => {
      const y = 3.0 + i * 0.75;
      txt(s, label, 1.1, y, 2.0, 0.4, { fontSize: 12.5, bold: true, color: C.muted });
      s.addShape(pptx.ShapeType.roundRect, { x: 3.15, y: y + 0.1, w: 2.5, h: 0.22, rectRadius: 0.11, fill: { color: 'FFFFFF' }, line: { color: C.line, width: 1.25 } });
      s.addShape(pptx.ShapeType.roundRect, { x: 3.15, y: y + 0.1, w: 2.5 * pct / 100, h: 0.22, rectRadius: 0.11, fill: { color }, line: { type: 'none' } });
      txt(s, `${pct}%`, 5.75, y, 0.8, 0.4, { fontSize: 14, bold: true, align: 'right' });
    });
    txt(s, '总预算 ¥300 万（占比：粉 KOL · 黄流量 · 绿快闪 · 墨制作）', 1.1, 6.05, 5.5, 0.35, { fontSize: 11, color: C.muted });
    const kpis = [
      ['8,000 万+', '全网总曝光', C.pink], ['50 万+', 'UGC 互动量', 'D9A200'],
      ['200 万杯', '新品总销量', C.green], ['1 : 4.5', '目标 ROI', C.ink],
    ];
    kpis.forEach(([v, l, color], i) => {
      const x = 7.25 + (i % 2) * 2.75, y = 2.05 + Math.floor(i / 2) * 2.4;
      card(s, x, y, 2.55, 2.2);
      txt(s, v, x + 0.15, y + 0.5, 2.25, 0.7, { fontSize: 24, bold: true, color, align: 'center' });
      txt(s, l, x + 0.15, y + 1.3, 2.25, 0.4, { fontSize: 12, color: C.muted, align: 'center', bold: true });
    });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    s.addShape(pptx.ShapeType.roundRect, { x: 10.8, y: 5.2, w: 4.5, h: 4.5, rectRadius: 2.2, fill: { color: C.green }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 1.2, y: 0.9, w: 1.5, h: 1.5, fill: { type: 'none' }, line: { color: C.pink, width: 5 } });
    dots(s, 10.2, 0.8, 6, 3);
    dots(s, 1.0, 5.9, 7, 3);
    sticker(s, 'CHEERS TO SUMMER', 5.35, 1.5, 2.65, C.yellow, C.ink);
    s.addText([
      { text: '这个夏天，', options: { color: C.ink, breakLine: true } },
      { text: '一起', options: { color: C.ink } },
      { text: '泡', options: { color: C.pink } },
      { text: '出点动静', options: { color: C.ink } },
    ], { x: 0.75, y: 2.2, w: 11.8, h: 2, fontSize: 44, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0, align: 'center' });
    txt(s, '山雾茶事 2026 夏季 Campaign · 期待与您碰杯', 0.75, 4.35, 11.8, 0.5, { fontSize: 17, color: C.muted, align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: 3.2, y: 5.15, w: 6.9, h: 0, line: { color: C.ink, width: 1.75 } });
    [['项目负责人', '江晚 · 品牌总监'], ['联系邮箱', 'hello@misttea.example'], ['品牌官网', 'misttea.example']].forEach(([k, v], i) => {
      txt(s, k, 2.9 + i * 2.9, 5.4, 2.8, 0.3, { fontSize: 11, color: C.muted, align: 'center' });
      txt(s, v, 2.9 + i * 2.9, 5.72, 2.8, 0.4, { fontSize: 13.5, bold: true, align: 'center' });
    });
    txt(s, '感谢聆听 · 先泡为敬', 0.75, 6.5, 11.8, 0.5, { fontSize: 19, bold: true, color: C.pink, align: 'center' });
    num(s, 10);
  }

  return pptx;
}
