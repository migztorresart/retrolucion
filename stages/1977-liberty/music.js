/* Chapter: Statue of Liberty, 1977. Original bomba, minimalist: just the core ensemble.
   Bomba is the Afro-Puerto Rican music born on the island's sugar plantations, and in 1970s New York it was
   taken up again as a sound of identity and resistance. Two barriles (the low buleador holding the base,
   the high primo calling and answering), the cuá (two sticks on wood), and a single maraca.
   Gameplay and intro in the sicá rhythm; the victory in a faster, fuller bomba.
   Drums: B / U = buleador open / muffled, P = primo slap, K = cuá, M = maraca. Each bar is 16 sixteenths (4/4). */
(() => {
const { song } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const REST = '. . . . . . . . . . . . . . . .';
const CUA = 'K . K . K K . K . K K . K . K .';
const BULEADOR = ['B . . U . . B . B . . U . . B .', 'B . . U . . B . B . . U . U B .'];
const MARACA = 'M . M . M . M . M . M . M . M .';
// the primo: sparse at first, answering more as the tension builds, then a run before the loop
const PRIMO = [
  REST, '. . . . . . . . . . P . . . . .', REST, '. . . . . . P . . . . . P . . .',
  '. . P . . . . . . . P . . . . .', REST, '. . . . P . . . . . P . P . . .', '. . . . . . . . . . . . P . P .',
  'P . . . . . P . . . . . P . . .', '. . P . . . . . . . P . . . P .', 'P . . . P . . . . . P . . . . .', '. . P . . . P . . . P . P . P .',
  'P . . P . . P . . . P . P . . .', '. . P . P . . . P . P . . . P .', 'P . P . . . P . P . P . P . P .', 'P . P . P . P . P P P . P . . .'
];

const SICA = {
  dr1: [CUA],
  dr2: BULEADOR,
  dr3: PRIMO,
  dr4: [...R(REST, 4), ...R(MARACA, 12)]
};

// Introducción: the buleador and cuá alone, then the primo's first call
const INTRO = {
  dr1: [CUA],
  dr2: BULEADOR,
  dr3: [REST, REST, REST, '. . . . . . . . . . P . P . P .']
};

// Victory: faster and full, the primo answering on every bar, the maraca throughout
const VICTORIA = {
  dr1: [CUA],
  dr2: ['B . . U . . B . B . . U . . B .', 'B . . U . U B . B . . U . U B U'],
  dr3: ['P . . . P . . . P . P . . . P .', '. . P . P . . . P . . . P . P .', 'P . P . . . P . P . P . P . . .', 'P . P . P . P . P P P . P . P .'],
  dr4: [MARACA]
};

Retro.music.add({
  bombaIntro: song(104, INTRO),
  bombaSica: song(108, SICA),
  bombaVictoria: song(124, VICTORIA)
});
})();
