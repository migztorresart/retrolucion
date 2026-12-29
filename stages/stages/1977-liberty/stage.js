/* Chapter: Statue of Liberty, October 25, 1977. A nonviolent occupation.
   About thirty Puerto Rican activists, part of the campaign to free the Nationalist prisoners, rode the
   ferry to Liberty Island as visitors, climbed the statue, hung a banner at the base and draped the
   Puerto Rican flag across the crown, held the statue for more than eight hours, and surrendered peacefully.
   Three areas, joined by stairways: the island (ferry dock, lawns, the old star-shaped Fort Wood around the
   pedestal), the pedestal interior (which held the American Museum of Immigration from 1972), and the inside
   of the statue (copper skin on an iron frame, the narrow stairs, the crown with its windows).
   No weapons. Park Police patrol; if they notice you for too long, you are stopped. */
Retro.stage('1977-liberty', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const SX = 20.5, SZ = 21.5;           // statue center on the island
let step = 1;

/* ---------- walls ---------- */
function graniteTex(base, v) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r(base, 0, 0, 64, 64); speckle(g, 64, 64, base, 700, .1);
  for (let y = 0; y < 64; y += 8) { r(shade(base, -.14), 0, y, 64, 1); for (let x = (y / 8 % 2) * 12; x < 64; x += 24) r(shade(base, -.14), x, y, 1, 8); }
  return { c, g, r };
}
// the pedestal (Richard Morris Hunt, 1886): warm brown granite, rusticated corner blocks, a band of columns
// below the top, round shields on each face, a heavy cornice
function pedestalTex(door) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g), base = '#a8846a';
  r(base, 0, 0, 64, 64); speckle(g, 64, 64, base, 800, .1);
  for (let y = 0; y < 64; y += 6) r(shade(base, -.12), 0, y, 64, 1);
  r(shade(base, .08), 0, 0, 64, 4); r(shade(base, -.25), 0, 4, 64, 2);
  for (let x = 6; x < 58; x += 9) { r(shade(base, .1), x, 8, 4, 14); r('#3a2e26', x + 4, 9, 5, 12); }
  r(shade(base, -.2), 0, 22, 64, 2);
  g.fillStyle = shade(base, .06); g.beginPath(); g.arc(32, 32, 6, 0, 7); g.fill(); g.strokeStyle = shade(base, -.25); g.lineWidth = 1; g.beginPath(); g.arc(32, 32, 6, 0, 7); g.stroke();
  [0, 56].forEach(x => { for (let y = 24; y < 64; y += 6) { r(shade(base, .06), x, y, 8, 5); r('#5a463a', x, y + 5, 8, 1); } });
  if (door) { r('#2a221c', 22, 40, 20, 24); g.fillStyle = '#2a221c'; g.beginPath(); g.arc(32, 40, 10, Math.PI, 0); g.fill(); r('#5a4434', 24, 44, 7, 20); r('#5a4434', 33, 44, 7, 20); }
  return tex(c);
}
function fortTex() {
  const { c, g, r } = graniteTex('#a49c8c');
  for (let i = 0; i < 40; i++) r(shade('#a49c8c', (rnd() - .5) * .25), rnd() * 64, rnd() * 64, 4, 3);
  r('#8a8478', 0, 0, 64, 4);
  return tex(c);
}
function interiorTex(v) {
  const { c, g, r } = graniteTex('#d4cec0');
  r('#b8b0a0', 0, 56, 64, 8);
  if (v === 1) {
    r('#2f3f5a', 6, 6, 52, 10); g.fillStyle = '#f3efe4'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('MUSEUM OF', 16, 7); g.fillText('IMMIGRATION', 13, 11);
    [[8, 22], [26, 22], [44, 22]].forEach(([x, y]) => { r('#5a4a3a', x, y, 14, 18); r('#d8d0c0', x + 1, y + 1, 12, 16); r('#7a7268', x + 3, y + 3, 8, 8); r('#9a9288', x + 3, y + 12, 8, 1); r('#9a9288', x + 3, y + 14, 6, 1); });
  } else if (v === 2) {
    [[10, 16], [38, 16]].forEach(([x, y]) => { r('#5a4a3a', x, y, 16, 22); r('#e8e0d0', x + 1, y + 1, 14, 20); r('#6a6258', x + 3, y + 3, 10, 9); for (let k = 0; k < 3; k++) r('#9a9288', x + 3, y + 14 + k * 2, 10, 1); });
  }
  return tex(c);
}
function parapetTex() {
  const { c, g, r } = graniteTex('#c4bcac');
  r('#c4bcac', 0, 0, 64, 64);
  r('#a8a090', 0, 0, 64, 10); for (let x = 3; x < 64; x += 8) { r('#b0a898', x, 10, 4, 40); r('#8a8478', x + 4, 12, 1, 36); }
  r('#a8a090', 0, 50, 64, 14);
  return tex(c);
}
// inside the statue before the 1986 restoration: the copper skin's folds lit amber, crossed by Eiffel's iron bracing
function copperTex(v) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#7a5230', 0, 0, 64, 64);
  for (let y = 0; y < 64; y += 2) { const k = Math.sin(y * .35 + (v ? 1.5 : 0)) * .12; r(shade('#9a6a3a', k), 0, y, 64, 2); }
  for (let i = 0; i < 14; i++) r('rgba(110,150,110,.22)', rnd() * 64, rnd() * 64, 8 + rnd() * 10, 2);
  g.strokeStyle = '#c9a04a'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 64); g.lineTo(32, 0); g.moveTo(64, 64); g.lineTo(32, 0); g.moveTo(0, 20); g.lineTo(64, 20); g.stroke();
  g.strokeStyle = '#8a6a2a'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(0, 64); g.lineTo(32, 0); g.moveTo(64, 64); g.lineTo(32, 0); g.stroke();
  r('#b08a3a', 0, 0, 4, 64); r('#b08a3a', 60, 0, 4, 64); for (let y = 2; y < 64; y += 5) { r('#6a4a20', 1, y, 2, 1); r('#6a4a20', 61, y, 2, 1); }
  return tex(c);
}
// the folds of copper overhead in the crown
function foldsTex() {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x += 2) { const k = Math.sin(x * .3 + Math.sin(y * .4) * 2) * .14; r(shade('#c9a878', k), x, y, 2, 1); }
  return tex(c);
}
// the crown's windows, looking out over the harbor
function crownTex() {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#7a4e2e', 0, 0, 64, 64); speckle(g, 64, 64, '#7a4e2e', 300, .12);
  [6, 26, 46].forEach(x => {
    r('#9fc8e8', x, 14, 12, 26); g.fillStyle = '#9fc8e8'; g.beginPath(); g.arc(x + 6, 14, 6, Math.PI, 0); g.fill();
    r('#5a7a8a', x, 32, 12, 8); r('#3a4a54', x + 2, 30, 2, 4); r('#3a4a54', x + 6, 26, 2, 8); r('#3a4a54', x + 9, 28, 2, 6);
    r('#2a2a2e', x + 5, 8, 2, 32);
  });
  r('#2a2a2e', 0, 44, 64, 4);
  return tex(c);
}

/* ---------- people ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = p.skin || '#b07b52';
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  r(p.pants || '#3a4a6a', 11, 30, 4, 15); r(p.pants || '#3a4a6a', 17, 30, 4, 15);
  if (p.flare) { r(p.pants || '#3a4a6a', 9, 40, 6, 5); r(p.pants || '#3a4a6a', 17, 40, 6, 5); }
  r(p.shirt, 9, 15, 14, 16); r(shade(p.shirt, -.2), 18, 15, 5, 16);
  r(p.shirt, 6, 16, 3, 10); r(p.shirt, 23, 16, 3, 10); r(skin, 6, 26, 3, 3); r(skin, 23, 26, 3, 3);
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  if (p.afro) { g.fillStyle = p.hair || '#1e1812'; g.beginPath(); g.arc(16, 6, 8, 0, 7); g.fill(); r(skin, 12, 7, 8, 8); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1); }
  else { r(p.hair || '#1e1812', 11, 3, 10, 4); if (p.longHair) { r(p.hair || '#1e1812', 11, 3, 2, 12); r(p.hair || '#1e1812', 19, 3, 2, 12); } }
  if (p.cap) { r(p.cap, 10, 2, 12, 4); r('#d9c46a', 15, 3, 2, 2); r('#1a1a1a', 10, 6, 13, 1); }
  if (p.flatHat) { r(p.flatHat, 6, 5, 20, 2); r(p.flatHat, 11, 1, 10, 5); r(shade(p.flatHat, -.25), 11, 4, 10, 1); }
  if (p.badge) r('#d9c46a', 19, 18, 2, 2);
  if (p.camera) { r('#1a1a1a', 13, 20, 7, 5); r('#5a5a5e', 15, 21, 3, 3); }
  if (p.beret) { r(p.beret, 10, 2, 13, 4); r(p.beret, 9, 4, 4, 2); }
  return tex(c);
}
const guardTex = p => f => personTex(p);

/* ---------- the stage ---------- */
return {
  seed: 1977,
  stageLabel: { en: 'Liberty Island<br>Oct 1977', es: 'Isla de la Libertad<br>oct. 1977' },
  briefing: {
    en: 'October 25, 1977. Ride the morning ferry to Liberty Island with the other visitors. Walk into the old star fort and through the pedestal door, climb to the pedestal balcony and hang the banner, then climb the stairs inside the statue to the crown and drape the Puerto Rican flag across it. No weapons, no one gets hurt. Don\'t let the Park Police notice you before the flag is up.',
    es: '25 de octubre de 1977. Toma el ferry de la mañana a la Isla de la Libertad con los demás visitantes. Entra al viejo fuerte en forma de estrella y por la puerta del pedestal, sube al balcón del pedestal y cuelga la pancarta, y luego sube las escaleras dentro de la estatua hasta la corona y cubre la corona con la bandera de Puerto Rico. Sin armas, nadie sale herido. Que la Policía de Parques no te note antes de que la bandera esté arriba.'
  },
  music: { intro: 'bombaIntro', play: 'bombaSica', win: 'bombaVictoria', lose: 'lament' },
  sky: {
    top: '#7fa8d0', horizon: '#d8dce0', repeat: 1, ridges: [['#6a747a', 130, 2, 7]],
    // the New York skyline across the harbor, the Twin Towers standing over lower Manhattan
    paint(g) {
      const r = R(g), base = 128;
      for (let x = 120; x < 330; x += 4 + (x % 3)) { const h = 6 + ((x * 37) % 23) + (x > 200 && x < 260 ? 10 : 0); r('#6a7480', x, base - h, 4, h); for (let k = base - h + 2; k < base; k += 3) if ((x + k) % 5 === 0) r('#c8d0d8', x + 1, k, 1, 1); }
      [[226, 58], [236, 56]].forEach(([x, h]) => { r('#5a6470', x, base - h, 8, h); for (let k = base - h + 2; k < base; k += 2) r('#7a8490', x + 1, k, 6, 1); });
      r('#5a6470', 300, base - 34, 5, 34); r('#5a6470', 301, base - 42, 3, 8); r('#5a6470', 302, base - 48, 1, 6);
      for (let x = 400; x < 620; x += 6) r('#6f7a7c', x, base - 3 - (x % 5), 6, 6);
    }
  },
  fog: { color: '#cdd6dc', near: 10, far: 55 },
  noWeapon: true,
  action: { label: { en: 'Tie', es: 'Amarrar' }, sound: 'rope', cooldown: .22 },
  stealth: true,

  intro: {
    name: { en: 'LIBERTY ISLAND', es: 'ISLA DE LA LIBERTAD' },
    alt: { en: 'Digitized photograph of the Statue of Liberty on October 25, 1977, the Puerto Rican flag hanging from the crown', es: 'Foto digitalizada de la Estatua de la Libertad el 25 de octubre de 1977, con la bandera de Puerto Rico colgando de la corona' },
    portrait: window.LIBERTY_PORTRAIT,
    lines: [
      { en: 'October 25, 1977. New York Harbor.', es: '25 de octubre de 1977. Bahía de Nueva York.' },
      { en: 'Activists from the campaign to free the Nationalist prisoners board the morning ferry, a Puerto Rican flag folded in a bag.', es: 'Activistas de la campaña para liberar a los presos nacionalistas suben al ferry de la mañana con una bandera de Puerto Rico doblada en un bulto.' },
      { en: 'Some of the prisoners have been held for more than twenty years.', es: 'Algunos de los presos llevan más de veinte años encarcelados.' }
    ],
    // fallback if the photograph is missing: an original drawing of the crown, the torch, and the flag
    lum(x, y) {
      const E = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
      let v = .84 - y / 280;
      const arm = Math.abs((x - 26) - (y - 120) * .1) < 6 && y > 22;                  // the raised arm
      if (arm) v = .4 + (26 - x) / 60; if (x > 16 && x < 36 && y > 16 && y < 20) v = .3; if (E(x, y, 26, 11, 5, 7)) v = .97;   // the balcony and the flame
      for (let k = -3; k <= 3; k++) { const a = k * .42, bx = 61 + Math.sin(a) * 14, by = 46 - Math.cos(a) * 3, tx = 61 + Math.sin(a) * 46, ty = 46 - Math.cos(a) * 32;   // seven rays, as long as the face
        const t = ((x - bx) * (tx - bx) + (y - by) * (ty - by)) / ((tx - bx) ** 2 + (ty - by) ** 2), d = Math.abs((x - bx) * (ty - by) - (y - by) * (tx - bx)) / Math.hypot(tx - bx, ty - by);
        if (t > 0 && t < 1 && d < 3.2 * (1 - t)) v = .5 + (k < 0 ? .08 : -.06); }
      if (E(x, y, 61, 122, 50, 26)) v = .42;                                            // shoulders and robe
      if (Math.abs(x - 61) < 9 && y > 84 && y < 100) v = .4;                            // the neck
      if (E(x, y, 61, 70, 22, 26)) v = .36;                                             // the hair around the face
      const face = E(x, y, 61, 72, 15, 21);
      if (face) v = .55 + (58 - x) / 80;
      if (face && y > 63 && y < 66 && Math.abs(Math.abs(x - 61) - 6) < 3) v = .25;      // deep-set eyes
      if (face && Math.abs(x - 61) < 5 && y > 82 && y < 84) v = .3;
      if (face && Math.abs(x - 60) < 1.4 && y > 64 && y < 76) v = .4;
      if (y > 40 && y < 47 && Math.abs(x - 61) < 18) v = .34;                           // the crown band
      return v;
    }
  },

  // Legend: w harbor water, g lawn, , walk, d dock, F fort wall, P pedestal (outside), G pedestal interior wall,
  // L balcony parapet, C copper (inside the statue), K crown windows, n stone floor, b balcony, m iron stair landing,
  // r crown floor, X invisible edge
  map: {
    W: 100, H: 44, fill: 'w', solid: 'FPGLCKX', block: 'w', hidden: 'X',
    heights: { F: .9, P: 3.6, G: 1.6, L: .45, C: 1.6, K: 1.6 },
    layout(G) {
      const { grid } = G;
      // the island
      for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) if (((x - 20.5) / 15.5) ** 2 + ((y - 21.5) / 15) ** 2 < 1) grid[y][x] = 'g';
      G.rect(1, 20, 5, 22, 'd'); G.rect(6, 21, 14, 21, ',');
      for (let x = 12; x <= 28; x++) G.rect(x, 30, x, 30, ',');
      G.rect(12, 21, 12, 30, ','); G.rect(28, 12, 28, 30, ',');
      // Fort Wood: an eight-sided ring of granite around the pedestal, open on the south
      for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) {
        const dx = Math.abs(x - 20), dy = Math.abs(y - 21), outer = Math.max(dx, dy) <= 7 && dx + dy <= 10, inner = Math.max(dx, dy) <= 6 && dx + dy <= 9;
        if (outer && !inner) grid[y][x] = 'F'; else if (inner) grid[y][x] = ',';
      }
      G.rect(19, 28, 21, 28, ','); G.rect(19, 29, 21, 29, ',');
      G.rect(18, 19, 22, 23, 'P');
      // the pedestal interior
      G.rect(60, 2, 78, 20, 'G'); G.rect(61, 5, 77, 19, 'n');
      G.rect(61, 11, 73, 11, 'G'); G.rect(65, 15, 77, 15, 'G');
      G.rect(61, 5, 77, 5, 'G'); G.rect(69, 5, 70, 5, 'n');
      G.rect(61, 3, 77, 4, 'b'); G.rect(60, 2, 78, 2, 'L');
      // inside the statue
      G.rect(60, 24, 78, 42, 'C'); G.rect(61, 25, 77, 41, 'm');
      G.rect(61, 37, 75, 37, 'C'); G.rect(63, 33, 77, 33, 'C'); G.rect(61, 29, 75, 29, 'C');
      G.rect(61, 25, 77, 28, 'r'); G.rect(65, 24, 73, 24, 'K');
      G.border('X');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x], h = ((x * 73856093) ^ (y * 19349663) ^ (di * 83492791)) >>> 0;
      if (ch === 'P') return 'P_' + (di === 1 && x === 20 ? 1 : 0);
      if (ch === 'G') return 'G_' + (h % 4 === 0 ? 2 : (y === 5 && di === 1 && x < 69) || (y === 20 && x > 66 && x < 72) ? 1 : 0);
      if (ch === 'C') return 'C_' + (h % 5 === 0 ? 1 : 0);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'g') { r('#6a9a4a', px, py, T, T); speckle(g, T, T, '#6a9a4a', 16, .2, px, py); if (rnd() < .08) r('#c9a44a', px + rnd() * 12, py + rnd() * 12, 2, 2); }
      else if (ch === ',') { r('#d0ccc0', px, py, T, T); r('#bcb8ac', px, py, T, 1); r('#bcb8ac', px, py, 1, T); }
      else if (ch === 'd') { r('#8a6a44', px, py, T, T); for (let i = 3; i < T; i += 4) r('#6b4a2e', px, py + i, T, 1); }
      else if (ch === 'n' || ch === 'b') { r(ch === 'b' ? '#c8c2b4' : '#d8d2c4', px, py, T, T); r('#b8b2a4', px, py, T, 1); r('#b8b2a4', px, py, 1, T); }
      else if (ch === 'm' || ch === 'r') { r('#4a3a28', px, py, T, T); for (let i = 0; i < T; i += 3) { r('#7a5a34', px + i, py, 1, T); r('#7a5a34', px, py + i, T, 1); } }
      else if (ch === 'w') { r('#3f6a7a', px, py, T, T); for (let i = 0; i < 3; i++) r('#6a92a0', px + rnd() * 12, py + rnd() * 15, 5, 1); }
      else r('#222', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    T.P_0 = pedestalTex(false); T.P_1 = pedestalTex(true); T.F_0 = fortTex();
    T.G_0 = interiorTex(0); T.G_1 = interiorTex(1); T.G_2 = interiorTex(2); T.L_0 = parapetTex();
    T.C_0 = copperTex(0); T.C_1 = copperTex(1); T.K_0 = crownTex(); T.folds = foldsTex();
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); r('#d9d4c4', 15, 4, 2, 60); r('#e3b23c', 14, 2, 4, 3);
      for (let k = 0; k < 7; k++) r(k % 2 ? '#f3efe4' : '#b8322c', 17, 6 + k * 2, 13, 2); r('#2f3f6a', 17, 6, 6, 7); T.usflag = tex(c); }
    { const c = cv(32, 48), g = c.getContext('2d'), r = R(g); r('#5a4430', 14, 22, 4, 26);
      const cols = ['#c9783a', '#a8582a', '#d89a3a', '#8a6a2a', '#6a8a3a'];
      for (let i = 0; i < 70; i++) { g.fillStyle = cols[rnd() * 5 | 0]; g.beginPath(); g.arc(16 + (rnd() - .5) * 26, 14 + (rnd() - .5) * 16, 2 + rnd() * 3, 0, 7); g.fill(); } T.tree = tex(c); }
    { const c = cv(16, 24), g = c.getContext('2d'), r = R(g); r('#6b5030', 1, 6, 14, 14); r('#d9d2c4', 2, 7, 12, 12); r('#7a7268', 4, 9, 8, 5); r('#9a9288', 4, 16, 8, 1); T.exhibit = tex(c); }
    const tourists = [{ shirt: '#c8372d', camera: true, flare: true }, { shirt: '#e3b23c', afro: true, flare: true, pants: '#6b4a2e' },
      { shirt: '#2f6f5a', longHair: true, hair: '#8a6a3a', skin: '#e0b898' }, { shirt: '#7a4a8a', camera: true, skin: '#c9926a' }, { shirt: '#f3efe4', afro: true, skin: '#6b4226', flare: true }];
    tourists.forEach((p, i) => { T['tour' + i] = personTex(p); });
    // the stairs up into the statue: a dark doorway, a sign above it, the lamp's glow
    { const c = cv(24, 32), g = c.getContext('2d'), r = R(g); r('#6a645a', 0, 0, 24, 32); r('#1a1814', 4, 4, 16, 28); g.fillStyle = '#1a1814'; g.beginPath(); g.arc(12, 6, 8, Math.PI, 0); g.fill(); for (let k = 0; k < 5; k++) r('#3a3630', 5 + k, 26 - k * 4, 14 - k * 2, 2); T.stairDoor = tex(c); }
    { const c = cv(64, 18), g = c.getContext('2d'), r = R(g); r('#1e3a2e', 0, 0, 64, 18); r('#c9a04a', 0, 0, 64, 1); r('#c9a04a', 0, 17, 64, 1); g.fillStyle = '#f3efe4'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TO THE STATUE', 32, 6); g.fillText('A LA ESTATUA ▲', 32, 12.5); T.stairSign = tex(c); }
    { const c = cv(32, 32), g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, 'rgba(255,230,160,.8)'); gr.addColorStop(.4, 'rgba(255,215,130,.3)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); T.stairLamp = tex(c); }
    return T;
  },
  decor: [
    { tex: 'usflag', x: 9.5, z: 15.5, w: 1.2, h: 2.6 },
    ...[[8.5, 27.5], [30.5, 12.5], [33.5, 26.5], [12.5, 10.5], [26.5, 33.5], [7.5, 13.5]].map(([x, z]) => ({ tex: 'tree', x, z, w: 1.4, h: 2.1 })),
    ...[[7.5, 22.6], [10.5, 22.4], [15.5, 30.6], [24.5, 31.4], [30.5, 20.5], [17.5, 26.5], [23.5, 16.6], [13.5, 13.5], [26.5, 8.5], [32.5, 16.5],
        [64.5, 17.5], [72.5, 13.5], [66.5, 8.6], [74.5, 7.5], [66.5, 39.5], [70.5, 31.5]].map(([x, z], i) => ({ tex: 'tour' + (i % 5), x, z, w: .7, h: 1.05 })),
    ...[[63.5, 7.2], [67.5, 9.6], [72.5, 9.6], [76.2, 7.2]].map(([x, z]) => ({ tex: 'exhibit', x, z, w: .6, h: .9 }))
  ],

  setup(api) {
    const { P3 } = api;
    // the statue, in copper gone green, on the pedestal: robe, raised right arm with the torch and its balcony,
    // the tablet in the left arm, the crown of seven rays
    const copper = '#6fa592', dark = '#5a8a7a';
    P3.box({ x: SX, z: SZ, y: 3.6, w: 5.2, h: .3, d: 5.2, color: '#8a6a54' });
    P3.box({ x: SX, z: SZ, y: 3.9, w: 2.6, h: .25, d: 2.6, color: dark });
    P3.cyl({ x: SX, z: SZ, y: 4.15, r: 1.0, r2: 1.45, h: 2.8, color: copper, seg: 16 });
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; P3.box({ x: SX + Math.sin(a) * 1.18, z: SZ + Math.cos(a) * 1.18, y: 4.15, w: .14, h: 2.6, d: .14, color: dark, rotY: a }); }
    P3.cyl({ x: SX, z: SZ, y: 6.95, r: .72, r2: 1.0, h: 1.3, color: copper, seg: 14 });
    P3.cyl({ x: SX - .2, z: SZ + .1, y: 6.6, r: .9, r2: .75, h: .7, color: dark, seg: 10, rotZ: .5 });
    P3.cyl({ x: SX, z: SZ, y: 8.2, r: .2, h: .25, color: dark, seg: 8 });
    P3.ball({ x: SX, z: SZ, y: 8.3, r: .46, color: copper });
    P3.cyl({ x: SX, z: SZ, y: 8.86, r: .5, h: .22, color: dark, seg: 14 });
    for (let k = -3; k <= 3; k++) { const a = k * .42; P3.cone({ x: SX + Math.sin(a) * .48, z: SZ + Math.cos(a) * .48, y: 8.9, r: .07, h: .95, color: copper, seg: 5, rotX: Math.cos(a) * .9, rotZ: -Math.sin(a) * .9 }); }
    P3.box({ x: SX + .82, z: SZ, y: 7.5, w: .34, h: 2.3, d: .34, color: copper, rotZ: -.1 });
    P3.cyl({ x: SX + .96, z: SZ, y: 9.75, r: .1, r2: .14, h: .45, color: dark, seg: 8 });
    P3.cyl({ x: SX + .96, z: SZ, y: 10.2, r: .34, h: .06, color: dark, seg: 12 });
    P3.cyl({ x: SX + .96, z: SZ, y: 10.26, r: .34, h: .12, color: dark, seg: 12, open: true });
    P3.cone({ x: SX + .96, z: SZ, y: 10.28, r: .16, h: .42, color: '#e3b23c', seg: 8 });
    P3.box({ x: SX - .95, z: SZ + .3, y: 6.6, w: .55, h: .95, d: .14, color: dark, rotZ: .3 });
    // the pedestal's switchback stairs, rising toward the statue at the west end of the hall
    // a proper flight: steps climbing west into a dark doorway in the wall, a handrail, a lamp and a sign above
    for (let k = 0; k < 9; k++) P3.box({ x: 62.9 - k * .2, z: 8.2, y: 0, w: .22, h: .08 + k * .16, d: 1.0, color: k % 2 ? '#8a8478' : '#9a9488' });
    P3.box({ x: 62.1, z: 7.66, y: .9, w: 1.9, h: .05, d: .05, color: '#c9a04a', rotZ: -.62 }); P3.box({ x: 62.1, z: 8.74, y: .9, w: 1.9, h: .05, d: .05, color: '#c9a04a', rotZ: -.62 });
    api.makeSprite(api.wallTex('stairDoor'), 1.0, 1.3, 61.05, 8.2, .75);
    api.makeSprite(api.wallTex('stairSign'), 1.2, .3, 61.4, 8.2, 1.42);
    api.soften(api.makeSprite(api.wallTex('stairLamp'), .9, .9, 61.4, 8.2, 1.2));
    // inside the statue: iron columns and diagonal bracing overhead, and the spiral stairs at each turn
    [31, 35, 39].forEach(z => { for (let x = 62; x < 78; x += 3) {
      P3.box({ x, z: z - 1.2, w: .12, h: 1.6, d: .12, color: '#b08a3a' });
      P3.box({ x: x + 1.5, z: z - 1.2, y: 1.15, w: 3.2, h: .07, d: .07, color: '#c9a04a', rotZ: .28 });
      P3.box({ x: x + 1.5, z: z + 1.2, y: 1.15, w: 3.2, h: .07, d: .07, color: '#c9a04a', rotZ: -.28 });
    } });
    [[76.5, 37.5], [61.5, 33.5], [76.5, 29.5]].forEach(([cx, cz]) => {
      P3.cyl({ x: cx, z: cz, r: .1, h: 1.6, color: '#8a6a2a', seg: 8 });
      for (let k = 0; k < 12; k++) { const a = k * .55; P3.box({ x: cx + Math.cos(a) * .3, z: cz + Math.sin(a) * .3, y: k * .12, w: .45, h: .04, d: .16, color: '#c9a04a', rotY: -a }); }
      P3.cyl({ x: cx, z: cz, y: 0, r: .55, h: 1.5, color: '#b08a3a', seg: 14, open: true, repeat: [1, 1] });
    });
    // the crown: folded copper overhead, a railing before the windows
    P3.box({ x: 69.5, z: 26.5, y: 1.4, w: 17, h: .08, d: 4.4, tex: 'folds', repeat: [8, 2] });
    P3.box({ x: 69.5, z: 25.6, y: .55, w: 8.6, h: .04, d: .04, color: '#c9c2b0' }); P3.box({ x: 69.5, z: 25.6, y: .3, w: 8.6, h: .03, d: .03, color: '#c9c2b0' });
    for (let x = 65.4; x < 74; x += .8) P3.box({ x, z: 25.6, w: .03, h: .55, d: .03, color: '#c9c2b0' });
    // the ferry at the dock
    P3.box({ x: 3.2, z: 18.4, y: -.05, w: 6.5, h: .6, d: 1.9, color: '#f3efe4' }); P3.box({ x: 3.2, z: 18.4, y: .55, w: 3.6, h: .75, d: 1.5, color: '#e8e4da' });
    P3.box({ x: 3.2, z: 18.4, y: .2, w: 6.55, h: .1, d: 1.95, color: '#2f5f8a' }); P3.box({ x: 2.4, z: 18.4, y: 1.3, w: .3, h: .5, d: .3, color: '#c8372d' });
    // ceilings over the pedestal interior and inside the statue
    P3.box({ x: 69.5, z: 13, y: 1.6, w: 19, h: .1, d: 16, color: '#8a8478' });
    P3.box({ x: 69.5, z: 34.5, y: 1.6, w: 19, h: .1, d: 15, color: '#6a4a2a' });
  },
  reset() { step = 1; },

  weapon: {},
  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0;
    if (kick > 0) {
      // pulling the cloth tight and knotting the rope, hand over hand
      const k = kick * 14 | 0; r('#c9a46a', 30 + ox, 10 + k, 3, 50); r('#c8372d', 34 + ox, 6 + k, 28, 6); r('#f3efe4', 34 + ox, 12 + k, 28, 4); r('#c8372d', 34 + ox, 16 + k, 28, 4); r('#3d9ad6', 34 + ox, 6 + k, 9, 14);
      r('#b07b52', 24 + ox, 20 + k, 14, 12); r('#b07b52', 56 + ox, 30 - k, 14, 12);
    }
    // a canvas bag over the shoulder, the folded flag showing at the top
    r('#6b5a3a', 56 + ox, 40 + oy, 26, 26); r('#5a4a2e', 56 + ox, 40 + oy, 26, 3); r('#4a3a24', 60 + ox, 30 + oy, 3, 12); r('#4a3a24', 76 + ox, 30 + oy, 3, 12);
    r('#c8372d', 60 + ox, 36 + oy, 18, 3); r('#f3efe4', 60 + ox, 39 + oy, 18, 2); r('#3d9ad6', 60 + ox, 36 + oy, 5, 5);
    r('#b07b52', 50 + ox, 54 + oy, 12, 10); r('#8a5a39', 50 + ox, 58 + oy, 12, 1);
  },
  hudRight: () => ({ label: { en: 'Step', es: 'Paso' }, value: `${step}/4` }),

  enemyTypes: {
    parkPolice: { watch: true, draw: guardTex({ shirt: '#2a3a5a', pants: '#1e2a40', cap: '#1e2a40', badge: true }) },
    ranger: { watch: true, draw: guardTex({ shirt: '#9aa48a', pants: '#3d5a3a', flatHat: '#8a6a44', badge: true }) }
  },
  start: { x: 3.5, z: 21.5, yaw: -Math.PI / 2, ammo: 0 },
  enemies: [
    [7, 17, 'parkPolice', null, [[7.5, 17.5], [11.5, 17.5], [11.5, 25.5], [7.5, 25.5]]],
    [16, 17, 'parkPolice', null, [[16.5, 17.5], [24.5, 17.5], [24.5, 25.5], [16.5, 25.5]]],
    [14, 9, 'ranger', null, [[14.5, 9.5], [26.5, 9.5]]],
    [62, 13, 'parkPolice', null, [[62.5, 13], [76.5, 13]]],
    [67, 9, 'ranger', null, [[67.5, 9.8], [75.5, 9.8]]],   // patrols the hall, clear of the stairs' mouth
    [62, 35, 'ranger', null, [[62.5, 35], [75.5, 35]]]
  ],
  pickups: [],

  npcs: [
    { id: 'organizador', x: 6.5, z: 22.6, name: { en: 'Organizer', es: 'Organizador' },
      draw: () => personTex({ shirt: '#3a4a3a', beret: '#5a2a6a', pants: '#2a2a2a' }),
      lines: [
        { en: 'Lolita Lebrón, Rafael Cancel Miranda, Irvin Flores, and Oscar Collazo have been in prison for more than twenty years. Andrés Figueroa Cordero was let out this year because he is dying of cancer.',
          es: 'Lolita Lebrón, Rafael Cancel Miranda, Irvin Flores y Oscar Collazo llevan más de veinte años presos. A Andrés Figueroa Cordero lo soltaron este año porque se está muriendo de cáncer.' },
        { en: 'We go up as visitors. No weapons, and no one gets hurt. When that flag is on her crown, the whole city will see it.',
          es: 'Subimos como visitantes. Sin armas, y nadie sale herido. Cuando esa bandera esté en su corona, la ciudad entera la va a ver.' },
        { en: 'Watch the Park Police. Keep moving with the crowd, and don\'t stand where they\'re looking. The banner goes on the balcony at the top of the pedestal.',
          es: 'Pendiente a la Policía de Parques. Muévete con la gente y no te pares donde están mirando. La pancarta va en el balcón de arriba del pedestal.' }
      ],
      card: {
        title: { en: 'The Nationalist prisoners', es: 'Los presos nacionalistas' },
        text: {
          en: 'Oscar Collazo was imprisoned after the 1950 attack at Blair House in Washington; Lolita Lebrón, Rafael Cancel Miranda, Irvin Flores, and Andrés Figueroa Cordero after the 1954 attack on the House of Representatives. By the 1970s they had spent more than two decades in prison, and a campaign for their release had grown in Puerto Rico, New York, and abroad. Figueroa Cordero, ill with cancer, was released in 1977. In 1979, President Carter commuted the sentences of the other four.',
          es: 'Oscar Collazo fue encarcelado después del ataque de 1950 en la Casa Blair, en Washington; Lolita Lebrón, Rafael Cancel Miranda, Irvin Flores y Andrés Figueroa Cordero, después del ataque de 1954 a la Cámara de Representantes. Para los años setenta llevaban más de dos décadas presos, y una campaña por su libertad había crecido en Puerto Rico, Nueva York y el extranjero. Figueroa Cordero, enfermo de cáncer, fue excarcelado en 1977. En 1979, el presidente Carter conmutó las sentencias de los otros cuatro.'
        },
        source: { en: 'Histories of the campaign to free the Nationalist prisoners; Zinn Education Project.', es: 'Historias de la campaña por la libertad de los presos nacionalistas; Zinn Education Project.' }
      } },
    { id: 'viejo', x: 11.5, z: 15.0, name: { en: 'Elder from El Barrio', es: 'Viejo de El Barrio' },
      draw: () => personTex({ shirt: '#e8dcc0', pants: '#5a4a3a', hair: '#d9d2c4', skin: '#9c6a45' }),
      lines: [
        { en: 'I came up on the plane in 1952. They told us New York had work for everybody.', es: 'Yo vine en avión en el 1952. Nos dijeron que en Nueva York había trabajo para todo el mundo.' },
        { en: 'We worked the factories, the hotels, the hospitals. We raised our children here. And still they look at us like strangers.', es: 'Trabajamos en las factorías, los hoteles, los hospitales. Criamos a nuestros hijos aquí. Y todavía nos miran como extraños.' },
        { en: 'You young people going up there today... go with God.', es: 'Ustedes los jóvenes que van a subir hoy... vayan con Dios.' }
      ],
      card: {
        title: { en: 'The Great Migration', es: 'La Gran Migración' },
        text: {
          en: 'After World War II, hundreds of thousands of Puerto Ricans moved to New York, pushed by poverty and by the changes of Operation Bootstrap, and drawn by factory work. It was one of the first great migrations made by air. By 1970 New York held the largest Puerto Rican community outside the island, and the diaspora had become a center of the struggles for civil rights and independence, from the Young Lords to the campaign to free the Nationalists.',
          es: 'Después de la Segunda Guerra Mundial, cientos de miles de puertorriqueños se mudaron a Nueva York, empujados por la pobreza y por los cambios de la Operación Manos a la Obra, y atraídos por el trabajo en las fábricas. Fue una de las primeras grandes migraciones por avión. Para 1970, Nueva York tenía la comunidad puertorriqueña más grande fuera de la isla, y la diáspora se había convertido en un centro de las luchas por los derechos civiles y la independencia, desde los Young Lords hasta la campaña por los presos nacionalistas.'
        },
        source: { en: 'Centro de Estudios Puertorriqueños, Hunter College; histories of the Great Migration.', es: 'Centro de Estudios Puertorriqueños, Hunter College; historias de la Gran Migración.' }
      } }
  ],

  objectives: [
    { type: 'reach', target: { x: 20.5, z: 24.4 }, r: 1.0,
      text: { en: 'Walk in with the visitors', es: 'Entra con los visitantes' },
      sub: { en: 'Through the fort to the pedestal door', es: 'Por el fuerte hasta la puerta del pedestal' },
      done: { en: 'Inside the pedestal. Find your way up to the balcony.', es: 'Dentro del pedestal. Busca cómo subir al balcón.' },
      onDone(api) { step = 2; api.teleport(69.5, 18.5, 0); } },
    { type: 'hold', target: { x: 69.5, z: 3.6 }, r: 1.4, seconds: 5, press: 14,
      text: { en: 'Hang the banner from the balcony', es: 'Cuelga la pancarta del balcón' },
      sub: c => c.progress > 0 ? { en: `Banner ${Math.round(c.progress * 100)}% unfurled`, es: `Pancarta desplegada: ${Math.round(c.progress * 100)}%` } : { en: 'At the top of the pedestal', es: 'Arriba del pedestal' },
      done: { en: 'The banner is up: free the Nationalists. Now the statue. Find the stairs.', es: 'La pancarta está arriba: libertad para los nacionalistas. Ahora la estatua. Busca las escaleras.' },
      onDone(api) {
        step = 3;
        // a moment to see it: the banner hanging from the pedestal balcony, from below
        api.showCard({
          title: { en: 'The banner is up', es: 'La pancarta está arriba' },
          sub: { en: 'The pedestal balcony · October 25, 1977', es: 'El balcón del pedestal · 25 de octubre de 1977' },
          text: { en: 'From the ferry dock, everyone can read it. The words here show the banner\'s demand, freedom for the Nationalist prisoners; they are the game\'s rendering, not a copy of the original.', es: 'Desde el muelle del ferry, todos la pueden leer. Las palabras aquí muestran lo que exigía la pancarta, la libertad de los presos nacionalistas; son la versión del juego, no una copia de la original.' },
          draw: (g, w, h) => {
            const R2 = (c, x, y, ww, hh) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
            for (let y = 0; y < h; y++) { const k = y / h; R2(`rgb(${Math.round(150 + k * 40)},${Math.round(160 + k * 36)},${Math.round(170 + k * 30)})`, 0, y, w, 1); }   // the gray October sky
            // the hem of the statue's robe and her feet, green copper, above the pedestal
            g.fillStyle = '#64a088'; g.beginPath(); g.moveTo(52, 0); g.lineTo(140, 0); g.lineTo(150, 22); g.lineTo(42, 22); g.closePath(); g.fill();
            for (let k = 0; k < 7; k++) { g.strokeStyle = k % 2 ? '#4a806c' : '#86bca2'; g.lineWidth = 2; g.beginPath(); g.moveTo(56 + k * 13, 0); g.lineTo(52 + k * 14, 22); g.stroke(); }
            // the granite pedestal, its courses of stone, the balcony with its railing
            R2('#b8b0a0', 20, 22, 152, 106); for (let y = 30; y < 128; y += 9) { R2('#a49c8c', 20, y, 152, 1); for (let x = 20 + ((y / 9) % 2) * 12; x < 172; x += 24) R2('#a49c8c', x, y - 8, 1, 8); }
            R2('#8a8478', 14, 32, 164, 5); R2('#d0c8b8', 14, 32, 164, 1);
            for (let x = 16; x < 178; x += 6) R2('#6a645a', x, 24, 2, 8); R2('#6a645a', 14, 23, 164, 2);
            // the banner, tied to the railing at both ends, hanging in a slight curve down the stone
            const bx = 30, bw = 132, top = 34;
            for (let x = 0; x < bw; x++) { const sag = Math.sin(x / bw * Math.PI) * 4, y0 = top + sag * .3, hh = 46 + sag; R2('#f3efe4', bx + x, y0, 1, hh); if (x % 22 === 11) R2('rgba(0,0,0,.08)', bx + x, y0, 2, hh); }
            R2('#3a2e22', bx - 1, top - 9, 2, 10); R2('#3a2e22', bx + bw - 1, top - 9, 2, 10);   // the ropes
            g.fillStyle = '#c8302a'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText('LIBERTAD PARA LOS', bx + bw / 2, top + 10); g.fillText('PRESOS NACIONALISTAS', bx + bw / 2, top + 21);
            g.fillStyle = '#1a2a4a'; g.font = 'bold 7px monospace'; g.fillText('FREE THE NATIONALIST PRISONERS', bx + bw / 2, top + 35);
            g.textAlign = 'left';
          }
        });
      } },
    { type: 'reach', target: { x: 62.6, z: 8.2 }, r: 1.4, ring: true, ringR: 1.3,
      how: { en: 'Go to the west end of the hall, where the sign says TO THE STATUE, and walk into the glowing circle at the foot of the stairs.', es: 'Ve al extremo oeste del salón, donde el letrero dice A LA ESTATUA, y entra al círculo que brilla al pie de las escaleras.' },
      text: { en: 'Find the stairs into the statue', es: 'Busca las escaleras hacia la estatua' }, sub: { en: 'West end of the hall, under the sign', es: 'Al oeste del salón, debajo del letrero' },
      done: { en: 'Inside the statue. Climb toward the crown.', es: 'Dentro de la estatua. Sube hacia la corona.' },
      onDone(api) { step = 4; api.teleport(62.5, 40, -Math.PI / 2); } },
    { type: 'hold', target: { x: 69.5, z: 25.7 }, r: 1.4, seconds: 6, press: 18,
      text: { en: 'Drape the flag across the crown', es: 'Cubre la corona con la bandera' },
      sub: c => c.progress > 0 ? { en: `Flag ${Math.round(c.progress * 100)}% out the windows`, es: `Bandera por las ventanas: ${Math.round(c.progress * 100)}%` } : { en: 'At the crown windows', es: 'En las ventanas de la corona' } }
  ],

  victory: {
    caption: { en: 'Liberty Island. October 25, 1977.', es: 'Isla de la Libertad. 25 de octubre de 1977.' },
    alt: { en: 'The head of the Statue of Liberty with the Puerto Rican flag draped across the crown, the New York skyline behind it', es: 'La cabeza de la Estatua de la Libertad con la bandera de Puerto Rico sobre la corona, el horizonte de Nueva York detrás' },
    title: 'LIBERTAD',
    text: {
      en: 'On October 25, 1977, about thirty Puerto Rican activists occupied the Statue of Liberty. They draped the Puerto Rican flag across its crown and hung a banner at the base demanding freedom for the Nationalist prisoners. They held the statue for more than eight hours, then surrendered peacefully and were arrested. The photograph of the flag on Liberty\'s crown went around the world. In 1979, President Carter commuted the sentences of Lolita Lebrón, Rafael Cancel Miranda, Irvin Flores, and Oscar Collazo.',
      es: 'El 25 de octubre de 1977, unos treinta activistas puertorriqueños ocuparon la Estatua de la Libertad. Cubrieron su corona con la bandera de Puerto Rico y colgaron una pancarta en la base exigiendo la libertad de los presos nacionalistas. Mantuvieron la estatua por más de ocho horas, luego se entregaron pacíficamente y fueron arrestados. La foto de la bandera en la corona de la Libertad le dio la vuelta al mundo. En 1979, el presidente Carter conmutó las sentencias de Lolita Lebrón, Rafael Cancel Miranda, Irvin Flores y Oscar Collazo.'
    },
    source: { en: 'Zinn Education Project; National Park Service; El Diario-La Prensa, October 1977.', es: 'Zinn Education Project; Servicio Nacional de Parques; El Diario-La Prensa, octubre de 1977.' },
    // after the 1977 photograph: the torch arm raised at left, the Puerto Rican flag hanging from the crown windows
    // over the brow, the Jersey City shore hazy behind. Shaded in planes: lit left, shadowed right.
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(1977);
      const lerp = (a, b, k) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.substr(1 + i, 2), 16) * (1 - k) + parseInt(b.substr(1 + i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
      const poly = (col, pts) => { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
      const HI = '#a8d4bc', LT = '#86bca2', MD = '#64a088', DK = '#4a806c', DP = '#30584a';
      // overcast sky, then the far shore in two layers of haze, then the water
      for (let y = 0; y < 58; y++) r(lerp('#8a98a4', '#c4cacc', y / 58), 0, y, W2, 1);
      for (let x = 0; x < W2; x += 3) { const h = 5 + ((x * 37) % 9); r('#9aa2a8', x, 58 - h, 3, h); }
      for (let x = 0; x < W2; x += 4) { const h = 3 + ((x * 53) % 7) + (x > 120 && x < 150 ? 6 : 0); r('#7c868e', x, 62 - h, 4, h + 4); if ((x * 7) % 11 < 3) r('#a4acb0', x + 1, 62 - h + 2, 1, 1); }
      r('#848c94', 140, 40, 3, 22); r('#848c94', 137, 38, 9, 4);   // a water tower on the shore
      r('#6c767e', 0, 64, W2, 2);
      for (let y = 66; y < H2; y++) r(lerp('#5e6e78', '#3c4a54', (y - 66) / 54), 0, y, W2, 1);
      for (let i = 0; i < 70; i++) { const y = 67 + U.rnd() * 52; r(U.rnd() < .5 ? '#7a8a94' : '#4a5862', U.rnd() * W2, y, 4 + U.rnd() * 10, 1); }
      g.save(); g.translate(0, 9);   // the statue sits a little lower, so the flame and the crown's rays fit in the frame
      // the statue in its true proportions: a tall oval face, a crown whose seven rays are about as long as the face,
      // the flag hanging once from the crown windows across the forehead, the thick raised arm with the torch at left
      const ell = (col, cx, cy, rx, ry) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); };
      const HX = 112, HY = 58;   // the center of the face
      // shoulders and robe, the folds falling in curves
      poly(MD, [36, 120, 52, 98, 84, 88, 112, 86, 142, 88, 172, 98, 192, 120]);
      for (let k2 = 0; k2 < 8; k2++) { const x0 = 58 + k2 * 16; g.strokeStyle = k2 % 2 ? DK : LT; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, 92); g.quadraticCurveTo(x0 + 8, 106, x0 - 3, 120); g.stroke(); g.strokeStyle = DP; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 3, 93); g.quadraticCurveTo(x0 + 11, 107, x0, 120); g.stroke(); }
      poly(DK, [118, 88, 142, 90, 148, 102, 122, 98]); poly(LT, [120, 89, 138, 91, 142, 98, 123, 95]);   // the drape over the shoulder
      poly('#d8dcd6', [160, 96, 182, 92, 186, 120, 162, 120]); r('#b0b4ae', 160, 96, 3, 24); r('#8a8e88', 182, 92, 2, 28);   // the tablet
      // the raised right arm: thick, from the shoulder up to the torch
      poly(DK, [70, 100, 88, 94, 64, 30, 50, 34]); poly(MD, [72, 99, 84, 95, 61, 32, 53, 35]); poly(LT, [74, 98, 79, 96, 58, 33, 55, 34]);
      poly(DK, [48, 36, 66, 32, 66, 22, 50, 24]); poly(MD, [50, 34, 63, 31, 63, 24, 51, 26]);   // the hand around the handle
      poly(DK, [52, 24, 62, 22, 60, 12, 54, 12]); poly(LT, [54, 23, 58, 22, 57, 12, 55, 12]);   // the torch handle
      r(DP, 44, 9, 28, 3); r(DK, 44, 8, 28, 1); for (let x = 45; x < 72; x += 3) r('#b8c8c0', x, 4, 1, 5); r('#b8c8c0', 44, 4, 28, 1);   // the balcony and its railing
      poly('#c8921e', [50, 8, 66, 8, 62, -4, 58, 0, 55, -6]); poly('#f0c84a', [53, 8, 63, 8, 60, -2, 57, 1, 56, -3]); r('#fff0a0', 56, 3, 3, 4);   // the flame
      // the neck
      poly(DK, [102, 74, 122, 74, 124, 90, 100, 90]); poly(MD, [104, 74, 114, 74, 114, 90, 103, 90]);
      // hair: soft waves framing the face, from the crown down to the jaw
      poly(DK, [92, 40, 132, 40, 136, 74, 128, 80, 96, 80, 88, 74]);
      for (let k2 = 0; k2 < 5; k2++) { g.strokeStyle = k2 % 2 ? DP : MD; g.lineWidth = 2; const y0 = 46 + k2 * 6;
        g.beginPath(); g.moveTo(94, y0); g.quadraticCurveTo(88, y0 + 3, 93, y0 + 6); g.stroke(); g.beginPath(); g.moveTo(130, y0); g.quadraticCurveTo(136, y0 + 3, 131, y0 + 6); g.stroke(); }
      // the face, a tall oval, lit from the left
      ell(MD, HX, HY + 4, 16, 21); ell(LT, HX - 4, HY + 3, 11, 19); ell(HI, HX - 5, HY - 6, 7, 6);
      r(DP, HX - 11, HY + 1, 8, 2); r(DP, HX + 3, HY + 1, 8, 2); r(DK, HX - 10, HY + 3, 6, 2); r(DK, HX + 4, HY + 3, 6, 2);   // deep-set eyes
      poly(DK, [HX - 1, HY + 2, HX + 2, HY + 2, HX + 4, HY + 13, HX - 2, HY + 13]); poly(LT, [HX - 2, HY + 2, HX, HY + 2, HX - 1, HY + 12, HX - 3, HY + 12]);   // the nose
      r(DP, HX - 6, HY + 17, 12, 1); r(DK, HX - 5, HY + 18, 10, 2); r(LT, HX - 4, HY + 20, 7, 1);   // the lips
      ell(DK, HX + 2, HY + 24, 8, 2);   // the chin's shadow
      // the crown: seven rays, each about as long as the face, fanning evenly from the band
      for (let k2 = -3; k2 <= 3; k2++) {
        const a = k2 * .42, bx = HX + Math.sin(a) * 17, by = 36 - Math.cos(a) * 4, tx = HX + Math.sin(a) * 58, ty = 36 - Math.cos(a) * 40;
        const nx = Math.cos(a) * 3.6, ny = Math.sin(a) * 3.6;
        poly(DK, [bx, by, bx + nx, by + ny, tx, ty]); poly(LT, [bx, by, bx - nx, by - ny, tx, ty]);
      }
      // the crown band with its row of windows
      g.fillStyle = DK; g.beginPath(); g.moveTo(91, 42); g.quadraticCurveTo(HX, 30, 133, 42); g.lineTo(133, 34); g.quadraticCurveTo(HX, 23, 91, 34); g.closePath(); g.fill();
      for (let k2 = 0; k2 < 8; k2++) { const x = 95 + k2 * 4.8, y = 36 - Math.sin((k2 + .5) / 8 * Math.PI) * 4; r('#20302a', x, y, 3, 4); r('#4a6a5c', x, y, 3, 1); }
      // the flag, hanging once from the crown windows across the forehead, its folds and sag
      g.imageSmoothingEnabled = false;
      const f = U.flagCanvas();
      for (let sx = 0; sx < 40; sx++) {
        const t = sx / 39, sag = Math.sin(t * Math.PI) * 3, y0 = 38 - Math.sin(t * Math.PI) * 4 + sag * .4, hgt = 12 + sag;
        g.drawImage(f, sx * .75, 0, 1, 20, 92 + sx * 1.0, y0, 1.6, hgt);
        if (sx % 8 === 4) r('rgba(0,0,0,.18)', 92 + sx * 1.0, y0, 1, hgt);   // folds in the cloth
      }
      g.restore();
    }
  },
  defeat: {
    title: { en: 'STOPPED', es: 'DETENIDO' },
    text: { en: 'You were stopped before the flag went up. Try again.', es: 'Te detuvieron antes de que la bandera subiera. Inténtalo otra vez.' }
  },
  caught: {
    title: { en: 'DETAINED', es: 'DETENIDO' },
    text: { en: 'The Park Police noticed you before the flag went up. Take a breath, keep moving with the crowd, and try again.', es: 'La Policía de Parques te notó antes de que subiera la bandera. Respira, muévete con la gente e inténtalo otra vez.' }
  }
};
});
