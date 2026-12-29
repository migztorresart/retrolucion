/* Saved for a future chapter: the portrait and introduction of Ramón Emeterio Betances that used to open the
   prelude. The photograph itself is in stages/prelude-portrait.js (window.BETANCES_PORTRAIT), which stays loaded.
   To use it, give a chapter's intro this object: intro: window.BETANCES_INTRO. */
window.BETANCES_INTRO = {
    name: 'RAMÓN EMETERIO BETANCES',
    alt: { en: 'Digitized portrait of Ramón Emeterio Betances', es: 'Retrato digitalizado de Ramón Emeterio Betances' },
    portrait: window.BETANCES_PORTRAIT,
    credit: { en: 'Photo: Centro de Estudios Puertorriqueños, Hunter College, CUNY.', es: 'Foto: Centro de Estudios Puertorriqueños, Hunter College, CUNY.' },
    lines: [
      { en: 'Physician, abolitionist, and revolutionary, born in Cabo Rojo in 1827.',
        es: 'Médico, abolicionista y revolucionario, nacido en Cabo Rojo en 1827.' },
      { en: 'He helped organize the Grito de Lares of 1868 and is remembered as the father of the Puerto Rican nation.',
        es: 'Ayudó a organizar el Grito de Lares de 1868 y se le recuerda como el padre de la patria puertorriqueña.' }
    ],
    // placeholder until a photo is added: a bearded man in a dark coat, white collar, and bow tie
    lum(x, y, w, h) {
      const cx = w / 2;
      let v = .8 - y / h * .25;
      const coat = ((x - cx) / 50) ** 2 + ((y - 126) / 52) ** 2 < 1;
      if (coat) v = .16 + (cx - x) / 400;
      if (coat && Math.abs(x - cx) < 10 - (y - 80) * .1 && y > 78) v = .85;
      if (Math.abs(x - cx) < 7 && y > 80 && y < 85) v = .08;
      const hd = ((x - cx) / 17) ** 2 + ((y - 46) / 22) ** 2;
      if (hd < 1) v = .62 + (cx - 4 - x) / 70 - hd * .1;
      if (hd < 1 && y < 34) v = .7 + (cx - x) / 90;
      if (hd < 1.25 && hd > .7 && y > 30 && y < 50 && Math.abs(x - cx) > 13) v = .2;
      const beard = ((x - cx) / 18) ** 2 + ((y - 64) / 18) ** 2 < 1 && y > 52;
      if (beard) v = .18 + ((x * 7 + y * 3) % 5) * .02;
      if (Math.abs(x - cx) < 6 && y > 56 && y < 59) v = .12;
      if (hd < 1 && Math.abs(Math.abs(x - cx) - 6) < 2 && y > 43 && y < 46) v = .14;
      return v;
    }
  };
