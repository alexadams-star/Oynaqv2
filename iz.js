/* Oynaq · Ziyaretçi hareketleri: basılan düğmeler ve oyun durumu /ziyaretciler sayfasına gider.
   Kutulara yazılan metinler gönderilmez. */
(function () {
  'use strict';
  const send = text => { if (sock.connected) sock.emit('iz', text); };

  // Yakalama aşaması: ekran yeniden çizilmeden önce düğmenin yazısı okunur.
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('button,a,summary,[onclick],[role=button]');
    if (!el || el.closest('#bossBar,#bossRooms')) return;
    const label = (el.getAttribute('aria-label') || el.innerText || el.title || '').replace(/\s+/g, ' ').trim();
    if (label) send('👆 ' + label.slice(0, 60));
  }, true);

  let last = '';
  sock.on('s', s => {
    const id = s.phase === 'lobby' ? '' : s.game;
    const name = (typeof GN !== 'undefined' && GN[id]) || id || 'oyun';
    const now = s.phase === 'lobby' ? '🛋 Lobide bekliyor' : s.phase === 'end' ? '🏁 Bitirdi: ' + name : '🎮 Oynuyor: ' + name;
    if (now !== last) { last = now; send(now); }
  });
  sock.on('disconnect', () => { last = ''; });
})();
