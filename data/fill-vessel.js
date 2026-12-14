'use strict';

// Kabı Doldur (v3). Kapta GÖRÜNÜR bir hedef çizgisi vardır. Su, çizgiye yaklaşmadan önce "görünmez bölge"ye girer:
// oyuncular son kısmı göz kararı/zamanlama ile tahmin eder. Görünmez bölgede su hızı küçük bir gizli çarpanla
// (0.90–1.15) değişir; bu çarpan istemciye gönderilmez, böylece sonuç tam hesapla bulunamaz.
// Seviyeler kabın yüksekliğine göre yüzdedir (0–100). Çizgiyi aşmak daha ağır cezalandırılır.

const crypto = require('crypto');
const rnd = n => crypto.randomInt(n);
const SHAPES = ['cylinder', 'glass', 'beaker', 'bottle', 'vase'];

function newRound(round, prevShape) {
  const level = Math.max(1, Number(round) || 1);
  const target = 58 + rnd(33);                                   // çizgi: %58–90
  const gap = Math.min(40, 22 + Math.floor(level * 1.5)) + rnd(7); // görünmez bölgenin uzunluğu (yüzde puan)
  const hideAt = Math.max(15, target - gap);
  const rate = Math.min(46, 24 + level * 1.5) + rnd(9);          // görünür bölgede hız (%/sn)
  const factor = 0.9 + rnd(26) / 100;                            // görünmez bölgede gizli hız çarpanı
  const pool = SHAPES.filter(s => s !== prevShape);
  const shape = pool[rnd(pool.length)];
  return { level, target, hideAt, rate, factor, shape, startedAt: Date.now() };
}

// Basılı tutma süresine (ms) karşılık gelen gerçek su seviyesi.
function levelAt(fv, ms) {
  ms = Math.max(0, Number(ms) || 0);
  const t1 = (fv.hideAt / fv.rate) * 1000;
  const lvl = ms <= t1 ? (ms * fv.rate) / 1000 : fv.hideAt + ((ms - t1) * fv.rate * fv.factor) / 1000;
  return Math.max(0, Math.min(100, lvl));
}

function score(fv, ms) {
  const lvl = levelAt(fv, ms);
  const over = lvl > fv.target;
  const delta = Math.abs(lvl - fv.target);
  let pts = Math.max(0, Math.round(350 * (1 - (over ? 1.8 : 1) * delta / 25)));
  const perfect = delta <= 1.5;
  if (perfect) pts += 50;
  return { lvl: Math.round(lvl * 10) / 10, over, delta, pts, perfect, overflow: lvl >= 100 };
}

module.exports = { newRound, levelAt, score, SHAPES };
