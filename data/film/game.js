'use strict';

// Kareden Filmi Bil — oyun mantığı (soket/oda bilgisinden bağımsız, tek başına test edilebilir).
//   katalog + filtre · cevap eşleştirme · ipuçları · puan · tur hazırlama · oyuncuya giden görünüm
// Tur akışı (sunucu yönetir): kare 1 hemen açılır, her `stepMs` sonra bir sonraki kare açılır.
//   3. karede yıl + tür, 4. karede harf maskesi, son karede baş harfler ipucu olarak eklenir.

const engine = require('./engine');
const { ROWS } = require('./catalog');

const { fold } = engine;

const NOISE = new Set(['the', 'film', 'filmi', 'movie', 'bir', 'bence', 'sanirim', 'galiba', 'herhalde', 'bu', 'is', 'it', 'its', 'o', 'yoksa', 'mi', 'miydi', 'dir', 'oldu']);
// Dolgu sözcükleri atılır; ama ad yalnızca dolgudan oluşuyorsa ("It", "O") olduğu gibi kalır.
const norm = s => { const w = fold(s).split(' ').filter(Boolean), k = w.filter(x => !NOISE.has(x)); return (k.length ? k : w).join(' '); };

// ---- Katalog ----
const catalog = [];
const exactIndex = new Set(); // katalogdaki tüm kabul edilen adların boşluksuz, sadeleştirilmiş hali
const seriesSet = new Set();

// "Başlık: Alt başlık" adlarından otomatik takma ad üretimi (benzersizlik kontrolüyle: "Harry Potter" tek başına
// iki farklı filme birden uymasın).
const stripNoise = s => fold(s).split(' ').filter(w => w && w !== 'the').join(' ');
function rebuildAnswers() {
  const prefixCount = new Map();
  const parts = item => [item.title, item.tr].filter(Boolean).map(t => String(t).split(/[:–—]/).map(x => x.trim()).filter(Boolean));
  for (const item of catalog) {
    const seen = new Set();
    for (const p of parts(item)) if (p.length > 1) seen.add(stripNoise(p[0]));
    for (const k of seen) prefixCount.set(k, (prefixCount.get(k) || 0) + 1);
  }
  const full = new Map(); // tam başlık -> kaç filme ait
  for (const item of catalog) for (const t of [item.title, item.tr, ...item.aliases]) if (t) full.set(stripNoise(t), (full.get(stripNoise(t)) || 0) + 1);
  for (const item of catalog) {
    const auto = [];
    for (const p of parts(item)) {
      if (p.length < 2) continue;
      const head = stripNoise(p[0]), tail = p.slice(1).join(' ');
      // ana başlık: yalnızca serinin tek filmiyse; devam filmi sayısı rakamla zaten ayrılır
      if (head.replace(/ /g, '').length >= 4 && prefixCount.get(head) === 1 && !/\d/.test(head)) auto.push(p[0]);
      if (stripNoise(tail).replace(/ /g, '').length >= 6 && !/^(part|vol|volume|chapter|bolum|cilt)\b/.test(stripNoise(tail))) auto.push(tail);
    }
    item.answers = [...new Set([item.title, item.tr, ...item.aliases, ...auto].filter(Boolean))];
    // Otomatik adlar, herhangi bir filmin açık adıyla (başlık/takma ad) çakışıyorsa atılır.
    item.answers = item.answers.filter(a => a === item.title || a === item.tr || item.aliases.includes(a) || !full.has(stripNoise(a)));
    item.search = [...new Set([item.title, item.tr].filter(Boolean))];
  }
  // Tam ad dizini: yazım hatası toleransı, başka bir filmin tam adına denk gelen cevabı kabul etmesin
  // ("Alien" → Aliens, "Inside Out" → Insidious, "Gladiator II" → Gladiator gibi).
  exactIndex.clear();
  for (const item of catalog) for (const a of item.answers) { const k = norm(a).replace(/ /g, ''); if (k) exactIndex.add(k); }
}
// Aynı ad + yıl ile iki kez girilmiş yapımlar tek kayıtta birleştirilir (aynı film turda iki kez çıkmasın).
const byKey = new Map();
for (const row of ROWS) {
  const key = fold(row.title) + '|' + row.year;
  const first = byKey.get(key);
  if (first) {
    first.categories = [...new Set([...first.categories, ...row.categories])];
    first.aliases = [...new Set([...first.aliases, ...row.aliases, row.title])].filter(a => a !== first.title);
    if (!first.tr && row.tr) first.tr = row.tr;
    if (!first.tmdb && row.tmdb) first.tmdb = row.tmdb;
    if (!first.series && row.series) first.series = row.series;
    continue;
  }
  const item = { ...row, categories: [...row.categories], aliases: [...row.aliases] };
  byKey.set(key, item); catalog.push(item);
  if (row.series) seriesSet.add(row.series);
}
rebuildAnswers();

const categories = () => [...new Set(catalog.flatMap(f => f.categories))].sort((a, b) => a.localeCompare(b, 'tr'));
const seriesList = () => [...seriesSet].sort((a, b) => a.localeCompare(b, 'tr'));

const clampInt = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const cleanText = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

// Yönetici paneli: yeni film (TMDB'den başlık + yıl ile doğrulanarak karelenir) ve seri ekleme.
function addCustom(raw) {
  const title = cleanText(raw && raw.title, 70);
  if (!title) return { ok: false, err: 'Film adı zorunlu.' };
  const year = clampInt(raw.year, 1920, 2030, 2020);
  if (catalog.some(f => fold(f.title) === fold(title) && f.year === year)) return { ok: false, err: 'Bu film zaten kayıtlı.' };
  const cat = cleanText(raw.category, 30) || 'Hollywood';
  const series = cleanText(raw.series, 50);
  const images = String(raw.images || '').split(/\s+/).filter(u => /^https:\/\/[^\s<>"']{6,300}$/i.test(u)).slice(0, 8);
  const item = {
    id: 'f_custom_' + Date.now().toString(36) + catalog.length, title, tr: '', year,
    region: cat === 'Türk Sineması' ? 'tr' : 'hollywood', categories: [cat], d: ['easy', 'medium', 'hard'].includes(raw.difficulty) ? raw.difficulty : 'medium',
    pop: 'high', series, aliases: [], tmdb: 0, images
  };
  catalog.push(item);
  if (series) seriesSet.add(series);
  rebuildAnswers();
  return { ok: true, id: item.id };
}
function addSeries(name) { const n = cleanText(name, 50); if (n) seriesSet.add(n); return Boolean(n); }

// ---- Filtre ----
function sanitizeFilter(raw) {
  const f = raw && typeof raw === 'object' ? raw : {};
  const arr = x => (Array.isArray(x) ? x.map(v => cleanText(v, 60)).filter(Boolean).slice(0, 20) : []);
  return {
    categories: arr(f.categories), series: arr(f.series),
    region: ['all', 'tr', 'hollywood', 'world'].includes(f.region) ? f.region : 'all',
    minYear: f.minYear ? clampInt(f.minYear, 1900, 2030, null) : null,
    maxYear: f.maxYear ? clampInt(f.maxYear, 1900, 2030, null) : null,
    popLevel: ['all', 'high', 'medium'].includes(f.popLevel) ? f.popLevel : 'all',
    randomMix: Boolean(f.randomMix)
  };
}

// Kategori ve seri seçimleri birlikte "ya da" mantığıyla çalışır; hiçbiri seçili değilse hepsi gelir.
// `only` işaretli kayıtlar (ör. fazladan Marvel filmleri) genel havuza girmez: yalnızca o kategori/seri açıkça seçilince
// (ya da kaydın kendi serisi seçilince) kullanılır. Böylece Marvel seçili değilken türler arası dağılım dengeli kalır.
function unlockedBy(it, ff) {
  if (!it.only) return true;
  if (ff.randomMix) return false;
  return ff.categories.includes(it.only) || ff.series.includes(it.only) || Boolean(it.series && ff.series.includes(it.series));
}
// Havuz seçimi yapılmamışken (rastgele / hepsi) herkese açık kayıtlar.
const publicCatalog = () => catalog.filter(it => !it.only);
function filterPool(rawFilter) {
  const ff = sanitizeFilter(rawFilter);
  const hasTag = !ff.randomMix && (ff.categories.length || ff.series.length);
  // Seri çipi aynı adlı bir kategoriyi de kapsar (ör. "Marvel" serisi → kategorisi Marvel olan tüm kayıtlar).
  const tagMatch = it => it.categories.some(c => ff.categories.includes(c) || ff.series.includes(c)) || Boolean(it.series && ff.series.includes(it.series));
  let pool = catalog.filter(it => {
    if (!unlockedBy(it, ff)) return false;
    if (ff.region !== 'all' && it.region !== ff.region) return false;
    if (ff.popLevel !== 'all' && it.pop !== ff.popLevel) return false;
    if (ff.minYear && it.year < ff.minYear) return false;
    if (ff.maxYear && it.year > ff.maxYear) return false;
    if (hasTag && !tagMatch(it)) return false;
    return true;
  });
  if (!pool.length) pool = publicCatalog();
  // TMDB anahtarı yoksa yalnızca anahtarsız çalışan içerik (diziler / elle görselli) oynanır.
  if (!engine.configured()) { const free = pool.filter(it => it.tv || (Array.isArray(it.images) && it.images.length >= engine.MIN_FRAMES)); if (free.length) pool = free; else { const all = publicCatalog().filter(it => it.tv); if (all.length) pool = all; } }
  const ready = pool.filter(engine.playable);
  return ready.length ? ready : pool;
}

// ---- Cevap eşleştirme ----
const digitsOf = s => (String(s).match(/\d+/g) || []).join(',');

function lev(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

// Boşluk/noktalama/büyük-küçük harf/Türkçe karakter farkı ve küçük yazım hatası payı. Rakamlar birebir aynı
// olmalıdır ("Dune 2" ≠ "Dune"). Çok kısa adlarda ("Up") yazım hatası payı yoktur.
function isCorrect(answers, rawGuess) {
  const guess = norm(rawGuess);
  if (!guess) return false;
  const gc = guess.replace(/ /g, ''), gd = digitsOf(guess);
  return (answers || []).some(ans => {
    const a = norm(ans);
    if (!a || digitsOf(a) !== gd) return false;
    const ac = a.replace(/ /g, '');
    if (gc === ac) return true;
    if (exactIndex.has(gc)) return false; // başka bir yapımın tam adı; bulanık eşleşme sayılmaz
    const tol = ac.length <= 4 ? 0 : ac.length <= 8 ? 1 : ac.length <= 14 ? 2 : 3;
    return tol > 0 && Math.abs(gc.length - ac.length) <= tol && lev(gc, ac) <= tol;
  });
}

// ---- İpuçları ve puan ----
const displayTitle = item => item.tr || item.title;
const maskWord = w => [...w].map(ch => (/[\p{L}\p{N}]/u.test(ch) ? '•' : ch)).join('');
const maskOf = title => String(title).split(/\s+/).map(maskWord).join('   ');
const initialsOf = title => String(title).split(/\s+/).map(w => { const cs = [...w]; return cs.map((ch, i) => (i === 0 && /[\p{L}\p{N}]/u.test(ch) ? ch.toLocaleUpperCase('tr-TR') : /[\p{L}\p{N}]/u.test(ch) ? '•' : ch)).join(''); }).join('   ');

const FIRST_PTS = 100, LAST_PTS = 20, WRONG_COST = 10, MAX_WRONG = 6;
const basePoints = (idx, total) => Math.round(FIRST_PTS - (FIRST_PTS - LAST_PTS) * Math.min(Math.max(idx, 0), total - 1) / Math.max(1, total - 1));
const points = (idx, total, wrong = 0) => Math.max(10, basePoints(idx, total) - WRONG_COST * Math.max(0, wrong));

function hintsAt(q, idx) {
  const h = {};
  if (idx >= 2) { h.year = q.year; h.cat = q.cats[0] || ''; }
  if (idx >= 3) h.mask = maskOf(q.title);
  if (idx >= 4 && q.scenes.length >= 5) h.initials = initialsOf(q.title);
  if (q.tr) h.trName = true;
  return h;
}

// ---- Tur hazırlama ----
const dayHash = key => [...String(key)].reduce((h, ch) => ((h * 31) + ch.charCodeAt(0)) >>> 0, 7);

// pool: aday filmler · used: Set (oda içinde tekrarı önler) · dailyKey: verilirse deterministik · budgetMs: toplam bekleme sınırı
async function prepareRound({ pool, used = new Set(), dailyKey = null, offset = 0, budgetMs = 15000 }) {
  if (!engine.configured() && !pool.some(it => it.tv || (Array.isArray(it.images) && it.images.length >= engine.MIN_FRAMES)))
    return { ok: false, reason: 'TMDB_API_KEY tanımlı değil', config: true };
  const t0 = Date.now();
  let order;
  if (dailyKey) {
    const sorted = [...pool].sort((a, b) => a.id.localeCompare(b.id));
    const start = (dayHash(dailyKey) + offset) % Math.max(1, sorted.length);
    order = sorted.map((_, i) => sorted[(start + i) % sorted.length]);
  } else {
    let fresh = pool.filter(it => !used.has('fm:' + it.id));
    if (!fresh.length) { pool.forEach(it => used.delete('fm:' + it.id)); fresh = [...pool]; }
    const mix = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    order = [...mix(fresh.filter(engine.isReady)), ...mix(fresh.filter(it => !engine.isReady(it)))];
  }
  let last = { ok: false, reason: 'uygun film bulunamadı' };
  for (const item of order.slice(0, 8)) {
    const left = budgetMs - (Date.now() - t0);
    if (left <= 0) break;
    const timeout = new Promise(res => setTimeout(() => res({ ok: false, reason: 'zaman aşımı', transient: true }), left));
    const res = await Promise.race([engine.pickFrames(item, engine.MAX_FRAMES, dailyKey), timeout]);
    if (res.ok) { used.add('fm:' + item.id); return { ok: true, item, frames: res.frames }; }
    last = res;
    if (res.transient) break; // ağ/anahtar sorunu: diğer filmleri denemek boşuna
  }
  return { ok: false, reason: last.reason, transient: Boolean(last.transient) };
}

// Her açılan kare ekranda sabit 4,5 sn kalır (son kare dahil); tur süresi kare sayısına göre hesaplanır.
const LEAD_MS = 2500;
const FRAME_MS = 4500;
function stepFor() { return FRAME_MS; }
const roundSecFor = total => Math.ceil((Math.max(1, total) * FRAME_MS) / 1000);

// Sunucu odasında tutulan tur nesnesi (r.q). Alanların bir kısmı (answers, title) oyunculara hiç gönderilmez.
function buildQuestion(item, frames, secs) {
  const total = frames.length;
  // Zorlayıcı ama adil şıklar: önce aynı seriden devam filmleri, sonra benzer kategoriler.
  const label = x => displayTitle(x);
  // `only` kayıtları (Marvel ekstraları) yalnızca Marvel sorularında yanlış şık olarak çıkar.
  const isMarvel = x => x.categories.includes('Marvel');
  const distractors = catalog.filter(x => x.id !== item.id && label(x) !== label(item) && (!x.only || isMarvel(item)));
  const sameSeries = [...(item.series ? distractors.filter(x => x.series === item.series) : []), ...(isMarvel(item) ? distractors.filter(isMarvel) : [])];
  const sameCategory = distractors.filter(x => x.categories.some(c => item.categories.includes(c)));
  const pool = [...new Map([...sameSeries, ...sameCategory, ...distractors].map(x => [x.id, x])).values()];
  const picked = [];
  for (const x of pool) { if (!picked.some(y => label(y) === label(x))) picked.push(x); if (picked.length === 3) break; }
  const options = [label(item), ...picked.map(label)];
  for (let i = options.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [options[i], options[j]] = [options[j], options[i]]; }
  const correctIndex = options.indexOf(label(item));
  return {
    t: '🎞️ Kareden Filmi Bil: Aynı filmin sahne karelerine bak ve adını yaz.', c: item.categories[0] || 'Sinema', u: '',
    filmId: item.id, title: displayTitle(item), orig: item.title, tr: item.tr || '', year: item.year, cats: item.categories,
    answers: item.answers && item.answers.length ? item.answers : [item.title],
    o: options, correctIndex,
    scenes: frames.map((f, k) => ({ label: `Kare ${k + 1}`, img: f.img, alt: f.alt })),
    sceneIndex: 0, stepMs: stepFor(secs, total), nextAt: 0
  };
}

// Oyuncuya giden görünüm. Açılmamış karelerin adresi gönderilmez.
function viewOf(q, revealed, now = Date.now()) {
  const idx = Math.min(q.sceneIndex || 0, q.scenes.length - 1);
  const shown = revealed ? q.scenes : q.scenes.slice(0, idx + 1);
  const v = {
    t: q.t, c: q.c, u: '', x: q.x || '', o: q.o || [], serverNow: now,
    film: {
      index: idx, total: q.scenes.length, serverNow: now, nextAt: q.nextAt || 0,
      frames: shown.map(s => ({ img: s.img, alt: s.alt || '' })),
      hints: hintsAt(q, idx),
      // Ekranda da 100 üzerinden gösterilir (100 = ilk karede en hızlı cevap).
      pts: Math.round(100 * points(idx, q.scenes.length) / (points(0, q.scenes.length) + 100)), nextPts: idx < q.scenes.length - 1 ? Math.round(100 * points(idx + 1, q.scenes.length) / (points(0, q.scenes.length) + 100)) : null,
      maxWrong: MAX_WRONG
    }
  };
  if (revealed) v.film.answer = { title: q.title, orig: q.orig, year: q.year };
  return v;
}

module.exports = {
  catalog, publicCatalog, categories, seriesList, addCustom, addSeries, sanitizeFilter, filterPool,
  isCorrect, norm, points, basePoints, hintsAt, maskOf, initialsOf, displayTitle,
  prepareRound, buildQuestion, viewOf, stepFor, roundSecFor, FRAME_MS, LEAD_MS, MAX_WRONG, engine
};
