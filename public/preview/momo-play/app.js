/* ============================================================
   摸摸乐园 · MOMO PLAY — interactions
   ============================================================ */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------- Sticky header ---------- */
  const nav = $("#nav");
  const onScroll = () => {
    nav.classList.toggle("scrolled", window.scrollY > 10);
    const top = $("#toTop");
    if (top) top.classList.toggle("show", window.scrollY > 640);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const menuBtn = $("#menuBtn");
  const links = $("#links");
  menuBtn.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menuBtn.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      links.classList.remove("open");
      menuBtn.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  const toTop = $("#toTop");
  toTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
  );

  /* ---------- Hero ball pit ---------- */
  (function ballpit() {
    const pit = $("#heroBallpit");
    if (!pit) return;
    const colors = ["#F3B88E", "#8BA382", "#E3B85B", "#E88E6A", "#9DB897", "#F6C9A8", "#C96F45", "#B9CBAE"];
    const cols = 9;
    let html = "";
    for (let row = 0; row < 5; row++) {
      for (let c = 0; c < cols; c++) {
        const i = row * cols + c;
        const size = 22 + (i % 3) * 4;
        const x = (c / (cols - 1)) * 92 + (row % 2 ? 4 : 0) + (i % 4) * 1.5;
        const y = 96 - row * 17 - (i % 3) * 3;
        const col = colors[i % colors.length];
        const delay = (i % 7) * -0.42;
        html += `<span class="ball" style="left:${x.toFixed(1)}%;bottom:${y.toFixed(1)}%;width:${size}px;height:${size}px;background:radial-gradient(circle at 34% 30%, #fff6, ${col});animation-delay:${delay}s"></span>`;
      }
    }
    pit.innerHTML = html;
  })();

  /* ---------- Age-band play zones ---------- */
  const zones = [
    {
      name: "云朵爬爬垫",
      bands: ["0-2"],
      icon: "🍼",
      band: "0–2 岁",
      color: "#F8E3CF",
      desc: "厚 5cm 的软垫区，四周有矮围挡。配软积木、感官布书和低矮镜面，方便还不会走的小家伙翻身、匍匐和扶站。",
      tag: "软垫 / 感官玩具",
      supervise: "老师值守",
    },
    {
      name: "小球池",
      bands: ["2-4", "4-6", "all"],
      icon: "🟠",
      band: "2–6 岁",
      color: "#FBE6D6",
      desc: "约 4000 颗食品级 PE 软球，池底垫了缓冲层。入口有台阶，2 岁出头可以牵着大人的手自己爬进去。",
      tag: "4000 颗软球 / 缓冲池底",
      supervise: "老师值守",
    },
    {
      name: "木质攀爬架",
      bands: ["2-4", "4-6"],
      icon: "🧗",
      band: "2–6 岁",
      color: "#E6EEDF",
      desc: "榉木结构，有斜坡、平衡木、绳网和一座 1.2 米高的短滑梯。按身高分了两条路线，矮的那条 90cm 就能玩。",
      tag: "榉木结构 / 双路线",
      supervise: "老师值守",
    },
    {
      name: "小小厨房",
      bands: ["2-4", "4-6", "all"],
      icon: "🍳",
      band: "2–6 岁",
      color: "#F5E9D6",
      desc: "过家家区：一套仿真灶台、锅具、蔬果和围裙。孩子当厨师，大人当客人，常常一玩就是半小时。",
      tag: "角色扮演 / 仿真厨具",
      supervise: "自由玩耍",
    },
    {
      name: "绘本安静角",
      bands: ["0-2", "all"],
      icon: "📚",
      band: "全年龄",
      color: "#EEF2E8",
      desc: "远离球池的角落，铺了地毯，摆了 300 多册低幼绘本。玩累了可以来这里缓一缓，适合需要安静的孩子。",
      tag: "300+ 绘本 / 低刺激",
      supervise: "自由阅读",
    },
    {
      name: "彩虹滑梯",
      bands: ["2-4", "4-6"],
      icon: "🌈",
      band: "3–6 岁",
      color: "#F6D9C4",
      desc: "两道的波浪滑梯，出口铺了软垫。坡度经过测试，滑下来不会太快，家长在出口接一下就好。",
      tag: "双道 / 软垫出口",
      supervise: "老师值守",
    },
    {
      name: "建构积木桌",
      bands: ["4-6", "all"],
      icon: "🧱",
      band: "4–6 岁",
      color: "#E7EDE0",
      desc: "大颗粒磁力片和木质轨道桌，适合已经能坐得住的孩子。桌边贴了拼搭示例，也可以完全自由发挥。",
      tag: "磁力片 / 轨道桌",
      supervise: "自由玩耍",
    },
    {
      name: "感官探索墙",
      bands: ["0-2"],
      icon: "🔔",
      band: "0–2 岁",
      color: "#FBEBDA",
      desc: "一面墙的触摸板：绒布、木纹、铃铛、齿轮、镜子。宝宝趴着或扶着站，都能摸到不同材质和声音。",
      tag: "触觉 / 听觉刺激",
      supervise: "老师值守",
    },
    {
      name: "迷你舞台",
      bands: ["4-6", "all"],
      icon: "🎭",
      band: "4–6 岁",
      color: "#F4E1CE",
      desc: "每周六下午有小剧场，孩子可以上台讲一个故事或唱一首歌。平时开放给自由表演，配了小话筒和幕布。",
      tag: "周末小剧场 / 自由表演",
      supervise: "活动时值守",
    },
  ];

  const bandInfo = {
    "0-2": { title: "0–2 岁 · 爬爬与感官", summary: "这个阶段重点是<b>安全的地面活动</b>和感官刺激。云朵爬爬垫和感官探索墙就在入口左手边，家长可以坐在旁边的矮凳上，一伸手就够得到。" },
    "2-4": { title: "2–4 岁 · 攀爬与球池", summary: "刚会走、精力旺盛的年纪。小球池和木质攀爬架的矮路线最适合，<b>建议大人全程跟在半步之内</b>，尤其是滑梯出口。" },
    "4-6": { title: "4–6 岁 · 角色扮演", summary: "开始喜欢「当别人」的年纪。小小厨房、建构积木桌和迷你舞台是主场，<b>孩子可以独立玩，大人坐在视线范围内的休息区</b>就好。" },
    all: { title: "全年龄 · 全家一起", summary: "如果有不同年龄的孩子，或者想全家一起玩，这些区域<b>对全年龄开放</b>，也最适合兄弟姐妹一起。" },
  };

  let currentBand = "0-2";

  function renderZones(band) {
    const grid = $("#zoneGrid");
    if (!grid) return;
    const info = bandInfo[band];
    $("#zoneSummary").innerHTML = info.summary;
    const order = zones
      .map((z, i) => ({ z, i }))
      .sort((a, b) => {
        const ar = a.z.bands.includes(band) ? 0 : 1;
        const br = b.z.bands.includes(band) ? 0 : 1;
        return ar - br || a.i - b.i;
      });
    grid.innerHTML = order
      .map(({ z }) => {
        const rec = z.bands.includes(band);
        return `
        <article class="zone-card ${rec ? "is-rec" : "dimmed"}">
          <div class="zone-art" style="background:linear-gradient(160deg,${z.color},#FFFDF8)">
            <span class="za-ring"></span>
            <span class="za-emoji">${z.icon}</span>
          </div>
          <span class="zone-band">${z.band}</span>
          <h3>${z.name}</h3>
          <p>${z.desc}</p>
          <div class="zone-foot">
            <span class="zone-tag">🏷️ ${z.tag}</span>
            <span class="zone-supervise">${z.supervise}</span>
          </div>
        </article>`;
      })
      .join("");
  }

  $$(".age-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".age-tab").forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      currentBand = tab.dataset.band;
      renderZones(currentBand);
    });
  });
  renderZones(currentBand);

  /* ---------- Menu + allergen filter ---------- */
  const menu = [
    {
      name: "小熊蛋包饭", price: 42, icon: "🍳", badge: "招牌",
      desc: "番茄鸡肉炒饭裹进蛋皮，小熊耳朵是两片海苔。配清炒西兰花和一小碗味噌汤。",
      allergens: ["蛋", "大豆"], diets: [],
    },
    {
      name: "蔬菜鸡肉意面", price: 38, icon: "🍝", badge: "无坚果",
      desc: "弯管面拌番茄鸡肉酱，混入玉米、胡萝卜和西葫芦。酱料分装，孩子可以自己拌。",
      allergens: ["麸质"], diets: ["nut"],
    },
    {
      name: "三文鱼饭团套餐", price: 48, icon: "🍙", badge: "高蛋白",
      desc: "两个三文鱼饭团、一份玉子烧和时令水果。米饭用海苔包好，方便小手抓握。",
      allergens: ["鱼", "蛋"], diets: ["nut", "dairy"],
    },
    {
      name: "南瓜浓汤配软欧", price: 32, icon: "🎃", badge: "素食",
      desc: "南瓜和土豆熬的浓汤，不加奶油，用椰浆提顺滑。配一块无麸质软欧包。",
      allergens: ["麸质"], diets: ["nut", "veg"],
    },
    {
      name: "照烧鸡腿饭", price: 45, icon: "🍗", badge: "人气",
      desc: "去骨鸡腿低盐照烧，配糙米饭、溏心蛋和焯青菜。酱汁单独放，咸淡家长自己定。",
      allergens: ["蛋", "大豆", "麸质"], diets: ["nut"],
    },
    {
      name: "豆腐蔬菜小方", price: 34, icon: "🥟", badge: "素食",
      desc: "嫩豆腐、香菇、胡萝卜做馅的小蒸方，一口一个。配紫菜蛋花汤和水果。",
      allergens: ["大豆", "蛋"], diets: ["nut", "dairy", "veg"],
    },
    {
      name: "香蕉燕麦松饼", price: 30, icon: "🥞", badge: "无乳制品",
      desc: "熟香蕉和燕麦打的松饼，不额外加糖，用燕麦奶代替牛奶。配一小碟蓝莓。",
      allergens: ["蛋", "麸质"], diets: ["nut", "dairy", "veg"],
    },
    {
      name: "鳕鱼土豆饼", price: 40, icon: "🐟", badge: "无麸质",
      desc: "鳕鱼和土豆压成小饼煎香，外脆里软。配豌豆泥和番茄角，适合练习自主进食。",
      allergens: ["鱼"], diets: ["nut", "dairy"],
    },
    {
      name: "五彩时蔬烩饭", price: 36, icon: "🥦", badge: "全素",
      desc: "糙米烩饭拌彩椒、玉米、青豆和西兰花，用蔬菜高汤调味。完全不含动物性食材。",
      allergens: [], diets: ["nut", "dairy", "veg"],
    },
  ];

  const dietNames = { nut: "无坚果", dairy: "无乳制品", veg: "素食" };
  const activeDiets = new Set();

  function renderMenu() {
    const grid = $("#menuGrid");
    if (!grid) return;
    const shown = menu.filter((m) => Array.from(activeDiets).every((d) => m.diets.includes(d)));
    grid.innerHTML = menu
      .map((m, i) => {
        const match = shown.includes(m);
        const tags = m.allergens.length
          ? m.allergens.map((a) => `<span class="allergen">含${a}</span>`).join("")
          : `<span class="allergen none">无常见过敏原</span>`;
        const vegTag = m.diets.includes("veg") ? `<span class="allergen veg">素食</span>` : "";
        return `
        <article class="menu-card ${match ? "" : "hidden"}" data-i="${i}">
          <div class="menu-art">
            <span class="menu-badge ${m.diets.includes("veg") ? "sage" : ""}">${m.badge}</span>
            <span class="dish">${m.icon}</span>
          </div>
          <div class="menu-body">
            <div class="menu-name-row">
              <span class="menu-name">${m.name}</span>
              <span class="menu-price">¥${m.price}<small> 含汤/水果</small></span>
            </div>
            <p class="menu-desc">${m.desc}</p>
            <div class="allergen-row">${tags}${vegTag}</div>
          </div>
        </article>`;
      })
      .join("");
    $("#menuEmpty").hidden = shown.length > 0;
    const active = Array.from(activeDiets).map((d) => dietNames[d]).join(" + ");
    $("#menuCount").innerHTML = active
      ? `符合「${active}」：<b>${shown.length}</b> / ${menu.length} 款`
      : `共 <b>${menu.length}</b> 款儿童套餐 · 点筛选看能吃的`;
  }

  $$(".diet-chip").forEach((chip) => {
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", () => {
      const d = chip.dataset.diet;
      if (activeDiets.has(d)) activeDiets.delete(d);
      else activeDiets.add(d);
      chip.classList.toggle("is-on", activeDiets.has(d));
      chip.setAttribute("aria-pressed", String(activeDiets.has(d)));
      renderMenu();
    });
  });
  renderMenu();

  /* ---------- Party packages + comparison ---------- */
  const party = [
    {
      id: "cozy", name: "小聚套餐", icon: "🎈", for: "适合 6–10 人 · 2 小时", price: 1288, unit: "/ 场",
      feats: ["二楼半开放派对角 2 小时", "10 份儿童套餐 + 5 份成人饮品", "气球与桌花基础布置", "乐园时段不限", "可自带蛋糕（免服务费）", "不含主持与主题布置"],
      off: [5],
      detail: {
        场地: "半开放派对角 2 小时", 人数: "最多 10 位小朋友", 餐食: "10 份儿童套餐 + 5 份成人饮品",
        布置: "气球 + 桌花基础款", 主持: "无（家长自行组织）", 蛋糕: "可自带，免服务费",
        乐园: "当天不限时段", 摄影: "无", 伴手礼: "无",
      },
    },
    {
      id: "story", name: "故事会套餐", icon: "🎂", for: "适合 10–15 人 · 3 小时", price: 2188, unit: "/ 场", featured: true,
      feats: ["独立派对房 3 小时", "15 份儿童套餐 + 8 份成人餐", "主题气球墙 + 生日横幅", "专属老师带绘本故事会", "定制生日蛋糕 8 寸", "含 15 份伴手礼小袋"],
      off: [],
      detail: {
        场地: "独立派对房 3 小时", 人数: "最多 15 位小朋友", 餐食: "15 份儿童套餐 + 8 份成人餐",
        布置: "主题气球墙 + 生日横幅", 主持: "专属老师 45 分钟故事会", 蛋糕: "定制 8 寸蛋糕",
        乐园: "当天不限时段", 摄影: "无（可自备相机）", 伴手礼: "15 份小袋",
      },
    },
    {
      id: "grand", name: "整层畅玩套餐", icon: "🎉", for: "适合 15–25 人 · 4 小时", price: 3688, unit: "/ 场",
      feats: ["二楼整层包场 4 小时", "25 份儿童套餐 + 15 份成人餐", "全套主题布置 + 拍照背景板", "专属主持 + 2 位活动老师", "定制双层蛋糕 10 寸", "含 25 份伴手礼 + 跟拍摄影 1 小时"],
      off: [],
      detail: {
        场地: "二楼整层包场 4 小时", 人数: "最多 25 位小朋友", 餐食: "25 份儿童套餐 + 15 份成人餐",
        布置: "全套主题布置 + 拍照背景板", 主持: "专属主持 + 2 位活动老师", 蛋糕: "定制双层 10 寸蛋糕",
        乐园: "当天不限时段", 摄影: "跟拍 1 小时，精修 20 张", 伴手礼: "25 份定制小袋",
      },
    },
  ];

  let compareId = "story";

  function renderParty() {
    const wrap = $("#partyCards");
    if (!wrap) return;
    wrap.innerHTML = party
      .map(
        (p) => `
      <article class="party-card ${p.featured ? "featured" : ""} ${compareId === p.id ? "is-active" : ""}" data-id="${p.id}" tabindex="0" role="button" aria-pressed="${compareId === p.id}">
        <div class="party-icon">${p.icon}</div>
        <div class="party-name">${p.name}</div>
        <div class="party-for">${p.for}</div>
        <div class="party-price">
          <span class="cur">¥</span><span class="num">${p.price.toLocaleString("zh-CN")}</span><span class="unit">${p.unit}</span>
        </div>
        <ul class="party-feats">
          ${p.feats.map((f, i) => `<li class="${(p.off || []).includes(i) ? "off" : ""}">${f}</li>`).join("")}
        </ul>
        <button class="party-pick" type="button">${compareId === p.id ? "正在对比这一档 ✓" : "对比这一档"}</button>
      </article>`
      )
      .join("");
  }

  function renderCompare() {
    const sw = $("#compareSwitch");
    const table = $("#compareTable");
    if (!sw || !table) return;
    sw.innerHTML = party
      .map(
        (p) =>
          `<button class="compare-tab ${compareId === p.id ? "is-active" : ""}" data-id="${p.id}" role="tab" aria-selected="${compareId === p.id}">${p.name}</button>`
      )
      .join("");
    const p = party.find((x) => x.id === compareId);
    const rows = Object.keys(p.detail)
      .map((k) => {
        const val = p.detail[k];
        const isNo = /无|不含/.test(val) && k !== "伴手礼";
        return `<div class="compare-row"><div class="ct-label">${k}</div><div class="ct-val ${isNo ? "no" : "yes"}">${val}</div></div>`;
      })
      .join("");
    table.innerHTML = rows;
  }

  function selectParty(id) {
    compareId = id;
    $$(".party-card").forEach((c) => {
      const on = c.dataset.id === id;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", String(on));
      const btn = c.querySelector(".party-pick");
      if (btn) btn.textContent = on ? "正在对比这一档 ✓" : "对比这一档";
    });
    renderCompare();
    const p = party.find((x) => x.id === id);
    toast(`正在对比「${p.name}」`);
  }

  renderParty();
  renderCompare();

  $("#partyCards").addEventListener("click", (e) => {
    const card = e.target.closest(".party-card");
    if (card) selectParty(card.dataset.id);
  });
  $("#partyCards").addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".party-card");
    if (card) {
      e.preventDefault();
      selectParty(card.dataset.id);
    }
  });
  $("#compareSwitch").addEventListener("click", (e) => {
    const tab = e.target.closest(".compare-tab");
    if (tab) selectParty(tab.dataset.id);
  });

  /* ---------- Booking form ---------- */
  const form = $("#bookForm");
  const dateInput = $("#bookDate");
  const slotSelect = $("#bookSlot");
  const sizeHint = $("#sizeHint");
  const submitBtn = $("#submitBtn");

  // date limits: tomorrow .. +30 days
  function isoDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + 30);
  dateInput.min = isoDate(tomorrow);
  dateInput.max = isoDate(maxDate);
  dateInput.value = isoDate(tomorrow);

  // time slots with availability
  const slots = [
    { t: "11:00", label: "11:00 – 12:30 · 午餐第一场", left: 4 },
    { t: "12:30", label: "12:30 – 14:00 · 午餐第二场", left: 2 },
    { t: "14:30", label: "14:30 – 16:00 · 下午茶场", left: 6 },
    { t: "16:30", label: "16:30 – 18:00 · 傍晚场", left: 5 },
    { t: "18:30", label: "18:30 – 20:00 · 晚餐第一场", left: 3 },
    { t: "20:00", label: "20:00 – 21:00 · 晚餐第二场", left: 0 },
  ];
  slotSelect.innerHTML =
    '<option value="">请选择时段</option>' +
    slots
      .map((s) => {
        const full = s.left === 0;
        const suffix = full ? " · 已约满" : ` · 余 ${s.left} 组`;
        return `<option value="${s.t}" ${full ? "disabled" : ""}>${s.label}${suffix}</option>`;
      })
      .join("");

  // party size
  let partySize = 3;
  const sizeHints = {
    2: "2 人：适合 1 位大人 + 1 个孩子，小桌靠窗",
    3: "3 人：建议 1 位大人 + 2 个孩子，或 2 位大人 + 1 个孩子",
    4: "4 人：标准家庭桌，可加一把儿童椅",
    5: "5 人：安排长桌，适合两家人拼桌",
    6: "6 人+：我们会预留可拼接长桌，到店前电话确认具体人数",
  };
  $$(".ps-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".ps-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      partySize = Number(btn.dataset.size);
      sizeHint.textContent = sizeHints[partySize];
      updateProgress();
    });
  });

  // field helpers
  function setErr(name, msg) {
    const input = form.elements[name];
    const field = input.closest(".field");
    const errEl = form.querySelector(`[data-err="${name}"]`);
    if (field) field.classList.toggle("has-error", !!msg);
    if (errEl) errEl.textContent = msg || "";
  }
  function clearErrors() {
    $$(".field", form).forEach((f) => f.classList.remove("has-error"));
    $$(".field-error", form).forEach((e) => (e.textContent = ""));
    $("#bookAgree").closest(".consent").classList.remove("has-error");
    $("#formError").classList.remove("show");
    $("#formError").textContent = "";
  }

  function updateProgress() {
    const s1 = dateInput.value && slotSelect.value;
    const s2 = form.elements.childAge.value && form.elements.name.value.trim() && /^1[3-9]\d{9}$/.test(form.elements.phone.value.trim());
    $('.fp-step[data-step="1"]').classList.toggle("is-on", !!s1);
    $('.fp-step[data-step="2"]').classList.toggle("is-on", !!s2);
  }
  form.addEventListener("input", updateProgress);
  form.addEventListener("change", updateProgress);
  updateProgress();

  function validate() {
    clearErrors();
    const date = dateInput.value;
    const slot = slotSelect.value;
    const childAge = form.elements.childAge.value;
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const agree = $("#bookAgree").checked;
    let firstBad = null;

    if (!date) { setErr("date", "请选择到店日期"); firstBad = firstBad || dateInput; }
    else if (date < dateInput.min || date > dateInput.max) {
      setErr("date", "只能预约未来 30 天内，请重新选择"); firstBad = firstBad || dateInput;
    }
    if (!slot) { setErr("slot", "请选择一个用餐时段"); firstBad = firstBad || slotSelect; }
    if (!childAge) { setErr("childAge", "请选择孩子年龄，方便安排乐园区域"); firstBad = firstBad || form.elements.childAge; }
    if (!name) { setErr("name", "请填写家长称呼"); firstBad = firstBad || form.elements.name; }
    else if (name.length > 20) { setErr("name", "称呼有点长，20 字以内就好"); firstBad = firstBad || form.elements.name; }
    if (!phone) { setErr("phone", "请填写手机号"); firstBad = firstBad || form.elements.phone; }
    else if (!/^1[3-9]\d{9}$/.test(phone)) { setErr("phone", "手机号格式不对，请填 11 位有效号码"); firstBad = firstBad || form.elements.phone; }
    if (!agree) {
      $("#bookAgree").closest(".consent").classList.add("has-error");
      const fe = $("#formError");
      fe.textContent = "请先勾选同意，我们才能给你回电确认";
      fe.classList.add("show");
      firstBad = firstBad || $("#bookAgree");
    }

    if (firstBad) {
      const fe = $("#formError");
      if (!fe.textContent) {
        fe.textContent = "还有几项需要补充，请检查标红的地方";
        fe.classList.add("show");
      }
      firstBad.focus({ preventScroll: true });
      firstBad.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      return null;
    }

    const slotObj = slots.find((s) => s.t === slot);
    return { date, slot, slotLabel: slotObj ? slotObj.label.split(" · ")[0] : slot, childAge, name, phone, partySize };
  }

  function prettyDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const wk = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][dt.getDay()];
    return `${m} 月 ${d} 日 ${wk}`;
  }
  const ageLabels = { "0-2": "0–2 岁", "2-4": "2–4 岁", "4-6": "4–6 岁", "6+": "6 岁以上" };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = validate();
    if (!data) return;

    submitBtn.disabled = true;
    submitBtn.innerHTML = "正在为你锁定名额…";

    setTimeout(() => {
      const ticket = $("#successTicket");
      ticket.innerHTML = `
        <div><dt>到店时间</dt><dd>${prettyDate(data.date)}</dd></div>
        <div><dt>用餐时段</dt><dd>${data.slotLabel}</dd></div>
        <div><dt>人数</dt><dd>${data.partySize >= 6 ? "6 人以上" : data.partySize + " 人"}</dd></div>
        <div><dt>孩子年龄</dt><dd>${ageLabels[data.childAge]}</dd></div>`;
      $("#successName").textContent = data.name;
      $("#successMsg").textContent = `${prettyDate(data.date)} ${data.slotLabel} 的餐位已为你预留在系统里。店员会在 15 分钟内致电 ${data.phone.slice(0, 3)}****${data.phone.slice(-4)} 确认，确认后才算锁定名额。`;
      $("#formSuccess").hidden = false;
      submitBtn.style.display = "none";
      $("#formSuccess").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      toast("预约信息已提交，等待店员确认");
    }, reduce ? 0 : 850);
  });

  $("#resetForm").addEventListener("click", () => {
    form.reset();
    clearErrors();
    $("#formSuccess").hidden = true;
    submitBtn.style.display = "";
    submitBtn.disabled = false;
    submitBtn.innerHTML = '确认预约 <span>→</span>';
    dateInput.value = isoDate(tomorrow);
    partySize = 3;
    $$(".ps-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.size === "3"));
    sizeHint.textContent = sizeHints[3];
    updateProgress();
    toast("可以再约一次了");
  });

  /* ---------- FAQ accordion ---------- */
  const faqs = [
    {
      q: "乐园要另外买票吗？",
      a: "不用。在餐厅点一份正餐，就<b>包含 90 分钟乐园时段</b>，工作日不限时。如果只想玩不想吃，也可以单独买乐园票，68 元 / 孩子，含一位大人陪同。",
    },
    {
      q: "孩子还不会走，适合来吗？",
      a: "适合。0–2 岁的爬爬垫和感官墙在入口附近，地面全部软包，旁边有矮凳让家长坐着看。我们也备了哺乳巾、温奶器和尿布台，需要的话跟前台说一声就行。",
    },
    {
      q: "大人吃的和小孩一样吗？",
      a: "不一样。儿童套餐是少盐少糖、酱料分装的版本；成人菜单有正常的家常菜、意面和咖啡。家长休息区可以单点咖啡，续杯免费。",
    },
    {
      q: "乐园多久消毒一次？",
      a: "每天三次：开门前、午市后、闭店后。球池每周整体清洗消毒一次，毛绒玩具每天晾晒。消毒记录贴在二楼入口，随时可以看。",
    },
    {
      q: "可以办生日会吗？需要提前多久？",
      a: "可以，我们有三个派对套餐，从 10 人到整层包场都有。建议<b>至少提前 7 天</b>预约，周末和节假日热门时段会更早约满，可以先打电话问一下档期。",
    },
    {
      q: "停车和交通方便吗？",
      a: "商场地下车库，消费满 100 元可免费停 2 小时，前台扫码登记。地铁 5 号线大运河站 B 口出来步行约 6 分钟，推婴儿车走无障碍坡道也很顺。",
    },
  ];

  const faqList = $("#faqList");
  faqList.innerHTML = faqs
    .map(
      (f, i) => `
    <div class="faq-item ${i === 0 ? "open" : ""}">
      <button class="faq-q" type="button" aria-expanded="${i === 0}">
        <span>${f.q}</span><span class="faq-icon" aria-hidden="true"></span>
      </button>
      <div class="faq-a"><div class="faq-a-inner">${f.a}</div></div>
    </div>`
    )
    .join("");

  function syncFaqHeights() {
    $$(".faq-item").forEach((item) => {
      const a = item.querySelector(".faq-a");
      a.style.maxHeight = item.classList.contains("open") ? a.scrollHeight + "px" : "0px";
    });
  }
  faqList.addEventListener("click", (e) => {
    const q = e.target.closest(".faq-q");
    if (!q) return;
    const item = q.closest(".faq-item");
    const willOpen = !item.classList.contains("open");
    $$(".faq-item").forEach((it) => {
      it.classList.remove("open");
      it.querySelector(".faq-q").setAttribute("aria-expanded", "false");
    });
    if (willOpen) {
      item.classList.add("open");
      q.setAttribute("aria-expanded", "true");
    }
    syncFaqHeights();
  });
  syncFaqHeights();
  window.addEventListener("resize", syncFaqHeights);

  /* ---------- Reveal + scrollspy ---------- */
  const revealTargets = $$(
    ".section-head, .age-tabs, .zone-grid, .play-rules, .menu-grid, .party-cards, .party-compare, .book-wrap, .faq-list, .closing-inner"
  );
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach((el) => {
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  const sections = ["play", "menu", "party", "book", "faq"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        $$(".links a").forEach((a) =>
          a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );
  sections.forEach((s) => spy.observe(s));
})();
