/* Chapter: Young Lords, Act I. The Garbage Offensive, East Harlem, summer 1969.
   The New York Young Lords asked El Barrio what it needed most; the answer was the garbage the city would not
   collect. Refused brooms by the Sanitation Department, they took them, swept the neighborhood for three Sundays
   with residents, and when no trucks came, dragged the garbage into Third Avenue at 110th Street on July 27,
   1969, blocking one of Manhattan's main crossings. The barricades spread through August.
   No weapons. The theme is the neighborhood joining in. Street layout is a composite around Third Avenue,
   110th and 111th Streets, not a survey. */
Retro.stage('1969-young-lords', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const PILES = [[15.5, 12], [15.5, 6], [24, 9], [10, 15.5], [5, 19.5], [30, 19.5], [24, 25], [15.5, 24]].map(([x, z], i) => ({ id: 'p' + i, x, z }));
const STACKS = [[15.6, 29.6], [23.9, 29.6], [15.6, 33.9], [23.9, 33.9]].map(([x, z], i) => ({ id: 's' + i, x, z, count: 3, when: ['barricade'], label: { en: 'Pick up a can', es: 'Recoge un zafacón' } }));
const BROOMS = { id: 'brooms', x: 12.4, z: 38.6, count: 1, when: ['brooms'], label: { en: 'Take the brooms', es: 'Coge las escobas' } };
const BARRICADE = [17.4, 18.4, 19.4, 20.4, 21.4, 22.4].map((x, i) => ({ id: 'b' + i, x, z: 31.5 }));
const POLICE_TIME = 110;
let pileMeshes = {}, stackMeshes = {}, broomMeshes = [], crowd = [], queue = [], policeT = POLICE_TIME, hasBroom = false;

/* ---------- buildings ---------- */
// a five-story tenement face: brick, windows with stone lintels, a cornice, sometimes a fire escape,
// and a storefront or a stoop door at street level. Drawn tall because the wall stretches it over its height.
const BRICKS = ['#8a4a36', '#6b3a2a', '#a8784a', '#7a5040'];
const SHOPS = [['FURNITURE', '#2f4f8a'], ['BODEGA', '#c8372d'], ['BOTÁNICA', '#5a2a6a'], ['LAVANDERÍA', '#2f6f5a'], ['CUCHIFRITOS', '#c9783a'], ['DISCOS', '#1e2a40']];
function tenementTex(v) {
  const c = cv(32, 96), g = c.getContext('2d'), r = R(g), b = BRICKS[v % 4];
  r(b, 0, 0, 32, 96); speckle(g, 32, 96, b, 260, .12);
  for (let y = 2; y < 96; y += 3) r(shade(b, -.08), 0, y, 32, 1);
  r(shade(b, -.3), 0, 0, 32, 4); r(shade(b, .15), 0, 4, 32, 1);
  for (let f = 0; f < 4; f++) { const y = 8 + f * 16; [5, 19].forEach(x => { r('#d8d0c0', x - 1, y - 1, 10, 1); r('#2a2e36', x, y, 8, 11); r('#5a6a7a', x + 1, y + 1, 6, 4); r('#c9c2b0', x, y + 5, 8, 1); if ((v + f + x) % 5 === 0) r('#c8b890', x + 1, y + 6, 6, 4); }); }
  if (v % 3 !== 2) { g.fillStyle = '#1a1a1e'; for (let f = 0; f < 4; f++) { const y = 19 + f * 16; r('#1a1a1e', 3, y, 26, 1); r('#1a1a1e', 3, y + 3, 26, 1); for (let x = 3; x < 30; x += 3) r('#1a1a1e', x, y - 3, 1, 4); g.save(); g.strokeStyle = '#1a1a1e'; g.lineWidth = 1; g.beginPath(); g.moveTo(f % 2 ? 6 : 26, y + 3); g.lineTo(f % 2 ? 26 : 6, y + 16); g.stroke(); g.restore(); } }
  if (v % 2 === 0) { const [name, col] = SHOPS[(v >> 1) % SHOPS.length]; r(col, 0, 74, 32, 7); g.fillStyle = '#f3efe4'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText(name, Math.max(1, 16 - name.length * 1.5), 75); r('#3a4a5a', 2, 82, 28, 14); r('#7a8a9a', 3, 83, 26, 6); if (v % 4 === 0) for (let y = 82; y < 96; y += 2) r('#8a8e94', 2, y, 28, 1); }
  else { r(shade(b, -.2), 0, 80, 32, 16); r('#3a2a1c', 11, 80, 10, 16); r('#c9c2b0', 9, 78, 14, 2); r('#8a8478', 8, 93, 16, 3); }
  return tex(c);
}
// the housing projects behind: tall brick towers with rows of small windows
function projectsTex() {
  const c = cv(32, 192), g = c.getContext('2d'), r = R(g);
  r('#8a4e3a', 0, 0, 32, 192); speckle(g, 32, 192, '#8a4e3a', 400, .1);
  for (let y = 6; y < 186; y += 12) for (let x = 3; x < 30; x += 9) { r('#2a2e36', x, y, 6, 7); r('#5a6a7a', x + 1, y + 1, 4, 2); }
  r('#6b3a2a', 0, 0, 32, 3);
  return tex(c);
}
function depotTex(v) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#c8b48a', 0, 0, 64, 64); speckle(g, 64, 64, '#c8b48a', 300, .1); for (let y = 3; y < 64; y += 4) r('#b09c74', 0, y, 64, 1);
  if (v === 1) { r('#2f5f3a', 4, 4, 56, 9); g.fillStyle = '#f3efe4'; g.font = 'bold 6px monospace'; g.textBaseline = 'top'; g.fillText('DEPT. OF SANITATION', 5, 6); }
  r('#6b6e72', 10, 22, 44, 42); for (let y = 24; y < 64; y += 3) r('#5a5d62', 10, y, 44, 1);
  return tex(c);
}
function fenceTex() {
  const c = cv(32, 32), g = c.getContext('2d');
  g.strokeStyle = '#9aa0a6'; g.lineWidth = 1;
  for (let k = -32; k < 64; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 32, 32); g.stroke(); g.beginPath(); g.moveTo(k + 32, 0); g.lineTo(k, 32); g.stroke(); }
  R(g)('#6b6e72', 0, 0, 32, 2); R(g)('#6b6e72', 0, 0, 2, 32);
  return tex(c);
}
// the Park Avenue railroad viaduct: dark stone and steel, closing the west end of the cross streets
function viaductTex() {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#4a4640', 0, 0, 64, 64); speckle(g, 64, 64, '#4a4640', 300, .14);
  for (let y = 0; y < 64; y += 8) r('#3a3630', 0, y, 64, 1);
  r('#2a2622', 0, 0, 64, 10); r('#5a564e', 0, 10, 64, 2);
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 9, 15, 14, 22); r(skin, 11, 37, 3, 8); r(skin, 18, 37, 3, 8); }
  else { r(p.pants || '#2a3a5a', 11, 30, 4, 15); r(p.pants || '#2a3a5a', 17, 30, 4, 15); if (p.flare) { r(p.pants || '#2a3a5a', 9, 41, 6, 4); r(p.pants || '#2a3a5a', 17, 41, 6, 4); } r(p.shirt, 9, 15, 14, 16); }
  r(shade(p.shirt || p.dress, -.2), 18, 15, 5, 16);
  r(p.shirt || p.dress, 6, 16, 3, 10); r(p.shirt || p.dress, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  if (p.pockets) { r(shade(p.shirt, -.25), 10, 18, 4, 3); r(shade(p.shirt, -.25), 18, 18, 4, 3); }
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  if (p.afro) { g.fillStyle = p.hair || '#1e1812'; g.beginPath(); g.arc(16, 6, 8, 0, 7); g.fill(); r(skin, 12, 7, 8, 8); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); }
  else { r(p.hair || '#1e1812', 11, 3, 10, 4); if (p.longHair) { r(p.hair || '#1e1812', 10, 3, 2, 13); r(p.hair || '#1e1812', 20, 3, 2, 13); } }
  if (p.beret) { r(p.beret, 10, 1, 13, 4); r(p.beret, 9, 3, 5, 2); r('#d9c46a', 19, 2, 2, 2); }
  if (p.cap) { r(p.cap, 10, 2, 12, 4); r(shade(p.cap, -.3), 9, 5, 9, 1); if (p.badge) r('#d9c46a', 15, 3, 2, 2); }
  if (p.mustache) r('#2a1d14', 14, 12, 4, 1);
  if (p.glasses) { r('#1a1a1a', 12, 8, 3, 2); r('#1a1a1a', 17, 8, 3, 2); }
  if (p.broom) { r('#c9a46a', 25, 4, 2, 36); r('#c9a44a', 22, 38, 8, 8); }
  if (p.badge && !p.cap) r('#d9c46a', 19, 18, 2, 2);
  return tex(c);
}
const LORD = { shirt: '#5a5a3a', pockets: true, pants: '#2a2a2a', beret: '#5a2a6a' };

return {
  seed: 1969,
  stageLabel: { en: 'El Barrio<br>1969', es: 'El Barrio<br>1969' },
  briefing: {
    en: 'Summer 1969, East Harlem. Garbage is piling up in El Barrio, and the city isn\'t picking it up. Go to the sanitation depot and ask for brooms. If they say no, take them, without letting the workers in the yard see you. Sweep the blocks around Third Avenue, and ask the neighbors on the stoops to help: every person who joins makes the work go faster. Then wait for the trucks. If they don\'t come, bring the garbage to the city: build a barricade across Third Avenue at 110th Street before the patrol car arrives, and hold the intersection.',
    es: 'Verano de 1969, El Barrio. La basura se amontona y la ciudad no la recoge. Ve al depósito de sanidad y pide escobas. Si te dicen que no, cógelas sin que te vean los trabajadores del patio. Barre las cuadras alrededor de la Tercera Avenida y pídeles ayuda a los vecinos en los escalones: cada persona que se une hace el trabajo más rápido. Después espera los camiones. Si no vienen, llévale la basura a la ciudad: levanta una barricada en la Tercera Avenida con la 110 antes de que llegue la patrulla, y mantén la intersección.'
  },
  music: { intro: 'boogalooIntro', play: 'boogalooCalle', win: 'boogalooFiesta', lose: 'lament' },
  sky: { top: '#a8b8c8', horizon: '#e0dcd0', ridges: [],
    // hazy towers of Manhattan far off over the rooftops
    paint(g) { for (let x = 0; x < 1024; x += 6) { const h = 6 + ((x * 31) % 17) + (((x / 128) | 0) % 3 === 0 ? 10 : 0); g.fillStyle = '#b8b8b2'; g.fillRect(x, 128 - h, 6, h); g.fillStyle = '#c8c6be'; g.fillRect(x + 1, 128 - h + 2, 1, h - 2); } } },
  fog: { color: '#d8d4c8', near: 10, far: 32 },
  noWeapon: true, stealth: true,
  loadSpots: [BROOMS, ...STACKS], loadMax: 2, loadOne: true, loadRadius: 1.5,
  placeSpots: BARRICADE, placeLabel: { en: 'Drop it in the street', es: 'Tíralo en la calle' }, placeRadius: 1.0,
  piles: PILES, pileTime: 4.5, pilePresses: 9,
  action: {
    label: api => api.objective === 'barricade' ? { en: 'Throw', es: 'Tirar' } : api.objective === 'hold' ? { en: 'Chant', es: 'Corear' } : { en: 'Sweep', es: 'Barrer' },
    cooldown: .24, throw: true, throwTex: 'canThrow', throwRange: 5.5,
    tooFar: { en: 'Face the avenue and get closer to the line.', es: 'Mira hacia la avenida y acércate a la línea.' }
  },

  intro: {
    name: { en: 'THE GARBAGE OFFENSIVE', es: 'LA OFENSIVA DE LA BASURA' },
    alt: { en: 'A barricade of garbage cans across a wide avenue, tenements with fire escapes behind', es: 'Una barricada de zafacones atravesando una avenida, edificios con escaleras de incendio detrás' },
    lines: [
      { en: 'Summer 1969. El Barrio, East Harlem.', es: 'Verano de 1969. El Barrio, East Harlem.' },
      { en: 'The New York Young Lords ask their neighbors what El Barrio needs most. The answer is the garbage. The city collects it downtown, not here.', es: 'Los Young Lords de Nueva York les preguntan a sus vecinos qué es lo que más necesita El Barrio. La respuesta es la basura. La ciudad la recoge en otros barrios, aquí no.' },
      { en: 'They decide to clean it up themselves, and then to make the city look at what it left behind.', es: 'Deciden limpiarla ellos mismos, y después obligar a la ciudad a mirar lo que dejó atrás.' }
    ],
    // garbage cans tipped across an avenue, tenements on both sides
    lum(x, y) {
      let v = .8 - y / 400;
      if (x < 30 || x > 90) v = .3 + ((Math.floor(y / 10) + Math.floor(x / 8)) % 2) * .08;
      if ((x < 30 || x > 90) && y % 10 < 2) v = .15;
      if (y > 80) v = .42;
      for (let k = 0; k < 7; k++) { const cx = 20 + k * 13, cy = 86 + (k % 2) * 3; if (Math.abs(x - cx) < 5 && Math.abs(y - cy) < 4) v = .7 - (x - cx + 5) * .03; }
      if (y > 92 && y < 96 && (x * 7) % 11 < 4) v = .85;
      return v;
    }
  },

  // Legend: a asphalt, s sidewalk, T tenement, J housing projects, G sanitation garage, F depot fence,
  // c depot yard, V Park Avenue viaduct, X edge
  map: {
    W: 40, H: 44, fill: 'T', solid: 'TJGFVX', hidden: 'X',
    heights: { T: 3.0, J: 6.2, G: 1.8, F: 1.1, V: 2.4 },
    layout(G) {
      const { grid } = G;
      G.rect(15, 0, 24, 43, 's'); G.rect(17, 0, 22, 43, 'a');
      [[15, 20], [29, 34]].forEach(([y0, y1]) => { G.rect(1, y0, 38, y1, 's'); G.rect(1, y0 + 2, 38, y1 - 2, 'a'); });
      G.rect(17, 0, 22, 43, 'a');
      G.rect(26, 1, 37, 9, 'J');
      G.rect(1, 36, 13, 40, 'c'); G.rect(1, 35, 14, 35, 'F'); G.rect(14, 35, 14, 40, 'F'); G.rect(6, 35, 8, 35, 'c'); G.rect(1, 41, 14, 42, 'G');
      G.border('X');
      for (let y = 15; y <= 20; y++) { grid[y][0] = 'V'; grid[y][39] = 'T'; }
      for (let y = 29; y <= 34; y++) { grid[y][0] = 'V'; grid[y][39] = 'T'; }
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x], h = ((x * 73856093) ^ (y * 19349663) ^ (di * 83492791)) >>> 0;
      if (ch === 'T') return 'T_' + (h % 8);
      if (ch === 'G') return 'G_' + (di === 0 && x >= 5 && x <= 9 ? 1 : 0);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'a') {
        r('#4a4a4c', px, py, T, T); speckle(g, T, T, '#4a4a4c', 14, .15, px, py);
        const tx = px / T, ty = py / T;
        if ((tx === 19 || tx === 20) && (tx === 19 ? true : false) && ty % 2 === 0) r('#e8e4d8', px + T - 1, py + 2, 1, T - 4);
        if (rnd() < .35) r(['#e8e0d0', '#c9b88a', '#8a7a6a'][rnd() * 3 | 0], px + rnd() * 12, py + rnd() * 12, 3, 2);
      } else if (ch === 's') { r('#b8b4ac', px, py, T, T); r('#a4a098', px, py, T, 1); r('#a4a098', px, py, 1, T); if (rnd() < .3) r('#e8e0d0', px + rnd() * 12, py + rnd() * 12, 2, 2); }
      else if (ch === 'c') { r('#9a968e', px, py, T, T); speckle(g, T, T, '#9a968e', 12, .2, px, py); if (rnd() < .2) r('#5a5650', px + rnd() * 10, py + rnd() * 10, 5, 3); }
      else r('#3a3a3c', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    for (let v = 0; v < 8; v++) T['T_' + v] = tenementTex(v);
    T.J_0 = projectsTex(); T.G_0 = depotTex(0); T.G_1 = depotTex(1); T.F_0 = fenceTex(); T.V_0 = viaductTex(); T.X_0 = T.V_0;
    { const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#5a4430', 15, 22, 3, 26);
      for (let i = 0; i < 70; i++) { g.fillStyle = ['#3d6a2a', '#4f7f35', '#2f5a24'][i % 3]; g.beginPath(); g.arc(16 + (rnd() - .5) * 24, 14 + (rnd() - .5) * 18, 2 + rnd() * 3, 0, 7); g.fill(); } T.tree = tex(c); }
    const crowdLooks = [{ shirt: '#f3efe4' }, { shirt: '#c8372d', afro: true }, { dress: '#3d9ad6', longHair: true, skin: '#c9926a' }, { shirt: '#e8c24a', skin: '#8a5a39' },
      { shirt: '#2f6f5a', mustache: true }, { dress: '#e0733c', longHair: true }, { ...LORD }, { shirt: '#f3efe4', glasses: true, skin: '#d8b08a' }];
    crowdLooks.forEach((p, i) => { T['crowd' + i] = personTex(p); });
    T.patrol = personTex({ shirt: '#2a3a5a', pants: '#1e2a40', cap: '#1e2a40', badge: true });
    { const c = cv(16, 16), g = c.getContext('2d'), r = R(g); r('#8a8e94', 2, 3, 12, 12); for (let k = 3; k < 14; k += 3) r('#6b6e72', k, 3, 1, 12); r('#a8acb2', 1, 1, 14, 3); r('#1e1e22', 4, 0, 6, 2); T.canThrow = tex(c); }
    return T;
  },
  decor: [
    ...[[16.6, 3.5], [16.6, 9.5], [23.4, 4.5], [23.4, 26.5], [16.6, 26.5], [8.5, 16.4], [30.5, 19.6], [33.5, 33.6]].map(([x, z]) => ({ tex: 'tree', x, z, w: 1.5, h: 2.6 })),
    ...[[13.5, 15.6], [25.8, 12.0], [26.5, 19.8], [14.2, 20.0], [25.6, 27.0], [3.5, 15.7]].map(([x, z], i) => ({ tex: 'crowd' + (i % 8), x, z, w: .7, h: 1.05 }))
  ],

  setup(api) {
    const { P3 } = api;
    // traffic lights on the corners of Third Avenue, cobra-head streetlights, a ONE WAY sign
    [[16.3, 14.8], [23.7, 14.8], [16.3, 20.2], [23.7, 20.2], [16.3, 28.8], [23.7, 28.8], [16.3, 34.2], [23.7, 34.2]].forEach(([x, z]) => {
      P3.box({ x, z, w: .07, h: 1.9, d: .07, color: '#4a5a3a' }); P3.box({ x, z, y: 1.5, w: .16, h: .42, d: .14, color: '#3a4a2a' });
      [1.82, 1.68, 1.54].forEach((y, i) => P3.box({ x, z: z + .072, y, w: .07, h: .07, d: .01, color: ['#c8372d', '#e3b23c', '#4ab45a'][i] }));
    });
    [[16.4, 7], [23.6, 12], [16.4, 24], [23.6, 38]].forEach(([x, z]) => { P3.box({ x, z, w: .06, h: 2.4, d: .06, color: '#6b6e72' }); P3.box({ x: x < 20 ? x + .4 : x - .4, z, y: 2.36, w: .8, h: .05, d: .05, color: '#6b6e72' }); P3.box({ x: x < 20 ? x + .8 : x - .8, z, y: 2.3, w: .26, h: .07, d: .14, color: '#5a5d62' }); });
    P3.box({ x: 16.35, z: 20.2, y: 1.15, w: .02, h: .12, d: .48, color: '#f3efe4' }); P3.box({ x: 16.34, z: 20.2, y: 1.15, w: .02, h: .07, d: .36, color: '#1a1a1a' });
    // parked 1960s cars along the curbs
    const car = (x, z, c, along) => { const [w, d] = along ? [.75, 1.7] : [1.7, .75]; P3.box({ x, z, y: .08, w, h: .32, d, color: c }); P3.box({ x, z, y: .4, w: along ? .68 : 1.0, h: .22, d: along ? 1.0 : .68, color: shade(c, -.15) }); P3.box({ x, z, y: .43, w: along ? .7 : .92, h: .14, d: along ? .92 : .7, color: '#6a7a8a' }); };
    [[17.5, 5, '#8a9aa8'], [17.5, 10.5, '#5a3a2a'], [22.5, 7.5, '#e8e0d0'], [22.5, 25, '#3a5a8a'], [17.5, 37.5, '#c9b88a'], [22.5, 41, '#6b2a2a'], [17.5, 23, '#2f4f3a']].forEach(([x, z, c]) => car(x, z, c, true));
    [[6, 17.5, '#e8e0d0'], [28, 18.5, '#8a9aa8'], [34, 30.5, '#5a3a2a'], [10, 33.5, '#3a5a8a']].forEach(([x, z, c]) => car(x, z, c, false));
    // the sanitation depot: two white trucks in the yard, and the broom rack
    [[4, 38.5], [8.5, 39.2]].forEach(([x, z]) => { P3.box({ x, z, y: .15, w: 2.4, h: .9, d: .9, color: '#e8e8e4' }); P3.box({ x: x + 1.5, z, y: .15, w: .7, h: .75, d: .85, color: '#e8e8e4' }); P3.box({ x: x + 1.62, z, y: .55, w: .45, h: .25, d: .86, color: '#5a6a7a' });
      [-.8, .8, 1.5].forEach(dx => [-.45, .45].forEach(dz => P3.cyl({ x: x + dx, z: z + dz, y: .15, r: .16, h: .08, color: '#1a1a1a', seg: 10, rotX: Math.PI / 2 }))); });
    P3.box({ x: 12.4, z: 38.95, w: 1.0, h: .08, d: .12, y: .9, color: '#6b6e72' });
    for (let k = 0; k < 5; k++) { const bx = 12.0 + k * .2; broomMeshes.push(P3.box({ x: bx, z: 38.9, y: .1, w: .04, h: 1.05, d: .04, color: '#c9a46a' }), P3.box({ x: bx, z: 38.9, y: .02, w: .14, h: .22, d: .06, color: '#a8843a' })); }
    // garbage on the sidewalks: bags, boxes, an overturned can
    const bag = (x, z, s = 1) => P3.ball({ x, z, y: .12 * s, r: .16 * s, color: '#1e1e22' });
    const box = (x, z) => P3.box({ x, z, w: .28, h: .18, d: .22, color: '#a8885a' });
    const can = (x, z, lying) => P3.cyl({ x, z, y: lying ? .15 : 0, r: .17, h: .42, color: '#8a8e94', seg: 10, rotZ: lying ? Math.PI / 2 : 0 });
    PILES.forEach(p => { pileMeshes[p.id] = [bag(p.x - .2, p.z, 1.1), bag(p.x + .25, p.z + .15), box(p.x, p.z - .25), can(p.x + .1, p.z + .35, true), box(p.x - .35, p.z + .3), bag(p.x + .3, p.z - .3, .8)]; });
    STACKS.forEach(p => { stackMeshes[p.id] = [can(p.x - .2, p.z), can(p.x + .2, p.z), bag(p.x, p.z + .3), bag(p.x - .25, p.z - .3, .9), can(p.x + .1, p.z - .25)]; stackMeshes[p.id].forEach(m => { m.visible = false; }); });
    // waiting behind the barricade later: the patrol car and the stalled traffic, the crowd on the corners
    queue = [P3.box({ x: 19, z: 26, y: .08, w: .8, h: .34, d: 1.7, color: '#2a3a2a' }), P3.box({ x: 19, z: 26, y: .42, w: .72, h: .2, d: 1.0, color: '#e8e8e4' }), P3.box({ x: 19, z: 26.3, y: .64, w: .3, h: .07, d: .12, color: '#c8372d' }),
             P3.box({ x: 21, z: 25, y: .08, w: .78, h: .32, d: 1.7, color: '#c9b88a' }), P3.box({ x: 21, z: 22.5, y: .08, w: .78, h: .32, d: 1.7, color: '#5a6a8a' }), P3.box({ x: 18.6, z: 22, y: .08, w: .78, h: .32, d: 1.7, color: '#8a3a2a' })];
    queue.forEach(m => { m.visible = false; });
  },
  reset(api) {
    policeT = POLICE_TIME; hasBroom = false;
    Object.values(pileMeshes).forEach(ms => ms.forEach(m => { m.visible = true; }));
    Object.values(stackMeshes).forEach(ms => ms.forEach(m => { m.visible = false; }));
    broomMeshes.forEach(m => { m.visible = true; }); queue.forEach(m => { m.visible = false; });
    crowd.forEach(s => { s.visible = false; });
  },
  onSwept(p, api) { pileMeshes[p.id].forEach(m => { m.visible = false; }); },
  onLoad(l, api, left) {
    if (l.id === 'brooms') { broomMeshes.forEach(m => { m.visible = false; }); hasBroom = true; return; }
    const ms = stackMeshes[l.id]; if (ms) { if (left <= 0) ms.forEach(m => { m.visible = false; }); else if (ms[left + 1]) ms[left + 1].visible = false; }
  },
  onPlace(p, api) {
    const { P3 } = api;
    P3.cyl({ x: p.x, z: p.z, y: .17, r: .19, h: .46, color: '#8a8e94', seg: 10, rotZ: Math.PI / 2 + (rnd() - .5) * .4 });
    P3.ball({ x: p.x + .3, z: p.z + .25, y: .14, r: .18, color: '#1e1e22' }); P3.box({ x: p.x - .3, z: p.z - .2, w: .3, h: .2, d: .25, color: '#a8885a' });
    P3.box({ x: p.x, z: p.z + .35, w: .5, h: .03, d: .3, color: '#e8e0d0' });
  },
  onTick(dt, api) {
    if (api.objective === 'barricade') { policeT -= dt; if (policeT <= 0) api.fail('police'); }
  },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = (by | 0) - (kick * 14 | 0), n = api.carry;
    if (api.objective === 'hold') {
      // a raised fist, punching up with each chant
      const fy = 30 - (kick * 16 | 0); r('#5a5a3a', 58 + ox, fy + 14, 16, 40); r('#b07b52', 56 + ox, fy, 20, 16); r('#8a5a39', 56 + ox, fy + 5, 20, 1); r('#8a5a39', 56 + ox, fy + 10, 20, 1);
      return;
    }
    if (n > 0 && api.objective === 'barricade') {
      // a dented garbage can held in both arms (two if you've got two); it swings up as you throw
      for (let i = 0; i < n; i++) { const x = 34 + i * 22 + ox, y = 40 - i * 6 + oy; r('#8a8e94', x, y, 22, 26); for (let k = 2; k < 22; k += 5) r('#6b6e72', x + k, y, 1, 26); r('#a8acb2', x - 2, y - 3, 26, 4); r('#1e1e22', x + 4, y - 6, 12, 4); }
      r('#b07b52', 28 + ox, 58 + oy, 10, 8); r('#b07b52', 66 + ox, 58 + oy, 10, 8);
    } else if (hasBroom) {
      // the sanitation broom, angled down to the pavement
      g.save(); g.translate(64 + ox, 44 + oy + (kick * 14 | 0)); g.rotate(-.5 + kick * 1.1); r('#c9a46a', -2, -40, 4, 60); r('#5a4430', -14, 18, 28, 4); for (let k = -13; k < 14; k += 2) r('#a8843a', k, 22, 1, 10); g.restore();
      r('#b07b52', 52 + ox, 52 + oy, 10, 9); r('#b07b52', 70 + ox, 40 + oy, 10, 9);
    } else { r('#b07b52', 40 + ox, 60 + oy, 10, 8); r('#b07b52', 70 + ox, 60 + oy, 10, 8); }
  },
  hudRight: c => api.objective === 'sweep' ? { label: { en: 'Neighbors', es: 'Vecinos' }, value: `${c.helpers}` } : api.objective === 'barricade' ? { label: { en: 'Patrol car', es: 'Patrulla' }, value: `${Math.max(0, Math.ceil(policeT))}s` } : { label: { en: 'Swept', es: 'Barrido' }, value: `${c.swept}/8` },

  enemyTypes: { worker: { watch: true, draw: f => personTex({ shirt: '#5a6a4a', pants: '#3a4a3a', cap: '#4a5a3a', badge: true }) } },
  start: { x: 19.5, z: 8, yaw: Math.PI, ammo: 0 },
  enemies: [[3, 37, 'worker', null, [[3, 37.6], [11, 37.6]]]],
  pickups: [],

  rescue: [
    { id: 'madre', x: 12.5, z: 15.4, name: { en: 'Mother on the stoop', es: 'Madre en los escalones' }, draw: () => personTex({ dress: '#c8372d', longHair: true, skin: '#c9926a' }),
      joinLine: { en: 'Three weeks that garbage has been sitting there. My kids play next to it. Give me a broom.', es: 'Tres semanas lleva esa basura ahí. Mis nenes juegan al lado. Dame una escoba.' } },
    { id: 'viejo', x: 24.4, z: 13, name: { en: 'Don Pedro', es: 'Don Pedro' }, draw: () => personTex({ shirt: '#e8dcc0', pants: '#5a4a3a', hair: '#d9d2c4', mustache: true, skin: '#9c6a45' }),
      joinLine: { en: 'Downtown the trucks come every day. Here, when they feel like it. I\'m old, but I can sweep.', es: 'Allá abajo los camiones pasan todos los días. Aquí, cuando les da la gana. Estoy viejo, pero puedo barrer.' } },
    { id: 'joven', x: 2.5, z: 19.8, name: { en: 'Teenager', es: 'Muchacho' }, draw: () => personTex({ shirt: '#e8c24a', afro: true, pants: '#3a4a6a', flare: true }),
      joinLine: { en: 'The Young Lords? Right on. Where do you want me?', es: '¿Los Young Lords? ¡Ahí mismo! ¿Dónde me pongo?' } },
    { id: 'nena', x: 30.5, z: 15.4, name: { en: 'Girl from the block', es: 'Nena del bloque' }, draw: () => personTex({ dress: '#3d9ad6', longHair: true, skin: '#b07b52' }),
      joinLine: { en: 'My abuela said I could help if I stay with you.', es: 'Mi abuela dijo que puedo ayudar si me quedo contigo.' } }
  ],

  npcs: [
    { id: 'felipe', x: 21.2, z: 3.2, name: 'Felipe Luciano',
      draw: () => personTex({ ...LORD, shirt: '#3a3a2a', afro: true, mustache: true }),
      lines: [
        { en: 'We went door to door and asked the people what they needed most. I thought they would say housing. They said la basura. The garbage.', es: 'Fuimos puerta por puerta preguntándole a la gente qué era lo que más necesitaba. Yo pensé que iban a decir vivienda. Dijeron la basura.' },
        { en: 'So we went to Sanitation for brooms and bags, to clean it ourselves. They said no.', es: 'Así que fuimos a Sanidad a pedir escobas y bolsas, para limpiarla nosotros mismos. Nos dijeron que no.' },
        { en: 'The depot is down Third, past 110th. Go ask. And if they won\'t give, we take.', es: 'El depósito está bajando por la Tercera, pasando la 110. Ve y pide. Y si no dan, cogemos.' }
      ],
      card: {
        title: { en: 'The Young Lords', es: 'Los Young Lords' },
        text: {
          en: 'The New York Young Lords formed in 1969, young Puerto Ricans inspired by the Young Lords of Chicago and the Black Panther Party. Their 13-Point Program opened with self-determination for Puerto Ricans, on the island and in the United States, and called for community control of the institutions that served them and an end to racism. Before making demands, they asked their neighbors what El Barrio needed. Their first campaign answered: the garbage.',
          es: 'Los Young Lords de Nueva York se formaron en 1969, jóvenes puertorriqueños inspirados por los Young Lords de Chicago y el Partido de las Panteras Negras. Su Programa de 13 Puntos comenzaba con la autodeterminación para los puertorriqueños, en la isla y en Estados Unidos, y reclamaba el control comunitario de las instituciones que les servían y el fin del racismo. Antes de exigir, les preguntaron a sus vecinos qué necesitaba El Barrio. Su primera campaña respondió: la basura.'
        },
        source: { en: 'Johanna Fernández, The Young Lords: A Radical History (2020); Young Lords Party, 13-Point Program and Platform.', es: 'Johanna Fernández, The Young Lords: A Radical History (2020); Partido Young Lords, Programa y Plataforma de 13 Puntos.' }
      } },
    { id: 'vecina', x: 15.3, z: 26.6, name: { en: 'Neighbor at the window', es: 'Vecina en la ventana' },
      draw: () => personTex({ dress: '#e0733c', longHair: true, skin: '#b07b52', glasses: true }),
      lines: [
        { en: 'On the East Side, across Fifth Avenue, they sweep the streets every morning. Here the rats are bigger than the cats.', es: 'Al otro lado de la Quinta Avenida barren las calles todas las mañanas. Aquí las ratas son más grandes que los gatos.' },
        { en: 'We pay taxes like everybody. We called, we wrote letters. Nothing.', es: 'Pagamos impuestos como todo el mundo. Llamamos, escribimos cartas. Nada.' }
      ],
      card: {
        title: { en: 'El Barrio and the garbage', es: 'El Barrio y la basura' },
        text: {
          en: 'In 1969, garbage piled up on the streets of East Harlem, a mostly Puerto Rican neighborhood, while wealthier parts of Manhattan got regular collection. Residents had complained for years. The Young Lords\' Garbage Offensive turned that neglect into a crisis the whole city could see, blocking avenues that commuters used every day, in the middle of a mayoral election.',
          es: 'En 1969, la basura se amontonaba en las calles de East Harlem, un barrio mayormente puertorriqueño, mientras las zonas más ricas de Manhattan tenían recogido regular. Los residentes llevaban años quejándose. La Ofensiva de la Basura de los Young Lords convirtió ese abandono en una crisis que toda la ciudad podía ver, bloqueando avenidas que los viajeros usaban todos los días, en medio de una elección para alcalde.'
        },
        source: { en: 'Johanna Fernández, History.com (2023); Young Lords Organization newspaper, 1969.', es: 'Johanna Fernández, History.com (2023); periódico Young Lords Organization, 1969.' }
      } }
  ],

  objectives: [
    { id: 'depot', type: 'reach', target: { x: 7.5, z: 34.4 }, r: 1.3,
      text: { en: 'Ask for brooms at the sanitation depot', es: 'Pide escobas en el depósito de sanidad' }, sub: { en: 'Down Third Avenue, past 110th Street', es: 'Bajando por la Tercera, pasando la 110' },
      done: { en: 'The man at the gate shakes his head. No brooms, no bags. Not for you. The brooms are on the rack at the back of the yard.', es: 'El hombre del portón niega con la cabeza. Ni escobas ni bolsas. No para ustedes. Las escobas están en el estante al fondo del patio.' } },
    { id: 'brooms', type: 'load', count: 1, target: BROOMS,
      text: { en: 'Take the brooms', es: 'Coge las escobas' }, sub: { en: 'The rack at the back of the yard. Don\'t let the worker see you.', es: 'El estante al fondo del patio. Que no te vea el trabajador.' },
      done: { en: 'Brooms in hand. Now sweep El Barrio, and ask the neighbors on the stoops to help.', es: 'Escobas en mano. Ahora a barrer El Barrio, y pídeles ayuda a los vecinos en los escalones.' },
      onDone(api) { api.setCarry(0); api.setStealth(false); } },
    { id: 'sweep', type: 'sweep', count: 8, target: { x: 15.5, z: 12 },
      text: { en: 'Sweep the garbage on the blocks', es: 'Barre la basura de las cuadras' }, pressHint: true,
      sub: c => ({ en: `${c.swept}/8 piles, ${c.helpers} neighbors helping`, es: `${c.swept}/8 montones, ${c.helpers} vecinos ayudando` }),
      done: { en: 'El Barrio is swept, the bags piled at the curb. Now the trucks just have to come.', es: 'El Barrio está barrido, las bolsas amontonadas en la acera. Ahora solo falta que vengan los camiones.' } },
    { id: 'wait', type: 'hold', target: { x: 16.2, z: 27.5 }, r: 1.6, seconds: 7,
      text: { en: 'Wait at the curb for the sanitation truck', es: 'Espera el camión de sanidad en la acera' },
      sub: c => c.progress > 0 ? { en: 'Waiting...', es: 'Esperando...' } : { en: 'Third Avenue, near 110th', es: 'Tercera Avenida, cerca de la 110' },
      done: { en: 'No truck came. Not that Sunday, not the next. On July 27, the Young Lords decide to bring the garbage to the city.', es: 'No vino ningún camión. Ni ese domingo ni el próximo. El 27 de julio, los Young Lords deciden llevarle la basura a la ciudad.' },
      onDone(api) { STACKS.forEach(p => stackMeshes[p.id].forEach(m => { m.visible = true; })); } },
    { id: 'barricade', type: 'place', count: 6, target: { x: 19.9, z: 31.5 },
      text: { en: 'Barricade Third Avenue at 110th Street: throw the cans into the street', es: 'Bloquea la Tercera Avenida con la 110: tira los zafacones a la calle' },
      sub: c => ({ en: `${c.placed}/6 across the avenue. Cans on the corners.`, es: `${c.placed}/6 atravesados. Zafacones en las esquinas.` }),
      done: { en: 'Third Avenue is closed. Horns start blowing up the avenue.', es: 'La Tercera Avenida está cerrada. Los bocinazos empiezan avenida arriba.' } },
    { id: 'hold', type: 'hold', target: { x: 19.9, z: 30.2 }, r: 2.6, seconds: 10,
      text: { en: 'Hold the intersection: chant to bring the people out', es: 'Mantén la intersección: corea para que salga la gente' },
      sub: c => ({ en: `The neighborhood is coming out: ${Math.round(c.progress * 100)}%`, es: `El barrio está saliendo: ${Math.round(c.progress * 100)}%` }),
      press: 16, pressSound: 'chant',
      // each chant brings more of the neighborhood out onto the corners
      onPress(p, api) {
        const n = Math.round(p * crowd.length); crowd.forEach((s, i) => { s.visible = i < n; });
        if (Math.round(p * 16) % 4 === 1) api.say({ en: '¡Despierta, Boricua! ¡Defiende lo tuyo!', es: '¡Despierta, Boricua! ¡Defiende lo tuyo!' });
      },
      onBegin(api) {
        queue.forEach(m => { m.visible = true; });
        if (!crowd.length) [[15.3, 29.4], [15.7, 30.6], [24.3, 29.2], [24.1, 30.4], [15.4, 33.8], [24.5, 34.0], [16.0, 28.6], [23.8, 33.2], [14.8, 31.0], [25.0, 31.4], [16.2, 35.0], [23.6, 28.4]]
          .forEach(([x, z], i) => crowd.push(api.makeSprite(api.wallTex('crowd' + (i % 8)), .7, 1.05, x, z)));
        crowd.forEach(s => { s.visible = false; });
        if (!crowd.patrol) crowd.patrol = api.makeSprite(api.wallTex('patrol'), .7, 1.05, 19.8, 27.2);
        crowd.patrol.visible = true;
      } }
  ],

  victory: {
    caption: { en: 'Third Avenue and 110th Street. July 27, 1969.', es: 'Tercera Avenida y calle 110. 27 de julio de 1969.' },
    alt: { en: 'Garbage cans and bags heaped across Third Avenue, smoke rising, crowds on both corners, tenements and the projects behind', es: 'Zafacones y bolsas amontonados atravesando la Tercera Avenida, humo subiendo, gente en las dos esquinas, edificios y los proyectos detrás' },
    title: { en: 'THE GARBAGE OFFENSIVE', es: 'LA OFENSIVA DE LA BASURA' },
    text: {
      en: 'On Sunday, July 27, 1969, after weeks of sweeping with brooms the Sanitation Department would not give them, the Young Lords and their neighbors dragged the uncollected garbage into Third Avenue at 110th Street and blocked one of Manhattan\'s main crossings. Through August the barricades spread across El Barrio, and on August 17 the piles were set on fire. Hundreds of residents took part. In the middle of a mayoral race, the city had to respond, and garbage collection in East Harlem improved. It was the first campaign of the New York Young Lords.',
      es: 'El domingo 27 de julio de 1969, después de semanas barriendo con escobas que el Departamento de Sanidad no les quiso dar, los Young Lords y sus vecinos arrastraron la basura que nadie recogía hasta la Tercera Avenida con la 110 y bloquearon uno de los cruces principales de Manhattan. Durante agosto las barricadas se extendieron por El Barrio, y el 17 de agosto les prendieron fuego a los montones. Cientos de residentes participaron. En medio de una campaña para alcalde, la ciudad tuvo que responder, y el recogido de basura en East Harlem mejoró. Fue la primera campaña de los Young Lords de Nueva York.'
    },
    source: { en: 'Johanna Fernández, The Young Lords: A Radical History (2020); Young Lords Organization newspaper, 1969; photographs by Hiram Maristany.', es: 'Johanna Fernández, The Young Lords: A Radical History (2020); periódico Young Lords Organization, 1969; fotografías de Hiram Maristany.' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(69);
      r('#d8d4c8', 0, 0, W2, 60);
      // the projects behind, tenements on both sides with fire escapes
      r('#8a5a46', 70, 6, 22, 48); r('#7a4a3a', 98, 12, 18, 42); for (let y = 10; y < 52; y += 5) for (let x = 72; x < 90; x += 5) r('#3a3e46', x, y, 3, 3); for (let y = 16; y < 52; y += 5) for (let x = 100; x < 114; x += 5) r('#3a3e46', x, y, 3, 3);
      r('#7a4a36', 0, 0, 54, 86); r('#6b3a2a', 138, 0, 54, 86);
      for (let f = 0; f < 5; f++) { [6, 22, 38].forEach(x => { r('#2a2e36', x, 6 + f * 14, 8, 9); r('#2a2e36', x + 138, 6 + f * 14, 8, 9); }); r('#1a1a1e', 4, 16 + f * 14, 46, 1); r('#1a1a1e', 142, 16 + f * 14, 46, 1); }
      r('#2f4f8a', 0, 70, 54, 6); g.fillStyle = '#f3efe4'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('FURNITURE', 12, 71);
      r('#4a4a4c', 0, 86, W2, 34); r('#b8b4ac', 0, 84, 60, 6); r('#b8b4ac', 132, 84, 60, 6);
      for (let x = 20; x < W2; x += 30) r('#e8e4d8', x, 108, 12, 1);
      // smoke rising from the piles
      for (let i = 0; i < 40; i++) { const x = 60 + U.rnd() * 80, y = 30 + U.rnd() * 56; g.fillStyle = `rgba(110,106,100,${.15 + U.rnd() * .2})`; g.beginPath(); g.arc(x + (86 - y) * .3, y, 4 + U.rnd() * 6, 0, 7); g.fill(); }
      // the barricade: cans on their sides, bags, boxes, paper
      for (let k = 0; k < 13; k++) { const x = 18 + k * 12, y = 92 + (k % 3) * 3; r('#8a8e94', x, y, 12, 8); r('#6b6e72', x + 11, y, 2, 8); r('#1e1e22', x - 4, y + 4, 6, 5); r('#a8885a', x + 4, y - 4, 6, 4); }
      for (let i = 0; i < 40; i++) r(U.rnd() < .5 ? '#e8e0d0' : '#c9b88a', U.rnd() * W2, 96 + U.rnd() * 22, 3, 2);
      // crowds on both corners
      for (let i = 0; i < 26; i++) { const left = i < 13, x = left ? 2 + (i % 13) * 4 : 140 + (i % 13) * 4, y = 74 + (i % 2) * 4, c = ['#f3efe4', '#c8372d', '#3d9ad6', '#e8c24a', '#5a5a3a'][i % 5];
        r(c, x, y + 4, 3, 7); r('#9c6a45', x, y, 3, 4); if (i % 6 === 0) r('#5a2a6a', x - 1, y - 1, 5, 2); }
    }
  },
  defeat: { title: { en: 'STOPPED', es: 'DETENIDO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } },
  caught: {
    title: { en: 'THROWN OUT', es: 'BOTADO' },
    text: { en: 'A sanitation worker caught you at the broom rack and put you out of the yard. Wait for his back to turn, and try again.', es: 'Un trabajador de sanidad te pescó en el estante de escobas y te sacó del patio. Espera a que se voltee e inténtalo otra vez.' }
  },
  defeats: {
    police: {
      title: { en: 'TOO LATE', es: 'MUY TARDE' },
      text: { en: 'The patrol car from the 23rd Precinct arrived before the barricade was up and waved the traffic through. Move faster, and carry two cans at a time.', es: 'La patrulla del Precinto 23 llegó antes de que la barricada estuviera lista y dejó pasar el tráfico. Muévete más rápido y carga dos zafacones a la vez.' }
    }
  }
};
});
