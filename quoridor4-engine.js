'use strict';
// Quoridor Kupa (4 kişilik): dört köşeden başlayan oyuncular tahtanın ortasındaki kupaya ilk ulaşmaya çalışır.
// Duvar kuralları 2 kişilik Quoridor ile aynıdır; her oyuncunun 6 duvarı vardır ve duvarlar hiçbir oyuncunun kupaya giden yolunu tamamen kapatamaz.
// Tarayıcı (yerel oyun) ve sunucu (online oda) aynı dosyayı kullanır.
const Q4 = (() => {
  const N = 9, DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]], GOAL = [4, 4], WALLS = 6, PLAYERS = 4;
  const START = [[8, 0], [0, 0], [0, 8], [8, 8]]; // sol-alt, sol-üst, sağ-üst, sağ-alt köşe (saat yönünde sıra); hepsi kupaya 8 adım uzakta
  const inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
  const create = () => ({ pawns: START.map(p => [...p]), walls: {}, left: Array(PLAYERS).fill(WALLS), turn: 0, winner: null, last: null, out: Array(PLAYERS).fill(false) });
  const clone = s => ({ pawns: s.pawns.map(p => p && [...p]), walls: { ...s.walls }, left: [...s.left], turn: s.turn, winner: s.winner, last: s.last, out: [...s.out] });
  const has = (w, o, r, c) => w[o + ':' + r + ':' + c] !== undefined;
  function blocked(w, r, c, dr, dc) {
    if (dr) { const top = dr > 0 ? r : r - 1; return has(w, 'h', top, c) || has(w, 'h', top, c - 1); }
    const left = dc > 0 ? c : c - 1; return has(w, 'v', r, left) || has(w, 'v', r - 1, left);
  }
  const open = (w, r, c, dr, dc) => inside(r + dr, c + dc) && !blocked(w, r, c, dr, dc);
  const pawnAt = (s, r, c, except = -1) => s.pawns.some((p, i) => p && i !== except && p[0] === r && p[1] === c);

  function pawnMoves(s, p = s.turn) {
    if (!s.pawns[p]) return [];
    const [r, c] = s.pawns[p], out = [];
    for (const [dr, dc] of DIRS) {
      if (!open(s.walls, r, c, dr, dc)) continue;
      const nr = r + dr, nc = c + dc;
      if (!pawnAt(s, nr, nc, p)) { out.push([nr, nc]); continue; }
      // Önünde başka piyon var: düz atla; arkası kapalı ya da doluysa sağına/soluna geç.
      if (open(s.walls, nr, nc, dr, dc) && !pawnAt(s, nr + dr, nc + dc, p)) { out.push([nr + dr, nc + dc]); continue; }
      for (const [sr, sc] of dr ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]])
        if (open(s.walls, nr, nc, sr, sc) && !pawnAt(s, nr + sr, nc + sc, p)) out.push([nr + sr, nc + sc]);
    }
    return out;
  }

  // BFS: kupaya en kısa yol (piyonlar yok sayılır); yol yoksa -1.
  function distance(walls, start) {
    if (!start) return 0;
    const seen = new Uint8Array(N * N), queue = [[start[0], start[1], 0]];
    seen[start[0] * N + start[1]] = 1;
    for (let i = 0; i < queue.length; i++) {
      const [r, c, d] = queue[i];
      if (r === GOAL[0] && c === GOAL[1]) return d;
      for (const [dr, dc] of DIRS) {
        const k = (r + dr) * N + c + dc;
        if (open(walls, r, c, dr, dc) && !seen[k]) { seen[k] = 1; queue.push([r + dr, c + dc, d + 1]); }
      }
    }
    return -1;
  }

  // null → geçerli; aksi halde neden: 'none' | 'overlap' | 'path'
  function wallError(s, o, r, c) {
    if (s.left[s.turn] <= 0) return 'none';
    if (r < 0 || c < 0 || r > 7 || c > 7) return 'overlap';
    const w = s.walls;
    if (has(w, 'h', r, c) || has(w, 'v', r, c)) return 'overlap';
    if (o === 'h' ? has(w, 'h', r, c - 1) || has(w, 'h', r, c + 1) : has(w, 'v', r - 1, c) || has(w, 'v', r + 1, c)) return 'overlap';
    const next = { ...w, [o + ':' + r + ':' + c]: s.turn };
    return s.pawns.some((p, i) => p && !s.out[i] && distance(next, p) < 0) ? 'path' : null;
  }

  function allWalls(s) {
    const out = [];
    if (s.left[s.turn] <= 0) return out;
    for (const o of ['h', 'v']) for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++)
      if (!wallError(s, o, r, c)) out.push({ w: [o, r, c] });
    return out;
  }
  const canAct = s => {
    if (pawnMoves(s).length) return true;
    if (s.left[s.turn] <= 0) return false;
    for (const o of ['h', 'v']) for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (!wallError(s, o, r, c)) return true;
    return false;
  };
  const alive = s => s.out.map((o, i) => (o ? -1 : i)).filter(i => i >= 0);

  // Sırayı bir sonraki oynayabilen oyuncuya geçirir. Kimse oynayamıyorsa kupaya en yakın olan kazanır.
  function advance(s, from) {
    for (let i = 1; i <= PLAYERS; i++) {
      const q = (from + i) % PLAYERS;
      if (s.out[q]) continue;
      s.turn = q;
      if (canAct(s)) return;
    }
    const ids = alive(s).sort((a, b) => distance(s.walls, s.pawns[a]) - distance(s.walls, s.pawns[b]));
    s.winner = ids[0] ?? 0;
  }

  // Hamle: {m:[r,c]} veya {w:['h',r,c]}. Geçersizse false.
  function apply(s, a) {
    if (s.winner !== null || s.out[s.turn]) return false;
    const p = s.turn;
    if (a.m) {
      const [r, c] = a.m;
      if (!pawnMoves(s).some(([y, x]) => y === r && x === c)) return false;
      s.last = { from: s.pawns[p], p };
      s.pawns[p] = [r, c];
      if (r === GOAL[0] && c === GOAL[1]) { s.winner = p; return true; }
    } else {
      const [o, r, c] = a.w;
      if (wallError(s, o, r, c)) return false;
      s.walls[o + ':' + r + ':' + c] = p; s.left[p]--; s.last = { wall: o + ':' + r + ':' + c, p };
    }
    advance(s, p);
    return true;
  }

  // Oyuncu odadan ayrıldı: piyonu tahtadan kalkar, son kalan oyuncu kazanır.
  function forfeit(s, p) {
    if (s.winner !== null || s.out[p]) return;
    s.out[p] = true; s.pawns[p] = null;
    const left = alive(s);
    if (left.length === 1) { s.winner = left[0]; return; }
    if (!left.length) { s.winner = 0; return; }
    if (s.turn === p) advance(s, p);
  }

  // ---- Bot ----
  function evalFor(s, me) {
    if (s.winner !== null) return s.winner === me ? 1e6 : -1e6;
    const mine = distance(s.walls, s.pawns[me]);
    const foes = alive(s).filter(i => i !== me).map(i => distance(s.walls, s.pawns[i]));
    const minFoe = Math.min(...foes), avg = foes.reduce((a, b) => a + b, 0) / foes.length;
    return -mine * 10 + minFoe * 6 + avg * 3 + s.left[me] * 1.5;
  }
  function botAction(s, level, history = [], rnd = Math.random) {
    const me = s.turn;
    const moves = pawnMoves(s);
    const win = moves.find(([r, c]) => r === GOAL[0] && c === GOAL[1]);
    if (win) return { m: win };
    const list = [];
    for (const m of moves) {
      const t = clone(s); apply(t, { m });
      const repeat = history.filter(k => k === m.join()).length;
      list.push({ a: { m }, v: evalFor(t, me) - repeat * 6 });
    }
    // Duvar: yalnızca bir rakibin yolunu uzatanlar; en öndeki rakibe yönelen duvar daha değerli.
    const base = evalFor(s, me);
    for (const a of allWalls(s)) {
      const t = clone(s); t.turn = me; t.left[me]--; t.walls[a.w.join(':')] = me;
      const grew = alive(s).some(i => i !== me && distance(t.walls, t.pawns[i]) > distance(s.walls, s.pawns[i]));
      if (!grew) continue;
      const v = evalFor(t, me) - 2;
      if (v > base) list.push({ a, v });
    }
    if (!list.length) return allWalls(s)[0] || null;
    const noise = level === 'easy' ? 8 : 1.5;
    for (const x of list) x.v += rnd() * noise;
    list.sort((a, b) => b.v - a.v);
    if (level === 'easy' && list.length > 1 && rnd() < 0.2) return list[1].a;
    return list[0].a;
  }
  return { N, GOAL, WALLS, PLAYERS, START, create, clone, pawnMoves, distance, wallError, apply, forfeit, botAction, allWalls };
})();
if (typeof module !== 'undefined') module.exports = Q4;
