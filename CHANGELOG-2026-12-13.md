# 2026-12-13

## Arayüz
- Oyun listesi 9 kategoriye ayrıldı (Bilgi & Tahmin, Sosyal & Eğlenceli, Film Dizi & Ünlüler, Müzik, Kelime & Dil, Hafıza & Zeka, Düello, Spor & Futbol, Görsel & Marka). Tüm oyunlar tek bir kategoride; `clublogo` tekrarı giderildi.
- Kategori çubuğu (oyun sayılı), oyun arama kutusu, yeni kart tasarımı, ana sayfa karşılama bölümü.
- "2 Kişilik / 2+ Kişilik" sekmeleri "2 kişiyle oynanır / Tümü (4+ kişi dahil)" oldu; Imposter (4–10 kişi) 2 kişilik listeden çıkarıldı.

## Hangisi Daha Büyük? (baştan yazıldı)
- Eski kaydırıcılı boyut tahmini kaldırıldı. Artık aynı ölçüye (rakım, uzunluk, nüfus, ağırlık, hasılat, süre…) sahip iki nesneden değeri büyük olanı seçiliyor.
- `data/bigger.js`: 8 kategoride 20 ölçü grubu, yüzlerce nesne; çiftler zorluğa göre üretilir (kolay: ≥3 kat fark, orta: 1,6–6 kat, zor: 1,08–1,7 kat). Kategori ayarı (`biggerCategory`) artık gerçekten çalışır.
- Doğru/hızlı cevap puanı diğer seçenekli oyunlarla aynı; tur sonunda gerçek değerler, oransal çubuklar ve kat farkı gösterilir. Doğru cevap tur bitene kadar istemciye gönderilmez.

## Ünlü Yüzü Birleştir (baştan yazıldı)
- Üç görünüm: yarım yüz (yumuşak geçişli), üst/alt ve %50 harman; istemci tarafında canvas ile çizilir, yükleme hatasında iki fotoğraf yan yana gösterilir.
- Kısmi puan: iki ünlüden yalnızca birini içeren seçeneği seçen oyuncu yarım puan alır.
- Yanlış seçenekler mümkünse aynı cinsiyetten ünlülerle doldurulur.
- Tur sonunda iki orijinal fotoğraf ve isimler gösterilir.

## Testler
- `test/bigger-test.js` eklendi (veri bütünlüğü, zorluk aralıkları, kategori filtresi, tekrar engeli); `npm test` içine alındı.
- `test/multiplayer-games-test.js` yeni oyun/arayüz yapısına göre güncellendi.

## Düzeltme: 4+ kişilik oyunlar listede görünmüyordu
- Codenames, Vampir Köylü, Tabu ve Imposter, varsayılan "2 kişiyle oynanır" sekmesi yüzünden oyun listesinden gizleniyordu. Varsayılan artık "Tümü"; kartlarda yetersiz oyuncu sayısı için uyarı gösterilir.

## Tabu baştan yazıldı
- Yeni sistem: A/B takımı (farklı renk), lobide takım listeleri, kendi takımını değiştirme, oda sahibi taşıma/karıştırma; her takımda en az 2 oyuncu.
- Her anlatıcı turu 60 sn; A–B sırayla, takım içinde sırayla anlatıcı. Rakip takımdan bir kontrol görevlisi (TABU butonu yalnız onda).
- DOĞRU +1, PAS 0 (sayılır), TABU −1; her kelime tek işlem (kart `seq` kontrolü). Yetkiler sunucuda doğrulanır.
- Tur sonu özeti, son 10 sn uyarı + ses, anlık DOĞRU/PAS/TABU bildirimi, yeniden bağlanma desteği.
- 300 kartlık havuz (12 kategori, kolay/orta/zor, kart başına 5 yasaklı kelime) → `data/tabu-cards.js`.
- Yeni dosyalar: `data/tabu.js`, `data/tabu-cards.js`, `tabu.js`, `test/tabu-test.js`. Tabu artık Karma Mod'da kullanılamaz.
