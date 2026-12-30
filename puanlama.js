'use strict';
// Her turda bir oyuncu en fazla 100 puan alır.
// Oyunların kendi hesabı (ham puan) o oyunda alınabilecek en yüksek ham puana bölünür.
const filmGame = require('./data/film/game');

const CHOICE = ['tf', 'quiz', 'comparison', 'liar', 'animation', 'records', 'proverb', 'quote', 'plate', 'yks', 'bizim', 'logo', 'celebrity', 'celebritytr', 'celebrityworld', 'celebmerge', 'footballer', 'clublogo', 'flag', 'universe'];
const FIXED = {
  shadetile: 300, locationmemory: 300, lasermirrors: 300,
  closest: 260, priceguess: 260, celebrityage: 260,
  emoji: 350, song: 350, songburst: 630, pixel: 200, careerpath: 340,
  wyr: 200, ml: 200, wordle: 220, kelimelik: 180,
  rota: 500, guessarena: 500, timefeel: 450, needlestop: 450, fillvessel: 400,
  mastermind: 485, lightsout: 300, uniqueanswer: 150, smallestunique: 300, different: 300,
  duel321: 100, bagdastirici: 100, haritabul: 400
};

function maxFor(r, g, q, rows) {
  const people = [...r.players.values()].filter(p => !p.bot).length;
  const others = Math.max(1, people - 1);
  if (CHOICE.includes(g)) return 550; // 200 doğru + 250 süre + 100 hız
  if (g === 'film') return filmGame.points(0, ((q.scenes || []).length) || 5, 0) + 100;
  if (g === 'bigger') return q.final ? 210 : 110;
  if (g === 'survey' || g === 'nadir') {
    const all = Object.values(q.scores || {}).map(f => g === 'nadir' ? Math.max(10, (100 - f) * 3) : f * 2);
    return Math.max(1, ...all);
  }
  if (g === 'palavra') return 100 + 50 * others;
  if (g === 'ansiklopedi') return 100 + 50 * others;
  if (g === 'ikidogru' || g === 'ikiyanlis' || g === 'kimyazdi') {
    const writers = (r.party && r.party.texts.size) || people;
    return Math.max(100, (writers - 1) * 100 + others * 50);
  }
  if (g === 'bomba') return Math.max(300, ...rows.map(x => x.pts || 0));
  // tanima, uyum, ibre, isimsehir, ikiharf zaten 100 üzerinden hesaplar
  return FIXED[g] || 100;
}

const scale = (pts, max) => pts > 0 ? Math.max(1, Math.round(100 * pts / max)) : pts;
const cap = pts => Math.min(100, pts);

function snapshot(r) {
  return { players: new Map([...r.players.values()].map(p => [p.id, p.score])), teams: (r.teams || []).map(t => t.score) };
}
// Tur boyunca eklenen puanları 100 üzerinden olacak şekilde yeniden yazar.
// Dönen harita: oyuncu id -> bu turda aldığı puan.
function normalize(r, g, q, rows, before) {
  const max = maxFor(r, g, q, rows), got = new Map();
  for (const p of r.players.values()) {
    const old = before.players.has(p.id) ? before.players.get(p.id) : 0;
    const pts = cap(scale(p.score - old, max));
    p.score = old + pts;
    got.set(p.id, pts);
  }
  // Takım modunda takım, üyelerinin 100 üzerinden puanlarının toplamını alır.
  (r.teams || []).forEach((t, i) => {
    const old = before.teams[i] || 0;
    if (t.score !== old) t.score = old + scale(t.score - old, max);
  });
  for (const row of rows) row.pts = r.mode === 'team' && row.av === '🏳️' ? scale(row.pts, max) : cap(scale(row.pts, max));
  return got;
}
module.exports = { maxFor, normalize, snapshot };
