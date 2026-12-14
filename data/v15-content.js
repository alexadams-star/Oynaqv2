'use strict';

module.exports = {
  TF: [
    {d:'easy',c:'Bilim',t:'Balinalar balık değil, memelidir.',v:true,x:'Akciğerleriyle nefes alırlar ve yavrularını sütle beslerler.'},
    {d:'easy',c:'Coğrafya',t:'Avustralya aynı zamanda bir ülkedir ve kıtadır.',v:true,x:'Avustralya hem ülke hem kıta olarak anılır.'},
    {d:'medium',c:'Uzay',t:'Güneş ışığının Dünya’ya ulaşması yaklaşık 8 dakika sürer.',v:true,x:'Işık yaklaşık 150 milyon kilometre yol alır.'},
    {d:'medium',c:'Bilim',t:'Ses, boşlukta yayılabilir.',v:false,x:'Sesin yayılması için maddesel bir ortama ihtiyaç vardır.'},
    {d:'medium',c:'Doğa',t:'Bambu, bazı türlerinde günde yaklaşık bir metre uzayabilir.',v:true,x:'Bazı bambu türleri çok hızlı büyür.'},
    {d:'hard',c:'Tarih',t:'Oxford Üniversitesi, Aztek İmparatorluğu kurulmadan önce eğitim veriyordu.',v:true,x:'Oxford’da öğretim 11. yüzyılda başlamıştı.'},
    {d:'hard',c:'Bilim',t:'Venüs kendi ekseni etrafında çoğu gezegenin ters yönünde döner.',v:true,x:'Venüs’ün dönüşü geriye dönük (retrograd) kabul edilir.'},
    {d:'easy',c:'Hayvanlar',t:'Koalalar ayı türüdür.',v:false,x:'Koalalar keseli memelilerdir; ayı değildir.'}
  ],
  QUIZ: [
    {d:'easy',c:'Coğrafya',t:'Dünyanın en büyük okyanusu hangisidir?',o:['Atlas Okyanusu','Hint Okyanusu','Pasifik Okyanusu','Arktik Okyanusu'],v:2,x:'Pasifik Okyanusu yüzölçümü bakımından en büyüğüdür.'},
    {d:'easy',c:'Bilim',t:'Bitkiler fotosentez sırasında temel olarak hangi gazı alır?',o:['Oksijen','Karbondioksit','Azot','Hidrojen'],v:1,x:'Bitkiler fotosentezde karbondioksit kullanır.'},
    {d:'medium',c:'Sinema',t:'Harry Potter serisinde Hogwarts hangi ülkededir?',o:['İrlanda','İskoçya','İngiltere','Galler'],v:1,x:'Hogwarts, İskoçya’da konumlandırılmış kurgusal bir okuldur.'},
    {d:'medium',c:'Spor',t:'Bir basketbol takımında sahada aynı anda kaç oyuncu bulunur?',o:['4','5','6','7'],v:1,x:'Basketbolda her takım sahada beş oyuncuyla yer alır.'},
    {d:'medium',c:'Tarih',t:'İlk modern Olimpiyat Oyunları hangi şehirde düzenlendi?',o:['Paris','Roma','Atina','Londra'],v:2,x:'İlk modern Olimpiyatlar 1896’da Atina’da yapıldı.'},
    {d:'hard',c:'Bilim',t:'Periyodik tabloda atom numarası 6 olan element hangisidir?',o:['Oksijen','Karbon','Azot','Bor'],v:1,x:'Karbonun atom numarası 6’dır.'},
    {d:'hard',c:'Edebiyat',t:'“Kürk Mantolu Madonna” romanının yazarı kimdir?',o:['Sabahattin Ali','Orhan Kemal','Yaşar Kemal','Peyami Safa'],v:0,x:'Roman Sabahattin Ali tarafından yazılmıştır.'},
    {d:'easy',c:'Genel Kültür',t:'Bir üçgenin iç açılarının toplamı kaç derecedir?',o:['90','180','270','360'],v:1,x:'Öklid geometrisinde üçgenin iç açıları toplamı 180 derecedir.'}
  ],
  LIAR: [
    {d:'easy',c:'Coğrafya',t:'Hangisi yanlıştır?',o:['Nil bir nehirdir','Everest Himalayalar’dadır','Sahra bir çöldür','Madagaskar Avrupa’dadır'],v:3,x:'Madagaskar, Afrika’nın doğusunda bir ada ülkesidir.'},
    {d:'medium',c:'Bilim',t:'Hangisi yanlıştır?',o:['DNA kalıtsal bilgi taşır','Işık sesten hızlıdır','Jüpiter bir yıldızdır','Su iki hidrojen içerir'],v:2,x:'Jüpiter bir gaz devidir; yıldız değildir.'},
    {d:'medium',c:'Sanat',t:'Hangisi yanlıştır?',o:['Mona Lisa Leonardo da Vinci’nindir','Guernica Picasso’nundur','Yıldızlı Gece Van Gogh’undur','Düşünen Adam Monet’nindir'],v:3,x:'Düşünen Adam heykeli Auguste Rodin’e aittir.'},
    {d:'hard',c:'Tarih',t:'Hangisi yanlıştır?',o:['Berlin Duvarı 1989’da yıkıldı','Roma İmparatorluğu’nun başkenti Roma’ydı','Rönesans İtalya’da başladı','Fransız Devrimi 1917’de başladı'],v:3,x:'Fransız Devrimi 1789’da başladı.'}
  ],
  EMOJI: [
    {d:'easy',c:'Film',t:'🦖🏝️🚙',a:['Jurassic Park','Jurassic Park: Dinozor'],x:'Jurassic Park'},
    {d:'easy',c:'Film',t:'🐠🔍🌊',a:['Kayıp Balık Nemo','Finding Nemo','Nemo'],x:'Kayıp Balık Nemo'},
    {d:'easy',c:'Dizi',t:'👑🐉⚔️',a:['Game of Thrones','Taht Oyunları'],x:'Game of Thrones'},
    {d:'easy',c:'Masal',t:'👠🎃🏰',a:['Külkedisi','Cinderella'],x:'Külkedisi'},
    {d:'easy',c:'Film',t:'🤖🚗👽',a:['Transformers'],x:'Transformers'},
    {d:'medium',c:'Film',t:'🧑‍🚀🌽🪐⏳',a:['Interstellar','Yıldızlararası'],x:'Interstellar'},
    {d:'medium',c:'Film',t:'🧠💤🏙️🌀',a:['Inception','Başlangıç'],x:'Inception'},
    {d:'medium',c:'Dizi',t:'🧟‍♂️🚶‍♂️🌎',a:['The Walking Dead'],x:'The Walking Dead'},
    {d:'medium',c:'Film',t:'🐼🥋🍜',a:['Kung Fu Panda'],x:'Kung Fu Panda'},
    {d:'medium',c:'Oyun',t:'⛏️🧱🌳',a:['Minecraft'],x:'Minecraft'},
    {d:'medium',c:'Film',t:'🕷️🕸️🏙️',a:['Örümcek Adam','Spider-Man'],x:'Örümcek Adam'},
    {d:'medium',c:'Dizi',t:'👨‍🍳🧪💎',a:['Breaking Bad'],x:'Breaking Bad'},
    {d:'hard',c:'Film',t:'🧛‍♂️🩸🏰🌙',a:['Drakula','Dracula'],x:'Drakula'},
    {d:'hard',c:'Film',t:'🎩🐇🕰️🫖',a:['Alice Harikalar Diyarında','Alice in Wonderland'],x:'Alice Harikalar Diyarında'},
    {d:'hard',c:'Film',t:'🧑‍⚖️🔪🚂❄️',a:['Doğu Ekspresinde Cinayet','Murder on the Orient Express'],x:'Doğu Ekspresinde Cinayet'},
    {d:'easy',c:'Günlük',t:'📱🔋⚡',a:['Telefonu şarj etmek','Şarj'],x:'Telefonu şarj etmek'},
    {d:'easy',c:'Hayvanlar',t:'🐝🍯🌼',a:['Arı','Bal arısı'],x:'Arı'},
    {d:'medium',c:'Meslek',t:'👨‍🚒🚒🔥',a:['İtfaiyeci'],x:'İtfaiyeci'},
    {d:'medium',c:'Atasözü',t:'🍎🌳⬇️',a:['Armut dibine düşer'],x:'Armut dibine düşer'},
    {d:'hard',c:'Atasözü',t:'🐓⏰🌅',a:['Erken kalkan yol alır'],x:'Erken kalkan yol alır'}
  ],
  WYR: [
    {d:'easy',c:'Hayal',t:'Hangisini seçerdin?',o:['Bir yıl boyunca istediğin her kitabı okumak','Bir yıl boyunca istediğin her filmi izlemek'],v:null,x:'Seçimini yap; çoğunluk sonucu belirler.'},
    {d:'medium',c:'Süper Güç',t:'Hangisini seçerdin?',o:['Zamanı 10 saniyeliğine durdurmak','Bir günlüğüne geleceği görmek'],v:null,x:'Seçimini yap; çoğunluk sonucu belirler.'},
    {d:'medium',c:'Macera',t:'Hangisini seçerdin?',o:['Dünyanın her yerine ücretsiz seyahat','Her dili akıcı konuşabilmek'],v:null,x:'Seçimini yap; çoğunluk sonucu belirler.'},
    {d:'hard',c:'Hayal',t:'Hangisini seçerdin?',o:['Hayatındaki bir günü yeniden yaşamak','Geleceğinden bir günü önceden görmek'],v:null,x:'Seçimini yap; çoğunluk sonucu belirler.'}
  ],
  ML: [
    {d:'easy',c:'Grup',t:'Odada kim daha olası: Bir gezi için herkesten önce plan yapan?',o:[],v:null,x:'Arkadaşlarını oyla!'},
    {d:'easy',c:'Grup',t:'Odada kim daha olası: Herkesin doğum gününü hatırlayan?',o:[],v:null,x:'Arkadaşlarını oyla!'},
    {d:'medium',c:'Grup',t:'Odada kim daha olası: Bir bilgi yarışmasında beklenmedik şekilde finale kalan?',o:[],v:null,x:'Arkadaşlarını oyla!'},
    {d:'medium',c:'Grup',t:'Odada kim daha olası: Kaybolsa bile yolu kendi bulan?',o:[],v:null,x:'Arkadaşlarını oyla!'}
  ],
  WORDS: {
    easy:['pusula','martı','şemsiye','kestane','merdiven','fener','çınar','limonata'],
    medium:['kütüphane','laboratuvar','serüven','pusulalı','gökyüzü','mürekkep','keşif','sarmal'],
    hard:['mütevazılık','müphemlik','müteferrik','müteakiben','müktesebat','istikamet']
  },
  CONNECTIONS: [
     {d:'easy',c:'Günlük yaşam',w:['Kilit','Anahtar','Kapı','Şifre'],a:['kapıyı açmak','güvenlik','kapı kilidi']},
    {d:'medium',c:'Uzay',w:['Yıldız','Gezegen','Yörünge','Teleskop'],a:['uzay','gök cisimleri','astronomi']},
    {d:'easy',c:'Müzik',w:['Nota','Ritim','Melodi','Armoni'],a:['müzik','müzik yapmak']},
    {d:'easy',c:'Sanat',w:['Fırça','Tuval','Boya','Palet'],a:['resim','resim yapmak']},
    {d:'easy',c:'Doğa',w:['Buz','Kutup','Penguen','Grönland'],a:['soğuk','kutup bölgesi']}
  ],
  BLUFF: [
     {q:'“Petrikor” kelimesi ne anlama gelir?',a:'Yağmurdan sonra topraktan gelen hoş koku',fake:['Eski kitapların kokusu','Deniz kıyısındaki tuzlu rüzgâr','Güneş doğmadan önceki sis'],c:'Kelime bilgisi'},
    {q:'İnsan vücudundaki en büyük kemik hangisidir?',a:'Uyluk kemiği',fake:['Kaval kemiği','Kürek kemiği','Leğen kemiği'],c:'Bilim'},
    {q:'Japonya’nın başkenti neresidir?',a:'Tokyo',fake:['Kyoto','Osaka','Nagoya'],c:'Coğrafya'},
    {q:'Dünyanın en derin okyanus çukuru hangisidir?',a:'Mariana Çukuru',fake:['Tonga Çukuru','Java Çukuru','Puerto Rico Çukuru'],c:'Coğrafya'}
  ],
  BIGGER: [
     {c:'Coğrafya',a:'Everest Dağı',b:'K2 Dağı',metric:'Deniz seviyesinden yükseklik',v:0,x:'Everest yaklaşık 8.849 m, K2 yaklaşık 8.611 m yüksekliğindedir.'},
    {c:'Bilim',a:'Jüpiter',b:'Dünya',metric:'Çap',v:0,x:'Jüpiter’in çapı Dünya’nın çapından çok daha büyüktür.'},
    {c:'Coğrafya',a:'Nil Nehri',b:'Amazon Nehri',metric:'Yaygın kabul gören uzunluk ölçümü',v:0,x:'Nil, yaygın ölçümlerde yaklaşık 6.650 km ile daha uzun kabul edilir; ölçüm yöntemleri tartışmalıdır.'},
    {c:'Uzay',a:'Dünya yılı',b:'Mars yılı',metric:'Gün sayısı',v:1,x:'Dünya yılı 365 gün, Mars yılı yaklaşık 687 Dünya günüdür.'}
  ],
  SURVEYS: [
     {q:'Piknik denince akla ilk gelen şey nedir?',o:[['Mangal',35],['Doğa',25],['Yiyecek',20],['Arkadaşlar',12],['Oyun',8]]},
    {q:'Tatile giderken en çok unutulan eşya nedir?',o:[['Şarj aleti',35],['Diş fırçası',25],['Güneş kremi',20],['Terlik',12],['Kimlik',8]]},
    {q:'Bir süper güç seçilecek olsa en popüler tercih ne olur?',o:[['Uçmak',35],['Görünmezlik',25],['Zihin okumak',20],['Zamanı durdurmak',12],['Işınlanmak',8]]}
  ]
};
