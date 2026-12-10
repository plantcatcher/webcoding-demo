/* ============================================================
   成分镜 LensINCI · 护肤品成分表分析工具
   核心：中文/INCI 模糊匹配引擎 + 位置加权风险评分 + 冲突规则库
   ============================================================ */
(function () {
  'use strict';

  var RM = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LS_KEY = 'ingredient-lens-v1';

  /* ============================================================
     功效分类
     ============================================================ */
  var CATS = {
    base:    { label: '基础溶剂', color: '#94a3b8' },
    hyd:     { label: '保湿',     color: '#0ea5e9' },
    emo:     { label: '润肤油脂', color: '#d97706' },
    clean:   { label: '清洁表活', color: '#f59e0b' },
    white:   { label: '美白提亮', color: '#eab308' },
    antiox:  { label: '抗氧化',   color: '#f97316' },
    soothe:  { label: '舒缓修护', color: '#14b8a6' },
    antiage: { label: '抗老紧致', color: '#8b5cf6' },
    exfol:   { label: '去角质',   color: '#f43f5e' },
    uv:      { label: '防晒',     color: '#6366f1' },
    pres:    { label: '防腐体系', color: '#78716c' },
    frag:    { label: '香精香料', color: '#ec4899' },
    tex:     { label: '乳化增稠', color: '#a3a380' },
    adj:     { label: '其他助剂', color: '#b6bec6' }
  };
  function catOf(fns) {
    for (var i = 0; i < fns.length; i++) if (CATS[fns[i]]) return fns[i];
    return 'adj';
  }

  /* ============================================================
     成分数据库（90+）
     fn: 功效  comed: 致痘等级 0-5（null 未知/不适用）
     flags: alcohol/frag/pres/preg/irrit/comed/clean/photo/controv
     ============================================================ */
  function I(id, zh, inci, alias, fn, comed, flags, note) {
    return { id: id, zh: zh, inci: inci, alias: alias || [], fn: fn, comed: comed, flags: flags || {}, note: note };
  }
  var ING_DB = [
    /* --- 基础溶剂 --- */
    I('aqua', '水', 'Aqua', ['water', '水相'], ['base'], null, {}, '配方基底，几乎所有护肤品的第一位。本身无功效也无风险，但排位第一意味着后续成分浓度都要打折扣地理解。'),
    I('alcohol-denat', '变性乙醇', 'Alcohol Denat.', ['酒精', '乙醇', 'alcohol', '变性酒精', 'sd alcohol', 'alcohol denat'], ['base'], null, { alcohol: 1 }, '加入变性剂的乙醇。优秀的溶剂和促渗剂，肤感清爽，但排位靠前时对干皮、敏感肌和屏障受损期不友好，孕期也建议回避高含量产品。'),
    I('propanediol', '1,3-丙二醇', 'Propanediol', ['丙二醇(天然)', '13丙二醇'], ['base', 'hyd'], null, {}, '玉米糖发酵来源的天然醇类溶剂，比传统丙二醇温和，兼作保湿与防腐助剂。'),

    /* --- 保湿 --- */
    I('glycerin', '甘油', 'Glycerin', ['丙三醇', 'glycerine'], ['hyd'], 0, {}, '最经典的吸湿剂，便宜好用，从空气和角质层深处抓水。几乎人人耐受，浓度高时略有黏感。'),
    I('bg', '丁二醇', 'Butylene Glycol', ['13丁二醇', 'butylene glycol'], ['hyd', 'base'], 0, {}, '常用小分子保湿剂兼溶剂，质地清爽，也是很多活性物的输送载体，安全性记录良好。'),
    I('pg', '丙二醇', 'Propylene Glycol', ['12丙二醇'], ['hyd', 'base'], 0, { irrit: 1 }, '传统保湿溶剂，少数人在高浓度下会有刺激或接触性过敏，排位靠前时敏感肌留意。'),
    I('ha', '透明质酸钠', 'Sodium Hyaluronate', ['玻尿酸', '透明质酸', 'hyaluronic acid', 'sodium hyaluronate'], ['hyd'], 0, {}, '经典保湿王者，能抓取自身重量数百倍的水分。分子量越小渗透越深；排在成分表后半段属正常，因为起效浓度本来就低。'),
    I('panthenol', '泛醇', 'Panthenol', ['维生素b5', 'b5', '维他命原b5', 'provitamin b5'], ['hyd', 'soothe'], 0, {}, '维生素 B5 前体，保湿同时促进屏障修护，晒后和刷酸期的经典舒缓成分。'),
    I('urea', '尿素', 'Urea', ['碳酰胺'], ['hyd', 'exfol'], 0, {}, '皮肤天然保湿因子（NMF）成员，低浓度保湿、高浓度（10%+）软化角质，手足霜常客。'),
    I('pca-na', '吡咯烷酮羧酸钠', 'Sodium PCA', ['pca钠', 'sodium pca', 'na-pca'], ['hyd'], 0, {}, '天然保湿因子之一，吸湿能力比甘油强且毫无黏腻感，高端保湿配方爱用。'),
    I('trehalose', '海藻糖', 'Trehalose', [], ['hyd'], 0, {}, '天然双糖，能在细胞脱水时形成保护膜，保湿温和，敏肌友好。'),
    I('beta-glucan', 'β-葡聚糖', 'Beta-Glucan', ['beta glucan', '葡聚糖', '燕麦β葡聚糖'], ['hyd', 'soothe'], 0, {}, '燕麦或酵母来源的多糖，保湿兼具舒缓、促进修护，是「修护精华」里的常客。'),
    I('allantoin', '尿囊素', 'Allantoin', [], ['hyd', 'soothe'], 0, {}, '温和的舒缓抗刺激成分，能软化角质、促进伤口愈合，婴幼儿产品也常用。'),

    /* --- 润肤油脂 --- */
    I('squalane', '角鲨烷', 'Squalane', ['角鲨烷油'], ['emo', 'soothe'], 0, {}, '与人体皮脂结构最接近的油脂之一，亲肤、轻薄、不闷痘，屏障修护期的安心之选。注意与「角鲨烯」区分——烷是氢化后的稳定版。'),
    I('cctg', '辛酸/癸酸甘油三酯', 'Caprylic/Capric Triglyceride', ['辛酸癸酸甘油三酯', 'capric triglyceride', 'mct', 'caprylic capric triglyceride'], ['emo'], 1, {}, '椰子油分馏得到的清爽合成酯，铺展性好、致痘性低，是最常用的肤感调节油脂之一。'),
    I('shea', '牛油果树果脂', 'Butyrospermum Parkii (Shea) Butter', ['乳木果油', 'shea butter', '乳木果脂', 'butyrospermum parkii'], ['emo'], 1, {}, '非洲乳木果坚果油脂，滋润度高、含天然抗氧化物，干皮和秋冬季节友好，油皮大面积用略厚重。'),
    I('jojoba', '霍霍巴籽油', 'Simmondsia Chinensis (Jojoba) Seed Oil', ['荷荷巴油', 'jojoba oil', '霍霍巴油'], ['emo'], 2, {}, '结构接近人体皮脂的液态蜡酯，稳定不易氧化，致痘性低，「以油养肤」流派的代表。'),
    I('ipm', '肉豆蔻酸异丙酯', 'Isopropyl Myristate', ['十四酸异丙酯', 'isopropyl myristate'], ['emo'], 5, { comed: 1 }, '极清爽的合成酯，廉价防晒和卸妆产品常用。致痘等级 5 级——兔耳实验里最著名的「闷痘标兵」，油痘肌看到它排前面要警惕。'),
    I('coconut-oil', '椰子油', 'Cocos Nucifera (Coconut) Oil', ['椰油', 'cocos nucifera oil', 'coconut oil'], ['emo'], 4, { comed: 1 }, '天然但致痘性偏高（4 级）的油脂，身体护理问题不大，油痘肌上脸需谨慎。'),
    I('petrolatum', '矿脂', 'Petrolatum', ['凡士林', 'vaseline'], ['emo'], 0, {}, '封闭性之王，减少水分流失的能力无出其右，且本身不致痘——闷痘是封闭环境放大其他成分所致。医美术后修护的黄金标准之一。'),
    I('mineral-oil', '矿油', 'Mineral Oil', ['白油', '液体石蜡', 'paraffinum liquidum'], ['emo'], 0, {}, '高纯度矿物油其实非常惰性安全、不致痘，「矿油致癌」是被妖魔化多年的都市传说。缺点是肤感偏闷。'),
    I('cetearyl', '鲸蜡硬脂醇', 'Cetearyl Alcohol', ['十六十八醇', '鲸蜡硬脂醇(混合)'], ['tex', 'emo'], 2, {}, '脂肪醇，不是「酒精」！是面霜的骨架增稠剂兼柔润剂，与乙醇完全是两回事，看到「醇」字不用慌。'),

    /* --- 美白提亮 --- */
    I('niacinamide', '烟酰胺', 'Niacinamide', ['维生素b3', '尼克酰胺', 'b3'], ['white', 'soothe'], 0, { irrit: 1 }, '万金油成分：抑制黑色素转运、控油、修护屏障一把抓。2%~5% 是黄金浓度，敏感肌初次用高浓度可能有短暂泛红刺痒（烟酸残留或耐受问题），建议从低浓度建立耐受。'),
    I('tranexamic', '凝血酸', 'Tranexamic Acid', ['传明酸', '氨甲环酸'], ['white'], 0, {}, '温和的美白成分，通过抑制纤溶酶原减少黑色素信号，对黄褐斑友好，敏感肌也能用的美白选手。'),
    I('arbutin', 'α-熊果苷', 'Alpha-Arbutin', ['熊果苷', 'alpha arbutin', 'arbutin'], ['white'], 0, {}, '氢醌的温和衍生物，抑制酪氨酸酶活性美白，α 型比 β 型更稳定高效。'),
    I('symwhite', '苯乙基间苯二酚', 'Phenylethyl Resorcinol', ['377', 'symwhite 377', '馨肤白'], ['white'], 0, { irrit: 1 }, '俗称「377」，酪氨酸酶抑制能力最强的美白成分之一，低浓度即有效。少数人初期有轻微刺激。'),
    I('aa2g', '抗坏血酸葡糖苷', 'Ascorbyl Glucoside', ['aa2g', 'vc葡糖苷'], ['white', 'antiox'], 0, {}, 'VC 稳定衍生物，温和不刺激，牺牲一部分即时效果换来好脾气和稳定性，敏感肌美白入门票。'),
    I('ethyl-vc', '3-o-乙基抗坏血酸', '3-O-Ethyl Ascorbic Acid', ['乙基vc', 'vc乙基醚', '乙基抗坏血酸'], ['white', 'antiox'], 0, {}, 'VC 衍生物里的优等生：稳定、亲水亲油双溶、透皮好，功效接近原型 VC 但温和得多。'),

    /* --- 抗氧化 --- */
    I('laa', '抗坏血酸', 'Ascorbic Acid', ['维生素c', 'vc', '左旋vc', 'l-ascorbic acid', '左旋c', 'ascorbic acid'], ['antiox', 'white'], 0, { irrit: 1, photo: 1 }, '原型 VC，抗氧化+美白+促胶原三合一，但脾气暴躁：需要 pH 3.5 以下的酸性环境才稳定，见光见氧易失活。浓度 10% 以上刺激感明显。'),
    I('tocopherol', '生育酚', 'Tocopherol', ['维生素e', 've', '维他命e'], ['antiox'], 1, {}, '维生素 E，脂溶性抗氧化剂，与 VC 是经典搭档（CEF 组合里的 E），也常用来保护配方本身不氧化。'),
    I('ferulic', '阿魏酸', 'Ferulic Acid', [], ['antiox'], 0, {}, '植物来源抗氧化剂，能把 VC+VE 的抗氧化效率放大数倍，修丽可 CEF 配方的灵魂配角。'),
    I('resveratrol', '白藜芦醇', 'Resveratrol', [], ['antiox'], 0, {}, '葡萄皮来源的多酚抗氧化剂，抗自由基同时有一定抗炎作用，稳定性一般。'),
    I('ergothioneine', '麦角硫因', 'Ergothioneine', [], ['antiox'], 0, {}, '珍稀氨基酸抗氧化剂，细胞内有专属转运蛋白，抗氧化持久稳定，近年高端抗老线新宠。'),
    I('greentea', '茶叶提取物', 'Camellia Sinensis Leaf Extract', ['绿茶提取物', 'camellia sinensis'], ['antiox', 'soothe'], 0, {}, '富含 EGCG 儿茶素，抗氧化、控油、舒缓三位一体，油皮友好型植提。'),

    /* --- 舒缓修护 --- */
    I('ceramide', '神经酰胺 NP', 'Ceramide NP', ['神经酰胺', '神经酰胺3', 'ceramide 3', 'ceramide np', '神经酰胺np', '神经酰胺ap', '神经酰胺eop'], ['soothe', 'hyd'], 0, {}, '皮肤屏障「砖墙结构」里的水泥成分，补充它等于直接修墙。屏障受损、刷酸翻车期的首选修护成分。'),
    I('centella', '积雪草提取物', 'Centella Asiatica Extract', ['积雪草', 'cica', '雷公根'], ['soothe'], 0, {}, '含积雪草苷和羟基积雪草苷，舒缓泛红、促进修护，韩系「CICA」霜的灵魂成分。'),
    I('licorice', '甘草酸二钾', 'Dipotassium Glycyrrhizate', ['甘草酸二钾盐', 'dipotassium glycyrrhizate'], ['soothe'], 0, {}, '甘草来源的经典抗炎舒缓剂，日系药妆标配，温和到眼周可用。'),
    I('bisabolol', '红没药醇', 'Bisabolol', [], ['soothe'], 0, {}, '洋甘菊里的活性萜醇，抗炎舒缓，还能促进其他成分渗透。'),
    I('ectoin', '依克多因', 'Ectoin', ['四氢甲基嘧啶羧酸'], ['soothe', 'hyd'], 0, {}, '极端环境微生物的保护分子，在细胞外形成「水合壳」，抗刺激抗污染，近年修护线大热。'),
    I('chamomile', '金黄洋甘菊提取物', 'Chrysanthellum Indicum Extract', ['洋甘菊提取物', '母菊', 'chamomilla recutita', '洋甘菊'], ['soothe'], 0, {}, '经典舒敏植提，含红没药醇和芹菜素，舒缓泛红。菊科植物过敏者需留意。'),
    I('aloe', '库拉索芦荟叶汁', 'Aloe Barbadensis Leaf Juice', ['芦荟', 'aloe vera', '芦荟提取物', '芦荟汁'], ['soothe', 'hyd'], 0, {}, '舒缓补水经典，晒后修护常客。注意「芦荟大黄素」残留是品质分水岭，正规品牌都会脱除。'),
    I('phospholipids', '卵磷脂', 'Lecithin', ['大豆卵磷脂', 'hydrogenated lecithin', '氢化卵磷脂'], ['tex', 'emo'], 1, {}, '天然磷脂，既当乳化剂又是细胞膜同源成分，常用于包裹活性物做脂质体输送。'),

    /* --- 抗老紧致 --- */
    I('retinol', '视黄醇', 'Retinol', ['a醇', '维a醇', 'retinol'], ['antiage'], 0, { preg: 1, irrit: 1, photo: 1 }, '抗老金标准：促进胶原新生、加速角质更新，对细纹、毛孔、色沉都有效。但脾气也大——孕期哺乳期建议回避；初期易脱皮泛红需建立耐受；夜间使用白天严格防晒。'),
    I('retinyl-palmitate', '视黄醇棕榈酸酯', 'Retinyl Palmitate', ['a酯', '视黄醇酯'], ['antiage'], 0, { preg: 1, photo: 1 }, '视黄醇的温和衍生物，刺激性小但转化链条长、效果也弱。孕期同样建议回避（维 A 类全家桶）。'),
    I('hpr', '羟基频哪酮视黄酸酯', 'Hydroxypinacolone Retinoate', ['hpr', '新型a醇', 'granactive retinoid'], ['antiage'], 0, { preg: 1, irrit: 1, photo: 1 }, '新一代维 A 衍生物（HPR），无需转化直接作用于受体，温和度与功效的平衡更好。孕期回避原则与视黄醇一致。'),
    I('bakuchiol', '补骨脂酚', 'Bakuchiol', [], ['antiage'], 0, {}, '植物来源的「类视黄醇」，抗老通路相似但温和无光敏，被称为「敏感肌和孕期友好的 A 醇平替」——注意孕期安全性数据仍有限，谨慎派建议咨询医生。'),
    I('peptide-matrixyl', '棕榈酰五肽-4', 'Palmitoyl Pentapeptide-4', ['五肽', 'matrixyl', '棕榈酰五肽', '五胜肽'], ['antiage'], 0, {}, '信号肽代表，向皮肤发送「该造胶原了」的信号，温和抗老，眼霜面霜常客。'),
    I('copper-peptide', '三肽-1 铜', 'Copper Tripeptide-1', ['蓝铜胜肽', '铜肽', 'ghk-cu'], ['antiage', 'soothe'], 0, {}, '蓝铜胜肽，促进修护与胶原新生。娇气成分：强酸强碱和原型 VC 都会让它失活，叠加使用要错开。'),
    I('adenosine', '腺苷', 'Adenosine', [], ['antiage'], 0, {}, '韩国食药处认证的抗皱功能性成分，温和促进胶原，韩系抗老线标配。'),
    I('caffeine', '咖啡因', 'Caffeine', [], ['antiage', 'antiox'], 0, {}, '促进微循环、抗氧化，眼霜里改善浮肿和血管型黑眼圈的明星。'),

    /* --- 去角质 --- */
    I('salicylic', '水杨酸', 'Salicylic Acid', ['bha', '水杨酸(bha)'], ['exfol'], 0, { irrit: 1, preg: 1 }, '脂溶性 BHA，能钻进毛孔溶解油脂角栓，油痘肌的亲妈成分。高浓度大面积使用孕期建议回避；与果酸/视黄醇叠加容易翻车。'),
    I('glycolic', '羟基乙酸', 'Glycolic Acid', ['果酸', '甘醇酸', '乙醇酸', 'aha', 'glycolic acid'], ['exfol'], 0, { irrit: 1, photo: 1 }, '分子量最小的果酸，剥脱效率高，改善粗糙、色沉、细纹。刺激性与浓度正相关，用后必须防晒。'),
    I('lactic', '乳酸', 'Lactic Acid', [], ['exfol', 'hyd'], 0, { irrit: 1, photo: 1 }, '果酸家族中较温和的一员，本身也是天然保湿因子，去角质同时不拔干。高浓度仍是猛药。'),
    I('mandelic', '扁桃酸', 'Mandelic Acid', ['杏仁酸'], ['exfol'], 0, { irrit: 1, photo: 1 }, '俗称杏仁酸，分子大渗透慢，是果酸里的「温柔刀」，敏感肌刷酸入门常选。'),
    I('lactobionic', '乳糖酸', 'Lactobionic Acid', [], ['exfol', 'hyd'], 0, {}, '第三代果酸（PHA），温和到敏感肌可用，兼具抗氧化和保湿，剥脱力也 weakest。'),
    I('citric', '柠檬酸', 'Citric Acid', [], ['adj', 'exfol'], 0, {}, '少量时是 pH 调节剂，高浓度才是果酸。看到它排末尾基本不用担心，那是在调酸碱度。'),
    I('azelaic', '壬二酸', 'Azelaic Acid', ['杜鹃花酸'], ['exfol', 'white'], 0, {}, '祛痘、淡化痘印、改善玫瑰痤疮的多面手，孕期可用的少数功效酸之一。初期可能有刺痒感。'),

    /* --- 清洁表活 --- */
    I('cocoyl-glycinate', '椰油酰甘氨酸钾', 'Potassium Cocoyl Glycinate', ['椰油酰甘氨酸钾(氨基酸表活)'], ['clean'], 0, {}, '氨基酸表活的代表，清洁力与温和度平衡出色，泡沫绵密，敏感肌和晨洁首选。'),
    I('glutamate-surf', '椰油酰谷氨酸钠', 'Sodium Cocoyl Glutamate', ['椰油酰谷氨酸钠(氨基酸表活)'], ['clean'], 0, {}, '温和的氨基酸表活，洗后不紧绷，孕妇婴儿产品常用。'),
    I('sles', '月桂醇聚醚硫酸酯钠', 'Sodium Laureth Sulfate', ['sles', '月桂醇聚醚硫酸酯钠(sles)'], ['clean'], 0, { irrit: 1, clean: 1 }, '硫酸盐表活二号选手，清洁力强成本低。比 SLS 温和，但长期高浓度使用对干敏肌仍有刺激。冲洗型产品影响可控。'),
    I('sls', '月桂醇硫酸酯钠', 'Sodium Lauryl Sulfate', ['sls', '十二烷基硫酸钠', 'sodium lauryl sulfate'], ['clean'], 0, { irrit: 1, clean: 1 }, '清洁力最强的廉价表活，也是皮肤科做刺激实验的「阳性对照」。洗去型产品里健康皮可用，干敏肌建议避开。'),
    I('lauric', '月桂酸', 'Lauric Acid', ['十二酸'], ['clean'], 2, { clean: 1, comed: 1 }, '皂基洁面三剑客之一（脂肪酸+碱=皂基）。刮油力强、洗后干涩紧绷，干皮敏感肌慎用，大油田夏天会爱。'),
    I('myristic', '肉豆蔻酸', 'Myristic Acid', ['十四酸', '十四烷酸'], ['clean'], 3, { clean: 1, comed: 1 }, '皂基主力脂肪酸，泡沫丰富绵密但清洁力猛，本身还有中等致痘性，痘肌干皮留意。'),
    I('palmitic', '棕榈酸', 'Palmitic Acid', ['十六酸', '软脂酸'], ['clean'], 2, { clean: 1 }, '皂基脂肪酸之一，决定皂的硬度与泡沫持久度。在乳化体系里也作助剂出现。'),
    I('stearic', '硬脂酸', 'Stearic Acid', ['十八酸'], ['clean', 'tex'], 2, { clean: 1 }, '皂基脂肪酸兼乳化助剂。在面霜里是温和的增稠润肤成分，在洁面里则是皂基信号。'),
    I('koh', '氢氧化钾', 'Potassium Hydroxide', [], ['adj'], null, {}, '强碱，在洁面里与脂肪酸反应生成皂基（看到脂肪酸+氢氧化钾同框=皂基实锤）；在精华面霜里则只是微量 pH 调节，无需担心。'),
    I('naoh', '氢氧化钠', 'Sodium Hydroxide', [], ['adj'], null, {}, 'pH 调节剂，成品中实际残留微量，用来把配方调到目标酸碱度，本身不是风险信号。'),
    I('dea', '椰油酰胺 DEA', 'Cocamide DEA', ['椰油酰胺dea', '椰子油二乙醇酰胺'], ['clean', 'tex'], 1, {}, '增泡稳泡的辅助表活，二乙醇胺类杂质风险曾引发关注，正规原料已控制在安全范围。'),
    I('polyquat7', '聚季铵盐-7', 'Polyquaternium-7', [], ['tex'], 0, {}, '阳离子调理剂，洗去后留在皮肤上形成顺滑薄膜，「洗后不涩」的肤感多半来自它。'),

    /* --- 防晒 --- */
    I('zno', '氧化锌', 'Zinc Oxide', [], ['uv'], 0, {}, '物理防晒剂，全波段防护、温和稳定，敏感肌和儿童防晒的首选，还能轻微收敛舒缓。缺点是泛白。'),
    I('tio2', '二氧化钛', 'Titanium Dioxide', [], ['uv'], 0, {}, '物理防晒剂，UVB 防护强、UVA 偏弱，常与氧化锌搭档。纳米级颗粒的吸入争议仅限喷雾剂型。'),
    I('omc', '甲氧基肉桂酸乙基己酯', 'Ethylhexyl Methoxycinnamate', ['omc', '桂皮酸盐', 'octinoxate', '甲氧基肉桂酸辛酯'], ['uv'], 0, { controv: 1, preg: 1 }, '最常用的化学 UVB 防晒剂（OMC）。有微弱的类雌激素争议，欧盟评估合规浓度内安全，但谨慎派建议孕期回避。'),
    I('avobenzone', '丁基甲氧基二苯甲酰基甲烷', 'Butyl Methoxydibenzoylmethane', ['阿伏苯宗', 'avobenzone', 'parsol 1789'], ['uv'], 0, {}, '覆盖 UVA 的核心化学防晒剂（阿伏苯宗），光稳定性差需要复配稳定剂。'),
    I('tinosorb-s', '双-乙基己氧苯酚甲氧苯基三嗪', 'Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine', ['tinosorb s', '双乙基己氧苯酚甲氧苯基三嗪'], ['uv'], 0, {}, '新型广谱防晒剂，分子大不渗透、光稳定性好，欧洲新一代防晒的中坚力量。'),
    I('bensulfone', '苯基二苯并咪唑四磺酸酯二钠', 'Disodium Phenyl Dibenzimidazole Tetrasulfonate', [], ['uv'], 0, {}, '水溶性 UVA 防护剂，配方灵活度高，安全性记录良好。'),

    /* --- 防腐 --- */
    I('phenoxy', '苯氧乙醇', 'Phenoxyethanol', [], ['pres'], 0, { pres: 1 }, '最主流的防腐剂，法规限值 1%，安全性证据充分。常被当作成分表的「1% 分界线」参考——排在它后面的成分浓度都低于 1%。'),
    I('mp', '羟苯甲酯', 'Methylparaben', ['尼泊金甲酯', '甲酯'], ['pres'], 0, { pres: 1, controv: 1 }, 'Paraben 家族中最温和的一员。所谓的致癌争议源自设计有缺陷的研究，后续未能复现，主流监管机构认为合规使用安全。'),
    I('pp', '羟苯丙酯', 'Propylparaben', ['尼泊金丙酯', '丙酯'], ['pres'], 0, { pres: 1, controv: 1 }, 'Paraben 中碳链较长的一员，内分泌干扰争议比甲酯略多，欧盟对其在 3 岁以下儿童尿布区产品有限制，成人合规浓度内仍认为安全。'),
    I('mit', '甲基异噻唑啉酮', 'Methylisothiazolinone', ['mit', '卡松', '甲基异噻唑啉酮(mit)'], ['pres'], 0, { pres: 1, irrit: 1, controv: 1 }, '致敏率最高的主流防腐剂，欧盟已禁止用于驻留型产品（面霜精华等不冲洗品类），仅允许冲洗型产品微量使用。敏感肌看到它排在表中间就要留意。'),
    I('dmdm', 'DMDM 乙内酰脲', 'DMDM Hydantoin', ['dmdm乙内酰脲'], ['pres'], 0, { pres: 1, irrit: 1, controv: 1 }, '甲醛释放体类防腐剂，靠缓慢释放微量甲醛杀菌。合规浓度安全，但甲醛敏感人群应回避。'),
    I('imida', '咪唑烷基脲', 'Imidazolidinyl Urea', [], ['pres'], 0, { pres: 1, controv: 1 }, '甲醛释放体类防腐剂，抗菌谱广成本低，敏感肌谨慎。'),
    I('ethylhexylglycerin', '乙基己基甘油', 'Ethylhexylglycerin', [], ['pres', 'hyd'], 0, {}, '防腐增效剂，能大幅提升苯氧乙醇的防腐效率从而降低用量，本身温和保湿，「无防腐」体系常见成员。'),
    I('chlorphenesin', '氯苯甘醚', 'Chlorphenesin', [], ['pres'], 0, { pres: 1 }, '温和的辅助防腐剂，常与苯氧乙醇复配，安全性记录良好。'),
    I('hydroxyacetophenone', '对羟基苯乙酮', 'Hydroxyacetophenone', [], ['pres', 'antiox'], 0, {}, '不在防腐剂名录里的「防腐替代成分」，「无添加防腐剂」宣称的技术支柱之一，温和。'),

    /* --- 香精香料 --- */
    I('parfum', '香精', 'Parfum', ['fragrance', '日用香精', '香料'], ['frag'], null, { frag: 1 }, '成分表里的「黑箱」——一个名字背后可能藏着几十种香料单体，其中部分是常见致敏原。健康皮无碍，敏感肌和湿疹体质建议选无香。'),
    I('limonene', '柠檬烯', 'Limonene', [], ['frag'], null, { frag: 1 }, '柑橘香来源，欧盟规定的 26 种必须单独标注的致敏香料之一，氧化后致敏性升高。'),
    I('linalool', '芳樟醇', 'Linalool', [], ['frag'], null, { frag: 1 }, '薰衣草般的花香单体，同样属于 26 种致敏香料标注清单，本身温和但氧化产物易致敏。'),
    I('geraniol', '香叶醇', 'Geraniol', [], ['frag'], null, { frag: 1 }, '玫瑰香调香料单体，26 种致敏香料清单成员。'),
    I('citronellol', '香茅醇', 'Citronellol', [], ['frag'], null, { frag: 1 }, '玫瑰-柑橘调香料单体，致敏香料清单成员之一。'),
    I('lavender', '薰衣草油', 'Lavandula Angustifolia (Lavender) Oil', ['薰衣草精油', 'lavender oil'], ['frag', 'soothe'], null, { frag: 1 }, '精油类香料，助眠香调代表。精油≠安全，含芳樟醇等致敏单体，敏感肌驻留型产品中需谨慎。'),

    /* --- 乳化/增稠/肤感 --- */
    I('dimethicone', '聚二甲基硅氧烷', 'Dimethicone', ['硅油', '二甲硅油'], ['tex', 'emo'], 0, {}, '硅油本油，提供丝滑「硅感」、填平毛孔细纹，化学性质极其惰性，不致痘不吸收。「硅油堵塞毛孔」是流传多年的误解。'),
    I('cyclopenta', '环五聚二甲基硅氧烷', 'Cyclopentasiloxane', ['环五硅氧烷', '环五聚二甲基硅氧烷(d5)'], ['tex'], 0, {}, '挥发性硅油，涂抹时带来天鹅绒般顺滑然后挥发消失，「一抹化水」肤感的幕后功臣。'),
    I('carbomer', '卡波姆', 'Carbomer', [], ['tex'], 0, {}, '高分子增稠剂，把精华做出啫喱质地。用量极低（零点几），排位靠前反而是配方异常信号。'),
    I('xanthan', '黄原胶', 'Xanthan Gum', ['汉生胶'], ['tex'], 0, {}, '微生物发酵多糖增稠剂，食品级安全，让精华有「拉丝」质感。'),
    I('edta', 'EDTA 二钠', 'Disodium EDTA', ['edta二钠', '乙二胺四乙酸二钠'], ['adj'], 0, {}, '螯合剂，抓住配方里的金属离子防止氧化变质，用量微量，安心成分。')
  ];

  /* ============================================================
     冲突规则库
     ============================================================ */
  var ACIDS = ['salicylic', 'glycolic', 'lactic', 'mandelic', 'lactobionic'];
  var CONFLICTS = [
    {
      ids: ['retinol'], withAny: ACIDS, maxPos: 14, level: 'risk',
      title: '视黄醇 × 高浓度酸类同瓶',
      why: '视黄醇和果酸/水杨酸都会加速角质剥脱，同瓶高浓度共存意味着配方刺激性拉满——不是「成分相克」，而是你的脸可能扛不住双重剥脱，泛红脱皮风险直线上升。要么是产品本身走猛药路线（只适合耐受皮），要么说明配方师在堆料。建议这类产品隔天使用，并避开其他酸类产品。'
    },
    {
      ids: ['glycolic'], withAny: ['salicylic'], maxPos: 14, level: 'warn',
      title: '果酸 + 水杨酸叠罗汉',
      why: 'AHA（果酸）剥表层角质，BHA（水杨酸）钻毛孔溶油脂，机制不同但刺激叠加。同瓶复配在医美级「复合酸」产品里确实存在，但那是精密计算过的体系——如果你同时在用好几种酸类产品，烂脸率会指数级上升。用后务必加强保湿和防晒。'
    },
    {
      ids: ['retinol'], withAny: ['laa'], maxPos: 12, level: 'warn',
      title: '视黄醇 × 原型 VC 的 pH 之争',
      why: '原型 VC 需要 pH 3.5 以下的强酸环境才能稳定起效，而视黄醇偏爱中性的温柔乡——同一瓶里两者总有一个在「憋屈」状态下效率打折。这不致命，但提示这瓶产品的配方设计有取舍：更科学的做法是早 C 晚 A 分开用。'
    },
    {
      ids: ['niacinamide'], withAny: ['laa'], maxPos: 10, level: 'note',
      title: '烟酰胺 × 原型 VC：老冤家新和解',
      why: '「烟酰胺遇 VC 产生烟酸烂脸」是流传甚广的说法，源头是早年原料纯度不足加上高温长时间存放。现代高纯度原料在常规配方条件下基本不会发生，两者提亮机制还能互补。标注为「争议」而非禁忌——除非你是极度敏感肌，否则无需刻意回避。'
    },
    {
      ids: ['alcohol-denat'], withAny: ['parfum', 'lavender'], maxPos: 6, maxPosB: 16, level: 'warn',
      title: '高浓度酒精 × 香精：刺激放大器',
      why: '酒精排位靠前说明含量不低，它作为促渗剂会提升香精中单体的渗透——对健康油皮是清爽肤感，对敏感肌则等于把致敏原直接送进皮肤深处。这个组合的「烂脸潜质」取决于你的屏障状态。'
    },
    {
      ids: ['retinol'], withAny: ['hpr', 'retinyl-palmitate'], maxPos: 12, level: 'note',
      title: '维 A 类堆叠：1+1 不等于 2',
      why: '视黄醇与其他维 A 衍生物同瓶，抗老效果并不会成倍增加——它们作用在同一个受体通路上，天花板就在那里。堆叠的主要意义是营销话术和边际提升，但刺激性是实打实叠加的。孕期请直接回避整瓶。'
    },
    {
      ids: ['mit'], withAny: [], special: 'mit-rinse', level: 'note',
      title: 'MIT 防腐剂使用场景存疑',
      why: '甲基异噻唑啉酮（MIT）致敏率高，欧盟已禁止用于驻留型产品（精华、面霜、乳液这类不洗的）。如果这瓶是驻留型产品且含 MIT，敏感肌建议直接跳过；冲洗型产品（洁面、洗发水）则风险可控。'
    },
    {
      special: 'multi-acid', level: 'risk',
      title: '三重酸叠加：角质层的混合双打',
      why: '检测到 3 种以上去角质酸同时排在成分表前 14 位。复合酸配方不是不能有，但这意味着它是彻头彻尾的「猛药」——每周用 2-3 次顶天了，期间停用视黄醇和其他酸，防晒做到位。敏感肌看到这种配方请绕道。'
    }
  ];

  /* ============================================================
     示例产品
     ============================================================ */
  var SAMPLES = {
    serum: {
      name: '焕活修护精华（示例）',
      text: '水、烟酰胺、丁二醇、甘油、泛醇、3-o-乙基抗坏血酸、视黄醇、羟基频哪酮视黄酸酯、角鲨烷、神经酰胺 NP、β-葡聚糖、积雪草提取物、透明质酸钠、甘草酸二钾、尿囊素、腺苷、麦角硫因、聚二甲基硅氧烷、卡波姆、卵磷脂、苯氧乙醇、乙基己基甘油、EDTA 二钠、黄细心根提取物、浮游生物提取物'
    },
    cleanser: {
      name: '皂基净透洁面（示例）',
      text: '水、肉豆蔻酸、硬脂酸、甘油、氢氧化钾、月桂酸、棕榈酸、椰油酰胺 DEA、乙二醇二硬脂酸酯、聚季铵盐-7、EDTA 二钠、香精、柠檬烯、芳樟醇、苯氧乙醇、羟苯甲酯、甲基异噻唑啉酮、薄荷醇'
    },
    power: {
      name: '高浓度焕肤猛药精华（示例）',
      text: '水、变性乙醇、羟基乙酸、乳酸、烟酰胺、水杨酸、抗坏血酸、视黄醇、丙二醇、扁桃酸、氢氧化钠、黄原胶、苯氧乙醇、香精、柠檬烯、芳樟醇、羟苯甲酯、EDTA 二钠、甘草酸二钾、泛醇、透明质酸钠、生物糖胶-1'
    },
    lotion: {
      name: '美白淡斑乳液（示例）',
      text: '水、甘油、丁二醇、辛酸/癸酸甘油三酯、烟酰胺、聚二甲基硅氧烷、3-o-乙基抗坏血酸、凝血酸、α-熊果苷、鲸蜡硬脂醇、牛油果树果脂、泛醇、生育酚、甘草酸二钾、黄原胶、苯氧乙醇、氯苯甘醚、香精、香叶醇、香茅醇、羟苯丙酯、EDTA 二钠、透明质酸钠、柠檬酸、芍药根提取物、欧洲越桔果提取物'
    }
  };

  /* ============================================================
     解析与匹配
     ============================================================ */
  function norm(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9一-鿿βα]/g, '');
  }

  // 建立索引：归一化名称/INCI/别名 -> 成分 id
  var INDEX = {};
  function buildIndex() {
    ING_DB.forEach(function (e) {
      var keys = [e.zh, e.inci].concat(e.alias);
      keys.forEach(function (k) {
        var nk = norm(k);
        if (nk && !INDEX[nk]) INDEX[nk] = e.id;
      });
    });
  }
  buildIndex();

  function byId(id) {
    for (var i = 0; i < ING_DB.length; i++) if (ING_DB[i].id === id) return ING_DB[i];
    return null;
  }

  // 解析成分表文本为 token 数组
  function parseList(text) {
    var s = String(text || '').trim();
    if (!s) return [];
    // 去掉「成分：」「全成分:」等前缀
    s = s.replace(/^[^一-鿿\w]{0,4}(全?成分|配料|ingredients?)\s*[:：]\s*/i, '');
    var hasSep = /[、，,;；\n\/]/.test(s);
    var parts;
    if (hasSep) {
      parts = s.split(/[、，,;；\n\/]+/);
    } else if (/\s/.test(s)) {
      var ws = s.split(/\s+/).filter(function (t) { return t.length; });
      parts = ws.length >= 2 ? ws : [s];
    } else {
      parts = [s];
    }
    var out = [];
    parts.forEach(function (p) {
      // 清理行首序号、括号含量、多余空白
      var t = p.replace(/^\s*[\d]+[.、\)]\s*/, '').replace(/（[^）]*）|\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      // 全角空格残留
      t = t.replace(/　/g, ' ').trim();
      if (t && t.length <= 40) out.push(t);
    });
    return out;
  }

  // 模糊匹配单个 token -> 成分 id
  function matchOne(token) {
    var nk = norm(token);
    if (!nk) return null;
    if (INDEX[nk]) return INDEX[nk];
    // 子串匹配：token 含 key 或 key 含 token，取最长 key
    var minLen = /^[a-z0-9]+$/.test(nk) ? 5 : 3;
    if (nk.length < minLen) return null;
    var best = null, bestLen = 0;
    Object.keys(INDEX).forEach(function (key) {
      if (key.length < minLen) return;
      if (nk.indexOf(key) >= 0 || key.indexOf(nk) >= 0) {
        if (key.length > bestLen) { bestLen = key.length; best = INDEX[key]; }
      }
    });
    return best;
  }

  /* ============================================================
     位置权重与肤质权重
     ============================================================ */
  function posWeight(pos) {
    if (pos <= 3) return 1;
    if (pos <= 6) return 0.8;
    if (pos <= 10) return 0.6;
    if (pos <= 15) return 0.4;
    return 0.2;
  }

  var SKIN_LABELS = {
    normal: '普通肤质', dry: '干皮', oily: '油皮/痘肌', sensitive: '敏感肌', pregnant: '孕期/备孕'
  };

  function skinMultiplier(skin, type) {
    var M = {
      pregnant: { preg: 2.5, alcohol: 1.3, photo: 1.2, controv: 1.6 },
      sensitive: { irrit: 1.8, alcohol: 1.8, frag: 2, clean: 1.4, controv: 1.4 },
      dry: { alcohol: 1.7, clean: 1.5, irrit: 1.2 },
      oily: { comed: 2.2, frag: 1.1 },
      normal: { comed: 1.4 }
    };
    return ((M[skin] || {})[type]) || 1;
  }

  /* ============================================================
     核心分析
     ============================================================ */
  function analyze(text, skin) {
    skin = skin || 'normal';
    var tokens = parseList(text);
    var items = [];
    var unknown = [];
    var seen = {};

    tokens.forEach(function (t) {
      var id = matchOne(t);
      if (id) {
        var e = byId(id);
        items.push({ raw: t, id: id, entry: e, pos: items.length + 1, dup: !!seen[id] });
        seen[id] = true;
      } else {
        unknown.push(t);
      }
    });

    var known = items.filter(function (x) { return !x.dup; });

    // --- 功效构成（按主功效归位） ---
    var catCounts = {};
    known.forEach(function (x) {
      var c = catOf(x.entry.fn);
      catCounts[c] = (catCounts[c] || 0) + 1;
    });

    // --- 提示生成 ---
    var alerts = [];
    function pushAlert(sev, type, entry, pos, title, desc) {
      alerts.push({ sev: sev, type: type, id: entry ? entry.id : null, pos: pos, title: title, desc: desc });
    }
    function posWord(pos) {
      if (pos <= 5) return '排位 #' + pos + '，含量不低';
      if (pos <= 10) return '排位 #' + pos + '，含量中等';
      return '排位 #' + pos + '，含量较低，风险随之下降';
    }

    known.forEach(function (x) {
      var e = x.entry, pos = x.pos, f = e.flags, w = posWeight(pos);

      if (f.alcohol) {
        var sev = (skin === 'dry' || skin === 'sensitive') && pos <= 6 ? 'risk' : (pos <= 5 ? 'warn' : 'note');
        pushAlert(sev, 'alcohol', e, pos, '酒精（变性乙醇）' + posWord(pos),
          (skin === 'dry' ? '干皮遇上高浓度酒精容易越用越干、屏障受损。' :
           skin === 'sensitive' ? '敏感肌对酒精促渗的刺激尤其敏感，泛红刺痛风险高。' :
           skin === 'pregnant' ? '孕期建议回避高酒精含量的驻留型产品。' :
           '酒精带来清爽肤感但挑人，油皮耐受皮无碍，干敏皮需留意。'));
      }
      if (f.frag) {
        pushAlert(pos <= 12 ? (skin === 'sensitive' ? 'warn' : 'note') : 'note', 'frag', e, pos,
          '香料成分「' + e.zh + '」' + posWord(pos),
          e.id === 'parfum'
            ? '香精是成分表里的黑箱，可能含多种致敏单体。' + (skin === 'sensitive' ? '敏感肌建议直接选无香产品。' : '健康皮无碍。')
            : '欧盟 26 种致敏香料清单成员或精油类香料，' + (skin === 'sensitive' ? '敏感肌致敏风险需重视。' : '含量低时风险可控。'));
      }
      if (f.pres) {
        if (e.id === 'mit') {
          pushAlert(skin === 'sensitive' ? 'risk' : 'warn', 'pres', e, pos, '高致敏防腐剂 MIT',
            '甲基异噻唑啉酮是致敏率最高的主流防腐剂，欧盟已禁用于驻留型产品。若这瓶是精华/面霜等不冲洗的品类，敏感肌建议回避。');
        } else if (f.controv) {
          pushAlert('note', 'pres', e, pos, '争议性防腐剂「' + e.zh + '」',
            e.id === 'dmdm' || e.id === 'imida'
              ? '甲醛释放体类防腐剂，靠释放微量甲醛防腐，合规使用安全，但甲醛敏感人群应回避。'
              : 'Parabens 类的内分泌干扰争议源自未能复现的研究，主流监管机构认为合规浓度内安全——知道争议存在即可，不必恐慌。');
        }
        // 苯氧乙醇不报警——太常见且安全
      }
      if (f.preg) {
        var pregSev = skin === 'pregnant' ? 'risk' : 'note';
        pushAlert(pregSev, 'preg', e, pos, '孕期慎用成分「' + e.zh + '」',
          e.id === 'salicylic'
            ? '高浓度水杨酸大面积长期使用孕期建议回避（局部短时使用风险低）。' + (skin === 'pregnant' ? '你选择了孕期模式，此项按高风险计。' : '')
            : e.id === 'omc'
            ? '化学防晒剂 OMC 存在微弱类雌激素争议，谨慎派建议孕期回避。' + (skin === 'pregnant' ? '你选择了孕期模式，此项按高风险计。' : '')
            : '维 A 类成分：口服致畸证据明确，外用虽吸收有限但主流建议孕期哺乳期一律回避。' + (skin === 'pregnant' ? '你选择了孕期模式，此项按高风险计。' : '非孕期使用注意防晒即可。'));
      }
      if (f.comed || (e.comed !== null && e.comed >= 3)) {
        if (pos <= 12) {
          var oilSkin = skin === 'oily';
          pushAlert(oilSkin && pos <= 8 ? 'warn' : 'note', 'comed', e, pos,
            '致痘风险 ' + e.comed + ' 级的「' + e.zh + '」' + posWord(pos),
            oilSkin
              ? '油皮/痘肌模式下重点提示：该成分在高浓度下闷痘概率不低，冲洗型产品影响小，驻留型需谨慎。'
              : '致痘评级源于纯品测试，实际配方中浓度低得多。非痘肌可忽略，痘肌留意驻留型产品。');
        }
      }
      if (f.irrit && !f.alcohol && !f.pres && e.id !== 'niacinamide') {
        var acidNote = catOf(e.fn) === 'exfol' || e.id === 'retinol' || e.id === 'hpr';
        if (acidNote) {
          pushAlert(skin === 'sensitive' && pos <= 10 ? 'warn' : 'note', 'irrit', e, pos,
            '功效猛药「' + e.zh + '」' + posWord(pos),
            '去角质/抗老猛药需要建立耐受，初次使用从低频少量开始。' + (skin === 'sensitive' ? '敏感肌建议先做耳后测试。' : ''));
        }
      }
      if (f.clean && pos <= 8) {
        pushAlert(skin === 'dry' || skin === 'sensitive' ? 'warn' : 'note', 'clean', e, pos,
          '强力清洁信号「' + e.zh + '」',
          '脂肪酸/硫酸盐表活排位靠前，典型的皂基或强清洁配方，刮油力猛。大油田夏天适用，' +
          (skin === 'dry' || skin === 'sensitive' ? '但你是' + SKIN_LABELS[skin] + '，洗后紧绷泛红风险高，建议换氨基酸洁面。' : '干敏皮慎用。') +
          '好在是冲洗型产品，接触时间短。');
      }
      if (f.photo && pos <= 10) {
        pushAlert('note', 'photo', e, pos, '「' + e.zh + '」需配合防晒',
          '该成分会加速角质更新或本身见光不稳定，白天使用必须搭配防晒，否则功效打折还可能反黑。');
      }
    });

    // --- 正面提示 ---
    var goodActives = known.filter(function (x) {
      return x.pos <= 6 && !x.entry.flags.irrit && !x.entry.flags.preg && !x.entry.flags.alcohol &&
        ['white', 'antiox', 'soothe', 'antiage', 'hyd'].indexOf(catOf(x.entry.fn)) >= 0;
    });
    if (goodActives.length) {
      var names = goodActives.slice(0, 3).map(function (x) { return x.entry.zh; }).join('、');
      pushAlert('good', 'good', null, goodActives[0].pos, '活性成分排位诚意不错',
        names + ' 出现在成分表前 6 位，说明有效浓度大概率给足了，不是「概念性添加」。');
    }

    // --- 冲突检测 ---
    var conflicts = [];
    function findPos(id) {
      for (var i = 0; i < known.length; i++) if (known[i].id === id) return known[i].pos;
      return -1;
    }
    CONFLICTS.forEach(function (rule) {
      if (rule.special === 'multi-acid') {
        var acidHits = ACIDS.map(findPos).filter(function (p) { return p > 0 && p <= 14; });
        if (acidHits.length >= 3) {
          conflicts.push({ level: rule.level, title: rule.title, why: rule.why, pair: acidHits.length + ' 种酸同框' });
        }
        return;
      }
      if (rule.special === 'mit-rinse') {
        if (findPos('mit') > 0) {
          conflicts.push({ level: rule.level, title: rule.title, why: rule.why, pair: '甲基异噻唑啉酮' });
        }
        return;
      }
      rule.ids.forEach(function (a) {
        var pa = findPos(a);
        if (pa < 0 || pa > rule.maxPos) return;
        rule.withAny.forEach(function (b) {
          var pb = findPos(b);
          var maxB = rule.maxPosB || rule.maxPos;
          if (pb < 0 || pb > maxB) return;
          conflicts.push({
            level: rule.level, title: rule.title, why: rule.why,
            pair: byId(a).zh + '（#' + pa + '） × ' + byId(b).zh + '（#' + pb + '）'
          });
        });
      });
    });
    // 去重（同一标题只留一条）
    var seenTitle = {};
    conflicts = conflicts.filter(function (c) {
      if (seenTitle[c.title]) return false;
      seenTitle[c.title] = true;
      return true;
    });

    // --- 评分 ---
    var WEIGHTS = { alcohol: 7, frag: 5, pres: 8, preg: 15, comed: 8, irrit: 6, clean: 6, photo: 3, controv: 5 };
    var SEV_MULT = { risk: 1.2, warn: 0.8, note: 0.4, good: 0 };
    var deduct = 0;
    alerts.forEach(function (a) {
      if (!WEIGHTS[a.type]) return;
      deduct += WEIGHTS[a.type] * posWeight(a.pos || 20) * (SEV_MULT[a.sev] || 0.4) * skinMultiplier(skin, a.type);
    });
    conflicts.forEach(function (c) {
      deduct += c.level === 'risk' ? 8 : c.level === 'warn' ? 4 : 1;
    });
    if (goodActives.length) deduct -= 2;
    var score = Math.max(5, Math.min(98, Math.round(92 - deduct)));

    var level = score >= 80 ? 'good' : score >= 60 ? 'warn' : 'risk';
    var levelLabel = level === 'good' ? '配方安心' : level === 'warn' ? '局部注意' : '谨慎使用';

    // --- 肤质适配 ---
    function has(id) { return findPos(id) > 0; }
    function inTop(id, n) { var p = findPos(id); return p > 0 && p <= n; }
    function anyComedogenicTop() {
      return known.some(function (x) { return x.pos <= 10 && x.entry.comed !== null && x.entry.comed >= 3; });
    }
    function anyIrritant() {
      return known.some(function (x) { return (x.entry.flags.irrit || x.entry.flags.frag || x.entry.flags.alcohol) && x.pos <= 12; });
    }
    function anyPreg() {
      return known.some(function (x) { return x.entry.flags.preg; });
    }
    function anyStrongClean() {
      return known.some(function (x) { return x.entry.flags.clean && x.pos <= 8; });
    }
    var fits = {
      dry: inTop('alcohol-denat', 6) || anyStrongClean() ? 'no' : (inTop('laa', 6) || inTop('retinol', 6) || inTop('glycolic', 6) ? 'mid' : 'yes'),
      oily: anyComedogenicTop() ? 'no' : 'yes',
      sensitive: anyIrritant() ? 'no' : 'yes',
      pregnant: anyPreg() ? 'no' : 'yes'
    };
    // 油皮加分逻辑：酒精/皂基对油皮不算坏事，不改 yes；痘肌已被 comedogenic 覆盖

    // --- 配方画像 ---
    function countCat(c) { return catCounts[c] || 0; }
    var mains = [];
    var order = ['white', 'antiage', 'exfol', 'uv', 'clean', 'antiox', 'soothe', 'hyd'];
    order.forEach(function (c) {
      if (countCat(c) >= 1 && mains.length < 3) {
        var strength = countCat(c) >= 3 ? 2 : 1;
        mains.push({ c: c, strength: strength });
      }
    });
    var profile = '';
    if (!known.length) {
      profile = '没有识别到已收录的成分，无法生成画像。';
    } else if (mains.length) {
      var mainTxt = mains.map(function (m) {
        return (m.strength >= 2 ? '主打' : '兼顾') + '「' + CATS[m.c].label + '」';
      }).join('，');
      profile = '配方画像：' + mainTxt + '。';
      if (countCat('clean') >= 3) profile += '多种清洁表活复配，典型洗去型产品骨架。';
      if (countCat('emo') >= 3) profile += '油脂体系厚实，滋润挂配方。';
    }

    // --- 判定文案 ---
    var verdictTitle, verdictText;
    var riskCount = alerts.filter(function (a) { return a.sev === 'risk'; }).length;
    var warnCount = alerts.filter(function (a) { return a.sev === 'warn'; }).length;
    if (level === 'good') {
      verdictTitle = '这瓶配方整体让人放心';
      verdictText = '没有检出高风险信号，' + (warnCount ? warnCount + ' 条小提示多属「知道就好」级别。' : '提示项也很少。') + profile;
    } else if (level === 'warn') {
      verdictTitle = '配方能打，但有几个点要留心';
      verdictText = '检出 ' + riskCount + ' 条风险提示、' + warnCount + ' 条注意提示。多数与肤质匹配度有关——先看下方逐条提示，再对照右侧肤质适配结论。' + profile;
    } else {
      verdictTitle = '对你而言，这瓶要慎重';
      verdictText = '在你当前的肤质设定（' + SKIN_LABELS[skin] + '）下检出多个高风险信号。不是说产品本身违规，而是它和你的皮肤状态八字不合，换肤质设定会得到不同结论。' + profile;
    }

    return {
      tokens: tokens, items: items, known: known, unknown: unknown,
      catCounts: catCounts, alerts: alerts, conflicts: conflicts,
      score: score, level: level, levelLabel: levelLabel,
      verdictTitle: verdictTitle, verdictText: verdictText,
      fits: fits, skin: skin, goodActives: goodActives,
      recognizedCount: known.length
    };
  }

  /* ============================================================
     对比
     ============================================================ */
  function compareTwo(textA, textB) {
    var a = analyze(textA, 'normal');
    var b = analyze(textB, 'normal');
    var idsA = {}, idsB = {};
    a.known.forEach(function (x) { idsA[x.id] = x; });
    b.known.forEach(function (x) { idsB[x.id] = x; });
    var shared = [], onlyA = [], onlyB = [];
    Object.keys(idsA).forEach(function (id) {
      if (idsB[id]) shared.push({ id: id, entry: byId(id), posA: idsA[id].pos, posB: idsB[id].pos });
      else onlyA.push({ id: id, entry: byId(id), pos: idsA[id].pos });
    });
    Object.keys(idsB).forEach(function (id) {
      if (!idsA[id]) onlyB.push({ id: id, entry: byId(id), pos: idsB[id].pos });
    });
    shared.sort(function (x, y) { return x.posA - y.posA; });
    onlyA.sort(function (x, y) { return x.pos - y.pos; });
    onlyB.sort(function (x, y) { return x.pos - y.pos; });
    var union = Object.keys(idsA).concat(Object.keys(idsB).filter(function (id) { return !idsA[id]; })).length;
    var overlapRate = union ? shared.length / union : 0;
    return {
      a: a, b: b, shared: shared, onlyA: onlyA, onlyB: onlyB,
      overlapRate: overlapRate, unionCount: union
    };
  }

  /* ============================================================
     Node 导出（测试用）
     ============================================================ */
  var api = {
    ING_DB: ING_DB, CONFLICTS: CONFLICTS, SAMPLES: SAMPLES, CATS: CATS,
    parseList: parseList, matchOne: matchOne, analyze: analyze, compareTwo: compareTwo,
    posWeight: posWeight, skinMultiplier: skinMultiplier
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    return;
  }
  if (typeof document === 'undefined') {
    // Node 环境（ESM 加载测试）：只导出核心逻辑，不启动 UI
    globalThis.__LENSINCI_CORE__ = api;
    return;
  }

  /* ============================================================
     以下为 UI 层（浏览器）
     ============================================================ */
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var state = {
    skin: 'normal',
    result: null,
    listFilter: 'all',
    lastInput: ''
  };

  /* ---------------- toast ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function copyText(text, okMsg) {
    function done() { toast(okMsg); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); }
      catch (e) { toast('复制失败，请手动选择复制'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  /* ---------------- 渲染：判定面板 ---------------- */
  function renderVerdict(r) {
    var panel = $('verdictPanel');
    panel.className = 'panel verdict-panel' + (r.level !== 'good' ? ' lv-' + (r.level === 'warn' ? 'warn' : 'risk') : '');

    // 评分环
    var svg = $('scoreRing');
    var rr = 52, cx = 65, cy = 65, circ = 2 * Math.PI * rr;
    var frac = r.score / 100;
    var color = r.level === 'good' ? '#16a34a' : r.level === 'warn' ? '#d97706' : '#dc2626';
    svg.innerHTML =
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="rgba(20,33,43,.07)" stroke-width="12"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="' + color + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (frac * circ) + ' ' + circ + '"/>';
    $('scoreNum').textContent = r.score;
    $('scoreNum').style.color = color;
    $('verdictBadge').textContent = r.levelLabel;
    $('verdictTitle').textContent = r.verdictTitle;
    $('verdictText').textContent = r.verdictText;

    // 肤质适配
    var fitBox = $('verdictFits');
    fitBox.innerHTML = '';
    var FIT_LABEL = { yes: '合适', mid: '慎用', no: '不推荐' };
    var FIT_ICON = { yes: '✓', mid: '~', no: '✕' };
    [['dry', '干皮'], ['oily', '油皮/痘肌'], ['sensitive', '敏感肌'], ['pregnant', '孕期']].forEach(function (pair) {
      var v = r.fits[pair[0]];
      var chip = document.createElement('span');
      chip.className = 'fit-chip ' + (v === 'yes' ? 'yes' : v === 'mid' ? 'mid' : 'no');
      chip.textContent = FIT_ICON[v] + ' ' + pair[1] + ' · ' + FIT_LABEL[v];
      chip.style.fontWeight = state.skin === pair[0] ? '900' : '';
      if (state.skin === pair[0] || (state.skin === 'oily' && pair[0] === 'oily')) {
        chip.style.boxShadow = '0 0 0 2px rgba(20,33,43,.25)';
      }
      fitBox.appendChild(chip);
    });

    $('verdictMeta').textContent = '识别 ' + r.recognizedCount + '/' + r.tokens.length + ' 个成分 · 肤质视角：' + SKIN_LABELS[r.skin];
  }

  /* ---------------- 渲染：功效构成 ---------------- */
  function renderComp(r) {
    var svg = $('compDonut');
    var rr = 52, cx = 65, cy = 65, circ = 2 * Math.PI * rr;
    var total = r.recognizedCount;
    var html = '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="rgba(20,33,43,.07)" stroke-width="17"/>';
    var keys = Object.keys(r.catCounts).sort(function (a, b) { return r.catCounts[b] - r.catCounts[a]; });
    var offset = 0;
    if (total > 0) {
      keys.forEach(function (k) {
        var fr = r.catCounts[k] / total;
        var len = Math.max(0, fr * circ - 1.5);
        html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="' + CATS[k].color + '" stroke-width="17" stroke-dasharray="' + len + ' ' + (circ - len) + '" stroke-dashoffset="' + (-offset) + '" stroke-linecap="butt"/>';
        offset += fr * circ;
      });
    }
    svg.innerHTML = html;
    $('compTotal').textContent = total;
    var leg = $('compLegend');
    leg.innerHTML = '';
    keys.forEach(function (k) {
      var li = document.createElement('li');
      li.innerHTML = '<i class="sw" style="background:' + CATS[k].color + '"></i>' + CATS[k].label +
        '<b>' + r.catCounts[k] + ' 个 · ' + Math.round(r.catCounts[k] / total * 100) + '%</b>';
      leg.appendChild(li);
    });
  }

  /* ---------------- 渲染：提示卡片 ---------------- */
  var SEV_ORDER = { risk: 0, warn: 1, note: 2, good: 3 };
  var SEV_ICON = { risk: '⛔', warn: '⚠️', note: 'ℹ️', good: '✅' };
  function renderAlerts(r) {
    var box = $('alertList');
    box.innerHTML = '';
    var sorted = r.alerts.slice().sort(function (a, b) { return SEV_ORDER[a.sev] - SEV_ORDER[b.sev]; });
    $('alertCount').textContent = sorted.filter(function (a) { return a.sev !== 'good'; }).length;
    if (!sorted.length) {
      box.innerHTML = '<div class="alert-none">没有检出任何提示项——要么配方真的很干净，要么大部分成分未收录。</div>';
      return;
    }
    sorted.slice(0, 14).forEach(function (a, i) {
      var card = document.createElement('div');
      card.className = 'alert-card sev-' + a.sev;
      card.style.animationDelay = (i * 0.05) + 's';
      card.innerHTML =
        '<span class="alert-ic">' + SEV_ICON[a.sev] + '</span>' +
        '<div class="alert-main"><div class="alert-title">' + esc(a.title) + '</div>' +
        '<div class="alert-desc">' + esc(a.desc) + '</div></div>' +
        (a.pos ? '<span class="alert-pos">#' + a.pos + '</span>' : '');
      box.appendChild(card);
    });
  }

  /* ---------------- 渲染：冲突 ---------------- */
  function renderConflicts(r) {
    var panel = $('conflictPanel');
    var box = $('conflictList');
    box.innerHTML = '';
    if (!r.conflicts.length) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    r.conflicts.forEach(function (c, i) {
      var lvl = c.level === 'risk' ? '' : c.level === 'warn' ? 'lvl-mid' : 'lvl-mid';
      var lvlTxt = c.level === 'risk' ? '高冲突' : c.level === 'warn' ? '需注意' : '争议提示';
      var parts = c.pair.split(' × ');
      var card = document.createElement('div');
      card.className = 'conflict-card ' + lvl;
      card.style.animationDelay = (i * 0.07) + 's';
      var pairHtml;
      if (parts.length === 2) {
        pairHtml = '<span class="conflict-ing">' + esc(parts[0]) + '</span><span class="conflict-x">×</span><span class="conflict-ing">' + esc(parts[1]) + '</span>';
      } else {
        pairHtml = '<span class="conflict-ing">' + esc(c.pair) + '</span>';
      }
      card.innerHTML =
        '<div class="conflict-pair">' + pairHtml + '<span class="conflict-lvl">' + lvlTxt + '</span></div>' +
        '<div class="conflict-why"><b>' + esc(c.title) + '</b> —— ' + esc(c.why) + '</div>';
      box.appendChild(card);
    });
  }

  /* ---------------- 渲染：逐条注解 ---------------- */
  function flagIcons(x) {
    var f = x.entry.flags, out = '';
    function ico(txt, cls, title) {
      out += '<span class="flag-ico ' + cls + '" title="' + title + '">' + txt + '</span>';
    }
    if (f.preg) ico('孕', 'risk', '孕期慎用');
    if (f.comed || (x.entry.comed !== null && x.entry.comed >= 3)) ico('痘', x.entry.comed >= 4 ? 'risk' : 'warn', '致痘风险 ' + x.entry.comed + ' 级');
    if (f.alcohol) ico('醇', 'warn', '酒精');
    if (f.frag) ico('香', 'warn', '香料/香精');
    if (f.pres && f.controv) ico('腐', 'warn', '争议性防腐剂');
    else if (f.irrit && !f.pres) ico('刺', 'warn', '刺激性提示');
    if (f.photo) ico('晒', 'warn', '需配合防晒');
    return out;
  }

  function miniFlags(x) {
    var e = x.entry, f = e.flags, out = '';
    function mf(txt, cls) { out += '<span class="mini-flag ' + cls + '">' + txt + '</span>'; }
    if (e.comed !== null && e.comed !== undefined) mf('致痘评级 ' + e.comed + '/5', e.comed >= 3 ? 'warn' : 'ok');
    if (f.preg) mf('孕期慎用', 'risk');
    if (f.alcohol) mf('酒精', 'warn');
    if (f.frag) mf('香料', 'warn');
    if (f.pres) mf('防腐剂' + (f.controv ? ' · 有争议' : ''), f.controv ? 'warn' : 'ok');
    if (f.irrit && !f.pres) mf('需建立耐受', 'warn');
    if (f.photo) mf('需防晒', 'warn');
    if (!out) mf('安心成分', 'ok');
    return out;
  }

  function renderList(r) {
    var box = $('ingRows');
    box.innerHTML = '';
    var items = r.items;
    $('listCount').textContent = items.length;

    var filtered = items.filter(function (x) {
      if (state.listFilter === 'top5') return x.pos <= 5;
      if (state.listFilter === 'flagged') return flagIcons(x).length > 0;
      return true;
    });
    if (!filtered.length) {
      box.innerHTML = '<div class="alert-none">当前筛选条件下没有成分。</div>';
    }
    filtered.forEach(function (x) {
      var e = x.entry;
      var cat = catOf(e.fn);
      var row = document.createElement('div');
      row.className = 'ing-row' + (x.pos <= 5 ? ' top5' : '');
      var dupNote = x.dup ? '（重复出现）' : '';
      row.innerHTML =
        '<div class="ing-row-main">' +
          '<span class="ing-pos">' + x.pos + '</span>' +
          '<span class="ing-name">' + esc(x.raw) + dupNote +
            (x.raw !== e.zh ? '<small>识别为 ' + esc(e.zh) + '</small>' : '') +
          '</span>' +
          '<span class="ing-flags">' + flagIcons(x) + '</span>' +
          '<span class="ing-cat" style="background:' + CATS[cat].color + '22;color:' + CATS[cat].color + ';border:1px solid ' + CATS[cat].color + '55">' + CATS[cat].label + '</span>' +
          '<button class="ing-more" aria-label="展开详情">▾</button>' +
        '</div>' +
        '<div class="ing-detail"><div class="ing-detail-inner">' +
          esc(e.note) +
          '<span class="inci">INCI: ' + esc(e.inci) + ' · 功效：' + e.fn.map(function (f) { return CATS[f] ? CATS[f].label : f; }).join(' / ') + '</span>' +
          '<span class="flags-line">' + miniFlags(x) + '</span>' +
        '</div></div>';
      row.querySelector('.ing-row-main').addEventListener('click', function () {
        var open = row.classList.toggle('open');
        var det = row.querySelector('.ing-detail');
        det.style.maxHeight = open ? det.scrollHeight + 'px' : '0px';
      });
      box.appendChild(row);
    });

    // 未识别
    var ub = $('unknownBox');
    if (r.unknown.length) {
      ub.hidden = false;
      $('unknownCount').textContent = r.unknown.length;
      var uc = $('unknownChips');
      uc.innerHTML = '';
      r.unknown.forEach(function (t) {
        var chip = document.createElement('span');
        chip.className = 'unknown-chip';
        chip.textContent = t;
        uc.appendChild(chip);
      });
    } else {
      ub.hidden = true;
    }
  }

  /* ---------------- 分析报告 ---------------- */
  function buildReport(r) {
    var lines = [];
    lines.push('🔬 成分镜 LensINCI · 成分表分析报告');
    lines.push('——————————————');
    lines.push('📊 安心指数：' + r.score + '/100（' + r.levelLabel + '）· 肤质视角：' + SKIN_LABELS[r.skin]);
    lines.push('🧬 识别成分：' + r.recognizedCount + '/' + r.tokens.length + ' 个' + (r.unknown.length ? '（' + r.unknown.length + ' 个未收录）' : ''));
    lines.push('');
    lines.push('【功效构成】');
    Object.keys(r.catCounts).sort(function (a, b) { return r.catCounts[b] - r.catCounts[a]; }).forEach(function (k) {
      lines.push('· ' + CATS[k].label + '：' + r.catCounts[k] + ' 个');
    });
    var warns = r.alerts.filter(function (a) { return a.sev !== 'good'; });
    if (warns.length) {
      lines.push('');
      lines.push('【风险提示】');
      warns.forEach(function (a) {
        var mark = a.sev === 'risk' ? '⛔' : a.sev === 'warn' ? '⚠️' : 'ℹ️';
        lines.push(mark + ' ' + a.title);
      });
    }
    if (r.conflicts.length) {
      lines.push('');
      lines.push('【成分冲突】');
      r.conflicts.forEach(function (c) {
        lines.push('⚡ ' + c.title + '（' + c.pair + '）');
      });
    }
    lines.push('');
    lines.push('【肤质适配】');
    var FL = { yes: '合适 ✓', mid: '慎用 ~', no: '不推荐 ✕' };
    lines.push('干皮 ' + FL[r.fits.dry] + ' · 油皮/痘肌 ' + FL[r.fits.oily] + ' · 敏感肌 ' + FL[r.fits.sensitive] + ' · 孕期 ' + FL[r.fits.pregnant]);
    lines.push('');
    lines.push('—— 由「成分镜 LensINCI」生成 · 分析仅供参考，不构成医疗建议');
    return lines.join('\n');
  }

  /* ---------------- 分析主流程 ---------------- */
  function runAnalysis(scroll) {
    var text = $('ingInput').value;
    if (!text.trim()) {
      toast('先粘贴一段成分表，或载入示例');
      return;
    }
    var r = analyze(text, state.skin);
    if (!r.items.length) {
      toast('没有识别到任何成分，检查一下粘贴格式？');
      return;
    }
    state.result = r;
    state.lastInput = text;
    $('emptyResults').hidden = true;
    var res = $('results');
    res.hidden = false;
    res.classList.remove('show');
    void res.offsetWidth;
    res.classList.add('show');
    renderVerdict(r);
    renderComp(r);
    renderAlerts(r);
    renderConflicts(r);
    renderList(r);
    saveLocal();
    if (scroll) {
      res.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function saveLocal() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        input: state.lastInput, skin: state.skin, ts: Date.now()
      }));
    } catch (e) { /* 静默失败 */ }
  }
  function loadLocal() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || !d.input) return null;
      return d;
    } catch (e) { return null; }
  }

  /* ---------------- 对比 ---------------- */
  function flagDot(x) {
    var f = x.entry.flags;
    var out = '';
    if (f.preg || f.comed || (x.entry.comed !== null && x.entry.comed >= 3)) out += '<span class="fl">●</span>';
    else if (f.alcohol || f.frag || f.controv || f.irrit) out += '<span class="fu">●</span>';
    return out;
  }

  function runCompare() {
    var ta = $('cmpInputA').value, tb = $('cmpInputB').value;
    if (!ta.trim() || !tb.trim()) {
      toast('两边都要贴成分表才能对比');
      return;
    }
    var res = compareTwo(ta, tb);
    var nameA = $('cmpNameA').value.trim() || '产品 A';
    var nameB = $('cmpNameB').value.trim() || '产品 B';
    $('cmpEmpty').hidden = true;
    var box = $('cmpResults');
    box.hidden = false;
    box.classList.remove('show');
    void box.offsetWidth;
    box.classList.add('show');

    // 统计
    var stats = $('cmpStats');
    function statCol(cls, dotCls, name, r) {
      var riskN = r.alerts.filter(function (a) { return a.sev === 'risk'; }).length;
      var warnN = r.alerts.filter(function (a) { return a.sev === 'warn'; }).length;
      return '<div class="cmp-stat-col"><h4><span class="cmp-dot ' + dotCls + '"></span>' + esc(name) + '</h4>' +
        '<div class="cmp-stat-rows">' +
        '<div class="r"><span>已识别成分</span><b>' + r.recognizedCount + ' 个</b></div>' +
        '<div class="r"><span>安心指数（普通肤质）</span><b>' + r.score + ' / 100</b></div>' +
        '<div class="r"><span>风险/注意提示</span><b>' + riskN + ' / ' + warnN + ' 条</b></div>' +
        '<div class="r"><span>成分冲突</span><b>' + r.conflicts.length + ' 组</b></div>' +
        '<div class="r"><span>未收录成分</span><b>' + r.unknown.length + ' 个</b></div>' +
        '</div></div>';
    }
    stats.innerHTML = statCol('a', 'a', nameA, res.a) + statCol('b', 'b', nameB, res.b);

    // 重叠条
    var total = res.onlyA.length + res.shared.length + res.onlyB.length;
    var bar = $('cmpOverlapBar');
    if (total) {
      var pa = Math.round(res.onlyA.length / total * 100);
      var ps = Math.round(res.shared.length / total * 100);
      var pb = 100 - pa - ps;
      bar.innerHTML =
        '<div class="seg sa" style="width:' + pa + '%"></div>' +
        '<div class="seg sh" style="width:' + ps + '%"></div>' +
        '<div class="seg sb" style="width:' + pb + '%"></div>';
      $('cmpOverlapNote').textContent =
        '左：仅 ' + nameA + '（' + res.onlyA.length + '）· 中：共享（' + res.shared.length + '）· 右：仅 ' + nameB + '（' + res.onlyB.length + '）—— 配方重叠率 ' + Math.round(res.overlapRate * 100) + '%';
    }

    // 三列
    $('cmpOnlyATitle').innerHTML = '仅 ' + esc(nameA) + ' 含有 <span class="badge-count">' + res.onlyA.length + '</span>';
    $('cmpOnlyBTitle').innerHTML = '仅 ' + esc(nameB) + ' 含有 <span class="badge-count">' + res.onlyB.length + '</span>';
    $('cmpSharedCount').textContent = res.shared.length;
    function fillChips(id, arr, cls, showPos) {
      var el = $(id);
      el.innerHTML = '';
      if (!arr.length) {
        el.innerHTML = '<span class="cmp-empty-note">（无）</span>';
        return;
      }
      arr.forEach(function (x) {
        var chip = document.createElement('span');
        chip.className = 'cmp-ing ' + cls;
        var posTxt = '';
        if (showPos === 'shared') posTxt = ' · A#' + x.posA + '/B#' + x.posB;
        else if (showPos) posTxt = ' · #' + x.pos;
        chip.innerHTML = esc(x.entry.zh) + posTxt + flagDot(x);
        chip.title = (x.entry.note || '') + ' [INCI: ' + x.entry.inci + ']';
        el.appendChild(chip);
      });
    }
    fillChips('cmpOnlyA', res.onlyA, 'teal', true);
    fillChips('cmpOnlyB', res.onlyB, 'indigo', true);
    fillChips('cmpShared', res.shared, 'shared-c', 'shared');

    box.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------------- 肤质切换 ---------------- */
  function setSkin(skin) {
    state.skin = skin;
    $('skinChips').querySelectorAll('.chip').forEach(function (c) {
      c.classList.toggle('on', c.dataset.skin === skin);
    });
    saveLocal();
    if (state.result) {
      runAnalysis(false);
      toast('已按「' + SKIN_LABELS[skin] + '」视角重新评估');
    }
  }

  /* ---------------- 事件绑定 ---------------- */
  function bind() {
    $('analyzeBtn').addEventListener('click', function () { runAnalysis(true); });
    $('clearInput').addEventListener('click', function () {
      $('ingInput').value = '';
      $('ingInput').focus();
    });
    document.querySelectorAll('.chip-sample').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var s = SAMPLES[btn.dataset.sample];
        if (!s) return;
        $('ingInput').value = s.text;
        runAnalysis(true);
        toast('已载入「' + s.name + '」并完成分析');
      });
    });
    $('heroDemo').addEventListener('click', function () {
      $('ingInput').value = SAMPLES.serum.text;
      runAnalysis(true);
    });

    $('skinChips').querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () { setSkin(chip.dataset.skin); });
    });

    $('copyReport').addEventListener('click', function () {
      if (!state.result) { toast('先完成一次分析'); return; }
      copyText(buildReport(state.result), '分析报告已复制 📋');
    });

    $('listFilter').querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        $('listFilter').querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
        chip.classList.add('on');
        state.listFilter = chip.dataset.f;
        if (state.result) renderList(state.result);
      });
    });

    // 对比模式
    $('compareBtn').addEventListener('click', runCompare);
    document.querySelectorAll('.chip-mini').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.cmpsample;
        var map = { 'a-serum': 'serum', 'a-power': 'power', 'b-cleanser': 'cleanser', 'b-lotion': 'lotion' };
        var sampleKey = map[key];
        if (!sampleKey) return;
        var target = key.charAt(0) === 'a' ? 'cmpInputA' : 'cmpInputB';
        var nameTarget = key.charAt(0) === 'a' ? 'cmpNameA' : 'cmpNameB';
        $(target).value = SAMPLES[sampleKey].text;
        if (!$(nameTarget).value.trim()) $(nameTarget).value = SAMPLES[sampleKey].name.replace(/（示例）/, '');
        toast('已载入示例到产品 ' + key.charAt(0).toUpperCase());
      });
    });

    // FAQ 手风琴
    document.querySelectorAll('.faq-q').forEach(function (q) {
      q.addEventListener('click', function () {
        var item = q.parentElement;
        var wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item').forEach(function (it) {
          it.classList.remove('open');
          it.querySelector('.faq-a').style.maxHeight = '0px';
        });
        if (!wasOpen) {
          item.classList.add('open');
          var a = item.querySelector('.faq-a');
          a.style.maxHeight = a.scrollHeight + 'px';
        }
      });
    });

    // 导航
    var nav = $('topnav');
    window.addEventListener('scroll', function () {
      nav.classList.toggle('scrolled', window.scrollY > 8);
      $('toTop').classList.toggle('show', window.scrollY > 620);
    }, { passive: true });
    $('toTop').addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    });
    $('navBurger').addEventListener('click', function () {
      $('mnav').classList.toggle('open');
    });
    $('mnav').querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { $('mnav').classList.remove('open'); });
    });

    // scrollspy
    var spyTargets = ['analyzer', 'compare', 'labnotes'];
    var spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        document.querySelectorAll('.nav-links a').forEach(function (a) {
          a.classList.toggle('active', a.dataset.spy === en.target.id);
        });
      });
    }, { rootMargin: '-30% 0px -55% 0px' });
    spyTargets.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spyObs.observe(el);
    });

    // reveal
    if (!RM && 'IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });
    } else {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    }

    // 滚动数字
    document.querySelectorAll('.count').forEach(function (el) {
      var to = parseInt(el.dataset.to, 10) || 0;
      if (RM) { el.textContent = to.toLocaleString('zh-CN'); return; }
      var started = false;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting || started) return;
          started = true;
          io.disconnect();
          var t0 = performance.now();
          var dur = 1100;
          (function tick(now) {
            var p = Math.min(1, (now - t0) / dur);
            var ease = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(to * ease).toLocaleString('zh-CN');
            if (p < 1) requestAnimationFrame(tick);
          })(t0);
        });
      }, { threshold: 0.4 });
      io.observe(el);
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    bind();
    var saved = loadLocal();
    if (saved) {
      $('ingInput').value = saved.input;
      if (saved.skin && SKIN_LABELS[saved.skin]) {
        state.skin = saved.skin;
        $('skinChips').querySelectorAll('.chip').forEach(function (c) {
          c.classList.toggle('on', c.dataset.skin === saved.skin);
        });
      }
      runAnalysis(false);
    }
    // 首条 FAQ 默认展开
    var firstFaq = document.querySelector('.faq-item');
    if (firstFaq) {
      firstFaq.classList.add('open');
      var a = firstFaq.querySelector('.faq-a');
      requestAnimationFrame(function () { a.style.maxHeight = a.scrollHeight + 'px'; });
    }
  }

  init();
})();
