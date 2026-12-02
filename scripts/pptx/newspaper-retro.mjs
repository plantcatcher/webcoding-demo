// 拾光时报 · 2026 年终特刊 PPTX（10 页，复古报纸风）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'F0E6CD', paperDeep: 'E8DBB9', ink: '1A1510', soft: '4A4036',
  faint: '7A6E5C', red: '8C2F1B', hair: 'B8A888', card: 'F7F0DC',
};
const F = 'Microsoft YaHei';

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '年度回顾';
  pptx.title = '拾光时报 · 2026 年终特刊';
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: F, bodyFontFace: F, lang: 'zh-CN' };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.paper };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 18, fontFace: F,
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const hr = (s, x, y, w, width = 1, color = C.ink) =>
    s.addShape(pptx.ShapeType.line, { x, y, w, h: 0, line: { color, width } });
  const rule2 = (s, x, y, w) => { hr(s, x, y, w, 2.4); hr(s, x, y + 0.06, w, 0.75); };
  const box = (s, x, y, w, h, fill = C.card) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { color: C.hair, width: 0.75 } });
  // 内页报眉：英文刊名 + 中文刊名 + 版次 + 粗细双线
  const headbar = (s, section) => {
    txt(s, 'THE SHIGUANG TIMES', 0.55, 0.28, 3.2, 0.3, { fontSize: 11, bold: true, charSpacing: 2 });
    txt(s, `拾光時報 · ${section}`, 3.3, 0.3, 3.6, 0.28, { fontSize: 9.5, bold: true, charSpacing: 3, color: C.soft });
    txt(s, '2026年12月31日', 10.4, 0.3, 2.35, 0.28, { fontSize: 9, color: C.faint, align: 'right' });
    hr(s, 0.55, 0.68, 12.23, 2.2);
  };
  const head = (s, label, title) => {
    txt(s, label, 0.55, 0.86, 8, 0.28, { fontSize: 10, color: C.red, charSpacing: 3, bold: true });
    txt(s, title, 0.55, 1.14, 12.2, 0.6, { fontSize: 24, bold: true });
    hr(s, 0.55, 1.86, 12.23, 0.75, C.hair);
  };
  const num = (s, n, label) =>
    txt(s, `${label} · ${String(n).padStart(2, '0')} / 10`, 10.6, 7.1, 2.2, 0.25, { fontSize: 8.5, color: C.faint, align: 'right', charSpacing: 1 });

  // 1 头版
  {
    const s = slide();
    txt(s, '— ◆ —', 0, 0.32, 13.333, 0.2, { fontSize: 7, color: C.faint, align: 'center', charSpacing: 6 });
    txt(s, 'THE SHIGUANG TIMES', 0, 0.52, 13.333, 0.45, { fontSize: 22, bold: true, align: 'center', charSpacing: 5 });
    txt(s, '拾 光 時 報', 0, 1.0, 13.333, 0.7, { fontSize: 34, bold: true, align: 'center', charSpacing: 14 });
    txt(s, '— ◆ —', 0, 1.72, 13.333, 0.2, { fontSize: 7, color: C.faint, align: 'center', charSpacing: 6 });
    rule2(s, 0.55, 2.02, 12.23);
    txt(s, '2026年12月31日 星期四', 0.55, 2.14, 2.9, 0.26, { fontSize: 8.5, bold: true });
    txt(s, '年终特刊 · 共拾版', 3.35, 2.14, 2.3, 0.26, { fontSize: 8.5, bold: true, color: C.red });
    txt(s, '京字第五八〇七号', 5.75, 2.14, 2.2, 0.26, { fontSize: 8.5, bold: true, align: 'center' });
    txt(s, '本报天气：晴 · 西北风二级', 8.0, 2.14, 2.9, 0.26, { fontSize: 8.5, bold: true, align: 'center' });
    txt(s, '零售价：贰角', 10.9, 2.14, 1.88, 0.26, { fontSize: 8.5, bold: true, align: 'right' });
    hr(s, 0.55, 2.46, 12.23, 0.75);
    // 左：头条
    txt(s, '号外 · 年终盘点特辑', 0.55, 2.62, 5, 0.3, { fontSize: 10.5, color: C.red, bold: true, charSpacing: 4 });
    txt(s, '拾光传媒：砥砺一年\n成绩斐然', 0.55, 2.95, 8.3, 1.5, { fontSize: 34, bold: true, lineSpacing: 44 });
    txt(s, '全年营收净利双创新高，精品栏目逾二百三十档，读者遍及海内外', 0.55, 4.5, 8.3, 0.3, { fontSize: 12.5, bold: true, color: C.soft });
    hr(s, 0.55, 4.92, 8.1, 0.75, C.hair);
    txt(s, '本报记者 沈拾光 综合报道', 0.55, 5.0, 4.5, 0.26, { fontSize: 8.5, color: C.faint });
    txt(s, '民国一一五年岁次丙午 腊月初一', 4.6, 5.0, 4.05, 0.26, { fontSize: 8.5, color: C.faint, align: 'right' });
    hr(s, 0.55, 5.32, 8.1, 0.75, C.hair);
    txt(s, '本报讯：岁末将至，万象更新。拾光传媒股份有限公司于年终之际交出亮眼答卷——全年总营收四千八百万元，较上年增长百分之二百一十；净利润九百六十万元，首度实现全年盈余。董事长林晚晴女士谓本报记者曰：「讲好故事，自有回报。」', 0.55, 5.44, 8.1, 0.85, { fontSize: 9.5, valign: 'top', lineSpacing: 15, color: C.soft });
    txt(s, '一年来，公司坚守「内容为纲、创意为魂」之宗旨，推出「城市记忆」「匠心中国」等精品栏目二百三十余档，全网累计播放量逾八亿次；采编团队自三十六人扩至六十二人，并于杭州设立分支机构，业务版图日渐恢弘。', 0.55, 6.32, 8.1, 0.72, { fontSize: 9.5, valign: 'top', lineSpacing: 15, color: C.soft });
    // 右：侧栏
    const sb = (y, h, title) => {
      box(s, 9.0, y, 3.78, h);
      txt(s, title, 9.15, y + 0.1, 3.5, 0.28, { fontSize: 11, bold: true, charSpacing: 3 });
      hr(s, 9.15, y + 0.42, 3.48, 1.5);
    };
    sb(2.62, 2.1, '本版导读');
    [['贰版 · 财经', '营收利润双新高'], ['叁版 · 编年', '十大事件逐月详录'], ['肆版 · 专访', '林晚晴女士答记者问'], ['伍版 · 副刊', '年会花絮与食堂新菜']].forEach(([t, d], i) => {
      txt(s, t, 9.15, 3.14 + i * 0.4, 1.5, 0.34, { fontSize: 8.5, bold: true, color: C.red });
      txt(s, d, 10.55, 3.14 + i * 0.4, 2.15, 0.34, { fontSize: 8, color: C.soft });
    });
    sb(4.88, 1.3, '卷首语');
    txt(s, '「时间不会辜负认真做事的人。」', 9.15, 5.4, 3.5, 0.35, { fontSize: 12.5, bold: true });
    txt(s, '——社长手书，谨识于年终', 9.15, 5.78, 3.5, 0.25, { fontSize: 8, color: C.faint, align: 'right' });
    sb(6.34, 0.85, '明日预告');
    txt(s, '新年特刊：盘点二〇二七年内容行业十大趋势，并附编辑部新年书单十种。', 9.15, 6.82, 3.5, 0.34, { fontSize: 8, color: C.soft, valign: 'top', lineSpacing: 11 });
    num(s, 1, '第壹版');
  }

  // 2 本期要目
  {
    const s = slide(); headbar(s, '年终特刊');
    // 双线描边大框
    s.addShape(pptx.ShapeType.rect, { x: 1.9, y: 1.1, w: 9.5, h: 5.75, fill: { color: C.card }, line: { color: C.ink, width: 1.8 } });
    s.addShape(pptx.ShapeType.rect, { x: 2.02, y: 1.22, w: 9.26, h: 5.51, fill: { color: C.card }, line: { color: C.ink, width: 0.6 } });
    txt(s, '本 期 要 目', 1.9, 1.45, 9.5, 0.55, { fontSize: 26, bold: true, align: 'center', charSpacing: 12 });
    txt(s, '———————  CONTENTS  ———————', 1.9, 2.05, 9.5, 0.26, { fontSize: 9, color: C.red, align: 'center', charSpacing: 2, bold: true });
    const items = [
      ['第壹版', '头版要闻：砥砺一年，成绩斐然'], ['第贰版', '本期要目（即本版）'],
      ['第叁版', '深度报道：营收净利双创新高'], ['第肆版', '财经版：年度业绩快报与走势图'],
      ['第伍版', '编年史：年度十大事件逐月记'], ['第陆版', '本报专访：董事长林晚晴问答实录'],
      ['第柒版', '读者来信：员工之声数则'], ['第捌版', '副刊：企业文化掠影与花絮'],
      ['第玖版', '社论：致读者，展望二〇二七'], ['第拾版', '版权页：编辑部名录与贺词'],
    ];
    items.forEach(([t, d], i) => {
      const x = i % 2 === 0 ? 2.4 : 7.05, y = 2.5 + Math.floor(i / 2) * 0.68;
      txt(s, t, x, y, 0.95, 0.32, { fontSize: 10.5, bold: true, color: C.red });
      txt(s, d, x + 1.0, y, 3.5, 0.32, { fontSize: 10, color: C.ink });
      hr(s, x, y + 0.36, 4.4, 0.5, C.hair);
    });
    txt(s, '凡本报所载文字图片，非经许可，不得转载 · 编辑部谨启', 1.9, 6.35, 9.5, 0.28, { fontSize: 8.5, color: C.faint, align: 'center', charSpacing: 2 });
    num(s, 2, '第贰版');
  }

  // 3 深度报道
  {
    const s = slide(); headbar(s, '深度报道 · 第叁版');
    txt(s, '头版深度 · 本报记者讯', 0.55, 0.9, 6, 0.3, { fontSize: 10.5, color: C.red, bold: true, charSpacing: 4 });
    txt(s, '年度营收四千八百万\n净利双创新高', 0.55, 1.25, 12.2, 1.3, { fontSize: 32, bold: true, lineSpacing: 42 });
    txt(s, '——拾光传媒二〇二六年度经营报告详录：增长之速，为立社以来所未有', 0.55, 2.62, 12, 0.3, { fontSize: 12, bold: true, color: C.soft });
    hr(s, 0.55, 3.06, 12.23, 0.75, C.hair);
    txt(s, '本报讯 记者沈拾光、实习记者顾小满联合采写', 0.55, 3.14, 6.5, 0.26, { fontSize: 8.5, color: C.faint });
    txt(s, '十二月三十日发自杭州总部', 9.3, 3.14, 3.48, 0.26, { fontSize: 8.5, color: C.faint, align: 'right' });
    hr(s, 0.55, 3.46, 12.23, 0.75, C.hair);
    const cols = [
      '杭州十二月三十日电：拾光传媒股份有限公司今日公布年度经营数据，全年总营收达四千八百万元，较上年增长百分之二百一十；净利润九百六十万元，为公司创立以来首次实现全年盈利。消息传出，业界瞩目。',
      '细察其增长之源，盖有三端：一曰精品栏目，全年上线「城市记忆」「匠心中国」「山河食单」等系列二百三十余档，全网播放量逾八亿次；二曰商业合作，与十二家品牌达成年度内容共创，定制业务营收占比升至三成五；三曰团队扩编，采编人员自三十六人增至六十二人，杭州分社于七月挂牌，产能倍增。',
      '董事长林晚晴受访时表示，盈利非终点，而是「把故事讲得更久」的底气。公司已将本年利润四成投入来年选题储备与技术升级，另设「青年创作者基金」扶助新锐。业内人士评论，拾光以「慢内容」立身，于喧嚣之中坚持深度制作，其盈利模式之跑通，或为内容行业提供一新样本。',
    ];
    cols.forEach((t, i) => {
      txt(s, t, 0.55 + i * 4.18, 3.62, 3.85, 2.9, { fontSize: 10, valign: 'top', lineSpacing: 16, color: C.soft });
      if (i < 2) s.addShape(pptx.ShapeType.line, { x: 4.55 + i * 4.18, y: 3.62, w: 0, h: 2.9, line: { color: C.hair, width: 0.5 } });
    });
    hr(s, 0.55, 6.62, 12.23, 1.6); hr(s, 0.55, 7.06, 12.23, 1.6);
    txt(s, '编者按', 0.7, 6.66, 1.2, 0.34, { fontSize: 10, bold: true, color: C.red, charSpacing: 3 });
    txt(s, '数字固可喜，而数字背后之人与事尤可记。读者欲知其详，请阅第伍版「年度十大事件」及第陆版「本报专访」。', 1.9, 6.66, 10.8, 0.34, { fontSize: 9.5, color: C.soft });
    num(s, 3, '第叁版');
  }

  // 4 财经版
  {
    const s = slide(); headbar(s, '财经版 · 第肆版');
    head(s, 'FINANCE · 财经', '业绩快报：全年账目，一笔一笔算给读者看');
    // 左：数据表
    const rows = [
      ['科目', '本年', '上年', '增减'],
      ['总营收', '4,800 万', '1,550 万', '+210%'],
      ['净利润', '960 万', '-180 万', '扭亏'],
      ['定制业务', '1,680 万', '310 万', '+442%'],
      ['版权分销', '720 万', '265 万', '+172%'],
      ['会员收入', '540 万', '198 万', '+173%'],
    ];
    rows.forEach((row, ri) => {
      const y = 2.1 + ri * 0.58;
      if (ri === 0) { hr(s, 0.55, y - 0.04, 5.9, 2.2); hr(s, 0.55, y + 0.52, 5.9, 1.2); }
      else hr(s, 0.55, y + 0.52, 5.9, 0.5, C.hair);
      const xs = [0.55, 2.6, 3.9, 5.2], ws = [2.0, 1.25, 1.25, 1.25];
      row.forEach((cell, ci) => {
        txt(s, cell, xs[ci], y, ws[ci], 0.48, {
          fontSize: ri === 0 ? 10.5 : 11.5, bold: ri === 0 || ci === 0,
          color: ci === 3 && ri > 0 ? C.red : C.ink,
          align: ci === 0 ? 'left' : 'right',
        });
      });
    });
    txt(s, '注：以上数据经「立信会计师事务所」审计，单位均为人民币。凡报刊数字，以铅字为准，绝不虚报。', 0.55, 5.75, 5.9, 0.5, { fontSize: 8.5, color: C.faint, valign: 'top', lineSpacing: 12 });
    // 右：图表
    box(s, 6.9, 2.1, 5.88, 3.5);
    txt(s, '全年营收逐季走势', 7.1, 2.28, 5, 0.3, { fontSize: 12, bold: true, charSpacing: 2 });
    txt(s, '单位：万元 · 黑柱越高，进账越多', 7.1, 2.6, 5, 0.24, { fontSize: 8, color: C.faint });
    const data = [['第一季', 620, 0.55], ['第二季', 980, 0.87], ['第三季', 1350, 1.2], ['第四季', 1850, 1.66]];
    const baseY = 5.15;
    data.forEach(([label, v, h], i) => {
      const x = 7.35 + i * 1.35, solid = i === 3;
      s.addShape(pptx.ShapeType.rect, { x, y: baseY - h, w: 0.8, h, fill: { color: solid ? C.ink : C.paper }, line: { color: C.ink, width: solid ? 0 : 1.2 } });
      if (!solid) s.addShape(pptx.ShapeType.rect, { x, y: baseY - h, w: 0.8, h: h * 0.45, fill: { color: C.ink } });
      txt(s, String(v), x - 0.25, baseY - h - 0.3, 1.3, 0.24, { fontSize: 9.5, bold: true, align: 'center' });
      txt(s, label, x - 0.25, baseY + 0.06, 1.3, 0.24, { fontSize: 9, bold: true, align: 'center' });
    });
    hr(s, 7.1, baseY, 5.45, 1.4);
    // 关键数字
    const kv = [['¥4,800万', '全年总营收'], ['¥960万', '全年净利润'], ['20%', '净利率']];
    kv.forEach(([v, l], i) => {
      const x = 6.9 + i * 1.99;
      s.addShape(pptx.ShapeType.rect, { x, y: 5.85, w: 1.94, h: 1.0, fill: { color: C.card }, line: { color: C.hair, width: 0.75 } });
      txt(s, v, x, 6.0, 1.94, 0.4, { fontSize: 16, bold: true, align: 'center', color: i === 0 ? C.red : C.ink });
      txt(s, l, x, 6.42, 1.94, 0.26, { fontSize: 8.5, color: C.faint, align: 'center' });
    });
    num(s, 4, '第肆版');
  }

  // 5 年度十大事件
  {
    const s = slide(); headbar(s, '编年史 · 第伍版');
    head(s, 'CHRONICLE · 编年', '年度十大事件：一月一事，逐月而记');
    const evs = [
      ['一月', '开年立项', '「城市记忆」系列正式立项，定为全年头号工程。'],
      ['二月', '百万关注', '主账号全网关注者突破一百万，悬红榜三日。'],
      ['三月', '首获大奖', '「匠心中国」获年度纪录片大奖，三组记功。'],
      ['四月', '乔迁新址', '迁入西湖畔新办公室，木窗见山，人人称便。'],
      ['五月', '商业破局', '与「云汀茶业」签下首单年度内容共创。'],
      ['六月', '播放破亿', '「山河食单」单季播放破亿，食堂加餐三日。'],
      ['七月', '杭州分社', '杭州分社挂牌成立，招编辑十二人。'],
      ['八月', '改版焕新', '全线栏目视觉改版，老读者来函称赞。'],
      ['九月', '扭亏为盈', '第三季首度单季盈利，财务连夜核账。'],
      ['十月', '基金设立', '「青年创作者基金」成立，首批作者六名。'],
      ['十一月', '再夺桂冠', '「城市记忆」获年度内容品牌奖。'],
      ['十二月', '年终特刊', '本报付梓，全年营收四千八百万收官。'],
    ];
    evs.forEach(([m, t, d], i) => {
      const x = i < 6 ? 0.55 : 6.9, y = 2.1 + (i % 6) * 0.8;
      txt(s, m, x, y, 0.95, 0.34, { fontSize: 11.5, bold: true, color: C.red });
      s.addShape(pptx.ShapeType.line, { x: x + 1.05, y: y + 0.02, w: 0, h: 0.52, line: { color: C.ink, width: 1.2 } });
      txt(s, `${t}　${d}`, x + 1.2, y, 4.7, 0.6, { fontSize: 9.5, color: C.soft, valign: 'top', lineSpacing: 13 });
      hr(s, x, y + 0.66, 5.85, 0.5, C.hair);
    });
    s.addShape(pptx.ShapeType.line, { x: 6.66, y: 2.1, w: 0, h: 4.8, line: { color: C.hair, width: 0.5 } });
    num(s, 5, '第伍版');
  }

  // 6 本报专访
  {
    const s = slide(); headbar(s, '人物专访 · 第陆版');
    head(s, 'INTERVIEW · 专访', '本报专访：董事长林晚晴女士问答实录');
    hr(s, 3.7, 2.35, 5.9, 0.75); hr(s, 3.7, 3.35, 5.9, 0.75);
    txt(s, '“ 做内容的人，先要相信时间。”', 0.55, 2.42, 12.23, 0.85, { fontSize: 26, bold: true, align: 'center', color: C.ink });
    const qa = [
      ['公司今年首度盈利，心境如何？', '欣喜自不必说，但更要紧的是证明了——认真做的内容，是能养活认真做内容的人的。这比数字本身让我踏实。'],
      ['短视频当道，为何坚持做「慢内容」？', '快有快的价值，慢有慢的用处。读者吃完快餐，总要喝一碗热汤。我们做的就是那碗汤，火候到了，自然有人寻香而来。'],
      ['对新进同仁，有何寄语？', '十六个字：多读、多看、多问、多写。把基本功练扎实，灵感才肯登门。此外，食堂二楼的葱包桧不错，记得趁热。'],
    ];
    qa.forEach(([q, a], i) => {
      const x = 0.55 + i * 4.18;
      hr(s, x, 3.75, 3.85, 1.8);
      txt(s, `问：${q}`, x, 3.92, 3.85, 0.75, { fontSize: 10.5, bold: true, valign: 'top', lineSpacing: 15, color: C.red });
      txt(s, `答：${a}`, x, 4.72, 3.85, 1.6, { fontSize: 9.5, color: C.soft, valign: 'top', lineSpacing: 15 });
    });
    hr(s, 0.55, 6.55, 12.23, 0.75, C.hair);
    txt(s, '采访地点：杭州总部总经理室 · 记录整理：实习记者顾小满 · 摄影：本报资料室', 0.55, 6.66, 12.23, 0.28, { fontSize: 8.5, color: C.faint, align: 'center', charSpacing: 1 });
    num(s, 6, '第陆版');
  }

  // 7 读者来信
  {
    const s = slide(); headbar(s, '读者来信 · 第柒版');
    head(s, 'LETTERS · 来信', '读者来信：员工之声数则，照登不删');
    const letters = [
      ['编辑部的灯', '编辑先生台鉴：我组为赶「城市记忆」收官篇，连宵达旦者一周。片子上线那晚，十万条弹幕齐飞，伏案而哭者三人。辛苦是真辛苦，值得也是真值得。', '纪录片组 阿May 谨上', '批注：真情实感，一字未改。—— 编者'],
      ['食堂的红烧肉', '编辑先生：喜闻食堂本月推出新菜，然红烧肉仍为我心中第一。建议师傅收汁再浓三分，则功德无量。另：周五的绿豆汤可否常年供应？翘首以盼。', '设计部 程粒 敬启', '批注：王师傅回话：「侬嘴巴老刁。」—— 编者'],
      ['不加班的周三', '编辑先生：公司推行「周三无会日」已半年，成效卓著。是日无人拉会，人人埋头干活，下班铃一响，作鸟兽散，各归各家。此等良政，务请长久。', '运营部 老K 拜上', '批注：总经理室批复：「照准，长期施行。」—— 编者'],
    ];
    letters.forEach(([t, body, sig, note], i) => {
      const x = 0.55 + i * 4.18;
      box(s, x, 2.1, 3.85, 4.35);
      txt(s, `✉ ${t}`, x + 0.2, 2.3, 3.45, 0.35, { fontSize: 13, bold: true, charSpacing: 1 });
      hr(s, x + 0.2, 2.72, 3.45, 1.2);
      txt(s, body, x + 0.2, 2.9, 3.45, 1.9, { fontSize: 9.5, color: C.soft, valign: 'top', lineSpacing: 15 });
      txt(s, `—— ${sig}`, x + 0.2, 4.75, 3.45, 0.3, { fontSize: 9.5, bold: true, align: 'right' });
      s.addShape(pptx.ShapeType.line, { x: x + 0.2, y: 5.15, w: 3.45, h: 0, line: { color: C.hair, width: 0.75, dashType: 'dash' } });
      txt(s, note, x + 0.2, 5.3, 3.45, 0.75, { fontSize: 9.5, color: C.red, valign: 'top', lineSpacing: 14, italic: true });
    });
    hr(s, 0.55, 6.62, 12.23, 1.6);
    txt(s, '本栏来稿，文责自负，本报概不增删 · 来函请寄：杭州西湖区拾光路十八号 编辑部收', 0.55, 6.72, 12.23, 0.28, { fontSize: 8.5, color: C.faint, align: 'center', charSpacing: 1 });
    num(s, 7, '第柒版');
  }

  // 8 副刊
  {
    const s = slide(); headbar(s, '副刊 · 第捌版');
    head(s, 'SUPPLEMENT · 副刊', '拾光琐记：严肃了一年，容我们轻松一版');
    const supp = [
      ['年会花絮', '年终大会于腊月十八举行。采编三组默剧《审片之夜》技惊四座；财务科合唱《算盘歌》获满堂彩。压轴抽奖，头奖「明年选题优先权」被实习生顾小满一举抽中。'],
      ['社团巡礼', '现有社团九个：羽毛球社号称「羽林军」每周鏖战；读书会本季共读《报刊的四种理论》争得面红耳赤；咖啡社自烘「截稿日深烘」，苦得很，提神得很。'],
      ['食堂新菜谱', '王师傅本月新菜三道：东坡肉焖笋、龙井虾仁炒饭、桂花酒酿圆子。经全体员工三日票选，东坡肉焖笋高票夺冠，列入常设菜单，逢周四供应。'],
    ];
    supp.forEach(([t, d], i) => {
      const y = 2.15 + i * 1.55;
      s.addShape(pptx.ShapeType.rect, { x: 0.55, y, w: 0.07, h: 1.3, fill: { color: C.ink } });
      txt(s, t, 0.85, y, 4, 0.34, { fontSize: 13.5, bold: true, charSpacing: 3 });
      s.addShape(pptx.ShapeType.rect, { x: 0.85, y: y + 0.42, w: 0.55, h: 0.05, fill: { color: C.red } });
      txt(s, d, 0.85, y + 0.52, 7.4, 0.85, { fontSize: 9.5, color: C.soft, valign: 'top', lineSpacing: 15 });
    });
    // 猜谜框
    s.addShape(pptx.ShapeType.rect, { x: 9.0, y: 2.15, w: 3.78, h: 4.35, fill: { color: C.card }, line: { color: C.ink, width: 1.5 } });
    s.addShape(pptx.ShapeType.rect, { x: 9.1, y: 2.25, w: 3.58, h: 4.15, fill: { color: C.card }, line: { color: C.ink, width: 0.5 } });
    txt(s, '猜谜游戏', 9.0, 2.5, 3.78, 0.35, { fontSize: 13, bold: true, align: 'center', charSpacing: 4 });
    hr(s, 9.3, 2.95, 3.18, 1.2);
    txt(s, '谜面：「一寸光阴一寸金」\n——打本报栏目名一', 9.2, 3.2, 3.38, 1.0, { fontSize: 11, bold: true, align: 'center', lineSpacing: 19 });
    s.addShape(pptx.ShapeType.line, { x: 9.3, y: 4.55, w: 3.18, h: 0, line: { color: C.hair, width: 0.75, dashType: 'dash' } });
    txt(s, '谜底：拾光', 9.0, 4.7, 3.78, 0.4, { fontSize: 11, color: C.faint, align: 'center', rotate: 180 });
    txt(s, '（将报纸倒转可见谜底）', 9.0, 5.25, 3.78, 0.26, { fontSize: 8, color: C.faint, align: 'center' });
    txt(s, '猜中者无奖，博君一笑耳。副刊编辑部启', 9.0, 5.85, 3.78, 0.3, { fontSize: 8.5, color: C.faint, align: 'center' });
    num(s, 8, '第捌版');
  }

  // 9 社论
  {
    const s = slide(); headbar(s, '社论 · 第玖版');
    // 社论框 + 四角直角花纹
    s.addShape(pptx.ShapeType.rect, { x: 1.75, y: 1.15, w: 9.85, h: 5.7, fill: { color: C.card }, line: { color: C.hair, width: 0.75 } });
    const cn = (x, y, fx, fy) => {
      s.addShape(pptx.ShapeType.line, { x, y, w: 0.42 * fx, h: 0, line: { color: C.ink, width: 2 } });
      s.addShape(pptx.ShapeType.line, { x, y, w: 0, h: 0.42 * fy, line: { color: C.ink, width: 2 } });
    };
    cn(1.9, 1.3, 1, 1); cn(11.45, 1.3, -1, 1); cn(1.9, 6.7, 1, -1); cn(11.45, 6.7, -1, -1);
    txt(s, '社 论', 1.75, 1.5, 9.85, 0.55, { fontSize: 26, bold: true, align: 'center', charSpacing: 16 });
    txt(s, '———————  EDITORIAL  ———————', 1.75, 2.1, 9.85, 0.26, { fontSize: 9, color: C.red, align: 'center', bold: true, charSpacing: 2 });
    txt(s, '致读者：时间自有回响', 1.75, 2.48, 9.85, 0.42, { fontSize: 16, bold: true, align: 'center' });
    const ed = [
      '亲爱的读者：当这张报纸送到您手中时，二〇二六年已近尾声。这一年，我们三百余次把镜头对准匠人、街巷与山河，四百余夜亮着编辑部的灯。我们深知，传媒人的本分无非两件事：把故事讲好，把读者放在心上。',
      '展望来年，我们将做三件事。其一，扩编海外采编力量，让「拾光」的故事走得更远；其二，加大青年创作者基金投入，扶助更多「眼中有光」的新锐作者；其三，坚守慢内容的初心，不追浮沫，不赶浪头，但求每一帧、每一字都经得起重看。',
      '纸短情长，墨香有限。愿明年的今天，我们仍能以一张这样的报纸，向您交上一份更好的答卷。',
    ];
    ed.forEach((p, i) => {
      txt(s, `　　${p}`, 2.3, 3.1 + i * 0.95, 8.7, 0.9, { fontSize: 10.5, color: C.soft, valign: 'top', lineSpacing: 17 });
    });
    txt(s, '林晚晴', 9.0, 5.95, 2.0, 0.45, { fontSize: 19, bold: true, align: 'right', italic: true });
    txt(s, '拾光传媒 社长暨总编辑 谨识 · 二〇二六年十二月三十一日', 5.3, 6.42, 5.7, 0.26, { fontSize: 8.5, color: C.faint, align: 'right' });
    num(s, 9, '第玖版');
  }

  // 10 版权页
  {
    const s = slide();
    txt(s, '— ◆ —', 0, 0.4, 13.333, 0.2, { fontSize: 7, color: C.faint, align: 'center', charSpacing: 6 });
    txt(s, 'THE SHIGUANG TIMES', 0, 0.62, 13.333, 0.4, { fontSize: 18, bold: true, align: 'center', charSpacing: 5 });
    txt(s, '拾 光 時 報', 0, 1.04, 13.333, 0.55, { fontSize: 26, bold: true, align: 'center', charSpacing: 12 });
    txt(s, '————————————  ◆  ————————————', 0, 1.72, 13.333, 0.28, { fontSize: 9, color: C.red, align: 'center' });
    const colo = [
      ['主办', '拾光传媒股份有限公司'], ['编辑出版', '拾光时报编辑部'],
      ['总编辑', '林晚晴'], ['执行主编', '沈拾光'],
      ['美术总监', '程粒'], ['印刷', '杭州墨香印务有限公司'],
      ['发行', '本社发行部暨各地书报摊'], ['刊号', '京字第五八〇七号 · 年终特刊'],
    ];
    colo.forEach(([k, v], i) => {
      const x = i % 2 === 0 ? 2.4 : 7.0, y = 2.2 + Math.floor(i / 2) * 0.55;
      txt(s, k, x, y, 1.3, 0.3, { fontSize: 10, bold: true, color: C.red, charSpacing: 2 });
      txt(s, v, x + 1.35, y, 3.3, 0.3, { fontSize: 10 });
      s.addShape(pptx.ShapeType.line, { x, y: y + 0.34, w: 4.2, h: 0, line: { color: C.hair, width: 0.5, dashType: 'sysDot' } });
    });
    txt(s, '社址：杭州西湖区拾光路十八号 · 电话：〇五七一—八八八八六六六六 · 定价：每份贰角 · 全年订阅：大洋贰元', 0, 4.62, 13.333, 0.28, { fontSize: 9, color: C.soft, align: 'center' });
    txt(s, '本报常年法律顾问：明德律师事务所 · 版权所有 翻印必究 · © MMXXVI 拾光传媒', 0, 4.94, 13.333, 0.26, { fontSize: 8.5, color: C.faint, align: 'center' });
    txt(s, '本报全体员工祝您新年进步', 0, 5.5, 13.333, 0.65, { fontSize: 26, bold: true, align: 'center', charSpacing: 8 });
    txt(s, '———————————  ◆ ◆ ◆  ———————————', 0, 6.3, 13.333, 0.28, { fontSize: 9, color: C.red, align: 'center' });
    num(s, 10, '第拾版');
  }

  return pptx;
}
