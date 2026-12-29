/* Chapter: Hurricane María, 2017. Original boleros.
   The bolero has been the island's music of grief and longing since the days of Rafael Hernández,
   Pedro Flores, and the trios: a requinto guitar leading, voices answering in harmony, the bass
   walking root and fifth, maracas and bongó keeping the slow pulse.
   Channels: requinto (plucked lead guitar), chant (the voices), bass.
   Drum tokens: h = maracas, b = bongó high, c = bongó low.
   Each bar here is 16 sixteenths (4/4 time). */
(() => {
const { song, bars } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const BASS = (root, fifth) => `${root} - - - - - ${fifth} - ${root} - - - ${fifth} - - -`;
const HALVES = (a, b) => `${a} - - - - - - - ${b} - - - - - - -`;
const MARACAS = 'h . h . h . h . h . h . h . h .';
const BONGO = 'b . . b c . b . b . . b c . b b';

// Introducción: the requinto alone, then the bass enters
const INTRO = {
  requinto: ['D5 - - - C#5 - D5 - E5 - F5 - E5 - D5 -', 'Bb4 - - - - - - - G4 - A4 - Bb4 - C5 -',
             'A4 - - - G4 - F4 - E4 - - - - - - -', 'D4 - - - - - - - - - - - . . . .'],
  bass: ['. . . . . . . . . . . . . . . .', BASS('G2', 'D3'), BASS('A2', 'E2'), 'D2 - - - - - - - - - - - . . . .'],
  dr1: ['. . . . . . . . . . . . . . . .', MARACAS, MARACAS, 'h . . . . . . . . . . . . . . .']
};

// Bolero de María (gameplay): D minor. Bars 1-8 the verse, 9-16 the turn to F major and back home.
const PROG = ['Dm', 'Dm', 'Gm', 'A7', 'Dm', 'Bb', 'Gm', 'A7', 'F', 'C7', 'F', 'Dm', 'Gm', 'Dm', 'A7', 'Dm'];
const ROOTS = { Dm: ['D2', 'A2'], Gm: ['G2', 'D3'], A7: ['A2', 'E2'], Bb: ['Bb2', 'F2'], F: ['F2', 'C3'], C7: ['C3', 'G2'] };
const VOICES = { Dm: HALVES('F4', 'D4'), Gm: HALVES('D4', 'Bb3'), A7: HALVES('C#4', 'G4'), Bb: HALVES('D4', 'F4'), F: HALVES('A3', 'C4'), C7: HALVES('E4', 'Bb3') };
const MARIA = {
  requinto: ['A4 - - - - - - - F4 - G4 - A4 - Bb4 -', 'A4 - - - - - - - . . . . D5 - C5 -',
             'Bb4 - - - - - - - G4 - A4 - Bb4 - D5 -', 'C#5 - - - - - - - E5 - - - D5 - C#5 -',
             'D5 - - - - - - - A4 - - - F4 - A4 -', 'D5 - - - - - - - C5 - Bb4 - A4 - G4 -',
             'G4 - - - A4 - Bb4 - D5 - - - C5 - Bb4 -', 'A4 - - - - - - - . . . . C#5 - E5 -',
             'F5 - - - - - - - E5 - D5 - C5 - A4 -', 'G4 - - - - - - - Bb4 - - - A4 - G4 -',
             'A4 - - - C5 - - - F5 - - - E5 - D5 -', 'D5 - - - - - - - . . . . A4 - D5 -',
             'D5 - - - - - - - Bb4 - A4 - G4 - Bb4 -', 'A4 - - - - - - - F4 - G4 - A4 - D5 -',
             'C#5 - - - - - - - E5 - - - G4 - Bb4 -', 'A4 - - - - - - - D4 - - - - - . .'],
  chant: bars(VOICES, PROG),
  bass: PROG.map(c => BASS(...ROOTS[c])),
  dr1: R(MARACAS, 16),
  dr2: [...R(BONGO, 7), 'b . . b c . b . b b c c b . . .', ...R(BONGO, 7), 'b . . . . . . . . . . . . . . .']
};

// Bolero de la esperanza (victory): F major, bittersweet, with the minor iv chord bolero loves
const PROG2 = ['F', 'Dm', 'Gm', 'C7', 'F', 'F7', 'Bb', 'Bbm', 'F', 'D7', 'Gm', 'C7', 'Am', 'Dm', 'GmC7', 'F'];
const ROOTS2 = Object.assign({}, ROOTS, { F7: ['F2', 'C3'], Bbm: ['Bb2', 'F2'], D7: ['D2', 'A2'], Am: ['A2', 'E2'] });
const VOICES2 = Object.assign({}, VOICES, { F7: HALVES('A3', 'Eb4'), Bbm: HALVES('Db4', 'F4'), D7: HALVES('F#4', 'C4'), Am: HALVES('C4', 'E4'), GmC7: HALVES('D4', 'E4') });
const ESPERANZA = {
  requinto: ['C5 - - - - - - - A4 - Bb4 - C5 - D5 -', 'C5 - - - - - - - A4 - - - F4 - A4 -',
             'Bb4 - - - - - - - D5 - - - C5 - Bb4 -', 'A4 - - - - - - - G4 - - - . . . .',
             'A4 - - - C5 - - - F5 - - - E5 - D5 -', 'C5 - - - - - - - Eb5 - - - D5 - C5 -',
             'D5 - - - - - - - Bb4 - - - F4 - Bb4 -', 'Db5 - - - - - - - C5 - - - Bb4 - . .',
             'A4 - - - - - - - C5 - - - F5 - - -', 'F#5 - - - - - - - E5 - D5 - C5 - A4 -',
             'Bb4 - - - - - - - G4 - A4 - Bb4 - D5 -', 'E5 - - - - - - - G5 - - - F5 - E5 -',
             'E5 - - - - - - - C5 - - - A4 - C5 -', 'D5 - - - - - - - F5 - - - E5 - D5 -',
             'D5 - - - Bb4 - - - E5 - - - G5 - - -', 'F5 - - - - - - - - - - - . . . .'],
  chant: PROG2.map(c => VOICES2[c]),
  bass: PROG2.map(c => c === 'GmC7' ? 'G2 - - - - - D3 - C3 - - - G2 - - -' : BASS(...ROOTS2[c])),
  dr1: R(MARACAS, 16),
  dr2: [...R(BONGO, 15), 'b . . . . . . . . . . . . . . .']
};

Retro.music.add({
  boleroIntro: song(66, INTRO),
  boleroMaria: song(72, MARIA),
  boleroEsperanza: song(80, ESPERANZA)
});
})();
