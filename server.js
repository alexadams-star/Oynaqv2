const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');

const bank = require('./data/content-bank');
const extra = require('./data/extra-content');
const media = require('./data/media');
const careerData = require('./data/career');
const bonus = require('./data/bonus-content');
const expansion = require('./data/content-expansion');
const pixelPool = require('./data/pixel-pool');
const newGames = require('./data/new-games');
const musicExpansion = require('./data/music-expansion');
const songWave = require('./data/song-wave');
const visualGames = require('./data/visual-games');
const yksBank = require('./data/yks-bank');
const filmGame = require('./data/film/game');
const fillVessel = require('./data/fill-vessel');
const timeGames = require('./data/time-games');
const trSec = n => Number(n).toFixed(2).replace('.', ',');
const biggerData = require('./data/bigger');
const gozKarari = require('./data/goz-karari');
const tabu = require('./data/tabu');
const tombala = require('./data/tombala');
const bots = require('./bots');
const answerMode = require('./answer-mode');
const battleship = require('./battleship');
const auction = require('./auction');
const quoridor = require('./quoridor-engine');
const quoridor4 = require('./quoridor4-engine');
const quoGame = g => g === 'quoridor' || g === 'quoridor4';
const quoEngine = r => (r.game === 'quoridor4' ? quoridor4 : quoridor);
// Online Quoridor: seats[0] mavi (başlar), seats[1] kırmızı. Kurallar sunucuda denetlenir.
// 'quoridor4' (Kupa): 4 oyuncu, sırayla mavi / kırmızı / yeşil / sarı; ortadaki kupaya ilk ulaşan kazanır.
function startQuoridor(r, seats = [...r.players.keys()], game = 'quoridor') {
  clearTimeout(r.timer); clearTimeout(r.barTimer);
  r.game = game; r.mode = 'solo'; r.mix = null; r.round = 1; r.phase = 'question';
  r.q = { t: game === 'quoridor4' ? 'Quoridor Kupa' : 'Quoridor' }; r.ans = new Map();
  r.quoNo = (r.quoNo || 0) + 1;
  const state = quoEngine(r).create(); state.no = 0;
  r.quo = { seats, names: seats.map(id => r.players.get(id).name), state };
  push(r);
}
function quoridorView(r, p) {
  const { seats, names, state } = r.quo;
  return { gameNo: r.quoNo, state, names, seat: seats.indexOf(p.id), on: seats.map(id => Boolean(r.players.get(id)?.on)),
    host: r.host === p.id, canAgain: r.host === p.id && seats.every(id => r.players.has(id)) };
}
const contentAdditions = require('./data/content-additions');
const contentWave = require('./data/content-wave');

const v13Content = require('./data/v13-content');
const v14Content = require('./data/v14-content');
const v15Content = require('./data/v15-content');
const v16Content = require('./data/v16-content');
const v20Content = require('./data/v20-content');
const v21Content = require('./data/v21-content');
// Yeni içerik dalgası: tüm temel ve ek oyun havuzlarına eklenir.
bank.TF_BANK.push(...contentWave.TF);
bank.CLOSEST_BANK.push(...contentWave.CLOSEST);
bank.QUIZ_BANK.push(...contentWave.QUIZ);
bank.LIAR_BANK.push(...contentWave.LIAR);
bank.EMOJI_BANK.push(...contentWave.EMOJI);
bank.WYR_BANK.push(...contentWave.WYR);
bank.ML_BANK.push(...contentWave.ML);
bank.IMPOSTER_BANK.push(...contentWave.IMPOSTER);
bank.MUSIC_BANK.push(...contentWave.MUSIC);
bank.FILM_BANK.push(...contentWave.FILM);
for (const tier of Object.keys(contentWave.WORDS)) newGames.WORDS[tier].push(...contentWave.WORDS[tier]);
newGames.CONNECTIONS.push(...contentWave.CONNECTIONS);
newGames.BLUFF.push(...contentWave.BLUFF);
newGames.SURVEYS.push(...contentWave.SURVEYS);
newGames.BIGGER.push(...contentWave.BIGGER);
bank.TF_BANK.push(...v20Content.TF);
bank.CLOSEST_BANK.push(...v20Content.CLOSEST);
bank.QUIZ_BANK.push(...v20Content.QUIZ);
bank.LIAR_BANK.push(...v20Content.LIAR);
bank.EMOJI_BANK.push(...v20Content.EMOJI);
bank.WYR_BANK.push(...v20Content.WYR);
bank.ML_BANK.push(...v20Content.ML);
bank.IMPOSTER_BANK.push(...v20Content.IMPOSTER);
for (const tier of Object.keys(v20Content.CODENAMES)) {
  const seen = new Set(bank.CODENAMES_WORDS[tier].map(x => String(x).toLocaleLowerCase('tr-TR')));
  for (const word of v20Content.CODENAMES[tier]) {
    const key = String(word).toLocaleLowerCase('tr-TR');
    if (!seen.has(key)) { seen.add(key); bank.CODENAMES_WORDS[tier].push(word); }
  }
}

// Yeni v21 içerik paketi: ilgili havuzlara birleştirilir.
// v5.2 içerik paketi (aynı metinli sorular tekrar eklenmez).
const v22Content = require('./data/v22-content');
const v23Content = require('./data/v23-content');
const pushNew = (arr, items) => {
  const key = x => String(x.t).toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  const seen = new Set(arr.map(key));
  let added = 0;
  for (const it of items) if (!seen.has(key(it))) { seen.add(key(it)); arr.push(it); added++; }
  return added;
};
pushNew(bank.TF_BANK, v22Content.TF);
pushNew(bank.QUIZ_BANK, v22Content.QUIZ);
pushNew(bank.CLOSEST_BANK, v22Content.CLOSEST);
// v23 içerik paketi (aynı metinli sorular tekrar eklenmez; Yalancı sorularının başlığı aynı olduğu için şıklara göre ayrıştırılır).
pushNew(bank.TF_BANK, v23Content.TF);
pushNew(bank.QUIZ_BANK, v23Content.QUIZ);
pushNew(bank.CLOSEST_BANK, v23Content.CLOSEST);
pushNew(bank.EMOJI_BANK, v23Content.EMOJI);
pushNew(yksBank, v23Content.YKS);
{ const seenLiar = new Set(bank.LIAR_BANK.map(x => (x.o || []).join('|'))); for (const it of v23Content.LIAR) { const k = it.o.join('|'); if (!seenLiar.has(k)) { seenLiar.add(k); bank.LIAR_BANK.push(it); } } }
bank.TF_BANK.push(...v21Content.TF);
bank.CLOSEST_BANK.push(...v21Content.CLOSEST);
bank.QUIZ_BANK.push(...v21Content.QUIZ);
bank.LIAR_BANK.push(...v21Content.LIAR);
bank.EMOJI_BANK.push(...v21Content.EMOJI);
bank.WYR_BANK.push(...v21Content.WYR);
bank.ML_BANK.push(...v21Content.ML);
newGames.CONNECTIONS.push(...v21Content.CONNECTIONS);
newGames.BLUFF.push(...v21Content.BLUFF);
newGames.SURVEYS.push(...v21Content.SURVEYS);
newGames.BIGGER.push(...v21Content.BIGGER);
for (const tier of Object.keys(v21Content.WORDS)) newGames.WORDS[tier].push(...v21Content.WORDS[tier]);

const extraGames = require('./data/extra-games');
bank.TF_BANK.push(...v13Content.TF, ...v14Content.TF);
bank.QUIZ_BANK.push(...v13Content.QUIZ, ...v14Content.QUIZ);
bank.LIAR_BANK.push(...v13Content.LIAR, ...v14Content.LIAR);
bank.EMOJI_BANK.push(...v13Content.EMOJI, ...v14Content.EMOJI);
bank.WYR_BANK.push(...v14Content.WYR);
bank.ML_BANK.push(...v14Content.ML);
bank.TF_BANK.push(...v15Content.TF);
bank.QUIZ_BANK.push(...v15Content.QUIZ);
bank.LIAR_BANK.push(...v15Content.LIAR);
bank.EMOJI_BANK.push(...v15Content.EMOJI);
bank.WYR_BANK.push(...v15Content.WYR);
bank.ML_BANK.push(...v15Content.ML);
bank.TF_BANK.push(...v16Content.TF);
bank.CLOSEST_BANK.push(...v16Content.CLOSEST);
yksBank.push(...v16Content.YKS);
bank.QUIZ_BANK.push(...v16Content.QUIZ);
bank.LIAR_BANK.push(...v16Content.LIAR);
bank.EMOJI_BANK.push(...v16Content.EMOJI);
bank.WYR_BANK.push(...v16Content.WYR);
bank.ML_BANK.push(...v16Content.ML);
for (const tier of Object.keys(v16Content.WORDS)) newGames.WORDS[tier].push(...v16Content.WORDS[tier]);
newGames.CONNECTIONS.push(...v16Content.CONNECTIONS);
newGames.BLUFF.push(...v16Content.BLUFF);
newGames.BIGGER.push(...v16Content.BIGGER);
newGames.SURVEYS.push(...v16Content.SURVEYS);
for (const tier of Object.keys(v14Content.WORDS)) newGames.WORDS[tier].push(...v14Content.WORDS[tier]);
newGames.CONNECTIONS.push(...v14Content.CONNECTIONS);
newGames.BLUFF.push(...v14Content.BLUFF);
newGames.BIGGER.push(...v14Content.BIGGER);
newGames.SURVEYS.push(...v14Content.SURVEYS);
newGames.SURVEYS.push(...v13Content.SURVEYS);
for (const tier of Object.keys(v13Content.WORDS)) newGames.WORDS[tier].push(...v13Content.WORDS[tier]);
newGames.CONNECTIONS.push(...v13Content.CONNECTIONS);
newGames.BLUFF.push(...v13Content.BLUFF);
newGames.BIGGER.push(...v13Content.BIGGER);
bank.IMPOSTER_BANK.push(...v13Content.IMPOSTER);
bank.CLOSEST_BANK.push(...contentAdditions.closest);
for (const tier of Object.keys(v15Content.WORDS)) newGames.WORDS[tier].push(...v15Content.WORDS[tier]);
newGames.CONNECTIONS.push(...v15Content.CONNECTIONS);
newGames.BLUFF.push(...v15Content.BLUFF);
newGames.BIGGER.push(...v15Content.BIGGER);
newGames.SURVEYS.push(...v15Content.SURVEYS);
const fmtCn = (() => { const s = String(bank.CODENAMES_WORDS.easy[0] || ''); return s === s.toLocaleUpperCase('tr') ? w => w.toLocaleUpperCase('tr') : w => w; })();
const haveCn = new Set(Object.values(bank.CODENAMES_WORDS).flat().map(w => String(w).toLocaleLowerCase('tr')));
for (const k of Object.keys(bonus)) {
  if (Array.isArray(bank[k])) { bank[k].push(...bonus[k]); continue; }
  for (const tier of Object.keys(bonus[k])) for (const w of bonus[k][tier]) {
    const lw = w.toLocaleLowerCase('tr');
    if (!haveCn.has(lw)) { haveCn.add(lw); bank[k][tier].push(fmtCn(w)); }
  }
}
for (const k of Object.keys(expansion)) {
  if (Array.isArray(expansion[k]) && Array.isArray(bank[k])) { bank[k].push(...expansion[k]); continue; }
  if (k === 'CODENAMES_WORDS' && bank[k]) {
    for (const tier of Object.keys(expansion[k])) for (const w of expansion[k][tier]) {
      const lw = String(w).toLocaleLowerCase('tr');
      if (!haveCn.has(lw)) { haveCn.add(lw); bank[k][tier].push(fmtCn(w)); }
    }
  }
}
for (const k of ['TF_BANK','QUIZ_BANK','LIAR_BANK','EMOJI_BANK']) {
  const extraRows = expansion[k + '_EXTRA'];
  if (Array.isArray(extraRows)) bank[k].push(...extraRows);
}


bank.TF_BANK.push(
 {d:'easy',c:'Bilim',t:'Ahtapotların üç kalbi vardır.',v:true,x:'İki kalp solungaçlara, biri vücudun geri kalanına kan pompalar.'},
 {d:'easy',c:'Coğrafya',t:'Japonya’nın başkenti Tokyo’dur.',v:true,x:'Tokyo Japonya’nın başkentidir.'},
 {d:'medium',c:'Uzay',t:'Venüs, Güneş Sistemi’nin en sıcak gezegenidir.',v:true,x:'Yoğun sera etkisi yüzey sıcaklığını çok yükseltir.'},
 {d:'medium',c:'Tarih',t:'İstanbul 1453 yılında fethedilmiştir.',v:true,x:'Fetih 29 Mayıs 1453 tarihinde gerçekleşti.'},
 {d:'medium',c:'Doğa',t:'Penguenler yalnızca Kuzey Kutbu’nda yaşar.',v:false,x:'Penguenler doğal olarak Güney Yarımküre’de yaşar.'},
 {d:'hard',c:'Bilim',t:'İnsan vücudundaki en büyük organ deridir.',v:true,x:'Deri, yüzey alanı ve kütle bakımından en büyük organdır.'}
);
bank.QUIZ_BANK.push(
 {d:'easy',c:'Coğrafya',t:'Kanada’nın başkenti hangisidir?',o:['Toronto','Ottawa','Vancouver','Montreal'],v:1,x:'Kanada’nın başkenti Ottawa’dır.'},
 {d:'easy',c:'Bilim',t:'Suyun kimyasal formülü nedir?',o:['CO₂','H₂O','O₂','NaCl'],v:1,x:'Su iki hidrojen ve bir oksijen atomundan oluşur.'},
 {d:'medium',c:'Sinema',t:'Yüzüklerin Efendisi film üçlemesinin yönetmeni kimdir?',o:['Peter Jackson','James Cameron','Ridley Scott','Steven Spielberg'],v:0,x:'Üçlemeyi Peter Jackson yönetti.'},
 {d:'medium',c:'Müzik',t:'Queen grubunun solisti kimdir?',o:['David Bowie','Freddie Mercury','Elton John','Mick Jagger'],v:1,x:'Queen’in ikonik solisti Freddie Mercury’dir.'},
 {d:'hard',c:'Tarih',t:'Magna Carta hangi ülkede imzalanmıştır?',o:['Fransa','İngiltere','İspanya','İtalya'],v:1,x:'Magna Carta 1215’te İngiltere’de mühürlendi.'}
);
bank.CLOSEST_BANK.push(
 {d:'easy',c:'Doğa',t:'Bir bal arısının ortalama kaç kanadı vardır?',v:4,u:'kanat',x:'Bal arılarının iki çift, yani dört kanadı bulunur.'},
 {d:'medium',c:'Coğrafya',t:'Japonya’da kaç ana ada vardır?',v:4,u:'ana ada',x:'Japonya’nın dört büyük ana adası vardır.'},
 {d:'medium',c:'Uzay',t:'Dünya’nın Güneş etrafındaki bir turu yaklaşık kaç gündür?',v:365,u:'gün',x:'Bir yıl yaklaşık 365,24 gündür.'},
 {d:'hard',c:'Bilim',t:'İnsan kalbi dakikada dinlenme halinde ortalama kaç kez atar?',v:72,u:'atım',x:'Yetişkinlerde dinlenme nabzı çoğunlukla dakikada 60–100 arasındadır.'}
);
bank.LIAR_BANK.push(
 {d:'easy',c:'Coğrafya',t:'Hangisi yanlıştır?',o:['İtalya’nın başkenti Roma’dır.','Mısır Afrika’dadır.','İsviçre’nin denize kıyısı vardır.','Norveç’in başkenti Oslo’dur.'],v:2,x:'İsviçre denize kıyısı olmayan bir ülkedir.'},
 {d:'medium',c:'Bilim',t:'Hangisi yanlıştır?',o:['Işık sesten hızlıdır.','Su 0°C civarında donar.','İnsanların üç akciğeri vardır.','Dünya kendi ekseni etrafında döner.'],v:2,x:'İnsanlarda iki akciğer bulunur.'},
 {d:'hard',c:'Tarih',t:'Hangisi yanlıştır?',o:['Roma İmparatorluğu Akdeniz çevresinde büyüdü.','Rönesans İtalya’da başladı.','Fransız Devrimi 1789’da başladı.','Sanayi Devrimi ilk olarak Japonya’da başladı.'],v:3,x:'Sanayi Devrimi ilk olarak Britanya’da başladı.'}
);
bank.WYR_BANK.push(
 {d:'easy',c:'Günlük','t':'Hangisini tercih ederdin?','o':['Deniz tatili','Dağ tatili'],v:null,x:'Seçimini yap; çoğunluğa katıl.'},
 {d:'medium',c:'Eğlence','t':'Bir hafta hangisinden vazgeçerdin?','o':['Sosyal medya','Dizi/film'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'},
 {d:'medium',c:'Yemek','t':'Birini sonsuza kadar seç:','o':['Pizza','Hamburger'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'}
);
bank.ML_BANK.push(
 {d:'easy',c:'Grup','t':'Odada kim daha olası: Bir geziyi son dakikada planlamak?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'medium',c:'Grup','t':'Odada kim daha olası: Bir şarkının tüm sözlerini ezbere bilmek?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'medium',c:'Grup','t':'Odada kim daha olası: Bir konuda saatlerce araştırma yapmak?','o':[],v:null,x:'Arkadaşlarını oylayın.'}
);


// V12 ek soru paketi: mevcut klasik oyunların her birine yeni turlar.
bank.TF_BANK.push(
 {d:'easy',c:'Bilim',t:'Bitkiler fotosentez sırasında karbondioksit kullanır.',v:true,x:'Fotosentezde karbondioksit ve su kullanılarak organik besin üretilir.'},
 {d:'easy',c:'Coğrafya',t:'Ekvator, Dünya’yı Kuzey ve Güney Yarım Küre olarak ayırır.',v:true,x:'Ekvator 0° enlemidir.'},
 {d:'medium',c:'Astronomi',t:'Ay, kendi ışığını üretir.',v:false,x:'Ay, Güneş ışığını yansıtır.'},
 {d:'medium',c:'Teknoloji',t:'RAM, bilgisayar kapatıldığında içeriğini kalıcı olarak korur.',v:false,x:'RAM uçucu bellektir; güç kesildiğinde veriler silinir.'},
 {d:'medium',c:'Doğa',t:'Yarasalar memelidir.',v:true,x:'Yarasalar uçabilen memelilerdir.'},
 {d:'hard',c:'Bilim',t:'Saf su, standart atmosfer basıncında yaklaşık 100 °C’de kaynar.',v:true,x:'Kaynama noktası basınca bağlıdır; 1 atm basınçta yaklaşık 100 °C’dir.'},
 {d:'hard',c:'Biyoloji',t:'Olgun insan alyuvarlarında çekirdek bulunur.',v:false,x:'Memeli alyuvarları olgunlaştığında çekirdeklerini kaybeder.'},
 {d:'medium',c:'Tarih',t:'Türkiye Cumhuriyeti 1923 yılında ilan edilmiştir.',v:true,x:'Cumhuriyet 29 Ekim 1923’te ilan edildi.'}
);
bank.QUIZ_BANK.push(
 {d:'easy',c:'Coğrafya',t:'Türkiye’nin en uzun akarsuyu hangisidir?',o:['Kızılırmak','Fırat','Dicle','Sakarya'],v:0,x:'Kızılırmak, bütünüyle Türkiye sınırları içinde akan en uzun nehirdir.'},
 {d:'easy',c:'Bilim',t:'İnsan vücudunda kanı pompalayan organ hangisidir?',o:['Kalp','Akciğer','Karaciğer','Böbrek'],v:0,x:'Kalp, dolaşım sisteminin pompasıdır.'},
 {d:'medium',c:'Tarih',t:'Türkiye Büyük Millet Meclisi hangi tarihte açılmıştır?',o:['23 Nisan 1920','29 Ekim 1923','19 Mayıs 1919','30 Ağustos 1922'],v:0,x:'TBMM 23 Nisan 1920’de açılmıştır.'},
 {d:'medium',c:'Bilim',t:'Periyodik tabloda atom numarası 1 olan element hangisidir?',o:['Hidrojen','Helyum','Oksijen','Karbon'],v:0,x:'Hidrojenin atom numarası 1’dir.'},
 {d:'medium',c:'Edebiyat',t:'“Küçük Prens” kitabının yazarı kimdir?',o:['Antoine de Saint-Exupéry','Jules Verne','Victor Hugo','Albert Camus'],v:0,x:'Küçük Prens, Antoine de Saint-Exupéry tarafından yazılmıştır.'},
 {d:'hard',c:'Coğrafya',t:'Dünya’nın en derin okyanus çukuru hangi okyanustadır?',o:['Pasifik','Atlas','Hint','Arktik'],v:0,x:'Mariana Çukuru, Pasifik Okyanusu’ndadır.'},
 {d:'hard',c:'Bilim',t:'Işık boşlukta yaklaşık hangi hızla ilerler?',o:['300.000 km/s','30.000 km/s','3.000 km/s','300 km/s'],v:0,x:'Işık hızı boşlukta yaklaşık 299.792 km/s’dir.'},
 {d:'easy',c:'Müzik',t:'“Bohemian Rhapsody” şarkısını seslendiren grup hangisidir?',o:['Queen','ABBA','The Beatles','Nirvana'],v:0,x:'Bohemian Rhapsody, Queen’in 1975 tarihli şarkısıdır.'}
);
bank.LIAR_BANK.push(
 {d:'easy',c:'Bilim',t:'Hangisi yanlıştır?',o:['Dünya Güneş’in çevresinde dolanır.','Su iki hidrojen ve bir oksijen atomu içerir.','İnsan vücudunda dört akciğer bulunur.','Işık boşlukta yayılabilir.'],v:2,x:'İnsanda iki akciğer bulunur.'},
 {d:'medium',c:'Coğrafya',t:'Hangisi yanlıştır?',o:['Ekvator 0° enlemdir.','Japonya bir ada ülkesidir.','Avustralya’nın başkenti Sidney’dir.','Nil Afrika kıtasındadır.'],v:2,x:'Avustralya’nın başkenti Canberra’dır.'},
 {d:'medium',c:'Teknoloji',t:'Hangisi yanlıştır?',o:['HTML işaretleme dilidir.','CPU işlemcidir.','SSD bir depolama birimidir.','Wi-Fi yalnızca kablolu bağlantı sağlar.'],v:3,x:'Wi-Fi kablosuz ağ bağlantısı sağlar.'},
 {d:'hard',c:'Tarih',t:'Hangisi yanlıştır?',o:['Fransız Devrimi 1789’da başladı.','Türkiye Cumhuriyeti 1923’te ilan edildi.','Berlin Duvarı 1989’da yıkıldı.','İlk insanlı Ay yolculuğu 1961’de gerçekleşti.'],v:3,x:'Apollo 11’in Ay’a inişi 1969’da gerçekleşti.'},
 {d:'easy',c:'Doğa',t:'Hangisi yanlıştır?',o:['Yunuslar memelidir.','Penguenler kuştur.','Yarasalar memelidir.','Kurbağalar memeli sınıfındadır.'],v:3,x:'Kurbağalar amfibi (iki yaşamlı) canlılardır.'}
);
bank.CLOSEST_BANK.push(
 {d:'easy',c:'Coğrafya',t:'Türkiye’nin en yüksek dağı kaç metre civarındadır?',v:5137,u:'metre',x:'Ağrı Dağı’nın yüksekliği yaklaşık 5.137 metredir.'},
 {d:'easy',c:'Bilim',t:'İnsan vücudunda kaç kemik bulunur (yetişkin)?',v:206,u:'kemik',x:'Yetişkin insan iskeletinde genellikle 206 kemik bulunur.'},
 {d:'medium',c:'Uzay',t:'Dünya ile Ay arasındaki ortalama uzaklık kaç bin kilometredir?',v:384,u:'bin km',x:'Ortalama uzaklık yaklaşık 384.400 km’dir.'},
 {d:'medium',c:'Coğrafya',t:'Eiffel Kulesi’nin anteniyle birlikte yüksekliği yaklaşık kaç metredir?',v:330,u:'metre',x:'Güncel anten yüksekliği yaklaşık 330 metredir.'},
 {d:'medium',c:'Bilim',t:'İnsan vücudunun normal sıcaklığı yaklaşık kaç °C kabul edilir?',v:37,u:'°C',x:'Ortalama vücut sıcaklığı yaklaşık 37 °C kabul edilir.'},
 {d:'hard',c:'Astronomi',t:'Güneş ışığının Dünya’ya ulaşması yaklaşık kaç dakika sürer?',v:8.3,u:'dakika',x:'Işık, Güneş’ten Dünya’ya yaklaşık 8 dakika 20 saniyede ulaşır.'},
 {d:'hard',c:'Coğrafya',t:'Dünya çevresinin Ekvator üzerinden uzunluğu yaklaşık kaç bin kilometredir?',v:40.075,u:'bin km',x:'Ekvator çevresi yaklaşık 40.075 km’dir.'},
 {d:'easy',c:'Spor',t:'Bir futbol takımında sahada aynı anda kaç oyuncu bulunur?',v:11,u:'oyuncu',x:'Bir takım sahaya kaleci dahil 11 oyuncuyla çıkar.'}
);
bank.WYR_BANK.push(
 {d:'easy',c:'Günlük',t:'Bir yıl boyunca hangisini kullanmadan yaşamak daha zor olurdu?','o':['Telefon','Müzik'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'},
 {d:'medium',c:'Eğlence',t:'Bir yetenek seç:','o':['Her enstrümanı çalabilmek','Her dili konuşabilmek'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'},
 {d:'medium',c:'Günlük',t:'Hangisini tercih ederdin?','o':['Her gün 1 saat fazla uyumak','Her gün 1 saat fazla boş zaman'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'},
 {d:'hard',c:'Fantastik',t:'Bir gücün olsa hangisini seçerdin?','o':['Zamanı geri almak','Geleceği görmek'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'},
 {d:'easy',c:'Yemek',t:'Birini sonsuza dek seç:','o':['Tatlı','Tuzlu atıştırmalık'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'}
);
bank.ML_BANK.push(
 {d:'easy',c:'Grup',t:'Odada kim daha olası: Tatilde herkesten önce uyanmak?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'medium',c:'Grup',t:'Odada kim daha olası: Bir yarışmada son ana kadar pes etmemek?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'medium',c:'Grup',t:'Odada kim daha olası: Gittiği her yerde yeni arkadaş edinmek?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'hard',c:'Grup',t:'Odada kim daha olası: Bir kaçış odasını en hızlı çözmek?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'easy',c:'Grup',t:'Odada kim daha olası: En komik bahaneyi bulmak?','o':[],v:null,x:'Arkadaşlarını oylayın.'}
);
bank.EMOJI_BANK.push(
 {d:'easy',c:'Animasyon',t:'🦁👑',a:['Aslan Kral'],x:'Aslan Kral'},
 {d:'easy',c:'Sinema',t:'🕷️🧑',a:['Örümcek Adam','Spider-Man'],x:'Örümcek-Adam'},
 {d:'medium',c:'Dizi',t:'🧪👨‍🔬💊',a:['Breaking Bad'],x:'Breaking Bad'},
 {d:'medium',c:'Sinema',t:'🚢🧊💔',a:['Titanik','Titanic'],x:'Titanik'},
 {d:'hard',c:'Sinema',t:'🌀💤🧠',a:['Başlangıç','Inception'],x:'Başlangıç'}
);

// Yeni emoji bilmeceleri: film/dizi/oyun yanında şarkı adları da emojilerle anlatılır.
bank.EMOJI_BANK.push(
 {d:'easy',c:'Şarkı',t:'🐑🐑',a:['Kuzu Kuzu'],x:'Kuzu Kuzu'},
 {d:'easy',c:'Şarkı',t:'😎💃',a:['Şımarık'],x:'Şımarık'},
 {d:'medium',c:'Şarkı',t:'😊🌍',a:['Gülümse'],x:'Gülümse'},
 {d:'medium',c:'Şarkı',t:'🔥⬇️',a:['Ateşe Düştüm'],x:'Ateşe Düştüm'},
 {d:'medium',c:'Şarkı',t:'❤️🎭',a:['Aşkın Olayım'],x:'Aşkın Olayım'},
 {d:'medium',c:'Şarkı',t:'🌹🌹',a:['Güllerim Soldu','Güllerim'],x:'Güllerim'},
 {d:'hard',c:'Şarkı',t:'🌊🔴',a:['Rolling in the Deep'],x:'Rolling in the Deep'},
 {d:'medium',c:'Şarkı',t:'👨‍👩‍👧‍👦🕺',a:['Shape of You'],x:'Shape of You'},
 {d:'medium',c:'Şarkı',t:'🌸',a:['Flowers'],x:'Flowers'},
 {d:'hard',c:'Şarkı',t:'🌃💡',a:['Blinding Lights'],x:'Blinding Lights'},
 {d:'medium',c:'Şarkı',t:'💔🌧️',a:['Yalnızlık Senfonisi'],x:'Yalnızlık Senfonisi'},
 {d:'easy',c:'Şarkı',t:'🧿',a:['Nazar'],x:'Nazar'},
 {d:'medium',c:'Şarkı',t:'🧍‍♂️🧍‍♀️🌍',a:['İki Yabancı'],x:'İki Yabancı'},
 {d:'hard',c:'Şarkı',t:'👑🐝',a:['Queen Bee','Kraliçe Arı'],x:'Queen Bee'},
 {d:'easy',c:'Şarkı',t:'🧨💥',a:['Patron'],x:'Patron'},
 {d:'easy',c:'Film',t:'🦖🏝️🚙',a:['Jurassic Park','Jurassic World'],x:'Jurassic Park'},
 {d:'medium',c:'Film',t:'🧙‍♂️💍🌋',a:['Yüzüklerin Efendisi','Lord of the Rings'],x:'Yüzüklerin Efendisi'},
 {d:'easy',c:'Film',t:'🐠🔎🌊',a:['Kayıp Balık Nemo','Finding Nemo','Nemo'],x:'Kayıp Balık Nemo'},
 {d:'medium',c:'Film',t:'🧊👸❄️',a:['Karlar Ülkesi','Frozen'],x:'Karlar Ülkesi'},
 {d:'medium',c:'Dizi',t:'👑🐉⚔️',a:['Game of Thrones','Taht Oyunları'],x:'Game of Thrones'},
 {d:'easy',c:'Oyun',t:'🍄🧱🏁',a:['Super Mario','Mario'],x:'Super Mario'},
 {d:'medium',c:'Oyun',t:'⛏️🟩🧟',a:['Minecraft'],x:'Minecraft'},
 {d:'medium',c:'Oyun',t:'🪂🏝️🔫',a:['PUBG','PlayerUnknown’s Battlegrounds'],x:'PUBG'},
 {d:'easy',c:'Genel Kültür',t:'🌍7️⃣🌊',a:['Dünyanın yedi harikası','Yedi Harika'],x:'Dünyanın Yedi Harikası'},
 {d:'medium',c:'Genel Kültür',t:'🕰️🔙⏳',a:['Zaman yolculuğu'],x:'Zaman yolculuğu'},
 {d:'medium',c:'Şarkı',t:'🌙👀',a:['Ay Işığı'],x:'Ay Işığı'},
 {d:'hard',c:'Şarkı',t:'🧊🔥',a:['Ice Ice Baby'],x:'Ice Ice Baby'},
 {d:'medium',c:'Şarkı',t:'🧍‍♀️🚫🧍‍♂️',a:['No Scrubs'],x:'No Scrubs'},
 {d:'hard',c:'Şarkı',t:'🛣️➡️😇',a:['Highway to Hell'],x:'Highway to Hell'},
 {d:'easy',c:'Film',t:'🐼🥋',a:['Kung Fu Panda'],x:'Kung Fu Panda'}
);

const emojiTrailers = {
  'Film': ['🎬','🍿','🎭','⭐','🎞️'],
  'Sinema': ['🎬','🍿','🎭','🎞️','⭐'],
  'Dizi': ['📺','🎭','⭐','🎬','🍿'],
  'Oyun': ['🎮','🕹️','🎯','🏆','⭐'],
  'Animasyon': ['🎨','🎬','🧸','⭐','🎭']
};

// Şarkı bilmecelerinde her emoji başlıktaki bir kelimeyi/ögeyi temsil eder.
// Şarkı kategorisine genel süs emojisi eklenmez; diğer kategorilerde görsel ipucu zenginleştirmesi korunur.
const songEmojiByTitle = {
  'kuzu kuzu': '🐑 🐑',
  'simarik': '😏',
  'gulumse': '😊',
  'atese dustum': '🔥 ⬇️',
  'askin olayim': '❤️ 🤩',
  'gullerim soldu': '🌹 🥀',
  'gullerim': '🌹',
  'rolling in the deep': '🎳 🔗 📌 🌊',
  'shape of you': '🔷 🔗 🫵',
  'flowers': '💐',
  'blinding lights': '😵 💡',
  'yalnizlik senfonisi': '🧍 🎼',
  'nazar': '🧿',
  'iki yabancı': '2️⃣ 👤👤',
  'queen bee': '👑 🐝',
  'patron': '👔',
  'aylardan mayis': '📅 🌼',
  'ay isigi': '🌙 💡',
  'ice ice baby': '🧊 🧊 👶',
  'no scrubs': '🚫 🧽',
  'highway to hell': '🛣️ 🔗 😈',
  'uzay': '🚀',
  'agla': '😢',
  'yüzük': '💍',
  'bulutlara esir olduk': '☁️ ⛓️ 🧍',
  'snap': '📸',
  'zamansızdık': '⏳ 🚫🕰️',
  'toz pembe': '🌫️ 🌸',
  'kts': '🇰 🇹 🇸',
  'circle of life': '⭕ 🔗 🌱',
  'set fire to the rain': '🔥 🔗 🌧️'
};
// Tablodaki Türkçe karakterli anahtarlar ('yüzük', 'iki yabancı' …) sorguda sadeleştirilmiş halle aranır; ikisi aynı biçime çevrilir.
for (const k of Object.keys(songEmojiByTitle)) {
  const nk = String(k).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  if (nk !== k) { songEmojiByTitle[nk] = songEmojiByTitle[k]; delete songEmojiByTitle[k]; }
}
const emojiCount = value => (String(value || '').match(/\p{Extended_Pictographic}/gu) || []).length;
const foldEmojiTitle = value => String(value || '').toLocaleLowerCase('tr-TR').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
bank.EMOJI_BANK = bank.EMOJI_BANK.map(item => {
  if (item.c === 'Şarkı') {
    const candidates = [item.x, ...(Array.isArray(item.a) ? item.a : [])].map(foldEmojiTitle);
    const key = candidates.find(value => songEmojiByTitle[value]);
    if (key) return { ...item, t: songEmojiByTitle[key] };
    // Yeni eklenen şarkılar için kelime sayısına göre nötr olmayan, kelime-başı sembol.
    const title = String(item.x || (item.a && item.a[0]) || '').trim();
    const words = title.split(/\s+/).filter(Boolean);
    const fallback = words.map(word => {
      const w = foldEmojiTitle(word);
      return ({ ask: '❤️', love: '❤️', night: '🌙', light: '💡', rain: '🌧️', fire: '🔥', sky: '🌌', sun: '☀️', moon: '🌙', star: '⭐', world: '🌍', time: '⏳', dream: '💭', heart: '❤️', flower: '🌸', flowers: '💐', baby: '👶', dance: '💃', dance: '💃', kuzu: '🐑', aşk: '❤️', ay: '🌙', gül: '🌹', deniz: '🌊', gece: '🌃', ışık: '💡', yalnızlık: '🧍', yol: '🛣️', ateş: '🔥' })[w] || '🔤';
    });
    return { ...item, t: fallback.join(' ') || '🎵' };
  }
  const existing = String(item.t || '');
  const count = emojiCount(existing);
  if (count >= 5) return item;
  const trailer = emojiTrailers[item.c] || ['🔍','💡','⭐','🎯','🎉'];
  const add = []; // ilgisiz dolgu emojileri cevabı bulandırıyordu
  return { ...item, t: [existing, ...add].filter(Boolean).join(' ') };
});

// Birebir yinelenen sorular (aynı metin, şık ve cevap) havuzda iki kat ağırlık almasın; ilk kayıt kalır.
for (const key of ['TF_BANK', 'QUIZ_BANK', 'CLOSEST_BANK', 'EMOJI_BANK', 'WYR_BANK', 'ML_BANK']) {
  const seen = new Set();
  bank[key] = bank[key].filter(q => { const id = JSON.stringify([q.t, q.o, q.v, q.a]); return seen.has(id) ? false : Boolean(seen.add(id)); });
}
// Cevabı aynı olan emoji bilmeceleri, havuz bitmeden ikinci kez sorulmasın (içerik silinmez).
bank.EMOJI_BANK = bank.EMOJI_BANK.map(q => ({ ...q, id: 'emoji:' + foldEmojiTitle((q.a && q.a[0]) || q.x || q.t) }));


const PORT = process.env.PORT || 3000;
const visitors = require('./visitors');

const awards = require('./awards');
const laser = require('./laser');
const duel321 = require('./duel321');
const routeGame = require('./route-game');
const party = require('./party-games');
const ybBank = require('./data/yilbasi-bank');
const puanlama = require('./puanlama');
const extras = require('./extras');
const { setTimeout, clearTimeout } = require('./room-clock');
const MIX_ALLOWED = new Set(['ibre', 'tanima', 'kimyazdi', 'uyum', 'ansiklopedi', 'bomba', 'ikiharf', 'isimsehir', 'haritabul', 'ikidogru', 'ikiyanlis', 'bizim', 'rota', 'tf', 'closest', 'priceguess', 'comparison', 'celebrityage', 'careerpath', 'quiz', 'liar', 'wyr', 'ml', 'emoji', 'song', 'songburst', 'film', 'pixel', 'wordle', 'kelimelik', 'bagdastirici', 'palavra', 'survey', 'nadir', 'bigger', 'animation', 'records', 'proverb', 'quote', 'plate', 'uniqueanswer', 'shadetile', 'mastermind', 'lightsout', 'smallestunique', 'locationmemory', 'lasermirrors', 'fillvessel', 'timefeel', 'needlestop', 'different', 'logo', 'celebrity', 'celebritytr', 'celebrityworld', 'celebmerge', 'footballer', 'clublogo', 'flag', 'universe', 'yks', 'guessarena']);
const MIX_FORBIDDEN = new Set(['quoridor', 'quoridor4', 'codenames', 'werewolf', 'imposter', 'tabu', 'tombala']);
const ALL_GAMES = new Set([
  'quoridor', 'quoridor4',
  'ibre', 'tanima', 'kimyazdi', 'uyum', 'duel321', 'rota', 'ansiklopedi', 'bomba', 'ikiharf', 'isimsehir', 'haritabul', 'ikidogru', 'ikiyanlis', 'bizim',
  'tf', 'closest', 'priceguess', 'comparison', 'guessarena', 'quiz', 'liar', 'wyr', 'ml', 'emoji',
  'codenames', 'werewolf', 'imposter', 'song', 'songburst', 'film', 'pixel', 'logo', 'celebrity', 'celebritytr', 'celebrityworld', 'celebmerge', 'footballer', 'clublogo', 'flag', 'universe', 'yks',
  'wordle', 'kelimelik', 'bagdastirici', 'palavra', 'survey', 'nadir', 'bigger', 'animation', 'records', 'proverb', 'quote', 'plate', 'uniqueanswer', 'shadetile', 'mastermind', 'lightsout', 'smallestunique', 'locationmemory', 'lasermirrors', 'fillvessel', 'timefeel', 'needlestop', 'different', 'tabu', 'tombala', 'auction', 'celebrityage', 'careerpath', 'battleship'
]);

const CULTURAL_GAMES = {
  proverb: [
    {t:'Damlaya damlaya ___ olur.',o:['göl','deniz','ırmak','pınar'],v:0,x:'Damlaya damlaya göl olur.'},
    {t:'Acele işe ___ karışır.',o:['şeytan','kader','şans','kaza'],v:0,x:'Acele işe şeytan karışır.'},
    {t:'Sakla samanı, gelir ___.',o:['zamanı','baharı','hasadı','kış günü'],v:0,x:'Sakla samanı, gelir zamanı.'},
    {t:'Komşu komşunun ___ muhtaçtır.',o:['külüne','suyuna','ekmeğine','sesine'],v:0,x:'Komşu komşunun külüne muhtaçtır.'},
    {t:'Ne ekersen ___ biçersin.',o:['onu','onu da','sonra','bugün'],v:0,x:'Ne ekersen onu biçersin.'}
  ],
  quote: [
    {t:'“Benim adım Hıdır, elimden gelen budur.” sözü hangi Yeşilçam komedi geleneğiyle özdeşleşmiştir?',o:['Kemal Sunal filmleri','Hababam Sınıfı','Şener Şen dramları','Tarık Akan filmleri'],v:0,x:'Kemal Sunal komedileri'},
    {t:'“Eşkıya” (1996) filminde Baran karakterini kim canlandırır?',o:['Kemal Sunal','Şener Şen','Tarık Akan','Kadir İnanır'],v:1,x:'Baran’ı Şener Şen canlandırır.'},
    {t:'“Bana bir masal anlat baba” repliği hangi dizinin jeneriğiyle hatırlanır?',o:['İkinci Bahar','Süper Baba','Bizimkiler','Mahallenin Muhtarları'],v:1,x:'Süper Baba'},
    {t:'“Avrupa Yakası”nda Burhan Altıntop karakterini kim canlandırır?',o:['Engin Günaydın','Ata Demirer','Gülse Birsel','Hale Caneroğlu'],v:0,x:'Engin Günaydın'}
  ],
  plate: [
    {t:'“06” plaka kodu hangi şehre aittir?',o:['Ankara','İzmir','Eskişehir','Konya'],v:0,x:'Ankara'},
    {t:'“35” plaka kodu hangi şehirdir?',o:['Manisa','İzmir','Aydın','Muğla'],v:1,x:'İzmir'},
    {t:'“16” plaka koduyla bilinen şehir hangisidir?',o:['Bursa','Balıkesir','Sakarya','Kocaeli'],v:0,x:'Bursa'},
    {t:'“27” plaka kodu hangi şehre aittir?',o:['Şanlıurfa','Adana','Gaziantep','Kahramanmaraş'],v:2,x:'Gaziantep'},
    {t:'“61” plaka kodu hangi şehrindir?',o:['Rize','Trabzon','Ordu','Giresun'],v:1,x:'Trabzon'}
  ]
};

const AV = ['🦊','🐼','🐸','🦄','🐙','🐯','🐵','🦁','🐨','🐧','🐲','🐺','🐹','🐻','🐰','🦋','🐢','🐬','🦖'];
const TEAMS = [['Kırmızı', '#ef4444'], ['Mavi', '#3b82f6'], ['Yeşil', '#22c55e'], ['Turuncu', '#f59e0b']];
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rooms = new Map();
const REACT_EMOJI = ['😂', '🔥', '👏', '😮', '😭', '😎', '🤔', '❤️', '💀', '🎉'];
const REACT_MSGS = ['Hazırım! ✅', 'Biraz bekleyin ⏳', 'Rövanş! 🔁', 'Bu çok kolaydı 😎', 'Şanslıydın 🍀', 'Aferin! 👏', 'Yine mi ben? 😅', 'Tekrar okuyun lütfen 🙏', 'Bu soru haksızlık 😤', 'Tebrikler şampiyon 🏆'];

const megaContent = require('./data/mega-content');
megaContent.apply(bank, CULTURAL_GAMES);
const plusContent = require('./data/plus-content');
plusContent.apply(bank, CULTURAL_GAMES);
const yeniIcerik = require('./yeni-icerik');
yeniIcerik.apply(bank);
yeniIcerik.apply2(bank, CULTURAL_GAMES);

const customCatalog = {
  music: (() => { const all = [...bank.MUSIC_BANK.map(({ notes, ...m }) => m), ...extra.MUSIC, ...musicExpansion, ...songWave, ...contentAdditions.songs.map((m, i) => ({ id: `m_add_${i+1}`, title: m.title, artist: m.artist, lang: 'tr', genres: [m.genre === 'rap' ? 'Türkçe Rap' : m.genre === 'rock' ? 'Rock' : m.genre === 'Alternatif' ? 'Alternatif' : 'Türkçe Pop', 'Karışık'], year: 0, d: i % 3 === 0 ? 'easy' : i % 3 === 1 ? 'medium' : 'hard', pop: 'high' }))]; const seen = new Set(); return require('./data/music-fix')(all).filter(m => { const k = `${String(m.title).toLocaleLowerCase('tr')}|${String(m.artist).toLocaleLowerCase('tr')}`; if (seen.has(k)) return false; seen.add(k); return true; }); })(),
  imposter: [...bank.IMPOSTER_BANK],
  codenames: {
    easy: [...bank.CODENAMES_WORDS.easy],
    medium: [...bank.CODENAMES_WORDS.medium],
    hard: [...bank.CODENAMES_WORDS.hard],
  },
  artistsTr: [...new Set([...bank.TURKISH_ARTISTS, ...extra.ARTISTS_TR, ...musicExpansion.map(x => x.artist)])],
  artistsEn: [...new Set([...bank.FOREIGN_ARTISTS, ...extra.ARTISTS_EN])],
  musicCategories: [...new Set([...bank.MUSIC_CATEGORIES, 'Türkçe', 'Yabancı', 'Manifest', 'Oğuzhan Koç', 'Tarkan', 'Sezen Aksu', 'Mabel Matiz', 'Hadise', 'Edis', 'Gülşen', 'Sertab Erener', 'Yalın', 'Kenan Doğulu', 'Mustafa Sandal', 'Ajda Pekkan', 'Athena', 'Şebnem Ferah', 'Emre Aydın', 'Pinhani', 'Gripin', 'Model', 'Madrigal', 'Yüzyüzeyken Konuşuruz', 'Adamlar', 'Motive', 'Uzi', 'Ezhel', 'Ceza', 'Sagopa Kajmer', 'Lvbel C5', 'Güneş', 'Reynmen', 'Taylor Swift', 'The Weeknd', 'Dua Lipa', 'Ed Sheeran', 'Billie Eilish', 'Eminem', 'Adele', 'Coldplay', 'Queen', 'Linkin Park', 'Rihanna', 'Beyoncé', 'Bruno Mars', 'Drake', 'Harry Styles', 'Imagine Dragons', 'Maroon 5', 'Türkçe Rock'])],
};

const newCode = () => {
  let c;
  do {
    c = Array.from({ length: 5 }, () => ABC[crypto.randomInt(ABC.length)]).join('');
  } while (rooms.has(c));
  return c;
};
const clean = (s, max = 12) => String(s || '').replace(/[<>]/g, '').trim().slice(0, max);
const norm = media.fold;
const shuffle = a => {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
const clamp = (v, a, b, d) => {
  const n = Math.round(+v);
  return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d;
};
// Kendi sabit süresi olan oyunlar: lobideki "Tur süresi" ve zorluk çarpanı bunları etkilemez.
const OWN_TIME_SEC = { film: 23, pixel: 15, wordle: 90, rota: routeGame.SEC, ...party.SEC };
const OWN_TIME_GAMES = new Set([...Object.keys(OWN_TIME_SEC), 'careerpath', 'mastermind', 'bigger', 'timefeel', 'needlestop']);
const diffSec = (baseSec, diff) => {
  if (diff === 'easy') return Math.min(90, Math.round(baseSec * 1.25));
  if (diff === 'hard') return Math.max(8, Math.round(baseSec * 0.78));
  return baseSec;
};
const filterByDiff = (items, diff) => {
  if (!Array.isArray(items) || !items.length) return [];
  const exact = items.filter(x => x.d === diff);
  if (exact.length >= 2) return exact;
  if (diff === 'easy') {
    const f = items.filter(x => x.d === 'easy' || x.d === 'medium');
    return f.length ? f : items;
  }
  if (diff === 'hard') {
    const f = items.filter(x => x.d === 'hard' || x.d === 'medium');
    return f.length ? f : items;
  }
  return items;
};

const akey = (r, p) => ((r.game === 'closest' || r.game === 'priceguess' || r.game === 'celebrityage' || r.game === 'guessarena') && r.mode === 'team' ? 't' + p.team : p.id);
const activePlayers = r => [...r.players.values()].filter(p => p.on);
const allDone = r => {
  if (r.game === 'barricade' || quoGame(r.game)) return false;
  const act = activePlayers(r);
  if (!act.length) return false;
  if (r.game === 'codenames' && r.cn) {
    return false;
  }
  if (r.game === 'werewolf') return false; // aşamaları kendi süresi ve oylaması ilerletir
  return act.every(p => r.ans.has(akey(r, p)));
};
const me = s => {
  const r = rooms.get(s.data.code);
  const p = r && r.players.get(s.data.id);
  return p ? [r, p] : [];
};

// Katılımcılara gösterilen oda ayarları: yalnızca bilinen alanlar, güvenli değerler.
const SHARED_KEYS = ['difficulty', 'mode', 'teams', 'arenaRounds', 'imposterCount', 'wordLength', 'kelimeCategory', 'biggerCategory', 'rounds', 'time', 'mixRoundsPerGame', 'mixGameRounds', 'cats', 'musicFilter', 'filmFilter', 'tabuRounds', 'tabuShowGuessers', 'preset', 'answerMode'];
function safeValue(v, depth = 0) {
  if (typeof v === 'boolean' || Number.isFinite(v)) return v;
  if (typeof v === 'string') return v.replace(/[<>"`]/g, '').slice(0, 60);
  if (depth > 1 || !v || typeof v !== 'object') return null;
  if (Array.isArray(v)) return v.slice(0, 80).map(x => safeValue(x, depth + 1));
  return Object.fromEntries(Object.entries(v).slice(0, 80).filter(([k]) => /^\w{1,30}$/.test(k)).map(([k, x]) => [k, safeValue(x, depth + 1)]));
}
function cleanSettings(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return Object.fromEntries(SHARED_KEYS.filter(k => raw[k] !== undefined).map(k => [k, safeValue(raw[k])]));
}

function sanitizeMusicFilter(raw) {
  const f = raw && typeof raw === 'object' ? raw : {};
  const cats = Array.isArray(f.categories) ? f.categories.map(x => String(x)).slice(0, 12) : [];
  const artists = Array.isArray(f.artists) ? f.artists.map(x => String(x)).slice(0, 25) : [];
  const lang = ['all', 'tr', 'en'].includes(f.lang) ? f.lang : 'all';
  const minYear = f.minYear ? clamp(f.minYear, 1950, 2026, 1950) : null;
  const maxYear = f.maxYear ? clamp(f.maxYear, 1950, 2026, 2026) : null;
  const onlyPopular = Boolean(f.onlyPopular);
  const randomMix = Boolean(f.randomMix);
  return { categories: cats, artists, lang, minYear, maxYear, onlyPopular, randomMix };
}

function getFilteredMusic(r, diff) {
  const mf = sanitizeMusicFilter(r.cfg && r.cfg.musicFilter);
  let pool = customCatalog.music.filter(m => {
    if (mf.lang === 'tr' && m.lang !== 'tr') return false;
    if (mf.lang === 'en' && m.lang !== 'en') return false;
    if (mf.onlyPopular && m.pop !== 'high') return false;
    if (mf.minYear && m.year < mf.minYear) return false;
    if (mf.maxYear && m.year > mf.maxYear) return false;
    if (!mf.randomMix && mf.categories.length && !mf.categories.includes('Karışık')) {
      const hasCat = m.genres.some(g => mf.categories.includes(g)) || mf.categories.includes(m.artist) || (mf.categories.includes('Türkçe') && m.lang === 'tr') || (mf.categories.includes('Yabancı') && m.lang === 'en');
      if (!hasCat) return false;
    }
    if (!mf.randomMix && mf.artists.length) {
      if (!mf.artists.includes(m.artist)) return false;
    }
    return true;
  });
  if (!pool.length) pool = [...customCatalog.music];
  const dPool = filterByDiff(pool, diff);
  return dPool.length ? dPool : pool;
}


// Şarkı çoktan seçmeli seçenekleri yalnızca aynı sanatçının gerçek katalog kayıtlarından üret.
// "Çağrı Ergun" paketinde ilk nakarat turunda mutlaka bu şarkı sorulur.
const PINNED_SONG = { id: 'pin_ergun_gitme_benden', appleId: '1880638051', title: 'Gitme Benden', artist: 'Çağrı Ergün', lang: 'tr', genres: ['Türkçe Pop'] };
function pinnedSongChoices() {
  const others = [...new Set(customCatalog.music.filter(m => m.lang === 'tr' && m.title && !/^https?:/i.test(m.title) && norm(m.title) !== norm(PINNED_SONG.title)).map(m => m.title))];
  const options = shuffle([PINNED_SONG.title, ...shuffle(others).slice(0, 3)]);
  return { options, correctIndex: options.indexOf(PINNED_SONG.title) };
}

function buildSongChoices(item) {
  const artistKey = norm(item.artist);
  const sameArtist = customCatalog.music.filter(m =>
    norm(m.artist) === artistKey && m.lang === item.lang && m.title &&
    !/^https?:\/\//i.test(String(m.title))
  );
  const unique = [];
  const seen = new Set();
  for (const song of sameArtist) {
    const key = norm(song.title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(song.title);
  }
  if (unique.length < 3) return null;
  const distractors = shuffle(unique.filter(title => norm(title) !== norm(item.title))).slice(0, 3);
  const options = shuffle([item.title, ...distractors]);
  return options.length >= 2 ? { options, correctIndex: options.findIndex(title => norm(title) === norm(item.title)) } : null;
}

const sanitizeFilmFilter = filmGame.sanitizeFilter;

function getFilteredFilms(r, diff) {
  // Kareden Filmi Bil kendi kataloğunu kullanır (data/film). Kategori + seri seçimleri "ya da" ile birleşir.
  const pool = filmGame.filterPool(r.cfg && r.cfg.filmFilter);
  const dPool = filterByDiff(pool, diff);
  return dPool.length ? dPool : pool;
}

function createRandomMixSchedule(roundCounts) {
  const schedule = [];
  for (const [gameId, count] of Object.entries(roundCounts)) {
    for (let i = 0; i < count; i++) schedule.push(gameId);
  }
  // Her bir turu ayrı ayrı karıştır: aynı oyun arka arkaya gelebilir.
  return shuffle(schedule);
}

function getActiveGameId(r) {
  if (r.mix && r.mix.active) {
    return r.mix.schedule[r.mix.step] || r.game;
  }
  return r.game;
}

function getActiveDifficulty(r) {
  return (r.cfg && ['easy', 'medium', 'hard'].includes(r.cfg.difficulty)) ? r.cfg.difficulty : 'medium';
}

// Üst üste doğru cevap serisi: 3 ve üzeri her doğruda +10'a kadar puan (yalnızca bireysel modda).
const SERIES_GAMES = new Set(['bizim','rota','tf','quiz','comparison','liar','animation','records','proverb','quote','plate','yks','logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe','shadetile','locationmemory','lasermirrors','emoji','song','songburst','film','pixel','careerpath','wordle','kelimelik']);
function applyStreaks(r, g, q, got) {
  if (r.mode === 'team' || !SERIES_GAMES.has(g) || q.skipped || q.title === 'Kaynak bulunamadı') return [];
  const media = ['emoji','song','songburst','film','pixel','careerpath'].includes(g);
  const hot = [];
  for (const p of r.players.values()) {
    const a = r.ans.get(p.id);
    const ok = g === 'rota' ? Boolean(r.route && r.route.solved.has(p.id))
      : g === 'wordle' ? Boolean(r.wordle && r.wordle.solved.has(p.id))
      : g === 'kelimelik' ? Boolean(r.kelimelik && r.kelimelik.solved.has(p.id))
      : Boolean(a && (media ? a.ok : a.v === q.v));
    p.streak = ok ? (p.streak || 0) + 1 : 0;
    // Seri bonusu küçük tutulur ve tur toplamı 100'ü geçmez.
    const bonus = Math.min(10, 100 - (got.get(p.id) || 0));
    if (p.streak >= 3 && bonus > 0) { p.score += bonus; hot.push({ n: p.name, av: p.av, k: p.streak, bonus }); }
  }
  return hot.sort((a, b) => b.k - a.k);
}

function speedBonus(r, answer, cap = 120) {
  if (!answer || !Number.isFinite(answer.t)) return 0;
  const elapsed = Math.max(0, answer.t - (r.startedAt || (r.deadline - (r.activeSec || 20) * 1000)));
  const duration = Math.max(1, (r.activeSec || 20) * 1000);
  return Math.max(0, Math.round(cap * (1 - elapsed / duration)));
}

function givePoints(r, p, pts) {
  if (!p || !pts) return;
  if (r.mode === 'team' && p.team != null && r.teams[p.team]) {
    r.teams[p.team].score += pts;
  } else {
    p.score += pts;
  }
}

function initCodenames(r) {
  r.ans = new Map();
  const diff = getActiveDifficulty(r);
  const ps = [...r.players.values()];
  r.mode = 'team';
  r.teams = [
    { name: 'Kırmızı', color: '#ef4444', score: 0 },
    { name: 'Mavi', color: '#3b82f6', score: 0 }
  ];
  const shuffledPlayers = shuffle(ps);
  shuffledPlayers.forEach((p, i) => {
    p.team = i % 2;
    p.spymaster = false;
  });
  const redSpies = shuffledPlayers.filter(p => p.team === 0);
  const blueSpies = shuffledPlayers.filter(p => p.team === 1);
  if (redSpies[0]) redSpies[0].spymaster = true;
  if (blueSpies[0]) blueSpies[0].spymaster = true;

  const baseWords = customCatalog.codenames[diff] || customCatalog.codenames.medium;
  const allW = shuffle([...new Set([...baseWords, ...customCatalog.codenames.easy, ...customCatalog.codenames.medium])]);
  const usedSet = new Set(r.usedKeys || []);
  const fresh = allW.filter(w => !usedSet.has('cn:' + w));
  const chosenWords = [...fresh, ...allW.filter(w => usedSet.has('cn:' + w))].slice(0, 25);
  chosenWords.forEach(w => r.usedKeys.add('cn:' + w));

  const firstTeam = crypto.randomInt(2);
  const secondTeam = firstTeam === 0 ? 1 : 0;
  const types = [
    ...Array(9).fill(firstTeam === 0 ? 'red' : 'blue'),
    ...Array(8).fill(secondTeam === 0 ? 'red' : 'blue'),
    ...Array(7).fill('neutral'),
    'assassin'
  ];
  const keyMap = shuffle(types);
  const redTotal = keyMap.filter(t => t === 'red').length;
  const blueTotal = keyMap.filter(t => t === 'blue').length;

  r.cn = {
    cards: chosenWords.map((word, idx) => ({
      idx,
      word,
      type: keyMap[idx],
      revealed: false,
      byTeam: null
    })),
    turnTeam: firstTeam,
    clue: null,
    guessesLeft: 0,
    redLeft: redTotal,
    blueLeft: blueTotal,
    winnerTeam: null,
    reason: '',
    log: [`Oyun başladı! İlk sıra ${firstTeam === 0 ? 'Kırmızı' : 'Mavi'} takımda.`]
  };
  r.phase = 'question';
  r.round = 1;
}

function initWerewolf(r) {
  r.ans = new Map();
  const ps = [...r.players.values()];
  const count = ps.length;
  const wolfCount = count >= 10 ? 3 : count >= 7 ? 2 : 1;
  const rolePool = ['doctor', 'detective'];
  for (let i = 0; i < wolfCount; i++) rolePool.push('werewolf');
  while (rolePool.length < count) rolePool.push('villager');

  const assigned = shuffle(rolePool);
  ps.forEach((p, idx) => {
    p.role = assigned[idx];
    p.alive = true;
    p.score = 0;
  });

  const nightSec = diffSec(r.cfg.time || 25, getActiveDifficulty(r));
  r.ww = {
    dayNum: 1,
    subPhase: 'night',
    nightActions: { wolfTarget: null, wolfVotes: new Map(), doctorSave: null, detectiveCheck: null },
    votes: new Map(),
    lastNightSummary: '',
    lastVoteSummary: '',
    winner: null,
    history: [`1. Gece başladı. Roller gizlice dağıtıldı (${wolfCount} Vampir, 1 Doktor, 1 Dedektif).`],
    durations: {
      night: clamp(r.cfg.wwNight, 10, 90, nightSec),
      day: clamp(r.cfg.wwDay, 15, 180, 45),
      vote: clamp(r.cfg.wwVote, 10, 120, 25),
    }
  };
  r.phase = 'question';
  r.round = 1;
  r.deadline = Date.now() + r.ww.durations.night * 1000;
  r.timer = setTimeout(() => resolveWerewolfNight(r), r.ww.durations.night * 1000);
}

function checkWerewolfWin(r) {
  const alive = [...r.players.values()].filter(p => p.alive);
  const wolves = alive.filter(p => p.role === 'werewolf');
  const others = alive.filter(p => p.role !== 'werewolf');
  if (wolves.length === 0) {
    r.ww.winner = 'villagers';
    r.ww.subPhase = 'ended';
    r.ww.history.push('Tüm vampirler elendi! Köylüler kazandı.');
    for (const p of r.players.values()) {
      if (p.role !== 'werewolf') p.score += 100;
    }
    finish(r);
    return true;
  }
  if (wolves.length >= others.length) {
    r.ww.winner = 'werewolves';
    r.ww.subPhase = 'ended';
    r.ww.history.push('Vampirler sayısal üstünlüğü ele geçirdi! Vampirler kazandı.');
    for (const p of r.players.values()) {
      if (p.role === 'werewolf') p.score += 100;
    }
    finish(r);
    return true;
  }
  return false;
}

function resolveWerewolfNight(r) {
  if (!r.ww || r.phase !== 'question' || r.ww.subPhase !== 'night') return;
  clearTimeout(r.timer);
  const na = r.ww.nightActions;
  const wolfTally = new Map();
  for (const targetId of (na.wolfVotes || new Map()).values()) wolfTally.set(targetId, (wolfTally.get(targetId) || 0) + 1);
  const rankedWolfTargets = [...wolfTally.entries()].sort((a,b) => b[1]-a[1]);
  const topWolf = rankedWolfTargets[0];
  const tiedWolfTargets = topWolf && rankedWolfTargets[1] && rankedWolfTargets[1][1] === topWolf[1];
  const agreedTargetId = topWolf && topWolf[1] > 0 && !tiedWolfTargets ? topWolf[0] : (wolfTally.size ? null : na.wolfTarget);
  const target = agreedTargetId ? r.players.get(agreedTargetId) : null;
  const saved = na.doctorSave && na.doctorSave === agreedTargetId;

  let summary = '';
  if (target && target.alive && !saved) {
    target.alive = false;
    summary = `Gece ${target.name} (${target.av}) vampirler tarafından oyun dışı bırakıldı.`;
  } else if (target && saved) {
    summary = `Gece bir saldırı gerçekleşti ancak Doktor müdahalesiyle kurtarıldı!`;
  } else {
    summary = `Gece sessiz geçti, kimse oyun dışı kalmadı.`;
  }
  r.ww.lastNightSummary = summary;
  r.ww.history.push(`${r.ww.dayNum}. Gece Sonucu: ${summary}`);
  r.ww.nightActions = { wolfTarget: null, wolfVotes: new Map(), doctorSave: null, detectiveCheck: null };

  if (checkWerewolfWin(r)) return;

  r.ww.subPhase = 'day_discuss';
  r.deadline = Date.now() + r.ww.durations.day * 1000;
  push(r);
  r.timer = setTimeout(() => startWerewolfVote(r), r.ww.durations.day * 1000);
}

function startWerewolfVote(r) {
  if (!r.ww || r.phase !== 'question' || r.ww.subPhase === 'ended') return;
  clearTimeout(r.timer);
  r.ww.subPhase = 'day_vote';
  r.ww.votes = new Map();
  r.ww.history.push(`${r.ww.dayNum}. Gün oylaması başladı.`);
  r.deadline = Date.now() + r.ww.durations.vote * 1000;
  push(r);
  r.timer = setTimeout(() => resolveWerewolfVote(r), r.ww.durations.vote * 1000);
}

function resolveWerewolfVote(r) {
  if (!r.ww || r.phase !== 'question' || r.ww.subPhase !== 'day_vote') return;
  clearTimeout(r.timer);
  const counts = new Map();
  for (const [, tid] of r.ww.votes) {
    if (!tid) continue;
    counts.set(tid, (counts.get(tid) || 0) + 1);
  }
  let topVotes = 0;
  let topIds = [];
  for (const [tid, c] of counts) {
    if (c > topVotes) {
      topVotes = c;
      topIds = [tid];
    } else if (c === topVotes) {
      topIds.push(tid);
    }
  }

  let vSummary = '';
  if (topIds.length === 1 && topVotes > 0) {
    const eliminated = r.players.get(topIds[0]);
    if (eliminated && eliminated.alive) {
      eliminated.alive = false;
      vSummary = `Oylama sonucu ${eliminated.name} (${eliminated.av}) ${topVotes} oyla elendi!`;
    }
  } else if (topIds.length > 1 && topVotes > 0) {
    vSummary = `Oylamada eşitlik (${topVotes} oy) çıktı; kimse elenmedi.`;
  } else {
    vSummary = `Oylama yapılmadı veya geçerli oy çıkmadı; kimse elenmedi.`;
  }

  r.ww.lastVoteSummary = vSummary;
  r.ww.history.push(`${r.ww.dayNum}. Gün Oylaması: ${vSummary}`);

  if (checkWerewolfWin(r)) return;

  r.ww.dayNum++;
  r.ww.subPhase = 'night';
  r.ans = new Map();
  r.ww.history.push(`${r.ww.dayNum}. Gece başladı.`);
  r.deadline = Date.now() + r.ww.durations.night * 1000;
  push(r);
  r.timer = setTimeout(() => resolveWerewolfNight(r), r.ww.durations.night * 1000);
}

function initImposter(r) {
  r.ans = new Map();
  const diff = getActiveDifficulty(r);
  const ps = [...r.players.values()];
  const impCount = clamp(r.cfg.imposterCount, 1, Math.max(1, Math.floor((ps.length - 1) / 2)), 1);

  const pool = filterByDiff(customCatalog.imposter, diff);
  const unused = pool.filter(x => !r.usedKeys.has('imp:' + x.common + ':' + x.imposter));
  const source = unused.length ? unused : pool;
  const pick = source[crypto.randomInt(source.length)];
  r.usedKeys.add('imp:' + pick.common + ':' + pick.imposter);

  const shuffledIds = shuffle(ps.map(p => p.id));
  const impSet = new Set(shuffledIds.slice(0, impCount));

  ps.forEach(p => {
    p.isImposter = impSet.has(p.id);
    p.secretWord = p.isImposter ? pick.imposter : pick.common;
  });

  const sec = diffSec(r.cfg.time || 30, diff);
  r.imp = {
    category: pick.c,
    commonWord: pick.common,
    imposterWord: pick.imposter,
    impCount,
    clues: [],
    votes: new Map(),
    subPhase: 'clues',
    guessAttempted: false,
    winnerSide: null,
  };
  r.phase = 'question';
  r.round = 1;
  r.deadline = Date.now() + sec * 1000;
  r.timer = setTimeout(() => startImposterVote(r), sec * 1000);
}

function startImposterVote(r) {
  if (!r.imp || r.phase !== 'question' || r.imp.subPhase !== 'clues') return;
  clearTimeout(r.timer);
  const sec = diffSec(r.cfg.time || 30, getActiveDifficulty(r));
  const voteSec = Math.max(15, Math.round(sec * 0.7));
  r.imp.subPhase = 'vote';
  r.deadline = Date.now() + voteSec * 1000;
  push(r);
  r.timer = setTimeout(() => resolveImposterVote(r), voteSec * 1000);
}

function resolveImposterVote(r) {
  if (!r.imp || r.phase !== 'question') return;
  clearTimeout(r.timer);
  const tally = new Map();
  for (const [, tid] of r.imp.votes) {
    if (!tid) continue;
    tally.set(tid, (tally.get(tid) || 0) + 1);
  }
  let maxV = 0;
  let topIds = [];
  for (const [tid, c] of tally) {
    if (c > maxV) {
      maxV = c;
      topIds = [tid];
    } else if (c === maxV) {
      topIds.push(tid);
    }
  }
  const caught = topIds.length === 1 && maxV > 0 && r.players.get(topIds[0]) && r.players.get(topIds[0]).isImposter;
  if (caught) {
    if (r.cfg.imposterGuessBonus && !r.imp.guessAttempted) {
      r.imp.subPhase = 'guess_common';
      r.imp.caughtTargetId = topIds[0];
      r.deadline = Date.now() + 15000;
      push(r);
      r.timer = setTimeout(() => finalizeImposterResult(r, false), 15000);
      return;
    }
    finalizeImposterResult(r, true);
  } else {
    finalizeImposterResult(r, false);
  }
}

function finalizeImposterResult(r, crewWon) {
  if (!r.imp) return;
  clearTimeout(r.timer);
  r.imp.winnerSide = crewWon ? 'crew' : 'imposter';
  const rows = [];
  for (const p of r.players.values()) {
    const pts = crewWon === !p.isImposter ? 100 : 0;
    p.score += pts;
    rows.push({
      n: p.name,
      av: p.av,
      v: (p.isImposter ? '🕵️ Imposter (' : '✅ Ortak (') + (p.secretWord || '') + ')',
      pts
    });
  }
  rows.sort((a, b) => b.pts - a.pts);
  r.rev = {
    v: `Ortak Kelime: ${r.imp.commonWord} · Imposter Kelimesi: ${r.imp.imposterWord}`,
    x: crewWon ? 'Normal oyuncular Imposter’ı yakaladı!' : 'Imposter izini kaybettirdi ve kazandı!',
    rows
  };
  r.phase = 'reveal';
  push(r);
  r.timer = setTimeout(() => finish(r), 7000);
}

const PRICE_GUESS_BANK = [
  {d:'easy',c:'Sosyal Medya',t:'Cristiano Ronaldo’nun Instagram takipçi sayısı yaklaşık kaç milyondur?',v:650,u:'milyon takipçi',x:'Takipçi sayıları zamanla değişir; soru yaklaşık oyun referansıdır.'},
  {d:'easy',c:'Sosyal Medya',t:'Taylor Swift’in Instagram takipçi sayısı yaklaşık kaç milyondur?',v:280,u:'milyon takipçi',x:'Takipçi sayıları zamanla değişir; soru yaklaşık oyun referansıdır.'},
  {d:'medium',c:'Sosyal Medya',t:'Selena Gomez’in Instagram takipçi sayısı yaklaşık kaç milyondur?',v:420,u:'milyon takipçi',x:'Takipçi sayıları zamanla değişir; soru yaklaşık oyun referansıdır.'},
  {d:'medium',c:'Sosyal Medya',t:'Messi’nin Instagram takipçi sayısı yaklaşık kaç milyondur?',v:500,u:'milyon takipçi',x:'Takipçi sayıları zamanla değişir; soru yaklaşık oyun referansıdır.'},
  {d:'easy',c:'Servet',t:'Taylor Swift’in tahmini serveti yaklaşık kaç milyon ABD dolarıdır?',v:1600,u:'milyon USD',x:'Ünlü servetleri doğrulanmış kişisel finans verileri değil, kamuya açık tahminlerdir.'},
  {d:'medium',c:'Servet',t:'Rihanna’nın tahmini serveti yaklaşık kaç milyon ABD dolarıdır?',v:1400,u:'milyon USD',x:'Ünlü servetleri doğrulanmış kişisel finans verileri değil, kamuya açık tahminlerdir.'},
  {d:'hard',c:'Servet',t:'Jay-Z’nin tahmini serveti yaklaşık kaç milyon ABD dolarıdır?',v:2500,u:'milyon USD',x:'Ünlü servetleri doğrulanmış kişisel finans verileri değil, kamuya açık tahminlerdir.'},
  {d:'easy',c:'Makyaj & Kozmetik',t:'Orta segment bir Maybelline maskaranın Türkiye satış fiyatı yaklaşık kaç TL olabilir?',v:450,u:'TL',x:'Fiyatlar mağaza, kampanya ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Makyaj & Kozmetik',t:'Bir MAC rujun Türkiye satış fiyatı yaklaşık kaç TL olabilir?',v:1300,u:'TL',x:'Fiyatlar mağaza, kampanya ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Makyaj & Kozmetik',t:'Bir Dior lip gloss ürününün Türkiye satış fiyatı yaklaşık kaç TL olabilir?',v:2200,u:'TL',x:'Fiyatlar mağaza, kampanya ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'easy',c:'Teknoloji',t:'Yeni bir Apple AirPods giriş seviyesi modelin fiyatı yaklaşık kaç TL olabilir?',v:6500,u:'TL',x:'Fiyatlar model ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Oyuncak & LEGO',t:'Orta boy bir LEGO City setinin fiyatı yaklaşık kaç TL olabilir?',v:1800,u:'TL',x:'Setin parça sayısı ve satış yerine göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Oyuncak & LEGO',t:'Büyük bir LEGO Technic süper araba setinin fiyatı yaklaşık kaç TL olabilir?',v:22000,u:'TL',x:'Setin parça sayısı ve satış yerine göre değişir; yaklaşık oyun değeridir.'},
  {d:'easy',c:'Oyuncak & LEGO',t:'Standart bir Barbie bebeğin fiyatı yaklaşık kaç TL olabilir?',v:900,u:'TL',x:'Ürün ve mağazaya göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Arabalar',t:'2025 model sıfır kilometre Toyota Corolla’nın başlangıç fiyatı yaklaşık kaç TL olabilir?',v:1900000,u:'TL',x:'Araç fiyatları donanım, vergi ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Arabalar',t:'Sıfır kilometre bir Porsche 911’in başlangıç fiyatı yaklaşık kaç milyon TL olabilir?',v:20,u:'milyon TL',x:'Araç fiyatları donanım, vergi ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Oyuncak & LEGO',t:'Nintendo Switch OLED konsolunun fiyatı yaklaşık kaç TL olabilir?',v:15000,u:'TL',x:'Fiyatlar mağaza ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'easy',c:'Makyaj & Kozmetik',t:'Bir şişe uygun fiyatlı günlük güneş kreminin fiyatı yaklaşık kaç TL olabilir?',v:500,u:'TL',x:'Marka ve hacme göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Arabalar',t:'Sıfır kilometre bir Dacia Sandero’nun başlangıç fiyatı yaklaşık kaç TL olabilir?',v:1100000,u:'TL',x:'Araç fiyatları donanım, vergi ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Oyuncak & LEGO',t:'LEGO Star Wars Millennium Falcon büyük koleksiyon setinin fiyatı yaklaşık kaç TL olabilir?',v:40000,u:'TL',x:'Setin sürümü ve satış yerine göre değişir; yaklaşık oyun değeridir.'}

  ,{d:'easy',c:'Makyaj & Kozmetik',t:'Bir NYX dudak yağı ürününün fiyatı yaklaşık kaç TL olabilir?',v:850,u:'TL',x:'Ürün ve satıcıya göre değişen yaklaşık oyun değeridir.'},
  {d:'medium',c:'Makyaj & Kozmetik',t:'Bir Charlotte Tilbury allık ürününün fiyatı yaklaşık kaç TL olabilir?',v:2400,u:'TL',x:'Ürün ve satıcıya göre değişen yaklaşık oyun değeridir.'},
  {d:'hard',c:'Makyaj & Kozmetik',t:'Bir Chanel fondötenin fiyatı yaklaşık kaç TL olabilir?',v:4200,u:'TL',x:'Ürün ve satıcıya göre değişen yaklaşık oyun değeridir.'},
  {d:'easy',c:'Oyuncak & LEGO',t:'Bir Hot Wheels tekli oyuncak arabanın fiyatı yaklaşık kaç TL olabilir?',v:120,u:'TL',x:'Seri ve mağazaya göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Oyuncak & LEGO',t:'Bir LEGO Friends orta boy setin fiyatı yaklaşık kaç TL olabilir?',v:2600,u:'TL',x:'Setin parça sayısına göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Oyuncak & LEGO',t:'Uzaktan kumandalı orta-üst segment bir oyuncak arabanın fiyatı yaklaşık kaç TL olabilir?',v:5500,u:'TL',x:'Marka ve özelliklere göre değişir; yaklaşık oyun değeridir.'},
  {d:'easy',c:'Arabalar',t:'Sıfır kilometre Fiat Egea başlangıç fiyatı yaklaşık kaç TL olabilir?',v:1100000,u:'TL',x:'Model yılı, donanım ve vergiye göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Arabalar',t:'Sıfır kilometre Tesla Model Y başlangıç fiyatı yaklaşık kaç milyon TL olabilir?',v:2.4,u:'milyon TL',x:'Model ve satış koşullarına göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Arabalar',t:'Sıfır kilometre Mercedes-AMG GT başlangıç fiyatı yaklaşık kaç milyon TL olabilir?',v:18,u:'milyon TL',x:'Model ve donanıma göre değişir; yaklaşık oyun değeridir.'},
  {d:'easy',c:'Ev & Yaşam',t:'Orta boy bir robot süpürgenin fiyatı yaklaşık kaç TL olabilir?',v:12000,u:'TL',x:'Marka ve özelliklere göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Ev & Yaşam',t:'İki kişilik kaliteli bir koltuk takımının fiyatı yaklaşık kaç TL olabilir?',v:35000,u:'TL',x:'Marka ve malzemeye göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Teknoloji',t:'Üst segment bir oyun bilgisayarının fiyatı yaklaşık kaç TL olabilir?',v:95000,u:'TL',x:'Donanım ve markaya göre değişir; yaklaşık oyun değeridir.'},
  {d:'easy',c:'Sosyal Medya',t:'Kylie Jenner’ın Instagram takipçi sayısı yaklaşık kaç milyondur?',v:390,u:'milyon takipçi',x:'Takipçi sayıları zamanla değişir; yaklaşık oyun referansıdır.'},
  {d:'medium',c:'Servet',t:'Kim Kardashian’ın tahmini serveti yaklaşık kaç milyon ABD dolarıdır?',v:1700,u:'milyon USD',x:'Kamuya açık servet tahminidir; kesin kişisel finans verisi değildir.'},
  {d:'hard',c:'Servet',t:'Elon Musk’ın tahmini serveti yaklaşık kaç milyar ABD dolarıdır?',v:450,u:'milyar USD',x:'Servet tahminleri piyasa değerleriyle hızla değişebilir.'}
];


const COMPARISON_BANK = [
 {t:'Instagram takipçisi daha fazla olan hangisi?',o:['Tarkan','Hadise'],v:0,x:'Takipçi sayıları değişebilir; soru yaklaşık karşılaştırma içindir.'},
 {t:'Instagram takipçisi daha fazla olan hangisi?',o:['Cristiano Ronaldo','Lionel Messi'],v:0,x:'Takipçi sayıları değişebilir; soru yaklaşık karşılaştırma içindir.'},
 {t:'Tahmini serveti daha yüksek olan hangisi?',o:['Taylor Swift','Adele'],v:0,x:'Kamuya açık servet tahminleri yaklaşık değerlerdir.'},
 {t:'Tahmini serveti daha yüksek olan hangisi?',o:['Rihanna','Beyoncé'],v:0,x:'Kamuya açık servet tahminleri yaklaşık değerlerdir.'},
 {t:'Türkiye satış fiyatı genellikle daha yüksek olan hangisi?',o:['Dior ruj','Maybelline maskara'],v:0,x:'Ürün serisi ve mağazaya göre fiyatlar değişebilir.'},
 {t:'Sıfır kilometre satış fiyatı daha yüksek olan hangisi?',o:['Porsche 911','Toyota Corolla'],v:0,x:'Model yılı ve donanıma göre fiyatlar değişebilir.'},
 {t:'Genellikle daha pahalı olan hangisi?',o:['LEGO Star Wars koleksiyon seti','Standart Barbie bebek'],v:0,x:'Setin ve ürünün sürümüne göre değişebilir.'},
 {t:'Instagram takipçisi daha fazla olan hangisi?',o:['Selena Gomez','Ariana Grande'],v:0,x:'Takipçi sayıları değişebilir; yaklaşık karşılaştırma.'},
 {t:'Tahmini serveti daha yüksek olan hangisi?',o:['Jay-Z','Ed Sheeran'],v:0,x:'Kamuya açık servet tahminleri yaklaşık değerlerdir.'},
 {t:'Genellikle satış fiyatı daha yüksek olan hangisi?',o:['Apple MacBook Pro','Nintendo Switch OLED'],v:0,x:'Model ve konfigürasyona göre değişebilir.'},
 {t:'Instagram takipçisi daha fazla olan hangisi?',o:['Zendaya','Emma Watson'],v:0,x:'Takipçi sayıları değişebilir; yaklaşık karşılaştırma.'},
 {t:'Genellikle daha pahalı olan hangisi?',o:['Chanel fondöten','NYX dudak yağı'],v:0,x:'Ürün serisi ve satıcıya göre değişebilir.'}
];
require('./data/mega-compare').apply(biggerData, COMPARISON_BANK);
plusContent.applyLate(PRICE_GUESS_BANK, COMPARISON_BANK);
pushNew(PRICE_GUESS_BANK, v22Content.PRICE);
pushNew(PRICE_GUESS_BANK, v23Content.PRICE);
const v24Content = require('./data/v24-content');
pushNew(PRICE_GUESS_BANK, v24Content.PRICE);
yeniIcerik.applyCompare(COMPARISON_BANK);
pushNew(yksBank, v24Content.YKS);

const QCAT_BANK = { priceguess: null, tf: 'TF_BANK', closest: 'CLOSEST_BANK', quiz: 'QUIZ_BANK', liar: 'LIAR_BANK', wyr: 'WYR_BANK', ml: 'ML_BANK', emoji: 'EMOJI_BANK', yks: null };
const gameCats = g => g === 'rota' || g === 'haritabul' ? Object.keys(routeGame.CATS) : (g === 'priceguess' ? PRICE_GUESS_BANK : g === 'pixel' ? pixelPool : g === 'yks' ? yksBank : bank[QCAT_BANK[g]] || []).map(x => x.c);
function sanitizeCats(arr, game) {
  if (!Array.isArray(arr)) return [];
  const ok = new Set(gameCats(game));
  return [...new Set(arr)].filter(x => typeof x === 'string' && ok.has(x)).slice(0, 20);
}
function byCat(pool, r) {
  const c = (r.cfg && r.cfg.cats) || [];
  const f = c.length ? pool.filter(i => c.includes(i.c)) : pool;
  return f.length ? f : pool;
}
function getPixelPool(r, diff) {
  const c = (r.cfg && r.cfg.cats) || [];
  const base = pixelPool.filter(x => !c.length || c.includes(x.c));
  const byD = base.filter(x => x.d === diff);
  return byD.length >= 6 ? byD : (base.length ? base : pixelPool);
}
function pickNonRepeating(pool, prefix, usedSet, neverRepeat = false) {
  const fresh = pool.filter((item, idx) => {
    const identity = item.id || JSON.stringify(item) || String(idx);
    return !usedSet.has(prefix + ':' + identity);
  });
  // Şarkı gibi benzersiz içeriklerde havuz bitince eski kayıtları tekrar kullanma.
  if (!fresh.length && neverRepeat) return null;
  if (!fresh.length) pool.forEach((item, idx) => usedSet.delete(prefix + ':' + (item.id || JSON.stringify(item) || idx)));
  const src = fresh.length ? fresh : pool;
  const chosen = src[crypto.randomInt(src.length)];
  const chosenIdx = pool.indexOf(chosen);
  usedSet.add(prefix + ':' + (chosen.id || JSON.stringify(chosen) || String(chosenIdx)));
  return chosen;
}


function beginPalavraVote(r) {
  if (!r || r.phase !== 'question' || r.game !== 'palavra' || !r.palavra || r.palavra.phase !== 'bluff') return;
  const entries = shuffle([{ text: r.palavra.real, owner: null }, ...[...r.palavra.fake.entries()].map(([owner, text]) => ({ text, owner }))]);
  r.palavra.options = entries.map(x => x.text);
  r.palavra.optionOwners = entries.map(x => x.owner);
  r.palavra.correctIndex = entries.findIndex(x => !x.owner);
  r.palavra.phase = 'vote';
  clearTimeout(r.timer);
  const sec = clamp(r.cfg.time, 10, 60, 20);
  r.deadline = Date.now() + sec * 1000;
  r.timer = setTimeout(() => reveal(r), sec * 1000 + 300);
  push(r);
}

function makeArenaBalls(count) {
  const cells = [];
  for (let y = 0; y < 10; y++) for (let x = 0; x < 12; x++) {
    cells.push({ x: 4 + x * 8 + (Math.random() * 2 - 1), y: 7 + y * 9 + (Math.random() * 2 - 1) });
  }
  const mixed = shuffle(cells).slice(0, count);
  return mixed.map((p, i) => ({ id: i, x: Math.max(3, Math.min(97, p.x)), y: Math.max(5, Math.min(95, p.y)) }));
}

function startGuessArenaStage(r, sec) {
  const stage = r.guessArena.stage;
  const labels = ['Top Sayısı Tahmini', 'Top Atış Yörüngesi', 'Açı Tahmini', 'Yüzdelik Kesim'];
  const kinds = ['balls', 'trajectory', 'angle', 'percent'];
  const kind = kinds[stage];
  const target = stage === 0 ? crypto.randomInt(15, 121) : stage === 1 ? crypto.randomInt(12, 89) : stage === 2 ? crypto.randomInt(0, 360) : crypto.randomInt(5, 96);
  r.guessArena.target = target;
  r.guessArena.kind = kind;
  r.guessArena.balls = kind === 'balls' ? makeArenaBalls(target) : [];
  r.guessArena.launchAngle = kind === 'trajectory' ? crypto.randomInt(25, 66) : null;
  if (kind === 'trajectory') {
    // Render only the first 55% of the true quadratic flight before the reveal.
    const x0 = 34, y0 = 126, x2 = 20 + target * 2.8, y2 = 134;
    const rise = 48 + r.guessArena.launchAngle * 0.92;
    const x1 = Math.max(48, Math.min(280, (x0 + x2) / 2));
    const y1 = Math.max(8, y0 - rise);
    const t = 0.55, lerp = (a,b,k) => a + (b-a)*k;
    const cx = lerp(x0,x1,t), cy = lerp(y0,y1,t);
    const ex = lerp(lerp(x0,x1,t),lerp(x1,x2,t),t);
    const ey = lerp(lerp(y0,y1,t),lerp(y1,y2,t),t);
    r.guessArena.flight = { d: `M${x0} ${y0} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, x: ex, y: ey, endX: x2, endY: y2, controlX: x1, controlY: y1 };
  } else r.guessArena.flight = null;
  const stageSec = stage === 0 ? 7 : clamp(r.cfg.time, 15, 60, 20);
  r.activeSec = stageSec;
  r.deadline = Date.now() + stageSec * 1000;
  const prompts = [
    'Ekrandaki topları say. Görsel kısa süre sonra kaybolacak; toplam sayıyı tahmin et.',
    'Atış yönünü incele. Topun yatay eksende düşeceği noktayı 0–100 arasında tahmin et.',
    `Hedef açı: ${target}°. Çubuğu sürükleyerek bu açıya getir; çubuğun mevcut derece değeri gösterilmez.`,
    `Hedef kesim: %${target}. Şeridi bu yüzdeye göre kesilecek noktadan işaretle; işaretçinin değeri gösterilmez.`
  ];
  r.q = { t: labels[stage], c: `Tahmin Arenası · Mini oyun ${stage + 1}/4`, u: stage === 0 ? 'top' : stage === 1 ? '%' : stage === 2 ? '°' : '%' };
  r.arenaPrompt = prompts[stage];
  r.timer = setTimeout(() => reveal(r), stageSec * 1000 + 350);
}

// ---- Şifre Kırıcı: 6 renk, 4 yuva, 10 deneme ----
const MM_COLORS = [
  { k: 'R', n: 'Kırmızı', hex: '#ef4444', sym: '●' }, { k: 'O', n: 'Turuncu', hex: '#f59e0b', sym: '▲' },
  { k: 'Y', n: 'Sarı', hex: '#facc15', sym: '■' }, { k: 'G', n: 'Yeşil', hex: '#22c55e', sym: '◆' },
  { k: 'B', n: 'Mavi', hex: '#3b82f6', sym: '★' }, { k: 'P', n: 'Mor', hex: '#a855f7', sym: '♥' }
];
const MM_MAX = 10, MM_SEC = 120;
function mmFeedback(secret, guess) {
  const sec = [...secret], g = [...guess], rest = sec.slice();
  let exact = 0, present = 0;
  g.forEach((c, i) => { if (c === sec[i]) { exact++; rest[i] = null; } });
  g.forEach((c, i) => { if (c !== sec[i]) { const at = rest.indexOf(c); if (at >= 0) { present++; rest[at] = null; } } });
  return { exact, present };
}

// ---- Amiral Battı (mantık: battleship.js) ----
const BS_PLACE_MS = 100000, BS_SHOT_MS = 30000, BS_TOTAL_MS = 900000;
const bsAlive = (r, b) => rooms.get(r.code) === r && r.bs === b && !b.finished && r.phase === 'question';

function startBsPlacement(r) {
  const b = r.bs;
  clearTimeout(r.timer);
  b.phase = 'place'; b.placeMs = BS_PLACE_MS; b.placeDeadline = Date.now() + BS_PLACE_MS;
  r.activeSec = BS_PLACE_MS / 1000; r.deadline = b.placeDeadline;
  r.timer = setTimeout(() => { if (bsAlive(r, b) && b.phase === 'place') startBsBattle(r); }, BS_PLACE_MS + 300);
}
function startBsBattle(r) {
  const b = r.bs;
  clearTimeout(r.timer);
  battleship.fillMissing(b); // süre dolduysa hazır olmayanlara rastgele dizilim
  b.phase = 'battle'; b.turn = b.playerIds[crypto.randomInt(2)];
  r.activeSec = BS_TOTAL_MS / 1000; r.deadline = Date.now() + BS_TOTAL_MS;
  r.timer = setTimeout(() => { if (bsAlive(r, b)) finishBattleship(r, battleship.leader(b), 'Süre doldu; kalan gemi hücreleri sayıldı.'); }, BS_TOTAL_MS + 300);
  bsArmShot(r);
  push(r);
}
function bsArmShot(r) {
  const b = r.bs, turn = b.turn;
  clearTimeout(b.shotTimer);
  b.shotMs = BS_SHOT_MS; b.shotDeadline = Date.now() + BS_SHOT_MS;
  b.shotTimer = setTimeout(() => {
    if (!bsAlive(r, b) || b.turn !== turn) return;
    const idx = battleship.autoShot(b, turn);
    if (idx >= 0) bsApplyShot(r, turn, idx); // süre dolan oyuncunun yerine rastgele atış
  }, BS_SHOT_MS + 300);
}
function bsApplyShot(r, pid, idx) {
  const b = r.bs, out = battleship.fire(b, pid, idx);
  if (!out) return false;
  if (out.won) { finishBattleship(r, pid, 'Rakibin tüm gemilerini batırdı.'); return true; }
  bsArmShot(r);
  push(r);
  return true;
}
function finishBattleship(r, winnerId, reason = '') {
  const b = r.bs; if (!b || b.finished || r.phase === 'end') return;
  clearTimeout(r.timer); clearTimeout(b.shotTimer);
  b.finished = true; b.winner = winnerId || null;
  for (const id of b.playerIds) { // isabet ve batırma puanı
    const p = r.players.get(id), st = b.stats[id];
    if (p && st) p.score = id === winnerId ? 100 : Math.min(80, st.hits * 4);
  }
  b.result = winnerId ? `${(r.players.get(winnerId) || {}).name || 'Oyuncu'} kazandı! ${reason}` : `${reason || 'Süre doldu.'} Oyun berabere bitti.`;
  r.phase = 'end'; r.awards = awards.assign(r);
  for (const p of r.players.values()) p.night += p.score;
  extras.record(r);
  push(r);
}


// ---- Cevap şekli: şıklı / şıksız ----
// Lobi ayarı r.cfg.answerMode: 'auto' (oyunun kendi hali) · 'opts' (şıklı) · 'open' (şıksız, yazarak).
const wantsOpen = r => Boolean(r.cfg) && r.cfg.answerMode === 'open';
const openPool = (r, pool) => (wantsOpen(r) ? answerMode.openPool(pool) : pool);
function applyAnswerMode(r, gameId) {
  const q = r.q, mode = r.cfg && r.cfg.answerMode;
  if (!q || q.loading || q.skipped || q.am || !answerMode.supports(mode, gameId)) return;
  if (mode === 'open') {
    if (!answerMode.displayAnswer(gameId, q)) return;
    q.am = 'open';
  } else {
    const b = answerMode.buildOptions(gameId, q, { emojiBank: bank.EMOJI_BANK, pixelPool, careerPlayers: careerData.PLAYERS, rnd: n => crypto.randomInt(n) });
    if (!b) return;
    q.am = 'opts'; q.amO = b.o; q.amC = b.correct; q.amN = b.nums || null;
  }
}
// Cevap şekli ayarlı turda gelen cevabı işler. true: cevap kaydedildi/işlendi · false: bu modda değil · 'ignore': yok say.
function answerByMode(r, p, k, v, s) {
  const q = r.q, g = r.game;
  if (!q || !q.am) return false;
  const now = Date.now();
  if (q.am === 'opts') {
    const n = Number(v);
    if (typeof v !== 'number' || !Number.isInteger(n) || n < 0 || n >= (q.amO || []).length) return 'ignore';
    if (q.amN) { r.ans.set(k, { v: q.amN[n], t: now }); return true; }
    const ok = n === q.amC;
    const a = { v: q.amO[n], ok, t: now };
    if (g === 'pixel') a.fi = q.sceneIndex || 0;
    if (g === 'careerpath') a.fi = (q.steps || []).length || 2;
    r.ans.set(k, a);
    return true;
  }
  // open: yazılı cevap
  if (typeof v !== 'string') return 'ignore';
  const txt = clean(v, 80);
  if (!txt) return 'ignore';
  const w = r.wrong.get(k) || { n: 0, until: 0, last: '' };
  if (now < w.until) { s.emit('toast', 'Yeni tahmin için birkaç saniye bekle.'); return 'ignore'; }
  const ok = answerMode.isCorrect(g, q, txt, { filmIsCorrect: filmGame.isCorrect });
  const media = g === 'song' || g === 'songburst' || g === 'film';
  const a = media ? { v: txt, ok, t: now } : { v: ok ? q.v : -1, txt, t: now };
  if (g === 'songburst') a.stage = q.stage || 0;
  if (g === 'film') { a.fi = q.sceneIndex || 0; a.bad = w.n; }
  if (ok) { r.ans.set(k, a); return true; }
  w.n++; w.last = txt; w.until = now + answerMode.WRONG_WAIT_MS; r.wrong.set(k, w);
  if (w.n >= answerMode.maxTries(g, filmGame.MAX_WRONG)) { if (g === 'film') a.bad = w.n; r.ans.set(k, a); }
  return true;
}

function startRound(r) {
  r.paused = null;
  r.startedAt = 0; // yalnızca Tabu yazar; eski değer sonraki oyunların hız bonusunu bozmasın
  clearTimeout(r.timer);
  const gameId = getActiveGameId(r);
  r.game = gameId;

  if (gameId === 'auction') {
    const ids = [...r.players.keys()];
    r.auction = auction.create(ids);
    r.round = 1; r.ans = new Map(); r.phase = 'question';
    r.q = { t: 'Açık Artırma', c: `${auction.COUNT} ürün · ${auction.BUDGET} sanal TL · Tam 2 oyuncu` };
    startAucItem(r);
    return;
  }

  if (gameId === 'battleship') {
    r.bs = battleship.create([...r.players.keys()]);
    r.mode = 'solo'; r.round = 1; r.ans = new Map(); r.phase = 'question';
    r.q = { t: 'Amiral Battı', c: '10×10 deniz savaşı' };
    startBsPlacement(r);
    push(r); return;
  }

  if (gameId === 'codenames') {
    initCodenames(r);
    push(r);
    return;
  }
  if (gameId === 'werewolf') {
    initWerewolf(r);
    push(r);
    return;
  }
  if (gameId === 'imposter') {
    initImposter(r);
    push(r);
    return;
  }

  r.round++;
  const diff = getActiveDifficulty(r);
  const baseSec = clamp(r.cfg.time, 10, 60, 20);
  let sec = OWN_TIME_SEC[gameId] || diffSec(baseSec, diff);

  r.ans = new Map();
  r.wrong = new Map(); // yazarak cevaplanan turlarda yanlış tahmin sayacı (her turda sıfırlanır)
  clearTimeout(r.memoryTimer); r.memoryTimer = null;
  r.phase = 'question';
  r.deadline = Date.now() + sec * 1000;
  r.activeSec = sec;

  if (gameId === 'guessarena') {
    // Karma modda her tur tek bir mini oyundur; sıradaki mini oyun, bitirilen Tahmin Arenası turu sayısına göre seçilir.
    if (r.mix && r.mix.active) r.guessArena = { stage: ((r.mix.gameProgress && r.mix.gameProgress.guessarena) || 0) % 4, repeat: 0, roundsPerMini: 1 };
    else if (!r.guessArena) r.guessArena = { stage: 0 };
    startGuessArenaStage(r, sec);
    push(r);
    return;
  }

  if (false) {
    const symbols=['◆','●','▲','★','■','✚','♥','☾'];
    const rule=crypto.randomInt(2)+2, rows=Array.from({length:rule+1},()=>Array.from({length:9},()=>symbols[crypto.randomInt(symbols.length)]));
    const count=rows[0].filter((x,i)=>x===rows[rule][i]).length;
    r.q={t:`Son sırada, ${rule} önceki sırayla aynı konumda kaç sembol var?`,sequence:rows.flat(),rule,c:`${rule} önceki tur · Her satır 9 sembol`,v:count,u:'eşleşme'};
  } else if (gameId === 'uniqueanswer') {
    const prompts=['D ile başlayan bir renk yaz.','M harfiyle başlayan bir hayvan yaz.','A harfiyle başlayan bir şehir yaz.','S harfiyle başlayan bir yiyecek yaz.','K harfiyle başlayan bir meslek yaz.','B harfiyle başlayan bir ülke yaz.','T harfiyle başlayan bir eşya yaz.','P ile başlayan bir meyve yaz.','C ile başlayan bir spor dalı yaz.','E ile başlayan bir ülke yaz.','F ile başlayan bir müzik aleti yaz.','Y ile başlayan bir hayvan yaz.','G ile başlayan bir şehir yaz.','L ile başlayan bir tatlı yaz.','O ile başlayan bir okul dersi yaz.','R ile başlayan bir taşıt yaz.','Ş ile başlayan bir mutfak eşyası yaz.','V ile başlayan bir meslek yaz.','İ ile başlayan bir isim yaz.','Z ile başlayan bir eşya yaz.'];
    const item=pickNonRepeating([...prompts,...plusContent.UNIQUE].map((t,i)=>({id:'unique-prompt-'+i,t})), 'unique-prompt', r.usedKeys);
    r.q={t:item.t,c:'Herkese aynı soru · Eşsiz cevap kazanır'};
  } else if (gameId === 'shadetile') {
    const hue=crypto.randomInt(360),sat=55+crypto.randomInt(20),light=48+crypto.randomInt(12),odd=crypto.randomInt(36);
    const tiles=Array.from({length:36},(_,i)=>`hsl(${hue} ${sat}% ${light+(i===odd?9:0)}%)`);
    r.q={t:'Diğerlerinden biraz farklı olan renk karesini bul.',tiles,v:odd,c:'36 kare · Fark çok küçük'};
  } else if (gameId === 'mastermind') {
    const secret = Array.from({ length: 4 }, () => MM_COLORS[crypto.randomInt(MM_COLORS.length)].k).join('');
    r.mastermind = { secret, guesses: new Map(), solvedOrder: [] };
    r.q = { t: 'Gizli şifreyi çöz!', palette: MM_COLORS.map(c => c.hex), c: '4 yuva · 6 renk · 10 deneme' };
  } else if (gameId === 'lightsout') {
    const lights=Array(16).fill(false);
    for(let n=0;n<10;n++){const i=crypto.randomInt(16),neighbors=[i,i-1,i+1,i-4,i+4];neighbors.forEach(j=>{if(j>=0&&j<16&&!(Math.abs(j-i)===1&&Math.floor(j/4)!==Math.floor(i/4)))lights[j]=!lights[j];});}
    r.q={t:'Işıkları söndürmek için karelere dokun. Her dokunuş kendisini ve yatay/dikey komşularını değiştirir.',lights,c:'4×4 mini tahta · Hamlelerini bitirince kilitle'};
  } else if (gameId === 'smallestunique') {
    r.q={t:'1 ile 100 arasında bir sayı seç. Aynı sayıyı seçenler puan alamaz.',c:'En küçük benzersiz sayı kazanır',u:'sayı'};
  } else if (gameId === 'fillvessel') {
    const fv = fillVessel.newRound(r.round, r.fillvessel && r.fillvessel.shape);
    r.fillvessel = fv;
    r.q = { t: `Kabı sarı çizgiye en yakın yerde durdur!`, c: 'Son bölüm görünmez · Tahmin et', level: fv.level };
  } else if (gameId === 'timefeel') {
    const tf = timeGames.newTimeRound(r.round);
    r.timefeel = tf;
    r.q = { t: `Tam ${String(tf.target).replace('.', ',')} saniye say!`, c: 'Sayaç yok · İçinden say, sonra durdur', level: tf.level };
  } else if (gameId === 'needlestop') {
    const nd = timeGames.newNeedleRound(r.round);
    r.needlestop = nd;
    r.q = { t: 'İbreyi renkli bölgede durdur!', c: 'Her turda ibre hızlanır, bölge daralır', level: nd.level };
  } else if (gameId === 'different') {
    const prompts=[
      {t:'Bir meyve adı yaz.',valid:'elma,armut,muz,kiraz,karpuz,kavun,üzüm,çilek,portakal,mandalina,şeftali,kayısı,ananas,mango,avokado,limon,nar,erik,incir,vişne,kivi,dut,greyfurt,hurma,yaban mersini,böğürtlen,ahududu,papaya,guava,hindistan cevizi'},
      {t:'Türkiye’de bir şehir adı yaz.',valid:'istanbul,ankara,izmir,bursa,antalya,adana,konya,gaziantep,mersin,kayseri,eskişehir,trabzon,samsun,diyarbakır,muğla,hatay,kocaeli,sakarya,denizli,malatya,erzurum,van,edirne,tekirdağ,balıkesir,manisa,ağrı,rize,ordu,sinop,çorum,şanlıurfa,afyon,bolu,aydın'},
      {t:'Bir hayvan adı yaz.',valid:'kedi,köpek,aslan,kaplan,fil,zürafa,ayı,kurt,tilki,tavşan,at,inek,keçi,koyun,timsah,yılan,kartal,şahin,penguen,yunus,balina,panda,koala,maymun,goril,kirpi,sincap,fare,geyik,çita,horoz,serçe,kelebek,arı,karınca'},
      {t:'Bir spor dalı yaz.',valid:'futbol,basketbol,voleybol,tenis,yüzme,atletizm,boks,güreş,judo,karate,masa tenisi,badminton,hentbol,ragbi,hockey,kayak,bisiklet,jimnastik,eskrim,okçuluk,halter,sörf,yelkencilik,dalgıçlık,maraton'},
      {t:'Bir ülke adı yaz.',valid:'türkiye,almanya,fransa,italya,ispanya,portekiz,japonya,çin,hindistan,kanada,amerika,abd,brezilya,arjantin,meksika,mısır,yunanistan,hollanda,belçika,norveç,isveç,finlandiya,avustralya,güney kore,iran,irak,ukrayna,polonya,isviçre'},
      {t:'Bir müzik aleti yaz.',valid:'gitar,piyano,keman,davul,flüt,saz,bağlama,ukulele,klarnet,trompet,saksafon,çello,kanun,ud,tambur,bateri,org,akordeon,arp,ney,zurna,kaval,kontrbas,viola'},
      {t:'K ile başlayan bir meslek yaz.',valid:'kasap,kasiyer,kaptan,kameraman,kimyager,kuaför,kuyumcu,kütüphaneci,kaynakçı,koreograf'},
      {t:'Bir tatlı adı yaz.',valid:'baklava,kadayıf,sütlaç,kazandibi,profiterol,tiramisu,revani,şekerpare,lokma,cheesecake,dondurma,helva,aşure,tulumba,künefe,trileçe,tiramisu,sufle,brownie,waffle'},
      {t:'Bir gezegen adı yaz.',valid:'merkür,venüs,dünya,mars,jüpiter,satürn,uranüs,neptün'},
      {t:'Bir çizgi film karakteri yaz.',valid:'sünger bob,patrick,bugs bunny,tom,jerry,shrek,simba,elsa,spiderman,garfield'},
      {t:'Bir mutfak eşyası yaz.',valid:'tencere,tava,kaşık,çatal,bıçak,tabak,bardak,çaydanlık,tepsi,kesme tahtası'},
      {t:'Bir taşıt adı yaz.',valid:'araba,otobüs,minibüs,tren,metro,tramvay,uçak,gemi,helikopter,bisiklet,motosiklet,taksi'},
      {t:'Bir başkent yaz.',valid:'ankara,paris,londra,berlin,roma,madrid,lizbon,lisbon,moskova,tokyo,tokio,ottawa,canberra,atina,viyana,brüksel,pekin,washington,bern,amsterdam,stockholm,oslo,varşova,budapeşte,prag,kahire,tahran,bağdat,seul,new delhi,brasilia,buenos aires,mexico city'},
      {t:'Bir okul dersi yaz.',valid:'matematik,türkçe,fizik,kimya,biyoloji,tarih,coğrafya,edebiyat,ingilizce,felsefe'},
      {t:'Bir doğal afet yaz.',valid:'deprem,sel,heyelan,çığ,kasırga,hortum,tsunami,volkanik patlama'}
    ];
    prompts.push(...plusContent.DIFFERENT);
    const item=prompts[crypto.randomInt(prompts.length)];r.different={valid:new Set(item.valid.split(',').map(norm))};r.q={t:item.t,c:'🧩 Açık uçlu soru · Geçerli ve az kullanılan cevap daha çok puan',x:'Geçerli cevaplar arasında daha az tekrar edilen cevap daha fazla puan kazanır'};
  } else if (gameId === 'locationmemory') {
    const cells=Array(81).fill('');const icons=['🍎','🚗','⭐','🐱','⚽','🎈','🌙','🍀','🧸','🚀'];
    const positions=shuffle(Array.from({length:81},(_,i)=>i)).slice(0,icons.length);
    positions.forEach((pos,i)=>cells[pos]=icons[i]);
    const target=crypto.randomInt(icons.length),pos=positions[target],row=Math.floor(pos/9)+1,col=pos%9+1;
    const correct=`(${row}, ${col})`,choices=[correct];
    while(choices.length<4){const candidate=`(${1+crypto.randomInt(9)}, ${1+crypto.randomInt(9)})`;if(!choices.includes(candidate))choices.push(candidate);}
    const options=shuffle(choices);
    r.q={t:'Ezberle: sembollerin yerlerini aklında tut!',targetT:`${icons[target]} sembolü hangi karedeydi?`,cells:cells.slice(),o:[],v:options.indexOf(correct),targetOptions:options,memorize:true,c:'🧠 EZBER AŞAMASI · 6 saniye · Soru henüz gösterilmiyor'};
    r.memoryTimer=setTimeout(()=>{if(r.phase!=='question'||r.game!=='locationmemory'||!r.q)return;r.q.t=r.q.targetT;r.q.cells=Array(81).fill('');r.q.o=r.q.targetOptions;r.q.memorize=false;r.q.c='🎯 Sembolün koordinatını seç';push(r);},6000);
  } else if (gameId === 'lasermirrors') {
    const z = laser.make(r.cfg.difficulty, n => crypto.randomInt(n));
    r.q = { ...z, t: 'Işın nereden çıkar?', targetCell: z.o[z.v], c: 'Aynaları takip et, çıkış kapısına dokun' };
  } else if (gameId === 'duel321') {
    const p = duel321.pick(r.usedKeys, n => crypto.randomInt(n));
    r.q = { t: 'İki takımda da oynamış bir futbolcu yaz!', a: p.a, b: p.b, names: p.names, showAt: Date.now() + 3000, c: '3 2 1 …' };
    const q = r.q; setTimeout(() => { if (r.q === q && r.phase === 'question') push(r); }, 3050);
  } else if (gameId === 'proverb' || gameId === 'quote' || gameId === 'plate') {
    const pool = openPool(r, CULTURAL_GAMES[gameId]);
    const item = pickNonRepeating(pool, gameId, r.usedKeys);
    r.q = { t:item.t, o:item.o, v:item.v, x:item.x, c: gameId === 'proverb' ? 'Atasözü / Deyim' : gameId === 'quote' ? 'Yeşilçam ve diziler' : 'Plaka bilmecesi' };
  } else if (gameId === 'animation' || gameId === 'records') {
    const pool = openPool(r, gameId === 'animation' ? extraGames.ANIMATION : extraGames.RECORDS);
    const item = pickNonRepeating(pool, gameId, r.usedKeys);
    r.q = { t: item.t, o: item.o, v: item.v, x: item.x || '', c: item.c || '' };
  } else if (gameId === 'tf') {
    const item = pickNonRepeating((String(r.cfg.preset).startsWith('Yılbaşı') ? ybBank.tf : byCat(filterByDiff(bank.TF_BANK, diff), r)), 'tf', r.usedKeys);
    r.q = { t: item.t, o: ['Doğru', 'Yanlış'], v: item.v ? 0 : 1, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'celebrityage') {
    const people=[
      ['Tarkan','1972-10-17'],['Hadise','1985-10-22'],['Cem Yılmaz','1973-04-23'],['Kenan İmirzalıoğlu','1974-06-18'],['Beren Saat','1984-02-26'],['Engin Akyürek','1981-10-12'],['Demet Özdemir','1992-02-26'],['Murat Boz','1980-03-07'],['Ajda Pekkan','1946-02-12'],['Taylor Swift','1989-12-13'],['Rihanna','1988-02-20'],['Adele','1988-05-05'],['Tom Holland','1996-06-01'],['Zendaya','1996-09-01'],['Dwayne Johnson','1972-05-02'],['Leonardo DiCaprio','1974-11-11'],['Emma Watson','1990-04-15'],['Cristiano Ronaldo','1985-02-05'],['Lionel Messi','1987-06-24'],['Shakira','1977-02-02'],['Beyoncé','1981-09-04'],['Keanu Reeves','1964-09-02'],['Brad Pitt','1963-12-18'],['Angelina Jolie','1975-06-04'],['Robert Downey Jr.','1965-04-04'],['Chris Hemsworth','1983-08-11'],['Jennifer Lawrence','1990-08-15'],['Ariana Grande','1993-06-26'],['Ed Sheeran','1991-02-17'],['Burak Özçivit','1984-12-24']
    ];
    const [name,dob]=pickNonRepeating([...people,...plusContent.CELEBS],'celebrity-age',r.usedKeys);
    const [y,m,d]=dob.split('-').map(Number),now=new Date();let age=now.getFullYear()-y;if(now.getMonth()+1<m||(now.getMonth()+1===m&&now.getDate()<d))age--;
    r.q={t:`${name} kaç yaşında?`,v:age,u:'yaş',c:'Doğum tarihine göre güncel yaş'};
  } else if (gameId === 'careerpath') {
    const item = pickNonRepeating(careerData.PLAYERS, 'career2', r.usedKeys);
    const total = item.steps.length;
    r.wrong = new Map();
    r.q = { t: 'Bu futbolcu kim?', c: 'Kulüpler kronolojik sırayla açılır. Ne kadar az kulüp açılmışken bilirsen o kadar çok puan!', steps: item.steps.slice(0, 2), total, pos: null, nat: null, answers: item.answers.concat([item.name]), name: item.name, _item: item };
    // Kulüpler sabit aralıkla açılır. Kariyeri uzun oyuncularda her adımda birden fazla kulüp açılır:
    // kulüp açılışı en fazla 4 adımda biter (+ mevki + uyruk), böylece tur kısa kalır.
    const gap = 3500;
    const perTick = Math.max(1, Math.ceil(Math.max(1, total - 2) / 4));
    const clubTicks = Math.ceil(Math.max(0, total - 2) / perTick);
    sec = Math.max(30, Math.min(45, Math.ceil(((clubTicks + 2) * gap) / 1000 + 12)));
    r.activeSec = sec; r.deadline = Date.now() + sec * 1000;
    const reveal1 = () => {
      if (r.phase !== 'question' || r.game !== 'careerpath' || !r.q || r.q._item !== item) return;
      const q = r.q;
      if (q.steps.length < total) q.steps = item.steps.slice(0, Math.min(total, q.steps.length + perTick));
      else if (!q.pos) q.pos = item.pos;
      else if (!q.nat) q.nat = item.nat;
      push(r);
      if (!q.nat) r.careerTimer = setTimeout(reveal1, gap);
    };
    r.careerTimer = setTimeout(reveal1, gap);
  } else if (gameId === 'closest') {
    const item = pickNonRepeating(byCat(filterByDiff(bank.CLOSEST_BANK, diff), r), 'cl', r.usedKeys);
    r.q = { t: item.t, v: item.v, u: item.u || '', x: item.x, c: item.c };
  } else if (gameId === 'priceguess') {
    const item = pickNonRepeating(byCat(filterByDiff(PRICE_GUESS_BANK, diff), r), 'pg', r.usedKeys);
    r.q = { t: item.t, v: item.v, u: item.u || '', x: item.x, c: item.c };
  } else if (gameId === 'comparison') {
    const item = pickNonRepeating(COMPARISON_BANK, 'comparison', r.usedKeys);
    r.q = { t: item.t, o: item.o, v: item.v, x: item.x, c: 'Kıyaslama' };
  } else if (gameId === 'quiz') {
    const item = pickNonRepeating(openPool(r, (String(r.cfg.preset).startsWith('Yılbaşı') ? ybBank.quiz : byCat(filterByDiff(bank.QUIZ_BANK, diff), r))), 'qz', r.usedKeys);
    r.q = { t: item.t, o: item.o, v: item.v, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'liar') {
    const item = pickNonRepeating(byCat(filterByDiff(bank.LIAR_BANK, diff), r), 'lr', r.usedKeys);
    r.q = { t: item.t, o: item.o, v: item.v, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'wyr') {
    const item = pickNonRepeating((String(r.cfg.preset).startsWith('Yılbaşı') ? ybBank.wyr : byCat(filterByDiff(bank.WYR_BANK, diff), r)), 'wr', r.usedKeys);
    r.q = { t: item.t, o: item.o, v: null, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'ml') {
    const item = pickNonRepeating((String(r.cfg.preset).startsWith('Yılbaşı') ? ybBank.ml : byCat(filterByDiff(bank.ML_BANK, diff), r)), 'ml', r.usedKeys);
    const opts = [...r.players.values()].map(p => `${p.av} ${p.name}`);
    r.q = { t: item.t, o: opts.length ? opts : ['Oyuncu 1', 'Oyuncu 2'], v: null, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'emoji') {
    const item = pickNonRepeating((String(r.cfg.preset).startsWith('Yılbaşı') ? ybBank.emoji : byCat(filterByDiff(bank.EMOJI_BANK, diff), r)), 'em', r.usedKeys);
    r.q = { t: item.t, v: item.x, a: item.a, x: `Cevap: ${item.x}`, c: item.c, u: '' };
  } else if (gameId === 'yks') {
    const item = pickNonRepeating(openPool(r, byCat(filterByDiff(yksBank, diff), r)), 'yks', r.usedKeys);
    r.q = { t: item.t, o: item.o, v: item.v, x: item.x, c: item.c, u: '' };
  } else if (['logo', 'celebrity', 'celebritytr', 'celebrityworld', 'celebmerge', 'footballer', 'clublogo', 'flag', 'universe'].includes(gameId)) {
    return startVisualRound(r, gameId, sec, diff);
  } else if (party.has(gameId)) {
    party.start(r, gameId);
  } else if (gameId === 'bizim') {
    r.q = extras.question(r);
    if (r.q.skipped) { sec = 6; r.activeSec = sec; r.deadline = Date.now() + sec * 1000; }
  } else if (gameId === 'rota') {
    r.route = routeGame.create(r.cfg.cats, diff, r.usedKeys);
    r.q = { t: 'Rotayı tamamla', c: r.route.cat };
  } else if (gameId === 'wordle') {
    const requested = clamp(r.cfg.wordLength, 4, 7, 5);
    const pool = (newGames.WORDS[diff] || newGames.WORDS.medium).filter(w => [...w].length === requested);
    const fallback = Object.values(newGames.WORDS).flat().filter(w => [...w].length === requested);
    const words = pool.length ? pool : fallback.length ? fallback : Object.values(newGames.WORDS).flat().filter(w => [...w].length >= 4 && [...w].length <= 7);
    const wordItem = pickNonRepeating(words.map(word => ({ id: 'wordle:' + word, word })), 'wd', r.usedKeys);
    const target = wordItem.word.toLocaleUpperCase('tr-TR');
    r.wordle = { target, guesses: new Map(), solved: new Map(), maxAttempts: 6 };
    r.q = { t: 'Herkes aynı gizli kelimeyi bulmaya çalışıyor!', c: `${[...target].length} harf · ${diff === 'easy' ? 'Kolay' : diff === 'hard' ? 'Zor' : 'Orta'}`, length: [...target].length };
  } else if (gameId === 'kelimelik') {
    const category = r.cfg.kelimeCategory || 'Tümü';
    const pool = newGames.KELIME_CATEGORIES[category] || (newGames.WORDS[diff] || newGames.WORDS.medium);
    const wordItem = pickNonRepeating(pool.map(word => ({ id: 'kelime:' + word, word })), 'kl', r.usedKeys);
    const target = wordItem.word.toLocaleUpperCase('tr-TR');
    const chars = [...target];
    r.kelimelik = { target, opened: 0, solved: new Map(), hints: shuffle(chars.map((ch, i) => ({ ch, i }))).slice(0, Math.max(1, Math.ceil(chars.length * .35))).map(x => x.i) };
    r.kelimelik.opened = r.kelimelik.hints.length;
    r.q = { t: 'Harfler açıldıkça kelimeyi ilk sen bul!', c: `${category === 'Tümü' ? 'Karışık kategori' : category} · Hızlı tahmin`, letters: chars.length, _answer: target, revealed: chars.map((ch, i) => r.kelimelik.hints.includes(i) ? ch : '＿') };
    const revealStep = () => {
      if (r.phase !== 'question' || r.game !== 'kelimelik' || !r.kelimelik) return;
      if (r.kelimelik.opened < chars.length) {
        const hidden = chars.map((_, i) => i).filter(i => !r.kelimelik.hints.includes(i));
        if (!hidden.length) return;
        const idx = hidden[crypto.randomInt(hidden.length)]; r.kelimelik.hints.push(idx); r.kelimelik.opened++;
        r.q.revealed[idx] = chars[idx]; push(r);
        r.kelimeHintTimer = setTimeout(revealStep, Math.max(2500, Math.floor(sec * 1000 / Math.max(2, chars.length - 1))));
      }
    };
    r.kelimeHintTimer = setTimeout(revealStep, Math.max(2500, Math.floor(sec * 1000 / Math.max(2, chars.length - 1))));
  } else if (gameId === 'bagdastirici') {
    const pool = newGames.CONNECTIONS.filter(x => x.d === diff);
    const item = pickNonRepeating(pool, 'bg', r.usedKeys);
    r.bag = { accepted: item.a.map(norm), answers: new Map(), judged: new Set(), manual: true };
    r.q = { t: 'Bu kelimeleri birleştiren ortak bağlantı nedir?', c: item.c, words: shuffle(item.w), u: '', x: '' };
  } else if (gameId === 'palavra') {
    const item = pickNonRepeating(newGames.BLUFF, 'bl', r.usedKeys);
    r.palavra = { real: item.a, fake: new Map(), votes: new Map(), phase: 'bluff', category: item.c, options: [], correctIndex: -1 };
    r.q = { t: item.q, c: item.c };
  } else if (gameId === 'survey') {
    const item = pickNonRepeating(newGames.SURVEYS, 'sv', r.usedKeys);
    r.survey = { options: item.o.map((x, i) => ({ text: x[0], points: x[1], rank: i })), question: item.q };
    r.q = { t: item.q, o: shuffle(item.o.map(x => x[0])), c: 'Oyun için hazırlanmış anket verisi · Gerçek araştırma değildir' };
    r.q.v = r.q.o.indexOf(item.o.slice().sort((a,b)=>b[1]-a[1])[0][0]);
    r.q.scores = Object.fromEntries(item.o.map(x => [x[0], x[1]]));
  } else if (gameId === 'nadir') {
    const item = pickNonRepeating(newGames.SURVEYS, 'nadir-reverse-survey', r.usedKeys);
    const options = shuffle(item.o.map(x => x[0]));
    r.nadir = { mode: 'reverse-survey' };
    r.q = { t: item.q, o: options, c: 'En az kişinin seçeceği seçeneği bul. En nadir tercih en yüksek puanı kazandırır.', v: null, scores: Object.fromEntries(item.o.map(x => [x[0], x[1]])) };
  } else if (gameId === 'bigger') {
    // Göz Kararı
    if (!r.mix) r.cfg.rounds = 5;
    const { ref, tar } = gozKarari.pick(r.usedKeys);
    const { valueInMeters, funFact, ...hidden } = tar;
    r.gk = { v: valueInMeters, x: funFact, ref: ref.valueInMeters, draft: new Map() };
    r.q = { gk: true, t: 'Göz Kararı', ref, tar: hidden, final: !r.mix && r.round === 5 };
  } else if (gameId === 'film') {
    return startFilmRound(r, sec, diff);
  } else if (gameId === 'song' || gameId === 'songburst' || gameId === 'pixel') {
    return startMediaRound(r, gameId, sec, diff);
  }

  applyAnswerMode(r, gameId);
  if(gameId==='bigger'){clearTimeout(r.timer);r.activeSec=30;r.deadline=Date.now()+30000;r.timer=setTimeout(()=>reveal(r),30400);}
  else if(gameId==='mastermind'){clearTimeout(r.timer);r.activeSec=MM_SEC;r.deadline=Date.now()+MM_SEC*1000;r.timer=setTimeout(()=>reveal(r),MM_SEC*1000+400);}
  else r.timer = setTimeout(() => { if (party.has(gameId) && party.timeUp(r)) return; if (gameId === 'palavra' && r.palavra && r.palavra.phase === 'bluff') beginPalavraVote(r); else reveal(r); }, sec * 1000 + 400);
  if (party.has(gameId)) party.arm(r);
  if ((gameId === 'timefeel' && r.timefeel) || (gameId === 'needlestop' && r.needlestop)) {
    const tsec = gameId === 'timefeel' ? Math.ceil(r.timefeel.target) + 14 : 14; // sayma/ibre için ayrı süre
    clearTimeout(r.timer);
    r.activeSec = tsec;
    r.deadline = Date.now() + tsec * 1000;
    r.timer = setTimeout(() => reveal(r), tsec * 1000 + 400);
  }
  push(r);
}

function personGender(item) {
  const female = new Set(['Taylor Swift','Sezen Aksu','Hadise','Hande Erçel','Aleyna Tilki','Demet Özdemir','Beren Saat','Fahriye Evcen','Şebnem Ferah','Angelina Jolie','Ariana Grande','Beyoncé','Rihanna','Billie Eilish','Scarlett Johansson','Zendaya','Shakira','Lady Gaga','Adele','Hazal Kaya','Neslihan Atagül','Serenay Sarıkaya','Tuba Büyüküstün','Türkan Şoray','Emma Watson','Jennifer Lawrence','Dua Lipa','Selena Gomez','Natalie Portman']);
  const male = new Set(['Tarkan','Cem Yılmaz','Şahan Gökbakar','Kenan İmirzalıoğlu','Kıvanç Tatlıtuğ','Murat Boz','Oğuzhan Koç','Engin Akyürek','Barış Arduç','Ezhel','Ceza','Sagopa Kajmer','Mabel Matiz','Aras Bulut İynemli','Burak Özçivit','Müslüm Gürses','Barış Manço','Leonardo DiCaprio','Cristiano Ronaldo','Lionel Messi','Dwayne Johnson','Tom Cruise','Brad Pitt','Eminem','Ed Sheeran','Robert Downey Jr.','Keanu Reeves','Johnny Depp','Kylian Mbappé','Michael Jackson','Jackie Chan','Kerem Bürsin','Haluk Bilginer','Şener Şen','Kemal Sunal','Halit Ergenç','Tom Hanks','Will Smith','Morgan Freeman','Harry Styles','Bruno Mars']);
  const n = item && item.answer;
  return female.has(n) ? 'f' : male.has(n) ? 'm' : null;
}

// Müzik/görsel kaynağı yanıt vermezse tur "hazırlanıyor"da kalmasın: süre dolunca atlanır.
const LOAD_LIMIT_MS = 20000;
const FULL_SONG_MS = 30500; // Apple/Deezer önizlemesi 30 sn
function loadGuard(r, alive, cancel) {
  r.deadline = Date.now() + LOAD_LIMIT_MS;
  r.timer = setTimeout(() => {
    if (!alive() || !r.q || !r.q.loading) return;
    cancel();
    r.q = { t: '⚠️ Kaynak zamanında yüklenemedi; tur atlanıyor.', c: '', u: '', x: '', title: 'Kaynak bulunamadı', artist: '-', year: '-', o: [], scenes: [], sceneIndex: 0, answers: [] };
    push(r);
    r.timer = setTimeout(() => reveal(r), 2000);
  }, LOAD_LIMIT_MS);
}

async function startVisualRound(r, gameId, sec, diff) {
  const round = r.round;
  const token = (r.vtoken = (r.vtoken || 0) + 1);
  r.q = { loading: true, t: '⏳ Görsel hazırlanıyor…', c: '' };
  r.deadline = Date.now() + 45000;
  push(r);
  const alive = () => r.phase === 'question' && r.round === round && r.vtoken === token;
  loadGuard(r, alive, () => r.vtoken++);
  const pools = { logo: visualGames.LOGOS, celebrity: [...visualGames.PEOPLE_TR, ...visualGames.PEOPLE_WORLD], celebritytr: visualGames.PEOPLE_TR, celebrityworld: visualGames.PEOPLE_WORLD, celebmerge: [...visualGames.PEOPLE_TR, ...visualGames.PEOPLE_WORLD], footballer: visualGames.FOOTBALLERS, clublogo: visualGames.CLUBS, flag: visualGames.FLAGS, universe: visualGames.UNIVERSE };
  const pool = gameId === 'universe' ? openPool(r, pools.universe) : pools[gameId];
  if (gameId === 'celebmerge') {
    const candidates = shuffle(pool.filter(x => !(r.mergeBad && r.mergeBad.has(x.id))));
    let pair = null;
    for (let i = 0; i < Math.min(10, candidates.length) && !pair; i++) {
      const first = candidates[i];
      const second = candidates.find(x => x.id !== first.id && x.answer !== first.answer && personGender(x) && personGender(x) === personGender(first))
        || candidates.find(x => x.id !== first.id && x.answer !== first.answer);
      if (!second) continue;
      const [imgA, imgB] = await Promise.all([media.resolveVisual(first), media.resolveVisual(second)]);
      if (alive()) { if (imgA && imgB && imgA !== imgB) pair = { first, second, imgA, imgB }; }
      else return;
    }
    if (!pair) {
      r.q = { t: 'Bu tur için iki ünlünün görseli bulunamadı; sonraki tura geçiliyor.', o: [], c: 'Görsel kaynağı', skipped: true };
      push(r); r.timer = setTimeout(() => reveal(r), 1500); return;
    }
    const used = new Set([pair.first.id, pair.second.id]);
    const others = shuffle(candidates.filter(x => !used.has(x.id) && x.answer !== pair.first.answer && x.answer !== pair.second.answer));
    // Yanlış seçeneklerde mümkünse aynı cinsiyetten ünlüler öne alınır (daha zor ve daha adil).
    const g1 = personGender(pair.first);
    if (g1) others.sort((x, y) => (personGender(y) === g1) - (personGender(x) === g1));
    const pairs = [
      [pair.first.answer, pair.second.answer],
      [pair.first.answer, others[0] && others[0].answer],
      [others[1] && others[1].answer, pair.second.answer],
      [others[2] && others[2].answer, others[3] && others[3].answer]
    ].filter(x => x[0] && x[1]);
    const correctLabel = `${pair.first.answer} + ${pair.second.answer}`;
    const labels = shuffle([...new Set([correctLabel, ...pairs.slice(1).map(x => `${x[0]} + ${x[1]}`)])]).slice(0, 4);
    if (labels.length < 4) {
      r.q = { t: 'Yeterli farklı ünlü seçeneği bulunamadı; sonraki tura geçiliyor.', o: [], c: 'Seçenek havuzu', skipped: true };
      push(r); r.timer = setTimeout(() => reveal(r), 1500); return;
    }
    // Seçeneklerden tam olarak bir ünlüyü içerenler yarım puan alır.
    const names = [pair.first.answer, pair.second.answer];
    const partial = labels.map(l => l !== correctLabel && l.split(' + ').filter(n => names.includes(n)).length === 1);
    // İlk açılışta yüz tanıma modeli indiği için birkaç saniye ek süre.
    const msec = sec + 8;
    r.q = { t: 'Bu yüz hangi iki ünlünün karışımı?', c: 'İki ünlünün yüzü tek bir yüzde harmanlandı.', images: [pair.imgA, pair.imgB], ids: [pair.first.id, pair.second.id], mid: token, o: labels, v: labels.indexOf(correctLabel), names, partial, x: `Doğru cevap: ${correctLabel} · Yalnızca birini doğru bilenler yarım puan alır.` };
    r.activeSec = msec; r.deadline = Date.now() + msec * 1000;
    r.timer = setTimeout(() => reveal(r), msec * 1000 + 300);
    push(r); return;
  }
  let item = null, image = null;
  for (let i = 0; i < Math.min(8, pool.length) && !image; i++) {
    item = pickNonRepeating(pool, 'vg-' + gameId, r.usedKeys);
    image = (gameId !== 'logo' && item.image) || await media.resolveVisual(item);
    if (!alive()) return;
    if (image && ['celebrity','celebritytr','celebrityworld'].includes(gameId)) {
      const gender = personGender(item);
      if (gender) {
        const matching = pool.filter(x => x.id !== item.id && x.answer !== item.answer && personGender(x) === gender);
        if (matching.length < 3) image = null;
      }
    }
  }
  if (!item || (gameId !== 'universe' && !image)) {
    r.q = { t: 'Bu tur için görsel yüklenemedi; sonraki tura geçiliyor.', o: [], c: 'Görsel kaynağı', skipped: true };
    push(r); r.timer = setTimeout(() => reveal(r), 1800); return;
  }
  if (gameId === 'universe') {
    r.q = { t: item.t, o: shuffle(item.o.map((x,i)=>({x,i}))).map(x=>x.x), v: 0, x: item.x, c: item.c };
    // Preserve correct answer after shuffling.
    const correct = item.o[item.v]; r.q.v = r.q.o.indexOf(correct);
  } else {
    const correct = item.answer;
    let candidates = pool.filter(x => x.id !== item.id && x.answer !== correct);
    if (['celebrity','celebritytr','celebrityworld'].includes(gameId)) {
      const gender = personGender(item);
      if (gender) candidates = candidates.filter(x => personGender(x) === gender);
      // Do not show mixed-gender or generic filler options. Try another person if this pool is too small.
      if (candidates.length < 3) {
        r.q = { t: 'Bu tur için yeterli tutarlı seçenek bulunamadı; sonraki tura geçiliyor.', o: [], c: 'Seçenek havuzu', skipped: true };
        push(r); r.timer = setTimeout(() => reveal(r), 1500); return;
      }
    }
    const distractors = shuffle([...new Set(candidates.map(x => x.answer).filter(Boolean))]).slice(0, 3);
    const opts = shuffle([...new Set([correct, ...distractors])]);
    r.q = { t: item.t, image, o: opts, v: opts.indexOf(correct), x: `Doğru cevap: ${correct}`, c: item.c, _alts: item.answers || [] };
  }
  applyAnswerMode(r, gameId);
  r.activeSec = sec; r.deadline = Date.now() + sec * 1000;
  r.timer = setTimeout(() => reveal(r), sec * 1000 + 300);
  push(r);
}

const FRAME_PTS = [100, 80, 60, 40, 20];

// ---- Kareden Filmi Bil turu ----
// Kare seçimi/ipuçları/görünüm data/film/game.js içindedir; burada yalnızca oda zamanlayıcıları yönetilir.
async function startFilmRound(r, sec, diff) {
  const round = r.round;
  const token = (r.mtoken = (r.mtoken || 0) + 1);
  r.wrong = new Map(); // yanlış tahmin turdan kilitlemez; kısa bekleme + puan kesintisi uygulanır
  r.q = { loading: true, t: '⏳ Sahne hazırlanıyor…', c: '', u: '' };
  r.deadline = Date.now() + 20000;
  push(r);
  const alive = () => r.phase === 'question' && r.round === round && r.mtoken === token;
  // Günün Kareden Filmi: filtre/zorluk dışında tüm katalogdan, güne göre deterministik seçilir (herkes aynı filmi alır).
  const daily = Boolean(r.cfg.daily);
  const dailyKey = daily ? (r.cfg.dailyKey || new Date().toLocaleDateString('sv-SE')) : null;
  const pool = daily ? filmGame.publicCatalog() : getFilteredFilms(r, diff);
  let res;
  try { res = await filmGame.prepareRound({ pool, used: r.usedKeys, dailyKey, offset: Math.max(0, (r.round || 1) - 1) }); }
  catch (e) { res = { ok: false, reason: String((e && e.message) || e).slice(0, 120) }; }
  if (!alive()) return;
  if (!res.ok) {
    const why = res.config ? 'TMDB_API_KEY tanımlı değil; Kareden Filmi Bil için Render → Environment bölümüne anahtar ekleyin.'
      : 'Film kareleri alınamadı (' + (res.reason || 'bilinmiyor') + '). Ayrıntı için /film-debug adresini açın.';
    r.q = { t: '⚠️ Film sahnesi hazırlanamadı; bu tur atlanıyor.', c: '', u: '', x: why, skipped: true, title: 'Kaynak bulunamadı', year: '-', scenes: [], sceneIndex: 0, answers: [] };
    push(r);
    r.timer = setTimeout(() => reveal(r), 2500);
    return;
  }
  // Her kare 4,5 sn görünür; tur süresi kare sayısına göre belirlenir (lobi süresinden bağımsız).
  sec = filmGame.roundSecFor(res.frames.length);
  const q = filmGame.buildQuestion(res.item, res.frames, sec);
  const lead = filmGame.LEAD_MS;
  r.q = q;
  applyAnswerMode(r, 'film');
  r.activeSec = sec;
  r.deadline = Date.now() + lead + sec * 1000;
  clearTimeout(r.sceneTimer);
  const nextFrame = delay => {
    q.nextAt = Date.now() + delay;
    r.sceneTimer = setTimeout(function step() {
      if (!alive() || r.q !== q) return;
      q.sceneIndex++;
      q.nextAt = q.sceneIndex < q.scenes.length - 1 ? Date.now() + q.stepMs : 0;
      push(r);
      if (q.nextAt) r.sceneTimer = setTimeout(step, q.stepMs);
    }, delay);
  };
  nextFrame(lead + q.stepMs);
  r.timer = setTimeout(() => reveal(r), lead + sec * 1000 + 400);
  push(r);
}

async function startMediaRound(r, gameId, sec, diff) {
  const round = r.round;
  const token = (r.mtoken = (r.mtoken || 0) + 1);
  r.wrong = new Map(); // film/piksel: yanlış tahminler turdan kilitlemez, kısa bekleme uygulanır
  r.q = { loading: true, t: gameId === 'song' ? '⏳ Şarkı hazırlanıyor…' : '⏳ Sahne hazırlanıyor…', c: '', u: '' };
  r.deadline = Date.now() + 60000;
  push(r);
  const alive = () => r.phase === 'question' && r.round === round && r.mtoken === token;
  loadGuard(r, alive, () => r.mtoken++);
  const pool = (gameId === 'song' || gameId === 'songburst') ? getFilteredMusic(r, diff) : getPixelPool(r, diff);
  let q = null;
  let pinTries = gameId === 'songburst' && r.cfg.preset === 'Çağrı Ergun' && !r.pinnedSongAsked ? 2 : 0;
  for (let i = 0; i < 8 && !q; i++) {
    const pinned = pinTries > 0 && pinTries-- > 0;
    // Legacy test anchor: pickNonRepeating(pool, 'sg', r.usedKeys, gameId === 'song')
    const item = pinned ? PINNED_SONG : pickNonRepeating(pool, (gameId === 'song' || gameId === 'songburst') ? 'sg' : 'px', r.usedKeys, gameId === 'song' || gameId === 'songburst');
    if (!item) break;
    let res = null;
    try { res = (gameId === 'song' || gameId === 'songburst') ? await media.resolveSong(item) : await media.resolvePixel(item); } catch (e) { res = null; }
    if (!alive()) return;
    if (!res) continue;
    if (gameId === 'song' || gameId === 'songburst') {
      const choices = pinned ? pinnedSongChoices() : buildSongChoices(item);
      if (!choices) continue;
      const clipSec = Math.min(sec, 28);
      q = {
        t: gameId === 'songburst' ? '🎧 Nakaratın minicik kesitlerini dinle ve şarkıyı bul!' : '🎵 Şarkıyı dinle ve doğru şarkıyı seç!', c: item.genres[0] || 'Müzik', u: '',
        songId: item.id, artist: item.artist, title: item.title, audio: res, clipSec: gameId === 'songburst' ? 0.1 : clipSec,
        o: choices.options, correctIndex: choices.correctIndex, stage:0, stageDurations: gameId === 'songburst' ? [0.1,0.1,0.5,0.5,1,1,2,2] : null,
        seek: pinned ? 0 : crypto.randomInt(Math.max(1, 29 - clipSec)), playAt: Date.now() + 3000
      };
    } else if (gameId === 'pixel') {
      const stepMs = Math.max(900, Math.floor((sec * 1000) / 6));
      q = {
        t: '🧩 Pikseller açıldıkça kim olduğunu bul!', c: item.c, u: '',
        filmId: item.id, title: item.name, year: '', answers: item.ans,
        scenes: [10, 18, 30, 54, 0].map((cells, k) => ({ label: 'Seviye ' + (k + 1), img: res[k], cells })),
        sceneIndex: 0, stepMs, nextAt: Date.now() + 1000 + stepMs
      };
    }
  }
  if (!q) {
    r.q = { t: '⚠️ Medya kaynağı bulunamadı; tur atlanıyor.', c: '', u: '', x: '', title: 'Kaynak bulunamadı', artist: '-', year: '-', scenes: [], sceneIndex: 0, answers: [] };
    push(r);
    r.timer = setTimeout(() => reveal(r), 2000);
    return;
  }
  if (q.songId === PINNED_SONG.id) r.pinnedSongAsked = true;
  const lead = 3000;
  r.q = q;
  applyAnswerMode(r, gameId);
  r.activeSec = sec;
  r.deadline = Date.now() + lead + sec * 1000;
  if (gameId === 'pixel') {
    clearTimeout(r.sceneTimer);
    r.sceneTimer = setTimeout(function step() {
      if (!alive() || !r.q.scenes) return;
      if (r.q.sceneIndex < r.q.scenes.length - 1) {
        r.q.sceneIndex++;
        r.q.nextAt = r.q.sceneIndex < r.q.scenes.length - 1 ? Date.now() + r.q.stepMs : 0;
        push(r);
        if (r.q.nextAt) r.sceneTimer = setTimeout(step, r.q.stepMs);
      }
    }, lead + 1000);
  }
  if (gameId === 'songburst') {
    const durations = q.stageDurations;
    let elapsed = lead;
    const advance = () => {
      if (!alive() || r.phase !== 'question') return;
      if (r.q.stage >= durations.length - 1) { reveal(r); return; }
      elapsed += durations[r.q.stage] * 1000 + 800;
      r.q.stage++;
      r.q.clipSec = durations[r.q.stage];
      r.q.playAt = Date.now() + 500;
      push(r);
      r.sceneTimer = setTimeout(advance, durations[r.q.stage] * 1000 + 800);
    };
    r.timer = setTimeout(advance, lead + durations[0] * 1000 + 800);
    r.activeSec = Math.ceil(durations.reduce((a,b)=>a+b,0) + 3.2);
    r.deadline = Date.now() + lead + (durations.reduce((a,b)=>a+b,0) + 8*0.8) * 1000 + 500;
  } else r.timer = setTimeout(() => reveal(r), lead + sec * 1000 + 400);
  push(r);
}


function reveal(r) {
  if (r.phase !== 'question') return;
  r.paused = null;
  clearTimeout(r.memoryTimer); r.memoryTimer = null;
  clearTimeout(r.timer);
  clearTimeout(r.sceneTimer);
  clearTimeout(r.kelimeHintTimer);
  clearTimeout(r.careerTimer);

  const g = r.game;
  const q = r.q || {};
  const before = puanlama.snapshot(r);
  let rows = [];
  let cnt = null;
  let revVal = q.v != null ? q.v : null;
  let revExtra = q.x || '';

  if (g === 'bigger') {
    const G = r.gk;
    const all = activePlayers(r).map(p => {
      const a = r.ans.get(akey(r, p));
      const own = a ? a.v : G.draft.get(p.id), v = own || G.ref;
      return { p, v, missed: !own, t: a ? a.t : Infinity, ratio: Math.max(v, G.v) / Math.min(v, G.v) };
    }).sort((a, b) => a.missed - b.missed || a.ratio - b.ratio || a.t - b.t);
    all.forEach((x, i) => {
      const best = i === 0 && all.length > 1 && !x.missed;
      const pts = x.missed ? 0 : gozKarari.points(x.ratio) * (q.final ? 2 : 1) + (best ? 10 : 0);
      givePoints(r, x.p, pts);
      rows.push({ pid: x.p.id, n: x.p.name, av: x.p.av, v: x.v, ratio: x.ratio, missed: x.missed, best, pts });
    });
    revVal = G.v; revExtra = G.x;
  } else if (g === 'different') {
    const counts=new Map();for(const a of r.ans.values())if(r.different.valid.has(a.v))counts.set(a.v,(counts.get(a.v)||0)+1);
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const valid=r.different.valid.has(a.v),frequency=counts.get(a.v)||0,pts=valid?Math.max(10,Math.round(300/Math.max(1,frequency))):0;if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:a.raw||a.v,pts,frequency,valid});}
    revVal=null;revExtra='Geçerli cevaplar arasında daha az kişinin söylediği cevap daha çok puan kazandı. Hatalı cevaplar 0 puan.';
  } else if (g === 'fillvessel') {
    const fv = r.fillvessel;
    if (fv) {
      fv.levels = [];
      for (const [pid, a] of r.ans) {
        const p = r.players.get(pid); if (!p) continue;
        const sc = fillVessel.score(fv, a.v);
        if (sc.pts) givePoints(r, p, sc.pts);
        fv.levels.push({ pid, n: p.name, lvl: sc.lvl });
        rows.push({ n: p.name, av: p.av, v: `%${sc.lvl.toFixed(1)}${sc.perfect ? ' · 🎯 TAM İSABET' : sc.over ? (sc.overflow ? ' · TAŞTI' : ' · ÇİZGİYİ AŞTI') : ''}`, pts: sc.pts, missed: sc.pts === 0 });
      }
      revVal = `Hedef çizgi %${fv.target}`;
      revExtra = `Görünmez bölümde su hızı ${fv.factor > 1.02 ? 'biraz arttı' : fv.factor < 0.98 ? 'biraz azaldı' : 'aynı kaldı'}. Çizgiyi aşmak daha çok puan kırar.`;
    }
  } else if (g === 'timefeel') {
    const tf = r.timefeel;
    if (tf) {
      tf.marks = [];
      for (const [pid, a] of r.ans) {
        const p = r.players.get(pid); if (!p) continue;
        const sc = timeGames.scoreTime(tf, a.v);
        if (sc.pts) givePoints(r, p, sc.pts);
        tf.marks.push({ n: p.name, av: p.av, ms: a.v });
        rows.push({ n: p.name, av: p.av, v: `${trSec(sc.sec)} sn (${sc.dev >= 0 ? '+' : '−'}${trSec(Math.abs(sc.dev))})${sc.perfect ? ' · 🎯 TAM İSABET' : ''}`, pts: sc.pts, missed: sc.pts === 0 });
      }
      revVal = `Hedef ${trSec(tf.target)} sn`;
      revExtra = 'Her 0,1 saniyelik sapma puanı düşürür. Sayaç yoktu; herkes içinden saydı.';
    }
  } else if (g === 'needlestop') {
    const nd = r.needlestop;
    if (nd) {
      nd.marks = [];
      for (const [pid, a] of r.ans) {
        const p = r.players.get(pid); if (!p) continue;
        const sc = timeGames.scoreNeedle(nd, a.v);
        if (sc.pts) givePoints(r, p, sc.pts);
        nd.marks.push({ n: p.name, av: p.av, ang: sc.angle });
        rows.push({ n: p.name, av: p.av, v: `${Math.round(sc.dev)}° sapma${sc.inside ? '' : ' · bölge dışı'}${sc.perfect ? ' · 🎯 TAM İSABET' : ''}`, pts: sc.pts, missed: sc.pts === 0 });
      }
      revVal = null;
      revExtra = 'Bölgenin merkezine yaklaştıkça puan artar. Her turda ibre hızlanır ve bölge daralır.';
    }
  } else if (g === 'uniqueanswer') {
    const counts=new Map();for(const a of r.ans.values())counts.set(a.v,(counts.get(a.v)||0)+1);
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const unique=counts.get(a.v)===1;const pts=unique?150:0;if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:a.v,pts});}
    revVal=null;revExtra='Yalnızca başka hiç kimsenin yazmadığı cevaplar puan aldı.';
  } else if (g === 'duel321') {
    for (const p of r.players.values()) { const won = p.name === q.winner; if (won) givePoints(r, p, 100); rows.push({ n: p.name, av: p.av, v: won ? q.answer : '—', pts: won ? 100 : 0 }); }
    revVal = q.answer || q.names.slice(0, 4).join(', ');
  } else if (g === 'shadetile' || g === 'locationmemory' || g === 'lasermirrors') {
    cnt=Array((q.o||[]).length||36).fill(0);
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const ok=a.v===q.v;const pts=ok?200+speedBonus(r,a,100):0;if(typeof a.v==='number'&&cnt[a.v]!=null)cnt[a.v]++;if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:a.v,pts});}
    revVal=q.o&&q.o[q.v]!=null?q.o[q.v]:q.v;revExtra='Doğru kare / çıkış gösterildi.';
  } else if (g === 'smallestunique') {
    const counts=new Map();for(const a of r.ans.values())counts.set(a.v,(counts.get(a.v)||0)+1);
    const candidates=[...r.ans.entries()].filter(([,a])=>counts.get(a.v)===1).sort((a,b)=>a[1].v-b[1].v);
    const winner=candidates[0]?.[1].v;
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const ok=winner!=null&&a.v===winner;const pts=ok?300:0;if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:a.v,pts});}
    revVal=winner==null?'Benzersiz sayı seçilemedi':winner;revExtra='En küçük benzersiz sayı puan kazandı.';
  } else if (g === 'mastermind') {
    const mm = r.mastermind;
    for (const p of activePlayers(r)) {
      const hist = mm.guesses.get(p.id) || [];
      if (!hist.length) continue;
      const si = mm.solvedOrder.indexOf(p.id);
      let pts, v;
      if (si >= 0) {
        pts = 200 + (MM_MAX - hist.length) * 25 + (si === 0 ? 60 : si === 1 ? 30 : 0);
        v = `Çözdü · ${hist.length}. denemede${si === 0 ? ' · ilk çözen' : ''}`;
      } else {
        const best = hist.slice().sort((x, y) => (y.exact * 3 + y.present) - (x.exact * 3 + x.present))[0];
        pts = best.exact * 30 + best.present * 10;
        v = `Çözemedi · en iyi: ${best.exact} doğru yer, ${best.present} doğru renk · ${hist.length} deneme`;
      }
      givePoints(r, p, pts); rows.push({ n: p.name, av: p.av, v, pts });
    }
    revVal = mm.secret; revExtra = mm.solvedOrder.length ? 'Çözenler denemesi azaldıkça daha çok puan aldı.' : 'Kimse çözemedi; en iyi tahminler üzerinden puan verildi.';
  } else if (g === 'lightsout') {
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const left=[...a.v].filter(x=>x==='1').length;const pts=left===0?300:Math.max(0,100-left*15);if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:`${left} ışık açık`,pts});}
    revVal='Tüm ışıklar kapalı';revExtra='En az açık ışık bırakan en yüksek puanı aldı.';
  } else if (g === 'guessarena' && r.guessArena) {
    const target = r.guessArena.target;
    const kind = r.guessArena.kind;
    const unit = kind === 'balls' ? 'top' : kind === 'angle' ? '°' : '%';
    const maxDiff = kind === 'balls' ? 120 : kind === 'angle' ? 180 : 100;
    const scored = [...r.ans.entries()].map(([key, a]) => ({ key, a, diff: kind === 'angle' ? 180 - Math.abs(180 - Math.abs(Number(a.v) - target) % 360) : Math.abs(Number(a.v) - target) }))
      .sort((a, b) => a.diff - b.diff || a.a.t - b.a.t);
    const best = scored.length ? scored[0].diff : Infinity;
    rows = scored.map((x, idx) => {
      const pts = Math.max(0, Math.round(500 * (1 - x.diff / maxDiff)));
      if (x.key[0] === 't') {
        const team = r.teams[Number(x.key.slice(1))];
        if (team) team.score += pts;
        return { n: team ? team.name : 'Takım', av: '🏳️', c: team ? team.color : null, v: x.a.v, diff: x.diff, unit, pts, winner: x.diff === best };
      }
      const player = r.players.get(x.key);
      if (!player) return null;
      givePoints(r, player, pts);
      return { n: player.name, av: player.av, v: x.a.v, diff: x.diff, unit, pts, winner: x.diff === best };
    }).filter(Boolean);
    const missedKeys = new Set();
    for (const player of r.players.values()) {
      const key = akey(r, player);
      if (!r.ans.has(key) && !missedKeys.has(key)) {
        missedKeys.add(key);
        const team = key[0] === 't' ? r.teams[Number(key.slice(1))] : null;
        rows.push({ n: team ? team.name : player.name, av: team ? '🏳️' : player.av, c: team ? team.color : null, v: null, diff: null, unit, pts: 0, missed: true });
      }
    }
    revVal = target;
    revExtra = kind === 'balls' ? 'Ekranda gösterilen toplam top sayısı.' : kind === 'trajectory' ? 'Topun düştüğü yatay konum.' : kind === 'angle' ? 'Hedef çubuğun açısı.' : 'Gerçek kesim yüzdesi.';
  } else if (party.has(g) && r.party) {
    ({ revVal, revExtra } = party.score(r, rows));
  } else if (g === 'rota' && r.route) {
    const rt = r.route;
    for (const p of r.players.values()) {
      const win = rt.solved.get(p.id);
      const pts = routeGame.points(rt, p.id) + (win ? speedBonus(r, { t: win.time }, 100) : 0);
      givePoints(r, p, pts);
      rows.push({ n: p.name, av: p.av, v: win ? `${win.count} tahminde tamamladı` : 'Tamamlayamadı', pts });
    }
    revVal = `${rt.path.length - 2} adımlık rota`; revExtra = '';
  } else if (g === 'wordle' && r.wordle) {
    const solved = [...r.wordle.solved.entries()].sort((a,b) => a[1].time - b[1].time);
    solved.forEach(([pid, data], idx) => { const p = r.players.get(pid); if (!p) return; const pts = Math.max(50, 220 - idx * 35 - (data.attempt - 1) * 10); givePoints(r,p,pts); rows.push({n:p.name,av:p.av,v:`${data.attempt}. denemede`,pts}); });
    for (const p of r.players.values()) if (!r.wordle.solved.has(p.id)) rows.push({n:p.name,av:p.av,v:'Bulamadı',pts:0});
    revVal = r.wordle.target; revExtra = 'Yeşil: doğru harf ve konum · Sarı: kelimede var · Gri: kelimede yok';
  } else if (g === 'kelimelik' && r.kelimelik) {
    const solved = [...r.kelimelik.solved.entries()].sort((a,b) => a[1].time - b[1].time);
    solved.forEach(([pid, data], idx) => { const p = r.players.get(pid); if (!p) return; const pts = Math.max(25, 180 - idx * 30 - (r.kelimelik.opened - 1) * 8); givePoints(r,p,pts); rows.push({n:p.name,av:p.av,v:data.answer,pts}); });
    revVal = r.kelimelik.target; revExtra = 'İlk doğru bilen en yüksek puanı aldı.';
  } else if (g === 'bagdastirici' && r.bag) {
    for (const [pid,a] of r.bag.answers) { const p=r.players.get(pid); if(!p) continue; const accepted=r.bag.judged.has(pid); const pts=accepted?100:0; if(pts) givePoints(r,p,pts); rows.push({n:p.name,av:p.av,v:a.v,pts}); }
    revVal = r.bag.accepted.join(' · '); revExtra = 'Oda sahibi tarafından kabul edilen cevaplar puan kazandı.';
  } else if (g === 'palavra' && r.palavra) {
    const tally = new Map();
    for (const [pid,idx] of r.palavra.votes) { const fakeOwner = r.palavra.optionOwners[idx]; if (fakeOwner) tally.set(fakeOwner,(tally.get(fakeOwner)||0)+1); if (idx === r.palavra.correctIndex) { const p=r.players.get(pid); if(p){givePoints(r,p,100); rows.push({n:p.name,av:p.av,v:'Gerçek cevabı buldu',pts:100});} } }
    for (const [pid] of r.palavra.fake) { const p=r.players.get(pid); if(!p) continue; const fooled=tally.get(pid)||0; const pts=fooled*50; if(pts) givePoints(r,p,pts); rows.push({n:p.name,av:p.av,v:`${fooled} kişi cevabına inandı`,pts}); }
    r.palavra.results = r.palavra.options.map((text,i)=>({text,real:i===r.palavra.correctIndex,owner:r.palavra.optionOwners[i] ? (r.players.get(r.palavra.optionOwners[i])||{}).name : null}));
    revVal = r.palavra.real; revExtra = 'Gerçek cevap ve anonim oyuncu cevapları açıldı.';
  } else if (g === 'survey' || g === 'nadir') {
    cnt = Array((q.o || []).length).fill(0);
    const scoreByText = q.scores || {};
    for (const [pid,a] of r.ans) {
      const p=r.players.get(pid); if(!p) continue;
      const text=q.o[a.v];
      const frequency=clamp(scoreByText[text],0,100,0);
      const pts = g === 'nadir' ? Math.max(10, (100-frequency)*3) : frequency*2;
      givePoints(r,p,pts); cnt[a.v]++;
      rows.push({n:p.name,av:p.av,v:a.v,pts,frequency});
    }
    revVal = null;
    revExtra = g === 'nadir'
      ? 'En az seçilen seçenek en yüksek puanı kazandırdı. Dağılım oyun için hazırlanmıştır; gerçek anket verisi değildir.'
      : 'Oyun için hazırlanmış anket puanlarıdır; gerçek anket verisi değildir.';
  } else if (g === 'tf' || g === 'quiz' || g === 'comparison' || g === 'liar' || g === 'animation' || g === 'records' || g === 'proverb' || g === 'quote' || g === 'plate' || g === 'yks' || g === 'bizim' || g === 'bigger' || ['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(g)) {
    cnt = Array((q.o || []).length).fill(0);
    revVal = (g === 'yks' || g === 'bizim' || g === 'animation' || g === 'records' || ['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(g)) ? (q.o && q.o[q.v] != null ? q.o[q.v] : null) : q.v; // şıklı oyunlarda doğru şık indeksi (yüzde çubuğunda işaretlenir)
    revExtra = q.x || '';
    for (const [pid, a] of r.ans) {
      const p = r.players.get(pid);
      if (!p) continue;
      if (typeof a.v === 'number' && cnt[a.v] != null) cnt[a.v]++;
      const ok = a.v === q.v;
      const half = !ok && g === 'celebmerge' && Array.isArray(q.partial) && q.partial[a.v];
      const ratio = Math.max(0, (r.deadline - a.t) / ((r.activeSec || 20) * 1000));
      const pts = g === 'bizim' && pid === q.by ? 0 : ok ? 200 + Math.round(250 * ratio) + speedBonus(r, a, 100) : half ? 80 + speedBonus(r, a, 40) : 0;
      givePoints(r, p, pts);
      rows.push({ n: p.name, av: p.av, c: r.mode === 'team' && p.team != null ? r.teams[p.team].color : null, v: a.txt != null ? a.txt : a.v, pts });
    }
  } else if (g === 'wyr' || g === 'ml') {
    cnt = Array((q.o || []).length).fill(0);
    for (const [, a] of r.ans) {
      if (typeof a.v === 'number' && cnt[a.v] != null) cnt[a.v]++;
    }
    let maxC = 0;
    for (const c of cnt) if (c > maxC) maxC = c;
    const majSet = new Set();
    cnt.forEach((c, idx) => { if (maxC > 0 && c === maxC) majSet.add(idx); });
    for (const [pid, a] of r.ans) {
      const p = r.players.get(pid);
      if (!p) continue;
      const pts = (majSet.has(a.v) ? 100 : 25) + speedBonus(r, a, 100);
      givePoints(r, p, pts);
      rows.push({ n: p.name, av: p.av, c: r.mode === 'team' && p.team != null ? r.teams[p.team].color : null, v: a.v, pts });
    }
    revVal = null;
  } else if (g === 'closest' || g === 'priceguess' || g === 'celebrityage') {
    const v = q.v;
    const L = [...r.ans].map(([k, a]) => ({ k, a, d: Math.abs(a.v - v) })).sort((x, y) => x.d - y.d);
    const ds = [...new Set(L.map(x => x.d))];
    rows = L.map(x => {
      const rk = ds.indexOf(x.d);
      const base = rk === 0 ? 200 : rk === 1 ? 120 : rk === 2 ? 70 : 25;
      const speed = speedBonus(r, x.a, 60);
      const pts = base + speed;
      if (x.k[0] === 't') {
        const tm = r.teams[+x.k.slice(1)];
        if (tm) tm.score += pts;
        return { n: tm ? tm.name : 'Takım', av: '🏳️', c: tm ? tm.color : null, v: x.a.v, pts };
      }
      const p = r.players.get(x.k);
      if (!p) return null;
      p.score += pts;
      return { n: p.name, av: p.av, v: x.a.v, pts };
    }).filter(Boolean);
  } else if (g === 'emoji' || g === 'song' || g === 'songburst' || g === 'film' || g === 'pixel' || g === 'careerpath') {
    const corr = [...r.ans.entries()]
      .filter(([, a]) => a.ok)
      .sort((a, b) => a[1].t - b[1].t);
    const rankPts = [250, 170, 120, 80, 50];
    corr.forEach(([pid, a], idx) => {
      const p = r.players.get(pid);
      if (!p) return;
      const stageBonus = g === 'songburst' ? Math.max(0, 8 - Number(a.stage || 0)) * 35 : 0;
      const basePts = g === 'film' ? filmGame.points(a.fi || 0, q.scenes.length, a.bad || 0)
        : g === 'pixel' ? (FRAME_PTS[a.fi] != null ? FRAME_PTS[a.fi] : 20)
        : g === 'careerpath' ? Math.max(40, 240 - Math.max(0, (a.fi || 2) - 2) * 28 - (a.bad || 0) * 10)
        : (rankPts[idx] != null ? rankPts[idx] : 25);
      const pts = basePts + speedBonus(r, a, 100) + stageBonus;
      givePoints(r, p, pts);
      rows.push({ n: p.name, av: p.av, c: r.mode === 'team' && p.team != null ? r.teams[p.team].color : null, v: a.v, pts });
    });
    for (const [pid, a] of r.ans) {
      if (!a.ok) {
        const p = r.players.get(pid);
        if (p) rows.push({ n: p.name, av: p.av, c: null, v: a.v, pts: 0 });
      }
    }
    if ((g === 'film' || g === 'pixel' || g === 'careerpath') && r.wrong) {
      for (const [pid, w] of r.wrong) {
        if (r.ans.has(pid)) continue;
        const p = r.players.get(pid);
        if (p) rows.push({ n: p.name, av: p.av, c: null, v: w.last, pts: 0 });
      }
    }
    if (g === 'song' || g === 'songburst') {
      revVal = `${q.title} — ${q.artist}`;
      revExtra = `Tür: ${q.c}`;
    } else if (g === 'careerpath') {
      revVal = q.name;
      revExtra = (q._item ? q._item.steps : []).map(x => `${x.club} ${x.from}${x.to ? '–' + x.to : '–'}${x.loan ? ' (k)' : ''}`).join(' → ');
    } else if (g === 'pixel') {
      revVal = q.title;
      revExtra = `Açılan seviye: ${q.sceneIndex + 1}/${q.scenes.length}`;
    } else if (g === 'film') {
      if (q.skipped) { revVal = null; revExtra = q.x || ''; }
      else {
        revVal = `${q.title}${q.tr ? ' · ' + q.orig : ''} (${q.year})`;
        revExtra = `Doğru seçenek: ${q.o[q.correctIndex]}. Açılan kare: ${q.sceneIndex + 1}/${q.scenes.length}`;
        revExtra = `Açılan kare: ${q.sceneIndex + 1}/${q.scenes.length}`;
      }
    }
  }

  if (q.am === 'open' && !['song', 'songburst', 'film'].includes(g)) { cnt = null; revVal = answerMode.displayAnswer(g, q); } // şıksız tur: yüzde çubuğu yok, doğru cevap yazıyla gösterilir
  if (q.skipped) { revVal = null; revExtra = ''; }
  const got = puanlama.normalize(r, g, q, rows, before);
  rows.sort((a, b) => b.pts - a.pts);
  awards.track(r, rows, g);
  extras.log(r, rows);
  const hot = applyStreaks(r, g, q, got);
  r.rev = { hot, v: revVal, cnt, x: revExtra, rows, surveyRanks: ['survey','nadir'].includes(g) ? Object.entries(q.scores || {}).map(([text,points])=>({text,points})).sort((a,b)=>g === 'nadir' ? a.points-b.points : b.points-a.points) : null };
  r.phase = 'reveal';

  let nextAction = () => finish(r);
  if (g === 'guessarena' && r.guessArena && !(r.mix && r.mix.active)) {
    nextAction = () => {
      if (r.guessArena.stage < 3) r.guessArena.stage++;
      else if (r.guessArena.repeat < r.guessArena.roundsPerMini - 1) { r.guessArena.repeat++; r.guessArena.stage = 0; }
      else { finish(r); return; }
      startRound(r);
    };
  } else if (r.mix && r.mix.active) {
    r.mix.completedRounds++;
    const completedGameId = r.mix.schedule[r.mix.step];
    if (completedGameId) {
      r.mix.gameProgress[completedGameId] = (r.mix.gameProgress[completedGameId] || 0) + 1;
    }
    if (r.mix.completedRounds >= r.mix.totalRounds) {
      nextAction = () => finish(r);
    } else {
      // Programdaki sıradaki TEK turu ilerlet; tüm turlar önceden karıştırıldı.
      r.mix.step++;
      nextAction = () => startRound(r);
    }
  } else {
    nextAction = () => (r.cfg.rounds && r.round >= r.cfg.rounds ? finish(r) : startRound(r));
  }

  push(r);
  r.timer = setTimeout(nextAction, g === 'songburst' && q.audio ? FULL_SONG_MS : g === 'bagdastirici' ? 12000 : g === 'bigger' || g === 'rota' || party.has(g) ? 8000 : 5000);
}

// ---- Açık Artırma: ürün başına teklif → sonuç → değerleme → kararı site verir ----
function aucLive(r) { return r && r.game === 'auction' && r.auction && r.phase === 'question'; }

function startAucItem(r) {
  clearTimeout(r.timer);
  const a = r.auction;
  auction.openBidding(a);
  r.activeSec = a.total / 1000; r.deadline = a.deadline;
  r.q = { t: 'Açık Artırma', c: `Ürün ${a.index + 1}/${a.items.length}` };
  r.timer = setTimeout(() => aucResolve(r), a.total);
  push(r);
}

function aucResolve(r) {
  const a = r.auction;
  if (!aucLive(r) || a.stage !== 'bid') return;
  clearTimeout(r.timer);
  const e = auction.resolve(a);
  r.deadline = 0;
  r.timer = setTimeout(() => aucNext(r), auction.SHOW_MS + (e.coin ? auction.COIN_EXTRA_MS : 0));
  push(r);
}

function aucNext(r) {
  const a = r.auction;
  if (!aucLive(r) || a.stage !== 'show') return;
  clearTimeout(r.timer);
  const st = auction.next(a);
  if (st === 'bid') { startAucItem(r); return; }
  r.deadline = 0;
  r.q = { t: 'Açık Artırma', c: 'Değerleme' };
  r.timer = setTimeout(() => aucAppraise(r), 2200);
  push(r);
}

function aucAppraise(r) {
  const a = r.auction;
  if (!aucLive(r) || a.stage !== 'appraisal') return;
  clearTimeout(r.timer);
  const st = auction.appraiseStep(a);
  if (st === 'verdict') {
    r.q = { t: 'Açık Artırma', c: 'Karar' };
    r.timer = setTimeout(() => finishAuction(r), auction.VERDICT_MS);
  } else r.timer = setTimeout(() => aucAppraise(r), auction.AP_STEP_MS);
  push(r);
}

function finishAuction(r) {
  const a = r.auction;
  if (!a || r.phase === 'end') return;
  clearTimeout(r.timer);
  // Host oyunu erken bitirdiyse karar yine de verilsin: kalan ürünleri satılmamış say.
  if (!a.verdict) {
    if (a.stage === 'bid' && a.log.length < a.items.length) auction.resolve(a);
    while (a.log.length < a.items.length) { const i = a.log.length, it = a.items[i]; a.log.push({ i, icon: it.icon, name: it.name, bids: [0, 0], winner: null, price: 0, tie: true, coin: false }); }
    a.stage = 'verdict'; a.ap = a.items.length; a.verdict = auction.judge(a);
  }
  a.stage = 'done';
  const names = Object.fromEntries(a.ids.map(id => { const pl = r.players.get(id); return [id, pl ? pl.name : 'Oyuncu']; }));
  a.commentary = auction.commentaryText(a, names);
  const top = Math.max(1, ...a.ids.map(id => auction.scoreOf(a, id)));
  for (const id of a.ids) { const pl = r.players.get(id); if (pl) pl.score += Math.round(100 * auction.scoreOf(a, id) / top); }
  if (process.env.GEMINI_API_KEY) {
    const info = a.verdict.rows.map(x => ({ oyuncu: names[x.id], deger: x.worth, harcadi: x.spent, kalan: x.remaining }));
    const prompt = `Türkçe, kısa (en fazla 2 cümle) ve eğlenceli bir açık artırma oyun sonu yorumu yaz. Gerçek para yok, sanal oyun parası. Kazanan: ${a.verdict.winner ? names[a.verdict.winner] : 'berabere'}. Sonuçlar: ${JSON.stringify(info)}. Yalnızca bu sonuçları yorumla, yeni veri uydurma.`;
    fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) })
      .then(x => x.ok ? x.json() : null)
      .then(data => { const t = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text; if (t) { a.commentary = clean(t, 500); push(r); } })
      .catch(() => {});
  }
  r.phase = 'end'; r.awards = awards.assign(r); r.round = 1;
  for (const p of r.players.values()) p.night += p.score;
  extras.record(r);
  push(r);
}

function finish(r) {
  if (r.phase === 'end') return;
  r.paused = null;
  if (r.game === 'auction' && r.auction) { finishAuction(r); return; }
  clearTimeout(r.timer);
  clearTimeout(r.sceneTimer);
  clearTimeout(r.kelimeHintTimer);
  clearTimeout(r.careerTimer);
  r.phase = 'end';
  r.awards = awards.assign(r);
  for (const p of r.players.values()) {
    const gamePts = r.mode === 'team' && p.team != null && r.teams[p.team] ? r.teams[p.team].score : p.score;
    p.night += gamePts;
  }
  extras.record(r);
  push(r);
}

function toLobby(r) {
  r.paused = null;
  if (r.solo) { bots.removeBots(r); r.solo = null; }
  r.host = r.owner; // geçici yönetici lobide yetki taşımaz
  clearTimeout(r.timer);
  clearTimeout(r.sceneTimer);
  clearTimeout(r.kelimeHintTimer);
  clearTimeout(r.careerTimer);
  r.phase = 'lobby';
  r.awards = {}; r.stats = null;
  r.round = 0;
  r.cn = null;
  r.ww = null;
  r.imp = null;
  r.mix = null;
  r.guessArena = null;
  r.tabu = null;
  r.tombala = null;
  r.q = null;
  r.rev = null;
  r.teams = [];
  r.mode = 'solo';
  for (const p of r.players.values()) {
    p.score = 0;
    p.team = null;
    p.spymaster = false;
    p.role = null;
    p.alive = true;
    p.isImposter = false;
    p.secretWord = null;
    p.ready = false;
  }
  push(r);
}

function leave(r, p) {
  r.players.delete(p.id);
  if (quoGame(r.game) && r.phase === 'question' && r.quo) {
    const seat = r.quo.seats.indexOf(p.id);
    if (seat >= 0 && r.quo.state.winner === null) {
      if (r.game === 'quoridor4') { quoridor4.forfeit(r.quo.state, seat); r.quo.state.no++; } else r.quo.state.winner = 1 - seat;
    }
  }
  if (!r.players.size || !bots.humansOf(r).length) {
    clearTimeout(r.timer);
    clearTimeout(r.sceneTimer);
    clearTimeout(r.barTimer);
    rooms.delete(r.code);
    return;
  }
  if (r.owner === p.id) {
    const humans = bots.humansOf(r);
    const nextHost = humans.find(x => x.on) || humans[0];
    r.host = r.owner = nextHost.id;
  } else if (r.host === p.id) r.host = r.owner;
  if (r.game === 'tabu' && r.tabu && r.phase === 'question') { tabu.onLeave(r, p); return; }
  if (r.game === 'tombala' && r.tombala && r.phase === 'question') { tombala.onLeave(r, p); return; }
  if (r.game === 'werewolf' && r.ww && r.phase === 'question' && r.ww.subPhase !== 'ended') {
    r.ww.votes.delete(p.id);
    r.ww.nightActions.wolfVotes.delete(p.id);
    if (checkWerewolfWin(r)) return;
  }
  if (r.phase === 'question' && allDone(r)) reveal(r);
  else push(r);
}

function addPlayer(r, name, s, avatar) {
  const used = new Set([...r.players.values()].map(p => p.av));
  const taken = new Set([...r.players.values()].map(x => x.name.toLocaleLowerCase('tr-TR')));
  const base = clean(name, 12) || 'Oyuncu';
  let unique = base;
  for (let i = 2; taken.has(unique.toLocaleLowerCase('tr-TR')); i++) unique = base.slice(0, 11 - String(i).length).trim() + ' ' + i;
  const p = {
    id: 'p' + ++r.seq,
    key: crypto.randomBytes(12).toString('hex'),
    name: unique,
    av: AV.includes(avatar) ? avatar : (AV.find(a => !used.has(a)) || '🎉'),
    sid: s.id,
    on: true,
    off: 0,
    ready: false,
    team: null,
    spymaster: false,
    role: null,
    alive: true,
    isImposter: false,
    secretWord: null,
    score: 0,
    night: 0
  };
  r.players.set(p.id, p);
  s.data.code = r.code;
  s.data.id = p.id;
  return p;
}

function buildView(r, p) {
  if (r.phase === 'lobby') tabu.ensureTeams(r);
  const base = {
    code: r.code,
    me: p.id,
    host: r.host,
    owner: r.owner,
    sec: { locked: Boolean(r.locked), approval: Boolean(r.approval), hasPass: Boolean(r.pass), ...(p.id === r.owner ? { pass: r.pass || '' } : {}) },
    pending: p.id === r.owner && r.pending ? [...r.pending.values()].map(x => ({ id: x.id, name: x.name, av: x.av })) : [],
    solo: Boolean(r.solo),
    phase: r.phase,
    game: r.game,
    mode: r.mode,
    lobbyConfig: r.phase === 'lobby' ? (r.lobbyConfig || { game: 'tf', mixMode: false, mixGames: [] }) : null,
    cfg: {
      difficulty: getActiveDifficulty(r),
      rounds: r.cfg.rounds,
      time: r.game === 'bigger' && r.phase === 'question' ? 30 : (OWN_TIME_GAMES.has(r.game) && r.phase === 'question' && r.activeSec ? r.activeSec : r.cfg.time),
      teams: r.cfg.teams,
      imposterCount: r.cfg.imposterCount || 1,
      imposterGuessBonus: Boolean(r.cfg.imposterGuessBonus),
      wordLength: r.cfg.wordLength || 5,
      biggerCategory: r.cfg.biggerCategory || '',
      kelimeCategory: r.cfg.kelimeCategory || 'Tümü',
      answerMode: r.cfg.answerMode || 'auto',
    },
    round: r.round,
    teams: r.teams,
    players: [...r.players.values()].map(x => ({
      id: x.id,
      name: x.name,
      av: x.av,
      team: x.team,
      tt: x.tabuTeam,
      spymaster: Boolean(x.spymaster),
      alive: x.alive !== false,
      streak: x.streak || 0,
      score: x.score,
      night: x.night,
      ready: x.ready,
      on: x.on,
      bot: Boolean(x.bot),
      done: r.phase === 'question' && r.game !== 'werewolf' && r.ans && r.ans.has(akey(r, x)) // gece hamlesi rolü açık etmesin
    })),
    left: r.phase === 'question' ? (r.paused ? r.paused.left : Math.max(0, r.deadline - Date.now())) : 0,
    paused: Boolean(r.paused),
    awards: r.awards || {},
    tombalaReader: r.phase === 'lobby' ? tombala.lobbyReader(r) : null,
    custom: r.phase === 'lobby' ? extras.customView(r, p) : null,
    night: r.phase === 'lobby' || r.phase === 'end' ? extras.summary(r) : null,
    karne: r.phase === 'end' ? party.karne(r) : null,
    mine: r.phase === 'question' && r.ans && r.ans.has(akey(r, p)),
    attempt: r.phase === 'question' && r.wrong && r.wrong.get(akey(r, p))
      ? { n: r.wrong.get(akey(r, p)).n, last: r.wrong.get(akey(r, p)).last, retryIn: Math.max(0, r.wrong.get(akey(r, p)).until - Date.now()) }
      : null,
    rev: r.phase === 'reveal' ? r.rev : null,
    mix: r.mix && r.mix.active ? {
      active: true,
      games: r.mix.games,
      currentGame: getActiveGameId(r),
      nextGame: r.mix.schedule[r.mix.step + 1] || null,
      completedRounds: r.mix.completedRounds,
      totalRounds: r.mix.totalRounds,
      roundsPerGame: r.mix.roundsPerGame,
      roundCounts: r.mix.roundCounts,
      gameProgress: r.mix.gameProgress,
      randomized: true
    } : null,
  };

  if (r.game === 'battleship' && r.bs) {
    const names = Object.fromEntries([...r.players.values()].map(x => [x.id, x.name]));
    base.bs = battleship.view(r.bs, p.id, { names, now: Date.now() });
  }
  if (r.game === 'auction' && r.auction) {
    const names = Object.fromEntries(r.auction.ids.map(id => { const pl = r.players.get(id); return [id, pl ? pl.name : 'Oyuncu']; }));
    base.auction = auction.view(r.auction, p.id, { names, now: Date.now(), ended: r.phase === 'end' });
    if (r.phase === 'question') base.q = r.q;
  }

  if (r.phase === 'question' || r.phase === 'reveal') {
    if (r.game === 'battleship' && r.bs) { base.q = { t: 'Amiral Battı', c: '10×10 deniz savaşı' }; }
    else if (r.game === 'careerpath' && r.q) { { const open = r.phase === 'question', it = r.q._item || {}; base.q={t:r.q.t,c:r.q.c,steps:open?(r.q.steps||[]):(it.steps||r.q.steps||[]),total:r.q.total||0,pos:open?r.q.pos:it.pos,nat:open?r.q.nat:it.nat,shown:(r.q.steps||[]).length}; } }
    else if (r.game === 'auction') { /* private auction state is prepared above */ }
    else if (r.game === 'codenames' && r.cn) {
      base.cn = {
        turnTeam: r.cn.turnTeam,
        clue: r.cn.clue,
        guessesLeft: r.cn.guessesLeft,
        redLeft: r.cn.redLeft,
        blueLeft: r.cn.blueLeft,
        winnerTeam: r.cn.winnerTeam,
        reason: r.cn.reason,
        log: r.cn.log.slice(-8),
        isSpymaster: Boolean(p.spymaster),
        myTeam: p.team,
        cards: r.cn.cards.map(c => ({
          idx: c.idx,
          word: c.word,
          revealed: c.revealed,
          byTeam: c.byTeam,
          type: (c.revealed || p.spymaster) ? c.type : undefined
        }))
      };
      base.q = { t: `Codenames · ${r.cn.turnTeam === 0 ? 'Kırmızı' : 'Mavi'} Takım Sırası`, c: '5x5 Kelime Tahtası' };
    } else if (r.game === 'werewolf' && r.ww) {
      let detectiveResult = null;
      if (p.role === 'detective' && r.ww.nightActions.detectiveCheck) {
        const target = r.players.get(r.ww.nightActions.detectiveCheck);
        if (target) {
          detectiveResult = `${target.name}: ${target.role === 'werewolf' ? '🐺 VAMPİR' : '🏡 VAMPİR DEĞİL'}`;
        }
      }
      base.ww = {
        dayNum: r.ww.dayNum,
        subPhase: r.ww.subPhase,
        myRole: p.role,
        alive: p.alive,
        nightActionSubmitted: Boolean(r.ans && r.ans.has(p.id)),
        wolfVotes: r.ww.nightActions.wolfVotes ? r.ww.nightActions.wolfVotes.size : 0,
        nightTargets: [...r.players.values()].filter(x => x.alive && x.id !== p.id && (p.role !== 'werewolf' || x.role !== 'werewolf')).map(x => ({id:x.id,name:x.name,av:x.av})),
        lastNightSummary: r.ww.lastNightSummary,
        lastVoteSummary: r.ww.lastVoteSummary,
        winner: r.ww.winner,
        history: r.ww.history.slice(-10),
        chat: (r.ww.chat || []).filter(c => c.day === r.ww.dayNum).slice(-8),
        detectiveResult,
        votedCount: r.ww.votes ? r.ww.votes.size : 0,
        myVote: r.ww.votes ? r.ww.votes.get(p.id) || null : null
      };
      base.q = {
        t: r.ww.subPhase === 'night' ? `🌙 ${r.ww.dayNum}. Gece` : r.ww.subPhase === 'day_discuss' ? `☀️ ${r.ww.dayNum}. Gün · Tartışma` : `🗳️ ${r.ww.dayNum}. Gün · Oylama`,
        c: 'Vampir Köylü'
      };
    } else if (r.game === 'imposter' && r.imp) {
      base.imp = {
        category: r.imp.category,
        subPhase: r.imp.subPhase,
        myWord: p.secretWord || '',
        isImposter: Boolean(p.isImposter),
        clues: r.imp.clues,
        clueCount: r.imp.clues.length,
        playerCount: activePlayers(r).length,
        votedCount: r.imp.votes ? r.imp.votes.size : 0,
        myVote: r.imp.votes ? r.imp.votes.get(p.id) || null : null,
        caughtTargetId: r.imp.caughtTargetId || null
      };
      base.q = { t: `🕵️ Gizli Kelime (${r.imp.category})`, c: 'Imposter' };
    } else if (r.game === 'guessarena' && r.guessArena && r.q) {
      base.q = {
        t: r.q.t, c: r.q.c, u: r.q.u, arenaPrompt: r.arenaPrompt,
        arena: {
          stage: r.guessArena.stage, repeat: r.guessArena.repeat || 0, roundsPerMini: r.guessArena.roundsPerMini || 1, kind: r.guessArena.kind,
          balls: r.phase === 'question' && r.guessArena.kind === 'balls' ? r.guessArena.balls : [],
          launchAngle: r.guessArena.launchAngle,
          flight: r.phase === 'question' && r.guessArena.kind === 'trajectory' ? r.guessArena.flight : null,
          target: r.phase === 'reveal' ? r.guessArena.target : null
        }
      };
    } else if ((r.game === 'song' || r.game === 'songburst' || r.game === 'film' || r.game === 'pixel') && r.q && r.q.loading) {
      base.q = { t: r.q.t, c: '', u: '', loading: true };
    } else if ((r.game === 'song' || r.game === 'songburst') && r.q) {
      base.q = {
        t: r.q.t,
        c: r.q.c,
        u: r.q.u || '',
        clipSec: r.q.clipSec, stage: r.q.stage || 0, stageDurations:r.q.stageDurations || null,
        o: r.q.o,
        audio: r.q.audio,
        seek: r.q.seek,
        playAt: r.q.playAt,
        serverNow: Date.now(),
      };
    } else if (r.game === 'film' && r.q) {
      base.q = r.q.skipped ? { t: r.q.t, c: '', u: '', x: r.q.x || '', skipped: true } : filmGame.viewOf(r.q, r.phase === 'reveal');
    } else if (r.game === 'pixel' && r.q) {
      const idx = Math.min(r.q.sceneIndex || 0, r.q.scenes.length - 1);
      base.q = {
        t: r.q.t,
        c: r.q.c,
        u: r.q.u || '',
        sceneIndex: idx,
        serverNow: Date.now(),
        nextAt: r.q.nextAt || 0,
        totalScenes: r.q.scenes.length,
        unlockedScenes: r.q.scenes.slice(0, idx + 1),
        x: r.phase === 'reveal' ? (r.q.x || '') : ''
      };
    } else if (['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(r.game) && r.q && r.q.loading) {
      base.q = { t: r.q.t, c: r.q.c || '', loading: true };
    } else if (['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(r.game) && r.q) {
      base.q = { t: r.q.t, c: r.q.c, o: r.q.o, image: r.q.image || '', images: r.q.images || null, x: r.phase === 'reveal' ? (r.q.x || '') : '' };
      if (r.game === 'celebmerge') base.q.mid = r.q.mid;
      if (r.game === 'celebmerge' && r.phase === 'reveal') base.q.names = r.q.names || null;
    } else if (party.has(r.game) && r.q && r.party) {
      base.party = party.view(r, p);
      base.q = { t: r.q.t, c: r.q.c };
    } else if (r.game === 'rota' && r.q && r.route) {
      base.route = routeGame.view(r.route, p.id, r.phase === 'reveal');
      base.q = { t: r.q.t, c: r.q.c };
    } else if (r.game === 'wordle' && r.q && r.wordle) {
      base.wordle = { length: r.q.length, maxAttempts: r.wordle.maxAttempts, guesses: r.wordle.guesses.get(p.id) || [], solved: r.wordle.solved.has(p.id), solvedCount: r.wordle.solved.size, playerCount: r.players.size };
      base.q = { t: r.q.t, c: r.q.c, length: r.q.length };
    } else if (r.game === 'kelimelik' && r.q) {
      base.kelimelik = { revealed: r.q.revealed, solved: r.kelimelik ? r.kelimelik.solved.size : 0, playerCount: r.players.size, solvedMe: Boolean(r.kelimelik && r.kelimelik.solved.has(p.id)) };
      base.q = { t: r.q.t, c: r.q.c, letters: r.q.letters, revealed: r.q.revealed };
    } else if (r.game === 'bagdastirici' && r.q) {
      base.bag = { words: r.q.words, submitted: Boolean(r.bag && r.bag.answers.has(p.id)), submissions: r.phase === 'reveal' ? [...(r.bag ? r.bag.answers.entries() : [])].map(([pid,a]) => ({ pid, text:a.v, name:(r.players.get(pid)||{}).name, av:(r.players.get(pid)||{}).av, accepted:Boolean(r.bag.judged.has(pid)) })) : [], host: r.host === p.id };
      base.q = { t:r.q.t, c:r.q.c, words:r.q.words };
    } else if (r.game === 'palavra' && r.q && r.palavra) {
      const votePhase = r.palavra.phase === 'vote';
      base.palavra = { phase:r.palavra.phase, submitted:r.palavra.fake.has(p.id), voted:r.palavra.votes.has(p.id), options:votePhase ? r.palavra.options : [], voteCount:r.palavra.votes.size, playerCount:r.players.size, host:r.host === p.id, results:r.phase === 'reveal' ? r.palavra.results || [] : [] };
      base.q = { t:r.q.t, c:r.q.c };
    } else if (quoGame(r.game) && r.quo) {
      base.quo = quoridorView(r, p);
      base.q = { t: r.q && r.q.t || 'Quoridor', o: [], c: '' };
    } else if (r.game === 'bigger' && r.q && r.q.gk) {
      base.q = r.q;
    } else if ((r.game === 'survey' || r.game === 'nadir') && r.q) {
      base.q = { t:r.q.t, o:r.q.o, c:r.q.c, u:'' };
    } else if (r.game === 'tabu' && r.tabu) {
      base.tabu = tabu.view(r, p);
      base.q = { t: 'Tabu', o: [], c: '' };
    } else if (r.game === 'duel321' && r.q) {
      const wait = Math.max(0, r.q.showAt - Date.now()), open = r.phase === 'reveal' || !wait;
      base.q = { t: r.q.t, c: r.q.c, wait, a: open ? r.q.a : null, b: open ? r.q.b : null, winner: r.q.winner || null, answer: r.q.answer || null, names: r.phase === 'reveal' ? r.q.names : null };
    } else if (['uniqueanswer','shadetile','mastermind','lightsout','smallestunique','locationmemory','lasermirrors','fillvessel','timefeel','needlestop','different'].includes(r.game) && r.q) {
      base.q = { t: r.q.t, o: r.q.o, v:r.phase==='reveal'?r.q.v:null, c: r.q.c, u: r.q.u||'', x: r.phase==='reveal'?(r.q.x||''):'', sequence:r.q.sequence||null, rule:r.q.rule||null, tiles:r.q.tiles||null, palette:r.q.palette||null, lights:r.q.lights||null, cells:r.q.cells||null, board:r.q.board||null, entrance:r.q.entrance||null, path:r.phase==='reveal'?(r.q.path||null):null, memorize:Boolean(r.q.memorize), targetCell:r.phase==='reveal'?r.q.targetCell:null };
      if(r.game==='mastermind'&&r.mastermind){const mm=r.mastermind,mine=mm.guesses.get(p.id)||[];base.mastermind={guesses:mine,solved:mm.solvedOrder.includes(p.id),finished:r.ans.has(akey(r,p)),max:MM_MAX,colors:MM_COLORS,secret:r.phase==='reveal'?mm.secret:null,others:activePlayers(r).filter(x=>x.id!==p.id).map(x=>{const h=mm.guesses.get(x.id)||[];return{n:x.name,av:x.av,tries:h.length,best:h.reduce((a,g)=>Math.max(a,g.exact),0),solved:mm.solvedOrder.includes(x.id),done:r.ans.has(akey(r,x))};})};}
      if(r.game==='fillvessel'&&r.fillvessel){const fv=r.fillvessel,mine=r.ans.get(p.id);base.fillvessel={submitted:Boolean(mine),shape:fv.shape,target:fv.target,hideAt:fv.hideAt,rate:fv.rate,myLevel:r.phase==='reveal'&&mine?fillVessel.levelAt(fv,mine.v):null,levels:r.phase==='reveal'?(fv.levels||[]).map(x=>({n:x.n,lvl:x.lvl})):null};}
      if(r.game==='timefeel'&&r.timefeel){const tf=r.timefeel,mine=r.ans.get(p.id);base.timefeel={target:tf.target,submitted:Boolean(mine),myMs:r.phase==='reveal'&&mine?mine.v:null,marks:r.phase==='reveal'?(tf.marks||[]):null};}
      if(r.game==='needlestop'&&r.needlestop){const nd=r.needlestop,mine=r.ans.get(p.id);base.needlestop={center:nd.center,half:nd.half,speed:nd.speed,dir:nd.dir,start:nd.start,submitted:Boolean(mine),myAngle:r.phase==='reveal'&&mine?timeGames.angleAt(nd,mine.v):null,marks:r.phase==='reveal'?(nd.marks||[]):null};}
    } else if (r.q) {
      base.q = { t: r.q.t, o: r.q.o, c: r.q.c, u: r.q.u || '', x: r.phase === 'reveal' ? (r.q.x || '') : '' };
    }
    // Cevap şekli: şıksız turda şıklar gizlenir; şıklı turda yazarak oynanan oyuna 4 şık eklenir.
    if (base.q && r.q && r.q.am && !r.q.loading && !r.q.skipped) {
      if (r.q.am === 'open') { base.q.o = []; base.q.open = true; }
      else { base.q.o = r.q.amO; base.q.optMode = true; }
    }
  }

  if (r.game === 'tabu' && r.tabu && r.phase === 'end') base.tabu = tabu.view(r, p);
  if (r.game === 'tombala' && r.tombala) { base.tombala = tombala.view(r, p); if (r.phase === 'question') base.q = r.q; }
  // Oyun sonu özetleri: roller, kelimeler ve son tahta herkese açılır.
  if (r.phase === 'end') {
    if (r.ww) base.wwEnd = { winner: r.ww.winner, players: [...r.players.values()].map(x => ({ id: x.id, name: x.name, av: x.av, role: x.role, alive: x.alive !== false })), history: r.ww.history.slice(-14) };
    if (r.imp) base.impEnd = { common: r.imp.commonWord, imposter: r.imp.imposterWord, winnerSide: r.imp.winnerSide, players: [...r.players.values()].map(x => ({ name: x.name, av: x.av, isImposter: Boolean(x.isImposter), word: x.secretWord })) };
    if (r.cn) base.cnEnd = { winnerTeam: r.cn.winnerTeam, reason: r.cn.reason, cards: r.cn.cards.map(c => ({ word: c.word, type: c.type, revealed: c.revealed })), log: r.cn.log.slice(-10) };
  }
  return base;
}

// Aynı olay döngüsünde art arda gelen push çağrıları tek yayında birleşir (görünüm yine en güncel durumdan üretilir).
const pushQueued = new Set();
function pushNow(r) {
  for (const p of r.players.values()) {
    if (p.on && p.sid) {
      io.to(p.sid).emit('s', buildView(r, p));
    }
  }
}
function push(r) {
  if (pushQueued.has(r)) return;
  pushQueued.add(r);
  setImmediate(() => { pushQueued.delete(r); pushNow(r); });
}

const partial = (full, g) => g.length >= Math.max(4, Math.ceil(full.length * 0.5)) && full.includes(g);
// Kısa cevaplar (ör. "Arı") başka bir kelimenin içinde geçince doğru sayılmasın: ayrı kelime olmalı.
const guessHas = (guess, x) => Boolean(x) && (x.length < 5 ? (' ' + guess + ' ').includes(' ' + x + ' ') : guess.includes(x));
function checkTextGuessMatch(gameId, q, rawText) {
  const guess = norm(rawText);
  if (!guess) return false;
  if (gameId === 'careerpath') return (q.answers||[]).some(ans=>{const x=norm(ans);return guess===x||(' '+guess+' ').includes(' '+x+' ')||(x.length>=6&&partial(x,guess));});
  if (gameId === 'emoji') {
    return (q.a || []).some(ans => { const x = norm(ans); return guessHas(guess, x) || partial(x, guess); });
  }
  if (gameId === 'song' || gameId === 'songburst') {
    const t = norm(q.title);
    const a = norm(q.artist);
    return (t && (guessHas(guess, t) || partial(t, guess))) || (guessHas(guess, a) && guess.length > a.length + 2);
  }
  if (gameId === 'film') return filmGame.isCorrect(q.answers, rawText);
  if (gameId === 'tabu') return (q.answers || []).some(ans => { const x = norm(ans); return x && (guess === x || guess.includes(x) || partial(x, guess)); });
  if (gameId === 'pixel') {
    return (q.answers || []).some(ans => { const x = norm(ans); return x && (guessHas(guess, x) || partial(x, guess)); });
  }
  if (gameId === 'kelimelik') { const x = norm(q._answer); return Boolean(x && guess === x); }
  return false;
}

// Statik dosyalar: bellekte tutulur, gzip/brotli ile sıkıştırılır, ETag ile 304 döner (dosya değişirse otomatik yenilenir).
const zlib = require('zlib');
const fileCache = new Map();
function sendFile(req, res, file, type) {
  let st;
  try { st = fs.statSync(file); } catch (e) { res.writeHead(404); return res.end('Bulunamadı'); }
  let c = fileCache.get(file);
  if (!c || c.mtime !== st.mtimeMs) {
    const buf = fs.readFileSync(file);
    const compressible = buf.length > 1024;
    c = { mtime: st.mtimeMs, buf, etag: '"' + st.mtimeMs.toString(36) + '-' + buf.length.toString(36) + '"',
      gz: compressible ? zlib.gzipSync(buf, { level: 9 }) : null, br: compressible ? zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : null };
    fileCache.set(file, c);
  }
  const headers = { 'Content-Type': type, 'Cache-Control': 'no-cache', ETag: c.etag, Vary: 'Accept-Encoding' };
  if (req.headers['if-none-match'] === c.etag) { res.writeHead(304, headers); return res.end(); }
  const ae = String(req.headers['accept-encoding'] || '');
  let body = c.buf;
  if (c.br && /\bbr\b/.test(ae)) { headers['Content-Encoding'] = 'br'; body = c.br; }
  else if (c.gz && /\bgzip\b/.test(ae)) { headers['Content-Encoding'] = 'gzip'; body = c.gz; }
  headers['Content-Length'] = body.length;
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

const srv = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/ziyaretciler') return visitors.page(req, res);
  if (party.serve(req, res, urlPath) || extras.serve(req, res, urlPath)) return;
  if (routeGame.serve(req, res, urlPath)) return;
  if (urlPath === '/quoridor.html') visitors.view(req, 'Quoridor sayfası');
  if (urlPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('ok');
  }
  if (urlPath === '/pixel-check' || urlPath === '/pixel-stats') {
    if (urlPath === '/pixel-check') media.pixelCheck(pixelPool);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ pool: pixelPool.length, ...media.pixelStats() }));
  }
  if (urlPath === '/film-check' || urlPath === '/film-stats') {
    if (urlPath === '/film-check') filmGame.engine.warmup(filmGame.catalog, { force: true }).catch(() => {});
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ catalog: filmGame.catalog.length, ...filmGame.engine.status(filmGame.catalog) }));
  }
  if (urlPath === '/film-debug') {
    filmGame.engine.probe(filmGame.catalog[0]).then(info => {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ probe: info, ...filmGame.engine.status(filmGame.catalog) }, null, 2));
    });
    return;
  }
  // Film kareleri aynı alan adından servis edilir (TMDB görsel adresine erişemeyen ağlar için); yalnızca bilinen kareler.
  if (urlPath.startsWith('/film-img/')) {
    let still;
    try { still = decodeURIComponent(urlPath.slice(10)); } catch (e) { res.writeHead(404); return res.end(); }
    filmGame.engine.fetchImage(still).then(img => {
      res.writeHead(200, { 'Content-Type': img.type, 'Content-Length': img.buf.length, 'Cache-Control': 'public, max-age=604800, immutable', 'X-Content-Type-Options': 'nosniff' });
      res.end(img.buf);
    }).catch(e => {
      res.writeHead(e && e.code === 404 ? 404 : 502, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end('film karesi yok');
    });
    return;
  }
  if (urlPath === '/media-status') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({
      ...media.mediaStatus(),
      musicCatalogCount: customCatalog.music.length,
      filmCatalogCount: filmGame.catalog.length,
    }));
  }
  if (urlPath === '/catalog') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({
      musicCategories: customCatalog.musicCategories,
      artistsTr: customCatalog.artistsTr,
      artistsEn: customCatalog.artistsEn,
      musicCount: customCatalog.music.length,
      filmCategories: filmGame.categories(),
      filmSeries: filmGame.seriesList(),
      filmCount: filmGame.catalog.length,
      visualCounts: { logos: visualGames.LOGOS.length, turkishCelebrities: visualGames.PEOPLE_TR.length, foreignCelebrities: visualGames.PEOPLE_WORLD.length, celebrityMergePool: visualGames.PEOPLE_TR.length + visualGames.PEOPLE_WORLD.length, footballers: visualGames.FOOTBALLERS.length, clubLogos: visualGames.CLUBS.length, flags: visualGames.FLAGS.length, universe: visualGames.UNIVERSE.length },
      tmdb: filmGame.engine.configured(),
      qCats: Object.fromEntries([...Object.keys(QCAT_BANK), 'rota', 'haritabul'].map(g => [g, [...new Set(gameCats(g))]])),
      pixelCats: [...new Set(pixelPool.map(x => x.c))],
      pixelCount: pixelPool.length,
    }));
  }
  const staticFiles = { '/sesler.js': 'text/javascript', '/tombala.js': 'text/javascript', '/yilbasi.js': 'text/javascript', '/iz.js': 'text/javascript', '/goz-karari.js': 'text/javascript', '/tabu.js': 'text/javascript', '/quoridor-engine.js': 'text/javascript', '/quoridor4-engine.js': 'text/javascript', '/quoridor-room.js': 'text/javascript', '/fx.js': 'text/javascript', '/game-art.js': 'text/javascript', '/react.js': 'text/javascript', '/fx.css': 'text/css', '/arena.css': 'text/css', '/arena.js': 'text/javascript', '/siklar.css': 'text/css', '/fit.css': 'text/css', '/fit.js': 'text/javascript', '/route.js': 'text/javascript', '/admin.js': 'text/javascript', '/party.js': 'text/javascript' };
  const reqPath = req.url.split('?')[0];
  if (staticFiles[reqPath]) {
    return sendFile(req, res, path.join(__dirname, reqPath.slice(1)), staticFiles[reqPath] + '; charset=utf-8');
  }
  const page = req.url.split('?')[0] === '/quoridor.html' ? 'quoridor.html' : 'index.html';
  return sendFile(req, res, path.join(__dirname, page), 'text/html; charset=utf-8');
});

tabu.init({ push, finish, shuffle });
tombala.init({ push, finish });
party.init({ push, reveal, speedBonus, givePoints });
const io = new Server(srv, { pingInterval: 10000, pingTimeout: 8000, maxHttpBufferSize: 2e4, transports: ['websocket', 'polling'], perMessageDeflate: false });

function setupSocket(s) {
  s.on('create', (name, avatar, cb) => {
    if (typeof avatar === 'function') { cb = avatar; avatar = null; }
    if (typeof cb !== 'function') cb = () => {};
    // If the automatic reconnect raced with the create request, return the
    // existing session instead of rejecting it and leaving the UI stuck.
    if (s.data.code) {
      const existingRoom = rooms.get(s.data.code);
      const existingPlayer = existingRoom && existingRoom.players.get(s.data.id);
      if (existingPlayer && existingPlayer.sid === s.id && existingPlayer.on) {
        return cb({ code: existingRoom.code, key: existingPlayer.key });
      }
      // Clear stale socket metadata when it no longer points to a live player.
      s.data.code = null;
      s.data.id = null;
    }
    if (!clean(name, 12)) return cb({ err: 'Oyuncu adı gerekli.' });
    const code = newCode();
    const r = {
      code,
      host: null,
      players: new Map(),
      seq: 0,
      phase: 'lobby',
      lobbyConfig: { game: 'tf', mixMode: false, mixGames: [] },
      game: 'tf',
      mode: 'solo',
      cfg: {
        difficulty: 'medium',
        rounds: 5,
        time: 20,
        teams: 2,
        imposterCount: 1,
        imposterGuessBonus: true,
        wordLength: 5,
        kelimeCategory: 'Tümü',
        biggerCategory: '',
        musicFilter: sanitizeMusicFilter({}),
        filmFilter: sanitizeFilmFilter({}),
      },
      locked: false, approval: false, pass: '', pending: new Map(), kicked: new Set(),
      mix: null,
      teams: [],
      round: 0,
      ans: new Map(),
      usedKeys: new Set(),
      usedSceneUrls: new Set(),
      idle: Date.now()
    };
    rooms.set(code, r);
    const hostPlayer = addPlayer(r, name, s, avatar);
    r.host = r.owner = hostPlayer.id;
    cb({ code: r.code, key: hostPlayer.key });
    push(r);
  });

  // Bekleyen katılma isteği (oda sahibi onayı) bağlantı kopunca ya da iptalde silinir.
  const dropPending = () => {
    const r = rooms.get(s.data.pendingCode);
    s.data.pendingCode = null;
    if (r && r.pending && r.pending.delete(s.id)) push(r);
  };
  s.on('join:cancel', dropPending);

  s.on('join', (code, name, avatar, pass, cb) => {
    if (typeof avatar === 'function') { cb = avatar; avatar = null; pass = ''; }
    else if (typeof pass === 'function') { cb = pass; pass = ''; }
    if (typeof cb !== 'function') cb = () => {};
    if (s.data.code) return cb({ err: 'Bu bağlantı zaten bir odada.' });
    if (s.data.pendingCode) return cb({ err: 'Katılma isteğin zaten oda sahibinin onayını bekliyor.' });
    if (!clean(name, 12)) return cb({ err: 'Oyuncu adı gerekli.' });
    const r = rooms.get(String(code || '').toUpperCase().trim());
    if (!r) return cb({ err: 'Oda bulunamadı. Kodu kontrol et.' });
    if (r.locked) return cb({ err: '🔒 Oda kilitli: oda sahibi yeni katılımı kapattı.' });
    if (r.pass) {
      const given = String(pass || '').replace(/\s/g, '').toLowerCase();
      if ((s.data.passFails || 0) >= 5) return cb({ err: 'Çok fazla yanlış şifre denemesi. Sayfayı yenileyip tekrar dene.', needPass: true });
      if (given !== r.pass.toLowerCase()) {
        if (given) s.data.passFails = (s.data.passFails || 0) + 1;
        return cb({ err: given ? 'Oda şifresi yanlış.' : '🔑 Bu oda şifreli. Oda şifresini gir.', needPass: true });
      }
    }
    if (r.kicked && r.kicked.has(clean(name, 12).toLocaleLowerCase('tr-TR'))) return cb({ err: 'Bu odadan çıkarıldın.' });
    if (r.phase !== 'lobby') return cb({ err: 'Oyun başladı. Bir sonraki oyunu bekle.' });
    if (r.approval) {
      if (r.pending.size >= 50) return cb({ err: 'Bekleyen istek çok fazla, biraz sonra dene.' });
      const used = new Set([...r.players.values()].map(x => x.av));
      r.pending.set(s.id, { id: s.id, name: clean(name, 12), av: AV.includes(avatar) ? avatar : (AV.find(a => !used.has(a)) || '🎉'), sock: s });
      s.data.pendingCode = r.code;
      cb({ pending: true });
      return push(r);
    }
    const p = addPlayer(r, name, s, avatar);
    cb({ code: r.code, key: p.key });
    push(r);
  });

  // Oda sahibi: bekleyen katılma isteğini onayla / reddet.
  s.on('join:decide', (id, ok) => {
    const [r, p] = me(s);
    if (!r || r.owner !== p.id) return;
    const req = r.pending.get(id);
    if (!req) return;
    r.pending.delete(id);
    const t = req.sock;
    t.data.pendingCode = null;
    if (!ok) { t.emit('join:result', { err: 'Oda sahibi katılma isteğini reddetti.' }); return push(r); }
    if (!t.connected || t.data.code) return push(r);
    if (r.phase !== 'lobby') { t.emit('join:result', { err: 'Oyun başladı. Bir sonraki oyunu bekle.' }); return push(r); }
    const np = addPlayer(r, req.name, t, req.av);
    t.emit('join:result', { code: r.code, key: np.key });
    push(r);
  });

  // Oda sahibi: kilit / onay / şifre.
  s.on('room:security', c => {
    const [r, p] = me(s);
    if (!r || r.owner !== p.id || !c || typeof c !== 'object') return;
    if ('locked' in c) r.locked = Boolean(c.locked);
    if ('approval' in c) r.approval = Boolean(c.approval);
    if ('pass' in c) r.pass = String(c.pass || '').replace(/[<>\s]/g, '').slice(0, 12);
    push(r);
  });

  s.on('rejoin', (code, key, cb) => {
    const r = rooms.get(String(code || '').toUpperCase().trim());
    const p = r && [...r.players.values()].find(x => x.key === key);
    if (!p || typeof cb !== 'function') return typeof cb === 'function' && cb({ err: 1 });
    p.sid = s.id;
    p.on = true;
    p.off = 0;
    if (p.id === r.owner) r.host = p.id;
    s.data.code = r.code;
    s.data.id = p.id;
    cb({ ok: 1 });
    push(r);
  });

  s.on('lobby:config', c => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || r.phase !== 'lobby' || !c || typeof c !== 'object') return;
    const game = ALL_GAMES.has(c.game) ? c.game : 'tf';
    const mixGames = [...new Set(Array.isArray(c.mixGames) ? c.mixGames : [])]
      .filter(gid => MIX_ALLOWED.has(gid) && !MIX_FORBIDDEN.has(gid));
    r.lobbyConfig = { game, mixMode: Boolean(c.mixMode), mixGames, settings: cleanSettings(c.settings) };
    push(r);
  });

  s.on('ready', () => {
    const [r, p] = me(s);
    if (r && r.phase === 'lobby') {
      p.ready = !p.ready;
      push(r);
    }
  });

  s.on('catalog:add', (payload, cb) => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || !payload || typeof payload !== 'object') {
      return typeof cb === 'function' && cb({ ok: false, err: 'Yetkisiz işlem.' });
    }
    const kind = payload.kind;
    if (kind === 'artist') {
      const n = clean(payload.name, 40);
      if (!n) return typeof cb === 'function' && cb({ ok: false, err: 'Sanatçı adı gerekli.' });
      if (payload.region === 'en') {
        if (!customCatalog.artistsEn.includes(n)) customCatalog.artistsEn.push(n);
      } else {
        if (!customCatalog.artistsTr.includes(n)) customCatalog.artistsTr.push(n);
      }
      return typeof cb === 'function' && cb({ ok: true });
    }
    if (kind === 'series') {
      const n = clean(payload.name, 50);
      if (n) filmGame.addSeries(n);
      return typeof cb === 'function' && cb({ ok: true });
    }
    if (kind === 'song') {
      const title = clean(payload.title, 60);
      const artist = clean(payload.artist, 50);
      if (!title || !artist) return typeof cb === 'function' && cb({ ok: false, err: 'Şarkı adı ve sanatçı zorunlu.' });
      const genre = clean(payload.genre, 30) || 'Karışık';
      const year = clamp(payload.year, 1950, 2026, 2020);
      const diff = ['easy', 'medium', 'hard'].includes(payload.difficulty) ? payload.difficulty : 'medium';
      customCatalog.music.push({
        id: 'm_custom_' + Date.now(),
        title,
        artist,
        lang: payload.lang === 'en' ? 'en' : 'tr',
        genres: [genre, 'Karışık'],
        decade: year >= 2020 ? "2020 ve sonrası" : year >= 2010 ? "2010'lar" : "2000'ler",
        year,
        d: diff,
        pop: 'high'
      });
      return typeof cb === 'function' && cb({ ok: true });
    }
    if (kind === 'film') {
      const res = filmGame.addCustom(payload);
      return typeof cb === 'function' && cb(res.ok ? { ok: true } : { ok: false, err: res.err });
    }
    return typeof cb === 'function' && cb({ ok: false, err: 'Bilinmeyen içerik türü.' });
  });

  const doStart = c => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || r.phase !== 'lobby' || !c || typeof c !== 'object') return;
    // Hızlı rövanş için son başlatma ayarlarını sakla.
    try { r.lastStart = JSON.parse(JSON.stringify(c)); } catch (e) { r.lastStart = null; }

    const difficulty =['easy', 'medium', 'hard'].includes(c.difficulty) ? c.difficulty : 'medium';
    const rounds = [5, 10, 15, 20, 25, 30, 40, 50, 0].includes(Number(c.rounds)) ? Number(c.rounds) : 5;
    const time = clamp(c.time, 10, 60, 20);
    const teamsCount = clamp(c.teams, 2, 4, 2);
    const imposterCount = clamp(c.imposterCount, 1, 3, 1);
    const wantsFilm = c.game === 'film' || (c.mixMode && Array.isArray(c.mixGames) && c.mixGames.includes('film'));
    if (wantsFilm && !filmGame.engine.configured()) s.emit('toast', 'Bilgi: TMDB_API_KEY yok; Kareden Filmi Bil şimdilik dizi kareleriyle oynanır.');

    r.cfg = {
      difficulty,
      cats: sanitizeCats(c.cats, c.game),
      rounds,
      time,
      teams: teamsCount,
      imposterCount,
      imposterGuessBonus: c.imposterGuessBonus !== false,
      tabuRounds: clamp(c.tabuRounds, 1, 10, 3),
      tabuShowGuessers: Boolean(Number(c.tabuShowGuessers)),
      wwNight: clamp(c.wwNight, 10, 90, diffSec(25, difficulty)),
      wwDay: clamp(c.wwDay, 15, 180, 45),
      wwVote: clamp(c.wwVote, 10, 120, 25),
      musicFilter: sanitizeMusicFilter(c.musicFilter),
      filmFilter: sanitizeFilmFilter(c.filmFilter),
      wordLength: clamp(c.wordLength, 4, 7, 5),
      kelimeCategory: ['Tümü','İsim','Şehir','Ülke','Film','Sanatçı','Nesne'].includes(c.kelimeCategory) ? c.kelimeCategory : 'Tümü',
      preset: c.mixMode && ['Çağrı Ergun', 'Yılbaşı 1', 'Yılbaşı 2', 'Yılbaşı 3', 'Yılbaşı Uzun'].includes(c.preset) ? c.preset : '',
      answerMode: answerMode.normMode(c.answerMode),
      daily: Boolean(c.daily),
      dailyKey: /^\d{4}-\d{1,2}-\d{1,2}$/.test(String(c.dailyKey || '')) ? String(c.dailyKey) : '',
      biggerCategory: ['Coğrafya','Hayvanlar','Bilim','Tarih','Spor','Film','Müzik','Genel kültür'].includes(c.biggerCategory) ? c.biggerCategory : '',
    };

    const ps = [...r.players.values()];
    for (const x of ps) {
      x.score = 0;
      x.team = null;
      x.spymaster = false;
      x.role = null;
      x.alive = true;
      x.isImposter = false;
      x.secretWord = null;
      x.streak = 0;
    }
    r.teams = [];
    r.cn = null;
    r.ww = null;
    r.imp = null;
    r.mix = null;
    r.guessArena = null;
    r.pinnedSongAsked = false;

    if (c.mixMode && Array.isArray(c.mixGames)) {
      const validMix = [...new Set(c.mixGames)]
        .filter(gid => MIX_ALLOWED.has(gid) && !MIX_FORBIDDEN.has(gid));
      if (validMix.length < 2) return s.emit('toast', 'Karma Mod için en az 2 oyun seçmelisin.');
      if (validMix.length >= 2) {
        const perGame = clamp(c.mixRoundsPerGame, 1, 100, 2);
        const roundCounts = {};
        for (const gid of validMix) roundCounts[gid] = clamp(c.mixGameRounds && c.mixGameRounds[gid], 1, 100, perGame);
        const schedule = createRandomMixSchedule(roundCounts);
        r.mix = {
          active: true,
          games: validMix,
          schedule,
          step: 0,
          roundsPerGame: perGame,
          roundCounts,
          gameProgress: Object.fromEntries(validMix.map(gid => [gid, 0])),
          totalRounds: schedule.length,
          completedRounds: 0
        };
        r.game = schedule[0];
        r.mode = 'solo';
        r.round = 0;
        startRound(r);
        return;
      }
    }

    const reqGame = ALL_GAMES.has(c.game) ? c.game : 'tf';
    const playerCount = r.players.size;
    if (reqGame === 'bizim' && !r.mix && !(r.custom && r.custom.length)) return s.emit('toast', 'Önce lobideki “Kendi sorunu ekle” bölümünden en az bir soru ekleyin.');
    if (reqGame === 'auction' && playerCount !== 2) return s.emit('toast', 'Açık Artırma tam 2 oyuncuyla oynanır.');
    if (reqGame === 'ansiklopedi' && playerCount < 2) return s.emit('toast', 'Sahte Ansiklopedi en az 2 oyuncuyla oynanır.');
    if (reqGame === 'bomba' && playerCount < 2) return s.emit('toast', 'Kelime Bombası en az 2 oyuncuyla oynanır.');
    if (reqGame === 'duel321' && playerCount !== 2) return s.emit('toast', '3 2 1 … tam 2 oyuncuyla oynanır.');
    if (reqGame === 'battleship' && playerCount !== 2) return s.emit('toast', 'Amiral Battı tam 2 oyuncuyla oynanır.');
    if (reqGame === 'codenames' && playerCount < 4) return s.emit('toast', 'Codenames için en az 4 oyuncu (2 takım) gerekli.');
    if (reqGame === 'tabu' && playerCount < 4) return s.emit('toast', 'Tabu için en az 4 oyuncu (2 takım) gerekli.');
    if (reqGame === 'werewolf' && playerCount < 5) return s.emit('toast', 'Vampir Köylü için en az 5 oyuncu gerekli.');
    if (reqGame === 'imposter' && playerCount < 4) return s.emit('toast', 'Imposter için en az 4 oyuncu gerekli.');
    if (reqGame === 'tombala') {
      const err = tombala.start(r);
      if (err) return s.emit('toast', err);
      return;
    }
    if (reqGame === 'tabu') {
      const err = tabu.startGame(r);
      if (err) return s.emit('toast', err);
      return;
    }
    if (reqGame === 'quoridor') {
      if (playerCount !== 2) return s.emit('toast', 'Quoridor tam 2 oyuncuyla oynanır.');
      return startQuoridor(r);
    }
    if (reqGame === 'quoridor4') {
      if (playerCount !== 4) return s.emit('toast', 'Quoridor Kupa tam 4 oyuncuyla oynanır.');
      return startQuoridor(r, [...r.players.keys()], 'quoridor4');
    }
    if (reqGame === 'barricade' || reqGame === 'memorymatch') return s.emit('toast', 'Bu oyun artık kullanılamıyor.');
    r.game = reqGame;
    if (reqGame === 'guessarena') r.guessArena = { stage: 0, repeat: 0, roundsPerMini: clamp(c.arenaRounds, 1, 3, 1) }; 

    if (reqGame === 'codenames') {
      r.round = 0;
      startRound(r);
      return;
    }

    if (reqGame === 'werewolf' || reqGame === 'imposter') {
      r.mode = 'solo';
      r.round = 0;
      startRound(r);
      return;
    }

    const n = Math.min(teamsCount, ps.length);
    r.mode = c.mode === 'team' && n >= 2 ? 'team' : 'solo';
    if (['uniqueanswer','shadetile','mastermind','lightsout','smallestunique','locationmemory','lasermirrors','fillvessel','timefeel','needlestop','different'].includes(reqGame)) r.mode = 'solo';
    if (reqGame === 'codenames' && n >= 2) r.mode = 'team';
    if (r.mode === 'team') {
      r.teams = TEAMS.slice(0, n).map(([name, color]) => ({ name, color, score: 0 }));
      shuffle(ps).forEach((x, i) => {
        x.team = i % n;
      });
    }

    r.round = 0;
    startRound(r);
  };
  s.on('start', doStart);
  // Nakarat turunun sonunda şarkı çalarken yönetici sıradaki tura geçebilir.
  s.on('reveal:next', () => {
    const [r, p] = me(s);
    if (r && p && r.host === p.id && r.phase === 'reveal' && r.game === 'songburst' && r.timer && r.timer.fire) r.timer.fire();
  });

  // Hızlı rövanş: aynı kadro ve aynı ayarlarla oyunu yeniden başlatır.
  s.on('rematch', () => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || r.phase !== 'end' || r.solo || !r.lastStart) return;
    const cfg = r.lastStart;
    toLobby(r);
    r.host = p.id; // doStart yönetici kontrolünü geçsin
    doStart(cfg);
    if (r.phase === 'lobby') r.host = r.owner; // başlatılamadıysa lobi kurallarına dön
    push(r);
  });

  // Hazır mesaj ve emoji tepkileri (sunucu yalnızca sabit listedeki öğeleri iletir).
  s.on('react', (kind, idx) => {
    const [r, p] = me(s);
    if (!r || !p) return;
    const list = kind === 'emoji' ? REACT_EMOJI : kind === 'msg' ? REACT_MSGS : null;
    const i = Number(idx);
    if (!list || !Number.isInteger(i) || i < 0 || i >= list.length) return;
    const now = Date.now();
    if (p.lastReact && now - p.lastReact < 700) return;
    p.lastReact = now;
    for (const x of r.players.values()) {
      if (x.on && x.sid) io.to(x.sid).emit('react', { k: kind, t: list[i], n: p.name, av: p.av });
    }
  });

  // Tek başına deneme: botlarla oda kur, oyunu başlat.
  s.on('solo:start', (opt, cb) => {
    if (typeof cb !== 'function') cb = () => {};
    const [r, p] = me(s);
    if (!r || r.host !== p.id || r.phase !== 'lobby') return cb({ err: 'Önce bir oda oluşturmalısın.' });
    const err = bots.setup(r, p, opt, doStart);
    cb(err ? { err } : { ok: 1 });
  });
  s.on('solo:again', () => {
    const [r, p] = me(s);
    if (!r || !r.solo || r.host !== p.id || r.phase !== 'end') return;
    const opt = { ...r.solo.opt };
    toLobby(r);
    bots.setup(r, p, opt, doStart);
  });
  s.on('solo:skip', () => {
    const [r, p] = me(s);
    if (r && r.solo && r.host === p.id) bots.skip(r);
  });

  s.on('cn:swap_spy', () => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || r.phase !== 'question' || r.game !== 'codenames' || !r.cn) return;
    [0, 1].forEach(tIdx => {
      const teamPlayers = [...r.players.values()].filter(x => x.team === tIdx);
      if (teamPlayers.length >= 2) {
        const curIdx = teamPlayers.findIndex(x => x.spymaster);
        teamPlayers.forEach(x => { x.spymaster = false; });
        const nextIdx = (curIdx + 1) % teamPlayers.length;
        teamPlayers[nextIdx].spymaster = true;
      }
    });
    r.cn.log.push('Oda sahibi takım liderlerini güncelledi.');
    push(r);
  });

  s.on('cn:clue', payload => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'codenames' || !r.cn || r.cn.winnerTeam != null) return;
    if (!p.spymaster || p.team !== r.cn.turnTeam || r.cn.clue) return;
    if (!payload || typeof payload !== 'object') return;
    const word = clean(payload.word, 24).toUpperCase();
    const count = clamp(payload.count, 1, 9, 1);
    if (!word) return;
    const normalizedClue = norm(word);
    if (r.cn.cards.some(card => norm(card.word) === normalizedClue)) {
      s.emit('toast', 'İpucu kelimesi tahtadaki kelimelerden biri olamaz.');
      return;
    }
    r.cn.clue = { word, count, by: p.name };
    r.cn.guessesLeft = count + 1;
    r.cn.log.push(`${p.name} (${p.team === 0 ? 'Kırmızı' : 'Mavi'} Lider) ipucu verdi: "${word}" · ${count}`);
    push(r);
  });

  s.on('cn:pick', idx => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'codenames' || !r.cn || r.cn.winnerTeam != null) return;
    if (p.spymaster || p.team !== r.cn.turnTeam || !r.cn.clue || r.cn.guessesLeft <= 0) return;
    const card = r.cn.cards[+idx];
    if (!card || card.revealed) return;

    card.revealed = true;
    card.byTeam = p.team;
    if (card.type === 'red') r.cn.redLeft = Math.max(0, r.cn.redLeft - 1);
    if (card.type === 'blue') r.cn.blueLeft = Math.max(0, r.cn.blueLeft - 1);

    const mySide = p.team === 0 ? 'red' : 'blue';
    const oppTeam = p.team === 0 ? 1 : 0;

    if (card.type === 'assassin') {
      r.cn.winnerTeam = oppTeam;
      r.cn.reason = `${p.name} SİYAH KART ("${card.word}") seçti! ${oppTeam === 0 ? 'Kırmızı' : 'Mavi'} takım kazandı.`;
      r.cn.log.push(r.cn.reason);
      if (r.teams[oppTeam]) r.teams[oppTeam].score = 100;
      finish(r);
      return;
    }

    if (r.cn.redLeft === 0 || r.cn.blueLeft === 0) {
      const winT = r.cn.redLeft === 0 ? 0 : 1;
      r.cn.winnerTeam = winT;
      r.cn.reason = `Tüm kelimeler bulundu! ${winT === 0 ? 'Kırmızı' : 'Mavi'} takım kazandı.`;
      r.cn.log.push(r.cn.reason);
      if (r.teams[winT]) r.teams[winT].score = 100;
      finish(r);
      return;
    }

    if (card.type === mySide) {
      if (r.teams[p.team]) r.teams[p.team].score = Math.min(100, r.teams[p.team].score + 8);
      r.cn.guessesLeft--;
      r.cn.log.push(`${p.name} doğru kartı buldu: "${card.word}".`);
      if (r.cn.guessesLeft <= 0) {
        r.cn.clue = null;
        r.cn.turnTeam = oppTeam;
        r.cn.log.push(`Tahmin hakkı bitti; sıra ${oppTeam === 0 ? 'Kırmızı' : 'Mavi'} takıma geçti.`);
      }
    } else if (card.type === 'neutral') {
      r.cn.clue = null;
      r.cn.guessesLeft = 0;
      r.cn.turnTeam = oppTeam;
      r.cn.log.push(`${p.name} tarafsız kart ("${card.word}") seçti; sıra karşı takıma geçti.`);
    } else {
      if (r.teams[oppTeam]) r.teams[oppTeam].score = Math.min(100, r.teams[oppTeam].score + 8);
      r.cn.clue = null;
      r.cn.guessesLeft = 0;
      r.cn.turnTeam = oppTeam;
      r.cn.log.push(`${p.name} rakip kart ("${card.word}") seçti; rakip +8 puan aldı ve sıra geçti.`);
    }
    push(r);
  });

  s.on('cn:end_turn', () => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'codenames' || !r.cn || r.cn.winnerTeam != null) return;
    if (p.team !== r.cn.turnTeam) return;
    r.cn.clue = null;
    r.cn.guessesLeft = 0;
    r.cn.turnTeam = r.cn.turnTeam === 0 ? 1 : 0;
    r.cn.log.push(`Sıra devredildi → ${r.cn.turnTeam === 0 ? 'Kırmızı' : 'Mavi'} takım.`);
    push(r);
  });

  s.on('ww:night_action', targetId => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'werewolf' || !r.ww || r.ww.subPhase !== 'night') return;
    if (!p.alive) return;
    const target = r.players.get(String(targetId));
    if (!target || !target.alive) return;

    if (p.role === 'werewolf') {
      if (target.role === 'werewolf') return;
      if (!r.ww.nightActions.wolfVotes) r.ww.nightActions.wolfVotes = new Map();
      r.ww.nightActions.wolfVotes.set(p.id, target.id);
      r.ww.nightActions.wolfTarget = target.id;
      r.ans.set(p.id, { v: target.id, t: Date.now() });
    } else if (p.role === 'doctor') {
      r.ww.nightActions.doctorSave = target.id;
      r.ans.set(p.id, { v: target.id, t: Date.now() });
    } else if (p.role === 'detective') {
      if (target.id === p.id || r.ans.has(p.id)) return; // gecede tek sorgu
      r.ww.nightActions.detectiveCheck = target.id;
      r.ans.set(p.id, { v: target.id, t: Date.now() });
    } else return;
    push(r);
  });

  s.on('ww:vote', targetId => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'werewolf' || !r.ww || r.ww.subPhase !== 'day_vote') return;
    if (!p.alive) return;
    const target = r.players.get(String(targetId));
    if (!target || !target.alive || target.id === p.id) return;
    r.ww.votes.set(p.id, target.id);
    const livingCount = [...r.players.values()].filter(x => x.alive).length;
    if (r.ww.votes.size >= livingCount) resolveWerewolfVote(r);
    else push(r);
  });

  s.on('imp:clue', text => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'imposter' || !r.imp || r.imp.subPhase !== 'clues' || !p.alive) return;
    const t = clean(text, 60);
    if (!t) return;
    if (r.imp.clues.some(x => x.pid === p.id)) return;
    r.imp.clues.push({ pid: p.id, name: p.name, av: p.av, text: t });
    push(r);
  });

  s.on('imp:vote', targetId => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'imposter' || !r.imp || r.imp.subPhase !== 'vote' || !p.alive) return;
    const target = r.players.get(String(targetId));
    if (!target || target.id === p.id || !activePlayers(r).some(x => x.id === target.id)) return;
    r.imp.votes.set(p.id, target.id);
    const activeCount = activePlayers(r).length;
    if (r.imp.votes.size >= activeCount && activeCount > 0) {
      resolveImposterVote(r);
    } else {
      push(r);
    }
  });

  s.on('imp:guess', word => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'imposter' || !r.imp || r.imp.subPhase !== 'guess_common') return;
    if (!p.isImposter || r.imp.guessAttempted) return;
    r.imp.guessAttempted = true;
    const guessedCorrectly = norm(word) === norm(r.imp.commonWord);
    finalizeImposterResult(r, !guessedCorrectly);
  });

  const routeNext = r => { if ([...r.players.values()].every(x => x.on === false || routeGame.done(r.route, x.id))) reveal(r); else push(r); };
  s.on('rota:guess', raw => {
    const [r, p] = me(s); if (!r || r.phase !== 'question' || r.game !== 'rota' || !r.route) return;
    const error = routeGame.guess(r.route, p.id, clean(raw, 40));
    if (error) return s.emit('toast', error);
    routeNext(r);
  });
  party.socket(s, me);
  s.on('custom:add', v => {
    const [r, p] = me(s); if (!r || r.phase !== 'lobby') return;
    const error = extras.add(r, p, v);
    if (error) return s.emit('toast', error);
    s.emit('custom:ok'); push(r);
  });
  s.on('custom:del', id => { const [r, p] = me(s); if (!r || r.phase !== 'lobby') return; extras.remove(r, p, id); push(r); });
  s.on('rota:hint', () => {
    const [r, p] = me(s); if (!r || r.phase !== 'question' || r.game !== 'rota' || !r.route || routeGame.done(r.route, p.id)) return;
    r.route.hints.add(p.id); push(r);
  });

  s.on('wordle:guess', raw => {
    const [r,p] = me(s); if (!r || r.phase !== 'question' || r.game !== 'wordle' || !r.wordle || r.wordle.solved.has(p.id)) return;
    const guess = clean(raw, 12).toLocaleUpperCase('tr-TR');
    const chars = [...guess], target = [...r.wordle.target];
    if (chars.length !== target.length || !/^[A-ZÇĞİÖŞÜ]+$/u.test(guess)) return s.emit('toast','Kelime uzunluğu uygun olmalı; yalnızca Türkçe harf kullan.');
    const list = r.wordle.guesses.get(p.id) || []; if (list.length >= r.wordle.maxAttempts) return;
    if (list.some(x => x.word === guess)) return s.emit('toast','Aynı tahmini tekrar gönderemezsin.');
    const marks = Array(chars.length).fill('absent'); const remaining = {};
    target.forEach((ch,i) => { if(chars[i]===ch) marks[i]='correct'; else remaining[ch]=(remaining[ch]||0)+1; });
    chars.forEach((ch,i) => { if(marks[i]==='correct') return; if(remaining[ch]>0){marks[i]='present';remaining[ch]--;} });
    list.push({word:guess,marks}); r.wordle.guesses.set(p.id,list);
    if (guess === r.wordle.target) r.wordle.solved.set(p.id,{time:Date.now(),attempt:list.length});
    if ([...r.players.values()].every(x => r.wordle.solved.has(x.id) || (r.wordle.guesses.get(x.id)||[]).length >= r.wordle.maxAttempts)) reveal(r); else push(r);
  });

  s.on('palavra:bluff', raw => {
    const [r,p] = me(s); if(!r || r.phase!=='question' || r.game!=='palavra' || !r.palavra || r.palavra.phase!=='bluff' || r.palavra.fake.has(p.id)) return;
    const txt=clean(raw,100); if(!txt || norm(txt)===norm(r.palavra.real)) return s.emit('toast','Gerçek cevabı yazma; inandırıcı bir yanlış cevap oluştur.');
    r.palavra.fake.set(p.id,txt);
    if(r.palavra.fake.size===r.players.size) beginPalavraVote(r);
    else push(r);
  });

  s.on('palavra:vote', idx => {
    const [r,p]=me(s); if(!r || r.phase!=='question' || r.game!=='palavra' || !r.palavra || r.palavra.phase!=='vote' || r.palavra.votes.has(p.id)) return;
    const n=Number(idx); if(!Number.isInteger(n)||n<0||n>=r.palavra.options.length) return;
    r.palavra.votes.set(p.id,n); if(r.palavra.votes.size===r.players.size) reveal(r); else push(r);
  });

  s.on('bag:judge', pid => {
    const [r,p]=me(s); if(!r || r.host!==p.id || r.phase!=='reveal' || r.game!=='bagdastirici' || !r.bag || !r.bag.answers.has(pid)) return;
    if(r.bag.judged.has(pid)) return; r.bag.judged.add(pid);
    const player=r.players.get(pid); if(player) givePoints(r,player,100);
    const row=r.rev && r.rev.rows.find(x=>r.players.get(pid) && x.n===r.players.get(pid).name); if(row) row.pts=100;
    push(r);
  });

  const bsMe = () => {
    const [r, p] = me(s), b = r && r.bs;
    return r && p && b && r.game === 'battleship' && r.phase === 'question' && !b.finished && b.playerIds.includes(p.id) ? [r, p, b] : [];
  };
  s.on('bs:ready', raw => {
    const [r, p, b] = bsMe(); if (!r) return;
    if (!battleship.place(b, p.id, raw)) { s.emit('toast', 'Gemi dizilimi geçersiz.'); return; }
    if (b.playerIds.every(id => b.ready[id])) startBsBattle(r); else push(r);
  });
  s.on('bs:fire', raw => {
    const [r, p, b] = bsMe(); if (!r || b.turn !== p.id) return;
    bsApplyShot(r, p.id, Number(raw));
  });

  s.on('auction:bid', raw => {
    const [r, p] = me(s);
    if (!aucLive(r) || r.auction.stage !== 'bid') return;
    const res = auction.bid(r.auction, p.id, raw);
    if (!res.ok) { s.emit('toast', res.err); return; }
    if (res.all) aucResolve(r); else push(r);
  });

  const tb = () => {
    const [r, p] = me(s);
    return r && r.game === 'tabu' && r.phase === 'question' && r.tabu ? [r, p] : [];
  };
  const tm = () => { const [r, p] = me(s); return r && p ? [r, p] : []; };
  const tmDo = fn => { const [r, p] = tm(); if (r && fn(r, p) && r.phase !== 'end') push(r); };
  s.on('tombala:reader', id => tmDo((r, p) => tombala.setReader(r, p, typeof id === 'string' ? id : '')));
  s.on('tombala:promise', () => tmDo((r, p) => tombala.promise(r, p)));
  s.on('tombala:draw', seq => tmDo((r, p) => tombala.draw(r, p, seq)));
  s.on('tombala:mark', n => tmDo((r, p) => tombala.mark(r, p, n)));
  s.on('tombala:claim', (kind, tier) => tmDo((r, p) => tombala.claim(r, p, kind, tier)));
  s.on('tabu:begin', () => { const [r, p] = tb(); if (r) tabu.begin(r, p); });
  s.on('tabu:correct', seq => { const [r, p] = tb(); if (r) tabu.act(r, p, 'correct', seq); });
  s.on('tabu:pass', seq => { const [r, p] = tb(); if (r) tabu.act(r, p, 'pass', seq); });
  s.on('tabu:tabu', seq => { const [r, p] = tb(); if (r) tabu.act(r, p, 'tabu', seq); });
  s.on('tabu:team', (targetId, team) => {
    const [r, p] = me(s);
    if (r && tabu.setTeam(r, p, typeof targetId === 'string' ? targetId : null, team)) push(r);
  });
  s.on('tabu:shuffle', () => {
    const [r, p] = me(s);
    if (r && tabu.shuffleTeams(r, p)) push(r);
  });

  const quo = () => {
    const [r, p] = me(s);
    return r && quoGame(r.game) && r.phase === 'question' && r.quo ? [r, p] : [];
  };
  s.on('quo:act', a => {
    const [r, p] = quo(); if (!r) return;
    const state = r.quo.state, eng = quoEngine(r), int = n => Number.isInteger(n) && n >= 0 && n <= 8;
    if (r.quo.seats[state.turn] !== p.id || state.winner !== null) return push(r);
    let action = null;
    if (Array.isArray(a?.m) && a.m.length === 2 && a.m.every(int)) action = { m: [a.m[0], a.m[1]] };
    else if (Array.isArray(a?.w) && a.w.length === 3 && (a.w[0] === 'h' || a.w[0] === 'v') && int(a.w[1]) && int(a.w[2])) action = { w: [a.w[0], a.w[1], a.w[2]] };
    if (action && eng.apply(state, action)) {
      state.no++;
      if (state.winner !== null) { p.score += 100; p.night += 100; }
    }
    push(r); // geçersiz hamlede de istemci eşitlenir
  });
  // Rövanşta renkler değişir; böylece başlama hakkı sırayla geçer.
  s.on('quo:again', () => {
    const [r, p] = quo();
    if (!r || r.host !== p.id || r.quo.state.winner === null || r.players.size !== r.quo.seats.length || !r.quo.seats.every(id => r.players.has(id))) return;
    const seats = [...r.quo.seats];
    // 4 kişilikte başlama sırası bir kaydırılır (herkes sırayla ilk oynar).
    startQuoridor(r, r.game === 'quoridor4' ? [...seats.slice(1), seats[0]] : seats.reverse(), r.game);
  });
  s.on('quo:lobby', () => { const [r, p] = quo(); if (r && r.host === p.id) { r.quo = null; toLobby(r); } });


  s.on('gk:draft', v => {
    const [r, p] = me(s);
    const n = Number(v);
    if (r && r.phase === 'question' && r.game === 'bigger' && !r.ans.has(akey(r, p)) && n >= r.gk.ref / 10.001 && n <= r.gk.ref * 10.001) r.gk.draft.set(p.id, n);
  });

  // Kurucunun cihazı bir fotoğrafta uygun yüz bulamazsa aynı tur başka ikiliyle yeniden kurulur.
  s.on('merge:fail', v => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || r.phase !== 'question' || r.game !== 'celebmerge' || !r.q || !r.q.ids || !v || v.mid !== r.q.mid) return;
    const key = String(r.round);
    if (r.mergeTry !== key) { r.mergeTry = key; r.mergeTries = 0; }
    if (++r.mergeTries > 4) return;
    r.mergeBad = r.mergeBad || new Set();
    const bad = Array.isArray(v.bad) ? v.bad : [];
    r.q.ids.forEach((id, i) => { if (bad.includes(i)) r.mergeBad.add(id); });
    clearTimeout(r.timer); r.ans.clear();
    startVisualRound(r, 'celebmerge', Math.max(10, r.activeSec - 8), r.cfg.difficulty).catch(e => console.error('[merge]', e && e.message));
  });

  s.on('answer', v => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question') return;
    if (['codenames', 'werewolf', 'imposter', 'rota', 'isimsehir', 'haritabul', 'ikidogru', 'ikiyanlis', 'ansiklopedi', 'bomba', 'ikiharf', 'wordle', 'palavra', 'tabu', 'tombala', 'quoridor', 'quoridor4', 'tanima', 'kimyazdi', 'uyum', 'ibre'].includes(r.game)) return;

    if (r.game === 'duel321') {
      const guess = clean(v, 60);
      if (r.phase !== 'question' || !r.q || r.q.winner || Date.now() < r.q.showAt || !guess) return;
      const hit = duel321.check(r.q, guess);
      if (!hit) { s.emit('toast', `“${guess}” listede yok ya da iki takımda oynamadı.`); return; }
      r.q.winner = p.name; r.q.answer = hit;
      r.ans.set(akey(r, p), { v: hit, t: Date.now() });
      return reveal(r);
    }
    const k = akey(r, p);
    if (r.ans.has(k)) return;

    if (r.q && (r.q.loading || r.q.skipped)) return;
    const byMode = answerByMode(r, p, k, v, s); // şıklı / şıksız cevap şekli
    if (byMode === 'ignore') return;
    if (byMode) { /* cevap işlendi */ }
    else if (r.game === 'bigger') {
      const n = Number(v);
      if (!(n >= r.gk.ref / 10.001 && n <= r.gk.ref * 10.001)) return;
      r.ans.set(k, { v: n, t: Date.now() });
    } else if (r.game === 'film') {
      const n = Number(v); if (!Number.isInteger(n) || n < 0 || n >= (r.q.o || []).length) return;
      r.ans.set(k, { v: r.q.o[n], ok: n === r.q.correctIndex, t: Date.now(), fi: r.q.sceneIndex || 0, bad: 0 });
    } else if (r.game === 'shadetile' || r.game === 'locationmemory' || r.game === 'lasermirrors' || r.game === 'bizim' || r.game === 'proverb' || r.game === 'quote' || r.game === 'plate' || r.game === 'tf' || r.game === 'quiz' || r.game === 'comparison' || r.game === 'liar' || r.game === 'wyr' || r.game === 'ml' || r.game === 'survey' || r.game === 'nadir' || r.game === 'animation' || r.game === 'records' || r.game === 'yks' || ['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(r.game)) {
      const optLen = r.game === 'shadetile' ? 36 : ((r.q && Array.isArray(r.q.o)) ? r.q.o.length : 0);
      if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v >= optLen) return;
      r.ans.set(k, { v, t: Date.now() });
    } else if (r.game === 'guessarena') {
      const num = Number(v);
      const stage = r.guessArena && r.guessArena.stage;
      const max = stage === 0 ? 150 : stage === 2 ? 360 : 100;
      if (!Number.isFinite(num) || num < 0 || num > max) return;
      r.ans.set(k, { v: num, t: Date.now() });
    } else if (r.game === 'fillvessel') {
      let ms=Number(v);if(!Number.isFinite(ms)||ms<100||ms>15000||!r.fillvessel)return;
      ms=Math.min(ms,Date.now()-r.fillvessel.startedAt); // sunucudan uzun süre basılı tutmuş gibi görünemez
      r.ans.set(k,{v:Math.round(ms),t:Date.now()});
    } else if (r.game === 'timefeel' || r.game === 'needlestop') {
      const src = r.game === 'timefeel' ? r.timefeel : r.needlestop;
      let ms = Number(v);
      if (!src || !Number.isFinite(ms) || ms < 200 || ms > 60000) return;
      ms = Math.min(ms, Date.now() - src.startedAt + 150); // tur başlangıcından uzun süre geçmiş gibi görünemez
      r.ans.set(k, { v: Math.round(ms), t: Date.now() });
    } else if (r.game === 'smallestunique') {
      const num=Number(v); if(!Number.isInteger(num)||num<1||num>100) return;
      r.ans.set(k,{v:num,t:Date.now()});
    } else if (r.game === 'closest' || r.game === 'priceguess' || r.game === 'celebrityage') {
      const num = Number(v);
      if (!Number.isFinite(num) || Math.abs(num) > 1e12) return;
      r.ans.set(k, { v: num, t: Date.now() });
    } else if (r.game === 'song' || r.game === 'songburst') {
      const n = Number(v); if (!Number.isInteger(n) || n < 0 || n >= (r.q.o || []).length) return;
      r.ans.set(k, { v: r.q.o[n], ok: n === r.q.correctIndex, t: Date.now() });
      if (r.game === 'songburst') r.ans.get(k).stage = r.q.stage || 0;
    } else if (r.game === 'different' || r.game === 'uniqueanswer' || r.game === 'careerpath' || r.game === 'mastermind' || r.game === 'lightsout' || r.game === 'emoji' || r.game === 'pixel' || r.game === 'kelimelik' || r.game === 'bagdastirici' || r.game === 'nadir') {
      const txt = clean(v, 100);
      if (!txt) return;
      if (r.game === 'different') {r.ans.set(k,{v:norm(txt),raw:txt,t:Date.now()});}
      else if (r.game === 'uniqueanswer') {r.ans.set(k,{v:norm(txt),raw:txt,t:Date.now()});}
      else if (r.game === 'mastermind') {
        const mm = r.mastermind, guess = txt.toUpperCase().replace(/\s/g, '');
        if (!mm || !/^[ROYGBP]{4}$/.test(guess)) return;
        const hist = mm.guesses.get(p.id) || [];
        if (hist.length >= MM_MAX) return;
        const { exact, present } = mmFeedback(mm.secret, guess);
        hist.push({ guess, exact, present }); mm.guesses.set(p.id, hist);
        if (exact === 4) { mm.solvedOrder.push(p.id); r.ans.set(k, { v: guess, t: Date.now() }); }
        else if (hist.length >= MM_MAX) r.ans.set(k, { v: guess, t: Date.now() });
      } else if (r.game === 'lightsout') {
        if(!/^[01]{16}$/.test(txt)) return;
        r.ans.set(k,{v:txt,t:Date.now()});
      } else if (r.game === 'bagdastirici') {
        if (!r.bag || r.bag.answers.has(p.id)) return;
        r.bag.answers.set(p.id,{v:txt,t:Date.now()});
        if (r.bag.accepted.some(a => norm(txt) === a || (a.length >= 5 && norm(txt).includes(a)))) r.bag.judged.add(p.id);
        r.ans.set(k,{v:txt,t:Date.now()});
      } else if (r.game === 'nadir') {
        r.ans.set(k, { v: txt, ok: true, t: Date.now() });
      } else if ((r.game === 'pixel' || r.game === 'careerpath') && !checkTextGuessMatch(r.game, r.q, txt)) {
        // Pikseli Aç ve Kariyer Yolu: her oyuncuya tur başına tek tahmin hakkı.
        r.wrong.set(k, { n: 1, until: 0, last: txt });
        r.ans.set(k, { v: txt, ok: false, t: Date.now(), fi: (r.q && r.q.sceneIndex) || 0 });
      } else {
        const ok = checkTextGuessMatch(r.game, r.q, txt);
        if (ok) {
          r.ans.set(k, { v: txt, ok: true, t: Date.now(), fi: r.game === 'careerpath' ? ((r.q.steps || []).length || 2) : ((r.q && r.q.sceneIndex) || 0), bad: ((r.wrong && r.wrong.get(k)) || {}).n || 0 });
          if (r.game === 'kelimelik' && r.kelimelik) r.kelimelik.solved.set(p.id,{time:Date.now(),answer:txt});
        } else {
          if (r.game === 'song' || r.game === 'songburst' || r.game === 'pixel') {
            r.ans.set(k, { v: txt, ok: false, t: Date.now(), fi: (r.q && r.q.sceneIndex) || 0 });
          }
          if (r.game === 'kelimelik') { r.ans.set(k, { v: txt, ok: false, t: Date.now() }); }
          r.ans.set(k, { v: txt, ok: false, t: Date.now() });
        }
      }
    }

    if (allDone(r)) reveal(r);
    else push(r);
  });

  s.on('stop', () => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id) return;
    if (r.phase === 'end') toLobby(r);
    else if (r.phase !== 'lobby') finish(r);
  });

  s.on('reset', () => {
    const [r, p] = me(s);
    if (!r || r.owner !== p.id) return;
    for (const x of r.players.values()) {
      x.night = 0;
      r.nightLog = null;
      x.score = 0;
    }
    push(r);
  });

  s.on('kick', id => {
    const [r, p] = me(s);
    if (!r || r.owner !== p.id || id === p.id) return;
    const t = r.players.get(id);
    if (!t) return;
    if (t.sid) {
      io.to(t.sid).emit('kicked');
      const ts = io.sockets.sockets.get(t.sid);
      if (ts && ts.data && ts.data.id === t.id) ts.data = {}; // atılan kişi başka odaya katılabilsin
    }
    if (!t.bot && r.kicked) r.kicked.add(String(t.name || '').toLocaleLowerCase('tr-TR')); // aynı adla geri dönemesin
    leave(r, t);
  });

  s.on('leave', () => {
    const [r, p] = me(s);
    if (r) leave(r, p);
    s.data = {};
  });

  s.on('disconnect', () => {
    dropPending();
    const [r, p] = me(s);
    if (!r || p.sid !== s.id) return;
    p.on = false;
    p.off = Date.now();
    // Kurucunun yetkisi hemen devredilmez. Yalnızca oyun sırasında 30 sn
    // dönmezse oyun kilitlenmesin diye geçici yönetici atanır.
    if (r.host === p.id) {
      setTimeout(() => {
        if (rooms.get(r.code) !== r || r.phase === 'lobby' || r.host !== p.id || p.on || Date.now() - p.off < 29900) return;
        const n = [...r.players.values()].find(x => x.on);
        if (n) { r.host = n.id; push(r); }
      }, 30000);
    }
    if (r.game === 'tabu' && r.tabu) { tabu.onDisconnect(r, p); push(r); return; }
    if (r.game === 'tombala') { push(r); return; }
    if (r.phase === 'question' && allDone(r)) reveal(r);
    else push(r);
  });
}
// Bozuk/kötü niyetli tek bir mesaj sunucuyu (ve tüm odaları) düşürmesin.
// ---- Yalnızca site sahibi (ADMIN_SIFRE): süreyi durdur / devam ettir / ileri al ----
const PAUSE_OK = new Set(['disconnect', 'leave', 'create', 'join', 'join:cancel', 'rejoin', 'react', 'kick', 'stop', 'reset', 'boss:login', 'boss:pause', 'boss:skip', 'boss:rooms', 'iz']);
const roomTimers = r => [r.timer, r.sceneTimer, r.memoryTimer, r.careerTimer, r.kelimeHintTimer, r.bs && r.bs.shotTimer, r.tabu && r.tabu.grace].filter(t => t && t.pause);
function pauseRoom(r) {
  if (r.paused || (r.phase !== 'question' && r.phase !== 'reveal')) return;
  r.paused = { at: Date.now(), left: Math.max(0, (r.deadline || 0) - Date.now()) };
  roomTimers(r).forEach(t => t.pause());
  push(r);
}
function resumeRoom(r) {
  if (!r.paused) return;
  const d = Date.now() - r.paused.at;
  r.paused = null;
  // Durulan süre kadar tüm zaman damgaları ileri kaydırılır (puanlar etkilenmesin).
  const shift = (o, ...keys) => { if (o) for (const k of keys) if (o[k]) o[k] += d; };
  shift(r, 'deadline', 'startedAt');
  shift(r.q, 'nextAt', 'showAt', 'playAt');
  shift(r.bs, 'placeDeadline', 'shotDeadline');
  shift(r.auction, 'deadline');
  shift(r.fillvessel, 'startedAt');
  shift(r.timefeel, 'startedAt');
  shift(r.needlestop, 'startedAt');
  if (r.ans) for (const a of r.ans.values()) shift(a, 't');
  if (r.wrong) for (const w of r.wrong.values()) shift(w, 'until');
  for (const g of [r.wordle, r.kelimelik, r.route]) if (g && g.solved) for (const v of g.solved.values()) shift(v, 'time');
  if (r.party && r.party.pins) for (const pin of r.party.pins.values()) shift(pin, 't');
  roomTimers(r).forEach(t => t.resume());
  push(r);
}
function setupBoss(s) {
  let tries = 0;
  s.on('boss:login', pass => {
    const want = process.env.ADMIN_SIFRE;
    if (++tries > 5 || !want || typeof pass !== 'string') return s.emit('boss:ok', false);
    const hash = x => crypto.createHash('sha256').update(x).digest();
    s.data.boss = crypto.timingSafeEqual(hash(pass), hash(want));
    if (s.data.boss) tries = 0;
    s.emit('boss:ok', s.data.boss);
  });
  const room = () => (s.data.boss ? rooms.get(s.data.code) : null);
  s.on('boss:rooms', () => {
    if (!s.data.boss) return;
    s.emit('boss:rooms', [...rooms.entries()].map(([code, r]) => ({
      code, phase: r.phase, paused: Boolean(r.paused), round: r.round || 0, host: r.host,
      game: r.phase === 'lobby' ? (r.lobbyConfig && r.lobbyConfig.game) || '' : getActiveGameId(r) || r.game || '',
      players: [...r.players.values()].map(p => ({ name: p.name, av: p.av, on: Boolean(p.on), bot: Boolean(p.bot), host: p.id === r.host, score: p.score || 0 }))
    })));
  });
  s.on('boss:pause', on => { const r = room(); if (r) (on ? pauseRoom : resumeRoom)(r); });
  s.on('boss:skip', () => {
    const r = room();
    if (!r || (r.phase !== 'question' && r.phase !== 'reveal')) return;
    resumeRoom(r);
    if (r.q && r.q.loading) return;
    if (r.phase === 'question' && r.game === 'songburst') return reveal(r);
    if (!r.timer || !r.timer.fire || !r.timer.fire()) s.emit('toast', 'Bu oyunda ileri alınacak bir süre yok.');
  });
}
function guardSocket(s) {
  const on = s.on.bind(s);
  s.on = (ev, fn) => on(ev, (...args) => {
    const fail = e => console.error('[soket hatası]', ev, e && e.message);
    const room = !PAUSE_OK.has(ev) && rooms.get(s.data && s.data.code);
    if (room && room.paused) { if (ev !== 'merge:fail') s.emit('toast', '⏸ Oyun durduruldu.'); return; }
    try { const out = fn(...args); if (out && out.catch) out.catch(fail); } catch (e) { fail(e); }
  });
}
io.on('connection', s => { guardSocket(s); visitors.track(s); setupSocket(s); setupBoss(s); });
bots.init({ rooms, setupSocket, addPlayer, push, fold: norm, resolveWerewolfNight, startWerewolfVote, resolveWerewolfVote, startImposterVote, resolveImposterVote });
setInterval(bots.tick, 700);

setInterval(() => {
  const now = Date.now();
  for (const [c, r] of rooms) {
    if ([...r.players.values()].some(p => p.on && !p.bot)) {
      r.idle = now;
      if (r.phase === 'lobby') {
        for (const p of [...r.players.values()]) {
          if (!p.on && p.off && now - p.off > 120000) leave(r, p);
        }
      }
    } else if (now - r.idle > 300000) {
      clearTimeout(r.timer);
      clearTimeout(r.sceneTimer);
      rooms.delete(c);
    }
  }
}, 30000);

srv.listen(PORT, '0.0.0.0', () => {
  console.log('Parti Odası hazır: http://localhost:' + PORT);
  filmGame.engine.warmup(filmGame.catalog).then(() => { const st = filmGame.engine.status(filmGame.catalog); console.log(`Film kareleri: ${st.ok} hazır, ${st.bad} sorunlu` + (st.lastError ? ' · son hata: ' + st.lastError : '')); }).catch(() => {});
});
