'use strict';
// Göz Kararı: veri havuzu, eşleştirme ve puanlama. Ölçüler metre, yaklaşık ansiklopedik değerlerdir.
// Şekil: [genişlik, yükseklik, path]; path kutuyu tam doldurur.
const S = {
  tower:[30,100,'M15 0L18 25H21V40L24 42V48H21L27 100H3L9 48H6V42L9 40V25H12Z'], lattice:[50,100,'M24 0H26L29 35L34 65L50 100H38Q25 72 12 100H0L16 65L21 35Z'],
  spire:[20,100,'M9 0H11V20H13V40H15V60H17V80H20V100H0V80H3V60H5V40H7V20H9Z'], pyramid:[157,100,'M0 100L78 0L157 100Z'], statue:[35,100,'M24 0H29L27 22L24 34L27 70H35V100H0V70H8L10 38L13 28Q8 15 16 14Q25 15 20 27L22 25Z'],
  whale:[100,30,'M0 16Q12 0 45 3Q70 6 86 13L100 2L96 15L100 28L86 19Q60 30 30 29Q6 27 0 16Z'], shark:[100,40,'M0 24Q25 8 45 12L55 0L60 14L85 22L100 6L94 26L100 40L84 28Q55 34 40 31L32 40L30 30Q10 30 0 24Z'],
  giraffe:[70,100,'M0 10L12 0H16L18 5L24 30L57 46L70 70L65 72L60 58L61 100H54L50 68H28L27 100H20V60L14 16L2 17Z'], elephant:[130,100,'M0 90L10 40Q14 4 42 0Q55 2 60 10Q100 5 122 25L130 65L125 66L118 45L116 100H100L97 75H72L70 100H54L52 70Q34 72 22 50L18 80Q12 100 0 90Z'],
  wings:[100,30,'M0 6Q25-2 45 14L50 8L55 14Q75-2 100 6Q75 8 60 22L53 22L50 30L47 22L40 22Q25 8 0 6Z'], tallbird:[55,100,'M0 8L10 0Q18 0 18 8L16 40Q30 32 48 40L55 55L38 63L34 66L38 98H46V100H30L27 68L23 100H15L22 62Q8 50 11 16Z'],
  penguin:[50,100,'M25 0Q38 0 37 18Q50 35 48 70L42 90L50 100H2L8 90L2 70Q0 35 13 18L4 14L13 10Q16 0 25 0Z'], trex:[100,42,'M0 10L14 0L26 4L28 12Q55 6 66 14L100 24L60 28L64 40H70V42H56L50 30H44L46 40H52V42H38L36 28L24 26L26 18L2 16Z'],
  sauropod:[100,40,'M0 4L6 0L28 20Q45 12 62 20L100 37L64 29L62 40H56L54 31H40L38 40H32L30 30L6 7L0 8Z'], stego:[100,45,'M0 32Q14 20 22 24L28 6L36 20L44 0L52 18L62 4L68 22L100 30L70 34L66 45H60L57 36H34L31 45H25L22 38Z'],
  lizard:[100,25,'M0 12L10 6L25 10Q45 2 65 10L100 22L65 19L68 25H60L57 19H32L28 25H20L24 18L10 18Z'], bee:[100,60,'M0 35Q5 20 30 25Q32 0 55 0Q60 15 48 27Q75 15 100 45Q80 60 50 52L45 60L40 50L30 60L27 46Q5 55 0 35Z'],
  bus:[100,30,'M0 2Q0 0 3 0H97L100 3V24H87Q86 30 79 30Q72 30 71 24H30Q29 30 22 30Q15 30 14 24H0Z'], plane:[100,30,'M0 16Q4 9 14 9L42 12H82L90 0H98L96 15L100 17L94 21H62L48 30H42L50 21H10Q2 20 0 16Z'],
  jet:[100,26,'M0 16L44 8Q44 0 50 0Q56 0 56 8L100 16V19L56 18L55 23L66 25V26H34V25L45 23L44 18L0 19Z'], ship:[100,22,'M0 10H20V0H26V6H36V0H42V6H52V0H58V6H68V0H74V10H100L94 22H5Z'],
  circle:[100,100,'M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z'], wheel:[100,100,'M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0ZM50 8A42 42 0 1 0 50 92A42 42 0 1 0 50 8Z'],
  card:[100,63,'M5 0H95Q100 0 100 5V58Q100 63 95 63H5Q0 63 0 58V5Q0 0 5 0Z'], guitar:[37,100,'M16 0H21V45Q34 43 32 58Q30 66 37 78Q37 100 18 100Q0 100 0 78Q7 66 5 58Q3 43 16 45Z'],
  goal:[100,33,'M0 0H100V33H96V4H4V33H0Z'], station:[100,67,'M0 0H14V67H0ZM18 0H32V31H68V0H82V67H68V36H32V67H18ZM86 0H100V67H86Z'],
  mountain:[150,100,'M0 100L45 35L58 48L85 0L120 55L130 48L150 100Z'], tree:[50,100,'M25 0L40 30H33L46 56H37L50 84H29V100H21V84H0L13 56H4L17 30H10Z'], falls:[30,100,'M0 0H30L23 10L27 80L30 100H0L6 90L5 30Z']
};
// ad|kategori|ölçü|metre|şekil|bilgi
const DATA = `Galata Kulesi|Yapılar|boy|62.59|tower|Cenevizliler 14. yüzyılda inşa etti.
Eyfel Kulesi|Yapılar|boy|330|lattice|Demiri genleştiği için yazın birkaç santim uzar.
Burj Khalifa|Yapılar|boy|828|spire|Dünyanın en yüksek binasıdır.
Keops Piramidi|Yapılar|boy|138.5|pyramid|Yaklaşık 3800 yıl boyunca en yüksek insan yapısıydı.
Özgürlük Anıtı (kaideyle)|Yapılar|boy|93|statue|Fransa’nın ABD’ye armağanıdır.
Çamlıca Kulesi|Yapılar|boy|369|spire|İstanbul’daki yayın antenlerini tek çatıda toplar.
Big Ben Saat Kulesi|Yapılar|boy|96|tower|Big Ben aslında içindeki büyük çanın adıdır.
Mavi balina|Hayvanlar|uzunluk|25|whale|Kalbi yaklaşık küçük bir araba boyutundadır.
Balina köpek balığı|Hayvanlar|uzunluk|12|shark|En büyük balıktır ama planktonla beslenir.
Zürafa|Hayvanlar|boy|5.5|giraffe|Boynunda insanla aynı sayıda, yedi omur vardır.
Afrika fili (omuz)|Hayvanlar|boy|3.2|elephant|Kulakları vücut ısısını atmaya yarar.
Gezgin albatros|Hayvanlar|kanat açıklığı|3.1|wings|Kanat çırpmadan saatlerce süzülebilir.
Devekuşu|Hayvanlar|boy|2.5|tallbird|Gözü beyninden büyüktür.
İmparator penguen|Hayvanlar|boy|1.15|penguin|Yumurtayı erkek ayaklarının üstünde taşır.
Komodo ejderi|Hayvanlar|uzunluk|2.6|lizard|Yaşayan en büyük kertenkeledir.
Bal arısı|Hayvanlar|uzunluk|0.015|bee|Dans ederek çiçeklerin yerini anlatır.
T. rex|Tarih Öncesi|uzunluk|12|trex|Bilinen en güçlü kara hayvanı ısırıklarından birine sahipti.
Argentinosaurus|Tarih Öncesi|uzunluk|35|sauropod|Ağırlığı 70 tonu bulmuş olabilir.
Stegosaurus|Tarih Öncesi|uzunluk|9|stego|Beyni vücuduna göre çok küçüktü.
Quetzalcoatlus|Tarih Öncesi|kanat açıklığı|10|wings|Bilinen en büyük uçan hayvanlardandır.
Megalodon (tahmini)|Tarih Öncesi|uzunluk|16|shark|Dişleri 18 santimetreye ulaşabiliyordu.
Belediye otobüsü|Araç ve Eşya|uzunluk|12|bus|Standart solo otobüs yaklaşık bu boydadır.
Boeing 747-400|Araç ve Eşya|uzunluk|70.6|plane|Wright kardeşlerin ilk uçuşu bundan kısaydı.
Airbus A380|Araç ve Eşya|kanat açıklığı|79.75|jet|Tam iki katlı yolcu uçağıdır.
Titanic|Araç ve Eşya|uzunluk|269|ship|Dört bacasından biri yalnızca havalandırma içindi.
Basketbol topu|Araç ve Eşya|çap|0.24|circle|Pota çapı topun yaklaşık iki katıdır.
Bisiklet tekerleği|Araç ve Eşya|çap|0.67|wheel|Yol bisikletlerinde 700C ölçüsü yaygındır.
Klasik gitar|Araç ve Eşya|boy|1|guitar|Altı telinin toplam gerilimi onlarca kiloyu bulur.
Banka kartı|Araç ve Eşya|uzunluk|0.0856|card|Ölçüsü uluslararası standarttır.
1 TL madeni para|Araç ve Eşya|çap|0.02615|circle|Ortası ve halkası farklı alaşımdandır.
Futbol kalesi|Araç ve Eşya|genişlik|7.32|goal|Bu ölçü 8 yardaya karşılık gelir.
Uluslararası Uzay İstasyonu|Uzay ve Doğa|genişlik|109|station|Dünya’yı yaklaşık 90 dakikada bir dolanır.
Ay|Uzay ve Doğa|çap|3474800|circle|Her yıl Dünya’dan yaklaşık 3,8 cm uzaklaşır.
Dünya|Uzay ve Doğa|çap|12742000|circle|Ekvatorda hafifçe şişkindir.
Mars|Uzay ve Doğa|çap|6779000|circle|Güneş Sistemi’nin en yüksek yanardağı buradadır.
Merkür|Uzay ve Doğa|çap|4879000|circle|En küçük gezegendir.
Everest|Uzay ve Doğa|yükseklik|8849|mountain|Himalayalar hâlâ yükselmektedir.
Ağrı Dağı|Uzay ve Doğa|yükseklik|5137|mountain|Türkiye’nin en yüksek dağıdır.
General Sherman ağacı|Uzay ve Doğa|boy|83.8|tree|Hacimce bilinen en büyük tek gövdeli ağaçtır.
Angel Şelalesi|Uzay ve Doğa|yükseklik|979|falls|Suyun bir kısmı yere inmeden sise dönüşür.
Pisa Kulesi|Yapılar|boy|56|tower|Eğikliği zemindeki yumuşak topraktan kaynaklanır.
Tokyo Skytree|Yapılar|boy|634|spire|Japonya’nın en yüksek yapısıdır.
Tokyo Kulesi|Yapılar|boy|333|lattice|Tasarımı Eyfel Kulesi’ni andırır.
Orka|Hayvanlar|uzunluk|7|whale|Aslında yunus ailesindendir.
Büyük beyaz köpek balığı|Hayvanlar|uzunluk|5|shark|Ömrü boyunca binlerce diş değiştirir.
Diplodocus|Tarih Öncesi|uzunluk|26|sauropod|Kuyruğu boynundan uzundu.
Concorde|Araç ve Eşya|uzunluk|61.7|plane|Ses hızının yaklaşık iki katıyla uçardı.
Tenis topu|Araç ve Eşya|çap|0.067|circle|Sarı-yeşil rengi televizyonda seçilsin diye yaygınlaştı.
Jüpiter|Uzay ve Doğa|çap|139820000|circle|Güneş Sistemi’nin en büyük gezegenidir.
K2|Uzay ve Doğa|yükseklik|8611|mountain|Dünyanın ikinci en yüksek dağıdır.
Kilimanjaro|Uzay ve Doğa|yükseklik|5895|mountain|Afrika’nın en yüksek dağıdır.`;
const ITEMS = DATA.split('\n').map((line, i) => {
  const [name, category, metricType, m, shape, funFact] = line.split('|');
  const [w, h, path] = S[shape];
  return { id: 'gk' + i, name, category, metricType, valueInMeters: Number(m), funFact, viewBox: `0 0 ${w} ${h}`, w, h, svgPath: path };
});
const PAIRS = ITEMS.flatMap(a => ITEMS.map(b => [a, b])).filter(([a, b]) => {
  const k = b.valueInMeters / a.valueInMeters;
  return a !== b && k >= 0.15 && k <= 8 && (k < 0.87 || k > 1.15);
});
function pick(used) {
  let pool = PAIRS.filter(([, b]) => !used.has('gk:' + b.id));
  if (!pool.length) pool = PAIRS;
  // Önce hedefi seç: çok eşi olan nesneler baskın çıkmasın.
  const targets = [...new Set(pool.map(p => p[1]))];
  const tar = targets[Math.floor(Math.random() * targets.length)];
  const refs = pool.filter(p => p[1] === tar);
  used.add('gk:' + tar.id);
  return { ref: refs[Math.floor(Math.random() * refs.length)][0], tar };
}
// Logaritmik ara değer: 1.05→100, 1.25→75, 2→35, 4→0
function points(ratio) {
  const P = [[1.05, 100], [1.25, 75], [2, 35], [4, 0]];
  if (ratio <= 1.05) return 100;
  for (let i = 1; i < P.length; i++) {
    const [a, pa] = P[i - 1], [b, pb] = P[i];
    if (ratio <= b) return Math.round(pa + (pb - pa) * Math.log(ratio / a) / Math.log(b / a));
  }
  return 0;
}
module.exports = { ITEMS, pick, points };
