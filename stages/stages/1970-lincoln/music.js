/* Chapter: Young Lords II, Lincoln Hospital, 1970. Original salsa dura in C minor, the South Bronx sound of 1970:
   two trombones on the melody and the mambo, a piano montuno, the bass tumbao, congas, timbales, and the clave
   holding it all. Built the way salsa is built, against the clave:
   - 2-3 son clave (v): beats 2 and 3 of the first bar; 1, the and of 2, and 4 of the second.
   - Bass tumbao: nothing on beat one; the and of 2 and beat 4, tied over the bar line.
   - Piano montuno: syncopated chord tones, off the beat.
   - Congas: slap on 2 (s), open tones on 4 and the and of 4 (c).
   - Timbales: cáscara on the shell (q) in the verse; the bongo bell (w) on the beat in the mambo.
   No kick drum, no güira, no four-on-the-floor. Each bar is 8 eighth notes; bpm 92 here makes about 184 a quarter.
   All melodies are original. */
(() => {
const { song, bars } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const PROG = ['Cm', 'Fm', 'G7', 'Cm'];
const P16 = [...PROG, ...PROG, ...PROG, ...PROG];
const TUMBAO = { Cm: '. . . G2 - - C3 -', Fm: '. . . C3 - - F2 -', G7: '. . . D3 - - G2 -' };
const MONTUNO = { Cm: 'C5 . Eb5 G5 . Eb5 C5 .', Fm: '. F5 Ab5 . C6 Ab5 . F5', G7: 'B4 . D5 F5 . D5 B4 .' };
const MONTUNO2 = { Cm: '. G5 Eb5 . C5 Eb5 . G4', Fm: 'Ab4 . C5 F5 . C5 Ab4 .', G7: '. G5 F5 . D5 B4 . G4' };
const CLAVE = ['. . v . v . . .', 'v . . v . . v .'];
const CONGA = '. . s . . . c c';
const CASCARA = ['q . q . q q . q', 'q . q q . q . q'];
const BELL = 'w . w . w . w .';
const REST = '. . . . . . . .';
// the trombones' melody (A), then the mambo riff in two-part harmony (B)
const MELODY = ['G4 - - C5 - - Eb5 -', 'D5 - C5 - Ab4 - - -', 'B4 - - D5 - - F5 -', 'Eb5 - D5 - C5 - - -',
                'C5 - Eb5 - G5 - Eb5 -', 'F5 - - Eb5 - D5 C5 -', 'D5 - B4 - G4 - B4 -', 'C5 - - - . . . .'];
const MAMBO_HI = ['. C5 . C5 Eb5 . C5 .', '. Bb4 . Ab4 G4 . . .'];
const MAMBO_LO = ['. Eb4 . Eb4 G4 . Eb4 .', '. G4 . F4 D4 . . .'];
const montuno = P16.map((c, i) => (i % 2 ? MONTUNO2 : MONTUNO)[c]);

const SALSA = {
  brass: [...MELODY, ...R(MAMBO_HI, 4).flat()],
  brass2: [...R(REST, 8), ...R(MAMBO_LO, 4).flat()],
  piano: montuno, bass: bars(TUMBAO, P16),
  dr1: R(CLAVE, 8).flat(), dr2: [CONGA], dr3: [...R(CASCARA, 4).flat(), ...R(REST, 8)], dr4: [...R(REST, 8), ...R(BELL, 8)], dr5: ['g . g g g . g g']
};
// before dawn: only the rhythm section, quiet, waiting
const INTRO = { piano: montuno.slice(0, 8), bass: bars(TUMBAO, [...PROG, ...PROG]), dr1: R(CLAVE, 4).flat(), dr2: [CONGA] };
// the victory: straight into the mambo, the bell driving, both trombones
const VICTORIA = {
  brass: [...R(MAMBO_HI, 2).flat(), ...MELODY.slice(4)], brass2: [...R(MAMBO_LO, 2).flat(), ...R(REST, 4)],
  piano: montuno.slice(0, 8), bass: bars(TUMBAO, [...PROG, ...PROG]), dr1: R(CLAVE, 4).flat(), dr2: [CONGA], dr3: [BELL], dr4: ['g . g g g . g g']
};
Retro.music.add({ salsaLincoln: song(92, SALSA), salsaLincolnIntro: song(88, INTRO), salsaLincolnVictoria: song(96, VICTORIA) });
})();
