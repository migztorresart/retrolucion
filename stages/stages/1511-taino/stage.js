/* Chapter 1: Guaynía, 1511. The Taíno rebellion led by Agüeybaná II.
   The player starts in a yucayeque (village), joins the caciques at the batey, crosses the river,
   and attacks the Spanish settlement of Villa de Sotomayor. Layout is imagined, not a real map.
   Placeholder art is drawn in code below; any texture function can be swapped for your own images. */
Retro.stage('1511-taino', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };

/* ---------- buildings ----------
   Bohíos were round, with cane walls and a tall conical roof of thatch; the cacique's caney was
   rectangular, with a pitched roof. Early Spanish buildings in the colony were built the same local
   way, of wood and thatch, which is how a villa could burn. */
const BOHIOS = [[3, 3], [15, 4], [2, 8], [16, 9], [2, 23], [7, 23], [12, 25], [16, 21]];
const VILLA = [[28, 11, 30, 13], [33, 11, 35, 12], [28, 18, 29, 20], [33, 17, 35, 20]];
let villaRoofs = [];
// the stone slabs lining the batey, as at Caguana: [x, y, runs along z?]
const STONES = [...[12, 14, 16, 18].flatMap(y => [[5, y, true], [15, y, true]]), ...[7, 9, 11, 13].flatMap(x => [[x, 11, false], [x, 20, false]])];

/* ---------- wall art ---------- */
// bohío walls: wide, irregular vertical slabs of palm board, weathered gray-brown, lashed at two heights
function caneTex() {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g);
  for (let x = 0; x < 32;) {
    const w = 3 + (rnd() * 4 | 0), amt = (rnd() - .5) * .2, B = '#9c907c';
    r(shade(B, amt), x, 0, w, 32); r(shade(B, amt + .1), x, 0, 1, 32); r(shade(B, amt - .25), x + w - 1, 0, 1, 32);
    for (let k = 0; k < 3; k++) r(shade(B, amt - .12), x + 1 + (rnd() * (w - 2) | 0), rnd() * 28, 1, 4 + rnd() * 6);
    x += w;
  }
  r('#3e3326', 0, 9, 32, 1); r('#5a4a38', 0, 10, 32, 1); r('#3e3326', 0, 22, 32, 1); r('#5a4a38', 0, 23, 32, 1);
  return tex(c);
}
// thick palm thatch, gray-gold and shaggy, with layered rows of strands
function thatchTex(burnt) {
  const c = cv(32, 32), g = c.getContext('2d'), r = R(g), base = burnt ? '#2b2420' : '#a8986e';
  r(base, 0, 0, 32, 32);
  for (let x = 0; x < 32; x++) for (let k = 0; k < 4; k++) r(shade(base, (rnd() - .5) * .45), x, rnd() * 32, 1, 3 + rnd() * 9);
  for (let y = 7; y < 32; y += 8) for (let x = 0; x < 32; x++) if (rnd() < .6) r(shade(base, -.22), x, y + (rnd() * 2 | 0), 1, 1);
  if (burnt) for (let i = 0; i < 10; i++) r('#ff7a1c', rnd() * 32, rnd() * 32, 2, 1);
  return tex(c);
}
// the ragged lower edge of the thatch: strands hanging unevenly, open sky between them
function eaveTex() {
  const c = cv(32, 16), g = c.getContext('2d'), r = R(g);
  for (let x = 0; x < 32; x++) { const len = 6 + rnd() * 10; r(shade('#a8986e', (rnd() - .5) * .4), x, 0, 1, len); }
  return tex(c);
}
// a royal palm, native to the island
function palmTex() {
  const c = cv(32, 64), g = c.getContext('2d'), r = R(g);
  for (let y = 14; y < 64; y++) r(y < 22 ? '#6a8a4a' : '#b8b2a4', 15 - (y > 50 ? 1 : 0), y, y > 50 ? 4 : 3, 1);
  g.strokeStyle = '#3d6a3a'; g.lineWidth = 2;
  [[-14, 6], [-12, -2], [-6, -8], [0, -10], [6, -8], [12, -2], [14, 6], [-9, 10], [9, 10]].forEach(([dx, dy]) => {
    g.beginPath(); g.moveTo(16, 14); g.quadraticCurveTo(16 + dx * .5, 14 + dy - 4, 16 + dx, 14 + dy + 6); g.stroke();
  });
  return tex(c);
}
function forestTex(trunks) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#1f3f26', 0, 0, 64, 64);
  if (trunks) { for (let i = 0; i < 4; i++) { const x = 4 + i * 16 + rnd() * 6; r('#4a3424', x, 0, 4, 64); r('#5e4430', x, 0, 1, 64); } }
  const greens = ['#2f5d3a', '#3d7444', '#4f8a4a', '#1d3d26', '#5e9a52', '#6aa85a'];
  for (let i = 0; i < (trunks ? 60 : 95); i++) {
    g.fillStyle = greens[rnd() * greens.length | 0];
    g.beginPath(); g.arc(rnd() * 64, trunks ? rnd() * 34 : rnd() * 64, 2 + rnd() * 6, 0, 7); g.fill();
  }
  if (trunks) speckle(g, 64, 20, '#3d7444', 60, .3, 0, 44);
  return tex(c);
}
function caneyTex(door) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  r('#6b4a2a', 0, 0, 64, 4);
  for (let x = 0; x < 64; x += 3) { r('#957444', x, 4, 2, 60); r('#ad8a52', x, 4, 1, 60); }
  // carved posts with cemí faces
  [6, 54].forEach(x => {
    r('#5a3d24', x, 4, 5, 60);
    r('#3a2716', x + 1, 30, 1, 1); r('#3a2716', x + 3, 30, 1, 1); r('#3a2716', x + 1, 34, 3, 1);
  });
  if (door) { r('#1c140c', 22, 30, 20, 34); r('#c8372d', 22, 28, 20, 2); }
  return tex(c);
}
/* Petroglyphs, redrawn for pixel size from traditional Taíno symbols of Puerto Rico:
   0 Atabey: crowned figure with round ear spools, a ring on the chest, knees raised wide
   1 the coquí: a single spine, two dot eyes, arms and legs bent out with three-toed hands and feet
   2 the Sol de Jayuya: a divided face (eyes above, ringed mouth below) inside six ringed petals
   3 the spiral with a tail, read as water or a snail
   4 the frog of Río Blanco: a zigzag body with forked limbs
   5 the heart-shaped face from the central plaza at Caguana, with hanging ear ornaments
   Drawn in a 64-pixel space; scale it to draw smaller (the victory still uses it too). */
function glyph(g, kind, col, lw) {
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  const C = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
  const D = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const L = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const E = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.stroke(); };
  const A = (x, y, r, a0, a1) => { g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); };
  const fork = (x, y, ang) => [-.6, 0, .6].forEach(d => L([[x, y], [x + Math.cos(ang + d) * 4, y + Math.sin(ang + d) * 4]]));
  if (kind === 0) {
    A(32, 23, 14, Math.PI, 0); A(32, 23, 10.5, Math.PI, 0); L([[18, 23], [18, 29]]); L([[46, 23], [46, 29]]);
    C(32, 22, 6.5); L([[28.5, 21], [30.5, 21]]); L([[33.5, 21], [35.5, 21]]); E(32, 25, 2.2, 1);
    C(14, 31, 3.5); D(14, 31, 1); C(50, 31, 3.5); D(50, 31, 1);
    L([[26, 29], [23, 43]]); L([[38, 29], [41, 43]]); C(32, 36, 3.5); D(32, 36, 1);
    E(18, 47, 6.5, 6); E(46, 47, 6.5, 6);
    L([[23, 43], [26, 49]]); L([[41, 43], [38, 49]]);
    L([[14, 53], [12, 58], [24, 58]]); L([[50, 53], [52, 58], [40, 58]]);
    [14, 18, 22].forEach(x => L([[x, 58], [x - 1, 60]])); [42, 46, 50].forEach(x => L([[x, 58], [x + 1, 60]]));
  } else if (kind === 1) {
    g.lineWidth = lw * 1.6;
    L([[32, 10], [32, 46]]); D(25, 12, 2.4); D(39, 12, 2.4);
    L([[32, 24], [23, 26], [17, 20], [16, 13]]); L([[32, 24], [41, 26], [47, 20], [48, 13]]);
    g.lineWidth = lw; fork(16, 13, -Math.PI / 2 - .2); fork(48, 13, -Math.PI / 2 + .2);
    g.lineWidth = lw * 1.6;
    L([[32, 40], [23, 38], [18, 46], [18, 55]]); L([[32, 40], [41, 38], [46, 46], [46, 55]]);
    g.lineWidth = lw; fork(18, 55, Math.PI / 2); fork(46, 55, Math.PI / 2);
  } else if (kind === 2) {
    for (let k = 0; k < 6; k++) { const an = -Math.PI / 2 + k * Math.PI / 3, x = 32 + Math.cos(an) * 18, y = 33 + Math.sin(an) * 18; C(x, y, 5.5); C(x, y, 1.8); }
    C(32, 33, 11.5); L([[21, 33], [43, 33]]);
    E(27.5, 28.5, 2, 3, -.4); E(36.5, 28.5, 2, 3, .4);
    E(32, 38.5, 5, 2.8); E(32, 38.5, 2.2, 1.1);
  } else if (kind === 3) {
    g.lineWidth = lw * 1.3; g.beginPath();
    let px = 0, py = 0;
    for (let t = 0; t < 3 * 6.28; t += .12) { const r = .8 + t * .72; px = 27 + Math.cos(t) * r; py = 36 + Math.sin(t) * r; g.lineTo(px, py); }
    g.quadraticCurveTo(px + 10, py + 2, 49, 30); g.quadraticCurveTo(50, 24, 46, 26); g.stroke();
  } else if (kind === 4) {
    g.save(); g.translate(0, 3); g.scale(1, .95);
    L([[29, 55], [36, 10]]); L([[36, 10], [33, 5]]); L([[36, 10], [40, 6]]);
    L([[34, 25], [24, 21], [19, 29]]); fork(19, 29, Math.PI * .85);
    L([[35, 19], [45, 23], [48, 14]]); fork(48, 14, -Math.PI * .4);
    L([[31, 44], [21, 41], [17, 51]]); fork(17, 51, Math.PI * .7);
    L([[30, 50], [40, 47], [44, 56]]); fork(44, 56, Math.PI * .3);
    g.restore();
  } else {
    g.beginPath(); g.moveTo(32, 24); g.quadraticCurveTo(26, 14, 19, 21); g.lineTo(18, 30); g.lineTo(32, 52);
    g.lineTo(46, 30); g.lineTo(45, 21); g.quadraticCurveTo(38, 14, 32, 24); g.stroke();
    L([[23, 29], [29, 31]]); L([[35, 31], [41, 29]]); L([[24, 32], [28, 33]]); L([[36, 33], [40, 32]]);
    E(32, 42, 5, 2.5); L([[27.5, 42], [36.5, 42]]);
    L([[18, 27], [12, 25]]); C(10, 22, 2.2); L([[11, 27], [11, 33]]); D(11, 35, 2.2);
    L([[46, 30], [49, 36]]); C(50, 39, 2.5);
  }
}
function stoneTex(kind) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  // a standing stone; the sky shows through around its rounded top
  r('#8d8a80', 6, 4, 52, 60); r('#8d8a80', 2, 12, 60, 52);
  speckle(g, 56, 56, '#8d8a80', 500, .25, 4, 8);
  r('#6f6c63', 2, 60, 60, 4);
  // carved look: a light edge offset under the dark groove
  g.save(); g.translate(1, 1); glyph(g, kind, '#a9a59a', 2); g.restore();
  glyph(g, kind, '#4c4a43', 2);
  return tex(c);
}
function palisadeTex() {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  for (let x = 0; x < 64; x += 8) {
    const col = shade('#6b4a2e', (rnd() - .5) * .15);
    r(col, x, 6, 7, 58); r(shade('#6b4a2e', .12), x + 1, 6, 1, 58); r(shade('#6b4a2e', -.25), x + 6, 6, 1, 58);
    for (let k = 0; k < 6; k++) r(col, x + k / 2 + .5, 6 - k, 7 - k, 1); // pointed tops, sky shows between
  }
  r('#4a3220', 0, 20, 64, 2); r('#4a3220', 0, 48, 64, 2);
  return tex(c);
}
function villaTex(v, burnt) {
  const c = cv(64, 64), g = c.getContext('2d'), r = R(g);
  if (burnt) {
    r('#2b2420', 0, 0, 64, 64); speckle(g, 64, 64, '#2b2420', 700, .18);
    for (let x = 4; x < 64; x += 20) r('#140e0b', x, 0, 4, 64);
    g.fillStyle = '#ff7a1c';
    for (let i = 0; i < 16; i++) { const x = rnd() * 64 | 0, y = rnd() * 64 | 0; g.fillRect(x, y, 1, 3 + rnd() * 6 | 0); g.fillRect(x, y, 3, 1); }
    r('rgba(255,140,40,.55)', 12, 40, 14, 6); r('rgba(255,140,40,.55)', 40, 36, 12, 8);
    return tex(c);
  }
  // early Spanish building: a timber frame with walls of vertical boards, built with local methods
  r('#8a6a44', 0, 0, 64, 64);
  for (let x = 0; x < 64; x += 5) { r(shade('#8a6a44', (rnd() - .5) * .2), x, 0, 4, 64); r('#5a4228', x + 4, 0, 1, 64); }
  r('#4a3220', 0, 0, 64, 4); r('#4a3220', 0, 58, 64, 6);
  [0, 30, 60].forEach(x => r('#4a3220', x, 0, 4, 64));
  if (v === 0) { [10, 40].forEach(x => { r('#2a1d14', x, 20, 14, 16); r('#5a3d24', x + 1, 21, 6, 14); r('#5a3d24', x + 7, 21, 6, 14); }); }
  else { r('#2a1d14', 20, 20, 24, 38); r('#5a3d24', 22, 22, 9, 36); r('#5a3d24', 33, 22, 9, 36); r('#c9b27a', 31, 10, 2, 7); r('#c9b27a', 29, 12, 6, 2); }
  return tex(c);
}

/* ---------- people ---------- */
function conquistadorTex(sleeve, frame) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g);
  const steel = '#b9bec4', steelD = '#7d848c', hi = '#e6e9ec', skin = '#c9926a', beard = '#3a2a1c', hose = '#4a3a2c', boot = '#2a1d14';
  if (frame === 'down') {
    r('rgba(0,0,0,.3)', 2, 45, 28, 3);
    r(hose, 18, 41, 12, 4); r(sleeve, 16, 40, 4, 5); r(steel, 8, 38, 9, 7); r(skin, 4, 40, 5, 4); r(steel, 1, 37, 8, 4);
    r('#5a3a22', 9, 46, 16, 1);
    return tex(c);
  }
  r('rgba(0,0,0,.35)', 8, 45, 16, 3);
  r(hose, 11, 31, 4, 10); r(hose, 17, 31, 4, 10); r(boot, 10, 40, 5, 6); r(boot, 17, 40, 5, 6);
  r(sleeve, 9, 27, 14, 5); [11, 15, 19].forEach(x => r(shade(sleeve, -.25), x, 27, 1, 5));
  r(steel, 9, 15, 14, 13); r(steelD, 15, 15, 2, 13); r(hi, 10, 16, 3, 6);
  r(sleeve, 6, 16, 3, 10); r(sleeve, 23, 16, 3, 10); r(skin, 7, 25, 3, 2); r(skin, 22, 25, 3, 2);
  for (let i = 0; i < 11; i++) r('#5a3a22', 6 + i * 2, 26 - i * .8, 2, 2);
  r('#2b2b2b', 24, 17, 4, 2);
  r(skin, 12, 8, 8, 8); r(beard, 12, 13, 8, 4); r('#1a1a1a', 13, 10, 2, 1); r('#1a1a1a', 17, 10, 2, 1);
  r(steel, 8, 7, 16, 2); r(steel, 11, 2, 10, 5); r(steelD, 15, 0, 2, 3); r(hi, 12, 3, 3, 2);
  if (frame === 'shoot') { r('rgba(220,220,220,.85)', 20, 5, 10, 6); r('rgba(220,220,220,.7)', 24, 2, 7, 4); r('#ffe27a', 25, 12, 7, 7); r('#fff6c8', 27, 14, 3, 3); }
  if (frame === 'hurt') { g.globalCompositeOperation = 'source-atop'; r('rgba(255,255,255,.55)', 0, 0, 32, 48); }
  return tex(c);
}

/* ---------- people of the yucayeque (NPCs) ---------- */
function personTex(p) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g), skin = '#a8714a', skinD = '#8a5a39', hair = '#16120e';
  r('rgba(0,0,0,.35)', 8, 45, 16, 3);
  r(skin, 11, 30, 4, 15); r(skin, 17, 30, 4, 15); r(skinD, 14, 30, 1, 15);
  r(skin, 10, 15, 12, 15); r(skinD, 18, 15, 4, 15);
  r(skin, 7, 16, 3, 12); r(skin, 22, 16, 3, 12);
  if (p.nagua) { r('#efe6cf', 9, 27, 14, 7); r('#d9cfb4', 9, 32, 14, 2); }
  else { r(p.cloth || '#efe6cf', 11, 27, 10, 5); r(p.cloth ? shade(p.cloth, -.2) : '#d9cfb4', 14, 30, 4, 6); }
  if (p.paint) { r(p.paint, 10, 18, 12, 2); r(p.paint, 10, 22, 12, 1); r(p.paint, 7, 20, 3, 1); r(p.paint, 22, 20, 3, 1); }
  r(skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  r(hair, 11, 3, 10, 4); r(hair, 11, 3, 2, p.longHair ? 16 : 7); r(hair, 19, 3, 2, p.longHair ? 16 : 7);
  if (p.band) r(p.band, 11, 5, 10, 2);
  if (p.necklace) { r('#e3b23c', 13, 16, 6, 1); r(p.necklace, 15, 17, 3, 3); }
  if (p.maraca) { r('#6b4a2e', 25, 18, 1, 6); g.fillStyle = '#c9a45c'; g.beginPath(); g.arc(25.5, 16, 3, 0, 7); g.fill(); }
  if (p.basket) { r('#b8924c', 2, 22, 8, 6); r('#8a6a3e', 2, 24, 8, 1); }
  if (p.spear) { r('#6b4a2e', 25, 2, 1, 42); r('#4c4a43', 24, 0, 3, 4); }
  return tex(c);
}

/* ---------- landscape sprites ---------- */
function ceibaTex() {
  const c = cv(48, 64), g = c.getContext('2d'), r = R(g);
  r('#8a8478', 20, 26, 8, 38); r('#6f6a60', 17, 54, 4, 10); r('#6f6a60', 27, 54, 4, 10); r('#a39d90', 21, 26, 2, 38);
  const cols = ['#2f5d3a', '#3d7444', '#4f8a4a', '#5e9a52'];
  for (let i = 0; i < 120; i++) { g.fillStyle = cols[rnd() * 4 | 0]; g.beginPath(); g.arc(24 + (rnd() - .5) * 46, 14 + (rnd() - .5) * 16, 2 + rnd() * 3, 0, 7); g.fill(); }
  return tex(c);
}
function yucaTex() {
  const c = cv(16, 20), g = c.getContext('2d'), r = R(g);
  r('#6b4a2e', 7, 8, 2, 12);
  [[-1, -1], [1, -1], [-1, .3], [1, .3], [0, -1.4]].forEach(([dx, dy]) => { for (let i = 0; i < 6; i++) r(i % 2 ? '#4f8a4a' : '#3d7444', 7 + dx * i, 8 + dy * i, 2, 1); });
  return tex(c);
}

/* ---------- the stage ---------- */
return {
  seed: 1511,
  stageLabel: 'Guaynía<br>1511',
  briefing: {
    en: 'Join Agüeybaná II and the caciques at the batey. Then cross the river and take the Spanish Villa de Sotomayor, burn it, and hold the west gate against soldiers from Caparra. Throw darts at range and use the macana up close. Talk to the people of the yucayeque to learn what is happening.',
    es: 'Reúnete con Agüeybaná II y los caciques en el batey. Luego cruza el río, toma la Villa de Sotomayor, quémala y defiende la puerta oeste contra los soldados de Caparra. Lanza dardos de lejos y usa la macana de cerca. Habla con la gente del yucayeque para saber lo que está pasando.'
  },

  /* People to talk to. They are composite characters based on real roles of the time, not named
     historical figures, and they only tell what the historical record supports. Each unlocks a fact card. */
  npcs: [
    { id: 'conuco', x: 8.5, z: 27.6,
      name: { en: 'Woman of the conuco', es: 'Mujer del conuco' },
      draw: () => personTex({ nagua: true, longHair: true, basket: true, necklace: '#efe6cf' }),
      lines: [
        { en: 'We grow yuca in these mounds. Grated, squeezed, and baked on the burén, it becomes casabe, a bread that keeps for months.',
          es: 'Sembramos la yuca en estos montones. Rallada, exprimida y cocida en el burén, se convierte en casabe, un pan que dura meses.' },
        { en: 'But the Spanish have divided us among their settlers. They call it the encomienda. Our people are sent to the rivers to dig and wash for gold.',
          es: 'Pero los españoles nos repartieron entre sus colonos. Lo llaman encomienda. Mandan a nuestra gente a los ríos a sacar y lavar oro.' },
        { en: 'Many have died from the work, the hunger, and sicknesses we never knew. That is why the caciques have chosen war.',
          es: 'Muchos han muerto por el trabajo, el hambre y enfermedades que nunca conocimos. Por eso los caciques han escogido la guerra.' },
        { en: 'If you are hurt, eat casabe. You will find it around the village.',
          es: 'Si estás herido, come casabe. Lo encontrarás por el poblado.' }
      ],
      card: {
        title: { en: 'Yuca, casabe, and the encomienda', es: 'La yuca, el casabe y la encomienda' },
        text: {
          en: 'Taíno farmers grew yuca in mounds, in fields called conucos, and made it into casabe, a flatbread baked on a clay griddle called a burén. From 1509 the Spanish encomienda assigned Taíno people to settlers as forced laborers, many of them panning rivers for gold. Overwork, violence, and new diseases devastated the population and drove the rebellion of 1511.',
          es: 'Los agricultores taínos sembraban yuca en montones, en campos llamados conucos, y la convertían en casabe, un pan plano cocido sobre un burén de barro. Desde 1509, la encomienda española asignó a los taínos a colonos como mano de obra forzada, muchos de ellos lavando oro en los ríos. El exceso de trabajo, la violencia y las enfermedades nuevas devastaron a la población y provocaron la rebelión de 1511.'
        },
        source: { en: 'Spanish colonial records of the encomienda in Puerto Rico; historians of the early colony.',
                  es: 'Registros coloniales españoles sobre la encomienda en Puerto Rico; historiadores de la colonia temprana.' }
      } },
    { id: 'behique', x: 10.5, z: 8.7,
      name: { en: 'Behique', es: 'Behique' },
      draw: () => personTex({ paint: '#b5281c', band: '#efe6cf', necklace: '#8d8a80', maraca: true }),
      lines: [
        { en: 'I am the behique, healer of this yucayeque. The cemíes hold the spirits of our ancestors and of the forces of the world. We keep them in the caney and honor them with the areíto.',
          es: 'Soy el behique, curandero de este yucayeque. Los cemíes guardan los espíritus de nuestros antepasados y de las fuerzas del mundo. Los cuidamos en el caney y los honramos con el areíto.' },
        { en: 'Atabey is mother of the waters and of birth. Her son Yúcahu gives us the yuca. Atabey\'s figure is carved on the stones of the batey, with the sun and the coquí.',
          es: 'Atabey es madre de las aguas y de los nacimientos. Su hijo Yúcahu nos da la yuca. La figura de Atabey está tallada en las piedras del batey, junto al sol y al coquí.' },
        { en: 'Agüeybaná waits for you at the batey. Go.',
          es: 'Agüeybaná te espera en el batey. Ve.' }
      ],
      card: {
        title: { en: 'Cemíes and the batey', es: 'Los cemíes y el batey' },
        text: {
          en: 'Cemíes were sacred objects of stone, wood, or cotton, believed to hold the spirits of ancestors and natural forces. Atabey, mother of waters and fertility, and Yúcahu, lord of yuca and the sea, were central deities. Ceremonial plazas called bateyes, lined with carved stones as at Caguana in Utuado, hosted ball games, areítos, and councils.',
          es: 'Los cemíes eran objetos sagrados de piedra, madera o algodón que, según la creencia, guardaban los espíritus de los antepasados y de las fuerzas naturales. Atabey, madre de las aguas y la fertilidad, y Yúcahu, señor de la yuca y del mar, eran deidades centrales. Las plazas ceremoniales llamadas bateyes, bordeadas de piedras talladas como en Caguana, Utuado, acogían juegos de pelota, areítos y consejos.'
        },
        source: { en: 'Ramón Pané, account of Taíno beliefs (c. 1498); archaeology at Caguana, Utuado.',
                  es: 'Ramón Pané, relación sobre las creencias taínas (c. 1498); arqueología en Caguana, Utuado.' }
      } },
    { id: 'mensajero', x: 18.5, z: 13.5,
      name: { en: 'Messenger', es: 'Mensajero' },
      draw: () => personTex({ band: '#c8372d', cloth: '#c9a45c', spear: true }),
      lines: [
        { en: 'The elders tell of the Guaorabo River, in the west. Urayoán\'s men carried a Spaniard named Salcedo across it and held him under the water.',
          es: 'Los ancianos cuentan lo del río Guaorabo, en el oeste. Los hombres de Urayoán cargaron a un español llamado Salcedo para cruzarlo y lo hundieron en el agua.' },
        { en: 'They watched over his body for days, and he never rose. So the Spanish are not gods. They die like anyone.',
          es: 'Vigilaron su cuerpo por días y nunca se levantó. Así que los españoles no son dioses. Mueren como cualquiera.' },
        { en: 'Cross the river at the shallow stones, here or farther north and south. The villa is past the trees, behind its stockade.',
          es: 'Cruza el río por las piedras llanas, aquí o más al norte y al sur. La villa está pasando los árboles, detrás de su empalizada.' }
      ],
      card: {
        title: { en: 'The test at the Guaorabo', es: 'La prueba del Guaorabo' },
        text: {
          en: 'Spanish chroniclers wrote that Taíno men under the cacique Urayoán drowned the Spaniard Diego Salcedo in the Guaorabo River, today\'s Río Grande de Añasco, to learn whether the Spanish could die. Historians debate how literally to take the story, but it is remembered as a spark of the 1511 rebellion.',
          es: 'Según los cronistas españoles, hombres del cacique Urayoán ahogaron al español Diego Salcedo en el río Guaorabo, hoy el Río Grande de Añasco, para saber si los españoles podían morir. Los historiadores discuten cuán literal es el relato, pero se recuerda como una chispa de la rebelión de 1511.'
        },
        source: { en: 'Gonzalo Fernández de Oviedo, Historia general y natural de las Indias (1535).',
                  es: 'Gonzalo Fernández de Oviedo, Historia general y natural de las Indias (1535).' }
      } }
  ],
  music: { intro: 'fotuto', play: 'areito', win: 'cemi', lose: 'llanto' },
  sky: { top: '#5f8fb8', horizon: '#f0c987', ridges: [['#87a08a', 114, 20, 2], ['#5f8466', 124, 11, 4], ['#3f6a47', 132, 4, 8]] },
  fog: { color: '#dcc999', near: 5, far: 22 },

  intro: {
    name: 'AGÜEYBANÁ II',
    lines: [
      { en: 'Cacique of Guaynía, in the south of Borikén.', es: 'Cacique de Guaynía, en el sur de Borikén.' },
      { en: 'In 1511 he united the caciques in the first great uprising against Spanish rule.', es: 'En 1511 unió a los caciques en el primer gran levantamiento contra el dominio español.' },
      { en: 'No portrait from his lifetime survives. Shown here: a statue of him.', es: 'No se conserva ningún retrato de su época. Aquí se muestra una estatua suya.' }
    ],
    alt: 'Digitized photo of a bronze statue of Agüeybaná II, one arm raised, against the sky',
    portrait: window.TAINO_PORTRAIT,
    // fallback if the photo is missing: an imagined portrait drawn as light values (0 dark, 1 light)
    lum(x, y, w, h) {
      const cx = w / 2;
      let v = .78 - y / h * .2;
      const spiral = Math.hypot(x - 24, y - 26), ang = Math.atan2(y - 26, x - 24);
      if (spiral < 18 && Math.abs(((spiral - ang * 2.2) % 6 + 6) % 6 - 3) < .9) v = .62;
      const sh = ((x - cx) / 52) ** 2 + ((y - 128) / 50) ** 2;
      if (sh < 1) v = .36 + (cx - x) / 260;
      if (Math.abs(x - cx) < 9 && y > 64 && y < 84) v = .44 + (cx - x) / 110;
      const hair = ((x - cx) / 25) ** 2 + ((y - 50) / 30) ** 2 < 1 || (Math.abs(x - cx) < 24 && Math.abs(x - cx) > 14 && y > 46 && y < 72);
      if (hair) v = .1;
      const hd = ((x - cx) / 18) ** 2 + ((y - 54) / 21) ** 2;
      if (hd < 1 && y > 37) v = .55 + (cx - 4 - x) / 75 - hd * .1;
      if (Math.abs(x - cx) < 21 && y > 36 && y < 41 && (hair || hd < 1)) v = .86;   // cotton band
      if (hd < 1 && Math.abs(Math.abs(x - cx) - 6) < 2 && y > 49 && y < 52) v = .12;  // eyes
      if (hd < 1 && Math.abs(x - cx) < 5 && y > 65 && y < 67) v = .3;
      const cord = Math.abs(Math.abs(x - cx) - (y - 80) * .45) < 1 && y > 80 && y < 96;
      if (cord) v = .8;
      const disc = Math.hypot(x - cx, y - 101);
      if (disc < 8) v = .96 - disc * .02;                                         // guanín pendant
      if (disc < 8 && disc > 6.5) v = .7;
      return v;
    }
  },

  // Legend: M forest edge, T trees, B bohío, K caney, X carved stone, W stockade, V Spanish building,
  // , batey, . path, c conuco (yuca field), w river (see across, can't cross), f ford, v villa ground, g grass.
  map: {
    W: 40, H: 34, solid: 'MTBKXWV', block: 'w', hidden: 'BX',
    heights: { M: 2.2, T: 1.9, K: .95, X: .75, W: 1.3, V: 1.0 },
    layout(G) {
      G.rect(20, 1, 21, 32, 'w'); G.rect(20, 4, 21, 5, 'f'); G.rect(20, 15, 21, 16, 'f'); G.rect(20, 27, 21, 28, 'f');
      G.rect(3, 27, 11, 31, 'c');
      G.rect(4, 21, 4, 26, '.'); G.rect(4, 21, 10, 21, '.'); G.rect(16, 15, 19, 16, '.'); G.rect(22, 15, 25, 16, '.');
      G.rect(6, 12, 14, 19, ',');
      STONES.forEach(([x, y]) => G.rect(x, y, x, y, 'X'));
      G.rect(8, 5, 12, 7, 'K');
      BOHIOS.forEach(([x, y]) => G.rect(x, y, x + 1, y + 1, 'B'));
      [[2, 15], [3, 16], [2, 12], [2, 13], [17, 13], [18, 18], [13, 29], [16, 29], [17, 30], [9, 2],
       [23, 11], [24, 11], [23, 20], [24, 21], [23, 3], [24, 4], [30, 4], [33, 5], [36, 3], [25, 27], [29, 26], [34, 28], [37, 25], [27, 31], [32, 30]]
        .forEach(([x, y]) => G.rect(x, y, x, y, 'T'));
      G.rect(26, 9, 37, 22, 'W'); G.rect(27, 10, 36, 21, 'v'); G.rect(26, 15, 26, 16, 'v'); G.rect(31, 22, 32, 22, 'v');
      VILLA.forEach(r => G.rect(r[0], r[1], r[2], r[3], 'V'));
      G.border('M');
    },
    wallKey(x, y, di, G) {
      const ch = G.grid[y][x], h = ((x * 73856093) ^ (y * 19349663) ^ (di * 83492791)) >>> 0;
      if (ch === 'K') return 'K_' + (di === 1 && x === 10 ? 1 : 0);
      if (ch === 'X') return 'X_' + [0, 1, 2, 0, 1, 2, 3, 4, 5][h % 9];
      if (ch === 'V') return 'V_' + (h % 3 === 0 ? 1 : 0);
      if (ch === 'M') return 'M_' + (h % 2);
      return ch + '_0';
    },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === ',') { r('#d9c39a', px, py, T, T); speckle(g, T, T, '#d9c39a', 10, .12, px, py); }
      else if (ch === '.') { r('#b0905e', px, py, T, T); speckle(g, T, T, '#b0905e', 14, .2, px, py); }
      else if (ch === 'v') { r('#9c8a6c', px, py, T, T); speckle(g, T, T, '#9c8a6c', 14, .18, px, py); }
      else if (ch === 'w') { r('#2f6f8a', px, py, T, T); for (let i = 0; i < 3; i++) r('#5a9ab0', px + rnd() * 12, py + rnd() * 15, 4, 1); }
      else if (ch === 'f') { r('#5b8f9c', px, py, T, T); for (let i = 0; i < 5; i++) r('#9aa39a', px + rnd() * 14, py + rnd() * 14, 2, 2); }
      else if (ch === 'c') {
        r('#6b4a2e', px, py, T, T);
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { r('#7f5a38', px + 2 + i * 8, py + 2 + j * 8, 5, 4); r('#4f8a4a', px + 3 + i * 8, py + 1 + j * 8, 3, 1); }
      }
      else { r('#5d8a3c', px, py, T, T); speckle(g, T, T, '#5d8a3c', 18, .22, px, py); }
    }
  },

  textures() {
    const T = {};
    T.M_0 = forestTex(false); T.M_1 = forestTex(true); T.T_0 = forestTex(true);
    T.K_0 = caneyTex(false); T.K_1 = caneyTex(true);
    T.cane = caneTex(); T.thatch = thatchTex(false); T.thatchBurnt = thatchTex(true); T.eave = eaveTex(); T.palm = palmTex();
    [0, 1, 2, 3, 4, 5].forEach(k => { T['X_' + k] = stoneTex(k); });
    T.W_0 = palisadeTex();
    T.V_0 = villaTex(0); T.V_1 = villaTex(1); T.Vburnt_0 = villaTex(0, true); T.Vburnt_1 = villaTex(1, true);
    T.ceiba = ceibaTex(); T.yuca = yucaTex();
    return T;
  },
  decor: [
    ...[[18.5, 11.5], [3.5, 19.5], [24.5, 30.5], [13.5, 2.5], [38.2, 30.5], [22.6, 8.5]].map(([x, z]) => ({ tex: 'ceiba', x, z, w: 2.2, h: 2.9 })),
    ...[[5.5, 6.5], [14.5, 7.5], [1.6, 21.5], [10.5, 22.6], [18.6, 24.6], [14.4, 27.5], [19.2, 2.5], [4.6, 11.0]].map(([x, z]) => ({ tex: 'palm', x, z, w: 1.4, h: 2.8 })),
    ...[[6.5, 28.5], [8.5, 30.5], [10.5, 28.5], [3.5, 29.2], [7.5, 27.4], [9.6, 29.6]].map(([x, z]) => ({ tex: 'yuca', x, z, w: .5, h: .62 }))
  ],

  /* Weapons, after the Spanish chroniclers' accounts of Taíno warfare: darts thrown with a
     spear-thrower at range, and the macana, the heavy wooden war club, up close.
     Q (or 1 and 2, or the mouse wheel, or Swap on touch) switches between them. */
  weapons: [
    { id: 'darts', label: { en: 'Darts', es: 'Dardos' }, ammoName: { en: 'darts', es: 'dardos' }, sound: 'dart', cooldown: .55,
      empty: { en: 'Out of darts. Switching to the macana.', es: 'Sin dardos. Cambias a la macana.' } },
    { id: 'macana', melee: true, label: { en: 'Macana', es: 'Macana' }, cooldown: .5, range: 1.7, damage: 2 }
  ],
  drawWeapon(g, { kick, bx, by, weapon }) {
    const r = R(g), ox = bx | 0, oy = by | 0;
    const skin = '#a8714a', skinD = '#8a5a39', wood = '#6b4226', woodL = '#8a5a34';
    if (weapon === 'macana') {
      // a broad flat club of dark palm wood, carved with a spiral, swung from the right
      const sw = kick > .2 ? kick : 0, cx = 62 - sw * 26 + ox, cy = 34 + sw * 14 + oy;
      g.save(); g.translate(cx, cy); g.rotate(-.35 - sw * .9);
      r('#3e2a1a', -2, 0, 5, 40); r('#5a3d24', -1, 0, 1, 40);
      g.fillStyle = '#4a3220'; g.beginPath(); g.moveTo(-7, 2); g.lineTo(7, 2); g.lineTo(9, -26); g.lineTo(0, -34); g.lineTo(-9, -26); g.closePath(); g.fill();
      g.fillStyle = '#5e4430'; g.fillRect(-6, -24, 2, 24);
      g.strokeStyle = '#2a1d12'; g.lineWidth = 1; g.beginPath();
      for (let t = 0; t < 12; t += .3) { const rr = .5 + t * .45; g.lineTo(Math.cos(t) * rr, -15 + Math.sin(t) * rr); } g.stroke();
      r(skin, -6, 26, 12, 12); r(skinD, -6, 31, 12, 1);
      g.restore();
      return;
    }
    // spear-thrower: a wooden throwing stick with a dart resting along it, held over the shoulder
    const thrown = kick > .35;
    r(wood, 40 + ox, 40 + oy, 36, 3); r(woodL, 40 + ox, 40 + oy, 36, 1); r('#3e2a1a', 38 + ox, 37 + oy, 3, 6);
    if (!thrown) {
      g.strokeStyle = '#a07a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(86 + ox, 40 + oy); g.lineTo(38 + ox, 22 + oy); g.stroke();
      r('#dcd6c4', 34 + ox, 18 + oy, 5, 5); r('#efe9da', 33 + ox, 17 + oy, 2, 2);
      r('#c8372d', 80 + ox, 35 + oy, 3, 4); r('#efe6cf', 83 + ox, 37 + oy, 3, 4);
    }
    r(skin, 70 + ox, 40 + oy, 9, 8); r(skinD, 70 + ox, 44 + oy, 9, 1); r(skin, 72 + ox, 48 + oy, 12, 24); r(skinD, 72 + ox, 48 + oy, 2, 24);
  },
  pickupTex(kind) {
    const c = cv(16, 16), g = c.getContext('2d'), r = R(g);
    if (kind === 'ammo') {
      // a bundle of darts with bone points, tied with cotton cord
      for (let i = 0; i < 5; i++) { r('#a07a4a', 3 + i * 2, 3, 1, 12); r('#dcd6c4', 3 + i * 2, 1, 1, 3); }
      r('#efe6cf', 2, 8, 12, 2);
    } else {
      // casabe, the round cassava bread
      g.fillStyle = '#e8d3a0'; g.beginPath(); g.arc(8, 10, 7, 0, 7); g.fill();
      for (let i = 0; i < 8; i++) r('#b8924c', 3 + rnd() * 10, 5 + rnd() * 9, 2, 1);
    }
    return tex(c);
  },

  setup(api) {
    const { P3 } = api;
    const kinds = [0, 1, 2, 0, 1, 2, 3, 4, 5];
    STONES.forEach(([x, y, alongZ], i) => P3.box({ x: x + .5, z: y + .5, w: .72, h: 1.0, d: .2, tex: 'X_' + kinds[i % kinds.length], rotY: alongZ ? Math.PI / 2 : 0 }));
    // bohíos: a low wall of palm boards under a thick, shaggy thatch that comes far down, a cap of palm leaves on top,
    // a palm trunk lying outside as a seat
    BOHIOS.forEach(([x, y], i) => {
      const cx = x + 1, cz = y + 1;
      P3.cyl({ x: cx, z: cz, r: .9, h: .72, tex: 'cane', repeat: [6, 1], open: true, seg: 18 });
      P3.cyl({ x: cx, z: cz, y: .52, r: 1.02, r2: 1.38, h: .32, tex: 'thatch', repeat: [7, .4], open: true, seg: 18 });
      P3.cyl({ x: cx, z: cz, y: .38, r: 1.38, h: .16, tex: 'eave', repeat: [10, 1], open: true, seg: 18 });
      P3.cone({ x: cx, z: cz, y: .84, r: 1.02, h: .95, tex: 'thatch', repeat: [6, 2], seg: 18 });
      P3.cone({ x: cx, z: cz, y: 1.6, r: .3, h: .3, color: '#6a7a4a', seg: 8 });
      P3.box({ x: cx, z: cz + .88, w: .4, h: .56, d: .08, color: '#1c140c' });
      if (i % 2 === 0) P3.cyl({ x: cx + .6, z: cz + 1.45, y: .1 - .55, r: .1, h: 1.1, color: '#8a7c66', seg: 8, rotZ: Math.PI / 2 });
    });
    P3.gable({ x0: 8, z0: 5, x1: 13, z1: 8, y: .95, rise: 1.0, overhang: .35, axis: 'x', tex: 'thatch', repeat: [6, 2], endTex: 'cane' });
    villaRoofs = VILLA.flatMap(([x0, z0, x1, z1]) => P3.gable({ x0, z0, x1: x1 + 1, z1: z1 + 1, y: 1.0, rise: .7, overhang: .25,
      axis: (x1 - x0) >= (z1 - z0) ? 'x' : 'z', tex: 'thatch', repeat: [4, 2] }));
  },
  reset() { villaRoofs.forEach(m => { m.material.map = api.wallTex('thatch'); m.material.needsUpdate = true; }); },

  enemyTypes: {
    arcabucero: { draw: f => conquistadorTex('#a8322c', f) },
    soldado: { draw: f => conquistadorTex('#b8862e', f) },
    caparra: { draw: f => conquistadorTex('#2f5f8a', f) }
  },
  start: { x: 4.5, z: 30.5, yaw: 0, ammo: 16 },
  enemies: [
    [31, 15, 'arcabucero', 'villa'], [32, 16, 'soldado', 'villa'], [27, 12, 'soldado', 'villa'], [36, 14, 'arcabucero', 'villa'],
    [31, 20, 'soldado', 'villa'], [30, 17, 'arcabucero', 'villa'], [36, 20, 'soldado', 'villa'],
    [3, 6, 'soldado'], [13, 22, 'soldado'], [22, 5, 'arcabucero'], [23, 16, 'soldado'], [22, 19, 'arcabucero'],
    [18, 26, 'soldado'], [24, 28, 'soldado'], [33, 25, 'arcabucero'], [36, 6, 'soldado'], [28, 5, 'arcabucero']
  ],
  pickups: [[4, 25, 'ammo'], [14, 10, 'ammo'], [19, 20, 'ammo'], [23, 14, 'ammo'], [29, 15, 'ammo'], [35, 24, 'ammo'], [10, 30, 'ammo'],
    [10, 22, 'health'], [17, 16, 'health'], [25, 24, 'health'], [27, 21, 'health'], [12, 9, 'health']],

  objectives: [
    { type: 'reach', target: { x: 10, z: 15.5 }, r: 1.6,
      text: { en: 'Join the caciques at the batey', es: 'Reúnete con los caciques en el batey' },
      sub: { en: 'Agüeybaná II calls the areíto', es: 'Agüeybaná II convoca el areíto' },
      done: { en: 'The caciques agree. Cross the river and strike the villa.', es: 'Los caciques están de acuerdo. Cruza el río y ataca la villa.' } },
    { type: 'clear', tag: 'villa', target: { x: 26.5, z: 16 },
      text: { en: 'Take the Villa de Sotomayor', es: 'Toma la Villa de Sotomayor' },
      sub: c => ({ en: `${c.left} soldier${c.left === 1 ? '' : 's'} inside the stockade`, es: c.left === 1 ? 'Queda 1 soldado en la empalizada' : `Quedan ${c.left} soldados en la empalizada` }),
      done: { en: 'The villa is taken. Set it alight.', es: 'La villa es tuya. Préndele fuego.' } },
    { type: 'hold', target: { x: 31.5, z: 15.5 }, r: 1.6, seconds: 3, press: 6, pressSound: 'burn', pressLabel: { en: 'Set fire', es: 'Prende fuego' },
      text: { en: 'Burn the villa', es: 'Quema la villa' },
      sub: c => c.progress > 0 ? { en: `The thatch catches: ${Math.round(c.progress * 100)}%`, es: `El techo prende: ${Math.round(c.progress * 100)}%` } : { en: 'Its center, inside the stockade. Press Set fire.', es: 'Su centro, dentro de la empalizada. Oprime Prende fuego.' },
      done: { en: 'The villa burns. Hold the gate.', es: 'La villa arde. Defiende la puerta.' },
      onDone(api) {
        api.wallKeys('V_').forEach(k => api.setWall(k, api.wallTex('Vburnt_' + k.slice(2))));
        villaRoofs.forEach(m => { m.material.map = api.wallTex('thatchBurnt'); m.material.needsUpdate = true; });
        api.addFire([[29, 14.08], [34, 13.08], [28.5, 17.92], [34, 16.92], [32.92, 18.5], [27.92, 12]]);
        api.playMusic('areitoFast', true);
      } },
    { type: 'hold', target: { x: 26.5, z: 16 }, r: 1.3, seconds: 7,
      text: { en: 'Hold the west gate', es: 'Defiende la puerta oeste' },
      sub: c => c.progress > 0 ? { en: `The villa burns: ${Math.round(c.progress * 100)}%`, es: `La villa arde: ${Math.round(c.progress * 100)}%` } : { en: 'Stand in the gateway', es: 'Párate en la entrada' },
      startMsg: { en: 'Soldiers from Caparra are coming. Hold the gate.', es: 'Vienen soldados de Caparra. Defiende la puerta.' },
      onStart(api) { [[30, 3], [34, 2], [24, 7], [37, 7], [31, 25]].forEach(([x, y]) => api.addEnemy(x, y, 'caparra', null, true)); } }
  ],

  victory: {
    caption: 'Villa de Sotomayor. 1511.',
    alt: 'Taíno warriors at the batey at dusk, carved stones around them, smoke rising from the burning Spanish villa beyond the river',
    title: 'BORIKÉN RESISTE',
    text: {
      en: 'In early 1511, Taíno forces allied under Agüeybaná II destroyed the Villa de Sotomayor. The Spanish struck back, and at Yagüecas, Agüeybaná II is believed to have fallen to arquebus fire. Taíno resistance went on for years from the mountains and the neighboring islands.',
      es: 'A principios de 1511, fuerzas taínas aliadas bajo Agüeybaná II destruyeron la Villa de Sotomayor. Los españoles contraatacaron, y se cree que en Yagüecas Agüeybaná II cayó bajo el fuego de los arcabuces. La resistencia taína continuó durante años desde las montañas y las islas vecinas.'
    },
    draw(g, U) {
      const { rnd } = U, W2 = 192, H2 = 120, r = R(g);
      U.reseed(1511);
      ['#3a2b5c', '#5a3466', '#8a3d63', '#c0565a', '#e07a4e', '#f2a65a'].forEach((c, i) => r(c, 0, i * 10, W2, 10));
      const ridge = (col, base, amp, f, ph) => { for (let x = 0; x < W2; x++) { const t = x / W2 * Math.PI * 2; r(col, x, base - amp - amp * (.6 * Math.sin(t * f + ph) + .3 * Math.sin(t * f * 2.3 + ph * 2) + .1 * Math.sin(t * f * 5.7)), 1, H2); } };
      ridge('#6d6a8a', 58, 12, 1.4, 1); ridge('#3f4f5c', 66, 7, 2.6, 2);
      // smoke and glow from the villa across the river
      r('#ff9a3c', 120, 62, 60, 4);
      for (let i = 0; i < 60; i++) { const t = i / 60; r(i % 3 ? 'rgba(70,60,70,.75)' : 'rgba(110,95,100,.7)', 140 + Math.sin(t * 9) * 8 + t * 18 + (rnd() - .5) * 6, 62 - t * 58, 6 + t * 10, 3); }
      for (let i = 0; i < 40; i++) { const t = i / 40; r('rgba(80,70,80,.7)', 160 + Math.sin(t * 7) * 6 + t * 10, 62 - t * 40, 4 + t * 7, 3); }
      for (let x = 112; x < 192; x += 3) { r('#2a1d14', x, 56 + (x % 2), 2, 8); r('#2a1d14', x - 1, 55 + (x % 2), 4, 1); }
      r('#2f5466', 0, 66, W2, 6); for (let i = 0; i < 20; i++) r('#e07a4e', rnd() * W2, 67 + rnd() * 4, 4, 1);
      r('#6b5a3c', 0, 72, W2, 48); r('#8a7350', 0, 72, W2, 2);
      for (let i = 0; i < 300; i++) r(rnd() < .5 ? '#7a6644' : '#5e4e33', rnd() * W2, 74 + rnd() * 46, 2, 1);
      // ceiba silhouette
      r('#1d1a24', 14, 20, 8, 60);
      for (let i = 0; i < 90; i++) { g.fillStyle = '#1d1a24'; g.beginPath(); g.arc(18 + (rnd() - .5) * 50, 16 + (rnd() - .5) * 18, 2 + rnd() * 4, 0, 7); g.fill(); }
      // carved stones of the batey
      [[34, 74], [56, 76], [100, 76], [122, 74]].forEach(([x, y], i) => {
        r('#8d8a80', x - 2, y - 4, 20, 28); r('#6f6c63', x + 15, y - 4, 3, 28); r('#8d8a80', x, y - 6, 16, 2);
        g.save(); g.translate(x - 2, y - 6); g.scale(.3, .3); g.imageSmoothingEnabled = false; glyph(g, i, '#3f3d37', 3.2); g.restore();
      });
      // warriors in silhouette, macanas and bows raised
      const ink = ['#1b1622', '#24192a', '#16121c'];
      for (let i = 0; i < 22; i++) {
        const x = (i * 8.8 + rnd() * 4) | 0, h = 11 + rnd() * 8 | 0, y = H2 - h, col = ink[rnd() * 3 | 0];
        r(col, x, y + 4, 7, h); r(col, x + 1, y, 5, 5); r(col, x, y + 1, 7, 2);
        const k = rnd();
        if (k < .35) { r(col, x + 6, y - 8, 1, 10); r(col, x + 5, y - 11, 3, 4); }
        else if (k < .55) { for (let j = 0; j < 12; j++) r(col, x - 3 + Math.sin(j / 11 * Math.PI) * -3, y - 8 + j, 1, 1); }
        if (rnd() < .2) r('#e3b23c', x + 3, y + 7, 2, 2);
      }
    }
  },
  defeat: {
    title: { en: 'WOUNDED', es: 'HERIDO' },
    text: { en: 'You were wounded. The warriors fall back into the monte to regroup.', es: 'Estás herido. Los guerreros se repliegan al monte para reagruparse.' }
  }
};
});
