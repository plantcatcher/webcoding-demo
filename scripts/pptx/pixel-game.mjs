// 星露谷客栈 · 像素游戏风立项汇报 PPTX（10 页，8-bit 复古像素风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: '1A1C2C', bg2: '22253D', deep: '14162A', ink: 'F4F4F8', muted: '8A8FA8',
  red: 'E8323E', blue: '41A6F6', yellow: 'F7D51D', green: '5FC54E',
  dark: '0C0D16', heartoff: '4A4F6E',
};

// ———— 像素画矩阵（字符 -> 颜色）————
const PAL = {
  R: C.red, B: C.blue, Y: C.yellow, G: C.green, W: 'F4F4F8', O: 'F7871D',
  S: 'F5C99B', N: 'A5673F', E: '20223A', H: 'C96F32', M: 'C2554F',
  L: 'F7E9C3', K: '3A2B4F', X: C.yellow,
};

const SPRITES = {
  heart: {
    rows: ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
    map: { X: C.red },
  },
  heartoff: {
    rows: ['.XX.XX.', 'X.....X', 'X.....X', '.X...X.', '..X.X..', '...X...'],
    map: { X: C.heartoff },
  },
  star: {
    rows: ['...X....', '...XX...', '..XXXX..', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '..X..X..', '.X....X.'],
    map: { X: C.yellow },
  },
  coin: {
    rows: ['..XXXX..', '.XYYYYX.', 'XYWYYYXY', 'XYWYYYXY', 'XYYYYYXY', 'XYYYYYXY', '.XYYYYX.', '..XXXX..'],
    map: { X: 'C98A1B', Y: C.yellow, W: 'FFF3B0' },
  },
  sprout: {
    rows: ['.X....X.', '.XX..XX.', '.XXXXXX.', '..XXXX..', '...XX...', '...XX...', '..NNNN..', '.NNNNNN.'],
    map: { X: C.green, N: 'A5673F' },
  },
  flame: {
    rows: ['...Y...', '..YY...', '..YYY..', '.YYYY..', 'YYRYYY.', 'YRRRRY.', '.YRRY..', '..YY...'],
    map: { Y: C.yellow, R: C.red },
  },
  inn: {
    rows: [
      '.....XXXX.....', '...XXXXXXXX...', '..XXXXXXXXXX..', '.XXXXXXXXXXXX.',
      'XXXXXXXXXXXXXX', '.LLLLLLLLLLLL.', '.LWWLLLLLLWWL.', '.LWWLLLLLLWWL.',
      '.LLLLNNNNLLLL.', '.LLLLNNNNLLLL.', '.LLLLNNNNLLLL.', 'KKKKKKKKKKKKKK',
    ],
    map: { X: C.red, L: 'F7E9C3', W: C.yellow, N: 'A5673F', K: '3A2B4F' },
  },
  npc1: {
    rows: ['...HHHH...', '..HHHHHH..', '.HHHHHHHH.', 'HHHHHHHHHH', 'HSSSSSSSSH', 'HSEESSSESH', 'HSSSSSSSSH', 'HSSMMMMSSH', '.SSSSSSSS.', '..SSSSSS..'],
    map: { H: 'C96F32', S: 'F5C99B', E: '20223A', M: 'C2554F' },
  },
  npc2: {
    rows: ['...HHHH...', '..HHHHHH..', '.HHHHHHHH.', 'HHHHHHHHHH', 'HSSSSSSSSH', 'HSEESSSESH', 'HSSSSSSSSH', 'HGGGGGGGGH', '.GGGGGGGG.', '..GGGGGG..'],
    map: { H: 'B8B8C8', S: 'F5C99B', E: '20223A', G: '8E8EA8' },
  },
  npc3: {
    rows: ['...HHHH...', '..HHHHHH..', '.HHHHHHHH.', 'HHHHHHHHHH', 'HSSSSSSSSH', 'HSEESSSESH', 'HSSSSSSSSH', 'HSSMMMMSSH', 'HSSSSSSSSH', '.HHHHHHHH.'],
    map: { H: '9B5DE5', S: 'F5C99B', E: '20223A', M: 'C2554F' },
  },
  npc4: {
    rows: ['...HHHH...', '..HHHHHH..', '.HHHHHHHH.', 'HHHHHHHHHH', 'HSSSSSSSSH', 'HSEESSSESH', 'HSSSSSSSSH', 'HSSMMMMSSH', '.SSSSSSSS.', '..SSSSSS..'],
    map: { H: '5FC54E', S: 'E8B183', E: '20223A', M: 'A84A44' },
  },
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9，13.333 × 7.5 in
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '游戏立项汇报';
  pptx.title = '星露谷客栈 · 立项汇报 — 像素反应堆工作室';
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
  const rect = (s, x, y, w, h, color) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color }, line: { type: 'none' } });
  // 像素面板：深色底 + 白粗边框
  const panel = (s, x, y, w, h, fill = C.bg2) =>
    s.addShape(pptx.ShapeType.rect, {
      x, y, w, h, fill: { color: fill }, line: { color: C.ink, width: 2.5 },
    });
  // 像素画：矩阵拼小方块
  const sprite = (s, name, x, y, u) => {
    const sp = SPRITES[name];
    sp.rows.forEach((row, r) => {
      [...row].forEach((ch, c) => {
        if (ch === '.' || ch === ' ') return;
        const color = sp.map[ch] || PAL[ch];
        if (color) rect(s, x + c * u, y + r * u, u, u, color);
      });
    });
    return { w: sp.rows[0].length * u, h: sp.rows.length * u };
  };
  // 像素分段进度条
  const pbar = (s, x, y, w, pct, color) => {
    rect(s, x, y, w, 0.18, '12141F');
    s.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.18, fill: { color: '12141F' }, line: { color: C.ink, width: 1.5 } });
    const inner = (w - 0.06) * pct / 100;
    const segW = 0.14, gap = 0.05;
    for (let dx = 0; dx + segW <= inner + 0.001; dx += segW + gap) {
      rect(s, x + 0.03 + dx, y + 0.03, segW, 0.12, color);
    }
  };
  const eyebrow = (s, label) =>
    txt(s, label, 0.75, 0.42, 3.6, 0.36, { fontSize: 10, bold: true, color: C.dark, charSpacing: 2, fill: { color: C.green }, align: 'center' });
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.75, 0.92, 11.8, 0.7, { fontSize: 27, bold: true });
  };
  const num = (s, n) =>
    txt(s, `${String(n).padStart(2, '0')} / 10`, 12.15, 7.05, 0.85, 0.25, { fontSize: 9, color: C.muted, align: 'right', fontFace: 'Courier New', bold: true });

  // 封面/尾页星空
  const starfield = (s) => {
    const stars = [
      [1.2, 0.5], [2.6, 1.1], [4.1, 0.4], [5.8, 1.4], [7.4, 0.6], [9.1, 1.2], [10.6, 0.5],
      [12.1, 1.0], [0.8, 2.2], [2.2, 2.8], [4.8, 2.4], [6.6, 2.0], [8.9, 2.6], [11.4, 2.3],
      [1.5, 5.6], [3.4, 6.2], [10.2, 5.8], [12.3, 6.3],
    ];
    stars.forEach(([x, y], i) => rect(s, x, y, i % 3 ? 0.05 : 0.08, i % 3 ? 0.05 : 0.08, i % 4 === 0 ? C.yellow : 'F4F4F8'));
  };

  // ============ 1 标题画面 ============
  {
    const s = slide();
    rect(s, 0, 0, 13.333, 7.5, C.bg);
    starfield(s);
    // 底部像素远山
    for (let i = 0; i < 24; i++) {
      const h = 0.5 + ((i * 37) % 5) * 0.22;
      rect(s, i * 0.58, 7.5 - h, 0.58, h, '141627');
    }
    rect(s, 0, 6.9, 13.333, 0.6, '10121F');
    txt(s, '1UP  SCORE 000000  HI-SCORE 999999', 0.6, 0.35, 8, 0.3, { fontSize: 9, color: C.muted, fontFace: 'Courier New', bold: true, charSpacing: 1 });
    const iw = sprite(s, 'inn', 5.97, 0.75, 0.105).w;
    txt(s, 'PIXEL REACTOR STUDIO PRESENTS', 0.75, 2.35, 11.83, 0.4, { fontSize: 11, bold: true, color: C.blue, charSpacing: 3, align: 'center', fontFace: 'Courier New' });
    // 描边字：红底层 + 黄面层
    txt(s, '星露谷客栈', 0.83, 2.82, 11.83, 1.45, { fontSize: 66, bold: true, color: C.red, align: 'center', charSpacing: 6 });
    txt(s, '星露谷客栈', 0.75, 2.75, 11.83, 1.45, { fontSize: 66, bold: true, color: C.yellow, align: 'center', charSpacing: 6 });
    txt(s, 'S T A R D U S T   I N N', 0.75, 4.35, 11.83, 0.45, { fontSize: 17, bold: true, color: C.ink, charSpacing: 8, align: 'center', fontFace: 'Courier New' });
    txt(s, '模拟经营 × 种田 × 人情故事 · 立项汇报 · 2026 冬季', 0.75, 5.0, 11.83, 0.4, { fontSize: 14, color: C.muted, align: 'center', charSpacing: 2 });
    txt(s, '▶ INSERT COIN · PRESS START', 0.75, 5.75, 11.83, 0.45, { fontSize: 15, bold: true, color: C.green, align: 'center', fontFace: 'Courier New', charSpacing: 2 });
    num(s, 1);
  }

  // ============ 2 主菜单 ============
  {
    const s = slide(); head(s, 'MAIN MENU', '主菜单 — 选择章节');
    panel(s, 1.1, 1.85, 11.1, 4.9);
    const items = [
      ['概念', 'CONCEPT'], ['世界观', 'WORLD'], ['玩法系统', 'GAMEPLAY'], ['角色设计', 'NPC'],
      ['开发计划', 'ROADMAP'], ['团队分工', 'PARTY'], ['市场竞品', 'MARKET'],
    ];
    items.forEach(([zh, en], i) => {
      const y = 2.15 + i * 0.64;
      txt(s, i === 0 ? '▶' : '', 1.5, y, 0.5, 0.5, { fontSize: 16, bold: true, color: C.red });
      txt(s, zh, 2.0, y, 2.6, 0.5, { fontSize: 19, bold: true });
      txt(s, en, 4.7, y + 0.1, 2.2, 0.35, { fontSize: 9, color: C.muted, fontFace: 'Courier New', bold: true, charSpacing: 2 });
    });
    s.addShape(pptx.ShapeType.line, { x: 7.3, y: 2.2, w: 0, h: 4.2, line: { color: '3A3F5E', width: 1.5, dashType: 'dash' } });
    sprite(s, 'heart', 8.6, 2.5, 0.09);
    txt(s, '本作已完成核心循环原型，\n本次汇报申请进入正式开发。', 7.8, 3.5, 4.0, 1.0, { fontSize: 14, valign: 'top', lineSpacingMultiple: 1.6 });
    txt(s, '▲▼ 选择 · A 键确认 · B 键返回', 7.8, 5.6, 4.0, 0.35, { fontSize: 10, color: C.muted, fontFace: 'Courier New', bold: true });
    num(s, 2);
  }

  // ============ 3 游戏概念 ============
  {
    const s = slide(); head(s, '01 / CONCEPT', '一句话概念');
    panel(s, 1.0, 1.8, 11.3, 2.1);
    rect(s, 1.6, 1.62, 1.3, 0.42, C.blue);
    txt(s, '旁白', 1.6, 1.62, 1.3, 0.42, { fontSize: 12, bold: true, color: C.dark, align: 'center' });
    txt(s, [
      { text: '「在流星雨落满山谷的小镇，你继承了一家破败的老客栈 —— ', options: { color: C.ink } },
      { text: '白天种地备菜，夜晚掌灯迎客', options: { color: C.yellow } },
      { text: '，把每个人的故事熬成一锅热汤。」', options: { color: C.ink } },
    ], { x: 1.5, y: 2.2, w: 10.4, h: 1.5, fontSize: 18, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0, lineSpacingMultiple: 1.5 });
    txt(s, '▼', 11.3, 3.45, 0.5, 0.35, { fontSize: 13, color: C.yellow });
    const loop = [
      ['sprout', '种田收获', '四季作物 · 食材自产'],
      ['flame', '烹饪料理', '百种菜谱 · 招牌菜'],
      ['heart', '款待客人', '好感故事 · 传说任务'],
      ['coin', '经营扩建', '升级客栈 · 再种田'],
    ];
    loop.forEach(([sp, t, d], i) => {
      const x = 0.85 + i * 3.15;
      panel(s, x, 4.35, 2.75, 2.0);
      const u = 0.075;
      const dims = SPRITES[sp];
      const wpx = dims.rows[0].length * u;
      sprite(s, sp, x + (2.75 - wpx) / 2, 4.6, u);
      txt(s, t, x, 5.42, 2.75, 0.4, { fontSize: 15, bold: true, align: 'center' });
      txt(s, d, x + 0.1, 5.85, 2.55, 0.35, { fontSize: 10, color: C.muted, align: 'center' });
      if (i < 3) txt(s, '▶', x + 2.75, 5.0, 0.4, 0.5, { fontSize: 18, bold: true, color: C.yellow, align: 'center' });
    });
    txt(s, '↺ 四层循环层层咬合：农田产出食材、食材驱动营收、营收反哺扩张 —— 「治愈感」来自每一天看得见的小进步。', 0.75, 6.6, 11.8, 0.4, { fontSize: 13, color: C.muted, align: 'center' });
    num(s, 3);
  }

  // ============ 4 世界观与美术 ============
  {
    const s = slide(); head(s, '02 / WORLD', '世界观 · 像素美术基调');
    panel(s, 0.75, 1.85, 6.6, 3.6);
    txt(s, '◆ 世界观设定', 1.05, 2.05, 5.8, 0.4, { fontSize: 15, bold: true, color: C.yellow });
    txt(s, [
      { text: '大陆尽头的「坠星谷」，传说每百年落下一场星雨，星尘渗入土壤，长出的作物会发光。你，一个逃离大城市的年轻人，继承了外婆留下的「星露谷客栈」—— 随着客栈重开，', options: { color: C.ink } },
      { text: '坠星谷的秘密与村民们的故事', options: { color: C.blue } },
      { text: '也一同苏醒。', options: { color: C.ink } },
    ], { x: 1.05, y: 2.55, w: 6.0, h: 1.9, fontSize: 13, fontFace: 'Microsoft YaHei', valign: 'top', margin: 0, lineSpacingMultiple: 1.6 });
    ['慢节奏治愈系', '轻奇幻日常', '四季轮转叙事'].forEach((t, i) => {
      const x = 1.05 + i * 2.05;
      s.addShape(pptx.ShapeType.rect, { x, y: 4.8, w: 1.9, h: 0.42, fill: { color: C.bg2 }, line: { color: C.green, width: 1.5 } });
      txt(s, t, x, 4.8, 1.9, 0.42, { fontSize: 11, color: C.green, align: 'center' });
    });
    panel(s, 7.6, 1.85, 4.95, 3.6);
    txt(s, '◆ 美术基调 · FC 主色', 7.9, 2.05, 4.3, 0.4, { fontSize: 15, bold: true, color: C.yellow });
    const palette = [
      ['E8323E', '火焰红'], ['41A6F6', '晴空蓝'], ['F7D51D', '金币黄'],
      ['5FC54E', '草叶绿'], ['1A1C2C', '夜幕蓝黑'], ['F4F4F8', '月光白'],
    ];
    palette.forEach(([hex, name], i) => {
      const x = 7.95 + (i % 3) * 1.5, y = 2.55 + Math.floor(i / 3) * 1.15;
      s.addShape(pptx.ShapeType.rect, { x, y, w: 1.3, h: 0.55, fill: { color: hex }, line: { color: '0A0B14', width: 1.5 } });
      txt(s, name, x, y + 0.6, 1.3, 0.28, { fontSize: 9.5, align: 'center' });
    });
    txt(s, '16×16 瓦片网格 · 粗黑描边 · 高饱和低保真，向 FC 时代致敬，拒绝「伪像素」的模糊渐变。', 7.9, 4.95, 4.4, 0.5, { fontSize: 10.5, color: C.muted, valign: 'top' });
    // 底部概念场景条
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 5.75, w: 11.8, h: 1.05, fill: { color: C.deep }, line: { color: '3A3F5E', width: 1, dashType: 'dash' } });
    sprite(s, 'inn', 1.2, 5.95, 0.062);
    sprite(s, 'sprout', 2.6, 6.12, 0.062);
    sprite(s, 'star', 3.4, 6.12, 0.062);
    txt(s, '概念场景：夜幕下的客栈 · 发光作物 · 星雨', 4.6, 6.1, 7.6, 0.4, { fontSize: 12, color: C.muted });
    num(s, 4);
  }

  // ============ 5 核心玩法系统 ============
  {
    const s = slide(); head(s, '03 / GAMEPLAY', '三大核心系统');
    const systems = [
      ['sprout', '种植系统', 'FARMING', ['四季 40+ 作物，星尘作物夜间发光', '天气与土壤肥力影响收成品质', '温室扩建后可反季节种植'], 85, C.green],
      ['flame', '烹饪系统', 'COOKING', ['120+ 菜谱，火候 mini-game 定成败', '客人点单驱动菜品研发方向', '「招牌菜」成为客栈口碑引擎'], 78, C.red],
      ['heart', '好感度系统', 'BOND', ['30+ 常驻 NPC，每人独立好感剧情', '记住客人喜好，触发专属事件', '满好感解锁「传说食客」委托'], 92, C.yellow],
    ];
    systems.forEach(([sp, t, tag, feats, depth, dc], i) => {
      const x = 0.75 + i * 4.05;
      panel(s, x, 1.9, 3.8, 4.3);
      const u = 0.06;
      sprite(s, sp, x + 0.3, 2.2, u);
      txt(s, t, x + 0.95, 2.15, 1.9, 0.45, { fontSize: 16, bold: true });
      rect(s, x + 2.75, 2.2, 0.85, 0.32, C.yellow);
      txt(s, tag, x + 2.75, 2.2, 0.85, 0.32, { fontSize: 7, bold: true, color: C.dark, align: 'center', fontFace: 'Courier New' });
      feats.forEach((f, fi) => {
        txt(s, '◆', x + 0.3, 2.85 + fi * 0.62, 0.3, 0.35, { fontSize: 10, color: C.blue });
        txt(s, f, x + 0.62, 2.85 + fi * 0.62, 3.0, 0.55, { fontSize: 11, color: C.muted, valign: 'top' });
      });
      txt(s, '深度', x + 0.3, 5.6, 0.7, 0.3, { fontSize: 10, color: C.muted });
      pbar(s, x + 1.0, 5.66, 2.5, depth, dc);
    });
    txt(s, '三系统通过 食材 → 料理 → 人情 串联成单局 20 分钟的昼夜节奏，目标单周目 40 小时以上。', 0.75, 6.55, 11.8, 0.4, { fontSize: 13, color: C.muted, align: 'center' });
    num(s, 5);
  }

  // ============ 6 角色设计 ============
  {
    const s = slide(); head(s, '04 / NPC', '首批镇民 · 角色设计');
    const npcs = [
      ['npc1', '秋婶', '客栈旧掌柜', '外婆的老友，教你掌勺的严师，刀子嘴豆腐心。', 4],
      ['npc2', '老算盘', '杂货铺老板', '什么都能搞到的神秘商人，账本上藏着谷中旧事。', 3],
      ['npc3', '星芽', '观星少女', '每晚在山顶记录星雨的少女，似乎知道坠星的真相。', 4],
      ['npc4', '石头', '樵夫学徒', '力气大脑子慢的热血少年，梦想是吃遍客栈所有菜。', 3],
    ];
    npcs.forEach(([sp, name, role, bio, hearts], i) => {
      const x = 0.75 + i * 3.05;
      panel(s, x, 1.9, 2.8, 4.35);
      s.addShape(pptx.ShapeType.rect, { x: x + 0.9, y: 2.15, w: 1.0, h: 1.0, fill: { color: C.deep }, line: { color: '0A0B14', width: 1.5 } });
      sprite(s, sp, x + 1.03, 2.28, 0.074);
      txt(s, name, x, 3.3, 2.8, 0.4, { fontSize: 17, bold: true, align: 'center' });
      txt(s, role, x, 3.72, 2.8, 0.32, { fontSize: 10.5, color: C.blue, align: 'center' });
      txt(s, bio, x + 0.28, 4.1, 2.24, 1.0, { fontSize: 10, color: C.muted, align: 'center', valign: 'top', lineSpacingMultiple: 1.4 });
      for (let h = 0; h < 5; h++) {
        sprite(s, h < hearts ? 'heart' : 'heartoff', x + 0.72 + h * 0.32, 5.45, 0.038);
      }
    });
    txt(s, '每位 NPC 含 10 级好感剧情 · 心形表示首发版本剧情完成度', 0.75, 6.5, 11.8, 0.4, { fontSize: 12, color: C.muted, align: 'center' });
    num(s, 6);
  }

  // ============ 7 开发计划 ============
  {
    const s = slide(); head(s, '05 / ROADMAP', '开发计划 · 18 个月');
    txt(s, 'PROJECT EXP', 0.75, 1.75, 3, 0.35, { fontSize: 11, bold: true, color: C.muted, fontFace: 'Courier New', charSpacing: 2 });
    txt(s, '总进度 22%', 9.6, 1.75, 2.95, 0.35, { fontSize: 12, bold: true, color: C.green, align: 'right' });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 2.15, w: 11.8, h: 0.34, fill: { color: '12141F' }, line: { color: C.ink, width: 2 } });
    for (let dx = 0; dx + 0.24 <= 11.8 * 0.22 - 0.08; dx += 0.32) {
      rect(s, 0.79 + dx, 2.2, 0.24, 0.24, C.green);
    }
    const miles = [
      ['LV.1', '原型 PROTOTYPE', '2026 Q4 – 2027 Q1', '核心循环验证：种田 + 烹饪 + 一位 NPC 好感线，内部试玩好评率 91%。', 100, C.green, 'CLEARED ✓', C.green],
      ['LV.2', 'ALPHA 版本', '2027 Q2 – Q3', '完整昼夜循环 + 10 位 NPC + 首发四季中的春夏两季，开启封闭测试。', 45, C.yellow, 'IN PROGRESS', C.yellow],
      ['LV.3', 'BETA 版本', '2027 Q4', '内容冻结：全部四季与 30 位 NPC，本地化和主机版本适配启动。', 0, C.blue, 'LOCKED', C.muted],
      ['LV.4', '正式发售', '2028 Q2', 'Steam / Switch 双平台首发，发售同步上线原声带与设定集 DLC。', 0, C.red, 'LOCKED', C.muted],
    ];
    miles.forEach(([lv, t, date, d, pct, bc, state, sc], i) => {
      const x = 0.75 + i * 3.05;
      panel(s, x, 2.85, 2.8, 3.8);
      rect(s, x + 0.25, 3.1, 0.72, 0.3, i === 0 ? C.green : i === 1 ? C.yellow : C.blue);
      txt(s, lv, x + 0.25, 3.1, 0.72, 0.3, { fontSize: 9, bold: true, color: C.dark, align: 'center', fontFace: 'Courier New' });
      txt(s, t, x + 0.25, 3.55, 2.3, 0.42, { fontSize: 14.5, bold: true });
      txt(s, date, x + 0.25, 4.0, 2.3, 0.32, { fontSize: 10.5, color: C.blue });
      txt(s, d, x + 0.25, 4.42, 2.35, 1.15, { fontSize: 10, color: C.muted, valign: 'top', lineSpacingMultiple: 1.45 });
      pbar(s, x + 0.25, 5.75, 2.3, pct, bc);
      txt(s, state, x + 0.25, 6.1, 2.3, 0.3, { fontSize: 9, bold: true, color: sc, fontFace: 'Courier New', charSpacing: 1 });
    });
    num(s, 7);
  }

  // ============ 8 队伍编成 ============
  {
    const s = slide(); head(s, '06 / PARTY', '像素反应堆 · 队伍编成');
    const party = [
      ['npc1', '林晚照', '勇者 · 主策/制作人', '32', 92, 76, '技能：系统设计 / 数值平衡 / 项目管理 —— 前大厂模拟经营品类主策，7 年经验。'],
      ['npc4', '陈一墨', '法师 · 主程序', '29', 68, 95, '技能：Godot 引擎 / 存档系统 / 工具链 —— 独立游戏圈老兵，个人作品下载 50 万+。'],
      ['npc3', '苏小染', '吟游诗人 · 像素美术', '27', 74, 88, '技能：像素场景 / 角色动画 / UI —— 像素画社区 12 万粉，两次入围 indie 美术大赏。'],
      ['npc2', '阿篁', '僧侣 · 音乐音效', '25', 81, 90, '技能：8bit 作曲 / 环境音 / 动态配乐 —— chiptune 音乐人，Bandcamp 累计播放 300 万。'],
    ];
    party.forEach(([sp, name, cls, lv, hp, mp, skills], i) => {
      const x = 0.75 + i * 3.05;
      panel(s, x, 1.9, 2.8, 4.35);
      sprite(s, sp, x + 0.25, 2.15, 0.062);
      txt(s, name, x + 1.0, 2.15, 1.7, 0.4, { fontSize: 15, bold: true });
      txt(s, cls, x + 1.0, 2.55, 1.75, 0.55, { fontSize: 9.5, color: C.yellow, valign: 'top' });
      txt(s, 'LV', x + 0.25, 3.35, 0.45, 0.3, { fontSize: 9, bold: true, color: C.muted, fontFace: 'Courier New' });
      txt(s, lv, x + 0.7, 3.35, 0.6, 0.3, { fontSize: 12, bold: true, fontFace: 'Courier New' });
      txt(s, 'HP', x + 0.25, 3.75, 0.45, 0.3, { fontSize: 9, bold: true, color: C.muted, fontFace: 'Courier New' });
      pbar(s, x + 0.7, 3.78, 1.9, hp, C.red);
      txt(s, 'MP', x + 0.25, 4.15, 0.45, 0.3, { fontSize: 9, bold: true, color: C.muted, fontFace: 'Courier New' });
      pbar(s, x + 0.7, 4.18, 1.9, mp, C.blue);
      txt(s, skills, x + 0.25, 4.6, 2.35, 1.4, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacingMultiple: 1.45 });
    });
    txt(s, '全职 4 人 · 兼职编剧与 QA 各 1 人 · 工作室成立 2 年，已交付 1 款小型解谜游戏', 0.75, 6.5, 11.8, 0.4, { fontSize: 12, color: C.muted, align: 'center' });
    num(s, 8);
  }

  // ============ 9 市场与竞品 ============
  {
    const s = slide(); head(s, '07 / MARKET', '市场机会 · 竞品对比');
    const stats = [
      ['47亿$', '2026 全球独立游戏市场规模，年增 14%'],
      ['+31%', '模拟经营类近三年 Steam 销量增幅'],
      ['38%', '该品类中文玩家占比，仍在上升'],
    ];
    stats.forEach(([v, d], i) => {
      const x = 0.75 + i * 4.05;
      panel(s, x, 1.85, 3.8, 1.35);
      txt(s, v, x + 0.3, 2.0, 3.2, 0.6, { fontSize: 28, bold: true, color: C.yellow });
      txt(s, d, x + 0.3, 2.62, 3.2, 0.5, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    panel(s, 0.75, 3.45, 11.8, 3.2);
    const widths = [3.4, 1.9, 1.7, 1.5, 3.3];
    const rows = [
      ['竞品', '题材', '销量(万份)', '好评率', '我们的差异点'],
      ['星露谷*语（品类标杆）', '农场经营', '4,100', '98%', '我们更聚焦「客栈与人情」'],
      ['波*亚时光', '工坊经营', '350', '93%', '他们偏建造，我们偏服务叙事'],
      ['潜水员*夫', '复合经营', '500', '97%', '证明「白天/夜晚双循环」成立'],
      ['▶ 星露谷客栈', '客栈经营', '—', '—', '昼夜循环 × 深度 NPC 羁绊'],
    ];
    rows.forEach((row, ri) => {
      const y = 3.65 + ri * 0.58;
      if (ri === 4) rect(s, 0.95, y - 0.06, 11.4, 0.52, '1E3320');
      let x = 1.05;
      row.forEach((cell, ci) => {
        txt(s, cell, x, y, widths[ci] - 0.15, 0.45, {
          fontSize: ri === 0 ? 10.5 : 11.5,
          bold: ri === 0 || ri === 4,
          color: ri === 4 ? C.green : ri === 0 ? C.yellow : ci === 0 ? C.ink : C.muted,
          fontFace: ri === 0 ? 'Courier New' : 'Microsoft YaHei',
        });
        x += widths[ci];
      });
    });
    num(s, 9);
  }

  // ============ 10 尾页 ============
  {
    const s = slide();
    rect(s, 0, 0, 13.333, 7.5, C.bg);
    starfield(s);
    [4.9, 5.75, 6.6].forEach((x) => sprite(s, 'heart', x, 0.9, 0.07));
    txt(s, '谢谢游玩！', 0.83, 1.85, 11.83, 1.3, { fontSize: 58, bold: true, color: C.red, align: 'center', charSpacing: 6 });
    txt(s, '谢谢游玩！', 0.75, 1.78, 11.83, 1.3, { fontSize: 58, bold: true, color: C.yellow, align: 'center', charSpacing: 6 });
    txt(s, 'T H A N K   Y O U   F O R   P L A Y I N G', 0.75, 3.25, 11.83, 0.45, { fontSize: 15, bold: true, color: C.ink, charSpacing: 6, align: 'center', fontFace: 'Courier New' });
    txt(s, '星露谷客栈 · 像素反应堆工作室 · 期待与你一起把这家客栈点亮', 0.75, 3.9, 11.83, 0.4, { fontSize: 14, color: C.muted, align: 'center', charSpacing: 1 });
    s.addShape(pptx.ShapeType.line, { x: 3.4, y: 4.65, w: 6.5, h: 0, line: { color: '3A3F5E', width: 1.5, dashType: 'dash' } });
    [['合作洽谈', 'hello@pixelreactor.example'], ['发行联络', 'publish@pixelreactor.example'], ['愿望单', 'stardust-inn.example']].forEach(([k, v], i) => {
      txt(s, k, 2.5 + i * 3.0, 4.9, 3, 0.3, { fontSize: 11, color: C.muted, align: 'center' });
      txt(s, v, 2.5 + i * 3.0, 5.25, 3, 0.35, { fontSize: 11, bold: true, color: C.blue, align: 'center', fontFace: 'Courier New' });
    });
    txt(s, [
      { text: 'CONTINUE?   ', options: { color: C.ink } },
      { text: '▶ YES   NO', options: { color: C.yellow } },
    ], { x: 0.75, y: 6.15, w: 11.83, h: 0.5, fontSize: 16, bold: true, align: 'center', fontFace: 'Courier New', margin: 0 });
    txt(s, '© 2026 PIXEL REACTOR STUDIO', 0.6, 6.95, 6, 0.3, { fontSize: 9, color: C.muted, fontFace: 'Courier New', bold: true });
    num(s, 10);
  }

  return pptx;
}
