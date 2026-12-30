'use strict';
// Yılbaşı içerik paketi. Seçenekli sorularda doğru cevap İLK yazılır; yüklenirken karıştırılır.
const newGames = require('./data/new-games');
const rows = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
const D = ['easy', 'medium', 'hard'];
function mix(options) {
  const a = [...options];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return { o: a, v: a.indexOf(options[0]) };
}

const TF = rows(`
Ahtapotun üç kalbi vardır.|1|İki kalp solungaçlara, biri vücuda kan pompalar.
Muz bitkisi bir ağaçtır.|0|Muz, dev bir otsu bitkidir.
Venüs’te bir gün, bir Venüs yılından uzundur.|1|Kendi ekseninde dönüşü Güneş çevresindeki turundan uzun sürer.
Yarasalar kördür.|0|Yarasalar görebilir; çoğu ayrıca sesle yön bulur.
Kutup ayısının derisi siyahtır.|1|Beyaz görünen tüylerin altındaki deri koyudur.
İnsanın en uzun kemiği kaval kemiğidir.|0|En uzun kemik uyluk kemiğidir.
Işık, Güneş’ten Dünya’ya yaklaşık 8 dakikada ulaşır.|1|Ortalama süre 8 dakika 20 saniyedir.
Avustralya’nın başkenti Sidney’dir.|0|Başkent Canberra’dır.
Köpekbalıklarının iskeleti kıkırdaktır.|1|Kemik yerine kıkırdaktan oluşur.
Elmas, demirden yapılır.|0|Elmas karbondan oluşur.`);
// soru|doğru|yanlış|yanlış|yanlış
const QUIZ = rows(`
Güneş sisteminin en büyük gezegeni hangisidir?|Jüpiter|Satürn|Neptün|Uranüs
Hangi ülkenin bayrağı dikdörtgen değildir?|Nepal|İsviçre|Japonya|Katar
Periyodik tabloda “Au” hangi elementtir?|Altın|Gümüş|Alüminyum|Bakır
Dünyanın en uzun yüksek dağ sırası And Dağları hangi kıtadadır?|Güney Amerika|Asya|Afrika|Avrupa
İstiklal Marşı’nın şairi kimdir?|Mehmet Akif Ersoy|Namık Kemal|Ziya Gökalp|Yahya Kemal Beyatlı
Yetişkin bir insanda genellikle kaç diş bulunur (yirmilikler dahil)?|32|28|30|36
Mona Lisa hangi müzede sergilenir?|Louvre|Prado|Uffizi|British Museum
Satrançta yalnızca çapraz giden taş hangisidir?|Fil|Kale|At|Piyon
Hangi hayvan yumurtlayan bir memelidir?|Ornitorenk|Yunus|Yarasa|Koala
Göbeklitepe hangi ilimizdedir?|Şanlıurfa|Mardin|Diyarbakır|Gaziantep`);
// yanlış olan İLK|doğru|doğru|doğru
const LIAR = rows(`
Ay kendi ışığını üretir|Güneş bir yıldızdır|Mars’ın iki uydusu vardır|Satürn’ün halkaları vardır
Penguenler Kuzey Kutbu’nda doğal olarak yaşar|Kutup ayıları Kuzey Kutbu çevresinde yaşar|Develer hörgüçlerinde yağ depolar|Zürafalar otçuldur
Su deniz seviyesinde 90 derecede kaynar|Su 0 derecede donar|Buz suda yüzer|Ses suda havadakinden hızlı yayılır
Ankara Türkiye’nin en kalabalık şehridir|İstanbul iki kıtaya yayılır|Kızılırmak Karadeniz’e dökülür|Ağrı Dağı Türkiye’nin en yüksek dağıdır`);
const WYR = rows(`
Bir yıl boyunca her cümleni şarkı söyleyerek kurmak|Bir yıl boyunca her yere dans ederek gitmek
Herkesin aklından geçeni duymak|Herkesin senin aklından geçeni duyması
Her gün aynı yemeği yemek|Her gün aynı şarkıyı dinlemek
Bir daha hiç üşümemek|Bir daha hiç terlememek
Yılbaşında çekilişten çorap çıkması|Çekilişten kendi aldığın hediyenin çıkması
10 dakika geleceği görmek|Geçmişten tek bir günü yeniden yaşamak
Telefonsuz bir hafta|Uykusu sürekli yarım bir hafta
Ünlü ama parasız olmak|Zengin ama kimsenin tanımadığı biri olmak
Her esnediğinde hapşırmak|Her güldüğünde hıçkırmak
Arkadaşlarının tüm eski fotoğraflarını görmek|Kendi eski fotoğraflarını kimsenin görememesi`);
const ML = ['Yılbaşı gecesi saat 12’den önce uyuyakalır', 'Hediyeyi son dakikada benzinlikten alır', 'Tombalada hile yapmaya çalışır', '“Bu yıl spora başlıyorum” deyip ilk gün bırakır', 'Grup mesajını okuyup cevap vermez', 'Aldığı hediyeyi başkasına hediye eder', 'Gece yarısı eski sevgiliye mesaj atar', 'Sofrayı herkes oturmadan bitirir', 'Geri sayımı yanlış yapar', 'Zombi istilasında ilk satan kişi olur', 'Ünlü olunca arkadaşlarını tanımaz', 'Kendi şakasına en çok güler', 'Kaybolup yine de yol tarifi verir', '“5 dakikaya oradayım” derken duşa girer'];
// emojiler|cevap|kabul edilen yazımlar
const EMOJI = rows(`
🚢🧊💔|Titanik|titanik,titanic
🧙‍♂️💍🌋|Yüzüklerin Efendisi|yüzüklerin efendisi,lord of the rings
🕷️🧑🏙️|Örümcek Adam|örümcek adam,spiderman,spider man
❄️👭⛄|Karlar Ülkesi|karlar ülkesi,frozen
🐠🔍🌊|Kayıp Balık Nemo|kayıp balık nemo,nemo,finding nemo
🎈🏠👴|Yukarı Bak|yukarı bak,up
🐀👨‍🍳🍲|Ratatuy|ratatuy,ratatouille,aşçı fare
👦🏠🎄|Evde Tek Başına|evde tek başına,home alone
🦖🏝️🚙|Jurassic Park|jurassic park
🤖🌱🚀|Vol-i|vol-i,wall-e,walle,voli`);
const IMPOSTER = ['Yılbaşı Ağacı/Palmiye', 'Kardan Adam/Korkuluk', 'Tombala/Bingo', 'Havai Fişek/Meşale', 'Hediye Paketi/Koli', 'Sıcak Çikolata/Salep', 'Kestane/Fındık', 'Atkı/Kravat'];
const BLUFF = [
  ['“Serendipity” kelimesi neyi anlatır?', 'Aramadığın güzel bir şeyi tesadüfen bulmak', ['Uzun süre sessiz kalabilme yeteneği', 'Gün batımını izlerken hissedilen hüzün', 'Bir yeri ilk kez görüp tanıdık bulmak']],
  ['“Gurk” halk ağzında ne demektir?', 'Kuluçkaya yatmak isteyen tavuk', ['Ağzı dar su testisi', 'Kışlık odun yığını', 'Çok konuşan çocuk']],
  ['“Müşkülpesent” kime denir?', 'Zor beğenen kimseye', ['Sık borç isteyene', 'Geç uyananlara', 'Her işe karışana']],
  ['“Alacakaranlık” ne zamandır?', 'Güneş doğmadan önceki ve battıktan sonraki loşluk', ['Ay tutulmasının başladığı an', 'Gece yarısından sonraki ilk saat', 'Sisli öğle vakti']]
];

function add(pool, items, key) {
  if (!pool) return;
  const norm = x => String(key(x)).toLocaleLowerCase('tr-TR');
  const seen = new Set(pool.map(norm));
  for (const item of items) if (!seen.has(norm(item))) { seen.add(norm(item)); pool.push(item); }
}
exports.apply = bank => {
  add(bank.TF_BANK, TF.map(([t, v, x], i) => ({ d: D[i % 3], c: 'Genel Kültür', t, v: v === '1', x })), x => x.t);
  add(bank.QUIZ_BANK, QUIZ.map(([t, ...o], i) => ({ d: D[i % 3], c: 'Genel Kültür', t, ...mix(o), x: `Doğru cevap: ${o[0]}` })), x => x.t);
  add(bank.LIAR_BANK, LIAR.map((o, i) => ({ d: D[i % 3], c: 'Genel Kültür', t: 'Hangisi yanlıştır?', ...mix(o), x: `Yanlış olan: ${o[0]}` })), x => x.x);
  add(bank.WYR_BANK, WYR.map((o, i) => ({ d: D[i % 3], c: 'Günlük', t: 'Hangisini seçerdin?', o, v: null, x: 'Çoğunluğun seçtiği seçenek puan kazandırır!' })), x => x.o.join());
  add(bank.ML_BANK, ML.map((s, i) => ({ d: D[i % 3], c: 'Grup', t: `Odada kim daha olası: ${s}?`, o: [], v: null, x: 'Arkadaşlarını oyla!' })), x => x.t);
  add(bank.EMOJI_BANK, EMOJI.map(([t, x, a], i) => ({ d: D[i % 3], c: 'Film', t, a: a.split(','), x })), x => x.x);
  add(bank.IMPOSTER_BANK, IMPOSTER.map((p, i) => { const [common, imposter] = p.split('/'); return { d: D[i % 3], c: 'Karışık', common, imposter }; }), x => x.common + x.imposter);
  add(newGames.BLUFF, BLUFF.map(([q, a, fake]) => ({ q, a, fake })), x => x.q);
};

/* ---------- İkinci paket ---------- */
const extraGames = require('./data/extra-games');
const plus = require('./data/plus-content');
const yks = require('./data/yks-bank');
const tabuCards = require('./data/tabu-cards');

const TF2 = rows(`
Bal uygun saklandığında çok uzun süre bozulmadan kalabilir.|1|Düşük su oranı ve asitliği mikropların üremesini zorlaştırır.
İnsanlar beyinlerinin yalnızca yüzde onunu kullanır.|0|Bu yaygın bir efsanedir; beynin tamamının işlevi vardır.
Zürafanın boynunda insanla aynı sayıda omur vardır.|1|İkisinde de yedi boyun omuru bulunur.
Büyük Kanyon Brezilya’dadır.|0|ABD’nin Arizona eyaletindedir.
Satürn’ün yoğunluğu sudan düşüktür.|1|Ortalama yoğunluğu suyunkinden azdır.
Köpekbalığı bir memelidir.|0|Köpekbalıkları balıktır.
Nil Nehri Akdeniz’e dökülür.|1|Mısır üzerinden Akdeniz’e ulaşır.
Piramitler Güney Amerika’da hiç yoktur.|0|Peru ve çevresinde de piramit biçimli yapılar vardır.`);
const QUIZ2 = rows(`
Hangi gezegen “Kızıl Gezegen” diye anılır?|Mars|Venüs|Jüpiter|Merkür
Japonya’nın başkenti hangisidir?|Tokyo|Kyoto|Osaka|Seul
“Sefiller” romanının yazarı kimdir?|Victor Hugo|Balzac|Tolstoy|Dickens
Bir futbol takımı sahaya kaç oyuncuyla başlar?|11|10|9|12
Suyun kimyasal formülü nedir?|H2O|CO2|O2|NaCl
Kapadokya ağırlıklı olarak hangi ilimizdedir?|Nevşehir|Konya|Sivas|Ankara
Hangisi bir yaylı çalgıdır?|Kemençe|Zurna|Darbuka|Ney
Dünyanın en büyük sıcak çölü hangisidir?|Sahra|Gobi|Kalahari|Atacama`);
const LIAR2 = rows(`
Güneş batıdan doğar|Dünya Güneş’in çevresinde döner|Ay Dünya’nın uydusudur|Jüpiter bir gaz devidir
İzmir Karadeniz kıyısındadır|Trabzon Karadeniz kıyısındadır|Antalya Akdeniz kıyısındadır|Edirne Trakya’dadır
Kelebekler yumurtadan kelebek olarak çıkar|Kurbağalar başkalaşım geçirir|Arılar bal yapar|Yılanlar sürüngendir
Voleybolda bir takım sahada 5 kişidir|Basketbolda bir takım sahada 5 kişidir|Futbolda kaleci elini kullanabilir|Teniste file vardır`);
const WYR2 = rows(`
Hep yazın yaşamak|Hep kışın yaşamak
Hayatın boyunca bedava yemek|Hayatın boyunca bedava seyahat
Her dili konuşabilmek|Her enstrümanı çalabilmek
Geçmişe bir bilet|Geleceğe bir bilet
Hiç trafiğe takılmamak|Hiç sıra beklememek
Sadece fısıldayarak konuşmak|Sadece bağırarak konuşmak
Unutulmaz bir hafıza|İstediğini unutabilme gücü
Arkadaşlarınla küçük bir ev|Yalnız kocaman bir saray`);
const ML2 = ['Kendi doğum gününü unutur', 'Yanlış gruba mesaj atar', 'Bir reality şovu kazanır', 'Uçağı kaçırır', 'Kedilerle dolu bir ev kurar', 'Pazarlıkta herkesi yener', 'Film ortasında uyur', '“Az kaldı” deyip saatlerce gelmez', 'Lottoyu kazanıp bileti kaybeder', 'Bir gün televizyona çıkar'];
const EMOJI2 = rows(`
🦁👑🌅|Aslan Kral|aslan kral,lion king,the lion king
🧞‍♂️🪔🏜️|Alaaddin|alaaddin,aladdin
🕰️🚗⚡|Geleceğe Dönüş|geleceğe dönüş,back to the future
🦈🌊😱|Jaws|jaws,denizin dişleri
👻🚫🔫|Hayalet Avcıları|hayalet avcıları,ghostbusters
🐼🥋🍜|Kung Fu Panda|kung fu panda
🧸🤠🚀|Oyuncak Hikayesi|oyuncak hikayesi,oyuncak hikâyesi,toy story
🍫🏭🎩|Charlie’nin Çikolata Fabrikası|charlie nin çikolata fabrikası,çikolata fabrikası`);
// soru|değer|birim
const CLOSE2 = rows(`
Bir yılda kaç hafta vardır? (tam hafta)|52|hafta
Piyanoda standart olarak kaç tuş bulunur?|88|tuş
Yetişkin bir insanda kaç kemik vardır?|206|kemik
Satranç tahtasında kaç kare vardır?|64|kare
İstanbul hangi yıl fethedildi?|1453|
Türkiye Cumhuriyeti hangi yıl ilan edildi?|1923|
İnsan ilk kez hangi yıl Ay’a ayak bastı?|1969|
Bir iskambil destesinde jokersiz kaç kart vardır?|52|kart
Maraton yaklaşık kaç kilometredir?|42|km
Olimpiyat bayrağında kaç halka vardır?|5|halka`);
const COMPARE2 = rows(`
Hangisi daha yüksek?|Ağrı Dağı|Erciyes Dağı
Hangisinin yüz ölçümü daha büyük?|Konya|Yalova
Hangisi Güneş’e daha yakın?|Venüs|Mars
Hangisi daha uzun yaşar (genellikle)?|Dev kaplumbağa|Hamster
Hangisi daha hızlı koşar?|Çita|Fil
Hangisi daha ağırdır (genellikle)?|Mavi balina|Afrika fili
Hangisi daha önce icat edildi?|Telefon|Televizyon
Hangisinin nüfusu daha kalabalık?|Hindistan|Brezilya`);
// kelime,kelime,kelime,kelime|kategori|kabul edilenler
const CONNECT2 = rows(`
Kar,Çam,Hediye,Hindi|Kutlama|yılbaşı,yeni yıl
Perde,Koltuk,Bilet,Patlamış mısır|Günlük yaşam|sinema
Ağ,Raket,Kort,Servis|Spor|tenis
Kovan,Petek,Vızıltı,Polen|Doğa|arı,arılar,bal
Fırın,Hamur,Maya,Un|Yemek|ekmek,fırıncılık
Pist,Kule,Bagaj,Pilot|Ulaşım|havalimanı,havaalanı,uçak`);
const SURVEY2 = [
  ['Yılbaşı gecesi en çok ne yapılır?', [['Aileyle yemek', 40], ['Televizyon izlemek', 25], ['Arkadaşlarla parti', 18], ['Dışarı çıkmak', 11], ['Uyumak', 6]]],
  ['Sabah uyanınca ilk neye bakılır?', [['Telefon', 58], ['Saat', 24], ['Pencere', 9], ['Ayna', 6], ['Buzdolabı', 3]]],
  ['Misafirlikte en çok ne ikram edilir?', [['Çay', 55], ['Kahve', 20], ['Börek', 13], ['Meyve', 8], ['Kuruyemiş', 4]]],
  ['Evde en sık ne kaybolur?', [['Kumanda', 36], ['Anahtar', 29], ['Çorap teki', 21], ['Şarj aleti', 10], ['Gözlük', 4]]]
];
const ANIM2 = [
  ['“Aslan Kral”da Simba’nın babasının adı nedir?', ['Mufasa', 'Scar', 'Rafiki', 'Zazu']],
  ['“Karlar Ülkesi”ndeki kardan adamın adı nedir?', ['Olaf', 'Sven', 'Kristoff', 'Hans']],
  ['“Oyuncak Hikayesi”nde kovboy oyuncağın adı nedir?', ['Woody', 'Buzz', 'Rex', 'Ham']],
  ['“Shrek”in yeşil olmayan en yakın arkadaşı hangisidir?', ['Eşek', 'Çizmeli Kedi', 'Zencefil Adam', 'Pinokyo']],
  ['“Ratatuy”da aşçı olmak isteyen farenin adı nedir?', ['Remy', 'Emile', 'Linguini', 'Django']],
  ['“Kayıp Balık Nemo”da unutkan balığın adı nedir?', ['Dory', 'Marlin', 'Gill', 'Bruce']]
];
const RECORD2 = [
  ['Dünyanın en yüksek dağı hangisidir (deniz seviyesinden)?', ['Everest', 'K2', 'Kilimanjaro', 'Elbrus']],
  ['Yaşayan en büyük hayvan hangisidir?', ['Mavi balina', 'Afrika fili', 'Balina köpekbalığı', 'Zürafa']],
  ['Karada en hızlı koşan hayvan hangisidir?', ['Çita', 'Aslan', 'At', 'Antilop']],
  ['Yüz ölçümü en büyük ülke hangisidir?', ['Rusya', 'Kanada', 'Çin', 'ABD']],
  ['Dünyanın en derin gölü hangisidir?', ['Baykal Gölü', 'Van Gölü', 'Victoria Gölü', 'Hazar Denizi']],
  ['En küçük ülke hangisidir?', ['Vatikan', 'Monako', 'San Marino', 'Malta']]
];
const PROVERB2 = [
  ['Ayağını yorganına göre ___.', ['uzat', 'ört', 'sakla', 'topla']],
  ['Bir elin nesi var, iki elin ___ var.', ['sesi', 'işi', 'gücü', 'izi']],
  ['Güneş balçıkla ___.', ['sıvanmaz', 'örtülmez', 'saklanmaz', 'boyanmaz']],
  ['Tatlı dil yılanı deliğinden ___.', ['çıkarır', 'kovar', 'saklar', 'uyutur']],
  ['Ağaç yaşken ___.', ['eğilir', 'kesilir', 'büyür', 'sulanır']],
  ['Mum dibine ışık ___.', ['vermez', 'saçmaz', 'tutmaz', 'yakmaz']]
];
const QUOTE2 = [
  ['“Olmak ya da olmamak” sözü hangi eserden gelir?', ['Hamlet', 'Macbeth', 'Faust', 'Don Kişot']],
  ['“Geldim, gördüm, yendim” sözü kime atfedilir?', ['Julius Caesar', 'Napolyon', 'Büyük İskender', 'Atilla']],
  ['“Yurtta sulh, cihanda sulh” sözü kime aittir?', ['Mustafa Kemal Atatürk', 'İsmet İnönü', 'Namık Kemal', 'Ziya Gökalp']],
  ['“Düşünüyorum, öyleyse varım” diyen filozof kimdir?', ['Descartes', 'Sokrates', 'Kant', 'Nietzsche']]
];
const YKS2 = rows(`
TYT Matematik|3x + 5 = 20 ise x kaçtır?|5|4|6|7
TYT Matematik|Bir üçgenin iç açıları toplamı kaç derecedir?|180|90|270|360
TYT Biyoloji|Fotosentez hücrenin hangi organelinde gerçekleşir?|Kloroplast|Mitokondri|Ribozom|Lizozom
TYT Kimya|Sofra tuzunun kimyasal formülü nedir?|NaCl|KCl|CaCO3|HCl
TYT Fizik|SI birim sisteminde kuvvetin birimi nedir?|Newton|Joule|Watt|Pascal
TYT Türkçe|Aşağıdakilerden hangisi bir sıfattır?|kırmızı|koşmak|ve|eyvah`);
const PLATE2 = [['01', 'Adana'], ['07', 'Antalya'], ['21', 'Diyarbakır'], ['25', 'Erzurum'], ['26', 'Eskişehir'], ['33', 'Mersin'], ['38', 'Kayseri'], ['41', 'Kocaeli'], ['42', 'Konya'], ['55', 'Samsun'], ['48', 'Muğla'], ['63', 'Şanlıurfa']];
const WORDS2 = { easy: ['kardan', 'hediye', 'mumluk', 'bardak', 'yastık', 'tabak'], medium: ['kestane', 'tombala', 'fener', 'kızak', 'kutlama', 'gösteri'], hard: ['şömine', 'kandil', 'pervaz', 'tılsım', 'mahzen', 'sarkaç'] };
const KELIME2 = { 'İsim': ['Poyraz', 'Nehir', 'Çınar', 'Asya'], 'Şehir': ['Gaziantep', 'Eskişehir', 'Edirne', 'Sinop'], 'Ülke': ['Portekiz', 'Norveç', 'Arjantin', 'Endonezya'], 'Film': ['Titanik', 'Matrix', 'Gladyatör', 'Avatar'], 'Sanatçı': ['Tarkan', 'Adele', 'Shakira', 'Teoman'], 'Nesne': ['Termos', 'Fener', 'Pusula', 'Mandal'] };
const CODE2 = ['KIZAK', 'ÇAN', 'MUM', 'ŞÖMİNE', 'FENER', 'PUSULA', 'KESTANE', 'ATKI', 'ELDİVEN', 'BUZ', 'SAAT', 'PERDE'];
const UNIQUE2 = ['Kışı hatırlatan bir şey yaz.', 'Yılbaşı sofrasında olan bir yiyecek yaz.', 'Çantada bulunan bir eşya yaz.', 'L ile başlayan bir yiyecek yaz.', 'Bir müzik aleti yaz.', 'Ç ile başlayan bir eşya yaz.'];
// ana kelime:5 yasak
const TABU2 = `Kardan Adam:havuç,kış,erimek,atkı,kömür
Tombala:çekiliş,kart,numara,torba,yılbaşı
Havai Fişek:gökyüzü,patlamak,gece,ışık,kutlama
Hediye:paket,almak,vermek,sürpriz,doğum günü
Kestane:kebap,soba,kış,kabuk,sokak
Geri Sayım:on,saniye,gece yarısı,yeni yıl,saymak
Eldiven:parmak,soğuk,kış,giymek,ısınmak
Şömine:ateş,odun,baca,ısınmak,salon
Takvim:gün,ay,yıl,tarih,yaprak
Sıcak Çikolata:kakao,süt,içmek,kış,fincan`.split('\n').map(l => l.split(':'));

const four = (list, c, prefix) => list.map(([t, o], i) => { const m = mix(o); return { id: prefix + i, d: D[i % 3], c, t, ...m, x: o[0] }; });
exports.apply2 = (bank, cultural) => {
  add(bank.TF_BANK, TF2.map(([t, v, x], i) => ({ d: D[i % 3], c: 'Genel Kültür', t, v: v === '1', x })), x => x.t);
  add(bank.QUIZ_BANK, QUIZ2.map(([t, ...o], i) => ({ d: D[i % 3], c: 'Genel Kültür', t, ...mix(o), x: `Doğru cevap: ${o[0]}` })), x => x.t);
  add(bank.LIAR_BANK, LIAR2.map((o, i) => ({ d: D[i % 3], c: 'Genel Kültür', t: 'Hangisi yanlıştır?', ...mix(o), x: `Yanlış olan: ${o[0]}` })), x => x.x);
  add(bank.WYR_BANK, WYR2.map((o, i) => ({ d: D[i % 3], c: 'Günlük', t: 'Hangisini seçerdin?', o, v: null, x: 'Çoğunluğun seçtiği seçenek puan kazandırır!' })), x => x.o.join());
  add(bank.ML_BANK, ML2.map((s, i) => ({ d: D[i % 3], c: 'Grup', t: `Odada kim daha olası: ${s}?`, o: [], v: null, x: 'Arkadaşlarını oyla!' })), x => x.t);
  add(bank.EMOJI_BANK, EMOJI2.map(([t, x, a], i) => ({ d: D[i % 3], c: 'Film', t, a: a.split(','), x })), x => x.x);
  add(bank.CLOSEST_BANK, CLOSE2.map(([t, v, u = ''], i) => ({ d: D[i % 3], c: 'Genel Kültür', t, v: Number(v), u, x: `Doğru cevap: ${v}${u ? ' ' + u : ''}` })), x => x.t);
  add(newGames.CONNECTIONS, CONNECT2.map(([w, c, a], i) => ({ d: D[i % 3], c, w: w.split(','), a: a.split(',') })), x => x.w.join());
  add(newGames.SURVEYS, SURVEY2.map(([q, o]) => ({ q, o })), x => x.q);
  add(extraGames.ANIMATION, four(ANIM2, 'Animasyon', 'ani-y-'), x => x.t);
  add(extraGames.RECORDS, four(RECORD2, 'Rekorlar', 'rec-y-'), x => x.t);
  add(cultural.proverb, four(PROVERB2, 'Atasözü', 'atz-y-'), x => x.t);
  add(cultural.quote, four(QUOTE2, 'Replik ve söz', 'soz-y-'), x => x.t);
  add(yks, YKS2.map(([c, t, ...o], i) => ({ d: D[i % 3], c, t, ...mix(o), x: `Doğru cevap: ${o[0]}` })), x => x.t);
  const names = PLATE2.map(p => p[1]);
  add(cultural.plate, PLATE2.map(([no, city], i) => ({ t: `“${no}” plaka kodu hangi şehre aittir?`, ...mix([city, ...[1, 4, 7].map(k => names[(i + k) % names.length])]), x: city })), x => x.t);
  for (const d of D) add(newGames.WORDS[d], WORDS2[d], x => x);
  for (const [c, list] of Object.entries(KELIME2)) add(newGames.KELIME_CATEGORIES[c], list, x => x);
  const have = new Set(Object.values(bank.CODENAMES_WORDS).flat().map(x => x.toLocaleLowerCase('tr-TR')));
  CODE2.filter(w => !have.has(w.toLocaleLowerCase('tr-TR'))).forEach((w, i) => bank.CODENAMES_WORDS[D[i % 3]].push(w));
  add(plus.UNIQUE, UNIQUE2, x => x);
  const cards = new Set(tabuCards.CARDS.map(c => c.word.toLocaleLowerCase('tr-TR')));
  for (const [word, rest] of TABU2) {
    if (!cards.has(word.toLocaleLowerCase('tr-TR'))) tabuCards.CARDS.push({ id: tabuCards.CARDS.length, word, forbidden: rest.split(','), cat: 'Günlük Yaşam', level: 'easy' });
  }
};
exports.applyCompare = comparison => {
  add(comparison, COMPARE2.map(([t, a, b]) => ({ t, ...mix([a, b]), x: `Cevap: ${a}` })), x => x.t + [...x.o].sort().join());
};
