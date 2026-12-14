/* ===================================================================
   Tahmin Arenası · yeni görsel katman (arena.js)
   Mini oyunlar ve puanlama (server.js) AYNI kalır:
     0 · Top Sayısı Tahmini   — 7 sn, ekrandaki topları say
     1 · Top Atış Yörüngesi   — atışın düşeceği yeri 0–100 ölçeğinde işaretle
     2 · Açı Tahmini          — çubuğu hedef açıya getir (0° solda, 180° sağda)
     3 · Yüzdelik Kesim       — şeridi hedef yüzdeden kes
   Burada yalnızca çizim + sürükle-bırak kontrolleri vardır.
   Dış bağımlılıklar (index.html'den): S, sock, $, esc
   =================================================================== */
(function () {
  'use strict';

  const STAGES = [
    { k: 'balls',      ico: '🎱', n: 'Top Sayısı', full: 'Top Sayısı Tahmini', unit: ' top' },
    { k: 'trajectory', ico: '🏹', n: 'Atış',       full: 'Top Atış Yörüngesi', unit: '%' },
    { k: 'angle',      ico: '📐', n: 'Açı',        full: 'Açı Tahmini',        unit: '°' },
    { k: 'percent',    ico: '✂️', n: 'Kesim',      full: 'Yüzdelik Kesim',     unit: '%' }
  ];
  const PAL = ['#f472b6', '#60a5fa', '#fbbf24', '#a78bfa', '#fb923c', '#22d3ee', '#f87171', '#a3e635', '#e879f9', '#2dd4bf'];
  const HUES = [205, 265, 325, 32, 150, 55];
  const DEFAULT = { trajectory: 50, angle: 90, percent: 50 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const AR = window.AR = { key: '', val: null };

  const pinColor = (row, i) => row.c || PAL[i % PAL.length];
  const unitText = (v, unit) => unit === 'top' ? `${v} top` : `${v}${unit || ''}`;

  /* ------------------------- başlık / süre ------------------------- */
  function head(stage, a, rev, prompt) {
    const st = STAGES[stage];
    const steps = STAGES.map((x, i) =>
      `<span class="ar-step ${i < stage ? 'done' : i === stage ? 'now' : ''}"><b>${x.ico}</b><em>${x.n}</em></span>`).join('');
    const rounds = Number(a.roundsPerMini || 1);
    return `<div class="ar-steps">${steps}</div>
      <div class="ar-title"><h3>${st.full}</h3>${rounds > 1 ? `<span class="ar-chip">Tur ${Number(a.repeat || 0) + 1}/${rounds}</span>` : ''}</div>
      ${!rev && prompt ? `<p class="ar-prompt">${esc(prompt)}</p>` : ''}
      ${rev ? '' : `<div class="ar-timerow"><div class="ar-barbox"><div class="bar" id="bar"></div></div><p class="ar-t" id="t"></p></div>`}`;
  }

  /* ------------------------- iğneler (oyuncu tahminleri) ------------------------- */
  // pozisyonlar: yüzde (0–100) cinsinden. Komşular farklı yüksekliğe yerleşir.
  function pinsHTML(rows, toPct) {
    const list = rows.map((r, i) => ({ r, i })).filter(x => !x.r.missed && Number.isFinite(Number(x.r.v)))
      .sort((p, q) => Number(p.r.v) - Number(q.r.v));
    if (!list.length) return '';
    const lanes = Math.min(3, list.length);
    const ph = 30 + 6 + (lanes - 1) * 32 + 6;
    return `<div class="ar-pinbox" style="--ph:${ph}px">${list.map((x, k) => {
      const lane = k % 3;
      return `<div class="ar-pin" style="--x:${clamp(toPct(Number(x.r.v)), 0, 100)}%;--c:${pinColor(x.r, x.i)};--stem:${6 + lane * 32}px;--d:${(.15 + x.i * .07).toFixed(2)}s"><span>${x.r.av || '🙂'}</span></div>`;
    }).join('')}</div>`;
  }

  /* ------------------------- 1 · Top Sayısı ------------------------- */
  function ballsVisual(a) {
    const balls = (a.balls || []).map(b => {
      const id = Number(b.id) || 0;
      const size = 14 + ((id * 7) % 6);
      return `<i style="--x:${Number(b.x)}%;--y:${Number(b.y)}%;--s:${size}px;--h:${HUES[(id * 5) % HUES.length]};--d:${(id % 14) * 22}ms"></i>`;
    }).join('');
    return `<div class="ar-balls" role="img" aria-label="Dağınık toplar">${balls}</div>`;
  }
  function ballsReveal(a, rows) {
    const t = Number(a.target);
    const toPct = v => v / 150 * 100;
    return `<div class="ar-numline">${pinsHTML(rows, toPct)}<div class="ar-nltrack"><i class="ar-nltarget" style="--t:${toPct(t)}%"></i></div>
      <div class="ar-ends"><span>0</span><span>50</span><span>100</span><span>150</span></div></div>`;
  }
  function ballsControl() {
    const v = AR.val == null ? '' : AR.val;
    return `<div class="ar-controls"><div class="ar-stepper">
        <button type="button" onclick="arStep(-5)" aria-label="5 azalt">−5</button>
        <button type="button" onclick="arStep(-1)" aria-label="1 azalt">−1</button>
        <input id="ans" type="number" min="0" max="150" inputmode="numeric" placeholder="?" value="${esc(String(v))}" oninput="AR.val=this.value===''?null:Number(this.value)" aria-label="Top sayısı tahmini">
        <button type="button" onclick="arStep(1)" aria-label="1 artır">+1</button>
        <button type="button" onclick="arStep(5)" aria-label="5 artır">+5</button>
      </div>
      <button class="ar-lock" type="button" onclick="arLockBalls()">🔒 TAHMİNİ KİLİTLE</button></div>`;
  }

  /* ------------------------- 2 · Yörünge ------------------------- */
  // Geometri server.js ile birebir aynıdır: başlangıç (34,126), yer çizgisi y=140,
  // 0..100 ölçeği x=20..300 arasına yayılır; düşüş x = 20 + hedef*2.8, y = 134.
  const gx = v => 20 + v * 2.8;
  function trajFullPath(target, launch) {
    const x0 = 34, y0 = 126, x2 = gx(target), y2 = 134;
    const x1 = clamp((x0 + x2) / 2, 48, 280);
    const y1 = Math.max(8, y0 - (48 + launch * .92));
    return { d: `M${x0} ${y0} Q${x1.toFixed(1)} ${y1.toFixed(1)} ${x2.toFixed(1)} ${y2}`, x2, y2 };
  }
  function sceneBase(launch) {
    const stars = [[28, 22], [64, 48], [98, 16], [140, 34], [188, 14], [236, 40], [270, 20], [300, 54], [214, 70], [118, 70], [48, 86]]
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? .9 : 1.4}" fill="#fff" opacity="${i % 2 ? .5 : .85}"/>`).join('');
    let ticks = '';
    for (let u = 0; u <= 100; u += 10) {
      const x = gx(u), major = u % 50 === 0;
      ticks += `<line x1="${x}" y1="140" x2="${x}" y2="${major ? 150 : 146}" stroke="#bcd0ff" stroke-width="${major ? 2 : 1.2}" opacity="${major ? .9 : .5}"/>`;
    }
    const lab = [0, 50, 100].map(u => `<text x="${gx(u)}" y="165" text-anchor="middle" font-size="10" fill="#bcd0ff">${u}</text>`).join('');
    const ang = clamp(Number(launch) || 40, 0, 90);
    const cannon = `<g><g transform="rotate(${-ang} 34 126)"><rect x="24" y="119" width="32" height="14" rx="6" fill="#64748b"/><rect x="50" y="117" width="8" height="18" rx="3" fill="#94a3b8"/></g>
      <circle cx="34" cy="132" r="11" fill="#334155" stroke="#94a3b8" stroke-width="2"/><circle cx="34" cy="132" r="3.5" fill="#94a3b8"/></g>`;
    return `<defs>
        <linearGradient id="arSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset=".65" stop-color="#25306e"/><stop offset="1" stop-color="#3b3f8f"/></linearGradient>
        <linearGradient id="arGnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f6f54"/><stop offset=".12" stop-color="#14503d"/><stop offset="1" stop-color="#0a2a23"/></linearGradient>
        <radialGradient id="arBall" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/></radialGradient>
      </defs>
      <rect width="320" height="180" fill="url(#arSky)"/>${stars}
      <circle cx="268" cy="34" r="15" fill="#fef3c7" opacity=".92"/><circle cx="262" cy="30" r="15" fill="#25306e"/>
      <rect y="140" width="320" height="40" fill="url(#arGnd)"/><line x1="0" y1="140" x2="320" y2="140" stroke="#4ade80" stroke-width="2" opacity=".6"/>
      <line x1="20" y1="140" x2="300" y2="140" stroke="#bcd0ff" stroke-width="2" opacity=".7"/>${ticks}${lab}${cannon}`;
  }
  const flag = (c, x) => `<g transform="translate(${x} 0)"><ellipse cx="0" cy="140" rx="10" ry="3.2" fill="${c}" opacity=".5"/>
      <line x1="0" y1="140" x2="0" y2="110" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M0 110 L17 116.5 L0 123 Z" fill="${c}"/></g>`;

  function trajVisual(a, locked) {
    const f = a.flight || {};
    const v = AR.val == null ? DEFAULT.trajectory : AR.val;
    const handler = locked ? '' : ' onpointerdown="arDrag(event,\'trajectory\')"';
    return `<svg class="ar-scene${locked ? ' static' : ''}" viewBox="0 0 320 180" role="img" aria-label="Topun yarım kalan atış yörüngesi"${handler}>
      ${sceneBase(a.launchAngle)}
      <path d="${esc(f.d || 'M34 126 Q92 18 150 55')}" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-linecap="round" class="ar-flight" opacity=".95"/>
      <circle cx="${Number(f.x || 150)}" cy="${Number(f.y || 55)}" r="9" fill="#7dd3fc" class="ar-ping" opacity=".6"/>
      <circle cx="${Number(f.x || 150)}" cy="${Number(f.y || 55)}" r="7.5" fill="url(#arBall)" stroke="#fff" stroke-width="1.5"/>
      <text x="${Number(f.x || 150) + 13}" y="${Number(f.y || 55) - 8}" font-size="15" fill="#fde68a">?</text>
      <g id="arPin" transform="translate(${gx(v).toFixed(1)} 0)">
        <ellipse cx="0" cy="140" rx="10" ry="3.2" fill="#fbbf24" opacity=".55"/>
        <line x1="0" y1="140" x2="0" y2="110" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/><path d="M0 110 L17 116.5 L0 123 Z" fill="#fbbf24"/>
      </g></svg>`;
  }
  function trajReveal(a, rows) {
    const t = Number(a.target);
    const p = trajFullPath(t, Number(a.launchAngle) || 40);
    const list = rows.map((r, i) => ({ r, i })).filter(x => !x.r.missed && Number.isFinite(Number(x.r.v))).sort((m, n) => Number(m.r.v) - Number(n.r.v));
    const pins = list.map((x, k) => {
      const px = gx(clamp(Number(x.r.v), 0, 100)), lane = k % 3, y = 128 - lane * 20, c = pinColor(x.r, x.i);
      return `<g class="ar-appear" style="animation-delay:${(1.2 + x.i * .07).toFixed(2)}s"><line x1="${px}" y1="140" x2="${px}" y2="${y + 9}" stroke="${c}" stroke-width="1.6" opacity=".85"/>
        <circle cx="${px}" cy="${y}" r="10" fill="#0b0f24" stroke="${c}" stroke-width="2"/><text x="${px}" y="${y + 4.6}" text-anchor="middle" font-size="12.5">${x.r.av || '🙂'}</text></g>`;
    }).join('');
    return `<svg class="ar-scene static" viewBox="0 0 320 180" role="img" aria-label="Topun gerçek yörüngesi">
      ${sceneBase(a.launchAngle)}
      <path d="${p.d}" pathLength="1" fill="none" stroke="#34d399" stroke-width="4" stroke-linecap="round" class="ar-draw"/>
      <g class="ar-appear" style="animation-delay:1.2s">${flag('#34d399', p.x2)}</g>
      <circle r="8" fill="url(#arBall)" stroke="#fff" stroke-width="1.5"><animateMotion dur="1.25s" begin="0.15s" fill="freeze" path="${p.d}" calcMode="spline" keyTimes="0;1" keySplines=".25 .1 .3 1"/></circle>
      ${pins}</svg>`;
  }
  function trajControl() {
    const v = AR.val == null ? DEFAULT.trajectory : AR.val;
    return `<div class="ar-controls"><input id="arenaVal" class="ar-range" type="range" min="0" max="100" value="${v}" oninput="arSet('trajectory',this.value)" aria-label="Düşüş noktası">
      <button class="ar-lock" type="button" onclick="sendArena()">🔒 DÜŞÜŞ NOKTASINI KİLİTLE</button></div>`;
  }

  /* ------------------------- 3 · Açı ------------------------- */
  // 0° solda, 180° sağda (oyunun eski ölçüsüyle aynı); çubuk dikeyken 90°.
  const CX = 150, CY = 150, R = 108;
  const polar = (deg, r) => [CX - r * Math.cos(deg * Math.PI / 180), CY - r * Math.sin(deg * Math.PI / 180)];
  function wedge(v) {
    const [ex, ey] = polar(v, 70);
    return `M${CX} ${CY} L${CX - 70} ${CY} A70 70 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)} Z`;
  }
  function dialBase(showTop) {
    const [t0x, t0y] = polar(0, R + 6), [t0bx, t0by] = polar(0, R + 14);
    const [t9x, t9y] = polar(90, R + 6), [t9bx, t9by] = polar(90, R + 14);
    const [t18x, t18y] = polar(180, R + 6), [t18bx, t18by] = polar(180, R + 14);
    return `<defs><linearGradient id="arArc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b82f6"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
        <radialGradient id="arDialBg" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#2a3578"/><stop offset="1" stop-color="#0d1330"/></radialGradient></defs>
      <rect width="300" height="182" rx="18" fill="url(#arDialBg)"/>
      <path d="M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}" fill="none" stroke="url(#arArc)" stroke-width="12" stroke-linecap="round" opacity=".45"/>
      <path d="M${CX - 62} ${CY} A62 62 0 0 1 ${CX + 62} ${CY}" fill="none" stroke="#ffffff" stroke-width="1" stroke-dasharray="3 6" opacity=".22"/>
      <line x1="18" y1="${CY}" x2="282" y2="${CY}" stroke="#cbd5ff" stroke-width="2" opacity=".55"/>
      <line x1="${t0x}" y1="${t0y}" x2="${t0bx}" y2="${t0by}" stroke="#cbd5ff" stroke-width="2"/><line x1="${t9x}" y1="${t9y}" x2="${t9bx}" y2="${t9by}" stroke="#cbd5ff" stroke-width="2"/><line x1="${t18x}" y1="${t18y}" x2="${t18bx}" y2="${t18by}" stroke="#cbd5ff" stroke-width="2"/>
      <text x="${CX - R}" y="171" text-anchor="middle" font-size="11" fill="#cbd5ff" font-weight="800">0°</text>
      <text x="${CX + R}" y="171" text-anchor="middle" font-size="11" fill="#cbd5ff" font-weight="800">180°</text>
      ${showTop === false ? '' : `<text x="${CX}" y="17" text-anchor="middle" font-size="11" fill="#cbd5ff" font-weight="800">90°</text>`}`;
  }
  function angleVisual(locked) {
    const v = AR.val == null ? DEFAULT.angle : AR.val;
    const handler = locked ? '' : ' onpointerdown="arDrag(event,\'angle\')"';
    return `<svg class="ar-scene ar-dial${locked ? ' static' : ''}" viewBox="0 0 300 182" role="img" aria-label="Açı kadranı"${handler}>
      ${dialBase()}
      <path id="arWedge" d="${wedge(v)}" fill="#60a5fa" opacity=".16"/>
      <g id="arRod" transform="rotate(${v - 90} ${CX} ${CY})">
        <line x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY - R + 12}" stroke="#93c5fd" stroke-width="6" stroke-linecap="round"/>
        <circle class="ar-knob" cx="${CX}" cy="${CY - R + 12}" r="13" fill="#fde68a" stroke="#fff" stroke-width="3"/>
      </g>
      <circle cx="${CX}" cy="${CY}" r="9" fill="#f59e0b" stroke="#fff" stroke-width="2.5"/></svg>`;
  }
  function angleReveal(a, rows) {
    const t = clamp(Number(a.target), 0, 180);
    const list = rows.map((r, i) => ({ r, i })).filter(x => !x.r.missed && Number.isFinite(Number(x.r.v)));
    const lines = list.map(x => {
      const v = clamp(Number(x.r.v), 0, 180), c = pinColor(x.r, x.i);
      const [lx, ly] = polar(v, R - 6), [ax, ay] = polar(v, R + 2);
      return `<g class="ar-appear" style="animation-delay:${(.5 + x.i * .07).toFixed(2)}s"><line x1="${CX}" y1="${CY}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${c}" stroke-width="2" stroke-dasharray="4 3" opacity=".9"/>
        <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="11" fill="#0b0f24" stroke="${c}" stroke-width="2"/><text x="${ax.toFixed(1)}" y="${(ay + 4.6).toFixed(1)}" text-anchor="middle" font-size="13">${x.r.av || '🙂'}</text></g>`;
    }).join('');
    const [tx, ty] = polar(t, R - 6);
    return `<svg class="ar-scene static" viewBox="0 0 300 182" role="img" aria-label="Gerçek açı ${t} derece">
      ${dialBase(false)}
      <path d="${wedge(t)}" fill="#34d399" opacity=".2"/>
      <line x1="${CX}" y1="${CY}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="#34d399" stroke-width="6" stroke-linecap="round" pathLength="1" class="ar-draw"/>
      <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="9" fill="#34d399" stroke="#fff" stroke-width="2.5" class="ar-appear" style="animation-delay:.5s"/>
      ${lines}<circle cx="${CX}" cy="${CY}" r="9" fill="#f59e0b" stroke="#fff" stroke-width="2.5"/></svg>`;
  }
  function angleControl() {
    const v = AR.val == null ? DEFAULT.angle : AR.val;
    return `<div class="ar-controls"><input id="arenaVal" class="ar-range" type="range" min="0" max="180" value="${v}" oninput="arSet('angle',this.value)" aria-label="Açı">
      <button class="ar-lock" type="button" onclick="sendArena()">🔒 AÇIYI KİLİTLE</button></div>`;
  }

  /* ------------------------- 4 · Yüzdelik kesim ------------------------- */
  function percentVisual(locked) {
    const v = AR.val == null ? DEFAULT.percent : AR.val;
    const handler = locked ? '' : ' onpointerdown="arDrag(event,\'percent\')"';
    return `<div class="ar-stripwrap${locked ? ' static' : ''}"${handler}>
      <div class="ar-strip" id="arStrip" style="--p:${v}%"><div class="ar-fill"></div><div class="ar-handle"><b>✂️</b></div></div>
      <div class="ar-ends"><span>0%</span><span>100%</span></div></div>`;
  }
  function percentReveal(a, rows) {
    const t = Number(a.target);
    return `<div class="ar-stripwrap static rev" style="padding-top:6px">${pinsHTML(rows, v => v)}
      <div class="ar-strip" style="--p:${t}%"><div class="ar-fill"></div><div class="ar-truthline" style="--t:${t}%"><b>🎯 %${t}</b></div></div>
      <div class="ar-ends" style="margin-top:34px"><span>0%</span><span>100%</span></div></div>`;
  }
  function percentControl() {
    const v = AR.val == null ? DEFAULT.percent : AR.val;
    return `<div class="ar-controls"><input id="arenaVal" class="ar-range" type="range" min="0" max="100" value="${v}" oninput="arSet('percent',this.value)" aria-label="Kesim noktası">
      <button class="ar-lock" type="button" onclick="sendArena()">✂️ KESİM NOKTASINI KİLİTLE</button></div>`;
  }

  /* ------------------------- sonuç listesi ------------------------- */
  function resultsHTML(rows) {
    if (!rows.length) return '<p class="mu ar-note">Kimse tahmin vermedi.</p>';
    return `<div class="ar-results">${rows.map((row, i) => {
      const miss = !!row.missed;
      const rank = miss ? '—' : row.winner ? '🥇' : String(i + 1);
      const c = pinColor(row, i);
      return `<div class="ar-row${row.winner && !miss ? ' win' : ''}${miss ? ' miss' : ''}" style="--d:${(.2 + i * .08).toFixed(2)}s">
        <span class="ar-rank">${rank}</span><span class="av">${row.av || '🙂'}</span>
        <div class="ar-who"><b style="color:${row.c || 'inherit'}">${esc(row.n)}</b>
          <small>${miss ? 'Cevap vermedi' : `Tahmin <u>${esc(unitText(row.v, row.unit))}</u> · Hata ${esc(unitText(row.diff, row.unit))}`}</small>
          ${miss ? '' : `<div class="ar-meter"><i style="width:${clamp((row.pts || 0) / 5, 0, 100)}%;background:linear-gradient(90deg,${c},#34d399)"></i></div>`}</div>
        <strong class="ar-pts">+${row.pts || 0}</strong></div>`;
    }).join('')}</div>`;
  }

  /* ------------------------- ana çizici ------------------------- */
  window.arenaUI = function (s, q, rev) {
    const a = (q && q.arena) || {};
    const stage = clamp(Number(a.stage || 0), 0, 3);
    const kind = a.kind || STAGES[stage].k;
    const key = String(s.round) + ':' + stage + ':' + Number(a.repeat || 0);
    if (AR.key !== key) { AR.key = key; AR.val = null; }
    const locked = !!s.mine;
    const rows = ((s.rev && s.rev.rows) || []);

    if (rev) {
      const t = a.target;
      const visual = kind === 'balls' ? ballsReveal(a, rows) : kind === 'trajectory' ? trajReveal(a, rows) : kind === 'angle' ? angleReveal(a, rows) : percentReveal(a, rows);
      return `<div class="ar">${head(stage, a, true)}${visual}
        <div class="ar-truth"><small>GERÇEK<br>DEĞER</small><strong>${esc(String(t))}${stage === 0 ? '<span style="font-size:.5em"> top</span>' : stage === 2 ? '°' : '%'}</strong></div>
        ${s.rev && s.rev.x ? `<p class="mu ar-note">${esc(s.rev.x)}</p>` : ''}${resultsHTML(rows)}</div>`;
    }

    let visual = '', control = '';
    if (kind === 'balls') { visual = ballsVisual(a); control = ballsControl(); }
    else if (kind === 'trajectory') { visual = trajVisual(a, locked); control = trajControl(); }
    else if (kind === 'angle') { visual = angleVisual(locked); control = angleControl(); }
    else { visual = percentVisual(locked); control = percentControl(); }

    if (locked) {
      const mine = AR.val != null ? ` <strong>${esc(String(AR.val))}${kind === 'balls' ? ' top' : kind === 'angle' ? '°' : kind === 'percent' ? '%' : ''}</strong>` : '';
      control = `<div class="ar-locked"><div>🔒 Tahminin kilitlendi${mine ? ':' + mine : ''}</div><small>Diğer oyuncular bekleniyor…</small></div>`;
    }
    return `<div class="ar">${head(stage, a, false, q.arenaPrompt)}${visual}${control}</div>`;
  };

  /* ------------------------- etkileşim ------------------------- */
  function paint(kind, v) {
    if (kind === 'percent') {
      const st = $('arStrip'); if (st) st.style.setProperty('--p', v + '%');
    } else if (kind === 'trajectory') {
      const p = $('arPin'); if (p) p.setAttribute('transform', `translate(${gx(v).toFixed(1)} 0)`);
    } else if (kind === 'angle') {
      const rod = $('arRod'), w = $('arWedge');
      if (rod) rod.setAttribute('transform', `rotate(${v - 90} ${CX} ${CY})`);
      if (w) w.setAttribute('d', wedge(v));
    }
  }
  window.arSet = function (kind, raw) {
    const max = kind === 'angle' ? 180 : 100;
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    const v = clamp(Math.round(n), 0, max);
    AR.val = v;
    const inp = $('arenaVal'); if (inp && Number(inp.value) !== v) inp.value = v;
    paint(kind, v);
  };
  function fromPointer(kind, el, ev) {
    if (kind === 'percent') {
      const r = el.querySelector('.ar-strip').getBoundingClientRect();
      return (ev.clientX - r.left) / r.width * 100;
    }
    const r = el.getBoundingClientRect();
    if (kind === 'trajectory') {
      const px = (ev.clientX - r.left) / r.width * 320;
      return (px - 20) / 2.8;
    }
    // angle
    const sc = r.width / 300;
    const dx = (ev.clientX - r.left) / sc - CX;
    let dy = CY - (ev.clientY - r.top) / sc;
    if (dy < 0) dy = 0;
    if (dx === 0 && dy === 0) return AR.val == null ? DEFAULT.angle : AR.val;
    return 180 - Math.atan2(dy, dx) * 180 / Math.PI;
  }
  window.arDrag = function (e, kind) {
    if (!S || S.mine || S.phase !== 'question') return;
    const el = e.currentTarget;
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
    const move = ev => window.arSet(kind, fromPointer(kind, el, ev));
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    move(e);
  };
  window.sendArena = function () {
    if (!S || S.mine || S.phase !== 'question') return;
    const el = $('arenaVal');
    const v = el ? Number(el.value) : (AR.val == null ? null : AR.val);
    if (!Number.isFinite(v)) return;
    AR.val = v;
    sock.emit('answer', v);
  };
  window.arStep = function (d) {
    const el = $('ans'); if (!el) return;
    const cur = el.value === '' ? 0 : Number(el.value);
    const v = clamp((Number.isFinite(cur) ? cur : 0) + d, 0, 150);
    el.value = v; AR.val = v;
  };
  window.arLockBalls = function () {
    const el = $('ans');
    if (!el || !S || S.mine || S.phase !== 'question' || el.value.trim() === '') return;
    AR.val = Number(el.value);
    sendAns();
  };
})();
