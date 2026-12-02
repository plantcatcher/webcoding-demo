// 林见 · 设计作品集 PPTX（9 页，暖白编辑风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'F4F1EA', card: 'FFFCF8', ink: '1E1C18', muted: '777065',
  accent: 'D96F4A', olive: '718268', line: 'DDD7CA',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.title = '林见 · 设计作品集 2026';
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN' };

  const slide = (dark = false) => {
    const s = pptx.addSlide();
    s.background = { color: dark ? C.ink : C.paper };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, { x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0, ...opt });
  const card = (s, x, y, w, h, fill = C.card) =>
    s.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.05, fill: { color: fill }, line: { color: C.line, width: 1 } });
  const sec = (s, label, title) => {
    txt(s, label, 0.75, 0.55, 11, 0.35, { fontSize: 11, color: C.accent, charSpacing: 4, bold: true });
    txt(s, title, 0.75, 0.95, 11.8, 0.8, { fontSize: 32, bold: true });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 09`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: 'A49B8C', align: 'right' });

  // 1 封面
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 6.9, y: 0, w: 6.433, h: 7.5, fill: { color: 'E5DED0' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 7.4, y: 4.4, w: 7.5, h: 7.5, fill: { color: C.olive }, line: { color: C.olive } });
    s.addShape(pptx.ShapeType.ellipse, { x: 10.2, y: 1.0, w: 2.0, h: 2.0, fill: { color: 'E8B878' } });
    txt(s, 'PORTFOLIO / 2026', 0.75, 1.3, 5.5, 0.4, { fontSize: 12, color: C.olive, charSpacing: 4, bold: true });
    s.addText([
      { text: '你好，', options: { color: C.ink, breakLine: true } },
      { text: '我是林见。', options: { color: C.accent } },
    ], { x: 0.75, y: 2.0, w: 5.8, h: 2.2, fontSize: 50, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, '品牌设计师 & 数字体验设计者\n把复杂的东西，讲得简单又动人。', 0.75, 4.4, 5.6, 1.0, { fontSize: 16, color: C.muted, valign: 'top' });
    txt(s, '上海 · 中国     可用职位：品牌设计 / 视觉设计', 0.75, 6.6, 5.8, 0.4, { fontSize: 10, color: '9A9284' });
    txt(s, '见', 8.0, 2.5, 3.2, 2.2, { fontSize: 90, bold: true, color: C.paper, align: 'center' });
    ['Brand', 'Motion', 'Digital'].forEach((t, i) => {
      const y = 1.5 + i * 2.1;
      card(s, 7.3 + i * 0.3, y, 1.6, 0.45);
      txt(s, t, 7.3 + i * 0.3, y, 1.6, 0.45, { fontSize: 10, align: 'center' });
    });
    num(s, 1);
  }

  // 2 关于我
  {
    const s = slide(); sec(s, '01 — ABOUT', '设计是我的第二语言');
    txt(s, '我在品牌与数字产品之间工作了 7 年，帮助 30+ 团队找到自己的视觉声音。', 0.75, 2.0, 7.2, 1.0, { fontSize: 21, bold: true, valign: 'top' });
    txt(s, '从创业公司的第一版 logo，到上市公司的品牌焕新，我关心的是同一个问题：设计如何让人与品牌建立真实的连接？', 0.75, 3.1, 7.2, 1.0, { fontSize: 14, color: C.muted, valign: 'top' });
    txt(s, '我相信好的设计不是装饰，而是清晰的思考被看见。', 0.75, 4.2, 7.2, 0.6, { fontSize: 14, color: C.muted });
    [['07', '年设计经验'], ['32', '已交付项目'], ['14', '合作品牌'], ['09', '设计奖项']].forEach(([v, l], i) => {
      const x = 8.2 + (i % 2) * 2.2, y = 2.0 + Math.floor(i / 2) * 2.0;
      card(s, x, y, 2.0, 1.8);
      txt(s, v, x + 0.15, y + 0.3, 1.7, 0.7, { fontSize: 32, bold: true, color: C.accent, align: 'center' });
      txt(s, l, x + 0.15, y + 1.1, 1.7, 0.4, { fontSize: 10, color: C.muted, align: 'center' });
    });
    num(s, 2);
  }

  // 3 能力矩阵
  {
    const s = slide(); sec(s, '02 — EXPERTISE', '我能带来什么');
    const skills = [
      ['01', '品牌识别', 'Logo 系统、色彩字体、品牌手册、视觉一致性落地。', 'Identity · Guideline'],
      ['02', '数字体验', '网站与产品的视觉设计、设计系统、交互原型。', 'Web · UI/UX'],
      ['03', '动态视觉', '品牌动效、演示动画、社交内容视觉模板。', 'Motion · Social'],
      ['04', '创意指导', '从策略到执行的全流程把关，让每个触点说同一种语言。', 'Direction · Strategy'],
    ];
    skills.forEach(([n, t, d, tags], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.0 + Math.floor(i / 2) * 2.4;
      card(s, x, y, 5.75, 2.1);
      s.addShape(pptx.ShapeType.rect, { x, y, w: 0.08, h: 2.1, fill: { color: [C.olive, C.accent, 'C9A44C', '7B8FA8'][i] } });
      txt(s, n, x + 0.35, y + 0.2, 1, 0.3, { fontSize: 10, color: C.muted, charSpacing: 2 });
      txt(s, t, x + 0.35, y + 0.55, 5, 0.5, { fontSize: 21, bold: true });
      txt(s, d, x + 0.35, y + 1.15, 5, 0.5, { fontSize: 12, color: C.muted });
      txt(s, tags, x + 0.35, y + 1.7, 5, 0.3, { fontSize: 10, color: C.olive });
    });
    num(s, 3);
  }

  // 4-6 项目案例
  const projects = [
    {
      label: '03 — SELECTED WORK / 01', title: '山海茶室\n品牌重塑',
      desc: '一家想把中国茶讲给年轻人听的茶室。我们从「山水」中提取视觉语言，用当代的排版方式重新组织传统意象。',
      meta: '服务：品牌识别 / 包装 / 空间视觉        年份：2024',
      result: '门店客流 +40%     社交曝光 200 万+',
      visual: '山海', sub: 'TEA HOUSE · EST. 2024', bg: 'E8E0D0', fg: 'B9553F',
    },
    {
      label: '03 — SELECTED WORK / 02', title: '拾光相机\n从 0 到 1 的品牌',
      desc: '为一款主打「记录日常微光」的复古相机打造完整品牌。暖橘与奶白的配色，让产品自带胶片时代的温度。',
      meta: '服务：命名 / 视觉系统 / 官网 / 包装        年份：2025',
      result: '首发销量 12,000 台     众筹达成 430%',
      visual: '拾光', sub: 'SHIGUANG CAMERA', bg: 'F0DFD2', fg: 'B9553F',
    },
    {
      label: '03 — SELECTED WORK / 03', title: 'Flow 专注应用\n产品与设计系统',
      desc: '从视觉到交互，为一款主打「心流」的专注工具建立完整设计系统。用大面积留白与克制的色彩，把注意力还给任务本身。',
      meta: '服务：产品设计 / 设计系统 / 动效        年份：2025',
      result: 'App Store 推荐     留存率 +28%',
      visual: 'Flow', sub: '专注，是一种流动', bg: 'D8DFD6', fg: '4A5547',
    },
  ];
  projects.forEach((p, idx) => {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 6.4, h: 7.5, fill: { color: p.bg } });
    // 圆形装饰完整收进左侧面板（网页版用 overflow:hidden 裁切，PPTX 无法裁切，越界会压住右栏文字）
    if (idx === 0) s.addShape(pptx.ShapeType.ellipse, { x: 2.1, y: 0.9, w: 4.2, h: 4.2, fill: { color: p.fg } });
    txt(s, p.visual, 0.8, 2.4, 4.8, 2.0, { fontSize: 76, bold: true, color: idx === 0 ? C.paper : p.fg, valign: 'mid' });
    txt(s, p.sub, 0.8, 4.6, 4.8, 0.5, { fontSize: 11, color: p.fg, charSpacing: 3 });
    txt(s, p.label, 6.9, 0.9, 5.8, 0.35, { fontSize: 10, color: C.accent, charSpacing: 3, bold: true });
    txt(s, p.title, 6.9, 1.4, 5.7, 1.7, { fontSize: 32, bold: true, valign: 'top' });
    txt(s, p.desc, 6.9, 3.2, 5.6, 1.2, { fontSize: 13, color: C.muted, valign: 'top' });
    s.addShape(pptx.ShapeType.line, { x: 6.9, y: 4.6, w: 5.6, h: 0, line: { color: C.line, width: 1 } });
    txt(s, p.meta, 6.9, 4.8, 5.6, 0.5, { fontSize: 11, color: C.muted });
    txt(s, p.result, 6.9, 5.4, 5.6, 0.5, { fontSize: 12, color: C.olive, bold: true });
    num(s, 4 + idx);
  });

  // 7 工作方法
  {
    const s = slide(); sec(s, '04 — PROCESS', '我的工作方式');
    const steps = [
      ['1', '倾听', '先理解业务和人群，再谈视觉。问题定义清楚了，答案就近了一半。'],
      ['2', '探索', '大量草图与方向尝试，用低成本试错换高质量的确定性。'],
      ['3', '打磨', '细节决定质感。每个间距、每种字重都值得反复推敲。'],
      ['4', '交付', '清晰的规范与文档，让设计在真实世界里活下来。'],
    ];
    steps.forEach(([n, t, d], i) => {
      const x = 0.75 + i * 3.05;
      s.addShape(pptx.ShapeType.ellipse, { x: x + 1.0, y: 2.1, w: 0.85, h: 0.85, fill: { color: C.accent } });
      txt(s, n, x + 1.0, 2.1, 0.85, 0.85, { fontSize: 22, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, t, x, 3.2, 2.8, 0.5, { fontSize: 20, bold: true, align: 'center' });
      txt(s, d, x + 0.2, 3.8, 2.4, 1.8, { fontSize: 12, color: C.muted, align: 'center', valign: 'top' });
      if (i < 3) s.addShape(pptx.ShapeType.line, { x: x + 2.85, y: 2.52, w: 0.2, h: 0, line: { color: C.line, width: 2 } });
    });
    num(s, 7);
  }

  // 8 客户评价
  {
    const s = slide(); sec(s, '05 — KIND WORDS', '合作过的人这样说');
    const quotes = [
      ['「林见是那种能听懂你没说出口的需求的设计师。她交付的不只是图，是一套能自己生长的系统。」', '沈一鸣', '山海茶室 创始人'],
      ['「我们试过三家设计公司，只有她真正理解了「日常微光」意味着什么。成品超出预期。」', '许安然', '拾光相机 市场总监'],
      ['「专业、坦诚、靠谱。项目里的每个决定都有理由，这让我们非常放心。」', '程野', 'Flow 产品负责人'],
    ];
    quotes.forEach(([q, name, role], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 2.0, 3.8, 4.2);
      txt(s, '“', x + 0.25, 2.0, 1, 0.9, { fontSize: 54, bold: true, color: C.accent });
      txt(s, q, x + 0.3, 2.9, 3.2, 2.2, { fontSize: 13, valign: 'top' });
      s.addShape(pptx.ShapeType.line, { x: x + 0.3, y: 5.3, w: 3.2, h: 0, line: { color: C.line, width: 1 } });
      txt(s, name, x + 0.3, 5.45, 3.2, 0.4, { fontSize: 14, bold: true });
      txt(s, role, x + 0.3, 5.85, 3.2, 0.3, { fontSize: 10, color: C.muted });
    });
    num(s, 8);
  }

  // 9 结尾
  {
    const s = slide(true);
    txt(s, '见', 8.5, 1.5, 4.2, 4.5, { fontSize: 200, bold: true, color: '2E2B26', align: 'center' });
    txt(s, '06 — LET\'S TALK', 0.75, 1.4, 6, 0.4, { fontSize: 11, color: 'DC916C', charSpacing: 4, bold: true });
    s.addText([
      { text: '有想法？', options: { color: C.paper, breakLine: true } },
      { text: '一起聊聊。', options: { color: 'E8B878' } },
    ], { x: 0.75, y: 2.0, w: 7.5, h: 2.0, fontSize: 48, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, '无论是完整品牌项目，还是一次设计咨询，我都乐意听听你的故事。', 0.75, 4.2, 7, 0.6, { fontSize: 14, color: 'A8A094' });
    [['邮箱', 'hello@linjian.design'], ['网站', 'linjian.design'], ['社交', '@linjian.design']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 2.8, 5.3, 2.5, 0.3, { fontSize: 10, color: '8C8478', charSpacing: 2 });
      txt(s, v, 0.75 + i * 2.8, 5.65, 2.6, 0.4, { fontSize: 13, color: C.paper });
    });
    txt(s, '感谢观看 · 2026', 0.75, 6.7, 6, 0.35, { fontSize: 10, color: '6C655C', charSpacing: 3 });
    num(s, 9);
  }

  return pptx;
}
