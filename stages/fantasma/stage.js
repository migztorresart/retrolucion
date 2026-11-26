/* Chapter: El fantasma de Colón (The Ghost of Colón). A dream, like the finale that follows.
   At night on the esplanade of El Morro, at the mouth of San Juan Bay, the ghost of the conquest rises one last time:
   Cristóbal Colón at the head of a phantom fleet and an army of spectral conquistadors. You face him with the tools of
   the chapters: Agüeybaná's darts, the machete of Lares, the solar lamp of Adjuntas, whose light the ghosts cannot
   bear. As his power fails, echoes of the people who resisted appear at your side. At dawn the mist lifts.
   Openly symbolic and fantastical; the history card tells what really happened. */
Retro.stage('fantasma', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const SHORE = { x: 18, z: 14 };
let boss = null, phase = 0, allies = [], shipSprites = [];
const ECHOES = [
  { at: 1.0, look: 'taino', x: 15.5, z: 27.6, line: { en: 'Agüeybaná II: "He came to our shore in 1493 and called it his. Not tonight."', es: 'Agüeybaná II: "Llegó a nuestra orilla en 1493 y dijo que era suya. Esta noche no."' } },
  { at: .75, look: 'mariana', x: 21, z: 27.2, line: { en: 'Mariana Bracetti: "Four hundred years of Spain. I sewed a flag against all of it. Fight!"', es: 'Mariana Bracetti: "Cuatrocientos años de España. Cosí una bandera contra todo eso. ¡Pelea!"' } },
  { at: .5, look: 'blanca', x: 13, z: 25, line: { en: 'Blanca Canales: "They told us the island was never ours. Look at him fade."', es: 'Blanca Canales: "Nos dijeron que la isla nunca fue nuestra. Míralo cómo se desvanece."' } },
  { at: .25, look: 'vecina', x: 23.5, z: 25.2, line: { en: 'A neighbor of Adjuntas: "Turn the lamp on him. Ghosts can\'t stand the light we make ourselves."', es: 'Una vecina de Adjuntas: "Apúntale con la lámpara. Los fantasmas no aguantan la luz que hacemos nosotros mismos."' } }
];

/* ---------- textures ---------- */
// El Morro's walls: weathered stone, a darker band of sandstone, moss in the joints
function wallTex() { const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#8a8470', 0, 0, 32, 48); for (let y = 0; y < 48; y += 6) for (let x = (y / 6 % 2) * 6; x < 32; x += 12) r(shade('#8a8470', (rnd() - .5) * .12), x, y, 11, 5); r('#6a6450', 0, 40, 32, 8); for (let i = 0; i < 12; i++) r('#3a5a3a', rnd() * 32, rnd() * 48, 2, 1); return tex(c); }
function rockTex() { const c = cv(32, 16), g = c.getContext('2d'), r = R(g); r('#3a3a40', 0, 0, 32, 16); for (let i = 0; i < 20; i++) r(['#2a2a30', '#4a4a50'][i % 2], rnd() * 30, rnd() * 14, 4, 3); return tex(c); }
// the phantom conquistador: pale, glowing armor and a morion helmet, half transparent
function ghostTex(frame) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), a = frame === 'down' ? .25 : .78, col = `rgba(170,230,220,${a})`, dk = `rgba(90,160,170,${a})`;
  if (frame === 'down') { for (let i = 0; i < 14; i++) r(`rgba(180,240,230,${.1 + rnd() * .25})`, 4 + rnd() * 24, 20 + rnd() * 26, 4, 3); return tex(c); }
  r('rgba(150,230,220,.15)', 2, 0, 28, 48);
  r(col, 11, 30, 4, 14); r(col, 17, 30, 4, 14); r(col, 9, 15, 14, 16); r(dk, 18, 15, 5, 16); r(col, 6, 16, 3, 10); r(col, 23, 16, 3, 10);
  r(col, 12, 6, 8, 9); r('#0a2a2a', 13, 9, 2, 2); r('#0a2a2a', 17, 9, 2, 2);
  r(col, 8, 3, 16, 3); r(col, 12, 0, 8, 4); r(col, 15, -1, 2, 2);
  r(dk, 25, 4, 1, 26); r(col, 23, 4, 5, 2);
  if (frame === 'shoot') { r('rgba(200,255,240,.9)', 21, 0, 10, 6); }
  if (frame === 'hurt') { g.globalCompositeOperation = 'source-atop'; r('rgba(255,255,255,.7)', 0, 0, 32, 48); }
  return tex(c);
}
// the Ghost of Colón: a towering admiral in a cape and a broad hat, a sword, glowing green-white
function colonTex(frame) {
  const c = cv(64, 96), g = c.getContext('2d'), r = R(g), a = frame === 'down' ? .2 : .85, col = `rgba(200,250,230,${a})`, dk = `rgba(90,170,160,${a})`, cape = `rgba(60,120,130,${a})`;
  if (frame === 'down') { for (let i = 0; i < 30; i++) r(`rgba(200,250,230,${.08 + rnd() * .2})`, 6 + rnd() * 52, 30 + rnd() * 64, 6, 4); return tex(c); }
  const glow = g.createRadialGradient(32, 46, 6, 32, 46, 40); glow.addColorStop(0, 'rgba(160,255,220,.35)'); glow.addColorStop(1, 'rgba(160,255,220,0)'); g.fillStyle = glow; g.fillRect(0, 0, 64, 96);
  g.fillStyle = cape; g.beginPath(); g.moveTo(14, 30); g.lineTo(50, 30); g.lineTo(58, 94); g.lineTo(6, 94); g.closePath(); g.fill();
  r(col, 22, 30, 20, 34); r(dk, 34, 30, 8, 34); r(col, 24, 64, 7, 28); r(col, 33, 64, 7, 28);
  r(col, 25, 12, 14, 18); r('#0a3a30', 27, 18, 3, 3); r('#0a3a30', 34, 18, 3, 3); r(dk, 26, 25, 12, 5);
  r(col, 14, 8, 36, 4); r(col, 22, 0, 20, 10); r(dk, 22, 6, 20, 2);
  r(col, 44, 34, 5, 16); r('rgba(230,255,245,.95)', 48, 6, 3, 40); r(col, 44, 44, 11, 3);
  if (frame === 'shoot') { const f = g.createRadialGradient(50, 6, 1, 50, 6, 14); f.addColorStop(0, 'rgba(230,255,240,1)'); f.addColorStop(1, 'rgba(160,255,220,0)'); g.fillStyle = f; g.fillRect(36, 0, 28, 24); }
  if (frame === 'hurt') { g.globalCompositeOperation = 'source-atop'; r('rgba(255,255,255,.7)', 0, 0, 64, 96); }
  return tex(c);
}
// the echoes who come to fight beside you, glowing warm
function echoTex(look) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g);
  const L = { taino: { skin: '#a8714a', body: '#a8714a', plume: true }, mariana: { skin: '#d8aa84', dress: '#c8a040', hair: true }, blanca: { skin: '#d8aa84', dress: '#e8e0d0', hair: true }, vecina: { skin: '#b07b52', dress: '#c8a0d8', hair: true } }[look];
  r('rgba(255,240,190,.25)', 3, 0, 26, 46);
  if (L.dress) { r(L.dress, 8, 15, 16, 30); } else if (L.body) { r(L.body, 9, 15, 14, 14); r('#e8dcc0', 10, 28, 12, 6); r(L.body, 11, 34, 4, 11); r(L.body, 17, 34, 4, 11); } else { r(L.pants, 11, 30, 4, 15); r(L.pants, 17, 30, 4, 15); r(L.shirt, 9, 15, 14, 16); }
  r(L.skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); r(L.gray ? '#c9c2b8' : '#1e1812', 11, 3, 10, 4);
  if (L.hair) { r('#1e1812', 10, 3, 2, 16); r('#1e1812', 20, 3, 2, 16); }
  if (L.plume) { r('#c8302a', 13, 0, 2, 4); r('#e8c040', 16, 0, 2, 4); r('#3a7a3a', 19, 1, 2, 3); }
  return tex(c);
}

return {
  seed: 1493,
  stageLabel: { en: 'El Morro<br>a dream', es: 'El Morro<br>un sueño' },
  briefing: {
    en: 'This chapter is a dream, like the one that follows. Night at El Morro, at the mouth of San Juan Bay. The ghost of the conquest is rising: phantom conquistadors on the esplanade, and out on the water, Cristóbal Colón himself. You carry Agüeybaná\'s darts, the machete of Lares, and the solar lamp of Adjuntas; ghosts can\'t stand its light. Swap with Q or the swap button. Drive them back into the sea.',
    es: 'Este capítulo es un sueño, como el que le sigue. De noche en El Morro, en la boca de la bahía de San Juan. El fantasma de la conquista se levanta: conquistadores espectrales en la explanada, y en el agua, el mismísimo Cristóbal Colón. Llevas los dardos de Agüeybaná, el machete de Lares y la lámpara solar de Adjuntas; los fantasmas no aguantan su luz. Cambia con Q o el botón de cambiar. Échalos de vuelta al mar.'
  },
  music: { intro: 'fotuto', play: 'areitoFast', win: 'cemi', lose: 'llanto' },
  sky: { top: '#060a18', horizon: '#1a2a3a', ridges: [],
    paint(g) { for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(220,255,240,${.2 + Math.random() * .5})`; g.fillRect(Math.random() * 1024, Math.random() * 110, 1, 1); } g.fillStyle = '#d8f0e0'; g.beginPath(); g.arc(380, 34, 10, 0, 7); g.fill(); g.fillStyle = '#060a18'; g.beginPath(); g.arc(386, 31, 9, 0, 7); g.fill(); } },
  fog: { color: '#1a2a34', near: 5, far: 24 },

  intro: {
    name: { en: 'THE GHOST OF COLÓN', es: 'EL FANTASMA DE COLÓN' },
    alt: { en: 'Phantom ships with glowing sails on a dark bay under a crescent moon', es: 'Barcos fantasmas con velas brillantes en una bahía oscura bajo una luna creciente' },
    lines: [
      { en: 'This chapter is a dream.', es: 'Este capítulo es un sueño.' },
      { en: 'On November 19, 1493, Colón\'s fleet reached the island the Taíno called Borikén, and claimed it for Spain.', es: 'El 19 de noviembre de 1493, la flota de Colón llegó a la isla que los taínos llamaban Borikén, y la reclamó para España.' },
      { en: 'Tonight, at the mouth of the bay, the ghost of the conquest rises one last time.', es: 'Esta noche, en la boca de la bahía, el fantasma de la conquista se levanta por última vez.' }
    ],
    lum(x, y) {
      let v = .08 + y / 900;
      if (Math.hypot(x - 92, y - 22) < 7 && Math.hypot(x - 95, y - 20) > 6) v = .9;
      if (y > 78) v = .12 + ((x * 7 + y * 3) % 5) * .01;
      [[30, 66], [62, 60], [92, 70]].forEach(([sx, sy]) => { if (x > sx - 12 && x < sx + 12 && y > sy + 8 && y < sy + 14) v = .18; if (Math.abs(x - sx) < 1 && y > sy - 18 && y < sy + 8) v = .3; if (x > sx - 9 && x < sx + 1 && y > sy - 16 + Math.abs(x - sx + 4) * .3 && y < sy + 2) v = .55; if (x > sx + 1 && x < sx + 8 && y > sy - 12 && y < sy + 4) v = .5; });
      return v;
    }
  },

  // Legend: g the esplanade's grass, p stone path, w the bay, k rocks at the water, F El Morro's walls, X edge
  map: {
    W: 36, H: 32, fill: 'g', solid: 'FX', block: 'wk', hidden: 'X',
    heights: { F: 2.2 },
    layout(G) {
      const { grid } = G;
      G.rect(1, 1, 34, 11, 'w'); G.rect(1, 12, 34, 12, 'k'); for (let x = 16; x <= 20; x++) grid[12][x] = 'p';
      G.rect(1, 13, 1, 30, 'F'); G.rect(34, 13, 34, 30, 'F'); G.rect(1, 30, 34, 30, 'F');
      G.rect(17, 13, 19, 29, 'p'); G.rect(6, 20, 30, 21, 'p');
      G.rect(4, 15, 6, 16, 'F'); G.rect(29, 15, 31, 16, 'F'); G.rect(8, 25, 9, 26, 'F'); G.rect(26, 25, 27, 26, 'F');
      G.border('X');
    },
    wallKey(x, y, di, G) { return G.grid[y][x] + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'g') { r('#1e2e22', px, py, T, T); for (let i = 0; i < 5; i++) r(['#24382a', '#18261c'][i % 2], px + rnd() * 13, py + rnd() * 13, 3, 2); }
      else if (ch === 'p') { r('#3a3a3a', px, py, T, T); r('#2e2e2e', px, py, T, 1); r('#2e2e2e', px, py, 1, T); }
      else if (ch === 'w') { r('#0e1a2a', px, py, T, T); for (let i = 0; i < 2; i++) r('#2a5a6a', px + rnd() * 12, py + rnd() * 14, 5, 1); }
      else if (ch === 'k') { r('#2a2a30', px, py, T, T); for (let i = 0; i < 4; i++) r('#3a3a40', px + rnd() * 12, py + rnd() * 12, 4, 3); }
      else r('#1e2e22', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    T.F_0 = wallTex(); T.X_0 = T.F_0; T.k_0 = rockTex();
    // phantom galleons in the bay, glowing sails and torn rigging
    { const c = cv(64, 56), g = c.getContext('2d'), r = R(g); r('rgba(120,200,190,.25)', 4, 40, 56, 10); g.fillStyle = 'rgba(110,190,180,.5)'; g.beginPath(); g.moveTo(4, 40); g.lineTo(60, 40); g.lineTo(52, 50); g.lineTo(12, 50); g.closePath(); g.fill();
      [18, 34, 48].forEach((x, i) => { r('rgba(150,220,210,.6)', x, 6 + i * 4, 2, 34); g.fillStyle = 'rgba(200,255,240,.35)'; g.fillRect(x - 9 + i, 10 + i * 4, 18 - i * 2, 22 - i * 3); r('rgba(10,30,30,.4)', x - 4, 18 + i * 4, 3, 3); });
      T.galeon = tex(c); }
    // the sentry boxes on the walls (garitas), and mist
    { const c = cv(24, 40), g = c.getContext('2d'), r = R(g); r('#8a8470', 4, 14, 16, 26); g.fillStyle = '#8a8470'; g.beginPath(); g.arc(12, 14, 8, Math.PI, 0); g.fill(); r('#1a1a1e', 10, 20, 4, 10); r('#9a9480', 11, 2, 2, 4); T.garita = tex(c); }
    { const c = cv(64, 16), g = c.getContext('2d'); for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(190,230,220,${.05 + rnd() * .12})`; g.beginPath(); g.ellipse(rnd() * 64, 8 + (rnd() - .5) * 8, 6 + rnd() * 10, 2 + rnd() * 3, 0, 0, 7); g.fill(); } T.niebla = tex(c); }
    ['taino', 'mariana', 'blanca', 'vecina'].forEach(l => { T['echo_' + l] = echoTex(l); });
    return T;
  },
  decor: [
    ...[[2.6, 14], [33.4, 14], [2.6, 29], [33.4, 29]].map(([x, z]) => ({ tex: 'garita', x, z, w: 1.1, h: 1.8, y: .9 })),
    ...Array.from({ length: 14 }, (_, i) => ({ tex: 'niebla', x: 3 + (i * 7.3) % 30, z: 13.5 + (i * 3.1) % 15, w: 4, h: 1, y: .05 }))
  ],

  setup(api) {
    shipSprites = [[8, 5], [18, 3], [28, 6], [13, 8]].map(([x, z]) => api.makeSprite(api.wallTex('galeon'), 4, 3.4, x, z, 0));
    allies = ECHOES.map(e => { const s = api.makeSprite(api.wallTex('echo_' + e.look), .7, 1.05, e.x, e.z); s.visible = false; return s; });
  },
  reset(api) { boss = null; phase = 0; allies.forEach(s => { s.visible = false; }); shipSprites.forEach(s => { s.visible = true; }); },
  onTick(dt, api) {
    // the phantom fleet rocks on the water
    shipSprites.forEach((s, i) => { s.position.y = 1.7 + Math.sin(performance.now() / 900 + i) * .12; });
    if (!boss || boss.dead) return;
    // as Colón's ghost weakens, the echoes arrive, and more phantoms with them
    const frac = boss.hp / 40;
    while (phase < ECHOES.length && frac <= ECHOES[phase].at) {
      const e = ECHOES[phase]; allies[phase].visible = true; api.say(e.line);
      if (phase > 0) [[6, 18], [30, 18], [12, 23], [24, 23]].slice(0, 2 + (phase % 2)).forEach(([x, z]) => api.addEnemy(x, z, 'espectro', 'colon', true));
      phase++;
    }
  },

  weapons: [
    { id: 'dardos', label: { en: 'Agüeybaná\'s darts', es: 'Dardos de Agüeybaná' }, ammoName: { en: 'darts', es: 'dardos' }, sound: 'dart', cooldown: .5,
      empty: { en: 'Out of darts. Take up the machete or the lamp.', es: 'Sin dardos. Coge el machete o la lámpara.' } },
    { id: 'machete', melee: true, label: { en: 'Machete of Lares', es: 'Machete de Lares' }, cooldown: .45, range: 1.9, damage: 2 },
    { id: 'lampara', melee: true, label: { en: 'Solar lamp of Adjuntas', es: 'Lámpara solar de Adjuntas' }, cooldown: .8, range: 2.8, damage: 3 }
  ],
  drawWeapon(g, { kick, bx, by, weapon }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#b07b52';
    if (weapon === 'lampara') {
      const k = kick > .2 ? kick : 0;
      if (k) { const gl = g.createRadialGradient(54 + ox, 26 + oy, 2, 54 + ox, 26 + oy, 40); gl.addColorStop(0, 'rgba(255,250,210,.9)'); gl.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gl; g.fillRect(0, 0, 96, 72); }
      r('#1e2a5a', 46 + ox, 18 + oy, 16, 4); r('#e8e4d8', 48 + ox, 22 + oy, 12, 16); r('#ffe9a0', 50 + ox, 24 + oy, 8, 12); r('#3a3a40', 52 + ox, 38 + oy, 4, 14); r(skin, 48 + ox, 50 + oy, 12, 12);
    } else if (weapon === 'machete') {
      const sw = kick > .2 ? kick : 0;
      g.save(); g.translate(66 - sw * 24 + ox, 38 + sw * 12 + oy); g.rotate(-.35 - sw * .85); r('#3a2a1c', -2, 20, 4, 14);
      const blade = (col, k2) => { g.fillStyle = col; g.beginPath(); g.moveTo(-3 + k2, 20); g.lineTo(-3 + k2, -16); g.quadraticCurveTo(-3 + k2, -28, -6 + k2 * 1.5, -33 + k2 * 2); g.quadraticCurveTo(13 - k2, -31, 11 - k2, -17); g.quadraticCurveTo(9 - k2, -6, 4 - k2, 0); g.lineTo(4 - k2, 20); g.closePath(); g.fill(); };
      blade('#7a8086', 0); blade('#b8bec4', 1.2); g.restore(); r(skin, 60 - sw * 20 + ox, 54 + sw * 8 + oy, 12, 10);
    } else {
      // the spear-thrower with a dart laid in it
      r('#6b4a2e', 46 + ox, 20 + oy, 4, 40); r('#8a8e94', 47 + ox, 10 + oy, 2, 12); r('#c8302a', 46 + ox, 30 + oy, 4, 3); r(skin, 42 + ox, 52 + oy, 14, 12);
    }
  },

  enemyTypes: {
    espectro: { draw: f => ghostTex(f) },
    colon: { draw: f => colonTex(f), size: [1.7, 2.6] }
  },
  start: { x: 18, z: 28, yaw: 0, ammo: 24 },
  enemies: [[8, 17, 'espectro', 'espectros'], [27, 17, 'espectro', 'espectros'], [13, 22, 'espectro', 'espectros'], [23, 22, 'espectro', 'espectros'], [18, 16, 'espectro', 'espectros'], [10, 27, 'espectro', 'espectros']],
  pickups: [[4, 22, 'ammo'], [31, 22, 'ammo'], [12, 28, 'health'], [24, 28, 'health'], [7, 14, 'ammo'], [28, 14, 'health'], [18, 24, 'ammo']],

  npcs: [],
  objectives: [
    { id: 'espectros', type: 'clear', tag: 'espectros', target: { x: 18, z: 20 },
      text: { en: 'Drive back the phantom conquistadors', es: 'Rechaza a los conquistadores fantasmas' },
      sub: c => ({ en: `${c.left} on the esplanade. The lamp's light burns them.`, es: `${c.left} en la explanada. La luz de la lámpara los quema.` }),
      done: { en: 'The water at the foot of the walls begins to boil with light. A figure rises from the bay: a hat, a cape, a sword. Colón.', es: 'El agua al pie de las murallas empieza a hervir de luz. Una figura sale de la bahía: un sombrero, una capa, una espada. Colón.' },
      onDone(api) { const e = api.addEnemy(SHORE.x, SHORE.z, 'colon', 'colon', true); if (e) { e.hp = 40; boss = e; } api.playMusic('areitoFast', true); } },
    { id: 'colon', type: 'clear', tag: 'colon', target: SHORE,
      text: { en: 'Defeat the Ghost of Colón', es: 'Derrota al fantasma de Colón' },
      sub: c => ({ en: boss && !boss.dead ? `His power: ${Math.max(0, Math.round(boss.hp / 40 * 100))}%. Phantoms left: ${Math.max(0, c.left - 1)}` : `Phantoms left: ${c.left}`, es: boss && !boss.dead ? `Su poder: ${Math.max(0, Math.round(boss.hp / 40 * 100))}%. Fantasmas: ${Math.max(0, c.left - 1)}` : `Fantasmas: ${c.left}` }),
      hint: { en: 'Keep moving so his blasts miss. The solar lamp hits hardest and reaches farthest, but it is slow; the darts work from a distance. Health and darts lie along the walls.', es: 'Muévete para que sus ráfagas fallen. La lámpara solar pega más fuerte y llega más lejos, pero es lenta; los dardos sirven de lejos. Hay salud y dardos junto a las murallas.' } }
  ],

  victory: {
    caption: { en: 'El Morro, dawn.', es: 'El Morro, amanecer.' },
    alt: { en: 'Dawn over San Juan Bay seen from El Morro: the mist lifting, the last phantom sails dissolving, a garita on the wall, and four figures standing on the esplanade', es: 'Amanecer sobre la bahía de San Juan desde El Morro: la niebla subiendo, las últimas velas fantasmas deshaciéndose, una garita en la muralla, y cuatro figuras en la explanada' },
    title: { en: 'THE DAWN', es: 'EL AMANECER' },
    text: {
      en: 'This was a dream; the history is real. Colón reached Puerto Rico on November 19, 1493, on his second voyage, and claimed it for Spain. Spanish colonization began in 1508, and within decades forced labor, violence, and disease had devastated the Taíno. Spain ruled the island for four centuries, until 1898, when it passed to the United States. Every chapter of this game is someone refusing to accept that the island belonged to anyone but its people. The ghost is gone. The mist is lifting. Now cross the island: they are waiting for you.',
      es: 'Esto fue un sueño; la historia es real. Colón llegó a Puerto Rico el 19 de noviembre de 1493, en su segundo viaje, y la reclamó para España. La colonización española empezó en 1508, y en pocas décadas el trabajo forzado, la violencia y las enfermedades habían devastado a los taínos. España gobernó la isla cuatro siglos, hasta 1898, cuando pasó a Estados Unidos. Cada capítulo de este juego es alguien negándose a aceptar que la isla le perteneciera a nadie más que a su pueblo. El fantasma se fue. La niebla se levanta. Ahora cruza la isla: te están esperando.'
    },
    source: { en: 'Fernando Picó, History of Puerto Rico: A Panorama of Its People (2006).', es: 'Fernando Picó, Historia general de Puerto Rico (1986; ed. 2006).' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(1493);
      ['#2a3a6a', '#6a5a8a', '#c88a8a', '#f0b088', '#f8d8a0'].forEach((c, i) => r(c, 0, i * 9, W2, 9));
      g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(120, 46, 10, Math.PI, 0); g.fill();
      r('#3a6a8a', 0, 46, W2, 30); for (let i = 0; i < 24; i++) r('#a8c8d8', U.rnd() * W2, 48 + U.rnd() * 26, 7, 1);
      // the last phantom sails dissolving, the mist lifting off the water
      [[40, 50], [76, 54]].forEach(([x, y]) => { r('rgba(220,255,240,.25)', x, y - 18, 2, 20); g.fillStyle = 'rgba(230,255,245,.18)'; g.fillRect(x - 8, y - 16, 16, 12); });
      for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(255,250,235,${.08 + U.rnd() * .12})`; g.beginPath(); g.ellipse(U.rnd() * W2, 60 + U.rnd() * 14, 14 + U.rnd() * 18, 3, 0, 0, 7); g.fill(); }
      // the wall and its garita, the esplanade, four figures watching the dawn
      r('#6a6450', 0, 76, W2, 10); r('#8a8470', 150, 54, 18, 26); g.fillStyle = '#8a8470'; g.beginPath(); g.arc(159, 54, 9, Math.PI, 0); g.fill(); r('#1a1a1e', 156, 60, 6, 10);
      r('#2a3a2a', 0, 86, W2, 34);
      [[60, '#a8714a', 'plume'], [80, '#c8a040'], [98, '#e8e0d0'], [116, '#f3efe4']].forEach(([x, col, plume]) => { r(col, x, 92, 8, 18); r('#b07b52', x + 2, 86, 5, 6); if (plume) { r('#c8302a', x + 2, 82, 1, 4); r('#e8c040', x + 4, 82, 1, 4); } });
    }
  },
  defeat: { title: { en: 'THE MIST WINS, FOR NOW', es: 'LA NIEBLA GANA, POR AHORA' }, text: { en: 'Keep moving, use the lamp up close and the darts from afar, and pick up health along the walls. Try again.', es: 'Muévete, usa la lámpara de cerca y los dardos de lejos, y recoge salud junto a las murallas. Inténtalo otra vez.' } }
};
});
