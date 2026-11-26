/* Chapter: La finca. Orocovis, 2026.
   A jíbaro farmer's day: harvesting plátanos, guineos, cocos, yautía, and ñame on a mountain finca, then driving down
   to town, where everything he needs to farm (fertilizer, feed, gas) arrived by ship from the mainland under the
   Jones Act, and then selling his harvest at the plaza del mercado. What the island grows for itself never rides
   the ship.
   The finca and town are composites of the central mountains, not surveys. The pava's frayed brim hangs across the
   top of the view. */
Retro.stage('2026-finca', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
// what grows on the finca, and how it's harvested
const KIND = {
  platano: { en: 'Cut the racimo', es: 'Corta el racimo', presses: 3, said: { en: 'A heavy racimo of plátanos, green and fat.', es: 'Un racimo pesado de plátanos, verdes y gordos.' } },
  guineo: { en: 'Cut the racimo', es: 'Corta el racimo', presses: 3, said: { en: 'Guineos, for pasteles and escabeche.', es: 'Guineos, pa\' los pasteles y el escabeche.' } },
  coco: { en: 'Split the coco', es: 'Abre el coco', presses: 4, said: { en: 'Agua de coco, cold from the shade.', es: 'Agua de coco, fresquita de la sombra.' } },
  yautia: { en: 'Dig the yautía', es: 'Saca la yautía', presses: 6, said: { en: 'Yautía, for the sancocho.', es: 'Yautía, pa\'l sancocho.' } },
  name: { en: 'Dig the ñame', es: 'Saca el ñame', presses: 6, said: { en: 'A ñame as long as your arm.', es: 'Un ñame largo como tu brazo.' } }
};
const PLANTS = [
  { id: 'p1', kind: 'platano', x: 9.5, z: 10.5 }, { id: 'p2', kind: 'platano', x: 12.5, z: 12.5 },
  { id: 'g1', kind: 'guineo', x: 16.5, z: 9.5 }, { id: 'g2', kind: 'guineo', x: 19.5, z: 11.5 },
  { id: 'c1', kind: 'coco', x: 27.5, z: 6.5 }, { id: 'c2', kind: 'coco', x: 31.5, z: 8.5 },
  { id: 'y1', kind: 'yautia', x: 24.5, z: 15.5 }, { id: 'n1', kind: 'name', x: 28.5, z: 16.5 }
].map(p => Object.assign(p, { presses: KIND[p.kind].presses }));
const TRUCK = { x: 18.5, z: 20 }, TOWN = { x: 12, z: 31.5 };
const SUPPLIES = [
  { id: 'abono', x: 8.5, z: 36.6, count: 1, when: ['supplies'], label: { en: 'Buy fertilizer', es: 'Compra abono' } },
  { id: 'alimento', x: 11.5, z: 36.6, count: 1, when: ['supplies'], label: { en: 'Buy chicken feed', es: 'Compra alimento pa\' las gallinas' } },
  { id: 'gas', x: 4.6, z: 31.2, count: 1, when: ['supplies'], label: { en: 'Fill up the pickup', es: 'Echa gasolina' } }
];
const BUYERS = [{ id: 'b1', x: 24.5, z: 40.6 }, { id: 'b2', x: 27.5, z: 40.6 }, { id: 'b3', x: 30.4, z: 38 }, { id: 'b4', x: 21.6, z: 38 }, { id: 'b5', x: 26, z: 35.4 }];
let fruitMeshes = {}, buyerSprites = {}, sold = 0;

/* ---------- textures ---------- */
function hillTex() { const c = cv(32, 64), g = c.getContext('2d'); g.fillStyle = '#3a6a32'; g.fillRect(0, 0, 32, 64); for (let i = 0; i < 90; i++) { g.fillStyle = ['#2f5a2a', '#447a3a', '#2a4a24', '#4f8a3f'][i % 4]; g.beginPath(); g.arc(rnd() * 32, rnd() * 64, 2 + rnd() * 3, 0, 7); g.fill(); } return tex(c); }
// the finca house: boards painted, on posts, a zinc roof above, a little balcony
function houseTex() { const c = cv(32, 32), g = c.getContext('2d'), r = R(g); r('#e8c860', 0, 0, 32, 26); for (let x = 0; x < 32; x += 3) r('#d0b050', x, 0, 1, 26); [4, 20].forEach(x => { r('#3a6a8a', x, 6, 8, 9); r('#2a4a6a', x + 3, 6, 1, 9); }); r('#2a1e16', 13, 10, 6, 16); r('#5a4430', 0, 26, 32, 6); [2, 15, 28].forEach(x => r('#3a2a1c', x, 26, 2, 6)); return tex(c); }
// town: painted concrete, a store sign, the market hall's open front
function townTex(col, sign) {
  const c = cv(64, 32), g = c.getContext('2d'), r = R(g); r(col, 0, 0, 64, 32); speckle(g, 64, 32, col, 60, .05); r(shade(col, -.2), 0, 0, 64, 2);
  if (sign) { r('#2f6f3a', 4, 3, 56, 8); g.fillStyle = '#f3efe4'; g.font = 'bold 6px monospace'; g.textBaseline = 'top'; g.fillText(sign, 32 - sign.length * 1.9, 4); r('#3a4250', 6, 14, 52, 18); for (let x = 6; x < 58; x += 3) r('#6a7280', x, 14, 1, 18); }
  else { [6, 26, 46].forEach(x => { r('#3a4a5a', x, 10, 12, 10); r(shade(col, -.3), x, 20, 12, 1); }); r('#5a4a3a', 28, 18, 8, 14); }
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 8, 15, 16, 30); r(shade(p.dress, -.2), 18, 15, 6, 30); }
  else { r(p.pants || '#3a4a6a', 11, 30, 4, 15); r(p.pants || '#3a4a6a', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16); }
  const top = p.shirt || p.dress; r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); r(p.hair || '#1e1812', 11, 3, 10, 4);
  if (p.longHair) { r(p.hair || '#1e1812', 10, 3, 2, 14); r(p.hair || '#1e1812', 20, 3, 2, 14); }
  if (p.pava) { r('#d8c070', 6, 5, 20, 2); r('#d8c070', 11, 0, 10, 6); for (let x = 6; x < 26; x += 2) r('#e8d488', x, 7, 1, 2 + (x % 3)); }
  if (p.apron) r('#f3efe4', 10, 22, 12, 10);
  if (p.bag) r('#e8dcc0', 22, 24, 6, 8);
  if (p.glasses) { r('#1a1a1a', 12, 8, 3, 2); r('#1a1a1a', 17, 8, 3, 2); }
  return tex(c);
}

return {
  seed: 2026,
  stageLabel: { en: 'Orocovis<br>2026', es: 'Orocovis<br>2026' },
  briefing: {
    en: 'Orocovis, in the mountains at the heart of the island. Dawn on the finca. Machete in hand, harvest what\'s ready: plátanos and guineos, cocos, yautía and ñame. Load the pickup and drive down to town. At the agro store, buy fertilizer and feed and fill up the gas, and see what they cost. Then set up at the plaza del mercado and sell your harvest to the neighbors.',
    es: 'Orocovis, en las montañas del corazón de la isla. Amanece en la finca. Machete en mano, cosecha lo que está listo: plátanos y guineos, cocos, yautía y ñame. Carga la guagua y baja al pueblo. En el agrocentro, compra abono y alimento y echa gasolina, y fíjate en lo que cuestan. Después monta tu puesto en la plaza del mercado y véndeles la cosecha a los vecinos.'
  },
  music: { intro: 'coquiNight', play: 'seisJibaro', win: 'seisChorreao', lose: 'lament' },
  sky: { top: '#6aa0d8', horizon: '#f0d8a8', ridges: [['#4a7a4a', 118, 14, 2], ['#3a6a3a', 124, 10, 4]] },
  fog: { color: '#d8e0d0', near: 12, far: 40 },
  noWeapon: true,
  piles: PLANTS, pilePresses: 4,
  loadSpots: SUPPLIES, loadMax: 99, loadOne: true, loadRadius: 1.4,
  placeSpots: BUYERS, placeLabel: { en: 'Sell to a neighbor', es: 'Véndele a un vecino' }, placeRadius: 1.5,
  action: {
    cooldown: .3,
    label: api => { const p = api.nearPile; return p ? { en: KIND[p.kind].en, es: KIND[p.kind].es } : { en: 'Machete', es: 'Machete' }; }
  },

  // the pava's brim across the top of the view: woven palm, the frayed strands hanging down
  drawHat(g) {
    const r = R(g);
    for (let x = 0; x < 160; x++) { const y = 6 + Math.sin(x / 160 * Math.PI) * -3 + 3; r(x % 4 < 2 ? '#c8a858' : '#b89848', x, 0, 1, y); r('#8a6a30', x, y, 1, 1); }
    for (let x = 0; x < 160; x += 2) { const y = 9 + Math.sin(x / 160 * Math.PI) * -3, len = 3 + ((x * 37) % 11) + (x % 7 === 0 ? 8 : 0); r((x * 13) % 3 ? '#e0c878' : '#d0b060', x + ((x * 7) % 3) - 1, y, 1, len); }
  },

  intro: {
    name: { en: 'LA FINCA', es: 'LA FINCA' },
    alt: { en: 'A jíbaro in a pava, machete in hand, on a mountainside at dawn', es: 'Un jíbaro con pava, machete en mano, en una ladera al amanecer' },
    lines: [
      { en: 'Orocovis, the heart of Puerto Rico. 2026.', es: 'Orocovis, el corazón de Puerto Rico. 2026.' },
      { en: 'The island imports about 85 percent of its food, most of it from the mainland, on ships the law says must be American.', es: 'La isla importa cerca del 85 por ciento de su comida, casi toda desde Estados Unidos, en barcos que la ley dice que tienen que ser estadounidenses.' },
      { en: 'Up here, a jíbaro still grows what the island eats.', es: 'Aquí arriba, un jíbaro todavía siembra lo que come la isla.' }
    ],
    lum(x, y) {
      let v = .45 + y / 400;
      if (Math.hypot(x - 96, y - 30) < 10) v = .95;
      for (let x2 = 0; x2 < 120; x2++) { const h = 60 - 14 * Math.sin(x2 / 20 + 1) - 6 * Math.sin(x2 / 7); if (x === x2 && y > h) v = .3 + (y - h) * .002; }
      const head = Math.hypot(x - 42, y - 58) < 6, body = Math.abs(x - 42) < 8 && y > 64 && y < 110, hat = y > 50 && y < 55 && Math.abs(x - 42) < 13, crown = y > 44 && y <= 52 && Math.abs(x - 42) < 6;
      if (head || body || hat || crown) v = .08;
      if (x > 50 && x < 53 && y > 62 && y < 92) v = .8;
      return v;
    }
  },

  // Legend: g grass, d dirt path, v vianda rows, t town street, m market floor, H finca house, S agro store,
  // T town buildings, K market hall wall, M mountainside, X edge
  map: {
    W: 40, H: 46, fill: 'M', solid: 'HSTKMX', hidden: 'X',
    heights: { H: 1.5, S: 1.8, T: 2.0, K: .6, M: 3.4 },
    layout(G) {
      // the finca on the slope
      G.rect(2, 2, 36, 22, 'g'); G.rect(3, 3, 7, 6, 'H'); G.rect(4, 7, 34, 8, 'd'); G.rect(17, 8, 19, 21, 'd'); G.rect(22, 14, 31, 18, 'v');
      // the town below, reached by the pickup
      G.rect(2, 28, 37, 43, 'T'); G.rect(3, 29, 36, 32, 't'); G.rect(3, 29, 6, 42, 't'); G.rect(18, 33, 33, 42, 'm');
      G.rect(7, 37, 15, 41, 'S'); G.rect(7, 33, 15, 36, 't');
      G.rect(18, 33, 18, 42, 'K'); G.rect(33, 33, 33, 42, 'K'); G.rect(18, 42, 33, 42, 'K'); G.rect(18, 33, 22, 33, 'm');
      G.border('X');
    },
    wallKey(x, y, di, G) { const ch = G.grid[y][x]; if (ch === 'S') return 'S_' + (di === 0 && x === 11 ? 1 : 0); if (ch === 'T') return 'T_' + ((x * 3 + y) % 3); return ch + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'g') { r('#5a8a3a', px, py, T, T); speckle(g, T, T, '#5a8a3a', 18, .2, px, py); }
      else if (ch === 'd') { r('#8a6a44', px, py, T, T); speckle(g, T, T, '#8a6a44', 10, .2, px, py); }
      else if (ch === 'v') { r('#5a3e24', px, py, T, T); for (let y = 2; y < T; y += 5) r('#4a3018', px, py + y, T, 2); for (let i = 0; i < 4; i++) r('#4a7a2a', px + rnd() * 12, py + rnd() * 12, 3, 3); }
      else if (ch === 't') { r('#6a6a6e', px, py, T, T); speckle(g, T, T, '#6a6a6e', 10, .12, px, py); }
      else if (ch === 'm') { r('#b8b0a0', px, py, T, T); r('#a8a090', px, py, T, 1); r('#a8a090', px, py, 1, T); }
      else r('#2a4a24', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    T.M_0 = hillTex(); T.X_0 = T.M_0; T.H_0 = houseTex();
    T.S_0 = townTex('#e8d8a8', null); T.S_1 = townTex('#e8d8a8', 'AGROCENTRO'); T.K_0 = townTex('#c8c0b0', null);
    ['#f0c8a0', '#a8d0e0', '#e8e0a0'].forEach((c, i) => { T['T_' + i] = townTex(c, null); });
    // plantain and banana plants, coconut palms, the yautía and ñame leaves
    const musa = (fruit) => { const c = cv(40, 56), g = c.getContext('2d'), r = R(g); r('#6a8a3a', 18, 22, 4, 34); r('#5a7a2a', 19, 22, 1, 34);
      g.fillStyle = '#4f8a2f'; [[-16, 4], [-12, -8], [0, -14], [12, -8], [16, 4]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(20, 22); g.quadraticCurveTo(20 + dx * .4, 22 + dy - 6, 20 + dx, 22 + dy + 6); g.lineTo(20 + dx * .9, 22 + dy + 10); g.closePath(); g.fill(); });
      if (fruit) { r('#4a2a3a', 21, 26, 2, 6); for (let k = 0; k < 4; k++) r(fruit, 22 + (k % 2) * 3, 30 + k * 3, 5, 3); } return tex(c); };
    T.platanoTree = musa('#5a8a2a'); T.guineoTree = musa('#a8b830'); T.musaBare = musa(null);
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); for (let y = 14; y < 64; y++) r('#8a7a5a', 15 + Math.sin(y / 9) * 2, y, 3, 1);
      g.strokeStyle = '#3d7a2a'; g.lineWidth = 2; [[-14, 6], [-12, -2], [-6, -8], [0, -10], [6, -8], [12, -2], [14, 6]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(16, 14); g.quadraticCurveTo(16 + dx * .5, 14 + dy - 4, 16 + dx, 14 + dy + 6); g.stroke(); });
      T.palm = tex(c); }
    { const c = cv(24, 16), g = c.getContext('2d'); g.fillStyle = '#3a7a2a'; [[6, 6], [12, 4], [18, 6]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y + 4, 4, 6, 0, 0, 7); g.fill(); }); g.fillStyle = '#5a3a24'; g.fillRect(4, 13, 16, 3); T.vianda = tex(c); }
    // the market stall: a counter with the harvest piled on it, and the imported crates next door
    { const c = cv(48, 24), g = c.getContext('2d'), r = R(g); r('#8a6a44', 0, 12, 48, 12); r('#6b4a2e', 0, 12, 48, 2);
      [[4, '#5a8a2a'], [14, '#a8b830'], [24, '#6a4a2a'], [34, '#c89a5a']].forEach(([x, col]) => { for (let k = 0; k < 6; k++) r(col, x + (k % 3) * 3, 6 + Math.floor(k / 3) * 3, 3, 3); });
      r('#f3efe4', 2, 0, 20, 5); g.fillStyle = '#2f6f3a'; g.font = 'bold 4px monospace'; g.textBaseline = 'top'; g.fillText('DE LA FINCA', 3, 0.5); T.stall = tex(c); }
    { const c = cv(32, 24), g = c.getContext('2d'), r = R(g); r('#b89868', 0, 8, 32, 16); for (let x = 0; x < 32; x += 8) r('#8a6a44', x, 8, 1, 16); r('#d8d0c0', 0, 0, 32, 7); g.fillStyle = '#8a2a2a'; g.font = 'bold 4px monospace'; g.textBaseline = 'top'; g.fillText('IMPORTADO', 3, 1.5); T.crates = tex(c); }
    // the gas pump
    { const c = cv(16, 32), g = c.getContext('2d'), r = R(g); r('#c8372d', 2, 4, 12, 28); r('#f3efe4', 4, 8, 8, 6); r('#1a1a1a', 13, 14, 2, 10); T.pump = tex(c); }
    const looks = [{ dress: '#e0733c', longHair: true, bag: true }, { shirt: '#f3efe4', pants: '#5a4a3a', hair: '#c9c2b8', skin: '#9c6a45' }, { dress: '#3d9ad6', longHair: true, skin: '#c9926a', bag: true },
      { shirt: '#2f6f5a', glasses: true, skin: '#d8aa84' }, { dress: '#c8a0d8', longHair: true, hair: '#c9c2b8', skin: '#b07b52', bag: true }];
    looks.forEach((p, i) => { T['buyer' + i] = personTex(p); });
    // the agro store's sign, its sacks out front, the gas station's sign
    const signTex = (txt, bg, fg, w, h, px) => { const c = cv(w, h), g = c.getContext('2d'), r = R(g); r(bg, 0, 0, w, h); r(shade(bg, -.25), 0, h - 3, w, 3); g.fillStyle = fg; g.font = `bold ${px}px monospace`; g.textBaseline = 'middle'; const tw = g.measureText(txt).width; g.fillText(txt, (w - tw) / 2, h / 2 - 1); return tex(c); };
    T.agroSign = signTex('AGROCENTRO', '#2f6f3a', '#f3efe4', 96, 20, 12);
    T.gasSign = signTex('GASOLINA', '#c8372d', '#f3efe4', 64, 18, 10);
    const sacks = (txt, col) => { const c = cv(40, 32), g = c.getContext('2d'), r = R(g); for (let k = 0; k < 3; k++) { r(col, 2 + k * 12, 10, 12, 20); r(shade(col, -.2), 2 + k * 12, 10, 12, 2); } r(col, 8, 0, 12, 12); r(col, 20, 0, 12, 12); r('#f3efe4', 3, 16, 34, 7); g.fillStyle = '#1a1a1a'; g.font = 'bold 6px monospace'; g.textBaseline = 'top'; const tw = g.measureText(txt).width; g.fillText(txt, 20 - tw / 2, 16.5); return tex(c); };
    T.abonoSacks = sacks('ABONO', '#c8b890'); T.feedSacks = sacks('ALIMENTO', '#a8c8a0');
    return T;
  },
  decor: [
    ...[[3, 12], [6, 16], [34, 14], [35, 4], [10, 20], [2.6, 19]].map(([x, z]) => ({ tex: 'palm', x, z, w: 1.4, h: 3.2 })),
    ...[[8, 14], [11, 16], [14, 15], [21, 12.5], [14, 10.6], [7.6, 12]].map(([x, z]) => ({ tex: 'musaBare', x, z, w: 1.8, h: 2.5 })),
    ...[[23, 15], [25.6, 17.4], [27, 15], [30, 15.6], [29.6, 17.6], [23.4, 17.2]].map(([x, z]) => ({ tex: 'vianda', x, z, w: .9, h: .6 })),
    { tex: 'stall', x: 25.8, z: 38.4, w: 2.6, h: 1.3 }, { tex: 'crates', x: 21, z: 36, w: 1.6, h: 1.2 }, { tex: 'crates', x: 30.6, z: 35.4, w: 1.6, h: 1.2 },
    { tex: 'pump', x: 4.4, z: 30.4, w: .5, h: 1.0 },
    { tex: 'gasSign', x: 4.4, z: 29.6, w: 1.6, h: .45, y: 1.9 }, { tex: 'agroSign', x: 11, z: 36.9, w: 3.2, h: .66, y: 1.3 },
    { tex: 'abonoSacks', x: 8.5, z: 36.45, w: 1.1, h: .9 }, { tex: 'feedSacks', x: 11.5, z: 36.45, w: 1.1, h: .9 }
  ],

  setup(api) {
    const { P3 } = api;
    // the finca house's zinc roof; the pickup; the market hall's roof on posts
    P3.gable({ x0: 2.8, z0: 2.8, x1: 8.2, z1: 7.2, y: 1.5, rise: .6, axis: 'x', color: '#8a8e94', endColor: '#e8c860' });
    P3.box({ x: TRUCK.x, z: TRUCK.z, y: .25, w: 1.0, h: .5, d: 2.2, color: '#c8372d' }); P3.box({ x: TRUCK.x, z: TRUCK.z - .5, y: .75, w: .95, h: .45, d: .9, color: '#c8372d' });
    P3.box({ x: TRUCK.x, z: TRUCK.z - .5, y: .8, w: .97, h: .25, d: .7, color: '#5a6a7a' }); [[-.45, -.7], [.45, -.7], [-.45, .7], [.45, .7]].forEach(([dx, dz]) => P3.cyl({ x: TRUCK.x + dx, z: TRUCK.z + dz, y: .25, r: .22, h: .12, color: '#1a1a1a', seg: 10, rotZ: Math.PI / 2 }));
    P3.box({ x: 25.5, z: 37.5, y: 2.2, w: 16, h: .1, d: 10, color: '#8a2a2a' });
    // the gas station's canopy over the pump, on two posts
    P3.box({ x: 4.6, z: 30.8, y: 1.6, w: 2.6, h: .12, d: 2.0, color: '#f3efe4' }); [[3.6, 30], [5.6, 30]].forEach(([x, z]) => P3.box({ x, z, w: .1, h: 1.6, d: .1, color: '#c8372d' }));
    // the neighbors waiting at the market, each by a stall
    BUYERS.forEach((b, i) => { buyerSprites[b.id] = api.makeSprite(api.wallTex('buyer' + i), .7, 1.05, b.x, b.z - .5); });
    [[18.6, 33.4], [32.4, 33.4], [18.6, 41.6], [32.4, 41.6], [25.5, 33.4], [25.5, 41.6]].forEach(([x, z]) => P3.box({ x, z, w: .14, h: 2.2, d: .14, color: '#d8d0c0' }));
    // the fruit on each plant, taken as you harvest
    PLANTS.forEach(p => {
      if (p.kind === 'platano' || p.kind === 'guineo') { fruitMeshes[p.id] = [api.makeSprite(api.wallTex(p.kind + 'Tree'), 1.8, 2.5, p.x, p.z + .1)]; }
      else if (p.kind === 'coco') { fruitMeshes[p.id] = [api.makeSprite(api.wallTex('palm'), 1.4, 3.2, p.x, p.z + .1), ...[0, 1, 2].map(k => P3.ball({ x: p.x - .15 + k * .15, z: p.z + .15, y: 2.6 - (k % 2) * .1, r: .12, color: '#6a7a2a' }))]; }
      else fruitMeshes[p.id] = [P3.box({ x: p.x, z: p.z, w: .5, h: .1, d: .3, color: '#3a7a2a' })];
    });
  },
  reset(api) {
    sold = 0;
    Object.values(fruitMeshes).forEach(ms => ms.forEach(m => { m.visible = true; }));
    Object.values(buyerSprites).forEach(s => { s.visible = true; });
  },
  onSwept(p, api) {
    const ms = fruitMeshes[p.id];
    if (p.kind === 'platano' || p.kind === 'guineo') { ms[0].material.map = api.wallTex('musaBare'); ms[0].material.needsUpdate = true; }
    else if (p.kind === 'coco') ms.slice(1).forEach(m => { m.visible = false; });
    else ms.forEach(m => { m.visible = false; });
    api.setCarry(api.carry + 1); api.say(KIND[p.kind].said);
  },
  onLoad(l, api) {
    api.setCarry(api.carry - 1);   // supplies aren't harvest: they don't count toward what you sell
    const said = {
      abono: { en: 'Fertilizer, made on the mainland, shipped from Jacksonville. The bag costs more every year.', es: 'Abono, hecho allá afuera, embarcado desde Jacksonville. El saco cuesta más cada año.' },
      alimento: { en: 'Feed for the hens. The grain came on a ship too.', es: 'Alimento pa\' las gallinas. El grano también vino en barco.' },
      gas: { en: 'Gas for the pickup. Even the fuel rides the ships.', es: 'Gasolina pa\' la guagua. Hasta el combustible viene en barco.' }
    };
    api.say(said[l.id]);
  },
  onPlace(b, api) {
    sold++;
    const said = [
      { en: '"Plátanos! Mofongo on Sunday, mijo. Gracias."', es: '"¡Plátanos! Mofongo el domingo, mijo. Gracias."' },
      { en: '"Yautía and ñame: that\'s my sancocho."', es: '"Yautía y ñame: ese es mi sancocho."' },
      { en: '"Guineos for the pasteles. Christmas is coming."', es: '"Guineos pa\' los pasteles. Ya viene la Navidad."' },
      { en: '"A coco for my grandson. From here, not from a ship."', es: '"Un coco pa\' mi nieto. De aquí, no de un barco."' },
      { en: '"More of this, and less of that, eh?" She nods at the imported crates.', es: '"Más de esto, y menos de aquello, ¿eh?" Señala los cajones importados.' }
    ];
    api.say(said[Math.min(sold - 1, 4)]);
  },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#9c6a45', n = api.carry, o = api.objective;
    // the machete, its tip curving over, swung with each press
    const sw = kick > .2 ? kick : 0;
    g.save(); g.translate(68 - sw * 22 + ox, 40 + sw * 12 + oy); g.rotate(-.35 - sw * .8);
    r('#3a2a1c', -2, 20, 4, 14);
    const blade = (col, k) => { g.fillStyle = col; g.beginPath(); g.moveTo(-3 + k, 20); g.lineTo(-3 + k, -16); g.quadraticCurveTo(-3 + k, -28, -6 + k * 1.5, -33 + k * 2); g.quadraticCurveTo(13 - k, -31, 11 - k, -17); g.quadraticCurveTo(9 - k, -6, 4 - k, 0); g.lineTo(4 - k, 20); g.closePath(); g.fill(); };
    blade('#7a8086', 0); blade('#b8bec4', 1.2); g.restore();
    r(skin, 62 - sw * 18 + ox, 56 + sw * 8 + oy, 12, 10);
    // in the left hand: the morning's harvest, a bundle that grows
    if (n > 0 && o !== 'harvest') { r('#6b4a2e', 10 + ox, 50 + oy, 28, 18); for (let k = 0; k < Math.min(n, 8); k++) r(['#5a8a2a', '#a8b830', '#6a4a2a', '#6a7a2a'][k % 4], 12 + (k % 4) * 6 + ox, 44 - Math.floor(k / 4) * 5 + oy, 6, 6); r(skin, 22 + ox, 60 + oy, 10, 8); }
  },
  hudRight: c => api.objective === 'harvest' ? { label: { en: 'Harvest', es: 'Cosecha' }, value: `${c.swept}/8` } : api.objective === 'market' ? { label: { en: 'Sold', es: 'Vendido' }, value: `${c.placed}/5` } : { label: { en: 'In the pickup', es: 'En la guagua' }, value: `${c.carry}` },

  start: { x: 10, z: 8, yaw: Math.PI, ammo: 0 },
  enemyTypes: {}, enemies: [], pickups: [],

  npcs: [
    { id: 'esposa', x: 5.5, z: 7.6, name: { en: 'Doña Luz, at the house', es: 'Doña Luz, en la casa' }, draw: () => personTex({ dress: '#e0733c', longHair: true, apron: true, skin: '#b07b52' }),
      lines: [
        { en: 'The plátanos by the path are ready, and the cocos by the palms. Dig the yautía before the rain.', es: 'Los plátanos del camino están listos, y los cocos de las palmas. Saca la yautía antes de que llueva.' },
        { en: 'And when you\'re in town, look at the price of the abono. Everything that comes from outside, comes on their ships, at their price.', es: 'Y cuando estés en el pueblo, fíjate en el precio del abono. Todo lo que viene de afuera, viene en sus barcos, a su precio.' }
      ],
      card: {
        title: { en: 'The Jones Act', es: 'La Ley Jones' },
        text: {
          en: 'Section 27 of the Merchant Marine Act of 1920, known as the Jones Act, requires that goods shipped between U.S. ports travel on ships that are U.S.-built, U.S.-flagged, and U.S.-crewed. Puerto Rico imports about 85 percent of its food, most of it from the mainland, so nearly everything on its shelves rides those ships. A 2012 report by the Federal Reserve Bank of New York found that shipping a container from the mainland to Puerto Rico cost about twice as much as to nearby islands. Defenders of the law dispute how much it raises prices, and in 2013 the GAO said its exact cost could not be measured.',
          es: 'La Sección 27 de la Ley de la Marina Mercante de 1920, conocida como la Ley Jones, requiere que la mercancía enviada entre puertos de Estados Unidos viaje en barcos construidos, abanderados y tripulados en Estados Unidos. Puerto Rico importa cerca del 85 por ciento de su comida, casi toda desde Estados Unidos, así que casi todo lo que hay en sus góndolas viaja en esos barcos. Un informe de 2012 del Banco de la Reserva Federal de Nueva York halló que enviar un contenedor desde Estados Unidos a Puerto Rico costaba cerca del doble que a islas vecinas. Los defensores de la ley disputan cuánto sube los precios, y en 2013 la GAO dijo que su costo exacto no se podía medir.'
        },
        source: { en: 'Merchant Marine Act of 1920, Sec. 27; Federal Reserve Bank of New York (2012); GAO (2013); New York City Bar Association.', es: 'Ley de la Marina Mercante de 1920, Sec. 27; Banco de la Reserva Federal de Nueva York (2012); GAO (2013); Colegio de Abogados de la Ciudad de Nueva York.' }
      } },
    { id: 'dependiente', x: 10, z: 36.4, name: { en: 'Clerk at the agro store', es: 'Dependiente del agrocentro' }, draw: () => personTex({ shirt: '#2f6f3a', pants: '#3a3a40', skin: '#c48a5e' }),
      lines: [
        { en: 'Abono, feed, wire, parts: all of it comes in a container from Jacksonville. You pay for the ship before you plant a single seed.', es: 'Abono, alimento, alambre, piezas: todo viene en un contenedor desde Jacksonville. Pagas el barco antes de sembrar una semilla.' },
        { en: 'Some farmers buy their grain from Canada now. It\'s cheaper to bring it from another country than from New Jersey.', es: 'Hay agricultores que ahora compran el grano de Canadá. Sale más barato traerlo de otro país que de New Jersey.' }
      ],
      card: {
        title: { en: 'The cost of farming', es: 'Lo que cuesta sembrar' },
        text: {
          en: 'A farmer in Puerto Rico pays the shipping on almost everything it takes to farm: fertilizer, feed, seed, fuel, machinery. The GAO found in 2013 that because of high Jones Act shipping costs, Puerto Rican farmers were buying grain from Canada rather than New Jersey. The same report noted that a federal price-fixing investigation of the shipping route ended with three of the four main carriers pleading guilty and paying about $46 million in fines.',
          es: 'Un agricultor en Puerto Rico paga el flete de casi todo lo que hace falta para sembrar: abono, alimento, semilla, combustible, maquinaria. La GAO halló en 2013 que, por el alto costo del transporte bajo la Ley Jones, agricultores puertorriqueños compraban grano de Canadá en vez de New Jersey. El mismo informe señaló que una investigación federal por fijación de precios en esa ruta terminó con tres de los cuatro principales navieros declarándose culpables y pagando cerca de $46 millones en multas.'
        },
        source: { en: 'GAO, Puerto Rico: Characteristics of the Island\'s Maritime Trade (2013).', es: 'GAO, Puerto Rico: Characteristics of the Island\'s Maritime Trade (2013).' }
      } },
    { id: 'marchanta', x: 23, z: 39.6, name: { en: 'A neighbor at the market', es: 'Una vecina en el mercado' }, draw: () => personTex({ dress: '#c8a0d8', longHair: true, hair: '#c9c2b8', skin: '#b07b52', bag: true }),
      lines: [
        { en: 'When I was a girl this whole valley fed the island. Now the supermarket sells plátanos from somewhere else.', es: 'Cuando yo era nena este valle entero alimentaba a la isla. Ahora el supermercado vende plátanos de otro lado.' },
        { en: 'Hay que sembrar, mijo. What we grow here, no ship can charge us for.', es: 'Hay que sembrar, mijo. Lo que sembramos aquí, ningún barco nos lo puede cobrar.' }
      ],
      card: {
        title: { en: 'Hay que sembrar', es: 'Hay que sembrar' },
        text: {
          en: 'Puerto Rico once grew much more of what it ate; over the 20th century, industrialization and imports pushed farming aside, until the island came to import most of its food. Hurricane María in 2017 wiped out about 80 percent of the value of the island\'s crops, and showed how fragile a food supply that depends on ships can be. Since then, small farmers, agroecology brigades, and community markets have pushed for food sovereignty: growing what the island eats, close to home.',
          es: 'Puerto Rico antes sembraba mucho más de lo que comía; durante el siglo 20, la industrialización y las importaciones arrinconaron la agricultura, hasta que la isla llegó a importar la mayor parte de su comida. El huracán María en 2017 acabó con cerca del 80 por ciento del valor de las cosechas de la isla, y demostró lo frágil que es una alimentación que depende de barcos. Desde entonces, pequeños agricultores, brigadas agroecológicas y mercados comunitarios luchan por la soberanía alimentaria: sembrar lo que la isla come, cerca de casa.'
        },
        source: { en: 'New York City Bar Association, Task Force on Puerto Rico; USDA.', es: 'Colegio de Abogados de la Ciudad de Nueva York, Comisión sobre Puerto Rico; USDA.' }
      } }
  ],

  objectives: [
    { id: 'harvest', type: 'sweep', count: 8, target: PLANTS[0],
      text: { en: 'Harvest the finca', es: 'Cosecha la finca' },
      sub: c => ({ en: `${c.swept}/8: plátanos, guineos, cocos, yautía, ñame`, es: `${c.swept}/8: plátanos, guineos, cocos, yautía, ñame` }),
      done: { en: 'A good harvest. Load the pickup by the path and head down to town.', es: 'Buena cosecha. Carga la guagua junto al camino y baja al pueblo.' } },
    { id: 'drive', type: 'reach', target: TRUCK, r: 1.6,
      text: { en: 'Load the pickup', es: 'Carga la guagua' }, sub: { en: 'Down the dirt path', es: 'Bajando por el camino de tierra' },
      done: { en: 'Down the mountain, curve after curve. First the agro store, and gas.', es: 'Montaña abajo, curva tras curva. Primero el agrocentro, y gasolina.' },
      onDone(api) { api.teleport(TOWN.x, TOWN.z, Math.PI); } },
    { id: 'supplies', type: 'load', count: 3, target: SUPPLIES[0],
      text: { en: 'Buy what the finca needs', es: 'Compra lo que necesita la finca' },
      sub: c => ({ en: `${c.loaded}/3: fertilizer, chicken feed, gas`, es: `${c.loaded}/3: abono, alimento, gasolina` }),
      done: { en: 'Everything you bought came on a ship. Now sell what you grew: the plaza del mercado is down the street.', es: 'Todo lo que compraste vino en barco. Ahora vende lo que sembraste: la plaza del mercado está calle abajo.' } },
    { id: 'market', type: 'place', count: 5, target: BUYERS[0],
      text: { en: 'Sell your harvest at the plaza del mercado', es: 'Vende tu cosecha en la plaza del mercado' },
      sub: c => ({ en: `${c.placed}/5 neighbors served`, es: `${c.placed}/5 vecinos atendidos` }) }
  ],

  victory: {
    caption: { en: 'Orocovis. The plaza del mercado.', es: 'Orocovis. La plaza del mercado.' },
    alt: { en: 'A market stall piled with plátanos, guineos, cocos, and viandas, a jíbaro in a pava behind it, neighbors buying, green mountains beyond', es: 'Un puesto de mercado lleno de plátanos, guineos, cocos y viandas, un jíbaro con pava detrás, vecinos comprando, montañas verdes al fondo' },
    title: { en: 'HAY QUE SEMBRAR', es: 'HAY QUE SEMBRAR' },
    text: {
      en: 'Puerto Rico imports about 85 percent of its food, and under the Jones Act nearly everything that comes from the mainland must ride U.S.-built, U.S.-flagged, U.S.-crewed ships. Critics, from farmers to the New York City Bar Association, say the law raises the cost of food, fuel, and everything a farm needs; one study estimated it cost the island $537 million in 2010 alone. The shipping industry disputes those costs. In 2017, after Hurricane María, the law was waived for just ten days. But up in the mountains, a jíbaro\'s harvest never touches the ship. Every plátano grown on the island is a little piece of sovereignty.',
      es: 'Puerto Rico importa cerca del 85 por ciento de su comida, y bajo la Ley Jones casi todo lo que viene de Estados Unidos tiene que viajar en barcos construidos, abanderados y tripulados en Estados Unidos. Sus críticos, desde agricultores hasta el Colegio de Abogados de la Ciudad de Nueva York, dicen que la ley encarece la comida, el combustible y todo lo que necesita una finca; un estudio estimó que le costó a la isla $537 millones solo en 2010. La industria naviera disputa esos costos. En 2017, después del huracán María, la ley se suspendió por solo diez días. Pero allá arriba en la montaña, la cosecha de un jíbaro nunca toca el barco. Cada plátano sembrado en la isla es un pedacito de soberanía.'
    },
    source: { en: 'New York City Bar Association (2018); GAO (2013); Federal Reserve Bank of New York (2012).', es: 'Colegio de Abogados de la Ciudad de Nueva York (2018); GAO (2013); Banco de la Reserva Federal de Nueva York (2012).' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(2026);
      ['#6aa0d8', '#84b2e0', '#a8c8e8', '#d0dce8'].forEach((c, i) => r(c, 0, i * 10, W2, 10));
      for (let x = 0; x < W2; x++) { const y = 40 - 12 * Math.sin(x / 22 + 1) - 5 * Math.sin(x / 7); r('#4a7a4a', x, y, 1, 30); r('#3a6a3a', x, y + 8, 1, 22); }
      r('#8a2a2a', 0, 34, W2, 6); r('#d8d0c0', 10, 40, 3, 30); r('#d8d0c0', 178, 40, 3, 30);
      r('#b8b0a0', 0, 70, W2, 50);
      // the stall, piled high
      r('#8a6a44', 40, 76, 112, 30); r('#6b4a2e', 40, 76, 112, 3);
      for (let i = 0; i < 26; i++) { const x = 44 + (i * 17) % 104, y = 62 + (i % 3) * 5; r('#5a8a2a', x, y, 10, 5); r('#4a7a1a', x + 2, y + 1, 6, 1); }
      for (let i = 0; i < 10; i++) r('#a8b830', 60 + i * 8, 58, 6, 4);
      for (let i = 0; i < 6; i++) { g.fillStyle = '#6a7a2a'; g.beginPath(); g.arc(120 + i * 6, 64, 3.5, 0, 7); g.fill(); }
      for (let i = 0; i < 8; i++) r(i % 2 ? '#6a4a2a' : '#8a6a3a', 46 + i * 5, 68, 5, 4);
      r('#f3efe4', 70, 80, 52, 10); g.fillStyle = '#2f6f3a'; g.font = 'bold 6px monospace'; g.textBaseline = 'top'; g.fillText('DE LA FINCA', 74, 82);
      // the jíbaro in his pava behind the stall, neighbors in front
      r('#e8e0d0', 92, 44, 16, 16); r('#9c6a45', 95, 34, 10, 10); r('#d8c070', 88, 32, 24, 3); r('#d8c070', 94, 27, 12, 6); for (let x = 88; x < 112; x += 2) r('#e8d488', x, 35, 1, 2 + (x % 3));
      [[20, '#e0733c'], [30, '#3d9ad6'], [160, '#c8a0d8'], [172, '#2f6f5a']].forEach(([x, c]) => { r(c, x, 92, 10, 22); r('#b07b52', x + 2, 84, 6, 8); r('#1e1812', x + 1, 82, 8, 3); r('#e8dcc0', x + 9, 98, 5, 7); });
    }
  },
  defeat: { title: { en: 'STOPPED', es: 'DETENIDO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } }
};
});
