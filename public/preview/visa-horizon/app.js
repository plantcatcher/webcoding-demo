/* ============ 免签地平线 VisaHorizon — app.js ============ */
(() => {
  "use strict";
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => [...(c || document).querySelectorAll(s)];

  /* ---------------- 目的地数据（示例数据，2025-2026 政策口径虚构演示） ---------------- */
  const POLICY_LABEL = { free: "免签", voa: "落地签", evisa: "电子签" };
  const REGION_LABEL = { sea: "东南亚", me: "中东", eu: "欧洲", af: "非洲", ca: "中亚", island: "海岛" };

  const DEST = [
    { id: "th", name: "泰国", en: "THAILAND", flag: "🇹🇭", policy: "free", stay: 30, region: "sea", scene: "beach", season: "11月-2月", flight: "直飞约4.5h", hot: 98, pin: [772, 236],
      tagline: "曼谷的夜市与清迈的清晨，一碗船面的距离。",
      policyNote: "持普通护照免签入境，单次停留不超过 30 天，180 天内累计不超过 90 天。入境需出示返程机票与酒店订单，边检偶发抽查每人 1 万泰铢等值现金。",
      itin: ["<b>D1-2 曼谷</b>：大皇宫 → 卧佛寺 → 湄南河夜游，凌晨的唐人街排档别错过", "<b>D3-4 清迈</b>：古城寺庙骑行、周日市集、大象保护营", "<b>D5-7 普吉或甲米</b>：跳岛浮潜，看安达曼海的日落"] },
    { id: "my", name: "马来西亚", en: "MALAYSIA", flag: "🇲🇾", policy: "free", stay: 30, region: "sea", scene: "city", season: "全年 · 避开11-1月东海岸雨季", flight: "直飞约6h", hot: 92, pin: [762, 262],
      tagline: "榴莲、骑楼与娘惹菜，华人面孔的异乡。",
      policyNote: "免签入境 30 天，需在入境前 3 天内在线填写 MDAC 电子入境卡（免费）。护照有效期 6 个月以上，东马沙巴、沙捞越入境需另行盖章。",
      itin: ["<b>D1-2 吉隆坡</b>：双子塔夜景、茨厂街、黑风洞", "<b>D3-4 槟城</b>：乔治市壁画街、升旗山、汕头街夜市", "<b>D5-6 兰卡威</b>：天空之桥、红树林、免税购物"] },
    { id: "sg", name: "新加坡", en: "SINGAPORE", flag: "🇸🇬", policy: "free", stay: 30, region: "sea", scene: "city", season: "全年 · 2-4月最佳", flight: "直飞约6h", hot: 90, pin: [770, 272],
      tagline: "花园城市，米其林小贩中心只要四新币。",
      policyNote: "免签 30 天，入境前 3 天内提交 SG Arrival Card。城市治理严格：口香糖、地铁进食、乱丢垃圾均有罚款，电子烟禁入。",
      itin: ["<b>D1 滨海湾</b>：鱼尾狮 → 金沙空中花园 → 滨海湾花园夜光秀", "<b>D2 老城</b>：牛车水、小印度、哈芝巷，麦士威熟食中心解决三餐", "<b>D3 圣淘沙</b>：环球影城或西乐索海滩二选一"] },
    { id: "id", name: "印度尼西亚", en: "INDONESIA", flag: "🇮🇩", policy: "voa", stay: 30, region: "sea", scene: "beach", season: "4-10月旱季", flight: "直飞约7h", hot: 88, pin: [782, 296],
      tagline: "巴厘岛之外，还有一万七千座岛。",
      policyNote: "落地签 50 万印尼盾（约 35 美元），停留 30 天可付费延期一次。雅加达、巴厘岛等主要口岸均可办理，亦支持提前在线申请 e-VOA 免去排队。",
      itin: ["<b>D1-3 巴厘岛</b>：乌布梯田、海神庙日落、乌鲁瓦图断崖", "<b>D4-5 佩尼达岛</b>：精灵坠崖、破碎沙滩浮潜", "<b>D6-7 日惹</b>：婆罗浮屠日出、普兰巴南"] },
    { id: "vn", name: "越南", en: "VIETNAM", flag: "🇻🇳", policy: "evisa", stay: 90, region: "sea", scene: "beach", season: "11月-4月", flight: "直飞约4h", hot: 82, pin: [776, 218],
      tagline: "河粉、法棍与摩托车洪流，南北纵贯才够味。",
      policyNote: "电子签最长 90 天单次/多次可选，费用 25-50 美元，官方系统通常 3 个工作日出签。富国岛对直飞游客另有 30 天免签政策。",
      itin: ["<b>D1-2 河内</b>：三十六行街、火车街咖啡、还剑湖晨跑", "<b>D3-4 岘港·会安</b>：美溪海滩、灯笼古镇放河灯", "<b>D5-7 胡志明市</b>：中央邮局、咖啡公寓、湄公河一日游"] },
    { id: "ae", name: "阿联酋", en: "UAE", flag: "🇦🇪", policy: "free", stay: 30, region: "me", scene: "city", season: "11月-3月", flight: "直飞约8.5h", hot: 94, pin: [662, 210],
      tagline: "沙漠上长出的未来之城，转机也能玩两天。",
      policyNote: "免签 30 天，入境扫描虹膜即可，无纸化程度全球领先。酒精仅在持牌场所供应，斋月期间白天公共场合请勿进食饮水。",
      itin: ["<b>D1-2 迪拜</b>：哈利法塔日落场、老城区黄金市场、沙漠冲沙", "<b>D3 阿布扎比</b>：谢赫扎耶德大清真寺、卢浮宫分馆", "<b>D4 棕榈岛</b>：亚特兰蒂斯或跳伞俯瞰人工岛"] },
    { id: "qa", name: "卡塔尔", en: "QATAR", flag: "🇶🇦", policy: "free", stay: 30, region: "me", scene: "desert", season: "11月-3月", flight: "直飞约9h", hot: 76, pin: [648, 208],
      tagline: "波斯湾畔的博物馆之国，中转彩蛋首选。",
      policyNote: "免签 30 天，多哈哈马德机场中转可搭配航司免费或低价 city tour。世界杯后场馆与地铁设施极新，冬季气候宜人。",
      itin: ["<b>D1 多哈</b>：伊斯兰艺术博物馆、瓦其夫老市场猎鹰店", "<b>D2 内海冲沙</b>：一半海水一半沙漠的奇观", "<b>D3 文化村</b>：卡塔拉文化村、珍珠岛人工运河"] },
    { id: "sa", name: "沙特阿拉伯", en: "SAUDI ARABIA", flag: "🇸🇦", policy: "evisa", stay: 90, region: "me", scene: "desert", season: "10月-3月", flight: "直飞约9h", hot: 68, pin: [636, 222],
      tagline: "开放没几年的千年秘境，埃尔奥拉的巨石黄昏。",
      policyNote: "电子旅游签一年多次、累计停留 90 天，在线申请约 24-48 小时出签，费用含保险约 535 里亚尔。非穆斯林不可进入麦加与麦地那核心区。",
      itin: ["<b>D1-2 利雅得</b>：王国中心天桥、德拉伊耶古城", "<b>D3-5 埃尔奥拉</b>：黑格拉石刻、大象岩日落、镜面音乐厅", "<b>D6-7 吉达</b>：红海新娘的老城珊瑚石建筑"] },
    { id: "tr", name: "土耳其", en: "TÜRKIYE", flag: "🇹🇷", policy: "evisa", stay: 30, region: "me", scene: "city", season: "4-6月 / 9-10月", flight: "直飞约11h", hot: 91, pin: [592, 168],
      tagline: "左手欧洲右手亚洲，热气球升起来的清晨值回票价。",
      policyNote: "电子签 60 美元，在线填写 10 分钟出签，180 天内停留不超过 30 天。认准官方 evisa.gov.tr，第三方代办网站加价数倍。",
      itin: ["<b>D1-3 伊斯坦布尔</b>：圣索菲亚、大巴扎、博斯普鲁斯海峡轮渡", "<b>D4-5 卡帕多奇亚</b>：热气球日出、洞穴酒店、地下城", "<b>D6-7 棉花堡·费特希耶</b>：钙化梯田与死海滑翔伞"] },
    { id: "rs", name: "塞尔维亚", en: "SERBIA", flag: "🇷🇸", policy: "free", stay: 30, region: "eu", scene: "city", season: "5-9月", flight: "直飞约11h", hot: 74, pin: [540, 148],
      tagline: "欧洲第一个对华免签国，多瑙河边的夜生活之都。",
      policyNote: "免签 30 天，入境后 24 小时内需办理住宿登记（酒店自动完成，民宿需提醒房东）。首都贝尔格莱德被《孤独星球》评为全球夜生活之都。",
      itin: ["<b>D1-2 贝尔格莱德</b>：卡莱梅格丹城堡日落、斯卡达利亚老街", "<b>D3 诺维萨德</b>：彼得罗瓦拉丁要塞、EXIT 音乐节举办地", "<b>D4-5 塔拉国家公园</b>：德里纳河小屋、窄轨小火车"] },
    { id: "by", name: "白俄罗斯", en: "BELARUS", flag: "🇧🇾", policy: "free", stay: 30, region: "eu", scene: "city", season: "5-9月", flight: "直飞约9.5h", hot: 58, pin: [552, 122],
      tagline: "东欧的时光胶囊，斯大林式建筑与森林湖泊。",
      policyNote: "免签 30 天，需持有效医疗保险（入境口岸可购买）。注意入境章规则：经俄罗斯陆路往返不产生出境记录，建议直飞明斯克。",
      itin: ["<b>D1-2 明斯克</b>：独立大街、泪岛、特拉克特工坊区", "<b>D3 米尔城堡·涅斯维日</b>：双世界遗产城堡一日游", "<b>D4 别洛韦日森林</b>：欧洲最后的原始林，看野牛"] },
    { id: "ma", name: "摩洛哥", en: "MOROCCO", flag: "🇲🇦", policy: "free", stay: 90, region: "af", scene: "bazaar", season: "3-5月 / 9-11月", flight: "中转约16h", hot: 89, pin: [472, 202],
      tagline: "撒哈拉的星、舍夫沙万的蓝、马拉喀什的红。",
      policyNote: "免签 90 天，入境卡需用英文或法文填写。当地英语普及率一般，法语更通用；老城内带路、拍照前请先谈好价格或征得同意。",
      itin: ["<b>D1-2 马拉喀什</b>：不眠广场、马约尔花园、老城麦地那", "<b>D3-4 撒哈拉</b>：梅尔祖卡骑骆驼进沙漠，银河下露营", "<b>D5-7 菲斯·舍夫沙万</b>：千年皮革染坊与蓝色山城"] },
    { id: "tn", name: "突尼斯", en: "TUNISIA", flag: "🇹🇳", policy: "free", stay: 90, region: "af", scene: "bazaar", season: "4-6月 / 9-10月", flight: "中转约15h", hot: 66, pin: [496, 190],
      tagline: "迦太基的废墟与地中海的蓝白小镇。",
      policyNote: "免签 90 天，入境需出示酒店订单。迦太基、埃尔杰姆斗兽场等遗址联票性价比高，蓝白小镇西迪布赛义德适合住一晚看日落。",
      itin: ["<b>D1-2 突尼斯城</b>：迦太基遗址、巴尔多博物馆、蓝白小镇", "<b>D3 埃尔杰姆</b>：保存最完好的罗马斗兽场", "<b>D4-5 杜兹</b>：撒哈拉门户，盐湖与绿洲"] },
    { id: "eg", name: "埃及", en: "EGYPT", flag: "🇪🇬", policy: "voa", stay: 30, region: "af", scene: "desert", season: "10月-4月", flight: "直飞约11h", hot: 87, pin: [556, 200],
      tagline: "七千年的课本封面，站到金字塔前才算数。",
      policyNote: "落地签 25 美元现金（备好零钱），需携带往返机票、酒店订单及 2000 美元等值现金备查（抽查率不高但存在）。也可提前办电子签。",
      itin: ["<b>D1-2 开罗</b>：吉萨金字塔群、埃及博物馆、汗哈利利市场", "<b>D3-4 卢克索</b>：帝王谷、卡纳克神庙、热气球日出", "<b>D5-7 红海</b>：赫尔格达或沙姆沙伊赫潜水"] },
    { id: "mu", name: "毛里求斯", en: "MAURITIUS", flag: "🇲🇺", policy: "free", stay: 60, region: "af", scene: "island", season: "5-11月", flight: "中转约14h", hot: 72, pin: [606, 368],
      tagline: "马克·吐温说，天堂是仿照它造的。",
      policyNote: "免签 60 天，需出示返程机票与酒店订单。印度、非洲、欧洲文化交融，克里奥尔菜与甘蔗朗姆酒是隐藏彩蛋，全岛自驾约 3 小时可环岛。",
      itin: ["<b>D1-2 西北部</b>：大湾海滩、红顶教堂、路易港中央市场", "<b>D3-4 西南部</b>：七色土、黑河峡谷、海豚湾出海", "<b>D5-6 鹿岛</b>：水上三项与灯塔岛浮潜"] },
    { id: "kz", name: "哈萨克斯坦", en: "KAZAKHSTAN", flag: "🇰🇿", policy: "free", stay: 30, region: "ca", scene: "mountain", season: "6-9月", flight: "直飞约5.5h", hot: 70, pin: [646, 132],
      tagline: "雪山下的苹果城，中亚最方便的入口。",
      policyNote: "免签 30 天（任意 180 天内累计不超过 90 天）。阿拉木图距新疆霍尔果斯口岸仅 300 余公里，是陆路出境游的热门首站。",
      itin: ["<b>D1-2 阿拉木图</b>：升天大教堂、绿色巴扎、麦迪奥雪山", "<b>D3 恰伦大峡谷</b>：中亚版科罗拉多", "<b>D4-5 科尔赛湖·卡因迪湖</b>：沉在水里的云杉林"] },
    { id: "uz", name: "乌兹别克斯坦", en: "UZBEKISTAN", flag: "🇺🇿", policy: "free", stay: 10, region: "ca", scene: "bazaar", season: "4-5月 / 9-10月", flight: "直飞约6h", hot: 78, pin: [622, 148],
      tagline: "撒马尔罕的蓝，是丝绸之路本来的颜色。",
      policyNote: "免签 10 天，需持前往第三国或返程的机票。若想深度游可申请 30 天电子签（20 美元）。高铁串联塔什干-撒马尔罕-布哈拉，治安在中亚数一数二。",
      itin: ["<b>D1 塔什干</b>：地铁站艺术巡礼、楚苏巴扎手抓饭", "<b>D2-3 撒马尔罕</b>：雷吉斯坦广场夜景、夏伊辛达陵墓群", "<b>D4-5 布哈拉</b>：卡扬宣礼塔、千年贸易穹顶"] },
    { id: "ge", name: "格鲁吉亚", en: "GEORGIA", flag: "🇬🇪", policy: "free", stay: 30, region: "ca", scene: "mountain", season: "5-10月", flight: "中转约12h", hot: 80, pin: [588, 150],
      tagline: "红酒的发源地，高加索雪山脚下的神仙小国。",
      policyNote: "免签 30 天。物价仅为西欧三分之一，第比利斯硫磺浴场、卡兹别克山圣三一教堂是招牌。当地祝酒文化热烈，红酒按陶罐古法酿造八千年。",
      itin: ["<b>D1-2 第比利斯</b>：老城缆车、硫磺浴场、旱桥市场", "<b>D3-4 卡兹别克</b>：军事大道、雪山下的圣三一教堂", "<b>D5 西格纳吉</b>：红酒小镇陶罐酒品鉴"] },
    { id: "am", name: "亚美尼亚", en: "ARMENIA", flag: "🇦🇲", policy: "free", stay: 90, region: "ca", scene: "mountain", season: "5-10月", flight: "中转约13h", hot: 60, pin: [600, 152],
      tagline: "第一个基督教国家，修道院建在悬崖与湖心。",
      policyNote: "免签 90 天（每 180 天内）。埃里温阶梯、塞凡湖、深坑修道院遥望亚拉腊山。注意与阿塞拜疆的入境记录可能相互影响，行程顺序建议先亚后阿或仅游一国。",
      itin: ["<b>D1-2 埃里温</b>：大阶梯日落、共和国广场音乐喷泉", "<b>D3 深坑修道院</b>：远眺圣经中的亚拉腊山", "<b>D4-5 塞凡湖·迪利然</b>：高加索明珠与森林小镇"] },
    { id: "mv", name: "马尔代夫", en: "MALDIVES", flag: "🇲🇻", policy: "free", stay: 30, region: "island", scene: "island", season: "11月-4月", flight: "直飞约8h", hot: 95, pin: [640, 288],
      tagline: "一岛一酒店，水屋梯子直接下海。",
      policyNote: "免签 30 天，入境前 96 小时内在线填写 Traveller Declaration。居民岛与度假岛消费差距极大，预算有限可选马富士等居民岛民宿，体验并不打折。",
      itin: ["<b>D1-2 北马累环礁</b>：水屋休整、日落海豚巡航", "<b>D3-4 潜水</b>：魔鬼鱼与鲸鲨同游（季节性）", "<b>D5-6 沙洲野餐</b>：无人沙洲浮潜与星空晚餐"] },
    { id: "fj", name: "斐济", en: "FIJI", flag: "🇫🇯", policy: "free", stay: 30, region: "island", scene: "island", season: "5-10月", flight: "中转约15h", hot: 62, pin: [938, 358],
      tagline: "世界上第一缕阳光，333 座岛的 Bula。",
      policyNote: "免签 30 天，需持返程机票。主岛楠迪中转，外岛玛玛努卡、亚萨瓦群岛跳岛游最受欢迎，居民见面先说 Bula，周日多数商铺歇业。",
      itin: ["<b>D1-2 主岛</b>：楠迪市集、沉睡巨人花园温泉泥浴", "<b>D3-5 玛玛努卡群岛</b>：跳岛浮潜、云破九海滩酒吧", "<b>D6-7 亚萨瓦</b>：蓝礁湖洞穴与鳐鱼浮潜"] },
    { id: "je", name: "济州岛", en: "JEJU", flag: "🇰🇷", policy: "free", stay: 30, region: "island", scene: "mountain", season: "4-6月 / 9-11月", flight: "直飞约2h", hot: 85, pin: [822, 168],
      tagline: "两小时直飞的海岛，橘子、海女与火山岩。",
      policyNote: "仅限直飞济州岛免签 30 天（经首尔等韩国其他城市转机需另行办理韩国签证）。岛上公共交通一般，建议租车或包车环岛。",
      itin: ["<b>D1 济州市</b>：东门市场、龙头岩、橘子园采摘", "<b>D2 东线</b>：城山日出峰、涉地可支、海女表演", "<b>D3 西线</b>：翰林公园、涯月邑海岸咖啡街"] },
  ];

  /* ---------------- 纯 SVG 场景插画生成 ---------------- */
  let uid = 0;
  function sceneSVG(scene) {
    const u = ++uid;
    const defs = {
      beach: `<linearGradient id="sky${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98e"/><stop offset=".6" stop-color="#ff9d76"/><stop offset="1" stop-color="#e87f92"/></linearGradient><linearGradient id="sea${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb8af"/><stop offset="1" stop-color="#1f7a8c"/></linearGradient>`,
      island: `<linearGradient id="sky${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aee3f5"/><stop offset="1" stop-color="#fdf3d8"/></linearGradient><linearGradient id="sea${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ecdc4"/><stop offset="1" stop-color="#1a7f8e"/></linearGradient>`,
      city: `<linearGradient id="sky${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a4a"/><stop offset=".7" stop-color="#4a3b78"/><stop offset="1" stop-color="#c96a54"/></linearGradient>`,
      desert: `<linearGradient id="sky${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a3"/><stop offset="1" stop-color="#f0a45c"/></linearGradient><linearGradient id="dune${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b264"/><stop offset="1" stop-color="#c98444"/></linearGradient>`,
      mountain: `<linearGradient id="sky${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc3e5"/><stop offset="1" stop-color="#eef3f7"/></linearGradient>`,
      bazaar: `<linearGradient id="sky${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b267"/><stop offset=".65" stop-color="#e0705c"/><stop offset="1" stop-color="#8e4a63"/></linearGradient>`,
    }[scene];
    const W = 320, H = 172;
    let body = "";
    if (scene === "beach") {
      body = `
        <rect width="${W}" height="112" fill="url(#sky${u})"/>
        <circle cx="248" cy="42" r="22" fill="#fff3c4" opacity=".95"/>
        <circle cx="248" cy="42" r="32" fill="#fff3c4" opacity=".2"/>
        <ellipse cx="80" cy="36" rx="26" ry="8" fill="#fff" opacity=".65"/>
        <ellipse cx="160" cy="22" rx="18" ry="6" fill="#fff" opacity=".5"/>
        <rect y="112" width="${W}" height="60" fill="url(#sea${u})"/>
        <path d="M0 116 Q40 110 80 116 T160 116 T240 116 T320 116 V126 H0 Z" fill="#fff" opacity=".35"/>
        <path d="M0 132 Q40 127 80 132 T160 132 T240 132 T320 132 V140 H0 Z" fill="#fff" opacity=".22"/>
        <path d="M18 172 Q40 138 44 106 L52 106 Q48 140 38 172 Z" fill="#6d4a2f"/>
        <g fill="#1e7a52"><path d="M48 106 Q20 92 6 100 Q24 102 44 112 Z"/><path d="M48 106 Q44 80 58 72 Q54 90 52 108 Z"/><path d="M48 106 Q74 86 90 92 Q70 98 52 112 Z"/><path d="M48 106 Q30 78 16 78 Q34 90 46 110 Z"/><path d="M48 106 Q80 100 92 110 Q68 110 52 114 Z"/></g>
        <circle cx="46" cy="104" r="4" fill="#5c3b28"/>
        <circle cx="52" cy="103" r="4" fill="#5c3b28"/>
        <path d="M120 172 L160 148 L176 172 Z" fill="#f2e2b8"/>
        <path d="M150 151 q14 -8 26 0" stroke="#e8704a" stroke-width="2.4" fill="none"/>
      `;
    } else if (scene === "island") {
      body = `
        <rect width="${W}" height="104" fill="url(#sky${u})"/>
        <circle cx="70" cy="34" r="18" fill="#fff" opacity=".95"/>
        <ellipse cx="200" cy="30" rx="24" ry="7" fill="#fff" opacity=".7"/>
        <ellipse cx="260" cy="48" rx="16" ry="5" fill="#fff" opacity=".5"/>
        <rect y="104" width="${W}" height="68" fill="url(#sea${u})"/>
        <path d="M0 112 Q40 107 80 112 T160 112 T240 112 T320 112 V120 H0 Z" fill="#fff" opacity=".3"/>
        <path d="M0 138 Q60 132 120 138 T240 138 T320 138 V146 H0 Z" fill="#fff" opacity=".2"/>
        <ellipse cx="160" cy="118" rx="66" ry="12" fill="#f4e3b2"/>
        <ellipse cx="160" cy="114" rx="58" ry="9" fill="#fdf0c8"/>
        <path d="M150 112 Q152 88 144 74 L152 72 Q158 88 158 112 Z" fill="#7a5138"/>
        <g fill="#22956b"><path d="M148 76 Q124 62 110 68 Q128 72 144 82 Z"/><path d="M148 76 Q146 54 158 46 Q154 62 152 78 Z"/><path d="M148 76 Q172 58 188 64 Q168 70 152 82 Z"/><path d="M148 76 Q132 54 118 54 Q136 64 146 80 Z"/></g>
        <circle cx="232" cy="128" r="3.5" fill="#fff" opacity=".8"/>
        <path d="M228 128 q8 -10 18 -2 q-8 6 -18 2" fill="#ff8c69"/>
      `;
    } else if (scene === "city") {
      body = `
        <rect width="${W}" height="${H}" fill="url(#sky${u})"/>
        <circle cx="262" cy="36" r="15" fill="#f2e5c0" opacity=".95"/>
        <circle cx="70" cy="26" r="1.6" fill="#fff" opacity=".8"/>
        <circle cx="120" cy="44" r="1.3" fill="#fff" opacity=".65"/>
        <circle cx="190" cy="22" r="1.5" fill="#fff" opacity=".7"/>
        <circle cx="232" cy="52" r="1.2" fill="#fff" opacity=".55"/>
        <g fill="#131f3d">
          <rect x="8" y="92" width="34" height="80"/>
          <rect x="48" y="70" width="30" height="102"/>
          <rect x="84" y="98" width="26" height="74"/>
          <rect x="116" y="58" width="36" height="114"/>
          <rect x="158" y="86" width="28" height="86"/>
          <rect x="192" y="66" width="32" height="106"/>
          <rect x="230" y="96" width="26" height="76"/>
          <rect x="262" y="78" width="34" height="94"/>
          <rect x="300" y="104" width="20" height="68"/>
        </g>
        <g fill="#ffd97a" opacity=".9">
          <rect x="14" y="100" width="4" height="5"/><rect x="24" y="112" width="4" height="5"/><rect x="54" y="80" width="4" height="5"/><rect x="64" y="94" width="4" height="5"/><rect x="54" y="110" width="4" height="5"/><rect x="122" y="68" width="4" height="5"/><rect x="134" y="82" width="4" height="5"/><rect x="122" y="98" width="4" height="5"/><rect x="140" y="110" width="4" height="5"/><rect x="164" y="96" width="4" height="5"/><rect x="198" y="76" width="4" height="5"/><rect x="210" y="92" width="4" height="5"/><rect x="198" y="110" width="4" height="5"/><rect x="236" y="106" width="4" height="5"/><rect x="268" y="88" width="4" height="5"/><rect x="282" y="102" width="4" height="5"/>
        </g>
        <path d="M116 58 L134 40 L152 58 Z" fill="#131f3d"/>
        <rect x="132" y="30" width="3" height="14" fill="#131f3d"/>
      `;
    } else if (scene === "desert") {
      body = `
        <rect width="${W}" height="${H}" fill="url(#sky${u})"/>
        <circle cx="90" cy="52" r="26" fill="#fff0c0" opacity=".95"/>
        <circle cx="90" cy="52" r="38" fill="#fff0c0" opacity=".18"/>
        <path d="M0 118 Q80 84 170 110 T320 102 V172 H0 Z" fill="url(#dune${u})"/>
        <path d="M0 142 Q100 116 200 138 T320 130 V172 H0 Z" fill="#b5723a"/>
        <path d="M196 102 L226 60 L256 102 Z" fill="#a06434" opacity=".85"/>
        <path d="M212 102 L226 78 L240 102 Z" fill="#8d5527" opacity=".9"/>
        <g fill="#5f3a1d">
          <path d="M70 132 q3 -8 9 -8 l2 -5 q1 -2 3 0 l1 4 q7 1 8 9 l-2 8 h-3 l1 -7 q-4 2 -8 0 l-1 7 h-3 l1 -8 q-5 -1 -6 -6 z" transform="scale(1.15) translate(-8 -6)"/>
        </g>
        <ellipse cx="260" cy="140" rx="10" ry="4" fill="#7a4a26"/>
        <path d="M252 138 L268 138 L264 128 L256 128 Z" fill="#8d5527"/>
      `;
    } else if (scene === "mountain") {
      body = `
        <rect width="${W}" height="${H}" fill="url(#sky${u})"/>
        <circle cx="252" cy="38" r="17" fill="#fff" opacity=".9"/>
        <ellipse cx="90" cy="34" rx="24" ry="7" fill="#fff" opacity=".75"/>
        <path d="M0 128 L64 52 L108 104 L150 44 L210 116 L252 72 L320 136 V172 H0 Z" fill="#7d94ad"/>
        <path d="M150 44 L168 66 L156 62 L148 72 L140 60 Z" fill="#f4f8fb"/>
        <path d="M64 52 L80 72 L68 68 L60 76 L54 64 Z" fill="#eef4f9"/>
        <path d="M252 72 L264 86 L254 83 L248 90 L242 80 Z" fill="#eef4f9"/>
        <path d="M0 142 L90 92 L160 140 L230 100 L320 150 V172 H0 Z" fill="#55708c"/>
        <path d="M0 160 Q80 138 160 154 T320 152 V172 H0 Z" fill="#33506e"/>
        <g fill="#22453a"><path d="M36 162 l6 -16 6 16 z"/><path d="M52 164 l6 -16 6 16 z"/><path d="M250 160 l7 -18 7 18 z"/><path d="M268 164 l6 -15 6 15 z"/></g>
      `;
    } else {
      body = `
        <rect width="${W}" height="${H}" fill="url(#sky${u})"/>
        <circle cx="248" cy="40" r="20" fill="#ffe9b0" opacity=".95"/>
        <circle cx="248" cy="40" r="30" fill="#ffe9b0" opacity=".2"/>
        <circle cx="70" cy="30" r="1.5" fill="#fff" opacity=".7"/>
        <circle cx="130" cy="48" r="1.2" fill="#fff" opacity=".55"/>
        <g fill="#3d2545">
          <rect x="20" y="104" width="52" height="68"/>
          <rect x="84" y="88" width="70" height="84"/>
          <rect x="166" y="106" width="44" height="66"/>
          <rect x="222" y="96" width="56" height="76"/>
          <rect x="290" y="112" width="30" height="60"/>
        </g>
        <g fill="#3d2545">
          <path d="M84 88 Q119 52 154 88 Z"/>
          <path d="M38 104 Q46 84 54 104 Z"/>
          <path d="M240 96 Q250 76 260 96 Z"/>
        </g>
        <rect x="116" y="46" width="6" height="50" fill="#3d2545"/>
        <circle cx="119" cy="44" r="5" fill="#3d2545"/>
        <rect x="232" y="70" width="5" height="30" fill="#3d2545"/>
        <circle cx="234.5" cy="68" r="4.4" fill="#3d2545"/>
        <g fill="#ffd97a" opacity=".92">
          <path d="M104 130 q6 -10 12 0 v18 h-12 z"/>
          <path d="M126 130 q6 -10 12 0 v18 h-12 z"/>
          <rect x="32" y="118" width="8" height="12"/>
          <rect x="236" y="112" width="8" height="11"/>
          <rect x="180" y="120" width="7" height="10"/>
        </g>
        <path d="M0 168 Q80 158 160 166 T320 162 V172 H0 Z" fill="#2c1832"/>
      `;
    }
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
  }

  /* ---------------- 护照章 SVG 生成 ---------------- */
  let stampUid = 0;
  function stampSVG(name, dateStr, policy) {
    const u = ++stampUid;
    const color = policy === "free" ? "#2a9d8f" : policy === "voa" ? "#d58a1f" : "#7c5cbf";
    const label = POLICY_LABEL[policy];
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <defs><path id="tp${u}" d="M50 14 a36 36 0 1 1 -0.01 0"/></defs>
      <circle cx="50" cy="50" r="46" fill="none" stroke="${color}" stroke-width="3.4" opacity=".92"/>
      <circle cx="50" cy="50" r="40" fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="2.5 3" opacity=".8"/>
      <circle cx="50" cy="50" r="27" fill="none" stroke="${color}" stroke-width="1.2" opacity=".85"/>
      <text font-size="10.5" font-weight="700" fill="${color}" letter-spacing="2.5" font-family="Noto Sans SC, sans-serif">
        <textPath href="#tp${u}" startOffset="2%">${name} · ARRIVAL · 入境</textPath>
      </text>
      <text x="50" y="46" text-anchor="middle" font-size="12.5" font-weight="700" fill="${color}" font-family="Noto Sans SC, sans-serif">${label}</text>
      <text x="50" y="61" text-anchor="middle" font-size="9.5" font-weight="600" fill="${color}" font-family="Cormorant Garamond, serif" letter-spacing="1">${dateStr}</text>
      <text x="50" y="72" text-anchor="middle" font-size="8" fill="${color}" opacity=".8" font-family="Noto Sans SC, sans-serif" letter-spacing="2">入境许可</text>
    </svg>`;
  }

  /* ---------------- Toast ---------------- */
  const toastEl = document.createElement("div");
  toastEl.className = "toast";
  toastEl.id = "toast";
  document.body.appendChild(toastEl);
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  /* ---------------- 导航 ---------------- */
  const topnav = $("#topnav");
  const burger = $("#navBurger");
  const mnav = $("#mnav");
  burger.addEventListener("click", () => mnav.classList.toggle("open"));
  $$("#mnav a").forEach((a) => a.addEventListener("click", () => mnav.classList.remove("open")));
  window.addEventListener("scroll", () => {
    topnav.classList.toggle("scrolled", window.scrollY > 8);
    toTop.classList.toggle("show", window.scrollY > 620);
  }, { passive: true });

  // scrollspy
  const spyLinks = $$("#navLinks a");
  const spyTargets = spyLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const spyObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        spyLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
      }
    });
  }, { rootMargin: "-38% 0px -55% 0px" });
  spyTargets.forEach((t) => spyObs.observe(t));

  /* ---------------- 回到顶部 ---------------- */
  const toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.textContent = "↑";
  toTop.setAttribute("aria-label", "回到顶部");
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }));
  document.body.appendChild(toTop);

  /* ---------------- 数字滚动 ---------------- */
  function countUp(el) {
    const to = parseFloat(el.dataset.to);
    if (RM) { el.textContent = to; return; }
    const dur = 1500, t0 = performance.now();
    function tick(t) {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  const cntObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { countUp(en.target); cntObs.unobserve(en.target); }
    });
  }, { threshold: .5 });
  $$(".count").forEach((el) => cntObs.observe(el));

  /* ---------------- reveal ---------------- */
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); }
    });
  }, { threshold: .12 });
  $$(".reveal").forEach((el) => revObs.observe(el));

  /* ---------------- 世界地图 pin ---------------- */
  const mapPins = $("#mapPins");
  const pinDests = ["th", "ae", "ma", "rs", "kz", "ge", "mv", "eg", "tr", "je"];
  pinDests.forEach((id) => {
    const d = DEST.find((x) => x.id === id);
    if (!d || !d.pin) return;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "map-pin" + (d.policy === "free" ? " free" : ""));
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", d.name);
    const [cx, cy] = d.pin;
    g.innerHTML = `
      <circle class="pin-ring" cx="${cx}" cy="${cy}" r="10"/>
      <circle class="pin-core" cx="${cx}" cy="${cy}" r="5.5"/>
      <text class="pin-label" x="${cx}" y="${cy - 14}" text-anchor="middle">${d.flag} ${d.name}</text>`;
    const open = () => { setFilter("region", d.region); document.getElementById("explore").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); toast(`已为你筛选${REGION_LABEL[d.region]} · 点开「${d.name}」可盖章`); };
    g.addEventListener("click", open);
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    g.addEventListener("mouseenter", () => highlightCard(d.id, true));
    g.addEventListener("mouseleave", () => highlightCard(d.id, false));
    mapPins.appendChild(g);
  });

  function highlightCard(id, on) {
    const card = $(`.dcard[data-id="${id}"]`);
    if (!card) return;
    card.style.transform = on ? "translateY(-5px)" : "";
    card.style.boxShadow = on ? "0 24px 60px rgba(217,79,61,.28), 0 0 0 2px var(--red)" : "";
  }

  /* ---------------- 漂浮印章装饰 ---------------- */
  $("#floatStamp1").innerHTML = stampSVG("THAILAND", "2026.01.18", "free");
  $("#floatStamp2").innerHTML = stampSVG("MOROCCO", "2025.10.03", "free");

  /* ---------------- 政策速递 ticker ---------------- */
  const NEWS = [
    { date: "2026.01", tag: "free", text: "<b>乌兹别克斯坦</b> 拟将免签停留延长至 30 天，现已进入立法程序" },
    { date: "2025.12", tag: "news", text: "<b>泰国</b> 启用电子入境卡 TDAC，取代纸质 TM6 表格" },
    { date: "2025.11", tag: "free", text: "<b>格鲁吉亚</b> 与中方确认互免签证协定续期，停留 30 天不变" },
    { date: "2025.10", tag: "evisa", text: "<b>沙特</b> 电子签新增支付宝缴费通道，出签提速至 24 小时内" },
    { date: "2025.09", tag: "free", text: "<b>新加坡</b> 免签旅客全面启用自动通关通道，无需人工柜台" },
    { date: "2025.08", tag: "voa", text: "<b>印尼</b> 落地签费用上调至 50 万印尼盾，e-VOA 可在线提前办理" },
    { date: "2025.07", tag: "free", text: "<b>哈萨克斯坦</b> 阿拉木图新增三条中国直飞航线" },
    { date: "2025.06", tag: "evisa", text: "<b>越南</b> 电子签开放全部国际口岸，有效期最长 90 天多次往返" },
  ];
  const tickerTrack = $("#tickerTrack");
  const tagLabel = { free: "免签", voa: "落地签", evisa: "电子签", news: "新规" };
  const buildTicks = () => NEWS.map((n) =>
    `<span class="tick-item"><span class="t-date">${n.date}</span><span class="t-tag ${n.tag}">${tagLabel[n.tag]}</span><span>${n.text}</span></span><span class="tick-sep">◆</span>`
  ).join("");
  tickerTrack.innerHTML = buildTicks() + buildTicks(); // 两份拼接实现无缝滚动

  /* ---------------- 目的地卡片渲染与筛选 ---------------- */
  const grid = $("#destGrid");
  const state = { policy: "all", region: "all", stay: 0, sort: "hot" };

  function cardHTML(d) {
    const stamped = getStamps().some((s) => s.id === d.id);
    return `<button class="dcard${stamped ? " stamped" : ""}" data-id="${d.id}" aria-label="查看${d.name}详情">
      <div class="illus">
        ${sceneSVG(d.scene)}
        <span class="visa-badge ${d.policy}">${POLICY_LABEL[d.policy]}</span>
        <span class="stay-pill">停留 ${d.stay} 天</span>
      </div>
      <div class="dbody">
        <div class="dname-row"><span class="dname">${d.flag} ${d.name}</span><span class="dname-en">${d.en}</span></div>
        <p class="dmeta">${REGION_LABEL[d.region]} · ${d.tagline}</p>
        <div class="dspecs">
          <span>🗓 ${d.season}</span>
          <span>✈️ ${d.flight}</span>
        </div>
        <div class="dstamp-hint">${stamped ? "✓ 护照已盖章" : "◎ 点开详情 · 盖一枚入境章"}</div>
      </div>
    </button>`;
  }

  function render() {
    let list = DEST.filter((d) =>
      (state.policy === "all" || d.policy === state.policy) &&
      (state.region === "all" || d.region === state.region) &&
      d.stay >= state.stay
    );
    if (state.sort === "stay") list.sort((a, b) => b.stay - a.stay);
    else if (state.sort === "flight") list.sort((a, b) => parseFloat(a.flight.replace(/[^\d.]/g, "")) - parseFloat(b.flight.replace(/[^\d.]/g, "")));
    else list.sort((a, b) => b.hot - a.hot);

    grid.innerHTML = list.map(cardHTML).join("");
    $("#resultCount").textContent = list.length;
    $("#emptyState").hidden = list.length > 0;
    grid.hidden = list.length === 0;
    if (!RM) $$(".dcard", grid).forEach((c, i) => { c.style.animationDelay = Math.min(i * 40, 320) + "ms"; });
    $$(".dcard", grid).forEach((c) => c.addEventListener("click", () => openModal(c.dataset.id)));
  }

  function setChips(container, v) {
    $$(".chip", container).forEach((c) => c.classList.toggle("on", c.dataset.v === v));
  }
  function setFilter(type, v) {
    state[type] = v;
    setChips(type === "policy" ? $("#policyChips") : $("#regionChips"), v);
    render();
  }

  $("#policyChips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (b) { state.policy = b.dataset.v; setChips($("#policyChips"), state.policy); render(); }
  });
  $("#regionChips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (b) { state.region = b.dataset.v; setChips($("#regionChips"), state.region); render(); }
  });

  const stayRange = $("#stayRange");
  function syncStay() {
    const v = +stayRange.value;
    state.stay = v;
    $("#stayLabel").textContent = v === 0 ? "不限" : `≥ ${v} 天`;
    stayRange.style.setProperty("--fill", (v / 90) * 100 + "%");
  }
  stayRange.addEventListener("input", () => { syncStay(); render(); });
  syncStay();

  $("#sortSel").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#resetFilters").addEventListener("click", () => {
    state.policy = "all"; state.region = "all"; state.sort = "hot";
    stayRange.value = 0; syncStay();
    $("#sortSel").value = "hot";
    setChips($("#policyChips"), "all"); setChips($("#regionChips"), "all");
    render(); toast("筛选已重置");
  });

  /* ---------------- 护照盖章收集 ---------------- */
  const LS_KEY = "visaHorizonStamps";
  function getStamps() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; }
  }
  function saveStamps(arr) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(arr)); } catch { /* 隐私模式下静默失败 */ }
  }
  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  }

  function renderPassport(newId) {
    const stamps = getStamps();
    const strip = $("#stampStrip");
    $("#stampCount").textContent = stamps.length;
    $("#passportEmpty").style.display = stamps.length ? "none" : "";
    strip.innerHTML = stamps.map((s) => {
      const d = DEST.find((x) => x.id === s.id);
      if (!d) return "";
      const rot = ((s.id.charCodeAt(0) + s.id.charCodeAt(1)) % 17) - 8;
      return `<button class="stamp-slot${s.id === newId ? " stamp-new" : ""}" style="--rot:${rot}deg" data-id="${s.id}" aria-label="查看${d.name}">
        <span class="stamp-svg-wrap">${stampSVG(d.en, s.date, d.policy)}</span>
        <span class="stamp-name">${d.flag} ${d.name}</span>
      </button>`;
    }).join("");
    $$(".stamp-slot", strip).forEach((b) => b.addEventListener("click", () => openModal(b.dataset.id)));
  }

  function addStamp(id) {
    const stamps = getStamps();
    if (stamps.some((s) => s.id === id)) return false;
    stamps.push({ id, date: todayStr() });
    saveStamps(stamps);
    renderPassport(id);
    return true;
  }

  $("#clearStamps").addEventListener("click", () => {
    if (!getStamps().length) { toast("内页本来就是空的"); return; }
    saveStamps([]);
    renderPassport();
    render();
    toast("护照内页已清空");
  });

  /* ---------------- 目的地详情弹窗 ---------------- */
  const overlay = $("#modalOverlay");
  const modalBox = $("#modalBox");
  let lastFocus = null;

  function openModal(id) {
    const d = DEST.find((x) => x.id === id);
    if (!d) return;
    lastFocus = document.activeElement;
    const isNew = !getStamps().some((s) => s.id === id);
    const dateStr = isNew ? todayStr() : getStamps().find((s) => s.id === id).date;
    modalBox.innerHTML = `
      <button class="modal-close" id="modalClose" aria-label="关闭">✕</button>
      <div class="m-hero">
        ${sceneSVG(d.scene)}
        <span class="visa-badge ${d.policy}">${POLICY_LABEL[d.policy]} · 停留 ${d.stay} 天</span>
        <div class="m-stamp-anim${RM ? "" : " stamp-slam"}" id="mStamp">${stampSVG(d.en, dateStr, d.policy)}</div>
      </div>
      <div class="m-body">
        <div class="m-title-row"><h3>${d.flag} ${d.name}</h3><span class="m-en">${d.en}</span></div>
        <p class="m-tagline">${d.tagline}</p>
        <div class="m-facts">
          <div class="m-fact"><b>${POLICY_LABEL[d.policy]}</b><span>签证类型</span></div>
          <div class="m-fact"><b>${d.stay} 天</b><span>最长停留</span></div>
          <div class="m-fact"><b>${d.season}</b><span>最佳季节</span></div>
          <div class="m-fact"><b>${d.flight}</b><span>飞行时间</span></div>
        </div>
        <p class="m-sec-t">入境政策 · Entry Policy</p>
        <div class="m-policy">${d.policyNote}</div>
        <p class="m-sec-t">行程亮点 · Highlights</p>
        <ul class="m-itin">${d.itin.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="m-tips">📌 出行提示：政策为示例数据，出发前请通过目的地移民局官网与中国领事服务网复核；护照有效期建议预留 6 个月以上，并备好返程机票与酒店订单。</div>
      </div>`;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    $("#modalClose").addEventListener("click", closeModal);
    $("#modalClose").focus();

    if (isNew) {
      addStamp(id);
      setTimeout(() => toast(`啪 ——「${d.name}」入境章已盖进你的护照（第 ${getStamps().length} 枚）`), RM ? 60 : 480);
      render();
    }
  }
  function closeModal() {
    overlay.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !overlay.hidden) closeModal(); });

  /* ---------------- FAQ 手风琴 ---------------- */
  $$(".faq-item").forEach((item) => {
    const q = $(".faq-q", item);
    const a = $(".faq-a", item);
    q.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      $$(".faq-item.open").forEach((o) => {
        o.classList.remove("open");
        $(".faq-a", o).style.maxHeight = "0px";
      });
      if (!isOpen) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });
  // 首条默认展开
  const first = $(".faq-item");
  if (first) {
    first.classList.add("open");
    const fa = $(".faq-a", first);
    requestAnimationFrame(() => { fa.style.maxHeight = fa.scrollHeight + "px"; });
  }

  /* ---------------- 初始化 ---------------- */
  render();
  renderPassport();
})();
