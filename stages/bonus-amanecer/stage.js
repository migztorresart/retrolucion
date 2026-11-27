/* Alternate ending: El amanecer. With every history card collected, the finale continues: after the flag on Cerro de
   Punta, you walk down the mountain at dawn into an imagined free Borikén. Four stops: a mountain town under solar
   roofs, a farm feeding the island, a school with a mural of the people of this game, and a clean beach where the
   yolas are drawn up. No enemies, no timers. Then the finale's slideshow and credits.
   Everything here is imagined: a vision, not history, and the card says so. */
Retro.stage('bonus-amanecer', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const STOPS = { pueblo: { x: 8, z: 16 }, finca: { x: 21, z: 26 }, escuela: { x: 9, z: 37 }, playa: { x: 15, z: 50 } };

function houseTex(v, solar) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g), w = ['#e8a050', '#58a8a0', '#e8d870', '#d87870', '#a8c8e8'][v % 5];
  r(w, 0, 6, 32, 26); for (let x = 0; x < 32; x += 4) r(shade(w, -.1), x, 6, 1, 26);
  if (solar) { r('#2a4a8a', 0, 0, 32, 6); for (let x = 1; x < 32; x += 5) r('#5a8ae0', x, 1, 4, 2); r('#c8ccd0', 0, 5, 32, 1); } else r('#a8acb0', 0, 0, 32, 6);
  r('#3a2e22', 12, 16, 8, 16); r('#ffe8a0', 3, 14, 6, 6); r('#ffe8a0', 23, 14, 6, 6); return tex(c);
}
// the school's wall: a mural of the people of this game, and the flag
function muralTex() {
  const c = cv(64, 32), g = c.getContext('2d'), r = R(g);
  r('#f3e8c8', 0, 0, 64, 32); r('#e8a050', 0, 22, 64, 10);
  const sky = ['#5aa8e0', '#88c0e8', '#f0c878']; for (let y = 0; y < 22; y++) r(sky[Math.floor(y / 8)], 2, y + 2, 60, 1);
  for (let k = 0; k < 9; k++) { const x = 5 + k * 6.5, col = ['#3a2a22', '#5a3a24', '#2a2a3a', '#4a2e1e'][k % 4]; r(col, x, 12, 4, 9); r(col, x + .5, 8, 3, 4); if (k % 3 === 0) r(col, x - 1, 7, 6, 1); }
  for (let y = 0; y < 6; y++) { r(y % 2 ? '#f3efe4' : '#c8302a', 46, 3 + y, 12, 1); } g.fillStyle = '#5aa8e0'; g.beginPath(); g.moveTo(46, 3); g.lineTo(51, 6); g.lineTo(46, 9); g.closePath(); g.fill();
  r('#1a1a1a', 0, 0, 64, 1); r('#1a1a1a', 0, 31, 64, 1);
  g.fillStyle = '#1a1a1a'; g.font = 'bold 5px monospace'; g.fillText('ESCUELA', 22, 30); return tex(c);
}
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#8a5a3a';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 8, 15, 16, 30); } else { r(p.pants || '#3a3a44', 11, 30, 4, 15); r(p.pants || '#3a3a44', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); }
  const top = p.shirt || p.dress; r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); r(p.hair || '#141010', 11, 2, 10, 5);
  if (p.pava) { r('#e8d890', 7, 3, 18, 2); r('#e8d890', 11, 0, 10, 4); }
  if (p.small) { const s = cv(32, 48); s.getContext('2d').drawImage(c, 0, 0, 32, 48, 4, 14, 24, 34); return tex(s); }
  return tex(c);
}

return {
  seed: 2050,
  bonus: true,
  stageLabel: { en: 'El amanecer<br>Imagined', es: 'El amanecer<br>Imaginado' },
  briefing: {
    en: 'The flag is up. The sun is rising. Walk down the mountain and see the island that everyone on that summit fought for. This is not history: it is a dream of what could be.',
    es: 'La bandera está arriba. El sol está saliendo. Baja de la montaña y mira la isla por la que lucharon todas las personas de esa cumbre. Esto no es historia: es un sueño de lo que podría ser.'
  },
  music: { intro: 'borinquena', play: 'danza', win: 'borinquena', lose: 'danza' },
  sky: { top: '#7aa8e0', horizon: '#f8c890', ridges: [['#4a7a5a', 116, 16, 2], ['#5a8a6a', 122, 10, 5]] },
  fog: { color: '#f0d0b0', near: 14, far: 46 },
  noWeapon: true,

  intro: {
    name: { en: 'EL AMANECER', es: 'EL AMANECER' },
    alt: { en: 'The sun rising over mountains and the sea, seen from a summit', es: 'El sol saliendo sobre las montañas y el mar, visto desde una cumbre' },
    lines: [
      { en: 'Every story, kept. Every name, remembered.', es: 'Cada historia, guardada. Cada nombre, recordado.' },
      { en: 'Come down the mountain. Look at what could be.', es: 'Baja de la montaña. Mira lo que podría ser.' }
    ],
    lum(x, y) {
      let v = .45 + y / 300; if (Math.hypot(x - 60, y - 58) < 14 && y < 58) v = .97;
      const ridge = 58 + 8 * Math.sin(x / 13) + 4 * Math.sin(x / 5); if (y > ridge) v = .3 + (y - ridge) / 300;
      if (y > 92) v = .55 + ((x + y) % 6) * .02;
      return v;
    }
  },

  map: {
    W: 30, H: 56, fill: 'g', solid: 'HSKX', block: 'w', hidden: 'X',
    heights: { H: 1.5, S: 1.6, K: .4 },
    layout(G) {
      G.border('X');
      // the trail down from the summit: north to south, winding west, east, west, then to the sea
      G.rect(12, 1, 15, 8, 'd'); G.rect(5, 8, 15, 10, 'd'); G.rect(5, 10, 7, 22, 'd'); G.rect(5, 21, 24, 23, 'd'); G.rect(22, 23, 24, 31, 'd'); G.rect(6, 31, 24, 33, 'd');
      G.rect(6, 33, 8, 42, 'd'); G.rect(6, 42, 18, 44, 'd'); G.rect(14, 44, 17, 47, 'd');
      // the town: houses with solar roofs along the trail
      [[2, 12, 4, 14], [9, 12, 11, 14], [2, 17, 4, 19], [9, 17, 11, 19]].forEach(([a, b, c, d]) => G.rect(a, b, c, d, 'H'));
      // the farm: rows of crops
      for (let x = 17; x < 28; x += 2) G.rect(x, 25, x, 29, 'f');
      // the school
      G.rect(1, 35, 4, 39, 'S');
      // the beach and the sea
      G.rect(1, 47, 28, 50, 's'); G.rect(1, 51, 28, 54, 'w');
    },
    wallKey(x, y, di, G) { const ch = G.grid[y][x]; if (ch === 'H') return 'H_' + ((x * 3 + y) % 4); if (ch === 'S') return (di === 1 || di === 3) && x === 4 ? 'S_m' : 'S_0'; return ch + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'd') { r('#9a7a54', px, py, T, T); speckle(g, T, T, '#9a7a54', 8, .12, px, py); }
      else if (ch === 's') { r('#eadcb4', px, py, T, T); speckle(g, T, T, '#eadcb4', 8, .1, px, py); }
      else if (ch === 'w') { r('#3a9ac0', px, py, T, T); r('#7ac0e0', px + rnd() * 10, py + rnd() * 14, 6, 1); }
      else if (ch === 'f') { r('#5a4030', px, py, T, T); r('#4a8a3a', px + 2, py + 2, T - 4, T - 4); }
      else { r('#6aa04a', px, py, T, T); speckle(g, T, T, '#6aa04a', 10, .15, px, py); }
    }
  },

  textures() {
    const T = {};
    for (let v = 0; v < 4; v++) T['H_' + v] = houseTex(v, true);
    T.S_0 = (() => { const c = cv(32, 32), g = c.getContext('2d'), r = R(g); r('#f3e8c8', 0, 0, 32, 32); r('#e8a050', 0, 24, 32, 8); r('#5aa8e0', 6, 8, 8, 8); r('#5aa8e0', 18, 8, 8, 8); return tex(c); })();
    T.S_m = muralTex(); T.X_0 = T.H_0; T.K_0 = T.H_1;
    { const c = cv(24, 40), g = c.getContext('2d'), r = R(g); r('#6a5a3a', 11, 14, 3, 26); g.fillStyle = '#4a9a3a'; for (let k = 0; k < 5; k++) { g.save(); g.translate(12, 14); g.rotate(-1.3 + k * .65); g.fillRect(0, -2, 12, 4); g.restore(); } r('#e8d040', 15, 18, 4, 6); T.platano = tex(c); }
    { const c = cv(16, 20), g = c.getContext('2d'); for (let i = 0; i < 18; i++) { g.fillStyle = i % 5 ? '#2a6a2a' : '#c8302a'; g.fillRect(2 + rnd() * 12, 2 + rnd() * 16, 3, 3); } T.cafe = tex(c); }
    { const c = cv(48, 16), g = c.getContext('2d'), r = R(g); r('#f3efe4', 2, 6, 44, 6); r('#c8302a', 2, 10, 44, 3); r('#5aa8e0', 6, 4, 4, 2); r('#6b4a2e', 22, 0, 2, 6); T.yola = tex(c); }
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); r('#6a5a44', 15, 20, 3, 44); g.fillStyle = '#3a7a3a'; for (let k = 0; k < 6; k++) { g.save(); g.translate(16, 20); g.rotate(-1.4 + k * .56); g.fillRect(0, -2, 15, 4); g.restore(); } T.palm = tex(c); }
    T.n0 = personTex({ shirt: '#f3efe4', pants: '#5a4a3a', pava: true }); T.n1 = personTex({ dress: '#e8c040', skin: '#6b4226' });
    T.n2 = personTex({ shirt: '#c8302a', pants: '#2a2a30', small: true }); T.n3 = personTex({ dress: '#5aa8e0', skin: '#a87850', small: true });
    T.n4 = personTex({ shirt: '#2f6f5a', pants: '#e8e0c8', skin: '#4a2e1e' }); T.n5 = personTex({ shirt: '#f3efe4', pants: '#3a5a8a', skin: '#c8946a' });
    return T;
  },
  decor: [
    ...[[18, 26], [20, 28], [22, 25.5], [24, 27.5], [26, 26.2], [27, 28.6]].map(([x, z], i) => ({ tex: i % 2 ? 'cafe' : 'platano', x, z, w: i % 2 ? .7 : 1.0, h: i % 2 ? .9 : 1.7 })),
    ...[[5, 48.4], [11, 48.2], [19, 48.6], [25, 48.3]].map(([x, z]) => ({ tex: 'yola', x, z, w: 1.6, h: .55 })),
    ...[[2, 46.4], [27, 46.2], [3, 33.5], [27, 20]].map(([x, z]) => ({ tex: 'palm', x, z, w: 1.4, h: 2.8 }))
  ],
  npcs: [],
  setup(api) {
    // the people of the dawn: neighbors in the town, a jíbaro in the farm, children at the school, fishermen at the shore
    [['n1', 9, 15.6], ['n5', 6.2, 20.4], ['n0', 21, 27.4], ['n2', 6.6, 36.2], ['n3', 7.4, 38.2], ['n4', 14, 47.6], ['n5', 20, 47.8]]
      .forEach(([k, x, z]) => api.makeSprite(api.wallTex(k), k === 'n2' || k === 'n3' ? .6 : .7, k === 'n2' || k === 'n3' ? .8 : 1.05, x, z));
  },

  hudRight: () => ({ label: { en: 'Stops', es: 'Paradas' }, value: `${Math.min(4, ['pueblo', 'finca', 'escuela', 'playa'].indexOf(api.objective) + 1 || 4)}/4` }),

  drawWeapon(g, { kick, bx, by }) { const r = R(g), ox = bx | 0, oy = by | 0; r('#8a5a3a', 30 + ox, 56 + oy, 10, 12); r('#8a5a3a', 58 + ox, 56 + oy, 10, 12); },

  start: { x: 13.5, z: 3, yaw: Math.PI, ammo: 0 },
  enemies: [], pickups: [],

  objectives: [
    { id: 'pueblo', type: 'reach', target: STOPS.pueblo, r: 1.5, ring: true, ringR: 1.3,
      how: { en: 'Follow the trail down the mountain to the glowing circle.', es: 'Sigue el camino montaña abajo hasta el círculo que brilla.' },
      text: { en: 'Down to the mountain town', es: 'Baja al pueblo de la montaña' }, sub: { en: 'Imagined', es: 'Imaginado' },
      done: { en: 'Every roof carries the sun. When the storms come, the lights stay on, because the town makes its own power and shares it.', es: 'Cada techo carga el sol. Cuando llegan las tormentas, las luces siguen encendidas, porque el pueblo hace su propia energía y la comparte.' } },
    { id: 'finca', type: 'reach', target: STOPS.finca, r: 1.5, ring: true, ringR: 1.3,
      text: { en: 'To the farm', es: 'A la finca' }, sub: { en: 'Imagined', es: 'Imaginado' },
      done: { en: 'Plátanos, coffee, and food for the whole island, grown here and sold here. The ships still come, but the island no longer waits for them to eat.', es: 'Plátanos, café y comida para toda la isla, sembrados aquí y vendidos aquí. Los barcos todavía llegan, pero la isla ya no los espera para comer.' } },
    { id: 'escuela', type: 'reach', target: STOPS.escuela, r: 1.5, ring: true, ringR: 1.3,
      text: { en: 'To the school', es: 'A la escuela' }, sub: { en: 'Imagined', es: 'Imaginado' },
      done: { en: 'The wall is a mural of everyone you met: the Taíno of 1511, Lares, Jayuya, the Young Lords, Vieques. Here, children learn the history this game had to fight to tell.', es: 'La pared es un mural de todas las personas que conociste: los taínos de 1511, Lares, Jayuya, los Young Lords, Vieques. Aquí, los niños aprenden la historia que este juego tuvo que luchar para contar.' } },
    { id: 'playa', type: 'reach', target: STOPS.playa, r: 1.6, ring: true, ringR: 1.4,
      text: { en: 'To the sea', es: 'Al mar' }, sub: { en: 'Imagined', es: 'Imaginado' },
      done: { en: 'The beaches belong to the people, the water is clean, and the yolas go out at dawn. The sun is all the way up now.', es: 'Las playas son del pueblo, el agua está limpia y las yolas salen al amanecer. Ya el sol salió completo.' } }
  ],

  victory: {
    caption: { en: 'The beaches belong to the people, the water is clean, and the yolas go out at dawn. El amanecer. Imagined.', es: 'Las playas son del pueblo, el agua está limpia y las yolas salen al amanecer. El amanecer. Imaginado.' },
    alt: { en: 'Dawn over a beach with fishing boats drawn up on the sand, a town with solar roofs on the green mountains behind', es: 'Amanecer sobre una playa con yolas en la arena, y un pueblo con techos solares en las montañas verdes detrás' },
    draw(g) {
      const R2 = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      for (let y = 0; y < 60; y++) { const k = y / 60; R2(`rgb(${Math.round(110 + k * 140)},${Math.round(160 + k * 50)},${Math.round(220 - k * 70)})`, 0, y, 192, 1); }
      g.fillStyle = '#f8d878'; g.beginPath(); g.arc(150, 62, 14, Math.PI, 0); g.fill();
      for (let x = 0; x < 192; x++) { const top = 40 + 9 * Math.sin(x / 17) + 4 * Math.sin(x / 6); R2('#4a8a5a', x, top, 1, 62 - top); }
      for (let k = 0; k < 9; k++) { const x = 14 + k * 9, y = 44 + (k % 3) * 4; R2(['#e8a050', '#58a8a0', '#e8d870'][k % 3], x, y, 7, 6); R2('#2a4a8a', x, y - 2, 7, 2); }
      R2('#3a9ac0', 0, 62, 192, 22); for (let k = 0; k < 8; k++) R2('#f8d898', 120 + k * 4, 66 + k * 2, 18 - k, 1);
      R2('#eadcb4', 0, 84, 192, 36);
      [[24, 92], [64, 96], [104, 90]].forEach(([x, y]) => { R2('#f3efe4', x, y, 30, 5); R2('#c8302a', x, y + 4, 30, 2); R2('#5aa8e0', x + 3, y + 1, 4, 2); });
    },
    title: { en: 'EL AMANECER', es: 'EL AMANECER' },
    text: {
      en: 'None of this has happened. It is a dream, the kind of dream that everyone in this game held onto: a Puerto Rico that decides its own future, feeds itself, lights itself, keeps its beaches for its people, and teaches its children its own history. The struggle is not finished. Whether this dawn comes depends on the people who remember, and the people who act. Gracias por recordar.',
      es: 'Nada de esto ha pasado. Es un sueño, el tipo de sueño que todas las personas de este juego sostuvieron: un Puerto Rico que decide su propio futuro, se alimenta, se ilumina, guarda sus playas para su pueblo y le enseña a sus niños su propia historia. La lucha no ha terminado. Que llegue este amanecer depende de quienes recuerdan, y de quienes actúan. Gracias por recordar.'
    },
    source: { en: 'An imagined future. The stops echo the chapters: Adjuntas, La finca, the history cards, Vieques and Esencia.', es: 'Un futuro imaginado. Las paradas recuerdan los capítulos: Adjuntas, La finca, las tarjetas de historia, Vieques y Esencia.' },
    slideshowAfter: true, creditsFrom: 'libre'
  },
  defeat: { title: { en: 'KEEP WALKING', es: 'SIGUE CAMINANDO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } }
};
});
