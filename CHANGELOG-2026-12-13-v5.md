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

