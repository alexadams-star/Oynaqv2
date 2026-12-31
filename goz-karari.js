// Göz Kararı istemcisi. index.html içindeki S, sock, esc, $, draw, board kullanılır.
(() => {
  let G = { key: '' }, sent = 0, start = 0;
  const pts = new Map();
  const fmt = m => (m >= 1000 ? [m / 1000, 'km'] : m >= 1 ? [m, 'm'] : [m * 100, 'cm']).map((x, i) => i ? x : x.toLocaleString('tr-TR', { maximumFractionDigits: 2 })).join(' ');
  const tall = o => o.metricType === 'boy' || o.metricType === 'yükseklik';
  const size = (o, v) => tall(o) ? [v * o.w / o.h, v] : [v, v * o.h / o.w];
  const locked = () => S.mine || S.phase !== 'question';

  function scene() {
    const { ref, tar } = S.q, rev = S.phase === 'reveal', rows = rev ? S.rev.rows : [];
    const me = S.players.find(p => p.id === S.me);
    const mine = rows.find(r => r.pid === me.id);
    const guess = mine ? mine.v : G.v;
    const R = size(ref, ref.valueInMeters), T = size(tar, guess);
    const all = [T, ...rows.map(r => size(tar, r.v))];
    if (rev) all.push(size(tar, S.rev.v));
    const tw = Math.max(...all.map(a => a[0])), th = Math.max(R[1], ...all.map(a => a[1]));
    const k = Math.min(320 / (R[0] + tw), 250 / th), base = 275;
    const rx = 10 + R[0] * k / 2, tx = 30 + R[0] * k + tw * k / 2;
    const shape = (o, d, cx, fill) => `<svg x="${cx - d[0] * k / 2}" y="${base - d[1] * k}" width="${d[0] * k}" height="${d[1] * k}" viewBox="${o.viewBox}" preserveAspectRatio="none" overflow="visible"><path d="${o.svgPath}" fill="${fill}" fill-rule="evenodd"/></svg>`;
    const frame = (v, color, label, i, cls = '') => { const d = size(tar, v), x = tx - d[0] * k / 2, y = base - d[1] * k; return `<g class="${cls}"><rect x="${x}" y="${y}" width="${d[0] * k}" height="${d[1] * k}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="6 4"/><text x="${x + 2}" y="${Math.max(12, y - 3) + i * 11}" fill="${color}" font-size="10">${label}</text></g>`; };
    return shape(ref, R, rx, '#93c5fd') + shape(tar, T, tx, '#fbbf24')
      + rows.filter(r => r.pid !== me.id && !r.missed).map((r, i) => frame(r.v, '#a7f3d0', esc(r.n), i)).join('')
      + (rev ? frame(S.rev.v, '#ff2fd0', 'Gerçek: ' + fmt(S.rev.v), 0, 'gk-true') : '')
      + `<line x1="0" x2="360" y1="${base}" y2="${base}" stroke="#64748b"/>`;
  }

  function paint() {
    const el = $('gkScene'); if (!el) return;
    el.innerHTML = scene();
    const x = Math.log10(G.v / S.q.ref.valueInMeters);
    if ($('gkSlider') && document.activeElement !== $('gkSlider')) $('gkSlider').value = Math.round(x * 1000);
  }
  function set(v) {
    if (locked()) return;
    const r = S.q.ref.valueInMeters;
    G.v = Math.min(r * 10, Math.max(r / 10, v));
    paint();
    if (!sent) sent = setTimeout(() => { sent = 0; sock.emit('gk:draft', G.v); }, 150);
  }
  window.gkSlide = x => set(S.q.ref.valueInMeters * 10 ** (x / 1000));
  window.gkLock = () => { if (!locked()) sock.emit('answer', G.v); };

  window.gkPlay = s => {
    const q = s.q, rev = s.phase === 'reveal', key = s.code + s.round + q.tar.id;
    if (G.key !== key) G = { key, v: q.ref.valueInMeters };
    setTimeout(paint, 0);
    const top = [...s.players].sort((a, b) => b.score - a.score).map(p => `<span class="chip">${p.av} ${esc(p.name)} <b>${p.score}</b></span>`).join('');
    let h = `<style>#gkStage{touch-action:none;width:100%;cursor:grab}.gk-true{animation:gkIn .9s ease-out;transform-origin:50% 90%}@keyframes gkIn{from{opacity:0;transform:scale(1.35)}}@media(prefers-reduced-motion:reduce){.gk-true{animation:none}}</style>
    <div class="card"><b>Tur ${s.round}/${s.cfg.rounds}${q.final ? ' · Final: 2x puan' : ''}</b><div class="chips">${top}</div>${rev ? '' : '<div class="bar" id="bar"></div><p class="mu" id="t"></p>'}</div>
    <div class="card"><h2>${esc(q.tar.name)}: ${q.tar.metricType} tahmini</h2><svg id="gkStage" viewBox="0 0 360 285"><g id="gkScene"></g></svg>
    <p class="mu">🔵 ${esc(q.ref.name)}: ${q.ref.metricType} ${fmt(q.ref.valueInMeters)}<br>🟡 ${esc(q.tar.name)}: ${rev ? fmt(s.rev.v) : '?'}</p>`;
    if (!rev) h += `<input type="range" id="gkSlider" min="-1000" max="1000" aria-label="Boyut" ${s.mine ? 'disabled' : ''} oninput="gkSlide(+this.value)">
      <button class="o" ${s.mine ? 'disabled' : ''} onclick="gkLock()">${s.mine ? 'Kilitlendi' : 'Tahmini Kilitle'}</button>
      <p class="mu">Sürükle, iki parmakla aç kapat veya kaydırıcıyı kullan.</p></div>`;
    else h += `<p>💡 ${esc(s.rev.x)}</p></div><div class="card">${s.rev.rows.map(r => `<div class="pl"><span class="av">${r.av}</span><b>${esc(r.n)}${r.best ? ' 🎯 En yakın' : ''}</b><span class="mu">${r.missed ? 'Tahmin yok' : `${fmt(r.v)} (${r.ratio.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} kat sapma)`}</span><b style="flex:none">+${r.pts}</b></div>`).join('')}</div>`;
    return h + (s.host === s.me ? `<button class="x" onclick="sock.emit('stop')">Oyunu bitir</button>` : '');
  };

  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest || !e.target.closest('#gkStage') || locked()) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    start = { v: G.v, x: e.clientX, y: e.clientY, d: pts.size === 2 ? dist() : 0 };
  });
  document.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId) || !S || S.game !== 'bigger') return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) set(start.v * dist() / start.d);
    else if (!start.d) set(start.v * 2 ** ((e.clientX - start.x + start.y - e.clientY) / 120));
  });
  const up = e => pts.delete(e.pointerId);
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', up);
  document.addEventListener('wheel', e => {
    if (!e.target.closest || !e.target.closest('#gkStage') || locked()) return;
    e.preventDefault();
    set(G.v * Math.exp(-e.deltaY * 0.0015));
  }, { passive: false });
})();
