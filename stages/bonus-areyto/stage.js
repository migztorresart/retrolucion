/* Bonus: El areyto de la memoria. Unlocked when every history card in the game has been collected.
   For the Taíno, the areyto (song and dance led by the cacique, with the mayohuacán drum and maracas) was how the
   history of the people was kept and passed on. In this bonus, a dream outside time like the Ghost of Colón, the
   people of the whole game gather in a batey at night: you keep the rhythm, and each one steps into the circle.
   The names are the finale's roll call (stages/libre), nothing new is said about anyone. The gathering is imagined.
   Rhythm: a ring pulses on each beat of the drum; taps on the beat count, taps off it don't. */
Retro.stage('bonus-areyto', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const C = { x: 15, z: 14 };                                   // the center of the batey: the drum
const BEAT = .64;                                             // seconds per beat
const NAMES = [
  ['Agüeybaná II', '1511'], [{ en: 'The Taíno of Guaynía', es: 'Los taínos de Guaynía' }, '1511'],
  ['Marcos Xiorro', '1821'], [{ en: 'Mario and Narciso', es: 'Mario y Narciso' }, '1821'],
  ['Ramón Emeterio Betances', '1868'], ['Mariana Bracetti', '1868'], ['Manuel Rojas', '1868'], ['Lola Rodríguez de Tió', '1868'],
  ['Fidel Vélez', '1897'], ['José "Águila Blanca" Maldonado', '1897'],
  [{ en: 'The children of Carlisle', es: 'Los niños de Carlisle' }, '1898'],
  [{ en: 'The dead of Río Piedras', es: 'Los muertos de Río Piedras' }, '1935'], [{ en: 'The dead of the Ponce Massacre', es: 'Los muertos de la Masacre de Ponce' }, '1937'],
  ['Pedro Albizu Campos', '1891–1965'], ['Blanca Canales', '1950'],
  [{ en: 'Heriberto Castro and the dead of Utuado', es: 'Heriberto Castro y los muertos de Utuado' }, '1950'], ['Vidal Santiago Díaz', '1950'],
  ['Lolita Lebrón', '1919–2010'], [{ en: 'Felipe Luciano and the Young Lords', es: 'Felipe Luciano y los Young Lords' }, '1969'],
  ['Gloria Cruz', '1970'], ['Cleo Silvers', '1970'], ['Carmen Rodríguez', '1970'],
  [{ en: 'The people of Culebra', es: 'El pueblo de Culebra' }, '1970'],
  [{ en: 'The occupiers of the Statue of Liberty', es: 'Los ocupantes de la Estatua de la Libertad' }, '1977'],
  [{ en: 'Arnaldo Darío Rosado and Carlos Soto Arriví', es: 'Arnaldo Darío Rosado y Carlos Soto Arriví' }, '1978'],
  ['Carlos "Taso" Zenón', '1979'], ['Ángel Rodríguez Cristóbal', '1979'],
  ['David Sanes Rodríguez', '1999'], ['Ismael Guadalupe', '1999'],
  [{ en: 'The 4,645 of María', es: 'Los 4,645 de María' }, '2017'],
  [{ en: 'The people of the Verano', es: 'El pueblo del Verano' }, '2019'],
  [{ en: 'The neighbors of Barrio Obrero', es: 'Los vecinos de Barrio Obrero' }, '2026'],
  [{ en: 'The jíbaros, always', es: 'Los jíbaros, siempre' }, '']
];
const nm = (v, l) => typeof v === 'string' ? v : v[l];
let figures = [], torchGlow = [], ring = null, beatT = 0, beatN = 0, lastIdx = -1, lostIdx = -1, pulse = 0, missT = 0, called = 0, fire = null;
// for testing: where the beat is
window.__areyto = () => ({ phase: beatT / BEAT, beat: BEAT });

/* ---------- textures ---------- */
// a figure in the circle: a silhouette against the torchlight, warm light on one edge, a small sign of who they were
function figureTex(kind) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), D = '#1c1626', L = '#c8783a';
  r('rgba(0,0,0,.35)', 8, 45, 16, 3);
  if (kind === 'skirt') { r(D, 9, 15, 14, 10); g.fillStyle = D; g.beginPath(); g.moveTo(9, 25); g.lineTo(23, 25); g.lineTo(28, 45); g.lineTo(4, 45); g.closePath(); g.fill(); }
  else { r(D, 11, 30, 4, 15); r(D, 17, 30, 4, 15); r(D, 9, 15, 14, 16); }
  r(D, 6, 16, 3, 11); r(D, 23, 16, 3, 11); r(D, 12, 5, 8, 10);
  if (kind === 'pava') { r(D, 7, 4, 18, 2); r(D, 11, 1, 10, 4); }          // the jíbaro's straw hat
  if (kind === 'beret') { r(D, 10, 2, 13, 4); r(D, 19, 1, 4, 2); }          // the Young Lords' beret
  if (kind === 'feather') { r(D, 14, 0, 2, 6); r(D, 12, 1, 2, 3); }         // a Taíno cacique's plume
  if (kind === 'braid') { r(D, 19, 7, 3, 16); }                             // a long braid
  if (kind === 'wrap') { r(D, 11, 1, 10, 6); }                              // a head wrap
  // the torchlight on one edge
  r(L, 23, 16, 1, 11); r(L, 20, 5, 1, 10); r(L, 22, 15, 1, 16); if (kind !== 'skirt') r(L, 20, 30, 1, 15); else r(L, 24, 26, 1, 18);
  return tex(c);
}
// the forest around the batey, at night
function forestTex() { const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#0e1a16', 0, 0, 32, 48); for (let i = 0; i < 40; i++) { g.fillStyle = ['#13241c', '#18301f', '#0a140f'][i % 3]; g.beginPath(); g.arc(rnd() * 32, rnd() * 36, 3 + rnd() * 5, 0, 7); g.fill(); } r('#1a120c', 6, 30, 3, 18); r('#1a120c', 22, 26, 3, 22); return tex(c); }

return {
  seed: 1500,
  bonus: true,
  stageLabel: { en: 'Bonus<br>The areyto', es: 'Bonus<br>El areyto' },
  briefing: {
    en: 'You collected every story in this game. Now they come to you. A batey at night, the torches lit, the drum in the center. For the Taíno, the areyto was how a people remembered: song, dance, and the names of those who came before. Keep the rhythm, and everyone you met on this journey will step into the circle.',
    es: 'Reuniste cada historia de este juego. Ahora vienen a ti. Un batey de noche, las antorchas encendidas, el tambor en el centro. Para los taínos, el areyto era la manera en que un pueblo recordaba: canto, baile y los nombres de quienes vinieron antes. Lleva el ritmo, y todas las personas que conociste en este viaje entrarán al círculo.'
  },
  music: { intro: 'cemi', play: 'fotuto', win: 'areitoFast', lose: 'cemi' },
  sky: { top: '#0a0e22', horizon: '#2a2440', ridges: [['#0e1a16', 120, 12, 3]] },
  fog: { color: '#141224', near: 8, far: 30 },
  noWeapon: true,
  action: { cooldown: .14, sound: 'sweep', label: () => ({ en: 'Drum', es: 'Toca' }) },

  intro: {
    name: { en: 'THE AREYTO OF MEMORY', es: 'EL AREYTO DE LA MEMORIA' },
    alt: { en: 'A circle of figures in silhouette around a fire at night, torches around them, a great ceiba tree behind', es: 'Un círculo de figuras en silueta alrededor de un fuego de noche, con antorchas alrededor y una gran ceiba detrás' },
    lines: [
      { en: 'Every card, found. Every story, kept.', es: 'Cada tarjeta, encontrada. Cada historia, guardada.' },
      { en: 'For the Taíno, the areyto was how a people remembered.', es: 'Para los taínos, el areyto era la manera en que un pueblo recordaba.' },
      { en: 'Tonight, the circle is for everyone you met.', es: 'Esta noche, el círculo es para todas las personas que conociste.' }
    ],
    lum(x, y) {
      let v = .12 + y / 900;
      if (Math.hypot(x - 60, y - 40) < 30 && y < 70) v = Math.max(v, .2 - Math.hypot(x - 60, y - 40) / 300);   // the ceiba's crown
      if (Math.abs(x - 60) < 4 && y >= 50 && y < 80) v = .14;
      const glow = Math.max(0, 1 - Math.hypot(x - 60, (y - 88) * 1.8) / 40); v = Math.max(v, .15 + glow * .7);  // the fire's glow on the ground
      if (Math.hypot(x - 60, (y - 86) * 1.4) < 5) v = .97;                                                     // the fire
      for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8, fx = 60 + Math.cos(a) * 40, fy = 92 + Math.sin(a) * -14;   // the circle of figures
        if (Math.abs(x - fx) < 3 && y > fy - 14 && y < fy) v = .06; if (Math.hypot(x - fx, y - fy + 16) < 3) v = .06; }
      return v;
    }
  },

  map: {
    W: 30, H: 30, fill: 'g', solid: 'FX', hidden: 'X',
    heights: { F: 2.6 },
    layout(G) {
      G.border('X');
      for (let y = 1; y < 29; y++) for (let x = 1; x < 29; x++) { const d = Math.hypot(x + .5 - C.x, y + .5 - C.z); if (d > 11.5) G.grid[y][x] = 'F'; else if (d < 6.2) G.grid[y][x] = 'b'; }
      G.rect(14, 20, 16, 27, 'p');                            // the path in from the south
    },
    wallKey(x, y, di, G) { return G.grid[y][x] + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'b') { r('#5a4632', px, py, T, T); speckle(g, T, T, '#5a4632', 10, .1, px, py); }          // the batey: packed earth
      else if (ch === 'p') { r('#4a3c2c', px, py, T, T); speckle(g, T, T, '#4a3c2c', 8, .1, px, py); }
      else { r('#1e3220', px, py, T, T); speckle(g, T, T, '#1e3220', 12, .18, px, py); }
    }
  },

  textures() {
    const T = {};
    T.F_0 = forestTex(); T.X_0 = T.F_0;
    ['plain', 'skirt', 'pava', 'beret', 'feather', 'braid', 'wrap'].forEach((k, i) => { T['fig' + i] = figureTex(k); });
    // the ring of stones around the batey, the torches, the drum, the ceiba, the fire, the beat ring
    { const c = cv(16, 12), g = c.getContext('2d'), r = R(g); r('#8a8478', 1, 3, 14, 9); r('#a8a090', 2, 3, 12, 2); r('#5a564c', 1, 10, 14, 2); T.piedra = tex(c); }
    { const c = cv(8, 32), g = c.getContext('2d'), r = R(g); r('#4a3424', 3, 10, 2, 22); r('#c8461e', 2, 4, 4, 6); r('#f0a030', 3, 2, 2, 5); r('#ffe080', 3, 4, 2, 2); T.antorcha = tex(c); }
    { const c = cv(32, 32), g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, 'rgba(255,190,90,.75)'); gr.addColorStop(.5, 'rgba(240,140,50,.25)'); gr.addColorStop(1, 'rgba(240,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); T.glow = tex(c); }
    { const c = cv(24, 16), g = c.getContext('2d'), r = R(g); r('#5a3a22', 1, 4, 22, 10); r('#7a5232', 1, 4, 22, 2); r('#2a1a10', 9, 6, 6, 1); r('#2a1a10', 6, 8, 12, 1); r('#3a2416', 2, 13, 3, 3); r('#3a2416', 19, 13, 3, 3); T.mayohuacan = tex(c); }
    { const c = cv(64, 96), g = c.getContext('2d'), r = R(g); r('#2a241c', 28, 40, 8, 56); r('#2a241c', 20, 88, 24, 8); g.fillStyle = '#0f1f16';
      for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(32 + (rnd() - .5) * 56, 26 + (rnd() - .5) * 30, 8 + rnd() * 8, 5 + rnd() * 5, 0, 0, 7); g.fill(); } T.ceiba = tex(c); }
    { const c = cv(16, 16), g = c.getContext('2d'), r = R(g); r('#3a2416', 2, 12, 12, 3); r('#c8461e', 4, 6, 8, 7); r('#f0a030', 5, 3, 6, 7); r('#ffe080', 7, 6, 2, 4); T.fuego = tex(c); }
    { const c = cv(48, 48), g = c.getContext('2d'); g.strokeStyle = 'rgba(255,220,140,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(24, 24, 20, 0, 7); g.stroke(); T.pulso = tex(c); }
    return T;
  },
  decor: [
    ...Array.from({ length: 22 }, (_, k) => { const a = k / 22 * Math.PI * 2; return { tex: 'piedra', x: C.x + Math.cos(a) * 6.4, z: C.z + Math.sin(a) * 6.4, w: .7, h: .5 }; }).filter(d => !(d.z > C.z + 5 && Math.abs(d.x - C.x) < 1.2)),
    ...Array.from({ length: 8 }, (_, k) => { const a = (k + .5) / 8 * Math.PI * 2; return { tex: 'antorcha', x: C.x + Math.cos(a) * 7.2, z: C.z + Math.sin(a) * 7.2, w: .3, h: 1.3 }; }),
    { tex: 'ceiba', x: C.x - .5, z: C.z - 9.2, w: 4.5, h: 6.5 },
    { tex: 'mayohuacan', x: C.x, z: C.z + .2, w: .9, h: .6 }
  ],

  setup(api) {
    // the torches' light, growing brighter as the circle fills
    for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * Math.PI * 2; const s = api.soften(api.makeSprite(api.wallTex('glow'), 2.4, 2.4, C.x + Math.cos(a) * 7.2, C.z + Math.sin(a) * 7.2, 1.2)); s.material.opacity = .45; torchGlow.push(s); }
    // the people of the circle, hidden until they step in, on a ring around the drum
    NAMES.forEach((n, i) => { const a = -Math.PI / 2 + (i + .5) / NAMES.length * Math.PI * 2, rr = 4.3 + (i % 2) * .7;
      const s = api.makeSprite(api.wallTex('fig' + ((i * 3) % 7)), .7, 1.05, C.x + Math.cos(a) * rr, C.z + Math.sin(a) * rr); s.visible = false; figures.push(s); });
    fire = api.soften(api.makeSprite(api.wallTex('glow'), 3.2, 3.2, C.x, C.z - 1.4, .4)); fire.material.opacity = .3;
    ring = api.soften(api.makeSprite(api.wallTex('pulso'), 1.4, 1.4, C.x, C.z + .2, 1.1)); ring.visible = false;
  },
  reset(api) { figures.forEach(s => { s.visible = false; }); torchGlow.forEach(s => { s.material.opacity = .45; }); if (fire) fire.material.opacity = .3; if (ring) ring.visible = false; beatT = 0; beatN = 0; lastIdx = -1; lostIdx = -1; pulse = 0; missT = 0; called = 0; },

  onTick(dt, api) {
    const t = performance.now() / 1000;
    torchGlow.forEach((s, k) => { s.scale.x = s.scale.y = 2.4 + .15 * Math.sin(t * 7 + k * 1.3); });                  // the torches flicker
    if (api.objective !== 'areyto') { if (ring) ring.visible = false; return; }
    // the beat: a drumbeat each BEAT seconds, the ring swelling on the beat and shrinking between
    beatT += dt; if (beatT >= BEAT) { beatT -= BEAT; beatN++; api.sound('drum'); pulse = 1; }
    pulse = Math.max(0, pulse - dt * 3.2);
    ring.visible = true; const sc = 1.0 + pulse * .8; ring.scale.set(sc, sc, 1); ring.material.opacity = .35 + pulse * .65;
    missT = Math.max(0, missT - dt);
  },

  hudRight: c => ({ label: { en: 'In the circle', es: 'En el círculo' }, value: `${called}/${NAMES.length}` }),

  drawWeapon(g, { kick, bx, by }) {
    const r = R(g), ox = bx | 0, oy = by | 0, k = kick * 8 | 0, skin = '#8a5a3a';
    // two maracas, one in each hand
    [[34, -1], [62, 1]].forEach(([x, s]) => { r('#6a4a2a', x + ox, 46 + oy - k, 3, 14); g.fillStyle = '#8a6a3a'; g.beginPath(); g.ellipse(x + 1.5 + ox, 40 + oy - k, 6, 7, 0, 0, 7); g.fill(); r('#5a3a1a', x - 2 + ox, 38 + oy - k, 7, 1); });
    r(skin, 30 + ox, 56 + oy - k, 10, 12); r(skin, 58 + ox, 56 + oy - k, 10, 12);
  },

  start: { x: C.x, z: 26, yaw: 0, ammo: 0 },
  enemies: [], pickups: [], npcs: [],

  objectives: [
    { id: 'llegar', type: 'reach', target: { x: C.x, z: C.z + 1.6 }, r: 1.4, ring: true, ringR: 1.3,
      how: { en: 'Walk up the path into the batey, to the drum in the middle.', es: 'Sube por el camino hasta el batey, al tambor del centro.' },
      text: { en: 'Walk into the batey', es: 'Entra al batey' }, sub: { en: 'The drum is in the center', es: 'El tambor está en el centro' },
      done: { en: 'The circle is waiting. Listen to the drum. Shake the maracas on the beat, when the ring swells.', es: 'El círculo espera. Escucha el tambor. Toca las maracas en el golpe, cuando el anillo crece.' },
      onDone(api) { api.stopMusic(); beatT = 0; beatN = 0; lastIdx = -1; lostIdx = -1; } },
    { id: 'areyto', type: 'hold', press: NAMES.length, seconds: 3, target: { x: C.x, z: C.z + 1.6 }, r: 1.8, pressSound: 'sweep', pressLabel: { en: 'Maracas', es: 'Maracas' },
      how: { en: 'Press "Maracas" when the glowing ring swells with the drum. Taps on the beat call the next person into the circle.', es: 'Oprime "Maracas" cuando el anillo brillante crece con el tambor. Los toques a tiempo llaman a la próxima persona al círculo.' },
      text: { en: 'Keep the rhythm of the areyto', es: 'Lleva el ritmo del areyto' },
      sub: c => missT > 0 ? { en: 'Wait for the beat: when the ring swells.', es: 'Espera el golpe: cuando el anillo crece.' } : { en: `${called}/${NAMES.length} in the circle. On the beat!`, es: `${called}/${NAMES.length} en el círculo. ¡A tiempo!` },
      // on the beat: just after the drum (the first part of the beat) or just before the next one
      // on the beat: a moment around each drumbeat. One tap counts per beat; a tap off the beat costs the next beat,
      // so mashing doesn't work and keeping the rhythm does
      pressOk() {
        const ph = beatT / BEAT, inBeat = ph < .22 || ph > .85, idx = ph > .85 ? beatN + 1 : beatN;
        if (!inBeat) { lostIdx = beatN + 1; return false; }
        if (idx === lastIdx || idx === lostIdx) return false;
        lastIdx = idx; return true;
      },
      onMiss() { missT = 1.2; },
      onPress(p, api) {
        const want = Math.min(NAMES.length, Math.round(p * NAMES.length));   // one name for each tap on the beat
        while (called < want) { const n = NAMES[called]; figures[called].visible = true; const l = { en: nm(n[0], 'en'), es: nm(n[0], 'es') };
          api.say({ en: `${l.en}${n[1] ? ' · ' + n[1] : ''}. ¡Presente!`, es: `${l.es}${n[1] ? ' · ' + n[1] : ''}. ¡Presente!` }); called++; }
        const f = called / NAMES.length; torchGlow.forEach(s => { s.material.opacity = .45 + f * .55; }); if (fire) fire.material.opacity = .3 + f * .6;
        if (p >= .999) api.playMusic('areitoFast', true);
      } }
  ],

  victory: {
    caption: { en: 'The batey, at dawn.', es: 'El batey, al amanecer.' },
    alt: { en: 'A circle of people from every era around a drum in a Taíno batey at dawn, a ceiba tree behind them and torches burning low', es: 'Un círculo de personas de todas las épocas alrededor de un tambor en un batey taíno al amanecer, con una ceiba detrás y antorchas casi apagadas' },
    draw(g) {
      const R2 = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      for (let y = 0; y < 120; y++) { const k = y / 120; R2(`rgb(${Math.round(40 + k * 200)},${Math.round(36 + k * 120)},${Math.round(70 + k * 40)})`, 0, y, 192, 1); }   // dawn
      g.fillStyle = '#f8d878'; g.beginPath(); g.arc(150, 72, 12, Math.PI, 0); g.fill();
      R2('#1a2a1c', 0, 70, 192, 50); g.fillStyle = '#0f1f16'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(96 + (i - 9) * 11, 44 + Math.sin(i) * 5, 12, 8, 0, 0, 7); g.fill(); }   // the ceiba
      R2('#2a241c', 92, 48, 8, 26);
      g.fillStyle = '#6a5038'; g.beginPath(); g.ellipse(96, 96, 80, 18, 0, 0, 7); g.fill();                     // the batey
      for (let k = 0; k < 24; k++) { const a = Math.PI + k / 23 * Math.PI, x = 96 + Math.cos(a) * 66, y = 96 - Math.sin(a) * -12 - 2;   // the circle
        R2('#1c1626', x - 2, y - 13, 4, 13); R2('#1c1626', x - 1.5, y - 17, 3, 4); R2('#e89848', x + 1, y - 12, 1, 8); }
      for (let k = 0; k < 14; k++) { const x = 30 + k * 10, y = 104 + (k % 2) * 3; R2('#1c1626', x - 2, y - 13, 4, 13); R2('#1c1626', x - 1.5, y - 17, 3, 4); }
      R2('#5a3a22', 90, 92, 12, 6); R2('#7a5232', 90, 92, 12, 1);                                                // the drum
    },
    title: { en: '¡PRESENTE!', es: '¡PRESENTE!' },
    text: {
      en: 'Among the Taíno, the areyto, song and dance led by the cacique to the beat of the mayohuacán drum and the maracas, was how the history of the people was remembered: its caciques, its battles, its ancestors. Spanish chroniclers wrote about areytos in the first years of the conquest. This gathering never happened: it is imagined, a way of bringing together everyone this game remembers, from 1511 to today. Every name in the circle comes from the chapters and Memorias, and their sources. Remembering them is part of the struggle.',
      es: 'Entre los taínos, el areyto, canto y baile guiados por el cacique al ritmo del tambor mayohuacán y las maracas, era la manera en que se recordaba la historia del pueblo: sus caciques, sus batallas, sus antepasados. Los cronistas españoles escribieron sobre los areytos en los primeros años de la conquista. Esta reunión nunca ocurrió: es imaginada, una manera de juntar a todas las personas que este juego recuerda, de 1511 a hoy. Cada nombre del círculo viene de los capítulos y la Memoria, y de sus fuentes. Recordarlas es parte de la lucha.'
    },
    source: { en: 'On areytos: Fray Ramón Pané, Relación acerca de las antigüedades de los indios (c. 1498); Gonzalo Fernández de Oviedo, Historia general y natural de las Indias (1535). The names: this game\'s chapters and Memorias.', es: 'Sobre los areytos: fray Ramón Pané, Relación acerca de las antigüedades de los indios (c. 1498); Gonzalo Fernández de Oviedo, Historia general y natural de las Indias (1535). Los nombres: los capítulos y la Memoria de este juego.' }
  },
  defeat: { title: { en: 'THE DRUM WAITS', es: 'EL TAMBOR ESPERA' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } }
};
});
