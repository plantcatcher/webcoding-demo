/* ============================================================
   Velvet Muse — lipstick collection launch
   ============================================================ */
(function () {
  "use strict";

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- shade data ---------- */
  const SHADES = [
    { no: "01", name: "Nude Whip",      finish: "satin", undertone: "neutral", hex: "#b98270", deep: "#7d4a3d", light: "#e6b7a3",
      desc: "A whipped caramel nude that flatters every complexion and looks expensive on a Tuesday.", bold: "soft", occ: "day" },
    { no: "02", name: "Bare Silk",      finish: "gloss", undertone: "warm",    hex: "#c98a72", deep: "#8c5440", light: "#f2c2ab",
      desc: "Warm peach with a liquid sheen — the lip you wear when you want to look like you slept.", bold: "soft", occ: "day" },
    { no: "03", name: "Rose Riot",      finish: "matte", undertone: "cool",    hex: "#b04a5c", deep: "#6f2230", light: "#e88d97",
      desc: "A crushed rose petal, matte to the point of insolence. Office-appropriate until it isn’t.", bold: "bold", occ: "day" },
    { no: "04", name: "Brick Vendetta", finish: "matte", undertone: "warm",    hex: "#a3432f", deep: "#5e1f14", light: "#dd8266",
      desc: "Terracotta brick with a slow-burn warmth. Reads vintage in daylight, dangerous by dusk.", bold: "bold", occ: "evening" },
    { no: "05", name: "Fig Season",     finish: "satin", undertone: "neutral", hex: "#8e4a52", deep: "#552329", light: "#c98a8f",
      desc: "Muted fig with a satin sheen — the quiet luxury of a colour that never announces itself.", bold: "bold", occ: "evening" },
    { no: "06", name: "Bordeaux Hour",  finish: "matte", undertone: "cool",    hex: "#7d1a30", deep: "#420a17", light: "#c25468",
      desc: "A deep claret that deepens with every sip. Our most requested shade after dark.", bold: "fierce", occ: "evening" },
    { no: "07", name: "Cherry Noir",    finish: "matte", undertone: "cool",    hex: "#a3122c", deep: "#5c0716", light: "#e06a78",
      desc: "A blackened cherry that reads almost brown in low light, then turns unapologetically red at the door.", bold: "fierce", occ: "evening" },
    { no: "08", name: "Velvet Rope",    finish: "satin", undertone: "warm",    hex: "#a01f36", deep: "#590d1b", light: "#de6b79",
      desc: "True red with a soft-focus sheen — the colour of being let into the room you weren’t invited to.", bold: "fierce", occ: "evening" },
    { no: "09", name: "Lacquer Bite",   finish: "gloss", undertone: "cool",    hex: "#c2102f", deep: "#700416", light: "#f56f83",
      desc: "A wet, lacquered red that catches every light in the room. Blot at your own risk.", bold: "fierce", occ: "spotlight" },
    { no: "10", name: "Black Glass",    finish: "gloss", undertone: "neutral", hex: "#5c1220", deep: "#2a050c", light: "#9c4453",
      desc: "A near-black oxblood with a mirror gloss. The lipstick equivalent of arriving last and leaving first.", bold: "fierce", occ: "spotlight" },
    { no: "11", name: "Peach Provocateur", finish: "gloss", undertone: "warm", hex: "#cf6a4e", deep: "#8a3a26", light: "#f5a98c",
      desc: "Hot coral peach, glassy and unbothered. Made for the front row and the after-party.", bold: "bold", occ: "spotlight" },
    { no: "12", name: "Crimson Archive", finish: "matte", undertone: "neutral", hex: "#b3142f", deep: "#64061a", light: "#ec6b7c",
      desc: "Our house red, archived and reissued. A pure crimson matte that has never once asked permission.", bold: "fierce", occ: "spotlight" }
  ];

  const FINISH_LABEL = { matte: "Velvet Matte", satin: "Satin", gloss: "Liquid Gloss" };
  const PRICE = 38;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ---------- toast ---------- */
  let toastTimer;
  const toastEl = $("#toast");
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  /* ---------- nav ---------- */
  const nav = $("#topnav");
  const burger = $("#navBurger");
  const mnav = $("#mnav");
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 12);
  }, { passive: true });
  burger.addEventListener("click", () => {
    const open = mnav.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  $$("#mnav a").forEach(a => a.addEventListener("click", () => {
    mnav.classList.remove("open"); burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }));

  /* ---------- scrollspy ---------- */
  const navLinks = $$(".nav-links a");
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const id = en.target.id;
      navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
    });
  }, { rootMargin: "-42% 0px -52% 0px" });
  ["home", "shades", "finishes", "finder", "campaign", "shop"].forEach(id => {
    const el = document.getElementById(id); if (el) spy.observe(el);
  });

  /* ---------- reveal ---------- */
  const revealEls = $$(".section-head, .shade-toolbar, .shade-grid, .finish-switch, .finish-stage, .finder-panel, .campaign-grid, .ritual-steps, .shop-grid, .press, .hero-copy, .hero-stage");
  revealEls.forEach(el => el.classList.add("reveal"));
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revObs.observe(el));

  /* ---------- state ---------- */
  let currentShade = SHADES.find(s => s.no === "07");
  let bag = [];

  /* ---------- hero re-skin ---------- */
  const stage = $("#heroStage");
  const heroName = $("#heroName");
  const heroDesc = $("#heroDesc");
  const heroNo = $("#heroNo");
  const heroFinish = $("#heroFinish");
  const heroUnder = $("#heroUndertone");
  const heroDot = $("#heroDot");

  function applyShade(shade, opts) {
    const o = opts || {};
    currentShade = shade;
    stage.style.setProperty("--shade", shade.hex);
    stage.style.setProperty("--shade-deep", shade.deep);
    stage.style.setProperty("--shade-light", shade.light);
    const glow = $(".hero-glow");
    if (glow) glow.style.background = `radial-gradient(circle, ${shade.hex} 0%, transparent 62%)`;

    // finish class on lipstick for texture nuance
    const lip = $("#heroLip");
    if (lip) lip.setAttribute("data-finish", shade.finish);

    const swap = () => {
      heroNo.textContent = shade.no;
      heroFinish.textContent = FINISH_LABEL[shade.finish];
      heroName.textContent = shade.name;
      heroDesc.textContent = shade.desc;
      heroUnder.textContent = shade.undertone.charAt(0).toUpperCase() + shade.undertone.slice(1);
      heroDot.style.background = shade.hex;
    };
    if (REDUCED || o.instant) {
      swap();
    } else {
      [heroName, heroDesc].forEach(el => { el.style.opacity = "0"; });
      setTimeout(() => { swap(); heroName.style.opacity = "1"; heroDesc.style.opacity = "1"; }, 220);
    }

    // highlight selected tile
    $$(".shade-tile").forEach(t => t.classList.toggle("selected", t.dataset.no === shade.no));

    // sync order form
    syncOrderFromShade(shade);
  }

  /* ---------- shade wall ---------- */
  const grid = $("#shadeGrid");
  const emptyEl = $("#shadeEmpty");
  const countEl = $("#shadeCount");
  let filters = { finish: "all", undertone: "all" };

  function tileHTML(s, i) {
    const uLabel = s.undertone.charAt(0).toUpperCase() + s.undertone.slice(1);
    const badge = s.no === "07" ? '<span class="st-badge">Bestseller</span>' : (s.no === "10" ? '<span class="st-badge">New</span>' : "");
    return `
      <button class="shade-tile" data-no="${s.no}" data-finish="${s.finish}" data-undertone="${s.undertone}"
        style="--c:${s.hex};--c-deep:${s.deep};--c-light:${s.light};animation-delay:${i * 40}ms"
        aria-label="Select shade ${s.no} ${s.name}, ${FINISH_LABEL[s.finish]}, ${s.undertone} undertone">
        ${badge}
        <div class="st-swatch"><span class="st-shine"></span></div>
        <div class="st-body">
          <div class="st-top"><span class="st-no">${s.no}</span><span class="st-fin">${FINISH_LABEL[s.finish]}</span></div>
          <div class="st-name">${s.name}</div>
          <div class="st-foot">
            <span class="st-under"><i class="${s.undertone}"></i>${uLabel}</span>
            <span class="st-price">$${PRICE}</span>
          </div>
        </div>
      </button>`;
  }

  function renderGrid() {
    const list = SHADES.filter(s =>
      (filters.finish === "all" || s.finish === filters.finish) &&
      (filters.undertone === "all" || s.undertone === filters.undertone)
    );
    grid.innerHTML = list.map(tileHTML).join("");
    countEl.textContent = list.length;
    emptyEl.hidden = list.length !== 0;
    grid.hidden = list.length === 0;
    $$(".shade-tile", grid).forEach(tile => {
      if (tile.dataset.no === currentShade.no) tile.classList.add("selected");
      tile.addEventListener("click", () => {
        const s = SHADES.find(x => x.no === tile.dataset.no);
        applyShade(s);
        if (window.innerWidth < 960) {
          stage.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "center" });
        }
        toast(`${s.no} ${s.name} — now on the muse`);
      });
    });
  }

  $$(".filter-group").forEach(group => {
    const key = group.dataset.filter;
    $$(".chip", group).forEach(chip => {
      chip.addEventListener("click", () => {
        $$(".chip", group).forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        filters[key] = chip.dataset.val;
        renderGrid();
      });
    });
  });

  $("#emptyReset").addEventListener("click", () => {
    filters = { finish: "all", undertone: "all" };
    $$("#finishChips .chip, #undertoneChips .chip").forEach(c => c.classList.toggle("active", c.dataset.val === "all"));
    renderGrid();
  });

  /* ---------- finishes ---------- */
  const finishStage = $("#finishStage");
  const finishData = {
    matte: {
      kicker: "Velvet Matte",
      title: "Pigment with the lights down.",
      body: "A cushiony matte that sits close to the lip, diffusing light instead of bouncing it. Think powder-suede: blurred edges, zero drag, and a colour that holds through the second glass of wine.",
      specs: [["Wear", "8 hours"], ["Texture", "Powder-suede"], ["Shine", "0%"]],
      caption: "Velvet Matte — a soft-focus blur of pigment, no shine, no slip."
    },
    satin: {
      kicker: "Satin",
      title: "A finish that follows the light.",
      body: "Between matte and mirror: a fine sheen that shifts as you move your head. Hydrating, comfortable, and forgiving on lips that have opinions. The one we reach for at 6 p.m.",
      specs: [["Wear", "6 hours"], ["Texture", "Cream-satin"], ["Shine", "35%"]],
      caption: "Satin — a soft sheen that drifts and catches the room."
    },
    gloss: {
      kicker: "Liquid Gloss",
      title: "Wet, loud, and unrepentant.",
      body: "A high-shine lacquer that turns any shade into an event. Non-sticky by design, buildable to a mirror, and designed to be blotted into something softer at the end of the night.",
      specs: [["Wear", "4 hours"], ["Texture", "Liquid lacquer"], ["Shine", "90%"]],
      caption: "Liquid Gloss — a wet, mirror shine with a moving highlight."
    }
  };
  function setFinish(f) {
    const d = finishData[f];
    finishStage.dataset.finish = f;
    $("#finishKicker").textContent = d.kicker;
    $("#finishTitle").textContent = d.title;
    $("#finishBody").textContent = d.body;
    $("#finishCaption").textContent = d.caption;
    $("#finishSpecs").innerHTML = d.specs.map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join("");
    $$(".fsw").forEach(b => {
      const on = b.dataset.finish === f;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
  }
  $$(".fsw").forEach(b => b.addEventListener("click", () => setFinish(b.dataset.finish)));

  /* ---------- quiz ---------- */
  const answers = { undertone: null, occasion: null, boldness: null };
  let qIndex = 0;
  const quizBody = $("#quizBody");
  const quizResult = $("#quizResult");
  const quizBar = $("#quizBar");
  const quizStep = $("#quizStep");

  function showQuestion(i) {
    qIndex = i;
    $$(".quiz-q", quizBody).forEach(q => { q.hidden = Number(q.dataset.q) !== i; });
    quizBar.style.width = ((i + 1) / 3 * 100) + "%";
    quizStep.textContent = `Question ${i + 1} of 3`;
    quizResult.hidden = true;
    quizBody.hidden = false;
  }

  function recommend() {
    const { undertone, occasion, boldness } = answers;
    // score every shade with real conditional logic
    let best = null, bestScore = -1;
    SHADES.forEach(s => {
      let score = 0;
      if (s.undertone === undertone) score += 3;
      if (s.undertone === "neutral") score += 0.5;
      if (s.occ === occasion) score += 2;
      if (occasion === "spotlight" && s.finish === "gloss") score += 1;
      if (occasion === "day" && s.finish === "satin") score += 1;
      if (occasion === "evening" && s.finish === "matte") score += 1;
      if (s.bold === boldness) score += 2.5;
      // small tiebreak: prefer signature shades for fierce/evening
      if (boldness === "fierce" && (s.no === "07" || s.no === "09")) score += 0.6;
      if (score > bestScore) { bestScore = score; best = s; }
    });
    return best;
  }

  function finishQuiz() {
    const s = recommend();
    quizBody.hidden = true;
    quizResult.hidden = false;
    quizBar.style.width = "100%";
    quizStep.textContent = "Your shade, pulled from the drawer";
    const sw = $("#resultSwatch");
    sw.style.setProperty("--shade", s.hex);
    sw.style.setProperty("--shade-deep", s.deep);
    sw.style.setProperty("--shade-light", s.light);
    $("#resultNo").textContent = s.no;
    $("#resultName").textContent = s.name;
    $("#resultMeta").textContent = `${FINISH_LABEL[s.finish]} · ${s.undertone.charAt(0).toUpperCase() + s.undertone.slice(1)} undertone`;
    $("#resultDesc").textContent = s.desc;
    $("#resultView").dataset.no = s.no;
    quizResult.dataset.no = s.no;
  }

  $$(".quiz-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      answers[btn.dataset.key] = btn.dataset.val;
      if (qIndex < 2) {
        showQuestion(qIndex + 1);
      } else {
        finishQuiz();
      }
    });
  });

  $("#resultView").addEventListener("click", () => {
    const s = SHADES.find(x => x.no === quizResult.dataset.no);
    applyShade(s);
    document.getElementById("home").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
    toast(`${s.no} ${s.name} — your match, on the muse`);
  });
  $("#quizRestart").addEventListener("click", () => {
    answers.undertone = answers.occasion = answers.boldness = null;
    showQuestion(0);
  });

  /* ---------- order form ---------- */
  const fShade = $("#fShade");
  const fFinish = $("#fFinish");
  const fQty = $("#fQty");
  const fGift = $("#fGift");
  const orderTotal = $("#orderTotal");
  const orderSwatch = $("#orderSwatch");
  const orderShadeName = $("#orderShadeName");
  const orderPrice = $("#orderPrice");

  fShade.innerHTML = SHADES.map(s =>
    `<option value="${s.no}">${s.no} · ${s.name} — $${PRICE}</option>`
  ).join("");

  function syncOrderFromShade(s) {
    fShade.value = s.no;
    fFinish.value = s.finish;
    updateOrderVisual();
  }

  function updateOrderVisual() {
    const s = SHADES.find(x => x.no === fShade.value) || SHADES[0];
    orderShadeName.textContent = `${s.no} · ${s.name}`;
    orderSwatch.style.setProperty("--shade", s.hex);
    orderSwatch.style.setProperty("--shade-deep", s.deep);
    orderSwatch.style.setProperty("--shade-light", s.light);
    updateTotal();
  }

  function updateTotal() {
    const qty = parseInt(fQty.value, 10) || 1;
    const total = PRICE * qty + (fGift.checked ? 6 : 0);
    orderTotal.textContent = "$" + total;
    orderPrice.textContent = "$" + PRICE;
  }

  fShade.addEventListener("change", updateOrderVisual);
  fQty.addEventListener("change", updateTotal);
  fGift.addEventListener("change", updateTotal);
  fFinish.addEventListener("change", () => {
    // reflect chosen finish in hero card label if same shade
    if (fShade.value === currentShade.no) {
      const lbl = FINISH_LABEL[fFinish.value];
      heroFinish.textContent = lbl;
    }
  });

  /* validation */
  function setErr(name, msg) {
    const field = $(`#f${name.charAt(0).toUpperCase() + name.slice(1)}`);
    const wrap = field ? field.closest(".field") : null;
    const err = $(`.err[data-err="${name}"]`);
    if (wrap) wrap.classList.toggle("invalid", !!msg);
    if (err) err.textContent = msg || "";
  }

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validate() {
    let ok = true;
    const name = $("#fName").value.trim();
    const email = $("#fEmail").value.trim();
    const engrave = $("#fEngrave").value.trim();

    if (name.length < 2) { setErr("name", "Please tell us your name."); ok = false; }
    else setErr("name", "");

    if (!emailRe.test(email)) { setErr("email", "Enter a valid email address."); ok = false; }
    else setErr("email", "");

    if (engrave && !/^[A-Za-z0-9 .'-]{1,8}$/.test(engrave)) {
      setErr("engrave", "Letters, numbers and spaces only — up to 8."); ok = false;
    } else setErr("engrave", "");

    return ok;
  }

  ["fName", "fEmail", "fEngrave"].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener("input", () => {
      const key = id.replace("f", "").toLowerCase();
      setErr(key === "name" ? "name" : key, "");
    });
  });

  const orderForm = $("#orderForm");
  const orderSuccess = $("#orderSuccess");
  orderForm.addEventListener("submit", e => {
    e.preventDefault();
    if (!validate()) {
      const firstInvalid = $(".field.invalid input, .field.invalid select");
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    const s = SHADES.find(x => x.no === fShade.value) || SHADES[0];
    const qty = parseInt(fQty.value, 10) || 1;
    const total = PRICE * qty + (fGift.checked ? 6 : 0);
    $("#orderSuccessMsg").textContent =
      `${qty} × ${s.no} ${s.name} in ${FINISH_LABEL[fFinish.value]} — $${total}. A confirmation is on its way to ${$("#fEmail").value.trim()}.`;
    orderSuccess.hidden = false;
    toast("Reserved — check your inbox");
    // also drop into bag
    addToBag(s, qty, fFinish.value);
    orderForm.reset();
    fGift.checked = false;
    fShade.value = currentShade.no;
    fFinish.value = currentShade.finish;
    updateOrderVisual();
    orderSuccess.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "nearest" });
  });

  /* ---------- bag / drawer ---------- */
  const drawer = $("#drawer");
  const scrim = $("#drawerScrim");
  const drawerBody = $("#drawerBody");
  const drawerEmpty = $("#drawerEmpty");
  const drawerTotal = $("#drawerTotal");
  const bagCount = $("#bagCount");

  function openDrawer() {
    scrim.hidden = false;
    requestAnimationFrame(() => {
      scrim.classList.add("show");
      drawer.classList.add("open");
    });
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    scrim.classList.remove("show");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(() => { scrim.hidden = true; }, 400);
  }

  function addToBag(s, qty, finish) {
    const key = s.no + "-" + (finish || s.finish);
    const found = bag.find(b => b.key === key);
    if (found) found.qty += qty;
    else bag.push({ key, no: s.no, name: s.name, hex: s.hex, deep: s.deep, light: s.light, finish: finish || s.finish, qty });
    renderBag();
    bagCount.classList.remove("bump");
    void bagCount.offsetWidth;
    bagCount.classList.add("bump");
  }

  function renderBag() {
    const count = bag.reduce((n, b) => n + b.qty, 0);
    bagCount.textContent = count;
    if (!bag.length) {
      drawerBody.innerHTML = '<p class="drawer-empty" id="drawerEmpty">Nothing in the bag yet. Choose a shade and it will land here.</p>';
      drawerTotal.textContent = "$0";
      return;
    }
    drawerBody.innerHTML = bag.map(b => `
      <div class="drawer-item">
        <span class="di-swatch" style="--c:${b.hex};--c-deep:${b.deep};--c-light:${b.light}"></span>
        <span class="di-info"><b>${b.no} ${b.name}</b><span>${FINISH_LABEL[b.finish]} · Qty ${b.qty}</span></span>
        <span class="di-price">$${PRICE * b.qty}</span>
        <button class="di-remove" data-key="${b.key}" aria-label="Remove ${b.name}">×</button>
      </div>`).join("");
    drawerTotal.textContent = "$" + bag.reduce((n, b) => n + PRICE * b.qty, 0);
    $$(".di-remove", drawerBody).forEach(btn => btn.addEventListener("click", () => {
      bag = bag.filter(b => b.key !== btn.dataset.key);
      renderBag();
      toast("Removed from bag");
    }));
  }

  $("#bagBtn").addEventListener("click", openDrawer);
  $("#drawerClose").addEventListener("click", closeDrawer);
  scrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) closeDrawer(); });
  $("#drawerCheckout").addEventListener("click", () => {
    closeDrawer();
    setTimeout(() => {
      document.getElementById("shop").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
    }, 200);
  });

  /* ---------- add-to-bag buttons ---------- */
  $("#heroAdd").addEventListener("click", () => {
    addToBag(currentShade, 1);
    toast(`${currentShade.no} ${currentShade.name} added to bag`);
    openDrawer();
  });
  $("#heroCardAdd").addEventListener("click", () => {
    addToBag(currentShade, 1);
    toast(`${currentShade.no} ${currentShade.name} added to bag`);
    openDrawer();
  });

  /* ---------- init ---------- */
  renderGrid();
  applyShade(currentShade, { instant: true });
  setFinish("matte");
  showQuestion(0);
  renderBag();
  updateOrderVisual();

  // arch parallax on pointer (desktop only)
  if (!REDUCED && window.matchMedia("(pointer:fine)").matches) {
    const arch = $(".stage-arch");
    stage.addEventListener("pointermove", e => {
      const r = stage.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      if (arch) arch.style.transform = `translate(${dx * 10}px, ${dy * 10}px)`;
    });
    stage.addEventListener("pointerleave", () => { if (arch) arch.style.transform = ""; });
  }
})();
