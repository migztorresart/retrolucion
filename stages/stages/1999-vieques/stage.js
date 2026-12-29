/* Chapter: Vieques II, The Camp. 1999–2000.
   On April 19, 1999, two 500-pound bombs from Navy jets missed their target and killed David Sanes Rodríguez, a
   Viequense security guard, at an observation post. Within days people entered the restricted zone and set up camps
   on the bombing range: Monte David, founded by the fisherman Carlos "Taso" Zenón and his family; the Justice and Peace
   camp across from the gate of Camp García; a camp on the cay La Yayí; and others. They held the land for a year, until
   federal agents removed them at dawn on May 4, 2000, arresting hundreds as they sang. About a thousand people were
   jailed for civil disobedience before the Navy left on May 1, 2003.
   Nonviolent: no weapons. The range is a composite of the eastern Vieques impact area, not a survey. */
Retro.stage('1999-vieques', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const MONTE = { x: 7, z: 19 }, OP = { x: 41.5, z: 19.6 };
const CAMPS = [{ id: 'justicia', x: 7.5, z: 9.4 }, { id: 'allende', x: 25, z: 31.4 }, { id: 'yayi', x: 38.6, z: 33.4 }];
const FLAGS = [{ id: 'f1', x: 19.5, z: 12.5 }, { id: 'f2', x: 30.5, z: 22.5 }, { id: 'f3', x: 35.5, z: 8.5 }].map(f => Object.assign(f, { presses: 6 }));
const SUPPLY = { id: 'agua', x: 9.4, z: 20.6, count: 3, when: ['supplies'], label: { en: 'Load water and food', es: 'Carga agua y comida' } };
let flagSprites = {}, vigil = [], agents = [], arrestOn = false, said = new Set();

/* ---------- textures ---------- */
function brushTex() { const c = cv(32, 32), g = c.getContext('2d'); g.fillStyle = '#5a6a3a'; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 70; i++) { g.fillStyle = ['#6a7a42', '#4a5a30', '#7a8a4a', '#8a7a4a'][i % 4]; g.beginPath(); g.arc(rnd() * 32, rnd() * 32, 1.5 + rnd() * 2.5, 0, 7); g.fill(); } return tex(c); }
// the Navy fence and its sign at the gate of Camp García
function fenceTex(sign) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g);
  for (let x = 0; x < 32; x += 3) for (let y = 0; y < 32; y += 3) { r('#8a8e94', x, y, 1, 1); r('#8a8e94', x + 1, y + 1, 1, 1); }
  r('#6a6e74', 0, 0, 32, 2); [0, 31].forEach(x => r('#6a6e74', x, 0, 1, 32));
  for (let x = 0; x < 32; x += 4) { r('#9a9ea4', x, 0, 2, 1); }
  if (sign) { r('#f3efe4', 4, 10, 24, 10); r('#c8302a', 4, 10, 24, 3); g.fillStyle = '#1a1a1a'; g.font = 'bold 3px monospace'; g.textBaseline = 'top'; g.fillText('RESTRICTED', 6, 14); g.fillText('AREA', 12, 17); }
  return tex(c);
}
// the observation post: a concrete bunker and tower, scorched
function opTex() { const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#b8b0a0', 0, 0, 32, 48); speckle(g, 32, 48, '#b8b0a0', 60, .12); r('#2a2a2e', 6, 10, 20, 6); for (let i = 0; i < 30; i++) r('#2a2420', rnd() * 32, 20 + rnd() * 28, 2, 1); r('#3a3a3e', 12, 30, 8, 18); return tex(c); }

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.sitting) { r(p.pants || '#3a4a6a', 8, 34, 16, 10); r(p.shirt, 9, 20, 14, 16); r(skin, 12, 11, 8, 9); r(p.hair || '#1e1812', 11, 9, 10, 3); if (p.cuffs) { r('#9aa0a6', 13, 28, 6, 2); r(skin, 12, 26, 8, 3); } return tex(c); }
  r(p.pants || '#3a4a6a', 11, 30, 4, 15); r(p.pants || '#3a4a6a', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16);
  r(p.shirt, 6, 16, 3, 10); r(p.shirt, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); r(p.hair || '#1e1812', 11, 3, 10, 4);
  if (p.gray) r('#c9c2b8', 11, 3, 10, 4);
  if (p.cap) { r(p.cap, 10, 2, 12, 4); r(shade(p.cap, -.2), 8, 5, 8, 1); }
  if (p.hat) { r('#e8dcb0', 7, 4, 18, 2); r('#e8dcb0', 11, 0, 10, 5); }
  if (p.vest) { r(p.vest, 9, 15, 14, 12); g.fillStyle = '#f3efe4'; g.font = 'bold 3px monospace'; g.textBaseline = 'top'; g.fillText(p.vestText || '', 10, 19); }
  if (p.candle) { r('#f3efe4', 24, 22, 2, 5); r('#ffd060', 24, 19, 2, 3); }
  if (p.flag) { r('#5a3a22', 25, 2, 1, 26); const f = U.flagCanvas(); g.drawImage(f, 0, 0, 30, 20, 26, 2, 6, 4); }
  if (p.binoculars) r('#1a1a1a', 13, 10, 6, 2);
  return tex(c);
}
const SECURITY = { shirt: '#3a4a5a', pants: '#2a3440', cap: '#2a3440', skin: '#d8aa84', binoculars: true };
const MARSHAL = { shirt: '#1a1e2a', pants: '#3a3a40', vest: '#1a1e2a', vestText: 'U.S. MARSHAL', cap: '#1a1e2a', skin: '#d8aa84' };

return {
  seed: 1999,
  stageLabel: { en: 'Vieques<br>1999–2000', es: 'Vieques<br>1999–2000' },
  briefing: {
    en: 'Vieques, 1999. Since the Navy\'s bombs killed David Sanes at the observation post, people have been camping on the bombing range itself. Start at the Monte David camp. Carry water and food to the other camps across the restricted zone without being seen by Navy security. Plant the flag at three places the Navy used as targets, and watch for live ordnance in the brush. Then keep vigil at the observation post where David died.',
    es: 'Vieques, 1999. Desde que las bombas de la Marina mataron a David Sanes en el puesto de observación, la gente está acampando en la misma zona de tiro. Empieza en el campamento Monte David. Lleva agua y comida a los otros campamentos a través de la zona restringida sin que te vea la seguridad de la Marina. Planta la bandera en tres lugares que la Marina usaba como blanco, y ojo con las bombas sin explotar en el monte. Después haz vigilia en el puesto de observación donde murió David.'
  },
  music: { intro: 'trovaIntro', play: 'trovaVigilia', win: 'cantoArresto', lose: 'lament' },
  sky: { top: '#4a8ad0', horizon: '#e8e0c8', ridges: [['#6a7a5a', 120, 6, 2]] },
  fog: { color: '#e0e4dc', near: 14, far: 44 },
  noWeapon: true, stealth: true,
  loadSpots: [SUPPLY], loadMax: 3, loadRadius: 1.6,
  placeSpots: CAMPS, placeLabel: { en: 'Drop off supplies', es: 'Entrega los suministros' }, placeRadius: 1.6,
  piles: FLAGS, pilePresses: 6,
  hazards: [[14.5, 14.5], [24.5, 9.5], [27.5, 18.5], [33.5, 14.5], [22.5, 22.5], [36.5, 24.5], [17.5, 26.5]].map(([x, z]) => ({ x, z, r: .9, dps: 18 })),
  hazardTex: ['uxo0', 'uxo1'],
  hazardMsg: { en: 'Live ordnance! Unexploded bombs in the brush. Back away.', es: '¡Bomba sin explotar en el monte! Aléjate.' },
  action: {
    cooldown: .3,
    label: api => api.objective === 'flags' ? { en: 'Plant the flag', es: 'Planta la bandera' } : api.objective === 'vigil' ? { en: 'Keep vigil', es: 'Haz vigilia' } : api.objective === 'arrest' ? { en: 'Sing', es: 'Canta' } : { en: 'Wave', es: 'Saluda' }
  },

  intro: {
    name: { en: 'DAVID SANES', es: 'DAVID SANES' },
    alt: { en: 'A white cross on a dry hilltop above the sea, a ruined observation post behind it', es: 'Una cruz blanca en una loma seca sobre el mar, un puesto de observación en ruinas detrás' },
    lines: [
      { en: 'April 19, 1999. Two 500-pound bombs from Navy jets miss their target on the Vieques range.', es: '19 de abril de 1999. Dos bombas de 500 libras de aviones de la Marina fallan su blanco en la zona de tiro de Vieques.' },
      { en: 'They kill David Sanes Rodríguez, a Viequense security guard, at his observation post.', es: 'Matan a David Sanes Rodríguez, guardia de seguridad viequense, en su puesto de observación.' },
      { en: 'Within days, the people of Vieques walk onto the bombing range, and stay.', es: 'En días, el pueblo de Vieques entra a la zona de tiro, y se queda.' }
    ],
    lum(x, y) {
      let v = .7 - y / 300;
      if (y > 70) v = .45 + (y - 70) * .003;
      for (let x2 = 0; x2 < 120; x2++) { const h = 64 - 10 * Math.sin(x2 / 30 + 1.4); if (x === x2 && y > h && y < 80) v = .5 - (y - h) * .004; }
      if (x > 74 && x < 96 && y > 38 && y < 64) v = .62;
      if (x > 78 && x < 92 && y > 44 && y < 50) v = .2;
      if ((Math.abs(x - 50) < 2 && y > 40 && y < 74) || (Math.abs(y - 50) < 2 && x > 42 && x < 58)) v = .97;
      return v;
    }
  },

  // Legend: g brush, d dirt road, s sand, k camp ground, o the OP hilltop, w sea, F the Navy fence, B a camp's tarps,
  // O the observation post, X edge
  map: {
    W: 48, H: 40, fill: 'g', solid: 'FBOX', block: 'w', hidden: 'X',
    heights: { F: 1.2, B: .9, O: 1.8 },
    layout(G) {
      const { grid } = G;
      G.rect(1, 2, 46, 2, 'F'); grid[2][8] = 'g'; grid[2][9] = 'g';
      G.rect(8, 1, 9, 1, 'd');
      G.rect(8, 3, 9, 30, 'd'); G.rect(8, 15, 44, 16, 'd'); G.rect(10, 26, 40, 27, 'd'); G.rect(31, 3, 32, 15, 'd');
      G.rect(3, 17, 11, 23, 'k'); G.rect(3, 6, 11, 10, 'k'); G.rect(4, 7, 5, 7, 'B'); G.rect(4, 18, 5, 19, 'B'); G.rect(3, 22, 4, 22, 'B');
      G.rect(39, 17, 44, 22, 'o'); G.rect(43, 18, 44, 19, 'O');
      G.rect(1, 30, 46, 34, 's'); G.rect(1, 35, 46, 38, 'w'); G.rect(21, 29, 28, 33, 'k'); G.rect(34, 31, 40, 34, 'k');
      G.rect(22, 30, 23, 30, 'B'); G.rect(36, 32, 37, 32, 'B');
      G.border('X');
    },
    wallKey(x, y, di, G) { const ch = G.grid[y][x]; if (ch === 'F') return 'F_' + (x === 7 || x === 10 ? 1 : 0); if (ch === 'B') return 'B_' + ((x + y) % 3); return ch + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'g') { r('#8a8a5a', px, py, T, T); for (let i = 0; i < 6; i++) r(['#6a7a42', '#9a8a5a', '#5a6a3a'][i % 3], px + rnd() * 13, py + rnd() * 13, 3, 2); }
      else if (ch === 'd') { r('#b89a6a', px, py, T, T); speckle(g, T, T, '#b89a6a', 10, .15, px, py); }
      else if (ch === 's') { r('#e8d8a8', px, py, T, T); speckle(g, T, T, '#e8d8a8', 10, .1, px, py); }
      else if (ch === 'k') { r('#a89a72', px, py, T, T); speckle(g, T, T, '#a89a72', 8, .12, px, py); }
      else if (ch === 'o') { r('#9a8a62', px, py, T, T); for (let i = 0; i < 3; i++) r('#4a3a2a', px + rnd() * 12, py + rnd() * 12, 3, 3); }
      else if (ch === 'w') { r('#2a8ab0', px, py, T, T); for (let i = 0; i < 3; i++) r('#6ab8d8', px + rnd() * 12, py + rnd() * 14, 5, 1); }
      else r('#8a8a5a', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    T.F_0 = fenceTex(false); T.F_1 = fenceTex(true); T.O_0 = opTex(); T.X_0 = brushTex();
    // the camps' tarps: blue, green, orange, strung over poles
    ['#2f5fb8', '#3a7a3a', '#e0733c'].forEach((col, i) => { const c = cv(32, 24), g = c.getContext('2d'), r = R(g); r(col, 0, 0, 32, 18); r(shade(col, -.2), 0, 0, 32, 3); r('#5a4430', 2, 0, 2, 24); r('#5a4430', 28, 0, 2, 24); r('#2a2420', 6, 18, 20, 6); T['B_' + i] = tex(c); });
    // unexploded ordnance: a rusted casing half in the dirt, a red warning flag on a stake
    for (let k = 0; k < 2; k++) { const c = cv(24, 24), g = c.getContext('2d'), r = R(g); g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(12, 18, 8, 3.5, -.2, 0, 7); g.fill(); r('#5a3a22', 15, 15, 4, 3); r('#5a4430', 4, 4, 1, 16); r('#c8302a', 5, 4 + k, 6, 4); T['uxo' + k] = tex(c); }
    // craters, rusted tank hulks used as targets, sea grape, the white cross, flowers
    { const c = cv(32, 12), g = c.getContext('2d'); g.fillStyle = '#5a4a32'; g.beginPath(); g.ellipse(16, 8, 15, 4, 0, 0, 7); g.fill(); g.fillStyle = '#3a2e20'; g.beginPath(); g.ellipse(16, 8, 10, 2.5, 0, 0, 7); g.fill(); T.crater = tex(c); }
    { const c = cv(40, 24), g = c.getContext('2d'), r = R(g); r('#6a4a32', 2, 10, 36, 10); r('#7a5a3a', 10, 4, 18, 8); r('#5a3a22', 26, 6, 12, 2); for (let i = 0; i < 20; i++) r('#4a2e1a', 2 + rnd() * 36, 6 + rnd() * 14, 2, 2); r('#3a2a1a', 2, 18, 36, 4); T.tank = tex(c); }
    { const c = cv(24, 20), g = c.getContext('2d'); for (let i = 0; i < 18; i++) { g.fillStyle = ['#3a7a3a', '#4a8a42', '#2f6a2f'][i % 3]; g.beginPath(); g.arc(12 + (rnd() - .5) * 18, 10 + (rnd() - .5) * 12, 3 + rnd() * 2, 0, 7); g.fill(); } T.uva = tex(c); }
    { const c = cv(16, 24), g = c.getContext('2d'), r = R(g); r('#f3efe4', 7, 2, 2, 22); r('#f3efe4', 3, 7, 10, 2); T.cross = tex(c); }
    { const c = cv(16, 8), g = c.getContext('2d'), r = R(g); [['#e0733c', 2], ['#f0c040', 6], ['#c8302a', 10]].forEach(([col, x]) => { r('#3a7a3a', x + 1, 4, 1, 4); r(col, x, 2, 3, 3); }); T.flowers = tex(c); }
    // a planted flag, and a hand-painted sign
    { const c = cv(64, 96), g = c.getContext('2d'), r = R(g); r('#5a3a22', 4, 0, 3, 96); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 7, 3, 51, 34); r('#f3efe4', 8, 50, 52, 26); r('#1a1a1a', 8, 50, 52, 1); g.fillStyle = '#1a1a1a'; g.font = 'bold 11px monospace'; g.textBaseline = 'top'; let tw = g.measureText('PAZ PARA').width; g.fillText('PAZ PARA', 34 - tw / 2, 52); tw = g.measureText('VIEQUES').width; g.fillText('VIEQUES', 34 - tw / 2, 63); r('#5a3a22', 32, 76, 4, 20); T.planted = tex(c); }
    const looks = [{ shirt: '#f3efe4', candle: true }, { shirt: '#e0733c', candle: true, hat: true }, { shirt: '#3d9ad6', flag: true }, { shirt: '#c8a0d8', candle: true, gray: true }, { shirt: '#2f6f5a', candle: true, skin: '#8a5a39' }, { shirt: '#e8c24a', flag: true, skin: '#c48a5e' }];
    looks.forEach((p, i) => { T['vigil' + i] = personTex(p); T['sit' + i] = personTex(Object.assign({ sitting: true, cuffs: i % 2 === 0 }, p)); });
    T.marshal = personTex(MARSHAL);
    return T;
  },
  decor: [
    ...[[18, 11], [21, 13.6], [29, 21], [32, 23.6], [34, 7], [37, 10], [24, 18], [26, 12], [14, 22], [38, 26]].map(([x, z]) => ({ tex: 'crater', x, z, w: 1.8, h: .6 })),
    ...[[22, 20], [34, 19], [28, 10], [16, 18]].map(([x, z]) => ({ tex: 'tank', x, z, w: 2.2, h: 1.3 })),
    ...[[2, 29], [12, 29.4], [20, 29], [30, 29.2], [42, 29], [45, 24], [13, 4], [40, 5]].map(([x, z]) => ({ tex: 'uva', x, z, w: 1.4, h: 1.1 })),
    { tex: 'cross', x: 41.6, z: 20.8, w: .5, h: .8 }, { tex: 'flowers', x: 41.6, z: 21.2, w: .6, h: .3 }
  ],

  setup(api) {
    const { P3 } = api;
    // the camps: flags on poles, a cooking fire
    [[7, 18], [7.5, 8], [24.5, 30.6], [37, 31.6]].forEach(([x, z]) => { P3.box({ x, z, w: .06, h: 2.4, d: .06, color: '#c8c2b8' }); const s = api.makeSprite(api.wallTex('planted'), .9, 1.3, x + .2, z, 1.2); });
    P3.box({ x: 6.2, z: 21, w: .6, h: .1, d: .6, color: '#3a2a1c' });
    FLAGS.forEach(f => { flagSprites[f.id] = api.makeSprite(api.wallTex('planted'), .9, 1.3, f.x, f.z); flagSprites[f.id].visible = false; });
  },
  reset(api) {
    arrestOn = false; said.clear(); Object.values(flagSprites).forEach(s => { s.visible = false; });
    vigil.forEach(s => { s.visible = false; }); agents.forEach(s => { s.visible = false; });
  },
  onLoad(l, api, left) { api.say({ en: 'Jugs of water, rice, canned beans, batteries for the radio.', es: 'Galones de agua, arroz, habichuelas en lata, baterías pa\'l radio.' }); },
  onPlace(c, api) {
    const said = { justicia: { en: '"¡Gracias, compay! Tell Monte David we\'re holding at the gate."', es: '"¡Gracias, compay! Dile a Monte David que aquí aguantamos frente al portón."' },
      allende: { en: '"Water! Bendito. The sun out here doesn\'t forgive."', es: '"¡Agua! Bendito. Aquí el sol no perdona."' },
      yayi: { en: 'A boat from the cay takes the supplies across: "¡Pa\'lante!"', es: 'Una yola del cayo se lleva los suministros: "¡Pa\'lante!"' } };
    api.say(said[c.id]);
  },
  onSwept(f, api) { flagSprites[f.id].visible = true; api.say({ en: 'The flag stands on the target.', es: 'La bandera queda plantada en el blanco.' }); },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#b07b52', o = api.objective;
    if (o === 'vigil' || o === 'arrest') { r('#f3efe4', 46 + ox, 40 + oy, 4, 14); r('#ffd060', 46 + ox, 35 + oy - (kick > .3 ? 2 : 0), 4, 5); r(skin, 42 + ox, 52 + oy, 14, 12); }
    else if (o === 'flags') { r('#5a3a22', 56 + ox, 14 + oy, 2, 50); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 58 + ox, 14 + oy - (kick > .3 ? 3 : 0), 24, 16); r(skin, 52 + ox, 54 + oy, 12, 10); }
    else if (api.carry > 0) { r('#3d9ad6', 20 + ox, 46 + oy, 16, 20); r('#e8e8f0', 22 + ox, 42 + oy, 12, 5); r('#c8a060', 58 + ox, 48 + oy, 18, 16); r(skin, 26 + ox, 60 + oy, 10, 8); r(skin, 62 + ox, 60 + oy, 10, 8); }
    else { r(skin, 26 + ox, 54 + oy, 12, 12); r(skin, 60 + ox, 54 + oy, 12, 12); }
  },
  hudRight: c => api.objective === 'supplies' ? { label: { en: 'Camps supplied', es: 'Campamentos' }, value: `${c.placed}/3` } : api.objective === 'flags' ? { label: { en: 'Flags', es: 'Banderas' }, value: `${c.swept}/3` } : { label: { en: 'Vieques', es: 'Vieques' }, value: api.objective === 'arrest' ? '4 mayo 2000' : '1999' },

  enemyTypes: { seguridad: { watch: true, draw: f => personTex(SECURITY) } },
  start: { x: 7, z: 20.4, yaw: 0, ammo: 0 },
  enemies: [
    [9, 12, 'seguridad', null, [[8.5, 11], [8.5, 25]]],
    [20, 15, 'seguridad', null, [[12, 15.5], [30, 15.5]]],
    [31, 6, 'seguridad', null, [[31.5, 4], [31.5, 14]]],
    [30, 26, 'seguridad', null, [[14, 26.5], [38, 26.5]]],
    [38, 16, 'seguridad', null, [[34, 15.5], [44, 15.5]]]
  ],
  pickups: [],

  npcs: [
    { id: 'taso', x: 9.4, z: 18.4, name: 'Carlos "Taso" Zenón', draw: () => personTex({ shirt: '#e8e0d0', pants: '#5a4a3a', gray: true, hat: true, skin: '#8a5a39' }),
      lines: [
        { en: 'In \'79 we stopped their landings with our yolas. Now they killed one of our own. So we come onto their land and we stay.', es: 'En el 79 les paramos los desembarcos con las yolas. Ahora mataron a uno de los nuestros. Así que entramos a su tierra y nos quedamos.' },
        { en: 'The other camps need water. Carry it, and don\'t let security see you.', es: 'Los otros campamentos necesitan agua. Llévala, y que no te vea la seguridad.' }
      ],
      card: {
        title: { en: 'The camps', es: 'Los campamentos' },
        text: {
          en: 'After David Sanes was killed on April 19, 1999, people entered the restricted zone and set up civil disobedience camps on the bombing range. Carlos "Taso" Zenón, president of the Vieques Fishermen\'s Association, founded the Monte David camp with his family. The Justice and Peace camp stood across from the gate of Camp García, and a camp on the cay La Yayí held out without interruption from May 8, 1999, to May 4, 2000. For a year, the bombing stopped.',
          es: 'Después de que mataran a David Sanes el 19 de abril de 1999, la gente entró a la zona restringida y montó campamentos de desobediencia civil en la zona de tiro. Carlos "Taso" Zenón, presidente de la Asociación de Pescadores de Vieques, fundó el campamento Monte David con su familia. El campamento Justicia y Paz estaba frente al portón del Campamento García, y un campamento en el cayo La Yayí resistió sin interrupción del 8 de mayo de 1999 al 4 de mayo de 2000. Por un año, se detuvieron los bombardeos.'
        },
        source: { en: 'Georgia Tech Vieques oral history project; Metro Puerto Rico (2013).', es: 'Proyecto de historia oral de Vieques, Georgia Tech; Metro Puerto Rico (2013).' }
      } },
    { id: 'guadalupe', x: 8.6, z: 10.4, name: 'Ismael Guadalupe', draw: () => personTex({ shirt: '#f3efe4', pants: '#3a3a40', gray: true, skin: '#c48a5e' }),
      lines: [
        { en: 'The people asked the Navy to leave from the day it came in 1938. We did civil disobedience long before this.', es: 'El pueblo le pidió a la Marina que se fuera desde que llegó en 1938. Hicimos desobediencia civil mucho antes de esto.' },
        { en: 'David\'s death was the drop that overflowed the cup.', es: 'La muerte de David fue la gota que colmó la copa.' }
      ],
      card: {
        title: { en: 'Before 1999', es: 'Antes de 1999' },
        text: {
          en: 'Ismael Guadalupe was one of the longest-standing activists in the struggle to demilitarize Vieques. The Navy took most of the island beginning in the 1940s; Viequenses protested for decades. In the 1970s, civil disobedience by the people of Culebra, Vieques, and their supporters forced the Navy out of Culebra, and in 1979 the fishermen\'s flotilla challenged the maneuvers off Vieques. When David Sanes died, Guadalupe said, it filled the cup to overflowing.',
          es: 'Ismael Guadalupe fue uno de los activistas más longevos de la lucha por desmilitarizar Vieques. La Marina se apoderó de la mayor parte de la isla desde los años 40; los viequenses protestaron por décadas. En los años 70, la desobediencia civil de culebrenses, viequenses y sus aliados sacó a la Marina de Culebra, y en 1979 la flotilla de los pescadores retó las maniobras frente a Vieques. Cuando murió David Sanes, dijo Guadalupe, se colmó la copa.'
        },
        source: { en: 'La Nación (2023); Primera Hora (2009).', es: 'La Nación (2023); Primera Hora (2009).' }
      } },
    { id: 'vecina', x: 24, z: 32.4, name: { en: 'A woman from Vieques', es: 'Una viequense' }, draw: () => personTex({ shirt: '#e0733c', pants: '#3a4a6a', skin: '#8a5a39', hat: true }),
      lines: [
        { en: 'David was from here. He worked the observation post to feed his family. A bomb fell on him from a plane that missed by miles.', es: 'David era de aquí. Trabajaba en el puesto de observación pa\' mantener a su familia. Le cayó una bomba de un avión que falló por millas.' },
        { en: 'There\'s a cross up there now. Go see it, when you can.', es: 'Ahora hay una cruz allá arriba. Ve a verla, cuando puedas.' }
      ],
      card: {
        title: { en: 'David Sanes Rodríguez', es: 'David Sanes Rodríguez' },
        text: {
          en: 'David Sanes Rodríguez was a 35-year-old Viequense working as a civilian security guard at a Navy observation post on the range. On the afternoon of April 19, 1999, two F/A-18 jets dropped two 500-pound bombs that missed their target, struck the post, and killed him; four other people were wounded. His death set off the movement that would drive the Navy from Vieques.',
          es: 'David Sanes Rodríguez era un viequense de 35 años que trabajaba como guardia de seguridad civil en un puesto de observación de la Marina en la zona de tiro. En la tarde del 19 de abril de 1999, dos aviones F/A-18 lanzaron dos bombas de 500 libras que fallaron su blanco, cayeron sobre el puesto y lo mataron; otras cuatro personas resultaron heridas. Su muerte desató el movimiento que sacaría a la Marina de Vieques.'
        },
        source: { en: 'Primera Hora (2009, 2013); Swarthmore Global Nonviolent Action Database.', es: 'Primera Hora (2009, 2013); Global Nonviolent Action Database, Swarthmore.' }
      } }
  ],

  objectives: [
    { id: 'supplies', type: 'place', count: 3, target: CAMPS[0], ring: true,
      how: { en: 'Load water and food at the glowing circle on the dock (E), then carry it to the glowing circle at each camp (E).', es: 'Carga agua y comida en el círculo que brilla en el muelle (E), y llévala al círculo que brilla en cada campamento (E).' },
      text: { en: 'Supply the camps', es: 'Abastece los campamentos' },
      sub: c => ({ en: `${c.placed}/3: Justice and Peace at the gate, Playa Allende, and the boat to La Yayí. Load up at Monte David.`, es: `${c.placed}/3: Justicia y Paz en el portón, Playa Allende, y la yola a La Yayí. Carga en Monte David.` }),
      done: { en: 'Every camp has water. Now the flags: three places on the range they used as targets.', es: 'Todos los campamentos tienen agua. Ahora las banderas: tres lugares de la zona de tiro que usaban de blanco.' } },
    { id: 'flags', type: 'sweep', count: 3, target: FLAGS[0],
      text: { en: 'Plant flags on the target land', es: 'Planta banderas en los blancos' },
      sub: c => ({ en: `${c.swept}/3. Mind the red flags: live ordnance.`, es: `${c.swept}/3. Ojo con las banderitas rojas: bombas sin explotar.` }),
      done: { en: 'Three flags on the range. Now go up to the observation post, where David died.', es: 'Tres banderas en la zona de tiro. Ahora sube al puesto de observación, donde murió David.' },
      onDone(api) { api.setStealth(false); } },
    { id: 'vigil', type: 'hold', target: OP, r: 2.2, seconds: 5, press: 12, pressSound: 'chant',
      text: { en: 'Keep vigil at the observation post', es: 'Haz vigilia en el puesto de observación' },
      sub: c => ({ en: `The camps gather: ${Math.round(c.progress * 100)}%`, es: `Los campamentos se reúnen: ${Math.round(c.progress * 100)}%` }),
      onPress(p, api) {
        if (!vigil.length) [[39.6, 18.2], [40.2, 20.8], [39.8, 22], [42.6, 22.2], [43.4, 21], [40.6, 17.4], [39.4, 19.6], [42, 17.2]]
          .forEach(([x, z], i) => { const s = api.makeSprite(api.wallTex('vigil' + (i % 6)), .7, 1.05, x, z); s.visible = false; vigil.push(s); });
        vigil.forEach((s, i) => { s.visible = i < Math.round(p * vigil.length); });
      },
      done: { en: 'Months pass. Then, before dawn on May 4, 2000: boats, helicopters, hundreds of federal agents. They have come to clear the camps. Sit down. Link arms. Sing.', es: 'Pasan los meses. Entonces, antes del amanecer del 4 de mayo de 2000: lanchas, helicópteros, cientos de agentes federales. Vienen a desalojar los campamentos. Siéntate. Agárrense del brazo. Canten.' },
      onDone(api) {
        vigil.forEach((s, i) => { s.material.map = api.wallTex('sit' + (i % 6)); s.material.needsUpdate = true; });
        if (!agents.length) [[37.6, 16], [38, 23.4], [36.6, 19.6], [38.6, 18], [37, 21.6]].forEach(([x, z]) => agents.push(api.makeSprite(api.wallTex('marshal'), .7, 1.05, x, z)));
        agents.forEach(s => { s.visible = true; }); api.playMusic('cantoArresto', true);
      } },
    { id: 'arrest', type: 'hold', target: OP, r: 2.2, seconds: 5, press: 10, pressSound: 'chant',
      text: { en: 'Link arms and sing', es: 'Agárrense del brazo y canten' },
      sub: c => ({ en: `They carry you out singing: ${Math.round(c.progress * 100)}%`, es: `Los sacan cargados, cantando: ${Math.round(c.progress * 100)}%` }),
      onPress(p, api) {
        const lines = [{ en: 'An agent kneels beside you. You keep singing.', es: 'Un agente se arrodilla a tu lado. Sigues cantando.' }, { en: 'Plastic cuffs. The woman beside you raises her hands and sings louder.', es: 'Esposas plásticas. La señora a tu lado alza las manos y canta más fuerte.' }, { en: 'They carry you to the boat. The song carries over the water.', es: 'Te cargan hasta la lancha. El canto se oye sobre el agua.' }];
        const k = Math.floor(p * 3 - .01); if (k >= 0 && k < 3 && !said.has(k)) { said.add(k); api.say(lines[k]); }
      },
      onBegin(api) { said.clear(); } }
  ],

  victory: {
    caption: { en: 'Vieques, dawn, May 4, 2000.', es: 'Vieques, amanecer, 4 de mayo de 2000.' },
    alt: { en: 'At dawn on a dry hilltop above the sea, people sit with linked arms around a white cross while federal agents stand over them', es: 'Al amanecer en una loma seca sobre el mar, la gente sentada con los brazos entrelazados alrededor de una cruz blanca mientras agentes federales los rodean' },
    title: { en: 'PAZ PARA VIEQUES', es: 'PAZ PARA VIEQUES' },
    text: {
      en: 'At dawn on May 4, 2000, federal agents removed the camps from the bombing range and arrested hundreds of people, many of them singing as they were carried away. Among them were members of Congress Luis Gutiérrez and Nydia Velázquez, their cuffed hands raised. The bombing resumed, and so did the civil disobedience: people kept crossing the fences for three more years, and about a thousand were jailed. On May 1, 2003, the Navy left Vieques. That day the gate of Camp García fell, and the land was renamed the "Zona Libre Primero de Mayo." The cleanup of the old range is still not finished.',
      es: 'Al amanecer del 4 de mayo de 2000, agentes federales desalojaron los campamentos de la zona de tiro y arrestaron a cientos de personas, muchas de ellas cantando mientras se las llevaban. Entre ellas estaban los congresistas Luis Gutiérrez y Nydia Velázquez, con las manos esposadas en alto. Los bombardeos se reanudaron, y también la desobediencia civil: la gente siguió cruzando las verjas por tres años más, y cerca de mil fueron encarcelados. El 1 de mayo de 2003, la Marina se fue de Vieques. Ese día cayó el portón del Campamento García, y la tierra se rebautizó "Zona Libre Primero de Mayo". La limpieza de la antigua zona de tiro todavía no ha terminado.'
    },
    source: { en: 'Primera Hora (2013); Metro Puerto Rico (2013); La Nación (2023); Against the Current.', es: 'Primera Hora (2013); Metro Puerto Rico (2013); La Nación (2023); Against the Current.' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(2000);
      ['#4a5a8a', '#8a7a9a', '#e0a088', '#f0c898'].forEach((c, i) => r(c, 0, i * 12, W2, 12));
      g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(30, 48, 9, Math.PI, 0); g.fill();
      r('#3a7aa8', 0, 48, W2, 18); for (let i = 0; i < 20; i++) r('#8ac0e0', U.rnd() * W2, 50 + U.rnd() * 14, 6, 1);
      for (let x = 0; x < W2; x++) { const y = 66 + 6 * Math.sin(x / 40); r('#8a7a52', x, y, 1, H2 - y); }
      // the ruined post, the white cross
      r('#a8a090', 140, 46, 26, 22); r('#2a2a2e', 146, 52, 14, 4); r('#f3efe4', 120, 50, 3, 22); r('#f3efe4', 114, 56, 15, 3);
      // people sitting, arms linked, candles; agents standing over them
      for (let i = 0; i < 14; i++) { const x = 30 + i * 9, y = 86 + (i % 2) * 3; r(['#f3efe4', '#e0733c', '#3d9ad6', '#c8a0d8', '#2f6f5a', '#e8c24a'][i % 6], x, y, 8, 9); r(['#b07b52', '#8a5a39', '#d8aa84', '#c48a5e'][i % 4], x + 2, y - 5, 4, 5); r('#3a4a6a', x - 1, y + 9, 10, 4); if (i % 3 === 0) { r('#f3efe4', x + 6, y - 4, 1, 4); r('#ffd060', x + 6, y - 6, 1, 2); } }
      [[24, 70], [80, 68], [150, 72], [176, 70]].forEach(([x, y]) => { r('#1a1e2a', x, y, 8, 16); r('#d8aa84', x + 2, y - 5, 4, 5); r('#1a1e2a', x + 1, y - 6, 6, 2); r('#1a1e2a', x, y + 16, 3, 6); r('#1a1e2a', x + 5, y + 16, 3, 6); });
    }
  },
  defeat: { title: { en: 'ESCORTED OFF', es: 'SACADO DE LA ZONA' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } },
  caught: {
    title: { en: 'ESCORTED OFF', es: 'SACADO DE LA ZONA' },
    text: { en: 'Navy security spotted you and walked you out of the zone. Wait for the patrols to pass, and keep to the brush.', es: 'La seguridad de la Marina te vio y te sacó de la zona. Espera que pasen las patrullas, y mantente en el monte.' }
  }
};
});
