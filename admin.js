/* Oynaq · Yalnızca site sahibi: süreyi durdur / ileri al.
   Açmak için siteye adresin sonuna ?yonetici ekleyerek gir ve ADMIN_SIFRE değerini yaz. */
(function () {
  'use strict';
  let pass = '', boss = false, paused = false, phase = '';
  try { pass = localStorage.getItem('yonetici') || ''; } catch (e) {}
  const store = v => { try { v ? localStorage.setItem('yonetici', v) : localStorage.removeItem('yonetici'); } catch (e) {} };

  document.head.insertAdjacentHTML('beforeend', `<style>
#bossBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:10001;display:flex;gap:8px;padding:6px;border-radius:999px;background:#141029ee;border:1px solid #a78bfa66}
#bossBar[hidden],#pauseVeil[hidden]{display:none}
#bossBar button{width:auto;min-height:40px;margin:0;padding:6px 16px;border-radius:999px;font-size:14px;white-space:nowrap}
#pauseVeil{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:#0b0818bb;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;font-size:24px;font-weight:800;text-align:center;padding:20px}
</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="pauseVeil" hidden>⏸ Oyun durduruldu</div>
<div id="bossBar" hidden><button type="button" id="bossPause"></button><button type="button" id="bossSkip">⏭ İleri al</button></div>`);
  const bar = document.getElementById('bossBar'), veil = document.getElementById('pauseVeil'), btn = document.getElementById('bossPause');
  function paint() {
    const playing = phase === 'question' || phase === 'reveal';
    bar.hidden = !(boss && playing);
    veil.hidden = !(paused && playing);
    btn.textContent = paused ? '▶ Devam et' : '⏸ Durdur';
  }
  btn.onclick = () => sock.emit('boss:pause', !paused);
  document.getElementById('bossSkip').onclick = () => sock.emit('boss:skip');

  const login = () => { if (pass) sock.emit('boss:login', pass); };
  sock.on('boss:ok', ok => { boss = ok; if (ok) store(pass); else { pass = ''; store(''); alert('Yönetici şifresi yanlış.'); } paint(); });
  sock.on('connect', login);
  sock.on('s', s => { phase = s.phase; paused = Boolean(s.paused); if (paused && typeof au !== 'undefined') au.pause(); paint(); });
  sock.on('kicked', () => { phase = ''; paint(); });

  if (new URLSearchParams(location.search).has('yonetici')) {
    const typed = prompt('Yönetici şifresi:');
    if (typed) pass = typed;
  }
  if (sock.connected) login();
})();
