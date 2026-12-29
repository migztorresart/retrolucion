/* Chapter: El Grito de Lares, 1868. Original music: a jíbaro seis driven by a marching drum, for the rebels
   coming down from the coffee haciendas at midnight. The cuatro carries the melody, the guitar strums, the güiro
   scrapes, and a field drum keeps the march. The victory is La Borinqueña: its first revolutionary lyrics, by
   Lola Rodríguez de Tió, were written in 1868 in the spirit of Lares.
   All melodies here are original. Drums: k = bass drum, s = snare, g = güiro. 2/4, 8 sixteenths a bar. */
(() => {
const { song, bars } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const ARP = { Dm: 'D3 - A3 - D4 - F4 -', A7: 'A2 - E3 - A3 - C#4 -', Gm: 'G2 - D3 - G3 - Bb3 -' };
const LOW = { Dm: 'D2 - - - A2 - - -', A7: 'A2 - - - E2 - - -', Gm: 'G2 - - - D2 - - -' };
const PROG = ['Dm', 'Dm', 'A7', 'A7', 'A7', 'A7', 'Dm', 'Dm', 'Gm', 'Gm', 'Dm', 'Dm', 'A7', 'A7', 'Dm', 'Dm'];
const MARCHA = {
  cuatro: ['A4 D5 F5 A5 G5 F5 E5 D5', 'F5 - E5 - D5 - A4 -', 'C#5 E5 G5 A5 G5 E5 C#5 A4', 'E5 - D5 - C#5 - A4 -',
           'A4 C#5 E5 G5 F5 E5 D5 C#5', 'D5 - E5 - F5 - G5 -', 'A5 G5 F5 E5 D5 - A4 -', 'D5 - - - . . . .',
           'G4 Bb4 D5 G5 F5 D5 Bb4 G4', 'A4 - Bb4 - C5 - D5 -', 'F5 E5 D5 C5 D5 - A4 -', 'F5 - E5 - D5 - . .',
           'E5 F5 G5 A5 Bb5 A5 G5 E5', 'C#5 - E5 - A5 - G5 -', 'F5 E5 D5 C#5 D5 - A4 -', 'D5 - - - . . . .'],
  guitar: bars(ARP, PROG), bass: bars(LOW, PROG),
  dr1: ['k . . . k . . .'],
  dr2: [...R('s . . s s . s .', 7), 's s s s s s s s'],
  dr3: ['g . g g g . g g']
};
Retro.music.add({ seisMarcha: song(118, MARCHA) });
})();
