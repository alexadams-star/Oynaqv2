/* Yılbaşı ses efektleri: tamamı WebAudio ile üretilir, dosya gerektirmez. */
(function () {
  let ctx, last = {};
  const on = () => { try { return localStorage.getItem('ybSes') !== '0'; } catch (e) { return true; } };
  const ac = () => { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  function tone(f, at, dur, vol, type) {
    const c = ac(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
  }
  const bell = (f, at, v = .12) => { tone(f, at, .7, v); tone(f * 2.76, at, .25, v * .35); };
  const sleigh = (at, n = 3) => { for (let i = 0; i < n; i++) [2637, 3136, 3951].forEach(f => tone(f, at + i * .11, .09, .025, 'triangle')); };
  function ho(at, f) {
    const c = ac(), t = c.currentTime + at, o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.15, t); o.frequency.exponentialRampToValueAtTime(f * .85, t + .28);
    lp.type = 'lowpass'; lp.frequency.value = 620; lp.Q.value = 6;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .32);
    o.connect(lp).connect(g).connect(c.destination); o.start(t); o.stop(t + .35);
  }
  const FX = {
    tap: () => tone(2093, 0, .08, .03, 'triangle'),
    start: () => { sleigh(0, 4); [784, 988, 1175].forEach((f, i) => bell(f, .1 + i * .13)); },
    reveal: () => { [1175, 988, 1319].forEach((f, i) => bell(f, i * .12)); },
    correct: () => { bell(1047, 0); bell(1568, .12); sleigh(.2, 2); },
    wrong: () => { tone(220, 0, .3, .12, 'square'); tone(155, .22, .5, .12, 'square'); },
    ball: () => { sleigh(0, 2); bell(1319, .18); },
    mark: () => bell(1760, 0, .06),
    cinko: () => { sleigh(0, 5); [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * .12, .15)); },
    hohoho: () => { ho(0, 150); ho(.4, 135); ho(.8, 115); sleigh(1.2, 4); },
    champion: () => { [784, 784, 1047, 988, 1175, 1568].forEach((f, i) => bell(f, i * .17, .16)); ho(1.2, 150); ho(1.6, 135); ho(2, 115); sleigh(2.4, 6); }
  };
  // Arka plan şarkısı: Jingle Bells (1857, kamu malı). [nota, vuruş]
  const E = 659, F = 698, G = 784, C = 523, D = 587;
  const A = [[E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],[F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5]];
  const SONG = [...A, [E,1],[D,1],[D,1],[E,1],[D,2],[G,2], ...A, [G,1],[G,1],[F,1],[D,1],[C,4],[0,4]];
  let tune = null, step = 0, touched = false;
  addEventListener('pointerup', () => { touched = true; }, true);
  function nextNote() {
    const [f, beats] = SONG[step++ % SONG.length];
    if (f) try { tone(f, 0, beats * .3, .022, 'triangle'); } catch (e) {}
    tune = setTimeout(nextNote, beats * 280);
  }
  function music(want) {
    want = want && touched && on();
    if (want && !tune) nextNote();
    else if (!want && tune) { clearTimeout(tune); tune = null; step = 0; }
  }
  window.YBSes = {
    music,
    on,
    set: v => { try { localStorage.setItem('ybSes', v ? '1' : '0'); } catch (e) {} },
    play(k) { const n = Date.now(); if (!on() || n - (last[k] || 0) < 150) return; last[k] = n; try { (FX[k] || FX.tap)(); } catch (e) {} }
  };
})();
