import { getAllTemplates } from './templates';

// Editorial order: the first three examples also illustrate the collection index.
export const topics = [
  {
    slug: 'saas',
    items: ['ai-saas-landing', 'teamflow-saas', 'pulse-landing', 'saas-pricing', 'nebula-saas-metrics'],
    related: ['dashboards', 'business-ppt'],
    zh: { name: 'AI 与 SaaS 产品网站模板', intro: '从 AI 产品首屏到订阅定价和指标看板，按用户了解、试用、付费的顺序挑选页面。', tip: '做新产品官网，先看灵犀的功能分区；已经有官网、只缺套餐对比，就从灯塔定价页开始。替换价格时同步检查年付与月付。' },
    en: { name: 'AI and SaaS website templates', intro: 'Explore product demos, subscription pricing and metrics dashboards for different stages of a software launch.', tip: 'Start with Lingxi for a feature tour or use the standalone pricing page to compare plans. Check monthly and annual totals after editing rates.' },
  },
  {
    slug: 'dashboards',
    items: ['metro-pulse', 'restaurant-chain-dash', 'swift-logistics-dash', 'hotel-ops', 'freshmart-dashboard', 'skyline-dashboard', 'farm-sense', 'charge-pulse'],
    related: ['saas', 'restaurants'],
    zh: { name: '运营数据可视化看板模板', intro: '对比轨交、物流、餐饮、酒店和零售看板，选择适合监控异常或复盘经营趋势的布局。', tip: '值班大屏优先看轨交与航班页，经营周会先看餐饮与酒店页。接入真实数据前，先用空值、零值和超长门店名测试布局。' },
    en: { name: 'Operations dashboard templates', intro: 'Compare monitoring and reporting layouts for transit, logistics, food service, hospitality and retail.', tip: 'Try the transit and flight views for live monitoring or the hotel and restaurant layouts for weekly reviews. Test missing values and long labels before connecting data.' },
  },
  {
    slug: 'business-ppt',
    items: ['quarterly-report', 'project-retro', 'pitch-deck', 'annual-review', 'marketing-proposal', 'bid-proposal', 'invest-report', 'medical-report'],
    related: ['teaching-ppt', 'creative-ppt'],
    zh: { name: '商务汇报与项目复盘 PPT 模板', intro: '季度经营、个人述职、项目复盘和融资提案，按听众和汇报目的挑选可编辑演示文稿。', tip: '向管理层汇报时先展示结论和需要拍板的问题；团队复盘则保留时间线和行动项。替换图表时记得同步修改单位与统计周期。' },
    en: { name: 'Business report and project review PowerPoint templates', intro: 'Editable decks for quarterly results, personal reviews, team retrospectives and funding pitches.', tip: 'Lead with decisions for executives. Keep the timeline and action items for team reviews. Check reporting periods and units when replacing charts.' },
  },
  {
    slug: 'education',
    items: ['kids-code-academy', 'course-market', 'learn-hub', 'tutor-match', 'course-studio', 'edu-spark', 'campus-admin-dash', 'bandpath'],
    related: ['teaching-ppt', 'online-stores'],
    zh: { name: '在线教育与培训网站模板', intro: '从编程试听课、家教匹配到课程商城和学习进度，分别查看招生端和学员端的设计。', tip: '只收集试听意向，选带预约入口的招生页；需要比较多门课，选课程商城。正式招生前请配置表单接收端并验证提交结果。' },
    en: { name: 'Online education website templates', intro: 'Compare coding school enrollment, tutor discovery, course catalogs and student progress pages.', tip: 'Pick a trial booking page for leads or the course store for a multi-course catalog. Connect and test a form endpoint before accepting applications.' },
  },
  {
    slug: 'online-stores',
    items: ['berry-fresh', 'teacraft-shop', 'kaboom-box', 'qiwu-store', 'milkmoon-baby', 'paw-paws-store', 'flower-note', 'nianhuo-store'],
    related: ['restaurants', 'pets'],
    zh: { name: '电商独立站与商品页模板', intro: '浏览生鲜、家居、礼品和订阅盒商店，比较商品筛选、规格选择和购物袋交互。', tip: '单品展示先看婴幼儿洗护页，自选组合看零食盲盒。下载后先用缺货和多规格商品测试购物袋；演示结算不等于真实支付。' },
    en: { name: 'Online store and product page templates', intro: 'Browse groceries, homeware, gift shops and subscription boxes to compare filters, variants and shopping bags.', tip: 'Try the baby care page for a single product or the snack box for bundles. Test sold-out variants and connect a payment service before taking orders.' },
  },
  {
    slug: 'portfolios',
    items: ['minimal-portfolio', 'lens-story', 'indie-maker', 'dev-resume', 'photography-portfolio', 'studio-folio', 'ux-studio-portfolio', 'arch-atelier'],
    related: ['creative-ppt', 'weddings'],
    zh: { name: '个人简历与作品集网站模板', intro: '开发者简历、摄影画廊和设计工作室案例集，分别突出经历、视觉作品与项目过程。', tip: '投递岗位时先放与职位相关的两个项目，写清个人贡献；摄影集先用一张横图和一张竖图测试手机上的裁切。' },
    en: { name: 'Resume and portfolio website templates', intro: 'Choose between developer resumes, photography galleries and case studies for design studios.', tip: 'For job applications, open with two relevant projects and explain your contribution. For galleries, test mobile cropping with both portrait and landscape photos.' },
  },
  {
    slug: 'restaurants',
    items: ['sichuan-restaurant', 'cafe-roastery', 'chef-at-home', 'momo-play', 'bakery-atelier', 'teawave-brand', 'restaurant-chain-dash'],
    related: ['online-stores', 'dashboards'],
    zh: { name: '餐厅与咖啡店网站模板', intro: '比较餐馆菜单、咖啡点单、私厨预约和连锁门店看板，覆盖顾客到店前后的不同需求。', tip: '堂食门店把地址和营业时间放在菜单附近；私厨服务先列人数、服务范围和报价。上线前用手机走一遍预约流程。' },
    en: { name: 'Restaurant and cafe website templates', intro: 'Explore menus, coffee ordering, private chef bookings and reporting for multi-location restaurants.', tip: 'Keep hours and directions near dine-in menus. For private dining, show party size, service area and pricing before the booking form.' },
  },
  {
    slug: 'travel',
    items: ['wander-journal', 'aurora-chaser', 'cloudstay-hotel', 'kitty-split', 'visa-horizon', 'camp-rent', 'wanderwise-travel'],
    related: ['restaurants', 'portfolios'],
    zh: { name: '旅行攻略与民宿网站模板', intro: '从游记、目的地指南到民宿展示和同行分账，按出行前、中、后的任务挑选页面。', tip: '用游记模板讲路线，用民宿页展示房型。签证、天气和费用均按演示内容处理，发布时标明数据来源和更新时间。' },
    en: { name: 'Travel guide and accommodation website templates', intro: 'Find trip journals, destination guides, lodging pages and expense splitters for group travel.', tip: 'Use a journal for an itinerary and the hotel page for room options. Replace sample weather, visa and cost data with dated, verified information.' },
  },
  {
    slug: 'pets',
    items: ['paw-adopt', 'pet-boarding', 'pet-health-record', 'paw-match', 'paw-paws-store', 'pawpet-store'],
    related: ['online-stores', 'dashboards'],
    zh: { name: '宠物领养与服务网站模板', intro: '从领养问卷、寄养选房到健康记录和用品商店，比较公益与商业服务的入口。', tip: '领养问卷适合帮助访客了解照护需求，不能替代人工审核。寄养页优先核对入住日期、房型和总价的联动。' },
    en: { name: 'Pet adoption and service website templates', intro: 'Compare adoption quizzes, boarding reservations, health records and supply stores.', tip: 'Use the quiz to explain care needs, not to replace adoption review. For boarding, check room availability and totals as dates change.' },
  },
  {
    slug: 'weddings',
    items: ['vow-invite', 'bridal-planner', 'wedding-photography', 'golden-banquet', 'everafter-studio'],
    related: ['portfolios', 'restaurants'],
    zh: { name: '婚礼邀请函与婚庆网站模板', intro: '新人可以挑选电子请柬和备婚清单，摄影工作室与酒店可以参考婚纱展示和婚宴预订。', tip: '发送请柬前在手机上核对日期、地址与地图链接。备婚清单适合自己使用，不要把宾客名单放在公开请柬里。' },
    en: { name: 'Wedding invitation and planning website templates', intro: 'Explore digital invitations and planning checklists alongside photography studios and banquet venues.', tip: 'Check dates, directions and map links on a phone before sending invitations. Keep guest lists in the private planner, off the public invitation.' },
  },
  {
    slug: 'teaching-ppt',
    items: ['lesson-deck', 'k12-lesson', 'bauhaus-workshop', 'botanical-talk', 'training-course', 'chinese-ink'],
    related: ['education', 'creative-ppt'],
    zh: { name: '教学课件与培训 PPT 模板', intro: '从小学语文、气候公开课到设计工作坊与员工培训，按授课对象选择演示节奏。', tip: '先确定一个课堂问题，再选能放下例图和练习的版式。用投影设备测试字号；网页互动题导出后可改为口头提问。' },
    en: { name: 'Teaching and training PowerPoint templates', intro: 'Compare school lessons, climate talks, design workshops and employee training decks.', tip: 'Choose one classroom question and a layout with space for examples. Check type size on a projector and adapt web-only quizzes into spoken prompts.' },
  },
  {
    slug: 'creative-ppt',
    items: ['portfolio-deck', 'cyberpunk-tech', 'wabi-sabi', 'noir-film', 'vaporwave-album', 'minimal-talk', 'deco-awards'],
    related: ['portfolios', 'business-ppt'],
    zh: { name: '创意设计与作品展示 PPT 模板', intro: '在极简留白、赛博朋克、黑色电影与蒸汽波之间，挑选适合设计提案和作品展示的风格。', tip: '先替换一张代表作，再决定是否沿用模板配色。深色电影提案要测试投影暗部，作品集则优先保留图片比例。' },
    en: { name: 'Creative portfolio PowerPoint templates', intro: 'Compare minimalist, cyberpunk, film noir and vaporwave decks for design presentations and creative pitches.', tip: 'Insert a signature piece before committing to a palette. Test dark slides on a projector and preserve image proportions in portfolio layouts.' },
  },
];

export type Topic = typeof topics[number];

export function topicPaths() {
  const published = new Map(getAllTemplates().map(t => [t.slug, t]));
  const collections = topics.map(topic => ({
    ...topic,
    templates: topic.items.map(slug => {
      const template = published.get(slug);
      if (!template) throw new Error(`Missing published template: ${topic.slug}/${slug}`);
      return template;
    }),
  }));
  return [
    { params: { topic: undefined }, props: { collections } },
    ...collections.map(collection => ({ params: { topic: collection.slug }, props: { collection } })),
  ];
}
