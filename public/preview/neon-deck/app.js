/* ============================================================
   NEON DECK — synthwave boombox engine
   All audio synthesized live with the Web Audio API.
   Plain script, no modules — must run from file://
   ============================================================ */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(id) { return document.getElementById(id); }

  /* ----------------------------------------------------------
     TRACK DATA — 6 fictional synthwave tapes.
     bass/prog are midi note arrays (one per bar),
     arpChord: semitone offsets added to each chord root,
     patterns are 16-step strings (one bar), cycled.
     ---------------------------------------------------------- */
  var TRACKS = [
    {
      title: "NIGHT DRIVE", artist: "CHROME SUNSET",
      vibe: "Midnight freeway cruise control",
      c1: "#ff2e88", c2: "#7a1e63", c3: "#29e6ff",
      bpm: 108, lengthBars: 32,
      prog: [45, 41, 48, 43],           // Am F C G
      bassPat: "x.x.x.xx..x.x...",
      bassOct: 0,
      arpChord: [0, 3, 7, 12],
      arpPat: "xoxoxoxoxoxoxoxo",
      arpOct: 2, arpWave: "square",
      kickPat: "x...x...x...x...",
      snrPat: "....x.......x...",
      hatPat: "x.x.x.x.x.x.x.x.",
      padGain: 0.30, arpGain: 0.16, bassGain: 0.50
    },
    {
      title: "PALM STATIC", artist: "LASERDUST",
      vibe: "VHS sunsets and broken antennas",
      c1: "#29e6ff", c2: "#1e5e8a", c3: "#ffb347",
      bpm: 100, lengthBars: 32,
      prog: [50, 46, 53, 48],           // Dm Bb Gm C(ish)
      bassPat: "x..x....x..x..x.",
      bassOct: 0,
      arpChord: [0, 3, 7, 10],
      arpPat: "x..ox..oxox..ox.",
      arpOct: 2, arpWave: "sawtooth",
      kickPat: "x...x...x...x...",
      snrPat: "....x.......x..x",
      hatPat: "..x...x...x...xx",
      padGain: 0.38, arpGain: 0.15, bassGain: 0.46
    },
    {
      title: "MALIBU REVENGE", artist: "NEON FALCON",
      vibe: "Chopper bikes over the canyon",
      c1: "#ffb347", c2: "#b3521e", c3: "#ff2e88",
      bpm: 118, lengthBars: 32,
      prog: [40, 40, 45, 43],           // E minor drive
      bassPat: "x.xx.x.xx.xx.xxx",
      bassOct: 0,
      arpChord: [0, 3, 7, 12],
      arpPat: "xoxxoxxxoxxoxoxx",
      arpOct: 1, arpWave: "sawtooth",
      kickPat: "x...x...x...x.x.",
      snrPat: "....x.......x...",
      hatPat: "xxxxxxxxxxxxxxxx",
      padGain: 0.24, arpGain: 0.18, bassGain: 0.52
    },
    {
      title: "GRIDRUNNER", artist: "VECTORWAVE",
      vibe: "Tron-lines out to the horizon",
      c1: "#9dff57", c2: "#1e7a4a", c3: "#29e6ff",
      bpm: 126, lengthBars: 32,
      prog: [38, 38, 41, 36],           // D minor grid
      bassPat: "xxxxxxxxxxxxxxxx",
      bassOct: 0,
      arpChord: [0, 3, 7, 12],
      arpPat: "xoxoxoxoxoxoxoxo",
      arpOct: 2, arpWave: "square",
      kickPat: "x...x...x...x...",
      snrPat: "....x.......x...",
      hatPat: "x.xxx.xxx.xxx.xx",
      padGain: 0.22, arpGain: 0.17, bassGain: 0.46
    },
    {
      title: "TURBO KISS", artist: "MIAMI GHOST",
      vibe: "Neon motel signs in the rain",
      c1: "#ff5ec4", c2: "#8a1e7a", c3: "#9dff57",
      bpm: 104, lengthBars: 32,
      prog: [41, 45, 38, 40],           // F Am Cm Dm-ish sway
      bassPat: "x....x....x.x...",
      bassOct: 0,
      arpChord: [0, 4, 7, 11],
      arpPat: "x..x.o..x..x.o..",
      arpOct: 2, arpWave: "triangle",
      kickPat: "x.....x.x.......",
      snrPat: "....x.......x...",
      hatPat: "x.x.xxx.x.x.xxx.",
      padGain: 0.40, arpGain: 0.19, bassGain: 0.42
    },
    {
      title: "AFTERBURNER", artist: "RAYGUN GOTHIC",
      vibe: "Test pilots never look back",
      c1: "#29e6ff", c2: "#1e3a8a", c3: "#ff2e88",
      bpm: 130, lengthBars: 32,
      prog: [43, 41, 46, 48],           // G F Bb C liftoff
      bassPat: "x.x.xx.x.x.x.xx.",
      bassOct: 0,
      arpChord: [0, 4, 7, 12],
      arpPat: "xxoxxxoxxxoxxxox",
      arpOct: 2, arpWave: "sawtooth",
      kickPat: "x...x...x...x.x.",
      snrPat: "....x..x....x...",
      hatPat: "xxxxxxxxxxxxxx.x",
      padGain: 0.26, arpGain: 0.16, bassGain: 0.54
    }
  ];

  var EQ_FREQS = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000];
  var EQ_LABELS = ["60", "170", "310", "600", "1K", "3K", "6K", "12K", "14K", "16K"];
  var EQ_PRESETS = {
    flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    bass: [9, 8, 6, 3, 0, -1, 0, 1, 1, 1],
    tape: [3, 5, 4, 2, 1, 0, -2, -5, -7, -9],
    club: [7, 5, 3, 1, 0, 2, 4, 5, 3, 2]
  };

  /* ----------------------------------------------------------
     STATE
     ---------------------------------------------------------- */
  var state = {
    ctx: null, built: false,
    power: false,
    tapeLoaded: false,
    trackIndex: -1,
    ejected: false,
    playing: false,
    winding: false,
    posStep: 0,
    counterOffset: 0,
    volume: 75,
    hissOn: true,
    eqVals: EQ_PRESETS.flat.slice(),
    timer: null,
    nextNoteTime: 0,
    schedStep: 0
  };

  var NODES = {};   // audio graph nodes
  var LOOKAHEAD = 0.14;   // seconds
  var TICK_MS = 30;

  /* ----------------------------------------------------------
     DOM refs
     ---------------------------------------------------------- */
  var boombox = $("boombox");
  var cassette = $("cassette");
  var lcdText = $("lcdText");
  var counterEl = $("counter");
  var cassTitle = $("cassTitle");
  var spoolTapeL = $("spoolTapeL");
  var spoolTapeR = $("spoolTapeR");
  var toastEl = $("toast");

  /* ----------------------------------------------------------
     TOAST
     ---------------------------------------------------------- */
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  /* ----------------------------------------------------------
     AUDIO GRAPH
     ---------------------------------------------------------- */
  function ensureCtx() {
    if (state.ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { toast("WEB AUDIO NOT SUPPORTED IN THIS BROWSER"); return; }
    var ctx = new AC();
    state.ctx = ctx;

    // master chain: bus -> deckGain (transport mute) -> EQ chain -> master -> analyser -> out
    var bus = ctx.createGain();
    var deck = ctx.createGain();
    bus.connect(deck);

    var prev = deck;
    NODES.eq = [];
    for (var i = 0; i < EQ_FREQS.length; i++) {
      var f = ctx.createBiquadFilter();
      if (i === 0) f.type = "lowshelf";
      else if (i === EQ_FREQS.length - 1) f.type = "highshelf";
      else f.type = "peaking";
      f.frequency.value = EQ_FREQS[i];
      f.Q.value = 1.1;
      f.gain.value = state.eqVals[i];
      prev.connect(f);
      prev = f;
      NODES.eq.push(f);
    }

    var master = ctx.createGain();
    master.gain.value = volCurve(state.volume);
    var analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;
    prev.connect(master);
    master.connect(analyser);
    analyser.connect(ctx.destination);

    // dotted-eighth echo for arps
    var echoIn = ctx.createGain();
    echoIn.gain.value = 1;
    var delay = ctx.createDelay(1.5);
    var fb = ctx.createGain(); fb.gain.value = 0.34;
    var echoOut = ctx.createGain(); echoOut.gain.value = 0.5;
    echoIn.connect(delay);
    delay.connect(fb); fb.connect(delay);
    delay.connect(echoOut);
    echoOut.connect(bus);

    // tape hiss: filtered noise, only audible while powered
    var noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var nd = noiseBuf.getChannelData(0);
    for (var n = 0; n < nd.length; n++) nd[n] = Math.random() * 2 - 1;
    var hissSrc = ctx.createBufferSource();
    hissSrc.buffer = noiseBuf; hissSrc.loop = true;
    var hissHp = ctx.createBiquadFilter(); hissHp.type = "highpass"; hissHp.frequency.value = 3200;
    var hissLp = ctx.createBiquadFilter(); hissLp.type = "lowpass"; hissLp.frequency.value = 9500;
    var hissGain = ctx.createGain(); hissGain.gain.value = 0;
    hissSrc.connect(hissHp); hissHp.connect(hissLp); hissLp.connect(hissGain);
    hissGain.connect(master);
    hissSrc.start();

    // shared drum noise buffer
    NODES.bus = bus;
    NODES.deck = deck;
    NODES.master = master;
    NODES.analyser = analyser;
    NODES.echoIn = echoIn;
    NODES.delay = delay;
    NODES.hissGain = hissGain;
    NODES.noiseBuf = noiseBuf;

    state.built = true;
    applyHiss();
  }

  function volCurve(v) { return Math.pow(v / 100, 1.6) * 0.9; }

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ----------------------------------------------------------
     INSTRUMENT VOICES
     ---------------------------------------------------------- */
  function playKick(t) {
    var ctx = state.ctx;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(155, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.11);
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g); g.connect(NODES.bus);
    o.start(t); o.stop(t + 0.26);
  }

  function playSnare(t) {
    var ctx = state.ctx;
    // noise burst
    var src = ctx.createBufferSource();
    src.buffer = NODES.noiseBuf;
    var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1900; bp.Q.value = 0.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
    src.connect(bp); bp.connect(g); g.connect(NODES.bus);
    src.start(t, Math.random() * 0.8); src.stop(t + 0.2);
    // gated-reverb-ish tail echo
    var g2 = ctx.createGain(); g2.gain.value = 0.35;
    bp.connect(g2); g2.connect(NODES.echoIn);
    // body snap
    var o = ctx.createOscillator();
    o.type = "triangle"; o.frequency.setValueAtTime(215, t);
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.28, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(og); og.connect(NODES.bus);
    o.start(t); o.stop(t + 0.09);
  }

  function playHat(t, accent) {
    var ctx = state.ctx;
    var src = ctx.createBufferSource();
    src.buffer = NODES.noiseBuf;
    var hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 7800;
    var g = ctx.createGain();
    var amp = accent ? 0.16 : 0.09;
    g.gain.setValueAtTime(amp, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    src.connect(hp); hp.connect(g); g.connect(NODES.bus);
    src.start(t, Math.random() * 0.8); src.stop(t + 0.06);
  }

  function playBass(t, midi, dur, track) {
    var ctx = state.ctx;
    var o = ctx.createOscillator();
    var o2 = ctx.createOscillator();
    o.type = "sawtooth"; o2.type = "square";
    var hz = midiHz(midi + track.bassOct * 12);
    o.frequency.value = hz;
    o2.frequency.value = hz / 2;
    var lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 4;
    lp.frequency.setValueAtTime(1200, t);
    lp.frequency.exponentialRampToValueAtTime(420, t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0, t);
    g.gain.linearRampToValueAtTime(track.bassGain * 0.62, t + 0.008);
    g.gain.setValueAtTime(track.bassGain * 0.62, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    var g2 = ctx.createGain(); g2.gain.value = 0.35;
    o.connect(lp); o2.connect(g2); g2.connect(lp);
    lp.connect(g); g.connect(NODES.bus);
    o.start(t); o.stop(t + dur + 0.02);
    o2.start(t); o2.stop(t + dur + 0.02);
  }

  function playArp(t, midi, track) {
    var ctx = state.ctx;
    var o = ctx.createOscillator();
    o.type = track.arpWave;
    o.frequency.value = midiHz(midi + track.arpOct * 12);
    var g = ctx.createGain();
    g.gain.setValueAtTime(track.arpGain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    var lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 5200;
    o.connect(lp); lp.connect(g);
    g.connect(NODES.bus);
    g.connect(NODES.echoIn);
    o.start(t); o.stop(t + 0.18);
  }

  function playPad(t, rootMidi, chord, dur, track) {
    var ctx = state.ctx;
    var lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 1500; lp.Q.value = 0.5;
    var g = ctx.createGain();
    var amp = track.padGain / chord.length;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + dur * 0.3);
    g.gain.setValueAtTime(amp, t + dur * 0.75);
    g.gain.linearRampToValueAtTime(0.0001, t + dur * 1.02);
    lp.connect(g); g.connect(NODES.bus);
    for (var i = 0; i < chord.length; i++) {
      var base = midiHz(rootMidi + 12 + chord[i]);
      for (var d = -1; d <= 1; d += 2) {
        var o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = base;
        o.detune.value = d * 9;
        o.connect(lp);
        o.start(t); o.stop(t + dur * 1.05);
      }
    }
  }

  // fast tape-whine for FF/REW
  function playWhine(dir) {
    if (!state.ctx || !state.power) return;
    var ctx = state.ctx;
    var t = ctx.currentTime + 0.01;
    var o = ctx.createOscillator();
    o.type = "sine";
    if (dir > 0) {
      o.frequency.setValueAtTime(480, t);
      o.frequency.exponentialRampToValueAtTime(2600, t + 0.34);
    } else {
      o.frequency.setValueAtTime(2400, t);
      o.frequency.exponentialRampToValueAtTime(460, t + 0.34);
    }
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    o.connect(g); g.connect(NODES.master);
    o.start(t); o.stop(t + 0.4);
    // fluttery noise
    var src = ctx.createBufferSource();
    src.buffer = NODES.noiseBuf;
    var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2;
    bp.frequency.setValueAtTime(dir > 0 ? 1400 : 3600, t);
    bp.frequency.exponentialRampToValueAtTime(dir > 0 ? 4200 : 1100, t + 0.34);
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.07, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    src.connect(bp); bp.connect(ng); ng.connect(NODES.master);
    src.start(t, 0.3); src.stop(t + 0.4);
  }

  // mechanical clunk for eject / insert
  function playClunk() {
    if (!state.ctx || !state.power) return;
    var ctx = state.ctx;
    var t = ctx.currentTime + 0.01;
    var o = ctx.createOscillator();
    o.type = "square"; o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.07);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 500;
    o.connect(lp); lp.connect(g); g.connect(NODES.master);
    o.start(t); o.stop(t + 0.1);
  }

  /* ----------------------------------------------------------
     SEQUENCER
     ---------------------------------------------------------- */
  function currentTrack() { return TRACKS[state.trackIndex]; }

  function stepDur(track) { return 60 / track.bpm / 4; }  // 16th note
  function barDur(track) { return 60 / track.bpm * 4; }
  function totalSteps(track) { return track.lengthBars * 16; }

  function tick() {
    if (!state.playing || !state.ctx) return;
    var track = currentTrack();
    if (!track) return;
    var ctx = state.ctx;
    while (state.nextNoteTime < ctx.currentTime + LOOKAHEAD) {
      scheduleStep(state.schedStep, state.nextNoteTime, track);
      state.nextNoteTime += stepDur(track);
      state.schedStep++;
    }
    // position tracking follows the transport clock
    var elapsedSteps = Math.floor((ctx.currentTime - transportStartTime) / stepDur(track)) + transportStartStep;
    if (elapsedSteps !== state.posStep) {
      state.posStep = elapsedSteps;
      updateCounter();
      updateSpools();
      if (state.posStep >= totalSteps(track)) {
        advanceTrack();
      }
    }
  }

  var transportStartTime = 0;
  var transportStartStep = 0;

  function scheduleStep(step, t, track) {
    var total = totalSteps(track);
    if (step >= total) return;
    var bar = Math.floor(step / 16) % 4;        // 4-bar chord cycle
    var s16 = step % 16;
    var root = track.prog[bar];
    var sd = stepDur(track);

    if (track.kickPat[s16] === "x") playKick(t);
    if (track.snrPat[s16] === "x") playSnare(t);
    if (track.hatPat[s16] === "x") playHat(t, s16 % 4 === 2);

    if (track.bassPat[s16] === "x") playBass(t, root - 12, sd * 0.92, track);

    // arp: walk chord tones by step index
    if (track.arpPat[s16] === "x" || track.arpPat[s16] === "o") {
      var chord = track.arpChord;
      var idx = (step * 2 + (track.arpPat[s16] === "o" ? 1 : 0)) % chord.length;
      playArp(t, root + chord[idx] + 12, track);
    }

    // pad at the start of every bar
    if (s16 === 0) playPad(t, root, track.arpChord.slice(0, 3), barDur(track), track);
  }

  function startPlayback(fromStep) {
    var track = currentTrack();
    if (!track || state.playing) return;
    ensureCtx();
    if (!state.ctx) return;
    if (state.ctx.state === "suspended") state.ctx.resume();
    // restart at a beat boundary: round to nearest 16th (already integral)
    state.schedStep = fromStep;
    transportStartStep = fromStep;
    transportStartTime = state.ctx.currentTime + 0.06;
    state.nextNoteTime = transportStartTime;
    state.posStep = fromStep;
    NODES.deck.gain.cancelScheduledValues(state.ctx.currentTime);
    NODES.deck.gain.setTargetAtTime(1, state.ctx.currentTime, 0.02);
    state.playing = true;
    boombox.classList.add("playing");
    $("btnPlay").classList.add("active-key");
    state.timer = setInterval(tick, TICK_MS);
    applyHiss();
    tick();
    updateLcd();
  }

  function haltPlayback(resetPos) {
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
    state.playing = false;
    if (state.ctx) {
      NODES.deck.gain.setTargetAtTime(0, state.ctx.currentTime, 0.03);
      applyHiss();
    }
    boombox.classList.remove("playing");
    $("btnPlay").classList.remove("active-key");
    if (resetPos) {
      state.posStep = 0;
      state.counterOffset = 0;
      updateCounter();
      updateSpools();
    }
    updateLcd();
  }

  function advanceTrack() {
    // auto-advance to next tape side
    var next = (state.trackIndex + 1) % TRACKS.length;
    toast("AUTO-ADVANCE ▸ " + TRACKS[next].title);
    loadTrack(next, true);
  }

  /* ----------------------------------------------------------
     LCD / COUNTER / SPOOLS
     ---------------------------------------------------------- */
  function lcdMessage() {
    if (!state.power) return "";
    if (!state.tapeLoaded) return "NO TAPE · INSERT A CASSETTE";
    var tr = currentTrack();
    if (!tr) return "NO TAPE · INSERT A CASSETTE";
    var status = state.ejected ? "EJECTED" : state.playing ? "▶ PLAYING" : state.posStep > 0 ? "PAUSED" : "READY";
    return status + " · " + tr.artist + " — " + tr.title + " · SIDE A · " + tr.bpm + " BPM";
  }

  function updateLcd() {
    var msg = lcdMessage();
    if (!msg) {
      lcdText.textContent = "";
      return;
    }
    // duplicate for seamless marquee loop
    lcdText.textContent = msg + "  ▪  " + msg + "  ▪  ";
  }

  function counterValue() {
    var track = currentTrack();
    var pos = track ? state.posStep : 0;
    return Math.max(0, state.counterOffset + Math.floor(pos * 2.7)) % 1000;
  }

  function updateCounter() {
    var v = counterValue();
    var s = ("000" + v).slice(-3);
    var digits = counterEl.querySelectorAll("b");
    for (var i = 0; i < 3; i++) digits[i].textContent = s[i];
  }

  function updateSpools() {
    var track = currentTrack();
    if (!track) { setSpools(1, 0.25); return; }
    var p = Math.min(1, state.posStep / totalSteps(track));
    setSpools(1 - p * 0.72, 0.28 + p * 0.72);
  }

  function setSpools(leftFrac, rightFrac) {
    // spool radius scales with how much tape is wound on each side
    var l = 9 + leftFrac * 11;   // radius: 9..20px inside the 44px spool
    var r = 9 + rightFrac * 11;
    spoolTapeL.style.width = (l * 2) + "px";
    spoolTapeL.style.height = (l * 2) + "px";
    spoolTapeR.style.width = (r * 2) + "px";
    spoolTapeR.style.height = (r * 2) + "px";
  }

  /* ----------------------------------------------------------
     POWER / TAPE LOADING / TRANSPORT
     ---------------------------------------------------------- */
  function setPower(on) {
    ensureCtx();
    state.power = on;
    boombox.classList.toggle("powered", on);
    $("powerBtn").setAttribute("aria-pressed", on ? "true" : "false");
    if (on) {
      if (state.ctx && state.ctx.state === "suspended") state.ctx.resume();
      toast("POWER ON · ND-88 READY");
      applyHiss();
    } else {
      haltPlayback(true);
      if (NODES.hissGain && state.ctx) NODES.hissGain.gain.setTargetAtTime(0, state.ctx.currentTime, 0.05);
      if (state.ctx) {
        setTimeout(function () {
          if (!state.power && state.ctx.state === "running") state.ctx.suspend();
        }, 400);
      }
      toast("POWER OFF");
    }
    updateLcd();
  }

  function applyHiss() {
    if (!state.ctx || !NODES.hissGain) return;
    var target = (state.hissOn && state.power && state.playing) ? 0.011 : 0;
    NODES.hissGain.gain.setTargetAtTime(target, state.ctx.currentTime, 0.1);
  }

  function loadTrack(index, autoplay) {
    var tr = TRACKS[index];
    var wasPlaying = state.playing;
    haltPlayback(true);
    state.trackIndex = index;
    state.tapeLoaded = true;
    state.ejected = false;
    cassette.classList.remove("ejected");
    cassTitle.textContent = tr.title;
    // tint the cassette label with the tape colorway
    var label = cassette.querySelector(".cass-label");
    label.style.background = "linear-gradient(90deg, " + tr.c1 + ", " + tr.c2 + " 55%, " + tr.c3 + " 135%)";
    document.querySelectorAll(".tape-card").forEach(function (card, i) {
      card.classList.toggle("loaded", i === index);
    });
    state.posStep = 0;
    state.counterOffset = 0;
    updateCounter();
    updateSpools();
    updateLcd();
    if ((autoplay || wasPlaying) && state.power) {
      startPlayback(0);
    }
  }

  function requireTape() {
    if (!state.power) { toast("POWER IS OFF · FLIP THE POWER SWITCH"); return false; }
    if (!state.tapeLoaded) { toast("NO TAPE LOADED · PICK ONE FROM THE SHELF"); return false; }
    if (state.ejected) { toast("TAPE IS EJECTED · PUSH IT BACK IN"); return false; }
    return true;
  }

  function doSkip(dir) {
    if (!requireTape()) return;
    var next = (state.trackIndex + dir + TRACKS.length) % TRACKS.length;
    playWhine(dir);
    state.winding = true;
    boombox.classList.add("winding");
    var resume = state.playing;
    setTimeout(function () {
      state.winding = false;
      boombox.classList.remove("winding");
      loadTrack(next, resume);
      toast((dir > 0 ? "FF ▸▸ " : "◂◂ REW ") + TRACKS[next].title);
    }, 420);
  }

  function doEject() {
    if (!state.power) { toast("POWER IS OFF · FLIP THE POWER SWITCH"); return; }
    if (!state.tapeLoaded) { toast("NOTHING TO EJECT"); return; }
    if (state.ejected) { toast("ALREADY EJECTED"); return; }
    haltPlayback(false);
    state.ejected = true;
    cassette.classList.add("ejected");
    playClunk();
    toast("TAPE EJECTED · CLICK IT TO RESEAT");
    updateLcd();
  }

  function reseatTape() {
    if (!state.ejected) return;
    if (!state.power) { toast("POWER IS OFF · FLIP THE POWER SWITCH"); return; }
    state.ejected = false;
    cassette.classList.remove("ejected");
    playClunk();
    toast("TAPE SEATED · PRESS PLAY");
    updateLcd();
  }

  /* ----------------------------------------------------------
     EQ
     ---------------------------------------------------------- */
  function buildEq() {
    var wrap = $("eqSliders");
    for (var i = 0; i < EQ_FREQS.length; i++) {
      var slot = document.createElement("div");
      slot.className = "eq-slot";
      var rail = document.createElement("div");
      rail.className = "eq-rail";
      var input = document.createElement("input");
      input.type = "range";
      input.min = "-12";
      input.max = "12";
      input.step = "0.5";
      input.value = "0";
      input.setAttribute("aria-label", EQ_LABELS[i] + " Hz gain");
      input.dataset.band = String(i);
      rail.appendChild(input);
      var lab = document.createElement("span");
      lab.className = "eq-freq";
      lab.textContent = EQ_LABELS[i];
      slot.appendChild(rail);
      slot.appendChild(lab);
      wrap.appendChild(slot);
    }
    wrap.addEventListener("input", function (e) {
      var t = e.target;
      if (!t || t.type !== "range") return;
      var band = parseInt(t.dataset.band, 10);
      var v = parseFloat(t.value);
      state.eqVals[band] = v;
      if (NODES.eq && NODES.eq[band] && state.ctx) {
        NODES.eq[band].gain.setTargetAtTime(v, state.ctx.currentTime, 0.03);
      }
      document.querySelectorAll(".preset").forEach(function (p) { p.classList.remove("lit"); });
    });
  }

  function applyEqPreset(name) {
    var vals = EQ_PRESETS[name];
    if (!vals) return;
    var inputs = document.querySelectorAll("#eqSliders input[type=range]");
    var steps = reducedMotion ? 1 : 14;
    var frame = 0;
    var startVals = state.eqVals.slice();
    function animate() {
      frame++;
      var k = frame / steps;
      if (k > 1) k = 1;
      var ease = 1 - Math.pow(1 - k, 3);
      for (var i = 0; i < vals.length; i++) {
        var v = startVals[i] + (vals[i] - startVals[i]) * ease;
        state.eqVals[i] = v;
        if (inputs[i]) inputs[i].value = String(v);
        if (NODES.eq && NODES.eq[i] && state.ctx) {
          NODES.eq[i].gain.setTargetAtTime(v, state.ctx.currentTime, 0.02);
        }
      }
      if (k < 1) requestAnimationFrame(animate);
    }
    animate();
    document.querySelectorAll(".preset").forEach(function (p) {
      p.classList.toggle("lit", p.dataset.preset === name);
    });
    toast("EQ PRESET · " + name.toUpperCase());
  }

  /* ----------------------------------------------------------
     VOLUME KNOB
     ---------------------------------------------------------- */
  function setVolume(v, silent) {
    state.volume = Math.max(0, Math.min(100, v));
    var deg = -135 + (state.volume / 100) * 270;
    $("knobCap").style.transform = "rotate(" + deg + "deg)";
    $("volKnob").setAttribute("aria-valuenow", String(Math.round(state.volume)));
    if (NODES.master && state.ctx) {
      NODES.master.gain.setTargetAtTime(volCurve(state.volume), state.ctx.currentTime, 0.03);
    }
  }

  function bindKnob() {
    var knob = $("volKnob");
    var dragging = false, startY = 0, startVal = 0;
    knob.addEventListener("pointerdown", function (e) {
      dragging = true; startY = e.clientY; startVal = state.volume;
      knob.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    knob.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      setVolume(startVal + (startY - e.clientY) * 0.6);
    });
    knob.addEventListener("pointerup", function () { dragging = false; });
    knob.addEventListener("pointercancel", function () { dragging = false; });
    knob.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" || e.key === "ArrowRight") { setVolume(state.volume + 4); e.preventDefault(); }
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") { setVolume(state.volume - 4); e.preventDefault(); }
    });
    knob.addEventListener("wheel", function (e) {
      setVolume(state.volume + (e.deltaY < 0 ? 4 : -4));
      e.preventDefault();
    }, { passive: false });
  }

  /* ----------------------------------------------------------
     VU METERS + SPEAKER PULSE
     ---------------------------------------------------------- */
  var vuLedsL = [], vuLedsR = [];
  function buildVu() {
    var SEGS = 12;
    [["vuL", vuLedsL], ["vuR", vuLedsR]].forEach(function (pair) {
      var box = $(pair[0]);
      for (var i = 0; i < SEGS; i++) {
        var led = document.createElement("i");
        led.className = i < 8 ? "g" : i < 10 ? "a" : "r";
        box.appendChild(led);
        pair[1].push(led);
      }
    });
  }

  var freqData = null;
  function meterLoop() {
    requestAnimationFrame(meterLoop);
    if (!state.ctx || !NODES.analyser || !state.power) {
      paintMeters(0, 0);
      pulseSpeakers(0);
      return;
    }
    if (!freqData || freqData.length !== NODES.analyser.frequencyBinCount) {
      freqData = new Uint8Array(NODES.analyser.frequencyBinCount);
    }
    NODES.analyser.getByteFrequencyData(freqData);
    // average level across bins
    var sum = 0, bass = 0;
    for (var i = 0; i < freqData.length; i++) {
      sum += freqData[i];
      if (i < 8) bass += freqData[i];
    }
    var level = state.playing ? (sum / freqData.length) / 255 : 0;
    var bassLevel = state.playing ? (bass / 8) / 255 : 0;
    // fake stereo spread with slight asymmetry
    var jitter = Math.min(0.12, level * 0.3);
    paintMeters(level, Math.max(0, level - jitter * Math.random() * 2));
    if (!reducedMotion) pulseSpeakers(bassLevel);
  }

  function paintMeters(l, r) {
    paintOne(vuLedsL, l);
    paintOne(vuLedsR, r);
  }
  function paintOne(leds, level) {
    var lit = Math.round(level * 1.5 * leds.length);
    for (var i = 0; i < leds.length; i++) {
      leds[i].classList.toggle("on", i < lit);
    }
  }

  var coneL, coneR;
  function pulseSpeakers(bassLevel) {
    if (!coneL) { coneL = $("coneL"); coneR = $("coneR"); }
    var s = 1 + bassLevel * 0.06;
    coneL.style.transform = "scale(" + s.toFixed(4) + ")";
    coneR.style.transform = "scale(" + s.toFixed(4) + ")";
  }

  /* ----------------------------------------------------------
     TAPE SHELF
     ---------------------------------------------------------- */
  function buildShelf() {
    var grid = $("shelfGrid");
    TRACKS.forEach(function (tr, i) {
      var card = document.createElement("button");
      card.className = "tape-card";
      card.type = "button";
      card.setAttribute("aria-label", "Load tape " + tr.title + " by " + tr.artist);
      var spine = document.createElement("div");
      spine.className = "tape-spine";
      spine.style.background = "linear-gradient(100deg, " + tr.c1 + " 0%, " + tr.c2 + " 55%, " + tr.c3 + " 140%)";
      var dots = document.createElement("span");
      dots.className = "dots";
      dots.innerHTML = "<i></i><i></i><i></i>";
      var st = document.createElement("span");
      st.className = "spine-title";
      st.textContent = tr.title;
      spine.appendChild(dots);
      spine.appendChild(st);
      var meta = document.createElement("div");
      meta.className = "tape-meta";
      var artist = document.createElement("span");
      artist.className = "tape-artist";
      artist.textContent = tr.artist;
      var bpm = document.createElement("span");
      bpm.className = "tape-bpm";
      bpm.textContent = tr.bpm + " BPM";
      meta.appendChild(artist);
      meta.appendChild(bpm);
      var vibe = document.createElement("p");
      vibe.className = "tape-vibe";
      vibe.textContent = tr.vibe;
      card.appendChild(spine);
      card.appendChild(meta);
      card.appendChild(vibe);
      card.addEventListener("click", function () {
        if (!state.power) {
          toast("POWER FLOWS · LOADING " + tr.title);
          setPower(true);
          loadTrack(i, false);
          playClunk();
          return;
        }
        var playing = state.playing;
        loadTrack(i, playing);
        playClunk();
        toast("LOADED · " + tr.artist + " — " + tr.title + (playing ? "" : " · PRESS PLAY"));
      });
      grid.appendChild(card);
    });
  }

  /* ----------------------------------------------------------
     WIRING
     ---------------------------------------------------------- */
  function bindTransport() {
    $("powerBtn").addEventListener("click", function () { setPower(!state.power); });

    $("btnPlay").addEventListener("click", function () {
      if (!requireTape()) return;
      if (state.playing) { toast("ALREADY ROLLING"); return; }
      startPlayback(state.posStep);
      toast("▶ PLAY · " + currentTrack().title);
    });

    $("btnPause").addEventListener("click", function () {
      if (!state.power) { toast("POWER IS OFF · FLIP THE POWER SWITCH"); return; }
      if (!state.playing) { toast("NOTHING PLAYING"); return; }
      haltPlayback(false);
      toast("PAUSED · TAPE HELD IN PLACE");
    });

    $("btnStop").addEventListener("click", function () {
      if (!state.power) { toast("POWER IS OFF · FLIP THE POWER SWITCH"); return; }
      if (!state.playing && state.posStep === 0) { toast("ALREADY STOPPED"); return; }
      haltPlayback(true);
      toast("STOPPED · COUNTER HOME");
    });

    $("btnFf").addEventListener("click", function () { doSkip(1); });
    $("btnRew").addEventListener("click", function () { doSkip(-1); });
    $("btnEject").addEventListener("click", doEject);

    cassette.addEventListener("click", reseatTape);
    cassette.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { reseatTape(); e.preventDefault(); }
    });

    $("counterReset").addEventListener("click", function () {
      var track = currentTrack();
      state.counterOffset = -Math.floor((track ? state.posStep : 0) * 2.7);
      updateCounter();
      toast("COUNTER ZEROED");
    });

    $("hissBtn").addEventListener("click", function () {
      state.hissOn = !state.hissOn;
      $("hissBtn").setAttribute("aria-pressed", state.hissOn ? "true" : "false");
      applyHiss();
      toast(state.hissOn ? "TAPE HISS ON · AUTHENTIC" : "TAPE HISS OFF · DIGITAL CLEAN");
    });

    document.querySelectorAll(".preset").forEach(function (p) {
      p.addEventListener("click", function () { applyEqPreset(p.dataset.preset); });
    });
  }

  // unlock / create audio on first interaction anywhere
  function firstGesture() {
    ensureCtx();
    document.removeEventListener("pointerdown", firstGesture);
  }
  document.addEventListener("pointerdown", firstGesture);

  /* ----------------------------------------------------------
     INIT
     ---------------------------------------------------------- */
  buildEq();
  buildVu();
  buildShelf();
  bindTransport();
  bindKnob();
  setVolume(75);
  // the machine ships powered-on for the cover shot (no audio until a gesture)
  state.power = true;
  boombox.classList.add("powered");
  $("powerBtn").setAttribute("aria-pressed", "true");
  setSpools(1, 0.28);
  updateCounter();
  updateLcd();
  requestAnimationFrame(meterLoop);
})();
