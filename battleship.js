'use strict';
// Amiral Battı: 10×10 tahta, 5 gemilik filo, elle yerleştirme, isabet edene ikinci atış.
// Bu dosya yalnızca saf oyun mantığını içerir; oda, zamanlayıcı ve soket işleri server.js içindedir.
const crypto = require('crypto');

const SIZE = 10;
const FLEET = [
  { id: 'carrier', n: 'Uçak Gemisi', len: 5 },
  { id: 'cruiser', n: 'Kruvazör', len: 4 },
  { id: 'destroyer', n: 'Muhrip', len: 3 },
  { id: 'sub', n: 'Denizaltı', len: 3 },
  { id: 'patrol', n: 'Karakol Botu', len: 2 }
];
const TOTAL_CELLS = FLEET.reduce((a, s) => a + s.len, 0);
const rnd = n => crypto.randomInt(n);

const cellsOf = (len, r, c, h) => Array.from({ length: len }, (_, i) => (h ? r : r + i) * SIZE + (h ? c + i : c));

// İstemciden gelen yerleşimi doğrular: her gemi tahta içinde, üst üste binmeden. Geçersizse null.
function validate(raw) {
  if (!Array.isArray(raw) || raw.length !== FLEET.length) return null;
  const used = new Set(), out = [];
  for (const spec of FLEET) {
    const it = raw.find(x => x && x.id === spec.id);
    if (!it) return null;
    const r = Number(it.r), c = Number(it.c), h = Boolean(it.h);
    if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || c < 0 || r >= SIZE || c >= SIZE) return null;
    if (h ? c + spec.len > SIZE : r + spec.len > SIZE) return null;
    const cells = cellsOf(spec.len, r, c, h);
    if (cells.some(i => used.has(i))) return null;
    cells.forEach(i => used.add(i));
    out.push({ id: spec.id, n: spec.n, len: spec.len, r, c, h, cells });
  }
  return out;
}

function randomFleet() {
  for (let attempt = 0; attempt < 200; attempt++) {
    const used = new Set(), out = [];
    let ok = true;
    for (const spec of FLEET) {
      let placed = false;
      for (let t = 0; t < 300 && !placed; t++) {
        const h = rnd(2) === 0, r = rnd(h ? SIZE : SIZE - spec.len + 1), c = rnd(h ? SIZE - spec.len + 1 : SIZE);
        const cells = cellsOf(spec.len, r, c, h);
        if (cells.some(i => used.has(i))) continue;
        cells.forEach(i => used.add(i));
        out.push({ id: spec.id, n: spec.n, len: spec.len, r, c, h, cells });
        placed = true;
      }
      if (!placed) { ok = false; break; }
    }
    if (ok) return out;
  }
  throw new Error('filo yerleştirilemedi');
}

function create(playerIds) {
  const [a, b] = playerIds;
  return {
    playerIds: [a, b], phase: 'place',
    fleets: {}, occ: {}, ready: {},
    shots: { [a]: Array(SIZE * SIZE).fill(''), [b]: Array(SIZE * SIZE).fill('') },
    sunk: { [a]: [], [b]: [] },
    stats: { [a]: { shots: 0, hits: 0, sunk: 0 }, [b]: { shots: 0, hits: 0, sunk: 0 } },
    turn: null, history: [], last: null, seq: 0, finished: false, winner: null, result: ''
  };
}

function setFleet(b, pid, fleet) {
  b.fleets[pid] = fleet;
  b.occ[pid] = new Map(fleet.flatMap(s => s.cells.map(i => [i, s.id])));
}

// Elle yerleştirme: filoyu doğrulayıp kaydeder. Başarısızsa false.
function place(b, pid, raw) {
  if (b.phase !== 'place' || b.ready[pid]) return false;
  const fleet = validate(raw);
  if (!fleet) return false;
  setFleet(b, pid, fleet);
  b.ready[pid] = true;
  return true;
}

// Süre dolunca hazır olmayanlara rastgele filo verir.
function fillMissing(b) {
  for (const pid of b.playerIds) if (!b.fleets[pid]) setFleet(b, pid, randomFleet());
  for (const pid of b.playerIds) b.ready[pid] = true;
}

const other = (b, pid) => b.playerIds.find(x => x !== pid);

// Atış. Geçersizse null; aksi halde { hit, sunk(gemi|null), won }.
function fire(b, pid, idx) {
  if (b.phase !== 'battle' || b.finished || b.turn !== pid) return null;
  if (!Number.isInteger(idx) || idx < 0 || idx >= SIZE * SIZE || b.shots[pid][idx]) return null;
  const enemy = other(b, pid);
  const shipId = b.occ[enemy].get(idx);
  const hit = Boolean(shipId);
  b.shots[pid][idx] = hit ? 'hit' : 'miss';
  const st = b.stats[pid];
  st.shots++;
  let sunk = null;
  if (hit) {
    st.hits++;
    const ship = b.fleets[enemy].find(s => s.id === shipId);
    if (ship.cells.every(i => b.shots[pid][i] === 'hit')) { sunk = ship; b.sunk[enemy].push(ship.id); st.sunk++; }
  }
  const won = hit && b.fleets[enemy].every(s => b.sunk[enemy].includes(s.id));
  b.seq++;
  b.last = { by: pid, idx, hit, sunk: sunk ? sunk.n : null, seq: b.seq };
  b.history.push({ by: pid, idx, hit, sunk: sunk ? sunk.n : null });
  if (b.history.length > 40) b.history.shift();
  if (!hit) b.turn = enemy; // isabet eden tekrar atar
  return { hit, sunk, won };
}

// Süresi dolan oyuncu için rastgele, daha önce atılmamış bir kare.
function autoShot(b, pid) {
  const free = [];
  b.shots[pid].forEach((v, i) => { if (!v) free.push(i); });
  return free.length ? free[rnd(free.length)] : -1;
}

function cellsLeft(b, pid) {
  const enemy = other(b, pid), shots = b.shots[enemy] || [];
  return (b.fleets[pid] || []).reduce((a, s) => a + s.cells.filter(i => shots[i] !== 'hit').length, 0);
}
// Süre dolarsa daha çok gemi hücresi kalan kazanır; eşitse null.
function leader(b) {
  const [a, c] = b.playerIds, la = cellsLeft(b, a), lc = cellsLeft(b, c);
  return la === lc ? null : (la > lc ? a : c);
}

const shipView = (s, shots) => ({ id: s.id, n: s.n, len: s.len, r: s.r, c: s.c, h: s.h, cells: s.cells, sunk: s.cells.every(i => shots[i] === 'hit') });

// Oyuncuya özel görünüm. ctx: { names: {id: ad}, now }
function view(b, me, ctx) {
  const opp = other(b, me), now = ctx.now || Date.now();
  const own = b.fleets[me] || [], enemyShots = b.shots[opp] || [];
  const clockLeft = b.phase === 'place' ? Math.max(0, (b.placeDeadline || 0) - now) : Math.max(0, (b.shotDeadline || 0) - now);
  const sunkEnemy = (b.sunk[opp] || []).map(id => b.fleets[opp].find(s => s.id === id)).filter(Boolean).map(s => ({ id: s.id, n: s.n, len: s.len, cells: s.cells }));
  const last = b.last ? { mine: b.last.by === me, idx: b.last.idx, hit: b.last.hit, sunk: b.last.sunk, seq: b.last.seq } : null;
  return {
    phase: b.phase, size: SIZE,
    fleet: FLEET.map(({ id, n, len }) => ({ id, n, len })),
    ready: { me: Boolean(b.ready[me]), opp: Boolean(b.ready[opp]) },
    oppName: ctx.names[opp] || 'Rakip', meName: ctx.names[me] || 'Sen',
    turnMe: b.phase === 'battle' && !b.finished && b.turn === me,
    ownShips: own.map(s => shipView(s, enemyShots)),
    ownShots: enemyShots,
    enemyGrid: b.shots[me] || [],
    sunkEnemy,
    ownLeft: own.length ? cellsLeft(b, me) : TOTAL_CELLS,
    enemyLeft: b.fleets[opp] ? cellsLeft(b, opp) : TOTAL_CELLS,
    totalCells: TOTAL_CELLS,
    history: b.history.slice(-6).reverse().map(h => ({ mine: h.by === me, idx: h.idx, hit: h.hit, sunk: h.sunk })),
    last,
    stats: { me: b.stats[me], opp: b.stats[opp] },
    clock: { left: clockLeft, total: b.phase === 'place' ? (b.placeMs || 0) : (b.shotMs || 0) },
    finished: b.finished, winnerMe: b.winner ? b.winner === me : null, result: b.result,
    enemyShips: b.finished && b.fleets[opp] ? b.fleets[opp].map(s => ({ id: s.id, n: s.n, len: s.len, cells: s.cells })) : null
  };
}

module.exports = { SIZE, FLEET, TOTAL_CELLS, validate, randomFleet, create, place, fillMissing, fire, autoShot, leader, cellsLeft, view, other };
