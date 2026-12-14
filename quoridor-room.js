// Quoridor oda bağlantısı: tahtayı tam ekran çerçevede tutar (sayfa yeniden çizilse de bozulmaz).
(() => {
  let frame = null, ready = false;
  const send = () => { if (frame && ready && S && S.quo) frame.contentWindow.postMessage({ quo: S.quo }, location.origin); };
  function sync() {
    const active = S && (S.game === 'quoridor' || S.game === 'quoridor4') && S.phase === 'question' && S.quo;
    if (!active) { if (frame) { frame.remove(); frame = null; ready = false; document.body.style.overflow = ''; } return; }
    if (!frame) {
      frame = document.createElement('iframe');
      frame.src = '/quoridor.html?online=1'; frame.title = S.game === 'quoridor4' ? 'Quoridor Kupa' : 'Quoridor';
      frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000;background:#0f172a';
      document.body.style.overflow = 'hidden';
      document.body.appendChild(frame);
    } else send();
  }
  addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || e.origin !== location.origin || !e.data) return;
    const { quoAct, quoCmd } = e.data;
    if (quoAct) sock.emit('quo:act', quoAct);
    else if (quoCmd === 'ready') { ready = true; send(); }
    else if (quoCmd === 'again') sock.emit('quo:again');
    else if (quoCmd === 'lobby') sock.emit('quo:lobby');
    else if (quoCmd === 'leave') leaveRoom();
  });
  const previous = draw;
  draw = function () { previous(); sync(); };
  sync();
})();
