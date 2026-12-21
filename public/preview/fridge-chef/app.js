/* 余味 YUWEI · 冰箱剩菜菜谱助手 */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STORE_KEY = 'fridge-chef:v1';

  /* ================= 数据 ================= */
  const CATEGORIES = [
    { id: 'all', name: '全部', emoji: '🧺' },
    { id: 'veg', name: '蔬菜', emoji: '🥬' },
    { id: 'protein', name: '肉蛋', emoji: '🍳' },
    { id: 'bean', name: '豆制品', emoji: '🟫' },
    { id: 'staple', name: '主食', emoji: '🍚' },
    { id: 'mushroom', name: '菌菇', emoji: '🍄' },
    { id: 'dairy', name: '调味乳品', emoji: '🥛' },
  ];

  const INGREDIENTS = [
    // 蔬菜 9
    { id: 'tomato', name: '番茄', emoji: '🍅', cat: 'veg', tint: '#fde3da' },
    { id: 'potato', name: '土豆', emoji: '🥔', cat: 'veg', tint: '#f7ecd2' },
    { id: 'pepper', name: '青椒', emoji: '🫑', cat: 'veg', tint: '#e2f1dc' },
    { id: 'onion', name: '洋葱', emoji: '🧅', cat: 'veg', tint: '#f6e7dc' },
    { id: 'carrot', name: '胡萝卜', emoji: '🥕', cat: 'veg', tint: '#fbe6d4' },
    { id: 'broccoli', name: '西兰花', emoji: '🥦', cat: 'veg', tint: '#e2f1dc' },
    { id: 'eggplant', name: '茄子', emoji: '🍆', cat: 'veg', tint: '#efe3f4' },
    { id: 'cucumber', name: '黄瓜', emoji: '🥒', cat: 'veg', tint: '#e4f1de' },
    { id: 'cabbage', name: '白菜', emoji: '🥬', cat: 'veg', tint: '#eaf3dc' },
    // 肉蛋 7
    { id: 'egg', name: '鸡蛋', emoji: '🥚', cat: 'protein', tint: '#fbf1d6' },
    { id: 'chicken', name: '鸡胸肉', emoji: '🍗', cat: 'protein', tint: '#fbe7da' },
    { id: 'beef', name: '牛肉', emoji: '🥩', cat: 'protein', tint: '#f8deda' },
    { id: 'shrimp', name: '虾仁', emoji: '🍤', cat: 'protein', tint: '#fde6da' },
    { id: 'luncheon', name: '午餐肉', emoji: '🥫', cat: 'protein', tint: '#f6e3e0' },
    { id: 'sausage', name: '火腿肠', emoji: '🌭', cat: 'protein', tint: '#fbe4dc' },
    { id: 'bacon', name: '培根', emoji: '🥓', cat: 'protein', tint: '#f8dfd8' },
    // 豆制品 4
    { id: 'tofu', name: '豆腐', emoji: '🍥', cat: 'bean', tint: '#f5efe0' },
    { id: 'driedTofu', name: '豆干', emoji: '🟫', cat: 'bean', tint: '#f0e6d6' },
    { id: 'beansprout', name: '豆芽', emoji: '🌱', cat: 'bean', tint: '#e8f3dd' },
    { id: 'edamame', name: '毛豆', emoji: '🫛', cat: 'bean', tint: '#e4f2dc' },
    // 主食 6
    { id: 'rice', name: '米饭', emoji: '🍚', cat: 'staple', tint: '#f7f1e1' },
    { id: 'noodles', name: '面条', emoji: '🍜', cat: 'staple', tint: '#f9edd6' },
    { id: 'toast', name: '吐司', emoji: '🍞', cat: 'staple', tint: '#f8ead2' },
    { id: 'ricecake', name: '年糕', emoji: '🍡', cat: 'staple', tint: '#f9ecdf' },
    { id: 'dumpling', name: '饺子', emoji: '🥟', cat: 'staple', tint: '#f7efdf' },
    { id: 'vermicelli', name: '粉丝', emoji: '🍝', cat: 'staple', tint: '#f7eed8' },
    // 菌菇 4
    { id: 'mushroom', name: '香菇', emoji: '🍄', cat: 'mushroom', tint: '#f1e6da' },
    { id: 'enoki', name: '金针菇', emoji: '🌾', cat: 'mushroom', tint: '#f6f0de' },
    { id: 'kingOyster', name: '杏鲍菇', emoji: '🍄', cat: 'mushroom', tint: '#f3ead9' },
    { id: 'woodear', name: '木耳', emoji: '🍂', cat: 'mushroom', tint: '#efe6dc' },
    // 调味乳品 6
    { id: 'milk', name: '牛奶', emoji: '🥛', cat: 'dairy', tint: '#eef4f7' },
    { id: 'cheese', name: '芝士', emoji: '🧀', cat: 'dairy', tint: '#fbf0cc' },
    { id: 'butter', name: '黄油', emoji: '🧈', cat: 'dairy', tint: '#fbf2cf' },
    { id: 'garlic', name: '蒜', emoji: '🧄', cat: 'dairy', tint: '#f3eee1' },
    { id: 'ginger', name: '生姜', emoji: '🫚', cat: 'dairy', tint: '#f8ecd8' },
    { id: 'scallion', name: '小葱', emoji: '🌿', cat: 'dairy', tint: '#e8f2dd' },
  ];

  const ING_BY_ID = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));
  const CAT_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

  const RECIPES = [
    {
      id: 'tomato-egg', title: '番茄炒蛋', art: 'tomatoEgg', tint: '#fde8dc',
      desc: '国民下饭菜。番茄要炒出沙，鸡蛋要嫩得会抖，最后那一小勺糖是灵魂。',
      method: '炒', time: 10, difficulty: '简单', difficultyLevel: 1, servings: 2,
      required: [['tomato', 2], ['egg', 2], ['scallion', 1]],
      optional: ['garlic'],
      seasonings: ['盐', '白糖', '食用油', '番茄酱（可选）'],
      steps: [
        { text: '番茄顶部划十字，浇一圈开水烫 30 秒，撕掉外皮切成滚刀块；小葱切成葱花，蒜切末。', duration: 30 },
        { text: '鸡蛋磕进碗里，加一小撮盐和两勺清水，用筷子充分打散到表面起细泡。', duration: 30 },
        { text: '热锅倒油，油温六成热时倒入蛋液，边缘凝固就用铲子推成大块，刚定型立刻盛出。' },
        { text: '锅里留底油，下蒜末和番茄块中火翻炒，用铲子压出汁水，炒到软烂出沙。', duration: 90 },
        { text: '倒回鸡蛋，加一小勺白糖和适量盐，大火翻匀让蛋块裹满茄汁，撒上葱花出锅。' },
      ],
      tip: '打蛋时加两勺清水，炒出来更蓬松；糖只要一点点，提鲜不抢味。',
    },
    {
      id: 'pepper-potato', title: '青椒土豆丝', art: 'pepperPotato', tint: '#f8efd9',
      desc: '脆生生的土豆丝配上微辣的青椒，十分钟就能端上桌的国民小炒。',
      method: '炒', time: 15, difficulty: '简单', difficultyLevel: 1, servings: 2,
      required: [['potato', 2], ['pepper', 2], ['garlic', 1]],
      optional: ['carrot'],
      seasonings: ['白醋', '盐', '食用油', '干辣椒（可选）'],
      steps: [
        { text: '土豆去皮切成细丝，放进清水里淘洗两遍，洗掉表面淀粉后再泡 2 分钟。', duration: 120 },
        { text: '青椒去籽切细丝，蒜切片，胡萝卜切丝备用。' },
        { text: '土豆丝捞出沥干。热锅多放一点油，下蒜片爆香，倒入土豆丝大火快炒。', duration: 60 },
        { text: '沿锅边淋一勺白醋，倒入青椒丝和胡萝卜丝，继续大火翻炒 1 分钟。', duration: 60 },
        { text: '加盐调味，快速翻匀立刻出锅，趁热吃最脆爽。' },
      ],
      tip: '土豆丝多洗两遍淀粉、下锅前再淋醋，是保持脆爽的两个关键。',
    },
    {
      id: 'mapo-tofu', title: '麻婆豆腐', art: 'mapoToFu', tint: '#f9e2da',
      desc: '豆腐颤巍巍地裹着红亮汤汁，麻辣鲜香，一勺就能拌下一整碗饭。',
      method: '炖', time: 20, difficulty: '中等', difficultyLevel: 2, servings: 2,
      required: [['tofu', 2], ['beef', 2], ['garlic', 1]],
      optional: ['scallion'],
      seasonings: ['郫县豆瓣酱', '花椒粉', '生抽', '淀粉', '食用油', '辣椒面（可选）'],
      steps: [
        { text: '豆腐切成 2 厘米见方的小块，放进加了少许盐的温水中泡 3 分钟，去掉豆腥味。', duration: 180 },
        { text: '牛肉剁成肉末，蒜切末，小葱切葱花；调一小碗水淀粉备用。' },
        { text: '热锅下油，肉末炒散至微焦，加豆瓣酱和蒜末小火炒出红油。', duration: 60 },
        { text: '倒入一小碗清水煮开，用铲背轻轻推入豆腐块，加生抽调味，小火咕嘟 3 分钟让豆腐入味。', duration: 180 },
        { text: '分两次淋入水淀粉勾芡，汤汁浓稠后撒花椒粉和葱花，出锅。' },
      ],
      tip: '推豆腐要用铲背轻轻推，别用力翻炒，才能保持豆腐完整不碎。',
    },
    {
      id: 'mushroom-chicken', title: '香菇滑鸡', art: 'mushroomChicken', tint: '#f5ead8',
      desc: '鸡肉嫩滑、香菇吸饱了汤汁，腌一腌、焖一焖，厨房新手也很难失手。',
      method: '炖', time: 25, difficulty: '中等', difficultyLevel: 2, servings: 2,
      required: [['chicken', 2], ['mushroom', 2], ['ginger', 1], ['scallion', 1]],
      optional: ['garlic', 'kingOyster'],
      seasonings: ['生抽', '蚝油', '料酒', '淀粉', '食用油', '白糖'],
      steps: [
        { text: '鸡胸肉切小块，加生抽、料酒、淀粉和少许油抓匀，腌 5 分钟。', duration: 300 },
        { text: '香菇切片，姜切丝，小葱切段，蒜切片。' },
        { text: '热锅下油，放入姜丝和蒜片爆香，倒入鸡块中火煎到表面变白。', duration: 90 },
        { text: '加入香菇片翻炒，倒小半碗清水，加蚝油、生抽和一点糖，盖盖小火焖 6 分钟。', duration: 360 },
        { text: '开盖转大火收汁，撒葱段翻匀，汤汁浓稠就关火。' },
      ],
      tip: '鸡胸肉加一勺淀粉抓匀再下锅，怎么焖都不会柴。',
    },
    {
      id: 'garlic-broccoli', title: '蒜蓉西兰花', art: 'garlicBroccoli', tint: '#e7f2de',
      desc: '焯过水的西兰花翠绿爽脆，裹上金黄蒜蓉，清爽得不像话。',
      method: '炒', time: 10, difficulty: '简单', difficultyLevel: 1, servings: 2,
      required: [['broccoli', 2], ['garlic', 2]],
      optional: ['carrot'],
      seasonings: ['盐', '蚝油', '食用油', '白胡椒粉'],
      steps: [
        { text: '西兰花掰成小朵，用淡盐水泡 2 分钟后冲洗干净；蒜切成蒜末。', duration: 120 },
        { text: '烧一锅开水，加少许盐和几滴油，下西兰花焯 1 分钟，捞出过凉水沥干。', duration: 60 },
        { text: '热锅倒油，小火把一半蒜末炒到微黄，香味出来后转中火。', duration: 30 },
        { text: '倒入西兰花和胡萝卜片大火翻炒半分钟，加盐、蚝油和一点白胡椒粉。', duration: 30 },
        { text: '关火，撒入剩下的一半生蒜末拌匀，蒜香更立体，装盘。' },
      ],
      tip: '蒜末分两次放：一半炒香做底味，一半关火后拌入保留鲜辣蒜香。',
    },
    {
      id: 'golden-rice', title: '黄金蛋炒饭', art: 'goldenRice', tint: '#fbf0d3',
      desc: '粒粒分明的米饭裹满蛋香，冰箱里那碗隔夜饭最好的归宿。',
      method: '炒', time: 12, difficulty: '简单', difficultyLevel: 1, servings: 2,
      required: [['rice', 2], ['egg', 2], ['scallion', 1]],
      optional: ['sausage', 'carrot', 'luncheon'],
      seasonings: ['盐', '生抽', '食用油', '白胡椒粉'],
      steps: [
        { text: '鸡蛋打散加一小撮盐；隔夜米饭用手掰散，小葱切葱花，火腿肠和胡萝卜切小丁。' },
        { text: '热锅倒油，倒入蛋液快速划散，蛋液半凝固时立刻盛出一半备用。', duration: 30 },
        { text: '锅里补一点油，下火腿丁和胡萝卜丁炒香，倒入米饭大火翻炒压散。', duration: 90 },
        { text: '倒回鸡蛋碎，加盐、生抽和白胡椒粉，继续翻炒到每粒米都裹上蛋香。', duration: 60 },
        { text: '撒一把葱花翻两下关火，出锅前再颠两下锅，香气更足。' },
      ],
      tip: '没有隔夜饭？新煮的饭摊开吹凉 10 分钟，水分少一点也能炒得粒粒分明。',
    },
    {
      id: 'scallion-noodles', title: '葱油拌面', art: 'scallionNoodles', tint: '#f9ecd4',
      desc: '小火把葱段熬到焦香，一勺热油滋啦淋在面上，简单却让人惦记。',
      method: '煮', time: 15, difficulty: '简单', difficultyLevel: 1, servings: 1,
      required: [['noodles', 2], ['scallion', 2], ['garlic', 1]],
      optional: ['egg', 'cucumber', 'beansprout'],
      seasonings: ['生抽', '老抽', '白糖', '食用油'],
      steps: [
        { text: '小葱洗净擦干，切成 5 厘米长的葱段，葱白和葱绿分开；蒜切片。' },
        { text: '冷锅倒油，放入葱白小火慢熬，熬到葱段焦黄卷曲，葱油就香了。', duration: 240 },
        { text: '下葱绿再熬 1 分钟，捞出葱段留油；加生抽、老抽、白糖和蒜片，小火煮到冒小泡关火。', duration: 60 },
        { text: '另起锅烧水，水开下面条，按包装时间煮熟，捞出过一遍温水沥干。', duration: 180 },
        { text: '面条放进碗里，淋上熬好的葱油酱汁，放回几根焦葱段，拌匀开吃。' },
      ],
      tip: '葱段一定要擦干水分再下锅，不然热油会溅得到处都是。',
    },
    {
      id: 'cabbage-tofu-soup', title: '白菜豆腐汤', art: 'cabbageTofuSoup', tint: '#eef3e3',
      desc: '白菜清甜、豆腐软嫩，汤色奶白，暖胃又熨帖的一锅家常汤。',
      method: '煮', time: 20, difficulty: '简单', difficultyLevel: 1, servings: 3,
      required: [['cabbage', 2], ['tofu', 2], ['scallion', 1]],
      optional: ['vermicelli', 'shrimp', 'enoki'],
      seasonings: ['盐', '白胡椒粉', '香油', '食用油'],
      steps: [
        { text: '白菜帮和菜叶分开，帮子斜刀切片，叶子撕成大块；豆腐切厚块，小葱切葱花。' },
        { text: '热锅少许油，下白菜帮翻炒到微微变软出汁。', duration: 90 },
        { text: '倒入足量开水，放入豆腐块，大火煮开后转中火滚 4 分钟，汤色会慢慢变白。', duration: 240 },
        { text: '下白菜叶和泡软的粉丝，再煮 2 分钟，加盐和白胡椒粉调味。', duration: 120 },
        { text: '关火淋几滴香油，撒上葱花，趁热盛碗。' },
      ],
      tip: '一定要加开水，汤才会奶白浓郁；豆腐下锅后别频繁翻动。',
    },
    {
      id: 'teriyaki-chicken', title: '照烧鸡排饭', art: 'teriyakiChicken', tint: '#f9e9d5',
      desc: '酱汁挂满煎得焦香的鸡排，配上一碗热米饭，比外卖更让人满足。',
      method: '炒', time: 25, difficulty: '中等', difficultyLevel: 2, servings: 2,
      required: [['chicken', 2], ['rice', 2], ['broccoli', 1], ['scallion', 1]],
      optional: ['onion', 'egg', 'kingOyster'],
      seasonings: ['生抽', '蜂蜜', '料酒', '老抽', '白芝麻', '食用油'],
      steps: [
        { text: '鸡胸肉从中间片开成两片，用刀背轻拍松，加少许盐和料酒腌 5 分钟。', duration: 300 },
        { text: '调照烧汁：两勺生抽、一勺蜂蜜、一勺料酒、半勺老抽和两勺清水搅匀；西兰花焯水备用。' },
        { text: '平底锅刷薄油，鸡排下锅中小火煎到两面金黄，每面约 3 分钟。', duration: 180 },
        { text: '倒入照烧汁，小火煮到酱汁冒泡变浓，不断把汁浇在鸡排上，收成亮亮的酱色。', duration: 120 },
        { text: '鸡排切条铺在热米饭上，摆上西兰花，淋上锅里剩下的酱汁，撒葱花和白芝麻。' },
      ],
      tip: '鸡排煎好后先静置 2 分钟再切，肉汁不会流出来，口感更嫩。',
    },
    {
      id: 'cheese-baked-rice', title: '芝士焗饭', art: 'cheeseBakedRice', tint: '#fbf0d2',
      desc: '融化的芝士拉出长长的丝，米饭里藏着火腿和洋葱，一勺挖到底最过瘾。',
      method: '烤', time: 25, difficulty: '中等', difficultyLevel: 2, servings: 2,
      required: [['rice', 2], ['cheese', 2], ['sausage', 1], ['onion', 1]],
      optional: ['butter', 'milk', 'bacon', 'pepper'],
      seasonings: ['盐', '黑胡椒', '番茄酱', '食用油'],
      steps: [
        { text: '洋葱切小丁，火腿肠切圆片，芝士一半切丝一半切碎；米饭提前拌散。' },
        { text: '锅里放黄油融化，下洋葱丁炒到透明发甜，加入火腿片、番茄酱和米饭翻炒均匀。', duration: 120 },
        { text: '加盐和黑胡椒调味，把炒好的饭盛进烤碗里，用勺子压平。' },
        { text: '表面铺满芝士碎，喜欢拉丝的可以多放一点，边缘也撒上一圈。' },
        { text: '烤箱 200℃ 预热后烤 15 分钟，芝士融化起焦斑就出炉。', duration: 900 },
      ],
      tip: '没有烤箱？用空气炸锅 180℃ 烤 10 分钟，或者盖盖用小火焗到芝士融化也一样香。',
    },
    {
      id: 'shrimp-steamed-egg', title: '虾仁蒸蛋', art: 'shrimpSteamedEgg', tint: '#fbf0d6',
      desc: '像布丁一样嫩滑的蒸蛋，卧着几只弹牙虾仁，淋一点生抽就鲜掉眉毛。',
      method: '蒸', time: 15, difficulty: '简单', difficultyLevel: 1, servings: 2,
      required: [['egg', 2], ['shrimp', 2], ['scallion', 1]],
      optional: ['mushroom'],
      seasonings: ['生抽', '香油', '盐', '温水（蛋液 1.5 倍）'],
      steps: [
        { text: '鸡蛋加一小撮盐打散，按 1:1.5 的比例加入温水，搅匀后撇掉表面浮沫。' },
        { text: '蛋液过一遍细筛倒进浅碗，盖上耐高温保鲜膜，用牙签扎几个小孔。' },
        { text: '水开后上锅中火蒸 8 分钟，蛋液表面凝固时轻轻摆上虾仁。', duration: 480 },
        { text: '继续蒸 3 分钟，看到虾仁变红蜷曲就关火，再焖 2 分钟。', duration: 180 },
        { text: '取出淋一勺生抽和几滴香油，撒上葱花，嫩得像布丁。' },
      ],
      tip: '蛋液和温水 1:1.5 是黄金比例，盖保鲜膜蒸表面才光滑没有蜂窝。',
    },
    {
      id: 'cucumber-woodear', title: '凉拌黄瓜木耳', art: 'cucumberWoodear', tint: '#eaf2de',
      desc: '拍碎的黄瓜最入味，木耳脆得咯吱响，酸辣爽口，夏天的开胃担当。',
      method: '拌', time: 8, difficulty: '简单', difficultyLevel: 1, servings: 2,
      required: [['cucumber', 2], ['woodear', 2], ['garlic', 1], ['scallion', 1]],
      optional: ['driedTofu', 'beansprout', 'carrot'],
      seasonings: ['香醋', '生抽', '白糖', '辣椒油', '香油', '盐'],
      steps: [
        { text: '干木耳用温水泡发 5 分钟，去根撕成小朵；黄瓜洗净拍裂再切成小段。', duration: 300 },
        { text: '烧一锅开水，木耳下锅焯 1 分钟，捞出过凉水沥干。', duration: 60 },
        { text: '蒜切末、小葱切葱花，和香醋、生抽、白糖、盐、辣椒油、香油调成料汁。' },
        { text: '黄瓜段加少许盐腌 2 分钟倒掉水分，放入木耳。', duration: 120 },
        { text: '淋上调好的料汁拌匀，冷藏 10 分钟更入味，开吃。' },
      ],
      tip: '黄瓜用刀背拍裂再切，断面粗糙，比刀切的更容易挂住料汁。',
    },
  ];

  const RECIPE_BY_ID = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
  const METHODS = ['炒', '炖', '蒸', '煮', '拌', '烤'];

  const PRESETS = [
    { id: 'weekend', emoji: '🧹', name: '周末清冰箱', ids: ['tomato', 'egg', 'scallion', 'garlic', 'potato', 'pepper', 'tofu', 'cabbage', 'mushroom', 'carrot'] },
    { id: 'afterwork', emoji: '⏱️', name: '下班十分钟', ids: ['tomato', 'egg', 'scallion', 'garlic', 'rice', 'noodles', 'broccoli'] },
    { id: 'egg-rice', emoji: '🍚', name: '只剩鸡蛋和米饭', ids: ['egg', 'rice', 'scallion'] },
  ];

  /* ================= 菜品 SVG 插画 ================= */
  const svgWrap = (inner) => `<svg class="dish-svg" viewBox="0 0 200 200" aria-hidden="true">${inner}</svg>`;
  const plate = (rim = '#f8f2e6', inner = '#fffefa') => `
    <ellipse cx="100" cy="167" rx="66" ry="8" fill="#3a2a18" opacity=".1"/>
    <circle cx="100" cy="100" r="74" fill="${rim}" stroke="rgba(120,90,50,.14)" stroke-width="2"/>
    <circle cx="100" cy="100" r="58" fill="${inner}" stroke="rgba(120,90,50,.08)" stroke-width="1.5"/>`;
  const bowl = (rim = '#f4ecdd', inner = '#f8f1e1') => `
    <ellipse cx="100" cy="168" rx="62" ry="8" fill="#3a2a18" opacity=".1"/>
    <circle cx="100" cy="100" r="72" fill="${rim}" stroke="rgba(120,90,50,.14)" stroke-width="2"/>
    <circle cx="100" cy="100" r="55" fill="${inner}"/>`;
  const steam = (xs, y, size = 4) => `<g fill="none" stroke="#c9b8a2" stroke-width="${size}" stroke-linecap="round" opacity=".8">${xs
    .map((x, i) => `<path class="steam${i === 1 ? ' s2' : i === 2 ? ' s3' : ''}" d="M${x} ${y} q-8 -10 0 -20 q8 -10 0 -20"/>`)
    .join('')}</g>`;

  const ART = {
    tomatoEgg: () => svgWrap(`${plate('#f8f2e6', '#fffefa')}
      <path d="M62 98 q-6 -22 16 -28 q18 -6 30 6 q18 -14 34 0 q18 2 14 22 q8 16 -10 26 q-14 14 -34 6 q-20 10 -34 -2 q-20 -4 -16 -30Z" fill="#f8cd52"/>
      <path d="M74 92 q8 -12 24 -10 q10 8 0 18 q-16 8 -24 -8Z" fill="#fbe08a"/>
      <path d="M112 104 q14 -10 26 -2 q6 12 -8 18 q-16 4 -18 -16Z" fill="#f4bf3d"/>
      <path d="M76 118 q16 -12 34 -2 q6 12 -12 16 q-18 4 -22 -14Z" fill="#e2543c"/>
      <path d="M104 76 q16 -8 28 6 q-4 14 -20 12 q-14 -4 -8 -18Z" fill="#ea6148"/>
      <path d="M84 116 q10 -6 18 0" stroke="#f79a86" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="112" cy="96" r="3" fill="#4f8f5f"/><circle cx="88" cy="102" r="2.6" fill="#5ca06b"/><circle cx="126" cy="118" r="2.6" fill="#4f8f5f"/><circle cx="100" cy="124" r="2.2" fill="#6cb07a"/>`),

    pepperPotato: () => svgWrap(`${plate('#f6f0e3')}
      <g fill="none" stroke-linecap="round" stroke-width="5">
        <path d="M66 96 q34 -14 68 -2" stroke="#f4d165"/>
        <path d="M60 108 q40 -12 80 0" stroke="#f0c64f"/>
        <path d="M64 120 q36 -10 74 -2" stroke="#f6d878"/>
        <path d="M72 84 q28 -8 58 2" stroke="#f2cc58"/>
        <path d="M76 132 q24 -8 50 -4" stroke="#eec24a"/>
        <path d="M70 100 q18 12 38 12" stroke="#5f9e5c"/>
        <path d="M92 88 q18 16 40 10" stroke="#4f8f55"/>
        <path d="M104 124 q14 -12 30 -8" stroke="#6bab66"/>
        <path d="M118 92 q8 8 14 2" stroke="#d94b35" stroke-width="4"/>
      </g>
      <circle cx="88" cy="112" r="2.4" fill="#e2543c"/><circle cx="118" cy="106" r="2.2" fill="#5f9e5c"/><circle cx="76" cy="120" r="2" fill="#4f8f55"/>`),

    mapoToFu: () => svgWrap(`${bowl('#f1e7db', '#eadcc9')}
      <circle cx="100" cy="100" r="46" fill="#c7432c"/>
      <circle cx="100" cy="100" r="39" fill="#d14f33"/>
      <g fill="#fbf3e2" stroke="#e2cfae" stroke-width="1.5">
        <rect x="78" y="80" width="18" height="16" rx="4" transform="rotate(-8 87 88)"/>
        <rect x="102" y="84" width="18" height="16" rx="4" transform="rotate(10 111 92)"/>
        <rect x="88" y="100" width="18" height="16" rx="4" transform="rotate(4 97 108)"/>
        <rect x="110" y="106" width="16" height="15" rx="4" transform="rotate(-12 118 113)"/>
      </g>
      <g fill="#7b4a2a">
        <circle cx="72" cy="102" r="3.2"/><circle cx="98" cy="86" r="2.8"/><circle cx="130" cy="104" r="3"/><circle cx="94" cy="122" r="2.8"/><circle cx="122" cy="84" r="2.4"/>
      </g>
      <g fill="#4f8f5f">
        <circle cx="112" cy="98" r="2.6"/><circle cx="82" cy="110" r="2.4"/><circle cx="104" cy="124" r="2.2"/><circle cx="128" cy="118" r="2.2"/>
      </g>
      <g fill="#f6a07a" opacity=".7"><circle cx="84" cy="92" r="2"/><circle cx="118" cy="124" r="2"/><circle cx="132" cy="92" r="1.8"/></g>
      ${steam([84, 100, 116], 42, 4)}`),

    mushroomChicken: () => svgWrap(`${plate('#f7f1e4')}
      <g fill="#e9b77d" stroke="#cf9354" stroke-width="1.5">
        <path d="M66 92 q10 -12 26 -6 q8 10 -4 22 q-16 6 -22 -16Z"/>
        <path d="M102 78 q16 -8 26 6 q0 14 -14 16 q-14 -2 -12 -22Z"/>
        <path d="M80 112 q14 -8 26 2 q2 14 -12 18 q-16 0 -14 -20Z"/>
        <path d="M112 106 q14 -10 24 2 q2 14 -12 16 q-14 0 -12 -18Z"/>
      </g>
      <g>
        <path d="M70 114 q-4 -14 12 -14 q16 0 12 14 q-2 8 -12 8 q-10 0 -12 -8Z" fill="#8a5a3c"/>
        <path d="M68 118 q14 -6 28 0 q-2 8 -14 8 q-12 0 -14 -8Z" fill="#c79a6b"/>
        <path d="M122 84 q-2 -12 11 -12 q13 0 11 12 q-2 7 -11 7 q-9 0 -11 -7Z" fill="#8a5a3c"/>
        <path d="M120 87 q11 -5 25 0 q-2 7 -12 7 q-11 0 -13 -7Z" fill="#d2a878"/>
      </g>
      <path d="M94 96 l10 -6 M96 104 l12 -4" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"/>
      <circle cx="106" cy="96" r="2.6" fill="#4f8f5f"/><circle cx="88" cy="124" r="2.4" fill="#4f8f5f"/><circle cx="130" cy="112" r="2.4" fill="#4f8f5f"/>
      <path d="M74 120 q22 14 50 6" stroke="#a8622f" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/>`),

    garlicBroccoli: () => svgWrap(`${plate('#f8f3e7')}
      <g>
        <g transform="translate(76 86) rotate(-10)">
          <circle cx="0" cy="0" r="13" fill="#3f7d5a"/><circle cx="11" cy="6" r="12" fill="#4a8c66"/><circle cx="-8" cy="9" r="10" fill="#356b4b"/>
          <rect x="-4" y="12" width="9" height="17" rx="4" fill="#9cc48a"/>
        </g>
        <g transform="translate(116 82) rotate(8)">
          <circle cx="0" cy="0" r="13" fill="#3f7d5a"/><circle cx="11" cy="6" r="12" fill="#4a8c66"/><circle cx="-8" cy="9" r="10" fill="#356b4b"/>
          <rect x="-4" y="12" width="9" height="17" rx="4" fill="#9cc48a"/>
        </g>
        <g transform="translate(96 114) rotate(4)">
          <circle cx="0" cy="0" r="14" fill="#3f7d5a"/><circle cx="12" cy="5" r="11" fill="#4a8c66"/><circle cx="-10" cy="7" r="10" fill="#356b4b"/>
          <rect x="-4" y="12" width="10" height="17" rx="4" fill="#9cc48a"/>
        </g>
        <g transform="translate(60 116) rotate(-18)">
          <circle cx="0" cy="0" r="10" fill="#438460"/><circle cx="8" cy="4" r="9" fill="#4f926b"/>
          <rect x="-4" y="9" width="8" height="13" rx="4" fill="#9cc48a"/>
        </g>
      </g>
      <g fill="#f2c14e">
        <rect x="92" y="84" width="9" height="6" rx="3" transform="rotate(-20 96 87)"/>
        <rect x="122" y="112" width="8" height="6" rx="3" transform="rotate(15 126 115)"/>
        <rect x="70" y="104" width="8" height="6" rx="3" transform="rotate(30 74 107)"/>
        <rect x="104" y="132" width="9" height="6" rx="3" transform="rotate(-10 108 135)"/>
        <rect x="54" y="94" width="7" height="5" rx="2.5" transform="rotate(-25 57 96)"/>
      </g>
      <circle cx="86" cy="128" r="2.4" fill="#e2543c"/><circle cx="118" cy="124" r="2.2" fill="#e2543c"/>`),

    goldenRice: () => svgWrap(`${plate('#f6efe2')}
      <ellipse cx="100" cy="106" rx="46" ry="34" fill="#f7d36b"/>
      <path d="M60 100 q6 -32 40 -34 q36 -2 42 32 q-18 18 -44 20 q-30 0 -38 -18Z" fill="#f9da7f"/>
      <g fill="#eec04a"><circle cx="76" cy="94" r="2.2"/><circle cx="92" cy="84" r="2"/><circle cx="112" cy="88" r="2.2"/><circle cx="126" cy="100" r="2"/><circle cx="100" cy="104" r="2.2"/><circle cx="82" cy="114" r="2"/><circle cx="116" cy="116" r="2.2"/></g>
      <g fill="#fbe6a4"><circle cx="84" cy="90" r="2"/><circle cx="104" cy="92" r="1.8"/><circle cx="120" cy="108" r="2"/><circle cx="92" cy="112" r="1.8"/><circle cx="70" cy="106" r="1.8"/></g>
      <path d="M86 94 q8 -6 14 2 q-4 8 -14 4Z" fill="#f2b93b"/>
      <path d="M108 102 q8 -4 12 4 q-4 6 -12 2Z" fill="#f2b93b"/>
      <rect x="108" y="84" width="10" height="9" rx="2" fill="#e2543c" transform="rotate(12 113 88)"/>
      <rect x="74" y="110" width="9" height="8" rx="2" fill="#e86a52"/>
      <circle cx="96" cy="90" r="2.6" fill="#4f8f5f"/><circle cx="128" cy="112" r="2.4" fill="#4f8f5f"/><circle cx="82" cy="102" r="2.2" fill="#5ca06b"/>
      ${steam([74, 100, 126], 50, 3.5)}`),

    scallionNoodles: () => svgWrap(`${bowl('#f3ead9', '#f9f1dd')}
      <circle cx="100" cy="100" r="47" fill="#f3d890"/>
      <g fill="none" stroke-linecap="round" stroke-width="4">
        <path d="M64 96 q18 -18 36 -4 q18 12 36 -4" stroke="#e2bb66"/>
        <path d="M62 108 q20 -16 38 -2 q18 14 38 -2" stroke="#e2bb66"/>
        <path d="M68 120 q16 -12 32 0 q14 10 28 0" stroke="#e2bb66"/>
        <path d="M74 84 q26 -10 52 0" stroke="#e2bb66"/>
      </g>
      <g fill="none" stroke-linecap="round" stroke-width="2.5">
        <path d="M68 100 q16 -14 32 -2 q16 12 32 -2" stroke="#f7e2a6"/>
        <path d="M70 112 q16 -12 30 0 q14 10 28 0" stroke="#f7e2a6"/>
      </g>
      <g fill="none" stroke-linecap="round" stroke-width="3.5" stroke="#4f8f5f">
        <path d="M78 90 q14 4 24 10"/><path d="M104 86 q10 6 18 12"/><path d="M86 110 q10 -2 22 4"/>
      </g>
      <circle cx="112" cy="102" r="3" fill="#f2c14e"/>
      <circle cx="92" cy="118" r="2.4" fill="#e2543c"/>
      ${steam([78, 100, 122], 40, 4)}`),

    cabbageTofuSoup: () => svgWrap(`${bowl('#f4ecdd', '#f8f1e1')}
      <circle cx="100" cy="100" r="46" fill="#f7f0df"/>
      <path d="M58 96 q14 -8 28 0 t28 0 t28 0" stroke="#e5dbc6" stroke-width="2.5" fill="none"/>
      <path d="M70 92 q14 -16 30 -8 q-2 16 -18 18 q-10 0 -12 -10Z" fill="#cfe3b4"/>
      <path d="M72 96 q12 -8 24 -6" stroke="#f4f7e8" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M104 106 q18 -12 32 -2 q-4 16 -22 16 q-12 -2 -10 -14Z" fill="#b9d79a"/>
      <path d="M108 110 q14 -6 24 0" stroke="#f4f7e8" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="84" y="102" width="16" height="14" rx="4" fill="#fbf3e2" stroke="#e4d2b0" stroke-width="1.5"/>
      <rect x="112" y="84" width="15" height="13" rx="4" fill="#fbf3e2" stroke="#e4d2b0" stroke-width="1.5"/>
      <circle cx="82" cy="84" r="2.6" fill="#4f8f5f"/><circle cx="126" cy="128" r="2.4" fill="#4f8f5f"/><circle cx="68" cy="114" r="2.2" fill="#5ca06b"/>
      ${steam([82, 100, 118], 38, 4)}`),

    teriyakiChicken: () => svgWrap(`${plate('#f7f1e4')}
      <path d="M58 100 q2 -34 34 -34 q30 0 32 32 q-4 30 -34 32 q-28 -2 -32 -30Z" fill="#fffdf6" stroke="#eee5d4" stroke-width="1.5"/>
      <g fill="none" stroke="#e3dac8" stroke-width="2" stroke-linecap="round">
        <path d="M70 86 q6 -6 12 -2"/><path d="M92 82 q6 -4 10 0"/><path d="M66 104 q8 -4 14 0"/><path d="M88 104 q8 -4 14 2"/><path d="M74 118 q6 -4 12 0"/>
      </g>
      <g>
        <path d="M102 78 q30 -10 44 8 q8 20 -10 34 q-22 12 -40 -2 q-8 -22 6 -40Z" fill="#b5652f"/>
        <g fill="none" stroke-linecap="round" stroke-width="4">
          <path d="M108 88 q22 -6 34 6" stroke="#d98a4a"/>
          <path d="M106 102 q24 -6 38 4" stroke="#d98a4a"/>
          <path d="M108 116 q20 -4 34 4" stroke="#d98a4a"/>
        </g>
        <path d="M114 82 q16 -2 24 6" stroke="#f6d9b4" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
      </g>
      <g fill="#f8efd9">
        <circle cx="118" cy="96" r="1.8"/><circle cx="132" cy="106" r="1.8"/><circle cx="112" cy="110" r="1.6"/><circle cx="126" cy="86" r="1.6"/>
      </g>
      <circle cx="76" cy="124" r="9" fill="#3f7d5a"/><circle cx="86" cy="128" r="8" fill="#4a8c66"/><circle cx="68" cy="130" r="7" fill="#356b4b"/>`),

    cheeseBakedRice: () => svgWrap(`${plate('#f6efe2')}
      <ellipse cx="100" cy="102" rx="66" ry="46" fill="#e8d5b5" stroke="#d4bd97" stroke-width="3"/>
      <ellipse cx="100" cy="102" rx="55" ry="36" fill="#f5c85a"/>
      <path d="M54 100 q14 -26 46 -24 q36 -4 48 22 q-8 28 -46 30 q-40 2 -48 -28Z" fill="#f7cf63"/>
      <path d="M72 92 q16 -12 34 -8 q16 6 6 18 q-20 10 -40 -10Z" fill="#fbe08a"/>
      <g fill="#d99a3d" opacity=".75">
        <ellipse cx="80" cy="98" rx="8" ry="4.5"/><ellipse cx="118" cy="94" rx="7" ry="4"/><ellipse cx="102" cy="116" rx="9" ry="4.5"/><ellipse cx="132" cy="110" rx="6" ry="3.5"/>
      </g>
      <g fill="#fbe9b0" opacity=".8"><circle cx="92" cy="100" r="3"/><circle cx="112" cy="104" r="2.6"/><circle cx="70" cy="108" r="2.4"/></g>
      <g fill="#e2543c"><rect x="122" y="98" width="10" height="9" rx="2" transform="rotate(14 127 102)"/><rect x="86" y="114" width="9" height="8" rx="2" transform="rotate(-10 90 118)"/></g>
      <circle cx="98" cy="90" r="2.6" fill="#4f8f5f"/><circle cx="110" cy="124" r="2.4" fill="#4f8f5f"/>
      ${steam([82, 100, 118], 40, 4)}`),

    shrimpSteamedEgg: () => svgWrap(`${bowl('#f5eee0', '#f8d97c')}
      <circle cx="100" cy="100" r="46" fill="#f7d773"/>
      <path d="M60 96 q14 -10 28 0" stroke="#fbe6a8" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g fill="#f28a5b">
        <path d="M76 96 q4 -14 18 -10 q10 6 2 16 q-8 8 -14 0 q-4 -6 -6 -6Z"/>
        <path d="M106 86 q12 -8 22 2 q4 10 -8 12 q-12 0 -14 -14Z"/>
        <path d="M104 112 q10 -8 22 -2 q4 10 -8 14 q-12 0 -14 -12Z"/>
      </g>
      <g stroke="#fbc3a4" stroke-width="2" fill="none" stroke-linecap="round">
        <path d="M80 92 q4 6 8 6"/><path d="M112 88 q6 4 10 4"/><path d="M110 112 q6 4 10 4"/>
      </g>
      <circle cx="84" cy="116" r="2.6" fill="#4f8f5f"/><circle cx="128" cy="100" r="2.2" fill="#5ca06b"/><circle cx="96" cy="82" r="2.2" fill="#4f8f5f"/>
      <path d="M84 114 q10 4 20 0" stroke="#a8622f" stroke-width="2" opacity=".45" fill="none" stroke-linecap="round"/>
      ${steam([82, 100, 118], 38, 4)}`),

    cucumberWoodear: () => svgWrap(`${plate('#f7f2e6')}
      <g>
        <path d="M72 96 q-6 -18 12 -20 q18 2 12 20 q-10 10 -24 0Z" fill="#5c9e5b"/>
        <ellipse cx="84" cy="88" rx="11" ry="9" fill="#cfe6b0"/>
        <path d="M112 78 q10 -8 22 0 q4 14 -10 16 q-14 -2 -12 -16Z" fill="#5c9e5b"/>
        <ellipse cx="123" cy="85" rx="9" ry="7" fill="#cfe6b0"/>
        <path d="M64 122 q-2 -12 12 -12 q14 2 10 14 q-10 8 -22 -2Z" fill="#5c9e5b"/>
        <ellipse cx="75" cy="119" rx="8" ry="6" fill="#cfe6b0"/>
      </g>
      <g fill="#4a3b33">
        <path d="M104 92 q10 -14 24 -8 q12 6 2 18 q-12 8 -24 0 q-6 -6 -2 -10Z"/>
        <path d="M96 112 q12 -8 24 -2 q10 8 -2 16 q-14 6 -22 -2 q-6 -6 0 -12Z"/>
        <path d="M78 130 q8 -8 18 -2 q6 8 -4 14 q-12 4 -16 -4 q-2 -4 2 -8Z"/>
      </g>
      <g stroke="#7a675c" stroke-width="2" fill="none" opacity=".75">
        <path d="M112 90 q10 -4 18 2"/><path d="M104 114 q10 -4 18 0"/><path d="M84 132 q7 -3 12 0"/>
      </g>
      <circle cx="92" cy="100" r="3" fill="#f2c14e"/><circle cx="126" cy="110" r="2.6" fill="#e2543c"/><circle cx="68" cy="106" r="2.6" fill="#f2c14e"/>
      <circle cx="96" cy="82" r="2.4" fill="#4f8f5f"/><circle cx="134" cy="124" r="2.4" fill="#4f8f5f"/><circle cx="60" cy="134" r="2.2" fill="#4f8f5f"/>`),
  };

  /* ================= 状态与持久化 ================= */
  const DEFAULT_UI = { cat: 'all', method: 'all', sort: 'match', onlyReady: false, under20: false };

  function defaultState() {
    return { selected: [], shopping: [], done: {}, ui: { ...DEFAULT_UI } };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const data = JSON.parse(raw);
      const s = defaultState();
      if (!data || typeof data !== 'object') return s;
      if (Array.isArray(data.selected)) {
        const seen = new Set();
        for (const id of data.selected) {
          if (typeof id === 'string' && ING_BY_ID[id] && !seen.has(id)) { seen.add(id); s.selected.push(id); }
        }
      }
      if (Array.isArray(data.shopping)) {
        const seen = new Set();
        for (const item of data.shopping) {
          if (item && typeof item === 'object' && ING_BY_ID[item.id] && !seen.has(item.id)) {
            seen.add(item.id);
            s.shopping.push({ id: item.id, bought: !!item.bought });
          }
        }
      }
      if (data.done && typeof data.done === 'object') {
        for (const k of Object.keys(data.done)) {
          if (RECIPE_BY_ID[k] && data.done[k]) s.done[k] = true;
        }
      }
      if (data.ui && typeof data.ui === 'object') {
        const u = data.ui;
        if (CATEGORIES.some((c) => c.id === u.cat)) s.ui.cat = u.cat;
        if (u.method === 'all' || METHODS.includes(u.method)) s.ui.method = u.method;
        if (['match', 'time', 'easy'].includes(u.sort)) s.ui.sort = u.sort;
        s.ui.onlyReady = !!u.onlyReady;
        s.ui.under20 = !!u.under20;
      }
      return s;
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* 忽略隐私模式等写失败 */ }
  }

  let state = loadState();
  let currentRecipeId = null;
  let popId = null;
  let toastTimer = null;

  /* ================= 元素引用 ================= */
  const el = {
    nav: $('#nav'),
    navPickedNum: $('#navPickedNum'),
    navShopCount: $('#navShopCount'),
    mobileShopCount: $('#mobileShopCount'),
    resetBtn: $('#resetBtn'),
    hamburger: $('#hamburger'),
    mobileMenu: $('#mobileMenu'),
    heroRandom: $('#heroRandom'),
    presetBtns: $('#presetBtns'),
    catTabs: $('#catTabs'),
    ingGrid: $('#ingGrid'),
    pickedCount: $('#pickedCount'),
    clearPicked: $('#clearPicked'),
    pickedChips: $('#pickedChips'),
    methodChips: $('#methodChips'),
    sortSelect: $('#sortSelect'),
    onlyReady: $('#onlyReady'),
    under20: $('#under20'),
    resultMeta: $('#resultMeta'),
    recipeGrid: $('#recipeGrid'),
    drawerOverlay: $('#drawerOverlay'),
    drawer: $('#drawer'),
    drawerClose: $('#drawerClose'),
    detailBody: $('#detailBody'),
    cook: $('#cook'),
    resetModal: $('#resetModal'),
    resetCancel: $('#resetCancel'),
    resetConfirm: $('#resetConfirm'),
    shopHeadline: $('#shopHeadline'),
    shopSub: $('#shopSub'),
    shopProgress: $('#shopProgress'),
    shopProgressBar: $('#shopProgressBar'),
    clearBought: $('#clearBought'),
    clearAllShop: $('#clearAllShop'),
    shopCountTag: $('#shopCountTag'),
    shopList: $('#shopList'),
    shopEmpty: $('#shopEmpty'),
    toast: $('#toast'),
  };

  /* ================= 通用工具 ================= */
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2300);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function durationLabel(sec) {
    if (sec < 60) return `${sec} 秒`;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return s ? `${m} 分 ${s} 秒` : `${m} 分钟`;
  }

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function computeMatch(r, sel) {
    let totalW = 0;
    let hitW = 0;
    let haveCount = 0;
    const missing = [];
    for (const [id, w] of r.required) {
      totalW += w;
      if (sel.has(id)) { hitW += w; haveCount++; } else missing.push(id);
    }
    const pct = totalW ? Math.round((hitW / totalW) * 100) : 0;
    return { pct, haveCount, totalCount: r.required.length, missing, ready: missing.length === 0 };
  }

  function ringSVG(pct, size = 58, stroke = 5, animate = true) {
    const r = (size - stroke) / 2 - 2;
    const c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    const color = pct >= 100 ? '#3f7d5a' : pct >= 50 ? '#d9a12a' : pct > 0 ? '#e2543c' : '#d3cabb';
    const cx = size / 2;
    const dasharray = c.toFixed(1);
    const startOff = animate ? dasharray : off.toFixed(1);
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">
      <circle cx="${cx}" cy="${cx}" r="${r.toFixed(2)}" fill="none" stroke="#efe8da" stroke-width="${stroke}"/>
      <circle class="ring-anim" cx="${cx}" cy="${cx}" r="${r.toFixed(2)}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${dasharray}" stroke-dashoffset="${startOff}" data-off="${off.toFixed(1)}" transform="rotate(-90 ${cx} ${cx})" style="transition:stroke-dashoffset .6s ease"/>
    </svg>`;
  }

  function animateRings(root) {
    if (!root) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.querySelectorAll('.ring-anim').forEach((circle) => {
          circle.style.strokeDashoffset = circle.getAttribute('data-off');
        });
      });
    });
  }

  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    const s = new Set(a);
    return b.every((x) => s.has(x));
  }

  /* ================= 渲染：导航 / 食材 ================= */
  function renderNavBadges() {
    el.navPickedNum.textContent = String(state.selected.length);
    const unbought = state.shopping.filter((x) => !x.bought).length;
    el.navShopCount.textContent = String(unbought);
    el.navShopCount.hidden = unbought === 0;
    if (el.mobileShopCount) {
      el.mobileShopCount.textContent = String(unbought);
      el.mobileShopCount.hidden = unbought === 0;
    }
  }

  function renderPresets() {
    el.presetBtns.innerHTML = PRESETS.map((p) => {
      const active = sameSet(state.selected, p.ids);
      return `<button type="button" class="preset-btn ${active ? 'on' : ''}" data-preset="${p.id}" aria-pressed="${active}"><span aria-hidden="true">${p.emoji}</span>${p.name}</button>`;
    }).join('');
  }

  function renderCatTabs() {
    el.catTabs.innerHTML = CATEGORIES.map((c) => {
      const count = c.id === 'all' ? INGREDIENTS.length : INGREDIENTS.filter((i) => i.cat === c.id).length;
      const on = state.ui.cat === c.id;
      return `<button type="button" class="cat-tab ${on ? 'on' : ''}" role="tab" aria-selected="${on}" data-cat="${c.id}"><span aria-hidden="true">${c.emoji}</span>${c.name}<em>${count}</em></button>`;
    }).join('');
  }

  function renderIngredients() {
    const sel = new Set(state.selected);
    const list = state.ui.cat === 'all' ? INGREDIENTS : INGREDIENTS.filter((i) => i.cat === state.ui.cat);
    el.ingGrid.innerHTML = list.map((ing) => {
      const on = sel.has(ing.id);
      const pop = popId === ing.id;
      return `<button type="button" class="ing-tile ${on ? 'on' : ''}${pop ? ' pop' : ''}" data-ing="${ing.id}" aria-pressed="${on}" aria-label="${ing.name}" style="--tint:${ing.tint}">
        <span class="ing-emoji" aria-hidden="true">${ing.emoji}</span>
        <span class="ing-name">${ing.name}</span>
        <span class="ing-check" aria-hidden="true">✓</span>
      </button>`;
    }).join('');
    popId = null;
  }

  function renderPicked() {
    el.pickedCount.textContent = String(state.selected.length);
    if (!state.selected.length) {
      el.pickedChips.innerHTML = '<span class="picked-empty">还没选食材，点上面的卡片，或者试试「一键试试」的组合。</span>';
      return;
    }
    el.pickedChips.innerHTML = state.selected.map((id) => {
      const ing = ING_BY_ID[id];
      return `<button type="button" class="picked-chip" data-remove="${id}" aria-label="移除 ${ing.name}"><span aria-hidden="true">${ing.emoji}</span>${ing.name}<i aria-hidden="true">×</i></button>`;
    }).join('');
  }

  function renderFood() {
    renderNavBadges();
    renderPresets();
    renderCatTabs();
    renderIngredients();
    renderPicked();
    renderRecipes();
    if (currentRecipeId) renderDetail(true);
  }

  /* ================= 渲染：菜谱 ================= */
  function syncToolbar() {
    $$('.method-chip', el.methodChips).forEach((b) => {
      const on = b.dataset.method === state.ui.method;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    el.sortSelect.value = state.ui.sort;
    el.onlyReady.checked = state.ui.onlyReady;
    el.under20.checked = state.ui.under20;
  }

  function cardHTML(r, m, hasSel, isRec, isDone) {
    const pct = m.pct;
    const pctText = hasSel ? `${pct}%` : '—';
    const missingNames = m.missing.map((id) => ING_BY_ID[id].name);
    let statusHTML;
    if (!hasSel) {
      statusHTML = '<div class="rc-status"><span class="rc-hint">选点食材，看看这道菜能匹配几成</span></div>';
    } else if (m.ready) {
      statusHTML = `<div class="rc-status ready"><span class="rc-have">已有 ${m.haveCount} / ${m.totalCount} 种食材</span><span class="ready-text">✓ 食材齐了，现在就能做</span></div>`;
    } else {
      const chips = missingNames.slice(0, 3).map((n) => `<span class="miss-chip">${n}</span>`).join('');
      const more = missingNames.length > 3 ? `<span class="miss-more">+${missingNames.length - 3}</span>` : '';
      statusHTML = `<div class="rc-status"><span class="rc-have">已有 ${m.haveCount} / ${m.totalCount} 种食材</span><span class="rc-miss-label">还差</span>${chips}${more}</div>`;
    }
    const readyCls = hasSel && m.ready ? ' is-ready' : '';
    const emptyCls = hasSel ? '' : ' no-sel';
    return `<article class="recipe-card${readyCls}${emptyCls}" data-id="${r.id}" style="--tint:${r.tint}">
      <div class="rc-art">
        <div class="rc-badges">
          <span class="rc-method">${r.method}</span>
          ${isRec ? '<span class="rc-rec">最推荐</span>' : ''}
          ${isDone ? '<span class="rc-done">✓ 已做过</span>' : ''}
        </div>
        <div class="match-ring${hasSel ? '' : ' empty'}">${ringSVG(hasSel ? pct : 0, 58, 5)}<b>${pctText}</b></div>
        ${ART[r.art]()}
      </div>
      <div class="rc-body">
        <h3>${r.title}</h3>
        <p class="rc-desc">${r.desc}</p>
        <div class="rc-meta"><span>⏱ ${r.time} 分钟</span><span>难度 · ${r.difficulty}</span><span>${r.servings} 人份</span></div>
        ${statusHTML}
        <button class="btn-card" type="button" data-open="${r.id}" aria-label="查看 ${r.title} 的做法"><span>查看做法</span><span aria-hidden="true">→</span></button>
      </div>
    </article>`;
  }

  function renderRecipes() {
    const sel = new Set(state.selected);
    const hasSel = sel.size > 0;
    const list = RECIPES.map((r, i) => ({ r, m: computeMatch(r, sel), i })).filter(({ r, m }) => {
      if (state.ui.method !== 'all' && r.method !== state.ui.method) return false;
      if (state.ui.onlyReady && (!hasSel || !m.ready)) return false;
      if (state.ui.under20 && r.time > 20) return false;
      return true;
    });
    const sorters = {
      match: (a, b) => b.m.pct - a.m.pct || a.r.time - b.r.time || a.i - b.i,
      time: (a, b) => a.r.time - b.r.time || b.m.pct - a.m.pct || a.i - b.i,
      easy: (a, b) => a.r.difficultyLevel - b.r.difficultyLevel || b.m.pct - a.m.pct || a.r.time - b.r.time,
    };
    list.sort(sorters[state.ui.sort] || sorters.match);

    const readyCount = hasSel ? list.filter((x) => x.m.ready).length : 0;
    const sortLabel = { match: '匹配度', time: '用时', easy: '难度' }[state.ui.sort];

    const recIds = new Set();
    if (hasSel) {
      [...list]
        .filter((x) => x.m.pct > 0)
        .sort((a, b) => b.m.pct - a.m.pct || a.r.time - b.r.time)
        .slice(0, 2)
        .forEach((x) => recIds.add(x.r.id));
    }

    let metaHTML;
    if (!hasSel) {
      metaHTML = `还没选食材 · 先看看全部 <b>${RECIPES.length}</b> 道家常菜，选好食材后会实时重算匹配度`;
    } else if (!list.length) {
      metaHTML = '当前筛选条件下没有菜谱';
    } else {
      metaHTML = `按<b>${sortLabel}</b>排序 · 共 <b>${list.length}</b> 道菜谱 · <b>${readyCount}</b> 道食材齐全`;
    }
    el.resultMeta.innerHTML = metaHTML;

    let html = '';
    if (!hasSel) {
      html += `<div class="empty-panel">
        <span class="empty-art" aria-hidden="true">🧊</span>
        <h3>冰箱还没打开呢</h3>
        <p>先在上面点选几样手头有的食材，余味马上帮你算出今晚能做什么。不想挑的话，直接试试这个——</p>
        <div class="empty-actions">
          <button class="btn btn-primary" type="button" data-quick="egg-rice">只选鸡蛋和米饭试试</button>
          <button class="btn btn-ghost" type="button" data-quick="random">随便来一组</button>
        </div>
      </div>`;
    } else if (!list.length) {
      html += `<div class="empty-panel">
        <span class="empty-art" aria-hidden="true">🔍</span>
        <h3>这些条件下暂时没有菜谱</h3>
        <p>要不放宽一点筛选条件，或者再多选一两样食材？</p>
        <div class="empty-actions"><button class="btn btn-primary" type="button" data-clear-filters>清除筛选条件</button></div>
      </div>`;
    }
    html += list.map(({ r, m }) => cardHTML(r, m, hasSel, recIds.has(r.id), !!state.done[r.id])).join('');
    el.recipeGrid.innerHTML = html;
    animateRings(el.recipeGrid);
    syncToolbar();
  }

  /* ================= 渲染：详情抽屉 ================= */
  function detailHTML(r, m, sel) {
    const hasSel = sel.size > 0;
    const reqRows = r.required.map(([id, w]) => {
      const ing = ING_BY_ID[id];
      const have = sel.has(id);
      return `<li class="${have ? 'have' : 'miss'}">
        <span class="ic-state" aria-hidden="true">${have ? '✓' : ''}</span>
        <span class="ic-emoji" aria-hidden="true" style="--tint:${ing.tint}">${ing.emoji}</span>
        <span class="ic-name">${ing.name}</span>
        <span class="ic-role">${w >= 2 ? '主料' : '配料'}</span>
        ${have ? '<span class="ic-tag have-tag">已有</span>' : `<button class="add-ing" type="button" data-add="${id}">＋ 加进冰箱</button>`}
      </li>`;
    }).join('');
    const optRows = r.optional.map((id) => {
      const ing = ING_BY_ID[id];
      const have = sel.has(id);
      return `<li class="opt ${have ? 'have' : 'miss'}">
        <span class="ic-state" aria-hidden="true">${have ? '✓' : ''}</span>
        <span class="ic-emoji" aria-hidden="true" style="--tint:${ing.tint}">${ing.emoji}</span>
        <span class="ic-name">${ing.name}</span>
        <span class="ic-role">可选</span>
        ${have ? '<span class="ic-tag have-tag">已有</span>' : `<button class="add-ing" type="button" data-add="${id}">＋ 加进冰箱</button>`}
      </li>`;
    }).join('');
    const seasons = r.seasonings.map((s) => `<span>${s}</span>`).join('');
    const steps = r.steps.map((s, i) => `<li>
      <span class="step-no" aria-hidden="true">${i + 1}</span>
      <div><p>${s.text}</p>${s.duration ? `<span class="step-time">⏱ 计时 ${durationLabel(s.duration)}</span>` : ''}</div>
    </li>`).join('');
    const missCount = m.missing.length;
    const shopBtn = missCount > 0
      ? `<button class="btn btn-ghost btn-lg" type="button" id="addMissingToShop">把缺少的 ${missCount} 种加入采购清单</button>`
      : '<button class="btn btn-ghost btn-lg" type="button" id="addMissingToShop" disabled>食材齐了，不用买啦</button>';
    return `<div class="detail-hero" style="--tint:${r.tint}">
        <div class="detail-art">${ART[r.art]()}</div>
        <div class="detail-hero-tags">
          <span class="rc-method">${r.method}</span>
          <span class="pill-light">⏱ ${r.time} 分钟</span>
          <span class="pill-light">难度 ${r.difficulty}</span>
          <span class="pill-light">${r.servings} 人份</span>
        </div>
      </div>
      <div class="detail-content">
        <div class="detail-head">
          <div class="detail-title-wrap">
            <h2 id="detailTitle">${r.title}</h2>
            <p class="detail-desc">${r.desc}</p>
          </div>
          <div class="detail-match${hasSel ? '' : ' empty'}">
            <div class="ring-wrap">${ringSVG(hasSel ? m.pct : 0, 78, 6)}<b>${hasSel ? `${m.pct}%` : '—'}</b></div>
            <span class="dm-label">${hasSel ? `已有 ${m.haveCount} / ${m.totalCount} 种食材` : '还没选食材'}</span>
          </div>
        </div>

        <section class="detail-block">
          <h3>需要的食材 <span>已有 ${m.haveCount} / ${m.totalCount} 种</span></h3>
          <ul class="ing-check-list">${reqRows}${optRows}</ul>
        </section>

        <section class="detail-block">
          <h3>常备调料 <span>厨房里一般都有</span></h3>
          <div class="seasoning-chips">${seasons}</div>
        </section>

        <section class="detail-block">
          <h3>做法步骤 <span>共 ${r.steps.length} 步</span></h3>
          <ol class="step-list">${steps}</ol>
        </section>

        <div class="tip-box"><b>余味小贴士</b><p>${r.tip}</p></div>

        <div class="detail-foot">
          <button class="btn btn-primary btn-lg" type="button" id="startCook">开始跟做 →</button>
          ${shopBtn}
        </div>
      </div>`;
  }

  function renderDetail(keepScroll) {
    if (!currentRecipeId) return;
    const r = RECIPE_BY_ID[currentRecipeId];
    if (!r) return;
    const sel = new Set(state.selected);
    const m = computeMatch(r, sel);
    const prevTop = keepScroll ? el.detailBody.scrollTop : 0;
    el.detailBody.innerHTML = detailHTML(r, m, sel);
    animateRings(el.detailBody);
    el.detailBody.scrollTop = keepScroll ? prevTop : 0;
  }

  function openDetail(id) {
    if (!RECIPE_BY_ID[id]) return;
    currentRecipeId = id;
    renderDetail(false);
    el.drawerOverlay.hidden = false;
    el.drawer.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      el.drawerOverlay.classList.add('open');
      el.drawer.classList.add('open');
    });
    syncScrollLock();
    el.drawerClose.focus({ preventScroll: true });
  }

  function closeDetail() {
    if (!currentRecipeId) return;
    currentRecipeId = null;
    el.drawer.classList.remove('open');
    el.drawerOverlay.classList.remove('open');
    el.drawer.setAttribute('aria-hidden', 'true');
    setTimeout(() => { if (!currentRecipeId) el.drawerOverlay.hidden = true; }, reduceMotion ? 0 : 340);
    syncScrollLock();
  }

  /* ================= 渲染：采购清单 ================= */
  function renderShopping() {
    const items = state.shopping;
    const total = items.length;
    const bought = items.filter((x) => x.bought).length;
    const remaining = total - bought;
    const pct = total ? Math.round((bought / total) * 100) : 0;

    el.shopHeadline.textContent = total === 0 ? '清单还是空的' : remaining === 0 ? '全都买齐啦！' : `还差 ${remaining} 种食材`;
    el.shopSub.innerHTML = `还差 <b>${remaining}</b> 种食材 · 已买 <b>${bought}</b> / ${total}`;
    el.shopProgress.style.width = `${pct}%`;
    el.shopProgressBar.setAttribute('aria-valuenow', String(pct));
    el.clearBought.disabled = bought === 0;
    el.clearAllShop.disabled = total === 0;
    el.shopCountTag.textContent = total ? `${total} 项 · 已买 ${bought}` : '0 项';

    el.shopEmpty.hidden = total > 0;
    el.shopList.innerHTML = items.map((it) => {
      const ing = ING_BY_ID[it.id];
      if (!ing) return '';
      const cat = CAT_BY_ID[ing.cat];
      return `<li class="shop-item${it.bought ? ' bought' : ''}">
        <button class="shop-check" type="button" data-shop-toggle="${it.id}" role="checkbox" aria-checked="${it.bought}" aria-label="标记 ${ing.name} 为${it.bought ? '未买' : '已买'}">${it.bought ? '✓' : ''}</button>
        <span class="shop-emoji" aria-hidden="true" style="--tint:${ing.tint}">${ing.emoji}</span>
        <span class="shop-name">${ing.name}</span>
        <span class="shop-cat">${cat ? cat.name : ''}</span>
        <button class="shop-del" type="button" data-shop-del="${it.id}" aria-label="从清单删除 ${ing.name}">×</button>
      </li>`;
    }).join('');
    renderNavBadges();
  }

  /* ================= 渲染：跟做模式 ================= */
  const cookState = { recipeId: null, step: 0, finished: false, timer: null };
  let audioCtx = null;

  function ensureAudio() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playChime() {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      [[880, 0], [1174.66, 0.16], [1318.51, 0.32]].forEach(([freq, delay]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        const t = now + delay;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        osc.start(t);
        osc.stop(t + 0.55);
      });
    } catch { /* 忽略音频异常 */ }
  }

  function clearCookTimer() {
    if (cookState.timer && cookState.timer.intervalId) clearInterval(cookState.timer.intervalId);
    if (cookState.timer) cookState.timer.intervalId = null;
  }

  function setupCookTimer(total) {
    clearCookTimer();
    cookState.timer = total
      ? { total, remaining: total, running: false, done: false, endAt: 0, intervalId: null }
      : null;
  }

  function updateTimerUI() {
    const root = $('#cookTimer');
    const t = cookState.timer;
    if (!root || !t) return;
    const C = 2 * Math.PI * 40;
    const ring = root.querySelector('.t-ring-fg');
    if (ring) {
      ring.style.strokeDasharray = C.toFixed(1);
      ring.style.strokeDashoffset = (C * (1 - t.remaining / t.total)).toFixed(1);
    }
    root.classList.toggle('running', t.running);
    root.classList.toggle('done', t.done);
    root.querySelector('.timer-num').textContent = formatTime(t.remaining);
    const msg = root.querySelector('.timer-msg');
    if (msg) {
      msg.textContent = t.done ? '时间到！可以继续下一步啦' : t.running ? '正在计时，别走开' : `需要计时 ${durationLabel(t.total)}`;
    }
    const btn = root.querySelector('[data-timer="toggle"]');
    if (btn) {
      btn.textContent = t.running ? '暂停' : t.done ? '再来一次' : t.remaining < t.total ? '继续计时' : '开始计时';
    }
  }

  function timerTick() {
    const t = cookState.timer;
    if (!t || !t.running) return;
    t.remaining = Math.max(0, Math.ceil((t.endAt - Date.now()) / 1000));
    if (t.remaining <= 0) {
      clearInterval(t.intervalId);
      t.intervalId = null;
      t.running = false;
      t.done = true;
      playChime();
      updateTimerUI();
      toast('时间到，可以继续下一步啦');
    } else {
      updateTimerUI();
    }
  }

  function timerToggle() {
    const t = cookState.timer;
    if (!t) return;
    if (t.running) {
      clearInterval(t.intervalId);
      t.intervalId = null;
      t.running = false;
      t.remaining = Math.max(0, Math.ceil((t.endAt - Date.now()) / 1000));
      updateTimerUI();
    } else {
      if (t.done) { t.remaining = t.total; t.done = false; }
      ensureAudio();
      t.endAt = Date.now() + t.remaining * 1000;
      t.running = true;
      t.intervalId = setInterval(timerTick, 200);
      updateTimerUI();
    }
  }

  function timerReset() {
    const t = cookState.timer;
    if (!t) return;
    clearInterval(t.intervalId);
    t.intervalId = null;
    t.running = false;
    t.done = false;
    t.remaining = t.total;
    updateTimerUI();
  }

  function renderCookDone(r) {
    const colors = ['#e2543c', '#f2c14e', '#3f7d5a', '#f6d97a', '#e88b6a', '#6fa883', '#f0dfa8'];
    const pieces = Array.from({ length: 26 }, (_, i) => {
      const left = ((i * 3.9 + (i % 5) * 3.1) % 100).toFixed(1);
      const delay = ((i * 0.37) % 3).toFixed(2);
      const dur = (2.4 + (i % 5) * 0.35).toFixed(2);
      const color = colors[i % colors.length];
      return `<span style="left:${left}%;background:${color};animation-delay:${delay}s;animation-duration:${dur}s"></span>`;
    }).join('');
    el.cook.innerHTML = `<div class="confetti" aria-hidden="true">${pieces}</div>
      <div class="cook-panel">
        <header class="cook-head">
          <div class="cook-recipe">
            <span class="cook-mini-art" style="--tint:${r.tint}">${ART[r.art]()}</span>
            <div><small>已做好</small><strong>${r.title}</strong></div>
          </div>
          <button class="cook-exit" id="cookExit" type="button" style="margin-left:auto">退出 <kbd>Esc</kbd></button>
        </header>
        <div class="cook-done">
          <div class="done-bowl" aria-hidden="true">
            <svg viewBox="0 0 160 160">
              <g fill="none" stroke="#c9b8a2" stroke-width="5" stroke-linecap="round">
                <path class="steam" d="M58 58 q-8 -10 0 -20 q8 -10 2 -18"/>
                <path class="steam s2" d="M80 54 q-8 -12 0 -22 q8 -10 2 -20"/>
                <path class="steam s3" d="M102 58 q-8 -10 0 -20 q8 -10 2 -18"/>
              </g>
              <ellipse cx="80" cy="140" rx="52" ry="8" fill="#3a2a18" opacity=".1"/>
              <path d="M32 92 Q36 132 80 132 Q124 132 128 92 Z" fill="#e2543c"/>
              <ellipse cx="80" cy="92" rx="48" ry="11" fill="#f06a50"/>
              <ellipse cx="80" cy="92" rx="39" ry="7" fill="#f8d97a"/>
              <path d="M52 91 q11 -5 20 0 M78 94 q12 -5 24 0" stroke="#f2b93b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
              <circle cx="64" cy="88" r="2.6" fill="#4f8f5f"/><circle cx="92" cy="92" r="2.6" fill="#4f8f5f"/><circle cx="102" cy="88" r="2.2" fill="#e2543c"/>
            </svg>
          </div>
          <p class="done-kicker">DING! · 开饭时间到</p>
          <h2>开饭啦！</h2>
          <p class="done-desc">「${r.title}」做好了，趁热吃。这一顿，是你亲手做的。</p>
          <div class="done-actions">
            <button class="btn btn-primary btn-lg" id="cookAgain" type="button">再做一道</button>
            <button class="btn btn-ghost btn-lg" id="cookBack" type="button">收工，回菜谱</button>
          </div>
        </div>
      </div>`;
    el.cook.scrollTop = 0;
  }

  function renderCook() {
    const r = RECIPE_BY_ID[cookState.recipeId];
    if (!r) return;
    if (cookState.finished) { renderCookDone(r); return; }

    const total = r.steps.length;
    const step = r.steps[cookState.step];
    const dur = step.duration || 0;
    setupCookTimer(dur);

    const sel = new Set(state.selected);
    const ingChips = r.required.map(([id]) => {
      const ing = ING_BY_ID[id];
      const have = sel.has(id);
      return `<span class="${have ? 'have' : ''}">${ing.emoji} ${ing.name}${have ? ' ✓' : ''}</span>`;
    }).join('');

    const C = (2 * Math.PI * 40).toFixed(1);
    const timerHTML = dur ? `
      <div class="timer-widget" id="cookTimer">
        <svg class="timer-ring" viewBox="0 0 96 96" aria-hidden="true">
          <circle class="t-ring-bg" cx="48" cy="48" r="40"/>
          <circle class="t-ring-fg" cx="48" cy="48" r="40" stroke-dasharray="${C}" stroke-dashoffset="0"/>
        </svg>
        <div class="timer-info">
          <span class="timer-label">灶上计时</span>
          <b class="timer-num">${formatTime(dur)}</b>
          <span class="timer-msg">需要计时 ${durationLabel(dur)}</span>
        </div>
        <div class="timer-btns">
          <button type="button" data-timer="toggle">开始计时</button>
          <button type="button" data-timer="reset">重置</button>
        </div>
      </div>` : '';

    const num = String(cookState.step + 1).padStart(2, '0');
    const dots = r.steps.map((_, i) => `<span class="cook-dot ${i < cookState.step ? 'done' : i === cookState.step ? 'cur' : ''}"></span>`).join('');
    const progress = ((cookState.step + 1) / total) * 100;

    el.cook.innerHTML = `<div class="cook-panel">
      <header class="cook-head">
        <div class="cook-recipe">
          <span class="cook-mini-art" style="--tint:${r.tint}">${ART[r.art]()}</span>
          <div><small>正在跟做</small><strong>${r.title}</strong></div>
        </div>
        <div class="cook-dots" aria-label="步骤进度">${dots}</div>
        <button class="cook-exit" id="cookExit" type="button">退出跟做 <kbd>Esc</kbd></button>
      </header>
      <div class="cook-body">
        <div class="step-view">
          <div class="step-left">
            <p class="step-kicker">STEP ${num} / ${String(total).padStart(2, '0')}</p>
            <div class="step-big" aria-hidden="true">${num}</div>
            <p class="step-text">${step.text}</p>
            ${timerHTML}
          </div>
          <div class="step-right">
            <div class="step-art" style="--tint:${r.tint}">${ART[r.art]()}</div>
            <div class="step-ings">${ingChips}</div>
          </div>
        </div>
      </div>
      <footer class="cook-foot">
        <button class="btn btn-ghost" id="cookPrev" type="button" ${cookState.step === 0 ? 'disabled' : ''}>← 上一步</button>
        <div class="cook-progress">
          <span>步骤 ${cookState.step + 1} / ${total}</span>
          <div class="cook-bar"><i style="width:${progress.toFixed(1)}%"></i></div>
        </div>
        <button class="btn btn-primary" id="cookNext" type="button">${cookState.step === total - 1 ? '完成，开饭！🎉' : '下一步 →'}</button>
      </footer>
    </div>`;
    el.cook.scrollTop = 0;
    updateTimerUI();
  }

  function openCook(recipeId) {
    if (!RECIPE_BY_ID[recipeId]) return;
    cookState.recipeId = recipeId;
    cookState.step = 0;
    cookState.finished = false;
    clearCookTimer();
    cookState.timer = null;
    el.cook.hidden = false;
    renderCook();
    syncScrollLock();
    const panel = el.cook.querySelector('.cook-panel');
    if (panel) {
      panel.setAttribute('tabindex', '-1');
      panel.focus({ preventScroll: true });
    }
  }

  function closeCook() {
    if (!cookState.recipeId) return;
    clearCookTimer();
    cookState.timer = null;
    cookState.recipeId = null;
    cookState.finished = false;
    el.cook.hidden = true;
    el.cook.innerHTML = '';
    syncScrollLock();
    renderRecipes();
  }

  function nextStep() {
    if (!cookState.recipeId || cookState.finished) return;
    const r = RECIPE_BY_ID[cookState.recipeId];
    if (cookState.step < r.steps.length - 1) {
      ensureAudio();
      clearCookTimer();
      cookState.step += 1;
      renderCook();
    } else {
      clearCookTimer();
      cookState.finished = true;
      state.done[r.id] = true;
      saveState();
      renderRecipes();
      renderCook();
      toast('又学会一道菜，真棒！');
    }
  }

  function prevStep() {
    if (!cookState.recipeId || cookState.finished || cookState.step === 0) return;
    clearCookTimer();
    cookState.step -= 1;
    renderCook();
  }

  /* ================= 状态变更操作 ================= */
  function toggleIngredient(id) {
    if (!ING_BY_ID[id]) return;
    const idx = state.selected.indexOf(id);
    if (idx >= 0) {
      state.selected.splice(idx, 1);
      popId = null;
    } else {
      state.selected.push(id);
      popId = id;
    }
    saveState();
    renderFood();
  }

  function removeIngredient(id) {
    const idx = state.selected.indexOf(id);
    if (idx < 0) return;
    state.selected.splice(idx, 1);
    popId = null;
    saveState();
    renderFood();
    toast(`已移除「${ING_BY_ID[id].name}」`);
  }

  function addIngredientFromDetail(id) {
    if (!ING_BY_ID[id] || state.selected.includes(id)) return;
    state.selected.push(id);
    popId = null;
    saveState();
    renderFood();
    toast(`已把「${ING_BY_ID[id].name}」加进冰箱`);
  }

  function applyPreset(preset, scrollAfter) {
    if (!preset) return;
    state.selected = [...preset.ids];
    state.ui.cat = 'all';
    popId = null;
    saveState();
    renderFood();
    toast(`「${preset.name}」已放入 ${preset.ids.length} 种食材`);
    if (scrollAfter) setTimeout(() => scrollToSection('recipes'), 150);
  }

  function addMissingToShopping(recipeId) {
    const r = RECIPE_BY_ID[recipeId];
    if (!r) return;
    const sel = new Set(state.selected);
    const m = computeMatch(r, sel);
    if (!m.missing.length) { toast('食材已经齐了，不用买啦'); return; }
    let added = 0;
    for (const ingId of m.missing) {
      if (!state.shopping.some((x) => x.id === ingId)) {
        state.shopping.push({ id: ingId, bought: false });
        added += 1;
      }
    }
    saveState();
    renderShopping();
    if (currentRecipeId) renderDetail(true);
    toast(added ? `已把 ${added} 种缺的食材加入采购清单` : '缺的食材已经在采购清单里了');
  }

  function syncScrollLock() {
    const locked = !!currentRecipeId || cookState.recipeId !== null || !el.resetModal.hidden;
    document.body.classList.toggle('no-scroll', locked);
  }

  /* ================= 重置弹窗 ================= */
  function openResetModal() {
    el.resetModal.hidden = false;
    syncScrollLock();
    el.resetCancel.focus({ preventScroll: true });
  }

  function closeResetModal() {
    el.resetModal.hidden = true;
    syncScrollLock();
  }

  function resetAll() {
    clearCookTimer();
    cookState.timer = null;
    cookState.recipeId = null;
    cookState.finished = false;
    el.cook.hidden = true;
    el.cook.innerHTML = '';
    currentRecipeId = null;
    el.drawer.classList.remove('open');
    el.drawerOverlay.classList.remove('open');
    el.drawer.setAttribute('aria-hidden', 'true');
    el.drawerOverlay.hidden = true;
    el.detailBody.innerHTML = '';
    el.resetModal.hidden = true;
    state = defaultState();
    popId = null;
    saveState();
    syncScrollLock();
    renderFood();
    renderShopping();
    syncToolbar();
    toast('已重置所有数据');
  }

  /* ================= 移动菜单 ================= */
  function setMenu(open) {
    el.mobileMenu.hidden = !open;
    el.hamburger.classList.toggle('open', open);
    el.hamburger.setAttribute('aria-expanded', String(open));
    el.hamburger.setAttribute('aria-label', open ? '收起菜单' : '展开菜单');
  }

  /* ================= 事件绑定 ================= */
  function bindEvents() {
    // 顶部滚动阴影
    const onScroll = () => el.nav.classList.toggle('scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 导航
    el.hamburger.addEventListener('click', () => setMenu(el.mobileMenu.hidden));
    $$('a', el.mobileMenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    el.resetBtn.addEventListener('click', openResetModal);

    // 首屏
    el.heroRandom.addEventListener('click', () => {
      const preset = PRESETS[Math.floor(Math.random() * PRESETS.length)];
      applyPreset(preset, true);
    });

    // 选食材
    el.presetBtns.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      applyPreset(PRESETS.find((p) => p.id === btn.dataset.preset), false);
    });
    el.catTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.ui.cat = btn.dataset.cat;
      saveState();
      renderCatTabs();
      renderIngredients();
    });
    el.ingGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ing]');
      if (btn) toggleIngredient(btn.dataset.ing);
    });
    el.pickedChips.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove]');
      if (btn) removeIngredient(btn.dataset.remove);
    });
    el.clearPicked.addEventListener('click', () => {
      if (!state.selected.length) { toast('还没有选食材'); return; }
      state.selected = [];
      popId = null;
      saveState();
      renderFood();
      toast('已清空已选食材');
    });

    // 推荐菜谱工具栏
    el.methodChips.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-method]');
      if (!btn) return;
      state.ui.method = btn.dataset.method;
      saveState();
      renderRecipes();
    });
    el.sortSelect.addEventListener('change', () => {
      state.ui.sort = el.sortSelect.value;
      saveState();
      renderRecipes();
    });
    el.onlyReady.addEventListener('change', () => {
      state.ui.onlyReady = el.onlyReady.checked;
      saveState();
      renderRecipes();
    });
    el.under20.addEventListener('change', () => {
      state.ui.under20 = el.under20.checked;
      saveState();
      renderRecipes();
    });
    el.recipeGrid.addEventListener('click', (e) => {
      const quick = e.target.closest('[data-quick]');
      if (quick) {
        const key = quick.dataset.quick;
        if (key === 'random') {
          applyPreset(PRESETS[Math.floor(Math.random() * PRESETS.length)], false);
        } else {
          applyPreset(PRESETS.find((p) => p.id === key), false);
        }
        return;
      }
      const clearBtn = e.target.closest('[data-clear-filters]');
      if (clearBtn) {
        state.ui.method = 'all';
        state.ui.onlyReady = false;
        state.ui.under20 = false;
        state.ui.sort = 'match';
        saveState();
        renderRecipes();
        toast('已清除筛选条件');
        return;
      }
      const card = e.target.closest('.recipe-card');
      if (card) openDetail(card.dataset.id);
    });

    // 抽屉
    el.drawerOverlay.addEventListener('click', closeDetail);
    el.drawerClose.addEventListener('click', closeDetail);
    el.detailBody.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add]');
      if (addBtn) { addIngredientFromDetail(addBtn.dataset.add); return; }
      if (e.target.closest('#startCook')) {
        const id = currentRecipeId;
        if (!id) return;
        closeDetail();
        setTimeout(() => openCook(id), reduceMotion ? 0 : 120);
        return;
      }
      if (e.target.closest('#addMissingToShop')) {
        if (currentRecipeId) addMissingToShopping(currentRecipeId);
      }
    });

    // 跟做模式
    el.cook.addEventListener('click', (e) => {
      if (e.target.closest('#cookExit')) { closeCook(); return; }
      if (e.target.closest('#cookPrev')) { prevStep(); return; }
      if (e.target.closest('#cookNext')) { nextStep(); return; }
      const tbtn = e.target.closest('[data-timer]');
      if (tbtn) {
        if (tbtn.dataset.timer === 'toggle') timerToggle();
        else timerReset();
        return;
      }
      if (e.target.closest('#cookAgain')) {
        closeCook();
        scrollToSection('recipes');
        return;
      }
      if (e.target.closest('#cookBack')) { closeCook(); return; }
    });

    // 采购清单
    el.shopList.addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-shop-toggle]');
      if (toggle) {
        const item = state.shopping.find((x) => x.id === toggle.dataset.shopToggle);
        if (item) {
          item.bought = !item.bought;
          saveState();
          renderShopping();
          toast(item.bought ? `已买：${ING_BY_ID[item.id].name}` : `改回未买：${ING_BY_ID[item.id].name}`);
        }
        return;
      }
      const del = e.target.closest('[data-shop-del]');
      if (del) {
        const ing = ING_BY_ID[del.dataset.shopDel];
        state.shopping = state.shopping.filter((x) => x.id !== del.dataset.shopDel);
        saveState();
        renderShopping();
        if (currentRecipeId) renderDetail(true);
        toast(ing ? `已从清单删除「${ing.name}」` : '已从清单删除');
      }
    });
    el.clearBought.addEventListener('click', () => {
      const before = state.shopping.length;
      state.shopping = state.shopping.filter((x) => !x.bought);
      if (state.shopping.length === before) return;
      saveState();
      renderShopping();
      toast('已清空买好的食材');
    });
    el.clearAllShop.addEventListener('click', () => {
      if (!state.shopping.length) return;
      state.shopping = [];
      saveState();
      renderShopping();
      if (currentRecipeId) renderDetail(true);
      toast('采购清单已清空');
    });
    el.shopEmpty.addEventListener('click', (e) => {
      if (e.target.closest('[data-go-recipes]')) scrollToSection('recipes');
    });

    // 重置弹窗
    el.resetCancel.addEventListener('click', closeResetModal);
    el.resetConfirm.addEventListener('click', resetAll);
    el.resetModal.addEventListener('click', (e) => {
      if (e.target === el.resetModal) closeResetModal();
    });

    // 键盘
    document.addEventListener('keydown', (e) => {
      if (cookState.recipeId && !el.cook.hidden) {
        if (e.key === 'Escape') { e.preventDefault(); closeCook(); return; }
        if (e.key === 'ArrowRight') { e.preventDefault(); if (!cookState.finished) nextStep(); return; }
        if (e.key === 'ArrowLeft') { e.preventDefault(); if (!cookState.finished) prevStep(); return; }
        return;
      }
      if (!el.resetModal.hidden) {
        if (e.key === 'Escape') { e.preventDefault(); closeResetModal(); }
        return;
      }
      if (currentRecipeId && e.key === 'Escape') {
        e.preventDefault();
        closeDetail();
      }
    });
  }

  /* ================= 启动 ================= */
  function init() {
    bindEvents();
    renderFood();
    renderShopping();
    syncToolbar();
  }

  init();
})();
