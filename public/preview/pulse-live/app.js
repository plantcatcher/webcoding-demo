/* ============================================================
   PulseLive — simulated streaming platform
   Viewer random-walk tickers, self-running chat, CSS scene swap
   ============================================================ */
"use strict";

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- streamer data ---------------- */
const STREAMERS = [
  { id: "novavex", name: "NovaVex", avatar: "🦊", cat: "Speedrun", scene: "city", lang: "EN",
    title: "NEON DRIFT — any% world record attempts, final splits",
    tags: ["Any%", "Neon Drift", "No Reset Night"], base: 21400 },
  { id: "glitchqueen", name: "GlitchQueen", avatar: "👾", cat: "Speedrun", scene: "runner", sprite: "🦊", lang: "EN",
    title: "Blindfolded glitch% — yes this is legal, apparently",
    tags: ["Glitch%", "Blindfolded", "Frame Perfect"], base: 9800 },
  { id: "turbotact", name: "TurboTact", avatar: "🕹️", cat: "Speedrun", scene: "runner", sprite: "🏎️", lang: "DE",
    title: "Randomizer tournament semifinal — loser eats a lemon",
    tags: ["Randomizer", "Tournament", "TTS Commentary"], base: 6100 },
  { id: "caffeinecircuit", name: "CaffeineCircuit", avatar: "⚡", cat: "Speedrun", scene: "runner", sprite: "🐌", lang: "EN",
    title: "Espresso-fueled retro randomizer — chat picks my doom",
    tags: ["Retro", "Randomizer", "Chat Control"], base: 1800 },
  { id: "bytestorm", name: "ByteStorm", avatar: "🐉", cat: "Esports", scene: "arena", lang: "EN",
    title: "VOIDCLASH GRAND FINAL — Orbital Nine vs Hexadecimals, map 5",
    tags: ["Grand Final", "Voidclash", "Watch Party"], base: 47800 },
  { id: "analogheart", name: "AnalogHeart", avatar: "🎛️", cat: "Music Production", scene: "studio", lang: "EN",
    title: "Building a synthwave EP live — day 12, basslines only",
    tags: ["Synthwave", "Ableton", "Chat Remix"], base: 7300 },
  { id: "lofilumen", name: "LoFiLumen", avatar: "🎧", cat: "Music Production", scene: "studio", lang: "FR",
    title: "late night lo-fi — finishing the midnight tape",
    tags: ["Lo-Fi", "Chill Beats", "Study With Me"], base: 2200 },
  { id: "umamilab", name: "UmamiLab", avatar: "👩‍🍳", cat: "Cooking Live", scene: "kitchen", lang: "EN",
    title: "Midnight ramen from scratch — broth hour 6, the reduction",
    tags: ["Ramen", "From Scratch", "Chaos Kitchen"], base: 12500 },
  { id: "smokesignalbbq", name: "SmokeSignalBBQ", avatar: "🔥", cat: "Cooking Live", scene: "kitchen", lang: "EN",
    title: "14-hour brisket cam — the stall is real, send help",
    tags: ["BBQ", "Low And Slow", "Brisket Cam"], base: 3400 },
  { id: "starlitsofa", name: "StarlitSofa", avatar: "🌙", cat: "Just Chatting", scene: "room", lang: "EN",
    title: "Cozy late-night talk — your unpopular opinions, rated fairly",
    tags: ["Cozy", "AMA", "Night Owl Club"], base: 15200 },
  { id: "zenithzen", name: "ZenithZen", avatar: "🧘", cat: "Just Chatting", scene: "room", lang: "JP",
    title: "Morning coffee and calm — slow chat, soft jazz",
    tags: ["Slow Chat", "Morning", "Mindful"], base: 890 },
  { id: "pixelmuse", name: "PixelMuse", avatar: "🎨", cat: "Art", scene: "art", lang: "EN",
    title: "Painting viewer-submitted dreamscapes — oils, no undo",
    tags: ["Oils", "Viewer Prompts", "No Undo"], base: 5600 },
];

const CAT_META = {
  "Speedrun": { emoji: "⏱️" },
  "Esports": { emoji: "🏆" },
  "Music Production": { emoji: "🎛️" },
  "Cooking Live": { emoji: "🍳" },
  "Just Chatting": { emoji: "💬" },
  "Art": { emoji: "🖌️" },
};

/* ---------------- state ---------------- */
const viewers = {};
STREAMERS.forEach((s) => { viewers[s.id] = s.base; });
let heroId = "novavex";
const followed = new Set();
let activeCat = "All";
let sortMode = "viewers";
let searchQuery = "";

/* ---------------- helpers ---------------- */
const $ = (sel) => document.querySelector(sel);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const heroStream = () => STREAMERS.find((s) => s.id === heroId);

function fmt(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return String(Math.max(0, Math.round(n)));
}

let toastTimer;
function toast(text) {
  const el = $("#toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ============================================================
   SCENE BUILDERS — pure CSS animated stream footage
   ============================================================ */

function sceneCity() {
  const heights = [38, 55, 30, 62, 44, 52, 26, 58, 40, 48, 33, 60, 36];
  const widths = [7, 9, 6, 8, 7, 10, 6, 8, 7, 9, 6, 8, 7];
  let x = -2;
  const bldgs = heights.map((h, i) => {
    const w = widths[i];
    const el = `<div class="bldg${i % 2 ? " alt" : ""}" style="left:${x}%;width:${w}%;height:${h}%"></div>`;
    x += w - 1.2;
    return el;
  }).join("");
  const cars = [0, 1, 2, 3, 4].map((i) => {
    const dir = i % 2 ? "l" : "r";
    const top = dir === "r" ? 30 + i * 3 : 58 + i * 2;
    return `<div class="car ${dir}" style="top:${top}%;animation-duration:${rnd(2.6, 5).toFixed(2)}s;animation-delay:-${rnd(0, 4).toFixed(2)}s"></div>`;
  }).join("");
  return `<div class="sc-fill sc-city">
    <div class="mooncity"></div>
    <div class="blimp"></div>
    <div class="skyline">${bldgs}</div>
    <div class="holo" style="left:12%;top:34%;color:#00e5c7;font-size:1em">NEON DRIFT</div>
    <div class="holo" style="left:63%;top:44%;color:#ff4fa3;font-size:.85em;animation-delay:-1.7s">ネオン 24H</div>
    <div class="holo" style="left:38%;top:55%;color:#ffb347;font-size:.75em;animation-delay:-.8s">SECTOR 7</div>
    <div class="road">${cars}</div>
    <div class="haze"></div>
    <div class="rain"></div>
  </div>`;
}

function sceneArena() {
  const shards = Array.from({ length: 6 }, (_, i) =>
    `<div class="ashard" style="animation-duration:${rnd(4, 8).toFixed(2)}s;animation-delay:-${rnd(0, 5).toFixed(2)}s"></div>`
  ).join("");
  const sticks = Array.from({ length: 9 }, (_, i) => {
    const color = ["#00e5c7", "#ff4fa3", "#ffb347"][i % 3];
    return `<div class="glowstick" style="left:${6 + i * 11}%;background:${color};box-shadow:0 0 .8em ${color};animation-delay:-${rnd(0, 1.4).toFixed(2)}s"></div>`;
  }).join("");
  return `<div class="sc-fill sc-arena">
    <div class="truss"></div>
    <div class="spot s1"></div><div class="spot s2"></div>
    <div class="ring"></div><div class="ring r2"></div><div class="ring r3"></div>
    <div class="core"></div>${shards}
    <div class="crowdline"></div>${sticks}
  </div>`;
}

function sceneRunner(sprite) {
  const stars = Array.from({ length: 12 }, () =>
    `<div class="star" style="left:${rnd(2, 98).toFixed(1)}%;top:${rnd(4, 90).toFixed(1)}%;animation-delay:-${rnd(0, 2).toFixed(2)}s"></div>`
  ).join("");
  const obsts = [0, 1, 2].map((i) =>
    `<div class="obst" style="animation-duration:${(1.7 + i * 0.55).toFixed(2)}s;animation-delay:-${rnd(0, 1.6).toFixed(2)}s"></div>`
  ).join("");
  return `<div class="sc-fill sc-runner">
    <div class="stars">${stars}</div>
    <div class="rsun"></div>
    <div class="hills"></div>
    <div class="gridfloor"></div>
    ${obsts}
    <div class="trail"></div>
    <div class="sprite">${sprite}</div>
  </div>`;
}

function sceneStudio() {
  const bars = Array.from({ length: 14 }, (_, i) =>
    `<i style="height:${rnd(45, 100).toFixed(0)}%;animation-duration:${rnd(0.5, 1.3).toFixed(2)}s;animation-delay:-${rnd(0, 1).toFixed(2)}s"></i>`
  ).join("");
  const pads = Array.from({ length: 12 }, (_, i) => {
    const hit = i % 3 !== 2 ? " hit" : "";
    return `<div class="pad${hit}" style="animation-delay:-${rnd(0, 0.9).toFixed(2)}s"></div>`;
  }).join("");
  return `<div class="sc-fill sc-studio">
    <div class="eqbars">${bars}</div>
    <div class="vinyl"></div>
    <div class="pads">${pads}</div>
    <div class="wave-line"></div>
    <div class="knobs"><div class="knob" style="--ka:35%"></div><div class="knob" style="--ka:60%;animation-delay:-1.4s"></div><div class="knob" style="--ka:45%;animation-delay:-.7s"></div></div>
  </div>`;
}

function sceneKitchen() {
  const bits = [["🍜", "-3.2em", "0s"], ["🥬", "-.8em", "-.35s"], ["🥩", "1.4em", "-.7s"]]
    .map(([e, tx, d]) => `<div class="foodbit" style="--tx:${tx};animation-delay:${d}">${e}</div>`).join("");
  const steams = [0, 1, 2].map((i) =>
    `<div class="steam" style="left:${44 + i * 6}%;animation-delay:-${(i * 0.9).toFixed(1)}s"></div>`).join("");
  const flames = [0, 1, 2, 3, 4].map((i) =>
    `<div class="flame" style="left:${43 + i * 3.4}%;animation-delay:-${rnd(0, 0.3).toFixed(2)}s"></div>`).join("");
  const jars = [10, 20, 68, 78].map((l, i) =>
    `<div class="jar" style="left:${l}%"></div>`).join("");
  const utensils = [30, 38, 46].map((l, i) =>
    `<div class="utensil" style="left:${l}%;animation-delay:-${(i * 0.8).toFixed(1)}s"></div>`).join("");
  return `<div class="sc-fill sc-kitchen">
    <div class="warmglow"></div>
    <div class="shelf"></div>${jars}${utensils}
    ${flames}
    <div class="pan"></div>
    ${bits}${steams}
    <div class="stove"></div>
  </div>`;
}

function sceneRoom() {
  const bulbs = Array.from({ length: 10 }, (_, i) => {
    const color = ["#ff4fa3", "#00e5c7", "#ffb347", "#8b5cf6"][i % 4];
    return `<div class="bulb" style="color:${color};background:${color};animation-delay:-${rnd(0, 2).toFixed(2)}s"></div>`;
  }).join("");
  const emotes = ["💜", "✨", "☕", "🌙", "🫶", "😂"].map((e, i) =>
    `<div class="floatemote" style="left:${18 + i * 12}%;bottom:${rnd(8, 20).toFixed(0)}%;animation-delay:-${rnd(0, 4.5).toFixed(2)}s">${e}</div>`
  ).join("");
  return `<div class="sc-fill sc-room">
    <div class="lights">${bulbs}</div>
    <div class="window"></div>
    <div class="lampglow"></div><div class="lamp"></div>
    <div class="sofa"></div>
    <div class="catnap">🐈</div>
    ${emotes}
  </div>`;
}

function sceneArt() {
  const blobs = [
    ["#ff4fa3", "18%", "16%", "8em"], ["#00e5c7", "52%", "30%", "7em"],
    ["#ffb347", "30%", "56%", "9em"], ["#8b5cf6", "58%", "62%", "6em"],
  ].map(([c, l, t, s], i) =>
    `<div class="paintblob" style="background:${c};left:${l};top:${t};width:${s};height:${s};animation-delay:-${i * 0.9}s"></div>`
  ).join("");
  const strokes = [
    ["#ff4fa3", "12%", "12%", "9em", "-8deg"], ["#00e5c7", "20%", "34%", "8em", "5deg"],
    ["#ffb347", "14%", "78%", "10em", "-4deg"],
  ].map(([c, l, t, w, r]) =>
    `<div class="brushstroke" style="background:${c};left:${l};top:${t};width:${w};--rot:${r}"></div>`
  ).join("");
  const paletteDots = [["#ff4fa3", "20%", "30%"], ["#00e5c7", "55%", "22%"], ["#ffb347", "42%", "58%"], ["#8b5cf6", "70%", "50%"]]
    .map(([c, l, t]) => `<i style="background:${c};left:${l};top:${t}"></i>`).join("");
  const sparkles = Array.from({ length: 6 }, () =>
    `<div class="sparkle" style="left:${rnd(10, 90).toFixed(0)}%;top:${rnd(8, 80).toFixed(0)}%;animation-delay:-${rnd(0, 1.6).toFixed(2)}s"></div>`
  ).join("");
  return `<div class="sc-fill sc-art">
    <div class="splash" style="background:#ff4fa3;left:4%;top:8%;width:9em;height:9em"></div>
    <div class="splash" style="background:#00e5c7;right:6%;top:14%;width:7em;height:7em"></div>
    <div class="splash" style="background:#8b5cf6;right:16%;bottom:8%;width:10em;height:10em"></div>
    <div class="splash" style="background:#ffb347;left:20%;bottom:4%;width:6em;height:6em"></div>
    <div class="easel">${blobs}${strokes}</div>
    <div class="brush"></div>
    <div class="palette">${paletteDots}</div>
    ${sparkles}
  </div>`;
}

function buildScene(streamer) {
  let inner;
  switch (streamer.scene) {
    case "city": inner = sceneCity(); break;
    case "arena": inner = sceneArena(); break;
    case "runner": inner = sceneRunner(streamer.sprite || "🦊"); break;
    case "studio": inner = sceneStudio(); break;
    case "kitchen": inner = sceneKitchen(); break;
    case "room": inner = sceneRoom(); break;
    case "art": inner = sceneArt(); break;
    default: inner = sceneCity();
  }
  return `<div class="scene">${inner}<div class="scanlines"></div><div class="vignette"></div><div class="scene-cam">CAM 01 · 1080P60</div></div>`;
}

/* ============================================================
   HERO — crossfading scene swap
   ============================================================ */
const layerA = $("#sceneA");
const layerB = $("#sceneB");
let frontLayer = layerA;
let swapLock = false;

function setHero(streamer, instant) {
  heroId = streamer.id;
  viewers[streamer.id] = Math.round(viewers[streamer.id] * rnd(1.01, 1.09));

  const html = buildScene(streamer);
  if (instant || REDUCED) {
    frontLayer.innerHTML = html;
  } else {
    const back = frontLayer === layerA ? layerB : layerA;
    back.innerHTML = html;
    back.classList.remove("ghost");
    frontLayer.classList.add("ghost");
    frontLayer = back;
  }

  $("#heroAvatar").textContent = streamer.avatar;
  $("#heroName").textContent = streamer.name;
  $("#heroLang").textContent = streamer.lang;
  $("#heroTitle").textContent = streamer.title;
  $("#heroTags").innerHTML =
    `<span class="tag-chip cat">${streamer.cat}</span>` +
    streamer.tags.map((t) => `<span class="tag-chip">${t}</span>`).join("");
  updateFollowBtn();
  document.querySelectorAll(`[data-viewers]`).forEach((el) => {
    if (el.dataset.viewers === streamer.id) el.textContent = fmt(viewers[streamer.id]);
  });

  // active states in grid + strip
  document.querySelectorAll(".stream-card").forEach((c) => c.classList.toggle("active", c.dataset.id === streamer.id));
  document.querySelectorAll(".strip-row").forEach((r) => r.classList.toggle("active", r.dataset.id === streamer.id));

  seedChat(streamer);
}

function updateFollowBtn() {
  const btn = $("#followBtn");
  const on = followed.has(heroId);
  btn.classList.toggle("on", on);
  $("#followLabel").textContent = on ? "Following" : "Follow";
}

/* ---------------- uptime clock ---------------- */
const streamStart = Date.now() - (2 * 3600 + 14 * 60 + 9) * 1000; // already live 2h14m
function tickUptime() {
  const s = Math.floor((Date.now() - streamStart) / 1000);
  const h = String(Math.floor(s / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  $("#uptime").textContent = `${h}:${m}:${sec}`;
}

/* ============================================================
   VIEWER RANDOM WALK
   ============================================================ */
function tickViewers() {
  STREAMERS.forEach((s) => {
    const v = viewers[s.id];
    const drift = v * rnd(-0.018, 0.022) + rnd(-25, 40);
    viewers[s.id] = Math.max(120, Math.round(v + drift));
  });
  document.querySelectorAll("[data-viewers]").forEach((el) => {
    const id = el.dataset.viewers;
    if (viewers[id] != null) el.textContent = fmt(viewers[id]);
  });
  const cc = $("#chatCount");
  if (cc) cc.textContent = fmt(Math.round(viewers[heroId] * rnd(0.14, 0.2))) + " chatting";
}

/* ============================================================
   CHAT SIMULATION
   ============================================================ */
const CHATTERS = [
  { n: "pixelpioneer", c: "#ff4fa3", b: "sub" }, { n: "strayvoltage", c: "#00e5c7", b: null },
  { n: "mildlyepic", c: "#ffb347", b: "vip" }, { n: "tofu_bandit", c: "#8b5cf6", b: "sub" },
  { n: "QueenOfLag", c: "#4fc3ff", b: null }, { n: "no_scope_nana", c: "#ff8a5c", b: "sub" },
  { n: "couchpotato42", c: "#a5d6a7", b: null }, { n: "HyperFoxx", c: "#ff4fa3", b: "vip" },
  { n: "lurkerlouise", c: "#a294c4", b: null }, { n: "bufferingbee", c: "#ffd54f", b: "sub" },
  { n: "xX_snacc_Xx", c: "#f48fb1", b: null }, { n: "modMoss", c: "#43e97b", b: "mod" },
  { n: "glitchgoblin", c: "#ce93d8", b: "sub" }, { n: "s0da_pop", c: "#4dd0e1", b: null },
  { n: "FramePerfectPete", c: "#ffab91", b: "vip" }, { n: "nemesisho", c: "#90caf9", b: null },
  { n: "quietstormz", c: "#b39ddb", b: "sub" }, { n: "yawnzies", c: "#a294c4", b: null },
  { n: "crispycrit", c: "#ff8a65", b: "sub" }, { n: "lowfi_lynn", c: "#80cbc4", b: null },
  { n: "DunkMasterDan", c: "#ffe082", b: "sub" }, { n: "echo.echo.echo", c: "#f06292", b: null },
  { n: "specterexe", c: "#9575cd", b: null }, { n: "wafflesrgud", c: "#ffcc80", b: "sub" },
  { n: "zeropingsam", c: "#4fc3f7", b: null }, { n: "CosmicCrouton", c: "#aed581", b: "vip" },
  { n: "tinytornado", c: "#ff8a80", b: null }, { n: "modMiso", c: "#43e97b", b: "mod" },
];

const EMOTES = ["PulseHype", "PulseGG", "PulseLUL", "PulseHeart", "PulseWave", "PulseCry"];
const EMOTE_EMOJI = { PulseHype: "🔥", PulseGG: "🏆", PulseLUL: "😂", PulseHeart: "💜", PulseWave: "👋", PulseCry: "😭" };

const CHAT_UNIVERSAL = [
  "LETS GOOO {e}", "this stream is carrying my whole week", "lollll {e}", "insane timing",
  "chat is moving faster than my brain", "hi from work, don't tell my boss {e}", "W streamer W content",
  "the production value here is unreal", "clipped it. obviously. {e}", "first time here, this is great",
  "been lurking for 3 years, hello", "HOW does he keep doing that {e}", "mods are doing great tonight",
  "this is better than cable tv", "someone clip that RIGHT NOW", "the vibes are immaculate {e}",
  "I should be sleeping but here we are", "drinking water because streamer said so",
  "best community on the platform honestly {e}", "ok that transition was CLEAN",
  "ripping this for my highlight reel", "day 47 of watching every stream {e}", "greetings from Berlin!",
  "my cat is also watching", "not me crying at a livestream again {e}", "absolutely cinematic",
];
const CHAT_BY_SCENE = {
  city: ["the rain effects in this game are unreal", "NIGHT CITY RUNNNN {e}", "that wall clip saved 12 seconds",
    "new personal best incoming, I can feel it", "the blimp has been there for 3 hours lol", "splits are GOLD right now {e}"],
  arena: ["WHAT A TEAMFIGHT {e}", "the orb control is disgusting", "casters are losing their minds",
    "Hexadecimals throwing hard rn", "ORBITAL NINE SWEEP INCOMING {e}", "that flank was criminal",
    "map 5 energy is unmatched {e}", "this final is better than last year's"],
  runner: ["FRAME PERFECT {e}", "the jump over that spike?? illegal", "pixel perfect landing {e}",
    "reset counter going brrr", "he's cooking this split", "chat manifesting the gold split {e}",
    "that trick saves 0.4 seconds and he NAILS it every time"],
  studio: ["this bassline lives in my head rent free {e}", "the pads coming in like that?? chills",
    "sample flip of the century {e}", "I need this on repeat forever", "the vinyl crackle is *chef's kiss*",
    "drop at midnight, I'm counting down {e}", "mixing this live is actually insane"],
  kitchen: ["MY SCREEN SMELLS GOOD SOMEHOW {e}", "the flip!! the flip!!", "chef is locked in tonight",
    "chat ordering delivery in 3… 2…", "that broth color is perfect {e}", "I was not hungry until this exact moment",
    "the steam on cam is cinematic {e}", "recipe in the panels, thank me later"],
  room: ["this is my comfort stream honestly {e}", "the cat is the real host", "cozy levels: maximum {e}",
    "hot take but cereal is better dry", "the string lights are such a vibe", "unpopular opinion: this chat is the best one {e}",
    "I've fallen asleep here three nights in a row, 10/10"],
  art: ["the color mixing live is hypnotic {e}", "no undo is a power move", "that sky gradient!! {e}",
    "painting my dream right now, surreal", "the brush control is unreal", "commission slots when?? {e}",
    "watching paint dry has never been this good"],
};

let chatPaused = false;
let chatTimer = null;
const chatScroll = $("#chatScroll");
const MAX_MSGS = 90;

function msgLineHTML(user, text) {
  const badge = user.b ? `<span class="badge ${user.b}">${user.b.toUpperCase()}</span>` : "";
  const resolved = text.replace(/\{e\}/g, () => {
    const em = pick(EMOTES);
    return `${em} ${EMOTE_EMOJI[em]}`;
  });
  return `${badge}<span class="uname" style="color:${user.c}">${user.n}</span><span class="utext">${resolved}</span>`;
}

function appendMsg(html, extraClass) {
  const div = document.createElement("div");
  div.className = "msg" + (extraClass ? " " + extraClass : "");
  div.innerHTML = html;
  chatScroll.appendChild(div);
  while (chatScroll.children.length > MAX_MSGS) chatScroll.removeChild(chatScroll.firstChild);
  if (!chatPaused) scrollChat();
}

function scrollChat() {
  chatScroll.scrollTop = chatScroll.scrollHeight;
}

function randomChatLine() {
  const user = pick(CHATTERS);
  const scenePool = CHAT_BY_SCENE[heroStream().scene] || [];
  const pool = Math.random() < 0.45 && scenePool.length ? scenePool.concat(CHAT_UNIVERSAL.slice(0, 8)) : CHAT_UNIVERSAL;
  appendMsg(msgLineHTML(user, pick(pool)));
}

function sysMsg(text) {
  appendMsg(`<span class="utext" style="color:var(--dim);font-style:italic">${text}</span>`);
}

function seedChat(streamer) {
  chatScroll.innerHTML = "";
  sysMsg(`Welcome to ${streamer.name}'s chat — be kind, hydrate, no spoilers.`);
  const count = REDUCED ? 16 : 9;
  for (let i = 0; i < count; i++) {
    const user = pick(CHATTERS);
    const scenePool = CHAT_BY_SCENE[streamer.scene] || [];
    const pool = scenePool.concat(CHAT_UNIVERSAL);
    const div = document.createElement("div");
    div.className = "msg";
    div.innerHTML = msgLineHTML(user, pick(pool));
    chatScroll.appendChild(div);
  }
  scrollChat();
}

function scheduleChat() {
  if (REDUCED) return;
  clearTimeout(chatTimer);
  chatTimer = setTimeout(() => {
    randomChatLine();
    if (Math.random() < 0.06) randomChatLine(); // hype bursts
    scheduleChat();
  }, rnd(1000, 3000));
}

// pause/resume auto-scroll
chatScroll.addEventListener("scroll", () => {
  const nearBottom = chatScroll.scrollHeight - chatScroll.scrollTop - chatScroll.clientHeight < 60;
  chatPaused = !nearBottom;
  $("#chatResume").classList.toggle("show", chatPaused);
});
$("#chatResume").addEventListener("click", () => {
  chatPaused = false;
  $("#chatResume").classList.remove("show");
  scrollChat();
});

// user sends a message
$("#chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#chatInput");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  const esc = text.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  appendMsg(
    `<span class="badge sub">YOU</span><span class="uname" style="color:var(--neon)">you_pulsar</span><span class="utext">${esc}</span>`,
    "me"
  );
  chatPaused = false;
  $("#chatResume").classList.remove("show");
  scrollChat();
  if (!REDUCED) {
    setTimeout(() => {
      const replies = ["W message {e}", "fr fr", "real", "this right here {e}", "+1", "big facts", "lolll yes {e}", "^^^"];
      appendMsg(msgLineHTML(pick(CHATTERS), pick(replies)));
    }, rnd(1200, 3500));
  }
});

/* ============================================================
   ACTION FEED — raids / subs / donations over the stage
   ============================================================ */
const FEED_EVENTS = [
  { cls: "raid", emoji: "🚀", lines: ["RAID INBOUND — {n} brings {v} viewers", "{n} is raiding with a party of {v}"] },
  { cls: "sub", emoji: "💜", lines: ["{n} subscribed at Tier 2", "{n} gifted 5 subs to chat", "{n} resubscribed — 14 months"] },
  { cls: "dono", emoji: "⚡", lines: ["{n} cheered 500 bits", "{n} tipped $10 — 'keep it up!'"] },
];
const FEED_NAMES = ["NovaNation", "kittyclips", "TheModSquad", "baronvonglitch", "sleepyogi", "highgroundhank", "mang0lassi"];

function fireFeedEvent() {
  if (REDUCED) return;
  const feed = $("#actionFeed");
  const ev = pick(FEED_EVENTS);
  const line = pick(ev.lines)
    .replace("{n}", pick(FEED_NAMES))
    .replace("{v}", fmt(Math.round(rnd(80, 2400))));
  const el = document.createElement("div");
  el.className = `feed-item ${ev.cls}`;
  el.innerHTML = `<span class="fi-emoji">${ev.emoji}</span><span>${line}<small>just now</small></span>`;
  feed.appendChild(el);
  while (feed.children.length > 3) feed.removeChild(feed.firstChild);
  setTimeout(() => {
    el.classList.add("leaving");
    setTimeout(() => el.remove(), 320);
  }, 5200);
  if (ev.cls === "raid") {
    sysMsg(line);
  }
}

function scheduleFeed() {
  if (REDUCED) return;
  setTimeout(() => {
    fireFeedEvent();
    scheduleFeed();
  }, rnd(11000, 24000));
}

/* ============================================================
   BROWSE GRID — cards, filters, sort, search
   ============================================================ */
function renderChips() {
  const wrap = $("#catChips");
  const cats = ["All", ...Object.keys(CAT_META)];
  wrap.innerHTML = cats.map((c) => {
    const count = c === "All" ? STREAMERS.length : STREAMERS.filter((s) => s.cat === c).length;
    const emoji = c === "All" ? "🌐" : CAT_META[c].emoji;
    return `<button class="cat-chip${c === activeCat ? " on" : ""}" data-cat="${c}">${emoji} ${c}<span class="cc-count">${count}</span></button>`;
  }).join("");
  wrap.querySelectorAll(".cat-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCat = chip.dataset.cat;
      renderChips();
      renderGrid();
    });
  });
}

function filteredStreamers() {
  let list = STREAMERS.filter((s) => activeCat === "All" || s.cat === activeCat);
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter((s) =>
      s.name.toLowerCase().includes(q) || s.title.toLowerCase().includes(q) || s.cat.toLowerCase().includes(q)
    );
  }
  if (sortMode === "viewers") list = [...list].sort((a, b) => viewers[b.id] - viewers[a.id]);
  else list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

function renderGrid() {
  const grid = $("#cardGrid");
  const list = filteredStreamers();
  $("#gridEmpty").hidden = list.length > 0;
  grid.innerHTML = list.map((s, i) => `
    <article class="stream-card${s.id === heroId ? " active" : ""}" data-id="${s.id}" style="animation-delay:${Math.min(i * 45, 400)}ms">
      <div class="card-thumb">
        ${buildScene(s)}
        <div class="card-watchhint">▶ WATCH NOW</div>
        <span class="card-live">LIVE</span>
        <span class="card-viewers" data-viewers="${s.id}">${fmt(viewers[s.id])}</span>
      </div>
      <div class="card-body">
        <div class="card-ava">${s.avatar}</div>
        <div class="card-meta">
          <div class="card-title">${s.title}</div>
          <div class="card-sub">${s.name} · <span class="card-cat">${s.cat}</span></div>
          <span class="card-lang">${s.lang}</span>
        </div>
      </div>
    </article>`).join("");
  grid.querySelectorAll(".stream-card").forEach((card) => {
    card.addEventListener("click", () => {
      const s = STREAMERS.find((x) => x.id === card.dataset.id);
      if (!s) return;
      if (s.id === heroId) {
        toast(`You're already watching ${s.name}.`);
        return;
      }
      setHero(s);
      toast(`Now watching ${s.name} — ${s.cat}`);
      $("#live").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
    });
  });
}

function renderStrip() {
  const top = [...STREAMERS].sort((a, b) => viewers[b.id] - viewers[a.id]).slice(0, 8);
  $("#stripList").innerHTML = top.map((s) => `
    <div class="strip-row${s.id === heroId ? " active" : ""}" data-id="${s.id}">
      <div class="strip-ava">${s.avatar}</div>
      <div class="strip-meta"><b>${s.name}</b><small>${s.cat}</small></div>
      <span class="strip-viewers" data-viewers="${s.id}">${fmt(viewers[s.id])}</span>
    </div>`).join("");
  $("#stripList").querySelectorAll(".strip-row").forEach((row) => {
    row.addEventListener("click", () => {
      const s = STREAMERS.find((x) => x.id === row.dataset.id);
      if (!s || s.id === heroId) return;
      setHero(s);
      toast(`Now watching ${s.name} — ${s.cat}`);
    });
  });
}

/* ---------------- sort buttons ---------------- */
$("#sortViewers").addEventListener("click", () => {
  sortMode = "viewers";
  $("#sortViewers").classList.add("on");
  $("#sortAZ").classList.remove("on");
  renderGrid();
});
$("#sortAZ").addEventListener("click", () => {
  sortMode = "az";
  $("#sortAZ").classList.add("on");
  $("#sortViewers").classList.remove("on");
  renderGrid();
});

/* ---------------- search ---------------- */
$("#searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value.trim();
  renderGrid();
  if (searchQuery) $("#browse").scrollIntoView({ behavior: "auto", block: "start" });
});

/* ---------------- follow / share / misc ---------------- */
$("#followBtn").addEventListener("click", () => {
  const s = heroStream();
  if (followed.has(s.id)) {
    followed.delete(s.id);
    toast(`Unfollowed ${s.name}. We'll try not to take it personally.`);
  } else {
    followed.add(s.id);
    toast(`Following ${s.name} — you'll get notified when they go live.`);
    sysMsg(`you_pulsar followed the channel 💜`);
  }
  updateFollowBtn();
});

$("#shareBtn").addEventListener("click", () => toast("Stream link copied — share the signal. (demo)"));
$("#goLiveBtn").addEventListener("click", () => toast("Going live requires a creator account — this is a demo template."));
$("#navAvatar").addEventListener("click", () => toast("Profile panel is decorative in the demo — but hi, you look great today."));

document.querySelectorAll("[data-toast]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    toast(el.dataset.toast);
  });
});

/* ---------------- mobile chat toggle ---------------- */
$("#chatToggle").addEventListener("click", () => {
  const panel = $("#chatPanel");
  const open = panel.classList.toggle("open");
  const btn = $("#chatToggle");
  btn.setAttribute("aria-expanded", String(open));
  btn.innerHTML = open
    ? `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg> Close Live Chat`
    : `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H4l2-3.2A8 8 0 1 1 21 12Z"/></svg> Open Live Chat`;
  if (open) scrollChat();
});

/* ============================================================
   BOOT
   ============================================================ */
renderChips();
renderGrid();
renderStrip();
setHero(heroStream(), true);
tickViewers();
tickUptime();

setInterval(tickUptime, 1000);
if (!REDUCED) {
  setInterval(tickViewers, 2400);
  scheduleChat();
  scheduleFeed();
  setTimeout(fireFeedEvent, 5000);
} else {
  // static presentation: settle final values, no ticking
  document.querySelectorAll("[data-viewers]").forEach((el) => {
    const id = el.dataset.viewers;
    if (viewers[id] != null) el.textContent = fmt(viewers[id]);
  });
  const cc = $("#chatCount");
  if (cc) cc.textContent = fmt(Math.round(viewers[heroId] * 0.17)) + " chatting";
}
