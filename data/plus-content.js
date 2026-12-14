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



// v5.12: genişletilmiş içerik dalgası — mevcut veri şemalarıyla uyumlu.
const V6_TF = [
 {d:'easy',c:'Sinema',t:'“Evde Tek Başına” filmindeki çocuğun adı Kevin’dir.',v:true,x:'Filmin ana karakteri Kevin McCallister’dır.'},
 {d:'easy',c:'Coğrafya',t:'İtalya’nın başkenti Roma’dır.',v:true,x:'Roma, İtalya’nın başkentidir.'},
 {d:'medium',c:'Bilim',t:'Yetişkin bir insanın vücudunda genellikle 206 kemik bulunur.',v:true,x:'Yetişkin iskeletinde genellikle 206 kemik bulunur.'},
 {d:'medium',c:'Sinema',t:'“The Office” dizisinin ABD versiyonunda Michael Scott karakterini Steve Carell canlandırır.',v:true,x:'Michael Scott karakterini Steve Carell canlandırır.'},
 {d:'hard',c:'Astronomi',t:'Venüs kendi ekseni etrafında çoğu gezegene göre ters yönde döner.',v:true,x:'Venüs retrograd yönde döner.'},
 {d:'easy',c:'Müzik',t:'Tarkan’ın “Şımarık” şarkısı Türkçe pop müziğin bilinen hitlerindendir.',v:true,x:'Şımarık, Tarkan’ın uluslararası tanınan şarkılarındandır.'},
 {d:'medium',c:'Spor',t:'Voleybolda bir takım sahada aynı anda 6 oyuncuyla bulunur.',v:true,x:'Salon voleybolunda sahada takım başına 6 oyuncu vardır.'},
 {d:'hard',c:'Teknoloji',t:'HTML, web sayfalarının yapısını tanımlamak için kullanılan bir işaretleme dilidir.',v:true,x:'HTML bir işaretleme dilidir.'}
];
const V6_CLOSEST = [
 {d:'easy',c:'Sinema',t:'Bir standart sinema filminde saniyede genellikle kaç kare gösterilir?',v:24,u:'kare/saniye',x:'Sinemada yaygın standart 24 kare/saniyedir.'},
 {d:'medium',c:'Uzay',t:'Mars’ın iki doğal uydusu vardır. Bunlardan birinin adı nedir?',v:2,u:'uydu',x:'Mars’ın Phobos ve Deimos adlı iki uydusu vardır.'},
 {d:'easy',c:'Spor',t:'Bir futbol maçının normal süresi kaç dakikadır?',v:90,u:'dakika',x:'Normal süre iki 45 dakikalık devreden oluşur.'},
 {d:'medium',c:'Müzik',t:'Standart bir gitarın genellikle kaç teli vardır?',v:6,u:'tel',x:'Standart gitarların çoğu altı tellidir.'},
 {d:'hard',c:'Coğrafya',t:'Japonya’nın kaç ana adası vardır?',v:4,u:'ana ada',x:'Honshu, Hokkaido, Kyushu ve Shikoku dört ana adadır.'},
 {d:'easy',c:'Yemek',t:'Bir düzine kaç adettir?',v:12,u:'adet',x:'Bir düzine 12 adettir.'}
];
const V6_QUIZ = [
 {d:'easy',c:'Sinema',t:'“Breaking Bad” dizisinde Walter White’ın eski öğrencisi kimdir?',o:['Jesse Pinkman','Saul Goodman','Hank Schrader','Gus Fring'],v:0,x:'Jesse Pinkman, Walter White’ın eski öğrencisidir.'},
 {d:'easy',c:'Animasyon',t:'“Ters Yüz” filminde Neşe hangi duyguyu temsil eder?',o:['Mutluluk','Korku','Öfke','Üzüntü'],v:0,x:'Neşe, Riley’nin mutluluk duygusunu temsil eder.'},
 {d:'medium',c:'Sinema',t:'“Yüzüklerin Efendisi” serisinde yüzüğü yok etmek için hangi bölgeye gidilir?',o:['Mordor','Rohan','Shire','Gondor'],v:0,x:'Tek Yüzük, Mordor’daki Hüküm Dağı’nda yok edilmelidir.'},
 {d:'medium',c:'Müzik',t:'Queen grubunun solisti kimdir?',o:['Freddie Mercury','David Bowie','Elton John','Mick Jagger'],v:0,x:'Queen’in efsanevi solisti Freddie Mercury’dir.'},
 {d:'easy',c:'Türkiye',t:'Türkiye’nin en kalabalık şehri hangisidir?',o:['İstanbul','Ankara','İzmir','Bursa'],v:0,x:'İstanbul Türkiye’nin en kalabalık şehridir.'},
 {d:'medium',c:'Oyun',t:'Minecraft’ta Ender Dragon hangi boyutta bulunur?',o:['The End','Nether','Overworld','Deep Dark'],v:0,x:'Ender Dragon, The End boyutunda bulunur.'},
 {d:'hard',c:'Bilim',t:'Periyodik tabloda “Ag” hangi elementi gösterir?',o:['Gümüş','Altın','Argon','Alüminyum'],v:0,x:'Ag, gümüşün kimyasal sembolüdür.'},
 {d:'medium',c:'Sinema',t:'“Karayip Korsanları” serisinde Jack Sparrow’u kim canlandırır?',o:['Johnny Depp','Orlando Bloom','Geoffrey Rush','Javier Bardem'],v:0,x:'Jack Sparrow karakterini Johnny Depp canlandırır.'}
].map(q=>({...q,...mix(q.o)}));
const V6_LIAR = [
 {d:'easy',c:'Sinema',t:'Hangisi yanlıştır?',o:['Shrek bir animasyon karakteridir','Nemo bir palyaço balığıdır','Woody bir uzay korucusudur','Simba Aslan Kral’ın karakteridir'],v:2,x:'Woody bir kovboy oyuncağıdır; Buzz Lightyear uzay korucusudur.'},
 {d:'medium',c:'Bilim',t:'Hangisi yanlıştır?',o:['Jüpiter bir gaz devidir','Dünya’nın doğal uydusu Ay’dır','Güneş bir gezegendir','Mars Kızıl Gezegen olarak bilinir'],v:2,x:'Güneş bir yıldızdır.'},
 {d:'medium',c:'Teknoloji',t:'Hangisi yanlıştır?',o:['SSD veri depolar','RAM geçici bellektir','GPU grafik işlemlerinde kullanılır','Wi-Fi kablolu bağlantı türüdür'],v:3,x:'Wi-Fi kablosuz ağ teknolojisidir.'}
];
const V6_WYR = [
 {d:'easy',c:'Eğlence',t:'Bir hafta boyunca hangisini seçerdin?',o:['Sadece film izlemek','Sadece dizi izlemek'],v:null,x:'Grubun tercihi sonuçları belirler.'},
 {d:'medium',c:'Fantastik',t:'Hangi evrende yaşamak isterdin?',o:['Harry Potter','Yüzüklerin Efendisi'],v:null,x:'Grubun tercihi sonuçları belirler.'},
 {d:'medium',c:'Günlük',t:'Hangisinden vazgeçmek daha zor olurdu?',o:['Müzik dinlemek','Film ve dizi izlemek'],v:null,x:'Grubun tercihi sonuçları belirler.'},
 {d:'hard',c:'Hayal Gücü',t:'Bir yetenek seç:',o:['Her enstrümanı çalabilmek','Her dili konuşabilmek'],v:null,x:'Grubun tercihi sonuçları belirler.'}
];
const V6_ML = [
 'Bir filmde kötü karakteri oynasa rolüne en çok yakışacak kişi?',
 'Bir yarışmada son ana kadar sakin kalabilecek kişi?',
 'Bir günlüğüne ünlü olsa en çok şaşıracağımız kişi?',
 'Tatil planını son dakikada değiştirecek kişi?',
 'Bir bilgi yarışmasında beklenmedik şekilde finale çıkacak kişi?',
 'Grubun içinde en iyi dedektif olabilecek kişi?',
 'Bir karaoke gecesinde mikrofonu bırakmayacak kişi?',
 'Kaybolsak bizi doğru yere ulaştıracağına en çok güveneceğimiz kişi?'
].map((t,i)=>({d:['easy','medium','hard'][i%3],c:'Arkadaş Grubu',t:'Odada kim daha olası: '+t,o:[],v:null,x:'Oyuncular birbirini oylasın.'}));
const V6_EMOJI = [
 {d:'easy',c:'Film',t:'🧙‍♂️💍🌋',a:['yüzüklerin efendisi','lord of the rings','lotr'],x:'Yüzüklerin Efendisi'},
 {d:'easy',c:'Dizi',t:'🧪🧔💎',a:['breaking bad'],x:'Breaking Bad'},
 {d:'medium',c:'Film',t:'🪓🏨❄️',a:['the shining','cinnet'],x:'Cinnet'},
 {d:'medium',c:'Animasyon',t:'🐼🥋🏯',a:['kung fu panda'],x:'Kung Fu Panda'},
 {d:'easy',c:'Dizi',t:'👨‍👩‍👧‍👦☕🛋️',a:['friends'],x:'Friends'},
 {d:'medium',c:'Film',t:'🪐👨‍🚀🥔',a:['marsli','the martian'],x:'Marslı'},
 {d:'easy',c:'Animasyon',t:'🧠😊😡😢',a:['ters yuz','inside out'],x:'Ters Yüz'},
 {d:'medium',c:'Dizi',t:'🦑🎮🔺',a:['squid game'],x:'Squid Game'}
];
const V6_CONNECTIONS = [
 {d:'easy',c:'Mutfak',w:['Tava','Spatula','Ocak','Yağ'],a:['yemek pişirmek','mutfak','kızartma']},
 {d:'medium',c:'Sinema',w:['Kurgu','Montaj','Sahne','Geçiş'],a:['film kurgusu','video düzenleme','montaj']},
 {d:'medium',c:'Futbol',w:['Penaltı','Korner','Ofsayt','Serbest vuruş'],a:['futbol kuralları','futbol maçı']},
 {d:'hard',c:'Bilim',w:['Proton','Nötron','Elektron','Çekirdek'],a:['atom','atomun yapısı']}
];
const V6_BLUFF = [
 {q:'Bir “cameo” oyunculuk nedir?',a:'Kısa ve genellikle sürpriz konuk görünümü',fake:['Bir karakterin çocukluk hâlini canlandırmak','Dublaj sanatçısının sahneye çıkması','Bir filmin jeneriğini yönetmek'],c:'Sinema'},
 {q:'Satrançta “rok” hamlesi hangi iki taşı birlikte hareket ettirir?',a:'Şah ve kale',fake:['Vezir ve şah','At ve kale','Fil ve şah'],c:'Spor ve oyun'},
 {q:'Bir müzik parçasında “nakarat” neyi ifade eder?',a:'Şarkı içinde tekrarlanan bölüm',fake:['Şarkının yalnızca giriş kısmı','Enstrümantal ara bölüm','Şarkının sonundaki sessizlik'],c:'Müzik'},
 {q:'“Binge-watching” ne demektir?',a:'Bir dizinin çok sayıda bölümünü art arda izlemek',fake:['Bir diziyi altyazısız izlemek','Bir filmi yavaşlatılmış izlemek','Bir diziyi yalnızca finalinden izlemek'],c:'Dizi'}
];
const V6_SURVEYS = [
 {q:'Arkadaş grubuyla film gecesinde ilk hangi tür seçilir?',o:[['Komedi',32],['Aksiyon',27],['Korku',19],['Bilim kurgu',13],['Animasyon',9]]},
 {q:'Bir yolculukta en çok hangisi işe yarar?',o:[['Müzik listesi',31],['Atıştırmalık',26],['Şarj aleti',24],['Boyun yastığı',12],['Kitap',7]]},
 {q:'Bir oyun gecesinde en çok hangi özellik aranır?',o:[['Komik olması',34],['Rekabet',25],['Kolay öğrenilmesi',20],['Takım oyunu',13],['Strateji',8]]}
];
const V6_ANIMATION = [
 {id:'v6-ani-1',t:'“Oyuncak Hikâyesi”nde Buzz Lightyear’ın ünlü sözü hangisidir?',o:['Sonsuzluğa ve ötesine!','Ben senin babanım!','Hadi uçalım!','Oyuncaklar bir arada!'],v:0,c:'Pixar'},
 {id:'v6-ani-2',t:'“Ratatuy” filminde yemek yapmayı seven fare hangisidir?',o:['Remy','Emile','Django','Linguini'],v:0,c:'Pixar'},
 {id:'v6-ani-3',t:'“Ejderhanı Nasıl Eğitirsin”de Dişsiz hangi ejderha türüdür?',o:['Gece Öfkesi','Gronckle','Kâbus','Ölüm Şarkısı'],v:0,c:'DreamWorks'},
 {id:'v6-ani-4',t:'“Avatar: Son Hava Bükücü”de Aang’in uçan bizonunun adı nedir?',o:['Appa','Momo','Zuko','Iroh'],v:0,c:'Avatar'},
 {id:'v6-ani-5',t:'“Arabalar” serisinde Şimşek McQueen’in en yakın dostu kimdir?',o:['Mater','Chick Hicks','Doc Hudson','Sally'],v:0,c:'Pixar'}
];
const V6_RECORDS = [
 {id:'v6-rec-1',t:'Bir NBA maçında normal sürede kaç çeyrek oynanır?',o:['4','2','3','5'],v:0,x:'NBA maçları dört çeyrekten oluşur.',c:'Spor'},
 {id:'v6-rec-2',t:'Bir standart satranç tahtasında kaç kare vardır?',o:['64','32','81','100'],v:0,x:'8×8 satranç tahtasında 64 kare bulunur.',c:'Oyun'},
 {id:'v6-rec-3',t:'Dünya Kupası futbol turnuvası normalde kaç yılda bir düzenlenir?',o:['4','2','3','5'],v:0,x:'FIFA Dünya Kupası dört yılda bir düzenlenir.',c:'Spor'},
 {id:'v6-rec-4',t:'Bir olimpik yüzme havuzunun uzunluğu kaç metredir?',o:['50','25','40','100'],v:0,x:'Olimpik uzun kulvar havuzu 50 metredir.',c:'Spor'}
];
const V6_PROVERB = rows(`
Dost kara günde ___.|belli olur|unutulur|kaybolur|konuşur
Sakla samanı, gelir ___.|zamanı|yazı|kışı|baharı
Ağaç yaşken ___.|eğilir|kırılır|büyür|kurur
Bir elin nesi var, iki elin ___.|sesi var|gücü var|işi var|yolu var
`).map(([t,a,b,c,d])=>({t,...mix([a,b,c,d]),x:t.replace('___',a)}));
const V6_QUOTE = [
 {d:'easy',c:'Diziler',t:'“Ezel” dizisinde Ramiz Dayı karakterini kim canlandırır?',o:['Tuncel Kurtiz','Haluk Bilginer','Çetin Tekindor','Zafer Algöz'],v:0,x:'Ramiz Dayı karakterini Tuncel Kurtiz canlandırır.'},
 {d:'medium',c:'Diziler',t:'“Kurtlar Vadisi”nde Polat Alemdar karakterini kim canlandırır?',o:['Necati Şaşmaz','Oktay Kaynarca','Gürkan Uygun','Kenan Çoban'],v:0,x:'Polat Alemdar karakterini Necati Şaşmaz canlandırır.'},
 {d:'medium',c:'Diziler',t:'“Muhteşem Yüzyıl”da Hürrem Sultan’ı canlandıran oyuncu kimdir?',o:['Meryem Uzerli','Beren Saat','Bergüzar Korel','Tuba Büyüküstün'],v:0,x:'Hürrem Sultan’ı Meryem Uzerli canlandırmıştır.'}
];

const clean = x => { const { c, d, ...rest } = x; return rest; };

exports.apply = (bank, cultural) => {
  add(bank.TF_BANK, V6_TF);
  add(bank.CLOSEST_BANK, V6_CLOSEST);
  add(bank.QUIZ_BANK, V6_QUIZ, x => x.t);
  add(bank.LIAR_BANK, V6_LIAR, x => x.t + x.o.join());
  add(bank.WYR_BANK, V6_WYR, x => x.t + x.o.join());
  add(bank.ML_BANK, V6_ML);
  add(bank.EMOJI_BANK, V6_EMOJI, x => x.x);
  add(newGames.CONNECTIONS, V6_CONNECTIONS, x => x.w.join());
  add(newGames.BLUFF, V6_BLUFF, x => x.q);
  add(newGames.SURVEYS, V6_SURVEYS, x => x.q);
  add(extraGames.ANIMATION, V6_ANIMATION);
  add(extraGames.RECORDS, V6_RECORDS);
  add(cultural.proverb, V6_PROVERB);
  add(cultural.quote, V6_QUOTE, x => x.t);
  add(bank.TF_BANK, TF);
  add(bank.CLOSEST_BANK, CLOSEST);
  add(bank.QUIZ_BANK, QUIZ);
  add(bank.LIAR_BANK, LIAR, x => x.x);
  add(bank.WYR_BANK, WYR, x => x.o.join());
  add(bank.ML_BANK, ML);
  add(bank.EMOJI_BANK, EMOJI, x => x.x);
  add(yks, YKS);
  for (const [d, list] of Object.entries({easy:['mikrofon','kulaklık','kumanda','valiz','bileklik','futbol','sinema','kamera','oyuncak','bisiklet'],medium:['gösteriş','sahneleme','yönetmen','şampiyona','karakteristik','yansıtıcı','bulutlanma','koleksiyon'],hard:['mütemerkiz','müktesebat','müteşekkir','mütemayil','müphemiyet']})) { const have=new Set(newGames.WORDS[d].map(key)); newGames.WORDS[d].push(...list.filter(w=>!have.has(key(w)))); }
  for (const [c,list] of Object.entries({'İsim':['Mina','Atlas','Ege','Lina','Mira','Baran'],'Şehir':['Çanakkale','Kütahya','Düzce','Ağrı','Isparta','Tekirdağ'],'Ülke':['Güney Kore','İrlanda','Şili','Tayland','Finlandiya'],'Film':['Marslı','Wonka','Dune 2','Deadpool','John Wick'],'Sanatçı':['Mabel Matiz','Motive','Güneş','Dua Lipa','Bruno Mars'],'Nesne':['Tripod','Drone','Projektör','Kulaklık','Mikser']})) { const pool=newGames.KELIME_CATEGORIES[c]; if(pool){const have=new Set(pool.map(key));pool.push(...list.filter(w=>!have.has(key(w))));} }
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
  add(price, [
   {d:'easy',c:'Teknoloji',t:'Kablosuz kulak üstü kulaklığın fiyatı yaklaşık kaç TL olabilir?',v:3500,u:'TL',x:'Marka ve modele göre değişen yaklaşık oyun değeridir.'},
   {d:'medium',c:'Oyun',t:'Yeni nesil bir oyun konsolunun fiyatı yaklaşık kaç TL olabilir?',v:28000,u:'TL',x:'Paket ve satıcıya göre değişen yaklaşık oyun değeridir.'},
   {d:'hard',c:'Teknoloji',t:'Üst segment bir OLED televizyonun fiyatı yaklaşık kaç TL olabilir?',v:95000,u:'TL',x:'Ekran boyutu ve modele göre değişen yaklaşık oyun değeridir.'},
   {d:'easy',c:'Günlük Yaşam',t:'Bir termosun fiyatı yaklaşık kaç TL olabilir?',v:900,u:'TL',x:'Marka ve hacme göre değişen yaklaşık oyun değeridir.'},
   {d:'medium',c:'Spor',t:'Orta segment bir koşu ayakkabısının fiyatı yaklaşık kaç TL olabilir?',v:4500,u:'TL',x:'Marka ve modele göre değişen yaklaşık oyun değeridir.'}
  ]);
  add(comparison, [
   {t:'Genellikle daha pahalı olan hangisi?',o:['OLED televizyon','Standart LED monitör'],v:0,x:'Ekran boyutu ve özelliklere göre değişebilir.'},
   {t:'Genellikle daha pahalı olan hangisi?',o:['PlayStation 5','Standart kablosuz oyun kolu'],v:0,x:'Model ve kampanyalara göre değişebilir.'},
   {t:'Genellikle daha yüksek fiyatlı olan hangisi?',o:['Profesyonel fotoğraf makinesi gövdesi','Giriş seviyesi aksiyon kamerası'],v:0,x:'Marka ve modele göre değişebilir.'}
  ], x => x.t + [...x.o].sort().join());
  add(price, PRICE);
  add(comparison, COMPARISON, x => x.t + [...x.o].sort().join());
};

// ---- Sunucu içinde tanımlı havuzlara ekler ----
exports.UNIQUE = ['Bir film karakteri yaz.', 'M ile başlayan bir çizgi film karakteri yaz.', 'Bir Türk dizisi adı yaz.', 'Bir süper kahraman adı yaz.', 'Bir oyun konsolu markası yaz.', 'H ile başlayan bir hayvan yaz.', 'M ile başlayan bir şehir yaz.', 'K ile başlayan bir yiyecek yaz.', 'S ile başlayan bir ülke yaz.',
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

exports.CELEBS = [['Cem Yılmaz','1973-04-23'],['Demet Evgar','1980-05-19'],['Burak Özçivit','1984-12-24'],['Büşra Develi','1993-02-25'],['Leonardo DiCaprio','1974-11-11'],['Zendaya','1996-09-01'],['Chris Hemsworth','1983-08-11'],['Emma Stone','1988-11-06'],['Pedro Pascal','1975-04-02'],['Jenna Ortega','2002-09-27'],['Kıvanç Tatlıtuğ', '1983-10-27'], ['Hande Erçel', '1993-11-24'], ['Aras Bulut İynemli', '1990-08-25'], ['Sezen Aksu', '1954-07-13'],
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

exports.PRODUCTS = [['🎮','Oyun konsolu',12],['📷','Fotoğraf makinesi',10],['⌚','Akıllı saat',8],['🎧','Kablosuz kulaklık',7],['🧳','Kabin boy valiz',6],['🖥️','Oyuncu monitörü',9],['💻', 'Dizüstü bilgisayar', 10], ['📺', 'Televizyon', 9], ['🛴', 'Elektrikli scooter', 8], ['🔊', 'Bluetooth hoparlör', 6],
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
Senaryo|film,yazmak,oyuncu,hikâye,yönetmen
Fragman|film,tanıtım,video,sinema,ön izleme
Final|son,bölüm,maç,kazanmak,bitiş
Kamp|çadır,orman,ateş,uyku,doğa
Podcast|ses,yayın,mikrofon,bölüm,dinlemek
Drone|uçmak,kamera,kumanda,hava,görüntü
Koleksiyon|biriktirmek,parça,seri,hobi,nadir
Şampiyon|kazanmak,kupa,turnuva,birinci,başarı
Dedektif|polis,suç,ipucu,araştırma,gizem
Karaoke|şarkı,mikrofon,söylemek,müzik,eğlence
Kulis|sahne,oyuncu,perde,tiyatro,arka taraf
Dublaj|ses,oyuncu,çeviri,film,konuşmak
Yönetmen|film,kamera,sahne,çekim,oyuncu
Fragman|film,tanıtım,video,sinema,ön izleme
Korsan|gemi,deniz,hazine,Jack Sparrow,haydut
Galaksi|uzay,yıldız,gezegen,Saman yolu,evren
Robot|makine,yapay zekâ,metal,otomatik,insansı
Nakarat|şarkı,tekrar,müzik,söz,bölüm
Kampüs|üniversite,öğrenci,fakülte,ders,okul
`).map(([word, ban]) => [word, ban.split(',')]);
