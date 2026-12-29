/* Chapter: La conspiración de Marcos Xiorro. Bayamón, July 1821.
   Marcos Xiorro, brought from Africa and enslaved by Vicente Andino on a sugar plantation in Bayamón, planned a rising
   of the enslaved of several haciendas (McBean, Kortright, Andino, Fernández) for the festival of Santiago, July 27.
   Weapons were hidden in the cane. The plot was betrayed: Ambrosio, enslaved by Miguel Figueres, told his master, and
   the mayor of Bayamón called out 500 soldiers. Sixty-one were imprisoned; Mario and Narciso were executed; Xiorro
   fled and was captured weeks later in Mayagüez, and his fate is not certain.
   A stealth chapter at night. There is no combat: the uprising never happened, and the game does not pretend it did.
   The plantations are composites of Bayamón's sugar country, not surveys. */
Retro.stage('1821-bayamon', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const CONTACTS = [{ id: 'kortright', x: 9.5, z: 10.4 }, { id: 'mcbean', x: 40, z: 10.4 }, { id: 'fernandez', x: 40, z: 28.4 }];
const CACHES = [{ id: 'c1', x: 9.5, z: 18.5 }, { id: 'c2', x: 24.5, z: 15.5 }, { id: 'c3', x: 27.5, z: 27.5 }].map(c => Object.assign(c, { count: 1, when: ['caches'], label: { en: 'Dig up the hidden machetes', es: 'Desentierra los machetes escondidos' } }));
const FORD = { x: 3.6, z: 6 };
let crowd = [], soldiersOut = false, cacheMeshes = {}, contactFig = {}, contactGlow = {}, passed = new Set();

/* ---------- textures ---------- */
// the cane: tall green-gold stalks with long leaves, dense as a wall
function caneTex(v) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g);
  r('#0e1a10', 0, 0, 32, 48);
  for (let x = 1; x < 32; x += 3) { const h = 30 + ((x * 7 + v * 5) % 12); r(x % 2 ? '#3a4a24' : '#2e3e1e', x, 48 - h, 2, h); for (let y = 48 - h; y < 48; y += 6) r('#4a5a2a', x, y, 2, 1); }
  g.strokeStyle = '#2a4a22'; g.lineWidth = 1;
  for (let i = 0; i < 26; i++) { const x = rnd() * 32, y = 4 + rnd() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - .5) * 14, y - 4, x + (rnd() - .5) * 20, y + 6); g.stroke(); }
  return tex(c);
}
// the barracón: a long low building of masonry and wood, small doors, no windows to speak of
function barraconTex(big) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g), w = shade('#a89878', -.55);
  r(w, 0, 0, 32, 32); speckle(g, 32, 32, w, 50, .08); r(shade(w, -.2), 0, 0, 32, 3);
  r('#1a1410', 12, 12, 8, 20); r('#3a2a1c', 12, 12, 8, 1); if (big) r('#e8a040', 14, 16, 4, 3);
  return tex(c);
}
// the master's house: two stories of masonry, a wooden balcony, lamps lit
function casaTex() {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g), w = shade('#e8dcc0', -.5);
  r(w, 0, 0, 64, 64); r(shade(w, .12), 0, 0, 64, 4);
  for (let x = 5; x < 64; x += 15) { r('#e8a040', x, 8, 9, 14); r('#3a2a1c', x + 4, 8, 1, 14); }
  r('#4a3424', 0, 26, 64, 3); for (let x = 1; x < 64; x += 3) r('#5a4430', x, 29, 1, 6); r('#4a3424', 0, 34, 64, 2);
  for (let x = 5; x < 64; x += 15) r('#2a1e16', x, 40, 9, 24);
  return tex(c);
}
// the boiling house: rough stone, an arched opening glowing from the furnaces
function boilTex() {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g), w = shade('#8a8070', -.5);
  r(w, 0, 0, 32, 32); for (let y = 0; y < 32; y += 4) for (let x = (y / 4 % 2) * 4; x < 32; x += 8) r(shade(w, (rnd() - .5) * .2), x, y, 7, 3);
  g.fillStyle = '#c85a1a'; g.beginPath(); g.arc(16, 20, 6, Math.PI, 0); g.fill(); r('#c85a1a', 10, 20, 12, 12); r('#ff9a3a', 13, 24, 6, 8);
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p, frame) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#4a2e1e';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 8, 15, 16, 30); r(shade(p.dress, -.2), 18, 15, 6, 30); }
  else { r(p.pants || '#c8bca0', 11, 30, 4, 15); r(p.pants || '#c8bca0', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16); }
  const top = p.shirt || p.dress; r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  r(p.hair || '#141010', 11, 3, 10, 4);
  if (p.wrap) r(p.wrap, 10, 1, 12, 6);
  if (p.hat) { r(p.hat, 7, 4, 18, 2); r(p.hat, 11, 0, 10, 5); }
  if (p.shako) { r(p.shako, 11, -1, 10, 7); r('#c8302a', 11, 5, 10, 1); }
  if (p.whip) { g.strokeStyle = '#3a2414'; g.lineWidth = 1; g.beginPath(); g.moveTo(25, 26); g.quadraticCurveTo(30, 36, 26, 44); g.stroke(); }
  if (p.musket) { r('#5a3a22', 24, 8, 2, 26); r('#6b6e72', 24, 2, 1, 8); }
  if (p.lantern) { r('#3a3a30', 24, 26, 4, 5); r('#ffd060', 25, 27, 2, 3); }
  return tex(c);
}
const OVERSEER = { shirt: '#c8bca0', pants: '#5a4a3a', hat: '#3a2a1c', skin: '#d8aa84', whip: true, lantern: true };
const MILITIA = { shirt: '#2a3a5a', pants: '#e8e4d8', shako: '#1a1e2a', skin: '#d8aa84', musket: true };

return {
  seed: 1821,
  stageLabel: { en: 'Bayamón<br>July 1821', es: 'Bayamón<br>julio 1821' },
  briefing: {
    en: 'Bayamón, July 1821, at night. You are Marcos Xiorro, enslaved on Vicente Andino\'s sugar plantation. The rising is set for the festival of Santiago. Tonight, slip out of the barracón and carry the word across the cane to the men at Kortright\'s, Mario at McBean\'s, and the men at Fernández\'s. Dig up the machetes hidden among the cane. Then come back to the batey and drum the gathering. Keep out of sight of the overseers and the militia: if they catch you away from the barracón, it is over.',
    es: 'Bayamón, julio de 1821, de noche. Eres Marcos Xiorro, esclavizado en la hacienda azucarera de Vicente Andino. El levantamiento está fijado para la fiesta de Santiago. Esta noche, escápate del barracón y lleva la voz a través del cañaveral: a los hombres de Kortright, a Mario en la de McBean, y a los hombres de Fernández. Desentierra los machetes escondidos en la caña. Después regresa al batey y toca el tambor para la reunión. Que no te vean los mayorales ni la milicia: si te atrapan fuera del barracón, se acabó.'
  },
  music: { intro: 'coquiNight', play: 'bombaYuba', win: 'bombaYubaFull', lose: 'lament' },
  sky: { top: '#080c20', horizon: '#1e2038', ridges: [['#0a1410', 124, 8, 3]],
    paint(g) { for (let i = 0; i < 320; i++) { g.fillStyle = `rgba(255,255,240,${.3 + Math.random() * .6})`; g.fillRect(Math.random() * 1024, Math.random() * 110, 1, 1); } g.fillStyle = '#e8e4c8'; g.beginPath(); g.arc(300, 36, 8, 0, 7); g.fill(); } },
  fog: { color: '#10162a', near: 5, far: 22 },
  noWeapon: true, stealth: true,
  placeSpots: CONTACTS, placeLabel: { en: 'Pass the word', es: 'Pasa la voz' }, placeRadius: 1.5,
  loadSpots: CACHES, loadMax: 99, loadOne: true, loadRadius: 1.4,
  action: { cooldown: .26, sound: 'drum', label: api => api.objective === 'bomba' ? { en: 'Drum', es: 'Tocar' } : { en: 'Drum', es: 'Tocar' } },

  intro: {
    name: { en: 'MARCOS XIORRO', es: 'MARCOS XIORRO' },
    alt: { en: 'A figure among tall cane under the moon', es: 'Una figura entre la caña alta bajo la luna' },
    lines: [
      { en: 'Bayamón, July 1821. The sugar plantations along the river.', es: 'Bayamón, julio de 1821. Las haciendas de azúcar a lo largo del río.' },
      { en: 'Marcos Xiorro was brought from Africa in chains and sold to a militia captain. No picture of him exists.', es: 'Marcos Xiorro fue traído encadenado desde África y vendido a un capitán de milicias. No existe ningún retrato suyo.' },
      { en: 'This month, he has a plan.', es: 'Este mes, tiene un plan.' }
    ],
    // no portrait exists: a figure among the cane under the moon, not a face we would be inventing
    lum(x, y) {
      let v = .1 + Math.max(0, .45 - Math.hypot(x - 88, y - 26) / 70);
      if (Math.hypot(x - 88, y - 26) < 8) v = .95;
      for (let k = 0; k < 18; k++) { const sx = 4 + k * 7 + (k % 2) * 3; if (Math.abs(x - sx) < 1.2 && y > 50 + (k % 3) * 6) v = .22; }
      const head = Math.hypot(x - 56, y - 52) < 6, body = Math.abs(x - 56) < 8 - Math.max(0, (y - 62) * .05) && y > 57 && y < 120;
      if (head || body) v = .04;
      return v;
    }
  },

  // Legend: K cane, l cart lane, r furrow between cane rows, y yard, p batey, w river, B barracón, b small barracón,
  // H master's house, C boiling house, X edge
  map: {
    W: 48, H: 48, fill: 'K', solid: 'KBbHCX', block: 'w', hidden: 'X',
    heights: { K: 1.45, B: 1.5, b: 1.3, H: 2.4, C: 1.8 },
    layout(G) {
      const { grid } = G;
      // furrows: narrow hidden paths between the cane rows
      for (let z = 3; z < 32; z += 3) for (let x = 5; x < 43; x++) grid[z][x] = 'r';
      // cart lanes
      [[3, 4], [12, 13], [21, 22], [30, 31]].forEach(([a, b]) => G.rect(3, a, 44, b, 'l'));
      [[3, 4], [15, 16], [31, 32], [43, 44]].forEach(([a, b]) => G.rect(a, 3, b, 31, 'l'));
      // three neighboring haciendas' barracones, with their yards
      G.rect(5, 5, 13, 10, 'y'); G.rect(7, 6, 11, 8, 'b');
      G.rect(35, 5, 42, 10, 'y'); G.rect(38, 6, 42, 8, 'b');
      G.rect(35, 23, 42, 28, 'y'); G.rect(38, 24, 42, 26, 'b');
      // Andino's hacienda: the yard, the batey, the barracón, the boiling house, the master's house
      G.rect(3, 32, 44, 45, 'y'); G.rect(17, 36, 30, 40, 'p');
      G.rect(18, 41, 29, 43, 'B'); G.rect(7, 34, 12, 38, 'C'); G.rect(33, 34, 39, 38, 'H');
      // the river along the west
      G.rect(1, 1, 2, 46, 'w');
      G.border('X');
    },
    wallKey(x, y, di, G) { const ch = G.grid[y][x]; if (ch === 'K') return 'K_' + ((x * 3 + y * 7) % 3); if (ch === 'B') return 'B_' + (x % 4 === 1 && di === 0 ? 1 : 0); return ch + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'l') { r('#2e2418', px, py, T, T); r('#241c12', px + 3, py, 2, T); r('#241c12', px + 11, py, 2, T); }
      else if (ch === 'r') { r('#1c160e', px, py, T, T); for (let i = 0; i < 4; i++) r('#2a3a1a', px + rnd() * 13, py + rnd() * 13, 3, 1); }
      else if (ch === 'y') { r('#2a2218', px, py, T, T); speckle(g, T, T, '#2a2218', 10, .2, px, py); }
      else if (ch === 'p') { r('#3a2e20', px, py, T, T); speckle(g, T, T, '#3a2e20', 8, .15, px, py); }
      else if (ch === 'w') { r('#141e2a', px, py, T, T); for (let i = 0; i < 3; i++) r('#2a3a4a', px + rnd() * 12, py + rnd() * 14, 5, 1); }
      else r('#0e1a10', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    for (let v = 0; v < 3; v++) T['K_' + v] = caneTex(v);
    T.B_0 = barraconTex(false); T.B_1 = barraconTex(true); T.b_0 = barraconTex(true); T.H_0 = casaTex(); T.C_0 = boilTex(); T.X_0 = T.K_0;
    const looks = [{ shirt: '#c8bca0' }, { dress: '#a89878', wrap: '#c8302a' }, { shirt: '#8a7a5a', skin: '#5a3a24' }, { dress: '#c8b890', wrap: '#e8c040', skin: '#3a2418' },
      { shirt: '#e8dcc0', skin: '#5a3a24' }, { dress: '#8a6a4a', wrap: '#f3efe4' }];
    looks.forEach((p, i) => { T['gather' + i] = personTex(p); });
    // the barril de bomba by the batey, and the trapiche's chimney smoke
    { const c = cv(16, 20), g = c.getContext('2d'), r = R(g); r('#6b4226', 2, 4, 12, 16); r('#8a5a34', 3, 4, 2, 16); r('#3a2414', 2, 8, 12, 1); r('#3a2414', 2, 15, 12, 1); r('#d8c8a0', 2, 2, 12, 3); T.barril = tex(c); }
    // a cache: machetes bundled in sacking, half buried, blades and curved tips showing, handles out
    { const c = cv(48, 32), g = c.getContext('2d'), r = R(g);
      r('#3a2a1c', 4, 26, 40, 6);
      [[-.5, 10], [-.2, 20], [.15, 28], [.45, 36]].forEach(([a, x]) => { g.save(); g.translate(x, 26); g.rotate(a);
        r('#3a2410', -2, 0, 4, 8); r('#9aa0a6', -2, -22, 4, 22); r('#d8dce0', -2, -22, 1, 22);
        g.fillStyle = '#9aa0a6'; g.beginPath(); g.moveTo(-2, -22); g.quadraticCurveTo(-2, -28, -4, -30); g.quadraticCurveTo(5, -29, 3, -20); g.closePath(); g.fill(); g.restore(); });
      r('#8a7450', 6, 16, 36, 12); for (let x = 6; x < 42; x += 3) r('#7a6440', x, 16, 1, 12); r('#6a5434', 6, 21, 36, 2); r('#5a4430', 6, 16, 36, 1);
      T.cache = tex(c); }
    // the men waiting for the word: each holds a lantern low by his barracón, a glow you can see across the cane
    T.contactLit = personTex({ shirt: '#c8bca0', skin: '#3a2418', lantern: true }); T.contactDone = personTex({ shirt: '#c8bca0', skin: '#3a2418' });
    { const c = cv(32, 32), g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, 'rgba(255,210,110,.85)'); gr.addColorStop(.4, 'rgba(255,190,80,.35)'); gr.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); T.glow = tex(c); }
    return T;
  },
  decor: [
    { tex: 'barril', x: 23.5, z: 38.6, w: .5, h: .62 }, { tex: 'barril', x: 24.4, z: 38.8, w: .42, h: .55 }
  ],

  setup(api) {
    CONTACTS.forEach(cn => { contactFig[cn.id] = api.makeSprite(api.wallTex('contactLit'), .7, 1.05, cn.x + .6, cn.z - .2); contactGlow[cn.id] = api.soften(api.makeSprite(api.wallTex('glow'), 1.6, 1.6, cn.x + .6, cn.z - .2, .5)); });
    const { P3 } = api;
    // roofs: thatch over the barracones, tile over the master's house, the boiling house's tall chimney
    P3.gable({ x0: 17.8, z0: 40.8, x1: 29.2, z1: 43.2, y: 1.5, rise: .7, axis: 'x', color: '#4a3e28', endColor: '#3a2e1e' });
    [[7, 6, 11, 8], [38, 6, 42, 8], [38, 24, 42, 26]].forEach(([x0, z0, x1, z1]) => P3.gable({ x0: x0 - .2, z0: z0 - .2, x1: x1 + 1.2, z1: z1 + 1.2, y: 1.3, rise: .6, axis: 'x', color: '#4a3e28', endColor: '#3a2e1e' }));
    P3.gable({ x0: 32.8, z0: 33.8, x1: 40.2, z1: 39.2, y: 2.4, rise: .7, axis: 'x', color: '#6a2e1e', endColor: '#5a4a3a' });
    P3.box({ x: 8, z: 35, w: .9, h: 4.2, d: .9, color: '#5a5048' });
    for (let k = 0; k < 4; k++) P3.ball({ x: 8 + k * .3, z: 35 - k * .2, y: 4.5 + k * .7, r: .4 + k * .15, color: '#2a2a30' });
    // the hidden caches: a scrap of sacking over loose earth among the cane
    CACHES.forEach(cc => { cacheMeshes[cc.id] = api.makeSprite(api.wallTex('cache'), .9, .6, cc.x, cc.z); });
  },
  reset(api) {
    passed.clear(); CONTACTS.forEach(cn => { if (contactFig[cn.id]) { contactFig[cn.id].material.map = api.wallTex('contactLit'); contactFig[cn.id].material.needsUpdate = true; } if (contactGlow[cn.id]) contactGlow[cn.id].visible = true; });
    soldiersOut = false; api.setCarry(3);
    Object.values(cacheMeshes).forEach(m => { m.visible = true; }); crowd.forEach(s => { s.visible = false; });
  },
  onPlace(c, api) {
    passed.add(c.id); if (contactFig[c.id]) { contactFig[c.id].material.map = api.wallTex('contactDone'); contactFig[c.id].material.needsUpdate = true; } if (contactGlow[c.id]) contactGlow[c.id].visible = false;
    const said = { kortright: { en: '"Santiago, then. We\'ll be ready."', es: '"Santiago, entonces. Estaremos listos."' },
      mcbean: { en: 'Mario grips your arm: "Toa Baja too. Tell Narciso."', es: 'Mario te agarra el brazo: "Toa Baja también. Díselo a Narciso."' },
      fernandez: { en: '"We heard the drums would call it. We\'ll listen for them."', es: '"Oímos que los tambores darían la señal. Estaremos pendientes."' } };
    api.say(said[c.id]);
  },
  onLoad(l, api) { if (cacheMeshes[l.id]) cacheMeshes[l.id].visible = false; api.say({ en: 'Machetes, wrapped in sacking, still sharp.', es: 'Machetes, envueltos en saco, todavía afilados.' }); },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0, o = api.objective, skin = '#4a2e1e';
    if (o === 'bomba') {
      // hands on the barril's head, striking with each press
      const k = kick * 10 | 0; r('#6b4226', 28 + ox, 46 + oy, 40, 30); r('#8a5a34', 30 + ox, 46 + oy, 4, 30); r('#d8c8a0', 26 + ox, 42 + oy, 44, 6);
      r(skin, 30 + ox, 30 + oy + k, 14, 12); r(skin, 54 + ox, 34 + oy - k, 14, 12);
    } else if (o === 'caches' || o === 'escape') {
      // a machete held low, and a hand parting the cane
      g.save(); g.translate(66 + ox, 52 + oy); g.rotate(-.3); r('#3a2a1c', -2, 10, 4, 14); r('#8a9096', -3, -24, 6, 34); r('#c8ccd0', -3, -24, 2, 34); g.restore();
      r(skin, 60 + ox, 58 + oy, 12, 10); r(skin, 22 + ox, 40 + oy, 12, 12);
    } else { r(skin, 26 + ox, 52 + oy, 12, 12); r(skin, 60 + ox, 52 + oy, 12, 12); }
  },
  hudRight: c => api.objective === 'word' ? { label: { en: 'Word passed', es: 'Voz pasada' }, value: `${c.placed}/3` } : api.objective === 'caches' ? { label: { en: 'Caches', es: 'Escondites' }, value: `${c.loaded}/3` } : { label: { en: 'Santiago', es: 'Santiago' }, value: 'July 27' },

  enemyTypes: {
    mayoral: { watch: true, draw: f => personTex(OVERSEER) },
    miliciano: { watch: true, draw: f => personTex(MILITIA) }
  },
  start: { x: 23.5, z: 39.4, yaw: 0, ammo: 0 },
  enemies: [
    [9, 40, 'mayoral', null, [[6, 40.5], [16, 40.5], [16, 33], [6, 33]]],
    [32, 41, 'mayoral', null, [[31, 41], [42, 41], [42, 44]]],
    [6, 12, 'miliciano', null, [[5, 12.5], [42, 12.5]]],
    [31, 6, 'miliciano', null, [[31.5, 5], [31.5, 29]]],
    [42, 21, 'miliciano', null, [[42, 21.5], [5, 21.5]]],
    [36, 6, 'mayoral', null, [[35.5, 9.5], [42, 9.5]]]
  ],
  pickups: [],

  npcs: [
    { id: 'mario', x: 41.6, z: 10.2, name: 'Mario', draw: () => personTex({ shirt: '#c8bca0', skin: '#3a2418' }),
      lines: [
        { en: 'Santiago\'s day. While the whites are at the fiesta, we leave the haciendas, take the machetes from the cane, and march on Bayamón.', es: 'El día de Santiago. Mientras los blancos están en la fiesta, salimos de las haciendas, sacamos los machetes del cañaveral y marchamos sobre Bayamón.' },
        { en: 'Narciso brings the men of Toa Baja. You, me, and him lead.', es: 'Narciso trae a los de Toa Baja. Tú, yo y él dirigimos.' }
      ],
      card: {
        title: { en: 'The plan', es: 'El plan' },
        text: {
          en: 'Marcos Xiorro planned the rising for July 27, 1821, the festival of Santiago, when the colonial authorities would be busy with the celebrations. The enslaved of several Bayamón haciendas, including those of Angus McBean, Cornelius Kortright, Miguel Andino, and Fernando Fernández, were to slip away, take up weapons hidden in the cane fields, and, with Mario of the McBean plantation and Narciso leading the people of Bayamón and Toa Baja, take the town of Bayamón.',
          es: 'Marcos Xiorro planificó el levantamiento para el 27 de julio de 1821, la fiesta de Santiago, cuando las autoridades coloniales estarían ocupadas con las celebraciones. Los esclavizados de varias haciendas de Bayamón, entre ellas las de Angus McBean, Cornelius Kortright, Miguel Andino y Fernando Fernández, escaparían, tomarían las armas escondidas en los cañaverales y, con Mario de la hacienda McBean y Narciso dirigiendo a la gente de Bayamón y Toa Baja, tomarían el pueblo de Bayamón.'
        },
        source: { en: 'Guillermo A. Baralt, Esclavos rebeldes (1982).', es: 'Guillermo A. Baralt, Esclavos rebeldes (1982).' }
      } },
    { id: 'abuela', x: 21.2, z: 38.8, name: { en: 'An elder of the barracón', es: 'Una anciana del barracón' }, draw: () => personTex({ dress: '#8a6a4a', wrap: '#f3efe4', skin: '#3a2418', hair: '#c8c2b8' }),
      lines: [
        { en: 'The drums remember what they took from us, mijo. The language, the names, the dances.', es: 'Los tambores recuerdan lo que nos quitaron, mijo. La lengua, los nombres, los bailes.' },
        { en: 'When you come back, play. The overseers hear a dance. Our people hear a call.', es: 'Cuando regreses, toca. Los mayorales oyen un baile. Los nuestros oyen un llamado.' }
      ],
      card: {
        title: { en: 'Bomba', es: 'La bomba' },
        text: {
          en: 'Bomba was born on Puerto Rico\'s plantations, among Africans and their descendants: the barriles answering the dancer, the cuá keeping time, call and response. It kept alive rhythms and memory that slavery tried to erase. Tradition holds that the gatherings around the drums were also where the enslaved shared news and plans the overseers could not follow. In Bayamón, Loíza, Ponce, and Mayagüez, bomba lives on.',
          es: 'La bomba nació en las haciendas de Puerto Rico, entre los africanos y sus descendientes: los barriles respondiéndole al bailador, el cuá marcando el tiempo, la llamada y la respuesta. Mantuvo vivos ritmos y memorias que la esclavitud quiso borrar. La tradición cuenta que las reuniones alrededor de los tambores también eran donde los esclavizados compartían noticias y planes que los mayorales no podían seguir. En Bayamón, Loíza, Ponce y Mayagüez, la bomba sigue viva.'
        },
        source: { en: 'Halbert Barton, studies of bomba; Instituto de Cultura Puertorriqueña.', es: 'Halbert Barton, estudios sobre la bomba; Instituto de Cultura Puertorriqueña.' }
      } },
    { id: 'kortright', x: 11.4, z: 10.2, name: { en: 'A man at Kortright\'s', es: 'Un hombre de la hacienda Kortright' }, draw: () => personTex({ shirt: '#8a7a5a', skin: '#3a2418' }),
      lines: [
        { en: 'I was born across the sea, like you. They sold me here two years ago, after the English said the trade was finished.', es: 'Yo nací al otro lado del mar, como tú. Me vendieron aquí hace dos años, después de que los ingleses dijeron que la trata se había acabado.' },
        { en: 'Finished for the law. Not for the ships.', es: 'Se acabó para la ley. No para los barcos.' }
      ],
      card: {
        title: { en: 'Sugar and the trade', es: 'El azúcar y la trata' },
        text: {
          en: 'The Real Cédula de Gracias of 1815 opened Puerto Rico to foreign settlers who brought capital and enslaved workers, and sugar plantations spread along the coast, including in Bayamón. Spain agreed with Britain in 1817 to end the slave trade by 1820, but the trade went on illegally for decades. Many of those enslaved in 1821, like Marcos Xiorro, had been born in Africa.',
          es: 'La Real Cédula de Gracias de 1815 abrió Puerto Rico a colonos extranjeros que trajeron capital y trabajadores esclavizados, y las haciendas de azúcar se extendieron por la costa, incluyendo Bayamón. España acordó con Gran Bretaña en 1817 terminar la trata de esclavos para 1820, pero la trata continuó ilegalmente por décadas. Muchos de los esclavizados en 1821, como Marcos Xiorro, habían nacido en África.'
        },
        source: { en: 'Francisco Scarano, Sugar and Slavery in Puerto Rico (1984); Guillermo A. Baralt, Esclavos rebeldes.', es: 'Francisco Scarano, Sugar and Slavery in Puerto Rico (1984); Guillermo A. Baralt, Esclavos rebeldes.' }
      } }
  ],

  objectives: [
    { id: 'word', type: 'place', count: 3, target: CONTACTS[0],
      how: { en: 'Walk up to each man holding a lantern and use E (or the button that appears) to pass the word. Stay out of the overseers\' sight.', es: 'Acércate a cada hombre con un farol y usa E (o el botón que aparece) para pasar la voz. Que no te vean los mayorales.' },
      text: { en: 'Pass the word to the other haciendas', es: 'Pasa la voz a las otras haciendas' },
      sub: c => ({ en: `${c.placed}/3: Kortright\'s to the northwest, McBean\'s to the northeast, Fernández\'s to the east. Use the furrows.`, es: `${c.placed}/3: Kortright al noroeste, McBean al noreste, Fernández al este. Usa los surcos.` }),
      done: { en: 'Every barracón knows. Now the machetes, hidden in the cane.', es: 'Todos los barracones saben. Ahora los machetes, escondidos en la caña.' } },
    { id: 'caches', type: 'load', count: 3, target: CACHES[0],
      text: { en: 'Dig up the hidden machetes', es: 'Desentierra los machetes escondidos' },
      sub: c => ({ en: `${c.loaded}/3 caches, under sacking among the cane rows`, es: `${c.loaded}/3 escondites, bajo sacos entre las hileras de caña` }),
      done: { en: 'The machetes are ready. Go back to the batey and call the gathering on the drum.', es: 'Los machetes están listos. Regresa al batey y llama a la reunión con el tambor.' } },
    { id: 'bomba', type: 'hold', target: { x: 23.5, z: 38.2 }, r: 2.2, seconds: 5, press: 14, pressSound: 'drum',
      text: { en: 'Drum the gathering', es: 'Toca el tambor para la reunión' },
      sub: c => ({ en: `The barracón gathers: ${Math.round(c.progress * 100)}%`, es: `El barracón se reúne: ${Math.round(c.progress * 100)}%` }),
      onBegin(api) { api.playMusic('bombaYubaFull', true); },
      onPress(p, api) {
        if (!crowd.length) [[18.6, 37], [20, 36.6], [26.8, 36.8], [28.4, 37.4], [18.4, 39.6], [28.6, 39.4], [21, 36.4], [26, 36.4], [19.4, 38.2], [27.6, 38.4]]
          .forEach(([x, z], i) => { const s = api.makeSprite(api.wallTex('gather' + (i % 6)), .7, 1.05, x, z); s.visible = false; crowd.push(s); });
        crowd.forEach((s, i) => { s.visible = i < Math.round(p * crowd.length); });
      },
      done: { en: 'A boy runs in from the road, out of breath. Ambrosio, enslaved at Figueres\'s, has told his master everything. The mayor of Bayamón is calling out five hundred soldiers. They know your name. Run for the river, west, through the cane.', es: 'Un muchacho llega corriendo del camino, sin aliento. Ambrosio, esclavizado en la hacienda de Figueres, se lo contó todo a su amo. El alcalde de Bayamón está llamando a quinientos soldados. Saben tu nombre. Corre hacia el río, al oeste, por el cañaveral.' },
      onDone(api) {
        crowd.forEach(s => { s.visible = false; });
        if (!soldiersOut) { soldiersOut = true;
          [[15, 6, [[15.5, 4], [15.5, 30]]], [4, 3, [[4, 3.5], [43, 3.5]]], [3, 26, [[3.5, 30], [3.5, 10]]], [20, 30, [[5, 30.5], [42, 30.5]]], [31, 22, [[31.5, 29], [31.5, 5]]]]
            .forEach(([x, z, path]) => { const e = api.addEnemy(x, z, 'miliciano'); if (e) { e.path = path; e.pi = 0; e.wait = 0; } }); }
        api.playMusic('bombaYuba', true);
      } },
    { id: 'escape', type: 'reach', target: FORD, r: 1.6,
      text: { en: 'Escape to the river ford', es: 'Escapa al vado del río' },
      sub: { en: 'West through the cane. The soldiers are on every lane.', es: 'Al oeste por el cañaveral. Los soldados están en todos los caminos.' } }
  ],

  victory: {
    caption: { en: 'The Bayamón River, July 1821.', es: 'El río Bayamón, julio de 1821.' },
    alt: { en: 'A man wading across a moonlit river at night, cane fields behind him and dark mountains ahead', es: 'Un hombre cruzando un río bajo la luna, cañaverales detrás y montañas oscuras al frente' },
    title: { en: 'CIMARRÓN', es: 'CIMARRÓN' },
    text: {
      en: 'The rising set for the festival of Santiago never came. Ambrosio, enslaved by Miguel Figueres, told his master of the plan; the mayor of Bayamón called out 500 soldiers, and they hunted the conspirators down. Sixty-one enslaved people were imprisoned in Bayamón and San Juan. At trials that ended on August 15, 1821, seventeen were charged, and Mario and Narciso were executed. Marcos Xiorro escaped west; he was captured on August 14 in Mayagüez and tried separately, and the records leave his fate uncertain. But among the enslaved his name became a legend. More conspiracies followed, until slavery in Puerto Rico was abolished on March 22, 1873.',
      es: 'El levantamiento fijado para la fiesta de Santiago nunca llegó. Ambrosio, esclavizado por Miguel Figueres, le contó el plan a su amo; el alcalde de Bayamón llamó a 500 soldados, y persiguieron a los conspiradores. Sesenta y un esclavizados fueron encarcelados en Bayamón y San Juan. En juicios que terminaron el 15 de agosto de 1821, diecisiete fueron acusados, y Mario y Narciso fueron ejecutados. Marcos Xiorro escapó hacia el oeste; fue capturado el 14 de agosto en Mayagüez y juzgado aparte, y los documentos dejan incierto su destino. Pero entre los esclavizados su nombre se volvió leyenda. Siguieron más conspiraciones, hasta que la esclavitud en Puerto Rico fue abolida el 22 de marzo de 1873.'
    },
    source: { en: 'Guillermo A. Baralt, Esclavos rebeldes: conspiraciones y sublevaciones de esclavos en Puerto Rico, 1795–1873 (1982).', es: 'Guillermo A. Baralt, Esclavos rebeldes: conspiraciones y sublevaciones de esclavos en Puerto Rico, 1795–1873 (1982).' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(1821);
      for (let y = 0; y < 56; y++) r(y < 28 ? '#080c20' : '#121830', 0, y, W2, 1);
      for (let i = 0; i < 60; i++) r('#f0ecd0', U.rnd() * W2, U.rnd() * 30, 1, 1);
      g.fillStyle = '#e8e4c8'; g.beginPath(); g.arc(140, 18, 8, 0, 7); g.fill();
      // the mountains ahead, to the west
      for (let x = 0; x < W2; x++) r('#0a1410', x, 34 - 10 * Math.sin(x / 26 + 1) - 5 * Math.sin(x / 9), 1, 30);
      // the river, moonlight on it
      for (let y = 60; y < 96; y++) r(y < 62 ? '#1a2a3a' : '#141e2a', 0, y, W2, 1);
      for (let i = 0; i < 30; i++) r('#6a7a8a', 120 + (U.rnd() - .5) * 60, 62 + U.rnd() * 32, 6, 1);
      // the cane behind, on the near bank
      for (let x = 0; x < W2; x += 3) { const h = 20 + ((x * 7) % 9); r(x % 2 ? '#2a3a1e' : '#22301a', x, 120 - h, 2, h); }
      // a man wading across, a machete in his hand
      r('#141e2a', 84, 70, 22, 14); r('#2a1e16', 90, 60, 10, 14); r('#3a2418', 92, 52, 6, 8); r('#c8bca0', 89, 62, 12, 10);
      r('#3a2418', 101, 64, 6, 3); r('#9aa0a6', 106, 56, 2, 10); r('#9aa0a6', 107, 54, 2, 3);
      for (let i = 0; i < 6; i++) r('#4a5a6a', 80 + i * 6, 76 + (i % 2), 4, 1);
    }
  },
  defeat: { title: { en: 'CAUGHT', es: 'ATRAPADO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } },
  caught: {
    title: { en: 'CAUGHT', es: 'ATRAPADO' },
    text: { en: 'They caught you away from the barracón. Move through the furrows, where the cane hides you, and wait for the lantern to pass.', es: 'Te atraparon fuera del barracón. Muévete por los surcos, donde la caña te esconde, y espera a que pase el farol.' }
  }
};
});
