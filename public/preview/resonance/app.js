/* ============================================================
   Resonance — dark streaming music player
   All audio is procedurally synthesized with the Web Audio API.
   No frameworks, no modules, no external assets.
   ============================================================ */
(function () {
  'use strict';

  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- utils ---------------- */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function $(id) { return document.getElementById(id); }

  /* ---------------- music theory bits ---------------- */
  var CHORD_TYPES = {
    maj: [0, 4, 7], min: [0, 3, 7], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10], dom7: [0, 4, 7, 10], sus: [0, 5, 7]
  };
  var SCALES = {
    minorPent: [0, 3, 5, 7, 10],
    majorPent: [0, 2, 4, 7, 9],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    major: [0, 2, 4, 5, 7, 9, 11]
  };
  function chord(rootMidi, type) { return { root: rootMidi, iv: CHORD_TYPES[type] }; }
  // map a scale degree (may exceed one octave) to a midi note
  function degToMidi(scaleArr, baseMidi, deg) {
    var L = scaleArr.length;
    var oct = Math.floor(deg / L);
    var i = ((deg % L) + L) % L;
    return baseMidi + 12 * oct + scaleArr[i];
  }

  /* ---------------- pattern archetypes ---------------- */
  // drum patterns are lists of step-in-bar positions (16 steps per bar)
  var KICKS = {
    four: [0, 4, 8, 12],
    fourPlus: [0, 4, 8, 12, 14],
    drive: [0, 4, 8, 12],
    halftime: [0, 10],
    sparse: [0, 8],
    none: []
  };
  var SNARES = {
    backbeat: [4, 12],
    halftime: [8],
    sparse: [12],
    none: []
  };
  var HATS = {
    sixteen: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    eighth: [0, 2, 4, 6, 8, 10, 12, 14],
    offbeat: [2, 6, 10, 14],
    quarter: [0, 4, 8, 12],
    shuffle: [0, 3, 4, 6, 8, 11, 12, 14],
    none: []
  };
  // bass archetypes: {step, len, iv} — iv indexes chord intervals (0=root), +7 flags octave up
  var BASS = {
    pump: [{ step: 0, len: 2, iv: 0 }, { step: 4, len: 2, iv: 0 }, { step: 8, len: 2, iv: 0 }, { step: 12, len: 2, iv: 0 }],
    eighths: [{ step: 0, len: 1, iv: 0 }, { step: 2, len: 1, iv: 0 }, { step: 4, len: 1, iv: 0 }, { step: 6, len: 1, iv: 0 }, { step: 8, len: 1, iv: 0 }, { step: 10, len: 1, iv: 0 }, { step: 12, len: 1, iv: 0 }, { step: 14, len: 1, iv: 7 }],
    syncop: [{ step: 0, len: 2, iv: 0 }, { step: 3, len: 2, iv: 0 }, { step: 6, len: 2, iv: 7 }, { step: 8, len: 2, iv: 0 }, { step: 11, len: 2, iv: 0 }, { step: 14, len: 1, iv: 2 }],
    drive16: [{ step: 0, len: 1, iv: 0 }, { step: 1, len: 1, iv: 0 }, { step: 2, len: 1, iv: 0 }, { step: 3, len: 1, iv: 0 }, { step: 4, len: 1, iv: 0 }, { step: 5, len: 1, iv: 0 }, { step: 6, len: 1, iv: 0 }, { step: 7, len: 1, iv: 0 }, { step: 8, len: 1, iv: 0 }, { step: 9, len: 1, iv: 0 }, { step: 10, len: 1, iv: 0 }, { step: 11, len: 1, iv: 0 }, { step: 12, len: 1, iv: 0 }, { step: 13, len: 1, iv: 0 }, { step: 14, len: 1, iv: 7 }, { step: 15, len: 1, iv: 0 }],
    sparse: [{ step: 0, len: 4, iv: 0 }, { step: 8, len: 4, iv: 0 }],
    walkdown: [{ step: 0, len: 3, iv: 0 }, { step: 6, len: 2, iv: 2 }, { step: 8, len: 3, iv: 0 }, { step: 12, len: 2, iv: 1 }],
    none: []
  };

  /* ---------------- the catalog ---------------- */
  // hue pairs feed the generative artwork
  var TRACKS = [
    {
      id: 'midnight-circuit', title: 'Midnight Circuit', artist: 'Voltage Meadow',
      album: 'Glass Highways', year: 2026, genre: 'Synthwave', mood: 'Energetic', dur: 154,
      bpm: 118, seed: 1138, hueA: 262, hueB: 190,
      prog: [chord(45, 'min'), chord(41, 'maj'), chord(48, 'maj'), chord(43, 'maj')],
      scale: 'minorPent', keyRoot: 57,
      drums: { kick: 'fourPlus', snare: 'backbeat', hat: 'sixteen', hatGain: 0.5, drumGain: 1 },
      bass: 'eighths', bassWave: 'sawtooth', bassCut: 700, bassGain: 0.5,
      leadWave: 'sawtooth', leadGain: 0.16, leadCut: 2600, melDensity: 0.42, melOct: 0,
      padWave: 'sawtooth', padGain: 0.05, padCut: 1100,
      fx: { delayTime: 0.32, feedback: 0.35, wet: 0.22 },
      tags: ['Synthwave', 'Night Drive', 'Retro-Futurist']
    },
    {
      id: 'static-bloom', title: 'Static Bloom', artist: 'Paper Lanterns',
      album: 'Folded Light', year: 2025, genre: 'Dream Pop', mood: 'Dreamy', dur: 168,
      bpm: 96, seed: 4021, hueA: 320, hueB: 210,
      prog: [chord(50, 'min7'), chord(46, 'maj7'), chord(41, 'maj7'), chord(45, 'min7')],
      scale: 'dorian', keyRoot: 62,
      drums: { kick: 'halftime', snare: 'halftime', hat: 'shuffle', hatGain: 0.35, drumGain: 0.8 },
      bass: 'sparse', bassWave: 'triangle', bassCut: 500, bassGain: 0.5,
      leadWave: 'triangle', leadGain: 0.2, leadCut: 2000, melDensity: 0.3, melOct: 0,
      padWave: 'triangle', padGain: 0.1, padCut: 900,
      fx: { delayTime: 0.45, feedback: 0.42, wet: 0.3 },
      tags: ['Dream Pop', 'Hazy', 'Slow Motion']
    },
    {
      id: 'neon-rainfall', title: 'Neon Rainfall', artist: 'Vantablue',
      album: 'Hydrangea Season', year: 2026, genre: 'Lo-Fi', mood: 'Chill', dur: 150,
      bpm: 84, seed: 777, hueA: 200, hueB: 280,
      prog: [chord(48, 'maj7'), chord(45, 'min7'), chord(43, 'dom7'), chord(41, 'maj7')],
      scale: 'majorPent', keyRoot: 60,
      drums: { kick: 'sparse', snare: 'sparse', hat: 'eighth', hatGain: 0.3, drumGain: 0.7 },
      bass: 'walkdown', bassWave: 'sine', bassCut: 420, bassGain: 0.55,
      leadWave: 'sine', leadGain: 0.24, leadCut: 1800, melDensity: 0.34, melOct: 12,
      padWave: 'triangle', padGain: 0.09, padCut: 800,
      fx: { delayTime: 0.5, feedback: 0.38, wet: 0.26 },
      tags: ['Lo-Fi', 'Rainy Day', 'Mellow Keys']
    },
    {
      id: 'gravity-well', title: 'Gravity Well', artist: 'Holofernes',
      album: 'Orbital Decay', year: 2024, genre: 'Ambient', mood: 'Dreamy', dur: 190,
      bpm: 90, seed: 9099, hueA: 240, hueB: 300,
      prog: [chord(41, 'maj7'), chord(43, 'sus'), chord(48, 'maj'), chord(45, 'min')],
      scale: 'major', keyRoot: 53,
      drums: { kick: 'none', snare: 'none', hat: 'none', hatGain: 0, drumGain: 0 },
      bass: 'sparse', bassWave: 'sine', bassCut: 380, bassGain: 0.42,
      leadWave: 'sine', leadGain: 0.16, leadCut: 1600, melDensity: 0.16, melOct: 12,
      padWave: 'sawtooth', padGain: 0.16, padCut: 750,
      fx: { delayTime: 0.62, feedback: 0.5, wet: 0.4 },
      tags: ['Ambient', 'Weightless', 'Deep Focus']
    },
    {
      id: 'silk-static', title: 'Silk Static', artist: 'Motel Aurora',
      album: 'Vacancy Sign', year: 2025, genre: 'Nu-Disco', mood: 'Energetic', dur: 160,
      bpm: 112, seed: 5150, hueA: 30, hueB: 330,
      prog: [chord(45, 'min7'), chord(50, 'min7'), chord(41, 'maj7'), chord(43, 'dom7')],
      scale: 'dorian', keyRoot: 57,
      drums: { kick: 'four', snare: 'backbeat', hat: 'offbeat', hatGain: 0.55, drumGain: 1 },
      bass: 'syncop', bassWave: 'sawtooth', bassCut: 900, bassGain: 0.55,
      leadWave: 'square', leadGain: 0.11, leadCut: 2200, melDensity: 0.4, melOct: 0,
      padWave: 'sawtooth', padGain: 0.06, padCut: 1200,
      fx: { delayTime: 0.28, feedback: 0.3, wet: 0.18 },
      tags: ['Nu-Disco', 'Groove', 'Nightlife']
    },
    {
      id: 'deep-field', title: 'Deep Field', artist: 'Cassini Dream',
      album: 'Signal Loss', year: 2026, genre: 'Dub Techno', mood: 'Chill', dur: 172,
      bpm: 100, seed: 2600, hueA: 160, hueB: 220,
      prog: [chord(45, 'min'), chord(45, 'min'), chord(46, 'maj'), chord(43, 'maj')],
      scale: 'minor', keyRoot: 57,
      drums: { kick: 'four', snare: 'sparse', hat: 'offbeat', hatGain: 0.4, drumGain: 0.9 },
      bass: 'pump', bassWave: 'sine', bassCut: 340, bassGain: 0.62,
      leadWave: 'triangle', leadGain: 0.13, leadCut: 1500, melDensity: 0.2, melOct: 0,
      padWave: 'sawtooth', padGain: 0.09, padCut: 600,
      fx: { delayTime: 0.4, feedback: 0.48, wet: 0.34 },
      tags: ['Dub Techno', 'Hypnotic', 'After Hours']
    },
    {
      id: 'emberline', title: 'Emberline', artist: 'Foxglove Parade',
      album: 'Bonfire Season', year: 2025, genre: 'Indie Electronic', mood: 'Warm', dur: 148,
      bpm: 104, seed: 311, hueA: 20, hueB: 45,
      prog: [chord(41, 'maj'), chord(45, 'min'), chord(48, 'maj'), chord(43, 'maj')],
      scale: 'majorPent', keyRoot: 53,
      drums: { kick: 'sparse', snare: 'backbeat', hat: 'eighth', hatGain: 0.4, drumGain: 0.85 },
      bass: 'walkdown', bassWave: 'triangle', bassCut: 500, bassGain: 0.5,
      leadWave: 'triangle', leadGain: 0.19, leadCut: 2400, melDensity: 0.44, melOct: 12,
      padWave: 'triangle', padGain: 0.09, padCut: 1000,
      fx: { delayTime: 0.36, feedback: 0.34, wet: 0.22 },
      tags: ['Indie Electronic', 'Golden Hour', 'Warm']
    },
    {
      id: 'terminal-velocity', title: 'Terminal Velocity', artist: 'Night Arcade',
      album: 'Insert Coin', year: 2026, genre: 'Electro', mood: 'Energetic', dur: 142,
      bpm: 140, seed: 8607, hueA: 280, hueB: 140,
      prog: [chord(45, 'min'), chord(41, 'maj'), chord(43, 'maj'), chord(41, 'maj')],
      scale: 'minorPent', keyRoot: 57,
      drums: { kick: 'fourPlus', snare: 'backbeat', hat: 'sixteen', hatGain: 0.6, drumGain: 1.1 },
      bass: 'drive16', bassWave: 'sawtooth', bassCut: 800, bassGain: 0.5,
      leadWave: 'square', leadGain: 0.13, leadCut: 3000, melDensity: 0.5, melOct: 12,
      padWave: 'sawtooth', padGain: 0.04, padCut: 1300,
      fx: { delayTime: 0.21, feedback: 0.32, wet: 0.2 },
      tags: ['Electro', 'High Energy', 'Arcade']
    }
  ];

  // pregenerate seeded melody loops (64 steps = 4 bars) per track
  TRACKS.forEach(function (tr) {
    var rng = mulberry32(tr.seed);
    var sc = SCALES[tr.scale];
    var pat = [];
    var deg = 5 + Math.floor(rng() * 4);
    for (var s = 0; s < 64; s++) {
      // leave breathing room on downbeat of each 4th bar sometimes
      if (rng() < tr.melDensity) {
        var len = rng() < 0.62 ? 1 : (rng() < 0.6 ? 2 : 4);
        if (s + len <= 64) pat.push({ step: s, len: len, deg: deg });
        var jump = Math.floor(rng() * 5) - 2;
        if (rng() < 0.22) jump *= 2;
        deg = clamp(deg + jump, 1, 12);
      }
    }
    tr.melody = pat;
    tr.scaleArr = sc;
    tr.totalSteps = Math.round(tr.dur / (60 / tr.bpm / 4));
  });

  var PLAYLISTS = [
    { id: 'late-night', name: 'Late Night Drive', color: '#7c5cff', tracks: ['midnight-circuit', 'neon-rainfall', 'deep-field', 'gravity-well'] },
    { id: 'focus-flow', name: 'Focus Flow', color: '#22d3ee', tracks: ['gravity-well', 'static-bloom', 'neon-rainfall', 'deep-field'] },
    { id: 'neon-workout', name: 'Neon Workout', color: '#f472b6', tracks: ['terminal-velocity', 'midnight-circuit', 'silk-static'] },
    { id: 'golden-hour', name: 'Golden Hour', color: '#fbbf24', tracks: ['emberline', 'static-bloom', 'silk-static'] }
  ];

  /* ---------------- state ---------------- */
  var state = {
    ctx: null, master: null, analyser: null, bus: null,
    delay: null, delayFb: null, delayWet: null, noiseBuf: null,
    trackIdx: 0, playing: false,
    curStep: 0, nextNoteTime: 0, schedTimer: null,
    posAnchorCtxTime: 0, posAnchorOffset: 0, pausedPos: 0,
    volume: 0.72, muted: false,
    shuffle: false, repeat: 0, // 0 off, 1 all, 2 one
    view: 'home', playlist: null, likedOnly: false, query: '',
    liked: {},
    queueVisible: true
  };

  function curTrack() { return TRACKS[state.trackIdx]; }
  function stepDur() { return 60 / curTrack().bpm / 4; }

  /* ---------------- audio engine ---------------- */
  function ensureCtx() {
    if (state.ctx) {
      if (state.ctx.state === 'suspended') state.ctx.resume();
      return true;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { toast('Web Audio is not supported in this browser'); return false; }
    var ctx = new AC();
    state.ctx = ctx;
    state.master = ctx.createGain();
    state.master.gain.value = state.muted ? 0 : Math.pow(state.volume, 1.5);
    state.analyser = ctx.createAnalyser();
    state.analyser.fftSize = 256;
    state.analyser.smoothingTimeConstant = 0.82;
    state.master.connect(state.analyser);
    state.analyser.connect(ctx.destination);
    // shared noise buffer (2s white noise)
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    state.noiseBuf = buf;
    // shared feedback delay bus
    state.delay = ctx.createDelay(1.5);
    state.delayFb = ctx.createGain();
    state.delayWet = ctx.createGain();
    state.delay.connect(state.delayFb);
    state.delayFb.connect(state.delay);
    state.delay.connect(state.delayWet);
    state.delayWet.connect(state.master);
    return true;
  }

  // fresh per-track bus so stopping a track silences every scheduled voice
  function newBus() {
    if (state.bus) {
      try { state.bus.disconnect(); } catch (e) { /* already gone */ }
    }
    var bus = state.ctx.createGain();
    bus.gain.value = 1;
    bus.connect(state.master);
    // delay send
    var send = state.ctx.createGain();
    send.gain.value = 1;
    bus.connect(state.delay);
    state.bus = bus;
    // apply per-track fx
    var fx = curTrack().fx;
    state.delay.delayTime.value = fx.delayTime;
    state.delayFb.gain.value = fx.feedback;
    state.delayWet.gain.value = fx.wet;
  }

  function envGain(t, a, peak, dur, release) {
    var g = state.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + (release || 0.05));
    return g;
  }

  function playKick(t, vel) {
    var ctx = state.ctx;
    var o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.09);
    var g = ctx.createGain();
    g.gain.setValueAtTime(vel * 0.9, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g); g.connect(state.bus);
    o.start(t); o.stop(t + 0.26);
  }

  function playSnare(t, vel) {
    var ctx = state.ctx;
    var src = ctx.createBufferSource();
    src.buffer = state.noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.9;
    var g = ctx.createGain();
    g.gain.setValueAtTime(vel * 0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(bp); bp.connect(g); g.connect(state.bus);
    src.start(t, Math.random() * 1.2); src.stop(t + 0.16);
    // body
    var o = ctx.createOscillator();
    o.type = 'triangle'; o.frequency.setValueAtTime(190, t);
    var og = ctx.createGain();
    og.gain.setValueAtTime(vel * 0.25, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(og); og.connect(state.bus);
    o.start(t); o.stop(t + 0.09);
  }

  function playHat(t, vel, open) {
    var ctx = state.ctx;
    var src = ctx.createBufferSource();
    src.buffer = state.noiseBuf;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 8200;
    var dur = open ? 0.11 : 0.035;
    var g = ctx.createGain();
    g.gain.setValueAtTime(vel * 0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(hp); hp.connect(g); g.connect(state.bus);
    src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.02);
  }

  function playBass(midi, t, dur, tr) {
    var ctx = state.ctx;
    var o = ctx.createOscillator();
    o.type = tr.bassWave;
    o.frequency.value = mtof(midi);
    var flt = ctx.createBiquadFilter();
    flt.type = 'lowpass'; flt.frequency.value = tr.bassCut; flt.Q.value = 1.2;
    var g = ctx.createGain();
    var peak = tr.bassGain * 0.5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.012);
    g.gain.setValueAtTime(peak, t + Math.max(0.02, dur - 0.03));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.03);
    o.connect(flt); flt.connect(g); g.connect(state.bus);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function playLead(midi, t, dur, tr) {
    var ctx = state.ctx;
    var o = ctx.createOscillator();
    o.type = tr.leadWave;
    o.frequency.value = mtof(midi);
    // subtle vibrato
    var lfo = ctx.createOscillator();
    lfo.frequency.value = 5.2;
    var lfoG = ctx.createGain();
    lfoG.gain.value = 2.4;
    lfo.connect(lfoG); lfoG.connect(o.frequency);
    var flt = ctx.createBiquadFilter();
    flt.type = 'lowpass'; flt.frequency.value = tr.leadCut; flt.Q.value = 0.8;
    var g = ctx.createGain();
    var peak = tr.leadGain;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.02);
    g.gain.setValueAtTime(peak * 0.85, t + Math.max(0.03, dur - 0.04));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
    o.connect(flt); flt.connect(g); g.connect(state.bus);
    o.start(t); o.stop(t + dur + 0.12);
    lfo.start(t); lfo.stop(t + dur + 0.12);
  }

  function playPad(midis, t, dur, tr) {
    var ctx = state.ctx;
    var flt = ctx.createBiquadFilter();
    flt.type = 'lowpass'; flt.frequency.value = tr.padCut; flt.Q.value = 0.6;
    var g = ctx.createGain();
    var peak = tr.padGain;
    var atk = Math.min(0.8, dur * 0.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + atk);
    g.gain.setValueAtTime(peak, t + dur - atk * 0.6);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.4);
    flt.connect(g); g.connect(state.bus);
    midis.forEach(function (m) {
      [-6, 6].forEach(function (det) {
        var o = ctx.createOscillator();
        o.type = tr.padWave;
        o.frequency.value = mtof(m);
        o.detune.value = det;
        o.connect(flt);
        o.start(t); o.stop(t + dur + 0.45);
      });
    });
  }

  /* ---------------- sequencer ---------------- */
  function scheduleStep(stepIdx, t) {
    var tr = curTrack();
    var sd = stepDur();
    var prog = tr.prog;
    var chordIdx = Math.floor(stepIdx / 16) % prog.length;
    var ch = prog[chordIdx];
    var sib = stepIdx % 16;

    // drums
    var dk = KICKS[tr.drums.kick], ds = SNARES[tr.drums.snare], dh = HATS[tr.drums.hat];
    var dg = tr.drums.drumGain;
    if (dk.indexOf(sib) !== -1) playKick(t, dg);
    if (ds.indexOf(sib) !== -1) playSnare(t, dg);
    if (dh.indexOf(sib) !== -1) {
      var accent = (sib % 4 === 2) ? 1 : (sib % 2 === 0 ? 0.7 : 0.45);
      playHat(t, tr.drums.hatGain * accent, sib % 8 === 6);
    }

    // bass
    var bp = BASS[tr.bass];
    for (var i = 0; i < bp.length; i++) {
      if (bp[i].step === sib) {
        var iv = bp[i].iv;
        var octUp = 0;
        if (iv >= 7) { octUp = 12; iv -= 7; }
        var note = ch.root - 12 + (ch.iv[iv % ch.iv.length] || 0) + octUp;
        playBass(note, t, bp[i].len * sd * 0.92, tr);
      }
    }

    // pad — chord tones at every bar start
    if (sib === 0 && tr.padGain > 0.01) {
      var tones = ch.iv.map(function (ivn) { return ch.root + 12 + ivn; });
      tones.push(ch.root + 24);
      playPad(tones, t, sd * 16 * 0.98, tr);
    }

    // melody — 64-step loop aligned to absolute step count
    var melStep = stepIdx % 64;
    for (var j = 0; j < tr.melody.length; j++) {
      if (tr.melody[j].step === melStep) {
        var m = tr.melody[j];
        var midi = degToMidi(tr.scaleArr, tr.keyRoot + tr.melOct, m.deg);
        playLead(midi, t, m.len * sd * 0.9, tr);
      }
    }
  }

  function startScheduler(offsetSec) {
    stopScheduler();
    newBus();
    var ctx = state.ctx;
    var sd = stepDur();
    state.curStep = Math.max(0, Math.floor(offsetSec / sd));
    state.nextNoteTime = ctx.currentTime + 0.08 + (state.curStep * sd - offsetSec);
    state.posAnchorCtxTime = ctx.currentTime;
    state.posAnchorOffset = offsetSec;
    state.playing = true;
    state.schedTimer = setInterval(schedulerTick, 25);
    schedulerTick();
  }

  function stopScheduler() {
    if (state.schedTimer) { clearInterval(state.schedTimer); state.schedTimer = null; }
  }

  function silenceBus() {
    if (state.bus) {
      try { state.bus.disconnect(); } catch (e) { /* noop */ }
      state.bus = null;
    }
  }

  function schedulerTick() {
    if (!state.playing || !state.ctx) return;
    var ctx = state.ctx;
    var tr = curTrack();
    while (state.nextNoteTime < ctx.currentTime + 0.15) {
      scheduleStep(state.curStep, Math.max(state.nextNoteTime, ctx.currentTime));
      state.nextNoteTime += stepDur();
      state.curStep++;
    }
    // auto-advance at end of track
    if (position() >= tr.dur) onTrackEnd();
  }

  function position() {
    if (!state.ctx) return state.pausedPos;
    if (state.playing) {
      return state.posAnchorOffset + (state.ctx.currentTime - state.posAnchorCtxTime);
    }
    return state.pausedPos;
  }

  function onTrackEnd() {
    if (state.repeat === 2) {
      startScheduler(0);
      return;
    }
    var next = pickNextIndex();
    if (next === null) {
      // end of catalog, repeat off: stop cleanly
      stopScheduler(); silenceBus();
      state.playing = false;
      state.pausedPos = 0;
      updateTransportUI();
      toast('End of the catalog — press play to start over', 'accent');
      return;
    }
    loadTrack(next, true);
  }

  function pickNextIndex() {
    var n = TRACKS.length;
    if (state.shuffle) {
      if (n < 2) return 0;
      var r;
      do { r = Math.floor(Math.random() * n); } while (r === state.trackIdx);
      return r;
    }
    var nx = state.trackIdx + 1;
    if (nx >= n) return state.repeat === 1 ? 0 : null;
    return nx;
  }

  function loadTrack(idx, autoplay) {
    stopScheduler();
    silenceBus();
    state.trackIdx = idx;
    state.pausedPos = 0;
    state.playing = false;
    renderHero();
    renderPbTrack();
    markPlayingRow();
    drawMiniIntoPb();
    if (autoplay) {
      if (!ensureCtx()) return;
      startScheduler(0);
      updateTransportUI();
    } else {
      updateTransportUI();
    }
  }

  function togglePlay() {
    if (!ensureCtx()) return;
    if (state.playing) {
      // pause
      state.pausedPos = clamp(position(), 0, curTrack().dur);
      stopScheduler();
      silenceBus();
      state.playing = false;
    } else {
      var pos = state.pausedPos;
      if (pos >= curTrack().dur - 0.2) pos = 0;
      startScheduler(pos);
    }
    updateTransportUI();
  }

  function seekTo(sec) {
    var tr = curTrack();
    var sd = stepDur();
    // quantize to the nearest beat (4 sixteenth-steps)
    var beat = sd * 4;
    sec = clamp(Math.round(sec / beat) * beat, 0, tr.dur - beat);
    if (state.playing) {
      startScheduler(sec);
    } else {
      state.pausedPos = sec;
    }
    updateTimeUI();
  }

  function nextTrack(manual) {
    var nx = state.shuffle ? pickNextIndex() : (state.trackIdx + 1) % TRACKS.length;
    loadTrack(nx, state.playing || manual === true);
    if (!state.playing && manual) { /* stays paused but shows new track */ }
  }
  function prevTrack() {
    // if deep into the track, restart it first (standard player behavior)
    if (position() > 4 && state.ctx) { seekTo(0); return; }
    var pv = (state.trackIdx - 1 + TRACKS.length) % TRACKS.length;
    loadTrack(pv, state.playing);
  }

  /* ---------------- transport UI ---------------- */
  var playSvgPath = 'M8 5.5v13l11-6.5z';
  var pauseSvgPath = 'M7.5 5h3.4v14H7.5zM13.1 5h3.4v14h-3.4z';

  function updateTransportUI() {
    var playing = state.playing;
    $('playIcon').querySelector('path').setAttribute('d', playing ? pauseSvgPath : playSvgPath);
    $('playBtn').classList.toggle('playing', playing);
    $('heroPlayLabel').textContent = playing ? 'Pause' : 'Play';
    $('heroPlayBtn').querySelector('path').setAttribute('d', playing ? pauseSvgPath : playSvgPath);
    $('pulseDot').classList.toggle('live', playing);
    $('heroEyebrow').textContent = playing ? 'Now Playing' : (state.pausedPos > 0 ? 'Paused' : 'Ready when you are');
    markPlayingRow();
    updateTimeUI();
  }

  function updateTimeUI() {
    var tr = curTrack();
    var pos = clamp(position(), 0, tr.dur);
    $('timeElapsed').textContent = fmtTime(pos);
    $('timeTotal').textContent = fmtTime(tr.dur);
    var frac = pos / tr.dur;
    var sb = $('seekBar');
    if (!seekDragging) {
      sb.value = Math.round(frac * 1000);
      sb.style.setProperty('--fill', (frac * 100) + '%');
    }
  }

  function markPlayingRow() {
    var rows = document.querySelectorAll('.track-row');
    rows.forEach(function (r) {
      var on = r.getAttribute('data-track') === curTrack().id;
      r.classList.toggle('playing', on);
      r.classList.toggle('is-live', on && state.playing);
    });
  }

  // clock for time display
  setInterval(function () {
    if (state.playing) updateTimeUI();
  }, 250);

  /* ---------------- generative artwork ---------------- */
  function drawArt(canvas, tr, size) {
    canvas.width = size; canvas.height = size;
    var c = canvas.getContext('2d');
    var rng = mulberry32(tr.seed * 7 + 13);
    var S = size;
    // deep base
    var base = c.createLinearGradient(0, 0, S, S);
    base.addColorStop(0, 'hsl(' + tr.hueA + ', 55%, 7%)');
    base.addColorStop(1, 'hsl(' + tr.hueB + ', 60%, 5%)');
    c.fillStyle = base;
    c.fillRect(0, 0, S, S);
    // nebula blobs
    var nBlob = 3 + Math.floor(rng() * 2);
    for (var i = 0; i < nBlob; i++) {
      var hue = (i % 2 === 0) ? tr.hueA : tr.hueB;
      var x = S * (0.15 + rng() * 0.7), y = S * (0.15 + rng() * 0.7);
      var r = S * (0.2 + rng() * 0.34);
      var g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'hsla(' + hue + ', 95%, ' + (55 + rng() * 15) + '%, .8)');
      g.addColorStop(0.5, 'hsla(' + hue + ', 85%, 45%, .25)');
      g.addColorStop(1, 'hsla(' + hue + ', 80%, 40%, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, S, S);
    }
    // orbital rings
    var cx = S * (0.3 + rng() * 0.4), cy = S * (0.3 + rng() * 0.4);
    var rings = 2 + Math.floor(rng() * 2);
    c.lineWidth = Math.max(1, S * 0.006);
    for (var k = 0; k < rings; k++) {
      var rr = S * (0.18 + k * 0.14 + rng() * 0.05);
      c.strokeStyle = 'hsla(' + (k % 2 ? tr.hueB : tr.hueA) + ', 90%, 72%, ' + (0.5 - k * 0.12) + ')';
      c.beginPath();
      c.ellipse(cx, cy, rr, rr * (0.55 + rng() * 0.3), rng() * Math.PI, 0, Math.PI * 2);
      c.stroke();
    }
    // bright core
    var core = c.createRadialGradient(cx, cy, 0, cx, cy, S * 0.1);
    core.addColorStop(0, 'hsla(0, 0%, 100%, .95)');
    core.addColorStop(0.3, 'hsla(' + tr.hueA + ', 100%, 80%, .7)');
    core.addColorStop(1, 'hsla(' + tr.hueA + ', 100%, 70%, 0)');
    c.fillStyle = core;
    c.beginPath(); c.arc(cx, cy, S * 0.1, 0, Math.PI * 2); c.fill();
    // star particles
    for (var p = 0; p < 90; p++) {
      var px = rng() * S, py = rng() * S;
      var pr = rng() * S * 0.006 + 0.4;
      c.fillStyle = 'hsla(' + (rng() < 0.5 ? tr.hueA : tr.hueB) + ', 90%, ' + (70 + rng() * 25) + '%, ' + (0.25 + rng() * 0.6) + ')';
      c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
    }
    // scanline shimmer rows
    c.fillStyle = 'rgba(255,255,255,0.028)';
    for (var row = 0; row < S; row += Math.max(3, Math.floor(S / 90))) {
      c.fillRect(0, row, S, 1);
    }
    // vignette
    var vg = c.createRadialGradient(S / 2, S / 2, S * 0.35, S / 2, S / 2, S * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.5)');
    c.fillStyle = vg;
    c.fillRect(0, 0, S, S);
  }

  /* ---------------- visualizer ---------------- */
  var vizCanvas, vizCtx, freqData;
  var BARS = 48;

  function initVisualizer() {
    vizCanvas = $('visualizer');
    vizCtx = vizCanvas.getContext('2d');
    sizeVisualizer();
    window.addEventListener('resize', function () {
      sizeVisualizer();
      drawIdleViz();
    });
    drawIdleViz();
    if (!REDUCED) requestAnimationFrame(vizLoop);
  }

  function sizeVisualizer() {
    var w = vizCanvas.clientWidth || vizCanvas.parentElement.clientWidth || 600;
    vizCanvas.width = Math.max(200, Math.floor(w));
    vizCanvas.height = 92;
  }

  function drawBars(arr) {
    var W = vizCanvas.width, H = vizCanvas.height;
    var c = vizCtx;
    c.clearRect(0, 0, W, H);
    var gap = Math.max(2, Math.floor(W / BARS * 0.24));
    var bw = (W - gap * (BARS - 1)) / BARS;
    for (var i = 0; i < BARS; i++) {
      var v = arr[i] / 255;
      var h = Math.max(3, v * (H - 8));
      var x = i * (bw + gap);
      var y = H - h;
      var grad = c.createLinearGradient(0, H, 0, 0);
      grad.addColorStop(0, 'rgba(124, 92, 255, .9)');
      grad.addColorStop(0.65, 'rgba(124, 92, 255, .55)');
      grad.addColorStop(1, 'rgba(34, 211, 238, .95)');
      c.fillStyle = grad;
      roundRect(c, x, y, bw, h, Math.min(3, bw / 2));
      c.fill();
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  var idleArr = null;
  function drawIdleViz() {
    if (!idleArr) {
      idleArr = [];
      for (var i = 0; i < BARS; i++) {
        idleArr.push(14 + 26 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.23 + 1)));
      }
    }
    drawBars(idleArr);
  }

  function vizLoop() {
    requestAnimationFrame(vizLoop);
    if (!state.playing || !state.analyser) return; // freeze last frame when paused
    if (!freqData) freqData = new Uint8Array(state.analyser.frequencyBinCount);
    state.analyser.getByteFrequencyData(freqData);
    var out = [];
    // sample bins logarithmically-ish across the usable spectrum
    var usable = Math.floor(freqData.length * 0.72);
    for (var i = 0; i < BARS; i++) {
      var bin = Math.floor(Math.pow(i / BARS, 1.35) * usable);
      var v = freqData[bin] || 0;
      // blend neighbours for fullness
      if (bin + 1 < freqData.length) v = Math.max(v, (freqData[bin + 1] || 0) * 0.85);
      if (bin + 2 < freqData.length) v = Math.max(v, (freqData[bin + 2] || 0) * 0.7);
      // perceptual amplification so quiet mids still dance
      v = Math.min(255, v * 1.75 + 6);
      out.push(v);
    }
    drawBars(out);
  }

  /* ---------------- hero & player bar rendering ---------------- */
  function renderHero() {
    var tr = curTrack();
    $('heroTitle').textContent = tr.title;
    $('heroArtist').textContent = tr.artist;
    $('heroAlbum').innerHTML = 'from the album <em></em> · ' + tr.year;
    $('heroAlbum').querySelector('em').textContent = tr.album;
    var tags = $('heroTags');
    tags.innerHTML = '';
    tr.tags.forEach(function (t, i) {
      var el = document.createElement('span');
      el.className = 'tag' + (i === 1 ? ' cyan' : '');
      el.textContent = t;
      tags.appendChild(el);
    });
    var durTag = document.createElement('span');
    durTag.className = 'tag cyan';
    durTag.textContent = fmtTime(tr.dur);
    tags.appendChild(durTag);
    drawArt($('heroArt'), tr, 520);
    updateHeroLike();
    if (REDUCED) drawIdleViz();
  }

  function renderPbTrack() {
    var tr = curTrack();
    $('pbTitle').textContent = tr.title;
    $('pbArtist').textContent = tr.artist;
    $('pbLikeBtn').classList.toggle('liked', !!state.liked[tr.id]);
    updateTimeUI();
  }

  function drawMiniIntoPb() {
    drawArt($('pbArt'), curTrack(), 88);
  }

  function updateHeroLike() {
    var liked = !!state.liked[curTrack().id];
    $('heroLikeBtn').classList.toggle('liked', liked);
    $('heroLikeBtn').querySelector('span').textContent = liked ? 'Liked' : 'Like';
    $('pbLikeBtn').classList.toggle('liked', liked);
  }

  /* ---------------- track list ---------------- */
  var miniArts = {}; // trackId -> canvas drawn once

  function makeRow(tr, idxInList) {
    var row = document.createElement('div');
    row.className = 'track-row';
    row.setAttribute('data-track', tr.id);
    row.setAttribute('role', 'button');
    row.setAttribute('tabindex', '0');

    var idxCell = document.createElement('div');
    idxCell.className = 'tr-index';
    idxCell.innerHTML = '<span class="num">' + (idxInList + 1) + '</span><span class="eq"><i></i><i></i><i></i></span>';
    row.appendChild(idxCell);

    var artCell = document.createElement('div');
    artCell.className = 'tr-art';
    var cv = document.createElement('canvas');
    artCell.appendChild(cv);
    row.appendChild(artCell);
    // draw after insert so canvas exists; size fixed at 104 for retina crispness
    drawArt(cv, tr, 104);

    var main = document.createElement('div');
    main.className = 'tr-main';
    var st = document.createElement('strong'); st.textContent = tr.title;
    var ar = document.createElement('span'); ar.textContent = tr.artist;
    main.appendChild(st); main.appendChild(ar);
    row.appendChild(main);

    var alb = document.createElement('div');
    alb.className = 'tr-album';
    alb.textContent = tr.album;
    row.appendChild(alb);

    var gen = document.createElement('div');
    gen.className = 'tr-genre';
    var pill = document.createElement('span');
    pill.className = 'tag';
    pill.textContent = tr.genre;
    gen.appendChild(pill);
    row.appendChild(gen);

    var time = document.createElement('div');
    time.className = 'tr-time';
    time.textContent = fmtTime(tr.dur);
    row.appendChild(time);

    var actions = document.createElement('div');
    actions.className = 'tr-actions';
    var likeBtn = document.createElement('button');
    likeBtn.className = 'mini-btn tr-like' + (state.liked[tr.id] ? ' liked' : '');
    likeBtn.setAttribute('aria-label', 'Like ' + tr.title);
    likeBtn.innerHTML = '<svg viewBox="0 0 24 24" class="ico-sm"><path d="M12 20s-7-4.35-9.2-8.2C1 8.5 3 5 6.4 5c2 0 3.4 1.1 4.1 2.3h3c.7-1.2 2.1-2.3 4.1-2.3C21 5 23 8.5 21.2 11.8 19 15.65 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    likeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleLike(tr.id);
    });
    var moreBtn = document.createElement('button');
    moreBtn.className = 'mini-btn';
    moreBtn.setAttribute('aria-label', 'More options');
    moreBtn.innerHTML = '<svg viewBox="0 0 24 24" class="ico-sm"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
    moreBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toast('Demo — contextual menus are not part of this prototype');
    });
    actions.appendChild(likeBtn);
    actions.appendChild(moreBtn);
    row.appendChild(actions);

    row.addEventListener('click', function () {
      var idx = TRACKS.indexOf(tr);
      if (idx === state.trackIdx && state.playing) { togglePlay(); return; }
      if (idx === state.trackIdx) { togglePlay(); return; }
      loadTrack(idx, true);
    });
    row.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        row.click();
      }
    });
    return row;
  }

  function filteredTracks() {
    var q = state.query.trim().toLowerCase();
    var wantLiked = state.likedOnly || state.view === 'library';
    return TRACKS.filter(function (tr) {
      if (state.playlist) {
        var pl = PLAYLISTS.find(function (p) { return p.id === state.playlist; });
        if (pl && pl.tracks.indexOf(tr.id) === -1) return false;
      }
      if (wantLiked && !state.liked[tr.id]) return false;
      if (q) {
        var hay = (tr.title + ' ' + tr.artist + ' ' + tr.genre + ' ' + tr.album + ' ' + tr.mood).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderList() {
    var list = $('trackList');
    list.innerHTML = '';
    var tracks = filteredTracks();

    // header copy per view
    var title = 'All Tracks', sub = TRACKS.length + ' original synthesized recordings · continuous playback';
    if (state.playlist) {
      var pl = PLAYLISTS.find(function (p) { return p.id === state.playlist; });
      if (pl) { title = pl.name; sub = 'Playlist · ' + pl.tracks.length + ' tracks'; }
    } else if (state.view === 'browse') {
      title = 'Browse by Genre'; sub = 'Every style, synthesized from scratch';
    } else if (state.view === 'library') {
      title = 'Your Library'; sub = 'Tracks you have liked';
    } else if (state.view === 'radio') {
      title = 'Radio Stations'; sub = 'Mood-based endless mixes';
    } else if (state.likedOnly) {
      title = 'Liked Tracks'; sub = 'Your favorites across the catalog';
    }
    if (state.query) sub = 'Results for “' + state.query + '”';
    $('queueTitle').textContent = title;
    $('queueSub').textContent = sub;
    $('queueCount').textContent = tracks.length + (tracks.length === 1 ? ' track' : ' tracks');

    if (!tracks.length) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';
      var st2 = document.createElement('strong');
      st2.textContent = (state.view === 'library' || state.likedOnly) && !state.query ? 'Nothing liked yet' : 'No matches found';
      var sp = document.createElement('span');
      sp.textContent = (state.view === 'library' || state.likedOnly) && !state.query
        ? 'Tap the heart on any track and it will live here.'
        : 'Try a different search, or clear the filters above.';
      empty.appendChild(st2); empty.appendChild(sp);
      list.appendChild(empty);
      return;
    }

    var grouped = null;
    if (!state.playlist && state.view === 'browse') {
      grouped = groupBy(tracks, 'genre');
    } else if (!state.playlist && state.view === 'radio') {
      grouped = groupBy(tracks, 'mood');
    }

    if (grouped) {
      Object.keys(grouped).sort().forEach(function (key) {
        var label = document.createElement('p');
        label.className = 'group-label';
        label.textContent = state.view === 'radio' ? key + ' Radio' : key;
        list.appendChild(label);
        grouped[key].forEach(function (tr, i) {
          list.appendChild(makeRow(tr, TRACKS.indexOf(tr)));
        });
      });
    } else {
      tracks.forEach(function (tr, i) {
        list.appendChild(makeRow(tr, i));
      });
    }
    markPlayingRow();
  }

  function groupBy(arr, key) {
    var out = {};
    arr.forEach(function (tr) {
      if (!out[tr[key]]) out[tr[key]] = [];
      out[tr[key]].push(tr);
    });
    return out;
  }

  /* ---------------- likes ---------------- */
  function toggleLike(id) {
    state.liked[id] = !state.liked[id];
    if (!state.liked[id]) delete state.liked[id];
    var tr = TRACKS.find(function (t) { return t.id === id; });
    toast(state.liked[id] ? 'Added “' + tr.title + '” to your likes' : 'Removed “' + tr.title + '” from your likes', 'accent');
    if (id === curTrack().id) updateHeroLike();
    // refresh row hearts without a full rebuild when possible
    var rows = document.querySelectorAll('.track-row[data-track="' + id + '"] .tr-like');
    rows.forEach(function (b) { b.classList.toggle('liked', !!state.liked[id]); });
    if (state.view === 'library' || state.likedOnly) renderList();
  }

  /* ---------------- sidebar / nav ---------------- */
  function setView(view) {
    state.view = view;
    state.playlist = null;
    state.likedOnly = false;
    $('likedBtn').classList.remove('on');
    document.querySelectorAll('.nav-item').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-nav') === view);
    });
    document.querySelectorAll('.pl-item').forEach(function (b) { b.classList.remove('active'); });
    renderList();
    closeSidebar();
  }

  function renderPlaylists() {
    var wrap = $('playlistList');
    wrap.innerHTML = '';
    PLAYLISTS.forEach(function (pl) {
      var b = document.createElement('button');
      b.className = 'pl-item';
      var sw = document.createElement('span');
      sw.className = 'pl-swatch';
      sw.style.background = pl.color;
      var nm = document.createElement('span');
      nm.textContent = pl.name;
      var ct = document.createElement('span');
      ct.className = 'pl-count';
      ct.textContent = pl.tracks.length;
      b.appendChild(sw); b.appendChild(nm); b.appendChild(ct);
      b.addEventListener('click', function () {
        state.playlist = pl.id;
        state.likedOnly = false;
        $('likedBtn').classList.remove('on');
        document.querySelectorAll('.pl-item').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        document.querySelectorAll('.nav-item').forEach(function (x) { x.classList.remove('active'); });
        renderList();
        closeSidebar();
        toast('Playing queue set to “' + pl.name + '”');
      });
      wrap.appendChild(b);
    });
  }

  function closeSidebar() {
    $('sidebar').classList.remove('open');
    $('sideScrim').classList.remove('show');
    $('burger').classList.remove('open');
  }

  /* ---------------- toasts ---------------- */
  function toast(msg, kind) {
    var box = $('toasts');
    var t = document.createElement('div');
    t.className = 'toast' + (kind === 'accent' ? ' accent' : '');
    var dot = document.createElement('span');
    dot.className = 't-dot';
    var span = document.createElement('span');
    span.textContent = msg;
    t.appendChild(dot); t.appendChild(span);
    box.appendChild(t);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(function () {
      t.classList.add('out');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 320);
    }, 2600);
  }

  /* ---------------- wiring ---------------- */
  var seekDragging = false;

  function init() {
    renderPlaylists();
    initVisualizer();
    renderHero();
    renderPbTrack();
    drawMiniIntoPb();
    renderList();
    updateTransportUI();

    // transport
    $('playBtn').addEventListener('click', togglePlay);
    $('heroPlayBtn').addEventListener('click', togglePlay);
    $('nextBtn').addEventListener('click', function () { nextTrack(true); });
    $('prevBtn').addEventListener('click', prevTrack);

    $('shuffleBtn').addEventListener('click', function () {
      state.shuffle = !state.shuffle;
      this.classList.toggle('on', state.shuffle);
      toast(state.shuffle ? 'Shuffle on — the catalog will surprise you' : 'Shuffle off');
    });

    $('repeatBtn').addEventListener('click', function () {
      state.repeat = (state.repeat + 1) % 3;
      var labels = ['Repeat: off', 'Repeat: all', 'Repeat: one'];
      this.classList.toggle('on', state.repeat !== 0);
      this.classList.toggle('rep1', state.repeat === 2);
      this.title = labels[state.repeat];
      toast(labels[state.repeat]);
    });

    // seek bar
    var sb = $('seekBar');
    sb.addEventListener('input', function () {
      seekDragging = true;
      var tr = curTrack();
      var frac = sb.value / 1000;
      sb.style.setProperty('--fill', (frac * 100) + '%');
      $('timeElapsed').textContent = fmtTime(frac * tr.dur);
    });
    sb.addEventListener('change', function () {
      var tr = curTrack();
      seekTo((sb.value / 1000) * tr.dur);
      seekDragging = false;
    });

    // volume
    var vb = $('volBar');
    vb.style.setProperty('--fill', state.volume * 100 + '%');
    vb.addEventListener('input', function () {
      state.volume = vb.value / 100;
      vb.style.setProperty('--fill', vb.value + '%');
      if (state.muted && state.volume > 0) setMuted(false);
      applyVolume();
    });
    function applyVolume() {
      if (state.master) state.master.gain.value = state.muted ? 0 : Math.pow(state.volume, 1.5);
    }
    function setMuted(m) {
      state.muted = m;
      $('muteBtn').classList.toggle('muted', m);
      applyVolume();
    }
    $('muteBtn').addEventListener('click', function () { setMuted(!state.muted); });

    // queue toggle
    $('queueBtn').addEventListener('click', function () {
      state.queueVisible = !state.queueVisible;
      $('queueWrap').classList.toggle('hidden-queue', !state.queueVisible);
      this.classList.toggle('on', state.queueVisible);
    });
    $('queueBtn').classList.add('on');

    // likes
    $('heroLikeBtn').addEventListener('click', function () { toggleLike(curTrack().id); });
    $('pbLikeBtn').addEventListener('click', function () { toggleLike(curTrack().id); });
    $('likedBtn').addEventListener('click', function () {
      state.likedOnly = !state.likedOnly;
      this.classList.toggle('on', state.likedOnly);
      if (state.likedOnly) {
        state.playlist = null;
        document.querySelectorAll('.pl-item').forEach(function (x) { x.classList.remove('active'); });
      }
      renderList();
    });

    // share
    $('shareBtn').addEventListener('click', function () {
      toast('Demo — sharing is not wired up in this prototype');
    });
    $('settingsBtn').addEventListener('click', function () {
      toast('Demo — settings are decorative in this prototype');
    });
    $('addPlaylistBtn').addEventListener('click', function () {
      toast('Demo — playlist creation is not part of this prototype');
    });

    // nav
    document.querySelectorAll('.nav-item').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.getAttribute('data-nav')); });
    });

    // search
    $('searchInput').addEventListener('input', function () {
      state.query = this.value;
      renderList();
    });

    // help popover
    var help = $('helpPopover');
    $('helpBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      help.hidden = !help.hidden;
    });
    document.addEventListener('click', function (e) {
      if (!help.hidden && !help.contains(e.target)) help.hidden = true;
    });

    // sidebar mobile
    $('burger').addEventListener('click', function () {
      var open = !$('sidebar').classList.contains('open');
      $('sidebar').classList.toggle('open', open);
      $('sideScrim').classList.toggle('show', open);
      this.classList.toggle('open', open);
    });
    $('sideScrim').addEventListener('click', closeSidebar);

    // keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      var handled = true;
      switch (e.key) {
        case ' ':
          togglePlay();
          break;
        case 'ArrowRight':
          if (e.shiftKey) nextTrack(true);
          else seekTo(position() + 10);
          break;
        case 'ArrowLeft':
          if (e.shiftKey) prevTrack();
          else seekTo(position() - 10);
          break;
        case 'ArrowUp':
          state.volume = clamp(state.volume + 0.06, 0, 1);
          $('volBar').value = Math.round(state.volume * 100);
          $('volBar').style.setProperty('--fill', $('volBar').value + '%');
          if (state.master && !state.muted) state.master.gain.value = Math.pow(state.volume, 1.5);
          break;
        case 'ArrowDown':
          state.volume = clamp(state.volume - 0.06, 0, 1);
          $('volBar').value = Math.round(state.volume * 100);
          $('volBar').style.setProperty('--fill', $('volBar').value + '%');
          if (state.master && !state.muted) state.master.gain.value = Math.pow(state.volume, 1.5);
          break;
        case 'm': case 'M':
          $('muteBtn').click();
          break;
        case 'l': case 'L':
          toggleLike(curTrack().id);
          break;
        default:
          handled = false;
      }
      if (handled) e.preventDefault();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
