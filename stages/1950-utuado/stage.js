/* Chapter: Utuado, October 30, 1950. Act I of "Utuado and San Juan."
   On the day of the Nationalist revolt, Heriberto Castro of the Cadets of the Republic and Damián Torres led the
   Nationalists of Utuado. They burned the post office and attacked the police station, but the police knew their plans
   and had placed snipers. About a thousand National Guard soldiers moved in, and P-47 Thunderbolts flew over the town.
   Reduced to twelve men, they fell back to Damián Torres's house; at midnight they were ordered to surrender.
   This act ends at the surrender. What happened after it, the Utuado Massacre, is told in the Memoria interlude that
   follows, and is never something the player does. The town is a composite of 1950 mountain towns, not a survey. */
Retro.stage('1950-utuado', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const CORREO = { x: 14.5, z: 18.6 }, CASA = { x: 7.6, z: 31.6 };
let planes = false, plane = null, planeX = -20, waveT = 0, waves = 0, burned = false;

/* ---------- walls ---------- */
function hillTex() { const c = cv(32, 64), g = c.getContext('2d'); g.fillStyle = '#2a4a2a'; g.fillRect(0, 0, 32, 64); for (let i = 0; i < 80; i++) { g.fillStyle = ['#2f5a2a', '#24401f', '#3a6a32'][i % 3]; g.beginPath(); g.arc(rnd() * 32, rnd() * 64, 2 + rnd() * 3, 0, 7); g.fill(); } return tex(c); }
// 1950 mountain town: painted concrete and wood, balconies, zinc awnings
function townTex(col, v) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), w = shade(col, -.25);
  r(w, 0, 0, 32, 48); speckle(g, 32, 48, w, 40, .05); r(shade(w, -.2), 0, 0, 32, 3);
  [4, 18].forEach(x => { r('#2a3440', x, 8, 9, 12); r(shade(w, -.35), x + 4, 8, 1, 12); });
  r('#8a8e94', 0, 22, 32, 2); for (let x = 1; x < 32; x += 2) r('#3a3a3e', x, 24, 1, 4); r('#3a3a3e', 0, 28, 32, 1);
  r('#3a2a1c', 4, 32, 9, 16); r('#3a2a1c', 19, 32, 9, 16); if (v % 2) r('#c9c2b0', 12, 30, 8, 2);
  return tex(c);
}
function signTex(name, col) {
  const c = cv(64, 48), g = c.getContext('2d'), r = R(g), w = shade(col, -.2);
  r(w, 0, 0, 64, 48); speckle(g, 64, 48, w, 60, .05); r(shade(w, -.25), 0, 0, 64, 3);
  r('#f3efe4', 6, 6, 52, 9); g.fillStyle = '#1a1a1a'; g.font = 'bold 6px monospace'; g.textBaseline = 'top'; const tw = g.measureText(name).width; g.fillText(name, 32 - tw / 2, 7.5);
  [6, 24, 42].forEach(x => { r('#2a3440', x, 20, 14, 12); for (let k = x; k < x + 14; k += 3) r('#5a5e64', k, 20, 1, 12); });
  r('#3a2a1c', 26, 34, 12, 14);
  return tex(c);
}
function plainTex(col) { const c = cv(32, 32), g = c.getContext('2d'), r = R(g); r(col, 0, 0, 32, 32); speckle(g, 32, 32, col, 40, .05); r(shade(col, -.25), 0, 0, 32, 2); r('#2a3440', 12, 10, 8, 10); return tex(c); }
// the house of Damián Torres: wood on a concrete base, a porch, shutters
function torresTex() { const c = cv(32, 32), g = c.getContext('2d'), r = R(g); r('#c8a870', 0, 0, 32, 24); for (let x = 0; x < 32; x += 3) r('#a88850', x, 0, 1, 24); [4, 20].forEach(x => { r('#3a5a4a', x, 6, 8, 10); r('#2a4a3a', x + 3, 6, 1, 10); }); r('#3a2a1c', 13, 10, 6, 14); r('#8a8478', 0, 24, 32, 8); return tex(c); }

/* ---------- people ---------- */
function personTex(p, frame) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52';
  if (frame === 'down') { r('rgba(0,0,0,.3)', 2, 45, 28, 3); r(p.pants, 18, 40, 12, 5); r(p.shirt, 8, 38, 11, 7); r(skin, 3, 40, 5, 4); r(p.helmet || p.cap || '#1a1a1a', 1, 38, 4, 3); return tex(c); }
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  r(p.pants, 11, 30, 4, 15); r(p.pants, 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16);
  r(p.shirt, 6, 16, 3, 10); r(p.shirt, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  if (p.belt) r(p.belt, 9, 28, 14, 2);
  if (p.cross) { r('#f3efe4', 12, 18, 8, 6); r('#1a1a1a', 15, 18, 2, 6); r('#1a1a1a', 12, 20, 8, 2); }
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); r(p.hair || '#1e1812', 11, 3, 10, 4);
  if (p.mustache) r('#2a1d14', 13, 12, 6, 1);
  if (p.cap) { r(p.cap, 10, 2, 12, 4); r('#1a1a1a', 9, 5, 14, 1); r('#d9c46a', 15, 3, 2, 2); }
  if (p.helmet) { r(p.helmet, 9, 1, 14, 6); r(shade(p.helmet, -.2), 9, 6, 14, 1); }
  if (p.rifle) { r('#5a3a22', 24, 8, 2, 26); r('#3a3a3e', 24, 2, 1, 8); }
  if (frame === 'shoot') { r('rgba(220,220,220,.85)', 20, 4, 10, 6); r('#ffe27a', 24, 6, 6, 6); }
  if (frame === 'hurt') { g.globalCompositeOperation = 'source-atop'; r('rgba(255,255,255,.55)', 0, 0, 32, 48); }
  return tex(c);
}
const POLICE = { shirt: '#c8b890', pants: '#5a5040', cap: '#5a5040', belt: '#3a2a1c', skin: '#c48a5e', rifle: true };
const GUARD = { shirt: '#5a6040', pants: '#5a6040', helmet: '#4a5034', belt: '#3a3a2a', skin: '#b07b52', rifle: true };
// the Nationalists: the Cadets' black shirts and white trousers, the Calatrava cross
const CADETE = { shirt: '#1a1a1e', pants: '#e8e4d8', cross: true };

return {
  seed: 1950,
  stageLabel: { en: 'Utuado<br>Oct 30, 1950', es: 'Utuado<br>30 oct. 1950' },
  briefing: {
    en: 'Utuado, October 30, 1950. Across the island, the Nationalists are rising: Jayuya, Arecibo, Mayagüez, Ponce, San Juan. Here, Heriberto Castro and Damián Torres lead the Cadets of the Republic. Set the post office ablaze, then take on the police around the station; they knew you were coming. When the National Guard arrives, fall back to Damián Torres\'s house on the hill and hold it as long as you can.',
    es: 'Utuado, 30 de octubre de 1950. Por toda la isla, los nacionalistas se levantan: Jayuya, Arecibo, Mayagüez, Ponce, San Juan. Aquí, Heriberto Castro y Damián Torres dirigen a los Cadetes de la República. Prende fuego al correo, después enfrenta a la policía alrededor del cuartel; sabían que venían. Cuando llegue la Guardia Nacional, repliégate a la casa de Damián Torres en la loma y resiste lo más que puedas.'
  },
  music: { intro: 'boleroUtuado', play: 'boleroUtuado', win: 'lament', lose: 'lament' },
  sky: { top: '#5a7aa8', horizon: '#e8c8a0', ridges: [['#3a5a3a', 112, 18, 2], ['#2f4a2f', 122, 10, 4]] },
  fog: { color: '#c8c0b0', near: 10, far: 32 },

  intro: {
    name: { en: 'UTUADO', es: 'UTUADO' },
    alt: { en: 'A mountain town in a green valley, smoke rising', es: 'Un pueblo de montaña en un valle verde, humo subiendo' },
    lines: [
      { en: 'October 30, 1950. Utuado, in the central mountains.', es: '30 de octubre de 1950. Utuado, en la montaña.' },
      { en: 'The Nationalist Party has called the revolt for today, all across the island.', es: 'El Partido Nacionalista convocó la revuelta para hoy, por toda la isla.' },
      { en: 'In Utuado, the police already know.', es: 'En Utuado, la policía ya lo sabe.' }
    ],
    lum(x, y) {
      let v = .55 + y / 500;
      for (let x2 = 0; x2 < 120; x2++) { const h = 50 - 16 * Math.sin(x2 / 22 + .5) - 6 * Math.sin(x2 / 8); if (x === x2 && y > h) v = .32; }
      if (y > 78) v = .45 + ((x * 3 + y) % 7) * .01;
      if (y > 70 && y < 90 && x > 30 && x < 90 && (x % 12) < 9) v = .7;
      for (let k = 0; k < 4; k++) if (Math.hypot(x - 66 - k * 3, y - 60 + k * 10) < 6 + k * 2) v = .25;
      return v;
    }
  },

  // Legend: c street, z plaza, y yard, T town buildings, P post office, C police station, D Damián Torres's house,
  // M mountainside, X edge
  map: {
    W: 44, H: 40, fill: 'M', solid: 'TPCDMX', hidden: 'X',
    heights: { T: 2.2, P: 2.2, C: 2.4, D: 1.6, M: 3.4 },
    layout(G) {
      G.rect(2, 2, 41, 37, 'T');
      G.rect(2, 18, 41, 20, 'c'); G.rect(20, 2, 22, 37, 'c'); G.rect(23, 21, 31, 27, 'z'); G.rect(2, 28, 19, 29, 'c');
      G.rect(12, 14, 17, 17, 'P'); G.rect(33, 14, 38, 17, 'C');
      G.rect(2, 25, 10, 34, 'y'); G.rect(3, 31, 6, 33, 'D'); G.rect(7, 21, 8, 27, 'c');
      G.border('X');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x];
      if (ch === 'T') return 'T_' + (((x * 7 + y * 13) >> 1) % 4);
      if (ch === 'P') return 'P_' + (di === 1 && x === 14 ? 1 : 0);
      if (ch === 'C') return 'C_' + (di === 1 && x === 35 ? 1 : 0);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'c') { r('#5a5a5e', px, py, T, T); speckle(g, T, T, '#5a5a5e', 12, .15, px, py); }
      else if (ch === 'z') { r('#a89c88', px, py, T, T); r('#988c78', px, py, T, 1); r('#988c78', px, py, 1, T); }
      else if (ch === 'y') { r('#5a7a3a', px, py, T, T); speckle(g, T, T, '#5a7a3a', 16, .2, px, py); }
      else r('#2a4a2a', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    T.M_0 = hillTex(); T.X_0 = T.M_0;
    ['#e8d8a8', '#a8c8d8', '#e8b8a0', '#c8d8b0'].forEach((c, i) => { T['T_' + i] = townTex(c, i); });
    T.P_0 = plainTex('#d8d0c0'); T.P_1 = signTex('CORREO', '#d8d0c0'); T.C_0 = plainTex('#c8c8b8'); T.C_1 = signTex('POLICÍA INSULAR', '#c8c8b8'); T.D_0 = torresTex();
    // a P-47 Thunderbolt, seen from below as it passes
    { const c = cv(48, 24), g = c.getContext('2d'), r = R(g); r('#5a5e5a', 4, 10, 40, 5); r('#5a5e5a', 18, 2, 6, 20); r('#4a4e4a', 40, 6, 6, 12); r('#2a2a2e', 2, 11, 3, 3); r('#d8d4c8', 20, 11, 2, 2); T.p47 = tex(c); }
    T.cadete0 = personTex(CADETE); T.cadete1 = personTex(Object.assign({}, CADETE, { skin: '#8a5a39' }));
    return T;
  },
  decor: [
    ...[[19, 6], [23.6, 10], [19.2, 30], [23.6, 33], [9.4, 26]].map(([x, z], i) => ({ tex: 'cadete' + (i % 2), x, z, w: .7, h: 1.05 }))
  ],

  setup(api) {
    const { P3 } = api;
    P3.gable({ x0: 2.8, z0: 30.8, x1: 6.2, z1: 33.2, y: 1.6, rise: .5, axis: 'x', color: '#8a8e94', endColor: '#c8a870' });
    P3.box({ x: 4.5, z: 30.4, y: 1.2, w: 3.6, h: .06, d: .8, color: '#8a8e94' }); [3, 6].forEach(x => P3.box({ x, z: 30.2, w: .08, h: 1.2, d: .08, color: '#5a4430' }));
    for (let x = 4; x < 41; x += 6) P3.box({ x, z: 17.7, w: .12, h: 2.6, d: .12, color: '#5a4a3a' });
    plane = api.makeSprite(api.wallTex('p47'), 3, 1.5, -20, 20, 9); plane.visible = false;
  },
  reset(api) { planes = false; planeX = -20; waveT = 0; waves = 0; burned = false; if (plane) plane.visible = false; },
  onTick(dt, api) {
    if (planes && plane) {
      planeX += dt * 14; if (planeX > 70) { planeX = -30; }
      plane.position.set(planeX, 9, 16 + Math.sin(planeX / 20) * 6);
      if (Math.abs(planeX - api.px) < .3) api.thud(.3);
    }
    if (api.objective === 'hold') {
      waveT -= dt;
      if (waveT <= 0 && waves < 6) { waveT = 7; waves++;
        const spots = [[20, 30], [21, 34], [15, 28], [8, 21], [12, 28], [21, 25]];
        for (let k = 0; k < 2; k++) { const [x, z] = spots[(waves * 2 + k) % spots.length]; api.addEnemy(x, z, 'guardia', 'oleada', true); } }
    }
  },

  weapons: [
    { id: 'pistola', label: { en: 'Pistol', es: 'Pistola' }, ammoName: { en: 'rounds', es: 'balas' }, cooldown: .4 }
  ],
  drawWeapon(g, { kick, bx, by }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#b07b52';
    r('#2a2a2e', 46 + ox, 30 + oy, 6, 18); r('#1a1a1e', 44 + ox, 38 + oy, 10, 6); r('#3a2a1c', 45 + ox, 44 + oy, 8, 14); r('#1a1a1e', 40 + ox, 50 + oy, 18, 14); r(skin, 42 + ox, 56 + oy, 14, 10);
    if (kick > .5) { r('rgba(230,230,230,.8)', 42 + ox, 18 + oy, 14, 10); r('#ffe27a', 46 + ox, 22 + oy, 6, 5); }
  },
  hudRight: c => ({ label: { en: 'Utuado', es: 'Utuado' }, value: api.objective === 'hold' ? '23:00' : '1950' }),

  enemyTypes: {
    policia: { draw: f => personTex(POLICE, f) },
    guardia: { draw: f => personTex(GUARD, f) }
  },
  start: { x: 21, z: 35, yaw: 0, ammo: 24 },
  enemies: [
    [34, 19, 'policia', 'policia'], [37, 20, 'policia', 'policia'], [30, 19, 'policia', 'policia'], [25, 23, 'policia', 'policia'],
    [28, 26, 'policia', 'policia'], [39, 18, 'policia', 'policia'], [21, 12, 'policia', 'policia']
  ],
  pickups: [[21, 30, 'ammo'], [16, 19, 'health'], [26, 19, 'ammo'], [30, 24, 'health'], [8, 24, 'ammo'], [4, 28, 'health'], [9, 33, 'ammo']],

  npcs: [
    { id: 'castro', x: 20.4, z: 32.4, name: 'Heriberto Castro', draw: () => personTex(Object.assign({}, CADETE, { mustache: true })),
      lines: [
        { en: 'Today the whole island rises: Jayuya, Arecibo, Ponce, Mayagüez, San Juan. Utuado will not be the one that stays home.', es: 'Hoy se levanta la isla entera: Jayuya, Arecibo, Ponce, Mayagüez, San Juan. Utuado no va a ser el que se quede en casa.' },
        { en: 'The post office first: the federal building. Then the police.', es: 'Primero el correo: el edificio federal. Después la policía.' }
      ],
      card: {
        title: { en: 'The Cadets of the Republic', es: 'Los Cadetes de la República' },
        text: {
          en: 'The Cadets of the Republic were the uniformed youth of the Nationalist Party, in black shirts and white trousers with the cross of Calatrava. On October 30, 1950, the Nationalists rose in Jayuya, Utuado, Ponce, Peñuelas, Mayagüez, Arecibo, Naranjito, and San Juan, after police raids searching homes for weapons forced their plans forward. In Utuado, the Nationalists were led by Heriberto Castro, captain of the local Cadets, and Damián Torres.',
          es: 'Los Cadetes de la República eran la juventud uniformada del Partido Nacionalista, con camisa negra y pantalón blanco y la cruz de Calatrava. El 30 de octubre de 1950, los nacionalistas se levantaron en Jayuya, Utuado, Ponce, Peñuelas, Mayagüez, Arecibo, Naranjito y San Juan, después de que los allanamientos de la policía buscando armas adelantaron sus planes. En Utuado, los nacionalistas eran dirigidos por Heriberto Castro, capitán de los Cadetes del pueblo, y Damián Torres.'
        },
        source: { en: 'Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950; Noticel.', es: 'Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950; Noticel.' }
      } },
    { id: 'torres', x: 8.6, z: 31.4, name: 'Damián Torres', draw: () => personTex(Object.assign({}, CADETE, { shirt: '#e8e4d8', cross: false, skin: '#9c6a45' })),
      lines: [
        { en: 'If it goes badly, come up to my house. We\'ll hold out there as long as God lets us.', es: 'Si se pone malo, suban a mi casa. Ahí aguantamos lo que Dios nos deje.' }
      ],
      card: {
        title: { en: 'The house on the hill', es: 'La casa en la loma' },
        text: {
          en: 'In Utuado, the police knew the Nationalists\' plans and had placed snipers. After the fighting, the group was reduced to twelve men and fell back to Damián Torres\'s house. Around seven at night the police were reinforced by the National Guard, and at midnight the Nationalists were ordered to surrender.',
          es: 'En Utuado, la policía conocía los planes de los nacionalistas y había colocado francotiradores. Después de la pelea, el grupo quedó reducido a doce hombres y se replegó a la casa de Damián Torres. Como a las siete de la noche la policía fue reforzada con la Guardia Nacional, y a la medianoche se les ordenó a los nacionalistas que se entregaran.'
        },
        source: { en: 'Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950; Primera Hora.', es: 'Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950; Primera Hora.' }
      } },
    { id: 'vecina', x: 19.4, z: 20.6, name: { en: 'A neighbor in a doorway', es: 'Una vecina en un portal' }, draw: () => personTex({ shirt: '#e0733c', pants: '#e0733c', skin: '#c48a5e' }),
      lines: [
        { en: 'Did you hear the planes over Jayuya? They say the Guard is bringing them here too.', es: '¿Oíste los aviones sobre Jayuya? Dicen que la Guardia los va a traer aquí también.' }
      ],
      card: {
        title: { en: 'Planes over the mountains', es: 'Aviones sobre la montaña' },
        text: {
          en: 'To put down the revolt, the government mobilized the 295th Regiment of the National Guard, about five thousand troops, with P-47 Thunderbolt fighter-bombers and .50-caliber machine guns. About a thousand Guard soldiers moved into Utuado, and P-47s bombed the town, as they bombed Jayuya.',
          es: 'Para aplastar la revuelta, el gobierno movilizó el Regimiento 295 de la Guardia Nacional, unos cinco mil efectivos, con cazabombarderos P-47 Thunderbolt y ametralladoras calibre .50. Cerca de mil soldados de la Guardia entraron a Utuado, y los P-47 bombardearon el pueblo, como bombardearon Jayuya.'
        },
        source: { en: 'Primera Hora; Noticel; Nelson A. Denis, War Against All Puerto Ricans (2015).', es: 'Primera Hora; Noticel; Nelson A. Denis, War Against All Puerto Ricans (2015).' }
      } }
  ],

  objectives: [
    { id: 'correo', type: 'hold', target: CORREO, r: 1.6, seconds: 3, press: 6, pressSound: 'burn', pressLabel: { en: 'Set fire', es: 'Prende fuego' },
      text: { en: 'Set the post office ablaze', es: 'Prende fuego al correo' }, sub: c => ({ en: `Burning: ${Math.round(c.progress * 100)}%`, es: `Ardiendo: ${Math.round(c.progress * 100)}%` }),
      done: { en: 'The post office burns. Now the police station, east on the main street. Watch the rooftops.', es: 'El correo arde. Ahora el cuartel de la policía, al este por la calle principal. Pendiente a los techos.' },
      onPress(p, api) { if (!burned) { burned = true; api.addFire([[13, 18.05], [14.5, 18.05], [16, 18.05]]); } } },
    { id: 'policia', type: 'clear', tag: 'policia', target: { x: 35, z: 19 },
      text: { en: 'Fight the police around the station', es: 'Enfrenta a la policía alrededor del cuartel' },
      sub: c => ({ en: `${c.left} police officers and snipers`, es: `${c.left} policías y francotiradores` }),
      done: { en: 'Engines on the road: the National Guard, a thousand soldiers. Planes overhead. Fall back to Damián Torres\'s house, west on the hill!', es: 'Motores en la carretera: la Guardia Nacional, mil soldados. Aviones arriba. ¡Repliéguense a la casa de Damián Torres, al oeste en la loma!' },
      onDone(api) { planes = true; if (plane) plane.visible = true; } },
    { id: 'retreat', type: 'reach', target: CASA, r: 2.2,
      text: { en: 'Fall back to Damián Torres\'s house', es: 'Repliégate a la casa de Damián Torres' }, sub: { en: 'West, up the hill', es: 'Al oeste, loma arriba' },
      done: { en: 'Twelve men left. The Guard is surrounding the hill. Hold the house.', es: 'Quedan doce hombres. La Guardia rodea la loma. Resistan en la casa.' } },
    { id: 'hold', type: 'hold', target: CASA, r: 3.4, seconds: 30,
      text: { en: 'Hold the house until midnight', es: 'Resiste en la casa hasta la medianoche' },
      sub: c => ({ en: `Night falls: ${Math.round(c.progress * 100)}% to midnight`, es: `Cae la noche: ${Math.round(c.progress * 100)}% para la medianoche` }) }
  ],

  victory: {
    caption: { en: 'Utuado, midnight, October 30, 1950.', es: 'Utuado, medianoche, 30 de octubre de 1950.' },
    alt: { en: 'A small wooden house on a dark hillside at midnight, searchlights and soldiers below', es: 'Una casita de madera en una loma oscura a medianoche, reflectores y soldados abajo' },
    title: { en: 'MIDNIGHT', es: 'MEDIANOCHE' },
    text: {
      en: 'At midnight, the National Guard ordered the Nationalists in Damián Torres\'s house to surrender, and they did. Five Nationalists died in Utuado: Heriberto Castro, Julio Colón Feliciano, Agustín Quiñones Mercado, Antonio Ramos, and Antonio González. Four survivors were seriously wounded. What happened to the men after they surrendered is told in the Memoria that follows: the Utuado Massacre. Across the island the revolt was crushed within days, with P-47s over the mountains and hundreds of arrests.',
      es: 'A la medianoche, la Guardia Nacional les ordenó a los nacionalistas en la casa de Damián Torres que se entregaran, y se entregaron. Cinco nacionalistas murieron en Utuado: Heriberto Castro, Julio Colón Feliciano, Agustín Quiñones Mercado, Antonio Ramos y Antonio González. Cuatro sobrevivientes quedaron gravemente heridos. Lo que les pasó a los hombres después de entregarse se cuenta en la Memoria que sigue: la Masacre de Utuado. Por toda la isla la revuelta fue aplastada en días, con P-47 sobre la montaña y cientos de arrestos.'
    },
    source: { en: 'Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950.', es: 'Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950.' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(1950);
      for (let y = 0; y < 70; y++) r(y < 35 ? '#080c1e' : '#10162a', 0, y, W2, 1);
      for (let i = 0; i < 50; i++) r('#e8e4d0', U.rnd() * W2, U.rnd() * 40, 1, 1);
      for (let x = 0; x < W2; x++) r('#0c1610', x, 46 - 14 * Math.sin(x / 26 + .3) - 4 * Math.sin(x / 9), 1, 80);
      // the house on the hill, one window lit
      for (let x = 0; x < W2; x++) { const y = 70 + (x < 100 ? (100 - x) * .25 : 0); r('#101c14', x, y, 1, H2 - y); }
      r('#4a3a28', 44, 64, 34, 18); r('#5a5e64', 40, 58, 42, 7); r('#ffd880', 52, 70, 6, 5); r('#1a1410', 62, 70, 6, 12);
      // searchlights sweeping from below, soldiers' silhouettes
      [[120, 120, -1.9], [170, 120, -2.3]].forEach(([x, y, a]) => { g.fillStyle = 'rgba(240,240,220,.14)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - .08) * 160, y + Math.sin(a - .08) * 160); g.lineTo(x + Math.cos(a + .08) * 160, y + Math.sin(a + .08) * 160); g.fill(); });
      for (let i = 0; i < 9; i++) { const x = 104 + i * 9, y = 96 + (i % 2) * 4; r('#0a0e0a', x, y, 4, 12); r('#0a0e0a', x - 1, y - 3, 6, 3); }
    }
  },
  defeat: { title: { en: 'FALLEN', es: 'CAÍDO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } }
};
});
