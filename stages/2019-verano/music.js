/* Chapter: Verano boricua, July 2019. Original music. For the marches: plena, the music of Puerto Rican protest, with
   the seguidor and punteador panderos, the requinto answering, the güiro, and pots and pans struck in time (O).
   For the Cathedral steps and the victory: a reggaetón dembow beat. Reggaetón was born in Puerto Rico; perreo
   combativo danced the governor out. All melodies are original.
   Plena drums: l = seguidor, m = punteador, r = requinto, g = güiro, O = pot. Dembow: k = kick, s = snare, h = hat,
   H = claps. Plena is 2/4 in 8 steps; dembow is 4/4 in 16 steps. */
(() => {
const { song, bars } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const LOW8 = { Am: 'A2 - - - E2 - - -', Dm: 'D2 - - - A2 - - -', E7: 'E2 - - - B1 - - -', G: 'G2 - - - D2 - - -', C: 'C3 - - - G2 - - -' };
const PLENA_PROG = ['Am', 'Am', 'Dm', 'Am', 'E7', 'E7', 'Am', 'Am'];
const PLENA = {
  guitar: ['A4 - C5 - E5 - D5 C5', 'B4 - A4 - . . A4 -', 'D5 - F5 - A5 - G5 F5', 'E5 - - - . . C5 -',
           'B4 - D5 - E5 - D5 B4', 'G#4 - A4 - B4 - . .', 'C5 - B4 - A4 - G#4 -', 'A4 - - - . . . .'],
  bass: bars(LOW8, PLENA_PROG),
  dr1: ['l . l . l . l .'], dr2: ['. m . m . m m .'], dr3: [...R('. . . . . . . .', 3), 'r . . r . r . .'],
  dr4: ['g . g g g . g g'], dr5: ['. . O . . . O .']
};
// dembow: the kick on every beat, the snare on the 3-3-2, hats, claps; a dark minor synth loop over it
const LOW16 = { Am: 'A1 - - - - - - - A1 - - - E2 - - -', F: 'F1 - - - - - - - F1 - - - C2 - - -', C: 'C2 - - - - - - - C2 - - - G1 - - -', G: 'G1 - - - - - - - G1 - - - D2 - - -' };
const DEM_PROG = ['Am', 'F', 'C', 'G'];
const DEMBOW = {
  lead: ['E5 - . E5 - . D5 - C5 - . C5 - . B4 -', 'A4 - . A4 - . C5 - . - - - . . . .', 'G4 - . G4 - . A4 - C5 - . E5 - . D5 -', 'B4 - - - . . . . . . . . . . . .'],
  bass: bars(LOW16, DEM_PROG),
  dr1: ['k . . . k . . . k . . . k . . .'], dr2: ['. . . s . . s . . . . s . . s .'],
  dr3: ['h . h . h . h . h . h . h . h .'], dr4: ['. . . . H . . . . . . . H . . .']
};
Retro.music.add({ plenaVerano: song(104, PLENA), dembowCombativo: song(96, DEMBOW) });
})();
