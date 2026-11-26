/* Chapter: No están solos, Barrio Obrero, 2025–2026. Original bomba with güira.
   Bomba's Afro-Caribbean roots are shared across Puerto Rico, the Dominican Republic, and Haiti: the barriles
   (buleador low, primo answering), the cuá, the maraca, and here the Dominican güira's bright metal scrape,
   the three islands' rhythms in one ensemble. Drums: B / U = buleador open / muffled, P = primo, K = cuá,
   M = maraca, J = güira. 4/4, 16 sixteenths a bar. */
(() => {
const { song } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const REST = '. . . . . . . . . . . . . . . .';
const CUA = 'K . K . K K . K . K K . K . K .';
const BULEADOR = ['B . . U . . B . B . . U . . B .', 'B . . U . . B . B . . U . U B .'];
const GUIRA = 'J . J J J . J J J . J J J . J J';
const MARACA = 'M . M . M . M . M . M . M . M .';
const PRIMO = [REST, '. . . . . . . . . . P . . . . .', REST, '. . . . . . P . . . . . P . . .',
  '. . P . . . . . . . P . . . . .', '. . . . P . . . . . P . P . . .', '. . P . . . P . . . . . P . . .', '. . . . . . . . . . . . P . P .',
  'P . . . . . P . . . . . P . . .', '. . P . . . . . . . P . . . P .', 'P . . . P . . . . . P . . . . .', '. . P . . . P . . . P . P . P .',
  'P . . P . . P . . . P . P . . .', '. . P . P . . . P . P . . . P .', 'P . P . . . P . P . P . P . P .', 'P . P . P . P . P P P . P . . .'];
const CALLE = { dr1: [CUA], dr2: BULEADOR, dr3: PRIMO, dr4: [...R(REST, 4), ...R(GUIRA, 12)], dr5: [MARACA] };
const VIGILIA = { dr1: [CUA], dr2: ['B . . U . . B . B . . U . . B .', 'B . . U . U B . B . . U . U B U'],
  dr3: ['P . . . P . . . P . P . . . P .', '. . P . P . . . P . . . P . P .', 'P . P . . . P . P . P . P . . .', 'P . P . P . P . P P P . P . P .'], dr4: [GUIRA], dr5: [MARACA] };
const INTRO = { dr1: [CUA], dr2: BULEADOR, dr3: [REST, REST, REST, '. . . . . . . . . . P . P . P .'], dr4: [REST, REST, GUIRA, GUIRA] };
Retro.music.add({
  bombaBarrioIntro: song(100, INTRO),
  bombaBarrio: song(112, CALLE),
  bombaVigilia: song(120, VIGILIA)
});
})();
