/* Chapter: La huelga cañera. Fajardo, January 1934.
   In January 1934 the cane workers struck, beginning at Central Fajardo, rejecting a contract their own union
   leaders (the Federación Libre de Trabajadores, tied to the Socialist Party) had signed with the sugar companies.
   They asked Pedro Albizu Campos and the Nationalist Party to lead them; he accepted and travelled the island
   rallying support. A nonviolent chapter: hand out the strike handbills to the cane crews without the overseers
   seeing, stop the cane carts at the mill gate, then gather for the assembly where Albizu speaks.
   The centrals, the batey, and the plaza are composites; the assembly is a representative scene, not a record of
   one speech, and Albizu's words are paraphrased from his documented positions, not quoted. */
Retro.stage('1934-huelga', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const HALL = { x: 10.5, z: 31.6 };
const CREWS = [{ id: 'c1', x: 8.5, z: 3.5 }, { id: 'c2', x: 18.5, z: 9.5 }, { id: 'c3', x: 13.5, z: 19.5 }];
const GATE = { x: 32.5, z: 17.2 }, PLAZA = { x: 35.5, z: 31.5 };
let crewFig = {}, crewBeam = {}, handed = new Set(), sitters = [], crowd = [], albizu = null, said = 0;

/* ---------- textures ---------- */
function caneTex(v) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g);
  r('#4a6a2a', 0, 0, 32, 48);
  for (let x = 1; x < 32; x += 3) { const h = 32 + ((x * 7 + v * 5) % 12); r(x % 2 ? '#6a8a3a' : '#5a7a30', x, 48 - h, 2, h); for (let y = 48 - h; y < 48; y += 6) r('#8a9a4a', x, y, 2, 1); }
  g.strokeStyle = '#7a9a3a'; g.lineWidth = 1;
  for (let i = 0; i < 24; i++) { const x = rnd() * 32, y = 4 + rnd() * 28; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - .5) * 14, y - 4, x + (rnd() - .5) * 20, y + 6); g.stroke(); }
  return tex(c);
}
// the central's mill: whitewashed masonry, a row of arched openings, a painted name
function millTex(sign) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#d8d0c0', 0, 0, 32, 48); speckle(g, 32, 48, '#d8d0c0', 40, .06);
  r('#8a8478', 0, 44, 32, 4); for (let x = 3; x < 32; x += 10) { r('#3a3430', x, 22, 6, 16); g.fillStyle = '#3a3430'; g.beginPath(); g.arc(x + 3, 22, 3, Math.PI, 0); g.fill(); }
  if (sign) { r('#2a2a2e', 1, 6, 30, 8); g.fillStyle = '#f3efe4'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CENTRAL', 16, 10); }
  return tex(c);
}
// the workers' houses at the batey: weathered boards, zinc roofs, a small window
function casitaTex(v) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g), w = ['#a8987a', '#8a7a62', '#b8a888'][v % 3];
  r(w, 0, 0, 32, 32); for (let x = 0; x < 32; x += 4) r(shade(w, -.15), x, 0, 1, 32); r('#8a8e94', 0, 0, 32, 4);
  r('#3a2e22', 12, 14, 8, 18); r('#2a2420', 3, 12, 6, 6); return tex(c);
}
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#8a5a39';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 8, 15, 16, 30); r(shade(p.dress, -.2), 18, 15, 6, 30); }
  else { r(p.pants || '#c8bca0', 11, 30, 4, 15); r(p.pants || '#c8bca0', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16); }
  const top = p.shirt || p.dress; r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); r(p.hair || '#141010', 11, 3, 10, 4);
  if (p.pava) { r('#d8c890', 6, 4, 20, 2); r('#d8c890', 11, 0, 10, 5); }
  if (p.hat) { r(p.hat, 7, 4, 18, 2); r(p.hat, 11, 0, 10, 5); }
  if (p.machete) { r('#3a2410', 25, 24, 2, 5); r('#b8bec4', 25, 12, 2, 12); }
  if (p.tie) { r('#f3efe4', 14, 15, 4, 3); r('#1a1a1a', 15, 16, 2, 3); }
  if (p.mustache) r('#1a1a1a', 13, 12, 6, 1);
  if (p.club) r('#3a2a1c', 24, 18, 2, 14);
  if (p.paper) r('#f3efe4', 22, 22, 6, 7);
  return tex(c);
}
const CUTTER = { shirt: '#e8e0c8', pants: '#8a7a62', pava: true, skin: '#8a5a39', machete: true };
const MAYORDOMO = { shirt: '#f3efe4', pants: '#5a4a3a', hat: '#3a2a1c', skin: '#d8aa84' };
const POLICE = { shirt: '#5a6a4a', pants: '#3a3a30', hat: '#4a5a3a', skin: '#c48a5e', club: true };
const ALBIZU = { shirt: '#1e1e24', pants: '#1e1e24', skin: '#6b4226', hair: '#0e0e10', tie: true, mustache: true };

return {
  seed: 1934,
  stageLabel: { en: 'Fajardo<br>January 1934', es: 'Fajardo<br>enero 1934' },
  briefing: {
    en: 'Fajardo, January 1934. The cane workers have rejected the contract their own union leaders signed with the sugar companies: wages too low, hours too long. They are striking, and they have asked Pedro Albizu Campos to lead them. You are a young cane cutter. Pick up the strike handbills at the batey, carry them to three crews in the fields without the overseers seeing you, then stop the cane carts at the mill gate. Tonight, the whole town gathers in the plaza to hear him.',
    es: 'Fajardo, enero de 1934. Los trabajadores de la caña rechazaron el convenio que sus propios líderes sindicales firmaron con las compañías azucareras: jornales muy bajos, horas muy largas. Están en huelga, y le pidieron a Pedro Albizu Campos que los dirija. Eres un joven picador de caña. Recoge las hojas sueltas de la huelga en el batey, llévalas a tres cuadrillas en los cañaverales sin que te vean los mayordomos, y luego detén las carretas de caña en el portón de la central. Esta noche, todo el pueblo se reúne en la plaza para escucharlo.'
  },
  music: { intro: 'lament', play: 'plena', win: 'borinquena', lose: 'lament' },
  sky: { top: '#5a9ad8', horizon: '#e8e0c8', ridges: [['#5a7a4a', 116, 14, 3], ['#4a6a3a', 124, 10, 5]] },
  fog: { color: '#dce4d8', near: 12, far: 38 },
  noWeapon: true, stealth: true,
  loadSpots: [{ id: 'volantes', x: HALL.x, z: HALL.z, count: 3, when: ['volantes'], label: { en: 'Take a bundle of handbills', es: 'Coge un paquete de hojas' } }],
  loadMax: 3, loadOne: true, loadRadius: 1.6,
  placeSpots: CREWS, placeLabel: { en: 'Hand them the handbills', es: 'Dales las hojas' }, placeRadius: 1.6,
  action: { cooldown: .26, sound: 'chant', label: api => api.objective === 'portón' ? { en: 'Sit down', es: 'Siéntate' } : api.objective === 'asamblea' ? { en: '¡Huelga!', es: '¡Huelga!' } : { en: 'Call out', es: 'Llamar' } },

  intro: {
    name: { en: 'THE CANE STRIKE', es: 'LA HUELGA CAÑERA' },
    alt: { en: 'Cane fields under a pale sky, the smokestack of a sugar mill rising beyond them', es: 'Cañaverales bajo un cielo pálido, la chimenea de un ingenio azucarero detrás' },
    lines: [
      { en: 'January 1934. Central Fajardo, on the island\'s east coast.', es: 'Enero de 1934. Central Fajardo, en la costa este de la isla.' },
      { en: 'The sugar belongs to companies from the north. The cane, and the hunger, belong to the people who cut it.', es: 'El azúcar es de compañías del norte. La caña, y el hambre, son de la gente que la corta.' },
      { en: 'The workers have struck. And they have called for Albizu Campos.', es: 'Los trabajadores se fueron a la huelga. Y llamaron a Albizu Campos.' }
    ],
    lum(x, y) {
      let v = .78 - y / 260;
      if (x > 82 && x < 90 && y > 12 && y < 64) v = .22; if (x > 80 && x < 92 && y > 10 && y < 14) v = .2;
      if (Math.hypot(x - 90 - (12 - y) * .8, y - 4) < 6 && y < 12) v = .55;
      if (x > 66 && x < 110 && y > 52 && y < 70) v = .3;
      for (let k = 0; k < 30; k++) { const sx = 2 + k * 4 + (k % 3); if (Math.abs(x - sx) < 1.3 && y > 66 + (k % 4) * 3 && y < 120) v = .18 + (k % 2) * .06; }
      if (y > 104) v = Math.min(v, .2);
      return v;
    }
  },

  // Legend: K cane, l lane, d road, y yard, r rail spur, p plaza, M mill, B workers' houses, X edge
  map: {
    W: 44, H: 38, fill: 'K', solid: 'KMBX', hidden: 'X',
    heights: { K: 1.5, M: 2.6, B: 1.4 },
    layout(G) {
      [3, 9, 15, 21].forEach(z => G.rect(2, z, 24, z, 'l')); [3, 13, 23].forEach(x => G.rect(x, 2, x, 24, 'l'));
      G.rect(25, 1, 42, 24, 'y'); G.rect(28, 6, 38, 15, 'M'); G.rect(32, 16, 33, 24, 'r');
      G.rect(1, 25, 42, 26, 'd');
      G.rect(1, 27, 24, 36, 'y'); G.rect(3, 28, 7, 29, 'B'); G.rect(3, 33, 7, 34, 'B'); G.rect(14, 28, 18, 29, 'B'); G.rect(14, 33, 18, 34, 'B');
      G.rect(25, 27, 42, 36, 'p');
      G.border('X');
    },
    wallKey(x, y, di, G) { const ch = G.grid[y][x]; if (ch === 'K') return 'K_' + ((x * 3 + y * 7) % 3); if (ch === 'M') return 'M_' + (di === 1 && x === 33 ? 1 : 0); if (ch === 'B') return 'B_' + (x % 3); return ch + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'l') { r('#8a7050', px, py, T, T); r('#7a6040', px + 3, py, 2, T); r('#7a6040', px + 11, py, 2, T); }
      else if (ch === 'd') { r('#a08a68', px, py, T, T); speckle(g, T, T, '#a08a68', 10, .15, px, py); }
      else if (ch === 'y') { r('#9a8a68', px, py, T, T); speckle(g, T, T, '#9a8a68', 10, .18, px, py); }
      else if (ch === 'r') { r('#7a6a50', px, py, T, T); r('#4a4a4e', px + 3, py, 2, T); r('#4a4a4e', px + 11, py, 2, T); for (let k = 1; k < T; k += 4) r('#5a4030', px + 1, py + k, T - 2, 2); }
      else if (ch === 'p') { r('#c8b898', px, py, T, T); if ((px / T + py / T) % 2 === 0) r('#b8a888', px + 1, py + 1, T - 2, T - 2); }
      else r('#4a6a2a', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    for (let v = 0; v < 3; v++) { T['K_' + v] = caneTex(v); T['B_' + v] = casitaTex(v); }
    T.M_0 = millTex(false); T.M_1 = millTex(true); T.X_0 = T.K_0;
    T.cutter = personTex(CUTTER); T.cutterDone = personTex(Object.assign({}, CUTTER, { paper: true }));
    T.albizu = personTex(ALBIZU);
    T.police = personTex(POLICE);
    T.c0 = personTex({ shirt: '#e8e0c8', pants: '#8a7a62', pava: true }); T.c1 = personTex({ dress: '#c8a878', skin: '#6b4226' }); T.c2 = personTex({ shirt: '#d8c8a8', pants: '#5a4a3a', hat: '#d8c890', skin: '#c48a5e' }); T.c3 = personTex({ shirt: '#f3efe4', pants: '#6a5a4a', pava: true, skin: '#5a3a24' });
    // a carreta of cane, the oxen at rest
    { const c = cv(48, 32), g = c.getContext('2d'), r = R(g); r('#6a4a2e', 14, 14, 30, 8); for (let k = 0; k < 8; k++) r(k % 2 ? '#8a9a4a' : '#7a8a3a', 15 + k * 3.6, 4, 3, 11); r('#3a2a1c', 18, 22, 8, 8); r('#3a2a1c', 34, 22, 8, 8); r('#8a7a6a', 0, 14, 14, 10); r('#8a7a6a', 2, 24, 3, 6); r('#8a7a6a', 9, 24, 3, 6); r('#f3efe4', 0, 12, 3, 2); T.carreta = tex(c); }
    // the beam over each crew waiting for the handbills
    { const c = cv(8, 96), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, 'rgba(255,240,180,0)'); gr.addColorStop(1, 'rgba(255,225,140,.75)'); g.fillStyle = gr; g.fillRect(1, 0, 6, 96); T.beam = tex(c); }
    // the bandstand banner at the plaza
    { const c = cv(64, 16), g = c.getContext('2d'), r = R(g); r('#f3efe4', 0, 0, 64, 16); r('#c8302a', 0, 0, 64, 2); r('#c8302a', 0, 14, 64, 2); g.fillStyle = '#1a1a1a'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¡HUELGA!', 32, 8); T.banner = tex(c); }
    return T;
  },
  decor: [
    { tex: 'carreta', x: 32.5, z: 19.5, w: 1.6, h: 1.05 }, { tex: 'carreta', x: 32.5, z: 22, w: 1.6, h: 1.05 }, { tex: 'carreta', x: 32.5, z: 24.4, w: 1.6, h: 1.05 },
    { tex: 'police', x: 30.4, z: 17.4, w: .7, h: 1.05 }, { tex: 'police', x: 34.8, z: 17.4, w: .7, h: 1.05 },
    { tex: 'banner', x: 38, z: 29.6, w: 2.2, h: .55, y: 1.75 }
  ],

  setup(api) {
    const { P3 } = api;
    // the mill's smokestack, and the bandstand in the plaza
    P3.box({ x: 37, z: 7.5, y: 2.6, w: .8, h: 3.6, d: .8, color: '#8a5a44' }); P3.box({ x: 37, z: 7.5, y: 6.2, w: .95, h: .2, d: .95, color: '#5a3a2e' });
    P3.box({ x: 38, z: 30.2, w: 2.6, h: .45, d: 2.2, color: '#e8e0d0' }); [[36.9, 29.2], [39.1, 29.2], [36.9, 31.2], [39.1, 31.2]].forEach(([x, z]) => P3.box({ x, z, y: .45, w: .1, h: 1.2, d: .1, color: '#f3efe4' })); P3.box({ x: 38, z: 30.2, y: 1.65, w: 2.8, h: .12, d: 2.4, color: '#a84a34' });
    CREWS.forEach(cr => { crewFig[cr.id] = api.makeSprite(api.wallTex('cutter'), .7, 1.05, cr.x + .4, cr.z); crewBeam[cr.id] = api.soften(api.makeSprite(api.wallTex('beam'), .45, 5, cr.x + .4, cr.z, 2.5)); });
    // the workers who sit down at the gate, and the crowd at the plaza
    for (let k = 0; k < 16; k++) { const s = api.makeSprite(api.wallTex('c' + (k % 4)), .62, .72, 29.6 + (k % 8) * .82, 18.3 + Math.floor(k / 8) * .9, .36); s.visible = false; sitters.push(s); }
    for (let k = 0; k < 40; k++) { const s = api.makeSprite(api.wallTex('c' + (k % 4)), .7, 1.05, 30 + (k % 10) * 1.05, 32.4 + Math.floor(k / 10) * .85); s.visible = false; crowd.push(s); }
    albizu = api.makeSprite(api.wallTex('albizu'), .7, 1.05, 38, 30.2, .45 + .52); albizu.visible = false;
  },
  reset(api) {
    handed.clear(); said = 0;
    CREWS.forEach(cr => { if (crewFig[cr.id]) { crewFig[cr.id].material.map = api.wallTex('cutter'); crewFig[cr.id].material.needsUpdate = true; } if (crewBeam[cr.id]) crewBeam[cr.id].visible = true; });
    sitters.forEach(s => { s.visible = false; }); crowd.forEach(s => { s.visible = false; }); if (albizu) albizu.visible = false;
  },
  onPlace(cr, api) {
    handed.add(cr.id);
    if (crewFig[cr.id]) { crewFig[cr.id].material.map = api.wallTex('cutterDone'); crewFig[cr.id].material.needsUpdate = true; } if (crewBeam[cr.id]) crewBeam[cr.id].visible = false;
    api.say([{ en: '"Tomorrow nobody cuts. Pass it on."', es: '"Mañana nadie corta. Pásalo."' }, { en: '"So they called Albizu. Good. Now they\'ll listen."', es: '"Así que llamaron a Albizu. Bueno. Ahora sí van a escuchar."' }, { en: '"Three cents a ton more won\'t feed my children. We\'re out."', es: '"Tres chavos más por tonelada no le dan de comer a mis hijos. Nos vamos."' }][handed.size - 1] || { en: '"We\'re out."', es: '"Nos vamos."' });
  },

  // your hands: empty, or holding the bundle of handbills
  drawWeapon(g, { kick, bx, by }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#8a5a39', k = kick * 8 | 0;
    if (api.carry > 0) { r('#e8e0cc', 34 + ox, 34 + oy - k, 28, 20); r('#d8d0bc', 34 + ox, 50 + oy - k, 28, 4); for (let i = 0; i < 4; i++) r('#4a4a4e', 38 + ox, 38 + oy - k + i * 4, 20, 1); r('#a8322c', 46 + ox, 34 + oy - k, 3, 20); }
    r(skin, 28 + ox, 52 + oy - k, 12, 14); r(skin, 58 + ox, 52 + oy - k, 12, 14); r('#e8e0c8', 26 + ox, 64 + oy - k, 16, 8); r('#e8e0c8', 56 + ox, 64 + oy - k, 16, 8);
  },
  hudRight: c => api.objective === 'volantes' ? { label: { en: 'Handbills', es: 'Hojas' }, value: `${c.carry}/3` } : api.objective === 'cuadrillas' ? { label: { en: 'Crews', es: 'Cuadrillas' }, value: `${c.placed}/3` } : { label: { en: 'Strike', es: 'Huelga' }, value: '1934' },

  enemyTypes: { mayordomo: { watch: true, draw: f => personTex(MAYORDOMO) } },
  start: { x: 11, z: 35.2, yaw: 0, ammo: 0 },
  enemies: [
    [9, 9, 'mayordomo', null, [[5, 9.5], [22, 9.5]]],
    [3, 6, 'mayordomo', null, [[3.5, 5], [3.5, 22]]],
    [13, 12, 'mayordomo', null, [[13.5, 11], [13.5, 23]]],
    [20, 21, 'mayordomo', null, [[22, 21.5], [5, 21.5]]],
    [16, 3, 'mayordomo', null, [[12, 3.5], [22, 3.5]]]
  ],
  pickups: [],

  npcs: [
    { id: 'comite', x: 11.8, z: 30.8, name: { en: 'A woman of the strike committee', es: 'Una mujer del comité de huelga' }, draw: () => personTex({ dress: '#8a6a9a', skin: '#6b4226' }),
      lines: [
        { en: 'The handbills are hot off the press. Three bundles, three crews out in the fields.', es: 'Las hojas están acabaditas de imprimir. Tres paquetes, tres cuadrillas en los cañaverales.' },
        { en: 'Watch the mayordomos in the lanes. If they see you with these, you\'ll never cut cane on this central again.', es: 'Cuídate de los mayordomos en los caminos. Si te ven con esto, no vuelves a cortar caña en esta central.' }
      ],
      card: {
        title: { en: 'The contract', es: 'El convenio' },
        text: {
          en: 'In January 1934, leaders of the Federación Libre de Trabajadores, the largest union, tied to the Socialist Party, which was then part of the governing coalition, signed an agreement with the sugar producers. The cane workers rejected it as written for the companies, not for them, and struck, beginning at Central Fajardo.',
          es: 'En enero de 1934, los líderes de la Federación Libre de Trabajadores, el sindicato más grande, ligado al Partido Socialista, que entonces formaba parte de la coalición de gobierno, firmaron un convenio con los productores de azúcar. Los trabajadores de la caña lo rechazaron por estar escrito para las compañías y no para ellos, y se fueron a la huelga, empezando en la Central Fajardo.'
        },
        source: { en: 'Margarita A. Vargas Canales, "La revuelta también vino de la caña" (Redalyc); Alejandro Torres Rivera, Red Betances.', es: 'Margarita A. Vargas Canales, "La revuelta también vino de la caña" (Redalyc); Alejandro Torres Rivera, Red Betances.' }
      } },
    { id: 'viejo', x: 22.6, z: 25.4, name: { en: 'An old cane cutter', es: 'Un picador viejo' }, draw: () => personTex({ shirt: '#d8c8a8', pants: '#6a5a4a', pava: true, skin: '#5a3a24', hair: '#c8c2b8' }),
      lines: [
        { en: 'Forty years I\'ve cut this cane. The union leaders sit with the bosses now.', es: 'Cuarenta años cortando esta caña. Los líderes del sindicato ahora se sientan con los jefes.' },
        { en: 'So we went to the lawyer from Ponce. The one who isn\'t afraid of them.', es: 'Así que fuimos al abogado de Ponce. Ese que no les tiene miedo.' }
      ],
      card: {
        title: { en: 'They called Albizu', es: 'Llamaron a Albizu' },
        text: {
          en: 'Rejecting their own union leadership, the striking cane workers asked Pedro Albizu Campos and the Nationalist Party to lead them. Albizu accepted, travelling the island to rally support, and wrote in the newspaper El Mundo in the middle of January. He tied the workers\' fight to the island\'s: the cane, he argued, was owned from abroad, a new kind of slavery.',
          es: 'Rechazando a su propio liderato sindical, los trabajadores de la caña en huelga le pidieron a Pedro Albizu Campos y al Partido Nacionalista que los dirigieran. Albizu aceptó, recorrió la isla buscando apoyo, y escribió en el periódico El Mundo a mediados de enero. Unió la lucha de los obreros a la de la isla: la caña, decía, tenía dueños de afuera, una nueva forma de esclavitud.'
        },
        source: { en: 'Caribbean Studies (article on Albizu\'s 1933–34 speeches); Juan Antonio Corretjer, Albizu Campos (1970).', es: 'Caribbean Studies (artículo sobre los discursos de Albizu de 1933–34); Juan Antonio Corretjer, Albizu Campos (1970).' }
      } }
  ],

  objectives: [
    { id: 'volantes', type: 'load', count: 3, target: HALL,
      text: { en: 'Pick up the strike handbills', es: 'Recoge las hojas de la huelga' }, sub: { en: 'From the strike committee, at the batey', es: 'Del comité de huelga, en el batey' },
      done: { en: 'Three bundles under your arm. Into the cane: three crews, and the mayordomos patrolling the lanes.', es: 'Tres paquetes bajo el brazo. A la caña: tres cuadrillas, y los mayordomos rondando los caminos.' } },
    { id: 'cuadrillas', type: 'place', count: 3, target: CREWS[0],
      how: { en: 'Find each crew under a beam of light in the cane and use E to hand them the handbills. Stay out of the mayordomos\' sight: if you hear the alarm, hide and wait.', es: 'Busca cada cuadrilla bajo un rayo de luz en la caña y usa E para darles las hojas. Que no te vean los mayordomos: si oyes la alarma, escóndete y espera.' },
      text: { en: 'Hand the handbills to three cane crews', es: 'Dale las hojas a tres cuadrillas' },
      sub: c => ({ en: `${c.placed}/3 crews. Keep to the lanes.`, es: `${c.placed}/3 cuadrillas. Sigue los caminos.` }),
      done: { en: 'The word is out in the fields. Now the mill: the cane carts are lined up at the gate. Sit down in front of them, and the others will join you.', es: 'La voz corrió por los cañaverales. Ahora la central: las carretas de caña están en fila en el portón. Siéntate frente a ellas, y los demás se te unirán.' },
      onDone(api) { api.setStealth(false); api.playMusic('plenaFast', true); } },
    { id: 'portón', type: 'hold', press: 12, seconds: 3, target: GATE, r: 1.8,
      text: { en: 'Stop the cane carts at the mill gate', es: 'Detén las carretas en el portón de la central' },
      sub: c => c.progress > 0 ? { en: `Workers sitting down: ${Math.round(c.progress * 16)}`, es: `Trabajadores sentados: ${Math.round(c.progress * 16)}` } : { en: 'In front of the carts, at the gate', es: 'Frente a las carretas, en el portón' },
      startMsg: { en: 'You sit down on the rails. The carter shouts. Then a man sits beside you, and another.', es: 'Te sientas en los rieles. El carretero grita. Entonces un hombre se sienta a tu lado, y otro.' },
      onPress(p, api) { const n = Math.round(p * sitters.length); sitters.forEach((s, i) => { s.visible = i < n; }); },
      done: { en: 'Not one cart moves. The mill falls silent. Tonight, the plaza.', es: 'No se mueve ni una carreta. La central se queda callada. Esta noche, la plaza.' } },
    { id: 'plaza', type: 'reach', target: PLAZA, r: 1.6,
      text: { en: 'Go to the plaza for the assembly', es: 'Ve a la plaza para la asamblea' }, sub: { en: 'Down the road, in town', es: 'Bajando el camino, en el pueblo' },
      done: { en: 'The plaza fills. On the bandstand, a man in a dark suit and bow tie: Albizu Campos.', es: 'La plaza se llena. En la glorieta, un hombre de traje oscuro y corbatín: Albizu Campos.' },
      onDone(api) { if (albizu) albizu.visible = true; crowd.forEach((s, i) => { s.visible = i < 8; }); } },
    { id: 'asamblea', type: 'hold', press: 15, seconds: 3, target: { x: 36.5, z: 31.8 }, r: 2.2,
      text: { en: 'The assembly: answer him', es: 'La asamblea: respóndele' },
      sub: c => ({ en: `The crowd: ${8 + Math.round(c.progress * 32)} and growing`, es: `La multitud: ${8 + Math.round(c.progress * 32)} y creciendo` }),
      onPress(p, api) {
        const n = 8 + Math.round(p * 32); crowd.forEach((s, i) => { s.visible = i < n; });
        const L = [
          { en: 'Albizu (paraphrased): your demands are just, and no contract signed without you binds you.', es: 'Albizu (en paráfrasis): sus reclamos son justos, y ningún convenio firmado sin ustedes los obliga.' },
          { en: 'Albizu (paraphrased): the cane belongs to companies abroad. This is a new slavery, sugar slavery.', es: 'Albizu (en paráfrasis): la caña es de compañías de afuera. Esto es una nueva esclavitud, la esclavitud azucarera.' },
          { en: 'Albizu (paraphrased): the fight in the cane and the fight for the nation are one fight.', es: 'Albizu (en paráfrasis): la lucha en la caña y la lucha por la patria son una sola.' }];
        const k = Math.min(2, Math.floor(p * 3 - .01)); if (k >= said && p > .05) { api.say(L[k]); said = k + 1; }
      } }
  ],

  victory: {
    caption: { en: 'Fajardo. January 1934.', es: 'Fajardo. Enero de 1934.' },
    alt: { en: 'A plaza at night full of cane workers in straw hats, a bandstand with a banner reading HUELGA, a man in a dark suit speaking', es: 'Una plaza de noche llena de trabajadores de la caña con pavas, una glorieta con una pancarta que dice HUELGA, un hombre de traje oscuro hablando' },
    title: { en: '¡HUELGA!', es: '¡HUELGA!' },
    text: {
      en: 'In January 1934, cane workers across Puerto Rico went on strike, beginning at Central Fajardo, rejecting the agreement their own union leaders had signed with the sugar companies. They asked Pedro Albizu Campos and the Nationalist Party to lead them. Albizu accepted and travelled the island rallying support; one account describes an assembly of some 6,000 workers in Guayama on January 12. The assembly in this chapter is a representative scene, and his words here are paraphrased, not quoted. How the strike ended is told differently: some historians call it partly victorious, with gains for the workers; other accounts say hunger and debts at the stores tied to the centrals drove the strikers back to the cane. Either way, the colonial government and the sugar companies had seen the cane workers and the Nationalists stand together, and repression of the Nationalists grew in the years that followed.',
      es: 'En enero de 1934, los trabajadores de la caña de todo Puerto Rico se fueron a la huelga, empezando en la Central Fajardo, rechazando el convenio que sus propios líderes sindicales habían firmado con las compañías azucareras. Le pidieron a Pedro Albizu Campos y al Partido Nacionalista que los dirigieran. Albizu aceptó y recorrió la isla buscando apoyo; un relato describe una asamblea de unos 6,000 obreros en Guayama el 12 de enero. La asamblea de este capítulo es una escena representativa, y sus palabras aquí son paráfrasis, no citas. Cómo terminó la huelga se cuenta de distintas maneras: algunos historiadores la llaman parcialmente victoriosa, con logros para los trabajadores; otros relatos dicen que el hambre y las deudas en las tiendas de las centrales devolvieron a los huelguistas a la caña. De una forma u otra, el gobierno colonial y las compañías azucareras habían visto a los trabajadores de la caña y a los nacionalistas unidos, y la represión contra los nacionalistas creció en los años siguientes.'
    },
    source: { en: 'Margarita A. Vargas Canales, "La revuelta también vino de la caña" (Redalyc); Alejandro Torres Rivera, Red Betances; Caribbean Studies, on Albizu\'s 1933–34 speeches; Juan Antonio Corretjer, Albizu Campos (1970).', es: 'Margarita A. Vargas Canales, "La revuelta también vino de la caña" (Redalyc); Alejandro Torres Rivera, Red Betances; Caribbean Studies, sobre los discursos de Albizu de 1933–34; Juan Antonio Corretjer, Albizu Campos (1970).' },
    draw(g, U) {
      const W2 = 192, r = R(g); U.reseed(1934);
      ['#0e1428', '#1a2240', '#2a3058'].forEach((c, i) => r(c, 0, i * 20, W2, 20));
      for (let i = 0; i < 40; i++) r('#f3efe4', U.rnd() * W2, U.rnd() * 50, 1, 1);
      r('#c8b898', 0, 70, W2, 50);
      r('#e8e0d0', 76, 50, 40, 8); r('#a84a34', 72, 36, 48, 4); [78, 112].forEach(x => r('#f3efe4', x, 40, 2, 10));
      r('#f3efe4', 80, 28, 32, 7); r('#c8302a', 80, 28, 32, 1); g.fillStyle = '#1a1a1a'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¡HUELGA!', 96, 31.5);
      r('#1e1e24', 93, 40, 6, 10); r('#6b4226', 94, 36, 4, 4); r('#f3efe4', 95, 40, 2, 1);
      for (let i = 0; i < 60; i++) { const x = (i * 29) % W2, y = 64 + (i * 11) % 52; r(['#e8e0c8', '#c8a878', '#f3efe4', '#d8c8a8'][i % 4], x, y + 4, 6, 9); r(['#8a5a39', '#6b4226', '#c48a5e', '#5a3a24'][i % 4], x + 1, y, 4, 4); if (i % 2) r('#d8c890', x - 1, y - 1, 8, 2); }
      const gl = g.createRadialGradient(96, 44, 2, 96, 44, 60); gl.addColorStop(0, 'rgba(255,220,140,.25)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gl; g.fillRect(0, 0, W2, 120);
    }
  },
  defeat: { title: { en: 'SEEN', es: 'TE VIERON' }, text: { en: 'A mayordomo saw the handbills. Keep to the lanes, watch where they look, and wait for them to turn.', es: 'Un mayordomo vio las hojas. Sigue los caminos, fíjate a dónde miran, y espera que se volteen.' } }
};
});
