'use strict';
// Quoridor kural motoru ve botu: tarayıcı (yerel oyun) ve sunucu (online oda) aynı dosyayı kullanır.
const Q = (() => {
  const N = 9, DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]], GOAL = [0, 8], WALLS = 10;
  const inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
  const create = () => ({ pawns: [[8, 4], [0, 4]], walls: {}, left: [WALLS, WALLS], turn: 0, winner: null, last: null });
  const clone = s => ({ pawns: s.pawns.map(p => [...p]), walls: { ...s.walls }, left: [...s.left], turn: s.turn, winner: s.winner, last: s.last });
  // Duvar anahtarı: "h:r:c" veya "v:r:c" (r,c = 0..7, duvarın orta kesişimi). Değer: koyan oyuncu.
  const has = (w, o, r, c) => w[o + ':' + r + ':' + c] !== undefined;
  function blocked(w, r, c, dr, dc) {
    if (dr) { const top = dr > 0 ? r : r - 1; return has(w, 'h', top, c) || has(w, 'h', top, c - 1); }
    const left = dc > 0 ? c : c - 1; return has(w, 'v', r, left) || has(w, 'v', r - 1, left);
  }
  const open = (w, r, c, dr, dc) => inside(r + dr, c + dc) && !blocked(w, r, c, dr, dc);

  function pawnMoves(s, p = s.turn) {
    const [r, c] = s.pawns[p], [or, oc] = s.pawns[1 - p], out = [];
    for (const [dr, dc] of DIRS) {
      if (!open(s.walls, r, c, dr, dc)) continue;
      const nr = r + dr, nc = c + dc;
      if (nr !== or || nc !== oc) { out.push([nr, nc]); continue; }
      if (open(s.walls, nr, nc, dr, dc)) { out.push([nr + dr, nc + dc]); continue; }
      // Arkası kapalı: rakibin sağı veya solu.
      for (const [sr, sc] of dr ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]])
        if (open(s.walls, nr, nc, sr, sc)) out.push([nr + sr, nc + sc]);
    }
    return out;
  }

  // BFS: hedef satıra en kısa yol uzunluğu; yol yoksa -1. (Piyonlar yolu kalıcı kapatmadığı için yok sayılır.)
  function distance(walls, start, goalRow) {
    const seen = new Uint8Array(N * N), queue = [[start[0], start[1], 0]];
    seen[start[0] * N + start[1]] = 1;
    for (let i = 0; i < queue.length; i++) {
      const [r, c, d] = queue[i];
      if (r === goalRow) return d;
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
    return [0, 1].some(p => distance(next, s.pawns[p], GOAL[p]) < 0) ? 'path' : null;
  }

  // Hamle: {m:[r,c]} veya {w:['h',r,c]}. Geçersizse false.
  function apply(s, a) {
    if (s.winner !== null) return false;
    const p = s.turn;
    if (a.m) {
      const [r, c] = a.m;
      if (!pawnMoves(s).some(([y, x]) => y === r && x === c)) return false;
      s.last = { from: s.pawns[p] };
      s.pawns[p] = [r, c];
      if (r === GOAL[p]) { s.winner = p; return true; }
    } else {
      const [o, r, c] = a.w;
      if (wallError(s, o, r, c)) return false;
      s.walls[o + ':' + r + ':' + c] = p; s.left[p]--; s.last = { wall: o + ':' + r + ':' + c };
    }
    s.turn = 1 - p;
    // Çok nadir: sıradaki oyuncunun ne piyon hamlesi ne duvarı varsa sıra geri döner.
    if (!pawnMoves(s).length && s.left[s.turn] <= 0) s.turn = p;
    return true;
  }

  // ---- Bot ----
  function allWalls(s) {
    const out = [];
    for (const o of ['h', 'v']) for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++)
      if (!wallError(s, o, r, c)) out.push({ w: [o, r, c] });
    return out;
  }
  // me açısından konum puanı: rakibin yolu uzun, benimki kısa olsun.
  function score(s, me) {
    if (s.winner !== null) return s.winner === me ? 1e6 : -1e6;
    const mine = distance(s.walls, s.pawns[me], GOAL[me]), foe = distance(s.walls, s.pawns[1 - me], GOAL[1 - me]);
    const tempo = s.turn === me ? 0.6 : -0.6;
    return (foe - mine) * 10 + tempo * 5 + (s.left[me] - s.left[1 - me]) * 3 - mine;
  }
  function candidates(s, history) {
    const me = s.turn, foe = 1 - me, list = [];
    const foeBase = distance(s.walls, s.pawns[foe], GOAL[foe]);
    for (const m of pawnMoves(s)) {
      const t = clone(s); apply(t, { m });
      const repeat = history.filter(k => k === m.join()).length;
      list.push({ a: { m }, t, v: score(t, me) - repeat * 6 });
    }
    if (s.left[me] > 0) for (const a of allWalls(s)) {
      const t = clone(s); apply(t, a);
      // Yalnızca rakibin yolunu gerçekten uzatan duvarlar aday olur.
      if (distance(t.walls, t.pawns[foe], GOAL[foe]) > foeBase) list.push({ a, t, v: score(t, me) });
    }
    return list;
  }
  function botAction(s, level, history = [], rnd = Math.random) {
    const me = s.turn;
    const win = pawnMoves(s).find(([r]) => r === GOAL[me]);
    if (win) return { m: win };
    const list = candidates(s, history);
    if (!list.length) return allWalls(s)[0] || null;
    for (const x of list) x.v += rnd() * 2;
    list.sort((a, b) => b.v - a.v);
    if (level === 'easy') {
      const walls = list.filter(x => x.a.w), moves = list.filter(x => x.a.m);
      if (walls.length && (rnd() < 0.2 || !moves.length)) return walls[Math.floor(rnd() * Math.min(6, walls.length))].a;
      return moves[rnd() < 0.15 && moves.length > 1 ? 1 : 0].a;
    }
    // Orta: en iyi adaylar için rakibin en iyi cevabını da hesapla.
    let best = null;
    for (const x of list.slice(0, 14)) {
      let v = x.v;
      if (x.t.winner === null) {
        const replies = candidates(x.t, []);
        if (replies.length) {
          const foeBest = replies.reduce((a, b) => (b.v > a.v ? b : a));
          v = score(foeBest.t, me) * 0.7 + x.v * 0.3;
        }
      }
      if (!best || v > best.v) best = { a: x.a, v };
    }
    return best.a;
  }
  return { N, GOAL, WALLS, create, clone, pawnMoves, distance, wallError, apply, botAction };
})();
if (typeof module !== 'undefined') module.exports = Q;
