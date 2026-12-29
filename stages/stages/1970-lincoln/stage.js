/* Chapter: Young Lords II, Lincoln Hospital. July 14, 1970.
   Lincoln Hospital in the South Bronx, condemned decades earlier and known to its neighbors as the "Butcher Shop," was
   the only hospital for much of the South Bronx. At 5:15 a.m. on July 14, 1970, about 150 people led by the Young Lords
   occupied the Lincoln Hospital School of Nursing at 141st Street and Bruckner Boulevard, barricaded the doors, hung the
   Puerto Rican flag, and held the building for twelve hours while they pressed their demands: no cutbacks, a new
   hospital, door-to-door preventive care, a day care center, a community-worker board. The demands had come from
   thousands of complaints gathered by Cleo Silvers and others at a complaint table in the emergency room.
   Nonviolent: no weapons. Gloria Cruz and Cleo Silvers appear by name, saying only what the record supports.
   The building and street are composites, not surveys. */
Retro.stage('1970-lincoln', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const LOBBY = { x: 21.5, z: 19.5 }, FLAGWIN = { x: 29.5, z: 22.6 }, HORN = { x: 14.5, z: 22.6 }, TABLE = { x: 11.5, z: 12.5 }, ALLEY = { x: 3, z: 2.5 };
const DOORS = [{ id: 'front', x: 21.5, z: 23.4 }, { id: 'side', x: 35.4, z: 14.5 }, { id: 'back', x: 12.5, z: 5.6 }];
const FURNITURE = [{ id: 'desk1', x: 26.5, z: 7.5 }, { id: 'desk2', x: 32.5, z: 6.5 }, { id: 'cab', x: 26.5, z: 17.5 }].map(f => Object.assign(f, { count: 1, when: ['barricade'], label: { en: 'Pick up a desk', es: 'Coge un escritorio' } }));
const DEMANDS = [
  { en: '"This is the Young Lords Party! We have taken this building for the people of the South Bronx!"', es: '"¡Este es el Partido de los Young Lords! ¡Tomamos este edificio para el pueblo del Sur del Bronx!"' },
  { en: '"No cutbacks in services or in jobs!"', es: '"¡Ningún recorte de servicios ni de empleos!"' },
  { en: '"Finish the new Lincoln Hospital, now!"', es: '"¡Terminen el nuevo Hospital Lincoln, ya!"' },
  { en: '"Door-to-door preventive care: tests for lead poisoning, anemia, tuberculosis, and drug addiction!"', es: '"¡Cuidado preventivo de puerta en puerta: pruebas de envenenamiento con plomo, anemia, tuberculosis y adicción!"' },
  { en: '"A day care center for the patients and workers who wait here for hours with their children!"', es: '"¡Un cuido para los pacientes y trabajadores que esperan aquí horas con sus hijos!"' },
  { en: '"A community-worker board to run this hospital!"', es: '"¡Una junta de la comunidad y los trabajadores que dirija este hospital!"' },
  { en: 'Down on the street, the crowd answers: "¡Despierta, boricua! ¡Defiende lo tuyo!"', es: 'Abajo en la calle, la gente responde: "¡Despierta, boricua! ¡Defiende lo tuyo!"' }
];
let flagOut = [], barricades = {}, crowd = [], police = [], hornI = 0;

/* ---------- textures ---------- */
// the old brick hospital buildings: soot-dark brick, tall windows, a cornice
function brickTex(sign, win) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g);
  r('#7a3a2a', 0, 0, 32, 48); for (let y = 0; y < 48; y += 3) { r('#6a2e22', 0, y, 32, 1); for (let x = (y / 3 % 2) * 4; x < 32; x += 8) r('#6a2e22', x, y, 1, 3); }
  speckle(g, 32, 48, '#7a3a2a', 60, .1); r('#c8bca0', 0, 0, 32, 3);
  if (win !== false) [4, 18].forEach(x => { r('#2a3038', x, 8, 10, 14); r('#c8bca0', x - 1, 22, 12, 2); r('#3a4048', x, 15, 10, 1); });
  if (sign) { r('#2a2a2e', 2, 26, 28, 8); g.fillStyle = '#e8e0c8'; g.font = 'bold 3px monospace'; g.textBaseline = 'top'; g.fillText('LINCOLN HOSPITAL', 3, 27); g.fillText('SCHOOL OF NURSING', 3, 30.5); }
  r('#3a2a20', 11, 36, 10, 12);
  return tex(c);
}
// a South Bronx tenement: brick, fire escapes zigzagging down
function tenementTex(col) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g);
  r(col, 0, 0, 32, 48); speckle(g, 32, 48, col, 60, .1); r('#c8bca0', 0, 0, 32, 2);
  for (let y = 6; y < 44; y += 12) { [3, 13, 23].forEach(x => { r('#2a3038', x, y, 6, 8); r('#c8bca0', x - 1, y + 8, 8, 1); }); }
  for (let y = 12; y < 44; y += 12) { r('#1a1a1a', 10, y, 14, 1); for (let x = 10; x < 24; x += 2) r('#1a1a1a', x, y - 3, 1, 3); }
  return tex(c);
}
// inside the school: pale green institutional walls, a bulletin board, a doorframe
function insideTex(v) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g);
  r('#b8c8a8', 0, 0, 32, 32); r('#9aaa8a', 0, 20, 32, 12); r('#7a8a6a', 0, 19, 32, 1);
  if (v === 1) { r('#8a6a44', 6, 4, 20, 12); for (let k = 0; k < 6; k++) r(['#f3efe4', '#e8d8a0', '#d8e8f0'][k % 3], 8 + (k % 3) * 6, 6 + Math.floor(k / 3) * 5, 4, 4); }
  if (v === 2) { r('#5a4430', 10, 2, 12, 30); r('#4a3424', 15, 2, 2, 30); }
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52';
  if (!p.dress && !p.shirt) p = Object.assign({ shirt: '#3a3a40' }, p);
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 8, 15, 16, 30); r(shade(p.dress, -.2), 18, 15, 6, 30); }
  else { r(p.pants || '#2a2e3a', 11, 30, 4, 15); r(p.pants || '#2a2e3a', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16); }
  const top = p.shirt || p.dress; r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  if (p.afro) { r(p.hair || '#1a1410', 9, 0, 14, 8); } else r(p.hair || '#1e1812', 11, 3, 10, 4);
  if (p.longHair) { r(p.hair || '#1e1812', 10, 3, 2, 14); r(p.hair || '#1e1812', 20, 3, 2, 14); }
  if (p.beret) { r('#6a2a8a', 9, 1, 14, 4); r('#5a1a7a', 8, 3, 6, 2); }
  if (p.button) { r('#f3efe4', 12, 18, 3, 3); r('#6a2a8a', 13, 19, 1, 1); }
  if (p.whiteCoat) { r('#f3efe4', 9, 15, 14, 22); r('#d8d4c8', 15, 15, 2, 22); }
  if (p.police) { r('#1a2a4a', 9, 15, 14, 16); r('#1a2a4a', 10, 1, 12, 5); r('#0a0e1a', 9, 5, 14, 1); r('#c8a030', 12, 18, 2, 2); }
  if (p.flag) { r('#5a3a22', 25, 0, 1, 28); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 26, 0, 6, 4); }
  if (p.child) { const c2 = cv(32, 48), g2 = c2.getContext('2d'); g2.drawImage(c, 0, 0, 32, 48, 6, 16, 20, 32); return tex(c2); }
  return tex(c);
}
const LORD = { shirt: '#2a2a2e', pants: '#3a3a40', beret: true, button: true };

return {
  seed: 1970,
  stageLabel: { en: 'South Bronx<br>July 1970', es: 'Sur del Bronx<br>julio 1970' },
  briefing: {
    en: 'July 14, 1970, 5:00 a.m., the South Bronx. Lincoln Hospital, the only hospital for much of the neighborhood, has been condemned for decades; people call it the Butcher Shop. This morning the Young Lords take its School of Nursing. Slip in past the night guard. Barricade the three doors. Hang the flag from a window, read the demands to the street with the bullhorn, and hold the building through the day. When it\'s time to go, get out without being arrested.',
    es: '14 de julio de 1970, 5:00 a.m., el Sur del Bronx. El Hospital Lincoln, el único hospital para buena parte del barrio, lleva décadas condenado; la gente le dice la Carnicería. Esta mañana los Young Lords toman su Escuela de Enfermería. Entra sin que te vea el guardia de noche. Atranca las tres puertas. Cuelga la bandera de una ventana, lee las demandas a la calle con el megáfono, y aguanta el edificio todo el día. Cuando sea hora de irse, sal sin que te arresten.'
  },
  music: { intro: 'salsaLincolnIntro', play: 'salsaLincoln', win: 'salsaLincolnVictoria', lose: 'lament' },
  sky: { top: '#3a4a6a', horizon: '#e8b088', ridges: [] },
  fog: { color: '#b8a8a0', near: 10, far: 30 },
  noWeapon: true, stealth: true,
  loadSpots: FURNITURE, loadMax: 1, loadRadius: 1.4,
  placeSpots: DOORS, placeLabel: { en: 'Barricade the door', es: 'Atranca la puerta' }, placeRadius: 1.5,
  action: { cooldown: .3, label: api => ({ flag: { en: 'Hang the flag', es: 'Cuelga la bandera' }, demands: { en: 'Read a demand', es: 'Lee una demanda' } })[api.objective] || { en: 'Wave', es: 'Saluda' } },

  intro: {
    name: { en: 'THE BUTCHER SHOP', es: 'LA CARNICERÍA' },
    alt: { en: 'An old brick hospital before dawn, a single lit window', es: 'Un viejo hospital de ladrillo antes del amanecer, una sola ventana encendida' },
    lines: [
      { en: 'July 14, 1970. The South Bronx.', es: '14 de julio de 1970. El Sur del Bronx.' },
      { en: 'Between 1960 and 1970, babies died at Lincoln Hospital at three times the national rate.', es: 'Entre 1960 y 1970, en el Hospital Lincoln morían bebés a tres veces la tasa nacional.' },
      { en: 'At 5:15 a.m., the Young Lords go in.', es: 'A las 5:15 a.m., los Young Lords entran.' }
    ],
    lum(x, y) {
      let v = .1 + y / 900;
      if (x > 18 && x < 102 && y > 34 && y < 112) { v = .22; if ((y - 40) % 14 < 8 && (x - 24) % 14 < 8 && y < 100) v = .1; }
      if (x > 66 && x < 74 && y > 54 && y < 62) v = .85;
      if (y > 112) v = .16;
      return v;
    }
  },

  // Legend: c street, s sidewalk, a alley, n floor inside, B the school's brick walls, w inside walls, v windows,
  // T tenements, H the old hospital across the street, X edge
  map: {
    W: 44, H: 36, fill: 'T', solid: 'BwTHX', block: 'v', hidden: 'X',
    heights: { B: 2.4, w: 1.9, T: 2.8, H: 2.6 },
    layout(G) {
      const { grid } = G;
      G.rect(1, 1, 42, 3, 'a'); G.rect(1, 1, 4, 34, 'a');
      G.rect(6, 4, 37, 24, 'B'); G.rect(7, 5, 36, 23, 'n');
      // inside: a lobby along the front, offices behind, a long hall
      G.rect(7, 15, 36, 15, 'w'); G.rect(7, 9, 36, 9, 'w'); G.rect(16, 5, 16, 15, 'w'); G.rect(24, 5, 24, 15, 'w'); G.rect(30, 9, 30, 15, 'w');
      [[12, 9], [20, 9], [27, 9], [33, 9], [12, 15], [20, 15], [27, 15], [33, 15], [16, 7], [24, 7], [24, 12], [30, 12]].forEach(([x, y]) => { grid[y][x] = 'n'; });
      // doors and windows
      grid[24][21] = 'n'; grid[14][37] = 'n'; grid[4][12] = 'n';
      [14, 29, 9, 33].forEach(x => { grid[24][x] = 'v'; });
      // the street, Bruckner Boulevard and 141st, the tenements and the old hospital across it
      G.rect(5, 25, 42, 26, 's'); G.rect(5, 27, 42, 31, 'c'); G.rect(5, 32, 42, 32, 's'); G.rect(38, 4, 39, 26, 's'); G.rect(40, 4, 42, 31, 'c');
      G.rect(5, 33, 42, 34, 'H');
      G.border('X');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x];
      if (ch === 'B') { const out = di === 1 ? y === 24 : di === 3 ? x === 37 : di === 0 ? y === 4 : x === 6;
        if (!out) return 'w_' + (((x + y) % 5) === 0 ? 1 : 0);
        return 'B_' + (di === 1 && x === 18 ? 1 : 0); }
      if (ch === 'w') return 'w_' + (((x * 3 + y) % 7) === 0 ? 1 : 0);
      if (ch === 'T') return 'T_' + ((x + y) % 3);
      if (ch === 'H') return 'H_0';
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'n') { for (let y = 0; y < T; y += 4) for (let x = 0; x < T; x += 4) r(((x + y) / 4) % 2 ? '#c8c0a8' : '#a8a088', px + x, py + y, 4, 4); }
      else if (ch === 'v') { r('#6a6a6e', px, py, T, T); r('#8a8a8e', px, py + 6, T, 3); }
      else if (ch === 'c') { r('#3a3a3e', px, py, T, T); speckle(g, T, T, '#3a3a3e', 10, .12, px, py); }
      else if (ch === 's') { r('#8a8680', px, py, T, T); r('#7a7670', px, py, T, 1); r('#7a7670', px, py, 1, T); }
      else if (ch === 'a') { r('#4a4440', px, py, T, T); speckle(g, T, T, '#4a4440', 14, .15, px, py); }
      else r('#3a3a3a', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    T.B_0 = brickTex(false); T.B_1 = brickTex(true); T.H_0 = brickTex(false); T.w_0 = insideTex(0); T.w_1 = insideTex(1); T.X_0 = tenementTex('#8a5a44');
    ['#8a5a44', '#9a6a4a', '#6a4a3a'].forEach((c, i) => { T['T_' + i] = tenementTex(c); });
    // desks and filing cabinets, the barricade at a door, the complaint table
    { const c = cv(32, 20), g = c.getContext('2d'), r = R(g); r('#8a6a44', 0, 4, 32, 4); r('#6b4a2e', 2, 8, 4, 12); r('#6b4a2e', 26, 8, 4, 12); r('#7a5a3a', 18, 8, 8, 10); T.desk = tex(c); }
    { const c = cv(40, 28), g = c.getContext('2d'), r = R(g); r('#7a5a3a', 0, 12, 40, 4); r('#6b4a2e', 2, 16, 4, 12); r('#6b4a2e', 34, 16, 4, 12); r('#8a8e94', 10, 0, 12, 14); r('#6a6e74', 10, 4, 12, 1); r('#6a6e74', 10, 9, 12, 1); r('#a8885a', 24, 4, 12, 8); r('#5a4430', 4, 6, 6, 6); T.barricade = tex(c); }
    { const c = cv(40, 24), g = c.getContext('2d'), r = R(g); r('#8a6a44', 0, 10, 40, 4); r('#6b4a2e', 2, 14, 3, 10); r('#6b4a2e', 35, 14, 3, 10); for (let k = 0; k < 6; k++) r('#f3efe4', 4 + k * 6, 6 - (k % 2), 5, 4); r('#f3efe4', 6, 0, 28, 6); g.fillStyle = '#6a2a8a'; g.font = 'bold 4px monospace'; g.textBaseline = 'top'; g.fillText('QUEJAS', 13, 1); T.mesa = tex(c); }
    // the flag and the banner hung from the window, seen from the street
    { const c = cv(64, 40), g = c.getContext('2d'), r = R(g); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 0, 0, 30, 20); r('#6a2a8a', 32, 0, 32, 24); g.fillStyle = '#f3efe4'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('YOUNG', 38, 4); g.fillText('LORDS', 39, 10); g.fillText('PARTY', 39, 16); T.banner = tex(c); }
    const looks = [{ shirt: '#e0733c', longHair: true }, { shirt: '#3d9ad6', afro: true, skin: '#6b4226' }, { shirt: '#f3efe4', flag: true }, { dress: '#c8a0d8', longHair: true, skin: '#c9926a' }, { shirt: '#e8c24a', skin: '#8a5a39' }, { shirt: '#2a2a2e', beret: true, skin: '#b07b52' }];
    looks.forEach((p, i) => { T['vecino' + i] = personTex(p); });
    T.lord0 = personTex(LORD); T.lord1 = personTex(Object.assign({}, LORD, { longHair: true, skin: '#c9926a' })); T.lord2 = personTex(Object.assign({}, LORD, { afro: true, skin: '#6b4226' }));
    T.cop = personTex({ police: true, pants: '#1a2a4a', skin: '#d8aa84' });
    return T;
  },
  decor: [
    { tex: 'mesa', x: TABLE.x, z: TABLE.z - .9, w: 1.6, h: 1 },
    ...[[9, 11], [13, 6.5], [19, 12], [22, 6.5], [33, 12], [27, 6.5], [9, 19], [32, 20.5]].map(([x, z], i) => ({ tex: 'lord' + (i % 3), x, z, w: .7, h: 1.05 })),
    ...FURNITURE.map(f => ({ tex: 'desk', x: f.x, z: f.z, w: 1.2, h: .75 }))
  ],

  setup(api) {
    const { P3 } = api;
    P3.box({ x: 21.5, z: 14, y: 2.4, w: 31, h: .1, d: 20, color: '#d8d4c8' });
    DOORS.forEach(d => { barricades[d.id] = api.makeSprite(api.wallTex('barricade'), 1.5, 1.05, d.x, d.z); barricades[d.id].visible = false; });
    flagOut = [api.makeSprite(api.wallTex('banner'), 2.4, 1.5, FLAGWIN.x, 24.3, 1.0)]; flagOut.forEach(s => { s.visible = false; });
  },
  reset(api) {
    hornI = 0; Object.values(barricades).forEach(s => { s.visible = false; }); flagOut.forEach(s => { s.visible = false; });
    crowd.forEach(s => { s.visible = false; }); police.forEach(s => { s.visible = false; });
  },
  onLoad(l, api) { api.say({ en: 'Heavy. Get it to a door.', es: 'Pesa. Llévalo a una puerta.' }); },
  onPlace(d, api) { barricades[d.id].visible = true; api.say({ en: 'Desk, cabinet, chairs: the door is shut.', es: 'Escritorio, archivo, sillas: la puerta está cerrada.' }); },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#b07b52', o = api.objective;
    if (o === 'demands') { const k = kick > .3 ? 4 : 0; r('#c8c4bc', 34 + ox, 30 + oy - k, 26, 12); r('#9a968e', 30 + ox, 28 + oy - k, 6, 16); r('#3a3a40', 46 + ox, 42 + oy - k, 6, 14); r(skin, 44 + ox, 52 + oy - k, 12, 12); }
    else if (o === 'flag') { const k = kick > .3 ? 4 : 0; r('#5a3a22', 52 + ox, 10 + oy - k, 2, 54); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 54 + ox, 10 + oy - k, 26, 17); r(skin, 48 + ox, 54 + oy, 12, 10); }
    else if (api.carry > 0) { r('#8a6a44', 14 + ox, 40 + oy, 68, 10); r('#6b4a2e', 18 + ox, 50 + oy, 6, 14); r('#6b4a2e', 72 + ox, 50 + oy, 6, 14); r(skin, 20 + ox, 54 + oy, 12, 10); r(skin, 64 + ox, 54 + oy, 12, 10); }
    else { r(skin, 26 + ox, 54 + oy, 12, 12); r(skin, 60 + ox, 54 + oy, 12, 12); r('#6a2a8a', 60 + ox, 52 + oy, 12, 3); }
  },
  hudRight: c => ({ label: { en: 'Lincoln', es: 'Lincoln' }, value: ({ enter: '5:15 AM', barricade: '5:40 AM', flag: '6:30 AM', demands: '9:00 AM', hold: 'PM', leave: '5:15 PM' })[api.objective] || '1970' }),

  enemyTypes: { guardia: { watch: true, draw: f => personTex({ shirt: '#4a5a6a', pants: '#2a2e3a', skin: '#d8aa84' }) }, policia: { watch: true, draw: f => personTex({ police: true, pants: '#1a2a4a', skin: '#d8aa84' }) } },
  start: { x: 30, z: 29, yaw: 0, ammo: 0 },
  enemies: [[21, 26, 'guardia', 'noche', [[14, 25.6], [28, 25.6]]]],
  pickups: [],

  npcs: [
    { id: 'gloria', x: 23.4, z: 18.4, name: 'Gloria Cruz', draw: () => personTex(Object.assign({}, LORD, { longHair: true, skin: '#c9926a' })),
      lines: [
        { en: 'Lincoln Hospital is only a butcher shop that kills patients and frustrates workers from serving these patients.', es: 'El Hospital Lincoln no es más que una carnicería que mata pacientes y frustra a los trabajadores que quieren atenderlos.' },
        { en: 'Get those doors shut. Then the flag, where the whole Bronx can see it.', es: 'Cierren esas puertas. Después la bandera, donde la vea todo el Bronx.' }
      ],
      card: {
        title: { en: 'The Butcher Shop', es: 'La Carnicería' },
        text: {
          en: 'Lincoln Hospital served much of the South Bronx, a neighborhood of Puerto Rican and Black families, from a building condemned decades earlier. Its neighbors called it the "Butcher Shop." Between 1960 and 1970 its infant mortality rate was three times the national average, and patients told of neglect and botched care. Gloria Cruz of the Young Lords put it in one sentence: Lincoln Hospital was "only a butcher shop that kills patients and frustrates workers from serving these patients."',
          es: 'El Hospital Lincoln servía a buena parte del Sur del Bronx, un barrio de familias puertorriqueñas y negras, desde un edificio condenado décadas antes. Los vecinos le decían la "Carnicería". Entre 1960 y 1970 su tasa de mortalidad infantil fue tres veces el promedio nacional, y los pacientes contaban de abandono y malos tratamientos. Gloria Cruz, de los Young Lords, lo dijo en una oración: el Hospital Lincoln era "una carnicería que mata pacientes y frustra a los trabajadores que quieren atenderlos".'
        },
        source: { en: 'The New York Times (July 15, 1970); History.com; Museum of the City of New York.', es: 'The New York Times (15 de julio de 1970); History.com; Museo de la Ciudad de Nueva York.' }
      } },
    { id: 'cleo', x: TABLE.x + 1.6, z: TABLE.z - .6, name: 'Cleo Silvers', draw: () => personTex({ shirt: '#e8dcc0', pants: '#3a3a40', afro: true, skin: '#5a3a24' }),
      lines: [
        { en: 'Every one of these demands came from somebody\'s complaint. We sat at a table in the emergency room and wrote them down, thousands of them.', es: 'Cada una de estas demandas salió de la queja de alguien. Nos sentamos en una mesa en la sala de emergencia y las apuntamos, miles.' },
        { en: 'Patients have rights. We\'re going to write them down too.', es: 'Los pacientes tienen derechos. Esos también los vamos a escribir.' }
      ],
      card: {
        title: { en: 'The complaint table', es: 'La mesa de quejas' },
        text: {
          en: 'Cleo Silvers, a community and labor organizer at Lincoln, helped set up a complaint table in the hospital\'s emergency room, where patients and workers reported what went wrong. Thousands of complaints became the demands of the takeover. That work, a collaboration of the Young Lords, health workers, and the community, led to one of the first Patient\'s Bills of Rights in the country. Silvers was also among the founders of Lincoln Detox.',
          es: 'Cleo Silvers, organizadora comunitaria y laboral en Lincoln, ayudó a montar una mesa de quejas en la sala de emergencia del hospital, donde pacientes y trabajadores reportaban lo que salía mal. Miles de quejas se convirtieron en las demandas de la toma. Ese trabajo, una colaboración de los Young Lords, los trabajadores de la salud y la comunidad, llevó a una de las primeras Cartas de Derechos del Paciente del país. Silvers también estuvo entre los fundadores de Lincoln Detox.'
        },
        source: { en: 'Museum of the City of New York; Cleo Silvers interview (2016).', es: 'Museo de la Ciudad de Nueva York; entrevista a Cleo Silvers (2016).' }
      } },
    { id: 'trabajador', x: 33.4, z: 18.6, name: { en: 'A hospital worker', es: 'Un trabajador del hospital' }, draw: () => personTex({ shirt: '#f3efe4', whiteCoat: true, pants: '#3a3a40', skin: '#6b4226' }),
      lines: [
        { en: 'I work nights here. Plaster falling, rats, one doctor for a whole ward. We want to take care of people. They don\'t let us.', es: 'Trabajo de noche aquí. El techo cayéndose, ratas, un médico pa\' una sala entera. Queremos cuidar a la gente. No nos dejan.' }
      ] },
    { id: 'madre', x: 8.6, z: 21.4, name: { en: 'A mother from Bruckner', es: 'Una madre de la Bruckner' }, draw: () => personTex({ dress: '#3d9ad6', longHair: true, skin: '#b07b52' }),
      lines: [
        { en: 'My son ate paint chips off the windowsill. The doctor said lead. Who tests the other children on our block? Nobody.', es: 'Mi nene se comió pedacitos de pintura de la ventana. El médico dijo plomo. ¿Quién les hace la prueba a los otros nenes del bloque? Nadie.' }
      ],
      card: {
        title: { en: 'Lead in the walls', es: 'Plomo en las paredes' },
        text: {
          en: 'In the old tenements of the South Bronx and East Harlem, children were poisoned by lead paint peeling from walls and windowsills. The Young Lords went door to door testing children, and door-to-door testing for lead poisoning, anemia, and tuberculosis was among the Lincoln demands. Pressure from the takeover and the campaigns around it helped lead to anti-lead-poisoning laws in New York in the early 1970s.',
          es: 'En los viejos edificios del Sur del Bronx y East Harlem, los niños se envenenaban con la pintura de plomo que se desprendía de paredes y ventanas. Los Young Lords fueron de puerta en puerta haciéndoles pruebas a los niños, y las pruebas de casa en casa de plomo, anemia y tuberculosis estaban entre las demandas de Lincoln. La presión de la toma y de las campañas alrededor de ella ayudó a lograr leyes contra el envenenamiento con plomo en Nueva York a principios de los 70.'
        },
        source: { en: 'Johanna Fernández, The Young Lords: A Radical History (2020); Baruch College history of medicine.', es: 'Johanna Fernández, The Young Lords: A Radical History (2020); historia de la medicina, Baruch College.' }
      } }
  ],

  objectives: [
    { id: 'enter', type: 'reach', target: LOBBY, r: 1.8,
      text: { en: 'Slip into the School of Nursing', es: 'Entra a la Escuela de Enfermería' }, sub: { en: '5:15 a.m. Past the night guard, through the front door.', es: '5:15 a.m. Sin que te vea el guardia, por la puerta del frente.' },
      done: { en: 'A hundred and fifty people pour in behind you. Barricade the doors: the front, the side on the east, and the back.', es: 'Ciento cincuenta personas entran detrás de ti. Atranca las puertas: la del frente, la del lado este, y la de atrás.' },
      onDone(api) { api.setStealth(false); } },
    { id: 'barricade', type: 'place', count: 3, target: DOORS[0],
      text: { en: 'Barricade the doors', es: 'Atranca las puertas' },
      sub: c => ({ en: `${c.placed}/3 doors. Desks and cabinets from the offices.`, es: `${c.placed}/3 puertas. Escritorios y archivos de las oficinas.` }),
      done: { en: 'The doors hold. Morning is coming. Hang the flag from the front window.', es: 'Las puertas aguantan. Va amaneciendo. Cuelga la bandera de la ventana del frente.' } },
    { id: 'flag', type: 'hold', target: FLAGWIN, r: 1.4, seconds: 5, press: 8, pressSound: 'rope',
      text: { en: 'Hang the flag and the banner from the window', es: 'Cuelga la bandera y el letrero de la ventana' },
      sub: c => ({ en: `Over Bruckner Boulevard: ${Math.round(c.progress * 100)}%`, es: `Sobre la Bruckner: ${Math.round(c.progress * 100)}%` }),
      done: { en: 'The flag is out. Below, the street is filling up: neighbors, workers, reporters, police. Take the bullhorn to the other front window.', es: 'La bandera está afuera. Abajo, la calle se llena: vecinos, trabajadores, periodistas, policía. Coge el megáfono y ve a la otra ventana del frente.' },
      onDone(api) {
        flagOut.forEach(s => { s.visible = true; });
        if (!crowd.length) [[8, 27.4], [10, 28.6], [12, 27.2], [16, 28.4], [18, 27.6], [24, 28.2], [26, 27.4], [31, 28.6], [33, 27.2], [36, 28.2], [20, 30], [28, 30.2]].forEach(([x, z], i) => crowd.push(api.makeSprite(api.wallTex('vecino' + (i % 6)), .7, 1.05, x, z)));
        if (!police.length) [[11, 25.6], [17, 25.6], [26, 25.6], [32, 25.6], [39, 20], [39, 10]].forEach(([x, z]) => police.push(api.makeSprite(api.wallTex('cop'), .7, 1.05, x, z)));
        crowd.forEach(s => { s.visible = true; }); police.forEach(s => { s.visible = true; });
      } },
    { id: 'demands', type: 'hold', target: HORN, r: 1.4, seconds: 5, press: 7, pressSound: 'chant',
      text: { en: 'Read the demands with the bullhorn', es: 'Lee las demandas con el megáfono' },
      sub: c => ({ en: `To the street: ${Math.round(c.progress * 100)}%`, es: `A la calle: ${Math.round(c.progress * 100)}%` }),
      onBegin(api) { hornI = 0; },
      onPress(p, api) { if (hornI < DEMANDS.length) api.say(DEMANDS[hornI++]); },
      done: { en: 'The city sends negotiators. Hold the building through the day. Talk to the people inside: Cleo is at the complaint table.', es: 'La ciudad manda negociadores. Aguanten el edificio todo el día. Habla con la gente adentro: Cleo está en la mesa de quejas.' } },
    { id: 'hold', type: 'hold', target: { x: 21.5, z: 12 }, r: 14, seconds: 24,
      text: { en: 'Hold the building through the day', es: 'Aguanten el edificio todo el día' },
      sub: c => ({ en: `Twelve hours: ${Math.round(c.progress * 100)}%`, es: `Doce horas: ${Math.round(c.progress * 100)}%` }),
      done: { en: '5 p.m. No guarantees from the city, and the police are massing to come in. The word goes around: time to go. Out the back, through the alley, and don\'t get arrested.', es: '5 p.m. Ninguna garantía de la ciudad, y la policía se está juntando pa\' entrar. Corre la voz: hora de irse. Por atrás, por el callejón, y que no te arresten.' },
      onDone(api) {
        api.setStealth(true);
        [[10, 2.2, [[6, 2.2], [20, 2.2]]], [2.5, 12, [[2.5, 6], [2.5, 22]]], [30, 2.2, [[24, 2.2], [40, 2.2]]]].forEach(([x, z, path]) => { const e = api.addEnemy(x, z, 'policia'); if (e) { e.path = path; e.pi = 0; e.wait = 0; } });
      } },
    { id: 'leave', type: 'reach', target: ALLEY, r: 1.6,
      text: { en: 'Get out through the alley', es: 'Sal por el callejón' },
      sub: { en: 'Out the back door, west along the alley. Wait for the patrols to turn.', es: 'Por la puerta de atrás, al oeste por el callejón. Espera que las patrullas se volteen.' } }
  ],

  victory: {
    caption: { en: 'Lincoln Hospital, South Bronx. July 14, 1970.', es: 'Hospital Lincoln, Sur del Bronx. 14 de julio de 1970.' },
    alt: { en: 'An old brick hospital in the South Bronx with the Puerto Rican flag and a purple Young Lords banner hanging from a window, a crowd in the street below', es: 'Un viejo hospital de ladrillo en el Sur del Bronx con la bandera de Puerto Rico y un letrero morado de los Young Lords colgando de una ventana, gente en la calle abajo' },
    title: { en: 'HEALTH IS A RIGHT', es: 'LA SALUD ES UN DERECHO' },
    text: {
      en: 'For twelve hours on July 14, 1970, the Young Lords and their neighbors held the Lincoln Hospital School of Nursing. The city gave no public guarantee that day, and accounts differ on how the occupation ended; some say the police forced them out. But the takeover changed Lincoln. A few days later Carmen Rodríguez, 31, died after doctors ignored her chart during a routine procedure; the Young Lords and hospital workers made her death a public case, the first recorded public medical trial after a malpractice death. (One account places her death just before the takeover.) Out of the complaint table came one of the first Patient\'s Bills of Rights in the United States. That fall, activists from the Young Lords, the Black Panthers, and their allies founded Lincoln Detox, with acupuncture and political education. In December, Dr. Helen Rodríguez-Trías, a Puerto Rican pediatrician, became chief of pediatrics. And the new Lincoln Hospital they demanded was built.',
      es: 'Durante doce horas el 14 de julio de 1970, los Young Lords y sus vecinos tomaron la Escuela de Enfermería del Hospital Lincoln. Ese día la ciudad no dio ninguna garantía pública, y los relatos difieren sobre cómo terminó la ocupación; algunos dicen que la policía los sacó. Pero la toma cambió a Lincoln. Días después murió Carmen Rodríguez, de 31 años, luego de que los médicos ignoraran su expediente en un procedimiento de rutina; los Young Lords y los trabajadores del hospital hicieron de su muerte un caso público, el primer juicio médico público registrado tras una muerte por negligencia. (Un relato ubica su muerte justo antes de la toma.) De la mesa de quejas salió una de las primeras Cartas de Derechos del Paciente en Estados Unidos. Ese otoño, activistas de los Young Lords, las Panteras Negras y sus aliados fundaron Lincoln Detox, con acupuntura y educación política. En diciembre, la Dra. Helen Rodríguez-Trías, pediatra puertorriqueña, se convirtió en jefa de pediatría. Y el nuevo Hospital Lincoln que exigieron se construyó.'
    },
    source: { en: 'Johanna Fernández, The Young Lords: A Radical History (2020); The New York Times (1970); Museum of the City of New York; Zinn Education Project.', es: 'Johanna Fernández, The Young Lords: A Radical History (2020); The New York Times (1970); Museo de la Ciudad de Nueva York; Zinn Education Project.' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(714);
      ['#6a8ab0', '#8aa4c0', '#b8c4cc'].forEach((c, i) => r(c, 0, i * 12, W2, 12));
      // tenements at the sides, the brick school in the middle
      [[0, '#8a5a44'], [156, '#6a4a3a']].forEach(([x, c]) => { r(c, x, 10, 36, 80); for (let y = 16; y < 84; y += 12) [x + 4, x + 16, x + 26].forEach(wx => r('#2a3038', wx, y, 6, 7)); for (let y = 24; y < 84; y += 12) r('#1a1a1a', x + 14, y, 14, 1); });
      r('#7a3a2a', 40, 18, 112, 72); for (let y = 18; y < 90; y += 3) r('#6a2e22', 40, y, 112, 1); r('#c8bca0', 40, 18, 112, 3);
      for (let y = 26; y < 80; y += 16) for (let x = 48; x < 146; x += 16) { r('#2a3038', x, y, 9, 11); r('#c8bca0', x - 1, y + 11, 11, 2); }
      // from a window: the flag and the purple banner
      g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 84, 40, 22, 15); r('#6a2a8a', 108, 40, 24, 20); g.fillStyle = '#f3efe4'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('YOUNG', 112, 43); g.fillText('LORDS', 112, 50);
      // the street, the crowd with fists and flags, purple berets
      r('#3a3a3e', 0, 90, W2, 30);
      for (let i = 0; i < 30; i++) { const x = 4 + i * 6.3, y = 96 + (i % 3) * 6; r(['#e0733c', '#3d9ad6', '#f3efe4', '#c8a0d8', '#e8c24a', '#2a2a2e'][i % 6], x, y, 5, 12); r(['#b07b52', '#6b4226', '#c9926a', '#8a5a39'][i % 4], x + 1, y - 4, 3, 4); if (i % 4 === 1) r('#6a2a8a', x, y - 5, 5, 2); if (i % 5 === 2) r(['#b07b52', '#6b4226'][i % 2], x + 4, y - 9, 2, 6); }
    }
  },
  defeat: { title: { en: 'ARRESTED', es: 'ARRESTADO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } },
  caught: { title: { en: 'ARRESTED', es: 'ARRESTADO' }, text: { en: 'They saw you. Wait for the patrol to turn its back, and keep to the shadows.', es: 'Te vieron. Espera que la patrulla se voltee, y mantente en la sombra.' } }
};
});
