// Sanatçı|tür|şarkılar. Yalnızca metaveri; ses önizlemeden alınır.
module.exports = `Tarkan|pop|Şımarık,Kuzu Kuzu,Hüp,Yolla,Dilli Düdük,Kedi Gibi
Sezen Aksu|pop|Gülümse,Firuze,Hadi Bakalım,Kaçak,Geri Dön,Belalım
Barış Manço|rock|Dönence,Domates Biber Patlıcan,Alla Beni Pulla Beni,Arkadaşım Eşek,Unutamadım,Hal Hal
MFÖ|rock|Ali Desidero,Peki Peki Anladık,Mazeretim Var Asabiyim Ben,Bu Sabah Yağmur Var İstanbul'da
maNga|rock|Dünyanın Sonuna Doğmuşum,Bir Kadın Çizeceksin,Cevapsız Sorular,We Could Be The Same
Teoman|rock|Paramparça,İstanbul'da Sonbahar,Rüzgar Gülü,Papatya,Gönülçelen
Athena|rock|Skalonga,Arsız Gönül,Holigan,Ben Böyleyim
Ceza|rap|Suspus,Holocaust,Fark Var,Neyim Var Ki
Sagopa Kajmer|rap|Galiba,Baytar,366. Gün,Ateşten Gömlek
Ezhel|rap|Geceler,Şehrimin Tadı,İmkansızım,AYA,Felaket
Edis|pop|Benim Ol,Dudak,Çok Çok,Martılar,Yalancı
Simge|pop|Miş Miş,Yankı,Öpücem,Aşkın Olayım,Üzülmedin mi
Sertab Erener|pop|Everyway That I Can,Rengarenk,Olsun,Zor Kadın
Mustafa Sandal|pop|Araba,Jest Oldu,Onun Arabası Var,İsyankar,Aya Benzer
Kenan Doğulu|pop|Tutamıyorum Zamanı,Çakkıdı,Shake It Up Şekerim,Yaparım Bilirsin
Yalın|pop|Zalim,Küçücüğüm,Ellerine Sağlık,Her Şey Sensin
Ajda Pekkan|pop|Bambaşka Biri,Petrol,Palavra Palavra,Yakar Geçerim
Müslüm Gürses|arabesk|Affet,Nilüfer,İtirazım Var,Sensiz Olmaz
Orhan Gencebay|arabesk|Batsın Bu Dünya,Bir Teselli Ver,Hatasız Kul Olmaz,Dil Yarası
İbrahim Tatlıses|arabesk|Mavi Mavi,Haydi Söyle,Tombul Tombul,Yalnızım
Queen|rock|Bohemian Rhapsody,Don't Stop Me Now,We Will Rock You,Another One Bites the Dust,Somebody to Love
The Beatles|rock|Hey Jude,Let It Be,Yesterday,Come Together,Help!
Linkin Park|rock|Numb,In the End,Faint,Crawling
ABBA|pop|Dancing Queen,Mamma Mia,Waterloo,Super Trouper,Gimme! Gimme! Gimme!
Michael Jackson|pop|Beat It,Thriller,Smooth Criminal,Bad
Adele|pop|Hello,Someone Like You,Rolling in the Deep,Skyfall
The Weeknd|pop|Blinding Lights,Starboy,Save Your Tears,The Hills
Dua Lipa|pop|Levitating,Don't Start Now,New Rules,Physical
Ed Sheeran|pop|Shape of You,Perfect,Thinking Out Loud,Photograph
Billie Eilish|pop|bad guy,Ocean Eyes,Lovely,Happier Than Ever
Imagine Dragons|rock|Believer,Thunder,Radioactive,Demons
Bruno Mars|pop|Uptown Funk,Grenade,Just the Way You Are,Locked Out of Heaven
Coldplay|rock|Fix You,Paradise,Clocks
Taylor Swift|pop|Shake It Off,Blank Space,Love Story,Anti-Hero
Harry Styles|pop|Sign of the Times,Adore You
Lady Gaga|pop|Poker Face,Bad Romance,Shallow,Just Dance
Shakira|pop|Hips Don't Lie,Waka Waka,Whenever Wherever
Oasis|rock|Wonderwall,Don't Look Back in Anger,Champagne Supernova
Nirvana|rock|Smells Like Teen Spirit,Come as You Are,Lithium
Eagles|rock|Hotel California,Take It Easy
Guns N’ Roses|rock|Sweet Child O’ Mine,November Rain,Paradise City
AC/DC|rock|Back in Black,Highway to Hell,Thunderstruck
a-ha|pop|Take On Me
Britney Spears|pop|Toxic,Oops!... I Did It Again,...Baby One More Time
OneRepublic|pop|Counting Stars,Apologize,Secrets
Adele|pop|Easy On Me,Set Fire to the Rain,Chasing Pavements
Michael Jackson|pop|Billie Jean,Man in the Mirror,Black or White,Don't Stop 'Til You Get Enough
Lady Gaga|pop|Alejandro,Born This Way,Telephone
Taylor Swift|pop|Cruel Summer,Style,Bad Blood,Lover
Miley Cyrus|pop|Flowers,Wrecking Ball,Party in the U.S.A.
Sabrina Carpenter|pop|Espresso,Please Please Please,Taste
Olivia Rodrigo|pop|drivers license,vampire,deja vu
Harry Styles|pop|Golden,Late Night Talking
Bruno Mars|pop|When I Was Your Man,24K Magic,Treasure
Imagine Dragons|rock|Bad Liar,Whatever It Takes
Coldplay|rock|Hymn for the Weekend,Adventure of a Lifetime,Magic
OneRepublic|pop|Love Runs Out,Good Life
Eagles|rock|Desperado,Life in the Fast Lane
Nirvana|rock|Heart-Shaped Box,About a Girl
Aerosmith|rock|I Don't Want to Miss a Thing,Crazy,Cryin'
Queen|rock|Under Pressure,Radio Ga Ga,I Want to Break Free,Killer Queen
The Beatles|rock|Penny Lane,Yellow Submarine,Here Comes the Sun,Twist and Shout
ABBA|pop|Fernando,Chiquitita,The Winner Takes It All,Take a Chance on Me`.split('\n').flatMap(line => {
  const [artist, genre, songs] = line.split('|');
  return songs.split(',').map(title => [title, artist, genre]);
});
