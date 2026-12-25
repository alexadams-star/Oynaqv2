'use strict';
const RAW = [
  ['Futbolcular', 'easy', 'Lionel Messi, Cristiano Ronaldo, Neymar, Kylian Mbappé, Erling Haaland, Mohamed Salah, Zlatan Ibrahimović, Arda Turan, Hakan Şükür, Burak Yılmaz, Hakan Çalhanoğlu, Arda Güler, Mesut Özil, Wayne Rooney, David Beckham, Ronaldinho, Zinedine Zidane, Diego Maradona'],
  ['Futbolcular', 'medium', 'Pelé, Robert Lewandowski, Luka Modrić, Kevin De Bruyne, Harry Kane, Sergio Ramos, Gianluigi Buffon, Andrés Iniesta, Xavi, Thierry Henry, Didier Drogba, Rüştü Reçber, Emre Belözoğlu, Nihat Kahveci, Cenk Tosun, Hamit Altıntop, Tugay Kerimoğlu'],
  ['Futbolcular', 'hard', 'Roberto Baggio, Johan Cruyff, Franz Beckenbauer, Paolo Maldini, Francesco Totti, Iker Casillas, Lothar Matthäus, Marco van Basten, Dennis Bergkamp'],
  ['Şarkıcılar', 'easy', 'Tarkan, Sezen Aksu, Sertab Erener, Hadise, Ajda Pekkan, Müslüm Gürses, Barış Manço, Ebru Gündeş, Kenan Doğulu, Mustafa Sandal, Gülşen, Demet Akalın, Serdar Ortaç, Murat Boz, Yıldız Tilbe, Michael Jackson, Madonna, Eminem, Beyoncé'],
  ['Şarkıcılar', 'medium', 'Sagopa Kajmer, Ezhel, Mabel Matiz, Aleyna Tilki, Rihanna, Shakira, Adele, Ed Sheeran, Taylor Swift, Justin Bieber, Lady Gaga, Bruno Mars, The Weeknd, Elvis Presley, Freddie Mercury'],
  ['Şarkıcılar', 'hard', 'John Lennon, Bob Marley, Katy Perry, Britney Spears, Celine Dion, Billie Eilish, Dua Lipa, Ariana Grande, Harry Styles, Kanye West, Snoop Dogg, 50 Cent, Jay-Z, Bob Dylan, David Bowie'],
  ['Oyuncular', 'easy', 'Tom Hanks, Leonardo DiCaprio, Brad Pitt, Johnny Depp, Will Smith, Robert Downey Jr., Chris Evans, Scarlett Johansson, Angelina Jolie, Jennifer Lawrence, Keanu Reeves, Morgan Freeman, Jackie Chan, Arnold Schwarzenegger, Tom Cruise, Daniel Radcliffe, Emma Watson, Dwayne Johnson'],
  ['Oyuncular', 'medium', 'Al Pacino, Robert De Niro, Sylvester Stallone, Jason Statham, Ryan Reynolds, Hugh Jackman, Margot Robbie, Kıvanç Tatlıtuğ, Haluk Bilginer, Cem Yılmaz, Şener Şen, Kemal Sunal, Tarık Akan, Türkan Şoray, Hülya Avşar, Tuba Büyüküstün, Kenan İmirzalıoğlu, Beren Saat'],
  ['Oyuncular', 'hard', 'Çağatay Ulusoy, Engin Akyürek, Halit Ergenç, Cüneyt Arkın, Audrey Hepburn, Marilyn Monroe, Charlie Chaplin, Jack Nicholson'],
  ['Tarihî Kişiler', 'easy', 'Mustafa Kemal Atatürk, Albert Einstein, Isaac Newton, Nikola Tesla, Marie Curie, Charles Darwin, Leonardo da Vinci, Napoleon, Stephen Hawking, Mehmed the Conqueror=Fatih Sultan Mehmet|Fatih, Suleiman the Magnificent=Kanuni Sultan Süleyman|Kanuni, İsmet İnönü, Winston Churchill, Abraham Lincoln, Nelson Mandela, Mahatma Gandhi, Thomas Edison, Aziz Sancar'],
  ['Tarihî Kişiler', 'medium', 'Galileo Galilei, Cahit Arf, Piri Reis, Mimar Sinan, Julius Caesar, Cleopatra, Alexander the Great=Büyük İskender|İskender, Martin Luther King Jr., Rumi=Mevlana|Rumi, Yunus Emre, Evliya Çelebi, Avicenna=İbn-i Sina|Ibn Sina, Alexander Graham Bell, Sigmund Freud, Karl Marx, Aristotle=Aristoteles|Aristo, Plato=Eflatun|Platon, Pythagoras, Archimedes'],
  ['Tarihî Kişiler', 'hard', 'Hurrem Sultan=Hürrem Sultan|Hürrem, Abdul Hamid II=II. Abdülhamid|Abdülhamid, Selim I=Yavuz Sultan Selim|Yavuz, Sabiha Gökçen, Nâzım Hikmet, Aziz Nesin'],
  ['Sporcular', 'easy', 'Michael Jordan, LeBron James, Kobe Bryant, Roger Federer, Rafael Nadal, Novak Djokovic, Serena Williams, Usain Bolt, Michael Phelps, Muhammad Ali, Mike Tyson, Lewis Hamilton'],
  ['Sporcular', 'medium', 'Michael Schumacher, Max Verstappen, Tiger Woods, Naim Süleymanoğlu, Halil Mutlu, Stephen Curry'],
  ['Sporcular', 'hard', 'Ayrton Senna, Bruce Lee, Shaquille O\'Neal'],
  ['Yapılar ve Yerler', 'easy', 'Eiffel Tower=Eyfel Kulesi|Eyfel, Statue of Liberty=Özgürlük Heykeli, Big Ben, Colosseum=Kolezyum, Taj Mahal=Tac Mahal, Great Wall of China=Çin Seddi, Giza pyramid complex=Gize Piramitleri|Piramit, Hagia Sophia=Ayasofya, Sultan Ahmed Mosque=Sultanahmet Camii|Sultanahmet|Mavi Cami, Galata Tower=Galata Kulesi|Galata, Maiden\'s Tower=Kız Kulesi, Anıtkabir, Cappadocia=Kapadokya, Pamukkale'],
  ['Yapılar ve Yerler', 'medium', 'Topkapı Palace=Topkapı Sarayı|Topkapı, Dolmabahçe Palace=Dolmabahçe Sarayı|Dolmabahçe, Mount Ararat=Ağrı Dağı|Ağrı, Ephesus=Efes, Sümela Monastery=Sümela Manastırı|Sümela, Machu Picchu, Christ the Redeemer (statue)=Kurtarıcı İsa Heykeli, Sydney Opera House=Sidney Opera Binası, Burj Khalifa=Burj Khalifa|Burç Halife, Golden Gate Bridge=Golden Gate Köprüsü, Leaning Tower of Pisa=Pisa Kulesi, Mount Fuji=Fuji Dağı|Fuji, Niagara Falls=Niagara Şelaleleri|Niagara'],
  ['Hayvanlar', 'easy', 'Lion=Aslan, Tiger=Kaplan, African elephant=Fil, Giraffe=Zürafa, Plains zebra=Zebra, Giant panda=Panda, Koala, Red kangaroo=Kanguru, Emperor penguin=Penguen, Polar bear=Kutup ayısı, Bottlenose dolphin=Yunus, Golden eagle=Kartal, Barn owl=Baykuş, Greater flamingo=Flamingo, Indian peafowl=Tavus kuşu|Tavus'],
  ['Hayvanlar', 'medium', 'Panther chameleon=Bukalemun, Cheetah=Çita, Leopard=Leopar|Pars, Gray wolf=Kurt, Red fox=Tilki, European hedgehog=Kirpi, Dromedary=Deve, Gorilla=Goril, Chimpanzee=Şempanze, Hippopotamus=Su aygırı|Hipopotam, White rhinoceros=Gergedan, Nile crocodile=Timsah, Green sea turtle=Deniz kaplumbağası|Kaplumbağa, Red panda=Kırmızı panda, Meerkat=Mirket'],
  ['Oyun ve Animasyon', 'easy', 'Pikachu, Super Mario, Sonic the Hedgehog, SpongeBob SquarePants=SüngerBob, Shrek, Minions=Minyonlar, Elsa (Frozen)=Elsa, Olaf (Frozen)=Olaf, Woody (Toy Story)=Woody, Buzz Lightyear, Doraemon, Hello Kitty'],
  ['Oyun ve Animasyon', 'medium', 'Darth Vader, Yoda, Spider-Man=Örümcek Adam, Batman, Iron Man=Demir Adam, Groot, Donkey Kong, Kirby (character), Crash Bandicoot, Lara Croft'],
  ['Oyun ve Animasyon', 'hard', 'Totoro, WALL-E, Baymax, Optimus Prime, Link (The Legend of Zelda)'],
  ['Spor', 'easy', 'Basketball, Football, Tennis, Formula One, Olympic rings, Volleyball, Swimming, Boxing, Ice hockey, Golf'],
  ['Türkiye Pop Kültürü', 'easy', 'Tarkan, Oğuzhan Koç, Sezen Aksu, Ajda Pekkan, Hadise, Barış Manço, Cem Yılmaz'],
  ['Bilim ve Uzay', 'medium', 'Jupiter, Saturn, Mars, Earth, Moon, Solar System, DNA, Atom, Microscope, Telescope'],
  ['Türk Sineması', 'medium', 'G.O.R.A., A.R.O.G., Vizontele, Ayla, Babam ve Oğlum, Kelebeğin Rüyası, Aile Arasında'],
  ['Oyun ve Animasyon', 'easy', 'Kirby, Luigi, Princess Peach, Angry Birds, Minecraft Creeper'],
  ['Yapılar ve Yerler', 'medium', 'Mount Everest, Niagara Falls'],
  ['Film ve Dizi', 'medium', 'Wednesday Addams, Eleven (Stranger Things), The Mandalorian, Jack Sparrow']
  ,['Şarkıcılar', 'medium', 'Selena Gomez, Miley Cyrus, Sabrina Carpenter, Olivia Rodrigo']
  ,['Film ve Dizi', 'medium', 'Timothée Chalamet, Pedro Pascal, Cillian Murphy, Anne Hathaway, Natalie Portman'],
  ['Futbolcular', 'easy', 'Karim Benzema, Luis Suárez, Paul Pogba, Antoine Griezmann, Eden Hazard, Gareth Bale, Manuel Neuer, Toni Kroos, Virgil van Dijk, Vinícius Júnior, Jude Bellingham, Lamine Yamal, Son Heung-min, Kenan Yıldız'],
  ['Şarkıcılar', 'easy', 'Katy Perry, Britney Spears, Justin Bieber, Dua Lipa, Billie Eilish, Ariana Grande, Selena Gomez, Bruno Mars, Celine Dion, Sertab Erener'],
  ['Oyuncular', 'easy', 'Kıvanç Tatlıtuğ, Kenan İmirzalıoğlu, Hande Erçel, Burak Özçivit, Çağatay Ulusoy, Serenay Sarıkaya, Beren Saat, Haluk Bilginer, Cem Yılmaz, Şahan Gökbakar, Yılmaz Erdoğan, Ata Demirer, Johnny Depp'],
  ['Oyuncular', 'easy', 'Jim Carrey, Rowan Atkinson, Vin Diesel, Bruce Willis, Julia Roberts, Nicole Kidman, Sandra Bullock, Kate Winslet, Gal Gadot, Henry Cavill, Tom Holland, Zendaya, Margot Robbie, Chris Hemsworth, Ryan Gosling'],
  ['Sporcular', 'easy', 'Cristiano Ronaldo, Lionel Messi, Conor McGregor, Zlatan Ibrahimović, Naim Süleymanoğlu, Halil Mutlu, Kobe Bryant, Tiger Woods, Michael Schumacher, Max Verstappen'],
  ['Ünlü İsimler', 'easy', 'Elon Musk, Steve Jobs, Bill Gates, Mark Zuckerberg, Jeff Bezos, Barack Obama, Oprah Winfrey, Orhan Pamuk, Aziz Sancar']
  ,
  // v23: yeni tanınmış kişi, karakter ve hayvanlar (Vikipedi makale başlıklarıyla)
  ['Futbolcular', 'easy', 'Ronaldinho, Zinedine Zidane, Diego Maradona, David Beckham, Son Heung-min, Robin van Persie, Ángel Di María, Raheem Sterling, Phil Foden, Bukayo Saka'],
  ['Futbolcular', 'medium', 'Mauro Icardi, Dries Mertens, Victor Osimhen, Fernando Muslera, Sadio Mané, Paulo Dybala, Florian Wirtz, Jamal Musiala, Declan Rice, Pedri, Merih Demiral, Kenan Yıldız, Ferdi Kadıoğlu, Kerem Aktürkoğlu, Cengiz Ünder'],
  ['Şarkıcılar', 'easy', 'Beyoncé, Eminem, Post Malone, Bad Bunny, Doja Cat, Travis Scott, Lana Del Rey, Shawn Mendes, Charlie Puth, Hande Yener, Mustafa Ceceli, Gökhan Özen'],
  ['Şarkıcılar', 'medium', 'Emre Aydın, Cem Adrian, Haluk Levent, Sibel Can, Ferdi Tayfur, İbrahim Tatlıses, Orhan Gencebay, Zeki Müren, Bülent Ersoy'],
  ['Oyuncular', 'easy', 'Ryan Gosling, Emma Watson, Daniel Radcliffe, Emma Stone, Chris Hemsworth, Chris Pratt, Dwayne Johnson, Robert Pattinson, Tom Cruise, Denzel Washington, Meryl Streep, Jennifer Aniston, Matthew McConaughey, Christian Bale, Joaquin Phoenix, Matt Damon, Ben Affleck, Millie Bobby Brown'],
  ['Oyuncular', 'medium', 'Tuba Büyüküstün, Kerem Bürsin, Engin Altan Düzyatan, Hazal Kaya, Yılmaz Erdoğan, Ata Demirer, Kadir İnanır, Fatma Girik, Hülya Koçyiğit, Adile Naşit, Müjde Ar, Demet Akbağ, Florence Pugh, Anya Taylor-Joy, Jason Momoa'],
  ['Sporcular', 'easy', 'Carlos Alcaraz, Simone Biles, Giannis Antetokounmpo, Luka Dončić, Nikola Jokić, Kevin Durant, Tom Brady, Charles Leclerc, Lando Norris, Fernando Alonso, Sebastian Vettel, Valentino Rossi'],
  ['Sporcular', 'medium', 'Mete Gazoz, Yusuf Dikeç, Kenan Sofuoğlu, Hidayet Türkoğlu, Mehmet Okur, Cedi Osman, Alperen Şengün, Eliud Kipchoge, Magic Johnson, Larry Bird'],
  ['Hayvanlar', 'easy', 'Meerkat=Mirket|Surikat, Red panda=Kırmızı panda, Orangutan, Sloth=Tembel hayvan, Greater flamingo=Flamingo, Indian peafowl=Tavus kuşu|Tavus, Bald eagle=Kartal|Kel kartal, Toucan=Tukan, Walrus=Mors, Capybara=Kapibara, Alpaca=Alpaka, Llama=Lama, Raccoon=Rakun, Orca=Katil balina|Orka, Seahorse=Denizatı, Octopus=Ahtapot'],
  ['Hayvanlar', 'medium', 'Axolotl=Aksolotl|Aksolot, Sea otter=Su samuru, Fennec fox=Çöl tilkisi, Snow leopard=Kar leoparı, Humpback whale=Kambur balina, Great white shark=Beyaz köpekbalığı|Köpekbalığı, Jellyfish=Denizanası, Rhinoceros=Gergedan'],
  ['Oyun ve Animasyon', 'easy', 'Mickey Mouse=Miki Fare|Mickey, Donald Duck=Donald Duck|Donald, Bugs Bunny, Winnie-the-Pooh=Winnie the Pooh|Pooh, Stitch (Lilo & Stitch)=Stitch, Homer Simpson=Homer Simpson|Homer, Bart Simpson=Bart Simpson|Bart, Peppa Pig, Scooby-Doo, Garfield, Snoopy, Pac-Man'],
  ['Oyun ve Animasyon', 'medium', 'Naruto Uzumaki=Naruto, Goku=Goku|Son Goku, Monkey D. Luffy=Luffy, Charizard, Eevee, Yoshi, Bowser, Tom and Jerry'],
  ['Bilim ve Uzay', 'easy', 'Uranus=Uranüs, Neptune=Neptün, Venus=Venüs, Mercury (planet)=Merkür, Sun=Güneş, Milky Way=Samanyolu, International Space Station=Uzay İstasyonu|ISS, Hubble Space Telescope=Hubble Uzay Teleskobu|Hubble, Rainbow=Gökkuşağı, Aurora=Kutup ışığı|Aurora'],
  ['Türk Sineması', 'medium', 'Recep İvedik, Hababam Sınıfı, Organize İşler'],
  ['Türkiye Pop Kültürü', 'easy', 'Acun Ilıcalı, Okan Bayülgen, Müge Anlı'],
  ['Ünlü İsimler', 'easy', 'Kim Kardashian, Kylie Jenner, MrBeast, PewDiePie, Tim Cook, Sundar Pichai, Neil deGrasse Tyson, Malala Yousafzai, Greta Thunberg'],
  ['Film ve Dizi', 'medium', 'Walter White, Sherlock Holmes, Gandalf, Superman, Wonder Woman, Harley Quinn']
];
const items = [];
for (const [c, d, list] of RAW) {
  for (const e of list.split(',')) {
    const [t, a] = e.split('=');
    const title = t.trim();
    if (!title || items.some(x => x.title === title)) continue;
    const name = (a ? a.split('|')[0] : title.replace(/\s*\(.*\)$/, '')).trim();
    const ans = a ? a.split('|').map(x => x.trim()) : [name];
    if (!a) { const w = name.split(' ').pop(); if (name.includes(' ') && w.length >= 4) ans.push(w); }
    items.push({ id: 'px:' + title, title, name, ans, c, d });
  }
}
// Piksel havuzunda tarihî şahsiyetler ve yer/yapı fotoğrafları kullanılmaz; daha tanıdık popüler kültür içeriği tercih edilir.
const BLOCKED_CATEGORIES = new Set(['Tarihî Kişiler', 'Yapılar ve Yerler']);
// Az bilinen kişiler: oyuncuların tanımakta zorlandığı isimler havuza alınmaz.
const LESSER_KNOWN = new Set([
  'Roberto Baggio',
  'Johan Cruyff',
  'Franz Beckenbauer',
  'Paolo Maldini',
  'Lothar Matthäus',
  'Marco van Basten',
  'Dennis Bergkamp',
  'Tugay Kerimoğlu',
  'Hamit Altıntop',
  'Cenk Tosun',
  'Raheem Sterling',
  'Phil Foden',
  'Bukayo Saka',
  'Declan Rice',
  'Florian Wirtz',
  'Jamal Musiala',
  'Pedri',
  'Post Malone',
  'Doja Cat',
  'Travis Scott',
  'Lana Del Rey',
  'Shawn Mendes',
  'Charlie Puth',
  'Bad Bunny',
  'Olivia Rodrigo',
  'Sabrina Carpenter',
  'Bob Dylan',
  'David Bowie',
  'Jay-Z',
  'Cem Adrian',
  'Audrey Hepburn',
  'Jack Nicholson',
  'Florence Pugh',
  'Anya Taylor-Joy',
  'Matthew McConaughey',
  'Joaquin Phoenix',
  'Cillian Murphy',
  'Pedro Pascal',
  'Müjde Ar',
  'Ayrton Senna',
  'Carlos Alcaraz',
  'Simone Biles',
  'Nikola Jokić',
  'Kevin Durant',
  'Tom Brady',
  'Charles Leclerc',
  'Lando Norris',
  'Valentino Rossi',
  'Eliud Kipchoge',
  'Magic Johnson',
  'Larry Bird',
  'Tim Cook',
  'Sundar Pichai',
  'Neil deGrasse Tyson',
  'Malala Yousafzai',
  'PewDiePie',
]);
module.exports = items.filter(item => !BLOCKED_CATEGORIES.has(item.c) && !LESSER_KNOWN.has(item.title));
