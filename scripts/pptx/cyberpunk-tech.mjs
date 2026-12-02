// 2077 年的互联网 · 赛博朋克科技演讲 PPTX（10 页，近黑 + 酸性霓虹 HUD 风）
import PptxGenJS from 'pptxgenjs';

const C = {
  bg: '0A0A0F', paper: '10101A', ink: 'E8F0EC', muted: '7D8A8C',
  acid: '00FF9C', cyan: '00E5FF', mag: 'FF2D78', line: '1F3A32',
  dim: '141B19',
};

export async function build() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9
  pptx.author = 'WebCoding 团队';
  pptx.company = 'WebCoding';
  pptx.subject = '赛博朋克科技主题演讲';
  pptx.title = '2077 年的互联网 · Web4 与脑机接口的前夜';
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
  const mono = (opt = {}) => ({ fontFace: 'Consolas', ...opt });
  const card = (s, x, y, w, h, fill = C.paper, lineColor = C.line) =>
    s.addShape(pptx.ShapeType.rect, {
      x, y, w, h,
      fill: { color: fill }, line: { color: lineColor, width: 1 },
    });
  // 顶部小色条模拟 HUD 切角卡片的强调边
  const accBar = (s, x, y, w, color = C.acid) =>
    s.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.05, fill: { color } });
  const eyebrow = (s, label, color = C.acid) => txt(s, label, 0.75, 0.45, 11.5, 0.3, mono({ fontSize: 11, color, charSpacing: 3, bold: true }));
  const head = (s, label, title, eColor) => {
    eyebrow(s, label, eColor);
    s.addShape(pptx.ShapeType.rect, { x: 0.55, y: 0.8, w: 0.06, h: 0.75, fill: { color: eColor || C.acid } });
    txt(s, title, 0.75, 0.8, 11.8, 0.8, { fontSize: 29, bold: true });
  };
  const num = (s, n) => txt(s, `// ${String(n).padStart(2, '0')} / 10`, 11.7, 7.05, 1.3, 0.25, mono({ fontSize: 9, color: C.muted, align: 'right' }));
  // 封面/尾页装饰：底部地平线网格感（横线组）
  const horizon = (s) => {
    for (let i = 0; i < 5; i++) {
      s.addShape(pptx.ShapeType.line, {
        x: 0.4 + i * 0.5, y: 6.1 + i * 0.32, w: 12.5 - i, h: 0,
        line: { color: C.cyan, width: 0.75, transparency: 78 - i * 10 },
      });
    }
    s.addShape(pptx.ShapeType.line, { x: 0.4, y: 0.5, w: 12.5, h: 0, line: { color: C.line, width: 1 } });
    s.addShape(pptx.ShapeType.line, { x: 0.4, y: 6.95, w: 12.5, h: 0, line: { color: C.line, width: 1 } });
  };

  // 1 封面
  {
    const s = slide();
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    horizon(s);
    // SYS.INIT 加载条
    txt(s, 'SYS.INIT', 0.75, 0.85, 1.5, 0.35, mono({ fontSize: 12, bold: true, color: C.acid }));
    s.addShape(pptx.ShapeType.rect, { x: 2.35, y: 0.92, w: 3.4, h: 0.22, fill: { color: C.dim }, line: { color: C.acid, width: 0.75 } });
    for (let i = 0; i < 14; i++) {
      s.addShape(pptx.ShapeType.rect, { x: 2.42 + i * 0.23, y: 0.955, w: 0.14, h: 0.15, fill: { color: C.acid } });
    }
    txt(s, '100%', 5.9, 0.85, 0.8, 0.35, mono({ fontSize: 12, bold: true, color: C.cyan }));
    txt(s, '[ 极客公园 · GEEKPARK X-KEYNOTE 2038 ]', 0.75, 1.75, 11, 0.4, mono({ fontSize: 13, color: C.cyan, charSpacing: 4 }));
    txt(s, '2077 年的互联网', 0.72, 2.25, 11.5, 1.2, mono({ fontSize: 52, bold: true, color: C.mag }));
    txt(s, '2077 年的互联网', 0.75, 2.28, 11.5, 1.2, mono({ fontSize: 52, bold: true, color: C.cyan }));
    txt(s, '2077 年的互联网', 0.75, 2.25, 11.5, 1.2, mono({ fontSize: 52, bold: true, color: C.ink }));
    txt(s, 'Web4 与脑机接口的前夜 —— 主题演讲 / 第 14 次修订版', 0.75, 3.6, 10, 0.4, mono({ fontSize: 16, color: C.muted }));
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 4.5, w: 0.06, h: 0.75, fill: { color: C.acid } });
    s.addShape(pptx.ShapeType.rect, { x: 0.81, y: 4.5, w: 9.6, h: 0.75, fill: { color: '0D1F1A' } });
    txt(s, '>_ keynote --speaker="雷骁" --role="极客公园首席 futurist" --date="2038.11.07" ▊', 1.05, 4.62, 9.3, 0.5, mono({ fontSize: 13.5, color: C.acid }));
    num(s, 1);
  }

  // 2 目录 FILE_SYSTEM
  {
    const s = slide(); head(s, '<FILE_SYSTEM />', '索引 · INDEX');
    const rows = [
      ['01', '诊断：互联网已死？', 'SIZE: 3_BUGS'],
      ['02', '趋势一：AI 原生应用', 'SIZE: ∞_TOKENS'],
      ['03', '趋势二：空间计算', 'SIZE: 3_DIMENSIONS'],
      ['04', '趋势三：脑机接口', 'SIZE: 1_BRAIN'],
      ['05', '2049 场景推演', 'SIZE: 24_HOURS'],
      ['06', '风险、伦理与行动', 'SIZE: WARNING'],
    ];
    rows.forEach(([n, t, size], i) => {
      const y = 1.85 + i * 0.82;
      card(s, 0.75, y, 11.8, 0.68);
      txt(s, '/usr/keynote/', 1.0, y + 0.16, 2.2, 0.36, mono({ fontSize: 11, color: C.muted }));
      txt(s, n, 3.1, y + 0.1, 0.9, 0.48, mono({ fontSize: 22, bold: true, color: C.acid }));
      txt(s, t, 4.1, y + 0.14, 5.6, 0.42, { fontSize: 17, bold: true });
      txt(s, size, 9.7, y + 0.18, 2.6, 0.34, mono({ fontSize: 10.5, color: C.cyan, align: 'right' }));
    });
    num(s, 2);
  }

  // 3 现状诊断
  {
    const s = slide(); head(s, 'MODULE 01 / DIAGNOSTIC', '诊断报告：互联网已死？');
    const stats = [
      ['ERR_01', '61%', '流量来自机器人', '2037 年全网流量中，非人类会话首次超过人类。你在网上争吵的对象，一半概率是合成体。'],
      ['ERR_02', '0.8 秒', '平均注意力窗口', '短视频驯化之后，人类对单一信息的耐受跌破一秒。深度阅读正在成为小众考古行为。'],
      ['ERR_03', '5 家', '平台垄断全球 92% 数据', '开放网页名存实亡，围墙花园里的数据不出内网。Web2 的理想主义已经编译失败。'],
    ];
    stats.forEach(([tag, v, t, d], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 3.3);
      accBar(s, x, 1.9, 3.8, i === 1 ? C.cyan : C.acid);
      txt(s, tag, x + 2.3, 2.1, 1.3, 0.3, mono({ fontSize: 9, color: C.mag, align: 'right', charSpacing: 2 }));
      txt(s, v, x + 0.3, 2.25, 3.2, 0.85, mono({ fontSize: 32, bold: true, color: C.acid }));
      txt(s, t, x + 0.3, 3.15, 3.2, 0.5, { fontSize: 15, bold: true });
      txt(s, d, x + 0.3, 3.75, 3.2, 1.3, { fontSize: 11.5, color: C.muted, valign: 'top' });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 5.65, w: 0.06, h: 0.7, fill: { color: C.acid } });
    card(s, 0.81, 5.65, 11.74, 0.7, '0D1F1A');
    txt(s, '>> 结论：旧互联网没有死，它只是不再为人类服务。我们要谈的是它的继任者。', 1.1, 5.78, 11.2, 0.45, mono({ fontSize: 14, color: C.acid }));
    num(s, 3);
  }

  // 4 趋势一 AI 原生
  {
    const s = slide(); head(s, 'MODULE 02 / TREND_ALPHA', '趋势一：AI 原生应用吞噬软件');
    const flow = [
      ['NODE.A', '意图输入', '自然语言 / 脑波草案\n替代点击与表单'],
      ['NODE.B', 'Agent 编排', '多智能体协商执行\nAPI 是它们的语言'],
      ['NODE.C', '即时生成 UI', '界面按需渲染\n用完即焚'],
      ['NODE.D', '结果交付', '任务完成\n而非页面浏览'],
    ];
    flow.forEach(([id, t, d], i) => {
      const x = 0.75 + i * 3.05;
      card(s, x, 1.85, 2.8, 1.65);
      accBar(s, x, 1.85, 2.8, C.acid);
      txt(s, id, x, 1.98, 2.8, 0.3, mono({ fontSize: 9, color: C.mag, align: 'center', charSpacing: 2 }));
      txt(s, t, x, 2.3, 2.8, 0.4, mono({ fontSize: 14.5, bold: true, color: C.acid, align: 'center' }));
      txt(s, d, x + 0.15, 2.75, 2.5, 0.6, { fontSize: 10, color: C.muted, align: 'center', valign: 'top' });
      if (i < 3) txt(s, '─▶', x + 2.78, 2.4, 0.3, 0.5, mono({ fontSize: 14, color: C.cyan, align: 'center' }));
    });
    card(s, 0.75, 3.85, 5.75, 2.6);
    accBar(s, 0.75, 3.85, 5.75, C.cyan);
    txt(s, '[CASE] 案例：幽灵旅行社', 1.05, 4.05, 5, 0.4, mono({ fontSize: 15, bold: true, color: C.cyan }));
    ['无官网、无 App、无人工客服，只有一个意图入口', 'Agent 网络在 40 秒内完成机酒签证全链路比价签约', '2037 年 GMV 超过传统 OTA 三巨头之和'].forEach((t, i) =>
      txt(s, `> ${t}`, 1.05, 4.6 + i * 0.52, 5.2, 0.42, { fontSize: 12, color: C.muted }));
    card(s, 6.8, 3.85, 5.75, 2.6, '0E1420', '1A3A45');
    accBar(s, 6.8, 3.85, 5.75, C.acid);
    txt(s, '[DATA] 渗透速度', 7.1, 4.05, 5, 0.4, mono({ fontSize: 15, bold: true, color: C.acid }));
    ['全球新建应用中 74% 不再提供传统图形界面', '「App Store 下载量」指标已于 2036 年停止统计', '人均每日托付 Agent 完成的决策：312 次'].forEach((t, i) =>
      txt(s, `> ${t}`, 7.1, 4.6 + i * 0.52, 5.2, 0.42, { fontSize: 12, color: C.muted }));
    num(s, 4);
  }

  // 5 趋势二 空间计算
  {
    const s = slide(); head(s, 'MODULE 03 / TREND_BETA', '趋势二：空间计算拆掉屏幕');
    card(s, 0.75, 1.85, 7.9, 4.6);
    txt(s, 'DEVICE_PENETRATION // 轻量 AR 眼镜渗透率（%）', 1.0, 2.05, 7, 0.3, mono({ fontSize: 10, color: C.cyan }));
    const data = [12, 20, 31, 44, 62, 81, 100];
    const labels = ['2032', '2033', '2034', '2035', '2036', '2037', '2038'];
    const baseY = 5.75, maxH = 3.1;
    data.forEach((v, i) => {
      const x = 1.25 + i * 1.0, h = maxH * v / 100;
      s.addShape(pptx.ShapeType.rect, { x, y: baseY - h, w: 0.55, h, fill: { color: i >= 4 ? C.acid : '166B7A' } });
      txt(s, labels[i], x - 0.22, 5.85, 1.0, 0.28, mono({ fontSize: 8.5, color: C.muted, align: 'center' }));
    });
    [['43%', '城市人口每日佩戴超 6 小时', C.acid], ['1 : 0.3', '实体屏幕与虚拟屏幕之比', C.cyan], ['¥19 万亿', '空间信息层全球市场', C.mag]].forEach(([v, l, col], i) => {
      const y = 1.95 + i * 1.5;
      card(s, 9.0, y, 3.55, 1.28);
      txt(s, v, 9.25, y + 0.15, 3.0, 0.55, mono({ fontSize: 24, bold: true, color: col }));
      txt(s, l, 9.25, y + 0.75, 3.1, 0.35, { fontSize: 10.5, color: C.muted });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 6.6, w: 0.06, h: 0.55, fill: { color: C.acid } });
    txt(s, '>> 屏幕没有消失，它变成了空气本身。世界的每个表面都可被标注、重写、增强。', 0.95, 6.62, 11.5, 0.5, mono({ fontSize: 12.5, color: C.acid }));
    num(s, 5);
  }

  // 6 趋势三 脑机接口
  {
    const s = slide(); head(s, 'MODULE 04 / TREND_GAMMA', '趋势三：脑机接口接入主网');
    s.addShape(pptx.ShapeType.line, { x: 1.1, y: 2.15, w: 11.1, h: 0, line: { color: C.acid, width: 2 } });
    const nodes = [
      ['2024', '首个人体植入', '侵入式芯片帮助瘫痪患者用意念控制光标，带宽约 10 bit/s。'],
      ['2029', '半侵入式普及', '血管内电极无需开颅，医疗适应症扩展到抑郁与癫痫，全球植入破 10 万例。'],
      ['2034', '消费级头环', '非侵入式设备带宽突破 100 bit/s，「意念打字」速度首次超过手机键盘。'],
      ['2038', '神经直连协议', 'NTP 协议标准化：大脑成为网络的合法终端节点，今夜我们站在前夜。'],
    ];
    nodes.forEach(([yr, t, d], i) => {
      const x = 0.75 + i * 3.05;
      s.addShape(pptx.ShapeType.diamond, { x: x + 1.25, y: 2.02, w: 0.26, h: 0.26, fill: { color: i === 3 ? C.mag : i === 1 ? C.cyan : C.acid } });
      card(s, x, 2.55, 2.8, 2.95);
      txt(s, yr, x + 0.25, 2.75, 1.2, 0.4, mono({ fontSize: 15, bold: true, color: i === 3 ? C.mag : i === 1 ? C.cyan : C.acid }));
      txt(s, t, x + 0.25, 3.2, 2.3, 0.42, { fontSize: 14.5, bold: true });
      txt(s, d, x + 0.25, 3.7, 2.3, 1.65, { fontSize: 10.5, color: C.muted, valign: 'top' });
    });
    s.addShape(pptx.ShapeType.rect, { x: 0.75, y: 5.85, w: 0.06, h: 0.7, fill: { color: C.mag } });
    card(s, 0.81, 5.85, 11.74, 0.7, '1E0D16');
    txt(s, '>> 注意：带宽每提升一个数量级，「自我」的边界就模糊一分。这是本世纪最后的硬件革命。', 1.1, 5.98, 11.2, 0.45, mono({ fontSize: 13.5, color: C.mag }));
    num(s, 6);
  }

  // 7 2049 场景推演
  {
    const s = slide(); head(s, 'MODULE 05 / SIMULATION_2049', '场景推演：2049 年的普通一天');
    const scenes = [
      ['07:00 // 晨间', '醒来即同步', '睡眠期 Agent 已处理 214 条信息，神经头环用 90 秒把「昨夜世界」以梦境回放的形式写入记忆。你睁眼，世界已就绪。', '▮ DATA_SYNC: COMPLETE'],
      ['14:00 // 工作', '与三个自己协作', '你的数字分身同时出席三场会议，本体只做最终裁决。「上班」变成监督一组自己的副本，产出按注意力计费。', '▮ INSTANCE: 3_ACTIVE'],
      ['23:30 // 睡眠', '梦境也要签名', '睡前你拒绝了两条品牌植入梦境的广告推送。脑数据加密器开始夜间巡检 —— 意识，是最后一块私人领地。', '▮ FIREWALL: ENGAGED'],
    ];
    scenes.forEach(([time, t, d, foot], i) => {
      const x = 0.75 + i * 4.05;
      card(s, x, 1.9, 3.8, 4.4);
      accBar(s, x, 1.9, 3.8, [C.cyan, C.acid, C.mag][i]);
      txt(s, time, x + 0.3, 2.15, 3.2, 0.35, mono({ fontSize: 11, color: C.cyan, charSpacing: 2 }));
      s.addShape(pptx.ShapeType.line, { x: x + 0.3, y: 2.6, w: 3.2, h: 0, line: { color: C.line, width: 1, dashType: 'dash' } });
      txt(s, t, x + 0.3, 2.8, 3.2, 0.5, { fontSize: 17, bold: true, color: C.acid });
      txt(s, d, x + 0.3, 3.45, 3.2, 1.9, { fontSize: 11.5, color: C.muted, valign: 'top' });
      txt(s, foot, x + 0.3, 5.6, 3.2, 0.4, mono({ fontSize: 10.5, color: C.mag, charSpacing: 1 }));
    });
    num(s, 7);
  }

  // 8 风险与伦理
  {
    const s = slide(); head(s, 'MODULE 06 / RISK_PROTOCOL', '⚠ 风险与伦理：红色清单', C.mag);
    const risks = [
      ['WARN_01', '认知鸿沟', '接入者与未接入者之间的能力差距，将超过识字与不识字。新的不平等以神经带宽计量。', 'CRITICAL', true],
      ['WARN_02', '脑数据主权', '梦境、记忆与欲望成为可采集资源。立法速度落后采集速度整整一个时代。', 'CRITICAL', true],
      ['WARN_03', '决策外包成瘾', '当 Agent 每天替你完成 312 次决策，「自由意志」退化成一个需要主动锻炼的肌肉。', 'SEVERE', false],
      ['WARN_04', '现实层污染', '空间计算让每个人看到不同的世界。共享现实解体，社会共识的编译成本指数级上升。', 'SEVERE', false],
    ];
    risks.forEach(([code, t, d, lv, high], i) => {
      const y = 1.85 + i * 1.18;
      card(s, 0.75, y, 11.8, 1.0, '16101A', '4A1E33');
      txt(s, code, 1.0, y + 0.3, 1.6, 0.4, mono({ fontSize: 13, bold: true, color: C.mag }));
      txt(s, t, 2.7, y + 0.12, 4.0, 0.4, { fontSize: 15, bold: true });
      txt(s, d, 2.7, y + 0.52, 7.6, 0.42, { fontSize: 11, color: C.muted });
      if (high) {
        s.addShape(pptx.ShapeType.rect, { x: 10.9, y: y + 0.3, w: 1.4, h: 0.4, fill: { color: C.mag } });
        txt(s, lv, 10.9, y + 0.3, 1.4, 0.4, mono({ fontSize: 10, bold: true, color: '0A0A0F', align: 'center' }));
      } else {
        s.addShape(pptx.ShapeType.rect, { x: 10.9, y: y + 0.3, w: 1.4, h: 0.4, fill: { color: C.bg }, line: { color: C.mag, width: 1 } });
        txt(s, lv, 10.9, y + 0.3, 1.4, 0.4, mono({ fontSize: 10, bold: true, color: C.mag, align: 'center' }));
      }
    });
    num(s, 8);
  }

  // 9 行动清单（终端命令行）
  {
    const s = slide(); head(s, 'MODULE 07 / CALL_TO_ACTION', '我们能做什么：两条命令行');
    const terms = [
      ['dev@future: ~/builder', '// 如果你写代码', [
        ['$ run build_future --open', '→ 构建开放的协议，而不是新的围墙花园'],
        ['$ run audit_agent --ethics', '→ 给每个 Agent 植入可审计的伦理约束层'],
        ['$ run keep_human --in-loop', '→ 关键决策永远保留人类否决权'],
      ]],
      ['user@future: ~/life', '// 如果你只是普通人', [
        ['$ run own_data --encrypt', '→ 脑数据默认加密，授权一次只给一次'],
        ['$ run deep_focus --daily', '→ 每天留 1 小时无介质的深度思考'],
        ['$ run stay_curious --forever', '→ 保持学习：不被替代的从来不是岗位，而是好奇心'],
      ]],
    ];
    terms.forEach(([bar, title, cmds], ti) => {
      const x = 0.75 + ti * 6.05;
      card(s, x, 1.85, 5.75, 4.7);
      s.addShape(pptx.ShapeType.rect, { x, y: 1.85, w: 5.75, h: 0.5, fill: { color: '141C22' } });
      txt(s, '◆ ◆ ◆', x + 0.25, 1.92, 1.2, 0.35, mono({ fontSize: 8, color: C.muted }));
      txt(s, bar, x + 1.4, 1.92, 4.2, 0.35, mono({ fontSize: 10.5, color: C.muted }));
      txt(s, title, x + 0.3, 2.6, 5.1, 0.35, mono({ fontSize: 11.5, color: C.muted }));
      cmds.forEach(([cmd, cmt], ci) => {
        const y = 3.05 + ci * 1.1;
        txt(s, cmd, x + 0.3, y, 5.2, 0.42, mono({ fontSize: 13.5, bold: true, color: C.ink }));
        txt(s, cmt, x + 0.55, y + 0.46, 5.0, 0.38, mono({ fontSize: 11, color: C.cyan }));
      });
    });
    num(s, 9);
  }

  // 10 尾页
  {
    const s = slide();
    horizon(s);
    txt(s, 'TRANSMISSION_FINAL', 0.75, 1.4, 11.8, 0.4, mono({ fontSize: 12, color: C.acid, charSpacing: 6, align: 'center' }));
    txt(s, '未来已来', 0.72, 2.05, 11.8, 1.2, mono({ fontSize: 50, bold: true, color: C.mag, align: 'center' }));
    txt(s, '未来已来', 0.78, 2.09, 11.8, 1.2, mono({ fontSize: 50, bold: true, color: C.cyan, align: 'center' }));
    txt(s, '未来已来', 0.75, 2.05, 11.8, 1.2, mono({ fontSize: 50, bold: true, color: C.ink, align: 'center' }));
    txt(s, '只是分布不均 —— 那就由我们来重新分布它。', 0.75, 3.35, 11.8, 0.5, mono({ fontSize: 16, color: C.muted, align: 'center' }));
    s.addShape(pptx.ShapeType.line, { x: 2.5, y: 4.3, w: 8.3, h: 0, line: { color: C.line, width: 1 } });
    [['演讲者', '雷骁 · 极客公园首席 futurist'], ['神经节点', 'leixiao@neural.geekpark.example'], ['公开频道', 'x-keynote.example/2077']].forEach(([k, v], i) => {
      txt(s, k, 2.3 + i * 3.4, 4.55, 3.2, 0.3, mono({ fontSize: 10.5, color: C.muted, align: 'center', charSpacing: 2 }));
      txt(s, v, 2.3 + i * 3.4, 4.9, 3.2, 0.4, mono({ fontSize: 12, bold: true, color: C.cyan, align: 'center' }));
    });
    txt(s, '▮ END_OF_TRANSMISSION ▮', 0.75, 6.0, 11.8, 0.5, mono({ fontSize: 16, color: C.mag, align: 'center', charSpacing: 4 }));
    num(s, 10);
  }

  return pptx;
}
