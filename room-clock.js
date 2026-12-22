'use strict';
// Durdurulup devam ettirilebilen setTimeout: yönetici ⏸ / ⏭ düğmeleri bunu kullanır.
function setTimeoutP(fn, ms) {
  const h = { fn, left: ms, at: 0, id: null, done: false };
  const run = () => { h.done = true; fn(); };
  const start = () => { h.at = Date.now(); h.id = setTimeout(run, h.left); };
  h.pause = () => { if (h.done || h.id === null) return; clearTimeout(h.id); h.id = null; h.left = Math.max(0, h.left - (Date.now() - h.at)); };
  h.resume = () => { if (!h.done && h.id === null) start(); };
  h.fire = () => { if (h.done) return false; clearTimeout(h.id); run(); return true; };
  h.cancel = () => { h.done = true; clearTimeout(h.id); };
  h.unref = () => { if (h.id && h.id.unref) h.id.unref(); return h; };
  start();
  return h;
}
function clearTimeoutP(h) { if (h && h.cancel) h.cancel(); else clearTimeout(h); }
module.exports = { setTimeout: setTimeoutP, clearTimeout: clearTimeoutP };
