# v5.4 — Tahmin Arenası yeni görünüm

Oyun mantığı (server.js: hedef üretimi, süreler, puanlama, takım modu, tur sayısı) **değişmedi**.
Yalnızca görsel katman baştan yazıldı: `arena.css` + `arena.js` (index.html'deki eski `arenaUI` ve `.arena-*` CSS kaldırıldı; `server.js` yalnızca iki statik dosya yolu ekledi).

## Mini oyunlar
- **Top Sayısı:** parlak, renkli toplar, karanlık cam kutu, − / + adımlayıcılı büyük sayı girişi. Açıklamada toplar yerine sayı doğrusu: gerçek değer + herkesin tahmini avatar iğneleriyle.
- **Top Atış Yörüngesi:** gece sahnesi, açıya göre dönen top, yarım kalan ışıklı yörünge, yer cetveli. Düşüş noktasını **sahneye dokunup sürükleyerek** (veya kaydırıcıyla) seç. Açıklamada gerçek yörünge animasyonla çizilir, bayrak ve oyuncu iğneleri gösterilir. (Gerçek yörünge artık sunucudaki eğriyle birebir aynı; küçük hedeflerde eski çizimin sapması giderildi.)
- **Açı Tahmini:** 0°–180° kadran; çubuğun ucunu **sürükle**. Mevcut derece gösterilmez (yalnızca 0°/90°/180° referansı). Açıklamada hedef çubuk + herkesin tahmin çizgisi.
- **Yüzdelik Kesim:** şeridi ✂️ tutamacıyla **sürükleyerek** kes; değer gösterilmez. Açıklamada hedef çizgisi ve oyuncu iğneleri.

## Ortak
- Üstte 4 adımlı ilerleme çubuğu, tur rozeti (çoklu tur seçiliyse), süre çubuğu.
- Sonuç listesi: madalya, hata payı, puan çubuğu, cevap vermeyenler soluk.
- Tahmin kilitlenince seçimin görünür; başka oyuncular cevapladığında (ekran yenilenince) seçimin kaybolmaz.
- `prefers-reduced-motion` desteklenir.

## Karma mod düzeltmesi
- `guessarena` karma mod izin listesine (`MIX_ALLOWED`) eklenmemişti; seçilse bile sunucu sessizce eliyordu. Eklendi.
- Karma modda her tur tek bir mini oyundur: sıradaki mini oyun (Top Sayısı → Yörünge → Açı → Kesim → ...) bitirilen Tahmin Arenası turu sayısına göre seçilir. Eskiden 4 aşama bitince tüm oyun sonlanıyordu; artık karma programa geri dönülür.
