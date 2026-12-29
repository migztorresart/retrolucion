/* Bonus: El areyto de la memoria. Unlocked when every history card in the game has been collected.
   For the Taíno, the areyto (song and dance led by the cacique, with the mayohuacán drum and maracas) was how the
   history of the people was kept and passed on. In this bonus, a dream outside time like the Ghost of Colón, the
   people of the whole game gather in a batey at night: you keep the rhythm, and each one steps into the circle.
   The names are the finale's roll call (stages/libre), nothing new is said about anyone. The gathering is imagined.
   Rhythm: a ring pulses on each beat of the drum; taps on the beat count, taps off it don't. */
Retro.stage('bonus-areyto', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const C = { x: 15, z: 14 };                                   // the center of the batey: the drum
const BEAT = .64;                                             // seconds per beat
const NAMES = [
  ['Agüeybaná II', '1511'], [{ en: 'The Taíno of Guaynía', es: 'Los taínos de Guaynía' }, '1511'],
  ['Marcos Xiorro', '1821'], [{ en: 'Mario and Narciso', es: 'Mario y Narciso' }, '1821'],
  ['Ramón Emeterio Betances', '1868'], ['Mariana Bracetti', '1868'], ['Manuel Rojas', '1868'], ['Lola Rodríguez de Tió', '1868'],
  ['Fidel Vélez', '1897'], ['José "Águila Blanca" Maldonado', '1897'],
  [{ en: 'The children of Carlisle', es: 'Los niños de Carlisle' }, '1898'],
  [{ en: 'The dead of Río Piedras', es: 'Los muertos de Río Piedras' }, '1935'], [{ en: 'The dead of the Ponce Massacre', es: 'Los muertos de la Masacre de Ponce' }, '1937'],
  ['Pedro Albizu Campos', '1891–1965'], ['Blanca Canales', '1950'],
  [{ en: 'Heriberto Castro and the dead of Utuado', es: 'Heriberto Castro y los muertos de Utuado' }, '1950'], ['Vidal Santiago Díaz', '1950'],
  ['Lolita Lebrón', '1919–2010'], [{ en: 'Felipe Luciano and the Young Lords', es: 'Felipe Luciano y los Young Lords' }, '1969'],
  ['Gloria Cruz', '1970'], ['Cleo Silvers', '1970'], ['Carmen Rodríguez', '1970'],
  [{ en: 'The people of Culebra', es: 'El pueblo de Culebra' }, '1970'],
  [{ en: 'The occupiers of the Statue of Liberty', es: 'Los ocupantes de la Estatua de la Libertad' }, '1977'],
  [{ en: 'Arnaldo Darío Rosado and Carlos Soto Arriví', es: 'Arnaldo Darío Rosado y Carlos Soto Arriví' }, '1978'],
  ['Carlos "Taso" Zenón', '1979'], ['Ángel Rodríguez Cristóbal', '1979'],
  ['David Sanes Rodríguez', '1999'], ['Ismael Guadalupe', '1999'],
  [{ en: 'The 4,645 of María', es: 'Los 4,645 de María' }, '2017'],
  [{ en: 'The people of the Verano', es: 'El pueblo del Verano' }, '2019'],
  [{ en: 'The neighbors of Barrio Obrero', es: 'Los vecinos de Barrio Obrero' }, '2026'],
  [{ en: 'The jíbaros, always', es: 'Los jíbaros, siempre' }, '']
];
const nm = (v, l) => typeof v === 'string' ? v : v[l];
let cardEl = null, cardT = 0, figures = [], torchGlow = [], ring = null, beatT = 0, beatN = 0, lastIdx = -1, lostIdx = -1, pulse = 0, missT = 0, called = 0, fire = null;
// for testing: where the beat is
window.__areyto = () => ({ phase: beatT / BEAT, beat: BEAT });

/* ---------- the flags, drawn exactly (as on El amanecer's mural) ---------- */
function star(g, cx, cy, r, col) { g.fillStyle = col; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r * .4 : r; g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } g.closePath(); g.fill(); }
function prFlag(g, x, y, w, h) {
  for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#f3efe4' : '#c8302a'; g.fillRect(x, y + k * h / 5, w, h / 5 + .4); }
  g.fillStyle = '#5aa8e0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .45, y + h / 2); g.lineTo(x, y + h); g.closePath(); g.fill();
  star(g, x + w * .15, y + h / 2, h * .2, '#f3efe4');
}
function laresFlag(g, x, y, w, h) {
  const cw = Math.max(2, h * .16);
  g.fillStyle = '#2f5fb8'; g.fillRect(x, y, w, h / 2); g.fillStyle = '#c8302a'; g.fillRect(x, y + h / 2, w, h / 2);
  g.fillStyle = '#f3efe4'; g.fillRect(x + w / 2 - cw / 2, y, cw, h); g.fillRect(x, y + h / 2 - cw / 2, w, cw);
  star(g, x + w * .25, y + h * .25, h * .14, '#f3efe4');
}

/* ---------- the people of the circle, illustrated ----------
   Each name in the roll call gets a full illustration: one, two or three figures in the clothes and with the things that
   identify them, against a backdrop of their time and place. Drawn from attributes, not copied from photographs. */
const SK = { a: '#8a5a3a', b: '#c8946a', c: '#6b4226', d: '#a87850', e: '#4a2e1e', f: '#e0b898' };
const BG = {
  batey:   ['#1a1a3a', '#3a2a4a', '#5a3a2a', '#3a2a1a'],      // night, torchlight, packed earth
  hills:   ['#e8b878', '#c88858', '#4a7a4a', '#3a5a3a'],      // dusk in the mountains
  coffee:  ['#d8a878', '#a87858', '#3a6a3a', '#5a4030'],      // a coffee hacienda
  town:    ['#c8d8e8', '#e8d8b8', '#c8a878', '#8a7a68'],      // a plaza in the 1930s–50s
  school:  ['#b8c8d8', '#9a3a2a', '#7a2a1e', '#5a4a3a'],      // brick buildings, Carlisle
  city:    ['#a8b8c8', '#8a4a3a', '#6a3a2e', '#4a4a50'],      // New York brick and pavement
  hospital:['#d8e0e8', '#c8ccd0', '#a8b0b8', '#6a6e74'],
  sea:     ['#f0c890', '#8ab8d8', '#3a8ab8', '#e8d8b0'],      // a beach at dawn
  harbor:  ['#b8c8d8', '#7a8a9a', '#4a6a8a', '#5a6a74'],      // New York harbor
  storm:   ['#5a6a7a', '#7a8a8a', '#4a5a5a', '#5a5040'],      // after the hurricane
  night:   ['#1a2240', '#2a3260', '#3a3a50', '#4a4a50'],      // a night street, protest
  summit:  ['#f0c890', '#e8a070', '#4a7a5a', '#3a5a4a']
};
// one figure, feet at (x, 112), about 74 px tall
function figure(g, x, f) {
  const r = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, b, w, h); };
  const sk = f.skin || SK.a, top = f.top || '#f3efe4', bot = f.bottom || '#3a3a44', hair = f.hairC || '#1a1410';
  // body
  if (f.dress) { g.fillStyle = f.dress; g.beginPath(); g.moveTo(x - 9, 58); g.lineTo(x + 9, 58); g.lineTo(x + 14, 112); g.lineTo(x - 14, 112); g.closePath(); g.fill(); r(f.dressTop || f.dress, -10, 54, 20, 12); }
  else { r(bot, -8, 84, 7, 28); r(bot, 1, 84, 7, 28); r(top, -10, 54, 20, 31); if (f.loin) { r(sk, -10, 54, 20, 28); r('#e8d8b0', -10, 80, 20, 7); r(sk, -8, 87, 7, 25); r(sk, 1, 87, 7, 25); } }
  if (f.coat) { r(f.coat, -11, 54, 22, 36); r(shade(f.coat, -.15), -1, 56, 2, 32); }
  r('#2a2220', -8, 110, 7, 3); r('#2a2220', 1, 110, 7, 3);
  // arms (the right one raised for a fist, a flag or a torch)
  const armC = f.loin ? sk : (f.coat || f.dressTop || f.dress || top);
  r(armC, -14, 56, 5, 22); r(sk, -14, 77, 5, 4);
  if (f.raise) { r(armC, 9, 36, 5, 22); r(sk, 9, 32, 5, 5); } else { r(armC, 9, 56, 5, 22); r(sk, 9, 77, 5, 4); }
  // collar, tie
  if (f.collar) r(f.collar, -5, 54, 10, 4);
  if (f.tie === 'bow') { r('#141010', -4, 55, 8, 3); }
  if (f.tie === 'tie') { r('#141010', -1, 56, 2, 12); }
  if (f.scarf) r(f.scarf, -6, 52, 12, 6);
  if (f.apron) r(f.apron, -9, 60, 18, 26);
  // head
  r(sk, -6, 38, 12, 15); r('#1a1a1a', -4, 43, 2, 2); r('#1a1a1a', 2, 43, 2, 2); r('#5a2a1a', -2, 49, 4, 1);
  if (f.mustache) r(hair, -4, 47, 8, 2);
  if (f.beard) { r(f.beardC || hair, -6, 47, 12, 8); r(sk, -2, 49, 4, 1); }
  if (f.glasses) { r('#141010', -5, 42, 4, 3); r('#141010', 1, 42, 4, 3); r('#141010', -1, 43, 2, 1); }
  const hs = f.hair || 'short';
  if (hs === 'short') r(hair, -7, 35, 14, 5);
  if (hs === 'long') { r(hair, -7, 34, 14, 6); r(hair, -8, 37, 3, 20); r(hair, 5, 37, 3, 20); }
  if (hs === 'braids') { r(hair, -7, 34, 14, 6); r(hair, -9, 38, 3, 26); r(hair, 6, 38, 3, 26); }
  if (hs === 'bun') { r(hair, -7, 34, 14, 6); r(hair, 3, 31, 6, 6); }
  if (hs === 'afro') { g.fillStyle = hair; g.beginPath(); g.arc(x, 39, 10, Math.PI, 0); g.fill(); r(hair, -10, 38, 3, 8); r(hair, 7, 38, 3, 8); }
  if (hs === 'gray') r('#c9c2b8', -7, 35, 14, 5);
  if (hs === 'wrap') { r(f.wrapC || '#c8302a', -8, 31, 16, 8); }
  // hats
  if (f.hat === 'pava') { r('#e8d890', -12, 35, 24, 3); r('#e8d890', -6, 28, 12, 8); r('#8a6a3a', -6, 33, 12, 2); }
  if (f.hat === 'beret') { r('#6a2a8a', -8, 32, 16, 6); r('#6a2a8a', 4, 30, 6, 4); }
  if (f.hat === 'fedora') { r('#2a2a30', -10, 35, 20, 2); r('#2a2a30', -6, 29, 12, 7); r('#5a1a1a', -6, 33, 12, 1); }
  if (f.hat === 'cap') { r(f.capC || '#3a5a8a', -7, 33, 14, 5); r(f.capC || '#3a5a8a', -10, 36, 6, 2); }
  if (f.hat === 'straw') { r('#e8d890', -11, 35, 22, 3); r('#e8d890', -6, 30, 12, 6); }
  if (f.hat === 'feathers') ['#c8302a', '#e8c040', '#2f8a5a', '#5aa8e0', '#c8302a', '#e8c040', '#2f8a5a'].forEach((c, k) => r(c, -10 + k * 3, 20 + Math.abs(k - 3) * 3, 3, 16 - Math.abs(k - 3) * 3));
  // things in hand
  const it = f.item;
  if (it === 'spear') { r('#6b4a2e', 15, 18, 2, 94); g.fillStyle = '#d8d0c0'; g.beginPath(); g.moveTo(x + 16, 8); g.lineTo(x + 13, 20); g.lineTo(x + 19, 20); g.closePath(); g.fill(); }
  if (it === 'guanin') { g.fillStyle = '#e8b830'; g.beginPath(); g.arc(x, 64, 4, 0, 7); g.fill(); }
  if (it === 'flag' || it === 'lares') { r('#6b4a2e', 13, f.raise ? 6 : 22, 2, f.raise ? 106 : 90); (it === 'lares' ? laresFlag : prFlag)(g, x + 15, f.raise ? 6 : 22, 30, 20); }
  if (it === 'smallflag') { r('#6b4a2e', 13, 40, 2, 38); prFlag(g, x + 15, 40, 20, 13); }
  if (it === 'machete') { g.save(); g.translate(x - 15, 80); g.rotate(.5); g.fillStyle = '#3a2410'; g.fillRect(-1, 0, 3, 6); g.fillStyle = '#b8bec4'; g.fillRect(-1, -24, 3, 24); g.restore(); }
  if (it === 'book') { r('#7a2a22', 8, 64, 10, 12); r('#f3efe4', 9, 65, 8, 1); }
  if (it === 'pen') { r('#f3efe4', 8, 64, 12, 10); r('#1a1a1a', 10, 67, 8, 1); r('#1a1a1a', 10, 70, 6, 1); r('#3a2a1a', 18, 60, 1, 8); }
  if (it === 'bag') { r('#6a4a2a', 9, 66, 9, 12); r('#4a2a1a', 11, 62, 5, 4); }
  if (it === 'net') { g.strokeStyle = '#d8d0c0'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x - 14, 70); g.lineTo(x - 28 + k * 5, 110); g.stroke(); } }
  if (it === 'candle') { r('#f3efe4', 9, 66, 3, 10); r('#ffd860', 9, 62, 3, 4); }
  if (it === 'flowers') { r('#3a7a3a', 10, 62, 2, 16); ['#f3efe4', '#f3efe4', '#e8c040'].forEach((c, k) => r(c, 8 + k * 2, 58 + (k % 2) * 2, 3, 3)); }
  if (it === 'whiteflowers') { r('#3a7a3a', 10, 62, 2, 16); r('#f3efe4', 8, 57, 7, 5); }
  if (it === 'razor') { r('#b8bec4', 10, 70, 8, 2); r('#3a2410', 9, 70, 2, 4); }
  if (it === 'clipboard') { r('#8a6a3a', 8, 62, 11, 14); r('#f3efe4', 9, 64, 9, 11); }
  if (it === 'pot') { r('#8a8e94', 10, 34, 12, 8); r('#5a5e64', 10, 34, 12, 2); r('#b8bec4', 21, 28, 2, 8); }
  if (it === 'sign') { r('#6b4a2e', 13, 22, 2, 52); r('#f3efe4', 6, 12, 26, 14); r('#c8302a', 8, 15, 22, 2); r('#1a1a1a', 8, 19, 18, 2); }
  if (it === 'lamp') { r('#e8c040', 9, 66, 8, 8); r('#fff8c0', 11, 68, 4, 4); }
  if (it === 'broom') { r('#8a6a3a', 14, 30, 2, 70); r('#c8a050', 11, 98, 8, 12); }
  if (it === 'radio') { r('#6a4a2a', 18, 80, 16, 12); r('#d8c8a0', 20, 82, 7, 8); r('#2a2a2a', 29, 83, 3, 3); }
}
function backdrop(g, key) {
  const [a, b, c, d] = BG[key] || BG.hills, W = 120;
  for (let y = 0; y < 70; y++) { const k = y / 70; g.fillStyle = k < .5 ? a : b; g.globalAlpha = 1; g.fillRect(0, y, W, 1); }
  g.fillStyle = c; for (let x = 0; x < W; x++) { const t = key === 'city' || key === 'school' || key === 'hospital' ? (x % 30 < 26 ? 30 + (x / 30 | 0) % 3 * 6 : 70) : 50 + 9 * Math.sin(x / 14) + 4 * Math.sin(x / 5); g.fillRect(x, t, 1, 90 - t); }
  if (key === 'city' || key === 'school' || key === 'hospital') { g.fillStyle = shade(c, .25); for (let y = 36; y < 66; y += 10) for (let x = 4; x < W; x += 10) if (x % 30 < 24) g.fillRect(x, y, 4, 5); }
  if (key === 'sea' || key === 'harbor') { g.fillStyle = c; g.fillRect(0, 62, W, 26); g.fillStyle = shade(c, .3); for (let k = 0; k < 8; k++) g.fillRect((k * 37) % W, 66 + (k * 7) % 18, 10, 1); }
  if (key === 'batey') { g.fillStyle = '#f0a030'; [14, 106].forEach(px => { g.fillRect(px, 52, 3, 30); g.fillStyle = '#ffd860'; g.fillRect(px, 46, 3, 6); g.fillStyle = '#f0a030'; }); }
  if (key === 'storm') { g.fillStyle = '#3a3a30'; for (let k = 0; k < 6; k++) g.fillRect(10 + k * 18, 74 - k % 2 * 6, 12, 2); }
  g.fillStyle = d; g.fillRect(0, 88, W, 32);
}
// the illustrations, in the order of the roll call
const PEOPLE = [
  { bg: 'batey', figs: [{ skin: SK.c, loin: true, hat: 'feathers', item: 'spear', hair: 'short' }, { skin: SK.c, loin: true, item: 'guanin', hair: 'long' }].slice(0, 1).map(f => ({ ...f, item2: 'guanin' })) },
  { bg: 'batey', figs: [{ skin: SK.c, loin: true, hair: 'long' }, { skin: SK.e, loin: true, hair: 'short', item: 'spear' }, { skin: SK.c, dress: '#e8d8b0', hair: 'long' }] },
  { bg: 'hills', figs: [{ skin: SK.e, top: '#e8e0d0', bottom: '#8a7a64', hair: 'short', item: 'machete' }] },
  { bg: 'hills', figs: [{ skin: SK.e, top: '#e8e0d0', bottom: '#8a7a64', hair: 'short' }, { skin: SK.c, top: '#d8d0c0', bottom: '#6a5a44', hair: 'short', hat: 'straw' }] },
  { bg: 'sea', figs: [{ skin: SK.f, coat: '#1e2230', bottom: '#1e2230', collar: '#f3efe4', tie: 'bow', beard: true, hairC: '#2a2220', hair: 'short', item: 'bag' }] },
  { bg: 'coffee', figs: [{ skin: SK.b, dress: '#2a3a6a', dressTop: '#f3efe4', hair: 'braids', item: 'lares', raise: true }] },
  { bg: 'coffee', figs: [{ skin: SK.f, coat: '#5a4a3a', bottom: '#3a3a44', mustache: true, hat: 'fedora', item: 'machete' }] },
  { bg: 'town', figs: [{ skin: SK.f, dress: '#3a2a4a', collar: '#f3efe4', hair: 'short', hairC: '#3a2a1a', item: 'pen' }] },
  { bg: 'hills', figs: [{ skin: SK.d, top: '#f3efe4', bottom: '#5a4a3a', mustache: true, hat: 'straw', item: 'flag', raise: true }] },
  { bg: 'hills', figs: [{ skin: SK.b, top: '#e8e0d0', bottom: '#5a4a3a', mustache: true, hat: 'pava', item: 'machete' }] },
  { bg: 'school', figs: [{ skin: SK.d, top: '#2a3a5a', bottom: '#2a3a5a', collar: '#f3efe4', hair: 'short' }, { skin: SK.b, dress: '#2a3a5a', collar: '#f3efe4', hair: 'braids' }, { skin: SK.c, top: '#2a3a5a', bottom: '#2a3a5a', collar: '#f3efe4', hair: 'short' }] },
  { bg: 'town', figs: [{ skin: SK.d, top: '#f3efe4', bottom: '#3a3a44', tie: 'tie', hair: 'short', item: 'whiteflowers' }, { skin: SK.b, top: '#e8e0d0', bottom: '#3a3a44', hair: 'short' }] },
  { bg: 'town', figs: [{ skin: SK.d, top: '#f3efe4', bottom: '#141414', hair: 'short', item: 'whiteflowers' }, { skin: SK.b, dress: '#f3efe4', hair: 'bun' }, { skin: SK.c, top: '#f3efe4', bottom: '#141414', hair: 'short', item: 'smallflag' }] },
  { bg: 'town', figs: [{ skin: SK.d, coat: '#1e2230', bottom: '#1e2230', collar: '#f3efe4', tie: 'bow', mustache: true, hair: 'short', hat: 'fedora', raise: true }] },
  { bg: 'hills', figs: [{ skin: SK.b, dress: '#5a4a7a', collar: '#f3efe4', hair: 'bun', item: 'flag', raise: true }] },
  { bg: 'hills', figs: [{ skin: SK.d, top: '#f3efe4', bottom: '#3a3a44', hair: 'short', item: 'smallflag' }, { skin: SK.a, top: '#e8e0d0', bottom: '#5a4a3a', hat: 'pava' }] },
  { bg: 'town', figs: [{ skin: SK.d, top: '#f3efe4', apron: '#e8e8e8', bottom: '#3a3a44', mustache: true, hair: 'short', item: 'radio' }] },
  { bg: 'town', figs: [{ skin: SK.b, coat: '#1a1a22', bottom: '#1a1a22', scarf: '#f3efe4', hair: 'short', item: 'smallflag' }] },
  { bg: 'city', figs: [{ skin: SK.a, top: '#3a3a44', bottom: '#2a2a30', hat: 'beret', glasses: true, raise: true }, { skin: SK.c, top: '#f3efe4', bottom: '#2a3a5a', hat: 'beret', item: 'broom' }, { skin: SK.d, top: '#5a6a3a', bottom: '#2a2a30', hat: 'beret' }] },
  { bg: 'city', figs: [{ skin: SK.b, top: '#f3efe4', bottom: '#2a3a5a', hat: 'beret', hair: 'long', item: 'clipboard' }] },
  { bg: 'hospital', figs: [{ skin: SK.e, top: '#f3efe4', bottom: '#f3efe4', hair: 'afro', item: 'clipboard', raise: true }] },
  { bg: 'hospital', figs: [{ skin: SK.b, dress: '#c8a0d8', hair: 'long', item: 'flowers' }] },
  { bg: 'sea', figs: [{ skin: SK.a, top: '#5a8aa8', bottom: '#3a3a44', hat: 'straw', item: 'net' }, { skin: SK.c, dress: '#e8c040', hair: 'wrap' }] },
  { bg: 'harbor', figs: [{ skin: SK.d, top: '#3a3a44', bottom: '#2a2a30', hair: 'long', item: 'flag', raise: true }, { skin: SK.b, top: '#7a2a22', bottom: '#2a3a5a', hair: 'short' }] },
  { bg: 'hills', figs: [{ skin: SK.d, top: '#3a5a3a', bottom: '#2a2a30', hair: 'long', mustache: true }, { skin: SK.b, top: '#f3efe4', bottom: '#2a3a5a', glasses: true, mustache: true, hair: 'short' }] },
  { bg: 'sea', figs: [{ skin: SK.a, top: '#f3efe4', bottom: '#3a3a44', hat: 'cap', capC: '#c8302a', mustache: true, item: 'net' }] },
  { bg: 'sea', figs: [{ skin: SK.d, top: '#3a5a8a', bottom: '#2a2a30', mustache: true, hair: 'short', item: 'smallflag' }] },
  { bg: 'sea', figs: [{ skin: SK.c, top: '#5a6a8a', bottom: '#2a2a30', hat: 'cap', capC: '#2a2a40', hair: 'short', item: 'whiteflowers' }] },
  { bg: 'sea', figs: [{ skin: SK.d, top: '#f3efe4', bottom: '#3a3a44', hair: 'gray', glasses: true, item: 'sign' }] },
  { bg: 'storm', figs: [{ skin: SK.c, dress: '#5a6a8a', hair: 'wrap', wrapC: '#f3efe4', item: 'candle' }, { skin: SK.d, top: '#3a3a44', bottom: '#2a2a30', hair: 'gray', item: 'candle' }] },
  { bg: 'night', figs: [{ skin: SK.b, top: '#1a1a1a', bottom: '#2a3a5a', hair: 'long', item: 'pot', raise: true }, { skin: SK.d, top: '#c8302a', bottom: '#2a2a30', item: 'flag', raise: true }, { skin: SK.c, top: '#f3efe4', bottom: '#3a3a44', hair: 'bun', item: 'sign' }] },
  { bg: 'town', figs: [{ skin: SK.e, top: '#e8c040', bottom: '#2a2a30', hair: 'short', item: 'bag' }, { skin: SK.c, dress: '#58a8a0', hair: 'wrap', wrapC: '#5aa8e0' }] },
  { bg: 'hills', figs: [{ skin: SK.b, top: '#f3efe4', bottom: '#6a5a44', hat: 'pava', mustache: true, item: 'machete' }, { skin: SK.a, dress: '#e8d8b0', hair: 'bun' }] }
];
// the guanín for Agüeybaná, who already holds the spear
PEOPLE[0].figs[0].item = 'spear'; PEOPLE[0].figs[0].guanin = true;
function portrait(i) {
  const c = cv(120, 120), g = c.getContext('2d'), P = PEOPLE[i];
  backdrop(g, P.bg);
  const n = P.figs.length, xs = n === 1 ? [56] : n === 2 ? [40, 76] : [28, 60, 92];
  P.figs.forEach((f, k) => { figure(g, xs[k], f); if (f.guanin) { g.fillStyle = '#e8b830'; g.beginPath(); g.arc(xs[k], 64, 4, 0, 7); g.fill(); } });
  g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, 120, 2); g.fillRect(0, 118, 120, 2); g.fillRect(0, 0, 2, 120); g.fillRect(118, 0, 2, 120);
  return c;
}

/* ---------- textures ---------- */
// a figure in the circle: a silhouette against the torchlight, warm light on one edge, a small sign of who they were
function figureTex(kind) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), D = '#1c1626', L = '#c8783a';
  r('rgba(0,0,0,.35)', 8, 45, 16, 3);
  if (kind === 'skirt') { r(D, 9, 15, 14, 10); g.fillStyle = D; g.beginPath(); g.moveTo(9, 25); g.lineTo(23, 25); g.lineTo(28, 45); g.lineTo(4, 45); g.closePath(); g.fill(); }
  else { r(D, 11, 30, 4, 15); r(D, 17, 30, 4, 15); r(D, 9, 15, 14, 16); }
  r(D, 6, 16, 3, 11); r(D, 23, 16, 3, 11); r(D, 12, 5, 8, 10);
  if (kind === 'pava') { r(D, 7, 4, 18, 2); r(D, 11, 1, 10, 4); }          // the jíbaro's straw hat
  if (kind === 'beret') { r(D, 10, 2, 13, 4); r(D, 19, 1, 4, 2); }          // the Young Lords' beret
  if (kind === 'feather') { r(D, 14, 0, 2, 6); r(D, 12, 1, 2, 3); }         // a Taíno cacique's plume
  if (kind === 'braid') { r(D, 19, 7, 3, 16); }                             // a long braid
  if (kind === 'wrap') { r(D, 11, 1, 10, 6); }                              // a head wrap
  // the torchlight on one edge
  r(L, 23, 16, 1, 11); r(L, 20, 5, 1, 10); r(L, 22, 15, 1, 16); if (kind !== 'skirt') r(L, 20, 30, 1, 15); else r(L, 24, 26, 1, 18);
  return tex(c);
}
// the forest around the batey, at night
function forestTex() { const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#0e1a16', 0, 0, 32, 48); for (let i = 0; i < 40; i++) { g.fillStyle = ['#13241c', '#18301f', '#0a140f'][i % 3]; g.beginPath(); g.arc(rnd() * 32, rnd() * 36, 3 + rnd() * 5, 0, 7); g.fill(); } r('#1a120c', 6, 30, 3, 18); r('#1a120c', 22, 26, 3, 22); return tex(c); }

return {
  seed: 1500,
  bonus: true,
  stageLabel: { en: 'Bonus<br>The areyto', es: 'Bonus<br>El areyto' },
  briefing: {
    en: 'You collected every story in this game. Now they come to you. A batey at night, the torches lit, the drum in the center. For the Taíno, the areyto was how a people remembered: song, dance, and the names of those who came before. Keep the rhythm, and everyone you met on this journey will step into the circle.',
    es: 'Reuniste cada historia de este juego. Ahora vienen a ti. Un batey de noche, las antorchas encendidas, el tambor en el centro. Para los taínos, el areyto era la manera en que un pueblo recordaba: canto, baile y los nombres de quienes vinieron antes. Lleva el ritmo, y todas las personas que conociste en este viaje entrarán al círculo.'
  },
  music: { intro: 'cemi', play: 'fotuto', win: 'areitoFast', lose: 'cemi' },
  sky: { top: '#0a0e22', horizon: '#2a2440', ridges: [['#0e1a16', 120, 12, 3]] },
  fog: { color: '#141224', near: 8, far: 30 },
  noWeapon: true,
  action: { cooldown: .14, sound: 'sweep', label: () => ({ en: 'Maracas', es: 'Maracas' }) },

  intro: {
    name: { en: 'THE AREYTO OF MEMORY', es: 'EL AREYTO DE LA MEMORIA' },
    alt: { en: 'A circle of figures in silhouette around a fire at night, torches around them, a great ceiba tree behind', es: 'Un círculo de figuras en silueta alrededor de un fuego de noche, con antorchas alrededor y una gran ceiba detrás' },
    lines: [
      { en: 'Every card, found. Every story, kept.', es: 'Cada tarjeta, encontrada. Cada historia, guardada.' },
      { en: 'For the Taíno, the areyto was how a people remembered.', es: 'Para los taínos, el areyto era la manera en que un pueblo recordaba.' },
      { en: 'Tonight, the circle is for everyone you met.', es: 'Esta noche, el círculo es para todas las personas que conociste.' }
    ],
    lum(x, y) {
      let v = .12 + y / 900;
      if (Math.hypot(x - 60, y - 40) < 30 && y < 70) v = Math.max(v, .2 - Math.hypot(x - 60, y - 40) / 300);   // the ceiba's crown
      if (Math.abs(x - 60) < 4 && y >= 50 && y < 80) v = .14;
      const glow = Math.max(0, 1 - Math.hypot(x - 60, (y - 88) * 1.8) / 40); v = Math.max(v, .15 + glow * .7);  // the fire's glow on the ground
      if (Math.hypot(x - 60, (y - 86) * 1.4) < 5) v = .97;                                                     // the fire
      for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8, fx = 60 + Math.cos(a) * 40, fy = 92 + Math.sin(a) * -14;   // the circle of figures
        if (Math.abs(x - fx) < 3 && y > fy - 14 && y < fy) v = .06; if (Math.hypot(x - fx, y - fy + 16) < 3) v = .06; }
      return v;
    }
  },

  map: {
    W: 30, H: 30, fill: 'g', solid: 'FX', hidden: 'X',
    heights: { F: 2.6 },
    layout(G) {
      G.border('X');
      for (let y = 1; y < 29; y++) for (let x = 1; x < 29; x++) { const d = Math.hypot(x + .5 - C.x, y + .5 - C.z); if (d > 11.5) G.grid[y][x] = 'F'; else if (d < 6.2) G.grid[y][x] = 'b'; }
      G.rect(14, 20, 16, 27, 'p');                            // the path in from the south
    },
    wallKey(x, y, di, G) { return G.grid[y][x] + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'b') { r('#5a4632', px, py, T, T); speckle(g, T, T, '#5a4632', 10, .1, px, py); }          // the batey: packed earth
      else if (ch === 'p') { r('#4a3c2c', px, py, T, T); speckle(g, T, T, '#4a3c2c', 8, .1, px, py); }
      else { r('#1e3220', px, py, T, T); speckle(g, T, T, '#1e3220', 12, .18, px, py); }
    }
  },

  textures() {
    const T = {};
    T.F_0 = forestTex(); T.X_0 = T.F_0;
    ['plain', 'skirt', 'pava', 'beret', 'feather', 'braid', 'wrap'].forEach((k, i) => { T['fig' + i] = figureTex(k); });
    // the ring of stones around the batey, the torches, the drum, the ceiba, the fire, the beat ring
    { const c = cv(16, 12), g = c.getContext('2d'), r = R(g); r('#8a8478', 1, 3, 14, 9); r('#a8a090', 2, 3, 12, 2); r('#5a564c', 1, 10, 14, 2); T.piedra = tex(c); }
    { const c = cv(8, 32), g = c.getContext('2d'), r = R(g); r('#4a3424', 3, 10, 2, 22); r('#c8461e', 2, 4, 4, 6); r('#f0a030', 3, 2, 2, 5); r('#ffe080', 3, 4, 2, 2); T.antorcha = tex(c); }
    { const c = cv(32, 32), g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, 'rgba(255,190,90,.75)'); gr.addColorStop(.5, 'rgba(240,140,50,.25)'); gr.addColorStop(1, 'rgba(240,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); T.glow = tex(c); }
    { const c = cv(24, 16), g = c.getContext('2d'), r = R(g); r('#5a3a22', 1, 4, 22, 10); r('#7a5232', 1, 4, 22, 2); r('#2a1a10', 9, 6, 6, 1); r('#2a1a10', 6, 8, 12, 1); r('#3a2416', 2, 13, 3, 3); r('#3a2416', 19, 13, 3, 3); T.mayohuacan = tex(c); }
    { const c = cv(64, 96), g = c.getContext('2d'), r = R(g); r('#2a241c', 28, 40, 8, 56); r('#2a241c', 20, 88, 24, 8); g.fillStyle = '#0f1f16';
      for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(32 + (rnd() - .5) * 56, 26 + (rnd() - .5) * 30, 8 + rnd() * 8, 5 + rnd() * 5, 0, 0, 7); g.fill(); } T.ceiba = tex(c); }
    { const c = cv(16, 16), g = c.getContext('2d'), r = R(g); r('#3a2416', 2, 12, 12, 3); r('#c8461e', 4, 6, 8, 7); r('#f0a030', 5, 3, 6, 7); r('#ffe080', 7, 6, 2, 4); T.fuego = tex(c); }
    { const c = cv(48, 48), g = c.getContext('2d'); g.strokeStyle = 'rgba(255,220,140,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(24, 24, 20, 0, 7); g.stroke(); T.pulso = tex(c); }
    return T;
  },
  decor: [
    ...Array.from({ length: 22 }, (_, k) => { const a = k / 22 * Math.PI * 2; return { tex: 'piedra', x: C.x + Math.cos(a) * 6.4, z: C.z + Math.sin(a) * 6.4, w: .7, h: .5 }; }).filter(d => !(d.z > C.z + 5 && Math.abs(d.x - C.x) < 1.2)),
    ...Array.from({ length: 8 }, (_, k) => { const a = (k + .5) / 8 * Math.PI * 2; return { tex: 'antorcha', x: C.x + Math.cos(a) * 7.2, z: C.z + Math.sin(a) * 7.2, w: .3, h: 1.3 }; }),
    { tex: 'ceiba', x: C.x - .5, z: C.z - 9.2, w: 4.5, h: 6.5 },
    { tex: 'mayohuacan', x: C.x, z: C.z + .2, w: .9, h: .6 }
  ],

  setup(api) {
    // the torches' light, growing brighter as the circle fills
    for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * Math.PI * 2; const s = api.soften(api.makeSprite(api.wallTex('glow'), 2.4, 2.4, C.x + Math.cos(a) * 7.2, C.z + Math.sin(a) * 7.2, 1.2)); s.material.opacity = .45; torchGlow.push(s); }
    // the people of the circle, hidden until they step in, on a ring around the drum
    NAMES.forEach((n, i) => { const a = -Math.PI / 2 + (i + .5) / NAMES.length * Math.PI * 2, rr = 4.3 + (i % 2) * .7;
      const one = cv(120, 120), og = one.getContext('2d'); figure(og, 60, PEOPLE[i].figs[0]); if (PEOPLE[i].figs[0].guanin) { og.fillStyle = '#e8b830'; og.beginPath(); og.arc(60, 64, 4, 0, 7); og.fill(); }
      const cut = cv(64, 96); cut.getContext('2d').drawImage(one, 28, 18, 64, 96, 0, 0, 64, 96);
      const s = api.makeSprite(tex(cut), .75, 1.12, C.x + Math.cos(a) * rr, C.z + Math.sin(a) * rr); s.visible = false; figures.push(s); });
    // the portrait card: at the top of the screen as each person steps in; it doesn't stop the rhythm
    cardEl = document.getElementById('areytoCard');
    if (!cardEl) { cardEl = document.createElement('div'); cardEl.id = 'areytoCard';
      cardEl.style.cssText = 'position:fixed;right:12px;top:calc(104px + env(safe-area-inset-top));z-index:8;pointer-events:none;display:none;flex-direction:column;align-items:center;gap:4px;background:rgba(13,21,38,.92);border:3px solid #f3e7c9;box-shadow:5px 5px 0 #c8372d;padding:8px 12px 10px;font:bold 13px \'Courier New\',monospace;color:#f3e7c9;text-align:center;max-width:46vw';
      cardEl.innerHTML = '<canvas width="120" height="120" style="width:min(168px,30vh);height:min(168px,30vh);image-rendering:pixelated"></canvas><div class="n"></div><div class="y" style="color:#5aa8e0;font-size:11px"></div><div style="color:#e8c040;font-size:15px">¡Presente!</div>';
      (document.getElementById('hud') || document.body).appendChild(cardEl); }   // inside the play screen: hidden whenever play stops
    fire = api.soften(api.makeSprite(api.wallTex('glow'), 3.2, 3.2, C.x, C.z - 1.4, .4)); fire.material.opacity = .3;
    ring = api.soften(api.makeSprite(api.wallTex('pulso'), 1.4, 1.4, C.x, C.z + .2, 1.1)); ring.visible = false;
  },
  reset(api) { if (cardEl) cardEl.style.display = 'none'; cardT = 0; figures.forEach(s => { s.visible = false; }); torchGlow.forEach(s => { s.material.opacity = .45; }); if (fire) fire.material.opacity = .3; if (ring) ring.visible = false; beatT = 0; beatN = 0; lastIdx = -1; lostIdx = -1; pulse = 0; missT = 0; called = 0; },

  onTick(dt, api) {
    const t = performance.now() / 1000;
    torchGlow.forEach((s, k) => { s.scale.x = s.scale.y = 2.4 + .15 * Math.sin(t * 7 + k * 1.3); });                  // the torches flicker
    if (cardT > 0) { cardT -= dt; if (cardT <= 0 && cardEl) cardEl.style.display = 'none'; }
    if (api.objective !== 'areyto') { if (ring) ring.visible = false; return; }
    // the beat: a drumbeat each BEAT seconds, the ring swelling on the beat and shrinking between
    beatT += dt; if (beatT >= BEAT) { beatT -= BEAT; beatN++; api.sound('drum'); pulse = 1; }
    pulse = Math.max(0, pulse - dt * 3.2);
    ring.visible = true; const sc = 1.0 + pulse * .8; ring.scale.set(sc, sc, 1); ring.material.opacity = .35 + pulse * .65;
    missT = Math.max(0, missT - dt);
  },

  hudRight: c => ({ label: { en: 'In the circle', es: 'En el círculo' }, value: `${called}/${NAMES.length}` }),

  drawWeapon(g, { kick, bx, by }) {
    const r = R(g), ox = bx | 0, oy = by | 0, k = kick * 8 | 0, skin = '#8a5a3a';
    // two maracas, one in each hand
    [[34, -1], [62, 1]].forEach(([x, s]) => { r('#6a4a2a', x + ox, 46 + oy - k, 3, 14); g.fillStyle = '#8a6a3a'; g.beginPath(); g.ellipse(x + 1.5 + ox, 40 + oy - k, 6, 7, 0, 0, 7); g.fill(); r('#5a3a1a', x - 2 + ox, 38 + oy - k, 7, 1); });
    r(skin, 30 + ox, 56 + oy - k, 10, 12); r(skin, 58 + ox, 56 + oy - k, 10, 12);
  },

  start: { x: C.x, z: 26, yaw: 0, ammo: 0 },
  enemies: [], pickups: [], npcs: [],

  objectives: [
    { id: 'llegar', type: 'reach', target: { x: C.x, z: C.z + 1.6 }, r: 1.4, ring: true, ringR: 1.3,
      how: { en: 'Walk up the path into the batey, to the drum in the middle.', es: 'Sube por el camino hasta el batey, al tambor del centro.' },
      text: { en: 'Walk into the batey', es: 'Entra al batey' }, sub: { en: 'The drum is in the center', es: 'El tambor está en el centro' },
      done: { en: 'The circle is waiting. Listen to the drum. Shake the maracas on the beat, when the ring swells.', es: 'El círculo espera. Escucha el tambor. Toca las maracas en el golpe, cuando el anillo crece.' },
      onDone(api) { api.stopMusic(); beatT = 0; beatN = 0; lastIdx = -1; lostIdx = -1; } },
    { id: 'areyto', type: 'hold', press: NAMES.length, seconds: 3, target: { x: C.x, z: C.z + 1.6 }, r: 1.8, pressSound: 'sweep', pressLabel: { en: 'Maracas', es: 'Maracas' },
      how: { en: 'Press "Maracas" when the glowing ring swells with the drum. Taps on the beat call the next person into the circle.', es: 'Oprime "Maracas" cuando el anillo brillante crece con el tambor. Los toques a tiempo llaman a la próxima persona al círculo.' },
      text: { en: 'Keep the rhythm of the areyto', es: 'Lleva el ritmo del areyto' },
      sub: c => missT > 0 ? { en: 'Wait for the beat: when the ring swells.', es: 'Espera el golpe: cuando el anillo crece.' } : { en: `${called}/${NAMES.length} in the circle. On the beat!`, es: `${called}/${NAMES.length} en el círculo. ¡A tiempo!` },
      // on the beat: just after the drum (the first part of the beat) or just before the next one
      // on the beat: a moment around each drumbeat. One tap counts per beat; a tap off the beat costs the next beat,
      // so mashing doesn't work and keeping the rhythm does
      pressOk() {
        const ph = beatT / BEAT, inBeat = ph < .22 || ph > .85, idx = ph > .85 ? beatN + 1 : beatN;
        if (!inBeat) { lostIdx = beatN + 1; return false; }
        if (idx === lastIdx || idx === lostIdx) return false;
        lastIdx = idx; return true;
      },
      onMiss() { missT = 1.2; },
      onPress(p, api) {
        const want = Math.min(NAMES.length, Math.round(p * NAMES.length));   // one name for each tap on the beat
        while (called < want) { const n = NAMES[called]; figures[called].visible = true;
          if (cardEl) { const lang = document.documentElement.lang === 'es' ? 'es' : 'en', cg = cardEl.querySelector('canvas').getContext('2d');
            cg.imageSmoothingEnabled = false; cg.clearRect(0, 0, 120, 120); cg.drawImage(portrait(called), 0, 0);
            cardEl.querySelector('.n').textContent = nm(n[0], lang); cardEl.querySelector('.y').textContent = n[1] || '';
            cardEl.style.display = 'flex'; cardT = 2.4; }
          called++; }
        const f = called / NAMES.length; torchGlow.forEach(s => { s.material.opacity = .45 + f * .55; }); if (fire) fire.material.opacity = .3 + f * .6;
        if (p >= .999) api.playMusic('areitoFast', true);
      } }
  ],

  victory: {
    caption: { en: 'The batey, at dawn.', es: 'El batey, al amanecer.' },
    alt: { en: 'A circle of people from every era around a drum in a Taíno batey at dawn, a ceiba tree behind them and torches burning low', es: 'Un círculo de personas de todas las épocas alrededor de un tambor en un batey taíno al amanecer, con una ceiba detrás y antorchas casi apagadas' },
    draw(g) {
      const R2 = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      for (let y = 0; y < 120; y++) { const k = y / 120; R2(`rgb(${Math.round(40 + k * 200)},${Math.round(36 + k * 120)},${Math.round(70 + k * 40)})`, 0, y, 192, 1); }   // dawn
      g.fillStyle = '#f8d878'; g.beginPath(); g.arc(150, 72, 12, Math.PI, 0); g.fill();
      R2('#1a2a1c', 0, 70, 192, 50); g.fillStyle = '#0f1f16'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(96 + (i - 9) * 11, 44 + Math.sin(i) * 5, 12, 8, 0, 0, 7); g.fill(); }   // the ceiba
      R2('#2a241c', 92, 48, 8, 26);
      g.fillStyle = '#6a5038'; g.beginPath(); g.ellipse(96, 96, 80, 18, 0, 0, 7); g.fill();                     // the batey
      for (let k = 0; k < 24; k++) { const a = Math.PI + k / 23 * Math.PI, x = 96 + Math.cos(a) * 66, y = 96 - Math.sin(a) * -12 - 2;   // the circle
        R2('#1c1626', x - 2, y - 13, 4, 13); R2('#1c1626', x - 1.5, y - 17, 3, 4); R2('#e89848', x + 1, y - 12, 1, 8); }
      for (let k = 0; k < 14; k++) { const x = 30 + k * 10, y = 104 + (k % 2) * 3; R2('#1c1626', x - 2, y - 13, 4, 13); R2('#1c1626', x - 1.5, y - 17, 3, 4); }
      R2('#5a3a22', 90, 92, 12, 6); R2('#7a5232', 90, 92, 12, 1);                                                // the drum
    },
    title: { en: '¡PRESENTE!', es: '¡PRESENTE!' },
    text: {
      en: 'Among the Taíno, the areyto, song and dance led by the cacique to the beat of the mayohuacán drum and the maracas, was how the history of the people was remembered: its caciques, its battles, its ancestors. Spanish chroniclers wrote about areytos in the first years of the conquest. This gathering never happened: it is imagined, a way of bringing together everyone this game remembers, from 1511 to today. Every name in the circle comes from the chapters and Memorias, and their sources. Remembering them is part of the struggle.',
      es: 'Entre los taínos, el areyto, canto y baile guiados por el cacique al ritmo del tambor mayohuacán y las maracas, era la manera en que se recordaba la historia del pueblo: sus caciques, sus batallas, sus antepasados. Los cronistas españoles escribieron sobre los areytos en los primeros años de la conquista. Esta reunión nunca ocurrió: es imaginada, una manera de juntar a todas las personas que este juego recuerda, de 1511 a hoy. Cada nombre del círculo viene de los capítulos y la Memoria, y de sus fuentes. Recordarlas es parte de la lucha.'
    },
    source: { en: 'On areytos: Fray Ramón Pané, Relación acerca de las antigüedades de los indios (c. 1498); Gonzalo Fernández de Oviedo, Historia general y natural de las Indias (1535). The names: this game\'s chapters and Memorias.', es: 'Sobre los areytos: fray Ramón Pané, Relación acerca de las antigüedades de los indios (c. 1498); Gonzalo Fernández de Oviedo, Historia general y natural de las Indias (1535). Los nombres: los capítulos y la Memoria de este juego.' }
  },
  defeat: { title: { en: 'THE DRUM WAITS', es: 'EL TAMBOR ESPERA' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } }
};
});
