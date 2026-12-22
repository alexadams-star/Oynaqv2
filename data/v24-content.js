'use strict';
// v24: yeni "Kaç Para?" (ABD lansman fiyatları; TL hızla eskidiği için) ve YKS soruları.
const P = s => s.trim().split('\n').map(l => {
  const [d, c, name, v, x] = l.split('|');
  return { d: { e: 'easy', m: 'medium', h: 'hard' }[d], c, t: `${name} ABD’de ilk çıktığında yaklaşık kaç dolardı?`, v: Number(v), u: 'USD', x };
});
// Satır: zorluk|ders|soru|DOĞRU|yanlış|yanlış|yanlış|açıklama  (şıkların yeri aşağıda karıştırılır)
const Q = s => s.trim().split('\n').map((l, i) => {
  const [d, c, t, right, a, b, e, x] = l.split('|');
  const o = [a, b, e], v = (i * 3 + 1) % 4;
  o.splice(v, 0, right);
  return { d: { e: 'easy', m: 'medium', h: 'hard' }[d], c, t, o, v, x };
});

exports.PRICE = P(`
m|Teknoloji|İlk iPhone (2007, 4 GB, operatör sözleşmeli)|499|Etiket fiyatı 499 dolardı.
m|Teknoloji|iPhone X (64 GB)|999|2017’de 999 dolardan çıktı.
m|Teknoloji|İlk iPad (2010, 16 GB Wi-Fi)|499|2010’da 499 dolardan satışa çıktı.
m|Teknoloji|İlk Apple Watch (2015, en ucuz model)|349|Giriş modeli 349 dolardı.
e|Teknoloji|İlk AirPods (2016)|159|159 dolardan çıktı.
e|Teknoloji|AirPods Max|549|2020’de 549 dolardı.
e|Teknoloji|Tekli AirTag|29|2021’de tanesi 29 dolardı.
m|Teknoloji|İlk HomePod (2018)|349|349 dolardan satışa çıktı.
h|Teknoloji|İlk iPod (2001, 5 GB)|399|2001’de 399 dolardı.
m|Teknoloji|Mac mini (M4, giriş modeli)|599|599 dolardan başladı.
h|Teknoloji|İlk Macintosh (1984)|2495|1984’te 2.495 dolardı.
h|Teknoloji|Motorola DynaTAC, ilk ticari cep telefonu|3995|1980’lerde 3.995 dolardı.
h|Teknoloji|İlk Sony Walkman|200|Yaklaşık 200 dolardı.
m|Teknoloji|İlk Samsung Galaxy Fold|1980|2019’da 1.980 dolardı.
h|Teknoloji|Google Glass Explorer sürümü|1500|1.500 dolara satıldı.
m|Teknoloji|İlk Chromecast (2013)|35|35 dolardı.
m|Teknoloji|Ray-Ban Meta akıllı gözlük (2023, giriş modeli)|299|299 dolardan başladı.
h|Teknoloji|Humane AI Pin|699|699 dolardan satışa çıktı.
m|Teknoloji|Oculus Rift (2016)|599|599 dolardı.
h|Teknoloji|HTC Vive (2016)|799|799 dolardı.
m|Oyun|İlk PlayStation (1995)|299|ABD’de 299 dolardan çıktı.
m|Oyun|PlayStation 2|299|2000’de 299 dolardı.
h|Oyun|PlayStation 3 (60 GB)|599|2006’da 599 dolardı.
e|Oyun|PlayStation 4|399|2013’te 399 dolardı.
m|Oyun|Xbox One (Kinect’li ilk paket)|499|2013’te 499 dolardı.
m|Oyun|Xbox Series S|299|2020’de 299 dolardı.
e|Oyun|Nintendo Wii|250|249,99 dolardı.
h|Oyun|İlk Game Boy|90|89,99 dolardı.
m|Oyun|Nintendo 64|200|199,99 dolardı.
m|Oyun|Nintendo GameCube|200|199,99 dolardı.
m|Oyun|İlk Nintendo 3DS|250|249,99 dolardı.
m|Oyun|Sony PSP|250|249,99 dolardı.
e|Oyun|Nintendo Switch Lite|200|199,99 dolardı.
e|Oyun|Tek DualSense kumanda|70|69,99 dolardı.
m|Oyun|PlayStation Portal|200|199,99 dolardı.
m|Oyuncak & LEGO|LEGO Eyfel Kulesi (10307) seti|630|629,99 dolardı.
h|Oyuncak & LEGO|LEGO Kolezyum (10276) seti|550|549,99 dolardı.
m|Oyuncak & LEGO|LEGO Hogwarts Şatosu (71043) seti|400|399,99 dolardı.
h|Arabalar|Ford Model T (1908)|850|İlk fiyatı yaklaşık 850 dolardı.
h|Teknoloji|Apple I bilgisayar (1976)|666|666,66 dolara satıldı.
`);

exports.YKS = Q(`
e|TYT Matematik · Temel İşlemler|12 − 3 × (4 − 6) işleminin sonucu kaçtır?|18|6|−18|−6|12 − 3×(−2) = 18.
e|TYT Matematik · Kesirler|1/2 + 1/3 toplamı kaçtır?|5/6|2/5|1/5|2/3|3/6 + 2/6 = 5/6.
m|TYT Matematik · Denklem|3x − 7 = 2x + 5 ise x kaçtır?|12|−2|2|7|x = 5 + 7.
m|TYT Matematik · Yüzde|200 TL’lik ürüne önce %20 zam, sonra %20 indirim yapılırsa fiyat kaç TL olur?|192|200|196|180|200 × 1,2 × 0,8 = 192.
m|TYT Matematik · Problemler|Ardışık üç tam sayının toplamı 72 ise en büyüğü kaçtır?|25|23|24|26|23 + 24 + 25 = 72.
h|TYT Matematik · Hız|A’dan B’ye 60 km/sa ile gidip 90 km/sa ile dönen aracın ortalama hızı kaç km/sa’tir?|72|75|70|80|2·60·90/150 = 72.
m|TYT Matematik · Olasılık|İki zar atıldığında toplamın 7 gelme olasılığı kaçtır?|1/6|1/12|7/36|1/7|36 durumun 6’sı.
e|TYT Geometri · Üçgen|Bir üçgenin iki iç açısı 50° ve 60° ise üçüncüsü kaç derecedir?|70|60|80|110|180 − 110 = 70.
m|TYT Geometri · Üçgen|Dik kenarları 6 ve 8 olan dik üçgenin hipotenüsü kaçtır?|10|12|14|9|36 + 64 = 100.
m|TYT Geometri · Çember|Yarıçapı 5 olan dairenin alanı kaç π’dir?|25|10|5|50|πr² = 25π.
m|AYT Matematik · Logaritma|log₂32 kaçtır?|5|4|6|16|2⁵ = 32.
m|AYT Matematik · Türev|f(x) = x³ − 2x ise f′(2) kaçtır?|10|4|8|12|3·4 − 2 = 10.
h|AYT Matematik · İntegral|0’dan 3’e x² integralinin değeri kaçtır?|9|27|6|3|x³/3 → 27/3.
m|AYT Matematik · Diziler|İlk terimi 3, ortak farkı 4 olan aritmetik dizinin 10. terimi kaçtır?|39|43|40|36|3 + 9·4 = 39.
m|AYT Matematik · Trigonometri|sin 30° + cos 60° kaçtır?|1|0|1/2|√3|İkisi de 1/2.
h|AYT Matematik · Kombinasyon|6 kişi arasından 2 kişilik kaç farklı ekip seçilir?|15|30|12|36|C(6,2) = 15.
e|TYT Fizik · Birimler|SI sisteminde kuvvetin birimi hangisidir?|Newton|Joule|Watt|Pascal|Kuvvet newton ile ölçülür.
m|TYT Fizik · Madde|Kütlesi 200 g, hacmi 50 cm³ olan cismin özkütlesi kaç g/cm³’tür?|4|0,25|150|10|d = m/V.
m|TYT Fizik · Elektrik|Direnci 4 Ω olan iletkene 12 V uygulanırsa akım kaç amperdir?|3|48|8|16|I = V/R.
m|TYT Fizik · Isı|Katı bir maddenin ısınarak doğrudan gaz hâline geçmesine ne denir?|Süblimleşme|Yoğuşma|Buharlaşma|Kırağılaşma|Naftalin örnektir.
m|TYT Fizik · Optik|Işığın bir ortamdan diğerine geçerken yön değiştirmesine ne denir?|Kırılma|Yansıma|Soğurulma|Kırınım|Hız değiştiği için ışık kırılır.
h|AYT Fizik · Dinamik|2 kg’lık cisme 10 N net kuvvet uygulanırsa ivmesi kaç m/s² olur?|5|20|12|8|a = F/m.
m|AYT Fizik · Enerji|2 kg kütleli, 3 m/s hızlı cismin kinetik enerjisi kaç joule’dür?|9|6|18|3|½·2·9 = 9.
e|TYT Kimya · Atom|Atom numarası neyi gösterir?|Proton sayısını|Nötron sayısını|Kütle numarasını|Yörünge sayısını|Elementi proton sayısı belirler.
e|TYT Kimya · Periyodik Tablo|“Fe” hangi elementin sembolüdür?|Demir|Flor|Fosfor|Fermiyum|Latince ferrum.
m|TYT Kimya · Periyodik Tablo|Periyodik tablonun 18. grubundaki elementlere ne denir?|Soy gazlar|Halojenler|Alkali metaller|Geçiş metalleri|He, Ne, Ar…
m|TYT Kimya · Asit-Baz|25 °C’de nötr bir çözeltinin pH değeri kaçtır?|7|0|1|14|pH 7 nötrdür.
m|TYT Kimya · Bağlar|NaCl’deki temel kimyasal bağ türü hangisidir?|İyonik bağ|Kovalent bağ|Metalik bağ|Hidrojen bağı|Metalden ametale elektron aktarılır.
m|AYT Kimya · Mol|18 g su kaç moldür? (H=1, O=16)|1|2|18|0,5|H₂O = 18 g/mol.
h|AYT Kimya · Organik|CH₄ molekülünün adı nedir?|Metan|Etan|Propan|Eten|En basit alkandır.
e|TYT Biyoloji · Hücre|Hangisi hem bitki hem hayvan hücresinde bulunur?|Mitokondri|Kloroplast|Hücre duvarı|Plastit|Diğerleri hayvan hücresinde bulunmaz.
m|TYT Biyoloji · Sistemler|İnsülin hormonu hangi organdan salgılanır?|Pankreas|Karaciğer|Böbrek üstü bezi|Tiroit|Kan şekerini düşürür.
m|AYT Biyoloji · Genetik|Aa × Aa çaprazlamasında aa genotipli yavru olasılığı kaçtır?|1/4|1/2|3/4|1/8|AA, Aa, Aa, aa.
m|AYT Biyoloji · Sinir Sistemi|Denge ve kas koordinasyonundan sorumlu beyin bölümü hangisidir?|Beyincik|Omurilik soğanı|Hipotalamus|Talamus|Beyincik dengeyi sağlar.
e|TYT Türkçe · Yazım|Hangisinin yazımı doğrudur?|Herkes|Herkez|Herkeş|Her kes|Bitişik ve “s” ile.
m|TYT Türkçe · Ses Bilgisi|“Kitabım” sözcüğünde hangi ses olayı vardır?|Ünsüz yumuşaması|Ünlü düşmesi|Ünsüz benzeşmesi|Ünsüz türemesi|p → b.
m|TYT Türkçe · Ses Bilgisi|“Burnu” sözcüğünde hangi ses olayı görülür?|Ünlü düşmesi|Ünsüz yumuşaması|Ünlü daralması|Kaynaştırma|burun + u → burnu.
m|TYT Türkçe · Anlam|“Göze girmek” deyiminin anlamı nedir?|Beğeni ve güven kazanmak|Göz hastalığına yakalanmak|Dikkatle bakmak|Kıskanmak|Sevilip güvenilen biri olmak.
m|AYT Edebiyat · Roman|“Çalıkuşu” romanının yazarı kimdir?|Reşat Nuri Güntekin|Halide Edib Adıvar|Yakup Kadri Karaosmanoğlu|Peyami Safa|1922 tarihli romandır.
m|AYT Edebiyat · Servetifünun|“Aşk-ı Memnu” kimin eseridir?|Halit Ziya Uşaklıgil|Mehmet Rauf|Tevfik Fikret|Recaizade Mahmut Ekrem|Servetifünun romanıdır.
m|AYT Edebiyat · Tanzimat|“Vatan yahut Silistre” adlı oyun kime aittir?|Namık Kemal|Şinasi|Ziya Paşa|Ahmet Mithat|1873’te sahnelendi.
h|AYT Edebiyat · Tanzimat|Türk edebiyatında Batılı anlamda ilk tiyatro eseri sayılan yapıt hangisidir?|Şair Evlenmesi|Vatan yahut Silistre|İntibah|Araba Sevdası|Şinasi yazdı.
m|AYT Edebiyat · Halk Edebiyatı|Halk edebiyatında genellikle 11’li ölçüyle doğa ve aşk işleyen nazım biçimi hangisidir?|Koşma|Gazel|Kaside|Mesnevi|Diğerleri divan edebiyatındandır.
e|TYT Tarih · Kurtuluş Savaşı|TBMM hangi yıl açılmıştır?|1920|1919|1922|1923|23 Nisan 1920.
m|TYT Tarih · Osmanlı|İstanbul’un fethi sırasında padişah kimdi?|II. Mehmet|II. Murat|I. Selim|I. Bayezid|1453.
m|TYT Tarih · İlk Çağ|Tarihte yazıyı ilk kullanan uygarlık olarak kabul edilen hangisidir?|Sümerler|Hititler|Lidyalılar|Fenikeliler|Çivi yazısı.
m|AYT Tarih · Antlaşmalar|Türkiye’nin bağımsızlığını uluslararası alanda tanıtan antlaşma hangisidir?|Lozan|Sevr|Mudanya|Moskova|24 Temmuz 1923.
h|AYT Tarih · Osmanlı|Osmanlı’da Tanzimat Fermanı hangi padişah döneminde ilan edildi?|Abdülmecid|II. Mahmut|Abdülaziz|III. Selim|1839.
e|TYT Coğrafya · Türkiye|Kaynağı ve döküldüğü yer Türkiye’de olan en uzun akarsu hangisidir?|Kızılırmak|Fırat|Sakarya|Dicle|Karadeniz’e dökülür.
m|TYT Coğrafya · Dünya|Ekvator’a ne ad verilen enlem karşılık gelir?|0° paraleli|0° meridyeni|90° paraleli|23°27′ paraleli|Ekvator başlangıç paralelidir.
m|AYT Coğrafya · İklim|Karadeniz kıyılarında her mevsim yağış görülmesi en çok neyle ilişkilidir?|Nemli hava ve kıyıya paralel dağlar|Çöl rüzgârları|Ekvator’a yakınlık|Denizden uzaklık|Yamaç yağışları etkilidir.
m|TYT Felsefe|Bilginin kaynağını, sınırını ve değerini inceleyen felsefe alanı hangisidir?|Epistemoloji|Ontoloji|Estetik|Etik|Bilgi felsefesidir.
m|TYT Felsefe|“Sorgulanmamış bir hayat yaşanmaya değmez” sözü hangi filozofa atfedilir?|Sokrates|Aristoteles|Nietzsche|Hegel|Platon’un Savunma’sında geçer.
`);
