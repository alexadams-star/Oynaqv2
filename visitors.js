'use strict';
// Kim, ne zaman girdi, ne zaman çıktı? Kayıtlar /ziyaretciler sayfasında görünür.
// Gerekli ortam değişkeni: ADMIN_SIFRE  (ayarlanmazsa sayfa kapalıdır)
// İsteğe bağlı: ZIYARET_DOSYASI  (kalıcı diskteki bir dosya yolu; yoksa kayıtlar yeniden başlatmada silinir)
const fs = require('fs');
const crypto = require('crypto');

const MAX = 3000;
const FILE = process.env.ZIYARET_DOSYASI || '';
let rows = [];
let seq = 0;

// Dosyadan geri yükle: aynı id'nin son satırı geçerlidir.
if (FILE && fs.existsSync(FILE)) {
  const byId = new Map();
  for (const line of fs.readFileSync(FILE, 'utf8').split('\n')) {
    if (!line) continue;
    try { const r = JSON.parse(line); byId.set(r.id, r); } catch (e) {}
  }
  rows = [...byId.values()].slice(-MAX);
  for (const r of rows) if (!r.out && !r.view) r.out = r.seen || r.in; // sunucu kapanınca açık kalanlar
  try { fs.writeFileSync(FILE, rows.map(r => JSON.stringify(r) + '\n').join('')); } catch (e) {}
}

const clip = (v, n) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const ipOf = (headers, fallback) => clip(String(headers['x-forwarded-for'] || fallback || '').split(',')[0], 45);
function device(ua) {
  ua = String(ua || '');
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Bilinmiyor';
  const br = /Instagram/.test(ua) ? 'Instagram' : /EdgA?\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : '';
  return (os + ' ' + br).trim();
}
const time = t => t ? new Date(t).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' }) : '';
function save(r) {
  if (FILE) fs.appendFile(FILE, JSON.stringify(r) + '\n', () => {});
}
function add(r) {
  r.id = Date.now().toString(36) + '-' + (seq++).toString(36);
  rows.push(r);
  if (rows.length > MAX) rows.shift();
  save(r);
  return r;
}

function track(socket) {
  const h = socket.handshake.headers;
  const auth = socket.handshake.auth || {};
  const r = add({ in: Date.now(), out: 0, name: clip(auth.ad, 12), room: '', ip: ipOf(h, socket.handshake.address), dev: device(h['user-agent']) });
  console.log(`[GİRİŞ] ${time(r.in)} · ${r.name || 'isimsiz'} · ${r.ip} · ${r.dev}`);

  const note = (name, room) => {
    if (name) r.name = clip(name, 12);
    if (room) r.room = clip(room, 8).toUpperCase();
    r.seen = Date.now();
    save(r);
  };
  socket.on('create', name => {
    note(name);
    setImmediate(() => note('', socket.data && socket.data.code));
  });
  socket.on('join', (code, name) => {
    setImmediate(() => { const ok = socket.data && socket.data.code; note(name, ok || ''); });
  });
  socket.on('rejoin', () => setImmediate(() => note('', socket.data && socket.data.code)));
  socket.on('disconnect', () => {
    r.out = Date.now();
    save(r);
    console.log(`[ÇIKIŞ] ${time(r.out)} · ${r.name || 'isimsiz'} · ${r.ip} · ${duration(r.out - r.in)} kaldı`);
  });
}

// Socket kullanmayan sayfalar için yalnızca giriş kaydı.
function view(req, label) {
  const r = add({ in: Date.now(), out: 0, view: label, name: '', room: '', ip: ipOf(req.headers, req.socket.remoteAddress), dev: device(req.headers['user-agent']) });
  console.log(`[GİRİŞ] ${time(r.in)} · ${label} · ${r.ip} · ${r.dev}`);
}

function duration(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return s + ' sn';
  if (s < 3600) return Math.floor(s / 60) + ' dk ' + (s % 60) + ' sn';
  return Math.floor(s / 3600) + ' sa ' + Math.floor(s % 3600 / 60) + ' dk';
}

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = v => crypto.createHash('sha256').update(String(v)).digest();

function page(req, res) {
  const pass = process.env.ADMIN_SIFRE;
  const send = (code, body, extra) => {
    res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...extra });
    res.end(body);
  };
  if (!pass) return send(503, '<meta charset="utf-8">Ziyaretçi sayfası kapalı: ADMIN_SIFRE ortam değişkenini ayarla.');
  const [type, value] = String(req.headers.authorization || '').split(' ');
  const given = type === 'Basic' ? Buffer.from(value || '', 'base64').toString('utf8').replace(/^[^:]*:/, '') : '';
  if (!crypto.timingSafeEqual(hash(given), hash(pass))) {
    return send(401, '<meta charset="utf-8">Şifre gerekli.', { 'WWW-Authenticate': 'Basic realm="Oynaq", charset="UTF-8"' });
  }
  const now = Date.now();
  const day = t => new Date(t).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' });
  const today = rows.filter(r => day(r.in) === day(now));
  const online = rows.filter(r => !r.out && !r.view);
  const body = rows.slice().reverse().map(r => `<tr>
    <td><b>${esc(r.name || r.view || 'isimsiz')}</b>${r.room ? `<small>Oda ${esc(r.room)}</small>` : ''}</td>
    <td>${esc(time(r.in))}</td>
    <td>${r.view ? '—' : r.out ? esc(time(r.out)) : '<span class="on">● Sitede</span>'}</td>
    <td>${r.view ? '—' : esc(duration((r.out || now) - r.in))}</td>
    <td>${esc(r.dev)}<small>${esc(r.ip)}</small></td></tr>`).join('');
  send(200, `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="30"><meta name="robots" content="noindex"><title>Oynaq · Ziyaretçiler</title><style>
body{margin:0;padding:16px;background:#0f0b1e;color:#f5f3ff;font:14px/1.4 system-ui,sans-serif}h1{margin:0 0 12px;font-size:22px}
.s{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px}.s div{background:#1b1535;border:1px solid #3a2f6b;border-radius:14px;padding:10px 18px}.s b{display:block;font-size:26px}
.w{overflow-x:auto;background:#1b1535;border-radius:14px}table{border-collapse:collapse;width:100%;min-width:620px}
th,td{text-align:left;padding:9px 12px;border-bottom:1px solid #2c2352;white-space:nowrap}th{color:#a49bc9;font-size:12px}
small{display:block;color:#a49bc9}.on{color:#4ade80;font-weight:700}</style></head><body>
<h1>👀 Ziyaretçiler</h1><div class="s"><div><b>${online.length}</b>şu an sitede</div><div><b>${today.length}</b>bugünkü giriş</div><div><b>${new Set(today.map(r => r.ip)).size}</b>bugün farklı IP</div></div>
<div class="w"><table><tr><th>KİM</th><th>GİRİŞ</th><th>ÇIKIŞ</th><th>SÜRE</th><th>CİHAZ</th></tr>${body || '<tr><td colspan="5">Henüz kayıt yok.</td></tr>'}</table></div></body></html>`);
}

module.exports = { track, view, page };
