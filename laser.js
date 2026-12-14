'use strict';
// 9×9 lazer bulmacası. Koordinatlar 0..10; dış halka portlardır.
const SIDES = ['Üst', 'Alt', 'Sol', 'Sağ'];
const port = (side, i) => side === 'Üst' ? [0, i] : side === 'Alt' ? [10, i] : side === 'Sol' ? [i, 0] : [i, 10];
function trace(board, side, i) {
  let [r, c] = port(side, i);
  let [dr, dc] = { 'Üst': [1, 0], 'Alt': [-1, 0], 'Sol': [0, 1], 'Sağ': [0, -1] }[side];
  const path = [[r, c]]; let bounces = 0;
  for (;;) {
    r += dr; c += dc; path.push([r, c]);
    if (r < 1 || r > 9 || c < 1 || c > 9) break;
    const m = board[r - 1][c - 1];
    if (m) { bounces++; [dr, dc] = m === '/' ? [-dc, -dr] : [dc, dr]; }
  }
  const out = r === 0 ? ['Üst', c] : r === 10 ? ['Alt', c] : c === 0 ? ['Sol', r] : ['Sağ', r];
  return { path, bounces, out };
}
function make(difficulty, rnd) {
  const [mirrors, need] = { easy: [16, 2], medium: [22, 3], hard: [30, 5] }[difficulty] || [22, 3];
  let board, side, i, t;
  for (let n = 0; n < 500; n++) {
    board = Array.from({ length: 9 }, () => Array(9).fill(''));
    for (let k = 0; k < mirrors;) { const r = rnd(9), c = rnd(9); if (!board[r][c]) { board[r][c] = rnd(2) ? '/' : '\\'; k++; } }
    side = SIDES[rnd(4)]; i = 1 + rnd(9); t = trace(board, side, i);
    if (t.bounces >= need) break;
  }
  const o = []; for (let k = 1; k <= 9; k++) for (const s of SIDES) o.push(`${s} · ${k}`);
  return { board, o, v: o.indexOf(`${t.out[0]} · ${t.out[1]}`), entrance: `${side} · ${i}`, path: t.path };
}
module.exports = { make, trace };
