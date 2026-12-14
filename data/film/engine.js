'use strict';

// Kareden Filmi Bil — kare motoru.
// Görevleri: (1) TMDB'de filmi başlık + yıl ile DOĞRULAYARAK bulmak, (2) yazısız yatay sahne karelerini seçip diske
// önbelleğe almak, (3) oyun sırasında hazır kareleri sıralı biçimde vermek, (4) görselleri sunucu üzerinden
// (aynı alan adıyla) servis etmek — TMDB görsel adresine doğrudan erişemeyen ağlardaki oyuncular için.
// Anahtar: TMDB_API_KEY (v3 api_key ya da v4 "read access token"). Önbellek: FILM_CACHE_FILE.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

try { require('dns').setDefaultResultOrder('ipv4first'); } catch (_) { /* eski Node */ }

const KEY = String(process.env.TMDB_API_KEY || process.env.TMDB_READ_ACCESS_TOKEN || '')
  .trim().replace(/^bearer\s+/i, '').replace(/^["']+|["']+$/g, '').trim();
const configured = () => Boolean(KEY);

const CACHE_FILE = process.env.FILM_CACHE_FILE || path.join(__dirname, 'film-cache.json');
const CACHE_VERSION = 4;
const IMG_SIZE = 'w780';
const IMG_ORIGIN = `https://image.tmdb.org/t/p/${IMG_SIZE}`;
const MIN_FRAMES = 4;          // bir tur en az bu kadar kareyle oynanır
const MAX_FRAMES = 5;
const MIN_TEXTLESS = 3;        // en az bu kadar yazısız kare şart; kalanı yazılı yedekle tamamlanabilir
const POOL_MAX = 14;           // film başına saklanan aday kare sayısı
const OK_TTL = 14 * 864e5;
const BAD_TTL = 6 * 36e5;

// ---- Küçük yardımcılar ----
const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const compact = s => fold(s).split(' ').filter(w => w && w !== 'the').join('');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const netMsg = e => { const c = e && e.cause; return String((e && e.message) || e) + (c ? ` (${c.code || c.message || c})` : ''); };

// Tohumlu rastgelelik: günün filminde herkes aynı kareleri görsün.
function rngFrom(seed) {
  let h = 1779033703 ^ String(seed).length;
  for (const ch of String(seed)) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = (h >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (arr, rnd) => {
  const x = [...arr];
  for (let i = x.length - 1; i > 0; i--) { const j = rnd ? Math.floor(rnd() * (i + 1)) : crypto.randomInt(i + 1); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
};

// ---- Durum ve disk önbelleği ----
// entry: { st:'ok'|'bad', tmdb, frames:[{p, t}], why, at, transient }   p = dosya adı, t = yazısız mı
// frames sıralıdır: en beğenilen (en tanınır) kare başta.
const state = new Map();
const inflight = new Map();
const lastUsed = new Map();           // filmId -> son oynanan kare dosyaları
const known = new Set();              // sunucunun servis etmeye razı olduğu görsel dosyaları
const stats = { warm: 'idle', total: 0, done: 0, ok: 0, bad: 0, lastError: '', startedAt: 0 };
const fileOf = p => String(p).replace(/^\//, '');

try {
  const raw = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
  if (raw && raw.v === CACHE_VERSION) {
    for (const [id, e] of Object.entries(raw.items || {})) {
      if (!e || (e.st !== 'ok' && e.st !== 'bad')) continue;
      state.set(id, e);
      for (const f of e.frames || []) known.add(f.p);
    }
  }
} catch (_) { /* ilk açılış */ }

let saveTimer = null;
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      const tmp = CACHE_FILE + '.tmp';
      const keep = [...state].filter(([, e]) => !e.transient); // geçici (ağ/anahtar) hatalar diske yazılmaz
      fs.writeFileSync(tmp, JSON.stringify({ v: CACHE_VERSION, items: Object.fromEntries(keep) }));
      fs.renameSync(tmp, CACHE_FILE);
    } catch (e) { stats.lastError = 'Önbellek yazılamadı: ' + String(e.message || e).slice(0, 80); }
  }, 1500);
  if (saveTimer.unref) saveTimer.unref();
}
const fresh = e => Boolean(e) && (Date.now() - e.at) < (e.st === 'ok' ? OK_TTL : BAD_TTL);

// ---- TMDB istemcisi ----
const HOSTS = ['api.themoviedb.org', 'api.tmdb.org'];
let hostIdx = 0;

async function tmdb(p, params = {}) {
  const headers = { Accept: 'application/json' };
  if (KEY.startsWith('eyJ')) headers.Authorization = 'Bearer ' + KEY;
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    const host = HOSTS[hostIdx % HOSTS.length];
    const u = new URL(`https://${host}/3${p}`);
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v));
    if (!headers.Authorization) u.searchParams.set('api_key', KEY);
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 7000);
    try {
      const res = await fetch(u, { signal: c.signal, headers });
      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error('TMDB HTTP ' + res.status);
        await sleep(Math.min(6000, (Number(res.headers && res.headers.get && res.headers.get('retry-after')) || 1 + attempt) * 1000));
        continue;
      }
      if (res.status === 401 || res.status === 403) {
        let detail = ''; try { detail = (await res.json()).status_message || ''; } catch (_) { /* gövde yok */ }
        throw Object.assign(new Error(`TMDB anahtarı reddedildi (${res.status}) ${detail}`.trim()), { fatal: true });
      }
      if (res.status === 404) throw Object.assign(new Error('TMDB 404'), { notFound: true });
      if (!res.ok) throw new Error('TMDB HTTP ' + res.status);
      return await res.json();
    } catch (e) {
      if (e.fatal || e.notFound) throw e;
      lastErr = new Error('Ağ hatası: ' + netMsg(e) + ' @' + host);
      hostIdx++;
    } finally { clearTimeout(t); }
  }
  throw lastErr || new Error('TMDB yanıt vermedi');
}


// ---- TVmaze (anahtarsız, ücretsiz): dizi sahne kareleri ----
// TMDB anahtarı yokken ya da TMDB'ye erişilemediğinde oyunun çalışması için. Bölüm görselleri bölüm kareleridir.
async function tvmaze(p) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 8000);
    try {
      const res = await fetch('https://api.tvmaze.com' + p, { signal: c.signal, headers: { Accept: 'application/json' } });
      if (res.status === 429 || res.status >= 500) { lastErr = new Error('TVmaze HTTP ' + res.status); await sleep(1500 * (attempt + 1)); continue; }
      if (res.status === 404) throw Object.assign(new Error('TVmaze 404'), { notFound: true });
      if (!res.ok) throw new Error('TVmaze HTTP ' + res.status);
      return await res.json();
    } catch (e) {
      if (e.notFound) throw e;
      lastErr = new Error('Ağ hatası: ' + netMsg(e) + ' @api.tvmaze.com');
    } finally { clearTimeout(t); }
  }
  throw lastErr || new Error('TVmaze yanıt vermedi');
}
let tvGate = Promise.resolve();
const tvThrottled = p => { const run = tvGate.then(() => tvmaze(p)); tvGate = run.catch(() => {}).then(() => sleep(550)); return run; };

async function buildTv(item) {
  let hits;
  try { hits = await tvThrottled('/search/shows?q=' + encodeURIComponent(item.title)); }
  catch (e) { if (e.notFound) hits = []; else throw e; }
  const want = namesOf(item).map(compact).filter(Boolean);
  const show = (hits || []).map(h => h.show).filter(s => s && want.includes(compact(s.name)))
    .filter(s => !item.year || !s.premiered || Math.abs(parseInt(s.premiered.slice(0, 4), 10) - item.year) <= 2)[0];
  if (!show) return { st: 'bad', why: 'TVmaze kaydı doğrulanamadı (başlık/yıl uyuşmadı)', at: Date.now() };
  const eps = (await tvThrottled(`/shows/${show.id}/episodes`)).filter(x => x && x.image && x.image.original && /^https:\/\//.test(x.image.original) && x.season > 0);
  if (eps.length < MIN_FRAMES) return { st: 'bad', tmdb: 0, why: `yeterli bölüm karesi yok (${eps.length})`, at: Date.now() };
  const n = Math.min(POOL_MAX, eps.length), pick = [];
  for (let i = 0; i < n; i++) pick.push(eps[Math.floor((i + 0.5) * eps.length / n)]);
  return { st: 'ok', tv: show.id, frames: pick.map(x => ({ p: x.image.original, alt: x.image.medium || '', t: true, manual: true })), at: Date.now() };
}

// ---- Film kimliği doğrulama ----
const namesOf = item => [...new Set([item.title, item.tr, ...(item.aliases || []), ...(item.search || [])].filter(Boolean))];
const yearOf = m => parseInt(String(m && m.release_date || '').slice(0, 4), 10) || 0;
function matches(item, m) {
  if (!m) return false;
  if (item.year && Math.abs(yearOf(m) - item.year) > 1) return false;
  const want = namesOf(item).map(compact).filter(Boolean);
  return [m.title, m.original_title].map(compact).some(c => c && want.includes(c));
}

async function findMovie(item) {
  if (item.tmdb) {
    try { const m = await tmdb('/movie/' + item.tmdb, { language: 'en-US' }); if (matches(item, m)) return m.id; }
    catch (e) { if (e.fatal) throw e; }
  }
  const tries = [];
  for (const q of [item.title, item.tr, ...(item.aliases || [])].filter(Boolean).slice(0, 4)) {
    tries.push({ q, language: 'en-US', year: item.year });
    tries.push({ q, language: 'tr-TR', year: item.year });
  }
  tries.push({ q: item.title, language: 'en-US' });
  const seen = new Set();
  for (const t of tries) {
    const sig = [t.q, t.language, t.year].join('|');
    if (seen.has(sig)) continue; seen.add(sig);
    let data;
    try { data = await tmdb('/search/movie', { query: t.q, language: t.language, include_adult: false, ...(t.year ? { year: t.year } : {}) }); }
    catch (e) { if (e.fatal) throw e; continue; }
    const hit = (data.results || []).filter(m => matches(item, m)).sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))[0];
    if (hit) return hit.id;
  }
  return null;
}

// ---- Kare seçimi ----
// TMDB'de yazısız sahneler iso_639_1 = null VEYA "xx" etiketli gelir; sınıflandırmayı biz yaparız.
const textless = b => b.iso_639_1 == null || b.iso_639_1 === '' || b.iso_639_1 === 'xx';
async function fetchStills(movieId) {
  const img = await tmdb(`/movie/${movieId}/images`);
  const ok = (img.backdrops || []).filter(b => {
    if (!b || !b.file_path) return false;
    const ar = b.aspect_ratio || b.width / Math.max(1, b.height);
    return b.width >= 1000 && b.height >= 520 && ar >= 1.6 && ar <= 2.45;
  });
  const rank = (a, b) => (b.vote_average || 0) - (a.vote_average || 0) || (b.vote_count || 0) - (a.vote_count || 0);
  const clean = ok.filter(textless).sort(rank).slice(0, POOL_MAX).map(b => ({ p: fileOf(b.file_path), t: true }));
  const withText = ok.filter(b => !textless(b)).sort(rank).slice(0, 6).map(b => ({ p: fileOf(b.file_path), t: false }));
  return { clean, withText };
}

async function build(item) {
  const manual = (Array.isArray(item.images) ? item.images : []).filter(u => /^https:\/\//i.test(u));
  if (manual.length >= MIN_FRAMES) return { st: 'ok', frames: manual.map(p => ({ p, t: true, manual: true })), at: Date.now() };
  if (item.tv) return buildTv(item);
  if (!configured()) return { st: 'bad', why: 'TMDB_API_KEY tanımlı değil', at: Date.now(), transient: true };
  const id = await findMovie(item);
  if (!id) return { st: 'bad', why: 'TMDB kaydı doğrulanamadı (başlık/yıl uyuşmadı)', at: Date.now() };
  const { clean, withText } = await fetchStills(id);
  if (clean.length < MIN_TEXTLESS || clean.length + withText.length < MIN_FRAMES)
    return { st: 'bad', tmdb: id, why: `yeterli kare yok (yazısız ${clean.length}, yazılı ${withText.length})`, at: Date.now() };
  return { st: 'ok', tmdb: id, frames: [...clean, ...withText], at: Date.now() };
}

function ensure(item, force = false) {
  const cur = state.get(item.id);
  if (!force && fresh(cur)) return Promise.resolve(cur);
  if (inflight.has(item.id)) return inflight.get(item.id);
  const p = (async () => {
    let e;
    try { e = await build(item); }
    catch (err) {
      stats.lastError = String(err.message || err).slice(0, 140);
      // Ağ/anahtar hatası film hatası değildir: eski başarılı kaydı koru, yoksa kısa ömürlü "bad" yaz.
      e = cur && cur.st === 'ok' ? cur : { st: 'bad', why: stats.lastError, at: Date.now() - BAD_TTL + 6e4, transient: true };
    }
    if (e.transient) e.at = Date.now() - BAD_TTL + 6e4; // geçici hata en fazla ~1 dk geçerli
    state.set(item.id, e);
    for (const f of e.frames || []) known.add(f.p);
    saveSoon();
    return e;
  })().finally(() => inflight.delete(item.id));
  inflight.set(item.id, p);
  return p;
}

// Oynanabilir mi? Denenmemiş film oynanabilir sayılır; kanıtlı "bad" olanlar elenir.
function playable(item) {
  const e = state.get(item.id);
  if (!e) return configured() || Boolean(item.tv) || (Array.isArray(item.images) && item.images.length >= MIN_FRAMES);
  return !(e.st === 'bad' && fresh(e) && !e.transient);
}
const isReady = item => { const e = state.get(item.id); return Boolean(e && e.st === 'ok' && fresh(e)); };

const urlOf = f => (f.manual ? f.p : `/film-img/${f.p}`);
const directUrlOf = f => (f.manual ? (f.alt || '') : `${IMG_ORIGIN}/${f.p}`);

// n kare seçer: yazısızlar öncelikli, önceki turdakiler en son tercih edilir. Sıra: en zor (az tanınır) → en kolay.
// seed verilirse seçim deterministiktir (günün filmi).
async function pickFrames(item, n = MAX_FRAMES, seed = null) {
  const e = await ensure(item);
  if (!e || e.st !== 'ok') return { ok: false, reason: (e && e.why) || 'kare yok', transient: Boolean(e && e.transient) };
  const rnd = seed ? rngFrom(seed + '|' + item.id) : null;
  const clean = e.frames.filter(f => f.t), other = e.frames.filter(f => !f.t);
  const seen = seed ? [] : (lastUsed.get(item.id) || []);
  const rest = a => [...shuffle(a.filter(f => !seen.includes(f.p)), rnd), ...shuffle(a.filter(f => seen.includes(f.p)), rnd)];
  const want = Math.min(n, e.frames.length);
  const chosen = [...rest(clean), ...rest(other)].slice(0, want);
  if (chosen.length < MIN_FRAMES) return { ok: false, reason: 'yeterli kare yok' };
  // Sıralama: önbellekteki sıra (başta en beğenilen) tersine çevrilir → ilk kare en zor, son kare en tanınır.
  // Yazılı (başlık sızdırabilen) yedek kareler her zaman en sona gider.
  const order = chosen.sort((a, b) => (b.t - a.t) || (e.frames.indexOf(b) - e.frames.indexOf(a)));
  if (!seed) lastUsed.set(item.id, [...order.map(f => f.p), ...seen].slice(0, POOL_MAX));
  return { ok: true, frames: order.map(f => ({ img: urlOf(f), alt: directUrlOf(f), clean: f.t })) };
}

// ---- Arka planda ısıtma ----
async function warmup(catalog, { force = false } = {}) {
  if (!configured()) { stats.warm = 'no-key'; catalog = catalog.filter(it => it.tv); }
  if (stats.warm === 'running') return;
  const todo = catalog.filter(it => force || !fresh(state.get(it.id)));
  Object.assign(stats, { warm: 'running', total: todo.length, done: 0, startedAt: Date.now() });
  let i = 0;
  const worker = async () => {
    while (i < todo.length) {
      const it = todo[i++];
      await ensure(it, force);
      stats.done++;
      await sleep(150);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  stats.warm = 'done';
  recount();
}

function recount() {
  let ok = 0, bad = 0;
  for (const e of state.values()) { if (e.st === 'ok') ok++; else bad++; }
  stats.ok = ok; stats.bad = bad;
}

function status(catalog = []) {
  recount();
  const failed = catalog.filter(it => { const e = state.get(it.id); return e && e.st === 'bad'; })
    .map(it => ({ id: it.id, title: it.title, why: state.get(it.id).why }));
  return { tmdbConfigured: configured(), minFrames: MIN_FRAMES, ...stats, failed };
}

// ---- Görsel vekili: tarayıcı yalnızca bu sunucuyla konuşur ----
const IMG_RE = /^[A-Za-z0-9_-]{6,64}\.(jpg|jpeg|png)$/;
const lru = new Map();   // dosya -> { buf, type }
let lruBytes = 0;
const LRU_MAX = 48 * 1024 * 1024;
const imgInflight = new Map();

async function fetchImage(file) {
  if (!IMG_RE.test(file) || !known.has(file)) throw Object.assign(new Error('bilinmeyen görsel'), { code: 404 });
  const hit = lru.get(file);
  if (hit) { lru.delete(file); lru.set(file, hit); return hit; }
  if (imgInflight.has(file)) return imgInflight.get(file);
  const p = (async () => {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 10000);
    try {
      const res = await fetch(`${IMG_ORIGIN}/${file}`, { signal: c.signal });
      if (!res.ok) throw Object.assign(new Error('TMDB görsel HTTP ' + res.status), { code: 502 });
      const type = String((res.headers && res.headers.get && res.headers.get('content-type')) || 'image/jpeg');
      if (!/^image\//.test(type)) throw Object.assign(new Error('görsel değil'), { code: 502 });
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 4 * 1024 * 1024) throw Object.assign(new Error('görsel çok büyük'), { code: 502 });
      const val = { buf, type };
      lru.set(file, val); lruBytes += buf.length;
      while (lruBytes > LRU_MAX && lru.size > 1) { const [k, v] = lru.entries().next().value; lru.delete(k); lruBytes -= v.buf.length; }
      return val;
    } catch (e) {
      throw e.code ? e : Object.assign(new Error('Ağ hatası: ' + netMsg(e)), { code: 502 });
    } finally { clearTimeout(t); }
  })().finally(() => imgInflight.delete(file));
  imgInflight.set(file, p);
  return p;
}

// ---- Teşhis ----
async function probe(sample) {
  const out = { tmdbConfigured: configured(), keyKind: KEY.startsWith('eyJ') ? 'v4 token' : KEY ? 'v3 api_key' : 'yok', keyLength: KEY.length };
  if (!configured()) {
    const t1 = Date.now();
    try {
      const hits = await tvmaze('/search/shows?q=breaking+bad');
      const eps = await tvmaze(`/shows/${hits[0].show.id}/episodes`);
      return { ...out, ok: true, note: 'TMDB anahtarı yok; dizi kareleri (TVmaze) kullanılıyor.', tvmaze: { ok: true, ms: Date.now() - t1, episodesWithImage: eps.filter(x => x.image).length } };
    } catch (err) { return { ...out, ok: false, error: 'TMDB anahtarı yok ve TVmaze erişilemedi: ' + netMsg(err) }; }
  }
  const t0 = Date.now();
  try {
    await tmdb('/configuration');
    out.api = { ok: true, ms: Date.now() - t0, host: HOSTS[hostIdx % HOSTS.length] };
    const s = await fetchStills((sample && sample.tmdb) || 27205);
    out.sample = { film: (sample && sample.title) || 'Inception', textless: s.clean.length, withText: s.withText.length };
    const first = (s.clean[0] || s.withText[0] || {}).p;
    if (first) {
      known.add(first);
      try { const im = await fetchImage(first); out.imageProxy = { ok: true, bytes: im.buf.length, type: im.type }; }
      catch (e) { out.imageProxy = { ok: false, error: netMsg(e) }; }
    }
    return { ...out, ok: true };
  } catch (e) { return { ...out, ok: false, error: netMsg(e), api: { ok: false, ms: Date.now() - t0 } }; }
}

module.exports = { configured, ensure, pickFrames, playable, isReady, warmup, status, probe, fetchImage, matches, rngFrom, fold, MIN_FRAMES, MAX_FRAMES };
