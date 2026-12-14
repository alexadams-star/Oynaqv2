'use strict';
// 3 2 1 …: iki kulüpte de oynamış bir futbolcuyu ilk yazan kazanır.
const career = require('./data/career');
const CODES = { GS: 'Galatasaray', FB: 'Fenerbahçe', BJK: 'Beşiktaş', TS: 'Trabzonspor', RMA: 'Real Madrid', BAR: 'Barcelona', ATM: 'Atlético Madrid', MUN: 'Manchester United', MCI: 'Manchester City', LIV: 'Liverpool', CHE: 'Chelsea', ARS: 'Arsenal', TOT: 'Tottenham', JUV: 'Juventus', INT: 'Inter', MIL: 'Milan', ROM: 'Roma', NAP: 'Napoli', BAY: 'Bayern Münih', BVB: 'Borussia Dortmund', PSG: 'PSG', POR: 'Porto', AJX: 'Ajax' };
const EXTRA = `Wesley Sneijder:AJX,RMA,INT,GS
Didier Drogba:CHE,GS
Mauro Icardi:INT,PSG,GS
Victor Osimhen:NAP,GS
Dries Mertens:NAP,GS
Lucas Torreira:ARS,ATM,GS
Gheorghe Hagi:RMA,BAR,GS
Felipe Melo:JUV,INT,GS
Lukas Podolski:BAY,INT,ARS,GS
Hakim Ziyech:AJX,CHE,GS
Davinson Sánchez:AJX,TOT,GS
Radamel Falcao:POR,ATM,MUN,CHE,GS
Robin van Persie:ARS,MUN,FB
Nani:MUN,FB
Dirk Kuyt:LIV,FB
Nicolas Anelka:PSG,ARS,RMA,LIV,MCI,CHE,JUV,FB
Roberto Carlos:INT,RMA,FB
Edin Džeko:MCI,ROM,INT,FB
Dušan Tadić:AJX,FB
Mesut Özil:RMA,ARS,FB
Pierre van Hooijdonk:FB
Ariel Ortega:FB
Michy Batshuayi:CHE,BVB,BJK,FB,GS
Ryan Babel:AJX,LIV,BJK,GS
Ricardo Quaresma:BAR,POR,INT,CHE,BJK
Guti:RMA,BJK
Pepe:POR,RMA,BJK
Mario Gómez:BAY,BJK
Demba Ba:CHE,BJK
Álvaro Negredo:MCI,BJK
Vincent Aboubakar:POR,BJK
Miralem Pjanić:ROM,JUV,BAR,BJK
Alex Oxlade-Chamberlain:ARS,LIV,BJK
Ciro Immobile:JUV,BVB,BJK
Burak Yılmaz:BJK,FB,TS,GS
Emre Belözoğlu:GS,INT,ATM,FB
Arda Turan:GS,ATM,BAR
Hamit Altıntop:BAY,RMA,GS
Nuri Şahin:BVB,RMA,LIV
İlkay Gündoğan:BVB,MCI,BAR,GS
Volkan Demirel:FB
Selçuk İnan:TS,GS
Cenk Tosun:BJK,FB
Uğurcan Çakır:TS,GS
Abdülkadir Ömür:TS
Alexander Sørloth:TS,ATM
Anthony Nwakaeme:TS
Marek Hamšík:NAP,TS
Andreas Cornelius:TS
Zlatan Ibrahimović:AJX,JUV,INT,BAR,MIL,PSG,MUN
Cristiano Ronaldo:MUN,RMA,JUV
Luís Figo:BAR,RMA,INT
Ronaldo Nazário:BAR,INT,RMA,MIL
Samuel Eto'o:RMA,BAR,INT,CHE
Cesc Fàbregas:ARS,BAR,CHE
Alexis Sánchez:BAR,ARS,MUN,INT
Ángel Di María:RMA,MUN,PSG,JUV
Álvaro Morata:RMA,JUV,CHE,ATM,MIL
Gonzalo Higuaín:RMA,NAP,JUV,MIL,CHE
Luis Suárez:AJX,LIV,BAR,ATM
Romelu Lukaku:CHE,MUN,INT,ROM,NAP
Olivier Giroud:ARS,CHE,MIL
Arjen Robben:CHE,RMA,BAY
Xabi Alonso:LIV,RMA,BAY
Thiago Silva:MIL,PSG,CHE
Andrea Pirlo:INT,MIL,JUV
Clarence Seedorf:AJX,RMA,INT,MIL
David Beckham:MUN,RMA,MIL,PSG
Michael Owen:LIV,RMA,MUN
Carlos Tevez:MUN,MCI,JUV
Fernando Torres:ATM,LIV,CHE,MIL
Robert Lewandowski:BVB,BAY,BAR`;
const fold = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ø/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const CANON = Object.fromEntries(Object.values(CODES).map(n => [fold(n), n]));
Object.assign(CANON, { 'bayern munich': 'Bayern Münih', 'inter milan': 'Inter', 'ac milan': 'Milan', 'paris saint germain': 'PSG', 'tottenham hotspur': 'Tottenham' });
const players = new Map();
function add(name, clubs, alias = []) {
  const k = fold(name), p = players.get(k) || { name, clubs: new Set(), keys: new Set([k, fold(name.split(' ').pop())]) };
  clubs.forEach(c => c && p.clubs.add(c)); alias.forEach(a => p.keys.add(fold(a))); players.set(k, p);
}
for (const line of EXTRA.split('\n')) { const [n, c] = line.split(':'); add(n, c.split(',').map(x => CODES[x])); }
for (const p of career.PLAYERS) add(p.name, p.steps.map(s => CANON[fold(s.club)]), p.answers);
const PAIRS = [];
const clubs = Object.values(CODES);
clubs.forEach((a, i) => clubs.slice(i + 1).forEach(b => {
  const names = [...players.values()].filter(p => p.clubs.has(a) && p.clubs.has(b)).map(p => p.name);
  if (names.length) PAIRS.push({ a, b, names, turk: [a, b].some(x => ['Galatasaray', 'Fenerbahçe', 'Beşiktaş', 'Trabzonspor'].includes(x)) });
}));
function pick(used, rnd) {
  let pool = PAIRS.filter(p => !used.has('321:' + p.a + p.b));
  if (!pool.length) pool = PAIRS;
  const turk = pool.filter(p => p.turk);
  const from = turk.length && rnd(2) ? turk : pool;
  const p = from[rnd(from.length)];
  used.add('321:' + p.a + p.b);
  return p;
}
function check(q, guess) {
  const g = fold(guess);
  const hit = [...players.values()].find(p => p.keys.has(g) && p.clubs.has(q.a) && p.clubs.has(q.b));
  return hit ? hit.name : null;
}
module.exports = { pick, check, PAIRS };
