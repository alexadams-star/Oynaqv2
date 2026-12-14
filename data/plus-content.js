'use strict';
// v4.4 ek içerik paketi. Seçenekli sorularda doğru cevap her zaman İLK yazılır; yüklenirken karıştırılır.
const newGames = require('./new-games');
const extraGames = require('./extra-games');
const yks = require('./yks-bank');

const key = s => String(s).toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}\p{Extended_Pictographic}]/gu, '');
const D = ['easy', 'medium', 'hard'];
const rows = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
function mix(options) {
  const a = [...options];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return { o: a, v: a.indexOf(options[0]) };
}
function add(pool, items, id = x => x.t) {
  const seen = new Set(pool.map(x => key(id(x))));
  for (const item of items) if (!seen.has(key(id(item)))) { seen.add(key(id(item))); pool.push(item); }
}
// zorluk|kategori|soru|doğru|yanlış|yanlış|yanlış|açıklama
const mc = text => rows(text).map(([d, c, t, a, b, e, f, x]) => ({ d, c, t, ...mix([a, b, e, f]), x }));

const TF = rows(`
easy|Bilim|Sesin boşlukta yayılması mümkün değildir.|1|Ses, yayılmak için maddesel bir ortama ihtiyaç duyar.
easy|Coğrafya|Van Gölü Türkiye’nin en büyük gölüdür.|1|Van Gölü yüzölçümüyle birinci sıradadır.
easy|Hayvanlar|Örümcekler böcek sınıfındadır.|0|Örümcekler eklembacaklıların araknid grubundandır.
medium|Uzay|Merkür’ün bilinen bir uydusu yoktur.|1|Merkür ve Venüs’ün doğal uydusu yoktur.
medium|Tarih|Lozan Antlaşması 1923 yılında imzalanmıştır.|1|24 Temmuz 1923’te imzalandı.
medium|Bilim|Elmas ve grafit farklı elementlerden oluşur.|0|İkisi de karbonun allotropudur.
medium|Spor|Basketbolda serbest atış 1 sayı değerindedir.|1|Her isabetli serbest atış 1 sayıdır.
hard|Biyoloji|İnsanların ve zürafaların boyun omuru sayısı aynıdır.|1|İkisinde de yedi boyun omuru vardır.
hard|Coğrafya|Kanada’nın kıyı şeridi dünyanın en uzunudur.|1|Kanada en uzun kıyı şeridine sahip ülkedir.
hard|Bilim|Altının kimyasal sembolü Ag’dir.|0|Ag gümüştür; altın Au ile gösterilir.
`).map(([d, c, t, v, x]) => ({ d, c, t, v: v === '1', x }));

const CLOSEST = rows(`
easy|Genel|Bir yılda kaç hafta vardır?|52|hafta|Yaklaşık 52 hafta.
easy|Spor|Bir basketbol takımında sahada kaç oyuncu bulunur?|5|oyuncu|Her takım 5 oyuncuyla oynar.
easy|Oyun|Satranç tahtasında kaç kare vardır?|64|kare|8×8 = 64.
medium|Coğrafya|Türkiye’nin il sayısı kaçtır?|81|il|81 il vardır.
medium|Spor|Maraton yaklaşık kaç kilometredir?|42|km|42,195 km.
medium|Müzik|Standart bir piyanoda kaç tuş vardır?|88|tuş|52 beyaz, 36 siyah.
medium|Uzay|Jüpiter Güneş çevresini yaklaşık kaç yılda dolanır?|12|yıl|Yaklaşık 11,86 yıl.
hard|Bilim|Demirin atom numarası kaçtır?|26|atom no|Fe, 26.
hard|Coğrafya|Kızılırmak yaklaşık kaç kilometredir?|1355|km|Yaklaşık 1.355 km.
hard|Tarih|Fransız Devrimi hangi yıl başladı?|1789|yılı|1789.
`).map(([d, c, t, v, u, x]) => ({ d, c, t, v: Number(v), u, x }));

const QUIZ = mc(`
easy|Edebiyat|“Çalıkuşu” romanının yazarı kimdir?|Reşat Nuri Güntekin|Halide Edib Adıvar|Yakup Kadri Karaosmanoğlu|Peyami Safa|Çalıkuşu, Reşat Nuri Güntekin’in romanıdır.
easy|Coğrafya|Pamukkale hangi ilimizdedir?|Denizli|Aydın|Muğla|Burdur|Pamukkale travertenleri Denizli’dedir.
easy|Bilim|Bitkiler fotosentezde hangi gazı açığa çıkarır?|Oksijen|Azot|Karbondioksit|Hidrojen|Fotosentez sonunda oksijen açığa çıkar.
medium|Sanat|“Yıldızlı Gece” tablosunu kim yapmıştır?|Vincent van Gogh|Claude Monet|Pablo Picasso|Salvador Dalí|1889 tarihli eser Van Gogh’undur.
medium|Edebiyat|“Kürk Mantolu Madonna” kimin eseridir?|Sabahattin Ali|Orhan Kemal|Sait Faik|Ahmet Hamdi Tanpınar|1943’te yayımlandı.
medium|Tarih|Göbeklitepe hangi ilimizdedir?|Şanlıurfa|Mardin|Diyarbakır|Adıyaman|Şanlıurfa yakınlarındadır.
medium|Teknoloji|Bilgisayarda “CPU” neyin kısaltmasıdır?|Merkezi işlem birimi|Grafik işlem birimi|Geçici bellek|Güç kaynağı|Central Processing Unit.
hard|Bilim|Penisilini keşfeden bilim insanı kimdir?|Alexander Fleming|Louis Pasteur|Robert Koch|Edward Jenner|1928’de keşfetti.
hard|Coğrafya|Moğolistan’ın başkenti neresidir?|Ulan Batur|Astana|Bişkek|Taşkent|Ulan Batur.
`);

// zorluk|kategori|YANLIŞ ifade|doğru|doğru|doğru|açıklama
const LIAR = rows(`
easy|Hayvanlar|Balinalar solungaçla solur.|Yarasalar uçabilir.|Kurbağalar amfibidir.|Devekuşu uçamaz.|Balinalar akciğerle solunum yapar.
easy|Coğrafya|İzmir Karadeniz kıyısındadır.|Antalya Akdeniz kıyısındadır.|Trabzon Karadeniz kıyısındadır.|Ankara İç Anadolu’dadır.|İzmir Ege kıyısındadır.
easy|Uzay|Güneş bir gezegendir.|Mars’a Kızıl Gezegen denir.|Ay Dünya’nın uydusudur.|Satürn’ün halkaları vardır.|Güneş bir yıldızdır.
medium|Spor|Voleybolda her takım sahada 7 kişidir.|Futbolda takım 11 kişiyle başlar.|Basketbolda takım 5 kişidir.|Teniste tekler maçı 2 kişiyle oynanır.|Voleybolda sahada 6 oyuncu vardır.
medium|Bilim|Demir oda sıcaklığında sıvıdır.|Cıva oda sıcaklığında sıvıdır.|Helyum havadan hafiftir.|Buz suda yüzer.|Demir oda sıcaklığında katıdır.
medium|Edebiyat|“İnce Memed” Orhan Pamuk’un romanıdır.|“Masumiyet Müzesi” Orhan Pamuk’undur.|“Sinekli Bakkal” Halide Edib’indir.|“Tutunamayanlar” Oğuz Atay’ındır.|İnce Memed Yaşar Kemal’indir.
hard|Tarih|Matbaayı Avrupa’da ilk geliştiren Isaac Newton’dur.|Ankara 1923’te başkent oldu.|Sümerler çivi yazısı kullandı.|Kurtuluş Savaşı 1919’da başladı.|Avrupa’da hareketli harfli matbaa Gutenberg ile anılır.
hard|Biyoloji|İnsanda safra pankreasta üretilir.|İnsülin pankreastan salgılanır.|Alyuvarlar oksijen taşır.|Böbrekler kanı süzer.|Safra karaciğerde üretilir.
`).map(([d, c, a, b, e, f, x]) => ({ d, c, t: 'Hangisi yanlıştır?', ...mix([a, b, e, f]), x }));

const WYR = rows(`
easy|Günlük|Bir gün boyunca hangisi?|Hiç telefon kullanmamak|Hiç konuşmamak
easy|Yemek|Bir ay boyunca birini bırak:|Çikolata|Çay ve kahve
easy|Tatil|Hangi tatili seçerdin?|Kalabalık bir festival|Sessiz bir dağ evi
medium|Fantastik|Bir güç seç:|Hayvanlarla konuşmak|Suyun altında nefes almak
medium|Günlük|Hangisi daha katlanılır?|Hep 10 dakika erken gitmek|Hep 10 dakika geç kalmak
medium|Eğlence|Birini seç:|Sevdiğin filmi ilk kez yeniden izlemek|Sevdiğin şarkıyı ilk kez yeniden dinlemek
hard|Hayat|Hangisini tercih ederdin?|Çok sevdiğin işte az kazanmak|Sevmediğin işte çok kazanmak
hard|Fantastik|Hangisi olsun?|100 yıl geçmişi ziyaret etmek|100 yıl geleceği ziyaret etmek
`).map(([d, c, t, a, b]) => ({ d, c, t, o: [a, b], v: null, x: 'Çoğunluğun seçtiği seçenek puan kazandırır.' }));

const ML = ['Sınavdan sonra cevapları tek tek karşılaştırmak', 'Grup sohbetine üç gün sonra cevap vermek', 'Gece 3’te buzdolabını kontrol etmek',
  'Yolda yürürken hayal kurup durağı kaçırmak', 'Bir yarışma programında büyük ödülü kazanmak', 'Alarmı beş kez ertelemek',
  'Gruptaki herkesin doğum gününü hatırlamak', 'Issız adada en uzun süre hayatta kalmak', 'Ünlü olunca arkadaşlarını unutmamak']
  .map((s, i) => ({ d: D[i % 3], c: 'Grup', t: `Odada kim daha olası: ${s}?`, o: [], v: null, x: 'Arkadaşlarını oylayın.' }));

const EMOJI = rows(`
easy|Film|🏠👦🎄|Evde Tek Başına;Home Alone
easy|Film|🤖🌱🚀|WALL-E;Vol-i
medium|Film|🚗⚡🕰️|Geleceğe Dönüş;Back to the Future
medium|Film|🏃‍♂️🍫🪶|Forrest Gump
medium|Film|👠😈👗|Şeytan Marka Giyer;The Devil Wears Prada
medium|Film|🏴‍☠️🦜⚓|Karayip Korsanları;Pirates of the Caribbean
hard|Film|🥊🧼👊|Dövüş Kulübü;Fight Club
easy|Film|🐀👨‍🍳🇫🇷|Ratatuy;Ratatouille
hard|Dizi|🔴🎭💰🏦|La Casa de Papel;Money Heist
medium|Oyun|🟦🟥🟨⬇️|Tetris
`).map(([d, c, t, a]) => ({ d, c, t, a: a.split(';'), x: a.split(';')[0] }));

const YKS = mc(`
easy|TYT Biyoloji|Hücrede oksijenli solunumun büyük bölümü hangi organelde gerçekleşir?|Mitokondri|Ribozom|Golgi cisimciği|Lizozom|Ökaryot hücrede oksijenli solunumun büyük bölümü mitokondride olur.
easy|TYT Matematik · Sayılar|En küçük asal sayı kaçtır?|2|1|3|0|2 hem en küçük hem de tek çift asal sayıdır.
medium|TYT Matematik · Yüzde|80 sayısının %35’i kaçtır?|28|24|32|35|80 × 0,35 = 28.
medium|TYT Fizik · Hareket|72 km/sa hız kaç m/s’dir?|20|18|25|36|72 / 3,6 = 20.
medium|TYT Kimya · Mol|18 gram su kaç moldür? (H=1, O=16)|1|2|0,5|18|Suyun mol kütlesi 18 g/mol’dür.
medium|AYT Matematik · Logaritma|log₂32 kaçtır?|5|4|6|16|2⁵ = 32.
hard|AYT Matematik · Türev|f(x)=x³−2x için f′(2) kaçtır?|10|4|8|12|f′(x)=3x²−2, f′(2)=10.
hard|AYT Matematik · Trigonometri|sin 30° + cos 60° kaçtır?|1|1/2|√3|0|İkisi de 1/2’dir.
hard|AYT Biyoloji · Genetik|Aa × Aa çaprazlamasında aa genotipli yavru olasılığı kaçtır?|1/4|1/2|3/4|1|Genotip oranı 1 AA : 2 Aa : 1 aa’dır.
`);

const PRICE = rows(`
easy|Teknoloji|Orta segment bir kablosuz mouse’un fiyatı yaklaşık kaç TL olabilir?|700|TL
easy|Yeme İçme|Zincir bir kahvecide orta boy latte yaklaşık kaç TL olabilir?|170|TL
easy|Eğlence|Bir sinema bileti yaklaşık kaç TL olabilir?|250|TL
medium|Teknoloji|Giriş seviyesi bir PlayStation 5 yaklaşık kaç TL olabilir?|30000|TL
medium|Ev & Yaşam|Bir airfryer yaklaşık kaç TL olabilir?|4500|TL
medium|Giyim|Markalı bir spor ayakkabı yaklaşık kaç TL olabilir?|4500|TL
hard|Teknoloji|Üst seviye bir iPhone Pro Max yaklaşık kaç TL olabilir?|120000|TL
hard|Ev & Yaşam|Dyson marka kablosuz süpürge yaklaşık kaç TL olabilir?|28000|TL
`).map(([d, c, t, v, u]) => ({ d, c, t, v: Number(v), u, x: 'Fiyatlar mağaza ve tarihe göre değişir; yaklaşık oyun değeridir.' }));

// soru|büyük olan|küçük olan|açıklama
const COMPARISON = rows(`
Hangisinin nüfusu daha fazla?|Brezilya|Arjantin|Brezilya’nın nüfusu 200 milyonun üzerindedir.
Hangisinin yüzölçümü daha büyük?|Rusya|Kanada|Rusya yaklaşık 17,1, Kanada 10 milyon km².
Hangi yapı daha yüksek?|Burj Khalifa|Eyfel Kulesi|828 m’ye karşı yaklaşık 330 m.
Hangi hayvan daha hızlı koşar?|Çita|Aslan|Çita kısa mesafede 100 km/sa’yi aşabilir.
Hangi gezegen daha büyük?|Neptün|Mars|Neptün’ün çapı Mars’ın yaklaşık 7 katıdır.
Hangisi daha uzun sürer?|Maraton|Yarı maraton|42,195 km ve 21,1 km.
Hangisi daha ağırdır?|Yetişkin bir su aygırı|Yetişkin bir at|Su aygırı 1,5 tonu aşabilir.
Hangisi daha önce icat edildi?|Telefon|Televizyon|Telefon 1870’lerde, televizyon 1920’lerde.
Hangi dağ daha yüksek?|Erciyes|Uludağ|Yaklaşık 3.917 m ve 2.543 m.
`).map(([t, a, b, x]) => ({ t, ...mix([a, b]), x }));

const CONNECTIONS = rows(`
easy|Mutfak|Çaydanlık,Demlik,Bardak,Şeker|çay;çay demlemek;çay içmek
easy|Sağlık|Doktor,Hemşire,Reçete,Muayene|hastane;sağlık;doktora gitmek
easy|Ulaşım|Pilot,Pist,Kule,Bagaj|havalimanı;havaalanı;uçak yolculuğu
medium|Sanat|Fırça,Tuval,Palet,Şövale|resim yapmak;resim;ressamlık
medium|Hukuk|Sanık,Avukat,Savcı,Tanık|mahkeme;duruşma;dava
medium|Doğa|Kovan,Petek,Polen,Kraliçe|arı;arıcılık;bal
hard|Uzay|Olay ufku,Tekillik,Kütle çekimi,Hawking|kara delik;karadelik
hard|Edebiyat|Dize,Uyak,Ölçü,Kıta|şiir;şiir bilgisi
`).map(([d, c, w, a]) => ({ d, c, w: w.split(','), a: a.split(';') }));

const BLUFF = rows(`
“Serendipite” ne demektir?|Aramazken güzel bir şeye rastlamak|Uzun süre aynı şeyi düşünmek|Geçmişe duyulan aşırı özlem|Kalabalıkta yalnız hissetmek|Kelime bilgisi
“Nomofobi” neyin korkusudur?|Telefonsuz kalmanın|İsmini unutmanın|Sayıların|Yeni yerlerin|Kelime bilgisi
Ahtapotun kanı ne renktir?|Mavi|Yeşil|Mor|Renksiz|Hayvanlar
“Komorebi” hangi görüntüyü anlatır?|Yaprakların arasından süzülen güneş ışığı|Gölde yansıyan ay ışığı|Sabah çimendeki çiy|Karda kalan ilk ayak izi|Kültür
Bir grup kargaya İngilizcede ne ad verilir?|A murder|A parliament|A choir|A shadow|Dil
“Trypophobia” neyle ilişkilendirilir?|Küçük delik kümeleri|Üç sayısı|Yolculuk yapmak|Yüksek sesler|Psikoloji
Vombatın dışkısı hangi şekildedir?|Küp|Spiral|Yıldız|Halka|Hayvanlar
“Ambivalans” ne demektir?|Aynı anda zıt duygular taşımak|İki elini de kullanabilmek|Hiçbir şeye ilgi duymamak|Sesleri renk olarak algılamak|Kelime bilgisi
`).map(([q, a, f1, f2, f3, c]) => ({ q, a, fake: [f1, f2, f3], c }));

const SURVEYS = rows(`
Sınav gecesi en çok ne yapılır?|Son tekrar;Erken uyumak;Telefonla oyalanmak;Atıştırmak;Müzik dinlemek
Yağmurlu bir günde ilk tercih nedir?|Film izlemek;Uyumak;Kitap okumak;Sıcak bir şeyler pişirmek;Yürüyüşe çıkmak
Piyangodan büyük ikramiye çıksa ilk ne yapılır?|Ev almak;Aileye yardım etmek;Dünya turu;Araba almak;Yatırım yapmak
Pikniğin vazgeçilmezi hangisidir?|Mangal;Çay;Karpuz;Top;Hamak
Geç kalınca en sık söylenen bahane hangisidir?|Trafik vardı;Alarm çalmadı;Otobüsü kaçırdım;Telefonum kapandı;Yoldayım zaten
Ders çalışırken dikkati en çok ne dağıtır?|Telefon;Gürültü;Açlık;Uyku;Hayal kurmak
Bir arkadaşın moralini düzeltmek için ne yaparsın?|Onu dinlerim;Yemeğe çıkarırım;Güldürürüm;Gezmeye götürürüm;Küçük bir hediye alırım
Kahvaltıda ilk hangisine uzanırsın?|Peynir;Yumurta;Zeytin;Simit;Reçel
`).map(([q, o]) => ({ q, o: o.split(';').map((text, i) => [text, [36, 26, 19, 12, 7][i]]) }));

const WORDS = {
  easy: ['defter', 'yastık', 'tabak', 'kaşık', 'ceket', 'tavşan', 'peynir', 'sokak', 'fındık', 'perde'],
  medium: ['pencere', 'uçurtma', 'mandal', 'kaplumbağa', 'sandalye', 'anahtar', 'papatya', 'değirmen', 'heykel', 'vitrin'],
  hard: ['müphem', 'teamül', 'muhtelif', 'tezahür', 'intizam', 'mefhum', 'nazariye', 'tahayyül', 'teşrik', 'temayül'],
};
const KELIME = {
  'İsim': ['Buse', 'Yusuf', 'Ceren', 'Onur', 'Melis', 'Tolga', 'Nehir', 'Umut'],
  'Şehir': ['Sivas', 'Ordu', 'Bolu', 'Sinop', 'Tokat', 'Amasya', 'Kayseri', 'Mersin'],
  'Ülke': ['Yunanistan', 'Polonya', 'İsviçre', 'Meksika', 'Hindistan', 'Küba', 'Nepal', 'Ukrayna'],
  'Film': ['Ayla', 'Shrek', 'Eşkıya', 'Vizontele', 'Frozen', 'Ratatuy', 'Amelie', 'Rocky'],
  'Sanatçı': ['Athena', 'Hadise', 'Yalın', 'Gripin', 'Edis', 'Sefo', 'Adamlar', 'Madrigal'],
  'Nesne': ['Makas', 'Tornavida', 'Kumbara', 'Semaver', 'Pergel', 'Mandal', 'Terazi', 'Kalemtıraş'],
};

const ANIMATION = mc(`
|Shrek|Shrek’in yaşadığı yer neresidir?|Bataklık|Orman kulübesi|Kale|Mağara|
|Pixar|Arabalar filmindeki yarışçı kırmızı arabanın adı nedir?|Şimşek McQueen|Mater|Doc Hudson|Sally|
|Pixar|Canavar Şirketi’ndeki tek gözlü yeşil karakter kimdir?|Mike|Sulley|Randall|Boo|
|Disney|Karlar Ülkesi’ndeki kardan adamın adı nedir?|Olaf|Sven|Kristoff|Hans|
|Disney|Aladdin’in maymununun adı nedir?|Abu|Iago|Rajah|Sebastian|
|SüngerBob|SüngerBob’un salyangozunun adı nedir?|Gary|Larry|Plankton|Perry|
|Phineas ve Ferb|Ajan P hangi hayvandır?|Ornitorenk|Kunduz|Rakun|Su samuru|
|Gravity Falls|Gravity Falls’taki ikizlerin adları nedir?|Dipper ve Mabel|Finn ve Jake|Tom ve Jerry|Phineas ve Ferb|
|Pixar|Ters Yüz filminde mavi renkli duygu hangisidir?|Üzüntü|Neşe|Öfke|Korku|
`);
const RECORDS = mc(`
|Coğrafya|Dünyanın yüzölçümü en küçük bağımsız ülkesi hangisidir?|Vatikan|Monako|Nauru|San Marino|Yaklaşık 0,49 km².
|Coğrafya|Hacimce dünyanın en derin gölü hangisidir?|Baykal Gölü|Hazar Gölü|Victoria Gölü|Superior Gölü|Baykal yaklaşık 1.640 m derinliktedir.
|Hayvanlar|Bugün yaşayan en büyük kuş hangisidir?|Devekuşu|Albatros|Kondor|Emu|
|Hayvanlar|Dalışta en hızlı hızlara ulaşan kuş hangisidir?|Gökdoğan|Kartal|Sağan|Albatros|
|Uzay|Güneş Sistemi’nde bilinen en yüksek yanardağ hangisidir?|Olympus Mons|Mauna Kea|Everest|Maxwell Montes|Mars’tadır.
|Spor|100 metrede 9,58 saniyelik dünya rekoru kime aittir?|Usain Bolt|Tyson Gay|Yohan Blake|Carl Lewis|2009, Berlin.
|Doğa|En hızlı büyüyen bitkiler arasında hangisi öne çıkar?|Bambu|Meşe|Çam|Zeytin|
|Bilim|Doğada bulunan en sert minerallerden en bilineni hangisidir?|Elmas|Kuvars|Topaz|Korindon|
`);

// cümle|doğru|yanlış|yanlış|yanlış
const PROVERB = rows(`
Balık baştan ___.|kokar|avlanır|yenir|kaçar
Damdan düşen, damdan düşenin halinden ___.|anlar|korkar|kaçar|utanır
Meyve veren ağaç ___.|taşlanır|sulanır|kesilir|büyür
Perşembenin gelişi çarşambadan ___ olur.|belli|zor|güzel|uzak
Aç ayı ___.|oynamaz|uyumaz|yürümez|kızmaz
Bakarsan bağ olur, bakmazsan ___ olur.|dağ|çöl|taş|yol
Lafla peynir gemisi ___.|yürümez|batmaz|dolmaz|yanaşmaz
Yerin kulağı ___.|vardır|yoktur|sağırdır|uzundur
`).map(([t, a, b, c, e]) => ({ t, ...mix([a, b, c, e]), x: t.replace('___', a) }));
const QUOTE = mc(`
||“Hababam Sınıfı”nda Kel Mahmut karakterini kim canlandırır?|Münir Özkul|Şener Şen|Adile Naşit|Halit Akçatepe|Münir Özkul
||“Hababam Sınıfı”nda Hafize Ana’yı kim oynar?|Adile Naşit|Fatma Girik|Türkan Şoray|Perran Kutman|Adile Naşit
||“İnek Şaban” tiplemesiyle tanınan oyuncu kimdir?|Kemal Sunal|İlyas Salman|Metin Akpınar|Zeki Alasya|Kemal Sunal
||“Selvi Boylum Al Yazmalım” filminin kadın başrolü kimdir?|Türkan Şoray|Hülya Koçyiğit|Filiz Akın|Fatma Girik|Türkan Şoray
||“Züğürt Ağa”nın başrol oyuncusu kimdir?|Şener Şen|Kemal Sunal|Tarık Akan|Kadir İnanır|Şener Şen
||“Leyla ile Mecnun” dizisinde Mecnun’u kim canlandırır?|Ali Atay|Serkan Keskin|Ahmet Mümtaz Taylan|Osman Sonant|Ali Atay
||“Behzat Ç.” karakterini kim canlandırır?|Erdal Beşikçioğlu|Nejat İşler|Kenan İmirzalıoğlu|Haluk Bilginer|Erdal Beşikçioğlu
||“Ezel” dizisinde Ramiz Dayı’yı kim oynar?|Tuncel Kurtiz|Haluk Bilginer|Çetin Tekindor|Zafer Algöz|Tuncel Kurtiz
`);

const clean = x => { const { c, d, ...rest } = x; return rest; };

exports.apply = (bank, cultural) => {
  add(bank.TF_BANK, TF);
  add(bank.CLOSEST_BANK, CLOSEST);
  add(bank.QUIZ_BANK, QUIZ);
  add(bank.LIAR_BANK, LIAR, x => x.x);
  add(bank.WYR_BANK, WYR, x => x.o.join());
  add(bank.ML_BANK, ML);
  add(bank.EMOJI_BANK, EMOJI, x => x.x);
  add(yks, YKS);
  const words = new Set(Object.values(bank.CODENAMES_WORDS).flat().map(key));
  ['Pergel', 'Kervan', 'Fanus', 'Makara', 'Kuyruk', 'Sarnıç', 'Körük', 'Mızrap', 'Tılsım', 'Girdap', 'Kandil', 'Örs']
    .filter(w => !words.has(key(w))).forEach((w, i) => bank.CODENAMES_WORDS[D[i % 3]].push(w.toLocaleUpperCase('tr-TR')));
  add(bank.IMPOSTER_BANK, ['Kütüphane/Kitapçı', 'Otobüs/Minibüs', 'Dondurma/Buzlu meyve suyu', 'Gitar/Bağlama', 'Ejderha/Dinozor', 'Termos/Matara', 'Kamp/Piknik', 'Müze/Sergi', 'Tost/Sandviç', 'Kayak/Snowboard']
    .map((p, i) => { const [common, imposter] = p.split('/'); return { d: D[i % 3], c: 'Karışık', common, imposter }; }), x => x.common + x.imposter);
  add(newGames.CONNECTIONS, CONNECTIONS, x => x.w.join());
  add(newGames.BLUFF, BLUFF, x => x.q);
  add(newGames.SURVEYS, SURVEYS, x => x.q);
  for (const d of D) { const have = new Set(newGames.WORDS[d].map(key)); newGames.WORDS[d].push(...WORDS[d].filter(w => !have.has(key(w)))); }
  for (const [c, list] of Object.entries(KELIME)) { const have = new Set(newGames.KELIME_CATEGORIES[c].map(key)); newGames.KELIME_CATEGORIES[c].push(...list.filter(w => !have.has(key(w)))); }
  add(extraGames.ANIMATION, ANIMATION.map((q, i) => ({ id: 'ani-plus-' + i, t: q.t, o: q.o, v: q.v, x: q.o[q.v], c: q.c })));
  add(extraGames.RECORDS, RECORDS.map((q, i) => ({ id: 'rec-plus-' + i, t: q.t, o: q.o, v: q.v, x: q.x || q.o[q.v], c: q.c })));
  add(cultural.proverb, PROVERB);
  add(cultural.quote, QUOTE.map(clean));
};

exports.applyLate = (price, comparison) => {
  add(price, PRICE);
  add(comparison, COMPARISON, x => x.t + [...x.o].sort().join());
};

// ---- Sunucu içinde tanımlı havuzlara ekler ----
exports.UNIQUE = ['H ile başlayan bir hayvan yaz.', 'M ile başlayan bir şehir yaz.', 'K ile başlayan bir yiyecek yaz.', 'S ile başlayan bir ülke yaz.',
  'B ile başlayan bir çiçek veya ağaç yaz.', 'T ile başlayan bir meslek yaz.', 'D ile başlayan bir hayvan yaz.', 'A ile başlayan bir meyve yaz.', 'P ile başlayan bir okul eşyası yaz.'];
exports.DIFFERENT = [
  ['Bir sebze adı yaz.', 'domates,salatalık,biber,patlıcan,kabak,ıspanak,pırasa,lahana,karnabahar,brokoli,havuç,patates,soğan,sarımsak,marul,roka,maydanoz,turp,bezelye,fasulye,bamya,enginar,kereviz,pancar'],
  ['Bir renk adı yaz.', 'kırmızı,mavi,yeşil,sarı,mor,turuncu,pembe,siyah,beyaz,gri,kahverengi,lacivert,turkuaz,bordo,bej,lila,eflatun,haki,krem'],
  ['Bir deniz canlısı yaz.', 'balina,yunus,köpek balığı,ahtapot,kalamar,yengeç,ıstakoz,karides,midye,denizanası,deniz yıldızı,deniz atı,fok,hamsi,levrek,çipura,somon,orkinos,palamut,vatoz,müren'],
  ['Bir ağaç türü yaz.', 'çam,meşe,kavak,söğüt,çınar,kayın,ıhlamur,zeytin,ladin,sedir,ardıç,akasya,servi,köknar,gürgen,kestane,ceviz,elma,dut,palmiye'],
  ['Bir içecek adı yaz.', 'su,çay,kahve,süt,ayran,limonata,kola,gazoz,meyve suyu,soda,salep,boza,şalgam,komposto,sıcak çikolata,kefir,şerbet'],
  ['Kırtasiyeden alınan bir şey yaz.', 'kalem,silgi,defter,cetvel,pergel,makas,yapıştırıcı,boya,kalemtıraş,dosya,zımba,ataç,fosforlu kalem,post it,kağıt,açıölçer,gönye'],
  ['Bir vücut organı yaz.', 'kalp,akciğer,karaciğer,böbrek,mide,beyin,dalak,pankreas,bağırsak,deri,göz,kulak,burun,dil,safra kesesi'],
  ['Bir Ege veya Akdeniz tatil yeri yaz.', 'bodrum,marmaris,fethiye,çeşme,alaçatı,kaş,kalkan,antalya,alanya,side,kemer,datça,didim,kuşadası,ayvalık,ölüdeniz,olimpos,belek'],
].map(([t, valid]) => ({ t, valid }));

exports.CELEBS = [['Kıvanç Tatlıtuğ', '1983-10-27'], ['Hande Erçel', '1993-11-24'], ['Aras Bulut İynemli', '1990-08-25'], ['Sezen Aksu', '1954-07-13'],
  ['Billie Eilish', '2001-12-18'], ['Timothée Chalamet', '1995-12-27'], ['Tom Cruise', '1962-07-03'], ['Margot Robbie', '1990-07-02'], ['Ryan Gosling', '1980-11-12'], ['Neymar', '1992-02-05']];

exports.CAREERS = [
  ['Ronaldinho', 'Grêmio altyapısından yetişti.|Paris Saint-Germain ile Avrupa’ya geldi.|Barcelona’da Ballon d’Or kazandı.|Daha sonra Milan ve Flamengo formaları giydi.', 'ronaldinho'],
  ['David Beckham', 'Manchester United altyapısından yetişti.|2003’te Real Madrid’e transfer oldu.|ABD’de LA Galaxy forması giydi.|Kariyerini Paris Saint-Germain’de bitirdi.', 'david beckham,beckham'],
  ['Thierry Henry', 'Monaco’da parladı.|Kısa bir Juventus dönemi yaşadı.|Arsenal’in gol rekorunu kırdı.|Barcelona ve New York Red Bulls’ta da oynadı.', 'thierry henry,henry'],
  ['Didier Drogba', 'Fransa’da Le Mans ve Guingamp’ta oynadı.|Marsilya’dan İngiltere’ye transfer oldu.|Chelsea ile Şampiyonlar Ligi kazandı.|Türkiye’de Galatasaray forması giydi.', 'didier drogba,drogba'],
  ['Arda Güler', 'Gençlerbirliği altyapısında oynadı.|Fenerbahçe’de A takıma çıktı.|2023’te İspanya’ya transfer oldu.|Real Madrid forması giyiyor.', 'arda güler,arda guler,güler'],
  ['Kylian Mbappé', 'Monaco’da genç yaşta yıldızlaştı.|2018 Dünya Kupası’nı kazandı.|Paris Saint-Germain’in gol rekorunu kırdı.|2024’te Real Madrid’e geçti.', 'kylian mbappe,mbappe,mbappé'],
  ['Mohamed Salah', 'Basel ile Avrupa’ya geldi.|Chelsea’de fazla süre bulamadı.|Fiorentina ve Roma’da oynadı.|Liverpool’da efsaneleşti.', 'mohamed salah,salah'],
  ['Robert Lewandowski', 'Lech Poznań’da gol kralı oldu.|Borussia Dortmund’da yıldızlaştı.|Bayern Münih’te 9 dakikada 5 gol attı.|2022’de Barcelona’ya geçti.', 'robert lewandowski,lewandowski'],
].map(([name, hints, answers]) => ({ name, hints: hints.split('|'), answers: answers.split(',') }));

exports.PRODUCTS = [['💻', 'Dizüstü bilgisayar', 10], ['📺', 'Televizyon', 9], ['🛴', 'Elektrikli scooter', 8], ['🔊', 'Bluetooth hoparlör', 6],
  ['☕', 'Kahve makinesi', 6], ['🥽', 'Sanal gerçeklik gözlüğü', 8], ['🎒', 'Sırt çantası', 5], ['🛹', 'Kaykay', 5]];

exports.TABU = rows(`
Asansör|kat,bina,düğme,merdiven,çıkmak
Cüzdan|para,kart,cep,çanta,kimlik
Sürpriz|doğum günü,şaşırmak,hediye,gizli,beklemek
Kütük|ağaç,odun,kesmek,orman,soba
Kamera|fotoğraf,video,çekmek,lens,kayıt
Semaver|çay,demlemek,su,kaynamak,piknik
Pusu|saklanmak,tuzak,beklemek,saldırı,düşman
Uçurtma|rüzgar,ip,gökyüzü,çocuk,kuyruk
Sınav|soru,not,okul,çalışmak,cevap
Salıncak|park,sallanmak,çocuk,ip,oyun
`).map(([word, ban]) => [word, ban.split(',')]);
