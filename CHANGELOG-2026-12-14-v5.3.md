# v5.3 (v5.2 + v5.1 içerik/kariyer birleşimi)

## Kareden Filmi Bil — neden çalışmıyordu?
Oyun yalnızca TMDB'den kare çekiyordu ve `TMDB_API_KEY` ortam değişkeni yoksa (ya da TMDB'ye ağdan erişilemiyorsa) hiçbir filme kare bulunamıyor, her tur "Film sahnesi hazırlanamadı" diye atlanıyordu.
- **Anahtarsız kaynak eklendi:** TVmaze (ücretsiz, anahtar gerekmez). 47 popüler dizi (Breaking Bad, Game of Thrones, Çukur, Diriliş Ertuğrul…) bölüm karelerinden oynanır (`data/film/engine.js` → `buildTv`). Başlık (+ yıl) doğrulanır, en az 4 kare şart, bulunamayan dizi otomatik elenir.
- TMDB anahtarı varsa film + dizi birlikte oynanır; anahtar yoksa yalnızca diziler. Filmler için ücretsiz anahtar: themoviedb.org → Ayarlar → API → `TMDB_API_KEY`.
- `/film-debug` anahtar yoksa TVmaze erişimini sınar. Test: `test/film-tv-test.js`.

## Birleştirme
- v5.2 (Süreyi Hisset, İbreyi Durdur, hızlı rövanş, tepki düğmesi, yeni içerik paketleri) korundu.
- Kariyer Yolu yeniden yazımı ve Ünlüyü Tanı / Pikseli Aç liste güncellemesi (v5.1 içerik) üstüne uygulandı.
