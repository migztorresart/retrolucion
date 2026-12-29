/* Chapter: La finca, Orocovis, 2026. Original música jíbara: a seis jíbaro for the harvest (gameplay), and an aguinaldo in G major,
   the cuatro running bright over the guitar, with güiro and bongó. All melodies are original.
   Drums: g = güiro, b = bongó. 2/4, 8 sixteenths a bar. */
(() => {
const { song, bars } = Retro.music;
const ARP = { G: 'G2 - D3 - G3 - B3 -', D7: 'D3 - A3 - C4 - F#4 -', C: 'C3 - G3 - C4 - E4 -' };
const LOW = { G: 'G2 - - - D2 - - -', D7: 'D2 - - - A2 - - -', C: 'C3 - - - G2 - - -' };
const PROG = ['G', 'G', 'D7', 'D7', 'D7', 'D7', 'G', 'G', 'C', 'C', 'G', 'G', 'D7', 'D7', 'G', 'G'];
const AGUINALDO = {
  cuatro: ['B4 C5 D5 G5 F#5 E5 D5 B4', 'D5 - B4 - G4 - B4 -', 'A4 B4 C5 D5 E5 D5 C5 A4', 'F#4 - A4 - D5 - C5 -',
           'C5 D5 E5 F#5 E5 D5 C5 A4', 'D5 - C5 - A4 - F#4 -', 'G4 A4 B4 C5 D5 B4 G4 B4', 'G4 - - - . . D5 -',
           'E5 F#5 G5 E5 C5 - E5 -', 'G5 - E5 - C5 - E5 -', 'D5 E5 D5 B4 G4 - B4 -', 'D5 - B4 - G4 - D5 -',
           'C5 D5 E5 F#5 A5 F#5 D5 C5', 'A4 - C5 - F#5 - E5 -', 'D5 C5 B4 A4 G4 B4 D5 B4', 'G4 - - - . . . .'],
  guitar: bars(ARP, PROG), bass: bars(LOW, PROG),
  dr1: ['g . g g g . g g'], dr2: ['b . . b . b . .']
};
// Seis jíbaro (gameplay): the music of the mountain, played the way a conjunto jíbaro plays it. The cuatro leads with
// unbroken sixteenth-note punteo (runs, arpeggios, octave leaps) and lands on long notes at the ends of phrases; the
// guitar strums the chord on the offbeats; the bass walks root and fifth; the güiro scrapes and the bongó keeps a light
// martillo. D major, the seis's sway between the home chord and the dominant, with a turn to the IV. Original melody.
const SB = { D: 'D2 - - - A1 - - -', A7: 'A1 - - - E2 - - -', G: 'G1 - - - D2 - - -' };
const SG = { D: '. . A3 D4 . . A3 D4', A7: '. . G3 C#4 . . G3 C#4', G: '. . B3 D4 . . B3 D4' };
const SP = ['D', 'D', 'A7', 'A7', 'A7', 'A7', 'D', 'D', 'G', 'G', 'D', 'D', 'A7', 'A7', 'D', 'D'];
const SEIS = {
  cuatro: ['A5 F#5 D5 A4 D5 F#5 A5 F#5', 'G5 F#5 E5 D5 C#5 D5 E5 F#5', 'E5 C#5 A4 E4 A4 C#5 E5 G5', 'F#5 E5 D5 C#5 B4 C#5 D5 E5',
           'C#5 E5 A5 E5 C#5 E5 A5 G5', 'F#5 G5 F#5 E5 D5 C#5 B4 A4', 'D5 E5 F#5 G5 A5 F#5 D5 A4', 'D5 - - - . . A4 C#5',
           'D5 G5 B5 G5 D5 B4 G4 B4', 'D5 C#5 B4 A4 G4 A4 B4 D5', 'F#5 E5 F#5 A5 F#5 E5 D5 E5', 'F#5 D5 A4 F#4 A4 D5 F#5 A5',
           'G5 E5 C#5 A4 C#5 E5 G5 E5', 'A5 G5 F#5 E5 D5 C#5 B4 C#5', 'D5 F#5 A5 D6 A5 F#5 D5 A4', 'D5 - - - . . . .'],
  guitar: bars(SG, SP),
  bass: bars(SB, SP),
  dr1: Array(16).fill('g . g g g . g g'),
  dr2: Array(16).fill('c . b b c . b .')
};
Retro.music.add({ aguinaldoFinca: song(112, AGUINALDO), seisJibaro: song(126, SEIS) });
})();
