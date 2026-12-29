/* Chapter: Insurrección energética, Adjuntas, 2023. Original música jíbara, the music of the central mountains.
   The seis mapeyé, slow and lyrical in a minor key, for the night of the blackout; a bright seis chorreao for
   the victory. The cuatro carries the melody with its quick runs, the guitar strums underneath, with güiro and bongó.
   All melodies are original. Drums: g = güiro, b = bongó. 2/4, 8 sixteenths a bar. */
(() => {
const { song, bars } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const ARP = { Am: 'A2 - E3 - A3 - C4 -', Dm: 'D3 - A3 - D4 - F4 -', E7: 'E2 - B2 - E3 - G#3 -',
              C: 'C3 - G3 - C4 - E4 -', F: 'F2 - C3 - F3 - A3 -', G7: 'G2 - D3 - G3 - B3 -' };
const LOW = { Am: 'A2 - - - E2 - - -', Dm: 'D2 - - - A2 - - -', E7: 'E2 - - - B2 - - -', C: 'C3 - - - G2 - - -', F: 'F2 - - - C3 - - -', G7: 'G2 - - - D2 - - -' };
const GUIRO = 'g . g g g . g g', BONGO = 'b . . b . b . .';

// Seis mapeyé (gameplay): A minor
const P1 = ['Am', 'Am', 'Dm', 'Dm', 'E7', 'E7', 'Am', 'Am', 'Am', 'Am', 'Dm', 'Dm', 'E7', 'E7', 'Am', 'Am'];
const MAPEYE = {
  cuatro: ['E5 D5 C5 B4 A4 - - -', 'C5 - E5 - A5 - G5 -', 'F5 E5 D5 C5 D5 - F5 -', 'A5 - - - F5 - D5 -',
           'G#5 F5 E5 D5 C5 - B4 -', 'D5 - B4 - G#4 - B4 -', 'C5 B4 A4 G#4 A4 - C5 -', 'A4 - - - . . E5 -',
           'A5 G5 F5 E5 F5 - A5 -', 'E5 - C5 - A4 - C5 -', 'D5 E5 F5 G5 A5 - F5 -', 'D5 - - - . . F5 -',
           'E5 F5 G#5 A5 B5 - G#5 -', 'E5 - D5 - B4 - G#4 -', 'A4 B4 C5 D5 E5 - D5 -', 'C5 B4 A4 - - - . .'],
  guitar: bars(ARP, P1), bass: bars(LOW, P1),
  dr1: [GUIRO], dr2: [...R('. . . . . . . .', 4), ...R(BONGO, 12)]
};
// Seis chorreao (victory): C major, quick and bright, the lights back on
const P2 = ['C', 'C', 'F', 'F', 'G7', 'G7', 'C', 'C', 'C', 'C', 'F', 'F', 'G7', 'G7', 'C', 'C'];
const TUNE2 = ['G4 A4 B4 C5 E5 - - -', 'D5 C5 E5 - G5 - E5 -', 'F5 E5 D5 C5 A4 - C5 -', 'F5 - - - A5 - F5 -',
               'G5 F5 E5 D5 B4 - D5 -', 'F5 - D5 - B4 - G4 -', 'C5 D5 E5 F5 G5 - E5 -', 'C5 - - - . . G4 -'];
const CHORREAO = {
  cuatro: [...TUNE2, ...TUNE2.slice(0, 7), 'C5 - - - . . . .'],
  guitar: bars(ARP, P2), bass: bars(LOW, P2), dr1: [GUIRO], dr2: [BONGO]
};
// Intro: the guitar in the dark, then the cuatro's first run
const INTRO = {
  guitar: bars(ARP, ['Am', 'Am', 'Dm', 'E7']),
  cuatro: ['. . . . . . . .', '. . . . . . . .', 'F5 E5 D5 C5 D5 - - -', 'G#5 F5 E5 D5 B4 - - -']
};
Retro.music.add({
  jibaroIntro: song(84, INTRO),
  seisMapeye: song(96, MAPEYE),
  seisChorreao: song(126, CHORREAO)
});
})();

// the night in the mountains: no music, just the coquís
Retro.music.add({ coquiNight: { ambient: 'coqui', bpm: 60, len: 1, ch: {} } });
