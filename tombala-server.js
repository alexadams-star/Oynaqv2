// Tombala: ayrı socket alanı (/tombala). Sayıları yalnızca okuyucu görür, kartı oyuncu kendisi işaretler.
const PUAN = { c1: 10, c2: 20, t: 50, yanlis: 5 };
module.exports = io => {
  const rooms = new Map(), nsp = io.of('/tombala');
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 3 satır x 9 sütun, her satırda 5 sayı; sütunlar onluk dilimlere göre.
  function card() {
    let rows;
    do { rows = [0, 1, 2].map(() => shuffle([0,1,2,3,4,5,6,7,8]).slice(0, 5)); }
    while ([0,1,2,3,4,5,6,7,8].some(c => !rows.some(r => r.includes(c))));
    const grid = rows.map(() => Array(9).fill(0));
    for (let c = 0; c < 9; c++) {
      const lo = c ? c * 10 : 1, hi = c === 8 ? 90 : c * 10 + 9;
      const use = rows.map((r, i) => r.includes(c) ? i : -1).filter(i => i >= 0);
      const nums = shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, use.length).sort((a, b) => a - b);
      use.forEach((row, i) => { grid[row][c] = nums[i]; });
    }
    return grid;
  }
  const say = (r, text, fx) => nsp.to(r.code).emit('olay', { text, fx });
  function push(r) {
    r.seen = Date.now();
    for (const p of r.players.values()) {
      const reader = p.id === r.reader, end = r.phase === 'end';
      nsp.to(p.sid).emit('durum', {
        code: r.code, phase: r.phase, me: p.id, host: r.host, reader: r.reader, oath: r.oath,
        players: [...r.players.values()].map(x => ({ id: x.id, name: x.name, score: x.score, out: x.out, on: !!x.sid })),
        card: reader ? null : p.card, round: r.round, count: r.drawn.length, awards: r.awards, winner: r.winner,
        drawn: reader || end ? r.drawn : null,
        winCard: end && r.winner ? r.players.get(r.winner).card : null
      });
    }
  }
  setInterval(() => { for (const [k, r] of rooms) if (Date.now() - r.seen > 3 * 3600e3) rooms.delete(k); }, 600e3).unref();
  nsp.on('connection', s => {
    let r, p;
    const on = (ev, fn) => s.on(ev, a => { try { fn(a); } catch (e) { console.error('tombala', e); } });
    on('gir', ({ code, name, token } = {}) => {
      if (typeof token !== 'string' || token.length < 8) return;
      name = String(name || '').trim().slice(0, 16);
      let room = code ? rooms.get(String(code).trim().toUpperCase()) : null;
      if (code && !room) return s.emit('hata', 'Bu kodla bir tombala odası yok.');
      let old = room && room.players.get(room.tokens.get(token));
      if (!old && !name) return s.emit('hata', 'Önce adını yaz.');
      if (!room) {
        if (rooms.size >= 200) return s.emit('hata', 'Şu an çok fazla oda var, biraz sonra dene.');
        let c; do c = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPRSTUVYZ'[rnd(21)]).join(''); while (rooms.has(c));
        room = { code: c, players: new Map(), tokens: new Map(), phase: 'lobby', drawn: [], bag: [], awards: {}, round: 0, oath: false, winner: null, next: 1 };
        rooms.set(c, room);
      }
      if (!old) {
        if (room.players.size >= 30) return s.emit('hata', 'Oda dolu.');
        old = { id: room.next++, name, score: 0, out: false, card: null };
        room.players.set(old.id, old); room.tokens.set(token, old.id);
        if (!room.host) room.host = room.reader = old.id;
      }
      r = room; p = old; p.sid = s.id; s.join(r.code); push(r);
    });
    on('okuyucu', id => {
      if (!r || p.id !== r.host || r.phase === 'play' || !r.players.has(id)) return;
      r.reader = id; r.oath = false; push(r);
    });
    on('yemin', () => { if (r && p.id === r.reader && r.phase !== 'play') { r.oath = true; say(r, `🤝 ${p.name} doğru okuyacağına söz verdi!`, 'correct'); push(r); } });
    on('basla', () => {
      if (!r || (p.id !== r.host && p.id !== r.reader) || r.phase === 'play') return;
      if (!r.oath) return s.emit('hata', 'Önce okuyucu söz vermeli.');
      if (r.players.size < 2) return s.emit('hata', 'En az 1 okuyucu ve 1 oyuncu gerekli.');
      Object.assign(r, { phase: 'play', drawn: [], awards: {}, winner: null, round: r.round + 1, bag: shuffle(Array.from({ length: 90 }, (_, i) => i + 1)) });
      for (const x of r.players.values()) { x.out = false; x.card = x.id === r.reader ? null : card(); }
      say(r, '🎄 Tombala başladı, kulaklar okuyucuda!', 'hohoho'); push(r);
    });
    on('cek', () => {
      if (!r || r.phase !== 'play' || p.id !== r.reader || !r.bag.length || Date.now() - (r.last || 0) < 800) return;
      r.last = Date.now(); r.drawn.push(r.bag.pop()); nsp.to(r.code).emit('top'); push(r);
    });
    on('iddia', ({ tur, marks } = {}) => {
      if (!r || r.phase !== 'play' || !p.card || p.out || !Array.isArray(marks)) return;
      const drawn = new Set(r.drawn), marked = new Set(marks);
      const rows = p.card.map(row => row.filter(Boolean));
      if (tur === 'tombala') {
        const all = rows.flat();
        if (!all.every(n => drawn.has(n))) {
          p.out = true; say(r, `❌ ${p.name} erken "Tombala" dedi ve bu eli kaybetti!`, 'wrong');
          if ([...r.players.values()].every(x => !x.card || x.out)) r.phase = 'end';
        } else if (!all.every(n => marked.has(n))) return s.emit('hata', 'Önce kartındaki sayıların hepsini işaretle.');
        else { p.score += PUAN.t; r.winner = p.id; r.phase = 'end'; say(r, `🏆 TOMBALA! ${p.name} kazandı (+${PUAN.t})`, 'champion'); }
      } else {
        const need = tur === 'c2' ? 2 : 1, key = 'c' + need;
        if (r.awards[key]) return s.emit('hata', `${need}. çinko zaten alındı.`);
        const real = rows.filter(row => row.every(n => drawn.has(n)));
        if (real.length < need) { p.score -= PUAN.yanlis; say(r, `🙊 ${p.name} yanlış çinko dedi (-${PUAN.yanlis})`, 'wrong'); }
        else if (real.filter(row => row.every(n => marked.has(n))).length < need) return s.emit('hata', 'Önce satırındaki sayıları işaretle.');
        else { r.awards[key] = p.id; p.score += PUAN[key]; say(r, `🔔 ${need}. ÇİNKO: ${p.name} (+${PUAN[key]})`, 'cinko'); }
      }
      push(r);
    });
    s.on('disconnect', () => { if (r && p.sid === s.id) { p.sid = null; push(r); } });
  });
};
