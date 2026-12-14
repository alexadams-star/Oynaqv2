'use strict';

const TF_BANK = [
  { d: 'easy', c: 'Genel Kültür', t: 'Dünya’nın en büyük okyanusu Pasifik Okyanusu’dur.', v: true, x: 'Pasifik Okyanusu, tüm kara parçalarının toplamından bile daha geniş bir alanı kaplar.' },
  { d: 'medium', c: 'Bilim', t: 'Ses boşlukta, ışığa göre daha hızlı yayılır.', v: false, x: 'Sesin yayılması için ortama ihtiyaç vardır; boşlukta yayılmaz ve ışık çok daha hızlıdır.' },
  { d: 'hard', c: 'Tarih', t: 'Matbaa Avrupa’da Johannes Gutenberg tarafından 15. yüzyılda geliştirildi.', v: true, x: 'Gutenberg hareketli metal harf baskısını 1450 civarında yaygınlaştırdı.' }
];

const CLOSEST_BANK = [
  { d: 'easy', c: 'Coğrafya', t: 'Türkiye’nin yüzölçümü yaklaşık kaç bin km²’dir?', v: 783, u: 'bin km²', x: 'Türkiye’nin yüzölçümü yaklaşık 783.562 km²’dir.' },
  { d: 'medium', c: 'Uzay', t: 'Mars’ın Güneş’e ortalama uzaklığı kaç milyon km’dir?', v: 228, u: 'milyon km', x: 'Mars, Güneş’ten ortalama yaklaşık 228 milyon km uzaktadır.' },
  { d: 'hard', c: 'Bilim', t: 'Suyun donma noktası Fahrenheit ölçeğinde kaç derecedir?', v: 32, u: '°F', x: 'Su 0 °C’de, yani 32 °F’de donar.' }
];

const QUIZ_BANK = [
  { d: 'easy', c: 'Genel Kültür', t: 'Hangi renk ana renklerden biri değildir?', o: ['Kırmızı', 'Mavi', 'Yeşil', 'Sarı'], v: 2, x: 'Geleneksel boya ana renkleri kırmızı, sarı ve mavidir.' },
  { d: 'medium', c: 'Coğrafya', t: 'En uzun nehir olarak bilinen akarsu hangisidir?', o: ['Nil', 'Kızılırmak', 'Tuna', 'Tigre'], v: 0, x: 'Nil Nehri en uzun nehirler arasında yer alır.' },
  { d: 'hard', c: 'Bilim', t: 'Işık yılı neyi ölçer?', o: ['Zaman', 'Mesafe', 'Hız', 'Parlaklık'], v: 1, x: 'Işık yılı, ışığın bir yılda kat ettiği mesafeyi ifade eder.' }
];

const LIAR_BANK = [
  { d: 'easy', c: 'Doğa', t: 'Hangisi yanlıştır?', o: ['Penguenler kuş türüdür', 'Yarasalar uçabilen memelidir', 'Ahtapotların tek kalbi vardır', 'Balinalar memelidir'], v: 2, x: 'Ahtapotların üç kalbi bulunur.' },
  { d: 'medium', c: 'Teknoloji', t: 'Hangisi yanlıştır?', o: ['HTML bir programlama dili değildir', 'RAM geçici bellektir', 'HTTP web protokolüdür', 'SSD mekanik diskten yavaştır'], v: 3, x: 'SSD’ler genellikle geleneksel mekanik HDD’lerden çok daha hızlıdır.' }
];

const WYR_BANK = [
  { d: 'easy', c: 'Günlük', t: 'Hangisini seçerdin?', o: ['Sınırsız seyahat', 'Sınırsız kitap'], v: null, x: 'Çoğunluğun seçtiği seçenek puan kazandırır!' },
  { d: 'medium', c: 'Günlük', t: 'Hangisini seçerdin?', o: ['Geçmişi görmek', 'Geleceği görmek'], v: null, x: 'Çoğunluğun seçtiği seçenek puan kazandırır!' }
];

const ML_BANK = [
  { d: 'easy', c: 'Grup', t: 'Odada kim daha olası: En iyi şarkı söyleyen?', o: [], v: null, x: 'Arkadaşlarını oyla!' },
  { d: 'medium', c: 'Grup', t: 'Odada kim daha olası: En stratejik düşünen?', o: [], v: null, x: 'Arkadaşlarını oyla!' }
];

const EMOJI_BANK = [
  { d: 'easy', c: 'Film', t: '🦁👑🌅', a: ['aslan kral', 'the lion king', 'lion king'], x: 'Aslan Kral' },
  { d: 'medium', c: 'Film', t: '🕶️💊🐇', a: ['matrix', 'the matrix'], x: 'The Matrix' },
  { d: 'hard', c: 'Film', t: '⏳🚀🕳️', a: ['interstellar', 'yildizlararasi', 'yıldızlararası'], x: 'Interstellar' }
];

const CODENAMES_WORDS = {
  easy: ['KAPI', 'DENİZ', 'GÜNEŞ', 'KEDİ', 'KÖPEK', 'AĞAÇ', 'MASA', 'KİTAP', 'YILDIZ', 'BULUT', 'EV', 'YOL', 'SU', 'ATEŞ', 'TOPRAK', 'HAVA', 'AY', 'BALIK', 'KUŞ', 'ÇİÇEK', 'ELMA', 'EKMEK', 'SAAT', 'AYNA', 'KÖPRÜ'],
  medium: ['GÖLGE', 'PUSU', 'AJAN', 'KASIRGA', 'KULE', 'HARİTA', 'PUSULA', 'MASKARA', 'SİNYAL', 'RADAR', 'DÜŞÜNCE', 'KİLİT', 'ŞİFRE', 'AKINTI', 'VOLKAN', 'VAHŞİ', 'MİRAS', 'EFSANE', 'KÖK', 'DALGA', 'MERCEK', 'TİTREŞİM', 'KAFES', 'SINIR', 'İPUCU'],
  hard: ['PARADOKS', 'ANOMALİ', 'ENTROPİ', 'İRONİ', 'DİALEKTİK', 'SİMÜLASYON', 'KONSEPT', 'DOKTRİN', 'HEGEMONYA', 'ALGORİTMA', 'SPEKÜLASYON', 'METAFOR', 'KRONOLOJİ', 'İDEOLOJİ', 'PARADİGMA', 'SENSÖR', 'FREKANS', 'KONSENSÜS', 'REFORM', 'SENTEZ', 'ANALİZ', 'KRİTER', 'VARYANS', 'TENDANS', 'SPEKTRUM']
};

const IMPOSTER_BANK = [
  { d: 'easy', c: 'Yiyecek', common: 'Pizza', imposter: 'Lahmacun' },
  { d: 'easy', c: 'Mekan', common: 'Sinema', imposter: 'Tiyatro' },
  { d: 'medium', c: 'Doğa', common: 'Orman', imposter: 'Park' },
  { d: 'hard', c: 'Kavram', common: 'Rüya', imposter: 'Kâbus' }
];

const MUSIC_BANK = [
  { id: 'm1', title: 'Şıkıdım', artist: 'Tarkan', lang: 'tr', genres: ['Türkçe Pop', '2000\'ler'], year: 1999, d: 'easy', pop: 'high' },
  { id: 'm2', title: 'Gülümse', artist: 'Sezen Aksu', lang: 'tr', genres: ['Türkçe Pop', 'Türkçe Slow'], year: 1991, d: 'easy', pop: 'high' },
  { id: 'm3', title: 'Senden Daha Güzel', artist: 'Duman', lang: 'tr', genres: ['Rock', 'Alternatif'], year: 2002, d: 'medium', pop: 'high' },
  { id: 'm4', title: 'Blinding Lights', artist: 'The Weeknd', lang: 'en', genres: ['Yabancı Pop', '2020 ve sonrası'], year: 2019, d: 'easy', pop: 'high' },
  { id: 'm5', title: 'Bohemian Rhapsody', artist: 'Queen', lang: 'en', genres: ['Rock', 'Yabancı Slow'], year: 1975, d: 'easy', pop: 'high' }
];

const FILM_BANK = [
  { id: 'f1', title: 'Inception', en: 'Inception', year: 2010, region: 'hollywood', categories: ['Hollywood', 'Bilim Kurgu', 'Aksiyon', 'Tüm Zamanların Popüler Filmleri'], series: '', d: 'easy', pop: 'high', answers: ['inception', 'baslangic', 'başlangıç'] },
  { id: 'f2', title: 'The Dark Knight', en: 'The Dark Knight', year: 2008, region: 'hollywood', categories: ['Hollywood', 'DC', 'Aksiyon', 'Tüm Zamanların Popüler Filmleri'], series: 'Batman', d: 'easy', pop: 'high', answers: ['the dark knight', 'dark knight', 'kara sovalye', 'kara şövalye'] },
  { id: 'f3', title: 'Ayla', en: 'Ayla: The Daughter of War', year: 2017, region: 'tr', categories: ['Türk Sineması', 'Dram', 'Yeni Filmler'], series: '', d: 'easy', pop: 'high', answers: ['ayla'] },
  { id: 'f4', title: 'Avengers: Endgame', en: 'Avengers: Endgame', year: 2019, region: 'hollywood', categories: ['Hollywood', 'Marvel', 'Aksiyon', 'Bilim Kurgu', 'Tüm Zamanların Popüler Filmleri'], series: 'Marvel Sinematik Evreni', d: 'easy', pop: 'high', answers: ['avengers endgame', 'endgame', 'avengers'] }
];

const TURKISH_ARTISTS = ['Tarkan', 'Sezen Aksu', 'Duman', 'Manga', 'Barış Manço', 'Teoman', 'Simge', 'Ezhel', 'Ceza', 'Sagopa Kajmer'];
const FOREIGN_ARTISTS = ['The Weeknd', 'Ed Sheeran', 'Billie Eilish', 'Queen', 'Linkin Park', 'Eminem', 'Adele', 'Coldplay'];
const MUSIC_CATEGORIES = ['Türkçe Pop', 'Yabancı Pop', 'Türkçe Rap', 'Yabancı Rap', 'Rock', 'Alternatif', 'Arabesk', 'Türkçe Slow', 'Yabancı Slow', '2000\'ler', '2010\'lar', '2020 ve sonrası', 'Film müzikleri', 'Dizi müzikleri', 'Oyun müzikleri', 'Karışık'];
const FILM_CATEGORIES = ['Hollywood', 'Türk Sineması', 'Marvel', 'DC', 'Animasyon', 'Disney', 'Pixar', 'Harry Potter', 'Bilim Kurgu', 'Aksiyon', 'Komedi', 'Korku', 'Gerilim', 'Fantastik', 'Dram', 'Romantik', 'Macera', 'Suç ve Polisiye', 'Eski Klasikler', 'Yeni Filmler', 'Tüm Zamanların Popüler Filmleri'];
const FILM_SERIES = ['Marvel Sinematik Evreni', 'DC Evreni', 'Harry Potter', 'Yüzüklerin Efendisi', 'Hızlı ve Öfkeli', 'Karayip Korsanları', 'Transformers', 'Jurassic Park', 'Mission Impossible', 'Star Wars', 'John Wick', 'Spider-Man', 'Batman'];


// v2.5.0 ilave özgün içerikler
TF_BANK.push(
 {d:'easy',c:'Bilim',t:'Saf su deniz seviyesinde yaklaşık 100°C’de kaynar.',v:true,x:'Standart atmosfer basıncında suyun kaynama noktası yaklaşık 100°C’dir.'},
 {d:'medium',c:'Coğrafya',t:'Ekvator çizgisi Dünya’yı Kuzey ve Güney yarım kürelerine ayırır.',v:true,x:'Ekvator 0° enlemidir.'},
 {d:'easy',c:'Astronomi',t:'Venüs, Güneş Sistemi’nin en sıcak gezegenidir.',v:true,x:'Yoğun sera etkisi Venüs’ün yüzey sıcaklığını çok yükseltir.'},
 {d:'medium',c:'Biyoloji',t:'İnsan vücudunda oksijenin büyük bölümü hemoglobine bağlı taşınır.',v:true,x:'Hemoglobin alyuvarlarda bulunur.'},
 {d:'hard',c:'Fizik',t:'Elektrik akımının SI birimi amperdir.',v:true,x:'Amper elektrik akımının temel SI birimidir.'},
 {d:'medium',c:'Tarih',t:'İstanbul 1453 yılında Osmanlı Devleti tarafından fethedildi.',v:true,x:'Fetih 29 Mayıs 1453 tarihinde gerçekleşti.'},
 {d:'easy',c:'Coğrafya',t:'Japonya bir ada ülkesidir.',v:true,x:'Japonya, Doğu Asya’da ada takımadalarından oluşur.'},
 {d:'hard',c:'Bilim',t:'Atom çekirdeğinde elektron bulunur.',v:false,x:'Atom çekirdeği proton ve nötronlardan oluşur; elektronlar çekirdek çevresindeki orbitallerde bulunur.'},
 {d:'medium',c:'Teknoloji',t:'İkili sayı sisteminde yalnızca 0 ve 1 rakamları kullanılır.',v:true,x:'Bilgisayar sistemlerinde ikili sayı sistemi yaygın olarak kullanılır.'}
);
CLOSEST_BANK.push(
 {d:'easy',c:'Uzay',t:'Dünya’nın Güneş çevresindeki bir tam dolanımı yaklaşık kaç gündür?',v:365,u:'gün',x:'Bir yıl yaklaşık 365,24 gündür.'},
 {d:'medium',c:'Bilim',t:'Işığın boşluktaki hızı yaklaşık kaç bin km/s’dir?',v:300,u:'bin km/s',x:'Işık hızı yaklaşık 299.792 km/s’dir.'},
 {d:'easy',c:'Coğrafya',t:'Türkiye’de kaç il vardır?',v:81,u:'il',x:'Türkiye’nin 81 ili vardır.'},
 {d:'medium',c:'İnsan Vücudu',t:'Yetişkin bir insanda genellikle kaç kemik bulunur?',v:206,u:'kemik',x:'Yetişkin insan iskeletinde genellikle 206 kemik bulunur.'},
 {d:'hard',c:'Astronomi',t:'Dünya ile Ay arasındaki ortalama uzaklık yaklaşık kaç bin km’dir?',v:384,u:'bin km',x:'Ortalama uzaklık yaklaşık 384.400 km’dir.'},
 {d:'medium',c:'Matematik',t:'Bir tam daire kaç derecedir?',v:360,u:'derece',x:'Tam açı 360°’dir.'},
 {d:'easy',c:'Tarih',t:'Bir yüzyıl kaç yıldır?',v:100,u:'yıl',x:'Bir yüzyıl 100 yıldır.'}
);
QUIZ_BANK.push(
 {d:'easy',c:'Coğrafya',t:'Türkiye’nin başkenti hangi şehirdir?',o:['İstanbul','Ankara','İzmir','Bursa'],v:1,x:'Ankara, 13 Ekim 1923’te başkent ilan edildi.'},
 {d:'medium',c:'Bilim',t:'Periyodik tabloda O sembolü hangi elementi gösterir?',o:['Altın','Oksijen','Osmiyum','Hidrojen'],v:1,x:'O, oksijenin kimyasal sembolüdür.'},
 {d:'easy',c:'Edebiyat',t:'İstiklal Marşı’nın yazarı kimdir?',o:['Namık Kemal','Mehmet Akif Ersoy','Tevfik Fikret','Yahya Kemal'],v:1,x:'İstiklal Marşı Mehmet Akif Ersoy tarafından yazılmıştır.'},
 {d:'medium',c:'Tarih',t:'Türkiye Cumhuriyeti hangi tarihte ilan edildi?',o:['19 Mayıs 1919','23 Nisan 1920','29 Ekim 1923','30 Ağustos 1922'],v:2,x:'Cumhuriyet 29 Ekim 1923’te ilan edildi.'},
 {d:'hard',c:'Astronomi',t:'Güneş’e en yakın gezegen hangisidir?',o:['Venüs','Dünya','Merkür','Mars'],v:2,x:'Merkür, Güneş’e en yakın gezegendir.'},
 {d:'medium',c:'Matematik',t:'Bir çemberin çevresi hangi formülle hesaplanır?',o:['πr²','2πr','4πr²','πd²'],v:1,x:'Çember çevresi 2πr veya πd formülüyle bulunur.'},
 {d:'easy',c:'Spor',t:'Bir futbol takımının sahada aynı anda kaç oyuncusu bulunur?',o:['9','10','11','12'],v:2,x:'Kaleci dahil sahada 11 oyuncu bulunur.'},
 {d:'medium',c:'Sanat',t:'Mona Lisa tablosunu kim yapmıştır?',o:['Vincent van Gogh','Leonardo da Vinci','Pablo Picasso','Claude Monet'],v:1,x:'Mona Lisa, Leonardo da Vinci’nin eseridir.'},
 {d:'hard',c:'Kimya',t:'Suyun kimyasal formülü hangisidir?',o:['CO₂','H₂O','O₂','NaCl'],v:1,x:'Bir su molekülü iki hidrojen ve bir oksijen atomu içerir.'},
 {d:'medium',c:'Coğrafya',t:'Dünya üzerindeki en büyük kıta hangisidir?',o:['Afrika','Avrupa','Asya','Güney Amerika'],v:2,x:'Asya yüzölçümü bakımından en büyük kıtadır.'}
);
LIAR_BANK.push(
 {d:'easy',c:'Bilim',t:'Hangisi yanlıştır?',o:['Dünya Güneş’in çevresinde dolanır','Ay Dünya’nın doğal uydusudur','Güneş bir yıldızdır','Mars’ın halkaları vardır'],v:3,x:'Mars’ın belirgin bir halka sistemi yoktur.'},
 {d:'medium',c:'Hayvanlar',t:'Hangisi yanlıştır?',o:['Yunuslar memelidir','Arılar omurgasızdır','Yarasalar kuştur','Penguenler kuştur'],v:2,x:'Yarasalar memelidir.'},
 {d:'medium',c:'Coğrafya',t:'Hangisi yanlıştır?',o:['Nil Afrika’dadır','And Dağları Güney Amerika’dadır','Alpler Avrupa’dadır','Himalayalar Afrika’dadır'],v:3,x:'Himalayalar Asya kıtasındadır.'},
 {d:'hard',c:'Teknoloji',t:'Hangisi yanlıştır?',o:['CPU işlemci olarak bilinir','RAM geçici bellektir','HTML işaretleme dilidir','JPEG bir ses dosyası biçimidir'],v:3,x:'JPEG yaygın bir görsel dosyası biçimidir.'},
 {d:'easy',c:'Matematik',t:'Hangisi yanlıştır?',o:['7 asal sayıdır','2 çift asal sayıdır','1 asal sayıdır','9 bileşik sayıdır'],v:2,x:'1’in pozitif bölen sayısı yalnızca bir olduğu için asal kabul edilmez.'},
 {d:'medium',c:'İnsan Vücudu',t:'Hangisi yanlıştır?',o:['Kalp kan pompalar','Akciğerler gaz alışverişi yapar','Mide safra üretir','Böbrekler kanı süzer'],v:2,x:'Safra karaciğerde üretilir, safra kesesinde depolanır.'}
);
WYR_BANK.push(
 {d:'easy',c:'Hayal Gücü',t:'Hangisini seçerdin?',o:['Bir gün görünmez olmak','Bir gün zihin okumak'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'},
 {d:'medium',c:'Günlük',t:'Hangisini seçerdin?',o:['Ömür boyu ücretsiz yemek','Ömür boyu ücretsiz tatil'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'},
 {d:'hard',c:'Hayal Gücü',t:'Hangisini seçerdin?',o:['Geçmişte bir günü değiştirmek','Gelecekten bir günü görmek'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'},
 {d:'easy',c:'Eğlence',t:'Hangisini seçerdin?',o:['Her dili konuşabilmek','Her enstrümanı çalabilmek'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'}
);
ML_BANK.push(
 {d:'easy',c:'Grup',t:'Odada kim daha olası: Tatilde valizini son dakikada hazırlayan?',o:[],v:null,x:'Arkadaşlarını oyla!'},
 {d:'medium',c:'Grup',t:'Odada kim daha olası: Bir yarışma programına katılsa finale kalan?',o:[],v:null,x:'Arkadaşlarını oyla!'},
 {d:'medium',c:'Grup',t:'Odada kim daha olası: Herkesin doğum gününü hatırlayan?',o:[],v:null,x:'Arkadaşlarını oyla!'},
 {d:'hard',c:'Grup',t:'Odada kim daha olası: Issız adada hayatta kalmayı başaran?',o:[],v:null,x:'Arkadaşlarını oyla!'}
);
EMOJI_BANK.push(
 {d:'easy',c:'Film',t:'🕷️🧑‍🎓🏙️',a:['örümcek adam','spider man','spiderman'],x:'Örümcek Adam'},
 {d:'medium',c:'Dizi',t:'🧪🧑‍🔬💙',a:['breaking bad'],x:'Breaking Bad'},
 {d:'medium',c:'Film',t:'🧊🚢💔🌊',a:['titanik','titanic'],x:'Titanik'},
 {d:'hard',c:'Film',t:'🌀🛌🏙️',a:['inception','başlangıç'],x:'Başlangıç'},
 {d:'easy',c:'Animasyon',t:'🐠🔎🌊',a:['kayıp balık nemo','finding nemo','nemo'],x:'Kayıp Balık Nemo'},
 {d:'medium',c:'Dizi',t:'👑🐉⚔️',a:['game of thrones','taht oyunları'],x:'Game of Thrones'},
 {d:'medium',c:'Oyun',t:'⛏️🧱🌳',a:['minecraft'],x:'Minecraft'}
);


// v2.6 içerik paketi: Tahmin ve genel kültür havuzları.
CLOSEST_BANK.push(
 {d:'easy',c:'Türkiye',t:'Türkiye’nin en uzun nehri yaklaşık kaç km uzunluğundadır?',v:1355,u:'km',x:'Kızılırmak yaklaşık 1.355 km uzunluğundadır.'},
 {d:'medium',c:'Uzay',t:'Güneş’in çapı yaklaşık kaç milyon km’dir?',v:1.39,u:'milyon km',x:'Güneş’in çapı yaklaşık 1,39 milyon km.'},
 {d:'easy',c:'Spor',t:'Bir maraton kaç km uzunluğundadır?',v:42.195,u:'km',x:'Maraton 42 kilometre 195 metredir.'},
 {d:'medium',c:'Coğrafya',t:'Everest’in deniz seviyesinden yüksekliği yaklaşık kaç metredir?',v:8849,u:'m',x:'Everest’in güncel kabul edilen yüksekliği yaklaşık 8.849 metredir.'},
 {d:'easy',c:'Bilim',t:'Su molekülünde kaç hidrojen atomu vardır?',v:2,u:'atom',x:'H₂O formülünde iki hidrojen atomu bulunur.'},
 {d:'medium',c:'Astronomi',t:'Jüpiter’in bilinen büyük uydularından Europa’nın çapı yaklaşık kaç km’dir?',v:3122,u:'km',x:'Europa’nın çapı yaklaşık 3.122 km’dir.'},
 {d:'easy',c:'Müzik',t:'Bir oktav kaç yarım ses aralığından oluşur?',v:12,u:'yarım ses',x:'Eşit temperaman sisteminde oktav 12 yarım ses içerir.'},
 {d:'medium',c:'Coğrafya',t:'Nil Nehri yaklaşık kaç km uzunluğundadır?',v:6650,u:'km',x:'Nil’in uzunluğu yaklaşık 6.650 km olarak verilir.'},
 {d:'easy',c:'Matematik',t:'Pi sayısının ilk iki ondalık hanesi nedir?',v:14,u:'ondalık hanenin oluşturduğu sayı',x:'Pi yaklaşık 3,14’tür.'},
 {d:'medium',c:'Hayvanlar',t:'Afrika filinin gebelik süresi yaklaşık kaç aydır?',v:22,u:'ay',x:'Afrika fili yaklaşık 22 ay gebelik süresine sahiptir.'},
 {d:'easy',c:'Türkiye',t:'İstanbul Boğazı’nın uzunluğu yaklaşık kaç km’dir?',v:30,u:'km',x:'İstanbul Boğazı yaklaşık 30 km uzunluğundadır.'},
 {d:'medium',c:'Teknoloji',t:'Bir byte kaç bit içerir?',v:8,u:'bit',x:'Bir byte sekiz bit içerir.'},
 {d:'easy',c:'Bilim',t:'Deniz seviyesinde suyun kaynama sıcaklığı kaç °C’dir?',v:100,u:'°C',x:'Standart basınçta 100°C.'},
 {d:'medium',c:'Spor',t:'Basketbol potasının yerden yüksekliği yaklaşık kaç metredir?',v:3.05,u:'m',x:'Basketbol potası 3,05 metre yüksekliktedir.'},
 {d:'hard',c:'Astronomi',t:'Satürn’ün Güneş çevresinde bir turu yaklaşık kaç Dünya yılı sürer?',v:29.5,u:'yıl',x:'Satürn’ün yörünge dönemi yaklaşık 29,5 yıldır.'}
);
TF_BANK.push(
 {d:'easy',c:'Bilim',t:'DNA, canlıların kalıtsal bilgilerini taşıyan moleküllerden biridir.',v:true,x:'DNA kalıtsal bilgiyi depolar.'},
 {d:'medium',c:'Coğrafya',t:'Afrika kıtasında ekvator çizgisi bulunur.',v:true,x:'Ekvator Afrika kıtasını keser.'},
 {d:'hard',c:'Astronomi',t:'Güneş bir gezegendir.',v:false,x:'Güneş bir yıldızdır.'},
 {d:'easy',c:'Matematik',t:'Bir üçgenin iç açılarının toplamı 180 derecedir.',v:true,x:'Öklid düzleminde üçgenin iç açı toplamı 180°.'},
 {d:'medium',c:'Bilim',t:'Demir elementinin kimyasal sembolü Fe’dir.',v:true,x:'Fe, demirin Latince ferrum adından gelir.'},
 {d:'hard',c:'Coğrafya',t:'Dünyanın en büyük ülkesi yüzölçümü bakımından Kanada’dır.',v:false,x:'Yüzölçümü bakımından en büyük ülke Rusya’dır.'},
 {d:'easy',c:'Tarih',t:'Türkiye Büyük Millet Meclisi 1920 yılında açıldı.',v:true,x:'TBMM 23 Nisan 1920’de açıldı.'},
 {d:'medium',c:'Biyoloji',t:'Fotosentez sırasında bitkiler oksijen açığa çıkarabilir.',v:true,x:'Fotosentezde oksijen açığa çıkar.'},
 {d:'hard',c:'Bilim',t:'Sesin hızı havada ışığın hızından daha büyüktür.',v:false,x:'Işık çok daha hızlı yayılır.'},
 {d:'easy',c:'Coğrafya',t:'Akdeniz, Atlantik Okyanusu’na Cebelitarık Boğazı ile bağlanır.',v:true,x:'Cebelitarık Boğazı Akdeniz’i Atlantik’e bağlar.'}
);


// v5.12 içerik dalgası: müzik, imposter ve kod adları.
MUSIC_BANK.push(
 {id:'m-v6-01',title:'Kuzu Kuzu',artist:'Tarkan',lang:'tr',genres:['Türkçe Pop','2000’ler'],year:2001,d:'easy',pop:'high'},
 {id:'m-v6-02',title:'Aşk',artist:'Mabel Matiz',lang:'tr',genres:['Türkçe Pop'],year:2018,d:'easy',pop:'high'},
 {id:'m-v6-03',title:'Antidepresan',artist:'Mert Demir',lang:'tr',genres:['Türkçe Pop'],year:2022,d:'easy',pop:'high'},
 {id:'m-v6-04',title:'Nalan',artist:'Mabel Matiz',lang:'tr',genres:['Türkçe Pop'],year:2020,d:'medium',pop:'high'},
 {id:'m-v6-05',title:'Deli',artist:' mor ve ötesi',lang:'tr',genres:['Rock','Alternatif'],year:2008,d:'medium',pop:'high'},
 {id:'m-v6-06',title:'İmkansızım',artist:'Ezhel',lang:'tr',genres:['Türkçe Rap'],year:2017,d:'medium',pop:'high'},
 {id:'m-v6-07',title:'Aşkın Olayım',artist:'Simge',lang:'tr',genres:['Türkçe Pop'],year:2018,d:'easy',pop:'high'},
 {id:'m-v6-08',title:'Flowers',artist:'Miley Cyrus',lang:'en',genres:['Yabancı Pop'],year:2023,d:'easy',pop:'high'},
 {id:'m-v6-09',title:'Shape of You',artist:'Ed Sheeran',lang:'en',genres:['Yabancı Pop'],year:2017,d:'easy',pop:'high'},
 {id:'m-v6-10',title:'Believer',artist:'Imagine Dragons',lang:'en',genres:['Rock','Yabancı Pop'],year:2017,d:'medium',pop:'high'},
 {id:'m-v6-11',title:'Bad Romance',artist:'Lady Gaga',lang:'en',genres:['Yabancı Pop'],year:2009,d:'medium',pop:'high'},
 {id:'m-v6-12',title:'Lose Yourself',artist:'Eminem',lang:'en',genres:['Yabancı Rap'],year:2002,d:'hard',pop:'high'}
);
IMPOSTER_BANK.push(
 {d:'easy',c:'Animasyon',common:'Şrek',imposter:'Kung Fu Panda'},
 {d:'easy',c:'Süper Kahraman',common:'Spider-Man',imposter:'Batman'},
 {d:'medium',c:'Dizi',common:'Ezel',imposter:'Kurtlar Vadisi'},
 {d:'medium',c:'Yiyecek',common:'Hamburger',imposter:'Cheeseburger'},
 {d:'hard',c:'Bilim Kurgu',common:'Interstellar',imposter:'The Martian'},
 {d:'medium',c:'Müzik',common:'Tarkan',imposter:'Kenan Doğulu'},
 {d:'easy',c:'Oyun',common:'Minecraft',imposter:'Roblox'},
 {d:'hard',c:'Fantastik',common:'Harry Potter',imposter:'Percy Jackson'}
);
CODENAMES_WORDS.easy.push('ROBOT','KONSOL','PİZZA','KAMERA','KULAKLIK','FİLM','DİZİ','PANDA','KORSAN','BİSİKLET');
CODENAMES_WORDS.medium.push('SENARYO','KARAKTER','GALAKSİ','ŞAMPİYON','BULMACA','KULİS','FİNAL','PORTAL','YANKI','MİKROFON');
CODENAMES_WORDS.hard.push('KURGU','METAFOR','PARADOKS','SENKRON','ALGORİTMA','KONTRAST','DİNAMİK','İRONİ','KONSEPT','SENTEZ');

module.exports = {
  TF_BANK,
  CLOSEST_BANK,
  QUIZ_BANK,
  LIAR_BANK,
  WYR_BANK,
  ML_BANK,
  EMOJI_BANK,
  CODENAMES_WORDS,
  IMPOSTER_BANK,
  MUSIC_BANK,
  FILM_BANK,
  TURKISH_ARTISTS,
  FOREIGN_ARTISTS,
  MUSIC_CATEGORIES,
  FILM_CATEGORIES,
  FILM_SERIES
};
