'use strict';
// Maç boyunca istatistik toplar; sonda herkese tek ve birbirinden farklı bir unvan verir.
function track(r, rows, g) {
  if (!r.stats || r.round < r.stats.last) r.stats = { last: 0, p: {} };
  r.stats.last = r.round;
  const best = Math.max(0, ...rows.map(x => x.pts || 0));
  for (const x of rows) {
    const s = r.stats.p[x.n] || (r.stats.p[x.n] = { n: 0, hit: 0, miss: 0, wins: 0, max: 0, run: 0, streak: 0, late: 0, g: {} });
    s.n++;
    if (x.pts > 0) { s.hit++; s.run++; s.streak = Math.max(s.streak, s.run); s.max = Math.max(s.max, x.pts); s.g[g] = (s.g[g] || 0) + x.pts; if (x.pts === best) s.wins++; if (r.cfg.rounds && r.round > r.cfg.rounds / 2) s.late += x.pts; }
    else { s.miss++; s.run = 0; }
  }
}
const sum = (s, ids) => ids.reduce((n, id) => n + (s.g[id] || 0), 0);
const RULES = [
  ['👑 Gecenin Şampiyonu', (s, p) => p.score],
  ['🎵 Müzik Kulağı', s => sum(s, ['song', 'songburst'])],
  ['📚 YKS Kurdu', s => sum(s, ['yks'])],
  ['🎬 Sinema Gurmesi', s => sum(s, ['film', 'animation', 'pixel'])],
  ['⚽ Futbol Alimi', s => sum(s, ['footballer', 'clublogo', 'careerpath', 'duel321'])],
  ['🔤 Kelime Cambazı', s => sum(s, ['wordle', 'kelimelik', 'palavra', 'bagdastirici'])],
  ['📐 Göz Kararı Ustası', s => sum(s, ['guessarena', 'closest', 'fillvessel', 'needlestop', 'timefeel'])],
  ['🦄 Nadir Cevap Avcısı', s => sum(s, ['nadir', 'uniqueanswer', 'smallestunique'])],
  ['🧠 Bilgi Küpü', s => sum(s, ['quiz', 'tf', 'records', 'proverb', 'quote'])],
  ['🔥 Seri Canavarı', s => s.streak >= 2 ? s.streak : 0],
  ['🎯 Keskin Nişancı', s => s.n >= 3 ? s.hit / s.n : 0],
  ['💥 Tek Atışta Servet', s => s.max],
  ['🚀 Son Düzlük Canavarı', s => s.late],
  ['⚡ Tur Fatihi', s => s.wins],
  ['🦁 Cesur Yürek', s => s.miss]
];
const EXTRA = ['🕵️ Gizli Silah', '🃏 Joker', '🧘 Sakin Güç', '🍀 Şans Bekçisi', '🎉 Neşe Kaynağı', '♟️ Sessiz Stratejist', '🌟 Gecenin Sürprizi', '📣 Moral Kaptanı'];
function assign(r) {
  const out = {}, stats = (r.stats && r.stats.p) || {};
  const free = [...r.players.values()].sort((a, b) => b.score - a.score);
  for (const [title, val] of RULES) {
    let win = null, top = 0;
    for (const p of free) { const v = val(stats[p.name] || { g: {}, n: 0 }, p) || 0; if (v > top) { top = v; win = p; } }
    if (win) { out[win.name] = [title]; free.splice(free.indexOf(win), 1); }
  }
  free.forEach((p, i) => { out[p.name] = [EXTRA[i % EXTRA.length] + (i >= EXTRA.length ? ' ' + (Math.floor(i / EXTRA.length) + 1) : '')]; });
  r.stats = null;
  return out;
}
module.exports = { track, assign };
