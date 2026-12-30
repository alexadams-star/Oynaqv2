'use strict';
// İsim Şehir · Haritada Bul · İki Doğru Bir Yalan · Kelime Bombası · İki Harf Bir Ünlü · Sahte Ansiklopedi
const crypto = require('crypto');
const zlib = require('zlib');
const { setTimeout, clearTimeout } = require('./room-clock');
const maps = require('./data/route-maps.json');
const extra = require('./data/map-extra.json');

const IDS = ['isimsehir', 'haritabul', 'ikidogru', 'ikiyanlis', 'bomba', 'ikiharf', 'ansiklopedi', 'tanima', 'kimyazdi', 'uyum', 'ibre'];
const SEC = { isimsehir: 120, haritabul: 30, ikidogru: 90, ikiyanlis: 90, bomba: 15, ikiharf: 60, ansiklopedi: 60, tanima: 30, kimyazdi: 60, uyum: 30, ibre: 60 };
const MAP_CATS = { 'Türkiye İlleri': 'tr', 'Dünya Ülkeleri': 'world' };
let ctx;
const init = c => { ctx = c; };
const has = id => IDS.includes(id);
const clean = (s, n) => String(typeof s === 'string' ? s : '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const shuffle = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const online = r => [...r.players.values()].filter(p => p.on !== false && !p.bot);

function timer(r, sec) {
  clearTimeout(r.timer);
  r.activeSec = sec; r.deadline = Date.now() + sec * 1000;
  r.timer = setTimeout(() => { if (r.phase === 'question' && !timeUp(r)) ctx.reveal(r); }, sec * 1000 + 300);
}

/* ---------------- İsim Şehir ---------------- */
const CATEGORIES = ['İsim', 'Şehir', 'Hayvan', 'Bitki', 'Eşya', 'Ülke', 'Ünlü', 'İngilizce Kelime'];
const LETTERS = 'ABCDEFGHİKLMNOPRSTUYZ';
const REVIEW_SEC = 45;
const norm = s => String(s).toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü0-9]/g, '');
const startsOk = (word, letter) => norm(word).length >= 2 && norm(word)[0] === letter.toLocaleLowerCase('tr-TR');
const objectKey = (pid, i) => `${pid}:${i}`;
function rejected(r, pid, i) {
  const votes = r.party.objections.get(objectKey(pid, i));
  const others = online(r).filter(p => p.id !== pid).length;
  return Boolean(votes && votes.size > others / 2);
}
function startReview(r) {
  r.party.step = 'review'; r.party.ready.clear();
  timer(r, REVIEW_SEC); ctx.push(r);
}

/* ---------------- Haritada Bul ---------------- */
// Az bilinen iller ve ülkeler sorulmaz (haritada yine görünür).
const TR_SKIP = new Set(['Bayburt', 'Ardahan', 'Kilis', 'Osmaniye', 'Bilecik', 'Tunceli']);
const WORLD_ASK = ['TR', 'GR', 'BG', 'RO', 'HU', 'AT', 'DE', 'FR', 'ES', 'PT', 'IT', 'CH', 'BE', 'NL', 'PL', 'CZ', 'DK', 'SE', 'NO', 'FI', 'UA', 'RS', 'HR', 'GB', 'IE', 'IS', 'RU', 'GE', 'AZ', 'IR', 'IQ', 'SY', 'SA', 'JO', 'IL', 'EG', 'LY', 'DZ', 'MA', 'TN', 'NG', 'ZA', 'KE', 'ET', 'SO', 'MG', 'CN', 'IN', 'PK', 'AF', 'KZ', 'UZ', 'MN', 'JP', 'KR', 'KP', 'VN', 'TH', 'ID', 'PH', 'AU', 'NZ', 'US', 'CA', 'MX', 'CU', 'BR', 'AR', 'CL', 'CO', 'PE', 'VE', 'BO', 'EC'];
const shapes = { tr: maps.tr, world: { ...maps.world, ...extra } };
function rings(d) {
  return d.split('Z').filter(Boolean).map(s => s.slice(1).split(' ').map(p => p.split(',').map(Number)));
}
function inside(d, [x, y]) {
  return rings(d).some(ring => {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  });
}
// En büyük parçanın ağırlık merkezi
function center(d) {
  const ring = rings(d)[0];
  let a = 0, x = 0, y = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    a += f; x += (ring[j][0] + ring[i][0]) * f; y += (ring[j][1] + ring[i][1]) * f;
  }
  return a ? [x / (3 * a), y / (3 * a)] : ring[0];
}
const K = Math.cos((39 * Math.PI) / 180);
const lonLat = (key, [x, y]) => key === 'tr' ? [x / (K * 60), -y / 60] : [x / 5, ((2 * Math.atan(Math.exp((-y / 5) * Math.PI / 180)) - Math.PI / 2) * 180) / Math.PI];
function km(key, p, q) {
  const [a, b] = lonLat(key, p), [c, d] = lonLat(key, q), R = Math.PI / 180;
  const h = Math.sin(((d - b) * R) / 2) ** 2 + Math.cos(b * R) * Math.cos(d * R) * Math.sin(((c - a) * R) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.min(1, Math.sqrt(h))));
}
function newTarget(r) {
  const chosen = ((r.cfg && r.cfg.cats) || []).filter(c => MAP_CATS[c]);
  const names = chosen.length ? chosen : Object.keys(MAP_CATS);
  const cat = names[crypto.randomInt(names.length)], key = MAP_CATS[cat];
  const all = key === 'tr' ? Object.keys(maps.tr).filter(id => !TR_SKIP.has(id)) : WORLD_ASK.filter(id => shapes.world[id]);
  const used = r.usedKeys;
  const fresh = all.filter(id => !(used && used.has(`hb:${key}:${id}`)));
  const list = fresh.length ? fresh : all;
  const id = list[crypto.randomInt(list.length)];
  if (used) used.add(`hb:${key}:${id}`);
  return { cat, key, id, name: shapes[key][id].n };
}

/* ---------------- İki Doğru Bir Yalan ---------------- */
const VOTE_SEC = 30, RESULT_SEC = 5;
function nextWriter(r) {
  const s = r.party;
  s.at++;
  while (s.at < s.order.length && !r.players.has(s.order[s.at])) s.at++;
  if (s.at >= s.order.length) return ctx.reveal(r);
  s.step = 'vote'; s.votes = new Map();
  s.cards = shuffle(s.texts.get(s.order[s.at]).map((t, i) => ({ t, lie: i === 2 })));
  timer(r, VOTE_SEC); ctx.push(r);
}
function startVoting(r) {
  const s = r.party;
  s.order = shuffle([...s.texts.keys()]); s.at = -1;
  nextWriter(r);
}
function showResult(r) {
  const s = r.party, writer = s.order[s.at];
  const add = (pid, n) => s.points.set(pid, (s.points.get(pid) || 0) + n);
  for (const [pid, i] of s.votes) {
    if (s.cards[i].lie) { add(pid, 100); s.right.set(pid, (s.right.get(pid) || 0) + 1); } else add(writer, 50);
  }
  s.step = 'result';
  timer(r, RESULT_SEC); ctx.push(r);
}
const voters = r => online(r).filter(p => p.id !== r.party.order[r.party.at]);

/* ---------------- İki Harf Bir Ünlü ---------------- */
// Ünlü listesi tutulmaz: harf kontrolü sunucuda, "bu kişi ünlü mü" kararı oyuncuların itirazında.
const STAR_CATS = ['Ünlü 1', 'Ünlü 2', 'Ünlü 3'];
const PAIR_LETTERS = 'ABDEHKLMNORSTUYZ';
const fold = s => norm(s).replace(/ı/g, 'i').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const catsOf = s => s.game === 'ikiharf' ? STAR_CATS : CATEGORIES;
const wordOk = (s, w, english) => s.game === 'ikiharf' ? fold(w).length >= 3 && s.letters.every(c => fold(w).includes(c)) : startsOk(w, s.letter) || (english && fold(w).length > 1 && fold(w).startsWith(fold(s.letter)));
function initials(s, w) {
  const parts = w.split(' ').map(fold).filter(Boolean);
  return parts.length > 1 && [parts[0][0], parts[parts.length - 1][0]].sort().join('') === [...s.letters].sort().join('');
}

/* ---------------- Kelime Bombası ---------------- */
const SYLLABLES = ['ka', 'la', 'ma', 'ta', 'ra', 'sa', 'ar', 'an', 'al', 'at', 'en', 'er', 'el', 'et', 'in', 'il', 'ir', 'li', 'le', 'de', 'ne', 'me', 're', 'se', 'te', 'ya', 'ay', 'ak', 'ek', 'ik', 'ok', 'or', 'on', 'ol', 'ur', 'un', 'ba', 'da', 'na', 'ki', 'ko', 'ku', 'ha', 'az', 'iz', 'ri', 'si', 'ti', 'çi', 'şa', 'ca', 'ge', 'mi', 'su', 'ku', 'za', 'be', 'ne'].filter((x, i, all) => all.indexOf(x) === i);
const LIVES = 2;
const alive = r => r.party.order.filter(id => r.players.has(id) && r.party.lives.get(id) > 0);
const over = r => alive(r).length < Math.min(2, r.party.order.length);
const newSyllable = s => { let x; do x = SYLLABLES[crypto.randomInt(SYLLABLES.length)]; while (x === s.syl); s.syl = x; };
const fuse = () => 12 + crypto.randomInt(9);
function nextTurn(r) {
  const s = r.party;
  for (let i = 1; i <= s.order.length; i++) {
    const at = (s.at + i) % s.order.length, p = r.players.get(s.order[at]);
    if (p && p.on !== false && s.lives.get(p.id) > 0) { s.at = at; break; }
  }
  s.turn++;
}
function loseLife(s, id) {
  s.lives.set(id, s.lives.get(id) - 1);
  if (!s.lives.get(id)) s.outAt.set(id, s.turn);
}
function explode(r) {
  const s = r.party, id = s.order[s.at], p = r.players.get(id);
  if (p && s.lives.get(id) > 0) { loseLife(s, id); s.news = `💥 Bomba ${p.name} elinde patladı!`; }
  s.last = null;
  if (over(r)) return false;
  nextTurn(r); newSyllable(s); timer(r, fuse()); ctx.push(r);
  return true;
}
// Sunucunun genel zamanlayıcısından sonra bombaya gizli, rastgele bir süre verir.
function arm(r) { if (r.party && r.party.game === 'bomba') timer(r, fuse()); }
function bombError(s, word, raw) {
  if (/\s/.test(raw.trim())) return 'Tek kelime yaz.';
  if (!word.includes(s.syl)) return `Kelimede “${s.syl.toLocaleUpperCase('tr-TR')}” geçmeli.`;
  if (word.length < 3 || !/[aeıioöuü]/.test(word) || /(.)\1\1/.test(word)) return 'Bu bir kelime gibi görünmüyor.';
  if (s.used.has(word)) return 'Bu kelime kullanıldı.';
  return null;
}

/* ---------------- Sahte Ansiklopedi ---------------- */
const RARE = `müsteşrik|Doğu toplumlarının dillerini ve kültürlerini inceleyen Batılı bilgin
nevzuhur|Yeni ortaya çıkmış, türedi
sitayiş|Övme, övgü
hodbin|Yalnız kendini düşünen, bencil
bedbin|Her şeyi kötü yanından gören, kötümser
nikbin|Her şeyi iyi yanından gören, iyimser
zemheri|Kışın en soğuk dönemi
muvazaa|Başkalarını aldatmak için yapılan danışıklı işlem
mahmuz|Binicinin çizme ökçesine takılan, atı dürtmeye yarayan metal parça
kadit|Çok zayıflamış, bir deri bir kemik kalmış
lenger|Kenarları geniş, yayvan, büyük bakır kap
kirmen|Elde yün eğirmeye yarayan ağaç araç
evlek|Tarlada tohum ekmek için sabanla ayrılan bölümlerden her biri
müşkülpesent|Güç beğenen, titiz
cerbeze|Kurnazca ve kandırıcı biçimde söz söyleme becerisi
meneviş|Bir yüzeyde dalgalanır gibi görünen renk oyunu, hare
çeç|Harmanda samanından ayrılmış tahıl yığını
tirendaz|Ok atan kimse, okçu
mürai|İkiyüzlü
nekes|Cimri
anız|Ekin biçildikten sonra tarlada kalan köklü sap
gammaz|Birinin yaptığını başkasına yetiştiren, ispiyoncu
dibek|İçinde bir şeyler dövülen büyük taş veya ağaç havan
peşkir|Sofrada veya el silmede kullanılan bez, havlu
ibrişim|Kalınca bükülmüş ipek iplik
rayiha|Güzel koku
tevazu|Alçak gönüllülük
lakayt|İlgisiz, umursamaz
serencam|Başa gelen olaylar, macera
pür telaş|Büyük bir telaş içinde
müphem|Belirsiz
yeknesak|Tekdüze
payidar|Kalıcı, sürekli`.split('\n').map(x => x.split('|'));
function startGuessing(r) {
  const s = r.party, list = [{ t: s.real, real: true, by: [] }];
  for (const [pid, text] of s.fakes) {
    const same = list.find(o => norm(o.t) === norm(text));
    if (same) same.by.push(pid); else list.push({ t: text, real: false, by: [pid] });
  }
  s.cards = shuffle(list); s.step = 'vote';
  timer(r, 40); ctx.push(r);
}

/* ---------------- Tanıma oyunları ---------------- */
// Beni Ne Kadar Tanıyorsun · Kim Yazdı · İkili Uyum. "Karne" turlar boyunca r.karne içinde birikir.
const bank = list => list.map(x => x.split('|'));
const TANIMA = bank(["Issız adaya düşsem yanıma alacağım ilk şey?|Telefonum (çekmese de)|Bir yastık|Koca bir kavanoz çikolata|Beni kurtaracak biri", "Bir günlüğüne görünmez olsam ne yaparım?|Dedikodu dinlerim|Bedavaya uçağa binerim|Birilerini korkuturum|Uyurum, kimse bulamaz", "Zombi istilasında rolüm ne olur?|Plan yapan lider|İlk ısırılan|Erzak istifleyen|Zombiyle arkadaş olmaya çalışan", "Piyangodan büyük ikramiye çıksa ilk işim?|İşi/okulu bırakmak|Ev almak|Dünya turu|Kimseye söylememek", "Gece 3'te uyanıksam büyük ihtimalle...|Video izliyorum|Eski anıları düşünüyorum|Buzdolabının önündeyim|Aslında hiç uyanık olmam", "Hayatımın filmi çekilse türü ne olur?|Komedi|Dram|Macera|Belgesel: hiçbir şey olmuyor", "Bir süper gücüm olacaksa hangisini seçerim?|Zihin okumak|Işınlanmak|Zamanı durdurmak|Hiç yorulmamak", "Arkadaş grubunda en çok hangi rolü oynarım?|Organizatör|Güldüren|Dert dinleyen|Son dakika iptal eden", "Telefonum %1'ken son yaptığım şey?|Mesaj atmak|Şarj aleti aramak|Video izlemeye devam etmek|Panik", "Bir restoranda sipariş verirken...|Hep aynısını söylerim|Menüyü yarım saat incelerim|Yanımdakinin aynısını isterim|En garip şeyi denerim", "Zamanda yolculuk yapsam nereye giderim?|Çocukluğuma|100 yıl sonrasına|Eski Mısır'a|Geçen haftaya, bir lafı geri almaya", "Sinirlenince ne yaparım?|Susarım|Uzun uzun anlatırım|Bir şeyler yerim|İçimde mahkeme kurarım", "Bir hayvan olarak dünyaya gelsem?|Ev kedisi|Kartal|Yunus|Panda", "Sabah alarmı çalınca?|Hemen kalkarım|5 kez ertelerim|Kapatıp uyurum|Alarmdan önce uyanırım", "En çok neye para harcarım?|Yemek|Giyim|Teknoloji|Ne olduğunu ben de bilmiyorum", "Sahneye çıkmak zorunda kalsam?|Şarkı söylerim|Stand-up yaparım|Dans ederim|Arka kapıdan kaçarım", "Beni en kolay ne mutlu eder?|Güzel bir yemek|İptal olan bir plan|Sürpriz bir mesaj|Para", "Korku filminde ilk hatam ne olur?|Bodruma inmek|Kim var orada demek|Gruptan ayrılmak|Filmde uyuyakalmak", "Bir haftalığına bir şeyi bırakmam gerekse en zoru?|Telefon|Tatlı|Kahve ya da çay|Konuşmak", "Tatil anlayışım?|Deniz kenarında yatmak|Müze müze gezmek|Doğada kamp|Evden çıkmamak", "Gizli yeteneğim olsa ne çıkar?|Yemek yapmak|Taklit|Her yerde uyumak|Bahane üretmek", "Bir mesajı görünce genelde?|Anında cevaplarım|İçimden cevaplayıp unuturum|Saatler sonra dönerim|Sesli mesaj atarım", "Ünlü olsam ne ile ünlü olurum?|Müzik|Komik bir video|Bilimsel bir buluş|Büyük bir skandal", "Kaybolursam ne yaparım?|Haritaya bakarım|Birine sorarım|Emin adımlarla yanlış yöne yürürüm|Olduğum yerde beklerim", "Yeni yılda tutmayacağım ilk karar hangisi?|Spora başlamak|Erken yatmak|Para biriktirmek|Telefonu azaltmak", "Arkadaş grubundan gizlice en çok neye sinir olurum?|Geç kalınmasına|Mesajıma cevap verilmemesine|Planın son anda değişmesine|Yemeğimden otlanılmasına", "Bir tartışmada haksız olduğumu fark edersem?|Hemen özür dilerim|Konuyu ustaca değiştiririm|Daha yüksek sesle devam ederim|Haklıymışım gibi uzlaşırım", "Kimse bakmazken en büyük ihtimalle ne yaparım?|Kendi kendime konuşurum|Aynada prova yaparım|Dans ederim|Tencereden yemek yerim", "Markete tek bir şey almaya girince?|Sadece onu alır çıkarım|Üç poşetle çıkarım|Onu unutup başka şeyler alırım|Reyonlarda kaybolurum", "Sevmediğim bir hediye gelince yüzüm ne der?|Harika rol yaparım|Gözlerim beni ele verir|Dürüstçe söylerim|Fazla abartıp yakalanırım", "Uçakta yanımdaki sohbet açarsa?|Tüm hayatımı anlatırım|Kulaklığı takarım|Kibarca dinleyip acı çekerim|Uyuyor numarası yaparım", "Birine kırıldığımda genelde?|Açıkça söylerim|Soğuk davranıp anlamasını beklerim|Unutmuş gibi yapıp arşivlerim|Üçüncü bir kişiye anlatırım", "En büyük zayıf noktam?|Yemek teklifi|Güzel bir iltifat|İndirim|“Sen yapamazsın” denmesi", "Hapse düşsem sebebi ne olurdu?|Dilimi tutamamak|Yanlış arkadaşa güvenmek|Trafikte sinirlenmek|Tamamen yanlış anlaşılma", "Grup fotoğrafında ilk neye bakarım?|Kendime|Kim kimin yanında duruyor|Arkadaki komik detaya|Yemeklere", "Kimseye itiraf etmediğim korkum hangisine yakın?|Unutulmak|Başarısız olmak|Yalnız kalmak|Rezil olmak", "Borç verdiğim para geri gelmezse?|Açıkça isterim|İma ede ede beklerim|İçime atıp unutmam|Gerçekten unuturum", "Bir şeyi bilmiyorsam ne yaparım?|Bilmiyorum derim|Sallarım|Gizlice internetten bakarım|Kafa sallayıp geçiştiririm", "Cenazede ya da sessiz bir ortamda gülme krizi gelirse?|Dudağımı ısırırım|Ortamdan kaçarım|Öksürük numarası yaparım|Bana hiç gelmez", "Ayrılık sonrası ilk hafta?|Spora ve yeni hayata başlarım|Şarkılarla yas tutarım|Arkadaşlara aynı hikâyeyi 40 kez anlatırım|Hiçbir şey olmamış gibi davranırım", "Hangisini duymak beni en çok bozar?|Çok değişmişsin|Sen komik değilsin|Sana güvenemiyorum|Tıpkı annen ya da baban gibisin", "Patron ya da hoca haksız yere kızarsa?|Anında cevap veririm|Susup gece kavgayı kafamda kazanırım|Gözlerim dolar|Gülümseyip geçerim", "Bir günlüğüne karşı cins olsam ilk işim?|Aynaya uzun uzun bakmak|Kıyafet denemek|Sokakta nasıl davranıldığını test etmek|Evde oturup geçmesini beklemek", "Telefonumda silinmesini en çok istemediğim şey?|Fotoğraflar|Mesaj geçmişi|Notlar|Oyun ilerlemem", "Arkadaşım kötü bir saç kestirmişse?|Doğruyu söylerim|Yakışmış derim|“Uzar” derim|Konuyu hiç açmam", "Gerçekte hangisine daha yakınım?|Dışım sakin içim panik|Dışım sert içim pamuk|Dışım neşeli içim yorgun|İçim dışım bir", "Issız bir yolda arabam bozulsa?|Kaputu açıp bakarım (anlamam)|Hemen birini ararım|Yürümeye başlarım|Ağlamakla gülmek arası beklerim", "Kazandığım parayı ilk kime söylerim?|Ailem|En yakın arkadaşım|Sevgilim ya da eşim|Hiç kimse", "Bir günlük tutsam en çok ne yazardı?|Şikâyetler|Hayaller|Yediklerim|İki gün sonra bomboş kalırdı", "Yılbaşı gecesi 00.01'de ne yapıyor olurum?|Herkese mesaj atıyorum|Dilek tutuyorum|Yemeğe devam ediyorum|Çoktan uyudum", "Beni en hızlı ne uykudan kaldırır?|Yemek kokusu|Telefon bildirimi|Alarm|Hiçbir şey", "Kendi düğünümde ilk ne yaparım?|Ağlarım|Piste koşarım|Yemeğe saldırırım|Kaçmayı düşünürüm", "Bir arkadaşım beni ekerse?|Trip atarım|İçten içe sevinirim|Başka plan yaparım|Sebebini sorgularım"]);
const UYUM = bank(["Hangisi daha dayanılmaz?|Yavaş internet|Yavaş yürüyen biri|Sesli çiğneyen biri|Spoiler veren biri", "İdeal cumartesi?|Kalabalık bir buluşma|Evde dizi maratonu|Yollara düşmek|Öğlene kadar uyku", "Pizzaya ananas?|Harika olur|Asla|Aç kalırsam yerim|Önce tadına bakarım", "Bir evde yaşayacak olsak nerede?|Deniz kıyısı|Dağ evi|Şehrin göbeği|Sakin bir köy", "Arkadaşın gece 4'te ararsa?|Hemen açarım|Sabah dönerim|Açar, sövüp dinlerim|Telefonum zaten sessizde", "Hangi güç daha iyi?|Uçmak|Görünmezlik|Zihin okumak|Geçmişi değiştirmek", "Yolculukta en önemli şey?|Cam kenarı|Güzel müzik|Atıştırmalık|Uyuyabilmek", "Para mı, zaman mı?|Para|Zaman|İkisi yoksa uyku|Parayla zaman alırım", "Kavgadan sonra ilk adım?|Hemen ben atarım|Karşıdan beklerim|Komik bir şey yollarım|Hiç olmamış gibi davranırım", "Hangisinden vazgeçemezsin?|Müzik|Film ve dizi|Oyun|Sosyal medya", "Buluşmaya ne zaman varırsın?|Erken|Tam vaktinde|10 dakika geç|Evden yeni çıkarken yoldayım derim", "Kışın en güzel şeyi?|Kar|Sıcak içecek|Battaniye|Bitmesi", "Hangi iş daha çekilmez?|Bulaşık|Ütü|Yemek yapmak|Oda toplamak", "Sürpriz parti?|Bayılırım|Utanırım|Önceden sezerim|Kapıdan geri dönerim", "Uzaya tek yön bilet verseler?|Giderim|Asla|Arkadaşlarım gelirse|Wi-Fi varsa", "Kahvaltının yıldızı?|Menemen|Sucuklu yumurta|Bal kaymak|Kahvaltı yapmam", "Fotoğraf çekilirken?|Poz veririm|Kaçarım|Komik surat yaparım|Fotoğrafı ben çekerim", "Bir sır öğrenince?|Mezara götürürüm|Bir kişiye söylerim|Belli etmeden ima ederim|Unuturum", "Hangisi daha korkunç?|Sahnede konuşmak|Böcek|Telefonu kaybetmek|Yanlış kişiye mesaj atmak", "Mutlu son mu, gerçekçi son mu?|Mutlu son|Gerçekçi son|Ters köşe|Devam filmi", "Yılbaşı gecesi ideal plan?|Kalabalık ev partisi|Aileyle sofra|Dışarıda meydan|Pijama ve film", "Hindi mi, başka bir şey mi?|Hindi şart|Mantı olsun|Ne olsa yerim|Sadece meze", "Tombalada kaybedince?|Gülüp geçerim|Rövanş isterim|Hile var derim|Oynamam bile", "En iyi hediye?|El yapımı bir şey|İşe yarar bir şey|Sürpriz bir deneyim|Nakit", "Grup tatilinde sen kimsin?|Planı yapan|Fotoğrafı çeken|Uyuyan|Parayı hesaplayan", "Gece acıkınca?|Makarna yaparım|Dışarıdan söylerim|Dolabı karıştırırım|Uyuyup unuturum", "Hangisi daha sinir bozucu?|Şarjın bitmesi|Çorabın ıslanması|Kulaklığın dolaşması|Videonun donması", "Arkadaşlık için en önemlisi?|Dürüstlük|Eğlence|Sadakat|Rahatça susabilmek", "Korku filmi teklifi?|Hemen açalım|Gündüz olursa|Yastık arkasından izlerim|Asla", "Yeni yıl kararı tutar mısın?|Sonuna kadar|Bir ay dayanırım|İlk hafta biter|Karar almam", "Bir günlük sınırsız para?|Alışveriş|Seyahat|Sevdiklerime hediye|Yatırım", "Yılbaşı hediyesi ne zaman açılır?|Tam gece yarısı|Alır almaz|Ertesi sabah|Herkes gidince", "Tatlı seçimi?|Sütlü|Şerbetli|Çikolatalı|Meyve", "2027'de en çok ne istersin?|Sağlık|Para|Aşk|Huzur"]);
const YAZ = ["Gizlice yaptığın ama kimsenin bilmediği bir alışkanlık?", "Kendine bir unvan verecek olsan ne olurdu?", "Hayatında en son neye gereksiz yere sinirlendin?", "Müze açsan içinde ne sergilerdin?", "Çocukken inandığın en saçma şey?", "Bir reklamda oynasan neyin reklamı olurdu?", "Sana bir ada verseler adını ne koyardın?", "Dünyadan tek bir şeyi silebilsen neyi silerdin?", "Hayatının şu anki bölümüne bir film adı ver.", "En son neyi googleladın? (dürüst ol)", "Bir günlüğüne ülkeyi yönetsen çıkaracağın ilk yasa?", "Kimsenin anlamadığı ama sana göre çok lezzetli bir karışım?", "Uzaylılara insanlığı tek cümleyle nasıl anlatırdın?", "En utanç verici küçük anın?", "Bir dükkân açsan ne satardın, adı ne olurdu?", "Görünmez bir arkadaşın olsa adı ne olurdu?", "Yastığının altında bir dilek kâğıdı olsa üstünde ne yazardı?", "En gereksiz yeteneğin?", "Gelecekteki sana iki kelimelik uyarın?", "Bir şarkı seni anlatsa adı ne olurdu?", "Bu gruba anonim bir itirafın olsa ne olurdu?", "Yılbaşında alabileceğin en kötü hediye ne?", "2026'nın özeti olacak bir dizi bölümü adı yaz.", "Gruptaki herkese aynı hediyeyi alacak olsan ne alırdın?", "2027'de kesinlikle yapmayacağın bir şey?", "Cenazende çalınmasını isteyeceğin en alakasız şarkı?", "En saçma sebeple kimden ya da neden korktun?", "Bir icat yapsan hangi gereksiz derdi çözerdi?", "Sana 'dünyanın en iyi ...' ödülü verilse boşlukta ne yazar?", "Birinin yanında söylememen gereken ama söylediğin şey?", "Uydurduğun en yaratıcı bahane?", "Hayvanlar konuşsa ilk hangisini sustururdun?", "Sosyal medyada paylaşıp sonra sildiğin şey neydi?", "Gece uyumadan önce kafanda kurduğun senaryo?", "Kendi hayatının reklam sloganı ne olurdu?", "2027 için kendine koyacağın en gerçekçi hedef?", "Bu gece masada en çok kimden şüphelenirsin ve neden?", "Hayatında bir kere daha yaşamak istediğin saçma an?"];
function fresh(r, key, list) {
  const used = r.usedKeys || (r.usedKeys = new Set());
  let left = list.map((_, i) => i).filter(i => !used.has(key + i));
  if (!left.length) left = list.map((_, i) => i);
  const i = left[crypto.randomInt(left.length)];
  used.add(key + i);
  return list[i];
}
function karneOf(r) {
  return r.karne || (r.karne = { names: new Map(), stars: new Map(), know: new Map(), match: new Map() });
}
function tally(map, key, ok) {
  const t = map.get(key) || { ok: 0, n: 0 };
  t.n++; if (ok) t.ok++;
  map.set(key, t);
}
// Karne satırları: [başlık, değer]
function karne(r) {
  const k = r.karne;
  if (!k) return null;
  const name = id => k.names.get(id) || '?';
  const pct = t => Math.round(100 * t.ok / t.n);
  const lines = [];
  const bySubject = new Map(), totals = new Map();
  for (const [key, t] of k.know) {
    const [guesser, subject] = key.split('>');
    const best = bySubject.get(subject);
    if (t.ok && (!best || pct(t) > best.p)) bySubject.set(subject, { p: pct(t), who: [name(guesser)] });
    else if (best && t.ok && pct(t) === best.p) best.who.push(name(guesser));
    const sum = totals.get(subject) || { ok: 0, n: 0 };
    sum.ok += t.ok; sum.n += t.n; totals.set(subject, sum);
  }
  for (const [subject, b] of bySubject) lines.push([`🏅 ${name(subject)} için en iyi tanıyan`, `${b.who.join(', ')} · %${b.p}`]);
  if (totals.size > 1 && new Set([...totals.values()].map(pct)).size > 1) {
    const [id, t] = [...totals].sort((a, b) => pct(a[1]) - pct(b[1]))[0];
    lines.push(['🕵️ En gizemli kişi', `${name(id)} · %${pct(t)} bilindi`]);
  }
  const pairs = [...k.match].sort((a, b) => pct(b[1]) - pct(a[1]));
  const label = ([key, t]) => `${key.split('+').map(name).join(' & ')} · %${pct(t)}`;
  if (pairs.length) lines.push(['💞 En uyumlu ikili', label(pairs[0])]);
  if (pairs.length > 1 && pct(pairs[0][1]) > pct(pairs[pairs.length - 1][1])) lines.push(['⚡ En zıt ikili', label(pairs[pairs.length - 1])]);
  return lines.length ? lines : null;
}
// Kim Yazdı: sıradaki cevap
function nextAnswer(r) {
  const s = r.party;
  s.at++;
  while (s.at < s.order.length && !r.players.has(s.order[s.at])) s.at++;
  if (s.at >= s.order.length) return ctx.reveal(r);
  s.step = 'vote'; s.votes = new Map();
  timer(r, 25); ctx.push(r);
}
function startMatching(r) {
  const s = r.party;
  s.order = shuffle([...s.texts.keys()]); s.at = -1;
  nextAnswer(r);
}
function authorResult(r) {
  const s = r.party, author = s.order[s.at];
  const add = (pid, n) => s.points.set(pid, (s.points.get(pid) || 0) + n);
  for (const [pid, guess] of s.votes) {
    const ok = guess === author;
    tally(karneOf(r).know, pid + '>' + author, ok);
    if (ok) { add(pid, 100); s.right.set(pid, (s.right.get(pid) || 0) + 1); } else add(author, 50);
  }
  s.step = 'result';
  timer(r, 6); ctx.push(r);
}

/* ---------------- İbre Nerede? ---------------- */
// Anlatıcı gizli hedefi görür ve iki uç arasında bir örnek yazar; diğerleri ibreyi 0-100 arasında koyar.
const IBRE = ["Çakma|Orijinal", "Soğuk|Sıcak", "Berbat yemek|Efsane yemek", "Gereksiz icat|Hayat kurtaran icat", "Kötü film|Başyapıt", "Ucuz|Lüks", "Korkutucu değil|Ödüm koptu", "Sıkıcı meslek|Heyecanlı meslek", "Zararsız yalan|Büyük yalan", "Kimse bilmez|Herkes bilir", "Çocuk işi|Yetişkin işi", "Kötü hediye|Harika hediye", "Sağlıksız|Sağlıklı", "Demode|Moda", "Kolay|Çok zor", "Önemsiz sorun|Dünyanın sonu", "Romantik değil|Aşırı romantik", "Sessiz|Gürültülü", "Kokusu berbat|Mis kokulu", "Tembel işi|Çalışkan işi", "Güvenilmez|Güvenilir", "Havalı değil|Çok havalı", "Küçük|Devasa", "Yavaş|Hızlı", "Abartılmış|Hak ettiği değeri görmemiş", "Kışlık|Yazlık", "Sinir bozucu|Huzur verici", "Unutulur|Ömür boyu hatırlanır", "Evde yapılır|Uzmana gidilir", "Sevilmeyen şarkı|Herkesin ezberindeki şarkı", "Gereksiz harcama|Akıllıca yatırım", "Kimse istemez|Herkes ister", "Zararsız|Tehlikeli", "İlk buluşmada söylenmez|İlk buluşmada söylenir", "Modası geçmiş şarkı|Ölümsüz şarkı", "Kötü koku|Güzel koku", "Basit yemek|Gösterişli yemek", "Sıradan hobi|Tuhaf hobi", "Az stresli|Çok stresli", "Kötü yılbaşı hediyesi|Rüya yılbaşı hediyesi", "Affedilir|Asla affedilmez", "Ucuz eğlence|Pahalı eğlence"];
const ibrePoints = d => d <= 4 ? 90 : d <= 10 ? 70 : d <= 18 ? 45 : d <= 28 ? 25 : 0;
function startIbreGuess(r) {
  r.party.step = 'guess';
  timer(r, 40); ctx.push(r);
}

/* ---------------- Ortak ---------------- */
// r.q ve oyun durumunu kurar; ilk süreyi sunucunun genel zamanlayıcısı başlatır.
function start(r, game) {
  if (r.round === 1) r.karne = null;
  if (game === 'tanima' || game === 'uyum' || game === 'kimyazdi') {
    const k = karneOf(r);
    for (const p of r.players.values()) k.names.set(p.id, p.name);
  }
  if (game === 'ibre') {
    // Herkes sırayla anlatıcı olur.
    const k = karneOf(r), givers = k.givers || (k.givers = new Map());
    const giver = shuffle(online(r)).sort((a, b) => (givers.get(a.id) || 0) - (givers.get(b.id) || 0))[0] || [...r.players.values()][0];
    givers.set(giver.id, (givers.get(giver.id) || 0) + 1);
    const [left, right] = fresh(r, 'ib', IBRE).split('|');
    r.party = { game, step: 'clue', giver: giver.id, left, right, target: 3 + crypto.randomInt(95), clue: '', guesses: new Map() };
    r.q = { t: `${left} ↔ ${right}`, c: 'İbre Nerede?' };
    return;
  }
  if (game === 'tanima') {
    // Herkes sırayla yıldız olur: en az yıldız olmuş oyuncu seçilir.
    const k = karneOf(r), people = shuffle(online(r));
    const star = people.sort((a, b) => (k.stars.get(a.id) || 0) - (k.stars.get(b.id) || 0))[0] || [...r.players.values()][0];
    k.stars.set(star.id, (k.stars.get(star.id) || 0) + 1);
    const [t, ...o] = fresh(r, 'tn', TANIMA);
    r.party = { game, step: 'pick', star: star.id, t, o, picks: new Map() };
    r.q = { t, c: 'Beni Ne Kadar Tanıyorsun?' };
    return;
  }
  if (game === 'uyum') {
    const [t, ...o] = fresh(r, 'uy', UYUM);
    r.party = { game, step: 'pick', t, o, picks: new Map() };
    r.q = { t, c: 'İkili Uyum' };
    return;
  }
  if (game === 'kimyazdi') {
    const t = fresh(r, 'ky', YAZ);
    r.party = { game, step: 'write', t, texts: new Map(), points: new Map(), right: new Map(), votes: new Map(), at: -1, order: [] };
    r.q = { t, c: 'Kim Yazdı?' };
    return;
  }
  if (game === 'ansiklopedi') {
    const used = r.usedKeys || new Set();
    const fresh = RARE.filter(x => !used.has('sa:' + x[0]));
    const list = fresh.length ? fresh : RARE;
    const [word, real] = list[crypto.randomInt(list.length)];
    used.add('sa:' + word);
    r.party = { game, step: 'write', word: word.toLocaleUpperCase('tr-TR'), real, fakes: new Map(), votes: new Map(), cards: [] };
    r.q = { t: r.party.word, c: 'Sahte Ansiklopedi' };
  } else if (game === 'bomba') {
    const order = shuffle([...r.players.values()].filter(p => !p.bot).map(p => p.id));
    if (!r.mix) r.cfg.rounds = Math.min(r.cfg.rounds || 3, 3);
    r.party = { game, order, at: 0, turn: 1, syl: '', lives: new Map(order.map(id => [id, LIVES])), words: new Map(), used: new Set(), outAt: new Map(), last: null, news: '' };
    newSyllable(r.party);
    r.q = { t: 'İçinde bu hece geçen bir kelime yaz', c: 'Kelime Bombası' };
  } else if (game === 'ikiharf') {
    const letters = shuffle([...PAIR_LETTERS]).slice(0, 2);
    r.party = { game, step: 'write', letter: letters.join(' + '), letters: letters.map(fold), answers: new Map(), ready: new Set(), objections: new Map() };
    r.q = { t: `Harfler: ${r.party.letter}`, c: 'İki Harf Bir Ünlü' };
  } else if (game === 'isimsehir') {
    r.usedLetters = r.usedLetters && r.usedLetters.size < LETTERS.length ? r.usedLetters : new Set();
    const left = [...LETTERS].filter(c => !r.usedLetters.has(c));
    const letter = left[crypto.randomInt(left.length)];
    r.usedLetters.add(letter);
    r.party = { game, step: 'write', letter, answers: new Map(), ready: new Set(), objections: new Map() };
    r.q = { t: `Harf: ${letter}`, c: 'İsim Şehir' };
  } else if (game === 'haritabul') {
    const target = newTarget(r);
    r.party = { game, step: 'pin', ...target, pins: new Map() };
    r.q = { t: `${target.name} nerede?`, c: target.cat };
  } else {
    r.party = { game, step: 'write', texts: new Map(), points: new Map(), right: new Map(), at: -1, order: [] };
    r.q = game === 'ikiyanlis' ? { t: 'İki yanlış, bir doğru yaz', c: 'İki Yanlış Bir Doğru' } : { t: 'İki doğru, bir yalan yaz', c: 'İki Doğru Bir Yalan' };
  }
}
// Süre dolunca: ara aşamaya geçildiyse true (tur henüz bitmedi).
function timeUp(r) {
  const s = r.party;
  if (!s) return false;
  if (s.game === 'ibre') {
    if (s.step === 'clue' && s.clue) { startIbreGuess(r); return true; }
    return false;
  }
  if (s.game === 'kimyazdi') {
    if (s.step === 'write') { if (s.texts.size < 2) return false; startMatching(r); return true; }
    if (s.step === 'vote') { authorResult(r); return true; }
    nextAnswer(r); return true;
  }
  if (s.game === 'bomba') return explode(r);
  if (s.game === 'ansiklopedi' && s.step === 'write' && s.fakes.size) { startGuessing(r); return true; }
  if ((s.game === 'isimsehir' || s.game === 'ikiharf') && s.step === 'write') { startReview(r); return true; }
  if (s.game === 'ikidogru' || s.game === 'ikiyanlis') {
    if (s.step === 'write') { if (!s.texts.size) return false; startVoting(r); return true; }
    if (s.step === 'vote') { showResult(r); return true; }
    nextWriter(r); return true;
  }
  return false;
}
function score(r, rows) {
  const s = r.party;
  const row = (p, v, pts) => { ctx.givePoints(r, p, pts); rows.push({ n: p.name, av: p.av, v, pts }); };
  if (s.game === 'ibre') {
    const dist = id => Math.abs(s.guesses.get(id) - s.target);
    const best = Math.min(...[...s.guesses.keys()].map(dist));
    let total = 0, count = 0;
    for (const p of r.players.values()) {
      if (p.id === s.giver || p.bot) continue;
      if (!s.guesses.has(p.id)) { row(p, 'Tahmin etmedi', 0); continue; }
      const d = dist(p.id), base = ibrePoints(d), pts = base + (d === best && base ? 10 : 0);
      total += base; count++;
      row(p, `${d === best ? '🏆 En yakın · ' : ''}${d} birim uzakta`, pts);
    }
    const giver = r.players.get(s.giver);
    if (giver) row(giver, '🎙️ Anlatıcı', count ? Math.round(total / count) : 0);
    return { revVal: null, revExtra: s.clue ? 'Yakınlığa göre 25-90 puan, en yakına +10. Anlatıcı tahminlerin ortalamasını alır.' : 'Anlatıcı ipucu yazmadı.' };
  }
  if (s.game === 'tanima') {
    const real = s.picks.get(s.star), k = karneOf(r);
    let known = 0;
    for (const p of r.players.values()) {
      if (p.id === s.star || p.bot) continue;
      const guess = s.picks.get(p.id), ok = real !== undefined && guess === real;
      if (real !== undefined && guess !== undefined) tally(k.know, p.id + '>' + s.star, ok);
      if (ok) known++;
      row(p, ok ? '✅ Bildi' : guess === undefined ? 'Cevap vermedi' : '❌ Bilemedi', ok ? 100 : 0);
    }
    const star = r.players.get(s.star);
    const guessers = [...r.players.values()].filter(p => !p.bot && p.id !== s.star).length;
    if (star) row(star, `⭐ ${known} kişi tanıdı`, Math.round(100 * known / Math.max(1, guessers)));
    return { revVal: real === undefined ? null : s.o[real], revExtra: real === undefined ? 'Yıldız cevap vermedi, bu turda puan yok.' : 'Bilen 100 puan; yıldız, onu bilenlerin oranı kadar puan alır.' };
  }
  if (s.game === 'uyum') {
    const k = karneOf(r), ids = [...s.picks.keys()];
    ids.forEach((a, i) => ids.slice(i + 1).forEach(b => tally(k.match, [a, b].sort().join('+'), s.picks.get(a) === s.picks.get(b))));
    for (const p of r.players.values()) {
      if (p.bot) continue;
      const mine = s.picks.get(p.id);
      const same = mine === undefined ? 0 : ids.filter(id => id !== p.id && s.picks.get(id) === mine).length;
      const others = [...r.players.values()].filter(x => !x.bot).length - 1;
      row(p, mine === undefined ? 'Cevap vermedi' : `${s.o[mine]} · ${same} kişiyle aynı`, Math.round(100 * same / Math.max(1, others)));
    }
    return { revVal: null, revExtra: 'Seninle aynı cevabı verenlerin oranı kadar puan (100 üzerinden).' };
  }
  if (s.game === 'kimyazdi') {
    for (const p of r.players.values()) {
      if (!s.texts.has(p.id) && !s.points.has(p.id)) continue;
      row(p, `${s.right.get(p.id) || 0} yazarı bildi`, s.points.get(p.id) || 0);
    }
    return { revVal: null, revExtra: s.texts.size > 1 ? 'Yazarı bilmek ve yanıltmak puan kazandırır (100 üzerinden).' : 'Yeterli cevap yazılmadı.' };
  }
  if (s.game === 'ansiklopedi') {
    for (const p of r.players.values()) {
      const card = s.cards[s.votes.get(p.id)], right = Boolean(card && card.real);
      let fooled = 0;
      for (const [voter, i] of s.votes) if (voter !== p.id && s.cards[i].by.includes(p.id)) fooled++;
      row(p, `${right ? '✅ Gerçeği buldu' : 'Bulamadı'} · ${fooled} kişiyi kandırdı`, (right ? 100 : 0) + fooled * 50);
    }
    return { revVal: s.word, revExtra: 'Gerçeği bulmak ve arkadaşlarını kandırmak puan kazandırır (100 üzerinden).' };
  }
  if (s.game === 'bomba') {
    const left = alive(r);
    const rank = id => left.includes(id) ? Infinity : s.outAt.get(id) || 0;
    for (const id of [...s.order].sort((a, b) => rank(b) - rank(a))) {
      const p = r.players.get(id);
      if (!p) continue;
      const n = s.words.get(id) || 0, won = left.includes(id);
      row(p, `${won ? '🏆 Hayatta kaldı · ' : ''}${n} kelime`, n * 20 + (won ? 200 : 0));
    }
    return { revVal: null, revExtra: 'Çok kelime bulan ve hayatta kalan daha çok puan alır (100 üzerinden).' };
  }
  if (s.game === 'ikiharf') {
    const key = (pid, i) => { const w = (s.answers.get(pid) || [])[i]; return w && wordOk(s, w) && !rejected(r, pid, i) ? fold(w) : ''; };
    const counts = new Map();
    for (const pid of s.answers.keys()) for (const k of new Set(STAR_CATS.map((_, i) => key(pid, i)))) if (k) counts.set(k, (counts.get(k) || 0) + 1);
    s.table = [];
    for (const p of r.players.values()) {
      const seen = new Set();
      const cells = STAR_CATS.map((_, i) => {
        const w = (s.answers.get(p.id) || [])[i] || '', k = key(p.id, i);
        const pts = k && !seen.has(k) ? (counts.get(k) > 1 ? 16 : 33) * (initials(s, w) ? 2 : 1) : 0;
        seen.add(k);
        return { w, pts };
      });
      s.table.push({ n: p.name, av: p.av, cells });
      row(p, `${cells.filter(c => c.pts).length} ünlü`, Math.min(100, cells.reduce((n, c) => n + c.pts, 0)));
    }
    return { revVal: s.letter, revExtra: 'Benzersiz ünlü 33, ortak 16 puan (tur en fazla 100). Harfler ad ve soyadın baş harfleriyse 2 kat.' };
  }
  if (s.game === 'isimsehir') {
    const valid = (pid, i) => { const w = (s.answers.get(pid) || [])[i]; return w && wordOk(s, w, CATEGORIES[i] === 'İngilizce Kelime') && !rejected(r, pid, i) ? norm(w) : ''; };
    const counts = CATEGORIES.map((_, i) => { const m = new Map(); for (const pid of s.answers.keys()) { const w = valid(pid, i); if (w) m.set(w, (m.get(w) || 0) + 1); } return m; });
    s.table = [];
    for (const p of r.players.values()) {
      const cells = CATEGORIES.map((_, i) => { const w = valid(p.id, i); return { w: (s.answers.get(p.id) || [])[i] || '', pts: w ? (counts[i].get(w) > 1 ? 6 : 13) : 0 }; });
      const pts = Math.min(100, cells.reduce((n, c) => n + c.pts, 0));
      s.table.push({ n: p.name, av: p.av, cells });
      row(p, `${cells.filter(c => c.pts).length}/${CATEGORIES.length} geçerli`, pts);
    }
    return { revVal: s.letter, revExtra: 'Benzersiz cevap 13, ortak cevap 6 puan (tur en fazla 100).' };
  }
  if (s.game === 'haritabul') {
    const shape = shapes[s.key][s.id], mid = center(shape.d), span = s.key === 'tr' ? 700 : 5000;
    for (const p of r.players.values()) {
      const pin = s.pins.get(p.id);
      if (!pin) { row(p, 'İşaretlemedi', 0); continue; }
      const hit = inside(shape.d, pin.at), dist = km(s.key, pin.at, mid);
      const speed = ctx.speedBonus(r, pin, 100);
      const pts = hit ? 300 + speed : Math.max(0, Math.round(250 * (1 - dist / span)));
      row(p, hit ? '🎯 Tam isabet' : `${dist.toLocaleString('tr-TR')} km uzakta`, pts);
    }
    return { revVal: s.name, revExtra: '' };
  }
  for (const p of r.players.values()) {
    if (!s.points.has(p.id) && !s.texts.has(p.id)) continue;
    row(p, `${s.right.get(p.id) || 0} ${s.game === 'ikiyanlis' ? 'doğru buldu' : 'yalan yakaladı'}`, s.points.get(p.id) || 0);
  }
  return { revVal: null, revExtra: s.texts.size ? (s.game === 'ikiyanlis' ? 'Doğruyu' : 'Yalanı') + ' bulmak ve kandırmak puan kazandırır (100 üzerinden).' : 'Kimse cümle yazmadı.' };
}
function view(r, p) {
  const s = r.party, reveal = r.phase === 'reveal';
  const who = id => (r.players.get(id) || {}).name;
  if (s.game === 'ibre') {
    const giver = r.players.get(s.giver), mine = s.giver === p.id;
    return {
      game: s.game, step: reveal ? 'reveal' : s.step, left: s.left, right: s.right, clue: s.clue,
      giver: giver ? { n: giver.name, av: giver.av, me: mine } : null,
      target: reveal || mine ? s.target : null,
      mine: s.guesses.has(p.id) ? s.guesses.get(p.id) : null, count: s.guesses.size,
      marks: reveal ? [...s.guesses].map(([id, v]) => ({ v, n: who(id) || '' })) : null
    };
  }
  if (s.game === 'tanima' || s.game === 'uyum') {
    const star = s.star && r.players.get(s.star);
    return {
      game: s.game, step: reveal ? 'reveal' : 'pick', t: s.t, o: s.o,
      star: star ? { n: star.name, av: star.av, me: star.id === p.id } : null,
      mine: s.picks.has(p.id) ? s.picks.get(p.id) : null, count: s.picks.size,
      real: reveal && s.star ? (s.picks.has(s.star) ? s.picks.get(s.star) : null) : null,
      by: reveal ? s.o.map((_, i) => [...s.picks].filter(([id, v]) => v === i && id !== s.star).map(([id]) => who(id)).filter(Boolean)) : null,
      karne: reveal ? karne(r) : null
    };
  }
  if (s.game === 'kimyazdi') {
    const author = s.order[s.at], done = s.step === 'result';
    return {
      game: s.game, step: reveal ? 'reveal' : s.step, t: s.t, mine: s.texts.get(p.id) || '', sentCount: s.texts.size,
      text: author ? s.texts.get(author) : '', own: author === p.id, index: s.at + 1, total: s.order.length,
      people: s.step === 'vote' ? s.order.filter(id => id !== p.id && r.players.has(id)).map(id => ({ id, n: who(id), av: r.players.get(id).av })) : null,
      vote: s.votes.get(p.id) || null, voteCount: s.votes.size,
      author: done ? who(author) : null,
      right: done ? [...s.votes].filter(([, v]) => v === author).map(([id]) => who(id)).filter(Boolean) : null,
      karne: reveal ? karne(r) : null
    };
  }
  if (s.game === 'ansiklopedi') {
    const name = id => (r.players.get(id) || {}).name;
    return {
      game: s.game, step: reveal ? 'reveal' : s.step, word: s.word, real: reveal ? s.real : null,
      mine: s.fakes.get(p.id) || '', sentCount: s.fakes.size,
      vote: s.votes.has(p.id) ? s.votes.get(p.id) : null, voteCount: s.votes.size,
      cards: s.step === 'vote' || reveal ? s.cards.map((c, i) => ({
        t: c.t, own: c.by.includes(p.id), real: reveal ? c.real : null,
        by: reveal ? c.by.map(name).filter(Boolean) : null,
        voters: reveal ? [...s.votes].filter(([, v]) => v === i).map(([id]) => name(id)).filter(Boolean) : null
      })) : null
    };
  }
  if (s.game === 'bomba') {
    const id = s.order[s.at], cur = r.players.get(id), last = s.last;
    return {
      game: s.game, step: reveal ? 'reveal' : 'play', syl: s.syl.toLocaleUpperCase('tr-TR'), turn: s.turn, news: s.news,
      current: cur ? { n: cur.name, av: cur.av, me: id === p.id } : null,
      players: s.order.map(x => r.players.get(x)).filter(Boolean).map(x => ({ n: x.name, av: x.av, lives: s.lives.get(x.id), turn: x.id === id })),
      last: last ? { n: last.n, word: last.word, me: last.pid === p.id, votes: last.votes.size, mine: last.votes.has(p.id) } : null
    };
  }
  if (s.game === 'isimsehir' || s.game === 'ikiharf') {
    const cats = catsOf(s);
    return {
      game: s.game, step: reveal ? 'reveal' : s.step, letter: s.letter, cats,
      mine: s.answers.get(p.id) || [], ready: s.ready.has(p.id), readyCount: s.ready.size,
      review: s.step === 'review' && !reveal ? [...r.players.values()].map(x => ({
        id: x.id, n: x.name, av: x.av, me: x.id === p.id,
        cells: cats.map((_, i) => {
          const w = (s.answers.get(x.id) || [])[i] || '', votes = s.objections.get(objectKey(x.id, i));
          return { w, bad: !w || !wordOk(s, w, cats[i] === 'İngilizce Kelime'), votes: votes ? votes.size : 0, mine: Boolean(votes && votes.has(p.id)), out: rejected(r, x.id, i) };
        })
      })) : null,
      table: reveal ? s.table : null
    };
  }
  if (s.game === 'haritabul') {
    const pin = s.pins.get(p.id);
    return {
      game: s.game, map: s.key, name: s.name, pin: pin ? pin.at : null, count: s.pins.size,
      target: reveal ? s.id : null,
      pins: reveal ? [...s.pins].map(([id, x]) => { const who = r.players.get(id); return { at: x.at, n: who ? who.name : '', av: who ? who.av : '📍' }; }) : null
    };
  }
  const writer = s.order[s.at], w = writer && r.players.get(writer);
  return {
    game: s.game, step: reveal ? 'reveal' : s.step, sent: s.texts.has(p.id), mine: s.texts.get(p.id) || null, sentCount: s.texts.size,
    writer: w ? { n: w.name, av: w.av, me: writer === p.id } : null, index: s.at + 1, total: s.order.length,
    cards: !reveal && (s.step === 'vote' || s.step === 'result') ? s.cards.map((c, i) => ({
      t: c.t, lie: s.step === 'result' ? c.lie : null,
      voters: s.step === 'result' ? [...s.votes].filter(([, v]) => v === i).map(([id]) => (r.players.get(id) || {}).name).filter(Boolean) : null
    })) : null,
    vote: s.votes && s.votes.has(p.id) ? s.votes.get(p.id) : null, voteCount: s.votes ? s.votes.size : 0
  };
}

function socket(s, me) {
  const on = (event, games, fn) => s.on(event, value => {
    const [r, p] = me(s);
    if (!r || r.paused || r.phase !== 'question' || !r.party || r.party.game !== r.game || ![].concat(games).includes(r.game)) return;
    fn(r, p, r.party, value);
  });
  on('ib:clue', 'ibre', (r, p, st, v) => {
    if (st.step !== 'clue' || st.giver !== p.id) return;
    const text = clean(v, 60);
    if (text.length < 2) return s.emit('toast', 'Bir ipucu yaz.');
    if (/\d|yüzde|%/i.test(text)) return s.emit('toast', 'İpucunda sayı kullanamazsın.');
    st.clue = text; startIbreGuess(r);
  });
  on('ib:guess', 'ibre', (r, p, st, v) => {
    if (st.step !== 'guess' || st.giver === p.id || st.guesses.has(p.id) || !Number.isInteger(v) || v < 0 || v > 100) return;
    st.guesses.set(p.id, v);
    if (online(r).filter(x => x.id !== st.giver).every(x => st.guesses.has(x.id))) ctx.reveal(r); else ctx.push(r);
  });
  on('tn:pick', ['tanima', 'uyum'], (r, p, st, i) => {
    if (st.picks.has(p.id) || !Number.isInteger(i) || i < 0 || i >= st.o.length) return;
    st.picks.set(p.id, i);
    if (online(r).every(x => st.picks.has(x.id))) ctx.reveal(r); else ctx.push(r);
  });
  on('ky:write', 'kimyazdi', (r, p, st, v) => {
    if (st.step !== 'write') return;
    const text = clean(v, 90);
    if (text.length < 2) return s.emit('toast', 'Bir şeyler yaz.');
    st.texts.set(p.id, text);
    if (online(r).every(x => st.texts.has(x.id)) && st.texts.size > 1) startMatching(r); else ctx.push(r);
  });
  on('ky:vote', 'kimyazdi', (r, p, st, id) => {
    const author = st.order[st.at];
    if (st.step !== 'vote' || p.id === author || st.votes.has(p.id) || id === p.id || !st.texts.has(id)) return;
    st.votes.set(p.id, id);
    if (online(r).filter(x => x.id !== author).every(x => st.votes.has(x.id))) authorResult(r); else ctx.push(r);
  });
  on('is:save', ['isimsehir', 'ikiharf'], (r, p, st, v) => {
    if (st.step !== 'write' || !Array.isArray(v) || st.ready.has(p.id)) return;
    st.answers.set(p.id, catsOf(st).map((_, i) => clean(v[i], 40)));
  });
  on('is:ready', ['isimsehir', 'ikiharf'], (r, p, st) => {
    st.ready.add(p.id);
    if (online(r).every(x => st.ready.has(x.id))) { if (st.step === 'write') return startReview(r); return ctx.reveal(r); }
    ctx.push(r);
  });
  on('is:object', ['isimsehir', 'ikiharf'], (r, p, st, v) => {
    if (st.step !== 'review' || !v || !r.players.has(v.id) || v.id === p.id || !Number.isInteger(v.i) || v.i < 0 || v.i >= catsOf(st).length) return;
    const k = objectKey(v.id, v.i), votes = st.objections.get(k) || new Set();
    if (votes.has(p.id)) votes.delete(p.id); else votes.add(p.id);
    st.objections.set(k, votes); ctx.push(r);
  });
  on('sa:write', 'ansiklopedi', (r, p, st, v) => {
    if (st.step !== 'write') return;
    const text = clean(v, 120);
    if (text.length < 3) return s.emit('toast', 'Bir tanım yaz.');
    if (norm(text) === norm(st.real)) return s.emit('toast', 'Gerçek tanımı bildin! Kandırmak için başka bir şey yaz.');
    st.fakes.set(p.id, text);
    if (online(r).every(x => st.fakes.has(x.id))) startGuessing(r); else ctx.push(r);
  });
  on('sa:vote', 'ansiklopedi', (r, p, st, i) => {
    if (st.step !== 'vote' || st.votes.has(p.id) || !Number.isInteger(i) || !st.cards[i] || st.cards[i].by.includes(p.id)) return;
    st.votes.set(p.id, i);
    if (online(r).every(x => st.votes.has(x.id))) ctx.reveal(r); else ctx.push(r);
  });
  on('bm:word', 'bomba', (r, p, st, v) => {
    if (st.order[st.at] !== p.id || !(st.lives.get(p.id) > 0)) return;
    const raw = clean(v, 30), word = norm(raw), error = bombError(st, word, raw);
    if (error) return s.emit('toast', error);
    st.used.add(word); st.words.set(p.id, (st.words.get(p.id) || 0) + 1);
    st.last = { pid: p.id, n: p.name, word: raw.toLocaleUpperCase('tr-TR'), votes: new Set() };
    st.news = '';
    const left = Math.ceil((r.deadline - Date.now()) / 1000);
    nextTurn(r); newSyllable(st); timer(r, Math.max(7, left)); ctx.push(r);
  });
  on('bm:veto', 'bomba', (r, p, st) => {
    const last = st.last;
    if (!last || last.pid === p.id || !st.order.includes(p.id)) return;
    last.votes.add(p.id);
    const others = online(r).filter(x => x.id !== last.pid && st.order.includes(x.id)).length;
    if (last.votes.size > others / 2 && st.lives.get(last.pid) > 0) {
      loseLife(st, last.pid);
      st.words.set(last.pid, st.words.get(last.pid) - 1);
      st.news = `🚫 “${last.word}” reddedildi, ${last.n} can kaybetti.`;
      st.last = null;
      if (over(r)) return ctx.reveal(r);
      if (st.order[st.at] === last.pid && !st.lives.get(last.pid)) nextTurn(r);
    }
    ctx.push(r);
  });
  on('hb:pin', 'haritabul', (r, p, st, v) => {
    if (st.pins.has(p.id) || !Array.isArray(v) || v.length !== 2 || !v.every(Number.isFinite)) return;
    st.pins.set(p.id, { at: v, t: Date.now() });
    if (online(r).every(x => st.pins.has(x.id))) ctx.reveal(r); else ctx.push(r);
  });
  on('id:write', ['ikidogru', 'ikiyanlis'], (r, p, st, v) => {
    if (st.step !== 'write' || !Array.isArray(v)) return;
    const texts = [0, 1, 2].map(i => clean(v[i], 90));
    if (texts.some(t => t.length < 2)) return s.emit('toast', 'Üç cümleyi de doldur.');
    st.texts.set(p.id, texts);
    if (online(r).length > 1 && online(r).every(x => st.texts.has(x.id))) startVoting(r); else ctx.push(r);
  });
  on('id:vote', ['ikidogru', 'ikiyanlis'], (r, p, st, i) => {
    if (st.step !== 'vote' || p.id === st.order[st.at] || st.votes.has(p.id) || ![0, 1, 2].includes(i)) return;
    st.votes.set(p.id, i);
    if (voters(r).every(x => st.votes.has(x.id))) showResult(r); else ctx.push(r);
  });
}

let extraCache;
function serve(req, res, urlPath) {
  if (urlPath !== '/route-map/extra.json') return false;
  extraCache = extraCache || zlib.gzipSync(JSON.stringify(extra), { level: 9 });
  const gz = /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ...(gz ? { 'Content-Encoding': 'gzip' } : {}) });
  res.end(gz ? extraCache : JSON.stringify(extra));
  return true;
}

module.exports = { karne, IDS, SEC, MAP_CATS, init, has, start, arm, timeUp, score, view, socket, serve };
