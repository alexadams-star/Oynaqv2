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
#bossRooms{position:fixed;inset:0;z-index:10002;overflow:auto;background:#0b0818f5;color:#fff;padding:calc(16px + env(safe-area-inset-top)) 16px 90px}
#bossRooms[hidden],#bossBar button[hidden]{display:none}
#bossRooms .br-wrap{max-width:560px;margin:0 auto}
#bossRooms .br-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
#bossRooms .br-head button{width:auto;min-height:40px;margin:0;padding:6px 16px}
#bossRooms .br-room{margin-top:12px;padding:12px 14px;border-radius:16px;background:#1d1838;border:1px solid #a78bfa44}
#bossRooms .br-sub{color:#b9b3d6;font-size:13.5px;margin:3px 0 8px}
#bossRooms .br-people{display:flex;flex-wrap:wrap;gap:6px}
#bossRooms .br-people span{padding:5px 11px;border-radius:999px;background:#2b2354;font-size:14px}
#bossRooms .br-people span.off{opacity:.45}
#pauseVeil{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:#0b0818bb;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;font-size:24px;font-weight:800;text-align:center;padding:20px}
</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="pauseVeil" hidden>⏸ Oyun durduruldu</div>
<div id="bossRooms" hidden></div>
<div id="bossBar" hidden><button type="button" id="bossList">📋 Odalar</button><button type="button" id="bossPause"></button><button type="button" id="bossSkip">⏭ İleri al</button></div>`);
  const skip = document.getElementById('bossSkip'), bar = document.getElementById('bossBar'), veil = document.getElementById('pauseVeil'), btn = document.getElementById('bossPause');
  function paint() {
    const playing = phase === 'question' || phase === 'reveal';
    bar.hidden = !boss;
    btn.hidden = skip.hidden = !playing;
    veil.hidden = !(paused && playing);
    btn.textContent = paused ? '▶ Devam et' : '⏸ Durdur';
  }
  btn.onclick = () => sock.emit('boss:pause', !paused);
  skip.onclick = () => sock.emit('boss:skip');

  // ---- Açık odalar listesi ----
  const panel = document.getElementById('bossRooms');
  const PHASE = { lobby: 'Lobide bekliyor', question: 'Oynuyor', reveal: 'Sonuç ekranı', end: 'Oyun bitti' };
  let timer = 0;
  const ask = () => sock.emit('boss:rooms');
  function close() { clearInterval(timer); panel.hidden = true; }
  function show(list) {
    const people = list.reduce((n, r) => n + r.players.filter(p => p.on && !p.bot).length, 0);
    const name = g => (typeof GN !== 'undefined' && GN[g]) || g || 'Oyun seçilmedi';
    panel.innerHTML = `<div class="br-wrap"><div class="br-head"><h2>${list.length} oda · ${people} kişi çevrimiçi</h2><button type="button" id="bossClose">Kapat</button></div>
      ${list.length ? '' : '<p class="br-sub">Şu an açık oda yok.</p>'}
      ${list.map(r => `<div class="br-room"><b>${esc(r.code)} · ${esc(name(r.game))}</b>
        <div class="br-sub">${PHASE[r.phase] || esc(r.phase)}${r.paused ? ' · ⏸ durduruldu' : ''}${r.phase === 'question' || r.phase === 'reveal' ? ' · tur ' + r.round : ''}</div>
        <div class="br-people">${r.players.map(p => `<span class="${p.on ? '' : 'off'}">${esc(p.av)} ${esc(p.name)}${p.host ? ' 👑' : ''}${p.bot ? ' 🤖' : ''}${r.phase === 'lobby' ? '' : ' · ' + Number(p.score)}${p.on ? '' : ' (koptu)'}</span>`).join('')}</div></div>`).join('')}</div>`;
    document.getElementById('bossClose').onclick = close;
  }
  sock.on('boss:rooms', list => { if (!panel.hidden) show(list); });
  document.getElementById('bossList').onclick = () => {
    if (!panel.hidden) return close();
    panel.hidden = false; show([]); ask();
    timer = setInterval(ask, 3000);
  };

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
