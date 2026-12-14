# v5.1

- **Hızlı rövanş:** Oyun sonu ekranında oda sahibi için "🔁 Hızlı rövanş" düğmesi. Aynı kadro ve aynı ayarlarla (Karma Mod dahil) oyun yeniden başlar. Sunucu: `rematch` olayı, `r.lastStart`.
- **Hazır mesaj ve emoji:** Odadayken sol altta 💬 düğmesi (`react.js`). 10 emoji + 10 hazır mesaj; sunucu yalnızca sabit listedeki öğeleri iletir, oyuncu başına 0,7 sn sınır vardır. Bot modunda gizlidir.
- **Futbolcunun Kariyer Yolu:** İlk ipucu tur başlar başlamaz açılır; sonraki ipuçları 6,5 sn yerine 5 sn arayla gelir.
- **Şarkı içeriği:** 36 yeni Türkçe şarkı (`data/content-additions.json`) ve 18 yabancı sanatçıdan yeni şarkılar (`data/mega-songs.js`). Aynı şarkılar mevcut havuzla otomatik tekilleştirilir.
