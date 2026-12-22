'use strict';
// Takımlı Tabu: iki takım (A/B), her turda tek anlatıcı + rakip takımdan tek kontrol görevlisi.
// Tüm yetki ve puan kontrolleri burada (sunucuda) yapılır; istemci yalnızca kendi rolüne ait görünümü alır.
const crypto = require('crypto');
const { setTimeout, clearTimeout } = require('../room-clock');
const cards = require('./tabu-cards');

const TURN_MS = Number(process.env.TABU_TURN_MS) || 60000;            // anlatıcı turu
const READY_MS = Number(process.env.TABU_READY_MS) || 20000;           // sıradaki anlatıcı başlamazsa otomatik başlar
const SPEAKER_GRACE_MS = 10000;   // anlatıcı koparsa yeniden bağlanma süresi
const TEAMS = [
  { name: 'A Takımı', short: 'A', color: '#fb7185' },
  { name: 'B Takımı', short: 'B', color: '#38bdf8' }
];

let deps = { push: () => {}, finish: () => {}, shuffle: a => a };
function init(d) { deps = { ...deps, ...d }; }

const playersOf = r => [...r.players.values()];
const teamPlayers = (r, t) => playersOf(r).filter(p => p.team === t);
const num = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d; };

/* ---------------- Lobi: takım dağıtımı ---------------- */
function ensureTeams(r) {
  const ps = playersOf(r);
  const cnt = [0, 0];
  for (const p of ps) if (p.tabuTeam === 0 || p.tabuTeam === 1) cnt[p.tabuTeam]++;
  for (const p of ps) {
    if (p.tabuTeam === 0 || p.tabuTeam === 1) continue;
    const t = cnt[0] <= cnt[1] ? 0 : 1;
    p.tabuTeam = t; cnt[t]++;
  }
}
// Oyuncu kendi takımını değiştirebilir; oda yöneticisi herkesi taşıyabilir.
function setTeam(r, actor, targetId, team) {
  if (r.phase !== 'lobby') return false;
  team = Number(team);
  if (team !== 0 && team !== 1) return false;
  const target = targetId && targetId !== actor.id ? r.players.get(targetId) : actor;
  if (!target) return false;
  if (target !== actor && r.host !== actor.id) return false;
  ensureTeams(r);
  target.tabuTeam = team;
  return true;
}
function shuffleTeams(r, actor) {
  if (r.phase !== 'lobby' || r.host !== actor.id) return false;
  deps.shuffle(playersOf(r)).forEach((p, i) => { p.tabuTeam = i % 2; });
  return true;
}

/* ---------------- Oyun başlatma ---------------- */
function startGame(r) {
  ensureTeams(r);
  const ps = playersOf(r);
  const a = ps.filter(p => p.tabuTeam === 0).length, b = ps.length - a;
  if (a < 2 || b < 2) return `Her takımda en az 2 oyuncu olmalı (A: ${a}, B: ${b}). Takımları düzenle.`;
  for (const p of ps) { p.team = p.tabuTeam; p.score = 0; }
  const rounds = num(r.cfg.tabuRounds, 1, 10, 3);
  r.game = 'tabu';
  r.mode = 'team';
  r.teams = TEAMS.map(t => ({ name: t.name, color: t.color, score: 0 }));
  r.round = 0;
  r.q = { t: 'Tabu', o: [], c: '' };
  r.phase = 'question';
  r.tabu = {
    stage: 'ready', rounds, totalTurns: rounds * 2, turnIndex: 0,
    score: [0, 0], totals: [{ c: 0, p: 0, t: 0 }, { c: 0, p: 0, t: 0 }],
    sIdx: [0, 0], cIdx: [0, 0],
    activeTeam: 0, speakerId: null, controllerId: null,
    card: null, cardSeq: 0,
    turn: { c: 0, p: 0, t: 0, words: [] }, summary: null, history: [],
    events: [], eventId: 0,
    showGuessers: Boolean(r.cfg.tabuShowGuessers), difficulty: r.cfg.difficulty || 'medium',
    grace: null
  };
  beginReady(r);
  return null;
}

/* ---------------- Rol seçimi ---------------- */
function pickRotating(list, idx, preferOnline = true) {
  if (!list.length) return null;
  for (let k = 0; k < list.length; k++) {
    const i = (idx + k) % list.length;
    if (!preferOnline || list[i].on) return { p: list[i], next: i + 1 };
  }
  return { p: list[idx % list.length], next: idx + 1 };
}
function assignRoles(r) {
  const t = r.tabu, team = t.activeTeam;
  const sp = pickRotating(teamPlayers(r, team), t.sIdx[team]);
  const ct = pickRotating(teamPlayers(r, 1 - team), t.cIdx[1 - team]);
  if (!sp || !ct) return false;
  t.sIdx[team] = sp.next; t.cIdx[1 - team] = ct.next;
  t.speakerId = sp.p.id; t.controllerId = ct.p.id;
  return true;
}

/* ---------------- Aşamalar ---------------- */
function addEvent(r, type, extra = {}) {
  const t = r.tabu;
  t.events.push({ id: ++t.eventId, type, team: t.activeTeam, at: Date.now(), ...extra });
  if (t.events.length > 8) t.events.shift();
}

function beginReady(r) {
  const t = r.tabu;
  clearTimeout(r.timer); clearTimeout(t.grace);
  if (t.turnIndex >= t.totalTurns) return endGame(r);
  t.activeTeam = t.turnIndex % 2;                       // A, B, A, B …
  if (!teamPlayers(r, 0).length || !teamPlayers(r, 1).length || !assignRoles(r)) return endGame(r);
  t.stage = 'ready'; t.card = null;
  t.turn = { c: 0, p: 0, t: 0, words: [] };
  r.round = Math.floor(t.turnIndex / 2) + 1;
  r.deadline = Date.now() + READY_MS; r.activeSec = READY_MS / 1000;
  r.timer = setTimeout(() => startTurn(r), READY_MS);
  deps.push(r);
}

function startTurn(r) {
  const t = r.tabu;
  if (!t || t.stage !== 'ready' || r.phase !== 'question') return;
  clearTimeout(r.timer);
  t.stage = 'turn';
  r.startedAt = Date.now();
  r.deadline = Date.now() + TURN_MS; r.activeSec = TURN_MS / 1000;
  drawCard(r);
  addEvent(r, 'start');
  r.timer = setTimeout(() => endTurn(r, 'time'), TURN_MS);
  deps.push(r);
}

function drawCard(r) {
  const t = r.tabu;
  const level = ['easy', 'medium', 'hard'].includes(t.difficulty) ? t.difficulty : 'medium';
  let pool = cards.byLevel(level);
  let fresh = pool.filter(c => !r.usedKeys.has('tb:' + c.id));
  if (!fresh.length) { pool.forEach(c => r.usedKeys.delete('tb:' + c.id)); fresh = pool; }
  const c = fresh[crypto.randomInt(fresh.length)];
  r.usedKeys.add('tb:' + c.id);
  t.card = { seq: ++t.cardSeq, word: c.word, forbidden: c.forbidden, cat: c.cat, level: c.level, done: false };
}

// Tek kelime = tek işlem: kart `seq` ile eşleşmeli ve daha önce işlenmemiş olmalı.
function act(r, p, kind, seq) {
  const t = r.tabu;
  if (!t || r.phase !== 'question' || t.stage !== 'turn' || !t.card) return false;
  if (Date.now() > r.deadline) return false;
  if (Number(seq) !== t.card.seq || t.card.done) return false;
  if (kind === 'correct' || kind === 'pass') { if (p.id !== t.speakerId) return false; }
  else if (kind === 'tabu') { if (p.id !== t.controllerId || p.team === t.activeTeam) return false; }
  else return false;
  const card = t.card;
  card.done = true;
  const team = t.activeTeam;
  if (kind === 'correct') { t.score[team] += 1; t.turn.c++; t.totals[team].c++; }
  else if (kind === 'tabu') { t.score[team] -= 1; t.turn.t++; t.totals[team].t++; }
  else { t.turn.p++; t.totals[team].p++; }
  t.turn.words.push({ w: card.word, r: kind });
  r.teams[team].score = t.score[team];
  addEvent(r, kind, { word: card.word, by: p.name });
  drawCard(r);
  deps.push(r);
  return true;
}

function endTurn(r, reason) {
  const t = r.tabu;
  if (!t || t.stage !== 'turn' || r.phase !== 'question') return;
  clearTimeout(r.timer); clearTimeout(t.grace);
  const sp = r.players.get(t.speakerId);
  t.summary = {
    team: t.activeTeam, speakerName: sp ? sp.name : '—', speakerAv: sp ? sp.av : '',
    c: t.turn.c, p: t.turn.p, t: t.turn.t, net: t.turn.c - t.turn.t, words: t.turn.words, reason: reason || 'time',
    turnNo: t.turnIndex + 1
  };
  t.history.push(t.summary);
  addEvent(r, 'end');
  t.card = null; t.stage = 'between';
  t.turnIndex++;
  beginReady(r);
}

function endGame(r) {
  const t = r.tabu;
  clearTimeout(r.timer); clearTimeout(t.grace);
  t.stage = 'over'; t.card = null;
  for (let i = 0; i < 2; i++) r.teams[i].score = t.score[i];
  deps.finish(r);
}

/* ---------------- Oyuncu eylemleri ---------------- */
function begin(r, p) {
  const t = r.tabu;
  if (!t || t.stage !== 'ready' || r.phase !== 'question') return;
  if (p.id !== t.speakerId && p.id !== r.host) return;
  startTurn(r);
}

/* ---------------- Bağlantı olayları ---------------- */
function repickController(r) {
  const t = r.tabu;
  const opp = teamPlayers(r, 1 - t.activeTeam);
  const ct = pickRotating(opp, t.cIdx[1 - t.activeTeam]);
  if (ct) { t.cIdx[1 - t.activeTeam] = ct.next; t.controllerId = ct.p.id; }
}
function onDisconnect(r, p) {
  const t = r.tabu;
  if (!t || r.phase !== 'question') return;
  if (t.stage === 'ready' && (p.id === t.speakerId || p.id === t.controllerId)) { assignRoles(r); deps.push(r); return; }
  if (t.stage !== 'turn') return;
  if (p.id === t.controllerId) { repickController(r); deps.push(r); }
  else if (p.id === t.speakerId) {
    clearTimeout(t.grace);
    t.grace = setTimeout(() => { if (r.tabu === t && !p.on && r.players.has(p.id)) endTurn(r, 'disconnect'); }, SPEAKER_GRACE_MS);
  }
}
function onLeave(r, p) {
  const t = r.tabu;
  if (!t || r.phase !== 'question') return;
  if (!teamPlayers(r, 0).length || !teamPlayers(r, 1).length) return endGame(r);
  if (t.stage === 'turn') {
    if (p.id === t.speakerId) return endTurn(r, 'left');
    if (p.id === t.controllerId) { repickController(r); deps.push(r); return; }
  } else if (t.stage === 'ready' && (p.id === t.speakerId || p.id === t.controllerId)) { assignRoles(r); }
  deps.push(r);
}

/* ---------------- Görünüm (rol bazlı) ---------------- */
const mini = p => p ? { id: p.id, name: p.name, av: p.av, on: p.on } : null;
function roleOf(r, p) {
  const t = r.tabu;
  if (p.id === t.speakerId) return 'speaker';
  if (p.id === t.controllerId) return 'controller';
  return p.team === t.activeTeam ? 'guesser' : 'watcher';
}
function view(r, p) {
  const t = r.tabu;
  const role = roleOf(r, p);
  // Kelime kartı: anlatıcı, kontrol görevlisi ve rakip takım izleyicileri görür; anlatıcının takım arkadaşları
  // yalnızca "takım arkadaşları da görsün" seçeneği açıksa görür (aksi halde tahmin anlamsız olurdu).
  const mayShow = role === 'speaker' || role === 'controller' || role === 'watcher' || (role === 'guesser' && t.showGuessers);
  const card = t.stage === 'turn' && t.card ? (mayShow ? { seq: t.card.seq, word: t.card.word, forbidden: t.card.forbidden, cat: t.card.cat, level: t.card.level } : { seq: t.card.seq, hidden: true }) : null;
  const ev = t.events[t.events.length - 1] || null;
  return {
    stage: t.stage, role,
    myTeam: p.team,
    activeTeam: t.activeTeam,
    speaker: mini(r.players.get(t.speakerId)), controller: mini(r.players.get(t.controllerId)),
    turnNo: Math.min(t.turnIndex + 1, t.totalTurns), totalTurns: t.totalTurns, round: r.round, rounds: t.rounds,
    score: [...t.score],
    teams: TEAMS.map((tm, i) => ({
      ...tm, score: t.score[i], totals: { ...t.totals[i] },
      players: teamPlayers(r, i).map(x => ({ ...mini(x), role: x.id === t.speakerId ? 'speaker' : x.id === t.controllerId ? 'controller' : '' }))
    })),
    card,
    turn: { c: t.turn.c, p: t.turn.p, t: t.turn.t },
    // Bot modu: konuşmacı botun anlatımı ve yasaklı kelime kaçırması (yalnızca kontrol görevlisi/rakipler görür).
    say: t.stage === 'turn' && t.card && t.say && t.say.seq === t.card.seq ? { text: t.say.text, by: t.say.by } : null,
    slip: t.stage === 'turn' && t.card && t.slip && t.slip.seq === t.card.seq && (role === 'controller' || role === 'watcher') ? { word: t.slip.word, by: t.slip.by } : null,
    canBegin: t.stage === 'ready' && (p.id === t.speakerId || p.id === r.host),
    summary: t.summary,
    event: ev && Date.now() - ev.at < 15000 ? ev : null,
    history: r.phase === 'end' || t.stage === 'over' ? t.history : [],
    showGuessers: t.showGuessers, difficulty: t.difficulty
  };
}

module.exports = { init, TEAMS, TURN_MS, READY_MS, ensureTeams, setTeam, shuffleTeams, startGame, begin, act, endTurn, onDisconnect, onLeave, view, roleOf };
