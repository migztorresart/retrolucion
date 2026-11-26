/* Chapter: Young Lords, Act I, The Garbage Offensive, 1969. Original Latin boogaloo.
   Boogaloo was the Nuyorican sound of El Barrio in 1966-69: Puerto Rican and Latin musicians in New York
   mixing the son montuno with soul and R&B. A repeating piano montuno, a bass riff, conga and cowbell,
   handclaps on the backbeat, a chanted section, and the vibraphone of the sextets. All melodies are original.
   Channels: vibes, piano, bass. Drums: H = handclaps, s / c = conga slap / open, w = cowbell, k = kick.
   Each bar is 16 sixteenths (4/4). */
(() => {
const { song, bars } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const REST = '. . . . . . . . . . . . . . . .';
const MONTUNO = { Dm: '. . D5 . A4 . D5 . . F4 . A4 . D5 . .', G7: '. . B4 . G4 . D5 . . F4 . G4 . B4 . .' };
const BASS = { Dm: 'D2 - . . A2 - . D3 . . C3 - A2 - . .', G7: 'G2 - . . D3 - . G2 . . F2 - D2 - . .' };
const PROG = R(['Dm', 'G7'], 8).flat();
const CLAPS = '. . . . H . . . . . . . H . . .';
const CLAPS2 = '. . . . H . . H . . . . H . H .';
const CONGA = '. . . . s . . . . . . . c . c .';
const BELL = 'w . . . w . . . w . . . w . . .';
const KICK = 'k . . . . . . k . . k . . . . .';
const THEME = ['A4 - - - . . D5 - F5 - - - E5 - D5 -', 'B4 - - - . . G4 - B4 - D5 - - - . .', 'A4 - - - . . D5 - F5 - - - A5 - G5 -', 'F5 - - - E5 - D5 - B4 - - - . . . .'];
const ANSWER = ['D5 - F5 - A5 - - - . . A5 - G5 - F5 -', 'G5 - - - F5 - D5 - . . B4 - D5 - . .', 'F5 - - - E5 - D5 - . . A4 - C5 - D5 -', 'B4 - - - G4 - - - . . . . . . . .'];
const CHANT = ['. . . . A5 . . . . . . . A5 . . .', '. . . . B5 . . . . . . . B5 . . .'];

// Calle (gameplay): the theme, its answer, a chanted break over handclaps, the theme again
const CALLE = {
  vibes: [...THEME, ...ANSWER, ...R(CHANT, 2).flat(), ...THEME],
  piano: bars(MONTUNO, PROG),
  bass: bars(BASS, PROG),
  dr1: [...R(CLAPS, 8), ...R(CLAPS2, 4), ...R(CLAPS, 4)],
  dr2: [CONGA], dr3: [BELL], dr4: [KICK]
};
// Fiesta (victory): faster, the claps doubled, the answer leading
const FIESTA = {
  vibes: [...ANSWER, ...THEME, ...R(CHANT, 2).flat(), ...ANSWER],
  piano: bars(MONTUNO, PROG),
  bass: bars(BASS, PROG),
  dr1: [CLAPS2], dr2: [CONGA], dr3: [BELL], dr4: [KICK]
};
// Introducción: the montuno and bass, the claps coming in
const INTRO = {
  piano: bars(MONTUNO, ['Dm', 'G7', 'Dm', 'G7']),
  bass: [REST, REST, ...bars(BASS, ['Dm', 'G7'])],
  dr1: [REST, CLAPS, CLAPS, CLAPS2]
};

Retro.music.add({
  boogalooIntro: song(112, INTRO),
  boogalooCalle: song(116, CALLE),
  boogalooFiesta: song(126, FIESTA)
});
})();
