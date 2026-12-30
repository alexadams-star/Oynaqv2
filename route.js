/* Oynaq · Rota Bul ekranı */
(function () {
  'use strict';
  const css = `
.rt-title{text-align:center;font-size:19px;line-height:1.35;margin:4px 0 8px}
.rt-a{color:#f472b6}.rt-b{color:#2dd4bf}
.rt-map{position:relative;border-radius:18px;overflow:hidden;border:1px solid rgba(167,139,250,.28);background:radial-gradient(circle at 50% 40%,#231c45,#141029)}
.rt-map svg{display:block;width:100%;height:auto;aspect-ratio:5/4;max-height:46vh}
.rt-map path{stroke:#0f0b20;stroke-width:1;vector-effect:non-scaling-stroke;stroke-linejoin:round}
.rt-start{fill:#f472b6}.rt-end{fill:#2dd4bf}.rt-good{fill:#22c55e}.rt-near{fill:#f59e0b}.rt-far{fill:#ef4444}.rt-path{fill:#8b5cf6}
.rt-map path.rt-hint{fill:rgba(167,139,250,.08);stroke:#c4b5fd;stroke-width:1.4;stroke-dasharray:5 4}
.rt-grid{stroke:rgba(196,181,253,.11);stroke-width:1;vector-effect:non-scaling-stroke;fill:none}
.rt-zoom{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px}
.rt-zoom button{width:40px;height:40px;min-height:0;margin:0;padding:0;font-size:22px;border-radius:11px;background:#2b2354cc;box-shadow:none}
.rt-row{display:flex;gap:8px;margin-top:10px}
.rt-row input{flex:1;min-width:0;margin:0}
.rt-row button{width:auto;margin:0;white-space:nowrap}
.rt-sug{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.rt-sug button{width:auto;min-height:38px;margin:0;padding:6px 12px;font-size:14px;background:#2b2354;box-shadow:none}
.rt-list{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.rt-list span{padding:5px 11px;border-radius:999px;font-weight:700;font-size:13.5px;color:#0f0b20}
.rt-list .good{background:#22c55e}.rt-list .near{background:#f59e0b}.rt-list .far{background:#ef4444}
@media(min-width:900px){.rt-map svg{max-height:52vh}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const maps = {}, loading = {};
  let draft = '', zoom = 1, roundKey = '';
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');

  function load(key) {
    if (maps[key] || loading[key]) return;
    loading[key] = fetch(`/route-map/${key}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => { maps[key] = data; draw(); })
      .catch(() => setTimeout(() => { delete loading[key]; draw(); }, 2500));
  }

  function mapSVG(m, g) {
    const shapes = new Map();
    (g.hint || []).forEach(id => shapes.set(id, 'hint'));
    (g.path || []).forEach(id => shapes.set(id, 'path'));
    g.guesses.forEach(x => shapes.set(x.id, x.mark));
    shapes.set(g.start, 'start'); shapes.set(g.end, 'end');
    // Uzaktaki kırmızı tahminler de görünsün diye tüm çizilen bölgelere göre kadraj.
    const box = [...shapes.keys()].map(id => m[id].b);
    let x0 = Math.min(...box.map(b => b[0])), y0 = Math.min(...box.map(b => b[1])), x1 = Math.max(...box.map(b => b[2])), y1 = Math.max(...box.map(b => b[3]));
    let w = (x1 - x0) * 1.2 + 16, h = (y1 - y0) * 1.2 + 16;
    if (w / h > 1.25) h = w / 1.25; else w = h * 1.25;
    w /= zoom; h /= zoom;
    const vx = (x0 + x1 - w) / 2, vy = (y0 + y1 - h) / 2;
    const step = w / 6;
    let grid = '';
    for (let i = 1; i < 6; i++) grid += `M${vx + i * step},${vy}v${h}`;
    for (let i = 1; i * step < h; i++) grid += `M${vx},${vy + i * step}h${w}`;
    return `<svg viewBox="${vx} ${vy} ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Rota haritası"><path class="rt-grid" d="${grid}"/>${[...shapes].map(([id, cls]) => `<path class="rt-${cls}" fill-rule="evenodd" d="${m[id].d}"><title>${cls === 'hint' ? '' : esc(m[id].n)}</title></path>`).join('')}</svg>`;
  }

  function suggestions(key, text) {
    const q = fold(text), m = maps[key];
    if (!q || !m) return '';
    const names = Object.values(m).map(x => x.n).filter(n => fold(n).includes(q))
      .sort((a, b) => (fold(a).startsWith(q) ? 0 : 1) - (fold(b).startsWith(q) ? 0 : 1) || a.localeCompare(b, 'tr')).slice(0, 6);
    return names.map(n => `<button type="button" data-n="${esc(n)}" onclick="rtSend(this.dataset.n)">${esc(n)}</button>`).join('');
  }

  window.rtType = el => {
    draft = el.value;
    const box = document.getElementById('rtSug');
    if (box && S && S.route) box.innerHTML = suggestions(S.route.map, draft);
  };
  window.rtSend = value => {
    const el = document.getElementById('rtInp');
    const text = (value || (el && el.value) || '').trim();
    if (!text) return;
    sock.emit('rota:guess', text);
    draft = '';
    if (el) el.value = '';
    const box = document.getElementById('rtSug'); if (box) box.innerHTML = '';
  };
  window.rtZoom = f => { zoom = Math.min(4, Math.max(.4, zoom * f)); draw(); };
  window.rtHint = () => sock.emit('rota:hint');

  window.playRoute = s => {
    const g = s.route, rev = s.phase === 'reveal', head = specialHeader(s, 'Rota Bul');
    if (!g) return `${head}<div class="card msg">⏳ Rota hazırlanıyor…</div>`;
    load(g.map);
    const m = maps[g.map];
    if (!m) return `${head}<div class="card msg">⏳ Harita yükleniyor…</div>`;
    const key = `${s.round}:${g.map}:${g.start}:${g.end}`;
    if (key !== roundKey) { roundKey = key; zoom = 1; draft = ''; }
    const tr = g.map === 'tr', used = g.guesses.length, out = !g.solved && used >= g.max;
    const input = rev ? '' : g.solved ? '<div class="card msg">✅ Rotayı tamamladın! Diğerleri bekleniyor.</div>'
      : out ? '<div class="card msg">Tahmin hakkın bitti. Diğerleri bekleniyor.</div>'
        : `<div class="rt-row"><input id="rtInp" autocomplete="off" autocapitalize="words" maxlength="40" placeholder="${tr ? 'Bir il yaz…' : 'Bir ülke yaz…'}" value="${esc(draft)}" oninput="rtType(this)" onkeydown="if(event.key==='Enter'){event.preventDefault();rtSend()}"><button type="button" onclick="rtSend()">Tahmin (${used + 1}/${g.max})</button></div>
           <div class="rt-sug" id="rtSug">${suggestions(g.map, draft)}</div>
           ${g.hint ? '' : `<button type="button" class="x" onclick="rtHint()">${tr ? 'İl' : 'Ülke'} sınırlarını göster (puanını düşürür)</button>`}`;
    const result = !rev ? '' : `<div class="card"><b>Örnek en kısa rota:</b><div>${g.path.map(id => esc(m[id].n)).join(' → ')}</div></div><div class="card">${((s.rev && s.rev.rows) || []).map(x => `<div class="pl"><b>${esc(x.n)}</b><span>${esc(x.v)}</span><b>+${x.pts}</b></div>`).join('')}</div>`;
    return `${head}<div class="card pop"><div class="rt-title"><b class="rt-a">${esc(m[g.start].n)}</b> ile <b class="rt-b">${esc(m[g.end].n)}</b> arasını bağla</div>
      <p class="mu">${tr ? 'Türkiye illeri' : 'Dünya ülkeleri'} · en az ${g.need} ${tr ? 'il' : 'ülke'} gerekli · ${g.solvedCount}/${s.players.length} kişi tamamladı</p>
      <div class="rt-map">${mapSVG(m, g)}<div class="rt-zoom"><button type="button" aria-label="Yakınlaştır" onclick="rtZoom(1.4)">+</button><button type="button" aria-label="Uzaklaştır" onclick="rtZoom(1/1.4)">−</button></div></div>
      ${input}<div class="rt-list">${g.guesses.map(x => `<span class="${x.mark}">${esc(m[x.id].n)}</span>`).join('')}</div>
      <p class="mu">🟩 En kısa rotada · 🟧 Yakın · 🟥 Uzak</p><p class="mu" style="font-size:11px">Harita: ${tr ? "© OpenStreetMap katkıcıları (ODbL)" : "Natural Earth"}</p></div>${result}`;
  };
})();
