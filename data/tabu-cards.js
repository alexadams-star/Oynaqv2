'use strict';
// Tabu kart havuzu: her kartta 1 ana kelime + 5 yasaklı kelime.
// Biçim: 'Ana Kelime:yasak1,yasak2,yasak3,yasak4,yasak5;...'  (kategori → seviye → kartlar)
const RAW = {
  'Günlük Yaşam': {
    easy: 'Buzdolabı:soğuk,yiyecek,mutfak,dondurucu,elektrik;Yatak:uyumak,yastık,battaniye,oda,gece;Anahtar:kilit,kapı,açmak,cep,ev;Şemsiye:yağmur,ıslanmak,açmak,sap,korumak;Ayna:yansıma,bakmak,yüz,cam,görüntü;Saat:zaman,kol,akrep,yelkovan,duvar;Sabun:köpük,yıkamak,el,banyo,temizlik;Süpürge:toz,temizlik,elektrik,halı,yer',
    medium: 'Mum:ışık,alev,erimek,fitil,pasta;Perde:pencere,güneş,kumaş,açmak,kapatmak;Ütü:kıyafet,buhar,düzeltmek,kırışık,sıcak;Merdiven:basamak,çıkmak,yukarı,asansör,kat;Cüzdan:para,kart,cep,deri,kimlik;Bavul:yolculuk,tatil,eşya,tekerlek,havalimanı;Çekmece:masa,dolap,açmak,eşya,gözü;Paspas:yer,silmek,temizlik,ıslak,kova',
    hard: 'Fermuar:çekmek,ceket,pantolon,çanta,diş;Kapı Zili:çalmak,misafir,ding,ev,düğme;Priz:fiş,elektrik,duvar,takmak,uzatma;Mandal:çamaşır,ip,sıkıştırmak,asmak,plastik;Kolonya:limon,koku,bayram,el,misafir;Termos:sıcak,çay,kapak,içecek,yalıtım;Gözlük:cam,lens,numara,takmak,güneş'
  },
  'Hayvanlar': {
    easy: 'Aslan:orman,kral,yele,kükremek,kedi;Fil:hortum,büyük,gri,Afrika,kulak;Zürafa:boyun,uzun,benekli,Afrika,yaprak;Penguen:buz,Antarktika,siyah,beyaz,yüzmek;Maymun:muz,ağaç,kuyruk,zıplamak,goril;Tavşan:havuç,kulak,zıplamak,Paskalya,tüylü;Kurbağa:gölet,zıplamak,yeşil,vıraklamak,su',
    medium: 'Yunus:deniz,zeki,yüzmek,gösteri,balina;Baykuş:gece,ötmek,kanat,bilge,orman;Timsah:nehir,diş,sürüngen,yeşil,gözyaşı;Kartal:kuş,kanat,avlanmak,yırtıcı,dağ;Deve:çöl,hörgüç,kum,susuz,kervan;Ahtapot:kol,mürekkep,deniz,sekiz,denizanası;Yarasa:gece,mağara,kanat,ters,vampir;Kirpi:diken,küçük,topak,yuvarlanmak,böcek',
    hard: 'Bukalemun:renk,değiştirmek,dil,sürüngen,saklanmak;Pelikan:gaga,torba,balık,büyük,kuş;Salyangoz:kabuk,yavaş,sümük,boynuz,bahçe;Panda:Çin,bambu,siyah,beyaz,ayı;Flamingo:pembe,tek ayak,bacak,kuş,göl;Kanguru:kese,Avustralya,zıplamak,yavru,boks;Hamamböceği:böcek,mutfak,kirli,kahverengi,ilaç;Su Aygırı:Afrika,nehir,büyük,ağız,şişman'
  },
  'Yiyecek ve İçecek': {
    easy: 'Çay:bardak,demlik,sıcak,Rize,şeker;Ekmek:fırın,un,dilim,pişirmek,somun;Simit:susam,halka,çay,fırın,sokak;Mantı:hamur,yoğurt,Kayseri,kıyma,küçük;Baklava:fıstık,şerbet,tatlı,Gaziantep,yufka;Lahmacun:ince,kıyma,limon,maydanoz,fırın;Çikolata:kakao,tatlı,sütlü,bar,Nutella',
    medium: 'Menemen:yumurta,domates,biber,kahvaltı,tava;Kebap:et,şiş,Adana,mangal,ızgara;İskender:döner,yoğurt,Bursa,tereyağı,pide;Sucuk:et,baharat,yumurta,kahvaltı,dilim;Kumpir:patates,Ortaköy,kaşar,garnitür,fırın;Ayran:yoğurt,içecek,tuz,süt,soğuk;Gözleme:yufka,peynir,sac,ince,hamur;Börek:yufka,peynir,kat,fırın,hamur',
    hard: 'Humus:nohut,tahin,meze,Arap,ezme;Tarhana:çorba,kurutmak,yoğurt,kış,ekşi;Salep:kış,sıcak,tarçın,orkide,içecek;Pastırma:et,Kayseri,çemen,kurutmak,dilim;Turşu:ekşi,salatalık,lahana,tuzlu,sirke;Zeytinyağı:Ege,salata,şişe,sızma,yemek;Lokum:şeker,Hacı Bekir,fıstık,kutu,tatlı'
  },
  'Meslekler': {
    easy: 'Doktor:hasta,hastane,tedavi,ilaç,önlük;Polis:suç,hırsız,silah,karakol,üniforma;İtfaiyeci:yangın,su,hortum,kırmızı,kurtarmak;Aşçı:yemek,mutfak,restoran,şef,pişirmek;Pilot:uçak,havalimanı,kokpit,uçmak,kaptan;Berber:saç,makas,tıraş,sakal,koltuk;Şoför:araba,direksiyon,yol,otobüs,sürmek',
    medium: 'Avukat:dava,mahkeme,hukuk,savunma,hakim;Mimar:bina,proje,çizim,inşaat,tasarım;Gazeteci:haber,muhabir,basın,röportaj,mikrofon;Eczacı:ilaç,eczane,reçete,hap,doktor;Elektrikçi:kablo,akım,priz,sigorta,tamir;Terzi:dikiş,kumaş,iğne,elbise,ölçü;Veteriner:hayvan,aşı,kedi,köpek,hasta;Diş Hekimi:çürük,matkap,ağız,tedavi,dolgu',
    hard: 'Arkeolog:kazı,tarih,kalıntı,antik,müze;Tercüman:dil,çeviri,konuşmak,yabancı,toplantı;Kuyumcu:altın,takı,mücevher,yüzük,tezgâh;Muhasebeci:rakam,hesap,vergi,fatura,defter;Psikolog:terapi,ruh,hasta,danışan,analiz;Sigortacı:poliçe,hasar,kaza,prim,şirket;Noter:imza,onay,belge,vekalet,tasdik'
  },
  'Şehirler ve Ülkeler': {
    easy: 'Paris:Eyfel,Fransa,aşk,kule,başkent;Roma:İtalya,Kolezyum,başkent,antik,pizza;Londra:İngiltere,Big Ben,otobüs,Thames,başkent;Antalya:deniz,tatil,Akdeniz,turizm,Konyaaltı;İzmir:Ege,Kordon,Konak,boyoz,deniz;Mısır:piramit,Nil,Kahire,Firavun,deve;Japonya:Tokyo,sushi,Asya,kimono,samuray',
    medium: 'Venedik:kanal,gondol,İtalya,su,karnaval;Kapadokya:balon,peribaca,Nevşehir,vadi,mağara;New York:Amerika,özgürlük heykeli,gökdelen,Manhattan,taksi;Trabzon:Karadeniz,Sümela,hamsi,Uzungöl,horon;Pamukkale:travertin,kaplıca,beyaz,Denizli,havuz;Rio:Brezilya,karnaval,samba,Copacabana,plaj;Berlin:Almanya,duvar,başkent,Brandenburg,Doğu;Dubai:Burj Halifa,çöl,petrol,Emirlik,lüks',
    hard: 'Çanakkale:Truva,Gelibolu,Boğaz,şehitlik,Kilitbahir;Mardin:taş,Dara,Süryani,Artuklu,Güneydoğu;Efes:antik,İzmir,Selçuk,kütüphane,Artemis;Norveç:fiyort,İskandinav,Oslo,balık,kuzey;Hindistan:Delhi,Taç Mahal,baharat,Asya,inek;Avustralya:kanguru,Sidney,kıta,Okyanusya,koala;Meksika:sombrero,taco,Latin,biber,Aztek'
  },
  'Spor': {
    easy: 'Basketbol:pota,top,smaç,NBA,saha;Yüzme:havuz,su,kulaç,mayo,deniz;Voleybol:file,smaç,servis,top,set;Tenis:raket,kort,top,Wimbledon,file;Boks:ring,yumruk,eldiven,nakavt,dövüş;Güreş:minder,yağlı,Kırkpınar,pehlivan,tutmak;Hakem:düdük,maç,faul,kırmızı kart,karar',
    medium: 'Golf:sopa,delik,çim,top,Tiger Woods;Okçuluk:yay,hedef,nişan,gerdirmek,atmak;Eskrim:kılıç,maske,dövüş,beyaz,saplamak;Halter:ağırlık,kaldırmak,kilo,bar,Naim Süleymanoğlu;Kayak:kar,pist,dağ,Uludağ,sürmek;Jimnastik:takla,beam,halka,paralel,akrobasi;Badminton:raket,tüylü,file,Çin,servis;Dart:ok,hedef,tahta,bar,puan',
    hard: 'Ofsayt:hakem,forvet,bayrak,gol,savunma;Penaltı:nokta,kaleci,gol,ceza sahası,vurmak;Kürek:kayık,nehir,takım,tekne,sandal;Triatlon:Ironman,yüzme,koşu,bisiklet,dayanıklılık;Curling:buz,taş,süpürge,Kanada,kızak;Ragbi:oval,top,Yeni Zelanda,takla,rakip;Cirit:at,atlı,sopa,Erzurum,mızrak'
  },
  'Sinema ve Diziler': {
    easy: 'Titanik:gemi,buzdağı,Jack,Rose,batmak;Örümcek Adam:ağ,Marvel,Peter Parker,kahraman,maske;Aslan Kral:Simba,Mufasa,Disney,Afrika,animasyon;Kurtlar Vadisi:Polat Alemdar,mafya,dizi,Memati,Abdülhey;Avengers:Marvel,Thor,Iron Man,Hulk,süper kahraman;Barbie:bebek,pembe,Ken,Mattel,film;Yeşilçam:Türk,sinema,eski,siyah beyaz,film',
    medium: 'Matrix:Neo,kırmızı hap,sanal,Morpheus,gerçeklik;Joker:Batman,Gotham,gülmek,palyaço,Joaquin;Squid Game:Kore,oyun,yeşil ışık,Netflix,hayatta kalma;Recep İvedik:Şahan Gökbakar,komedi,Türk,film,saf;Game of Thrones:ejderha,taht,Jon Snow,Westeros,dizi;Gladyatör:Roma,arena,Russell Crowe,Kolezyum,kılıç;Karayip Korsanları:Jack Sparrow,gemi,hazine,Johnny Depp,deniz;Forrest Gump:koşmak,Tom Hanks,çikolata,Amerika,hayat',
    hard: 'Inception:rüya,Nolan,DiCaprio,topaç,katman;Truman Show:kamera,gerçek,program,Jim Carrey,hayat;Parazit:Kore,Oscar,zengin,fakir,bodrum;Peaky Blinders:Shelby,Birmingham,çete,Tommy,şapka;Breaking Bad:Walter White,uyuşturucu,kimya,Heisenberg,dizi;Leon:Mathilda,tetikçi,Jean Reno,saksı,Fransız;Muhteşem Yüzyıl:Kanuni,Hürrem,Osmanlı,saray,dizi'
  },
  'Müzik ve Sanatçılar': {
    easy: 'Gitar:akor,tel,çalmak,rock,enstrüman;Piyano:tuş,siyah,beyaz,çalmak,kuyruklu;Davul:çubuk,vurmak,ritim,bateri,bando;Mikrofon:ses,şarkıcı,konuşmak,sahne,kablo;Konser:sahne,bilet,şarkıcı,kalabalık,müzik;Orkestra:şef,keman,klasik,enstrüman,konser;Şarkıcı:söylemek,ses,albüm,sahne,müzik',
    medium: 'Tarkan:Şımarık,Megastar,öpücük,pop,Hepsi Senin;Sezen Aksu:Minik Serçe,Firuze,pop,Sen Ağlama,diva;Barış Manço:Dönence,bıyık,Adam Olmak,7\'den 77\'ye,Kurtuluş;Michael Jackson:Moonwalk,pop kralı,Thriller,eldiven,Neverland;Beatles:Liverpool,Lennon,McCartney,grup,Yellow Submarine;Freddie Mercury:Queen,bıyık,Bohemian Rhapsody,vokal,rock;Elvis Presley:rock,kral,Memphis,kalça,gitar;Rap:ritim,hip hop,söz,beat,Ceza',
    hard: 'Saksafon:üflemek,caz,pirinç,nefes,Kenny G;Arabesk:Müslüm Gürses,acı,aşk,Orhan Gencebay,gece;Düet:iki,şarkı,birlikte,ses,söylemek;Bağlama:saz,Anadolu,tel,Neşet Ertaş,halk müziği;Opera:soprano,sahne,klasik,İtalyan,tiyatro;Metronom:tempo,ritim,tik,müzik,sallanmak;Zurna:davul,düğün,üflemek,halay,nefesli;Nota:porte,sol anahtarı,müzik,yazmak,ses'
  },
  'Teknoloji': {
    easy: 'Bilgisayar:ekran,klavye,fare,internet,laptop;Şarj:pil,kablo,priz,bitmek,telefon;Klavye:tuş,yazmak,bilgisayar,fare,harf;İnternet:ağ,bağlantı,Wi-Fi,site,modem;Kulaklık:müzik,dinlemek,kablosuz,ses,telefon;Televizyon:kanal,ekran,kumanda,dizi,izlemek;Drone:uçmak,kamera,pervane,kumanda,havada',
    medium: 'Wi-Fi:internet,şifre,modem,kablosuz,sinyal;Yapay Zeka:robot,ChatGPT,öğrenmek,algoritma,bilgisayar;Instagram:fotoğraf,hikaye,takipçi,beğeni,paylaşmak;Bluetooth:kablosuz,eşleştirmek,kulaklık,mavi,bağlanmak;Yazıcı:kağıt,mürekkep,çıktı,tarayıcı,belge;Antivirüs:bilgisayar,koruma,tarama,zararlı,güvenlik;Akıllı Saat:kol,bildirim,adım,Apple,nabız;QR Kod:tarama,kare,telefon,kamera,menü',
    hard: 'Algoritma:adım,kod,problem,yazılım,matematik;Bulut Depolama:sunucu,yedek,Drive,internet,dosya;Sunucu:veri,site,bilgisayar,hosting,bağlantı;Kripto Para:Bitcoin,borsa,dijital,cüzdan,madencilik;Hacker:siber,saldırı,şifre,kapüşon,sızmak;Yazılımcı:kod,program,bilgisayar,geliştirici,uygulama;Piksel:ekran,görüntü,nokta,çözünürlük,kare;Emoji:yüz,gülen,mesaj,sembol,ifade'
  },
  'Tarih': {
    easy: 'Atatürk:Mustafa Kemal,kurucu,cumhuriyet,Samsun,önder;Fatih Sultan Mehmet:İstanbul,fetih,Osmanlı,1453,Bizans;Piramit:Mısır,firavun,mezar,üçgen,Giza;Kleopatra:Mısır,kraliçe,Sezar,Nil,güzellik;Kolezyum:Roma,gladyatör,arena,İtalya,antik;Mumya:Mısır,sargı,firavun,mezar,bez;Şövalye:zırh,kılıç,at,Ortaçağ,kale',
    medium: 'Truva Atı:ahşap,hile,savaş,asker,Odysseus;Osmanlı:padişah,sultan,imparatorluk,İstanbul,saray;Selçuklu:Anadolu,Malazgirt,Konya,Alparslan,Türk;Malazgirt:Alparslan,1071,Anadolu,Bizans,zafer;Vikingler:gemi,Kuzey,boynuzlu,savaşçı,İskandinav;Cengiz Han:Moğol,fetih,imparatorluk,at,Asya;Roma İmparatorluğu:Sezar,lejyon,İtalya,Augustus,antik;Rönesans:sanat,Avrupa,Da Vinci,yeniden doğuş,İtalya;Fransız Devrimi:Bastille,giyotin,özgürlük,Paris,Napolyon',
    hard: 'Sümerler:Mezopotamya,çivi yazısı,yazı,Irak,ilk;Magna Carta:İngiltere,kral,hak,1215,belge;Soğuk Savaş:SSCB,ABD,Berlin Duvarı,nükleer,casusluk;İpek Yolu:ticaret,Çin,kervan,deve,baharat;Gutenberg:matbaa,kitap,Almanya,baskı,Biblia;Haçlı Seferleri:Kudüs,şövalye,Ortaçağ,Hristiyan,savaş;Rosetta Taşı:hiyeroglif,Mısır,yazı,çeviri,British Museum;Lale Devri:Osmanlı,Damat İbrahim,çiçek,III. Ahmet,Nevşehirli;Sanayi Devrimi:buhar,makine,fabrika,İngiltere,işçi'
  },
  'Popüler Kültür': {
    easy: 'Netflix:dizi,film,abonelik,izlemek,platform;YouTube:video,kanal,izlemek,abone,Google;TikTok:video,dans,kısa,Çin,akım;Meme:komik,internet,fotoğraf,paylaşmak,viral;Influencer:takipçi,fenomen,sosyal medya,reklam,paylaşım;Pokémon:Pikachu,kart,yakalamak,Ash,sarı;Minecraft:küp,oyun,blok,Steve,inşa;Süpermen:pelerin,uçmak,kahraman,Clark Kent,S harfi',
    medium: 'Mario:Nintendo,bıyık,mantar,tulum,Luigi;PlayStation:Sony,oyun,konsol,kol,Xbox;Starbucks:kahve,yeşil,logo,bardak,Amerika;Coca Cola:kırmızı,içecek,gazlı,Pepsi,şişe;Disneyland:Mickey,eğlence,çocuk,Amerika,şato;Spotify:müzik,yeşil,çalma listesi,uygulama,dinlemek;Hello Kitty:kedi,pembe,Japon,fiyonk,beyaz;LEGO:blok,parça,birleştirmek,oyuncak,plastik',
    hard: 'Cosplay:kostüm,anime,karakter,giyinmek,fuar;Anime:Japon,çizgi film,manga,Naruto,karakter;Podcast:yayın,sesli,dinlemek,sohbet,bölüm;Spoiler:film,dizi,söylemek,sonu,bozmak;Kahve Falı:fincan,telve,yorumlamak,gelecek,kapatmak;Burç:yıldız,Koç,Akrep,astroloji,doğum;Viral:video,paylaşılmak,hızlı,internet,popüler;Selfie:fotoğraf,telefon,kendi,çekmek,ön kamera'
  },
  'Eğlence ve Sosyal Yaşam': {
    easy: 'Doğum Günü:pasta,mum,hediye,yaş,kutlamak;Düğün:gelin,damat,halay,nikah,davetiye;Piknik:çimen,sepet,doğa,yemek,mangal;Parti:eğlence,müzik,dans,davet,kutlama;Karaoke:şarkı,mikrofon,söylemek,ekran,sahne;Havai Fişek:gökyüzü,patlamak,yılbaşı,renkli,gece;Yılbaşı:aralık,hediye,çam,gece,kutlamak',
    medium: 'Kafe:kahve,oturmak,sohbet,masa,garson;Sinema:film,bilet,patlamış mısır,salon,perde;Bowling:lobut,kulvar,top,ayakkabı,strike;Gece Kulübü:dans,müzik,bar,içki,eğlence;Escape Room:oda,kilit,bulmaca,ipucu,kaçmak;Tatil:deniz,otel,yaz,dinlenmek,bavul;Mangal:kömür,et,piknik,ızgara,ateş;Tavla:zar,pul,şeş,kahvehane,oyun',
    hard: 'Halay:düğün,el ele,oyun,davul,çekmek;Maskeli Balo:kostüm,dans,saray,gizemli,davet;Konfeti:renkli,kağıt,parti,atmak,kutlama;Dedikodu:konuşmak,arkadaş,laf,söylenti,gıybet;Misafirlik:ziyaret,çay,komşu,kapı,ağırlamak;Sürpriz:beklenmedik,şaşırmak,hediye,gizli,kutlama;Uyku Tulumu:kamp,çadır,doğa,fermuar,sıcak;Flört:aşk,randevu,hoşlanmak,sevgili,mesaj'
  }
};

const lc = s => String(s).toLocaleLowerCase('tr-TR').trim();

// Eski havuzdaki kartlar (5 yasaklı kelimeli olanlar) "Karışık" kategorisinde orta seviye olarak korunur.
function legacyCards() {
  const out = [];
  const clean = ([w, f]) => Array.isArray(f) && f.length === 5 && f.every(x => {
    const a = lc(x), b = lc(w);
    return a && a !== b && !a.includes(b) && !b.includes(a);
  });
  try {
    for (const c of require('./mega-content').TABU || []) if (clean(c)) out.push(c);
  } catch (e) { /* isteğe bağlı */ }
  return out;
}

const CARDS = [];
const seen = new Set();
function add(word, forbidden, cat, level) {
  const key = lc(word);
  if (seen.has(key)) return;
  seen.add(key);
  CARDS.push({ id: CARDS.length, word, forbidden, cat, level });
}
for (const [cat, levels] of Object.entries(RAW)) {
  for (const [level, text] of Object.entries(levels)) {
    for (const item of text.split(';')) {
      const [word, rest] = item.split(':');
      add(word.trim(), rest.split(',').map(x => x.trim()), cat, level);
    }
  }
}
for (const [word, forbidden] of legacyCards()) {
  if (Array.isArray(forbidden) && forbidden.length === 5) add(word, forbidden, 'Karışık', 'medium');
}

// v4.4 içerik paketi kartları (tekrarlar add() içinde elenir).
for (const [word, forbidden] of require('./plus-content').TABU) add(word, forbidden, 'Karışık', 'medium');

const CATEGORIES = [...new Set(CARDS.map(c => c.cat))];
const byLevel = level => CARDS.filter(c => c.level === level);

// Kart doğrulaması (testlerde kullanılır): 5 benzersiz yasaklı kelime, ana kelime yasaklılar arasında yok.
function validate() {
  const errors = [];
  const names = new Set();
  for (const c of CARDS) {
    if (names.has(lc(c.word))) errors.push('tekrar: ' + c.word);
    names.add(lc(c.word));
    if (!['easy', 'medium', 'hard'].includes(c.level)) errors.push('seviye: ' + c.word);
    if (c.forbidden.length !== 5) errors.push('5 yasaklı değil: ' + c.word);
    if (new Set(c.forbidden.map(lc)).size !== c.forbidden.length) errors.push('yasaklı tekrar: ' + c.word);
    for (const f of c.forbidden) {
      if (!f) errors.push('boş yasaklı: ' + c.word);
      if (lc(f) === lc(c.word) || lc(f).includes(lc(c.word)) || lc(c.word).includes(lc(f))) errors.push(`yasaklı ana kelimeyi içeriyor: ${c.word} / ${f}`);
    }
  }
  return errors;
}

module.exports = { CARDS, CATEGORIES, byLevel, validate };
