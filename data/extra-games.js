'use strict';
const ANIMATION = [
 {id:'ani01',t:'SüngerBob KarePantolon karakterlerinden hangisi deniz yıldızıdır?',o:['Patrick','Squidward','Mr. Krabs','Sandy'],v:0,c:'SüngerBob'},
 {id:'ani02',t:'Shrek serisindeki konuşkan eşeğin en yakın arkadaşı kimdir?',o:['Fiona','Shrek','Çizmeli Kedi','Pinokyo'],v:1,c:'Shrek'},
 {id:'ani03',t:'Oyuncak Hikâyesi’nde kovboy oyuncağının adı nedir?',o:['Buzz','Woody','Rex','Andy'],v:1,c:'Pixar'},
 {id:'ani04',t:'Buz Devri’nde meşe palamudunun peşindeki sincap benzeri karakter kimdir?',o:['Manny','Diego','Sid','Scrat'],v:3,c:'Buz Devri'},
 {id:'ani05',t:'Adventure Time’da Finn’in en yakın arkadaşı hangi karakterdir?',o:['Jake','Marceline','BMO','Prenses Balon'],v:0,c:'Adventure Time'},
 {id:'ani06',t:'Avatar: Son Hava Bükücü’de Aang hangi elementin bükücüsüdür?',o:['Ateş','Toprak','Hava','Su'],v:2,c:'Avatar'},
 {id:'ani07',t:'Pokemon’da Ash’in ikonik elektrik türü Pokemon’u hangisidir?',o:['Charmander','Pikachu','Eevee','Bulbasaur'],v:1,c:'Pokemon'},
 {id:'ani08',t:'Aslan Kral’da Simba’nın babasının adı nedir?',o:['Scar','Timon','Mufasa','Rafiki'],v:2,c:'Aslan Kral'},
 {id:'ani09',t:'Kral Şakir’in en yakın arkadaşı hangi karakterdir?',o:['Remzi','Necati','Canan','Kadro'],v:1,c:'Kral Şakir'},
 {id:'ani10',t:'Tom ve Jerry’de sürekli kovalanan küçük hayvan hangisidir?',o:['Fare','Kedi','Köpek','Kuş'],v:0,c:'Tom ve Jerry'},
 {id:'ani11',t:'Ejderhanı Nasıl Eğitirsin’de Hıçkıdık’ın ejderhasının adı nedir?',o:['Fırtınayürek','Dişsiz','Kanca','Gece Öfkesi'],v:1,c:'DreamWorks'},
 {id:'ani12',t:'Rafadan Tayfa’da ana karakterlerden biri hangisidir?',o:['Akın','Sevimli','Hayri','Mahalle'],v:0,c:'Rafadan Tayfa'},
 {id:'ani13',t:'Steven Universe’de ana karakterin adı nedir?',o:['Greg','Steven','Connie','Lars'],v:1,c:'Steven Universe'},
 {id:'ani14',t:'Kung Fu Panda’da Po hangi hayvandır?',o:['Kaplan','Panda','Maymun','Turna'],v:1,c:'Kung Fu Panda'},
 {id:'ani15',t:'Kayıp Balık Nemo’da Nemo hangi tür balıktır?',o:['Palyaço balığı','Kılıç balığı','Japon balığı','Balon balığı'],v:0,c:'Pixar'},
 {id:'ani16',t:'Mavi’nin İpuçları’ndaki Mavi hangi hayvandır?',o:['Köpek','Kedi','Tavşan','Tilki'],v:0,c:'Mavi’nin İpuçları'},
 {id:'ani17',t:'Pepee’nin küçük kardeşinin adı nedir?',o:['Şila','Bebee','Zuzu','Dede'],v:1,c:'Pepee'},
 {id:'ani18',t:'Winx Club’da Bloom’un temel peri gücü hangi elementle ilişkilidir?',o:['Ateş','Su','Toprak','Hava'],v:0,c:'Winx Club'},
 {id:'ani19',t:'Miraculous: Uğur Böceği ve Kara Kedi’de Uğur Böceği’nin gerçek adı nedir?',o:['Marinette','Alya','Chloé','Kagami'],v:0,c:'Miraculous'},
 {id:'ani20',t:'Regular Show’da Mordecai hangi hayvandır?',o:['Rakûn','Mavi alakarga','Geyik','Penguen'],v:1,c:'Regular Show'}
];
const RECORDS = [
 {id:'rec01',t:'Bir insanın tek bir uzay görevinde kesintisiz kaldığı en uzun süre yaklaşık kaç gündür?',o:['180 gün','250 gün','437 gün','600 gün'],v:2,x:'Valeri Polyakov, Mir uzay istasyonunda yaklaşık 437 gün süren tek bir görev yaptı.',c:'Uzay'},
 {id:'rec02',t:'Dünyanın en uzun bilinen evcil kedisi hangi türdendi?',o:['Maine Coon','Siyam','Van kedisi','British Shorthair'],v:0,x:'Maine Coon kedileri iri yapılarıyla bilinir.',c:'Hayvanlar'},
 {id:'rec03',t:'En yüksek hız rekoruyla bilinen kara hayvanı hangisidir?',o:['Aslan','Çita','Antilop','At'],v:1,x:'Çita kısa mesafede olağanüstü hızlanabilir.',c:'Hayvanlar'},
 {id:'rec04',t:'Dünyanın en büyük çölü hangisidir?',o:['Sahra','Gobi','Antarktika','Arabistan'],v:2,x:'Çöller yalnızca sıcak bölgelerden oluşmaz; Antarktika kutup çölüdür.',c:'Coğrafya'},
 {id:'rec05',t:'En uzun süre yaşayan omurgalılar arasında öne çıkan hayvan hangisidir?',o:['Grönland köpekbalığı','Fil','Galapagos kaplumbağası','Mavi balina'],v:0,x:'Grönland köpekbalığının yaşam süresi yüzyıllarla ölçülebilir.',c:'Hayvanlar'},
 {id:'rec06',t:'Dünyanın en yüksek şelalesi hangisidir?',o:['Niagara','Angel Şelalesi','İguazu','Victoria'],v:1,x:'Angel Şelalesi Venezuela’dadır.',c:'Coğrafya'},
 {id:'rec07',t:'En büyük okyanus hangisidir?',o:['Atlas','Hint','Arktik','Pasifik'],v:3,x:'Pasifik Okyanusu yüzölçümü bakımından en büyüğüdür.',c:'Coğrafya'},
 {id:'rec08',t:'Bilinen en büyük hayvan hangisidir?',o:['Afrika fili','Mavi balina','Megalodon','Dev kalamar'],v:1,x:'Mavi balina, yaşamış en büyük hayvan olarak kabul edilir.',c:'Hayvanlar'},
 {id:'rec09',t:'Dünyanın en uzun kara hayvanı hangisidir?',o:['Deve','Zürafa','Fil','Devekuşu'],v:1,x:'Zürafanın boyu 5 metrenin üzerine çıkabilir.',c:'Hayvanlar'},
 {id:'rec10',t:'En fazla resmi dili olan ülkelerden biri hangisidir?',o:['İsviçre','Bolivya','Japonya','İzlanda'],v:1,x:'Bolivya’nın çok sayıda anayasal olarak tanınan dili vardır.',c:'İlginç bilgiler'},
 {id:'rec11',t:'Dünyanın en derin okyanus noktası hangi çukurdadır?',o:['Java Çukuru','Tonga Çukuru','Mariana Çukuru','Porto Riko Çukuru'],v:2,x:'Challenger Deep, Mariana Çukuru’ndadır.',c:'Coğrafya'},
 {id:'rec12',t:'En uzun süre kesintisiz yayımlanan çizgi dizilerden biri hangisidir?',o:['Simpsonlar','Avatar','Rick and Morty','Futurama'],v:0,x:'Simpsonlar 1989’dan beri yayımlanıyor.',c:'Eğlence'},
 {id:'rec13',t:'Dünyanın en büyük adası hangisidir?',o:['Madagaskar','Grönland','Borneo','Yeni Gine'],v:1,x:'Kıtalar ada sayılmadığında Grönland dünyanın en büyük adasıdır.',c:'Coğrafya'},
 {id:'rec14',t:'Dünyanın en yüksek dağı deniz seviyesinden ölçüldüğünde hangisidir?',o:['K2','Everest','Kangchenjunga','Lhotse'],v:1,x:'Everest’in yüksekliği yaklaşık 8.849 metredir.',c:'Coğrafya'},
 {id:'rec15',t:'Saat dilimi sayısı bakımından dünyada en fazla saat dilimine sahip ülke hangisidir?',o:['Rusya','ABD','Fransa','Çin'],v:2,x:'Denizaşırı toprakları nedeniyle Fransa’nın çok sayıda saat dilimi vardır.',c:'İlginç bilgiler'},
 {id:'rec16',t:'En büyük kara etoburlarından biri olan kutup ayısı hangi bölgede yaşar?',o:['Antarktika','Arktik','Sahra','Amazon'],v:1,x:'Kutup ayıları Arktik çevresinde yaşar.',c:'Hayvanlar'},
 {id:'rec17',t:'Dünyanın en büyük mercan resifi sistemi hangisidir?',o:['Belize Resifi','Büyük Set Resifi','Kızıldeniz Resifi','Florida Resifi'],v:1,x:'Büyük Set Resifi Avustralya’nın kuzeydoğu kıyısındadır.',c:'Coğrafya'},
 {id:'rec18',t:'Dünya üzerindeki en büyük aktif yanardağ kütlesi hangisidir?',o:['Etna','Mauna Loa','Fuji','Vezüv'],v:1,x:'Mauna Loa Hawaii’dedir.',c:'Coğrafya'},
 {id:'rec19',t:'En büyük yaşayan penguen türü hangisidir?',o:['Kral penguen','İmparator penguen','Adelie pengueni','Gentoo pengueni'],v:1,x:'İmparator penguen en uzun ve en ağır yaşayan penguen türüdür.',c:'Hayvanlar'},
 {id:'rec20',t:'Dünyanın en büyük yarımadası hangisidir?',o:['Hindistan Yarımadası','İber Yarımadası','Arap Yarımadası','İskandinav Yarımadası'],v:2,x:'Arap Yarımadası yüzölçümü bakımından en büyük yarımadadır.',c:'Coğrafya'}
];

ANIMATION.push(
 {id:'ani21',t:'Ratatuy filminde Remy hangi hayvandır?',o:['Fare','Sincap','Kedi','Köstebek'],v:0,c:'Pixar'},
 {id:'ani22',t:'Ejderha Savaşçı Po’nun ustasının adı nedir?',o:['Shifu','Oogway','Tai Lung','Kai'],v:0,c:'Kung Fu Panda'},
 {id:'ani23',t:'SüngerBob hangi şehirde yaşar?',o:['Bikini Kasabası','Denizaltı Şehri','Atlantis','Mercan Adası'],v:0,c:'SüngerBob'},
 {id:'ani24',t:'Coco filminde Miguel’in hayali nedir?',o:['Futbolcu olmak','Müzisyen olmak','Astronot olmak','Aşçı olmak'],v:1,c:'Pixar'},
 {id:'ani25',t:'Pijamaskeliler’de kedi çocuk karakterinin adı nedir?',o:['Kertenkele','Kedi Çocuk','Baykuş Kız','Gece Ninja'],v:1,c:'Pijamaskeliler'}
);
RECORDS.push(
 {id:'rec21',t:'Güneş Sistemi’nin en büyük gezegeni hangisidir?',o:['Satürn','Jüpiter','Neptün','Uranüs'],v:1,x:'Jüpiter, çap ve kütle bakımından Güneş Sistemi’nin en büyük gezegenidir.',c:'Astronomi'},
 {id:'rec22',t:'Dünyanın en büyük sıcak çölü hangisidir?',o:['Gobi','Sahra','Kalahari','Arabistan'],v:1,x:'Sahra, dünyanın en büyük sıcak çölüdür.',c:'Coğrafya'},
 {id:'rec23',t:'İnsan vücudundaki en büyük organ hangisidir?',o:['Karaciğer','Deri','Akciğer','Kalp'],v:1,x:'Deri, vücudun en büyük organıdır.',c:'İnsan Vücudu'},
 {id:'rec24',t:'Olimpiyat halkalarının sayısı kaçtır?',o:['4','5','6','7'],v:1,x:'Olimpiyat simgesinde beş halka bulunur.',c:'Spor'},
 {id:'rec25',t:'Dünya’nın doğal uydusu hangisidir?',o:['Titan','Ay','Europa','Phobos'],v:1,x:'Ay, Dünya’nın doğal uydusudur.',c:'Astronomi'}
);

module.exports = { ANIMATION, RECORDS };
