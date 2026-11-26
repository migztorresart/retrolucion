/* Chapter: Vieques, Act I. La Flotilla, 1979.
   From 1978 to 1983 the fishermen of Vieques, led by Carlos "Taso" Zenón of the Asociación de Pescadores,
   confronted the U.S. Navy from their small boats and interrupted dozens of exercises. In one action they rigged
   old fish traps as decoys, with buoys on top, rope, weight, and chain, in the lanes where landing craft would
   pass, so the craft's propellers fouled and the landing stopped.
   Played at sea, from a yola. The water is the ground and the land is the edge.
   Layout is a composite of Vieques's south coast, not a chart. */
Retro.stage('1979-vieques', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const LANES = [26.5, 32.5, 38.5];
// the fishing grounds: the west side of the bay, away from the landing lanes
const FISHING = [[10.5, 18.5], [19.5, 19.5], [11, 26.5], [19.5, 27.5], [13.5, 35.5], [4.5, 37.5], [21.5, 36.5], [5.5, 21.5]];
const CATCH = 24;
const SPOTS = LANES.flatMap((x, i) => [{ id: 'n' + i + 'a', x, z: 17.5 }, { id: 'n' + i + 'b', x, z: 25.5 }]);
let fish = 0, schools = [], fishJumpT = 0, markers = {}, warns = {}, buoys = {}, live = {}, doors = [], launching = false, launchT = 0, launchedN = 0, boomT = 6, cutT = 10;
const LANE_NAME = [{ en: 'west', es: 'oeste' }, { en: 'center', es: 'central' }, { en: 'east', es: 'este' }];

function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#8a5a39';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  r(p.pants || '#3a4a5a', 11, 30, 4, 15); r(p.pants || '#3a4a5a', 17, 30, 4, 15);
  r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16); r(p.shirt, 6, 16, 3, 10); r(p.shirt, 23, 16, 3, 10);
  if (p.plaid) { for (let k = 15; k < 31; k += 4) r(shade(p.shirt, -.35), 9, k, 14, 1); for (let k = 10; k < 23; k += 4) r(shade(p.shirt, -.35), k, 15, 1, 16); }
  r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3); r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  r(p.hair || '#1e1812', 11, 3, 10, 4);
  if (p.longHair) { r(p.hair || '#1e1812', 11, 3, 2, 12); r(p.hair || '#1e1812', 19, 3, 2, 12); }
  if (p.cap) { r(p.cap, 10, 2, 12, 4); r(shade(p.cap, -.3), 8, 5, 8, 1); }
  if (p.straw) { r('#d9c47a', 7, 4, 18, 2); r('#d9c47a', 11, 0, 10, 5); r('#8a6a3a', 11, 3, 10, 1); }
  if (p.mustache) r('#2a1d14', 14, 12, 4, 1);
  if (p.rope) { g.strokeStyle = '#c9a46a'; g.lineWidth = 1; g.beginPath(); g.arc(24, 30, 4, 0, 7); g.stroke(); }
  return tex(c);
}

return {
  seed: 1979,
  stageLabel: { en: 'Vieques<br>1979', es: 'Vieques<br>1979' },
  briefing: {
    en: 'Before dawn. Take your yola to the fishermen\'s dock at Esperanza and load the old traps. Your boat holds three at a time; reload from the other boats of the flotilla. Rig them as decoys in the three landing lanes, buoys on top and chain below, without letting the Navy\'s patrol launches see you. When the landing craft come, their propellers will foul in the lines. Any craft that slips past the traps, throw your cast net on it and foul its propeller. No one gets hurt; the boats just don\'t move.',
    es: 'Antes del amanecer. Lleva tu yola al muelle de los pescadores en Esperanza y carga las nasas viejas. Tu bote lleva tres a la vez; recarga en los otros botes de la flotilla. Arréglalas como señuelo en los tres carriles de desembarco, con boyas arriba y cadena abajo, sin que te vean las lanchas de patrulla de la Marina. Cuando vengan las barcazas, sus hélices se van a enredar en las sogas. A la barcaza que se escape de las nasas, tírale la atarraya y enrédale la hélice. Nadie sale herido; los botes simplemente no se mueven.'
  },
  music: { intro: 'trovaIntro', play: 'trovaMar', win: 'trovaRegreso', lose: 'lament' },
  sky: { top: '#2f3f6a', horizon: '#f0b488', ridges: [['#5a6a6a', 116, 12, 2], ['#3f5a4a', 124, 8, 4], ['#2f4a3a', 130, 3, 7]] },
  fog: { color: '#c9b8a8', near: 12, far: 48 },
  noWeapon: true, stealth: true, boat: true, moveSpeed: 2.7,
  placeLabel: { en: 'Drop a trap', es: 'Tirar una nasa' },
  action: { label: api => api.objType === 'stop' ? { en: 'Throw net', es: 'Tirar atarraya' } : { en: 'Throw trap', es: 'Tirar nasa' },
    cooldown: api => api.objType === 'stop' ? .8 : .3, throw: true, throwTex: 'trapThrow', throwRange: 4.2, landSound: 'splash',
    net: { when: ['stop', 'custom'], tex: 'netThrow', range: 5.5, hit: 1.1 },
    tooFar: { en: 'Get closer to a yellow ring.', es: 'Acércate a un aro amarillo.' } },
  placeSpots: SPOTS, catchRadius: .9, blockRadius: 1.7,
  // a yola carries three traps at a time; reload at the dock or from the flotilla's boats
  loadSpots: [{ x: 10.5, z: 13 }, { x: 16.5, z: 17.5 }, { x: 5.5, z: 25.5 }], loadMax: 3, loadFrom: 1,
  loadLabel: { en: 'Load traps', es: 'Cargar nasas' },

  intro: {
    name: { en: 'THE FLOTILLA', es: 'LA FLOTILLA' },
    alt: { en: 'A small fishing boat at dawn, a buoy floating beside it', es: 'Una pequeña yola al amanecer, con una boya flotando al lado' },
    lines: [
      { en: '1979. Vieques.', es: '1979. Vieques.' },
      { en: 'The U.S. Navy holds two-thirds of the island and practices its landings off these beaches. Its ships cut the fishermen\'s traps and its bombs break their reefs.', es: 'La Marina de Estados Unidos ocupa dos terceras partes de la isla y practica sus desembarcos frente a estas playas. Sus barcos cortan las nasas de los pescadores y sus bombas rompen los arrecifes.' },
      { en: 'The fishermen of the Asociación de Pescadores decide to fight back from their boats.', es: 'Los pescadores de la Asociación de Pescadores deciden defenderse desde sus botes.' }
    ],
    // a yola at dawn, a buoy beside it
    lum(x, y) {
      let v = y < 70 ? .55 + y / 300 : .28 + Math.sin(x * .4 + y * .9) * .03;
      if (y > 66 && y < 70) v = .85;
      const hull = y > 74 && y < 86 && Math.abs(x - 58) < 34 - (y - 74) * 1.2;
      if (hull) v = y < 77 ? .9 : .18;
      if (Math.abs(x - 76) < 1 && y > 52 && y < 76) v = .15;
      if (Math.hypot(x - 100, y - 84) < 4) v = .92;
      if (Math.abs(x - 100) < 1 && y > 76 && y < 82) v = .2;
      return v;
    }
  },

  // Legend: w water (open), r reef (shallow, the boat can't cross), s sand, l land, d dock, N the Navy ship, X edge
  map: {
    W: 48, H: 48, fill: 'w', solid: '', block: 'rsldNXcp',
    layout(G) {
      const { grid } = G;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 48; x++) grid[y][x] = 'l';
      for (let x = 0; x < 48; x++) { grid[9][x] = 's'; grid[10][x] = 's'; }
      for (let y = 9; y < 17; y++) for (let x = 0; x < 4 - (y > 13 ? 1 : 0); x++) grid[y][x] = y < 15 ? 'l' : 's';
      for (let y = 9; y < 19; y++) for (let x = 44 + (y > 15 ? 1 : 0); x < 48; x++) grid[y][x] = y < 17 ? 'l' : 's';
      G.rect(8, 11, 9, 14, 'd');
      [[18, 31, 2, 3], [44, 28, 2, 2], [21, 14, 2, 1]].forEach(([x, y, w, h]) => G.rect(x, y, x + w - 1, y + h - 1, 'r'));
      // Esperanza's two small cays offshore, ringed with reef
      [[14, 23, 2], [7, 31, 2]].forEach(([cx, cy, rr]) => { for (let y = cy - rr - 1; y <= cy + rr + 1; y++) for (let x = cx - rr - 1; x <= cx + rr + 1; x++) { const d = Math.hypot(x - cx, y - cy); if (d <= rr + 1.2) grid[y][x] = d <= rr ? 'c' : 'r'; } });
      G.rect(4, 9, 5, 10, 'p');
      G.rect(8, 42, 17, 44, 'N');
      G.rect(28, 41, 37, 45, 'N');
      G.border('X');
    },
    wallKey: () => 'none',
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'w') {
        // shallow turquoise over sand near shore, deepening smoothly offshore
        const stops = [[10, [111, 208, 200]], [14, [74, 180, 188]], [19, [53, 146, 168]], [26, [42, 106, 138]]];
        const colAt = yf => { if (yf <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (yf <= stops[i][0]) { const [y0, c0] = stops[i - 1], [y1, c1] = stops[i], k = (yf - y0) / (y1 - y0); return c0.map((v, j) => v + (c1[j] - v) * k); } return stops[stops.length - 1][1]; };
        for (let sy = 0; sy < T; sy += 2) { const c = colAt(py / T + sy / T); g.fillStyle = `rgb(${c.map(v => v | 0).join(',')})`; g.fillRect(px, py + sy, T, 2); }
        const ty = py / T, cc = colAt(ty), col = '#' + cc.map(v => (v | 0).toString(16).padStart(2, '0')).join('');
        if (ty < 15) for (let i = 0; i < 4; i++) r('#a8e4d8', px + rnd() * 13, py + rnd() * 14, 2, 2);
        for (let i = 0; i < 3; i++) r(shade(col, .18), px + rnd() * 12, py + rnd() * 15, 4, 1);
      }
      else if (ch === 'c') { r('#4a7a3a', px, py, T, T); speckle(g, T, T, '#4a7a3a', 20, .25, px, py); }
      else if (ch === 'p') { r('#b8b4a8', px, py, T, T); r('#a09c90', px, py + 7, T, 1); } else if (ch === 'r') { r('#4a8a7a', px, py, T, T); for (let i = 0; i < 6; i++) r(rnd() < .5 ? '#8a9a6a' : '#c9b88a', px + rnd() * 13, py + rnd() * 13, 3, 2); }
      else if (ch === 's') { r('#e8dcc0', px, py, T, T); speckle(g, T, T, '#e8dcc0', 10, .1, px, py); }
      else if (ch === 'l') { r('#5a8a4a', px, py, T, T); speckle(g, T, T, '#5a8a4a', 16, .2, px, py); }
      else if (ch === 'd') { r('#8a6a44', px, py, T, T); for (let i = 3; i < T; i += 4) r('#6b4a2e', px, py + i, T, 1); }
      else r('#2a6a8a', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g);
      for (let y = 14; y < 64; y++) r('#8a7a5a', 15 - (y > 50 ? 1 : 0), y, 3, 1);
      g.strokeStyle = '#3d6a3a'; g.lineWidth = 2;
      [[-14, 6], [-12, -2], [-6, -8], [0, -10], [6, -8], [12, -2], [14, 6]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(16, 14); g.quadraticCurveTo(16 + dx * .5, 14 + dy - 4, 16 + dx, 14 + dy + 6); g.stroke(); });
      T.palm = tex(c); }
    // a coconut palm leaning toward the sea
    { const c = cv(40, 64), g = c.getContext('2d'), r = R(g);
      for (let y = 14; y < 64; y++) { const x = 12 + Math.pow((64 - y) / 50, 1.6) * 14; r('#8a7a5a', x, y, 3, 1); }
      g.strokeStyle = '#4a7a3a'; g.lineWidth = 2;
      [[-14, 6], [-12, -2], [-6, -8], [0, -10], [6, -8], [12, -2], [14, 6], [10, 10]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(27, 14); g.quadraticCurveTo(27 + dx * .5, 14 + dy - 4, 27 + dx, 14 + dy + 6); g.stroke(); });
      T.palmLean = tex(c); }
    // sea grape at the shore: broad round leaves on a twisting trunk
    { const c = cv(48, 48), g = c.getContext('2d'), r = R(g); r('#6b5a44', 22, 26, 4, 22); r('#6b5a44', 18, 30, 4, 4); r('#6b5a44', 26, 34, 6, 3);
      for (let i = 0; i < 60; i++) { g.fillStyle = ['#3d6a2a', '#4f7f35', '#2f5a24', '#8a7a2a'][i % 4]; g.beginPath(); g.arc(24 + (rnd() - .5) * 40, 16 + (rnd() - .5) * 22, 2.5 + rnd() * 2, 0, 7); g.fill(); }
      T.seagrape = tex(c); }
    // another yola from the flotilla: straw hats, a raised fist, a flag, traps piled aboard
    { const c = cv(48, 32), g = c.getContext('2d'), r = R(g);
      r('rgba(255,255,255,.5)', 2, 28, 44, 3);
      g.fillStyle = '#4fb8c8'; g.beginPath(); g.moveTo(2, 20); g.lineTo(46, 20); g.lineTo(40, 28); g.lineTo(8, 28); g.fill(); r('#f3efe4', 3, 20, 42, 2); r('#b8483a', 4, 25, 38, 1);
      [[14, '#b8483a'], [26, '#3a6a9a']].forEach(([x, sh]) => { r(sh, x, 10, 6, 10); for (let k = 11; k < 20; k += 3) r(shade(sh, -.35), x, k, 6, 1); r('#9c6a45', x + 1, 6, 4, 4); r('#d9c47a', x - 1, 5, 8, 2); r('#d9c47a', x + 1, 3, 4, 2); });
      r('#9c6a45', 31, 2, 2, 8); r('#6b4a2e', 8, 2, 1, 18); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 9, 2, 10, 7);
      r('#6b5a3a', 36, 15, 8, 5); g.strokeStyle = '#9a9a8a'; g.lineWidth = 1; for (let k = 37; k < 44; k += 2) { g.beginPath(); g.moveTo(k, 15); g.lineTo(k, 20); g.stroke(); }
      T.flotilla = tex(c); }
    { const c = cv(48, 24), g = c.getContext('2d'), r = R(g);
      r('#c8372d', 2, 4, 30, 16); r('#f3efe4', 2, 4, 30, 2); g.fillStyle = '#f3efe4'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('RESTRICTED', 3, 8); g.fillText('AREA', 10, 13);
      r('#6b6e72', 15, 20, 2, 4); T.sign = tex(c); }
    // the Navy's patrol launch, gray, with two sailors and a small flag
    { const c = cv(48, 28), g = c.getContext('2d'), r = R(g);
      r('rgba(255,255,255,.6)', 2, 22, 44, 4); r('#7a8088', 4, 14, 40, 9); r('#5a6068', 4, 21, 40, 2); r('#9aa0a8', 20, 8, 12, 7);
      r('#2a2f36', 22, 9, 8, 3); [10, 34].forEach(x => { r('#f3efe4', x, 6, 5, 8); r('#b07b52', x + 1, 3, 3, 3); r('#f3efe4', x, 2, 5, 2); });
      r('#6b6e72', 40, 2, 1, 12); for (let k = 0; k < 3; k++) r(k % 2 ? '#f3efe4' : '#b8322c', 41, 2 + k * 2, 6, 2); r('#2f3f6a', 41, 2, 2, 3);
      T.launch = tex(c); }
    // the cast net (atarraya) opening in the air, weights around its edge
    { const c = cv(24, 16), g = c.getContext('2d'), r = R(g); g.strokeStyle = '#e8e0c8'; g.lineWidth = 1;
      for (let k = 0; k <= 6; k++) { g.beginPath(); g.moveTo(12, 1); g.lineTo(1 + k * 3.7, 13); g.stroke(); }
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(12, 5 + k * 3, 3 + k * 3.6, 1.5 + k, 0, 0, Math.PI); g.stroke(); }
      for (let k = 0; k <= 6; k++) r('#6b6e72', k * 3.7, 13, 2, 2); T.netThrow = tex(c); }
    { const c = cv(16, 16), g = c.getContext('2d'), r = R(g); r('#3a3a34', 1, 4, 14, 11); g.strokeStyle = '#9a9a8a'; g.lineWidth = 1; for (let k = 2; k < 15; k += 2) { g.beginPath(); g.moveTo(k, 4); g.lineTo(k, 15); g.stroke(); } r('#8a6a3a', 1, 4, 14, 1); r('#8a6a3a', 1, 14, 14, 1); r('#e0733c', 6, 0, 4, 4); T.trapThrow = tex(c); }
    return T;
  },
  decor: [
    ...[[2.5, 6.5], [12.5, 7.5], [24.5, 7.5], [31.5, 6.5], [38.5, 7.5], [45.5, 9.5], [1.5, 12.5], [46, 14.5]].map(([x, z]) => ({ tex: 'palm', x, z, w: 1.4, h: 2.8 })),
    ...[[6.8, 9.6], [15.5, 9.4], [19.5, 9.6], [2.2, 15.2]].map(([x, z]) => ({ tex: 'palmLean', x, z, w: 1.7, h: 2.8 })),
    { tex: 'seagrape', x: 3.2, z: 9.3, w: 2, h: 2 }, { tex: 'seagrape', x: 16.8, z: 8.6, w: 1.8, h: 1.8 },
    ...[[13.6, 23.2], [7.9, 31.0]].map(([x, z]) => ({ tex: 'palm', x, z, w: .8, h: 1.6, y: .45 })),
    ...[[12.5, 14.5], [16.5, 17.5], [5.5, 25.5]].map(([x, z]) => ({ tex: 'flotilla', x, z, w: 1.8, h: 1.2 })),
    ...[[24.5, 9.6], [34.5, 9.6], [42.5, 9.6]].map(([x, z]) => ({ tex: 'sign', x, z, w: 1.1, h: .55 }))
  ],

  setup(api) {
    let schoolCv = null;
    // the schools: a dark shimmer on the water with silver flecks, and a fish leaping
    { const c = cv(48, 24), g = c.getContext('2d'); g.fillStyle = 'rgba(10,40,60,.55)'; g.beginPath(); g.ellipse(24, 14, 22, 8, 0, 0, 7); g.fill();
      for (let i = 0; i < 22; i++) { g.fillStyle = i % 3 ? 'rgba(220,235,240,.9)' : 'rgba(160,200,210,.9)'; g.fillRect(6 + Math.random() * 36, 9 + Math.random() * 10, 3, 1); } schoolCv = c; }
    const sc = schoolCv, jc = (() => { const c = cv(16, 12), g = c.getContext('2d'); g.fillStyle = '#c8d8e0'; g.beginPath(); g.ellipse(8, 6, 6, 2.5, -.5, 0, 7); g.fill(); g.fillStyle = '#9ab0bc'; g.beginPath(); g.moveTo(2, 9); g.lineTo(5, 6); g.lineTo(1, 4); g.fill(); return c; })();
    const schoolTex = U.tex(sc), jumpTex = U.tex(jc);
    schools = FISHING.slice(0, 4).map(([x, z], i) => ({ x, z, left: 10, slot: i, s: api.makeSprite(schoolTex, 1.8, .9, x, z, .05), j: api.makeSprite(jumpTex, .5, .38, x, z, .5) }));
    schools.forEach(sh => { sh.s.visible = false; sh.j.visible = false; });
    const { P3 } = api;
    // Esperanza: fishermen's houses of wood and zinc along the shore, boats pulled up on the sand
    [[3, 6, '#4fb8c8'], [6.5, 7, '#e8c24a'], [10, 6.5, '#e0733c'], [13.5, 7, '#a9d6be']].forEach(([x, z, c]) => {
      P3.box({ x, z, w: 2.2, h: 1.1, d: 1.8, color: c }); P3.gable({ x0: x - 1.2, z0: z - 1, x1: x + 1.2, z1: z + 1, y: 1.1, rise: .4, axis: 'x', color: '#9aa0a6', endColor: c });
      P3.box({ x, z: z + .91, w: .4, h: .7, d: .02, color: '#3a2a1c' });
    });
    [[5, 9.8, '#4fb8c8'], [11.5, 9.9, '#f3efe4']].forEach(([x, z, c]) => { P3.box({ x, z, w: 1.6, h: .25, d: .6, color: c }); P3.box({ x, z, y: .25, w: 1.6, h: .04, d: .62, color: '#2f5f8a' }); });
    for (let k = 0; k < 4; k++) P3.cyl({ x: 9.4, z: 11.2 + k, y: -.3, r: .08, h: .7, color: '#5a4430', seg: 6 });
    // the two cays off Esperanza: low green domes with rocky edges
    // low and wide, like Esperanza's cays: a rocky shoreline, a gentle slope, a low crown of brush
    [[14.5, 23.5, 2.2], [7.5, 31.5, 2.1]].forEach(([x, z, rr], n) => {
      P3.cyl({ x, z, y: -.1, r: rr * 1.02, r2: rr * 1.08, h: .18, color: '#8a8478', seg: 18 });
      P3.cyl({ x, z, y: .08, r: rr * .85, r2: rr, h: .22, color: '#5a8a3a', seg: 18 });
      P3.cyl({ x, z, y: .3, r: rr * .55, r2: rr * .85, h: .22, color: '#4f7f35', seg: 16 });
      P3.cyl({ x: x + .2, z, y: .52, r: rr * .25, r2: rr * .55, h: .14, color: '#44732e', seg: 14 });
      for (let k = 0; k < 14; k++) { const a = k * 2.4 + n, d = (k % 4) * .35 + .2; P3.ball({ x: x + Math.cos(a) * d * rr * .45, z: z + Math.sin(a) * d * rr * .45, y: .38 + (.5 - d * .2) * .3, r: .16 + (k % 3) * .05, color: k % 2 ? '#3d6a2a' : '#4a7a32' }); }
    });
    // rocks either side of the concrete boat ramp
    [[3.7, 10.7], [6.3, 10.6], [3.5, 10.2], [6.5, 10.1], [3.8, 9.7]].forEach(([x, z]) => P3.ball({ x, z, y: .02, r: .14, color: '#8a8478' }));
    // small boats moored in the shallows
    [[2.6, 13.6, '#f3efe4'], [5.2, 15.6, '#4fb8c8'], [12.6, 12.0, '#f3efe4'], [15.6, 13.2, '#e8c24a']].forEach(([x, z, c]) => { P3.box({ x, z, y: -.05, w: 1.4, h: .28, d: .5, color: c }); P3.box({ x: x + .72, z, y: .05, w: .1, h: .3, d: .14, color: '#3a3a3a' }); });
    // a destroyer standing offshore: gray hull, gun mount, radar mast
    P3.box({ x: 12.5, z: 43, w: 9, h: 1.2, d: 1.8, color: '#6b7278' }); P3.box({ x: 13, z: 43, y: 1.2, w: 3.2, h: 1.2, d: 1.4, color: '#7a8088' });
    P3.box({ x: 9.5, z: 43, y: 1.2, w: .8, h: .5, d: .8, color: '#5a6066' }); P3.box({ x: 9, z: 43, y: 1.45, w: 1.2, h: .08, d: .08, color: '#5a6066' });
    P3.box({ x: 13.5, z: 43, y: 2.4, w: .14, h: 2, d: .14, color: '#4a5056' }); P3.box({ x: 13.5, z: 43, y: 3.6, w: 1.4, h: .08, d: .08, color: '#4a5056' }); P3.box({ x: 13.5, z: 43, y: 4.1, w: .6, h: .3, d: .1, color: '#4a5056' });
    // smoke over the hills of the eastern end, where the range is being bombed
    [[45, 2, 1.4], [46, 3.5, 1.1], [44, 1.2, 1.0]].forEach(([x, z, rr], i) => { for (let k = 0; k < 4; k++) P3.ball({ x: x + k * .3, z, y: 1.6 + k * 1.1 + i * .3, r: rr * (1 + k * .25), color: k % 2 ? '#7a7a78' : '#9a9894' }); });
    // the Navy fence along the landing beach
    for (let x = 20; x < 44; x += 1) P3.box({ x, z: 8.8, w: .05, h: .9, d: .05, color: '#6b6e72' });
    P3.box({ x: 32, z: 8.8, y: .3, w: 24, h: .5, d: .02, color: '#9aa0a6' });
    // the amphibious ship offshore, gray, its bow to the beach
    P3.box({ x: 33, z: 43.2, w: 10.5, h: 1.8, d: 4.8, color: '#6b7278' }); P3.box({ x: 33, z: 43.2, y: 1.8, w: 10.6, h: .12, d: 4.9, color: '#5a6066' });
    P3.box({ x: 35, z: 44, y: 1.9, w: 3, h: 2.2, d: 2.4, color: '#7a8088' }); P3.box({ x: 35, z: 44, y: 4.1, w: .2, h: 1.4, d: .2, color: '#5a6066' });
    P3.box({ x: 33, z: 40.8, w: 10.5, h: .25, d: .05, color: '#f3efe4' });
    doors = [P3.box({ x: 31.2, z: 40.7, w: 3.4, h: 1.6, d: .12, color: '#5a6066' }), P3.box({ x: 34.8, z: 40.7, w: 3.4, h: 1.6, d: .12, color: '#5a6066' })];
    // markers where the decoy traps go: faint rings on the water
    SPOTS.forEach(p => {
      markers[p.id] = P3.cyl({ x: p.x, z: p.z, y: .02, r: .55, h: .03, color: '#e3b23c', seg: 16, open: true });
      warns[p.id] = P3.cyl({ x: p.x, z: p.z, y: .03, r: .8, h: .05, color: '#e0402c', seg: 16, open: true }); warns[p.id].visible = false;
    });
  },
  reset(api) {
    fish = 0; fishJumpT = 0; schools.forEach((sh, i) => { const [x, z] = FISHING[i]; sh.x = x; sh.z = z; sh.left = 10; sh.slot = i; sh.s.visible = false; sh.j.visible = false; });
    launching = false; launchT = 0; launchedN = 0; boomT = 6; cutT = 10;
    Object.values(markers).forEach(m => { m.visible = true; });
    Object.values(warns).forEach(m => { m.visible = false; });
    Object.values(buoys).flat().forEach(m => { m.visible = false; }); buoys = {}; live = {};
    doors.forEach((d, i) => { d.position.x = i ? 34.8 : 31.2; });
  },
  onPlace(spot, api) {
    const { P3 } = api;
    markers[spot.id].visible = false; live[spot.id] = spot; spot.targeted = false;
    // the decoy: a buoy on the surface, the line running down to the weighted cage and chain
    buoys[spot.id] = [
      P3.cyl({ x: spot.x, z: spot.z, y: 0, r: .14, h: .22, color: '#e0733c', seg: 10 }),
      P3.cyl({ x: spot.x, z: spot.z, y: .22, r: .02, h: .35, color: '#3a2a1c', seg: 4 }),
      P3.box({ x: spot.x + .02, z: spot.z, y: .52, w: .2, h: .12, d: .01, color: '#c8372d' }),
      P3.cyl({ x: spot.x, z: spot.z, y: -.3, r: .03, h: .3, color: '#c9a46a', seg: 4 })];
  },
  onNetLand(x, z, api) {
    const sh = schools.filter(q => q.s.visible && Math.hypot(q.x - x, q.z - z) < 2.8).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];   // a cast toward the shimmer is enough
    if (!sh) { api.say({ en: 'The net comes up empty. Look for the shimmer on the water.', es: 'La atarraya sale vacía. Busca el brillo en el agua.' }); return; }
    const n = Math.min(sh.left, 3 + Math.floor(Math.random() * 4)); sh.left -= n; fish += n;
    api.say({ en: `The net comes up heavy: ${n} fish! (${Math.min(fish, CATCH)}/${CATCH})`, es: `¡La atarraya sale pesada: ${n} peces! (${Math.min(fish, CATCH)}/${CATCH})` });
    if (sh.left <= 0) { sh.s.visible = false; sh.j.visible = false; sh.respawn = 5; }   // fished out: a new school appears elsewhere soon
  },
  onLanded(v, api) {
    if (fish > 0 && (api.objective === 'pesca' || api.objType === 'stop')) { const lost = Math.min(fish, 5); fish -= lost; api.say({ en: `A landing craft roars past. Its wake swamps the yola: ${lost} fish lost.`, es: `Una lancha pasa rugiendo. Su estela inunda la yola: se pierden ${lost} peces.` }); }
  },
  onStuck(v, spot, api) { api.say(spot ? { en: 'A propeller fouled in the line!', es: '¡Se enredó una hélice en la soga!' } : { en: 'The net caught the propeller!', es: '¡La atarraya enredó la hélice!' }); },
  onTick(dt, api) {
    boomT -= dt; if (boomT <= 0) { boomT = 9 + Math.random() * 8; api.thud(.12 + Math.random() * .08); }
    // the schools, once the fishing starts: drifting, a fish leaping now and then, new schools where old ones were fished out
    const fishingOn = api.objType === 'stop' || api.objective === 'pesca';
    if (fishingOn) {
      fishJumpT -= dt;
      schools.forEach(sh => {
        if (sh.respawn > 0) { sh.respawn -= dt; if (sh.respawn <= 0) { const used = schools.map(q => q.slot); const free = FISHING.map((_, i) => i).filter(i => !used.includes(i)); const slot = free[Math.floor(Math.random() * free.length)] ?? sh.slot; sh.slot = slot; [sh.x, sh.z] = FISHING[slot]; sh.left = 10; } return; }
        sh.s.visible = true; const t = performance.now() / 1000 + sh.slot; sh.s.position.set(sh.x + Math.sin(t * .4) * .4, .05, sh.z + Math.cos(t * .3) * .3);
        const jy = Math.max(0, Math.sin(t * 2.3)); sh.j.visible = jy > .6; sh.j.position.set(sh.x + .4, .3 + jy * .6, sh.z);
      });
    } else schools.forEach(sh => { sh.s.visible = false; sh.j.visible = false; });
    if (api.objective === 'pesca' && fish >= CATCH) api.complete();
    if (launchedN >= 9) launching = false;   // the Navy calls off the landing after a while
    if (!launching) return;
    doors.forEach((d, i) => { const tx = i ? 37.4 : 28.6; d.position.x += (tx - d.position.x) * Math.min(1, dt * .8); });
    launchT -= dt;
    if (launchT <= 0) {
      const x = LANES[launchedN % 3]; launchedN++; launchT = 6.5;
      api.launch({ path: [[x, 39.5], [x, 11.2]], speed: 1.05, build: ({ P3 }) => [
        P3.box({ x, z: 39.5, y: -.05, w: 1.3, h: .5, d: 2.2, color: '#6b7278' }),
        P3.box({ x, z: 38.45, y: -.05, w: 1.3, h: .6, d: .1, color: '#5a6066' }),
        P3.box({ x, z: 40.3, y: .45, w: .5, h: .4, d: .4, color: '#7a8088' }),
        P3.box({ x: x - .3, z: 39.3, y: .4, w: .2, h: .2, d: .2, color: '#3d4a2a' }),
        P3.box({ x: x + .3, z: 39.5, y: .4, w: .2, h: .2, d: .2, color: '#3d4a2a' }),
        P3.box({ x, z: 39.1, y: .4, w: .2, h: .2, d: .2, color: '#3d4a2a' })
      ] });
    }
  },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0;
    // the bow of the yola: white gunwales with a blue stripe meeting at the stem, wooden ribs inside
    g.fillStyle = '#7a5a3a'; g.beginPath(); g.moveTo(4 + ox, 72); g.lineTo(48 + ox, 30 + oy); g.lineTo(92 + ox, 72); g.fill();
    for (let k = 0; k < 4; k++) r('#5a4028', 20 + k * 8 + ox, 48 + k * 6 + oy, 56 - k * 16, 2);
    g.strokeStyle = '#f3efe4'; g.lineWidth = 5; g.beginPath(); g.moveTo(2 + ox, 72); g.lineTo(48 + ox, 28 + oy); g.lineTo(94 + ox, 72); g.stroke();
    g.strokeStyle = '#2f5f8a'; g.lineWidth = 2; g.beginPath(); g.moveTo(6 + ox, 72); g.lineTo(48 + ox, 32 + oy); g.lineTo(90 + ox, 72); g.stroke();
    // the catch, silver in the bottom of the boat
    for (let i = 0; i < Math.min(fish, CATCH); i++) { const fx = 22 + (i * 7) % 52 + ox, fy = 60 - Math.floor(i / 8) * 4 + oy; r('#b8c8d0', fx, fy, 6, 2); r('#8a9aa4', fx + 5, fy, 2, 2); }
    const n = api.carry;
    // the old traps stacked in the boat, and a coil of rope
    for (let i = 0; i < Math.min(n, 6); i++) { const x = 28 + (i % 3) * 12 + ox, y = 56 - Math.floor(i / 3) * 9 + oy;
      r('#3a3a34', x, y, 11, 8); g.strokeStyle = '#9a9a8a'; g.lineWidth = 1;
      for (let k = 1; k < 11; k += 2) { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + k, y + 8); g.stroke(); } for (let k = 1; k < 8; k += 2) { g.beginPath(); g.moveTo(x, y + k); g.lineTo(x + 11, y + k); g.stroke(); }
      r('#8a6a3a', x, y, 11, 1); r('#8a6a3a', x, y + 7, 11, 1); r('#8a6a3a', x, y, 1, 8); r('#8a6a3a', x + 10, y, 1, 8); r('#e0733c', x + 4, y - 3, 3, 3); }
    g.strokeStyle = '#c9a46a'; g.lineWidth = 2; g.beginPath(); g.arc(70 + ox, 64 + oy, 5, 0, 7); g.stroke();
    if (kick > 0) { const k = kick * 20 | 0; r('#b07b52', 30 + ox, 40 + k, 12, 10); r('#b07b52', 56 + ox, 40 + k, 12, 10); r('#3a3a34', 38 + ox, 26 + k, 22, 16); r('#8a6a3a', 38 + ox, 26 + k, 22, 2); r('#e0733c', 46 + ox, 20 + k, 5, 5); }
  },
  hudRight: c => (api.objType === 'stop' || api.objective === 'pesca' || api.objective === 'regreso') ? { label: { en: 'Fish', es: 'Peces' }, value: `${Math.min(fish, CATCH)}/${CATCH}` } : { label: { en: 'Traps in boat', es: 'Nasas en el bote' }, value: `${c.carry}` },

  enemyTypes: { launch: { watch: true, size: [1.8, 1.05], draw: f => api.wallTex('launch') } },
  start: { x: 6.5, z: 18.5, yaw: -Math.PI * .75, ammo: 0 },
  enemies: [
    [22, 22, 'launch', null, [[22.5, 22], [42.5, 22]]],
    [42, 31, 'launch', null, [[42.5, 31.5], [23.5, 31.5]]],
    [24, 13, 'launch', null, [[24.5, 13.2], [41.5, 13.2]]]
  ],
  pickups: [],

  npcs: [
    { id: 'zenon', x: 8.5, z: 13.2, name: 'Carlos "Taso" Zenón',
      draw: () => personTex({ shirt: '#b8483a', plaid: true, pants: '#3a4a5a', straw: true, mustache: true, skin: '#9c6a45' }),
      lines: [
        { en: 'We went to see the admiral and told him his ships were destroying our traps and our reefs. He laughed in my face.', es: 'Fuimos a ver al almirante y le dijimos que sus barcos nos estaban destruyendo las nasas y los arrecifes. Se me echó a reír en la cara.' },
        { en: 'The fishermen asked me: what are we going to do? I told them: ¡Hay que pelear!', es: 'Los pescadores me preguntaron: ¿qué vamos a hacer? Les contesté: ¡Hay que pelear!' },
        { en: 'Take the old traps. Buoys on top so they look like ours, rope, and chain below so it reaches the propellers. Drop them in the lanes where the landing craft will come. The other boats have more traps for you.', es: 'Llévate las nasas viejas. Boyas arriba para que parezcan nuestras, soga, y cadena abajo para que llegue a las hélices. Tíralas en los carriles por donde van a venir las barcazas. Los otros botes tienen más nasas para ti.' }
      ],
      card: {
        title: { en: 'The fishermen of Vieques', es: 'Los pescadores de Vieques' },
        text: {
          en: 'Between 1978 and 1983, the fishermen of Vieques, led by Carlos "Taso" Zenón, president of the Asociación de Pescadores, confronted the U.S. Navy at sea in their small boats and interrupted more than thirty military exercises. The Navy\'s ships destroyed their fishing gear and its bombs damaged the reefs. In one action, they rigged old traps as decoys, with buoys, rope, and chain, where the landing craft would pass; the craft\'s propellers jammed and the landing stopped.',
          es: 'Entre 1978 y 1983, los pescadores de Vieques, dirigidos por Carlos "Taso" Zenón, presidente de la Asociación de Pescadores, enfrentaron a la Marina de Estados Unidos en el mar en sus botes pequeños e interrumpieron más de treinta ejercicios militares. Los barcos de la Marina les destruían el equipo de pesca y sus bombas dañaban los arrecifes. En una acción, prepararon nasas viejas como señuelo, con boyas, soga y cadena, por donde iban a pasar las barcazas; las hélices se trancaron y el desembarco se detuvo.'
        },
        source: { en: 'Carlos Zenón, interviews in Primera Hora and the Vieques Struggle digital archive (Georgia Tech); Zenón y la Flotilla Rebelde, documentary by Juan Carlos Dávila.', es: 'Carlos Zenón, entrevistas en Primera Hora y en el archivo digital Vieques Struggle (Georgia Tech); Zenón y la Flotilla Rebelde, documental de Juan Carlos Dávila.' }
      } },
    { id: 'pescadora', x: 6.5, z: 10.4, name: { en: 'Fisherman\'s wife', es: 'Esposa de pescador' },
      draw: () => personTex({ shirt: '#c8372d', pants: '#3a3a40', longHair: true, skin: '#b07b52', rope: true }),
      lines: [
        { en: 'My parents had a farm on the other end of the island. In the forties the Navy came and gave them days to leave.', es: 'Mis padres tenían una finca en la otra punta de la isla. En los cuarenta llegó la Marina y les dio unos días para irse.' },
        { en: 'Now the Navy has two-thirds of Vieques and we are squeezed in the middle. The sea is what we have left.', es: 'Ahora la Marina tiene dos terceras partes de Vieques y nosotros estamos apretados en el medio. El mar es lo que nos queda.' },
        { en: 'Watch the gray launches. Wait for them to turn their backs before you drop a trap.', es: 'Pendiente a las lanchas grises. Espera a que te den la espalda antes de tirar una nasa.' }
      ],
      card: {
        title: { en: 'The land taken', es: 'La tierra expropiada' },
        text: {
          en: 'In the 1940s, the U.S. Navy expropriated about two-thirds of Vieques, at both ends of the island, for bases, depots, and a bombing range. Families were given little notice to leave homes and farms, and many were moved to resettlement tracts in the center of the island. The struggle of the Vieques fishermen grew out of that loss.',
          es: 'En los años cuarenta, la Marina de Estados Unidos expropió cerca de dos terceras partes de Vieques, en ambos extremos de la isla, para bases, almacenes y un campo de tiro. A las familias les dieron poco aviso para dejar sus casas y fincas, y muchas fueron reubicadas en parcelas en el centro de la isla. La lucha de los pescadores de Vieques nació de esa pérdida.'
        },
        source: { en: 'Vieques Struggle digital archive (Georgia Tech); histories of the Navy in Vieques.', es: 'Archivo digital Vieques Struggle (Georgia Tech); historias de la Marina en Vieques.' }
      } }
  ],

  objectives: [
    { type: 'reach', target: { x: 10.5, z: 13 }, r: 1.6, ring: true, ringR: 1.6,
      how: { en: 'Steer to the glowing circle at the fishermen\'s dock.', es: 'Ve al círculo que brilla en el muelle de los pescadores.' },
      text: { en: 'Load the old traps at the dock', es: 'Carga las nasas viejas en el muelle' }, sub: { en: 'The fishermen\'s dock at Esperanza', es: 'El muelle de los pescadores en Esperanza' },
      done: { en: 'Three traps in the boat. Set them at the yellow rings in the landing lanes, then reload at the dock or from the flotilla\'s boats.', es: 'Tres nasas en el bote. Ponlas en los aros amarillos de los carriles de desembarco, y luego recarga en el muelle o en los botes de la flotilla.' },
      onDone(api) { api.setCarry(3); } },
    { type: 'place', count: 6, ring: 'empty',
      target: { x: 32.5, z: 21.5 },
      text: { en: 'Set the decoy traps in the landing lanes', es: 'Pon las nasas de señuelo en los carriles' },
      sub: c => c.carry > 0 ? { en: `${c.placed}/6 set, ${c.carry} in the boat`, es: `${c.placed}/6 puestas, ${c.carry} en el bote` } : { en: `${c.placed}/6 set. Reload at the dock or a flotilla boat`, es: `${c.placed}/6 puestas. Recarga en el muelle o en un bote de la flotilla` },
      done: { en: 'The traps are set. Out at sea, the Navy ship is opening its bow doors. Any craft that slips past the traps, stop it with your cast net.', es: 'Las nasas están puestas. Mar afuera, el barco de la Marina está abriendo sus compuertas. A la barcaza que se escape de las nasas, párala con la atarraya.' } },
    { type: 'stop', count: 5, maxLanded: 2, target: { x: 32.5, z: 30 }, how: { en: 'The traps hold the lanes. Meanwhile, fish: throw your net ("Throw net") over the shimmering schools on the west side of the bay. A net that lands on a landing craft fouls its propeller.', es: 'Mete tu yola en un carril y oprime "Tirar atarraya" hacia una lancha, o tira nasas en su camino. Busca más nasas en el muelle.' }, allowPlace: true,
      text: { en: 'Stop the landing', es: 'Detén el desembarco' },
      sub: c => ({ en: `${c.stopped}/5 stopped, ${c.landed} landed (3 and the landing succeeds). Fish: ${Math.min(fish, CATCH)}/${CATCH}`, es: `${c.stopped}/5 detenidas, ${c.landed} desembarcadas (con 3, el desembarco triunfa)` }),
      onBegin(api) { launching = true; launchT = 4; cutT = 2; api.setStealth(false); } },
    { id: 'pesca', type: 'custom', target: { x: 15, z: 26 },
      how: { en: 'Steer to the shimmering schools and press "Throw net" over them. If a landing craft gets through, its wake costs you fish.', es: 'Ve a los cardúmenes que brillan y oprime "Tirar atarraya" sobre ellos. Si una lancha pasa, su estela te cuesta peces.' },
      text: { en: 'Fill the boat', es: 'Llena el bote' }, sub: c => ({ en: `${Math.min(fish, CATCH)}/${CATCH} fish. This is what the Navy keeps you from.`, es: `${Math.min(fish, CATCH)}/${CATCH} peces. Esto es lo que la Marina no te deja hacer.` }),
      done: { en: 'The boat is full. The landing has stalled in the lanes. Take the catch home.', es: 'El bote está lleno. El desembarco se quedó atascado en los carriles. Lleva la pesca a casa.' } },
    { id: 'regreso', type: 'reach', target: { x: 10.5, z: 13 }, r: 1.6, ring: true, ringR: 1.6,
      text: { en: 'Bring the catch home', es: 'Lleva la pesca a casa' }, sub: { en: 'The fishermen\'s dock at Esperanza', es: 'El muelle de los pescadores en Esperanza' } }
  ],

  victory: {
    caption: { en: 'Vieques. 1979.', es: 'Vieques. 1979.' },
    alt: { en: 'Dawn over the bay: gray landing craft stalled in the water, the Navy ship behind them, and the fishermen\'s yolas circling with Puerto Rican flags', es: 'Amanecer sobre la bahía: barcazas grises detenidas en el agua, el barco de la Marina detrás, y las yolas de los pescadores dando vueltas con banderas de Puerto Rico' },
    title: { en: 'THE FLOTILLA', es: 'LA FLOTILLA' },
    text: {
      en: 'From 1978 to 1983, the fishermen of Vieques, led by Carlos "Taso" Zenón, faced the U.S. Navy at sea in their small boats and interrupted more than thirty of its exercises. With old traps rigged to foul the propellers, they stopped landings by the most powerful navy in the world. The struggle they began on the water went on until the Navy left Vieques in 2003. For the fishermen of Vieques, the fight was about their living: the Navy\'s bombing and landings kept them from their own fishing grounds. Fishing in the game stands for that.',
      es: 'De 1978 a 1983, los pescadores de Vieques, dirigidos por Carlos "Taso" Zenón, enfrentaron a la Marina de Estados Unidos en el mar en sus botes pequeños e interrumpieron más de treinta de sus ejercicios. Con nasas viejas preparadas para trancar las hélices, detuvieron desembarcos de la marina más poderosa del mundo. La lucha que comenzaron en el agua continuó hasta que la Marina salió de Vieques en 2003. Para los pescadores de Vieques, la lucha era por su sustento: los bombardeos y desembarcos de la Marina no los dejaban llegar a sus propios caladeros. La pesca en el juego representa eso.'
    },
    source: { en: 'Democracy Now! (2020); Primera Hora; Vieques Struggle digital archive (Georgia Tech); Zenón y la Flotilla Rebelde (Juan Carlos Dávila).', es: 'Democracy Now! (2020); Primera Hora; archivo digital Vieques Struggle (Georgia Tech); Zenón y la Flotilla Rebelde (Juan Carlos Dávila).' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(1979);
      ['#3a4a7a', '#6a5a8a', '#b07088', '#e09a88', '#f0c098'].forEach((c, i) => r(c, 0, i * 10, W2, 10));
      g.fillStyle = '#ffd890'; g.beginPath(); g.arc(150, 50, 9, Math.PI, 0); g.fill();
      for (let x = 0; x < W2; x++) { const t = x / W2 * Math.PI * 2; r('#3f4a4a', x, 50 - 4 - 4 * Math.sin(t * 2 + 1) - 2 * Math.sin(t * 5), 1, 10); }
      r('#2a5a7a', 0, 50, W2, 70); for (let i = 0; i < 60; i++) r(U.rnd() < .5 ? '#4a7a98' : '#f0b488', U.rnd() * W2, 52 + U.rnd() * 66, 6, 1);
      for (let y = 51; y < 70; y += 3) r('#f0c098', 140 + (U.rnd() - .5) * 8, y, 20 - (y - 51) * .6, 1);
      // the Navy ship on the horizon, bow doors open
      r('#5a6068', 96, 42, 50, 9); r('#6b7278', 116, 32, 14, 10); r('#5a6068', 122, 24, 2, 8); r('#3a4048', 92, 44, 4, 7); r('#3a4048', 146, 44, 4, 7);
      // landing craft stalled in the lanes, tilted, spray at their sterns
      [[40, 72, .1], [86, 78, -.08], [130, 70, .06]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); r('#6b7278', -12, -4, 24, 8); r('#5a6066', -12, -6, 3, 10); r('#7a8088', 6, -8, 5, 5); r('#3d4a2a', -6, -6, 3, 2); r('#3d4a2a', -1, -6, 3, 2); g.restore(); r('rgba(255,255,255,.6)', x + 10, y + 3, 8, 2); });
      // buoys
      [[56, 80], [70, 74], [110, 84], [150, 78]].forEach(([x, y]) => { r('#e0733c', x, y, 3, 3); r('#3a2a1c', x + 1, y - 4, 1, 4); r('#c8372d', x + 2, y - 4, 2, 2); });
      // the fishermen's yolas, with flags
      [[20, 96, '#4fb8c8'], [64, 104, '#f3efe4'], [112, 100, '#e8c24a'], [160, 106, '#4fb8c8']].forEach(([x, y, c]) => {
        g.fillStyle = c; g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x + 18, y); g.lineTo(x + 12, y + 6); g.lineTo(x - 12, y + 6); g.fill(); r('#2f5f8a', x - 14, y + 1, 30, 1);
        r('#b8483a', x - 5, y - 6, 5, 6); r('#9c6a45', x - 4, y - 10, 3, 4); r('#d9c47a', x - 7, y - 11, 9, 2); r('#d9c47a', x - 5, y - 13, 5, 2); r('#9c6a45', x - 1, y - 16, 2, 6);
        r('#6b4a2e', x + 6, y - 14, 1, 14); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, x + 7, y - 14, 9, 6);
      });
    }
  },
  defeat: { title: { en: 'STOPPED', es: 'DETENIDO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } },
  caught: {
    title: { en: 'BOARDED', es: 'ABORDADO' },
    text: { en: 'A Navy launch caught you rigging the traps and towed your yola back to shore. The fishermen will go out again at dawn.', es: 'Una lancha de la Marina te sorprendió poniendo las nasas y remolcó tu yola hasta la orilla. Los pescadores saldrán otra vez al amanecer.' }
  },
  landedDefeat: {
    title: { en: 'THEY LANDED', es: 'DESEMBARCARON' },
    text: { en: 'Too many landing craft reached the beach. Set the traps across every lane, and put your boat in the way of any that slip through.', es: 'Demasiadas barcazas llegaron a la playa. Pon nasas en todos los carriles, y ponle tu bote al frente a cualquiera que se escape.' }
  }
};
});
