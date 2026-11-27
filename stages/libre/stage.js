/* Finale: Borikén Libre.
   Every other chapter is documented history. This one is a dream: the one they fought for.
   A stylized whole island, laid out from real longitude and latitude. At each chapter's place an echo waits and
   gives a memento. With all of them, climb Cerro de Punta, the highest point on the island, and raise the sky-blue
   flag. As it rises, everyone who sacrificed arrives, from 1511 to now, to see the free Puerto Rico they fought for.
   Music: traditional seis for the journey; a danza at the summit (to be replaced by Morel Campos's "Felices días"
   when a score or a public-domain recording arrives); La Borinqueña for the flag.
   Recordings can be supplied by song name in `audio` below, and photographs for the closing slideshow in
   `victory.slides`. */
Retro.stage('libre', api => {
const { U } = api, { rnd, cv, tex, shade, speckle } = U;
const R = g => (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };

/* ---------- the island, from longitude and latitude ---------- */
// the island at a compact scale, so the echoes are close together
const K = 58, X = lon => 2 + (lon + 67.30) * K, Z = lat => 2 + (18.55 - lat) * K;
const OUTLINE = [[-67.27, 18.37], [-67.16, 18.51], [-66.90, 18.49], [-66.65, 18.49], [-66.45, 18.49], [-66.16, 18.47], [-66.00, 18.45],
  [-65.75, 18.38], [-65.62, 18.24], [-65.73, 18.09], [-65.92, 17.99], [-66.20, 17.94], [-66.50, 17.97], [-66.80, 17.95],
  [-67.00, 17.95], [-67.20, 17.95], [-67.19, 18.10], [-67.25, 18.25]];
function inPoly(lon, lat) { let c = false; for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) { const [xi, yi] = OUTLINE[i], [xj, yj] = OUTLINE[j]; if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) c = !c; } return c; }
const isLand = (lon, lat) => inPoly(lon, lat) || ((lon + 65.45) / .2) ** 2 + ((lat - 18.12) / .05) ** 2 < 1 || ((lon + 65.29) / .05) ** 2 + ((lat - 18.31) / .03) ** 2 < 1;
const LON = x => (x + .5 - 2) / K - 67.30, LAT = z => 18.55 - (z + .5 - 2) / K;
const mountain = (lon, lat) => lat > 18.12 && lat < 18.27 && lon > -67.05 && lon < -65.95;
const SUMMIT = { x: X(-66.59), z: Z(18.17) };

// the places, each with its echo and its memento
const SITES = [
  { id: 'taino', lon: -66.95, lat: 18.00, place: 'Guaynía', who: 'Agüeybaná II', look: 'taino', item: { en: 'a cemí', es: 'un cemí' },
    line: { en: 'They came with iron and dogs. We had the land, and each other. Carry this cemí up the mountain. Tell them we never stopped.', es: 'Vinieron con hierro y perros. Teníamos la tierra, y nos teníamos. Lleva este cemí a la montaña. Diles que nunca paramos.' } },
  { id: 'bayamon', lon: -66.16, lat: 18.36, place: 'Bayamón', who: 'Marcos Xiorro', look: 'esclavo', item: { en: 'a machete from the cane', es: 'un machete del cañaveral' },
    line: { en: 'For a hundred years they said my name in the barracones. Take a machete from the cane, for the day the cane belongs to the ones who cut it.', es: 'Por cien años dijeron mi nombre en los barracones. Llévate un machete del cañaveral, pa\'l día en que la caña sea de quien la corta.' } },
  { id: 'lares', lon: -66.88, lat: 18.30, place: 'Lares', who: 'Mariana Bracetti', look: 'mariana', item: { en: 'the flag of Lares', es: 'la bandera de Lares' },
    line: { en: 'I sewed this by lamplight. Carry it to the top of the island, where no one will ever take it down.', es: 'La cosí a la luz de un quinqué. Llévala a lo más alto de la isla, donde nadie la vuelva a bajar.' } },
  { id: 'yauco', lon: -66.84, lat: 18.08, place: 'Susúa, Yauco', who: { en: 'José "Águila Blanca" Maldonado', es: 'José "Águila Blanca" Maldonado' }, look: 'jibaro', item: { en: 'the lone star of Susúa', es: 'la estrella de Susúa' },
    line: { en: 'The star flew one night at Susúa, and we carried it back up the hill. Now take it higher.', es: 'La estrella ondeó una noche en Susúa, y la subimos de vuelta a la loma. Ahora llévala más alto.' } },
  { id: 'utuado', lon: -66.70, lat: 18.27, place: 'Utuado', who: 'Heriberto Castro', look: 'cadete', item: { en: 'the cross of the Cadets', es: 'la cruz de los Cadetes' },
    line: { en: 'Twelve of us held a house on a hill until midnight. Take this cross to the summit. We\'ll meet you there.', es: 'Doce de nosotros aguantamos una casa en una loma hasta la medianoche. Lleva esta cruz a la cumbre. Allá nos vemos.' } },
  { id: 'jayuya', lon: -66.60, lat: 18.245, place: 'Jayuya', who: 'Blanca Canales', look: 'blanca', item: { en: 'the flag of the plaza', es: 'la bandera de la plaza' },
    line: { en: 'They bombed this town for raising a flag on its plaza. The mountain is right there. Raise it again.', es: 'Bombardearon este pueblo por alzar una bandera en su plaza. La montaña está ahí mismo. Álzala otra vez.' } },
  { id: 'adjuntas', lon: -66.72, lat: 18.16, place: 'Adjuntas', who: { en: 'A neighbor of Adjuntas', es: 'Una vecina de Adjuntas' }, look: 'senora', item: { en: 'a solar lamp', es: 'una lámpara solar' },
    line: { en: 'When the power went out, we made our own light. Take a lamp. The summit will need it before dawn.', es: 'Cuando se fue la luz, hicimos la nuestra. Llévate una lámpara. La cumbre la va a necesitar antes del amanecer.' } },
  { id: 'cabo', lon: -67.15, lat: 18.02, place: 'Cabo Rojo', who: { en: 'A camper at Playa Los Pozos', es: 'Un campista de Playa Los Pozos' }, look: 'modern', item: { en: 'the sign: Las playas son del pueblo', es: 'el letrero: Las playas son del pueblo' },
    line: { en: 'The beach is still ours. Take the sign. It belongs up on the mountain too.', es: 'La playa sigue siendo nuestra. Llévate el letrero. En la montaña también hace falta.' } },
  { id: 'finca', lon: -66.39, lat: 18.23, place: 'Orocovis', who: { en: 'A jíbaro', es: 'Un jíbaro' }, look: 'jibaro', item: { en: 'a racimo of plátanos', es: 'un racimo de plátanos' },
    line: { en: 'What we grow here, no ship can charge us for. Take a racimo. Nobody goes hungry at the top.', es: 'Lo que sembramos aquí, ningún barco nos lo puede cobrar. Llévate un racimo. Arriba nadie pasa hambre.' } },
  { id: 'maria', lon: -66.24, lat: 18.44, place: 'Toa Baja', who: { en: 'Doña Carmen', es: 'Doña Carmen' }, look: 'senora', item: { en: 'a candle', es: 'una vela' },
    line: { en: 'So many didn\'t make it through the dark. Light this for them, up there where they can see it.', es: 'Tantos no pasaron la oscuridad. Préndela por ellos, allá arriba donde la puedan ver.' } },
  { id: 'sanjuan', lon: -66.06, lat: 18.465, place: { en: 'Old San Juan', es: 'Viejo San Juan' }, who: { en: 'A dancer from the Cathedral steps', es: 'Una bailarina de las escalinatas' }, look: 'verano', item: { en: 'a pot from the cacerolazo', es: 'una olla del cacerolazo' },
    line: { en: 'Twelve days, and he was gone. Take a pot and a spoon. Bang it on the mountain so the whole island hears.', es: 'Doce días, y se fue. Llévate una olla y una cuchara. Dale en la montaña pa\' que la oiga la isla entera.' } },
  { id: 'obrero', lon: -65.99, lat: 18.41, place: 'Barrio Obrero', who: 'Vidal Santiago Díaz', look: 'barbero', item: { en: 'the barber\'s scissors', es: 'las tijeras del barbero' },
    line: { en: 'Forty of them, and the whole island listening on the radio. Take my scissors. I cut Don Pedro\'s hair with these.', es: 'Cuarenta de ellos, y la isla entera escuchando por la radio. Llévate mis tijeras. Con estas le recortaba el pelo a Don Pedro.' } },
  { id: 'diaspora', lon: -66.15, lat: 18.47, place: { en: 'The pier, from New York', es: 'El muelle, desde Nueva York' }, who: 'Gloria Cruz', look: 'lord', item: { en: 'a purple beret', es: 'una boina morada' },
    line: { en: 'From El Barrio and the Bronx and Brooklyn, we never forgot where we came from. Take a beret. The diaspora is coming up the mountain too.', es: 'Desde El Barrio, el Bronx y Brooklyn, nunca olvidamos de dónde venimos. Llévate una boina. La diáspora también sube a la montaña.' } },
  { id: 'vieques', lon: -65.43, lat: 18.11, place: 'Vieques', who: 'Carlos "Taso" Zenón', look: 'pescador', item: { en: 'a fisherman\'s net', es: 'una red de pescador' },
    line: { en: 'We stopped their landings, and then we camped on their land until they left. Take a net. The sea is ours again.', es: 'Les paramos los desembarcos, y después acampamos en su tierra hasta que se fueron. Llévate una red. El mar es nuestro otra vez.' } }
];
SITES.forEach(s => { s.x = X(s.lon); s.z = Z(s.lat); });
// places of memory along the way: echoes without mementos
const MEMORY = [
  { id: 'maravilla', lon: -66.53, lat: 18.15, who: { en: 'A cross at Cerro Maravilla', es: 'Una cruz en el Cerro Maravilla' }, look: 'joven',
    line: { en: 'Two young men, Arnaldo Darío Rosado and Carlos Soto Arriví, were killed on this hill in 1978. They\'re waiting for you at the top.', es: 'Dos jóvenes, Arnaldo Darío Rosado y Carlos Soto Arriví, murieron en esta loma en 1978. Te esperan arriba.' } },
  { id: 'ponce', lon: -66.61, lat: 18.01, who: { en: 'A marcher in white', es: 'Un marchista de blanco' }, look: 'cadete',
    line: { en: 'Palm Sunday, 1937. We were marching. They opened fire. We\'re going up the mountain now, all of us.', es: 'Domingo de Ramos, 1937. Estábamos marchando. Abrieron fuego. Ahora subimos a la montaña, todos.' } }
];
MEMORY.forEach(s => { s.x = X(s.lon); s.z = Z(s.lat); });
const DOCK_MAIN = { x: X(-65.70), z: Z(18.32) }, DOCK_VIEQUES = { x: X(-65.44), z: Z(18.155) };

// everyone who comes to the summit, in the order they arrive
const HEROES = [
  ['Agüeybaná II', '1511', 'taino'], [{ en: 'The Taíno of Guaynía', es: 'Los taínos de Guaynía' }, '1511', 'taino2'],
  ['Marcos Xiorro', '1821', 'esclavo'], [{ en: 'Mario and Narciso', es: 'Mario y Narciso' }, '1821', 'esclavo2'],
  ['Ramón Emeterio Betances', '1868', 'betances'], ['Mariana Bracetti', '1868', 'mariana'], ['Manuel Rojas', '1868', 'jibaro'], ['Lola Rodríguez de Tió', '1868', 'lola'],
  ['Fidel Vélez', '1897', 'jibaro2'], ['José "Águila Blanca" Maldonado', '1897', 'jibaro'],
  [{ en: 'The children of Carlisle', es: 'Los niños de Carlisle' }, '1898', 'civil'],
  [{ en: 'The dead of Río Piedras', es: 'Los muertos de Río Piedras' }, '1935', 'cadete'], [{ en: 'The dead of the Ponce Massacre', es: 'Los muertos de la Masacre de Ponce' }, '1937', 'cadete'],
  ['Pedro Albizu Campos', '1891–1965', 'albizu'], ['Blanca Canales', '1950', 'blanca'],
  [{ en: 'Heriberto Castro and the dead of Utuado', es: 'Heriberto Castro y los muertos de Utuado' }, '1950', 'cadete'], ['Vidal Santiago Díaz', '1950', 'barbero'],
  ['Lolita Lebrón', '1919–2010', 'lolita'], [{ en: 'Felipe Luciano and the Young Lords', es: 'Felipe Luciano y los Young Lords' }, '1969', 'lord'],
  ['Gloria Cruz', '1970', 'lord'], ['Cleo Silvers', '1970', 'cleo'], ['Carmen Rodríguez', '1970', 'civil'],
  [{ en: 'The people of Culebra', es: 'El pueblo de Culebra' }, '1970', 'pescador'],
  [{ en: 'The occupiers of the Statue of Liberty', es: 'Los ocupantes de la Estatua de la Libertad' }, '1977', 'modern'],
  [{ en: 'Arnaldo Darío Rosado and Carlos Soto Arriví', es: 'Arnaldo Darío Rosado y Carlos Soto Arriví' }, '1978', 'joven'],
  ['Carlos "Taso" Zenón', '1979', 'pescador'], ['Ángel Rodríguez Cristóbal', '1979', 'pescador'],
  ['David Sanes Rodríguez', '1999', 'sanes'], ['Ismael Guadalupe', '1999', 'senor'],
  [{ en: 'The 4,645 of María', es: 'Los 4,645 de María' }, '2017', 'senora'],
  [{ en: 'The people of the Verano', es: 'El pueblo del Verano' }, '2019', 'verano'],
  [{ en: 'The neighbors of Barrio Obrero', es: 'Los vecinos de Barrio Obrero' }, '2026', 'modern2'],
  [{ en: 'The jíbaros, always', es: 'Los jíbaros, siempre' }, '', 'jibaro']
];
const t2 = (v, l) => typeof v === 'string' ? v : v[l];
let got = 0, heroSprites = [], flagSprite = null, revealed = 0, taken = new Set(), beams = {};
// the first objective's compass target moves to the nearest echo not yet visited
const GATHER = { x: SITES[0].x, z: SITES[0].z };

/* ---------- the mementos, drawn: large on the card, small in the mochila ---------- */
function prFlagDraw(g, x, y, w, h, sky) {
  for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#f3efe4' : '#c8302a'; g.fillRect(x, y + k * h / 5, w, h / 5 + .5); }
  // the triangle, always the light blue
  g.fillStyle = '#5aa8e0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .45, y + h / 2); g.lineTo(x, y + h); g.closePath(); g.fill();
  g.fillStyle = '#f3efe4'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? h * .07 : h * .17; g.lineTo(x + w * .15 + Math.cos(a) * d, y + h / 2 + Math.sin(a) * d); } g.fill();
}
function drawItem(g, id, x, y, w, h) {
  const R2 = (c, a, b, ww, hh) => { g.fillStyle = c; g.fillRect(x + a * w, y + b * h, ww * w, hh * h); };
  const pole = () => { R2('#6b4a2e', .1, .05, .04, .95); };
  switch (id) {
    case 'taino': { g.fillStyle = '#8a7a64'; g.beginPath(); g.moveTo(x + w * .1, y + h * .85); g.lineTo(x + w * .5, y + h * .12); g.lineTo(x + w * .9, y + h * .85); g.closePath(); g.fill();   // a three-pointed cemí
      R2('#5a4a38', .1, .8, .8, .08); R2('#3a2e22', .36, .5, .08, .08); R2('#3a2e22', .56, .5, .08, .08); R2('#3a2e22', .42, .66, .16, .05); R2('#a89a80', .47, .18, .06, .2); break; }
    case 'bayamon': { g.save(); g.translate(x + w * .5, y + h * .55); g.rotate(-.6); g.fillStyle = '#3a2410'; g.fillRect(-w * .05, h * .1, w * .1, h * .32);
      g.fillStyle = '#b8bec4'; g.beginPath(); g.moveTo(-w * .05, h * .1); g.lineTo(-w * .05, -h * .3); g.quadraticCurveTo(-w * .05, -h * .45, -w * .12, -h * .5); g.quadraticCurveTo(w * .2, -h * .48, w * .15, -h * .25); g.lineTo(w * .06, h * .1); g.closePath(); g.fill(); g.restore(); break; }
    case 'lares': { pole(); const fx = x + w * .14, fy = y + h * .1, fw = w * .8, fh = h * .55, vx = fx + fw * .5, hy = fy + fh * .5;
      g.fillStyle = '#2f5fb8'; g.fillRect(fx, fy, fw, hy - fy); g.fillStyle = '#c8302a'; g.fillRect(fx, hy, fw, fy + fh - hy); g.fillStyle = '#f3efe4'; g.fillRect(vx - fw * .05, fy, fw * .1, fh); g.fillRect(fx, hy - fh * .07, fw, fh * .14);
      g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? fh * .06 : fh * .14; g.lineTo(fx + fw * .25 + Math.cos(a) * d, fy + fh * .25 + Math.sin(a) * d); } g.fill(); break; }
    case 'yauco': pole(); prFlagDraw(g, x + w * .14, y + h * .1, w * .8, h * .55, true); break;
    case 'jayuya': pole(); prFlagDraw(g, x + w * .14, y + h * .1, w * .8, h * .55, true); break;
    case 'utuado': { R2('#1a1a1e', .2, .1, .6, .8); g.fillStyle = '#f3efe4';   // the cross of Calatrava, white on the Cadets' black
      R2('#f3efe4', .46, .18, .08, .64); R2('#f3efe4', .28, .46, .44, .08); [[.5, .18], [.5, .82], [.28, .5], [.72, .5]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a * w, y + b * h, Math.min(w, h) * .07, 0, 7); g.fill(); }); break; }
    case 'adjuntas': { R2('#1e2a5a', .25, .12, .5, .1); R2('#3a4a8a', .27, .13, .46, .03); R2('#e8e4d8', .32, .25, .36, .5); R2('#ffe9a0', .37, .3, .26, .38); R2('#6a6e74', .44, .75, .12, .12); break; }   // a solar lamp: the little panel on top
    case 'cabo': { R2('#6b4a2e', .47, .4, .06, .58); R2('#f3efe4', .08, .1, .84, .38); g.fillStyle = '#1a1a1a'; g.font = `bold ${Math.max(5, h * .11)}px monospace`; g.textBaseline = 'top'; g.textAlign = 'center';
      g.fillText('LAS PLAYAS', x + w * .5, y + h * .15); g.fillText('SON DEL PUEBLO', x + w * .5, y + h * .3); g.textAlign = 'left'; break; }
    case 'finca': { R2('#4a3424', .47, .05, .06, .2); for (let k = 0; k < 12; k++) { g.save(); g.translate(x + w * (.3 + (k % 4) * .13), y + h * (.28 + Math.floor(k / 4) * .18)); g.rotate(-.5 + (k % 4) * .3); g.fillStyle = k % 3 ? '#5a8a2a' : '#4a7a1a'; g.fillRect(-w * .03, -h * .09, w * .06, h * .18); g.restore(); } break; }
    case 'maria': { R2('#f3efe4', .42, .35, .16, .55); const gl = g.createRadialGradient(x + w * .5, y + h * .25, 1, x + w * .5, y + h * .25, w * .3); gl.addColorStop(0, 'rgba(255,220,120,.9)'); gl.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gl; g.fillRect(x, y, w, h * .6); R2('#ffd060', .46, .2, .08, .14); R2('#ff9a3a', .48, .26, .04, .07); break; }
    case 'sanjuan': { R2('#9aa0a6', .15, .4, .55, .35); R2('#6a6e74', .12, .36, .61, .07); R2('#5a5e64', .05, .45, .1, .06); R2('#c8c4bc', .72, .08, .06, .55); R2('#c8c4bc', .68, .05, .14, .08); break; }   // the pot and the spoon
    case 'obrero': { g.strokeStyle = '#c8ccd0'; g.lineWidth = Math.max(2, w * .05); g.beginPath(); g.moveTo(x + w * .25, y + h * .15); g.lineTo(x + w * .62, y + h * .62); g.moveTo(x + w * .75, y + h * .15); g.lineTo(x + w * .38, y + h * .62); g.stroke();   // the barber's scissors
      g.strokeStyle = '#2a2a2e'; [[.33, .76], [.67, .76]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a * w, y + b * h, Math.min(w, h) * .12, 0, 7); g.stroke(); }); break; }
    case 'diaspora': { g.fillStyle = '#6a2a8a'; g.beginPath(); g.ellipse(x + w * .5, y + h * .55, w * .38, h * .2, 0, 0, 7); g.fill(); g.fillStyle = '#5a1a7a'; g.beginPath(); g.ellipse(x + w * .5, y + h * .62, w * .34, h * .08, 0, 0, 7); g.fill(); R2('#3a0a4a', .48, .3, .04, .08); break; }   // a purple beret
    case 'vieques': { g.strokeStyle = '#c8b890'; g.lineWidth = 1; for (let k = 0; k <= 6; k++) { g.beginPath(); g.moveTo(x + w * (.15 + k * .117), y + h * .12); g.lineTo(x + w * (.25 + k * .083), y + h * .9); g.stroke(); g.beginPath(); g.moveTo(x + w * .15, y + h * (.12 + k * .13)); g.lineTo(x + w * .85, y + h * (.12 + k * .13)); g.stroke(); }
      R2('#e8e4d8', .13, .1, .74, .04); for (let k = 0; k < 4; k++) R2('#c8302a', .2 + k * .18, .86, .06, .06); break; }   // a fishing net, its floats
  }
}

/* ---------- people: each era's look, the echoes glowing faintly ---------- */
function personTex(look, echo) {
  const c = cv(32, 48), g = c.getContext('2d'), r = R(g);
  const L = {
    taino: { skin: '#a8714a', body: '#a8714a', wrap: '#e8dcc0', plume: true }, taino2: { skin: '#9a6440', body: '#9a6440', wrap: '#d8c8a0' },
    esclavo: { skin: '#4a2e1e', shirt: '#d8d0bc', pants: '#c8bca0' }, esclavo2: { skin: '#3a2418', shirt: '#c8bca0', pants: '#a89878' },
    betances: { skin: '#c48a5e', shirt: '#1a1a1e', pants: '#1a1a1e', beard: '#e8e4d8' }, mariana: { skin: '#d8aa84', dress: '#c8a040', longHair: true },
    lola: { skin: '#e0b898', dress: '#3a2a3a', bun: true }, jibaro: { skin: '#b07b52', shirt: '#e8e0d0', pants: '#c8bca0', straw: true },
    jibaro2: { skin: '#c48a5e', shirt: '#e8e4d8', pants: '#3a3a40', mustache: true }, cadete: { skin: '#b07b52', shirt: '#1a1a1e', pants: '#e8e4d8', cross: true },
    albizu: { skin: '#8a5a39', shirt: '#2a2a30', pants: '#2a2a30', hat: '#1a1a1e', mustache: true }, blanca: { skin: '#d8aa84', dress: '#e8e0d0', longHair: true },
    barbero: { skin: '#c48a5e', shirt: '#f3efe4', pants: '#3a3a40', mustache: true }, lolita: { skin: '#c9926a', dress: '#1a1a2a', scarf: true },
    lord: { skin: '#b07b52', shirt: '#2a2a2e', pants: '#3a3a40', beret: true }, cleo: { skin: '#5a3a24', shirt: '#e8dcc0', pants: '#3a3a40', afro: true },
    civil: { skin: '#b07b52', dress: '#3d9ad6', longHair: true }, pescador: { skin: '#8a5a39', shirt: '#e8e0d0', pants: '#5a4a3a', cap: '#3a5a8a' },
    joven: { skin: '#c48a5e', shirt: '#e0733c', pants: '#3a4a6a' }, sanes: { skin: '#8a5a39', shirt: '#8ab8d8', pants: '#2a3440' },
    senor: { skin: '#c48a5e', shirt: '#f3efe4', pants: '#3a3a40', gray: true }, senora: { skin: '#b07b52', dress: '#c8a0d8', gray: true },
    verano: { skin: '#8a5a39', dress: '#c8302a', longHair: true }, arturo: { skin: '#d8aa84', shirt: '#f3efe4', pants: '#5a5a5e', gray: true },
    modern: { skin: '#c9926a', shirt: '#2f6f5a', pants: '#3a4a6a' }, modern2: { skin: '#9c6a45', dress: '#e0733c', longHair: true }
  }[look] || { skin: '#b07b52', shirt: '#e8e0d0', pants: '#3a4a6a' };
  if (echo) { r('rgba(255,250,220,.25)', 4, 0, 24, 46); r('rgba(255,250,220,.15)', 2, 4, 28, 40); }
  r('rgba(0,0,0,.3)', 8, 45, 16, 3);
  if (L.dress) { r(L.dress, 8, 15, 16, 30); r(shade(L.dress, -.2), 18, 15, 6, 30); }
  else if (L.wrap) { r(L.body, 9, 15, 14, 14); r(L.wrap, 10, 28, 12, 6); r(L.body, 11, 34, 4, 11); r(L.body, 17, 34, 4, 11); }
  else { r(L.pants, 11, 30, 4, 15); r(L.pants, 17, 30, 4, 15); r(L.shirt, 9, 15, 14, 16); r(shade(L.shirt, -.2), 18, 15, 5, 16); }
  const top = L.shirt || L.dress || L.body; r(top, 6, 16, 3, 10); r(top, 23, 16, 3, 10); r(L.skin, 6, 26, 3, 3); r(L.skin, 23, 26, 3, 3);
  r(L.skin, 12, 6, 8, 9); r('#1a1a1a', 13, 9, 2, 1); r('#1a1a1a', 17, 9, 2, 1);
  const hair = L.gray ? '#c9c2b8' : '#1e1812';
  if (L.afro) r(hair, 9, 0, 14, 8); else r(hair, 11, 3, 10, 4);
  if (L.longHair) { r(hair, 10, 3, 2, 16); r(hair, 20, 3, 2, 16); }
  if (L.bun) r(hair, 14, 0, 4, 4);
  if (L.beard) r(L.beard, 12, 11, 8, 5);
  if (L.mustache) r('#2a1d14', 13, 12, 6, 1);
  if (L.plume) { r('#c8302a', 13, 0, 2, 4); r('#e8c040', 16, 0, 2, 4); r('#3a7a3a', 19, 1, 2, 3); r('#e8dcc0', 11, 4, 10, 1); }
  if (L.straw) { r('#d9c47a', 7, 4, 18, 2); r('#d9c47a', 11, 0, 10, 5); for (let x = 7; x < 25; x += 2) r('#e8d488', x, 6, 1, 2); }
  if (L.hat) { r(L.hat, 8, 4, 16, 2); r(L.hat, 11, 0, 10, 5); }
  if (L.cap) { r(L.cap, 10, 2, 12, 4); r(shade(L.cap, -.2), 8, 5, 8, 1); }
  if (L.beret) { r('#6a2a8a', 9, 1, 14, 4); r('#5a1a7a', 8, 3, 6, 2); }
  if (L.cross) { r('#f3efe4', 12, 18, 8, 6); r('#1a1a1a', 15, 18, 2, 6); r('#1a1a1a', 12, 20, 8, 2); }
  if (L.scarf) r('#e8e4d8', 10, 4, 12, 3);
  return tex(c);
}

return {
  seed: 2099,
  stageLabel: { en: 'Borikén<br>Libre', es: 'Borikén<br>Libre' },
  briefing: {
    en: 'This chapter is a dream: the one they fought for. Cross the whole island. In every place where people stood up, an echo is waiting with something to give you. Gather all fourteen mementos, take the yola from Fajardo to Vieques and back, then climb Cerro de Punta, the highest point on the island. Everyone is coming. Raise the flag.',
    es: 'Este capítulo es un sueño: el sueño por el que lucharon. Cruza la isla entera. En cada lugar donde la gente se levantó, un eco te espera con algo que darte. Reúne los catorce recuerdos, coge la yola de Fajardo a Vieques y de vuelta, y después sube al Cerro de Punta, lo más alto de la isla. Todos vienen. Alza la bandera.'
  },
  music: { intro: 'borinquena', play: 'seisMapeye', win: 'borinquena', lose: 'lament' },
  // real recordings by song name, once supplied (licensed or public domain), e.g.
  // audio: { danza: 'assets/felices-dias-1910.mp3', borinquena: 'assets/la-borinquena.mp3' },
  audio: {},
  sky: { top: '#3a5a9a', horizon: '#f0c8a0', ridges: [['#3a6a4a', 116, 10, 3]] },
  fog: { color: '#d8dcd0', near: 16, far: 52 },
  noWeapon: true, moveSpeed: 6.2,
  loadSpots: [
    ...SITES.map(s => ({ id: 'm_' + s.id, x: s.x + .2, z: s.z + 1.25, count: 1, label: { en: 'Talk to ' + (typeof s.who === 'string' ? s.who : s.who.en), es: 'Habla con ' + (typeof s.who === 'string' ? s.who : s.who.es) } })),
    { id: 'yolaGo', x: DOCK_MAIN.x, z: DOCK_MAIN.z, count: 999, label: { en: 'Take the yola to Vieques', es: 'Coge la yola a Vieques' } },
    { id: 'yolaBack', x: DOCK_VIEQUES.x, z: DOCK_VIEQUES.z, count: 999, label: { en: 'Take the yola back to the big island', es: 'Coge la yola de vuelta a la isla grande' } }
  ],
  loadMax: 999, loadOne: true, loadRadius: 1.6,
  action: { cooldown: .3, label: api => api.objective === 'flag' ? { en: 'Raise the flag', es: 'Alza la bandera' } : { en: 'Wave', es: 'Saluda' } },

  intro: {
    name: { en: 'BORIKÉN LIBRE', es: 'BORIKÉN LIBRE' },
    alt: { en: 'The island seen from its highest peak at dawn, a sky-blue flag on a pole', es: 'La isla vista desde su pico más alto al amanecer, una bandera azul celeste en un asta' },
    lines: [
      { en: 'Every chapter until now was history.', es: 'Cada capítulo hasta ahora fue historia.' },
      { en: 'This one is a dream: the one they fought for.', es: 'Este es un sueño: el sueño por el que lucharon.' },
      { en: 'Cross the island. They are waiting for you.', es: 'Cruza la isla. Te están esperando.' }
    ],
    paint: (g, w, h, U) => U.paintFlag(g, 41, 30, 66, 46, 3.2, 1.6, [45, 38, 3.4]),   // the flag in true color
    lum(x, y) {
      let v = .75 - y / 260;
      if (Math.hypot(x - 86, y - 70) < 14 && y < 70) v = .95;
      for (let x2 = 0; x2 < 120; x2++) { const h = 72 + 18 * Math.sin(x2 / 40 + .6) - 4 * Math.sin(x2 / 9); if (x === x2 && y > h) v = .22 + (y - h) * .002; }
      const gy = 72 + 18 * Math.sin(40 / 40 + .6) - 4 * Math.sin(40 / 9);   // the ground under the pole
      if (Math.abs(x - 40) < 1 && y > 30 && y < gy + 2) v = .9;                // the pole, planted in the ground
      if (y > gy - 2 && y < gy + 2 && Math.abs(x - 40) < 4 && Math.abs(x - 40) > .9 && (x + y) % 3) v = .35;   // stones at its foot
      if (x > 41 && x < 66 && y > 30 && y < 46) { const band = Math.floor((y - 30) / 3.2) % 2; v = band ? .95 : .45; if ((x - 41) < (8 - Math.abs(y - 38)) * 1.6) { v = .2; if (U.inStar(x, y, 45, 38, 3.4)) v = .99; } }
      return v;
    }
  },

  // Legend: w sea, s beach, g lowland, h the Cordillera, p a plaza, r the summit, T houses, X edge
  map: {
    W: 126, H: 44, fill: 'w', solid: 'TX', block: 'w', hidden: 'X',
    heights: { T: 1.4 },
    layout(G) {
      const { grid } = G;
      for (let z = 1; z < 43; z++) for (let x = 1; x < 125; x++) {
        const lon = LON(x), lat = LAT(z);
        if (isLand(lon, lat)) grid[z][x] = mountain(lon, lat) ? 'h' : 'g';
      }
      for (let z = 1; z < 43; z++) for (let x = 1; x < 125; x++) if (grid[z][x] === 'g' || grid[z][x] === 'h') if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => grid[z + dz][x + dx] === 'w')) grid[z][x] = 's';
      // each place: a small plaza and a few houses around it
      [...SITES, ...MEMORY].forEach(s => {
        const cx = Math.floor(s.x), cz = Math.floor(s.z);
        for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) grid[cz + dz][cx + dx] = 'p';
        if (!MEMORY.includes(s)) [[-3, -2], [3, -2], [-3, 2], [3, 2]].forEach(([dx, dz]) => { if (grid[cz + dz] && grid[cz + dz][cx + dx] && grid[cz + dz][cx + dx] !== 'w') grid[cz + dz][cx + dx] = 'T'; });
      });
      [DOCK_MAIN, DOCK_VIEQUES].forEach(d => { const cx = Math.floor(d.x), cz = Math.floor(d.z); for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) grid[cz + dz][cx + dx] = 's'; });
      // the summit of Cerro de Punta
      const sx = Math.floor(SUMMIT.x), sz = Math.floor(SUMMIT.z);
      for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) if (dx * dx + dz * dz <= 17) grid[sz + dz][sx + dx] = dx * dx + dz * dz <= 9 ? 'p' : 'r';
      // every echo stands on open plaza, never inside a house
      [...SITES, ...MEMORY].forEach(st => { const ex = Math.floor(st.x + .2), ez = Math.floor(st.z + 1.25); for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const row = G.grid[ez + dz]; if (row && 'Tg'.includes(row[ex + dx])) row[ex + dx] = 'p'; } });
      G.border('X');
    },
    wallKey(x, y, di, G) { const ch = G.grid[y][x]; if (ch === 'T') return 'T_' + ((x * 7 + y * 3) % 4); return ch + '_0'; },
    floor(g, ch, px, py, T) {
      const r = R(g);
      if (ch === 'w') { r('#3a8ab8', px, py, T, T); for (let i = 0; i < 2; i++) r('#6ab0d8', px + rnd() * 12, py + rnd() * 14, 5, 1); }
      else if (ch === 's') { r('#e8d8a8', px, py, T, T); speckle(g, T, T, '#e8d8a8', 8, .1, px, py); }
      else if (ch === 'g') { r('#5a9a4a', px, py, T, T); for (let i = 0; i < 5; i++) r(['#4a8a3a', '#6aaa5a', '#5a8a3a'][i % 3], px + rnd() * 13, py + rnd() * 13, 3, 2); }
      else if (ch === 'h') { r('#3a7a3a', px, py, T, T); for (let i = 0; i < 6; i++) r(['#2f6a2f', '#4a8a42', '#2a5a2a'][i % 3], px + rnd() * 13, py + rnd() * 13, 3, 3); }
      else if (ch === 'p') { r('#c8c0b0', px, py, T, T); r('#b8b0a0', px, py, T, 1); r('#b8b0a0', px, py, 1, T); }
      else if (ch === 'r') { r('#8a8a6a', px, py, T, T); for (let i = 0; i < 4; i++) r(['#6a7a4a', '#9a9a7a'][i % 2], px + rnd() * 12, py + rnd() * 12, 3, 2); }
      else r('#3a8ab8', px, py, T, T);
    }
  },

  textures() {
    const T = {};
    ['#f0c8a0', '#a8d0e8', '#f0e070', '#e8a8c8'].forEach((col, i) => { const c = cv(32, 32), g = c.getContext('2d'), r = R(g); r(col, 0, 0, 32, 32); r('#f3efe4', 0, 0, 32, 3); [4, 20].forEach(x => r('#3a5a8a', x, 8, 8, 10)); r('#5a3a22', 13, 18, 6, 14); T['T_' + i] = tex(c); });
    T.X_0 = T.T_0;
    { const c = cv(16, 128), g = c.getContext('2d');
      for (let y = 0; y < 128; y++) { const v = Math.pow(y / 127, 1.6); for (let x = 0; x < 16; x++) { const e = 1 - Math.abs(x - 7.5) / 8, a = v * e * e * .85; g.fillStyle = `rgba(255,238,175,${a.toFixed(3)})`; g.fillRect(x, y, 1, 1); } }
      const core = g.createLinearGradient(0, 0, 0, 128); core.addColorStop(0, 'rgba(255,255,235,0)'); core.addColorStop(1, 'rgba(255,255,235,.55)'); g.fillStyle = core; g.fillRect(7, 0, 2, 128);
      T.beam = tex(c); }
    // the island's trees: royal palms on the coasts, flamboyanes and ceibas in the lowlands, forest on the Cordillera
    { const c = cv(32, 64), g = c.getContext('2d'), r = R(g); r('#a89a7a', 15, 14, 3, 50); r('#3a7a3a', 14, 10, 5, 6); g.strokeStyle = '#2f6a2f'; g.lineWidth = 2; [[-14, 6], [-10, -2], [-4, -8], [4, -8], [10, -2], [14, 6]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(16, 12); g.quadraticCurveTo(16 + dx * .5, 12 + dy - 4, 16 + dx, 12 + dy + 6); g.stroke(); }); T.palma = tex(c); }
    { const c = cv(48, 40), g = c.getContext('2d'), r = R(g); r('#4a3424', 22, 20, 4, 20); for (let i = 0; i < 70; i++) { g.fillStyle = i % 4 ? '#d8402a' : '#3a7a3a'; g.beginPath(); g.arc(24 + (rnd() - .5) * 44, 12 + (rnd() - .5) * 14, 2 + rnd() * 2, 0, 7); g.fill(); } T.flamboyan = tex(c); }
    { const c = cv(48, 48), g = c.getContext('2d'), r = R(g); r('#8a8478', 21, 18, 6, 30); for (let i = 0; i < 60; i++) { g.fillStyle = ['#2f6a2f', '#3a7a3a', '#4a8a42'][i % 3]; g.beginPath(); g.arc(24 + (rnd() - .5) * 46, 12 + (rnd() - .5) * 14, 2.5 + rnd() * 3, 0, 7); g.fill(); } T.ceiba = tex(c); }
    { const c = cv(32, 40), g = c.getContext('2d'), r = R(g); r('#3a2a1c', 15, 24, 3, 16); for (let i = 0; i < 50; i++) { g.fillStyle = ['#1e4a24', '#2a5a2e', '#24502a'][i % 3]; g.beginPath(); g.arc(16 + (rnd() - .5) * 26, 14 + (rnd() - .5) * 22, 2 + rnd() * 3, 0, 7); g.fill(); } T.monte = tex(c); }
    // a yola at each dock, candles for María's dead, the flag
    { const c = cv(40, 16), g = c.getContext('2d'), r = R(g); r('#2f6fb8', 4, 6, 32, 6); r('#f3efe4', 6, 4, 28, 2); r('#c8302a', 2, 8, 4, 3); T.yola = tex(c); }
    { const c = cv(8, 12), g = c.getContext('2d'), r = R(g); r('#f3efe4', 3, 5, 2, 7); r('#ffd060', 3, 2, 2, 3); r('rgba(255,220,120,.4)', 1, 0, 6, 6); T.vela = tex(c); }
    { const c = cv(64, 40), g = c.getContext('2d'), r = R(g); for (let k = 0; k < 5; k++) r(k % 2 ? '#f3efe4' : '#c8302a', 0, k * 8, 64, 8);
      g.fillStyle = '#5aa8e0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(30, 20); g.lineTo(0, 40); g.closePath(); g.fill();
      g.fillStyle = '#f3efe4'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? 2.6 : 6; g.lineTo(10 + Math.cos(a) * d, 20 + Math.sin(a) * d); } g.fill(); T.bandera = tex(c); }
    const looks = ['taino', 'taino2', 'esclavo', 'esclavo2', 'betances', 'mariana', 'lola', 'jibaro', 'jibaro2', 'cadete', 'albizu', 'blanca', 'barbero', 'lolita', 'lord', 'cleo', 'civil', 'pescador', 'joven', 'sanes', 'senor', 'senora', 'verano', 'arturo', 'modern', 'modern2'];
    looks.forEach(l => { T['h_' + l] = personTex(l, false); T['e_' + l] = personTex(l, true); });
    return T;
  },
  decor: (() => {
    const out = [], near = (x, z) => [...SITES, ...MEMORY].some(s => Math.hypot(s.x - x, s.z - z) < 3.2) || Math.hypot(SUMMIT.x - x, SUMMIT.z - z) < 6;
    let seed = 7; const rr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 2600 && out.length < 230; i++) {
      const x = 2 + rr() * 122, z = 2 + rr() * 40, lon = LON(x - .5), lat = LAT(z - .5);
      if (!isLand(lon, lat) || near(x, z)) continue;
      const coast = !isLand(lon + .03, lat) || !isLand(lon - .03, lat) || !isLand(lon, lat + .03) || !isLand(lon, lat - .03);
      if (coast) out.push({ tex: 'palma', x, z, w: 1.4, h: 3.2 });
      else if (mountain(lon, lat)) out.push({ tex: 'monte', x, z, w: 2, h: 2.6 });
      else out.push({ tex: rr() < .35 ? 'flamboyan' : 'ceiba', x, z, w: 2.6, h: 2.4 });
    }
    // candles for María's dead, all around the summit
    for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, d = 4.3 + (k % 3) * .25; out.push({ tex: 'vela', x: SUMMIT.x + Math.cos(a) * d, z: SUMMIT.z + Math.sin(a) * d, w: .25, h: .35 }); }
    out.push({ tex: 'yola', x: DOCK_MAIN.x + 1.6, z: DOCK_MAIN.z, w: 1.6, h: .6 }, { tex: 'yola', x: DOCK_VIEQUES.x - 1.6, z: DOCK_VIEQUES.z, w: 1.6, h: .6 });
    return out;
  })(),

  setup(api) {
    const { P3 } = api;
    P3.box({ x: SUMMIT.x, z: SUMMIT.z, w: .1, h: 5.2, d: .1, color: '#d8d4c8' });
    SITES.forEach(st => { beams[st.id] = api.soften(api.makeSprite(api.wallTex('beam'), .5, 7, st.x + .2, st.z + 1.25, 0)); api.makeSprite(api.wallTex('e_' + st.look), .7, 1.05, st.x + .2, st.z + 1.25); });
    flagSprite = api.makeSprite(api.wallTex('bandera'), 1.6, 1.0, SUMMIT.x + .82, SUMMIT.z, .3);
    // everyone, in rings around the pole, hidden until they arrive
    heroSprites = HEROES.map((h, i) => { const ring = i < 12 ? 2.2 : i < 24 ? 3.2 : 4.2, n = i < 12 ? 12 : i < 24 ? 12 : HEROES.length - 24, k = i < 12 ? i : i < 24 ? i - 12 : i - 24;
      const a = Math.PI / 2 + (k / n) * Math.PI * 2; const s = api.makeSprite(api.wallTex('h_' + h[2]), .7, 1.05, SUMMIT.x + Math.cos(a) * ring, SUMMIT.z + Math.sin(a) * ring); s.visible = false; return s; });
  },
  reset(api) { got = 0; revealed = 0; taken.clear(); Object.values(beams).forEach(b => { b.visible = true; }); heroSprites.forEach(s => { s.visible = false; }); if (flagSprite) flagSprite.position.y = .3 + .5; },
  onLoad(l, api) {
    api.setCarry(0);
    if (l.id === 'yolaGo') { api.teleport(DOCK_VIEQUES.x - .8, DOCK_VIEQUES.z, Math.PI / 2); api.say({ en: 'The yola crosses the passage. Vieques.', es: 'La yola cruza el pasaje. Vieques.' }); return; }
    if (l.id === 'yolaBack') { api.teleport(DOCK_MAIN.x - .8, DOCK_MAIN.z, -Math.PI / 2); api.say({ en: 'Back across the water to Fajardo.', es: 'De vuelta sobre el agua a Fajardo.' }); return; }
    const s = SITES.find(s => 'm_' + s.id === l.id); if (!s) return;
    taken.add(s.id); if (beams[s.id]) beams[s.id].visible = false; got++;
    // they speak, and hand you the memento: one moment, on a still card
    const who = typeof s.who === 'string' ? { en: s.who, es: s.who } : s.who, cap = v => v.charAt(0).toUpperCase() + v.slice(1);
    api.showCard({ title: { en: cap(s.item.en), es: cap(s.item.es) }, sub: { en: `${who.en} · ${t2(s.place, 'en')} · ${got}/${SITES.length}`, es: `${who.es} · ${t2(s.place, 'es')} · ${got}/${SITES.length}` }, text: s.line,
      draw: (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3a6a'); gr.addColorStop(1, '#f0c8a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,240,190,.25)'; g.beginPath(); g.arc(w / 2, h / 2, h * .45, 0, 7); g.fill(); drawItem(g, s.id, w * .25, h * .1, w * .5, h * .8); },
      onClose: () => { if (api.objective === 'mementos' && got >= SITES.length) api.complete(); } });
  },

  onTick(dt, api) {
    const tb = performance.now() / 1000; Object.values(beams).forEach((b, i) => { if (!b.visible) return; b.material.opacity = .6 + .4 * Math.sin(tb * 1.3 + i); b.scale.x = .5 + .08 * Math.sin(tb * 2.1 + i * 1.7); });
    if (api.objective !== 'mementos') return;
    // on Vieques, the nearest thing is the Vieques echo or the yola home; on the big island, Vieques is reached by the yola
    const onVieques = api.px > X(-65.62);
    let best = null, bd = 1e9;
    SITES.forEach(s => { if (taken.has(s.id)) return; const sv = s.id === 'vieques'; if (sv !== onVieques) return; const d = Math.hypot(s.x - api.px, s.z - api.pz); if (d < bd) { bd = d; best = s; } });
    if (!best) best = onVieques ? DOCK_VIEQUES : (!taken.has('vieques') ? DOCK_MAIN : null);
    if (best) { GATHER.x = best.x; GATHER.z = best.z; }
  },
  drawWeapon(g, { bx, by, kick }) {
    const r = R(g), ox = bx | 0, oy = by | 0, skin = '#b07b52';
    if (api.objective === 'flag') { const k = kick > .3 ? 5 : 0; r('#d8d4c8', 50 + ox, 0 + oy - k, 3, 66); r(skin, 46 + ox, 30 + oy - k, 12, 10); r(skin, 46 + ox, 52 + oy, 12, 10); return; }
    // a mochila that fills as the mementos come: a cemí, a flag, a star, a lamp...
    r('#7a5a3a', 12 + ox, 46 + oy, 30, 22); r('#5a3a22', 12 + ox, 46 + oy, 30, 3);
    const have = SITES.filter(s => taken.has(s.id)).slice(-6);
    have.forEach((s, k) => drawItem(g, s.id, 8 + k * 9 + ox, 32 - (k % 2) * 4 + oy, 11, 13));
    r(skin, 22 + ox, 58 + oy, 10, 8); r(skin, 62 + ox, 56 + oy, 12, 10);
  },
  hudRight: c => api.objective === 'mementos' ? { label: { en: 'Mementos', es: 'Recuerdos' }, value: `${got}/${SITES.length}` } : { label: { en: 'Cerro de Punta', es: 'Cerro de Punta' }, value: '1,338 m' },

  start: { x: 57.5, z: 12.5, yaw: Math.PI / 2, ammo: 0 },
  enemyTypes: {}, enemies: [], pickups: [],

  npcs: [
    ...MEMORY.map(s => ({ id: 'e_' + s.id, x: s.x + .2, z: s.z + 1.25, name: s.who, draw: () => personTex(s.look, true), lines: s.lines || [s.line], card: s.card }))
  ],

  objectives: [
    { id: 'mementos', type: 'custom', target: GATHER,
      how: { en: 'Walk to each beam of light and talk to the person there (E, or the button that appears). They give you a memento. For Vieques, take the yola at the Fajardo dock.', es: 'Camina a cada rayo de luz y habla con la persona que está ahí (E, o el botón que aparece). Te da un recuerdo. Para Vieques, coge la yola en el muelle de Fajardo.' },
      text: { en: 'Cross the island and gather the mementos', es: 'Cruza la isla y reúne los recuerdos' },
      sub: c => ({ en: `${got}/${SITES.length}. The compass points to the nearest echo. The yola to Vieques leaves from Fajardo.`, es: `${got}/${SITES.length}. La brújula apunta al eco más cercano. La yola a Vieques sale de Fajardo.` }),
      done: { en: 'You carry them all. Now climb Cerro de Punta, in the middle of the Cordillera. Everyone is coming.', es: 'Los llevas todos. Ahora sube al Cerro de Punta, en el medio de la Cordillera. Todos vienen.' } },
    { id: 'summit', type: 'reach', target: SUMMIT, r: 2.4,
      text: { en: 'Climb Cerro de Punta', es: 'Sube al Cerro de Punta' }, sub: { en: 'The highest point on the island', es: 'Lo más alto de la isla' },
      done: { en: 'The whole island below you, the sea all around. The candles are lit. Raise the flag, and they will come.', es: 'La isla entera abajo, el mar alrededor. Las velas están prendidas. Alza la bandera, y vendrán.' },
      onDone(api) { api.playMusic('danza', true); } },
    { id: 'flag', type: 'hold', target: SUMMIT, r: 2.6, seconds: 5, press: HEROES.length, pressSound: 'rope',
      text: { en: 'Raise the flag', es: 'Alza la bandera' },
      sub: c => ({ en: `They are arriving: ${Math.round(c.progress * 100)}%`, es: `Están llegando: ${Math.round(c.progress * 100)}%` }),
      onBegin(api) { revealed = 0; },
      onPress(p, api) {
        if (flagSprite) flagSprite.position.y = .8 + p * 4.0;
        const want = Math.min(HEROES.length, Math.round(p * HEROES.length));
        while (revealed < want) { const h = HEROES[revealed]; heroSprites[revealed].visible = true; const nm = typeof h[0] === 'string' ? { en: h[0], es: h[0] } : h[0];
          api.say({ en: nm.en + (h[1] ? ' · ' + h[1] : ''), es: nm.es + (h[1] ? ' · ' + h[1] : '') }); revealed++; }
        if (p >= .999) api.playMusic('borinquena', true);
      } }
  ],

  victory: {
    caption: { en: 'Cerro de Punta. Dawn.', es: 'Cerro de Punta. Amanecer.' },
    alt: { en: 'At dawn on the highest peak of Puerto Rico, a crowd from every era stands beneath a sky-blue Puerto Rican flag, the whole island and the sea spread out below', es: 'Al amanecer en el pico más alto de Puerto Rico, una multitud de todas las épocas bajo una bandera azul celeste de Puerto Rico, la isla entera y el mar abajo' },
    title: { en: 'BORIKÉN LIBRE', es: 'BORIKÉN LIBRE' },
    text: {
      en: 'This was a dream. The struggle is not finished, and no one can say how it will end. But every person on that mountain was real, and every one of them gave something so that Puerto Rico could decide its own future: Agüeybaná II and the Taíno of Guaynía · Marcos Xiorro, Mario, and Narciso · Ramón Emeterio Betances, Mariana Bracetti, Manuel Rojas, and Lola Rodríguez de Tió · Fidel Vélez and Águila Blanca · the children of Carlisle · the dead of Río Piedras and of Ponce · Pedro Albizu Campos · Blanca Canales, Heriberto Castro, the dead of Utuado, and Vidal Santiago Díaz · Lolita Lebrón · Felipe Luciano, Gloria Cruz, Cleo Silvers, the Young Lords, and Carmen Rodríguez · the people of Culebra · the occupiers of the Statue of Liberty · Arnaldo Darío Rosado and Carlos Soto Arriví · Carlos "Taso" Zenón, Ángel Rodríguez Cristóbal, Ismael Guadalupe, and David Sanes · the 4,645 of María · the people of the Verano · everyone still in the street · the jíbaros, always. ¡Que viva Puerto Rico libre!',
      es: 'Esto fue un sueño. La lucha no ha terminado, y nadie puede decir cómo va a acabar. Pero cada persona en esa montaña fue real, y cada una dio algo para que Puerto Rico pudiera decidir su propio futuro: Agüeybaná II y los taínos de Guaynía · Marcos Xiorro, Mario y Narciso · Ramón Emeterio Betances, Mariana Bracetti, Manuel Rojas y Lola Rodríguez de Tió · Fidel Vélez y Águila Blanca · los niños de Carlisle · los muertos de Río Piedras y de Ponce · Pedro Albizu Campos · Blanca Canales, Heriberto Castro, los muertos de Utuado y Vidal Santiago Díaz · Lolita Lebrón · Felipe Luciano, Gloria Cruz, Cleo Silvers, los Young Lords y Carmen Rodríguez · el pueblo de Culebra · los ocupantes de la Estatua de la Libertad · Arnaldo Darío Rosado y Carlos Soto Arriví · Carlos "Taso" Zenón, Ángel Rodríguez Cristóbal, Ismael Guadalupe y David Sanes · los 4,645 de María · el pueblo del Verano · todos los que siguen en la calle · los jíbaros, siempre. ¡Que viva Puerto Rico libre!'
    },
    source: { en: 'Every name here comes from the chapters and Memoria of this game, and their sources.', es: 'Cada nombre aquí viene de los capítulos y la Memoria de este juego, y de sus fuentes.' },
    // photographs from around the island, to show after the still; add { src: 'assets/slides/xx.jpg', caption: { en, es } }
    slides: [],
    // after the names: the slideshow of photographs, then the art of every chapter
    slideshowAfter: true,
    // the closing credits, after the slideshow
    credits: {
      roles: [
        [{ en: 'Creator', es: 'Creador' }, 'Miguel Angel Torres Vega'],
        [{ en: 'Co-creator', es: 'Co-creadora' }, 'Mia Torres'],
        [{ en: 'Co-creator', es: 'Co-creadora' }, 'Luna Torres']
      ],
      sections: [
        { title: { en: 'In memory and in honor', es: 'En memoria y en honor' },
          lines: [{ en: 'Every person named in this game, and the many whose names were never written down.', es: 'Cada persona nombrada en este juego, y las muchas cuyos nombres nunca se escribieron.' }] },
        { title: { en: 'History', es: 'Historia' },
          lines: [{ en: 'Each chapter\'s history card names its sources: historians, journalists, archives, and the communities who kept these stories alive.', es: 'La tarjeta de historia de cada capítulo nombra sus fuentes: historiadores, periodistas, archivos, y las comunidades que mantuvieron vivas estas historias.' }] },
        { title: { en: 'Music', es: 'Música' },
          lines: [{ en: 'Original compositions in the traditions of Puerto Rico: areíto, bomba, plena, seis, aguinaldo, danza, bolero, nueva canción, salsa, and reggaetón.', es: 'Composiciones originales en las tradiciones de Puerto Rico: areíto, bomba, plena, seis, aguinaldo, danza, bolero, nueva canción, salsa y reggaetón.' },
            { en: 'La Borinqueña, by Félix Astol Artés (1867), public domain.', es: 'La Borinqueña, de Félix Astol Artés (1867), dominio público.' }] },
        { title: { en: 'Images', es: 'Imágenes' },
          lines: [{ en: 'Photographs credited where they appear. Hurricane María satellite image courtesy of NASA/NOAA.', es: 'Fotografías acreditadas donde aparecen. Imagen satelital del huracán María cortesía de NASA/NOAA.' }] },
        { title: { en: 'Built with', es: 'Hecho con' },
          lines: [{ en: 'three.js (MIT License).', es: 'three.js (Licencia MIT).' }] }
      ],
      dedication: { en: 'Dedicated to everyone, past and present, who has fought for the cause. ¡Viva Borikén Libre!', es: 'Dedicado a todos, del pasado y del presente, que han luchado por la causa. ¡Viva Borikén Libre!' },
      copyright: { en: '© 2026 Miguel Angel Torres Vega. All rights reserved. Retrolución: Borikén Libre and its original artwork, music, and text may not be reproduced or distributed without permission. Historical quotations and public-domain works belong to their sources.', es: '© 2026 Miguel Angel Torres Vega. Todos los derechos reservados. Retrolución: Borikén Libre y su arte, música y textos originales no pueden reproducirse ni distribuirse sin permiso. Las citas históricas y las obras de dominio público pertenecen a sus fuentes.' },
      site: 'www.migztorres.com'
    },
    draw(g, U) {
      const W2 = 192, H2 = 120, r = R(g); U.reseed(1868);
      ['#3a4a8a', '#7a6a9a', '#c88a8a', '#f0b088', '#f8d8a0'].forEach((c, i) => r(c, 0, i * 9, W2, 9));
      g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(150, 46, 11, Math.PI, 0); g.fill();
      // the sea, and the island spread out below, mountains falling to the coasts
      r('#5a90b8', 0, 46, W2, 16); for (let i = 0; i < 20; i++) r('#a8d0e8', U.rnd() * W2, 48 + U.rnd() * 12, 6, 1);
      for (let x = 0; x < W2; x++) { const y = 54 - 6 * Math.sin(x / 30 + 1) - 2 * Math.sin(x / 7); r('#4a7a4a', x, y, 1, 14); r('#3a6a3a', x, y + 6, 1, 10); }
      // the summit, the crowd from every era, the pole and the flag
      for (let x = 0; x < W2; x++) { const y = 78 + Math.abs(x - 96) * .12; r('#2a3a2a', x, y, 1, H2 - y); }
      for (let i = 0; i < 40; i++) { const x = 6 + i * 4.6, y = 84 + (i % 3) * 7 + Math.abs(x - 96) * .1; r(['#e8e0d0', '#1a1a1e', '#c8a040', '#a8714a', '#2a2a2e', '#3d9ad6', '#c8302a', '#f3efe4'][i % 8], x, y, 4, 12); r(['#a8714a', '#4a2e1e', '#d8aa84', '#b07b52', '#8a5a39'][i % 5], x, y - 4, 4, 4);
        if (i % 5 === 0) r('#d9c47a', x - 1, y - 5, 6, 2); if (i % 7 === 3) r('#6a2a8a', x, y - 5, 4, 2); if (i % 9 === 4) { r('#c8302a', x + 1, y - 7, 1, 3); r('#e8c040', x + 2, y - 7, 1, 3); }
        if (i % 6 === 2) r('#ffd060', x + 4, y - 2, 1, 2); }
      r('#e8e4d8', 95, 18, 2, 66);
      for (let k = 0; k < 5; k++) r(k % 2 ? '#f3efe4' : '#c8302a', 97, 18 + k * 4.4, 40, 4.4);
      g.fillStyle = '#5aa8e0'; g.beginPath(); g.moveTo(97, 18); g.lineTo(116, 29); g.lineTo(97, 40); g.closePath(); g.fill();
      g.fillStyle = '#f3efe4'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? 1.6 : 3.8; g.lineTo(103 + Math.cos(a) * d, 29 + Math.sin(a) * d); } g.fill();
    }
  },
  defeat: { title: { en: 'REST', es: 'DESCANSA' }, text: { en: 'Try again.', es: 'Inténtalo otra vez.' } }
};
});
