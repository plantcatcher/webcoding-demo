/* ============================================================
   QuickReel — pure-CSS short-video feed demo
   ============================================================ */
"use strict";

/* ---------------- clip data (all fiction) ---------------- */
const CLIPS = [
  {
    id: "city",
    scene: "city",
    dur: 12,
    handle: "@neon.nadia",
    verified: true,
    caption: "POV: the city starts raining in ultraviolet and you forgot your umbrella on purpose 🌧️",
    tags: ["#cssrain", "#nightdrive"],
    music: "Midnight Voltage — Cassette Mirage",
    likes: 128400, comments: 862, shares: 3102, avatar: "🌃",
  },
  {
    id: "sea",
    scene: "sea",
    dur: 14,
    handle: "@deepdrift.dex",
    verified: false,
    caption: "day 41 of the jellyfish drift. they have accepted me as one of their own 🪼",
    tags: ["#deepsea", "#slowliving"],
    music: "Pressure Bloom — Saline Hearts",
    likes: 84200, comments: 1240, shares: 998, avatar: "🐠",
  },
  {
    id: "bounce",
    scene: "bounce",
    dur: 10,
    handle: "@courtvision",
    verified: true,
    caption: "practicing my zero-gravity free throw. the ball never lands. neither do i. 🏀",
    tags: ["#neoncourt", "#looplife"],
    music: "Backboard Hymn — Volt Couture",
    likes: 210800, comments: 1902, shares: 12400, avatar: "🏀",
  },
  {
    id: "space",
    scene: "space",
    dur: 13,
    handle: "@orbital.ode",
    verified: false,
    caption: "folded this rocket out of one sheet of starlight. no tape. no regrets. 🚀",
    tags: ["#origami", "#spacetravel"],
    music: "Apogee Lullaby — Paper Satellites",
    likes: 56000, comments: 430, shares: 720, avatar: "🪐",
  },
  {
    id: "disco",
    scene: "disco",
    dur: 11,
    handle: "@snackattack.sam",
    verified: true,
    caption: "the fridge light turned into a disco ball at 3am and everyone showed up 🍩🕺",
    tags: ["#snackdisco", "#midnightclub"],
    music: "Glazed & Confused — The Pantry Section",
    likes: 342100, comments: 4100, shares: 28900, avatar: "🍩",
  },
  {
    id: "bloom",
    scene: "bloom",
    dur: 15,
    handle: "@firefly.fields",
    verified: false,
    caption: "the garden only blooms after midnight. set an alarm. bring quiet shoes. 🌸",
    tags: ["#nightgarden", "#botanytok"],
    music: "Pollen Static — Greenroom Echoes",
    likes: 97800, comments: 640, shares: 1330, avatar: "🌿",
  },
  {
    id: "runner",
    scene: "runner",
    dur: 9,
    handle: "@pixel.pacer",
    verified: false,
    caption: "new personal best. the wifi went down in the vaporwave dimension again 🦖",
    tags: ["#nointernet", "#retrowave"],
    music: "8-Bit Mirage — Chrome Dunes",
    likes: 150300, comments: 2210, shares: 8800, avatar: "🕹️",
  },
  {
    id: "lofi",
    scene: "lofi",
    dur: 16,
    handle: "@windowlight",
    verified: true,
    caption: "rain on the glass, cat on the rug, tea going cold because the moment is warmer ☕",
    tags: ["#lofi", "#cozycore"],
    music: "Sill Weather — Hushed Parade",
    likes: 412700, comments: 6800, shares: 41200, avatar: "☕",
  },
];

/* small seeded comment pools */
const SEED_COMMENTS = [
  [
    ["glitch.gardener", "🌱", "how is this not a video file. HOW"],
    ["moss.and.modems", "💾", "been staring at the raindrops for six minutes"],
    ["lowfi.luna", "🌙", "this loop lives in my head rent free now"],
  ],
  [
    ["brine.time", "🧂", "the jellyfish union thanks you for your service"],
    ["kelp.me.maybe", "🌊", "day 42: they elect you ambassador"],
    ["static.seashell", "🐚", "the bubbles are doing choreography i swear"],
  ],
  [
    ["alley.oops", "🙃", "the squeak of those shoes is a css animation too probably"],
    ["net.worthless", "🥅", "ball is literally never landing and i'm not mad"],
  ],
  [
    ["paper.machete", "✂️", "folding a rocket rn. wish me luck"],
    ["gravitys.cousin", "🍎", "the comet timing is *chef's kiss*"],
    ["crater.critic", "🌑", "4/5 stars. docking one because i can't live there"],
  ],
  [
    ["crumb.courier", "🍪", "the pretzel is carrying the whole routine"],
    ["disco.nap", "😴", "3am fridge club membership confirmed"],
    ["syrup.sermon", "🍯", "the floor tiles deserve their own account"],
  ],
  [
    ["fern.gully", "🌿", "i watered my screen just in case"],
    ["moth.er_of_dragons", "🦋", "the fireflies are elite level pixels"],
  ],
  [
    ["dial.up.dan", "📠", "speedrunners hate this one simple loop"],
    ["cache.cowboy", "🤠", "jumped at the exact same time as the dino. we're bonded now"],
    ["modem.mood", "📡", "vaporwave dimension wifi is always like this"],
  ],
  [
    ["steep.and.repeat", "🍵", "the steam curl animation is illegal levels of cozy"],
    ["nap.enthusiast", "💤", "the cat breathes. i breathe. we sync"],
    ["curtain.call", "🎭", "i can hear this video and it has no audio"],
  ],
];

const rnd = (min, max) => min + Math.random() * (max - min);
const ri = (min, max) => Math.floor(rnd(min, max + 1));

/* ---------------- scene factories ---------------- */
function sceneCity() {
  const drops = Array.from({ length: 38 }, () =>
    `<i style="left:${rnd(0, 100)}%;height:${ri(38, 74)}px;animation-duration:${rnd(0.7, 1.5)}s;animation-delay:-${rnd(0, 1.5)}s"></i>`).join("");
  const back = Array.from({ length: 7 }, () =>
    `<i style="height:${ri(55, 100)}%"></i>`).join("");
  const front = Array.from({ length: 6 }, () =>
    `<i style="height:${ri(48, 96)}%"></i>`).join("");
  return `<div class="scene scene-city">
    <div class="city-skyglow"></div><div class="city-moon"></div>
    <div class="city-bolt">⚡</div>
    <div class="city-rain">${drops}</div>
    <div class="city-back">${back}</div>
    <div class="city-front">${front}</div>
    <div class="city-puddle"></div>
  </div>`;
}

function sceneSea() {
  const rays = Array.from({ length: 4 }, (_, n) =>
    `<i style="left:${12 + n * 22}%;animation-duration:${rnd(6, 10)}s;animation-delay:-${rnd(0, 4)}s;width:${ri(46, 90)}px"></i>`).join("");
  const bubbles = Array.from({ length: 16 }, () => {
    const s = ri(5, 16);
    return `<i class="sea-bubble" style="left:${rnd(4, 94)}%;width:${s}px;height:${s}px;animation-duration:${rnd(4, 9)}s;animation-delay:-${rnd(0, 8)}s"></i>`;
  }).join("");
  const jellies = [
    ["🪼", "top:32%;left:16%;font-size:52px", 0],
    ["🪼", "top:48%;left:58%;font-size:38px", 2.5],
    ["🪼", "top:22%;left:70%;font-size:30px", 4.5],
  ].map(([e, pos, d]) => `<i class="sea-jelly" style="${pos};animation-delay:-${d}s">${e}</i>`).join("");
  const fish = [
    ["🐟", "top:38%", 0], ["🐠", "top:62%", 4], ["🐡", "top:52%", 8],
  ].map(([e, pos, d]) => `<i class="sea-fish" style="${pos};animation-delay:-${d}s">${e}</i>`).join("");
  const weeds = ["🌿", "🌱", "🌿"].map((e, n) =>
    `<i class="sea-weed" style="left:${14 + n * 30}%;animation-duration:${rnd(4, 6)}s;animation-delay:-${n}s;font-size:${ri(38, 52)}px">${e}</i>`).join("");
  return `<div class="scene scene-sea">
    <div class="sea-rays">${rays}</div>${jellies}${fish}${weeds}${bubbles}
  </div>`;
}

function sceneBounce() {
  const sparks = Array.from({ length: 5 }, (_, n) =>
    `<i class="court-spark" style="left:${42 + n * 4}%;bottom:26%;--sx:${ri(-46, 46)}px;animation-delay:${rnd(0, 0.2)}s">✨</i>`).join("");
  return `<div class="scene scene-bounce">
    <div class="court-floor"></div>
    <div class="hoop-board"></div><div class="hoop-ring"></div><div class="hoop-net"></div>
    <div class="ball-shadow"></div><div class="bounce-ball"></div>${sparks}
  </div>`;
}

function sceneSpace() {
  const stars = Array.from({ length: 44 }, () =>
    `<i style="left:${rnd(0, 100)}%;top:${rnd(0, 100)}%;animation-duration:${rnd(1.4, 3.6)}s;animation-delay:-${rnd(0, 3)}s;transform:scale(${rnd(0.5, 1.4)})"></i>`).join("");
  return `<div class="scene scene-space">
    <div class="space-stars">${stars}</div>
    <div class="space-comet"></div>
    <div class="space-ring"></div><div class="space-planet"></div>
    <div class="space-ufo">🛸</div>
    <div class="space-exhaust"></div><div class="space-rocket">🚀</div>
  </div>`;
}

function sceneDisco() {
  const palette = ["#ff4d8d", "#d8ff3e", "#3ee6ff", "#7c5cff", "#ffd93e", "#ff8a3e"];
  const tiles = Array.from({ length: 24 }, (_, n) =>
    `<i style="background:${palette[n % 6]};animation-delay:${(n % 6) * 0.27 + Math.floor(n / 6) * 0.13}s;box-shadow:0 0 12px ${palette[n % 6]}"></i>`).join("");
  const beams = [
    ["left:8%", "#ff4d8d", 0], ["left:38%", "#3ee6ff", 1.4], ["left:66%", "#d8ff3e", 2.6],
  ].map(([pos, c, d]) => `<i class="disco-beam" style="${pos};background:linear-gradient(${c}, transparent 80%);animation-delay:-${d}s"></i>`).join("");
  const dancers = [
    ["🍩", "left:12%", 0], ["🍕", "left:36%", 0.35], ["🥨", "left:60%", 0.7], ["🧁", "left:82%", 0.15],
  ].map(([e, pos, d]) => `<i class="disco-dancer" style="${pos};animation-delay:-${d}s">${e}</i>`).join("");
  const notes = Array.from({ length: 5 }, (_, n) =>
    `<i class="disco-note" style="left:${rnd(10, 84)}%;top:${rnd(30, 55)}%;animation-delay:-${rnd(0, 3)}s">${n % 2 ? "🎵" : "🎶"}</i>`).join("");
  return `<div class="scene scene-disco">
    ${beams}<div class="disco-strut"></div><div class="disco-ball"></div>
    <div class="disco-floor">${tiles}</div>${dancers}${notes}
  </div>`;
}

function sceneBloom() {
  function flower(x, scale, petals, petalColor, delay) {
    const ps = Array.from({ length: petals }, (_, n) =>
      `<i class="petal" style="transform:rotate(${(360 / petals) * n}deg);background:linear-gradient(${petalColor}, ${petalColor}cc);color:${petalColor}"></i>`).join("");
    return `<div class="flower" style="left:${x}%;transform:scale(${scale});animation-delay:-${delay}s">
      <div class="stem"></div><div class="leaf l1"></div><div class="leaf l2"></div>
      <div class="bloom-head">${ps}<i class="bloom-core"></i></div>
    </div>`;
  }
  const fireflies = Array.from({ length: 12 }, () =>
    `<i class="bloom-firefly" style="left:${rnd(6, 92)}%;top:${rnd(14, 68)}%;animation-duration:${rnd(3, 7)}s;animation-delay:-${rnd(0, 5)}s"></i>`).join("");
  const dew = Array.from({ length: 7 }, () =>
    `<i class="bloom-dew" style="left:${rnd(6, 92)}%;animation-delay:-${rnd(0, 2.4)}s"></i>`).join("");
  return `<div class="scene scene-bloom">
    ${fireflies}
    ${flower(18, 0.82, 7, "#ff4d8d", 0)}
    ${flower(44, 1.1, 8, "#7c5cff", 1.2)}
    ${flower(70, 0.95, 7, "#3ee6ff", 2.1)}
    ${dew}<div class="bloom-mist"></div>
  </div>`;
}

function sceneRunner() {
  const stars = Array.from({ length: 24 }, () =>
    `<i style="left:${rnd(0, 100)}%;top:${rnd(0, 45)}%;animation-duration:${rnd(1.5, 3.5)}s;animation-delay:-${rnd(0, 3)}s"></i>`).join("");
  const cacti = Array.from({ length: 3 }, (_, n) =>
    `<i class="runner-cactus" style="animation-delay:-${n * 0.63}s;font-size:${ri(28, 40)}px">${n % 2 ? "🌵" : "🌵"}</i>`).join("");
  return `<div class="scene scene-runner">
    <div class="runner-stars">${stars}</div>
    <div class="runner-sun"></div>
    <div class="runner-cloud" style="animation-delay:-3s">☁️</div>
    <div class="runner-cloud" style="top:26%;animation-delay:-7s;font-size:16px">☁️</div>
    <div class="runner-gridlines"></div><div class="runner-ground"></div>
    <div class="runner-score">HI 00412&nbsp;&nbsp;00896</div>
    ${cacti}<div class="runner-dino">🦖</div>
  </div>`;
}

function sceneLofi() {
  const rain = Array.from({ length: 20 }, () =>
    `<i style="left:${rnd(2, 98)}%;animation-duration:${rnd(0.8, 1.6)}s;animation-delay:-${rnd(0, 1.6)}s"></i>`).join("");
  const lights = Array.from({ length: 10 }, () =>
    `<i style="left:${rnd(5, 92)}%;bottom:${rnd(4, 20)}%;background:${Math.random() > 0.5 ? "#ffd93e" : "#3ee6ff"};box-shadow:0 0 7px currentColor;animation-delay:-${rnd(0, 3)}s"></i>`).join("");
  const steam = Array.from({ length: 3 }, (_, n) =>
    `<i style="left:${n * 9}px;animation-delay:-${n * 0.9}s"></i>`).join("");
  return `<div class="scene scene-lofi">
    <div class="lofi-window">
      <div class="lofi-rain">${rain}</div>
      <div class="lofi-citylights">${lights}</div>
    </div>
    <div class="lofi-sill"></div>
    <div class="lofi-cup">☕</div>
    <div class="lofi-steam">${steam}</div>
    <div class="lofi-lamp"></div>
    <div class="lofi-vinyl-glow"></div>
    <div class="lofi-cat">🐈</div>
    <i class="lofi-zzz">z</i>
    <i class="lofi-zzz" style="animation-delay:-1.5s;font-size:12px;left:64%">z</i>
  </div>`;
}

const SCENES = {
  city: sceneCity, sea: sceneSea, bounce: sceneBounce, space: sceneSpace,
  disco: sceneDisco, bloom: sceneBloom, runner: sceneRunner, lofi: sceneLofi,
};

/* ---------------- state ---------------- */
const state = {
  feed: "foryou",
  order: [],
  index: 0,
  liked: {},      // id -> bool
  saved: {},      // id -> bool
  extraLikes: {}, // id -> +1 when liked
  extraComments: {}, // id -> [{user,text}]
  openSheetFor: null,
};

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const feedEl = document.getElementById("feed");
const dotsEl = document.getElementById("dots");
const toastEl = document.getElementById("toast");
const flashEl = document.getElementById("flash");
const scrimEl = document.getElementById("scrim");
const cmSheet = document.getElementById("commentSheet");
const shSheet = document.getElementById("shareSheet");

/* ---------------- helpers ---------------- */
function fmtCount(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}
function shuffled(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let toastTimer;
function toast(msg) {
  toastEl.innerHTML = `<span class="tick">✓</span>${msg}`;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

/* ---------------- render ---------------- */
function reelHTML(clip) {
  const tags = clip.tags.map((t) => `<span class="tag">${t}</span>`).join(" ");
  return `
  <article class="reel" data-id="${clip.id}" style="--dur:${clip.dur}s">
    ${SCENES[clip.scene]()}
    <div class="veil"></div>
    <div class="meta">
      <div class="handle">${clip.handle}${clip.verified ? '<span class="verify">✦</span>' : ""}</div>
      <p class="caption">${clip.caption} ${tags}</p>
      <div class="musicline">
        <span class="note">♪</span>
        <div class="marquee"><div class="mq-track"><span>${clip.music} · original sound · ${clip.handle}</span><span aria-hidden="true">${clip.music} · original sound · ${clip.handle}</span></div></div>
      </div>
    </div>
    <div class="rail">
      <button class="rail-btn act-like" aria-label="Like">
        <span class="rail-ico">${state.liked[clip.id] ? "❤️" : "🤍"}</span>
        <span class="burst" hidden><i style="--ang:0deg"></i><i style="--ang:45deg"></i><i style="--ang:90deg"></i><i style="--ang:135deg"></i><i style="--ang:180deg"></i><i style="--ang:225deg"></i><i style="--ang:270deg"></i><i style="--ang:315deg"></i></span>
        <span class="rail-count like-count">${fmtCount(clip.likes + (state.liked[clip.id] ? 1 : 0))}</span>
      </button>
      <button class="rail-btn act-comment" aria-label="Comments">
        <span class="rail-ico">💬</span>
        <span class="rail-count cm-count">${fmtCount(commentTotal(clip))}</span>
      </button>
      <button class="rail-btn act-share" aria-label="Share">
        <span class="rail-ico">↗️</span>
        <span class="rail-count">${fmtCount(clip.shares)}</span>
      </button>
      <button class="rail-btn act-save" aria-label="Bookmark">
        <span class="rail-ico">${state.saved[clip.id] ? "🔖" : "📑"}</span>
        <span class="rail-count">Save</span>
      </button>
      <div class="disc-wrap"><div class="disc"><span>${clip.avatar}</span></div></div>
    </div>
    <div class="progress"><div class="progress-fill"></div></div>
  </article>`;
}

function commentTotal(clip) {
  return clip.comments + (state.extraComments[clip.id] || []).length;
}

function renderFeed() {
  const clips = state.order.map((id) => CLIPS.find((c) => c.id === id));
  feedEl.innerHTML = clips.map(reelHTML).join("");
  dotsEl.innerHTML = clips.map((c, n) => `<button data-i="${n}" aria-label="Video ${n + 1}"></button>`).join("");
  wireReels();
  updateActive(true);
}

/* ---------------- interactions per reel ---------------- */
function wireReels() {
  feedEl.querySelectorAll(".reel").forEach((reel) => {
    const clip = CLIPS.find((c) => c.id === reel.dataset.id);

    /* rail buttons */
    reel.querySelector(".act-like").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleLike(reel, clip);
    });
    reel.querySelector(".act-comment").addEventListener("click", (e) => {
      e.stopPropagation();
      openComments(clip);
    });
    reel.querySelector(".act-share").addEventListener("click", (e) => {
      e.stopPropagation();
      openShare(clip);
    });
    reel.querySelector(".act-save").addEventListener("click", (e) => {
      e.stopPropagation();
      state.saved[clip.id] = !state.saved[clip.id];
      const btn = reel.querySelector(".act-save");
      btn.querySelector(".rail-ico").textContent = state.saved[clip.id] ? "🔖" : "📑";
      btn.classList.toggle("saved", state.saved[clip.id]);
      toast(state.saved[clip.id] ? "Added to your collection" : "Removed from collection");
    });

    /* tap / double-tap on the video surface */
    let tapTimer = null;
    reel.addEventListener("pointerup", (e) => {
      if (e.target.closest(".rail") || e.target.closest(".sheet") || e.target.closest(".meta a")) return;
      if (e.target.closest("button")) return;
      if (tapTimer) {
        clearTimeout(tapTimer);
        tapTimer = null;
        doubleTapLike(reel, clip, e.clientX, e.clientY);
      } else {
        tapTimer = setTimeout(() => {
          tapTimer = null;
          togglePause(reel);
        }, 260);
      }
    });
  });

  dotsEl.querySelectorAll("button").forEach((dot) => {
    dot.addEventListener("click", () => goTo(+dot.dataset.i));
  });
}

function togglePause(reel) {
  if (!reel.classList.contains("playing")) return;
  reel.classList.toggle("paused");
  const paused = reel.classList.contains("paused");
  flash(paused ? "❚❚" : "▶");
}
function flash(glyph) {
  if (reduced) return;
  flashEl.innerHTML = `<span class="glyph">${glyph}</span>`;
  setTimeout(() => { flashEl.innerHTML = ""; }, 580);
}

function toggleLike(reel, clip, forceOn = false) {
  const want = forceOn ? true : !state.liked[clip.id];
  state.liked[clip.id] = want;
  const btn = reel.querySelector(".act-like");
  btn.querySelector(".rail-ico").textContent = want ? "❤️" : "🤍";
  btn.querySelector(".like-count").textContent = fmtCount(clip.likes + (want ? 1 : 0));
  if (want) {
    btn.classList.remove("liked");
    void btn.offsetWidth; // restart animation
    btn.classList.add("liked");
    const burst = btn.querySelector(".burst");
    burst.hidden = false;
    burst.querySelectorAll("i").forEach((i) => {
      i.style.animation = "none";
      void i.offsetWidth;
      i.style.animation = "";
    });
    setTimeout(() => { burst.hidden = true; }, 600);
  }
}

function doubleTapLike(reel, clip, x, y) {
  const rect = reel.getBoundingClientRect();
  if (!reduced) {
    const heart = document.createElement("div");
    heart.className = "big-heart";
    heart.textContent = "❤️";
    heart.style.left = `${x - rect.left - 44}px`;
    heart.style.top = `${y - rect.top - 44}px`;
    reel.appendChild(heart);
    setTimeout(() => heart.remove(), 950);
    for (let n = 0; n < 4; n++) {
      const m = document.createElement("span");
      m.className = "mini-heart";
      m.textContent = "❤";
      m.style.left = `${x - rect.left + ri(-26, 26)}px`;
      m.style.top = `${y - rect.top + ri(-8, 16)}px`;
      m.style.setProperty("--dx", `${ri(-34, 34)}px`);
      m.style.animationDelay = `${n * 0.07}s`;
      reel.appendChild(m);
      setTimeout(() => m.remove(), 1200);
    }
  }
  if (!state.liked[clip.id]) toggleLike(reel, clip, true);
}

/* ---------------- sheets ---------------- */
function openSheet(sheet) {
  closeSheets(true);
  sheet.classList.add("open");
  scrimEl.classList.add("show");
}
function closeSheets(silent) {
  cmSheet.classList.remove("open");
  shSheet.classList.remove("open");
  if (!silent || (!cmSheet.classList.contains("open") && !shSheet.classList.contains("open"))) {
    scrimEl.classList.remove("show");
  }
}
scrimEl.addEventListener("click", () => closeSheets());
document.getElementById("cmClose").addEventListener("click", () => closeSheets());
document.getElementById("shClose").addEventListener("click", () => closeSheets());

let cmClip = null;
function openComments(clip) {
  cmClip = clip;
  renderComments();
  openSheet(cmSheet);
  setTimeout(() => document.getElementById("cmField").focus({ preventScroll: true }), 380);
}
function renderComments() {
  const idx = CLIPS.indexOf(cmClip);
  const seeds = SEED_COMMENTS[idx % SEED_COMMENTS.length];
  const extra = (state.extraComments[cmClip.id] || []).map((c) => ["you", "😎", c, true]);
  const all = [...extra.reverse(), ...seeds];
  document.getElementById("cmTitle").textContent = `${fmtCount(commentTotal(cmClip))} comments`;
  document.getElementById("cmList").innerHTML = all.length
    ? all.map(([user, ava, text, mine]) => `
      <div class="cm-item">
        <span class="cm-ava">${mine ? "⚡" : ava}</span>
        <div class="cm-body"><span class="cm-user">@${user}</span><span class="cm-text"></span></div>
      </div>`).join("")
    : `<div class="cm-empty">Be the first to say something.</div>`;
  /* text nodes — avoid any injection shenanigans */
  document.querySelectorAll("#cmList .cm-text").forEach((el, n) => {
    el.textContent = all[n][2];
  });
}
document.getElementById("cmForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const field = document.getElementById("cmField");
  const text = field.value.trim();
  if (!text || !cmClip) return;
  (state.extraComments[cmClip.id] ||= []).push(text);
  field.value = "";
  renderComments();
  const reel = feedEl.querySelector(`.reel[data-id="${cmClip.id}"]`);
  if (reel) reel.querySelector(".cm-count").textContent = fmtCount(commentTotal(cmClip));
  toast("Comment posted");
});

let shClip = null;
function openShare(clip) {
  shClip = clip;
  openSheet(shSheet);
}
document.getElementById("shareGrid").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn || !shClip) return;
  const act = btn.dataset.act;
  const link = `quickreel.app/r/${shClip.id}`;
  if (act === "copy") {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(
        () => toast("Link copied to clipboard"),
        () => toast("Link ready: quickreel.app/r/" + shClip.id)
      );
    } else {
      toast("Link ready: quickreel.app/r/" + shClip.id);
    }
  } else if (act === "hide") {
    toast("Got it — fewer reels like this");
    closeSheets();
  } else if (act === "save") {
    toast("Saving… (demo, nothing to download)");
  } else if (act === "friend") {
    toast("Pick a friend — demo ends here");
  } else {
    toast(act === "duet" ? "Duet mode is a demo daydream" : "Stitch mode is a demo daydream");
  }
  if (act !== "copy") closeSheets();
});

/* ---------------- navigation ---------------- */
function reelHeight() { return feedEl.clientHeight; }
function goTo(n) {
  const count = feedEl.querySelectorAll(".reel").length;
  const target = Math.max(0, Math.min(count - 1, n));
  feedEl.scrollTo({ top: target * reelHeight(), behavior: reduced ? "auto" : "smooth" });
}
document.getElementById("arrowUp").addEventListener("click", () => goTo(state.index - 1));
document.getElementById("arrowDown").addEventListener("click", () => goTo(state.index + 1));
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (e.key === "ArrowDown") { e.preventDefault(); goTo(state.index + 1); }
  if (e.key === "ArrowUp") { e.preventDefault(); goTo(state.index - 1); }
});

/* wheel: one step per gesture, with cooldown */
let wheelLock = false;
feedEl.addEventListener("wheel", (e) => {
  e.preventDefault();
  if (wheelLock || Math.abs(e.deltaY) < 8) return;
  wheelLock = true;
  goTo(state.index + (e.deltaY > 0 ? 1 : -1));
  setTimeout(() => { wheelLock = false; }, 620);
}, { passive: false });

/* active reel detection */
let scrollRaf = null;
feedEl.addEventListener("scroll", () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = null;
    updateActive();
  });
});
function updateActive(instant) {
  const reels = [...feedEl.querySelectorAll(".reel")];
  if (!reels.length) return;
  const h = reelHeight() || 1;
  const idx = Math.max(0, Math.min(reels.length - 1, Math.round(feedEl.scrollTop / h)));
  state.index = idx;
  reels.forEach((r, n) => {
    if (n === idx) {
      if (!r.classList.contains("playing")) {
        r.classList.remove("paused");
        r.classList.add("playing");
      }
    } else {
      r.classList.remove("playing", "paused");
    }
  });
  dotsEl.querySelectorAll("button").forEach((d, n) => d.classList.toggle("on", n === idx));
  document.getElementById("arrowUp").style.opacity = idx === 0 ? ".3" : "1";
  document.getElementById("arrowDown").style.opacity = idx === reels.length - 1 ? ".3" : "1";
}

/* ---------------- tabs ---------------- */
document.getElementById("tabs").addEventListener("click", (e) => {
  const tab = e.target.closest(".tab");
  if (!tab || tab.classList.contains("on")) return;
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("on", t === tab));
  state.feed = tab.dataset.feed;
  const ids = CLIPS.map((c) => c.id);
  if (state.feed === "following") {
    /* a tighter, curated order: most-loved first, then shuffled tail */
    const sorted = CLIPS.slice().sort((a, b) => b.likes - a.likes).map((c) => c.id);
    state.order = [...sorted.slice(0, 2), ...shuffled(sorted.slice(2))];
    toast("Following — creators you already love");
  } else {
    state.order = shuffled(ids);
    toast("For You — fresh shuffle");
  }
  closeSheets();
  renderFeed();
  feedEl.scrollTop = 0;
  updateActive(true);
});

/* ---------------- misc buttons ---------------- */
document.getElementById("searchBtn").addEventListener("click", () => {
  toast("Search is dreaming in the demo build");
});

/* ---------------- boot ---------------- */
state.order = CLIPS.map((c) => c.id);
renderFeed();
window.addEventListener("resize", () => updateActive(true));
