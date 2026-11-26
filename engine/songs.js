/* Retrolución: shared music library. Original tunes in Puerto Rican styles.
   Notation: one token per 16th note. A note name starts a note, "-" holds it, "." is a rest.
   Drum tokens: k = low pandero (seguidor), s = high pandero slap (requinto), g = güiro,
   h = maracas, b = bongó, c = conga. Each bar is 8 sixteenths (2/4 time). */
(() => {
const { song, bars } = Retro.music;
// Each song is 16 bars (the bolero is 8): a main theme, a varied repeat, a contrasting middle
// section with new chords, and a closing phrase with a turnaround back to the top.
const R = (p, n) => Array(n).fill(p);

// Plena (gameplay): Ponce's "sung newspaper", driven by panderos and güiro. A minor.
// Bars 1-8 call and response, 9-12 a coro that lifts to C major, 13-16 a syncopated close.
const PLENA_PROG = ['Am','Am','Dm','E', 'Am','Am','E','Am', 'F','G','C','E', 'Am','Dm','E','Am'];
const PLENA = {
  lead: ['A4 - C5 - E5 - D5 C5', 'B4 - A4 - . . E4 -', 'F4 - A4 - D5 - C5 D5', 'E5 - - - B4 - G#4 -',
         'A5 - G5 E5 - - C5 -', 'D5 - C5 - B4 - A4 -', 'G#4 - B4 - E5 - D5 B4', 'A4 - - - . . E5 G5',
         'A5 - - - G5 F5 E5 F5', 'G5 - - - F5 E5 D5 E5', 'E5 - G5 - C6 - B5 A5', 'G#5 - - - E5 - B4 -',
         'C5 . C5 E5 . E5 A5 -', 'F5 - E5 D5 - - A4 -', 'B4 C5 D5 E5 F5 E5 D5 B4', 'A4 - - - E4 - A4 .'],
  harm: [...bars({ Am: '. . C5 . . . C5 .', Dm: '. . F4 . . . F4 .', E: '. . G#4 . . . G#4 .' }, PLENA_PROG.slice(0, 8)),
         ...bars({ F: 'A4 - - - C5 - - -', G: 'B4 - - - D5 - - -', C: 'E4 - - - G4 - - -', E: 'G#4 - - - B4 - - -' }, PLENA_PROG.slice(8, 12)),
         ...bars({ Am: '. C5 . C5 . C5 . C5', Dm: '. F4 . F4 . F4 . F4', E: '. G#4 . G#4 . G#4 . G#4' }, PLENA_PROG.slice(12))],
  bass: [...bars({ Am: 'A2 - - . E2 - - .', Dm: 'D2 - - . A2 - - .', E: 'E2 - - . B2 - - .' }, PLENA_PROG.slice(0, 8)),
         ...bars({ F: 'F2 - - . C3 - A2 .', G: 'G2 - - . D3 - B2 .', C: 'C3 - - . G2 - E2 .', E: 'E2 - - . B2 - G#2 .' }, PLENA_PROG.slice(8, 12)),
         'A2 - A3 . E2 - A2 .', 'D2 - D3 . A2 - D2 .', 'E2 - E3 . B2 - E2 .', 'A2 - - - E2 - A2 .'],
  dr1: [...R('k . s . k s . s', 3), 'k . s . k s s k', ...R('k . s . k s . s', 3), 'k s k s k k s s',
        ...R('k . . s k . . s', 3), 'k . s k s k s s', ...R('k s s . k s . s', 3), 'k k s s k k s k'],
  dr2: [...R('g . g g g . g g', 8), ...R('g . g . g . g .', 4), ...R('g . g g g . g g', 3), 'g g g g g . g g']
};
const PLENA_REQUINTO = [...R('. . . s . s . .', 3), 's . . s . . s s', ...R('. s . . s . s .', 3), 's s . s s . s s',
  ...R('. . s . . s . .', 4), ...R('s . s s . s . s', 3), 's s s s s . s s'];

// Seis (title): jíbaro mountain music, the cuatro running fast lines over güiro and bongó. D major.
// Bars 1-8 the main décima-style theme, 9-12 a turn to G, 13-16 a climb to the high octave and back home.
const SEIS_PROG = ['D','D','A','A', 'A','A','D','D', 'G','G','D','D', 'A','A','D','D'];
const SEIS = {
  lead: ['F#5 E5 D5 E5 F#5 A5 F#5 E5', 'D5 E5 F#5 D5 A4 - - .', 'E5 F#5 G5 E5 C#5 E5 A4 C#5', 'E5 - D5 C#5 B4 - A4 .',
         'C#5 E5 A5 G5 F#5 E5 D5 C#5', 'B4 C#5 D5 E5 G5 - E5 .', 'F#5 G5 A5 F#5 D5 F#5 E5 D5', 'D5 - A4 - D5 - . A4',
         'B4 D5 G5 D5 B4 D5 G5 A5', 'B5 A5 G5 F#5 G5 - D5 .', 'A5 F#5 D5 F#5 A5 - F#5 E5', 'D5 E5 F#5 G5 A5 - - .',
         'C#6 B5 A5 G5 E5 G5 A5 G5', 'F#5 E5 C#5 E5 A4 - B4 C#5', 'D5 F#5 A5 F#5 G5 E5 C#5 E5', 'D5 - - - D4 - . .'],
  harm: [...bars({ D: '. . A4 . . . A4 .', A: '. . C#5 . . . C#5 .' }, SEIS_PROG.slice(0, 8)),
         'D5 - - - B4 - - -', 'D5 - - - B4 - - -', '. F#4 . A4 . F#4 . A4', '. F#4 . A4 . F#4 . A4',
         '. E4 . C#5 . E4 . C#5', '. E4 . C#5 . E4 . C#5', 'A4 - - - - - - -', 'F#4 - - - - - . .'],
  bass: [...bars({ D: 'D3 - . A2 D3 - . A2', A: 'A2 - . E2 A2 - . E2' }, SEIS_PROG.slice(0, 8)),
         'G2 - . D3 G2 - . B2', 'G2 - . D3 G2 - . B2', 'D3 - F#3 . A3 - F#3 .', 'D3 - F#3 . A3 - F#3 .',
         'A2 - C#3 . E3 - C#3 .', 'A2 - C#3 . E3 - C#3 .', 'D3 - . A2 D3 - . A2', 'D3 - - - D2 - . .'],
  dr1: [...R('g . g g g . g g', 7), 'g g g g g . . .', ...R('g . g . g . g g', 4), ...R('g . g g g . g g', 3), 'g g g g g . . .'],
  dr2: ['. . b . . b . b', '. . b . . b b b', '. . b . . b . b', '. . b . . b b b',
        '. . b . . b . b', '. . b . . b b b', '. . b . . b . b', 'b b . b b b b b',
        ...R('c . b . c . b b', 4), '. . b . . b . b', '. . b . . b b b', '. . b . . b . b', 'b b . b b b b b']
};

// Danza (victory): the 19th-century salon form of La Borinqueña, with its habanera bass. G major.
// Bars 1-8 the first strain, 9-16 a second strain that moves through E minor and A minor before resolving.
const DANZA_PROG = ['G','C','D','G', 'Em','C','D','G', 'Em','Am','D','G', 'C','D','G','G'];
const DANZA_HARM = { G: 'B3 - - - D4 - - -', C: 'E4 - - - G4 - - -', D: 'F#4 - - - A4 - - -', Em: 'G4 - - - B4 - - -', Am: 'A4 - - - C5 - - -' };
const DANZA_BASS = { G: 'G2 - - D3 G3 - D3 -', C: 'C3 - - G2 C3 - G2 -', D: 'D3 - - A2 D3 - A2 -', Em: 'E2 - - B2 E3 - B2 -', Am: 'A2 - - E3 A3 - E3 -' };
const DANZA = {
  lead: ['B4 - - - D5 - G5 -', 'E5 - - - D5 - C5 -', 'A4 - - - F#5 - E5 D5', 'D5 - - - - - . .',
         'G5 - - - F#5 - E5 -', 'E5 - D5 - C5 - E5 -', 'F#5 - - - E5 - C5 A4', 'G4 - - - . . B4 D5',
         'B5 - - - A5 - G5 -', 'E5 - A5 - C6 - B5 A5', 'A5 - - - F#5 - D5 -', 'B5 - A5 G5 - - D5 -',
         'E5 - - - G5 - E5 C5', 'D5 - - - F#5 - A5 -', 'G5 - - - D5 - B4 A4', 'G4 - - - - - - .'],
  harm: bars(DANZA_HARM, DANZA_PROG),
  bass: [...bars(DANZA_BASS, DANZA_PROG.slice(0, 15)), 'G2 - - - G2 - . .'],
  dr1: [...R('h . h . h . h .', 3), 'h . h h h . h .', ...R('h . h . h . h .', 3), 'h . h h h h h .',
        ...R('h . h . h . h .', 3), 'h . h h h . h .', ...R('h . h . h . h .', 3), 'h . . . . . . .'],
  dr2: [...R('. . . . . . . .', 8), ...R('c . . b . . c .', 7), 'c . . . . . . .']
};

// Bolero (wounded): slow, minor, maracas and a soft conga. D minor, 8 bars.
const LAMENT = {
  lead: ['A4 - - - G4 - F4 E4', 'F4 - - - D4 - - -', 'Bb4 - - - A4 - G4 F4', 'E4 - - - - - A4 -',
         'D5 - - - C5 - Bb4 A4', 'Bb4 - - - F4 - G4 A4', 'G4 - - - Bb4 - A4 G4', 'E4 - - - C#4 - . .'],
  harm: ['F4 - - - - - - -', 'F4 - - - - - - -', 'D4 - - - - - - -', 'C#4 - - - - - - -',
         'F4 - - - - - - -', 'D4 - - - - - - -', 'D4 - - - - - - -', 'C#4 - - - - - - -'],
  bass: ['D2 - - - A2 - - -', 'D2 - - - A2 - - -', 'G2 - - - D3 - - -', 'A2 - - - E2 - - -',
         'D2 - - - A2 - - -', 'Bb2 - - - F2 - - -', 'G2 - - - D3 - - -', 'A2 - - - E2 - - -'],
  dr1: [...R('h . h . h . h .', 7), 'h . h h h . . .'],
  dr2: [...R('c . . b . . c .', 3), 'c . b b . . c .', ...R('c . . b . . c .', 3), 'c . b b c . . .']
};
Retro.music.add({
  seis: song(132, SEIS),
  plena: song(116, PLENA),
  plenaFast: song(134, Object.assign({}, PLENA, { dr3: PLENA_REQUINTO })),
  danza: song(84, DANZA),
  lament: song(70, LAMENT)
});
})();

/* La Borinqueña, the danza (Félix Astol Artés, 1867; public domain), transcribed from the
   string-trio score: Violin I = lead, Violin II = harmony, cello = bass. 4/4 at quarter = 68,
   so each bar below is 16 sixteenths. B-flat major. The score's nine bars loop. */
(() => {
const { song } = Retro.music;
Retro.music.add({
  borinquena: song(68, {
    lead: ['D5 - - - - - - - - - C5 Bb4 A4 - C5 -', 'Bb4 - - - G4 - A4 - Bb4 - A4 - C5 - Bb4 -', 'A4 - - - - - - - - - - - . . . .',
           'C5 - - - - - - - - - B4 C5 D5 - Eb5 -', 'Eb5 - - - D5 - Bb4 - A4 - Bb4 C5 D5 - C5 -', 'Bb4 - - - . . . . C5 - B4 C5 D5 - Eb5 -',
           'D5 - C5 - D5 - - - C5 - B4 C5 D5 - Eb5 -', 'D5 - - - - - - - C5 - Bb4 A4 Bb4 - G4 -', 'F4 - Bb4 - D5 - - - C5 - D5 Eb5 D5 - C5 -'],
    harm: ['Bb4 - - - - - - - - - A4 G4 F#4 - A4 -', 'G4 - - - D4 - F#4 - G4 - F#4 - A4 - G4 -', 'F#4 - - - - - - - - - - - . . . .',
           'F#4 - - - - - - - - - G#4 A4 Bb4 - C5 -', 'A4 - - - Bb4 - G4 - F#4 - G4 A4 F#4 - A4 -', 'G4 - - - . . . . A4 - G#4 A4 Bb4 - A4 -',
           'Bb4 - A4 - Bb4 - - - G4 - G#4 A4 Bb4 - C5 -', 'Bb4 - - - - - - - G4 - G4 F4 G4 - C4 -', 'D4 - F4 - Bb4 - - - Eb4 - F4 G4 F4 - Eb4 -'],
    bass: ['G3 - - - Gb3 - F3 - E3 - - - D3 - - -', 'G3 - - - G3 - A3 - Eb3 - - - C3 - C#3 -', 'D3 - D3 E3 F#3 - F#3 G3 A3 - A3 Bb3 C4 - D4 -',
           'D3 - D3 E3 F#3 G3 A3 Bb3 C4 - - - E3 - - -', 'F3 - - - Bb2 - G2 - D3 - Eb3 D3 A3 - D3 -', 'G3 - - - Eb3 - E3 - F3 - - - F3 - - -',
           'Bb2 - - - D3 - Eb3 - F3 - - - F3 - - -', 'Bb2 - - - Bb2 - Bb2 - C3 - - - Eb3 - - -', 'F3 - - - - - - - F2 - - - F2 - - -']
  })
});
})();
