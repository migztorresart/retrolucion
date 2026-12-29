/* Chapter: Esencia. Cabo Rojo se defiende, 2026.
   Told from inside the resistance. Outside investors plan luxury villas, hotels, and a golf course on about 1,549
   cuerdas of coastal forest, beaches, wetlands, and mangroves in Boquerón, Cabo Rojo, over the aquifer of the Lajas
   Valley. The community answers: Cabo Rojo no se vende, Cabo Rojo se defiende.
   The developers appear only as a generic character, "el Inversionista": no real company or person. Nothing has been built: as of the latest reports the project has no construction permit, and the chapter shows the land as it is.
   Three areas joined by fades: Playa Los Pozos and Boquerón; the public hearing; Old San Juan on the day of the march.
   The coast follows the user's photographs of Playa Los Pozos; the layout is a composite, not a survey. */
Retro.stage('2026-esencia', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const HALL = { x: 93.5, z: 12.5 }, SJ = { x: 89, z: 26 };
const KESTREL = { cx: 41, cz: 20, r: 3.2 };
const TARGETS = [
  { id: 'familias', x: 10.0, z: 30.2, range: 9, when: ['photos'], label: { en: 'Photo: families at Playa Los Pozos', es: 'Foto: familias en Playa Los Pozos' } },
  { id: 'bosque', x: 13.2, z: 27.0, range: 8, when: ['photos'], label: { en: 'Photo: the dry forest leaning over the water', es: 'Foto: el bosque seco inclinado sobre el agua' } },
  { id: 'mangle', x: 41, z: 7, range: 10, when: ['photos'], label: { en: 'Photo: the mangroves', es: 'Foto: los manglares' } },
  { id: 'cernicalo', x: KESTREL.cx, z: KESTREL.cz, range: 12, aim: 11, air: true, when: ['photos'], label: { en: 'Photo: a Puerto Rican kestrel, a threatened species', es: 'Foto: un cernícalo puertorriqueño, especie amenazada' } },
  { id: 'letrero', x: 23.5, z: 23.1, range: 8, when: ['photos'], label: { en: 'Photo: the permit notice they posted at dawn', es: 'Foto: el rótulo de permisos que pusieron de madrugada' } }
];
let kestrel = null, kA = 0, crowd = [], ourSign = [], slides = 0;

/* ---------- textures ---------- */
function fenceTex(sign) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g);
  g.strokeStyle = '#9aa0a6'; g.lineWidth = 1;
  for (let k = -32; k < 64; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 32, 32); g.stroke(); g.beginPath(); g.moveTo(k + 32, 0); g.lineTo(k, 32); g.stroke(); }
  r('#6b6e72', 0, 0, 32, 2); r('#6b6e72', 0, 0, 2, 32);
  if (sign === 1) { r('#f3efe4', 2, 5, 28, 18); r('#c8302a', 2, 5, 28, 3); g.fillStyle = '#1a1a1a'; g.font = 'bold 3px monospace'; g.textBaseline = 'top'; g.fillText('AVISO OGPe', 8, 9); g.fillText('CONSULTA DE', 6, 13); g.fillText('UBICACIÓN', 7, 16.5); g.fillText('2026-693109', 5, 20); }

  return tex(c);
}
// wooden houses in Boquerón, painted boards
function houseTex(v) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g), col = ['#e8d9b0', '#9fc8e8', '#f0c860', '#c98a5a'][v];
  r(col, 0, 0, 32, 32); for (let y = 0; y < 32; y += 3) r(shade(col, -.12), 0, y, 32, 1);
  r('#5a4430', 4, 10, 8, 8); r('#2a3a4a', 5, 11, 6, 6); r('#5a4430', 18, 10, 9, 22); r(shade(col, -.25), 0, 0, 32, 2);
  return tex(c);
}
function hallTex(v) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#e8e0c8', 0, 0, 64, 64); r('#c8bca0', 0, 52, 64, 12);
  if (v === 1) {
    r('#f3efe4', 6, 6, 52, 34); r('#2a2a2e', 6, 6, 52, 2); r('#9fc8e8', 9, 10, 46, 20); r('#e8dcc0', 9, 24, 46, 6); r('#3d6a2a', 12, 18, 8, 8); r('#3d6a2a', 40, 16, 10, 10);
    g.fillStyle = '#1a1a1a'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('VISTA PÚBLICA', 14, 32);
  } else { r('#9fc8e8', 14, 14, 14, 18); r('#9fc8e8', 36, 14, 14, 18); r('#c8bca0', 14, 22, 14, 1); r('#c8bca0', 36, 22, 14, 1); }
  return tex(c);
}
// Old San Juan: two stories of colonial facades in bright colors, balconies with railings, tall doors
const SJCOLORS = ['#f0c040', '#e07a8a', '#4fa8c8', '#8ac08a', '#f08a40', '#c8a0d8', '#f3efe4'];
function sanJuanTex(v) {
  const c = cv(32, 64), g = c.getContext('2d'), r = R(g), col = SJCOLORS[v % 7];
  r(col, 0, 0, 32, 64); speckle(g, 32, 64, col, 80, .06);
  r('#f3efe4', 0, 0, 32, 4); r(shade(col, -.2), 0, 4, 32, 1);
  [5, 19].forEach(x => { r('#3a5a4a', x, 9, 8, 16); r('#f3efe4', x - 1, 8, 10, 1); r('#2a2a2e', x - 2, 25, 12, 1); for (let k = x - 2; k < x + 10; k += 2) r('#2a2a2e', k, 21, 1, 4); r('#2a2a2e', x - 2, 21, 12, 1); });
  r(shade(col, -.15), 0, 32, 32, 1);
  [4, 20].forEach(x => { r('#5a3a2a', x, 40, 8, 24); r('#7a5a3a', x + 1, 41, 6, 22); r('#f3efe4', x - 1, 38, 10, 2); });
  r('#8a8a84', 0, 60, 32, 4);
  return tex(c);
}
// La Fortaleza: pale blue and white, the arched gate
function fortalezaTex() {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#a8c8e0', 0, 0, 64, 64); r('#f3efe4', 0, 0, 64, 6); r('#f3efe4', 0, 30, 64, 3);
  for (let x = 4; x < 64; x += 12) { r('#f3efe4', x, 8, 6, 18); r('#3a4a5a', x + 1, 10, 4, 14); }
  r('#f3efe4', 20, 34, 24, 30); g.fillStyle = '#2a2a2e'; g.beginPath(); g.arc(32, 44, 9, Math.PI, 0); g.fill(); r('#2a2a2e', 23, 44, 18, 20);
  for (let x = 24; x < 41; x += 3) r('#6b6e72', x, 40, 1, 24);
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (p.dress) { r(p.dress, 9, 15, 14, 22); r(skin, 11, 37, 3, 8); r(skin, 18, 37, 3, 8); }
  else { r(p.pants || '#2a3a5a', 11, 30, 4, 15); r(p.pants || '#2a3a5a', 17, 30, 4, 15); if (p.shorts) { r(skin, 11, 37, 4, 8); r(skin, 17, 37, 4, 8); } r(p.shirt, 9, 15, 14, 16); }
  const top = p.shirt || p.dress; r(shade(top, -.2), 18, 15, 5, 16); r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  if (p.suit) { r('#f3efe4', 14, 15, 4, 8); r('#8a2a2a', 15, 16, 2, 7); }
  if (p.text) { r('#f3efe4', 10, 18, 12, 5); g.fillStyle = '#1a1a1a'; g.font = 'bold 3px monospace'; g.textBaseline = 'top'; g.fillText(p.text, 10, 19); }
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  r(p.hair || '#1e1812', 11, 3, 10, 4); if (p.longHair) { r(p.hair || '#1e1812', 10, 3, 2, 13); r(p.hair || '#1e1812', 20, 3, 2, 13); }
  if (p.cap) { r(p.cap, 10, 2, 12, 4); r(shade(p.cap, -.3), 9, 5, 9, 1); }
  if (p.straw) { r('#d9c47a', 7, 4, 18, 2); r('#d9c47a', 11, 0, 10, 5); }
  if (p.glasses) { r('#1a1a1a', 12, 8, 3, 2); r('#1a1a1a', 17, 8, 3, 2); }
  if (p.sunglasses) { r('#1a1a1a', 12, 8, 8, 2); }
  if (p.sign) { r('#6b4a2e', 25, 0, 2, 24); r('#f3efe4', 19, 0, 13, 10); g.fillStyle = '#c8372d'; g.font = 'bold 3px monospace'; g.textBaseline = 'top'; g.fillText(p.sign[0], 20, 1); g.fillText(p.sign[1] || '', 20, 5); }
  if (p.flag) { r('#6b4a2e', 25, 0, 1, 30); const f = U.flagCanvas(); if (p.flag === 'black') { r('#1a1a1a', 26, 0, 12, 8); r('#f3efe4', 26, 2, 12, 1); r('#f3efe4', 26, 5, 12, 1); r('#f3efe4', 26, 0, 4, 8); } else g.drawImage(f, 0, 0, 30, 20, 26, 0, 12, 8); }
  return tex(c);
}
// cameos, drawn from photographs of the real people (with the user's identification)
function gaboTex() {   // shaved head, salt-and-pepper beard, white tee with a flag pennant reading PR NO SE DEJA, silver chain
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), sk = '#c48a5e';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3); r('#3a4a6a', 11, 30, 4, 15); r('#3a4a6a', 17, 30, 4, 15);
  r('#eef2f4', 8, 15, 16, 16); r('#d8dde0', 19, 15, 5, 16); r('#eef2f4', 5, 16, 3, 9); r('#eef2f4', 24, 16, 3, 9); r(sk, 5, 25, 3, 4); r(sk, 24, 25, 3, 4);
  r('#f3efe4', 12, 19, 8, 2); r('#5aa8e0', 12, 21, 8, 3); r('#c8372d', 12, 24, 2, 5); r('#f3efe4', 14, 24, 2, 5); r('#c8372d', 16, 24, 2, 5); r('#f3efe4', 18, 24, 2, 5); r('#e3b23c', 12, 29, 8, 1);
  r('#c9c9cc', 15, 15, 2, 3);
  r(sk, 11, 3, 10, 12); r(shade(sk, .12), 12, 3, 6, 3); r('#1a1a1a', 13, 8, 2, 1); r('#1a1a1a', 17, 8, 2, 1);
  r('#4a3a30', 11, 11, 10, 4); r('#9a9894', 12, 13, 8, 3); r('#2a1d14', 14, 11, 4, 1);
  return tex(c);
}
function nicoleTex() {   // long black braid, sunglasses, red lips, black "Marcha del Sol" tee with a yellow sun
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), sk = '#b07b52';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3); r('#2a2a3a', 11, 30, 4, 15); r('#2a2a3a', 17, 30, 4, 15);
  r('#1a1a1e', 9, 15, 14, 16); r('#1a1a1e', 6, 16, 3, 9); r('#1a1a1e', 23, 16, 3, 9); r(sk, 6, 25, 3, 4); r(sk, 23, 25, 3, 4);
  r('#f3efe4', 10, 18, 9, 2); g.fillStyle = '#f0c820'; g.beginPath(); g.arc(16, 23, 3, 0, 7); g.fill(); for (let k = 0; k < 8; k++) r('#f0c820', 16 + Math.cos(k) * 4.5 | 0, 23 + Math.sin(k) * 4.5 | 0, 1, 1); r('#f0c820', 11, 28, 10, 1);
  r(sk, 12, 6, 8, 9); r('#1a1210', 11, 2, 10, 5); r('#1a1210', 10, 4, 2, 6); r('#1a1210', 20, 6, 3, 4); for (let y = 10; y < 34; y += 3) r('#1a1210', 21 + (y % 2), y, 3, 3);
  r('#5a3a2a', 12, 8, 8, 2); r('#c8372d', 14, 12, 4, 1);
  return tex(c);
}
function davidTex() {   // glasses, gray-streaked hair and goatee, black sherpa-lined jacket, a Puerto Rican flag over his shoulders, fist raised
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), sk = '#d8aa84';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3); r('#2a2a2e', 11, 30, 4, 15); r('#2a2a2e', 17, 30, 4, 15);
  r('#1e1e22', 8, 15, 16, 16); r('#e8e0d0', 13, 15, 6, 14); r('#1e1e22', 5, 16, 3, 9); r(sk, 5, 25, 3, 4);
  r('#1e1e22', 24, 4, 3, 13); r(sk, 23, 0, 5, 5);
  r('#5aa8e0', 7, 13, 18, 3); r('#c8372d', 7, 15, 3, 10); r('#c8372d', 22, 15, 3, 8); r('#f3efe4', 14, 16, 4, 3);
  r(sk, 12, 5, 8, 9); r('#6a6660', 11, 2, 10, 4); r('#9a9894', 11, 2, 2, 3); r('#2a2a2e', 12, 8, 3, 2); r('#2a2a2e', 17, 8, 3, 2); r('#c9c2b0', 15, 8, 2, 1); r('#b8b4ae', 14, 12, 4, 2);
  return tex(c);
}
const MARCHERS = [
  { shirt: '#f3efe4', sign: ['ESENCIA', 'NO VA'] }, { shirt: '#c8372d', flag: 'pr' }, { dress: '#3d9ad6', longHair: true, sign: ['CABO ROJO', 'NO SE VENDE'] },
  { shirt: '#1a1a1a', flag: 'black', text: 'DACR' }, { shirt: '#e8c24a', straw: true, sign: ['LAS PLAYAS', 'DEL PUEBLO'] }, { shirt: '#2f6f5a', flag: 'pr', glasses: true },
  { dress: '#e0733c', longHair: true, sign: ['NO ES', 'PARAÍSO'] }, { shirt: '#5a2a6a', cap: '#1a1a1a', sign: ['AGUA SÍ', 'GOLF NO'] }
];

// Alexa, drawn from her photograph: dark curly hair past the shoulders, hoop earrings, red lips,
// a light blue turtleneck under a black coat, and a red scarf
function alexaTex() {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), sk = '#c99a74';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3); r('#1e1e22', 11, 30, 4, 15); r('#1e1e22', 17, 30, 4, 15);
  r('#1a1a1e', 8, 15, 16, 17); r('#1a1a1e', 5, 16, 3, 11); r('#1a1a1e', 24, 16, 3, 11); r(sk, 5, 26, 3, 3); r(sk, 24, 26, 3, 3);
  r('#a8c8d8', 13, 13, 6, 6); r('#d8241c', 10, 15, 4, 18); r('#d8241c', 18, 15, 4, 18); r('#b01c16', 11, 15, 1, 18);
  // long curly hair, worn down: a full crown of curls falling on both sides of her face to just past the shoulders
  const curl = (x, y, rr) => { g.fillStyle = ((x * 3 + y) | 0) % 3 ? '#1e1410' : '#3a2a20'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); };
  for (let x = 11; x <= 21; x += 2) curl(x, 3.6 + Math.abs(x - 16) * .1, 1.7);
  for (let y = 5.5; y <= 17; y += 1.9) { curl(10.6, y, 1.6); curl(21.4, y, 1.6); }
  r(sk, 12, 5, 8, 10); r('#1a1a1a', 13, 8, 2, 1); r('#1a1a1a', 17, 8, 2, 1); r('#c8241c', 14, 12, 4, 1);
  for (let x = 12.5; x <= 19.5; x += 1.75) curl(x, 4.4, 1.2);
  r('#d8c060', 11, 11, 1, 2); r('#d8c060', 20, 11, 1, 2);
  return tex(c);
}

return {
  seed: 2026,
  stageLabel: { en: 'Cabo Rojo<br>2026', es: 'Cabo Rojo<br>2026' },
  briefing: {
    en: '2026, Boquerón, Cabo Rojo. Outside investors plan to turn the coast around Playa Los Pozos into villas for millionaires, ultra-luxury hotels, beach clubs, and golf courses. Nothing has been built yet: the land is still dry forest, mangroves, and beach. Take your camera and document what\'s at stake: the families on the beach, the dry forest, the mangroves, a kestrel over the hills, and the permit notice they posted at dawn. Then plant a sign on the point where their map puts a beach club, testify at the public hearing, and march with the whole island in San Juan.',
    es: '2026, Boquerón, Cabo Rojo. Unos inversionistas de afuera planifican convertir la costa alrededor de Playa Los Pozos en villas para millonarios, hoteles de ultralujo, clubes de playa y campos de golf. Todavía no se ha construido nada: la tierra sigue siendo bosque seco, manglar y playa. Coge tu cámara y documenta lo que está en juego: las familias en la playa, el bosque seco, los manglares, un cernícalo sobre las lomas, y el rótulo de permisos que pusieron de madrugada. Después clava un letrero en la punta donde su mapa pone un club de playa, testifica en la vista pública, y marcha con toda la isla en San Juan.'
  },
  music: { intro: 'plenaCaboIntro', play: 'plenaCabo', win: 'plenaCaboVictoria', lose: 'lament' },
  sky: { top: '#2f7fd0', horizon: '#cfe6f4', ridges: [['#4f7a5a', 126, 4, 3], ['#3f6a4a', 130, 2, 6]] },
  fog: { color: '#cfe3f0', near: 12, far: 34 },
  noWeapon: true,
  photoTargets: TARGETS,
  action: {
    photo: true, cooldown: api => api.objective === 'photos' ? .45 : .2,
    label: api => ({ photos: { en: 'Photo', es: 'Foto' }, beach: { en: 'Plant', es: 'Clavar' }, hearing: { en: 'Testify', es: 'Testificar' } })[api.objective] || { en: 'Chant', es: 'Corear' }
  },

  intro: {
    name: { en: 'CABO ROJO', es: 'CABO ROJO' },
    alt: { en: 'A calm bay at Playa Los Pozos, palms and dry forest along the shore', es: 'La bahía tranquila en Playa Los Pozos, palmas y bosque seco en la orilla' },
    lines: [
      { en: '2026. Playa Los Pozos, Boquerón, Cabo Rojo.', es: '2026. Playa Los Pozos, Boquerón, Cabo Rojo.' },
      { en: 'On this coast of dry forest, beaches, and mangroves, outside investors plan villas for millionaires, luxury hotels, and a golf course.', es: 'En esta costa de bosque seco, playas y manglares, unos inversionistas de afuera planifican villas para millonarios, hoteles de lujo y un campo de golf.' },
      { en: 'The community has an answer: Cabo Rojo no se vende.', es: 'La comunidad tiene una respuesta: Cabo Rojo no se vende.' }
    ],
    // the calm bay with palms along the shore, as at Playa Los Pozos
    lum(x, y) {
      let v = y < 52 ? .75 - y / 300 : y < 54 ? .45 : .58 + Math.sin(x * .3 + y) * .02;
      if (y > 84) v = .82;
      if (y > 70 && y < 86 && (x + y * .3) % 13 < 9) v = .3;
      for (let k = 0; k < 6; k++) { const px = 10 + k * 20; if (Math.abs(x - px) < 1 && y > 48 && y < 76) v = .2; if (Math.hypot(x - px, y - 48) < 7 && y < 52) v = .25; }
      return v;
    }
  },

  // Legend: w bay, s sand, f dry forest floor, g grass and scrub, F (unused: no fence is documented around the land), m mangrove lagoon,
  // h dry hills, r red dirt road, H wooden house, W hall wall, i hall floor, O Old San Juan facade, Z La Fortaleza,
  // b blue cobblestones, v sidewalk, X edge
  map: {
    W: 132, H: 40, fill: 'X', solid: 'FHWOZX', block: 'wm', hidden: 'X',
    heights: { F: .95, H: 1.3, W: 1.7, O: 2.4, Z: 2.9 },
    layout(G) {
      const { grid } = G;
      // Playa Los Pozos and Boquerón
      G.rect(1, 1, 46, 38, 'g'); G.rect(1, 1, 9, 38, 'w'); G.rect(10, 1, 11, 34, 's'); G.rect(12, 1, 14, 34, 'f');
      G.rect(19, 1, 33, 21, 'f'); for (let k = 0; k < 9; k++) G.rect(20 + (k * 5) % 13, 2 + (k * 7) % 18, 21 + (k * 5) % 13, 3 + (k * 7) % 18, 'g'); G.rect(18, 1, 18, 21, 'g'); G.rect(34, 1, 34, 22, 'g'); G.rect(18, 22, 34, 22, 'g');   // no fence: none is documented around the land
      G.rect(37, 2, 45, 11, 'm'); G.rect(35, 13, 46, 28, 'h');
      G.rect(15, 29, 46, 31, 'r'); G.rect(10, 35, 14, 38, 's'); G.rect(10, 35, 11, 38, 'w');
      [[16, 33], [24, 33], [32, 33], [40, 33]].forEach(([x, y]) => G.rect(x, y, x + 3, y + 3, 'H'));
      // the hearing hall
      G.rect(86, 2, 101, 15, 'W'); G.rect(87, 3, 100, 14, 'i');
      // Old San Juan: a street of colonial facades ending at La Fortaleza
      G.rect(86, 18, 130, 34, 'O'); G.rect(87, 23, 127, 29, 'v'); G.rect(87, 24, 127, 28, 'b'); G.rect(128, 22, 130, 30, 'Z');
      G.border('X');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x], h = ((x * 73856093) ^ (y * 19349663) ^ (di * 83492791)) >>> 0;
      if (ch === 'F') return 'F_0';
      if (ch === 'H') return 'H_' + ((x >> 3) % 4);
      if (ch === 'W') return 'W_' + (y === 2 && di === 1 && x === 93 ? 1 : 0);
      if (ch === 'O') return 'O_' + (h % 7);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'w') { const tx = px / T, col = tx > 8 ? '#7fd0c8' : tx > 6 ? '#5ab8c0' : '#3a98b0'; r(col, px, py, T, T); for (let i = 0; i < 3; i++) r(shade(col, .15), px + rnd() * 12, py + rnd() * 15, 4, 1); }
      else if (ch === 's') { r('#e8dcc0', px, py, T, T); speckle(g, T, T, '#e8dcc0', 10, .1, px, py); if (rnd() < .05) r('#7a7470', px + 4, py + 4, 6, 5); }
      else if (ch === 'f') { r('#8a7a58', px, py, T, T); speckle(g, T, T, '#8a7a58', 20, .2, px, py); }
      else if (ch === 'g') { r('#8aa04a', px, py, T, T); speckle(g, T, T, '#8aa04a', 18, .2, px, py); if (rnd() < .2) r('#c8b86a', px + rnd() * 12, py + rnd() * 12, 3, 2); }
      else if (ch === 'd') { r('#b8704a', px, py, T, T); speckle(g, T, T, '#b8704a', 14, .15, px, py); if ((px / T) % 3 === 0) { r('#9a5a3a', px + 4, py, 2, T); r('#9a5a3a', px + 10, py, 2, T); } }
      else if (ch === 'm') { r('#6a5a40', px, py, T, T); for (let i = 0; i < 3; i++) r('#8a9ab0', px + rnd() * 12, py + rnd() * 14, 5, 1); }
      else if (ch === 'h') { r('#a8a058', px, py, T, T); speckle(g, T, T, '#a8a058', 18, .2, px, py); }
      else if (ch === 'r') { r('#a8603a', px, py, T, T); speckle(g, T, T, '#a8603a', 12, .15, px, py); }
      else if (ch === 'i') { r('#c8c0b0', px, py, T, T); r('#b0a898', px, py, T, 1); r('#b0a898', px, py, 1, T); }
      else if (ch === 'b') { r('#4a6a8a', px, py, T, T); for (let y = 0; y < T; y += 4) for (let x = (y / 4 % 2) * 2; x < T; x += 4) r('#5a7a9a', px + x, py + y, 3, 3); }
      else if (ch === 'v') { r('#b8b4ac', px, py, T, T); r('#a4a098', px, py, T, 1); }
      else r('#3a3a3a', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    T.F_0 = fenceTex(0); T.F_1 = fenceTex(1); T.F_2 = fenceTex(2);
    for (let v = 0; v < 4; v++) T['H_' + v] = houseTex(v);
    T.W_0 = hallTex(0); T.W_1 = hallTex(1); for (let v = 0; v < 7; v++) T['O_' + v] = sanJuanTex(v); T.Z_0 = fortalezaTex(); T.X_0 = T.W_0;
    // the coastal dry forest: twisted trunks leaning toward the water, feathery leaves
    { const c = cv(48, 48), g = c.getContext('2d'), r = R(g); g.strokeStyle = '#4a3a2a'; g.lineWidth = 3;
      [[24, 48, 8, 18], [24, 48, 36, 14], [26, 40, 44, 30], [20, 44, 4, 30]].forEach(([x0, y0, x1, y1]) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 6, (y0 + y1) / 2, x1, y1); g.stroke(); });
      for (let i = 0; i < 90; i++) { g.fillStyle = ['#6a8a4a', '#8aa05a', '#4f7a3a'][i % 3]; g.fillRect(4 + rnd() * 40, 4 + rnd() * 22, 3, 1); } T.bayahonda = tex(c); }
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); for (let y = 16; y < 64; y++) r('#8a7a5a', 15 + Math.sin(y / 10) * 2, y, 3, 1);
      g.strokeStyle = '#3d6a2a'; g.lineWidth = 2; [[-14, 6], [-12, -2], [-6, -8], [0, -10], [6, -8], [12, -2], [14, 6]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(16, 16); g.quadraticCurveTo(16 + dx * .5, 16 + dy - 4, 16 + dx, 16 + dy + 6); g.stroke(); }); T.palm = tex(c); }
    // red mangroves on their arching roots
    { const c = cv(40, 40), g = c.getContext('2d'), r = R(g); g.strokeStyle = '#5a4430'; g.lineWidth = 1;
      for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(20, 24); g.quadraticCurveTo(6 + k * 4, 26, 4 + k * 5, 40); g.stroke(); }
      for (let i = 0; i < 80; i++) { g.fillStyle = ['#2f5a24', '#3d6a2a', '#4f7f35'][i % 3]; g.beginPath(); g.arc(20 + (rnd() - .5) * 34, 13 + (rnd() - .5) * 18, 2 + rnd() * 2, 0, 7); g.fill(); } T.mangle = tex(c); }
    // roble amarillo in bloom over the yard
    { const c = cv(48, 48), g = c.getContext('2d'), r = R(g); r('#5a4430', 22, 26, 4, 22);
      for (let i = 0; i < 110; i++) { g.fillStyle = ['#f0c820', '#e8b010', '#4f7a3a', '#f8d840'][i % 4]; g.beginPath(); g.arc(24 + (rnd() - .5) * 40, 16 + (rnd() - .5) * 24, 2 + rnd() * 2, 0, 7); g.fill(); } T.roble = tex(c); }
    { const c = cv(24, 24), g = c.getContext('2d'), r = R(g); g.fillStyle = '#8a8a7a'; g.beginPath(); g.arc(12, 16, 8, 0, 7); g.fill(); r('#a8a898', 6, 10, 12, 3); r('#5a5a50', 11, 2, 2, 6); T.cactus = tex(c);
      g.clearRect(0, 0, 24, 24); for (let k = 0; k < 6; k++) r('#4a7a3a', 4 + k * 3, 10 - (k % 3), 2, 14); r('#6a9a4a', 10, 2, 3, 22); T.cactus = tex(c); }
    // the kestrel: rufous back, spread wings
    { const c = cv(24, 12), g = c.getContext('2d'), r = R(g); r('#b8683a', 9, 4, 6, 4); r('#8a5a3a', 0, 4, 9, 2); r('#8a5a3a', 15, 4, 9, 2); r('#2a2a2e', 1, 4, 2, 2); r('#2a2a2e', 21, 4, 2, 2); r('#c8b8a0', 10, 3, 4, 2); r('#b8683a', 10, 8, 4, 3); T.kestrel = tex(c); }
    // families at the water: a float, an umbrella, people
    { const c = cv(48, 32), g = c.getContext('2d'), r = R(g);
      r('#c8372d', 4, 6, 18, 3); r('#f3efe4', 8, 6, 4, 3); r('#5aa8e0', 14, 6, 4, 3); r('#8a8a8a', 12, 9, 1, 14);
      [[6, '#9c6a45'], [30, '#c9926a'], [38, '#8a5a39']].forEach(([x, sk]) => { r(sk, x, 18, 5, 5); r('#1e1812', x, 17, 5, 2); r(sk, x - 1, 23, 7, 6); });
      g.fillStyle = '#f0a0d0'; g.beginPath(); g.ellipse(34, 28, 10, 3, 0, 0, 7); g.fill(); r('rgba(255,255,255,.5)', 0, 29, 48, 2); T.familia = tex(c); }
    { const c = cv(32, 24), g = c.getContext('2d'), r = R(g); g.fillStyle = '#e0733c'; g.beginPath(); g.moveTo(2, 24); g.lineTo(16, 6); g.lineTo(30, 24); g.fill(); r('#2a2a2e', 13, 14, 6, 10); r('#a8a8a0', 15, 4, 2, 4); T.tent = tex(c); }
    // the community's sign, the full message
    { const c = cv(72, 44), g = c.getContext('2d'), r = R(g); r('#f3efe4', 0, 0, 72, 44); r('#c8372d', 0, 0, 72, 3); r('#c8372d', 0, 41, 72, 3);
      g.fillStyle = '#c8372d'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LAS PLAYAS', 36, 12); g.fillText('SON DEL', 36, 23); g.fillText('PUEBLO', 36, 34); T.letreroPueblo = tex(c); }
    // the permit office's notice, posted on its own posts at dawn
    { const c = cv(96, 72), g = c.getContext('2d'), r = R(g); r('#f3efe4', 0, 0, 96, 64); r('#c8302a', 0, 0, 96, 10); r('#5a5e64', 10, 64, 3, 8); r('#5a5e64', 83, 64, 3, 8);
      g.fillStyle = '#f3efe4'; g.font = 'bold 8px monospace'; g.textBaseline = 'top'; let w = g.measureText('AVISO').width; g.fillText('AVISO', 48 - w / 2, 1);
      g.fillStyle = '#1a1a1a'; [['bold 8px monospace', 'CONSULTA DE', 14], ['bold 8px monospace', 'UBICACIÓN', 24], ['7px monospace', 'OGPe 2026-693109', 38], ['7px monospace', 'CUB-013470', 47]].forEach(([f, tx, y]) => { g.font = f; w = g.measureText(tx).width; g.fillText(tx, 48 - w / 2, y); });
      T.aviso = tex(c); }
    T.guard = personTex({ shirt: '#1a1a1e', pants: '#2a2a2e', cap: '#1a1a1e', text: 'SEGURIDAD', sunglasses: true });
    MARCHERS.forEach((p, i) => { T['m' + i] = personTex(p); });
    T.sitter = personTex({ shirt: '#e8dcc0', pants: '#5a4a3a' }); T.sitter2 = personTex({ dress: '#3d9ad6', longHair: true });
    return T;
  },
  decor: [
    ...[[12.5, 3], [13.6, 6.5], [12.4, 10.5], [13.5, 14], [12.6, 18], [13.6, 21.5], [12.6, 26], [13.5, 27.2], [12.5, 31.5], [13.6, 33.5]].map(([x, z]) => ({ tex: 'bayahonda', x, z, w: 2.4, h: 2.2 })),
    ...[[11.2, 4.5], [11.4, 8.5], [11.1, 15.5], [11.3, 19.5], [14.6, 29], [11.2, 33.8]].map(([x, z]) => ({ tex: 'palm', x, z, w: 1.4, h: 3.0 })),
    ...[[36.5, 2.5], [36.4, 5.5], [36.6, 8.5], [36.5, 11.5], [39, 12.4], [42, 12.4], [45, 12.3], [46.2, 4]].map(([x, z]) => ({ tex: 'mangle', x, z, w: 2.2, h: 2.0 })),
    ...[[36.5, 15], [44, 16.5], [38.5, 24.5], [45, 26], [41.5, 27.5], [36, 21]].map(([x, z]) => ({ tex: 'cactus', x, z, w: .9, h: .9 })),
    { tex: 'aviso', x: 23.5, z: 23.12, w: 1.3, h: .98, y: .15 },
    // the land itself, still intact: dry forest, bayahondas and robles, cactus in the clearings
    ...Array.from({ length: 34 }, (_, i) => [19.6 + (i * 5.3) % 14, 1.6 + (i * 3.7) % 20]).map(([x, z], i) => ({ tex: i % 5 === 0 ? 'roble' : i % 7 === 3 ? 'cactus' : 'bayahonda', x, z, w: i % 7 === 3 ? .9 : 2.4, h: i % 7 === 3 ? .9 : 2.3 })),
    { tex: 'roble', x: 21.6, z: 32.2, w: 3, h: 3.2 }, { tex: 'roble', x: 37.2, z: 32.4, w: 2.6, h: 2.8 },
    { tex: 'familia', x: 9.4, z: 30.2, w: 2, h: 1.3 }, { tex: 'familia', x: 9.5, z: 26.5, w: 2, h: 1.3 },
    { tex: 'tent', x: 12.2, z: 29.5, w: 1.2, h: .9 }, { tex: 'tent', x: 12.6, z: 34.2, w: 1.2, h: .9 }, { tex: 'tent', x: 12.0, z: 20.5, w: 1.2, h: .9 },
    ...[[89, 6.5], [91, 6.5], [96, 6.5], [98, 6.5], [89.5, 8.5], [92, 8.5], [97, 8.5], [99, 8.5], [90, 10.5], [95.5, 10.5]].map(([x, z], i) => ({ tex: i % 2 ? 'sitter' : 'sitter2', x, z, w: .6, h: .9 })),
    ...[[90, 24.6], [92, 27.4], [95, 24.8], [97, 27.2], [100, 25.2], [102, 27.6], [106, 24.6], [108, 27.0], [112, 24.8], [114, 27.4], [119, 25.0], [121, 27.6], [124, 24.6]].map(([x, z], i) => ({ tex: 'm' + (i % 8), x, z, w: .7, h: 1.2 }))
  ],

  setup(api) {
    const { P3 } = api;
    // Boquerón: zinc roofs and porches on the wooden houses, chain-link fences, power poles
    [[16, 33], [24, 33], [32, 33], [40, 33]].forEach(([x, y]) => {
      P3.gable({ x0: x - .1, z0: y - .1, x1: x + 4.1, z1: y + 4.1, y: 1.3, rise: .5, axis: 'x', color: '#9aa0a6', endColor: '#c98a5a' });
      P3.box({ x: x + 2, z: y - .5, y: 1.0, w: 4, h: .06, d: 1.1, color: '#8a6a44' }); [x + .2, x + 3.8].forEach(px => P3.box({ x: px, z: y - 1, w: .1, h: 1.0, d: .1, color: '#6b4a2e' }));
    });
    for (let x = 15.5; x < 46; x += 4) { P3.box({ x, z: 28.6, w: .14, h: 2.6, d: .14, color: '#7a6a54' }); P3.box({ x, z: 28.6, y: 2.4, w: .9, h: .06, d: .06, color: '#5a4a3a' }); }
    P3.box({ x: 30.5, z: 28.6, y: 2.28, w: 31, h: .02, d: .02, color: '#2a2a2e' });
    // an umbrella and coolers at the public beach
    P3.cyl({ x: 11, z: 28.2, w: 0, y: 1.1, r: .9, r2: .02, h: .35, color: '#e0733c', seg: 8 }); P3.box({ x: 11, z: 28.2, w: .04, h: 1.2, d: .04, color: '#c9c2b0' });
    P3.box({ x: 11.4, z: 31.6, w: .4, h: .3, d: .3, color: '#3d9ad6' });
    // the hall: a ceiling, rows of chairs, a podium and microphone
    P3.box({ x: 93.5, z: 8.5, y: 1.7, w: 15, h: .1, d: 14, color: '#d8d0b8' });
    for (let row = 0; row < 3; row++) for (let k = 0; k < 10; k++) { const x = 88.5 + k * 1.2, z = 6.9 + row * 2; if (Math.abs(x - 93.5) < .8) continue; P3.box({ x, z, y: .3, w: .4, h: .05, d: .4, color: '#6b4a2e' }); P3.box({ x, z: z + .2, y: .3, w: .4, h: .4, d: .04, color: '#6b4a2e' }); }
    P3.box({ x: 93.5, z: 4.2, w: .7, h: .8, d: .4, color: '#5a3a2a' }); P3.box({ x: 93.5, z: 4.1, y: .8, w: .03, h: .3, d: .03, color: '#2a2a2e' });
    P3.box({ x: 96.5, z: 3.6, y: .4, w: 3, h: .06, d: .7, color: '#5a3a2a' }); P3.box({ x: 96.5, z: 3.6, w: 3, h: .4, d: .06, color: '#5a3a2a' });
    // Old San Juan: balconies, flags hanging from them, streetlamps
    for (let x = 88; x < 127; x += 5) { [22.95, 29.05].forEach(z => { P3.box({ x, z, y: 1.35, w: 1.6, h: .06, d: .35, color: '#3a3a3e' }); }); P3.box({ x: x + 2.5, z: 23.2, w: .06, h: 1.6, d: .06, color: '#2a2a2e' }); P3.box({ x: x + 2.5, z: 23.2, y: 1.6, w: .18, h: .2, d: .18, color: '#e8d890' }); }
    // the kestrel, circling over the dry hills
    kestrel = api.makeSprite(api.wallTex('kestrel'), .7, .35, KESTREL.cx + KESTREL.r, KESTREL.cz, 2.3);
  },
  reset(api) {
    kA = 0; slides = 0;
    ourSign.forEach(m => { m.visible = false; }); crowd.forEach(s => { s.visible = false; });
  },
  onPhoto(p, api) {
    if (p.id === 'cernicalo') api.say({ en: 'Got it! The kestrel nests in these dry forests.', es: '¡La cogiste! El cernícalo anida en estos bosques secos.' });
  },
  onTick(dt, api) {
    kA += dt * .55;
    const t = TARGETS[3]; t.x = KESTREL.cx + Math.cos(kA) * KESTREL.r; t.z = KESTREL.cz + Math.sin(kA) * KESTREL.r * .8;
    if (kestrel) kestrel.position.set(t.x, 2.3 + Math.sin(kA * 3) * .2, t.z);
  },

  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0, o = api.objective;
    if (o === 'photos') {
      // the camera held up to the eye
      const k = kick * 4 | 0; r('#2a2a2e', 26 + ox, 44 + oy + k, 44, 26); r('#4a4a50', 26 + ox, 44 + oy + k, 44, 4); r('#1a1a1e', 40 + ox, 48 + oy + k, 16, 16); r('#5a6a8a', 43 + ox, 51 + oy + k, 10, 10); r('#9ab0d0', 45 + ox, 53 + oy + k, 3, 3);
      r('#c8c8c0', 60 + ox, 41 + oy + k, 6, 3); r('#b07b52', 18 + ox, 56 + oy + k, 10, 14); r('#b07b52', 68 + ox, 56 + oy + k, 10, 14);
      if (kick > .7) r('rgba(255,255,255,.8)', 62 + ox, 40 + oy, 4, 4);
    } else if (o === 'beach') {
      // the sign on its stake, driven down with each press
      const k = kick * 10 | 0; r('#6b4a2e', 46 + ox, 30 + oy + k, 4, 40); r('#f3efe4', 24 + ox, 8 + oy + k, 48, 27); g.fillStyle = '#c8372d'; g.font = 'bold 6px monospace'; g.textBaseline = 'top'; g.textAlign = 'center'; g.fillText('LAS PLAYAS', 48 + ox, 10 + oy + k); g.fillText('SON DEL', 48 + ox, 18 + oy + k); g.fillText('PUEBLO', 48 + ox, 26 + oy + k); g.textAlign = 'left';
      r('#b07b52', 40 + ox, 44 + oy + k, 14, 12);
    } else if (o === 'hearing') {
      // printed photos in hand, held up one after another
      const k = kick * 8 | 0; r('#f3efe4', 30 + ox, 30 + oy - k, 36, 28); r('#8aa04a', 33 + ox, 33 + oy - k, 30, 14); r('#3a98b0', 33 + ox, 33 + oy - k, 30, 5); r('#b8704a', 33 + ox, 47 + oy - k, 30, 8); r('#b07b52', 26 + ox, 50 + oy - k, 10, 12); r('#b07b52', 62 + ox, 50 + oy - k, 10, 12);
    } else {
      // a march sign raised with every chant
      const k = kick * 14 | 0; r('#6b4a2e', 46 + ox, 22 + oy - k, 4, 50); r('#f3efe4', 22 + ox, 2 + oy - k, 52, 24); g.fillStyle = '#c8372d'; g.font = 'bold 8px monospace'; g.textBaseline = 'top'; g.fillText('ESENCIA', 30 + ox, 5 + oy - k); g.fillText('NO VA', 36 + ox, 14 + oy - k);
      r('#b07b52', 40 + ox, 40 + oy - k, 14, 12);
    }
  },
  hudRight: c => ['rally1', 'rally2', 'fortaleza'].includes(api.objective) ? { label: { en: 'Marching', es: 'Marchando' }, value: `${(crowd.filter(s => s.visible).length * 3600).toLocaleString()}` } : { label: { en: 'Photos', es: 'Fotos' }, value: `${c.photos}/5` },

  enemyTypes: { guard: { watch: true, draw: f => api.wallTex('guard') } },
  start: { x: 26, z: 30.2, yaw: Math.PI * .6, ammo: 0 },
  enemies: [],
  pickups: [],

  npcs: [
    { id: 'gabo', x: 27.6, z: 29.4, name: 'Gabo',
      draw: () => gaboTex(),
      lines: [
        { en: '¡Wepa! Gabo, with the coalition. Good, you came.', es: '¡Wepa! Gabo, con la coalición. Qué bueno que viniste.' },
        { en: 'They want to turn this whole coast into a playground for millionaires. We\'re not going to let them. Cabo Rojo no se vende.', es: 'Quieren convertir toda esta costa en un parque para millonarios. No los vamos a dejar. Cabo Rojo no se vende.' },
        { en: 'Take the camera. Document everything: the families at Los Pozos, the forest, the mangroves, the kestrel, and the permit notice they posted on the land at dawn. Nothing\'s been built. Let\'s keep it that way.', es: 'Coge la cámara. Documenta todo: las familias en Los Pozos, el bosque, los manglares, el cernícalo, y el rótulo de permisos que pusieron en el terreno de madrugada. Aquí no se ha construido nada. Que siga así.' },
      ],
      card: {
        title: { en: '¡Defiende a Cabo Rojo!', es: '¡Defiende a Cabo Rojo!' },
        text: {
          en: 'The coalition ¡Defiende a Cabo Rojo! brought together neighbors, fishers, scientists, planners, and organizations from across the island against Esencia. It filled the public hearings on the environmental impact statement, demanded new hearings on the project\'s location, called marches in Cabo Rojo and San Juan, and challenged the permits in court. Its message is simple: Cabo Rojo no se vende, Cabo Rojo se defiende.',
          es: 'La coalición ¡Defiende a Cabo Rojo! unió a vecinos, pescadores, científicos, planificadores y organizaciones de toda la isla contra Esencia. Llenó las vistas públicas sobre la declaración de impacto ambiental, exigió nuevas vistas sobre la ubicación del proyecto, convocó marchas en Cabo Rojo y en San Juan, e impugnó los permisos. Su mensaje es sencillo: Cabo Rojo no se vende, Cabo Rojo se defiende.'
        },
        source: { en: 'Noticel (July 2026); Primera Hora (2026); El Nuevo Día (2026).', es: 'Noticel (julio de 2026); Primera Hora (2026); El Nuevo Día (2026).' }
      } },
    { id: 'nicole', x: 115.5, z: 24.4, name: { en: 'Nicole, from Brooklyn', es: 'Nicole, de Brooklyn' },
      draw: () => nicoleTex(),
      lines: [
        { en: 'Nicole, from Brooklyn! The diaspora came too.', es: '¡Nicole, de Brooklyn! La diáspora también vino.' },
        { en: 'We\'ve been marching in New York for Cabo Rojo. Wherever we are, this land is ours. ¡Esencia no va!', es: 'En Nueva York hemos estado marchando por Cabo Rojo. Estemos donde estemos, esta tierra es nuestra. ¡Esencia no va!' }
      ] },
    { id: 'alexa', x: 114.4, z: 26.2, name: { en: 'Alexa, from Sunset Park', es: 'Alexa, de Sunset Park' }, draw: () => alexaTex(),
      lines: [
        { en: 'Alexa, from Sunset Park, Brooklyn! We marched for Cabo Rojo in New York too.', es: '¡Alexa, de Sunset Park, Brooklyn! En Nueva York también marchamos por Cabo Rojo.' },
        { en: 'Cabo Rojo no se vende. Cabo Rojo se defiende. ¡Esencia no va!', es: 'Cabo Rojo no se vende. Cabo Rojo se defiende. ¡Esencia no va!' }
      ] },
    { id: 'david', x: 116.6, z: 27.6, name: { en: 'David, from Brooklyn', es: 'David, de Brooklyn' },
      draw: () => davidTex(),
      lines: [
        { en: 'David, Brooklyn. We came down to stand with Cabo Rojo.', es: 'David, de Brooklyn. Bajamos para estar con Cabo Rojo.' },
        { en: 'Ten years of PROMESA, and they still think the island is for sale. Cabo Rojo se defiende, ¡y la diáspora también!', es: 'Diez años de PROMESA, y todavía creen que la isla está a la venta. Cabo Rojo se defiende, ¡y la diáspora también!' }
      ],
      card: {
        title: { en: 'The diaspora', es: 'La diáspora' },
        text: {
          en: 'More Puerto Ricans now live in the United States than on the island, and the diaspora has stood with every struggle at home. In the summer of 2026, a coalition of New York organizations protested against Esencia on the tenth anniversary of PROMESA, the law that put the island\'s finances under a federal oversight board. From Brooklyn to Cabo Rojo, the cry was the same.',
          es: 'Hoy viven más puertorriqueños en Estados Unidos que en la isla, y la diáspora ha acompañado cada lucha en la patria. En el verano de 2026, una coalición de organizaciones de Nueva York protestó contra Esencia en el décimo aniversario de PROMESA, la ley que puso las finanzas de la isla bajo una junta federal de supervisión. De Brooklyn a Cabo Rojo, el grito fue el mismo.'
        },
        source: { en: 'El Nuevo Día (July 2026).', es: 'El Nuevo Día (julio de 2026).' }
      } },
    { id: 'agua', x: 22.6, z: 31.4, name: { en: 'Doña Nilda', es: 'Doña Nilda' },
      draw: () => personTex({ dress: '#9fc8e8', hair: '#c9c2b8', skin: '#c48a5e', glasses: true }),
      lines: [
        { en: 'Three days without water this week. Three. We fill buckets when the pipes cough.', es: 'Tres días sin agua esta semana. Tres. Llenamos cubos cuando la tubería tose.' },
        { en: 'And they want pools, a golf course, and thousands of rooms on top of the same aquifer we drink from.', es: 'Y ellos quieren piscinas, un campo de golf y miles de habitaciones encima del mismo acuífero del que bebemos nosotros.' },
        { en: 'Take pictures of everything, mija. They have lawyers. We have eyes.', es: 'Retrata todo, mija. Ellos tienen abogados. Nosotros tenemos ojos.' }
      ],
      card: {
        title: { en: 'The water', es: 'El agua' },
        text: {
          en: 'Cabo Rojo and the rest of the dry southwest already live with water shortages. The land the investors want sits over the aquifer of the Lajas Valley, and their own environmental filing considered supplying the project with private wells. Scientists warned that pumping the aquifer near the coast invites salt water in, and that the damage could reach the farms of the Lajas Valley. The community asks a simple question: water for whom?',
          es: 'Cabo Rojo y el resto del suroeste seco ya viven con escasez de agua. Los terrenos que quieren los inversionistas están sobre el acuífero del Valle de Lajas, y su propio documento ambiental consideró abastecer el proyecto con pozos privados. Los científicos advirtieron que bombear el acuífero cerca de la costa deja entrar el agua salada, y que el daño podría llegar a las fincas del Valle de Lajas. La comunidad hace una pregunta sencilla: ¿agua para quién?'
        },
        source: { en: 'Noticel (2025); Marea Ecologista; El Diario NY (August 2026).', es: 'Noticel (2025); Marea Ecologista; El Diario NY (agosto de 2026).' }
      } },
    { id: 'playa', x: 11.0, z: 32.6, name: { en: 'Camper at Los Pozos', es: 'Campista en Los Pozos' },
      draw: () => personTex({ shirt: '#e8c24a', pants: '#3a4a5a', shorts: true, straw: true, skin: '#9c6a45' }),
      lines: [
        { en: 'My family has camped here every Semana Santa since before I was born. My abuelo fished this bay.', es: 'Mi familia ha acampado aquí todas las Semanas Santas desde antes de yo nacer. Mi abuelo pescaba en esta bahía.' },
        { en: 'Their own map puts a beach club right on that point. A club, for people who pay millions to live here.', es: 'Su propio mapa pone un club de playa justo en esa punta. Un club, pa\' gente que paga millones por vivir aquí.' },
        { en: 'For now the beach is ours, like the law says. Go plant the sign out on the point, so they remember.', es: 'Por ahora la playa es nuestra, como dice la ley. Ve y clava el letrero allá en la punta, pa\' que se acuerden.' }
      ],
      card: {
        title: { en: 'Las playas son del pueblo', es: 'Las playas son del pueblo' },
        text: {
          en: 'In Puerto Rico the beaches are public by law: the shore belongs to the people, and access to it is a right. Yet up and down the coast, Puerto Ricans have watched resorts, gated communities, and private developments fence off the paths to the sea. At Playa Los Pozos, where families have camped and fished for generations, Esencia\'s plan would put the beach behind villas for millionaires. "Las playas son del pueblo" has become one of the movement\'s cries.',
          es: 'En Puerto Rico las playas son públicas por ley: la costa le pertenece al pueblo, y el acceso a ella es un derecho. Pero a lo largo de la costa, los puertorriqueños han visto cómo hoteles, urbanizaciones con portón y desarrollos privados cierran los caminos al mar. En Playa Los Pozos, donde las familias han acampado y pescado por generaciones, el plan de Esencia pondría la playa detrás de villas para millonarios. "Las playas son del pueblo" se ha vuelto uno de los gritos del movimiento.'
        },
        source: { en: 'Coalición ¡Defiende a Cabo Rojo!; El Nuevo Día (2026).', es: 'Coalición ¡Defiende a Cabo Rojo!; El Nuevo Día (2026).' }
      } },
    { id: 'inversionista', x: 26.2, z: 24.6, name: { en: 'The Investor', es: 'El Inversionista' },
      draw: () => personTex({ shirt: '#2a3a5a', pants: '#c9c2b0', suit: true, sunglasses: true, skin: '#e0b898', hair: '#c8a060' }),
      lines: [
        { en: 'Two billion dollars of investment! Villas from two million, hotels with the best names in the world, two beach clubs, golf.', es: '¡Dos mil millones de dólares de inversión! Villas desde dos millones, hoteles con los mejores nombres del mundo, dos clubes de playa, golf.' },
        { en: 'And with the tax decree, my friend, the island practically pays you to come. No taxes on your gains. Beautiful.', es: 'Y con el decreto contributivo, amigo, la isla prácticamente te paga por venir. Sin impuestos sobre tus ganancias. Precioso.' },
        { en: 'Water? Of course we need water. A project can\'t exist without water. The agencies will find it.', es: '¿Agua? Claro que necesitamos agua. Un proyecto no puede existir sin agua. Las agencias la encontrarán.' }
      ],
      card: {
        title: { en: 'Paradise for whom?', es: '¿Paraíso para quién?' },
        text: {
          en: 'The plan calls for luxury homes priced at roughly $2 million to $20 million, along with hotels and a golf course, on about 1,549 cuerdas of coastal forest in Boquerón. Since 2012, tax decrees, now under Act 60, have drawn wealthy newcomers to the island with breaks on their income and capital gains, while rents and home prices climb out of reach. In Cabo Rojo, planners report that more than half of renters already spend over 30 percent of their income on housing. For the community, Esencia is the newest chapter of an old story: the land sold to the rich, and the people pushed out. The developers say sales will begin at the end of 2026 and the first residents will arrive in 2029; Mandarin Oriental and Rosewood are named as hotel brands, and in November 2026 Aman announced a resort there too. None of it exists yet.',
          es: 'El plan contempla residencias de lujo con precios de aproximadamente $2 millones a $20 millones, además de hoteles y un campo de golf, en unas 1,549 cuerdas de bosque costero en Boquerón. Desde 2012, los decretos contributivos, hoy bajo la Ley 60, han atraído a recién llegados adinerados a la isla con exenciones sobre sus ingresos y ganancias de capital, mientras los alquileres y el precio de las casas suben fuera de alcance. En Cabo Rojo, según planificadores, más de la mitad de los inquilinos ya destinan más del 30 por ciento de sus ingresos a la vivienda. Para la comunidad, Esencia es el capítulo más reciente de una historia vieja: la tierra vendida a los ricos, y el pueblo desplazado. Los desarrolladores dicen que las ventas empiezan a fines de 2026 y los primeros residentes llegarían en 2029; Mandarin Oriental y Rosewood figuran como marcas hoteleras, y en noviembre de 2026 Aman anunció un resort allí también. Nada de eso existe todavía.'
        },
        source: { en: 'Noticel (2025); El Nuevo Día (2026); environmental impact statement, OGPe; caborojo.com timeline (2026).', es: 'Noticel (2025); El Nuevo Día (2026); Declaración de Impacto Ambiental, OGPe; cronología de caborojo.com (2026).' }
      } },
    { id: 'ecologa', x: 38.6, z: 28.2, name: { en: 'Ecologist from the coalition', es: 'Ecóloga de la coalición' },
      draw: () => personTex({ shirt: '#2f6f5a', pants: '#5a4a3a', cap: '#c8b86a', longHair: true, skin: '#c9926a' }),
      lines: [
        { en: 'Look up there. That\'s a Puerto Rican kestrel, and it\'s threatened. It hunts over these dry hills.', es: 'Mira allá arriba. Ese es un cernícalo puertorriqueño, y está amenazado. Caza sobre estas lomas secas.' },
        { en: 'Even their own environmental study counted 343 plant species, 158 animal species, and 142 archaeological finds inside the project. Our ancestors\' traces, under their golf course.', es: 'Hasta su propio estudio ambiental contó 343 especies de plantas, 158 de animales y 142 hallazgos arqueológicos dentro del proyecto. Las huellas de nuestros antepasados, debajo de su campo de golf.' },
        { en: 'Get the kestrel in frame. Lead it a little: it won\'t wait for you.', es: 'Mete el cernícalo en el cuadro. Adelántate un poco: no te va a esperar.' }
      ],
      card: {
        title: { en: 'What lives here', es: 'Lo que vive aquí' },
        text: {
          en: 'By the developers\' own environmental filing, the footprint of Esencia holds 343 species of plants, 158 species of animals, and 142 archaeological finds. Its dry forests, wetlands, and mangroves are home to the Puerto Rican kestrel, a threatened bird of prey. Mangroves shelter the coast from storms and nurse the fish that local families catch. Once a forest is scraped to red dirt, none of that comes back.',
          es: 'Según el propio documento ambiental de los desarrolladores, la huella de Esencia contiene 343 especies de plantas, 158 especies de animales y 142 hallazgos arqueológicos. Sus bosques secos, humedales y manglares son el hogar del cernícalo puertorriqueño, un ave rapaz amenazada. Los manglares protegen la costa de las tormentas y crían los peces que pescan las familias del lugar. Una vez el bosque se raspa hasta la tierra roja, nada de eso regresa.'
        },
        source: { en: 'El Nuevo Día (2025); Noticel (2025).', es: 'El Nuevo Día (2025); Noticel (2025).' }
      } }
  ],

  objectives: [
    { id: 'photos', type: 'photo', count: 5, target: { x: 13.2, z: 27.0 },
      text: { en: 'Photograph what\'s at stake', es: 'Retrata lo que está en juego' },
      sub: c => ({ en: `${c.photos}/5: families, forest, mangroves, kestrel, the permit notice`, es: `${c.photos}/5: familias, bosque, manglares, cernícalo, el rótulo de permisos` }),
      done: { en: 'Five photos. Now the point where their map puts a beach club: plant the community\'s sign at the water.', es: 'Cinco fotos. Ahora la punta donde su mapa pone un club de playa: clava el letrero de la comunidad en la orilla.' } },
    { id: 'beach', type: 'hold', target: { x: 10.8, z: 12 }, r: 1.5, seconds: 5, press: 10, pressSound: 'pull',
      text: { en: 'Plant "Las playas son del pueblo" on the point', es: 'Clava "Las playas son del pueblo" en la punta' },
      sub: c => c.progress > 0 ? { en: `Sign ${Math.round(c.progress * 100)}% in`, es: `Letrero ${Math.round(c.progress * 100)}% clavado` } : { en: 'North along the sand, where their map shows a beach club', es: 'Al norte por la arena, donde su mapa muestra un club de playa' },
      done: { en: 'The sign stands at the water. Next: the public hearing.', es: 'El letrero está en la orilla. Ahora: la vista pública.' },
      onDone(api) {
        const { P3 } = api;
        if (!ourSign.length) ourSign.push(P3.box({ x: 10.8, z: 12, w: .07, h: 1.1, d: .07, color: '#6b4a2e' }), api.makeSprite(api.wallTex('letreroPueblo'), 1.1, .68, 10.8, 12, .98));
        ourSign.forEach(m => { m.visible = true; });
        api.setStealth(false); api.teleport(HALL.x, HALL.z, 0);
      } },
    { id: 'hearing', type: 'hold', target: { x: 93.5, z: 5 }, r: 1.6, seconds: 5, press: 12, pressSound: 'rope',
      text: { en: 'Testify at the public hearing', es: 'Testifica en la vista pública' },
      sub: c => ({ en: `Your testimony: ${Math.round(c.progress * 100)}%`, es: `Tu testimonio: ${Math.round(c.progress * 100)}%` }),
      onBegin(api) { api.notice({ en: 'The investors\' lawyer finishes: "a transformational opportunity for Cabo Rojo." Polite applause from the front row. Now it\'s the community\'s turn. Go to the microphone.', es: 'El abogado de los inversionistas termina: "una oportunidad transformadora para Cabo Rojo." Aplausos educados en la primera fila. Ahora le toca a la comunidad. Ve al micrófono.' }); },
      onPress(p, api) {
        const lines = [{ en: 'This is Playa Los Pozos, where our families camp.', es: 'Esta es Playa Los Pozos, donde acampan nuestras familias.' }, { en: 'This is the dry forest they want to scrape away.', es: 'Este es el bosque seco que quieren raspar.' },
          { en: 'These are the mangroves that protect us from storms.', es: 'Estos son los manglares que nos protegen de las tormentas.' }, { en: 'This is a kestrel, a threatened species.', es: 'Este es un cernícalo, una especie amenazada.' },
          { en: 'And this is what they\'ve already done to the land.', es: 'Y esto es lo que ya le hicieron al terreno.' }, { en: '¡Cabo Rojo no se vende!', es: '¡Cabo Rojo no se vende!' }];
        const i = Math.min(lines.length - 1, Math.floor(p * lines.length)); if (i !== slides) { slides = i; api.say(lines[i]); }
      },
      done: { en: 'The hall stands and applauds. On March 28, the whole island goes to San Juan.', es: 'La sala se pone de pie y aplaude. El 28 de marzo, toda la isla va a San Juan.' },
      onDone(api) { api.teleport(SJ.x, SJ.z, -Math.PI / 2); } },
    { id: 'rally1', type: 'hold', target: { x: 99, z: 26 }, r: 2.4, seconds: 5, press: 8, pressSound: 'chant',
      text: { en: 'March: chant to bring the street with you', es: 'Marcha: corea para que la calle se una' },
      sub: c => ({ en: '"¡Esencia no va, que no va, que no va!"', es: '"¡Esencia no va, que no va, que no va!"' }),
      onPress(p, api) { grow(api, 0, p); } },
    { id: 'rally2', type: 'hold', target: { x: 112, z: 26 }, r: 2.4, seconds: 5, press: 8, pressSound: 'chant',
      text: { en: 'Keep marching: louder', es: 'Sigue marchando: más alto' },
      sub: c => ({ en: '"¡Cabo Rojo no se vende, Cabo Rojo se defiende!"', es: '"¡Cabo Rojo no se vende, Cabo Rojo se defiende!"' }),
      onPress(p, api) { grow(api, 1, p); } },
    { id: 'fortaleza', type: 'hold', target: { x: 125, z: 26 }, r: 2.6, seconds: 6, press: 14, pressSound: 'chant',
      text: { en: 'Fill the street in front of La Fortaleza', es: 'Llena la calle frente a La Fortaleza' },
      sub: c => ({ en: `The island is here: ${Math.round(c.progress * 100)}%`, es: `La isla está aquí: ${Math.round(c.progress * 100)}%` }),
      onPress(p, api) { grow(api, 2, p); if (Math.round(p * 14) % 5 === 2) api.say({ en: '¡Esencia no va! ¡Cabo Rojo se defiende!', es: '¡Esencia no va! ¡Cabo Rojo se defiende!' }); } }
  ],

  victory: {
    caption: { en: 'Old San Juan. March 28, 2026.', es: 'Viejo San Juan. 28 de marzo de 2026.' },
    alt: { en: 'A crowd filling a blue-cobbled street of Old San Juan with Puerto Rican flags and signs reading ESENCIA NO VA, La Fortaleza at the end', es: 'Una multitud llenando una calle de adoquines azules del Viejo San Juan con banderas de Puerto Rico y letreros que dicen ESENCIA NO VA, La Fortaleza al fondo' },
    title: { en: 'CABO ROJO SE DEFIENDE', es: 'CABO ROJO SE DEFIENDE' },
    text: {
      en: 'On March 28, 2026, people from across Puerto Rico filled the streets of San Juan and marched to La Fortaleza under one cry: "¡Esencia no va!" One estimate put the crowd at more than 50,000. Marches followed in Cabo Rojo, and in New York the diaspora protested on the tenth anniversary of PROMESA. On July 31 the permits office approved the project\'s Consulta de Ubicación, a preliminary step, not a permit to build; even the government said so. The water and power utilities say they lack the capacity to serve it, the Department of Natural Resources permit is still pending, and the Senate has investigated how the permits were handled. On August 23 hundreds marched again in Cabo Rojo. As of the latest reports, the project has no construction permit, and not one villa has been built. The forest, the mangroves, and Playa Los Pozos are still there. Cabo Rojo no se vende. Cabo Rojo se defiende.',
      es: 'El 28 de marzo de 2026, gente de todo Puerto Rico llenó las calles de San Juan y marchó hasta La Fortaleza bajo un solo grito: "¡Esencia no va!" Un estimado calculó la multitud en más de 50,000. Siguieron marchas en Cabo Rojo, y en Nueva York la diáspora protestó en el décimo aniversario de PROMESA. El 31 de julio la Oficina de Gerencia de Permisos aprobó la Consulta de Ubicación del proyecto, un paso preliminar, no un permiso para construir; hasta el gobierno lo dijo. Acueductos y la Autoridad de Energía dicen que no tienen capacidad para servirle, el permiso de Recursos Naturales sigue pendiente, y el Senado ha investigado el trámite de los permisos. El 23 de agosto cientos marcharon otra vez en Cabo Rojo. Según los informes más recientes, el proyecto no tiene permiso de construcción, y no se ha construido ni una villa. El bosque, los manglares y Playa Los Pozos siguen ahí. Cabo Rojo no se vende. Cabo Rojo se defiende.'
    },
    source: { en: 'El Nuevo Día, Metro, Primera Hora, Noticel, El Post Antillano (2025–2026); WAPA and EFE (August 2026); Periódico La Perla; caborojo.com timeline.', es: 'El Nuevo Día, Metro, Primera Hora, Noticel, El Post Antillano (2025–2026); WAPA y EFE (agosto de 2026); Periódico La Perla; cronología de caborojo.com.' },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(2026);
      ['#2f7fd0', '#4f94d8', '#7fb0e0', '#a8c8e8'].forEach((c, i) => r(c, 0, i * 9, W2, 9));
      // La Fortaleza at the end of the street, facades on both sides
      r('#a8c8e0', 66, 24, 60, 40); r('#f3efe4', 66, 24, 60, 4); r('#f3efe4', 86, 40, 20, 24); g.fillStyle = '#2a2a2e'; g.beginPath(); g.arc(96, 48, 7, Math.PI, 0); g.fill(); r('#2a2a2e', 89, 48, 14, 16);
      for (let x = 70; x < 124; x += 10) { r('#f3efe4', x, 30, 5, 8); r('#3a4a5a', x + 1, 31, 3, 6); }
      [['#f0c040', 0], ['#e07a8a', 30], ['#4fa8c8', 126], ['#8ac08a', 160]].forEach(([c, x]) => { r(c, x, 0, 36, 80); r('#f3efe4', x, 0, 36, 4); for (let k = 0; k < 2; k++) { r('#3a5a4a', x + 6 + k * 16, 12, 7, 14); r('#2a2a2e', x + 3 + k * 16, 26, 13, 1); } });
      r('#4a6a8a', 0, 64, W2, 56); for (let y = 66; y < 120; y += 4) for (let x = (y % 8) / 2; x < W2; x += 6) r('#5a7a9a', x, y, 4, 2);
      // the crowd, flags and signs over it
      for (let i = 0; i < 70; i++) { const x = (i * 37) % W2, y = 66 + ((i * 13) % 50), c = ['#f3efe4', '#c8372d', '#3d9ad6', '#e8c24a', '#1a1a1a', '#2f6f5a'][i % 6]; r(c, x, y + 4, 5, 8); r(['#9c6a45', '#c9926a', '#8a5a39', '#e0b898'][i % 4], x + 1, y, 3, 4); }
      for (let i = 0; i < 9; i++) { const x = 8 + i * 21, y = 52 + (i % 3) * 5; r('#6b4a2e', x + 6, y + 8, 1, 16);
        if (i % 3 === 0) { r('#f3efe4', x, y, 16, 9); g.fillStyle = '#c8372d'; g.font = 'bold 4px monospace'; g.textBaseline = 'top'; g.fillText('ESENCIA', x + 1, y + 1); g.fillText('NO VA', x + 3, y + 5); }
        else if (i % 3 === 1) g.drawImage(U.flagCanvas(), 0, 0, 30, 20, x + 7, y, 15, 10);
        else { r('#1a1a1a', x + 7, y, 15, 10); r('#f3efe4', x + 7, y + 3, 15, 1); r('#f3efe4', x + 7, y + 6, 15, 1); r('#f3efe4', x + 7, y, 5, 10); } }
    }
  },
  defeat: { title: { en: 'STOPPED', es: 'DETENIDO' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } },
  caught: {
    title: { en: 'ESCORTED OFF', es: 'SACADO A LA FUERZA' },
    text: { en: 'The investor\'s security guards caught you and walked you off the land. Wait for them to turn their backs, and try again.', es: 'Los guardias de seguridad del inversionista te atraparon y te sacaron del terreno. Espera a que te den la espalda, e inténtalo otra vez.' }
  }
};

// each chant brings more marchers into the street around you
function grow(api, wave, p) {
  const base = [[96, 24.6], [97, 27.4], [100, 24.4], [101, 27.6], [109, 24.5], [110, 27.5], [113, 24.4], [114, 27.6], [122, 24.4], [123, 27.6], [126, 24.6], [126, 27.4], [124, 25.5], [121, 26.6]];
  if (!crowd.length) base.forEach(([x, z], i) => { const s = api.makeSprite(api.wallTex('m' + (i % 8)), .7, 1.2, x, z); s.visible = false; crowd.push(s); });
  const per = [4, 4, 6], start = [0, 4, 8], n = Math.round(p * per[wave]);
  for (let i = 0; i < per[wave]; i++) crowd[start[wave] + i].visible = i < n;
}
});
