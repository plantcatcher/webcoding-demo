// 毕业论文答辩 · 学术书卷风 PPTX（10 页）
import PptxGenJS from 'pptxgenjs';

const C = {
  paper: 'FAF9F6', ink: '2B2B28', muted: '7D7A70',
  green: '1F5C4D', greenDeep: '164437', greenSoft: 'EAF1EE',
  gold: 'B08D57', line: 'C9D4CF', hair: 'D8D5CC', white: 'FFFFFF',
};
const SERIF = 'Noto Serif SC';
const SANS = 'Microsoft YaHei';

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '毕业论文答辩';
  pptx.title = '基于图神经网络的城市交通流量预测研究 · 毕业答辩';
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: SERIF, bodyFontFace: SANS, lang: 'zh-CN' };

  const slide = () => {
    const s = pptx.addSlide();
    s.background = { color: C.paper };
    return s;
  };
  const txt = (s, text, x, y, w, h, opt = {}) =>
    s.addText(text, {
      x, y, w, h, color: C.ink, fontSize: 16, fontFace: SANS,
      valign: 'mid', margin: 0, breakLine: false, ...opt,
    });
  const card = (s, x, y, w, h, fill = C.white) =>
    s.addShape(pptx.ShapeType.rect, {
      x, y, w, h, fill: { color: fill }, line: { color: C.line, width: 1 },
    });
  const hline = (s, x, y, w, color = C.hair, width = 1) =>
    s.addShape(pptx.ShapeType.line, { x, y, w, h: 0, line: { color, width } });
  // 页眉：eyebrow + 衬线大标题 + 墨绿粗分隔线 + 右上角章节导航
  const head = (s, label, title, chap) => {
    txt(s, label, 0.75, 0.42, 8, 0.3, { fontSize: 10.5, color: C.green, charSpacing: 3, bold: true });
    txt(s, title, 0.75, 0.75, 9.5, 0.75, { fontSize: 27, bold: true, fontFace: SERIF });
    if (chap) txt(s, chap, 9.4, 0.48, 3.2, 0.28, { fontSize: 9.5, color: C.muted, align: 'right' });
    hline(s, 0.75, 1.62, 11.83, C.green, 2.25);
  };
  const num = (s, n) => txt(s, `${String(n).padStart(2, '0')} / 10`, 12.05, 7.05, 1.0, 0.25, { fontSize: 9, color: C.muted, align: 'right', fontFace: SERIF });

  // 1 封面
  {
    const s = slide();
    // 四周细线边框 + 墨绿包角
    s.addShape(pptx.ShapeType.rect, { x: 0.38, y: 0.32, w: 12.57, h: 6.86, fill: { type: 'none' }, line: { color: C.line, width: 1 } });
    s.addShape(pptx.ShapeType.line, { x: 0.38, y: 0.32, w: 0.5, h: 0, line: { color: C.green, width: 3 } });
    s.addShape(pptx.ShapeType.line, { x: 0.38, y: 0.32, w: 0, h: 0.5, line: { color: C.green, width: 3 } });
    s.addShape(pptx.ShapeType.line, { x: 12.45, y: 7.18, w: 0.5, h: 0, line: { color: C.green, width: 3 } });
    s.addShape(pptx.ShapeType.line, { x: 12.95, y: 6.68, w: 0, h: 0.5, line: { color: C.green, width: 3 } });
    // 校印与校名
    s.addShape(pptx.ShapeType.ellipse, { x: 6.29, y: 0.85, w: 0.75, h: 0.75, fill: { type: 'none' }, line: { color: C.green, width: 2 } });
    txt(s, '江', 6.29, 0.85, 0.75, 0.75, { fontSize: 22, bold: true, color: C.green, align: 'center', fontFace: SERIF });
    txt(s, '江城大学', 4.17, 1.72, 5, 0.4, { fontSize: 17, bold: true, color: C.green, align: 'center', fontFace: SERIF, charSpacing: 6 });
    txt(s, '计算机科学与技术学院', 4.17, 2.12, 5, 0.3, { fontSize: 10.5, color: C.muted, align: 'center', charSpacing: 3 });
    // 答辩标签
    s.addShape(pptx.ShapeType.rect, { x: 5.42, y: 2.75, w: 2.5, h: 0.44, fill: { type: 'none' }, line: { color: C.green, width: 1 } });
    txt(s, '硕士学位论文答辩', 5.42, 2.75, 2.5, 0.44, { fontSize: 11, color: C.green, align: 'center', charSpacing: 3 });
    // 论文题目
    s.addText([
      { text: '基于', options: { color: C.ink } },
      { text: '图神经网络', options: { color: C.green } },
      { text: '的', options: { color: C.ink, breakLine: true } },
      { text: '城市交通流量预测研究', options: { color: C.ink } },
    ], { x: 1.7, y: 3.4, w: 10, h: 1.7, fontSize: 32, bold: true, fontFace: SERIF, align: 'center', valign: 'mid', margin: 0, lineSpacing: 46 });
    txt(s, '一级学科：计算机科学与技术 · 研究方向：时空数据挖掘', 2.17, 5.2, 9, 0.35, { fontSize: 12, color: C.muted, align: 'center' });
    // 底部信息栏
    hline(s, 3.3, 5.85, 6.7, C.hair, 0.75);
    [['答 辩 人', '沈望舒'], ['指导教师', '顾清和 教授'], ['答辩日期', '2026 年 6 月']].forEach(([k, v], i) => {
      txt(s, k, 3.3 + i * 2.3, 6.02, 2.2, 0.28, { fontSize: 10, color: C.muted, align: 'center', charSpacing: 1 });
      txt(s, v, 3.3 + i * 2.3, 6.32, 2.2, 0.35, { fontSize: 13.5, bold: true, align: 'center', fontFace: SERIF });
    });
    num(s, 1);
  }

  // 2 目录
  {
    const s = slide(); head(s, 'CONTENTS', '目录', '江城大学硕士学位论文答辩');
    const items = [
      ['01', '研究背景与意义', '城市交通拥堵治理与时空预测问题'],
      ['02', '国内外研究现状', '从统计方法到图神经网络的发展脉络'],
      ['03', '研究内容与技术路线', '总体框架、研究内容与实施步骤'],
      ['04', '模型设计与实验分析', 'STG-Net 模型架构、数据集与对比实验'],
      ['05', '结论与展望', '主要结论、创新点与后续研究方向'],
    ];
    items.forEach(([n, t, d], i) => {
      const y = 1.95 + i * 1.0;
      txt(s, n, 2.1, y, 0.8, 0.55, { fontSize: 24, bold: true, color: C.green, fontFace: SERIF });
      txt(s, t, 3.1, y, 5, 0.55, { fontSize: 18.5, bold: true, fontFace: SERIF });
      txt(s, d, 7.4, y + 0.05, 4.2, 0.45, { fontSize: 11, color: C.muted, align: 'right' });
      if (i < 4) hline(s, 2.1, y + 0.82, 9.5, C.hair, 0.75);
    });
    num(s, 2);
  }

  // 3 研究背景与意义
  {
    const s = slide(); head(s, '第一章 · BACKGROUND', '研究背景与意义', '01 / 研究背景与意义');
    txt(s, '随着城市机动车保有量持续增长，交通拥堵已成为制约城市运行效率的突出问题。准确、实时的交通流量预测是智能交通系统的核心支撑：它既是信号灯动态配时、潮汐车道调度的决策依据，也是公众出行路径规划的基础。然而交通流同时具有时间维度上的周期性与突发性、空间维度上的路网传导性，传统方法难以兼顾二者——这正是本研究试图解决的问题。',
      0.75, 1.85, 11.8, 1.15, { fontSize: 13.5, fontFace: SERIF, color: C.ink, valign: 'top', lineSpacing: 26 });
    [['壹', '现实意义', ['为交通管理部门提供分钟级的路网状态预判能力', '支撑信号配时优化，缓解高峰期区域性拥堵', '服务公众出行，降低通勤时间的不确定性']],
     ['贰', '理论意义', ['探索图神经网络对路网拓扑先验的建模方式', '研究时空依赖的联合建模与解耦机制', '为时空数据挖掘领域提供可复用的方法框架']]
    ].forEach(([tag, t, lis], i) => {
      const x = 0.75 + i * 6.05;
      card(s, x, 3.15, 5.75, 2.6);
      txt(s, `${tag}　${t}`, x + 0.3, 3.32, 5.2, 0.4, { fontSize: 15.5, bold: true, color: C.green, fontFace: SERIF });
      hline(s, x + 0.3, 3.78, 5.15, C.hair, 0.75);
      lis.forEach((li, j) => txt(s, `• ${li}`, x + 0.3, 3.92 + j * 0.52, 5.2, 0.45, { fontSize: 12, color: '55534C' }));
    });
    hline(s, 0.75, 6.15, 11.83, C.hair, 0.75);
    [['1.82', '江城晚高峰拥堵延时指数'], ['37 分钟', '通勤者日均额外耗时'], ['6.5%', '误差每降 10%，调度效率提升']].forEach(([v, l], i) => {
      const x = 1.2 + i * 4.0;
      txt(s, v, x, 6.3, 3.2, 0.5, { fontSize: 23, bold: true, color: C.green, align: 'center', fontFace: SERIF });
      txt(s, l, x, 6.82, 3.2, 0.3, { fontSize: 10, color: C.muted, align: 'center' });
    });
    num(s, 3);
  }

  // 4 国内外研究现状
  {
    const s = slide(); head(s, '第二章 · RELATED WORK', '国内外研究现状', '02 / 国内外研究现状');
    const rows = [
      ['代表工作', '方法类别', '主要贡献', '局限性'],
      ['陈文渊 等（2022）', '统计方法 · ARIMA', '奠定线性时序预测基线，可解释性强', '无法刻画非线性与空间关联'],
      ['Liu & Zhang（2023）', '深度学习 · LSTM', '捕捉长时间依赖，误差较统计法降 18%', '将路网视为独立序列，忽略拓扑结构'],
      ['赵启铭 等（2024）', '图神经网络 · GCN', '首次将路网邻接关系引入卷积运算', '仅建模空间维度，时序建模薄弱'],
      ['Okafor 等（2025）', '时空融合 · STGCN', '时空卷积联合建模，成为主流范式', '邻接矩阵静态固定，难以适应动态路况'],
      ['本文方法 STG-Net', '动态图 + 门控时序', '自适应邻接学习 + 时空联合建模', '针对上述局限的改进方案'],
    ];
    const widths = [2.7, 2.5, 3.8, 2.83];
    const y0 = 1.9, rh = 0.72;
    // 三线表：顶线、栏目线、底线
    hline(s, 0.75, y0, 11.83, C.ink, 2);
    rows.forEach((row, ri) => {
      const y = y0 + ri * rh;
      if (ri === 5) s.addShape(pptx.ShapeType.rect, { x: 0.75, y: y, w: 11.83, h: rh, fill: { color: C.greenSoft } });
      if (ri === 1) hline(s, 0.75, y, 11.83, C.ink, 1);
      let x = 0.75;
      row.forEach((cell, ci) => {
        txt(s, cell, x + 0.15, y + 0.12, widths[ci] - 0.3, rh - 0.2, {
          fontSize: ri === 0 ? 12 : 11.5,
          bold: ri === 0 || ci === 0,
          fontFace: ri === 0 || ci === 0 ? SERIF : SANS,
          color: ri === 0 ? C.green : ri === 5 ? C.greenDeep : '55534C',
        });
        x += widths[ci];
      });
    });
    hline(s, 0.75, y0 + 6 * rh, 11.83, C.ink, 2);
    txt(s, '注：文献按方法演进脉络择要列举，完整综述见论文第二章。', 0.75, y0 + 6 * rh + 0.12, 11.8, 0.3, { fontSize: 9.5, color: C.muted });
    txt(s, '研究脉络：统计方法 → 深度时序 → 图卷积 → 时空联合，对「动态空间依赖」的建模仍是开放问题。',
      0.75, 6.75, 11.8, 0.35, { fontSize: 12, color: C.greenDeep, align: 'center', bold: true });
    num(s, 4);
  }

  // 5 研究内容与技术路线
  {
    const s = slide(); head(s, '第三章 · FRAMEWORK', '研究内容与技术路线', '03 / 研究内容与技术路线');
    const steps = [
      ['STEP 1', '数据采集与预处理', '线圈 / 卡口传感器数据清洗，异常修复与归一化，构建连续 180 天流量序列'],
      ['STEP 2', '时空图构建', '以 214 个监测断面为节点、路段连通关系为边，构建加权路网拓扑图'],
      ['STEP 3', '模型设计', '提出 STG-Net：自适应邻接学习 + 图卷积 + 门控时序单元的端到端模型'],
      ['STEP 4', '实验验证', '与 4 类基线模型在 3 个数据集上对比，消融实验验证各模块有效性'],
      ['STEP 5', '结论分析', '总结规律、提炼创新点，讨论模型局限与落地路径'],
    ];
    steps.forEach(([no, t, d], i) => {
      const x = 0.75 + i * 2.42;
      card(s, x, 2.3, 2.2, 3.4);
      txt(s, no, x + 0.18, 2.5, 1.9, 0.3, { fontSize: 10, bold: true, color: C.gold, charSpacing: 1, fontFace: SERIF });
      txt(s, t, x + 0.18, 2.85, 1.9, 0.75, { fontSize: 14.5, bold: true, color: C.green, fontFace: SERIF, valign: 'top' });
      txt(s, d, x + 0.18, 3.7, 1.86, 1.9, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacing: 17 });
      if (i < 4) txt(s, '→', x + 2.2, 3.8, 0.24, 0.4, { fontSize: 15, color: C.green, align: 'center', bold: true });
    });
    hline(s, 0.75, 6.15, 11.83, C.hair, 0.75);
    txt(s, '图 3-1　技术路线图：沿「数据 → 图结构 → 模型 → 验证 → 结论」的主线逐层推进',
      0.75, 6.3, 11.83, 0.35, { fontSize: 11.5, color: C.muted, align: 'center' });
    num(s, 5);
  }

  // 6 模型设计
  {
    const s = slide(); head(s, '第四章 · MODEL', 'STG-Net 模型架构', '04 / 模型设计与实验分析');
    // 左：架构示意图
    card(s, 0.75, 1.9, 7.2, 4.1);
    txt(s, '输入层　节点流量特征 X', 1.0, 2.1, 2.2, 0.3, { fontSize: 9.5, color: C.muted, bold: true });
    txt(s, '图卷积层　GCN × 2', 2.75, 2.1, 2.2, 0.3, { fontSize: 9.5, color: C.green, bold: true });
    txt(s, '时序层　GRU', 4.65, 2.1, 1.8, 0.3, { fontSize: 9.5, color: C.green, bold: true });
    txt(s, '输出层', 6.3, 2.1, 1.4, 0.3, { fontSize: 9.5, color: C.muted, bold: true });
    // 连线（输入 → 隐层）
    const inY = [2.85, 3.95, 5.05], hidY = [3.2, 4.7];
    inY.forEach((iy) => hidY.forEach((hy) => {
      const dx = 2.25, dy = hy - iy;
      const len = Math.sqrt(dx * dx + dy * dy);
      const ang = Math.atan2(dy, dx) * 180 / Math.PI;
      s.addShape(pptx.ShapeType.line, { x: 1.45, y: iy, w: len * Math.cos(ang * Math.PI / 180), h: len * Math.sin(ang * Math.PI / 180), line: { color: C.line, width: 1 } });
    }));
    // 隐层 → 时序 → 输出
    hidY.forEach((hy) => {
      const dy = 3.95 - hy, dx = 1.85;
      s.addShape(pptx.ShapeType.line, { x: 3.9, y: hy, w: dx, h: dy, line: { color: 'CBB28C', width: 1.25 } });
    });
    s.addShape(pptx.ShapeType.line, { x: 5.95, y: 3.95, w: 1.15, h: 0, line: { color: 'CBB28C', width: 1.25 } });
    // 节点
    inY.forEach((y, i) => {
      s.addShape(pptx.ShapeType.ellipse, { x: 1.25, y: y - 0.2, w: 0.4, h: 0.4, fill: { color: C.paper }, line: { color: C.green, width: 1.5 } });
      txt(s, `v${['₁', '₂', '₃'][i]}`, 1.25, y - 0.2, 0.4, 0.4, { fontSize: 11, color: C.green, align: 'center', bold: true });
    });
    hidY.forEach((y, i) => {
      s.addShape(pptx.ShapeType.ellipse, { x: 3.7, y: y - 0.2, w: 0.4, h: 0.4, fill: { color: C.green } });
      txt(s, `h${['₁', '₂'][i]}`, 3.7, y - 0.2, 0.4, 0.4, { fontSize: 11, color: C.white, align: 'center', bold: true });
    });
    s.addShape(pptx.ShapeType.ellipse, { x: 5.75, y: 3.75, w: 0.4, h: 0.4, fill: { color: '3D7A67' } });
    txt(s, 'g', 5.75, 3.75, 0.4, 0.4, { fontSize: 11, color: C.white, align: 'center', bold: true });
    s.addShape(pptx.ShapeType.ellipse, { x: 7.0, y: 3.7, w: 0.5, h: 0.5, fill: { color: C.gold } });
    txt(s, 'ŷ', 7.0, 3.7, 0.5, 0.5, { fontSize: 13, color: C.white, align: 'center', bold: true });
    txt(s, '▸ 自适应邻接矩阵 A′ = softmax(ReLU(E₁·E₂ᵀ))', 2.6, 5.5, 4.6, 0.3, { fontSize: 10.5, color: C.gold });
    txt(s, '图 4-1　STG-Net 时空图神经网络结构示意', 0.75, 6.15, 7.2, 0.3, { fontSize: 10.5, color: C.muted, align: 'center' });
    // 右：三张说明卡
    [['空间建模 · 图卷积', '节点聚合邻居流量信息，邻接矩阵由路网拓扑与可学习参数共同决定，适应动态路况。'],
     ['时间建模 · 门控循环', 'GRU 捕捉流量的周期性与趋势性，门控机制缓解长序列梯度消失。'],
     ['时空联合', '图卷积嵌入循环单元内部，每个时间步同步完成空间聚合与时间演进。']
    ].forEach(([t, d], i) => {
      const y = 1.9 + i * 1.45;
      card(s, 8.25, y, 4.35, 1.3);
      txt(s, t, 8.5, y + 0.12, 3.9, 0.35, { fontSize: 12.5, bold: true, color: C.green, fontFace: SERIF });
      txt(s, d, 8.5, y + 0.48, 3.85, 0.75, { fontSize: 10, color: '55534C', valign: 'top', lineSpacing: 15 });
    });
    num(s, 6);
  }

  // 7 实验设置与数据集
  {
    const s = slide(); head(s, '第五章 · EXPERIMENTS', '实验设置与数据集', '04 / 实验与结果分析');
    const ds = [
      ['JC-Traffic 主数据集', '江城市区 214 个监测断面 · 180 天连续采集 · 5 分钟采样间隔 · 约 370 万条记录'],
      ['JC-Ring 环城数据集', '环城快速路 96 个断面 · 120 天 · 重点验证模型在高速流动场景的泛化性'],
      ['JC-Commute 通勤数据集', '跨区通勤走廊 58 个断面 · 早晚高峰加密采样 · 用于极端峰值场景压力测试'],
    ];
    ds.forEach(([t, d], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 1.9);
      txt(s, t, x + 0.25, 2.1, 3.3, 0.7, { fontSize: 14.5, bold: true, color: C.green, fontFace: SERIF, valign: 'top' });
      txt(s, d, x + 0.25, 2.75, 3.3, 0.95, { fontSize: 10.5, color: C.muted, valign: 'top', lineSpacing: 16 });
    });
    const setup = [
      ['数据划分', '训练 / 验证 / 测试 = 7 : 1 : 2，按时间顺序切分'],
      ['预测步长', '15 / 30 / 60 分钟多步预测'],
      ['优化策略', 'Adam 优化器，初始学习率 1×10⁻³，早停 patience=20'],
      ['评价指标', 'MAE · RMSE · MAPE 三项误差指标'],
      ['基线模型', 'HA、ARIMA、LSTM、STGCN 四类代表方法'],
      ['实验环境', 'PyTorch 2.4 · CUDA 12.1 · 单张 RTX 4090'],
    ];
    setup.forEach(([k, v], i) => {
      const x = 0.75 + (i % 2) * 6.05, y = 4.2 + Math.floor(i / 2) * 0.85;
      txt(s, k, x, y, 1.4, 0.35, { fontSize: 12.5, bold: true, color: C.green });
      txt(s, v, x + 1.5, y, 4.3, 0.35, { fontSize: 11.5, color: '55534C' });
      hline(s, x, y + 0.52, 5.75, C.hair, 0.75);
    });
    num(s, 7);
  }

  // 8 实验结果
  {
    const s = slide(); head(s, '第五章 · RESULTS', '实验结果与分析', '04 / 实验与结果分析');
    // 左：柱状图
    card(s, 0.75, 1.9, 6.6, 4.5);
    txt(s, '图 5-1　各模型 30 分钟预测 MAE 对比', 1.0, 2.1, 6.2, 0.32, { fontSize: 11.5, bold: true, fontFace: SERIF });
    txt(s, 'JC-Traffic 测试集，数值越低越好', 1.0, 2.42, 6.2, 0.28, { fontSize: 9.5, color: C.muted });
    const data = [['HA', 6.82], ['ARIMA', 5.91], ['LSTM', 4.87], ['STGCN', 4.12], ['STG-Net', 3.56]];
    const baseY = 5.75, maxH = 2.9, maxV = 7.1;
    data.forEach(([label, v], i) => {
      const x = 1.35 + i * 1.15, h = maxH * v / maxV, ours = i === 4;
      txt(s, v.toFixed(2), x - 0.22, baseY - h - 0.32, 0.95, 0.28, { fontSize: 10, color: ours ? C.green : C.muted, align: 'center', bold: ours });
      s.addShape(pptx.ShapeType.rect, {
        x, y: baseY - h, w: 0.52, h,
        fill: { color: C.green, transparency: ours ? 0 : 65 },
      });
      txt(s, label, x - 0.3, baseY + 0.08, 1.15, 0.28, { fontSize: 9.5, color: C.muted, align: 'center' });
    });
    s.addShape(pptx.ShapeType.line, { x: 1.1, y: baseY, w: 5.9, h: 0, line: { color: C.ink, width: 1.5 } });
    // 右：误差指标表
    const rows = [
      ['模型', 'MAE', 'RMSE', 'MAPE'],
      ['HA', '6.82', '9.74', '18.6%'],
      ['ARIMA', '5.91', '8.63', '15.9%'],
      ['LSTM', '4.87', '7.25', '13.2%'],
      ['STGCN', '4.12', '6.31', '11.4%'],
      ['STG-Net（本文）', '3.56', '5.48', '9.7%'],
    ];
    const tx = 7.7, tw = [2.0, 0.95, 0.95, 0.95];
    const ty0 = 1.9, trh = 0.62;
    hline(s, tx, ty0, 4.85, C.ink, 2);
    rows.forEach((row, ri) => {
      const y = ty0 + ri * trh;
      if (ri === 5) s.addShape(pptx.ShapeType.rect, { x: tx, y, w: 4.85, h: trh, fill: { color: C.greenSoft } });
      if (ri === 1) hline(s, tx, y, 4.85, C.ink, 1);
      let x = tx;
      row.forEach((cell, ci) => {
        txt(s, cell, x + 0.1, y + 0.1, tw[ci] - 0.2, trh - 0.16, {
          fontSize: 10.5,
          bold: ri === 0 || ri === 5,
          fontFace: ri === 0 ? SERIF : SANS,
          color: ri === 0 || ri === 5 ? C.green : '55534C',
          align: ci === 0 ? 'left' : 'center',
        });
        x += tw[ci];
      });
    });
    hline(s, tx, ty0 + 6 * trh, 4.85, C.ink, 2);
    txt(s, '表 5-1　30 分钟预测误差对比', tx, ty0 + 6 * trh + 0.1, 4.85, 0.28, { fontSize: 9.5, color: C.muted, align: 'center' });
    txt(s, '本文模型在三项指标上全面最优，MAE 较最强基线 STGCN 降低 13.6%；消融实验表明自适应邻接学习贡献其中约六成增益。',
      0.75, 6.7, 11.8, 0.45, { fontSize: 12, color: C.greenDeep, bold: true });
    num(s, 8);
  }

  // 9 结论与创新点
  {
    const s = slide(); head(s, '第六章 · CONCLUSION', '结论与创新点', '05 / 结论与展望');
    const items = [
      ['壹', '验证了时空联合建模的必要性', '对比实验表明，同时建模空间拓扑与时间依赖的模型显著优于单一维度方法，时空不可分性是交通流预测的本质特征。', false],
      ['贰', '提出自适应邻接学习机制', '突破静态路网拓扑的限制，使模型能从数据中自主学习断面间的动态关联，这是本文最主要的创新点，贡献约六成误差降幅。', false],
      ['叁', '构建了可复用的江城交通数据集', '完成 214 断面 × 180 天数据的清洗、对齐与开放整理，为后续研究提供基准数据与评估协议。', false],
      ['展望', '不足与后续方向', '模型尚未显式建模天气、节假日等外部因素；未来将探索跨城市迁移学习与轻量化边缘部署，推动成果落地。', true],
    ];
    items.forEach(([no, t, d, dash], i) => {
      const y = 1.85 + i * 1.3;
      s.addShape(pptx.ShapeType.rect, {
        x: 0.75, y, w: 11.83, h: 1.15,
        fill: { color: dash ? C.paper : C.white },
        line: dash ? { color: C.line, width: 1, dashType: 'dash' } : { color: C.line, width: 1 },
      });
      txt(s, no, 1.05, y + 0.22, 1.2, 0.7, { fontSize: 20, bold: true, color: dash ? C.muted : C.gold, fontFace: SERIF });
      txt(s, t, 2.45, y + 0.14, 9.9, 0.4, { fontSize: 14.5, bold: true, color: dash ? C.muted : C.green, fontFace: SERIF });
      txt(s, d, 2.45, y + 0.55, 9.9, 0.55, { fontSize: 11, color: '55534C', valign: 'top' });
    });
    num(s, 9);
  }

  // 10 致谢
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0.38, y: 0.32, w: 12.57, h: 6.86, fill: { type: 'none' }, line: { color: C.line, width: 1 } });
    s.addShape(pptx.ShapeType.line, { x: 0.38, y: 0.32, w: 0.5, h: 0, line: { color: C.green, width: 3 } });
    s.addShape(pptx.ShapeType.line, { x: 0.38, y: 0.32, w: 0, h: 0.5, line: { color: C.green, width: 3 } });
    s.addShape(pptx.ShapeType.line, { x: 12.45, y: 7.18, w: 0.5, h: 0, line: { color: C.green, width: 3 } });
    s.addShape(pptx.ShapeType.line, { x: 12.95, y: 6.68, w: 0, h: 0.5, line: { color: C.green, width: 3 } });
    txt(s, 'ACKNOWLEDGEMENTS', 0.75, 1.7, 11.8, 0.35, { fontSize: 11, color: C.gold, charSpacing: 6, align: 'center', fontFace: SERIF });
    txt(s, '感谢聆听', 0.75, 2.2, 11.8, 1.0, { fontSize: 44, bold: true, align: 'center', fontFace: SERIF, charSpacing: 8 });
    txt(s, 'THANKS FOR YOUR ATTENTION', 0.75, 3.3, 11.8, 0.3, { fontSize: 10, color: C.muted, charSpacing: 4, align: 'center', fontFace: SERIF });
    s.addShape(pptx.ShapeType.rect, { x: 6.02, y: 3.85, w: 1.3, h: 0.04, fill: { color: C.green } });
    txt(s, '恳请各位老师、专家批评指正', 0.75, 4.15, 11.8, 0.5, { fontSize: 17, align: 'center', fontFace: SERIF, charSpacing: 2 });
    txt(s, '感谢导师顾清和教授三年来的悉心指导\n感谢课题组同学与家人的支持陪伴\n答辩人：沈望舒 · 江城大学计算机科学与技术学院 · 2026 年 6 月',
      0.75, 5.15, 11.8, 1.4, { fontSize: 12, color: C.muted, align: 'center', valign: 'top', lineSpacing: 24 });
    num(s, 10);
  }

  return pptx;
}
