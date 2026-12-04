/* ============================================================
   Loft Radio — procedural lofi engine + cozy room scene
   Everything is synthesized live with Web Audio. No files.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- helpers ---------------- */

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }

  /* ---------------- toast ---------------- */

  var toastZone = $('#toastZone');
  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    toastZone.appendChild(el);
    while (toastZone.children.length > 3) toastZone.removeChild(toastZone.firstChild);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3200);
  }

  /* ---------------- track definitions ---------------- */
  /* chords: [rootOffsetFromC, quality]; offsets relative to track root */

  var QUALITIES = {
    maj7: [0, 4, 7, 11],
    min7: [0, 3, 7, 10],
    dom7: [0, 4, 7, 10],
    maj9: [0, 4, 7, 14],
    min9: [0, 3, 7, 14]
  };

  function ch(off, q) { return { off: off, q: q }; }

  var TRACKS = [
    {
      title: 'Rainy Tuesday', artist: 'Meadow Rue', bpm: 74, root: 53, seed: 11, loops: 20,
      prog: [ch(0, 'maj7'), ch(-3, 'min7'), ch(-5, 'min7'), ch(-7, 'maj7')]
    },
    {
      title: 'Cardboard Castle', artist: 'Junip Lane', bpm: 80, root: 50, seed: 23, loops: 22,
      prog: [ch(0, 'min7'), ch(-4, 'maj7'), ch(3, 'dom7'), ch(-2, 'maj7')]
    },
    {
      title: 'Cat Nap at 3PM', artist: 'Pillow Fort', bpm: 70, root: 55, seed: 37, loops: 18,
      prog: [ch(0, 'maj7'), ch(5, 'min7'), ch(-2, 'maj7'), ch(-5, 'dom7')]
    },
    {
      title: 'Homework at Midnight', artist: 'Deskplant', bpm: 76, root: 48, seed: 41, loops: 22,
      prog: [ch(0, 'min7'), ch(-2, 'min7'), ch(-4, 'maj7'), ch(-5, 'dom7')]
    },
    {
      title: 'Golden Hour Tape', artist: 'Soft Focus Club', bpm: 82, root: 52, seed: 53, loops: 22,
      prog: [ch(0, 'maj9'), ch(2, 'min7'), ch(-3, 'min7'), ch(-5, 'maj9')]
    },
    {
      title: 'Dogwood', artist: 'Nightgown', bpm: 78, root: 55, seed: 67, loops: 20,
      prog: [ch(0, 'min9'), ch(-4, 'maj7'), ch(-2, 'maj7'), ch(-5, 'dom7')]
    }
  ];

  var STEPS_PER_BAR = 16;

  function mf(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function chordMidis(track, c) {
    var root = track.root + c.off;
    var q = QUALITIES[c.q];
    var bass = root - 12;
    var upper = q.map(function (iv) {
      var n = root + iv;
      while (n < 57) n += 12;
      while (n > 74) n -= 12;
      return n;
    }).sort(function (a, b) { return a - b; });
    return { bass: bass, upper: upper };
  }

  /* Build the full deterministic event list for a track */
  function buildArrangement(track) {
    var spb = 60 / track.bpm;      // seconds per beat
    var sps = spb / 4;             // seconds per 16th
    var progLen = track.prog.length;
    var totalBars = track.loops * progLen;
    var ev = [];
    var swing = sps * (2 / 3);     // how late the swung 8ths land

    for (var bar = 0; bar < totalBars; bar++) {
      var rng = mulberry32(track.seed * 100003 + bar * 977 + 13);
      var chord = track.prog[bar % progLen];
      var voicing = chordMidis(track, chord);
      var t0 = bar * 4 * spb;

      /* --- chords: hit on beat 1, restruck on the "and" of 4 ~60% --- */
      ev.push({ t: t0, type: 'chord', notes: voicing.upper, dur: 2.6 * spb, vel: 1 });
      if (rng() < 0.6) {
        var sub = rng() < 0.5 ? [voicing.upper[1], voicing.upper[2]] : voicing.upper.slice(1);
        ev.push({ t: t0 + 3.5 * spb, type: 'chord', notes: sub, dur: 1.4 * spb, vel: 0.62 });
      }

      /* --- bass: beat 1, and a lazy pickup on the "and" of 3 --- */
      ev.push({ t: t0, type: 'bass', note: voicing.bass, dur: 1.7 * spb, vel: 1 });
      if (rng() < 0.55) {
        ev.push({ t: t0 + 2.5 * spb + swing, type: 'bass', note: voicing.bass + (rng() < 0.25 ? 12 : 0), dur: 0.8 * spb, vel: 0.7 });
      }

      /* --- melody: sparse chord-tone droplets, high octave --- */
      for (var sb = 0; sb < 8; sb++) {
        if (rng() < 0.3) {
          var tone = voicing.upper[Math.floor(rng() * voicing.upper.length)] + 12;
          if (rng() < 0.3) tone += rng() < 0.5 ? 2 : -1; // neighbour colour
          while (tone > 84) tone -= 12;
          var tt = t0 + sb * 2 * sps + swing;
          if (sb % 2 === 1) tt += (rng() - 0.5) * 0.018; // humanize
          ev.push({ t: tt, type: 'mel', note: tone, dur: 0.9 * spb, vel: 0.55 + rng() * 0.35 });
        }
      }

      /* --- drums, 16 steps, swung 8ths --- */
      var fill = (bar % progLen === progLen - 1) && rng() < 0.5;
      for (var step = 0; step < STEPS_PER_BAR; step++) {
        var ts = t0 + step * sps;
        if (step % 4 === 2) ts += swing;
        var r = rng();

        /* kick: 1, the "and" of 3, occasional pickup into next bar */
        if (step === 0) ev.push({ t: ts, type: 'kick', vel: 1 });
        if (step === 10 && rng() < 0.85) ev.push({ t: ts, type: 'kick', vel: 0.9 });
        if (step === 15 && rng() < 0.18) ev.push({ t: ts, type: 'kick', vel: 0.6 });

        /* snare on 2 and 4, soft ghost notes */
        if (step === 4 || step === 12) ev.push({ t: ts + 0.004, type: 'snare', vel: 0.9 + rng() * 0.1 });
        if (step === 7 && rng() < 0.28) ev.push({ t: ts, type: 'snare', vel: 0.22 });
        if (step === 14 && rng() < 0.2) ev.push({ t: ts, type: 'snare', vel: 0.18 });

        /* hats: every 8th, slightly late and lazy, rare open hat */
        if (step % 2 === 0) {
          ev.push({ t: ts + 0.006 + rng() * 0.008, type: 'hat', vel: (step % 4 === 0 ? 0.5 : 0.34) + rng() * 0.1 });
        } else if (r < 0.1 || (fill && step >= 12)) {
          ev.push({ t: ts + 0.004, type: 'hat', vel: 0.2 + rng() * 0.1 });
        }
        if (step === 14 && rng() < 0.16) ev.push({ t: ts, type: 'ohat', vel: 0.5 });
      }
    }

    ev.sort(function (a, b) { return a.t - b.t; });
    return { events: ev, dur: totalBars * 4 * spb };
  }

  /* ---------------- audio context (lazy) ---------------- */

  var AC = null;
  var master, musicBus, drumBus, ambBus, comp;
  var noiseBuf = null;
  var amb = {}; // per-channel state
  var masterVol = 0.8;

  function ensureCtx() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    var Ctor = window.AudioContext || window.webkitAudioContext;
    AC = new Ctor();

    master = AC.createGain();
    master.gain.value = masterVol;
    comp = AC.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 18;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.004;
    comp.release.value = 0.24;
    master.connect(comp);
    comp.connect(AC.destination);

    musicBus = AC.createGain();
    musicBus.gain.value = 0;
    var musicLp = AC.createBiquadFilter();
    musicLp.type = 'lowpass';
    musicLp.frequency.value = 3200;
    musicLp.Q.value = 0.4;
    musicBus.connect(musicLp);
    musicLp.connect(master);

    drumBus = AC.createGain();
    drumBus.gain.value = 0.9;
    drumBus.connect(musicBus);

    ambBus = AC.createGain();
    ambBus.gain.value = 1;
    ambBus.connect(master);

    /* 2s white noise buffer shared by every noise voice */
    var len = AC.sampleRate * 2;
    noiseBuf = AC.createBuffer(1, len, AC.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    buildAmbient();
  }

  /* ---------------- ambient channels ---------------- */

  function noiseLoop(type, freq, q) {
    var src = AC.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    var f = AC.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    if (q) f.Q.value = q;
    src.connect(f);
    src.start();
    return { src: src, filter: f };
  }

  function buildAmbient() {
    var defs = {
      rain: { noise: { type: 'lowpass', freq: 1500 }, base: 0.5 },
      cafe: { noise: { type: 'bandpass', freq: 480, q: 0.9 }, base: 0.9, wander: true },
      fire: { noise: { type: 'lowpass', freq: 130 }, base: 0.9 },
      vinyl: { noise: { type: 'highpass', freq: 3800 }, base: 0.16 }
    };
    Object.keys(defs).forEach(function (k) {
      var def = defs[k];
      var n = noiseLoop(def.noise.type, def.noise.freq, def.noise.q);
      var g = AC.createGain();
      g.gain.value = 0;
      n.filter.connect(g);
      g.connect(ambBus);
      amb[k] = { gain: g, level: 0, base: def.base, src: n.src };

      if (def.wander) {
        /* slow amplitude wander so the murmur breathes like conversation */
        var lfo = AC.createOscillator();
        lfo.frequency.value = 0.13;
        var lfoG = AC.createGain();
        lfoG.gain.value = 0;
        lfo.connect(lfoG);
        lfoG.connect(g.gain);
        lfo.start();
        amb[k].wanderGain = lfoG;
      }
    });
    setInterval(ambientTick, 120);
  }

  function setAmbientLevel(ch, v01) {
    if (!amb[ch]) { return; }
    amb[ch].level = v01;
    var t = AC.currentTime;
    var target = v01 * v01 * amb[ch].base; // perceptual curve
    amb[ch].gain.gain.cancelScheduledValues(t);
    amb[ch].gain.gain.setTargetAtTime(target, t, 0.09);
    if (amb[ch].wanderGain) {
      amb[ch].wanderGain.gain.setTargetAtTime(target * 0.45, t, 0.2);
    }
  }

  /* one shared tick that sprinkles droplets, clinks, crackles, pops */
  function ambientTick() {
    if (!AC || AC.state !== 'running') return;
    Object.keys(amb).forEach(function (k) {
      var lv = amb[k].level;
      if (lv < 0.03) return;
      if (k === 'rain' && Math.random() < lv * 0.75) rainPlip(lv);
      if (k === 'cafe' && Math.random() < lv * 0.045) cafeClink(lv);
      if (k === 'fire' && Math.random() < lv * 0.6) fireCrackle(lv);
      if (k === 'vinyl' && Math.random() < 0.05 + lv * 0.1) vinylPop(lv);
    });
  }

  function rainPlip(lv) {
    var t = AC.currentTime + Math.random() * 0.1;
    var o = AC.createOscillator();
    o.type = 'sine';
    o.frequency.value = 1400 + Math.random() * 2400;
    var g = AC.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05 * lv * (0.4 + Math.random() * 0.6), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g); g.connect(ambBus);
    o.start(t); o.stop(t + 0.07);
  }

  function cafeClink(lv) {
    var t = AC.currentTime + Math.random() * 0.08;
    [2600, 3900].forEach(function (fr, i) {
      var o = AC.createOscillator();
      o.type = 'sine';
      o.frequency.value = fr * (0.94 + Math.random() * 0.12);
      var g = AC.createGain();
      var v = 0.028 * lv * (i === 0 ? 1 : 0.55);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(ambBus);
      o.start(t); o.stop(t + 0.2);
    });
  }

  function noiseBurst(t, type, freq, q, dur, peak) {
    var src = AC.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.value = 0.7 + Math.random() * 0.6;
    var f = AC.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    var g = AC.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(ambBus);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.03);
  }

  function fireCrackle(lv) {
    var t = AC.currentTime + Math.random() * 0.09;
    noiseBurst(t, 'bandpass', 700 + Math.random() * 1700, 1.2, 0.03 + Math.random() * 0.05, 0.16 * lv * (0.5 + Math.random() * 0.5));
    if (Math.random() < 0.3) {
      noiseBurst(t + 0.02, 'lowpass', 300, 0.5, 0.06, 0.08 * lv);
    }
  }

  function vinylPop(lv) {
    var t = AC.currentTime + Math.random() * 0.09;
    noiseBurst(t, 'lowpass', 2600 + Math.random() * 1800, 0.7, 0.018 + Math.random() * 0.015, 0.11 * lv * (0.5 + Math.random() * 0.5));
  }

  /* ---------------- instrument voices ---------------- */

  function epiano(t, midi, dur, vel, dest) {
    var f = mf(midi);
    var g = AC.createGain();
    var peak = vel * 0.14;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.001), t + 0.013);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    lp.connect(g);
    g.connect(dest);

    var o1 = AC.createOscillator();
    o1.type = 'sine'; o1.frequency.value = f;
    var o2 = AC.createOscillator();
    o2.type = 'triangle'; o2.frequency.value = f; o2.detune.value = 7;
    var o3 = AC.createOscillator();
    o3.type = 'sine'; o3.frequency.value = f * 2; o3.detune.value = -5;

    var g2 = AC.createGain(); g2.gain.value = 0.4;
    var g3 = AC.createGain(); g3.gain.value = 0.13;
    o2.connect(g2); g2.connect(lp);
    o3.connect(g3); g3.connect(lp);
    o1.connect(lp);

    /* gentle tremolo — that sleepy electric-piano wobble */
    var trem = AC.createOscillator();
    trem.frequency.value = 3.6 + Math.random() * 0.5;
    var tg = AC.createGain();
    tg.gain.value = peak * 0.16;
    trem.connect(tg);
    tg.connect(g.gain);
    trem.start(t);
    trem.stop(t + dur + 0.1);

    [o1, o2, o3].forEach(function (o) { o.start(t); o.stop(t + dur + 0.05); });
  }

  function kick(t, vel) {
    var o = AC.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(41, t + 0.1);
    var g = AC.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel * 0.9, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    o.connect(g); g.connect(drumBus);
    o.start(t); o.stop(t + 0.3);

    /* soft skin knock */
    noiseBurstDrum(t, 'lowpass', 900, 0.012, vel * 0.2);
  }

  function noiseBurstDrum(t, type, freq, dur, peak, hp) {
    var src = AC.createBufferSource();
    src.buffer = noiseBuf;
    var f = AC.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    var g = AC.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.001), t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(drumBus);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.02);
  }

  function snare(t, vel) {
    noiseBurstDrum(t, 'bandpass', 1900, 0.09, vel * 0.32);
    noiseBurstDrum(t, 'highpass', 5200, 0.12, vel * 0.12);
    var o = AC.createOscillator();
    o.type = 'triangle';
    o.frequency.value = 186;
    var g = AC.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel * 0.25, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g); g.connect(drumBus);
    o.start(t); o.stop(t + 0.1);
  }

  function hat(t, vel, open) {
    noiseBurstDrum(t, 'highpass', 7600, open ? 0.22 : 0.032, vel * 0.2);
  }

  function playEvent(e, when) {
    if (e.type === 'chord') {
      e.notes.forEach(function (n, i) {
        epiano(when + i * 0.011, n, e.dur, e.vel * 0.85, musicBus);
      });
    } else if (e.type === 'mel') {
      epiano(when, e.note, e.dur, e.vel * 0.8, musicBus);
    } else if (e.type === 'bass') {
      var o = AC.createOscillator();
      o.type = 'sine';
      o.frequency.value = mf(e.note);
      var lp = AC.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 380;
      var g = AC.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.34 * e.vel, when + 0.016);
      g.gain.exponentialRampToValueAtTime(0.0001, when + e.dur);
      o.connect(lp); lp.connect(g); g.connect(musicBus);
      o.start(when); o.stop(when + e.dur + 0.05);
    } else if (e.type === 'kick') {
      kick(when, e.vel);
    } else if (e.type === 'snare') {
      snare(when, e.vel);
    } else if (e.type === 'hat') {
      hat(when, e.vel, false);
    } else if (e.type === 'ohat') {
      hat(when, e.vel, true);
    }
  }

  /* ---------------- music engine ---------------- */

  var engine = {
    idx: 0,
    arr: null,
    playing: false,
    pos: 0,
    startCtx: 0,
    startPos: 0,
    schedTimer: null,
    uiTimer: null,
    endedFired: false
  };

  function track() { return TRACKS[engine.idx]; }

  function loadTrack(i) {
    engine.idx = ((i % TRACKS.length) + TRACKS.length) % TRACKS.length;
    engine.arr = buildArrangement(track());
    engine.pos = 0;
    engine.endedFired = false;
    updateNowPlaying();
    renderTrackList();
  }

  function position() {
    if (!engine.playing || !AC) return engine.pos;
    return engine.startPos + (AC.currentTime - engine.startCtx);
  }

  function resetMusicGain() {
    if (!AC) return;
    var t = AC.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setValueAtTime(musicBus.gain.value, t);
  }

  function schedulerTick() {
    if (!engine.playing) return;
    var arr = engine.arr;
    var now = AC.currentTime;
    var pos = position();

    if (pos >= arr.dur - 0.03) {
      if (!engine.endedFired) {
        engine.endedFired = true;
        engine.playing = false;
        resetMusicGain();
        musicBus.gain.linearRampToValueAtTime(0, now + 0.35);
        clearInterval(engine.schedTimer);
        setTimeout(function () { nextTrack(true); }, 420);
      }
      return;
    }

    var horizon = now + 0.3;
    var evs = arr.events;
    /* binary search for first unscheduled event */
    var lo = 0, hi = evs.length;
    var already = pos - 0.05;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (evs[mid].t < already) lo = mid + 1; else hi = mid;
    }
    for (var i = lo; i < evs.length; i++) {
      var e = evs[i];
      var when = engine.startCtx + (e.t - engine.startPos);
      if (when > horizon) break;
      if (when >= now - 0.02) playEvent(e, Math.max(when, now + 0.005));
    }
  }

  function startScheduler() {
    engine.startCtx = AC.currentTime + 0.06;
    engine.startPos = engine.pos;
    schedulerTick();
    engine.schedTimer = setInterval(schedulerTick, 90);
  }

  function play() {
    ensureCtx();
    if (engine.playing) return;
    if (engine.pos >= engine.arr.dur - 0.5) engine.pos = 0;
    engine.endedFired = false;
    resetMusicGain();
    musicBus.gain.linearRampToValueAtTime(0.9, AC.currentTime + 0.5);
    startScheduler();
    engine.playing = true;
    document.body.classList.add('playing');
    if (!listenStart) {
      listenStart = Date.now();
      updateListenSince();
    }
    toast('Now playing — “' + track().title + '”');
  }

  function pause(silent) {
    if (!engine.playing || !AC) return;
    engine.pos = position();
    engine.playing = false;
    clearInterval(engine.schedTimer);
    resetMusicGain();
    musicBus.gain.linearRampToValueAtTime(0, AC.currentTime + 0.09);
    document.body.classList.remove('playing');
    if (!silent) toast('Paused — the cat did not even notice');
  }

  function togglePlay() {
    if (engine.playing) pause(false); else play();
  }

  function switchTrack(i, autoplay) {
    var wasPlaying = engine.playing;
    if (wasPlaying) pause(true);
    loadTrack(i);
    if (autoplay || wasPlaying) play();
    else updateProgressUI(0);
  }

  function nextTrack(auto) {
    switchTrack(engine.idx + 1, true);
    if (auto) toast('Up next — “' + track().title + '” by ' + track().artist);
  }

  function seekTo(sec) {
    sec = Math.min(Math.max(0, sec), engine.arr.dur - 0.2);
    var was = engine.playing;
    if (was) {
      engine.playing = false;
      clearInterval(engine.schedTimer);
      resetMusicGain();
      musicBus.gain.linearRampToValueAtTime(0, AC.currentTime + 0.05);
    }
    engine.pos = sec;
    engine.endedFired = false;
    if (was) {
      setTimeout(function () {
        if (!engine.playing) {
          resetMusicGain();
          musicBus.gain.linearRampToValueAtTime(0.9, AC.currentTime + 0.3);
          startScheduler();
          engine.playing = true;
        }
      }, 90);
    }
    updateProgressUI(sec);
  }

  /* ---------------- UI: player ---------------- */

  var npTitle = $('#npTitle'), npArtist = $('#npArtist'), npGlyph = $('#npGlyph');
  var timeCur = $('#timeCur'), timeEnd = $('#timeEnd');
  var progress = $('#progress');
  var trackListEl = $('#trackList');
  var listenSinceEl = $('#listenSince');
  var listenStart = null;
  var glyphs = ['♪', '♫', '☂', '❦', '✦', '☾'];

  function updateNowPlaying() {
    var tr = track();
    npTitle.textContent = tr.title;
    npArtist.textContent = tr.artist + ' · ' + tr.bpm + ' bpm';
    npGlyph.textContent = glyphs[engine.idx % glyphs.length];
    timeEnd.textContent = fmt(engine.arr.dur);
  }

  function renderTrackList() {
    trackListEl.innerHTML = '';
    TRACKS.forEach(function (tr, i) {
      var dur = tr.loops * tr.prog.length * 4 * (60 / tr.bpm);
      var li = document.createElement('li');
      li.className = 'track-item' + (i === engine.idx ? ' current' : '');
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.innerHTML =
        '<span class="track-num">' + (i + 1) + '</span>' +
        '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="track-meta"><span class="track-name">' + tr.title + '</span> ' +
        '<span class="track-artist-line">' + tr.artist + '</span></span>' +
        '<span class="track-dur">' + fmt(dur) + '</span>';
      function pick() {
        if (i === engine.idx) { togglePlay(); return; }
        switchTrack(i, true);
      }
      li.addEventListener('click', pick);
      li.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') pick();
      });
      trackListEl.appendChild(li);
    });
  }

  var scrubbing = false;

  function updateProgressUI(pos) {
    if (!engine.arr) return;
    if (!scrubbing) {
      var v = Math.round((pos / engine.arr.dur) * 1000);
      progress.value = v;
      setRangeFill(progress, (pos / engine.arr.dur) * 100);
    }
    timeCur.textContent = fmt(pos);
  }

  engine.uiTimer = setInterval(function () {
    if (AC && engine.playing) updateProgressUI(position());
  }, 250);

  progress.addEventListener('input', function () {
    scrubbing = true;
    var sec = (progress.value / 1000) * engine.arr.dur;
    timeCur.textContent = fmt(sec);
    setRangeFill(progress, (progress.value / 1000) * 100);
  });
  progress.addEventListener('change', function () {
    var sec = (progress.value / 1000) * engine.arr.dur;
    scrubbing = false;
    if (!AC || (!engine.playing && engine.pos === 0 && !listenStart)) {
      /* never started: just pre-position the cursor */
      engine.pos = sec;
      updateProgressUI(sec);
      return;
    }
    ensureCtx();
    seekTo(sec);
  });

  $('#btnPlay').addEventListener('click', togglePlay);
  $('#btnNext').addEventListener('click', function () {
    if (!AC && !engine.playing) { switchTrack(engine.idx + 1, false); return; }
    nextTrack(false);
  });
  $('#btnPrev').addEventListener('click', function () {
    if (engine.playing && position() > 3) { seekTo(0); return; }
    if (!AC && !engine.playing) { switchTrack(engine.idx - 1, false); return; }
    switchTrack(engine.idx - 1, engine.playing);
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.code !== 'Space') return;
    var tag = (ev.target && ev.target.tagName) || '';
    if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(tag)) return;
    ev.preventDefault();
    togglePlay();
  });

  function updateListenSince() {
    if (!listenStart) return;
    var mins = Math.floor((Date.now() - listenStart) / 60000);
    if (mins < 1) listenSinceEl.textContent = 'listening since just now — settle in';
    else if (mins === 1) listenSinceEl.textContent = 'listening for 1 minute — the kettle is still warm';
    else listenSinceEl.textContent = 'listening for ' + mins + ' minutes — time is a flat circle of tape';
  }
  setInterval(updateListenSince, 15000);

  /* ---------------- slider fills ---------------- */

  function setRangeFill(input, pct) {
    input.style.setProperty('--fill', clamp01(pct / 100) * 100 + '%');
  }

  /* ---------------- master volume ---------------- */

  var masterVolInput = $('#masterVol');
  setRangeFill(masterVolInput, 80);
  masterVolInput.addEventListener('input', function () {
    masterVol = masterVolInput.value / 100;
    setRangeFill(masterVolInput, masterVolInput.value);
    if (AC) master.gain.setTargetAtTime(masterVol, AC.currentTime, 0.05);
  });

  /* ---------------- mixer ---------------- */

  var CHANNELS = ['rain', 'cafe', 'fire', 'vinyl'];
  var mixInputs = {
    rain: $('#mixRain'), cafe: $('#mixCafe'), fire: $('#mixFire'), vinyl: $('#mixVinyl')
  };
  var mixVals = {
    rain: $('#mixRainVal'), cafe: $('#mixCafeVal'), fire: $('#mixFireVal'), vinyl: $('#mixVinylVal')
  };
  var mixState = { rain: 55, cafe: 20, fire: 30, vinyl: 45 };

  function applyMix(ch, v, silent) {
    mixState[ch] = v;
    mixInputs[ch].value = v;
    mixVals[ch].textContent = v;
    setRangeFill(mixInputs[ch], v);
    if (AC) setAmbientLevel(ch, v / 100);
    if (ch === 'rain') applyRainScene();
    if (ch === 'fire') applyFireScene();
    if (!silent) clearActivePreset();
  }

  CHANNELS.forEach(function (ch) {
    setRangeFill(mixInputs[ch], mixState[ch]);
    mixInputs[ch].addEventListener('input', function () {
      var v = +mixInputs[ch].value;
      mixState[ch] = v;
      mixVals[ch].textContent = v;
      setRangeFill(mixInputs[ch], v);
      if (AC) setAmbientLevel(ch, v / 100);
      if (ch === 'rain') applyRainScene();
      if (ch === 'fire') applyFireScene();
      clearActivePreset();
    });
    /* ambient audio starts with the first mixer touch, even before play */
    mixInputs[ch].addEventListener('change', function () {
      ensureCtx();
      setAmbientLevel(ch, mixInputs[ch].value / 100);
    });
  });

  /* ---------------- scene: rain / fire reactivity ---------------- */

  var rainLayer = $('#rainLayer');
  var fireGlow = $('#fireGlow');
  var streaks = [];
  var STREAK_COUNT = 70;

  function buildStreaks() {
    var rng = mulberry32(1234);
    for (var i = 0; i < STREAK_COUNT; i++) {
      var s = document.createElement('i');
      s.className = 'streak';
      var left = rng() * 100;
      var dur = 0.55 + rng() * 0.65;
      var delay = -rng() * dur;
      var h = 8 + rng() * 9;
      var op = 0.35 + rng() * 0.5;
      s.style.left = left.toFixed(2) + '%';
      s.style.height = h.toFixed(1) + '%';
      s.style.opacity = op.toFixed(2);
      if (!reduced) {
        s.style.animationDuration = dur.toFixed(2) + 's';
        s.style.animationDelay = delay.toFixed(2) + 's';
      } else {
        s.style.animation = 'none';
        s.style.top = (rng() * 100).toFixed(1) + '%';
      }
      rainLayer.appendChild(s);
      streaks.push(s);
    }
    applyRainScene();
  }

  function applyRainScene() {
    var v = mixState.rain / 100;
    var visible = Math.round(v * STREAK_COUNT);
    for (var i = 0; i < streaks.length; i++) {
      streaks[i].style.display = i < visible ? '' : 'none';
    }
    var gd = document.querySelectorAll('.glass-drops i');
    for (var j = 0; j < gd.length; j++) {
      gd[j].style.display = (v > 0.12 && j < Math.ceil(v * gd.length)) ? '' : 'none';
    }
  }

  function applyFireScene() {
    var v = mixState.fire / 100;
    fireGlow.style.opacity = (0.06 + v * 0.62).toFixed(2);
  }

  /* ---------------- city windows ---------------- */

  function buildCity() {
    var g = $('#cityWindows');
    if (!g) return;
    var rng = mulberry32(77);
    var svgNS = 'http://www.w3.org/2000/svg';
    for (var i = 0; i < 46; i++) {
      var r = document.createElementNS(svgNS, 'rect');
      var x = 6 + rng() * 388;
      var y = 34 + rng() * 78;
      r.setAttribute('x', x.toFixed(1));
      r.setAttribute('y', y.toFixed(1));
      r.setAttribute('width', (1.6 + rng() * 1.6).toFixed(1));
      r.setAttribute('height', (2 + rng() * 2.4).toFixed(1));
      r.setAttribute('class', 'cwin ' + (rng() < 0.45 ? 'tw' : rng() < 0.5 ? 'tw2' : ''));
      if (rng() < 0.22) r.setAttribute('fill', '#d98e8e');
      else if (rng() < 0.12) r.setAttribute('fill', '#9db893');
      r.style.animationDelay = (-rng() * 7).toFixed(1) + 's';
      g.appendChild(r);
    }
  }

  /* ---------------- presets ---------------- */

  var PRESETS = {
    focus: {
      rain: 25, cafe: 0, fire: 10, vinyl: 40, track: 3,
      mood: 'deep focus — pencils down',
      msg: 'Deep Focus — dry room, soft rain, “Homework at Midnight”'
    },
    rainy: {
      rain: 85, cafe: 10, fire: 0, vinyl: 60, track: 0,
      mood: 'rainy evening — watch the glass',
      msg: 'Rainy Evening — heavy weather outside, vinyl up front'
    },
    fireside: {
      rain: 0, cafe: 0, fire: 80, vinyl: 35, track: 2,
      mood: 'fireside — bring a blanket',
      msg: 'Fireside — the fire is doing all the talking'
    }
  };

  function clearActivePreset() {
    document.querySelectorAll('.preset-btn.active').forEach(function (b) {
      b.classList.remove('active');
    });
  }

  document.querySelectorAll('.preset-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = PRESETS[btn.getAttribute('data-preset')];
      if (!p) { toast('That mood is still steeping — try another'); return; }
      clearActivePreset();
      btn.classList.add('active');
      CHANNELS.forEach(function (ch) { applyMix(ch, p[ch], true); });
      ensureCtx();
      CHANNELS.forEach(function (ch) { setAmbientLevel(ch, p[ch] / 100); });
      $('#sceneMood').textContent = p.mood;
      if (engine.idx !== p.track) switchTrack(p.track, engine.playing);
      toast(p.msg);
    });
  });

  /* ---------------- timer ---------------- */

  var timerCount = $('#timerCount');
  var timerEnd = 0;
  var timerInt = null;

  function cancelTimer(silent) {
    timerEnd = 0;
    if (timerInt) { clearInterval(timerInt); timerInt = null; }
    timerCount.textContent = 'timer off';
    timerCount.classList.remove('live');
    document.querySelectorAll('.timer-btn[data-min]').forEach(function (b) { b.classList.remove('active'); });
    if (!silent) toast('Timer cancelled — drift as long as you like');
  }

  function timerTick() {
    var left = Math.max(0, Math.round((timerEnd - Date.now()) / 1000));
    timerCount.textContent = fmt(left) + ' left';
    if (left <= 0) {
      cancelTimer(true);
      if (AC && engine.playing) {
        var t = AC.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(0.0001, t + 3);
        setTimeout(function () {
          pause(true);
          if (AC) master.gain.setTargetAtTime(masterVol, AC.currentTime, 0.1);
        }, 3100);
      }
      toast('Time is up — the music faded out. Stretch, hydrate, come back.');
    }
  }

  document.querySelectorAll('.timer-btn[data-min]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mins = +btn.getAttribute('data-min');
      if (!mins) { toast('That timer never rings — pick another'); return; }
      timerEnd = Date.now() + mins * 60000;
      if (timerInt) clearInterval(timerInt);
      timerInt = setInterval(timerTick, 1000);
      timerTick();
      timerCount.classList.add('live');
      document.querySelectorAll('.timer-btn[data-min]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      toast('Focus timer set for ' + mins + ' minutes — music will fade out gently');
    });
  });
  $('#timerOff').addEventListener('click', function () {
    if (!timerEnd) { toast('No timer running — nothing to cancel'); return; }
    cancelTimer(false);
  });

  /* ---------------- clock ---------------- */

  function tickClock() {
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var h12 = h % 12 === 0 ? 12 : h % 12;
    $('#clock').textContent = h12 + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' am' : ' pm');
  }
  tickClock();
  setInterval(tickClock, 10000);

  /* ---------------- boot ---------------- */

  loadTrack(0);
  buildStreaks();
  buildCity();
  applyFireScene();
  applyRainScene();
  updateProgressUI(0);

  /* first interaction anywhere wakes the context so ambient is ready */
  function unlock() {
    ensureCtx();
    CHANNELS.forEach(function (ch) { setAmbientLevel(ch, mixState[ch] / 100); });
    document.removeEventListener('pointerdown', unlock);
  }
  document.addEventListener('pointerdown', unlock);
})();
