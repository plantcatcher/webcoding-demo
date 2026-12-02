// 毕业设计开题报告 PPTX（10 页，清爽学术蓝白风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: 'FFFFFF', ink: '17233D', muted: '64748F',
  navy: '1E40AF', navyDeep: '16307F', sky: '3B82F6',
  soft: 'EFF4FB', line: 'DBE4F2', hair: 'E8EDF6',
  amber: 'F59E0B', amberLight: 'FBBF24',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '毕业设计开题报告';
  pptx.title = '面向边缘计算的轻量级视频目标检测算法研究 · 开题报告';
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
  const rect = (s, x, y, w, h, fill, opt = {}) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { type: 'none' }, ...opt });
  const card = (s, x, y, w, h, fill = 'FFFFFF') =>
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, rectRadius: 0.09,
      fill: { color: fill }, line: { color: C.line, width: 1 },
    });
  const eyebrow = (s, label, x0) => txt(s, label, x0, 0.45, 10, 0.3, { fontSize: 11, color: C.sky, charSpacing: 3, bold: true });
  // 章节页页头：eyebrow + 标题 + 短粗下划线
  const head = (s, label, title) => {
    const x0 = 1.45;
    eyebrow(s, label, x0);
    txt(s, title, x0, 0.78, 11, 0.72, { fontSize: 28, bold: true });
    rect(s, x0 + 0.02, 1.52, 0.75, 0.07, C.navy);
  };
  // 左侧章节导航竖条
  const navStrip = (s, chap, name) => {
    rect(s, 0, 0, 0.52, 7.5, C.soft);
    s.addShape(pptx.ShapeType.line, { x: 0.52, y: 0, w: 0, h: 7.5, line: { color: C.line, width: 1 } });
    txt(s, chap, 0, 0.55, 0.52, 0.5, { fontSize: 16, bold: true, color: C.navy, align: 'center' });
    txt(s, name.split('').join('\n'), 0.05, 2.6, 0.42, 3.4, { fontSize: 9, color: C.muted, align: 'center', charSpacing: 2 });
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.15, 7.08, 0.9, 0.25, { fontSize: 9, color: C.muted, align: 'right' });

  // 1 封面
  {
    const s = slide();
    rect(s, 0, 0, 0.13, 7.5, C.navy);
    rect(s, 0.13, 0, 0.13, 7.5, C.sky);
    rect(s, 0.26, 0, 0.13, 7.5, C.soft);
    s.addShape(pptx.ShapeType.roundRect, { x: 0.95, y: 0.72, w: 0.62, h: 0.62, rectRadius: 0.12, fill: { color: C.navy } });
    txt(s, '临', 0.95, 0.72, 0.62, 0.62, { fontSize: 22, bold: true, color: 'FFFFFF', align: 'center' });
    txt(s, '临澜理工大学', 1.75, 0.72, 4, 0.36, { fontSize: 17, bold: true, color: C.navy, charSpacing: 2 });
    txt(s, '信 息 工 程 学 院', 1.75, 1.06, 4, 0.28, { fontSize: 10, color: C.muted, charSpacing: 2 });
    s.addShape(pptx.ShapeType.roundRect, { x: 0.95, y: 1.9, w: 4.35, h: 0.42, rectRadius: 0.21, fill: { color: C.soft } });
    txt(s, '本科毕业设计（论文）开题报告 · 2026 届', 0.95, 1.92, 4.35, 0.38, { fontSize: 12, bold: true, color: C.navy, align: 'center', charSpacing: 1 });
    s.addText([
      { text: '面向边缘计算的', options: { color: C.ink, breakLine: true } },
      { text: '轻量级视频目标检测', options: { color: C.navy } },
      { text: '算法研究', options: { color: C.ink } },
    ], { x: 0.95, y: 2.55, w: 11.5, h: 1.85, fontSize: 40, bold: true, fontFace: 'Microsoft YaHei', valign: 'mid', margin: 0, lineSpacing: 56 });
    txt(s, 'Research on Lightweight Video Object Detection Algorithms for Edge Computing', 0.95, 4.5, 11, 0.35, { fontSize: 12, color: C.muted, italic: true });
    s.addShape(pptx.ShapeType.line, { x: 0.95, y: 5.25, w: 11.4, h: 0, line: { color: C.hair, width: 1 } });
    [['学生姓名', '沈亦舟'], ['学号', '2022410638'], ['专业班级', '计算机 2204 班'], ['指导教师', '陆明远 副教授']].forEach(([k, v], i) => {
      txt(s, k, 0.95 + i * 2.95, 5.5, 2.8, 0.28, { fontSize: 10, color: C.muted, charSpacing: 1 });
      txt(s, v, 0.95 + i * 2.95, 5.82, 2.8, 0.38, { fontSize: 15, bold: true });
    });
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide();
    rect(s, 0, 0, 0.52, 7.5, C.navy);
    txt(s, '目\n\n录', 0.05, 1.2, 0.42, 2.6, { fontSize: 15, bold: true, color: 'FFFFFF', align: 'center', charSpacing: 4 });
    txt(s, 'C\nO\nN\nT\nE\nN\nT\nS', 0.05, 4.0, 0.42, 3.0, { fontSize: 8, color: '8FA8E8', align: 'center' });
    const x0 = 1.45;
    txt(s, 'CONTENTS', x0, 0.45, 10, 0.3, { fontSize: 11, color: C.sky, charSpacing: 3, bold: true });
    txt(s, '汇报提纲', x0, 0.78, 11, 0.72, { fontSize: 28, bold: true });
    rect(s, x0 + 0.02, 1.52, 0.75, 0.07, C.navy);
    const items = [
      ['01', '选题背景与意义', '边缘计算 · 视频检测 · 应用需求'],
      ['02', '国内外研究现状', '发展脉络 · 代表工作 · 研究空白'],
      ['03', '研究目标与内容', '总体目标 · 三项研究内容'],
      ['04', '关键科学问题与难点', '精度–时延权衡 · 时序利用 · 资源受限'],
      ['05', '研究方法与技术路线', '实验流程 · 消融验证 · 对比分析'],
      ['06', '实验条件与进度安排', '数据集 · 软硬件 · 周计划'],
    ];
    items.forEach(([n, t, d], i) => {
      const y = 1.95 + i * 0.82;
      if (i % 2 === 0) s.addShape(pptx.ShapeType.roundRect, { x: 1.45, y, w: 11.4, h: 0.74, rectRadius: 0.08, fill: { color: C.soft }, line: { type: 'none' } });
      txt(s, n, 1.7, y + 0.1, 0.75, 0.52, { fontSize: 21, bold: true, color: C.sky });
      txt(s, t, 2.55, y + 0.12, 4.6, 0.5, { fontSize: 17, bold: true });
      txt(s, d, 8.2, y + 0.2, 4.4, 0.35, { fontSize: 11, color: C.muted, align: 'right' });
    });
    num(s, 2);
  }

  // 3 选题背景与意义
  {
    const s = slide(); navStrip(s, '01', '选题背景'); head(s, '01 / BACKGROUND', '选题背景与意义');
    const scenes = [
      ['A', '智慧交通', '路侧摄像头实时检测车流、行人闯红灯，云端回传带宽成本高、时延难满足毫秒级告警。'],
      ['B', '工业质检', '流水线缺陷检测需在产线终端就地完成，避免视频数据出厂，兼顾隐私与实时性。'],
      ['C', '社区安防', '高空抛物、电动车进电梯等场景要求边缘盒子离线运行，断网仍需保持检测能力。'],
    ];
    scenes.forEach(([no, t, d], i) => {
      const y = 1.9 + i * 1.32;
      card(s, 1.45, y, 5.7, 1.2);
      s.addShape(pptx.ShapeType.roundRect, { x: 1.65, y: y + 0.18, w: 0.42, h: 0.42, rectRadius: 0.08, fill: { color: C.navy } });
      txt(s, no, 1.65, y + 0.18, 0.42, 0.42, { fontSize: 15, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, t, 2.2, y + 0.12, 3.5, 0.35, { fontSize: 15, bold: true, color: C.navy });
      txt(s, d, 1.65, y + 0.62, 5.3, 0.55, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacing: 15 });
    });
    // 图 1 架构示意
    card(s, 7.45, 1.9, 5.35, 2.35, C.soft);
    const chipY = 2.35;
    s.addShape(pptx.ShapeType.roundRect, { x: 7.7, y: chipY, w: 1.25, h: 0.85, rectRadius: 0.08, fill: { color: 'FFFFFF' }, line: { color: C.navy, width: 1.25 } });
    txt(s, '摄像头 ×N', 7.7, chipY, 1.25, 0.85, { fontSize: 10.5, bold: true, color: C.navy, align: 'center' });
    txt(s, '→', 8.98, chipY + 0.15, 0.35, 0.5, { fontSize: 17, bold: true, color: C.sky, align: 'center' });
    s.addShape(pptx.ShapeType.roundRect, { x: 9.32, y: chipY, w: 1.5, h: 0.85, rectRadius: 0.08, fill: { color: C.navy } });
    txt(s, '边缘节点', 9.32, chipY + 0.08, 1.5, 0.4, { fontSize: 11, bold: true, color: 'FFFFFF', align: 'center' });
    txt(s, '本课题重点', 9.32, chipY + 0.45, 1.5, 0.3, { fontSize: 8.5, color: 'BFD3F8', align: 'center' });
    txt(s, '→', 10.85, chipY + 0.15, 0.35, 0.5, { fontSize: 17, bold: true, color: C.sky, align: 'center' });
    s.addShape(pptx.ShapeType.roundRect, { x: 11.2, y: chipY, w: 1.35, h: 0.85, rectRadius: 0.08, fill: { color: 'FFFFFF' }, line: { color: C.muted, width: 1, dashType: 'dash' } });
    txt(s, '云端', 11.2, chipY + 0.08, 1.35, 0.4, { fontSize: 11, bold: true, color: C.muted, align: 'center' });
    txt(s, '仅汇总告警', 11.2, chipY + 0.45, 1.35, 0.3, { fontSize: 8.5, color: C.muted, align: 'center' });
    txt(s, '图 1  端–边–云协同检测架构示意', 7.45, 3.75, 5.35, 0.3, { fontSize: 9.5, color: C.muted, align: 'center' });
    // 指标卡
    [['61%', '视频流量占比'], ['<100ms', '告警时延要求'], ['15W', '边缘盒功耗上限']].forEach(([v, l], i) => {
      const x = 7.45 + i * 1.82;
      card(s, x, 4.45, 1.7, 1.0);
      txt(s, v, x, 4.58, 1.7, 0.4, { fontSize: 17, bold: true, color: C.navy, align: 'center' });
      txt(s, l, x, 5.02, 1.7, 0.3, { fontSize: 8.5, color: C.muted, align: 'center' });
    });
    // 结论条
    rect(s, 1.45, 5.85, 0.06, 0.9, C.navy);
    s.addShape(pptx.ShapeType.roundRect, { x: 1.51, y: 5.85, w: 11.3, h: 0.9, rectRadius: 0.06, fill: { color: C.soft }, line: { type: 'none' } });
    txt(s, '视频理解需求下沉到边缘侧已成趋势，而主流检测模型难以在 15W 级设备上实时运行 —— 「轻量化视频目标检测」正是本课题的切入点。',
      1.8, 5.95, 10.8, 0.72, { fontSize: 12.5, color: '33415F', lineSpacing: 18 });
    num(s, 3);
  }

  // 4 国内外研究现状
  {
    const s = slide(); navStrip(s, '02', '研究现状'); head(s, '02 / RELATED WORK', '国内外研究现状');
    // 时间线
    s.addShape(pptx.ShapeType.line, { x: 1.6, y: 2.28, w: 11.0, h: 0, line: { color: C.sky, width: 1.5 } });
    const tl = [
      ['2020', '单帧检测轻量化', '以 YOLO 系列为代表，通过剪枝与量化压缩模型，但逐帧独立检测、忽略时序信息。', false],
      ['2022', '时序特征聚合', '利用相邻帧特征提升小目标与遮挡场景精度，计算量随之上升，难以部署到边缘侧。', false],
      ['2024', '动态计算与早退', '按帧难度动态分配算力初见成效，但触发策略多为启发式，缺乏理论指导。', false],
      ['2026', '本课题方向', '面向边缘功耗约束，研究稀疏关键帧 + 轻量时序融合的一体化检测框架。', true],
    ];
    tl.forEach(([yr, t, d, ours], i) => {
      const x = 1.45 + i * 2.92;
      s.addShape(pptx.ShapeType.ellipse, { x: x + 0.28, y: 2.2, w: 0.16, h: 0.16, fill: { color: ours ? C.navy : 'FFFFFF' }, line: { color: C.sky, width: 1.5 } });
      card(s, x, 2.55, 2.72, 1.95, ours ? C.navy : 'FFFFFF');
      txt(s, yr, x + 0.2, 2.72, 1.5, 0.28, { fontSize: 11, bold: true, color: ours ? '9DC0FF' : C.sky, charSpacing: 1 });
      txt(s, t, x + 0.2, 3.02, 2.4, 0.35, { fontSize: 13, bold: true, color: ours ? 'FFFFFF' : C.ink });
      txt(s, d, x + 0.2, 3.42, 2.34, 1.0, { fontSize: 9, color: ours ? 'C7D6F5' : C.muted, valign: 'top', lineSpacing: 13 });
    });
    // 表 1
    const thY = 4.85;
    rect(s, 1.45, thY, 11.35, 0.42, C.navy);
    txt(s, '代表工作', 1.65, thY + 0.05, 2.6, 0.32, { fontSize: 11.5, bold: true, color: 'FFFFFF' });
    txt(s, '方法思路', 4.35, thY + 0.05, 4.2, 0.32, { fontSize: 11.5, bold: true, color: 'FFFFFF' });
    txt(s, '边缘端不足', 8.65, thY + 0.05, 4.0, 0.32, { fontSize: 11.5, bold: true, color: 'FFFFFF' });
    const rows = [
      ['文献 [1]（国外）', '重参数化骨干网络，单帧精度高', 'INT8 量化后小目标掉点明显'],
      ['文献 [3]（国内）', '光流引导的跨帧特征对齐', '光流分支占 40% 计算量，边缘端不可行'],
      ['文献 [5]（国内）', '关键帧选择 + 特征传播', '关键帧判定依赖额外判别网络，开销大'],
    ];
    rows.forEach((row, ri) => {
      const y = thY + 0.42 + ri * 0.44;
      if (ri % 2 === 0) rect(s, 1.45, y, 11.35, 0.44, C.soft);
      txt(s, row[0], 1.65, y + 0.05, 2.6, 0.34, { fontSize: 10.5, color: '3D4B66' });
      txt(s, row[1], 4.35, y + 0.05, 4.2, 0.34, { fontSize: 10.5, color: '3D4B66' });
      txt(s, row[2], 8.65, y + 0.05, 4.0, 0.34, { fontSize: 10.5, color: '3D4B66' });
    });
    txt(s, '表 1  代表性工作及其在边缘场景下的局限（节选）', 1.45, 6.75, 11.35, 0.28, { fontSize: 9.5, color: C.muted, align: 'center' });
    num(s, 4);
  }

  // 5 研究目标与内容
  {
    const s = slide(); navStrip(s, '03', '研究内容'); head(s, '03 / OBJECTIVES', '研究目标与内容');
    // 总目标
    s.addShape(pptx.ShapeType.roundRect, { x: 3.2, y: 1.85, w: 8.2, h: 0.62, rectRadius: 0.12, fill: { color: C.navy } });
    txt(s, '总目标：在 15W 边缘设备上实现 ≥25 FPS、精度损失 ≤1.5% 的视频目标检测系统', 3.2, 1.85, 8.2, 0.62, { fontSize: 13.5, bold: true, color: 'FFFFFF', align: 'center' });
    // 连接线
    s.addShape(pptx.ShapeType.line, { x: 7.3, y: 2.47, w: 0, h: 0.28, line: { color: C.sky, width: 1 } });
    s.addShape(pptx.ShapeType.line, { x: 3.05, y: 2.75, w: 8.5, h: 0, line: { color: C.sky, width: 1 } });
    [3.05, 7.3, 11.55].forEach((x) => s.addShape(pptx.ShapeType.line, { x, y: 2.75, w: 0, h: 0.2, line: { color: C.sky, width: 1 } }));
    const branches = [
      ['内容一', '轻量骨干网络设计', ['通道剪枝敏感层分析', 'INT8 量化感知训练', '小目标检测头增强']],
      ['内容二', '稀疏关键帧机制', ['帧间差异度量指标', '无参关键帧触发策略', '非关键帧特征复用']],
      ['内容三', '轻量时序融合模块', ['低成本跨帧对齐算子', '检测置信度时域平滑', '端到端联合优化']],
    ];
    branches.forEach(([no, t, pts], i) => {
      const x = 1.45 + i * 4.0;
      card(s, x, 2.95, 3.75, 2.55);
      rect(s, x, 2.95, 3.75, 0.08, C.sky);
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.25, y: 3.2, w: 1.05, h: 0.32, rectRadius: 0.16, fill: { color: C.soft } });
      txt(s, no, x + 0.25, 3.2, 1.05, 0.32, { fontSize: 9.5, bold: true, color: C.sky, align: 'center', charSpacing: 1 });
      txt(s, t, x + 0.25, 3.62, 3.3, 0.4, { fontSize: 14.5, bold: true, color: C.navy });
      pts.forEach((p, pi) => txt(s, `— ${p}`, x + 0.25, 4.12 + pi * 0.42, 3.3, 0.36, { fontSize: 10.5, color: C.muted }));
    });
    // 验收指标
    [['验收指标 ①', 'mAP ≥ 52.0', 'VisDrone 验证集'], ['验收指标 ②', '≥ 25 FPS', 'Jetson Orin Nano'], ['验收指标 ③', '模型 ≤ 6 MB', 'INT8 量化后']].forEach(([k, v, l], i) => {
      const x = 1.45 + i * 4.0;
      s.addShape(pptx.ShapeType.roundRect, { x, y: 5.85, w: 3.75, h: 0.85, rectRadius: 0.09, fill: { color: 'F7FAFE' }, line: { color: C.sky, width: 1, dashType: 'dash' } });
      txt(s, k, x + 0.22, 5.98, 1.2, 0.3, { fontSize: 8.5, color: C.muted });
      txt(s, v, x + 0.22, 6.24, 2.0, 0.4, { fontSize: 16, bold: true, color: C.navy });
      txt(s, l, x + 2.0, 6.28, 1.6, 0.32, { fontSize: 9, color: C.muted, align: 'right' });
    });
    num(s, 5);
  }

  // 6 关键科学问题与技术难点
  {
    const s = slide(); navStrip(s, '04', '关键问题'); head(s, '04 / KEY CHALLENGES', '关键科学问题与技术难点');
    const qs = [
      ['问题 1', '精度与时延的量化权衡', '压缩到什么程度精度开始「塌方」？需要建立剪枝率–量化位宽–检测精度的定量关系，而非盲目堆叠压缩手段。', '分组灵敏度分析 + 逐层消融，绘制精度–时延帕累托前沿，选取拐点配置。'],
      ['问题 2', '时序信息的低成本利用', '跨帧对齐普遍依赖光流或注意力，二者在边缘端代价过高。如何用近乎零开销的方式借用相邻帧信息？', '基于检测框运动场先验的对齐算子，辅以可学习的小核卷积残差修正。'],
      ['问题 3', '资源受限下的稳定运行', '边缘设备算力波动、多路视频并发接入，模型需要自适应调节计算量而不崩溃、不丢帧。', '运行时负载监视 + 关键帧密度反馈调节，保障最坏情况下的实时性。'],
    ];
    qs.forEach(([no, t, d, ap], i) => {
      const x = 1.45 + i * 4.0;
      card(s, x, 1.95, 3.75, 4.4);
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.25, y: 2.2, w: 0.95, h: 0.34, rectRadius: 0.07, fill: { color: C.navy } });
      txt(s, no, x + 0.25, 2.2, 0.95, 0.34, { fontSize: 10, bold: true, color: 'FFFFFF', align: 'center' });
      txt(s, t, x + 1.32, 2.18, 2.3, 0.62, { fontSize: 13, bold: true, lineSpacing: 16 });
      s.addShape(pptx.ShapeType.line, { x: x + 0.25, y: 2.95, w: 3.25, h: 0, line: { color: C.hair, width: 1 } });
      txt(s, d, x + 0.25, 3.1, 3.25, 1.7, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacing: 16 });
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.25, y: 4.85, w: 3.25, h: 1.3, rectRadius: 0.08, fill: { color: C.soft }, line: { type: 'none' } });
      txt(s, `拟采用：${ap}`, x + 0.42, 4.97, 2.95, 1.1, { fontSize: 10, color: '3D4B66', valign: 'top', lineSpacing: 15 });
    });
    txt(s, '三个问题层层递进：问题 1 定边界，问题 2 出方法，问题 3 保落地 —— 共同支撑总目标的达成。', 1.45, 6.6, 11.35, 0.35, { fontSize: 12, color: C.muted, align: 'center' });
    num(s, 6);
  }

  // 7 研究方法与技术路线
  {
    const s = slide(); navStrip(s, '05', '技术路线'); head(s, '05 / METHODOLOGY', '研究方法与技术路线');
    const row1 = [
      ['STEP 1', '文献调研与基线复现', '复现 2 个主流轻量检测器，在边缘设备上测得真实时延与精度基线'],
      ['STEP 2', '骨干轻量化', '剪枝 + 量化感知训练，建立精度–时延帕累托前沿并选定拐点配置'],
      ['STEP 3', '关键帧与时序融合', '设计无参关键帧触发策略，接入轻量跨帧对齐模块并联合训练'],
    ];
    const row2 = [
      ['STEP 4', '消融与对比实验', '逐模块消融验证有效性，与 4 个代表工作在统一平台横向对比'],
      ['STEP 5', '边缘部署调优', 'TensorRT 部署至 Jetson，压力测试并发与算力波动下的稳定性'],
      ['STEP 6', '论文撰写与总结', '整理实验数据，完成学位论文撰写并准备答辩材料'],
    ];
    const drawRow = (row, y) => {
      row.forEach(([step, t, d], i) => {
        const x = 1.45 + i * 4.0;
        card(s, x, y, 3.75, 1.9);
        txt(s, step, x + 0.25, y + 0.18, 2, 0.28, { fontSize: 10, bold: true, color: C.sky, charSpacing: 1 });
        txt(s, t, x + 0.25, y + 0.5, 3.3, 0.38, { fontSize: 14, bold: true, color: C.navy });
        txt(s, d, x + 0.25, y + 0.95, 3.25, 0.85, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacing: 14 });
        if (i < 2) txt(s, '→', x + 3.72, y + 0.65, 0.3, 0.5, { fontSize: 19, bold: true, color: C.sky, align: 'center' });
      });
    };
    drawRow(row1, 2.0);
    txt(s, '↓', 7.05, 3.95, 0.5, 0.42, { fontSize: 18, bold: true, color: C.sky, align: 'center' });
    drawRow(row2, 4.4);
    s.addShape(pptx.ShapeType.line, { x: 1.45, y: 6.6, w: 11.35, h: 0, line: { color: C.hair, width: 1 } });
    txt(s, '图 2  研究技术路线：先降本体开销、再借时序增益、最后验证落地，每步均可独立考核', 1.45, 6.68, 11.35, 0.3, { fontSize: 9.5, color: C.muted, align: 'center' });
    num(s, 7);
  }

  // 8 实验条件与数据
  {
    const s = slide(); navStrip(s, '06', '实验条件'); head(s, '06 / EXPERIMENTAL SETUP', '实验条件与数据');
    const ds = [
      ['VisDrone2019', '无人机视角视频/图像 · 10 类目标 · 小目标密集，作为主评测基准'],
      ['UA-DETRAC', '道路交通监控视频 · 车辆检测 · 用于验证时序融合模块增益'],
      ['自采数据集', '校内道路摄像头采集 3 小时视频 · 人工标注 1.2 万帧 · 检验真实场景泛化'],
    ];
    ds.forEach(([t, d], i) => {
      const x = 1.45 + i * 4.0;
      card(s, x, 1.9, 3.75, 1.45);
      rect(s, x, 1.9, 0.08, 1.45, C.sky);
      txt(s, t, x + 0.28, 2.08, 3.3, 0.4, { fontSize: 15, bold: true, color: C.navy });
      txt(s, d, x + 0.28, 2.55, 3.25, 0.75, { fontSize: 9.5, color: C.muted, valign: 'top', lineSpacing: 14 });
    });
    // 表 2
    const thY = 3.75;
    rect(s, 1.45, thY, 11.35, 0.44, C.navy);
    txt(s, '类别', 1.65, thY + 0.06, 2.2, 0.32, { fontSize: 11.5, bold: true, color: 'FFFFFF' });
    txt(s, '配置详情', 4.05, thY + 0.06, 4.8, 0.32, { fontSize: 11.5, bold: true, color: 'FFFFFF' });
    txt(s, '用途说明', 9.0, thY + 0.06, 3.6, 0.32, { fontSize: 11.5, bold: true, color: 'FFFFFF' });
    const rows = [
      ['训练服务器', '实验室共享 · RTX 4090 × 2 · 128GB 内存', '模型训练与消融实验'],
      ['边缘设备', 'Jetson Orin Nano 8GB（15W 模式）', '部署评测的目标平台'],
      ['软件框架', 'PyTorch 2.x · TensorRT 8 · ONNX', '训练、导出与推理加速'],
      ['代码管理', 'Git 私有仓库 + 实验日志表', '版本控制与结果可复现'],
    ];
    rows.forEach((row, ri) => {
      const y = thY + 0.44 + ri * 0.52;
      if (ri % 2 === 0) rect(s, 1.45, y, 11.35, 0.52, C.soft);
      txt(s, row[0], 1.65, y + 0.08, 2.2, 0.36, { fontSize: 11, bold: true, color: C.navy });
      txt(s, row[1], 4.05, y + 0.08, 4.8, 0.36, { fontSize: 10.5, color: '3D4B66' });
      txt(s, row[2], 9.0, y + 0.08, 3.6, 0.36, { fontSize: 10.5, color: '3D4B66' });
    });
    txt(s, '表 2  实验软硬件条件一览', 1.45, 6.5, 11.35, 0.28, { fontSize: 9.5, color: C.muted, align: 'center' });
    num(s, 8);
  }

  // 9 进度安排
  {
    const s = slide(); navStrip(s, '07', '进度安排'); head(s, '07 / SCHEDULE', '进度安排（共 16 周）');
    const x0 = 1.45, taskW = 3.0, gx = x0 + taskW + 0.15, gw = 8.1, cw = gw / 16;
    card(s, x0, 1.9, 11.35, 4.55);
    // 表头周刻度
    txt(s, '阶段任务', x0 + 0.25, 2.1, taskW, 0.32, { fontSize: 11, bold: true, color: C.navy });
    for (let wk = 1; wk <= 16; wk++) {
      txt(s, String(wk), gx + (wk - 1) * cw, 2.1, cw, 0.3, { fontSize: 8, color: C.muted, align: 'center' });
    }
    const tasks = [
      ['文献调研与基线复现', 0, 4, false],
      ['骨干剪枝与量化实验', 3, 4, false],
      ['关键帧机制与时序融合', 6, 4, false],
      ['消融实验与边缘部署调优', 9, 3, true],
      ['论文撰写与修改', 11, 4, false],
      ['答辩准备', 14, 2, true],
    ];
    tasks.forEach(([t, st, len, hi], i) => {
      const y = 2.6 + i * 0.52;
      txt(s, t, x0 + 0.25, y, taskW, 0.4, { fontSize: 10.5, color: '3D4B66' });
      // 轨道浅底
      rect(s, gx, y + 0.1, gw, 0.26, 'F3F6FB');
      s.addShape(pptx.ShapeType.roundRect, {
        x: gx + st * cw + 0.02, y: y + 0.1, w: len * cw - 0.04, h: 0.26, rectRadius: 0.08,
        fill: { color: hi ? C.amber : C.navy }, line: { type: 'none' },
      });
    });
    // 里程碑
    const msY = 5.85;
    [[4, '▲ 第 4 周 · 中期检查 · 基线达标'], [12, '▲ 第 12 周 · 实验收尾 · 论文初稿']].forEach(([wk, label]) => {
      txt(s, label, gx + (wk - 0.5) * cw - 1.6, msY, 3.2, 0.3, { fontSize: 9.5, bold: true, color: C.navy, align: 'center' });
    });
    txt(s, '关键节点已对齐学院中期检查与答辩时间表，预留 2 周机动缓冲应对实验返工。', 1.45, 6.7, 11.35, 0.35, { fontSize: 12, color: C.muted, align: 'center' });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    rect(s, 0, 0, 0.13, 7.5, C.navy);
    rect(s, 0.13, 0, 0.13, 7.5, C.sky);
    rect(s, 0.26, 0, 0.13, 7.5, C.soft);
    txt(s, 'THANKS FOR LISTENING', 0.75, 1.15, 11.8, 0.35, { fontSize: 12, color: C.sky, charSpacing: 5, align: 'center', bold: true });
    s.addText([
      { text: '恳请各位老师', options: { color: C.ink } },
      { text: '批评指正', options: { color: C.navy } },
    ], { x: 0.75, y: 1.75, w: 11.8, h: 1.0, fontSize: 40, bold: true, fontFace: 'Microsoft YaHei', align: 'center', valign: 'mid', margin: 0, charSpacing: 3 });
    txt(s, '开题汇报人：沈亦舟  ·  指导教师：陆明远 副教授  ·  2026 年 3 月', 0.75, 2.95, 11.8, 0.4, { fontSize: 13, color: C.muted, align: 'center' });
    // 参考文献框
    s.addShape(pptx.ShapeType.roundRect, { x: 2.3, y: 3.7, w: 8.7, h: 2.9, rectRadius: 0.12, fill: { color: C.soft }, line: { color: C.line, width: 1 } });
    txt(s, '主要参考文献', 2.65, 3.92, 4, 0.32, { fontSize: 11, bold: true, color: C.navy, charSpacing: 2 });
    const refs = [
      '[1] Wang C, et al. RepLightNet: A reparameterized lightweight network for real-time detection. IEEE TIP, 2024.',
      '[2] 李瀚, 赵启明. 面向无人机视频的目标检测时序特征对齐方法. 计算机学报, 2024, 47(3): 512-528.',
      '[3] Zhang Y, et al. Keyframe propagation with motion prior for efficient video detection. CVPR, 2025.',
      '[4] 陈思远, 王拓. 边缘计算场景下深度模型压缩综述. 软件学报, 2025, 36(1): 1-24.',
    ];
    refs.forEach((r, i) => txt(s, r, 2.65, 4.32 + i * 0.52, 8.1, 0.45, { fontSize: 9.5, color: '46557A', lineSpacing: 14 }));
    num(s, 10);
  }

  return pptx;
}
