// 少即是多 · 极简黑白设计分享 PPTX（10 页，瑞士国际主义风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'FAFAFA', white: 'FFFFFF', ink: '111111', grey: '999999', hair: 'DCDCDC',
};
const W = 13.333, H = 7.5;

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '极简设计分享';
  pptx.title = '少即是多：我的极简设计实践 — 白叙';
  pptx.lang = 'zh-CN';
  pptx.theme = {
    headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN',
  };

  const slide = (bg = C.paper) => {
    const s = pptx.addSlide();
    s.background = { color: bg };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: 'Microsoft YaHei',
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  // 直角矩形（极简风没有圆角）
  const box = (s, x, y, w, h, opt = {}) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, ...opt });
  const outlineBox = (s, x, y, w, h) =>
    box(s, x, y, w, h, { fill: { color: C.white }, line: { color: C.ink, width: 1 } });
  const hline = (s, x, y, w, color = C.ink, width = 1) =>
    s.addShape(pptx.ShapeType.line, { x, y, w, h: 0, line: { color, width } });
  const vline = (s, x, y, h, color = C.hair, width = 0.75) =>
    s.addShape(pptx.ShapeType.line, { x, y, w: 0, h, line: { color, width } });
  const eyebrow = (s, label, color = C.grey) =>
    txt(s, label, 0.75, 0.5, 11, 0.28, { fontSize: 10, color, charSpacing: 3, bold: false });
  const head = (s, label, title) => {
    eyebrow(s, label);
    txt(s, title, 0.75, 0.82, 11.8, 0.7, { fontSize: 28, bold: true });
    hline(s, 0.75, 1.62, 11.83, C.ink, 1.2);
  };
  const num = (s, n, dark = false) =>
    txt(s, `${String(n).padStart(2, '0')} / 10`, 12.0, 7.08, 0.95, 0.25, {
      fontSize: 9, color: dark ? '666666' : C.grey, align: 'right', charSpacing: 2,
    });

  // 1 封面
  {
    const s = slide();
    txt(s, '设计沙龙 · 第 27 期', 0.75, 0.55, 5, 0.3, { fontSize: 10.5, charSpacing: 3 });
    txt(s, '2026.03.14 · 上海', 7.8, 0.55, 4.78, 0.3, { fontSize: 10.5, charSpacing: 3, align: 'right' });
    hline(s, 0.75, 0.95, 11.83, C.ink, 1.2);
    txt(s, '少即是多', 0.6, 3.6, 12.1, 1.9, { fontSize: 100, bold: true, charSpacing: 6 });
    txt(s, 'LESS IS MORE — MY MINIMALIST DESIGN PRACTICE', 0.75, 5.55, 7.5, 0.28, { fontSize: 9.5, color: C.grey, charSpacing: 2.5 });
    txt(s, '我 的 极 简 设 计 实 践', 8.4, 5.5, 4.18, 0.34, { fontSize: 13, align: 'right' });
    hline(s, 0.75, 6.1, 11.83, C.ink, 1.2);
    [['演讲者', '白叙 / 平面与界面设计师'], ['时长', '约 40 分钟'], ['主办', '白夜设计沙龙']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 3.4, 6.28, 3.2, 0.24, { fontSize: 9, color: C.grey, charSpacing: 2 });
      txt(s, v, 0.75 + i * 3.4, 6.56, 3.3, 0.32, { fontSize: 12 });
    });
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide(); head(s, 'CONTENTS — 目录', '今天讲四件事');
    const items = [
      ['01', '什么是极简', '不是风格，是一种决策方式'],
      ['02', '四条原则', '删减 · 网格 · 留白 · 层级'],
      ['03', '一个案例', '某 App 首页的三次简化'],
      ['04', '一些警惕', '极简不是目的本身'],
    ];
    items.forEach(([n, t, d], i) => {
      const y = 2.0 + i * 1.22;
      hline(s, 0.75, y, 11.83, i === 0 ? C.ink : C.hair, i === 0 ? 1.2 : 0.75);
      txt(s, n, 0.75, y + 0.18, 1.3, 0.85, { fontSize: 34, color: C.grey });
      txt(s, t, 2.3, y + 0.3, 4.5, 0.6, { fontSize: 26, bold: true });
      txt(s, d, 7.2, y + 0.42, 5.38, 0.36, { fontSize: 12.5, color: C.grey, align: 'right' });
      if (i === 3) hline(s, 0.75, y + 1.22, 11.83, C.hair, 0.75);
    });
    num(s, 2);
  }

  // 3 什么是极简
  {
    const s = slide();
    eyebrow(s, '01 / DEFINITION');
    hline(s, 0.75, 0.85, 11.83, C.ink, 1.2);
    s.addText([
      { text: '极简不是把东西做得好看，\n', options: { color: C.ink, breakLine: true } },
      { text: '而是把一切', options: { color: C.ink } },
      { text: '不承担责任的东西', options: { color: C.ink, bold: true } },
      { text: '拿掉，\n', options: { color: C.ink, breakLine: true } },
      { text: '直到再拿掉一件，作品就会', options: { color: C.ink } },
      { text: '塌陷', options: { color: C.ink, bold: true } },
      { text: '。', options: { color: C.ink } },
    ], { x: 0.75, y: 1.6, w: 11.8, h: 3.2, fontSize: 34, fontFace: 'Microsoft YaHei', valign: 'top', margin: 0, lineSpacing: 62 });
    hline(s, 0.75, 5.3, 8.5, C.hair, 0.75);
    txt(s, '注 1', 0.75, 5.5, 0.75, 0.3, { fontSize: 9, color: C.grey, charSpacing: 1, line: { color: C.grey, width: 0.75 } });
    txt(s, '这句话改写自我导师的工作守则。判断标准从来不是「看起来干净」，而是「每一个留下的元素都在工作」。装饰不工作，所以它先走。', 1.65, 5.44, 10.6, 0.55, { fontSize: 10.5, color: C.grey, valign: 'top', lineSpacing: 17 });
    txt(s, '注 2', 0.75, 6.3, 0.75, 0.3, { fontSize: 9, color: C.grey, charSpacing: 1 });
    txt(s, '「塌陷」是关键测试：如果删掉某个元素之后信息依然完整，说明它本来就该删。', 1.65, 6.26, 10.6, 0.4, { fontSize: 10.5, color: C.grey, valign: 'top' });
    num(s, 3);
  }

  // 4 原则一：删减
  {
    const s = slide(); head(s, '02 / PRINCIPLE 01 — REDUCTION', '删减：从 12 个元素到 3 个');
    // Before 面板
    txt(s, 'BEFORE', 0.75, 1.85, 1.6, 0.3, { fontSize: 11, bold: true, charSpacing: 2.5 });
    txt(s, '改版前 · 12 个元素争抢注意力', 2.3, 1.88, 3.8, 0.28, { fontSize: 10, color: C.grey });
    hline(s, 0.75, 2.2, 5.3, C.ink, 1);
    outlineBox(s, 0.75, 2.35, 5.3, 3.3);
    // 12 个散乱块（框内相对坐标）
    const bx = 0.75, by = 2.35, bw = 5.3, bh = 3.3;
    const sq = (rx, ry, rw, rh, color = C.ink) =>
      box(s, bx + bw * rx, by + bh * ry, bw * rw, bh * rh, { fill: { color } });
    sq(0.06, 0.08, 0.22, 0.16); sq(0.34, 0.06, 0.14, 0.12, C.grey);
    sq(0.54, 0.10, 0.36, 0.10); sq(0.08, 0.32, 0.30, 0.08, C.grey);
    sq(0.44, 0.30, 0.18, 0.20); sq(0.68, 0.28, 0.24, 0.14, C.grey);
    sq(0.06, 0.48, 0.26, 0.10); sq(0.38, 0.56, 0.34, 0.08, C.grey);
    sq(0.78, 0.50, 0.14, 0.22); sq(0.10, 0.66, 0.40, 0.09, C.grey);
    sq(0.56, 0.64, 0.16, 0.12); sq(0.08, 0.82, 0.70, 0.08, C.grey);
    // 箭头
    txt(s, '→', 6.15, 3.6, 0.7, 0.6, { fontSize: 28, align: 'center' });
    // After 面板
    txt(s, 'AFTER', 6.95, 1.85, 1.6, 0.3, { fontSize: 11, bold: true, charSpacing: 2.5 });
    txt(s, '改版后 · 3 个元素各司其职', 8.5, 1.88, 4.0, 0.28, { fontSize: 10, color: C.grey });
    hline(s, 6.95, 2.2, 5.63, C.ink, 1);
    outlineBox(s, 6.95, 2.35, 5.63, 3.3);
    const ax = 6.95, aw = 5.63;
    box(s, ax + aw * 0.1, by + bh * 0.16, aw * 0.52, bh * 0.34, { fill: { color: C.ink } });
    box(s, ax + aw * 0.1, by + bh * 0.62, aw * 0.44, bh * 0.05, { fill: { color: C.ink } });
    box(s, ax + aw * 0.1, by + bh * 0.72, aw * 0.28, bh * 0.05, { fill: { color: C.grey } });
    // 方法注释
    hline(s, 0.75, 5.95, 11.83, C.ink, 1);
    txt(s, '方法', 0.75, 6.15, 0.85, 0.32, { fontSize: 9.5, bold: true, charSpacing: 2 });
    txt(s, '给每个元素写一句「它存在的理由」。写不出来的，删掉。理由重复的，合并。最后留下的每一个，用户都看得见。', 1.7, 6.13, 10.8, 0.55, { fontSize: 12, valign: 'top', lineSpacing: 19 });
    num(s, 4);
  }

  // 5 原则二：网格
  {
    const s = slide(); head(s, '02 / PRINCIPLE 02 — GRID', '网格：把「凭感觉」变成「有依据」');
    const gx = 0.75, gy = 1.95, gw = 11.83, gh = 4.0, gap = 0.12;
    const cw = (gw - gap * 11) / 12;
    // 12 条纵线
    for (let i = 0; i < 12; i++) {
      const x = gx + i * (cw + gap);
      vline(s, x, gy, gh, C.hair, 0.75);
      if (i === 11) vline(s, x + cw, gy, gh, C.hair, 0.75);
    }
    const spanX = (col) => gx + col * (cw + gap);
    const spanW = (n) => cw * n + gap * (n - 1);
    // 标题块 8 栏
    box(s, spanX(0), gy + 0.3, spanW(8), 0.85, { fill: { color: C.ink } });
    txt(s, '标题区 · 占 8 栏', gx + 0.15, gy + 0.95, 3, 0.24, { fontSize: 9, color: C.white, charSpacing: 1.5 });
    // 注释块 4 栏
    outlineBox(s, spanX(8), gy + 0.3, spanW(4), 0.85);
    txt(s, '注 · 4 栏', spanX(8) + 0.12, gy + 0.95, 1.8, 0.24, { fontSize: 9, charSpacing: 1.5 });
    // 正文区 5 栏（细横纹模拟文字）
    outlineBox(s, spanX(0), gy + 1.55, spanW(5), 2.3);
    for (let i = 0; i < 8; i++) {
      hline(s, spanX(0) + 0.2, gy + 1.85 + i * 0.24, spanW(5) - 0.4 - (i % 3 === 2 ? 0.9 : 0), C.hair, 1.5);
    }
    txt(s, '正文区 · 5 栏', spanX(0) + 0.12, gy + 3.62, 1.9, 0.22, { fontSize: 9, charSpacing: 1.5, fill: { color: C.white } });
    // 图片区 7 栏
    outlineBox(s, spanX(5), gy + 1.55, spanW(7), 2.3);
    txt(s, '图片 · 7 栏', spanX(5) + 0.12, gy + 3.62, 1.6, 0.22, { fontSize: 9, charSpacing: 1.5, fill: { color: C.white } });
    // 底部数据
    hline(s, 0.75, 6.25, 11.83, C.ink, 1);
    [['12 栏', 'modular grid，栏距固定'], ['8pt', '所有间距都是 8 的倍数'], ['0 次', '「再挪一点点」的争论']].forEach(([v, d], i) => {
      const x = 0.75 + i * 4.1;
      txt(s, v, x, 6.45, 1.5, 0.45, { fontSize: 21, bold: true });
      txt(s, d, x + 1.35, 6.53, 2.7, 0.3, { fontSize: 10.5, color: C.grey });
    });
    num(s, 5);
  }

  // 6 原则三：留白（行为艺术页）
  {
    const s = slide(C.white);
    txt(s, '这一页，就是留白本身。', 0.75, 3.5, 11.83, 0.5, { fontSize: 17, align: 'center', charSpacing: 2 });
    num(s, 6);
  }

  // 7 原则四：字体层级
  {
    const s = slide(); head(s, '02 / PRINCIPLE 04 — TYPOGRAPHY', '层级：同一句话的五种音量');
    const rows = [
      ['H1 · 48pt', '设计是信息的秩序', 36, true, C.ink],
      ['H2 · 28pt', '设计是信息的秩序', 26, true, C.ink],
      ['H3 · 18pt', '设计是信息的秩序', 18, false, C.ink],
      ['正文 · 12pt', '设计是信息的秩序，是内容的骨架而非皮肤。', 12.5, false, C.ink],
      ['注释 · 8pt', '设计是信息的秩序 —— 这句话本身也在演示它所说的秩序。', 9.5, false, C.grey],
    ];
    rows.forEach(([label, text, size, bold, color], i) => {
      const y = 1.95 + i * 0.86;
      hline(s, 0.75, y, 11.83, i === 0 ? C.ink : C.hair, i === 0 ? 1.2 : 0.75);
      txt(s, label, 0.75, y + 0.16, 1.9, 0.5, { fontSize: 9, color: C.grey, charSpacing: 1.5 });
      txt(s, text, 2.9, y + 0.08, 9.6, 0.72, { fontSize: size, bold, color });
      if (i === 4) hline(s, 0.75, y + 0.86, 11.83, C.hair, 0.75);
    });
    hline(s, 0.75, 6.35, 11.83, C.ink, 1);
    txt(s, '方法', 0.75, 6.52, 0.85, 0.3, { fontSize: 9.5, bold: true, charSpacing: 2 });
    txt(s, '一套页面只用 5 级字号。想强调，就跳级；跳不动，说明内容本身不够重要 —— 那就别强调。', 1.7, 6.5, 10.8, 0.4, { fontSize: 12, valign: 'top' });
    num(s, 7);
  }

  // 8 案例：App 三步简化
  {
    const s = slide(); head(s, '03 / CASE STUDY', '一个记账 App 首页的三次简化');
    const pw = 1.7, ph = 3.2; // 手机尺寸
    const steps = [
      {
        x: 1.5, title: 'V1 · 什么都有', desc: 'banner、运营位、广告、11 个入口，首屏跳出率 64%',
        draw: (px, py) => {
          box(s, px + pw * 0.06, py + ph * 0.10, pw * 0.88, ph * 0.13, { fill: { color: C.ink } }); // banner
          for (let i = 0; i < 4; i++) box(s, px + pw * (0.06 + i * 0.23), py + ph * 0.27, pw * 0.19, ph * 0.07, { fill: { color: C.grey } }); // chips
          outlineBox(s, px + pw * 0.06, py + ph * 0.38, pw * 0.42, ph * 0.11);
          outlineBox(s, px + pw * 0.52, py + ph * 0.38, pw * 0.42, ph * 0.11);
          box(s, px + pw * 0.06, py + ph * 0.53, pw * 0.88, ph * 0.08, { fill: { color: C.grey } }); // ad
          [0.65, 0.73, 0.81].forEach((ry) => box(s, px + pw * 0.06, py + ph * ry, pw * 0.88, ph * 0.05, { fill: { color: C.hair } }));
        },
      },
      {
        x: 5.8, title: 'V2 · 砍掉运营位', desc: '删掉 banner 与广告，入口合并为 2 个，跳出率降至 41%',
        draw: (px, py) => {
          box(s, px + pw * 0.06, py + ph * 0.10, pw * 0.6, ph * 0.10, { fill: { color: C.ink } }); // num
          for (let i = 0; i < 2; i++) box(s, px + pw * (0.06 + i * 0.46), py + ph * 0.26, pw * 0.42, ph * 0.08, { fill: { color: C.ink } }); // 2 chips
          outlineBox(s, px + pw * 0.06, py + ph * 0.40, pw * 0.88, ph * 0.11);
          [0.56, 0.65, 0.74, 0.83].forEach((ry) => box(s, px + pw * 0.06, py + ph * ry, pw * 0.88, ph * 0.05, { fill: { color: C.hair } }));
        },
      },
      {
        x: 10.1, title: 'V3 · 只剩一件事', desc: '一个数字 + 最近账单，跳出率 19%，记一笔的转化 ×2.7',
        draw: (px, py) => {
          box(s, px + pw * 0.06, py + ph * 0.12, pw * 0.72, ph * 0.16, { fill: { color: C.ink } }); // big num
          [0.42, 0.52, 0.62, 0.72].forEach((ry) => box(s, px + pw * 0.06, py + ph * ry, pw * 0.88, ph * 0.05, { fill: { color: C.hair } }));
        },
      },
    ];
    steps.forEach(({ x, title, desc, draw }) => {
      const py = 1.95;
      box(s, x, py, pw, ph, { fill: { color: C.white }, line: { color: C.ink, width: 1.5 } });
      hline(s, x, py + ph * 0.06, pw, C.ink, 0.75); // 状态栏
      hline(s, x, py + ph * 0.93, pw, C.ink, 0.75); // tab bar
      draw(x, py);
      hline(s, x - 0.55, 5.45, 2.8, C.ink, 1);
      txt(s, title, x - 0.55, 5.58, 2.9, 0.32, { fontSize: 13, bold: true });
      txt(s, desc, x - 0.55, 5.95, 2.85, 1.0, { fontSize: 10, color: C.grey, valign: 'top', lineSpacing: 15 });
    });
    txt(s, '→', 4.55, 3.3, 0.6, 0.5, { fontSize: 24, align: 'center' });
    txt(s, '→', 8.85, 3.3, 0.6, 0.5, { fontSize: 24, align: 'center' });
    num(s, 8);
  }

  // 9 极简不是目的
  {
    const s = slide();
    eyebrow(s, '04 / A WARNING');
    hline(s, 0.75, 0.85, 11.83, C.ink, 1.2);
    s.addText([
      { text: '警惕', options: {} },
      { text: '为简而简', options: { bold: true } },
      { text: '。\n', options: { breakLine: true } },
      { text: '如果删除让理解成本变高，\n', options: { breakLine: true } },
      { text: '那不是极简，是', options: {} },
      { text: '懒惰', options: { bold: true } },
      { text: '。', options: {} },
    ], { x: 0.75, y: 1.5, w: 11.8, h: 2.9, fontSize: 36, fontFace: 'Microsoft YaHei', valign: 'top', margin: 0, lineSpacing: 64 });
    hline(s, 0.75, 4.85, 11.83, C.ink, 1);
    const wps = [
      ['简的是形式，不是思考', '每一刀背后都应该有一次完整的论证。'],
      ['复杂没有消失，只是被转移', '界面越简单，背后的系统必须越周密。'],
      ['先问服务对象，再谈美学', '给老人用的产品，大字比留白更「极简」。'],
    ];
    wps.forEach(([t, d], i) => {
      const x = 0.75 + i * 4.05;
      txt(s, `— ${t}`, x, 5.1, 3.85, 0.4, { fontSize: 13.5, bold: true });
      txt(s, d, x, 5.55, 3.7, 0.8, { fontSize: 11, color: C.grey, valign: 'top', lineSpacing: 17 });
    });
    num(s, 9);
  }

  // 10 尾页（黑底白字反转）
  {
    const s = slide(C.ink);
    txt(s, '设计是克制', 0.75, 2.0, 11.83, 1.4, { fontSize: 64, bold: true, color: C.paper, charSpacing: 4 });
    txt(s, 'DESIGN IS RESTRAINT', 0.78, 3.5, 11.83, 0.3, { fontSize: 10.5, color: C.grey, charSpacing: 5 });
    hline(s, 0.75, 4.9, 11.83, '444444', 1);
    [['演讲者', '白叙'], ['邮箱', 'hi@baixu.design'], ['作品集', 'baixu.design']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 3.4, 5.1, 3.2, 0.26, { fontSize: 9, color: C.grey, charSpacing: 2 });
      txt(s, v, 0.75 + i * 3.4, 5.42, 3.3, 0.36, { fontSize: 14, color: C.paper });
    });
    txt(s, '谢 谢 · 提 问 环 节', 0.75, 6.4, 11.83, 0.35, { fontSize: 12, color: C.grey, charSpacing: 3 });
    num(s, 10, true);
  }

  return pptx;
}
