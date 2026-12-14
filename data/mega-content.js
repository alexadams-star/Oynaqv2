// Ek içerik havuzu: kompakt tablolardan soru üretir, mevcutlarla çakışanları eler.
const L = s => s.trim().split(';').map(x => x.trim()).filter(Boolean);
const mix = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const norm = s => String(s).toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]/gu, '');
function mc(answer, all) {
  const o = mix([answer, ...mix([...new Set(all)].filter(x => x !== answer)).slice(0, 3)]);
  return { o, v: o.indexOf(answer) };
}
const PLATES = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Amasya,Ankara,Antalya,Artvin,Aydın,Balıkesir,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Isparta,Mersin,İstanbul,İzmir,Kars,Kastamonu,Kayseri,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Kahramanmaraş,Mardin,Muğla,Muş,Nevşehir,Niğde,Ordu,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Tekirdağ,Tokat,Trabzon,Tunceli,Şanlıurfa,Uşak,Van,Yozgat,Zonguldak,Aksaray,Bayburt,Karaman,Kırıkkale,Batman,Şırnak,Bartın,Ardahan,Iğdır,Yalova,Karabük,Kilis,Osmaniye,Düzce'.split(',');
const CAPITALS = L('Fransa:Paris;Almanya:Berlin;İtalya:Roma;İspanya:Madrid;Portekiz:Lizbon;Yunanistan:Atina;Bulgaristan:Sofya;Romanya:Bükreş;Macaristan:Budapeşte;Avusturya:Viyana;İsviçre:Bern;Belçika:Brüksel;Hollanda:Amsterdam;Danimarka:Kopenhag;Norveç:Oslo;İsveç:Stockholm;Finlandiya:Helsinki;İzlanda:Reykjavik;İrlanda:Dublin;İngiltere:Londra;Polonya:Varşova;Çekya:Prag;Slovakya:Bratislava;Slovenya:Ljubljana;Hırvatistan:Zagreb;Sırbistan:Belgrad;Arnavutluk:Tiran;Rusya:Moskova;Ukrayna:Kiev;Estonya:Tallinn;Letonya:Riga;Litvanya:Vilnius;Gürcistan:Tiflis;Ermenistan:Erivan;Azerbaycan:Bakü;İran:Tahran;Irak:Bağdat;Suriye:Şam;Lübnan:Beyrut;Ürdün:Amman;Katar:Doha;Suudi Arabistan:Riyad;Mısır:Kahire;Libya:Trablus;Tunus:Tunus;Fas:Rabat;Kenya:Nairobi;Etiyopya:Addis Ababa;Senegal:Dakar;Gana:Akra;Japonya:Tokyo;Güney Kore:Seul;Çin:Pekin;Moğolistan:Ulan Batur;Hindistan:Yeni Delhi;Pakistan:İslamabad;Afganistan:Kabil;Özbekistan:Taşkent;Kırgızistan:Bişkek;Türkmenistan:Aşkabat;Tacikistan:Duşanbe;Tayland:Bangkok;Vietnam:Hanoi;Malezya:Kuala Lumpur;Filipinler:Manila;Kanada:Ottawa;ABD:Washington;Meksika:Mexico City;Küba:Havana;Peru:Lima;Şili:Santiago;Arjantin:Buenos Aires;Uruguay:Montevideo;Kolombiya:Bogota;Venezuela:Karakas;Ekvador:Quito;Brezilya:Brasilia;Avustralya:Canberra;Yeni Zelanda:Wellington').map(x => x.split(':'));
const ELEMENTS = L('H:Hidrojen;He:Helyum;Li:Lityum;C:Karbon;N:Azot;O:Oksijen;F:Flor;Ne:Neon;Na:Sodyum;Mg:Magnezyum;Al:Alüminyum;Si:Silisyum;P:Fosfor;S:Kükürt;Cl:Klor;K:Potasyum;Ca:Kalsiyum;Ti:Titanyum;Fe:Demir;Ni:Nikel;Cu:Bakır;Zn:Çinko;Ag:Gümüş;Sn:Kalay;I:İyot;Pt:Platin;Au:Altın;Hg:Cıva;Pb:Kurşun;U:Uranyum').map(x => x.split(':'));
const PROVERBS = L('Ayağını yorganına göre uzat;Ak akçe kara gün içindir;Ağaç yaşken eğilir;Bir elin nesi var iki elin sesi var;Görünen köy kılavuz istemez;Sütten ağzı yanan yoğurdu üfleyerek yer;Tatlı dil yılanı deliğinden çıkarır;Üzüm üzüme baka baka kararır;Yalancının mumu yatsıya kadar yanar;Mum dibine ışık vermez;Sabreden derviş muradına ermiş;Terzi kendi söküğünü dikemez;Bugünün işini yarına bırakma;Dost kara günde belli olur;İşleyen demir pas tutmaz;Gülü seven dikenine katlanır;Ateş olmayan yerden duman çıkmaz;Her yiğidin bir yoğurt yiyişi vardır;Nerede birlik orada dirlik;Sinek küçüktür ama mide bulandırır;Körle yatan şaşı kalkar;Son gülen iyi güler;Besle kargayı oysun gözünü;Çivi çiviyi söker;Dere geçilirken at değiştirilmez;Eski köye yeni adet;Fazla mal göz çıkarmaz;Gözden ırak olan gönülden de ırak olur;Havlayan köpek ısırmaz;İki karpuz bir koltuğa sığmaz;Kaz gelecek yerden tavuk esirgenmez;Minareyi çalan kılıfını hazırlar;Öfkeyle kalkan zararla oturur;Rüzgar eken fırtına biçer;Taşıma suyla değirmen dönmez;Yuvarlanan taş yosun tutmaz');
exports.TABU = L('Kahve:fincan,telve,içmek,sabah,Türk;Deniz:mavi,yüzmek,tuzlu,dalga,plaj;Öğretmen:okul,ders,öğrenci,sınıf,tahta;Telefon:aramak,konuşmak,ekran,cep,numara;Uçak:uçmak,pilot,havaalanı,kanat,yolcu;Kitap:okumak,sayfa,yazar,roman,kütüphane;Yağmur:ıslanmak,şemsiye,bulut,damla,su;Futbol:top,gol,kale,maç,saha;Doktor:hastane,hasta,muayene,ilaç,önlük;Baklava:tatlı,şerbet,fıstık,Antep,yufka;Düğün:gelin,damat,nikah,halay,evlenmek;Buzdolabı:soğuk,mutfak,yiyecek,kapak,buz;Asansör:kat,binmek,düğme,merdiven,apartman;Güneş:sıcak,ışık,gökyüzü,sarı,yaz;Berber:saç,sakal,makas,tıraş,kesmek;Simit:susam,çay,halka,fırın,peynir;Kedi:miyav,tüy,fare,patili,hayvan;Market:alışveriş,kasa,poşet,ürün,bakkal;Sinema:film,perde,bilet,salon,mısır;Anahtar:kapı,kilit,açmak,ev,metal;Gözlük:görmek,cam,çerçeve,numara,göz;Yorgan:yatak,uyku,örtmek,sıcak,yastık;Pazar:tezgah,sebze,meyve,esnaf,hafta;Askerlik:er,komutan,nöbet,tezkere,vatan;Kapadokya:balon,peri bacası,Nevşehir,turist,kaya;Mangal:kömür,et,piknik,duman,ateş;Şemsiye:yağmur,açmak,ıslanmak,tutmak,güneş;Diş fırçası:macun,ağız,sabah,temizlik,diş;Kumanda:televizyon,kanal,pil,tuş,ses;İtfaiye:yangın,hortum,su,kırmızı,söndürmek;Çanta:taşımak,kol,sırt,okul,eşya;Hamam:kese,sıcak,yıkanmak,göbek taşı,tellak;Bayram:şeker,el öpmek,tatil,harçlık,ziyaret;Trafik:araba,ışık,yol,korna,sıkışıklık;Sınav:soru,not,ders çalışmak,kağıt,cevap;Aşure:tatlı,nohut,buğday,komşu,Muharrem;Kamera:fotoğraf,video,çekmek,lens,kayıt;Deprem:sallanmak,fay,bina,yer,şiddet;Balıkçı:olta,deniz,tekne,ağ,tutmak;Çaydanlık:demlik,kaynatmak,su,bardak,ocak').map(x => { const [w, b] = x.split(':'); return [w, b.split(',')]; });
const WORDS = 'Fener,Pusula,Kavanoz,Merdiven,Terazi,Mühür,Kaldıraç,Semaver,Heybe,Kilim,Sandık,Değirmen,Kuyu,Zincir,Perde,Halat,Çapa,Yelken,Mercek,Mıknatıs,Kirpik,Gölge,Yankı,Sabır,Hayal,Kader,Merak,Cesaret,Huzur,Özlem,Vicdan,İnat,Umut,Gurur,Hafıza,Sezgi,Adalet,Özgürlük,Şans,Sır,Marangoz,Terzi,Kaptan,Hakem,Arıcı,Kuyumcu,Çoban,Mimar,Eczacı,Dalgıç,Sivas,Mardin,Rize,Bodrum,Safranbolu,Amasya,Edirne,Van,Ankara,Trabzon,Ahtapot,Kirpi,Leylek,Baykuş,Yunus,Bukalemun,Karınca,Deve,Sincap,Kartal,Pekmez,Tarhana,Lokum,Ayran,Mantı,Kestane,Nar,İncir,Zeytin,Kaymak,Kukla,Sihirbaz,Korsan,Robot,Ejderha,Uzaylı,Dedektif,Palyaço,Maske,Düello'.split(',');
const PAIRS = L('Kedi/Kaplan;Aslan/Leopar;Yunus/Köpek balığı;At/Eşek;Kartal/Şahin;Tavşan/Sincap;Mantı/Ravioli;Ayran/Kefir;Baklava/Kadayıf;Simit/Açma;Döner/Kokoreç;Limon/Greyfurt;Karpuz/Kavun;Çay/Kahve;İzmir/Antalya;Bursa/Eskişehir;Paris/Roma;Londra/New York;Trabzon/Rize;Mardin/Şanlıurfa;Doktor/Hemşire;Pilot/Kaptan;Aşçı/Pastacı;Avukat/Hakim;Berber/Kuaför;Mimar/Mühendis;Voleybol/Basketbol;Tenis/Badminton;Kayak/Snowboard;Güreş/Judo;Yüzme/Dalış;Gitar/Bağlama;Keman/Çello;Davul/Darbuka;Koltuk/Kanepe;Yastık/Minder;Defter/Ajanda;Tükenmez/Kurşun kalem;Saat/Pusula;Çanta/Valiz;Tren/Metro;Vapur/Feribot;Motosiklet/Bisiklet;Sinema/Tiyatro;Kütüphane/Kitapçı;Müze/Sergi;Düğün/Nişan;Göl/Baraj;Orman/Park;Kar/Dolu').map(x => x.split('/'));

exports.apply = (bank, cultural) => {
  const seen = new Set(bank.QUIZ_BANK.map(q => norm(q.t)));
  const quiz = (t, answer, all, c, d, x) => {
    if (!seen.has(norm(t))) { seen.add(norm(t)); bank.QUIZ_BANK.push({ d, c, t, ...mc(answer, all), x }); }
  };
  CAPITALS.forEach(([ulke, baskent], i) => {
    const d = i < 25 ? 'easy' : i < 55 ? 'medium' : 'hard';
    quiz(`Ülke: ${ulke}. Başkenti neresi?`, baskent, CAPITALS.map(x => x[1]), 'Coğrafya', d, baskent);
    if (ulke !== baskent) quiz(`${baskent} hangi ülkenin başkentidir?`, ulke, CAPITALS.map(x => x[0]), 'Coğrafya', d, ulke);
  });
  ELEMENTS.forEach(([sembol, ad], i) => {
    const d = i % 3 === 0 ? 'easy' : i % 3 === 1 ? 'medium' : 'hard';
    quiz(`“${sembol}” hangi elementin sembolüdür?`, ad, ELEMENTS.map(x => x[1]), 'Bilim', d, ad);
    quiz(`${ad} elementinin sembolü nedir?`, sembol, ELEMENTS.map(x => x[0]), 'Bilim', d, sembol);
  });
  const codes = PLATES.map((_, i) => String(i + 1).padStart(2, '0'));
  cultural.plate.length = 0;
  PLATES.forEach((city, i) => {
    cultural.plate.push({ t: `“${codes[i]}” plaka kodu hangi şehre aittir?`, ...mc(city, PLATES), x: city });
    cultural.plate.push({ t: `${city} ilinin plaka kodu kaçtır?`, ...mc(codes[i], codes), x: codes[i] });
  });
  const last = PROVERBS.map(p => p.split(' ').pop());
  const had = new Set(cultural.proverb.map(p => norm(p.x)));
  PROVERBS.filter(p => !had.has(norm(p))).forEach(p => {
    const words = p.split(' '), end = words.pop();
    cultural.proverb.push({ t: `${words.join(' ')} ___.`, ...mc(end, last), x: p + '.' });
  });
  const all = new Set(Object.values(bank.CODENAMES_WORDS).flat().map(norm));
  WORDS.filter(w => !all.has(norm(w))).forEach((w, i) => bank.CODENAMES_WORDS[['easy', 'medium', 'hard'][i % 3]].push(w));
  const pairs = new Set(bank.IMPOSTER_BANK.map(p => [norm(p.common), norm(p.imposter)].sort().join()));
  PAIRS.filter(p => !pairs.has(p.map(norm).sort().join())).forEach(([common, imposter], i) =>
    bank.IMPOSTER_BANK.push({ d: ['easy', 'medium', 'hard'][i % 3], c: 'Karışık', common, imposter }));
};
