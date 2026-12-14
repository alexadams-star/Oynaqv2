# 12 Aralık 2026 – v4.3 düzeltmeleri

- Kaç Para görselleri, kategoriye uygun sabit Unsplash CDN görsellerine taşındı; yükleme hatasında emoji fallback uygulanıyor.
- Kıyaslama oyununun cevapları artık doğru seçenek üzerinden puanlanıp sonuç ekranında gösteriliyor.
- Ana oyun listesine 2 Kişilik ve 2+ Kişilik sekmeleri eklendi; ortak oynanabilen oyunlar her iki grupta da listeleniyor. Açık Artırma ve Amiral Battı da listede tutuldu.
- Tabu, 2 takımlı rol sistemine geçirildi: 60 saniyelik takım turları, dönüşümlü anlatıcı/kontrolcü, kontrolcü için TABU ve DOĞRU butonları, sözlü tahmin, ilk 20 puan kazanır. En az 4 oyuncu gerektirir.
- Tabu kart havuzu genişletildi ve oturum içinde tekrarsız karıştırma kullanılıyor.
- Genel soru havuzlarına v21 içerik paketi eklendi: doğru/yanlış, sayısal tahmin, quiz, yalanı bul, emoji, kimi seçerdin, kim daha olası, bağdaştırıcı, palavra, anket, büyük-küçük ve kelime oyunları.
- Eşsiz Cevap soru havuzu genişletildi ve oda boyunca tekrarsız seçiliyor.
- Regresyon testleri güncellendi.

## Kontroller

- `node --check server.js`: başarılı
- `node --check` ile HTML içindeki ana JavaScript bloğu: başarılı
- `npm test`: film, kap doldurma ve 22 çok oyunculu regresyon kontrolü başarılı
- Canlı HTTP/soket açılış testi: bu çalışma ortamında `socket.io` bağımlılığı kurulu olmadığı için çalıştırılamadı.
