// 《雨夜出租车》 · 黑色电影 noir 风剧本推介 PPTX（10 页）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: '0D0D0D', paper: '1B1B1B', paper2: '161616', ink: 'E8E8E8', grey: '9A9A9A', dim: '5A5A5A',
  red: 'A31818', line: '333333', hairline: '4A4A4A',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9 → 13.333 x 7.5 in
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '悬疑剧本项目推介';
  pptx.title = '《雨夜出租车》 · 剧本项目推介';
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
  const mono = (s, text, x, y, w, h, opt = {}) =>
    txt(s, text, x, y, w, h, { fontFace: 'Courier New', ...opt });
  const card = (s, x, y, w, h, fill = C.paper) =>
    s.addShape(pptx.ShapeType.rect, {
      x, y, w, h, fill: { color: fill }, line: { color: C.hairline, width: 1 },
    });
  // 百叶窗光影条纹：一簇细长的半透明白色斜条，从左上往右下渐稀
  const blinds = (s, flip = false) => {
    for (let i = 0; i < 7; i++) {
      const x = (flip ? 10.5 - i * 1.9 : -1 + i * 1.9);
      s.addShape(pptx.ShapeType.rect, {
        x, y: -1.6, w: 0.32, h: 6.2 - i * 0.55, rotate: 38,
        fill: { color: 'FFFFFF', transparency: 95 - i * 1 }, line: { type: 'none' },
      });
    }
  };
  const eyebrow = (s, label) => mono(s, label, 0.75, 0.45, 11, 0.3, { fontSize: 10.5, color: C.grey, charSpacing: 3 });
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.75, 0.78, 11.8, 0.7, { fontSize: 27, bold: true });
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 1.6, w: 11.8, h: 0, line: { color: C.hairline, width: 1 } });
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 1.6, w: 1.6, h: 0, line: { color: C.red, width: 1.5 } });
  };
  const num = (s, n) => mono(s, `${String(n).padStart(2, '0')} / 10`, 12.15, 7.08, 0.9, 0.25, { fontSize: 9, color: C.dim, align: 'right' });
  // 聚光灯锥形光
  const spotlight = (s, cx, topW, botW, h) =>
    s.addShape(pptx.ShapeType.trapezoid, {
      x: cx - botW / 2, y: 0, w: botW, h, flipV: true, rotate: 0,
      fill: { color: 'FFFFFF', transparency: 92 }, line: { type: 'none' },
    });

  // 1 封面
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    blinds(s);
    spotlight(s, 8.4, 0.5, 4.5, 5.8);
    s.addShape(pptx.ShapeType.line, { x: 0.9, y: 0.72, w: 11.5, h: 0, line: { color: C.hairline, width: 0.75 } });
    txt(s, '寒声工作室 出品  GUHANSHENG STUDIO PRESENTS', 0.9, 0.82, 11.5, 0.3, { fontSize: 10.5, color: C.grey, align: 'center', charSpacing: 3 });
    txt(s, '一 部 黑 色 电 影   A FILM NOIR', 0.9, 1.9, 11.5, 0.4, { fontSize: 14, color: C.ink, align: 'center', charSpacing: 5, bold: true });
    s.addText([
      { text: '雨夜', options: { color: C.ink } },
      { text: '出租车', options: { color: C.red } },
    ], { x: 0.9, y: 2.35, w: 11.5, h: 1.6, fontSize: 72, bold: true, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', margin: 0, charSpacing: 8 });
    mono(s, '每一个雨夜，都有人没有回家。', 0.9, 4.15, 11.5, 0.4, { fontSize: 15, color: C.grey, align: 'center', charSpacing: 2 });
    // 红色霓虹灯管
    s.addShape(pptx.ShapeType.rect, { x: 5.42, y: 4.78, w: 2.5, h: 0.05, fill: { color: C.red } });
    s.addShape(pptx.ShapeType.line, { x: 0.9, y: 5.45, w: 11.5, h: 0, line: { color: C.hairline, width: 0.75 } });
    [['编剧', '顾寒声'], ['类型', '悬疑 / 犯罪'], ['体量', '院线长片 · 110 分钟'], ['剧本版本', 'V3 · 定稿推介']].forEach(([k, v], i) => {
      const x = 1.7 + i * 2.65;
      mono(s, k, x, 5.7, 2.4, 0.28, { fontSize: 10, color: C.dim, align: 'center' });
      txt(s, v, x, 6.05, 2.4, 0.42, { fontSize: 14.5, bold: true, align: 'center' });
    });
    num(s, 1);
  }

  // 2 一句话梗概
  {
    const s = slide(); head(s, 'LOGLINE / 一句话梗概', '一页纸上，先写下整个故事'); blinds(s);
    card(s, 2.2, 2.0, 8.95, 3.9);
    s.addShape(pptx.ShapeType.ellipse, { x: 6.47, y: 2.2, w: 0.4, h: 0.4, fill: { color: C.bg }, line: { color: C.hairline, width: 1 } });
    const lines = [
      '雨夜十一点，出租车司机陈末在江边载到一位说不出目的地的女人。',
      '她只说：「一直往前开。」',
      '计价器走到天亮之前，他发现自己卷入了一桩十年前的失踪案——',
      '而那个失踪的人，正坐在他的后座上。',
    ];
    lines.forEach((t, i) => {
      if (i === 3) {
        s.addText([
          { text: '而那个失踪的人，正坐在他的', options: { color: C.ink } },
          { text: '后座', options: { color: C.red, bold: true } },
          { text: '上。', options: { color: C.ink } },
        ], { x: 2.75, y: 2.75 + i * 0.72, w: 7.9, h: 0.55, fontSize: 15.5, fontFace: 'Courier New', valign: 'mid', margin: 0 });
      } else {
        mono(s, t, 2.75, 2.75 + i * 0.72, 7.9, 0.55, { fontSize: 15.5 });
      }
    });
    mono(s, 'FIRST DRAFT · 第 47 稿', 8.6, 5.35, 2.2, 0.4, { fontSize: 10, color: C.red, align: 'center', rotate: -6, line: { color: C.red, width: 1 } });
    txt(s, '编剧手记 NOTE —— 悬念不是「发生了什么」，而是「你是谁」。', 0.9, 6.35, 11.5, 0.4, { fontSize: 13, color: C.grey, align: 'center' });
    num(s, 2);
  }

  // 3 故事大纲
  {
    const s = slide(); head(s, 'SYNOPSIS / 故事大纲', '三幕结构：从雨夜开始，到雨停为止'); blinds(s, true);
    const acts = [
      ['卷宗 A', 'FILE NO.01 — ACT ONE', '上车 THE PICK-UP', '第 1–25 分钟', '破产的出租车司机陈末在雨夜接到神秘女人苏晚。她付了三倍车费，条件是「不问、不停、一直开」。后备箱里，有一个上了锁的旧皮箱。', '悬念钩子：皮箱里是什么？'],
      ['卷宗 B', 'FILE NO.02 — ACT TWO', '绕路 THE DETOUR', '第 25–80 分钟', '一路的加油站、废桥与旧旅馆，拼凑出苏晚的真实身份——十年前失踪案的「死者」。警探老魏咬住车尾紧追不放。', '中段反转：死去的人还活着。'],
      ['卷宗 C', 'FILE NO.03 — ACT THREE', '到站 THE DESTINATION', '第 80–110 分钟', '终点不是任何一个地名，而是十年前案发的江堤。陈末必须选择：把她交给法律，还是交给真相。雨停之前，计价器归零。', '结局：正义有价，良心无价。'],
    ];
    acts.forEach(([tab, no, t, min, d, key], i) => {
      const x = 0.75 + i * 4.05, y = 2.05, w = 3.8, h = 4.35;
      card(s, x, y, w, h);
      s.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.07, fill: { color: C.red }, line: { type: 'none' } });
      mono(s, no, x + 0.28, y + 0.25, w - 0.5, 0.28, { fontSize: 9, color: C.dim, charSpacing: 2 });
      txt(s, t, x + 0.28, y + 0.6, w - 0.5, 0.45, { fontSize: 19, bold: true });
      mono(s, min, x + 0.28, y + 1.12, w - 0.5, 0.3, { fontSize: 11, color: C.red });
      txt(s, d, x + 0.28, y + 1.55, w - 0.56, 2.0, { fontSize: 11.5, color: C.grey, valign: 'top', lineSpacingMultiple: 1.35 });
      s.addShape(pptx.ShapeType.line, { x: x + 0.28, y: y + 3.62, w: w - 0.56, h: 0, line: { color: C.hairline, width: 0.75, dashType: 'dash' } });
      mono(s, `★ ${key}`, x + 0.28, y + 3.75, w - 0.56, 0.45, { fontSize: 10.5, color: C.ink });
    });
    num(s, 3);
  }

  // 4 人物小传
  {
    const s = slide(); head(s, 'CHARACTERS / 人物小传', '三个人，一辆车，一夜'); blinds(s);
    const cast = [
      ['KR-1947-03', '陈末', 'THE DRIVER · 出租车司机 · 38 岁', '破产、失眠、话多。欠债八十万，以为这个雨夜只是又多拉了一单生意。', '从「不管闲事」到「多管一次闲事」。', '「我就是个开车的，你们的事跟我没关系。」'],
      ['KR-1947-07', '苏晚', 'THE PASSENGER · 神秘乘客 · 34 岁', '红唇、湿发、一把不属于她的伞。她说她死过一次，这次回来只为取一样东西。', '蛇蝎美人的反写——她是一桩冤案的活证据。', '「别问去哪。你还没到地方过吗？」'],
      ['KR-1947-12', '老魏', 'THE DETECTIVE · 刑侦支队 · 52 岁', '下个月退休。十年前的失踪案是他唯一没结的案子，也是他不敢结的案子。', '猫鼠游戏里，猫和老鼠是同一种动物。', '「这案子我查了十年，是因为我怕。」'],
    ];
    cast.forEach(([no, name, role, bio, arc, line], i) => {
      const x = 0.75 + i * 4.05, y = 2.0, w = 3.8, h = 4.5;
      card(s, x, y, w, h);
      // 照片框位（斜纹感用边框留白代替）
      s.addShape(pptx.ShapeType.rect, { x: x + w - 1.35, y: y + 0.28, w: 0.95, h: 1.15, rotate: 3, fill: { color: '222222' }, line: { color: C.hairline, width: 1 } });
      mono(s, 'PHOTO', x + w - 1.45, y + 0.68, 1.15, 0.3, { fontSize: 7.5, color: C.dim, align: 'center', rotate: 3 });
      mono(s, `档案编号 ${no}`, x + 0.28, y + 0.25, 2.4, 0.28, { fontSize: 9, color: C.dim, charSpacing: 1 });
      txt(s, name, x + 0.28, y + 0.58, 2.2, 0.5, { fontSize: 24, bold: true });
      mono(s, role, x + 0.28, y + 1.18, w - 0.56, 0.3, { fontSize: 10, color: C.red });
      txt(s, bio, x + 0.28, y + 1.62, w - 0.56, 1.05, { fontSize: 11, color: C.grey, valign: 'top', lineSpacingMultiple: 1.3 });
      s.addShape(pptx.ShapeType.line, { x: x + 0.28, y: y + 2.78, w: w - 0.56, h: 0, line: { color: C.hairline, width: 0.75, dashType: 'dash' } });
      txt(s, `人物弧光：${arc}`, x + 0.28, y + 2.9, w - 0.56, 0.75, { fontSize: 10.5, color: C.grey, valign: 'top', lineSpacingMultiple: 1.25 });
      s.addShape(pptx.ShapeType.rect, { x: x + 0.28, y: y + 3.8, w: 0.05, h: 0.5, fill: { color: C.red }, line: { type: 'none' } });
      mono(s, line, x + 0.45, y + 3.8, w - 0.75, 0.55, { fontSize: 10, color: C.ink, italic: true, lineSpacingMultiple: 1.2 });
    });
    num(s, 4);
  }

  // 5 场景氛围
  {
    const s = slide(); head(s, 'ATMOSPHERE / 场景氛围', '潮湿的、发亮的、永不天亮的城市'); blinds(s, true);
    const kws = ['雨刷的节奏', '湿漉漉的霓虹倒影', '一支烧到指头的烟', '后视镜里的眼睛', '电台里的午夜爵士', '计价器的红光', '没人的跨江大桥', '口红印', '百叶窗的影子', '加油站的白炽灯'];
    kws.forEach((k, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 0.75 + col * 2.55, y = 2.05 + row * 0.85;
      const red = (k === '一支烧到指头的烟' || k === '口红印');
      s.addShape(pptx.ShapeType.rect, { x, y, w: 2.4, h: 0.68, fill: { color: '1A1A1A' }, line: { color: red ? C.red : C.hairline, width: 1 } });
      txt(s, k, x, y, 2.4, 0.68, { fontSize: 12, bold: true, align: 'center', color: red ? C.red : C.ink });
    });
    // 剧本片段页
    card(s, 6.1, 1.95, 6.5, 4.5);
    mono(s, '剧本片段  EXCERPT · SCENE 12', 6.4, 2.15, 6, 0.3, { fontSize: 9.5, color: C.dim, charSpacing: 2 });
    s.addShape(pptx.ShapeType.line, { x: 6.4, y: 2.5, w: 5.9, h: 0, line: { color: C.line, width: 0.75 } });
    mono(s, '内景 · 出租车 · 夜', 6.4, 2.65, 5.9, 0.35, { fontSize: 13, bold: true });
    s.addText([
      { text: '雨刮器一下一下地摆。计价器红色的数字跳动：', options: { color: C.grey } },
      { text: '47.5', options: { color: C.red, bold: true } },
      { text: '。后视镜里，苏晚在看窗外，没有目的地。', options: { color: C.grey } },
    ], { x: 6.4, y: 3.1, w: 5.9, h: 0.85, fontSize: 11.5, fontFace: 'Courier New', valign: 'top', margin: 0, lineSpacingMultiple: 1.3 });
    mono(s, '陈末', 8.6, 3.98, 2, 0.3, { fontSize: 12, bold: true });
    mono(s, '小姐，都快绕城一圈了。你到底去哪儿？', 7.3, 4.3, 5, 0.32, { fontSize: 12 });
    mono(s, '苏晚', 8.6, 4.72, 2, 0.3, { fontSize: 12, bold: true });
    mono(s, '（隔了很久）去一个十年前就该到的地方。', 7.3, 5.04, 5, 0.32, { fontSize: 12 });
    mono(s, '陈末不再问了。雨更大了。电台里有人在唱一首很老的歌。', 6.4, 5.5, 5.9, 0.6, { fontSize: 11.5, color: C.grey, valign: 'top', lineSpacingMultiple: 1.3 });
    num(s, 5);
  }

  // 6 为什么是现在
  {
    const s = slide(); head(s, 'WHY NOW / 为什么是现在', '悬疑类型片，正处在十年最好的窗口'); blinds(s);
    const stats = [
      ['¥41 亿', '2026 悬疑片票房', '国产悬疑犯罪类票房连续三年攀升，2026 年预计占国产片大盘的 18%。'],
      ['+67%', '观众需求增长', '购票平台「想看」标签中悬疑类同比增幅第一，女性观众占比升至 58%。'],
      ['3200 万', '中等成本最优区间', '近三年票房前五的国产悬疑片，制作成本集中在 2500–4000 万区间。'],
    ];
    stats.forEach(([v, t, d], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 2.0, 3.8, 3.2);
      mono(s, v, x + 0.3, 2.3, 3.2, 0.75, { fontSize: 32, bold: true });
      txt(s, t, x + 0.3, 3.15, 3.2, 0.45, { fontSize: 16, bold: true });
      txt(s, d, x + 0.3, 3.7, 3.2, 1.2, { fontSize: 11.5, color: C.grey, valign: 'top', lineSpacingMultiple: 1.3 });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 5.65, w: 0.07, h: 0.75, fill: { color: C.red }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 0.82, y: 5.65, w: 11.73, h: 0.75, fill: { color: '1C0D0D' }, line: { type: 'none' } });
    txt(s, '→ 窗口逻辑：大制作疲软，强类型 + 强氛围 + 中等成本的悬疑片正在复制当年「黑色电影」以小博大的路径。', 1.1, 5.8, 11.2, 0.5, { fontSize: 14, color: C.ink });
    num(s, 6);
  }

  // 7 对标影片
  {
    const s = slide(); head(s, 'REFERENCES / 对标影片', '我们站在哪些作品的影子里'); blinds(s, true);
    const rows = [
      ['维度', '《M 城谋杀案》式冷峻', '《长夜》式宿命感', '《渡口女人》式凝视', '《雨夜出租车》'],
      ['空间策略', '全城实景', '荒原公路', '封闭小镇', '一辆车 + 一条雨夜环线'],
      ['叙事视角', '警探视角', '逃犯视角', '旁观者视角', '司机的「路人」视角'],
      ['视觉母题', '阴影与楼梯', '雾与旷野', '窗与镜子', '雨刷 / 后视镜 / 百叶窗光纹'],
      ['成本量级', '¥9,000 万', '¥6,500 万', '¥4,800 万', '¥3,200 万'],
    ];
    const widths = [1.9, 2.4, 2.1, 2.3, 3.1];
    rows.forEach((row, ri) => {
      const y = 1.95 + ri * 0.82;
      if (ri === 0) s.addShape(pptx.ShapeType.rect, { x: 0.75, y, w: 11.8, h: 0.82, fill: { color: '242424' } });
      else if (ri % 2 === 0) s.addShape(pptx.ShapeType.rect, { x: 0.75, y, w: 11.8, h: 0.82, fill: { color: '151515' } });
      // 本作列高亮
      s.addShape(pptx.ShapeType.rect, { x: 0.75 + 8.7, y, w: 3.1, h: 0.82, fill: { color: '2A1212' }, line: { type: 'none' } });
      let x = 0.75;
      row.forEach((cell, ci) => {
        txt(s, cell, x + 0.2, y + 0.16, widths[ci] - 0.35, 0.5, {
          fontSize: ri === 0 ? 12.5 : 12, bold: ri === 0 || ci === 4,
          color: ci === 4 ? (ri === 0 ? C.red : C.ink) : (ci === 0 ? C.grey : C.dim),
          align: ci === 0 ? 'left' : 'center',
          fontFace: ci === 0 ? 'Courier New' : 'Microsoft YaHei',
        });
        x += widths[ci];
      });
    });
    txt(s, '不为致敬而致敬 —— 我们取黑色电影的光影语法，讲一个完全当代的中国故事。', 0.75, 6.45, 11.8, 0.4, { fontSize: 13.5, color: C.grey, align: 'center' });
    num(s, 7);
  }

  // 8 制作构想
  {
    const s = slide(); head(s, 'PRODUCTION / 制作构想', '一部「可控」的电影：成本、周期、取景'); blinds(s);
    const prods = [
      ['预算 BUDGET', '¥3,200 万', ['中等成本，主演片酬占比控制在 28%', '夜戏为主，天然省美术置景费用', '70% 场景发生在车内与三处主景']],
      ['周期 SCHEDULE', '38 个拍摄日', ['夜戏 26 天 + 日戏 12 天，一机到底', '前期筹备 90 天，后期 120 天', '雨戏用人工降雨棚拍，进度可控']],
      ['取景 LOCATIONS', '3 座城市候选', ['重庆：坡道、江雾、立体高架', '武汉：跨江大桥与老城轮渡', '上海近郊：民国旧建筑与雨夜霓虹']],
    ];
    prods.forEach(([tag, big, items], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 2.0, 3.8, 3.3);
      mono(s, tag, x + 0.3, 2.25, 3.2, 0.3, { fontSize: 10, color: C.dim, charSpacing: 2 });
      mono(s, big, x + 0.3, 2.6, 3.2, 0.65, { fontSize: 27, bold: true });
      items.forEach((t, j) => {
        s.addShape(pptx.ShapeType.rect, { x: x + 0.3, y: 3.5 + j * 0.52, w: 0.1, h: 0.1, fill: { color: C.red }, line: { type: 'none' } });
        txt(s, t, x + 0.52, 3.38 + j * 0.52, 3.0, 0.45, { fontSize: 11, color: C.grey });
      });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 5.7, w: 0.07, h: 0.72, fill: { color: C.red }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.rect, { x: 0.82, y: 5.7, w: 11.73, h: 0.72, fill: { color: '1C0D0D' }, line: { type: 'none' } });
    txt(s, '→ 制作哲学：限制即风格。一辆车、一夜、三个人 —— 限制越少的选择，越多风格的纵深。', 1.1, 5.85, 11.2, 0.5, { fontSize: 14, color: C.ink });
    num(s, 8);
  }

  // 9 主创与进度
  {
    const s = slide(); head(s, 'TEAM & STATUS / 主创与进度', '剧本已经在了，缺的是让它下雨的人'); blinds(s, true);
    // 左：编剧阐述
    card(s, 0.75, 2.0, 5.75, 4.45);
    mono(s, 'CASE FILE · 编剧阐述', 1.05, 2.25, 5, 0.3, { fontSize: 9.5, color: C.dim, charSpacing: 2 });
    txt(s, '顾寒声', 1.05, 2.6, 5, 0.55, { fontSize: 27, bold: true });
    mono(s, '编剧 · 独立撰稿人', 1.05, 3.2, 5, 0.3, { fontSize: 11.5, color: C.red });
    txt(s, '前调查记者，八年罪案报道经历，转过行之后只写黑色故事。两部长片剧本入围 FIRST 青年电影展创投会，短片剧本《末班》获青葱计划十强。', 1.05, 3.65, 5.1, 1.35, { fontSize: 12, color: C.grey, valign: 'top', lineSpacingMultiple: 1.35 });
    s.addShape(pptx.ShapeType.rect, { x: 1.05, y: 5.15, w: 0.05, h: 1.05, fill: { color: C.red }, line: { type: 'none' } });
    mono(s, '「我写了十年别人的罪案。这一次，我想写一个好人怎么在一个雨夜里输掉，又怎么赢回来。」', 1.25, 5.15, 4.95, 1.05, { fontSize: 11.5, italic: true, valign: 'top', lineSpacingMultiple: 1.3 });
    // 右：剧本进度
    card(s, 6.8, 2.0, 5.75, 4.45);
    mono(s, 'STATUS · 剧本进度', 7.1, 2.25, 5, 0.3, { fontSize: 9.5, color: C.dim, charSpacing: 2 });
    const rows = [['剧本完成度', 100, '100%'], ['分场大纲定稿', 100, 'V3 定稿'], ['主创洽谈', 40, '进行中']];
    rows.forEach(([label, pct, val], i) => {
      const y = 2.7 + i * 0.62;
      mono(s, label, 7.1, y, 1.9, 0.35, { fontSize: 11.5, color: C.grey });
      s.addShape(pptx.ShapeType.rect, { x: 9.05, y: y + 0.1, w: 2.3, h: 0.16, fill: { color: '0A0A0A' }, line: { color: C.hairline, width: 0.75 } });
      s.addShape(pptx.ShapeType.rect, { x: 9.05, y: y + 0.1, w: 2.3 * pct / 100, h: 0.16, fill: { color: C.ink }, line: { type: 'none' } });
      mono(s, val, 11.45, y, 0.95, 0.35, { fontSize: 11, bold: true, align: 'right' });
    });
    s.addShape(pptx.ShapeType.line, { x: 7.1, y: 4.72, w: 5.15, h: 0, line: { color: C.hairline, width: 0.75, dashType: 'dash' } });
    [['2026 Q4', '确认导演与主演班底，完成立项备案'], ['2027 Q2', '开机，38 个拍摄日'], ['2028 元旦档', '目标公映 · 电影节先导']].forEach(([q, t], i) => {
      const y = 4.9 + i * 0.55;
      s.addShape(pptx.ShapeType.ellipse, { x: 7.1, y: y + 0.07, w: 0.18, h: 0.18, fill: { color: C.bg }, line: { color: C.red, width: 1.5 } });
      mono(s, q, 7.45, y, 1.6, 0.32, { fontSize: 11, bold: true });
      txt(s, t, 9.05, y, 3.4, 0.32, { fontSize: 10.5, color: C.grey });
    });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    blinds(s);
    spotlight(s, 6.67, 0.5, 4, 5);
    // 剧本最后一页
    card(s, 3.9, 0.85, 5.55, 3.1);
    mono(s, '内景 · 出租车 · 黎明', 4.2, 1.1, 5, 0.32, { fontSize: 12.5, bold: true });
    mono(s, '雨刷停了。计价器归零。苏晚下车，没有回头。', 4.2, 1.5, 5, 0.55, { fontSize: 11, color: C.grey, lineSpacingMultiple: 1.25 });
    mono(s, '苏晚', 6.35, 2.05, 1, 0.3, { fontSize: 11.5, bold: true });
    mono(s, '雨总会停的。', 4.9, 2.4, 3.5, 0.5, { fontSize: 17, bold: true, color: C.red });
    mono(s, 'FADE OUT.', 4.2, 3.15, 5, 0.3, { fontSize: 9.5, color: C.dim, charSpacing: 3 });
    // 红色霓虹线
    s.addShape(pptx.ShapeType.rect, { x: 5.92, y: 4.35, w: 1.5, h: 0.05, fill: { color: C.red } });
    txt(s, '《雨夜出租车》', 0.9, 4.6, 11.5, 0.7, { fontSize: 34, bold: true, align: 'center', charSpacing: 6 });
    mono(s, 'RAINY NIGHT TAXI', 0.9, 5.35, 11.5, 0.35, { fontSize: 12, color: C.grey, align: 'center', charSpacing: 6 });
    s.addShape(pptx.ShapeType.line, { x: 3.2, y: 6.0, w: 6.9, h: 0, line: { color: C.hairline, width: 0.75 } });
    [['编剧', '顾寒声'], ['剧本洽谈', 'script@guhansheng.example'], ['电话', '138-0000-1947']].forEach(([k, v], i) => {
      const x = 2.9 + i * 2.75;
      mono(s, k, x, 6.2, 2.5, 0.28, { fontSize: 9.5, color: C.dim, align: 'center' });
      mono(s, v, x, 6.55, 2.5, 0.38, { fontSize: 13, align: 'center' });
    });
    txt(s, '剧 终', 0.9, 7.02, 11.5, 0.32, { fontSize: 12, color: C.dim, align: 'center', charSpacing: 8 });
    num(s, 10);
  }

  return pptx;
}
