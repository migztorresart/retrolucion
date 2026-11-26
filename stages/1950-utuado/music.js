/* Chapter: Utuado, October 30, 1950. Original bolero in A minor for the long night in the mountain town: the requinto
   guitar singing the melody, the rhythm guitar under it, bongó and maracas in the bolero beat, the bass on one and three.
   All melodies are original. Channels: requinto, guitar, bass. Drums: b = bongó, M = maracas. 4/4, 16 sixteenths a bar.
   Also here: the radio of Act II, Salón Boricua, which has no music, only the live broadcast's static. */
(() => {
const { song, bars } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const ARP = { Am: 'A2 - E3 - A3 - C4 - E3 - A3 - C4 - E3 -', Dm: 'D3 - A3 - D4 - F4 - A3 - D4 - F4 - A3 -', E7: 'E2 - B2 - E3 - G#3 - B2 - E3 - D4 - B2 -' };
const LOW = { Am: 'A2 - - - - - - - E2 - - - - - - -', Dm: 'D2 - - - - - - - A2 - - - - - - -', E7: 'E2 - - - - - - - B2 - - - - - - -' };
const PROG = ['Am', 'Dm', 'E7', 'Am', 'Am', 'Dm', 'E7', 'Am'];
const MEL = ['E5 - - - - - D5 - C5 - - - B4 - A4 -', 'F5 - - - - - E5 - D5 - - - A4 - - -', 'G#4 - - - B4 - D5 - F5 - - - E5 - D5 -', 'C5 - - - - - - - A4 - - - - - - -',
             'A4 - - - C5 - E5 - A5 - - - G5 - F5 -', 'F5 - - - D5 - - - A4 - - - D5 - - -', 'E5 - - - D5 - C5 - B4 - - - G#4 - - -', 'A4 - - - - - - - . . . . . . . .'];
const BOLERO = {
  requinto: MEL, guitar: bars(ARP, PROG), bass: bars(LOW, PROG),
  dr1: ['b . . . b . b . b . . . b . b .'], dr2: ['M . M . M . M . M . M . M . M .']
};
Retro.music.add({ boleroUtuado: song(76, BOLERO), radio1950: { ambient: 'radio', bpm: 60, len: 1, ch: {} } });
})();
