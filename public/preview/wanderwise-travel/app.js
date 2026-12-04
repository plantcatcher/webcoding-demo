/* Wanderwise — interactions */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- toast ---------- */
  var toastEl = $("#toast"), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2100);
  }

  /* ---------- nav ---------- */
  var nav = $("#nav"), burger = $("#burger"), navLinks = $("#navLinks");
  window.addEventListener("scroll", function () {
    nav.classList.toggle("scrolled", window.scrollY > 8);
    $("#toTop").classList.toggle("show", window.scrollY > 620);
  }, { passive: true });
  burger.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  });
  $$("a", navLinks).forEach(function (a) {
    a.addEventListener("click", function () {
      navLinks.classList.remove("open");
      burger.classList.remove("open");
    });
  });
  $("#toTop").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* scrollspy */
  var spySections = ["map", "deals", "estimator", "packing", "stories"].map(function (id) { return $("#" + id); });
  var spyLinks = $$("a", navLinks);
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        spyLinks.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id);
        });
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  spySections.forEach(function (s) { if (s) spy.observe(s); });

  /* ---------- reveal on scroll ---------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(function (el) { revealIO.observe(el); });

  /* ---------- data ---------- */
  var DEALS = [
    { id: "amalfi", name: "Amalfi Coast Cliffside", meta: "5 nights · flights + apartment", region: "europe", type: "beach", art: "art-beach", was: 1240, now: 689, off: 44 },
    { id: "kyoto", name: "Kyoto Blossom Season", meta: "7 nights · flights + ryokan stay", region: "asia", type: "city", art: "art-city", was: 1890, now: 1170, off: 38 },
    { id: "banff", name: "Banff Alpine Lakes", meta: "4 nights · flights + lodge", region: "americas", type: "mountain", art: "art-mountain", was: 980, now: 545, off: 44 },
    { id: "oaxaca", name: "Oaxaca Food Trail", meta: "5 nights · flights + cooking class", region: "americas", type: "food", art: "art-food", was: 870, now: 462, off: 47 },
    { id: "queenstown", name: "Queenstown Peaks", meta: "8 nights · flights + lakeside cabin", region: "oceania", type: "mountain", art: "art-northern", was: 2150, now: 1395, off: 35 },
    { id: "lisbon", name: "Lisbon Tram & Tiles", meta: "4 nights · flights + boutique hotel", region: "europe", type: "city", art: "art-city", was: 760, now: 428, off: 44 },
    { id: "tuscany", name: "Tuscany Vine Rows", meta: "6 nights · flights + agriturismo", region: "europe", type: "food", art: "art-vineyard", was: 1420, now: 915, off: 36 },
    { id: "bali", name: "Bali Slow Coast", meta: "9 nights · flights + beach bungalow", region: "asia", type: "beach", art: "art-beach", was: 1380, now: 872, off: 37 },
    { id: "patagonia", name: "Patagonia Granite Towers", meta: "8 nights · flights + refugios", region: "americas", type: "mountain", art: "art-mountain", was: 1980, now: 1310, off: 34 }
  ];
  function budgetTier(p) { return p < 600 ? "low" : p <= 1200 ? "mid" : "high"; }

  /* ---------- world map pins ---------- */
  var PINS = [
    { region: "europe", x: 500, y: 130, label: "Europe" },
    { region: "asia", x: 740, y: 190, label: "Asia" },
    { region: "americas", x: 220, y: 210, label: "Americas" },
    { region: "oceania", x: 855, y: 375, label: "Oceania" }
  ];
  var pinsG = $("#pins"), legend = $("#mapLegend");
  var SVGNS = "http://www.w3.org/2000/svg";
  PINS.forEach(function (p) {
    var g = document.createElementNS(SVGNS, "g");
    g.setAttribute("class", "pin");
    g.setAttribute("data-region", p.region);
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", "Filter deals: " + p.label);
    var ring = document.createElementNS(SVGNS, "circle");
    ring.setAttribute("class", "pin-ring");
    ring.setAttribute("cx", p.x); ring.setAttribute("cy", p.y); ring.setAttribute("r", 13);
    var dot = document.createElementNS(SVGNS, "circle");
    dot.setAttribute("class", "pin-dot");
    dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y); dot.setAttribute("r", 8);
    var lbl = document.createElementNS(SVGNS, "text");
    lbl.setAttribute("class", "pin-label");
    lbl.setAttribute("x", p.x); lbl.setAttribute("y", p.y - 20);
    lbl.setAttribute("text-anchor", "middle");
    lbl.textContent = p.label;
    g.appendChild(ring); g.appendChild(dot); g.appendChild(lbl);
    pinsG.appendChild(g);
    function activate() { setRegionFilter(p.region, true); }
    g.addEventListener("click", activate);
    g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } });
    g.addEventListener("mouseenter", function () { highlightDeals(p.region); });
    g.addEventListener("mouseleave", function () { highlightDeals(null); });

    var chip = document.createElement("button");
    chip.className = "legend-chip";
    chip.dataset.region = p.region;
    chip.textContent = p.label;
    chip.addEventListener("click", activate);
    legend.appendChild(chip);
  });

  function highlightDeals(region) {
    $$(".deal-card").forEach(function (card) {
      card.style.boxShadow = "";
      card.style.transform = "";
      if (region && card.dataset.region === region) {
        card.style.transform = "translateY(-6px)";
        card.style.boxShadow = "0 0 0 2.5px var(--sun), 0 18px 40px rgba(255,120,84,.25)";
      }
    });
  }

  /* ---------- deal board ---------- */
  var grid = $("#dealGrid");
  var filters = { region: "all", budget: "all", type: "all" };
  DEALS.forEach(function (d) {
    var card = document.createElement("article");
    card.className = "deal-card";
    card.dataset.region = d.region;
    card.dataset.budget = budgetTier(d.now);
    card.dataset.type = d.type;
    card.innerHTML =
      '<div class="deal-art ' + d.art + '">' +
        '<span class="deal-badge">−' + d.off + '%</span>' +
        '<span class="deal-region-tag">' + d.region + ' · ' + d.type + '</span>' +
      '</div>' +
      '<div class="deal-body">' +
        '<h3>' + d.name + '</h3>' +
        '<p class="deal-meta">' + d.meta + '</p>' +
        '<div class="deal-foot">' +
          '<s>$' + d.was.toLocaleString() + '</s>' +
          '<strong>$' + d.now.toLocaleString() + '</strong>' +
          '<span>/ person</span>' +
          '<button class="btn btn-solid" data-deal="' + d.id + '">Hold fare</button>' +
        '</div>' +
      '</div>';
    grid.appendChild(card);
  });
  grid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-deal]");
    if (!btn) return;
    var deal = DEALS.find(function (d) { return d.id === btn.dataset.deal; });
    btn.textContent = "Held ✓";
    btn.disabled = true;
    btn.style.opacity = ".75";
    toast(deal.name + " held for 24 hours — check your inbox to confirm.");
  });

  function applyFilters() {
    var visible = 0;
    $$(".deal-card").forEach(function (card) {
      var ok = (filters.region === "all" || card.dataset.region === filters.region) &&
               (filters.budget === "all" || card.dataset.budget === filters.budget) &&
               (filters.type === "all" || card.dataset.type === filters.type);
      card.classList.toggle("hide", !ok);
      card.classList.remove("pop");
      if (ok) {
        visible++;
        if (!reduceMotion) { void card.offsetWidth; card.classList.add("pop"); }
      }
    });
    $("#dealEmpty").hidden = visible > 0;
  }
  function setRegionFilter(region, scroll) {
    filters.region = region;
    $$('[data-group="region"] .fchip').forEach(function (c) {
      c.classList.toggle("on", c.dataset.v === region);
    });
    $$(".legend-chip").forEach(function (c) {
      c.classList.toggle("on", c.dataset.region === region);
    });
    $$(".pin").forEach(function (p) {
      p.classList.toggle("active", p.getAttribute("data-region") === region);
    });
    applyFilters();
    if (scroll) $("#deals").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }
  $("#dealFilters").addEventListener("click", function (e) {
    var chip = e.target.closest(".fchip");
    if (!chip) return;
    var group = chip.closest(".fgroup").dataset.group;
    filters[group] = chip.dataset.v;
    $$(".fchip", chip.closest(".fchips")).forEach(function (c) { c.classList.toggle("on", c === chip); });
    if (group === "region") {
      $$(".legend-chip").forEach(function (c) { c.classList.toggle("on", c.dataset.region === chip.dataset.v); });
      $$(".pin").forEach(function (p) { p.classList.toggle("active", p.getAttribute("data-region") === chip.dataset.v); });
    }
    applyFilters();
  });

  /* ---------- flash sale countdown ---------- */
  var deadline = Date.now() + 1000 * 60 * 60 * 37 + 1000 * 60 * 14; // ~37h14m from first load
  var cdD = $("#cdD"), cdH = $("#cdH"), cdM = $("#cdM"), cdS = $("#cdS");
  function pad(n) { return String(n).padStart(2, "0"); }
  function tick() {
    var left = Math.max(0, deadline - Date.now());
    cdD.textContent = Math.floor(left / 86400000);
    cdH.textContent = pad(Math.floor(left / 3600000) % 24);
    cdM.textContent = pad(Math.floor(left / 60000) % 60);
    cdS.textContent = pad(Math.floor(left / 1000) % 60);
  }
  tick();
  if (!reduceMotion) setInterval(tick, 1000);
  else { /* static snapshot already rendered by tick() once */ }

  var claimed = 41, flashBtn = $("#flashBtn"), flashHeld = false;
  flashBtn.addEventListener("click", function () {
    if (flashHeld) return;
    flashHeld = true;
    claimed++;
    $("#flashBadge").textContent = claimed + " / 60 claimed";
    $("#flashBar").style.width = Math.round(claimed / 60 * 100) + "%";
    flashBtn.textContent = "Fare claimed ✓";
    flashBtn.style.filter = "saturate(.6)";
    $("#flashNote").textContent = "You're in! Confirmation sent — 48h free cancellation still applies.";
    toast("Algarve bundle claimed — booking window open for 24 hours.");
  });

  /* ---------- estimator ---------- */
  var TIERS = {
    backpacker: { flight: 420, stay: 38, food: 45 },
    comfort: { flight: 520, stay: 120, food: 95 },
    luxe: { flight: 890, stay: 320, food: 210 }
  };
  var estT = $("#estTravelers"), estN = $("#estNights");
  var curTier = "comfort";
  var displayTotal = 0;

  function sliderFill(input) {
    var pct = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty("--fill", pct + "%");
  }
  function money(n) { return "$" + Math.round(n).toLocaleString(); }

  function animateTotal(target) {
    if (reduceMotion) {
      displayTotal = target;
      $("#estTotal").textContent = money(target);
      return;
    }
    var start = displayTotal, t0 = performance.now(), dur = 550;
    function step(t) {
      var k = Math.min(1, (t - t0) / dur);
      var ease = 1 - Math.pow(1 - k, 3);
      displayTotal = start + (target - start) * ease;
      $("#estTotal").textContent = money(displayTotal);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function calc() {
    var t = +estT.value, n = +estN.value, rates = TIERS[curTier];
    $("#estTravelersOut").textContent = t;
    $("#estNightsOut").textContent = n;
    sliderFill(estT); sliderFill(estN);
    // flight cost per person flattens slightly for groups (bulk fares), stays scale sub-linearly
    var flights = rates.flight * t * (t > 2 ? 0.94 : 1);
    var stays = rates.stay * n * Math.ceil(t / 2);
    var food = rates.food * n * t;
    var total = flights + stays + food;
    animateTotal(total);
    $("#estPer").textContent = money(total / t) + " per person";
    var max = total || 1;
    $("#outFlights").textContent = money(flights);
    $("#outStays").textContent = money(stays);
    $("#outFood").textContent = money(food);
    $("#barFlights").style.width = (flights / max * 100) + "%";
    $("#barStays").style.width = (stays / max * 100) + "%";
    $("#barFood").style.width = (food / max * 100) + "%";
  }
  estT.addEventListener("input", calc);
  estN.addEventListener("input", calc);
  $$(".tier").forEach(function (btn) {
    btn.addEventListener("click", function () {
      curTier = btn.dataset.tier;
      $$(".tier").forEach(function (b) {
        b.classList.toggle("on", b === btn);
        b.setAttribute("aria-checked", b === btn);
      });
      calc();
    });
  });
  calc();

  /* ---------- packing list ---------- */
  var LISTS = {
    beach: [
      { name: "Reef-safe sunscreen", why: "SPF 50, the ocean thanks you" },
      { name: "Quick-dry towel", why: "Sand shakes right off" },
      { name: "Swimwear ×2", why: "One dries while one swims" },
      { name: "Waterproof phone pouch", why: "Boat days happen fast" },
      { name: "Wide-brim hat", why: "3pm sun is no joke" },
      { name: "After-sun aloe", why: "For the day you forget" },
      { name: "Dry bag 10L", why: "Kayak & waterfall insurance" },
      { name: "Light linen shirt", why: "Beach bar to dinner" }
    ],
    trek: [
      { name: "Broken-in boots", why: "Never debut boots on day one" },
      { name: "Merino layers ×3", why: "Warm, no smell, repeat" },
      { name: "Rain shell", why: "Mountain weather flips fast" },
      { name: "Water filter bottle", why: "Streams become taps" },
      { name: "Headlamp + batteries", why: "Alpine starts are dark" },
      { name: "Blister kit", why: "Your future feet say thanks" },
      { name: "Trekking poles", why: "Knees on descents" },
      { name: "Trail snacks ×6", why: "Calories are morale" }
    ],
    city: [
      { name: "Comfortable sneakers", why: "20k steps minimum" },
      { name: "Crossbody bag", why: "Zippers facing you" },
      { name: "Power adapter", why: "Check the plug type twice" },
      { name: "Offline maps downloaded", why: "Metro tunnels eat signal" },
      { name: "One nice outfit", why: "That restaurant you booked" },
      { name: "Packable tote", why: "Market finds multiply" },
      { name: "Portable charger", why: "Photos drain batteries" },
      { name: "Museum pass printout", why: "Skip the longest lines" }
    ]
  };
  var MSG = [
    [0, "Empty bag, endless possibilities."],
    [1, "A start! The bag approves."],
    [40, "Getting there — don't forget the boring essentials."],
    [70, "Nearly packed. Your future self is grateful."],
    [100, "Fully packed. Bon voyage!"]
  ];
  var packList = $("#packList");
  var done = {};
  function renderPack(listKey) {
    packList.innerHTML = "";
    LISTS[listKey].forEach(function (item, i) {
      var key = listKey + ":" + i;
      var li = document.createElement("li");
      li.className = "pack-item" + (done[key] ? " done" : "");
      li.innerHTML =
        '<span class="box"><svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg></span>' +
        '<span class="pname">' + item.name + '</span>' +
        '<span class="pwhy">' + item.why + '</span>';
      li.addEventListener("click", function () {
        done[key] = !done[key];
        li.classList.toggle("done", done[key]);
        updateBag();
      });
      packList.appendChild(li);
    });
    updateBag();
  }
  function updateBag() {
    var keys = Object.keys(done).filter(function (k) { return done[k]; });
    var total = LISTS.beach.length; // all lists same length
    var pct = Math.min(100, Math.round(keys.length / total * 100));
    $("#caseFill").style.height = pct + "%";
    $("#packPct").textContent = pct + "%";
    var msg = MSG[0][1];
    MSG.forEach(function (m) { if (pct >= m[0]) msg = m[1]; });
    $("#packMsg").textContent = msg;
  }
  $("#packTabs").addEventListener("click", function (e) {
    var tab = e.target.closest(".ptab");
    if (!tab) return;
    $$(".ptab").forEach(function (t) { t.classList.toggle("on", t === tab); });
    renderPack(tab.dataset.list);
  });
  $("#packReset").addEventListener("click", function () {
    done = {};
    renderPack($(".ptab.on").dataset.list);
    toast("Everything unpacked. Fresh start.");
  });
  renderPack("beach");

  /* ---------- cta form ---------- */
  $("#ctaForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = $("#ctaEmail"), msg = $("#ctaMsg");
    var val = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
      msg.textContent = "That email doesn't look quite right — try again?";
      msg.className = "cta-msg err";
      input.focus();
      return;
    }
    msg.textContent = "You're on the list! First deal drop lands Friday, 6am sharp.";
    msg.className = "cta-msg ok";
    input.value = "";
    toast("Welcome aboard — happy travels!");
  });
})();
