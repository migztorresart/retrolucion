/* Chapter: Verano boricua. July 2019.
   On July 13, 2019, the Centro de Periodismo Investigativo published 889 pages of a Telegram chat between Governor
   Ricardo Rosselló and his inner circle, full of misogynist and homophobic insults and jokes about the dead of
   Hurricane María. For twelve days the island filled the streets: cacerolazos at La Fortaleza, the chat read aloud at
   the Capitol, a silent march for María's dead, the black flag everywhere, more than half a million people on the
   Expreso Las Américas on July 22, and perreo combativo on the steps of the Cathedral on July 24, the night he resigned.
   Nonviolent: no weapons. The governor never appears; his name is on the people's signs and in their chant, as it was.
   Old San Juan is a composite; the Capitol, outside the walls in reality, is brought close. */
Retro.stage('2019-verano', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const GATE = { x: 7.6, z: 17 }, CAPITOL = { x: 35.6, z: 17 }, DOOR = { id: 'puerta', x: 24.5, z: 12.4, presses: 8 }, CATHEDRAL = { x: 18.6, z: 7.5 };
const EXPRESO = { x: 20, z: 31.5 }, FRONT = { x: 20, z: 25.6 };
const ALTARS = [{ id: 'a1', x: 11.5, z: 13.4 }, { id: 'a2', x: 13.4, z: 20.6 }, { id: 'a3', x: 28.5, z: 20.6 }];
const CANDLES = { id: 'velas', x: 9.5, z: 20.6, count: 3, when: ['velas'], label: { en: 'Take candles for the altars', es: 'Coge velas para los altares' } };
let crowd = { gate: [], expreso: [], perreo: [] }, doorBlack = false, saidMidnight = false;

/* ---------- textures ---------- */
// Old San Juan: two- and three-story façades in strong colors, wooden balconies, tall doors
function sjTex(col, v) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g);
  r(col, 0, 0, 32, 48); speckle(g, 32, 48, col, 40, .04); r('#f3efe4', 0, 0, 32, 3); r(shade(col, -.15), 0, 3, 32, 1);
  [3, 18].forEach(x => { r('#3a5a8a', x, 7, 10, 14); r('#2a4a7a', x + 5, 7, 1, 14); r('#f3efe4', x - 1, 6, 12, 1); });
  r('#5a3a22', 0, 22, 32, 2); for (let x = 1; x < 32; x += 2) r('#5a3a22', x, 24, 1, 5); r('#5a3a22', 0, 29, 32, 1);
  [3, 18].forEach(x => { r(v % 2 ? '#2a6a5a' : '#6a3a2a', x, 32, 10, 16); r('#f3efe4', x - 1, 31, 12, 1); });
  if (v === 2) { r('#1a1a1a', 4, 34, 24, 8); g.fillStyle = '#f3efe4'; g.font = 'bold 4px monospace'; g.textBaseline = 'top'; g.fillText('RICKY', 10, 34.5); g.fillText('RENUNCIA', 7, 38.5); }
  return tex(c);
}
// La Fortaleza: blue-gray walls, the iron gate
function fortalezaTex(gate) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#8a9ab0', 0, 0, 32, 48); speckle(g, 32, 48, '#8a9ab0', 40, .05); r('#f3efe4', 0, 0, 32, 4);
  if (gate) { r('#1a1a1e', 4, 14, 24, 34); for (let x = 5; x < 28; x += 3) r('#3a3a40', x, 14, 1, 34); r('#3a3a40', 4, 24, 24, 1); r('#e8c040', 14, 16, 4, 4); }
  else { r('#5a6a80', 10, 12, 12, 16); }
  return tex(c);
}
// the door on Calle San José: wood, then painted with the black flag
function doorTex(black) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#e8c890', 0, 0, 32, 48); r('#f3efe4', 0, 0, 32, 3);
  if (!black) { r('#3a5a3a', 6, 10, 20, 38); r('#2a4a2a', 15, 10, 2, 38); }
  else { for (let k = 0; k < 5; k++) r(k % 2 ? '#f3efe4' : '#1a1a1a', 6, 10 + k * 7.6, 20, 7.6); g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(6, 10); g.lineTo(18, 29); g.lineTo(6, 48); g.closePath(); g.fill(); g.strokeStyle = '#f3efe4'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#f3efe4'; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? 1.6 : 3.6; g.lineTo(10 + Math.cos(a) * d, 29 + Math.sin(a) * d); } g.fill(); }
  return tex(c);
}
function cathedralTex() { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); r('#e8dcc0', 0, 0, 32, 64); speckle(g, 32, 64, '#e8dcc0', 50, .04); r('#f3efe4', 0, 0, 32, 4); g.fillStyle = '#3a2a1c'; g.beginPath(); g.arc(16, 40, 7, Math.PI, 0); g.fill(); r('#3a2a1c', 9, 40, 14, 24); r('#c8a060', 13, 14, 6, 10); return tex(c); }
function capitolTex() { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); r('#f0ece4', 0, 0, 32, 64); for (let x = 2; x < 32; x += 6) { r('#d8d4cc', x, 12, 3, 44); } r('#c8c4bc', 0, 8, 32, 4); r('#c8c4bc', 0, 56, 32, 8); return tex(c); }
function barrierTex() { const c = cv(32, 16), g = c.getContext('2d'), r = R(g); r('#b8b4ac', 0, 0, 32, 16); r('#d8d4cc', 0, 0, 32, 3); r('#8a8680', 0, 14, 32, 2); return tex(c); }

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52';
  if (!p.dress && !p.shirt) p = Object.assign({ shirt: '#1a2a4a' }, p);
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 8, 15, 16, 30); r(shade(p.dress, -.2), 18, 15, 6, 30); }
  else { r(p.pants || '#3a4a6a', 11, 30, 4, 15); r(p.pants || '#3a4a6a', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16); }
  const top = p.shirt || p.dress; r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); r(p.hair || '#1e1812', 11, 3, 10, 4);
  if (p.longHair) { r(p.hair || '#1e1812', 10, 3, 2, 14); r(p.hair || '#1e1812', 20, 3, 2, 14); }
  if (p.cap) r(p.cap, 10, 2, 12, 3);
  if (p.flag === 'pr') { r('#5a3a22', 25, 0, 1, 28); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 26, 0, 6, 4); }
  if (p.flag === 'negra') { r('#5a3a22', 25, 0, 1, 28); for (let k = 0; k < 5; k++) r(k % 2 ? '#f3efe4' : '#1a1a1a', 26, k * .8, 6, .8); r('#1a1a1a', 26, 0, 2, 4); r('#f3efe4', 26, 1.6, 1, 1); }
  if (p.sign) { r('#5a3a22', 15, 0, 2, 14); r('#f3efe4', 6, -1, 20, 8); g.fillStyle = '#1a1a1a'; g.font = 'bold 3px monospace'; g.textBaseline = 'top'; g.fillText('RICKY', 11, -.6); g.fillText('RENUNCIA', 8, 3); }
  if (p.pot) { r('#9aa0a6', 22, 22, 8, 5); r('#6a6e74', 22, 21, 8, 1); r('#c8c4bc', 4, 18, 2, 8); }
  if (p.candle) { r('#f3efe4', 24, 22, 2, 5); r('#ffd060', 24, 19, 2, 3); }
  if (p.phone) { r('#1a1a1e', 23, 18, 4, 6); r('#8ac8f0', 24, 19, 2, 4); }
  if (p.police) { r('#1a2a4a', 9, 15, 14, 16); r('#1a1a1e', 10, 1, 12, 6); r('#3a3a40', 8, 20, 16, 2); r('#3a3a40', 2, 14, 6, 18); }
  return tex(c);
}
const LOOKS = [{ shirt: '#f3efe4', flag: 'pr' }, { dress: '#e0733c', longHair: true, sign: true }, { shirt: '#1a1a1a', flag: 'negra', skin: '#8a5a39' }, { shirt: '#3d9ad6', pot: true },
  { dress: '#c8a0d8', longHair: true, pot: true, skin: '#c9926a' }, { shirt: '#2f6f5a', sign: true, skin: '#d8aa84' }, { shirt: '#e8c24a', flag: 'pr', cap: '#c8302a' }, { dress: '#1a1a1a', longHair: true, flag: 'negra', skin: '#6b4226' }];

function grow(list, spots, p, api, prefix) {
  if (!list.length) spots.forEach(([x, z], i) => { const s = api.makeSprite(api.wallTex((prefix || 'p') + (i % 8)), .7, 1.05, x, z); s.visible = false; list.push(s); });
  list.forEach((s, i) => { s.visible = i < Math.round(p * list.length); });
}

return {
  seed: 2019,
  stageLabel: { en: 'San Juan<br>July 2019', es: 'San Juan<br>julio 2019' },
  briefing: {
    en: 'July 2019. The Centro de Periodismo Investigativo has just published 889 pages of the governor\'s private chat: insults against women and gay people, jokes about the dead of Hurricane María. Old San Juan is filling up. Take a pot and a spoon to the gate of La Fortaleza. Then, over twelve days, join the island in every way it protests, from the Capitol steps to the Expreso Las Américas. And on the night of July 24, dance on the steps of the Cathedral until the news comes.',
    es: 'Julio de 2019. El Centro de Periodismo Investigativo acaba de publicar 889 páginas del chat privado del gobernador: insultos contra las mujeres y la comunidad gay, chistes sobre los muertos del huracán María. El Viejo San Juan se está llenando. Coge una olla y una cuchara y vete al portón de La Fortaleza. Después, en doce días, únete a la isla en cada forma en que protesta, de las escalinatas del Capitolio al Expreso Las Américas. Y la noche del 24 de julio, perrea en las escalinatas de la Catedral hasta que llegue la noticia.'
  },
  music: { intro: 'plenaVerano', play: 'plenaVerano', win: 'dembowCombativo', lose: 'lament' },
  sky: { top: '#2a3a6a', horizon: '#e8a078', ridges: [] },
  fog: { color: '#a89090', near: 10, far: 32 },
  noWeapon: true,
  loadSpots: [CANDLES], loadMax: 3, loadRadius: 1.5,
  placeSpots: ALTARS, placeLabel: { en: 'Light a candle', es: 'Prende una vela' }, placeRadius: 1.5,
  piles: [DOOR], pilePresses: 8,
  hazards: [[6.5, 15.5], [6.5, 18.5], [5.5, 17]].map(([x, z]) => ({ x, z, r: .85, dps: 10 })),
  hazardTex: ['gas0', 'gas1'],
  hazardMsg: { en: 'Pepper spray! Your eyes burn. Step back from the police line.', es: '¡Gas pimienta! Te arden los ojos. Aléjate de la línea de la policía.' },
  action: {
    cooldown: .25,
    label: api => ({ cacerolazo: { en: 'Bang the pot', es: 'Dale a la olla' }, leer: { en: 'Read a page', es: 'Lee una página' }, bandera: { en: 'Paint the flag', es: 'Pinta la bandera' }, expreso: { en: 'Chant', es: 'Corea' }, perreo: { en: 'Perrear', es: 'Perrea' } })[api.objective] || { en: 'Bang the pot', es: 'Dale a la olla' }
  },

  intro: {
    name: { en: '889 PAGES', es: '889 PÁGINAS' },
    alt: { en: 'A phone screen glowing in the dark, a chat scrolling on it', es: 'La pantalla de un celular brillando en lo oscuro, un chat corriendo en ella' },
    lines: [
      { en: 'July 13, 2019. The Centro de Periodismo Investigativo publishes 889 pages of the governor\'s Telegram chat.', es: '13 de julio de 2019. El Centro de Periodismo Investigativo publica 889 páginas del chat de Telegram del gobernador.' },
      { en: 'Insults against women. Against gay people. Jokes about the dead of María.', es: 'Insultos contra las mujeres. Contra la comunidad gay. Chistes sobre los muertos de María.' },
      { en: 'By the next night, the island is in the street.', es: 'Para la noche siguiente, la isla está en la calle.' }
    ],
    lum(x, y) {
      let v = .08;
      if (x > 34 && x < 86 && y > 10 && y < 118) { v = .2; if (x > 38 && x < 82 && y > 18 && y < 108) { v = .75; const row = Math.floor((y - 20) / 8); if ((y - 20) % 8 < 5) { const left = row % 2; if (left ? (x > 42 && x < 64 + (row * 7) % 14) : (x > 56 - (row * 5) % 12 && x < 78)) v = left ? .45 : .3; } } }
      return v;
    }
  },

  // Legend: c cobblestone street, p plaza / steps, h highway, T buildings, F La Fortaleza, G its gate, I Cathedral,
  // K Capitol, D the door on Calle San José, J concrete barriers, X edge
  map: {
    W: 40, H: 36, fill: 'T', solid: 'TFGIKDJWX', hidden: 'X',
    heights: { T: 2.6, F: 2.4, G: 2.4, I: 3.2, K: 3.0, D: 2.6, J: .7, W: 3.6 },
    layout(G) {
      const { grid } = G;
      // Old San Juan: Calle Fortaleza east–west, Calle del Cristo and Calle San José north–south, Calle San Francisco
      G.rect(4, 16, 36, 18, 'c'); G.rect(17, 2, 19, 21, 'c'); G.rect(25, 2, 26, 21, 'c'); G.rect(8, 12, 33, 13, 'c'); G.rect(8, 20, 33, 21, 'c'); G.rect(8, 12, 9, 21, 'c');
      G.rect(2, 13, 3, 21, 'F'); G.rect(2, 16, 3, 18, 'G');
      G.rect(14, 3, 16, 10, 'I'); G.rect(17, 5, 19, 10, 'p');
      G.rect(37, 14, 38, 20, 'K'); G.rect(34, 15, 36, 19, 'p');
      grid[11][24] = 'D';
      // the line between the city and the highway
      G.rect(1, 22, 38, 23, 'W');
      // the Expreso Las Américas
      G.rect(1, 24, 38, 34, 'h'); G.rect(1, 24, 38, 24, 'J'); G.rect(1, 34, 38, 34, 'J'); G.rect(19, 25, 21, 25, 'h');
      G.border('X');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x];
      if (ch === 'T') return 'T_' + (((x * 7 + y * 13 + di) >> 1) % 6);
      if (ch === 'D') return di === 1 ? 'D_0' : 'T_0';
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'c') { r('#3a5a7a', px, py, T, T); for (let y = 0; y < T; y += 4) for (let x = (y / 4 % 2) * 2; x < T; x += 4) r('#4a6a8a', px + x, py + y, 3, 3); }
      else if (ch === 'p') { r('#c8c0b0', px, py, T, T); r('#b8b0a0', px, py, T, 1); }
      else if (ch === 'h') { r('#3a3a3e', px, py, T, T); speckle(g, T, T, '#3a3a3e', 10, .1, px, py); if ((px / T | 0) % 3 === 0) for (let y = 0; y < T; y += 6) r('#e8e4d8', px, py + y, 1, 3); }
      else r('#2a2a2a', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    ['#e8b8c8', '#a8d0e8', '#f0d070', '#b8e0b0', '#e89878', '#d8b8e8'].forEach((c, i) => { T['T_' + i] = sjTex(c, i); });
    T.F_0 = fortalezaTex(false); T.G_0 = fortalezaTex(true); T.I_0 = cathedralTex(); T.K_0 = capitolTex(); T.J_0 = barrierTex(); T.X_0 = T.T_1;
    { const c = cv(32, 64), g = c.getContext('2d'); g.fillStyle = '#1e3a24'; g.fillRect(0, 0, 32, 64); for (let i = 0; i < 90; i++) { g.fillStyle = ['#2a4a2e', '#1a3020', '#345a38'][i % 3]; g.beginPath(); g.arc(rnd() * 32, rnd() * 64, 2 + rnd() * 3, 0, 7); g.fill(); } T.W_0 = tex(c); }
    T.D_0 = doorTex(false); T.D_1 = doorTex(true);
    for (let k = 0; k < 2; k++) { const c = cv(24, 24), g = c.getContext('2d'); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(230,220,170,${.25 + rnd() * .3})`; g.beginPath(); g.arc(12 + (rnd() - .5) * 18, 12 + (rnd() - .5) * 14 - k * 2, 3 + rnd() * 4, 0, 7); g.fill(); } T['gas' + k] = tex(c); }
    LOOKS.forEach((p, i) => { T['p' + i] = personTex(p); T['c' + i] = personTex(Object.assign({}, p, { candle: true, flag: null, sign: false, pot: false })); });
    T.police = personTex({ police: true, pants: '#1a2a4a', skin: '#c48a5e' });
    // hand-lettered signs held up in the crowd, and sheets hung from the balconies
    [['RICKY', 'RENUNCIA', '#f3efe4', '#1a1a1a'], ['¡RICKY', 'RENUNCIA!', '#e8c24a', '#1a1a1a'], ['#RICKY', 'RENUNCIA', '#1a1a1a', '#f3efe4']].forEach(([a, b, bg, fg], i) => {
      const c = cv(64, 56), g = c.getContext('2d'), r = R(g); r('#5a3a22', 30, 30, 4, 26); r(bg, 2, 2, 60, 30); r('#3a3a3a', 2, 2, 60, 1);
      g.fillStyle = fg; g.font = 'bold 11px monospace'; g.textBaseline = 'top'; let w = g.measureText(a).width; g.fillText(a, 32 - w / 2, 5); w = g.measureText(b).width; g.fillText(b, 32 - w / 2, 18);
      T['cartel' + i] = tex(c);
      // the same sign on a wooden stake driven into the ground
      { const k = cv(64, 96), kg = k.getContext('2d'), kr = R(kg); kr('#5a3a22', 30, 30, 4, 66); kg.drawImage(c, 0, 0, 64, 32, 0, 0, 64, 32); T['estaca' + i] = tex(k); }
      // held up over a protester's head with both arms
      { const skin = ['#b07b52', '#8a5a39', '#d8aa84'][i], shirt = ['#c8302a', '#1a1a1a', '#3d9ad6'][i];
        const h = cv(64, 112), hg = h.getContext('2d'), hr = R(hg); hg.drawImage(c, 0, 0, 64, 32, 0, 0, 64, 32);
        hr(skin, 20, 32, 4, 22); hr(skin, 40, 32, 4, 22);
        hr('rgba(0,0,0,.3)', 18, 108, 28, 4); hr('#2a2a34', 25, 80, 6, 28); hr('#2a2a34', 33, 80, 6, 28); hr(shirt, 22, 54, 20, 28); hr(shirt, 20, 50, 6, 8); hr(shirt, 38, 50, 6, 8);
        hr(skin, 26, 38, 12, 14); hr('#141010', 25, 35, 14, 6); hr('#1a1a1a', 28, 43, 2, 2); hr('#1a1a1a', 34, 43, 2, 2); T['portador' + i] = tex(h); }
    });
    { const c = cv(96, 24), g = c.getContext('2d'), r = R(g); r('#f3efe4', 0, 0, 96, 24); g.fillStyle = '#c8302a'; g.font = 'bold 13px monospace'; g.textBaseline = 'top'; const w = g.measureText('RICKY RENUNCIA').width; g.fillText('RICKY RENUNCIA', 48 - w / 2, 5); T.sabana = tex(c); }
    // a candle altar with a photograph, for María's dead
    { const c = cv(24, 20), g = c.getContext('2d'), r = R(g); r('#5a4430', 2, 12, 20, 8); r('#f3efe4', 8, 2, 8, 10); r('#8a8478', 9, 3, 6, 6); for (let x = 3; x < 22; x += 4) { r('#f3efe4', x, 9, 2, 3); } T.altar = tex(c); }
    { const c = cv(24, 20), g = c.getContext('2d'), r = R(g); r('#5a4430', 2, 12, 20, 8); r('#f3efe4', 8, 2, 8, 10); r('#8a8478', 9, 3, 6, 6); for (let x = 3; x < 22; x += 4) { r('#f3efe4', x, 9, 2, 3); r('#ffd060', x, 6, 2, 3); } T.altarLit = tex(c); }
    // the people's flags strung across the street, color and black
    { const c = cv(64, 16), g = c.getContext('2d'), r = R(g); g.strokeStyle = '#1a1a1a'; g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(32, 8, 64, 2); g.stroke(); for (let k = 0; k < 6; k++) { const x = 4 + k * 10, y = 3 + Math.sin(k / 5 * Math.PI) * 4; if (k % 2) g.drawImage(U.flagCanvas(), 0, 0, 30, 20, x, y, 8, 6); else { for (let j = 0; j < 5; j++) r(j % 2 ? '#f3efe4' : '#1a1a1a', x, y + j * 1.2, 8, 1.2); r('#1a1a1a', x, y, 3, 6); r('#f3efe4', x + 1, y + 2.5, 1, 1); } } T.banderines = tex(c); }
    return T;
  },
  decor: [
    { tex: 'police', x: 5.2, z: 15.8, w: .7, h: 1.05 }, { tex: 'police', x: 5.2, z: 17, w: .7, h: 1.05 }, { tex: 'police', x: 5.2, z: 18.2, w: .7, h: 1.05 },
    ...ALTARS.map(a => ({ tex: 'altar', x: a.x, z: a.z, w: .8, h: .6 })),
    ...[[12, 17], [22, 17], [31, 17]].map(([x, z]) => ({ tex: 'banderines', x, z, w: 3, h: .8, y: 2 })),
    ...[[15, 15.15], [28, 18.85], [20, 12.15]].map(([x, z]) => ({ tex: 'sabana', x, z, w: 2.4, h: .6, y: 1.5 })),
    ...[[13, 16.4], [24, 17.8], [33, 16.6]].map(([x, z], i) => (i % 2 ? { tex: 'estaca' + (i % 3), x, z, w: .9, h: 1.35 } : { tex: 'portador' + (i % 3), x, z, w: .9, h: 1.58 })),
    ...Array.from({ length: 130 }, (_, i) => [1.8 + (i * 7.7 + (i % 5) * .9) % 36.4, 25.6 + ((i * 5) % 8) * 1.0 + (i % 2) * .4]).filter(([x, z]) => Math.abs(x - 20) > 1.4 || z > 30.5).map(([x, z], i) => ({ tex: 'p' + (i % 8), x, z, w: .7, h: 1.05 })),
    ...[[6, 27], [12, 29], [17, 27.6], [26, 28.6], [31, 27.4], [9, 31], [28, 31.6], [35, 29.4]].map(([x, z], i) => (i % 2 ? { tex: 'estaca' + (i % 3), x, z, w: .9, h: 1.35 } : { tex: 'portador' + (i % 3), x, z, w: .9, h: 1.58 }))
  ],

  setup(api) {
    const { P3 } = api;
    P3.box({ x: 15, z: 6.5, y: 3.2, w: 3, h: 1.2, d: 1.2, color: '#e8dcc0' }); P3.box({ x: 15, z: 6.5, y: 4.4, w: 1.4, h: 1, d: 1.2, color: '#e8dcc0' });
    P3.cyl({ x: 37.6, z: 17, y: 3, r: 1.2, h: 1.4, color: '#f0ece4', seg: 12 }); P3.cone({ x: 37.6, z: 17, y: 4.4, r: 1.2, h: .9, color: '#f0ece4', seg: 12 });
  },
  reset(api) {
    doorBlack = false; saidMidnight = false; api.setWall('D_0', api.wallTex('D_0'));
    Object.values(crowd).forEach(l => l.forEach(s => { s.visible = false; }));
  },
  onLoad(l, api) { api.say({ en: 'Three white candles, and a box of matches.', es: 'Tres velas blancas, y una caja de fósforos.' }); },
  onPlace(a, api) {
    api.say({ en: 'You light a candle under a photograph. A name, a date in September 2017.', es: 'Prendes una vela debajo de una foto. Un nombre, una fecha de septiembre de 2017.' });
  },
  onSwept(p, api) { doorBlack = true; api.setWall('D_0', api.wallTex('D_1')); api.say({ en: 'Black and white, the star in mourning. The black flag.', es: 'Negro y blanco, la estrella de luto. La bandera negra.' }); },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#b07b52', o = api.objective;
    if (o === 'cacerolazo' || o === 'leer' || !o) {
      if (o === 'leer') { r('#f3efe4', 30 + ox, 34 + oy, 36, 28); for (let y = 38; y < 60; y += 4) r('#8a8a8a', 34 + ox, y + oy, 26 + (y % 3) * 2, 1); r(skin, 26 + ox, 52 + oy, 10, 10); r(skin, 60 + ox, 52 + oy, 10, 10); return; }
      const k = kick > .3 ? 6 : 0; r('#9aa0a6', 16 + ox, 46 + oy, 30, 16); r('#6a6e74', 14 + ox, 44 + oy, 34, 3); r('#5a5e64', 10 + ox, 48 + oy, 6, 3); r(skin, 18 + ox, 58 + oy, 12, 10);
      r('#c8c4bc', 50 + ox, 26 + oy + k, 4, 24); r('#c8c4bc', 48 + ox, 24 + oy + k, 8, 4); r(skin, 50 + ox, 46 + oy + k, 12, 10);
    } else if (o === 'velas') { r('#f3efe4', 46 + ox, 40 + oy, 4, 14); r('#ffd060', 46 + ox, 35 + oy, 4, 5); r(skin, 42 + ox, 52 + oy, 14, 12); }
    else if (o === 'bandera') { const k = kick > .3 ? 4 : 0; r('#5a3a22', 54 + ox, 20 + oy + k, 4, 34); r('#1a1a1a', 52 + ox, 14 + oy + k, 8, 8); r(skin, 52 + ox, 50 + oy, 12, 12); }
    else { const k = kick > .3 ? 4 : 0; r('#5a3a22', 58 + ox, 8 + oy - k, 2, 56); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 60 + ox, 8 + oy - k, 26, 17); r(skin, 54 + ox, 54 + oy, 12, 10); r(skin, 22 + ox, 50 + oy - k, 12, 12); }
  },
  hudRight: c => ({ label: { en: 'July 2019', es: 'Julio 2019' }, value: ({ cacerolazo: '15', leer: '18', velas: '18', bandera: '20', expreso: '22', perreo: '24' })[api.objective] || '13' }),

  enemyTypes: {}, enemies: [], pickups: [],
  start: { x: 30, z: 17, yaw: -Math.PI / 2, ammo: 0 },

  npcs: [
    { id: 'periodista', x: 22.4, z: 18.6, name: { en: 'A reporter from the CPI', es: 'Una periodista del CPI' }, draw: () => personTex({ shirt: '#f3efe4', pants: '#3a3a40', longHair: true, phone: true, skin: '#c9926a' }),
      lines: [
        { en: 'We had ten pages, then eleven. I asked: if this chat has 889 pages, what do the other 879 say? So we got all of them, and we published every page.', es: 'Teníamos diez páginas, después once. Yo me preguntaba: si este chat tiene 889 páginas, ¿qué dicen las otras 879? Así que las conseguimos todas, y publicamos cada página.' }
      ],
      card: {
        title: { en: '889 pages', es: '889 páginas' },
        text: {
          en: 'On July 13, 2019, the Centro de Periodismo Investigativo, a nonprofit newsroom, published the full 889 pages of a Telegram chat between Governor Ricardo Rosselló and members of his cabinet, advisers, and allies. In it they insulted women and gay people, mocked opponents and journalists, joked about the dead of Hurricane María, and shared confidential government information with a lobbyist. Protests began at La Fortaleza that same weekend and grew every day.',
          es: 'El 13 de julio de 2019, el Centro de Periodismo Investigativo, una redacción sin fines de lucro, publicó las 889 páginas completas de un chat de Telegram entre el gobernador Ricardo Rosselló y miembros de su gabinete, asesores y allegados. En él insultaban a las mujeres y a la comunidad gay, se burlaban de opositores y periodistas, hacían chistes sobre los muertos del huracán María, y compartían información confidencial del gobierno con un cabildero. Las protestas empezaron en La Fortaleza ese mismo fin de semana y crecieron cada día.'
        },
        source: { en: 'Centro de Periodismo Investigativo; NPR (2019); Noticel.', es: 'Centro de Periodismo Investigativo; NPR (2019); Noticel.' }
      } },
    { id: 'maria', x: 8.6, z: 19.4, name: { en: 'A woman with a photograph', es: 'Una señora con una foto' }, draw: () => personTex({ dress: '#1a1a1a', longHair: true, candle: true, hair: '#c9c2b8', skin: '#b07b52' }),
      lines: [
        { en: 'My brother. He needed dialysis, and after the hurricane there was no power for weeks. They laughed about the dead in that chat.', es: 'Mi hermano. Necesitaba diálisis, y después del huracán no hubo luz por semanas. En ese chat se rieron de los muertos.' },
        { en: 'Take a candle. Light one for him, and for the others.', es: 'Coge una vela. Préndele una a él, y a los otros.' }
      ],
      card: {
        title: { en: 'María\'s dead', es: 'Los muertos de María' },
        text: {
          en: 'Among the messages in the chat were jokes about the dead of Hurricane María, whose toll a Harvard study had estimated at 4,645 in the three months after the storm. One of the days of protest began with a silent march to remember them. For many, those jokes turned anger into something the governor could not survive.',
          es: 'Entre los mensajes del chat había chistes sobre los muertos del huracán María, cuyo saldo un estudio de Harvard había estimado en 4,645 en los tres meses después de la tormenta. Uno de los días de protesta empezó con una marcha silente para recordarlos. Para muchos, esos chistes convirtieron el coraje en algo que el gobernador no pudo sobrevivir.'
        },
        source: { en: 'Primera Hora (2019); New England Journal of Medicine (2018).', es: 'Primera Hora (2019); New England Journal of Medicine (2018).' }
      } },
    { id: 'artista', x: 25.6, z: 13.4, name: { en: 'An artist on Calle San José', es: 'Un artista en la calle San José' }, draw: () => personTex({ shirt: '#1a1a1a', pants: '#3a3a40', skin: '#8a5a39', cap: '#1a1a1a' }),
      lines: [
        { en: 'Back in 2016 some artists painted the flag in black and white on a door right here. Mourning, and resistance. Now it\'s on every balcony.', es: 'En el 2016 unos artistas pintaron la bandera en blanco y negro en una puerta aquí mismo. Luto, y resistencia. Ahora está en todos los balcones.' },
        { en: 'Grab a brush.', es: 'Coge una brocha.' }
      ],
      card: {
        title: { en: 'The black flag', es: 'La bandera negra' },
        text: {
          en: 'In 2016, as Congress imposed a federal fiscal control board on Puerto Rico in the middle of its debt crisis, a collective of artists painted the Puerto Rican flag in black and white on a door on Calle San José in Old San Juan, as a sign of mourning and resistance. The black flag spread across the island and the diaspora, and in the summer of 2019 it flew from balconies and in the marches beside the flag in color.',
          es: 'En 2016, mientras el Congreso le imponía a Puerto Rico una junta federal de control fiscal en medio de la crisis de la deuda, un colectivo de artistas pintó la bandera de Puerto Rico en blanco y negro en una puerta de la calle San José en el Viejo San Juan, como señal de luto y resistencia. La bandera negra se regó por la isla y la diáspora, y en el verano de 2019 ondeó en los balcones y en las marchas junto a la bandera a color.'
        },
        source: { en: 'Primera Hora; El Nuevo Día.', es: 'Primera Hora; El Nuevo Día.' }
      } },
    { id: 'plenero', x: 23.4, z: 30, name: { en: 'A plenero on the highway', es: 'Un plenero en el expreso' }, draw: () => personTex({ shirt: '#e8c24a', pants: '#3a4a6a', skin: '#6b4226', cap: '#1a1a1a' }),
      lines: [
        { en: 'Look at this! From here to the stadium, all the way back. Grandmothers, babies, the motorcycle boys, everybody.', es: '¡Mira esto! De aquí hasta el estadio, hasta allá atrás. Abuelas, bebés, los muchachos de las motoras, todo el mundo.' }
      ],
      card: {
        title: { en: 'The largest march', es: 'La marcha más grande' },
        text: {
          en: 'On July 22, 2019, the day of the national strike, more than half a million people filled the Expreso Las Américas and the streets around it, by many estimates the largest protest in Puerto Rico\'s history; some counts went higher still. Artists including Ricky Martin, Residente, and Bad Bunny joined the protests that summer, and motorcycle caravans rode through the island. Protest took every form: cacerolazos, a horseback ride, kayaks in the bay, yoga, and all 889 pages read aloud at the Capitol.',
          es: 'El 22 de julio de 2019, el día del paro nacional, más de medio millón de personas llenaron el Expreso Las Américas y las calles aledañas, según muchos estimados la protesta más grande en la historia de Puerto Rico; algunos conteos fueron aún mayores. Artistas como Ricky Martin, Residente y Bad Bunny se unieron a las protestas ese verano, y caravanas de motoras recorrieron la isla. La protesta tomó todas las formas: cacerolazos, una cabalgata, kayaks en la bahía, yoga, y las 889 páginas leídas en voz alta en el Capitolio.'
        },
        source: { en: 'Noticel; Primera Hora (2019); New Politics.', es: 'Noticel; Primera Hora (2019); New Politics.' }
      } },
    { id: 'bailarina', x: 17.6, z: 9.6, name: { en: 'A dancer on the Cathedral steps', es: 'Una bailarina en las escalinatas' }, draw: () => personTex({ dress: '#c8302a', longHair: true, flag: 'pr', skin: '#8a5a39' }),
      lines: [
        { en: 'He called us every name in that chat. So we dance, right here, in front of everyone. Sin perreo no hay revolución.', es: 'En ese chat nos dijo de todo. Así que bailamos, aquí mismo, frente a todo el mundo. Sin perreo no hay revolución.' }
      ],
      card: {
        title: { en: 'Perreo combativo', es: 'Perreo combativo' },
        text: {
          en: 'On July 24, 2019, queer and feminist organizers called a "perreo combativo" on the steps of the Cathedral of San Juan, answering the chat\'s misogyny and homophobia by dancing reggaetón, a genre born in Puerto Rico, in the most public place they could find. The slogan was "Sin perreo no hay revolución." That night the governor resigned.',
          es: 'El 24 de julio de 2019, organizadoras queer y feministas convocaron un "perreo combativo" en las escalinatas de la Catedral de San Juan, respondiéndole a la misoginia y la homofobia del chat bailando reggaetón, un género nacido en Puerto Rico, en el lugar más público que pudieron encontrar. La consigna fue "Sin perreo no hay revolución". Esa noche el gobernador renunció.'
        },
        source: { en: 'Latinx Project at NYU; Primera Hora (2019).', es: 'Latinx Project at NYU; Primera Hora (2019).' }
      } }
  ],

  objectives: [
    { id: 'cacerolazo', type: 'hold', target: GATE, r: 2, seconds: 5, press: 14, pressSound: 'pot',
      text: { en: 'Cacerolazo at the gate of La Fortaleza', es: 'Cacerolazo frente al portón de La Fortaleza' },
      sub: c => ({ en: `July 15. The street fills: ${Math.round(c.progress * 100)}%. Mind the police line.`, es: `15 de julio. La calle se llena: ${Math.round(c.progress * 100)}%. Ojo con la línea de la policía.` }),
      onPress(p, api) { grow(crowd.gate, [[9, 16.2], [9.4, 17.8], [10.4, 16.6], [11, 18], [11.8, 16.3], [12.6, 17.4], [13.4, 16.4], [10, 17.2], [14.2, 17.8], [15, 16.6]], p, api); },
      done: { en: 'Pots, spoons, horns, balconies banging back. Over the next days the protests take every form. Go read the chat at the Capitol, east.', es: 'Ollas, cucharas, bocinas, los balcones respondiendo. En los próximos días las protestas toman todas las formas. Ve a leer el chat al Capitolio, al este.' } },
    { id: 'leer', type: 'hold', target: CAPITOL, r: 1.8, seconds: 5, press: 10, pressSound: 'chant',
      text: { en: 'Read the chat aloud at the Capitol', es: 'Lee el chat en voz alta en el Capitolio' },
      sub: c => ({ en: `July 18. Page after page: ${Math.round(c.progress * 100)}%`, es: `18 de julio. Página tras página: ${Math.round(c.progress * 100)}%` }),
      onPress(p, api) { const n = Math.round(p * 889); api.say({ en: `Page ${n} of 889.`, es: `Página ${n} de 889.` }); },
      done: { en: 'They read all 889 pages. Now the silent march: candles for María\'s dead, on Calle San Francisco.', es: 'Leyeron las 889 páginas. Ahora la marcha silente: velas por los muertos de María, en la calle San Francisco.' } },
    { id: 'velas', type: 'place', count: 3, target: ALTARS[0],
      text: { en: 'Light candles for María\'s dead', es: 'Prende velas por los muertos de María' },
      sub: c => ({ en: `${c.placed}/3 altars. Candles from the woman with the photograph.`, es: `${c.placed}/3 altares. Las velas, de la señora con la foto.` }),
      done: { en: 'The march walks in silence. On Calle San José, an artist is handing out brushes.', es: 'La marcha camina en silencio. En la calle San José, un artista está repartiendo brochas.' } },
    { id: 'bandera', type: 'sweep', count: 1, target: DOOR,
      text: { en: 'Paint the black flag', es: 'Pinta la bandera negra' }, sub: { en: 'July 20. The door on Calle San José', es: '20 de julio. La puerta de la calle San José' },
      done: { en: 'July 22: the national strike. Everyone is going to the Expreso Las Américas.', es: '22 de julio: el paro nacional. Todo el mundo va pa\'l Expreso Las Américas.' },
      onDone(api) { api.teleport(EXPRESO.x, EXPRESO.z, 0); } },
    { id: 'expreso', type: 'hold', target: FRONT, r: 2.2, seconds: 5, press: 16, pressSound: 'chant',
      text: { en: 'March to the front, and chant', es: 'Llega al frente, y corea' },
      sub: c => ({ en: `Half a million people: ${Math.round(c.progress * 100)}%. "¡Ricky, renuncia!"`, es: `Medio millón de personas: ${Math.round(c.progress * 100)}%. "¡Ricky, renuncia!"` }),
      onPress(p, api) {
        const spots = []; for (let i = 0; i < 40; i++) spots.push([2 + (i * 7.3) % 36, 26 + ((i * 3) % 8)]);
        grow(crowd.expreso, spots, p, api);
      },
      done: { en: 'July 24, night. Back in Old San Juan, the steps of the Cathedral, waiting for the news.', es: '24 de julio, de noche. De vuelta en el Viejo San Juan, las escalinatas de la Catedral, esperando la noticia.' },
      onDone(api) { api.teleport(18.6, 9.2, 0); api.playMusic('dembowCombativo', true); } },
    { id: 'perreo', type: 'hold', target: CATHEDRAL, r: 2.4, seconds: 5, press: 16, pressSound: 'chant',
      text: { en: 'Perreo combativo on the Cathedral steps', es: 'Perreo combativo en las escalinatas de la Catedral' },
      sub: c => ({ en: `Sin perreo no hay revolución: ${Math.round(c.progress * 100)}%`, es: `Sin perreo no hay revolución: ${Math.round(c.progress * 100)}%` }),
      onPress(p, api) {
        grow(crowd.perreo, [[17.4, 5.4], [18.8, 4.8], [17.6, 3.6], [19, 3.2], [17.8, 6.8], [19.2, 6.2], [17.4, 8.2], [19.4, 7.8], [18.2, 2.4], [17.6, 2.8]], p, api);
        if (p > .9 && !saidMidnight) { saidMidnight = true; api.say({ en: 'A phone lights up, then a hundred: HE RESIGNED.', es: 'Se ilumina un celular, después cien: RENUNCIÓ.' }); }
      } }
  ],

  victory: {
    caption: { en: 'Old San Juan, near midnight, July 24, 2019.', es: 'Viejo San Juan, cerca de la medianoche, 24 de julio de 2019.' },
    alt: { en: 'A packed street in Old San Juan at night, flags in color and in black, people jumping with phones raised, a cathedral behind', es: 'Una calle repleta del Viejo San Juan de noche, banderas a color y en negro, gente brincando con los celulares en alto, una catedral detrás' },
    title: { en: '¡RENUNCIÓ!', es: '¡RENUNCIÓ!' },
    text: {
      en: 'Just before midnight on July 24, 2019, facing impeachment in the House, Governor Ricardo Rosselló announced his resignation in a video on La Fortaleza\'s Facebook page. Old San Juan erupted. It took twelve days of protest: cacerolazos, the chat read aloud, a silent march for María\'s dead, the black flag, more than half a million people on the Expreso Las Américas, and perreo combativo on the Cathedral steps. For a people often told they were too divided, or too tired, to change anything, the Verano boricua was proof of what they could do together.',
      es: 'Poco antes de la medianoche del 24 de julio de 2019, enfrentando un residenciamiento en la Cámara, el gobernador Ricardo Rosselló anunció su renuncia en un video en la página de Facebook de La Fortaleza. El Viejo San Juan estalló. Tomó doce días de protesta: cacerolazos, el chat leído en voz alta, una marcha silente por los muertos de María, la bandera negra, más de medio millón de personas en el Expreso Las Américas, y perreo combativo en las escalinatas de la Catedral. Para un pueblo al que tantas veces le dijeron que estaba demasiado dividido, o demasiado cansado, para cambiar nada, el Verano boricua fue la prueba de lo que podía hacer junto.'
    },
    source: { en: 'Centro de Periodismo Investigativo; Primera Hora; Metro Puerto Rico (2021); Noticel.', es: 'Centro de Periodismo Investigativo; Primera Hora; Metro Puerto Rico (2021); Noticel.' }
    ,
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(2019);
      r('#141a34', 0, 0, W2, 40); for (let i = 0; i < 30; i++) r('#e8e4d0', U.rnd() * W2, U.rnd() * 26, 1, 1);
      // façades on both sides, balconies with flags, the cathedral at the end of the street
      [[0, '#e8b8c8'], [26, '#a8d0e8'], [146, '#f0d070'], [168, '#b8e0b0']].forEach(([x, c]) => { r(c, x, 14, 24, 70); r('#5a3a22', x, 42, 24, 2); [x + 4, x + 14].forEach(wx => r('#ffd880', wx, 24, 6, 9)); });
      r('#e8dcc0', 70, 22, 52, 56); r('#e8dcc0', 86, 8, 20, 16); r('#3a2a1c', 89, 52, 14, 26); g.fillStyle = '#3a2a1c'; g.beginPath(); g.arc(96, 52, 7, Math.PI, 0); g.fill();
      r('#3a5a7a', 0, 78, W2, 42);
      // the crowd: phones raised, flags in color and in black
      for (let i = 0; i < 44; i++) { const x = (i * 4.4) % W2, y = 82 + (i % 4) * 8, up = i % 3 === 0 ? -6 : 0; r(['#f3efe4', '#e0733c', '#1a1a1a', '#3d9ad6', '#c8a0d8', '#2f6f5a', '#e8c24a', '#c8302a'][i % 8], x, y + up, 6, 14); r(['#b07b52', '#8a5a39', '#d8aa84', '#6b4226'][i % 4], x + 1, y - 5 + up, 4, 5);
        if (i % 4 === 1) { r('#1a1a1e', x + 5, y - 12, 2, 4); r('#8ac8f0', x + 5, y - 12, 2, 2); } }
      [[40, 'pr'], [64, 'negra'], [124, 'pr'], [150, 'negra'], [100, 'pr']].forEach(([x, k]) => { r('#5a3a22', x, 56, 1, 30); if (k === 'pr') g.drawImage(U.flagCanvas(), 0, 0, 30, 20, x + 1, 56, 18, 12); else { for (let j = 0; j < 5; j++) r(j % 2 ? '#f3efe4' : '#1a1a1a', x + 1, 56 + j * 2.4, 18, 2.4); g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(x + 1, 56); g.lineTo(x + 9, 62); g.lineTo(x + 1, 68); g.closePath(); g.fill(); r('#f3efe4', x + 3, 61, 2, 2); } });
      r('#f3efe4', 128, 70, 34, 10); g.fillStyle = '#1a1a1a'; g.font = 'bold 6px monospace'; g.textBaseline = 'top'; g.fillText('¡RENUNCIÓ!', 130, 72);
    }
  },
  defeat: { title: { en: 'TEAR GAS', es: 'GASES' }, text: { en: 'Stay back from the police line. Try again.', es: 'Mantente lejos de la línea de la policía. Inténtalo otra vez.' } }
};
});
