'use strict';
// Katalog düzeltmeleri: sanatçı/şarkı hataları, az bilinen yabancılar ve yerine Türkçe parçalar.
const low = s => String(s).replace(/’/g, "'").trim().toLocaleLowerCase('tr');
const ARTIST = { 'manga':'maNga', 'mor ve ötesi':'mor ve ötesi', 'şebnem ferah':'Şebnem Ferah', 'uzi':'UZI' };
const TITLE = { 'gül pembe':'Gülpembe', '366.gün':'366. Gün' };
const list = s => s.trim().split('\n').flatMap(l => { const [a, t] = l.split('|'); return t.split(';').map(x => [a, x]); });
// Yanlış sanatçıyla yazılmış ya da bozuk kayıtlar
const WRONG = `maNga|Sarı Laleler
Sertab Erener|Zalim
Yüzyüzeyken Konuşuruz|Senden, Benden, Bizden
Pinhani|Dön Bebeğim
Karsu|Jest Oldu;İtirazım Var
Hadise|Aşk Kaç Beden Giyer
Ceza|Neyim Var Ki
Şanışer, Sokrat St|Neyim Var Ki
Bruno Mars|Uptown Funk
Teoman|İstanbul'da
Şebnem Ferah|Bu Aşk;Mayın
Yeni Türkü|Fırtınadayım
Aleyna Tilki|Cevapsız Çınlama
Guns N Roses|Sweet Child O Mine;November Rain;Welcome to the Jungle
Manifest|Intro;Outro;Arıyo (Zeki Arkun Remix);Manifest (Arem & Arman Remix);Zehir (Arem & Arman Remix)`;
const OBSCURE = `Avicii|The Nights
Coldplay|Adventure of a Lifetime;Magic
Nirvana|About a Girl;Lithium
Eagles|Life in the Fast Lane;Take It Easy;Desperado
The Beatles|Penny Lane
OneRepublic|Love Runs Out;Good Life;Secrets;I Ain't Worried
Adele|Chasing Pavements
Harry Styles|Golden;Late Night Talking;Adore You
Sabrina Carpenter|Taste
Imagine Dragons|Bad Liar;Whatever It Takes
Aerosmith|Cryin'
Linkin Park|Crawling;Faint
Oasis|Champagne Supernova
Lady Gaga|Telephone
Taylor Swift|Style;Bad Blood
Bruno Mars|Treasure
Kendrick Lamar|DNA.
Ariana Grande|Into You
Lorde|Green Light;Team
Lizzo|About Damn Time;Good as Hell;Truth Hurts
Nicki Minaj|Super Bass;Starships;Anaconda
Dua Lipa|Houdini;Dance The Night
Bad Bunny|Tití Me Preguntó;Moscow Mule
BLACKPINK|Pink Venom;Kill This Love;How You Like That
BTS|Fake Love
The Killers|Somebody Told Me;Human
Foo Fighters|Best of You;The Pretender
The Cranberries|Linger;Dreams
Amy Winehouse|Valerie
Elton John|Tiny Dancer
Madonna|Hung Up
Metallica|The Unforgiven
Celine Dion|Because You Loved Me
Chappell Roan|Good Luck, Babe!`;
const ADD = `Serdar Ortaç|Karabiberim;Poşet;Dansöz
Yıldız Tilbe|Delikanlım;Vazgeçtim;Çabuk Olalım Aşkım
Levent Yüksel|Med Cezir;Dedikodu;Yeter Ki Onursuz Olmasın Aşk
Kayahan|Odalarda Işıksızım;Yemin Ettim;Bizimkisi Bir Aşk Hikayesi;Gönül Sayfam
Tanju Okan|Kadınım;Hasret;Öyle Sarhoş Olsam Ki
Demet Akalın|Afedersin;Türkan;Çalkala;Giderli Şarkılar
Yaşar|Kumralım;Divane;Birtanem
Murat Dalkılıç|Kasaba;La Fontaine;Bir Güzellik Yap
Yeni Türkü|Olmasa Mektubun;Yağmurun Elleri
Ahmet Kaya|Ağladıkça;Söyle
Sıla|Yoruldum;Acısa da Öldürmez
Haluk Levent|Elfida;Yollarda;Anlasana
Sertab Erener|Sakin Ol;Lal
Teoman|Senden Önce Senden Sonra
mor ve ötesi|Sevda Çiçeği`;
const drop = new Set([...list(WRONG), ...list(OBSCURE)].map(([a, t]) => low(t) + '|' + low(a)));
module.exports = all => {
  const seen = new Set();
  const added = list(ADD).map(([artist, title], i) => ({ id: `m_fix_${i + 1}`, title, artist, lang: 'tr', genres: ['Türkçe Pop', 'Karışık'], year: 0, d: ['easy','medium','hard'][i % 3], pop: 'high' }));
  return [...all, ...added].map(m => {
    const a = String(m.artist).trim(), t = String(m.title).trim();
    return { ...m, artist: ARTIST[low(a)] || a, title: TITLE[low(t)] || t };
  }).filter(m => {
    const k = low(m.title) + '|' + low(m.artist);
    if (drop.has(k) || seen.has(k)) return false;
    seen.add(k); return true;
  });
};
