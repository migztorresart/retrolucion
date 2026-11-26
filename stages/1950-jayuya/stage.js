/* Chapter 4: Jayuya, October 30, 1950.
   This file only describes content: the town, its art, enemies, objectives, and screens.
   Placeholder art is drawn in code below; any texture function can be swapped for your own images. */
Retro.stage('1950-jayuya', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const FLAG = { x: 17.5, z: 10.5 };
/* Architecture, from photographs of Jayuya in 1950:
   - wooden houses on posts under zinc roofs, some with a porch roof on thin posts along the street
   - two-story stucco commercial buildings on the main street: a gallery of columns at street level,
     a balcony with a balustrade above, a flat roof with a cornice
   - a paved main street lined with tall wooden poles carrying double crossarms and many wires
   - the church: salmon stucco, a gabled front with a bell gable of three arches, a round window,
     an arched door; the plaza in front with white lamp posts with globe lights and concrete benches
   - steep green mountains right behind the town
   The street plan itself is still a reconstruction. */
// wooden houses: [x0, y0, x1, y1, porch side or null]  (porch side: 'n', 's', 'e', 'w')
const HOUSES = [[2, 2, 6, 4, 's'], [10, 2, 12, 4, 's'], [29, 2, 33, 4, 's'], [30, 19, 33, 23, 'n'],
  [11, 24, 15, 26, null], [21, 24, 26, 26, null], [30, 24, 33, 26, null]];
// two-story commercial buildings: [x0, y0, x1, y1, side facing the street]
const SHOPS = [[2, 8, 6, 13, 'e'], [2, 19, 6, 23, 'n'], [20, 19, 25, 23, 'n'], [23, 2, 26, 4, 's']];
let flagMesh = null;

/* ---------- wall art ---------- */
const HOUSE = [['#e7a9a1', '#3f7a5a'], ['#a9d6be', '#b0493b'], ['#ecd27a', '#2f5f8a'], ['#9cc3e0', '#7a4a2c'], ['#c9b0d8', '#3f7a5a']];
function shutters(g, x, y, w, h, col) {
  g.fillStyle = '#3a2a1c'; g.fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle = col; g.fillRect(x, y, w, h);
  g.fillStyle = shade(col, -.22); for (let i = y + 2; i < y + h; i += 3) g.fillRect(x, i, w, 1);
  g.fillStyle = shade(col, -.4); g.fillRect(x + (w / 2 | 0), y, 1, h);
}
function wallBase(g, base, trim) {
  g.fillStyle = base; g.fillRect(0, 0, 64, 64); speckle(g, 64, 64, base, 600, .12);
  g.fillStyle = shade(base, -.25); g.fillRect(0, 0, 64, 4);
  g.fillStyle = shade(base, .12); g.fillRect(0, 4, 64, 1);
  g.fillStyle = trim; g.fillRect(0, 56, 64, 8); speckle(g, 64, 8, trim, 40, .15, 0, 56);
  g.fillStyle = 'rgba(70,45,20,.12)';
  for (let i = 0; i < 5; i++) g.fillRect(rnd() * 64 | 0, 5, 1 + (rnd() * 2 | 0), 6 + rnd() * 20 | 0);
}
// a mountain-town house of the time: painted wooden planks, tall wooden persianas (louvered shutters),
// corner boards, and the house raised on posts (zocos) over the slope, dark underneath
function houseTex(base, sh, v) {
  const c = cv(64, 64), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 64, 52);
  for (let y = 0; y < 52; y += 5) { g.fillStyle = shade(base, -.14); g.fillRect(0, y, 64, 1); g.fillStyle = shade(base, .06); g.fillRect(0, y + 1, 64, 1); }
  speckle(g, 64, 52, base, 160, .08);
  g.fillStyle = shade(base, -.2); g.fillRect(0, 0, 3, 52); g.fillRect(61, 0, 3, 52); g.fillRect(0, 0, 64, 3);
  if (v === 0) { shutters(g, 9, 12, 14, 30, sh); shutters(g, 41, 12, 14, 30, sh); }
  else { shutters(g, 22, 10, 20, 42, sh); g.fillStyle = '#d9c9a0'; g.fillRect(38, 30, 2, 3); }
  g.fillStyle = '#5a4630'; g.fillRect(0, 50, 64, 3);
  g.fillStyle = '#1c1610'; g.fillRect(0, 53, 64, 11);
  g.fillStyle = '#4a3a28'; [3, 21, 40, 58].forEach(x => g.fillRect(x, 53, 4, 11));
  return tex(c);
}
// corrugated zinc roofing, weathered with rust
function zincTex() {
  const c = cv(32, 32), g = c.getContext('2d');
  for (let x = 0; x < 32; x++) { g.fillStyle = ['#9aa0a6', '#b8bec4', '#8a9096', '#787e84'][x % 4]; g.fillRect(x, 0, 1, 32); }
  for (let i = 0; i < 18; i++) { g.fillStyle = rnd() < .6 ? 'rgba(150,80,40,.55)' : 'rgba(110,60,30,.5)'; g.fillRect(rnd() * 32 | 0, rnd() * 32 | 0, 1 + (rnd() * 3 | 0), 1 + (rnd() * 4 | 0)); }
  return tex(c);
}
// two-story stucco commercial building: storefront doors below, balcony doors with persianas above
function shopTex(base, v) {
  const c = cv(64, 64), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 64, 64); speckle(g, 64, 64, base, 500, .1);
  g.fillStyle = shade(base, -.22); g.fillRect(0, 0, 64, 4); g.fillRect(0, 30, 64, 3);
  g.fillStyle = shade(base, .1); g.fillRect(0, 4, 64, 1);
  [8, 40].forEach(x => shutters(g, x, 9, 14, 19, '#3f7a5a'));
  [6, 26, 46].forEach(x => { g.fillStyle = '#2a1d14'; g.fillRect(x, 38, 13, 26); g.fillStyle = '#6b4a2e'; g.fillRect(x + 1, 39, 5, 25); g.fillRect(x + 7, 39, 5, 25); });
  if (v === 1) {
    g.fillStyle = '#f3efe4'; g.fillRect(4, 33, 56, 5);
    g.fillStyle = '#1a1a1a'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('JAYUYA MARKET', 6, 33);
  }
  return tex(c);
}
// the church in the plaza: salmon stucco, pilasters, arched louvered windows; the front with an arched door and round window
function churchTex(v) {
  const c = cv(64, 64), g = c.getContext('2d'), base = '#e8b8a0';
  g.fillStyle = base; g.fillRect(0, 0, 64, 64); speckle(g, 64, 64, base, 400, .08);
  g.fillStyle = shade(base, -.12); [0, 30, 60].forEach(x => g.fillRect(x, 0, 4, 64));
  g.fillStyle = '#d9d2c4'; g.fillRect(0, 56, 64, 8);
  if (v === 0) {
    [12, 42].forEach(x => { g.fillStyle = '#3a2e24'; g.fillRect(x, 18, 10, 22); g.beginPath(); g.arc(x + 5, 18, 5, Math.PI, 0); g.fill();
      g.fillStyle = '#8a7a6a'; for (let y = 16; y < 40; y += 3) g.fillRect(x + 1, y, 8, 1); });
  } else {
    g.fillStyle = shade(base, -.08); g.beginPath(); g.moveTo(14, 64); g.lineTo(14, 26); g.quadraticCurveTo(32, -4, 50, 26); g.lineTo(50, 64); g.fill();
    g.fillStyle = '#d6a888'; g.fillRect(20, 30, 24, 4);
    g.fillStyle = '#2a1d14'; g.fillRect(24, 40, 16, 24); g.beginPath(); g.arc(32, 40, 8, Math.PI, 0); g.fill();
    g.fillStyle = '#3a2e24'; g.beginPath(); g.arc(32, 18, 5, 0, 7); g.fill(); g.strokeStyle = '#d6a888'; g.lineWidth = 2; g.beginPath(); g.arc(32, 18, 6, 0, 7); g.stroke();
  }
  return tex(c);
}
// the bell gable above the church front: three arched openings
function belfryTex() {
  const c = cv(32, 32), g = c.getContext('2d'), base = '#e8b8a0';
  g.fillStyle = base; g.fillRect(0, 0, 32, 32); g.fillStyle = shade(base, -.15); g.fillRect(0, 0, 32, 3); g.fillRect(0, 29, 32, 3);
  [3, 12, 21].forEach((x, i) => { g.fillStyle = '#2a2018'; const w = i === 1 ? 8 : 7; g.fillRect(x, 12, w, 15); g.beginPath(); g.arc(x + w / 2, 12, w / 2, Math.PI, 0); g.fill(); });
  return tex(c);
}
function churchTexOld(v) {
  const c = cv(64, 64), g = c.getContext('2d'); wallBase(g, '#ebe4d2', '#9a8f7c');
  g.fillStyle = '#4a3a2c';
  if (v === 0) [14, 42].forEach(x => { g.fillRect(x, 20, 8, 22); g.beginPath(); g.arc(x + 4, 20, 4, Math.PI, 0); g.fill(); });
  else {
    g.fillRect(20, 26, 24, 30); g.beginPath(); g.arc(32, 26, 12, Math.PI, 0); g.fill();
    g.fillStyle = '#6b4a2e'; g.fillRect(22, 28, 9, 28); g.fillRect(33, 28, 9, 28);
    g.fillStyle = '#4a3a2c'; g.fillRect(31, 6, 2, 8); g.fillRect(28, 8, 8, 2);
  }
  return tex(c);
}
function policeTex(v) {
  const c = cv(64, 64), g = c.getContext('2d'); wallBase(g, '#a6b1b6', '#3c4a5a');
  if (v === 0) [10, 38].forEach(x => { g.fillStyle = '#1b2026'; g.fillRect(x, 18, 16, 22); g.fillStyle = '#7d8790'; for (let i = x + 2; i < x + 16; i += 4) g.fillRect(i, 18, 1, 22); });
  else {
    g.fillStyle = '#1f2f4d'; g.fillRect(12, 16, 40, 12);
    g.fillStyle = '#f3e7c9'; g.font = 'bold 8px monospace'; g.textBaseline = 'top'; g.fillText('CUARTEL', 15, 18);
    g.fillStyle = '#1b2026'; g.fillRect(20, 34, 24, 16);
    g.fillStyle = '#7d8790'; for (let i = 22; i < 44; i += 4) g.fillRect(i, 34, 1, 16);
  }
  return tex(c);
}
function postTex(v, burnt) {
  const c = cv(64, 64), g = c.getContext('2d');
  if (!burnt) {
    wallBase(g, '#e5c86e', '#7a5a3a');
    if (v === 0) { shutters(g, 8, 18, 16, 26, '#3f7a5a'); shutters(g, 40, 18, 16, 26, '#3f7a5a'); }
    else {
      g.fillStyle = '#1f2f4d'; g.fillRect(10, 8, 44, 11);
      g.fillStyle = '#f3e7c9'; g.font = 'bold 8px monospace'; g.textBaseline = 'top'; g.fillText('CORREO', 17, 10);
      shutters(g, 22, 24, 20, 32, '#3f7a5a');
    }
  } else {
    g.fillStyle = '#2b2420'; g.fillRect(0, 0, 64, 64); speckle(g, 64, 64, '#2b2420', 700, .18);
    g.fillStyle = '#120d0b'; g.fillRect(8, 18, 16, 26); g.fillRect(40, 18, 16, 26);
    g.fillStyle = '#ff7a1c';
    for (let i = 0; i < 14; i++) { const x = rnd() * 64 | 0, y = rnd() * 64 | 0; g.fillRect(x, y, 1, 3 + rnd() * 6 | 0); g.fillRect(x, y, 3, 1); }
    g.fillStyle = 'rgba(255,140,40,.55)'; g.fillRect(10, 38, 12, 6); g.fillRect(42, 38, 12, 6);
  }
  return tex(c);
}
function monteTex() {
  const c = cv(64, 64), g = c.getContext('2d');
  g.fillStyle = '#244a2e'; g.fillRect(0, 0, 64, 64);
  const greens = ['#2f5d3a', '#3d7444', '#4f8a4a', '#1d3d26', '#5e9a52'];
  for (let i = 0; i < 90; i++) { g.fillStyle = greens[rnd() * greens.length | 0]; g.beginPath(); g.arc(rnd() * 64, rnd() * 64, 2 + rnd() * 6, 0, 7); g.fill(); }
  return tex(c);
}
function treeTex() {
  const c = cv(32, 48), g = c.getContext('2d');
  g.fillStyle = '#5a3d28'; g.fillRect(14, 22, 4, 26);
  const cols = ['#c8372d', '#e0562e', '#a82a22', '#3d7444'];
  for (let i = 0; i < 70; i++) { g.fillStyle = cols[rnd() * cols.length | 0]; g.beginPath(); g.arc(16 + (rnd() - .5) * 26, 14 + (rnd() - .5) * 14, 2 + rnd() * 3, 0, 7); g.fill(); }
  return tex(c);
}

/* ---------- the stage ---------- */
return {
  seed: 1950,
  stageLabel: { en: 'Jayuya<br>30 Oct 1950', es: 'Jayuya<br>30 oct 1950' },
  briefing: {
    en: 'With Blanca Canales and the Nationalists, take the police station, reach the post office, and raise the Puerto Rican flag in the plaza. When the National Guard arrives, hold the plaza until the flag is up.',
    es: 'Con Blanca Canales y los nacionalistas, toma el cuartel de la policía, llega al correo e iza la bandera de Puerto Rico en la plaza. Cuando llegue la Guardia Nacional, defiende la plaza hasta que la bandera esté arriba.'
  },
  music: { play: 'plena', win: 'danza', lose: 'lament' },
  sky: { top: '#6fa6c4', horizon: '#dcd6b4', ridges: [['#7f9a86', 112, 26, 2], ['#5a8460', 122, 22, 3], ['#3f6a47', 132, 10, 6]] },
  fog: { color: '#d6d3b3', near: 5, far: 24 },

  intro: {
    name: 'BLANCA CANALES',
    lines: [
      { en: 'Social worker and Nationalist leader, born in Jayuya in 1906.', es: 'Trabajadora social y líder nacionalista, nacida en Jayuya en 1906.' },
      { en: 'On October 30, 1950, she led the uprising in her hometown.', es: 'El 30 de octubre de 1950 dirigió el levantamiento en su pueblo natal.' }
    ],
    alt: 'Digitized portrait of Blanca Canales',
    portrait: window.JAYUYA_PORTRAIT,
    // fallback if the photo is missing: an original drawing
    lum(x, y) {
      const E = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
      let v = .84 - y / 300;
      const ridge = 70 + 9 * Math.sin(x / 14) + 5 * Math.sin(x / 5.5); if (y > ridge) v = .42 - (y - ridge) * .003;
      if (Math.abs(x - 92) < 1 && y > 13) v = .88;                                     // the flagpole
      if (E(x, y, 50, 122, 42, 32)) v = .2 + (50 - x) / 300;                           // the dark dress
      if (y > 86 && y < 104 && Math.abs(x - 50) < 16 - (y - 86) * .7) v = .9;           // the white collar
      if (Math.abs(x - 50) < 6 && y > 78 && y < 90) v = .55 + (50 - x) / 90;            // the neck
      if (E(x, y, 64, 56, 7, 7)) v = .1;                                               // the bun
      if (E(x, y, 50, 64, 15, 19) && y < 60) v = .11;                                  // the hair, swept back
      const face = E(x, y, 49, 67, 13, 17) && y >= 55;
      if (face) v = .6 + (47 - x) / 70;
      if (face && y > 63 && y < 66 && Math.abs(Math.abs(x - 49) - 5) < 2) v = .14;      // the eyes
      if (face && y > 61 && y < 62.5 && Math.abs(Math.abs(x - 49) - 5) < 3) v = .25;    // the brows
      if (face && Math.abs(x - 49) < 4 && y > 75 && y < 77) v = .32;                    // the mouth
      if (face && Math.abs(x - 48) < 1 && y > 66 && y < 73) v = .45;                    // the line of the nose
      if (E(x, y, 36.5, 70, 1.2, 1.6) || E(x, y, 61.5, 70, 1.2, 1.6)) v = .95;          // small earrings
      return v;
    }
  },

  // Town layout (approximate placeholder). Legend: M mountain edge, H house, C church, P police station,
  // O post office, . street, , plaza tiles, q station floor, g grass.
  map: {
    W: 36, H: 30, solid: 'HMCPOS', heights: { H: 1.05, S: 2.0, C: 1.6, P: 1.3, O: 1.25, M: 2.2 },
    layout(G) {
      G.rect(1, 16, 34, 17, '.'); G.rect(17, 1, 18, 28, '.'); G.rect(4, 6, 32, 6, '.');
      G.rect(8, 6, 8, 26, '.'); G.rect(28, 6, 28, 26, '.');
      G.rect(12, 7, 23, 14, ',');
      G.rect(14, 2, 21, 5, 'C');
      HOUSES.forEach((r, i) => G.rect(r[0], r[1], r[2], r[3], 'H', i % 5));
      SHOPS.forEach((r, i) => G.rect(r[0], r[1], r[2], r[3], 'S', i % 4));
      G.rect(25, 9, 31, 14, 'P'); G.rect(26, 10, 30, 13, 'q'); G.rect(25, 11, 25, 12, 'q');
      G.rect(12, 19, 16, 22, 'O'); G.rect(12, 18, 16, 18, '.');
      G.border('M');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x], h = ((x * 73856093) ^ (y * 19349663) ^ (di * 83492791)) >>> 0;
      if (ch === 'H') return 'H' + G.colorIdx[y][x] + '_' + (h % 3 === 0 ? 1 : 0);
      if (ch === 'M') return 'M_' + (h % 2);
      if (ch === 'O') return 'O_' + (di === 0 && x === 14 ? 1 : 0);
      if (ch === 'P') return 'P_' + (di === 2 && (y === 10 || y === 13) ? 1 : 0);
      if (ch === 'C') return 'C_' + (di === 1 && (x === 17 || x === 18) ? 1 : 0);
      if (ch === 'S') return 'S' + G.colorIdx[y][x] + '_' + (x === 22 && y === 19 && di === 0 ? 1 : 0);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      if (ch === ',') { g.fillStyle = '#e2ddd0'; g.fillRect(px, py, T, T); speckle(g, T, T, '#e2ddd0', 10, .08, px, py); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(px, py, T, 1); g.fillRect(px, py, 1, T); }
      else if (ch === '.') { g.fillStyle = '#bdb8ac'; g.fillRect(px, py, T, T); speckle(g, T, T, '#bdb8ac', 16, .14, px, py); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(px, py, T, 1); }
      else if (ch === 'q') { g.fillStyle = '#7b5535'; g.fillRect(px, py, T, T); g.fillStyle = '#5e3f26'; for (let i = 3; i < T; i += 4) g.fillRect(px, py + i, T, 1); }
      else { g.fillStyle = '#5d8a3c'; g.fillRect(px, py, T, T); speckle(g, T, T, '#5d8a3c', 18, .22, px, py); }
    }
  },

  textures() {
    const T = {};
    HOUSE.forEach((p, i) => { T['H' + i + '_0'] = houseTex(p[0], p[1], 0); T['H' + i + '_1'] = houseTex(p[0], p[1], 1); });
    T.C_0 = churchTex(0); T.C_1 = churchTex(1); T.belfry = belfryTex();
    ['#f3efe4', '#e8dcc0', '#d8e4e0', '#f0e0b8'].forEach((b, i) => { T['S' + i + '_0'] = shopTex(b, 0); T['S' + i + '_1'] = shopTex(b, 1); });
    T.P_0 = policeTex(0); T.P_1 = policeTex(1);
    T.O_0 = postTex(0); T.O_1 = postTex(1);
    T.M_0 = monteTex(); T.M_1 = monteTex();
    T.burnt_0 = postTex(0, true); T.burnt_1 = postTex(1, true);
    T.tree = treeTex(); T.zinc = zincTex();
    return T;
  },
  decor: [[12.5, 7.5], [23.5, 7.5], [12.5, 14.5], [23.5, 14.5], [10.5, 9.5], [33.5, 11.5], [4.5, 25.5]]
    .map(([x, z]) => ({ tex: 'tree', x, z, w: 1.3, h: 1.95 })),

  enemyTypes: {
    police: { uniform: '#b9a57a', trousers: '#8f7d58', cap: '#2c2f3a', skin: '#b07b52' },
    guard: { uniform: '#5f6b3e', trousers: '#4c5532', cap: '#4a5230', skin: '#9c6a45', helmet: true }
  },
  start: { x: 3.5, z: 27.5, yaw: 0, ammo: 24 },
  enemies: [
    [27, 11, 'police', 'station'], [29, 10, 'police', 'station'], [30, 12, 'police', 'station'], [28, 13, 'police', 'station'],
    [8, 15, 'police'], [12, 17, 'police'], [22, 16, 'police'], [28, 21, 'police'], [24, 6, 'police'], [5, 16, 'police'],
    [17, 23, 'police'], [10, 6, 'police'], [32, 17, 'police'], [33, 7, 'police'], [14, 8, 'police'], [21, 13, 'police']
  ],
  pickups: [[7, 25, 'ammo'], [19, 18, 'ammo'], [26, 7, 'ammo'], [34, 15, 'ammo'], [3, 15, 'ammo'],
    [8, 10, 'health'], [25, 17, 'health'], [12, 7, 'health'], [27, 15, 'health']],

  setup(api) {
    const { scene, P3 } = api;
    // zinc roofs on the wooden houses, ridge along the longer side; porch roofs on thin posts where a house fronts a street
    HOUSES.forEach(([x0, y0, x1, y1, porch], i) => {
      const along = (x1 - x0) >= (y1 - y0) ? 'x' : 'z';
      P3.gable({ x0, z0: y0, x1: x1 + 1, z1: y1 + 1, y: 1.05, rise: .5, overhang: .25, axis: along, tex: 'zinc', repeat: [4, 2], endColor: HOUSE[i % 5][0] });
      if (!porch) return;
      const horiz = porch === 'n' || porch === 's', len = horiz ? x1 - x0 + 1 : y1 - y0 + 1;
      const cx = horiz ? (x0 + x1 + 1) / 2 : (porch === 'e' ? x1 + 1.35 : x0 - .35), cz = horiz ? (porch === 's' ? y1 + 1.35 : y0 - .35) : (y0 + y1 + 1) / 2;
      P3.box({ x: cx, z: cz, y: .88, w: horiz ? len : .8, h: .04, d: horiz ? .8 : len, tex: 'zinc', repeat: [3, 1], rotX: horiz ? (porch === 's' ? .18 : -.18) : 0, rotZ: horiz ? 0 : (porch === 'e' ? -.18 : .18) });
      for (let k = 0; k <= len; k += Math.max(1, len / 3)) {
        const px = horiz ? x0 + k + .05 : cx + (porch === 'e' ? .3 : -.3), pz = horiz ? cz + (porch === 's' ? .3 : -.3) : y0 + k + .05;
        P3.box({ x: px, z: pz, w: .06, h: .9, d: .06, color: '#e6dcc6' });
      }
    });
    // two-story shops: columns at street level, a balcony with a balustrade, a cornice on the flat roof
    SHOPS.forEach(([x0, y0, x1, y1, side]) => {
      const horiz = side === 'n' || side === 's', len = horiz ? x1 - x0 + 1 : y1 - y0 + 1, out = .5;
      const fx = horiz ? (x0 + x1 + 1) / 2 : (side === 'e' ? x1 + 1 + out / 2 : x0 - out / 2);
      const fz = horiz ? (side === 's' ? y1 + 1 + out / 2 : y0 - out / 2) : (y0 + y1 + 1) / 2;
      const W = horiz ? len : out, D = horiz ? out : len;
      P3.box({ x: fx, z: fz, y: .98, w: W, h: .07, d: D, color: '#d9d2c4' });
      const rail = (o, y, h) => P3.box({ x: fx + (horiz ? 0 : o), z: fz + (horiz ? o : 0), y, w: horiz ? len : .05, h, d: horiz ? .05 : len, color: '#f3efe4' });
      const edge = (side === 's' || side === 'e') ? out / 2 - .03 : -out / 2 + .03;
      rail(edge, 1.36, .05); rail(edge, 1.05, .04);
      for (let k = .12; k < len; k += .2) P3.box({ x: horiz ? x0 + k : fx + edge, z: horiz ? fz + edge : y0 + k, y: 1.05, w: .04, h: .31, d: .04, color: '#f3efe4' });
      for (let k = 0; k <= len; k += len / Math.max(2, Math.round(len / 1.5))) P3.cyl({ x: horiz ? x0 + k : fx + edge, z: horiz ? fz + edge : y0 + k, r: .06, h: .98, color: '#efe8d8', seg: 8 });
      P3.box({ x: (x0 + x1 + 1) / 2, z: (y0 + y1 + 1) / 2, y: 2.0, w: x1 - x0 + 1.15, h: .1, d: y1 - y0 + 1.15, color: '#d9d2c4' });
    });
    // the church: gabled front, bell gable of three arches on top, cross
    P3.gable({ x0: 14, z0: 2, x1: 22, z1: 6, y: 1.6, rise: .9, overhang: .08, axis: 'z', color: '#a9a49a', endColor: '#e8b8a0' });
    P3.box({ x: 18, z: 5.95, y: 2.35, w: 1.5, h: .9, d: .2, tex: 'belfry' });
    P3.gable({ x0: 17.25, z0: 5.85, x1: 18.75, z1: 6.05, y: 3.25, rise: .35, overhang: .04, axis: 'z', color: '#d6a888', endColor: '#e8b8a0' });
    P3.box({ x: 18, z: 5.95, y: 3.6, w: .05, h: .38, d: .05, color: '#d9d2be' }); P3.box({ x: 18, z: 5.95, y: 3.8, w: .22, h: .05, d: .05, color: '#d9d2be' });
    // the plaza: white lamp posts with globe lights, concrete benches
    [[13, 7.6], [22.5, 7.6], [13, 14.2], [22.5, 14.2], [15.5, 7.6], [20, 7.6]].forEach(([x, z]) => {
      P3.cyl({ x, z, r: .07, r2: .09, h: 1.2, color: '#efe8d8', seg: 8 }); P3.ball({ x, z, y: 1.18, r: .12, color: '#fbf6e8' });
    });
    [[14.5, 9.5, 0], [21, 9.5, 0], [14.5, 12.5, 0], [21, 12.5, 0]].forEach(([x, z]) => P3.box({ x, z, w: .9, h: .2, d: .28, color: '#d9d2c4' }));
    // tall wooden poles with double crossarms and many wires, on both sides of the main street
    const poles = [3.5, 9.5, 15.5, 21.5, 27.5, 33.5];
    [15.6, 18.2].forEach(z => {
      poles.forEach(x => { P3.cyl({ x, z, r: .05, h: 2.4, color: '#5a4630', seg: 6 }); [2.2, 1.95].forEach(y => P3.box({ x, z, y, w: .7, h: .05, d: .05, color: '#4a3a28' })); });
      for (let i = 0; i < poles.length - 1; i++) [2.22, 1.97].forEach(y => [-.3, -.1, .1, .3].forEach(o => P3.sag([poles[i] + o, y, z], [poles[i + 1] + o, y, z], .16)));
    });
    const pole = new THREE.Mesh(new THREE.BoxGeometry(.06, 2.1, .06), new THREE.MeshBasicMaterial({ color: '#d9d4c4' }));
    pole.position.set(FLAG.x, 1.05, FLAG.z); scene.add(pole);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(.5, .14, .5), new THREE.MeshBasicMaterial({ color: '#8a8070' }));
    plinth.position.set(FLAG.x, .07, FLAG.z); scene.add(plinth);
    flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(.6, .4), new THREE.MeshBasicMaterial({ map: tex(U.flagCanvas()), side: THREE.DoubleSide }));
    scene.add(flagMesh);
  },
  reset() { flagMesh.position.set(FLAG.x + .31, .35, FLAG.z); },

  objectives: [
    { type: 'clear', tag: 'station', target: { x: 25.5, z: 12 },
      text: { en: 'Take the police station', es: 'Toma el cuartel de la policía' },
      sub: c => ({ en: `${c.left} officer${c.left === 1 ? '' : 's'} inside`, es: c.left === 1 ? 'Queda 1 policía adentro' : `Quedan ${c.left} policías adentro` }),
      done: { en: 'Police station taken. Head to the post office.', es: 'Cuartel tomado. Ve al correo.' } },
    { type: 'hold', target: { x: 14.5, z: 18.4 }, r: 1.6, seconds: 3, press: 6, pressSound: 'burn', pressLabel: { en: 'Set fire', es: 'Prende fuego' },
      text: { en: 'Set fire to the post office', es: 'Prende fuego al correo' },
      sub: c => c.progress > 0 ? { en: `Catching: ${Math.round(c.progress * 100)}%`, es: `Prendiendo: ${Math.round(c.progress * 100)}%` } : { en: 'South of the plaza. Stand at the door and press Set fire.', es: 'Al sur de la plaza. Párate en la puerta y oprime Prende fuego.' },
      done: { en: 'The post office is burning. Raise the flag in the plaza.', es: 'El correo arde. Iza la bandera en la plaza.' },
      onDone(api) {
        api.wallKeys('O_').forEach(k => api.setWall(k, api.wallTex('burnt_' + k.slice(2))));
        api.addFire([[12.5, 18.92], [14.5, 18.92], [16.5, 18.92], [17.08, 20.5], [11.92, 21], [13.5, 23.08]]);
        api.playMusic('plenaFast', true);
      } },
    { type: 'hold', target: FLAG, r: 1.1, seconds: 6,
      text: { en: 'Raise the flag in the plaza', es: 'Iza la bandera en la plaza' },
      sub: c => c.progress > 0 ? { en: `Flag ${Math.round(c.progress * 100)}% raised`, es: `Bandera izada: ${Math.round(c.progress * 100)}%` } : { en: 'Stand at the flagpole', es: 'Párate junto al asta' },
      startMsg: { en: 'National Guard incoming. Hold the plaza.', es: 'Viene la Guardia Nacional. Defiende la plaza.' },
      onStart(api) { [[6, 17], [31, 6], [18, 27], [23, 16]].forEach(([x, y]) => api.addEnemy(x, y, 'guard', null, true)); },
      onProgress(p) { flagMesh.position.y = .35 + p * 1.5; } }
  ],

  victory: {
    caption: { en: 'Jayuya. October 30, 1950.', es: 'Jayuya. 30 de octubre de 1950.' },
    alt: 'The Puerto Rican flag raised over the plaza in Jayuya, with the church and mountains behind and a crowd below',
    title: 'PUERTO RICO LIBRE',
    text: {
      en: 'Blanca Canales proclaims the Free Republic of Puerto Rico from the plaza. The rebels held Jayuya for three days before the National Guard, backed by U.S. aircraft, retook the town.',
      es: 'Blanca Canales proclama la República Libre de Puerto Rico desde la plaza. Los rebeldes controlaron Jayuya durante tres días, hasta que la Guardia Nacional, apoyada por aviones de Estados Unidos, retomó el pueblo.'
    },
    draw(g, U) {
      const { rnd, shade } = U, W2 = 192, H2 = 120;
      const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
      U.reseed(30101950);
      ['#5f9cc0', '#74aac6', '#8db8c8', '#a9c6c4', '#c7d1bb', '#e3d9b0'].forEach((col, i) => R(col, 0, i * 11, W2, 11));
      [[22, 14], [128, 9], [160, 22]].forEach(([x, y]) => { R('#f1ead6', x, y, 22, 3); R('#f1ead6', x + 4, y - 2, 12, 2); });
      const ridge = (col, base, amp, f, ph) => {
        for (let x = 0; x < W2; x++) {
          const t = x / W2 * Math.PI * 2;
          const h = amp * (.6 * Math.sin(t * f + ph) + .3 * Math.sin(t * f * 2.3 + ph * 2) + .1 * Math.sin(t * f * 5.7));
          R(col, x, (base - amp - h) | 0, 1, H2);
        }
      };
      ridge('#7f9a86', 58, 18, 1.4, 1); ridge('#5a8460', 68, 12, 2.4, 3); ridge('#3f6a47', 76, 5, 5, 2);
      const house = (x, y, w, base, sh) => {
        R(base, x, y, w, 82 - y); R(shade(base, -.25), x, y, w, 2);
        for (let wx = x + 4; wx + 6 <= x + w - 2; wx += 11) { R('#3a2a1c', wx - 1, y + 7, 8, 12); R(sh, wx, y + 8, 6, 10); R(shade(sh, -.3), wx + 3, y + 8, 1, 10); }
      };
      house(0, 52, 40, '#e7a9a1', '#3f7a5a'); house(40, 58, 26, '#a9d6be', '#b0493b');
      house(128, 56, 28, '#ecd27a', '#2f5f8a'); house(156, 50, 36, '#9cc3e0', '#7a4a2c');
      // the church: salmon stucco, gabled front, bell gable of three arches, round window, arched door
      g.fillStyle = '#e8b8a0'; g.beginPath(); g.moveTo(70, 82); g.lineTo(70, 46); g.lineTo(97, 30); g.lineTo(124, 46); g.lineTo(124, 82); g.fill();
      R('#d6a888', 70, 46, 54, 2); R('#c99a80', 120, 46, 4, 36);
      R('#e8b8a0', 88, 16, 18, 16); R('#d6a888', 86, 14, 22, 3); R('#d6a888', 88, 30, 18, 2);
      [90, 96, 102].forEach(x => { R('#2a2018', x, 20, 4, 9); R('#2a2018', x + 1, 19, 2, 1); });
      R('#d9d2be', 96, 4, 2, 10); R('#d9d2be', 93, 7, 8, 2);
      R('#3a2e24', 94, 40, 6, 6); R('#d6a888', 93, 39, 8, 1);
      R('#2a1d14', 91, 62, 12, 20); R('#2a1d14', 93, 60, 8, 2);
      [76, 112].forEach(x => { R('#3a2e24', x, 54, 5, 12); R('#3a2e24', x + 1, 53, 3, 1); });
      // white lamp posts with globe lights
      [[62, 66], [132, 66]].forEach(([x, y]) => { R('#efe8d8', x, y, 3, 22); R('#fbf6e8', x - 1, y - 4, 5, 4); });
      R('#bdb8ac', 0, 82, W2, 6);
      for (let y = 88, row = 0; y < H2; y += 5, row++) for (let x = -(row % 2) * 6, col = 0; x < W2; x += 12, col++) R((col + row) % 2 ? '#d6d0c2' : '#e2ddd0', x, y, 12, 5);
      [[24, 64], [168, 62]].forEach(([tx, ty]) => {
        R('#5a3d28', tx - 1, ty + 4, 3, 22);
        const cols = ['#c8372d', '#e0562e', '#a82a22', '#3d7444', '#f07a3c'];
        for (let i = 0; i < 90; i++) { g.fillStyle = cols[rnd() * cols.length | 0]; g.fillRect(tx + (rnd() - .5) * 30 | 0, ty + (rnd() - .5) * 14 | 0, 2, 2); }
      });
      R('#8a8070', 50, 98, 16, 6); R('#6f6658', 50, 103, 16, 1);
      R('#ece6d6', 57, 8, 2, 90); R('#b9b2a0', 58, 8, 1, 90); R('#e3b23c', 56, 6, 4, 3);
      const fl = U.flagCanvas();
      for (let sx = 0; sx < 30; sx++) g.drawImage(fl, sx, 0, 1, 20, 59 + sx, 10 + Math.round(Math.sin(sx / 30 * Math.PI * 2) * 1.6 + sx * .08), 1, 20);
      const crowd = ['#1f2f4d', '#2b4168', '#17223a'];
      for (let i = 0; i < 26; i++) {
        const x = (i * 7.4 + rnd() * 4) | 0, h = 10 + rnd() * 8 | 0, y = H2 - h, col = crowd[rnd() * 3 | 0];
        R(col, x, y + 4, 7, h); R(col, x + 1, y, 5, 5);
        if (rnd() < .35) R(col, x + (rnd() < .5 ? 0 : 6), y - 7, 1, 9);
        if (rnd() < .08) { R('#c8372d', x + 6, y - 10, 4, 3); R('#3d9ad6', x + 6, y - 10, 1, 3); R(col, x + 6, y - 10, 1, 12); }
      }
    }
  },
  defeat: {
    title: { en: 'WOUNDED', es: 'HERIDO' },
    text: { en: 'You were wounded. The column falls back toward Coabey to regroup.', es: 'Estás herido. La columna se repliega hacia Coabey para reagruparse.' }
  }
};
});
