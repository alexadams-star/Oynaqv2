# Vayra — düzeltme paketi

## Kullanıcı geri bildirimlerine yönelik gerçek düzeltmeler
- Hazır oyun paketleri artık `PRESET_PACKS` kataloğundan tek kaynaktan üretiliyor ve 14 paketin tamamı lobby ekranında görünür; paket tıklaması seçimi yükler.
- Tabu hedef/yasaklı kelimeler kartı için ayrı responsive kart stili, başlık, grid ve görsel hiyerarşi eklendi.
- Karma mod oyun seçimi için istemci ve sunucudaki eski 200 oyun sınırı kaldırıldı. Her seçili oyun için tur sayısı 1–100 arasında ayarlanabiliyor.
- Kabı Doldur turu için eksik `r.fillvessel.targetMs` durumunun başlatılması eklendi. Bu eksik durum reveal/puan hesaplama sırasında sunucu hatasına yol açabilirdi. Puanlama ayrıca güvenli hedef varsayılanıyla korundu.
- Kabı Doldur'da hedef çizgi ile dolum yüksekliği aynı yüzdeye (37%) hizalandı. Çift touch/pointer olaylarından kaynaklı çift gönderme riski azaltıldı; pointer bırakma/cancel global yakalayıcıyla ele alınıyor.
- İçerik doğrulama testi bu değişiklikleri kontrol edecek şekilde genişletildi.

## Test
- Server JavaScript sözdizimi kontrolü: başarılı.
- HTML içindeki JavaScript sözdizimi kontrolü: başarılı.
- İçerik doğrulama testleri: başarılı.
- Socket.IO bağımlılığı bu çalışma ortamında kurulu olmadığı için gerçek cihazlar arası canlı oda testi yapılamadı.

## 2026-12-01 — Hafıza, Farklı Ol, Tabu ve Lazer Aynaları yeniden düzenleme
- Konum Hafızası: 6 saniyelik ayrı ezber aşaması; soru ve seçenekler bu aşama bitince gösteriliyor, ezber tahtası kaldırılıyor.
- Farklı Ol: 15 açık uçlu soru ve cevap doğrulama havuzu; soru kartı ve giriş alanı ayrı görsel tasarıma sahip.
- Tabu: Server-view serialization düzeltildi; kart verileri (hedef ve yasaklı kelimeler) istemciye gönderiliyor; kart görünümü ve cevap alanı yenilendi.
- Lazer Aynaları: 36 portlu çevre tahtası, doğrudan dokunarak seçim ve ışın/ayna simülasyonu yeniden yazıldı.
- Doğrulama: server.js ve HTML inline JS syntax checks; 20 içerik/arayüz kontrolü.
- Socket.IO gerçek çok-oyunculu test bu ortamda yapılamadı (socket.io bağımlılığı kurulu değil).

## 2026-12-09 — Kareden Filmi Bil baştan yazıldı (v4)
- `data/film/{catalog,engine,game}.js` eklendi; `frame-to-film.js`, `film-frames.js`, `film-additions.js` kaldırıldı. Sunucuda film turu `startFilmRound` ile `startMediaRound`'dan ayrıldı (şarkı/piksel dokunulmadı).
- Kareler zordan kolaya sıralanır; kısa turlarda da tüm kareler açılır (eski sürümde 10–19 sn turlarda son kare süre bitince açılıyordu).
- Kategori/seri filtresi artık yeni kataloğa bağlı (eskiden eski film bankasının kategorilerini listeliyordu ve seri seçimi hiç uygulanmıyordu).
- Yeni: Türkçe adlara göre harf maskesi, baş harf ipucu, yanlış tahmin −10 puan (6 hak), tur sonunda tüm kareler, `/film-img/` görsel vekili, tohumlu günün filmi, "Dünya Sineması" bölgesi.
- Test: `npm test` → `test/film-test.js` (sahte TMDB). Gerçek socket.io kurulamadığı için sunucu, sahte socket.io ile uçtan uca denendi.
