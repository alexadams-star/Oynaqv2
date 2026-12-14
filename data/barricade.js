'use strict';
// Klasik Barricade (Malefiz): 17 sütunlu tahta, 11 engel, kişi başı 5 taş.
const crypto = require('crypto');
const ROWS = ['8', '0-16', '0,16', '0-16', '8', '6-10', '6,10', '4-12', '4,12', '2-14', '2,6,10,14', '0-16', '0,4,8,12,16', '0-16'];
const CELLS = new Set(ROWS.flatMap((s, r) => s.split(',').flatMap(x => {
  const [a, b = a] = x.split('-').map(Number);
  return Array.from({ length: b - a + 1 }, (_, i) => `${r},${a + i}`);
})));
const GOAL = '0,8', HOUSE = [2, 6, 10, 14], BOTTOM = 13;
const WALLS = ['1,8', '3,8', '4,8', '5,8', '7,6', '7,10', '11,0', '11,4', '11,8', '11,12', '11,16'];

function neighbors(node, color) {
  if (node === 'H') return [[`${BOTTOM},${HOUSE[color]}`, -1]];
  const [r, c] = node.split(',').map(Number);
  return [[r - 1, c, -1], [r + 1, c, 1], [r, c - 1, 0], [r, c + 1, 0]]
    .filter(([y, x]) => CELLS.has(`${y},${x}`)).map(([y, x, v]) => [`${y},${x}`, v]);
}
const colorOf = (b, pid) => b.seats.find(s => s.pid === pid);
// Tam zar kadar adım; aynı kare tekrar yok, aynı hamlede ileri+geri yok, engelin üstünden geçilmez.
function movesFor(b, seat) {
  const own = new Set(b.pieces[seat.pid].filter(Boolean)), out = {};
  b.pieces[seat.pid].forEach((pos, i) => {
    const found = {}, seen = new Set([pos || 'H']);
    (function walk(node, path, dir) {
      for (const [next, v] of neighbors(node, seat.c)) {
        if (seen.has(next) || (v && dir && v !== dir)) continue;
        const p = [...path, next];
        if (p.length === b.die) { if (!own.has(next)) found[next] = p; continue; }
        if (b.walls.includes(next) || next === GOAL) continue;
        seen.add(next); walk(next, p, v || dir); seen.delete(next);
      }
    })(pos || 'H', [], 0);
    if (Object.keys(found).length) out[i] = found;
  });
  return out;
}
const current = b => b.seats[b.turn];
function nextTurn(b) { b.turn = (b.turn + 1) % b.seats.length; b.stage = 'roll'; }
function freeForWall(b, id) {
  return CELLS.has(id) && id !== GOAL && !id.startsWith(BOTTOM + ',') && !b.walls.includes(id)
    && !Object.values(b.pieces).some(list => list.includes(id));
}
function init(players) {
  const colors = { 2: [0, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3] }[players.length];
  return { seats: players.map((p, i) => ({ pid: p.id, c: colors[i] })), turn: 0, stage: 'roll', die: 0, rollNo: 0, moveNo: 0,
    walls: [...WALLS], pieces: Object.fromEntries(players.map(p => [p.id, Array(5).fill(null)])), last: null, winner: null };
}
// Dönüş: true ise durum değişti. 'pass' ise oynanabilir hamle yok.
function roll(b, pid) {
  if (b.stage !== 'roll' || current(b).pid !== pid) return false;
  b.die = crypto.randomInt(1, 7); b.rollNo++;
  b.stage = 'move';
  if (!Object.keys(movesFor(b, current(b))).length) { b.stage = 'pass'; return 'pass'; }
  return true;
}
function move(b, pid, piece, to) {
  if (b.stage !== 'move' || current(b).pid !== pid) return false;
  const all = movesFor(b, current(b));
  const path = Object.hasOwn(all, piece) && Object.hasOwn(all[piece], to) ? all[piece][to] : null;
  if (!path) return false;
  const from = b.pieces[pid][piece];
  for (const [other, list] of Object.entries(b.pieces)) if (other !== pid) list.forEach((x, i) => { if (x === to) list[i] = null; });
  b.pieces[pid][piece] = to;
  b.last = { no: ++b.moveNo, pid, piece: Number(piece), path: [from || 'H', ...path] };
  if (to === GOAL) { b.stage = 'over'; b.winner = pid; }
  else if (b.walls.includes(to)) { b.walls.splice(b.walls.indexOf(to), 1); b.stage = 'place'; }
  else nextTurn(b);
  return true;
}
function place(b, pid, to) {
  if (b.stage !== 'place' || current(b).pid !== pid || !freeForWall(b, to)) return false;
  b.walls.push(to); nextTurn(b);
  return true;
}
function leave(b, pid) {
  const i = b.seats.findIndex(s => s.pid === pid);
  if (i < 0 || b.stage === 'over') return;
  const wasTurn = i === b.turn, held = wasTurn && b.stage === 'place';
  b.seats.splice(i, 1); delete b.pieces[pid];
  if (held) b.walls.push([...CELLS].find(id => freeForWall(b, id)));
  if (i < b.turn) b.turn--;
  if (wasTurn) { b.turn %= b.seats.length || 1; b.stage = 'roll'; }
  if (b.seats.length === 1) { b.stage = 'over'; b.winner = b.seats[0].pid; }
}
const view = (b, pid) => ({ ...b, cells: [...CELLS], moves: b.stage === 'move' && current(b).pid === pid ? movesFor(b, colorOf(b, pid)) : null });
module.exports = { init, roll, move, place, leave, view, nextTurn, current };
