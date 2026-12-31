'use strict';
// Haftalık skor tablosu · gece özeti · odaya özel sorular
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/* ---------- Haftalık skor tablosu ---------- */
const FILE = process.env.SKOR_DOSYASI || path.join(__dirname, 'skor.json');
const week = () => {
  const d = new Date(Date.now() + 3 * 3600e3); // Türkiye saati
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};
let data = { week: week(), players: {} };
try { const x = JSON.parse(fs.readFileSync(FILE, 'utf8')); if (x && x.players) data = x; } catch (e) {}
function roll() { if (data.week !== week()) data = { week: week(), players: {} }; }
function record(r) {
  if (r.solo) return;
  const humans = [...r.players.values()].filter(p => !p.bot);
  if (humans.length < 2) return; // tek başına puan kasılmasın
  roll();
  const score = p => (r.mode === 'team' && p.team != null && r.teams[p.team] ? r.teams[p.team].score : p.score) || 0;
  const best = Math.max(...humans.map(score));
  if (best <= 0) return;
  for (const p of humans) {
    const key = '=' + String(p.name).toLocaleLowerCase('tr-TR');
    const row = data.players[key] || (data.players[key] = { name: p.name, av: p.av, pts: 0, games: 0, wins: 0 });
    row.name = p.name; row.av = p.av; row.pts += score(p); row.games++; if (score(p) === best) row.wins++;
  }
  fs.writeFile(FILE, JSON.stringify(data), () => {});
}
function serve(req, res, urlPath) {
  if (urlPath !== '/skor.json') return false;
  roll();
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ week: data.week, top: Object.values(data.players).sort((a, b) => b.pts - a.pts).slice(0, 10) }));
  return true;
}

/* ---------- Gece özeti ---------- */
function log(r, rows) {
  const night = r.nightLog || (r.nightLog = new Map());
  for (const x of rows) {
    const s = night.get(x.n) || { name: x.n, av: x.av || '🎮', pts: 0, right: 0, wrong: 0, rounds: 0, fast: null };
    night.set(x.n, s);
    s.rounds++; s.pts += x.pts || 0;
    if (x.pts > 0) s.right++; else s.wrong++;
  }
  // En hızlı doğru cevap
  for (const [pid, a] of r.ans || []) {
    const p = r.players.get(pid), s = p && night.get(p.name);
    const row = p && rows.find(x => x.n === p.name);
    if (!s || !row || !(row.pts > 0) || !a.t) continue;
    const sec = (a.t - (r.startedAt || r.deadline - (r.activeSec || 20) * 1000)) / 1000;
    if (sec > 0 && (s.fast === null || sec < s.fast)) s.fast = Math.round(sec * 10) / 10;
  }
}
const summary = r => (r.nightLog ? [...r.nightLog.values()].sort((a, b) => b.pts - a.pts) : []);

/* ---------- Odaya özel sorular ---------- */
const MAX = 40;
const clean = (s, n) => String(typeof s === 'string' ? s : '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
function add(r, p, v) {
  if (!v || !Array.isArray(v.o)) return 'Soru eksik.';
  const t = clean(v.t, 140), right = clean(v.o[0], 60);
  const wrong = [1, 2, 3].map(i => clean(v.o[i], 60)).filter(Boolean);
  if (t.length < 3 || !right || !wrong.length) return 'Soru, doğru cevap ve en az bir yanlış cevap yaz.';
  if (new Set([right, ...wrong]).size !== wrong.length + 1) return 'Şıklar birbirinden farklı olmalı.';
  r.custom = r.custom || [];
  if (r.custom.length >= MAX) return `Bir odaya en fazla ${MAX} soru eklenebilir.`;
  r.custom.push({ id: crypto.randomBytes(5).toString('hex'), by: p.id, byName: p.name, t, right, wrong });
  return null;
}
function remove(r, p, id) {
  r.custom = (r.custom || []).filter(q => !(q.id === id && (q.by === p.id || r.host === p.id)));
}
// Doğru cevaplar yalnızca soruyu yazana gider.
const customView = (r, p) => (r.custom || []).map(q => ({ id: q.id, byName: q.byName, t: q.by === p.id ? q.t : null, can: q.by === p.id || r.host === p.id }));
function question(r) {
  const list = r.custom || [];
  if (!list.length) return { t: 'Henüz soru eklenmedi. Lobideki “Kendi sorunu ekle” bölümünden ekleyin.', o: [], c: 'Bizim Sorular', u: '', x: '', skipped: true };
  r.usedKeys = r.usedKeys || new Set();
  let fresh = list.filter(q => !r.usedKeys.has('own:' + q.id));
  if (!fresh.length) fresh = list;
  const q = fresh[crypto.randomInt(fresh.length)];
  r.usedKeys.add('own:' + q.id);
  const o = [q.right, ...q.wrong];
  for (let i = o.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [o[i], o[j]] = [o[j], o[i]]; }
  return { t: q.t, o, v: o.indexOf(q.right), by: q.by, c: 'Soran: ' + q.byName, u: '', x: 'Soruyu yazan puan almaz.' };
}

module.exports = { record, serve, log, summary, add, remove, customView, question };
