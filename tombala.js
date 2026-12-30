/* Oynaq · Tombala ekranı. Durum sunucudan gelir (S.tombala); çekilen sayılar yalnızca okuyucuya gönderilir. */
(function () {
  'use strict';
  const css = `
  .tm{--kirmizi:#b3202c;--cam:#0f4d33;--altin:#f2c14e;--kagit:#fff3d6;text-align:center}
  .tm-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:16px;background:#0f4d33;border:2px solid var(--altin);color:#fff;text-align:left;font-size:14px}
  .tm-head b{font-size:16px}
  button.tm-mute{width:auto;flex:none;margin:0;min-height:40px;padding:6px 10px;background:#0005;box-shadow:none}
  .tm-note{margin:8px 0;padding:10px 12px;border-radius:14px;background:#1b1535;font-weight:700;font-size:14px}
  .tm-note.cinko1,.tm-note.cinko2,.tm-note.tombala{background:#f2c14e;color:#2b1702}
  .tm-note.out,.tm-note.false{background:#7f1d1d;color:#fff}

  .tm-oath{margin:12px 0;padding:22px 18px;border-radius:8px;background:var(--kagit);color:#3a2410;border:6px double var(--kirmizi);font-family:Georgia,serif}
  .tm-oath h2{margin:0 0 10px;color:var(--kirmizi);-webkit-text-fill-color:var(--kirmizi);font-family:Georgia,serif}
  .tm-oath h2::before{content:none!important}
  .tm-oath p{font-size:17px;line-height:1.55;margin:0 0 6px}
  button.tm-red{margin:12px 0 0;min-height:58px;font-size:18px;font-weight:900;color:#fff;background:var(--kirmizi);border:2px solid var(--altin)}

  .tm-stage{padding:14px 8px 4px}
  .tm-ball{width:min(56vw,220px);aspect-ratio:1;margin:0 auto;border-radius:50%;display:grid;place-items:center;
    background:radial-gradient(circle at 34% 28%,#ff8a80 0,#d62839 38%,#7a0c18 100%);box-shadow:0 14px 26px #0008,inset 0 -10px 24px #0005;position:relative}
  .tm-ball::before{content:'';position:absolute;top:-16px;width:26%;height:24px;border-radius:6px 6px 2px 2px;background:linear-gradient(90deg,#9a7420,#f8dc85,#9a7420)}
  .tm-ball span{width:64%;aspect-ratio:1;border-radius:50%;background:var(--kagit);color:#1d1206;display:grid;place-items:center;font:900 clamp(52px,17vw,76px)/1 Georgia,serif;border:4px solid var(--altin)}
  .tm-word{font-size:24px;font-weight:900;margin:10px 0 2px;color:#fde68a;min-height:30px}
  .tm-last{display:flex;gap:8px;justify-content:center;margin:8px 0;min-height:36px}
  .tm-last i{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:900;background:var(--kagit);color:#3a2410;border:3px solid var(--kirmizi)}
  .tm-board{display:grid;grid-template-columns:repeat(10,1fr);gap:3px;padding:8px;border-radius:14px;background:#4a2c14;border:3px solid #8a5a2b}
  .tm-board i{aspect-ratio:1;display:grid;place-items:center;border-radius:50%;font-style:normal;font-size:12px;font-weight:800;color:#c9a27a;background:#2f1b0b}
  .tm-board i.on{background:var(--kagit);color:var(--kirmizi)}
  .tm-board i.new{outline:3px solid var(--altin)}

  .tm-card{margin:12px 0 8px;padding:8px 6px 10px;border-radius:14px;background:var(--kirmizi);border:3px solid var(--altin);box-shadow:0 12px 24px #0007}
  .tm-card h3{margin:0 0 6px;color:#fff;font:italic 700 20px Georgia,serif;letter-spacing:.02em}
  .tm-grid{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:2px;background:#8a5a2b;border:2px solid #8a5a2b;border-radius:6px;overflow:hidden}
  .tm-grid>*{aspect-ratio:3/4;margin:0;min-width:0;min-height:0;width:100%;padding:0;border:0;border-radius:0;display:grid;place-items:center;position:relative}
  .tm-grid span{background:repeating-linear-gradient(45deg,#1d6b48 0 5px,#0f4d33 5px 10px)}
  .tm-grid button{background:var(--kagit);color:#2b1702;box-shadow:none;font:900 clamp(17px,5.6vw,26px)/1 Georgia,serif;touch-action:manipulation}
  .tm .tm-grid button.on:not(.chip):not(.cat-pill)::after{content:'';position:absolute;inset:11% 4%;width:auto;height:auto;transform:none;transition:none;opacity:1;pointer-events:none;border-radius:50%;background:radial-gradient(circle at 34% 28%,#8ff0b4cc,#16a34acc 45%,#065f2ccc);box-shadow:0 3px 5px #0007}
  .tm-grid button.on{color:#2b1702}
  .tm-grid button.on b{position:relative;z-index:1;color:#fff;text-shadow:0 1px 3px #000}
  .tm-grid button b{font-weight:900}
  .tm-grid button:disabled{opacity:1}
  .tm-out .tm-card{filter:grayscale(1);opacity:.55}
  .tm-claims{display:grid;grid-template-columns:1fr 1.4fr;gap:8px}
  .tm-claims button{margin:0;min-height:64px;font-size:17px;font-weight:900;color:#2b1702;background:linear-gradient(#ffe08a,#e9a825);border:2px solid #fff3d6}
  .tm-claims button.big{color:#fff;font-size:20px;background:linear-gradient(#d62839,#8c101d);border-color:var(--altin)}
  .tm-people{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px 0}
  .tm-people span{padding:5px 10px;border-radius:99px;background:#1b1535;font-size:13px;font-weight:700}
  .tm-people span.out{text-decoration:line-through;opacity:.5}
  .tm-pick{display:flex;flex-wrap:wrap;gap:8px}
  .tm-pick button{width:auto;margin:0;padding:10px 14px}
  .tm-pick button.on{background:#b3202c;border:2px solid #f2c14e;color:#fff}
  .tm-end .tm-grid button.miss{opacity:.45}
  @media (max-width:380px){.tm-grid button{font-size:16px}}
  `;
  document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');

  const ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const word = n => [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(' ');
  const snd = n => window.Yb && Yb.play(n);
  const muteBtn = () => `<button type="button" class="tm-mute" onclick="tmMute()" aria-label="Sesi aç veya kapat">${window.Yb && Yb.muted ? '🔕' : '🔔'}</button>`;
  window.tmMute = () => { if (window.Yb) { Yb.toggle(); document.querySelectorAll('.tm-mute').forEach(b => { b.textContent = Yb.muted ? '🔕' : '🔔'; }); } };

  window.tmReader = id => sock.emit('tombala:reader', id);
  window.tmPromise = () => sock.emit('tombala:promise');
  window.tmDraw = () => { const t = S && S.tombala; if (t && t.drawn) sock.emit('tombala:draw', t.drawn.length); };
  window.tmMark = n => {
    const t = S && S.tombala;
    if (!t || t.out) return;
    snd(t.marks.includes(n) ? 'sil' : 'isaret');
    sock.emit('tombala:mark', n);
  };
  window.tmStop = () => { if (armed('stop')) sock.emit('stop'); else arm('stop'); };

  // Yanlışlıkla dokunmaya karşı: TOMBALA ve "Oyunu bitir" iki dokunuş ister.
  let armKey = '', armUntil = 0;
  const armed = k => armKey === k && Date.now() < armUntil;
  function arm(k) {
    armKey = k; armUntil = Date.now() + 2500; draw();
    setTimeout(() => { if (armKey === k && Date.now() >= armUntil) { armKey = ''; draw(); } }, 2600);
  }
  window.tmClaim = (kind, tier) => {
    if (kind === 'tombala' && !armed('tombala')) return arm('tombala');
    armKey = '';
    sock.emit('tombala:claim', kind, tier);
  };

  const eventText = (e) => ({
    sworn: `🤝 ${e.name} sayıları doğru okuyacağına söz verdi.`,
    cinko1: `🔔 1. Çinko: ${e.name}! +20 puan`,
    cinko2: `🔔 2. Çinko: ${e.name}! +30 puan`,
    tombala: `🎉 TOMBALA: ${e.name}!`,
    false: `✋ ${e.name} erken çinko dedi: −10 puan`,
    out: `❌ ${e.name} erken TOMBALA dedi ve elendi!`
  })[e.type];

  function cardHTML(card, marks, attrs, title) {
    return `<div class="tm-card"><h3>${title}</h3><div class="tm-grid">${card.map(row => row.map(n => n
      ? `<button type="button" class="${marks.has(n) ? 'on' : ''}" aria-pressed="${marks.has(n)}" ${attrs(n)}><b>${n}</b></button>`
      : '<span></span>').join('')).join('')}</div></div>`;
  }

  function readerHTML(s, t) {
    if (!t.sworn) return `<div class="tm-oath"><h2>Okuyucunun sözü</h2>
      <p>Torbadan çıkan her sayıyı sırasıyla, yüksek sesle ve <b>doğru okuyacağıma</b> söz veriyorum.</p>
      <p>Kimseyi kayırmayacağım, sayı atlamayacağım.</p>
      <button type="button" class="tm-red" onclick="tmPromise()">Söz veriyorum</button></div>`;
    const d = t.drawn, n = d[d.length - 1], set = new Set(d);
    return `<div class="tm-stage"><div class="tm-ball" id="tmBall"><span>${n || '?'}</span></div>
      <div class="tm-word" aria-live="polite">${n ? word(n) : 'Torba hazır'}</div>
      <div class="tm-last">${d.slice(-6, -1).reverse().map(x => `<i>${x}</i>`).join('')}</div>
      <button type="button" class="tm-red" onclick="tmDraw()" ${d.length >= 90 ? 'disabled' : ''}>${d.length >= 90 ? 'Torba boşaldı' : n ? 'Sıradaki sayıyı çek' : 'İlk sayıyı çek'}</button></div>
      <p class="mu">${d.length}/90 sayı çekildi. Ekranını kimseye gösterme, sayıyı sesli oku.</p>
      <div class="tm-board">${Array.from({ length: 90 }, (_, i) => `<i class="${set.has(i + 1) ? 'on' : ''}${n === i + 1 ? ' new' : ''}">${i + 1}</i>`).join('')}</div>`;
  }

  function playerHTML(s, t) {
    if (!t.card) return '<div class="tm-note">Bu el başladı; sonraki elde kartın hazır olacak.</div>';
    const tier = t.cinko[0] ? (t.cinko[1] ? -1 : 1) : 0, off = t.out || !t.sworn;
    return `<div class="${t.out ? 'tm-out' : ''}">
      ${t.out ? '<div class="tm-note out">Sayıların okunmadan TOMBALA dedin; bu eli kaybettin.</div>' : !t.sworn ? `<div class="tm-note">${esc(t.readerName || 'Okuyucu')} henüz söz vermedi. Birazdan başlıyoruz.</div>` : '<p class="mu">Duyduğun sayı kartında varsa üstüne dokun.</p>'}
      ${cardHTML(t.card, new Set(t.marks), n => `onclick="tmMark(${n})" ${t.out ? 'disabled' : ''}`, 'Yılbaşı Tombalası')}
      <div class="tm-claims">
        <button type="button" onclick="tmClaim('cinko',${tier})" ${off || tier < 0 ? 'disabled' : ''}>${tier < 0 ? 'Çinkolar bitti' : (tier + 1) + '. Çinko!'}</button>
        <button type="button" class="big" onclick="tmClaim('tombala')" ${off ? 'disabled' : ''}>${armed('tombala') ? 'Emin misin? Bir daha bas' : 'TOMBALA!'}</button>
      </div></div>`;
  }

  window.renderTombala = function (s) {
    const t = s.tombala;
    if (!t) return '';
    const e = [...t.events].reverse()[0];
    const orphan = !t.readerId || !t.readerOn;
    return `<div class="tm">
      <div class="tm-head"><div><b>🎄 ${t.isReader ? 'Okuyucu sensin' : 'Okuyucu: ' + esc(t.readerName || 'yok')}</b><br>1. çinko: ${esc(t.cinko[0] || 'boşta')}, 2. çinko: ${esc(t.cinko[1] || 'boşta')}</div>${muteBtn()}</div>
      ${e ? `<div class="tm-note ${e.type}" role="status">${esc(eventText(e))}</div>` : ''}
      ${orphan && s.host === s.me && !t.isReader ? `<div class="tm-note">Okuyucu bağlı değil.<button type="button" class="tm-red" onclick="tmReader('${s.me}')">Okuyuculuğu ben alayım</button></div>` : ''}
      ${t.isReader ? readerHTML(s, t) : playerHTML(s, t)}
      <div class="tm-people">${t.players.map(p => `<span class="${p.out ? 'out' : ''}">${p.av} ${esc(p.name)}${p.on ? '' : ' 📴'}</span>`).join('')}</div>
      ${armed('stop') ? '<p class="mu">Oyunu bitirmek için düğmeye bir daha bas.</p>' : ''}
    </div>`;
  };

  window.tombalaLobbyHTML = function (s) {
    const host = s.host === s.me, id = s.tombalaReader;
    return `<div class="card tm" id="tmLobby" style="text-align:left"><h2>Tombalayı kim okuyacak?</h2>
      <p class="mu">Okuyucu kart almaz; sayıları yalnızca o görür ve sesli okur. Diğerleri yan yana oturup duyduğunu kendisi işaretler.</p>
      <div class="tm-pick">${s.players.map(p => `<button type="button" class="${p.id === id ? 'on' : 'x'}" ${host ? `onclick="tmReader('${p.id}')"` : 'disabled'}>${p.av} ${esc(p.name)}</button>`).join('')}</div>
      ${s.players.length < 2 ? '<p class="mu">Başlamak için en az 2 kişi gerekli.</p>' : ''}</div>`;
  };

  window.tombalaEndHTML = function (s) {
    const t = s.tombala;
    if (!t) return '';
    const set = new Set(t.drawn || []);
    const card = t.winCard || t.card;
    return `<div class="card tm tm-end"><h2>${t.winner ? 'Tombala: ' + esc(t.winner) : 'Tombala yapılmadı'}</h2>
      <p class="mu">1. çinko: ${esc(t.cinko[0] || 'yok')}. 2. çinko: ${esc(t.cinko[1] || 'yok')}. ${set.size} sayı okundu.</p>
      ${card ? cardHTML(card, new Set(card.flat().filter(n => set.has(n))), () => 'disabled', t.winCard ? 'Kazanan kart' : 'Senin kartın') : ''}
      <details><summary>Okunan sayılar (sırasıyla)</summary><p>${(t.drawn || []).join(', ') || 'Hiç sayı okunmadı.'}</p></details></div>`;
  };

  // Sesler ve top animasyonu: yalnızca durum değiştiğinde.
  let seen = null, count = 0;
  sock.on('s', s => {
    const t = s.tombala;
    if (!t) { seen = null; count = 0; return; }
    const last = t.events.length ? t.events[t.events.length - 1].id : 0;
    if (seen !== null) {
      for (const e of t.events) {
        if (e.id <= seen) continue;
        if (e.type === 'tombala') { snd('tombala'); if (window.FX) FX.confetti({ count: 220 }); }
        else if (e.type === 'cinko1' || e.type === 'cinko2') snd('cinko');
        else if (e.type === 'out') snd('elendi');
        else if (e.type === 'false') snd('yanlis');
        else if (e.type === 'sworn') snd('basla');
      }
    } else if (s.phase === 'question') snd('kizak');
    seen = last;
    const n = t.isReader && t.drawn && s.phase === 'question' ? t.drawn.length : 0;
    if (n > count) {
      snd('cek');
      requestAnimationFrame(() => {
        const b = document.getElementById('tmBall');
        if (b && b.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          b.animate([{ transform: 'translateY(-34px) rotate(-200deg) scale(.6)' }, { transform: 'translateY(6px) rotate(8deg) scale(1.04)', offset: .75 }, { transform: 'none' }], { duration: 550, easing: 'ease-out' });
      });
    }
    count = n;
  });
})();
