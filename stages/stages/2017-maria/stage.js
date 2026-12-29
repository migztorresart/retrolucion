/* Chapter: Hurricane María, Toa Baja, September 2017. A rescue with no enemies.
   The day after the storm, the streets of a Toa Baja neighborhood are flooded and the power is out
   across the island. Wade through the water, find neighbors stranded on porches and a car roof, and
   bring them to the shelter at the school; then carry insulin to an elderly neighbor, all before dark.
   Downed power lines spark in the water. The neighborhood and its people are composites. */
Retro.stage('2017-maria', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const shadeHex = h => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.round(v * .85)); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };
let carrying = false;
/* Architecture, from photographs of flooded neighborhoods in Toa Baja and Cataño after María:
   - two-story houses with an upper floor of painted corrugated zinc over a concrete ground floor on posts,
     louvered windows, some windows boarded with X-shaped planks
   - concrete houses with flat roofs, Miami windows, rejas, water tanks
   - roofs torn off down to the wooden rafters; others intact or under blue tarps
   - low concrete fence walls with pillars and chain-link; wooden poles leaning, painted turquoise at the base,
     cables tangled and hanging low
   - blue barrels and pallets floating; a backhoe ferrying neighbors through the water; a room torn off a house */
// houses: [x0, y0, colorIndex, type]  type 'Z' = zinc over concrete, 'H' = concrete; each 3 x 3 tiles, filled in by layout()
const HOUSES_LIST = [];
const ZINC = ['#4fb8c8', '#a86ab8', '#e0733c', '#e8c24a', '#5aa8d8'];

/* ---------- walls ---------- */
// concrete houses of the urbanización: flat roof slab, rejas on the windows, mud line where the water rose
const HOUSE = ['#e8c9a0', '#bcd9c4', '#f0dc8c', '#a9c8e0', '#e6b0a8'];
function houseTex(base, gate) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r(base, 0, 0, 64, 64); speckle(g, 64, 64, base, 500, .1);
  r(shade(base, -.3), 0, 0, 64, 5); r(shade(base, .1), 0, 5, 64, 1);
  // "Miami" windows: horizontal aluminum louvers, behind rejas with curled decorative bars
  const miami = (x, y, w, h) => { r('#3a4048', x, y, w, h); for (let k = y + 1; k < y + h - 1; k += 2) { r('#b8bfc6', x + 1, k, w - 2, 1); } };
  const reja = (x, y, w, h) => {
    r('#f2efe8', x, y, w, 1); r('#f2efe8', x, y + h - 1, w, 1); r('#f2efe8', x, y, 1, h); r('#f2efe8', x + w - 1, y, 1, h);
    for (let i = x + 4; i < x + w - 2; i += 6) { r('#f2efe8', i, y, 1, h); }
    g.strokeStyle = '#f2efe8'; g.lineWidth = 1;
    for (let i = x + 4; i < x + w - 4; i += 6) { g.beginPath(); g.arc(i + 3, y + h / 2, 2, 0, Math.PI * 2); g.stroke(); }
  };
  if (gate) { r('#2a2f36', 14, 14, 36, 50); r('#6b6e72', 16, 52, 32, 12); reja(14, 14, 36, 50); }
  else { miami(8, 16, 18, 16); reja(8, 16, 18, 16); miami(38, 16, 18, 16); reja(38, 16, 18, 16); }
  r('rgba(90,70,40,.45)', 0, 40, 64, 24); r('#6b5a3a', 0, 39, 64, 2);
  for (let i = 0; i < 6; i++) r('rgba(70,55,30,.35)', rnd() * 64, 41, 2, 4 + rnd() * 10);
  return tex(c);
}
// a two-story public school in concrete, with rows of Miami windows on each floor
// zinc upper floor painted bright, louvered or boarded windows; concrete ground floor open between posts
function zincHouseTex(col, boarded) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r(col, 0, 0, 64, 34); for (let x = 0; x < 64; x += 3) { r(shade(col, -.18), x, 0, 1, 34); r(shade(col, .08), x + 1, 0, 1, 34); }
  const win = x => {
    if (boarded) { r('#e6e1d4', x, 8, 18, 18); g.strokeStyle = '#a8794a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 18, 26); g.moveTo(x + 18, 8); g.lineTo(x, 26); g.stroke(); }
    else { r('#3a4048', x, 8, 14, 18); for (let k = 9; k < 26; k += 2) r(shade(col, -.3), x + 1, k, 12, 1); }
  };
  win(8); win(40);
  r('#9c968a', 0, 34, 64, 3);
  r('#1e2226', 0, 37, 64, 27);
  [0, 30, 59].forEach(x => r('#cfcabe', x, 37, 5, 27));
  g.strokeStyle = 'rgba(200,200,200,.5)'; g.lineWidth = 1;
  for (let k = -27; k < 64; k += 4) { g.beginPath(); g.moveTo(k, 37); g.lineTo(k + 27, 64); g.stroke(); g.beginPath(); g.moveTo(k + 27, 37); g.lineTo(k, 64); g.stroke(); }
  r('rgba(70,60,40,.5)', 0, 48, 64, 16);
  return tex(c);
}
function chainTex() {
  const c = cv(16, 16), g = c.getContext('2d');
  g.strokeStyle = '#b8bcc0'; g.lineWidth = 1;
  for (let k = -16; k < 16; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 16, 16); g.stroke(); g.beginPath(); g.moveTo(k + 16, 0); g.lineTo(k, 16); g.stroke(); }
  return tex(c);
}
function woodRoomTex() {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g);
  for (let y = 0; y < 32; y += 4) { r('#c98a5a', 0, y, 32, 3); r('#a86a3e', 0, y + 3, 32, 1); }
  r('#f2efe8', 8, 6, 16, 16); r('#3a4048', 9, 7, 6, 6); r('#3a4048', 17, 7, 6, 6); r('#3a4048', 9, 15, 6, 6); r('#3a4048', 17, 15, 6, 6);
  return tex(c);
}
function schoolTex(v) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#e9e3d2', 0, 0, 64, 64); speckle(g, 64, 64, '#e9e3d2', 400, .1);
  r('#2f5f8a', 0, 2, 64, 4); r('#c9c2b0', 0, 31, 64, 2);
  const miami = (x, y, w, h) => { r('#3a4048', x, y, w, h); for (let k = y + 1; k < y + h - 1; k += 2) r('#b8bfc6', x + 1, k, w - 2, 1); };
  if (v === 0) [4, 24, 44].forEach(x => { miami(x, 10, 16, 14); miami(x, 38, 16, 14); });
  else if (v === 1) {
    r('#2f5f8a', 8, 16, 48, 11); g.fillStyle = '#f3e7c9'; g.font = 'bold 8px monospace'; g.textBaseline = 'top'; g.fillText('ESCUELA', 14, 18);
    r('#3a4048', 22, 34, 20, 30);
  } else {
    r('#efe6cf', 4, 16, 56, 14); r('#c8372d', 4, 16, 56, 2); r('#c8372d', 4, 28, 56, 2);
    g.fillStyle = '#c8372d'; g.font = 'bold 8px monospace'; g.textBaseline = 'top'; g.fillText('REFUGIO', 13, 19);
    r('#3a4048', 10, 38, 18, 16); r('#3a4048', 36, 38, 18, 16);
  }
  r('#cfc6b0', 0, 58, 64, 6);
  return tex(c);
}
// María stripped the island's trees of their leaves
function bareTreesTex() {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#5c6a5a', 0, 0, 64, 64);
  g.strokeStyle = '#4a3a2c'; g.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    let x = 4 + i * 9 + rnd() * 4, y = 64; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 8; y -= 8 + rnd() * 4; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 25; i++) r(rnd() < .5 ? '#6b7a4a' : '#7a6a44', rnd() * 64, rnd() * 50, 2, 2);
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52', s = p.small ? .72 : 1;
  g.save(); if (p.small) { g.translate(16 * (1 - s), 48 * (1 - s)); g.scale(s, s); }
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  r(p.pants || '#3a4a6a', 11, 30, 4, 15); r(p.pants || '#3a4a6a', 17, 30, 4, 15);
  r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16);
  r(p.shirt, 6, 16, 3, 10); r(p.shirt, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  r(p.hair || '#1e1812', 11, 3, 10, 4); if (p.longHair) { r(p.hair || '#1e1812', 11, 3, 2, 12); r(p.hair || '#1e1812', 19, 3, 2, 12); }
  if (p.cap) r(p.cap, 10, 3, 12, 3);
  if (p.vest) { r(p.vest, 9, 15, 14, 10); r('#f3e7c9', 9, 20, 14, 1); }
  if (p.cane) r('#6b4a2e', 25, 26, 1, 19);
  if (p.wet) r('rgba(60,50,30,.35)', 8, 30, 16, 15);
  g.restore();
  if (p.dog) { r('#b8864a', 2, 38, 9, 5); r('#b8864a', 0, 35, 4, 4); r('#8a5a34', 2, 43, 2, 3); r('#8a5a34', 8, 43, 2, 3); r('#1a1a1a', 1, 36, 1, 1); }
  return tex(c);
}

/* ---------- the stage ---------- */
return {
  seed: 2017,
  stageLabel: { en: 'Toa Baja<br>Sept 2017', es: 'Toa Baja<br>sept. 2017' },
  briefing: {
    en: 'The day after the storm. Find four neighbors stranded by the flood and lead them to the shelter at the school. Then carry insulin to Don Tito and get back before dark. Wading slows you down, deep water can\'t be crossed, and live wires in the water are deadly.',
    es: 'El día después del huracán. Encuentra a cuatro vecinos atrapados por la inundación y llévalos al refugio en la escuela. Luego llévale la insulina a Don Tito y regresa antes del anochecer. El agua te hace ir más lento, no se puede cruzar el agua profunda y los cables vivos en el agua son mortales.'
  },
  music: { intro: 'boleroIntro', play: 'boleroMaria', win: 'boleroEsperanza', lose: 'lament' },
  sky: { top: '#6f7a86', horizon: '#a9b0b4', ridges: [['#7d8a84', 116, 14, 3], ['#5f6e66', 124, 8, 5], ['#4a5a50', 132, 3, 9]] },
  fog: { color: '#9aa3a6', near: 4, far: 20 },
  noWeapon: true,
  action: { label: { en: 'Pull', es: 'Jalar' }, sound: 'pull', cooldown: .24 },
  timeLimit: 420,

  intro: {
    name: { en: 'HURRICANE MARÍA', es: 'HURACÁN MARÍA' },
    alt: { en: 'Satellite image of Hurricane María over the Caribbean, its spiral bands around a small dark eye', es: 'Imagen de satélite del huracán María sobre el Caribe, con sus bandas en espiral alrededor de un ojo pequeño y oscuro' },
    portrait: window.MARIA_PORTRAIT,
    credit: { en: 'Satellite image: NASA/NOAA.', es: 'Imagen de satélite: NASA/NOAA.' },
    lines: [
      { en: 'September 20, 2017. María makes landfall at Yabucoa as a Category 4 hurricane.', es: '20 de septiembre de 2017. María entra por Yabucoa como huracán de categoría 4.' },
      { en: 'The power grid collapses across the island. In Toa Baja, the water rises into the streets.', es: 'La red eléctrica colapsa en toda la isla. En Toa Baja, el agua sube por las calles.' },
      { en: 'You have a flashlight and a few hours of daylight. Your neighbors need you.', es: 'Tienes una linterna y unas horas de luz. Tus vecinos te necesitan.' }
    ],
    // fallback if the satellite image is missing: the storm drawn from above
    lum(x, y, w, h) {
      const dx = x - w / 2, dy = y - h / 2, rr = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (rr < 5) return .1;
      if (rr < 9) return .95 - (rr - 5) * .05;
      const dens = Math.max(0, 1 - rr / 68);
      return .12 + dens * (.55 + .32 * Math.sin(2 * a - rr * .22)) + ((x * 7 + y * 13) % 11) * .004;
    }
  },

  // Legend: H house, S school shelter, M stripped trees, w flood water (slow), W deep water (no crossing),
  // . dry street on the hill by the school, a dry porch or car roof
  map: {
    W: 36, H: 32, fill: 'w', solid: 'HZSM', block: 'Wb', slow: { w: .55 }, splash: 'w', heights: { H: 1.15, Z: 1.9, S: 1.9, M: 2.0 },
    layout(G) {
      G.rect(1, 1, 12, 9, '.');
      G.rect(3, 2, 9, 5, 'S');
      let ci = 0;
      HOUSES_LIST.length = 0;
      [16, 20, 25, 29].forEach(x => HOUSES_LIST.push([x, 3]));
      [12, 18, 24].forEach(y => [3, 7, 14, 18, 24, 28].forEach(x => HOUSES_LIST.push([x, y])));
      HOUSES_LIST.forEach((hh, i) => { hh[2] = ci++ % 5; hh[3] = i % 3 === 1 ? 'H' : 'Z'; G.rect(hh[0], hh[1], hh[0] + 2, hh[1] + 2, hh[3], hh[2]); });
      G.rect(10, 11, 12, 11, 'b');
      G.rect(1, 29, 34, 30, 'W'); G.rect(11, 15, 12, 17, 'W'); G.rect(32, 13, 34, 14, 'W');
      [[8, 15], [25, 21], [15, 27], [32, 9], [29, 27], [17, 6]].forEach(([x, y]) => G.rect(x, y, x, y, 'a'));
      G.border('M');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x], h = ((x * 73856093) ^ (y * 19349663) ^ (di * 83492791)) >>> 0;
      if (ch === 'H') return 'H' + G.colorIdx[y][x] + '_' + (h % 3 === 0 ? 1 : 0);
      if (ch === 'Z') return 'Z' + G.colorIdx[y][x] + '_' + (h % 4 === 0 ? 1 : 0);
      if (ch === 'S') return 'S_' + (di === 1 ? (x === 6 ? 2 : x === 5 || x === 7 ? 1 : 0) : 0);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'w' || ch === 'b') {
        r('#4a4a40', px, py, T, T);
        for (let i = 0; i < 3; i++) r(rnd() < .5 ? '#6a6a5e' : '#7a7a70', px + rnd() * 12, py + rnd() * 15, 4, 1);
        if (rnd() < .25) r(['#8a6a4a', '#c9c0a8', '#3a6a9a'][rnd() * 3 | 0], px + rnd() * 12, py + rnd() * 12, 3, 2);
      } else if (ch === 'W') { r('#3a3c2e', px, py, T, T); for (let i = 0; i < 4; i++) r('#55553e', px + rnd() * 12, py + rnd() * 15, 5, 1); }
      else if (ch === 'a') { r('#b8b2a4', px, py, T, T); r('#9c968a', px, py + T - 2, T, 2); }
      else { r('#4a4c50', px, py, T, T); speckle(g, T, T, '#4a4c50', 16, .2, px, py); if (rnd() < .3) r('#6b5a3a', px + rnd() * 10, py + rnd() * 10, 4, 2); }
    }
  },

  textures() {
    const T = {};
    HOUSE.forEach((b, i) => { T['H' + i + '_0'] = houseTex(b, false); T['H' + i + '_1'] = houseTex(b, true); });
    T.S_0 = schoolTex(0); T.S_1 = schoolTex(1); T.S_2 = schoolTex(2);
    ZINC.forEach((col, i) => { T['Z' + i + '_0'] = zincHouseTex(col, false); T['Z' + i + '_1'] = zincHouseTex(col, true); });
    T.chain = chainTex(); T.room = woodRoomTex();
    { const c = cv(32, 32), g = c.getContext('2d'); for (let x = 0; x < 32; x++) { g.fillStyle = ['#9aa0a6', '#b8bec4', '#8a9096', '#787e84'][x % 4]; g.fillRect(x, 0, 1, 32); }
      for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(150,80,40,.5)'; g.fillRect(rnd() * 32 | 0, rnd() * 32 | 0, 2, 3); } T.zinc = tex(c); }
    T.M_0 = bareTreesTex();
    // decor: a snapped palm, a leaning power pole, a car with water to its windows
    { const c = cv(32, 48), g = c.getContext('2d'), r = R(g);
      for (let i = 0; i < 30; i++) r('#7a6a52', 14 + i * .25, 47 - i, 4, 2);
      for (let i = 0; i < 8; i++) r('#8a7a5a', 21 + i, 17 - i * .6, 2, 2);
      r('#6b7a4a', 22, 14, 6, 2); T.palm = tex(c); }
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g);
      for (let i = 0; i < 60; i++) r('#5a5048', 14 + i * .18, 63 - i, 3, 2);
      r('#4a4038', 16, 6, 16, 2); g.strokeStyle = '#1a1a1a'; g.beginPath(); g.moveTo(24, 7); g.quadraticCurveTo(28, 40, 31, 63); g.stroke();
      T.pole = tex(c); }
    { const c = cv(48, 24), g = c.getContext('2d'), r = R(g);
      r('#b8322c', 4, 6, 40, 12); r('#d9e2ea', 10, 2, 26, 7); r('#8a9aa6', 12, 3, 9, 5); r('#8a9aa6', 24, 3, 9, 5);
      r('#5f5a42', 0, 14, 48, 10); r('#7a7454', 6, 15, 10, 1); r('#7a7454', 28, 17, 12, 1);
      T.car = tex(c); }
    // sparks from a live wire in the water, two frames
    [0, 1].forEach(k => {
      const c = cv(16, 24), g = c.getContext('2d'), r = R(g);
      r('#1a1a1a', 7, 0, 2, 22);
      for (let i = 0; i < 14; i++) r(rnd() < .5 ? '#fff6c8' : '#9fd8ff', 8 + (rnd() - .5) * (k ? 14 : 9), 16 + (rnd() - .5) * 12, 1, 1);
      r('#c8f0ff', 6, 19, 4, 3);
      T['spark' + k] = tex(c);
    });
    return T;
  },
  decor: [
    { tex: 'palm', x: 13.5, z: 10.5, w: 1.2, h: 1.8 }, { tex: 'palm', x: 31.5, z: 16.5, w: 1.2, h: 1.8 }, { tex: 'palm', x: 2.5, z: 27.5, w: 1.2, h: 1.8 },
    { tex: 'car', x: 32.5, z: 9.6, w: 1.6, h: .8 },
    ...[[12.4, 20.5], [22.4, 11.5], [27.4, 22.5], [33.4, 17.5], [16.9, 22.5]].map(([x, z]) => ({ tex: 'pole', x: x + .3, z: z - .3, w: 1, h: 2 }))
  ],
  // on the flat concrete roofs: water tanks, solar water heaters, and blue tarps where the storm broke through
  setup(api) {
    const { P3, U } = api;
    U.reseed(920);
    const rafters = (x0, z0, y, rise) => {
      // a roof torn away down to its wooden frame: rafter pairs along the ridge
      const half = 1.6, ang = Math.atan2(rise, half), len = Math.hypot(half, rise);
      for (let k = .15; k <= 3; k += .42) [-1, 1].forEach(sd => P3.box({ x: x0 + k, z: z0 + 1.5 + sd * half / 2, y: y + rise / 2 - .02, w: .05, h: .05, d: len, color: '#8a6a44', rotX: sd * ang }));
      P3.box({ x: x0 + 1.5, z: z0 + 1.5, y: y + rise - .03, w: 3.1, h: .05, d: .06, color: '#7a5a38' });
    };
    HOUSES_LIST.forEach(([x, y, ci, type]) => {
      const k = U.rnd();
      if (type === 'Z') {
        if (k < .4) P3.gable({ x0: x, z0: y, x1: x + 3, z1: y + 3, y: 1.9, rise: .4, overhang: .15, axis: 'x', tex: 'zinc', repeat: [4, 2], endColor: ZINC[ci] });
        else if (k < .78) rafters(x, y, 1.9, .45);
        else P3.gable({ x0: x, z0: y, x1: x + 3, z1: y + 3, y: 1.9, rise: .3, overhang: .2, axis: 'x', color: '#2f6fbf', endColor: ZINC[ci] });
      } else {
        if (k < .55) P3.cyl({ x: x + .6 + U.rnd() * 1.6, z: y + .6 + U.rnd() * 1.4, y: 1.15, r: .22, h: .36, color: U.rnd() < .6 ? '#22262b' : '#e6e4dc', seg: 10 });
        if (k > .35 && k < .75) { const px = x + 1.9, pz = y + .8; P3.box({ x: px, z: pz, y: 1.15, w: .7, h: .04, d: .45, color: '#1f3a5a', rotX: -.55 }); }
        if (k > .7) P3.box({ x: x + 1.5, z: y + 3.01, y: .82, w: 2.6, h: .34, d: .03, color: '#2f6fbf' });
        P3.box({ x: x + 1.5, z: y + 1.5, y: 1.15, w: 3, h: .08, d: 3, color: '#b8b2a4' });
      }
      // low concrete fence wall with pillars and chain-link across the front, painted to match
      const fc = U.rnd() < .5 ? '#a9d6c4' : '#e6e1d4', fz = y + 3.06;
      P3.box({ x: x + 1.5, z: fz, w: 3, h: .45, d: .1, color: fc });
      [x + .05, x + 1.5, x + 2.95].forEach(px => P3.box({ x: px, z: fz, w: .14, h: .75, d: .14, color: shadeHex(fc) }));
      P3.box({ x: x + 1.5, z: fz, y: .45, w: 2.9, h: .3, d: .02, tex: 'chain', repeat: [6, 1] });
    });
    // wooden poles leaning after the storm, turquoise at the base, cables tangled and hanging low
    const poles = [[13.5, 7.6, .05], [13.5, 16.6, -.08], [23.3, 7.6, .1], [23.3, 16.6, .06], [34.4, 7.6, -.05], [2.5, 16.6, .07], [2.5, 22.6, -.06], [34.4, 23.6, .09], [13.4, 22.6, .12], [23.3, 22.6, -.1]];
    poles.forEach(([x, z, lean]) => {
      P3.cyl({ x, z, r: .07, h: .55, color: '#4fb8c8', seg: 6, rotZ: lean });
      P3.cyl({ x: x - Math.sin(lean) * 1.3, z, y: .5, r: .06, h: 1.75, color: '#5a4630', seg: 6, rotZ: lean });
      P3.box({ x: x - Math.sin(lean) * 2.2, z, y: 2.15, w: .6, h: .05, d: .05, color: '#4a3a28', rotZ: lean });
    });
    const top = i => [poles[i][0] - Math.sin(poles[i][2]) * 2.2, 2.15, poles[i][1]];
    [[0, 2], [2, 4], [1, 3], [5, 1], [6, 8], [8, 9], [3, 9], [0, 1]].forEach(([a, b]) => [-.22, -.07, .08, .22].forEach((o, j) => {
      const A = top(a), B = top(b); A[0] += o; B[0] += o; P3.sag(A, B, .35 + j * .15 + U.rnd() * .2, '#16181a');
    }));
    // blue barrels and pallets floating, a stove carried out of a flooded house
    [[11.5, 18.5], [21.6, 13.2], [26.4, 21.5], [33.2, 26.3], [6.3, 27.6], [17.4, 10.6]].forEach(([x, z]) => P3.cyl({ x, z, y: -.12, r: .2, h: .34, color: '#2f6fbf', seg: 10 }));
    [[12.4, 11.2, .4], [22.5, 27.4, 1.1], [31.6, 15.6, .2], [6.6, 16.3, .9]].forEach(([x, z, rot]) => P3.box({ x, z, y: -.02, w: .7, h: .08, d: .55, color: '#8a6a44', rotY: rot }));
    P3.box({ x: 18.7, z: 6.5, w: .42, h: .5, d: .4, color: '#f2efe8' }); P3.box({ x: 18.7, z: 6.71, y: .12, w: .3, h: .22, d: .02, color: '#2a2f36' });
    // a room torn off a house, tipped into the water
    P3.box({ x: 27.6, z: 16.9, y: .05, w: 1.1, h: .8, d: .9, tex: 'room', rotZ: .45, rotY: .3 });
    // a backhoe ferrying neighbors to the school
    const bx = 11.6, bz = 11.2;
    P3.box({ x: bx, z: bz, y: .35, w: 1.2, h: .45, d: .7, color: '#e3b23c' });
    P3.box({ x: bx + .25, z: bz, y: .8, w: .55, h: .55, d: .6, color: '#2a2f36' }); P3.box({ x: bx + .25, z: bz, y: 1.33, w: .62, h: .05, d: .66, color: '#e3b23c' });
    [[-.35, .45, .38], [-.35, -.45, .38], [.4, .42, .26], [.4, -.42, .26]].forEach(([dx, dz, rr]) => P3.cyl({ x: bx + dx, z: bz + dz, y: rr - .1, r: rr, h: .2, color: '#1a1a1a', seg: 12, rotX: Math.PI / 2 }));
    P3.box({ x: bx + .95, z: bz, y: .2, w: .35, h: .35, d: .8, color: '#c99a2c' });
    P3.box({ x: bx - .8, z: bz, y: .65, w: .9, h: .1, d: .12, color: '#e3b23c', rotZ: -.6 });
    P3.box({ x: bx - .4, z: bz, y: .82, w: .7, h: .06, d: .66, color: '#8a6a44' });
  },
  hazardTex: ['spark0', 'spark1'],
  hazards: [[12.5, 20.5], [22.5, 11.5], [27.5, 22.5], [33.5, 17.5], [16.5, 22.5]].map(([x, z]) => ({ x, z, r: .95, dps: 14 })),
  hazardMsg: { en: 'Live wire in the water! Go around.', es: '¡Cable vivo en el agua! Dale la vuelta.' },

  enemyTypes: {},
  enemies: [],
  start: { x: 6.5, z: 9, yaw: Math.PI, ammo: 0 },
  pickups: [[13, 10, 'health'], [22, 26, 'health'], [33, 20, 'health'], [5, 9, 'health']],
  pickupTex(kind) {
    // a case of bottled water
    const c = cv(16, 16), g = c.getContext('2d'), r = R(g);
    r('#d9e8f2', 1, 6, 14, 9); r('#3d7ab8', 1, 9, 14, 3);
    for (let i = 0; i < 4; i++) r('#9fc8e8', 2 + i * 3.5, 3, 2, 4);
    return tex(c);
  },
  hudRight: c => ({ label: { en: 'Rescued', es: 'Rescatados' }, value: `${c.saved}/${c.total}` }),

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = (by | 0) + (kick * 10 | 0);
    if (kick > 0) { const k = kick * 12 | 0; r('#b07b52', 18 + ox, 36 - k, 16, 14); r('#8a5a39', 18 + ox, 41 - k, 16, 1); r('#3a4a6a', 20 + ox, 50 - k, 12, 24); }
    // flashlight in the right hand
    r('#2a2f36', 62 + ox, 34 + oy, 10, 22); r('#4a525c', 63 + ox, 34 + oy, 2, 22); r('#c9c0a8', 61 + ox, 31 + oy, 12, 4);
    r('#fff6c8', 63 + ox, 30 + oy, 8, 2);
    r('#b07b52', 60 + ox, 46 + oy, 14, 12); r('#8a5a39', 60 + ox, 51 + oy, 14, 1); r('#b07b52', 62 + ox, 56 + oy, 14, 18);
    if (carrying) {
      // the insulin cooler in the left hand
      r('#c8372d', 14 + ox, 44 + oy, 26, 18); r('#f3efe4', 14 + ox, 40 + oy, 26, 5); r('#2a2f36', 22 + ox, 36 + oy, 10, 4);
      r('#f3efe4', 20 + ox, 50 + oy, 14, 3); r('#b07b52', 20 + ox, 62 + oy, 14, 12);
    }
  },

  shelter: { x: 6.5, z: 7.3, r: 2.3, spots: [[4.5, 7.6], [5.6, 8.3], [7.4, 8.3], [8.5, 7.6]] },
  rescue: [
    { id: 'familia', x: 8.5, z: 15.6, name: { en: 'Mother and son', es: 'Madre e hijo' }, free: 8,
      stuckMsg: { en: 'They\'re trapped on the porch behind the chain-link fence. Press Pull to lift them over.', es: 'Están atrapados en el balcón detrás de la verja. Presiona Jalar para pasarlos por encima.' },
      draw: () => personTex({ shirt: '#c8372d', longHair: true, wet: true }),
      joinLine: { en: 'Thank God! We\'ve been up here since last night. Take us to the school.', es: '¡Gracias a Dios! Estamos aquí desde anoche. Llévanos a la escuela.' } },
    { id: 'carmen', x: 25.5, z: 21.6, name: { en: 'Doña Carmen', es: 'Doña Carmen' }, free: 10,
      stuckMsg: { en: 'Her door is boarded shut from the storm. Press Pull to pry the planks off.', es: 'Su puerta está clavada con tablas por la tormenta. Presiona Jalar para arrancar las tablas.' },
      draw: () => personTex({ shirt: '#9fc8e8', hair: '#c9c2b8', cane: true, skin: '#c48a5e' }),
      joinLine: { en: 'My knees won\'t take the water alone. Let me hold your arm, mijo.', es: 'Mis rodillas no aguantan el agua sola. Déjame agarrarte el brazo, mijo.' } },
    { id: 'joven', x: 15.5, z: 27.6, name: { en: 'Teenager and his dog', es: 'Joven y su perra' }, free: 6,
      stuckMsg: { en: 'Canela is scared and hiding under the stairs. Press Pull to coax her out.', es: 'Canela está asustada y escondida debajo de la escalera. Presiona Jalar para sacarla.' },
      draw: () => personTex({ shirt: '#2f5f8a', cap: '#c8372d', dog: true, wet: true }),
      joinLine: { en: 'I\'m not leaving without Canela. Okay, okay, we\'re coming.', es: 'No me voy sin Canela. Ok, ok, vamos.' } },
    { id: 'carro', x: 32.5, z: 9.5, name: { en: 'Man on a car roof', es: 'Hombre en el techo del carro' }, free: 8,
      stuckMsg: { en: 'He\'s on the car roof with deep water all around. Press Pull to help him down.', es: 'Está en el techo del carro con agua honda alrededor. Presiona Jalar para ayudarlo a bajar.' },
      draw: () => personTex({ shirt: '#e3b23c', pants: '#2a2f36', wet: true, skin: '#8a5a39' }),
      joinLine: { en: 'The water came up so fast I couldn\'t get the car out. Thank you.', es: 'El agua subió tan rápido que no pude sacar el carro. Gracias.' } }
  ],

  npcs: [
    { id: 'voluntaria', x: 10.5, z: 7.5, name: { en: 'Shelter volunteer', es: 'Voluntaria del refugio' },
      draw: () => personTex({ shirt: '#3a4a6a', vest: '#e3b23c', longHair: true }),
      lines: [
        { en: 'This school is the refugio now. We have cots, water, and a generator for a few hours a night.', es: 'Esta escuela es el refugio ahora. Tenemos catres, agua y una planta eléctrica por unas horas cada noche.' },
        { en: 'There\'s no power anywhere on the island, and no phones. People are painting SOS on their roofs so the helicopters can see them.', es: 'No hay luz en ninguna parte de la isla, ni teléfonos. La gente está pintando SOS en los techos para que los helicópteros los vean.' },
        { en: 'Bring the neighbors here. And Don Tito, on the far street, needs his insulin. The cooler is here when you\'re ready.', es: 'Trae a los vecinos aquí. Y Don Tito, en la última calle, necesita su insulina. La nevera está aquí cuando estés listo.' }
      ],
      card: {
        title: { en: 'María and the blackout', es: 'María y el apagón' },
        text: {
          en: 'Hurricane María made landfall near Yabucoa on September 20, 2017, as a Category 4 storm. It destroyed Puerto Rico\'s power grid, causing the longest blackout in U.S. history; some communities waited close to a year for electricity to return. With phones and roads down, people painted messages like SOS and NECESITAMOS AGUA on roads and rooftops.',
          es: 'El huracán María entró cerca de Yabucoa el 20 de septiembre de 2017 como tormenta de categoría 4. Destruyó la red eléctrica de Puerto Rico y causó el apagón más largo en la historia de Estados Unidos; algunas comunidades esperaron casi un año para que volviera la luz. Sin teléfonos ni carreteras, la gente pintó mensajes como SOS y NECESITAMOS AGUA en calles y techos.'
        },
        source: { en: 'News reporting and federal and academic reviews of the storm and the power restoration, 2017–2018.', es: 'Reportajes de prensa y evaluaciones federales y académicas del huracán y del restablecimiento eléctrico, 2017–2018.' }
      } },
    { id: 'cocina', x: 17.5, z: 6.6, name: { en: 'Neighbor at the community kitchen', es: 'Vecino de la cocina comunitaria' },
      draw: () => personTex({ shirt: '#f3efe4', pants: '#5a4a3a', cap: '#2f5f8a' }),
      lines: [
        { en: 'We\'re cooking with whatever each family brings: rice, beans, a little gas for the stove. Nobody\'s waiting for permission.', es: 'Estamos cocinando con lo que trae cada familia: arroz, habichuelas, un poquito de gas para la estufa. Nadie está esperando permiso.' },
        { en: 'We call it apoyo mutuo. Neighbors helping neighbors, because help from outside is slow to come.', es: 'Le decimos apoyo mutuo. Vecinos ayudando a vecinos, porque la ayuda de afuera tarda en llegar.' },
        { en: 'Watch the wires in the water. If they\'re sparking, go around.', es: 'Cuidado con los cables en el agua. Si están echando chispas, dales la vuelta.' }
      ],
      card: {
        title: { en: 'Apoyo mutuo', es: 'Apoyo mutuo' },
        text: {
          en: 'After María, communities across Puerto Rico organized their own relief. Centros de Apoyo Mutuo, community kitchens, and volunteer brigades cleared roads, cooked shared meals, and checked on elders, in many places before official aid arrived. Many of those groups kept working long after the storm.',
          es: 'Después de María, comunidades por toda la isla organizaron su propia ayuda. Los Centros de Apoyo Mutuo, las cocinas comunitarias y las brigadas voluntarias despejaron carreteras, cocinaron comidas compartidas y visitaron a los ancianos, en muchos lugares antes de que llegara la ayuda oficial. Muchos de esos grupos siguieron trabajando mucho después del huracán.'
        },
        source: { en: 'Reporting and community histories of the Centros de Apoyo Mutuo, 2017–2019.', es: 'Reportajes e historias comunitarias de los Centros de Apoyo Mutuo, 2017–2019.' }
      } },
    { id: 'enfermera', x: 2.5, z: 7.6, name: { en: 'Nurse', es: 'Enfermera' },
      draw: () => personTex({ shirt: '#7ac0b0', pants: '#7ac0b0', longHair: true, skin: '#c48a5e' }),
      lines: [
        { en: 'Most of the people we\'re losing aren\'t drowning. It\'s the dialysis that can\'t run, the oxygen machines with no power, the insulin going warm.', es: 'La mayoría de la gente que estamos perdiendo no se está ahogando. Es la diálisis que no puede correr, las máquinas de oxígeno sin luz, la insulina que se calienta.' },
        { en: 'Every day without power costs lives. Remember that when they tell you the number.', es: 'Cada día sin luz cuesta vidas. Acuérdate de eso cuando te digan la cifra.' },
        { en: 'Get that cooler to Don Tito before it warms up.', es: 'Llévale esa nevera a Don Tito antes de que se caliente.' }
      ],
      card: {
        title: { en: '4,645', es: '4,645' },
        text: {
          en: 'A Harvard study published in 2018 estimated that 4,645 people died in the three months after María, many because medical care was interrupted and the power was out. That June, people placed hundreds of pairs of shoes in front of the Capitol in San Juan in their memory.',
          es: 'Un estudio de Harvard publicado en 2018 estimó que 4,645 personas murieron en los tres meses después de María, muchas porque se interrumpió la atención médica y no había electricidad. Ese junio, la gente colocó cientos de pares de zapatos frente al Capitolio en San Juan en su memoria.'
        },
        source: { en: 'Kishore et al., New England Journal of Medicine (2018); news reporting on the memorial at the Capitol.', es: 'Kishore et al., New England Journal of Medicine (2018); reportajes sobre el memorial en el Capitolio.' }
      } },
    { id: 'tito', x: 29.5, z: 27.6, name: { en: 'Don Tito', es: 'Don Tito' },
      draw: () => personTex({ shirt: '#f3efe4', pants: '#5a4a3a', hair: '#d9d2c4', skin: '#9c6a45', cane: true }),
      lines: [
        { en: 'Ay, bendito. I couldn\'t get out with my legs like this, and the medicine was going bad in the warm.', es: 'Ay, bendito. No podía salir con estas piernas, y la medicina se me estaba dañando con el calor.' },
        { en: 'Thank you. Go on back before dark. The streets are no place at night with no lights.', es: 'Gracias. Vete antes de que oscurezca. Esas calles no son para andar de noche sin luz.' }
      ] }
  ],

  objectives: [
    { type: 'rescue', count: 4, target: { x: 6.5, z: 7.3 },
      text: { en: 'Bring four neighbors to the shelter', es: 'Lleva a cuatro vecinos al refugio' },
      sub: c => ({ en: `${c.saved}/4 safe${c.following ? `, ${c.following} with you` : ''}`, es: `${c.saved}/4 a salvo${c.following ? `, ${c.following} contigo` : ''}` }),
      done: { en: 'Everyone is safe. Now the insulin for Don Tito.', es: 'Todos a salvo. Ahora la insulina de Don Tito.' } },
    { type: 'reach', target: { x: 6.5, z: 6.4 }, r: 1.6,
      text: { en: 'Pick up the insulin cooler', es: 'Recoge la nevera de insulina' }, sub: { en: 'At the shelter door', es: 'En la puerta del refugio' },
      done: { en: 'You have the cooler. Get it to Don Tito, far southeast.', es: 'Tienes la nevera. Llévasela a Don Tito, al sureste.' },
      onDone() { carrying = true; } },
    { type: 'reach', target: { x: 29.5, z: 27.4 }, r: 1.2,
      text: { en: 'Bring the insulin to Don Tito', es: 'Llévale la insulina a Don Tito' }, sub: { en: 'His porch, at the far southeast corner', es: 'Su marquesina, en la esquina sureste' },
      done: { en: 'Delivered. Head back to the shelter before dark.', es: 'Entregada. Regresa al refugio antes de que oscurezca.' },
      onDone() { carrying = false; } },
    { type: 'reach', target: { x: 6.5, z: 7.3 }, r: 1.8,
      text: { en: 'Return to the shelter', es: 'Regresa al refugio' }, sub: { en: 'Before dark', es: 'Antes del anochecer' } }
  ],
  reset() { carrying = false; },

  victory: {
    caption: { en: 'Toa Baja. September 2017.', es: 'Toa Baja. Septiembre de 2017.' },
    alt: { en: 'A flooded street of concrete houses with blue tarps on the roofs and SOS painted on one, as neighbors wade through the water passing cases of water hand to hand',
           es: 'Una calle inundada de casas de cemento con toldos azules en los techos y SOS pintado en uno, mientras los vecinos cruzan el agua pasándose cajas de agua de mano en mano' },
    title: '4,645',
    text: {
      en: 'Hurricane María struck Puerto Rico on September 20, 2017. A Harvard study estimated that 4,645 people died in its aftermath, many from lack of power, medicine, and care in the months that followed. That number became a symbol of protest across the island.',
      es: 'El huracán María azotó a Puerto Rico el 20 de septiembre de 2017. Un estudio de Harvard estimó que 4,645 personas murieron a raíz del huracán, muchas por falta de electricidad, medicinas y atención médica en los meses siguientes. Esa cifra se convirtió en un símbolo de protesta en toda la isla.'
    },
    draw(g, U) {
      const { rnd, shade } = U, W2 = 192, H2 = 120, r = R(g);
      U.reseed(4645);
      ['#5f6a76', '#6f7a86', '#7f8a95', '#8d97a0', '#9aa3aa', '#a9b0b4'].forEach((c, i) => r(c, 0, i * 9, W2, 9));
      for (let x = 0; x < W2; x++) { const t = x / W2 * Math.PI * 2; r('#6d7a72', x, 52 - 6 - 5 * Math.sin(t * 2 + 1) - 2 * Math.sin(t * 5), 1, 20); }
      // two-story houses, zinc upper floors over concrete posts; roofs torn to the rafters, tarps, SOS on one
      const houses = [[0, 34, '#4fb8c8', 'raft'], [40, 36, '#a86ab8', 'tarp'], [80, 32, '#e8c24a', 'sos'], [116, 36, '#e0733c', 'raft'], [156, 36, '#5aa8d8', 'zinc']];
      houses.forEach(([x, w, col, roof], i) => {
        const top = 30 + (i % 2) * 4;
        r(col, x + 2, top, w, 28); for (let k = x + 2; k < x + w + 2; k += 3) r(shade(col, -.18), k, top, 1, 28);
        r('#3a4048', x + 6, top + 7, 9, 11); r('#3a4048', x + w - 12, top + 7, 9, 11);
        if (i === 4) { r('#e6e1d4', x + 6, top + 7, 9, 11); g.strokeStyle = '#a8794a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 6, top + 7); g.lineTo(x + 15, top + 18); g.moveTo(x + 15, top + 7); g.lineTo(x + 6, top + 18); g.stroke(); }
        r('#9c968a', x + 2, top + 28, w, 2); r('#1e2226', x + 2, top + 30, w, 20); [x + 2, x + w / 2, x + w - 2].forEach(px => r('#cfcabe', px, top + 30, 3, 20));
        if (roof === 'raft') for (let k = x + 2; k < x + w; k += 4) { r('#8a6a44', k, top - 8, 1, 8); r('#8a6a44', x + 2, top - 8, w, 1); }
        if (roof === 'tarp') { r('#2f6fbf', x, top - 5, w + 4, 5); r('#4a8ad8', x + 3, top - 5, w - 4, 1); }
        if (roof === 'zinc' || roof === 'sos') r('#9aa0a6', x, top - 3, w + 4, 3);
      });
      g.fillStyle = '#f3efe4'; g.font = 'bold 9px monospace'; g.textBaseline = 'top'; g.fillText('SOS', 88, 38);
      g.imageSmoothingEnabled = false; g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 124, 52, 12, 8);
      // leaning poles, turquoise at the base, cables tangled and hanging low
      [[30, 80, -.15], [150, 80, .2]].forEach(([x, y, l]) => { for (let k = 0; k < 60; k++) r(k < 14 ? '#4fb8c8' : '#5a4630', x + k * l, y - k, 3, 2); });
      g.strokeStyle = '#16181a'; g.lineWidth = 1;
      for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(22, 20 + k); g.quadraticCurveTo(96, 30 + k * 2, 162, 20 + k * 2); g.stroke(); }
      // the floodwater
      r('#5f5a42', 0, 72, W2, 48);
      for (let i = 0; i < 80; i++) r(rnd() < .5 ? '#7a7454' : '#6b6650', rnd() * W2, 74 + rnd() * 46, 4 + rnd() * 8, 1);
      for (let i = 0; i < 14; i++) r(['#8a6a4a', '#c9c0a8', '#3a6a9a'][rnd() * 3 | 0], rnd() * W2, 76 + rnd() * 40, 3, 2);
      // neighbors waist-deep, passing cases of water hand to hand
      const skins = ['#b07b52', '#8a5a39', '#c48a5e', '#9c6a45', '#b07b52'], shirts = ['#c8372d', '#2f5f8a', '#e3b23c', '#f3efe4', '#3a4a6a'];
      for (let i = 0; i < 5; i++) {
        const x = 40 + i * 24, y = 82 + (i % 2) * 3;
        r(shirts[i], x, y, 10, 12); r(skins[i], x + 2, y - 7, 6, 7); r('#1e1812', x + 2, y - 8, 6, 2);
        r(skins[i], x + 9, y + 2, 7, 2);
        r('#d9e8f2', x + 14, y - 2, 8, 6); r('#3d7ab8', x + 14, y, 8, 2);
        r('#5f5a42', x - 2, y + 10, 14, 4); r('#7a7454', x - 2, y + 10, 14, 1);
      }
      // a backhoe ferrying neighbors to the school
      r('#e3b23c', 148, 64, 28, 12); r('#2a2f36', 158, 52, 13, 12); r('#e3b23c', 157, 50, 15, 2);
      r('#1a1a1a', 150, 72, 10, 8); r('#1a1a1a', 167, 73, 8, 7); r('#c99a2c', 176, 68, 9, 9);
      r('#2f5f8a', 160, 45, 4, 7); r('#c8372d', 166, 45, 4, 7); r('#8a5a39', 160, 42, 4, 3); r('#b07b52', 166, 42, 4, 3);
      r('#4a4a40', 146, 76, 42, 4); r('#6a6a5e', 150, 76, 30, 1);
    }
  },
  defeat: {
    title: { en: 'WOUNDED', es: 'HERIDO' },
    text: { en: 'A live wire caught you. Neighbors pulled you out of the water. Rest, and try again.', es: 'Un cable vivo te alcanzó. Los vecinos te sacaron del agua. Descansa e inténtalo otra vez.' }
  },
  timeout: {
    title: { en: 'NIGHTFALL', es: 'ANOCHECE' },
    text: { en: 'Night falls on a town with no power. The search will start again at first light.', es: 'Cae la noche sobre un pueblo sin luz. La búsqueda empezará otra vez al amanecer.' }
  }
};
});
