/* Retrolución: the chapters, in order. A chapter becomes playable once its stage file exists
   (stages/<id>/stage.js). Chapters without a stage show "In development" on the map.
   Text can be a plain string (same in both languages) or { en, es }.
   Chapters on the island use lon/lat. Chapters in the diaspora use inset: [x, y] on the small
   East Coast map in the corner (New York near the top right of it, Washington lower left).
   Memoria entries (ids starting with m-) are interludes of remembrance, defined in stages/memoria/memoria.js. */
const M = (en, es) => ({ en: 'Memoria: ' + en, es: 'Memoria: ' + es });
Retro.chapters([
  { id: '1511-taino',        year: 1511, title: { en: 'Taíno rebellion', es: 'Rebelión taína' },          place: 'Guaynía',   lon: -66.95, lat: 17.99 },
  { id: '1821-bayamon',      year: 1821, title: { en: 'Marcos Xiorro conspiracy', es: 'Conspiración de Marcos Xiorro' }, place: 'Bayamón', lon: -66.16, lat: 18.36 },
  { id: '1868-lares',        year: 1868, title: { en: 'El Grito de Lares', es: 'El Grito de Lares' }, place: 'Lares',     lon: -66.88, lat: 18.30 },
  { id: '1897-yauco',        year: 1897, title: { en: 'La Intentona de Yauco', es: 'La Intentona de Yauco' }, place: 'Yauco',     lon: -66.84, lat: 18.08 },
  { id: 'm-1898-carlisle',   year: 1898, title: M('Carlisle', 'Carlisle'), place: { en: 'Carlisle, Pennsylvania', es: 'Carlisle, Pensilvania' }, inset: [22, 17] },
  { id: '1934-huelga',       year: 1934, title: { en: 'The Cane Strike', es: 'La huelga cañera' },          place: 'Fajardo',   lon: -65.65, lat: 18.33 },
  { id: 'm-1935-rio-piedras', year: 1935, title: M('Río Piedras', 'Río Piedras'),                           place: 'Río Piedras', lon: -66.05, lat: 18.38 },
  { id: 'm-1937-operacion',  year: 1937, title: M('La Operación', 'La Operación'),                         place: 'Puerto Rico', lon: -66.32, lat: 18.31 },
  { id: 'm-1937-ponce',      year: 1937, title: M('Ponce Massacre', 'Masacre de Ponce'),                   place: 'Ponce',     lon: -66.61, lat: 18.01 },
  { id: 'm-1948-mordaza',    year: 1948, title: M('The gag law', 'La Ley de la Mordaza'),                  place: 'San Juan',  lon: -65.96, lat: 18.42 },
  { id: '1950-jayuya',       year: 1950, title: { en: 'Jayuya uprising', es: 'Levantamiento de Jayuya' },    place: 'Jayuya',    lon: -66.59, lat: 18.21 },
  { id: '1950-utuado',       year: 1950, title: { en: 'Utuado and San Juan I: Utuado', es: 'Utuado y San Juan I: Utuado' }, place: 'Utuado',    lon: -66.70, lat: 18.29 },
  { id: 'm-1950-utuado',     year: 1950, title: M('The Utuado Massacre', 'La Masacre de Utuado'),          place: 'Utuado',    lon: -66.76, lat: 18.24 },
  { id: '1950-sanjuan',      year: 1950, title: { en: 'Utuado and San Juan II: Salón Boricua', es: 'Utuado y San Juan II: Salón Boricua' }, place: { en: 'Santurce', es: 'Santurce' }, lon: -66.05, lat: 18.43 },
  { id: 'm-1951-albizu',     year: 1951, title: M('Albizu in La Princesa', 'Albizu en La Princesa'),       place: { en: 'Old San Juan', es: 'Viejo San Juan' }, lon: -66.12, lat: 18.47 },
  { id: '1954-washington',   year: 1954, title: { en: 'Washington (interlude)', es: 'Washington (interludio)' }, place: 'Washington, D.C.', inset: [32, 30] },
  { id: '1969-young-lords',  year: 1969, title: { en: 'Young Lords I: The Garbage Offensive', es: 'Young Lords I: La Ofensiva de la Basura' },
    place: { en: 'East Harlem and the South Bronx', es: 'El Barrio y el Sur del Bronx' }, inset: [52, 4] },
  { id: '1970-lincoln',      year: 1970, title: { en: 'Young Lords II: Lincoln Hospital', es: 'Young Lords II: Hospital Lincoln' }, place: { en: 'South Bronx', es: 'Sur del Bronx' }, inset: [60, 6] },
  { id: 'm-1970-culebra',    year: 1970, title: M('Culebra', 'Culebra'),                                   place: 'Culebra',   lon: -65.30, lat: 18.31 },
  { id: '1977-liberty',      year: 1977, title: { en: 'Statue of Liberty', es: 'Estatua de la Libertad' },
    place: { en: 'New York', es: 'Nueva York' }, inset: [66, 12] },
  { id: 'm-1978-cerro-maravilla', year: 1978, title: M('Cerro Maravilla', 'Cerro Maravilla'),             place: 'Cerro Maravilla', lon: -66.53, lat: 18.15 },
  { id: '1979-vieques',      year: 1979, title: { en: 'Vieques I: The Flotilla', es: 'Vieques I: La Flotilla' }, place: 'Vieques', lon: -65.50, lat: 18.10 },
  { id: 'm-1987-carpetas',   year: 1987, title: M('Las carpetas', 'Las carpetas'),                         place: 'Puerto Rico', lon: -66.42, lat: 18.38 },
  { id: '1999-vieques',      year: 1999, title: { en: 'Vieques II: The Camp', es: 'Vieques II: El Campamento' }, place: 'Vieques', lon: -65.36, lat: 18.11 },
  { id: '2017-maria',        year: 2017, title: { en: 'Hurricane María', es: 'Huracán María' },              place: 'Toa Baja',  lon: -66.24, lat: 18.45 },
  { id: '2019-verano',       year: 2019, title: { en: 'Verano boricua', es: 'Verano boricua' }, place: 'San Juan',  lon: -66.05, lat: 18.47 },
  { id: '2023-adjuntas',     year: 2023, title: { en: 'Energy Insurrection', es: 'Insurrección energética' }, place: 'Adjuntas', lon: -66.72, lat: 18.16 },
  { id: '2026-loiza',        year: 2026, title: { en: 'Adolfina vive', es: 'Adolfina vive' },              place: 'Loíza',     lon: -65.88, lat: 18.43 },
  { id: '2026-esencia',      year: 2026, title: { en: 'Esencia: Cabo Rojo se defiende', es: 'Esencia: Cabo Rojo se defiende' }, place: 'Cabo Rojo', lon: -67.17, lat: 18.01 },
  { id: '2026-barrio-obrero', year: 2026, title: { en: 'No están solos', es: 'No están solos' }, place: 'San Juan', lon: -66.04, lat: 18.43 },
  { id: '2026-finca',         year: 2026, title: { en: 'La finca', es: 'La finca' }, place: 'Orocovis', lon: -66.39, lat: 18.23 },
  { id: 'fantasma',          year: null, title: { en: 'The Ghost of Colón', es: 'El fantasma de Colón' }, place: { en: 'El Morro', es: 'El Morro' }, lon: -66.12, lat: 18.47 },
  { id: 'libre',             year: null, title: 'Borikén Libre',                     place: { en: 'Finale', es: 'Final' }, lon: -66.59, lat: 18.17 },
  { id: 'bonus-amanecer',    year: null, bonus: 'ending', title: { en: 'El amanecer (alternate ending)', es: 'El amanecer (final alterno)' }, place: { en: 'Imagined', es: 'Imaginado' }, lon: -66.52, lat: 18.10 },
  { id: 'bonus-areyto',      year: null, bonus: 'cards', title: { en: 'Bonus: The areyto of memory', es: 'Bonus: El areyto de la memoria' }, place: { en: 'A batey', es: 'Un batey' }, lon: -66.70, lat: 18.29 }
]);
