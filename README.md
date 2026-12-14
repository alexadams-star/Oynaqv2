# Oynaq v5.0.0 (Oynaq v4.4 + Quoridor Online birleşimi)

Çok oyunculu parti oyunları ve Quoridor tek sitede. Bu sürümde:

- **Birleştirme:** Quoridor Online (odalı çok oyunculu + bota karşı sayfa) Oynaq v4.4 tabanına dahil edildi.
- **🤖 Tek başına dene (bot modu):** Ana sayfadan Vampir Köylü, Codenames, Imposter ve Tabu botlarla anında başlar. Rolünü seçebilirsin; oyun bitince "Botlarla tekrar oyna". Oda sahibi bot odasında "⏭ Aşamayı geç" ile bekleyişi atlayabilir. Bot kodu: `bots.js`, Codenames çağrışım sözlüğü: `data/bot-lexicon.js`.
  - Codenames: bot lider sözlükten ipucu üretir; insan lider ise botlar ipucunu anlamaz, oranlı tahmin eder (test amaçlı).
  - Tabu: bot anlatıcı konuşur, bazen yasaklı kelime kaçırır; kontrol görevlisi sensen TABU'ya basarsın.
- **✨ Görsel katman:** `fx.css` / `fx.js` — aurora ve parçacık arka planı, gece/gündüz/takım temaları, 3D eğilen kartlar, dalga efektli düğmeler, konfeti, Codenames kart çevirme, oyun sonu özetleri. Sağ alttaki ✨ düğmesiyle kapatılır; `prefers-reduced-motion` desteklenir.
- Oyun sonu ekranına roller / kelimeler / son tahta özeti eklendi.

Testler: `npm test` (Tabu + bot modu uçtan uca).

---

# Vayrav5 · v2.5.0

Çok oyunculu parti oyunu. Bu sürüm, önceki v2.4.0 paketinin üzerine hazırlanmıştır.

## v2.5.0 değişiklikleri

- **Işıkları Söndür:** 4×4 tahta durumunun gönderimi ve kilitleme akışı sağlamlaştırıldı; gönderilen durum tur boyunca korunur.
- **Lazer Aynaları:** 9×9 aynalar belirgin `/` ve `\\` yüzeyleriyle gösterilir, giriş noktası belirtilir, tahta 5 saniye sonra gizlenir ve cevaplar tam kenar + satır/sütun olarak seçilir.
- **Şifre Kırıcı:** 90 saniyelik bağımsız süre, sınırsız deneme ve her denemede doğru konum / doğru renk geri bildirimi eklendi.
- **Hangisi Daha Büyük?:** Hedef nesnenin görsel ölçek aralığı genişletildi; slider görseli gerçek boy oranına göre güncellenir.
- **Kabı Doldur:** Basılı tutma süresiyle dolum, kısmi görünür dolum göstergesi, gizli son bölüm ve taşırma cezası eklendi.
- **Farklı Ol:** Herkes aynı açık uçlu soruyu yanıtlar; geçerli cevaplar içinde daha az tekrarlanan cevap daha yüksek puan alır, geçersiz cevap sıfır puandır.
- **YKS Bilgi Arenası:** TYT/AYT matematik, geometri, fizik, kimya ve biyoloji konularında 53 özgün soru eklendi.
- Yeni oyunlar tekli ve Karma Mod oyun listelerine eklendi; ilgili oyun kategorilerine yerleştirildi.

## Çalıştırma

```bash
npm install
npm start
```

## Kontroller

```bash
npm test
node --check server.js
```

`npm test` içerik ve oyun bağlantı kontrollerini çalıştırır. Çok oyunculu canlı test için bağımlılıkların kurulması ve sunucunun iki veya daha fazla istemciyle açılması gerekir.

## v2.6 geliştirmeleri (2026-12)

- Oda oluşturma/katılma socket event'lerinde callback ve ad kontrolü, oda içindeki bağlantıya tekrar oda işlemi uygulanmasını engelleyen hata dönüşleri.
- Tabu oyununda takım moduna geçiş ve genişletilmiş hedef/yasaklı kelime kartları.
- Kareden Filmi Bil oyununda tek/iki kareli zayıf sonuçlar atlanır; aynı filme ait en az üç ayrı doğrulanmış kare aranır, aday taraması artırıldı.
- Süre bitimine son 5 saniye kala sentezlenmiş sesli tik uyarısı.
- Ünlü yüzü harmanlama portre kırpma ve opaklık düzenlemeleri.
- Yakın tahmin ve doğru/yanlış bilgi içerik havuzlarına yeni sorular.

### Test notu

`node --check server.js`, HTML içindeki JavaScript bloklarının sözdizimi kontrolü ve `npm test` içerik kontrolü bu paket oluşturulurken geçti. Socket.IO bağımlılıkları bu ortamda indirilemediği için oda sistemi iki istemciyle canlı uçtan uca test edilmedi. Sunucuyu kendi ortamında çalıştırmak için `npm install` ardından `npm start` gerekir.

## v3 yeniden yazımlar (2026-12)

- **Kareden Filmi Bil:** v4'te baştan yazıldı, ayrıntılar aşağıda.
- **Kabı Doldur:** Basılı tutma süresiyle dolum, kısmi görünür dolum göstergesi, gizli son bölüm ve taşırma cezası eklendi.
- **Farklı Ol:** Herkes aynı açık uçlu soruyu yanıtlar; geçerli cevaplar içinde daha az tekrarlanan cevap daha yüksek puan alır, geçersiz cevap sıfır puandır.
- **YKS Bilgi Arenası:** TYT/AYT matematik, geometri, fizik, kimya ve biyoloji konularında 53 özgün soru eklendi.
- Yeni oyunlar tekli ve Karma Mod oyun listelerine eklendi; ilgili oyun kategorilerine yerleştirildi.

## Çalıştırma

```bash
npm install
npm start
```

## Kontroller

```bash
npm test
node --check server.js
```

`npm test` içerik ve oyun bağlantı kontrollerini çalıştırır. Çok oyunculu canlı test için bağımlılıkların kurulması ve sunucunun iki veya daha fazla istemciyle açılması gerekir.

## v2.6 geliştirmeleri (2026-12)

- Oda oluşturma/katılma socket event'lerinde callback ve ad kontrolü, oda içindeki bağlantıya tekrar oda işlemi uygulanmasını engelleyen hata dönüşleri.
- Tabu oyununda takım moduna geçiş ve genişletilmiş hedef/yasaklı kelime kartları.
- Kareden Filmi Bil oyununda tek/iki kareli zayıf sonuçlar atlanır; aynı filme ait en az üç ayrı doğrulanmış kare aranır, aday taraması artırıldı.
- Süre bitimine son 5 saniye kala sentezlenmiş sesli tik uyarısı.
- Ünlü yüzü harmanlama portre kırpma ve opaklık düzenlemeleri.
- Yakın tahmin ve doğru/yanlış bilgi içerik havuzlarına yeni sorular.

### Test notu

`node --check server.js`, HTML içindeki JavaScript bloklarının sözdizimi kontrolü ve `npm test` içerik kontrolü bu paket oluşturulurken geçti. Socket.IO bağımlılıkları bu ortamda indirilemediği için oda sistemi iki istemciyle canlı uçtan uca test edilmedi. Sunucuyu kendi ortamında çalıştırmak için `npm install` ardından `npm start` gerekir.

## v3 yeniden yazımlar (2026-12)

- **Kareden Filmi Bil:** TMDB'nin yazısız sahne kareleriyle sıfırdan yazıldı (`data/film-frames.js`). Film kimliği başlık + yıl ile doğrulanır, kareler açılışta önceden çekilip diske yazılır. `TMDB_API_KEY` gerekir; durum için `/film-stats`.
- **Kabı Doldur:** Kapta görünür sarı hedef çizgisi vardır; su çizgiye yaklaşınca taralı "görünmez bölge"ye girer ve oyuncular son kısmı tahminle durdurur (`data/fill-vessel.js`). 5 farklı kap şekli, görünmez bölgede gizli küçük hız değişimi, çizgiyi aşmak için ağır ceza, tam isabet bonusu, sonuç ekranında herkesin durduğu seviyeler.

## Kareden Filmi Bil (v4, 2026-12)

Eski `data/frame-to-film.js`, `data/film-frames.js` ve `data/film-additions.js` kaldırıldı; oyun `data/film/` altında üç dosyadır:

| Dosya | Görevi |
|---|---|
| `catalog.js` | 85 film (özgün ad, Türkçe ad, yıl, bölge, kategori, seri, zorluk, takma adlar). Tek kaynak. |
| `engine.js` | TMDB istemcisi, başlık + yıl doğrulama, yazısız kare seçimi, disk önbelleği, görsel vekili, teşhis. |
| `game.js` | Filtre, cevap eşleştirme, ipuçları, puan, tur hazırlama, oyuncuya giden görünüm. Soket bilmez; `test/film-test.js` ile test edilir. |

**Oynanış**

- Kare 1 hemen açılır; her kare `stepFor()` süresi sonra bir sonraki açılır. Kareler **zordan kolaya** dizilir (TMDB oylamasında en az beğenilen önce), yazılı yedek kareler en sona gider. Son kare her zaman turun bitmesinden en az 2 sn önce açılır, bu yüzden 10 sn'lik turlarda da tüm kareler görünür.
- İpuçları: 3. karede yıl + tür, 4. karede harf maskesi (kelime boşlukları görünür), 5. karede baş harfler. Maske Türkçe adı varsa onu gösterir.
- Puan: kare 1 → 100, kare 5 → 20 (doğrusal) + hız bonusu. Her yanlış tahmin −10 puan (en az 10 kalır), en fazla 6 yanlış, yanlışlar arası 1,5 sn bekleme.
- Cevap: Türkçe/özgün ad, takma adlar, "Başlık: Alt başlık" kısımları, Türkçe karakter ve noktalama farkı, küçük yazım hatası kabul edilir. Rakamlar birebir eşleşmelidir ("Dune 2" ≠ "Dune"). Seride tek filmse ana başlık yeter; birden çok filmde yetmez ("Harry Potter" tek başına yanlıştır).
- Tur sonunda tüm kareler ve doğru ad gösterilir. Açılmamış karelerin adresi ve cevap oyunculara tur bitene kadar gönderilmez.
- Filtre: kategori ve seri seçimleri birlikte "ya da" ile çalışır; ayrıca bölge (Türk / Hollywood / Dünya), yıl aralığı, popülerlik. Hiç film kalmazsa tüm katalog kullanılır.
- Günün Kareden Filmi: tarihe göre herkes için aynı film ve aynı kareler.

**Görsel vekili:** Kareler tarayıcıya `/film-img/<dosya>` adresinden, aynı alan adıyla gelir (TMDB'nin görsel adresine erişemeyen ağlar için). Yalnızca önbellekte bilinen dosyalar servis edilir. Vekil başarısız olursa istemci doğrudan TMDB adresini dener.

**Kurulum:** Render → Environment → `TMDB_API_KEY` (v3 api_key ya da v4 read access token). Anahtar yoksa oyun kare bulamaz ve turu açıklayıcı bir mesajla atlar. İsteğe bağlı: `FILM_CACHE_FILE` (önbellek yolu).

### Sorun giderme

- `/film-debug`: anahtar türü, TMDB erişimi, örnek film kare sayısı ve görsel vekili sınaması. `/film-stats`: kaç film hazır/sorunlu ve nedenleri. `/film-check`: önbelleği zorla yeniler.
- TMDB'de yazısız kareler `null` **veya** `"xx"` dil koduyla etiketlenir; ikisi de kabul edilir. En az 3 yazısız ve toplam 4 kare gerekir.
- Ağ/anahtar hataları film hatası sayılmaz: yalnızca ~1 dk bellekte tutulur, diske yazılmaz.
- Ana adres (`api.themoviedb.org`) ulaşılamazsa otomatik olarak `api.tmdb.org` denenir.
- Yönetici panelinden eklenen film, TMDB'de başlık + yılla doğrulanır; elle görsel adresi (https) verilirse en az 4 tane gerekir.


## v3.1 oyun iyileştirmeleri (2026-12-12)

- **Hangisi Daha Büyük?:** Göz Kararı tarzı sürüklenebilir/kaydırıcılı boyut tahmini arayüzü güçlendirildi; canlı tahmin değeri gösterilir. Puanlama oran farkına göre %5 / %25 / 2 kat / 4 kat eşiklerini kullanır; en yakın tahmine bonus ve final turuna çift puan uygulanır.
- **Codenames:** İpucu kelimesinin tahtadaki kelimelerden biri olması engellendi; mevcut 5×5 gizli rol haritası, takım lideri ve takım tahmin akışı korundu.
- **Vampir Köylü:** Rol dağılımı oyuncu sayısına göre dengelendi; vampirlerin hedef seçimleri çoğunlukla çözülür, eşitlikte gece saldırısı olmaz; oyuncu başına eylem durumu ve hedef listesi sunucu durumundan gösterilir. Tüm yaşayanlar oy verdiğinde gündüz oylaması erken sonuçlanır.
- **Imposter – Gizli Kelime:** İpucu ilerlemesi görünür hâle getirildi; ölü/oyun dışı oyuncuların ipucu veya oy göndermesi ve kişinin kendisine oy vermesi engellendi.
- `test/multiplayer-games-test.js` ile üç takım oyunu ve boyut tahmini için regresyon kontrolleri eklendi.

Not: Sözdizimi ve regresyon testleri çalıştırıldı. Socket.IO ile birden fazla gerçek tarayıcı/cihaz arasında canlı uçtan uca oyun testi bu ortamda yapılmadı.


## v4.1 · Açık Artırma ve oyun kategorileri

- Oyun seçimi iki ana başlığa indirildi: **2 Kişilik** ve **2 Kişiden Fazla**. Ayrı bir bireysel oyun kategorisi bulunmaz.
- **Amiral Battı:** Tam iki oyunculu, otomatik gemi yerleşimli 8×8 deniz savaşı eklendi. Sıra tabanlı atış, rakip gemilerini gizleme ve tüm gemiler batınca galibiyet kontrolü sunucu tarafında yapılır.
- **Açık Artırma** eklendi. Tam iki oyuncu ile oynanır; oyuncular 20'şer sanal TL ile başlar ve sekiz ürün için gizli teklif verir. Teklif yalnızca oyun içidir, gerçek para veya ödeme kullanılmaz.
- Her iki oyuncu teklifini gönderince satış sonucu açıklanır; kazananın sanal bütçesinden teklif düşer. Ürün değeri ve kalan bütçe final puanına yansır.
- **Ünlülerin Yaşını Bil:** Türk ve yabancı 30 ünlü için doğum tarihinden güncel yaş hesaplanır; en yakın sayısal tahmin puan kazanır.
- **Futbolcunun Kariyer Yolu:** Altı futbolcunun kulüp geçmişi ipuçları 6,5 saniyede bir aşamalı açılır; doğru cevaplar ilk bilene daha yüksek puan verir.
- Sonuç yorumcusu için Google Gemini API entegrasyonu isteğe bağlıdır. API anahtarı tanımlanmazsa uygulama yerel, deterministik yorum üretir; oyun API olmadan da çalışır.

### Ücretsiz Gemini anahtarı (isteğe bağlı)

Google AI Studio üzerinden ücretsiz kullanım kotası olan bir Gemini API anahtarı alındıysa sunucuyu başlatmadan önce ortam değişkeni olarak tanımlanabilir:

```bash
# Linux / macOS
export GEMINI_API_KEY="API_ANAHTARIN"
npm start

# Windows PowerShell
$env:GEMINI_API_KEY="API_ANAHTARIN"
npm start
```

Anahtar tarayıcıya gönderilmez; yalnızca sunucudan sonuç yorumu isteği yapmak için kullanılır. Anahtar tanımlı değilse yerel yorumcu otomatik olarak çalışır.

### Bu sürümde yapılan kontroller

- `node --check server.js`
- `index.html` içindeki JavaScript sözdizimi kontrolü
- `npm test` (film, kap doldur ve çok oyunculu oyun regresyon kontrolleri)

Bu çalışma ortamında Socket.IO paketleri indirilemediği için iki istemciyle canlı oda testi tamamlanamadı. Gerçek sunucu testi için paketi indirdikten sonra `npm install` ve `npm start` çalıştırılmalıdır.


## v4.2 – Oyun kategorileri, fotoğraflar ve kıyaslama

- Oyun seçimi önce **2 kişilik** ve **2 kişiden fazla** olarak ayrıldı; çok oyunculu oyunlar bilgi/tahmin, sosyal, medya/ünlü, müzik/kelime, hafıza ve spor/görsel başlıklarında toplandı.
- **Ünlülerin Yaşını Bil** sorularına ünlü fotoğrafı eklendi. Görsel, Wikipedia sayfa görselinden yüklenir; erişilemezse yedek portre görseli kullanılır.
- Yeni **Kıyaslama** oyunu eklendi: takipçi, servet, kozmetik, teknoloji, otomobil ve oyuncak karşılaştırmaları.
- **Kaç Para?** havuzu genişletildi: makyaj/kozmetik, oyuncak/LEGO, oyuncak araba, otomobil, ev-yaşam, teknoloji, sosyal medya ve servet soruları eklendi. Sorulara konu/ürün fotoğrafı eklendi.
- Kontroller: `node --check server.js`, HTML JavaScript sözdizimi kontrolü ve `npm test` başarılı.

## 2026-12-13

- Oyun listesi kategorilere ayrıldı, arama ve kategori çubuğu eklendi.
- **Hangisi Daha Büyük?** ve **Ünlü Yüzü Birleştir** baştan yazıldı. Ayrıntılar: `CHANGELOG-2026-12-13.md`.
