/* Oynaq · Görsel efekt katmanı (fx.js)
   Arka plan parçacıkları, aurora, 3D eğim, dalga efekti, konfeti, tema geçişleri,
   Codenames kart çevirme ve sayaç animasyonları. Ana uygulama olmadan da (quoridor.html) çalışır. */
(function () {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let on = !reduce;
  try { const v = localStorage.getItem('fx'); if (v === '0') on = false; else if (v === '1') on = true; } catch (e) {}
  const FX = window.FX = { get on() { return on; } };
  const apply = () => root.classList.toggle('fx-off', !on);
  apply();

  /* ---------- Katmanlar ---------- */
  const body = document.body;
  const aur = document.createElement('div');
  aur.className = 'fx-aurora'; aur.innerHTML = '<i></i><i></i><i></i>';
  const moon = document.createElement('div'); moon.className = 'fx-moon';
  const sun = document.createElement('div'); sun.className = 'fx-sun';
  const cv = document.createElement('canvas'); cv.id = 'fx-bg';
  body.prepend(cv); body.prepend(sun); body.prepend(moon); body.prepend(aur);
  const ctx = cv.getContext('2d');

  const THEMES = {
    default: { c: ['#a78bfa', '#f472b6', '#60a5fa', '#fbbf24'], e: ['🎲', '🃏', '🎭', '🧩', '🎯', '⭐', '🎉', '🎮'] },
    night: { c: ['#c7d2fe', '#93c5fd', '#e0e7ff'], e: ['🌙', '⭐', '🦇', '🐺', '✨'] },
    day: { c: ['#fde68a', '#fdba74', '#fbcfe8'], e: ['☀️', '🌾', '🏡', '🐓'] },
    vote: { c: ['#fca5a5', '#fb7185', '#fdba74'], e: ['🗳️', '🔥', '⚖️'] },
    red: { c: ['#fca5a5', '#f87171', '#fdba74'], e: ['🔴', '🕵️', '🗝️'] },
    blue: { c: ['#93c5fd', '#60a5fa', '#a5b4fc'], e: ['🔵', '🕵️', '🗝️'] },
    spy: { c: ['#6ee7b7', '#67e8f9', '#c4b5fd'], e: ['🕵️', '🔍', '🎭', '🗝️'] },
    win: { c: ['#fde047', '#f9a8d4', '#a5b4fc', '#6ee7b7'], e: ['🏆', '🎉', '⭐', '👑'] }
  };
  let theme = 'default', W = 0, H = 0, DPR = 1, parts = [], emos = [], raf = 0, last = 0;

  function mkPart() {
    const t = THEMES[theme];
    return { x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .5, vy: -(Math.random() * .22 + .05), vx: (Math.random() - .5) * .12, ph: Math.random() * 6.28, c: t.c[Math.floor(Math.random() * t.c.length)] };
  }
  function mkEmo(fresh) {
    const t = THEMES[theme];
    return { x: Math.random() * W, y: fresh ? H + 30 : Math.random() * H, s: 18 + Math.random() * 22, vy: -(Math.random() * .25 + .08), ph: Math.random() * 6.28, e: t.e[Math.floor(Math.random() * t.e.length)], a: 0 };
  }
  function seed() {
    const n = Math.min(80, Math.round(W * H / 18000));
    parts = Array.from({ length: n }, mkPart);
    emos = Array.from({ length: W < 520 ? 5 : 9 }, () => mkEmo(false));
  }
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); seed();
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (ts - last < 33) return; // ~30 fps
    const dt = Math.min(2, (ts - last) / 16.7); last = ts;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.ph += .03 * dt;
      if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
      if (p.x < -5) p.x = W + 5; else if (p.x > W + 5) p.x = -5;
      ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(p.ph));
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < emos.length; i++) {
      const m = emos[i];
      m.y += m.vy * dt; m.ph += .012 * dt; m.a = Math.min(1, m.a + .01 * dt);
      if (m.y < -40) emos[i] = mkEmo(true);
      ctx.globalAlpha = .13 * m.a; ctx.font = m.s + 'px serif';
      ctx.fillText(m.e, m.x + Math.sin(m.ph) * 14, m.y);
    }
    ctx.globalAlpha = 1;
  }
  function run() { cancelAnimationFrame(raf); if (on && !document.hidden) raf = requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H); }
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', run);
  resize(); run();

  function setTheme(t) {
    t = THEMES[t] ? t : 'default';
    if (t === theme) return;
    theme = t; body.dataset.fx = t;
    parts.forEach(p => { p.c = THEMES[t].c[Math.floor(Math.random() * THEMES[t].c.length)]; });
    emos = emos.map(() => mkEmo(false)).map(m => (m.a = 0, m));
  }
  FX.setTheme = setTheme;

  /* ---------- Konfeti ---------- */
  FX.confetti = function (o) {
    if (!on) return; o = o || {};
    const c = document.createElement('canvas'); c.id = 'fx-top'; document.body.appendChild(c);
    const w = c.width = innerWidth, h = c.height = innerHeight, g = c.getContext('2d');
    const cols = ['#fbbf24', '#f472b6', '#a78bfa', '#34d399', '#60a5fa', '#fb7185', '#fde047'];
    const n = o.count || 160, ox = o.x == null ? w / 2 : o.x, oy = o.y == null ? h * .35 : o.y;
    const ps = Array.from({ length: n }, () => {
      const a = Math.random() * 6.283, v = 4 + Math.random() * 10;
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, s: 5 + Math.random() * 7, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)], circ: Math.random() < .3 };
    });
    const t0 = performance.now();
    (function step(now) {
      const el = now - t0; g.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.vy += .28; p.vx *= .992; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.globalAlpha = Math.max(0, 1 - el / 3600); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
        if (p.circ) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 6.283); g.fill(); } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        g.restore();
      }
      if (el < 3600) requestAnimationFrame(step); else c.remove();
    })(t0);
  };

  /* ---------- Dalga efekti ve 3D eğim ---------- */
  document.addEventListener('pointerdown', e => {
    if (!on) return;
    const b = e.target.closest && e.target.closest('button');
    if (!b || b.disabled || b.id === 'fx-toggle') return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span');
    s.className = 'fx-ripple';
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s); setTimeout(() => s.remove(), 700);
  }, { passive: true });

  let tiltEl = null;
  const resetTilt = () => { if (tiltEl) { tiltEl.style.setProperty('--rx', '0deg'); tiltEl.style.setProperty('--ry', '0deg'); tiltEl = null; } };
  document.addEventListener('pointermove', e => {
    if (!on || e.pointerType !== 'mouse') return;
    const el = e.target.closest && e.target.closest('.gc, .solo-card');
    if (tiltEl && tiltEl !== el) resetTilt();
    if (!el) return;
    tiltEl = el;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', ((px - .5) * 9).toFixed(2) + 'deg');
    el.style.setProperty('--rx', ((.5 - py) * 7).toFixed(2) + 'deg');
    el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
    el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
  }, { passive: true });

  /* ---------- Efekt anahtarı ---------- */
  const tg = document.createElement('button');
  tg.id = 'fx-toggle'; tg.type = 'button'; tg.title = 'Efektleri aç / kapat'; tg.textContent = '✨';
  tg.setAttribute('aria-pressed', String(on));
  tg.onclick = () => {
    on = !on; try { localStorage.setItem('fx', on ? '1' : '0'); } catch (e) {}
    tg.setAttribute('aria-pressed', String(on)); apply(); run(); if (on) FX.confetti({ count: 50 });
  };
  body.appendChild(tg);

  /* ---------- Uygulamaya bağlanan kısımlar (yalnızca ana sayfada) ---------- */
  function countUp() {
    if (!on) return;
    document.querySelectorAll('[data-count]').forEach(el => {
      const to = +el.dataset.count || 0, t0 = performance.now();
      (function s(now) { const k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(s); })(t0);
    });
  }
  function staggerCards() { document.querySelectorAll('.gc').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 24))); }

  let cnSeen = new Set(), cnKey = '';
  function cnFlip() {
    if (typeof S === 'undefined' || !S || S.game !== 'codenames' || !S.cn) { cnKey = ''; return; }
    const k = (S.code || '') + ':' + (S.round || 0), fresh = k !== cnKey;
    if (fresh) { cnKey = k; cnSeen = new Set(); }
    document.querySelectorAll('.cn-grid .cn-card').forEach((el, i) => {
      if (!el.classList.contains('rev')) return;
      if (!cnSeen.has(i)) { cnSeen.add(i); if (!fresh && on) el.classList.add('flip'); }
    });
  }

  const themeFor = s => {
    if (!s) return 'default';
    if (s.phase === 'end') return 'win';
    if (s.game === 'werewolf' && s.ww) return s.ww.subPhase === 'night' ? 'night' : s.ww.subPhase === 'day_vote' ? 'vote' : 'day';
    if (s.game === 'codenames' && s.cn) return s.cn.turnTeam === 0 ? 'red' : 'blue';
    if (s.game === 'imposter' && s.imp) return s.imp.subPhase === 'vote' ? 'vote' : 'spy';
    if (s.game === 'tabu' && s.tabu) return s.tabu.activeTeam === 0 ? 'red' : 'blue';
    return 'default';
  };
  let wonKey = '';
  if (typeof sock !== 'undefined' && sock && sock.on) {
    sock.on('s', s => {
      setTheme(themeFor(s));
      if (s && s.phase === 'end') {
        const k = s.code + ':' + s.game + ':' + (s.round || 0);
        if (k !== wonKey) { wonKey = k; setTimeout(() => { FX.confetti({ count: 200 }); setTimeout(() => FX.confetti({ count: 90, x: innerWidth * .2, y: innerHeight * .5 }), 350); setTimeout(() => FX.confetti({ count: 90, x: innerWidth * .8, y: innerHeight * .5 }), 600); }, 2700); }
      } else wonKey = '';
    });
    sock.on('disconnect', () => setTheme('default'));
  }
  if (typeof draw === 'function') {
    const prev = draw;
    // eslint-disable-next-line no-global-assign
    draw = function () {
      const before = typeof lastKey !== 'undefined' ? lastKey : '';
      prev.apply(this, arguments);
      try {
        if (typeof lastKey !== 'undefined' && lastKey !== before) { countUp(); }
        staggerCards(); cnFlip();
        if (typeof S === 'undefined' || !S) setTheme('default');
      } catch (e) {}
    };
    try { draw(); } catch (e) {}
  }
})();
