'use strict';
// Tek başına deneme için sunucu tarafı botlar.
// Botlar gerçek bir oyuncu gibi (sahte soket üzerinden) aynı olay işleyicilerini çağırır; böylece tüm
// kurallar ve doğrulamalar sunucudaki normal oyun akışıyla aynıdır. Bot kararları yalnızca oda durumundan verilir.
const lex = require('./data/bot-lexicon');

let D = null; // bağımlılıklar (init ile verilir)
function init(deps) { D = deps; }

const NAMES = ['Ece', 'Mert', 'Defne', 'Kaan', 'Selin', 'Burak', 'Elif', 'Can', 'Zeynep', 'Efe', 'Ayşe', 'Deniz'];
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const all = r => [...r.players.values()];
const botsOf = r => all(r).filter(p => p.bot);
const humansOf = r => all(r).filter(p => !p.bot);
const hasBots = r => all(r).some(p => p.bot);

/* Bir bot, belirli bir "durum anahtarı" için yalnızca bir kez, rastgele gecikmeyle harekete geçer. */
function once(p, key, minS, maxS, now) {
  if (!p.bt || p.bt.key !== key) { p.bt = { key, at: now + rnd(minS, maxS) * 1000, done: false }; return false; }
  if (p.bt.done || now < p.bt.at) return false;
  p.bt.done = true;
  return true;
}

/* ---------------- Bot oluşturma ---------------- */
let botSeq = 0;
function makeSocket() {
  const h = {};
  return { id: 'bot-' + (++botSeq), data: {}, on(ev, fn) { h[ev] = fn; }, emit() {}, fire(ev, ...a) { if (h[ev]) h[ev](...a); } };
}
function addBot(r) {
  const used = new Set(all(r).map(p => p.name));
  const name = NAMES.find(n => !used.has(n)) || 'Bot' + (botSeq + 1);
  const sock = makeSocket();
  D.setupSocket(sock);
  const p = D.addPlayer(r, name, sock, null);
  p.bot = true; p.sid = null; p.on = true; p.ready = true; p.sock = sock; p.mem = {};
  return p;
}
function removeBots(r) { for (const p of botsOf(r)) r.players.delete(p.id); }
const fire = (p, ev, ...a) => { try { p.sock.fire(ev, ...a); } catch (e) { console.error('bot hatası', ev, e && e.message); } };

/* ---------------- Kurulum ---------------- */
const SIZE = { werewolf: 6, imposter: 5, tabu: 4 };
function setup(r, host, opt, start) {
  opt = opt && typeof opt === 'object' ? opt : {};
  const game = ['werewolf', 'codenames', 'imposter', 'tabu'].includes(opt.game) ? opt.game : null;
  if (!game) return 'Bu oyun için bot modu yok.';
  if (r.phase !== 'lobby') return 'Oyun zaten başladı.';
  if (humansOf(r).length > 1) return 'Bot modu yalnızca tek başına denemek içindir; odada başka oyuncu var.';
  removeBots(r);
  const total = game === 'codenames' ? (Number(opt.size) === 6 ? 6 : 4) : SIZE[game];
  while (r.players.size < total) addBot(r);
  const diff = ['easy', 'medium', 'hard'].includes(opt.difficulty) ? opt.difficulty : 'medium';
  r.solo = { game, role: String(opt.role || 'random'), opt: { game, role: String(opt.role || 'random'), size: opt.size, difficulty: diff, tabuRounds: opt.tabuRounds } };
  r.lobbyConfig = { game, mixMode: false, mixGames: [], settings: {} };
  for (const p of r.players.values()) p.ready = true;
  start({
    game, mode: 'solo', difficulty: diff, rounds: 5, time: 30, teams: 2, imposterCount: 1, imposterGuessBonus: true,
    tabuRounds: Math.min(6, Math.max(1, Number(opt.tabuRounds) || 3)), tabuShowGuessers: 0,
    wwNight: 20, wwDay: 35, wwVote: 25
  });
  if (r.phase === 'lobby') { r.solo = null; removeBots(r); return 'Oyun başlatılamadı.'; }
  applyRole(r, host);
  D.push(r);
  return null;
}
// İstenen rolü kullanıcıya ver (başka bir oyuncuyla takas ederek).
function applyRole(r, host) {
  const want = r.solo && r.solo.role;
  if (!want || want === 'random') return;
  if (r.solo.game === 'werewolf' && r.ww) {
    const other = all(r).find(p => p !== host && p.role === want);
    if (other && host.role !== want) { other.role = host.role; host.role = want; }
  } else if (r.solo.game === 'imposter' && r.imp) {
    const wantImp = want === 'imposter';
    if (Boolean(host.isImposter) !== wantImp) {
      const other = all(r).find(p => p !== host && Boolean(p.isImposter) === wantImp);
      if (other) {
        [host.isImposter, other.isImposter] = [other.isImposter, host.isImposter];
        [host.secretWord, other.secretWord] = [other.secretWord, host.secretWord];
      }
    }
  } else if (r.solo.game === 'codenames' && r.cn) {
    const mates = all(r).filter(p => p.team === host.team);
    mates.forEach(p => { p.spymaster = false; });
    if (want === 'spy') host.spymaster = true;
    else { const m = mates.find(p => p !== host); if (m) m.spymaster = true; }
  }
}

/* ---------------- Vampir Köylü ---------------- */
function wwChat(r, p, text) {
  const ww = r.ww;
  ww.chat = ww.chat || [];
  ww.chat.push({ av: p.av, name: p.name, text, day: ww.dayNum });
  if (ww.chat.length > 40) ww.chat.shift();
}
function tickWW(r, now) {
  const ww = r.ww;
  if (!ww || r.phase !== 'question') return;
  const alive = all(r).filter(p => p.alive);
  const aliveBots = alive.filter(p => p.bot);
  if (ww.subPhase === 'night') {
    for (const p of aliveBots) {
      if (!['werewolf', 'doctor', 'detective'].includes(p.role)) continue;
      if (!once(p, 'n' + ww.dayNum, 2, 6, now)) continue;
      let pool = alive.filter(x => x.id !== p.id);
      if (p.role === 'werewolf') {
        pool = pool.filter(x => x.role !== 'werewolf');
        const prev = ww.nightActions.wolfTarget && pool.find(x => x.id === ww.nightActions.wolfTarget);
        if (prev && Math.random() < 0.7) { fire(p, 'ww:night_action', prev.id); continue; }
      } else if (p.role === 'doctor') {
        pool = alive.slice();
      } else {
        const fresh = pool.filter(x => p.mem.known === undefined || !(x.id in p.mem.known));
        if (fresh.length) pool = fresh;
      }
      if (!pool.length) continue;
      const t = pick(pool);
      if (p.role === 'detective') { p.mem.known = p.mem.known || {}; p.mem.known[t.id] = t.role === 'werewolf'; }
      fire(p, 'ww:night_action', t.id);
    }
    // Gece rolü olan herkes işini bitirdiyse geceyi erken kapat (yalnızca bot odalarında).
    const actors = alive.filter(p => ['werewolf', 'doctor', 'detective'].includes(p.role));
    if (actors.every(p => r.ans.has(p.id))) {
      const k = 'ww-end-n' + ww.dayNum;
      if (r.botGate !== k) { r.botGate = k; r.botGateAt = now + 2200; }
      else if (now >= r.botGateAt) { r.botGate = null; D.resolveWerewolfNight(r); }
    }
  } else if (ww.subPhase === 'day_discuss') {
    for (const p of aliveBots) {
      if (!once(p, 'd' + ww.dayNum, 3, 14, now)) continue;
      const others = alive.filter(x => x.id !== p.id);
      if (!others.length) continue;
      const wolves = others.filter(x => x.role !== 'werewolf');
      let text;
      if (p.role === 'detective' && p.mem.known) {
        const wolf = others.find(x => p.mem.known[x.id] === true);
        const clean = others.find(x => p.mem.known[x.id] === false);
        if (wolf && Math.random() < 0.8) text = `${wolf.name} çok şüpheli, ona oy vermeyi düşünüyorum.`;
        else if (clean) text = `${clean.name} bence temiz, ona güveniyorum.`;
      }
      if (!text && p.role === 'werewolf') {
        const t = pick(wolves.length ? wolves : others);
        text = pick([`${t.name} dün gece çok sessizdi, bence bir şey saklıyor.`, `Bana kalırsa ${t.name} vampir. Ona bakın.`, `${t.name}, neden bu kadar rahatsın?`]);
        p.mem.accused = t.id;
      }
      if (!text) {
        const t = pick(others);
        text = pick([`${t.name} biraz tuhaf davranıyor, dikkat edelim.`, `Kimden şüphelenmeliyiz bilmiyorum… belki ${t.name}?`, `Ben köylüyüm, kimseyi suçlamak istemem ama ${t.name} ilginç.`, `Sessiz kalanlara bakalım; ${t.name} hiç konuşmadı.`]);
        p.mem.accused = t.id;
      }
      wwChat(r, p, text);
      D.push(r);
    }
  } else if (ww.subPhase === 'day_vote') {
    for (const p of aliveBots) {
      if (!once(p, 'v' + ww.dayNum, 2, 9, now)) continue;
      if (ww.votes.has(p.id)) continue;
      const others = alive.filter(x => x.id !== p.id);
      if (!others.length) continue;
      let t = null;
      if (p.role === 'detective' && p.mem.known) t = others.find(x => p.mem.known[x.id] === true) || null;
      if (!t && p.role === 'werewolf') {
        const targets = others.filter(x => x.role !== 'werewolf');
        const tally = {};
        for (const tid of ww.votes.values()) tally[tid] = (tally[tid] || 0) + 1;
        const lead = targets.slice().sort((a, b) => (tally[b.id] || 0) - (tally[a.id] || 0))[0];
        t = lead && tally[lead.id] ? lead : pick(targets.length ? targets : others);
      }
      if (!t) {
        // Köylüler: sohbette en çok anılanlara yönelir, yoksa rastgele.
        const weight = x => 1 + (ww.chat || []).filter(c => c.day === ww.dayNum && c.name !== x.name && c.text.includes(x.name)).length * 1.5;
        const bag = others.flatMap(x => Array(Math.round(weight(x) * 2)).fill(x));
        t = pick(bag);
      }
      fire(p, 'ww:vote', t.id);
    }
  }
}

/* ---------------- Imposter ---------------- */
function impClue(p, imp) {
  const w = String(p.secretWord || '');
  const cat = imp.category || 'bu konu';
  const generic = [`${cat} ile ilgili bir şey`, 'Herkesin bildiği bir şey', 'Günlük hayatta karşılaşırız', 'Çoğu insan sever', 'İlk aklıma geleni yazdım', `${cat} denince akla gelir`, 'Biraz klasik bir şey', 'Detay vermesem de anlarsınız'];
  if (p.isImposter) return { kind: 'generic', text: pick(generic) };
  const attr = [`${[...w].length} harfli`, `"${[...w][0] || '?'}" harfiyle başlıyor`, `Son harfi "${[...w].slice(-1)[0] || '?'}"`, `${cat} kategorisinden`, `Bence ${[...w][0] || '?'} ile başlayan biri tanır`];
  return Math.random() < 0.72 ? { kind: 'attr', text: pick(attr) } : { kind: 'generic', text: pick(generic) };
}
function tickImposter(r, now) {
  const imp = r.imp;
  if (!imp || r.phase !== 'question') return;
  imp.meta = imp.meta || {};
  const active = all(r).filter(p => p.on);
  if (imp.subPhase === 'clues') {
    for (const p of botsOf(r)) {
      if (imp.clues.some(c => c.pid === p.id)) continue;
      if (!once(p, 'c', 2, 9, now)) continue;
      const c = impClue(p, imp);
      imp.meta[p.id] = c.kind;
      fire(p, 'imp:clue', c.text);
    }
    if (imp.clues.length >= active.length && active.length) {
      if (r.botGate !== 'imp-vote') { r.botGate = 'imp-vote'; r.botGateAt = now + 1800; }
      else if (now >= r.botGateAt) { r.botGate = null; D.startImposterVote(r); }
    }
  } else if (imp.subPhase === 'vote') {
    for (const p of botsOf(r)) {
      if (imp.votes.has(p.id)) continue;
      if (!once(p, 'v', 2, 9, now)) continue;
      const others = active.filter(x => x.id !== p.id);
      if (!others.length) continue;
      const weight = x => (p.isImposter ? 1 : (imp.meta[x.id] === 'generic' ? 2.6 : imp.meta[x.id] === 'attr' ? 0.5 : 1));
      const bag = others.flatMap(x => Array(Math.max(1, Math.round(weight(x) * 4))).fill(x));
      fire(p, 'imp:vote', pick(bag).id);
    }
  } else if (imp.subPhase === 'guess_common') {
    const caught = imp.caughtTargetId && r.players.get(imp.caughtTargetId);
    if (caught && caught.bot && caught.isImposter && once(caught, 'g', 2, 6, now)) {
      fire(caught, 'imp:guess', Math.random() < 0.25 ? imp.commonWord : pick(['Bilmiyorum', 'Masa', 'Deniz', 'Kalem']));
    }
  }
}

/* ---------------- Codenames ---------------- */
const up = s => String(s).toLocaleUpperCase('tr-TR');
function chooseClue(cn, team, usedClues) {
  const mine = team === 0 ? 'red' : 'blue', theirs = team === 0 ? 'blue' : 'red';
  const live = cn.cards.filter(c => !c.revealed);
  const board = new Set(cn.cards.map(c => D.fold(c.word)));
  const by = {};
  for (const c of live) by[up(c.word)] = c;
  let best = [];
  for (const [clue, members] of lex.entries()) {
    if (board.has(D.fold(clue)) || usedClues.has(clue)) continue;
    let own = [], opp = 0, neu = 0, ass = false;
    for (const m of members) {
      const c = by[m]; if (!c) continue;
      if (c.type === 'assassin') ass = true; else if (c.type === mine) own.push(c); else if (c.type === theirs) opp++; else neu++;
    }
    if (!own.length || ass || opp > 0) continue;
    const score = own.length * 3 - neu * 0.7 + Math.random() * 0.8;
    best.push({ clue, own, score });
  }
  best.sort((a, b) => b.score - a.score);
  if (best.length) {
    const top = best.slice(0, 3);
    const b = pick(top);
    const own = b.own.slice(0, 4);
    return { word: b.clue, count: own.length, targets: own.map(c => c.idx) };
  }
  // Sözlükte uygun bağlantı yoksa: ilk harf ipucu
  const c = pick(live.filter(x => x.type === mine));
  const l = up(c.word)[0];
  return { word: l + '-HARFİ', count: 1, targets: [c.idx] };
}
function tickCodenames(r, now) {
  const cn = r.cn;
  if (!cn || r.phase !== 'question' || cn.winnerTeam != null) return;
  const sig = String(cn.log.length) + ':' + (cn.clue ? 1 : 0);
  const team = cn.turnTeam;
  const mates = all(r).filter(p => p.team === team);
  const spy = mates.find(p => p.spymaster);
  const guessers = mates.filter(p => !p.spymaster);
  if (!cn.clue) {
    if (spy && spy.bot && once(spy, 'cl' + sig, 2.5, 5, now)) {
      cn.usedClues = cn.usedClues || new Set();
      const c = chooseClue(cn, team, cn.usedClues);
      cn.usedClues.add(c.word);
      cn.intent = { team, targets: c.targets, sig: null };
      fire(spy, 'cn:clue', { word: c.word, count: c.count });
    }
    return;
  }
  // Takımda insan tahminci varsa botlar karışmaz.
  if (guessers.some(p => !p.bot)) return;
  const g = guessers.find(p => p.bot);
  if (!g || cn.guessesLeft <= 0) return;
  if (!once(g, 'g' + sig, 1.8, 4, now)) return;
  const live = cn.cards.filter(c => !c.revealed);
  const mine = team === 0 ? 'red' : 'blue';
  const intent = cn.intent && cn.intent.team === team && spy && spy.bot ? cn.intent.targets.filter(i => !cn.cards[i].revealed) : null;
  let card;
  if (intent) {
    if (!intent.length) { if (Math.random() < 0.75) return fire(g, 'cn:end_turn'); }
    if (intent.length && Math.random() < 0.88) card = cn.cards[intent[0]];
  } else {
    const done = cn.clue.count + 1 - cn.guessesLeft;
    if (done >= 1 && cn.guessesLeft === 1 && Math.random() < 0.5) return fire(g, 'cn:end_turn');
  }
  if (!card) {
    const roll = Math.random();
    const own = live.filter(c => c.type === mine), neu = live.filter(c => c.type === 'neutral');
    const opp = live.filter(c => c.type !== mine && c.type !== 'neutral' && c.type !== 'assassin'), ass = live.filter(c => c.type === 'assassin');
    const pool = roll < 0.62 ? own : roll < 0.87 ? neu : roll < 0.985 ? opp : ass;
    card = pick(pool.length ? pool : live);
  }
  fire(g, 'cn:pick', card.idx);
}

/* ---------------- Tabu ---------------- */
function sayLine(card, speaker) {
  const w = String(card.word);
  const lines = [
    `Bu bir ${String(card.cat || 'kelime').toLocaleLowerCase('tr-TR')}… ${[...w].length} harfli.`,
    `Hani şey var ya… ${[...w][0] ? '"' + [...w][0].toLocaleUpperCase('tr-TR') + '" ile başlıyor' : ''}`,
    'Hepimiz biliriz, günlük hayatta sık karşılaşırız!',
    'Bunu ilk söyleyen kazanır, düşünün biraz!'
  ];
  return pick(lines);
}
function tickTabu(r, now) {
  const t = r.tabu;
  if (!t || r.phase !== 'question') return;
  const sp = r.players.get(t.speakerId), ct = r.players.get(t.controllerId);
  if (t.stage === 'ready') {
    if (sp && sp.bot && once(sp, 'tb-ready-' + t.turnIndex, 2.5, 4, now)) fire(sp, 'tabu:begin');
    return;
  }
  if (t.stage !== 'turn' || !t.card || t.card.done) return;
  const seq = t.card.seq;
  const key = 'tb' + t.turnIndex + ':' + seq;
  if (sp && sp.bot) {
    // Konuşmacı bot: kartı anlatır, bazen yasaklı kelime kaçırır, sonra DOĞRU ya da PAS der.
    if (!t.plan || t.plan.seq !== seq) {
      const slip = Math.random() < 0.28 && t.card.forbidden && t.card.forbidden.length;
      const slipAt = now + rnd(2.2, 3.6) * 1000;
      t.plan = { seq, sayAt: now + rnd(0.8, 1.6) * 1000, slip: slip ? pick(t.card.forbidden) : null, slipAt, actAt: now + rnd(4.5, 8) * 1000 + (slip ? 3000 : 0), said: false, slipped: false };
    }
    const pl = t.plan;
    if (!pl.said && now >= pl.sayAt) { pl.said = true; t.say = { seq, text: sayLine(t.card, sp), by: sp.name }; D.push(r); }
    if (pl.slip && !pl.slipped && now >= pl.slipAt) { pl.slipped = true; t.slip = { seq, word: pl.slip, by: sp.name }; D.push(r); }
    // Bot kontrolcü yakalarsa
    if (pl.slipped && ct && ct.bot && once(ct, key + 'ct', 0.7, 1.6, now)) { fire(ct, 'tabu:tabu', seq); return; }
    if (now >= pl.actAt) fire(sp, Math.random() < 0.68 ? 'tabu:correct' : 'tabu:pass', seq);
  } else if (ct && ct.bot) {
    // Konuşmacı insan: bot kontrolcü ara sıra TABU der (ceza akışını denemek için).
    if (!t.plan || t.plan.seq !== seq) t.plan = { seq, tabuAt: Math.random() < 0.12 ? now + rnd(5, 12) * 1000 : 0 };
    if (t.plan.tabuAt && now >= t.plan.tabuAt) { t.plan.tabuAt = 0; fire(ct, 'tabu:tabu', seq); }
  }
}

/* ---------------- Ana döngü ---------------- */
function tick() {
  if (!D) return;
  const now = Date.now();
  for (const r of D.rooms.values()) {
    if (!r.solo || r.paused || r.phase !== 'question' || !hasBots(r)) continue;
    try {
      if (r.game === 'werewolf') tickWW(r, now);
      else if (r.game === 'imposter') tickImposter(r, now);
      else if (r.game === 'codenames') tickCodenames(r, now);
      else if (r.game === 'tabu') tickTabu(r, now);
    } catch (e) { console.error('bot döngüsü hatası', e && e.stack || e); }
  }
}

// Oda sahibi aşamayı elle geçirebilir (denemeyi hızlandırmak için).
function skip(r) {
  if (r.phase !== 'question') return;
  if (r.game === 'werewolf' && r.ww) {
    if (r.ww.subPhase === 'night') D.resolveWerewolfNight(r);
    else if (r.ww.subPhase === 'day_discuss') D.startWerewolfVote(r);
    else if (r.ww.subPhase === 'day_vote') D.resolveWerewolfVote(r);
  } else if (r.game === 'imposter' && r.imp) {
    if (r.imp.subPhase === 'clues') D.startImposterVote(r);
    else if (r.imp.subPhase === 'vote') D.resolveImposterVote(r);
  }
}

module.exports = { init, setup, removeBots, tick, skip, hasBots, humansOf };
