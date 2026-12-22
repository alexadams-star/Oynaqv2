/* Oynaq · oyun kapak görselleri (SVG). window.gameArt(id) -> <svg> metni.
   Her oyun: renk paleti + 1-3 tema çizimi. Harici dosya/ağ gerekmez. */
(function () {
  const W = '#fff';
  // Her çizim -50..50 kutusunda; a = ana açık renk, b = vurgu rengi
  const M = {
    check: (a, b) => `<circle cx="-22" cy="0" r="24" fill="#22c55e"/><path d="M-34 0l8 9 15-18" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="0" r="24" fill="#ef4444"/><path d="M17 -9l18 18M35 -9l-18 18" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
    target: (a, b) => `<circle r="44" fill="${a}"/><circle r="34" fill="${b}"/><circle r="24" fill="${a}"/><circle r="14" fill="${b}"/><circle r="5" fill="${a}"/><path d="M0 0L38 -38" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M30 -46l14 -2 -2 14z" fill="#fff"/>`,
    qmark: (a, b) => `<rect x="-42" y="-44" width="84" height="76" rx="22" fill="${a}"/><path d="M-12 32l-6 16 24-16z" fill="${a}"/><text y="14" text-anchor="middle" font-size="70" font-weight="900" fill="${b}" font-family="Arial Black,Arial,sans-serif">?</text>`,
    scale: (a, b) => `<rect x="-3" y="-40" width="6" height="74" rx="3" fill="${a}"/><rect x="-26" y="32" width="52" height="8" rx="4" fill="${a}"/><path d="M-40 -28H40" stroke="${a}" stroke-width="5" stroke-linecap="round"/><path d="M-40 -28l-14 36h28zM40 -28l-14 36h28z" fill="none" stroke="${a}" stroke-width="3"/><path d="M-56 8a14 8 0 0028 0zM28 8a14 8 0 0028 0z" fill="${b}"/>`,
    bulb: (a, b) => `<path d="M0 -44a26 26 0 0116 47c-4 4-5 8-5 12h-22c0-4-1-8-5-12A26 26 0 010 -44z" fill="${b}"/><rect x="-11" y="18" width="22" height="7" rx="3" fill="${a}"/><rect x="-8" y="28" width="16" height="7" rx="3" fill="${a}"/><path d="M-6 -4l6 12 6-12" stroke="${a}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-40 -20l-9-4M40 -20l9-4M-44 6l-10 2M44 6l10 2M0 -52v-0" stroke="${a}" stroke-width="3.5" stroke-linecap="round"/>`,
    mask: (a, b) => `<path d="M-40 -34c26 8 54 8 80 0 4 34-6 66-40 72-34-6-44-38-40-72z" fill="${a}"/><path d="M-26 -8q10 -9 20 0q-10 6 -20 0zM6 -8q10 -9 20 0q-10 6 -20 0z" fill="${b}"/><path d="M-20 16q20 20 40 0" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    grid: (a, b) => { const c = [b, a, '#111827', a, b, a, a, b, '#111827']; return c.map((f, i) => `<rect x="${-46 + (i % 3) * 32}" y="${-40 + Math.floor(i / 3) * 28}" width="28" height="24" rx="5" fill="${f}" opacity="${f === a ? .55 : 1}"/>`).join(''); },
    moon: (a, b) => `<path d="M12 -46C-30 -42 -50 -8 -40 22C-30 50 0 56 26 44C-8 38 -22 4 -4 -24C2 -32 8 -40 12 -46z" fill="${a}"/><circle cx="30" cy="-24" r="3" fill="#fff"/><circle cx="38" cy="4" r="2.2" fill="#fff"/><circle cx="22" cy="-4" r="1.8" fill="#fff"/>`,
    bat: (a, b) => `<path d="M0 -14c-10 -12 -30 -14 -48 -4 8 4 10 12 8 20 8 -6 16 -4 20 6 4 -8 10 -8 14 -2 4 -6 10 -6 14 2 4 -10 12 -12 20 -6-2 -8 0 -16 8 -20 -18 -10 -38 -8 -48 4z" fill="${a}" transform="scale(.9) translate(0 8)"/><circle cx="-6" cy="-6" r="3" fill="#ef4444"/><circle cx="6" cy="-6" r="3" fill="#ef4444"/>`,
    bubble: (a, b) => `<path d="M-42 -34h84a8 8 0 018 8v44a8 8 0 01-8 8H-6l-22 18v-18h-14a8 8 0 01-8-8v-44a8 8 0 018-8z" fill="${a}"/><circle cx="0" cy="-4" r="20" fill="none" stroke="${b}" stroke-width="7"/><path d="M-14 -18l28 28" stroke="${b}" stroke-width="7" stroke-linecap="round"/>`,
    note: (a, b) => `<path d="M-16 -36l46 -10v66" stroke="${a}" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M-16 -36v62" stroke="${a}" stroke-width="7"/><ellipse cx="-26" cy="28" rx="16" ry="12" fill="${b}"/><ellipse cx="20" cy="22" rx="16" ry="12" fill="${b}"/><path d="M-16 -36l46 -10v14l-46 10z" fill="${a}"/>`,
    wave: (a, b) => [8, 22, 40, 62, 30, 80, 48, 24, 56, 34, 18, 10].map((h, i) => `<rect x="${-50 + i * 8.5}" y="${-h / 2}" width="5.5" height="${h}" rx="2.7" fill="${i % 3 ? a : b}"/>`).join(''),
    phones: (a, b) => `<path d="M-38 12v-14a38 38 0 0176 0v14" stroke="${a}" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="-46" y="6" width="18" height="34" rx="9" fill="${b}"/><rect x="28" y="6" width="18" height="34" rx="9" fill="${b}"/>`,
    clap: (a, b) => `<rect x="-44" y="-8" width="88" height="50" rx="8" fill="${a}"/><path d="M-44 -10l8 -26 14 4 -8 26zM-22 -10l8 -26 14 4 -8 26zM0 -10l8 -26 14 4 -8 26zM22 -10l8 -26 14 4 -8 26z" fill="${b}" transform="rotate(-6 -44 -10)"/><path d="M-12 12l22 12 -22 12z" fill="${b}"/>`,
    strip: (a, b) => `<rect x="-48" y="-30" width="96" height="60" rx="6" fill="#0b0b14" stroke="${a}" stroke-width="3"/>${[0, 1, 2].map(i => `<rect x="${-38 + i * 27}" y="-20" width="22" height="40" rx="3" fill="${i === 1 ? b : a}" opacity="${i === 1 ? 1 : .55}"/>`).join('')}${Array.from({ length: 8 }, (_, i) => `<rect x="${-44 + i * 12}" y="-28" width="6" height="4" fill="${a}"/><rect x="${-44 + i * 12}" y="24" width="6" height="4" fill="${a}"/>`).join('')}`,
    pixel: (a, b) => { let s = ''; const cols = [a, b, '#fff', '#1e293b']; for (let y = 0; y < 6; y++)for (let x = 0; x < 8; x++) { const f = cols[(x * 7 + y * 13 + x * y) % 4]; s += `<rect x="${-48 + x * 12}" y="${-36 + y * 12}" width="11" height="11" fill="${f}" opacity="${.5 + ((x + y) % 3) * .25}"/>`; } return s; },
    tiles: (a, b, word) => { const L = word || 'OYNAQ', cs = ['#22c55e', '#eab308', '#475569', '#22c55e', '#475569']; return [...L].map((ch, i) => `<rect x="${-48 + i * 20}" y="-20" width="18" height="40" rx="4" fill="${cs[i % 5]}"/><text x="${-39 + i * 20}" y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="Arial Black,Arial,sans-serif">${ch}</text>`).join(''); },
    link: (a, b) => `<path d="M-30 -20L0 18M0 18L32 -22M-30 -20L32 -22" stroke="${a}" stroke-width="4" opacity=".7"/><circle cx="-30" cy="-20" r="14" fill="${a}"/><circle cx="32" cy="-22" r="14" fill="${b}"/><circle cx="0" cy="20" r="18" fill="#fff"/><text y="28" text-anchor="middle" font-size="24" font-weight="900" fill="#111827" font-family="Arial Black,Arial,sans-serif">+</text>`,
    bars: (a, b, hi) => [30, 56, 80, 44].map((h, i) => `<rect x="${-42 + i * 24}" y="${40 - h * .8}" width="18" height="${h * .8}" rx="4" fill="${hi === i ? b : a}" opacity="${hi === i ? 1 : .6}"/>`).join('') + `<path d="M-48 42H48" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`,
    maze: (a, b) => `<rect x="-44" y="-44" width="88" height="88" rx="10" fill="none" stroke="${a}" stroke-width="3" opacity=".5"/>${[-14, 14].map(p => `<path d="M-44 ${p}H44M${p} -44V44" stroke="${a}" stroke-width="2" opacity=".35"/>`).join('')}<rect x="-30" y="-16" width="40" height="8" rx="3" fill="${b}"/><rect x="12" y="-14" width="8" height="42" rx="3" fill="${b}"/><circle cx="-1" cy="34" r="10" fill="${a}"/><circle cx="-1" cy="34" r="4" fill="${b}"/>`,
    trophy: (a, b) => `<path d="M-24 -40h48v22a24 24 0 01-48 0z" fill="${b}"/><path d="M-24 -34h-14a14 14 0 0014 22M24 -34h14a14 14 0 01-14 22" stroke="${b}" stroke-width="5" fill="none"/><rect x="-5" y="6" width="10" height="20" fill="${b}"/><rect x="-22" y="26" width="44" height="12" rx="4" fill="${a}"/><path d="M0 -32l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="${a}"/>`,
    ruler: (a, b) => `<rect x="-46" y="-8" width="92" height="22" rx="4" fill="${b}" transform="rotate(-18)"/><g transform="rotate(-18)" stroke="${a}" stroke-width="3">${Array.from({ length: 10 }, (_, i) => `<path d="M${-40 + i * 9} -8v${i % 2 ? 7 : 12}"/>`).join('')}</g><circle cx="-30" cy="-30" r="8" fill="${a}"/><circle cx="26" cy="30" r="18" fill="${a}"/>`,
    gavel: (a, b) => `<g transform="rotate(-35)"><rect x="-34" y="-30" width="48" height="26" rx="7" fill="${a}"/><rect x="-6" y="-4" width="10" height="58" rx="4" fill="${b}"/></g><rect x="-40" y="34" width="70" height="10" rx="5" fill="${a}"/>`,
    ship: (a, b) => `<path d="M-46 8h92l-14 26h-64z" fill="${a}"/><rect x="-18" y="-14" width="36" height="22" rx="3" fill="${b}"/><rect x="-6" y="-34" width="12" height="20" rx="2" fill="${a}"/><circle cx="-8" cy="-2" r="3.5" fill="#0b1226"/><circle cx="8" cy="-2" r="3.5" fill="#0b1226"/><path d="M-50 40q12 -8 25 0t25 0 25 0 25 0" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    cake: (a, b) => `<rect x="-36" y="-2" width="72" height="40" rx="8" fill="${a}"/><path d="M-36 12q9 10 18 0t18 0 18 0 18 0v-8h-72z" fill="${b}"/><rect x="-26" y="-22" width="52" height="22" rx="6" fill="${b}"/>${[-16, 0, 16].map(x => `<rect x="${x - 2}" y="-40" width="5" height="18" rx="2" fill="#fff"/><path d="M${x + .5} -52q-6 8 0 10q6 -2 0 -10z" fill="#fbbf24"/>`).join('')}`,
    ball: (a, b) => `<circle r="42" fill="${a}"/><path d="M0 -14l13 10-5 15h-16l-5-15zM0 -42v28M13 -4l28 -9M8 11l16 24M-8 11l-16 24M-13 -4l-28 -9" stroke="${b}" stroke-width="4" fill="${b}" stroke-linejoin="round"/>`,
    stopwatch: (a, b) => `<circle r="38" cy="6" fill="${a}"/><circle r="30" cy="6" fill="#0b1226"/><rect x="-7" y="-46" width="14" height="8" rx="2" fill="${a}"/><path d="M0 6V-16M0 6l16 10" stroke="${b}" stroke-width="5" stroke-linecap="round"/><circle cy="6" r="4" fill="${b}"/><path d="M26 -28l8 -8" stroke="${a}" stroke-width="6" stroke-linecap="round"/>`,
    tag: (a, b, t) => `<path d="M-44 -6l34 -34h46v46l-34 34z" fill="${a}"/><circle cx="14" cy="-22" r="7" fill="${b}"/><text x="-4" y="14" text-anchor="middle" font-size="24" font-weight="900" fill="${b}" font-family="Arial Black,Arial,sans-serif" transform="rotate(-45 -4 14)">${t || 'TL'}</text>`,
    star: (a, b) => `<path d="M0 -44l12 28 30 3-23 20 7 30-26-16-26 16 7-30-23-20 30-3z" fill="${a}"/><path d="M0 -26l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" fill="${b}"/>`,
    person: (a, b) => `<circle cy="-16" r="20" fill="${a}"/><path d="M-36 44c0-30 14-42 36-42s36 12 36 42z" fill="${a}"/><path d="M-36 -8a36 36 0 0172 0" fill="none"/><path d="M-8 -22l0 0" stroke="${b}"/>`,
    portrait: (a, b) => `<rect x="-38" y="-44" width="76" height="88" rx="10" fill="${b}" opacity=".9"/><circle cy="-10" r="17" fill="${a}"/><path d="M-30 42c0-22 10-32 30-32s30 10 30 32z" fill="${a}"/><path d="M-30 -36h14M30 -36h-14M-30 -36v14M30 -36v14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0"/>`,
    merge: (a, b) => `<circle cx="-14" cy="-6" r="28" fill="${a}"/><circle cx="14" cy="-6" r="28" fill="${b}" opacity=".85"/><path d="M-14 -6a28 28 0 000 0" fill="none"/><path d="M0 -29a28 28 0 010 46a28 28 0 010 -46z" fill="#fff" opacity=".9"/><path d="M-40 44c0-14 10-20 26-20h28c16 0 26 6 26 20z" fill="${a}" opacity=".8"/>`,
    cap: (a, b) => `<path d="M0 -36l50 20-50 20-50-20z" fill="${a}"/><path d="M-28 -2v22c0 8 56 8 56 0v-22l-28 12z" fill="${b}"/><path d="M44 -14v28" stroke="${a}" stroke-width="3"/><circle cx="44" cy="18" r="5" fill="${a}"/>`,
    shield: (a, b) => `<path d="M0 -46l38 12v26c0 24-16 38-38 48-22-10-38-24-38-48v-26z" fill="${a}"/><path d="M0 -36l28 9v20c0 18-12 28-28 36z" fill="${b}"/><path d="M0 -14l7 14 15 2-11 10 3 15-14-8z" fill="#fff" opacity=".9"/>`,
    flag: (a, b) => `<rect x="-40" y="-44" width="6" height="90" rx="3" fill="${a}"/><path d="M-34 -42c20 -10 28 10 48 0s22 -6 28 -4v44c-6 -2 -12 -6 -28 4s-28 -10 -48 0z" fill="${b}"/><path d="M-34 -42c20 -10 28 10 48 0s22 -6 28 -4v14c-6 -2 -12 -6 -28 4s-28 -10 -48 0z" fill="${a}" opacity=".9"/>`,
    globe: (a, b) => `<circle r="40" fill="${a}"/><path d="M-40 0H40M0 -40v80M-34 -20q34 12 68 0M-34 20q34 -12 68 0" stroke="${b}" stroke-width="3" fill="none"/><ellipse rx="18" ry="40" fill="none" stroke="${b}" stroke-width="3"/>`,
    puzzle: (a, b) => `<path d="M-36 -36h26a10 10 0 1120 0h26v26a10 10 0 100 20v26h-26a10 10 0 10-20 0h-26v-26a10 10 0 100-20z" fill="${a}"/><path d="M-4 4l6 6 12-14" stroke="${b}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    scroll: (a, b) => `<rect x="-34" y="-36" width="68" height="76" rx="6" fill="${a}"/><circle cx="-34" cy="-36" r="9" fill="${b}"/><circle cx="34" cy="40" r="9" fill="${b}"/><path d="M-20 -16h40M-20 -4h40M-20 8h28M-20 20h34" stroke="${b}" stroke-width="5" stroke-linecap="round"/>`,
    plate: (a, b) => `<rect x="-46" y="-22" width="92" height="44" rx="8" fill="${a}"/><rect x="-46" y="-22" width="18" height="44" rx="8" fill="#1d4ed8"/><text x="-37" y="6" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="Arial,sans-serif">TR</text><text x="14" y="9" text-anchor="middle" font-size="25" font-weight="900" fill="${b}" font-family="Arial Black,Arial,sans-serif">34 AB</text>`,
    shades: (a, b) => { let s = ''; for (let y = 0; y < 4; y++)for (let x = 0; x < 5; x++) { const odd = x === 3 && y === 1; s += `<rect x="${-46 + x * 19}" y="${-38 + y * 19}" width="17" height="17" rx="4" fill="${odd ? b : a}" opacity="${odd ? 1 : .8}"/>`; } return s; },
    pegs: (a, b) => { const c = ['#ef4444', '#3b82f6', '#22c55e', '#eab308']; return c.map((f, i) => `<circle cx="${-33 + i * 22}" cy="-12" r="9" fill="${f}"/>`).join('') + [0, 1, 2, 3].map(i => `<circle cx="${-33 + i * 22}" cy="22" r="5" fill="${i < 2 ? a : b}" opacity="${i < 2 ? 1 : .35}"/>`).join('') + `<rect x="-46" y="-28" width="92" height="32" rx="10" fill="none" stroke="${a}" stroke-width="2" opacity=".5"/>`; },
    lights: (a, b) => { const on = [1, 0, 1, 0, 1, 0, 1, 0, 1]; return on.map((o, i) => `<rect x="${-42 + (i % 3) * 30}" y="${-42 + Math.floor(i / 3) * 30}" width="26" height="26" rx="7" fill="${o ? b : '#1f2937'}" ${o ? '' : `stroke="${a}" stroke-opacity=".3"`}/>`).join(''); },
    nums: (a, b) => `<text x="-30" y="-8" font-size="46" font-weight="900" fill="${a}" font-family="Arial Black,Arial,sans-serif" opacity=".55">7</text><text x="2" y="-14" font-size="38" font-weight="900" fill="${a}" font-family="Arial Black,Arial,sans-serif" opacity=".55">3</text><text x="-16" y="34" font-size="64" font-weight="900" fill="${b}" font-family="Arial Black,Arial,sans-serif">1</text><circle cx="22" cy="20" r="18" fill="none" stroke="${b}" stroke-width="4"/>`,
    eye: (a, b) => `<path d="M-48 0q48 -50 96 0q-48 50 -96 0z" fill="${a}"/><circle r="20" fill="${b}"/><circle r="9" fill="#0b1226"/><circle cx="6" cy="-6" r="4" fill="#fff"/>`,
    laser: (a, b) => `<path d="M-50 20L-6 20L34 -30" stroke="#ef4444" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="-14" y="10" width="14" height="40" rx="3" fill="${a}" transform="rotate(-45 -6 20)"/><rect x="28" y="-40" width="38" height="12" rx="3" fill="${b}" transform="rotate(50 34 -30)"/><circle cx="-50" cy="20" r="6" fill="#fff"/>`,
    glass: (a, b) => `<path d="M-30 -44h60l-8 84a8 8 0 01-8 6h-28a8 8 0 01-8-6z" fill="${a}" opacity=".35"/><path d="M-26 -6h52l-5 46a8 8 0 01-8 6h-26a8 8 0 01-8-6z" fill="${b}"/><path d="M-32 -20H32" stroke="#fbbf24" stroke-width="4" stroke-dasharray="6 5"/>`,
    gauge: (a, b) => `<path d="M-44 24a44 44 0 0188 0" stroke="${a}" stroke-width="12" fill="none" opacity=".35"/><path d="M-18 -18a44 44 0 0136 0" stroke="#22c55e" stroke-width="12" fill="none" transform="translate(0 4)"/><path d="M0 24L22 -24" stroke="${b}" stroke-width="6" stroke-linecap="round"/><circle cy="24" r="9" fill="${b}"/>`,
    dice: (a, b) => `<rect x="-38" y="-34" width="52" height="52" rx="11" fill="${a}" transform="rotate(-12)"/><g fill="${b}" transform="rotate(-12)"><circle cx="-26" cy="-22" r="5"/><circle cx="-12" cy="-8" r="5"/><circle cx="2" cy="6" r="5"/><circle cx="-26" cy="6" r="5"/><circle cx="2" cy="-22" r="5"/></g><rect x="6" y="2" width="42" height="42" rx="10" fill="${b}" transform="rotate(14 27 23)"/><g fill="${a}" transform="rotate(14 27 23)"><circle cx="19" cy="15" r="4.5"/><circle cx="35" cy="31" r="4.5"/></g>`,
    toy: (a, b) => `<circle cx="-24" cy="-26" r="14" fill="${a}"/><circle cx="24" cy="-26" r="14" fill="${a}"/><circle r="36" cy="6" fill="${a}"/><circle cx="-12" cy="0" r="5" fill="#0b1226"/><circle cx="12" cy="0" r="5" fill="#0b1226"/><ellipse cy="14" rx="12" ry="9" fill="${b}"/><circle cy="10" r="4" fill="#0b1226"/>`,
    crowd: (a, b) => [-36, -12, 12, 36].map((x, i) => `<circle cx="${x}" cy="-8" r="10" fill="${i === 2 ? b : a}" opacity="${i === 2 ? 1 : .6}"/><path d="M${x - 14} 34c0-16 6-24 14-24s14 8 14 24z" fill="${i === 2 ? b : a}" opacity="${i === 2 ? 1 : .6}"/>`).join(''),
    vs: (a, b) => `<path d="M-48 -34h42l-14 68h-42z" fill="${a}"/><path d="M48 -34h-42l14 68h42z" fill="${b}"/><text y="14" text-anchor="middle" font-size="34" font-weight="900" fill="#fff" font-family="Arial Black,Arial,sans-serif" stroke="#0b1226" stroke-width="6" paint-order="stroke">VS</text>`,
    smile: (a, b) => `<circle r="38" fill="${a}"/><circle cx="-13" cy="-8" r="5" fill="#0b1226"/><circle cx="13" cy="-8" r="5" fill="#0b1226"/><path d="M-18 8q18 22 36 0" stroke="#0b1226" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="34" cy="-34" r="10" fill="${b}"/>`,
    coin: (a, b) => `<circle r="38" fill="${a}"/><circle r="29" fill="none" stroke="${b}" stroke-width="4"/><text y="11" text-anchor="middle" font-size="26" font-weight="900" fill="${b}" font-family="Arial Black,Arial,sans-serif">TL</text>`,
    bolt: (a, b) => `<path d="M10 -46L-30 6h24l-8 40 40-54H2z" fill="${a}"/>`,
    heart: (a, b) => `<path d="M0 40C-50 6 -44 -30 -22 -34c14 -2 22 6 22 14 0 -8 8 -16 22 -14 22 4 28 40 -22 74z" fill="${a}" transform="translate(0 -4)"/>`,
    mic: (a, b) => `<rect x="-14" y="-44" width="28" height="52" rx="14" fill="${a}"/><path d="M-26 -4a26 26 0 0052 0M0 22v22M-16 44h32" stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-6 -30h12M-6 -20h12M-6 -10h12" stroke="${b}" stroke-width="3" stroke-linecap="round"/>`,
    ghost: (a, b) => `<path d="M-34 40V-6a34 34 0 0168 0V40l-12 -10-11 10-11 -10-11 10-11 -10z" fill="${a}"/><circle cx="-12" cy="-6" r="6" fill="${b}"/><circle cx="12" cy="-6" r="6" fill="${b}"/><ellipse cy="14" rx="6" ry="8" fill="${b}"/>`,
    magnify: (a, b) => `<circle cx="-8" cy="-8" r="28" fill="${b}" opacity=".35" stroke="${a}" stroke-width="8"/><path d="M13 13l30 30" stroke="${a}" stroke-width="10" stroke-linecap="round"/><path d="M-20 -8h24M-8 -20v24" stroke="${a}" stroke-width="5" stroke-linecap="round"/>`
  };

  // id: [renk1, renk2, ana çizim, (ikinci çizim), opsiyonel parametre]
  const G = {
    tf: ['#16a34a', '#7c3aed', 'check'], guessarena: ['#f97316', '#be123c', 'target'], closest: ['#0ea5e9', '#6d28d9', 'target', 'nums'],
    priceguess: ['#f59e0b', '#b91c1c', 'tag', 'coin'], comparison: ['#06b6d4', '#4f46e5', 'scale'], quiz: ['#8b5cf6', '#ec4899', 'qmark'],
    liar: ['#ef4444', '#7c2d12', 'magnify', 'bubble'], wyr: ['#ec4899', '#3b82f6', 'vs'], ml: ['#14b8a6', '#6366f1', 'crowd'],
    emoji: ['#facc15', '#ea580c', 'smile', 'clap'], codenames: ['#2563eb', '#0f172a', 'grid'], werewolf: ['#7f1d1d', '#1e1b4b', 'moon', 'bat'],
    tabu: ['#f59e0b', '#9f1239', 'bubble'], imposter: ['#ec4899', '#312e81', 'mask', 'person'], songburst: ['#22d3ee', '#7c3aed', 'wave'],
    song: ['#a855f7', '#0f766e', 'note', 'phones'], film: ['#475569', '#b45309', 'strip'], pixel: ['#10b981', '#6366f1', 'pixel'],
    rota: ['#0f766e', '#831843', 'flag', 'globe'], wordle: ['#15803d', '#1e293b', 'tiles'], kelimelik: ['#d97706', '#78350f', 'tiles', null, 'HARF'], bagdastirici: ['#3b82f6', '#9333ea', 'link'],
    palavra: ['#f43f5e', '#581c87', 'mask', 'bubble'], survey: ['#0891b2', '#1e3a8a', 'bars', 'crowd'], nadir: ['#6366f1', '#0f172a', 'bars', 'star'],
    quoridor: ['#0284c7', '#1e1b4b', 'maze'], quoridor4: ['#d97706', '#4c1d95', 'maze', 'trophy'], bigger: ['#eab308', '#be185d', 'ruler'],
    auction: ['#b45309', '#1c1917', 'gavel', 'coin'], battleship: ['#0369a1', '#082f49', 'ship'], celebrityage: ['#f472b6', '#7e22ce', 'cake'],
    duel321: ['#22c55e', '#064e3b', 'stopwatch', 'ball'], careerpath: ['#16a34a', '#0c4a6e', 'ball', 'flag'], logo: ['#f97316', '#1d4ed8', 'tag', null, '®'],
    celebrity: ['#e11d48', '#3730a3', 'portrait', 'star'], celebritytr: ['#dc2626', '#7f1d1d', 'portrait', 'star'], celebrityworld: ['#2563eb', '#134e4a', 'portrait', 'globe'],
    celebmerge: ['#c026d3', '#1e3a8a', 'merge'], yks: ['#1d4ed8', '#0f172a', 'cap', 'bulb'], footballer: ['#15803d', '#022c22', 'portrait', 'ball'],
    clublogo: ['#0d9488', '#1e1b4b', 'shield'], flag: ['#dc2626', '#1e3a8a', 'flag', 'globe'], universe: ['#7c3aed', '#020617', 'clap', 'star'],
    animation: ['#fb923c', '#be185d', 'toy'], proverb: ['#a16207', '#451a03', 'scroll'], quote: ['#9333ea', '#831843', 'clap', 'bubble'],
    plate: ['#0e7490', '#172554', 'plate'], records: ['#eab308', '#9a3412', 'trophy', 'star'], uniqueanswer: ['#06b6d4', '#7e22ce', 'crowd', 'bulb'],
    shadetile: ['#8b5cf6', '#0ea5e9', 'shades'], mastermind: ['#4338ca', '#0f172a', 'pegs'], lightsout: ['#fbbf24', '#1e1b4b', 'lights'],
    smallestunique: ['#10b981', '#134e4a', 'nums'], locationmemory: ['#6366f1', '#0f766e', 'eye', 'grid'], lasermirrors: ['#ef4444', '#0f172a', 'laser'],
    fillvessel: ['#0ea5e9', '#0f172a', 'glass'], timefeel: ['#14b8a6', '#312e81', 'stopwatch'], needlestop: ['#84cc16', '#14532d', 'gauge'],
    different: ['#f43f5e', '#4c1d95', 'puzzle', 'bulb']
  };
  // Bot modu / diğer sayfalarda kullanılan ek kimlikler
  G.solo_werewolf = G.werewolf; G.solo_codenames = G.codenames; G.solo_imposter = G.imposter; G.solo_tabu = G.tabu;

  let uid = 0;
  function gameArt(id, o) {
    o = o || {};
    const g = G[id] || ['#8b5cf6', '#1e1b4b', 'dice', 'star'];
    const [c1, c2, m1, m2, p] = g, n = ++uid, gid = 'ga' + n;
    const draw = (m, a, b, p2) => M[m] ? M[m](a, b, p2) : '';
    const main = draw(m1, W, c1, p), side = m2 ? draw(m2, W, c2) : '';
    const dots = Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 47 + 20) % 320}" cy="${(i * 31 + 12) % 160}" r="${1.5 + (i % 3)}" fill="#fff" opacity="${.08 + (i % 4) * .04}"/>`).join('');
    return `<svg class="ga" viewBox="0 0 320 150" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><linearGradient id="${gid}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<radialGradient id="${gid}r" cx=".72" cy=".4" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="${gid}s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".4"/></filter></defs>
<rect width="320" height="150" fill="url(#${gid}b)"/><rect width="320" height="150" fill="url(#${gid}r)"/>
<circle cx="-10" cy="150" r="70" fill="#000" opacity=".14"/><circle cx="330" cy="-10" r="60" fill="#fff" opacity=".08"/>${dots}
<g transform="translate(${m2 ? 188 : 160} 75) scale(${m2 ? 1.12 : 1.38})" filter="url(#${gid}s)">${main}</g>
${side ? `<g transform="translate(70 88) scale(.78) rotate(-8)" opacity=".95" filter="url(#${gid}s)">${side}</g>` : ''}
</svg>`;
  }
  window.gameArt = gameArt;
  // Kategori / sanatçı / seri karoları için küçük kapaklar
  const PAL = [['#8b5cf6', '#ec4899'], ['#0ea5e9', '#6366f1'], ['#f97316', '#e11d48'], ['#10b981', '#0e7490'], ['#f59e0b', '#b91c1c'], ['#14b8a6', '#4f46e5'], ['#d946ef', '#7c3aed'], ['#22c55e', '#0369a1'], ['#ef4444', '#7c2d12'], ['#3b82f6', '#9333ea']];
  const hash = t => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
  window.artColors = t => PAL[hash(t) % PAL.length];
  window.artInitials = t => String(t).trim().split(/\s+/).slice(0, 2).map(w => [...w][0] || '').join('').toLocaleUpperCase('tr-TR');
  window.tileArt = function (label, motif) {
    const [c1, c2] = window.artColors(label), id = 'ta' + (++uid);
    return `<svg class="ta" viewBox="0 0 160 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="160" height="84" fill="url(#${id})"/><circle cx="150" cy="10" r="40" fill="#fff" opacity=".1"/><circle cx="8" cy="90" r="36" fill="#000" opacity=".16"/><g transform="translate(80 42) scale(.62)" opacity=".95">${M[motif] ? M[motif]('#fff', c2) : ''}</g></svg>`;
  };
  window.GAME_ART_IDS = Object.keys(G);
})();
