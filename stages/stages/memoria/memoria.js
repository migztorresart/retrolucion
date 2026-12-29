/* Memoria: interludes of remembrance. Not stages; told, not played. Each has a symbolic portrait,
   a still, and a history card with its sources. No graphic images: the stills show places and objects.
   To use a photograph for any portrait, add portrait: window.SOME_IMAGE (see stages/1950-jayuya/portrait.js). */
(() => {
const NOTE = { en: 'Memoria. This is not a stage. It is a remembrance.', es: 'Memoria. Esto no es una etapa. Es un recuerdo.' };
function memoria(id, m) {
  Retro.stage(id, api => ({
    interlude: true, memoria: true, music: { intro: 'lament' },
    intro: { name: m.name, alt: m.portraitAlt, portrait: m.portrait && window[m.portrait], aspect: m.aspect && window[m.aspect], credit: m.credit, lum: m.lum, lines: [...m.lines, NOTE] },
    victory: { caption: m.caption, alt: m.stillAlt, title: m.title || m.name, text: m.text, source: m.source, draw: m.draw }
  }));
}
// drawing helpers for the stills (192 x 120)
const P = g => (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const bands = (g, cols, y0, h) => cols.forEach((c, i) => P(g)(c, 0, y0 + i * h, 192, h + 1));
const ridge = (g, col, base, amp, f, ph) => { for (let x = 0; x < 192; x++) { const t = x / 192 * Math.PI * 2; P(g)(col, x, base - amp - amp * (.6 * Math.sin(t * f + ph) + .4 * Math.sin(t * f * 2.3 + ph)), 1, 120); } };
const near = (a, b, d) => Math.abs(a - b) < d;
// is (x, y) inside the polygon given as a flat list of points?
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const xi = P[i], yi = P[i + 1], xj = P[j], yj = P[j + 1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; };
// a Navy jet of the early 1970s seen from the side, nose to the right: pointed fuselage, canopy, swept wing, tall swept fin
const jet = (x, y, ox, oy) => {
  const X = x - ox, Y = y - oy;
  if (inPoly(X, Y, [-20, -1.6, 12, -1.8, 22, 0, 12, 1.8, -20, 1.8, -22, 0])) return .14;      // fuselage and nose
  if (inPoly(X, Y, [3, -1.6, 7, -4.2, 13, -3.6, 16, -1.6])) return .3;                       // the canopy
  if (inPoly(X, Y, [-4, .8, 8, .8, -6, 8.5, -12, 8.5])) return .12;                          // the swept wing, angled down toward us
  if (inPoly(X, Y, [-21, -1, -12, -1, -18, -10, -23, -10])) return .12;                      // the tall swept tail fin
  if (inPoly(X, Y, [-22, .5, -13, .5, -19, 4, -25, 4])) return .16;                          // the tailplane
  if (X < -22 && X > -60 && Math.abs(Y + (X + 22) * .12) < .7) return .82;                   // a faint contrail behind it
  return null;
};

/* 1898. Carlisle */
memoria('m-1898-carlisle', {
  name: 'CARLISLE',
  lines: [
    { en: 'After the U.S. took Puerto Rico in 1898, the colonial education department sent Puerto Rican children to a boarding school in Pennsylvania.',
      es: 'Después de que Estados Unidos tomó Puerto Rico en 1898, el departamento de educación colonial envió niños puertorriqueños a un internado en Pensilvania.' },
    { en: 'It was the Carlisle Indian Industrial School, built to strip Native American children of their languages and cultures.',
      es: 'Era la Escuela Industrial India de Carlisle, creada para arrancarles a los niños indígenas sus lenguas y sus culturas.' }
  ],
  portraitAlt: { en: 'A school building with a cupola against a pale sky', es: 'Un edificio escolar con cúpula contra un cielo pálido' },
  lum: (x, y) => { let v = .85 - y / 300; if (y > 55 && x > 14 && x < 106) v = .3 + ((x % 14 > 4 && x % 14 < 10 && (y % 18) > 6 && (y % 18) < 14) ? .45 : 0); if (x > 48 && x < 72 && y > 34 && y <= 55) v = .28; if (near(x, 60, 4) && y > 22 && y <= 34) v = .22; if (y > 100) v = .45 + ((x + y) % 3) * .03; return v; },
  caption: { en: 'Carlisle, Pennsylvania. 1898–1902.', es: 'Carlisle, Pensilvania. 1898–1902.' },
  stillAlt: { en: 'Brick school buildings on a lawn, a line of children in uniforms, a U.S. flag on a pole', es: 'Edificios escolares de ladrillo sobre un césped, una fila de niños en uniforme, una bandera de EE. UU. en un asta' },
  text: {
    en: 'Between 1898 and 1902, dozens of Puerto Rican children were sent to the Carlisle Indian Industrial School in Pennsylvania, as part of the U.S. campaign to Americanize the island; one recent study counts nearly 200 Puerto Rican students in all. The school had been founded to erase Native American cultures. Many poor families, with no schools of their own, had begged officials to send their children. At Carlisle they were drilled in English, trades, and American customs. One of them later wrote that he had become "an Indian in spite of myself."',
    es: 'Entre 1898 y 1902, decenas de niños puertorriqueños fueron enviados a la Escuela Industrial India de Carlisle, en Pensilvania, como parte de la campaña de Estados Unidos para americanizar la isla; un estudio reciente cuenta casi 200 estudiantes puertorriqueños en total. La escuela se había fundado para borrar las culturas indígenas. Muchas familias pobres, sin escuelas propias, habían suplicado que enviaran a sus hijos. En Carlisle los entrenaron en inglés, oficios y costumbres estadounidenses. Uno de ellos escribió después que se había vuelto "indio a pesar mío".'
  },
  source: { en: 'Carlisle Indian School Digital Resource Center, Dickinson College; Pablo Navarro-Rivera, Centro Journal (2006); Juan José Osuna, "An Indian in Spite of Myself" (1932).',
            es: 'Carlisle Indian School Digital Resource Center, Dickinson College; Pablo Navarro-Rivera, Centro Journal (2006); Juan José Osuna, "An Indian in Spite of Myself" (1932).' },
  draw(g) { const r = P(g);
    bands(g, ['#9fb8c8', '#b0c4cc', '#c4d0cc', '#d4d8c8'], 0, 14);
    [[8, 30, 60], [76, 24, 44], [126, 34, 60]].forEach(([x, y, w]) => { r('#8a4a3a', x, y, w, 80 - y); r('#6b3a2e', x, y, w, 3); for (let wx = x + 4; wx < x + w - 6; wx += 9) for (let wy = y + 8; wy < 74; wy += 14) { r('#efe8d8', wx, wy, 6, 9); r('#3a3028', wx + 1, wy + 1, 4, 7); } });
    r('#8a4a3a', 92, 10, 12, 14); r('#efe8d8', 90, 8, 16, 3); r('#efe8d8', 96, 2, 4, 6);
    r('#5d8a3c', 0, 80, 192, 40); for (let i = 0; i < 200; i++) r('#4f7a34', Math.random() * 192, 80 + Math.random() * 40, 2, 1);
    r('#d9d2c4', 178, 20, 2, 62); for (let k = 0; k < 7; k++) r(k % 2 ? '#f3efe4' : '#b8322c', 180, 22 + k * 2, 14, 2); r('#2f3f6a', 180, 22, 6, 7);
    for (let i = 0; i < 14; i++) { const x = 30 + i * 9; r('#2a2f3a', x, 92, 6, 14); r('#b07b52', x + 1, 86, 4, 5); r('#1e2230', x, 85, 6, 2); r('#2a2f3a', x + 1, 106, 2, 6); r('#2a2f3a', x + 3, 106, 2, 6); }
  }
});

/* 1935. Río Piedras */
memoria('m-1935-rio-piedras', {
  name: 'RÍO PIEDRAS, 1935',
  lines: [
    { en: 'October 24, 1935. Río Piedras, near the University of Puerto Rico.', es: '24 de octubre de 1935. Río Piedras, cerca de la Universidad de Puerto Rico.' },
    { en: 'Police confronted a car carrying young Nationalists.', es: 'La policía interceptó un carro en el que iban jóvenes nacionalistas.' }
  ],
  portraitAlt: { en: 'A streetlamp glowing in the dark', es: 'Un farol encendido en la oscuridad' },
  lum: (x, y) => { const d = Math.hypot(x - 60, y - 34); let v = .1 + Math.max(0, .85 - d / 40); if (near(x, 60, 2) && y > 40) v = .18; if (y > 104) v = .2; return Math.min(1, v); },
  caption: { en: 'Río Piedras. October 24, 1935.', es: 'Río Piedras. 24 de octubre de 1935.' },
  stillAlt: { en: 'A dark street at night under a streetlamp, a 1930s car with its door open', es: 'Una calle oscura de noche bajo un farol, un carro de los años treinta con la puerta abierta' },
  text: {
    en: 'On October 24, 1935, police in Río Piedras opened fire on Nationalists near the University of Puerto Rico, killing four of them. The Insular Police was commanded by Colonel E. Francis Riggs, an American. Pedro Albizu Campos called the killings a massacre. Months later, in February 1936, two young Nationalists, Hiram Rosado and Elías Beauchamp, killed Riggs; they were arrested and shot to death inside police headquarters.',
    es: 'El 24 de octubre de 1935, la policía en Río Piedras abrió fuego contra nacionalistas cerca de la Universidad de Puerto Rico y mató a cuatro de ellos. La Policía Insular estaba bajo el mando del coronel E. Francis Riggs, un estadounidense. Pedro Albizu Campos llamó a los asesinatos una masacre. Meses después, en febrero de 1936, dos jóvenes nacionalistas, Hiram Rosado y Elías Beauchamp, mataron a Riggs; fueron arrestados y muertos a tiros dentro del cuartel general de la policía.'
  },
  source: { en: 'Histories of the Nationalist Party; Nelson A. Denis, War Against All Puerto Ricans (2015).', es: 'Historias del Partido Nacionalista; Nelson A. Denis, War Against All Puerto Ricans (2015).' },
  draw(g) { const r = P(g);
    bands(g, ['#0d1526', '#111a2e', '#152038', '#1a2640'], 0, 18);
    [[0, 30, 50], [52, 40, 40], [140, 26, 52]].forEach(([x, y, w]) => { r('#1e2638', x, y, w, 80 - y); for (let wx = x + 5; wx < x + w - 5; wx += 12) r('#2a3448', wx, y + 10, 6, 10); });
    const grd = g.createRadialGradient(110, 30, 2, 110, 30, 60); grd.addColorStop(0, 'rgba(255,230,160,.6)'); grd.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = grd; g.fillRect(40, 0, 140, 110);
    r('#2a2a2a', 109, 30, 3, 56); r('#fff2c0', 105, 26, 11, 6);
    r('#2a2e34', 0, 80, 192, 40); r('#3a3e44', 0, 80, 192, 2); r('rgba(255,230,160,.18)', 70, 84, 80, 30);
    r('#141414', 58, 82, 50, 14); r('#141414', 66, 74, 30, 10); r('#2a2f36', 70, 76, 10, 7); r('#2a2f36', 82, 76, 10, 7);
    r('#0a0a0a', 62, 94, 10, 10); r('#0a0a0a', 94, 94, 10, 10); r('#141414', 108, 78, 3, 16); r('#cfc8b0', 108, 84, 1, 6);
  }
});

/* 1937. La Operación */
memoria('m-1937-operacion', {
  name: 'LA OPERACIÓN',
  lines: [
    { en: 'In 1937, Law 116 legalized sterilization in Puerto Rico and created a eugenics board.', es: 'En 1937, la Ley 116 legalizó la esterilización en Puerto Rico y creó una junta de eugenesia.' },
    { en: 'For decades, the operation was promoted to women across the island.', es: 'Por décadas, la operación se promovió entre las mujeres de toda la isla.' }
  ],
  portraitAlt: { en: 'An empty hospital bed beneath a window', es: 'Una cama de hospital vacía bajo una ventana' },
  lum: (x, y) => { let v = .78 - y / 500; if (x > 40 && x < 80 && y > 14 && y < 44) v = .95; if ((near(x, 60, 1) && y > 14 && y < 44) || (near(y, 29, 1) && x > 40 && x < 80)) v = .6; if (y > 70 && y < 82 && x > 14 && x < 106) v = .92; if ((near(x, 16, 2) || near(x, 104, 2)) && y > 58 && y < 108) v = .25; if (near(y, 84, 1) && x > 14 && x < 106) v = .3; return v; },
  caption: { en: 'Puerto Rico. 1937 to the 1970s.', es: 'Puerto Rico. De 1937 a los años setenta.' },
  stillAlt: { en: 'A hospital ward with a row of empty white beds, light from a window, a single red flower on one bed', es: 'Una sala de hospital con una fila de camas blancas vacías, luz de una ventana, una flor roja sobre una cama' },
  text: {
    en: 'Law 116, passed in 1937, legalized sterilization and created a eugenics board, and the procedure was promoted and paid for as population control. A 1965 survey found that about one-third of Puerto Rican mothers between 20 and 49 had been sterilized, one of the highest rates in the world. Many women were never told that "la operación" was permanent. In the 1950s, Puerto Rican women were also among the first test subjects for the birth control pill. Historians debate how much was coercion and how much was choice among very few options; the scale is not in dispute.',
    es: 'La Ley 116, aprobada en 1937, legalizó la esterilización y creó una junta de eugenesia, y el procedimiento se promovió y se pagó como control de población. Una encuesta de 1965 encontró que cerca de un tercio de las madres puertorriqueñas entre 20 y 49 años habían sido esterilizadas, una de las tasas más altas del mundo. A muchas mujeres nunca les dijeron que "la operación" era permanente. En los años cincuenta, las puertorriqueñas también estuvieron entre las primeras en las pruebas de la píldora anticonceptiva. Los historiadores debaten cuánto fue coerción y cuánto fue elección entre muy pocas opciones; la magnitud no está en duda.'
  },
  source: { en: 'Iris López, Matters of Choice (2008); Laura Briggs, Reproducing Empire (2002); La Operación, documentary by Ana María García (1982).', es: 'Iris López, Matters of Choice (2008); Laura Briggs, Reproducing Empire (2002); La Operación, documental de Ana María García (1982).' },
  draw(g) { const r = P(g);
    r('#c8d8cc', 0, 0, 192, 70); r('#b4c4b8', 0, 62, 192, 8);
    r('#f4f2e8', 76, 8, 40, 34); r('#9aa8a0', 95, 8, 2, 34); r('#9aa8a0', 76, 24, 40, 2);
    const grd = g.createLinearGradient(0, 40, 0, 120); grd.addColorStop(0, 'rgba(255,250,230,.35)'); grd.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = grd; g.fillRect(60, 40, 72, 80);
    r('#d6d2c4', 0, 70, 192, 50);
    [[6, 74, 40], [52, 76, 34], [94, 78, 28], [128, 76, 34], [170, 74, 40]].forEach(([x, y, w], i) => { const h = w * .45; r('#f8f6f0', x, y, w, h * .5); r('#e8e6dc', x, y + h * .5, w, 3); r('#7a7e80', x, y - 6, 2, h + 8); r('#7a7e80', x + w - 2, y - 6, 2, h + 8); r('#7a7e80', x, y - 6, w, 2); r('#7a7e80', x + 3, y + h + 1, 2, 10); r('#7a7e80', x + w - 5, y + h + 1, 2, 10); if (i === 2) { r('#c8372d', x + 12, y + 2, 4, 3); r('#3d7444', x + 14, y + 5, 1, 4); } });
  }
});

/* 1937. Ponce Massacre */
memoria('m-1937-ponce', {
  name: 'PONCE, 1937',
  lines: [
    { en: 'Palm Sunday, March 21, 1937. Ponce.', es: 'Domingo de Ramos, 21 de marzo de 1937. Ponce.' },
    { en: 'The Nationalist Party marched for independence and for the release of Pedro Albizu Campos, imprisoned the year before.', es: 'El Partido Nacionalista marchó por la independencia y por la libertad de Pedro Albizu Campos, encarcelado el año anterior.' }
  ],
  portraitAlt: { en: 'The Nationalist flag: a white cross on a black field', es: 'La bandera nacionalista: una cruz blanca sobre fondo negro' },
  lum: (x, y) => { const cx = 60, cy = 60, ax = Math.abs(x - cx), ay = Math.abs(y - cy);
    const arm = (ax < 6 && ay < 40) || (ay < 6 && ax < 40), bars = (ay < 6 + 0 && ax > 30 && ax < 40) || (near(ax, 36, 3) && ay < 14) || (near(ay, 36, 3) && ax < 14);
    const small = [[30, 30], [90, 30], [30, 90], [90, 90]].some(([px, py]) => (near(x, px, 2) && near(y, py, 8)) || (near(y, py, 2) && near(x, px, 8)));
    return arm || bars || small ? .92 : .08; },
  caption: { en: 'Ponce. Palm Sunday, March 21, 1937.', es: 'Ponce. Domingo de Ramos, 21 de marzo de 1937.' },
  stillAlt: { en: 'An empty street corner in Ponce with balconied buildings, hats and palm fronds scattered on the pavement, a fallen black flag with a white cross', es: 'Una esquina vacía en Ponce con edificios de balcones, sombreros y palmas regados en la acera, una bandera negra con una cruz blanca caída' },
  text: {
    en: 'On Palm Sunday, March 21, 1937, the Nationalist Party held a march in Ponce. Its permit was revoked at the last moment, and police surrounded the marchers. When the march began, the police opened fire. Nineteen people were killed and more than 200 were wounded, among them bystanders. A commission led by Arthur Garfield Hays of the American Civil Liberties Union concluded it was a massacre and placed the responsibility on the police under Governor Blanton Winship. Before he died, a young Nationalist wrote in his own blood: "¡Viva la República! ¡Abajo los asesinos!"',
    es: 'El Domingo de Ramos, 21 de marzo de 1937, el Partido Nacionalista celebró una marcha en Ponce. Le revocaron el permiso a última hora y la policía rodeó a los manifestantes. Cuando comenzó la marcha, la policía abrió fuego. Diecinueve personas murieron y más de 200 resultaron heridas, entre ellas transeúntes. Una comisión dirigida por Arthur Garfield Hays, de la Unión Americana de Libertades Civiles, concluyó que fue una masacre y responsabilizó a la policía bajo el gobernador Blanton Winship. Antes de morir, un joven nacionalista escribió con su propia sangre: "¡Viva la República! ¡Abajo los asesinos!"'
  },
  source: { en: 'Report of the Commission of Inquiry on Civil Rights in Puerto Rico (Hays Commission, 1937).', es: 'Informe de la Comisión Investigadora de los Derechos Civiles en Puerto Rico (Comisión Hays, 1937).' },
  draw(g) { const r = P(g);
    bands(g, ['#8fb8d0', '#a6c4d0', '#bccfcc', '#d2d6c4'], 0, 10);
    [[0, 22, 56, '#e8c9a0'], [58, 30, 46, '#f0dcb8'], [106, 18, 50, '#d8e4dc'], [158, 28, 34, '#e6b8a8']].forEach(([x, y, w, c]) => { r(c, x, y, w, 70 - y); r('#cfc6b0', x, y, w, 3); r('#f3efe4', x, y + 22, w, 2); for (let k = x + 2; k < x + w; k += 4) r('#f3efe4', k, y + 16, 1, 6); for (let wx = x + 5; wx < x + w - 6; wx += 12) { r('#4a3a2c', wx, y + 6, 6, 9); r('#4a3a2c', wx, y + 30, 6, 14); } });
    r('#e8e2d4', 0, 70, 192, 50); r('#cfc8b8', 0, 70, 192, 2);
    [[30, 92], [70, 104], [120, 88], [150, 108], [96, 96]].forEach(([x, y]) => { r('#e8dcb8', x, y, 10, 3); r('#c9b88a', x + 2, y - 2, 6, 2); r('#3a2e24', x + 2, y, 6, 1); });
    [[20, 100], [60, 86], [110, 110], [160, 94]].forEach(([x, y]) => { for (let k = 0; k < 14; k++) r('#8aa86a', x + k, y - (k % 3), 1, 2); });
    r('#121212', 78, 76, 34, 20); r('#f3efe4', 92, 78, 4, 16); r('#f3efe4', 82, 84, 26, 4);
  }
});

/* 1948. Ley de la Mordaza */
memoria('m-1948-mordaza', {
  name: 'LA MORDAZA',
  lines: [
    { en: 'June 10, 1948.', es: '10 de junio de 1948.' },
    { en: 'The legislature passed Law 53. Puerto Ricans called it the Ley de la Mordaza: the gag law.', es: 'La legislatura aprobó la Ley 53. Los puertorriqueños la llamaron la Ley de la Mordaza.' }
  ],
  portraitAlt: { en: 'The Puerto Rican flag behind a chain and padlock', es: 'La bandera de Puerto Rico detrás de una cadena y un candado' },
  lum: (x, y) => { let v = .5; if (y > 24 && y < 96) { v = Math.floor((y - 24) / 14.4) % 2 ? .85 : .35; if (x - 10 < (36 - Math.abs(y - 60)) * 1.2) v = .2; } else v = .1; if (near(y, 60, 4)) v = .55 + ((x >> 2) % 2) * .2; if (x > 52 && x < 68 && y > 54 && y < 74) v = .7; if (near(x, 60, 5) && y > 46 && y < 56 && !near(x, 60, 2)) v = .7; return v; },
  caption: { en: 'Puerto Rico. 1948–1957.', es: 'Puerto Rico. 1948–1957.' },
  stillAlt: { en: 'A wooden table in a shuttered room, a folded Puerto Rican flag hidden under a cloth beside an old radio', es: 'Una mesa de madera en un cuarto cerrado, una bandera de Puerto Rico doblada y escondida bajo un paño junto a un radio viejo' },
  text: {
    en: 'Law 53 made it a crime to display the Puerto Rican flag, to sing a patriotic song, or to speak, write, publish, or organize in favor of independence, with penalties of up to ten years in prison. It was modeled on the U.S. Smith Act. After the uprisings of 1950, many of those arrested were charged under it. The law was repealed in 1957.',
    es: 'La Ley 53 convirtió en delito exhibir la bandera de Puerto Rico, cantar una canción patriótica o hablar, escribir, publicar u organizarse a favor de la independencia, con penas de hasta diez años de cárcel. Se inspiró en la Ley Smith de Estados Unidos. Después de los levantamientos de 1950, muchos de los arrestados fueron acusados bajo esta ley. Fue derogada en 1957.'
  },
  source: { en: 'Ivonne Acosta, La Mordaza: Puerto Rico 1948–1957 (1987).', es: 'Ivonne Acosta, La Mordaza: Puerto Rico 1948–1957 (1987).' },
  draw(g, U) { const r = P(g);
    r('#2a2018', 0, 0, 192, 120); for (let x = 0; x < 192; x += 16) r('#33281e', x, 0, 8, 70);
    r('#5a4630', 120, 10, 50, 46); for (let y = 12; y < 54; y += 4) { r('#3a2e20', 122, y, 46, 2); r('#e8d8a0', 122, y + 2, 46, 1); }
    r('#6b4a2e', 10, 66, 172, 8); r('#5a3d24', 10, 74, 172, 46);
    g.imageSmoothingEnabled = false; g.drawImage(U.flagCanvas(), 0, 0, 30, 20, 60, 54, 30, 14);
    r('#cfc6b0', 52, 52, 30, 14); r('#b8ad94', 52, 62, 30, 4);
    r('#4a3a2c', 120, 46, 36, 20); r('#c9b27a', 124, 50, 18, 12); r('#2a2018', 146, 50, 6, 6); r('#2a2018', 146, 58, 6, 4);
    const grd = g.createRadialGradient(140, 30, 4, 140, 30, 90); grd.addColorStop(0, 'rgba(255,230,160,.12)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grd; g.fillRect(0, 0, 192, 120);
  }
});

/* 1950. Utuado */
memoria('m-1950-utuado', {
  name: 'UTUADO, 1950',
  lines: [
    { en: 'The night of October 30, 1950. Utuado.', es: 'La noche del 30 de octubre de 1950. Utuado.' },
    { en: 'After the uprising, a group of Nationalists who had surrendered was marched behind the police station by National Guardsmen.', es: 'Después del levantamiento, guardias nacionales llevaron detrás del cuartel de la policía a un grupo de nacionalistas que se habían rendido.' }
  ],
  portraitAlt: { en: 'A single candle burning in the dark', es: 'Una vela encendida en la oscuridad' },
  lum: (x, y) => { const d = Math.hypot((x - 60) * 1.6, y - 40); let v = .06 + Math.max(0, .5 - d / 90); if (Math.hypot((x - 60) * 2, y - 42) < 12) v = .98; if (x > 52 && x < 68 && y > 52 && y < 104) v = .82 - (x - 52) * .02; return v; },
  caption: { en: 'Utuado. October 30, 1950.', es: 'Utuado. 30 de octubre de 1950.' },
  stillAlt: { en: 'A mountain town at dusk with smoke rising over the roofs, and a row of candles in the foreground', es: 'Un pueblo de montaña al anochecer con humo sobre los techos, y una fila de velas al frente' },
  text: {
    en: 'During the uprising of October 30, 1950, Nationalists in Utuado fought the Insular Police, and National Guard P-47 aircraft attacked the town. That night, after a group of Nationalists had surrendered, National Guardsmen took them behind the police station and opened fire. At least four were killed, among them Julio Colón Feliciano, Agustín Quiñones Mercado, and Antonio Ramos, and the survivors were badly wounded. It is remembered as La Masacre de Utuado.',
    es: 'Durante el levantamiento del 30 de octubre de 1950, los nacionalistas de Utuado se enfrentaron a la Policía Insular, y aviones P-47 de la Guardia Nacional atacaron el pueblo. Esa noche, después de que un grupo de nacionalistas se rindió, guardias nacionales los llevaron detrás del cuartel de la policía y abrieron fuego. Al menos cuatro murieron, entre ellos Julio Colón Feliciano, Agustín Quiñones Mercado y Antonio Ramos, y los sobrevivientes quedaron gravemente heridos. Se recuerda como La Masacre de Utuado.'
  },
  source: { en: 'Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950 (1989).', es: 'Miñi Seijo Bruno, La insurrección nacionalista en Puerto Rico, 1950 (1989).' },
  draw(g) { const r = P(g);
    bands(g, ['#2a2350', '#4a2f5e', '#7a3a5a', '#a04a50'], 0, 12);
    ridge(g, '#2a3040', 60, 14, 1.4, 1); ridge(g, '#1e2430', 70, 8, 2.6, 2);
    for (let i = 0; i < 9; i++) { const x = 10 + i * 20; r('#16181e', x, 62 - (i % 3) * 3, 16, 20); r('#5a4a40', x - 1, 60 - (i % 3) * 3, 18, 3); }
    [[60, 1], [130, .8]].forEach(([x, s]) => { for (let k = 0; k < 40; k++) r('rgba(60,56,64,.7)', x + Math.sin(k / 5) * 6 + k * .5, 56 - k * s, 8 + k * .3, 3); });
    r('#0e0f14', 0, 82, 192, 38);
    for (let i = 0; i < 7; i++) { const x = 36 + i * 20; r('#e8e2d0', x, 96, 5, 16); r('#fff2b0', x + 1, 90, 3, 5); const grd = g.createRadialGradient(x + 2, 91, 1, x + 2, 91, 12); grd.addColorStop(0, 'rgba(255,220,140,.5)'); grd.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = grd; g.fillRect(x - 10, 80, 24, 24); }
  }
});

/* 1950s. Albizu Campos in La Princesa */
memoria('m-1951-albizu', {
  name: 'ALBIZU CAMPOS',
  portrait: 'ALBIZU_PORTRAIT',
  lines: [
    { en: 'Pedro Albizu Campos, president of the Nationalist Party.', es: 'Pedro Albizu Campos, presidente del Partido Nacionalista.' },
    { en: 'Imprisoned in La Princesa, in Old San Juan, after the uprising of 1950.', es: 'Encarcelado en La Princesa, en el Viejo San Juan, después del levantamiento de 1950.' }
  ],
  portraitAlt: { en: 'Digitized photo of Pedro Albizu Campos raising his hat before a crowd', es: 'Foto digitalizada de Pedro Albizu Campos alzando su sombrero ante una multitud' },
  // fallback if the photo is missing: light through the bars of a prison window
  lum: (x, y) => { let v = .14 + ((x * 3 + y * 7) % 13) * .006; if (x > 36 && x < 84 && y > 20 && y < 56) v = (x - 36) % 10 < 3 ? .2 : .9; const beam = y > 56 && Math.abs(x - 60) < (y - 56) * .4 + 24; if (beam) v = Math.max(v, .32); return v; },
  caption: { en: 'La Princesa, Old San Juan. 1950s.', es: 'La Princesa, Viejo San Juan. Años cincuenta.' },
  stillAlt: { en: 'A stone prison cell with a barred high window, a cot, and wet towels hanging on a line', es: 'Una celda de piedra con una ventana alta enrejada, un catre y toallas mojadas colgadas en un cordel' },
  text: {
    en: 'Imprisoned in La Princesa after 1950, Pedro Albizu Campos denounced that he was being subjected to radiation. He wrapped himself in wet towels to shield his body, and sores spread across his skin. Dr. Orlando Daumy, a Cuban radiologist who examined him, concluded the sores were radiation burns. Prison authorities declared him insane. In 1956 he suffered a stroke. He was pardoned in 1964 and died in April 1965.',
    es: 'Encarcelado en La Princesa después de 1950, Pedro Albizu Campos denunció que lo estaban sometiendo a radiación. Se envolvía en toallas mojadas para proteger su cuerpo, y las llagas le cubrieron la piel. El doctor Orlando Daumy, radiólogo cubano que lo examinó, concluyó que las llagas eran quemaduras de radiación. Las autoridades de la prisión lo declararon loco. En 1956 sufrió una apoplejía. Fue indultado en 1964 y murió en abril de 1965.'
  },
  source: { en: 'Accounts of Albizu Campos and fellow prisoners; Nelson A. Denis, War Against All Puerto Ricans (2015).', es: 'Testimonios de Albizu Campos y de otros presos; Nelson A. Denis, War Against All Puerto Ricans (2015).' },
  draw(g) { const r = P(g);
    r('#4a4640', 0, 0, 192, 120); for (let y = 0; y < 90; y += 8) for (let x = (y / 8 % 2) * 10; x < 192; x += 20) { r('#55514a', x, y, 19, 7); }
    r('#c8d0d8', 80, 10, 34, 24); for (let x = 82; x < 114; x += 7) r('#2a2824', x, 10, 2, 24);
    g.fillStyle = 'rgba(220,225,230,.12)'; g.beginPath(); g.moveTo(80, 34); g.lineTo(114, 34); g.lineTo(150, 120); g.lineTo(50, 120); g.fill();
    r('#3a3630', 0, 90, 192, 30);
    r('#6b5a44', 20, 80, 70, 6); r('#4a3e30', 22, 86, 3, 14); r('#4a3e30', 84, 86, 3, 14); r('#b8b0a0', 22, 76, 66, 4);
    r('#8a8478', 110, 40, 72, 1);
    [[116, 41, 14, 26], [136, 41, 12, 30], [154, 41, 14, 24]].forEach(([x, y, w, h]) => { r('#d8d4c8', x, y, w, h); r('#b8b4a8', x, y + h - 3, w, 3); for (let k = 0; k < 3; k++) r('#9aa0a8', x + 3 + k * 4, y + h, 1, 3); });
  }
});

/* 1970–1975. Culebra */
memoria('m-1970-culebra', {
  name: 'CULEBRA',
  lines: [
    { en: 'Culebra, an island municipality east of Puerto Rico.', es: 'Culebra, isla municipio al este de Puerto Rico.' },
    { en: 'For decades, the U.S. Navy used it for target practice.', es: 'Por décadas, la Marina de Estados Unidos la usó para practicar tiro.' }
  ],
  portraitAlt: { en: 'A Navy fighter jet flying low toward an island on the horizon under a gray sky', es: 'Un avión de combate de la Marina volando bajo hacia una isla en el horizonte bajo un cielo gris' },
  lum: (x, y) => { let v = .7 - y / 400; const isl = 70 - 10 * Math.exp(-(((x - 70) / 22) ** 2)) - 4 * Math.exp(-(((x - 40) / 12) ** 2)); if (y > isl && y < 74) v = .25; if (y >= 74) v = .45 + ((x + y * 3) % 7) * .015; const j = jet(x, y, 46, 28); if (j !== null) v = j; return v; },
  caption: { en: 'Culebra. 1970–1975.', es: 'Culebra. 1970–1975.' },
  stillAlt: { en: 'A white beach with a rusted tank and craters, protesters with Puerto Rican flags, a gray Navy ship on the horizon', es: 'Una playa blanca con un tanque oxidado y cráteres, manifestantes con banderas de Puerto Rico, un barco gris de la Marina en el horizonte' },
  text: {
    en: 'In the early 1900s the U.S. Navy took control of much of Culebra, and for decades the island was used for naval gunfire and bombing practice, with its residents living beside the range. In 1970 and 1971, Culebrenses and independence activists occupied the beaches in protest; Rubén Berríos and others were arrested. Under that pressure, the Navy left Culebra in 1975 and moved its training to Vieques, where the struggle went on.',
    es: 'A principios del siglo veinte, la Marina de Estados Unidos tomó el control de gran parte de Culebra, y por décadas la isla se usó para prácticas de artillería y bombardeo, con sus residentes viviendo al lado del campo de tiro. En 1970 y 1971, culebrenses y activistas independentistas ocuparon las playas en protesta; Rubén Berríos y otros fueron arrestados. Bajo esa presión, la Marina salió de Culebra en 1975 y trasladó sus prácticas a Vieques, donde la lucha continuó.'
  },
  source: { en: 'News reporting and histories of the Culebra campaign, 1970–1975.', es: 'Reportajes e historias de la lucha de Culebra, 1970–1975.' },
  draw(g, U) { const r = P(g);
    bands(g, ['#a8b4bc', '#b8c2c6', '#c8ced0', '#d8dcd8'], 0, 11);
    r('#2f8aa0', 0, 44, 192, 22); r('#4aa8b8', 0, 44, 192, 2); for (let i = 0; i < 30; i++) r('#6ac0cc', Math.random() * 192, 46 + Math.random() * 18, 6, 1);
    r('#6b7278', 150, 38, 30, 6); r('#5a6066', 160, 32, 8, 6); r('#5a6066', 172, 30, 2, 8);
    r('#ece4d0', 0, 66, 192, 54);
    [[40, 96, 14], [110, 104, 10], [160, 90, 12]].forEach(([x, y, rr]) => { g.fillStyle = '#d8ccb0'; g.beginPath(); g.ellipse(x, y, rr, rr * .4, 0, 0, 7); g.fill(); g.fillStyle = '#c4b896'; g.beginPath(); g.ellipse(x, y, rr * .6, rr * .22, 0, 0, 7); g.fill(); });
    r('#7a4a2a', 120, 74, 30, 12); r('#8a5a34', 128, 68, 16, 7); r('#6b3a20', 144, 70, 18, 2); r('#5a3018', 118, 84, 34, 4);
    g.imageSmoothingEnabled = false;
    for (let i = 0; i < 8; i++) { const x = 14 + i * 12, y = 82 + (i % 2) * 4; r(['#2f5f8a', '#c8372d', '#f3efe4', '#3a4a6a'][i % 4], x, y, 6, 12); r('#8a5a39', x + 1, y - 5, 4, 5); r('#1e1812', x + 1, y + 12, 4, 6);
      if (i % 3 === 0) { r('#6b4a2e', x + 5, y - 16, 1, 18); g.drawImage(U.flagCanvas(), 0, 0, 30, 20, x + 6, y - 16, 12, 8); } }
  }
});

/* 1978. Cerro Maravilla */
memoria('m-1978-cerro-maravilla', {
  name: 'CERRO MARAVILLA',
  lines: [
    { en: 'July 25, 1978. Cerro Maravilla, in the Cordillera Central.', es: '25 de julio de 1978. Cerro Maravilla, en la Cordillera Central.' },
    { en: 'Two young independentistas were led up the mountain by an undercover police agent.', es: 'Un agente encubierto de la policía llevó a dos jóvenes independentistas a la montaña.' }
  ],
  portrait: 'MARAVILLA_PORTRAIT', aspect: 'MARAVILLA_ASPECT',
  credit: { en: 'Carlos Soto Arriví (left) and Arnaldo Darío Rosado (right). Published photograph.', es: 'Carlos Soto Arriví (izquierda) y Arnaldo Darío Rosado (derecha). Fotografía publicada.' },
  portraitAlt: { en: 'Two photographs side by side: a young man with long hair, and a young man with glasses and a mustache', es: 'Dos fotografías lado a lado: un joven de pelo largo, y un joven con espejuelos y bigote' },
  lum: (x, y) => { let v = .8 - y / 260; const w = (y - 10) * .22; if (y > 10 && y < 110 && (near(x, 60 - w, 1.2) || near(x, 60 + w, 1.2) || (Math.abs(x - 60) < w && (y % 12 < 1.4 || near((x - 60 + y) % 12, 0, 1))))) v = .12; if (y > 96) v = .2; if (near(x, 60, 2) && y < 10 && y > 4) v = .95; return v; },
  caption: { en: 'Cerro Maravilla. July 25, 1978.', es: 'Cerro Maravilla. 25 de julio de 1978.' },
  stillAlt: { en: 'A mountain summit at dusk with tall transmission towers and their red lights, a road winding up through the clouds', es: 'La cumbre de una montaña al anochecer con altas torres de transmisión y sus luces rojas, una carretera que sube entre las nubes' },
  text: {
    en: 'Arnaldo Darío Rosado and Carlos Soto Arriví were led by an undercover police agent to sabotage the television towers on Cerro Maravilla. Police were waiting. Both young men were killed, and the police said there had been a shootout. Televised Senate hearings in 1983 revealed that the two had been shot after they surrendered, and that officials had covered it up. Ten police officers were later convicted of perjury and related crimes.',
    es: 'Un agente encubierto de la policía llevó a Arnaldo Darío Rosado y a Carlos Soto Arriví a sabotear las torres de televisión del Cerro Maravilla. La policía los estaba esperando. Ambos jóvenes murieron, y la policía dijo que hubo un tiroteo. Las vistas del Senado, televisadas en 1983, revelaron que a los dos los mataron después de rendirse y que funcionarios lo encubrieron. Diez policías fueron convictos después por perjurio y delitos relacionados.'
  },
  source: { en: 'Puerto Rico Senate hearings on Cerro Maravilla (1983); Anne Nelson, Murder Under Two Flags (1986).', es: 'Vistas del Senado de Puerto Rico sobre el Cerro Maravilla (1983); Anne Nelson, Murder Under Two Flags (1986).' },
  draw(g) { const r = P(g);
    bands(g, ['#3a3060', '#5a4070', '#8a5068', '#c07060', '#e09a6a'], 0, 10);
    ridge(g, '#4a5a5a', 70, 26, 1.1, 2); ridge(g, '#2e3a38', 84, 12, 2.2, 1);
    [[96, 14, 60], [124, 30, 44]].forEach(([x, y, h]) => { const base = y + h; for (let k = 0; k < h; k += 2) { const w = (k / h) * 10; r('#1a1a1e', x - w, y + k, 1, 2); r('#1a1a1e', x + w, y + k, 1, 2); if (k % 8 === 0) r('#1a1a1e', x - w, y + k, w * 2, 1); } r('#ff3a2a', x - 1, y - 2, 3, 3); });
    g.strokeStyle = '#8a8478'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 120); g.quadraticCurveTo(80, 96, 60, 90); g.quadraticCurveTo(40, 84, 96, 76); g.stroke();
    for (let i = 0; i < 5; i++) r('rgba(230,220,220,.35)', i * 40 - 10, 88 + (i % 2) * 6, 60, 6);
  }
});

/* 1987. Las carpetas */
memoria('m-1987-carpetas', {
  name: 'LAS CARPETAS',
  lines: [
    { en: 'For decades, the Puerto Rico Police kept secret files on people for their political beliefs.', es: 'Por décadas, la Policía de Puerto Rico mantuvo expedientes secretos sobre personas por sus creencias políticas.' },
    { en: 'They were called las carpetas: the folders.', es: 'Se les llamó las carpetas.' }
  ],
  portraitAlt: { en: 'A manila folder with a surveillance photograph clipped inside', es: 'Una carpeta de manila con una foto de vigilancia sujeta adentro' },
  lum: (x, y) => { let v = .18; if (x > 16 && x < 104 && y > 24 && y < 104) v = .72; if (x > 16 && x < 50 && y > 16 && y <= 24) v = .72; if (x > 26 && x < 60 && y > 36 && y < 74) v = .35 + (Math.hypot(x - 43, y - 50) < 7 || (y > 60 && Math.abs(x - 43) < 12) ? -.2 : 0); if (x > 66 && x < 96 && y > 38 && y < 92 && y % 6 < 1.5) v = .4; return v; },
  caption: { en: 'Puerto Rico. Revealed in 1987.', es: 'Puerto Rico. Reveladas en 1987.' },
  stillAlt: { en: 'A desk with an open manila folder, a surveillance photograph, typed pages, and a red CONFIDENCIAL stamp, more folders stacked beside it', es: 'Un escritorio con una carpeta de manila abierta, una foto de vigilancia, páginas a maquinilla y un sello rojo de CONFIDENCIAL, más carpetas apiladas al lado' },
  text: {
    en: 'For decades, from at least the 1940s until 1987, the Intelligence Division of the Puerto Rico Police, working with the FBI, kept secret files on independentistas, union organizers, students, and others because of their political beliefs. When the practice came to light in 1987, the files listed about 135,000 people, and some 16,000 had detailed dossiers, with photographs and reports from informants. The Puerto Rico Supreme Court ruled the surveillance unconstitutional, and the files were returned to the people who had been watched.',
    es: 'Por décadas, desde por lo menos los años cuarenta hasta 1987, la División de Inteligencia de la Policía de Puerto Rico, en colaboración con el FBI, mantuvo expedientes secretos sobre independentistas, líderes sindicales, estudiantes y otros por sus creencias políticas. Cuando la práctica salió a la luz en 1987, los expedientes incluían a unas 135,000 personas, y unas 16,000 tenían carpetas detalladas, con fotos e informes de confidentes. El Tribunal Supremo de Puerto Rico declaró inconstitucional la vigilancia, y las carpetas fueron devueltas a las personas vigiladas.'
  },
  source: { en: 'Ramón Bosque-Pérez and José Javier Colón-Morera, eds., Las carpetas (1997); Noriega v. Gobernador de Puerto Rico; Center for Constitutional Rights.', es: 'Ramón Bosque-Pérez y José Javier Colón-Morera, eds., Las carpetas (1997); Noriega v. Gobernador de Puerto Rico; Center for Constitutional Rights.' },
  draw(g) { const r = P(g);
    r('#3a2e24', 0, 0, 192, 120); for (let y = 0; y < 120; y += 6) r('#33281f', 0, y, 192, 1);
    [[128, 20], [132, 26], [136, 32]].forEach(([x, y]) => { r('#c9a96a', x, y, 50, 36); r('#b8975a', x, y, 50, 3); });
    r('#c9a96a', 14, 24, 104, 80); r('#b8975a', 14, 24, 104, 3); r('#c9a96a', 14, 18, 30, 8);
    r('#efe8d8', 22, 30, 42, 66); for (let y = 36; y < 92; y += 5) r('#6a6458', 26, y, 32 - (y % 3) * 4, 1);
    r('#efe8d8', 68, 30, 44, 66); r('#5a5650', 74, 36, 32, 24); r('#3a3834', 84, 40, 10, 10); r('#3a3834', 80, 50, 18, 10);
    for (let y = 66; y < 92; y += 5) r('#6a6458', 72, y, 34, 1);
    g.save(); g.translate(40, 82); g.rotate(-.15); r('rgba(200,55,45,.85)', -16, -6, 52, 12); g.fillStyle = '#efe8d8'; g.font = 'bold 7px monospace'; g.textBaseline = 'top'; g.fillText('CONFIDENCIAL', -13, -4); g.restore();
  }
});
})();
