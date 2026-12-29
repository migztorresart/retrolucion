/* Chapter 1 music. No recordings of Taíno music survive, so these are original evocations built
   from what the Spanish chroniclers described: the areíto (sung and danced history, led by a caller
   with a group answering), the mayohuacán slit log drum, maracas, güiro, small flutes, and the
   fotuto conch trumpet. Melodies use a five-note scale (A C D E G).
   Channels: flute, chant (the areíto voices), drone, conch.
   Drum tokens: l = low log drum, m = high log drum, h = maraca tap, r = maraca shake, g = güiro. */
(() => {
const { song } = Retro.music;
const R = (p, n) => Array(n).fill(p);

// Fotuto (chapter intro): conch calls echo across the valley over a slow log drum; a flute answers.
const FOTUTO = {
  conch: ['A3 - - - - - - -', '. . . . . . . .', 'E4 - - - - - - -', '. . . . . . . .',
          'A3 - - - - - - -', '. . . . . . . .', 'A3 - - - - - E4 -', 'A3 - - - - - . .'],
  flute: [...R('. . . . . . . .', 4), 'E5 - - - D5 - - -', 'C5 - - - A4 - - -', 'D5 - - - E5 - - -', 'A4 - - - - - . .'],
  drone: R('A2 - - - - - - -', 8),
  dr1: ['l . . . . . . .', 'l . . . m . . .', 'l . . . . . . .', 'l . . . m . m .']
};

// Areíto (gameplay): the flute calls, the chant answers, the log drums and maracas drive the dance.
// Bars 1-4 flute call, 5-8 the chorus answers, 9-12 a turn over E and G, 13-16 everyone together.
const AREITO = {
  flute: ['E5 - - - D5 - C5 -', 'A4 - - - - - . .', 'C5 - D5 - E5 - G5 -', 'E5 - - - D5 - - .',
          '. . . . . . . .', '. . . . . . . .', '. . . . . . . .', '. . . . . . E5 G5',
          'A5 - - - G5 - E5 -', 'D5 - E5 - D5 - C5 -', 'A4 - C5 - D5 - E5 -', 'G5 - - - E5 - - .',
          'A5 - G5 - A5 - C6 -', 'A5 - - - G5 E5 D5 -', 'E5 - D5 - C5 - D5 -', 'A4 - - - - - . .'],
  chant: ['. . . . . . . .', '. . . . A3 - C4 -', '. . . . . . . .', '. . . . D4 - C4 A3',
          'A3 - C4 - D4 - - -', 'E4 - D4 - C4 - A3 -', 'C4 - - - D4 - E4 -', 'D4 - C4 - A3 - - .',
          '. . . . . . . .', '. . . . . . A3 -', '. . . . . . . .', '. . . . E4 - D4 -',
          'A3 - - - E4 - - -', 'A3 - - - G3 - - -', 'C4 - - - D4 - - -', 'A3 - - - - - . .'],
  drone: [...R('A2 - - - - - - -', 8), 'E2 - - - - - - -', 'A2 - - - - - - -', 'G2 - - - - - - -', 'E2 - - - - - - -', ...R('A2 - - - - - - -', 4)],
  dr1: [...R('l . m . l l m .', 3), 'l . m m l . m .', ...R('l . m . l l m .', 3), 'l m l m l l m m',
        ...R('l . . m l . . m', 3), 'l . m l m l m m', ...R('l m . m l l m .', 3), 'l l m m l l m l'],
  dr2: [...R('h . h h h . r .', 8), ...R('g . g g g . g g', 4), ...R('h h r h h h r h', 3), 'r . r . r r r .']
};
const AREITO_FAST_DRUMS = [...R('. m . . . m . m', 4), ...R('m . . m . m . .', 4), ...R('. . m . . . m .', 4), ...R('m m . m m . m m', 4)];

// Cemí (victory): slow and ceremonial, the flute and chant together over a steady drum.
const CEMI = {
  flute: ['A4 - - - C5 - D5 -', 'E5 - - - - - . .', 'G5 - - - E5 - D5 -', 'E5 - - - - - . .',
          'A5 - - - G5 - E5 -', 'D5 - - - E5 - G5 -', 'E5 - - - D5 - C5 -', 'A4 - - - - - . .',
          'C5 - - - D5 - E5 -', 'G5 - - - A5 - - -', 'G5 - E5 - D5 - C5 -', 'D5 - - - - - . .',
          'E5 - - - G5 - A5 -', 'C6 - - - A5 - G5 -', 'E5 - - - D5 - C5 -', 'A4 - - - - - - .'],
  chant: ['A3 - - - - - - -', 'A3 - - - - - - -', 'G3 - - - - - - -', 'A3 - - - - - - -',
          'A3 - - - - - - -', 'D4 - - - - - - -', 'E4 - - - - - - -', 'A3 - - - - - - -',
          'C4 - - - - - - -', 'G3 - - - - - - -', 'E4 - - - - - - -', 'D4 - - - - - - -',
          'E4 - - - - - - -', 'G3 - - - - - - -', 'E4 - - - - - - -', 'A3 - - - - - - .'],
  drone: R('A2 - - - - - - -', 16),
  dr1: [...R('l . . . m . . .', 7), 'l . . . m . m .', ...R('l . . . m . . .', 7), 'l . . . . . . .'],
  dr2: R('h . h . h . h .', 16)
};

// Llanto (wounded): a lone flute over the drone.
const LLANTO = {
  flute: ['E5 - - - D5 - C5 -', 'A4 - - - - - - -', 'G4 - - - A4 - C5 -', 'A4 - - - - - - -',
          'D5 - - - C5 - A4 -', 'G4 - - - E4 - - -', 'G4 - - - A4 - - -', 'A4 - - - - - . .'],
  drone: R('A2 - - - - - - -', 8),
  dr1: [...R('l . . . . . . .', 7), 'l . . . m . . .']
};

Retro.music.add({
  fotuto: song(72, FOTUTO),
  areito: song(104, AREITO),
  areitoFast: song(124, Object.assign({}, AREITO, { dr3: AREITO_FAST_DRUMS })),
  cemi: song(84, CEMI),
  llanto: song(64, LLANTO)
});
})();
