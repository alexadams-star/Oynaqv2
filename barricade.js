// Barricade istemcisi.
(() => {
  const COL = ['#ef4444', '#22c55e', '#facc15', '#3b82f6'], HOUSE = [2, 6, 10, 14];
  const NAME = ['Kırmızı', 'Yeşil', 'Sarı', 'Mavi'];
  let sel = null, zoom = false, seenRoll = 0, seenMove = 0, targets = [];
  const xy = id => { const [r, c] = id.split(',').map(Number); return [c * 20 + 10, r * 20 + 14]; };
  const homeXY = (c, i) => [HOUSE[c] * 20 + 10 + [-13, 13, 0, -13, 13][i], 306 + [-13, -13, 0, 13, 13][i]];

  window.barZoom = () => { zoom = !zoom; draw(); };
  window.barPlay = s => {
    const b = s.bar; if (!b) return '';
    const turn = b.seats[b.turn] || b.seats[0], mine = turn.pid === s.me && b.stage !== 'over';
    const P = id => s.players.find(p => p.id === id) || { name: 'Oyuncu', av: '' };
    if (b.stage !== 'move' || !mine) sel = null;
    else if (!b.moves[sel]) sel = Object.keys(b.moves).length === 1 ? Object.keys(b.moves)[0] : null;
    targets = [];
    const dot = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
    let svg = b.cells.map(id => { const [r, c] = id.split(',').map(Number), [x, y] = xy(id);
      return (b.cells.includes(`${r},${c + 1}`) ? `<path d="M${x} ${y}h20" stroke="#475569" stroke-width="4"/>` : '') + (b.cells.includes(`${r + 1},${c}`) ? `<path d="M${x} ${y}v20" stroke="#475569" stroke-width="4"/>` : ''); }).join('');
    svg += b.cells.map(id => dot(...xy(id), 8, id === '0,8' ? '#a855f7' : '#1e293b', 'stroke="#94a3b8"')).join('') + '<text x="170" y="18" text-anchor="middle" font-size="11">🏁</text>';
    svg += b.seats.map(t => { const x = HOUSE[t.c] * 20 + 10; return `<path d="M${x} 274v10" stroke="${COL[t.c]}" stroke-width="4"/>` + dot(x, 306, 24, COL[t.c], `fill-opacity=".18" stroke="${COL[t.c]}" stroke-width="${t === turn ? 4 : 1}"`); }).join('');
    svg += b.walls.map(id => { const [x, y] = xy(id); return `<rect id="w${id.replace(',', '_')}" x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="#fff" stroke="#64748b" stroke-width="2" style="transform-box:fill-box;transform-origin:center"/>`; }).join('');
    b.seats.forEach(t => b.pieces[t.pid].forEach((pos, i) => {
      const [x, y] = pos ? xy(pos) : homeXY(t.c, i), can = mine && b.moves && b.moves[i];
      if (can) targets.push({ x, y, piece: String(i) });
      svg += `<g id="pc${t.c}_${i}">${dot(x, y, 6.5, COL[t.c], `stroke="${String(i) === sel && mine ? '#fff' : '#020617'}" stroke-width="2.5"`)}${can ? dot(x, y, 9.5, 'none', 'stroke="#fff" stroke-dasharray="3 3"') : ''}</g>`;
    }));
    let goals = [];
    if (mine && b.stage === 'move' && sel != null) goals = Object.keys(b.moves[sel]);
    if (mine && b.stage === 'place') goals = b.cells.filter(id => id !== '0,8' && !id.startsWith('13,') && !b.walls.includes(id) && !Object.values(b.pieces).some(l => l.includes(id)));
    goals.forEach(id => { const [x, y] = xy(id); targets.push({ x, y, node: id }); svg += dot(x, y, 9, '#22d3ee', `fill-opacity="${b.stage === 'place' ? .25 : .65}" stroke="#22d3ee"`); });
    setTimeout(() => animate(b), 0);
    const status = b.stage === 'over' ? `🏆 ${esc(P(b.winner).name)} kazandı!` : b.stage === 'pass' ? 'Oynanabilir hamle yok, sıra geçiyor.' : !mine ? `Sıra: ${esc(P(turn.pid).name)}` : b.stage === 'roll' ? 'Sıra sende, zarı at.' : b.stage === 'place' ? 'Engelin yeni yerini seç.' : sel == null ? 'Bir taş seç.' : 'Parlayan karelerden birine dokun.';
    const host = s.host === s.me, btn = (cls, ev, text) => `<button class="${cls}" onclick="sock.emit('${ev}')">${text}</button>`;
    let h = `<div class="card"><div class="chips">${b.seats.map(t => `<span class="chip ${t === turn ? 'on' : ''}" style="border:2px solid ${COL[t.c]}">${P(t.pid).av} ${esc(P(t.pid).name)} · ${NAME[t.c]}</span>`).join('')}</div>
      <h2 style="color:${COL[(b.seats.find(t => t.pid === b.winner) || turn).c]}">${status}</h2><div id="barDie" style="font-size:56px;line-height:1;text-align:center">${b.die ? '⚀⚁⚂⚃⚄⚅'[b.die - 1] : '🎲'}</div>
      ${mine && b.stage === 'roll' ? btn('o', 'bar:roll', '🎲 ZAR AT') : ''}</div>
      <div class="card" style="overflow-x:auto;padding:6px"><svg id="barBoard" viewBox="0 0 340 334" style="display:block;width:${zoom ? 180 : 100}%;touch-action:manipulation">${svg}</svg></div>
      <button class="sm x" onclick="barZoom()">${zoom ? 'Tahtayı sığdır' : '🔍 Tahtayı büyüt'}</button>`;
    if (b.stage === 'over') h += host ? btn('o', 'bar:again', 'Yeniden oyna') + btn('x', 'bar:lobby', 'Odaya dön') : '<p class="mu">Oda sahibinin seçimi bekleniyor.</p>';
    else if (host) h += (s.players.some(p => p.id === turn.pid && !p.on) ? btn('x', 'bar:skip', 'Bağlantısı kopan oyuncunun sırasını geç') : '') + btn('x', 'bar:lobby', 'Oyunu bitir, odaya dön');
    return h;
  };
  function animate(b) {
    if (b.rollNo !== seenRoll) {
      seenRoll = b.rollNo;
      let n = 0;
      const t = setInterval(() => { const d = $('barDie'); if (!d || ++n > 8) { clearInterval(t); if (d && b.die) d.textContent = '⚀⚁⚂⚃⚄⚅'[b.die - 1]; return; } d.textContent = '⚀⚁⚂⚃⚄⚅'[Math.floor(Math.random() * 6)]; }, 70);
    }
    if (b.last && b.last.no !== seenMove) {
      seenMove = b.last.no;
      const seat = b.seats.find(t => t.pid === b.last.pid), el = seat && $(`pc${seat.c}_${b.last.piece}`);
      if (!el || !el.animate) return;
      const pts = b.last.path.map(id => id === 'H' ? homeXY(seat.c, b.last.piece) : xy(id)), end = pts[pts.length - 1];
      el.animate(pts.map(p => ({ transform: `translate(${p[0] - end[0]}px,${p[1] - end[1]}px)` })), { duration: 180 * pts.length });
    } else if (b.stage === 'roll' && b.walls.length) {
      const w = $('w' + b.walls[b.walls.length - 1].replace(',', '_'));
      if (w && w.animate && b.walls.length === 11) w.animate([{ transform: 'scale(2)' }, { transform: 'scale(1)' }], 300);
    }
  }
  // Parmağa en yakın geçerli hedefi seç: küçük ekranda da rahat dokunulur.
  document.addEventListener('click', e => {
    const svg = e.target.closest && e.target.closest('#barBoard');
    if (!svg || !S || !S.bar) return;
    const m = svg.getScreenCTM(), x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d;
    const hit = targets.map(t => [Math.hypot(t.x - x, t.y - y), t]).filter(a => a[0] < 17).sort((a, b) => a[0] - b[0])[0];
    if (!hit) return;
    const t = hit[1];
    if (t.piece != null) { sel = t.piece; draw(); }
    else sock.emit(S.bar.stage === 'place' ? 'bar:place' : 'bar:move', sel, t.node);
  });
})();
