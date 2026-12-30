/* Oynaq · Geçici yılbaşı teması. 6 Ocak 2027 00.00'da (5 Ocak gecesi) kendiliğinden kapanır. */
(function () {
  'use strict';
  const END = Date.parse('2027-01-06T00:00:00+03:00'), NEW_YEAR = Date.parse('2027-01-01T00:00:00+03:00');
  if (Date.now() >= END) return;
  let off = false;
  try { off = localStorage.getItem('yilbasiKapali') === '1'; } catch (e) {}

  document.head.insertAdjacentHTML('beforeend', `<style>
body.yb::before{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(circle at 0 0,#dc262655,transparent 45%),radial-gradient(circle at 100% 100%,#16a34a55,transparent 45%)}
body.yb .card{border-color:#fbbf2466}
body.yb button.o{color:#fff;background:linear-gradient(135deg,#dc2626,#b91c1c)}
body.yb #tnSnow{display:none}
#ybLights,#ybSnow{position:fixed;left:0;right:0;pointer-events:none;overflow:hidden}
#ybLights{top:0;height:18px;z-index:9001;display:flex;justify-content:space-around;border-top:2px solid #14532d}
#ybLights i{width:8px;height:12px;border-radius:50%;animation:ybBlink 1.6s ease-in-out infinite}
#ybSnow{top:0;bottom:0;z-index:9000}
#ybSnow i{position:absolute;top:-24px;font-style:normal;color:#fff;opacity:.5;animation:ybFall linear infinite}
#ybBar{max-width:560px;margin:22px auto 0;padding:10px 14px;border-radius:16px;border:1px solid #fbbf2488;background:linear-gradient(135deg,#7f1d1dcc,#14532dcc);color:#fff;display:flex;align-items:center;gap:10px;justify-content:space-between}
#ybBar b{font-size:15px}
#ybBar button{width:auto;min-height:36px;margin:0;padding:4px 10px;font-size:13px;flex:none;background:#0006;box-shadow:none}
@keyframes ybBlink{50%{opacity:.25}}
@keyframes ybFall{to{transform:translate(30px,108vh) rotate(360deg)}}
@media (prefers-reduced-motion:reduce){#ybSnow{display:none}#ybLights i{animation:none}}
</style>`);
  document.body.insertAdjacentHTML('afterbegin', '<div id="ybBar"><b id="ybText"></b><button type="button" id="ybToggle"></button></div>');
  const bar = document.getElementById('ybBar'), text = document.getElementById('ybText'), toggle = document.getElementById('ybToggle');

  const flakes = (n, chars) => Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37) % 100}%;font-size:${10 + (i % 4) * 4}px;animation-duration:${8 + (i % 6) * 1.7}s;animation-delay:-${(i * 1.3) % 13}s">${chars[i % chars.length]}</i>`).join('');
  function paint() {
    document.body.classList.toggle('yb', !off);
    document.querySelectorAll('#ybLights,#ybSnow').forEach(el => el.remove());
    toggle.textContent = off ? '🎄 Süsleri aç' : 'Süsleri kapat';
    if (off) return;
    const colors = ['#ef4444', '#fbbf24', '#22c55e', '#38bdf8'];
    const bulbs = Array.from({ length: 22 }, (_, i) => `<i style="background:${colors[i % 4]};box-shadow:0 0 8px ${colors[i % 4]};animation-delay:-${(i % 4) * 0.4}s"></i>`).join('');
    document.body.insertAdjacentHTML('beforeend', `<div id="ybLights" aria-hidden="true">${bulbs}</div><div id="ybSnow" aria-hidden="true">${flakes(22, ['❄'])}</div>`);
  }
  toggle.onclick = () => { off = !off; try { localStorage.setItem('yilbasiKapali', off ? '1' : ''); } catch (e) {} paint(); };

  let before = Date.now() < NEW_YEAR;
  function tick() {
    const left = NEW_YEAR - Date.now();
    if (Date.now() >= END) { off = true; paint(); bar.remove(); clearInterval(timer); return; }
    // Sayaç yalnızca ana sayfada ve lobide görünür; oyun sırasında yer kaplamaz.
    bar.style.display = typeof S !== 'undefined' && S && S.phase && S.phase !== 'lobby' ? 'none' : '';
    if (left > 0) {
      const s = Math.floor(left / 1000), two = n => String(n).padStart(2, '0');
      text.textContent = `🎄 2027'ye ${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
    } else {
      text.textContent = '🎉 Mutlu Yıllar! Hoş geldin 2027';
      if (before && !off) {
        document.body.insertAdjacentHTML('beforeend', `<div id="ybParty" aria-hidden="true" style="position:fixed;inset:0;pointer-events:none;z-index:9002;overflow:hidden">${flakes(40, ['🎉', '✨', '🎊', '🥳'])}</div>`);
        const party = document.getElementById('ybParty');
        party.querySelectorAll('i').forEach(el => { el.style.position = 'absolute'; el.style.top = '-30px'; el.style.animation = `ybFall ${el.style.animationDuration || '8s'} linear infinite`; });
        setTimeout(() => party.remove(), 20000);
      }
      before = false;
    }
  }
  const timer = setInterval(tick, 1000);
  paint(); tick();
})();
