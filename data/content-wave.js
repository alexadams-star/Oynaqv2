'use strict';
module.exports = {
 TF:[
 {d:'easy',c:'Bilim',t:'Arılar çiçeklerden nektar toplar.',v:true,x:'Nektar, arıların bal üretiminde kullandığı temel hammaddedir.'},
 {d:'medium',c:'Coğrafya',t:'Ekvator çizgisi Brezilya’dan geçer.',v:true,x:'Ekvator Brezilya’nın kuzeyinden geçer.'},
 {d:'medium',c:'Teknoloji',t:'Bluetooth bağlantısı için her zaman internet gerekir.',v:false,x:'Bluetooth kısa mesafeli kablosuz bağlantıdır; internet şart değildir.'},
 {d:'hard',c:'Astronomi',t:'Jüpiter’in bilinen büyük uydularından biri Europa’dır.',v:true,x:'Europa, Jüpiter’in Galilei uydularındandır.'},
 {d:'easy',c:'Doğa',t:'Yunuslar balık değil, memelidir.',v:true,x:'Yunuslar akciğerleriyle solunum yapar.'}],
 CLOSEST:[
 {d:'easy',c:'Coğrafya',t:'Türkiye’nin kaç ili vardır?',v:81,u:'il',x:'Türkiye’nin 81 ili bulunur.'},
 {d:'medium',c:'Uzay',t:'Işık Güneş’ten Dünya’ya yaklaşık kaç dakikada ulaşır?',v:8.3,u:'dakika',x:'Yaklaşık 8 dakika 20 saniye.'},
 {d:'medium',c:'Spor',t:'Bir voleybol takımının sahada aynı anda kaç oyuncusu bulunur?',v:6,u:'oyuncu',x:'Takım sahada altı oyuncuyla yer alır.'},
 {d:'hard',c:'Bilim',t:'İnsan vücudundaki en büyük kemik yaklaşık kaç cm uzunluğundadır?',v:50,u:'cm',x:'Uyluk kemiği yetişkinlerde yaklaşık 45–50 cm olabilir.'}],
 QUIZ:[
 {d:'easy',c:'Coğrafya',t:'Portekiz’in başkenti hangisidir?',o:['Porto','Lizbon','Madrid','Faro'],v:1,x:'Portekiz’in başkenti Lizbon’dur.'},
 {d:'easy',c:'Bilim',t:'Bitkiler fotosentez için temel olarak hangi gazı alır?',o:['Oksijen','Azot','Karbondioksit','Helyum'],v:2,x:'Fotosentezde karbondioksit kullanılır.'},
 {d:'medium',c:'Sinema',t:'“Spirited Away” filmini hangi yönetmen yaptı?',o:['Hayao Miyazaki','Makoto Shinkai','Satoshi Kon','Mamoru Hosoda'],v:0,x:'Filmin yönetmeni Hayao Miyazaki’dir.'},
 {d:'medium',c:'Edebiyat',t:'“Suç ve Ceza” romanının yazarı kimdir?',o:['Tolstoy','Dostoyevski','Çehov','Gogol'],v:1,x:'Roman Fyodor Dostoyevski tarafından yazılmıştır.'},
 {d:'hard',c:'Tarih',t:'Berlin Duvarı hangi yıl yıkıldı?',o:['1987','1989','1991','1993'],v:1,x:'Berlin Duvarı 1989’da yıkıldı.'}],
 LIAR:[
 {d:'easy',c:'Hayvanlar',t:'Hangisi yanlıştır?',o:['Yarasalar memelidir.','Köpekbalıkları balıktır.','Penguenler kuştur.','Yunuslar solungaçla nefes alır.'],v:3,x:'Yunuslar akciğerleriyle nefes alır.'},
 {d:'medium',c:'Coğrafya',t:'Hangisi yanlıştır?',o:['İsveç’in başkenti Stockholm’dür.','Peru Güney Amerika’dadır.','Nepal’in denize kıyısı vardır.','Fas Afrika’dadır.'],v:2,x:'Nepal denize kıyısı olmayan bir ülkedir.'},
 {d:'hard',c:'Bilim',t:'Hangisi yanlıştır?',o:['Elektron negatif yüklüdür.','Proton pozitif yüklüdür.','Nötron elektriksel olarak nötrdür.','Atom çekirdeğinde elektron bulunur.'],v:3,x:'Atom çekirdeğinde proton ve nötron bulunur.'}],
 EMOJI:[
 {d:'easy',c:'Film',t:'🧊👸❄️',a:['karlar ülkesi','frozen'],x:'Karlar Ülkesi (Frozen)'},
 {d:'medium',c:'Film',t:'🦖🏝️🚙',a:['jurassic park','jurasik park'],x:'Jurassic Park'},
 {d:'medium',c:'Deyim',t:'🐈👅',a:['dilini kedi kapmak','dili tutulmak'],x:'Dili tutulmak'},
 {d:'hard',c:'Film',t:'🪄⚡🏰',a:['harry potter','harry potter ve felsefe tasi','harry potter ve felsefe taşı'],x:'Harry Potter'}],
 WYR:[
 {d:'easy',c:'Günlük',t:'Birini seç: Her gün ücretsiz kahve mi, ücretsiz tatlı mı?',o:['Ücretsiz kahve','Ücretsiz tatlı'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'},
 {d:'medium',c:'Fantastik',t:'Hangisini isterdin?',o:['Görünmez olmak','Uçabilmek'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'}],
 ML:[
 {d:'easy',c:'Grup',t:'Odada kim daha olası: Herkesi güldürmek?',o:[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'medium',c:'Grup',t:'Odada kim daha olası: Tatilde kaybolup yeni yer keşfetmek?',o:[],v:null,x:'Arkadaşlarını oylayın.'}],
 IMPOSTER:[
 {d:'easy',c:'Meyve',common:'Elma',imposter:'Armut'},
 {d:'medium',c:'Ulaşım',common:'Tren',imposter:'Uçak'},
 {d:'hard',c:'Bilim',common:'Atom',imposter:'Molekül'}],
 MUSIC:[
 ['Kuzu Kuzu','Tarkan','Türkçe Pop',2001],['Yandım','Sezen Aksu','Türkçe Pop',1996],['Dünyanın Sonuna Doğmuşum','Manga','Rock',2009],['Bir Kadın Çizeceksin',' maNga','Rock',2004],['Aşkın Olayım','Simge','Türkçe Pop',2018],['İsyan','Halil Sezai','Türkçe Slow',2011],['Neredesin Sen','Neşet Ertaş','Türk Halk Müziği',1970],['Gesi Bağları','Selda Bağcan','Türk Halk Müziği',1970],['Take On Me','a-ha','Yabancı Pop',1985],['Yellow','Coldplay','Rock',2000],['Bad Romance','Lady Gaga','Yabancı Pop',2009],['Lose Yourself','Eminem','Yabancı Rap',2002],['Smells Like Teen Spirit','Nirvana','Rock',1991],['Viva La Vida','Coldplay','Rock',2008],['Rolling in the Deep','Adele','Yabancı Pop',2010],['Levitating','Dua Lipa','Yabancı Pop',2020],['Hips Don’t Lie','Shakira','Yabancı Pop',2006],['Billie Jean','Michael Jackson','Yabancı Pop',1982],['Dönence','Barış Manço','Rock',1981],['Sarı Çizmeli Mehmet Ağa','Barış Manço','Rock',1979]
 ].map((r,i)=>({id:`wave_song_${i+1}`,title:r[0].trim(),artist:r[1].trim(),lang:'tr',genres:[r[2],'Karışık'],year:r[3],d:i%3===0?'easy':i%3===1?'medium':'hard',pop:'high'})),
 FILM:[
 ['Coco',2017,'Pixar','Animasyon'],['Ratatouille',2007,'Pixar','Animasyon'],['Up',2009,'Pixar','Animasyon'],['Finding Nemo',2003,'Pixar','Animasyon'],['Shrek',2001,'Animasyon','Komedi'],['The Incredibles',2004,'Pixar','Aksiyon'],['Guardians of the Galaxy',2014,'Marvel','Aksiyon'],['Black Panther',2018,'Marvel','Aksiyon'],['Doctor Strange',2016,'Marvel','Fantastik'],['Spider-Man: Into the Spider-Verse',2018,'Marvel','Animasyon'],['The Truman Show',1998,'Hollywood','Dram'],['The Grand Budapest Hotel',2014,'Hollywood','Komedi']
 ].map((r,i)=>({id:`wave_film_${i+1}`,title:r[0],en:r[0],year:r[1],region:'hollywood',categories:['Hollywood',r[2],r[3]],series:r[2]==='Marvel'?'Marvel Sinematik Evreni':'',d:i<5?'easy':'medium',pop:'high',answers:[r[0].toLocaleLowerCase('tr-TR')]})),
 WORDS:{easy:['fincan','uçurtma','kiraz','yastık','sandalye','pencere','liman','şemsiye'],medium:['gözlem','dayanışma','serüven','meraklı','yansıma','sorumluluk'],hard:['mütemadi','mütefekkir','istikrar','müteşekkir']},
 CONNECTIONS:[{d:'easy',c:'Seyahat',w:['Pasaport','Bavul','Uçak','Havalimanı'],a:['seyahat hazırlığı','hava yolculuğu']},{d:'medium',c:'Müzik',w:['Nota','Ritim','Melodi','Armoni'],a:['müzik öğeleri','müzikal kavramlar']}],
 BLUFF:[{q:'“Senkron” ne demektir?',a:'Eş zamanlı',fake:['Ters yönde hareket eden','Rastgele sıralı','Yalnızca yazılı olan'],c:'Dil ve kültür'},{q:'“Arkeoloji” neyi inceler?',a:'Geçmiş toplumların maddi kalıntılarını',fake:['Gelecekteki iklimi','Canlıların davranışlarını','Yıldızların parlaklığını'],c:'Tarih'}],
 SURVEYS:[{q:'Arkadaş grubunda hangi etkinlik daha çok tercih edilir?',o:[['Evde oyun gecesi',32],['Dışarıda yemek',28],['Karaoke',18],['Doğa gezisi',14],['Film gecesi',8]]},{q:'Bir süper güç seçsen hangisi?',o:[['Işınlanma',35],['Zamanı durdurma',27],['Uçma',22],['Görünmezlik',16]]}],
 BIGGER:[{c:'Coğrafya',a:'Afrika',b:'Avustralya',metric:'Yüz ölçümü',v:0,x:'Afrika, Avustralya’dan çok daha geniştir.'},{c:'Bilim',a:'Bir litre su',b:'Bir litre yağ',metric:'Hacim',v:2,x:'İkisi de bir litredir; hacimleri eşittir.'}]
};
