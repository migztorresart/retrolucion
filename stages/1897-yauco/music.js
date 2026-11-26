/* Chapter: La Intentona de Yauco, 1897. Original danza in E minor, the music of the south in the 1890s, the era of
   Juan Morel Campos in nearby Ponce: a lyrical melody over the habanera bass, the bombardino singing a slow
   countermelody beneath, and the güiro. All melodies are original. Channels: piano (melody), brass2 (bombardino),
   bass. Drum: g = güiro. 2/4, 8 sixteenths a bar. */
(() => {
const { song, bars } = Retro.music;
const HAB = { Em: 'E2 - - E2 B2 - E2 -', B7: 'B1 - - B1 F#2 - B1 -', Am: 'A1 - - A1 E2 - A1 -' };
const PROG = ['Em', 'Em', 'B7', 'B7', 'B7', 'B7', 'Em', 'Em', 'Am', 'Am', 'Em', 'Em', 'B7', 'B7', 'Em', 'Em'];
const NOCHE = {
  piano: ['B4 - - E5 G5 - F#5 E5', 'D#5 - E5 - B4 - - -', 'A4 - - B4 C5 - B4 A4', 'F#4 - - - D#5 - - -',
          'C5 - - D#5 F#5 - E5 D#5', 'E5 - D#5 - A4 - - -', 'G4 - - B4 E5 - D#5 E5', 'G5 - - - . . . .',
          'C5 - - E5 A5 - G5 F#5', 'E5 - C5 - A4 - - -', 'B4 - - E5 G5 - B5 A5', 'G5 - - - E5 - - -',
          'F#5 - - A5 B5 - A5 G5', 'F#5 - D#5 - B4 - - -', 'E5 - - G5 F#5 - E5 D#5', 'E5 - - - . . . .'],
  brass2: ['E3 - - - - - - -', 'G3 - - - B3 - - -', 'D#3 - - - F#3 - - -', 'A3 - - - B3 - - -',
           'F#3 - - - A3 - - -', 'B3 - - - B2 - - -', 'E3 - - - G3 - - -', 'B3 - - - . . . .',
           'A3 - - - C4 - - -', 'E3 - - - A3 - - -', 'G3 - - - B3 - - -', 'E3 - - - G3 - - -',
           'B2 - - - D#3 - - -', 'F#3 - - - A3 - - -', 'G3 - - - B3 - - -', 'E3 - - - . . . .'],
  bass: bars(HAB, PROG),
  dr1: ['g . g g g . g g']
};
Retro.music.add({ danzaNoche: song(80, NOCHE) });
})();
