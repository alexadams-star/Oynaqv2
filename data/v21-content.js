'use strict';
// 2026-12-12 içerik dalgası: temel oyunlara ek, kısa ve tekrarsız kullanılabilen içerikler.
module.exports = {
  TF: [
    {d:'easy',c:'Bilim',t:'Ses boşlukta yayılabilir.',v:false,x:'Sesin yayılması için hava, su veya katı gibi bir ortama ihtiyaç vardır.'},
    {d:'medium',c:'Coğrafya',t:'Ekvator, Dünya’yı Kuzey ve Güney Yarım Küre olarak ayırır.',v:true,x:'Ekvator 0° enlemidir.'},
    {d:'medium',c:'Tarih',t:'Matbaanın Avrupa’da yaygınlaşmasında Gutenberg’in çalışmaları etkili olmuştur.',v:true,x:'Gutenberg’in hareketli metal harfli baskı sistemi Avrupa’da basımı hızlandırdı.'},
    {d:'hard',c:'Bilim',t:'Venüs, Güneş Sistemi’ndeki en sıcak gezegendir.',v:true,x:'Yoğun atmosferi güçlü sera etkisi oluşturur.'},
    {d:'easy',c:'Doğa',t:'Yunuslar balık değil memelidir.',v:true,x:'Akciğerleriyle solunum yapar ve yavrularını sütle besler.'}
  ],
  CLOSEST: [
    {d:'easy',c:'Bilim',t:'Işığın boşluktaki hızı yaklaşık kaç bin km/s’dir?',v:300,u:'bin km/s',x:'Yaklaşık 299.792 km/s.'},
    {d:'medium',c:'Coğrafya',t:'Dünya’nın çevresi ekvatorda yaklaşık kaç bin km’dir?',v:40,u:'bin km',x:'Ekvator çevresi yaklaşık 40.075 km.'},
    {d:'medium',c:'Spor',t:'Bir basketbol maçında bir takım sahada kaç oyuncuyla bulunur?',v:5,u:'oyuncu',x:'Basketbolda sahada takım başına beş oyuncu bulunur.'},
    {d:'hard',c:'Bilim',t:'İnsan vücudunda yetişkinlikte yaklaşık kaç kemik bulunur?',v:206,u:'kemik',x:'Yetişkin insan iskeletinde genellikle 206 kemik sayılır.'}
  ],
  QUIZ: [
    {d:'easy',c:'Bilim',t:'Bitkiler fotosentez sırasında atmosferden hangi gazı alır?',o:['Oksijen','Karbondioksit','Azot','Helyum'],v:1,x:'Fotosentezde karbondioksit ve su kullanılır.'},
    {d:'medium',c:'Coğrafya',t:'Dünyanın en büyük sıcak çölü hangisidir?',o:['Gobi','Sahra','Kalahari','Arabistan'],v:1,x:'Sahra, dünyanın en büyük sıcak çölüdür.'},
    {d:'medium',c:'Sanat',t:'Mona Lisa tablosunu kim yapmıştır?',o:['Michelangelo','Leonardo da Vinci','Raphael','Van Gogh'],v:1,x:'Tablo Leonardo da Vinci’ye aittir.'},
    {d:'hard',c:'Bilim',t:'Periyodik tabloda Au hangi elementi temsil eder?',o:['Gümüş','Altın','Bakır','Alüminyum'],v:1,x:'Au, Latince aurum adından gelir.'},
    {d:'easy',c:'Spor',t:'Teniste sıfır puan hangi kelimeyle ifade edilir?',o:['Love','Nil','Zero','Blank'],v:0,x:'Teniste sıfır puan love olarak söylenir.'}
  ],
  LIAR: [
    {d:'easy',c:'Bilim',t:'Hangisi yanlıştır?',o:['Dünya Güneş’in etrafında dolanır','Ay Dünya’nın doğal uydusudur','Güneş bir gezegendir','Mars bir gezegendir'],v:2,x:'Güneş bir yıldızdır.'},
    {d:'medium',c:'Coğrafya',t:'Hangisi yanlıştır?',o:['Nil Afrika’dadır','Amazon Güney Amerika’dadır','Tuna Avrupa’dan geçer','Ren Nehri Asya’dadır'],v:3,x:'Ren Nehri Avrupa’dadır.'},
    {d:'medium',c:'Doğa',t:'Hangisi yanlıştır?',o:['Yarasa memelidir','Penguen kuştur','Kurbağalar amfibidir','Yunuslar solungaçla nefes alır'],v:3,x:'Yunuslar akciğerleriyle nefes alır.'}
  ],
  EMOJI: [
    {d:'easy',c:'Film',t:'🧊🚢💔🌊',a:['titanik','titanic'],x:'Titanik'},
    {d:'medium',c:'Film',t:'🕷️🧑‍🎓🗽',a:['örümcek adam','spider man','spiderman'],x:'Örümcek Adam'},
    {d:'easy',c:'Masal',t:'👠🎃🕛',a:['külkedisi','cinderella'],x:'Külkedisi'},
    {d:'medium',c:'Dizi',t:'🧪👨‍🔬💵',a:['breaking bad'],x:'Breaking Bad'}
  ],
  WYR: [
    {d:'easy',c:'Hayal',t:'Hangisini seçerdin?',o:['Bir yıl boyunca ücretsiz tatil','Bir yıl boyunca ücretsiz yemek'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'},
    {d:'medium',c:'Günlük',t:'Hangisini seçerdin?',o:['Her dili konuşabilmek','Her enstrümanı çalabilmek'],v:null,x:'Arkadaşlarının tercihini tahmin et.'},
    {d:'medium',c:'Eğlence',t:'Hangisini seçerdin?',o:['Geçmişe bir kez gitmek','Geleceğe bir kez gitmek'],v:null,x:'Çoğunluğun seçimi puan getirir.'}
  ],
  ML: [
    {d:'easy',c:'Grup',t:'Odada kim daha olası: Tatilde planı son dakika değiştiren?',o:[],v:null,x:'Arkadaşlarını oyla.'},
    {d:'easy',c:'Grup',t:'Odada kim daha olası: Bir yarışmada heyecandan bildiğini unutan?',o:[],v:null,x:'Arkadaşlarını oyla.'},
    {d:'medium',c:'Grup',t:'Odada kim daha olası: Bir günlüğüne ünlü olsa en çok şaşıran?',o:[],v:null,x:'Arkadaşlarını oyla.'}
  ],
  CONNECTIONS: [
    {d:'easy',c:'Günlük yaşam',w:['Fırça','Diş','Macun','Banyo'],a:['diş temizliği','diş fırçalamak','banyo rutini']},
    {d:'medium',c:'Doğa',w:['Kök','Gövde','Dal','Yaprak'],a:['ağacın bölümleri','bitki parçaları','bitki yapısı']},
    {d:'medium',c:'Teknoloji',w:['Ekran','Klavye','Fare','İşlemci'],a:['bilgisayar parçaları','bilgisayar donanımı']}
  ],
  BLUFF: [
    {q:'“Kuş uçuşu” ifadesi neyi anlatır?',a:'Yüksekten ve geniş bir alanı görecek biçimde',fake:['Çok hızlı koşmayı','Bir kuşun göç etmesini','Rastgele yön değiştirmeyi'],c:'Deyimler'},
    {q:'“Sürdürülebilirlik” en genel anlamıyla neyi amaçlar?',a:'Bugünün ihtiyaçlarını gelecek nesillerin imkânlarını azaltmadan karşılamayı',fake:['Üretimi tamamen durdurmayı','Yalnızca geri dönüşüm yapmayı','Enerji kullanımını sınırsız artırmayı'],c:'Genel kültür'},
    {q:'“Mürekkep yalamış” sözü kimin için kullanılır?',a:'Eğitim görmüş, bilgili kişi',fake:['Resim yapmayı seven kişi','Çok hızlı yazan kişi','Kitap basan kişi'],c:'Deyimler'}
  ],
  SURVEYS: [
    {q:'Bir arkadaş buluşmasında en çok ne yapılır?',o:[['Sohbet etmek',35],['Bir şeyler yemek',28],['Oyun oynamak',18],['Film veya dizi izlemek',12],['Gezmek',7]]},
    {q:'Bir süper güce sahip olsan hangisini seçerdin?',o:[['Uçmak',32],['Işınlanmak',30],['Görünmez olmak',17],['Zihin okumak',12],['Zamanı durdurmak',9]]},
    {q:'Bir evde en çok hangi alan kullanılır?',o:[['Mutfak',30],['Salon',29],['Yatak odası',22],['Banyo',12],['Balkon',7]]}
  ],
  BIGGER: [
    {c:'Coğrafya',a:'Afrika',b:'Avrupa',metric:'Yüz ölçümü',v:0,x:'Afrika kıtasının yüz ölçümü Avrupa’dan büyüktür.'},
    {c:'Bilim',a:'Jüpiter',b:'Dünya',metric:'Çap',v:0,x:'Jüpiter’in çapı Dünya’nın çapından çok daha büyüktür.'},
    {c:'Hayvanlar',a:'Mavi balina',b:'Afrika fili',metric:'Ağırlık',v:0,x:'Mavi balina bilinen en büyük hayvandır.'}
  ],
  WORDS: {
    easy:['Pencere','Defter','Mandalina','Bisiklet','Kırlangıç','Yastık','Fener','Çilek','Merdiven','Bulut'],
    medium:['Meridyen','Pusula','Kütüphane','Mürekkep','Gezegen','Serüven','Mikroskop','Kıvılcım','Sarmal','Kestane'],
    hard:['Mütemadiyen','Müşkülpesent','Muvaffakiyet','Müktesebat','Müteşebbis','İstihza','Müphem','Mütereddit']
  }
};
