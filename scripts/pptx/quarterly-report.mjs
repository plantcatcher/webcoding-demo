// 澄光数据 · 2026 Q3 季度经营汇报 PPTX（10 页，明亮商务蓝白风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: 'F6F8FC', card: 'FFFFFF', ink: '17233D', muted: '5A6A85', faint: '8B99B5',
  blue: '2563EB', blueLight: '60A5FA', orange: 'F97316', amber: 'D97706',
  green: '16A34A', red: 'DC2626', line: 'E2E9F4', track: 'EEF2FA',
  tintBlue: 'EAF0FD', tintOrange: 'FEF1E7', tintGreen: 'E9F7EE', tintRed: 'FBEAEA', tintAmber: 'FBF3E4',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9 → 13.333 × 7.5 in
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '季度工作汇报';
  pptx.title = '澄光数据 · 2026 Q3 季度经营汇报';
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
      x, y, w, h, rectRadius: 0.1,
      fill: { color: fill }, line: { color: C.line, width: 1 },
      shadow: { type: 'outer', color: '17233D', opacity: 0.12, blur: 8, angle: 90, distance: 3 },
    });
  // 卡片左侧色条
  const sideBar = (s, x, y, h, color = C.blue) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w: 0.07, h, fill: { color }, line: { type: 'none' } });
  // 页头：左侧蓝竖条 + eyebrow + 标题
  const head = (s, label, title) => {
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 0.52, w: 0.09, h: 1.12, fill: { color: C.blue }, line: { type: 'none' } });
    txt(s, label, 1.0, 0.45, 11, 0.3, { fontSize: 11, color: C.blue, charSpacing: 3, bold: true });
    txt(s, title, 1.0, 0.82, 11.6, 0.8, { fontSize: 29, bold: true });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.1, 7.05, 0.9, 0.25, { fontSize: 9, color: C.faint, align: 'right' });
  // 进度条（轨道 + 填充）
  const track = (s, x, y, w, pct, fill = C.blue, h = 0.14) => {
    s.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius: h / 2, fill: { color: C.track }, line: { type: 'none' } });
    s.addShape(pptx.ShapeType.roundRect, { x, y, w: Math.max(w * pct / 100, h), h, rectRadius: h / 2, fill: { color: fill }, line: { type: 'none' } });
  };

  // 1 封面
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: 'EFF4FC' } });
    // 细圆环装饰
    s.addShape(pptx.ShapeType.ellipse, { x: 10.4, y: -1.6, w: 4.5, h: 4.5, fill: { type: 'none' }, line: { color: 'C9D8F5', width: 1.5 } });
    s.addShape(pptx.ShapeType.ellipse, { x: -1.3, y: 5.6, w: 2.8, h: 2.8, fill: { type: 'none' }, line: { color: 'FBD9BC', width: 1.5 } });
    // logo
    s.addShape(pptx.ShapeType.roundRect, { x: 0.75, y: 0.6, w: 0.46, h: 0.46, rectRadius: 0.09, fill: { color: C.blue }, line: { type: 'none' } });
    txt(s, '澄', 0.75, 0.6, 0.46, 0.46, { fontSize: 14, bold: true, color: 'FFFFFF', align: 'center' });
    txt(s, '澄光数据  CHENGGUANG DATA', 1.33, 0.62, 6, 0.42, { fontSize: 13, bold: true });
    txt(s, '2026 第三季度 · 经营工作汇报', 0.75, 1.85, 8, 0.4, { fontSize: 13, color: C.blue, charSpacing: 4, bold: true });
    s.addText([
      { text: '稳健增长，', options: { color: C.ink, breakLine: true } },
      { text: '向确定性要结果', options: { color: C.blue } },
    ], { x: 0.75, y: 2.35, w: 11.5, h: 2, fontSize: 44, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0 });
    txt(s, '汇报人：经营管理中心 · 汇报周期：2026.07 – 2026.09', 0.75, 4.4, 10, 0.4, { fontSize: 16, color: C.muted });
    s.addShape(pptx.ShapeType.line, { x: 0.75, y: 5.15, w: 11.8, h: 0, line: { color: C.line, width: 1 } });
    [['汇报日期', '2026.10.12'], ['密级', '内部公开'], ['版本', 'V2.1']].forEach(([k, v], i) => {
      txt(s, k, 0.75 + i * 3.5, 5.4, 3, 0.3, { fontSize: 11, color: C.faint });
      txt(s, v, 0.75 + i * 3.5, 5.75, 3, 0.45, { fontSize: 19, bold: true });
    });
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide(); head(s, 'CONTENTS', '本次汇报框架');
    const items = [
      ['01', '季度经营回顾', '核心指标、收入结构与重点项目'],
      ['02', '组织与团队', '人力结构变化与人才梯队建设'],
      ['03', '问题与复盘', '本季度暴露的三大挑战与归因'],
      ['04', '下季度规划', 'Q4 目标、资源需求与预算安排'],
    ];
    items.forEach(([n, t, d], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 2.0 + Math.floor(i / 2) * 2.25;
      card(s, x, y, 5.75, 1.95);
      sideBar(s, x, y + 0.25, 1.45);
      txt(s, n, x + 0.35, y + 0.5, 1.2, 0.8, { fontSize: 32, bold: true, color: C.blue });
      txt(s, t, x + 1.6, y + 0.5, 3.9, 0.5, { fontSize: 20, bold: true });
      txt(s, d, x + 1.6, y + 1.1, 3.9, 0.4, { fontSize: 12.5, color: C.muted });
    });
    num(s, 2);
  }

  // 3 季度核心指标
  {
    const s = slide(); head(s, '01 / KEY METRICS', 'Q3 核心指标：四张成绩单');
    const kpis = [
      ['营业收入', '¥2,860 万', '▲ 环比 +12.4%', 'up', '完成季度目标 104%，连续五个季度环比正增长。', C.blue],
      ['毛利率', '61.8%', '▲ 环比 +2.1pt', 'up', '标准化交付占比提升，定制项目成本控制见效。', C.blueLight],
      ['付费客户数', '217 家', '▲ 环比净增 28 家', 'up', '新签 41 家，流失 13 家，续费率保持 91%。', C.orange],
      ['NPS 净推荐值', '54 分', '▼ 环比 -3 分', 'down', '实施交付延期投诉增加，已在挑战部分专项复盘。', '94A3B8'],
    ];
    kpis.forEach(([tag, v, trend, dir, desc, bar], i) => {
      const x = 0.75 + i * 3.05;
      card(s, x, 1.95, 2.8, 3.55);
      sideBar(s, x, 2.2, 3.05, bar);
      txt(s, tag, x + 0.28, 2.2, 2.3, 0.35, { fontSize: 12, color: C.muted, bold: true });
      txt(s, v, x + 0.28, 2.6, 2.4, 0.75, { fontSize: 26, bold: true });
      const isUp = dir === 'up';
      s.addShape(pptx.ShapeType.roundRect, {
        x: x + 0.28, y: 3.45, w: 1.95, h: 0.34, rectRadius: 0.17,
        fill: { color: isUp ? C.tintGreen : C.tintRed }, line: { type: 'none' },
      });
      txt(s, trend, x + 0.28, 3.45, 1.95, 0.34, { fontSize: 9.5, bold: true, color: isUp ? C.green : C.red, align: 'center' });
      txt(s, desc, x + 0.28, 4.0, 2.3, 1.3, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    card(s, 0.75, 5.85, 11.8, 0.75, C.tintOrange);
    sideBar(s, 0.75, 5.85, 0.75, C.orange);
    txt(s, '→ 总体判断：增长质量优于增长数量，收入结构更健康，但交付口碑需要立即止血。', 1.05, 5.98, 11.3, 0.5, { fontSize: 14.5 });
    num(s, 3);
  }

  // 4 收入结构分析
  {
    const s = slide(); head(s, '01 / REVENUE', '收入结构：订阅占比首次过半');
    // 左：柱状图
    card(s, 0.75, 1.95, 6.6, 4.6);
    txt(s, '季度收入（万元）', 1.05, 2.15, 3, 0.3, { fontSize: 10, color: C.faint });
    const data = [
      ['25 Q4', 42], ['26 Q1', 51], ['Q2', 63], ['Q3', 100],
    ];
    const baseY = 5.9, maxH = 3.3;
    data.forEach(([label, v], i) => {
      const x = 1.5 + i * 1.4, h = maxH * v / 100;
      s.addShape(pptx.ShapeType.rect, { x, y: baseY - h, w: 0.75, h, fill: { color: i === 3 ? C.orange : C.blue } });
      txt(s, label, x - 0.3, 6.0, 1.35, 0.3, { fontSize: 9.5, color: C.faint, align: 'center' });
    });
    // 右：占比条
    card(s, 7.6, 1.95, 4.95, 4.6);
    txt(s, '收入构成 · 环比变化', 7.9, 2.2, 4.3, 0.4, { fontSize: 15, bold: true });
    [
      ['订阅收入', 52, '+6pt', C.green],
      ['实施交付', 31, '-5pt', C.orange],
      ['增值服务', 17, '-1pt', C.faint],
    ].forEach(([name, pct, delta, dc], i) => {
      const y = 2.95 + i * 0.85;
      txt(s, name, 7.9, y, 1.5, 0.35, { fontSize: 12, color: C.muted });
      track(s, 9.35, y + 0.1, 1.85, pct);
      txt(s, `${pct}%`, 11.25, y, 0.62, 0.35, { fontSize: 12, bold: true, align: 'right' });
      txt(s, delta, 11.85, y, 0.62, 0.35, { fontSize: 10, bold: true, color: dc, align: 'right' });
    });
    s.addShape(pptx.ShapeType.line, { x: 7.9, y: 5.6, w: 4.35, h: 0, line: { color: C.line, width: 1, dashType: 'dash' } });
    txt(s, '订阅收入占比从 46% 提升至 52%，收入可预期性显著增强。', 7.9, 5.75, 4.35, 0.7, { fontSize: 11, color: C.muted, valign: 'top' });
    num(s, 4);
  }

  // 5 重点项目进展
  {
    const s = slide(); head(s, '01 / PROJECTS', '三大重点项目进展');
    const projs = [
      ['星河客户数据中台二期', '按计划', 'ok', '项目owner：交付一部 · 王沛然｜客户：星洲银行', 78, C.blue, '里程碑 8/10 达成，UAT 测试提前一周启动，预计 11 月中旬上线。'],
      ['智能报表引擎 3.0 研发', '有延期风险', 'risk', '项目owner：产品研发部 · 梁初阳｜内部战略项目', 55, C.orange, '引擎内核重构进度落后两周，已增派 2 名后端，争取 Q4 封版。'],
      ['华东大区渠道体系建设', '超预期', 'ok', '项目owner：销售中心 · 赵令仪｜渠道拓展专项', 92, C.blue, '签约渠道伙伴 14 家（目标 10 家），渠道贡献新签占比已达 19%。'],
    ];
    projs.forEach(([name, badge, type, meta, pct, pc, desc], i) => {
      const y = 1.95 + i * 1.62;
      card(s, 0.75, y, 11.8, 1.45);
      sideBar(s, 0.75, y + 0.18, 1.09, pc);
      txt(s, name, 1.05, y + 0.15, 6, 0.4, { fontSize: 16, bold: true });
      const isRisk = type === 'risk';
      s.addShape(pptx.ShapeType.roundRect, {
        x: 10.9, y: y + 0.18, w: 1.35, h: 0.34, rectRadius: 0.17,
        fill: { color: isRisk ? C.tintAmber : C.tintGreen }, line: { type: 'none' },
      });
      txt(s, badge, 10.9, y + 0.18, 1.35, 0.34, { fontSize: 9.5, bold: true, color: isRisk ? C.amber : C.green, align: 'center' });
      txt(s, meta, 1.05, y + 0.56, 9.5, 0.3, { fontSize: 10, color: C.faint });
      track(s, 1.05, y + 0.97, 6.6, pct, pc, 0.12);
      txt(s, `${pct}%`, 7.75, y + 0.88, 0.65, 0.35, { fontSize: 13, bold: true, align: 'left' });
      txt(s, desc, 8.5, y + 0.56, 3.75, 0.82, { fontSize: 9.5, color: C.muted, valign: 'top' });
    });
    num(s, 5);
  }

  // 6 团队与人力
  {
    const s = slide(); head(s, '02 / TEAM', '组织与人力：为下一阶段储备弹药');
    const stats = [
      ['186 人', '在职员工总数', '季度净增 17 人，其中研发序列净增 9 人，占增量的 53%。'],
      ['7.2%', '季度主动离职率', '低于行业均值 11%，核心岗位零流失，绩效面谈覆盖率 100%。'],
      ['23 人', '关键岗位空缺', '集中在高级算法与销售总监，平均空缺周期已达 58 天。'],
    ];
    stats.forEach(([v, t, d], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 2.0);
      txt(s, v, x + 0.3, 2.1, 3.2, 0.65, { fontSize: 30, bold: true, color: C.blue });
      txt(s, t, x + 0.3, 2.8, 3.2, 0.35, { fontSize: 13.5, bold: true });
      txt(s, d, x + 0.3, 3.2, 3.2, 0.65, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    card(s, 0.75, 4.15, 5.75, 2.4);
    txt(s, '本季度已完成', 1.05, 4.35, 5, 0.4, { fontSize: 15, bold: true, color: C.blue });
    ['交付体系职级认证落地，32 人完成晋级评审', '新员工 90 天融入计划上线，试用期通过率提升至 94%', '管理层季度 OKR 复盘机制全量执行'].forEach((t, i) =>
      txt(s, `• ${t}`, 1.05, 4.85 + i * 0.5, 5.2, 0.4, { fontSize: 12, color: C.muted }));
    card(s, 6.8, 4.15, 5.75, 2.4);
    txt(s, '下季度人力重点', 7.1, 4.35, 5, 0.4, { fontSize: 15, bold: true, color: C.orange });
    ['补齐 23 个关键空缺，算法岗启用猎头双线', '启动「澄光之星」高潜人才盘点与培养计划', '销售序列提成新规试点，强化续费激励'].forEach((t, i) =>
      txt(s, `• ${t}`, 7.1, 4.85 + i * 0.5, 5.2, 0.4, { fontSize: 12, color: C.muted }));
    num(s, 6);
  }

  // 7 问题与挑战
  {
    const s = slide(); head(s, '03 / CHALLENGES', '三个必须正视的问题');
    const risks = [
      ['高风险', 'high', '实施交付延期率上升', '31%', 'Q3 延期项目占比 31%（Q2 为 18%），大型定制项目平均延期 2.6 周，直接拉低 NPS 与回款节奏。', '10 月起推行变更冻结窗口，组建 5 人交付机动队。'],
      ['中风险', 'mid', '大客户收入集中度偏高', '42%', '前五大客户贡献收入占比 42%，星洲银行单一客户占 17%，续约波动将明显承压。', 'Q4 深耕腰部客户，目标前五集中度降至 36%。'],
      ['中风险', 'mid', '竞品低价抢占中小市场', '-9%', '两家竞品以六折报价切入中小客户段，本季度丢单 9 单，丢单率环比上升 9 个百分点。', '推出轻量版套餐，不打价格战、打交付速度。'],
    ];
    risks.forEach(([level, type, title, big, desc, action], i) => {
      const x = 0.75 + i * 4.05;
      const isHigh = type === 'high';
      const accent = isHigh ? C.red : C.orange;
      card(s, x, 1.95, 3.8, 4.55);
      s.addShape(pptx.ShapeType.rect, { x, y: 1.95, w: 3.8, h: 0.09, fill: { color: accent }, line: { type: 'none' } });
      s.addShape(pptx.ShapeType.roundRect, {
        x: x + 0.3, y: 2.25, w: 0.95, h: 0.34, rectRadius: 0.08,
        fill: { color: isHigh ? C.tintRed : C.tintAmber }, line: { type: 'none' },
      });
      txt(s, level, x + 0.3, 2.25, 0.95, 0.34, { fontSize: 9.5, bold: true, color: isHigh ? C.red : C.amber, align: 'center' });
      txt(s, title, x + 0.3, 2.75, 3.2, 0.45, { fontSize: 15, bold: true });
      txt(s, big, x + 0.3, 3.25, 3.2, 0.7, { fontSize: 32, bold: true, color: accent });
      txt(s, desc, x + 0.3, 4.05, 3.2, 1.35, { fontSize: 10.5, color: C.muted, valign: 'top' });
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.3, y: 5.5, w: 3.2, h: 0.8, rectRadius: 0.08, fill: { color: 'F8FAFD' }, line: { type: 'none' } });
      txt(s, `对策：${action}`, x + 0.45, 5.55, 2.95, 0.7, { fontSize: 9.5, color: C.muted, valign: 'mid' });
    });
    num(s, 7);
  }

  // 8 下季度目标 OKR
  {
    const s = slide(); head(s, '04 / OBJECTIVES', '2026 Q4 目标：OKR 对齐');
    const okrs = [
      ['O1', '守住收入基本盘，兑现全年承诺', C.blue, C.tintBlue, [
        'Q4 收入 ≥ ¥3,200 万，全年突破 ¥1.1 亿',
        '续费率回升至 93%，流失客户回访覆盖 100%',
        '渠道贡献新签占比提升至 25%',
      ]],
      ['O2', '交付质量翻身仗，重建客户信任', C.orange, C.tintOrange, [
        '项目延期率从 31% 降至 15% 以内',
        'NPS 回升至 58 分以上',
        '标准交付周期缩短 20%，上线后 30 天故障单减半',
      ]],
      ['O3', '产品竞争力升级，为 2027 蓄能', C.blue, C.tintBlue, [
        '智能报表引擎 3.0 于 12 月封版并灰度发布',
        '轻量版套餐上线，首月签约 ≥ 30 家',
        '完成 3 个行业解决方案模板沉淀',
      ]],
    ];
    okrs.forEach(([o, obj, accent, tint, krs], i) => {
      const y = 1.95 + i * 1.62;
      card(s, 0.75, y, 11.8, 1.45);
      s.addShape(pptx.ShapeType.roundRect, { x: 1.05, y: y + 0.42, w: 0.6, h: 0.6, rectRadius: 0.12, fill: { color: accent }, line: { type: 'none' } });
      txt(s, o, 1.05, y + 0.42, 0.6, 0.6, { fontSize: 16, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, obj, 1.85, y + 0.15, 2.6, 1.15, { fontSize: 13.5, bold: true, valign: 'mid' });
      krs.forEach((kr, ki) => {
        const x = 4.7, ky = y + 0.15 + ki * 0.42;
        s.addShape(pptx.ShapeType.roundRect, { x, y: ky + 0.02, w: 0.52, h: 0.28, rectRadius: 0.06, fill: { color: tint }, line: { type: 'none' } });
        txt(s, `KR${ki + 1}`, x, ky + 0.02, 0.52, 0.28, { fontSize: 8.5, bold: true, color: accent, align: 'center' });
        txt(s, kr, x + 0.65, ky, 7.1, 0.34, { fontSize: 11, color: C.muted });
      });
    });
    num(s, 8);
  }

  // 9 资源需求与预算
  {
    const s = slide(); head(s, '04 / BUDGET', 'Q4 资源需求与预算申请');
    card(s, 0.75, 1.95, 5.75, 3.7);
    txt(s, '预算申请总额 ¥486 万', 1.05, 2.2, 5, 0.45, { fontSize: 17, bold: true });
    [['研发投入', '¥200 万', 82], ['市场与渠道', '¥126 万', 52], ['人才招聘', '¥92 万', 38], ['客户成功', '¥68 万', 28]].forEach(([label, amount, pct], i) => {
      const y = 2.95 + i * 0.65;
      txt(s, label, 1.05, y, 1.6, 0.35, { fontSize: 12, color: C.muted });
      track(s, 2.7, y + 0.1, 2.35, pct, C.blue, 0.14);
      txt(s, amount, 5.15, y, 1.1, 0.35, { fontSize: 12, bold: true, align: 'right' });
    });
    card(s, 6.8, 1.95, 5.75, 3.7);
    txt(s, '关键资源申请', 7.1, 2.2, 5, 0.45, { fontSize: 17, bold: true });
    [
      '编制：研发 +8、交付 +5、销售 +6，共 19 个 Headcount',
      '算力：GPU 推理资源扩容 40%，支撑引擎 3.0 灰度',
      '政策：销售提成新规试点授权、轻量版定价特批',
      '协同：请财务前置参与大客户续约谈判（11 月起）',
    ].forEach((t, i) => txt(s, `• ${t}`, 7.1, 2.85 + i * 0.65, 5.2, 0.55, { fontSize: 11.5, color: C.muted, valign: 'top' }));
    card(s, 0.75, 5.95, 11.8, 0.75, C.tintOrange);
    sideBar(s, 0.75, 5.95, 0.75, C.orange);
    txt(s, '→ 投入产出预估：本轮投入预计带动 Q4 增量收入 ¥700 万+，投入回收周期约 5 个月。', 1.05, 6.08, 11.3, 0.5, { fontSize: 14.5 });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: 'EFF4FC' } });
    s.addShape(pptx.ShapeType.ellipse, { x: 10.6, y: -1.5, w: 4.2, h: 4.2, fill: { type: 'none' }, line: { color: 'C9D8F5', width: 1.5 } });
    s.addShape(pptx.ShapeType.ellipse, { x: -1.2, y: 5.7, w: 2.6, h: 2.6, fill: { type: 'none' }, line: { color: 'FBD9BC', width: 1.5 } });
    txt(s, 'THANKS FOR LISTENING', 0.75, 1.5, 11.8, 0.4, { fontSize: 12, color: C.blue, charSpacing: 5, align: 'center', bold: true });
    s.addText([
      { text: '以数据澄明方向，', options: { color: C.ink } },
      { text: '以行动兑现承诺', options: { color: C.blue } },
    ], { x: 0.75, y: 2.2, w: 11.8, h: 1.1, fontSize: 40, bold: true, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', margin: 0 });
    txt(s, '澄光数据 · 2026 Q3 季度经营汇报 · 以上请审议', 0.75, 3.45, 11.8, 0.5, { fontSize: 16, color: C.muted, align: 'center' });
    s.addShape(pptx.ShapeType.line, { x: 2.5, y: 4.35, w: 8.3, h: 0, line: { color: C.line, width: 1 } });
    [['汇报对接', 'ir@chengguang.example'], ['经营管理部', 'ops@chengguang.example'], ['公司官网', 'chengguang.example']].forEach(([k, v], i) => {
      txt(s, k, 2.7 + i * 3.2, 4.6, 3, 0.3, { fontSize: 11, color: C.faint, align: 'center' });
      txt(s, v, 2.7 + i * 3.2, 4.95, 3, 0.4, { fontSize: 13.5, bold: true, align: 'center' });
    });
    txt(s, '感谢聆听 · 欢迎质询与讨论', 0.75, 6.25, 11.8, 0.5, { fontSize: 19, color: C.blue, align: 'center', bold: true });
    num(s, 10);
  }

  return pptx;
}
