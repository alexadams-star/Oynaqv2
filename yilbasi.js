/* Oynaq · Geçici yılbaşı teması. 6 Ocak 2027 00.00'da (5 Ocak gecesi) kendiliğinden kapanır. */
(function () {
  'use strict';
  const END = Date.parse('2027-01-06T00:00:00+03:00'), NEW_YEAR = Date.parse('2027-01-01T00:00:00+03:00');
  if (Date.now() >= END) return;
  let off = false;
  try { off = localStorage.getItem('yilbasiKapali') === '1'; } catch (e) {}

  document.head.insertAdjacentHTML('beforeend', `<style>
body.yb{background:linear-gradient(180deg,#0b1d3a 0%,#2a0f24 50%,#0b1a33 100%) fixed!important}
body.yb .card{border-color:#f2c14e55}
body.yb button.o{color:#fff;background:linear-gradient(135deg,#d62839,#9d1422);border:2px solid #f2c14e}
body.yb #tnSnow{display:none}
#ybLights,#ybSnow{position:fixed;left:0;right:0;pointer-events:none;overflow:hidden}
#ybLights{top:env(safe-area-inset-top,0px);height:18px;z-index:20;display:flex;justify-content:space-around;border-top:1px solid #2f6b4a}
#ybLights i{width:7px;height:11px;margin-top:1px;border-radius:50%;animation:ybBlink 2.4s ease-in-out infinite}
#ybSnow{top:0;bottom:0;z-index:9000}
#ybSnow i{position:absolute;top:-24px;font-style:normal;color:#dbeafe;opacity:.45;animation:ybFall linear infinite}
#ybScene{position:relative;width:100%;height:150px;overflow:hidden;pointer-events:none}
#ybScene>svg{position:absolute;left:0;bottom:0;display:block}
#ybSleigh{position:absolute;top:4px;left:0;width:150px;animation:ybFly 26s linear infinite}
#ybBar{max-width:532px;margin:30px auto 0;padding:12px 14px;border-radius:18px;border:2px solid #f2c14e;background:linear-gradient(135deg,#8f1624,#0f4d33);color:#fff;display:flex;align-items:center;gap:8px}
#ybBar b{font-size:15px;flex:1;min-width:0}
#ybBar button{width:auto;min-height:40px;margin:0;padding:6px 12px;font-size:13px;flex:none;background:#0006;box-shadow:none}
@media (max-width:560px){#ybBar{margin-left:10px;margin-right:10px}}
@keyframes ybFly{from{transform:translateX(-170px)}to{transform:translateX(100vw)}}
@keyframes ybBlink{50%{opacity:.3}}
@keyframes ybFall{to{transform:translate(30px,108vh) rotate(360deg)}}
@media (prefers-reduced-motion:reduce){#ybSnow,#ybSleigh{display:none}#ybLights i{animation:none}}
</style>`);
  document.body.insertAdjacentHTML('afterbegin', '<div id="ybBar"><b id="ybText"></b><button type="button" id="ybSound"></button><button type="button" id="ybToggle"></button></div>');
  const bar = document.getElementById('ybBar'), text = document.getElementById('ybText'), toggle = document.getElementById('ybToggle'), sound = document.getElementById('ybSound');
  const soundLabel = () => { sound.textContent = window.Yb && Yb.muted ? '🔕' : '🔔'; sound.setAttribute('aria-label', window.Yb && Yb.muted ? 'Sesi aç' : 'Sesi kapat'); };
  sound.onclick = () => { if (window.Yb) Yb.toggle(); soundLabel(); };
  soundLabel();

  const flakes = (n, chars) => Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37) % 100}%;font-size:${8 + (i % 4) * 3}px;animation-duration:${10 + (i % 6) * 2}s;animation-delay:-${(i * 1.7) % 17}s">${chars[i % chars.length]}</i>`).join('');

  // Sayfanın sonunda duran gece köyü (kendi çizimimiz). Ekran genişliğine göre çizilir; kesilmez, uzamaz.
  function village(w) {
    let pines = '', houses = '';
    for (let x = 6, i = 0; x < w; x += 26 + (i * 7) % 17, i++) {
      const h = 34 + (i * 13) % 30, y = 112;
      pines += `<path d="M${x} ${y - h}l${h * .2} ${h * .34}h-${h * .09}l${h * .24} ${h * .36}h-${h * .1}l${h * .2} ${h * .3}h-${h * .9}l${h * .2}-${h * .3}h-${h * .1}l${h * .24}-${h * .36}h-${h * .09}z"/>`;
    }
    for (let x = 34, i = 0; x < w - 40; x += 150 + (i * 31) % 60, i++) {
      const y = 92 + (i % 2) * 6;
      houses += `<g transform="translate(${x} ${y})"><rect width="38" height="28" fill="#5a2233"/><path d="M-6 2L19-18L44 2Z" fill="#8f1624"/><path d="M-6 2L19-18L44 2L39 3L19-12L1 3Z" fill="#c7d8f5"/><rect x="28" y="-16" width="6" height="11" fill="#3b1622"/><rect x="6" y="8" width="10" height="10" rx="1" fill="#ffd27a"/><rect x="23" y="8" width="9" height="20" rx="4" fill="#f2b552"/><path d="M11 8v10M6 13h10" stroke="#5a2233" stroke-width="1.5"/></g>`;
    }
    const wave = (y, amp, step) => { let d = `M0 ${y}`; for (let x = 0; x < w + step; x += step) d += `q${step / 2} ${-amp} ${step} 0t0 0`; return d; };
    const hill = (y, amp, step) => { let d = `M0 ${y}`; for (let x = 0, i = 0; x < w; x += step, i++) d += `Q${x + step / 2} ${y + (i % 2 ? amp : -amp)} ${x + step} ${y}`; return d; };
    return `<svg width="${w}" height="150" viewBox="0 0 ${w} 150"><defs>
      <linearGradient id="ybS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f8fc7"/><stop offset="1" stop-color="#16264d"/></linearGradient></defs>
      <g fill="#123a3a">${pines}</g>${houses}
      <path d="${hill(118, 9, 170)}V150H0Z" fill="url(#ybS)"/>
      <path d="${hill(118, 9, 170)}" fill="none" stroke="#cfe0ff" stroke-width="1.5" opacity=".55"/></svg>`;
  }
  const deer = x => `<g transform="translate(${x} 0)" stroke="#f2c14e" stroke-width="2" stroke-linecap="round" fill="none"><ellipse cx="14" cy="24" rx="11" ry="5" fill="#f2c14e"/><path d="M8 27l-5 9M12 28l-1 9M19 27l5 8M22 26l8 5M23 22l5-9l6 1M28 13l-3-8M26 9l-5-2M30 13l3-8M32 9l5-2"/></g>`;
  const sleigh = `<svg id="ybSleigh" viewBox="0 0 150 44"><g><path d="M8 18q0 16 16 16h20q8 0 8-10l-8 4H24q-8 0-8-12Z" fill="#d62839"/><path d="M8 40h40q10 0 10-9M18 34v6M40 34v6" stroke="#f2c14e" stroke-width="2" fill="none"/><circle cx="31" cy="20" r="8" fill="#d62839"/><circle cx="34" cy="10" r="5" fill="#ffd9b8"/><path d="M29 8q2-10 12-4l-2 4Z" fill="#d62839"/><path d="M31 14q4 6 9-1Z" fill="#fff"/></g><path d="M48 24L72 24M94 24L106 24" stroke="#f2c14e" fill="none"/>${deer(68)}${deer(106)}</svg>`;

  let sceneW = 0;
  function scene() {
    const el = document.getElementById('ybScene');
    const w = document.documentElement.clientWidth;
    if (!el || w === sceneW) return;
    sceneW = w;
    el.innerHTML = village(w) + sleigh;
  }
  addEventListener('resize', scene);

  function paint() {
    document.body.classList.toggle('yb', !off);
    document.querySelectorAll('#ybLights,#ybSnow,#ybScene').forEach(el => el.remove());
    toggle.textContent = off ? '🎄 Süsleri aç' : 'Süsleri kapat';
    if (off) return;
    const colors = ['#ef4444', '#fbbf24', '#22c55e', '#38bdf8'];
    const bulbs = Array.from({ length: 16 }, (_, i) => `<i style="background:${colors[i % 4]};box-shadow:0 0 6px ${colors[i % 4]};animation-delay:-${(i % 4) * 0.6}s"></i>`).join('');
    document.body.insertAdjacentHTML('beforeend', `<div id="ybLights" aria-hidden="true">${bulbs}</div><div id="ybSnow" aria-hidden="true">${flakes(24, ['❄', '•', '•'])}</div>`);
    document.getElementById('app').insertAdjacentHTML('afterend', '<div id="ybScene" aria-hidden="true"></div>');
    sceneW = 0; scene();
  }
  toggle.onclick = () => { off = !off; try { localStorage.setItem('yilbasiKapali', off ? '1' : ''); } catch (e) {} paint(); };

  let before = Date.now() < NEW_YEAR;
  function tick() {
    const left = NEW_YEAR - Date.now();
    if (Date.now() >= END) { off = true; paint(); bar.remove(); clearInterval(timer); return; }
    // Sayaç yalnızca ana sayfada ve lobide görünür; oyun sırasında yer kaplamaz.
    const playing = Boolean(typeof S !== 'undefined' && S && S.phase && S.phase !== 'lobby' && S.phase !== 'end');
    bar.style.display = playing ? 'none' : '';
    // Manzara oyun sırasında gizlenir.
    const view = document.getElementById('ybScene');
    if (view) view.style.display = playing ? 'none' : '';
    if (left > 0) {
      const s = Math.floor(left / 1000), two = n => String(n).padStart(2, '0');
      text.textContent = `🎅 2027'ye ${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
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
