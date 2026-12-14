/* Oynaq · Hazır mesaj ve emoji tepkileri.
   Sunucudaki sabit listeden gönderir (serbest metin yok), oda içinde herkese gösterir. */
(function () {
  'use strict';
  if (typeof sock === 'undefined') return;
  const EMOJI = ['😂', '🔥', '👏', '😮', '😭', '😎', '🤔', '❤️', '💀', '🎉'];
  const MSGS = ['Hazırım! ✅', 'Biraz bekleyin ⏳', 'Rövanş! 🔁', 'Bu çok kolaydı 😎', 'Şanslıydın 🍀', 'Aferin! 👏', 'Yine mi ben? 😅', 'Tekrar okuyun lütfen 🙏', 'Bu soru haksızlık 😤', 'Tebrikler şampiyon 🏆'];

  const css = document.createElement('style');
  css.textContent = `
  #rx-btn{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:60;width:48px;height:48px;border-radius:50%;border:0;font-size:22px;cursor:pointer;background:#7c3aed;color:#fff;box-shadow:0 6px 18px #0006;display:none}
  #rx-panel{position:fixed;left:14px;bottom:calc(70px + env(safe-area-inset-bottom));z-index:60;width:min(320px,calc(100vw - 28px));max-height:60dvh;overflow:auto;padding:12px;border-radius:16px;background:#1e1b2eee;color:#fff;box-shadow:0 10px 30px #0008;display:none;backdrop-filter:blur(8px)}
  #rx-panel.open{display:block}
  #rx-panel .rx-e{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px}
  #rx-panel .rx-e button{font-size:24px;padding:8px 0;border:0;border-radius:12px;background:#ffffff1a;cursor:pointer}
  #rx-panel .rx-m{display:flex;flex-direction:column;gap:6px}
  #rx-panel .rx-m button{text-align:left;padding:9px 12px;border:0;border-radius:12px;background:#ffffff14;color:#fff;font-size:14px;cursor:pointer}
  #rx-panel button:active{transform:scale(.97)}
  #rx-feed{position:fixed;left:0;right:0;top:calc(8px + env(safe-area-inset-top));z-index:70;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}
  .rx-chip{max-width:90vw;padding:7px 14px;border-radius:999px;background:#111827ee;color:#fff;font-size:14px;box-shadow:0 4px 14px #0006;animation:rxIn .25s ease-out}
  .rx-chip.big{font-size:30px;padding:4px 14px}
  .rx-chip small{opacity:.75;margin-right:6px}
  @keyframes rxIn{from{opacity:0;transform:translateY(-10px) scale(.9)}to{opacity:1;transform:none}}
  @media(prefers-reduced-motion:reduce){.rx-chip{animation:none}}`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.id = 'rx-btn'; btn.type = 'button'; btn.textContent = '💬'; btn.setAttribute('aria-label', 'Tepki ve hazır mesajlar');
  const panel = document.createElement('div');
  panel.id = 'rx-panel';
  panel.innerHTML = `<div class="rx-e">${EMOJI.map((e, i) => `<button type="button" data-k="emoji" data-i="${i}">${e}</button>`).join('')}</div>
    <div class="rx-m">${MSGS.map((m, i) => `<button type="button" data-k="msg" data-i="${i}">${m}</button>`).join('')}</div>`;
  const feed = document.createElement('div');
  feed.id = 'rx-feed';
  document.body.append(btn, panel, feed);

  btn.onclick = () => panel.classList.toggle('open');
  panel.onclick = ev => {
    const b = ev.target.closest('button[data-k]');
    if (!b) return;
    sock.emit('react', b.dataset.k, Number(b.dataset.i));
    if (b.dataset.k === 'msg') panel.classList.remove('open');
  };
  document.addEventListener('click', ev => {
    if (panel.classList.contains('open') && !panel.contains(ev.target) && ev.target !== btn) panel.classList.remove('open');
  });

  sock.on('react', d => {
    if (!d || typeof d.t !== 'string') return;
    const chip = document.createElement('div');
    chip.className = 'rx-chip' + (d.k === 'emoji' ? ' big' : '');
    const who = document.createElement('small');
    who.textContent = `${d.av || ''} ${d.n || ''}`;
    chip.append(who, document.createTextNode(d.t));
    feed.appendChild(chip);
    while (feed.children.length > 4) feed.firstChild.remove();
    setTimeout(() => chip.remove(), 3200);
  });

  // Düğme yalnızca bir odadayken görünsün (bot modunda gizli).
  setInterval(() => {
    let inRoom = false;
    try { inRoom = Boolean(S && S.code && !S.solo); } catch (e) {}
    btn.style.display = inRoom ? 'block' : 'none';
    if (!inRoom) panel.classList.remove('open');
  }, 500);
})();
