/* Chapter: Vieques I, La Flotilla, 1979. Original music in the style of the nueva canción (nueva trova)
   of 1970s Puerto Rico: the protest-song movement of Roy Brown, Andrés Jiménez "El Jíbaro", Antonio Cabán Vale
   "El Topo", and Haciendo Punto en Otro Son, whose singers took up the cause of Vieques. Built on the cuatro
   puertorriqueño, the island's own ten-string instrument, over acoustic guitar. Quiet, reflective, resolved.
   All melodies are original. Channels: cuatro, guitar, bass. Drum: g = güiro (light, victory only).
   6/8 time: each bar is 12 sixteenths. */
(() => {
const { song, bars } = Retro.music;
const R = (p, n) => Array(n).fill(p);
// guitar arpeggios, one chord per bar: root, fifth, octave, third, fifth, octave in eighth notes
const ARP = { Am: 'A2 - E3 - A3 - C4 - E3 - A3 -', G: 'G2 - D3 - G3 - B3 - D3 - G3 -', F: 'F2 - C3 - F3 - A3 - C3 - F3 -',
              E: 'E2 - B2 - E3 - G#3 - B2 - E3 -', Dm: 'D2 - A2 - D3 - F3 - A2 - D3 -', C: 'C3 - G3 - C4 - E4 - G3 - C4 -', Em: 'E2 - B2 - E3 - G3 - B2 - E3 -' };
// the victory guitar ripples in sixteenths, like a warm strum
const STRUM = { C: 'C3 G3 C4 E4 G3 C4 C3 G3 C4 E4 G3 C4', G: 'G2 D3 G3 B3 D3 G3 G2 D3 G3 B3 D3 G3', Am: 'A2 E3 A3 C4 E3 A3 A2 E3 A3 C4 E3 A3',
                F: 'F2 C3 F3 A3 C3 F3 F2 C3 F3 A3 C3 F3', Em: 'E2 B2 E3 G3 B2 E3 E2 B2 E3 G3 B2 E3' };
const LOW = { Am: 'A1 - - - - - E2 - - - - -', G: 'G1 - - - - - D2 - - - - -', F: 'F1 - - - - - C2 - - - - -', E: 'E1 - - - - - B1 - - - - -',
              Dm: 'D2 - - - - - A1 - - - - -', C: 'C2 - - - - - G1 - - - - -', Em: 'E1 - - - - - B1 - - - - -' };

// Canción del mar (gameplay): A minor, the descending cadence of Latin American song, then a turn and home
const P1 = ['Am', 'G', 'F', 'E', 'Am', 'G', 'F', 'E', 'Dm', 'Am', 'G', 'C', 'F', 'Dm', 'E', 'E'];
const MAR = {
  cuatro: ['E5 - - - - - D5 - C5 - B4 -', 'D5 - - - - - B4 - - - G4 -', 'C5 - - - A4 - F4 - A4 - C5 -', 'B4 - - - - - - - G#4 - - -',
           'A4 B4 C5 D5 E5 - - - A5 - G5 -', 'G5 - F5 - E5 - D5 - - - B4 -', 'A4 - C5 - F5 - E5 - D5 - C5 -', 'B4 - - - G#4 A4 B4 - - - - -',
           'D5 - - - F5 - A5 - - - F5 -', 'E5 - - - C5 - A4 - - - C5 -', 'D5 - B4 - G4 - B4 - D5 - G5 -', 'E5 - - - - - C5 - - - E5 -',
           'F5 - E5 - D5 - C5 - - - A4 -', 'D5 - - - F5 E5 D5 - - - A4 -', 'G#4 - B4 - E5 - D5 - B4 - G#4 -', 'E4 - - - - - - - - - . .'],
  guitar: bars(ARP, P1),
  bass: bars(LOW, P1)
};

// Regreso (victory): C major, the boats coming home, the guitar opening into a strum, a light güiro
const P2 = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'C', 'Em', 'F', 'G', 'Am', 'F', 'G', 'C'];
const REGRESO = {
  cuatro: ['E5 - - - G5 - - - E5 - D5 -', 'D5 - - - B4 - - - D5 - G5 -', 'C5 - - - E5 - - - A5 - G5 -', 'F5 - E5 - D5 - C5 - - - A4 -',
           'G4 A4 B4 C5 E5 - - - G5 - E5 -', 'D5 - - - G5 - F5 - E5 - D5 -', 'C5 - A4 - C5 - F5 - - - E5 -', 'D5 - - - B4 - - - G4 - - -',
           'C5 - E5 - G5 - - - C6 - - -', 'B5 - - - G5 - E5 - - - G5 -', 'A5 - - - F5 - C5 - - - F5 -', 'G5 - F5 - E5 - D5 - - - B4 -',
           'C5 - - - E5 - A5 - - - E5 -', 'F5 - E5 - D5 - C5 - - - A4 -', 'B4 - D5 - G5 - F5 - D5 - B4 -', 'C5 - - - - - - - - - . .'],
  guitar: bars(STRUM, P2),
  bass: bars(Object.assign({}, LOW, { C: 'C2 - - - - - G1 - - - - -' }), P2),
  dr1: ['g . . . . . g . . . g .']
};

// Amanecer (intro): the guitar alone before dawn, the cuatro answering on the last bar
const INTRO = {
  guitar: bars(ARP, ['Am', 'G', 'F', 'E']),
  cuatro: ['. . . . . . . . . . . .', '. . . . . . . . . . . .', '. . . . . . . . . . . .', 'B4 C5 B4 A4 G#4 - - - E4 - - -']
};

// Vigilia (used in Vieques II, the camps in the bombing range, 1999–2000): suspense and waiting. D minor, slow, the guitar reduced to single notes, a low pedal
// held under each bar, the cuatro answering in short hesitant phrases with long silences, a soft heartbeat on the low barril.
// The E-flat chord (the flat second) gives the unease.
const GT = { Dm: 'D3 - - - - - A2 - - - - -', Bb: 'A#2 - - - - - F3 - - - - -', A: 'A2 - - - - - E3 - - - - -', Gm: 'G2 - - - - - D3 - - - - -', Eb: 'D#3 - - - - - A#2 - - - - -' };
const PED = { Dm: 'D2 - - - - - - - - - - -', Bb: 'A#1 - - - - - - - - - - -', A: 'A1 - - - - - - - - - - -', Gm: 'G1 - - - - - - - - - - -', Eb: 'D#2 - - - - - - - - - - -' };
const PV = ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Dm', 'Gm', 'A', 'Bb', 'Gm', 'Eb', 'A', 'Dm', 'Bb', 'A', 'A'];
const VIGILIA = {
  guitar: bars(GT, PV),
  drone: bars(PED, PV),
  cuatro: ['. . . . . . . . . . . .', 'A4 - - - - - - - A#4 - - -', '. . . . . . . . . . . .', 'C#5 - - - - - E5 - - - - -',
           '. . . . . . . . . . . .', 'F5 - - - E5 - - - D5 - - -', '. . . . . . . . . . . .', 'C#5 - - - - - - - A4 - - -',
           '. . . . . . D5 - - - - -', 'D5 - - - A#4 - - - G4 - - -', 'G4 - - - - - - - - - - -', 'A4 - - - - - C#5 - - - - -',
           '. . . . . . . . . . . .', 'F4 - - - - - - - - - - -', 'E4 - - - - - A4 - - - - -', 'A4 - - - - - - - - - . .'],
  dr1: R('U . U . . . . . . . . .', 16)
};

Retro.music.add({
  trovaVigilia: song(58, VIGILIA),
  trovaIntro: song(76, INTRO),
  trovaMar: song(84, MAR),
  trovaRegreso: song(96, REGRESO)
});
})();
