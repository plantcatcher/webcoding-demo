/* ============ 玉肌堂 JADE SKIN · 交互逻辑 ============ */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n) => Math.round(n).toLocaleString("zh-CN");
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------- toast ---------- */
  const toastEl = $("#toast");
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ---------- nav / scroll ---------- */
  const topnav = $("#topnav");
  const burger = $("#navBurger");
  const mnav = $("#mnav");
  window.addEventListener("scroll", () => {
    topnav.classList.toggle("scrolled", window.scrollY > 8);
    $("#toTop").classList.toggle("show", window.scrollY > 620);
  }, { passive: true });
  burger.addEventListener("click", () => {
    const open = mnav.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  $$("#mnav a").forEach((a) => a.addEventListener("click", () => {
    mnav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }));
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
  }, { threshold: .1 });
  $$(".reveal").forEach((el) => {
    if (reduced) el.classList.add("in"); else revealObs.observe(el);
  });

  /* ---------- counters ---------- */
  function animateCount(el) {
    const to = parseFloat(el.dataset.to);
    const suffix = el.dataset.suffix || "";
    const decimals = +(el.dataset.decimals || 0);
    if (reduced) { el.textContent = fmt(to) + suffix; return; }
    const dur = 1600;
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = (to * eased).toFixed(decimals);
      el.textContent = (decimals ? val : fmt(+val)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { animateCount(en.target); countObs.unobserve(en.target); }
    });
  }, { threshold: .4 });
  $$(".count").forEach((el) => countObs.observe(el));

  /* ================================================================
     数据
  ================================================================ */
  const CATS = { clean: "清洁管理", hydra: "补水管理", anti: "抗衰管理", body: "身体护理" };
  const SERVICES = [
    { id: "s01", cat: "clean", name: "氨基酸净颜清洁", duration: 60, price: 398, first: 198, skin: "油性 / 混合性", desc: "氨基酸洁面 + 热喷软化 + 温和吸出，不做暴力挤压。" },
    { id: "s02", cat: "clean", name: "小气泡毛孔管理", duration: 75, price: 468, first: 238, skin: "毛孔粗大 / 黑头", desc: "负压小气泡配合果酸软化，重点清理鼻翼与下巴。" },
    { id: "s03", cat: "clean", name: "黑头导出净肤", duration: 60, price: 368, first: 188, skin: "油性 / 痘痘肌", desc: "黑头导出液 + 消毒针清，护理后敷镇静面膜。" },
    { id: "s04", cat: "hydra", name: "玻尿酸导入补水", duration: 70, price: 458, first: 228, skin: "干性 / 缺水肌", desc: "超声导入小分子玻尿酸，改善换季起皮与紧绷。" },
    { id: "s05", cat: "hydra", name: "冰导舒缓修护", duration: 60, price: 428, first: 218, skin: "敏感 / 泛红肌", desc: "低温探头 + 神经酰胺修护，适合晒后与屏障受损。" },
    { id: "s06", cat: "hydra", name: "水光焕亮护理", duration: 80, price: 588, first: 288, skin: "暗沉 / 熬夜肌", desc: "VC 精华导入 + 胶原软膜，改善肤色不均与疲惫感。" },
    { id: "s07", cat: "anti", name: "射频紧致提拉", duration: 90, price: 1280, first: 598, skin: "初老 / 松弛肌", desc: "多极射频作用于真皮层，下颌线与法令纹重点提拉。" },
    { id: "s08", cat: "anti", name: "光子嫩肤护理", duration: 75, price: 980, first: 468, skin: "色斑 / 红血丝", desc: "IPL 光子改善色沉与泛红，需避开暴晒期与孕期。" },
    { id: "s09", cat: "anti", name: "眼周抗衰护理", duration: 60, price: 680, first: 328, skin: "眼周细纹 / 浮肿", desc: "眼周射频 + 淋巴引流，缓解熬夜型眼袋与干纹。" },
    { id: "s10", cat: "body", name: "肩颈舒缓按摩", duration: 60, price: 368, first: 178, skin: "久坐 / 肩颈紧张", desc: "热石 + 芳香精油，重点放松斜方肌与后颈。" },
    { id: "s11", cat: "body", name: "背部净痘护理", duration: 75, price: 498, first: 248, skin: "背部痘痘 / 出油", desc: "背部清洁 + 针清 + 果酸身体膜，改善痘印。" },
    { id: "s12", cat: "body", name: "手部嫩肤护理", duration: 45, price: 268, first: 138, skin: "手部干燥 / 粗糙", desc: "去角质 + 手膜 + 指缘护理，适合常做家务与键盘族。" }
  ];
  const TECHS = [
    { id: "t1", name: "林知夏", role: "店长 · 高级美容师", years: 11, spec: "敏感肌修护 / 抗衰", rating: 4.98, initial: "林" },
    { id: "t2", name: "苏晚", role: "高级美容师", years: 8, spec: "毛孔清洁 / 痘肌管理", rating: 4.95, initial: "苏" },
    { id: "t3", name: "陈予安", role: "资深美容师", years: 6, spec: "补水焕亮 / 身体护理", rating: 4.92, initial: "陈" },
    { id: "t4", name: "周岚", role: "资深美容师", years: 5, spec: "肩颈舒缓 / 手部护理", rating: 4.9, initial: "周" }
  ];

  /* ---------- service art (pure SVG) ---------- */
  function serviceArt(cat, seed = 0) {
    const palettes = {
      clean: ["#e8f1e9", "#cfe2d4", "#8fb29a"],
      hydra: ["#e6eff0", "#c9dfe1", "#7ea7a9"],
      anti: ["#f3ecdf", "#e6d8be", "#b9975b"],
      body: ["#f0e9e4", "#e3d3c8", "#b08e7d"]
    };
    const [bg, mid, deep] = palettes[cat];
    const bubbles = cat === "clean"
      ? `<g fill="#fff" opacity=".7"><circle cx="96" cy="70" r="9"/><circle cx="118" cy="48" r="5"/><circle cx="78" cy="40" r="6"/><circle cx="132" cy="76" r="4"/><circle cx="60" cy="66" r="3.5"/></g>
         <path d="M150 96c0-22 18-40 40-40s40 18 40 40-18 40-40 40-40-18-40-40z" fill="none" stroke="${deep}" stroke-width="1.6" opacity=".55"/>`
      : cat === "hydra"
      ? `<g opacity=".75"><path d="M160 34c-16 20-26 32-26 44a26 26 0 0 0 52 0c0-12-10-24-26-44z" fill="${mid}"/><path d="M160 50c-8 11-13 17-13 24a13 13 0 0 0 26 0c0-7-5-13-13-24z" fill="#fff" opacity=".8"/></g>
         <path d="M196 106c18-6 28-20 30-40-18 2-30 16-30 40z" fill="${deep}" opacity=".4"/>`
      : cat === "anti"
      ? `<g stroke="${deep}" fill="none" stroke-linecap="round" opacity=".6"><path d="M62 82c16-18 34-18 50 0s34 18 50 0 34-18 50 0" stroke-width="1.6"/><path d="M62 98c16-18 34-18 50 0s34 18 50 0 34-18 50 0" stroke-width="1.2" opacity=".7"/><path d="M62 114c16-18 34-18 50 0s34 18 50 0 34-18 50 0" stroke-width="1" opacity=".45"/></g>
         <circle cx="160" cy="56" r="17" fill="none" stroke="${deep}" stroke-width="1.8"/><circle cx="160" cy="56" r="5" fill="${deep}"/>`
      : `<g opacity=".8"><ellipse cx="150" cy="112" rx="42" ry="14" fill="${deep}"/><ellipse cx="146" cy="96" rx="32" ry="12" fill="${mid}"/><ellipse cx="152" cy="82" rx="21" ry="9" fill="${deep}" opacity=".8"/><ellipse cx="148" cy="70" rx="12" ry="6" fill="${mid}"/></g>
         <path d="M210 96c14-4 22-14 24-28-14 2-22 12-24 28z" fill="${deep}" opacity=".35"/>`;
    return `<svg viewBox="0 0 320 132" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="sa${cat}${seed}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${mid}" stop-opacity=".6"/></linearGradient></defs>
      <rect width="320" height="132" fill="url(#sa${cat}${seed})"/>
      <circle cx="${252 + (seed % 3) * 6}" cy="${30 + (seed % 2) * 10}" r="46" fill="#fff" opacity=".22"/>
      <circle cx="160" cy="78" r="58" fill="none" stroke="${deep}" stroke-width="1" opacity=".18"/>
      ${bubbles}
    </svg>`;
  }

  /* ---------- render menu ---------- */
  const menuGrid = $("#menuGrid");
  let menuCat = "all";
  let menuSelected = new Set();

  function renderMenu() {
    const list = SERVICES.filter((s) => menuCat === "all" || s.cat === menuCat);
    menuGrid.innerHTML = list.map((s, i) => {
      const added = menuSelected.has(s.id);
      return `<article class="service-card${s.cat === "anti" && s.id === "s07" ? " featured" : ""}" data-id="${s.id}">
        <div class="sc-art">
          ${serviceArt(s.cat, i)}
          ${s.first ? `<span class="sc-badge">首体验 ¥${s.first}</span>` : ""}
          <span class="sc-cat">${CATS[s.cat]}</span>
        </div>
        <div class="sc-body">
          <h3>${s.name}</h3>
          <div class="sc-meta"><span>⏱ ${s.duration} 分钟</span><span>👤 一对一</span></div>
          <p class="sc-skin">适合：<b>${s.skin}</b><br>${s.desc}</p>
          <div class="sc-foot">
            <div class="sc-price">${s.first ? `<s>¥${s.price}</s>` : ""}¥${s.first || s.price}<i>/次</i></div>
            <button class="sc-add${added ? " added" : ""}" type="button" data-add="${s.id}">${added ? "已加入 ✓" : "加入预约"}</button>
          </div>
        </div>
      </article>`;
    }).join("");
    $$(".sc-add", menuGrid).forEach((btn) => {
      btn.addEventListener("click", () => addServiceFromMenu(btn.dataset.add));
    });
  }

  $$("#menuTabs .menu-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      menuCat = tab.dataset.cat;
      $$("#menuTabs .menu-tab").forEach((t) => {
        const on = t === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", String(on));
      });
      renderMenu();
    });
  });

  /* ================================================================
     会员次卡
  ================================================================ */
  const memberSelect = $("#memberService");
  memberSelect.innerHTML = SERVICES.map((s) => `<option value="${s.id}">${s.name} · ${CATS[s.cat]}</option>`).join("");
  const PLANS = [
    { id: "p5", name: "5 次卡", count: 5, rate: .9, tag: "", best: false, list: ["单次均价 9 折", "有效期 6 个月", "可转赠亲友使用"] },
    { id: "p12", name: "季卡", count: 12, rate: .82, tag: "最受欢迎", best: true, list: ["单次均价 8.2 折", "有效期 3 个月", "含 1 次皮肤检测"] },
    { id: "p24", name: "年卡", count: 24, rate: .72, tag: "长期护理之选", best: false, list: ["单次均价 7.2 折", "有效期 12 个月", "含 2 次检测 + 生日护理"] }
  ];
  function renderMember() {
    const svc = SERVICES.find((s) => s.id === memberSelect.value) || SERVICES[0];
    const base = svc.first || svc.price;
    $("#memberSingle").textContent = `单次标准价 ¥${base}`;
    $("#memberPlans").innerHTML = PLANS.map((p) => {
      const total = Math.round(base * p.count * p.rate);
      const per = Math.round(total / p.count);
      const save = base * p.count - total;
      return `<div class="plan-card${p.best ? " best" : ""}">
        ${p.tag ? `<span class="plan-flag">${p.tag}</span>` : ""}
        <div class="plan-name">${p.name}</div>
        <div class="plan-sub">${svc.name} · ${p.count} 次</div>
        <div class="plan-price">¥${fmt(total)}<small>／${p.count} 次</small></div>
        <div class="plan-unit">折合单次 <b>¥${fmt(per)}</b> · 原价 ¥${fmt(base * p.count)}</div>
        <span class="plan-save">省 <b>¥${fmt(save)}</b></span>
        <ul class="plan-list">${p.list.map((li) => `<li>${li}</li>`).join("")}</ul>
        <button class="btn btn-jade btn-sm" type="button" data-plan="${p.id}" data-svc="${svc.id}">预约并咨询此卡</button>
      </div>`;
    }).join("");
    $$("#memberPlans [data-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const svcId = btn.dataset.svc;
        if (!booking.services.includes(svcId)) booking.services.push(svcId);
        booking.step = 1;
        syncMenuSelected();
        renderBooking();
        const plan = PLANS.find((p) => p.id === btn.dataset.plan);
        toast(`已加入「${svc.name}」，到店可咨询${plan.name}优惠`);
        document.getElementById("booking").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      });
    });
  }
  memberSelect.addEventListener("change", renderMember);

  /* ================================================================
     评价轮播
  ================================================================ */
  const REVIEWS = [
    { name: "许女士", meta: "敏感肌 · 到店 3 年", initial: "许", text: "换过很多家，最后留在玉肌堂是因为他们真的会拒绝我。有一次我赶着约会想做果酸，林店长看了我的皮肤状态直接劝退，改做了冰导。这种不赚快钱的态度，比任何广告都让人放心。" },
    { name: "Mia", meta: "混合肌 · 到店 1 年半", initial: "M", text: "小气泡做了六次，鼻翼的黑头明显少了，而且没有那种做完脸发红发烫的感觉。苏晚的手很稳，每次都会告诉我这次清出来多少、下次大概什么时候再来。" },
    { name: "周小姐", meta: "干性肌 · 到店 2 年", initial: "周", text: "玻尿酸导入是换季救星。以前一到冬天脸颊就起皮卡粉，现在稳定很多。店里会发护理后的注意事项，连用什么面霜都写得很具体，不是那种群发模板。" },
    { name: "林先生", meta: "背部护理 · 到店 8 个月", initial: "林", text: "男生做皮肤管理一开始有点别扭，但这里没有那种过度热情的氛围。背部净痘做了四次，痘印淡了，穿衬衫终于不用挑深色。预约流程也很干脆。" },
    { name: "Vivian", meta: "初老肌 · 到店 4 年", initial: "V", text: "射频紧致是认真做功课的项目，不是随便拿个仪器糊弄。每次都会先测皮肤含水量，再决定能量档位。法令纹没有消失，但轮廓确实紧了一点，这个年纪我很满意。" },
    { name: "顾女士", meta: "孕期护理 · 到店 1 年", initial: "顾", text: "怀孕后很多项目不能做，店里主动给我换了无香氛的护理间和孕期友好的方案，还提醒我哪些成分要避开。那段时间情绪不好，来躺一个小时是每周最放松的时候。" }
  ];
  const reviewTrack = $("#reviewTrack");
  const reviewDots = $("#reviewDots");
  let reviewIdx = 0;
  function perView() {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 1080) return 2;
    return 3;
  }
  function renderReviews() {
    reviewTrack.innerHTML = REVIEWS.map((r) => `
      <div class="review-card">
        <div class="review-inner">
          <div class="review-stars">★★★★★</div>
          <p class="review-quote">“${r.text}”</p>
          <div class="review-person">
            <span class="review-avatar">${r.initial}</span>
            <div><b>${r.name}</b><span>${r.meta}</span></div>
          </div>
        </div>
      </div>`).join("");
    buildDots();
    goReview(reviewIdx, false);
  }
  function maxIdx() { return Math.max(0, REVIEWS.length - perView()); }
  function buildDots() {
    const total = maxIdx() + 1;
    reviewDots.innerHTML = Array.from({ length: total }, (_, i) =>
      `<button type="button" aria-label="第 ${i + 1} 页"${i === reviewIdx ? ' class="active"' : ""}></button>`).join("");
    $$("button", reviewDots).forEach((b, i) => b.addEventListener("click", () => goReview(i)));
  }
  function goReview(i, animate = true) {
    reviewIdx = Math.max(0, Math.min(i, maxIdx()));
    const pv = perView();
    reviewTrack.style.transition = animate && !reduced ? "" : "none";
    reviewTrack.style.transform = `translateX(-${reviewIdx * (100 / pv)}%)`;
    if (!animate) requestAnimationFrame(() => { reviewTrack.style.transition = ""; });
    $$("button", reviewDots).forEach((b, k) => b.classList.toggle("active", k === reviewIdx));
  }
  $("#reviewPrev").addEventListener("click", () => goReview(reviewIdx - 1));
  $("#reviewNext").addEventListener("click", () => goReview(reviewIdx + 1));
  let revResize = null;
  window.addEventListener("resize", () => {
    clearTimeout(revResize);
    revResize = setTimeout(() => {
      if (reviewIdx > maxIdx()) reviewIdx = maxIdx();
      buildDots();
      goReview(reviewIdx, false);
    }, 160);
  });

  /* ================================================================
     FAQ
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
        $(".faq-q", it).setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
        q.setAttribute("aria-expanded", "true");
      }
    });
    q.setAttribute("aria-expanded", "false");
    if (idx === 0) {
      item.classList.add("open");
      q.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => { a.style.maxHeight = a.scrollHeight + "px"; });
    }
  });

  /* ================================================================
     五步预约
  ================================================================ */
  const LS_KEY = "jadeskin_booking_v1";
  const SLOT_TIMES = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];
  const MAX_WEEKS = 7;
  const STEPS = ["选项目", "选美容师", "选时间", "填信息", "预约凭证"];
  const WEEK_CN = ["日", "一", "二", "三", "四", "五", "六"];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let weekOffset = 0;

  const booking = {
    step: 1, services: [], tech: null, date: null, time: null,
    name: "", phone: "", notes: "", sensitive: false
  };
  let savedBooking = loadSaved();

  const stepBody = $("#stepBody");
  const stepperBar = $("#stepperBar");
  const stepPrev = $("#stepPrev");
  const stepNext = $("#stepNext");
  const stepNote = $("#stepNote");
  const myBooking = $("#myBooking");

  /* ---------- helpers ---------- */
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % 100;
  }
  const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseISO = (s) => new Date(s + "T00:00:00");
  function startOfWeek(d) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const off = (x.getDay() + 6) % 7; // Monday start
    x.setDate(x.getDate() - off);
    return x;
  }
  function fmtCN(d) { return `${d.getMonth() + 1} 月 ${d.getDate()} 日`; }
  function fmtFull(d) { return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · 周${WEEK_CN[d.getDay()]}`; }
  function svcPrice(s) { return s.first || s.price; }
  function bookingServices() { return booking.services.map((id) => SERVICES.find((s) => s.id === id)).filter(Boolean); }
  function bookingTotal() { return bookingServices().reduce((sum, s) => sum + svcPrice(s), 0); }
  function bookingDuration() { return bookingServices().reduce((sum, s) => sum + s.duration, 0); }
  function techOf(id) { return TECHS.find((t) => t.id === id); }

  function slotState(dateISO, idx) {
    const d = parseISO(dateISO);
    const now = new Date();
    const isToday = d.getTime() === today.getTime();
    if (d < today) return "past";
    if (isToday && (+SLOT_TIMES[idx].slice(0, 2)) <= now.getHours() + 1) return "past";
    const h = hashStr(dateISO + "#" + idx);
    if (h < 30) return "full";
    if (h < 49) return "last";
    return "open";
  }

  function weekDays() {
    const start = startOfWeek(today);
    start.setDate(start.getDate() + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }

  /* ---------- stepper ---------- */
  function renderStepper() {
    stepperBar.innerHTML = STEPS.map((label, i) => {
      const n = i + 1;
      const cls = n === booking.step ? "current" : n < booking.step ? "done" : "";
      return `<button class="step-item ${cls}" type="button" data-step="${n}" ${n < booking.step ? "" : 'aria-disabled="true"'}>
        <span class="step-num"><span>${n}</span></span>
        <span class="step-label">${label}</span>
      </button>`;
    }).join("");
    $$(".step-item", stepperBar).forEach((b) => {
      b.addEventListener("click", () => {
        const n = +b.dataset.step;
        if (n < booking.step) { booking.step = n; renderBooking(); }
      });
    });
  }

  /* ---------- step 1: services ---------- */
  function stepServices() {
    return `<div class="step-panel">
      <div class="step-head">
        <h3>第一步 · 选择护理项目</h3>
        <p>可多选。首次到店按体验价计算，总时长会自动累加。</p>
      </div>
      <div class="pick-grid">
        ${SERVICES.map((s) => {
          const on = booking.services.includes(s.id);
          return `<button class="pick-card${on ? " selected" : ""}" type="button" data-svc="${s.id}" aria-pressed="${on}">
            <span class="pick-check"></span>
            <span class="pick-main">
              <b>${s.name}</b>
              <span>${CATS[s.cat]} · ${s.duration} 分钟 · ${s.skin}</span>
            </span>
            <span class="pick-price">¥${svcPrice(s)}<i>${s.first ? " 体验价" : " 单次"}</i></span>
          </button>`;
        }).join("")}
      </div>
    </div>`;
  }

  /* ---------- step 2: technician ---------- */
  function stepTech() {
    return `<div class="step-panel">
      <div class="step-head">
        <h3>第二步 · 选择美容师</h3>
        <p>每位美容师都有固定的擅长方向；拿不定主意就交给店长分配。</p>
      </div>
      <div class="tech-grid">
        <button class="tech-card random${booking.tech === "random" ? " selected" : ""}" type="button" data-tech="random">
          <span class="pick-check"></span>
          <span class="tech-avatar">✦</span>
          <b>随机分配</b>
          <span class="tech-role">由店长安排</span>
          <span class="tech-spec">根据你的项目匹配<br>当天有空档的美容师</span>
          <span class="tech-score">平均评分 <b>4.94</b></span>
        </button>
        ${TECHS.map((t) => `<button class="tech-card${booking.tech === t.id ? " selected" : ""}" type="button" data-tech="${t.id}">
          <span class="pick-check"></span>
          <span class="tech-avatar">${t.initial}</span>
          <b>${t.name}</b>
          <span class="tech-role">${t.role}</span>
          <span class="tech-spec">从业 ${t.years} 年<br>${t.spec}</span>
          <span class="tech-score">★ <b>${t.rating}</b></span>
        </button>`).join("")}
      </div>
    </div>`;
  }

  /* ---------- step 3: date & time ---------- */
  function stepSchedule() {
    const days = weekDays();
    const range = `${fmtCN(days[0])} – ${fmtCN(days[6])}`;
    const slots = booking.date ? SLOT_TIMES.map((time, i) => {
      const st = slotState(booking.date, i);
      const sel = booking.time === time;
      const cls = st === "past" ? "full" : st;
      const label = st === "last" ? "仅剩 1 位" : st === "full" || st === "past" ? "已满" : "可约";
      return `<button class="slot ${cls}${sel ? " selected" : ""}" type="button" data-time="${time}" ${st === "full" || st === "past" ? "disabled" : ""} aria-pressed="${sel}">
        ${time}<small>${label}</small>
      </button>`;
    }).join("") : "";
    return `<div class="step-panel">
      <div class="step-head">
        <h3>第三步 · 选择到店时间</h3>
        <p>营业时间 10:00–21:00，每个时段为一位客户预留。已满时段不可选。</p>
      </div>
      <div class="date-toolbar">
        <b>${range}</b>
        <div class="week-nav">
          <button type="button" id="weekPrev" aria-label="上一周" ${weekOffset === 0 ? "disabled" : ""}>‹</button>
          <button type="button" id="weekNext" aria-label="下一周" ${weekOffset >= MAX_WEEKS ? "disabled" : ""}>›</button>
        </div>
      </div>
      <div class="week-strip">
        ${days.map((d) => {
          const iso = toISO(d);
          const past = d < today;
          const sel = booking.date === iso;
          const isToday = d.getTime() === today.getTime();
          return `<button class="day-btn${sel ? " selected" : ""}${isToday ? " today" : ""}" type="button" data-date="${iso}" ${past ? "disabled" : ""} aria-pressed="${sel}">
            <span class="dw">周${WEEK_CN[d.getDay()]}</span>
            <span class="dd">${d.getDate()}</span>
            <span class="dm">${d.getMonth() + 1} 月</span>
          </button>`;
        }).join("")}
      </div>
      ${booking.date ? `
        <div class="slots-head">
          <b>${fmtFull(parseISO(booking.date))} · 可选时段</b>
          <span class="slot-legend">
            <span><i class="leg-open"></i>可约</span>
            <span><i class="leg-last"></i>仅剩 1 位</span>
            <span><i class="leg-full"></i>已满</span>
          </span>
        </div>
        <div class="slot-grid">${slots}</div>
      ` : `<p style="font-size:13px;color:rgba(251,249,242,.5);padding:26px 0;text-align:center;">请先在上方选择日期，再挑选时段。</p>`}
    </div>`;
  }

  /* ---------- step 4: contact ---------- */
  function stepContact() {
    const tech = booking.tech === "random" ? "随机分配（店长安排）" : techOf(booking.tech)?.name || "未选择";
    return `<div class="step-panel">
      <div class="step-head">
        <h3>第四步 · 填写联系信息</h3>
        <p>预约成功后凭预约号到店，无需预付。信息仅用于本次预约联系。</p>
      </div>
      <form class="form-grid" id="contactForm" novalidate>
        <div class="f-field">
          <label for="bName">到店人姓名</label>
          <input type="text" id="bName" value="${booking.name}" placeholder="如：王女士" autocomplete="name">
          <span class="f-err" id="eName"></span>
        </div>
        <div class="f-field">
          <label for="bPhone">手机号码</label>
          <input type="tel" id="bPhone" value="${booking.phone}" placeholder="用于接收预约确认" autocomplete="tel" inputmode="numeric" maxlength="11">
          <span class="f-err" id="ePhone"></span>
        </div>
        <div class="f-field full">
          <label for="bNotes">备注 <i>（敏感肌 / 孕期 / 过敏史等，选填）</i></label>
          <textarea id="bNotes" rows="3" placeholder="如：脸颊容易泛红，目前在用维 A 类产品；孕期 5 个月。">${booking.notes}</textarea>
        </div>
        <div class="f-field full">
          <label class="f-check"><input type="checkbox" id="bSensitive" ${booking.sensitive ? "checked" : ""}><span class="f-box"></span>我是敏感肌，请安排低刺激方案与无香氛护理间</label>
        </div>
        <div class="f-field full">
          <label class="f-check"><input type="checkbox" id="bAgree"><span class="f-box"></span>我已阅读并同意到店前 24 小时内取消或改期不收取费用，24 小时内取消将收取项目费 30%</label>
          <span class="f-err" id="eAgree"></span>
        </div>
        <div class="f-summary">
          <span>项目：<b>${bookingServices().map((s) => s.name).join("、")}</b></span>
          <span>美容师：<b>${tech}</b></span>
          <span>时间：<b>${booking.date ? fmtFull(parseISO(booking.date)) + " " + booking.time : "未选择"}</b></span>
          <span>预计：<b>¥${fmt(bookingTotal())}</b> · 约 ${bookingDuration()} 分钟</span>
        </div>
      </form>
    </div>`;
  }

  /* ---------- step 5: voucher ---------- */
  function stepVoucher() {
    const b = savedBooking || booking;
    const svcs = b.services.map((id) => SERVICES.find((s) => s.id === id)).filter(Boolean);
    const tech = b.tech === "random" ? "随机分配（店长安排）" : techOf(b.tech)?.name || "—";
    const total = svcs.reduce((sum, s) => sum + svcPrice(s), 0);
    const duration = svcs.reduce((sum, s) => sum + s.duration, 0);
    const d = parseISO(b.date);
    const masked = b.phone.replace(/^(\d{3})\d{4}(\d{4})$/, "$1 **** $2");
    return `<div class="step-panel">
      <div class="voucher-wrap">
        <div class="voucher">
          <div class="voucher-top">
            <span class="vt-label">Jade Skin Studio · Appointment</span>
            <h3>玉肌堂 · 预约凭证</h3>
            <span class="voucher-no">预约号 <b>${b.no}</b></span>
          </div>
          <div class="voucher-perf"><i></i></div>
          <div class="voucher-body">
            <div class="voucher-row"><span>护理项目</span><b>${svcs.map((s) => s.name).join("<br>")}</b></div>
            <div class="voucher-row"><span>美容师</span><b>${tech}</b></div>
            <div class="voucher-row"><span>到店时间</span><b>${fmtFull(d)} · ${b.time}</b></div>
            <div class="voucher-row"><span>预计时长</span><b>${duration} 分钟</b></div>
            <div class="voucher-row"><span>到店人</span><b>${b.name} · ${masked}</b></div>
            ${b.notes ? `<div class="voucher-row"><span>备注</span><b>${b.notes}</b></div>` : ""}
            ${b.sensitive ? `<div class="voucher-row"><span>特别安排</span><b>敏感肌 · 低刺激方案 / 无香氛护理间</b></div>` : ""}
            <div class="voucher-total"><span>预计到店支付</span><b>¥${fmt(total)}</b></div>
            <div class="voucher-rule">
              <b>取消规则：</b>到店前 24 小时以上可免费取消或改期；24 小时内取消收取项目费 30%；未到店视为已消费一次。<br>
              <b>到店提示：</b>请提前 5 分钟到店，凭预约号核对信息。护理前请素颜或淡妆，勿空腹。
            </div>
          </div>
          <div class="voucher-actions">
            <button class="btn btn-jade btn-sm" type="button" id="copyNo">复制预约号</button>
            <button class="btn btn-ghost btn-sm" type="button" id="newBooking">再约一次</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- foot ---------- */
  function renderFoot() {
    const s = booking.step;
    stepPrev.style.visibility = s === 1 || s === 5 ? "hidden" : "visible";
    if (s === 5) {
      stepNext.style.display = "none";
      stepNote.innerHTML = "预约凭证已保存在本机，刷新页面后仍可在页面顶部查看「我的预约」。";
    } else {
      stepNext.style.display = "";
      stepNext.textContent = s === 4 ? "确认预约" : "下一步";
      if (s === 1) stepNote.innerHTML = booking.services.length
        ? `已选 <b>${booking.services.length}</b> 个项目 · 约 <b>${bookingDuration()}</b> 分钟 · 预计 <b>¥${fmt(bookingTotal())}</b>`
        : "请至少选择一个项目，可多选。";
      else if (s === 2) stepNote.innerHTML = booking.tech
        ? `已选美容师：<b>${booking.tech === "random" ? "随机分配" : techOf(booking.tech).name}</b>`
        : "请选择一位美容师，或交给店长随机分配。";
      else if (s === 3) stepNote.innerHTML = booking.date && booking.time
        ? `已选 <b>${fmtCN(parseISO(booking.date))} ${booking.time}</b>`
        : "请选择到店日期与时段。";
      else if (s === 4) stepNote.innerHTML = "提交后生成预约凭证，凭预约号到店即可。";
    }
  }

  /* ---------- render ---------- */
  function renderBooking() {
    renderStepper();
    const views = { 1: stepServices, 2: stepTech, 3: stepSchedule, 4: stepContact, 5: stepVoucher };
    stepBody.innerHTML = views[booking.step]();
    bindStep();
    renderFoot();
  }

  function bindStep() {
    const s = booking.step;
    if (s === 1) {
      $$("[data-svc]", stepBody).forEach((btn) => btn.addEventListener("click", () => {
        const id = btn.dataset.svc;
        const i = booking.services.indexOf(id);
        if (i >= 0) booking.services.splice(i, 1); else booking.services.push(id);
        renderBooking();
      }));
    }
    if (s === 2) {
      $$("[data-tech]", stepBody).forEach((btn) => btn.addEventListener("click", () => {
        booking.tech = btn.dataset.tech;
        renderBooking();
      }));
    }
    if (s === 3) {
      $("#weekPrev")?.addEventListener("click", () => { if (weekOffset > 0) { weekOffset--; renderBooking(); } });
      $("#weekNext")?.addEventListener("click", () => { if (weekOffset < MAX_WEEKS) { weekOffset++; renderBooking(); } });
      $$("[data-date]", stepBody).forEach((btn) => btn.addEventListener("click", () => {
        if (btn.disabled) return;
        if (booking.date !== btn.dataset.date) booking.time = null;
        booking.date = btn.dataset.date;
        renderBooking();
      }));
      $$("[data-time]", stepBody).forEach((btn) => btn.addEventListener("click", () => {
        if (btn.disabled) return;
        booking.time = btn.dataset.time;
        renderBooking();
      }));
    }
    if (s === 4) {
      const name = $("#bName"), phone = $("#bPhone"), notes = $("#bNotes");
      const sensitive = $("#bSensitive"), agree = $("#bAgree");
      name.addEventListener("input", () => { booking.name = name.value; name.classList.remove("invalid"); $("#eName").textContent = ""; });
      phone.addEventListener("input", () => {
        phone.value = phone.value.replace(/\D/g, "").slice(0, 11);
        booking.phone = phone.value;
        phone.classList.remove("invalid"); $("#ePhone").textContent = "";
      });
      notes.addEventListener("input", () => { booking.notes = notes.value.trim(); });
      sensitive.addEventListener("change", () => { booking.sensitive = sensitive.checked; });
      agree.addEventListener("change", () => { agree.classList.remove("invalid"); $("#eAgree").textContent = ""; });
      const form = $("#contactForm");
      form.addEventListener("submit", (e) => { e.preventDefault(); stepNext.click(); });
    }
    if (s === 5) {
      $("#copyNo")?.addEventListener("click", async () => {
        const no = (savedBooking || booking).no;
        try {
          await navigator.clipboard.writeText(no);
          toast("预约号已复制：" + no);
        } catch {
          toast("预约号：" + no);
        }
      });
      $("#newBooking")?.addEventListener("click", resetBooking);
    }
  }

  /* ---------- validation & navigation ---------- */
  function validateStep(s) {
    if (s === 1) return booking.services.length ? "" : "请至少选择一个护理项目";
    if (s === 2) return booking.tech ? "" : "请选择一位美容师，或选择随机分配";
    if (s === 3) return booking.date && booking.time ? "" : "请选择到店日期与时段";
    if (s === 4) {
      let ok = true;
      const name = $("#bName"), phone = $("#bPhone"), agree = $("#bAgree");
      if (!booking.name || booking.name.trim().length < 2) {
        name.classList.add("invalid"); $("#eName").textContent = "请填写至少 2 个字的称呼"; ok = false;
      }
      if (!/^1[3-9]\d{9}$/.test(booking.phone)) {
        phone.classList.add("invalid"); $("#ePhone").textContent = "请填写正确的 11 位手机号码"; ok = false;
      }
      if (!agree.checked) {
        agree.classList.add("invalid"); $("#eAgree").textContent = "请先阅读并同意取消规则"; ok = false;
      }
      return ok ? "" : "有几处信息需要完善，请查看红色提示";
    }
    return "";
  }

  function goNext() {
    const msg = validateStep(booking.step);
    if (msg) { toast(msg); return; }
    if (booking.step === 4) {
      const d = parseISO(booking.date);
      const no = `YJT-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(Math.floor(1000 + Math.random() * 9000))}`;
      savedBooking = {
        no, services: [...booking.services], tech: booking.tech, date: booking.date, time: booking.time,
        name: booking.name.trim(), phone: booking.phone, notes: booking.notes, sensitive: booking.sensitive,
        createdAt: Date.now()
      };
      try { localStorage.setItem(LS_KEY, JSON.stringify(savedBooking)); } catch { /* 隐私模式忽略 */ }
      booking.step = 5;
      renderBooking();
      renderMyBooking();
      toast("预约成功，凭证已保存");
      return;
    }
    booking.step++;
    if (booking.step === 3 && !booking.date) {
      weekOffset = 0;
      autoPickDate();
    }
    renderBooking();
  }

  function autoPickDate() {
    for (let off = 0; off <= 1; off++) {
      const d = new Date(today);
      d.setDate(today.getDate() + off);
      const iso = toISO(d);
      const hasOpen = SLOT_TIMES.some((_, i) => slotState(iso, i) === "open" || slotState(iso, i) === "last");
      if (hasOpen) { booking.date = iso; break; }
    }
  }

  function goPrev() {
    if (booking.step > 1) { booking.step--; renderBooking(); }
  }

  function resetBooking() {
    try { localStorage.removeItem(LS_KEY); } catch { /* ignore */ }
    savedBooking = null;
    Object.assign(booking, {
      step: 1, services: [], tech: null, date: null, time: null,
      name: "", phone: "", notes: "", sensitive: false
    });
    weekOffset = 0;
    renderBooking();
    renderMyBooking();
    toast("已开始新的预约");
    document.getElementById("booking").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  /* ---------- saved booking banner ---------- */
  function loadSaved() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      const b = JSON.parse(raw);
      if (!b || !b.no || !b.date) return null;
      return b;
    } catch { return null; }
  }
  function renderMyBooking() {
    if (!savedBooking) { myBooking.hidden = true; myBooking.innerHTML = ""; return; }
    const d = parseISO(savedBooking.date);
    const svcs = savedBooking.services.map((id) => SERVICES.find((s) => s.id === id)).filter(Boolean);
    myBooking.hidden = false;
    myBooking.innerHTML = `
      <div class="mb-info">
        <span class="mb-icon">✓</span>
        <div class="mb-text">
          <b>你有一笔预约：${fmtCN(d)} ${savedBooking.time} · ${svcs.map((s) => s.name).join("、")}</b>
          <span>预约号 ${savedBooking.no} · ${savedBooking.name} · 到店支付 ¥${fmt(svcs.reduce((sum, s) => sum + svcPrice(s), 0))}</span>
        </div>
      </div>
      <div class="mb-actions">
        <button class="btn btn-ghost-light btn-sm" type="button" id="mbCancel">取消预约</button>
        <button class="btn btn-jade btn-sm" type="button" id="mbView">查看凭证</button>
      </div>`;
    $("#mbView").addEventListener("click", () => {
      Object.assign(booking, {
        services: [...savedBooking.services], tech: savedBooking.tech, date: savedBooking.date,
        time: savedBooking.time, name: savedBooking.name, phone: savedBooking.phone,
        notes: savedBooking.notes, sensitive: savedBooking.sensitive, step: 5
      });
      renderBooking();
      document.getElementById("booking").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
    $("#mbCancel").addEventListener("click", () => {
      try { localStorage.removeItem(LS_KEY); } catch { /* ignore */ }
      savedBooking = null;
      renderMyBooking();
      if (booking.step === 5) resetBooking();
      toast("预约已取消，期待下次再见");
    });
  }

  /* ---------- menu -> booking ---------- */
  function addServiceFromMenu(id) {
    if (!booking.services.includes(id)) {
      booking.services.push(id);
      toast(`已加入预约：${SERVICES.find((s) => s.id === id).name}`);
    } else {
      toast("这个项目已在预约清单里");
    }
    booking.step = 1;
    syncMenuSelected();
    renderBooking();
    document.getElementById("booking").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
  function syncMenuSelected() {
    $$(".sc-add", menuGrid).forEach((btn) => {
      const on = booking.services.includes(btn.dataset.add);
      btn.classList.toggle("added", on);
      btn.textContent = on ? "已加入 ✓" : "加入预约";
    });
  }

  stepNext.addEventListener("click", goNext);
  stepPrev.addEventListener("click", goPrev);
  renderBooking();
  renderMyBooking();

  renderMenu();
  renderMember();
  renderReviews();
})();
