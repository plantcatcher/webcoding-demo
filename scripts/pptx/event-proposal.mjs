// 澄江音乐节 2027 · 招商策划方案 PPTX（10 页，夜幕霓虹风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: '16102E', deep: '0E0A20', card: '221845', cardHi: '2C2058',
  ink: 'F4F0FF', muted: '9A8FC7',
  pink: 'E547C9', pinkHi: 'FF7DE2', violet: '8B5CF6', violetHi: 'C4B0FF',
  cyan: '22D3EE', cyanHi: '8EF1FF', gold: 'FBBF24', line: '3D2E6B',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '活动策划 · 音乐节招商';
  pptx.title = '澄江音乐节 2027 · 招商策划方案';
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
  const eyebrow = (s, label) => txt(s, label, 0.75, 0.45, 11, 0.3, { fontSize: 11, color: C.pinkHi, charSpacing: 3, bold: true });
  const head = (s, label, title) => { eyebrow(s, label); txt(s, title, 0.75, 0.8, 11.8, 0.8, { fontSize: 30, bold: true }); };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: C.muted, align: 'right' });
  // 底部音浪装饰条
  const eq = (s, baseY = 6.9) => {
    const heights = [0.35, 0.6, 0.45, 0.75, 0.52, 0.88, 0.4, 0.65, 0.95, 0.48, 0.7, 0.38, 0.8, 0.55, 0.42, 0.72, 0.5, 0.85, 0.44, 0.62];
    heights.forEach((h, i) => {
      const colors = [C.pink, C.cyan, C.violet, C.pink];
      s.addShape(pptx.ShapeType.rect, {
        x: 0.55 + i * 0.62, y: baseY - h, w: 0.32, h,
        fill: { color: colors[i % 4], transparency: 55 }, line: { type: 'none' },
      });
    });
  };

  // 1 封面
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: '120C26' } });
    // 极光晕（半透明大圆）
    s.addShape(pptx.ShapeType.ellipse, { x: -2.5, y: -2.8, w: 7, h: 5.5, fill: { color: C.violet, transparency: 72 }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 8.5, y: 4.2, w: 7.5, h: 5, fill: { color: C.pink, transparency: 78 }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 9, y: -2, w: 5.5, h: 4, fill: { color: C.cyan, transparency: 85 }, line: { type: 'none' } });
    txt(s, '◮', 0.75, 0.55, 0.42, 0.42, { fontSize: 18, bold: true, color: 'FFFFFF', fill: { color: C.pink }, align: 'center' });
    txt(s, '澄江文旅集团  CHENGJIANG CULTURE & TOURISM', 1.28, 0.6, 8, 0.36, { fontSize: 13, bold: true });
    txt(s, 'CJMF 2027 · 招商策划方案', 0.75, 1.55, 8, 0.4, { fontSize: 13, color: C.cyanHi, charSpacing: 4 });
    s.addText([
      { text: '澄江音乐节', options: { color: C.pinkHi, breakLine: true } },
      { text: '2027', options: { color: C.violetHi } },
    ], { x: 0.75, y: 2.0, w: 11.5, h: 2.1, fontSize: 58, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0, charSpacing: 2 });
    txt(s, '在星空下，和两万人一起把五月唱到沸点', 0.75, 4.2, 10, 0.4, { fontSize: 17, color: 'C8BDF0' });
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 4.95, w: 11.8, h: 0, line: { color: C.line, width: 1 } });
    [['举办时间', '2027.05.01–05.03'], ['举办地点', '澄江 · 月海湾公园'], ['预计规模', '6 万人次 / 3 天']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 3.7, 5.2, 3.4, 0.3, { fontSize: 11, color: C.muted });
      txt(s, v, 0.75 + i * 3.7, 5.55, 3.4, 0.45, { fontSize: 19, bold: true });
    });
    eq(s, 7.15);
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide(); head(s, 'CONTENTS', '今晚的演出单');
    const items = [
      ['01', '活动概览', '三天两夜，澄江最大的音乐现场'],
      ['02', '去年回顾', '票房、人次与声量的全线突破'],
      ['03', '场地与阵容', '双舞台 + 市集 + 露营，32 组音乐人'],
      ['04', '招商与传播', '三级赞助权益 · 全周期宣传计划'],
    ];
    items.forEach(([n, t, d], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.0 + Math.floor(i / 2) * 2.2;
      card(s, x, y, 5.75, 1.9);
      txt(s, n, x + 0.35, y + 0.5, 1.2, 0.7, { fontSize: 34, bold: true, color: C.pinkHi });
      txt(s, t, x + 1.6, y + 0.45, 3.8, 0.45, { fontSize: 21, bold: true });
      txt(s, d, x + 1.6, y + 1.0, 3.9, 0.4, { fontSize: 13, color: C.muted });
    });
    num(s, 2);
  }

  // 3 活动概览
  {
    const s = slide(); head(s, '01 / OVERVIEW', '一场属于澄江的五月狂欢');
    const stats = [
      ['3 天', '演出时长', '5 月 1 日至 3 日，每日 14:00–22:30，落日舞台与星空压轴无缝衔接。', C.pinkHi],
      ['60,000 人次', '预计入场规模', '单场上限 2 万人，预售票务 4 月开启，去年开票 72 小时即告售罄。', C.violetHi],
      ['32 组', '演出阵容', '摇滚、电子、民谣、说唱四大板块，压轴艺人阵容将于 3 月 1 日揭晓。', C.cyanHi],
    ];
    stats.forEach(([v, t, d, col], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 3.3);
      txt(s, v, x + 0.3, 2.2, 3.2, 0.9, { fontSize: 30, bold: true, color: col });
      txt(s, t, x + 0.3, 3.15, 3.2, 0.5, { fontSize: 16, bold: true });
      txt(s, d, x + 0.3, 3.8, 3.2, 1.2, { fontSize: 12, color: C.muted, valign: 'top' });
    });
    card(s, 0.75, 5.6, 11.8, 0.8, '31183F');
    txt(s, '→ 澄江音乐节已连续举办 4 届，是西南地区增速最快的户外音乐 IP。', 1.0, 5.75, 11.3, 0.5, { fontSize: 15, color: C.pinkHi });
    num(s, 3);
  }

  // 4 去年回顾
  {
    const s = slide(); head(s, '02 / RECAP 2026', '去年，我们把数据唱成了纪录');
    const stats = [
      ['¥2,400 万', '票房总收入', '48,200 张门票全部售罄，单日最高票房 980 万元，创园区活动纪录。', C.pinkHi],
      ['52,000 人次', '现场总入场', '外地观众占比 47%，带动澄江五一假期酒店入住率提升至 96%。', C.violetHi],
      ['3.8 亿', '全网话题曝光', '#澄江音乐节# 登上热搜 3 次，官方短视频播放量 1.2 亿，二创内容 4.6 万条。', C.cyanHi],
    ];
    stats.forEach(([v, t, d, col], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 3.1);
      txt(s, v, x + 0.3, 2.15, 3.2, 0.85, { fontSize: 28, bold: true, color: col });
      txt(s, t, x + 0.3, 3.05, 3.2, 0.45, { fontSize: 16, bold: true });
      txt(s, d, x + 0.3, 3.62, 3.2, 1.2, { fontSize: 11.5, color: C.muted, valign: 'top' });
    });
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 5.35, w: 11.8, h: 0, line: { color: C.line, width: 1 } });
    const metrics = [['4.9 / 5', '观众满意度'], ['86%', '表示会再次购票'], ['¥1.1 亿', '带动城市文旅消费'], ['TOP 3', '西南户外音乐节排名']];
    metrics.forEach(([v, l], i) => {
      const x = 0.75 + i * 3.0;
      txt(s, v, x, 5.55, 2.8, 0.6, { fontSize: 25, bold: true, align: 'center', color: C.cyanHi });
      txt(s, l, x, 6.25, 2.8, 0.3, { fontSize: 11, color: C.muted, align: 'center' });
    });
    num(s, 4);
  }

  // 5 场地规划
  {
    const s = slide(); head(s, '03 / VENUE', '月海湾公园 · 场地分区俯视');
    // 俯视图底
    card(s, 0.75, 1.85, 7.6, 4.9, '150D31');
    // 主舞台
    s.addShape(pptx.ShapeType.roundRect, { x: 1.2, y: 2.2, w: 3.1, h: 1.75, rectRadius: 0.1, fill: { color: C.pink, transparency: 72 }, line: { color: C.pink, width: 2 } });
    txt(s, '主舞台 · 星湾', 1.2, 2.55, 3.1, 0.45, { fontSize: 15, bold: true, color: C.pinkHi, align: 'center' });
    txt(s, '容量 12,000 · 120m² 巨幕', 1.2, 3.05, 3.1, 0.35, { fontSize: 9.5, color: 'FFC8F0', align: 'center' });
    // 副舞台
    s.addShape(pptx.ShapeType.roundRect, { x: 5.1, y: 2.45, w: 2.6, h: 1.45, rectRadius: 0.1, fill: { color: C.violet, transparency: 70 }, line: { color: C.violet, width: 2 } });
    txt(s, '副舞台 · 浪屿', 5.1, 2.72, 2.6, 0.42, { fontSize: 14, bold: true, color: C.violetHi, align: 'center' });
    txt(s, '容量 6,000 · 电子/说唱', 5.1, 3.18, 2.6, 0.32, { fontSize: 9.5, color: 'D9CCFF', align: 'center' });
    // 市集
    s.addShape(pptx.ShapeType.roundRect, { x: 1.35, y: 4.55, w: 2.4, h: 1.15, rectRadius: 0.1, fill: { color: C.cyan, transparency: 75 }, line: { color: C.cyan, width: 2 } });
    txt(s, '星河市集', 1.35, 4.72, 2.4, 0.4, { fontSize: 13, bold: true, color: C.cyanHi, align: 'center' });
    txt(s, '80 个品牌摊位', 1.35, 5.16, 2.4, 0.3, { fontSize: 9, color: 'BAF4FF', align: 'center' });
    // 露营区
    s.addShape(pptx.ShapeType.roundRect, { x: 4.7, y: 4.7, w: 3.1, h: 1.05, rectRadius: 0.1, fill: { color: C.gold, transparency: 80 }, line: { color: C.gold, width: 1.5, dashType: 'dash' } });
    txt(s, '露营区 · 2,000 顶帐篷位', 4.7, 5.0, 3.1, 0.4, { fontSize: 12.5, bold: true, color: 'FFE6AD', align: 'center' });
    // 主入口
    s.addShape(pptx.ShapeType.roundRect, { x: 3.3, y: 6.0, w: 2.3, h: 0.55, rectRadius: 0.08, fill: { color: 'F4F0FF', transparency: 85 }, line: { color: '9A8FC7', width: 1 } });
    txt(s, '主入口 · 安检/票务', 3.3, 6.1, 2.3, 0.35, { fontSize: 10, color: C.ink, align: 'center' });
    // 右侧注释
    const notes = [
      ['双舞台错位演出', '主副舞台交替开唱，观众动线自然分流，无冷场时间', C.pink],
      ['市集 × 品牌快闪', '赞助商专属展位区，日均驻留人流 1.4 万人次', C.cyan],
      ['露营 + 夜场经济', '3,500 名露营观众停留 48 小时，夜间消费场景完整', C.violet],
    ];
    notes.forEach(([t, d, col], i) => {
      const y = 1.95 + i * 1.65;
      card(s, 8.7, y, 3.85, 1.45);
      s.addShape(pptx.ShapeType.ellipse, { x: 8.95, y: y + 0.22, w: 0.16, h: 0.16, fill: { color: col }, line: { type: 'none' } });
      txt(s, t, 9.25, y + 0.08, 3.1, 0.42, { fontSize: 14.5, bold: true });
      txt(s, d, 8.95, y + 0.55, 3.35, 0.8, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    num(s, 5);
  }

  // 6 演出阵容
  {
    const s = slide(); head(s, '03 / LINEUP', '32 组音乐人，三夜连唱');
    const days = [
      ['DAY 1 · 5.01', '星湾开城夜', C.pink, C.pinkHi, [
        ['雾航员乐队', '压轴 · 摇滚', true], ['霓虹邮差', '独立流行', false], ['李小满', '民谣', false], ['碎拍研究所', '电子', false], ['蓝梯子乐团', '后摇', false],
      ]],
      ['DAY 2 · 5.02', '浪潮狂欢夜', C.violet, C.violetHi, [
        ['像素猫 PixelCat', '压轴 · 电子', true], ['赤道电台', '说唱', false], ['阿力普与朋友们', '世界音乐', false], ['夜班巴士', 'DJ Set', false], ['橘子熔断', '朋克', false],
      ]],
      ['DAY 3 · 5.03', '收官星空夜', C.cyan, C.cyanHi, [
        ['陈望海', '压轴 · 唱作人', true], ['白蛇腰乐队', '摇滚', false], ['低空飞行', '民谣', false], ['糖衣节拍', '流行', false], ['??? 神秘嘉宾', '3 月揭晓', false],
      ]],
    ];
    days.forEach(([tag, title, col, colHi, acts], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 4.5);
      s.addShape(pptx.ShapeType.rect, { x: x + 0.8, y: 1.9, w: 2.2, h: 0.05, fill: { color: col }, line: { type: 'none' } });
      txt(s, tag, x + 0.3, 2.1, 3.2, 0.35, { fontSize: 11, bold: true, color: colHi, charSpacing: 1 });
      txt(s, title, x + 0.3, 2.48, 3.2, 0.45, { fontSize: 17, bold: true });
      acts.forEach(([name, style, hl], j) => {
        const y = 3.1 + j * 0.62;
        if (hl) {
          s.addShape(pptx.ShapeType.roundRect, { x: x + 0.2, y: y - 0.05, w: 3.4, h: 0.5, rectRadius: 0.08, fill: { color: C.pink, transparency: 80 }, line: { type: 'none' } });
        }
        txt(s, name, x + 0.35, y, 2.1, 0.4, { fontSize: 12, bold: hl, color: hl ? C.pinkHi : C.ink });
        txt(s, style, x + 2.3, y, 1.25, 0.4, { fontSize: 9.5, color: C.muted, align: 'right' });
      });
    });
    txt(s, '阵容按首字母排序 · 最终演出名单以 3 月 1 日官方公布为准', 0.75, 6.6, 11.8, 0.35, { fontSize: 11, color: C.muted, align: 'center' });
    num(s, 6);
  }

  // 7 招商权益
  {
    const s = slide(); head(s, '04 / SPONSORSHIP', '三级赞助权益一览');
    const rows = [
      ['权益项目', '冠名赞助 ¥600 万', '战略合作 ¥200 万', '指定伙伴 ¥60 万'],
      ['活动冠名（XX·澄江音乐节）', '✓ 独家', '—', '—'],
      ['主舞台冠名 + 现场口播', '✓', '✓', '—'],
      ['门票 / 手环 / 周边 LOGO 露出', '✓ 全部位', '✓ 核心位', '✓ 部分位'],
      ['品牌快闪展位（市集核心区）', '✓ 120m²', '✓ 60m²', '✓ 20m²'],
      ['官方宣发物料联合署名', '✓ 全部渠道', '✓ 线上渠道', '—'],
      ['VIP 套票与后台探班名额', '100 张', '40 张', '10 张'],
    ];
    rows.forEach((row, ri) => {
      const y = 1.8 + ri * 0.62;
      if (ri === 0) s.addShape(pptx.ShapeType.rect, { x: 0.75, y, w: 11.8, h: 0.62, fill: { color: '352052' } });
      else if (ri % 2 === 0) s.addShape(pptx.ShapeType.rect, { x: 0.75, y, w: 11.8, h: 0.62, fill: { color: '1C1338' } });
      const widths = [4.8, 2.33, 2.33, 2.34];
      let x = 0.75;
      row.forEach((cell, ci) => {
        const isYes = cell.startsWith('✓') || /\d+ 张/.test(cell);
        txt(s, cell, x + 0.25, y + 0.1, widths[ci] - 0.5, 0.42, {
          fontSize: ri === 0 ? 13 : 12, bold: ri === 0,
          color: ri === 0 ? [C.ink, C.pinkHi, C.violetHi, C.cyanHi][ci] : (isYes && ci > 0 ? C.cyanHi : (ci === 0 ? C.muted : C.muted)),
          align: ci === 0 ? 'left' : 'center',
        });
        x += widths[ci];
      });
    });
    txt(s, '每级名额有限：冠名 1 席 · 战略合作 4 席 · 指定伙伴 8 席', 0.75, 6.35, 11.8, 0.4, { fontSize: 13, color: C.ink, align: 'center', bold: true });
    num(s, 7);
  }

  // 8 宣传计划
  {
    const s = slide(); head(s, '04 / CAMPAIGN', '从官宣到散场，声量不断电');
    // 时间轴主线
    s.addShape(pptx.ShapeType.rect, { x: 1.0, y: 2.35, w: 11.3, h: 0.04, fill: { color: C.violet, transparency: 40 }, line: { type: 'none' } });
    const steps = [
      ['3.01 – 3.31 官宣期', '悬念造势', C.pink, ['倒计时海报每日释出', '阵容盲猜互动 H5', '神秘嘉宾剪影悬念视频']],
      ['4.01 – 4.30 预售期', '全渠道引爆', C.violet, ['开票直播 + KOL 探班', '城市地标灯光装置投放', '赞助商联名内容上线']],
      ['5.01 – 5.03 现场期', '实时狂欢', C.cyan, ['官方直播 + 即时短视频', '现场话题打卡挑战', '媒体群访与每日战报']],
      ['5.04 – 5.31 长尾期', '余温发酵', C.gold, ['官方纪录片上线', '观众 UGC 二次传播', '2028 届预告彩蛋']],
    ];
    steps.forEach(([date, title, col, items], i) => {
      const x = 0.75 + i * 3.0;
      s.addShape(pptx.ShapeType.ellipse, { x: x + 1.2, y: 2.19, w: 0.36, h: 0.36, fill: { color: col }, line: { color: C.deep, width: 2 } });
      card(s, x, 2.85, 2.75, 3.55);
      txt(s, date, x + 0.25, 3.05, 2.3, 0.35, { fontSize: 10.5, bold: true, color: C.cyanHi });
      txt(s, title, x + 0.25, 3.45, 2.3, 0.45, { fontSize: 17, bold: true });
      items.forEach((item, j) => {
        s.addShape(pptx.ShapeType.ellipse, { x: x + 0.27, y: 4.18 + j * 0.58, w: 0.1, h: 0.1, fill: { color: col }, line: { type: 'none' } });
        txt(s, item, x + 0.48, 4.02 + j * 0.58, 2.1, 0.5, { fontSize: 10.5, color: C.muted, valign: 'top' });
      });
    });
    num(s, 8);
  }

  // 9 预算与回报
  {
    const s = slide(); head(s, '04 / ROI', '赞助回报预估');
    card(s, 0.75, 1.9, 7.0, 4.55);
    txt(s, '品牌曝光量预估', 1.05, 2.1, 5, 0.45, { fontSize: 18, bold: true });
    const bars = [
      ['现场人流触达', 92, '18 万人次', C.pink],
      ['社交媒体曝光', 100, '4.5 亿次', C.violet],
      ['直播观看', 55, '2,200 万', C.cyan],
      ['媒体报导', 38, '600+ 篇', C.gold],
      ['户外广告触达', 64, '3,000 万人次', C.pink],
    ];
    bars.forEach(([label, pct, val, col], i) => {
      const y = 2.85 + i * 0.72;
      txt(s, label, 1.05, y, 1.85, 0.4, { fontSize: 12, color: C.muted });
      s.addShape(pptx.ShapeType.rect, { x: 2.95, y: y + 0.1, w: 3.4, h: 0.2, fill: { color: '2C2058' } });
      s.addShape(pptx.ShapeType.rect, { x: 2.95, y: y + 0.1, w: 3.4 * pct / 100, h: 0.2, fill: { color: col } });
      txt(s, val, 6.45, y, 1.1, 0.4, { fontSize: 11, bold: true, color: C.ink, align: 'right' });
    });
    const rois = [
      ['3,900 万+', '冠名赞助预计总曝光（人次）', C.pinkHi],
      ['CPM ¥15.4', '综合千人成本，低于线上投放均值 40%', C.violetHi],
      ['87%', '去年赞助商续约率，3 家已确认 2027 续约', C.cyanHi],
    ];
    rois.forEach(([v, d, col], i) => {
      const y = 1.9 + i * 1.6;
      card(s, 8.1, y, 4.45, 1.4);
      txt(s, v, 8.3, y + 0.12, 4.05, 0.6, { fontSize: 24, bold: true, color: col, align: 'center' });
      txt(s, d, 8.3, y + 0.78, 4.05, 0.5, { fontSize: 10.5, color: C.muted, align: 'center' });
    });
    txt(s, '数据来源：2026 届第三方监测报告 · 2027 预估按 20% 增长测算', 0.75, 6.65, 11.8, 0.35, { fontSize: 11, color: C.muted, align: 'center' });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: '120C26' } });
    s.addShape(pptx.ShapeType.ellipse, { x: -2.5, y: -2.8, w: 7, h: 5.5, fill: { color: C.violet, transparency: 72 }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 8.5, y: 4.2, w: 7.5, h: 5, fill: { color: C.pink, transparency: 78 }, line: { type: 'none' } });
    txt(s, 'SEE YOU IN MAY', 0.75, 1.35, 11.8, 0.4, { fontSize: 12, color: C.cyanHi, charSpacing: 5, align: 'center' });
    s.addText([
      { text: '这个五月，', options: { color: C.ink } },
      { text: '澄江见', options: { color: C.pinkHi } },
    ], { x: 0.75, y: 1.95, w: 11.8, h: 1.15, fontSize: 48, bold: true, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', margin: 0 });
    txt(s, '澄江音乐节 2027 招商通道已开启 · 名额有限，先到先得', 0.75, 3.25, 11.8, 0.5, { fontSize: 16, color: 'C8BDF0', align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: 2.5, y: 4.15, w: 8.3, h: 0, line: { color: C.line, width: 1 } });
    [['招商合作', 'biz@cjmf.example'], ['联系电话', '0871-6688-2027'], ['主办方', '澄江文旅集团']].forEach(([k, v], i) => {
      txt(s, k, 2.7 + i * 3.2, 4.4, 3, 0.3, { fontSize: 11, color: C.muted, align: 'center' });
      txt(s, v, 2.7 + i * 3.2, 4.75, 3, 0.4, { fontSize: 14, bold: true, align: 'center' });
    });
    txt(s, '澄江音乐节组委会 · 期待与你共赴星空', 0.75, 5.7, 11.8, 0.5, { fontSize: 18, color: C.cyanHi, align: 'center' });
    eq(s, 7.15);
    num(s, 10);
  }

  return pptx;
}
