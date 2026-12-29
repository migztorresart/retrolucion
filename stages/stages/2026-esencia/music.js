/* Chapter: Esencia, Cabo Rojo se defiende, 2026. Original traditional plena.
   Plena, the "sung newspaper" of Puerto Rico's coasts and barrios, is the sound of the island's marches:
   the panderos (seguidor holding the beat, requinto answering), the güiro, a cuatro carrying the tune, and bass.
   All melodies are original. Drum tokens: k = seguidor, s = requinto slap, g = güiro. 2/4, 8 sixteenths a bar. */
(() => {
const { song, bars } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const BASS = { Am: 'A2 - - A2 . . E2 -', E7: 'E2 - - E2 . . B2 -', Dm: 'D2 - - D2 . . A2 -', C: 'C3 - - C3 . . G2 -', G7: 'G2 - - G2 . . D2 -', F: 'F2 - - F2 . . C3 -' };
const SEGUIDOR = [...R('k . s . k s . s', 3), 'k . s . k s s k'];
const REQUINTO = ['. . . s . s . .', '. s . . s . s .', '. . s . . s . .', 's . s s . s . s'];
const GUIRO = 'g . g g g . g g';
const PROG = ['Am', 'E7', 'E7', 'Am', 'Am', 'Dm', 'E7', 'Am', 'C', 'G7', 'G7', 'C', 'F', 'C', 'E7', 'Am'];
const TUNE = ['E5 - - E5 D5 - C5 -', 'B4 - - B4 C5 - D5 -', 'E5 - D5 - C5 - B4 -', 'A4 - - - . . E5 -',
              'A5 - - A5 G5 - E5 -', 'F5 - - F5 E5 - D5 -', 'D5 - C5 - B4 - G#4 -', 'A4 - - - . . . .',
              'G4 - C5 - E5 - G5 -', 'F5 - - F5 E5 - D5 -', 'B4 - D5 - F5 - D5 -', 'E5 - - - C5 - . .',
              'A5 - - A5 G5 - F5 -', 'E5 - - E5 D5 - C5 -', 'B4 - C5 - D5 - B4 -', 'A4 - - - . . . .'];
// Plena de Cabo Rojo (gameplay): the requinto stays quiet at first, then answers more in the second half
const PLENA = {
  cuatro: TUNE, bass: bars(BASS, PROG),
  dr1: R(SEGUIDOR, 4).flat(), dr2: [GUIRO],
  dr3: [...R('. . . . . . . .', 8), ...R(REQUINTO, 2).flat()]
};
// Victory: faster, the requinto answering throughout
const VICTORIA = {
  cuatro: TUNE, bass: bars(BASS, PROG),
  dr1: R(SEGUIDOR, 4).flat(), dr2: [GUIRO], dr3: R(REQUINTO, 4).flat()
};
// Intro: the seguidor alone, then the first phrase of the tune
const INTRO = {
  cuatro: ['. . . . . . . .', '. . . . . . . .', ...TUNE.slice(0, 4)], bass: bars(BASS, ['Am', 'E7', ...PROG.slice(0, 4)]),
  dr1: ['k . . . k . . .', 'k . . . k . . .', 'k . . . k . s .', 'k . s . k s . s', 'k . s . k s . s', 'k . s . k s s k']
};
Retro.music.add({
  plenaCaboIntro: song(100, INTRO),
  plenaCabo: song(112, PLENA),
  plenaCaboVictoria: song(126, VICTORIA)
});
})();
