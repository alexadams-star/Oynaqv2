// Ek "Hangisi daha büyük?" grupları; karşılaştırma oyunu da aynı veriden beslenir. Değerler yaklaşıktır.
const G = (id, cat, dim, ask, unit, data) => ({ id, cat, dim, ask, unit, approx: true, items: data.split(',').map(s => { const [n, v] = s.split(':'); return [n, '🔹', Number(v)]; }) });
const GROUPS = [
  G('il-alan', 'Coğrafya', 'Yüzölçümü', 'Hangi ilin yüzölçümü daha büyük?', 'km²', 'Konya:40800,Sivas:28200,Ankara:25600,Erzurum:25000,Van:20900,Antalya:20200,İzmir:11900,Bursa:10800,İstanbul:5460,Bartın:2330,Kilis:1410,Yalova:800'),
  G('il-nufus', 'Coğrafya', 'Nüfus (2024)', 'Hangi ilin nüfusu daha fazla?', 'kişi', 'İstanbul:15700000,Ankara:5860000,İzmir:4490000,Bursa:3240000,Antalya:2720000,Gaziantep:2190000,Kayseri:1450000,Trabzon:820000,Edirne:420000,Sinop:230000,Bayburt:83000'),
  G('tr-dag', 'Coğrafya', 'Rakım', 'Hangisi daha yüksek?', 'm', 'Ağrı Dağı:5137,Süphan:4058,Kaçkar:3937,Erciyes:3917,Hasan Dağı:3268,Uludağ:2543,Ilgaz:2587,Kazdağı:1774,Çamlıca Tepesi:288'),
  G('tr-nehir', 'Coğrafya', 'Uzunluk', 'Hangi akarsu daha uzun?', 'km', 'Kızılırmak:1355,Sakarya:824,Seyhan:560,Büyük Menderes:548,Yeşilırmak:519,Ceyhan:509,Gediz:400,Susurluk:320,Küçük Menderes:175'),
  G('kopru', 'Genel kültür', 'Ana açıklık', 'Hangi köprünün ana açıklığı daha uzun?', 'm', '1915 Çanakkale:2023,Akashi Kaikyō:1991,Osmangazi:1550,Yavuz Sultan Selim:1408,Golden Gate:1280,Fatih Sultan Mehmet:1090,15 Temmuz Şehitler:1074,Brooklyn:486'),
  G('gebelik', 'Hayvanlar', 'Gebelik süresi', 'Hangisinin gebeliği daha uzun sürer?', 'gün', 'Fil:645,Zürafa:450,Deve:390,At:340,İnsan:280,Koyun:150,Aslan:110,Köpek:63,Tavşan:31,Fare:20'),
  G('erime', 'Bilim', 'Erime noktası', 'Hangisinin erime noktası daha yüksek?', '°C', 'Tungsten:3422,Platin:1768,Demir:1538,Bakır:1085,Gümüş:962,Alüminyum:660,Çinko:420,Kurşun:327,Kalay:232,Sodyum:98'),
  G('kalori', 'Bilim', 'Kalori (100 g)', 'Hangisinin kalorisi daha yüksek?', 'kcal', 'Zeytinyağı:884,Tereyağı:717,Ceviz:654,Çikolata:545,Beyaz ekmek:265,Haşlanmış pirinç:130,Muz:89,Elma:52,Karpuz:30,Salatalık:15'),
];
exports.apply = (bigger, comparison) => {
  for (const g of GROUPS) {
    bigger.GROUPS.push(g);
    g.items.forEach((a, i) => g.items.slice(i + 1).forEach((b, j) => {
      // çok yakın değerler elenir; her öğe en fazla birkaç çiftte geçer
      if (j % 2 || Math.max(a[2], b[2]) / Math.min(a[2], b[2]) < 1.15) return;
      const pair = Math.random() < 0.5 ? [a, b] : [b, a];
      const v = pair[0][2] > pair[1][2] ? 0 : 1;
      comparison.push({ t: g.ask, o: pair.map(x => x[0]), v, x: pair.map(x => `${x[0]}: ${x[2].toLocaleString('tr-TR')} ${g.unit}`).join(' · ') + ' (yaklaşık)' });
    }));
  }
};
