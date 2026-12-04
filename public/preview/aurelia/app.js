/* ============================================================
   AURELIA — karaoke vinyl lyric player
   generative ambient-pop engine + timestamp-synced poem lyrics
   ============================================================ */
"use strict";

/* ---------------- track data ---------------- */
/* Lyrics are original poems; timestamps are seconds into the piece.
   The music is instrumental — each line blooms as its phrase passes. */

const TRACKS = [
  {
    title: "Aurelia",
    artist: "Velvet Hourglass",
    mono: "Au",
    duration: 116,
    bpm: 72,
    root: 57,
    scale: [0, 3, 5, 7, 10, 12, 15],
    chords: [[0, 3, 7], [8, 12, 15], [5, 8, 12], [10, 14, 17]],
    density: 0.8,
    hats: false,
    kick: true,
    seed: 1101,
    label: { bg: "linear-gradient(140deg,#e2b457,#a3752a)", ink: "#2c1410" },
    liner: "Written in one take at closing time, when the bar lights came up and nobody left. <em>Aurelia</em> is the golden hour made audible — a slow pour of synth brass and bells over a bass line that never hurries. The poem in the grooves is about a person, or a city, or possibly just the light; the band has never agreed.",
    lyrics: [
      [4,  "The lamps come on like honey poured in glass,"],
      [12, "the evening leans its shoulder to the bar."],
      [20, "We count our small hours out in brass and bass,"],
      [28, "and every window holds a falling star."],
      [36, "Aurelia, the dusk is in your hair,"],
      [44, "the vinyl turns, the smoke forgets to rise."],
      [52, "A saxophone of light fills up the square,"],
      [60, "and midnight pours itself into your eyes."],
      [68, "Stay — the record hasn't reached the end,"],
      [76, "the grooves still hold a summer or two more."],
      [84, "Let every note be money we can spend,"],
      [92, "before the quiet closes up the door."],
    ],
  },
  {
    title: "Slow Cinema",
    artist: "Palace of Cedar",
    mono: "Sc",
    duration: 100,
    bpm: 62,
    root: 55,
    scale: [0, 3, 5, 7, 10, 12, 15],
    chords: [[0, 3, 7], [5, 8, 12], [8, 12, 15], [7, 10, 14]],
    density: 0.55,
    hats: false,
    kick: false,
    seed: 2202,
    label: { bg: "linear-gradient(140deg,#8a6a4a,#54402c)", ink: "#f3e2c7" },
    liner: "Palace of Cedar record only in empty rooms — this one in a decommissioned picture house outside Brno, the projector still warm. <em>Slow Cinema</em> is their quietest pressing: no percussion at all, just chords arriving like boats. The poem is a scene-by-scene account of a film that was never shot.",
    lyrics: [
      [4,  "A projector hums in an empty hall,"],
      [12, "white dust performing in the beam."],
      [20, "We watch the curtains breathe, the titles crawl,"],
      [28, "the audience asleep inside the dream."],
      [36, "Her face, in close-up, fifteen feet across,"],
      [44, "is saying all the things we never say."],
      [52, "The reel burns slow; we do not mourn the loss,"],
      [60, "some films were only meant to fade away."],
      [68, "So let the credits roll across the floor,"],
      [76, "and let the usher lock the outer door."],
      [84, "We stay in focus, flickering, unsure,"],
      [92, "a frame of light, and then the light no more."],
    ],
  },
  {
    title: "Honeyed Light",
    artist: "Marlowe Finch",
    mono: "Hl",
    duration: 105,
    bpm: 78,
    root: 57,
    scale: [0, 2, 4, 7, 9, 12, 14],
    chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]],
    density: 0.85,
    hats: true,
    kick: true,
    seed: 3303,
    label: { bg: "linear-gradient(140deg,#f3e2c7,#cfa76e)", ink: "#4a2c14" },
    liner: "The closest this crate comes to a single. Marlowe Finch writes in the kitchen at breakfast, and it shows — <em>Honeyed Light</em> is warm bread and first coffee, a major-key miniature with a hi-hat like a spoon against a cup. The poem is a morning, whole and unhurried.",
    lyrics: [
      [4,  "Morning arrives in teaspoons, slow and sweet,"],
      [12, "the butter-yellow silence of the room."],
      [20, "Your handwriting, a receipt, a song, a sheet"],
      [28, "of bread we didn't finish — but assume"],
      [36, "the day will be this gentle all the way,"],
      [44, "the kettle learning how to hold its breath."],
      [52, "The sunlight pays its debts in gold, they say,"],
      [60, "and we are rich as anything on earth."],
      [68, "So pour another, let the record spin,"],
      [76, "the toast is warm, the hour is amber-thick."],
      [84, "If this is all we ever get — we win."],
      [92, "The light outside is honeyed to the brick."],
    ],
  },
  {
    title: "Gilt",
    artist: "The Amber Line",
    mono: "Gt",
    duration: 96,
    bpm: 70,
    root: 55,
    scale: [0, 3, 5, 7, 10, 12, 15],
    chords: [[0, 3, 7], [10, 14, 17], [8, 12, 15], [10, 14, 17]],
    density: 0.7,
    hats: true,
    kick: true,
    seed: 4404,
    label: { bg: "linear-gradient(140deg,#c47a4a,#7e4226)", ink: "#f7e8d2" },
    liner: "A song about beautiful surfaces and what they cost. The Amber Line paint everything in gold leaf — the synths are lacquered, the hi-hats gleam — but listen for the minor key underneath. <em>Gilt</em> is guilt with a shine on it, and the poem does not pretend otherwise.",
    lyrics: [
      [4,  "We gold-leafed everything we couldn't fix,"],
      [12, "the cracked frame, the apology, the vase."],
      [20, "It gleams so well nobody notices"],
      [28, "the fault lines shining underneath the glaze."],
      [36, "A little gilt, a little guilt, who cares,"],
      [44, "the candlelight is kind to what it gilds."],
      [52, "We wear our damage like the finest ware,"],
      [60, "and charge admission to the way it feels."],
      [68, "But late at night the metal thins to bone,"],
      [76, "the shine a rumor that the surface tells."],
      [84, "What's real was never golden — it was stone,"],
      [92, "and stone, at least, remembers where it fell."],
    ],
  },
  {
    title: "Undertow",
    artist: "Celeste Holloway",
    mono: "Un",
    duration: 110,
    bpm: 65,
    root: 52,
    scale: [0, 3, 5, 7, 10, 12, 15],
    chords: [[0, 3, 7], [5, 8, 12], [0, 3, 7], [8, 12, 15]],
    density: 0.6,
    hats: false,
    kick: true,
    seed: 5505,
    label: { bg: "linear-gradient(140deg,#5c4a72,#322244)", ink: "#e8dcf3" },
    liner: "Celeste Holloway grew up in a lighthouse and writes like it. <em>Undertow</em> is the deep pressing of the crate — a bass line you feel in the floorboards, bells that surface and sink. The poem is a warning and an invitation at once, which is also how she swims.",
    lyrics: [
      [4,  "The water keeps a ledger of its own,"],
      [12, "and everything we drop, it keeps in trust."],
      [20, "It writes in salt, it underlines in stone,"],
      [28, "it files our little ships away in rust."],
      [36, "Don't fight the pull, the swimmers all advise,"],
      [44, "the sea is stronger than the strongest arm."],
      [52, "So I lay back and let it close my eyes,"],
      [60, "and found the drowning quiet — calm — a charm."],
      [68, "Down here the light is blue-green, thin as breath,"],
      [76, "the undertow a hand that means no harm."],
      [84, "It carried me a mile from death — or depth —"],
      [92, "and left me on the morning, warm, unharmed."],
    ],
  },
  {
    title: "Last Dance of the Moths",
    artist: "Nocturne Society",
    mono: "Md",
    duration: 102,
    bpm: 82,
    root: 59,
    scale: [0, 3, 5, 7, 10, 12, 15],
    chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]],
    density: 0.85,
    hats: true,
    kick: true,
    seed: 6606,
    label: { bg: "linear-gradient(140deg,#e8a0b4,#a34e6a)", ink: "#2c1018" },
    liner: "The closing number of every Nocturne Society show, played while the crew dims the stage to a single lamp. <em>Last Dance of the Moths</em> is the fastest piece here and still a waltz against the dark — bells circling the melody like wings around a porch light. The poem explains itself, or doesn't.",
    lyrics: [
      [4,  "The porchlight throws its little amber feast,"],
      [12, "and out of nowhere, wings on wings convene."],
      [20, "They waltz in orbits, priest on papery priest,"],
      [28, "a ballroom of the almost-unseen."],
      [36, "No invitation but the burning bulb,"],
      [44, "no music but the flutter and the hush."],
      [52, "They dance as if the dark were theirs to gulf,"],
      [60, "they love the light too closely, and too much."],
      [68, "At four a.m. the bulb gives up its glow,"],
      [76, "the dancers settle, folded, on the wall."],
      [84, "We flick the switch, we are the last to know:"],
      [92, "the moths have ended summer after all."],
    ],
  },
];

/* ---------------- tiny utils ---------------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fmt(sec) {
  sec = Math.max(0, Math.floor(sec));
  return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
}
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- DOM ---------------- */
const $ = (id) => document.getElementById(id);
const vinyl = $("vinyl"), tonearm = $("tonearm"), ringFill = $("ringFill");
const vinylLabel = $("vinylLabel"), labelMono = $("labelMono"),
  labelKicker = $("labelKicker"), labelTitle = $("labelTitle");
const npArtist = $("npArtist"), npTitle = $("npTitle");
const timeCur = $("timeCur"), timeTotal = $("timeTotal");
const btnPlay = $("btnPlay"), btnPrev = $("btnPrev"), btnNext = $("btnNext");
const btnCrackle = $("btnCrackle"), volInput = $("vol");
const stylusLight = $("stylusLight"), ledgerText = $("ledgerText");
const lyricsScroll = $("lyricsScroll"), lyricsList = $("lyricsList");
const crateGrid = $("crateGrid");
const linerToggle = $("linerToggle"), linerBody = $("linerBody"),
  linerText = $("linerText"), linerBox = linerToggle.parentElement;
const toasts = $("toasts");

const RING_C = 2 * Math.PI * 174;
ringFill.style.strokeDasharray = String(RING_C);
ringFill.style.strokeDashoffset = String(RING_C);

/* ---------------- toast ---------------- */
function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  toasts.appendChild(el);
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), 320);
  }, 2400);
  while (toasts.children.length > 3) toasts.firstChild.remove();
}

/* ============================================================
   AUDIO ENGINE
   ============================================================ */
let ac = null;
let master, delaySend, crackleGain, noiseBuf;
let playing = false;
let posBase = 0;      // position (sec) at tBase
let tBase = 0;        // ac.currentTime when posBase was set
let events = [];
let ptr = 0;
let schedTimer = null;
let curTrack = 0;
let crackleOn = true;

const LOOKAHEAD = 0.28;

function initAudio() {
  if (ac) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  ac = new AC();

  master = ac.createGain();
  master.gain.value = Math.pow(volInput.value / 100, 1.6) * 0.9;
  master.connect(ac.destination);

  // feedback delay for bells
  const delay = ac.createDelay(1.2);
  delay.delayTime.value = 0.46;
  const fb = ac.createGain(); fb.gain.value = 0.42;
  const wet = ac.createGain(); wet.gain.value = 0.3;
  delaySend = ac.createGain(); delaySend.gain.value = 1;
  delaySend.connect(delay);
  delay.connect(fb); fb.connect(delay);
  delay.connect(wet); wet.connect(master);

  // shared noise buffer (hats + crackle)
  const len = ac.sampleRate * 2;
  noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
  const data = noiseBuf.getChannelData(0);
  const rnd = mulberry32(777);
  for (let i = 0; i < len; i++) {
    // mostly silence with sparse vinyl pops + a bed of soft hiss
    const pop = rnd() > 0.9992 ? (rnd() * 2 - 1) * 0.9 : 0;
    data[i] = (rnd() * 2 - 1) * 0.05 + pop;
  }

  // crackle loop
  const src = ac.createBufferSource();
  src.buffer = noiseBuf; src.loop = true;
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = 5200;
  crackleGain = ac.createGain();
  crackleGain.gain.value = 0;
  src.connect(lp); lp.connect(crackleGain); crackleGain.connect(master);
  src.start();
}

function pos() {
  if (!ac) return posBase;
  return playing ? posBase + (ac.currentTime - tBase) : posBase;
}

/* ---------- event compilation ---------- */
function buildEvents(tr) {
  const ev = [];
  const spb = 60 / tr.bpm;
  const barLen = spb * 4;
  const nBars = Math.ceil(tr.duration / barLen);
  const rnd = mulberry32(tr.seed);
  const rootF = 440 * Math.pow(2, (tr.root - 69) / 12);

  for (let b = 0; b < nBars; b++) {
    const t0 = b * barLen;
    const chord = tr.chords[b % tr.chords.length];
    if (t0 < tr.duration - 1) {
      ev.push({ t: t0 + 0.02, type: "pad", dur: barLen * 1.08, chord, rootF });
      ev.push({ t: t0, type: "bass", f: rootF * Math.pow(2, chord[0] / 12) / 2, dur: barLen * 0.92 });
      if (tr.kick) ev.push({ t: t0, type: "kick" });
    }
    if (tr.hats) {
      for (let h = 0; h < 8; h++) {
        if (h % 2 === 0 && rnd() < 0.45) continue;
        const ht = t0 + h * (barLen / 8);
        if (ht < tr.duration - 0.5) {
          ev.push({ t: ht, type: "hat", vel: (h % 2 ? 0.9 : 0.4) * (0.7 + rnd() * 0.3) });
        }
      }
    }
  }

  // melody: bells phrased along the lyric lines
  const lines = tr.lyrics;
  let deg = Math.floor(rnd() * tr.scale.length);
  for (let i = 0; i < lines.length; i++) {
    if (rnd() > tr.density) continue; // breathe — some lines are pure pads
    const lt = lines[i][0];
    const next = i + 1 < lines.length ? lines[i + 1][0] : tr.duration;
    const span = Math.max(2.2, next - lt - 0.8);
    const n = 2 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const nt = lt + 0.5 + (span - 0.9) * (n === 1 ? 0 : k / (n - 1)) + rnd() * 0.14;
      deg += Math.floor(rnd() * 5) - 2; // random walk
      deg = clamp(deg, 0, tr.scale.length - 1);
      if (nt < tr.duration - 1) {
        ev.push({
          t: nt, type: "bell",
          f: rootF * Math.pow(2, (tr.scale[deg] + 12) / 12),
          dur: 1.3 + rnd() * 0.7,
          vel: 0.7 + rnd() * 0.3,
        });
      }
    }
  }

  ev.sort((a, b) => a.t - b.t);
  return ev;
}

function ptrFor(p) {
  let lo = 0, hi = events.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (events[mid].t < p - 0.05) lo = mid + 1; else hi = mid;
  }
  return lo;
}

/* ---------- voices ---------- */
function vPad(ev, when) {
  const g = ac.createGain();
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = 950; lp.Q.value = 0.4;
  lp.connect(g); g.connect(master);

  const atk = Math.min(1.4, ev.dur * 0.3);
  const rel = Math.min(1.8, ev.dur * 0.4);
  const peak = 0.05 + 0.014 * ev.chord.length;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(peak, when + atk);
  g.gain.setValueAtTime(peak, when + ev.dur - rel);
  g.gain.linearRampToValueAtTime(0.0001, when + ev.dur);

  for (const semi of ev.chord) {
    const f = ev.rootF * Math.pow(2, semi / 12);
    for (const det of [[0, "sine"], [7, "triangle"], [-6, "triangle"]]) {
      const o = ac.createOscillator();
      o.type = det[1];
      o.frequency.value = f;
      o.detune.value = det[0];
      const og = ac.createGain();
      og.gain.value = det[1] === "sine" ? 0.6 : 0.22;
      o.connect(og); og.connect(lp);
      o.start(when);
      o.stop(when + ev.dur + 0.1);
    }
  }
}

function vBass(ev, when) {
  const o = ac.createOscillator();
  o.type = "sine"; o.frequency.value = ev.f;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(0.22, when + 0.25);
  g.gain.setValueAtTime(0.22, when + ev.dur * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, when + ev.dur);
  o.connect(g); g.connect(master);
  o.start(when); o.stop(when + ev.dur + 0.05);
}

function vBell(ev, when) {
  const o = ac.createOscillator();
  o.type = "triangle"; o.frequency.value = ev.f;
  const o2 = ac.createOscillator();
  o2.type = "sine"; o2.frequency.value = ev.f * 2.01;
  const g = ac.createGain();
  const peak = 0.14 * ev.vel;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(peak, when + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, when + ev.dur);
  const g2 = ac.createGain(); g2.gain.value = 0.25;
  o.connect(g); o2.connect(g2); g2.connect(g);
  g.connect(master);
  const send = ac.createGain(); send.gain.value = 0.55;
  g.connect(send); send.connect(delaySend);
  o.start(when); o2.start(when);
  o.stop(when + ev.dur + 0.05); o2.stop(when + ev.dur + 0.05);
}

function vKick(when) {
  const o = ac.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(130, when);
  o.frequency.exponentialRampToValueAtTime(42, when + 0.11);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(0.16, when + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.3);
  o.connect(g); g.connect(master);
  o.start(when); o.stop(when + 0.35);
}

function vHat(ev, when) {
  const src = ac.createBufferSource();
  src.buffer = noiseBuf;
  src.playbackRate.value = 1.6;
  const hp = ac.createBiquadFilter();
  hp.type = "highpass"; hp.frequency.value = 7800;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.035 * ev.vel, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
  src.connect(hp); hp.connect(g); g.connect(master);
  src.start(when, Math.random() * 1.2, 0.1);
  src.stop(when + 0.1);
}

function scheduleEvent(ev, when) {
  switch (ev.type) {
    case "pad": vPad(ev, when); break;
    case "bass": vBass(ev, when); break;
    case "bell": vBell(ev, when); break;
    case "kick": vKick(when); break;
    case "hat": vHat(ev, when); break;
  }
}

/* ---------- scheduler ---------- */
function schedTick() {
  if (!playing || !ac) return;
  const now = ac.currentTime;
  const horizon = posBase + (now - tBase) + LOOKAHEAD;
  while (ptr < events.length) {
    const ev = events[ptr];
    if (ev.t > horizon) break;
    const when = tBase + (ev.t - posBase);
    if (when >= now - 0.09) scheduleEvent(ev, Math.max(when, now + 0.005));
    ptr++;
  }
}

function startScheduler() {
  stopScheduler();
  schedTimer = setInterval(schedTick, 50);
}
function stopScheduler() {
  if (schedTimer) { clearInterval(schedTimer); schedTimer = null; }
}

/* ---------- transport ---------- */
function ensureCtx() {
  initAudio();
  if (ac.state === "suspended") ac.resume();
}

function play() {
  ensureCtx();
  if (playing) return;
  if (posBase >= cur().duration - 0.2) posBase = 0;
  playing = true;
  tBase = ac.currentTime;
  ptr = ptrFor(posBase);
  startScheduler();
  updateCrackle();
  syncTransportUI();
}

function pause() {
  if (!playing) return;
  posBase = pos();
  playing = false;
  stopScheduler();
  updateCrackle();
  syncTransportUI();
}

function togglePlay() {
  if (playing) pause(); else play();
}

function seekTo(p, autoplay) {
  const tr = cur();
  posBase = clamp(p, 0, tr.duration - 0.05);
  if (playing && ac) {
    tBase = ac.currentTime;
    ptr = ptrFor(posBase);
  }
  refreshLyrics();
  updateProgress(posBase);
  if (autoplay && !playing) play();
}

function cur() { return TRACKS[curTrack]; }

function updateCrackle() {
  if (!ac) return;
  const target = crackleOn && playing ? 0.012 : 0;
  crackleGain.gain.setTargetAtTime(target, ac.currentTime, 0.4);
}

function syncTransportUI() {
  btnPlay.classList.toggle("playing", playing);
  btnPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
  vinyl.classList.toggle("playing", playing);
  tonearm.classList.toggle("on", playing);
  stylusLight.classList.toggle("lit", playing);
  ledgerText.textContent = playing
    ? "NOW PLAYING — SIDE A"
    : (posBase > 0.1 ? "STYLUS LIFTED — PAUSED" : "STYLUS RESTING");
  const card = crateGrid.children[curTrack];
  if (card) card.classList.toggle("paused", !playing && posBase > 0);
}

/* ---------- track switching ---------- */
function loadTrack(idx, opts) {
  opts = opts || {};
  const wasPlaying = playing;
  if (playing) { posBase = 0; playing = false; stopScheduler(); }

  curTrack = ((idx % TRACKS.length) + TRACKS.length) % TRACKS.length;
  const tr = cur();
  posBase = 0;
  events = buildEvents(tr);
  ptr = 0;

  // label + now playing
  vinylLabel.style.background = tr.label.bg;
  vinylLabel.style.color = tr.label.ink;
  labelMono.textContent = tr.mono;
  labelKicker.textContent = tr.artist.toUpperCase();
  labelTitle.textContent = tr.title.toUpperCase();
  npArtist.textContent = tr.artist;
  npTitle.textContent = tr.title;
  timeTotal.textContent = fmt(tr.duration);
  linerText.innerHTML = tr.liner;

  renderLyrics(tr);
  renderCrateState();
  updateProgress(0);
  refreshLyrics();

  if (!opts.silent && !opts.first) {
    toast("Side " + String.fromCharCode(65 + curTrack) + " — " + tr.title + " · " + tr.artist);
  }
  if (wasPlaying || opts.autoplay) play(); else syncTransportUI();
}

function changeTrack(idx, autoplay) {
  if (idx === curTrack && posBase > 0) { seekTo(0, true); return; }
  if (reduceMotion) { loadTrack(idx, { autoplay: autoplay !== false }); return; }
  vinyl.classList.add("flip-out");
  setTimeout(() => {
    vinyl.classList.remove("flip-out");
    loadTrack(idx, { autoplay: autoplay !== false });
    vinyl.classList.add("flip-in");
    setTimeout(() => vinyl.classList.remove("flip-in"), 380);
  }, 220);
}

function next(auto) {
  changeTrack((curTrack + 1) % TRACKS.length, true);
  if (auto) toast("The needle wanders on — next side.");
}
function prev() {
  if (pos() > 4) { seekTo(0, playing); return; } // rewind first
  changeTrack((curTrack - 1 + TRACKS.length) % TRACKS.length, playing);
}

/* ============================================================
   LYRICS (karaoke)
   ============================================================ */
let lineEls = [];
let curLine = -1;

function renderLyrics(tr) {
  lyricsList.innerHTML = "";
  curLine = -1;
  lineEls = tr.lyrics.map((ln, i) => {
    const li = document.createElement("li");
    li.className = "lyric-line future";
    li.dataset.t = ln[0];
    const num = document.createElement("span");
    num.className = "lyric-num";
    num.textContent = String(i + 1).padStart(2, "0");
    const txt = document.createElement("span");
    txt.className = "lyric-text";
    txt.textContent = ln[1];
    li.appendChild(num); li.appendChild(txt);
    li.addEventListener("click", () => {
      seekTo(ln[0] + 0.02, true);
      toast("Needle dropped — " + fmt(ln[0]));
    });
    lyricsList.appendChild(li);
    return li;
  });
}

function lyricIndexAt(p) {
  const tr = cur();
  let idx = -1;
  for (let i = 0; i < tr.lyrics.length; i++) {
    if (tr.lyrics[i][0] <= p) idx = i; else break;
  }
  return idx;
}

function refreshLyrics() {
  const p = posBase;
  const idx = lyricIndexAt(p);
  curLine = idx;
  lineEls.forEach((el, i) => {
    el.classList.toggle("past", idx >= 0 && i < idx);
    el.classList.toggle("now", i === idx);
    el.classList.toggle("future", i > idx || idx === -1);
  });
}

function updateLyricsScroll() {
  const p = pos();
  const idx = lyricIndexAt(p);
  if (idx !== curLine) {
    curLine = idx;
    lineEls.forEach((el, i) => {
      el.classList.toggle("past", idx >= 0 && i < idx);
      el.classList.toggle("now", i === idx);
      el.classList.toggle("future", i > idx || idx === -1);
    });
    if (idx >= 0 && lineEls[idx]) {
      const el = lineEls[idx];
      const target = el.offsetTop - lyricsScroll.clientHeight / 2 + el.clientHeight;
      lyricsScroll.scrollTo({
        top: Math.max(0, target),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
  }
}

/* ---------- progress ---------- */
function updateProgress(p) {
  const tr = cur();
  const frac = clamp(p / tr.duration, 0, 1);
  ringFill.style.strokeDashoffset = String(RING_C * (1 - frac));
  timeCur.textContent = fmt(p);
}

/* ---------- rAF loop ---------- */
function frame() {
  if (playing && ac) {
    const p = pos();
    updateProgress(p);
    updateLyricsScroll();
    if (p >= cur().duration) {
      posBase = 0;
      next(true);
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ============================================================
   CRATE (track list)
   ============================================================ */
function buildCrate() {
  crateGrid.innerHTML = "";
  TRACKS.forEach((tr, i) => {
    const card = document.createElement("button");
    card.className = "crate-card";
    card.type = "button";

    const disc = document.createElement("span");
    disc.className = "mini-disc";
    const lab = document.createElement("span");
    lab.className = "mini-label";
    lab.style.background = tr.label.bg;
    lab.style.color = tr.label.ink;
    lab.textContent = tr.mono;
    disc.appendChild(lab);

    const info = document.createElement("span");
    info.className = "crate-info";
    const song = document.createElement("span");
    song.className = "crate-song"; song.textContent = tr.title;
    const art = document.createElement("span");
    art.className = "crate-artist"; art.textContent = tr.artist;
    info.appendChild(song); info.appendChild(art);

    const meta = document.createElement("span");
    meta.className = "crate-meta";
    const dur = document.createElement("span");
    dur.className = "crate-dur"; dur.textContent = fmt(tr.duration);
    const eq = document.createElement("span");
    eq.className = "crate-eq";
    eq.innerHTML = "<span></span><span></span><span></span>";
    meta.appendChild(dur); meta.appendChild(eq);

    card.appendChild(disc); card.appendChild(info); card.appendChild(meta);
    card.addEventListener("click", () => changeTrack(i, true));
    crateGrid.appendChild(card);
  });
}

function renderCrateState() {
  Array.from(crateGrid.children).forEach((card, i) => {
    card.classList.toggle("active", i === curTrack);
    if (i !== curTrack) card.classList.remove("paused");
  });
}

/* ============================================================
   CONTROLS
   ============================================================ */
btnPlay.addEventListener("click", togglePlay);
btnNext.addEventListener("click", () => next(false));
btnPrev.addEventListener("click", prev);

btnCrackle.addEventListener("click", () => {
  crackleOn = !crackleOn;
  btnCrackle.classList.toggle("off", !crackleOn);
  updateCrackle();
  toast(crackleOn ? "Crackle on — the wax is warm." : "Crackle off — clean as tape.");
});

volInput.addEventListener("input", () => {
  const v = volInput.value / 100;
  volInput.style.setProperty("--fill", volInput.value + "%");
  if (ac) master.gain.setTargetAtTime(Math.pow(v, 1.6) * 0.9, ac.currentTime, 0.05);
});

linerToggle.addEventListener("click", () => {
  const open = linerBox.classList.toggle("open");
  linerToggle.setAttribute("aria-expanded", open ? "true" : "false");
});

document.addEventListener("keydown", (e) => {
  if (e.code !== "Space") return;
  const tag = (e.target && e.target.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (tag === "BUTTON") return; // keyboard users: space activates the focused button
  e.preventDefault();
  togglePlay();
});

// after a MOUSE click on any control, release focus so spacebar stays the
// global play/pause shortcut; keyboard focus (detail === 0) is untouched
document.addEventListener("click", (e) => {
  if (e.detail > 0 && e.target instanceof HTMLElement) {
    const btn = e.target.closest("button");
    if (btn) btn.blur();
  }
});

/* ---------- init ---------- */
buildCrate();
loadTrack(0, { first: true, silent: true });
syncTransportUI();
setTimeout(() => {
  if (!playing) toast("Press play — the tonearm knows the way.");
}, 2600);
