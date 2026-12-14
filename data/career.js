'use strict';
// "Futbolcunun Kariyer Yolu" içeriği: yalnızca geniş kitlenin tanıdığı futbolcular.
// Kulüpler kronolojik sıradadır; yıllar sezon başlangıcına göre yaklaşık değerlerdir.
// Satır biçimi: Ad | uyruk bayrağı | mevki | cevaplar (virgülle) | Kulüp:başlangıç-bitiş[:k] ... ('k' = kiralık, bitiş boşsa hâlâ oynuyor)
const CLUB_STYLE = {
  'Barcelona': ['FCB', '#a50044'], 'Real Madrid': ['RMA', '#e8e8e8', '#111'], 'Atlético Madrid': ['ATM', '#cb3524'], 'Sevilla': ['SEV', '#d8232a'],
  'Valencia': ['VAL', '#f08a00'], 'Villarreal': ['VIL', '#f6d200', '#111'], 'Real Sociedad': ['RSO', '#0067b1'], 'Deportivo': ['DEP', '#0b4ea2'], 'Mallorca': ['MLL', '#c8102e'],
  'Manchester United': ['MUN', '#da291c'], 'Manchester City': ['MCI', '#6cabdd', '#111'], 'Liverpool': ['LIV', '#c8102e'], 'Chelsea': ['CHE', '#034694'], 'Arsenal': ['ARS', '#ef0107'],
  'Tottenham': ['TOT', '#132257'], 'Everton': ['EVE', '#003399'], 'Newcastle': ['NEW', '#241f20'], 'West Ham': ['WHU', '#7a263a'], 'Southampton': ['SOU', '#d71920'], 'Leicester': ['LEI', '#003090'],
  'Derby County': ['DER', '#111'], 'Blackburn': ['BLB', '#0a5ba8'], 'Fulham': ['FUL', '#111'], 'West Brom': ['WBA', '#122f67'],
  'Bayern Münih': ['FCB', '#dc052d'], 'Borussia Dortmund': ['BVB', '#fde100', '#111'], 'Bayer Leverkusen': ['B04', '#e32219'], 'Schalke': ['S04', '#004d9d'], 'Werder Bremen': ['SVW', '#1d9053'],
  'Hamburg': ['HSV', '#0a3c8a'], 'Wolfsburg': ['WOB', '#65b32e'], 'Köln': ['KOE', '#e3000f'], 'Mönchengladbach': ['BMG', '#111'],
  'PSG': ['PSG', '#004170'], 'Marsilya': ['OM', '#2faee0', '#111'], 'Monaco': ['ASM', '#e50027'], 'Lyon': ['OL', '#0a3a8a'], 'Lille': ['LOSC', '#d2122e'], 'Bordeaux': ['FCGB', '#0c1f4a'],
  'Juventus': ['JUV', '#111'], 'Milan': ['MIL', '#fb090b'], 'Inter': ['INT', '#0068a8'], 'Roma': ['ROM', '#8e1f2f'], 'Napoli': ['NAP', '#12a0d7'], 'Lazio': ['LAZ', '#87d8f7', '#111'],
  'Parma': ['PAR', '#fcd116', '#111'], 'Fiorentina': ['FIO', '#5a2d82'], 'Sampdoria': ['SAM', '#1a5aa6'], 'Bologna': ['BOL', '#1a2f5a'], 'Brescia': ['BRE', '#1b4f9c'],
  'Ajax': ['AJX', '#d2122e'], 'PSV': ['PSV', '#e2001a'], 'Feyenoord': ['FEY', '#e2001a'], 'Benfica': ['BEN', '#e30613'], 'Porto': ['FCP', '#00428c'], 'Sporting': ['SCP', '#00794a'],
  'Galatasaray': ['GS', '#a90432', '#ffb81c'], 'Fenerbahçe': ['FB', '#fcd116', '#0b1f5c'], 'Beşiktaş': ['BJK', '#111'], 'Trabzonspor': ['TS', '#7a1c3b'], 'Başakşehir': ['İBFK', '#f26522'],
  'Antalyaspor': ['ANT', '#d6001c'], 'Konyaspor': ['KON', '#0b7a3b'], 'Sakaryaspor': ['SAK', '#0a8f3c'], 'Bursaspor': ['BUR', '#00923f'],
  'Al Nassr': ['NSR', '#f6c600', '#00346b'], 'Al Hilal': ['HIL', '#0a3a9c'], 'Al-Ittihad': ['ITT', '#fcd116', '#111'], 'Inter Miami': ['MIA', '#f7b5cd', '#111'], 'LA Galaxy': ['LAG', '#00245d'],
  'LAFC': ['LAFC', '#111'], 'New York Red Bulls': ['NYRB', '#e31837'], 'Vissel Kobe': ['KOB', '#8b1a2b'], 'Anzhi': ['ANZ', '#006a4e'], 'Shanghai Shenhua': ['SHS', '#1a4db0'],
  'Santos': ['SAN', '#f2f2f2', '#111'], 'Flamengo': ['FLA', '#c8102e'], 'Palmeiras': ['PAL', '#0a6b3c'], 'Corinthians': ['COR', '#111'], 'São Paulo': ['SPFC', '#e30613'], 'Grêmio': ['GRE', '#0d80bf'],
  'Fluminense': ['FLU', '#7a1f3d'], 'Cruzeiro': ['CRU', '#0b3f9a'], 'Boca Juniors': ['BOC', '#0a3a8a', '#fcd116'], 'River Plate': ['RIV', '#e8e8e8', '#d00'], 'Independiente': ['IND', '#d71920'],
  'Argentinos Juniors': ['ARG', '#d71920'], 'Nacional': ['NAC', '#1a3c9c'], 'Napoli ': ['NAP', '#12a0d7'], 'Dinamo Kiev': ['DKY', '#0a3a8a'], 'Dinamo Zagreb': ['DZG', '#1a4db0'],
  'Genk': ['GNK', '#0a3a8a'], 'Basel': ['BAS', '#d71920'], 'Salzburg': ['RBS', '#e30613'], 'Molde': ['MOL', '#1a4db0'], 'Malmö': ['MFF', '#6cc4ec', '#111'], 'Leeds': ['LEE', '#f2f2f2', '#111'],
  'Spartak Moskova': ['SPM', '#d71920'], 'Metz': ['MET', '#8b1a2b'], 'Auxerre': ['AUX', '#1a4db0'], 'Cannes': ['CAN', '#d71920'], 'Le Mans': ['LMN', '#d71920'], 'Guingamp': ['GUI', '#d71920'],
  'Znicz Pruszków': ['ZNI', '#0a8f3c'], 'Lech Poznań': ['LPO', '#0a3a8a'], 'Corinthians ': ['COR', '#111'], 'Santa Cruz': ['SCR', '#d71920']
};
const FLAG = { ar: '🇦🇷', br: '🇧🇷', pt: '🇵🇹', fr: '🇫🇷', es: '🇪🇸', de: '🇩🇪', it: '🇮🇹', nl: '🇳🇱', gb: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', se: '🇸🇪', tr: '🇹🇷', eg: '🇪🇬', no: '🇳🇴', hr: '🇭🇷', be: '🇧🇪', pl: '🇵🇱', cm: '🇨🇲', ci: '🇨🇮', sn: '🇸🇳', kr: '🇰🇷', uy: '🇺🇾', co: '🇨🇴', ua: '🇺🇦', wls: '🏴󠁧󠁢󠁷󠁬󠁳󠁿' };
const POS = { f: 'Forvet', w: 'Kanat', m: 'Orta saha', d: 'Defans', g: 'Kaleci' };

const RAW = `
Cristiano Ronaldo|pt|f|cristiano ronaldo,ronaldo,cr7|Sporting:2002-2003 Manchester United:2003-2009 Real Madrid:2009-2018 Juventus:2018-2021 Manchester United:2021-2022 Al Nassr:2023-
Lionel Messi|ar|f|lionel messi,messi,leo messi|Barcelona:2004-2021 PSG:2021-2023 Inter Miami:2023-
Neymar|br|f|neymar,neymar jr|Santos:2009-2013 Barcelona:2013-2017 PSG:2017-2023 Al Hilal:2023-2024 Santos:2025-
Erling Haaland|no|f|erling haaland,haaland|Molde:2017-2019 Salzburg:2019-2020 Borussia Dortmund:2020-2022 Manchester City:2022-
Mohamed Salah|eg|w|mohamed salah,salah,muhammed salah|Basel:2012-2014 Chelsea:2014-2016 Fiorentina:2015-2015:k Roma:2015-2017 Liverpool:2017-
Zlatan Ibrahimović|se|f|zlatan ibrahimovic,zlatan,ibrahimovic,ibra|Malmö:1999-2001 Ajax:2001-2004 Juventus:2004-2006 Inter:2006-2009 Barcelona:2009-2010 Milan:2010-2012 PSG:2012-2016 Manchester United:2016-2018 LA Galaxy:2018-2019 Milan:2020-2023
Wayne Rooney|gb|f|wayne rooney,rooney|Everton:2002-2004 Manchester United:2004-2017 Everton:2017-2018
David Beckham|gb|m|david beckham,beckham|Manchester United:1992-2003 Real Madrid:2003-2007 LA Galaxy:2007-2012 Milan:2009-2010:k PSG:2013-2013
Ronaldinho|br|m|ronaldinho,ronaldinho gaucho|Grêmio:1998-2001 PSG:2001-2003 Barcelona:2003-2008 Milan:2008-2011 Flamengo:2011-2012
Zinedine Zidane|fr|m|zinedine zidane,zidane|Cannes:1989-1992 Bordeaux:1992-1996 Juventus:1996-2001 Real Madrid:2001-2006
Diego Maradona|ar|m|diego maradona,maradona|Argentinos Juniors:1976-1981 Boca Juniors:1981-1982 Barcelona:1982-1984 Napoli:1984-1991 Sevilla:1992-1993 Boca Juniors:1995-1997
Thierry Henry|fr|f|thierry henry,henry|Monaco:1994-1999 Juventus:1999-1999 Arsenal:1999-2007 Barcelona:2007-2010 New York Red Bulls:2010-2014
Didier Drogba|ci|f|didier drogba,drogba|Le Mans:1998-2002 Guingamp:2002-2003 Marsilya:2003-2004 Chelsea:2004-2012 Shanghai Shenhua:2012-2012 Galatasaray:2013-2014 Chelsea:2014-2015
Samuel Eto'o|cm|f|samuel etoo,eto'o,etoo,samuel eto'o|Mallorca:2000-2004 Barcelona:2004-2009 Inter:2009-2011 Anzhi:2011-2013 Chelsea:2013-2014 Everton:2014-2014 Sampdoria:2014-2015 Antalyaspor:2015-2016 Konyaspor:2016-2018
Luka Modrić|hr|m|luka modric,modric|Dinamo Zagreb:2003-2008 Tottenham:2008-2012 Real Madrid:2012-2025 Milan:2025-
Kevin De Bruyne|be|m|kevin de bruyne,de bruyne,debruyne|Genk:2008-2012 Chelsea:2012-2014 Wolfsburg:2014-2015 Manchester City:2015-2025 Napoli:2025-
Sergio Ramos|es|d|sergio ramos,ramos|Sevilla:2003-2005 Real Madrid:2005-2021 PSG:2021-2023 Sevilla:2023-2024
Gianluigi Buffon|it|g|gianluigi buffon,buffon|Parma:1995-2001 Juventus:2001-2018 PSG:2018-2019 Juventus:2019-2021 Parma:2021-2023
Robert Lewandowski|pl|f|robert lewandowski,lewandowski|Lech Poznań:2008-2010 Borussia Dortmund:2010-2014 Bayern Münih:2014-2022 Barcelona:2022-
Eden Hazard|be|w|eden hazard,hazard|Lille:2007-2012 Chelsea:2012-2019 Real Madrid:2019-2023
Gareth Bale|gb|w|gareth bale,bale|Southampton:2006-2007 Tottenham:2007-2013 Real Madrid:2013-2022 LAFC:2022-2023
Luis Suárez|uy|f|luis suarez,suarez,luis suárez|Nacional:2005-2006 Ajax:2007-2011 Liverpool:2011-2014 Barcelona:2014-2020 Atlético Madrid:2020-2022 Inter Miami:2024-
Sergio Agüero|ar|f|sergio aguero,aguero,kun aguero|Independiente:2003-2006 Atlético Madrid:2006-2011 Manchester City:2011-2021 Barcelona:2021-2021
Karim Benzema|fr|f|karim benzema,benzema|Lyon:2004-2009 Real Madrid:2009-2023 Al-Ittihad:2023-
Antoine Griezmann|fr|f|antoine griezmann,griezmann|Real Sociedad:2009-2014 Atlético Madrid:2014-2019 Barcelona:2019-2021 Atlético Madrid:2021-
Paul Pogba|fr|m|paul pogba,pogba|Manchester United:2009-2012 Juventus:2012-2016 Manchester United:2016-2022 Juventus:2022-2025
Ronaldo Nazário|br|f|ronaldo nazario,ronaldo,ronaldo luis nazario,r9|Cruzeiro:1993-1994 PSV:1994-1996 Barcelona:1996-1997 Inter:1997-2002 Real Madrid:2002-2007 Milan:2007-2008 Corinthians:2009-2011
Roberto Carlos|br|d|roberto carlos|Palmeiras:1993-1995 Inter:1995-1996 Real Madrid:1996-2007 Fenerbahçe:2007-2009 Corinthians:2010-2010 Anzhi:2011-2012
Andriy Shevchenko|ua|f|andriy shevchenko,shevchenko,sheva,andrei sevcenko|Dinamo Kiev:1994-1999 Milan:1999-2006 Chelsea:2006-2009 Dinamo Kiev:2009-2012
Kaká|br|m|kaka,kaká,ricardo kaka|São Paulo:2001-2003 Milan:2003-2009 Real Madrid:2009-2013 Milan:2013-2014
Andrea Pirlo|it|m|andrea pirlo,pirlo|Brescia:1995-1998 Inter:1998-2001 Milan:2001-2011 Juventus:2011-2015
Cesc Fàbregas|es|m|cesc fabregas,fabregas,fàbregas|Arsenal:2003-2011 Barcelona:2011-2014 Chelsea:2014-2019 Monaco:2019-2022
Mesut Özil|de|m|mesut ozil,ozil,özil,mesut özil|Schalke:2006-2008 Werder Bremen:2008-2010 Real Madrid:2010-2013 Arsenal:2013-2021 Fenerbahçe:2021-2023 Başakşehir:2023-2023
Hakan Çalhanoğlu|tr|m|hakan calhanoglu,calhanoglu,çalhanoğlu,hakan çalhanoğlu|Hamburg:2012-2014 Bayer Leverkusen:2014-2017 Milan:2017-2021 Inter:2021-
Hakan Şükür|tr|f|hakan sukur,şükür,sukur,hakan şükür|Sakaryaspor:1989-1992 Bursaspor:1992-1995 Galatasaray:1995-2000 Inter:2000-2001 Parma:2001-2002 Blackburn:2002-2003 Galatasaray:2003-2008
Lothar Matthäus|de|m|lothar matthaus,matthaus,matthäus,lothar matthäus|Mönchengladbach:1979-1984 Bayern Münih:1984-1988 Inter:1988-1992 Bayern Münih:1992-2000
Roberto Baggio|it|f|roberto baggio,baggio|Fiorentina:1985-1990 Juventus:1990-1995 Milan:1995-1997 Bologna:1997-1998 Inter:1998-2000 Brescia:2000-2004
Dennis Bergkamp|nl|f|dennis bergkamp,bergkamp|Ajax:1986-1993 Inter:1993-1995 Arsenal:1995-2006
Johan Cruyff|nl|f|johan cruyff,cruyff,cruijff|Ajax:1964-1973 Barcelona:1973-1978 Ajax:1981-1983 Feyenoord:1983-1984
Sadio Mané|sn|w|sadio mane,mane,sadio mané|Metz:2011-2012 Salzburg:2012-2014 Southampton:2014-2016 Liverpool:2016-2022 Bayern Münih:2022-2023 Al Nassr:2023-
Son Heung-min|kr|w|son heung-min,son heung min,son|Hamburg:2010-2013 Bayer Leverkusen:2013-2015 Tottenham:2015-2025 LAFC:2025-
Robin van Persie|nl|f|robin van persie,van persie|Feyenoord:2001-2004 Arsenal:2004-2012 Manchester United:2012-2015 Fenerbahçe:2015-2018 Feyenoord:2018-2019
Wesley Sneijder|nl|m|wesley sneijder,sneijder|Ajax:2002-2007 Real Madrid:2007-2009 Inter:2009-2013 Galatasaray:2013-2017 Nice:2017-2018
Lukas Podolski|de|f|lukas podolski,podolski|Köln:2003-2006 Bayern Münih:2006-2009 Köln:2009-2012 Arsenal:2012-2015 Inter:2015-2015:k Galatasaray:2015-2017 Vissel Kobe:2017-2019 Antalyaspor:2020-2021
Mauro Icardi|ar|f|mauro icardi,icardi|Sampdoria:2011-2013 Inter:2013-2019 PSG:2019-2022 Galatasaray:2022-
Radamel Falcao|co|f|radamel falcao,falcao|River Plate:2005-2009 Porto:2009-2011 Atlético Madrid:2011-2013 Monaco:2013-2019 Manchester United:2014-2015:k Chelsea:2015-2016:k Galatasaray:2019-2021
Carlos Tevez|ar|f|carlos tevez,tevez,carlitos tevez|Boca Juniors:2001-2004 Corinthians:2005-2006 West Ham:2006-2007 Manchester United:2007-2009 Manchester City:2009-2013 Juventus:2013-2015 Boca Juniors:2015-2016
Raúl|es|f|raul,raúl,raul gonzalez|Real Madrid:1994-2010 Schalke:2010-2012 Al Sadd:2012-2014
Nicolas Anelka|fr|f|nicolas anelka,anelka|PSG:1995-1997 Arsenal:1997-1999 Real Madrid:1999-2000 PSG:2000-2002 Manchester City:2002-2005 Fenerbahçe:2005-2006 Bolton:2006-2008 Chelsea:2008-2012
Marcelo|br|d|marcelo,marcelo vieira|Fluminense:2005-2007 Real Madrid:2007-2022 Olympiacos:2022-2023 Fluminense:2023-2024
Franz Beckenbauer|de|d|franz beckenbauer,beckenbauer|Bayern Münih:1964-1977 New York Cosmos:1977-1980 Hamburg:1980-1982 New York Cosmos:1983-1983
Sergio Ramos|es|d|sergio ramos,ramos|Sevilla:2003-2005 Real Madrid:2005-2021 PSG:2021-2023 Sevilla:2023-2024 Monterrey:2025-
Luka Modrić|hr|m|luka modric,modric|Tottenham:2008-2012 Real Madrid:2012-
Sadio Mané|sn|w|sadio mane,mane|Southampton:2014-2016 Liverpool:2016-2022 Bayern Münih:2022-2023 Al Nassr:2023-
Kevin De Bruyne|be|m|kevin de bruyne,de bruyne|Chelsea:2013-2014 Wolfsburg:2014-2015 Manchester City:2015-
Harry Kane|gb|f|harry kane,kane|Tottenham:2009-2023 Bayern Münih:2023-
Son Heung-min|kr|w|son heung min,son|Hamburg:2010-2013 Bayer Leverkusen:2013-2015 Tottenham:2015-
Arjen Robben|nl|w|arjen robben,robben|Chelsea:2004-2007 Real Madrid:2007-2009 Bayern Münih:2009-2019
Andrea Pirlo|it|m|andrea pirlo,pirlo|Inter:1998-2001 Milan:2001-2011 Juventus:2011-2015 New York City:2015-2017
`;
function parse() {
  return RAW.trim().split('\n').map(line => {
    const [name, nat, pos, answers, path] = line.split('|');
    const steps = [...path.trim().matchAll(/(?:^|\s)(\D+?):(\d{4})-(\d{4})?(:k)?(?=\s|$)/g)];
    return { id: 'cp-' + name, name, nat: FLAG[nat] || '', natCode: nat, pos: POS[pos], answers: answers.split(','), steps: steps.map(m => { const club = m[1].trim(); const st = CLUB_STYLE[club] || [club.slice(0, 3).toUpperCase(), '#475569']; return { club, from: +m[2], to: m[3] ? +m[3] : null, loan: Boolean(m[4]), abbr: st[0], bg: st[1], fg: st[2] || '#fff' }; }) };
  });
}
const PLAYERS = parse();
module.exports = { PLAYERS, CLUB_STYLE };
