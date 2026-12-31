/* Oynaq · İsim Şehir, Haritada Bul, İki Doğru Bir Yalan, kendi soruların, skor tablosu, gece özeti */
(function () {
  'use strict';
  document.head.insertAdjacentHTML('beforeend', `<style>
.pg-letter{font-size:64px;font-weight:900;text-align:center;line-height:1.1;color:#fbbf24}
.pg-field{display:flex;align-items:center;gap:10px;margin-top:8px}
.pg-field label{width:70px;flex:none;font-weight:800}
.pg-field input,.pg-stack input{flex:1;min-width:0;margin:0}
.pg-stack input{width:100%;margin:5px 0}
.pg-player{margin-top:10px}
.pg-cells{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px}
.pg-cells button{width:auto;min-height:40px;margin:0;padding:5px 11px;font-size:14px;background:#2b2354;box-shadow:none;text-align:left}
.pg-cells button small{display:block;font-size:10.5px;opacity:.7}
.pg-cells button.voted{outline:2px solid #ef4444}
.pg-cells button.out{background:#7f1d1d;text-decoration:line-through}
.pg-table{overflow-x:auto}.pg-table table{width:100%;border-collapse:collapse;font-size:13.5px}
.pg-table td,.pg-table th{white-space:nowrap;padding:6px 5px;border-bottom:1px solid #a78bfa33;text-align:left}
.pg-table small{display:block;color:#fbbf24;font-weight:800}
.pg-map{position:relative;border-radius:18px;overflow:hidden;border:1px solid #a78bfa55;background:#0f2338}
.pg-map svg{display:block;width:100%;height:min(52vh,460px);touch-action:none;cursor:crosshair}
.pg-map path{fill:#3b3466;stroke:#a99cf0;stroke-width:.8;vector-effect:non-scaling-stroke}
.pg-map path.target{fill:#22c55e}
.pg-map circle{fill:#f43f5e;stroke:#fff;stroke-width:2;vector-effect:non-scaling-stroke}
.pg-map text{fill:#fff;font-weight:800;paint-order:stroke;stroke:#000;stroke-width:.18em}
.pg-zoom{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px}
.pg-zoom button{width:40px;height:40px;min-height:0;margin:0;padding:0;font-size:22px;border-radius:11px;background:#2b2354dd;box-shadow:none}
.pg-syl{font-size:72px;font-weight:900;text-align:center;line-height:1.1;color:#fb7185}
.pg-stmt{text-align:left}
.pg-stmt.lie{background:#b91c1c}.pg-stmt.true{background:#15803d}.pg-stmt.picked{outline:3px solid #fbbf24}
.tn-q{text-align:center}.tn-answer{font-size:24px;font-weight:900;text-align:center;margin:12px 0;overflow-wrap:anywhere}
.tn-opt{text-align:left}.tn-opt small{display:block;opacity:.8;font-size:12.5px}.tn-opt.picked{outline:3px solid #fbbf24}.tn-opt.real{background:#15803d}
#ibDial{display:block;width:100%;max-width:440px;margin:6px auto;touch-action:none}
.ib-ends{display:flex;justify-content:space-between;gap:10px;font-weight:900}.ib-ends span{background:#0005;border-radius:10px;padding:6px 10px;max-width:48%}
.ib-range{width:100%;margin:10px 0}
#tnSnow{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9000}
#tnSnow i{position:absolute;top:-24px;font-style:normal;color:#fff;opacity:.45;animation:tnFall linear infinite}
@keyframes tnFall{to{transform:translate(30px,108vh) rotate(360deg)}}
@media (prefers-reduced-motion:reduce){#tnSnow{display:none}}
</style>`);
  const rows = s => `<div class="card">${((s.rev && s.rev.rows) || []).map(x => `<div class="pl"><b>${esc(x.n)}</b><span>${esc(x.v)}</span><b>+${x.pts}</b></div>`).join('') || '<p class="mu">Bu turda puan alan olmadı.</p>'}</div>`;
  let roundKey = '';

  /* ---------- İsim Şehir ---------- */
  let draft = [], saveTimer = 0;
  window.pgType = (i, el) => {
    draft[i] = el.value;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => sock.emit('is:save', draft), 250);
  };
  window.pgReady = () => {
    clearTimeout(saveTimer);
    if (S && S.party && S.party.step === 'write') sock.emit('is:save', draft);
    sock.emit('is:ready');
  };
  window.pgObject = (id, i) => sock.emit('is:object', { id, i });
  function cityGame(s, g) {
    const head = `<div class="pg-letter">${esc(g.letter)}</div>`;
    if (g.step === 'write') {
      return `<div class="card pop">${head}<p class="mu" style="text-align:center">${s.game === 'ikiharf' ? 'Adında bu iki harf de geçen ünlüler yaz. Baş harfleriyse puan 2 kat!' : 'Her kutuya bu harfle başlayan bir kelime yaz.'}</p>
        ${g.cats.map((c, i) => `<div class="pg-field"><label for="is${s.round}_${i}">${c}</label><input id="is${s.round}_${i}" autocomplete="off" autocapitalize="words" enterkeyhint="next" onkeydown="if(event.key==='Enter'){const n=document.getElementById('is${s.round}_${i + 1}');n?n.focus():this.blur()}" maxlength="40" value="${esc(draft[i] || g.mine[i] || '')}" ${g.ready ? 'disabled' : ''} oninput="pgType(${i},this)"></div>`).join('')}
        <button type="button" class="o" onclick="pgReady()" ${g.ready ? 'disabled' : ''}>${g.ready ? 'Diğerleri bekleniyor…' : 'BİTİRDİM'}</button><p class="mu">${g.readyCount}/${s.players.length} kişi bitirdi</p></div>`;
    }
    if (g.step === 'review') {
      return `<div class="card pop">${head}<h3>Geçersiz bulduğun cevaba dokun</h3><p class="mu">Çoğunluk itiraz ederse cevap silinir.</p>
        ${g.review.map(p => `<div class="pg-player"><b>${esc(p.av)} ${esc(p.n)}${p.me ? ' (sen)' : ''}</b><div class="pg-cells">${p.cells.map((c, i) => `<button type="button" class="${c.out || c.bad ? 'out' : ''} ${c.mine ? 'voted' : ''}" ${p.me || c.bad ? 'disabled' : ''} onclick="pgObject('${esc(p.id)}',${i})"><small>${g.cats[i]}${c.votes ? ' · ' + c.votes + ' itiraz' : ''}</small>${esc(c.w || '—')}</button>`).join('')}</div></div>`).join('')}
        <button type="button" class="g" onclick="pgReady()" ${g.ready ? 'disabled' : ''}>${g.ready ? 'Diğerleri bekleniyor…' : 'ONAYLIYORUM'}</button></div>`;
    }
    return `<div class="card pop">${head}<div class="pg-table"><table><tr><th>Oyuncu</th>${g.cats.map(c => `<th>${c}</th>`).join('')}</tr>${(g.table || []).map(p => `<tr><td><b>${esc(p.n)}</b></td>${p.cells.map(c => `<td>${esc(c.w || '—')}<small>${c.pts}</small></td>`).join('')}</tr>`).join('')}</table></div></div>${rows(s)}`;
  }

  /* ---------- Sahte Ansiklopedi ---------- */
  let fake = '';
  window.pgFake = el => { fake = el.value; };
  window.pgFakeSend = () => sock.emit('sa:write', fake);
  window.pgGuess = i => sock.emit('sa:vote', i);
  function bookGame(s, g) {
    const head = `<div class="pg-letter" style="font-size:38px;overflow-wrap:anywhere">${esc(g.word)}</div>`;
    if (g.step === 'write') {
      return `<div class="card pop pg-stack">${head}<p class="mu">Bu kelimeye inandırıcı bir sözlük tanımı uydur.</p>
        <input id="sa${s.round}" autocomplete="off" maxlength="120" placeholder="Senin uydurma tanımın" value="${esc(fake || g.mine)}" oninput="pgFake(this)">
        <button type="button" class="o" onclick="pgFakeSend()">${g.mine ? 'Güncelle' : 'GÖNDER'}</button><p class="mu">${g.mine ? '✅ Gönderildi. ' : ''}${g.sentCount}/${s.players.length} kişi yazdı</p></div>`;
    }
    const done = g.step === 'reveal';
    return `<div class="card pop">${head}<p class="mu">${done ? 'Yeşil olan gerçek tanım.' : g.vote !== null ? 'Cevabın alındı.' : 'Gerçek tanım hangisi?'} · ${g.voteCount} oy</p>
      ${(g.cards || []).map((c, i) => `<button type="button" class="pg-stmt ${done ? (c.real ? 'true' : 'lie') : ''} ${g.vote === i ? 'picked' : ''}" ${done || c.own || g.vote !== null ? 'disabled' : ''} onclick="pgGuess(${i})">${esc(c.t)}${c.own && !done ? ' <small>(seninki)</small>' : ''}${done && !c.real ? `<small> · yazan: ${c.by.map(esc).join(', ')}</small>` : ''}${done && c.voters.length ? `<small> · seçen: ${c.voters.map(esc).join(', ')}</small>` : ''}</button>`).join('')}</div>${done ? rows(s) : ''}`;
  }

  /* ---------- Kelime Bombası ---------- */
  let focused = '';
  const bombId = s => `bm${s.round}_${s.party.turn}`;
  window.pgBomb = () => { const el = document.getElementById(bombId(S)); if (el && el.value.trim()) sock.emit('bm:word', el.value); };
  window.pgVeto = () => sock.emit('bm:veto');
  function bombGame(s, g) {
    if (g.step === 'reveal') return rows(s);
    const c = g.current || {}, id = bombId(s), l = g.last;
    if (c.me && focused !== id) { focused = id; setTimeout(() => { const el = document.getElementById(id); if (el) el.focus(); }, 60); }
    return `<div class="card pop" style="text-align:center">${g.news ? `<p><b>${esc(g.news)}</b></p>` : ''}
      <p class="mu">💣 ${c.me ? '<b>Sıra sende!</b>' : `Sıra: ${esc(c.av)} ${esc(c.n)}`}</p><div class="pg-syl">${esc(g.syl)}</div>
      ${c.me ? `<input id="${id}" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="30" placeholder="İçinde ${esc(g.syl)} geçen kelime" onkeydown="if(event.key==='Enter')pgBomb()"><button type="button" class="o" onclick="pgBomb()">BOMBAYI PASLA</button>` : ''}
      ${l ? `<p>${esc(l.n)}: <b>${esc(l.word)}</b></p>${l.me ? '' : `<button type="button" class="x" onclick="pgVeto()" ${l.mine ? 'disabled' : ''}>Bu kelime değil (${l.votes} itiraz)</button>`}` : ''}</div>
      <div class="card">${g.players.map(p => `<div class="pl"><b>${p.turn ? '💣 ' : ''}${esc(p.av)} ${esc(p.n)}</b><b style="flex:none">${p.lives ? '❤️'.repeat(p.lives) : '💀'}</b></div>`).join('')}</div>`;
  }

  /* ---------- Haritada Bul ---------- */
  const maps = {}, loading = {};
  let view = null, pending = null, drag = null;
  const get = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  function load(key) {
    if (maps[key] || loading[key]) return;
    loading[key] = Promise.all([get(`/route-map/${key}.json`), key === 'world' ? get('/route-map/extra.json') : {}])
      .then(([a, b]) => { maps[key] = { ...a, ...b }; draw(); })
      .catch(() => setTimeout(() => { delete loading[key]; draw(); }, 2500));
  }
  const HOME = { world: { x: -700, y: -500, w: 1600, h: 800 } };
  function home(key, m) {
    if (HOME[key]) return { ...HOME[key] };
    const b = Object.values(m).map(x => x.b);
    const x = Math.min(...b.map(v => v[0])) - 15, y = Math.min(...b.map(v => v[1])) - 15;
    return { x, y, w: Math.max(...b.map(v => v[2])) + 15 - x, h: Math.max(...b.map(v => v[3])) + 15 - y };
  }
  const svgEl = () => document.getElementById('pgSvg');
  function apply() {
    const el = svgEl();
    if (!el || !view) return;
    el.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
    el.querySelectorAll('circle').forEach(c => c.setAttribute('r', view.w / 90));
    el.querySelectorAll('text').forEach(t => t.setAttribute('font-size', view.w / 32));
  }
  function point(e) {
    const el = svgEl(), p = el.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(el.getScreenCTM().inverse());
    return [Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10];
  }
  window.pgDown = e => {
    drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false, scale: svgEl().getScreenCTM().a };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {}
  };
  window.pgMove = e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 9) drag.moved = true;
    if (drag.moved) { view.x = drag.vx - dx / drag.scale; view.y = drag.vy - dy / drag.scale; apply(); }
  };
  window.pgUp = e => {
    const tap = drag && !drag.moved;
    drag = null;
    if (tap && S && S.phase === 'question' && S.party && !S.party.pin) { pending = point(e); draw(); }
  };
  window.pgZoom = f => {
    const c = pending || [view.x + view.w / 2, view.y + view.h / 2];
    view = { w: view.w / f, h: view.h / f, x: c[0] - view.w / f / 2, y: c[1] - view.h / f / 2 };
    apply();
  };
  window.pgConfirm = () => { if (pending) sock.emit('hb:pin', pending); };
  function mapGame(s, g) {
    load(g.map);
    const m = maps[g.map], rev = s.phase === 'reveal';
    if (!m) return '<div class="card msg">⏳ Harita yükleniyor…</div>';
    if (!view) view = home(g.map, m);
    const pins = rev ? g.pins || [] : (g.pin ? [{ at: g.pin }] : pending ? [{ at: pending }] : []);
    const paths = Object.entries(m).map(([id, x]) => `<path fill-rule="evenodd" class="${g.target === id ? 'target' : ''}" d="${x.d}"/>`).join('');
    const marks = pins.map(p => `<circle cx="${p.at[0]}" cy="${p.at[1]}" r="${view.w / 90}"/>${p.n ? `<text x="${p.at[0]}" y="${p.at[1] - view.w / 70}" text-anchor="middle" font-size="${view.w / 32}">${esc(p.n)}</text>` : ''}`).join('');
    return `<div class="card pop"><h2 style="text-align:center">📍 ${esc(g.name)} nerede?</h2>
      <div class="pg-map"><svg id="pgSvg" viewBox="${view.x} ${view.y} ${view.w} ${view.h}" onpointerdown="pgDown(event)" onpointermove="pgMove(event)" onpointerup="pgUp(event)" onpointercancel="pgUp(event)">${paths}${marks}</svg>
      <div class="pg-zoom"><button type="button" aria-label="Yakınlaştır" onclick="pgZoom(1.6)">+</button><button type="button" aria-label="Uzaklaştır" onclick="pgZoom(1/1.6)">−</button></div></div>
      ${rev ? '' : g.pin ? '<div class="card msg">📌 Kaydedildi. Diğerleri bekleniyor.</div>' : `<button type="button" class="o" onclick="pgConfirm()" ${pending ? '' : 'disabled'}>${pending ? 'BURASI! ✔' : 'Haritada yerine dokun'}</button>`}
      <p class="mu">Sürükleyerek gez, +/− ile yakınlaştır. · ${g.count}/${s.players.length} işaretledi · Harita: ${g.map === 'tr' ? '© OpenStreetMap katkıcıları (ODbL)' : 'Natural Earth'}</p></div>${rev ? rows(s) : ''}`;
  }

  /* ---------- İki Doğru Bir Yalan ---------- */
  let texts = ['', '', ''];
  window.pgText = (i, el) => { texts[i] = el.value; };
  window.pgWrite = () => sock.emit('id:write', texts);
  window.pgVote = i => sock.emit('id:vote', i);
  function lieGame(s, g) {
    const inv = s.game === 'ikiyanlis', find = inv ? 'doğru' : 'yalan';
    if (g.step === 'write') {
      const value = i => esc(texts[i] || (g.mine && g.mine[i]) || '');
      return `<div class="card pop pg-stack"><h2>Kendin hakkında yaz</h2><p class="mu">${inv ? 'İki yalan ve bir gerçek.' : 'İki gerçek ve bir yalan.'} Cümlelerin sırası karıştırılacak.</p>
        ${(inv ? ['🤥 Yanlış 1', '🤥 Yanlış 2', '✅ Doğru'] : ['✅ Doğru 1', '✅ Doğru 2', '🤥 Yalan']).map((label, i) => `<label for="id${s.round}_${i}">${label}</label><input id="id${s.round}_${i}" autocomplete="off" maxlength="90" value="${value(i)}" oninput="pgText(${i},this)">`).join('')}
        <button type="button" class="o" onclick="pgWrite()">${g.sent ? 'Güncelle' : 'GÖNDER'}</button><p class="mu">${g.sent ? '✅ Gönderildi. ' : ''}${g.sentCount}/${s.players.length} kişi yazdı</p></div>`;
    }
    if (g.step === 'reveal') return rows(s) + (s.rev && s.rev.x ? `<p class="mu">${esc(s.rev.x)}</p>` : '');
    const w = g.writer || {}, result = g.step === 'result';
    return `<div class="card pop"><p class="mu">${g.index}/${g.total}</p><h2>${esc(w.av)} ${esc(w.n)}${w.me ? ' (sen)' : ''}: hangisi ${find}?</h2>
      ${(g.cards || []).map((c, i) => `<button type="button" class="pg-stmt ${result ? (c.lie !== inv ? 'lie' : 'true') : ''} ${g.vote === i ? 'picked' : ''}" ${result || w.me || g.vote !== null ? 'disabled' : ''} onclick="pgVote(${i})">${result ? (c.lie !== inv ? '🤥 ' : '✅ ') : ''}${esc(c.t)}${result && c.voters.length ? ` <small>· ${c.voters.map(esc).join(', ')}</small>` : ''}</button>`).join('')}
      <p class="mu">${result ? 'Sıradakine geçiliyor…' : w.me ? 'Arkadaşların tahmin ediyor. Belli etme!' : g.vote !== null ? 'Cevabın alındı.' : `${inv ? 'Doğru' : 'Yalan'} olduğunu düşündüğüne dokun.`} · ${g.voteCount} oy</p></div>`;
  }

  /* ---------- Tanıma oyunları (kar efektli) ---------- */
  const COZY = ['tanima', 'kimyazdi', 'uyum'];
  let snowing = false;
  function snow() {
    if (document.getElementById('tnSnow')) return;
    const flakes = Array.from({ length: 24 }, (_, i) => `<i style="left:${(i * 41) % 100}%;font-size:${10 + (i % 4) * 4}px;animation-duration:${7 + (i % 6) * 1.6}s;animation-delay:-${(i * 1.3) % 11}s">❄</i>`).join('');
    document.body.insertAdjacentHTML('beforeend', `<div id="tnSnow" aria-hidden="true">${flakes}</div>`);
    if (!snowing) {
      snowing = true;
      sock.on('s', s => { if (!(s.phase === 'question' || s.phase === 'reveal') || !COZY.includes(s.game)) { const el = document.getElementById('tnSnow'); if (el) el.remove(); } });
    }
  }
  const karneHTML = list => (list && list.length ? `<div class="card"><h2>📋 Karne</h2>${list.map(([a, b]) => `<div class="pl"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>` : '');
  window.tnPick = i => sock.emit('tn:pick', i);
  function pickGame(s, g) {
    const done = g.step === 'reveal', solo = g.game === 'tanima';
    const star = g.star || {};
    const title = solo ? `<p class="mu">⭐ Yıldız: ${esc(star.av)} ${esc(star.n)}${star.me ? ' (sen)' : ''}</p>` : '';
    const hint = done ? '' : solo ? (star.me ? 'Kendi cevabını seç. Arkadaşların bunu tahmin ediyor.' : `${esc(star.n)} ne cevap verirdi?`) : 'Kendi cevabını seç.';
    const opts = g.o.map((o, i) => {
      const names = done && g.by[i].length ? `<small>${g.by[i].map(esc).join(', ')}</small>` : '';
      return `<button type="button" class="pg-stmt tn-opt ${g.mine === i ? 'picked' : ''} ${done && g.real === i ? 'real' : ''}" ${done || g.mine !== null ? 'disabled' : ''} onclick="tnPick(${i})">${done && g.real === i ? '⭐ ' : ''}${esc(o)}${names}</button>`;
    }).join('');
    return `<div class="card pop">${title}<h2 class="tn-q">${esc(g.t)}</h2>${hint ? `<p class="mu">${hint}</p>` : ''}${opts}${done ? '' : `<p class="mu">${g.mine !== null ? '✅ Cevabın alındı. ' : ''}${g.count}/${s.players.length} cevap</p>`}</div>${done ? rows(s) + karneHTML(g.karne) : ''}`;
  }
  let note = '';
  window.kyText = el => { note = el.value; };
  window.kyWrite = () => sock.emit('ky:write', note);
  window.kyVote = id => sock.emit('ky:vote', id);
  function authorGame(s, g) {
    if (g.step === 'reveal') return rows(s) + karneHTML(g.karne);
    if (g.step === 'write') return `<div class="card pop pg-stack"><h2 class="tn-q">${esc(g.t)}</h2><p class="mu">Cevabın isimsiz gösterilecek. Kendini ele verme!</p>
      <input id="ky${s.round}" autocomplete="off" maxlength="90" value="${esc(note || g.mine)}" oninput="kyText(this)">
      <button type="button" class="o" onclick="kyWrite()">${g.mine ? 'Güncelle' : 'GÖNDER'}</button><p class="mu">${g.mine ? '✅ Gönderildi. ' : ''}${g.sentCount}/${s.players.length} kişi yazdı</p></div>`;
    const result = g.step === 'result';
    const body = result ? `<p class="tn-answer">✍️ ${esc(g.author)}</p><p class="mu">${g.right.length ? 'Bilenler: ' + g.right.map(esc).join(', ') : 'Kimse bilemedi!'}</p>`
      : g.own ? '<p class="mu">Bu senin cevabın. Belli etme!</p>'
      : `<p class="mu">Bunu kim yazdı?</p>${g.people.map(p => `<button type="button" class="pg-stmt tn-opt ${g.vote === p.id ? 'picked' : ''}" ${g.vote ? 'disabled' : ''} onclick="kyVote('${esc(p.id)}')">${esc(p.av)} ${esc(p.n)}</button>`).join('')}`;
    return `<div class="card pop"><p class="mu">${g.index}/${g.total} · ${esc(g.t)}</p><p class="tn-answer">“${esc(g.text)}”</p>${body}</div>`;
  }

  /* ---------- İbre Nerede? ---------- */
  let needle = 50, hint = '';
  const xy = (v, radius) => { const a = Math.PI * (1 - v / 100); return [(160 + radius * Math.cos(a)).toFixed(1), (165 - radius * Math.sin(a)).toFixed(1)]; };
  const wedge = (from, to, color) => { const a = xy(Math.max(0, from), 140), b = xy(Math.min(100, to), 140); return `<path d="M160 165 L${a} A140 140 0 0 1 ${b} Z" fill="${color}"/>`; };
  const hand = (v, color, width, id) => { const e = xy(v, 128); return `<line ${id ? `id="${id}"` : ''} x1="160" y1="165" x2="${e[0]}" y2="${e[1]}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`; };
  function dial(g, canMove) {
    const t = g.target;
    const zones = t === null ? '' : wedge(t - 18, t + 18, '#38bdf8') + wedge(t - 10, t + 10, '#22c55e') + wedge(t - 4, t + 4, '#fbbf24');
    const marks = (g.marks || []).map((m, i) => { const at = xy(m.v, 152 - (i % 2) * 34); return hand(m.v, '#f472b6', 2) + `<text x="${at[0]}" y="${at[1]}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${esc(m.n)}</text>`; }).join('');
    const own = canMove ? hand(needle, '#f43f5e', 6, 'ibHand') : g.mine !== null && !g.marks ? hand(g.mine, '#f43f5e', 6) : '';
    return `<svg id="ibDial" viewBox="0 0 320 182" ${canMove ? 'onpointerdown="ibPoint(event)" onpointermove="ibPoint(event)"' : ''}>
      <path d="M12 165 A148 148 0 0 1 308 165 Z" fill="#2b2354" stroke="#a78bfa" stroke-width="3"/>${zones}${marks}${own}<circle cx="160" cy="165" r="13" fill="#fbbf24"/></svg>
      <div class="ib-ends"><span>← ${esc(g.left)}</span><span>${esc(g.right)} →</span></div>`;
  }
  window.ibMove = v => {
    needle = Math.max(0, Math.min(100, Math.round(+v)));
    const line = document.getElementById('ibHand'), range = document.getElementById('ibRange'), e = xy(needle, 128);
    if (line) { line.setAttribute('x2', e[0]); line.setAttribute('y2', e[1]); }
    if (range) range.value = needle;
  };
  window.ibPoint = e => {
    if (e.type === 'pointermove' && !e.buttons) return;
    const box = e.currentTarget.getBoundingClientRect(), k = 320 / box.width;
    const x = (e.clientX - box.left) * k - 160, y = 165 - (e.clientY - box.top) * k;
    ibMove(100 * (1 - Math.atan2(Math.max(0, y), x) / Math.PI));
  };
  window.ibText = el => { hint = el.value; };
  window.ibSend = () => sock.emit('ib:clue', hint);
  window.ibConfirm = () => sock.emit('ib:guess', needle);
  function dialGame(s, g) {
    const giver = g.giver || {}, done = g.step === 'reveal', me = giver.me;
    const canMove = g.step === 'guess' && !me && g.mine === null;
    const who = `<p class="mu">🎙️ Anlatıcı: ${esc(giver.av)} ${esc(giver.n)}${me ? ' (sen)' : ''}</p>`;
    const clue = g.clue ? `<p class="tn-answer">“${esc(g.clue)}”</p>` : `<p class="tn-answer mu">${me ? 'İpucunu yaz' : esc(giver.n) + ' ipucu düşünüyor…'}</p>`;
    let under = '';
    if (g.step === 'clue' && me) under = `<p class="mu">Sarı bölge senin hedefin. Ölçekte tam oraya denk gelen bir örnek yaz. Sayı kullanmak yasak.</p>
      <input id="ib${s.round}" autocomplete="off" maxlength="60" placeholder="Örn. bir eşya, olay, kişi tipi…" value="${esc(hint)}" oninput="ibText(this)"><button type="button" class="o" onclick="ibSend()">İPUCUNU GÖNDER</button>`;
    else if (canMove) under = `<input id="ibRange" class="ib-range" type="range" min="0" max="100" value="${needle}" aria-label="İbreyi ayarla" oninput="ibMove(this.value)"><button type="button" class="o" onclick="ibConfirm()">BURASI! ✔</button>`;
    else if (g.step === 'guess') under = `<p class="mu">${me ? 'Tahminler geliyor. Belli etme!' : '✅ Tahminin alındı.'} · ${g.count} tahmin</p>`;
    return `<div class="card pop pg-stack">${who}${clue}${dial(g, canMove)}${under}</div>${done ? rows(s) : ''}`;
  }

  window.PARTY_GAMES = ['ibre', 'tanima', 'kimyazdi', 'uyum', 'ansiklopedi', 'bomba', 'ikiharf', 'isimsehir', 'haritabul', 'ikidogru', 'ikiyanlis'];
  window.playParty = s => {
    const g = s.party, title = { ibre: 'İbre Nerede?', tanima: 'Beni Ne Kadar Tanıyorsun?', kimyazdi: 'Kim Yazdı?', uyum: 'İkili Uyum', ansiklopedi: 'Sahte Ansiklopedi', bomba: 'Kelime Bombası', ikiharf: 'İki Harf Bir Ünlü', isimsehir: 'İsim Şehir', haritabul: 'Haritada Bul', ikidogru: 'İki Doğru Bir Yalan', ikiyanlis: 'İki Yanlış Bir Doğru' }[s.game];
    const head = s.game === 'bomba' ? `${mixBanner(s)}<div class="mu">Tur ${s.round}/${s.cfg.rounds || '∞'} · ${title}</div>` : specialHeader(s, title);
    if (!g) return `${head}<div class="card msg">⏳ Hazırlanıyor…</div>`;
    const key = `${s.code}:${s.round}:${s.game}:${g.name || g.letter || ''}`;
    if (key !== roundKey) { roundKey = key; draft = []; texts = ['', '', '']; fake = ''; view = null; pending = null; drag = null; note = ''; needle = 50; hint = ''; }
    if (g.game === 'ibre') return head + dialGame(s, g);
    if (COZY.includes(s.game)) snow();
    if (g.game === 'tanima' || g.game === 'uyum') return head + pickGame(s, g);
    if (g.game === 'kimyazdi') return head + authorGame(s, g);
    return head + (g.game === 'ansiklopedi' ? bookGame(s, g) : g.game === 'bomba' ? bombGame(s, g) : g.game === 'isimsehir' || g.game === 'ikiharf' ? cityGame(s, g) : g.game === 'haritabul' ? mapGame(s, g) : lieGame(s, g));
  };

  /* ---------- Odaya özel sorular ---------- */
  let form = ['', '', '', '', ''], open = false;
  window.pgForm = (i, el) => { form[i] = el.value; };
  window.pgToggle = () => { open = !open; draw(); };
  // Bu dosya ana koddan önce yüklenir; "sock" ilk kullanımda hazırdır.
  let listening = false;
  window.pgAdd = () => {
    if (!listening) { listening = true; sock.on('custom:ok', () => { form = ['', '', '', '', '']; document.querySelectorAll('[data-own]').forEach(el => { el.value = ''; }); }); }
    sock.emit('custom:add', { t: form[0], o: form.slice(1) });
  };
  window.pgDel = id => sock.emit('custom:del', id);
  window.customHTML = s => {
    const list = s.custom || [];
    const labels = ['Sorun (örn. “Ahmet en çok neye geç kalır?”)', '✅ Doğru cevap', '❌ Yanlış cevap 1', '❌ Yanlış cevap 2 (istersen)', '❌ Yanlış cevap 3 (istersen)'];
    return `<div class="card pg-stack"><h2>✍️ Kendi sorunu ekle</h2><p class="mu">Bu sorular “Bizim Sorular” oyununda sorulur. Odada ${list.length} soru var.</p>
      <button type="button" class="x" onclick="pgToggle()">${open ? 'Kapat' : 'Soru ekle'}</button>
      ${open ? labels.map((l, i) => `<input data-own id="own${i}" placeholder="${l}" autocomplete="off" maxlength="${i ? 60 : 140}" value="${esc(form[i])}" oninput="pgForm(${i},this)">`).join('') + '<button type="button" class="o" onclick="pgAdd()">Soruyu kaydet</button>' : ''}
      ${list.map(q => `<div class="pl"><b>${q.t ? esc(q.t) : esc(q.byName) + ' bir soru ekledi'}</b>${q.can ? `<button type="button" class="x kick" aria-label="Soruyu sil" onclick="pgDel('${esc(q.id)}')">✕</button>` : ''}</div>`).join('')}</div>`;
  };

  /* ---------- Haftalık skor tablosu ---------- */
  let board = null, asked = 0;
  window.weeklyHTML = () => {
    if (Date.now() - asked > 30000) {
      asked = Date.now();
      get('/skor.json').then(d => { board = d; draw(); }).catch(() => {});
    }
    const top = (board && board.top) || [];
    return `<div class="card"><h2>🏆 Haftanın skor tablosu</h2>${top.length ? top.map((p, i) => `<div class="pl"><span>${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="av">${esc(p.av)}</span><b>${esc(p.name)}</b><span>${p.games} oyun · ${p.wins} galibiyet</span><b style="flex:none">${p.pts}</b></div>`).join('') : '<p class="mu">Bu hafta henüz skor yok. En az 2 kişilik bir oyun bitirince burada görünür.</p>'}</div>`;
  };

  /* ---------- Gece özeti ---------- */
  function picture(list) {
    const c = document.createElement('canvas'), W = 1080, H = 1350;
    c.width = W; c.height = H;
    const g = c.getContext('2d'), bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#2a1a5e'); bg.addColorStop(1, '#0f0b20');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const text = (t, x, y, size, color, align) => { g.font = `800 ${size}px system-ui, sans-serif`; g.fillStyle = color || '#fff'; g.textAlign = align || 'left'; g.fillText(t, x, y); };
    text('Oynaq · Gece Özeti', W / 2, 110, 64, '#fbbf24', 'center');
    text(new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, 165, 32, '#b9b3d6', 'center');
    list.slice(0, 8).forEach((p, i) => {
      const y = 245 + i * 98;
      g.fillStyle = i ? '#ffffff12' : '#fbbf2433';
      g.fillRect(60, y - 55, W - 120, 82);
      text(`${['🥇', '🥈', '🥉'][i] || i + 1 + '.'}  ${p.av} ${p.name}`, 85, y, 40);
      text(`${p.right} doğru · ${p.wrong} yanlış`, 760, y, 28, '#b9b3d6', 'right');
      text(String(p.pts), W - 85, y, 42, '#fbbf24', 'right');
    });
    // Eşitlikte tüm isimler yazılır; herkes eşitse o satır hiç gösterilmez.
    const top = (key, pickBest, ok) => {
      const pool = list.filter(ok);
      if (!pool.length) return null;
      const value = pickBest(...pool.map(p => p[key])), who = pool.filter(p => p[key] === value);
      return who.length === list.length && list.length > 1 ? null : { name: who.map(p => p.name).join(', '), value };
    };
    const fast = top('fast', Math.min, p => p.fast !== null), right = top('right', Math.max, p => p.right > 0), wrong = top('wrong', Math.max, p => p.wrong > 0);
    [fast && `⚡ En hızlı: ${fast.name} (${fast.value.toLocaleString('tr-TR')} sn)`, right && `🧠 En çok bilen: ${right.name} (${right.value})`, wrong && `🙈 En çok yanılan: ${wrong.name} (${wrong.value})`]
      .filter(Boolean).forEach((line, i) => text(line, W / 2, 1100 + i * 70, 38, '#fff', 'center'));
    return c;
  }
  window.pgShare = () => {
    if (!S || !S.night || !S.night.length) return;
    picture(S.night).toBlob(blob => {
      const file = new File([blob], 'oynaq-gece-ozeti.png', { type: 'image/png' });
      const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') save(); });
      else save();
    });
  };
  window.nightHTML = s => karneHTML(s.karne) + (s.night && s.night.length
    ? `<div class="card"><h2>📸 Gece özeti</h2><p class="mu">En hızlı, en çok bilen ve en çok yanılan tek görselde.</p><button type="button" class="g" onclick="pgShare()">Görseli paylaş / kaydet</button></div>` : '');
})();
