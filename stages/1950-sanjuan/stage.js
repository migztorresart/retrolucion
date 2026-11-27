/* Chapter: Salón Boricua, October 31, 1950. Act II of "Utuado and San Juan."
   Vidal Santiago Díaz, Pedro Albizu Campos's barber, owned Salón Boricua at Calle Colton and Barbosa in Barrio Obrero.
   On the day after the revolt began, some forty police and National Guardsmen surrounded the shop, believing a large
   group of Nationalists was inside. He was alone. The gunfight, which went on for hours, was broadcast live on the
   radio to the whole island. He was wounded, and he survived.
   No music: only the radio's static, and the announcer's words as text. The attack on La Fortaleza the same day is
   told in the history card and is not played. The street is a composite, not a survey. */
Retro.stage('1950-sanjuan', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const SHOP = { x: 12.5, z: 10.5 };
const RADIO = { id: 'radio', x: 10.2, z: 9.2, count: 1, when: ['radio'], label: { en: 'Turn up the radio', es: 'Sube el radio' } };
// The siege in three waves. Every attacker takes cover behind a car across the street, ducks, and pops up to shoot:
// only while up can they be hit. Spots are [x, z] in tiles (the engine adds half a tile); south faces the front windows,
// east faces the side windows.
const SOUTH = [[9.6, 16.9], [11.4, 16.9], [12.6, 16.9], [14.4, 16.9], [15.6, 16.9]];
const EAST = [[19.4, 8.2], [19.4, 9.6], [19.4, 11.0], [19.4, 12.4]];
const WAVES = [
  { tag: 'w1', type: 'policia', spots: SOUTH },
  { tag: 'w2', type: 'policia', spots: [...SOUTH.slice(0, 4), ...EAST] },
  { tag: 'w3', type: 'guardia', spots: [...SOUTH, ...EAST, [19.4, 10.3]] }
];
// the announcer's words, as the live broadcast carried them to the island (paraphrased, not quoted)
const BROADCAST = [
  { en: 'WKAQ, live from Santurce: police and guardsmen have surrounded a barbershop in Barrio Obrero...', es: 'WKAQ, en vivo desde Santurce: policías y guardias rodean una barbería en Barrio Obrero...' },
  { en: 'WKAQ: listeners, you are hearing the gunfire live. They believe a large group of Nationalists is inside.', es: 'WKAQ: radioescuchas, están oyendo los disparos en vivo. Creen que hay un grupo grande de nacionalistas adentro.' },
  { en: 'WKAQ: the shots are coming from different windows, first one, then another...', es: 'WKAQ: los disparos salen de distintas ventanas, primero una, después otra...' },
  { en: 'WKAQ: more guardsmen are arriving. Tear gas. Still the shooting from inside does not stop.', es: 'WKAQ: llegan más guardias. Gases lacrimógenos. Y los disparos de adentro no paran.' },
  { en: 'WKAQ: all of Puerto Rico is listening. Families are gathered around their radios.', es: 'WKAQ: todo Puerto Rico está escuchando. Las familias están reunidas alrededor del radio.' },
  { en: 'WKAQ: is it possible... reports now say there may be only one man inside.', es: 'WKAQ: ¿será posible... ahora dicen que puede haber un solo hombre adentro.' },
  { en: 'WKAQ: the barbershop is riddled with holes. The firing is slowing...', es: 'WKAQ: la barbería está llena de huecos. Los disparos van bajando...' }
];
let radioOn = false, radioT = 0, radioI = 0, waveT = 0, waves = 0, barricade = [], wave = 0, waveClock = 0, finalT = 0;
// send in a wave: everyone starts ducked behind the cars, rising one after another
function sendWave(api, k) {
  const W = WAVES[k]; wave = k + 1; waveClock = 0;
  W.spots.forEach(([x, z], i) => { const e = api.addEnemy(x - .5, z - .5, W.type, W.tag, true); if (e) { e.ducked = true; e.coverT = 2 + i * .45 + Math.random(); } });
}
// between waves: rounds and a first-aid kit on the floor of the shop
function resupply(api) { api.addPickup(11, 10.2, 'ammo'); api.addPickup(14, 10.2, 'ammo'); api.addPickup(12.5, 9.2, 'health'); }

/* ---------- textures ---------- */
// the barbershop inside: tiled walls, a long mirror, a photograph of Albizu Campos, a flag
function shopWallTex(v) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g);
  r('#e8e4d8', 0, 0, 32, 32); for (let y = 0; y < 32; y += 4) r('#d0ccc0', 0, y, 32, 1); for (let x = 0; x < 32; x += 4) r('#d0ccc0', x, 0, 1, 18);
  r('#3a6a5a', 0, 18, 32, 14);
  if (v === 1) { r('#8a9aa8', 2, 4, 28, 12); r('#c8d0d8', 3, 5, 26, 10); r('#5a4430', 2, 16, 28, 2); }   // the long mirror over the counter
  if (v === 2) { r('#2a1e16', 9, 3, 14, 13); r('#e8e0d0', 10, 4, 12, 11); r('#5a5048', 13, 6, 6, 6); r('#2a2a2e', 12, 12, 8, 3); }   // a framed photograph of Albizu Campos
  if (v === 3) { const f = U.flagCanvas(); g.drawImage(f, 0, 0, 30, 20, 6, 4, 20, 13); }
  return tex(c);
}
function outsideTex(col, sign) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), w = shade(col, -.2);
  r(w, 0, 0, 32, 48); speckle(g, 32, 48, w, 40, .05); r(shade(w, -.2), 0, 0, 32, 3);
  if (sign) { r('#1e3a6a', 2, 8, 28, 8); g.fillStyle = '#f3efe4'; g.font = 'bold 4px monospace'; g.textBaseline = 'top'; g.fillText('SALÓN BORICUA', 2.5, 10); }
  else { [4, 18].forEach(x => { r('#2a3440', x, 8, 9, 12); }); }
  r('#3a2a1c', 11, 30, 10, 18);
  for (let i = 0; i < 14; i++) r('#1a1a1a', 2 + rnd() * 28, 4 + rnd() * 40, 1, 1);   // bullet holes
  return tex(c);
}
function personTex(p, frame) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#c48a5e';
  if (frame === 'down') { r('rgba(0,0,0,.3)', 2, 45, 28, 3); r(p.pants, 18, 40, 12, 5); r(p.shirt, 8, 38, 11, 7); r(skin, 3, 40, 5, 4); return tex(c); }
  r('rgba(0,0,0,.3)', 8, 45, 16, 3); r(p.pants, 11, 30, 4, 15); r(p.pants, 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16);
  r(p.shirt, 6, 16, 3, 10); r(p.shirt, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3); r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  if (p.cap) { r(p.cap, 10, 2, 12, 4); r('#1a1a1a', 9, 5, 14, 1); }
  if (p.helmet) { r(p.helmet, 9, 1, 14, 6); }
  r('#5a3a22', 24, 8, 2, 26);
  if (frame === 'shoot') { r('rgba(220,220,220,.85)', 20, 4, 10, 6); r('#ffe27a', 24, 6, 6, 6); }
  if (frame === 'hurt') { g.globalCompositeOperation = 'source-atop'; r('rgba(255,255,255,.55)', 0, 0, 32, 48); }
  return tex(c);
}

return {
  seed: 1931,
  stageLabel: { en: 'Santurce<br>Oct 31, 1950', es: 'Santurce<br>31 oct. 1950' },
  briefing: {
    en: 'October 31, 1950. Salón Boricua, Calle Colton at Barbosa, Barrio Obrero. You are Vidal Santiago Díaz, Albizu Campos\'s barber. Forty police and guardsmen are taking positions around your shop; they think a band of Nationalists is inside. There is only you. Turn up the radio, then hold out at the windows as long as you can, moving from one to the next. The whole island is listening.',
    es: '31 de octubre de 1950. Salón Boricua, calle Colton esquina Barbosa, Barrio Obrero. Eres Vidal Santiago Díaz, el barbero de Albizu Campos. Cuarenta policías y guardias toman posiciones alrededor de tu barbería; creen que hay un grupo de nacionalistas adentro. Solo estás tú. Sube el radio, después resiste en las ventanas lo más que puedas, moviéndote de una a otra. La isla entera está escuchando.'
  },
  music: { intro: 'radio1950', play: 'radio1950', win: 'lament', lose: 'lament' },
  loadSpots: [RADIO], loadMax: 99, loadOne: true, loadRadius: 1.4,
  sky: { top: '#7a90b0', horizon: '#e8d8b8', ridges: [] },
  fog: { color: '#d0c8b8', near: 8, far: 26 },

  intro: {
    name: { en: 'VIDAL SANTIAGO DÍAZ', es: 'VIDAL SANTIAGO DÍAZ' },
    alt: { en: 'A barbershop front at a street corner, an old radio in the foreground', es: 'El frente de una barbería en una esquina, un radio viejo en primer plano' },
    lines: [
      { en: 'October 31, 1950. Santurce.', es: '31 de octubre de 1950. Santurce.' },
      { en: 'The revolt began yesterday. In San Juan, five Nationalists attacked La Fortaleza; four were killed.', es: 'La revuelta empezó ayer. En San Juan, cinco nacionalistas atacaron La Fortaleza; cuatro murieron.' },
      { en: 'Now the police have come for the barber.', es: 'Ahora la policía viene por el barbero.' }
    ],
    lum(x, y) {
      let v = .6 - y / 400;
      if (x > 20 && x < 100 && y > 24 && y < 96) v = .45;
      if (x > 26 && x < 94 && y > 30 && y < 40) v = .2;
      if (x > 30 && x < 60 && y > 50 && y < 90) v = .3;
      if (x > 64 && x < 90 && y > 50 && y < 70) v = .3;
      if (y > 88 && x > 70 && x < 112) { v = .25; if (Math.hypot(x - 84, y - 100) < 6) v = .7; if (x > 96 && x < 108 && y > 96 && y < 108) v = .6; }
      return v;
    }
  },

  // Legend: n shop floor, v window (blocks movement, not sight), r the door, c street, s sidewalk,
  // B shop wall, T buildings across the street, X edge
  map: {
    W: 26, H: 22, fill: 'T', solid: 'BTX', block: 'vr', hidden: 'X',
    heights: { B: 1.6, T: 2.4 },
    layout(G) {
      const { grid } = G;
      G.rect(1, 14, 24, 18, 'c'); G.rect(17, 1, 21, 18, 'c'); G.rect(1, 13, 16, 13, 's'); G.rect(16, 1, 16, 13, 's');
      G.rect(8, 7, 16, 13, 'B'); G.rect(9, 8, 15, 12, 'n');
      [10, 12, 14].forEach(x => { grid[13][x] = 'v'; }); [9, 11].forEach(z => { grid[z][16] = 'v'; }); grid[13][13] = 'r';
      G.border('X');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x];
      if (ch === 'B') { const inside = G.grid[y + [-1, 1, 0, 0][di]] && G.grid[y + [-1, 1, 0, 0][di]][x + [0, 0, -1, 1][di]] === 'n';
        if (inside) return 'B_' + (y === 7 ? (x === 12 ? 2 : x === 14 ? 3 : 1) : 0);
        return 'O_' + (di === 1 && x === 11 ? 1 : 0); }
      if (ch === 'T') return 'T_' + ((x * 3 + y) % 3);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'n' || ch === 'r') { for (let y = 0; y < T; y += 4) for (let x = 0; x < T; x += 4) r(((x + y) / 4) % 2 ? '#1a1a1a' : '#e8e4d8', px + x, py + y, 4, 4); }
      else if (ch === 'v') { r('#6a6a6e', px, py, T, T); r('#8a8a8e', px, py + 6, T, 3); }
      else if (ch === 'c') { r('#4a4a4e', px, py, T, T); speckle(g, T, T, '#4a4a4e', 10, .15, px, py); }
      else if (ch === 's') { r('#a8a49c', px, py, T, T); r('#98948c', px, py, T, 1); }
      else r('#3a3a3a', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    for (let v = 0; v < 4; v++) T['B_' + v] = shopWallTex(v);
    T.O_0 = outsideTex('#e8d8b8', false); T.O_1 = outsideTex('#e8d8b8', true);
    ['#c8d8e8', '#e8c8a8', '#d8e0c0'].forEach((c, i) => { T['T_' + i] = outsideTex(c, false); }); T.X_0 = T.T_0;
    // the barber chair and the radio on its shelf
    { const c = cv(24, 32), g = c.getContext('2d'), r = R(g); r('#c8372d', 4, 6, 16, 12); r('#a8a8b0', 2, 16, 20, 3); r('#8a8a90', 10, 19, 4, 9); r('#6a6a70', 5, 28, 14, 3); r('#c8372d', 4, 2, 16, 5); T.chair = tex(c); }
    { const c = cv(16, 12), g = c.getContext('2d'), r = R(g); r('#6b4226', 0, 1, 16, 11); r('#c8a060', 2, 3, 7, 7); for (let y = 4; y < 10; y += 2) r('#6b4226', 2, y, 7, 1); r('#e8d090', 11, 4, 3, 3); r('#2a1e16', 11, 8, 3, 2); T.radio = tex(c); }
    return T;
  },
  decor: [
    { tex: 'chair', x: 10.5, z: 8.9, w: .8, h: 1.05 }, { tex: 'chair', x: 12.5, z: 8.9, w: .8, h: 1.05 }, { tex: 'chair', x: 14.5, z: 8.9, w: .8, h: 1.05 },
    { tex: 'radio', x: 9.4, z: 8.3, w: .5, h: .38, y: .9 }
  ],

  setup(api) {
    const { P3 } = api;
    P3.box({ x: 12, z: 8.2, y: .6, w: 6, h: .1, d: .5, color: '#d8d0c0' });
    barricade = [P3.box({ x: 12.6, z: 12.55, w: 1.0, h: .55, d: .35, color: '#6b4a2e' }), P3.box({ x: 13.4, z: 12.55, w: .8, h: 1.1, d: .4, color: '#e8e0d0' })]; barricade.forEach(m => { m.visible = false; });
    P3.box({ x: 12.5, z: 10.5, y: 1.6, w: 8, h: .08, d: 6, color: '#d8d4c8' });
    // police cars across the street for cover, a jeep of the Guard
    // police cars and the Guard's jeeps across the streets: cover for every attacker
    [[10.5, 16.4, '#1a1a1e'], [13.5, 16.4, '#1a1a1e'], [16.2, 16.4, '#4a5034'], [7.8, 16.4, '#1a1a1e']].forEach(([x, z, c]) => { P3.box({ x, z, y: .08, w: 2.2, h: .4, d: .8, color: c }); P3.box({ x, z, y: .48, w: 1.2, h: .26, d: .74, color: c }); P3.box({ x: x - .6, z, y: .25, w: .1, h: .1, d: .82, color: '#d8d4c8' }); });
    [[18.6, 8.9, '#1a1a1e'], [18.6, 11.7, '#4a5034'], [18.6, 13.9, '#1a1a1e']].forEach(([x, z, c]) => { P3.box({ x, z, y: .08, w: .8, h: .4, d: 2.2, color: c }); P3.box({ x, z, y: .48, w: .74, h: .26, d: 1.2, color: c }); });
  },
  reset(api) { radioOn = false; radioT = 0; radioI = 0; waveT = 0; waves = 0; wave = 0; waveClock = 0; finalT = 0; barricade.forEach(m => { m.visible = false; }); },
  onLoad(l, api) {
    if (l.id !== 'radio') return;
    api.setCarry(0); radioOn = true; radioT = 1; api.say({ en: 'The radio crackles to life. They\'re talking about you.', es: 'El radio cobra vida con un chisporroteo. Están hablando de ti.' }); },
  onTick(dt, api) {
    if (radioOn) { radioT -= dt; if (radioT <= 0 && radioI < BROADCAST.length) { radioT = 6.5; api.say(BROADCAST[radioI++]); } }
    // no wave can stall: if it drags on, or the last attackers stay down out of sight, they fall back
    const W = WAVES[wave - 1];
    if (W && api.objective === 'ola' + wave) {
      waveClock += dt; const left = api.tagLeft(W.tag);
      if (left > 0 && (waveClock > 55 || (left <= 1 && waveClock > 25))) { api.withdraw(W.tag); api.say({ en: 'The last of them fall back behind the cars.', es: 'Los últimos se retiran detrás de los carros.' }); }
    }
    // the final stand: gunfire on the whole building
    if (api.objective === 'final') { finalT -= dt; if (finalT <= 0) { finalT = .4 + Math.random() * .7; api.sound('throw'); } }
  },

  weapons: [{ id: 'pistola', label: { en: 'Pistol', es: 'Pistola' }, ammoName: { en: 'rounds', es: 'balas' }, cooldown: .45 }],
  drawWeapon(g, { kick, bx, by }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#c48a5e';
    r('#2a2a2e', 46 + ox, 30 + oy, 6, 18); r('#1a1a1e', 44 + ox, 38 + oy, 10, 6); r('#3a2a1c', 45 + ox, 44 + oy, 8, 14); r('#f3efe4', 38 + ox, 52 + oy, 22, 12); r(skin, 42 + ox, 54 + oy, 14, 10);
    if (kick > .5) { r('rgba(230,230,230,.8)', 42 + ox, 18 + oy, 14, 10); r('#ffe27a', 46 + ox, 22 + oy, 6, 5); }
  },
  hudRight: c => wave ? { label: { en: 'Wave', es: 'Oleada' }, value: `${Math.min(wave, 3)}/3` } : { label: { en: 'Radio', es: 'Radio' }, value: radioOn ? 'WKAQ' : '—' },

  enemyTypes: {
    policia: { cover: true, hp: 3, draw: f => personTex({ shirt: '#c8b890', pants: '#5a5040', cap: '#5a5040' }, f) },
    guardia: { cover: true, hp: 5, draw: f => personTex({ shirt: '#5a6040', pants: '#5a6040', helmet: '#4a5034', skin: '#b07b52' }, f) }
  },
  start: { x: 12.5, z: 11, yaw: Math.PI, ammo: 30 },
  enemies: [],
  pickups: [[9, 8, 'health'], [15, 8, 'health']],

  npcs: [
    { id: 'radioset', x: 9.6, z: 8.6, name: { en: 'The radio', es: 'El radio' }, draw: () => { const c = cv(16, 12); c.getContext('2d').fillStyle = 'rgba(0,0,0,0)'; return tex(c); },
      lines: [
        { en: 'Static, then a voice: "...live from Santurce, where police have surrounded a barbershop..."', es: 'Estática, después una voz: "...en vivo desde Santurce, donde la policía ha rodeado una barbería..."' }
      ],
      card: {
        title: { en: 'Live on the radio', es: 'En vivo por la radio' },
        text: {
          en: 'The gunfight at Salón Boricua was broadcast live on the radio, on WKAQ, to the whole island. Across Puerto Rico, families gathered around their radios and heard the shooting as it happened, with reporters at the scene assuming a band of Nationalists was inside. It was the barber, alone. For many Puerto Ricans, it was the first time they had heard a battle live.',
          es: 'El tiroteo en el Salón Boricua se transmitió en vivo por la radio, por WKAQ, a toda la isla. Por todo Puerto Rico, las familias se reunieron alrededor del radio y oyeron los disparos mientras ocurrían, con reporteros en la escena suponiendo que adentro había un grupo de nacionalistas. Era el barbero, solo. Para muchos puertorriqueños, fue la primera vez que oyeron una batalla en vivo.'
        },
        source: { en: 'Nelson A. Denis, War Against All Puerto Ricans (2015); WKAQ broadcast recording.', es: 'Nelson A. Denis, War Against All Puerto Ricans (2015); grabación de la transmisión de WKAQ.' }
      } }
  ],

  objectives: [
    { id: 'radio', type: 'load', count: 1, target: RADIO,
      text: { en: 'The morning news: turn up the radio', es: 'Las noticias de la mañana: sube el radio' }, sub: { en: 'On the shelf behind the chairs', es: 'En la repisa detrás de las sillas' },
      done: { en: 'Jayuya, Utuado, La Fortaleza. And now police cars are stopping on Calle Colton, the officers taking cover behind them. To the windows!', es: 'Jayuya, Utuado, La Fortaleza. Y ahora se paran carros de la policía en la calle Colton, y los agentes se cubren detrás de ellos. ¡A las ventanas!' },
      onDone(api) { sendWave(api, 0); } },
    { id: 'ola1', type: 'clear', tag: 'w1', target: { x: 12.5, z: 12.3 },
      how: { en: 'Stand at the front windows. When an officer rises from behind a car, shoot (Space or click). Ducked behind a car, they can\'t be hit.', es: 'Párate en las ventanas del frente. Cuando un agente se levante detrás de un carro, dispara (Espacio o clic). Agachados detrás de un carro no se les puede dar.' },
      text: { en: 'Wave 1: the police', es: 'Oleada 1: la policía' }, sub: c => ({ en: `${c.left} behind the cars out front`, es: `${c.left} detrás de los carros del frente` }),
      done: { en: 'They fall back. Rounds and a first-aid kit on the floor: grab them. More are coming, at the side windows too.', es: 'Se retiran. Balas y un botiquín en el piso: agárralos. Vienen más, también por las ventanas del lado.' },
      onDone(api) { resupply(api); sendWave(api, 1); } },
    { id: 'ola2', type: 'clear', tag: 'w2', target: { x: 15.3, z: 10.5 },
      how: { en: 'Move between the front and side windows. Shoot them when they rise.', es: 'Muévete entre las ventanas del frente y las del lado. Dispárales cuando se levanten.' },
      text: { en: 'Wave 2: more police, front and side', es: 'Oleada 2: más policías, al frente y al lado' }, sub: c => ({ en: `${c.left} left`, es: `quedan ${c.left}` }),
      done: { en: 'The police pull back. The jeeps of the National Guard roll in. More rounds on the floor: take them.', es: 'La policía se retira. Llegan los jeeps de la Guardia Nacional. Más balas en el piso: agárralas.' },
      onDone(api) { resupply(api); sendWave(api, 2); } },
    { id: 'ola3', type: 'clear', tag: 'w3', target: { x: 12.5, z: 12.3 },
      how: { en: 'The Guardsmen are tougher: it takes more hits. Keep moving between the windows.', es: 'Los guardias aguantan más: hacen falta más disparos. Sigue moviéndote entre las ventanas.' },
      text: { en: 'Wave 3: the National Guard', es: 'Oleada 3: la Guardia Nacional' }, sub: c => ({ en: `${c.left} left, from every side`, es: `quedan ${c.left}, por todos lados` }),
      done: { en: 'Now they fire on the whole building at once. The radio is still on. Hold on.', es: 'Ahora le disparan a todo el edificio a la vez. El radio sigue encendido. Aguanta.' },
      onDone(api) { resupply(api); wave = 4; } },
    { id: 'final', type: 'hold', target: SHOP, r: 4.6, seconds: 12,
      how: { en: 'Stay inside the shop until the end.', es: 'Quédate dentro de la barbería hasta el final.' },
      text: { en: 'The final stand', es: 'La última resistencia' },
      sub: c => ({ en: `Holding: ${Math.round(c.progress * 100)}%`, es: `Resistiendo: ${Math.round(c.progress * 100)}%` }) }
  ],

  victory: {
    caption: { en: 'Salón Boricua, Calle Colton at Barbosa. October 31, 1950.', es: 'Salón Boricua, calle Colton esquina Barbosa. 31 de octubre de 1950.' },
    alt: { en: 'A small corner barbershop riddled with bullet holes, its SALÓN BORICUA sign hanging, police cars outside, a radio microphone in the foreground', es: 'Una barbería de esquina llena de huecos de bala, su letrero SALÓN BORICUA colgando, carros de policía afuera, un micrófono de radio en primer plano' },
    title: { en: 'SALÓN BORICUA', es: 'SALÓN BORICUA' },
    text: {
      en: 'On October 31, 1950, some forty police and National Guardsmen surrounded Salón Boricua, believing a large group of Nationalists was inside. It was Vidal Santiago Díaz, Albizu Campos\'s barber, alone. The battle went on for hours and was broadcast live on the radio to the whole island. Vidal was wounded and arrested, and he survived. In the same days, five Nationalists attacked La Fortaleza, and four of them were killed; and Albizu Campos, besieged in his home in Old San Juan, was arrested after police filled it with tear gas. The revolt of 1950 was crushed, but the barber who held off forty men became a legend. The phases you played are a dramatization of those hours, not a record of each moment.',
      es: 'El 31 de octubre de 1950, unos cuarenta policías y guardias nacionales rodearon el Salón Boricua, creyendo que adentro había un grupo grande de nacionalistas. Era Vidal Santiago Díaz, el barbero de Albizu Campos, solo. La batalla duró horas y se transmitió en vivo por la radio a toda la isla. Vidal fue herido y arrestado, y sobrevivió. En esos mismos días, cinco nacionalistas atacaron La Fortaleza, y cuatro de ellos murieron; y Albizu Campos, sitiado en su casa del Viejo San Juan, fue arrestado después de que la policía la llenara de gases lacrimógenos. La revuelta de 1950 fue aplastada, pero el barbero que aguantó a cuarenta hombres se volvió leyenda. Las fases que jugaste son una dramatización de esas horas, no un registro de cada momento.'
    },
    source: { en: 'Nelson A. Denis, War Against All Puerto Ricans (2015); Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950.', es: 'Nelson A. Denis, War Against All Puerto Ricans (2015); Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950.' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(1031);
      ['#8a9ab0', '#a8b4c4', '#d0c8b8'].forEach((c, i) => r(c, 0, i * 14, W2, 14));
      r('#c8bca0', 0, 30, 46, 60); r('#b8c8d8', 146, 26, 46, 64);
      // the barbershop on the corner, riddled, its sign hanging
      r('#e8d8b8', 50, 34, 92, 56); r('#3a6a5a', 50, 76, 92, 14);
      g.save(); g.translate(60, 40); g.rotate(.06); r('#1e3a6a', 0, 0, 72, 10); g.fillStyle = '#f3efe4'; g.font = 'bold 7px monospace'; g.textBaseline = 'top'; g.fillText('SALÓN BORICUA', 6, 1.5); g.restore();
      [62, 90, 118].forEach(x => { r('#1a1a1e', x, 54, 16, 18); r('#3a3a3e', x, 54, 16, 1); });
      for (let i = 0; i < 90; i++) r('#2a2a2a', 52 + U.rnd() * 88, 36 + U.rnd() * 50, 1, 1);
      r('#4a4a4e', 0, 90, W2, 30);
      [[16, '#1a1a1e'], [150, '#1a1a1e'], [96, '#4a5034']].forEach(([x, c]) => { r(c, x, 96, 34, 10); r('#e8e8e4', x + 8, 90, 18, 7); r('#1a1a1a', x + 4, 104, 6, 4); r('#1a1a1a', x + 24, 104, 6, 4); });
      // the radio microphone in the foreground
      r('#2a2a2e', 6, 66, 4, 54); r('#9aa0a6', 0, 52, 16, 16); r('#5a5e64', 2, 54, 12, 12); for (let y = 55; y < 66; y += 2) r('#2a2a2e', 3, y, 10, 1);
      r('#c8372d', 2, 68, 12, 5); g.fillStyle = '#f3efe4'; g.font = 'bold 4px monospace'; g.fillText('WKAQ', 2.5, 68.5);
    }
  },
  defeat: { title: { en: 'SILENCE ON THE RADIO', es: 'SILENCIO EN EL RADIO' }, text: { en: 'Keep moving between the windows, and use the barber chairs and the counter. Try again.', es: 'Sigue moviéndote entre las ventanas, y usa las sillas y el mostrador. Inténtalo otra vez.' } }
};
});
