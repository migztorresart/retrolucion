/* Chapter 6: Washington, D.C., March 1, 1954. An interlude: told, not played.
   The player sees the portrait, a still of the House chamber, and the history. There is no level here:
   the game does not re-enact an attack on real, named people. The fight for the four Nationalists'
   freedom becomes playable in the 1977 Statue of Liberty chapter.
   The opening portrait is a photo (stages/1954-washington/portrait.js); an original drawing stands in if it is missing. */
Retro.stage('1954-washington', api => ({
  interlude: true,
  music: { intro: 'lament' },
  intro: {
    name: 'LOLITA LEBRÓN',
    alt: 'Digitized portrait of Lolita Lebrón',
    portrait: window.LEBRON_PORTRAIT,
    // fallback if the photo is missing: an original drawing
    lum(x, y) {
      const E = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
      let v = .82 - y / 320;
      // the Capitol: its drum, columns and dome, pale against the sky
      if (E(x, y, 98, 50, 18, 16) && y < 50) v = .62; if (x > 82 && x < 114 && y >= 50 && y < 70) v = (x - 82) % 4 < 1 ? .5 : .66;
      if (Math.abs(x - 98) < 2 && y > 28 && y < 35) v = .58; if (x > 70 && x < 120 && y >= 70 && y < 80) v = .6;
      if (Math.abs(x - 75) < .8 && y > 21 && y < 44) v = .3;                            // the flag's little staff
      if (E(x, y, 46, 122, 40, 34)) v = .16 + (46 - x) / 320;                           // the dark coat
      const arm = Math.abs((x - 60) - (y - 96) * (-.27)) < 4.5 && y > 40 && y < 100;  // the raised arm, in the coat's sleeve
      if (arm) v = .2;
      if (E(x, y, 75, 42, 3.6, 3.6)) v = .6;                                            // the hand around the staff
      if (y > 84 && y < 98 && Math.abs(x - 46) < 15 - (y - 84) * .5) v = .9;            // the white scarf
      if (Math.abs(x - 46) < 5 && y > 76 && y < 86) v = .55;                            // the neck
      if (E(x, y, 46, 60, 14, 18) && y < 58) v = .1;                                   // the hair, parted and pulled back
      if (E(x, y, 34, 66, 4, 8)) v = .1;
      const face = E(x, y, 46, 64, 12, 16) && y >= 54;
      if (face) v = .6 + (44 - x) / 70;
      if (face && y > 61 && y < 63.5 && Math.abs(Math.abs(x - 46) - 4.5) < 2) v = .14;
      if (face && Math.abs(x - 46) < 3.5 && y > 72 && y < 74) v = .3;
      if (face && Math.abs(x - 45) < 1 && y > 63 && y < 70) v = .45;
      return v;
    },
    lines: [
      { en: 'Nationalist, born in Lares in 1919.', es: 'Nacionalista, nacida en Lares en 1919.' },
      { en: 'In 1954 she led a group of four Nationalists to the U.S. Capitol to turn the world\'s attention to Puerto Rico\'s colonial status.',
        es: 'En 1954 encabezó un grupo de cuatro nacionalistas que fue al Capitolio de Estados Unidos para llamar la atención del mundo sobre la condición colonial de Puerto Rico.' },
      { en: 'This chapter is an interlude: it is told, not played.', es: 'Este capítulo es un interludio: se cuenta, no se juega.' }
    ]
  },
  victory: {
    caption: { en: 'Washington, D.C. March 1, 1954.', es: 'Washington, D.C. 1 de marzo de 1954.' },
    alt: 'The visitors\' gallery of the U.S. House of Representatives, with a Puerto Rican flag hanging from the railing',
    title: 'WASHINGTON, 1954',
    text: {
      en: 'On March 1, 1954, Lolita Lebrón, Rafael Cancel Miranda, Irvin Flores, and Andrés Figueroa Cordero entered the visitors\' gallery of the U.S. House of Representatives. Lebrón unfurled a Puerto Rican flag and shouted "¡Viva Puerto Rico libre!" Then they opened fire, wounding five congressmen. All four were arrested and sentenced to decades in prison. A campaign for their freedom grew for years: Figueroa Cordero, dying of cancer, was released in 1977, and in 1979 President Carter commuted the sentences of the other three.',
      es: 'El 1 de marzo de 1954, Lolita Lebrón, Rafael Cancel Miranda, Irvin Flores y Andrés Figueroa Cordero entraron a la galería de visitantes de la Cámara de Representantes de Estados Unidos. Lebrón desplegó una bandera puertorriqueña y gritó «¡Viva Puerto Rico libre!». Luego abrieron fuego e hirieron a cinco congresistas. Los cuatro fueron arrestados y condenados a décadas de prisión. Durante años creció una campaña por su libertad: Figueroa Cordero, enfermo de cáncer, fue excarcelado en 1977, y en 1979 el presidente Carter conmutó las sentencias de los otros tres.'
    },
    // the House chamber seen from the floor: skylight ceiling, wood paneling, the gallery, the flag on the railing
    draw(g, U) {
      const { rnd, shade } = U, W2 = 192, H2 = 120;
      const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
      U.reseed(1954);
      R('#3a2a1c', 0, 0, W2, H2);
      for (let x = 0; x < W2; x += 16) for (let y = 0; y < 22; y += 7) R((x / 16 + y / 7) % 2 ? '#d8c890' : '#c9b77a', x + 1, y + 1, 14, 5);
      R('#f2e6b8', 72, 4, 48, 12); R('#e8d9a0', 80, 6, 32, 8);
      R('#5a4228', 0, 22, W2, 4);
      for (let x = 0; x < W2; x += 24) { R('#4a3424', x, 26, 24, 26); R('#5e4430', x + 2, 28, 20, 22); R('#6b4e36', x + 20, 26, 4, 26); }
      // the gallery, with visitors in silhouette
      R('#2a1d14', 0, 36, W2, 14);
      for (let i = 0; i < 40; i++) { const x = (i * 4.9 + rnd() * 2) | 0; R('#17110c', x, 38 + (rnd() * 3 | 0), 4, 12); R('#17110c', x + 1, 36 + (rnd() * 3 | 0), 3, 3); }
      R('#e6dcc6', 0, 50, W2, 5); R('#b8ad94', 0, 55, W2, 2);
      for (let x = 2; x < W2; x += 6) R('#cfc6b0', x, 50, 2, 5);
      // the flag over the railing, hanging and folded slightly
      const fl = U.flagCanvas();
      g.imageSmoothingEnabled = false; g.drawImage(fl, 0, 0, 30, 20, 66, 53, 36, 24);
      R('rgba(0,0,0,.18)', 84, 53, 1, 24); R('#e6dcc6', 64, 51, 40, 3);
      // the empty floor: rows of benches facing the rostrum
      R('#2f3a2c', 0, 64, W2, 56);
      for (let row = 0; row < 6; row++) {
        const y = 70 + row * 8, inset = row * 4;
        R('#5a3d24', inset, y, W2 - inset * 2, 4); R('#6b4a2e', inset, y, W2 - inset * 2, 1);
        for (let x = inset + 4; x < W2 - inset; x += 12) R('#3a5040', x, y - 3, 8, 3);
      }
      R('#e6dcc6', 80, 104, 32, 16); R('#b8ad94', 80, 104, 32, 2); R('#5a4228', 92, 98, 8, 6);
    }
  }
}));
