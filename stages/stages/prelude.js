/* Retrolución: the prelude. Plays the first time someone presses Play, and any time from the
   Prelude button on the opening screen. A drawn view of Borikén from the sea at dawn, then the history.
   (Betances's portrait, which used to open the prelude, is saved in stages/saved/betances-intro.js
   for a chapter where he belongs.) */
Retro.prelude({
  music: 'danza',
  intro: {
    name: 'BORIKÉN',
    alt: { en: 'The island of Puerto Rico seen from the sea at dawn, the sun rising behind its mountains', es: 'La isla de Puerto Rico vista desde el mar al amanecer, el sol saliendo detrás de sus montañas' },
    lines: [
      { en: 'Borikén: the Taíno name for the island now known as Puerto Rico, often translated as "the land of the great lord."', es: 'Borikén: el nombre taíno de la isla que hoy conocemos como Puerto Rico, que a menudo se traduce como "la tierra del gran señor".' },
      { en: 'For more than five hundred years, its people have fought to decide their own future.', es: 'Por más de quinientos años, su gente ha luchado por decidir su propio futuro.' }
    ],
    // the island seen from the sea at dawn: a long low silhouette, the Cordillera rising along its middle,
    // the sun coming up above the peaks, light on the water
    lum(x, y, w, h) {
      const sea = h * .6, u = x / w;
      let v = y < sea ? .5 + (y / sea) * .42 : .26 + ((x * 3 + y * 7) % 9) * .01;
      const sun = Math.hypot(x - w * .6, y - h * .4);
      if (y < sea && sun < w * .07) v = .99; else if (y < sea && sun < w * .14) v = Math.max(v, .9);
      if (u > .06 && u < .94) {
        const e = Math.min(1, Math.min(u - .06, .94 - u) * 9);
        const ridge = e * (h * .045 + h * .09 * Math.exp(-(((u - .45) / .2) ** 2)) + h * .025 * Math.sin(u * 37) + h * .015 * Math.sin(u * 91));
        if (y > sea - ridge && y <= sea) v = .14 + (sea - y) / h * .2;
      }
      if (y > sea && y < sea + h * .03 && Math.abs(x - w * .6) < w * .05 * (1 - (y - sea) / (h * .03))) v = .85;
      return v;
    }
  },
  pages: [
    { en: 'Borikén was the Taíno name for the island now known as Puerto Rico. For more than five hundred years, its people have resisted conquest and colonial rule.',
      es: 'Borikén era el nombre taíno de la isla que hoy conocemos como Puerto Rico. Por más de quinientos años, su gente ha resistido la conquista y el dominio colonial.' },
    { en: 'In 1511 the Taíno caciques rose against the Spanish. Enslaved Africans conspired and rebelled, as in Bayamón in 1821. In 1868, at Lares, rebels organized by Betances and others proclaimed the Republic of Puerto Rico.',
      es: 'En 1511 los caciques taínos se levantaron contra los españoles. Los africanos esclavizados conspiraron y se rebelaron, como en Bayamón en 1821. En 1868, en Lares, rebeldes organizados por Betances y otros proclamaron la República de Puerto Rico.' },
    { en: 'In 1898 the United States invaded and took the island from Spain. The struggle went on: the Nationalists of the 1930s and 1950s, the Young Lords in New York, the people of Vieques against the Navy, and hundreds of thousands in the streets in 2019.',
      es: 'En 1898 Estados Unidos invadió y le arrebató la isla a España. La lucha continuó: los nacionalistas de los años treinta y cincuenta, los Young Lords en Nueva York, el pueblo de Vieques contra la Marina y cientos de miles en las calles en 2019.' },
    { en: 'This game follows that history chapter by chapter, from the batey to the barrio. Every chapter is based on real events. Where the record is uncertain, the game says so.',
      es: 'Este juego sigue esa historia capítulo por capítulo, del batey al barrio. Cada capítulo se basa en hechos reales. Donde la historia no es segura, el juego lo dice.' }
  ]
});
