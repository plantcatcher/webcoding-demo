/* ============ 鎏金宴会中心 · 交互逻辑 ============ */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n) => n.toLocaleString("zh-CN");

  /* ---------- toast ---------- */
  const toastEl = $("#toast");
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  /* ---------- nav ---------- */
  const topnav = $("#topnav");
  const burger = $("#navBurger");
  const mnav = $("#mnav");
  window.addEventListener("scroll", () => {
    topnav.classList.toggle("scrolled", window.scrollY > 8);
    $("#toTop").classList.toggle("show", window.scrollY > 620);
  }, { passive: true });
  burger.addEventListener("click", () => mnav.classList.toggle("open"));
  $$("#mnav a").forEach((a) => a.addEventListener("click", () => mnav.classList.remove("open")));
  $("#toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

  /* scrollspy */
  const spyLinks = $$(".nav-links a");
  const spyTargets = spyLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const spyObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      spyLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-38% 0px -55% 0px" });
  spyTargets.forEach((t) => spyObs.observe(t));

  /* ---------- reveal ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); revealObs.unobserve(en.target); }
    });
  }, { threshold: .12 });
  $$(".reveal").forEach((el) => {
    if (reduced) el.classList.add("in"); else revealObs.observe(el);
  });

  /* ---------- hero counters ---------- */
  function animateCount(el) {
    const to = parseFloat(el.dataset.to);
    const suffix = el.dataset.suffix || "";
    const decimals = (String(to).split(".")[1] || "").length;
    if (reduced) { el.textContent = fmt(to) + suffix; return; }
    const dur = 1500;
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * eased).toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { animateCount(en.target); countObs.unobserve(en.target); }
    });
  }, { threshold: .5 });
  $$(".count").forEach((el) => countObs.observe(el));

  /* ================================================================
     四大宴会厅
  ================================================================ */
  const sceneDefs = {
    chandelier(x, y, s, cls = "") {
      return `<g transform="translate(${x},${y}) scale(${s})" class="${cls}">
        <path d="M0 0 V26" stroke="#d4b98a" stroke-width="2.4"/>
        <path d="M-52 84 Q0 118 52 84" fill="none" stroke="#c9a96e" stroke-width="2.4"/>
        <circle cx="0" cy="30" r="6" fill="#d4b98a"/>
        <g class="flame f1"><circle cx="-52" cy="76" r="5" fill="#ffdf9e"/></g>
        <g class="flame f2"><circle cx="0" cy="104" r="5" fill="#ffdf9e"/></g>
        <g class="flame f3"><circle cx="52" cy="76" r="5" fill="#ffdf9e"/></g>
        <circle class="spark s1" cx="-26" cy="98" r="2.4" fill="#ffe9c0"/>
        <circle class="spark s2" cx="26" cy="98" r="2.4" fill="#ffe9c0"/>
      </g>`;
    },
    table(x, y, s, cloth = "#7a1f2e") {
      return `<g transform="translate(${x},${y}) scale(${s})">
        <ellipse cx="0" cy="46" rx="64" ry="12" fill="#000" opacity=".35"/>
        <path d="M-52 0 Q-52 42 0 42 Q52 42 52 0 Z" fill="${cloth}"/>
        <ellipse cx="0" cy="0" rx="52" ry="13" fill="#f3ead2"/>
        <ellipse cx="0" cy="0" rx="52" ry="13" fill="none" stroke="#c9a96e" stroke-width="1.4"/>
        <ellipse cx="0" cy="-2" rx="18" ry="5" fill="#ffdf9e" opacity=".5"/>
        <rect x="-1.6" y="-18" width="3.2" height="16" fill="#d4b98a"/>
        <g class="flame f4"><circle cx="0" cy="-22" r="3.6" fill="#ffdf9e"/></g>
        <circle cx="-17" cy="-2" r="3" fill="#a4455e"/><circle cx="17" cy="-2" r="3" fill="#e8b6c4"/>
      </g>`;
    }
  };

  const hallScenes = {
    crystal: `<svg viewBox="0 0 640 400">
      <defs>
        <linearGradient id="cw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1a2a45"/><stop offset="1" stop-color="#0e1828"/>
        </linearGradient>
        <linearGradient id="cf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3b2c17"/><stop offset="1" stop-color="#1c1207"/>
        </linearGradient>
      </defs>
      <rect width="640" height="270" fill="url(#cw)"/>
      <rect y="270" width="640" height="130" fill="url(#cf)"/>
      <g opacity=".12" stroke="#d4b98a"><path d="M60 400 240 270M320 400 320 270M580 400 400 270"/></g>
      ${[70, 250, 430].map((x) => `
        <g transform="translate(${x},70)">
          <path d="M0 150 V46 Q40 -6 80 46 V150 Z" fill="#f4cf7e" opacity=".22"/>
          <path d="M0 150 V46 Q40 -6 80 46 V150 Z" fill="none" stroke="#d4b98a" stroke-width="2.4"/>
          <path d="M40 12 V150 M6 80 h68 M6 116 h68" stroke="#d4b98a" stroke-width="1.2" opacity=".5"/>
        </g>`).join("")}
      <g transform="translate(545,70)">
        <path d="M0 150 V46 Q32 -6 64 46 V150 Z" fill="#f4cf7e" opacity=".14"/>
        <path d="M0 150 V46 Q32 -6 64 46 V150 Z" fill="none" stroke="#d4b98a" stroke-width="2"/>
      </g>
      ${sceneDefs.chandelier(320, 14, 1)}
      ${sceneDefs.chandelier(120, 30, .62)}
      ${sceneDefs.chandelier(520, 30, .62)}
      ${sceneDefs.table(140, 310, 1)}
      ${sceneDefs.table(320, 340, 1.25)}
      ${sceneDefs.table(500, 310, 1)}
      <path d="M0 6 H640" stroke="#c9a96e" opacity=".5"/>
    </svg>`,
    lawn: `<svg viewBox="0 0 640 400">
      <defs>
        <linearGradient id="ls" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f9e3b8"/><stop offset=".55" stop-color="#f2b8a0"/><stop offset="1" stop-color="#c97e8e"/>
        </linearGradient>
        <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5f8a52"/><stop offset="1" stop-color="#2e4d2a"/>
        </linearGradient>
      </defs>
      <rect width="640" height="290" fill="url(#ls)"/>
      <circle cx="500" cy="86" r="34" fill="#ffdf9e" opacity=".85"/>
      <circle cx="500" cy="86" r="52" fill="#ffdf9e" opacity=".2"/>
      <g fill="#fff" opacity=".55">
        <ellipse cx="130" cy="66" rx="42" ry="13"/><ellipse cx="160" cy="56" rx="30" ry="11"/>
        <ellipse cx="370" cy="46" rx="34" ry="10"/>
      </g>
      <path d="M0 258 Q120 232 260 252 T640 244 V290 H0 Z" fill="#3d5c40" opacity=".8"/>
      <rect y="270" width="640" height="130" fill="url(#lg)"/>
      <!-- 花拱 -->
      <g transform="translate(320,120)">
        <path d="M-90 150 V40 Q0 -34 90 40 V150" fill="none" stroke="#8a6a4a" stroke-width="7"/>
        <path d="M-90 150 V40 Q0 -34 90 40 V150" fill="none" stroke="#c9a96e" stroke-width="2" opacity=".6"/>
        <g class="arch-florals">
          ${[-90, -60, -28, 0, 28, 60, 90].map((dx, i) => {
            const t = Math.abs(dx) / 90;
            const y = 40 - (1 - t * t) * 72 + t * 6;
            const colors = ["#e8b6c4", "#a4455e", "#f3ead2", "#d4b98a"];
            return `<circle cx="${dx}" cy="${y}" r="${9 - t * 3}" fill="${colors[i % 4]}"/>`;
          }).join("")}
          <circle cx="-80" cy="110" r="7" fill="#a4455e"/><circle cx="80" cy="110" r="7" fill="#e8b6c4"/>
        </g>
      </g>
      <!-- 两侧椅阵 -->
      <g fill="#f3ead2" opacity=".92">
        ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${196 - c * 34 - r * 8}" y="${290 + r * 26}" width="16" height="12" rx="2"/>`).join("")).join("")}
        ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${398 + c * 34 + r * 8}" y="${290 + r * 26}" width="16" height="12" rx="2"/>`).join("")).join("")}
      </g>
      <!-- 花路 -->
      <path d="M292 400 308 268 h24 l16 132z" fill="#f6efe0" opacity=".85"/>
      <g fill="#e8b6c4"><circle cx="298" cy="300" r="4"/><circle cx="342" cy="316" r="4"/><circle cx="300" cy="344" r="4"/><circle cx="340" cy="368" r="4"/><circle cx="296" cy="384" r="4"/></g>
      <!-- 串灯 -->
      <path d="M40 130 Q320 196 600 120" fill="none" stroke="#6b5334" stroke-width="1.6" opacity=".8"/>
      ${[70, 140, 210, 285, 360, 435, 510, 570].map((x, i) => {
        const t = x / 640;
        const y = 130 + Math.sin(t * Math.PI) * 34 - (1 - t) * 10 - t * 0;
        return `<g class="flame f${(i % 5) + 1}"><circle cx="${x}" cy="${130 + Math.sin((x - 40) / 560 * Math.PI) * 42 - 8}" r="3.4" fill="#ffdf9e" opacity=".95"/></g>`;
      }).join("")}
    </svg>`,
    chapel: `<svg viewBox="0 0 640 400">
      <defs>
        <linearGradient id="chw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f2e9d6"/><stop offset="1" stop-color="#ddd0b4"/>
        </linearGradient>
        <linearGradient id="chf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#9a7b52"/><stop offset="1" stop-color="#5c4226"/>
        </linearGradient>
      </defs>
      <rect width="640" height="290" fill="url(#chw)"/>
      <path d="M60 290 320 60 580 290" fill="none" stroke="#b89a68" stroke-width="3" opacity=".5"/>
      <path d="M110 290 320 100 530 290" fill="none" stroke="#b89a68" stroke-width="2" opacity=".35"/>
      <rect y="290" width="640" height="110" fill="url(#chf)"/>
      <!-- 花窗 -->
      ${[90, 460].map((x) => `
        <g transform="translate(${x},80)">
          <path d="M0 170 V56 Q45 -10 90 56 V170 Z" fill="#f4cf7e" opacity=".32"/>
          <path d="M0 170 V56 Q45 -10 90 56 V170 Z" fill="none" stroke="#a8874e" stroke-width="3"/>
          <path d="M45 8 V170 M5 92 h80 M5 130 h80" stroke="#a8874e" stroke-width="1.6" opacity=".7"/>
          <circle cx="45" cy="52" r="17" fill="#a4455e" opacity=".35"/>
          <circle cx="45" cy="52" r="17" fill="none" stroke="#a8874e" stroke-width="1.6"/>
        </g>`).join("")}
      <!-- 祭坛花拱 -->
      <g transform="translate(320,150)">
        <circle cx="0" cy="-58" r="30" fill="none" stroke="#c9a96e" stroke-width="2"/>
        <g stroke="#c9a96e" stroke-width="1.1" opacity=".8">
          <path d="M0 -58 L0 -100M0 -58 L36 -88M0 -58 L-36 -88M0 -58 L44 -58M0 -58 L-44 -58"/>
        </g>
        <path d="M-64 140 V20 Q0 -38 64 20 V140" fill="none" stroke="#a8874e" stroke-width="3.4"/>
        <g class="arch-florals">
          <circle cx="-64" cy="20" r="8" fill="#f3ead2"/><circle cx="-52" cy="4" r="6" fill="#e8b6c4"/>
          <circle cx="64" cy="20" r="8" fill="#e8b6c4"/><circle cx="52" cy="4" r="6" fill="#f3ead2"/>
          <circle cx="0" cy="-30" r="8" fill="#f3ead2"/><circle cx="-16" cy="-26" r="5.6" fill="#a4455e"/><circle cx="16" cy="-26" r="5.6" fill="#d4b98a"/>
        </g>
        <rect x="-30" y="96" width="60" height="44" rx="4" fill="#f3ead2" stroke="#c9a96e"/>
        <g class="flame f2"><circle cx="0" cy="84" r="4.4" fill="#ffdf9e"/></g>
        <rect x="-2" y="88" width="4" height="12" fill="#d4b98a"/>
      </g>
      <!-- 长椅 -->
      <g fill="#7a5c38">
        ${[0, 1, 2].map((r) => `
          <rect x="${120 - r * 14}" y="${300 + r * 26}" width="130" height="10" rx="3"/>
          <rect x="${390 + r * 14}" y="${300 + r * 26}" width="130" height="10" rx="3"/>`).join("")}
      </g>
      <!-- 红毯 -->
      <path d="M298 400 310 292 h20 l12 108z" fill="#8a2436"/>
      <path d="M298 400 310 292 h20 l12 108z" fill="none" stroke="#d4b98a" stroke-width="1" opacity=".6"/>
      ${sceneDefs.chandelier(320, 8, .68)}
    </svg>`,
    chinese: `<svg viewBox="0 0 640 400">
      <defs>
        <linearGradient id="zw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5c1420"/><stop offset="1" stop-color="#33090f"/>
        </linearGradient>
        <linearGradient id="zf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3d2c14"/><stop offset="1" stop-color="#1c1207"/>
        </linearGradient>
      </defs>
      <rect width="640" height="275" fill="url(#zw)"/>
      <rect y="275" width="640" height="125" fill="url(#zf)"/>
      <!-- 金色屏风 -->
      <g transform="translate(320,60)">
        <rect x="-110" y="0" width="220" height="190" rx="6" fill="#6b1a26" stroke="#c9a96e" stroke-width="2.4"/>
        <g stroke="#c9a96e" stroke-width="1" opacity=".5">
          ${[-88, -66, -44, -22, 0, 22, 44, 66, 88].map((dx) => `<path d="M${dx} 8 V182"/>`).join("")}
          ${[30, 60, 90, 120, 150].map((dy) => `<path d="M-104 ${dy} H104"/>`).join("")}
        </g>
        <circle cx="0" cy="95" r="44" fill="#8a2436" stroke="#d4b98a" stroke-width="2.6"/>
        <text x="0" y="112" text-anchor="middle" font-size="52" fill="#e8cf9a" font-family="'Noto Serif SC', serif" font-weight="900">囍</text>
      </g>
      <!-- 红灯笼 -->
      ${[70, 200, 440, 570].map((x, i) => `
        <g transform="translate(${x},0)">
          <path d="M0 0 V34" stroke="#d4b98a" stroke-width="1.8"/>
          <ellipse cx="0" cy="62" rx="22" ry="26" fill="#c2273a"/>
          <ellipse cx="0" cy="62" rx="22" ry="26" fill="none" stroke="#e8cf9a" stroke-width="1.4" opacity=".8"/>
          <path d="M-22 62 H22 M-14 42 Q0 36 14 42 M-14 82 Q0 88 14 82" stroke="#e8cf9a" stroke-width="1" fill="none" opacity=".7"/>
          <rect x="-7" y="34" width="14" height="6" rx="2" fill="#e8cf9a"/>
          <rect x="-7" y="86" width="14" height="5" rx="2" fill="#e8cf9a"/>
          <g class="flame f${(i % 4) + 1}"><path d="M0 91 v14" stroke="#e8cf9a" stroke-width="2"/></g>
          <ellipse cx="0" cy="62" rx="34" ry="38" fill="#ffdf9e" opacity=".08"/>
        </g>`).join("")}
      <!-- 餐桌 -->
      ${sceneDefs.table(130, 315, 1, "#8a2436")}
      ${sceneDefs.table(320, 345, 1.2, "#8a2436")}
      ${sceneDefs.table(510, 315, 1, "#8a2436")}
      <path d="M0 6 H640" stroke="#c9a96e" opacity=".5"/>
    </svg>`
  };

  const HALLS = {
    crystal: {
      name: "水晶厅", tagline: "Crystal Ballroom · 一千零一夜的水晶雨",
      price: 3299, cap: "18-42 桌", capMin: 18, capMax: 42, dim: "8.8m / 860㎡",
      desc: "镇店主厅。2,600 颗施华洛世奇元素水晶组成三层环形吊灯，8.8 米无柱挑高，270° 环幕可投映新人爱情影像。舞台自带升降台与干冰系统，适合追求「教科书级别」隆重感的大型婚宴。",
      specs: ["无柱式方正厅型，任意席位无遮挡", "270° 环幕投影 + 升降主舞台", "配套独立新娘房与贵宾休息室", "剧院级声光电，含专职灯光师"]
    },
    lawn: {
      name: "草坪花园", tagline: "Garden Lawn · 黄浦江畔的落日证婚",
      price: 3599, cap: "8-20 桌", capMin: 8, capMax: 20, dim: "露天 / 1,200㎡",
      desc: "1,200 ㎡ 临江真草坪，法式白玫瑰花拱正对落日方位，傍晚 17:30 前后的仪式光线被摄影师称为「黄金半小时」。仪式在草坪、宴席移步水晶厅或花园阳光房，雨天自动启用室内备份厅，零切换费用。",
      specs: ["临江真草坪，正对西向落日", "法式花拱 + 白绿系花艺基础布置", "雨备方案免费，48 小时前决定", "适合 afterparty 冷焰火与乐队"]
    },
    chapel: {
      name: "礼堂仪式厅", tagline: "The Chapel · 欧式穹顶下的誓言",
      price: 3899, cap: "8-16 桌", capMin: 8, capMax: 16, dim: "11m / 420㎡",
      desc: "11 米哥特式尖拱穹顶，整面手工拼花玻璃在午后投下琥珀色光斑，深色实木长椅与红毯步道还原欧式礼堂的庄严。许多新人选择在此完成证婚仪式后，转场至水晶厅宴请宾客。",
      specs: ["哥特式尖拱穹顶 + 手工花窗", "实木长椅观礼区，仪式感拉满", "管风琴现场演奏（含乐师）", "可与水晶厅组合「仪式+宴席」"]
    },
    chinese: {
      name: "锦绣中式厅", tagline: "Heritage Hall · 十里红妆，凤冠霞帔",
      price: 4599, cap: "12-26 桌", capMin: 12, capMax: 26, dim: "7.6m / 620㎡",
      desc: "为中式婚礼而生的正统厅堂：整面金漆木雕屏风、八盏宫灯、朱红丝绒帷幔，合卺、结发、拜堂全套仪轨都有对应的空间走位设计。配备熟悉传统礼俗的喜娘团队，长辈满意度常年全馆第一。",
      specs: ["金漆木雕屏风 + 朱红帷幔陈设", "全套中式仪轨走位与喜娘团队", "龙凤呈祥餐具与定制桌卡", "敬茶区、更衣区独立配置"]
    }
  };

  const hallVisual = $("#hallVisual");
  const hallDetail = $("#hallDetail");
  let currentHall = "crystal";

  function renderHall(key) {
    const h = HALLS[key];
    hallVisual.innerHTML = hallScenes[key];
    $("#hallName").textContent = h.name;
    $("#hallTagline").textContent = h.tagline;
    $("#hallPrice").textContent = "¥" + fmt(h.price) + "/桌起";
    $("#hallCap").textContent = h.cap;
    $("#hallDim").textContent = h.dim;
    $("#hallDesc").textContent = h.desc;
    $("#hallSpecs").innerHTML = h.specs.map((s) => `<li>${s}</li>`).join("");
  }
  renderHall(currentHall);

  $$("#hallTabs .hall-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.hall === currentHall) return;
      $$("#hallTabs .hall-tab").forEach((b) => b.classList.toggle("active", b === btn));
      currentHall = btn.dataset.hall;
      renderHall(currentHall);
      setQuoteHall(currentHall, false);
      hallDetail.classList.remove("switching");
      void hallDetail.offsetWidth;
      hallDetail.classList.add("switching");
    });
  });
  $("#hallQuoteBtn").addEventListener("click", () => {
    setQuoteHall(currentHall, true);
  });

  /* ================================================================
     档期日历
  ================================================================ */
  const calGrid = $("#calGrid");
  const calTitle = $("#calTitle");
  const calPrev = $("#calPrev");
  const calNext = $("#calNext");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const curMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let viewMonth = new Date(curMonth);
  const maxMonth = new Date(curMonth.getFullYear(), curMonth.getMonth() + 6, 1);
  let selectedDate = null; // Date

  function hashOf(y, m, d) { return (y * 373 + (m + 1) * 97 + d * 13) % 100; }
  function availOf(date) {
    const diff = Math.round((date - today) / 86400000);
    if (diff < 0) return "past";
    if (diff <= 14) return "full";
    const wd = date.getDay();
    const weekend = wd === 0 || wd === 6;
    const h = hashOf(date.getFullYear(), date.getMonth(), date.getDate());
    if (weekend) {
      if (h < 45) return "full";
      if (h < 75) return "tight";
      return "open";
    }
    if (h < 12) return "full";
    if (h < 30) return "tight";
    return "open";
  }
  const isWeekend = (d) => d.getDay() === 0 || d.getDay() === 6;
  const fmtDateCN = (d) => `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
  const fmtDateISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const wdCN = ["日", "一", "二", "三", "四", "五", "六"];

  function renderCalendar() {
    const y = viewMonth.getFullYear(), m = viewMonth.getMonth();
    calTitle.textContent = `${y} 年 ${m + 1} 月`;
    calPrev.disabled = viewMonth <= curMonth;
    calNext.disabled = viewMonth >= maxMonth;
    const first = new Date(y, m, 1);
    // 周一为首：getDay 0(日)→6 偏移
    const offset = (first.getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    let html = "";
    for (let i = 0; i < offset; i++) html += `<div class="cal-day empty"></div>`;
    for (let d = 1; d <= days; d++) {
      const date = new Date(y, m, d);
      const st = availOf(date);
      const cls = ["cal-day"];
      if (st !== "past") cls.push("st-" + st);
      else cls.push("past");
      if (isWeekend(date) && st !== "past") cls.push("we-col");
      if (selectedDate && date.getTime() === selectedDate.getTime()) cls.push("sel");
      const clickable = st === "open" || st === "tight";
      html += `<${clickable ? "button" : "div"} class="${cls.join(" ")}" data-date="${fmtDateISO(date)}" ${clickable ? "" : 'aria-disabled="true"'}>
        <span class="daynum">${d}</span><span class="st"></span>
      </${clickable ? "button" : "div"}>`;
    }
    calGrid.innerHTML = html;
    $$(".cal-day[data-date]", calGrid).forEach((el) => {
      if (el.tagName !== "BUTTON") return;
      el.addEventListener("click", () => selectDate(new Date(el.dataset.date + "T00:00:00")));
    });
  }

  function selectDate(date) {
    selectedDate = date;
    renderCalendar();
    const st = availOf(date);
    const wd = wdCN[date.getDay()];
    $("#calSelText").textContent = `${fmtDateCN(date)} · 周${wd}`;
    $("#calSelHint").textContent = st === "tight"
      ? "该日期仅剩 1-2 个厅可选，建议 48 小时内锁定意向。"
      : isWeekend(date)
        ? "周末黄金档，餐标上浮 5%，已自动计入估价。"
        : "工作日档期宽裕，餐标不上浮，部分日期可谈赠送布置升级。";
    // 同步表单日期
    $("#fDate").value = fmtDateISO(date);
    recalcQuote();
    toast(`已选择 ${date.getMonth() + 1} 月 ${date.getDate()} 日，估价器已同步`);
  }
  calPrev.addEventListener("click", () => {
    viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1);
    renderCalendar();
  });
  calNext.addEventListener("click", () => {
    viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);
    renderCalendar();
  });
  renderCalendar();

  /* ================================================================
     估价器
  ================================================================ */
  const TIERS = [
    { name: "鎏金宴", price: 3299 },
    { name: "御品宴", price: 4599 },
    { name: "至尊宴", price: 6599 }
  ];
  const EXTRAS = {
    decor: { name: "主题婚庆布置", price: 18800, per: "fixed" },
    lightshow: { name: "沉浸式灯光秀", price: 12000, per: "fixed" },
    drinks: { name: "酒水畅饮", price: 388, per: "table" },
    suite: { name: "江景婚房一晚", price: 2999, per: "fixed" }
  };
  const SERVICE_RATE = 0.06;

  const qTables = $("#qTables");
  let qTier = 0;
  let qHall = "crystal";

  function setQuoteHall(key, notify) {
    qHall = key;
    $$("#qHallPick .hp-btn").forEach((b) => b.classList.toggle("active", b.dataset.hall === key));
    recalcQuote();
    if (notify) toast(`已按「${HALLS[key].name}」重新估价`);
  }
  $$("#qHallPick .hp-btn").forEach((b) => b.addEventListener("click", () => setQuoteHall(b.dataset.hall, false)));

  function syncSliderFill(el) {
    const pct = ((el.value - el.min) / (el.max - el.min)) * 100;
    el.style.setProperty("--fill", pct + "%");
  }

  /* 数字动画 */
  const animated = new Map();
  function animateNumber(el, to, prefix = "¥") {
    const from = animated.get(el) ?? to;
    animated.set(el, to);
    if (reduced || from === to) { el.textContent = prefix + fmt(Math.round(to)); return; }
    const dur = 650;
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt(Math.round(from + (to - from) * eased));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  function recalcQuote() {
    const tables = +qTables.value;
    const guests = tables * 10;
    $("#qTablesLabel").textContent = `${tables} 桌 · 约 ${guests} 位宾客`;
    syncSliderFill(qTables);

    // 日期展示
    const qDateText = $("#qDateText");
    if (selectedDate) {
      qDateText.classList.add("has");
      qDateText.innerHTML = `${fmtDateCN(selectedDate)} · 周${wdCN[selectedDate.getDay()]}${isWeekend(selectedDate) ? "<em>周末餐标上浮 5%</em>" : ""}`;
    }

    const tier = TIERS[qTier];
    let base = tier.price * tables;
    const lines = [];
    lines.push({ name: `${tier.name} × ${tables} 桌`, sub: `¥${fmt(tier.price)}/桌 · 每桌 10 位`, val: base });

    // 周末上浮
    let uplift = 0;
    if (selectedDate && isWeekend(selectedDate)) {
      uplift = Math.round(base * 0.05);
      lines.push({ name: "周末黄金档上浮 5%", sub: "仅宴席餐费部分", val: uplift });
    }

    // 增值服务
    let extrasTotal = 0;
    let suiteFree = false;
    $$("#extras input").forEach((cb) => {
      if (!cb.checked) return;
      const ex = EXTRAS[cb.dataset.key];
      if (cb.dataset.key === "suite" && tables >= 30) { suiteFree = true; return; }
      const cost = ex.per === "table" ? ex.price * tables : ex.price;
      extrasTotal += cost;
      lines.push({
        name: ex.name,
        sub: ex.per === "table" ? `¥${ex.price}/桌 × ${tables} 桌` : "一次性费用",
        val: cost
      });
    });
    if (suiteFree) {
      lines.push({ name: "江景婚房一晚", sub: "满 30 桌赠送", val: 0, discount: true, label: "赠送" });
    }

    const subtotal = base + uplift + extrasTotal;
    const service = Math.round(subtotal * SERVICE_RATE);
    lines.push({ name: "服务费 6%", sub: "宴会管家、传菜、撤台团队", val: service });

    const total = subtotal + service;
    const perTable = Math.round(total / tables);
    const perGuest = Math.round(total / guests);

    $("#qLines").innerHTML = lines.map((l) =>
      `<li${l.discount ? ' class="discount"' : ""}>
        <span class="ql-name">${l.name}<small>${l.sub}</small></span>
        <span class="ql-val">${l.label || "¥" + fmt(l.val)}</span>
      </li>`).join("");
    animateNumber($("#qTotal"), total);
    $("#qPerTable").textContent = `每桌 ¥${fmt(perTable)} · 每位 ¥${fmt(perGuest)}`;

    // 容量提示
    const h = HALLS[qHall];
    const result = $("#quoteResult");
    let warn = $(".qr-capnote", result);
    if (!warn) {
      warn = document.createElement("p");
      warn.className = "qr-note qr-capnote";
      result.insertBefore(warn, $(".qr-cta", result));
    }
    if (tables > h.capMax) {
      warn.textContent = `提示：${h.name} 最大容纳 ${h.capMax} 桌，当前桌数建议选择水晶厅（42 桌）或联系我们合并厅型。`;
      warn.style.color = "#e8b6c4";
    } else if (tables < h.capMin) {
      warn.textContent = `提示：${h.name} 建议 ${h.capMin} 桌起订，桌数较少时可申请低消政策或改选更小的厅。`;
      warn.style.color = "";
    } else {
      warn.textContent = `当前桌数在「${h.name}」舒适容量（${h.cap}）之内。`;
      warn.style.color = "";
    }
  }

  qTables.addEventListener("input", recalcQuote);
  $$("#tierCards .tier-card").forEach((c) => {
    c.addEventListener("click", () => {
      qTier = +c.dataset.tier;
      $$("#tierCards .tier-card").forEach((x) => x.classList.toggle("active", x === c));
      recalcQuote();
    });
  });
  $$("#extras input").forEach((cb) => cb.addEventListener("change", recalcQuote));
  recalcQuote();

  $("#qrBook").addEventListener("click", () => {
    $("#fHall").value = qHall;
    $("#fTables").value = qTables.value;
  });

  /* ================================================================
     菜单套餐
  ================================================================ */
  const MENUS = [
    {
      name: "鎏金宴", price: "¥3,299 / 桌", note: "经典本帮风味，八道热菜四平八稳，长辈最爱的稳妥之选。",
      cols: [
        { cat: "冷菜八小碟", items: [["本帮熏鱼", "青鱼现熏，甜咸收口"], ["四喜烤麸", ""], ["桂花糖藕", ""], ["糟香门腔", ""], ["葱油海蜇", ""], ["五香牛肉", ""]] },
        { cat: "热菜", items: [["清蒸笋壳鱼", "粤式蒸法，豉油提鲜"], ["外婆红烧肉", "黑毛猪五花，冰糖收汁"], ["白灼基围虾", ""], ["响油鳝糊", "本帮招牌，上桌浇油"], ["八宝辣酱", ""], ["蟹粉豆腐", ""], ["时令时蔬", ""]] },
        { cat: "汤羹", items: [["腌笃鲜砂锅", "春笋咸肉鲜肉，慢笃四小时"]] },
        { cat: "甜品点心", items: [["酒酿圆子", ""], ["豆沙八宝饭", ""], ["鲜果拼盘", "时令鲜果"] ] }
      ]
    },
    {
      name: "御品宴", price: "¥4,599 / 桌", note: "粤沪融合路线，鲍参肚位上呈现，体面与口味的平衡点。",
      cols: [
        { cat: "冷菜八小碟", items: [["玫瑰豉油鸡", ""], ["陈醋海蜇头", ""], ["蜜汁叉烧", ""], ["椒麻鸭掌", ""], ["姜汁炝藕带", ""], ["松露菌菇卷", ""]] },
        { cat: "热菜", items: [["原只鲍鱼扣鹅掌", "十位上，南非干鲍"], ["清蒸东星斑", ""], ["蒜蓉粉丝蒸扇贝", "位上"], ["黑椒雪花牛仔骨", ""], ["金牌脆皮烧鹅", ""], ["海参烩蹄筋", ""], ["上汤时令蔬", ""]] },
        { cat: "汤羹", items: [["松茸竹荪炖老鸡", "位上炖汤，一人一盅"]] },
        { cat: "甜品点心", items: [["杨枝甘露", "位上"], ["叉烧酥拼蛋挞", ""], ["鲜果拼盘", "时令鲜果"]] }
      ]
    },
    {
      name: "至尊宴", price: "¥6,599 / 桌", note: "星厨定制菜单，龙虾帝王蟹领衔，适合对菜品有执念的新人。",
      cols: [
        { cat: "冷菜八小碟", items: [["黑松露捞鸡", ""], ["冰镇花雕醉蟹", ""], ["低温慢煮鲍鱼", ""], ["鱼子酱山药泥", ""], ["藤椒浸螺片", ""], ["火腿蜜瓜卷", ""]] },
        { cat: "热菜", items: [["芝士焗波士顿龙虾", "整只开边，桌桌有"], ["帝王蟹三吃", "蒸蟹腿/蟹肉炒蛋/蟹粥"], ["清蒸老虎斑", ""], ["鲍汁花胶扣辽参", "位上"], ["M5 和牛粒炒芦笋", ""], ["古法盐焗鸡", ""], ["蟹粉扒时蔬", ""]] },
        { cat: "汤羹", items: [["花胶瑶柱炖水鸭", "位上炖汤，花胶整片"]] },
        { cat: "甜品点心", items: [["官燕木瓜炖奶", "位上"], ["黑天鹅榴莲酥", ""], ["时令鲜果拼盘", ""]] }
      ]
    }
  ];

  const menuPanel = $("#menuPanel");
  function renderMenu(tier) {
    const m = MENUS[tier];
    menuPanel.innerHTML = `
      <div class="menu-panel-head"><b>${m.name} · ${m.price}</b><span>${m.note}</span></div>
      <div class="menu-cols">
        ${m.cols.map((c) => `
          <div class="menu-col"><h4>${c.cat}</h4><ul>
            ${c.items.map(([n, d]) => `<li>${n}${d ? `<em>${d}</em>` : ""}</li>`).join("")}
          </ul></div>`).join("")}
      </div>`;
    // 重触动画
    menuPanel.style.animation = "none";
    void menuPanel.offsetWidth;
    menuPanel.style.animation = "";
  }
  renderMenu(0);
  $$("#menuTabs .menu-tab").forEach((t) => {
    t.addEventListener("click", () => {
      $$("#menuTabs .menu-tab").forEach((x) => x.classList.toggle("active", x === t));
      renderMenu(+t.dataset.tier);
    });
  });

  /* ================================================================
     婚礼实拍 slider（纯 SVG 场景卡）
  ================================================================ */
  const STORIES = [
    {
      hall: "水晶厅 · 晚宴", title: "陈先生 & 林小姐 · 38 桌",
      text: "环幕投映两人十年的照片墙，升降舞台升起那一刻，全场 380 位宾客的手机灯海是我们见过最亮的一次。",
      meta: [["宴席", "御品宴 × 38 桌"], ["日期", "2026.10.18"]],
      scene: "crystal"
    },
    {
      hall: "礼堂仪式厅 · 午宴", title: "王先生 & 赵小姐 · 12 桌",
      text: "午后两点的阳光穿过花窗，正好落在新娘的头纱上。管风琴响起时，新娘的父亲偷偷抹了三次眼泪。",
      meta: [["宴席", "御品宴 × 12 桌"], ["日期", "2026.09.26"]],
      scene: "chapel"
    },
    {
      hall: "草坪花园 · 户外仪式", title: "周先生 & 吴小姐 · 16 桌",
      text: "17:26 分开始的仪式，证婚词念完刚好落日沉到江面。afterparty 的冷焰火和乐队一直闹到夜里十点。",
      meta: [["宴席", "鎏金宴 × 16 桌"], ["日期", "2026.08.08"]],
      scene: "lawn"
    },
    {
      hall: "锦绣中式厅 · 正宴", title: "李先生 & 郑小姐 · 22 桌",
      text: "凤冠霞帔十里红妆，拜堂时喜娘一嗓子「一拜天地」喊得满堂喝彩。双方父母全程笑得合不拢嘴。",
      meta: [["宴席", "至尊宴 × 22 桌"], ["日期", "2026.11.02"]],
      scene: "chinese"
    },
    {
      hall: "草坪花园 · 夜场派对", title: "吴先生 & 孙小姐 · 10 桌",
      text: "小型精致场，晚宴后串灯亮起，新人第一支舞在草坪上完成。管家团队用冷烟花拼出了两人的姓氏首字母。",
      meta: [["宴席", "鎏金宴 × 10 桌"], ["日期", "2026.07.19"]],
      scene: "lawn"
    }
  ];

  const storyTrack = $("#storyTrack");
  storyTrack.innerHTML = STORIES.map((s) => `
    <div class="story-card">
      <div class="story-scene">${hallScenes[s.scene]}</div>
      <div class="story-body">
        <span class="sb-hall">${s.hall}</span>
        <h4>${s.title}</h4>
        <p>${s.text}</p>
        <div class="story-meta">${s.meta.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join("")}</div>
      </div>
    </div>`).join("");
  let storyIdx = 0;
  function storyGo(i) {
    storyIdx = (i + STORIES.length) % STORIES.length;
    storyTrack.style.transform = `translateX(-${storyIdx * 100}%)`;
  }
  $("#storyPrev").addEventListener("click", () => storyGo(storyIdx - 1));
  $("#storyNext").addEventListener("click", () => storyGo(storyIdx + 1));

  /* ================================================================
     FAQ 手风琴
  ================================================================ */
  const faqItems = $$(".faq-item");
  faqItems.forEach((item, idx) => {
    const q = $(".faq-q", item);
    const a = $(".faq-a", item);
    q.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      faqItems.forEach((it) => {
        it.classList.remove("open");
        $(".faq-a", it).style.maxHeight = "0";
      });
      if (!isOpen) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
    if (idx === 0) {
      item.classList.add("open");
      requestAnimationFrame(() => { a.style.maxHeight = a.scrollHeight + "px"; });
    }
  });

  /* ================================================================
     咨询表单
  ================================================================ */
  const form = $("#bkForm");
  const fDate = $("#fDate");
  fDate.min = fmtDateISO(new Date(today.getTime() + 86400000));

  function setErr(input, errEl, msg) {
    errEl.textContent = msg || "";
    input.classList.toggle("invalid", !!msg);
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    const name = $("#fName"), phone = $("#fPhone"), tables = $("#fTables");

    if (!name.value.trim() || name.value.trim().length < 2) {
      setErr(name, $("#eName"), "请填写您的称呼（至少 2 个字）"); ok = false;
    } else setErr(name, $("#eName"), "");

    if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) {
      setErr(phone, $("#ePhone"), "请填写正确的 11 位手机号码"); ok = false;
    } else setErr(phone, $("#ePhone"), "");

    if (!fDate.value) {
      setErr(fDate, $("#eDate"), "请选择意向婚期（或在上方日历点选）"); ok = false;
    } else if (new Date(fDate.value + "T00:00:00") <= today) {
      setErr(fDate, $("#eDate"), "婚期需早于今天之后的日期"); ok = false;
    } else setErr(fDate, $("#eDate"), "");

    if (tables.value) {
      const n = +tables.value;
      if (!Number.isInteger(n) || n < 1 || n > 80) {
        setErr(tables, $("#eTables"), "桌数请在 1-80 之间"); ok = false;
      } else setErr(tables, $("#eTables"), "");
    } else setErr(tables, $("#eTables"), "");

    if (!ok) {
      toast("有几处信息需要完善，请查看红色提示");
      return;
    }
    const btn = $(".bf-submit", form);
    btn.disabled = true;
    btn.textContent = "已提交 ✓";
    const succ = $("#bkSuccess");
    succ.hidden = false;
    succ.textContent = `预约成功！婚礼管家将在 30 分钟内致电 ${phone.value.trim()} 与您确认看场安排。意向档期将为您保留 72 小时。`;
    toast("预约已提交，静候管家来电");
  });

  /* 表单日期手动改动时同步日历选择状态 */
  fDate.addEventListener("change", () => {
    if (!fDate.value) return;
    const d = new Date(fDate.value + "T00:00:00");
    if (d.getTime() !== (selectedDate && selectedDate.getTime())) {
      selectedDate = d;
      viewMonth = new Date(d.getFullYear(), d.getMonth(), 1);
      renderCalendar();
      recalcQuote();
    }
  });
})();
