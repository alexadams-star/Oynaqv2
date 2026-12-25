'use strict';
// İsim Şehir · Haritada Bul · İki Doğru Bir Yalan
const crypto = require('crypto');
const zlib = require('zlib');
const { setTimeout, clearTimeout } = require('./room-clock');
const maps = require('./data/route-maps.json');
const extra = require('./data/map-extra.json');

const IDS = ['isimsehir', 'haritabul', 'ikidogru'];
const SEC = { isimsehir: 75, haritabul: 30, ikidogru: 90 };
const MAP_CATS = { 'Türkiye İlleri': 'tr', 'Dünya Ülkeleri': 'world' };
let ctx;
const init = c => { ctx = c; };
const has = id => IDS.includes(id);
const clean = (s, n) => String(typeof s === 'string' ? s : '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const shuffle = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const online = r => [...r.players.values()].filter(p => p.on !== false && !p.bot);

function timer(r, sec) {
  clearTimeout(r.timer);
  r.activeSec = sec; r.deadline = Date.now() + sec * 1000;
  r.timer = setTimeout(() => { if (r.phase === 'question' && !timeUp(r)) ctx.reveal(r); }, sec * 1000 + 300);
}

/* ---------------- İsim Şehir ---------------- */
const CATEGORIES = ['İsim', 'Şehir', 'Hayvan', 'Bitki', 'Eşya'];
const LETTERS = 'ABCÇDEFGHİKLMNOPRSŞTUYZ';
const REVIEW_SEC = 45;
const norm = s => String(s).toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü0-9]/g, '');
const startsOk = (word, letter) => norm(word).length >= 2 && norm(word)[0] === letter.toLocaleLowerCase('tr-TR');
const objectKey = (pid, i) => `${pid}:${i}`;
function rejected(r, pid, i) {
  const votes = r.party.objections.get(objectKey(pid, i));
  const others = online(r).filter(p => p.id !== pid).length;
  return Boolean(votes && votes.size > others / 2);
}
function startReview(r) {
  r.party.step = 'review'; r.party.ready.clear();
  timer(r, REVIEW_SEC); ctx.push(r);
}

/* ---------------- Haritada Bul ---------------- */
// Az bilinen iller ve ülkeler sorulmaz (haritada yine görünür).
const TR_SKIP = new Set(['Bayburt', 'Ardahan', 'Kilis', 'Osmaniye', 'Bilecik', 'Tunceli']);
const WORLD_ASK = ['TR', 'GR', 'BG', 'RO', 'HU', 'AT', 'DE', 'FR', 'ES', 'PT', 'IT', 'CH', 'BE', 'NL', 'PL', 'CZ', 'DK', 'SE', 'NO', 'FI', 'UA', 'RS', 'HR', 'GB', 'IE', 'IS', 'RU', 'GE', 'AZ', 'IR', 'IQ', 'SY', 'SA', 'JO', 'IL', 'EG', 'LY', 'DZ', 'MA', 'TN', 'NG', 'ZA', 'KE', 'ET', 'SO', 'MG', 'CN', 'IN', 'PK', 'AF', 'KZ', 'UZ', 'MN', 'JP', 'KR', 'KP', 'VN', 'TH', 'ID', 'PH', 'AU', 'NZ', 'US', 'CA', 'MX', 'CU', 'BR', 'AR', 'CL', 'CO', 'PE', 'VE', 'BO', 'EC'];
const shapes = { tr: maps.tr, world: { ...maps.world, ...extra } };
function rings(d) {
  return d.split('Z').filter(Boolean).map(s => s.slice(1).split(' ').map(p => p.split(',').map(Number)));
}
function inside(d, [x, y]) {
  return rings(d).some(ring => {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  });
}
// En büyük parçanın ağırlık merkezi
function center(d) {
  const ring = rings(d)[0];
  let a = 0, x = 0, y = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    a += f; x += (ring[j][0] + ring[i][0]) * f; y += (ring[j][1] + ring[i][1]) * f;
  }
  return a ? [x / (3 * a), y / (3 * a)] : ring[0];
}
const K = Math.cos((39 * Math.PI) / 180);
const lonLat = (key, [x, y]) => key === 'tr' ? [x / (K * 60), -y / 60] : [x / 5, ((2 * Math.atan(Math.exp((-y / 5) * Math.PI / 180)) - Math.PI / 2) * 180) / Math.PI];
function km(key, p, q) {
  const [a, b] = lonLat(key, p), [c, d] = lonLat(key, q), R = Math.PI / 180;
  const h = Math.sin(((d - b) * R) / 2) ** 2 + Math.cos(b * R) * Math.cos(d * R) * Math.sin(((c - a) * R) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.min(1, Math.sqrt(h))));
}
function newTarget(r) {
  const chosen = ((r.cfg && r.cfg.cats) || []).filter(c => MAP_CATS[c]);
  const names = chosen.length ? chosen : Object.keys(MAP_CATS);
  const cat = names[crypto.randomInt(names.length)], key = MAP_CATS[cat];
  const all = key === 'tr' ? Object.keys(maps.tr).filter(id => !TR_SKIP.has(id)) : WORLD_ASK.filter(id => shapes.world[id]);
  const used = r.usedKeys;
  const fresh = all.filter(id => !(used && used.has(`hb:${key}:${id}`)));
  const list = fresh.length ? fresh : all;
  const id = list[crypto.randomInt(list.length)];
  if (used) used.add(`hb:${key}:${id}`);
  return { cat, key, id, name: shapes[key][id].n };
}

/* ---------------- İki Doğru Bir Yalan ---------------- */
const VOTE_SEC = 30, RESULT_SEC = 7;
function nextWriter(r) {
  const s = r.party;
  s.at++;
  while (s.at < s.order.length && !r.players.has(s.order[s.at])) s.at++;
  if (s.at >= s.order.length) return ctx.reveal(r);
  s.step = 'vote'; s.votes = new Map();
  s.cards = shuffle(s.texts.get(s.order[s.at]).map((t, i) => ({ t, lie: i === 2 })));
  timer(r, VOTE_SEC); ctx.push(r);
}
function startVoting(r) {
  const s = r.party;
  s.order = shuffle([...s.texts.keys()]); s.at = -1;
  nextWriter(r);
}
function showResult(r) {
  const s = r.party, writer = s.order[s.at];
  const add = (pid, n) => s.points.set(pid, (s.points.get(pid) || 0) + n);
  for (const [pid, i] of s.votes) {
    if (s.cards[i].lie) { add(pid, 100); s.right.set(pid, (s.right.get(pid) || 0) + 1); } else add(writer, 50);
  }
  s.step = 'result';
  timer(r, RESULT_SEC); ctx.push(r);
}
const voters = r => online(r).filter(p => p.id !== r.party.order[r.party.at]);

/* ---------------- Ortak ---------------- */
// r.q ve oyun durumunu kurar; ilk süreyi sunucunun genel zamanlayıcısı başlatır.
function start(r, game) {
  if (game === 'isimsehir') {
    r.usedLetters = r.usedLetters && r.usedLetters.size < LETTERS.length ? r.usedLetters : new Set();
    const left = [...LETTERS].filter(c => !r.usedLetters.has(c));
    const letter = left[crypto.randomInt(left.length)];
    r.usedLetters.add(letter);
    r.party = { game, step: 'write', letter, answers: new Map(), ready: new Set(), objections: new Map() };
    r.q = { t: `Harf: ${letter}`, c: 'İsim Şehir' };
  } else if (game === 'haritabul') {
    const target = newTarget(r);
    r.party = { game, step: 'pin', ...target, pins: new Map() };
    r.q = { t: `${target.name} nerede?`, c: target.cat };
  } else {
    r.party = { game, step: 'write', texts: new Map(), points: new Map(), right: new Map(), at: -1, order: [] };
    r.q = { t: 'İki doğru, bir yalan yaz', c: 'İki Doğru Bir Yalan' };
  }
}
// Süre dolunca: ara aşamaya geçildiyse true (tur henüz bitmedi).
function timeUp(r) {
  const s = r.party;
  if (!s) return false;
  if (s.game === 'isimsehir' && s.step === 'write') { startReview(r); return true; }
  if (s.game === 'ikidogru') {
    if (s.step === 'write') { if (!s.texts.size) return false; startVoting(r); return true; }
    if (s.step === 'vote') { showResult(r); return true; }
    nextWriter(r); return true;
  }
  return false;
}
function score(r, rows) {
  const s = r.party;
  const row = (p, v, pts) => { ctx.givePoints(r, p, pts); rows.push({ n: p.name, av: p.av, v, pts }); };
  if (s.game === 'isimsehir') {
    const valid = (pid, i) => { const w = (s.answers.get(pid) || [])[i]; return w && startsOk(w, s.letter) && !rejected(r, pid, i) ? norm(w) : ''; };
    const counts = CATEGORIES.map((_, i) => { const m = new Map(); for (const pid of s.answers.keys()) { const w = valid(pid, i); if (w) m.set(w, (m.get(w) || 0) + 1); } return m; });
    s.table = [];
    for (const p of r.players.values()) {
      const cells = CATEGORIES.map((_, i) => { const w = valid(p.id, i); return { w: (s.answers.get(p.id) || [])[i] || '', pts: w ? (counts[i].get(w) > 1 ? 50 : 100) : 0 }; });
      const pts = cells.reduce((n, c) => n + c.pts, 0);
      s.table.push({ n: p.name, av: p.av, cells });
      row(p, `${cells.filter(c => c.pts).length}/${CATEGORIES.length} geçerli`, pts);
    }
    return { revVal: s.letter, revExtra: 'Benzersiz cevap 100, ortak cevap 50 puan.' };
  }
  if (s.game === 'haritabul') {
    const shape = shapes[s.key][s.id], mid = center(shape.d), span = s.key === 'tr' ? 700 : 5000;
    for (const p of r.players.values()) {
      const pin = s.pins.get(p.id);
      if (!pin) { row(p, 'İşaretlemedi', 0); continue; }
      const hit = inside(shape.d, pin.at), dist = km(s.key, pin.at, mid);
      const speed = ctx.speedBonus(r, pin, 100);
      const pts = hit ? 300 + speed : Math.max(0, Math.round(250 * (1 - dist / span)));
      row(p, hit ? '🎯 Tam isabet' : `${dist.toLocaleString('tr-TR')} km uzakta`, pts);
    }
    return { revVal: s.name, revExtra: '' };
  }
  for (const p of r.players.values()) {
    if (!s.points.has(p.id) && !s.texts.has(p.id)) continue;
    row(p, `${s.right.get(p.id) || 0} yalan yakaladı`, s.points.get(p.id) || 0);
  }
  return { revVal: null, revExtra: s.texts.size ? 'Yalanı bulan 100, kandıran kişi başına 50 puan.' : 'Kimse cümle yazmadı.' };
}
function view(r, p) {
  const s = r.party, reveal = r.phase === 'reveal';
  if (s.game === 'isimsehir') {
    return {
      game: s.game, step: reveal ? 'reveal' : s.step, letter: s.letter, cats: CATEGORIES,
      mine: s.answers.get(p.id) || [], ready: s.ready.has(p.id), readyCount: s.ready.size,
      review: s.step === 'review' && !reveal ? [...r.players.values()].map(x => ({
        id: x.id, n: x.name, av: x.av, me: x.id === p.id,
        cells: CATEGORIES.map((_, i) => {
          const w = (s.answers.get(x.id) || [])[i] || '', votes = s.objections.get(objectKey(x.id, i));
          return { w, bad: !w || !startsOk(w, s.letter), votes: votes ? votes.size : 0, mine: Boolean(votes && votes.has(p.id)), out: rejected(r, x.id, i) };
        })
      })) : null,
      table: reveal ? s.table : null
    };
  }
  if (s.game === 'haritabul') {
    const pin = s.pins.get(p.id);
    return {
      game: s.game, map: s.key, name: s.name, pin: pin ? pin.at : null, count: s.pins.size,
      target: reveal ? s.id : null,
      pins: reveal ? [...s.pins].map(([id, x]) => { const who = r.players.get(id); return { at: x.at, n: who ? who.name : '', av: who ? who.av : '📍' }; }) : null
    };
  }
  const writer = s.order[s.at], w = writer && r.players.get(writer);
  return {
    game: s.game, step: reveal ? 'reveal' : s.step, sent: s.texts.has(p.id), mine: s.texts.get(p.id) || null, sentCount: s.texts.size,
    writer: w ? { n: w.name, av: w.av, me: writer === p.id } : null, index: s.at + 1, total: s.order.length,
    cards: !reveal && (s.step === 'vote' || s.step === 'result') ? s.cards.map((c, i) => ({
      t: c.t, lie: s.step === 'result' ? c.lie : null,
      voters: s.step === 'result' ? [...s.votes].filter(([, v]) => v === i).map(([id]) => (r.players.get(id) || {}).name).filter(Boolean) : null
    })) : null,
    vote: s.votes && s.votes.has(p.id) ? s.votes.get(p.id) : null, voteCount: s.votes ? s.votes.size : 0
  };
}

function socket(s, me) {
  const on = (event, game, fn) => s.on(event, value => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== game || !r.party || r.party.game !== game) return;
    fn(r, p, r.party, value);
  });
  on('is:save', 'isimsehir', (r, p, st, v) => {
    if (st.step !== 'write' || !Array.isArray(v) || st.ready.has(p.id)) return;
    st.answers.set(p.id, CATEGORIES.map((_, i) => clean(v[i], 24)));
  });
  on('is:ready', 'isimsehir', (r, p, st) => {
    st.ready.add(p.id);
    if (online(r).every(x => st.ready.has(x.id))) { if (st.step === 'write') return startReview(r); return ctx.reveal(r); }
    ctx.push(r);
  });
  on('is:object', 'isimsehir', (r, p, st, v) => {
    if (st.step !== 'review' || !v || !r.players.has(v.id) || v.id === p.id || !Number.isInteger(v.i) || v.i < 0 || v.i >= CATEGORIES.length) return;
    const k = objectKey(v.id, v.i), votes = st.objections.get(k) || new Set();
    if (votes.has(p.id)) votes.delete(p.id); else votes.add(p.id);
    st.objections.set(k, votes); ctx.push(r);
  });
  on('hb:pin', 'haritabul', (r, p, st, v) => {
    if (st.pins.has(p.id) || !Array.isArray(v) || v.length !== 2 || !v.every(Number.isFinite)) return;
    st.pins.set(p.id, { at: v, t: Date.now() });
    if (online(r).every(x => st.pins.has(x.id))) ctx.reveal(r); else ctx.push(r);
  });
  on('id:write', 'ikidogru', (r, p, st, v) => {
    if (st.step !== 'write' || !Array.isArray(v)) return;
    const texts = [0, 1, 2].map(i => clean(v[i], 90));
    if (texts.some(t => t.length < 2)) return s.emit('toast', 'Üç cümleyi de doldur.');
    st.texts.set(p.id, texts);
    if (online(r).length > 1 && online(r).every(x => st.texts.has(x.id))) startVoting(r); else ctx.push(r);
  });
  on('id:vote', 'ikidogru', (r, p, st, i) => {
    if (st.step !== 'vote' || p.id === st.order[st.at] || st.votes.has(p.id) || ![0, 1, 2].includes(i)) return;
    st.votes.set(p.id, i);
    if (voters(r).every(x => st.votes.has(x.id))) showResult(r); else ctx.push(r);
  });
}

let extraCache;
function serve(req, res, urlPath) {
  if (urlPath !== '/route-map/extra.json') return false;
  extraCache = extraCache || zlib.gzipSync(JSON.stringify(extra), { level: 9 });
  const gz = /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ...(gz ? { 'Content-Encoding': 'gzip' } : {}) });
  res.end(gz ? extraCache : JSON.stringify(extra));
  return true;
}

module.exports = { IDS, SEC, MAP_CATS, init, has, start, timeUp, score, view, socket, serve };
