'use strict';
// "Hangisi Daha Büyük?" veri seti. Her grup tek bir ölçüyü (yükseklik, ağırlık, hasılat…) paylaşan
// nesneleri içerir; oyun aynı gruptan iki nesne seçip hangisinin değerinin büyük olduğunu sorar.
// Değerler yuvarlak/yaklaşık olabilir; sorularda yalnızca oran farkı belirgin ya da güvenilir çiftler çıkar.
// Öğe biçimi: [ad, emoji, değer]

const CATEGORIES = ['Coğrafya', 'Hayvanlar', 'Bilim', 'Tarih', 'Spor', 'Film', 'Müzik', 'Genel kültür'];

const GROUPS = [
  // ───────── Coğrafya
  { id: 'dag-yukseklik', cat: 'Coğrafya', dim: 'Rakım', ask: 'Hangisi daha yüksek?', unit: 'm', items: [
    ['Everest', '🏔️', 8849], ['K2', '🏔️', 8611], ['Kilimanjaro', '🌋', 5895], ['Elbrus', '🏔️', 5642], ['Ağrı Dağı', '🏔️', 5137],
    ['Mont Blanc', '🏔️', 4806], ['Matterhorn', '⛰️', 4478], ['Fuji Dağı', '🗻', 3776], ['Erciyes', '🌋', 3917], ['Uludağ', '⛰️', 2543], ['Olimpos (Yunanistan)', '⛰️', 2918]
  ] },
  { id: 'nehir-uzunluk', cat: 'Coğrafya', dim: 'Uzunluk', ask: 'Hangisi daha uzun?', unit: 'km', approx: true, items: [
    ['Nil', '🏞️', 6650], ['Amazon', '🌿', 6400], ['Yangtze', '🏞️', 6300], ['Volga', '🏞️', 3531], ['Tuna', '🏞️', 2850], ['Fırat', '🏞️', 2800],
    ['Dicle', '🏞️', 1900], ['Kızılırmak', '🏞️', 1355], ['Ren', '🏞️', 1230], ['Seine', '🥖', 777], ['Thames', '🏞️', 346]
  ] },
  { id: 'ulke-alan', cat: 'Coğrafya', dim: 'Yüzölçümü', ask: 'Hangisinin yüzölçümü daha büyük?', unit: 'km²', approx: true, items: [
    ['Rusya', '🇷🇺', 17098000], ['Kanada', '🇨🇦', 9985000], ['ABD', '🇺🇸', 9834000], ['Çin', '🇨🇳', 9597000], ['Brezilya', '🇧🇷', 8516000],
    ['Avustralya', '🇦🇺', 7692000], ['Hindistan', '🇮🇳', 3287000], ['Arjantin', '🇦🇷', 2780000], ['Mısır', '🇪🇬', 1010000], ['Türkiye', '🇹🇷', 783562],
    ['Fransa', '🇫🇷', 643801], ['Japonya', '🇯🇵', 377975], ['Almanya', '🇩🇪', 357600], ['İtalya', '🇮🇹', 301340], ['İngiltere', '🇬🇧', 243610],
    ['Yunanistan', '🇬🇷', 131957], ['Portekiz', '🇵🇹', 92212], ['Hollanda', '🇳🇱', 41850]
  ] },
  { id: 'ulke-nufus', cat: 'Coğrafya', dim: 'Nüfus', ask: 'Hangisinin nüfusu daha fazla?', unit: 'milyon kişi', approx: true, items: [
    ['Hindistan', '🇮🇳', 1428], ['Çin', '🇨🇳', 1410], ['ABD', '🇺🇸', 335], ['Endonezya', '🇮🇩', 277], ['Nijerya', '🇳🇬', 224], ['Brezilya', '🇧🇷', 216],
    ['Japonya', '🇯🇵', 124], ['Mısır', '🇪🇬', 112], ['Türkiye', '🇹🇷', 85], ['Almanya', '🇩🇪', 84], ['Fransa', '🇫🇷', 68], ['İtalya', '🇮🇹', 59],
    ['Hollanda', '🇳🇱', 17.6], ['Yunanistan', '🇬🇷', 10.4], ['İsveç', '🇸🇪', 10.5]
  ] },
  { id: 'goller', cat: 'Coğrafya', dim: 'Yüzölçümü', ask: 'Hangi gölün yüzölçümü daha büyük?', unit: 'km²', approx: true, items: [
    ['Hazar Denizi', '🌊', 371000], ['Superior Gölü', '🌊', 82100], ['Victoria Gölü', '🌊', 68800], ['Baykal Gölü', '🏞️', 31722], ['Cenevre Gölü', '🏞️', 580],
    ['Van Gölü', '🏞️', 3755], ['Tuz Gölü', '🧂', 1665], ['Beyşehir Gölü', '🏞️', 650], ['Eğirdir Gölü', '🏞️', 482]
  ] },

  // ───────── Hayvanlar
  { id: 'hayvan-agirlik', cat: 'Hayvanlar', dim: 'Ağırlık', ask: 'Hangisi daha ağır?', unit: 'kg', approx: true, items: [
    ['Mavi balina', '🐋', 150000], ['Afrika fili', '🐘', 6000], ['Beyaz gergedan', '🦏', 2300], ['Su aygırı', '🦛', 1500], ['Zürafa', '🦒', 1200],
    ['Kutup ayısı', '🐻‍❄️', 450], ['Kaplan', '🐅', 220], ['Yunus', '🐬', 200], ['Aslan', '🦁', 190], ['Goril', '🦍', 160], ['Dev panda', '🐼', 100],
    ['İnsan', '🧍', 70], ['Kanguru', '🦘', 66], ['İmparator penguen', '🐧', 30], ['Kedi', '🐈', 4.5], ['Tavşan', '🐇', 2]
  ] },
  { id: 'hayvan-hiz', cat: 'Hayvanlar', dim: 'Hız', ask: 'Hangisi daha hızlı koşar/yüzer?', unit: 'km/sa', approx: true, items: [
    ['Çita', '🐆', 110], ['Yelken balığı', '🐟', 110], ['At', '🐎', 88], ['Aslan', '🦁', 80], ['Tazı', '🐕', 72], ['Tavşan', '🐇', 70], ['Devekuşu', '🐦', 70],
    ['Zürafa', '🦒', 60], ['Yunus', '🐬', 55], ['Kedi', '🐈', 48], ['Usain Bolt', '🏃', 44], ['Fil', '🐘', 40], ['Kaplumbağa', '🐢', 0.3], ['Salyangoz', '🐌', 0.05]
  ] },

  // ───────── Bilim
  { id: 'gezegen-cap', cat: 'Bilim', dim: 'Çap', ask: 'Hangisinin çapı daha büyük?', unit: 'km', approx: true, items: [
    ['Güneş', '☀️', 1391000], ['Jüpiter', '🪐', 139820], ['Satürn', '🪐', 116460], ['Uranüs', '🔵', 50724], ['Neptün', '🔵', 49244], ['Dünya', '🌍', 12742],
    ['Venüs', '🌕', 12104], ['Mars', '🔴', 6779], ['Merkür', '⚫', 4879], ['Ay', '🌙', 3474]
  ] },
  { id: 'gunes-uzaklik', cat: 'Bilim', dim: 'Güneş’e uzaklık', ask: 'Hangisi Güneş’ten daha uzakta?', unit: 'milyon km', approx: true, items: [
    ['Merkür', '⚫', 58], ['Venüs', '🌕', 108], ['Dünya', '🌍', 150], ['Mars', '🔴', 228], ['Jüpiter', '🪐', 778], ['Satürn', '🪐', 1434], ['Uranüs', '🔵', 2871], ['Neptün', '🔵', 4495]
  ] },
  { id: 'hizlar', cat: 'Bilim', dim: 'Hız', ask: 'Hangisi daha hızlı?', unit: 'km/sa', approx: true, items: [
    ['Işık', '💡', 1079252849], ['Dünya’nın Güneş çevresindeki hızı', '🌍', 107000], ['Uluslararası Uzay İstasyonu', '🛰️', 27600], ['Ses (havada)', '🔊', 1235],
    ['Yolcu uçağı', '✈️', 900], ['Hızlı tren rekoru', '🚄', 575], ['Otoyolda otomobil', '🚗', 120], ['Bisiklet', '🚲', 20]
  ] },

  // ───────── Tarih
  { id: 'yapi-yasi', cat: 'Tarih', dim: 'Yaş', ask: 'Hangisi daha eski?', unit: 'yıl', approx: true, items: [
    ['Stonehenge', '🪨', 5000], ['Giza Piramidi', '🔺', 4600], ['Büyük Sfenks', '🦁', 4500], ['Kolezyum', '🏛️', 1946], ['Ayasofya', '🕌', 1489],
    ['Topkapı Sarayı', '🏰', 567], ['Galata Kulesi', '🗼', 678], ['Sultanahmet Camii', '🕌', 410], ['Taj Mahal', '🕌', 373], ['Özgürlük Heykeli', '🗽', 140],
    ['Eyfel Kulesi', '🗼', 137], ['Anıtkabir', '🏛️', 73]
  ] },

  // ───────── Spor
  { id: 'stadyum', cat: 'Spor', dim: 'Kapasite', ask: 'Hangi stadyumun kapasitesi daha büyük?', unit: 'kişi', approx: true, items: [
    ['Camp Nou', '🏟️', 99000], ['Wembley', '🏟️', 90000], ['Santiago Bernabéu', '🏟️', 83000], ['Signal Iduna Park', '🏟️', 81000],
    ['Maracanã', '🏟️', 78800], ['Atatürk Olimpiyat Stadyumu', '🏟️', 76000], ['Allianz Arena', '🏟️', 75000], ['Old Trafford', '🏟️', 74000],
    ['Chelsea Stamford Bridge', '🏟️', 40300]
  ] },
  { id: 'saha-uzunluk', cat: 'Spor', dim: 'Uzunluk', ask: 'Hangisinin oyun alanı daha uzun?', unit: 'm', approx: true, items: [
    ['Atletizm pisti (tur)', '🏃', 400], ['Amerikan futbolu sahası', '🏈', 110], ['Futbol sahası', '⚽', 105], ['Ragbi sahası', '🏉', 100], ['Olimpik havuz', '🏊', 50],
    ['Basketbol sahası', '🏀', 28], ['Tenis kortu', '🎾', 23.77], ['Voleybol sahası', '🏐', 18], ['Masa tenisi masası', '🏓', 2.74]
  ] },
  { id: 'top-cap', cat: 'Spor', dim: 'Çap', ask: 'Hangi topun çapı daha büyük?', unit: 'cm', approx: true, items: [
    ['Basketbol topu', '🏀', 24], ['Futbol topu', '⚽', 22], ['Bovling topu', '🎳', 21.8], ['Voleybol topu', '🏐', 21], ['Tenis topu', '🎾', 6.7],
    ['Bilardo topu', '🎱', 5.7], ['Golf topu', '⛳', 4.27], ['Masa tenisi topu', '🏓', 4]
  ] },

  // ───────── Film
  { id: 'film-hasilat', cat: 'Film', dim: 'Gişe hasılatı', ask: 'Hangi filmin dünya çapındaki hasılatı daha yüksek?', unit: 'milyar $', approx: true, items: [
    ['Avatar', '🎬', 2.92], ['Avengers: Endgame', '🎬', 2.80], ['Avatar: Suyun Yolu', '🎬', 2.32], ['Titanic', '🚢', 2.26], ['Star Wars: Güç Uyanıyor', '🎬', 2.07],
    ['Avengers: Sonsuzluk Savaşı', '🎬', 2.05], ['Örümcek Adam: Eve Dönüş Yok', '🕷️', 1.92], ['Ters Yüz 2', '🎬', 1.70], ['Aslan Kral (2019)', '🦁', 1.66],
    ['Barbie', '🎬', 1.44], ['Karlar Ülkesi 2', '❄️', 1.45]
  ] },
  { id: 'film-sure', cat: 'Film', dim: 'Süre', ask: 'Hangi film daha uzun?', unit: 'dk', approx: true, items: [
    ['Rüzgâr Gibi Geçti', '🎬', 238], ['Baba 2', '🎬', 202], ['Yüzüklerin Efendisi: Kralın Dönüşü', '💍', 201], ['Titanic', '🚢', 195], ['Avengers: Endgame', '🎬', 181],
    ['Oppenheimer', '🎬', 180], ['Yüzüklerin Efendisi: Yüzük Kardeşliği', '💍', 178], ['Baba', '🎬', 175], ['Başlangıç', '🎬', 148], ['Esaretin Bedeli', '🎬', 142], ['Shrek', '🧅', 90],
    ['Oyuncak Hikâyesi', '🤠', 81]
  ] },

  // ───────── Müzik
  { id: 'sarki-sure', cat: 'Müzik', dim: 'Süre', ask: 'Hangi şarkı daha uzun?', unit: 'dk', approx: true, items: [
    ['November Rain – Guns N’ Roses', '🎸', 8.95], ['Stairway to Heaven – Led Zeppelin', '🎸', 8.03], ['Hey Jude – The Beatles', '🎵', 7.18], ['Hotel California – Eagles', '🎸', 6.5],
    ['Bohemian Rhapsody – Queen', '🎤', 5.92], ['Smells Like Teen Spirit – Nirvana', '🎸', 5.02], ['Billie Jean – Michael Jackson', '🕺', 4.9], ['Gangnam Style – PSY', '🕺', 3.65],
    ['Imagine – John Lennon', '🎹', 3.12], ['Yesterday – The Beatles', '🎵', 2.08]
  ] },
  { id: 'enstruman-tel', cat: 'Müzik', dim: 'Tel sayısı', ask: 'Hangi enstrümanda daha çok tel var?', unit: 'tel', items: [
    ['Arp', '🎼', 47], ['Ud', '🪕', 11], ['Bağlama', '🪕', 7], ['Gitar', '🎸', 6], ['Keman', '🎻', 4], ['Bas gitar', '🎸', 4], ['Ukulele', '🪕', 4]
  ] },

  // ───────── Genel kültür
  { id: 'yapi-yukseklik', cat: 'Genel kültür', dim: 'Yükseklik', ask: 'Hangi yapı daha yüksek?', unit: 'm', approx: true, items: [
    ['Burj Khalifa', '🏙️', 828], ['Tokyo Skytree', '🗼', 634], ['Shanghai Tower', '🏙️', 632], ['Empire State Binası', '🏢', 443], ['Çamlıca Kulesi', '🗼', 369],
    ['Eyfel Kulesi', '🗼', 330], ['İstanbul Sapphire', '🏢', 261], ['Space Needle', '🗼', 184], ['Giza Piramidi', '🔺', 139], ['Atakule', '🗼', 125],
    ['Big Ben', '🕰️', 96], ['Özgürlük Heykeli', '🗽', 93], ['Galata Kulesi', '🗼', 67], ['Pisa Kulesi', '🗼', 56], ['Kız Kulesi', '🗼', 23]
  ] },
  { id: 'arac-uzunluk', cat: 'Genel kültür', dim: 'Uzunluk', ask: 'Hangisi daha uzun?', unit: 'm', approx: true, items: [
    ['Uluslararası Uzay İstasyonu', '🛰️', 109], ['Airbus A380', '✈️', 72.7], ['Boeing 747', '✈️', 70.7], ['Titanic', '🚢', 269], ['Mavi balina', '🐋', 25],
    ['Londra çift katlı otobüsü', '🚌', 8.4], ['Şehir otobüsü', '🚌', 12], ['Otomobil', '🚗', 4.5], ['Bisiklet', '🚲', 1.8]
  ] }
];

// Sorulabilir (aralarındaki oran > 1) tüm değerler; oyun oranlara göre zorluk seçer.
const RATIO_RANGE = {
  easy: [3, Infinity],
  medium: [1.6, 6],
  hard: [1.08, 1.7]
};

function formatValue(v, unit) {
  let s;
  if (v >= 1e9) s = (v / 1e9).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' milyar';
  else if (Math.abs(v) >= 100) s = Math.round(v).toLocaleString('tr-TR');
  else s = Number(v.toFixed(2)).toLocaleString('tr-TR');
  return `${s} ${unit}`;
}

// Zorluğa ve kategoriye uygun yeni bir çift üretir. usedKeys: Set (aynı çift tekrarlanmaz).
function makePair(difficulty, category, usedKeys, rnd) {
  const random = rnd || Math.random;
  const groups = GROUPS.filter(g => !category || g.cat === category);
  const pool = groups.length ? groups : GROUPS;
  const [loBase, hiBase] = RATIO_RANGE[difficulty] || RATIO_RANGE.medium;
  for (let attempt = 0; attempt < 400; attempt++) {
    // Deneme ilerledikçe oran aralığı genişler; asla sonsuz döngü yok.
    const widen = attempt > 250 ? 3 : attempt > 120 ? 1.5 : 1;
    const lo = Math.max(1.01, loBase / widen), hi = hiBase === Infinity ? Infinity : hiBase * widen;
    const g = pool[Math.floor(random() * pool.length)];
    const a = g.items[Math.floor(random() * g.items.length)];
    const b = g.items[Math.floor(random() * g.items.length)];
    if (a === b || a[2] === b[2]) continue;
    const ratio = Math.max(a[2], b[2]) / Math.min(a[2], b[2]);
    if (ratio < lo || ratio > hi) continue;
    const key = 'bigger:' + g.id + ':' + [a[0], b[0]].sort().join('|');
    if (usedKeys && usedKeys.has(key)) continue;
    if (usedKeys) usedKeys.add(key);
    return { group: g, a, b, ratio };
  }
  // Son çare: kategori içinden herhangi bir geçerli çift.
  const g = pool[0], [a, b] = [g.items[0], g.items[1]];
  return { group: g, a, b, ratio: Math.max(a[2], b[2]) / Math.min(a[2], b[2]) };
}

module.exports = { CATEGORIES, GROUPS, RATIO_RANGE, formatValue, makePair };
