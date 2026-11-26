/* Chapter: La conspiración de Marcos Xiorro, Bayamón, 1821. Original bomba in the yubá feel, in six:
   the buleador low and patient, the cuá's sticks, the maraca, and the primo answering. Quiet for the night in the
   cane; full when the gathering is called. Drums: B / U = buleador open / muffled, P = primo, K = cuá, M = maraca.
   Each bar is 12 sixteenths (6/8). */
(() => {
const { song } = Retro.music;
const R = (p, n) => Array(n).fill(p);
const REST = '. . . . . . . . . . . .';
const CUA = 'K . K K . K K . K K . K';
const BUL = ['B . . U . . B . . U . .', 'B . . U . . B . U U . .'];
const MAR = 'M . . M . . M . . M . .';
// Quiet, for moving through the cane: the cuá and a soft buleador, the primo only now and then
const YUBA = {
  dr1: [CUA], dr2: BUL,
  dr3: [REST, REST, REST, '. . . . . . . . . P . .', REST, REST, '. . . P . . . . . . . .', '. . . . . . P . . P . .']
};
// The gathering: the primo answering every bar, the maraca, everyone in
const YUBA_FULL = {
  dr1: [CUA], dr2: BUL, dr4: [MAR],
  dr3: ['P . . . . P . . P . . .', '. . P . . . P . . P . P', 'P . P . . P . . P . . .', '. . P . P . P . P P . P']
};
Retro.music.add({ bombaYuba: song(96, YUBA), bombaYubaFull: song(108, YUBA_FULL) });
})();
