'use strict';
// V16: ek tur havuzları; mevcut içeriklerin üzerine eklenir.
module.exports = {
  CLOSEST: [
    {d:'easy',c:'Coğrafya',t:'Dünya’nın çevresi ekvatordan yaklaşık kaç km’dir?',v:40075,u:'km',x:'Ekvator çevresi yaklaşık 40.075 km’dir.'},
    {d:'medium',c:'Uzay',t:'Ay’ın Dünya’ya ortalama uzaklığı kaç bin km’dir?',v:384,u:'bin km',x:'Ortalama uzaklık yaklaşık 384.400 km’dir.'},
    {d:'hard',c:'Bilim',t:'İnsan kalbi bir günde yaklaşık kaç kez atar?',v:100000,u:'kez',x:'Dinlenme ve aktiviteye göre değişir; yaklaşık 100 bin atım kabul edilir.'},
    {d:'medium',c:'Coğrafya',t:'Maratonun resmi uzunluğu kaç km’dir?',v:42.195,u:'km',x:'Maraton 42,195 kilometredir.'}
  ],
  YKS: [
    {d:'easy',c:'TYT Biyoloji',t:'Hücrede ATP üretiminde temel görevli organel hangisidir?',o:['Mitokondri','Lizozom','Golgi','Koful'],v:0,x:'Mitokondri hücresel solunumla ATP üretir.'},
    {d:'medium',c:'TYT Kimya',t:'Atom numarası neyi ifade eder?',o:['Nötron sayısı','Proton sayısı','Kütle numarası','Katman sayısı'],v:1,x:'Atom numarası proton sayısına eşittir.'},
    {d:'medium',c:'TYT Türkçe',t:'Aşağıdaki sözcüklerden hangisinin yazımı doğrudur?',o:['Herşey','Bir kaç','Hiçbir','Yanlız'],v:2,x:'“Hiçbir” bitişik yazılır.'},
    {d:'hard',c:'AYT Biyoloji',t:'Mayoz bölünmede parça değişimi hangi evrede gerçekleşir?',o:['Profaz I','Metafaz II','Anafaz I','Telofaz II'],v:0,x:'Krossing-over Profaz I’de gerçekleşir.'}
  ],
  TF: [
    {t:'Ahtapotların üç kalbi vardır.',v:true,x:'İki kalp solungaçlara, biri vücudun geneline kan pompalar.',c:'Hayvanlar',d:'easy'},
    {t:'Venüs, Güneş Sistemi’nin en sıcak gezegenidir.',v:true,x:'Yoğun sera etkisi yüzey sıcaklığını çok yükseltir.',c:'Uzay',d:'medium'},
    {t:'İnsan vücudundaki en büyük organ deridir.',v:true,x:'Deri vücudun tamamını kaplayan en büyük organdır.',c:'Bilim',d:'easy'},
    {t:'Işık sesten daha yavaş yayılır.',v:false,x:'Işık, sesten çok daha hızlı yayılır.',c:'Fizik',d:'easy'},
    {t:'Bal arıları dans ederek besin kaynağının yönünü anlatabilir.',v:true,x:'Sallanma dansı yön ve uzaklık hakkında bilgi taşır.',c:'Hayvanlar',d:'hard'},
    {t:'Dünya’nın atmosferinin çoğu oksijenden oluşur.',v:false,x:'Atmosferin büyük kısmı azottur.',c:'Coğrafya',d:'medium'}
  ],
  QUIZ: [
    {t:'Periyodik tabloda Au hangi elementtir?',o:['Altın','Gümüş','Bakır','Alüminyum'],v:0,x:'Au, Latince aurum adından gelir.',c:'Kimya',d:'easy'},
    {t:'Bir üçgenin iç açılarının toplamı kaç derecedir?',o:['90','180','270','360'],v:1,x:'Öklid geometrisinde toplam 180 derecedir.',c:'Matematik',d:'easy'},
    {t:'Jüpiter’in en büyük uydusu hangisidir?',o:['Europa','Titan','Ganymede','Io'],v:2,x:'Ganymede, Güneş Sistemi’nin en büyük uydusudur.',c:'Uzay',d:'hard'},
    {t:'İstiklal Marşı’nın bestecisi kimdir?',o:['Osman Zeki Üngör','Cemal Reşit Rey','Muallim İsmail Hakkı','Ali Rıfat Çağatay'],v:0,x:'Marşın bestesi Osman Zeki Üngör’e aittir.',c:'Türkiye',d:'medium'},
    {t:'Fotosentez sırasında bitkiler hangi gazı kullanır?',o:['Oksijen','Karbondioksit','Azot','Hidrojen'],v:1,x:'Karbondioksit ve su, ışık enerjisiyle organik maddeye dönüştürülür.',c:'Biyoloji',d:'easy'},
    {t:'Satrançta her oyuncu oyuna kaç taşla başlar?',o:['12','14','16','18'],v:2,x:'Her oyuncunun 16 taşı vardır.',c:'Oyun',d:'easy'}
  ],
  LIAR: [
    {t:'Hangisi yanlıştır?',o:['Yunuslar memelidir.','Penguenler kuştur.','Yarasalar kuştur.','Balinalar akciğerle solunum yapar.'],v:2,x:'Yarasalar memelidir; uçabilen memelilerdir.',c:'Hayvanlar',d:'medium'},
    {t:'Hangisi yanlıştır?',o:['Merkür Güneş’e en yakın gezegendir.','Mars Kızıl Gezegen olarak bilinir.','Satürn’ün halkaları vardır.','Güneş bir gezegendir.'],v:3,x:'Güneş bir yıldızdır.',c:'Uzay',d:'easy'},
    {t:'Hangisi yanlıştır?',o:['Su 0°C’de donar (standart basınçta).','Saf su deniz seviyesinde yaklaşık 100°C’de kaynar.','Ses boşlukta yayılır.','Buz suyun üzerinde yüzebilir.'],v:2,x:'Sesin yayılması için maddesel ortam gerekir.',c:'Bilim',d:'medium'}
  ],
  EMOJI: [
    {t:'🧙‍♂️💍🌋',a:['Yüzüklerin Efendisi','The Lord of the Rings'],x:'Yüzük ve volkan yolculuğu.',c:'Film'},
    {t:'🦁👑🌅',a:['Aslan Kral','The Lion King'],x:'Aslan yavrusunun krallık hikâyesi.',c:'Animasyon'},
    {t:'🕷️🧑‍🎓🏙️',a:['Örümcek Adam','Spider-Man'],x:'Şehirde kahramanlık yapan genç.',c:'Süper Kahraman'},
    {t:'🚢🧊❤️',a:['Titanik','Titanic'],x:'Buzdağıyla karşılaşan büyük gemi.',c:'Film'},
    {t:'🧑‍🚀🌌🪐',a:['Interstellar','Yıldızlararası'],x:'Uzay yolculuğu ve uzak gezegenler.',c:'Bilim Kurgu'},
    {t:'🧸🤠🚀',a:['Oyuncak Hikâyesi','Toy Story'],x:'Oyuncakların gizli yaşamı.',c:'Animasyon'}
  ],
  WYR: [
    {d:'easy',c:'Mevsim',t:'Hangisini seçerdin?',o:['Bir yıl boyunca sadece yaz','Bir yıl boyunca sadece kış'],v:null,x:'Mevsim tercihi'},
    {d:'medium',c:'Zaman',t:'Hangisini seçerdin?',o:['Geçmişe gitmek','Geleceğe gitmek'],v:null,x:'Zaman yolculuğu'},
    {d:'medium',c:'Keşif',t:'Hangisini seçerdin?',o:['Dünyayı gezmek','Uzayda yolculuk yapmak'],v:null,x:'Keşif'},
    {d:'hard',c:'Yetenek',t:'Hangisini seçerdin?',o:['Her dili konuşmak','Her enstrümanı çalmak'],v:null,x:'Yetenek'}
  ],
  ML: [
    {d:'easy',c:'Grup',t:'Issız adada hayatta kalma planını kim daha iyi yapar?',o:[],v:null,x:'Arkadaş grubu'},
    {d:'easy',c:'Grup',t:'Bir yarışma programında kim finale kalır?',o:[],v:null,x:'Arkadaş grubu'},
    {d:'medium',c:'Grup',t:'Bir günlüğüne belediye başkanı olsa kim en çok etkinlik düzenler?',o:[],v:null,x:'Arkadaş grubu'},
    {d:'hard',c:'Grup',t:'Yeni bir icat yapma ihtimali en yüksek kişi kim?',o:[],v:null,x:'Arkadaş grubu'}
  ],
  WORDS: {
    easy:['kalem','bulut','limon','keman','orman','bardak','pencere','martı'],
    medium:['gezegen','kelebek','merdiven','pusula','kıvılcım','kütüphane','şemsiye','labirent'],
    hard:['mürekkep','istikamet','serüven','mahzen','mücevher','sükûnet']
  },
  CONNECTIONS: [
    {d:'easy',c:'Erişim',w:['anahtar','kilit','kapı','şifre'],a:['açmak','erişim','giriş']},
    {d:'easy',c:'Müzik',w:['nota','ritim','melodi','sahne'],a:['müzik','konser','ses']},
    {d:'medium',c:'Yön bulma',w:['pusula','harita','rota','yol'],a:['yön','seyahat','keşif']},
    {d:'easy',c:'Resim',w:['fırça','tuval','renk','palet'],a:['resim','sanat','tablo']}
  ],
  BLUFF: [
    {q:'Bir deniz yıldızının kaç kolu vardır (en yaygın türlerde)?',a:'Beş',fake:['Sekiz','On iki','Üç','Yedi'],c:'Doğa'},
    {q:'Satrançta oyuna ilk hangi renk başlar?',a:'Beyaz',fake:['Siyah','Oyuncular kura çeker','Son hamleyi yapan','Tahtanın altındaki renk'],c:'Oyun'},
    {q:'Bir maratonun resmi uzunluğu kaç kilometredir (yaklaşık)?',a:'42,195 km',fake:['40 km','45 km','38,5 km','50 km'],c:'Spor'},
    {q:'Gökkuşağında geleneksel olarak kaç renk sayılır?',a:'Yedi',fake:['Beş','Altı','Sekiz','Dokuz'],c:'Bilim'}
  ],
  BIGGER: [
    {d:'easy',a:'Jüpiter',b:'Dünya',v:0,c:'Uzay',metric:'Çap',x:'Jüpiter’in çapı Dünya’nın yaklaşık 11 katıdır.'},
    {d:'medium',a:'Nil Nehri',b:'Amazon Nehri',v:1,c:'Coğrafya',metric:'Su debisi',x:'Amazon’un ortalama su debisi çok daha yüksektir.'},
    {d:'easy',a:'Mavi balina',b:'Afrika fili',v:0,c:'Hayvanlar',metric:'Kütle',x:'Mavi balina bilinen en büyük hayvandır.'},
    {d:'easy',a:'Pasifik Okyanusu',b:'Atlas Okyanusu',v:0,c:'Coğrafya',metric:'Yüzölçümü',x:'Pasifik, Dünya’nın en büyük okyanusudur.'}
  ],
  SURVEYS: [
    {q:'Bir yolculuğa çıkarken yanına ilk ne alırsın?',o:[['Telefon',38],['Cüzdan',25],['Şarj aleti',20],['Kulaklık',17]]},
    {q:'Bir süper güç seçsen hangisi olurdu?',o:[['Uçmak',35],['Görünmezlik',27],['Zamanı durdurmak',24],['Işınlanmak',14]]},
    {q:'Kahvaltıda hangisi vazgeçilmez?',o:[['Peynir',32],['Zeytin',24],['Yumurta',28],['Bal',16]]}
  ]
};
