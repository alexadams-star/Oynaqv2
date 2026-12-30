// Takımlı Tabu · istemci arayüzü (rol bazlı ekranlar, ses ve animasyonlar).
// Oyun durumu sunucudan gelir (S.tabu); yetki ve puan kontrolü sunucudadır, buradaki butonlar yalnızca istek gönderir.
(function () {
  'use strict';
  const LVL = { easy: 'Kolay', medium: 'Orta', hard: 'Zor' };
  const TEAM_FALLBACK = ['#fb7185', '#38bdf8'];

  /* ---------- Stil ---------- */
  const css = `
  .tb-root{--tc0:#fb7185;--tc1:#38bdf8;max-width:720px;margin:0 auto}
  .tb-score{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:stretch;margin-bottom:12px}
  .tb-team{border:2px solid var(--tc);background:linear-gradient(160deg,color-mix(in srgb,var(--tc) 22%,#120d28),#120d28);border-radius:18px;padding:10px 8px;text-align:center;opacity:.72;transition:.25s}
  .tb-team.on{opacity:1;box-shadow:0 0 0 2px var(--tc),0 8px 26px color-mix(in srgb,var(--tc) 45%,transparent);transform:translateY(-2px)}
  .tb-team b{display:block;font-size:13px;letter-spacing:.04em;color:var(--tc)}
  .tb-team .sc{font-size:clamp(34px,10vw,52px);font-weight:950;line-height:1.05;color:#fff;font-variant-numeric:tabular-nums}
  .tb-team small{display:block;color:var(--mu);font-size:11px;margin-top:2px}
  .tb-clockbox{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:84px;padding:4px 6px}
  .tb-clock{font-size:clamp(34px,11vw,54px);font-weight:950;font-variant-numeric:tabular-nums;line-height:1;color:#fff}
  .tb-clockbox small{color:var(--mu);font-size:11px;margin-top:2px}
  .tb-bar{height:8px;border-radius:99px;background:#241b46;overflow:hidden;margin:0 0 12px}
  .tb-bar i{display:block;height:100%;width:100%;border-radius:99px;background:linear-gradient(90deg,var(--tc),#fff8);transition:width .25s linear}
  .tb-urgent .tb-clock{color:#fecaca;animation:tbPulse .5s ease-in-out infinite alternate}
  .tb-urgent .tb-bar i{background:linear-gradient(90deg,#ef4444,#f97316)}
  .tb-urgent .tb-card{box-shadow:0 0 0 3px #ef4444,0 0 34px #ef444477}
  @keyframes tbPulse{from{transform:scale(1)}to{transform:scale(1.14)}}
  .tb-role{display:flex;align-items:center;justify-content:center;gap:8px;border-radius:14px;padding:10px 12px;font-weight:900;letter-spacing:.06em;font-size:14px;margin-bottom:10px;text-align:center;background:#241b46;border:1px solid var(--line)}
  .tb-role.speaker{background:linear-gradient(90deg,#14532d,#166534);border-color:#22c55e}
  .tb-role.controller{background:linear-gradient(90deg,#7f1d1d,#991b1b);border-color:#ef4444}
  .tb-card{position:relative;border-radius:24px;padding:clamp(16px,4vw,26px);background:linear-gradient(155deg,#2a2060,#171033 70%);border:3px solid var(--tc);box-shadow:0 14px 34px #0007;margin-bottom:12px;animation:tbIn .28s ease-out}
  @keyframes tbIn{from{transform:translateY(10px) scale(.97);opacity:0}to{transform:none;opacity:1}}
  .tb-meta{display:flex;justify-content:space-between;gap:8px;color:var(--mu);font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}
  .tb-word{font-size:clamp(34px,10.5vw,64px);font-weight:950;text-align:center;line-height:1.05;margin:clamp(14px,4vw,26px) 0;color:#fff;overflow-wrap:anywhere;text-shadow:0 3px 0 #0006}
  .tb-forbtitle{text-align:center;font-weight:900;letter-spacing:.12em;font-size:12px;color:#fecaca;background:#7f1d1d;border-radius:10px;padding:8px;margin-bottom:10px}
  .tb-forb{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
  .tb-forb div{background:#1f0f1c;border:2px solid #b91c1c;color:#fee2e2;border-radius:12px;padding:10px 8px;text-align:center;font-weight:850;font-size:clamp(15px,4.4vw,20px);overflow-wrap:anywhere}
  .tb-hidden{text-align:center;padding:24px 10px}
  .tb-hidden .big{font-size:54px}
  .tb-actions{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}
  .tb-btn{width:100%;min-height:clamp(96px,20vh,150px);border:0;border-radius:22px;font-weight:950;font-size:clamp(22px,7vw,34px);color:#fff;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;box-shadow:0 8px 0 #0006,0 14px 26px #0006;transition:transform .08s,box-shadow .08s,filter .2s}
  .tb-btn:active:not(:disabled){transform:translateY(6px);box-shadow:0 2px 0 #0006}
  .tb-btn small{display:block;font-size:12px;font-weight:700;opacity:.85;letter-spacing:.05em;margin-top:4px}
  .tb-btn.ok{background:linear-gradient(160deg,#22c55e,#15803d)}
  .tb-btn.pass{background:linear-gradient(160deg,#f59e0b,#b45309)}
  .tb-btn.bad{background:linear-gradient(160deg,#ef4444,#991b1b);min-height:clamp(150px,34vh,260px);font-size:clamp(40px,14vw,76px);letter-spacing:.06em;animation:tbGlow 1.1s ease-in-out infinite alternate}
  @keyframes tbGlow{from{box-shadow:0 8px 0 #0006,0 0 12px #ef444466}to{box-shadow:0 8px 0 #0006,0 0 40px #ef4444cc}}
  .tb-btn:disabled{filter:grayscale(.85) brightness(.6);animation:none;cursor:not-allowed}
  .tb-counts{display:flex;justify-content:center;gap:10px;margin:2px 0 12px;flex-wrap:wrap}
  .tb-counts span{background:#1b1535;border:1px solid var(--line);border-radius:99px;padding:6px 12px;font-weight:800;font-size:14px}
  .tb-feed{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}
  .tb-feed div{display:flex;justify-content:space-between;gap:8px;padding:8px 12px;border-radius:12px;background:#1b1535;border-left:4px solid var(--mu);font-size:14px}
  .tb-feed .correct{border-color:#22c55e}.tb-feed .pass{border-color:#f59e0b}.tb-feed .tabu{border-color:#ef4444}
  .tb-flash{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:60;padding:14px 22px;border-radius:18px;font-weight:950;font-size:clamp(18px,5.6vw,26px);text-align:center;box-shadow:0 12px 36px #000a;animation:tbFlash 1.4s ease-out forwards;max-width:94vw;pointer-events:none}
  .tb-flash small{display:block;font-size:13px;font-weight:700;opacity:.9}
  .tb-flash.correct{background:#15803d;color:#fff}.tb-flash.pass{background:#b45309;color:#fff}.tb-flash.tabu{background:#b91c1c;color:#fff}
  @keyframes tbFlash{0%{transform:translate(-50%,-30px) scale(.8);opacity:0}12%{transform:translate(-50%,0) scale(1.06);opacity:1}25%{transform:translate(-50%,0) scale(1)}85%{opacity:1}100%{transform:translate(-50%,-10px);opacity:0}}
  .tb-shake{animation:tbShake .45s linear!important;border-color:#ef4444!important}
  @keyframes tbShake{0%,100%{transform:translateX(0)}15%{transform:translateX(-12px)}30%{transform:translateX(11px)}45%{transform:translateX(-9px)}60%{transform:translateX(7px)}75%{transform:translateX(-4px)}}
  .tb-people{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
  .tb-people div{background:#1b1535;border-radius:12px;padding:8px 10px;font-size:14px}
  .tb-people b{display:block;font-size:11px;color:var(--mu);letter-spacing:.06em;margin-bottom:2px}
  .tb-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;margin:10px 0}
  .tb-sum div{background:#1b1535;border-radius:14px;padding:10px 4px}
  .tb-sum b{display:block;font-size:28px}
  .tb-words{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .tb-words span{font-size:12px;padding:4px 9px;border-radius:99px;font-weight:800;background:#241b46}
  .tb-words .correct{background:#14532d}.tb-words .pass{background:#78350f}.tb-words .tabu{background:#7f1d1d}
  .tb-lobby .tb-lteams{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .tb-lteam{border:2px solid var(--tc);border-radius:16px;padding:10px;background:linear-gradient(160deg,color-mix(in srgb,var(--tc) 16%,#120d28),#120d28)}
  .tb-lteam h3{margin:0 0 8px;color:var(--tc);display:flex;justify-content:space-between;align-items:center;font-size:16px}
  .tb-lteam .m{display:flex;align-items:center;gap:6px;padding:6px 0;border-top:1px solid #ffffff14;font-size:14px}
  .tb-lteam .m b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .tb-lteam .m button{width:auto;flex:none;margin:0;padding:6px 10px;font-size:12px;border-radius:10px}
  .tb-warn{margin-top:10px;padding:10px;border-radius:12px;background:#78350f;color:#fde68a;font-weight:700;font-size:14px}
  @media (max-width:420px){.tb-score{grid-template-columns:1fr 1fr}.tb-clockbox{grid-column:1/-1;order:-1;flex-direction:row;gap:10px}.tb-lobby .tb-lteams{grid-template-columns:1fr}.tb-actions{gap:10px}}
  @media (prefers-reduced-motion:reduce){.tb-btn.bad,.tb-urgent .tb-clock,.tb-card,.tb-flash,.tb-shake{animation:none!important}}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- Ses ---------- */
  function tone(seq, type, vol) {
    try {
      if (typeof unlocked === 'undefined' || !unlocked) return;
      cueCtx = cueCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (cueCtx.state === 'suspended') cueCtx.resume();
      let t0 = cueCtx.currentTime;
      for (const [hz, dur] of seq) {
        const o = cueCtx.createOscillator(), g = cueCtx.createGain();
        o.type = type || 'triangle'; o.frequency.value = hz;
        g.gain.setValueAtTime(.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || .16, t0 + .015);
        g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
        o.connect(g); g.connect(cueCtx.destination); o.start(t0); o.stop(t0 + dur + .02);
        t0 += dur * .9;
      }
    } catch (e) { /* ses desteklenmiyor */ }
  }
  const SND = {
    correct: () => tone([[660, .09], [990, .16]], 'triangle'),
    pass: () => tone([[440, .08], [330, .12]], 'sine'),
    tabu: () => tone([[150, .22], [110, .3]], 'sawtooth', .2),
    start: () => tone([[523, .08], [659, .08], [880, .16]], 'triangle'),
    tick: () => tone([[880, .05]], 'square', .06),
    tick3: () => tone([[1175, .07]], 'square', .1),
    end: () => tone([[523, .12], [392, .12], [262, .3]], 'triangle'),
    yours: () => tone([[784, .1], [988, .1], [1175, .18]], 'triangle', .2)
  };
  if (window.Yb && Yb.season) Object.assign(SND, { correct: () => Yb.play('dogru'), pass: () => Yb.play('pas'), tabu: () => Yb.play('yanlis'), start: () => Yb.play('kizak'), tick: () => Yb.play('tik'), tick3: () => Yb.play('tik3'), end: () => Yb.play('jingle'), yours: () => Yb.play('can') });
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  /* ---------- Durum ---------- */
  let lastEv = null, flash = null, flashUntil = 0, lastTickSec = -1, lastStageKey = '', sentSeq = 0;
  const teamColor = (t, i) => (t && t.teams && t.teams[i] && t.teams[i].color) || TEAM_FALLBACK[i];
  const left = () => Math.max(0, (S ? S.left : 0) - (Date.now() - at));
  const urgentNow = t => t.stage === 'turn' && left() > 0 && Math.ceil(left() / 1000) <= 10;

  /* ---------- Eylemler ---------- */
  window.tbBegin = () => { sock.emit('tabu:begin'); };
  window.tbAct = kind => {
    const t = S && S.tabu;
    if (!t || t.stage !== 'turn' || !t.card || t.card.hidden || left() <= 0) return;
    const seq = t.card.seq;
    if (sentSeq === seq) return;               // aynı kelimeye ikinci dokunuşu istemci de engeller
    sentSeq = seq;
    setTimeout(() => { if (sentSeq === seq) sentSeq = 0; }, 1500);
    buzz(kind === 'tabu' ? [60, 40, 60] : 30);
    sock.emit('tabu:' + kind, seq);
  };
  window.tbTeam = (id, team) => { sock.emit('tabu:team', id, team); };
  window.tbShuffle = () => { sock.emit('tabu:shuffle'); };

  /* ---------- Parçalar ---------- */
  const E = s => esc(String(s == null ? '' : s));
  function scoreboard(s, t) {
    const sec = Math.ceil(left() / 1000);
    const showClock = t.stage === 'turn' || t.stage === 'ready';
    const team = i => `<div class="tb-team ${t.activeTeam === i && t.stage !== 'over' ? 'on' : ''}" style="--tc:${teamColor(t, i)}">
      <b>${E(t.teams[i].name)}${t.myTeam === i ? ' · SEN' : ''}</b><div class="sc">${t.score[i]}</div>
      <small>✓${t.teams[i].totals.c} · ⏭${t.teams[i].totals.p} · 🚫${t.teams[i].totals.t}</small></div>`;
    return `<div class="tb-score">${team(0)}<div class="tb-clockbox">${showClock ? `<div class="tb-clock" id="tbClock">${sec}</div><small>${t.stage === 'ready' ? 'otomatik başlar' : 'saniye'}</small>` : ''}</div>${team(1)}</div>`;
  }
  function bar(t) {
    if (t.stage !== 'turn') return '';
    const pct = Math.min(100, 100 * left() / 60000);
    return `<div class="tb-bar" style="--tc:${teamColor(t, t.activeTeam)}"><i id="tbBar" style="width:${pct}%"></i></div>`;
  }
  function cardHTML(t, shake) {
    const c = t.card;
    if (!c) return '';
    const col = teamColor(t, t.activeTeam);
    if (c.hidden) return `<div class="tb-card ${shake ? 'tb-shake' : ''}" style="--tc:${col}"><div class="tb-hidden"><div class="big">🤫</div><h2>Takım arkadaşın anlatıyor</h2><p class="mu">Kelimeyi görmüyorsun; yüksek sesle tahmin et!</p></div></div>`;
    return `<div class="tb-card ${shake ? 'tb-shake' : ''}" style="--tc:${col}">
      <div class="tb-meta"><span>${E(c.cat)}</span><span>${LVL[c.level] || ''}</span></div>
      <div class="tb-word">${E(c.word)}</div>
      <div class="tb-forbtitle">🚫 YASAKLI KELİMELER</div>
      <div class="tb-forb">${c.forbidden.map(w => `<div>${E(w)}</div>`).join('')}</div></div>`;
  }
  function counts(t) {
    return `<div class="tb-counts"><span>✓ Doğru ${t.turn.c}</span><span>⏭ Pas ${t.turn.p}</span><span>🚫 Tabu ${t.turn.t}</span></div>`;
  }
  function flashHTML() {
    if (!flash || Date.now() > flashUntil) return '';
    const e = flash;
    const txt = e.type === 'correct' ? ['✓ DOĞRU +1', e.word] : e.type === 'tabu' ? ['🚫 TABU! −1', e.word] : ['⏭ PAS', e.word];
    return `<div class="tb-flash ${e.type}">${txt[0]}${txt[1] ? `<small>${E(txt[1])}</small>` : ''}</div>`;
  }
  function summaryHTML(t) {
    const m = t.summary; if (!m) return '';
    const col = teamColor(t, m.team);
    const why = m.reason === 'disconnect' ? ' · anlatıcının bağlantısı koptu' : m.reason === 'left' ? ' · anlatıcı odadan ayrıldı' : '';
    return `<div class="card" style="border-color:${col}"><h3 style="margin-top:0">⏱️ Tur sonu · ${E(t.teams[m.team].name)}${why}</h3>
      <div class="mu">${m.speakerAv || ''} ${E(m.speakerName)} anlattı</div>
      <div class="tb-sum"><div><b style="color:#4ade80">${m.c}</b>Doğru</div><div><b style="color:#fbbf24">${m.p}</b>Pas</div><div><b style="color:#f87171">${m.t}</b>Tabu</div></div>
      <div class="mu" style="text-align:center">Net: <b>${m.net >= 0 ? '+' : ''}${m.net}</b> puan</div>
      ${m.words.length ? `<div class="tb-words">${m.words.map(w => `<span class="${w.r === 'correct' ? 'correct' : w.r === 'tabu' ? 'tabu' : 'pass'}">${w.r === 'correct' ? '✓' : w.r === 'tabu' ? '🚫' : '⏭'} ${E(w.w)}</span>`).join('')}</div>` : ''}</div>`;
  }

  /* ---------- Ana ekran ---------- */
  window.renderTabu = function (s) {
    const t = s.tabu;
    if (!t) return '<div class="card">Tabu yükleniyor…</div>';
    const fl = flash && Date.now() < flashUntil ? flash : null;
    let body = '';
    const sp = t.speaker, ct = t.controller;
    const actTeam = t.teams[t.activeTeam];
    const roleBadge = t.role === 'speaker' ? '<div class="tb-role speaker">🎙️ ANLATICI SENSİN</div>'
      : t.role === 'controller' ? '<div class="tb-role controller">🛡️ KONTROL GÖREVLİSİ SENSİN · yasaklı kelimede TABU!</div>'
      : t.role === 'guesser' ? '<div class="tb-role">🧠 Takımın anlatıyor · tahmin et</div>'
      : '<div class="tb-role">👀 İzliyorsun</div>';

    if (t.stage === 'ready') {
      body += summaryHTML(t);
      body += `<div class="card" style="border-color:${teamColor(t, t.activeTeam)}">
        <h2 style="margin-top:0">Sıradaki: <span style="color:${teamColor(t, t.activeTeam)}">${E(actTeam.name)}</span></h2>
        <div class="mu">Tur ${t.round}/${t.rounds} · Anlatım ${t.turnNo}/${t.totalTurns} · Zorluk: ${LVL[t.difficulty] || 'Orta'}</div>
        <div class="tb-people"><div><b>🎙️ ANLATICI</b>${sp ? sp.av + ' ' + E(sp.name) : '—'}</div><div><b>🛡️ KONTROL (rakip)</b>${ct ? ct.av + ' ' + E(ct.name) : '—'}</div></div>
        ${roleBadge}
        ${t.canBegin ? `<button class="tb-btn ok" style="min-height:90px" onclick="tbBegin()">▶ 60 SANİYEYİ BAŞLAT<small>${t.role === 'speaker' ? 'Hazır olunca bas' : 'Anlatıcı gelmediyse oda sahibi başlatabilir'}</small></button>` : `<p class="mu" style="text-align:center">${sp ? E(sp.name) : 'Anlatıcı'} hazır olunca başlayacak…</p>`}
      </div>`;
    } else if (t.stage === 'turn') {
      body += roleBadge + cardHTML(t, fl && fl.type === 'tabu');
      if (t.role === 'speaker') {
        body += `<div class="tb-actions"><button class="tb-btn pass tb-act" onclick="tbAct('pass')">⏭ PAS<small>puan yok</small></button><button class="tb-btn ok tb-act" onclick="tbAct('correct')">✓ DOĞRU<small>+1 puan</small></button></div>`;
      } else if (t.role === 'controller') {
        body += `<div class="tb-actions" style="grid-template-columns:1fr"><button class="tb-btn bad tb-act" onclick="tbAct('tabu')">🚫 TABU!<small>yasaklı kelime söylendi · −1 puan</small></button></div>`;
      } else {
        body += `<div class="card mu" style="text-align:center">Bu turda buton kullanamazsın; oyunu takip et.</div>`;
      }
      if (t.slip) body += `<div class="tb-slip">⚠️ <b>${E(t.slip.by)}</b> yasaklı kelimeyi söyledi: <b>${E(t.slip.word)}</b>${t.role === 'controller' ? ' → TABU’ya bas!' : ''}</div>`;
      if (t.say) body += `<div class="tb-say">🗣️ <b>${E(t.say.by)}</b> 🤖 “${E(t.say.text)}”</div>`;
      body += counts(t);
      body += `<div class="tb-people"><div><b>🎙️ ANLATICI</b>${sp ? sp.av + ' ' + E(sp.name) : '—'}</div><div><b>🛡️ KONTROL</b>${ct ? ct.av + ' ' + E(ct.name) : '—'}</div></div>`;
    }
    const cls = 'tb-root' + (urgentNow(t) ? ' tb-urgent' : '');
    return `<div class="${cls}" id="tbRoot" style="--tc:${teamColor(t, t.activeTeam)}">${flashHTML()}
      <div class="mu" style="text-align:center;margin-bottom:8px">🗣️ TAKIMLI TABU</div>
      ${scoreboard(s, t)}${bar(t)}${body}
      ${s.host === s.me ? `<button class="x" onclick="sock.emit('stop')">Oyunu bitir</button>` : ''}</div>`;
  };

  /* ---------- Lobi: takım listeleri ---------- */
  window.tabuLobbyHTML = function (s) {
    const host = s.host === s.me;
    const team = i => {
      const ms = s.players.filter(p => p.tt === i);
      return `<div class="tb-lteam" style="--tc:${TEAM_FALLBACK[i]}"><h3>${i ? 'B' : 'A'} Takımı <span>${ms.length} oyuncu</span></h3>
        ${ms.map(p => `<div class="m"><span class="av">${p.av}</span><b>${E(p.name)}${p.id === s.host ? ' 👑' : ''}${p.id === s.me ? ' (sen)' : ''}</b>
          ${p.id === s.me || host ? `<button class="x" onclick="tbTeam('${p.id}',${1 - i})" title="Diğer takıma taşı">⇄ ${i ? 'A' : 'B'}</button>` : ''}</div>`).join('') || '<div class="mu">Boş</div>'}</div>`;
    };
    const a = s.players.filter(p => p.tt === 0).length, b = s.players.filter(p => p.tt === 1).length;
    return `<div class="card tb-lobby" id="tbLobby"><h2>🗣️ Tabu · Takımlar</h2>
      <p class="mu">Herkes kendi takımını değiştirebilir; oda sahibi herkesi taşıyabilir. Her takımda en az 2 oyuncu gerekir.</p>
      <div class="tb-lteams">${team(0)}${team(1)}</div>
      ${a < 2 || b < 2 ? `<div class="tb-warn">⚠ Her takımda en az 2 oyuncu olmalı (A: ${a}, B: ${b}).</div>` : '<div class="mu" style="margin-top:10px">✅ Takımlar hazır.</div>'}
      ${host ? `<div class="row" style="margin-top:10px"><button class="x" onclick="tbShuffle()">🔀 Takımları karıştır</button></div>` : ''}</div>`;
  };

  /* ---------- Bitiş ekranı ---------- */
  window.tabuEndHTML = function (s) {
    const t = s.tabu; if (!t) return '';
    const win = t.score[0] === t.score[1] ? -1 : t.score[0] > t.score[1] ? 0 : 1;
    const teams = t.teams.map((tm, i) => `<div class="tb-team ${win === i ? 'on' : ''}" style="--tc:${tm.color}"><b>${E(tm.name)}${win === i ? ' 🏆' : ''}</b><div class="sc">${tm.score}</div><small>✓${tm.totals.c} · ⏭${tm.totals.p} · 🚫${tm.totals.t}</small></div>`).join('');
    const rows = (t.history || []).map(m => `<div class="pl" style="border-left:4px solid ${t.teams[m.team].color}"><span>${m.turnNo}</span><b>${E(t.teams[m.team].short)} · ${m.speakerAv || ''} ${E(m.speakerName)}</b><span>✓${m.c} ⏭${m.p} 🚫${m.t}</span><b style="flex:none">${m.net >= 0 ? '+' : ''}${m.net}</b></div>`).join('');
    return `<div class="tb-root"><div class="card"><h2 style="margin-top:0">🗣️ Tabu özeti</h2><div class="tb-score" style="grid-template-columns:1fr 1fr">${teams}</div>${rows ? `<h3>Anlatım anlatım</h3>${rows}` : ''}</div></div>`;
  };

  /* ---------- Zamanlayıcı, ses ve olay animasyonları ---------- */
  setInterval(() => {
    if (!S || S.game !== 'tabu' || !S.tabu || S.phase !== 'question') { lastTickSec = -1; return; }
    const t = S.tabu, ms = left(), sec = Math.ceil(ms / 1000);

    // sahne değişimi sesleri
    const key = t.turnNo + ':' + t.stage;
    if (key !== lastStageKey) {
      const wasNull = lastStageKey === '';
      lastStageKey = key; lastTickSec = -1;
      if (!wasNull && t.stage === 'ready') { if (t.role === 'speaker') { SND.yours(); buzz([80, 60, 80]); } else SND.end(); }
      if (!wasNull && t.stage === 'turn') SND.start();
    }

    // olay (doğru / pas / tabu) – tüm oyuncularda anlık
    const ev = t.event;
    if (ev && ev.id !== lastEv) {
      const first = lastEv === null;
      lastEv = ev.id;
      if (!first && (ev.type === 'correct' || ev.type === 'pass' || ev.type === 'tabu')) {
        flash = ev; flashUntil = Date.now() + 1400;
        SND[ev.type](); if (ev.type === 'tabu') buzz([120, 50, 120]);
        draw(); setTimeout(draw, 1450);
      }
    }

    // saat
    const c = document.getElementById('tbClock'); if (c) c.textContent = sec;
    const b = document.getElementById('tbBar'); if (b && t.stage === 'turn') b.style.width = Math.min(100, 100 * ms / 60000) + '%';
    const root = document.getElementById('tbRoot'); if (root) root.classList.toggle('tb-urgent', urgentNow(t));
    if (t.stage === 'turn') {
      if (ms <= 0) document.querySelectorAll('.tb-act').forEach(x => { x.disabled = true; });
      if (sec > 0 && sec <= 10 && sec !== lastTickSec) { lastTickSec = sec; (sec <= 3 ? SND.tick3 : SND.tick)(); }
    }
  }, 200);
})();
