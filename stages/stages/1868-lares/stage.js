/* Chapter: El Grito de Lares. September 23, 1868, at night.
   Hundreds of rebels gathered at Manuel Rojas's coffee hacienda, El Triunfo, in Barrio Pezuela, and marched on Lares
   at midnight under the flag Betances designed and Mariana Bracetti embroidered. They took the town, arrested the
   Spanish officials and merchants, burned the store ledgers, and proclaimed the Republic of Puerto Rico; the parish
   priest held a Te Deum with the flag on the altar. The next day the Spanish militia, forewarned, stopped them at
   San Sebastián del Pepino.
   Places are composites: the hacienda after the user's photographs of board houses on posts and coffee country, the
   town after 19th-century mountain towns and the user's paintings of the night. Arrests are arrests, not killings. */
Retro.stage('1868-lares', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
// the three Spanish officials to arrest in town, and where they stand
const OFFICIALS = [
  { id: 'alcalde', x: 15.6, z: 45.5, label: { en: 'Arrest the Spanish mayor', es: 'Arresta al alcalde español' } },
  { id: 'comerciante', x: 29.4, z: 44.4, label: { en: 'Arrest the merchant', es: 'Arresta al comerciante' } },
  { id: 'recaudador', x: 22, z: 50.4, label: { en: 'Arrest the tax collector', es: 'Arresta al recaudador' } }
];
const FLAGSPOT = { id: 'bandera', x: 12, z: 8, count: 1, when: ['flag'], label: { en: 'Take the flag from Mariana', es: 'Recibe la bandera de Mariana' } };
let offSprites = {}, arrested = [], bonfire = false, flagMeshes = [], hasFlag = false, marianaGlow = null;

// the flag of Lares: a white cross, blue above and red below, a white star in the blue by the staff
function laresFlag(g, x, y, w, h) {
  const r = R(g), cw = Math.max(1, w / 9), ch = Math.max(1, h / 7), vx = x + w * .5, hy = y + h * .5;   // the white cross centered
  r('#2f5fb8', x, y, w, hy - y); r('#c8302a', x, hy, w, y + h - hy); r('#f3efe4', vx - cw / 2, y, cw, h); r('#f3efe4', x, hy - ch / 2, w, ch);
  const sx = x + (vx - x) / 2, sy = y + (hy - y) / 2, rr = Math.min(w, h) * .12; g.fillStyle = '#f3efe4'; g.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? rr * .45 : rr; g.lineTo(sx + Math.cos(a) * d, sy + Math.sin(a) * d); } g.fill();
}

/* ---------- walls ---------- */
// the dark forested hillsides that close the valley at night
function hillTex() { const c = cv(32, 64), g = c.getContext('2d'); g.fillStyle = '#10201a'; g.fillRect(0, 0, 32, 64); for (let i = 0; i < 80; i++) { g.fillStyle = ['#152a20', '#0c1812', '#1a3224'][i % 3]; g.beginPath(); g.arc(rnd() * 32, rnd() * 64, 2 + rnd() * 3, 0, 7); g.fill(); } return tex(c); }
// boards on posts: the hacienda house and the jíbaros' houses, as in the user's photographs
function boardTex(col, big) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g), w = shade(col, -.5);
  r(w, 0, 0, 32, 32); for (let x = 0; x < 32; x += 3) r(shade(w, -.15), x, 0, 1, 26);
  r('#1a1410', 0, 26, 32, 6); [3, 15, 27].forEach(x => r('#3a2a1c', x, 26, 2, 6));   // the posts under the floor
  if (big) { r(shade(w, .1), 0, 9, 32, 1); [5, 19].forEach(x => { r('#e8a040', x, 12, 8, 8); r('#3a2a1c', x + 3, 12, 1, 8); }); }
  else { r('#e8a040', 12, 10, 7, 8); r('#3a2a1c', 15, 10, 1, 8); }
  r('#3a2e24', 0, 0, 32, 2);
  return tex(c);
}
// the town: plastered walls, tall doors and shutters, a balcony rail
function townTex(col, v) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), w = shade(col, -.55);
  r(w, 0, 0, 32, 48); speckle(g, 32, 48, w, 40, .05); r(shade(w, .12), 0, 0, 32, 3);
  [4, 18].forEach(x => { r(v % 2 ? '#e8a040' : '#1a1e24', x, 8, 9, 12); r('#3a2a1c', x, 8, 9, 1); r('#3a2a1c', x + 4, 8, 1, 12); });
  r(shade(w, -.3), 0, 21, 32, 1); for (let x = 1; x < 32; x += 2) r(shade(w, -.3), x, 22, 1, 4); r(shade(w, -.3), 0, 26, 32, 1);
  r('#2a1e16', 4, 30, 9, 18); r('#2a1e16', 19, 30, 9, 18); r('#4a3424', 8, 30, 1, 18); r('#4a3424', 23, 30, 1, 18);
  return tex(c);
}
// the town hall: two stories, a long balcony with a balustrade, lit windows
function hallTex() {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g), w = shade('#e8dcc0', -.5);
  r(w, 0, 0, 64, 64); r(shade(w, .15), 0, 0, 64, 4);
  for (let x = 5; x < 64; x += 15) { r('#e8a040', x, 8, 9, 16); r('#3a2a1c', x + 4, 8, 1, 16); }
  r(shade(w, -.3), 0, 26, 64, 2); for (let x = 1; x < 64; x += 3) r('#d8d0c0', x, 28, 1, 6); r('#d8d0c0', 0, 28, 64, 1); r(shade(w, -.3), 0, 34, 64, 2);
  for (let x = 5; x < 64; x += 15) r('#2a1e16', x, 40, 9, 24);
  return tex(c);
}
// the merchant's store: a wide door, the scale, sacks of coffee, a lamp burning
function storeTex(sign) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), w = shade('#d8c8a0', -.55);
  r(w, 0, 0, 32, 48); r(shade(w, .12), 0, 0, 32, 3);
  if (sign) { r('#3a2a1c', 2, 10, 28, 6); g.fillStyle = '#e8d8b0'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('TIENDA', 6, 10.5); }
  r('#e8a040', 4, 20, 24, 28); r('#8a5a2a', 6, 34, 6, 10); r('#8a5a2a', 14, 36, 6, 8); r('#6a4a2a', 22, 26, 2, 8); r('#c9c2b0', 20, 26, 6, 2);
  return tex(c);
}
// the church: whitewashed walls, a round window, an arched door
function churchTex(inside) {
  const c = cv(32, 64), g = c.getContext('2d'), r = R(g), w = shade('#f0ece0', -.45);
  r(w, 0, 0, 32, 64); speckle(g, 32, 64, w, 60, .05); r(shade(w, .15), 0, 0, 32, 3);
  if (inside) { r('#e8a040', 13, 14, 6, 14); g.fillStyle = '#e8a040'; g.beginPath(); g.arc(16, 14, 3, Math.PI, 0); g.fill(); r(shade(w, -.2), 0, 52, 32, 12); }
  else { g.fillStyle = '#e8a040'; g.beginPath(); g.arc(16, 16, 4, 0, 7); g.fill(); r('#2a1e16', 10, 40, 12, 24); g.fillStyle = '#2a1e16'; g.beginPath(); g.arc(16, 40, 6, Math.PI, 0); g.fill(); }
  return tex(c);
}

/* ---------- people ---------- */
// rebels and townspeople of 1868: cotton shirts, straw hats, machetes; Spanish soldiers in white with dark caps
function personTex(p, frame) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#9c6a45';
  if (frame === 'down') { r('rgba(0,0,0,.3)', 2, 45, 28, 3); r(p.pants || '#e8e0d0', 18, 40, 12, 5); r(p.shirt, 8, 38, 11, 7); r(skin, 3, 40, 5, 4); r(p.cap || '#1a1a1e', 1, 38, 4, 3); return tex(c); }
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 8, 15, 16, 30); r(shade(p.dress, -.2), 18, 15, 6, 30); }
  else { r(p.pants || '#e8e0d0', 11, 30, 4, 15); r(p.pants || '#e8e0d0', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16); }
  const top = p.shirt || p.dress; r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  if (p.belt) r(p.belt, 9, 28, 14, 2);
  if (p.redTrim) { r('#b8302a', 9, 15, 14, 2); r('#b8302a', 9, 28, 14, 2); }
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  r(p.hair || '#1e1812', 11, 3, 10, 4); if (p.longHair) { r(p.hair || '#1e1812', 10, 3, 2, 18); r(p.hair || '#1e1812', 20, 3, 2, 18); }
  if (p.beard) r(p.beard, 12, 11, 8, 4);
  if (p.straw) { r('#d9c47a', 7, 4, 18, 2); r('#d9c47a', 11, 0, 10, 5); r('#8a6a3a', 11, 3, 10, 1); }
  if (p.cap) { r(p.cap, 11, 1, 10, 5); r(shade(p.cap, -.3), 10, 5, 12, 1); }
  if (p.machete) { r('#8a8e94', 25, 18, 2, 12); r('#8a8e94', 26, 16, 2, 3); r('#8a8e94', 27, 15, 1, 2); r('#5a3a22', 25, 30, 2, 4); }
  if (p.musket) { r('#5a3a22', 24, 8, 2, 26); r('#6b6e72', 24, 2, 1, 8); }
  if (p.sewing) { laresFlag(g, 6, 24, 20, 13); }
  if (frame === 'shoot') { r('rgba(220,220,220,.85)', 20, 4, 10, 6); r('#ffe27a', 24, 6, 6, 6); }
  if (frame === 'hurt') { g.globalCompositeOperation = 'source-atop'; r('rgba(255,255,255,.55)', 0, 0, 32, 48); }
  return tex(c);
}
const SOLDIER = { shirt: '#e8e4d8', pants: '#e8e4d8', cap: '#2a2e3a', redTrim: true, skin: '#d8aa84', musket: true, beard: '#4a3a2a' };
const MILITIA = { shirt: '#3a4a6a', pants: '#e8e4d8', cap: '#1a1e2a', skin: '#d8aa84', musket: true };
const MARIANA = { dress: '#c8a040', longHair: true, hair: '#2a1e16', skin: '#d8aa84', sewing: true };
const ROJAS = { shirt: '#e8e4d8', pants: '#2a2e3a', straw: true, beard: '#2a1e16', skin: '#d8aa84', belt: '#5a3a22' };

return {
  seed: 1868,
  stageLabel: { en: 'Lares<br>Sept 1868', es: 'Lares<br>sept. 1868' },
  briefing: {
    en: 'September 23, 1868, at night. Rebels are gathering at Hacienda El Triunfo, Manuel Rojas\'s coffee farm in Barrio Pezuela. Take the flag from Mariana Bracetti. Then march with the others down through the coffee groves to Lares, clearing the Spanish patrol on the trail. Take the plaza, arrest the Spanish mayor, the merchant, and the tax collector, burn the store ledgers that keep the jornaleros in debt, and carry the flag to the altar of the church. ¡Viva Puerto Rico libre!',
    es: '23 de septiembre de 1868, de noche. Los rebeldes se reúnen en la Hacienda El Triunfo, la finca de café de Manuel Rojas en el barrio Pezuela. Recibe la bandera de manos de Mariana Bracetti. Después marcha con los demás cafetal abajo hasta Lares, despejando la patrulla española del camino. Toma la plaza, arresta al alcalde español, al comerciante y al recaudador, quema los libros de cuentas de las tiendas que tienen endeudados a los jornaleros, y lleva la bandera al altar de la iglesia. ¡Viva Puerto Rico libre!'
  },
  music: { intro: 'coquiNight', play: 'seisMarcha', win: 'borinquena', lose: 'lament' },
  sky: { top: '#0a1028', horizon: '#2a2a48', ridges: [['#0c1a14', 120, 12, 3], ['#0a1610', 128, 8, 5]],
    paint(g) { for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,240,${.3 + Math.random() * .6})`; g.fillRect(Math.random() * 1024, Math.random() * 110, 1, 1); } g.fillStyle = '#f0ecd0'; g.beginPath(); g.arc(700, 40, 9, 0, 7); g.fill(); } },
  fog: { color: '#141a30', near: 6, far: 26 },
  loadMax: 99, loadOne: true, loadRadius: 1.6,
  loadSpots: [FLAGSPOT, ...OFFICIALS.map(o => Object.assign({ count: 1, when: ['arrest'] }, o))],

  intro: {
    name: { en: 'MARIANA BRACETTI', es: 'MARIANA BRACETTI' },
    portrait: window.MARIANA_PORTRAIT, aspect: window.MARIANA_ASPECT,
    credit: { en: 'Photograph widely published as Mariana Bracetti.', es: 'Fotografía ampliamente publicada como de Mariana Bracetti.' },
    alt: { en: 'Photograph of a woman with long dark braids over her shoulders and a brooch at her collar', es: 'Fotografía de una mujer con largas trenzas oscuras sobre los hombros y un broche en el cuello' },
    lines: [
      { en: 'September 23, 1868. Hacienda El Triunfo, Barrio Pezuela, Lares.', es: '23 de septiembre de 1868. Hacienda El Triunfo, barrio Pezuela, Lares.' },
      { en: 'The plot has been discovered, so the uprising planned for the 29th begins tonight. Hundreds of jornaleros, farmers, and enslaved men gather among the coffee.', es: 'La conspiración fue descubierta, así que el levantamiento planificado para el 29 comienza esta noche. Cientos de jornaleros, agricultores y esclavizados se reúnen entre el café.' },
      { en: 'Mariana Bracetti, Brazo de Oro, has finished the flag.', es: 'Mariana Bracetti, Brazo de Oro, ha terminado la bandera.' }
    ],
    // drawn, not taken from any painting: a woman by lamplight, the flag in her lap
    lum(x, y) {
      let v = .14 + Math.max(0, .5 - Math.hypot(x - 84, y - 30) / 120);
      const face = ((x - 58) / 12) ** 2 + ((y - 40) / 15) ** 2 < 1;
      const hair = ((x - 58) / 17) ** 2 + ((y - 46) / 26) ** 2 < 1 && !face && y > 26;
      if (hair) v = .12;
      if (face) v = .62 - (x - 50) * .008;
      if (y > 56 && y < 96 && Math.abs(x - 58) < 24 - (96 - y) * .1) v = .42;
      if (y > 78 && y < 112 && x > 26 && x < 104) { const top = y < 92, cross = Math.abs(x - 58) < 3 || Math.abs(y - 92) < 2; v = cross ? .9 : top ? .5 : .32; if (top && U.inStar(x, y, 42, 85, 5)) v = .95; }
      if (Math.hypot(x - 90, y - 26) < 6) v = .98;
      return v;
    }
  },

  // Legend: g hacienda ground, s coffee-drying platform (glacis), f coffee grove, p trail, c town street, z plaza,
  // n church floor, H hacienda house, B jíbaros' board houses, T town houses, A town hall, S merchant's store,
  // I church walls, M hillside, X edge
  map: {
    W: 44, H: 56, fill: 'M', solid: 'HBTASIMX', hidden: 'X',
    heights: { H: 1.7, B: 1.3, T: 2.2, A: 2.6, S: 2.0, I: 2.8, M: 3.4 },
    layout(G) {
      // Hacienda El Triunfo
      G.rect(3, 2, 26, 16, 'g'); G.rect(16, 3, 23, 8, 's'); G.rect(3, 10, 26, 16, 'f'); G.rect(9, 9, 15, 16, 'g');
      G.rect(8, 3, 14, 6, 'H'); G.rect(4, 7, 6, 8, 'B'); G.rect(20, 11, 22, 12, 'B'); G.rect(3, 13, 5, 14, 'B');
      // the trail down through the coffee
      G.rect(10, 16, 13, 25, 'p'); G.rect(8, 17, 9, 24, 'f'); G.rect(14, 17, 16, 24, 'f');
      G.rect(10, 24, 27, 27, 'p'); G.rect(12, 28, 22, 29, 'f');
      G.rect(24, 27, 27, 35, 'p'); G.rect(28, 25, 31, 33, 'f');
      // the town of Lares
      G.rect(4, 36, 40, 53, 'T');
      G.rect(5, 36, 39, 37, 'c'); G.rect(5, 50, 39, 51, 'c'); G.rect(5, 36, 6, 53, 'c'); G.rect(38, 36, 39, 53, 'c');
      G.rect(15, 38, 29, 49, 'c'); G.rect(17, 42, 27, 48, 'z');
      G.rect(18, 38, 26, 41, 'I'); G.rect(19, 39, 25, 40, 'n'); G.rect(21, 41, 23, 41, 'n');
      G.rect(9, 42, 14, 48, 'A'); G.rect(30, 42, 35, 47, 'S'); G.rect(24, 36, 27, 36, 'p');
      G.border('X');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x];
      if (ch === 'T') return 'T_' + (((x * 7 + y * 13) >> 1) % 4);
      if (ch === 'S') return 'S_' + (di === 2 && y === 44 ? 1 : 0);
      if (ch === 'I') { const n = G.grid[y + [-1, 1, 0, 0][di]] && G.grid[y + [-1, 1, 0, 0][di]][x + [0, 0, -1, 1][di]]; return 'I_' + (n === 'n' ? 1 : 0); }
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'g') { r('#1e2a1a', px, py, T, T); speckle(g, T, T, '#1e2a1a', 14, .25, px, py); }
      else if (ch === 's') { r('#3a3a3a', px, py, T, T); r('#2e2e2e', px, py, T, 1); r('#2e2e2e', px, py, 1, T); for (let i = 0; i < 5; i++) r('#5a3a2a', px + rnd() * 13, py + rnd() * 13, 2, 2); }
      else if (ch === 'f') { r('#14201a', px, py, T, T); for (let i = 0; i < 6; i++) r(rnd() < .3 ? '#6a1a1a' : '#1e3424', px + rnd() * 13, py + rnd() * 13, 3, 3); }
      else if (ch === 'p') { r('#3a2a20', px, py, T, T); speckle(g, T, T, '#3a2a20', 10, .2, px, py); }
      else if (ch === 'c') { r('#3a3430', px, py, T, T); speckle(g, T, T, '#3a3430', 12, .2, px, py); }
      else if (ch === 'z') { r('#4a4438', px, py, T, T); r('#3a3428', px, py, T, 1); r('#3a3428', px, py, 1, T); }
      else if (ch === 'n') { r('#5a4a38', px, py, T, T); r('#4a3a28', px, py, T, 1); }
      else r('#101410', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    T.M_0 = hillTex(); T.X_0 = T.M_0;
    T.H_0 = boardTex('#c8b890', true); T.B_0 = boardTex('#a8906a', false);
    ['#e8c890', '#a8c8d8', '#e8a888', '#c8d8a8'].forEach((col, i) => { T['T_' + i] = townTex(col, i); });
    T.A_0 = hallTex(); T.S_0 = storeTex(false); T.S_1 = storeTex(true); T.I_0 = churchTex(false); T.I_1 = churchTex(true);
    // coffee bushes with red cherries, plantains, royal palms, torches
    { const c = cv(24, 24), g = c.getContext('2d'), r = R(g); for (let i = 0; i < 40; i++) { g.fillStyle = ['#1e3424', '#14281c', '#2a4430'][i % 3]; g.beginPath(); g.arc(12 + (rnd() - .5) * 18, 12 + (rnd() - .5) * 16, 2 + rnd() * 2, 0, 7); g.fill(); } for (let i = 0; i < 10; i++) r('#8a1e1e', 4 + rnd() * 16, 6 + rnd() * 14, 2, 2); r('#2a1e16', 11, 18, 2, 6); T.coffee = tex(c); }
    { const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#3a4a2a', 14, 20, 4, 28); g.strokeStyle = '#2a4a24'; g.lineWidth = 4; [[-12, 6], [-8, -6], [4, -10], [12, 2]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(16, 20); g.quadraticCurveTo(16 + dx * .5, 20 + dy - 6, 16 + dx, 20 + dy + 4); g.stroke(); }); r('#3a4a1a', 18, 22, 5, 8); T.plantain = tex(c); }
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); r('#8a8478', 15, 14, 3, 50); r('#3a5a3a', 14, 10, 5, 6); g.strokeStyle = '#1e3424'; g.lineWidth = 2; [[-14, 6], [-10, -2], [-4, -8], [4, -8], [10, -2], [14, 6]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(16, 12); g.quadraticCurveTo(16 + dx * .5, 12 + dy - 4, 16 + dx, 12 + dy + 6); g.stroke(); }); T.palma = tex(c); }
    { const c = cv(8, 24), g = c.getContext('2d'), r = R(g); r('#4a3424', 3, 8, 2, 16); r('#ff9a2a', 2, 3, 4, 5); r('#ffe08a', 3, 4, 2, 3); T.torch = tex(c); }
    T.rebel0 = personTex({ shirt: '#e8e0d0', pants: '#c8bca0', straw: true, machete: true }); T.rebel1 = personTex({ shirt: '#c8a080', pants: '#e8e0d0', straw: true, machete: true, skin: '#6b4226' });
    T.rebel2 = personTex({ shirt: '#a8b8c8', pants: '#e8e0d0', machete: true, skin: '#8a5a39' }); T.rebel3 = personTex({ shirt: '#e8e0d0', pants: '#5a4a3a', straw: true, musket: true, skin: '#c48a5e' });
    // Manuel Rojas on horseback, as in the mural
    { const c = cv(48, 56), g = c.getContext('2d'), r = R(g); r('#5a3a22', 6, 26, 34, 14); r('#4a2e1a', 36, 18, 8, 12); r('#4a2e1a', 40, 16, 6, 6); r('#2a1a10', 30, 16, 6, 4);
      [8, 14, 30, 36].forEach(x => r('#3a2414', x, 40, 4, 14)); r('#2a1a10', 4, 26, 4, 12);
      r('#e8e4d8', 18, 10, 12, 16); r('#2a2e3a', 18, 24, 12, 6); r('#d8aa84', 20, 2, 8, 8); r('#2a1e16', 20, 7, 8, 3); r('#d9c47a', 16, 1, 16, 2); r('#d9c47a', 20, -2, 8, 4); r('#d8aa84', 30, 10, 8, 3);
      T.rojas = tex(c); }
    { const c = cv(32, 32), g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, 'rgba(255,210,110,.7)'); gr.addColorStop(.45, 'rgba(255,190,80,.3)'); gr.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); T.glow = tex(c); }
    T.official = personTex({ shirt: '#2a2e3a', pants: '#2a2e3a', beard: '#4a3a2a', skin: '#e0b898', cap: '#1a1a1e' });
    T.merchant = personTex({ shirt: '#e8e4d8', pants: '#5a4a3a', beard: '#6a5a4a', skin: '#e0b898' });
    T.arrested = personTex({ shirt: '#2a2e3a', pants: '#2a2e3a', skin: '#e0b898' });
    return T;
  },
  decor: [
    ...[[4, 11], [6, 12], [8, 10.5], [16, 10.5], [18, 12.5], [24, 10.5], [25, 14.5], [17, 15], [23, 15.5], [8.6, 18], [8.6, 21], [15, 19], [15, 22.5], [13, 28.6], [16, 28.6], [19, 28.6], [21, 28.6], [29, 26], [30, 29], [29, 32]].map(([x, z]) => ({ tex: 'coffee', x, z, w: 1.1, h: 1.1 })),
    ...[[4.5, 3.5], [25, 3], [7, 15.5], [27, 30.5], [3.5, 9.5]].map(([x, z]) => ({ tex: 'plantain', x, z, w: 1.6, h: 2.2 })),
    ...[[15.5, 2.6], [25.4, 9], [3.6, 5]].map(([x, z]) => ({ tex: 'palma', x, z, w: 1.6, h: 3.6 })),
    ...[[9.4, 9.2], [14.6, 9.2], [11, 16.2], [12.6, 23.6], [25.6, 26.4], [17.2, 41.8], [27, 41.8], [17.2, 48.6], [27, 48.6]].map(([x, z]) => ({ tex: 'torch', x, z, w: .25, h: .8, y: .1 })),
    ...[[10.2, 11.4], [13.4, 12.6], [10.2, 14], [12.8, 15.2], [9.6, 9.4], [14.4, 10.4], [9.8, 12.8]].map(([x, z], i) => ({ tex: 'rebel' + (i % 4), x, z, w: .7, h: 1.05 })),
    { tex: 'rojas', x: 12, z: 13.6, w: 1.4, h: 1.6 }
  ],

  setup(api) {
    const { P3 } = api;
    // the hacienda house's zinc roof and porch, the jíbaros' palm-thatch roofs
    P3.gable({ x0: 7.9, z0: 2.9, x1: 15.1, z1: 7.1, y: 1.7, rise: .6, axis: 'x', color: '#5a5a5e', endColor: '#6a5a44' });
    P3.box({ x: 11.5, z: 7.4, y: 1.2, w: 6.4, h: .06, d: .9, color: '#5a4a3a' }); [8.5, 11.5, 14.5].forEach(x => P3.box({ x, z: 7.8, w: .1, h: 1.2, d: .1, color: '#4a3424' }));
    [[5, 7.5], [21, 11.5], [4, 13.5]].forEach(([x, z]) => P3.gable({ x0: x - 1.6, z0: z - 1.1, x1: x + 1.6, z1: z + 1.1, y: 1.3, rise: .6, axis: 'x', color: '#7a6a44', endColor: '#6a5a3a' }));
    // the church's bell gable and the town hall's balcony, the plaza's bonfire pit
    P3.box({ x: 22, z: 38.2, y: 2.8, w: 2.6, h: 1.2, d: .4, color: '#9a9890' }); P3.box({ x: 22, z: 38.2, y: 4.0, w: 1.2, h: .6, d: .4, color: '#9a9890' });
    P3.box({ x: 15.2, z: 45, y: 1.3, w: .6, h: .06, d: 6, color: '#5a4a3a' });
    for (let z = 42.2; z < 48; z += .4) P3.box({ x: 15.45, z, y: 1.36, w: .03, h: .3, d: .03, color: '#d8d0c0' });
    P3.box({ x: 28.6, z: 46.6, w: 1, h: .06, d: 1, color: '#2a1e16' });
    marianaGlow = api.soften(api.makeSprite(api.wallTex('glow'), 1.9, 1.9, 12, 7.95, .55));
    // the flag, folded in your hands until the altar; then raised over it
    flagMeshes = [P3.box({ x: 22, z: 39.3, y: .1, w: .06, h: 2.2, d: .06, color: '#5a3a22' })];
    flagMeshes.forEach(m => { m.visible = false; });
    // the Spanish officials, in town
    OFFICIALS.forEach(o => { offSprites[o.id] = api.makeSprite(api.wallTex(o.id === 'comerciante' ? 'merchant' : 'official'), .7, 1.05, o.x, o.z); });
  },
  reset(api) {
    bonfire = false; hasFlag = false; if (marianaGlow) marianaGlow.visible = true; arrested.forEach(s => { s.visible = false; });
    Object.values(offSprites).forEach(s => { s.visible = true; }); flagMeshes.forEach(m => { m.visible = false; });
  },
  onLoad(l, api) {
    if (l.id === 'bandera') { hasFlag = true; if (marianaGlow) marianaGlow.visible = false; api.say({ en: '"Take it. When it flies over Lares, the island is ours."', es: '"Tómala. Cuando ondee sobre Lares, la isla es nuestra."' }); return; }
    const s = offSprites[l.id]; if (s) s.visible = false;
    const a = api.makeSprite(api.wallTex('arrested'), .7, .7, l.x, l.z, .35); arrested.push(a);
    api.say({ en: 'Arrested, and held under guard.', es: 'Arrestado, y bajo custodia.' });
  },

  weapons: [
    { id: 'escopeta', label: { en: 'Old musket', es: 'Escopeta vieja' }, ammoName: { en: 'shots', es: 'tiros' }, cooldown: .9,
      empty: { en: 'Out of shot. Switching to the machete.', es: 'Sin municiones. Cambias al machete.' } },
    { id: 'machete', melee: true, label: { en: 'Machete', es: 'Machete' }, cooldown: .45, range: 1.8, damage: 2 }
  ],
  drawWeapon(g, { kick, bx, by, weapon }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#9c6a45';
    if (weapon === 'machete') {
      const sw = kick > .2 ? kick : 0, cx = 64 - sw * 26 + ox, cy = 36 + sw * 14 + oy;
      g.save(); g.translate(cx, cy); g.rotate(-.4 - sw * .9);
      // the Puerto Rican machete: the blade widens toward the end and the tip curves over, the spine rounding down to meet the edge
      r('#3a2a1c', -2, 22, 5, 16); r('#5a4430', -2, 22, 1, 16); r('#8a9096', -3, 20, 7, 3);
      // a straight spine; the edge swells into a broad belly near the end and sweeps up into a hooked point
      const blade = (col, k) => { g.fillStyle = col; g.beginPath(); g.moveTo(-3 + k, 20); g.lineTo(-3 + k, -20);
        g.quadraticCurveTo(-3 + k, -34, -6 + k * 1.5, -40 + k * 2);                    // the spine rising into the hooked tip
        g.quadraticCurveTo(14 - k, -38, 12 - k, -22);                                  // the curve of the belly
        g.quadraticCurveTo(10 - k, -10, 5 - k, -4); g.lineTo(4 - k, 20); g.closePath(); g.fill(); };
      blade('#7a8086', 0); blade('#b8bec4', 1.2);
      g.fillStyle = '#e6e9ec'; g.beginPath(); g.moveTo(-1.5, 18); g.lineTo(-1.5, -20); g.quadraticCurveTo(-1.5, -32, -4, -37); g.lineTo(1, -22); g.lineTo(1, 18); g.fill();
      g.strokeStyle = '#f4f6f8'; g.lineWidth = 1; g.beginPath(); g.moveTo(4, 18); g.lineTo(5, -4); g.quadraticCurveTo(10, -10, 11.5, -22); g.stroke();   // the honed edge
      g.restore();
      r(skin, 58 - sw * 20 + ox, 54 + sw * 8 + oy, 12, 10);
    } else {
      // a long muzzle-loading musket, its smoke on each shot
      r('#5a3a22', 44 + ox, 40 + oy, 10, 32); r('#3a2414', 46 + ox, 12 + oy, 5, 30); r('#6b6e72', 47 + ox, 0 + oy, 3, 14); r(skin, 40 + ox, 56 + oy, 12, 10); r(skin, 54 + ox, 44 + oy, 10, 8);
      if (kick > .5) { r('rgba(230,230,230,.8)', 40 + ox, -6 + oy, 18, 10); r('#ffe27a', 45 + ox, -2 + oy, 7, 5); }
    }
    if (hasFlag && weapon === 'machete') { r('#5a3a22', 14 + ox, 30 + oy, 2, 40); laresFlag(g, 16 + ox, 30 + oy, 22, 15); }
  },
  hudRight: c => ({ label: { en: 'Flag', es: 'Bandera' }, value: hasFlag ? '✓' : '—' }),

  enemyTypes: {
    soldado: { draw: f => personTex(SOLDIER, f) },
    miliciano: { draw: f => personTex(MILITIA, f) }
  },
  start: { x: 12, z: 10.6, yaw: 0, ammo: 8 },
  // before the night begins: the man who planned it, from exile
  prologue: {
    image: window.BETANCES_PORTRAIT,
    title: { en: 'Ramón Emeterio Betances', es: 'Ramón Emeterio Betances' },
    sub: { en: 'In exile · 1867–1868', es: 'En el exilio · 1867–1868' },
    text: {
      en: 'Exiled by the Spanish governor in 1867, Dr. Betances organized the uprising from abroad. In Saint Thomas he wrote the Ten Commandments of Free Men; the first was the abolition of slavery. He gathered weapons for a ship, El Telégrafo, but it was stopped before it could sail, and he never set foot on the island again. Tonight in Lares, the rising goes on without him. (Photo: Centro de Estudios Puertorriqueños, Hunter College, CUNY.)',
      es: 'Desterrado por el gobernador español en 1867, el Dr. Betances organizó el levantamiento desde el extranjero. En Saint Thomas escribió los Diez Mandamientos de los Hombres Libres; el primero era la abolición de la esclavitud. Reunió armas para un barco, El Telégrafo, pero lo detuvieron antes de zarpar, y nunca volvió a pisar la isla. Esta noche en Lares, el levantamiento sigue sin él. (Foto: Centro de Estudios Puertorriqueños, Hunter College, CUNY.)'
    }
  },
  enemies: [
    [11, 21, 'soldado', 'patrulla'], [12, 23, 'miliciano', 'patrulla'], [20, 25, 'soldado', 'patrulla'], [25, 30, 'miliciano', 'patrulla'],
    [20, 44, 'soldado', 'pueblo'], [24, 45, 'soldado', 'pueblo'], [22, 47, 'miliciano', 'pueblo'], [17, 39, 'soldado', 'pueblo'],
    [28, 40, 'miliciano', 'pueblo'], [16, 46, 'soldado', 'pueblo'], [33, 50, 'soldado', 'pueblo'], [8, 37, 'miliciano', 'pueblo']
  ],
  pickups: [[15, 5, 'ammo'], [11, 19, 'health'], [16, 26, 'ammo'], [26, 33, 'health'], [5.5, 40, 'ammo'], [38.5, 40, 'health'], [38.5, 48, 'ammo'], [19, 50.4, 'health']],

  npcs: [
    { id: 'mariana', x: 12, z: 7.9, name: 'Mariana Bracetti', draw: () => personTex(MARIANA),
      lines: [
        { en: 'Betances drew it, and I sewed it: the white cross, the blue for the sky of our island, the red for the blood of the ones who fell for it, and the star.', es: 'Betances la dibujó, y yo la cosí: la cruz blanca, el azul del cielo de nuestra isla, el rojo de la sangre de los que cayeron por ella, y la estrella.' },
        { en: 'They found out about the 29th. So it\'s tonight, or never.', es: 'Se enteraron de lo del 29. Así que es esta noche, o nunca.' }
      ],
      card: {
        title: { en: 'Brazo de Oro', es: 'Brazo de Oro' },
        text: {
          en: 'Mariana Bracetti, called "Brazo de Oro," lived at Hacienda El Triunfo and was a leader of the revolutionary council of Lares, one of the secret cells that brought together landowners, merchants, professionals, peasants, and the enslaved. She embroidered the flag of the revolution, designed by Ramón Emeterio Betances. After the uprising she was arrested and jailed. The flag of Lares became the official flag of the town of Lares in 1952.',
          es: 'Mariana Bracetti, llamada "Brazo de Oro", vivía en la Hacienda El Triunfo y fue líder de la junta revolucionaria de Lares, una de las células secretas que unieron a hacendados, comerciantes, profesionales, campesinos y esclavizados. Bordó la bandera de la revolución, diseñada por Ramón Emeterio Betances. Después del levantamiento fue arrestada y encarcelada. La bandera de Lares se convirtió en la bandera oficial del municipio de Lares en 1952.'
        },
        source: { en: 'Francisco Moscoso, La Revolución Puertorriqueña de 1868; EcuRed.', es: 'Francisco Moscoso, La Revolución Puertorriqueña de 1868; EcuRed.' }
      } },
    { id: 'rojas', x: 13.2, z: 13.8, name: 'Manuel Rojas', draw: () => personTex(ROJAS),
      lines: [
        { en: 'Betances named me commander of the Liberation Army. Tonight we earn the name.', es: 'Betances me nombró comandante del Ejército Libertador. Esta noche nos ganamos el nombre.' },
        { en: 'Down through the coffee to Lares. The Spanish have a patrol on the trail: clear it, and we take the town by midnight.', es: 'Cafetal abajo hasta Lares. Los españoles tienen una patrulla en el camino: despéjala, y tomamos el pueblo a medianoche.' }
      ],
      card: {
        title: { en: 'From exile', es: 'Desde el exilio' },
        text: {
          en: 'Ramón Emeterio Betances and Segundo Ruiz Belvis, exiled by the Spanish governor, organized the revolution from abroad, founding the Revolutionary Committee of Puerto Rico in New York and secret cells across the island: Centro Bravo in Lares, Lanzador del Norte in Camuy, Porvenir in San Sebastián, and more. Manuel Rojas, a Venezuelan-born coffee planter at El Triunfo, was named commander of the Liberation Army. The rising was set for September 29; when the plot was discovered, they moved it up to the 23rd.',
          es: 'Ramón Emeterio Betances y Segundo Ruiz Belvis, desterrados por el gobernador español, organizaron la revolución desde el extranjero, fundando el Comité Revolucionario de Puerto Rico en Nueva York y células secretas por toda la isla: Centro Bravo en Lares, Lanzador del Norte en Camuy, Porvenir en San Sebastián, y otras. Manuel Rojas, hacendado cafetalero nacido en Venezuela, en El Triunfo, fue nombrado comandante del Ejército Libertador. El levantamiento estaba fijado para el 29 de septiembre; cuando se descubrió la conspiración, lo adelantaron al 23.'
        },
        source: { en: 'Francisco Moscoso, La Revolución Puertorriqueña de 1868; Archipiélago (UNAM).', es: 'Francisco Moscoso, La Revolución Puertorriqueña de 1868; Archipiélago (UNAM).' }
      } },
    { id: 'jornalero', x: 6.2, z: 10.4, name: { en: 'Jornalero', es: 'Jornalero' }, draw: () => personTex({ shirt: '#c8bca0', pants: '#e8e0d0', straw: true, machete: true, skin: '#8a5a39' }),
      lines: [
        { en: 'Without land, the law says I have to carry the libreta and work for whoever the book says. And the store keeps another book, where my debt only grows.', es: 'Sin tierra, la ley dice que tengo que cargar la libreta y trabajar para quien diga el libro. Y la tienda lleva otro libro, donde mi deuda solo crece.' },
        { en: 'Tonight we burn the books.', es: 'Esta noche quemamos los libros.' }
      ],
      card: {
        title: { en: 'The libreta', es: 'La libreta' },
        text: {
          en: 'Under the 1849 jornalero regulations, landless men had to carry a libreta, a workbook recording who they worked for and how they behaved, and could be punished as vagrants without one. Bound to the haciendas by the libreta and to the stores by debt, many jornaleros joined the uprising. In Lares, the rebels burned the merchants\' account books.',
          es: 'Bajo el reglamento de jornaleros de 1849, los hombres sin tierra tenían que cargar una libreta que anotaba para quién trabajaban y cómo se comportaban, y sin ella podían ser castigados como vagos. Atados a las haciendas por la libreta y a las tiendas por las deudas, muchos jornaleros se unieron al levantamiento. En Lares, los rebeldes quemaron los libros de cuentas de los comerciantes.'
        },
        source: { en: 'Francisco Moscoso, La Revolución Puertorriqueña de 1868; Puerto Rico District Court history.', es: 'Francisco Moscoso, La Revolución Puertorriqueña de 1868; historia del Tribunal de Distrito de Puerto Rico.' }
      } },
    { id: 'libre', x: 16.4, z: 13.2, name: { en: 'A man who escaped slavery', es: 'Un hombre que escapó de la esclavitud' }, draw: () => personTex({ shirt: '#a8a090', pants: '#c8bca0', machete: true, skin: '#4a2e1e' }),
      lines: [
        { en: 'They were going to rise on San Miguel\'s day, because that day the masters give us rest. Now it\'s tonight.', es: 'Iban a levantarse el día de San Miguel, porque ese día los amos nos dan descanso. Ahora es esta noche.' },
        { en: 'The Republic says whoever fights for it is free. So I fight.', es: 'La República dice que el que pelee por ella es libre. Así que peleo.' }
      ],
      card: {
        title: { en: 'Freedom', es: 'La libertad' },
        text: {
          en: 'In 1868 tens of thousands of people were still enslaved in Puerto Rico. The conspirators planned to rise on September 29, the feast of San Miguel, a day of rest when the enslaved could join. In Lares, the rebels declared that every enslaved person who joined the uprising was a free citizen. Slavery in Puerto Rico was not abolished until March 22, 1873.',
          es: 'En 1868 decenas de miles de personas seguían esclavizadas en Puerto Rico. Los conspiradores planeaban levantarse el 29 de septiembre, día de San Miguel, un día de descanso en que los esclavizados podían unirse. En Lares, los rebeldes declararon ciudadano libre a todo esclavizado que se uniera al levantamiento. La esclavitud en Puerto Rico no se abolió hasta el 22 de marzo de 1873.'
        },
        source: { en: 'Library of Congress, The World of 1898; Archipiélago (UNAM).', es: 'Biblioteca del Congreso, The World of 1898; Archipiélago (UNAM).' }
      } },
    { id: 'cura', x: 20.4, z: 39.8, name: { en: 'Father José Gumersindo Vega', es: 'Padre José Gumersindo Vega' }, draw: () => personTex({ shirt: '#1a1a1e', pants: '#1a1a1e', skin: '#d8aa84', hair: '#4a4a4a' }),
      lines: [
        { en: 'Bring it here, my son. We will sing a Te Deum for the new Republic, with your flag on the altar.', es: 'Tráela aquí, hijo. Cantaremos un Te Deum por la nueva República, con tu bandera en el altar.' }
      ],
      card: {
        title: { en: 'The Te Deum', es: 'El Te Deum' },
        text: {
          en: 'After the rebels took Lares, the parish priest, José Gumersindo Vega, celebrated a Te Deum for the new Republic, and the flag of the revolution was displayed on the altar. The celebration cost precious hours: by the time the rebels marched on San Sebastián del Pepino the next morning, the Spanish militia there had been warned and was ready.',
          es: 'Después de que los rebeldes tomaron Lares, el cura párroco, José Gumersindo Vega, ofreció un Te Deum por la nueva República, y la bandera de la revolución se desplegó en el altar. La celebración costó horas preciosas: cuando los rebeldes marcharon sobre San Sebastián del Pepino a la mañana siguiente, la milicia española allí ya estaba avisada y preparada.'
        },
        source: { en: 'Mural in Lares; Puerto Rico District Court history.', es: 'Mural en Lares; historia del Tribunal de Distrito de Puerto Rico.' }
      } }
  ],

  objectives: [
    { id: 'flag', type: 'load', count: 1, target: { x: 12, z: 8.4 },
      how: { en: 'Walk up to Mariana Bracetti, with the flag, and use E (or the button that appears).', es: 'Acércate a Mariana Bracetti, la de la bandera, y usa E (o el botón que aparece).' },
      text: { en: 'Take the flag from Mariana Bracetti', es: 'Recibe la bandera de Mariana Bracetti' }, sub: { en: 'On the porch of the hacienda house', es: 'En el balcón de la casa de la hacienda' },
      done: { en: 'The flag is yours to carry. Rojas gives the order: down to Lares.', es: 'La bandera es tuya. Rojas da la orden: ¡a Lares!' } },
    { id: 'trail', type: 'clear', tag: 'patrulla', target: { x: 12, z: 22 },
      text: { en: 'Clear the Spanish patrol on the trail', es: 'Despeja la patrulla española del camino' },
      sub: c => ({ en: `${c.left} on the trail through the coffee`, es: `${c.left} en el camino del cafetal` }),
      done: { en: 'The trail is open. Lares is below. ¡Viva Puerto Rico libre!', es: 'El camino está abierto. Lares está abajo. ¡Viva Puerto Rico libre!' } },
    { id: 'town', type: 'clear', tag: 'pueblo', target: { x: 22, z: 45 },
      text: { en: 'Take the plaza of Lares', es: 'Toma la plaza de Lares' },
      sub: c => ({ en: `${c.left} Spanish soldiers and militia in town`, es: `${c.left} soldados y milicianos españoles en el pueblo` }),
      done: { en: 'Lares is taken. Now the officials: the mayor by the town hall, the merchant at his store, the tax collector south of the plaza.', es: 'Lares es nuestro. Ahora los funcionarios: el alcalde junto a la alcaldía, el comerciante en su tienda, el recaudador al sur de la plaza.' } },
    { id: 'arrest', type: 'load', count: 4, target: OFFICIALS[0],
      text: { en: 'Arrest the Spanish officials', es: 'Arresta a los funcionarios españoles' },
      sub: c => ({ en: `${c.loaded - 1}/3 under guard`, es: `${c.loaded - 1}/3 bajo custodia` }),
      done: { en: 'In front of the merchant\'s store, the rebels pile up the account books. Light them.', es: 'Frente a la tienda del comerciante, los rebeldes amontonan los libros de cuentas. Préndeles fuego.' } },
    { id: 'ledgers', type: 'hold', target: { x: 28.6, z: 46.6 }, r: 1.7, seconds: 4, press: 6, pressSound: 'burn', pressLabel: { en: 'Set fire', es: 'Prende fuego' },
      text: { en: 'Burn the store ledgers', es: 'Quema los libros de cuentas' },
      sub: c => ({ en: `The debts burn: ${Math.round(c.progress * 100)}%`, es: `Las deudas arden: ${Math.round(c.progress * 100)}%` }),
      onPress(p, api) { if (!bonfire) { bonfire = true; api.addFire([[28.6, 46.6]]); } },
      done: { en: 'The debts of a whole town go up in smoke. The priest waits at the church: carry the flag to the altar.', es: 'Las deudas de todo un pueblo se hacen humo. El cura espera en la iglesia: lleva la bandera al altar.' } },
    { id: 'altar', type: 'hold', target: { x: 22, z: 39.6 }, r: 1.3, seconds: 6,
      text: { en: 'Raise the flag on the altar', es: 'Alza la bandera en el altar' },
      sub: c => ({ en: `The Republic of Puerto Rico: ${Math.round(c.progress * 100)}%`, es: `La República de Puerto Rico: ${Math.round(c.progress * 100)}%` }),
      onBegin(api) { flagMeshes.forEach(m => { m.visible = true; }); } }
  ],

  victory: {
    caption: { en: 'Lares, the night of September 23, 1868.', es: 'Lares, la noche del 23 de septiembre de 1868.' },
    alt: { en: 'The plaza of Lares at night: torches, riders, rebels in straw hats raising machetes, and the flag of Lares flying before the church', es: 'La plaza de Lares de noche: antorchas, jinetes, rebeldes con pava alzando machetes, y la bandera de Lares ondeando frente a la iglesia' },
    title: { en: '¡VIVA PUERTO RICO LIBRE!', es: '¡VIVA PUERTO RICO LIBRE!' },
    text: {
      en: 'On the night of September 23, 1868, hundreds of rebels came down from Hacienda El Triunfo and took Lares. They arrested the Spanish officials and merchants, burned the store ledgers, declared free every enslaved man who joined them, and proclaimed the Republic of Puerto Rico, with Francisco Ramírez Medina as provisional president. The next morning they marched on San Sebastián del Pepino, armed mostly with machetes and clubs; the Spanish militia, forewarned, drove them back. In the weeks that followed the rebels were hunted through the mountains and hundreds were jailed. The Republic lasted a day. But the Grito de Lares became the first great cry for Puerto Rican independence, and since 1969 every September 23 has been the Día del Grito de Lares.',
      es: 'La noche del 23 de septiembre de 1868, cientos de rebeldes bajaron de la Hacienda El Triunfo y tomaron Lares. Arrestaron a los funcionarios y comerciantes españoles, quemaron los libros de cuentas de las tiendas, declararon libre a todo esclavizado que se les uniera, y proclamaron la República de Puerto Rico, con Francisco Ramírez Medina como presidente provisional. A la mañana siguiente marcharon sobre San Sebastián del Pepino, armados mayormente con machetes y palos; la milicia española, avisada, los rechazó. En las semanas siguientes los rebeldes fueron perseguidos por los montes y cientos fueron encarcelados. La República duró un día. Pero el Grito de Lares se convirtió en el primer gran grito por la independencia de Puerto Rico, y desde 1969 cada 23 de septiembre es el Día del Grito de Lares.'
    },
    source: { en: 'Francisco Moscoso, La Revolución Puertorriqueña de 1868; Library of Congress; Ley 86 de 1969.', es: 'Francisco Moscoso, La Revolución Puertorriqueña de 1868; Biblioteca del Congreso; Ley 86 de 1969.' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(1868);
      for (let y = 0; y < 60; y++) r(y < 30 ? '#0a1028' : '#141a34', 0, y, W2, 1);
      for (let i = 0; i < 50; i++) r('#f0ecd0', U.rnd() * W2, U.rnd() * 30, 1, 1); g.fillStyle = '#f0ecd0'; g.beginPath(); g.arc(160, 14, 5, 0, 7); g.fill();
      for (let x = 0; x < W2; x++) r('#0c1a14', x, 40 - 6 * Math.sin(x / 18) - 3 * Math.sin(x / 7), 1, 24);
      // the church with its bell gable, the town hall balcony at left with torchlight
      r('#8a8880', 70, 22, 52, 40); r('#9a9890', 84, 10, 24, 14); r('#9a9890', 92, 4, 8, 8); r('#2a1e16', 89, 42, 14, 20); g.fillStyle = '#e8a040'; g.beginPath(); g.arc(96, 30, 4, 0, 7); g.fill();
      r('#6a6258', 0, 28, 56, 34); r('#e8a040', 6, 34, 8, 10); r('#e8a040', 24, 34, 8, 10); r('#e8a040', 42, 34, 8, 10); r('#5a4a3a', 0, 46, 56, 2); for (let x = 1; x < 56; x += 3) r('#c8c0b0', x, 46, 1, 6);
      r('#6a5a48', 136, 30, 56, 32); r('#e8a040', 146, 38, 10, 12); r('#e8a040', 170, 38, 10, 12);
      r('#3a3428', 0, 62, W2, 58);
      // torches and their glow
      [[60, 60], [128, 60], [20, 84], [176, 84]].forEach(([x, y]) => { g.fillStyle = 'rgba(255,170,60,.18)'; g.beginPath(); g.arc(x, y - 8, 14, 0, 7); g.fill(); r('#4a3424', x, y - 6, 2, 14); r('#ff9a2a', x - 1, y - 10, 4, 5); });
      // the flag of Lares on its pole before the church
      r('#5a3a22', 112, 30, 2, 50); laresFlag(g, 114, 30, 34, 22);
      // rebels in straw hats, machetes raised; two riders
      for (let i = 0; i < 26; i++) { const x = 6 + i * 7.2, y = 86 + (i % 3) * 7, sh = ['#e8e0d0', '#c8a080', '#a8b8c8', '#c8bca0'][i % 4]; r(sh, x, y + 5, 6, 10); r(['#9c6a45', '#6b4226', '#d8aa84', '#4a2e1e'][i % 4], x + 1, y, 4, 5); r('#d9c47a', x - 1, y - 1, 8, 2);
        if (i % 3 === 0) { r('#b8bec4', x + 6, y - 9, 1, 10); } }
      [[38, 70], [150, 72]].forEach(([x, y]) => { r('#4a2e1a', x, y + 8, 22, 8); r('#4a2e1a', x + 18, y + 2, 6, 8); [x + 2, x + 6, x + 14, x + 18].forEach(lx => r('#3a2414', lx, y + 16, 2, 8)); r('#e8e4d8', x + 7, y - 2, 7, 10); r('#d8aa84', x + 8, y - 7, 5, 5); r('#d9c47a', x + 6, y - 8, 9, 2); });
    }
  },
  defeat: { title: { en: 'FALLEN', es: 'CAÍDO' }, text: { en: 'You fell before the flag reached the altar. Try again.', es: 'Caíste antes de que la bandera llegara al altar. Inténtalo otra vez.' } }
};
});
