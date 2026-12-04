/* Cosmos Notes — all interactions, zero dependencies */
(function () {
  "use strict";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- toast ---------------- */
  var toastEl = $("#toast");
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  /* ---------------- nav: scrolled state, burger ---------------- */
  var nav = $("#topnav");
  window.addEventListener("scroll", function () {
    nav.classList.toggle("scrolled", window.scrollY > 8);
    var tt = $("#toTop");
    if (window.scrollY > 700) { tt.hidden = false; } else { tt.hidden = true; }
  }, { passive: true });

  var burger = $("#burger");
  var mobileMenu = $("#mobileMenu");
  burger.addEventListener("click", function () {
    var open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  $$("#mobileMenu a").forEach(function (a) {
    a.addEventListener("click", function () {
      mobileMenu.hidden = true;
      burger.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    });
  });

  $("#toTop").addEventListener("click", function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  /* ---------------- reveal on scroll ---------------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ================================================================
     OBJECT OF THE NIGHT
     ================================================================ */
  var OTN_ART = {
    planet: '<svg viewBox="0 0 220 120" width="220" height="120" fill="none">'
      + '<ellipse cx="110" cy="62" rx="86" ry="20" stroke="#8b7bd8" stroke-width="2.5" opacity=".55" transform="rotate(-12 110 62)"/>'
      + '<circle cx="110" cy="62" r="34" fill="url(#otg)"/>'
      + '<defs><radialGradient id="otg" cx="36%" cy="30%"><stop offset="0%" stop-color="#f4d9a8"/><stop offset="55%" stop-color="#c9933f"/><stop offset="100%" stop-color="#5e3f1a"/></radialGradient></defs>'
      + '<ellipse cx="110" cy="66" rx="86" ry="20" stroke="#e8b45a" stroke-width="2.5" opacity=".9" transform="rotate(-12 110 62)" stroke-dasharray="0 200 340 0"/>'
      + '<circle cx="36" cy="26" r="1.6" fill="#fff" opacity=".7"/><circle cx="188" cy="34" r="1.2" fill="#fff" opacity=".5"/><circle cx="170" cy="98" r="1.4" fill="#c4beff" opacity=".6"/></svg>',
    nebula: '<svg viewBox="0 0 220 120" width="220" height="120" fill="none">'
      + '<defs><radialGradient id="otn1" cx="50%" cy="50%"><stop offset="0%" stop-color="#c9c2f4"/><stop offset="45%" stop-color="#8b7bd8" stop-opacity=".8"/><stop offset="100%" stop-color="#8b7bd8" stop-opacity="0"/></radialGradient></defs>'
      + '<ellipse cx="110" cy="60" rx="72" ry="42" fill="url(#otn1)" opacity=".85"/>'
      + '<ellipse cx="88" cy="52" rx="30" ry="18" fill="#e8b45a" opacity=".22"/>'
      + '<circle cx="110" cy="60" r="2.6" fill="#fff"/><circle cx="99" cy="66" r="1.7" fill="#fff" opacity=".9"/><circle cx="120" cy="55" r="1.7" fill="#fff" opacity=".9"/><circle cx="106" cy="50" r="1.4" fill="#fff" opacity=".8"/>'
      + '<circle cx="40" cy="24" r="1.3" fill="#fff" opacity=".6"/><circle cx="186" cy="88" r="1.5" fill="#fff" opacity=".55"/><circle cx="176" cy="26" r="1.1" fill="#fff" opacity=".5"/></svg>',
    galaxy: '<svg viewBox="0 0 220 120" width="220" height="120" fill="none">'
      + '<defs><radialGradient id="otg2" cx="50%" cy="50%"><stop offset="0%" stop-color="#fff8ec"/><stop offset="35%" stop-color="#e8cfa0" stop-opacity=".85"/><stop offset="100%" stop-color="#e8cfa0" stop-opacity="0"/></radialGradient></defs>'
      + '<g transform="rotate(-18 110 60)"><ellipse cx="110" cy="60" rx="80" ry="26" fill="url(#otg2)"/>'
      + '<ellipse cx="110" cy="60" rx="34" ry="11" fill="#fff3da" opacity=".9"/></g>'
      + '<circle cx="46" cy="30" r="1.4" fill="#fff" opacity=".6"/><circle cx="182" cy="92" r="1.2" fill="#fff" opacity=".5"/><circle cx="176" cy="30" r="1.5" fill="#c4beff" opacity=".6"/></svg>',
    cluster: '<svg viewBox="0 0 220 120" width="220" height="120" fill="none">'
      + '<g fill="#dfe6ff"><circle cx="110" cy="58" r="3.4"/><circle cx="88" cy="46" r="2.5"/><circle cx="130" cy="44" r="2.4"/><circle cx="96" cy="76" r="2.2"/><circle cx="126" cy="74" r="2.6"/><circle cx="74" cy="64" r="1.8" opacity=".85"/><circle cx="146" cy="60" r="1.8" opacity=".85"/><circle cx="104" cy="36" r="1.5" opacity=".7"/><circle cx="138" cy="88" r="1.4" opacity=".6"/><circle cx="82" cy="88" r="1.3" opacity=".55"/></g>'
      + '<circle cx="110" cy="58" r="7" stroke="#9fb7ff" stroke-width="1" opacity=".4"/>'
      + '<circle cx="40" cy="26" r="1.2" fill="#fff" opacity=".5"/><circle cx="184" cy="34" r="1.3" fill="#fff" opacity=".55"/></svg>'
  };

  var OBJECTS = [
    {
      name: "Saturn", kind: "Planet", art: "planet",
      line: "The rings are tilted open this season — even a 60mm refractor shows the dark seam of the Cassini division on a steady night.",
      naked: "Yes — a steady amber point, magnitude 0.6",
      window: "9pm until well past midnight",
      where: "High in the south-east, the brightest steady lamp in Pisces"
    },
    {
      name: "The Orion Nebula", kind: "Nebula", art: "nebula",
      line: "A stellar nursery 1,344 light-years away, close enough that binoculars turn the middle star of Orion's sword into a small green-grey cloud.",
      naked: "Yes — as a fuzzy star in the sword, from dark suburbs",
      window: "After 10pm, when Orion clears the rooftops",
      where: "South: the middle 'star' of the sword hanging from Orion's belt"
    },
    {
      name: "The Andromeda Galaxy", kind: "Galaxy", art: "galaxy",
      line: "The most distant thing you can see without a telescope: 2.5 million light-years, a trillion suns, and still the size of six full moons.",
      naked: "Barely — a thumbprint of mist from a dark site",
      window: "Best after midnight, high overhead",
      where: "From Cassiopeia's W, hop down two bright stars of Andromeda and drift right"
    },
    {
      name: "The Pleiades", kind: "Star cluster", art: "cluster",
      line: "Six or seven sisters to the naked eye, a hundred through binoculars — the single best binocular object in the northern sky.",
      naked: "Yes — unmistakable, a tiny silver dipper",
      window: "Rises in the east by 9pm, glorious by 11",
      where: "Follow Orion's belt upward to the right, past orange Aldebaran"
    }
  ];

  var otnIndex = 0;
  var otnBody = $(".otn-body");
  var otnArt = $("#otnArt");
  var otnDots = $("#otnDots");

  OBJECTS.forEach(function (_, i) {
    var b = document.createElement("button");
    b.setAttribute("aria-label", "Show object " + (i + 1));
    b.addEventListener("click", function () { showObject(i); });
    otnDots.appendChild(b);
  });

  function showObject(i) {
    otnIndex = (i + OBJECTS.length) % OBJECTS.length;
    var o = OBJECTS[otnIndex];
    otnArt.innerHTML = OTN_ART[o.art];
    $("#otnName").textContent = o.name;
    $("#otnKind").textContent = o.kind;
    $("#otnLine").textContent = o.line;
    $("#otnNaked").textContent = o.naked;
    $("#otnWindow").textContent = o.window;
    $("#otnWhere").textContent = o.where;
    $$("button", otnDots).forEach(function (d, di) { d.classList.toggle("on", di === otnIndex); });
    otnBody.classList.remove("switching");
    void otnBody.offsetWidth;
    otnBody.classList.add("switching");
  }

  $("#otnPrev").addEventListener("click", function () { showObject(otnIndex - 1); });
  $("#otnNext").addEventListener("click", function () { showObject(otnIndex + 1); });
  $("#otnDate").textContent = new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  showObject(0);

  /* ================================================================
     TONIGHT'S BRIEFING — moon phase + venus-ish notes
     ================================================================ */
  var moonAge = (function () {
    // days since a known new moon (Jan 6 2000), synodic month 29.530588853
    var synodic = 29.530588853;
    var now = new Date();
    var ref = Date.UTC(2000, 0, 6, 18, 14) / 86400000;
    var days = now.getTime() / 86400000 - ref;
    return ((days % synodic) + synodic) % synodic;
  })();

  var phaseNames = [
    [1.0, "New Moon"], [5.5, "Waxing Crescent"], [8.4, "First Quarter"], [12.9, "Waxing Gibbous"],
    [15.8, "Full Moon"], [20.4, "Waning Gibbous"], [23.2, "Last Quarter"], [27.5, "Waning Crescent"], [30, "New Moon"]
  ];
  var phaseName = "Full Moon";
  for (var pi = 0; pi < phaseNames.length; pi++) {
    if (moonAge < phaseNames[pi][0]) { phaseName = phaseNames[pi][1]; break; }
  }
  var illum = Math.round((1 - Math.cos((moonAge / 29.530588853) * Math.PI * 2)) / 2 * 100);
  $("#briefMoon").textContent = phaseName;
  $("#briefMoonSub").textContent = "day " + Math.floor(moonAge) + " of the cycle · " + illum + "% lit";

  // draw the moon: lit fraction on the correct side (waxing = right lit)
  (function () {
    var g = $("#moonShape");
    if (!g) return;
    var r = 21, cx = 30, cy = 30;
    var frac = (1 - Math.cos((moonAge / 29.530588853) * Math.PI * 2)) / 2; // 0..1 lit fraction
    var waxing = moonAge < 14.765;
    var k = 1 - 2 * frac; // ellipse x-radius factor of terminator
    var litSide = waxing ? 1 : -1;
    // path: outer lit limb semicircle + terminator ellipse
    var largeArc = "M " + cx + " " + (cy - r) +
      " A " + r + " " + r + " 0 0 " + (litSide > 0 ? "1" : "0") + " " + cx + " " + (cy + r) +
      " A " + Math.abs(k * r) + " " + r + " 0 0 " + ((k > 0) === (litSide > 0) ? "0" : "1") + " " + cx + " " + (cy - r) + " Z";
    g.innerHTML = '<path d="' + largeArc + '" fill="url(#moonHi)"/>';
  })();

  // a deterministic "venus" line by day-of-year — editorial flavour, honest framing
  var doy = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  var venusEvening = (doy % 584) < 292; // Venus synodic rhythm, simplified
  $("#briefVenus").textContent = venusEvening ? "Evening star" : "Before dawn";
  $("#briefVenusSub").textContent = venusEvening
    ? "the first 'star' out at dusk, low in the west after sunset"
    : "look east an hour before sunrise — nothing else is that bright";

  var tries = [
    "Count the Pleiades — six, seven, or more?",
    "Find Orion's belt, then drop down-left to Sirius",
    "Trace Cassiopeia's W and use it to find Polaris",
    "Spot the fuzzy middle star of Orion's sword",
    "Watch one satellite cross the sky in ten minutes"
  ];
  $("#briefTry").textContent = tries[doy % tries.length];

  /* ================================================================
     ESSAYS — data
     ================================================================ */
  function coverHue(seed) {
    // deterministic star positions per article cover
    var stars = "";
    var x = (seed * 37) % 300, y;
    for (var i = 0; i < 14; i++) {
      x = (x * 1.7 + 43 + seed * 11) % 300;
      y = (i * 31 + seed * 17) % 130;
      var o = 0.25 + ((i + seed) % 5) * 0.13;
      stars += '<circle cx="' + x.toFixed(0) + '" cy="' + (y + 10) + '" r="' + (0.8 + ((i * seed) % 3) * 0.35).toFixed(1) + '" fill="#fff" opacity="' + o.toFixed(2) + '"/>';
    }
    return stars;
  }

  function cover(id) {
    var s = coverHue(id * 7 + 3);
    switch (id % 8) {
      case 0: return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><rect width="300" height="150" fill="#1a1030"/>' + s
        + '<circle cx="150" cy="88" r="34" fill="#b5552f"/><circle cx="142" cy="80" r="6" fill="#8f3e20" opacity=".7"/><circle cx="160" cy="96" r="4" fill="#8f3e20" opacity=".5"/>'
        + '<ellipse cx="150" cy="88" rx="34" ry="9" fill="#d98a52" opacity=".28"/></svg>';
      case 1: return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><rect width="300" height="150" fill="#0e1430"/>' + s
        + '<g stroke="#9fb7ff" stroke-width="1.4" opacity=".85"><path d="M110 60 132 64 154 68" fill="none"/></g>'
        + '<circle cx="110" cy="60" r="3.5" fill="#dfe6ff"/><circle cx="132" cy="64" r="3.5" fill="#dfe6ff"/><circle cx="154" cy="68" r="3.5" fill="#dfe6ff"/>'
        + '<circle cx="120" cy="100" r="2.2" fill="#9fb7ff"/><circle cx="146" cy="102" r="2.2" fill="#9fb7ff"/><path d="M110 60 120 100M154 68 146 102" stroke="#9fb7ff" stroke-width=".8" opacity=".4"/></svg>';
      case 2: return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><rect width="300" height="150" fill="#120e2c"/>' + s
        + '<ellipse cx="150" cy="80" rx="64" ry="22" fill="#e8cfa0" opacity=".28" transform="rotate(-16 150 80)"/>'
        + '<ellipse cx="150" cy="80" rx="30" ry="10" fill="#fff3da" opacity=".8" transform="rotate(-16 150 80)"/></svg>';
      case 3: return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><rect width="300" height="150" fill="#171233"/>' + s
        + '<path d="M40 130 Q150 20 260 118" stroke="#e8b45a" stroke-width="1.6" fill="none" opacity=".8"/>'
        + '<circle cx="40" cy="130" r="3" fill="#e8b45a"/><circle cx="150" cy="76" r="2.4" fill="#fff"/><circle cx="260" cy="118" r="3" fill="#e8b45a"/></svg>';
      case 4: return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><rect width="300" height="150" fill="#0d1531"/>' + s
        + '<g fill="#dfe6ff"><circle cx="150" cy="72" r="4"/><circle cx="132" cy="62" r="3"/><circle cx="166" cy="60" r="2.8"/><circle cx="140" cy="88" r="2.6"/><circle cx="164" cy="86" r="3"/><circle cx="120" cy="78" r="2" opacity=".8"/></g></svg>';
      case 5: return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><rect width="300" height="150" fill="#101030"/>' + s
        + '<ellipse cx="150" cy="78" rx="58" ry="34" fill="#8b7bd8" opacity=".3"/><ellipse cx="150" cy="78" rx="30" ry="16" fill="#c9c2f4" opacity=".5"/>'
        + '<circle cx="150" cy="78" r="2.6" fill="#fff"/></svg>';
      case 6: return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><rect width="300" height="150" fill="#0f122e"/>' + s
        + '<g stroke="#f4eede" stroke-width="1.5" opacity=".85"><path d="M60 40l26 18M120 24l22 20M196 34l24 20M244 56l20 16"/></g>'
        + '<g fill="#f4eede"><circle cx="86" cy="58" r="1.8"/><circle cx="142" cy="44" r="1.8"/><circle cx="220" cy="54" r="1.8"/><circle cx="264" cy="72" r="1.8"/></g>'
        + '<circle cx="150" cy="120" r="4" fill="#e8b45a" opacity=".9"/></svg>';
      default: return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><rect width="300" height="150" fill="#131033"/>' + s
        + '<circle cx="150" cy="75" r="30" stroke="#8b7bd8" stroke-width="1.6" fill="none" opacity=".8"/>'
        + '<path d="M150 45v-14M150 119v-12M120 75h-14M194 75h-12" stroke="#8b7bd8" stroke-width="1.6" opacity=".8"/>'
        + '<circle cx="150" cy="75" r="5" fill="#e8b45a"/></svg>';
    }
  }

  var TAG_LABEL = { planets: "Planets", constellations: "Constellations", "deep-sky": "Deep sky", observing: "Observing" };

  var ARTICLES = [
    {
      id: 0, tag: "planets", level: "Beginner", minutes: 6, date: "Nov 22, 2026",
      title: "Why Mars Is Red — and Why It Sometimes Isn't",
      excerpt: "The rust on Mars is real rust. But the colour you see at the eyepiece depends on dust storms, ice caps, and the quirks of your own retina.",
      dek: "The rust on Mars is real rust — yet what reaches your eye on any given night is a negotiation between dust, ice, and physiology.",
      byline: "By Eleanor Vance · Field notes on the planets",
      paragraphs: [
        "Mars owes its famous colour to iron oxide — the same compound as the rust on an old nail. Billions of years ago, when the planet still had liquid water and a thicker atmosphere, iron in its volcanic rock oxidised slowly, and today a fine rusted dust coats nearly everything. Global winds lift that dust into the air, scattering sunlight and tinting even the sky a butterscotch pink. When you look at Mars through a telescope you are, quite literally, looking at a rusty world wearing a rusty haze.",
        "But the red planet is not always red. At the eyepiece of a small telescope Mars often appears salmon, ochre, or even a pale peach — and occasionally bright white at one pole. The white is the polar cap, a crust of carbon-dioxide and water ice that grows through the local winter and shrinks in summer, and it is one of the easiest planetary features any amateur can verify. Darker grey-green patches, once imagined as seas and vegetation, are actually expanses of un-oxidised basaltic rock showing through where the wind has swept the dust away.",
        "There is also a trick of human vision at work. Mars is small and bright, and in average seeing its disc shimmers; your brain averages that shimmer toward orange. Experienced observers use a simple trick: stare at the planet for minutes at a time, not seconds, and let the moments of steady air accumulate. During those instants the disc sharpens and the colours separate — the cap goes white, the deserts go rust, and the dark maria turn the colour of wet slate.",
        "Watch it over a whole season and you will see the boldest transformation of all. Every two years or so Mars reaches opposition and swells to more than twice its smallest apparent size, brightening until it outshines every star and rivals Jupiter. A planet you can barely find in spring becomes, by autumn, the lantern of the night. No other world in the sky performs so dramatic a reversal."
      ],
      quote: "You are looking at a rusty world wearing a rusty haze — and once a season, the haze clears.",
      keep: "Mars is red because its surface iron literally rusted. At the eyepiece, look for the white polar cap and the dark basalt plains — and give your eye minutes, not seconds, to catch the steady moments."
    },
    {
      id: 1, tag: "constellations", level: "Beginner", minutes: 7, date: "Nov 15, 2026",
      title: "Reading Orion: The Constellation That Teaches You the Whole Sky",
      excerpt: "Three stars in a line, and from them you can find Sirius, Aldebaran, the Pleiades, and the galaxy's own spiral arm. Orion is the sky's index page.",
      dek: "Three stars in a row unlock half the winter sky. Learn to read Orion and you will never be lost overhead again.",
      byline: "By Eleanor Vance · Constellation lore",
      paragraphs: [
        "Every winter evening, the most useful pattern in the northern sky climbs above the south-eastern horizon: Orion, the hunter. What makes Orion special is not its beauty — though it is beautiful — but its geometry. The three evenly spaced stars of the belt form a natural arrow and ruler, and nearly every bright landmark of the season can be found by extending or measuring against that single line.",
        "Follow the belt down and to the left, about eight belt-lengths, and you arrive at Sirius, the brightest star in the entire night sky — a blue-white furnace barely 8.6 light-years away, close enough to be a neighbour. Follow the belt the same distance up and to the right and you reach orange Aldebaran, the fiery eye of Taurus the bull. Keep going in that direction and the line runs straight into the Pleiades, the tiny silver cluster that more people recognise than any other object except the Plough. One line, four landmarks: this is why old observers called Orion the key of the sky.",
        "The constellation rewards a closer look, too. The two shoulder stars are a study in stellar fortune: Betelgeuse, upper left, is a red supergiant so enormous that if it sat where our Sun is, its surface would reach beyond the orbit of Mars. It is near the end of its life and will someday explode as a supernova bright enough to be visible in daylight — perhaps in a hundred thousand years, perhaps, astronomers quietly admit, tomorrow. Bellatrix, on the other shoulder, is an ordinary hot blue giant, steady and unremarkable. The knee star Rigel outshines them both intrinsically: a supergiant tens of thousands of times more luminous than the Sun.",
        "Then there is the sword. Hanging from the belt are three faint vertical stars, and the middle one is not a star at all but the Orion Nebula, a glowing cloud of gas where new suns are being born this very moment. Binoculars reveal it in thirty seconds — a grey-green mist with a tight cluster of infant stars at its heart. You are looking at a stellar nursery 1,344 light-years deep into space, and finding it takes nothing but the three stars of the belt and the courage to look down."
      ],
      quote: "One line of three stars, four landmarks. Old observers called Orion the key of the sky.",
      keep: "Belt down-left reaches Sirius; belt up-right reaches Aldebaran, then the Pleiades. The sword's middle 'star' is the Orion Nebula — find it once with binoculars and you will look for it every winter for the rest of your life."
    },
    {
      id: 2, tag: "deep-sky", level: "Intermediate", minutes: 8, date: "Nov 8, 2026",
      title: "2.5 Million Years Late: Meeting the Andromeda Galaxy",
      excerpt: "The light entering your eye tonight left Andromeda when our ancestors were learning to walk upright. Here is how to find it — and what you're actually seeing.",
      dek: "The most distant object your unaided eye can reach — and the oldest light you will ever personally collect.",
      byline: "By Tomas Reyes · Deep-sky notebooks",
      interactive: "lightyear",
      paragraphs: [
        "There is a smudge of light in the autumn sky that does not belong to our galaxy. Everything else your naked eye can pick out — every star, every cluster, even the Orion Nebula — is a resident of the Milky Way, within a few thousand light-years. But the Andromeda Galaxy is 2.5 million light-years away, which means its light has been travelling toward you since the Pliocene epoch. When those photons began their journey, no human had yet existed. The light arrives tonight, at the back of your eye, 2.5 million years late.",
        "And yet it is enormous on the sky. Andromeda spans about six full moons end to end — it is simply so faint that only the bright central core usually registers. To find it, start with the great W of Cassiopeia high overhead. The right-hand V of the W points like an arrow down toward the bright star Mirach in Andromeda. From Mirach, hop up two fainter stars, then drift a finger-width to the right. What you are looking for is not a star but a small elongated thumbprint of mist, easiest to catch with your vision slightly averted — the eye's edge is far more sensitive to faint light than its centre.",
        "What exactly are you seeing? A trillion stars, at minimum twice the Milky Way's population, arranged in a spiral a quarter of a million light-years across. Their individual light blends at this distance into a single soft glow, the way a city's lights merge into one dome from an aeroplane. Through binoculars the core brightens into a distinct oval; through a small telescope at a dark site the dust lanes begin to ghost across the disc, and two companion galaxies — M32 and M110 — appear as smaller fuzzy attendants, gravitationally bound to the great spiral like pilot fish to a whale.",
        "The best part of the story is the ending. Andromeda is moving toward us at roughly 110 kilometres per second, and in about four billion years it will merge with the Milky Way in a slow gravitational waltz that will rearrange both galaxies into one vast elliptical. Night skies of that distant era — if anyone is watching — will be dominated by an enormous glowing band filling half the heavens. Tonight, though, it is still a discreet grey oval. Try the calculator below to feel what 2.5 million light-years actually means."
      ],
      quote: "When that light began its journey, no human had yet existed. It arrives tonight, at the back of your eye, 2.5 million years late.",
      keep: "Find the W of Cassiopeia, use its right half as an arrow to Mirach, hop up two stars, drift right — and use averted vision. You are looking at a trillion stars whose light left before humanity existed."
    },
    {
      id: 3, tag: "observing", level: "Beginner", minutes: 6, date: "Oct 30, 2026",
      title: "In Defence of Darkness: What Light Pollution Steals",
      excerpt: "A third of humanity can no longer see the Milky Way. The good news: it's the most reversible form of pollution ever made.",
      dek: "Light pollution is the only pollutant that vanishes the instant you stop producing it — and what it costs us is measurable in stars.",
      byline: "By Eleanor Vance · The observing life",
      paragraphs: [
        "Ask an elderly neighbour how many stars filled the sky in their childhood, then step outside your own door tonight and count. The difference is not nostalgia — it is measurement. Satellite studies show that artificial skyglow is increasing globally by roughly ten percent each year, and the Milky Way — the galaxy you live inside — is now invisible to a third of humanity, including eighty percent of Americans and most Europeans. We have built a ceiling of light between ourselves and the rest of the universe.",
        "The mechanism is embarrassingly simple. Light aimed upward or sideways from unshielded fixtures scatters off air molecules and microscopic haze, and the scattered glow drowns faint starlight exactly the way daylight does. The loss is nonlinear: under a bright urban sky you might see a few dozen stars, while the same eyes an hour's drive away can see two or three thousand, plus the granular river of the Milky Way and the faint smudge of another galaxy entirely. Nothing about your vision changed. Only the ceiling did.",
        "Amateur astronomers grade this loss with the Bortle scale, a nine-point ladder from pristine desert darkness down to the inner-city glow. It is worth measuring your own sky once — the slider above this article is a decent rehearsal — because the verdict determines everything about what equipment is worth owning and which objects are worth hunting. A Bortle 8 sky is fine for the Moon and planets, which punch through glare, but a waste of time for galaxies. A Bortle 4 sky opens nearly the entire deep-sky catalogue to a small telescope.",
        "The hopeful part — and there genuinely is one — is that light pollution is the most reversible environmental problem we have ever created. The night a badly designed streetlight is replaced with a shielded, warm-toned, properly dimmed fixture, the sky above it returns. There is no century of cleanup, no persistent chemistry. Cities that have converted, like Flagstaff in Arizona, kept their streets safely lit while giving residents back the Milky Way. The stars never went anywhere. We only need to stop shouting over them."
      ],
      quote: "The stars never went anywhere. We only need to stop shouting over them.",
      keep: "The Milky Way is invisible to a third of humanity not because of distance but because of scattered artificial light — the one pollutant that disappears the instant you switch it off. Measure your sky on the Bortle scale before buying any equipment."
    },
    {
      id: 4, tag: "constellations", level: "Beginner", minutes: 5, date: "Oct 24, 2026",
      title: "Why the Constellations Change with the Seasons",
      excerpt: "Orion owns the winter and vanishes by summer. The carousel overhead is really a window — and Earth is the thing that's moving.",
      dek: "The stars hold still. It is our sunset that travels around the sky, carrying the night window with it.",
      byline: "By Tomas Reyes · Constellation lore",
      paragraphs: [
        "Every child who notices the sky eventually asks it: where did Orion go? In January the hunter strides across the south all evening; by May he is gone entirely, and in his place the summer constellations — Scorpius, the teapot of Sagittarius, the great cross of Cygnus — take over the night. Nothing has happened to the stars. What has moved is us, and understanding exactly how makes the whole carousel suddenly obvious.",
        "Picture Earth's orbit as a racetrack with the Sun in the centre. The night sky is whatever lies on the far side of Earth from the Sun — the direction you face at midnight. In January, midnight points toward the part of space holding Orion and Taurus, so those constellations ride high all night. But Earth keeps driving along its orbit, about one degree per day, and six months later midnight points in precisely the opposite direction, toward Sagittarius and the dense star clouds of the galactic core. Orion is still there in January's direction — it's just that January's direction is now daytime sky, blotted out by the Sun.",
        "This is also why each constellation has a season of prime viewing rather than a single night. A constellation is best placed when it crosses the meridian — the north-south line overhead — around midnight, and that moment slides earlier by about four minutes each night. Over a month, two full hours accumulate; over three months, the evening sky has rotated a quarter-turn. Patient observers use this drift as a calendar: the first evening appearance of the Pleiades means autumn is coming, and the return of Orion's belt above the eastern rooftops means the year is closing down.",
        "There is one more subtlety worth owning. Not all constellations set at all. For anyone living at northern mid-latitudes, the stars circling Polaris — the Plough, Cassiopeia, the little dipper — never dip below the horizon. They are called circumpolar, the permanent residents, while Orion and Scorpius are seasonal visitors. Learn the circumpolar wheel first and you have a compass that works every clear night of your life; learn the visitors and you have a calendar that never needs winding."
      ],
      quote: "Orion is still there — it's just that his direction is now daytime sky.",
      keep: "Seasonal constellations change because midnight faces different directions as Earth orbits the Sun — the stars stay put. Circumpolar stars near Polaris never set at all: learn them first, and you own a permanent compass."
    },
    {
      id: 5, tag: "deep-sky", level: "Advanced", minutes: 9, date: "Oct 17, 2026",
      title: "What a Nebula Really Looks Like Through an Eyepiece",
      excerpt: "Photographs lie — kindly, but they lie. Before you spend on a telescope, learn what your eye will actually see: grey, subtle, and somehow better.",
      dek: "Every astrophoto you love is a composite of hours. Your retina integrates for a fifteenth of a second. Set expectations honestly and the real thing becomes more moving, not less.",
      byline: "By Tomas Reyes · Deep-sky notebooks",
      paragraphs: [
        "The single most common disappointment in amateur astronomy arrives on the first night a beginner aims a new telescope at a nebula. The photographs promised crimson clouds and teal filaments, billowing detail, a cosmic oil painting. The eyepiece delivers — at first glance — a faint grey cotton smudge. Many newcomers conclude something is wrong with their telescope or their sky. Nothing is wrong. The fault lies in a gap nobody explained: cameras and eyes do not see in the same currency.",
        "A camera sensor can collect photons for minutes or hours, piling them up until colours and faint structures emerge; modern images stack dozens of long exposures into richness no eye ever receives. Your retina, by contrast, integrates light for roughly a fifteenth of a second before resetting. Worse, the eye's colour receptors — the cone cells — are insensitive at low light levels, so below a certain brightness human vision switches to the black-and-white rod cells entirely. Nearly every deep-sky object sits below that threshold. The universe at the eyepiece is therefore rendered in shades of grey and green-grey: not because it lacks colour, but because we lack the photon budget to see it.",
        "And yet — this is the part the veterans will not stop saying — the real view is better than the photograph in every way that matters. The light triggering your rod cells left the nebula hundreds or thousands of years ago and travelled uninterrupted across space to end its journey inside your eye. No sensor mediated it; no software stretched it. And the eye, given twenty minutes of dark adaptation and the trick of averted vision, performs its own quiet miracles: filamentary edges surface in the Veil, the dark lane bisects the Lagoon, the Ring sharpens from a blur into a perfect smoke-grey donut floating exactly at focus.",
        "The practical consequences are worth memorising. Magnification is not the goal — surface brightness is, so most nebulae are best at low power. A UHC or OIII filter, which passes only the emission lines where nebulae actually shine, is worth more than any eyepiece upgrade. Aperture beats everything else, because the only currency that matters is photons per second. And patience beats aperture: observers who sit for ten minutes at the eyepiece routinely report detail that drive-by glancers swear is impossible in the same instrument."
      ],
      quote: "The universe at the eyepiece is grey not because it lacks colour, but because we lack the photon budget to see it.",
      keep: "Deep-sky objects look grey because faint light engages only the eye's black-and-white rod cells — no telescope fixes physiology. Dark-adapt twenty minutes, use averted vision, favour low power and, if you can, a UHC filter."
    },
    {
      id: 6, tag: "observing", level: "Intermediate", minutes: 7, date: "Oct 10, 2026",
      title: "Meteor Showers: How to Actually See One",
      excerpt: "The calendar says 'peak tonight!' — but the real art is in the hour, the moonlight, and where you point your feet.",
      dek: "Every shower can be spectacular or a complete blank. The difference is rarely the shower — it's the observer's homework.",
      byline: "By Eleanor Vance · The observing life",
      paragraphs: [
        "Twice a year, reliably, the astronomy news cycle repeats itself: headlines promise a meteor shower that will light up the sky, and by morning the comments fill with people who saw nothing. Both parties are describing the truth. A major shower like the Perseids or Geminids genuinely delivers a meteor every minute or two under ideal conditions — and 'ideal conditions' is a phrase doing an enormous amount of work in that sentence.",
        "Start with the hour. Meteors in a shower are debris from a comet, and Earth ploughs into the stream the way a car ploughs through rain: the front windshield catches vastly more than the rear window. Earth's front windshield is the hemisphere facing forward along its orbit — which, because of the planet's rotation, is the sky in the hours after midnight. A shower advertised at sixty meteors per hour may deliver five or six before midnight and fifty after two in the morning. The single most effective thing you can do is set an alarm instead of staying up.",
        "Then the Moon. A full moon is a floodlight that erases all but the brightest streaks, and the shower calendar collides with the lunar calendar differently every year. Before committing to a shower, check the moon phase for that night — a waning crescent that rises at 4am costs you nothing; a waxing gibbous blazing all evening costs you three-quarters of the show. Finally, darkness: you do not need a wilderness, but every step from a Bortle 7 backyard toward a Bortle 4 lane roughly doubles the visible count, because most meteors are faint, quick grey threads, not fireballs.",
        "The technique itself is anticlimactically simple. Do not look through anything — binoculars and telescopes only shrink your window on the sky. Lie flat, feet pointed roughly toward the radiant (the constellation the shower is named for), eyes roaming the whole vault forty degrees above it. Dress one level warmer than feels necessary; cold is the number one cause of abandoned vigils. Give it an unbroken hour. The first twenty minutes feel empty, the eyes adjust, the sky settles — and then, usually when you have stopped expecting it, a streak of white fire scratches itself across the dark and the whole long cold hour retroactively becomes worth it."
      ],
      quote: "The first twenty minutes feel empty — and then a streak of white fire retroactively makes the whole cold hour worth it.",
      keep: "After midnight beats before midnight, always. Check the moon phase before committing, lie flat with naked eyes, dress far too warmly, and commit to one unbroken hour."
    },
    {
      id: 7, tag: "planets", level: "Advanced", minutes: 8, date: "Oct 3, 2026",
      title: "The Moons of Jupiter in an Hour a Night",
      excerpt: "Four dots of light rearranging nightly around a striped planet — the same sight that dethroned Earth's centrality in 1610, visible from your driveway.",
      dek: "Galileo needed a month of sketches to overturn cosmology. You can reproduce his evidence in four evenings with binoculars.",
      byline: "By Tomas Reyes · Field notes on the planets",
      interactive: "planetsize",
      paragraphs: [
        "On a January night in 1610, Galileo pointed his new telescope at Jupiter and noticed three small stars in a line with the planet — two to the east, one to the west. Nothing about that seemed remarkable until he looked again the following night and found they had moved: all three now stood on the west side. Stars do not do that. Over the following weeks he tracked four such points as they shuttled back and forth, occasionally vanishing and reappearing, and drew the conclusion that shook Europe: here were bodies orbiting something other than the Earth. The universe, demonstrably, did not revolve around us.",
        "What makes this the finest observing project in amateur astronomy is that the whole experiment is repeatable from a driveway with any pair of binoculars braced against a fence post. Io, Europa, Ganymede and Callisto orbit Jupiter in 1.8, 3.6, 7.2 and 16.7 days respectively — fast enough that their arrangement visibly changes over a single evening and is never twice the same. Sketch their positions at 9pm, look again at midnight, and at least one moon will have shifted measurably closer or farther from the planet's limb. It is a clockwork orrery performed live at full scale.",
        "The four moons reward attention individually. Io, innermost, is a sulphurous yellow and the most volcanically violent body in the solar system, resurfacing itself constantly. Europa hides a global salt-water ocean beneath a cracked ice shell and is currently the most promising address in the solar system for alien microbial life. Ganymede is larger than the planet Mercury — the biggest moon anywhere — and Callisto, outermost, is an ancient frozen relic whose surface has sat almost unchanged for four billion years, the oldest landscape you will ever personally see.",
        "Give the project an hour a night for a week and deeper phenomena arrive. You will catch a moon disappearing mid-watch as Jupiter's shadow swallows it, or watch one emerge from behind the limb, materialising out of nothing a full planet-width from the disc. During mutual season the moons occasionally eclipse each other. None of this requires magnification beyond a small telescope's grasp — only the patience Galileo had. Try the comparison below to feel the scale of what you are tracking, and then go see the thing itself."
      ],
      quote: "Stars do not do that. Here were bodies orbiting something other than the Earth.",
      keep: "Jupiter's four Galilean moons visibly rearrange in a single evening — binoculars suffice. Watch one vanish into the planet's shadow or reappear at the limb, and you have reproduced the observation that ended geocentrism."
    }
  ];

  /* ================================================================
     ARTICLE GRID + FILTERING
     ================================================================ */
  var grid = $("#grid");
  var emptyEl = $("#empty");
  var state = { tag: "all", level: "all", q: "" };

  function articleCard(a, idx) {
    var el = document.createElement("article");
    el.className = "card";
    el.style.animationDelay = (idx * 55) + "ms";
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "Read: " + a.title);
    el.innerHTML =
      '<div class="card-cover" aria-hidden="true">' + cover(a.id) + '</div>' +
      '<div class="card-body">' +
        '<div class="card-meta"><span class="tag-pill tag-' + a.tag + '">' + TAG_LABEL[a.tag] + '</span>' +
        '<span class="level-pill">' + a.level + '</span></div>' +
        '<h3>' + a.title + '</h3>' +
        '<p class="card-excerpt">' + a.excerpt + '</p>' +
        '<div class="card-foot"><span>' + a.date + ' · ' + a.minutes + ' min read</span><span class="card-arrow" aria-hidden="true">→</span></div>' +
      '</div>';
    function openIt() { openReader(a, el); }
    el.addEventListener("click", openIt);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openIt(); }
    });
    return el;
  }

  function renderGrid() {
    var q = state.q.trim().toLowerCase();
    var matches = ARTICLES.filter(function (a) {
      if (state.tag !== "all" && a.tag !== state.tag) return false;
      if (state.level !== "all" && a.level !== state.level) return false;
      if (q) {
        var hay = (a.title + " " + a.excerpt + " " + TAG_LABEL[a.tag] + " " + a.level + " " + a.dek).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    grid.innerHTML = "";
    matches.forEach(function (a, i) { grid.appendChild(articleCard(a, i)); });
    emptyEl.hidden = matches.length > 0;
    grid.hidden = matches.length === 0;
  }

  // chips
  $$("#chips .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      $$("#chips .chip").forEach(function (c) {
        c.classList.toggle("on", c === chip);
        c.setAttribute("aria-selected", String(c === chip));
      });
      state.tag = chip.dataset.tag;
      renderGrid();
    });
  });

  // difficulty
  $("#levelSelect").addEventListener("change", function (e) {
    state.level = e.target.value;
    renderGrid();
  });

  // search with 180ms debounce
  var searchInput = $("#searchInput");
  var clearSearch = $("#clearSearch");
  var debounceTimer = null;
  searchInput.addEventListener("input", function () {
    clearSearch.hidden = !searchInput.value;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      state.q = searchInput.value;
      renderGrid();
    }, 180);
  });
  clearSearch.addEventListener("click", function () {
    searchInput.value = "";
    clearSearch.hidden = true;
    state.q = "";
    renderGrid();
    searchInput.focus();
  });

  $("#resetFilters").addEventListener("click", function () {
    state.tag = "all"; state.level = "all"; state.q = "";
    searchInput.value = ""; clearSearch.hidden = true;
    $("#levelSelect").value = "all";
    $$("#chips .chip").forEach(function (c, i) {
      c.classList.toggle("on", i === 0);
      c.setAttribute("aria-selected", String(i === 0));
    });
    renderGrid();
  });

  // footer filter links
  $$(".foot-col a[data-filter]").forEach(function (a) {
    a.addEventListener("click", function () {
      var tag = a.dataset.filter;
      $$("#chips .chip").forEach(function (c) {
        var on = c.dataset.tag === tag;
        c.classList.toggle("on", on);
        c.setAttribute("aria-selected", String(on));
      });
      state.tag = tag;
      renderGrid();
    });
  });

  renderGrid();

  /* ================================================================
     READER DRAWER
     ================================================================ */
  var reader = $("#reader");
  var panel = $(".reader-panel");
  var readerBody = $("#readerBody");
  var progressBar = $("#readerProgress");
  var lastTrigger = null;

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }

  function interactiveHtml(kind) {
    if (kind === "lightyear") {
      return '<div class="mini-lab" data-lab="lightyear">' +
        '<p class="mini-lab-title">Try it yourself · the distance converter</p>' +
        '<p class="mini-lab-sub">Type any distance in light-years. The converter shows how far the light actually travelled — and how long ago it left.</p>' +
        '<div class="ly-row">' +
          '<input type="number" id="lyInput" value="2.5" min="0.001" step="0.1" aria-label="Distance in millions of light-years">' +
          '<select id="lyUnit" aria-label="Unit"><option value="1000000" selected>million light-years</option><option value="1">light-years</option><option value="1000">thousand light-years</option></select>' +
        '</div>' +
        '<div class="ly-out" id="lyOut" role="status"></div>' +
      '</div>';
    }
    return '<div class="mini-lab" data-lab="planetsize">' +
      '<p class="mini-lab-title">Try it yourself · the scale of things</p>' +
      '<p class="mini-lab-sub">Slide between the worlds of this essay and see how small the large really is. Earth is the violet ball; the comparison world is amber.</p>' +
      '<div class="ps-stage"><div class="ps-planet ps-b"><span class="ps-ball" id="psBallB"></span><span class="ps-name" id="psNameB">Earth</span></div>' +
      '<div class="ps-planet ps-a"><span class="ps-ball" id="psBallA"></span><span class="ps-name" id="psNameA">Earth</span></div></div>' +
      '<div class="ps-ctrl"><label for="psSlider">Compare with</label>' +
      '<input type="range" id="psSlider" min="0" max="3" step="1" value="0" aria-label="Choose comparison world"></div>' +
      '<p class="ps-read" id="psRead" role="status"></p>' +
    '</div>';
  }

  function wireLightyear(root) {
    var input = $("#lyInput", root);
    var unit = $("#lyUnit", root);
    var out = $("#lyOut", root);
    var KM_PER_LY = 9.4607e12;
    function fmt(n) {
      if (n >= 1e15) return (n / 1e15).toFixed(2) + " quadrillion";
      if (n >= 1e12) return (n / 1e12).toFixed(2) + " trillion";
      if (n >= 1e9) return (n / 1e9).toFixed(1) + " billion";
      return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
    }
    function update() {
      var v = parseFloat(input.value);
      if (!(v > 0)) { out.innerHTML = "Enter a positive distance."; return; }
      var ly = v * parseFloat(unit.value);
      var km = ly * KM_PER_LY;
      var years = ly >= 1e6 ? (ly / 1e6).toFixed(2) + " million" : ly.toLocaleString("en-US", { maximumFractionDigits: 1 });
      var earths = km / 40075;
      out.innerHTML = "That light has travelled <b>" + fmt(Math.round(km)) + " km</b> — about <b>" + fmt(Math.round(earths)) + "</b> trips around Earth's equator — and it left its source <b>" + years + " years ago</b>."
        + "<small>A beam of light could circle the Earth 7.5 times in a single second. Distances like this are why astronomers gave up kilometres entirely.</small>";
    }
    input.addEventListener("input", update);
    unit.addEventListener("change", update);
    update();
  }

  function wirePlanetsize(root) {
    var worlds = [
      { name: "the Moon", dia: 3474, note: "The Moon is barely a quarter of Earth's width — yet it stabilises our entire axis." },
      { name: "Ganymede", dia: 5268, note: "Ganymede is larger than Mercury, though only 41% of Earth's width. The biggest moon in the solar system." },
      { name: "Mars", dia: 6779, note: "Mars is just over half an Earth — all its rusted deserts in a world you could fit twice inside our own." },
      { name: "Jupiter", dia: 139820, note: "Jupiter is eleven Earths wide. Every moon of this essay is a speck beside it — which is exactly why they make such a clean clock." }
    ];
    var EARTH = 12742;
    var slider = $("#psSlider", root);
    var ballA = $("#psBallA", root);
    var nameA = $("#psNameA", root);
    var ballB = $("#psBallB", root);
    var read = $("#psRead", root);
    var BASE = 104; // px for earth
    function update() {
      var w = worlds[parseInt(slider.value, 10)];
      var ratio = w.dia / EARTH;
      var a = Math.max(8, Math.round(BASE * ratio));
      if (a > 118) a = 118;
      ballA.style.width = a + "px"; ballA.style.height = a + "px";
      ballB.style.width = BASE + "px"; ballB.style.height = BASE + "px";
      nameA.textContent = w.name;
      read.innerHTML = "<b>" + w.name + "</b> · diameter " + w.dia.toLocaleString("en-US") + " km vs Earth's 12,742 km. " + w.note;
    }
    slider.addEventListener("input", update);
    update();
  }

  function openReader(a, trigger) {
    lastTrigger = trigger || null;
    var html =
      '<div class="rb-meta"><span class="tag-pill tag-' + a.tag + '">' + TAG_LABEL[a.tag] + '</span>' +
      '<span class="level-pill">' + a.level + '</span><span>·</span><span>' + a.date + '</span><span>·</span><span>' + a.minutes + ' min read</span></div>' +
      '<h1 id="readerTitle">' + esc(a.title) + '</h1>' +
      '<p class="rb-dek">' + esc(a.dek) + '</p>' +
      '<p class="rb-byline">' + esc(a.byline) + '</p>' +
      '<div class="rb-body">';
    a.paragraphs.forEach(function (p, i) {
      html += "<p>" + esc(p) + "</p>";
      if (i === 1) html += '<blockquote class="rb-quote">' + esc(a.quote) + "</blockquote>";
      if (i === 2 && a.interactive) html += interactiveHtml(a.interactive);
    });
    html += '<div class="rb-keep"><b>Keep this</b>' + esc(a.keep) + "</div></div>";
    readerBody.innerHTML = html;

    var lab = $(".mini-lab", readerBody);
    if (lab) {
      if (lab.dataset.lab === "lightyear") wireLightyear(readerBody);
      else wirePlanetsize(readerBody);
    }

    reader.hidden = false;
    document.body.classList.add("locked");
    panel.scrollTop = 0;
    progressBar.style.width = "0";
    $(".reader-close").focus();
  }

  function closeReader() {
    reader.hidden = true;
    document.body.classList.remove("locked");
    if (lastTrigger) { lastTrigger.focus(); lastTrigger = null; }
  }

  panel.addEventListener("scroll", function () {
    var max = panel.scrollHeight - panel.clientHeight;
    progressBar.style.width = (max > 0 ? (panel.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  $$("[data-close]").forEach(function (el) {
    el.addEventListener("click", closeReader);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !reader.hidden) closeReader();
  });
  // keep focus inside the open drawer
  panel.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    var focusables = $$("button, input, select, [tabindex]", panel).filter(function (el) {
      return !el.disabled && el.offsetParent !== null;
    });
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ================================================================
     BORTLE SCALE INTERACTIVE SKY
     ================================================================ */
  var BORTLE = [
    { name: "Excellent dark-sky site", limit: "limiting magnitude 7.6–8.0", advice: "The zodiacal light casts shadows; the Milky Way is so bright it reads as a storm cloud. M33 is a naked-eye object. This is the sky every human saw until 1880.", frac: 1.0, mw: 1.0, lp: 0.0, cap: "Class 1 · the ancestral sky" },
    { name: "Typical true dark site", limit: "limiting magnitude 7.1–7.5", advice: "Airglow visible along the horizon, but the galactic core shows structure and dark lanes. Clouds appear only as black holes in the starfield.", frac: 0.86, mw: 0.88, lp: 0.04, cap: "Class 2 · true darkness" },
    { name: "Rural sky", limit: "limiting magnitude 6.6–7.0", advice: "Some light pollution on the horizon, but the Milky Way is still impressive overhead. Faint globular clusters are easy in binoculars.", frac: 0.7, mw: 0.72, lp: 0.1, cap: "Class 3 · rural sky" },
    { name: "Rural / suburban transition", limit: "limiting magnitude 6.1–6.5", advice: "The Milky Way is visible but washed out; light domes mark every nearby town. This is where most weekend observing actually happens — and it is still good.", frac: 0.55, mw: 0.52, lp: 0.2, cap: "Class 4 · the weekend sky" },
    { name: "Suburban sky", limit: "limiting magnitude 5.6–6.0", advice: "The Milky Way is only a weak suggestion at the zenith on the best nights. Deep-sky hunting means star-hopping to fuzzies; the planets are unaffected and excellent.", frac: 0.4, mw: 0.3, lp: 0.34, cap: "Class 5 · suburban sky" },
    { name: "Bright suburban sky", limit: "limiting magnitude 5.1–5.5", advice: "The Milky Way appears only near the zenith on moonless nights. M31 is a binocular object, barely. A small telescope still earns its keep on clusters and double stars.", frac: 0.28, mw: 0.16, lp: 0.48, cap: "Class 6 · bright suburb" },
    { name: "Suburban / urban transition", limit: "limiting magnitude 4.6–5.0", advice: "The entire sky has a grey-white cast. The Milky Way is invisible. Observe the Moon, planets, double stars and the brightest clusters — all still genuinely rewarding.", frac: 0.19, mw: 0.06, lp: 0.62, cap: "Class 7 · the glow sets in" },
    { name: "City sky", limit: "limiting magnitude 4.1–4.5", advice: "The sky glows orange; you can read headlines by it. M31 and the Beehive are difficult even with a telescope. The Moon and planets remain, as do bright double stars.", frac: 0.11, mw: 0.0, lp: 0.78, cap: "Class 8 · city sky" },
    { name: "Inner-city sky", limit: "limiting magnitude below 4.0", advice: "The whole sky is brightly lit. Perhaps a few hundred stars total. But even here the planets perform nightly — and a train ticket reaches class 4. The sky is still yours; it just requires travel.", frac: 0.05, mw: 0.0, lp: 0.95, cap: "Class 9 · inner city" }
  ];

  var canvas = $("#skyCanvas");
  var ctx = canvas.getContext("2d");
  var skyStars = [];
  (function seedStars() {
    var seed = 1234567;
    function rnd() {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    }
    for (var i = 0; i < 700; i++) {
      var r = rnd();
      skyStars.push({
        x: rnd(), y: Math.pow(rnd(), 1.25),
        mag: r < 0.12 ? rnd() * 2 : 2 + rnd() * 4.5, // 0-2 bright few, 2-6.5 faint many
        warm: rnd() < 0.18
      });
    }
  })();

  function drawSky(cls) {
    var w = canvas.width, h = canvas.height;
    var d = BORTLE[cls - 1];
    // base sky gradient: black at 1, murky orange-brown at 9
    var topC = "rgb(" + Math.round(2 + d.lp * 34) + "," + Math.round(3 + d.lp * 20) + "," + Math.round(10 + d.lp * 8) + ")";
    var botC = "rgb(" + Math.round(4 + d.lp * 90) + "," + Math.round(6 + d.lp * 52) + "," + Math.round(16 + d.lp * 26) + ")";
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, topC);
    g.addColorStop(1, botC);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // stars: visibility threshold by magnitude and Bortle fraction
    var magLimit = 4.0 + (d.frac * 4.0); // class9 ≈ 4.2, class1 ≈ 8ish
    skyStars.forEach(function (s) {
      if (s.mag > magLimit) return;
      var depth = 1 - (s.mag / Math.max(magLimit, 1));
      var bright = Math.min(1, (magLimit - s.mag) / magLimit + 0.35);
      var alpha = (0.25 + bright * 0.75) * (1 - d.lp * 0.55);
      if (s.y > 0.75) alpha *= (1 - d.lp * 0.9); // horizon extinction
      var size = s.mag < 1.5 ? 1.9 : s.mag < 3 ? 1.4 : 1;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, size, 0, Math.PI * 2);
      ctx.fillStyle = s.warm ? "rgba(255,224,170," + alpha.toFixed(3) + ")" : "rgba(244,244,255," + alpha.toFixed(3) + ")";
      ctx.fill();
    });
    $("#mwBand").style.opacity = d.mw.toFixed(2);
    $("#lpGlow").style.opacity = d.lp.toFixed(2);
    $("#skyCaption").textContent = d.cap;
  }

  function sizeCanvas() {
    var rect = canvas.parentElement.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    var cls = parseInt($("#bortleSlider").value, 10);
    drawSky(cls);
  }

  var bortleMarks = $("#bortleMarks");
  for (var bm = 0; bm < 9; bm++) {
    (function (n) {
      var b = document.createElement("button");
      b.textContent = String(n + 1);
      b.setAttribute("aria-label", "Bortle class " + (n + 1));
      b.addEventListener("click", function () {
        $("#bortleSlider").value = String(n + 1);
        setBortle(n + 1);
      });
      bortleMarks.appendChild(b);
    })(bm);
  }

  function setBortle(cls) {
    var d = BORTLE[cls - 1];
    $("#bortleNum").textContent = String(cls);
    $("#bortleName").textContent = d.name;
    $("#bortleLimit").textContent = d.limit;
    $("#bortleAdvice").textContent = d.advice;
    $$("button", bortleMarks).forEach(function (b, i) {
      b.classList.toggle("on", i === cls - 1);
    });
    sizeCanvas();
    drawSky(cls);
  }

  $("#bortleSlider").addEventListener("input", function (e) {
    setBortle(parseInt(e.target.value, 10));
  });

  var resizeT = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(sizeCanvas, 150);
  });
  setBortle(4);

  /* ================================================================
     QUIZ
     ================================================================ */
  var QUIZ = [
    {
      q: "You are trying to spot a very faint galaxy. Where should you actually point your eye?",
      opts: ["Directly at it — the centre of vision is sharpest", "Slightly off to one side — averted vision", "Just below it, while squinting hard"],
      correct: 1,
      why: "Exactly right. The centre of the retina is packed with colour cones but few of the light-sensitive rods. Looking slightly beside the target lands its light on the rod-rich zone — faint objects can brighten dramatically."
    },
    {
      q: "The best time to watch a major meteor shower is usually…",
      opts: ["Right after sunset, before it gets cold", "Around midnight exactly", "In the small hours before dawn"],
      correct: 2,
      why: "Correct — after midnight your side of Earth faces forward along its orbit, like the car's front windshield hitting the rain. Rates can multiply several-fold after 2am."
    },
    {
      q: "Why do deep-sky objects look grey at the eyepiece even though photographs show vivid colour?",
      opts: ["The telescope optics drain the colour", "Faint light only triggers the eye's black-and-white rod cells", "Photographs are always artificially colourized"],
      correct: 1,
      why: "Right — the eye's colour cones switch off in dim light, leaving rods that see only brightness. Cameras accumulate photons for minutes; your retina resets fifteen times a second."
    }
  ];

  var quizAnswered = 0;
  var quizCorrectCount = 0;

  function buildQuiz() {
    quizAnswered = 0;
    quizCorrectCount = 0;
    $("#quizScore").hidden = true;
    $("#quizCount").textContent = "0 of 3 answered";
    $("#quizBar").style.width = "0";
    var wrap = $("#quizQuestions");
    wrap.innerHTML = "";
    QUIZ.forEach(function (item, qi) {
      var qd = document.createElement("div");
      qd.className = "qq";
      var letters = ["A", "B", "C"];
      var html = '<p class="qq-q">' + (qi + 1) + ". " + item.q + "</p><div class='qq-opts'>";
      item.opts.forEach(function (opt, oi) {
        html += '<button class="qq-opt" data-q="' + qi + '" data-o="' + oi + '"><span class="key" aria-hidden="true">' + letters[oi] + "</span>" + opt + "</button>";
      });
      html += "</div>";
      qd.innerHTML = html;
      wrap.appendChild(qd);
    });
    $$(".qq-opt", wrap).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qi = parseInt(btn.dataset.q, 10);
        var oi = parseInt(btn.dataset.o, 10);
        var item = QUIZ[qi];
        var qd = btn.closest(".qq");
        if ($(".qq-explain", qd)) return; // already answered
        var opts = $$(".qq-opt", qd);
        opts.forEach(function (o, i) {
          o.disabled = true;
          if (i === item.correct) o.classList.add("correct");
          else if (i === oi) o.classList.add("wrong");
          else o.classList.add("dim");
        });
        var good = oi === item.correct;
        if (good) quizCorrectCount++;
        quizAnswered++;
        $("#quizCount").textContent = quizAnswered + " of 3 answered";
        $("#quizBar").style.width = (quizAnswered / 3 * 100) + "%";
        var ex = document.createElement("div");
        ex.className = "qq-explain" + (good ? "" : " bad");
        ex.innerHTML = "<b>" + (good ? "Exactly right." : "Not quite.") + "</b> " + item.why;
        qd.appendChild(ex);
        if (quizAnswered === 3) {
          var score = $("#quizScore");
          score.hidden = false;
          $("#qsNum").textContent = quizCorrectCount + " / 3";
          $("#qsVerdict").textContent =
            quizCorrectCount === 3 ? "Observatory-grade. You may proceed directly to the eyepiece." :
            quizCorrectCount === 2 ? "Solid sky-craft — one more clear night and you're fluent." :
            "The sky forgives beginners. Read the essays above and come back.";
        }
      });
    });
  }
  $("#quizRetry").addEventListener("click", buildQuiz);
  buildQuiz();

  /* ================================================================
     FORMS
     ================================================================ */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function wireForm(formId, inputId, msgId, successId, successMsg) {
    var form = $(formId), input = $(inputId), msg = $(msgId);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) {
        msg.textContent = "An email address is required — the sky cannot be posted.";
        msg.classList.remove("ok");
        input.classList.add("err");
        input.focus();
        return;
      }
      if (!EMAIL_RE.test(v)) {
        msg.textContent = "That doesn't look like a complete address — check for typos.";
        msg.classList.remove("ok");
        input.classList.add("err");
        input.focus();
        return;
      }
      input.classList.remove("err");
      msg.textContent = "";
      input.value = "";
      if (successId) {
        form.hidden = true;
        $(successId).hidden = false;
      }
      toast(successMsg);
    });
    input.addEventListener("input", function () {
      if (input.classList.contains("err") && EMAIL_RE.test(input.value.trim())) {
        input.classList.remove("err");
        msg.textContent = "";
      }
    });
  }

  wireForm("#heroForm", "#heroEmail", "#heroMsg", null, "Subscribed — the next sky briefing arrives Sunday.");
  wireForm("#nlForm", "#nlEmail", "#nlMsg", "#nlSuccess", "You're on the list. Clear skies until then.");
})();
