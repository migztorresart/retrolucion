/* Chapter: Adolfina vive. Tocones, Medianía Alta, Loíza. February 6, 2026.
   On February 6, 1980, Adolfina Villanueva Osorio, an Afro-Puerto Rican seamstress and mother of six, was shot and
   killed by police at her family's wooden house by the sea in Tocones, during an eviction ordered at a landowner's
   request. The community has never let the site be built on, and remembers her every year. In 2026 the anniversary
   was marked in Tocones with a short film premiere, poetry, and a community gathering; on anniversaries, flowers are
   laid at her tomb in Loíza's old municipal cemetery.
   This chapter is the anniversary: gather flowers, lay them at her tomb, set out chairs on the open ground where her
   house stood, light candles at dusk, and join the bomba circle. Nothing about her death is shown or played.
   The neighbors are composites; the streets and the cemetery are not surveys. */
Retro.stage('2026-loiza', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const LOT = { x: 19, z: 9.6 }, TOMB = { x: 33, z: 25.6 }, HALL = { x: 8.5, z: 17.4 };
const YARDS = [{ id: 'y1', x: 5.5, z: 15.4 }, { id: 'y2', x: 14.5, z: 15.4 }, { id: 'y3', x: 25.5, z: 15.4 }];
const CHAIRS = [16.6, 18.2, 19.8, 21.4].flatMap((x, i) => [{ id: 'ch' + i + 'a', x, z: 10.6 }, ...(i < 2 ? [{ id: 'ch' + i + 'b', x: x + .8, z: 11.6 }] : [])]);
let flowersTaken = 0, tombFlowers = [], candles = [], screenGlow = null, chairSprites = {}, dancers = [], crowd = [], said = 0;

/* ---------- textures ---------- */
// the houses of Tocones: wood and zinc, painted bright, a porch, a window
function houseTex(v) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g), w = ['#e8a050', '#58a8a0', '#e8d870', '#d87870', '#88b858'][v % 5];
  r(w, 0, 0, 32, 32); for (let x = 0; x < 32; x += 4) r(shade(w, -.12), x, 0, 1, 32); r('#a8acb0', 0, 0, 32, 4); r('#8a8e94', 0, 3, 32, 1);
  r('#3a2e22', 12, 14, 8, 18); r('#2a3a4a', 3, 12, 6, 6); r('#f3efe4', 3, 12, 6, 1); r('#2a3a4a', 23, 12, 6, 6); return tex(c);
}
// the old cemetery's whitewashed wall
function wallTex() { const c = cv(32, 24), g = c.getContext('2d'), r = R(g); r('#e8e4dc', 0, 0, 32, 24); speckle(g, 32, 24, '#e8e4dc', 30, .06); r('#c8c4bc', 0, 0, 32, 2); r('#b8b4ac', 0, 21, 32, 3); return tex(c); }
// the community hall
function hallTex() { const c = cv(32, 32), g = c.getContext('2d'), r = R(g); r('#f3e8c8', 0, 0, 32, 32); r('#c8302a', 0, 0, 32, 4); r('#3a2e22', 11, 14, 10, 18); g.fillStyle = '#1a1a1a'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CASA COMUNAL', 16, 9); return tex(c); }
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#5a3a24';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.skirt) { r(p.shirt, 9, 15, 14, 10); g.fillStyle = p.skirt; g.beginPath(); g.moveTo(9, 25); g.lineTo(23, 25); g.lineTo(30, 45); g.lineTo(2, 45); g.closePath(); g.fill(); }
  else if (p.dress) { r(p.dress, 8, 15, 16, 30); r(shade(p.dress, -.2), 18, 15, 6, 30); }
  else { r(p.pants || '#3a3a44', 11, 30, 4, 15); r(p.pants || '#3a3a44', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16); }
  const top = p.shirt || p.dress; r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); r(p.hair || '#141010', 11, 2, 10, 5);
  if (p.wrap) { r(p.wrap, 10, 0, 12, 6); r(shade(p.wrap, -.2), 10, 4, 12, 1); }
  if (p.gray) r('#c9c2b8', 11, 2, 10, 4);
  if (p.candle) { r('#f3efe4', 24, 20, 2, 6); r('#ffd860', 24, 17, 2, 3); }
  if (p.flowers) { r('#3a7a3a', 23, 18, 2, 8); r('#c8307a', 22, 15, 5, 4); r('#e8c040', 24, 16, 2, 2); }
  return tex(c);
}

return {
  seed: 1980,
  stageLabel: { en: 'Loíza<br>Feb 6, 2026', es: 'Loíza<br>6 feb 2026' },
  briefing: {
    en: 'Tocones, Medianía Alta, Loíza. February 6. On this day in 1980, Adolfina Villanueva Osorio was killed by police at her family\'s home by the sea, during an eviction. Her neighbors never let anyone build where her house stood. Today the community remembers her: gather flowers from the neighbors\' yards, lay them at her tomb, set out chairs on her land for tonight\'s film and poetry, light candles at dusk, and join the bomba.',
    es: 'Tocones, Medianía Alta, Loíza. 6 de febrero. Un día como hoy en 1980, Adolfina Villanueva Osorio murió a manos de la policía en la casa de su familia frente al mar, durante un desahucio. Sus vecinos nunca dejaron que nadie construyera donde estuvo su casa. Hoy la comunidad la recuerda: recoge flores en los patios de los vecinos, ponlas en su tumba, coloca sillas en su terreno para el cine y la poesía de esta noche, enciende velas al atardecer, y únete a la bomba.'
  },
  music: { intro: 'lament', play: 'bombaYuba', win: 'bombaYubaFull', lose: 'lament' },
  sky: { top: '#3a4a8a', horizon: '#f0a870', ridges: [] },
  fog: { color: '#d8b8a0', near: 12, far: 40 },
  noWeapon: true,
  loadSpots: [
    ...YARDS.map(y => ({ id: y.id, x: y.x, z: y.z, count: 1, when: ['flores'], label: { en: 'Take the flowers they offer', es: 'Coge las flores que te dan' } })),
    { id: 'sillas', x: HALL.x, z: HALL.z, count: 6, when: ['sillas'], label: { en: 'Take a folding chair', es: 'Coge una silla de tijera' } }
  ],
  loadMax: 3, loadOne: true, loadRadius: 1.6,
  placeSpots: CHAIRS, placeLabel: { en: 'Set the chair down', es: 'Pon la silla' }, placeRadius: 1.0,
  action: { cooldown: .26, sound: 'pull', label: api => ({ panteon: { en: 'Lay a flower', es: 'Pon una flor' }, velas: { en: 'Light a candle', es: 'Enciende una vela' }, bomba: { en: 'Drum', es: 'Toca' } })[api.objective] || { en: 'Greet', es: 'Saluda' } },

  intro: {
    name: { en: 'ADOLFINA VIVE', es: 'ADOLFINA VIVE' },
    alt: { en: 'An open stretch of ground by the sea between palms at dusk, a single candle burning on it', es: 'Un terreno abierto frente al mar entre palmas al atardecer, una sola vela encendida en él' },
    lines: [
      { en: 'February 6. Tocones, Medianía Alta, Loíza.', es: '6 de febrero. Tocones, Medianía Alta, Loíza.' },
      { en: 'On this day in 1980, Adolfina Villanueva Osorio was killed by police at her home by the sea, during an eviction.', es: 'Un día como hoy en 1980, Adolfina Villanueva Osorio murió a manos de la policía en su casa frente al mar, durante un desahucio.' },
      { en: 'Her house is gone. Her land is still open. Loíza remembers.', es: 'Su casa ya no está. Su terreno sigue abierto. Loíza recuerda.' }
    ],
    // no likeness: the open ground by the sea, palms, a candle at dusk
    lum(x, y) {
      let v = y < 60 ? .55 + y / 200 : .35;
      if (Math.hypot(x - 60, y - 58) < 9 && y < 58) v = .95;
      if (y >= 58 && y < 72) v = .45 + ((x * 5 + y * 3) % 7) * .02; if (y >= 72) v = .7 - (y - 72) / 160;
      [[14, 1], [104, -1]].forEach(([px, s]) => { if (Math.abs(x - px - (y - 70) * .12 * s) < 1.5 && y > 26 && y < 100) v = .1; for (let k = 0; k < 5; k++) { const a = -2.6 + k * .55; if (Math.abs((y - 26) - Math.tan(a) * (x - px)) < 1.4 && Math.abs(x - px) < 16 && Math.abs(y - 26) < 12) v = .1; } });
      if (Math.abs(x - 60) < 1.2 && y > 92 && y < 100) v = .9; if (Math.abs(x - 60) < .8 && y > 88 && y <= 92) v = 1;
      return v;
    }
  },

  // Legend: w sea, s sand, v the open ground where her house stood, g grass, d road (PR-187), y yards,
  // c cemetery ground, H houses, W cemetery wall, C community hall, X edge
  map: {
    W: 40, H: 34, fill: 'g', solid: 'HWCX', block: 'w', hidden: 'X',
    heights: { H: 1.5, W: .9, C: 1.6 },
    layout(G) {
      G.rect(1, 1, 38, 5, 'w'); G.rect(1, 6, 38, 8, 's');
      G.rect(16, 8, 23, 12, 'v');
      G.rect(1, 13, 38, 14, 'd');
      [[2, 16, 4, 19], [11, 16, 13, 19], [22, 16, 24, 19], [27, 9, 30, 11], [5, 9, 8, 11]].forEach(([a, b, c, d]) => G.rect(a, b, c, d, 'H'));
      G.rect(5, 15, 6, 15, 'y'); G.rect(14, 15, 15, 15, 'y'); G.rect(25, 15, 26, 15, 'y');
      G.rect(6, 18, 10, 21, 'C'); G.rect(8, 17, 9, 17, 'y');
      G.rect(27, 20, 38, 31, 'c'); G.rect(27, 20, 38, 20, 'W'); G.rect(27, 31, 38, 31, 'W'); G.rect(27, 20, 27, 31, 'W'); G.rect(38, 20, 38, 31, 'W'); G.rect(31, 20, 32, 20, 'c');
      G.rect(31, 15, 32, 19, 'd');
      G.border('X');
    },
    wallKey(x, y, di, G) { const ch = G.grid[y][x]; if (ch === 'H') return 'H_' + ((x * 3 + y) % 5); return ch + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 's') { r('#e8d8b0', px, py, T, T); speckle(g, T, T, '#e8d8b0', 8, .12, px, py); }
      else if (ch === 'w') { r('#2a6a8a', px, py, T, T); r('#4a8aaa', px + rnd() * 10, py + rnd() * 14, 5, 1); }
      else if (ch === 'v') { r('#a8b878', px, py, T, T); for (let i = 0; i < 4; i++) r('#6a8a4a', px + rnd() * 12, py + rnd() * 12, 3, 3); }
      else if (ch === 'd') { r('#4a4a4e', px, py, T, T); speckle(g, T, T, '#4a4a4e', 10, .12, px, py); }
      else if (ch === 'y') { r('#9a8a68', px, py, T, T); }
      else if (ch === 'c') { r('#b8b098', px, py, T, T); if ((px / T + py / T) % 3 === 0) r('#a8a088', px + 2, py + 2, T - 4, T - 4); }
      else { r('#7a9a4a', px, py, T, T); speckle(g, T, T, '#7a9a4a', 10, .15, px, py); }
    }
  },

  textures() {
    const T = {};
    for (let v = 0; v < 5; v++) T['H_' + v] = houseTex(v);
    T.W_0 = wallTex(); T.C_0 = hallTex(); T.X_0 = T.H_0;
    // palms, sea grape, trinitaria in the yards, the tomb, a candle, the folding chair, the screen
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); r('#6a5a44', 15, 20, 3, 44); g.fillStyle = '#3a7a3a'; for (let k = 0; k < 6; k++) { g.save(); g.translate(16, 20); g.rotate(-1.4 + k * .56); g.fillRect(0, -1.5, 16, 3); g.restore(); } T.palm = tex(c); }
    { const c = cv(32, 24), g = c.getContext('2d'); for (let i = 0; i < 26; i++) { g.fillStyle = ['#3a6a2a', '#4a7a32', '#5a8a3a'][i % 3]; g.beginPath(); g.arc(4 + rnd() * 24, 6 + rnd() * 16, 3.5, 0, 7); g.fill(); } T.uva = tex(c); }
    { const c = cv(24, 24), g = c.getContext('2d'); for (let i = 0; i < 30; i++) { g.fillStyle = i % 4 ? '#c8307a' : '#3a6a2a'; g.fillRect(2 + rnd() * 20, 2 + rnd() * 20, 3, 3); } T.trinitaria = tex(c); }
    { const c = cv(32, 32), g = c.getContext('2d'), r = R(g); r('#e8e4dc', 4, 10, 24, 22); r('#d8d4cc', 2, 8, 28, 3); r('#c8c4bc', 4, 28, 24, 4); r('#b8b4ac', 14, 14, 4, 8); r('#b8b4ac', 11, 17, 10, 2); T.tumba = tex(c); }
    { const c = cv(8, 16), g = c.getContext('2d'), r = R(g); r('#f3efe4', 3, 6, 2, 10); r('#ffd860', 3, 2, 2, 4); r('#fff8c0', 3, 3, 1, 2); T.vela = tex(c); }
    { const c = cv(16, 16), g = c.getContext('2d'), r = R(g); r('#8a8e94', 3, 2, 10, 2); r('#5a5e64', 3, 2, 1, 14); r('#5a5e64', 12, 2, 1, 14); r('#8a8e94', 3, 8, 10, 2); T.silla = tex(c); }
    { const c = cv(48, 32), g = c.getContext('2d'), r = R(g); r('#6b4a2e', 2, 0, 2, 32); r('#6b4a2e', 44, 0, 2, 32); r('#f3efe4', 4, 2, 40, 22); T.pantalla = tex(c); }
    { const c = cv(48, 32), g = c.getContext('2d'), r = R(g); r('#6b4a2e', 2, 0, 2, 32); r('#6b4a2e', 44, 0, 2, 32); r('#fff4c8', 4, 2, 40, 22); r('#e8c890', 10, 8, 10, 10); r('#c8a070', 26, 10, 12, 8); T.pantallaOn = tex(c); }
    { const c = cv(16, 24), g = c.getContext('2d'), r = R(g); r('#8a5a3a', 2, 4, 12, 18); for (let y = 6; y < 22; y += 4) r('#5a3a24', 2, y, 12, 1); r('#e8d8b0', 1, 2, 14, 3); T.barril = tex(c); }
    { const c = cv(8, 96), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, 'rgba(255,240,180,0)'); gr.addColorStop(1, 'rgba(255,225,140,.75)'); g.fillStyle = gr; g.fillRect(1, 0, 6, 96); T.beam = tex(c); }
    const looks = [{ shirt: '#f3efe4', skirt: '#e8e0d0', wrap: '#f3efe4', skin: '#4a2e1e' }, { shirt: '#c8302a', pants: '#2a2a30', skin: '#5a3a24' }, { dress: '#e8c040', skin: '#6b4226' }, { shirt: '#2f6f5a', pants: '#e8e0c8', skin: '#4a2e1e', gray: true },
      { shirt: '#f3efe4', pants: '#3a3a44', skin: '#3a2418', candle: true }, { dress: '#c8a0d8', skin: '#5a3a24', candle: true }];
    looks.forEach((p, i) => { T['n' + i] = personTex(p); });
    T.bailadora = personTex({ shirt: '#f3efe4', skirt: '#f3efe4', wrap: '#c8302a', skin: '#4a2e1e' });
    return T;
  },
  decor: [
    ...[[3, 7], [10, 6.6], [14, 7.4], [25, 7.2], [31, 6.8], [36, 7.4]].map(([x, z]) => ({ tex: 'palm', x, z, w: 1.4, h: 2.8 })),
    { tex: 'uva', x: 16.6, z: 8.6, w: 1.2, h: .8 }, { tex: 'uva', x: 22.4, z: 8.8, w: 1.2, h: .8 },
    ...YARDS.map(y => ({ tex: 'trinitaria', x: y.x + .9, z: y.z, w: .9, h: .9 })),
    { tex: 'tumba', x: TOMB.x, z: TOMB.z - .6, w: 1.4, h: 1.4 },
    ...[[29.5, 23], [35.5, 23], [29.5, 28.5], [35.5, 28.5]].map(([x, z]) => ({ tex: 'tumba', x, z, w: 1.1, h: 1.1 })),
    { tex: 'barril', x: 17.4, z: 12.4, w: .5, h: .7 }, { tex: 'barril', x: 18.2, z: 12.4, w: .5, h: .7 }
  ],

  setup(api) {
    screenGlow = api.makeSprite(api.wallTex('pantalla'), 2.2, 1.5, 19, 8.6, 1.0);
    for (let k = 0; k < 8; k++) { const s = api.makeSprite(api.wallTex('vela'), .14, .3, TOMB.x - .7 + (k % 4) * .45, TOMB.z - .05 + Math.floor(k / 4) * .2, .15); s.material.map = api.wallTex('trinitaria'); s.scale.set(.32, .32, 1); s.visible = false; tombFlowers.push(s); }
    for (let k = 0; k < 16; k++) { const s = api.makeSprite(api.wallTex('vela'), .14, .3, 16.4 + (k % 8) * .9, 9.0 - Math.floor(k / 8) * .5 + (k % 2) * .1, .15); s.visible = false; candles.push(s); }
    CHAIRS.forEach(ch => { chairSprites[ch.id] = api.makeSprite(api.wallTex('silla'), .5, .5, ch.x, ch.z, .25); chairSprites[ch.id].visible = false; });
    dancers = [api.makeSprite(api.wallTex('bailadora'), .7, 1.05, 19.2, 11.0)]; dancers[0].visible = false;
    for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; const s = api.makeSprite(api.wallTex('n' + (k % 6)), .7, 1.05, 19.2 + Math.cos(a) * 2.6, 11.0 + Math.sin(a) * 1.6); s.visible = false; crowd.push(s); }
  },
  reset(api) {
    said = 0; flowersTaken = 0; tombFlowers.forEach(s => { s.visible = false; }); candles.forEach(s => { s.visible = false; });
    Object.values(chairSprites).forEach(s => { s.visible = false; }); dancers.forEach(s => { s.visible = false; }); crowd.forEach(s => { s.visible = false; });
    if (screenGlow) { screenGlow.material.map = api.wallTex('pantalla'); screenGlow.material.needsUpdate = true; }
  },
  onLoad(l, api) {
    if (l.id.startsWith('y')) flowersTaken++;
    if (l.id.startsWith('y')) api.say([{ en: '"Take these for her. Every year."', es: '"Llévale estas. Todos los años."' }, { en: '"From my trinitaria. She loved flowers by the door."', es: '"De mi trinitaria. A ella le gustaban las flores en la puerta."' }, { en: '"Tell her Loíza hasn\'t forgotten."', es: '"Dile que Loíza no se ha olvidado."' }][Math.min(2, flowersTaken - 1)] || { en: '"For Adolfina."', es: '"Para Adolfina."' });
  },
  onPlace(ch, api) { if (chairSprites[ch.id]) chairSprites[ch.id].visible = true; },

  hudRight: c => api.objective === 'flores' ? { label: { en: 'Flowers', es: 'Flores' }, value: `${c.carry}/3` } : api.objective === 'sillas' ? { label: { en: 'Chairs', es: 'Sillas' }, value: `${c.placed}/6` } : { label: { en: 'Loíza', es: 'Loíza' }, value: '2026' },

  drawWeapon(g, { kick, bx, by }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#5a3a24', k = kick * 8 | 0, o = api.objective;
    if ((o === 'flores' || o === 'panteon') && api.carry > 0) { r('#3a7a3a', 44 + ox, 30 + oy - k, 3, 24); r('#3a7a3a', 40 + ox, 34 + oy - k, 2, 20); for (let i = 0; i < 9; i++) r(i % 3 ? '#c8307a' : '#e8c040', 34 + (i % 3) * 8 + ox, 22 + Math.floor(i / 3) * 6 + oy - k, 6, 5); }
    if (o === 'sillas' && api.carry > 0) { r('#8a8e94', 30 + ox, 26 + oy, 36, 4); r('#5a5e64', 32 + ox, 26 + oy, 3, 30); r('#5a5e64', 61 + ox, 26 + oy, 3, 30); r('#8a8e94', 30 + ox, 40 + oy, 36, 4); }
    if (o === 'velas') { r('#f3efe4', 47 + ox, 34 + oy - k, 4, 18); r('#ffd860', 47 + ox, 28 + oy - k, 4, 6); r('#fff8c0', 48 + ox, 30 + oy - k, 2, 3); }
    r(skin, 30 + ox, 52 + oy - k, 12, 14); r(skin, 56 + ox, 52 + oy - k, 12, 14); r('#c8302a', 28 + ox, 64 + oy - k, 16, 8); r('#c8302a', 54 + ox, 64 + oy - k, 16, 8);
  },

  start: { x: 8, z: 13.6, yaw: Math.PI / 2, ammo: 0 },
  enemies: [], pickups: [],

  npcs: [
    { id: 'vecina', x: 20.6, z: 13.6, name: { en: 'An elder of Tocones', es: 'Una anciana de Tocones' }, draw: () => personTex({ shirt: '#f3efe4', skirt: '#e8e0d0', wrap: '#f3efe4', skin: '#4a2e1e', gray: true }),
      lines: [
        { en: 'I was a girl in 1980. Her house was right there, facing the water. Wood and zinc, and her sewing machine by the window.', es: 'Yo era una nena en el 1980. Su casa estaba ahí mismito, mirando al agua. Madera y zinc, y su máquina de coser al lado de la ventana.' },
        { en: 'They tried to build here after. We never let them. That land stays open. It\'s hers.', es: 'Después trataron de construir aquí. Nunca los dejamos. Ese terreno se queda abierto. Es de ella.' }
      ],
      card: {
        title: { en: 'Tocones, 1980', es: 'Tocones, 1980' },
        text: {
          en: 'Adolfina Villanueva Osorio, a 34-year-old Afro-Puerto Rican seamstress and mother of six, lived with her husband Agustín Carrasquillo Pinet, a fisherman, in a wooden house by the sea in Tocones. A landowner obtained a court order to evict the family and demolish the house. On February 6, 1980, about sixteen police officers and five court marshals came to carry it out, and Adolfina was shot and killed. The police said she held a machete; her husband said she was not armed. A month later the Secretary of Justice found that the police had exceeded their authority and used excessive force. A jury acquitted the sergeant charged, and no one was ever held responsible.',
          es: 'Adolfina Villanueva Osorio, costurera afropuertorriqueña de 34 años y madre de seis, vivía con su esposo Agustín Carrasquillo Pinet, pescador, en una casa de madera frente al mar en Tocones. Un terrateniente consiguió una orden judicial para desalojar a la familia y demoler la casa. El 6 de febrero de 1980, unos dieciséis policías y cinco alguaciles llegaron a ejecutarla, y Adolfina murió baleada. La policía dijo que tenía un machete; su esposo dijo que no estaba armada. Un mes después, el secretario de Justicia concluyó que la policía se había excedido en su autoridad y en el uso de la fuerza. Un jurado absolvió al sargento acusado, y nadie fue responsabilizado jamás.'
        },
        source: { en: 'El Nuevo Día (2010); Primera Hora (2022); El Post Antillano (2021); Museo de Historia, Antropología y Arte, UPR (CUCRE poster, 1980).', es: 'El Nuevo Día (2010); Primera Hora (2022); El Post Antillano (2021); Museo de Historia, Antropología y Arte, UPR (cartel del CUCRE, 1980).' }
      } },
    { id: 'poeta', x: 17.2, z: 11.0, name: { en: 'A young poet from Loíza', es: 'Una joven poeta de Loíza' }, draw: () => personTex({ dress: '#e8c040', skin: '#5a3a24' }),
      lines: [
        { en: 'Tonight there\'s a short film about her, and then we read. Poems, names, the date.', es: 'Esta noche hay un cortometraje sobre ella, y después leemos. Poemas, nombres, la fecha.' },
        { en: 'What they took from her was a home. People here are still fighting for the same thing.', es: 'Lo que le quitaron fue un hogar. La gente aquí todavía lucha por lo mismo.' }
      ],
      card: {
        title: { en: 'Prohibido olvidar', es: 'Prohibido olvidar' },
        text: {
          en: 'Every February 6, Loíza remembers Adolfina. On anniversaries her family and supporters have laid flowers at her tomb in the town\'s old municipal cemetery; her sister Marta has called her a symbol of struggle, a warrior. In 2021 Loíza\'s Municipal Legislature asked the island legislature to name a stretch of road PR-187 for her. On February 6, 2026, the community of Tocones gathered for a short film premiere, poetry, and an evening together. The neighbors have never let anyone build on the site of her house.',
          es: 'Cada 6 de febrero, Loíza recuerda a Adolfina. En los aniversarios, su familia y quienes la apoyan han puesto flores en su tumba en el cementerio municipal viejo del pueblo; su hermana Marta la ha llamado símbolo de lucha, una guerrera. En 2021, la Legislatura Municipal de Loíza le pidió a la Asamblea Legislativa nombrar un tramo de la PR-187 en su honor. El 6 de febrero de 2026, la comunidad de Tocones se reunió para el estreno de un cortometraje, poesía y una noche juntos. Los vecinos nunca han dejado que nadie construya donde estuvo su casa.'
        },
        source: { en: 'Primera Hora (2022); NotiCel (2021); El Post Antillano (2026); "Killing of Adolfina Villanueva Osorio", Wikipedia.', es: 'Primera Hora (2022); NotiCel (2021); El Post Antillano (2026); "Killing of Adolfina Villanueva Osorio", Wikipedia.' }
      } },
    { id: 'tocador', x: 18.8, z: 12.9, name: { en: 'A bomba drummer', es: 'Un tocador de bomba' }, draw: () => personTex({ shirt: '#2f6f5a', pants: '#e8e0c8', skin: '#4a2e1e' }),
      lines: [
        { en: 'When the candles are lit, we play. In Loíza, bomba is how we talk to the ones who are gone.', es: 'Cuando se enciendan las velas, tocamos. En Loíza, la bomba es como le hablamos a los que se fueron.' },
        { en: 'You take the barril. Follow the dancer: she leads, you answer.', es: 'Tú coges el barril. Sigue a la bailadora: ella manda, tú contestas.' }
      ],
      card: {
        title: { en: 'Bomba in Loíza', es: 'La bomba en Loíza' },
        text: {
          en: 'Loíza, on the north coast, is one of the centers of Afro-Puerto Rican culture, home of bomba and of the Fiestas de Santiago Apóstol with their vejigantes. In bomba the dancer leads and the lead drummer, the primo or subidor, answers each of her movements with a beat.',
          es: 'Loíza, en la costa norte, es uno de los centros de la cultura afropuertorriqueña, cuna de la bomba y de las Fiestas de Santiago Apóstol con sus vejigantes. En la bomba, la bailadora manda y el tocador principal, el primo o subidor, le contesta cada movimiento con un golpe.'
        },
        source: { en: 'General histories of Puerto Rican bomba and of Loíza.', es: 'Historias generales de la bomba puertorriqueña y de Loíza.' }
      } }
  ],

  objectives: [
    { id: 'flores', type: 'load', count: 3, target: YARDS[0],
      text: { en: 'Gather flowers from the neighbors', es: 'Recoge flores de los vecinos' }, sub: c => ({ en: `${c.loaded}/3 yards along the road`, es: `${c.loaded}/3 patios por la carretera` }),
      done: { en: 'Your arms full of trinitaria. Now to the old cemetery, to her tomb.', es: 'Los brazos llenos de trinitaria. Ahora al cementerio viejo, a su tumba.' } },
    { id: 'panteon', type: 'hold', press: 6, seconds: 3, target: { x: TOMB.x, z: TOMB.z + .6 }, r: 1.6,
      text: { en: 'Lay the flowers at her tomb', es: 'Pon las flores en su tumba' }, sub: { en: 'In the old cemetery, past the road', es: 'En el cementerio viejo, cruzando la carretera' },
      onPress(p, api) { const n = Math.round(p * tombFlowers.length); tombFlowers.forEach((s, i) => { s.visible = i < n; }); },
      done: { en: 'The flowers are laid. Back to Tocones: the film is tonight, on her land, and there are chairs to set out.', es: 'Las flores están puestas. De vuelta a Tocones: el cine es esta noche, en su terreno, y hay sillas que poner.' },
      onDone(api) { api.setCarry(0); } },
    { id: 'sillas', type: 'place', count: 6, target: CHAIRS[0],
      how: { en: 'Take folding chairs from the community hall, two at a time, and set them in rows on the open ground facing the screen. Use E.', es: 'Coge sillas de tijera en la casa comunal, dos a la vez, y ponlas en filas en el terreno abierto mirando a la pantalla. Usa E.' },
      text: { en: 'Set out chairs for the film', es: 'Pon sillas para el cine' }, sub: c => ({ en: `${c.placed}/6 chairs, facing the screen on her land`, es: `${c.placed}/6 sillas, mirando a la pantalla en su terreno` }),
      done: { en: 'The sun is going down over the water. Light the candles along the edge of her land.', es: 'El sol baja sobre el agua. Enciende las velas en el borde de su terreno.' } },
    { id: 'velas', type: 'hold', press: 10, seconds: 3, target: { x: 19.5, z: 9.4 }, r: 2.2,
      text: { en: 'Light the candles at dusk', es: 'Enciende las velas al atardecer' }, sub: c => ({ en: `Candles lit: ${Math.round(c.progress * 16)}`, es: `Velas encendidas: ${Math.round(c.progress * 16)}` }),
      onPress(p, api) { const n = Math.round(p * candles.length); candles.forEach((s, i) => { s.visible = i < n; }); },
      done: { en: 'The screen lights up. The film, the poems, her name read out loud. Then the drums.', es: 'La pantalla se enciende. El cortometraje, los poemas, su nombre en voz alta. Después, los tambores.' },
      onDone(api) { if (screenGlow) { screenGlow.material.map = api.wallTex('pantallaOn'); screenGlow.material.needsUpdate = true; } dancers.forEach(s => { s.visible = true; }); crowd.forEach((s, i) => { s.visible = i < 10; }); api.playMusic('bombaYubaFull', true); } },
    { id: 'bomba', type: 'hold', press: 14, seconds: 3, pressSound: 'drum', target: { x: 18.2, z: 12.0 }, r: 1.8,
      text: { en: 'Play the barril for the dancer', es: 'Toca el barril para la bailadora' }, sub: c => ({ en: `The circle: ${10 + Math.round(c.progress * 14)} people`, es: `El batey: ${10 + Math.round(c.progress * 14)} personas` }),
      onPress(p, api) {
        const n = 10 + Math.round(p * 14); crowd.forEach((s, i) => { s.visible = i < n; });
        const L = [{ en: 'The dancer lifts her skirt and turns. You answer with the barril.', es: 'La bailadora levanta la falda y gira. Le contestas con el barril.' },
          { en: 'Someone calls out: "¡Adolfina!" The circle answers: "¡Presente!"', es: 'Alguien grita: "¡Adolfina!" El batey contesta: "¡Presente!"' },
          { en: '"¡Adolfina vive!" The whole barrio sings it back.', es: '"¡Adolfina vive!" Todo el barrio lo canta de vuelta.' }];
        const k = Math.min(2, Math.floor(p * 3 - .01)); if (k >= said && p > .05) { api.say(L[k]); said = k + 1; }
      } }
  ],

  victory: {
    caption: { en: 'Tocones, Loíza. February 6.', es: 'Tocones, Loíza. 6 de febrero.' },
    alt: { en: 'Night on the open ground by the sea: rows of candles, a glowing screen between two posts, chairs, a bomba circle with a dancer in white, palms against the stars', es: 'De noche en el terreno abierto frente al mar: filas de velas, una pantalla encendida entre dos postes, sillas, un batey de bomba con una bailadora de blanco, palmas contra las estrellas' },
    title: { en: '¡ADOLFINA VIVE!', es: '¡ADOLFINA VIVE!' },
    text: {
      en: 'On February 6, 1980, Adolfina Villanueva Osorio, 34, was shot and killed by police in Tocones, Loíza, as they carried out a court order to evict her family and demolish their home by the sea. The Secretary of Justice later found that the police had used excessive force; a jury acquitted the sergeant charged, and no one was held responsible. She became a symbol of the struggle of Loíza\'s communities for their land, their Afro-Puerto Rican culture, and the right to a decent home, and her neighbors have never let anyone build on the site of her house. Every February 6, Loíza says her name. The neighbors in this chapter are composites; the day is drawn from how the community has remembered her, including the 2026 gathering in Tocones.',
      es: 'El 6 de febrero de 1980, Adolfina Villanueva Osorio, de 34 años, murió baleada por la policía en Tocones, Loíza, mientras ejecutaban una orden judicial para desalojar a su familia y demoler su casa frente al mar. El secretario de Justicia concluyó luego que la policía usó fuerza excesiva; un jurado absolvió al sargento acusado, y nadie fue responsabilizado. Se convirtió en símbolo de la lucha de las comunidades de Loíza por su tierra, su cultura afropuertorriqueña y el derecho a una vivienda digna, y sus vecinos nunca han dejado que nadie construya donde estuvo su casa. Cada 6 de febrero, Loíza dice su nombre. Los vecinos de este capítulo son personajes compuestos; el día está tomado de cómo la comunidad la ha recordado, incluido el encuentro de 2026 en Tocones.'
    },
    source: { en: 'El Nuevo Día (2010); Primera Hora (2022); NotiCel (2021); El Post Antillano (2021, 2026); Museo de Historia, Antropología y Arte, UPR; Yvonne Denis Rosario, "Desahucio en el palmar", in Capá prieto.', es: 'El Nuevo Día (2010); Primera Hora (2022); NotiCel (2021); El Post Antillano (2021, 2026); Museo de Historia, Antropología y Arte, UPR; Yvonne Denis Rosario, "Desahucio en el palmar", en Capá prieto.' },
    draw(g, U) {
      const W2 = 192, r = R(g); U.reseed(1980);
      ['#0a0e22', '#141a36', '#1e2648'].forEach((c, i) => r(c, 0, i * 16, W2, 16)); for (let i = 0; i < 50; i++) r('#f3efe4', U.rnd() * W2, U.rnd() * 46, 1, 1);
      r('#1a3a5a', 0, 48, W2, 14); for (let i = 0; i < 14; i++) r('#3a6a8a', U.rnd() * W2, 50 + U.rnd() * 10, 6, 1);
      r('#3a3428', 0, 62, W2, 58);
      [[12, 1], [176, -1]].forEach(([x, s]) => { r('#2a2218', x, 20, 2, 46); g.fillStyle = '#16261a'; for (let k = 0; k < 6; k++) { g.save(); g.translate(x + 1, 20); g.rotate(-1.4 + k * .56); g.fillRect(0, -1, 16 * s, 2); g.restore(); } });
      r('#6b4a2e', 74, 50, 2, 28); r('#6b4a2e', 116, 50, 2, 28); r('#fff4c8', 76, 52, 40, 18); const gl = g.createRadialGradient(96, 61, 4, 96, 61, 44); gl.addColorStop(0, 'rgba(255,240,190,.3)'); gl.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gl; g.fillRect(40, 30, 112, 70);
      for (let k = 0; k < 18; k++) { const x = 30 + k * 8, y = 82; r('#f3efe4', x, y, 2, 5); r('#ffd860', x, y - 3, 2, 3); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = 96 + Math.cos(a) * 34, y = 100 + Math.sin(a) * 9; r(['#f3efe4', '#c8302a', '#e8c040', '#2f6f5a'][i % 4], x, y, 5, 9); r(['#4a2e1e', '#5a3a24', '#3a2418'][i % 3], x + 1, y - 4, 3, 4); }
      g.fillStyle = '#f3efe4'; g.beginPath(); g.moveTo(92, 96); g.lineTo(100, 96); g.lineTo(106, 110); g.lineTo(86, 110); g.closePath(); g.fill(); r('#4a2e1e', 94, 88, 4, 5); r('#c8302a', 93, 86, 6, 3);
    }
  },
  defeat: { title: { en: '', es: '' }, text: { en: '', es: '' } }
};
});
