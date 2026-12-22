'use strict';
// Cevap şekli: oyun başına "şıklı" veya "şıksız" oynama.
//   auto : oyunun kendi hali (değişiklik yok)
//   opts : yazarak/sayı girerek cevaplanan oyunlara 4 şık eklenir
//   open : şıklı oyunlarda şıklar gizlenir, cevap yazılır
// Bu dosya yalnızca saf yardımcıları içerir; oda/soket mantığı server.js içindedir.

const MODES = ['auto', 'opts', 'open'];
const PERSON_GAMES = new Set(['celebrity', 'celebritytr', 'celebrityworld', 'footballer']);
const VISUAL_OPEN = ['logo', 'celebrity', 'celebritytr', 'celebrityworld', 'footballer', 'clublogo', 'flag', 'universe'];

// Şıksız (yazarak) oynanabilen, doğal olarak şıklı oyunlar.
const OPEN_GAMES = new Set(['quiz', 'yks', 'proverb', 'quote', 'plate', 'animation', 'records', ...VISUAL_OPEN, 'song', 'songburst', 'film']);
// Şıklı oynanabilen, doğal olarak yazarak/sayıyla cevaplanan oyunlar.
const OPTS_GAMES = new Set(['emoji', 'pixel', 'careerpath', 'closest', 'priceguess', 'celebrityage']);
const NUMERIC_GAMES = new Set(['closest', 'priceguess', 'celebrityage']);

const normMode = m => (MODES.includes(m) ? m : 'auto');
const supports = (mode, gameId) => (mode === 'open' ? OPEN_GAMES.has(gameId) : mode === 'opts' ? OPTS_GAMES.has(gameId) : false);
// Yazarak oynanan her oyunda yanlış tahmin sonrası bekleme ve hak sayısı.
const WRONG_WAIT_MS = 1500;
const maxTries = (gameId, filmMax = 6) => (gameId === 'film' ? filmMax : 3);

const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const digitsOnly = s => String(s).replace(/\D/g, '');

function lev(a, b) {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

// Büyük/küçük harf, Türkçe karakter, noktalama ve küçük yazım hatası payı. Cevap bir sayı içeriyorsa sayılar birebir aynı olmalıdır.
function matches(answers, raw) {
  const g = fold(raw);
  if (g.length < 2) return false;
  const gc = g.replace(/ /g, ''), gd = digitsOnly(g);
  return (answers || []).some(ans => {
    const x = fold(ans);
    if (!x) return false;
    const xc = x.replace(/ /g, ''), xd = digitsOnly(x);
    if (xd) {
      if (gd !== xd) return false;
      const letters = s => s.replace(/[\d\s]/g, '');
      if (!letters(g) && letters(x).length <= 8) return true; // yalnız sayıyı yazdı: "300000" ↔ "300.000 km/s"
    } else if (gd) return false; // "Dune 2" ≠ "Dune"
    if (gc === xc) return true;
    const tol = xc.length <= 4 ? 0 : xc.length <= 8 ? 1 : xc.length <= 14 ? 2 : 3;
    if (tol > 0 && Math.abs(gc.length - xc.length) <= tol && lev(gc, xc) <= tol) return true;
    if (xc.length >= 4 && (' ' + g + ' ').includes(' ' + x + ' ')) return true; // "Ankara şehri"
    return xc.length >= 5 && gc.length >= 5 && gc.length >= xc.length * 0.6 && xc.includes(gc); // cevabın büyük kısmı
  });
}

// Yazarak cevaplanabilir bir soru mu? ("Hangisi yanlıştır?" gibi seçeneğe bağlı sorular elenir.)
const BAD_QUESTION = /(aşağıdaki|yukarıdaki|hangileri|yanlış|değildir|değil\s*\?|hariç|dışında|hiçbiri|hepsi|bulunmaz|\bbiri\b|biridir|birisi|doğru(dur)? (olan|ifade))/i;
const BAD_START = /^\s*hangisi/i; // "Hangisi bir gezegendir?" gibi birden çok doğru cevabı olabilen sorular
const BAD_OPTION = /^(hepsi|hiçbiri|yukarıdakilerin|hepsi de|doğru|yanlış|evet|hayır)\b/i;
function typable(item) {
  if (!item || !Array.isArray(item.o)) return false;
  const ans = item.o[item.v];
  if (typeof ans !== 'string') return false;
  const a = ans.trim();
  if (a.length < (/^\d+$/.test(a) ? 1 : 2) || a.length > 34 || a.split(/\s+/).length > 4) return false;
  const t = String(item.t || '');
  if (BAD_QUESTION.test(t) || BAD_START.test(t)) return false;
  if (item.o.some(x => BAD_OPTION.test(String(x).trim()))) return false;
  return /^[\p{L}\p{N}\s.,'’\-:°%]+$/u.test(a);
}
// Havuzdan yazılabilir soruları seçer; çok azsa havuz olduğu gibi kalır.
function openPool(pool, minLeft = 3) {
  const f = (pool || []).filter(typable);
  return f.length >= minLeft ? f : pool;
}

const stripParens = s => String(s || '').replace(/\s*[([].*?[)\]]\s*/g, ' ').replace(/\s+/g, ' ').trim();

// Şıksız modda kabul edilen cevaplar (şıklı sorunun doğru şıkkı + varsa takma adlar).
function answersFor(gameId, q) {
  if (!q) return [];
  if (gameId === 'film') return [...(q.answers || []), q.o && q.o[q.correctIndex]].filter(Boolean);
  if (gameId === 'song' || gameId === 'songburst') return [q.title, stripParens(q.title)].filter(Boolean);
  const main = q.o && q.o[q.v];
  const list = [main, ...(Array.isArray(q._alts) ? q._alts : [])].filter(x => typeof x === 'string' && x);
  if (PERSON_GAMES.has(gameId) && main) {
    const parts = String(main).split(/\s+/);
    if (parts.length >= 2 && parts[parts.length - 1].length >= 4) list.push(parts[parts.length - 1]); // yalnız soyadı
  }
  return [...new Set(list)];
}

function isCorrect(gameId, q, raw, ctx = {}) {
  if (gameId === 'film' && ctx.filmIsCorrect) return ctx.filmIsCorrect(q.answers, raw) || matches(answersFor(gameId, q), raw);
  return matches(answersFor(gameId, q), raw);
}

// Doğru cevabın gösterim metni.
function displayAnswer(gameId, q) {
  if (gameId === 'song' || gameId === 'songburst') return `${q.title} — ${q.artist}`;
  if (gameId === 'film') return q.o && q.o[q.correctIndex] != null ? q.o[q.correctIndex] : q.title;
  return q.o && q.o[q.v] != null ? q.o[q.v] : '';
}

// ---- Şıklı mod: 4 şık üretimi ----
function pickDistinct(candidates, correct, count, rnd) {
  const seen = new Set([fold(correct)]);
  const out = [];
  for (const c of candidates) {
    const k = fold(c);
    if (!k || seen.has(k)) continue;
    seen.add(k); out.push(c);
    if (out.length >= count) break;
  }
  return out;
}
const sampleOrder = (arr, rnd) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function textOptions(correct, preferred, others, rnd) {
  const picks = pickDistinct([...sampleOrder(preferred, rnd), ...sampleOrder(others, rnd)], correct, 3, rnd);
  if (picks.length < 3) return null;
  const o = sampleOrder([correct, ...picks], rnd);
  return { o, correct: o.indexOf(correct) };
}

const fmtNum = n => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 3 });
function numericOptions(v, unit, isAge, rnd, isYear = false) {
  const dec = Number.isInteger(v) ? 0 : Math.min(3, (String(v).split('.')[1] || '').length);
  const tidy = x => {
    if (isAge) return Math.round(x);
    if (dec > 0) return Number(x.toFixed(Math.max(1, Math.min(2, dec))));
    const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.abs(x) || 1)) - 1)); // 2 anlamlı basamak
    return Math.round(x / mag) * mag;
  };
  let cands;
  if (isYear) {
    cands = [-120, -80, -50, -30, -20, -12, -8, -5, 5, 8, 12, 20, 30, 50, 80].map(d => v + d).filter(x => x >= 1 && x <= 2026);
  } else if (isAge) {
    cands = [-12, -9, -7, -5, -4, -3, -2, 2, 3, 4, 5, 7, 9, 12].map(d => v + d).filter(x => x >= 1 && x <= 110);
  } else {
    const lows = [0.4, 0.5, 0.65, 0.8], highs = [1.25, 1.5, 2, 2.5];
    cands = [...sampleOrder(lows, rnd).slice(0, 2), ...sampleOrder(highs, rnd).slice(0, 2)].map(f => tidy(v * f));
    cands = [...cands, ...sampleOrder([0.3, 0.9, 1.1, 3], rnd).map(f => tidy(v * f))];
  }
  const out = [];
  for (const c of sampleOrder(cands, rnd)) {
    if (!(c > 0) || c === v || out.includes(c)) continue;
    if (!isAge && !isYear && Math.abs(c - v) / Math.abs(v || 1) < 0.1) continue;
    if (isYear && out.some(o => Math.abs(o - c) < 4)) continue;
    out.push(c);
    if (out.length === 3) break;
  }
  if (out.length < 3) return null;
  const nums = sampleOrder([v, ...out], rnd);
  const label = n => (isYear ? String(n) : fmtNum(n)) + (unit ? ' ' + unit : '');
  return { o: nums.map(label), nums, correct: nums.indexOf(v) };
}

// ctx: { emojiBank, pixelPool, careerPlayers, rnd(n) }
function buildOptions(gameId, q, ctx) {
  const rnd = ctx.rnd;
  if (gameId === 'emoji') {
    const bank = (ctx.emojiBank || []).filter(x => x && x.x && x.x !== q.v);
    const same = bank.filter(x => x.c === q.c).map(x => x.x);
    return textOptions(q.v, same, bank.map(x => x.x), rnd);
  }
  if (gameId === 'pixel') {
    const pool = (ctx.pixelPool || []).filter(x => x && x.name && x.name !== q.title);
    const same = pool.filter(x => x.c === q.c).map(x => x.name);
    return textOptions(q.title, same, pool.map(x => x.name), rnd);
  }
  if (gameId === 'careerpath') {
    const item = q._item || {};
    const pool = (ctx.careerPlayers || []).filter(x => x && x.name && x.name !== q.name);
    const same = pool.filter(x => x.pos === item.pos || x.natCode === item.natCode).map(x => x.name);
    return textOptions(q.name, same, pool.map(x => x.name), rnd);
  }
  if (NUMERIC_GAMES.has(gameId) && Number.isFinite(q.v)) return numericOptions(q.v, q.u || '', gameId === 'celebrityage', rnd, String(q.u || '').toLowerCase() === 'yıl');
  return null;
}

module.exports = {
  MODES, OPEN_GAMES, OPTS_GAMES, NUMERIC_GAMES, WRONG_WAIT_MS,
  normMode, supports, maxTries, fold, matches, typable, openPool, answersFor, isCorrect, displayAnswer, buildOptions
};
