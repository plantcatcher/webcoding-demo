/* Peakform — interactions */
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
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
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
  ["schedule", "coaches", "macros", "pricing"].forEach(function (id) {
    var el = $("#" + id);
    if (el) spy.observe(el);
  });

  /* ---------- reveal ---------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(function (el) { revealIO.observe(el); });

  /* ---------- marquee duplication for seamless loop ---------- */
  var track = $("#marqueeTrack");
  if (!reduceMotion) track.innerHTML += track.innerHTML;

  /* ---------- rolling counters ---------- */
  function animateCount(el) {
    var target = +el.dataset.target, suffix = el.dataset.suffix || "";
    if (reduceMotion) {
      el.textContent = target.toLocaleString() + suffix;
      return;
    }
    var t0 = performance.now(), dur = 1400;
    function step(t) {
      var k = Math.min(1, (t - t0) / dur);
      var ease = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * ease).toLocaleString() + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { animateCount(e.target); countIO.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  $$(".count").forEach(function (el) { countIO.observe(el); });

  /* ================= SCHEDULE ================= */
  var TYPE_COLORS = {
    strength: "#d8ff3d",
    conditioning: "#ff5c7a",
    mobility: "#5cc8ff",
    combat: "#ffb454"
  };
  var COACHES = {
    mara: { name: "Mara Voss", color: "#d8ff3d" },
    dex: { name: "Dex Adeyemi", color: "#ff5c7a" },
    jin: { name: "Jin Sato", color: "#5cc8ff" },
    rosa: { name: "Rosa Delgado", color: "#ffb454" }
  };
  var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var TIMES = ["06:00", "09:30", "12:15", "17:30", "19:00"];
  // [dayIndex][timeIndex] -> class or null
  var CLASSES = {
    ironhour: { name: "Iron Hour", type: "strength", intensity: 2, coach: "mara", spots: 14, desc: "Barbell fundamentals: squat, press, deadlift rotations. Small plates, big patience — perfect technique before load.", dur: "60 min" },
    engine: { name: "Engine Room", type: "conditioning", intensity: 3, coach: "dex", spots: 20, desc: "Sled pushes, assault bike intervals and rowing ladders. Your lungs will file a complaint. Ignore it.", dur: "45 min" },
    sunrise: { name: "Sunrise Flow", type: "mobility", intensity: 1, coach: "jin", spots: 18, desc: "Mobility and breathwork to unglue a week of desk posture. Hips, thoracic spine, shoulders — the big three.", dur: "50 min" },
    throwdown: { name: "Throwdown", type: "combat", intensity: 3, coach: "rosa", spots: 12, desc: "Boxing conditioning with pads and footwork drills. No sparring experience needed, just grit and a mouthguard.", dur: "60 min" },
    hypertrophy: { name: "Hypertrophy Lab", type: "strength", intensity: 2, coach: "dex", spots: 16, desc: "Volume-focused accessory work: tempo sets, drop sets, controlled negatives. Bring a notebook, leave with a pump.", dur: "60 min" },
    sprintclub: { name: "Sprint Club", type: "conditioning", intensity: 3, coach: "mara", spots: 15, desc: "Track intervals outside, rain or shine. 400s, 200s, and the occasional hill that humbles everyone equally.", dur: "40 min" },
    yoke: { name: "Strongman Saturday", type: "strength", intensity: 3, coach: "dex", spots: 10, desc: "Yoke carries, farmer walks, sandbag loads. The most fun you can have while questioning every life choice.", dur: "75 min" },
    reset: { name: "Deep Reset", type: "mobility", intensity: 1, coach: "jin", spots: 20, desc: "Long-hold stretching, foam rolling and downregulation breathing. The class your nervous system begged for.", dur: "55 min" },
    kettlebell: { name: "Kettlebell Circuit", type: "conditioning", intensity: 2, coach: "rosa", spots: 16, desc: "Swings, cleans, snatches and carries in rotating stations. Technique-first conditioning that scales to anyone.", dur: "45 min" },
    oly: { name: "Olympic Lifting", type: "strength", intensity: 2, coach: "mara", spots: 8, desc: "Snatch and clean & jerk progressions with video review. Limited to 8 lifters — platforms are sacred ground.", dur: "75 min" },
    boxfit: { name: "Boxfit Basics", type: "combat", intensity: 3, coach: "rosa", spots: 14, desc: "Jab, cross, hook, repeat. Bag rounds plus core finishers. Wraps provided, confidence included.", dur: "50 min" },
    core: { name: "Core Control", type: "mobility", intensity: 2, coach: "jin", spots: 20, desc: "Anti-rotation, anti-extension, carries and dead bugs. A trunk of steel in 30 deliberate minutes.", dur: "30 min" }
  };
  // schedule layout: key = "day-time"
  var GRID = {
    "0-0": "ironhour", "0-1": "sunrise", "0-3": "engine", "0-4": "boxfit",
    "1-0": "sprintclub", "1-2": "core", "1-3": "hypertrophy", "1-4": "throwdown",
    "2-0": "oly", "2-1": "sunrise", "2-3": "kettlebell", "2-4": "engine",
    "3-0": "ironhour", "3-2": "core", "3-3": "throwdown", "3-4": "hypertrophy",
    "4-0": "engine", "4-1": "sunrise", "4-3": "oly", "4-4": "sprintclub",
    "5-1": "yoke", "5-2": "boxfit", "5-3": "reset"
  };

  var booked = {}; // key "day-time" -> classId
  var schedGrid = $("#schedGrid");
  var filters = { type: "all", intensity: "all", coach: "all" };

  function buildGrid() {
    schedGrid.innerHTML = "";
    var corner = document.createElement("div");
    corner.className = "sg-cell sg-corner";
    schedGrid.appendChild(corner);
    DAYS.forEach(function (d) {
      var el = document.createElement("div");
      el.className = "sg-cell sg-day";
      el.textContent = d;
      schedGrid.appendChild(el);
    });
    TIMES.forEach(function (time, ti) {
      var timeEl = document.createElement("div");
      timeEl.className = "sg-cell sg-time";
      timeEl.textContent = time;
      schedGrid.appendChild(timeEl);
      DAYS.forEach(function (_, di) {
        var slot = document.createElement("div");
        slot.className = "sg-cell sg-slot";
        var key = di + "-" + ti;
        var classId = GRID[key];
        if (classId) {
          var c = CLASSES[classId];
          var btn = document.createElement("button");
          btn.className = "sg-class";
          btn.dataset.key = key;
          btn.dataset.classid = classId;
          btn.style.setProperty("--tc", TYPE_COLORS[c.type]);
          var bars = "";
          for (var i = 1; i <= 3; i++) {
            bars += '<i class="' + (i <= c.intensity ? "on" : "") + '"></i>';
          }
          btn.innerHTML =
            '<span class="sg-name">' + c.name + '</span>' +
            '<span class="sg-meta">' + COACHES[c.coach].name.split(" ")[0] + ' · ' + c.dur + '</span>' +
            '<span class="sg-int">' + bars + '</span>';
          btn.addEventListener("click", function () { openPopover(key, classId); });
          slot.appendChild(btn);
        }
        schedGrid.appendChild(slot);
      });
    });
    applySchedFilters();
    syncBookedUI();
  }

  function applySchedFilters() {
    $$(".sg-class", schedGrid).forEach(function (btn) {
      var c = CLASSES[btn.dataset.classid];
      var ok = (filters.type === "all" || c.type === filters.type) &&
               (filters.intensity === "all" || String(c.intensity) === filters.intensity) &&
               (filters.coach === "all" || c.coach === filters.coach);
      btn.classList.toggle("dim", !ok);
    });
  }
  $$(".fchips").forEach(function (group) {
    group.addEventListener("click", function (e) {
      var chip = e.target.closest(".fchip");
      if (!chip) return;
      filters[group.dataset.group] = chip.dataset.v;
      $$(".fchip", group).forEach(function (c) { c.classList.toggle("on", c === chip); });
      applySchedFilters();
    });
  });

  /* ---------- popover ---------- */
  var overlay = $("#popOverlay"), popover = $("#popover");
  function openPopover(key, classId) {
    var c = CLASSES[classId];
    var di = +key.split("-")[0], ti = +key.split("-")[1];
    var coach = COACHES[c.coach];
    var isBooked = !!booked[key];
    var spotsLeft = c.spots - (isBooked ? 1 : 0);
    popover.style.setProperty("--pc", TYPE_COLORS[c.type]);
    popover.innerHTML =
      '<button class="pop-close" id="popClose" aria-label="Close">✕</button>' +
      '<span class="pop-tag">' + c.type + ' · intensity ' + c.intensity + '/3</span>' +
      '<h3>' + c.name + '</h3>' +
      '<div class="pop-meta"><span><b>' + DAYS[di] + '</b> ' + TIMES[ti] + '</span><span>' + c.dur + '</span></div>' +
      '<p class="pop-desc">' + c.desc + '</p>' +
      '<div class="pop-coach"><span class="cavatar" style="--c:' + coach.color + ';background:' + coach.color + '">' + coach.name[0] + '</span><span>Coach <b>' + coach.name + '</b></span></div>' +
      '<div class="pop-actions">' +
        '<button class="btn btn-volt btn-small" id="popBook">' + (isBooked ? "Remove from my week" : "Book this class") + '</button>' +
      '</div>' +
      '<p class="pop-spots"><b>' + (isBooked ? spotsLeft : c.spots) + '</b> of ' + c.spots + ' spots open</p>';
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    $("#popClose").addEventListener("click", closePopover);
    $("#popBook").addEventListener("click", function () {
      if (booked[key]) unbook(key);
      else tryBook(key, classId);
      closePopover();
    });
  }
  function closePopover() {
    overlay.hidden = true;
    document.body.style.overflow = "";
  }
  overlay.addEventListener("click", function (e) { if (e.target === overlay) closePopover(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !overlay.hidden) closePopover(); });

  /* ---------- booking & conflicts ---------- */
  function conflictWith(key) {
    // same time slot on the same day is impossible in grid; conflict = same TIME any day? No —
    // conflict means: another booking in an adjacent time slot on the same day (back-to-back intensity 3) or same day+time overlap.
    // Here: overlapping slot can't exist in one cell, so conflict = a booking at the same time on the same day
    // OR an intensity-3 class adjacent to another intensity-3 within the same day (crush warning).
    var di = key.split("-")[0], ti = +key.split("-")[1];
    for (var k in booked) {
      var kd = k.split("-")[0], kt = +k.split("-")[1];
      if (kd === di && Math.abs(kt - ti) === 1) {
        var other = CLASSES[booked[k]];
        var mine = CLASSES[GRID[key]];
        if (other.intensity === 3 && mine.intensity === 3) return { type: "hard", other: booked[k] };
      }
    }
    return null;
  }
  function tryBook(key, classId) {
    var clash = conflictWith(key);
    if (clash) {
      var btn = $('.sg-class[data-key="' + key + '"]');
      if (btn) {
        btn.classList.remove("conflict");
        void btn.offsetWidth;
        btn.classList.add("conflict");
      }
      toast("Back-to-back spicy classes? Board says no — leave a rest gap.");
      return;
    }
    booked[key] = classId;
    syncBookedUI();
    toast(CLASSES[classId].name + " booked — see you there.");
  }
  function unbook(key) {
    var item = $('#weekList [data-key="' + key + '"]');
    delete booked[key];
    if (item && !reduceMotion) {
      item.classList.add("out");
      setTimeout(syncBookedUI, 240);
    } else {
      syncBookedUI();
    }
  }
  function syncBookedUI() {
    // grid checks
    $$(".sg-class", schedGrid).forEach(function (btn) {
      btn.classList.toggle("booked", !!booked[btn.dataset.key]);
    });
    // list
    var list = $("#weekList");
    list.innerHTML = "";
    var keys = Object.keys(booked).sort(function (a, b) {
      var pa = a.split("-").map(Number), pb = b.split("-").map(Number);
      return pa[0] - pb[0] || pa[1] - pb[1];
    });
    if (!keys.length) {
      list.innerHTML = '<li class="week-empty">Nothing booked yet. Tap a class on the board — your future self is watching.</li>';
    }
    var load = 0;
    keys.forEach(function (key) {
      var c = CLASSES[booked[key]];
      load += c.intensity;
      var di = +key.split("-")[0], ti = +key.split("-")[1];
      var li = document.createElement("li");
      li.className = "week-item";
      li.dataset.key = key;
      li.style.setProperty("--tc", TYPE_COLORS[c.type]);
      li.innerHTML =
        '<div><b>' + c.name + '</b><i>' + DAYS[di] + ' ' + TIMES[ti] + ' · ' + c.dur + '</i></div>' +
        '<button class="wx" aria-label="Remove">✕</button>';
      li.querySelector(".wx").addEventListener("click", function () { unbook(key); });
      list.appendChild(li);
    });
    load = Math.min(10, load);
    $("#weekCount").textContent = keys.length + (keys.length === 1 ? " class" : " classes");
    $("#loadOut").textContent = load + " / 10";
    $("#loadBar").style.width = (load / 10 * 100) + "%";
    $("#loadNote").textContent =
      load === 0 ? "Rest is a weapon too." :
      load <= 4 ? "Solid base. Room to push harder." :
      load <= 7 ? "Big week loading. Sleep like it's your job." :
      "Warning: this is how people melt. Tread carefully.";
  }
  buildGrid();

  /* ================= COACHES ================= */
  var COACH_DATA = [
    { id: "mara", name: "Mara Voss", role: "Strength · Head Coach", color: "#d8ff3d",
      bio: "Former national weightlifter. Programs like an engineer, cues like a poet. Will not let you skip warm-up.",
      years: "12y", classes: "18/wk", members: "640" },
    { id: "dex", name: "Dex Adeyemi", role: "Conditioning", color: "#ff5c7a",
      bio: "Ex-800m runner turned engine builder. Believes cardio is a personality trait and burpees are a love language.",
      years: "9y", classes: "16/wk", members: "580" },
    { id: "jin", name: "Jin Sato", role: "Mobility & Recovery", color: "#5cc8ff",
      bio: "Physio-turned-coach. Fixes the posture your desk broke. Speaks softly, stretches you deeply.",
      years: "11y", classes: "14/wk", members: "510" },
    { id: "rosa", name: "Rosa Delgado", role: "Combat & Boxing", color: "#ffb454",
      bio: "Golden gloves regional champ. Teaches footwork first, power second, humility always.",
      years: "8y", classes: "15/wk", members: "470" }
  ];
  var coachGrid = $("#coachGrid");
  COACH_DATA.forEach(function (c) {
    var card = document.createElement("article");
    card.className = "coach-card";
    card.tabIndex = 0;
    card.innerHTML =
      '<div class="coach-fig"><span class="cavatar" style="--c:' + c.color + '">' + c.name.split(" ").map(function (w) { return w[0]; }).join("") + '</span></div>' +
      '<h3>' + c.name + '</h3>' +
      '<p class="coach-role">' + c.role + '</p>' +
      '<p class="coach-bio">' + c.bio + '</p>' +
      '<div class="coach-stats">' +
        '<div><b>' + c.years + '</b><span>coaching</span></div>' +
        '<div><b>' + c.classes + '</b><span>classes</span></div>' +
        '<div><b>' + c.members + '</b><span>trained</span></div>' +
      '</div>';
    coachGrid.appendChild(card);
  });

  /* ================= MACROS ================= */
  var mcW = $("#mcWeight"), mcH = $("#mcHeight"), mcA = $("#mcAge");
  var curSex = "m", curGoal = "maintain";
  var displayKcal = 0;
  var GAUGE_LEN = 267; // half-circle arc approx
  function sliderFill(input) {
    var pct = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty("--fill", pct + "%");
  }
  function animateKcal(target) {
    if (reduceMotion) {
      displayKcal = target;
      $("#kcalOut").textContent = Math.round(target).toLocaleString();
      return;
    }
    var start = displayKcal, t0 = performance.now(), dur = 600;
    function step(t) {
      var k = Math.min(1, (t - t0) / dur);
      var ease = 1 - Math.pow(1 - k, 3);
      displayKcal = start + (target - start) * ease;
      $("#kcalOut").textContent = Math.round(displayKcal).toLocaleString();
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function calcMacros() {
    var w = +mcW.value, h = +mcH.value, a = +mcA.value;
    $("#mcWeightOut").textContent = w + " kg";
    $("#mcHeightOut").textContent = h + " cm";
    $("#mcAgeOut").textContent = a;
    sliderFill(mcW); sliderFill(mcH); sliderFill(mcA);
    // Mifflin-St Jeor
    var bmr = 10 * w + 6.25 * h - 5 * a + (curSex === "m" ? 5 : -161);
    var tdee = bmr * 1.55; // moderate activity
    var factor = curGoal === "cut" ? 0.8 : curGoal === "build" ? 1.12 : 1;
    var kcal = tdee * factor;
    animateKcal(kcal);
    // gauge: map 1200..4200 kcal onto the arc
    var ratio = Math.max(0, Math.min(1, (kcal - 1200) / 3000));
    var fill = $("#gaugeFill");
    fill.style.strokeDashoffset = GAUGE_LEN * (1 - ratio);
    fill.style.stroke = ratio > 0.82 ? "#ff5c7a" : ratio > 0.5 ? "#d8ff3d" : "#5cc8ff";
    // macros: protein 2g/kg on cut/build else 1.8; fat 25% kcal; carbs remainder
    var protein = w * (curGoal === "maintain" ? 1.8 : 2.0);
    var fat = kcal * 0.25 / 9;
    var carbs = (kcal - protein * 4 - fat * 9) / 4;
    $("#outP").textContent = Math.round(protein) + "g";
    $("#outC").textContent = Math.round(carbs) + "g";
    $("#outF").textContent = Math.round(fat) + "g";
    var pk = protein * 4 / kcal, ck = carbs * 4 / kcal, fk = fat * 9 / kcal;
    $("#barP").style.width = pk * 100 + "%";
    $("#barC").style.width = ck * 100 + "%";
    $("#barF").style.width = fk * 100 + "%";
  }
  [mcW, mcH, mcA].forEach(function (el) { el.addEventListener("input", calcMacros); });
  $$(".sexbtn").forEach(function (b) {
    b.addEventListener("click", function () {
      curSex = b.dataset.sex;
      $$(".sexbtn").forEach(function (x) {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-checked", x === b);
      });
      calcMacros();
    });
  });
  $$(".goalbtn").forEach(function (b) {
    b.addEventListener("click", function () {
      curGoal = b.dataset.goal;
      $$(".goalbtn").forEach(function (x) {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-checked", x === b);
      });
      calcMacros();
    });
  });
  calcMacros();

  /* ================= PRICING ================= */
  var TIERS = [
    { name: "Open Gym", desc: "Floor access only. For self-programmed lifters who know what they're doing.", monthly: 39, annual: 31,
      feats: [["24/7 floor access", true], ["All strength equipment", true], ["Locker room + sauna", true], ["Group classes", false], ["Coach check-ins", false]] },
    { name: "All Access", desc: "The full club: every class, every coach, every day. Most members land here.", monthly: 79, annual: 63, featured: true,
      feats: [["Everything in Open Gym", true], ["Unlimited group classes", true], ["Monthly coach check-in", true], ["Macro programming guide", true], ["Bring-a-friend Fridays", true]] },
    { name: "Athlete", desc: "For competitors. Personalized programming plus priority everything.", monthly: 149, annual: 119,
      feats: [["Everything in All Access", true], ["Custom periodized program", true], ["Weekly 1:1 technique review", true], ["Meet-day coaching", true], ["Recovery room priority", true]] }
  ];
  var annual = false;
  var priceGrid = $("#priceGrid");
  function renderPricing() {
    priceGrid.innerHTML = "";
    TIERS.forEach(function (t) {
      var price = annual ? t.annual : t.monthly;
      var card = document.createElement("article");
      card.className = "price-card" + (t.featured ? " featured" : "");
      card.innerHTML =
        (t.featured ? '<span class="price-flag">Most popular</span>' : "") +
        '<h3>' + t.name + '</h3>' +
        '<p class="price-desc">' + t.desc + '</p>' +
        '<div class="price-num"><strong>$' + price + '</strong><span>/ month</span></div>' +
        '<p class="price-note">' + (annual ? "Billed annually · 20% off applied" : "Switch to annual and save 20%") + '</p>' +
        '<ul class="price-feats">' + t.feats.map(function (f) {
          return '<li class="' + (f[1] ? "" : "no") + '">' + f[0] + '</li>';
        }).join("") + '</ul>' +
        '<button class="btn ' + (t.featured ? "btn-volt" : "") + '" data-tier="' + t.name + '">Choose ' + t.name + '</button>';
      priceGrid.appendChild(card);
    });
  }
  priceGrid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-tier]");
    if (btn) toast(btn.dataset.tier + " selected — scroll down to start your trial.");
  });
  function setBilling(isAnnual) {
    annual = isAnnual;
    $("#btSwitch").setAttribute("aria-checked", annual);
    $("#btMonthly").classList.toggle("on", !annual);
    $("#btAnnual").classList.toggle("on", annual);
    renderPricing();
  }
  $("#btSwitch").addEventListener("click", function () { setBilling(!annual); });
  $("#btMonthly").addEventListener("click", function () { setBilling(false); });
  $("#btAnnual").addEventListener("click", function () { setBilling(true); });
  renderPricing();

  /* ---------- cta form ---------- */
  $("#ctaForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = $("#ctaEmail"), msg = $("#ctaMsg");
    var val = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
      msg.textContent = "That email doesn't look right — check it and hit submit again.";
      msg.className = "cta-msg err";
      input.focus();
      return;
    }
    msg.textContent = "Trial activated. First session is on us — bring shoes and a water bottle.";
    msg.className = "cta-msg ok";
    input.value = "";
    toast("Welcome to Peakform. See you at 6am.");
  });
})();
