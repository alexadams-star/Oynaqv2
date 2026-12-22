'use strict';
// Açık Artırma (2 kişilik): her ürün için iki oyuncu gizli teklif verir, fazla veren ürünü alır.
// Sekiz ürün bitince site ürünlerin gerçek değerini tek tek açar ve kazananı kendisi seçer.
// Bu dosya yalnızca saf oyun mantığını içerir; oda, zamanlayıcı ve soket işleri server.js içindedir.
const crypto = require('crypto');

const BUDGET = 100;      // Her oyuncunun sanal bütçesi (gerçek para yoktur)
const COUNT = 8;         // Açık artırmaya çıkan ürün sayısı
const BID_MS = 25000;    // Ürün başına teklif süresi
const SHOW_MS = 6000;    // Teklifler açıldıktan sonra sonuç ekranının süresi
const COIN_EXTRA_MS = 1500;
const AP_STEP_MS = 1500; // Değerleme sırasında her ürünün açılma aralığı
const VERDICT_MS = 4200; // "Site karar veriyor" bekleyişi

const rnd = n => crypto.randomInt(n);
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// [simge, ad, gerçek değer (sanal TL), tür]  ·  tür: U = ürün, K = koleksiyon, S = "şey" (deneyim, garip eşya)
// Değer null ise "gizemli kutu": gerçek değeri oyun başında rastgele seçilir ve ipucu verilmez.
const POOL = [
  ['🎮', 'Oyun konsolu', 24, 'U'], ['📱', 'Akıllı telefon', 28, 'U'], ['🎧', 'Kablosuz kulaklık', 14, 'U'], ['⌚', 'Akıllı saat', 17, 'U'],
  ['🚲', 'Bisiklet', 19, 'U'], ['📷', 'Fotoğraf makinesi', 22, 'U'], ['🪑', 'Ergonomik sandalye', 16, 'U'], ['🎸', 'Elektro gitar', 21, 'U'],
  ['💻', 'Dizüstü bilgisayar', 36, 'U'], ['📺', 'Televizyon', 30, 'U'], ['🛴', 'Elektrikli scooter', 26, 'U'], ['🔊', 'Bluetooth hoparlör', 12, 'U'],
  ['🖥️', 'Oyuncu monitörü', 22, 'U'], ['🧳', 'Kabin boy valiz', 11, 'U'], ['☕', 'Espresso makinesi', 18, 'U'], ['🧹', 'Robot süpürge', 20, 'U'],
  ['🎹', 'Dijital piyano', 27, 'U'], ['🔭', 'Teleskop', 17, 'U'], ['🛸', 'Kameralı drone', 32, 'U'], ['🍟', 'Air fryer', 12, 'U'],
  ['👟', 'Spor ayakkabı', 11, 'U'], ['🛏️', 'Ortopedik yatak', 25, 'U'], ['🧊', 'Buzdolabı', 34, 'U'], ['🔋', 'Powerbank', 6, 'U'],
  ['⌨️', 'Mekanik klavye', 10, 'U'], ['🖱️', 'Oyuncu faresi', 7, 'U'], ['⛺', 'Kamp çadırı', 13, 'U'], ['🎤', 'Karaoke seti', 15, 'U'],
  ['🧶', 'Yünlü battaniye', 5, 'U'], ['🪴', 'Büyük salon bitkisi', 6, 'U'], ['🍫', 'Çikolata sepeti', 6, 'U'], ['🎒', 'Sırt çantası', 8, 'U'],
  ['🪙', 'Antika sikke', 15, 'K'], ['🖼️', 'Eski yağlıboya tablo', 29, 'K'], ['📜', 'Eski deniz haritası', 18, 'K'], ['💎', 'Pırlanta yüzük', 44, 'K'],
  ['🏺', 'Antika vazo', 23, 'K'], ['🎻', 'Eski keman', 31, 'K'], ['📻', 'Nostaljik radyo', 11, 'K'], ['🕰️', 'Gümüş cep saati', 20, 'K'],
  ['📚', 'İlk baskı kitap', 25, 'K'], ['🧸', 'Koleksiyon oyuncağı', 13, 'K'], ['🏆', 'Eski turnuva kupası', 7, 'K'], ['🎞️', 'Nadir film makarası', 14, 'K'],
  ['💿', 'Nadir plak', 16, 'K'], ['🦴', 'Dinozor fosili parçası', 33, 'K'], ['☄️', 'Meteor parçası', 38, 'K'], ['🐚', 'Nadir deniz kabuğu', 8, 'K'],
  ['🏖️', 'Bir haftalık tatil', 35, 'S'], ['🍕', 'Bir yıl bedava pizza', 22, 'S'], ['🚀', 'Uzay turu bileti', 45, 'S'], ['🥚', 'Süslü ejderha yumurtası', 20, 'S'],
  ['🪄', 'Sihirli değnek', 12, 'S'], ['🧞', 'Cin şişesi', 28, 'S'], ['👽', 'Küçük UFO maketi', 10, 'S'], ['🤖', 'Evcil robot', 24, 'S'],
  ['🦄', 'Tek boynuzlu at heykeli', 9, 'S'], ['🎟️', 'Konser VIP bileti', 21, 'S'], ['🍽️', 'Ünlü şefle akşam yemeği', 19, 'S'], ['🏝️', 'Bir gün özel ada kiralama', 40, 'S'],
  ['🧙', 'Büyücü şapkası', 5, 'S'], ['🕵️', 'Gizli ajan çantası', 13, 'S'], ['🦖', 'Dinozor kostümü', 6, 'S'], ['🪂', 'Paraşüt atlayışı', 16, 'S'],
  ['🎢', 'Lunapark sınırsız giriş', 14, 'S'], ['🎬', 'Özel sinema salonu bir gece', 12, 'S'], ['🏰', 'Kum kalesi (çok sağlam)', 4, 'S'],
  ['🎁', 'Gizemli kutu', null, 'S']
];
const MYSTERY_VALUES = [3, 5, 8, 38, 45];
const KIND_NAME = { U: 'Ürün', K: 'Koleksiyon', S: 'Şey' };

// Gerçek değeri içine alan, 25 TL genişliğinde bir tahmin aralığı üretir.
function hintRange(v) {
  const off = 3 + rnd(15);
  const lo = Math.floor(Math.max(0, v - off) / 5) * 5;
  return { lo, hi: lo + 25 };
}

function pickItems(count = COUNT) {
  const byKind = k => shuffle(POOL.filter(x => x[3] === k));
  const chosen = [...byKind('U').slice(0, 4), ...byKind('K').slice(0, 2), ...byKind('S').slice(0, 2)];
  // Aynı adlı ürün (iki gizemli kutu) arka arkaya gelmesin diye adlara göre tekilleştir.
  const seen = new Set(), out = [];
  for (const x of shuffle(chosen)) { if (seen.has(x[1])) continue; seen.add(x[1]); out.push(x); }
  return out.slice(0, count).map(([icon, name, value, kind]) => {
    if (value == null) return { icon, name, kind, value: MYSTERY_VALUES[rnd(MYSTERY_VALUES.length)], lo: 0, hi: 50, mystery: true };
    const h = hintRange(value);
    return { icon, name, kind, value, lo: h.lo, hi: h.hi, mystery: false };
  });
}

function create(ids) {
  const budgets = {};
  for (const id of ids) budgets[id] = BUDGET;
  return { ids: [...ids], items: pickItems(), index: 0, stage: 'bid', budgets, bids: {}, log: [], ap: 0, verdict: null, deadline: 0, total: BID_MS, commentary: '' };
}

// Mevcut ürün için teklif süresini başlatır.
function openBidding(a, now = Date.now(), ms = BID_MS) {
  a.stage = 'bid'; a.bids = {}; a.total = ms; a.deadline = now + ms;
}

// Teklifi kaydeder. Dönen: { ok, err?, all? }  (all = iki taraf da teklif verdi)
function bid(a, pid, raw) {
  if (!a || a.stage !== 'bid') return { ok: false, err: 'Şu an teklif verilemez.' };
  if (!a.ids.includes(pid)) return { ok: false, err: 'Bu oyunda yoksun.' };
  if (a.bids[pid] !== undefined) return { ok: false, err: 'Teklifin zaten kilitlendi.' };
  const amount = Number(raw), budget = a.budgets[pid] || 0;
  if (!Number.isInteger(amount) || amount < 0 || amount > budget) return { ok: false, err: `0 ile ${budget} arasında tam sayı teklif ver.` };
  a.bids[pid] = amount;
  return { ok: true, all: a.ids.every(id => a.bids[id] !== undefined) };
}

// Teklifleri açar: fazla veren kazanır ve kendi teklifini öder.
// Eşitlikte (0'dan büyükse) site yazı-tura atar; iki taraf da 0 verdiyse ürün satılmaz.
function resolve(a) {
  const [id1, id2] = a.ids;
  for (const id of a.ids) if (a.bids[id] === undefined) a.bids[id] = 0;
  const b1 = a.bids[id1], b2 = a.bids[id2], item = a.items[a.index];
  let winner = null, price = 0, tie = false, coin = false;
  if (b1 > b2) { winner = id1; price = b1; }
  else if (b2 > b1) { winner = id2; price = b2; }
  else if (b1 > 0) { tie = true; coin = true; winner = rnd(2) ? id1 : id2; price = b1; }
  else tie = true;
  if (winner) a.budgets[winner] -= price;
  const entry = { i: a.index, icon: item.icon, name: item.name, bids: [b1, b2], winner, price, tie, coin };
  a.log.push(entry);
  a.stage = 'show'; a.deadline = 0;
  return entry;
}

// Sonuç ekranından sonra bir sonraki ürüne ya da değerlemeye geçer. 'bid' | 'appraisal' döner.
function next(a, now = Date.now()) {
  a.index++;
  if (a.index >= a.items.length) { a.stage = 'appraisal'; a.ap = 0; a.deadline = 0; return 'appraisal'; }
  openBidding(a, now);
  return 'bid';
}

// Değerlemede bir ürünü daha açar; hepsi açılınca kararı hazırlar. 'appraisal' | 'verdict' döner.
function appraiseStep(a) {
  if (a.stage !== 'appraisal') return a.stage;
  a.ap++;
  if (a.ap >= a.items.length) { a.stage = 'verdict'; a.verdict = judge(a); }
  return a.stage;
}

// Kararı site verir: ürünlerin gerçek değeri + kalan bütçe en yüksek olan kazanır.
// Eşitlikte kalan bütçesi fazla olan, o da eşitse berabere.
function judge(a) {
  const rows = a.ids.map(id => {
    const won = a.log.filter(e => e.winner === id).map(e => ({ i: e.i, price: e.price, value: a.items[e.i].value }));
    const itemsValue = won.reduce((n, x) => n + x.value, 0);
    const spent = won.reduce((n, x) => n + x.price, 0);
    const remaining = a.budgets[id];
    return { id, won, itemsValue, spent, remaining, worth: itemsValue + remaining, profit: itemsValue + remaining - BUDGET };
  });
  const [x, y] = rows;
  let winner = null, reason = 'worth';
  if (x.worth !== y.worth) winner = x.worth > y.worth ? x.id : y.id;
  else if (x.remaining !== y.remaining) { winner = x.remaining > y.remaining ? x.id : y.id; reason = 'budget'; }
  else reason = 'draw';
  let best = null, worst = null;
  for (const r of rows) for (const w of r.won) {
    const d = w.value - w.price;
    if (!best || d > best.diff) best = { id: r.id, i: w.i, diff: d, price: w.price, value: w.value };
    if (!worst || d < worst.diff) worst = { id: r.id, i: w.i, diff: d, price: w.price, value: w.value };
  }
  return { rows, winner, reason, best, worst };
}

// Oyuncu başına skor: toplam değer × 3 + kazanana 200 bonus.
function scoreOf(a, id) {
  const v = a.verdict; if (!v) return 0;
  const r = v.rows.find(x => x.id === id); if (!r) return 0;
  return Math.max(0, r.worth * 3) + (v.winner === id ? 200 : 0);
}

// Kısa Türkçe karar yorumu (Gemini yoksa bu kullanılır).
function commentaryText(a, names) {
  const v = a.verdict; if (!v) return '';
  const nm = id => names[id] || 'Oyuncu';
  const [x, y] = v.rows;
  const head = v.winner
    ? `Site kararını verdi: ${nm(v.winner)} kazandı. ${nm(x.id)} ${x.worth}, ${nm(y.id)} ${y.worth} TL değerine ulaştı.`
    : `Site kararını verdi: berabere! İkiniz de ${x.worth} TL değerine ulaştınız.`;
  const bits = [];
  if (v.best && v.best.diff > 0) { const it = a.items[v.best.i]; bits.push(`En büyük kelepir: ${nm(v.best.id)}, ${it.icon} ${it.name} ürününü ${v.best.price} TL'ye aldı, değeri ${v.best.value} TL.`); }
  if (v.worst && v.worst.diff < 0) { const it = a.items[v.worst.i]; bits.push(`En pahalı hata: ${nm(v.worst.id)}, ${it.icon} ${it.name} için ${v.worst.price} TL ödedi, değeri ${v.worst.value} TL.`); }
  return [head, ...bits].join(' ');
}

// Oyuncuya özel görünüm. Gerçek değerler yalnızca değerleme açtıkça (ya da oyun bitince) görünür.
function view(a, pid, ctx = {}) {
  const names = ctx.names || {}, now = ctx.now || Date.now(), ended = Boolean(ctx.ended);
  const meIdx = a.ids.indexOf(pid), foeId = meIdx >= 0 ? a.ids[1 - meIdx] : null;
  const idxOf = id => (id == null ? -1 : a.ids.indexOf(id));
  const players = a.ids.map(id => ({
    name: names[id] || 'Oyuncu',
    budget: a.budgets[id],
    won: a.log.filter(e => e.winner === id).map(e => ({ icon: e.icon, name: e.name, price: e.price }))
  }));
  const log = a.log.map(e => ({ i: e.i, icon: e.icon, name: e.name, bids: e.bids, winner: idxOf(e.winner), price: e.price, tie: e.tie, coin: e.coin }));
  const stage = ended ? 'done' : a.stage;
  const out = { stage, count: a.items.length, index: Math.min(a.index, a.items.length - 1), meIdx, players, log, commentary: a.commentary || '' };
  const cur = a.items[a.index];
  if (stage === 'bid' && cur) {
    out.item = { n: a.index + 1, icon: cur.icon, name: cur.name, kind: KIND_NAME[cur.kind] || 'Ürün', lo: cur.lo, hi: cur.hi, mystery: cur.mystery };
    out.me = { budget: a.budgets[pid] || 0, bid: a.bids[pid] === undefined ? null : a.bids[pid] };
    out.foeLocked = foeId != null && a.bids[foeId] !== undefined;
    out.clock = { left: Math.max(0, a.deadline - now), total: a.total };
  } else if (stage === 'show') {
    out.last = log[log.length - 1] || null;
    out.item = cur ? { n: a.index + 1, icon: cur.icon, name: cur.name, kind: KIND_NAME[cur.kind] || 'Ürün' } : null;
    out.me = { budget: a.budgets[pid] || 0, bid: null };
  }
  if (stage === 'appraisal' || stage === 'verdict' || stage === 'done') {
    const upTo = stage === 'appraisal' ? a.ap : a.items.length;
    out.ap = upTo;
    out.reveal = a.items.slice(0, upTo).map((it, i) => {
      const e = a.log[i];
      return { i, icon: it.icon, name: it.name, value: it.value, owner: e ? idxOf(e.winner) : -1, price: e ? e.price : 0 };
    });
    out.tally = a.ids.map((id, k) => {
      const got = out.reveal.filter(r => r.owner === k).reduce((n, r) => n + r.value, 0);
      return { name: names[id] || 'Oyuncu', items: got, budget: a.budgets[id], worth: got + a.budgets[id] };
    });
  }
  if ((stage === 'verdict' || stage === 'done') && a.verdict) {
    const v = a.verdict;
    out.verdict = {
      winner: idxOf(v.winner), reason: v.reason,
      rows: v.rows.map(r => ({ spent: r.spent, remaining: r.remaining, itemsValue: r.itemsValue, worth: r.worth, profit: r.profit, count: r.won.length })),
      best: v.best ? { owner: idxOf(v.best.id), icon: a.items[v.best.i].icon, name: a.items[v.best.i].name, price: v.best.price, value: v.best.value } : null,
      worst: v.worst ? { owner: idxOf(v.worst.id), icon: a.items[v.worst.i].icon, name: a.items[v.worst.i].name, price: v.worst.price, value: v.worst.value } : null
    };
  }
  return out;
}

module.exports = {
  BUDGET, COUNT, BID_MS, SHOW_MS, COIN_EXTRA_MS, AP_STEP_MS, VERDICT_MS, POOL, KIND_NAME,
  create, openBidding, bid, resolve, next, appraiseStep, judge, scoreOf, commentaryText, view
};
