# v5.2

## Yeni oyunlar
- **⏱️ Süreyi Hisset (`timefeel`):** Hedef süre yazar, sayaç yoktur. Başlat → içinden say → Durdur. Her 0,1 sn sapma 20 puan götürür (en fazla 400), 0,1 sn içinde kalana +50. Turlar ilerledikçe hedef süre uzar (3–18 sn, 0,5 sn adımlı).
- **🎯 İbreyi Bölgede Durdur (`needlestop`):** İbre döner, yeşil bölgenin merkezinde durdurulur. Merkeze yaklaştıkça puan artar (en fazla 400 + 50 tam isabet). Her turda ibre hızlanır, bölge daralır.
- Mantık: `data/time-games.js`. Sunucu ve arayüz bağlantıları `server.js` ve `index.html` içindedir. Karma Mod'a dahildir.
- Yeni kategori: **⚡ Refleks & Zamanlama** (Süreyi Hisset, İbreyi Bölgede Durdur, Kabı Doldur). Kabı Doldur "Hafıza & Zeka"dan buraya taşındı.
- Ölçüm istemcide yapılır; sunucu süreyi tur başlangıcından geçen süreyle sınırlar (erken bastım diye hile yapılamaz, ama geç bastım diye aldatma tamamen engellenemez).

## Yeni içerik (`data/v22-content.js`)
- Doğru/Yanlış +30, Quiz +29, Yakın Tahmin +18, Kaç Para? +21.
- Kaç Para? soruları TL yerine ABD etiket/lansman fiyatıyla yazıldı (TL fiyatları hızla eskir).
- Aynı metinli sorular otomatik tekilleştirilir.
- Şarkı: toplam benzersiz şarkı sayısı 736. Bu sürümde 15 Türkçe + 18 yabancı sanatçıdan yeni şarkılar eklendi.
