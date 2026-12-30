'use strict';
// Tombala: bir okuyucu sayıları çeker ve yüksek sesle okur; oyuncular duyduklarını kendi kartında işaretler.
// Çekilen sayılar yalnızca okuyucuya gönderilir. Otomatik çekme ve otomatik işaretleme yoktur.
const crypto = require('crypto');
const PTS = { cinko: [20, 30], tombala: 100, falseCinko: -10 };
const DRAW_GAP = 1200;

let deps = { push: () => {}, finish: () => {} };
function init(d) { deps = { ...deps, ...d }; }

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 3 satır × 9 sütun, her satırda 5 sayı, her sütunda en az 1 sayı. Sütunlar: 1-9, 10-19 … 80-90.
function makeCard() {
  let grid;
  do {
    grid = [0, 1, 2].map(() => shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5));
  } while ([0, 1, 2, 3, 4, 5, 6, 7, 8].some(c => !grid.some(row => row.includes(c))));
  const card = [0, 1, 2].map(() => Array(9).fill(0));
  for (let c = 0; c < 9; c++) {
    const rows = [0, 1, 2].filter(i => grid[i].includes(c));
    const lo = c === 0 ? 1 : c * 10, hi = c === 8 ? 90 : c * 10 + 9;
    const nums = shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, rows.length).sort((a, b) => a - b);
    rows.forEach((i, k) => { card[i][c] = nums[k]; });
  }
  return card;
}

const readerOf = r => r.players.get(r.tombala ? r.tombala.readerId : r.tombalaReader);
const lobbyReader = r => (r.players.has(r.tombalaReader) ? r.tombalaReader : r.host);

function event(t, type, p) {
  t.events.push({ id: ++t.eventId, type, pid: p.id, name: p.name });
  if (t.events.length > 8) t.events.shift();
}

function deal(t, p) { t.cards.set(p.id, makeCard()); t.marks.set(p.id, new Set()); }

function start(r) {
  if (r.players.size < 2) return 'Tombala için en az 2 kişi gerekli: 1 okuyucu + oyuncular.';
  const readerId = lobbyReader(r);
  r.tombalaReader = readerId;
  const t = r.tombala = {
    readerId, sworn: false, bag: shuffle(Array.from({ length: 90 }, (_, i) => i + 1)), drawn: [],
    cards: new Map(), marks: new Map(), out: new Set(), cinko: [null, null], winner: null,
    events: [], eventId: 0, lastDraw: 0, cool: new Map()
  };
  for (const p of r.players.values()) { p.score = 0; p.team = null; if (p.id !== readerId) deal(t, p); }
  r.game = 'tombala'; r.mode = 'solo'; r.teams = []; r.round = 1; r.phase = 'question'; r.deadline = 0;
  r.q = { t: 'Tombala', o: [], c: '' };
  deps.push(r);
  return null;
}

const live = r => r.game === 'tombala' && r.tombala && r.phase === 'question';
const activeCards = r => [...r.tombala.cards.keys()].filter(id => r.players.has(id) && !r.tombala.out.has(id));

// Lobide yönetici okuyucuyu seçer; oyun sırasında okuyucu yoksa/koptuysa yönetici devralır.
function setReader(r, actor, id) {
  if (r.host !== actor.id) return false;
  if (r.phase === 'lobby') {
    if (!r.players.has(id)) return false;
    r.tombalaReader = id;
    return true;
  }
  if (!live(r)) return false;
  const current = readerOf(r);
  if (current && current.on) return false;
  const t = r.tombala;
  t.readerId = r.tombalaReader = actor.id; t.sworn = false;
  t.cards.delete(actor.id); t.marks.delete(actor.id); t.out.delete(actor.id); actor.score = 0;
  if (!activeCards(r).length) deps.finish(r);
  return true;
}

function promise(r, p) {
  if (!live(r) || p.id !== r.tombala.readerId || r.tombala.sworn) return false;
  r.tombala.sworn = true;
  event(r.tombala, 'sworn', p);
  return true;
}

// seq = istemcinin gördüğü çekiliş sayısı; çift dokunuş ikinci sayıyı çekmez.
function draw(r, p, seq) {
  if (!live(r)) return false;
  const t = r.tombala;
  if (p.id !== t.readerId || !t.sworn || seq !== t.drawn.length || !t.bag.length || Date.now() - t.lastDraw < DRAW_GAP) return false;
  t.lastDraw = Date.now();
  t.drawn.push(t.bag.pop());
  return true;
}

function mark(r, p, n) {
  if (!live(r)) return false;
  const t = r.tombala, card = t.cards.get(p.id);
  if (!card || t.out.has(p.id) || !Number.isInteger(n) || n < 1 || !card.some(row => row.includes(n))) return false;
  const m = t.marks.get(p.id);
  if (m.has(n)) m.delete(n); else m.add(n);
  return true;
}

/* İddialar işaretlere göre değil, gerçekten okunan sayılara göre denetlenir.
   Erken TOMBALA: elenir. Erken çinko: −10 puan ve 5 sn bekleme. */
function claim(r, p, kind, tier) {
  if (!live(r)) return false;
  const t = r.tombala, card = t.cards.get(p.id);
  if (!card || t.out.has(p.id) || !t.sworn) return false;
  const drawn = new Set(t.drawn);
  const full = card.filter(row => row.every(n => !n || drawn.has(n))).length;
  if (kind === 'tombala') {
    if (full === 3) {
      t.winner = p.id; p.score += PTS.tombala;
      event(t, 'tombala', p);
      deps.finish(r);
    } else {
      t.out.add(p.id); p.score = 0;
      event(t, 'out', p);
      if (!activeCards(r).length) deps.finish(r);
    }
    return true;
  }
  if (kind !== 'cinko') return false;
  const next = t.cinko[0] ? (t.cinko[1] ? -1 : 1) : 0;
  if (next < 0 || tier !== next || (t.cool.get(p.id) || 0) > Date.now()) return false;
  if (full >= next + 1) {
    t.cinko[next] = p.id; p.score += PTS.cinko[next];
    t.cool.set(p.id, Date.now() + 1500);
    event(t, 'cinko' + (next + 1), p);
  } else {
    p.score += PTS.falseCinko;
    t.cool.set(p.id, Date.now() + 5000);
    event(t, 'false', p);
  }
  return true;
}

function onLeave(r, p) {
  const t = r.tombala;
  t.cards.delete(p.id); t.marks.delete(p.id); t.out.delete(p.id);
  if (t.readerId === p.id) { t.readerId = null; t.sworn = false; r.tombalaReader = null; }
  if (!activeCards(r).filter(id => id !== t.readerId).length) deps.finish(r);
  else deps.push(r);
}

function view(r, p) {
  const t = r.tombala, ended = r.phase === 'end', isReader = p.id === t.readerId;
  const reader = readerOf(r);
  const name = id => (id && r.players.get(id) ? r.players.get(id).name : null);
  const v = {
    readerId: t.readerId, readerName: reader ? reader.name : null, readerOn: Boolean(reader && reader.on),
    isReader, sworn: t.sworn, events: t.events, points: PTS,
    cinko: t.cinko.map(name), winner: name(t.winner),
    card: t.cards.get(p.id) || null, marks: [...(t.marks.get(p.id) || [])], out: t.out.has(p.id),
    players: [...t.cards.keys()].filter(id => r.players.has(id)).map(id => ({ id, name: name(id), av: r.players.get(id).av, out: t.out.has(id), on: r.players.get(id).on }))
  };
  // Sayılar yalnızca okuyucuda; herkese ancak oyun bitince açılır.
  if (isReader || ended) v.drawn = t.drawn;
  if (ended && t.winner) v.winCard = t.cards.get(t.winner) || null;
  return v;
}

module.exports = { init, start, setReader, lobbyReader, promise, draw, mark, claim, onLeave, view, makeCard };
