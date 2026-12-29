/* Chapter: La Intentona de Yauco. March 24, 1897, at night.
   Antonio Mattei Lluberas, a coffee planter, brought a flag back from the Puerto Rican Revolutionary Committee in New
   York. When the plot was discovered, Fidel Vélez forced the rising to begin at once: on March 24, he and José
   "Águila Blanca" Maldonado Román gathered 60 to 70 men at Susúa Arriba, outside Yauco, unfurled the flag that is
   Puerto Rico's flag today, for the first time on the island, and marched to seize the arms of the Guardia Civil
   barracks. The Spanish were waiting. The rising failed; the flag survived.
   A combat chapter built honestly around the ambush: you cannot take the town, because they did not. You save the
   flag. The places are composites of Yauco's coffee hills and town, not surveys. */
Retro.stage('1897-yauco', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const CREST = { x: 22, z: 3.6 }, CUARTEL = { x: 22, z: 41.4 }, COFFEE = { x: 11.5, z: 16.5 };
const FLAG = { id: 'bandera', x: 15.6, z: 9.4, count: 1, when: ['flag'], label: { en: 'Take the flag from Mattei Lluberas', es: 'Recibe la bandera de Mattei Lluberas' } };
let hasFlag = false, raised = false, ambushed = false, flagMeshes = [];

// the flag of Puerto Rico as it flew at Yauco: the sky blue of 1895, the triangle at the staff, the lone star
function prFlag(g, x, y, w, h) {
  const r = R(g); for (let k = 0; k < 5; k++) r(k % 2 ? '#f3efe4' : '#c8302a', x, y + k * h / 5, w, h / 5 + .5);
  g.fillStyle = '#5aa8e0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .45, y + h / 2); g.lineTo(x, y + h); g.closePath(); g.fill();
  const sx = x + w * .15, sy = y + h / 2, rr = h * .16; g.fillStyle = '#f3efe4'; g.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? rr * .45 : rr; g.lineTo(sx + Math.cos(a) * d, sy + Math.sin(a) * d); } g.fill();
}

/* ---------- walls ---------- */
function hillTex() { const c = cv(32, 64), g = c.getContext('2d'); g.fillStyle = '#10201a'; g.fillRect(0, 0, 32, 64); for (let i = 0; i < 80; i++) { g.fillStyle = ['#152a20', '#0c1812', '#1a3224'][i % 3]; g.beginPath(); g.arc(rnd() * 32, rnd() * 64, 2 + rnd() * 3, 0, 7); g.fill(); } return tex(c); }
// a coffee hacienda house of the 1890s: wood above a masonry base, a long balcony
function haciendaTex() {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g), w = shade('#d8c8a0', -.55);
  r(w, 0, 0, 64, 40); for (let x = 0; x < 64; x += 3) r(shade(w, -.12), x, 0, 1, 40); r(shade('#8a8070', -.5), 0, 40, 64, 24);
  for (let x = 5; x < 64; x += 15) { r('#e8a040', x, 10, 9, 14); r('#3a2a1c', x + 4, 10, 1, 14); }
  r('#4a3424', 0, 26, 64, 2); for (let x = 1; x < 64; x += 3) r('#5a4430', x, 28, 1, 6); r('#4a3424', 0, 34, 64, 2);
  r('#2a1e16', 26, 46, 12, 18);
  return tex(c);
}
function townTex(col, v) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), w = shade(col, -.55);
  r(w, 0, 0, 32, 48); speckle(g, 32, 48, w, 40, .05); r(shade(w, .12), 0, 0, 32, 3);
  [4, 18].forEach(x => { r(v % 2 ? '#e8a040' : '#1a1e24', x, 8, 9, 12); r('#3a2a1c', x + 4, 8, 1, 12); });
  r(shade(w, -.3), 0, 21, 32, 1); for (let x = 1; x < 32; x += 2) r(shade(w, -.3), x, 22, 1, 4); r(shade(w, -.3), 0, 26, 32, 1);
  r('#2a1e16', 4, 30, 9, 18); r('#2a1e16', 19, 30, 9, 18);
  return tex(c);
}
// the casa-cuartel of the Guardia Civil: thick masonry, barred windows, the sign over the door
function cuartelTex(sign) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), w = shade('#e0d4b8', -.5);
  r(w, 0, 0, 32, 48); for (let y = 0; y < 48; y += 4) r(shade(w, -.08), 0, y, 32, 1); r(shade(w, .12), 0, 0, 32, 4);
  [4, 20].forEach(x => { r('#1a1e24', x, 10, 8, 12); for (let k = x; k < x + 8; k += 2) r('#4a4a50', k, 10, 1, 12); });
  if (sign) { r('#f3efe4', 3, 25, 26, 6); g.fillStyle = '#1a1a1a'; g.font = 'bold 4px monospace'; g.textBaseline = 'top'; g.fillText('GUARDIA CIVIL', 3.5, 26); r('#2a1e16', 10, 33, 12, 15); }
  else r('#2a1e16', 10, 33, 12, 15);
  return tex(c);
}
function churchTex() {
  const c = cv(32, 64), g = c.getContext('2d'), r = R(g), w = shade('#f0ece0', -.45);
  r(w, 0, 0, 32, 64); r(shade(w, .15), 0, 0, 32, 3); g.fillStyle = '#e8a040'; g.beginPath(); g.arc(16, 16, 4, 0, 7); g.fill();
  r('#2a1e16', 10, 40, 12, 24); g.fillStyle = '#2a1e16'; g.beginPath(); g.arc(16, 40, 6, Math.PI, 0); g.fill();
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p, frame) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#9c6a45';
  if (frame === 'down') { r('rgba(0,0,0,.3)', 2, 45, 28, 3); r(p.pants || '#e8e0d0', 18, 40, 12, 5); r(p.shirt, 8, 38, 11, 7); r(skin, 3, 40, 5, 4); r(p.tricorn ? '#141414' : '#c8b070', 1, 37, 5, 3); return tex(c); }
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  r(p.pants || '#e8e0d0', 11, 30, 4, 15); r(p.pants || '#e8e0d0', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16);
  if (p.stripes) for (let x = 9; x < 23; x += 2) r('#8aa0c8', x, 15, 1, 16);
  if (p.stripes) for (let x = 11; x < 21; x += 2) r('#8aa0c8', x, 30, 1, 15);
  r(p.shirt, 6, 16, 3, 10); r(p.shirt, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  if (p.belts) { g.strokeStyle = '#e8c040'; g.lineWidth = 2; g.beginPath(); g.moveTo(9, 15); g.lineTo(22, 30); g.moveTo(22, 15); g.lineTo(9, 30); g.stroke(); }
  if (p.suit) { r('#f3efe4', 14, 15, 4, 8); r('#2a1e16', 15, 16, 2, 6); }
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  r(p.hair || '#1e1812', 11, 3, 10, 4);
  if (p.mustache) r('#2a1d14', 13, 12, 6, 1);
  if (p.straw) { r('#d9c47a', 7, 4, 18, 2); r('#d9c47a', 11, 0, 10, 5); r('#8a6a3a', 11, 3, 10, 1); }
  if (p.tricorn) { r('#141414', 8, 2, 16, 4); r('#141414', 11, 0, 10, 3); r('#2a2a2e', 8, 4, 16, 1); r('#141414', 6, 3, 3, 2); r('#141414', 23, 3, 3, 2); }
  if (p.white) { r('#f3efe4', 10, 1, 12, 4); }
  if (p.machete) { r('#8a8e94', 25, 18, 2, 12); r('#8a8e94', 26, 16, 2, 3); r('#5a3a22', 25, 30, 2, 4); }
  if (p.rifle) { r('#5a3a22', 24, 8, 2, 26); r('#6b6e72', 24, 2, 1, 8); }
  if (frame === 'shoot') { r('rgba(220,220,220,.85)', 20, 4, 10, 6); r('#ffe27a', 24, 6, 6, 6); }
  if (frame === 'hurt') { g.globalCompositeOperation = 'source-atop'; r('rgba(255,255,255,.55)', 0, 0, 32, 48); }
  return tex(c);
}
const RAYADILLO = { shirt: '#e8ecf0', pants: '#e8ecf0', stripes: true, straw: true, skin: '#d8aa84', rifle: true };
const GUARDIA = { shirt: '#1e2a40', pants: '#e8e4d8', tricorn: true, belts: true, mustache: true, skin: '#d8aa84', rifle: true };

return {
  seed: 1897,
  stageLabel: { en: 'Yauco<br>March 1897', es: 'Yauco<br>marzo 1897' },
  briefing: {
    en: 'March 24, 1897, at night, Susúa Arriba, in the coffee hills above Yauco. The Spanish know about the plan, so Fidel Vélez has ordered the rising to begin tonight. Take the flag that Antonio Mattei Lluberas brought from New York, and unfurl it on the crest: it has never flown on the island. Then march down to Yauco to seize the arms of the Guardia Civil barracks. Whatever happens in town, the flag must not fall.',
    es: '24 de marzo de 1897, de noche, Susúa Arriba, en los cafetales sobre Yauco. Los españoles saben del plan, así que Fidel Vélez ordenó que el levantamiento empiece esta noche. Recibe la bandera que Antonio Mattei Lluberas trajo de Nueva York, y despliégala en la cima: nunca ha ondeado en la isla. Después baja a Yauco a tomar las armas del cuartel de la Guardia Civil. Pase lo que pase en el pueblo, la bandera no puede caer.'
  },
  music: { intro: 'coquiNight', play: 'danzaNoche', win: 'danza', lose: 'lament' },
  sky: { top: '#0a1028', horizon: '#26284a', ridges: [['#0c1a14', 120, 10, 3], ['#0a1610', 128, 7, 5]],
    paint(g) { for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,240,${.3 + Math.random() * .6})`; g.fillRect(Math.random() * 1024, Math.random() * 110, 1, 1); } g.fillStyle = '#f0ecd0'; g.beginPath(); g.arc(520, 30, 7, 0, 7); g.fill(); } },
  fog: { color: '#141a30', near: 6, far: 26 },
  loadSpots: [FLAG], loadMax: 99, loadOne: true, loadRadius: 1.6,

  intro: {
    name: { en: 'THE LONE STAR', es: 'LA MONOESTRELLADA' },
    alt: { en: 'A flag with a lone star unfurling on a dark hilltop', es: 'Una bandera de una sola estrella desplegándose en una loma oscura' },
    lines: [
      { en: 'March 24, 1897. Susúa Arriba, above Yauco.', es: '24 de marzo de 1897. Susúa Arriba, sobre Yauco.' },
      { en: 'In New York, exiles adopted a new flag two years ago: the Cuban flag with its colors reversed, a lone star in a sky-blue triangle.', es: 'En Nueva York, los exiliados adoptaron una bandera nueva hace dos años: la bandera cubana con los colores invertidos, una sola estrella en un triángulo azul celeste.' },
      { en: 'Tonight, sixty or seventy men will carry it into Yauco.', es: 'Esta noche, sesenta o setenta hombres la llevarán a Yauco.' }
    ],
    paint: (g, w, h, U) => U.paintFlag(g, 32, 30, 92, 66, 7.2, 1.5, [40, 48, 6]),   // the lone star flag in true color
    lum(x, y) {
      let v = .1 + y / 600;
      for (let x2 = 0; x2 < 120; x2++) { const h = 84 - 10 * Math.sin(x2 / 18 + 1); if (x === x2 && y > h) v = .05; }
      if (x > 30 && x < 32 && y > 30 && y < 90) v = .3;
      if (x >= 32 && x < 92 && y >= 30 && y < 66) { const band = Math.floor((y - 30) / 7.2) % 2; v = band ? .92 : .42; if ((x - 32) < (18 - Math.abs(y - 48)) * 1.5) { v = .2; if (U.inStar(x, y, 40, 48, 6)) v = .99; } }
      return v;
    }
  },

  // Legend: g hill ground, f coffee, s drying platform, p trail, c town street, z plaza, H hacienda house,
  // T town houses, Q Guardia Civil barracks, I church, M hillside, X edge
  map: {
    W: 44, H: 56, fill: 'M', solid: 'HTQIMX', hidden: 'X',
    heights: { H: 2.0, T: 2.2, Q: 2.6, I: 2.8, M: 3.4 },
    layout(G) {
      // Susúa Arriba: the crest, the hacienda, the coffee
      G.rect(3, 2, 34, 16, 'f'); G.rect(17, 2, 27, 5, 'g'); G.rect(10, 6, 22, 11, 'g'); G.rect(24, 6, 30, 10, 's');
      G.rect(10, 6, 14, 8, 'H'); G.rect(17, 5, 19, 6, 'p'); G.rect(9, 12, 14, 16, 'p');
      // the trail down
      G.rect(10, 16, 13, 24, 'p'); G.rect(10, 24, 27, 27, 'p'); G.rect(24, 27, 27, 35, 'p'); G.rect(14, 18, 16, 23, 'f'); G.rect(28, 25, 31, 33, 'f');
      // Yauco
      G.rect(4, 36, 40, 53, 'T');
      G.rect(5, 36, 39, 37, 'c'); G.rect(5, 50, 39, 51, 'c'); G.rect(5, 36, 6, 53, 'c'); G.rect(38, 36, 39, 53, 'c');
      G.rect(15, 38, 29, 49, 'c'); G.rect(17, 43, 27, 48, 'z');
      G.rect(18, 38, 26, 40, 'Q'); G.rect(9, 42, 14, 48, 'I'); G.rect(24, 36, 27, 36, 'p');
      G.border('X');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x];
      if (ch === 'T') return 'T_' + (((x * 7 + y * 13) >> 1) % 4);
      if (ch === 'Q') return 'Q_' + (di === 1 && x === 22 ? 1 : 0);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'g') { r('#1e2a1a', px, py, T, T); speckle(g, T, T, '#1e2a1a', 14, .25, px, py); }
      else if (ch === 'f') { r('#14201a', px, py, T, T); for (let i = 0; i < 6; i++) r(rnd() < .3 ? '#6a1a1a' : '#1e3424', px + rnd() * 13, py + rnd() * 13, 3, 3); }
      else if (ch === 's') { r('#3a3a3a', px, py, T, T); r('#2e2e2e', px, py, T, 1); r('#2e2e2e', px, py, 1, T); }
      else if (ch === 'p') { r('#3a2a20', px, py, T, T); speckle(g, T, T, '#3a2a20', 10, .2, px, py); }
      else if (ch === 'c') { r('#3a3430', px, py, T, T); speckle(g, T, T, '#3a3430', 12, .2, px, py); }
      else if (ch === 'z') { r('#4a4438', px, py, T, T); r('#3a3428', px, py, T, 1); r('#3a3428', px, py, 1, T); }
      else r('#101410', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    T.M_0 = hillTex(); T.X_0 = T.M_0; T.H_0 = haciendaTex(); T.Q_0 = cuartelTex(false); T.Q_1 = cuartelTex(true); T.I_0 = churchTex();
    ['#e8c890', '#a8c8d8', '#e8a888', '#c8d8a8'].forEach((col, i) => { T['T_' + i] = townTex(col, i); });
    { const c = cv(24, 24), g = c.getContext('2d'), r = R(g); for (let i = 0; i < 40; i++) { g.fillStyle = ['#1e3424', '#14281c', '#2a4430'][i % 3]; g.beginPath(); g.arc(12 + (rnd() - .5) * 18, 12 + (rnd() - .5) * 16, 2 + rnd() * 2, 0, 7); g.fill(); } for (let i = 0; i < 10; i++) r('#8a1e1e', 4 + rnd() * 16, 6 + rnd() * 14, 2, 2); r('#2a1e16', 11, 18, 2, 6); T.coffee = tex(c); }
    { const c = cv(8, 24), g = c.getContext('2d'), r = R(g); r('#4a3424', 3, 8, 2, 16); r('#ff9a2a', 2, 3, 4, 5); r('#ffe08a', 3, 4, 2, 3); T.torch = tex(c); }
    // the flag on its staff, once unfurled at the crest
    { const c = cv(48, 30), g = c.getContext('2d'); prFlag(g, 0, 0, 48, 30); T.flagStaff = tex(c); }
    T.rebel0 = personTex({ shirt: '#e8e0d0', pants: '#c8bca0', straw: true, machete: true }); T.rebel1 = personTex({ shirt: '#c8a080', pants: '#e8e0d0', straw: true, machete: true, skin: '#6b4226' });
    T.rebel2 = personTex({ shirt: '#a8b8c8', pants: '#e8e0d0', machete: true, skin: '#8a5a39' }); T.rebel3 = personTex({ shirt: '#e8e0d0', pants: '#5a4a3a', straw: true, rifle: true, skin: '#c48a5e' });
    return T;
  },
  decor: [
    ...[[4, 12], [6, 14], [8, 4], [26, 12.5], [30, 14], [32, 4], [5, 7.5], [32, 11], [14.6, 19], [15.4, 22], [29, 26], [30, 30], [29, 33], [8.6, 14]].map(([x, z]) => ({ tex: 'coffee', x, z, w: 1.1, h: 1.1 })),
    ...[[17.4, 3], [26.6, 3], [11, 11.6], [12.6, 23.6], [25.6, 26.4], [17.2, 42.6], [27, 42.6], [17.2, 48.6], [27, 48.6]].map(([x, z]) => ({ tex: 'torch', x, z, w: .25, h: .8, y: .1 })),
    ...[[18.6, 4.4], [20, 2.8], [24.4, 2.8], [25.6, 4.4], [12, 9.6], [16.8, 10.6], [20.4, 9.4]].map(([x, z], i) => ({ tex: 'rebel' + (i % 4), x, z, w: .7, h: 1.05 }))
  ],

  setup(api) {
    const { P3 } = api;
    P3.gable({ x0: 9.8, z0: 5.8, x1: 15.2, z1: 9.2, y: 2.0, rise: .6, axis: 'x', color: '#5a5a5e', endColor: '#6a5a44' });
    P3.box({ x: 22, z: 38.2, y: 2.6, w: 9, h: .3, d: 3.2, color: '#9a9488' });
    P3.box({ x: 11.5, z: 44, y: 2.8, w: 1.4, h: 1.6, d: 1.4, color: '#9a9890' }); P3.cone({ x: 11.5, z: 44, y: 4.4, r: .9, h: .9, color: '#5a5650', seg: 4 });
    // an empty flagpole on the crest, on a cairn of stones, waiting for the flag
    P3.box({ x: CREST.x, z: CREST.z, w: .09, h: 3.2, d: .09, color: '#c8c2b8' }); P3.ball({ x: CREST.x, z: CREST.z, y: 3.22, r: .08, color: '#d8c060' });
    [[-.25, -.1], [.22, .15], [0, .28], [-.1, -.3], [.3, -.2]].forEach(([dx, dz], i) => P3.ball({ x: CREST.x + dx, z: CREST.z + dz, y: .08, r: .2 + (i % 2) * .05, color: i % 2 ? '#6a6a64' : '#7a7a70' }));
    flagMeshes = [api.makeSprite(api.wallTex('flagStaff'), 1.3, .82, CREST.x + .66, CREST.z, 2.6)];
    flagMeshes.forEach(m => { m.visible = false; });
  },
  reset(api) { hasFlag = false; raised = false; ambushed = false; flagMeshes.forEach(m => { m.visible = false; }); },
  onLoad(l, api) { hasFlag = true; api.say({ en: '"Sewn in New York. It has never touched this soil. Tonight it flies."', es: '"Cosida en Nueva York. Nunca ha tocado esta tierra. Esta noche ondea."' }); },

  weapons: [
    { id: 'revolver', label: { en: 'Revolver', es: 'Revólver' }, ammoName: { en: 'rounds', es: 'balas' }, cooldown: .55,
      empty: { en: 'Out of rounds. Switching to the machete.', es: 'Sin balas. Cambias al machete.' } },
    { id: 'machete', melee: true, label: { en: 'Machete', es: 'Machete' }, cooldown: .45, range: 1.8, damage: 2 }
  ],
  drawWeapon(g, { kick, bx, by, weapon }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#9c6a45';
    if (weapon === 'machete') {
      const sw = kick > .2 ? kick : 0;
      g.save(); g.translate(66 - sw * 24 + ox, 38 + sw * 12 + oy); g.rotate(-.35 - sw * .85);
      r('#3a2a1c', -2, 20, 4, 14);
      const blade = (col, k) => { g.fillStyle = col; g.beginPath(); g.moveTo(-3 + k, 20); g.lineTo(-3 + k, -16); g.quadraticCurveTo(-3 + k, -28, -6 + k * 1.5, -33 + k * 2); g.quadraticCurveTo(13 - k, -31, 11 - k, -17); g.quadraticCurveTo(9 - k, -6, 4 - k, 0); g.lineTo(4 - k, 20); g.closePath(); g.fill(); };
      blade('#7a8086', 0); blade('#b8bec4', 1.2); g.restore();
      r(skin, 60 - sw * 20 + ox, 54 + sw * 8 + oy, 12, 10);
    } else {
      // an old revolver, its smoke on each shot
      r('#3a3a3e', 46 + ox, 30 + oy, 6, 20); r('#2a2a2e', 44 + ox, 36 + oy, 10, 8); r('#5a3a22', 45 + ox, 46 + oy, 8, 14); r(skin, 42 + ox, 52 + oy, 14, 12);
      if (kick > .5) { r('rgba(230,230,230,.8)', 42 + ox, 18 + oy, 16, 10); r('#ffe27a', 46 + ox, 24 + oy, 6, 5); }
    }
    if (hasFlag && !raised) { r('#5a3a22', 12 + ox, 30 + oy, 2, 40); prFlag(g, 14 + ox, 30 + oy, 22, 14); }
    if (raised && ambushed) { r('#5a3a22', 12 + ox, 28 + oy, 2, 42); prFlag(g, 14 + ox, 28 + oy, 24, 16); }
  },
  hudRight: c => ({ label: { en: 'Flag', es: 'Bandera' }, value: hasFlag ? '★' : '—' }),

  enemyTypes: {
    rayadillo: { draw: f => personTex(RAYADILLO, f) },
    guardia: { draw: f => personTex(GUARDIA, f) }
  },
  start: { x: 15, z: 10.6, yaw: 0, ammo: 6 },
  enemies: [
    [11, 21, 'rayadillo', 'camino'], [12, 23, 'rayadillo', 'camino'], [20, 25, 'rayadillo', 'camino'], [25, 30, 'rayadillo', 'camino']
  ],
  pickups: [[16, 4, 'ammo'], [11, 19, 'health'], [16, 26, 'ammo'], [26, 33, 'health'], [5.5, 44, 'ammo'], [38.5, 40, 'health'], [37, 50, 'ammo'], [20, 50.4, 'health']],

  npcs: [
    { id: 'mattei', x: 15.6, z: 8.8, name: 'Antonio Mattei Lluberas', draw: () => personTex({ shirt: '#2a2e3a', pants: '#2a2e3a', suit: true, mustache: true, skin: '#e0b898' }),
      lines: [
        { en: 'I carried this from New York, from Betances\'s committee. Our own flag, at last, not Spain\'s.', es: 'La traje de Nueva York, del comité de Betances. Nuestra propia bandera, al fin, no la de España.' },
        { en: 'Raise it on the crest, where the men can see it.', es: 'Súbela a la cima, donde los hombres la puedan ver.' }
      ],
      card: {
        title: { en: 'The lone star', es: 'La monoestrellada' },
        text: {
          en: 'On December 22, 1895, fifty-nine Puerto Ricans met at Chimney Corner Hall in New York and formed the Puerto Rico Section of the Cuban Revolutionary Party. They adopted a new flag: the Cuban flag with its colors reversed, a lone white star in a blue triangle, probably the sky blue of the Lares flag. Who designed it is disputed: credit has gone to Francisco Gonzalo "Pachín" Marín, to Antonio Vélez Alvarado, and to Manuel Besosa. At Yauco, in March 1897, it flew on the island for the first time. It became the official flag of Puerto Rico in 1952.',
          es: 'El 22 de diciembre de 1895, cincuenta y nueve puertorriqueños se reunieron en el Chimney Corner Hall de Nueva York y formaron la Sección Puerto Rico del Partido Revolucionario Cubano. Adoptaron una bandera nueva: la bandera cubana con los colores invertidos, una estrella blanca solitaria en un triángulo azul, probablemente el azul celeste de la bandera de Lares. Quién la diseñó está en disputa: se le ha atribuido a Francisco Gonzalo "Pachín" Marín, a Antonio Vélez Alvarado y a Manuel Besosa. En Yauco, en marzo de 1897, ondeó por primera vez en la isla. Se convirtió en la bandera oficial de Puerto Rico en 1952.'
        },
        source: { en: 'Flags of the World; Ovidio Dávila, Antonio Vélez Alvarado (ICP, 2002).', es: 'Flags of the World; Ovidio Dávila, Antonio Vélez Alvarado (ICP, 2002).' }
      } },
    { id: 'velez', x: 20.4, z: 4.2, name: 'Fidel Vélez', draw: () => personTex({ shirt: '#e8e4d8', pants: '#3a3a40', mustache: true, skin: '#c48a5e', rifle: true }),
      lines: [
        { en: 'The mayor has already told the governor. If we wait, they take us one by one in our beds.', es: 'El alcalde ya le avisó al gobernador. Si esperamos, nos sacan uno a uno de la cama.' },
        { en: 'So it\'s tonight. The barracks first: their rifles, their ammunition. Then the town is ours.', es: 'Así que es esta noche. Primero el cuartel: sus rifles, sus balas. Después el pueblo es nuestro.' }
      ],
      card: {
        title: { en: 'Before its time', es: 'Antes de tiempo' },
        text: {
          en: 'Mattei Lluberas had visited the Revolutionary Committee in New York and returned to plan a rising; the Budet Rivera brothers trained insurgents on a farm in Yauco. But the mayor of Yauco, Francisco Lluch Barreras, heard the rumors and warned the governor, Sabas Marín. When Fidel Vélez learned the Spanish knew, he forced the rising to begin at once. On March 24, 1897, he gathered 60 to 70 men at Susúa Arriba to march on the Guardia Civil barracks and seize its arms.',
          es: 'Mattei Lluberas había visitado el Comité Revolucionario en Nueva York y regresó a planificar un levantamiento; los hermanos Budet Rivera entrenaban insurrectos en una finca de Yauco. Pero el alcalde de Yauco, Francisco Lluch Barreras, oyó los rumores y avisó al gobernador, Sabas Marín. Cuando Fidel Vélez supo que los españoles sabían, obligó a que el levantamiento empezara de inmediato. El 24 de marzo de 1897, reunió entre 60 y 70 hombres en Susúa Arriba para marchar sobre el cuartel de la Guardia Civil y tomar sus armas.'
        },
        source: { en: 'Historia militar de Puerto Rico; El Nuevo Día (March 2026).', es: 'Historia militar de Puerto Rico; El Nuevo Día (marzo de 2026).' }
      } },
    { id: 'aguila', x: 24.6, z: 4.4, name: { en: 'José Maldonado, "Águila Blanca"', es: 'José Maldonado, "Águila Blanca"' }, draw: () => personTex({ shirt: '#e8e0d0', pants: '#c8bca0', white: true, machete: true, skin: '#b07b52', mustache: true }),
      lines: [
        { en: 'They call me Águila Blanca. The Guardia Civil knows the name: I\'ve been taking from the rich and giving to the jíbaros for years.', es: 'Me dicen Águila Blanca. La Guardia Civil conoce el nombre: llevo años quitándole a los ricos y dándoselo a los jíbaros.' },
        { en: 'Whatever happens down there, the flag comes back up this hill. Promise me that.', es: 'Pase lo que pase allá abajo, la bandera vuelve a subir esta loma. Prométemelo.' }
      ],
      card: {
        title: { en: 'Águila Blanca', es: 'Águila Blanca' },
        text: {
          en: 'José "Pepe" Maldonado Román, known underground as "Águila Blanca," was a legendary figure of the Intentona, a jíbaro rebel remembered as a kind of Robin Hood who harassed the Guardia Civil. He joined Fidel Vélez at Susúa on March 24, 1897. After the rising failed he kept fighting the authorities and the powers that be, and he went on doing so after 1898, when they operated under the flag of the United States.',
          es: 'José "Pepe" Maldonado Román, conocido en la clandestinidad como "Águila Blanca", fue una figura legendaria de la Intentona, un rebelde jíbaro recordado como una especie de Robin Hood que hostigaba a la Guardia Civil. Se unió a Fidel Vélez en Susúa el 24 de marzo de 1897. Después del fracaso siguió enfrentándose a las autoridades y a las estructuras de poder, y siguió haciéndolo después de 1898, cuando operaban bajo la bandera de Estados Unidos.'
        },
        source: { en: 'El Nuevo Día (March 2026).', es: 'El Nuevo Día (marzo de 2026).' }
      } },
    { id: 'jornalero', x: 8.6, z: 10.4, name: { en: 'Coffee jornalero', es: 'Jornalero del café' }, draw: () => personTex({ shirt: '#c8bca0', pants: '#e8e0d0', straw: true, machete: true, skin: '#8a5a39' }),
      lines: [
        { en: 'My father had his own little piece of land. Now the big haciendas have it all, and I pick their coffee for whatever they want to pay.', es: 'Mi papá tenía su pedacito de tierra. Ahora las haciendas grandes lo tienen todo, y yo recojo su café por lo que quieran pagar.' }
      ],
      card: {
        title: { en: 'Coffee country', es: 'Tierra de café' },
        text: {
          en: 'In the late 1800s, Yauco became one of the great coffee towns of Puerto Rico, with many haciendas owned by Corsican immigrants. As coffee prices rose, land concentrated in fewer hands: between 1860 and 1879, the number of jornaleros in Yauco grew from 609 to 3,165, while the number of landowners fell from 1,091 to 919. Landless workers and debt fed the discontent behind the Intentona.',
          es: 'A finales del siglo 19, Yauco se convirtió en uno de los grandes pueblos cafetaleros de Puerto Rico, con muchas haciendas de inmigrantes corsos. Al subir el precio del café, la tierra se concentró en menos manos: entre 1860 y 1879, el número de jornaleros en Yauco pasó de 609 a 3,165, mientras los propietarios bajaron de 1,091 a 919. Los trabajadores sin tierra y las deudas alimentaron el descontento detrás de la Intentona.'
        },
        source: { en: 'Laird Bergad, Coffee and the Growth of Agrarian Capitalism in Nineteenth-Century Puerto Rico (1983).', es: 'Laird Bergad, Coffee and the Growth of Agrarian Capitalism in Nineteenth-Century Puerto Rico (1983).' }
      } }
  ],

  objectives: [
    { id: 'flag', type: 'load', count: 1, target: FLAG, ring: true, ringR: 1.3,
      how: { en: 'Walk into the glowing circle around Mattei Lluberas, by the hacienda house, and use E to take the flag.', es: 'Entra al círculo que brilla alrededor de Mattei Lluberas, junto a la casa de la hacienda, y usa E para recibir la bandera.' },
      text: { en: 'Take the flag from Mattei Lluberas', es: 'Recibe la bandera de Mattei Lluberas' }, sub: { en: 'By the hacienda house', es: 'Junto a la casa de la hacienda' },
      done: { en: 'Carry it up to the crest, to the empty flagpole where every man can see it.', es: 'Llévala a la cima, al asta vacía donde todos la puedan ver.' } },
    { id: 'raise', type: 'hold', target: CREST, r: 1.5, seconds: 4,
      text: { en: 'Unfurl the flag on the crest', es: 'Despliega la bandera en la cima' },
      how: { en: 'Walk to the empty flagpole on the crest and stand beside it until the bar fills.', es: 'Camina al asta vacía en la cima y quédate a su lado hasta que se llene la barra.' },
      sub: c => ({ en: `The first time on the island: ${Math.round(c.progress * 100)}%`, es: `Primera vez en la isla: ${Math.round(c.progress * 100)}%` }),
      done: { en: 'The lone star flies over Susúa. The men raise their machetes. Now, down to Yauco.', es: 'La monoestrellada ondea sobre Susúa. Los hombres alzan los machetes. Ahora, ¡a Yauco!' },
      onDone(api) { raised = true; flagMeshes.forEach(m => { m.visible = true; }); } },
    { id: 'march', type: 'clear', tag: 'camino', target: { x: 12, z: 22 },
      text: { en: 'March down to Yauco', es: 'Baja a Yauco' },
      sub: c => ({ en: `${c.left} Spanish soldiers on the trail`, es: `${c.left} soldados españoles en el camino` }),
      done: { en: 'Yauco is below. The Guardia Civil barracks is on the plaza.', es: 'Yauco está abajo. El cuartel de la Guardia Civil está en la plaza.' } },
    { id: 'barracks', type: 'reach', target: CUARTEL, r: 1.6,
      text: { en: 'Reach the Guardia Civil barracks', es: 'Llega al cuartel de la Guardia Civil' }, sub: { en: 'On the plaza', es: 'En la plaza' },
      done: { en: 'It\'s a trap! The Guardia Civil was waiting. Get the flag out of town and back to the coffee!', es: '¡Es una emboscada! La Guardia Civil los estaba esperando. ¡Saca la bandera del pueblo y llévala de vuelta al cafetal!' },
      onDone(api) {
        if (ambushed) return; ambushed = true;
        flagMeshes.forEach(m => { m.position.set(CUARTEL.x + .6, 2.2, CUARTEL.z + 1); });
        [[17, 44], [27, 44], [16, 48], [28, 48], [20, 49], [24, 49], [8, 37], [36, 37], [25, 36]].forEach(([x, z]) => api.addEnemy(x, z, 'guardia', 'emboscada', true));
        api.playMusic('danzaNoche', true);
      } },
    { id: 'escape', type: 'reach', target: COFFEE, r: 1.8,
      text: { en: 'Save the flag: back to the coffee', es: 'Salva la bandera: de vuelta al cafetal' },
      sub: { en: 'Up the trail, into the hills', es: 'Camino arriba, hacia las lomas' },
      onBegin(api) { flagMeshes.forEach(m => { m.visible = false; }); } }
  ],

  victory: {
    caption: { en: 'The hills above Yauco, dawn, March 25, 1897.', es: 'Las lomas sobre Yauco, amanecer del 25 de marzo de 1897.' },
    alt: { en: 'At dawn, rebels in straw hats climb a ridge of coffee, one carrying the sky-blue lone-star flag', es: 'Al amanecer, rebeldes con pava suben una loma de café, uno llevando la bandera monoestrellada azul celeste' },
    title: { en: 'THE FLAG SURVIVED', es: 'LA BANDERA SOBREVIVIÓ' },
    text: {
      en: 'On the night of March 24, 1897, Fidel Vélez and Águila Blanca led their men from Susúa Arriba toward the Guardia Civil barracks in Yauco. The Spanish were waiting; after a firefight the rebels fell back into the hills. A second group rose on March 26 and was defeated too. Many were arrested and jailed in Ponce; Vélez fled to St. Thomas and Mattei Lluberas into exile in New York. That November, Spain granted Puerto Rico a Charter of Autonomy, and in December the prisoners of the Intentona were released. Sixteen months after the rising, on July 25, 1898, U.S. troops landed at Guánica, next door to Yauco. The rising failed. But the flag first raised at Susúa is the flag of Puerto Rico today.',
      es: 'La noche del 24 de marzo de 1897, Fidel Vélez y Águila Blanca llevaron a sus hombres desde Susúa Arriba hacia el cuartel de la Guardia Civil en Yauco. Los españoles los esperaban; tras un tiroteo, los rebeldes se replegaron a las lomas. Un segundo grupo se levantó el 26 de marzo y también fue derrotado. Muchos fueron arrestados y encarcelados en Ponce; Vélez huyó a St. Thomas y Mattei Lluberas al exilio en Nueva York. Ese noviembre, España le concedió a Puerto Rico la Carta Autonómica, y en diciembre los presos de la Intentona fueron liberados. Dieciséis meses después del levantamiento, el 25 de julio de 1898, tropas de Estados Unidos desembarcaron en Guánica, al lado de Yauco. El levantamiento fracasó. Pero la bandera que se alzó primero en Susúa es la bandera de Puerto Rico hoy.'
    },
    source: { en: 'Historia militar de Puerto Rico; Flags of the World; El Nuevo Día (2026).', es: 'Historia militar de Puerto Rico; Flags of the World; El Nuevo Día (2026).' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(1897);
      ['#2a2a50', '#5a4a6a', '#a8687a', '#e09a78', '#f0c088'].forEach((c, i) => r(c, 0, i * 11, W2, 11));
      g.fillStyle = '#ffd890'; g.beginPath(); g.arc(150, 54, 10, Math.PI, 0); g.fill();
      for (let x = 0; x < W2; x++) r('#3a4a3a', x, 50 - 8 * Math.sin(x / 24 + 2) - 3 * Math.sin(x / 7), 1, 20);
      // the coffee ridge in the foreground, climbing left to right
      for (let x = 0; x < W2; x++) { const y = 112 - x * .34; r('#14201a', x, y, 1, H2 - y); }
      for (let i = 0; i < 40; i++) { const x = U.rnd() * W2, y = 112 - x * .34 + 4 + U.rnd() * 16; g.fillStyle = '#1e3424'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); r('#8a1e1e', x, y, 1, 1); }
      // rebels climbing, the flag carried up the ridge
      [[40, 0], [62, 0], [84, 0], [108, 1], [130, 0]].forEach(([x], i) => { const y = 112 - x * .34 - 12; r('#1a1410', x, y, 5, 12); r('#1a1410', x + 1, y - 4, 3, 4); r('#2a2018', x - 2, y - 5, 7, 2); if (i % 2 === 0) r('#3a3a3e', x + 5, y - 2, 1, 9); });
      const fx = 112, fy = 112 - fx * .34 - 12; r('#2a1e16', fx + 4, fy - 30, 2, 32); prFlag(g, fx + 6, fy - 30, 30, 19);
    }
  },
  defeat: { title: { en: 'FALLEN', es: 'CAÍDO' }, text: { en: 'You fell, and the flag with you. Try again.', es: 'Caíste, y la bandera contigo. Inténtalo otra vez.' } }
};
});
