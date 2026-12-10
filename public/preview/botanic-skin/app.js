/* ============================================================
   植本肌研 BOTANIC SKIN — interactions
   ============================================================ */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- toast ---------------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ============================================================
     1. PRODUCTS
     ============================================================ */
  const products = [
    {
      id: 'cica-b5',
      tag: 'REPAIR SERUM',
      name: '积雪草 B5 修护精华',
      volume: '30 ml',
      short: '5% 积雪草苷 + 3% 泛醇，泛红肌的日常修护',
      desc: '以 5% 积雪草苷复合 3% 泛醇（维生素 B5）为核心，辅以 β-葡聚糖与尿囊素。质地是微黏的透明凝露，推开后迅速成膜，适合屏障受损、换季泛红与刷酸后的修护打底。',
      ingredients: [
        { name: '积雪草苷', conc: '5.0%', note: '抑制炎症因子表达，帮助泛红区域镇静。' },
        { name: '泛醇（B5）', conc: '3.0%', note: '促进角质层脂质合成，提升含水量。' },
        { name: 'β-葡聚糖', conc: '1.0%', note: '增强皮肤免疫屏障，缓解刺痛感。' },
        { name: '尿囊素', conc: '0.2%', note: '温和软化角质，降低刺激感。' }
      ],
      usage: '早晚洁面后 2-3 滴，按压于全脸。刷酸或医美后第 2 天开始使用，前三天建议隔日一次。',
      price: 268,
      cat: '精华',
      silhouette: 'dropper',
      hue: '#b97a3c'
    },
    {
      id: 'niacinamide',
      tag: 'BRIGHTENING',
      name: '烟酰胺 10% 淡印精华',
      volume: '30 ml',
      short: '10% 烟酰胺 + 1% 锌，控油提亮双通路',
      desc: '10% 烟酰胺配合 1% PCA 锌，针对油皮暗沉、痘印与毛孔粗大。烟酰胺阻断黑色素向角质层转运，锌盐调节皮脂分泌。配方以甘油与戊二醇打底，无酒精、无香精。',
      ingredients: [
        { name: '烟酰胺', conc: '10.0%', note: '阻断黑色素转运，改善暗沉与黄气。' },
        { name: 'PCA 锌', conc: '1.0%', note: '调节皮脂分泌，收敛油光。' },
        { name: '乙酰壳糖胺', conc: '2.0%', note: '与烟酰胺协同，温和代谢老废角质。' },
        { name: '透明质酸钠', conc: '0.5%', note: '缓解高浓度烟酰胺的干燥感。' }
      ],
      usage: '晚间洁面后使用，初次使用建议从每周 3 次开始建立耐受。白天使用需叠加防晒。',
      price: 238,
      cat: '精华',
      silhouette: 'serum',
      hue: '#d9a25f'
    },
    {
      id: 'ceramide-cream',
      tag: 'BARRIER CREAM',
      name: '神经酰胺屏障面霜',
      volume: '50 g',
      short: '神经酰胺 NP/AP/EOP 3:1:1 仿生配比',
      desc: '按皮肤天然脂质的 3:1:1 比例复配神经酰胺 NP、AP、EOP，搭配胆固醇与游离脂肪酸，重建砖墙结构。质地为轻乳霜，含 8% 角鲨烷，干皮可厚涂，油皮可薄涂。',
      ingredients: [
        { name: '神经酰胺 NP/AP/EOP', conc: '3:1:1', note: '补充细胞间脂质，修复屏障结构。' },
        { name: '角鲨烷', conc: '8.0%', note: '植物来源，模拟皮脂，锁水不闷痘。' },
        { name: '胆固醇', conc: '0.5%', note: '与神经酰胺协同，完善脂质双分子层。' },
        { name: '红没药醇', conc: '0.1%', note: '源自洋甘菊，缓解干痒与紧绷。' }
      ],
      usage: '作为护肤最后一步，取珍珠大小在掌心乳化后按压全脸。极干皮可在面霜前叠加精华油。',
      price: 328,
      cat: '面霜',
      silhouette: 'jar',
      hue: '#7d9b83'
    },
    {
      id: 'amino-cleanser',
      tag: 'GENTLE CLEANSER',
      name: '氨基酸温和洁面乳',
      volume: '120 ml',
      short: 'pH 5.5 弱酸性，椰油酰甘氨酸钾表活',
      desc: '以椰油酰甘氨酸钾为主表活，复配月桂酰谷氨酸钠，pH 值控制在 5.5 左右，接近健康皮肤表面。泡沫细密但不紧绷，洗后无需立刻补水也不拔干。',
      ingredients: [
        { name: '椰油酰甘氨酸钾', conc: '12.0%', note: '氨基酸表活，温和清洁不破坏皮脂膜。' },
        { name: '月桂酰谷氨酸钠', conc: '4.0%', note: '辅助起泡，降低单一表活刺激。' },
        { name: '甘油', conc: '6.0%', note: '洗后保留保湿感，减少紧绷。' },
        { name: '海藻糖', conc: '1.0%', note: '保护角质细胞在清洁过程中的水分。' }
      ],
      usage: '早晚各一次，取黄豆大小加水揉搓起泡后按摩 30 秒，温水冲净。浓妆需先用卸妆产品。',
      price: 128,
      cat: '洁面',
      silhouette: 'pump',
      hue: '#4a6b57'
    },
    {
      id: 'bha-mask',
      tag: 'EXFOLIATING',
      name: '水杨酸 2% 净肤面膜',
      volume: '75 ml',
      short: '2% 水杨酸 + 高岭土，疏通毛孔不拔干',
      desc: '2% 水杨酸（BHA）脂溶性深入毛孔，溶解多余皮脂与老废角质，搭配高岭土与膨润土吸附油光。凝胶泥质地，敷 10 分钟洗去，T 区可局部厚敷。',
      ingredients: [
        { name: '水杨酸', conc: '2.0%', note: '脂溶性剥脱角质，疏通毛孔堵塞。' },
        { name: '高岭土', conc: '8.0%', note: '吸附表面多余油脂，收敛毛孔。' },
        { name: '泛醇（B5）', conc: '2.0%', note: '缓冲酸类刺激，减少敷后紧绷。' },
        { name: '茶树精油', conc: '0.3%', note: '辅助抑制痤疮丙酸杆菌，气味清新。' }
      ],
      usage: '每周 1-2 次，洁面后敷于 T 区或全脸 10 分钟，温水洗净。使用期间加强防晒，敏感肌先做耳后测试。',
      price: 198,
      cat: '面膜',
      silhouette: 'tube',
      hue: '#6f9478'
    },
    {
      id: 'mineral-spf',
      tag: 'DAILY SUNSCREEN',
      name: '物理防晒乳 SPF50+',
      volume: '40 ml',
      short: '氧化锌 + 二氧化钛，纯物理广谱防护',
      desc: '以 12% 氧化锌与 6% 二氧化钛构成纯物理防晒体系，SPF50+ / PA++++。微囊化处理降低泛白感，添加 1% 维生素 E 衍生物抗氧化，适合敏感肌与术后防护。',
      ingredients: [
        { name: '氧化锌', conc: '12.0%', note: '广谱物理防晒，覆盖 UVA/UVB。' },
        { name: '二氧化钛', conc: '6.0%', note: '增强 UVB 防护，微囊化降低泛白。' },
        { name: '生育酚乙酸酯', conc: '1.0%', note: '抗氧化，减少紫外线诱导的自由基。' },
        { name: '红没药醇', conc: '0.1%', note: '舒缓日晒后的轻微泛红。' }
      ],
      usage: '出门前 15 分钟使用，取一元硬币大小涂满全脸。户外每 2 小时补涂，卸除建议使用温和卸妆产品。',
      price: 218,
      cat: '防晒',
      silhouette: 'sunscreen',
      hue: '#c9a05f'
    }
  ];

  /* ---- product silhouettes (pure SVG, parameterized) ---- */
  function productSVG(p) {
    const uid = p.id.replace(/[^a-z0-9]/gi, '');
    const gid = 'g-' + uid;
    const lvl = 0.55 + ((p.id.length * 37) % 30) / 100; // stable liquid level
    const label = p.tag.split(' ')[0];
    const common = `
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${p.hue}" stop-opacity=".92"/>
          <stop offset="1" stop-color="${p.hue}" stop-opacity=".62"/>
        </linearGradient>
        <linearGradient id="${gid}-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity=".62"/>
          <stop offset=".55" stop-color="#ffffff" stop-opacity=".14"/>
          <stop offset="1" stop-color="#ffffff" stop-opacity=".34"/>
        </linearGradient>
      </defs>`;

    if (p.silhouette === 'dropper') {
      return `<svg viewBox="0 0 160 210" fill="none" aria-hidden="true">${common}
        <rect x="46" y="72" width="68" height="118" rx="12" fill="url(#${gid})" stroke="#8a5f33" stroke-width="1.6"/>
        <rect x="58" y="56" width="44" height="20" rx="4" fill="#3f2d1c"/>
        <rect x="72" y="30" width="16" height="30" rx="3" fill="#5b452e"/>
        <rect x="64" y="20" width="32" height="13" rx="5" fill="#2f2417"/>
        <rect x="56" y="98" width="48" height="60" rx="3" fill="#f3ecdb" opacity=".95"/>
        <text x="80" y="118" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="9" letter-spacing="1.5" fill="#4a6b57">BOTANIC</text>
        <text x="80" y="131" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="6.5" letter-spacing="1.8" fill="#8a5f33">${label}</text>
        <path d="M64 142h32M68 149h24" stroke="#a9b6a6" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="52" y="78" width="8" height="96" rx="4" fill="#fff" opacity=".2"/>
        <circle cx="80" cy="168" r="3" fill="#eef4e8" opacity=".8"/>
      </svg>`;
    }
    if (p.silhouette === 'serum') {
      return `<svg viewBox="0 0 160 210" fill="none" aria-hidden="true">${common}
        <rect x="50" y="66" width="60" height="126" rx="8" fill="#f7f2e6" stroke="#b8bfae" stroke-width="1.4"/>
        <rect x="50" y="${66 + 126 * (1 - lvl)}" width="60" height="${126 * lvl}" rx="8" fill="url(#${gid})" opacity=".82"/>
        <rect x="66" y="42" width="28" height="26" rx="3" fill="#26302a"/>
        <rect x="71" y="24" width="18" height="20" rx="3" fill="#3a4a3e"/>
        <rect x="64" y="18" width="32" height="9" rx="4" fill="#1b2a22"/>
        <rect x="58" y="96" width="44" height="58" rx="2" fill="#fffdf6" opacity=".92"/>
        <text x="80" y="116" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="7" letter-spacing=".8" fill="#4a6b57">NIACINAMIDE</text>
        <text x="80" y="128" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="6" letter-spacing="1.4" fill="#8a5f33">${label} · 30ML</text>
        <path d="M66 138h28M70 145h20" stroke="#b4bca9" stroke-width="1.4" stroke-linecap="round"/>
        <rect x="56" y="72" width="7" height="100" rx="3.5" fill="#fff" opacity=".5"/>
        <path d="M80 ${150} l-3 8 h6 z" fill="#7d9b83" opacity=".7"/>
      </svg>`;
    }
    if (p.silhouette === 'jar') {
      return `<svg viewBox="0 0 160 210" fill="none" aria-hidden="true">${common}
        <ellipse cx="80" cy="182" rx="44" ry="7" fill="#26302a" opacity=".08"/>
        <rect x="34" y="92" width="92" height="82" rx="12" fill="url(#${gid})" stroke="#5f7a66" stroke-width="1.4"/>
        <rect x="30" y="66" width="100" height="34" rx="9" fill="#e9e3d3" stroke="#c2bba7" stroke-width="1.4"/>
        <rect x="30" y="66" width="100" height="34" rx="9" fill="url(#${gid}-glass)"/>
        <ellipse cx="80" cy="66" rx="50" ry="9" fill="#f2ecdd" stroke="#c2bba7" stroke-width="1.2"/>
        <rect x="50" y="108" width="60" height="46" rx="3" fill="#fffdf6" opacity=".92"/>
        <text x="80" y="126" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="8.5" letter-spacing="1.4" fill="#4a6b57">CERAMIDE</text>
        <text x="80" y="138" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="6" letter-spacing="1.5" fill="#8a5f33">${label} · 50G</text>
        <path d="M68 147h24" stroke="#b4bca9" stroke-width="1.4" stroke-linecap="round"/>
        <rect x="40" y="98" width="8" height="70" rx="4" fill="#fff" opacity=".2"/>
      </svg>`;
    }
    if (p.silhouette === 'pump') {
      return `<svg viewBox="0 0 160 210" fill="none" aria-hidden="true">${common}
        <rect x="48" y="74" width="64" height="118" rx="10" fill="url(#${gid})" stroke="#3d5a49" stroke-width="1.4"/>
        <rect x="66" y="52" width="28" height="24" rx="3" fill="#26302a"/>
        <path d="M80 52V40h22v8" stroke="#26302a" stroke-width="6" stroke-linecap="round" fill="none"/>
        <rect x="100" y="40" width="18" height="9" rx="4" fill="#26302a"/>
        <rect x="56" y="96" width="48" height="62" rx="3" fill="#fffdf6" opacity=".93"/>
        <text x="80" y="116" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="8.5" letter-spacing="1.3" fill="#4a6b57">AMINO WASH</text>
        <text x="80" y="128" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="6" letter-spacing="1.4" fill="#8a5f33">${label} · 120ML</text>
        <path d="M66 137h28M70 144h20" stroke="#b4bca9" stroke-width="1.4" stroke-linecap="round"/>
        <rect x="54" y="80" width="8" height="100" rx="4" fill="#fff" opacity=".18"/>
        <ellipse cx="80" cy="180" rx="24" ry="4" fill="#26302a" opacity=".12"/>
      </svg>`;
    }
    if (p.silhouette === 'tube') {
      return `<svg viewBox="0 0 160 210" fill="none" aria-hidden="true">${common}
        <path d="M58 40h44l6 136a8 8 0 0 1-8 8H60a8 8 0 0 1-8-8z" fill="url(#${gid})" stroke="#3d5a49" stroke-width="1.4"/>
        <path d="M56 30h48l-2 12H58z" fill="#3d5a49"/>
        <path d="M58 30h48" stroke="#26302a" stroke-width="4"/>
        <rect x="62" y="88" width="36" height="62" rx="3" fill="#fffdf6" opacity=".93"/>
        <text x="80" y="106" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="8" letter-spacing="1" fill="#4a6b57">BHA MASK</text>
        <text x="80" y="118" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="6" letter-spacing="1.2" fill="#8a5f33">${label} · 75ML</text>
        <path d="M68 127h24M71 134h18" stroke="#b4bca9" stroke-width="1.4" stroke-linecap="round"/>
        <rect x="64" y="44" width="7" height="128" rx="3.5" fill="#fff" opacity=".2"/>
        <rect x="60" y="172" width="40" height="6" rx="2" fill="#26302a" opacity=".18"/>
      </svg>`;
    }
    // sunscreen squeeze bottle
    return `<svg viewBox="0 0 160 210" fill="none" aria-hidden="true">${common}
      <rect x="50" y="64" width="60" height="128" rx="16" fill="url(#${gid})" stroke="#8a6a33" stroke-width="1.4"/>
      <rect x="64" y="42" width="32" height="24" rx="6" fill="#d9cfb6"/>
      <rect x="70" y="28" width="20" height="18" rx="4" fill="#b9a97f"/>
      <rect x="58" y="90" width="44" height="66" rx="3" fill="#fffdf6" opacity=".94"/>
      <text x="80" y="110" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="8" letter-spacing="1.1" fill="#4a6b57">SPF 50+</text>
      <text x="80" y="123" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="6" letter-spacing="1.2" fill="#8a5f33">${label} · 40ML</text>
      <path d="M66 133h28M70 140h20" stroke="#b4bca9" stroke-width="1.4" stroke-linecap="round"/>
      <rect x="56" y="70" width="8" height="112" rx="4" fill="#fff" opacity=".22"/>
      <circle cx="80" cy="170" r="3" fill="#fff" opacity=".4"/>
    </svg>`;
  }

  const productGrid = $('#productGrid');
  if (productGrid) {
    productGrid.innerHTML = products.map((p, i) => `
      <button class="product-card reveal" data-pid="${p.id}" style="transition-delay:${(i % 3) * 70}ms" aria-label="查看${p.name}详情">
        <div class="pc-top">
          <span class="pc-tag">${p.tag}</span>
          <span class="pc-volume">${p.volume}</span>
        </div>
        <div class="pc-visual">${productSVG(p)}</div>
        <div class="pc-name">${p.name}</div>
        <div class="pc-desc">${p.short}</div>
        <div class="pc-badges">
          ${p.ingredients.slice(0, 3).map(ing => `<span class="pc-badge">${ing.name}<b>${ing.conc}</b></span>`).join('')}
        </div>
        <div class="pc-foot">
          <span class="pc-price">¥${p.price}<small> / ${p.volume}</small></span>
          <span class="pc-more">成分详情 <span>→</span></span>
        </div>
      </button>
    `).join('');
  }

  /* ---- product modal ---- */
  const modal = $('#productModal');
  const modalBody = $('#modalBody');
  const modalClose = $('#modalClose');
  let lastFocus = null;

  function openProduct(id) {
    const p = products.find(x => x.id === id);
    if (!p || !modal) return;
    lastFocus = document.activeElement;
    modalBody.innerHTML = `
      <div class="mb-visual">${productSVG(p)}</div>
      <div class="mb-info">
        <div class="mb-tag">${p.tag} · ${p.cat}</div>
        <h3 class="mb-title" id="modalTitle">${p.name}</h3>
        <div class="mb-sub">${p.volume} · 全成分公开 · 批次可追溯</div>
        <p class="mb-desc">${p.desc}</p>
        <div class="mb-section-title">活性成分与浓度</div>
        <div class="mb-ingredients">
          ${p.ingredients.map(ing => `
            <div class="mb-ing">
              <b>${ing.name}</b>
              <span class="mb-conc">${ing.conc}</span>
              <small>${ing.note}</small>
            </div>`).join('')}
        </div>
        <div class="mb-usage"><b>使用建议：</b>${p.usage}</div>
        <div class="mb-foot">
          <span class="mb-price">¥${p.price}<small>/ ${p.volume}</small></span>
          <button class="mb-cta" id="modalAdd">加入购物袋</button>
        </div>
      </div>
    `;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('#modalClose')?.focus();
    $('#modalAdd')?.addEventListener('click', () => {
      toast(`已将「${p.name}」加入购物袋（演示）`);
    });
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  if (productGrid) {
    productGrid.addEventListener('click', e => {
      const card = e.target.closest('[data-pid]');
      if (card) openProduct(card.dataset.pid);
    });
  }
  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', e => {
    if (e.target.hasAttribute('data-close')) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) closeModal();
  });

  /* ============================================================
     2. SKIN QUIZ — real conditional logic
     ============================================================ */
  const quizStage = $('#quizStage');
  const quizProgress = $('#quizProgress');
  const quizResult = $('#quizResult');
  const quizCard = $('#quizCard');

  const questions = [
    {
      key: 'oil',
      num: '01',
      title: '洗完脸 1 小时后，你的皮肤状态？',
      hint: '选最接近日常感受的一项',
      options: [
        { v: 'dry', icon: '🏜️', label: '紧绷、起皮，需要立刻涂面霜', sub: '脸颊尤其明显' },
        { v: 'normal', icon: '🌤️', label: '舒适，不油也不干', sub: 'T 区轻微光泽' },
        { v: 'oily', icon: '💧', label: '明显泛油，尤其 T 区', sub: '中午需要吸油纸' },
        { v: 'mixed', icon: '🌗', label: 'T 区油、脸颊干', sub: '典型的混合型' }
      ]
    },
    {
      key: 'sensitive',
      num: '02',
      title: '换季或换新产品时，皮肤的反应？',
      hint: '回忆最近一次换护肤品的经历',
      options: [
        { v: 'high', icon: '🔥', label: '容易泛红、刺痛、发痒', sub: '用新品常「翻车」' },
        { v: 'mid', icon: '🌡️', label: '偶尔泛红，但很快恢复', sub: '问题不大' },
        { v: 'low', icon: '🛡️', label: '基本稳定，很少敏感', sub: '耐受度高' }
      ]
    },
    {
      key: 'pores',
      num: '03',
      title: '你更在意皮肤的哪个细节？',
      hint: '可多选，我们取最需要改善的',
      multi: true,
      options: [
        { v: 'pores', icon: '🔍', label: '毛孔与黑头', sub: '鼻翼、脸颊可见' },
        { v: 'dull', icon: '🌫️', label: '暗沉与肤色不均', sub: '整体缺乏光泽' },
        { v: 'redness', icon: '🍃', label: '泛红与红血丝', sub: '容易显得「燥」' },
        { v: 'lines', icon: '🕸️', label: '细纹与松弛', sub: '初老信号' }
      ]
    },
    {
      key: 'goal',
      num: '04',
      title: '未来 8 周，你最想改善什么？',
      hint: '只选一个，作为护理主线',
      options: [
        { v: 'calm', icon: '🌿', label: '稳定屏障、减少泛红', sub: '先把底子养好' },
        { v: 'glow', icon: '✨', label: '提亮淡印、均匀肤色', sub: '想要通透感' },
        { v: 'clear', icon: '🫧', label: '控油净肤、改善毛孔', sub: '追求清爽' },
        { v: 'firm', icon: '⏳', label: '抗初老、紧致淡纹', sub: '预防大于补救' }
      ]
    }
  ];

  let quizState = { step: 0, answers: {} };
  let quizHistory = [];

  function renderProgress() {
    quizProgress.innerHTML = questions.map((_, i) => {
      let cls = '';
      if (i < quizState.step) cls = 'done';
      else if (i === quizState.step) cls = 'current';
      return `<span class="${cls}"></span>`;
    }).join('');
  }

  function renderStep() {
    quizResult.hidden = true;
    quizStage.hidden = false;
    renderProgress();
    const q = questions[quizState.step];
    const prev = quizState.answers[q.key];
    const multi = !!q.multi;
    quizStage.innerHTML = `
      <div class="q-step">
        <div class="q-num">QUESTION ${q.num} / 04</div>
        <h3 class="q-title">${q.title}</h3>
        <p class="q-hint">${q.hint}${multi ? '（可多选）' : ''}</p>
        <div class="q-options">
          ${q.options.map(o => {
            const active = multi
              ? (Array.isArray(prev) && prev.includes(o.v))
              : prev === o.v;
            return `<button class="q-opt" data-val="${o.v}" data-multi="${multi}"${active ? ' data-selected="1"' : ''}>
              <span class="q-opt-icon">${o.icon}</span>
              <span class="q-opt-txt"><b>${o.label}</b><small>${o.sub}</small></span>
              <span class="q-opt-arrow">→</span>
            </button>`;
          }).join('')}
        </div>
        ${quizState.step > 0 ? '<button class="q-back" id="qBack">← 上一题</button>' : ''}
      </div>
    `;
    quizStage.querySelectorAll('.q-opt').forEach(btn => {
      btn.addEventListener('click', () => chooseOption(q, btn.dataset.val));
    });
    $('#qBack')?.addEventListener('click', () => {
      quizState.step--;
      renderStep();
    });
  }

  function chooseOption(q, val) {
    if (q.multi) {
      const cur = Array.isArray(quizState.answers[q.key]) ? quizState.answers[q.key] : [];
      const idx = cur.indexOf(val);
      if (idx >= 0) cur.splice(idx, 1);
      else cur.push(val);
      quizState.answers[q.key] = cur;
      // toggle selected visual
      const btn = quizStage.querySelector(`.q-opt[data-val="${val}"]`);
      if (btn) btn.toggleAttribute('data-selected', cur.includes(val));
      // multi: advance via a confirm button? Keep simple: if at least one, show continue
      ensureContinue(q);
      return;
    }
    quizState.answers[q.key] = val;
    const stepEl = quizStage.querySelector('.q-step');
    stepEl?.classList.add('out');
    setTimeout(() => {
      quizState.step++;
      if (quizState.step >= questions.length) showResult();
      else renderStep();
    }, reducedMotion ? 0 : 240);
  }

  function ensureContinue(q) {
    let cont = quizStage.querySelector('.q-continue');
    if (!cont) {
      cont = document.createElement('button');
      cont.className = 'btn btn-solid q-continue';
      cont.style.marginTop = '16px';
      cont.style.width = '100%';
      cont.textContent = '下一步 →';
      quizStage.querySelector('.q-step').appendChild(cont);
      cont.addEventListener('click', () => {
        const stepEl = quizStage.querySelector('.q-step');
        stepEl?.classList.add('out');
        setTimeout(() => {
          quizState.step++;
          if (quizState.step >= questions.length) showResult();
          else renderStep();
        }, reducedMotion ? 0 : 240);
      });
    }
    const has = (quizState.answers[q.key] || []).length > 0;
    cont.style.display = has ? 'flex' : 'none';
  }

  function computeSkinType(a) {
    const oil = a.oil;
    const sens = a.sensitive;
    if (sens === 'high') return 'sensitive';
    if (oil === 'oily') return 'oily';
    if (oil === 'dry') return 'dry';
    if (oil === 'mixed') return 'mixed';
    return sens === 'mid' ? 'sensitive' : 'normal';
  }

  const skinProfiles = {
    sensitive: {
      type: '敏感性肌肤',
      glyph: '🌿',
      desc: '屏障较薄、易受刺激。护理核心是「减法」：减少活性物叠加，先修护再谈功效。',
      tags: ['屏障优先', '低刺激配方', '避免高浓度酸']
    },
    oily: {
      type: '油性肌肤',
      glyph: '💧',
      desc: '皮脂分泌旺盛、毛孔易堵塞。护理核心是「控油 + 疏通」，但要避免过度清洁导致反弹出油。',
      tags: ['控油', '疏通毛孔', '轻薄保湿']
    },
    dry: {
      type: '干性肌肤',
      glyph: '🏜️',
      desc: '皮脂与水分不足、易紧绷起皮。护理核心是「补油补水」，选择含神经酰胺与角鲨烷的封闭型产品。',
      tags: ['强保湿', '补充脂质', '温和清洁']
    },
    mixed: {
      type: '混合性肌肤',
      glyph: '🌗',
      desc: 'T 区偏油、两颊偏干。护理核心是「分区护理」：T 区控油疏通，两颊加强保湿。',
      tags: ['分区护理', 'T 区控油', '两颊保湿']
    },
    normal: {
      type: '中性肌肤',
      glyph: '🌤️',
      desc: '水油平衡、耐受度较好。护理核心是「维稳 + 预防」，把精力放在抗氧化与防晒上。',
      tags: ['维稳', '抗氧化', '坚持防晒']
    }
  };

  function buildRoutine(type, goal) {
    // product ids mapped by role
    const P = {
      cleanse: '氨基酸温和洁面乳',
      cica: '积雪草 B5 修护精华',
      nia: '烟酰胺 10% 淡印精华',
      cream: '神经酰胺屏障面霜',
      bha: '水杨酸 2% 净肤面膜',
      spf: '物理防晒乳 SPF50+'
    };
    const morning = [];
    const evening = [];

    if (type === 'sensitive') {
      morning.push(`<b>${P.cleanse}</b> · 温水轻揉 20 秒`);
      morning.push(`<b>${P.cica}</b> · 2 滴按压全脸`);
      morning.push(`<b>${P.spf}</b> · 一元硬币大小`);
      evening.push(`<b>${P.cleanse}</b> · 卸除防晒后二次清洁`);
      evening.push(`<b>${P.cica}</b> · 泛红处可叠加一层`);
      evening.push(`<b>${P.cream}</b> · 薄涂锁水`);
      if (goal === 'glow') evening.push('第 4 周起，每周 1 次低浓度 VC 衍生物（先耳后测试）');
      if (goal === 'firm') evening.push('暂缓视黄醇，优先修护 8 周后再评估');
    } else if (type === 'oily') {
      morning.push(`<b>${P.cleanse}</b> · 氨基酸表活，避免皂基`);
      morning.push(`<b>${P.nia}</b> · 3 滴，控油提亮`);
      morning.push(`<b>${P.spf}</b> · 清爽型物理防晒`);
      evening.push(`<b>${P.cleanse}</b> · 温和清洁`);
      evening.push(`<b>${P.bha}</b> · 每周 2 次，T 区厚敷 10 分钟`);
      evening.push(`<b>${P.cream}</b> · 薄涂，不必厚敷`);
      if (goal === 'firm') evening.push('非酸类日可叠加 0.1% 视黄醇，建立耐受');
    } else if (type === 'dry') {
      morning.push(`<b>${P.cleanse}</b> · 仅晚间使用，晨间清水洁面`);
      morning.push(`<b>${P.cica}</b> · 打底补水`);
      morning.push(`<b>${P.cream}</b> · 薄涂锁水`);
      morning.push(`<b>${P.spf}</b> · 物理防晒不拔干`);
      evening.push(`<b>${P.cleanse}</b> · 卸妆后温和清洁`);
      evening.push(`<b>${P.cica}</b> · 全脸按压`);
      evening.push(`<b>${P.cream}</b> · 可厚涂作睡眠面膜`);
      if (goal === 'glow') evening.push('第 2 周起，隔日使用烟酰胺精华提亮');
    } else if (type === 'mixed') {
      morning.push(`<b>${P.cleanse}</b> · 分区：T 区多揉，两颊带过`);
      morning.push(`<b>${P.nia}</b> · T 区重点，两颊薄涂`);
      morning.push(`<b>${P.spf}</b> · 全脸防晒`);
      evening.push(`<b>${P.cleanse}</b> · 温和清洁`);
      evening.push(`<b>${P.bha}</b> · 每周 1 次，仅 T 区`);
      evening.push(`<b>${P.cream}</b> · 两颊厚涂，T 区薄涂`);
      if (goal === 'firm') evening.push('两颊可叠加视黄醇，T 区避开');
    } else {
      morning.push(`<b>${P.cleanse}</b> · 晨间温和清洁`);
      morning.push(`<b>${P.nia}</b> · 抗氧化提亮`);
      morning.push(`<b>${P.spf}</b> · 每日防晒`);
      evening.push(`<b>${P.cleanse}</b> · 清洁`);
      evening.push(`<b>${P.cica}</b> · 维稳修护`);
      evening.push(`<b>${P.cream}</b> · 锁水`);
      if (goal === 'firm') evening.push('隔日使用 0.1% 视黄醇，配合屏障面霜缓冲');
    }
    return { morning, evening };
  }

  function goalNote(goal) {
    return {
      calm: '你的主线是「稳」：8 周内不要叠加高浓度酸或视黄醇，把屏障养厚，泛红会自然减少。',
      glow: '你的主线是「亮」：烟酰胺需要连续使用 4 周以上才能看到淡印效果，期间防晒必须到位。',
      clear: '你的主线是「清」：控油不等于过度清洁，水杨酸每周不超过 2 次，避免破坏屏障。',
      firm: '你的主线是「紧」：视黄醇从低浓度、低频率开始，建立耐受比追求浓度更重要。'
    }[goal] || '';
  }

  function showResult() {
    const type = computeSkinType(quizState.answers);
    const profile = skinProfiles[type];
    const goal = quizState.answers.goal || 'calm';
    const routine = buildRoutine(type, goal);
    quizStage.hidden = true;
    quizResult.hidden = false;
    quizProgress.innerHTML = questions.map(() => '<span class="done"></span>').join('');
    quizResult.innerHTML = `
      <div class="result-head">
        <div class="result-glyph">${profile.glyph}</div>
        <div>
          <div class="result-eyebrow">YOUR SKIN TYPE · 诊断结果</div>
          <div class="result-type">${profile.type}</div>
          <div class="result-desc">${profile.desc}</div>
          <div class="result-tags">${profile.tags.map(t => `<span>${t}</span>`).join('')}</div>
        </div>
      </div>
      <div class="routine-title">为你匹配的早晚流程</div>
      <div class="routine">
        <div class="routine-col">
          <h5>☀ 晨间</h5>
          <ol>${routine.morning.map(x => `<li>${x}</li>`).join('')}</ol>
        </div>
        <div class="routine-col">
          <h5>☾ 夜间</h5>
          <ol>${routine.evening.map(x => `<li>${x}</li>`).join('')}</ol>
        </div>
      </div>
      <div class="result-note">${goalNote(goal)}</div>
      <div class="result-actions">
        <a class="btn btn-solid" href="#products">查看匹配产品</a>
        <button class="result-restart" id="quizRestart">重新测试</button>
      </div>
    `;
    $('#quizRestart')?.addEventListener('click', restartQuiz);
    // scroll quiz card into view on mobile
    if (window.innerWidth < 860) {
      quizCard?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function restartQuiz() {
    quizState = { step: 0, answers: {} };
    quizResult.hidden = true;
    quizStage.hidden = false;
    renderStep();
  }

  if (quizStage) {
    restartQuiz();
  }

  /* ============================================================
     3. INGREDIENT DICTIONARY
     ============================================================ */
  const categories = { hydrate: '保湿', antiox: '抗氧化', soothe: '舒缓', bright: '美白' };

  const ingredients = [
    {
      name: '烟酰胺', en: 'Niacinamide', cat: 'bright',
      effect: '阻断黑色素向角质层转运，同时调节皮脂、改善暗沉与毛孔外观。',
      conc: '2%–10%（美白建议 4%–5%）',
      caution: '高浓度可能引起泛红刺痛，初次使用从 2% 起建立耐受；避免与高浓度酸同时叠加。',
      glyph: 'ring'
    },
    {
      name: '透明质酸', en: 'Hyaluronic Acid', cat: 'hydrate',
      effect: '强效吸水保湿，1 克可结合约 1000 克水，提升角质层含水量。',
      conc: '0.1%–2%（多种分子量复配更佳）',
      caution: '低湿度环境下需配合封闭性成分锁水，否则可能反向吸水。',
      glyph: 'chain'
    },
    {
      name: '积雪草苷', en: 'Asiaticoside', cat: 'soothe',
      effect: '抑制炎症因子，促进胶原合成，缓解泛红、刺痛与屏障受损。',
      conc: '0.5%–5%',
      caution: '整体温和，极少数人对积雪草属植物过敏，建议先做斑贴测试。',
      glyph: 'leaf'
    },
    {
      name: '视黄醇', en: 'Retinol', cat: 'antiox',
      effect: '促进角质更新与胶原合成，改善细纹、粗糙与光老化。',
      conc: '0.1%–1%（入门 0.1%–0.3%）',
      caution: '孕期禁用；需夜间使用并严格防晒；从每周 2 次开始建立耐受。',
      glyph: 'hex'
    },
    {
      name: 'VC 衍生物', en: 'Ascorbyl Glucoside', cat: 'antiox',
      effect: '抗氧化、抑制酪氨酸酶活性，提亮肤色并减少自由基损伤。',
      conc: '2%–10%',
      caution: '比纯 VC 稳定但起效较慢；避免与高浓度烟酰胺同瓶叠加以免刺激。',
      glyph: 'star'
    },
    {
      name: '神经酰胺', en: 'Ceramide NP', cat: 'hydrate',
      effect: '补充细胞间脂质，修复「砖墙结构」，减少水分流失与外界刺激。',
      conc: '0.1%–1%（复配胆固醇与脂肪酸更佳）',
      caution: '本身非常温和，几乎无禁忌；选择 3:1:1 仿生配比效果更好。',
      glyph: 'wall'
    },
    {
      name: '泛醇', en: 'Panthenol (B5)', cat: 'soothe',
      effect: '促进角质层脂质合成，提升含水量，缓解干痒与紧绷。',
      conc: '1%–5%',
      caution: '温和无光敏，可与大多数活性物叠加；极少数人出现接触性皮炎。',
      glyph: 'drop'
    },
    {
      name: '水杨酸', en: 'Salicylic Acid', cat: 'bright',
      effect: '脂溶性剥脱角质，深入毛孔溶解皮脂，改善黑头、闭口与粗糙。',
      conc: '0.5%–2%（日常护理不超过 2%）',
      caution: '孕期慎用；使用期间加强防晒；敏感肌避免与视黄醇同日使用。',
      glyph: 'hex'
    },
    {
      name: '角鲨烷', en: 'Squalane', cat: 'hydrate',
      effect: '模拟人体皮脂的轻质油脂，锁水且不易致痘，提升产品肤感。',
      conc: '1%–20%',
      caution: '植物来源更稳定；极油性皮肤在夏季可减少用量。',
      glyph: 'drop'
    },
    {
      name: '红没药醇', en: 'Bisabolol', cat: 'soothe',
      effect: '源自洋甘菊的舒缓成分，减轻泛红与刺激感，提升配方温和度。',
      conc: '0.05%–0.5%',
      caution: '菊科植物过敏者需谨慎；通常作为辅助舒缓成分出现。',
      glyph: 'leaf'
    },
    {
      name: '熊果苷', en: 'Arbutin', cat: 'bright',
      effect: '抑制酪氨酸酶活性，温和淡化色斑与痘印，刺激性低于氢醌。',
      conc: '1%–7%（α-熊果苷 1%–2% 即可）',
      caution: '需避光保存；起效较慢，通常需连续使用 8 周以上。',
      glyph: 'ring'
    },
    {
      name: '白藜芦醇', en: 'Resveratrol', cat: 'antiox',
      effect: '多酚类抗氧化剂，中和自由基，辅助抵御光老化与环境压力。',
      conc: '0.1%–1%',
      caution: '稳定性较差，需避光避热；高浓度可能引起轻微刺痛。',
      glyph: 'star'
    }
  ];

  function moleculeGlyph(kind) {
    const stroke = '#4a6b57';
    const fill = '#dfe7db';
    const amber = '#b97a3c';
    const shapes = {
      ring: `<circle cx="14" cy="14" r="6" fill="none" stroke="${stroke}" stroke-width="1.6"/><circle cx="14" cy="14" r="2" fill="${amber}"/><path d="M8 14h-4M24 14h-4M14 8V4M14 24v-4" stroke="${stroke}" stroke-width="1.2"/>`,
      chain: `<path d="M5 19c0-3 2.4-5 5-5s5 2 5 5M14 9c0-3 2.4-5 5-5s5 2 5 5" fill="none" stroke="${stroke}" stroke-width="1.6"/><circle cx="5" cy="19" r="2" fill="${amber}"/><circle cx="24" cy="9" r="2" fill="${amber}"/>`,
      leaf: `<path d="M14 24C8 18 8 10 14 4c6 6 6 14 0 20z" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/><path d="M14 7v14" stroke="${stroke}" stroke-width="1"/>`,
      hex: `<path d="M14 4l8.7 5v10L14 24l-8.7-5V9z" fill="none" stroke="${stroke}" stroke-width="1.6"/><circle cx="14" cy="14" r="2.4" fill="${amber}"/>`,
      star: `<circle cx="14" cy="14" r="3" fill="${amber}"/><g stroke="${stroke}" stroke-width="1.2"><path d="M14 4v4M14 20v4M4 14h4M20 14h4M7 7l2.8 2.8M18.2 18.2L21 21M21 7l-2.8 2.8M9.8 18.2L7 21"/></g>`,
      wall: `<rect x="5" y="6" width="18" height="16" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/><path d="M5 12h18M5 18h18M11 6v6M17 12v6" stroke="${stroke}" stroke-width="1"/>`,
      drop: `<path d="M14 4c4 6 7 9.4 7 13a7 7 0 0 1-14 0c0-3.6 3-7 7-13z" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><circle cx="14" cy="17" r="2.2" fill="${amber}"/>`
    };
    return `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true">${shapes[kind] || shapes.ring}</svg>`;
  }

  const dictGrid = $('#dictGrid');
  if (dictGrid) {
    dictGrid.innerHTML = ingredients.map((ing, i) => `
      <div class="dict-card reveal" data-cat="${ing.cat}" data-idx="${i}" style="transition-delay:${(i % 3) * 55}ms">
        <div class="dc-head">
          <span class="dc-glyph">${moleculeGlyph(ing.glyph)}</span>
          <span class="dc-name-wrap">
            <span class="dc-name">${ing.name}</span>
            <span class="dc-en">${ing.en}</span>
          </span>
          <span class="dc-cat">${categories[ing.cat]}</span>
        </div>
        <div class="dc-effect">${ing.effect}</div>
        <div class="dc-toggle">展开详情 <i>▾</i></div>
        <div class="dc-detail">
          <div class="dc-detail-inner">
            <div class="dc-row"><span class="dc-k">起效浓度</span><span class="dc-v"><b>${ing.conc}</b></span></div>
            <div class="dc-row"><span class="dc-k">主要功效</span><span class="dc-v">${ing.effect}</span></div>
            <div class="dc-warn">注意：${ing.caution}</div>
          </div>
        </div>
      </div>
    `).join('');
    dictGrid.addEventListener('click', e => {
      const card = e.target.closest('.dict-card');
      if (!card) return;
      const wasOpen = card.classList.contains('open');
      $$('.dict-card.open', dictGrid).forEach(c => c.classList.remove('open'));
      if (!wasOpen) card.classList.add('open');
    });
  }

  const dictFilters = $('#dictFilters');
  const dictEmpty = $('#dictEmpty');
  if (dictFilters) {
    dictFilters.addEventListener('click', e => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      $$('.chip', dictFilters).forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      let shown = 0;
      $$('.dict-card', dictGrid).forEach(card => {
        const match = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('hide', !match);
        if (match) shown++;
      });
      if (dictEmpty) dictEmpty.hidden = shown > 0;
    });
  }

  /* ============================================================
     4. REVIEWS SLIDER
     ============================================================ */
  const reviews = [
    { name: '苏一然', meta: '29 岁 · 混油皮 · 使用 5 个月', tag: '烟酰胺淡印精华', stars: 5, text: '成分表是真的能一行行读完，浓度也标得清清楚楚。用了两个月，鼻翼的痘印淡了大概一半，最重要的是没有搓泥，夏天叠加防晒也没负担。' },
    { name: '陈默', meta: '34 岁 · 敏感肌 · 使用 1 年', tag: '积雪草 B5 修护精华', stars: 5, text: '换季必泛红的人终于找到能一直用的精华。刷酸翻车那阵子全靠它续命，质地不黏，按压两下就吸收了。唯一的建议是瓶子能不能出个 50ml 的。' },
    { name: '林小满', meta: '26 岁 · 干皮 · 使用 8 个月', tag: '神经酰胺屏障面霜', stars: 5, text: '神经酰胺的 3:1:1 配比是我买它的理由。秋冬晚上厚涂一层，第二天上妆完全不卡粉。质地是轻乳霜，干皮可能会想再叠一层油。' },
    { name: '周予安', meta: '31 岁 · 中性皮 · 使用 3 个月', tag: '物理防晒 SPF50+', stars: 4, text: '纯物理防晒里泛白感算很轻的了，微囊化确实有用。成膜后有一点润色效果，素颜出门也能撑。扣一星是因为 40ml 用得有点快。' },
    { name: '阿禾', meta: '24 岁 · 油痘肌 · 使用 6 个月', tag: '水杨酸净肤面膜', stars: 5, text: '每周两次敷 T 区，黑头真的少了很多，而且不像以前用的泥膜那样敷完紧绷。成分表里的泛醇和茶树精油搭配得挺聪明的。' }
  ];

  const reviewTrack = $('#reviewTrack');
  const reviewDots = $('#reviewDots');
  let reviewIdx = 0;

  if (reviewTrack) {
    reviewTrack.innerHTML = reviews.map(r => `
      <article class="review-card">
        <div class="review-stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
        <p class="review-text">${r.text}</p>
        <div class="review-meta">
          <span class="review-avatar">${r.name.charAt(0)}</span>
          <span><b>${r.name}</b><small>${r.meta}</small></span>
          <span class="review-tag">${r.tag}</span>
        </div>
      </article>
    `).join('');
    reviewDots.innerHTML = reviews.map((_, i) =>
      `<button class="${i === 0 ? 'active' : ''}" data-idx="${i}" aria-label="第 ${i + 1} 条评价"></button>`
    ).join('');

    function goReview(i) {
      reviewIdx = (i + reviews.length) % reviews.length;
      reviewTrack.style.transform = `translateX(-${reviewIdx * 100}%)`;
      $$('button', reviewDots).forEach((d, di) => d.classList.toggle('active', di === reviewIdx));
    }
    $('#revPrev')?.addEventListener('click', () => goReview(reviewIdx - 1));
    $('#revNext')?.addEventListener('click', () => goReview(reviewIdx + 1));
    reviewDots.addEventListener('click', e => {
      const b = e.target.closest('button[data-idx]');
      if (b) goReview(Number(b.dataset.idx));
    });
    let autoTimer = null;
    function startAuto() {
      if (reducedMotion) return;
      stopAuto();
      autoTimer = setInterval(() => goReview(reviewIdx + 1), 6000);
    }
    function stopAuto() { if (autoTimer) clearInterval(autoTimer); }
    $('.review-shell')?.addEventListener('mouseenter', stopAuto);
    $('.review-shell')?.addEventListener('mouseleave', startAuto);
    startAuto();
  }

  /* ============================================================
     5. FAQ
     ============================================================ */
  const faqs = [
    { q: '「成分全公开」具体公开到什么程度？', a: '每支产品的<strong>完整 INCI 成分表、活性物浓度区间、原料供应商所在地区、防腐体系与 pH 值</strong>都会印在包装内页，并同步更新在官网产品档案中。批次检测报告可凭瓶身批号查询。' },
    { q: '敏感肌可以直接用 10% 烟酰胺吗？', a: '不建议。敏感肌请先从 2%–5% 浓度、每周 2–3 次开始建立耐受，并搭配修护类产品打底。若出现持续泛红或刺痛，应暂停并咨询皮肤科医生。' },
    { q: '孕妇可以使用哪些产品？', a: '基础保湿与物理防晒通常可以，但<strong>视黄醇、水杨酸、高浓度 VC</strong> 等活性成分孕期应避免。具体请以产品成分表为准，并遵循产科或皮肤科医生的建议。' },
    { q: '你们的「天然」和「植物」是什么意思？', a: '我们不用「天然」作为功效承诺。植物来源只说明原料出处，<strong>不等于更温和或更有效</strong>。产品的安全性以第三方斑贴测试与人体功效测试结果为准。' },
    { q: '空瓶回收怎么参与？', a: '清洗晾干后寄回任意门店或使用随箱回收袋，每 5 个空瓶可兑换 100 积分，积分可直接抵扣订单。回收玻璃会进入我们的再生包装体系。' },
    { q: '产品开封后能用多久？', a: '请查看包装上的开盖小罐标识（PAO）。未开封保质期 3 年；开封后精华类建议 6 个月内用完，面霜类 12 个月，防晒类建议当季用完以保证防护力。' }
  ];

  const faqList = $('#faqList');
  if (faqList) {
    faqList.innerHTML = faqs.map((f, i) => `
      <div class="faq-item${i === 0 ? ' open' : ''}">
        <button class="faq-q" aria-expanded="${i === 0}">
          <span class="faq-num">0${i + 1}</span>
          <span>${f.q}</span>
          <span class="faq-plus">+</span>
        </button>
        <div class="faq-a"><div class="faq-a-inner">${f.a}</div></div>
      </div>
    `).join('');
    // set initial max-height for first open
    requestAnimationFrame(() => {
      const first = faqList.querySelector('.faq-item.open .faq-a');
      if (first) first.style.maxHeight = first.scrollHeight + 'px';
    });
    faqList.addEventListener('click', e => {
      const q = e.target.closest('.faq-q');
      if (!q) return;
      const item = q.closest('.faq-item');
      const ans = item.querySelector('.faq-a');
      const isOpen = item.classList.contains('open');
      $$('.faq-item', faqList).forEach(it => {
        it.classList.remove('open');
        const a = it.querySelector('.faq-a');
        if (a) a.style.maxHeight = null;
        it.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        ans.style.maxHeight = ans.scrollHeight + 'px';
        q.setAttribute('aria-expanded', 'true');
      }
    });
  }

  /* ============================================================
     6. NEWSLETTER VALIDATION
     ============================================================ */
  const newsForm = $('#newsForm');
  const newsEmail = $('#newsEmail');
  const newsError = $('#newsError');
  const newsSuccess = $('#newsSuccess');
  const emailRe = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

  if (newsForm) {
    newsForm.addEventListener('submit', e => {
      e.preventDefault();
      const val = (newsEmail.value || '').trim();
      newsError.hidden = true;
      newsSuccess.hidden = true;
      newsEmail.classList.remove('invalid');

      if (!val) {
        newsError.textContent = '请填写邮箱地址。';
        newsError.hidden = false;
        newsEmail.classList.add('invalid');
        newsEmail.focus();
        return;
      }
      if (!emailRe.test(val)) {
        newsError.textContent = '邮箱格式看起来不太对，请检查后重试。';
        newsError.hidden = false;
        newsEmail.classList.add('invalid');
        newsEmail.focus();
        return;
      }
      newsSuccess.hidden = false;
      newsEmail.value = '';
      toast('订阅成功，欢迎加入成分社群');
    });
    newsEmail.addEventListener('input', () => {
      if (!newsEmail.classList.contains('invalid')) return;
      newsEmail.classList.remove('invalid');
      newsError.hidden = true;
    });
  }

  /* ============================================================
     7. NAV, SCROLLSPY, COUNT-UP, REVEAL, TO-TOP
     ============================================================ */
  const topnav = $('#topnav');
  const navBurger = $('#navBurger');
  const mnav = $('#mnav');
  const toTop = $('#toTop');

  navBurger?.addEventListener('click', () => {
    const open = mnav?.classList.toggle('open');
    navBurger.setAttribute('aria-expanded', String(!!open));
  });
  mnav?.addEventListener('click', e => {
    if (e.target.tagName === 'A') {
      mnav.classList.remove('open');
      navBurger?.setAttribute('aria-expanded', 'false');
    }
  });

  const navLinks = $$('.nav-links a');
  const sectionIds = ['products', 'quiz', 'dictionary', 'story', 'faq'];
  const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

  function onScroll() {
    const y = window.scrollY;
    topnav?.classList.toggle('scrolled', y > 8);
    toTop?.classList.toggle('show', y > 620);

    // scrollspy
    let active = '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 140) active = sec.id;
    }
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + active);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  /* ---- count-up ---- */
  function countUp(el) {
    const target = parseFloat(el.dataset.count || '0');
    const suffix = el.dataset.suffix || '';
    if (reducedMotion || target === 0) {
      el.textContent = target + suffix;
      return;
    }
    const dur = 1500;
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(tick);
  }

  const countEls = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    const countObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    countEls.forEach(el => countObs.observe(el));

    /* ---- reveal ---- */
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(el => revealObs.observe(el));
  } else {
    countEls.forEach(countUp);
    $$('.reveal').forEach(el => el.classList.add('in'));
  }

  /* ---- keep open FAQ height correct on resize ---- */
  window.addEventListener('resize', () => {
    const open = $('.faq-item.open .faq-a');
    if (open) open.style.maxHeight = open.scrollHeight + 'px';
  });
})();
