/* Chapter: Vieques II, The Camp, 1999–2000. Original nueva canción, continuing Vieques I: the cuatro over a strummed
   guitar and bass, for a year of camps on the bombing range. And for the dawn of May 4, 2000, when people sang while
   they were arrested: a slow, plain song, cuatro and guitar alone. All melodies are original. 2/4, 8 steps a bar. */
(() => {
const { song, bars } = Retro.music;
const ARP = { G: 'G2 - D3 - G3 - B3 -', C: 'C3 - G3 - C4 - E4 -', D: 'D3 - A3 - D4 - F#4 -', A: 'A2 - E3 - A3 - C#4 -', Bm: 'B2 - F#3 - B3 - D4 -', Em: 'E3 - B3 - E4 - G4 -' };
const LOW = { G: 'G2 - - - D2 - - -', C: 'C3 - - - G2 - - -', D: 'D2 - - - A2 - - -', A: 'A2 - - - E2 - - -', Bm: 'B2 - - - F#2 - - -', Em: 'E2 - - - B2 - - -' };
const CAMP_PROG = ['G', 'G', 'C', 'G', 'D', 'G', 'C', 'G', 'G', 'G', 'C', 'G', 'D', 'G', 'D', 'G'];
const CAMP = {
  cuatro: ['G4 B4 D5 B4 G4 B4 D5 G5', 'F#5 - E5 - D5 - B4 -', 'C5 E5 G5 E5 C5 E5 G5 E5', 'D5 - - - B4 - - -',
           'A4 C5 D5 F#5 A5 F#5 D5 C5', 'B4 - A4 - G4 - D5 -', 'E5 D5 C5 B4 A4 G4 F#4 A4', 'G4 - - - . . . .',
           'B4 C5 D5 G5 D5 B4 G4 B4', 'D5 - E5 - D5 - B4 -', 'E5 - G5 - E5 - C5 -', 'D5 - B4 - G4 - - -',
           'F#4 A4 D5 F#5 E5 D5 C5 A4', 'B4 - D5 - G5 - - -', 'F#5 E5 D5 C5 B4 A4 F#4 A4', 'G4 - - - . . . .'],
  guitar: bars(ARP, CAMP_PROG), bass: bars(LOW, CAMP_PROG), dr1: ['g . g g g . g g']
};
const SONG_PROG = ['D', 'D', 'G', 'A', 'D', 'Bm', 'A', 'D', 'A', 'A', 'G', 'D', 'G', 'A', 'A', 'D'];
const CANTO = {
  cuatro: ['D4 - F#4 - A4 - - -', 'B4 - A4 - F#4 - - -', 'G4 - B4 - D5 - - -', 'C#5 - B4 - A4 - - -',
           'F#4 - A4 - D5 - - -', 'E5 - D5 - B4 - - -', 'A4 - G4 - E4 - F#4 -', 'D4 - - - . . . .',
           'A4 - B4 - C#5 - D5 -', 'E5 - - - D5 - - -', 'B4 - D5 - G5 - - -', 'F#5 - E5 - D5 - - -',
           'B4 - A4 - G4 - F#4 -', 'E4 - G4 - A4 - - -', 'F#4 - E4 - E4 - D4 -', 'D4 - - - . . . .'],
  guitar: bars(ARP, SONG_PROG), bass: bars(LOW, SONG_PROG)
};
Retro.music.add({ trovaCampamento: song(88, CAMP), cantoArresto: song(64, CANTO) });
})();
