'use strict';
// Şarkı oyunları (Şarkıyı Bil + Nakarat Kesitleri) için genişletilmiş şarkı havuzu.
// Yalnızca metaveri tutulur; ses, Apple/iTunes veya Deezer önizlemesinden çözülür.
// Biçim: Sanatçı|tür|şarkı;şarkı;...   (tür: pop, rock, rap, arabesk, indie, rnb, dance)
// Çoktan seçmeli şık üretimi aynı sanatçının en az 3 şarkısını gerektirdiği için her sanatçıya çok sayıda parça eklendi.
// Aynı şarkı başka dosyalarda da varsa music-fix / server.js içindeki tekilleştirme tekrarı eler.

const TR = `Tarkan|pop|Şımarık;Kuzu Kuzu;Hepsi Senin Mi;Dudu;Bounce;Ölürüm Sana;Verirsem;Gül Döktüm Yollarına;Salına Salına;Hop Hop;Yolla;Adımı Kalbine Yaz;Kedi Gibi;Geççek;Cuppa;Hüp;Dilli Düdük
Sezen Aksu|pop|Gülümse;Firuze;Hadi Bakalım;Kaçak;Geri Dön;Belalım;Sen Ağlama;Git;Şarkı Söylemek Lazım;Seni Yazdım;Ele Güne Karşı;Yaşamaya Mecbursun;Haydi Gel İçelim;Tutku
Hadise|pop|Düm Tek Tek;Aşk Kaç Beden Giyer;Stir Me Up;Superman;Prenses;Farkımız Var;Evlenmeliyiz;Deli Divane;Sıfır Tolerans
Gülşen|pop|Bangır Bangır;Be Adam;Yeter;Önce Sev;Irgalamam
Simge|pop|Miş Miş;Yankı;Öpücem;Aşkın Olayım;Üzülmedin mi
Aleyna Tilki|pop|Cevapsız Çınlama;Sen Olsan Bari;Yanımda Kal
Mabel Matiz|pop|Karakol;Ya Hu;Fatma;Sen Annemi Tanıyor Musun;Öyle Kolaysa
Kenan Doğulu|pop|Tutamıyorum Zamanı;Çakkıdı;Shake It Up Şekerim;Yaparım Bilirsin;Ya Tutarsa;Alabora
Mustafa Sandal|pop|Araba;Jest Oldu;Aya Benzer;İsyankar;Gamzelim
Yalın|pop|Zalim;Küçücüğüm;Ellerine Sağlık;Her Şey Sensin
Ajda Pekkan|pop|Bambaşka Biri;Petrol;Palavra Palavra;Yakar Geçerim;Haziran Gecesi;Pırlanta
Sertab Erener|pop|Everyway That I Can;Aşk;Rengarenk;Olsun;Zor Kadın;Sakin Ol;Lal
Demet Akalın|pop|Afedersin;Türkan;Çalkala;Giderli Şarkılar;Ders Olsun
Murat Boz|pop|Aşkın Nur Yağmuru;Janti;Uçurum;Özledim Seni
Hande Yener|pop|Kırmızı;Acele Etme;Romeo;Mecnun
Edis|pop|Benim Ol;Dudak;Çok Çok;Martılar;Yalancı
Reynmen|pop|Ela;Leila;Kimse Bilmez
Serdar Ortaç|pop|Karabiberim;Poşet;Dansöz
Yıldız Tilbe|pop|Delikanlım;Vazgeçtim;Çabuk Olalım Aşkım
Levent Yüksel|pop|Med Cezir;Dedikodu;Zalim
Kayahan|pop|Odalarda Işıksızım;Yemin Ettim;Bizimkisi Bir Aşk Hikayesi;Gönül Sayfam;Prenses;Çok Uzaklarda
Teoman|rock|Paramparça;İstanbul'da Sonbahar;Rüzgar Gülü;Papatya;Gönülçelen;Renkli Rüyalar Oteli;Serseri
Şebnem Ferah|rock|Sil Baştan;Bu Aşk;Mayın;Artık Kısa Cümleler Kuruyorum;Sigara;Ben Şarkımı Söylerken
Athena|rock|Arsız Gönül;Senden Benden Bizden;Holigan;Ben Böyleyim
mor ve ötesi|rock|Bir Derdim Var;Cambaz;Deli;Aşk;Şirin;Sevda Çiçeği
Duman|rock|Her Şeyi Yak;Bal;Senden Daha Güzel;Belki Alışman Lazım;Seni Kendime Sakladım;Köprüaltı;Aman Aman;Kolay Değil
maNga|rock|Dünyanın Sonuna Doğmuşum;Bir Kadın Çizeceksin;Cevapsız Sorular;We Could Be The Same;Fly to Stay;Beni Benimle Bırak
Yeni Türkü|rock|Fırtınadayım;Olmasa Mektubun;Yağmurun Elleri;Kavak Yelleri
Cem Karaca|rock|Resimdeki Gözyaşları;Tamirci Çırağı;Namus Belası;Safinaz;Raptiye
Barış Manço|rock|Gülpembe;Dönence;Domates Biber Patlıcan;Alla Beni Pulla Beni;Arkadaşım Eşek;Unutamadım;Hal Hal;Can Bedenden Çıkmayınca;Sarı Çizmeli Mehmet Ağa;Nick The Chopper;Gibi Gibi;Bal Böceği;Kol Düğmeleri
Erkin Koray|rock|Cemalim;Fakir Fukara;Estarabim
MFÖ|rock|Ali Desidero;Peki Peki Anladık;Mazeretim Var Asabiyim Ben;Ele Güne Karşı
Ceza|rap|Suspus;Holocaust;Fark Var;Neyim Var Ki;Yerli Plaka;Med Cezir
Sagopa Kajmer|rap|Galiba;Baytar;366. Gün;Ateşten Gömlek
Ezhel|rap|Felaket;Geceler;Şehrimin Tadı;İmkansızım;Ağlattın;AYA;Olay;Müptezel
UZI|rap|Arasan da;Krvn;Paparazzi;Makina;Umrumda Değil;CINDY
Müslüm Gürses|arabesk|Affet;Nilüfer;İtirazım Var;Sensiz Olmaz
İbrahim Tatlıses|arabesk|Mavi Mavi;Haydi Söyle;Tombul Tombul;Yalnızım;Allah Allah
Orhan Gencebay|arabesk|Batsın Bu Dünya;Bir Teselli Ver;Hatasız Kul Olmaz;Dil Yarası
Ahmet Kaya|arabesk|Ağladıkça;Söyle;Şafak Türküsü;Acılara Tutunmak;Başım Belada;Kum Gibi
Ferdi Tayfur|arabesk|Çeşme;Huzurum Kalmadı;Hasret Rüzgarları
Duman|rock|Köprüaltı;Haberin Var Mı?;Dibine Kadar;Kolay Değildir;Aman Aman;Elleri Ellerime
maNga|rock|Beni Benimle Bırak;Dursun Zaman;Bir Kadın Çizeceksin;Cevapsız Sorular
Tarkan|pop|Kış Güneşi;Şıkıdım;Öp;Başına Buyruk;Kır Zincirlerini
İbrahim Tatlıses|arabesk|Mihriban;Mavi Mavi;Ayağında Kundura;Aldırma Gönül;Yalan
Ahmet Kaya|arabesk|Acıların Çocuğu;Kum Gibi;Hani Bir Gün;Başım Belada;Söyle
Cem Karaca|rock|Resimdeki Gözyaşları;Namus Belası;Tamirci Çırağı;Safinaz;Kavga
Barış Manço|rock|Can Bedenden Çıkmayınca;Sarı Çizmeli Mehmet Ağa;Dağlar Dağlar;Lambaya Püf De;Gibi Gibi
Erkin Koray|rock|Şaşkın;Estarabim;Çöpçüler
Murat Boz|pop|Maalesef;Uçurum;Özledim;Janti;Hayat Bayram Olsa
Hande Yener|pop|Acele Etme;Kırmızı;Romeo;Kelebek;Nazar
Sıla|pop|Vaziyetler;Yandım Allah;Yoruldum;Acısa da Öldürmez
Demet Akalın|pop|Kime Ne;Ders Olsun;Afedersin;Türkan;Çalkala
Reynmen|pop|Ela;Derdim Olsun;Leyla;Efsane
Ceza|rap|Yerli Plaka;Rapstar;Beatbox;Holocaust;Suspus
Candan Erçetin|pop|Elbette;Aşk Yeniden;Neden;Yalan`;

const EN = `Ed Sheeran|pop|Shape of You;Perfect;Thinking Out Loud;Photograph;Bad Habits
Taylor Swift|pop|Shake It Off;Blank Space;Love Story;Anti-Hero;Cruel Summer
Rihanna|pop|Umbrella;Diamonds;We Found Love;Work;Only Girl
Justin Bieber|pop|Sorry;Baby;Love Yourself;Peaches;Ghost
Ariana Grande|pop|7 rings;Thank U, Next;Side to Side;Positions;No Tears Left to Cry
Lady Gaga|pop|Poker Face;Bad Romance;Shallow;Just Dance;Paparazzi
Bruno Mars|pop|Just the Way You Are;Locked Out of Heaven;Grenade;That's What I Like;Marry You
The Weeknd|pop|Blinding Lights;Starboy;Save Your Tears;Can't Feel My Face;The Hills
Dua Lipa|pop|Levitating;New Rules;Don't Start Now;One Kiss;Physical
Billie Eilish|pop|bad guy;Ocean Eyes;Lovely;Happier Than Ever;Therefore I Am
Katy Perry|pop|Roar;Firework;Dark Horse;Teenage Dream;Last Friday Night
Miley Cyrus|pop|Flowers;Wrecking Ball;Party in the U.S.A.;Midnight Sky;We Can't Stop
Britney Spears|pop|Toxic;Oops!... I Did It Again;...Baby One More Time;Womanizer;Gimme More
Shakira|pop|Hips Don't Lie;Waka Waka;Whenever, Wherever;La Tortura;Chantaje
Sia|pop|Chandelier;Cheap Thrills;Elastic Heart;Unstoppable;Titanium
Adele|pop|Hello;Rolling in the Deep;Someone Like You;Set Fire to the Rain;Easy On Me
Maroon 5|pop|Sugar;Girls Like You;Moves Like Jagger;This Love;Memories
Post Malone|rap|Circles;Sunflower;Rockstar;Congratulations;Better Now
Eminem|rap|Lose Yourself;Without Me;Mockingbird;The Real Slim Shady;Stan
Michael Jackson|pop|Billie Jean;Thriller;Beat It;Smooth Criminal;Bad
ABBA|pop|Dancing Queen;Mamma Mia;Gimme! Gimme! Gimme!;Waterloo;Super Trouper
Avicii|dance|Wake Me Up;Levels;Hey Brother;Waiting for Love
Queen|rock|Bohemian Rhapsody;We Will Rock You;Don't Stop Me Now;Another One Bites the Dust;Somebody to Love
The Beatles|rock|Hey Jude;Let It Be;Yesterday;Come Together;Help!
Coldplay|rock|Yellow;Viva La Vida;Fix You;The Scientist;Paradise
Linkin Park|rock|In the End;Numb;What I've Done;Somewhere I Belong;Breaking the Habit
Nirvana|rock|Smells Like Teen Spirit;Come as You Are;Heart-Shaped Box;All Apologies
Imagine Dragons|rock|Believer;Thunder;Radioactive;Demons;Natural`;

const GENRE_TR = { pop: ['Türkçe Pop', 'Türkçe'], rock: ['Rock', 'Türkçe Rock', 'Türkçe'], rap: ['Türkçe Rap', 'Türkçe'], arabesk: ['Arabesk', 'Türkçe'], indie: ['Alternatif', 'Türkçe'] };
const GENRE_EN = { pop: ['Yabancı Pop', 'Yabancı'], dance: ['Yabancı Pop', 'Yabancı'], rnb: ['Yabancı Pop', 'Yabancı'], rock: ['Rock', 'Yabancı Rock', 'Yabancı'], rap: ['Yabancı Rap', 'Yabancı'], indie: ['Alternatif', 'Yabancı'] };

// Her sanatçının satırı popülerlik sırasıyla yazılmıştır: ilk 8 parça kolay, sonraki 8 orta, kalanlar zor sayılır;
// uzun listelerde yalnızca ilk MAX_PER_ARTIST parça alınır (az bilinen parçalar oyunu bozmasın).
const MAX_PER_ARTIST = 26;
const BAD = /\bskip\b|fuck/i;
function parse(block, lang, genreMap, prefix) {
  const out = [];
  let n = 0;
  for (const line of block.trim().split('\n')) {
    const [artist, genre, songs] = line.split('|');
    if (!artist || !songs) continue;
    const seen = new Set();
    const titles = songs.split(';').map(t => t.trim()).filter(t => t && !BAD.test(t) && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()));
    titles.slice(0, MAX_PER_ARTIST).forEach((title, i) => {
      n++;
      out.push({
        id: `${prefix}${String(n).padStart(4, '0')}`, title, artist: artist.trim(), lang,
        genres: [...(genreMap[genre] || genreMap.pop), 'Karışık'], year: 0,
        d: i < 8 ? 'easy' : i < 16 ? 'medium' : 'hard', pop: i < 16 ? 'high' : 'medium'
      });
    });
  }
  return out;
}

module.exports = [...parse(TR, 'tr', GENRE_TR, 'm_sw_tr_'), ...parse(EN, 'en', GENRE_EN, 'm_sw_en_')];
