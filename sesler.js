/* Oynaq · Yılbaşı ses efektleri. Hepsi tarayıcıda üretilir (ses dosyası yok).
   Yılbaşı döneminde bütün oyunların sesleri bu setle çalar; Tombala sesleri yıl boyu açık. */
(function () {
  'use strict';
  const season = Date.now() < Date.parse('2027-01-06T00:00:00+03:00');
  let ctx = null, out = null, noise = null, ready = false, muted = false;
  try { muted = localStorage.getItem('ybSes') === '0'; } catch (e) {}

  function audio() {
    if (muted || !ready) return null;
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const unlock = () => { ready = true; audio(); };
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(e => document.addEventListener(e, unlock, { capture: true, passive: true }));

  function env(t, dur, vol, node) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    node.connect(g); g.connect(out);
  }
  function tone(t, hz, dur, vol, type, to) {
    const o = ctx.createOscillator(); o.type = type || 'sine';
    o.frequency.setValueAtTime(hz, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(t, dur, vol, o); o.start(t); o.stop(t + dur + .05);
  }
  function hiss(t, dur, vol, hz, q) {
    const s = ctx.createBufferSource(); s.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q;
    s.connect(f); env(t, dur, vol, f); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
  }
  // Çan: temel ses + uyumsuz kısmi sesler.
  const bell = (t, hz, dur = .7, vol = .18) => [[1, 1], [2.76, .4], [5.4, .15]].forEach(([m, k]) => tone(t, hz * m, dur / Math.sqrt(m), vol * k));
  // Kızak çıngırağı: ince metalik tınılar + kısa hışırtı.
  function sleigh(t, n = 8, gap = .11) {
    for (let i = 0; i < n; i++) {
      const at = t + i * gap, v = i % 2 ? .6 : 1;
      hiss(at, .07, .16 * v, 7500, 4);
      [2350, 3120, 4180].forEach(f => tone(at, f * (1 + Math.random() * .01), .09, .025 * v, 'triangle'));
    }
  }
  // "Ho ho ho": testere dişi ses + "o" sesini veren iki süzgeç + nefes.
  function hoho(t) {
    [[150, 108], [138, 100], [128, 82]].forEach(([from, to], i) => {
      const at = t + i * .36, dur = i === 2 ? .48 : .26;
      hiss(at, .08, .12, 900, 1);
      [[430, 7, .9], [820, 9, .5], [2500, 12, .08]].forEach(([freq, q, vol]) => {
        const o = ctx.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(from, at + .03);
        o.frequency.exponentialRampToValueAtTime(to, at + .03 + dur);
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
        o.connect(f); env(at + .03, dur, vol, f); o.start(at + .03); o.stop(at + .1 + dur);
      });
    });
  }
  // Jingle Bells girişi (1857, kamu malı).
  function jingle(t) {
    const E = 659, G = 784, C = 523, D = 587;
    let at = t;
    [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, .5], [E, 4]].forEach(([hz, len]) => { bell(at, hz, len * .25, .2); at += len * .15; });
    sleigh(t, 17, .15);
  }
  const SOUNDS = {
    tik: t => bell(t, 1760, .12, .07),
    tik3: t => bell(t, 2349, .18, .12),
    secim: t => bell(t, 1319, .22, .08),
    dogru: t => { [1047, 1319, 1568].forEach((f, i) => bell(t + i * .08, f, .6)); sleigh(t + .2, 4, .08); },
    yanlis: t => { tone(t, 330, .25, .2, 'triangle', 247); tone(t + .24, 233, .45, .2, 'triangle', 155); },
    pas: t => bell(t, 523, .35, .12),
    reveal: t => { bell(t, 784, .5); bell(t + .14, 1047, .7); },
    can: t => { bell(t, 988, .9, .22); bell(t + .25, 1319, .9, .18); },
    kizak: t => sleigh(t),
    basla: t => { sleigh(t, 6); hoho(t + .5); },
    hoho,
    jingle,
    sampiyon: t => { jingle(t); hoho(t + 2.7); },
    // Tombala
    cek: t => { for (let i = 0; i < 9; i++) hiss(t + i * .045, .04, .3, 900 + Math.random() * 900, 6); bell(t + .46, 1175, .8, .2); },
    isaret: t => { hiss(t, .05, .4, 1600, 3); tone(t, 420, .09, .18, 'triangle', 180); },
    sil: t => tone(t, 300, .08, .1, 'triangle', 420),
    cinko: t => { [784, 988, 1175, 1568].forEach((f, i) => bell(t + i * .1, f, .8, .2)); sleigh(t + .3, 8); },
    tombala: t => { sleigh(t, 10, .07); jingle(t + .3); hoho(t + 3); [1047, 1319, 1568, 2093].forEach((f, i) => bell(t + 4.2 + i * .07, f, 1.4)); },
    elendi: t => { [392, 370, 349].forEach((f, i) => tone(t + i * .28, f, .26, .16, 'sawtooth')); tone(t + .84, 330, .8, .16, 'sawtooth', 220); }
  };
  function play(name) {
    try { if (audio() && SOUNDS[name]) SOUNDS[name](ctx.currentTime + .02); } catch (e) { /* ses desteklenmiyor */ }
  }
  window.Yb = {
    season, play,
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      try { localStorage.setItem('ybSes', muted ? '0' : '1'); } catch (e) {}
      if (muted && ctx) ctx.suspend(); else { ready = true; play('can'); }
      return muted;
    }
  };

  if (!season || typeof sock === 'undefined') return;
  // Ana menüde kısık sesle Jingle Bells (1857, kamu malı). Odaya girince, sekme gizlenince veya ses kapalıyken susar.
  const E = 659, F = 698, G = 784, C = 523, D = 587;
  const A = [[E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],[F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5]];
  const SONG = [...A, [E,1],[D,1],[D,1],[E,1],[D,2],[G,2], ...A, [G,1],[G,1],[F,1],[D,1],[C,4],[0,4]];
  let step = 0, wait = 0;
  setInterval(() => {
    if (!ready || muted || document.hidden || (typeof S !== 'undefined' && S && S.phase)) { step = 0; wait = 0; return; }
    if (wait-- > 0) return;
    const [hz, len] = SONG[step++ % SONG.length];
    if (hz) try { if (audio()) tone(ctx.currentTime + .02, hz, len * .3, .025, 'triangle'); } catch (e) {}
    wait = len * 2 - 1;
  }, 140);
  const music = () => typeof S !== 'undefined' && S && (S.phase === 'question' && /^song/.test(S.game) || S.phase !== 'lobby' && S.game === 'songburst');
  // Oyunların ortak ses fonksiyonunu yılbaşı setine bağla.
  if (typeof playGameSound === 'function') {
    const MAP = { tick: 'tik', correct: 'dogru', wrong: 'yanlis', reveal: 'reveal', champion: 'sampiyon', start: 'kizak' };
    // eslint-disable-next-line no-global-assign
    playGameSound = kind => { if (!music()) play(MAP[kind] || 'secim'); };
  }
  let phase = '', game = '';
  sock.on('s', s => {
    // Tombala kendi seslerini çalar; müzik oyunlarında şarkının üstüne ses bindirilmez.
    if (phase === 'lobby' && s.phase === 'question' && s.game !== 'tombala' && !/^song/.test(s.game)) play('basla');
    else if (phase && phase !== 'lobby' && s.phase === 'lobby' && game !== 'tombala') play('kizak');
    phase = s.phase; game = s.game;
  });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button.ans');
    if (b && !b.disabled && !music()) play('secim');
  }, true);
})();
