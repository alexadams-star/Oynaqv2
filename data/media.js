'use strict';
const crypto = require('crypto');

// Render -> Environment -> TMDB_API_KEY. Both v3 API keys and v4 read tokens work.
const TMDB_KEY = String(process.env.TMDB_API_KEY || process.env.TMDB_READ_ACCESS_TOKEN || '').trim();
const hasTmdb = () => Boolean(TMDB_KEY);
const tmdbHeaders = TMDB_KEY.startsWith('eyJ') ? { Authorization: `Bearer ${TMDB_KEY}` } : {};

const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const cache = new Map();
const getC = k => { const h = cache.get(k); return h && h.exp > Date.now() ? h.v : undefined; };
const setC = (k, v, ms) => cache.set(k, { v, exp: Date.now() + ms });
const shuffle = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };

const stats = { songRequests: 0, songSuccess: 0, filmRequests: 0, filmSuccess: 0, filmNoFrames: 0, lastFilmError: '' };
async function getJson(url, headers = {}) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 7500);
  try {
    const r = await fetch(url, { signal: c.signal, headers });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}

function titleScore(candidate, wanted) {
  const a = fold(candidate), b = fold(wanted);
  if (!a || !b) return 0;
  if (a === b) return 10;
  if (a.includes(b) || b.includes(a)) return 7;
  const aa = new Set(a.split(' ')), bb = b.split(' ');
  const common = bb.filter(w => aa.has(w)).length;
  return common / Math.max(1, bb.length) * 5;
}
function artistScore(candidate, wanted) {
  const a = fold(candidate), b = fold(wanted);
  if (!a || !b) return 0;
  if (a === b) return 7;
  if (a.includes(b) || b.includes(a)) return 5;
  const first = b.split(' ')[0];
  return first.length > 3 && a.split(' ').includes(first) ? 2 : 0;
}

async function resolveSong(item) {
  stats.songRequests++;
  const key = 's:' + item.id;
  const hit = getC(key);
  if (hit !== undefined) { if (hit) stats.songSuccess++; return hit; }
  let url = null;
  if (item.appleId) {
    // Kimliği bilinen şarkı: arama yerine doğrudan o kayıt alınır.
    try {
      const j = await getJson('https://itunes.apple.com/lookup?' + new URLSearchParams({ id: item.appleId, country: 'TR' }));
      const found = (j.results || []).find(x => x.previewUrl);
      if (found) url = found.previewUrl;
    } catch (e) { /* Aşağıdaki aramaya düş. */ }
  }
  const queries = [item.artist + ' ' + item.title, item.title + ' ' + item.artist, item.title];
  for (const country of url ? [] : ['TR', 'US']) {
    for (const term of queries) {
      try {
        const j = await getJson('https://itunes.apple.com/search?' + new URLSearchParams({ media: 'music', entity: 'song', limit: '25', country, term }));
        const ranked = (j.results || []).filter(x => x.previewUrl).map(x => ({
          x,
          score: titleScore(x.trackName, item.title) * 1.25 + artistScore(x.artistName, item.artist)
        })).sort((a, b) => b.score - a.score);
        if (ranked[0] && ranked[0].score >= 9) { url = ranked[0].x.previewUrl; break; }
      } catch (e) { /* Try the next query/provider. */ }
    }
    if (url) break;
  }
  if (!url) {
    for (const term of [`track:"${item.title}" artist:"${item.artist}"`, `${item.title} ${item.artist}`]) {
      try {
        const j = await getJson('https://api.deezer.com/search?' + new URLSearchParams({ limit: '25', q: term }));
        const ranked = (j.data || []).filter(x => x.preview).map(x => ({
          x,
          score: titleScore(x.title, item.title) * 1.25 + artistScore(x.artist && x.artist.name, item.artist)
        })).sort((a, b) => b.score - a.score);
        if (ranked[0] && ranked[0].score >= 9) { url = ranked[0].x.preview; break; }
      } catch (e) { /* Continue; the catalog will skip unavailable previews. */ }
    }
  }
  if (url) stats.songSuccess++;
  setC(key, url, url ? 6 * 3600e3 : 90e3);
  return url;
}

function tmdbUrl(path, params = {}) {
  const u = new URL('https://api.themoviedb.org/3' + path);
  if (!tmdbHeaders.Authorization) u.searchParams.set('api_key', TMDB_KEY);
  for (const [k, v] of Object.entries(params)) if (v != null && v !== '') u.searchParams.set(k, String(v));
  return u.toString();
}

async function resolveCommonsFilm(item) {
  const title = item.en || item.title;
  if (!title) return [];
  const terms = [
    `${title} film still`,
    `${title} movie scene`,
    `${title} screenshot`,
    `${title} film`,
    title
  ];
  const collected = [];
  const results = await Promise.all(terms.map(async term => {
    try {
      const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
        action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: '6',
        gsrsearch: term, gsrlimit: '50', prop: 'imageinfo', iiprop: 'url|size', iiurlwidth: '1280'
      });
      return await getJson(url, { 'User-Agent': 'PartiOdasi/1.3 (film quiz)' });
    } catch (e) {
      stats.lastFilmError = String(e && e.message || 'Wikimedia araması başarısız').slice(0, 100);
      return null;
    }
  }));
  for (const data of results.filter(Boolean)) {
    const pages = Object.values(data.query?.pages || []);
    for (const page of pages) {
      const fileName = String(page.title || '').replace(/^File:/i, '');
      const lower = fileName.toLocaleLowerCase('en');
      const info = page.imageinfo?.[0] || {};
      const imageUrl = info.thumburl || info.url;
      const width = Number(info.width || 0), height = Number(info.height || 0);
      if (!imageUrl || !/^https:\/\//i.test(imageUrl)) continue;
      if ((width && width < 500) || (height && height < 280)) continue;
      if (width && height && width / height < 1.3) continue;
      if (/poster|cover|logo|soundtrack|book|dvd|bluray|promo|banner|advert|wallpaper|collage/i.test(lower)) continue;
      const normalizedName = fold(fileName);
      const tokens = fold(title).split(' ').filter(x => x.length > 2 && !['the','and','for','with','from'].includes(x));
      const tokenHits = tokens.filter(t => normalizedName.includes(t)).length;
      const allTitleTokensMatch = tokens.length > 0 && tokenHits === tokens.length;
      const score = titleScore(fileName, title) + tokenHits * 1.5
        + (/scene|still|screenshot|frame|film|movie/i.test(lower) ? 3 : 0);
      // Alakasız filmleri engelle: başlıktaki anlamlı kelimelerin tamamı dosya adında bulunmalı.
      if (allTitleTokensMatch && (score >= 6 || tokens.length === 1 && score >= 4)) {
        collected.push({ score, url: imageUrl, name: fileName });
      }
    }
  }
  const unique = new Map();
  for (const item of collected.sort((a,b)=>b.score-a.score)) {
    if (!unique.has(item.url)) unique.set(item.url, item);
  }
  return [...unique.values()].slice(0, 8).map(x => x.url);
}


async function resolveOpenverseFilm(item) {
  const title = item.en || item.title;
  if (!title) return [];
  const terms = [`"${title}" film still`, `"${title}" movie scene`, `"${title}" screenshot`];
  const responses = await Promise.all(terms.map(async term => {
    try {
      const url = 'https://api.openverse.org/v1/images/?' + new URLSearchParams({
        q: term, page_size: '30', aspect_ratio: 'wide', size: 'large', mature: 'false'
      });
      return await getJson(url, { 'User-Agent': 'Oyn aq party game/1.6 (film still search)' });
    } catch (e) {
      stats.lastFilmError = String(e && e.message || 'Openverse görsel araması başarısız').slice(0, 100);
      return null;
    }
  }));
  const wantedTokens = fold(title).split(' ').filter(x => x.length > 2 && !['the','and','for','with','from'].includes(x));
  const found = [];
  for (const response of responses.filter(Boolean)) {
    for (const image of response.results || []) {
      const tags = (image.tags || []).map(tag => typeof tag === 'string' ? tag : tag && tag.name || '').join(' ');
      const searchable = fold([image.title, tags, image.source, image.foreign_landing_url].join(' '));
      const hits = wantedTokens.filter(token => searchable.split(' ').includes(token)).length;
      const required = wantedTokens.length <= 1 ? 1 : Math.max(2, Math.ceil(wantedTokens.length * 0.66));
      const width = Number(image.width || 0), height = Number(image.height || 0);
      const imageUrl = image.url || image.thumbnail;
      if (!imageUrl || !/^https:\/\//i.test(imageUrl)) continue;
      if (width && width < 640 || height && height < 360) continue;
      if (width && height && width / height < 1.3) continue;
      if (hits < required) continue;
      if (/poster|cover|logo|soundtrack|book|dvd|bluray|wallpaper|collage|fan.?art/i.test(String(image.title || ''))) continue;
      found.push({ score: hits * 4 + titleScore(image.title, title), url: imageUrl });
    }
  }
  const unique = new Map();
  for (const item of found.sort((a, b) => b.score - a.score)) if (!unique.has(item.url)) unique.set(item.url, item);
  return [...unique.values()].slice(0, 8).map(item => item.url);
}

async function resolveFilm(item, n = 5, usedSceneUrls = new Set()) {
  stats.filmRequests++;
  const key = 'f:' + item.id;
  let pool = getC(key);

  if (pool === undefined) {
    let rawPool = Array.isArray(item.images)
      ? item.images.filter(u => typeof u === 'string' && /^https:\/\//i.test(u))
      : Array.isArray(item.scenes) ? item.scenes.map(x => typeof x === 'string' ? x : x && (x.img || x.url)).filter(u => typeof u === 'string' && /^https:\/\//i.test(u)) : [];
    let movieId = item.tmdb || null;
    let searchError = '';
    let matchedMovie = null;
    const spoilerRisk = [];

    // TMDB aramasını tüm ad varyantlarıyla (özgün, İngilizce, takma ad) ve her iki dilde yap.
    if (hasTmdb() && !movieId) {
      const names = [...new Set([item.en, item.title, ...(Array.isArray(item.search) ? item.search : [])].filter(Boolean))];
      const searches = await Promise.all(names.flatMap(query =>
        ['en-US', 'tr-TR'].flatMap(language => [true, false].map(async withYear => {
          try {
            return await getJson(tmdbUrl('/search/movie', {
              query, ...(withYear && item.year ? { year: item.year } : {}),
              include_adult: false, language
            }), tmdbHeaders);
          } catch (e) {
            searchError = String(e && e.message || 'TMDB film araması başarısız');
            return null;
          }
        }))
      ));
      const candidates = searches.filter(Boolean).flatMap(data => data.results || []);
      const compact = v => fold(v).replace(/ /g, '');
      const sameName = (x, w) => compact(x.title) === compact(w) || compact(x.original_title) === compact(w);
      const similarity = (x, w) => Math.max(titleScore(x.title, w), titleScore(x.original_title, w));
      const yearOk = x => !item.year || String(x.release_date || '').startsWith(String(item.year));
      const score = x => {
        const exact = names.some(w => sameName(x, w));
        const similar = Math.max(...names.map(w => similarity(x, w)));
        return (exact ? 20 : similar) + (yearOk(x) ? 5 : 0) + Math.min(3, (x.vote_count || 0) / 2000);
      };
      // Başlık ve yıl eşleşmesi zayıfsa bu filmin görselini asla kullanma.
      matchedMovie = [...candidates].sort((a, b) => score(b) - score(a)).find(x =>
        yearOk(x) && (names.some(w => sameName(x, w)) || names.some(w => similarity(x, w) >= 8.2))
      ) || null;
      movieId = matchedMovie?.id || null;
      // Arama sonucundaki ana görsel yazı içerebilir; yalnızca yedek katmanına eklenir.
      if (matchedMovie?.backdrop_path) spoilerRisk.push('https://image.tmdb.org/t/p/w1280' + matchedMovie.backdrop_path);
    }

    if (hasTmdb() && movieId) {
      try {
        const images = await getJson(tmdbUrl(`/movie/${movieId}/images`, {
          include_image_language: 'en,null,xx'
        }), tmdbHeaders);
        const backdrops = (images.backdrops || []).filter(x =>
          x.file_path && x.width >= 900 && x.height >= 500 &&
          (x.aspect_ratio || x.width / Math.max(1, x.height)) >= 1.5
        );
        // Yazısız (dilsiz) kareler cevabı ele vermez; başlık yazılı kareler yalnızca yedek olarak tutulur.
        const textless = shuffle(backdrops.filter(x => x.iso_639_1 === null || x.iso_639_1 === 'xx'));
        const withText = shuffle(backdrops.filter(x => x.iso_639_1 !== null && x.iso_639_1 !== 'xx'));
        rawPool.push(...textless.map(x => 'https://image.tmdb.org/t/p/w1280' + x.file_path));
        spoilerRisk.push(...withText.map(x => 'https://image.tmdb.org/t/p/w1280' + x.file_path));
      } catch (e) {
        stats.lastFilmError = String(e && e.message || 'TMDB görsel isteği başarısız').slice(0, 100);
      }

      if (!rawPool.length && !spoilerRisk.length) {
        try {
          const details = await getJson(tmdbUrl(`/movie/${movieId}`, { language: 'en-US' }), tmdbHeaders);
          if (details.backdrop_path) spoilerRisk.push('https://image.tmdb.org/t/p/w1280' + details.backdrop_path);
        } catch (e) {
          stats.lastFilmError = String(e && e.message || 'TMDB film detayı alınamadı').slice(0, 100);
        }
      }
    } else if (hasTmdb() && searchError) {
      stats.lastFilmError = searchError.slice(0, 100);
    }

    rawPool = [...new Set(rawPool)].filter(u => /^https:\/\//i.test(u));
    // Bir film için tek kare yeterli değildir: ikinci ve sonraki farklı kareler için
    // Wikimedia Commons yedeğini TMDB tek görsel döndürse bile dene.
    if (rawPool.length < 2) {
      const commonsFrames = await resolveCommonsFilm(item);
      rawPool.push(...commonsFrames);
    }
    // Wikimedia yetersizse Openverse üzerinden ek bağımsız arama yap.
    if (rawPool.length < 2) {
      const openverseFrames = await resolveOpenverseFilm(item);
      rawPool.push(...openverseFrames);
    }
    const isHttps = u => /^https:\/\//i.test(u);
    const good = [...new Set(rawPool)].filter(isHttps);
    const other = [...new Set(spoilerRisk)].filter(u => isHttps(u) && !good.includes(u));
    pool = { good, other };
    if (good.length || other.length) setC(key, pool, 12 * 3600e3);
    else setC(key, null, 10 * 60e3);
  }

  if (pool === null || (pool && !pool.good.length && !pool.other.length)) {
    if (!stats.lastFilmError) {
      stats.lastFilmError = hasTmdb()
        ? 'TMDB ve Wikimedia bu film için doğrulanabilir yatay kare döndürmedi'
        : 'TMDB_API_KEY eksik; Wikimedia yedeğinde doğrulanabilir film karesi bulunamadı';
    }
    stats.filmNoFrames++;
    return null;
  }

  // Önce yazısız kareler (karışık sırada), eksik kalırsa başlık yazılı yedekler.
  const order = list => { const fresh = list.filter(u => !usedSceneUrls.has(u)); return shuffle(fresh.length ? fresh : list); };
  const picked = [...order(pool.good), ...order(pool.other)].slice(0, n);
  picked.forEach(u => usedSceneUrls.add(u));
  stats.filmSuccess++;
  stats.lastFilmError = '';
  return picked;
}

/* ---------- Marka logosu: açılmayan adres oyuna hiç gönderilmez ---------- */
const LOGO_DOMAINS = { disneyplus: 'disneyplus.com', primevideo: 'primevideo.com', mercedes: 'mercedes-benz.com', cocacola: 'coca-cola.com', playstation: 'playstation.com', telegram: 'telegram.org', twitch: 'twitch.tv', discord: 'discord.com', minecraft: 'minecraft.net', steam: 'steampowered.com' };
async function imageOk(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { 'User-Agent': 'PartiOdasi/1.0' } });
    return r.ok && /^image\//i.test(r.headers.get('content-type') || '');
  } catch (e) { return false; }
}
async function resolveLogo(item) {
  const id = item.id.slice(5);
  // Snapchat sarısı açık zeminde görünmüyor.
  const first = id === 'snapchat' ? item.image + '/000000' : item.image;
  const backup = `https://www.google.com/s2/favicons?domain=${LOGO_DOMAINS[id] || id + '.com'}&sz=256`;
  for (const url of [first, backup]) if (url && await imageOk(url)) return url;
  return null;
}

/* ---------- Kulüp arması: yalnızca kulübün kendi Wikipedia bilgi kutusundaki dosya ---------- */
const WIKI = 'https://en.wikipedia.org/w/api.php?';
async function resolveCrest(item) {
  const headers = { 'User-Agent': 'PartiOdasi/1.0' };
  for (const page of [`${item.page} (football)`, item.page]) {
    try {
      const parsed = await getJson(WIKI + new URLSearchParams({ action: 'parse', format: 'json', page, prop: 'wikitext', section: '0', redirects: '1' }), headers);
      const text = String(parsed.parse?.wikitext?.['*'] || '').replace(/<!--[\s\S]*?-->/g, '');
      if (!/\{\{\s*Infobox football club/i.test(text)) continue;
      const field = text.match(/\|[ \t]*image[ \t]*=[ \t]*(?:\[\[)?(?:(?:File|Image):)?([^|\]\n{}<]+\.(?:svg|png|jpe?g|gif|webp))/i);
      if (!field) continue;
      const info = await getJson(WIKI + new URLSearchParams({ action: 'query', format: 'json', titles: 'File:' + field[1].trim(), prop: 'imageinfo', iiprop: 'url', iiurlwidth: '500' }), headers);
      const file = Object.values(info.query?.pages || {})[0]?.imageinfo?.[0];
      const url = file?.thumburl || file?.url;
      if (url) return url;
    } catch (e) { stats.lastFilmError = String(e && e.message || 'Kulüp arması bulunamadı').slice(0, 100); }
  }
  return null; // Emin değilsek arma göstermeyiz; sunucu başka kulüp seçer.
}

async function resolveVisual(item) {
  const key = 'v:' + item.id;
  const hit = getC(key);
  if (hit !== undefined) return hit;
  const kind = String(item.id || '').split('-')[0];
  if (kind === 'logo' || kind === 'club') {
    const found = await (kind === 'logo' ? resolveLogo(item) : resolveCrest(item));
    setC(key, found, found ? 24 * 3600e3 : 60e3);
    return found;
  }
  let url = item.image || null;
  if (!url && item.page) {
    try {
      const j = await getJson('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(item.page.replace(/ /g, '_')), { 'User-Agent': 'PartiOdasi/1.0' });
      url = j.thumbnail?.source || j.originalimage?.source || null;
    } catch (e) { stats.lastFilmError = String(e && e.message || 'Wikipedia görseli alınamadı').slice(0, 100); }
    if (!url) {
      try {
        const api = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action:'query', format:'json', origin:'*', generator:'search', gsrnamespace:'6', gsrsearch:item.page, gsrlimit:'15', prop:'imageinfo', iiprop:'url', iiurlwidth:'800' });
        const data = await getJson(api, { 'User-Agent': 'PartiOdasi/1.0' });
        const pages = Object.values(data.query?.pages || {}).map(page => ({
          score: titleScore(page.title, item.page) - (/logo|flag|coat of arms|poster|book cover/i.test(page.title || '') ? 8 : 0),
          url: page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url
        })).filter(x => x.url && /^https:\/\//i.test(x.url) && x.score >= 1).sort((a,b)=>b.score-a.score);
        url = pages[0]?.url || null;
      } catch (e) { stats.lastFilmError = String(e && e.message || 'Commons görsel araması başarısız').slice(0, 100); }
    }
  }
  if (url && /^https:\/\//i.test(url)) { setC(key, url, 24 * 3600e3); return url; }
  setC(key, null, 60e3);
  return null;
}

const PXUA = { 'User-Agent': 'PartiOdasi/1.0 (party game)' };
const PX_W = [20, 40, 60, 120];
const px = { ok: 0, fail: 0, checked: 0, running: false };
async function imgOk(url) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), 7000);
  try {
    const r = await fetch(url, { signal: c.signal, headers: PXUA });
    const ok = r.ok && /^image\//.test(r.headers.get('content-type') || '');
    await r.arrayBuffer().catch(() => {});
    return ok;
  } catch (e) { return false; } finally { clearTimeout(t); }
}
async function resolvePixel(item) {
  const key = 'p:' + item.title, hit = getC(key);
  if (hit !== undefined) return hit;
  let res = null;
  try {
    const j = await getJson('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(item.title.replace(/ /g, '_')), PXUA);
    const src = j.thumbnail && j.thumbnail.source;
    if (src && src.includes('/wikipedia/commons/') && /\/\d+px-/.test(src) && !/\.svg/i.test(src)) {
      const small = PX_W.map(w => src.replace(/\/\d+px-/, '/' + w + 'px-'));
      const oks = await Promise.all([...small, src].map(imgOk));
      if (oks.every(Boolean)) res = [...small, src];
      else if (oks[4]) res = [src, src, src, src, src];
    }
  } catch (e) { res = null; }
  setC(key, res, res ? 6 * 3600e3 : 600e3);
  return res;
}
async function pixelCheck(items) {
  if (px.running) return;
  px.running = true; px.ok = 0; px.fail = 0; px.checked = 0;
  const q = [...items];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (q.length) { const r = await resolvePixel(q.shift()); px[r ? 'ok' : 'fail']++; px.checked++; }
  }));
  px.running = false;
}
const pixelStats = () => ({ ...px });
const fc = { running: false, checked: 0, ok: 0, fail: 0, failed: [], total: 0 };
async function filmCheck(items) {
  if (fc.running) return;
  Object.assign(fc, { running: true, checked: 0, ok: 0, fail: 0, failed: [], total: items.length });
  const q = [...items];
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (q.length) {
      const it = q.shift();
      let frames = null;
      try { frames = await resolveFilm(it, 5, new Set()); } catch (e) { frames = null; }
      fc.checked++;
      if (frames && frames.length) fc.ok++; else { fc.fail++; fc.failed.push(`${it.title} (${it.year})`); }
    }
  }));
  fc.running = false;
}
const filmCheckStats = () => ({ ...fc, failed: [...fc.failed] });
const mediaStatus = () => ({ tmdbConfigured: hasTmdb(), ...stats, pixel: pixelStats() });

module.exports = { fold, hasTmdb, filmCheck, filmCheckStats, resolveSong, resolveFilm, resolveVisual, resolvePixel, pixelCheck, pixelStats, mediaStatus };
