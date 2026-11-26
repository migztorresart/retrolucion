/* Chapter: No están solos. Barrio Obrero, San Juan, 2025–2026.
   Since January 2025, federal immigration raids have swept Barrio Obrero, the heart of the Dominican community in
   San Juan, and neighborhoods across the island, Haitians among those targeted. The plazas emptied; people stopped
   going to work, to school, to the doctor. Puerto Rican neighbors answered with warnings, food carried door to door,
   lawyers and doctors making house calls, and vigils.
   You play a Puerto Rican neighbor. The agents are generic and masked; no officials are named. No violence: the
   community's tools are the whistle, the grocery bag, walking together, and the candle.
   The street plan is a composite around Avenida Borinquen, not a survey. */
Retro.stage('2026-barrio-obrero', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
// three raids, one after another, each in a different part of the barrio
const RAIDS = [
  { name: { en: 'the avenue by the colmado', es: 'la avenida frente al colmado' }, cx: 15, cz: 19.5, people: [[13, 21.5], [15.5, 21.4], [17.5, 17.4]], van: [[2, 19], [9.5, 19]] },
  { name: { en: 'the domino plaza', es: 'la plaza del dominó' }, cx: 30, cz: 24, people: [[28.2, 24.6], [29.8, 24.0], [31.4, 25.4]], van: [[46, 19.5], [32, 19.5]] },
  { name: { en: 'the back street to the east', es: 'la calle de atrás, al este' }, cx: 40, cz: 30.7, people: [[36, 30.4], [40.6, 31.4], [43, 30.4]], van: [[46, 30.5], [44.5, 30.5]] }
];
const WARN_TIME = 15;
const DOORS = [{ id: 'f1', x: 5.5, z: 21.5 }, { id: 'f2', x: 20.5, z: 30.4 }, { id: 'f3', x: 38.4, z: 8 }];
let bagSprites = [], faceSprites = {}, fed = new Set();
let raidI = 0, raidT = 0, raidPhase = 'idle', taken = 0, waitT = 0, civ = [], van = [], agents = [], candles = [], crowd = [], bagGlow = {};

/* ---------- facades ---------- */
// the Dominican flag: a white cross, blue upper left and lower right, red upper right and lower left, the shield at the center
function domFlag(r, x, y, w, h) {
  const cx = x + Math.floor(w / 2) - 1, cy = y + Math.floor(h / 2) - 1, cw = Math.max(1, Math.round(w / 6));
  r('#f3efe4', x, y, w, h);
  r('#1e3a8a', x, y, cx - x, cy - y); r('#c8282a', cx + cw, y, x + w - cx - cw, cy - y);
  r('#c8282a', x, cy + cw, cx - x, y + h - cy - cw); r('#1e3a8a', cx + cw, cy + cw, x + w - cx - cw, y + h - cy - cw);
  r('#3a7a3a', cx, cy, cw, cw);
}
// Barrio Obrero: small concrete houses with iron grilles on porches and windows, painted bright, flags out front
const HOUSE = ['#e8d050', '#7ac0c8', '#e88a7a', '#a8d08a', '#f0f0e8', '#c8a8e0', '#f0a850'];
function houseTex(v) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g), col = HOUSE[v % 7];
  r(col, 0, 0, 32, 32); speckle(g, 32, 32, col, 50, .06); r(shade(col, -.15), 0, 0, 32, 3);
  [3, 19].forEach(x => { r('#3a4250', x, 9, 10, 9); for (let k = x; k < x + 10; k += 2) r('#1e2228', k, 9, 1, 9); r('#1e2228', x, 13, 10, 1); });
  r('#5a4a3a', 13, 18, 6, 14); for (let k = 12; k < 20; k += 2) r('#1e2228', k, 18, 1, 14);
  if ([0, 2, 3, 5].includes(v % 7)) domFlag(r, v % 2 ? 19 : 2, 1, 11, 7);
  else if (v % 7 === 1) { r('#2f4fa8', 20, 1, 10, 4); r('#c8302a', 20, 5, 10, 3); r('#f3efe4', 24, 3, 2, 3); }   // Haitian flag: blue over red, the white panel and arms at the center
  else if (v % 7 === 4) { r('#c8372d', 2, 1, 13, 9); r('#f3efe4', 2, 3, 13, 2); r('#f3efe4', 2, 7, 13, 1); for (let k = 0; k < 7; k++) r('#5aa8e0', 2 + k, 1 + k * .65, 1, 9 - k * 1.3); r('#f3efe4', 3, 5, 2, 1); }   // Puerto Rican flag: the blue triangle at the staff, its star
  return tex(c);
}
function shopTex(name, col, showName) {
  const c = cv(64, 32), g = c.getContext('2d'), r = R(g);
  r('#e8e0c8', 0, 0, 64, 32); r(col, 0, 4, 64, 8);
  if (showName) { g.fillStyle = '#fff8e0'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; const w = g.measureText(name).width; g.fillText(name, Math.max(1, 32 - w / 2), 5.5); }
  r('#3a4250', 4, 14, 56, 18); for (let x = 4; x < 60; x += 3) r('#8a8e94', x, 14, 1, 18); r('#f0c040', 8, 18, 10, 6); r('#c8372d', 22, 20, 8, 4); r('#4ab45a', 36, 18, 8, 6);
  if (name.startsWith('COLMADO')) domFlag(R(g), 50, 15, 11, 7);
  return tex(c);
}
function schoolTex() {
  const c = cv(64, 32), g = c.getContext('2d'), r = R(g);
  r('#f0e8c8', 0, 0, 64, 32); r('#2f6f9a', 0, 0, 64, 4); g.fillStyle = '#2f6f9a'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('ESCUELA', 20, 6);
  for (let x = 4; x < 64; x += 12) { r('#3a4250', x, 13, 8, 10); r('#8ac0e0', x + 1, 14, 6, 4); }
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#8a5a39';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.child) { r(p.shirt, 11, 24, 10, 10); r('#2a3a5a', 12, 34, 3, 11); r('#2a3a5a', 17, 34, 3, 11); r(skin, 12, 16, 8, 8); r(p.hair || '#1e1812', 11, 14, 10, 3); r('#1a1a1a', 13, 19, 2, 1); r('#1a1a1a', 17, 19, 2, 1); if (p.bag) r('#c8372d', 19, 25, 4, 7); return tex(c); }
  if (p.dress) { r(p.dress, 9, 15, 14, 22); r(skin, 11, 37, 3, 8); r(skin, 18, 37, 3, 8); }
  else { r(p.pants || '#2a3a5a', 11, 30, 4, 15); r(p.pants || '#2a3a5a', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); }
  const top = p.shirt || p.dress; r(shade(top, -.2), 18, 15, 5, 16); r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  if (p.vest) { r(p.vest, 9, 16, 14, 13); }
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  r(p.hair || '#1e1812', 11, 3, 10, 4); if (p.longHair) { r(p.hair || '#1e1812', 10, 3, 2, 13); r(p.hair || '#1e1812', 20, 3, 2, 13); }
  if (p.headwrap) { r(p.headwrap, 10, 1, 12, 6); }
  if (p.mask) { r('#1a1a1e', 12, 10, 8, 5); }
  if (p.cap) { r(p.cap, 10, 2, 12, 4); r(shade(p.cap, -.3), 9, 5, 9, 1); }
  if (p.glasses) { r('#1a1a1a', 12, 8, 3, 2); r('#1a1a1a', 17, 8, 3, 2); }
  if (p.candle) { r('#f3efe4', 24, 20, 2, 6); r('#ffd860', 24, 17, 2, 3); }
  if (p.bag) { r('#e8dcc0', 22, 24, 6, 7); }
  if (p.flag === 'do') { r('#6b4a2e', 25, 0, 1, 26); r('#2f4f8a', 26, 0, 5, 3); r('#c8372d', 31, 0, 5, 3); r('#c8372d', 26, 4, 5, 3); r('#2f4f8a', 31, 4, 5, 3); r('#f3efe4', 26, 3, 10, 1); r('#f3efe4', 30, 0, 1, 7); }
  if (p.flag === 'ht') { r('#6b4a2e', 25, 0, 1, 26); r('#2f4fa8', 26, 0, 10, 3); r('#c8302a', 26, 3, 10, 4); }
  if (p.flag === 'pr') { r('#6b4a2e', 25, 0, 1, 26); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 26, 0, 10, 7); }
  return tex(c);
}
const AGENT = { shirt: '#1a1a1e', pants: '#1a1a1e', vest: '#2a2e36', mask: true, cap: '#1a1a1e', skin: '#c9a080' };

return {
  seed: 2026,
  stageLabel: { en: 'Barrio Obrero<br>2025–2026', es: 'Barrio Obrero<br>2025–2026' },
  briefing: {
    en: 'Barrio Obrero, San Juan. Immigration agents have been raiding this neighborhood, the heart of the island\'s Dominican community, and the Haitian families who live here are afraid too. You\'re a Puerto Rican neighbor. When an unmarked van turns onto a street, run there and blow your whistle so everyone outside gets inside in time. Carry groceries to families too afraid to go out. Walk Rosa to the school to bring her daughter home, keeping out of the agents\' sight. Then light the candles on Avenida Borinquen. No están solos.',
    es: 'Barrio Obrero, San Juan. Agentes de inmigración han hecho redadas en este barrio, el corazón de la comunidad dominicana de la isla, y las familias haitianas que viven aquí también tienen miedo. Tú eres un vecino puertorriqueño. Cuando una guagua sin rotular entre a una calle, corre hasta allá y sopla el pito para que todos los que están afuera entren a tiempo. Lleva compra a las familias que tienen miedo de salir. Acompaña a Rosa a la escuela a buscar a su hija, sin que los agentes las vean. Después enciende las velas en la Avenida Borinquen. No están solos.'
  },
  music: { intro: 'bombaBarrioIntro', play: 'bombaBarrio', win: 'bombaVigilia', lose: 'lament' },
  sky: { top: '#5a7ab0', horizon: '#f0c8a0', ridges: [] },
  fog: { color: '#d8c8b8', near: 10, far: 30 },
  noWeapon: true, stealth: true, stealthWithFollowers: true,
  loadMax: 3, loadOne: true, loadRadius: 1.6,
  loadSpots: [{ id: 'colmado', x: 14, z: 17.4, count: 3, when: ['food'], label: { en: 'Take a bag of groceries', es: 'Coge una bolsa de compra' } }],
  placeSpots: DOORS, placeLabel: { en: 'Leave the groceries at the door', es: 'Deja la compra en la puerta' }, placeRadius: 1.4,
  shelter: { x: 8, z: 30.8, r: 1.6 }, safeText: { en: 'Home safe.', es: 'En casa, a salvo.' },
  action: {
    cooldown: .3,
    label: api => ({ raids: { en: 'Whistle', es: 'Pito' }, vigil: { en: 'Light a candle', es: 'Encender vela' } })[api.objective] || { en: 'Whistle', es: 'Pito' }
  },

  intro: {
    name: { en: 'BARRIO OBRERO', es: 'BARRIO OBRERO' },
    alt: { en: 'An empty plaza with a domino table, iron-grilled houses around it', es: 'Una plaza vacía con una mesa de dominó, casas con rejas alrededor' },
    lines: [
      { en: 'Barrio Obrero, San Juan. 2025–2026.', es: 'Barrio Obrero, San Juan. 2025–2026.' },
      { en: 'Since January, immigration agents have been raiding the heart of the island\'s Dominican community. The domino plaza is empty. Children stay home from school.', es: 'Desde enero, agentes de inmigración han hecho redadas en el corazón de la comunidad dominicana de la isla. La plaza del dominó está vacía. Los niños se quedan sin ir a la escuela.' },
      { en: 'Their Puerto Rican neighbors decide: no one here faces this alone.', es: 'Sus vecinos puertorriqueños deciden: aquí nadie enfrenta esto solo.' }
    ],
    // an empty domino table under a streetlamp
    lum(x, y) {
      let v = .55 - y / 400;
      if (y > 70) v = .4 + ((x + y) % 9) * .01;
      if (Math.abs(y - 80) < 3 && Math.abs(x - 60) < 22) v = .75;
      if (y > 83 && y < 100 && (Math.abs(x - 42) < 2 || Math.abs(x - 78) < 2)) v = .3;
      for (let k = 0; k < 6; k++) if (Math.abs(x - 46 - k * 6) < 2 && Math.abs(y - 78) < 1) v = .95;
      if (x > 96 && x < 99 && y > 20 && y < 90) v = .2;
      if (Math.hypot(x - 97, y - 18) < 5) v = .9;
      return v;
    }
  },

  // Legend: a street, s sidewalk, p plaza, y schoolyard, T houses, C colmado, S school, E envíos shop, X edge
  map: {
    W: 48, H: 40, fill: 'T', solid: 'TCSEXPM', hidden: 'X',
    heights: { T: 1.6, C: 1.6, S: 2.0, E: 1.6, P: 2.2, M: 2.0 },
    layout(G) {
      G.rect(1, 17, 46, 21, 's'); G.rect(1, 18, 46, 20, 'a');
      [10, 24, 38].forEach(x => G.rect(x, 1, x + 1, 38, 'a'));
      G.rect(1, 11, 46, 12, 'a'); G.rect(1, 30, 46, 31, 'a');
      G.rect(26, 22, 34, 28, 'p');
      G.rect(41, 2, 46, 6, 'S'); G.rect(40, 7, 46, 10, 'y');
      G.rect(12, 13, 16, 16, 'C'); G.rect(27, 13, 31, 16, 'E');
      G.rect(13, 22, 18, 24, 'P');   // Parroquia Nuestra Señora del Carmen, facing the avenue
      G.rect(40, 13, 44, 16, 'M');   // Iglesia Metodista San Pablo, facing the avenue
      G.border('X');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x];
      if (ch === 'T') return 'T_' + (((x * 7 + y * 13 + di) >> 1) % 7);
      if (ch === 'C' || ch === 'E') return ch + '_' + (di === 1 && (x === 14 || x === 29) ? 1 : 0);
      if (ch === 'P') return di === 0 ? (x === 15 || x === 16 ? 'P_1' : 'P_2') : 'P_0';   // the front faces the avenue (north)
      if (ch === 'M') return di === 1 ? (x === 42 ? 'M_1' : 'M_2') : 'M_0';               // the front faces the avenue (south)
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'a') { r('#4a4a4e', px, py, T, T); speckle(g, T, T, '#4a4a4e', 12, .15, px, py); }
      else if (ch === 's') { r('#b8b2a8', px, py, T, T); r('#a49e94', px, py, T, 1); r('#a49e94', px, py, 1, T); }
      else if (ch === 'p') { r('#c8b8a0', px, py, T, T); if ((px / T + py / T) % 2 === 0) r('#b8a890', px + 1, py + 1, T - 2, T - 2); }
      else if (ch === 'y') { r('#9ab060', px, py, T, T); speckle(g, T, T, '#9ab060', 14, .2, px, py); }
      else r('#3a3a3e', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    for (let v = 0; v < 7; v++) T['T_' + v] = houseTex(v);
    T.C_0 = shopTex('COLMADO', '#c8372d', false); T.C_1 = shopTex('COLMADO LA ALTAGRACIA', '#c8372d', true); T.E_0 = shopTex('ENVÍOS', '#2f4f8a', false); T.E_1 = shopTex('ENVÍOS A RD · BARBERÍA', '#2f4f8a', true); T.S_0 = schoolTex(); T.X_0 = T.T_0;
    // the school: salmon stucco, red tile awnings over gray louvered windows, an arched entry (from the photographs)
    { const c = cv(64, 48), g = c.getContext('2d'), r = R(g); r('#e8a080', 0, 0, 64, 48); r('#d89070', 0, 44, 64, 4);
      [[3, 8], [36, 8]].forEach(([x, y]) => { r('#a84a34', x - 1, y - 4, 26, 4); r('#8a3a28', x - 1, y - 1, 26, 1); for (let k = 0; k < 4; k++) { r('#8a949c', x + k * 6, y + 1, 4, 12); for (let yy = y + 2; yy < y + 13; yy += 2) r('#6a747c', x + k * 6, yy, 4, 1); } });
      [[3, 28], [36, 28]].forEach(([x, y]) => { r('#c8ccd0', x - 1, y - 2, 26, 2); for (let k = 0; k < 4; k++) { r('#8a949c', x + k * 6, y, 4, 12); for (let yy = y + 1; yy < y + 12; yy += 2) r('#6a747c', x + k * 6, yy, 4, 1); } });
      T.S_0 = tex(c); }
    // Parroquia Nuestra Señora del Carmen: cream and tan, rosettes, the Virgin's niche, arched doors, an iron fence
    { const c = cv(64, 56), g = c.getContext('2d'), r = R(g); r('#e8dcc0', 0, 0, 64, 56); r('#b8a078', 0, 18, 64, 3); r('#b8a078', 0, 0, 64, 2);
      for (let k = 0; k < 5; k++) { r('#f3efe4', 2 + k * 12.4, 22, 10, 6); g.strokeStyle = '#b8a078'; g.beginPath(); g.arc(7 + k * 12.4, 25, 2, 0, 7); g.stroke(); }
      r('#f3efe4', 28, 3, 8, 13); r('#d8d0c0', 30, 6, 4, 9); r('#f8f8f8', 31, 8, 2, 6);
      [[16, 8], [44, 8]].forEach(([x, y]) => { g.fillStyle = '#d8d0c0'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.strokeStyle = '#a89878'; g.stroke(); });
      [[6, 'door'], [28, 'door'], [50, 'door']].forEach(([x]) => { r('#6a4a2e', x, 34, 8, 16); g.fillStyle = '#6a4a2e'; g.beginPath(); g.arc(x + 4, 34, 4, Math.PI, 0); g.fill(); });
      r('#1a1a1e', 0, 44, 64, 1); for (let x = 1; x < 64; x += 2) r('#1a1a1e', x, 40, 1, 12); r('#d8c8a8', 0, 52, 64, 4);
      g.fillStyle = '#6a4a2e'; g.font = 'bold 4px monospace'; g.textAlign = 'center'; g.textBaseline = 'top'; T.P_2 = tex(c);
      const c2 = cv(64, 56), g2 = c2.getContext('2d'); g2.drawImage(c, 0, 0); g2.fillStyle = '#6a4a2e'; g2.font = 'bold 4px monospace'; g2.textAlign = 'center'; g2.textBaseline = 'top'; g2.fillText('PARROQUIA NTRA. SRA.', 32, 28.5); g2.fillText('DEL CARMEN', 32, 33); T.P_1 = tex(c2); }
    { const c = cv(32, 56), g = c.getContext('2d'), r = R(g); r('#e8dcc0', 0, 0, 32, 56); r('#b8a078', 0, 18, 32, 3); r('#d8c8a8', 0, 52, 32, 4); T.P_0 = tex(c); }
    // Iglesia Metodista San Pablo: its name in a red arch over the door, a round window, red iron gates
    { const c = cv(64, 48), g = c.getContext('2d'), r = R(g); r('#e0d0b8', 0, 0, 64, 48); r('#c8b8a0', 0, 44, 64, 4);
      g.fillStyle = '#7ab0a0'; g.beginPath(); g.arc(32, 8, 4, 0, 7); g.fill(); g.strokeStyle = '#f3efe4'; g.lineWidth = 1.5; g.stroke();
      g.strokeStyle = '#b8322c'; g.lineWidth = 4; g.beginPath(); g.arc(32, 30, 13, Math.PI, 0); g.stroke();
      g.fillStyle = '#f3efe4'; g.font = 'bold 3px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('IGLESIA METODISTA SAN PABLO', 32, 18.5);
      r('#d8a040', 22, 30, 20, 4); r('#f3efe4', 22, 34, 20, 10); for (let x = 2; x < 64; x += 3) r('#c8302a', x, 36, 1, 10); r('#c8302a', 0, 36, 64, 1); r('#c8302a', 0, 41, 64, 1);
      T.M_1 = tex(c); const c2 = cv(64, 48), g2 = c2.getContext('2d'), r2 = R(g2); r2('#e0d0b8', 0, 0, 64, 48); r2('#c8b8a0', 0, 44, 64, 4); for (let x = 2; x < 64; x += 3) r2('#c8302a', x, 36, 1, 10); r2('#c8302a', 0, 36, 64, 1); r2('#7ab0c8', 28, 6, 8, 22); r2('#f3efe4', 27, 5, 10, 1); T.M_2 = tex(c2); }
    { const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#e0d0b8', 0, 0, 32, 48); r('#c8b8a0', 0, 44, 32, 4); T.M_0 = tex(c); }
    // the barber pole outside the barbershop
    { const c = cv(8, 40), g = c.getContext('2d'), r = R(g); r('#f3efe4', 1, 2, 6, 36); for (let y = 0; y < 40; y += 6) { r('#c8302a', 1, y + 2, 6, 2); r('#2f4fa8', 1, y + 4, 6, 2); } r('#c8c4bc', 0, 0, 8, 3); r('#c8c4bc', 0, 37, 8, 3); T.barberPole = tex(c); }
    // the statue in the plaza: a bronze figure in a suit
    { const c = cv(24, 48), g = c.getContext('2d'), r = R(g); r('#3a4440', 7, 14, 10, 30); r('#2e3634', 7, 14, 3, 30); r('#4a5450', 9, 4, 6, 9); r('#3a4440', 8, 3, 8, 3); r('#2e3634', 5, 15, 3, 18); r('#2e3634', 16, 15, 3, 18); r('#5a6460', 11, 15, 2, 8); T.estatua = tex(c); }
    // the four flags at the school: the U.S., Puerto Rico, the Dominican Republic, San Juan
    { const c = cv(30, 20), g = c.getContext('2d'), r = R(g); for (let k = 0; k < 7; k++) r(k % 2 ? '#f3efe4' : '#b8322c', 0, k * 20 / 7, 30, 20 / 7 + .5); r('#2f3f6a', 0, 0, 13, 11); T.flagUS = tex(c); }
    T.flagPR = tex(U.flagCanvas());
    { const c = cv(30, 20), g = c.getContext('2d'), r = R(g); domFlag(r, 0, 0, 30, 20); T.flagDO = tex(c); }
    { const c = cv(30, 20), g = c.getContext('2d'), r = R(g); r('#f3efe4', 0, 0, 30, 20); r('#d8a020', 12, 3, 6, 3); r('#2f5fb8', 11, 6, 8, 9); r('#f3efe4', 13, 9, 4, 3); r('#d8a020', 11, 15, 8, 2); T.flagSJ = tex(c); }
    T.agent = personTex(AGENT);
    const looks = [{ shirt: '#f3efe4', skin: '#6b4226' }, { dress: '#e0733c', longHair: true, skin: '#8a5a39' }, { shirt: '#2f6f5a', skin: '#5a3a24' },
      { dress: '#3d9ad6', longHair: true, skin: '#c9926a' }, { shirt: '#e8c24a', skin: '#8a5a39' }, { shirt: '#c8372d', skin: '#6b4226', cap: '#2a2a2e' },
      { dress: '#7a4a8a', headwrap: '#e8c24a', skin: '#4a2e1e' }, { shirt: '#5a6a8a', skin: '#c48a5e' }];
    looks.forEach((p, i) => { T['civ' + i] = personTex(p); });
    const vigil = [{ shirt: '#f3efe4', candle: true, flag: 'do' }, { dress: '#e0733c', longHair: true, candle: true, flag: 'do' }, { shirt: '#c8372d', candle: true, flag: 'pr', skin: '#c48a5e' },
      { dress: '#3d9ad6', longHair: true, candle: true, skin: '#4a2e1e', headwrap: '#c8302a' }, { shirt: '#2f6f5a', candle: true, flag: 'ht', skin: '#4a2e1e' }, { shirt: '#e8c24a', candle: true, flag: 'do' }];
    vigil.forEach((p, i) => { T['vig' + i] = personTex(p); });
    // the domino table in the empty plaza
    { const c = cv(32, 16), g = c.getContext('2d'), r = R(g); r('#2f6f5a', 2, 2, 28, 6); r('#5a4430', 4, 8, 2, 8); r('#5a4430', 26, 8, 2, 8); for (let k = 0; k < 6; k++) { r('#f3efe4', 6 + k * 3.5, 3, 3, 2); r('#1a1a1a', 7 + k * 3.5, 3.5, 1, 1); } T.domino = tex(c); }
    { const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#5a4430', 15, 18, 3, 30); for (let i = 0; i < 60; i++) { g.fillStyle = ['#3d6a2a', '#4f7f35', '#2f5a24'][i % 3]; g.beginPath(); g.arc(16 + (rnd() - .5) * 24, 12 + (rnd() - .5) * 16, 2 + rnd() * 3, 0, 7); g.fill(); } T.tree = tex(c); }
    // bags of groceries: a paper bag with bread and plátanos, a plastic bag with a gallon of milk
    { const c = cv(24, 24), g = c.getContext('2d'), r = R(g); r('#c8a070', 3, 8, 12, 16); r('#a8804a', 3, 8, 12, 2); r('#e8c070', 5, 3, 3, 7); r('#5a8a2a', 9, 2, 2, 8); r('#6a9a32', 11, 3, 2, 7);
      r('rgba(240,240,250,.85)', 13, 11, 10, 13); r('#f3f3f3', 15, 13, 5, 9); r('#3d9ad6', 15, 15, 5, 2); T.bolsa = tex(c); }
    // a neighbor looking out through the window grille, waiting
    const face = (skin, hair) => { const c = cv(24, 20), g = c.getContext('2d'), r = R(g); r('#1a1e24', 0, 0, 24, 20); r(skin, 8, 5, 8, 10); r(hair, 7, 3, 10, 4); r('#1a1a1a', 9, 8, 2, 1); r('#1a1a1a', 13, 8, 2, 1); r('#ffd880', 2, 14, 4, 4);
      for (let y = 1; y < 20; y += 3) r('#8a8e94', 0, y, 24, 1); r('#c8c4bc', 0, 0, 24, 1); r('#c8c4bc', 0, 19, 24, 1); r('#c8c4bc', 0, 0, 1, 20); r('#c8c4bc', 23, 0, 1, 20); return tex(c); };
    T.cara0 = face('#8a5a39', '#1e1812'); T.cara1 = face('#5a3a24', '#c9c2b8'); T.cara2 = face('#6b4226', '#1e1812');
    return T;
  },
  decor: [
    { tex: 'domino', x: 29.8, z: 25.2, w: 1.4, h: .7 }, { tex: 'domino', x: 32.2, z: 26.8, w: 1.4, h: .7 },
    ...[[26.6, 22.6], [34, 22.6], [26.6, 28], [34, 28]].map(([x, z]) => ({ tex: 'tree', x, z, w: 1.5, h: 2.4 }))
  ],

  setup(api) {
    // the Carmen bell tower and its cross; the Methodist tower
    api.P3.box({ x: 15.9, z: 22.5, y: 2.2, w: 1.1, h: .9, d: 1.0, color: '#e8dcc0' }); api.P3.box({ x: 15.9, z: 22.5, y: 3.1, w: 1.25, h: .12, d: 1.15, color: '#b8a078' });
    api.P3.box({ x: 15.9, z: 22.5, y: 3.22, w: .06, h: .55, d: .06, color: '#c8c8c8' }); api.P3.box({ x: 15.9, z: 22.5, y: 3.55, w: .3, h: .06, d: .06, color: '#c8c8c8' });
    api.P3.box({ x: 41.5, z: 16.4, y: 2.0, w: 1.0, h: 1.0, d: 1.0, color: '#e0d0b8' }); api.P3.box({ x: 41.5, z: 16.4, y: 3.0, w: 1.1, h: .12, d: 1.1, color: '#a84a34' });
    // four flagpoles in the school yard
    [['flagUS', 41.4], ['flagPR', 42.6], ['flagDO', 43.8], ['flagSJ', 45.0]].forEach(([tx, x]) => { api.P3.box({ x, z: 9.4, w: .05, h: 2.6, d: .05, color: '#c8ccd0' }); api.makeSprite(api.wallTex(tx), .78, .52, x + .4, 9.4, 2.3); });
    // the barber pole by the barbershop, and the statue on its white pedestal in the plaza
    api.makeSprite(api.wallTex('barberPole'), .16, .8, 31.7, 17.1, .9);
    api.P3.box({ x: 27.6, z: 23.4, w: .7, h: .9, d: .7, color: '#e8e4dc' }); api.makeSprite(api.wallTex('estatua'), .62, 1.25, 27.6, 23.4, 1.52);
    bagSprites = [13.4, 14, 14.6].map(x => api.makeSprite(api.wallTex('bolsa'), .45, .45, x, 17.05));
    // each face sits at a window on the front wall of its family's house
    // [x, z, turn]: the wall's surface, and which way it faces the street
    const WIN = { f1: [5.5, 21.985, Math.PI], f2: [20.5, 30.015, 0], f3: [38.015, 8, Math.PI / 2] };
    DOORS.forEach((d, i) => { const [wx, wz, ry] = WIN[d.id];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .52), new THREE.MeshBasicMaterial({ map: api.wallTex('cara' + i) }));
      m.position.set(wx, 1.0, wz); m.rotation.y = ry; m.visible = false; api.scene.add(m); faceSprites[d.id] = m; });
    const { P3 } = api;
    // the unmarked van: white, dark windows, no lettering
    van = [P3.box({ x: -10, z: 0, y: .12, w: 2.1, h: .9, d: .95, color: '#e8e8e4' }), P3.box({ x: -10, z: 0, y: .55, w: .6, h: .35, d: .96, color: '#1e2228' }),
           P3.box({ x: -10, z: 0, y: .4, w: 1.3, h: .25, d: .97, color: '#1e2228' })];
    van.offs = [0, .7, -.2]; van.forEach(m => { m.visible = false; });
    // streetlamps along the avenue
    for (let x = 4; x < 46; x += 7) { P3.box({ x, z: 17.2, w: .07, h: 2.0, d: .07, color: '#5a5a60' }); P3.box({ x, z: 17.5, y: 2.0, w: .24, h: .08, d: .5, color: '#5a5a60' }); }
    // cars parked along the back street
    [[16, 31.5, '#c8372d'], [30, 31.4, '#3a5a8a'], [33, 18.2, '#e8e0d0']].forEach(([x, z, c]) => { P3.box({ x, z, y: .08, w: 1.7, h: .32, d: .78, color: c }); P3.box({ x, z, y: .4, w: 1.0, h: .22, d: .7, color: '#6a7a8a' }); });
  },
  reset(api) {
    fed.clear(); bagSprites.forEach(b => { b.visible = true; });
    raidI = 0; raidT = 0; raidPhase = 'idle'; taken = 0; waitT = 4;
    api.setStealth(false);
    civ.forEach(c => c.s.visible = false); civ = [];
    agents.forEach(s => { s.visible = false; }); van.forEach(m => { m.visible = false; });
    candles.forEach(m => { m.visible = false; }); crowd.forEach(s => { s.visible = false; });
  },
  // the whistle and the candles
  onAction(api, o) {
    if (!o) return false;
    if (o.id === 'raids') {
      api.whistle();
      if (raidPhase === 'warning') {
        const rd = RAIDS[raidI], near = Math.hypot(api.px - rd.cx, api.pz - rd.cz) < 7;
        if (near) { civ.forEach(c => { if (!c.safe) { c.safe = true; c.run = 1; } }); api.say({ en: 'They heard you! Everyone inside!', es: '¡Te oyeron! ¡Todo el mundo pa\' dentro!' }); }
        else api.say({ en: 'Too far: they can\'t hear you. Get closer!', es: 'Muy lejos: no te oyen. ¡Acércate!' });
      }
      return true;
    }
    return false;
  },
  onLoad(l, api) { const b = bagSprites.find(s => s.visible); if (b) b.visible = false; },
  onPlace(d, api) {
    fed.add(d.id); if (faceSprites[d.id]) faceSprites[d.id].visible = false;
    const said = { f1: { en: 'You knock twice. A door opens a crack: "¡Ay, gracias, vecino! Que Dios me lo bendiga."', es: 'Tocas dos veces. La puerta se abre un poquito: "¡Ay, gracias, vecino! Que Dios me lo bendiga."' },
      f2: { en: 'A girl takes the bag through the grille: "Mèsi anpil, vwazen." Thank you, neighbor.', es: 'Una nena coge la bolsa por la reja: "Mèsi anpil, vwazen." Gracias, vecino.' },
      f3: { en: 'An old man in a Licey cap: "Usted es un ángel. A mí nadie me había traído na\'."', es: 'Un viejo con gorra del Licey: "Usted es un ángel. A mí nadie me había traído na\'."' } };
    api.say(said[d.id] || said.f1);
  },
  onTick(dt, api) {
    DOORS.forEach(d => { if (faceSprites[d.id]) faceSprites[d.id].visible = api.objective === 'food' && !fed.has(d.id); });
    if (api.objective !== 'raids') return;
    if (raidPhase === 'idle') {
      waitT -= dt; if (waitT > 0) return;
      // a van turns onto the street: the neighbors outside have a few seconds
      const rd = RAIDS[raidI]; raidPhase = 'warning'; raidT = WARN_TIME;
      civ = rd.people.map(([x, z], i) => ({ s: api.makeSprite(api.wallTex('civ' + ((raidI * 3 + i) % 8)), .7, 1.05, x, z), x, z, safe: false, run: 0 }));
      van.t = 0; van.from = rd.van[0]; van.to = rd.van[1]; van.forEach(m => { m.visible = true; });
      api.notice({ en: `An unmarked van just turned onto ${rd.name.en}! Run there and blow the whistle!`, es: `¡Una guagua sin rotular acaba de entrar a ${rd.name.es}! ¡Corre y sopla el pito!` });
    }
    if (van.from) { van.t = Math.min(1, (van.t || 0) + dt / (WARN_TIME * .8)); const x = van.from[0] + (van.to[0] - van.from[0]) * van.t, z = van.from[1] + (van.to[1] - van.from[1]) * van.t; van.forEach((m, i) => { m.position.x = x + van.offs[i]; m.position.z = z; }); }
    // neighbors who heard the whistle hurry to their doors
    civ.forEach(c => { if (c.run && c.s.visible) { c.run += dt; c.s.position.y = .52 + Math.abs(Math.sin(c.run * 12)) * .06; if (c.run > 1.6) c.s.visible = false; } });
    if (raidPhase === 'warning') {
      raidT -= dt;
      if (civ.every(c => c.safe) && raidT > 0) { raidT = Math.min(raidT, 2.5); }
      if (raidT <= 0) {
        raidPhase = 'agents';
        const left = civ.filter(c => !c.safe); taken += left.length; left.forEach(c => { c.s.visible = false; });
        const [vx, vz] = van.to; if (!agents.length) for (let k = 0; k < 3; k++) agents.push(api.makeSprite(api.wallTex('agent'), .7, 1.05, 0, 0));
        agents.forEach((s, k) => { s.position.set(vx - .8 + k * .8, .52, vz + 1.0); s.visible = true; });
        if (left.length) api.notice({ en: `The agents took ${left.length} of your neighbors.`, es: `Los agentes se llevaron a ${left.length} de tus vecinos.` });
        else api.say({ en: 'The agents find an empty street. They leave with no one.', es: 'Los agentes encuentran la calle vacía. Se van sin nadie.' });
        raidT = 4;
        if (taken >= 4) api.fail('taken');
      }
    } else if (raidPhase === 'agents') {
      raidT -= dt;
      if (raidT <= 0) {
        agents.forEach(s => { s.visible = false; }); van.forEach(m => { m.visible = false; }); van.from = null;
        raidI++; raidPhase = 'idle'; waitT = 5;
        if (raidI >= RAIDS.length) api.complete();
      }
    }
  },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0, o = api.objective, n = api.carry;
    if (o === 'food' && n > 0) {
      for (let i = 0; i < n; i++) { const x = 28 + i * 18 + ox, y = 40 - i * 3 + oy; r('#e8dcc0', x, y, 16, 22); r('#c9b890', x, y, 16, 3); r('#4ab45a', x + 2, y - 4, 3, 5); r('#f0c040', x + 7, y - 3, 5, 4); r('#c8372d', x + 12, y - 2, 3, 3); }
      r('#b07b52', 22 + ox, 54 + oy, 12, 10); r('#b07b52', 74 + ox, 54 + oy, 12, 10);
    } else if (o === 'vigil') {
      const k = kick * 10 | 0; r('#f3efe4', 46 + ox, 30 + oy - k, 6, 30); r('#ffd860', 46 + ox, 20 + oy - k, 6, 10); r('#fff8c0', 48 + ox, 22 + oy - k, 2, 5); r('#b07b52', 40 + ox, 46 + oy - k, 18, 12);
    } else {
      // the whistle on its cord, raised to the lips with each blast
      const k = kick * 16 | 0; r('#c9a46a', 52 + ox, 40 + oy - k, 1, 30); r('#d8d8dc', 46 + ox, 30 + oy - k, 14, 8); r('#9a9aa0', 46 + ox, 34 + oy - k, 14, 1); r('#1a1a1e', 56 + ox, 32 + oy - k, 3, 3); r('#b07b52', 44 + ox, 38 + oy - k, 16, 12);
    }
  },
  hudRight: c => api.objective === 'raids' ? { label: { en: 'Taken', es: 'Detenidos' }, value: `${taken}` } : api.objective === 'food' ? { label: { en: 'Groceries', es: 'Compra' }, value: `${c.placed}/3` } : { label: { en: 'Together', es: 'Juntos' }, value: `${c.saved}/2` },

  enemyTypes: { agent: { watch: true, draw: f => api.wallTex('agent') } },
  start: { x: 24.5, z: 19, yaw: Math.PI / 2, ammo: 0 },
  enemies: [
    [20, 19, 'agent', null, [[18.5, 19], [33, 19]]],
    [38, 15, 'agent', null, [[38.5, 13.5], [38.5, 27]]],
    [17, 11, 'agent', null, [[14, 11.5], [34, 11.5]]]
  ],
  pickups: [],

  rescue: [
    { id: 'rosa', x: 30.5, z: 26.8, when: ['escort'], name: { en: 'Rosa', es: 'Rosa' }, draw: () => personTex({ dress: '#e0733c', longHair: true, skin: '#8a5a39' }),
      joinLine: { en: 'I came from San Pedro de Macorís twelve years ago. Yamilet was born here; she\'s boricua. She gets out at three, and I haven\'t dared to go for her in a week. You\'ll walk with me? Ay, gracias, mi amor.', es: 'Yo vine de San Pedro de Macorís hace doce años. Yamilet nació aquí; es boricua. Sale a las tres, y hace una semana que no me atrevo a ir a buscarla. ¿Tú vienes conmigo? Ay, gracias, mi amor.' } },
    { id: 'yamilet', x: 43.5, z: 9, when: ['escort'], name: { en: 'Yamilet', es: 'Yamilet' }, draw: () => personTex({ child: true, shirt: '#3d9ad6', bag: true, skin: '#8a5a39' }),
      joinLine: { en: '¡Mami! You came!', es: '¡Mami! ¡Viniste!' } }
  ],

  npcs: [
    { id: 'domino', x: 31.6, z: 23.4, name: { en: 'Don Ramón', es: 'Don Ramón' }, draw: () => personTex({ shirt: '#f3efe4', pants: '#5a4a3a', hair: '#c9c2b8', skin: '#6b4226' }),
      lines: [
        { en: 'Forty years I\'ve played dominoes in this plaza. Look at it now. Nobody comes.', es: 'Cuarenta años jugando dominó en esta plaza. Mírala ahora. No viene nadie.' },
        { en: 'I built half the houses on this street with my hands. My grandchildren are Puerto Rican. And now they treat us like criminals.', es: 'Yo levanté la mitad de las casas de esta calle con mis manos. Mis nietos son puertorriqueños. Y ahora nos tratan como criminales.' }
      ],
      card: {
        title: { en: 'Barrio Obrero', es: 'Barrio Obrero' },
        text: {
          en: 'For decades Dominicans have crossed to Puerto Rico and built lives here as construction workers, domestic workers, cooks, teachers, and lawyers; they are the island\'s largest immigrant community, more than 100,000 people. Barrio Obrero in San Juan is its heart. When the raids began in January 2025, about 500 Dominicans were arrested there in the first months alone; by ICE\'s own figures, fewer than 80 of the first 500 had criminal records. The domino tables in the plaza went quiet.',
          es: 'Por décadas los dominicanos han cruzado a Puerto Rico y han hecho su vida aquí como obreros de la construcción, empleadas domésticas, cocineros, maestros y abogados; son la comunidad inmigrante más grande de la isla, más de 100,000 personas. Barrio Obrero, en San Juan, es su corazón. Cuando empezaron las redadas en enero de 2025, unos 500 dominicanos fueron arrestados allí en los primeros meses; según las propias cifras de ICE, menos de 80 de los primeros 500 tenían antecedentes penales. Las mesas de dominó de la plaza se quedaron en silencio.'
        },
        source: { en: 'NPR (June 2025); NBC News (2025).', es: 'NPR (junio de 2025); NBC News (2025).' }
      } },
    { id: 'altagracia', x: 14.2, z: 17.4, name: { en: 'Doña Altagracia, at the colmado', es: 'Doña Altagracia, en el colmado' }, draw: () => personTex({ dress: '#c8372d', longHair: true, skin: '#8a5a39', bag: false, glasses: true }),
      lines: [
        { en: '¡Ay, mi\'jo, entra! Twenty years I\'ve had this colmado. Saturday nights this avenue was full: merengue on every corner, the barbershops open till midnight.', es: '¡Ay, mi\'jo, entra! Veinte años tengo con este colmado. Los sábados en la noche esta avenida estaba llena: merengue en cada esquina, las barberías abiertas hasta la medianoche.' },
        { en: 'Now? The people are afraid to come buy a salami. They send the children with a list, or nobody comes.', es: '¿Ahora? La gente tiene miedo de venir a comprar un salami. Mandan a los muchachos con una lista, o no viene nadie.' },
        { en: 'Take what the families need. Pay me when you can. Aquí nos ayudamos.', es: 'Llévate lo que necesiten las familias. Me pagas cuando puedas. Aquí nos ayudamos.' }
      ],
      card: {
        title: { en: 'Avenida Borinquen', es: 'La Avenida Borinquen' },
        text: {
          en: 'Over decades, Dominican families made Barrio Obrero and Avenida Borinquen the heart of Dominican life in Puerto Rico: colmados, barbershops, restaurants, beauty salons, and envío shops sending money home to the Dominican Republic. When the raids began in 2025, business owners reported their customers disappearing as people stayed home out of fear, and the plazas where neighbors had gathered for years went quiet.',
          es: 'Con los años, las familias dominicanas hicieron de Barrio Obrero y la Avenida Borinquen el corazón de la vida dominicana en Puerto Rico: colmados, barberías, restaurantes, salones de belleza y casas de envío que mandan dinero a la República Dominicana. Cuando empezaron las redadas en 2025, los dueños de negocios contaron cómo sus clientes desaparecían porque la gente se quedaba en casa por miedo, y las plazas donde los vecinos se reunían por años se quedaron calladas.'
        },
        source: { en: 'NPR (June 2025); NBC News (2025).', es: 'NPR (junio de 2025); NBC News (2025).' }
      } },
    { id: 'marie', x: 10.6, z: 25, name: { en: 'Marie', es: 'Marie' }, draw: () => personTex({ dress: '#2f4fa8', headwrap: '#e8c24a', skin: '#4a2e1e' }),
      lines: [
        { en: 'Bonjou, vwazen. Good morning, neighbor. I carry food to the Haitian families. They are afraid to open the door.', es: 'Bonjou, vwazen. Buenos días, vecino. Yo les llevo comida a las familias haitianas. Tienen miedo de abrir la puerta.' },
        { en: 'We crossed the sea in a yola to get here. Now some of them have not seen the sun in weeks. Mèsi, for helping.', es: 'Cruzamos el mar en una yola para llegar aquí. Ahora algunos llevan semanas sin ver el sol. Mèsi, por ayudar.' }
      ],
      card: {
        title: { en: 'Across the Mona Passage', es: 'Por el Canal de la Mona' },
        text: {
          en: 'Most Dominican migrants reach Puerto Rico by crossing the Mona Passage in small boats called yolas, risking their lives, and more and more Haitians are making the same crossing. When the raids came, a spokesman for the island\'s Haitian community spent days carrying food from house to house, because families were too afraid to go out. Priests and Haitian community leaders brought their testimony to Puerto Rico\'s representative in Congress.',
          es: 'La mayoría de los migrantes dominicanos llegan a Puerto Rico cruzando el Canal de la Mona en botes pequeños llamados yolas, arriesgando su vida, y cada vez más haitianos hacen la misma travesía. Cuando llegaron las redadas, un portavoz de la comunidad haitiana de la isla pasó días llevando comida de casa en casa, porque las familias tenían miedo de salir. Sacerdotes y líderes de la comunidad haitiana llevaron sus testimonios al representante de Puerto Rico en el Congreso.'
        },
        source: { en: 'EFE (2025, 2026); Congressional Record (February 2025).', es: 'EFE (2025, 2026); Congressional Record (febrero de 2025).' }
      } },
    { id: 'abogada', x: 22.6, z: 17.4, name: { en: 'Volunteer lawyer', es: 'Abogada voluntaria' }, draw: () => personTex({ shirt: '#3a3a5a', pants: '#2a2a2e', longHair: true, glasses: true, skin: '#c48a5e' }),
      lines: [
        { en: 'We\'re going house to house with lawyers and doctors. People are skipping their checkups out of fear.', es: 'Estamos yendo casa por casa con abogados y médicos. La gente está dejando de ir al médico por miedo.' },
        { en: 'Tell everyone: you have the right to stay silent. And you don\'t have to open your door unless they show a warrant signed by a judge.', es: 'Díselo a todo el mundo: tienes derecho a quedarte callado. Y no tienes que abrir la puerta a menos que te enseñen una orden firmada por un juez.' }
      ],
      card: {
        title: { en: 'Know your rights', es: 'Conoce tus derechos' },
        text: {
          en: 'Everyone in the United States, citizen or not, has rights under the Constitution: the right to remain silent, and the right not to open the door to agents unless they show a warrant signed by a judge; an immigration agency\'s own administrative warrant does not authorize entering a home. In Puerto Rico, the ACLU organized an alliance of lawyers and medical workers who began visiting patients at home, since so many were afraid to leave the house for care.',
          es: 'Toda persona en Estados Unidos, ciudadana o no, tiene derechos bajo la Constitución: el derecho a guardar silencio, y el derecho a no abrirles la puerta a los agentes a menos que muestren una orden firmada por un juez; una orden administrativa de la propia agencia de inmigración no autoriza a entrar a una casa. En Puerto Rico, la ACLU organizó una alianza de abogados y personal médico que comenzó a visitar pacientes en sus casas, porque muchos tenían miedo de salir a buscar atención.'
        },
        source: { en: 'ACLU; NPR (June 2025).', es: 'ACLU; NPR (junio de 2025).' }
      } }
  ],

  objectives: [
    { id: 'raids', type: 'custom', target: { x: 24.5, z: 19 },
      how: { en: 'When a warning says a van is coming, run there fast and press "Whistle" near the neighbors outside, so they go in.', es: 'Cuando el aviso diga que viene una guagua, corre rápido y oprime "Pito" cerca de los vecinos que están afuera, para que entren.' },
      text: { en: 'Listen for the vans; whistle the neighbors inside', es: 'Pendiente a las guaguas; avisa a los vecinos con el pito' },
      sub: c => raidPhase === 'warning' ? { en: `Van at ${RAIDS[raidI].name.en}: ${Math.max(0, Math.ceil(raidT))}s`, es: `Guagua en ${RAIDS[raidI].name.es}: ${Math.max(0, Math.ceil(raidT))}s` } : { en: `Raid ${Math.min(raidI + 1, 3)} of 3. Stay ready.`, es: `Redada ${Math.min(raidI + 1, 3)} de 3. Mantente listo.` },
      done: { en: 'The vans are gone for now. Some families haven\'t left the house in weeks: carry groceries from the colmado to their doors.', es: 'Las guaguas se fueron por ahora. Hay familias que llevan semanas sin salir: llévales compra del colmado hasta la puerta.' } },
    { id: 'food', type: 'place', count: 3, target: DOORS[0],
      text: { en: 'Carry groceries to three families', es: 'Lleva compra a tres familias' },
      sub: c => ({ en: `${c.placed}/3 delivered, ${c.carry} in your arms. The colmado is on the avenue.`, es: `${c.placed}/3 entregadas, ${c.carry} en tus brazos. El colmado está en la avenida.` }),
      done: { en: 'Rosa is waiting by the domino plaza. She hasn\'t dared to pick up her daughter from school in a week. Walk with her, and stay out of the agents\' sight.', es: 'Rosa está esperando en la plaza del dominó. Hace una semana que no se atreve a buscar a su hija a la escuela. Camina con ella, y que los agentes no las vean.' },
      onDone(api) { api.setStealth(true); } },
    { id: 'escort', type: 'rescue', count: 2, target: { x: 8, z: 30.8 },
      text: { en: 'Walk Rosa to the school and bring them both home', es: 'Acompaña a Rosa a la escuela y tráelas a las dos a casa' },
      sub: c => ({ en: `${c.following ? 'Walking together' : 'Find Rosa at the plaza, then Yamilet at the school'}. Home is on the back street, west.`, es: `${c.following ? 'Caminando juntos' : 'Busca a Rosa en la plaza, y a Yamilet en la escuela'}. La casa está en la calle de atrás, al oeste.` }),
      done: { en: 'Home safe. That night, the neighborhood gathers on Avenida Borinquen.', es: 'En casa, a salvo. Esa noche, el barrio se reúne en la Avenida Borinquen.' },
      onDone(api) { api.setStealth(false); } },
    { id: 'vigil', type: 'hold', target: { x: 24.5, z: 19 }, r: 2.6, seconds: 6, press: 16, pressSound: 'chant',
      text: { en: 'Light the candles on Avenida Borinquen', es: 'Enciende las velas en la Avenida Borinquen' },
      sub: c => ({ en: '"¡No están solos!"', es: '"¡No están solos!"' }),
      onPress(p, api) {
        const { P3 } = api;
        if (!candles.length) for (let k = 0; k < 16; k++) { const x = 20 + (k % 8) * 1.2, z = 18.4 + Math.floor(k / 8) * 1.4; candles.push(P3.box({ x, z, w: .07, h: .18, d: .07, color: '#f3efe4' }), P3.box({ x, z, y: .18, w: .05, h: .07, d: .05, color: '#ffd860' })); }
        candles.forEach((m, i) => { m.visible = i < Math.round(p * candles.length); });
        if (!crowd.length) [[19.5, 17.5], [21, 17.4], [22.5, 17.5], [26.5, 17.4], [28, 17.5], [29.5, 17.4], [19.5, 21.4], [21, 21.5], [23, 21.4], [28, 21.4], [29.5, 21.5], [31, 21.4]]
          .forEach(([x, z], i) => { const s = api.makeSprite(api.wallTex('vig' + (i % 6)), .7, 1.05, x, z); s.visible = false; crowd.push(s); });
        crowd.forEach((s, i) => { s.visible = i < Math.round(p * crowd.length); });
        if (Math.round(p * 16) % 5 === 2) api.say({ en: '¡No están solos! ¡El silencio no es opción!', es: '¡No están solos! ¡El silencio no es opción!' });
      } }
  ],

  victory: {
    caption: { en: 'Avenida Borinquen, Barrio Obrero.', es: 'Avenida Borinquen, Barrio Obrero.' },
    alt: { en: 'A candlelight vigil at night on Avenida Borinquen, Puerto Rican, Dominican, and Haitian flags together', es: 'Una vigilia con velas de noche en la Avenida Borinquen, banderas de Puerto Rico, República Dominicana y Haití juntas' },
    title: { en: 'NO ESTÁN SOLOS', es: 'NO ESTÁN SOLOS' },
    text: {
      en: 'Since January 2025, immigration raids have swept Barrio Obrero and communities across Puerto Rico, from San Juan to Cabo Rojo and Aguadilla. One count found 1,079 arrests on the island between January 2025 and July 2026. Plazas emptied; children stayed home from school; the sick stayed away from doctors. Puerto Ricans answered: neighbors carried food door to door, lawyers and doctors made house calls, and in November 2026 the community gathered for a vigil on Avenida Borinquen under the words "El silencio no es opción." Members of Congress from New York and Puerto Rico came to San Juan to demand that ICE leave the island. Puerto Ricans, who know what it is to be treated as strangers in someone else\'s country, stood with their neighbors.',
      es: 'Desde enero de 2025, las redadas migratorias han barrido Barrio Obrero y comunidades por todo Puerto Rico, de San Juan a Cabo Rojo y Aguadilla. Un conteo halló 1,079 arrestos en la isla entre enero de 2025 y julio de 2026. Las plazas se vaciaron; los niños se quedaron sin ir a la escuela; los enfermos dejaron de ir al médico. Los puertorriqueños respondieron: los vecinos llevaron comida de puerta en puerta, abogados y médicos hicieron visitas a las casas, y en noviembre de 2026 la comunidad se reunió en vigilia en la Avenida Borinquen bajo las palabras "El silencio no es opción". Congresistas de Nueva York y de Puerto Rico vinieron a San Juan a exigir que ICE salga de la isla. Los puertorriqueños, que saben lo que es ser tratados como extraños en el país de otro, se pararon junto a sus vecinos.'
    },
    source: { en: 'NPR (June 2025); EFE (2025–2026); El Nuevo Día (November 2026); Deportation Data Project.', es: 'NPR (junio de 2025); EFE (2025–2026); El Nuevo Día (noviembre de 2026); Deportation Data Project.' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(2025);
      ['#0e1430', '#1a2248', '#2a2a50', '#3a3058'].forEach((c, i) => r(c, 0, i * 12, W2, 12));
      // houses with iron grilles along the avenue, a lamp glowing
      [['#e8d050', 0], ['#7ac0c8', 36], ['#e88a7a', 120], ['#a8d08a', 156]].forEach(([c, x]) => { r(shade(c, -.45), x, 30, 36, 40); for (let k = x + 4; k < x + 32; k += 3) r('#141822', k, 42, 1, 14); r('#ffe9a0', x + 6, 44, 8, 8); });
      r('#5a5a60', 96, 20, 2, 50); r('#ffe9a0', 92, 18, 10, 4);
      r('#2a2a2e', 0, 70, W2, 50);
      // the vigil: candles in rows on the street, people holding them, three flags together
      for (let i = 0; i < 40; i++) { const x = 8 + (i % 20) * 9, y = 96 + Math.floor(i / 20) * 10; r('#f3efe4', x, y, 2, 5); r('#ffd860', x, y - 3, 2, 3); g.fillStyle = 'rgba(255,216,96,.18)'; g.beginPath(); g.arc(x + 1, y - 1, 6, 0, 7); g.fill(); }
      for (let i = 0; i < 26; i++) { const x = 4 + i * 7.3, y = 74 + (i % 3) * 3, c = ['#f3efe4', '#e0733c', '#3d9ad6', '#c8372d', '#2f6f5a', '#e8c24a'][i % 6]; r(c, x, y + 4, 5, 9); r(['#6b4226', '#8a5a39', '#c48a5e', '#4a2e1e'][i % 4], x + 1, y, 3, 4); r('#ffd860', x + 4, y + 2, 1, 2); }
      [[30, 'pr'], [92, 'do'], [150, 'ht']].forEach(([x, f]) => { r('#6b4a2e', x, 50, 1, 28);
        if (f === 'pr') g.drawImage(U.flagCanvas(), 0, 0, 30, 20, x + 1, 50, 18, 12);
        if (f === 'do') { r('#2f4f8a', x + 1, 50, 8, 5); r('#c8372d', x + 10, 50, 8, 5); r('#c8372d', x + 1, 56, 8, 6); r('#2f4f8a', x + 10, 56, 8, 6); r('#f3efe4', x + 1, 55, 17, 1); r('#f3efe4', x + 9, 50, 1, 12); }
        if (f === 'ht') { r('#2f4fa8', x + 1, 50, 18, 6); r('#c8302a', x + 1, 56, 18, 6); } });
    }
  },
  defeat: { title: { en: 'STOPPED', es: 'DETENIDO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } },
  caught: {
    title: { en: 'SEEN', es: 'LAS VIERON' },
    text: { en: 'Agents spotted Rosa on the way and stopped her. Stay out of their sight: wait for them to turn, take the back streets.', es: 'Los agentes vieron a Rosa en el camino y la detuvieron. Que no te vean: espera a que se volteen, y coge las calles de atrás.' }
  },
  defeats: {
    taken: {
      title: { en: 'TAKEN', es: 'SE LOS LLEVARON' },
      text: { en: 'The agents took too many of your neighbors. When a van turns onto a street, run, and blow the whistle before it gets there.', es: 'Los agentes se llevaron a demasiados de tus vecinos. Cuando una guagua entre a una calle, corre y sopla el pito antes de que llegue.' }
    }
  }
};
});
