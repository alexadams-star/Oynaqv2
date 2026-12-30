/* Oynaq · Geçici yılbaşı teması. 6 Ocak 2027 00.00'da (5 Ocak gecesi) kendiliğinden kapanır. */
(function () {
  'use strict';
  const END = Date.parse('2027-01-06T00:00:00+03:00'), NEW_YEAR = Date.parse('2027-01-01T00:00:00+03:00');
  if (Date.now() >= END) return;
  let off = false;
  try { off = localStorage.getItem('yilbasiKapali') === '1'; } catch (e) {}

  document.head.insertAdjacentHTML('beforeend', `<style>
body.yb{background:linear-gradient(180deg,#0b1d3a 0%,#3b0a14 45%,#06301c 100%) fixed!important}
body.yb::before{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(circle at 0 12%,#ef444466,transparent 40%),radial-gradient(circle at 100% 70%,#22c55e55,transparent 42%),radial-gradient(circle at 78% 8%,#fde68a 0 22px,#fde68a44 26px,transparent 70px)}
body.yb #app{padding-bottom:110px}
body.yb .card{position:relative;border:2px solid #fbbf24aa;box-shadow:0 0 22px #dc262655,inset 0 0 30px #16a34a22}
body.yb .card::before{content:'';position:absolute;left:10px;right:10px;top:-7px;height:13px;pointer-events:none;background:radial-gradient(circle at 11px 5px,#fff 8px,transparent 9px) 0 0/24px 13px repeat-x}
body.yb h1::before,body.yb h1::after{content:' 🎄';font-size:.45em;-webkit-text-fill-color:initial}
body.yb h2::before{content:'❄️ ';-webkit-text-fill-color:initial}
body.yb button.o{color:#fff;background:repeating-linear-gradient(135deg,#dc2626 0 18px,#b91c1c 18px 36px);border:2px solid #fde68a}
body.yb #tnSnow{display:none}
#ybGround,#ybSanta,.ybHang{position:fixed;pointer-events:none}
#ybGround{left:0;right:0;bottom:0;height:64px;z-index:5;opacity:.95}
#ybGround svg{width:100%;height:100%;display:block}
#ybSanta{top:17%;left:0;z-index:8999;font-size:34px;white-space:nowrap;filter:drop-shadow(0 0 8px #fde68a);animation:ybFly 22s linear infinite}
.ybHang{top:0;z-index:8998;width:2px;background:#fde68a88}
.ybHang b{position:absolute;bottom:-28px;left:-14px;font-size:28px;font-weight:400}
.ybHang{transform-origin:top;animation:ybSwing 3.5s ease-in-out infinite}
#ybLights,#ybSnow{position:fixed;left:0;right:0;pointer-events:none;overflow:hidden}
#ybLights{top:0;height:30px;z-index:9001;display:flex;justify-content:space-around;border-top:2px solid #14532d}
#ybLights i{width:12px;height:18px;margin-top:3px;border-radius:50%;animation:ybBlink 1.6s ease-in-out infinite}
#ybSnow{top:0;bottom:0;z-index:9000}
#ybSnow i{position:absolute;top:-24px;font-style:normal;color:#fff;opacity:.75;text-shadow:0 0 6px #bae6fd;animation:ybFall linear infinite}
#ybBar{max-width:560px;margin:72px auto 0;padding:16px 14px;border-radius:18px;border:3px solid #fde68a;box-shadow:0 0 24px #fbbf2477;background:linear-gradient(135deg,#b91c1c,#14532d);color:#fff;display:flex;align-items:center;gap:10px;justify-content:space-between}
#ybBar b{font-size:19px;text-shadow:0 2px 6px #000}
#ybBar button{width:auto;min-height:36px;margin:0;padding:4px 10px;font-size:13px;flex:none;background:#0006;box-shadow:none}
@keyframes ybFly{0%{transform:translate(-260px,0)}45%{transform:translate(110vw,40px)}100%{transform:translate(110vw,40px)}}
@keyframes ybSwing{0%,100%{rotate:6deg}50%{rotate:-6deg}}
@keyframes ybBlink{50%{opacity:.25}}
@keyframes ybFall{to{transform:translate(30px,108vh) rotate(360deg)}}
@media (prefers-reduced-motion:reduce){#ybSnow,#ybSanta{display:none}#ybLights i,.ybHang{animation:none}}
</style>`);
  document.body.insertAdjacentHTML('afterbegin', '<div id="ybBar"><b id="ybText"></b><button type="button" id="ybToggle"></button></div>');
  const bar = document.getElementById('ybBar'), text = document.getElementById('ybText'), toggle = document.getElementById('ybToggle');

  const flakes = (n, chars) => Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37) % 100}%;font-size:${10 + (i % 4) * 4}px;animation-duration:${8 + (i % 6) * 1.7}s;animation-delay:-${(i * 1.3) % 13}s">${chars[i % chars.length]}</i>`).join('');
  // Alt kenar: kar tepeleri, süslü çamlar ve kardan adam (kendi çizimimiz).
  function ground() {
    const tree = (x, k) => `<g transform="translate(${x} ${100 - 92 * k}) scale(${k})"><path d="M30 0L48 28H39L56 54H44L62 80H-2L16 54H4L21 28H12Z" fill="#15803d"/><rect x="25" y="80" width="10" height="12" fill="#78350f"/><circle cx="30" cy="22" r="4" fill="#ef4444"/><circle cx="22" cy="46" r="4" fill="#fbbf24"/><circle cx="40" cy="44" r="4" fill="#38bdf8"/><circle cx="16" cy="70" r="4" fill="#38bdf8"/><circle cx="34" cy="66" r="4" fill="#ef4444"/><circle cx="50" cy="72" r="4" fill="#fbbf24"/></g>`;
    const man = '<g transform="translate(270 38)"><circle cx="20" cy="50" r="19" fill="#f8fafc"/><circle cx="20" cy="22" r="13" fill="#f8fafc"/><rect x="10" y="0" width="20" height="12" fill="#111827"/><rect x="5" y="10" width="30" height="4" fill="#111827"/><circle cx="15" cy="20" r="2" fill="#111827"/><circle cx="25" cy="20" r="2" fill="#111827"/><path d="M20 24l12 3-12 2z" fill="#f97316"/><rect x="8" y="32" width="24" height="6" rx="3" fill="#dc2626"/></g>';
    return `<svg viewBox="0 0 390 120" preserveAspectRatio="xMidYMax slice">${tree(6, 1.1)}${tree(62, 0.75)}${tree(318, 1.15)}${tree(222, 0.6)}${man}<path d="M0 100Q60 80 130 100T260 98T390 94V120H0Z" fill="#e2e8f0"/></svg>`;
  }
  function paint() {
    document.body.classList.toggle('yb', !off);
    document.querySelectorAll('#ybLights,#ybSnow,#ybGround,#ybSanta,.ybHang').forEach(el => el.remove());
    toggle.textContent = off ? '🎄 Süsleri aç' : 'Süsleri kapat';
    if (off) return;
    const colors = ['#ef4444', '#fbbf24', '#22c55e', '#38bdf8'];
    const bulbs = Array.from({ length: 18 }, (_, i) => `<i style="background:${colors[i % 4]};box-shadow:0 0 8px ${colors[i % 4]};animation-delay:-${(i % 4) * 0.4}s"></i>`).join('');
    document.body.insertAdjacentHTML('beforeend', `<div id="ybLights" aria-hidden="true">${bulbs}</div><div id="ybSnow" aria-hidden="true">${flakes(46, ['❄', '❅', '❆', '•'])}</div><div id="ybGround" aria-hidden="true">${ground()}</div><div id="ybSanta" aria-hidden="true">🦌🦌🛷🎅🎁✨</div>${[['4%', 50, '🔴'], ['20%', 34, '⭐'], ['76%', 38, '🔔'], ['94%', 52, '🎁']].map(([left, h, icon], i) => `<div class="ybHang" aria-hidden="true" style="left:${left};height:${h}px;animation-delay:-${i * 0.7}s"><b>${icon}</b></div>`).join('')}`);
  }
  toggle.onclick = () => { off = !off; try { localStorage.setItem('yilbasiKapali', off ? '1' : ''); } catch (e) {} paint(); };

  let before = Date.now() < NEW_YEAR;
  function tick() {
    const left = NEW_YEAR - Date.now();
    if (Date.now() >= END) { off = true; paint(); bar.remove(); clearInterval(timer); return; }
    // Sayaç yalnızca ana sayfada ve lobide görünür; oyun sırasında yer kaplamaz.
    const playing = Boolean(typeof S !== 'undefined' && S && S.phase && S.phase !== 'lobby' && S.phase !== 'end');
    bar.style.display = playing ? 'none' : '';
    // Büyük süsler oyun sırasında soruları ve düğmeleri kapatmasın.
    document.querySelectorAll('#ybGround,#ybSanta,.ybHang').forEach(el => { el.style.display = playing ? 'none' : ''; });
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
