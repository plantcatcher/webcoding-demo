// 站点运营信息：团队、更新日志、路线图、FAQ、质量标准、系统状态。
// 集中放置，便于维护与后续接入 CMS。

export interface Member {
  name: string;
  role: string;
  initial: string;
  color: string;
  bio: string;
  focus: string[];
}

export const TEAM: Member[] = [
  {
    name: 'zayn',
    role: '核心维护成员',
    initial: 'Z',
    color: 'from-indigo-500 to-blue-500',
    bio: '参与 WebCoding 的日常维护，让每一个模板都能被认真对待。',
    focus: ['站点维护'],
  },
  {
    name: '板牙',
    role: '核心维护成员',
    initial: '板',
    color: 'from-cyan-500 to-teal-500',
    bio: '参与 WebCoding 的日常维护，关注模板质量与使用体验。',
    focus: ['站点维护'],
  },
  {
    name: '星球小捕手',
    role: '核心维护成员',
    initial: '星',
    color: 'from-rose-400 to-orange-400',
    bio: '参与 WebCoding 的日常维护，一起把好模板分享给更多人。',
    focus: ['站点维护'],
  },
  {
    name: '志安',
    role: '核心维护成员',
    initial: '志',
    color: 'from-violet-500 to-fuchsia-500',
    bio: '参与 WebCoding 的日常维护，认真对待每一次内容更新。',
    focus: ['站点维护'],
  },
];

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  summary: string;
  changes: { type: '新增' | '改进' | '修复'; text: string }[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: 'v2.8.0',
    date: '2026-12-04',
    title: '模板总数达 92 个，生活服务与物联网场景补齐',
    summary: '智能家居、花艺、剧社、环保回收、中医馆五类生活服务，充电站与智慧农场两块运营仪表盘，露营租赁、法律咨询、独立乐队三站同步上线。',
    changes: [
      { type: '新增', text: '栖屋 · 智能家居：纯 CSS 房屋剖面场景切换、能耗滑杆实时统计' },
      { type: '新增', text: '花叙 · 花艺工作室：CSS 花束插画、造型搭配器联动价格、购物车' },
      { type: '新增', text: '码头剧社：复古海报风、舞台幕布开合、剧目轮播与角色翻转' },
      { type: '新增', text: '绿循 · 城市回收：SVG 垃圾拖拽分类、积分计算器与回收点联动' },
      { type: '新增', text: '本草堂 · 中医馆：体质问卷出报告、SVG 穴位点击、预约挂号' },
      { type: '新增', text: '脉冲充电运营中心：站点地图脉冲光点、桩位联动仪表盘、峰谷电价试算' },
      { type: '新增', text: '野行营地：CSS 帐篷篝火场景、装备清单与档期日历联动预订' },
      { type: '新增', text: '知衡法律工作室：业务联动费用估算、案例筛选、咨询预约表单' },
      { type: '新增', text: '知田智慧农场：SVG 大棚剖面、传感器曲线、灌溉阀门控制' },
      { type: '新增', text: '潮汐电台 · 独立乐队：CSS 黑胶旋转、模拟播放器、巡演城市筛选' },
    ],
  },
  {
    version: 'v2.7.0',
    date: '2026-12-04',
    title: '模板总数达 82 个，生活服务与数据场景再补齐',
    summary: '儿童医疗、瑜伽、烘焙、公益、书店、音乐节六类生活场景，以及开发者、摄影两类作品集与航空、健身两块数据仪表盘同步上线。',
    changes: [
      { type: '新增', text: '小彩虹 · 儿童成长中心：纯 CSS 彩虹小人、心情云朵看板、月龄成长刻度尺' },
      { type: '新增', text: 'Bloom 盛开瑜伽：八瓣莲花呼吸动画、4-7-8 呼吸练习器、课程筛选预约' },
      { type: '新增', text: '麦秋手作烘焙：纯 CSS 可颂与烤箱、出炉倒计时补货、完整购物车抽屉' },
      { type: '新增', text: '阿舟 · 独立开发者作品集：终端打字机、作品详情弹层、精力分配环形图' },
      { type: '新增', text: '回声谷音乐节：CSS 舞台灯光与跳跃人群、三天阵容切换、模拟播放器' },
      { type: '新增', text: '云途航空运行中心：SVG 航线飞行光点、准点率趋势、值机进度实时刷新' },
      { type: '新增', text: '萤火计划公益众筹：动态进度环与捐赠流、透明账本、捐赠档位联动' },
      { type: '新增', text: '翻页书店：CSS 书架与翻开的书、SVG 四店地图联动、借阅卡办理' },
      { type: '新增', text: '脉冲健身仪表盘：力量雷达、12 周打卡热力图、课程预约与 BMI 联动' },
      { type: '新增', text: '林屿摄影作品集：CSS 单反相机与快门闪白、作品灯箱、约拍表单' },
    ],
  },
  {
    version: 'v2.6.0',
    date: '2026-12-03',
    title: '模板总数达 72 个，行业覆盖基本完整',
    summary: '物流/物业/校园三套仪表盘上线，婚纱摄影、宠物、茶饮、口腔四大刚需行业落地页补齐，电商/作品集/博客再扩军。',
    changes: [
      { type: '新增', text: '疾风 · 物流配送监控台：SVG 配送地图包裹流动、实时运单流联动 KPI' },
      { type: '新增', text: '悦邻 · 物业管理看板：工单接单办结交互、巡检日历、缴费趋势' },
      { type: '新增', text: '博雅 · 校园教务仪表盘：整周课程表弹卡、待办审批实时状态' },
      { type: '新增', text: '白纱纪 · 婚纱摄影：飘落花瓣雨、可翻页档期日历、客片风格筛选' },
      { type: '新增', text: '爪爪 · 宠物生活馆：纯 CSS 橘猫眨眼摆尾、寄养房实时余位、三级联动估价' },
      { type: '新增', text: '茶浪 · 新中式茶饮：奶茶杯 hover 换装、门店排队流水线看板' },
      { type: '新增', text: '皓齿 · 口腔诊所：种植牙 SVG 五步剖面、美白前后滑杆、三级联动挂号' },
      { type: '新增', text: '一盏 · 手作茶器电商：6 种器型 × 釉色变体纯 CSS 系统、完整购物车' },
      { type: '新增', text: '方糖 · UI/UX 工作室：报价计算器四路联动、案例三阶段过程展示' },
      { type: '新增', text: '远行笔记 · 旅行博客：20 省 SVG 足迹地图联动筛选、山峦视差' },
    ],
  },
  {
    version: 'v2.5.0',
    date: '2026-12-03',
    title: '网页模板达 33 个，仪表盘品类大扩充',
    summary: '新增 3 套数据仪表盘与 7 套行业落地页/电商/作品集/博客模板，覆盖生鲜电商、连锁餐饮、少儿编程、健身房等刚需场景。',
    changes: [
      { type: '新增', text: '鲜丰 · 生鲜电商运营看板：实时订单流联动 KPI、双线图十字线、环形图悬停聚焦' },
      { type: '新增', text: '星云 · SaaS 产品指标仪表盘：MRR 面积图分段切换、增长漏斗、客户表格搜索筛选' },
      { type: '新增', text: '山房 · 连锁餐饮门店经营看板：多门店数据全套联动、客流热力图、差评关键词云' },
      { type: '新增', text: '蜀味堂 · 川湘菜馆落地页：纯 CSS 牛油火锅插画、菜单分类价格表、订座校验' },
      { type: '新增', text: '云栖 · 山间民宿落地页：分层山峦鼠标视差、周末价格实时估算、房型场景画' },
      { type: '新增', text: '星火编程 · 少儿编程培训落地页：代码打字机演示、年龄段课程 tab、试听预约' },
      { type: '新增', text: '铁馆 FITLAB · 健身房落地页：纯 CSS 杠铃动画、BMI 仪表盘、打卡热力图' },
      { type: '新增', text: '果然鲜 · 水果生鲜电商：11 种纯 CSS 水果、完整购物车与三步结算、秒杀倒计时' },
      { type: '新增', text: '筑间 · 建筑事务所作品集：惯性跟随光标、杂志式错落网格、详情抽屉' },
      { type: '新增', text: '巷子深 · 美食探店博客：三轴雷达评分图、纯 CSS 美食地图与榜单联动' },
    ],
  },
  {
    version: 'v2.4.0',
    date: '2026-12-03',
    title: '模板搜索与风格筛选上线',
    summary: '52 个模板不再难逛：支持关键词搜索与 16 种视觉风格筛选。',
    changes: [
      { type: '新增', text: '模板页搜索框：按名称、描述、标签实时匹配，支持一键清空' },
      { type: '新增', text: '按风格筛选：商务/学术/中式/侘寂/霓虹/复古/几何构成等 16 种风格大类' },
      { type: '新增', text: '类型、分类、风格、搜索四个维度可自由组合，无结果时一键重置' },
    ],
  },
  {
    version: 'v2.3.0',
    date: '2026-12-03',
    title: 'PPT 模板达 30 套，设计史经典三流派',
    summary: '包豪斯、孟菲斯、装饰艺术——三个设计史上的经典流派齐聚画廊。',
    changes: [
      { type: '新增', text: '包豪斯风工作坊介绍：红黄蓝三原色 + 圆三角方基本形构成，10 页构成主义版式' },
      { type: '新增', text: '孟菲斯风创意工作室：糖果五色 + 黑色粗轮廓 + 水磨石纹理，10 页视觉轰炸版式' },
      { type: '新增', text: 'Art Deco 风颁奖典礼：墨绿黑 + 金色放射光线 + 阶梯边框，10 页盖茨比奢华版式' },
    ],
  },
  {
    version: 'v2.2.0',
    date: '2026-12-03',
    title: 'PPT 模板达 27 套，侘寂/图鉴/黑色电影',
    summary: '风格化系列第三批：日式侘寂品牌手册、植物图鉴科普、黑色电影剧本推介。',
    changes: [
      { type: '新增', text: '侘寂风茶室品牌手册：大地色系 + enso 圆相 + 不对称拙朴留白，10 页品牌规范版式' },
      { type: '新增', text: '植物图鉴风科普讲座：拉丁学名 + 标本采集签 + 纯 CSS 叶片手绘，10 页博物学版式' },
      { type: '新增', text: '黑色电影风剧本推介：百叶窗光影 + 打字机纸页 + 标准剧本格式，10 页 noir 版式' },
    ],
  },
  {
    version: 'v2.1.0',
    date: '2026-12-03',
    title: 'PPT 模板达 24 套，风格化系列再扩三套',
    summary: '复古报纸、像素游戏、蒸汽波三种全新视觉语言，覆盖复古怀旧与亚文化审美。',
    changes: [
      { type: '新增', text: '复古报纸风年度回顾：做旧纸底 + 多栏排版 + 首字下沉，10 页老报纸印刷感版式' },
      { type: '新增', text: '像素游戏风立项汇报：box-shadow 像素画 + HP 条 + FC 菜单，10 页 8-bit 红白机版式' },
      { type: '新增', text: '蒸汽波风音乐企划：条纹落日 + 网格地平线 + Win95 弹窗，10 页复古未来主义版式' },
    ],
  },
  {
    version: 'v2.0.0',
    date: '2026-12-03',
    title: 'PPT 模板突破 20 套，新增风格化系列',
    summary: '首批按视觉风格而非场景设计的模板：宋式水墨、赛博朋克、极简黑白，同一场景从此有多种审美可选。',
    changes: [
      { type: '新增', text: '中国风文化讲座：宣纸底 + 竖排书法 + 朱砂印章 + 纯 CSS 远山博山炉，10 页宋式美学版式' },
      { type: '新增', text: '赛博朋克科技演讲：glitch 故障字 + 扫描线 + 终端 HUD 元素，10 页硬核未来风版式' },
      { type: '新增', text: '极简黑白设计分享：瑞士国际主义网格排版，零彩色零圆角零阴影的极端克制，10 页版式' },
    ],
  },
  {
    version: 'v1.9.0',
    date: '2026-12-03',
    title: 'PPT 模板扩充至 18 套',
    summary: '新增医疗护理、K12 课件、创业大赛三套演示文稿，行业场景覆盖更全面。',
    changes: [
      { type: '新增', text: '医疗护理质量汇报：医疗洁净风，含不良事件鱼骨图、满意度趋势、PDCA 计划等 10 页版式' },
      { type: '新增', text: 'K12 教学课件：童趣课堂风，含米字格生字卡、课文解析、课堂互动任务卡等 10 页版式' },
      { type: '新增', text: '创业大赛路演：青春活力撞色风，含循环模式图、试运营数据、融资规划等 10 页版式' },
    ],
  },
  {
    version: 'v1.8.0',
    date: '2026-12-03',
    title: 'PPT 模板扩充至 15 套',
    summary: '新增开题报告、活动策划、竞标提案三套演示文稿，学术与商务场景进一步补全。',
    changes: [
      { type: '新增', text: '开题报告：清爽学术蓝白风，含研究现状时间线、技术路线图、16 周甘特图等 10 页版式' },
      { type: '新增', text: '活动策划：夜幕霓虹音乐节风，含场地俯视图、三日阵容、招商权益对比等 10 页版式' },
      { type: '新增', text: '竞标提案：高端咨询公司风，含需求洞察、核心策略、案例背书、分阶段报价等 10 页版式' },
    ],
  },
  {
    version: 'v1.7.0',
    date: '2026-12-03',
    title: 'PPT 模板扩充至 12 套',
    summary: '新增政务汇报、投资研究、项目复盘三套演示文稿，覆盖体制内外高频汇报场景。',
    changes: [
      { type: '新增', text: '政务工作汇报：庄重红金风，含指标总览、民生保障、营商环境、季度部署等 10 页版式' },
      { type: '新增', text: '投资研究报告：白底数据密排金融研报风，含技术路线对比、产业链拆解、盈利预测等 10 页版式' },
      { type: '新增', text: '项目复盘：工程蓝图 blueprint 风，含双轨甘特图、踩坑分析、SOP 沉淀等 10 页版式' },
    ],
  },
  {
    version: 'v1.6.0',
    date: '2026-12-02',
    title: 'PPT 模板扩充至 9 套',
    summary: '新增产品发布会、年终总结、企业培训三套演示文稿，覆盖更多高频办公场景。',
    changes: [
      { type: '新增', text: '产品发布会：纯黑极简大字科技风，含产品亮相、参数对比、价格公布等 10 页版式' },
      { type: '新增', text: '年终总结：暖色 editorial 杂志风个人述职，含年度概览、项目深读、技能成长等 10 页版式' },
      { type: '新增', text: '企业培训：清新教学卡片风内训课件，含沟通模型、场景演练、课堂练习等 10 页版式' },
    ],
  },
  {
    version: 'v1.5.0',
    date: '2026-12-02',
    title: '新增 3 套演示文稿模板',
    summary: '覆盖季度汇报、毕业答辩、营销方案三大高频场景，PPT 模板数量翻倍至 6 套。',
    changes: [
      { type: '新增', text: '季度工作汇报：明亮商务蓝白风，含 KPI 卡、OKR、风险预警等 10 页版式' },
      { type: '新增', text: '毕业论文答辩：学术墨绿衬线风，含文献综述表、技术路线图、实验图表等 10 页版式' },
      { type: '新增', text: '品牌营销方案：珊瑚粉+明黄杂志风，含传播节奏、渠道矩阵、预算分配等 10 页版式' },
      { type: '改进', text: '三套模板均支持在线预览、ZIP 下载、可编辑 PPTX 下载与 AI 复刻提示词' },
    ],
  },
  {
    version: 'v1.4.2',
    date: '2026-12-02',
    title: 'PPTX 支持放映动画',
    summary: '下载的 PPTX 内置页面淡入切换与元素级联入场动画，放映体验向网页版看齐。',
    changes: [
      { type: '新增', text: 'PPTX 每页之间自动淡入切换（PowerPoint / WPS 均支持）' },
      { type: '新增', text: '元素按绘制顺序级联淡入，点击一次即可自动播放整页' },
      { type: '改进', text: '所有动画为标准 PowerPoint 格式，元素仍可在 WPS 中自由编辑' },
    ],
  },
  {
    version: 'v1.4.1',
    date: '2026-12-02',
    title: 'PPT 模板支持 PPTX 下载',
    summary: '三套演示文稿新增可编辑的 PowerPoint 文件，可直接用 WPS / PowerPoint 修改。',
    changes: [
      { type: '新增', text: '每套 PPT 模板提供「下载 PPTX」按钮，文件为原生可编辑格式' },
      { type: '改进', text: 'PPT 详情页同时保留网页版 ZIP 下载，满足不同使用场景' },
      { type: '改进', text: '文档与 FAQ 补充说明 PPTX 与网页版的区别' },
    ],
  },
  {
    version: 'v1.4.0',
    date: '2026-12-02',
    title: '演示文稿模板上线',
    summary: '新增演示文稿品类，首批 3 套可交互浏览器版幻灯片。',
    changes: [
      { type: '新增', text: '融资路演、设计作品集、公开课课件 3 套 PPT 模板' },
      { type: '新增', text: '幻灯片支持键盘翻页、点击翻页、总览跳页与进度指示' },
      { type: '新增', text: '模板列表支持网页 / PPT 类型筛选' },
    ],
  },
  {
    version: 'v1.3.0',
    date: '2026-12-02',
    title: '模板数量突破 20 个',
    summary: '补齐航班监控、咖啡馆点单、播客、课程等高频场景。',
    changes: [
      { type: '新增', text: '新增 6 个场景化模板，覆盖生活服务与内容创作' },
      { type: '改进', text: '封面生成脚本统一为 1200×750，兼作社交分享图' },
    ],
  },
  {
    version: 'v1.2.0',
    date: '2026-11-28',
    title: '站点信任体系完善',
    summary: '公开团队、更新日志、质量标准、路线图与服务状态。',
    changes: [
      { type: '新增', text: '团队介绍、更新日志、文档中心、FAQ 页面' },
      { type: '新增', text: '质量承诺与公开路线图' },
      { type: '改进', text: '统一全站导航与页脚信息架构' },
    ],
  },
  {
    version: 'v1.1.0',
    date: '2026-11-28',
    title: '模板交付流程升级',
    summary: '每个模板同时提供 ZIP 下载与 AI 复刻提示词。',
    changes: [
      { type: '新增', text: '一键复制 AI 提示词，支持 Claude / ChatGPT 复刻' },
      { type: '新增', text: 'ZIP 自动打包，排除元数据与封面文件' },
      { type: '修复', text: '预览 iframe 在移动端宽度溢出的问题' },
    ],
  },
  {
    version: 'v1.0.0',
    date: '2026-11-28',
    title: 'WebCoding 正式上线',
    summary: '一个全部免费、可预览、可下载的网页模板画廊。',
    changes: [{ type: '新增', text: '首批 8 个模板、分类浏览、在线预览与 GitHub 源码' }],
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ: FaqItem[] = [
  {
    q: 'WebCoding 真的完全免费吗？',
    a: '是的。所有模板都可以免费在线预览、下载 ZIP 并使用，无需注册、无需付费。模板默认以 MIT 协议发布，允许修改和商用，无需署名。',
  },
  {
    q: '下载的 ZIP 里有什么？',
    a: '网页模板包含 index.html / style.css / app.js（部分模板文件略有差异），解压后双击 index.html 即可打开。PPT 模板包含可翻页的浏览器版幻灯片源码，所有素材均内置，不需要构建工具。',
  },
  {
    q: 'AI 复刻提示词怎么用？',
    a: '在模板详情页点「复制提示词」，粘贴到 Claude、ChatGPT 或其他 AI 编程工具，再补充你的品牌色、文案和行业信息，AI 就能生成一份同风格的新代码。',
  },
  {
    q: '这些模板可以在商业项目中使用吗？',
    a: '可以。模板默认采用 MIT 许可，可用于商业项目。少数模板若目录内有单独 LICENSE 说明，以该说明为准。模板中的文案与品牌名为演示用途，请替换为你自己的内容。',
  },
  {
    q: 'PPT 模板能在 PowerPoint / WPS 里编辑吗？',
    a: '可以。每套 PPT 模板的详情页都提供「下载 PPTX」按钮，下载的文件是标准 PowerPoint 格式，可直接用 PowerPoint、WPS 打开并修改文字、形状和配色。排版和配色与网页预览一致，并内置页面淡入切换与元素级联入场动画——放映时点击一次，全页元素自动依次淡入。网页版的互动答题和光效属于网页专属，如需这些效果请下载网页版 ZIP。',
  },
  {
    q: '如何提交自己的模板？',
    a: '在 GitHub 仓库按 _template 目录规范创建模板，填好 meta.json 后提交 Pull Request。我们通过质量清单审核后即会发布，详见文档中心的「提交模板」章节。',
  },
  {
    q: '模板多久更新一次？',
    a: '我们保持每周至少一次内容更新，通常在周末发布。具体节奏可查看更新日志与公开路线图。',
  },
];

export interface QualityItem {
  title: string;
  description: string;
  icon: string;
  checks: string[];
}

export const QUALITY: QualityItem[] = [
  {
    title: '零依赖可运行',
    icon: '⚙️',
    description: '每个模板都必须能独立运行，不依赖构建工具或私有 CDN。',
    checks: ['双击 HTML 即可预览', '除字体外无外部资源', '构建脚本自动校验'],
  },
  {
    title: '全设备适配',
    icon: '📐',
    description: '从 375px 手机到 4K 桌面，布局不能破版。',
    checks: ['375px 起不破版', '主流断点手动检查', '触控与键盘均可用'],
  },
  {
    title: '细节与可访问性',
    icon: '🔍',
    description: '视觉经得起放大细看，交互对所有人都友好。',
    checks: ['语义化 HTML 结构', '键盘可达与焦点可见', '尊重减少动态效果偏好'],
  },
  {
    title: '文档与可复刻性',
    icon: '📝',
    description: '模板不只可用，还要能被 AI 和人类读懂、改得动。',
    checks: ['完整 AI 复刻提示词', '清晰的文件结构', '真实场景文案'],
  },
];

export interface RoadmapItem {
  quarter: string;
  status: 'done' | 'active' | 'soon' | 'later';
  title: string;
  items: string[];
}

export const ROADMAP: RoadmapItem[] = [
  {
    quarter: '2026 Q3',
    status: 'done',
    title: '打好地基',
    items: ['模板注册表与自动构建', '在线预览与 ZIP 下载', 'AI 提示词一键复制'],
  },
  {
    quarter: '2026 Q4',
    status: 'active',
    title: '内容扩容与信任建设',
    items: ['模板突破 20 个', '演示文稿品类上线', '文档、团队、质量与状态页公开'],
  },
  {
    quarter: '2027 Q1',
    status: 'soon',
    title: '更聪明的发现方式',
    items: ['关键词与标签搜索', '按颜色 / 场景筛选', '模板收藏夹'],
  },
  {
    quarter: '2027 Q2',
    status: 'later',
    title: '社区共创',
    items: ['用户投稿与评分', '模板使用案例墙', '社区模板的 PPTX 打包支持'],
  },
];

export interface Service {
  name: string;
  status: 'operational' | 'degraded' | 'maintenance';
  uptime: string;
  note: string;
}

export const SERVICES: Service[] = [
  { name: '网站与页面访问', status: 'operational', uptime: '99.98%', note: '全球 CDN 加速' },
  { name: '模板在线预览', status: 'operational', uptime: '99.95%', note: '静态 iframe 沙箱' },
  { name: 'ZIP 下载服务', status: 'operational', uptime: '100%', note: '静态文件直出' },
  { name: '构建与发布管线', status: 'operational', uptime: '99.9%', note: '每次提交自动构建' },
];

export const HOSTING = {
  provider: '静态托管 + CDN',
  region: '全球边缘节点',
  build: 'Astro 静态生成',
  updated: '2026-12-02',
};
