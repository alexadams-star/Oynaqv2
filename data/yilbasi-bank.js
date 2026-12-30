// Yılbaşı paketi soruları ("Yılbaşı" hazır paketi seçilince sorulur).
const q = (t, o, v) => ({ t, o, v, x: `Doğru cevap: ${o[v]}`, c: 'Yılbaşı' });
const tf = (t, v) => ({ t, v, x: v ? 'Doğru.' : 'Yanlış.', c: 'Yılbaşı' });
const em = (t, x, ...a) => ({ t, x, a: [x.toLocaleLowerCase('tr-TR'), ...a], c: 'Yılbaşı' });
module.exports = {
  quiz: [
    q('Noel Baba efsanesine ilham veren Aziz Nikolaos nerede doğdu?', ['Patara', 'Roma', 'Atina', 'Rovaniemi'], 0),
    q('Yeni yıla ilk giren yerlerden biri hangisidir?', ['Japonya', 'Kiribati', 'Hawaii', 'İzlanda'], 1),
    q('İspanya’da gece yarısı saat vururken ne yenir?', ['12 zeytin', '12 üzüm', '12 fındık', '12 çilek'], 1),
    q('Tombalada en büyük sayı kaçtır?', ['75', '80', '90', '99'], 2),
    q('Bir kar kristalinin genellikle kaç kolu olur?', ['4', '5', '6', '8'], 2),
    q('“Jingle Bells” şarkısını kim besteledi?', ['James Pierpont', 'Mozart', 'Irving Berlin', 'Bach'], 0),
    q('New York’ta yeni yıl geri sayımında meydana ne iner?', ['Dev yıldız', 'Işıklı top', 'Çan', 'Kar tanesi'], 1),
    q('Türkiye’de yılbaşında bereket için kapıda ne kırılır?', ['Ceviz', 'Nar', 'Yumurta', 'Testi'], 1),
    q('Kızağı çeken burnu kırmızı geyiğin adı nedir?', ['Rudolph', 'Bambi', 'Sven', 'Comet'], 0)
  ],
  tf: [
    tf('Avustralya’da yılbaşı yaz mevsimine denk gelir.', true), tf('2027 artık yıldır.', false),
    tf('1 Ocak 2027 cuma günüdür.', true), tf('Penguenler doğada Kuzey Kutbu’nda yaşar.', false),
    tf('Japonya’da yılbaşı gecesi soba eriştesi yemek gelenektir.', true), tf('Türkiye miladi takvimi 1926’da kullanmaya başladı.', true),
    tf('Noel Baba karakterini ilk kez bir gazoz şirketi yarattı.', false), tf('Danimarka’da yılbaşında dostların kapısında tabak kırma geleneği vardır.', true)
  ],
  emoji: [
    em('🎅🛷🦌', 'Noel Baba', 'noelbaba'), em('⛄🥕❄️', 'Kardan adam', 'kardanadam'), em('🎄✨🎁', 'Yılbaşı ağacı', 'çam ağacı'),
    em('🎱🔢🏆', 'Tombala'), em('🎫💰🤞', 'Milli Piyango', 'piyango'), em('🕛🎆🥂', 'Yeni yıl', 'yılbaşı', 'gece yarısı'),
    em('🌰🔥🍂', 'Kestane', 'kestane kebap'), em('🦃🍽️🍚', 'Hindi', 'yılbaşı hindisi'), em('🧦🔥🍬', 'Noel çorabı', 'çorap'), em('🧤🧣🌨️', 'Kış', 'kar')
  ],
  wyr: [
    ['Yılbaşında kar yağsın ama elektrik gitsin', 'Elektrik olsun ama hava yaz gibi olsun'],
    ['Piyango çıksın ama kimseye söyleyeme', 'Küçük ikramiye çıksın, herkes bilsin'],
    ['Bütün gece hindiyi sen pişir', 'Bütün bulaşıkları sen yıka'],
    ['Gece 12’de uyuyakal', 'Sabaha kadar akraba sorularını cevapla'],
    ['Herkese hediye al ama sana gelmesin', 'Tek hediye al: bir çift çorap'],
    ['Yeni yıla karaoke yaparak gir', 'Yeni yıla dans ederek gir'],
    ['Tombalada hep çinko yap', 'Bir kez tombala yap, sonra hiç sayı çıkmasın']
  ].map(o => ({ t: 'Hangisini seçersin?', o, x: '', c: 'Yılbaşı' })),
  ml: ['Saat 12 olmadan uyuyakalır?', 'Aldığı hediyeyi başkasına hediye eder?', 'Tombalada sayıyı kaçırır?', 'Piyango çıkarsa ortadan kaybolur?',
    'Yeni yıl kararını ilk gün bozar?', 'Sofradan en son kalkar?', 'Geri sayımda yanlış sayar?', 'Gecenin en çok fotoğrafını çeker?',
    'Erken “Tombala!” diye bağırır?'].map(t => ({ t: 'Kim ' + t[0].toLocaleLowerCase('tr-TR') + t.slice(1), x: '', c: 'Yılbaşı' }))
};
