/* Oynaq · Soru ve şıklar aynı anda görünsün.
   Her çizimden sonra soru kartından son cevap düğmesine kadar olan yüksekliği ölçer; ekrana sığmıyorsa
   adım adım sıkılaştırır, görselleri küçültür ve yeni soruda ekranı sorunun başına kaydırır. */
(function () {
  'use strict';
  if (typeof draw !== 'function') return;
  // Kendi tahtası olan oyunlarda (soru + şık düzeni yok) dokunma.
  const SKIP = ['tabu', 'codenames', 'werewolf', 'imposter', 'quoridor', 'quoridor4', 'battleship', 'rota', 'ansiklopedi', 'bomba', 'ikiharf', 'isimsehir', 'haritabul', 'ikidogru'];
  const CONTROLS = '.answers button.ans,#ans,button[onclick^="sendAns"],#wordleInp,button[onclick^="sendWordle"],' +
    '.shade-grid button,.lights-grid ~ button,#tfBtn,#nsBtn,#fillHold,#aucGo,.auc-lock,.mm-pal button,.mm-actions button,' +
    'button[onclick^="submit"],input[id$="Inp"],.bg-card,.laser-choice,.laser-grid,[onclick*="sock.emit(\'answer\'"],.ar-lock,button[onclick^="gkLock"],.lz-p[onclick],.ar-controls';
  const $app = document.getElementById('app');
  let lastKey = '';

  const shown = e => e.getBoundingClientRect().height > 0;
  const viewH = () => (window.visualViewport ? window.visualViewport.height : window.innerHeight);

  function parts() {
    const anchor = [...$app.querySelectorAll('.card.pop,.auc-stage,.mm,.ar,.card:has(#gkStage)')].find(shown) ||
      [...$app.querySelectorAll('.card')].find(e => shown(e) && !e.matches('.msg,.toast'));
    if (!anchor) return null;
    const controls = [...$app.querySelectorAll(CONTROLS)].filter(shown);
    return { anchor, controls };
  }
  function span(p) {
    const top = p.anchor.getBoundingClientRect().top;
    const bottom = p.controls.length ? Math.max(...p.controls.map(e => e.getBoundingClientRect().bottom)) : p.anchor.getBoundingClientRect().bottom;
    return bottom - top;
  }

  function fit(forceScroll) {
    const on = typeof S !== 'undefined' && S && (S.phase === 'question' || S.phase === 'reveal') && !SKIP.includes(S.game);
    document.body.classList.toggle('playing-now', Boolean(on));
    const help = $app.classList.contains('help');
    $app.classList.remove('playing', 'fit1', 'fit2');
    $app.style.removeProperty('--mh');
    if (!on) { lastKey = ''; $app.classList.remove('help'); return; }
    $app.classList.add('playing');
    const p = parts();
    if (!p) return;

    const avail = viewH() - 16;
    if (!help && S.phase === 'question') {
      for (const level of ['fit1', 'fit2']) {
        if (span(p) <= avail) break;
        $app.classList.add(level);
      }
      // Hâlâ taşıyorsa görselleri/tahtaları kademe kademe küçült.
      let mh = Math.round(window.innerHeight * 0.3);
      while (span(p) > avail && mh > 90) {
        mh = Math.max(90, mh - 20);
        $app.classList.add('fit1');
        $app.style.setProperty('--mh', mh + 'px');
      }
    }

    const auc = S.game === 'auction' && S.auction ? S.auction.index + S.auction.stage : '';
    const key = [S.game, S.round, S.phase, S.q && S.q.t, S.q && S.q.memorize, S.q && S.q.a, auc].join('|');
    if (key !== lastKey || forceScroll) {
      lastKey = key;
      const top = p.anchor.getBoundingClientRect().top;
      // Kartın üstündeki bilgi satırları da sığıyorsa sayfanın başında kal.
      const fromStart = top + window.scrollY + span(p) <= avail;
      window.scrollTo({ top: fromStart ? 0 : Math.max(0, top + window.scrollY - 8), behavior: 'instant' });
      // Sayaç, çizim gibi sonradan dolan parçalar kartı kaydırdıysa başlığı yeniden hizala.
      if (!fromStart) {
        [120, 600, 1500].forEach(ms => setTimeout(() => {
          const q = lastKey === key && parts();
          if (q && q.anchor.getBoundingClientRect().top < 0) window.scrollBy(0, q.anchor.getBoundingClientRect().top - 8);
        }, ms));
      }
    }
  }

  const base = draw;
  // eslint-disable-next-line no-global-assign
  draw = function () { base(); fit(false); };

  $app.addEventListener('click', e => {
    if (e.target.closest('.playing .game-instruction')) { $app.classList.toggle('help'); fit(false); }
  });
  // Görsel sonradan yüklenince ya da klavye açılıp ekran küçülünce yeniden ölç.
  $app.addEventListener('load', e => { if (e.target.tagName === 'IMG') fit(false); }, true);
  let raf = 0;
  const resized = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => fit(Boolean(document.activeElement && document.activeElement.id === 'ans')));
  };
  window.addEventListener('resize', resized);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resized);
  draw();
})();
