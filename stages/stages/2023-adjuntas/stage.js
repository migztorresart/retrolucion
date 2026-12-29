/* Chapter: Insurrección energética. Adjuntas, March 2023.
   Since 2021 a private consortium has run Puerto Rico's power lines, and the blackouts keep coming. In the mountain
   town of Adjuntas, Casa Pueblo, the community organization that began its "energy insurrection" in 1999 with five
   solar panels, built Adjuntas Pueblo Solar: two community microgrids that keep a pizzeria, a bakery, a pharmacy,
   a hardware store, and more running when the grid fails. In March 2023 the town marched to launch them.
   The grid operator appears in play only as "la compañía": dark poles and a dead town. The history card names it.
   Arturo Massol-Deyá of Casa Pueblo appears by name and speaks only from his public statements.
   The town layout is a composite, not a survey. */
// the houses in the opening illustration: [x, y, width, height, solar]
const ADJ_HOUSES = [[8, 78, 10, 8, 0], [22, 82, 8, 7, 1], [34, 76, 9, 8, 0], [46, 84, 10, 8, 0], [68, 80, 10, 8, 1], [82, 77, 8, 7, 0], [94, 83, 11, 8, 0], [14, 94, 10, 8, 0], [30, 98, 12, 9, 0], [52, 96, 10, 8, 1], [72, 95, 9, 8, 0], [88, 99, 12, 9, 1], [104, 92, 9, 8, 0], [6, 108, 11, 9, 0], [40, 110, 10, 8, 0], [62, 109, 12, 9, 0], [96, 111, 10, 8, 0]];
Retro.stage('2023-adjuntas', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const SHOPS = { P: ['PIZZERÍA', '#c8372d', '#e8c890'], F: ['FARMACIA', '#2f8a5a', '#e8e0d0'], N: ['PANADERÍA', '#b8783a', '#f0d8a8'], R: ['FERRETERÍA', '#2f4f8a', '#d8d0c0'] };
const ROOFS = [{ id: 'P', x: 16.5, z: 21, label: 'Pizzería', px: 19.2, pz: 21 }, { id: 'F', x: 14.4, z: 21.5, label: 'Farmacia', px: 10.5, pz: 21.5 },
               { id: 'N', x: 10.5, z: 34.5, label: 'Panadería', px: 10.5, pz: 37 }, { id: 'R', x: 26.5, z: 17.5, label: 'Ferretería', px: 26.5, pz: 21 }];
const DOORS = [{ id: 'A', x: 19.5, z: 3.5 }, { id: 'D', x: 31.5, z: 26.5 }, { id: 'E', x: 2.5, z: 34.5 }];
const OXYGEN = 150;
let panels = {}, lampsOn = [], lampsOff = [], lampGlow = {}, crowd = [], oxT = OXYGEN, oxDone = false, waitFace = {}, waitBeam = {};
// the windows where the families waiting for a lamp look out, on the front wall of each house
const WAITWIN = { A: [19.5, 3.985], D: [31.5, 26.985], E: [2.5, 34.985] };   // the wall surface; each faces north, to the street

/* ---------- facades at night ---------- */
// a mountain-town storefront at night; lit = its windows glowing again
function shopTex(ch, lit) {
  const [name, col, wall] = SHOPS[ch], c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  const w = lit ? wall : shade(wall, -.55);
  r(w, 0, 0, 64, 64); speckle(g, 64, 64, w, 120, .06);
  r(lit ? col : shade(col, -.5), 0, 20, 64, 9); g.fillStyle = lit ? '#fff8e0' : '#5a5650'; g.font = 'bold 7px monospace'; g.textBaseline = 'top'; g.fillText(name, Math.max(2, 32 - name.length * 2.1), 21);
  [6, 40].forEach(x => { r(lit ? '#ffe9a0' : '#1a1e2a', x, 34, 18, 18); r(lit ? '#f8d870' : '#141822', x, 34, 18, 3); r(shade(w, -.3), x + 8, 34, 2, 18); });
  r(lit ? '#ffe9a0' : '#1a1e2a', 26, 34, 12, 30); r(shade(w, -.3), 26, 34, 12, 2);
  for (let x = 4; x < 64; x += 14) { r(lit ? '#ffe9a0' : '#1a1e2a', x, 5, 8, 10); r(shade(w, -.3), x, 15, 8, 1); }
  return tex(c);
}
function houseTex(v, lit) {
  const cols = ['#9fc8e8', '#f0c860', '#e8b8c8', '#c8584a', '#e8d9b0'], c = cv(32, 32), g = c.getContext('2d'), r = R(g);
  const w = lit ? cols[v % 5] : shade(cols[v % 5], -.78), wood = v % 5 === 0 || v % 5 === 3;
  r(w, 0, 0, 32, 32); r(shade(w, -.2), 0, 0, 32, 3);
  if (wood) { for (let y = 3; y < 32; y += 3) r(shade(w, -.12), 0, y, 32, 1); }   // painted boards, like the wooden houses of the mountains
  [4, 20].forEach(x => {
    if (wood) { r(lit ? '#ffe9a0' : '#141822', x, 8, 8, 9); for (let k = 9; k < 17; k += 2) r(lit ? '#8a6a3a' : shade('#6b4a2e', -.5), x, k, 8, 1); }   // louvered shutters
    else { r(lit ? '#ffe9a0' : '#141822', x, 8, 8, 8); r(shade(w, -.4), x + 3, 8, 1, 8); }
  });
  r(lit ? '#c9a46a' : '#2a2018', 13, 16, 6, 16);
  return tex(c);
}
// Casa Pueblo: lit from the start, its solar roof already working, the town's energy oasis
function casaPuebloTex(porch) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g), pink = '#e8a090', trim = '#f3efe4';
  r(pink, 0, 0, 64, 64); speckle(g, 64, 64, pink, 100, .05);
  r(trim, 0, 6, 64, 3); r(trim, 0, 0, 64, 2); [[6, 2, 12], [26, 2, 12], [46, 2, 12]].forEach(([x, y, w]) => r(trim, x, y + 1, w, 2));
  r(trim, 0, 9, 3, 55); r(trim, 61, 9, 3, 55);
  if (!porch) {
    // a side bay: one tall window under a small tin awning, a balustrade below
    const x = 24; r('#8a4a3a', x - 2, 16, 20, 3); r(trim, x, 20, 16, 24); r('#ffe9a0', x + 3, 22, 10, 20); r(trim, x + 7, 22, 2, 20);
    for (let k = x + 1; k < x + 16; k += 2) r(trim, k, 45, 1, 6); r(trim, x, 44, 16, 1); r(trim, x, 51, 16, 1);
    r('#d8e8c8', 0, 58, 64, 6); for (let k = 2; k < 64; k += 5) r('#4f7a3a', k, 55, 3, 5);
    return tex(c);
  }
  // the porch: a shadowed recess, slender white columns, the door and windows behind, balustrade, steps
  r('#7a5048', 18, 14, 28, 36); r(trim, 16, 12, 32, 3);
  [20, 30, 34, 44].forEach(x => { r(trim, x, 15, 2, 34); r('#c8c2b8', x + 1, 15, 1, 34); });
  r('#ffe9a0', 23, 20, 6, 22); r('#ffe9a0', 36, 20, 6, 22); r('#c8a088', 31, 18, 2, 26);
  for (let x = 17; x < 47; x += 3) { r(trim, x, 42, 1, 6); } r(trim, 16, 41, 32, 2); r(trim, 16, 48, 32, 2);
  r(trim, 26, 50, 12, 3); r('#d8d2c8', 25, 53, 14, 3); r('#c8c2b8', 24, 56, 16, 3);
  // side windows with small tin awnings and balustrades below
  [4, 50].forEach(x => { r('#8a4a3a', x - 1, 16, 12, 2); r(trim, x, 19, 10, 20); r('#ffe9a0', x + 2, 21, 6, 16); for (let k = x + 1; k < x + 10; k += 2) r(trim, k, 40, 1, 5); r(trim, x, 39, 10, 1); r(trim, x, 45, 10, 1); });
  // the painted sun over the door
  g.fillStyle = '#f0c820'; g.beginPath(); g.arc(32, 9, 2, 0, 7); g.fill();
  r('#d8e8c8', 0, 58, 64, 6); for (let x = 2; x < 64; x += 5) r('#4f7a3a', x, 56, 3, 4);
  return tex(c);
}
// two-story storefront buildings around the center: a glass storefront below, louvered windows and a balcony rail above
function shop2Tex(ch, lit) {
  const [name, col, wall] = SHOPS[ch], c = cv(64, 96), g = c.getContext('2d'), r = R(g), w = lit ? wall : shade(wall, -.55);
  r(w, 0, 0, 64, 96); speckle(g, 64, 96, w, 140, .05); r(shade(w, -.2), 0, 0, 64, 4);
  for (let x = 4; x < 64; x += 20) { r(lit ? '#ffe9a0' : '#1a1e2a', x, 12, 14, 18); for (let k = 13; k < 30; k += 2) r(shade(w, -.35), x, k, 14, 1); }
  r(shade(w, -.3), 0, 34, 64, 2); for (let x = 2; x < 64; x += 3) r(shade(w, -.3), x, 36, 1, 6); r(shade(w, -.3), 0, 42, 64, 2);
  r(lit ? col : shade(col, -.5), 0, 50, 64, 9); g.fillStyle = lit ? '#fff8e0' : '#5a5650'; g.font = 'bold 7px monospace'; g.textBaseline = 'top'; g.fillText(name, Math.max(2, 32 - name.length * 2.1), 51);
  r(lit ? '#ffe9a0' : '#1a1e2a', 4, 62, 24, 30); r(lit ? '#ffe9a0' : '#1a1e2a', 36, 62, 24, 30); r(shade(w, -.3), 16, 62, 1, 30); r(shade(w, -.3), 48, 62, 1, 30);
  return tex(c);
}
// the yellow neoclassical building beside the pink house: pilasters, a heavy cornice, tall shuttered openings
function yellowTex() {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g), y = shade('#e8c050', -.5);
  r(y, 0, 0, 64, 64); r(shade(y, .15), 0, 0, 64, 6); r(shade(y, -.25), 0, 6, 64, 2);
  [0, 30, 60].forEach(x => r(shade(y, .12), x, 8, 4, 56));
  [12, 42].forEach(x => { r('#3a2a1c', x, 18, 8, 34); r(shade(y, .12), x - 2, 16, 12, 2); });
  r('#d8d0b8', 0, 58, 64, 6);
  return tex(c);
}
// the bright green building across 5516: salmon pilasters in vertical stripes, rows of small windows
function greenTex() {
  const c = cv(64, 96), g = c.getContext('2d'), r = R(g), gr = shade('#8ac860', -.5), sal = shade('#e8805a', -.5);
  r(gr, 0, 0, 64, 96); r(shade(gr, -.2), 0, 0, 64, 3);
  for (let x = 6; x < 64; x += 12) r(sal, x, 3, 4, 60);
  for (let x = 1; x < 64; x += 12) for (let y = 14; y < 60; y += 22) { r('#141822', x, y, 4, 6); r('#2a3040', x, y, 4, 1); }
  r(shade('#3a8a3a', -.45), 0, 64, 64, 32); r(sal, 0, 62, 64, 2);
  return tex(c);
}
// Edificio Antiguo Cafeteros, the old coffee growers' building: cream, two stories, arched openings, a balcony
function cafeterosTex() {
  const c = cv(64, 96), g = c.getContext('2d'), r = R(g), w = shade('#e8dcc0', -.55);
  r(w, 0, 0, 64, 96); r(shade(w, .15), 0, 0, 64, 5); r(shade(w, -.25), 0, 44, 64, 3);
  for (let x = 4; x < 64; x += 15) { r('#1a1e2a', x, 14, 10, 22); r(shade(w, -.3), x - 1, 36, 12, 2); for (let k = x - 1; k < x + 11; k += 2) r(shade(w, -.35), k, 38, 1, 5); }
  for (let x = 4; x < 64; x += 15) { g.fillStyle = '#1a1e2a'; g.beginPath(); g.arc(x + 5, 60, 5, Math.PI, 0); g.fill(); r('#1a1e2a', x, 60, 10, 36); }
  return tex(c);
}
function townHallTex() {
  const c = cv(64, 96), g = c.getContext('2d'), r = R(g), w = shade('#f0ece0', -.55);
  r(w, 0, 0, 64, 96); r(shade(w, .15), 0, 0, 64, 6);
  for (let x = 6; x < 64; x += 14) { r('#1a1e2a', x, 16, 8, 22); r(shade(w, -.3), x - 2, 38, 12, 1); for (let k = x - 2; k < x + 10; k += 2) r(shade(w, -.3), k, 39, 1, 4); r('#1a1e2a', x, 54, 8, 30); }
  return tex(c);
}
// the low salmon wall around the pink house's lawn: oval openings, white iron scrollwork along the top
function lowWallTex() {
  const c = cv(32, 16), g = c.getContext('2d'), r = R(g);
  r(shade('#f0a080', -.3), 0, 6, 32, 10); r(shade('#f3efe4', -.3), 0, 5, 32, 2);
  for (let x = 3; x < 32; x += 6) { g.fillStyle = '#141822'; g.beginPath(); g.ellipse(x, 11, 1.4, 2.5, 0, 0, 7); g.fill(); }
  g.strokeStyle = shade('#f3efe4', -.4); g.lineWidth = 1; for (let x = 0; x < 32; x += 8) { g.beginPath(); g.arc(x + 4, 4, 3, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(x + 4, 2, 1.2, 0, 7); g.stroke(); }
  r(shade('#f3efe4', -.4), 0, 0, 32, 1);
  return tex(c);
}
function churchTex(lit) {
  const c = cv(64, 96), g = c.getContext('2d'), r = R(g), w = lit ? '#f0e8d0' : '#5a5650';
  r(w, 0, 0, 64, 96); r(lit ? '#c8b890' : '#3a3834', 0, 0, 64, 6);
  g.fillStyle = lit ? '#ffe9a0' : '#1a1e2a'; g.beginPath(); g.arc(32, 26, 8, 0, 7); g.fill();
  r(lit ? '#7a4a2a' : '#2a2018', 22, 58, 20, 38); g.fillStyle = lit ? '#7a4a2a' : '#2a2018'; g.beginPath(); g.arc(32, 58, 10, Math.PI, 0); g.fill();
  [8, 50].forEach(x => { r(lit ? '#ffe9a0' : '#1a1e2a', x, 44, 6, 18); g.beginPath(); g.arc(x + 3, 44, 3, Math.PI, 0); g.fill(); });
  return tex(c);
}
// the mountains around the town, dark forest
function hillTex() {
  const c = cv(32, 64), g = c.getContext('2d'), r = R(g);
  r('#142a1e', 0, 0, 32, 64); for (let i = 0; i < 70; i++) { g.fillStyle = ['#1a3424', '#0f2018', '#1e3a28'][i % 3]; g.beginPath(); g.arc(rnd() * 32, rnd() * 64, 2 + rnd() * 3, 0, 7); g.fill(); }
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 9, 15, 14, 22); r(skin, 11, 37, 3, 8); r(skin, 18, 37, 3, 8); }
  else { r(p.pants || '#2a3a5a', 11, 30, 4, 15); r(p.pants || '#2a3a5a', 17, 30, 4, 15); r(p.shirt, 9, 15, 14, 16); }
  const top = p.shirt || p.dress; r(shade(top, -.2), 18, 15, 5, 16); r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  if (p.guayabera) for (let x = 10; x < 23; x += 3) if (x < 14 || x > 18) r('#8a8e9a', x, 17, 1, 13);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  r(p.hair || '#1e1812', 11, 3, 10, 4); if (p.longHair) { r(p.hair || '#1e1812', 10, 3, 2, 13); r(p.hair || '#1e1812', 20, 3, 2, 13); }
  if (p.beard) { r(p.beard, 12, 11, 8, 4); r(shade(p.beard, .25), 14, 14, 4, 2); }
  if (p.glasses) { r('#1a1a1a', 12, 8, 3, 2); r('#1a1a1a', 17, 8, 3, 2); r('#1a1a1a', 15, 8, 2, 1); }
  if (p.lamp) { r('#2a3a6a', 22, 26, 6, 2); r('#ffe9a0', 23, 28, 4, 5); }
  if (p.flag) { r('#6b4a2e', 25, 0, 1, 30); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 26, 0, 12, 8); }
  if (p.sun) { r('#f0c820', 13, 20, 6, 5); }
  return tex(c);
}
const ARTURO = { shirt: '#1e2230', pants: '#2a2a2e', guayabera: true, hair: '#3a3430', beard: '#5a4a3a', glasses: true, skin: '#d8aa84' };

return {
  seed: 2023,
  stageLabel: { en: 'Adjuntas<br>2023', es: 'Adjuntas<br>2023' },
  briefing: {
    en: 'Adjuntas, in the central mountains. Night falls, and the grid goes down again. The only lights in town are at the pink community house up the street, which has run on the sun for years. Go there. Carry solar lamps to the neighbors who can\'t wait, starting with Doña Fela, whose oxygen machine is running on its last battery. Then carry panels to the rooftops of the pizzeria, the pharmacy, the bakery, and the hardware store, and install them. Switch on the microgrid, and gather the town in the plaza.',
    es: 'Adjuntas, en el corazón de la montaña. Cae la noche y se va la luz otra vez. Las únicas luces del pueblo están en la casa comunitaria rosada calle arriba, que lleva años funcionando con el sol. Ve allí. Lleva lámparas solares a los vecinos que no pueden esperar, empezando por Doña Fela, a quien se le acaba la batería de la máquina de oxígeno. Después lleva placas a los techos de la pizzería, la farmacia, la panadería y la ferretería, e instálalas. Enciende la microrred y reúne al pueblo en la plaza.'
  },
  music: { intro: 'coquiNight', play: 'coquiNight', win: 'seisChorreao', lose: 'lament' },
  sky: {
    top: '#0e1430', horizon: '#3a3058', ridges: [], repeat: 1,
    // the mountains around Adjuntas, the Sleeping Giant's profile among them, under a sky full of stars
    paint(g) {
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,240,${.3 + Math.random() * .6})`; g.fillRect(Math.random() * 1024, Math.random() * 110, 1, 1); }
      g.fillStyle = '#0c1a14';
      for (let x = 0; x < 1024; x++) { const t = x / 1024 * Math.PI * 2; let y = 116 - 10 * Math.sin(t * 3 + 1) - 6 * Math.sin(t * 7);
        if (x > 300 && x < 520) { const u = (x - 300) / 220; y = Math.min(y, 102 - 14 * Math.exp(-((u - .2) ** 2) / .006) - 8 * Math.exp(-((u - .5) ** 2) / .02) - 10 * Math.exp(-((u - .8) ** 2) / .01)); }
        g.fillRect(x, y, 1, 140 - y); }
    }
  },
  fog: { color: '#141a32', near: 6, far: 26 },
  noWeapon: true,
  loadMax: 2, loadOne: true, loadRadius: 1.6,
  loadSpots: [
    { id: 'lamps', x: 18.6, z: 31, count: 3, when: ['lamps'], label: { en: 'Take a solar lamp', es: 'Coge una lámpara solar' } },
    { id: 'panels', x: 18.6, z: 32.4, count: 4, when: ['install'], label: { en: 'Take a solar panel', es: 'Coge una placa solar' } }
  ],
  placeSpots: DOORS, placeLabel: { en: 'Give the lamp', es: 'Entregar la lámpara' }, placeRadius: 1.4,
  piles: ROOFS, pilePresses: 7, pileNeedsCarry: true,
  needCarry: { en: 'You need a panel. They\'re stacked at the community house.', es: 'Necesitas una placa. Están amontonadas en la casa comunitaria.' },
  action: {
    cooldown: .22,
    label: api => ({ install: { en: 'Install', es: 'Instalar' }, switch: { en: 'Switch on', es: 'Encender' }, fiesta: { en: 'Chant', es: 'Corear' } })[api.objective] || { en: 'Install', es: 'Instalar' }
  },

  intro: {
    name: { en: 'ADJUNTAS', es: 'ADJUNTAS' },
    alt: { en: 'Digitized aerial photograph of the solar rooftops of Adjuntas', es: 'Foto aérea digitalizada de los techos solares de Adjuntas' },
    portrait: window.ADJUNTAS_PORTRAIT,
    lines: [
      { en: 'Adjuntas, in the central mountains. March 2023.', es: 'Adjuntas, en el corazón de la montaña. Marzo de 2023.' },
      { en: 'Since 2021 a private consortium has run the island\'s power lines, and the blackouts keep coming.', es: 'Desde 2021 un consorcio privado opera las líneas eléctricas de la isla, y los apagones siguen.' },
      { en: 'Up the street, in a pink house that never goes dark, Arturo and his neighbors have an answer: energy in the hands of the people.', es: 'Calle arriba, en una casa rosada que nunca se apaga, Arturo y sus vecinos tienen una respuesta: la energía en manos del pueblo.' }
    ],
    // fallback if the photo is missing: an original drawing of the town at dusk
    lum(x, y) {
      let v = .62 - y / 300;                                                          // the dusk sky
      const far = 46 + 8 * Math.sin(x / 16) + 4 * Math.sin(x / 7), near = 62 + 10 * Math.sin(x / 22 + 1) + 3 * Math.sin(x / 6);
      if (y > far) v = .36; if (y > near) v = .26;                                     // two ridges of mountains
      if (Math.abs(x - 60) < 3 && y > 52 && y < 76) v = .62; if (Math.abs(x - 60) < 1 && y > 47 && y <= 52) v = .62;   // the church tower
      for (const [hx, hy, ww, hh, sol] of ADJ_HOUSES) { if (x >= hx && x < hx + ww && y >= hy && y < hy + hh) v = sol ? .44 : .2; if (x >= hx - 1 && x < hx + ww + 1 && y >= hy - 3 && y < hy) v = sol ? .5 : .16; }
      return v;
    }
  },

  // Laid out on the real street plan of downtown Adjuntas (from the map the user supplied), about 8 m to a tile:
  // Route 5516 (Calle Rodulfo González) runs north–south and bends southeast toward the Río Cidra; the plaza sits
  // a block west of it, north of Calle César González; the pink house is on the east side of 5516, with Calle Berio
  // heading west almost opposite. Where a building's exact place isn't known (the church's side of the plaza, the
  // pizzeria, pharmacy, and hardware store), it is placed plausibly and the code says so.
  // Legend: c street, p plaza, L the pink house's lawn, q Plaza de la Independencia Energética, w Río Cidra,
  // T houses, K the pink house, Y the yellow neoclassical building beside it, W its low wall with iron scrollwork,
  // I church, H government building, C Edificio Antiguo Cafeteros, G green building across 5516, N panadería,
  // P F R pizzeria, pharmacy, hardware store (placement approximate), A D E neighbors, M mountainside, X edge
  map: {
    W: 40, H: 48, fill: 'T', solid: 'TKYWIHCGPFNRADEMX', block: 'w', hidden: 'X',
    heights: { T: 1.5, K: 1.7, Y: 2.0, W: .55, I: 2.8, H: 2.4, C: 2.4, G: 2.6, P: 2.4, F: 2.4, N: 2.4, R: 2.4, A: 1.4, D: 1.4, E: 1.4, M: 3.4 },
    layout(G) {
      const { grid } = G;
      G.rect(1, 2, 38, 3, 'c');                       // Calle Santa Ana
      G.rect(1, 8, 13, 8, 'c');                       // the street along the north side of the plaza
      G.rect(5, 1, 6, 34, 'c');                       // the one-way street west of the plaza
      G.rect(1, 16, 38, 17, 'c');                     // Calle César González (Route 123)
      G.rect(17, 25, 38, 26, 'c');                    // Calle Joaquín Martínez de Andino
      G.rect(1, 33, 13, 34, 'c');                     // Calle Berio
      G.rect(14, 1, 16, 38, 'c');                     // Route 5516, Calle Rodulfo González
      G.rect(7, 9, 13, 15, 'p');                      // the plaza
      G.rect(1, 9, 4, 14, 'I'); G.rect(1, 18, 4, 22, 'H');
      G.rect(17, 9, 25, 14, 'C');
      G.rect(17, 19, 21, 23, 'P'); G.rect(8, 19, 13, 24, 'F'); G.rect(24, 19, 29, 23, 'R');
      G.rect(8, 27, 13, 32, 'G'); G.rect(8, 35, 13, 39, 'N');
      G.rect(17, 27, 19, 34, 'L'); G.rect(20, 27, 26, 28, 'Y'); G.rect(20, 29, 26, 33, 'K');
      for (let z = 27; z <= 34; z++) if (z !== 31 && z !== 32) grid[z][17] = 'W';
      G.rect(17, 35, 27, 39, 'q');
      for (let z = 38; z <= 44; z++) { const x0 = 14 + Math.round((z - 38) * 1.6); G.rect(x0, z, Math.min(38, x0 + 3), z, 'c'); }   // 5516 bending southeast
      G.rect(18, 4, 21, 7, 'A'); G.rect(30, 27, 33, 30, 'D'); G.rect(1, 35, 4, 38, 'E');
      G.rect(1, 45, 38, 46, 'w');                     // the Río Cidra
      G.border('M');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x];
      if ('PFNRADEI'.includes(ch)) return ch + '_0';
      if (ch === 'K') return 'K_' + (di === 2 && y === 30 ? 1 : di === 2 && y === 31 ? 2 : 0);
      if (ch === 'T') return 'T_' + (((x * 7 + y * 13) >> 1) % 5);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'c') { r('#2a2c34', px, py, T, T); speckle(g, T, T, '#2a2c34', 10, .2, px, py); }
      else if (ch === 'p') { r('#4a4a52', px, py, T, T); r('#3a3a42', px, py, T, 1); r('#3a3a42', px, py, 1, T); if ((px / T + py / T) % 2 === 0) r('#52525a', px + 2, py + 2, T - 4, T - 4); }
      else if (ch === 'L') { r('#2f4a2a', px, py, T, T); speckle(g, T, T, '#2f4a2a', 20, .25, px, py); }
      else if (ch === 'w') { r('#1e2e3a', px, py, T, T); for (let i = 0; i < 3; i++) r('#3a4e5e', px + rnd() * 12, py + rnd() * 14, 4, 1); }
      else if (ch === 'q') {
        r('#4a4a50', px, py, T, T);
        const cx = 22 * T, cy = 37 * T; for (let y = 0; y < T; y += 2) for (let x = 0; x < T; x += 2) { const a = Math.atan2(py + y - cy, px + x - cx); if (Math.floor((a + Math.PI) / (Math.PI / 8)) % 2 === 0) r('#6a6058', px + x, py + y, 2, 2); }
      }
      else r('#1a1a22', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    'PFNR'.split('').forEach(ch => { T[ch + '_0'] = shop2Tex(ch, false); T[ch + '_1'] = shop2Tex(ch, true); });
    T.Y_0 = yellowTex(); T.G_0 = greenTex(); T.C_0 = cafeterosTex(); T.H_0 = townHallTex(); T.W_0 = lowWallTex();
    // the big shade trees of the plaza and the lawn, and the Taíno petroglyph stone recovered and set in the plaza
    { const c = cv(48, 64), g = c.getContext('2d'), r = R(g); r('#3a2e24', 21, 30, 6, 34);
      for (let i = 0; i < 120; i++) { g.fillStyle = ['#14281a', '#1a3222', '#0f2014', '#203a26'][i % 4]; g.beginPath(); g.arc(24 + (rnd() - .5) * 44, 18 + (rnd() - .5) * 28, 2.5 + rnd() * 3, 0, 7); g.fill(); } T.bigTree = tex(c); }
    { const c = cv(24, 24), g = c.getContext('2d'), r = R(g); g.fillStyle = '#4a4a50'; g.beginPath(); g.ellipse(12, 14, 10, 9, 0, 0, 7); g.fill();
      g.strokeStyle = '#2a2a30'; g.lineWidth = 1; g.beginPath(); g.arc(12, 13, 5, 0, 7); g.stroke(); r('#2a2a30', 9, 11, 2, 2); r('#2a2a30', 13, 11, 2, 2); r('#2a2a30', 10, 16, 4, 1); T.petro = tex(c); }
    for (let v = 0; v < 5; v++) T['T_' + v] = houseTex(v, false);
    ['A', 'D', 'E'].forEach((ch, i) => { T[ch + '_0'] = houseTex(i + 1, false); T[ch + '_1'] = houseTex(i + 1, true); });
    T.K_0 = casaPuebloTex(false);
    // the porch spans the two center panels: draw it once, stretched wide, and split it into left and right halves
    { const full = casaPuebloTex(true).image, wide = cv(128, 64), wg = wide.getContext('2d'); wg.imageSmoothingEnabled = false; wg.drawImage(full, 0, 0, 128, 64);
      [0, 1].forEach(i => { const h = cv(64, 64); h.getContext('2d').drawImage(wide, i * 64, 0, 64, 64, 0, 0, 64, 64); T['K_' + (1 + i)] = tex(h); }); } T.I_0 = churchTex(false); T.I_1 = churchTex(true); T.M_0 = hillTex(); T.X_0 = T.M_0;
    T.arturo = personTex(ARTURO);
    const looks = [{ shirt: '#f3efe4', flag: true }, { dress: '#e0733c', longHair: true, lamp: true }, { shirt: '#2f6f5a', sun: true }, { shirt: '#c8372d' },
      { dress: '#3d9ad6', longHair: true }, { shirt: '#e8c24a', flag: true }, { shirt: '#1a1a1e', sun: true }, { shirt: '#7a4a8a', lamp: true }];
    looks.forEach((p, i) => { T['crowd' + i] = personTex(p); });
    // the solar trees of the Plaza de la Independencia Energética: poles branching into panels
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); r('#5a4430', 15, 14, 3, 50);
      [[2, 2], [18, 6], [4, 16], [20, 20]].forEach(([x, y]) => { r('#1e2a5a', x, y, 12, 8); for (let k = 0; k < 12; k += 3) r('#4a6ab0', x + k, y, 1, 8); r('#4a6ab0', x, y + 4, 12, 1); r('#5a4430', x + 6, y + 8, 2, 6); });
      T.solarTree = tex(c); }
    // a neighbor at a dark window, lit only by a candle, waiting for a lamp
    const face = (skin, hair) => { const c = cv(24, 20), g = c.getContext('2d'), r = R(g); r('#0a0c12', 0, 0, 24, 20);
      const gl = g.createRadialGradient(6, 15, 1, 6, 15, 12); gl.addColorStop(0, 'rgba(255,190,90,.55)'); gl.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gl; g.fillRect(0, 0, 24, 20);
      r(skin, 9, 5, 8, 10); r(hair, 8, 3, 10, 4); r('#1a1a1a', 10, 8, 2, 1); r('#1a1a1a', 14, 8, 2, 1); r('#f3efe4', 5, 14, 2, 4); r('#ffd060', 5, 11, 2, 3);
      for (let y = 1; y < 20; y += 3) r('#3a3e44', 0, y, 24, 1); r('#8a8e94', 0, 0, 24, 1); r('#8a8e94', 0, 19, 24, 1); r('#8a8e94', 0, 0, 1, 20); r('#8a8e94', 23, 0, 1, 20); return tex(c); };
    T.waitFace0 = face('#c48a5e', '#c9c2b8'); T.waitFace1 = face('#8a5a39', '#1e1812'); T.waitFace2 = face('#d8aa84', '#2a1e16');
    { const c = cv(8, 96), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, 'rgba(255,240,180,0)'); gr.addColorStop(1, 'rgba(255,225,140,.75)'); g.fillStyle = gr; g.fillRect(1, 0, 6, 96); g.fillStyle = 'rgba(255,255,230,.5)'; g.fillRect(3, 0, 2, 96); T.waitBeam = tex(c); }
    return T;
  },
  decor: [
    ...[[17.6, 35.6], [27, 35.6], [17.6, 39], [27, 39]].map(([x, z]) => ({ tex: 'solarTree', x, z, w: 1.4, h: 2.8 })),
    ...[[8, 10], [12.6, 10], [8, 14.4], [12.6, 14.4]].map(([x, z]) => ({ tex: 'bigTree', x, z, w: 3.0, h: 3.8 })),
    ...[[18.4, 28], [18.8, 34]].map(([x, z]) => ({ tex: 'bigTree', x, z, w: 2.6, h: 3.4 })),
    { tex: 'petro', x: 12.8, z: 12.4, w: .8, h: .8 },
    ...[[14.6, 27], [6.4, 30], [24, 25.6], [36, 17.4]].map(([x, z], i) => ({ tex: 'crowd' + i, x, z, w: .7, h: 1.05 }))
  ],

  setup(api) {
    // the homes waiting for a solar lamp: a face at the dark window by a candle, and a beam of light over the door
    DOORS.forEach((d, i) => { const [wx, wz] = WAITWIN[d.id];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .52), new THREE.MeshBasicMaterial({ map: api.wallTex('waitFace' + i) }));
      m.position.set(wx, 1.0, wz); m.rotation.y = Math.PI; api.scene.add(m); waitFace[d.id] = m;   // flat in the window, not floating
      waitBeam[d.id] = api.soften(api.makeSprite(api.wallTex('waitBeam'), .45, 5, d.x, d.z, 2.5)); });
    const { P3 } = api;
    // solar panels already working on the pink house's roof, and the stacks of lamps and panels inside its gate
    for (let k = 0; k < 3; k++) P3.box({ x: 23, z: 29.8 + k * 1.4, y: 1.75, w: 5, h: .06, d: 1.2, color: '#1e2a5a', rotX: .2 });
    P3.box({ x: 18.6, z: 32.6, w: .6, h: .35, d: .3, color: '#1e2a5a' }); P3.box({ x: 18.6, z: 30.8, w: .45, h: .25, d: .3, color: '#c9a46a' });
    // granite benches on the lawn and in the plaza
    [[18.5, 29.2], [8.6, 12.2], [12, 12.2], [10.3, 9.6], [10.3, 14.8]].forEach(([x, z]) => P3.box({ x, z, y: .2, w: .9, h: .08, d: .3, color: '#8a8a88' }));
    // the plaza's gazebo
    [[9.6, 11.6], [11, 11.6], [9.6, 13], [11, 13]].forEach(([x, z]) => P3.box({ x, z, w: .08, h: 1.5, d: .08, color: '#c8c2b8' }));
    P3.cone({ x: 10.3, z: 12.3, y: 1.5, r: 1.2, h: .6, color: '#5a3a2a', seg: 8 });
    // the church's bell tower, facing the plaza
    P3.box({ x: 2.5, z: 11.5, y: 2.8, w: 1.2, h: 1.4, d: 1.2, color: '#5a5650' }); P3.cone({ x: 2.5, z: 11.5, y: 4.2, r: .8, h: .9, color: '#3a3834', seg: 4 });
    // a flagpole in front of the green building, as in the photograph
    P3.box({ x: 13.4, z: 30, w: .06, h: 2.8, d: .06, color: '#c8c2b8' });
    // panels waiting on each business roof, shown once installed
    ROOFS.forEach(rf => { panels[rf.id] = [0, 1].map(k => P3.box({ x: rf.px - .8 + k * 1.6, z: rf.pz, y: 2.45, w: 1.4, h: .06, d: 2.2, color: '#1e2a5a', rotX: .25 })); panels[rf.id].forEach(m => { m.visible = false; }); });
    // the solar canopy over the Plaza de la Independencia Energética
    P3.box({ x: 22.5, z: 37, y: 2.1, w: 8, h: .08, d: 3.6, color: '#1e2a5a', rotX: .12 });
    for (let k = 0; k < 7; k++) P3.box({ x: 19 + k * 1.15, z: 37, y: 2.18, w: .04, h: .02, d: 3.6, color: '#4a6ab0' });
    [[19, 35.5], [26, 35.5], [19, 38.5], [26, 38.5]].forEach(([x, z]) => P3.box({ x, z, w: .1, h: 2.1, d: .1, color: '#d8d4c8' }));
    // the battery cabinet of the microgrid
    P3.box({ x: 22.5, z: 38.6, w: 1.4, h: 1.2, d: .7, color: '#d8d4c8' }); P3.box({ x: 22.5, z: 38.24, y: .8, w: .5, h: .2, d: .02, color: '#2f8a5a' });
    // teal streetlamps around the plaza and along 5516: dark, until the microgrid comes on
    [[6.6, 9.2], [13.4, 9.2], [6.6, 15.4], [13.4, 15.4], [16.6, 20], [13.6, 26], [16.6, 32], [13.6, 36]].forEach(([x, z]) => {
      P3.box({ x, z, w: .08, h: 1.9, d: .08, color: '#2a5a5a' });
      lampsOff.push(P3.box({ x, z, y: 1.9, w: .28, h: .2, d: .28, color: '#2a3a3a' }));
      const on = P3.box({ x, z, y: 1.9, w: .3, h: .22, d: .3, color: '#ffe9a0' }); on.visible = false; lampsOn.push(on);
    });
    // dead power poles along 5516, the company's wires sagging dark
    for (let z = 4; z < 38; z += 5) P3.box({ x: 13.7, z, w: .12, h: 2.6, d: .12, color: '#5a4a3a' });
    P3.box({ x: 13.7, z: 20.5, y: 2.4, w: .02, h: .02, d: 33, color: '#1a1a1a' });
  },
  reset(api) {
    oxT = OXYGEN; oxDone = false; DOORS.forEach(d => { if (waitFace[d.id]) waitFace[d.id].visible = true; if (waitBeam[d.id]) waitBeam[d.id].visible = true; });
    Object.values(panels).forEach(ms => ms.forEach(m => { m.visible = false; }));
    lampsOn.forEach(m => { m.visible = false; }); lampsOff.forEach(m => { m.visible = true; });
    crowd.forEach(s => { s.visible = false; });
    'PFNRADEI'.split('').forEach(ch => api.setWall(ch + '_0', api.wallTex(ch + '_0')));
  },
  onPlace(d, api) {
    api.setWall(d.id + '_0', api.wallTex(d.id + '_1'));
    if (waitFace[d.id]) waitFace[d.id].visible = false; if (waitBeam[d.id]) waitBeam[d.id].visible = false;
    if (d.id === 'A') { oxDone = true; api.say({ en: 'Doña Fela\'s oxygen machine hums back to life.', es: 'La máquina de oxígeno de Doña Fela vuelve a sonar.' }); }
  },
  onSwept(rf, api) { panels[rf.id].forEach(m => { m.visible = true; }); api.say({ en: `Panels on the ${rf.label}.`, es: `Placas en la ${rf.label}.` }); },
  onTick(dt, api) {
    if (api.objective === 'lamps' && !oxDone) { oxT -= dt; if (oxT <= 0) api.fail('oxygen'); }
  },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0, o = api.objective, n = api.carry;
    if (o === 'lamps' && n > 0) {
      for (let i = 0; i < n; i++) { const x = 36 + i * 22 + ox, y = 40 - i * 4 + oy; r('#1e2a5a', x, y, 18, 4); r('#4a6ab0', x + 2, y, 1, 4); r('#c9c2b0', x + 2, y + 4, 14, 3); r('#ffe9a0', x + 3, y + 7, 12, 12); r('#c9c2b0', x + 2, y + 19, 14, 3); }
      r('#b07b52', 30 + ox, 56 + oy, 12, 10); r('#b07b52', 70 + ox, 56 + oy, 12, 10);
    } else if (o === 'install') {
      if (n > 0) { r('#1e2a5a', 22 + ox, 26 + oy, 52, 32); for (let k = 0; k < 52; k += 8) r('#4a6ab0', 22 + k + ox, 26 + oy, 1, 32); for (let k = 0; k < 32; k += 8) r('#4a6ab0', 22 + ox, 26 + k + oy, 52, 1); r('#c9c2b0', 22 + ox, 26 + oy, 52, 2); }
      // the wrench, turning with each press
      g.save(); g.translate(66 + ox, 52 + oy); g.rotate(-.6 + kick * .9); r('#9aa0a6', -3, -26, 6, 30); r('#9aa0a6', -7, -32, 14, 8); r('#1a1a22', -3, -32, 6, 4); g.restore();
      r('#b07b52', 60 + ox, 52 + oy, 12, 10);
    } else if (o === 'switch') {
      const k = kick * 14 | 0; r('#3a3a42', 44 + ox, 30 + oy, 8, 30); r('#c8372d', 40 + ox, 24 + oy + k, 16, 10); r('#b07b52', 42 + ox, 34 + oy + k, 12, 10);
    } else if (o === 'fiesta') {
      const k = kick * 14 | 0; r('#6b4a2e', 46 + ox, 10 + oy - k, 3, 60); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 49 + ox, 10 + oy - k, 30, 20); r('#b07b52', 40 + ox, 44 + oy - k, 14, 12);
    } else {
      // a flashlight cutting the dark
      r('#2a2a2e', 56 + ox, 46 + oy, 10, 22); r('#ffe9a0', 56 + ox, 42 + oy, 10, 4); r('#b07b52', 52 + ox, 56 + oy, 16, 12);
    }
  },
  hudRight: c => api.objective === 'lamps' ? { label: { en: 'Oxygen', es: 'Oxígeno' }, value: oxDone ? '✓' : `${Math.max(0, Math.ceil(oxT))}s` } : { label: { en: 'Roofs', es: 'Techos' }, value: `${c.swept}/4` },

  start: { x: 15, z: 12, yaw: Math.PI, ammo: 0 },
  enemyTypes: {}, enemies: [], pickups: [],

  npcs: [
    { id: 'arturo', x: 18.6, z: 29.8, name: 'Arturo', draw: () => personTex(ARTURO),
      lines: [
        { en: 'Welcome to the energy oasis. When the grid falls, people come here to plug in what keeps them alive.', es: 'Bienvenido al oasis energético. Cuando se cae la red, la gente viene aquí a conectar lo que los mantiene vivos.' },
        { en: 'After María, we learned that blackouts kill. So we stopped waiting.', es: 'Después de María, aprendimos que los apagones matan. Así que dejamos de esperar.' },
        { en: 'Energy should be in the hands of the people, of the community itself. Take the lamps first. Then the panels: the pizzeria, the pharmacy, the bakery, the hardware store.', es: 'La energía debe estar en manos de la gente, de la propia comunidad. Lleva las lámparas primero. Después las placas: la pizzería, la farmacia, la panadería, la ferretería.' }
      ],
      card: {
        title: { en: 'The community house', es: 'La casa comunitaria' },
        text: {
          en: 'Since 1980, a community organization in Adjuntas has defended these mountains: its first fight stopped open-pit mining here, and it won. In 1999 it put five solar panels on its roof and began what it calls an "energy insurrection." After Hurricane María, when Adjuntas waited about a year for power, its pink house was the town\'s energy oasis, and it handed out thousands of solar lamps. Since then it has installed more than three thousand panels in some 400 solar projects.',
          es: 'Desde 1980, una organización comunitaria de Adjuntas ha defendido estas montañas: su primera lucha detuvo la minería a cielo abierto aquí, y ganó. En 1999 puso cinco placas solares en su techo y comenzó lo que llama una "insurrección energética". Después del huracán María, cuando Adjuntas esperó cerca de un año por la luz, su casa rosada fue el oasis energético del pueblo, y repartió miles de lámparas solares. Desde entonces ha instalado más de tres mil placas en unos 400 proyectos solares.'
        },
        source: { en: 'Primera Hora; Dialogue Earth (2025).', es: 'Primera Hora; Dialogue Earth (2025).' }
      } },
    { id: 'vecino', x: 15.4, z: 24.2, name: { en: 'Neighbor with a dead fridge', es: 'Vecino con la nevera muerta' },
      draw: () => personTex({ shirt: '#e8dcc0', pants: '#5a4a3a', hair: '#c9c2b8' }),
      lines: [
        { en: 'Third blackout this month. Everything in the fridge, gone again.', es: 'Tercer apagón este mes. Todo lo de la nevera, perdido otra vez.' },
        { en: 'And the bill keeps going up. We pay more for less, and the company that runs the lines answers to somebody far away.', es: 'Y la factura sigue subiendo. Pagamos más por menos, y la compañía que maneja las líneas le responde a alguien bien lejos.' }
      ],
      card: {
        title: { en: 'The grid in private hands', es: 'La red en manos privadas' },
        text: {
          en: 'In 2021 the government handed Puerto Rico\'s power lines to LUMA Energy, a private consortium owned by two North American companies, under a contract signed in 2020. The blackouts did not stop, and the name became a byword for them. In 2025 the government began moving to cancel the contract and sued, and LUMA countersued. In October 2026, protests broke out across the island over rising bills and frequent outages.',
          es: 'En 2021 el gobierno le entregó las líneas eléctricas de Puerto Rico a LUMA Energy, un consorcio privado de dos compañías norteamericanas, bajo un contrato firmado en 2020. Los apagones no pararon, y el nombre se convirtió en sinónimo de ellos. En 2025 el gobierno comenzó el proceso para cancelar el contrato y demandó, y LUMA contrademandó. En octubre de 2026 estallaron protestas en toda la isla por las facturas en alza y los apagones frecuentes.'
        },
        source: { en: 'Metro (2025); Primera Hora (2026); Expansión (2026); EFE (October 2026).', es: 'Metro (2025); Primera Hora (2026); Expansión (2026); EFE (octubre de 2026).' }
      } },
    { id: 'pizzero', x: 16.4, z: 19.6, name: { en: 'Pizzeria owner', es: 'Dueña de la pizzería' },
      draw: () => personTex({ shirt: '#f3efe4', pants: '#3a3a40', longHair: true, skin: '#c9926a' }),
      lines: [
        { en: 'Every blackout, I throw out the dough and send the girls home. A town can\'t live like that.', es: 'Cada apagón, boto la masa y mando a las muchachas pa\' su casa. Un pueblo no puede vivir así.' },
        { en: 'With the panels and the battery, we keep cooking when the whole island goes dark. And the money stays here, in Adjuntas.', es: 'Con las placas y la batería, seguimos cocinando aunque se apague la isla entera. Y el dinero se queda aquí, en Adjuntas.' }
      ],
      card: {
        title: { en: 'Adjuntas Pueblo Solar', es: 'Adjuntas Pueblo Solar' },
        text: {
          en: 'In the center of Adjuntas, the community and its neighbors built the island\'s first community microgrids. Businesses including a pizzeria, a bakery, a pharmacy, a hardware store, and a church formed their own association, ACESA, to run them. The panels and batteries can cut loose from the grid and keep the town center working through a blackout. They were built, the organizers said, without federal funds.',
          es: 'En el centro de Adjuntas, la comunidad y sus vecinos construyeron las primeras microrredes comunitarias de la isla. Comercios como una pizzería, una panadería, una farmacia, una ferretería y una iglesia formaron su propia asociación, ACESA, para administrarlas. Las placas y las baterías pueden separarse de la red y mantener el centro del pueblo funcionando durante un apagón. Se construyeron, dijeron los organizadores, sin fondos federales.'
        },
        source: { en: 'Canary Media (2023); Metro (March 2023).', es: 'Canary Media (2023); Metro (marzo de 2023).' }
      } }
  ],

  objectives: [
    { id: 'oasis', type: 'reach', target: { x: 18.6, z: 31.5 }, r: 1.8,
      text: { en: 'Go to the pink house, the only light in town', es: 'Ve a la casa rosada, la única luz del pueblo' }, sub: { en: 'South down 5516, past Calle Andino, behind the low salmon wall', es: 'Bajando por la 5516, pasando la calle Andino, detrás del murito color salmón' },
      done: { en: 'Neighbors are already plugging in phones and medicine coolers. Doña Fela\'s oxygen battery is running out: take her a lamp and a charge, fast. Lamps are by the door.', es: 'Los vecinos ya están conectando celulares y neveritas de medicina. A Doña Fela se le acaba la batería del oxígeno: llévale una lámpara y carga, rápido. Las lámparas están en la puerta.' } },
    { id: 'lamps', type: 'place', count: 3, target: DOORS[0],
      how: { en: 'Carry each lamp to a house with a beam of light over its door and a face at the dark window, and use E. Doña Fela first: her oxygen machine needs power.', es: 'Lleva cada lámpara a una casa con un rayo de luz sobre la puerta y una cara en la ventana oscura, y usa E. Doña Fela primero: su máquina de oxígeno necesita electricidad.' },
      text: { en: 'Carry solar lamps to the neighbors', es: 'Lleva lámparas solares a los vecinos' },
      sub: c => ({ en: `${c.placed}/3 delivered: Doña Fela first, up on Calle Santa Ana, north of the plaza`, es: `${c.placed}/3 entregadas: Doña Fela primero, arriba en la calle Santa Ana, al norte de la plaza` }),
      done: { en: 'Three homes lit. Now the panels: four roofs on the main street.', es: 'Tres casas alumbradas. Ahora las placas: cuatro techos en la calle principal.' } },
    { id: 'install', type: 'sweep', count: 4, target: ROOFS[0],
      text: { en: 'Install panels on the four businesses', es: 'Instala placas en los cuatro comercios' },
      sub: c => ({ en: `${c.swept}/4 roofs. Panels are stacked at the pink house.`, es: `${c.swept}/4 techos. Las placas están en la casa rosada.` }),
      done: { en: 'Four roofs of panels. Now the battery: the cabinet under the solar canopy, just south of the pink house.', es: 'Cuatro techos con placas. Ahora la batería: el gabinete bajo el techo solar, al sur de la casa rosada.' } },
    { id: 'switch', type: 'hold', target: { x: 22.5, z: 37.6 }, r: 1.6, seconds: 4, press: 8, pressSound: 'pull',
      text: { en: 'Switch on the microgrid', es: 'Enciende la microrred' },
      sub: c => ({ en: `Connecting: ${Math.round(c.progress * 100)}%`, es: `Conectando: ${Math.round(c.progress * 100)}%` }),
      done: { en: 'The center of Adjuntas lights up while the mountains stay dark. People pour out into the plaza.', es: 'El centro de Adjuntas se enciende mientras las montañas siguen a oscuras. La gente sale a la plaza.' },
      onDone(api) {
        'PFNRI'.split('').forEach(ch => api.setWall(ch + '_0', api.wallTex(ch + '_1')));
        lampsOn.forEach(m => { m.visible = true; }); lampsOff.forEach(m => { m.visible = false; });
      } },
    { id: 'fiesta', type: 'hold', target: { x: 10.3, z: 12.3 }, r: 3.0, seconds: 6, press: 16, pressSound: 'chant',
      text: { en: 'Gather the town in the plaza', es: 'Reúne al pueblo en la plaza' }, sub2: 0,
      sub: c => ({ en: '"¡La energía en manos del pueblo!"', es: '"¡La energía en manos del pueblo!"' }),
      onPress(p, api) {
        if (!crowd.length) [[7.6, 11], [8.4, 13.4], [12.6, 11], [12.2, 13.6], [9.2, 9.6], [11.6, 9.6], [9.2, 14.9], [11.6, 14.9], [7.4, 12.4], [13.2, 12.4], [8.6, 10.4], [12, 14.6], [6.4, 12], [14.4, 13]]
          .forEach(([x, z], i) => { const s = api.makeSprite(api.wallTex('crowd' + (i % 8)), .7, 1.05, x, z); s.visible = false; crowd.push(s); });
        const n = Math.round(p * crowd.length); crowd.forEach((s, i) => { s.visible = i < n; });
        if (Math.round(p * 16) % 5 === 2) api.say({ en: '¡Insurrección energética! ¡La energía en manos del pueblo!', es: '¡Insurrección energética! ¡La energía en manos del pueblo!' });
      } }
  ],

  victory: {
    caption: { en: 'Adjuntas. March 2023.', es: 'Adjuntas. Marzo de 2023.' },
    alt: { en: 'The center of Adjuntas glowing at night, solar panels on the roofs, a crowd in the plaza with flags, dark mountains all around', es: 'El centro de Adjuntas brillando de noche, placas solares en los techos, gente en la plaza con banderas, montañas oscuras alrededor' },
    title: { en: 'ENERGY INSURRECTION', es: 'INSURRECCIÓN ENERGÉTICA' },
    text: {
      en: 'In March 2023, the people of Adjuntas marched through town in the Marcha del Sol to launch Adjuntas Pueblo Solar, two community microgrids that keep the businesses at the heart of the town running when the grid goes down. Its organizers call it an energy insurrection: not just panels for one town, but the idea that all of Puerto Rico can run on the sun, with the power in the people\'s own hands. While the island\'s privatized grid kept failing, the little town in the mountains showed another way.',
      es: 'En marzo de 2023, el pueblo de Adjuntas marchó por el pueblo en la Marcha del Sol para inaugurar Adjuntas Pueblo Solar, dos microrredes comunitarias que mantienen funcionando los comercios del corazón del pueblo cuando se cae la red. Sus organizadores le llaman insurrección energética: no solo placas para un pueblo, sino la idea de que todo Puerto Rico puede funcionar con el sol, con la energía en manos de su propia gente. Mientras la red privatizada de la isla seguía fallando, el pueblito de la montaña enseñó otro camino.'
    },
    source: { en: 'Metro (March 18–19, 2023); Canary Media (2023); Dialogue Earth (2025); Primera Hora.', es: 'Metro (18–19 de marzo de 2023); Canary Media (2023); Dialogue Earth (2025); Primera Hora.' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(23);
      ['#0e1430', '#16204a', '#2a2a58', '#3a3058'].forEach((c, i) => r(c, 0, i * 10, W2, 10));
      for (let i = 0; i < 60; i++) r('#fff8e0', U.rnd() * W2, U.rnd() * 36, 1, 1);
      g.fillStyle = '#0c1a14'; for (let x = 0; x < W2; x++) { const y = 44 - 6 * Math.sin(x / 20) - 4 * Math.sin(x / 7); r('#0c1a14', x, y, 1, 30); }
      // the town center glowing: lit storefronts, panels on the roofs
      [[8, '#e8c890', 'PIZZERÍA'], [56, '#e8e0d0', 'FARMACIA'], [104, '#f0d8a8', 'PANADERÍA'], [148, '#e8a8a0', '']].forEach(([x, w, name]) => {
        r(w, x, 52, 40, 30); r('#1e2a5a', x + 2, 46, 36, 6); for (let k = 0; k < 36; k += 6) r('#4a6ab0', x + 2 + k, 46, 1, 6);
        r('#ffe9a0', x + 4, 64, 12, 12); r('#ffe9a0', x + 24, 64, 12, 12); r('#2f5f3a', x, 56, 40, 5); g.fillStyle = '#fff8e0'; g.font = 'bold 4px monospace'; g.textBaseline = 'top'; g.fillText(name, x + 2, 56.5); });
      r('#4a4a52', 0, 82, W2, 38); for (let x = 0; x < W2; x += 12) r('#52525a', x, 84, 10, 10);
      // lamps, and the crowd in the plaza with flags and lamps held high
      [20, 70, 120, 170].forEach(x => { r('#3a3a42', x, 70, 2, 14); r('#ffe9a0', x - 2, 68, 6, 3); });
      for (let i = 0; i < 48; i++) { const x = (i * 41) % W2, y = 88 + ((i * 7) % 26), c = ['#f3efe4', '#c8372d', '#3d9ad6', '#e8c24a', '#2f6f5a', '#1a1a1e'][i % 6]; r(c, x, y + 4, 5, 8); r(['#9c6a45', '#c9926a', '#8a5a39', '#e0b898'][i % 4], x + 1, y, 3, 4);
        if (i % 7 === 0) { r('#6b4a2e', x + 4, y - 10, 1, 12); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, x + 5, y - 10, 9, 6); } else if (i % 5 === 0) r('#ffe9a0', x + 1, y - 4, 3, 3); }
    }
  },
  defeat: { title: { en: 'STOPPED', es: 'DETENIDO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } },
  defeats: {
    oxygen: {
      title: { en: 'TOO LATE', es: 'MUY TARDE' },
      text: { en: 'Doña Fela\'s oxygen battery ran out before the lamp and the charge reached her. Her family rushed her down the mountain to the hospital. Go to her first next time.', es: 'Se le acabó la batería del oxígeno a Doña Fela antes de que le llegaran la lámpara y la carga. Su familia la bajó corriendo de la montaña al hospital. La próxima vez, ve a ella primero.' }
    }
  }
};
});
