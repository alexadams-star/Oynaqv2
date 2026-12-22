'use strict';
// Rota Bul: iki ülkeyi / ili komşular üzerinden birbirine bağlama oyunu.
const crypto = require('crypto');
const zlib = require('zlib');
const maps = require('./data/route-maps.json');

const CATS = { 'Türkiye İlleri': 'tr', 'Dünya Ülkeleri': 'world' };
const SEC = 120;
const RANGE = { easy: [3, 4], medium: [4, 6], hard: [6, 8] }; // başlangıç-bitiş arası sınır geçişi sayısı
const ALIASES = {
  tr: { 'Antep': 'Gaziantep', 'Urfa': 'Şanlıurfa', 'Maraş': 'Kahramanmaraş', 'Afyon': 'Afyonkarahisar', 'İçel': 'Mersin', 'İzmit': 'Kocaeli', 'Adapazarı': 'Sakarya', 'Antakya': 'Hatay' },
  world: { 'ABD': 'US', 'Amerika': 'US', 'İngiltere': 'GB', 'Çek Cumhuriyeti': 'CZ', 'Myanmar': 'MM', 'Burma': 'MM', 'Fildişi Sahili': 'CI', 'Filistin': 'PS', 'BAE': 'AE', 'Makedonya': 'MK', 'Bosna': 'BA', 'Kongo Demokratik Cumhuriyeti': 'CD', 'Demokratik Kongo': 'CD', 'Kongo Cumhuriyeti': 'CG', 'Svaziland': 'SZ', 'Doğu Timor': 'TL' }
};
const fold = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');
const lookup = {};
for (const key of Object.keys(maps)) {
  const m = lookup[key] = new Map(Object.entries(maps[key]).map(([id, x]) => [fold(x.n), id]));
  for (const [alias, id] of Object.entries(ALIASES[key] || {})) if (maps[key][id]) m.set(fold(alias), id);
}

function distances(key, from) {
  const d = new Map([[from, 0]]), queue = [from];
  for (let i = 0; i < queue.length; i++) {
    for (const n of maps[key][queue[i]].a) if (!d.has(n)) { d.set(n, d.get(queue[i]) + 1); queue.push(n); }
  }
  return d;
}
const pick = list => list[crypto.randomInt(list.length)];
const bigEnough = x => Math.max(x.b[2] - x.b[0], x.b[3] - x.b[1]) >= 5; // haritada zor görülen minik ülkeler uç olmaz

function create(cats, difficulty, used) {
  const chosen = (cats || []).filter(c => CATS[c]);
  const cat = pick(chosen.length ? chosen : Object.keys(CATS)), key = CATS[cat];
  const [min, max] = RANGE[difficulty] || RANGE.medium;
  const ids = Object.keys(maps[key]).filter(id => key === 'tr' || bigEnough(maps[key][id]));
  for (let i = 0; i < 200; i++) {
    const start = pick(ids), fromStart = distances(key, start);
    const ends = ids.filter(id => fromStart.get(id) >= min && fromStart.get(id) <= max);
    if (!ends.length) continue;
    const end = pick(ends), tag = `rt:${key}:${start}:${end}`;
    if (used && used.has(tag)) continue;
    if (used) used.add(tag);
    const fromEnd = distances(key, end), total = fromStart.get(end);
    const path = [start];
    while (path[path.length - 1] !== end) {
      const at = path[path.length - 1];
      path.push(pick(maps[key][at].a.filter(n => fromEnd.get(n) === fromEnd.get(at) - 1)));
    }
    return { cat, key, start, end, total, need: total - 1, max: total + 4, path, fromStart, fromEnd, guesses: new Map(), solved: new Map(), hints: new Set() };
  }
  return null;
}

const find = (g, text) => lookup[g.key].get(fold(text)) || null;
// good: en kısa rotalardan birinde · near: az sapma · far: yoldan uzak
function mark(g, id) {
  const extra = (g.fromStart.get(id) ?? 99) + (g.fromEnd.get(id) ?? 99) - g.total;
  return extra === 0 ? 'good' : extra <= 2 ? 'near' : 'far';
}
function connected(g, list) {
  const open = new Set([...list, g.start, g.end]), seen = new Set([g.start]), queue = [g.start];
  for (let i = 0; i < queue.length; i++) {
    for (const n of maps[g.key][queue[i]].a) if (open.has(n) && !seen.has(n)) { seen.add(n); queue.push(n); }
  }
  return seen.has(g.end);
}
const done = (g, pid) => g.solved.has(pid) || (g.guesses.get(pid) || []).length >= g.max;

// Tahmini işler; hata varsa mesaj döner.
function guess(g, pid, text) {
  if (done(g, pid)) return 'Bu tur için tahmin hakkın kalmadı.';
  const id = find(g, text);
  if (!id) return g.key === 'tr' ? 'Böyle bir il bulunamadı.' : 'Böyle bir ülke bulunamadı.';
  const list = g.guesses.get(pid) || [];
  if (id === g.start || id === g.end) return 'Başlangıç ve bitiş zaten haritada.';
  if (list.includes(id)) return 'Bunu zaten tahmin ettin.';
  list.push(id); g.guesses.set(pid, list);
  if (connected(g, list)) g.solved.set(pid, { time: Date.now(), count: list.length });
  return null;
}

function points(g, pid) {
  const s = g.solved.get(pid), list = g.guesses.get(pid) || [];
  const cost = g.hints.has(pid) ? 60 : 0;
  if (s) return Math.max(100, 250 + Math.max(0, 150 - (s.count - g.need) * 30) - cost);
  return Math.max(0, Math.min(150, list.filter(id => mark(g, id) === 'good').length * 30) - cost);
}

function view(g, pid, reveal) {
  return {
    map: g.key, start: g.start, end: g.end, need: g.need, max: g.max,
    guesses: (g.guesses.get(pid) || []).map(id => ({ id, mark: mark(g, id) })),
    solved: g.solved.has(pid), solvedCount: g.solved.size,
    hint: g.hints.has(pid) ? g.path.slice(1, -1) : null,
    path: reveal ? g.path : null
  };
}

const cache = {};
// GET /route-map/tr.json · /route-map/world.json (komşuluk bilgisi gönderilmez)
function serve(req, res, urlPath) {
  const m = /^\/route-map\/(tr|world)\.json$/.exec(urlPath);
  if (!m) return false;
  const c = cache[m[1]] || (cache[m[1]] = (() => {
    const raw = Buffer.from(JSON.stringify(Object.fromEntries(Object.entries(maps[m[1]]).map(([id, x]) => [id, { n: x.n, d: x.d, b: x.b }]))));
    return { raw, gz: zlib.gzipSync(raw, { level: 9 }) };
  })());
  const gz = /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', Vary: 'Accept-Encoding', ...(gz ? { 'Content-Encoding': 'gzip' } : {}) });
  res.end(gz ? c.gz : c.raw);
  return true;
}

module.exports = { CATS, SEC, create, guess, mark, done, points, view, serve };
