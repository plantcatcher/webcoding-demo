/* Echo Lab — pronunciation studio demo */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------------------------------------------------------------- data */

  const WORDS = [
    {
      word: 'thorough', ipa: '/ˈθɜːr.oʊ/', pos: 'adjective', meaning: 'complete and careful',
      syllables: ['tho', 'rough'], stress: 0,
      example: 'She gave the report a {w} review before sending it.',
    },
    {
      word: 'comfortable', ipa: '/ˈkʌm.fər.tə.bəl/', pos: 'adjective', meaning: 'pleasant and relaxed',
      syllables: ['com', 'fort', 'a', 'ble'], stress: 0,
      example: 'These chairs are surprisingly {w} for long sessions.',
    },
    {
      word: 'vegetable', ipa: '/ˈvedʒ.tə.bəl/', pos: 'noun', meaning: 'a plant eaten as food',
      syllables: ['veg', 'e', 'ta', 'ble'], stress: 0,
      example: 'Add one more {w} to the soup and let it simmer.',
    },
    {
      word: 'recipe', ipa: '/ˈres.ə.pi/', pos: 'noun', meaning: 'instructions for cooking a dish',
      syllables: ['rec', 'i', 'pe'], stress: 0,
      example: 'The {w} calls for two cloves of garlic, not four.',
    },
    {
      word: 'development', ipa: '/dɪˈvel.əp.mənt/', pos: 'noun', meaning: 'the process of growing or building',
      syllables: ['de', 'vel', 'op', 'ment'], stress: 1,
      example: 'Product {w} slowed down while the team rewrote the parser.',
    },
    {
      word: 'colleague', ipa: '/ˈkɒl.iːɡ/', pos: 'noun', meaning: 'a person you work with',
      syllables: ['col', 'league'], stress: 0,
      example: 'A {w} from the Berlin office joined the call late.',
    },
    {
      word: 'pronunciation', ipa: '/prəˌnʌn.siˈeɪ.ʃən/', pos: 'noun', meaning: 'the way a word is spoken',
      syllables: ['pro', 'nun', 'ci', 'a', 'tion'], stress: 3,
      example: 'Her {w} improved after a month of daily drills.',
    },
    {
      word: 'schedule', ipa: '/ˈskedʒ.uːl/', pos: 'noun', meaning: 'a plan of times and events',
      syllables: ['sched', 'ule'], stress: 0,
      example: 'The launch {w} moved to the first week of March.',
    },
    {
      word: 'receipt', ipa: '/rɪˈsiːt/', pos: 'noun', meaning: 'proof that something was paid for',
      syllables: ['re', 'ceipt'], stress: 1,
      example: 'Keep the {w} in case the headphones need a repair.',
    },
    {
      word: 'clothes', ipa: '/kloʊðz/', pos: 'noun', meaning: 'things you wear',
      syllables: ['clothes'], stress: 0,
      example: 'She folded her {w} and packed them into the top drawer.',
    },
    {
      word: 'island', ipa: '/ˈaɪ.lənd/', pos: 'noun', meaning: 'land surrounded by water',
      syllables: ['is', 'land'], stress: 0,
      example: 'They took a ferry to the {w} just before sunset.',
    },
    {
      word: 'entrepreneur', ipa: '/ˌɒn.trə.prəˈnɜːr/', pos: 'noun', meaning: 'someone who starts a business',
      syllables: ['en', 'tre', 'pre', 'neur'], stress: 3,
      example: 'The {w} pitched her idea in under three minutes.',
    },
  ];

  const PAIRS = [
    {
      a: { w: 'ship', ipa: '/ʃɪp/' }, b: { w: 'sheep', ipa: '/ʃiːp/' },
      tip: 'The short /ɪ/ is relaxed; the long /iː/ needs a smile and more length.',
    },
    {
      a: { w: 'think', ipa: '/θɪŋk/' }, b: { w: 'sink', ipa: '/sɪŋk/' },
      tip: '/θ/ is tongue-between-teeth; /s/ stays behind the teeth with a hiss.',
    },
    {
      a: { w: 'live', ipa: '/lɪv/' }, b: { w: 'leave', ipa: '/liːv/' },
      tip: 'Keep /ɪ/ clipped in “live”; stretch /iː/ in “leave”.',
    },
    {
      a: { w: 'full', ipa: '/fʊl/' }, b: { w: 'fool', ipa: '/fuːl/' },
      tip: '“Full” uses the short /ʊ/; “fool” rounds the lips for a long /uː/.',
    },
    {
      a: { w: 'bad', ipa: '/bæd/' }, b: { w: 'bed', ipa: '/bed/' },
      tip: '/æ/ opens the jaw wide; /e/ is shorter and closer to the front.',
    },
  ];

  const QUIZ_LEN = 10;

  /* ---------------------------------------------------------------- state */

  const state = {
    index: 0,
    reviewed: 0,
    rate: 1,
    accent: 'en-US',
    attempts: 0,
    nailed: 0,
    streak: 0,
    speaking: false,
    quiz: [],
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    answeredCurrent: false,
  };

  let waveTimer = null;
  let advanceTimer = null;
  let toastTimer = null;
  let recTimer = null;
  let mediaRecorder = null;
  let chunks = [];
  let stream = null;

  /* ---------------------------------------------------------------- speech */

  const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
  const canSpeak = !!synth && typeof window.SpeechSynthesisUtterance === 'function';
  let voices = [];

  function refreshVoices() {
    if (!synth) return;
    try {
      voices = synth.getVoices() || [];
    } catch {
      voices = [];
    }
    updateVoiceNote();
  }

  function updateVoiceNote() {
    const note = $('#voiceNote');
    if (!note) return;
    if (!canSpeak) {
      note.textContent = 'Speech synthesis is unavailable — visuals only.';
    } else if (!voices.length) {
      note.textContent = 'No system voices detected yet. Audio may be silent.';
    } else {
      const match = voices.filter((v) => (v.lang || '').toLowerCase().startsWith(state.accent.slice(0, 2))).length;
      note.textContent = `${voices.length} system voices · ${match} match this accent.`;
    }
  }

  if (synth) {
    refreshVoices();
    try {
      synth.addEventListener('voiceschanged', refreshVoices);
    } catch {
      synth.onvoiceschanged = refreshVoices;
    }
  }

  function pickVoice() {
    if (!voices.length) return null;
    const exact = voices.find((v) => v.lang === state.accent);
    if (exact) return exact;
    const loose = voices.find((v) => (v.lang || '').toLowerCase().startsWith(state.accent.slice(0, 2)));
    return loose || null;
  }

  function stopSpeaking(silent = true) {
    state.speaking = false;
    if (synth) {
      try { synth.cancel(); } catch { /* ignore */ }
    }
    stopWave();
    setPlayingUI(false);
  }

  function speak(text, opts = {}) {
    if (!canSpeak) {
      showSpeechFallback();
      return;
    }
    const rate = opts.rate || state.rate;
    let utter;
    try {
      utter = new SpeechSynthesisUtterance(text);
    } catch {
      showSpeechFallback();
      return;
    }
    utter.lang = state.accent;
    utter.rate = Math.min(2, Math.max(0.1, rate));
    utter.pitch = 1;
    const voice = pickVoice();
    if (voice) utter.voice = voice;

    // Optimistic UI: some engines never fire onstart when muted or voiceless,
    // so show the playing state immediately and let onend/onerror settle it.
    state.speaking = true;
    setPlayingUI(true);
    if (opts.wave !== false) startWave();

    const settle = () => {
      window.clearTimeout(speakGuard);
      state.speaking = false;
      setPlayingUI(false);
      stopWave();
    };
    const speakGuard = window.setTimeout(settle, Math.min(15000, 1800 + (text.length * 420) / rate));

    utter.onstart = () => {
      state.speaking = true;
      setPlayingUI(true);
      if (opts.wave !== false) startWave();
    };
    utter.onend = () => {
      settle();
      if (typeof opts.onEnd === 'function') opts.onEnd();
    };
    utter.onerror = () => {
      /* silent degradation — never log */
      settle();
    };

    try {
      synth.cancel();
      synth.speak(utter);
    } catch {
      settle();
      showSpeechFallback();
    }
  }

  function showSpeechFallback() {
    const hint = $('#playerHint');
    if (hint) {
      hint.textContent = 'Audio isn’t available in this browser — follow the syllable guide instead.';
      hint.classList.add('warn');
    }
    const btn = $('#playBtn');
    if (btn) btn.classList.add('is-fallback');
  }

  /* ---------------------------------------------------------------- wave */

  const WAVE_BARS = 28;
  const wave = $('#wave');

  function buildWave() {
    if (!wave) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < WAVE_BARS; i++) {
      const bar = document.createElement('i');
      bar.style.height = '3px';
      frag.appendChild(bar);
    }
    wave.appendChild(frag);
  }

  function startWave() {
    stopWave();
    const bars = wave ? [...wave.children] : [];
    if (!bars.length) return;
    waveTimer = window.setInterval(() => {
      bars.forEach((bar) => {
        const h = 4 + Math.random() * 34;
        bar.style.height = `${h.toFixed(1)}px`;
      });
    }, 110);
  }

  function stopWave() {
    if (waveTimer) {
      window.clearInterval(waveTimer);
      waveTimer = null;
    }
    if (wave) {
      [...wave.children].forEach((bar) => { bar.style.height = '3px'; });
    }
  }

  function setPlayingUI(playing) {
    const player = $('.player');
    const btn = $('#playBtn');
    if (player) player.classList.toggle('is-playing', playing);
    if (btn) btn.setAttribute('aria-label', playing ? 'Stop playback' : 'Play the word');
  }

  /* ---------------------------------------------------------------- words */

  function currentWord() {
    return WORDS[state.index % WORDS.length];
  }

  function renderWord(animate) {
    const w = currentWord();
    const card = $('.practice');
    $('#word').textContent = w.word;
    $('#ipa').textContent = w.ipa;
    $('#ipaNote').textContent = `${w.syllables.length} syllable${w.syllables.length > 1 ? 's' : ''} · stress on ${w.stress + 1}`;
    $('#pos').textContent = w.pos;
    $('#meaning').textContent = w.meaning;
    $('#wordCount').textContent = `${String(state.index + 1).padStart(2, '0')} / ${String(WORDS.length).padStart(2, '0')}`;
    $('#wordBar').style.width = `${((state.index + 1) / WORDS.length) * 100}%`;

    const ex = $('#example');
    ex.innerHTML = '';
    const parts = w.example.split('{w}');
    ex.append(document.createTextNode(parts[0]));
    const mark = document.createElement('mark');
    mark.textContent = w.word;
    ex.append(mark);
    ex.append(document.createTextNode(parts[1] || ''));

    renderSyllables(w);
    resetCheckButtons();
    $('#playerHint').textContent = 'Tap play to hear it. Click any syllable to isolate it.';
    $('#playerHint').classList.remove('warn');

    if (animate && card) {
      card.style.animation = 'none';
      void card.offsetWidth;
      card.style.animation = 'wordIn .35s ease';
    }
  }

  function renderSyllables(w) {
    const box = $('#syllables');
    box.innerHTML = '';
    w.syllables.forEach((syl, i) => {
      if (i > 0) {
        const sep = document.createElement('span');
        sep.className = 'syl-sep';
        sep.textContent = '·';
        box.appendChild(sep);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'syl' + (i === w.stress ? ' stressed' : '');
      btn.dataset.syl = syl;
      btn.setAttribute('aria-label', `Play syllable ${syl}`);
      btn.textContent = syl;

      if (i === w.stress) {
        const width = Math.max(26, syl.length * 13);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'stress-arc');
        svg.setAttribute('width', String(width));
        svg.setAttribute('height', '9');
        svg.setAttribute('viewBox', `0 0 ${width} 9`);
        svg.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M2 7 Q ${width / 2} -2 ${width - 2} 7`);
        svg.appendChild(path);
        btn.appendChild(svg);
      }

      btn.addEventListener('click', () => {
        stopSpeaking();
        $$('.syl').forEach((s) => s.classList.remove('playing'));
        btn.classList.add('playing');
        speak(syl, { rate: Math.max(0.5, state.rate * 0.85), wave: false });
      });
      box.appendChild(btn);
    });
  }

  function resetCheckButtons() {
    $$('.check').forEach((b) => b.classList.remove('picked'));
    state.answeredCurrent = false;
    window.clearTimeout(advanceTimer);
  }

  function nextWord(manual) {
    if (state.answeredCurrent) {
      // already advanced via check; N still moves forward
    }
    state.index = (state.index + 1) % WORDS.length;
    state.answeredCurrent = false;
    stopSpeaking();
    renderWord(true);
    if (manual) $('#playerHint').textContent = 'New word loaded. Hit Space to hear it.';
  }

  /* ---------------------------------------------------------------- self-check */

  $$('.check').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.answeredCurrent) return;
      state.answeredCurrent = true;
      const score = Number(btn.dataset.score);
      btn.classList.add('picked');

      state.attempts += 1;
      state.reviewed = Math.min(WORDS.length, state.reviewed + 1);

      if (score === 2) {
        state.nailed += 1;
        state.streak += 1;
        toast(`Nailed it — “${currentWord().word}” logged.`);
      } else if (score === 1) {
        state.streak = 0;
        toast('Almost — one more pass and it’s yours.');
      } else {
        state.streak = 0;
        toast('No rush. Slow the rate to 0.6× and try again.');
      }

      updateStats();
      window.clearTimeout(advanceTimer);
      advanceTimer = window.setTimeout(() => {
        nextWord(false);
        if (state.reviewed >= WORDS.length) {
          toast('All 12 words reviewed. Reset to run the set again.');
        }
      }, 700);
    });
  });

  function updateStats() {
    $('#statAttempts').textContent = String(state.attempts);
    $('#statStreak').textContent = String(state.streak);
    const pct = state.attempts ? Math.round((state.nailed / state.attempts) * 100) : 0;
    $('#accPct').textContent = `${pct}%`;
    const ring = $('#accRing');
    const C = 2 * Math.PI * 32;
    ring.style.strokeDashoffset = String(C - (C * pct) / 100);
    ring.style.stroke = pct >= 70 ? '#5eead4' : pct >= 40 ? '#fbbf24' : '#fb7185';
    $('#statsNote').textContent = state.attempts
      ? `${state.nailed} of ${state.attempts} attempts marked “Nailed it”.`
      : 'Self-check a word to start tracking your accuracy.';
  }

  /* ---------------------------------------------------------------- player */

  $('#playBtn').addEventListener('click', () => {
    if (state.speaking) {
      stopSpeaking();
      return;
    }
    speak(currentWord().word);
  });

  $$('#rateSeg button, #settingsRate button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.rate = Number(btn.dataset.rate);
      $$('#rateSeg button').forEach((b) => b.classList.toggle('active', b === btn || b.dataset.rate === btn.dataset.rate));
      $$('#settingsRate button').forEach((b) => b.classList.toggle('active', b.dataset.rate === btn.dataset.rate));
      toast(`Playback speed set to ${btn.textContent.trim()}.`);
      if (state.speaking) {
        stopSpeaking();
        speak(currentWord().word);
      }
    });
  });

  $$('#accentSeg button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.accent = btn.dataset.accent;
      $$('#accentSeg button').forEach((b) => b.classList.toggle('active', b === btn));
      updateVoiceNote();
      toast(`Accent switched to ${btn.textContent.trim()}.`);
    });
  });

  /* ---------------------------------------------------------------- settings */

  const settingsBtn = $('#settingsBtn');
  const settingsPanel = $('#settingsPanel');

  settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = settingsPanel.hidden;
    settingsPanel.hidden = !open;
    settingsBtn.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('click', (e) => {
    if (settingsPanel.hidden) return;
    if (!settingsPanel.contains(e.target) && !settingsBtn.contains(e.target)) {
      settingsPanel.hidden = true;
      settingsBtn.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !settingsPanel.hidden) {
      settingsPanel.hidden = true;
      settingsBtn.setAttribute('aria-expanded', 'false');
      settingsBtn.focus();
    }
  });

  /* ---------------------------------------------------------------- quiz */

  function buildQuiz() {
    const qs = [];
    for (let i = 0; i < QUIZ_LEN; i++) {
      const pair = PAIRS[i % PAIRS.length];
      const heardIsA = Math.random() < 0.5;
      qs.push({ pair, heard: heardIsA ? 'a' : 'b', order: Math.random() < 0.5 ? ['a', 'b'] : ['b', 'a'] });
    }
    state.quiz = qs;
    state.quizIndex = 0;
    state.quizScore = 0;
    state.quizAnswered = false;
    renderQuiz();
  }

  function renderQuiz() {
    const q = state.quiz[state.quizIndex];
    if (!q) return;
    state.quizAnswered = false;

    $('#pairBody').hidden = false;
    $('#pairResult').hidden = true;
    $('#pairQuestion').textContent = `Question ${state.quizIndex + 1} of ${QUIZ_LEN} · which word did you hear?`;
    $('#pairScore').textContent = `${state.quizScore} / ${QUIZ_LEN}`;
    $('#pairFeedback').textContent = '';
    $('#pairFeedback').className = 'pair-feedback';
    $('#nextQ').hidden = true;

    const aBtn = $('.pair-opt[data-side="a"]');
    const bBtn = $('.pair-opt[data-side="b"]');
    const first = q.order[0] === 'a' ? q.pair.a : q.pair.b;
    const second = q.order[1] === 'a' ? q.pair.a : q.pair.b;
    $('#optAWord').textContent = first.w;
    $('#optAIpa').textContent = first.ipa;
    $('#optBWord').textContent = second.w;
    $('#optBIpa').textContent = second.ipa;

    aBtn.dataset.answer = q.order[0];
    bBtn.dataset.answer = q.order[1];

    [aBtn, bBtn].forEach((b) => {
      b.classList.remove('correct', 'wrong', 'reveal');
      b.disabled = false;
    });

    renderDots();
  }

  function renderDots() {
    const dots = $('#pairDots');
    dots.innerHTML = '';
    state.quiz.forEach((q, i) => {
      const d = document.createElement('i');
      if (q.result === 'good') d.className = 'good';
      else if (q.result === 'bad') d.className = 'bad';
      else if (i === state.quizIndex && !state.quizAnswered) d.className = 'now';
      else if (i < state.quizIndex) d.className = 'done';
      dots.appendChild(d);
    });
  }

  function answerPair(side) {
    if (state.quizAnswered) return;
    const q = state.quiz[state.quizIndex];
    if (!q) return;
    state.quizAnswered = true;

    const chosen = side; // 'a' | 'b' refers to the on-screen button
    const chosenAnswer = $(`.pair-opt[data-side="${chosen}"]`).dataset.answer;
    const correctAnswer = q.heard;
    const correctBtn = $(`.pair-opt[data-answer="${correctAnswer}"]`);
    const chosenBtn = $(`.pair-opt[data-side="${chosen}"]`);
    const feedback = $('#pairFeedback');
    const correctWord = q.pair[correctAnswer];
    const wrongWord = q.pair[correctAnswer === 'a' ? 'b' : 'a'];

    $$('.pair-opt').forEach((b) => { b.disabled = true; });

    if (chosenAnswer === correctAnswer) {
      state.quizScore += 1;
      q.result = 'good';
      chosenBtn.classList.add('correct');
      feedback.className = 'pair-feedback ok';
      feedback.innerHTML = `Correct — you heard <b>${correctWord.w}</b> ${correctWord.ipa}. ${q.pair.tip}`;
    } else {
      q.result = 'bad';
      chosenBtn.classList.add('wrong');
      if (correctBtn) correctBtn.classList.add('reveal');
      feedback.className = 'pair-feedback no';
      feedback.innerHTML = `Not quite — it was <b>${correctWord.w}</b> ${correctWord.ipa}, not ${wrongWord.w} ${wrongWord.ipa}. ${q.pair.tip}`;
    }

    $('#pairScore').textContent = `${state.quizScore} / ${QUIZ_LEN}`;
    renderDots();

    if (state.quizIndex >= QUIZ_LEN - 1) {
      $('#nextQ').hidden = true;
      window.setTimeout(showQuizResult, 900);
    } else {
      $('#nextQ').hidden = false;
      $('#nextQ').textContent = state.quizIndex === QUIZ_LEN - 2 ? 'See result →' : 'Next question →';
    }
  }

  function nextQuestion() {
    if (!state.quizAnswered) return;
    if (state.quizIndex >= QUIZ_LEN - 1) {
      showQuizResult();
      return;
    }
    state.quizIndex += 1;
    renderQuiz();
  }

  function showQuizResult() {
    $('#pairBody').hidden = true;
    $('#pairResult').hidden = false;
    $('#resultScore').textContent = String(state.quizScore);
    const pct = state.quizScore / QUIZ_LEN;
    let msg = 'Keep the loop going — replay the round.';
    if (pct >= 0.9) msg = 'Studio-grade ears. Almost flawless.';
    else if (pct >= 0.7) msg = 'Sharp ears. A few vowels still blur together.';
    else if (pct >= 0.4) msg = 'Good start. Listen for vowel length first.';
    $('#resultMsg').textContent = msg;
    renderDots();
  }

  $$('.pair-opt').forEach((btn) => {
    btn.addEventListener('click', () => answerPair(btn.dataset.side));
  });

  $('#hearBtn').addEventListener('click', () => {
    const q = state.quiz[state.quizIndex];
    if (!q) return;
    const word = q.pair[q.heard];
    const btn = $('#hearBtn');
    btn.classList.add('playing');
    speak(word.w, {
      rate: 0.85,
      wave: false,
      onEnd: () => btn.classList.remove('playing'),
    });
    window.setTimeout(() => btn.classList.remove('playing'), 2400);
  });

  $('#nextQ').addEventListener('click', nextQuestion);
  $('#restartQuiz').addEventListener('click', () => {
    buildQuiz();
    toast('Fresh round — 10 new pairs.');
  });

  /* ---------------------------------------------------------------- recording */

  const recordRow = $('#recordRow');
  const recordNote = $('#recordNote');
  const recordBtn = $('#recordBtn');
  const playback = $('#playback');

  const recordingSupported = !!(
    window.isSecureContext &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function' &&
    typeof window.MediaRecorder === 'function'
  );

  if (recordingSupported) {
    recordRow.hidden = false;
    recordNote.hidden = true;
  } else {
    recordRow.hidden = true;
    recordNote.hidden = false;
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try { mediaRecorder.stop(); } catch { /* ignore */ }
    }
    if (stream) {
      stream.getTracks().forEach((t) => { try { t.stop(); } catch { /* ignore */ } });
      stream = null;
    }
    window.clearInterval(recTimer);
    recordBtn.classList.remove('recording');
    $('#recordLabel').textContent = 'Record yourself';
    $('#recordTimer').textContent = '3.0s';
  }

  recordBtn.addEventListener('click', async () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      stopRecording();
      return;
    }
    stopSpeaking();
    chunks = [];
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);
    } catch {
      toast('Microphone unavailable — use the self-check instead.');
      stopRecording();
      return;
    }

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    mediaRecorder.onstop = () => {
      try {
        const blob = new Blob(chunks, { type: chunks[0] ? chunks[0].type : 'audio/webm' });
        playback.src = URL.createObjectURL(blob);
        playback.play().catch(() => { /* silent */ });
      } catch { /* silent */ }
    };

    try {
      mediaRecorder.start();
    } catch {
      toast('Recording could not start — use the self-check instead.');
      stopRecording();
      return;
    }

    recordBtn.classList.add('recording');
    $('#recordLabel').textContent = 'Recording… tap to stop';
    let left = 3;
    $('#recordTimer').textContent = `${left.toFixed(1)}s`;
    recTimer = window.setInterval(() => {
      left -= 0.1;
      if (left <= 0) {
        $('#recordTimer').textContent = '0.0s';
        stopRecording();
        toast('Clip ready — playing it back.');
        return;
      }
      $('#recordTimer').textContent = `${left.toFixed(1)}s`;
    }, 100);
  });

  /* ---------------------------------------------------------------- keyboard */

  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.code === 'Space') {
      const active = document.activeElement;
      if (active && active.tagName === 'BUTTON') return; // let the focused button handle Space
      e.preventDefault();
      if (state.speaking) stopSpeaking();
      else speak(currentWord().word);
      return;
    }

    if (e.key === '1') {
      e.preventDefault();
      answerPair('a');
    } else if (e.key === '2') {
      e.preventDefault();
      answerPair('b');
    } else if (e.key === 'n' || e.key === 'N') {
      e.preventDefault();
      if (state.quizAnswered) nextQuestion();
      else nextWord(true);
    }
  });

  /* ---------------------------------------------------------------- reset / toast */

  $('#resetSession').addEventListener('click', () => {
    state.index = 0;
    state.reviewed = 0;
    state.attempts = 0;
    state.nailed = 0;
    state.streak = 0;
    stopSpeaking();
    stopRecording();
    updateStats();
    buildQuiz();
    renderWord(true);
    toast('Session reset. Fresh ears.');
  });

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------------------------------------------------------------- init */

  const style = document.createElement('style');
  style.textContent = '@keyframes wordIn{from{opacity:.4;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}';
  document.head.appendChild(style);

  buildWave();
  renderWord(false);
  buildQuiz();
  updateStats();
  if (!canSpeak) showSpeechFallback();
})();
