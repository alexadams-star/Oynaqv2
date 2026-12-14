'use strict';

// Zamanlama oyunları.
//  1) Süreyi Hisset (timefeel): Hedef süre gösterilir, sayaç yoktur. Oyuncu "Başlat"a basar, içinden sayar,
//     hedef süre dolduğunu düşündüğünde "Durdur"a basar. Sapma ne kadar küçükse puan o kadar yüksektir.
//  2) İbreyi Bölgede Durdur (needlestop): İbre döner, renkli bölgenin ortasında durdurulmaya çalışılır.
//     Turlar ilerledikçe ibre hızlanır, bölge daralır.
// Ölçüm istemcide (geçen ms) yapılır; sunucu süreyi tur başlangıcından geçen süreyle sınırlar.

const crypto = require('crypto');
const rnd = n => crypto.randomInt(n);

// ---------- Süreyi Hisset ----------
function newTimeRound(round) {
  const level = Math.max(1, Number(round) || 1);
  const base = 3 + Math.min(level - 1, 8) * 1.1;
  const target = Math.min(18, Math.round((base + rnd(40) / 10) * 2) / 2); // 0,5 sn adımlı
  return { level, target, startedAt: Date.now() };
}

// Her 0,1 sn sapma 20 puan götürür (en fazla 400). 0,1 sn içinde kalan +50 alır.
function scoreTime(tf, ms) {
  const sec = Math.max(0, Number(ms) || 0) / 1000;
  const dev = sec - tf.target;
  const ad = Math.abs(dev);
  const perfect = ad <= 0.1;
  let pts = Math.max(0, Math.round(400 - ad * 10 * 20));
  if (perfect) pts += 50;
  return { sec, dev, pts, perfect };
}

// ---------- İbreyi Bölgede Durdur ----------
function newNeedleRound(round) {
  const level = Math.max(1, Number(round) || 1);
  const half = Math.max(8, Math.round(36 - level * 3.5) + rnd(5) - 2);   // bölgenin yarı genişliği (derece)
  const speed = Math.min(560, 140 + level * 38 + rnd(40));               // derece/sn
  const dir = rnd(2) ? 1 : -1;
  const center = rnd(360);
  const start = (center + 90 + rnd(180)) % 360;                          // ibre bölgeden uzak başlar
  return { level, half, speed, dir, center, start, startedAt: Date.now() };
}

// 0° = yukarı, saat yönünde artar.
function angleAt(nd, ms) {
  return (((nd.start + nd.dir * nd.speed * (Number(ms) || 0) / 1000) % 360) + 360) % 360;
}

function scoreNeedle(nd, ms) {
  const angle = angleAt(nd, ms);
  let d = Math.abs(angle - nd.center) % 360;
  if (d > 180) d = 360 - d;
  const inside = d <= nd.half;
  let pts = inside
    ? 100 + Math.round(300 * (1 - d / nd.half))
    : Math.max(0, Math.round(60 * (1 - (d - nd.half) / 30)));
  const perfect = d <= Math.max(2, nd.half * 0.12);
  if (perfect) pts += 50;
  return { angle: Math.round(angle * 10) / 10, dev: d, inside, pts, perfect };
}

module.exports = { newTimeRound, scoreTime, newNeedleRound, angleAt, scoreNeedle };
