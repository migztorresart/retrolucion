/* Retrolución: Borikén Libre. Shared engine.
   Everything every stage needs lives here: rendering, controls, combat, music, screens,
   portraits, the chapter map, and saved progress. Stages (in /stages) only describe content. */
window.Retro = (() => {
'use strict';
const $ = id => document.getElementById(id);

/* ================= utilities ================= */
let seed = 1950;
const rnd = () => (seed = (seed * 16807) % 2147483647, (seed - 1) / 2147483646);
const reseed = s => { seed = s; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shade(col, amt) {
  // accepts '#rrggbb' or the 'rgb(r,g,b)' this function returns, so shades can be shaded again
  let rr, gg, bb;
  if (col[0] === '#') { const n = parseInt(col.slice(1), 16); rr = n >> 16; gg = (n >> 8) & 255; bb = n & 255; }
  else { const m = col.match(/\d+/g) || [0, 0, 0]; rr = +m[0]; gg = +m[1]; bb = +m[2]; }
  const f = v => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `rgb(${f(rr)},${f(gg)},${f(bb)})`;
}
function speckle(g, w, h, base, n, v, ox = 0, oy = 0) {
  for (let i = 0; i < n; i++) { g.fillStyle = shade(base, (rnd() - .5) * v); g.fillRect(ox + (rnd() * w | 0), oy + (rnd() * h | 0), 1 + (rnd() * 2 | 0), 1); }
}
function flagCanvas() {
  const c = cv(30, 20), g = c.getContext('2d');
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#f3efe4' : '#c8372d'; g.fillRect(0, i * 4, 30, 4); }
  g.fillStyle = '#5aa8e0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(15, 10); g.lineTo(0, 20); g.closePath(); g.fill();   // the light blue (celeste) of the flag
  g.fillStyle = '#ffffff'; g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.7 : 4.2, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(5.2 + Math.cos(a) * r, 10.4 + Math.sin(a) * r); }
  g.closePath(); g.fill();
  return c;
}
// Is (x, y) inside a five-pointed star centered at (cx, cy) with outer radius R? For drawings made point by point.
function inStar(x, y, cx, cy, R) {
  let c = false; const P = [];
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? R * .42 : R; P.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  for (let i = 0, j = 9; i < 10; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; }
  return c;
}
// the flag of Puerto Rico in true color, pixel by pixel with a light dither, for a portrait drawn in tones:
// red and white stripes, the light blue (celeste) triangle, the white star
function paintFlag(g, x0, y0, x1, y1, band, triW, star) {
  const cy = (y0 + y1) / 2, H = y1 - y0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const tri = (x - x0) < (H / 2 - Math.abs(y + .5 - cy)) * triW;
    let col = Math.floor((y - y0) / band) % 2 ? '#f3efe4' : '#c8302a';
    if (tri) col = inStar(x + .5, y + .5, star[0], star[1], star[2]) ? '#f8f6f0' : '#5aa8e0';
    if ((x + y) % 2 && !tri) col = col === '#c8302a' ? '#b8282a' : '#e6e0d2'; else if ((x + y) % 2) col = col === '#5aa8e0' ? '#4e9ad4' : col;
    g.fillStyle = col; g.fillRect(x, y, 1, 1);
  }
}
function pixelText(txt, color, shadow) {
  const m = cv(8, 8).getContext('2d'); m.font = 'bold 11px "Courier New",monospace';
  const w = Math.ceil(m.measureText(txt).width) + 3, h = 19;
  const tmp = cv(w, h), tg = tmp.getContext('2d'); tg.font = m.font; tg.textBaseline = 'top'; tg.fillText(txt, 1, 5);
  const mask = tg.getImageData(0, 0, w, h).data, out = cv(w, h), o = out.getContext('2d');
  // small type turns an O slightly lopsided, with a stray pixel in its hole that reads as a Q: mirror each O's left half
  // onto its right so it comes out clean (monospace: every letter sits in a cell of the same width)
  const bits = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) bits[i] = mask[i * 4 + 3] > 110 ? 1 : 0;
  { const adv = tg.measureText('M').width;
    [...txt].forEach((ch, i) => {
      if (!'OÓ0'.includes(ch)) return;
      const c0 = Math.floor(1 + i * adv), c1 = Math.min(w, Math.ceil(1 + (i + 1) * adv));
      
      let bot = -1; for (let y = h - 1; y >= 0 && bot < 0; y--) for (let x = c0; x < c1; x++) if (bits[y * w + x]) { bot = y; break; }
      let top = bot; while (top > 0) { let any = false; for (let x = c0; x < c1; x++) if (bits[(top - 1) * w + x]) any = true; if (!any) break; top--; }   // the body, below any accent
      if (bot < 0) return;
      let lo = w, hi = -1; for (let y = top; y <= bot; y++) for (let x = c0; x < c1; x++) if (bits[y * w + x]) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
      for (let y = top; y <= bot; y++) for (let x = lo; x <= Math.floor((lo + hi) / 2); x++) bits[y * w + (hi - (x - lo))] = bits[y * w + x];
    }); }
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && bits[y * w + x] === 1;
  // which empty pixels lie outside the letters (flooded from the edges); the holes inside O, R, B, D are never reached,
  // so the drop shadow can't fall into them and turn an O into a Q
  const outside = new Uint8Array(w * h), q = [];
  for (let x = 0; x < w; x++) { q.push([x, 0], [x, h - 1]); } for (let y = 0; y < h; y++) { q.push([0, y], [w - 1, y]); }
  while (q.length) { const [x, y] = q.pop(); if (x < 0 || y < 0 || x >= w || y >= h || outside[y * w + x] || on(x, y)) continue; outside[y * w + x] = 1; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  const free = (x, y) => x >= w || y >= h || on(x, y) || outside[y * w + x];
  for (let pass = 0; pass < 2; pass++) {
    o.fillStyle = pass ? color : shadow;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y) && (pass || free(x + 1, y + 1))) o.fillRect(x + (pass ? 0 : 1), y + (pass ? 0 : 1), 1, 1);
  }
  out.className = 'ptitle'; return out;
}
const U = { rnd, reseed, cv, tex, clamp, shade, speckle, flagCanvas, pixelText, inStar, paintFlag };

/* ================= saved progress ================= */
// Saves in the player's browser. The single-file preview sets RETRO_PREVIEW and keeps progress in memory only.
const Save = {
  data: { done: {}, cards: {}, lang: null },
  // the preview keeps its own save, apart from the real game's
  key: () => window.RETRO_PREVIEW ? 'retrolucion-preview' : 'retrolucion',
  load() {
    try { const s = localStorage.getItem(this.key()); if (s) this.data = Object.assign({ done: {}, cards: {}, lang: null }, JSON.parse(s)); } catch (e) { }
  },
  store() { try { localStorage.setItem(this.key(), JSON.stringify(this.data)); } catch (e) { } },
  complete(id) { this.data.done[id] = true; const i = chapters.findIndex(c => c.id === id), nx = i >= 0 ? chapters.slice(i + 1).find(c => !!stages[c.id]) : null; if (nx) this.data.last = nx.id; this.store(); },
  reset() { this.data = { done: {}, cards: {}, lang: this.data.lang }; this.store(); }
};

/* ================= language (English / Español) ================= */
// Any text in a stage can be a plain string or { en: '...', es: '...' }. t() picks the current language.
let lang = 'en', refreshScreen = null;
const t = v => v == null ? '' : typeof v === 'string' ? v : (v[lang] != null ? v[lang] : v.en);
const UI = {
  map_you: { en: 'you', es: 'tú' }, map_done: { en: 'done', es: 'hecho' }, map_goal: { en: 'goal', es: 'meta' }, map_pick: { en: 'pick up', es: 'recoger' }, map_drop: { en: 'drop off', es: 'entregar' },
  map_work: { en: 'work here', es: 'trabajar' }, map_people: { en: 'people', es: 'gente' }, map_photo: { en: 'photo', es: 'foto' }, mapBack: { en: 'Back to the game (M)', es: 'Volver al juego (M)' },
  fullOn: { en: 'Full screen', es: 'Pantalla completa' }, fullOff: { en: 'Exit full screen', es: 'Salir de pantalla completa' },
  lockHint: { en: 'Your mouse now turns your view. Press Esc to get your pointer back.', es: 'Ahora el ratón mueve tu vista. Oprime Esc para recuperar el puntero.' },
  swapHow: { en: 'Q or mouse wheel to swap', es: 'Q o la rueda del ratón para cambiar' },
  install: { en: 'Install the game', es: 'Instalar el juego' },
  iosTitle: { en: 'Install on iPhone or iPad', es: 'Instalar en iPhone o iPad' }, iosSub: { en: 'In Safari, two taps', es: 'En Safari, dos toques' },
  iosText: { en: '1. Tap the Share button (the square with the arrow pointing up), at the bottom or top of Safari.\n2. Scroll down and tap "Add to Home Screen," then "Add."\nRetrolución appears on your home screen with its flag icon, opens full screen, and plays even without internet once you have visited.',
    es: '1. Toca el botón Compartir (el cuadrado con la flecha hacia arriba), abajo o arriba en Safari.\n2. Baja y toca "Agregar a pantalla de inicio", y después "Agregar".\nRetrolución aparece en tu pantalla de inicio con su ícono de bandera, abre en pantalla completa y se juega aun sin internet después de tu primera visita.' },
  menuHead: { en: 'PAUSED', es: 'PAUSA' }, resume: { en: 'Resume ▶', es: 'Seguir ▶' }, restart: { en: 'Restart chapter', es: 'Reiniciar capítulo' },
  toTitle: { en: 'Main menu', es: 'Menú principal' }, menuBtn: { en: 'Menu', es: 'Menú' },
  menuNote: { en: 'Leaving a chapter keeps everything you have finished.', es: 'Salir de un capítulo no borra nada de lo que ya terminaste.' },
  toCredits: { en: 'Skip to the credits', es: 'Ir a los créditos' },
  createdBy: { en: 'Created by', es: 'Creado por' },
  hdOn: { en: 'HD: on', es: 'HD: sí' }, hdOff: { en: 'HD: off', es: 'HD: no' },
  thanksHead: { en: '¡GRACIAS!', es: '¡GRACIAS!' },
  thanksText: { en: 'Thank you for remembering. Retrolución is free for everyone, made with love by one artist and his family. If this game meant something to you, grown-ups can help keep it free and growing.', es: 'Gracias por recordar. Retrolución es gratis para todos, hecho con amor por un artista y su familia. Si este juego significó algo para ti, los adultos pueden ayudar a que siga gratis y creciendo.' },
  supportCta: { en: 'Support the game ♥', es: 'Apoya el juego ♥' }, supportShort: { en: '♥ Support the game', es: '♥ Apoya el juego' }, forGrownups: { en: 'For grown-ups · donations through PayPal', es: 'Para adultos · donaciones por PayPal' },
  play: { en: 'Play', es: 'Jugar' }, newGame: { en: 'New game', es: 'Juego nuevo' }, loadGame: { en: 'Load saved game', es: 'Cargar juego guardado' }, continue: { en: 'Continue', es: 'Continuar' },
  chapters: { en: 'Chapters', es: 'Capítulos' }, back: { en: 'Back', es: 'Volver' }, archive: { en: 'Archive', es: 'Archivo' },
  chapHead: { en: 'CHAPTERS', es: 'CAPÍTULOS' }, archHead: { en: 'ARCHIVE', es: 'ARCHIVO' },
  health: { en: 'Health', es: 'Salud' }, ammo: { en: 'Ammo', es: 'Balas' }, ammoName: { en: 'ammo', es: 'balas' },
  outOfAmmo: { en: 'Out of ammo. Find a crate.', es: 'Sin balas. Busca una caja.' },
  healthPlus: { en: '+25 health', es: '+25 de salud' },
  musicOn: { en: 'Music on', es: 'Música: sí' }, musicOff: { en: 'Music off', es: 'Música: no' },
  fire: { en: 'Fire', es: 'Disparar' },
  joyHint: { en: 'Left thumb: move. Right thumb: aim.', es: 'Pulgar izquierdo: moverte. Pulgar derecho: apuntar.' },
  ctrlTouch: { en: 'Left thumb moves, right thumb aims, Fire shoots.', es: 'El pulgar izquierdo te mueve, el derecho apunta y Disparar dispara.' },
  ctrlDesk: { en: 'WASD moves, mouse aims, click acts, E talks, Q swaps weapons, M opens the map, H opens the guide.', es: 'WASD para moverte, el ratón para apuntar, clic para actuar, E para hablar, Q cambia de arma, M abre el mapa, H abre la guía.' },
  paused: { en: 'Paused. Click to resume.', es: 'Pausa. Haz clic para seguir.' },
  tapBegin: { en: 'Tap to begin', es: 'Toca para comenzar' }, begin: { en: 'Begin ▶', es: 'Comenzar ▶' }, cont: { en: 'Continue ▶', es: 'Continuar ▶' }, tapContinue: { en: 'Tap to continue', es: 'Toca para continuar' },
  stDone: { en: 'Completed', es: 'Completado' }, stOpen: { en: 'Play', es: 'Jugar' },
  stLocked: { en: 'Locked', es: 'Bloqueado' }, stCards: { en: '🔒 Collect every history card · {n}/{m}', es: '🔒 Reúne todas las tarjetas de historia · {n}/{m}' }, stEnding: { en: '🔒 Finish the finale', es: '🔒 Termina el final' },
  endingNext: { en: 'Collect every history card to unlock an alternate ending: {n} of {m} so far.', es: 'Reúne todas las tarjetas de historia para desbloquear un final alterno: llevas {n} de {m}.' }, stBoss: { en: '🔒 Finish every chapter · {n}/{m}', es: '🔒 Termina todos los capítulos · {n}/{m}' },
  bossNext: { en: 'The Ghost of Colón waits until every chapter is done: {n} of {m} so far.', es: 'El fantasma de Colón espera hasta que termines todos los capítulos: llevas {n} de {m}.' },
  stFinale: { en: '🔒 Finish every chapter · {n}/{m}', es: '🔒 Termina todos los capítulos · {n}/{m}' },
  finaleNext: { en: 'Borikén Libre opens when every chapter, and the Ghost of Colón, is done: {n} of {m} so far.', es: 'Borikén Libre se abre cuando termines todos los capítulos y el fantasma de Colón: llevas {n} de {m}.' }, stDev: { en: 'In development', es: 'En desarrollo' }, stView: { en: 'View', es: 'Ver' },
  diaspora: { en: 'Diaspora', es: 'Diáspora' }, memoria: { en: 'Memoria', es: 'Memoria' },
  prelude: { en: 'Prelude', es: 'Preludio' }, preludeHead: { en: 'PRELUDE', es: 'PRELUDIO' },
  cont: { en: 'Continue', es: 'Continuar' }, skip: { en: 'Skip', es: 'Saltar' },
  mission: { en: 'MISSION', es: 'MISIÓN' },
  closeTap: { en: 'Tap to close', es: 'Toca para cerrar' }, closeKey: { en: 'Enter to close', es: 'Enter para cerrar' },
  reset: { en: 'Reset progress', es: 'Borrar progreso' }, resetConfirm: { en: 'Tap again to reset', es: 'Toca otra vez para borrar' },
  next: { en: 'Next', es: 'Siguiente' },
  nextDev: { en: 'Next chapter: {x}. In development.', es: 'Próximo capítulo: {x}. En desarrollo.' },
  tryAgain: { en: 'Try again', es: 'Intentar otra vez' },
  stats: { en: 'Time {t}. Enemies down: {k}.', es: 'Tiempo {t}. Enemigos abatidos: {k}.' },
  talk: { en: 'Talk', es: 'Hablar' }, swap: { en: 'Swap', es: 'Cambiar' }, help: { en: 'Help', es: 'Ayudar' },
  timeLeft: { en: 'Before dark', es: 'Antes del anochecer' },
  safeN: { en: 'Safe at the shelter: {n}/{m}', es: 'A salvo en el refugio: {n}/{m}' },
  noticed: { en: 'Noticed', es: 'Te notan' },
  pressHint: { en: 'Press {x}: Space or click', es: 'Presiona {x}: Espacio o clic' },
  pressHintTouch: { en: 'Tap {x}', es: 'Toca {x}' },
  landedN: { en: 'Landed: {n}', es: 'Desembarcados: {n}' },
  cardAdded: { en: 'Fact card added: {x}', es: 'Ficha añadida: {x}' },
  cardsCount: { en: '{n} of {m} fact cards', es: '{n} de {m} fichas' },
  cardMissing: { en: 'Not found yet. Talk to the {x}.', es: 'Aún no la encuentras. Habla con: {x}.' },
  archiveIntro: { en: 'Fact cards you collect by talking to people in each chapter.', es: 'Fichas que reúnes al hablar con la gente de cada capítulo.' },
  source: { en: 'Source', es: 'Fuente' }
};
// full screen: the whole page, on and off; the buttons hide where the browser can't do it (the iPhone's Safari)
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const fsOK = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
// On a Mac the browser slides the page into its own Space, an animation of about a second. Any second toggle during
// that slide would bounce the page straight back out, so toggles are ignored until the switch has settled.
let fsBusyUntil = 0;
function toggleFull() {
  if (performance.now() < fsBusyUntil) return;
  fsBusyUntil = performance.now() + 1500;
  const d = document.documentElement;
  if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else { const req = d.requestFullscreen || d.webkitRequestFullscreen; if (req) { const p = req.call(d); if (p && p.catch) p.catch(() => {}); } }
}
function fullLabel() { document.querySelectorAll('.full, .fsBig').forEach(b => { b.hidden = !fsOK() || (b.classList.contains('fsBig') && isTouch); b.textContent = ui(fsEl() ? 'fullOff' : 'fullOn'); }); }
// Installing the game: on browsers that can install apps (Chrome, Edge, Android) the button opens the browser's own
// prompt; on iPhone and iPad, where Apple allows no prompt, it shows how to add the game to the home screen. Hidden once
// the game runs as an installed app, and in the single-file preview.
let installEvt = null;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installedApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement);
function installLabel() { const b = $('installBtn'); if (!b) return; b.textContent = ui('install'); b.hidden = !!window.RETRO_PREVIEW || installedApp() || !(installEvt || isIOS()); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; installLabel(); });
addEventListener('appinstalled', () => { installEvt = null; installLabel(); });
function installGame() {
  if (installEvt) { const ev = installEvt; ev.prompt(); (ev.userChoice || Promise.resolve()).then(() => { installEvt = null; installLabel(); }); return; }
  showCard({ title: ui('iosTitle'), sub: ui('iosSub'), text: ui('iosText'), draw: (g, w, h) => {
    const R = (c, x, y, ww, hh) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
    R('#0d1526', 0, 0, w, h);
    // the Share button: a square with an arrow pointing up
    const sx = w * .2 - 14, sy = h / 2 - 14; g.strokeStyle = '#5aa8e0'; g.lineWidth = 2.5; g.strokeRect(sx, sy + 8, 28, 22);
    R('#0d1526', sx + 10, sy + 6, 8, 6); R('#5aa8e0', sx + 13, sy - 6, 2.5, 22); g.fillStyle = '#5aa8e0'; g.beginPath(); g.moveTo(sx + 14.2, sy - 10); g.lineTo(sx + 7, sy - 2); g.lineTo(sx + 21.5, sy - 2); g.closePath(); g.fill();
    // an arrow to the next step
    R('#f3e7c9', w * .38, h / 2 - 1, w * .2, 2.5); g.fillStyle = '#f3e7c9'; g.beginPath(); g.moveTo(w * .58 + 6, h / 2); g.lineTo(w * .58 - 2, h / 2 - 6); g.lineTo(w * .58 - 2, h / 2 + 6); g.closePath(); g.fill();
    // "Add to Home Screen": a square with a plus
    const ax = w * .8 - 14, ay = h / 2 - 14; g.strokeStyle = '#f3e7c9'; g.lineWidth = 2.5; g.strokeRect(ax, ay, 28, 28); R('#f3e7c9', ax + 13, ay + 6, 2.5, 16); R('#f3e7c9', ax + 6, ay + 13, 16, 2.5);
    g.fillStyle = '#f3e7c9'; g.font = 'bold 9px "Courier New",monospace'; g.textAlign = 'center'; g.fillText('1', w * .2, h - 12); g.fillText('2', w * .8, h - 12); g.textAlign = 'left';
  } });
}
// Support the game: the creator's PayPal donation page. Change it here, in this one place, and every button follows.
const SUPPORT_URL = 'https://www.paypal.com/donate?token=i4TFJXBXsT9xRd4TWeGdniabrNN-Y-RXCNTeo8Y05q9eWQUljGdVLsaVv3X7iBt6uu3pkFQ2fUWA8tcf';
// after the credits: a thank-you, and a way for grown-ups to support the game
function showThanks() {
  state = 'thanks'; setPlayUI(false);
  panel(add => {
    add('h2', '', ui('thanksHead'));
    add('p', '', ui('thanksText'));
    // the same pixel button as on the title screen, larger
    const src = $('supportImg').src;   // the button image, kept hidden on the page (the preview embeds it)
    const a = add('a', 'supportBig', `<img src="${src}" alt="${ui('supportCta')}">`); a.href = SUPPORT_URL; a.target = '_blank'; a.rel = 'noopener';
    add('p', 'note', ui('forGrownups'));
    const b = add('button', 'go alt', ui('toTitle')); b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); showTitle(); });
  });
}
const ui = (k, vars = {}) => t(UI[k]).replace(/\{(\w)\}/g, (m, v) => vars[v] != null ? vars[v] : m);
function applyText() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = ui(el.dataset.i18n); });
  document.querySelectorAll('.mute').forEach(b => { b.textContent = ui(Music.muted ? 'musicOff' : 'musicOn'); });
  document.querySelectorAll('.lang').forEach(b => { b.textContent = lang === 'en' ? 'Español' : 'English'; b.setAttribute('lang', lang === 'en' ? 'es' : 'en'); });
  fullLabel(); installLabel(); hdLook();
  $('ctrlHint').textContent = ui(isTouch ? 'ctrlTouch' : 'ctrlDesk');
  if (S) updateWeaponLabel();
}
function setLang(l) {
  lang = l; Save.data.lang = l; Save.store(); applyText();
  if (refreshScreen) refreshScreen();
}

/* ================= chapters and stages ================= */
const chapters = [], stages = {};
const built = ch => !!stages[ch.id];
const isDone = ch => !!Save.data.done[ch.id];
const UNLOCK_ALL = window.RETRO_UNLOCK || new URLSearchParams(location.search).get('unlock') === '1';
// Every chapter is open from the start, so players can jump around, except the last two, which stay locked in order:
// the Ghost of Colón (the final boss) opens when every other chapter but the finale is done, and the finale,
// Borikén Libre, opens when everything else is done, the Ghost of Colón included.
const FINALE = 'libre', BOSS = 'fantasma';
const GATES = { [BOSS]: [BOSS, FINALE], [FINALE]: [FINALE] };   // a locked chapter, and what doesn't count toward opening it
const gateProgress = id => { const skip = GATES[id] || [id]; const others = chapters.filter(c => !skip.includes(c.id) && !c.bonus && built(c)); return { n: others.filter(isDone).length, m: others.length }; };
// the bonuses: the areyto opens with every history card collected; El amanecer, with every card and the finale done
const allCards = () => { const c = cardTotals(); return c.m > 0 && c.n >= c.m; };
const finaleProgress = () => gateProgress(FINALE);
function isOpen(ch) {
  if (!built(ch)) return false;
  if (UNLOCK_ALL) return true;
  if (ch.bonus === 'cards') return allCards();
  if (ch.bonus === 'ending') return allCards() && isDone(chapterById(FINALE));
  if (!GATES[ch.id]) return true;
  const p = gateProgress(ch.id); return p.n >= p.m;
}
const chapterById = id => chapters.find(c => c.id === id);
const nextChapter = ch => chapters[chapters.indexOf(ch) + 1] || null;
// the saved game: where you were playing, kept as the chapter to load
const savedChapter = () => { const id = Save.data.last; const ch = id && chapters.find(c => c.id === id); if (ch && isOpen(ch)) return ch; return ch ? (chapters.find(c => isOpen(c) && !isDone(c)) || null) : null; };
const placeYear = ch => ch.year ? `${t(ch.place)}, ${ch.year}` : t(ch.place);

/* ================= sound effects ================= */
let AC = null;
function audio() {
  // newer iPhones (iOS 17+): play like a video does, so the silent switch doesn't mute the game
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
  if (AC && AC.state !== 'running' && AC.state !== 'closed') { const p = AC.resume(); if (p && p.catch) p.catch(() => {}); }
}
// Coming back to the game after switching apps: phones pause a page's sound when it goes to the background.
// Ask for it back as soon as the page is visible, and again on the next tap (phones only allow sound to start from
// a tap). If the phone shut the old sound system down for good, build a fresh one and restart the current song.
function wakeAudio(fromTap) {
  if (audioEl && Music.name && audioEl.paused && !Music.muted) audioEl.play().catch(() => {});
  if (!AC || AC.state === 'running') return;
  audio();
  if (fromTap) setTimeout(() => {
    if (!AC || AC.state === 'running') return;
    const name = Music.name;
    try { AC.close(); } catch (e) { }
    AC = null; Music.out = null; Music.cur = null; Music.pending = null; Music.name = '';
    audio(); if (name) playMusic(name);
  }, 450);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wakeAudio(false); });
addEventListener('pageshow', () => wakeAudio(false));
addEventListener('focus', () => wakeAudio(false));
['touchstart', 'pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { if (AC && AC.state !== 'running') wakeAudio(true); }, { capture: true, passive: true }));
function boom(dur, freq, vol) {
  if (!AC) return;
  const n = AC.sampleRate * dur | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.4);
  const s = AC.createBufferSource(); s.buffer = b;
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = AC.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(AC.destination); s.start();
}
function tone(f1, f2, dur, vol, type = 'square') {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur);
}

/* ================= 8-bit music engine ================= */
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = n => { const m = n.match(/^([A-G])([#b]?)(\d)$/); return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function parseLine(str) {
  const tk = str.trim().split(/\s+/), ev = new Array(tk.length).fill(null);
  for (let i = 0; i < tk.length; i++) {
    if (tk[i] === '-' || tk[i] === '.') continue;
    let d = 1; while (i + d < tk.length && tk[i + d] === '-') d++;
    ev[i] = { f: hz(midiOf(tk[i])), d };
  }
  return ev;
}
function song(bpm, parts) {
  const s = { bpm, ch: {}, len: 0 };
  for (const k in parts) {
    const line = parts[k].join(' ');
    s.ch[k] = k.startsWith('dr') ? line.trim().split(/\s+/) : parseLine(line);
    s.len = Math.max(s.len, s.ch[k].length);
  }
  return s;
}
const bars = (map, prog) => prog.map(c => map[c]);
const SONGS = {};
const Music = { cur: null, name: '', step: 0, next: 0, out: null, muted: false, pending: null, wave: null, noise: null };
function musicInit() {
  if (Music.out || !AC) return;
  Music.out = AC.createGain(); Music.out.gain.value = Music.muted ? 0 : .16; Music.out.connect(AC.destination);
  const n = 32, re = new Float32Array(n), im = new Float32Array(n);
  for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * .25);
  Music.wave = AC.createPeriodicWave(re, im);
  const b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  Music.noise = b;
  if (!Music.ticking) { Music.ticking = true; setInterval(musicTick, 25); }
}
// A stage may supply real recordings by song name (S.audio = { name: 'assets/file.mp3' }), for licensed or
// public-domain recordings; they play instead of the synthesized song of that name.
let audioEl = null;
function playMusic(name, atBar) {
  audio();
  const file = S && S.audio && S.audio[name];
  if (file) {
    if (!audioEl || audioEl.dataset.n !== name) {
      if (audioEl) audioEl.pause();
      audioEl = new Audio(file); audioEl.loop = true; audioEl.dataset.n = name; audioEl.volume = Music.muted ? 0 : .8;
      audioEl.play().catch(() => {});
    }
    if (AC) { Music.cur = null; Music.name = name; Music.pending = null; }
    return;
  }
  if (audioEl) { audioEl.pause(); audioEl = null; }
  if (!AC || !SONGS[name]) return; musicInit();
  if (Music.name === name && !Music.pending) return;
  if (atBar && Music.cur) { Music.pending = name; return; }
  Music.name = name; Music.cur = SONGS[name]; Music.step = 0; Music.pending = null; Music.next = AC.currentTime + .06;
}
function voice(k, f, t, dur) {
  if (k === 'flute' || k === 'conch') return windVoice(k, f, t, dur);
  if (k === 'requinto') return pluckVoice(f, t, dur);
  if (k === 'piano') return pluckVoice(f, t, Math.min(dur, .22));
  if (k === 'vibes') return vibesVoice(f, t, dur);
  if (k === 'cuatro') return stringVoice(f, t, dur, { vol: .24, bright: 5200, octave: .35, ring: .9 });
  if (k === 'guitar') return stringVoice(f, t, dur, { vol: .17, bright: 2200, octave: 0, ring: 1.4 });
  if (k === 'brass' || k === 'brass2') return brassVoice(f, t, dur, k === 'brass' ? .2 : .12);
  const o = AC.createOscillator(), g = AC.createGain();
  if (k === 'bass' || k === 'drone') o.type = 'triangle'; else if (k === 'lead') o.setPeriodicWave(Music.wave); else o.type = 'square';
  const v = k === 'bass' ? .55 : k === 'drone' ? .32 : k === 'lead' ? .3 : k === 'chant' ? .13 : .1;
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006);
  g.gain.setValueAtTime(v * .75, t + Math.min(.06, dur * .5)); g.gain.linearRampToValueAtTime(0, t + dur * .95);
  o.connect(g); g.connect(Music.out); o.start(t); o.stop(t + dur);
}
// flute: soft triangle with delayed vibrato. conch (fotuto): buzzy horn that slides up into the note.
function windVoice(k, f, t, dur) {
  const o = AC.createOscillator(), g = AC.createGain(), lfo = AC.createOscillator(), depth = AC.createGain();
  const flute = k === 'flute', v = flute ? .34 : .22, atk = flute ? .03 : .14;
  o.type = flute ? 'triangle' : 'sawtooth';
  o.frequency.setValueAtTime(flute ? f : f * .93, t);
  if (!flute) o.frequency.linearRampToValueAtTime(f, t + .22);
  lfo.frequency.value = flute ? 5.2 : 3; depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(f * (flute ? .012 : .006), t + Math.min(.35, dur * .6));
  lfo.connect(depth); depth.connect(o.frequency);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk);
  g.gain.setValueAtTime(v * .85, t + Math.max(atk, dur * .7)); g.gain.linearRampToValueAtTime(0, t + dur * .98);
  let node = o;
  if (!flute) { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; o.connect(lp); node = lp; }
  node.connect(g); g.connect(Music.out);
  o.start(t); lfo.start(t); o.stop(t + dur); lfo.stop(t + dur);
}
// requinto: the small lead guitar of the bolero trio. A bright pluck that rings and fades.
function pluckVoice(f, t, dur) {
  const a = AC.createOscillator(), b = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain();
  a.type = 'triangle'; b.type = 'square'; a.frequency.setValueAtTime(f, t); b.frequency.setValueAtTime(f * 1.002, t);
  const bg = AC.createGain(); bg.gain.value = .25;
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(900, t + Math.max(.2, dur));
  const ring = Math.max(.25, dur * 1.1);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.42, t + .004); g.gain.exponentialRampToValueAtTime(.12, t + Math.min(.3, ring * .4)); g.gain.exponentialRampToValueAtTime(.001, t + ring);
  a.connect(lp); b.connect(bg); bg.connect(lp); lp.connect(g); g.connect(Music.out);
  a.start(t); b.start(t); a.stop(t + ring); b.stop(t + ring);
}
// vibraphone: a soft mallet tone with its bright fourth partial, and the motor's slow tremolo
function vibesVoice(f, t, dur) {
  const ring = Math.min(1.6, Math.max(.4, dur * 1.6)), g = AC.createGain(), trem = AC.createOscillator(), td = AC.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + ring);
  trem.frequency.value = 5.5; td.gain.value = .05; trem.connect(td); td.connect(g.gain);
  [[f, 1], [f * 4, .12]].forEach(([fr, a], i) => { const o = AC.createOscillator(), og = AC.createGain(); o.type = 'sine'; o.frequency.value = fr; og.gain.setValueAtTime(a, t); if (i) og.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(og); og.connect(g); o.start(t); o.stop(t + ring); });
  trem.start(t); trem.stop(t + ring); g.connect(Music.out);
}
// plucked strings. cuatro: bright, with its doubled courses (each note rings with its octave), quick to fade;
// guitar: warmer and softer, ringing longer underneath.
function stringVoice(f, t, dur, o) {
  const ring = Math.min(o.ring, Math.max(.25, dur * 1.2)), lp = AC.createBiquadFilter(), g = AC.createGain();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(o.bright, t); lp.frequency.exponentialRampToValueAtTime(o.bright * .3, t + ring);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol, t + .004); g.gain.exponentialRampToValueAtTime(o.vol * .25, t + ring * .35); g.gain.exponentialRampToValueAtTime(.001, t + ring);
  const voices = [[f, 'triangle', 1], [f * 1.003, 'square', .18]];
  if (o.octave) voices.push([f * 2, 'triangle', o.octave], [f * 2.004, 'square', o.octave * .2]);
  voices.forEach(([fr, type, amp]) => { const os = AC.createOscillator(), og = AC.createGain(); os.type = type; os.frequency.setValueAtTime(fr, t); og.gain.value = amp; os.connect(og); og.connect(lp); os.start(t); os.stop(t + ring); });
  lp.connect(g); g.connect(Music.out);
}
// brass: a mellow, distant trombone section. A soft triangle body with a little filtered saw for edge,
// a gentle swell into each note and a slow, light vibrato on long notes.
function brassVoice(f, t, dur, v) {
  const body = AC.createOscillator(), edge = AC.createOscillator(), lp = AC.createBiquadFilter(), eg = AC.createGain(), g = AC.createGain();
  const lfo = AC.createOscillator(), depth = AC.createGain();
  body.type = 'triangle'; edge.type = 'sawtooth'; body.frequency.setValueAtTime(f, t); edge.frequency.setValueAtTime(f, t);
  lfo.frequency.value = 4.5; depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(dur > .4 ? f * .006 : 0, t + Math.min(.5, dur * .7));
  lfo.connect(depth); depth.connect(body.frequency); depth.connect(edge.frequency);
  eg.gain.value = .35; lp.type = 'lowpass'; lp.Q.value = .7; lp.frequency.setValueAtTime(600, t); lp.frequency.linearRampToValueAtTime(1100, t + .12);
  const atk = Math.min(.08, dur * .3);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk); g.gain.setValueAtTime(v * .9, t + Math.max(atk, dur * .75)); g.gain.linearRampToValueAtTime(0, t + dur * .98);
  edge.connect(eg); eg.connect(lp); body.connect(lp); lp.connect(g); g.connect(Music.out);
  [body, edge, lfo].forEach(o => { o.start(t); o.stop(t + dur); });
}
function nz(t, dur, type, freq, vol, q = 1) {
  const s = AC.createBufferSource(); s.buffer = Music.noise;
  const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(Music.out); s.start(t, Math.random() * .5); s.stop(t + dur);
}
function thump(t, f1, f2, dur, vol) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(Music.out); o.start(t); o.stop(t + dur);
}
function drum(d, t) {
  if (d === 'k') { thump(t, 140, 60, .16, .7); nz(t, .05, 'lowpass', 800, .3); }
  else if (d === 's') nz(t, .06, 'highpass', 2500, .35);
  else if (d === 'g') nz(t, .07, 'bandpass', 3500, .4, 3);
  else if (d === 'h') nz(t, .03, 'highpass', 7000, .18);
  else if (d === 'b') thump(t, 380, 300, .09, .35);
  else if (d === 'c') thump(t, 220, 180, .12, .4);
  else if (d === 'l') { thump(t, 170, 120, .2, .7); nz(t, .03, 'bandpass', 600, .2, 2); }
  else if (d === 'm') { thump(t, 260, 210, .13, .55); nz(t, .02, 'bandpass', 900, .15, 2); }
  else if (d === 'r') { nz(t, .09, 'highpass', 5000, .22); nz(t + .05, .06, 'highpass', 6000, .14); }
  else if (d === 'v') { nz(t, .035, 'bandpass', 2600, .55, 6); thump(t, 2400, 2300, .03, .12); }   // clave
  else if (d === 'w') { [800, 540].forEach(f => { const o = AC.createOscillator(), gg = AC.createGain(); o.type = 'square'; o.frequency.value = f; gg.gain.setValueAtTime(.06, t); gg.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(gg); gg.connect(Music.out); o.start(t); o.stop(t + .12); }); } // cowbell (campana)
  else if (d === 't') { thump(t, 420, 320, .1, .25); nz(t, .05, 'highpass', 3000, .12); }       // timbal
  else if (d === 'H') { [0, .012, .024].forEach(o => nz(t + o, .03, 'bandpass', 1400, .34, 1.6)); nz(t + .03, .09, 'bandpass', 1200, .12, 1); } // handclaps
  else if (d === 'B') { thump(t, 130, 88, .3, .8); nz(t, .045, 'lowpass', 500, .28); }          // bomba: buleador, the low barril, open tone
  else if (d === 'U') { thump(t, 175, 150, .12, .45); nz(t, .03, 'lowpass', 900, .18); }        // bomba: buleador, muffled
  else if (d === 'P') { nz(t, .08, 'bandpass', 1800, .5, 1.4); thump(t, 340, 260, .09, .38); }  // bomba: primo (subidor), the high barril's slap
  else if (d === 'J') { nz(t, .05, 'highpass', 6500, .2); nz(t + .03, .03, 'highpass', 7500, .1); }        // güira: the metal scraper of Dominican music
  else if (d === 'K') { nz(t, .026, 'bandpass', 2300, .42, 5); thump(t, 900, 850, .02, .12); }  // bomba: cuá, sticks on wood
  else if (d === 'M') { nz(t, .07, 'highpass', 6500, .14); }                                    // bomba: maraca
  else if (d === 'O') { [1170, 1640].forEach(f => { const o = AC.createOscillator(), gg = AC.createGain(); o.type = 'square'; o.frequency.value = f; gg.gain.setValueAtTime(.05, t); gg.gain.exponentialRampToValueAtTime(.001, t + .14); o.connect(gg); gg.connect(Music.out); o.start(t); o.stop(t + .15); }); nz(t, .05, 'highpass', 4000, .25); }   // a pot struck with a spoon: the cacerolazo
  else if (d === 'q') { nz(t, .022, 'highpass', 3800, .17); thump(t, 1500, 1300, .02, .05); }    // cáscara: the timbale shell
}
// ambient tracks: instead of notes, a soundscape. { ambient: 'coqui' } is a night of coquís calling from all around,
// each frog at its own pitch, loudness, and place left to right, never in a fixed loop.
function coquiCall(t, pitch, vol, pan) {
  const g = AC.createGain(), p = AC.createStereoPanner ? AC.createStereoPanner() : null;
  g.gain.value = vol; if (p) { p.pan.value = pan; g.connect(p); p.connect(Music.out); } else g.connect(Music.out);
  const note = (t0, f0, f1, dur) => {
    const o = AC.createOscillator(), e = AC.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t0); o.frequency.linearRampToValueAtTime(f1, t0 + dur);
    e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(1, t0 + .012); e.gain.setValueAtTime(1, t0 + dur * .7); e.gain.linearRampToValueAtTime(0, t0 + dur);
    o.connect(e); e.connect(g); o.start(t0); o.stop(t0 + dur + .02);
  };
  note(t, 1180 * pitch, 1160 * pitch, .085);                 // "co"
  note(t + .15, 1820 * pitch, 2260 * pitch, .12);            // "quí", rising
}
function radioTick() {
  // an AM broadcast in 1950: a steady low hiss, crackles, the carrier humming under it
  if (!Music.radioNext || Music.radioNext < AC.currentTime) {
    const t = AC.currentTime + .02, n = AC.sampleRate * .6 | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (.25 + (Math.random() < .01 ? 2.5 : 0));
    const src = AC.createBufferSource(), bp = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = b;
    bp.type = 'bandpass'; bp.frequency.value = 1800 + Math.random() * 1200; bp.Q.value = .7; g.gain.value = .35;
    src.connect(bp); bp.connect(g); g.connect(Music.out); src.start(t);
    if (Math.random() < .35) { const o = AC.createOscillator(), og = AC.createGain(); o.type = 'sine'; o.frequency.value = 60; og.gain.setValueAtTime(.08, t); og.gain.linearRampToValueAtTime(0, t + .6); o.connect(og); og.connect(Music.out); o.start(t); o.stop(t + .6); }
    Music.radioNext = AC.currentTime + .55;
  }
}
function ambientTick() {
  if (Music.cur.ambient === 'radio') return radioTick();
  if (Music.cur.ambient !== 'coqui') return;
  if (!Music.frogs) Music.frogs = Array.from({ length: 5 }, (_, i) => ({ pitch: .88 + i * .04 + Math.random() * .02, vol: .25 + Math.random() * .55, pan: Math.random() * 1.6 - .8, next: AC.currentTime + 1 + Math.random() * 5 }));
  for (const f of Music.frogs) {
    if (f.next > AC.currentTime + .1) continue;
    coquiCall(Math.max(f.next, AC.currentTime + .02), f.pitch, f.vol * (.8 + Math.random() * .3), f.pan);
    f.next = Math.max(f.next, AC.currentTime) + (Math.random() < .6 ? 2.4 + Math.random() * 1.8 : 6 + Math.random() * 5);   // a frog calls, waits, calls again, then rests a long while
  }
}
function musicTick() {
  if (!Music.cur) return;
  if (Music.cur.ambient) { ambientTick(); return; }
  if (Music.next < AC.currentTime - .2) Music.next = AC.currentTime + .05;
  while (Music.next < AC.currentTime + .12) {
    if (Music.pending && Music.step % 8 === 0) { Music.name = Music.pending; Music.cur = SONGS[Music.name]; Music.pending = null; Music.step = 0; }
    const s = Music.cur, sd = 60 / s.bpm / 4, t = Music.next;
    for (const k in s.ch) {
      const a = s.ch[k], ev = a[Music.step % a.length];
      if (!ev || ev === '.') continue;
      if (k.startsWith('dr')) drum(ev, t); else voice(k, ev.f, t, ev.d * sd);
    }
    Music.next += sd; Music.step = (Music.step + 1) % s.len;
  }
}
function toggleMusic() {
  Music.muted = !Music.muted;
  if (Music.out) Music.out.gain.value = Music.muted ? 0 : .16;
  if (audioEl) audioEl.volume = Music.muted ? 0 : .8;
  document.querySelectorAll('.mute').forEach(b => { b.textContent = ui(Music.muted ? 'musicOff' : 'musicOn'); });
}

/* ================= renderer and world ================= */
let renderer, camera, scene = null, S = null, world = null, wallMats = {};
let SPR = {}, PICK = {}, FIRE = [];
// HD mode: the same game, drawn sharper and lit. Retro (the default) draws at a third of the screen's resolution for
// the chunky 8-bit look; HD draws at full sharpness (the pixel-art textures stay pixel art), bakes the light of torches,
// lamps and candles into the floors and walls, adds atmosphere (fireflies, embers, rain, haze, smoke) and a light grade.
let HD = false;
function resize() {
  const w = innerWidth, h = innerHeight, s = HD ? 1 / Math.min(devicePixelRatio || 1, 1.5) : (Math.min(w, h) < 600 ? 2.5 : 3.2);
  renderer.setSize(Math.ceil(w / s), Math.ceil(h / s), false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
function tileAt(x, z) {
  const tx = Math.floor(x), tz = Math.floor(z);
  if (!world || tx < 0 || tz < 0 || tx >= world.W || tz >= world.H) return null;
  return world.grid[tz][tx];
}
// isSolid: walls you can't see through. isBlocked: also tiles like water you can see across but not walk into.
function isSolid(x, z) { const ch = tileAt(x, z); return ch === null || world.solid.includes(ch); }
function isBlocked(x, z) { const ch = tileAt(x, z); return ch === null || world.solid.includes(ch) || world.block.includes(ch); }
// A person-sized figure standing on the ground must not overlap a wall (half in, half out of a building):
// if it would, it is moved to the nearest clear spot. Signs, window faces and props are left where they are.
function wallFree(x, z, r) { for (const [dx, dz] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r, -r], [r, r], [-r, r], [r, -r], [0, 0]]) if (isSolid(x + dx, z + dz)) return false; return true; }
function clearSpot(x, z, r) {
  if (wallFree(x, z, r)) return [x, z];
  for (let d = .1; d <= 1.6; d += .1) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, nx = x + Math.cos(a) * d, nz = z + Math.sin(a) * d; if (wallFree(nx, nz, r)) return [nx, nz]; }
  return [x, z];
}
const LIGHT_KEYS = /^(torch|antorcha|vela|glow|lamp|lampara|farol|quinque|candle|fuego|fire|lantern)/i;
let lightTex = new Set(), lights = [];
const skyLum = def => { const h = ((def.sky || {}).top || '#6080a0').replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16); return (.3 * (n >> 16) + .59 * ((n >> 8) & 255) + .11 * (n & 255)) / 255; };
// bake the light: warm pools on the floor and lit walls near each light; at night, the dark away from them
function hdKeep() {
  if (!world || world.base) return;
  world.base = { walls: (world.wallGeos || []).map(geo => Float32Array.from(geo.attributes.color.array)) };
  if (world.ground) { const c = cv(world.ground.width, world.ground.height); c.getContext('2d').drawImage(world.ground, 0, 0); world.base.ground = c; }
}
function hdUnbake() {
  if (!world || !world.base) return;
  (world.wallGeos || []).forEach((geo, i) => { geo.attributes.color.array.set(world.base.walls[i]); geo.attributes.color.needsUpdate = true; });
  if (world.base.ground) { const g = world.ground.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.drawImage(world.base.ground, 0, 0); if (world.floorTex) world.floorTex.needsUpdate = true; }
}
function hdBake(def) {
  if (!HD || !world) return;
  hdKeep(); hdUnbake();   // always from the unlit originals, so baking twice never doubles the light
  const night = skyLum(def) < .2, amb = night ? .62 : 1, I = night ? 1.25 : .45;
  const lightAt = (x, y, z) => { let l = 0; for (const L of lights) { const d = Math.hypot(x - L.x, z - L.z, (y - L.y) * .7); if (d < L.r) { const f = 1 - d / L.r; l += f * f * I; } } return l; };
  (world.wallGeos || []).forEach(geo => {
    const p = geo.attributes.position.array, c = geo.attributes.color.array;
    for (let i = 0; i < c.length; i += 3) { const l = lightAt(p[i], p[i + 1], p[i + 2]), b = c[i];
      c[i] = Math.min(1.7, b * (amb + l)); c[i + 1] = Math.min(1.6, b * (amb + l * .8)); c[i + 2] = Math.min(1.5, b * (amb + l * .52)); }
    geo.attributes.color.needsUpdate = true;
  });
  const fc = world.ground, g = fc && fc.getContext('2d'), T = 16; if (!g) return;
  if (night) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(150,150,190,1)'; g.fillRect(0, 0, fc.width, fc.height); }
  g.globalCompositeOperation = 'screen';
  for (const L of lights) { const gr = g.createRadialGradient(L.x * T, L.z * T, 2, L.x * T, L.z * T, L.r * T);
    gr.addColorStop(0, `rgba(255,190,110,${night ? .5 : .24})`); gr.addColorStop(.45, `rgba(240,150,70,${night ? .2 : .08})`); gr.addColorStop(1, 'rgba(240,140,60,0)');
    g.fillStyle = gr; g.fillRect((L.x - L.r) * T, (L.z - L.r) * T, L.r * 2 * T, L.r * 2 * T); }
  g.globalCompositeOperation = 'source-over'; if (world.floorTex) world.floorTex.needsUpdate = true;
}
// the atmosphere: small sprites that drift around the player
const hdFx = { list: [], tex: {} };
function hdDot(key, draw) { if (!hdFx.tex[key]) { const c = cv(16, 16), g = c.getContext('2d'); draw(g); hdFx.tex[key] = tex(c); } return hdFx.tex[key]; }
function hdFxStart(def) {
  hdFx.list = []; if (!HD || !scene) return;
  const id = def.id || (S && S.id) || '', lum = skyLum(def), add = (kind, n) => { for (let i = 0; i < n; i++) hdFx.list.push(spawnFx(kind, true)); };
  const soft = (r, g2, b) => g => { const gr = g.createRadialGradient(8, 8, 0, 8, 8, 8); gr.addColorStop(0, `rgba(${r},${g2},${b},1)`); gr.addColorStop(.4, `rgba(${r},${g2},${b},.55)`); gr.addColorStop(1, `rgba(${r},${g2},${b},0)`); g.fillStyle = gr; g.fillRect(0, 0, 16, 16); };
  hdDot('firefly', soft(220, 255, 140)); hdDot('ember', soft(255, 170, 70)); hdDot('dust', soft(255, 245, 220)); hdDot('smoke', soft(120, 120, 128));
  hdDot('rain', g => { g.fillStyle = 'rgba(200,215,235,.7)'; g.fillRect(7, 0, 2, 16); });
  if (/maria/.test(id)) add('rain', 160);
  if (lum < .15) add('firefly', 36);
  if (lights.length) add('ember', Math.min(48, lights.length * 6));
  if (/taino|jayuya|utuado|sanjuan|huelga/.test(id)) add('smoke', 18);
  if (lum > .34 && !/maria/.test(id)) add('dust', 40);
}
function spawnFx(kind, first) {
  const p = { kind, life: 0, max: 1 }, R = Math.random;
  const near = (rad) => [player.x + (R() - .5) * rad * 2, player.z + (R() - .5) * rad * 2];
  if (kind === 'ember' && lights.length) { const L = lights[R() * lights.length | 0]; p.x = L.x + (R() - .5) * .3; p.z = L.z + (R() - .5) * .3; p.y = L.y + .2; p.vy = .5 + R() * .5; p.vx = (R() - .5) * .2; p.vz = (R() - .5) * .2; p.max = 1.4 + R() * 1.4; p.size = .07; }
  else if (kind === 'firefly') { [p.x, p.z] = near(9); p.y = .3 + R() * 1.4; p.max = 3 + R() * 4; p.size = .09; p.ph = R() * 7; }
  else if (kind === 'dust') { [p.x, p.z] = near(6); p.y = .2 + R() * 2; p.max = 4 + R() * 4; p.size = .04; p.vx = (R() - .5) * .08; p.vz = (R() - .5) * .08; p.vy = (R() - .5) * .05; }
  else if (kind === 'rain') { [p.x, p.z] = near(8); p.y = first ? R() * 5 : 5; p.vy = -9 - R() * 3; p.max = 2; p.size = .03; }
  else if (kind === 'smoke') { [p.x, p.z] = near(12); p.y = .5 + R(); p.vy = .25 + R() * .2; p.vx = .2 + R() * .2; p.vz = (R() - .5) * .1; p.max = 6 + R() * 4; p.size = 1.2 + R() * 1.4; }
  else { p.x = player.x; p.z = player.z; p.y = -5; p.max = .1; p.size = .01; }
  if (first) p.life = R() * p.max;
  const t = hdDot(kind, () => {});
  p.s = soften(makeSprite(t, kind === 'rain' ? .02 : p.size, kind === 'rain' ? .45 : p.size, p.x, p.z, p.y)); p.s.material.opacity = 0;
  return p;
}
function hdFxTick(dt) {
  if (!hdFx.list.length) return;
  const t = performance.now() / 1000;
  for (let i = 0; i < hdFx.list.length; i++) {
    const p = hdFx.list[i]; p.life += dt;
    if (p.life > p.max || Math.hypot(p.x - player.x, p.z - player.z) > 14) { scene.remove(p.s); hdFx.list[i] = spawnFx(p.kind, false); continue; }
    const k = p.life / p.max, fade = Math.min(1, k * 4, (1 - k) * 4);
    if (p.kind === 'firefly') { p.x += Math.sin(t * .7 + p.ph) * dt * .3; p.z += Math.cos(t * .6 + p.ph) * dt * .3; p.y += Math.sin(t * 1.3 + p.ph) * dt * .15; p.s.material.opacity = fade * (.4 + .6 * Math.max(0, Math.sin(t * 3 + p.ph))); }
    else { p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; p.z += (p.vz || 0) * dt; p.s.material.opacity = fade * (p.kind === 'smoke' ? .22 : p.kind === 'dust' ? .5 : p.kind === 'rain' ? .55 : .9); }
    if (p.kind === 'rain' && p.y < 0) p.life = p.max + 1;
    p.s.position.set(p.x, p.y, p.z);
  }
}
// the look: a light grade and a vignette, and the HD buttons' labels
function hdLook() { document.body.classList.toggle('hd', HD); document.querySelectorAll('.hdBtn').forEach(b => { b.textContent = ui(HD ? 'hdOn' : 'hdOff'); b.setAttribute('aria-pressed', HD ? 'true' : 'false'); }); }
function toggleHD() {
  HD = !HD; Save.data.hd = HD; Save.store(); hdLook(); resize();
  if (state === 'title' && typeof drawTitleArt === 'function') drawTitleArt();
  hdFx.list.forEach(p => scene && scene.remove(p.s)); hdFx.list = [];
  if (S && scene && world) { if (HD) { hdBake(S); hdFxStart(S); } else hdUnbake(); }   // all of it at once, even mid-chapter
}
function makeSprite(t, w, h, x, z, y = h / 2) {
  if (lightTex.has(t)) lights.push({ x, z, y, r: Math.max(2.2, Math.min(5, w * 2.2)) });
  if (world && w <= 1 && h >= .85 && h <= 1.3 && y <= h / 2 + .05) [x, z] = clearSpot(x, z, Math.min(.37, w / 2));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, alphaTest: .5, fog: true }));
  s.scale.set(w, h, 1); s.position.set(x, y, z); scene.add(s); return s;
}
// a sprite that blends smoothly (light, glow): no hard cutoff, no blocking what's behind it
function soften(s) { if (!s || !s.material) return s; s.material.alphaTest = 0; s.material.transparent = true; s.material.depthWrite = false; s.material.needsUpdate = true; s.userData = s.userData || {}; s.userData.soft = true; return s; }
function soldierTex(p, frame) {
  const c = cv(32, 48), g = c.getContext('2d');
  const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (frame === 'down') {
    R('rgba(0,0,0,.3)', 2, 45, 28, 3);
    R(p.trousers, 18, 40, 12, 5); R(p.uniform, 8, 38, 12, 7); R(p.skin, 3, 39, 6, 5); R(p.cap, 2, 37, 7, 3);
    R('#2b2b2b', 10, 46, 10, 1);
    return tex(c);
  }
  R('rgba(0,0,0,.35)', 8, 45, 16, 3);
  R(p.trousers, 11, 30, 4, 15); R(p.trousers, 17, 30, 4, 15);
  R('#2a1d14', 10, 44, 5, 2); R('#2a1d14', 17, 44, 5, 2);
  R(p.uniform, 9, 16, 14, 15); R('#3b2a1a', 9, 27, 14, 2);
  R(p.uniform, 7, 17, 3, 10); R(p.uniform, 22, 17, 3, 10); R(p.skin, 12, 22, 8, 3);
  R('#2b2b2b', 14, 17, 4, 9); R('#111', 15, 16, 2, 2);
  R(p.skin, 12, 7, 8, 9); R('#2a1d14', 13, 11, 2, 1); R('#2a1d14', 17, 11, 2, 1);
  if (p.helmet) { R(p.cap, 10, 4, 12, 5); R(shade(p.cap, -.2), 10, 8, 12, 1); }
  else { R(p.cap, 11, 4, 10, 4); R(shade(p.cap, -.3), 10, 8, 12, 1); }
  if (frame === 'shoot') { R('#ffe27a', 11, 10, 10, 7); R('#fff6c8', 14, 12, 4, 4); }
  if (frame === 'hurt') { g.globalCompositeOperation = 'source-atop'; R('rgba(255,255,255,.55)', 0, 0, 32, 48); }
  return tex(c);
}
function pickupTex(kind) {
  const c = cv(16, 16), g = c.getContext('2d');
  if (kind === 'ammo') {
    g.fillStyle = '#6b4a2b'; g.fillRect(1, 6, 14, 9); g.fillStyle = '#8a6238'; g.fillRect(1, 6, 14, 2);
    g.fillStyle = '#e3b23c'; for (let x = 3; x < 14; x += 3) g.fillRect(x, 2, 2, 5);
  } else {
    g.fillStyle = '#efe8d8'; g.fillRect(1, 4, 14, 11); g.fillStyle = '#3b8a4a'; g.fillRect(6, 6, 4, 8); g.fillRect(4, 8, 8, 4);
    g.fillStyle = '#9a917e'; g.fillRect(6, 2, 4, 2);
  }
  return tex(c);
}
function fireTex() {
  const c = cv(16, 24), g = c.getContext('2d');
  ['#b5281c', '#ff6a1a', '#ffb12a', '#ffe58a'].forEach((col, i) => {
    g.fillStyle = col;
    for (let k = 0; k < 14 - i * 3; k++) { const w = 2 + rnd() * (8 - i * 2), x = 8 - w / 2 + (rnd() - .5) * 6, top = 4 + i * 4 + rnd() * 6; g.fillRect(x | 0, top | 0, w | 0, (24 - top) | 0); }
  });
  return tex(c);
}
/* ---------- 3D pieces: roofs, round walls, posts, balconies, wires ----------
   Each takes an options object. Use tex (a texture name from the stage's textures) or color.
   repeat: [u, v] tiles the texture; shade darkens (1 = full light). Returns the mesh. */
function pieceMat(o) {
  let m;
  if (o.tex) {
    const t = world.tex[o.tex];
    if (t.wrapS !== THREE.RepeatWrapping) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; }
    m = new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, alphaTest: .5 });
  } else m = new THREE.MeshBasicMaterial({ color: o.color || '#888888', side: THREE.DoubleSide });
  if (o.shade) m.color.multiplyScalar(o.shade);
  return m;
}
function scaleUV(geo, su = 1, sv = 1) {
  const uv = geo.attributes.uv; if (!uv) return geo;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return geo;
}
function addPiece(geo, o, x, y, z) {
  const m = new THREE.Mesh(geo, pieceMat(o));
  m.position.set(x, y, z); if (o.rotY) m.rotation.y = o.rotY; if (o.rotX) m.rotation.x = o.rotX; if (o.rotZ) m.rotation.z = o.rotZ;
  scene.add(m); return m;
}
const P3 = {
  // a box resting on y (its bottom), centered on x/z
  box: o => addPiece(scaleUV(new THREE.BoxGeometry(o.w, o.h, o.d), ...(o.repeat || [1, 1])), o, o.x, (o.y || 0) + o.h / 2, o.z),
  // a round wall or post
  cyl: o => addPiece(scaleUV(new THREE.CylinderGeometry(o.r, o.r2 != null ? o.r2 : o.r, o.h, o.seg || 14, 1, !!o.open), ...(o.repeat || [1, 1])), o, o.x, (o.y || 0) + o.h / 2, o.z),
  // a ball (lamp globes, finials)
  ball: o => addPiece(new THREE.SphereGeometry(o.r, o.seg || 10, 8), o, o.x, (o.y || 0) + o.r, o.z),
  // a conical roof (seg: 4 makes a pyramid)
  cone: o => addPiece(scaleUV(new THREE.ConeGeometry(o.r, o.h, o.seg || 14, 1, true), ...(o.repeat || [1, 1])), o, o.x, (o.y || 0) + o.h / 2, o.z),
  // a two-sloped roof over a rectangle of tiles, ridge running along axis 'x' or 'z'
  gable(o) {
    const { x0, z0, x1, z1, y, rise } = o, ov = o.overhang != null ? o.overhang : .2, ax = o.axis || 'x';
    const L = ax === 'x' ? [x0 - ov, x1 + ov] : [z0 - ov, z1 + ov], Wd = ax === 'x' ? [z0 - ov, z1 + ov] : [x0 - ov, x1 + ov];
    const mid = (Wd[0] + Wd[1]) / 2, len = L[1] - L[0], slope = Math.hypot(mid - Wd[0], rise), [ru, rv] = o.repeat || [len, slope];
    const P = (l, w, h) => ax === 'x' ? [l, h, w] : [w, h, l];
    const side = (w0, sh) => {
      const g = new THREE.BufferGeometry(), a = P(L[0], w0, y), b = P(L[1], w0, y), c = P(L[1], mid, y + rise), d = P(L[0], mid, y + rise);
      g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, ru, 0, ru, rv, 0, 0, ru, rv, 0, rv], 2));
      return addPiece(g, Object.assign({}, o, { shade: (o.shade || 1) * sh }), 0, 0, 0);
    };
    const meshes = [side(Wd[0], 1), side(Wd[1], .8)];
    if (o.endColor || o.endTex) {
      const g = new THREE.BufferGeometry(), e = [];
      [L[0] + ov, L[1] - ov].forEach(l => e.push(...P(l, Wd[0] + ov, y), ...P(l, Wd[1] - ov, y), ...P(l, mid, y + rise)));
      g.setAttribute('position', new THREE.Float32BufferAttribute(e, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1, 0, 0, 1, 0, .5, 1], 2));
      meshes.push(addPiece(g, { tex: o.endTex, color: o.endColor, shade: .9 }, 0, 0, 0));
    }
    return meshes;
  },
  // an overhead wire through a list of [x, y, z] points
  wire(pts, color = '#1a1a1a') {
    const g = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color })); scene.add(l); return l;
  },
  // a sagging wire between two points
  sag(a, b, drop = .15, color) {
    const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * drop, a[2] + (b[2] - a[2]) * t]); }
    return P3.wire(pts, color);
  }
};

function disposeScene() {
  if (!scene) return;
  scene.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
  });
  scene = null;
}
function buildWorld(def) {
  if (world) world.base = null;
  lights = []; lightTex = new Set(); hdFx.list = [];
  disposeScene();
  reseed(def.seed || 1950);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(def.sky.top);
  scene.fog = new THREE.Fog(def.fog.color, def.fog.near, def.fog.far);
  const { W, H } = def.map, grid = [], colorIdx = [];
  for (let y = 0; y < H; y++) { grid.push(Array(W).fill(def.map.fill || 'g')); colorIdx.push(Array(W).fill(0)); }
  const G = {
    W, H, grid, colorIdx,
    rect(x0, y0, x1, y1, ch, ci = 0) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { grid[y][x] = ch; colorIdx[y][x] = ci; } },
    border(ch) { for (let x = 0; x < W; x++) { grid[0][x] = ch; grid[H - 1][x] = ch; } for (let y = 0; y < H; y++) { grid[y][0] = ch; grid[y][W - 1] = ch; } }
  };
  def.map.layout(G);
  world = { W, H, grid, colorIdx, solid: def.map.solid, block: def.map.block || '', tex: def.textures(U) };
  const solid = ch => world.solid.includes(ch), WH = def.map.wallHeight || 1.2;
  // heights: { char: height } sets how tall each kind of building is. hidden: chars that block movement
  // but draw no walls, because the stage builds them as 3D pieces (round huts, for example).
  const hidden = def.map.hidden || '', heightOf = ch => (def.map.heights || {})[ch] || WH;
  const wallTop = ch => solid(ch) && !hidden.includes(ch) ? heightOf(ch) : 0;

  // walls: faces that touch open ground, plus upper walls that rise above a lower neighbor
  const buckets = {}, DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = grid[y][x];
    if (!solid(ch) || hidden.includes(ch)) continue;
    const h = heightOf(ch);
    DIRS.forEach(([dx, dz], di) => {
      const nx = x + dx, ny = y + dz;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
      const nh = wallTop(grid[ny][nx]);
      if (nh >= h - .01) return;
      const k = def.map.wallKey(x, y, di, G); (buckets[k] = buckets[k] || []).push([x, y, dx, dz, nh, h]);
    });
  }
  wallMats = {}; world.wallGeos = [];
  for (const k in world.tex) if (LIGHT_KEYS.test(k)) lightTex.add(world.tex[k]);
  for (const k in buckets) {
    const pos = [], uv = [], col = [];
    buckets[k].forEach(([x, y, dx, dz, y0, y1]) => {
      const cx = x + .5 + dx * .5, cz = y + .5 + dz * .5, rx = dz, rz = -dx, v0 = y0 / y1;
      const LB = [cx - rx * .5, y0, cz - rz * .5], RB = [cx + rx * .5, y0, cz + rz * .5];
      pos.push(...LB, ...RB, RB[0], y1, RB[2], ...LB, RB[0], y1, RB[2], LB[0], y1, LB[2]);
      uv.push(0, v0, 1, v0, 1, 1, 0, v0, 1, 1, 0, 1);
      const s = dx !== 0 ? .78 : 1; for (let i = 0; i < 6; i++) col.push(s, s, s);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mat = new THREE.MeshBasicMaterial({ map: world.tex[k], vertexColors: true, side: THREE.DoubleSide, alphaTest: .5 });
    wallMats[k] = mat; scene.add(new THREE.Mesh(geo, mat)); (world.wallGeos = world.wallGeos || []).push(geo);
  }

  // ground: one texture, 16 pixels per tile
  const T = 16, fc = cv(W * T, H * T), fg = fc.getContext('2d');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) def.map.floor(fg, grid[y][x], x * T, y * T, T, U);
  world.ground = fc;   // kept for the map
  // the spot to stand in: a glowing circle on the ground and a beam of light, shown during "stand here" steps
  { const c = cv(64, 64), g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 18, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.95)'); gr.addColorStop(.75, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(32, 32, 20, 0, 7); g.fill();
    world.ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, color: 0xffd84a }));
    world.ring.rotation.x = -Math.PI / 2; world.ring.visible = false; scene.add(world.ring);
    const b = cv(8, 96), bg = b.getContext('2d'), bgr = bg.createLinearGradient(0, 0, 0, 96); bgr.addColorStop(0, 'rgba(255,240,170,0)'); bgr.addColorStop(1, 'rgba(255,230,140,.7)'); bg.fillStyle = bgr; bg.fillRect(1, 0, 6, 96);
    world.beam = soften(makeSprite(tex(b), .45, 4.5, 0, 0, 2.25)); world.beam.visible = false; }
  world.floorTex = tex(fc);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: world.floorTex }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(W / 2, 0, H / 2); scene.add(floor);

  // sky panorama with mountain ridges
  const sc = cv(1024, 256), sg = sc.getContext('2d'), grd = sg.createLinearGradient(0, 0, 0, 128);
  grd.addColorStop(0, def.sky.top); grd.addColorStop(1, def.sky.horizon);
  sg.fillStyle = grd; sg.fillRect(0, 0, 1024, 128);
  def.sky.ridges.forEach(([col, base, amp, f]) => {
    sg.fillStyle = col;
    for (let x = 0; x < 1024; x++) {
      const t = x / 1024 * Math.PI * 2;
      const h = amp * (.55 * Math.sin(t * f + 1) + .3 * Math.sin(t * f * 2.7 + 2) + .15 * Math.sin(t * f * 6.1));
      sg.fillRect(x, (base - amp - h) | 0, 1, 256);
    }
  });
  if (def.sky.paint) def.sky.paint(sg, U);
  const st = tex(sc); st.wrapS = THREE.RepeatWrapping; st.repeat.x = def.sky.repeat || 2;
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(80, 80, 60, 32, 1, true), new THREE.MeshBasicMaterial({ map: st, side: THREE.BackSide, fog: false }));
  sky.position.set(W / 2, 0, H / 2); scene.add(sky);

  (def.decor || []).forEach(d => makeSprite(world.tex[d.tex], d.w, d.h, d.x, d.z, d.h / 2 + (d.y || 0)));

  SPR = {};
  for (const k in def.enemyTypes) {
    const t = def.enemyTypes[k], mk = f => t.draw ? t.draw(f, U) : soldierTex(t, f);
    SPR[k] = { idle: mk('idle'), shoot: mk('shoot'), hurt: mk('hurt'), down: mk('down') };
  }
  PICK = { ammo: (def.pickupTex || pickupTex)('ammo', U), health: (def.pickupTex || pickupTex)('health', U) };
  FIRE = [fireTex(), fireTex()];
  if (def.setup) def.setup(api);
  hdBake(def); hdFxStart(def);
  spawnNpcs();
}

/* ================= run state ================= */
let player = { x: 0, z: 0, yaw: 0, hp: 100, ammo: 0, cd: 0 }, enemies = [], pickups = [], fires = [];
let objIndex = 0, holdP = 0, holdStarted = false, kills = 0, elapsed = 0, state = 'title';
let rescuees = [], saved = 0, hazards = [], timeLeft = 0, endReason = '', noticed = 0, alarmT = 0, alarmCount = 0;
let carry = 0, spots = [], placed = 0, vessels = [], stopped = 0, landed = 0, nearSpot = null, nearLoad = null, stealthOn = true;
let piles = [], swept = 0, pileP = 0, loadLeft = new Map(), loaded = 0, flying = [], freeP = 0, photos = 0;
let actQueued = false, firing = false, kick = 0, flashT = 0, bobT = 0, moving = false, stepT = 0;
const EYE = .55;

function addEnemy(x, y, type, tag, alerted) {
  if (isBlocked(x + .5, y + .5)) { console.warn('enemy inside a wall at', x, y); return null; }
  const e = { x: x + .5, z: y + .5, hp: (S.enemyTypes[type] || {}).hp || 3, type, tag, alert: !!alerted, cd: 1, shootT: 0, hurtT: 0, dead: false, frame: 'idle', lx: x + .5, lz: y + .5 };
  const sz = (S.enemyTypes[type] || {}).size || [.7, 1.05];
  e.sprite = makeSprite(SPR[type].idle, sz[0], sz[1], e.x, e.z); e.h = sz[1];
  enemies.push(e); return e;
}
function addFire(list) {
  list.forEach(([x, z]) => fires.push({ sprite: makeSprite(FIRE[0], .7, 1.05, x, z, .52), t: Math.random() }));
}
function resetRun() {
  [...enemies, ...pickups, ...fires].forEach(o => scene.remove(o.sprite));
  enemies = []; pickups = []; fires = [];
  S.enemies.forEach(e => { const en = addEnemy(e[0], e[1], e[2], e[3]); if (en && e[4]) { en.path = e[4]; en.pi = 0; en.wait = 0; } });
  noticed = 0;
  S.pickups.forEach(([x, y, kind]) => pickups.push({ x: x + .5, z: y + .5, kind, taken: false, sprite: makeSprite(PICK[kind], .36, .36, x + .5, y + .5, .18) }));
  for (const k in wallMats) { wallMats[k].map = world.tex[k]; wallMats[k].needsUpdate = true; }
  [...rescuees, ...hazards].forEach(o => scene.remove(o.sprite));
  rescuees = (S.rescue || []).map(r => Object.assign({}, r, { state: 'waiting', tex: r.draw(U), sprite: null }));
  rescuees.forEach(r => { r.sprite = makeSprite(r.tex, r.w || .7, r.h || 1.05, r.x, r.z); r.home = { x: r.x, z: r.z }; });
  saved = 0; timeLeft = S.timeLimit || 0; endReason = '';
  carry = 0; placed = 0; stopped = 0; landed = 0; nearSpot = null; nearLoad = null; stealthOn = true;
  vessels.forEach(v => v.parts.forEach(p => scene.remove(p.m))); vessels = [];
  spots = (S.placeSpots || []).map(p => Object.assign({ placed: false }, p));
  piles = (S.piles || []).map(p => Object.assign({ done: false, p: 0 }, p)); swept = 0; pileP = 0;
  flying.forEach(f => scene.remove(f.s)); flying = []; freeP = 0; photos = 0;
  (S.photoTargets || []).forEach(p => { p.taken = false; });
  loadLeft = new Map((S.loadSpots || []).map(p => [p, p.count == null ? Infinity : p.count])); loaded = 0;
  hazards = (S.hazards || []).map(h => Object.assign({ warned: false, t: Math.random() }, h, { sprite: makeSprite(world.tex[S.hazardTex[0]], h.w || .8, h.h || 1.2, h.x, h.z) }));
  player = { x: S.start.x, z: S.start.z, yaw: S.start.yaw || 0, hp: 100, ammo: S.start.ammo || 24, cd: 0, wi: 0 };
  { const o0 = S.objectives && S.objectives[0], tg = o0 && (o0.target || null);
    if (tg && !S.keepStartYaw) { const dx = tg.x - player.x, dz = tg.z - player.z; if (Math.hypot(dx, dz) > .5) { const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), cos = (dx * fx + dz * fz) / Math.hypot(dx, dz);
      if (cos < 0) player.yaw = Math.atan2(-dx, -dz); } } }   // the first goal behind you? turn to face it
  objIndex = 0; holdP = 0; holdStarted = false; kills = 0; elapsed = 0; firing = false; actQueued = false; kick = 0; flashT = 0;
  if (S.reset) S.reset(api);
}

/* ================= helpers ================= */
const free = (x, z, r) => !isBlocked(x - r, z - r) && !isBlocked(x + r, z - r) && !isBlocked(x - r, z + r) && !isBlocked(x + r, z + r);
function move(o, mx, mz, r) { if (free(o.x + mx, o.z, r)) o.x += mx; if (free(o.x, o.z + mz, r)) o.z += mz; }
function los(x0, z0, x1, z1) {
  const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .12);
  for (let i = 1; i < n; i++) { const t = i / n; if (isSolid(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) return false; }
  return true;
}
// run fn on the next tap, click, or key press anywhere (after a short delay so the tap that opened a screen doesn't count)
// When something fails, a small box says what, so a player can screenshot it. Shown once per page load.
let errShown = false;
function showError(msg) {
  if (errShown) return; errShown = true;
  const b = document.createElement('div'); b.id = 'errBox';
  b.style.cssText = 'position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:99;background:#5a1414;color:#f3efe4;border:2px solid #f3efe4;padding:8px 10px;font:12px "Courier New",monospace;white-space:pre-wrap';
  b.textContent = (lang === 'es' ? 'Algo falló (toca para cerrar):\n' : 'Something went wrong (tap to close):\n') + msg;
  b.addEventListener('click', () => b.remove()); document.body.appendChild(b);
}
addEventListener('error', e => showError(`${e.message} @ ${(e.filename || '').split('/').pop()}:${e.lineno || ''}`));
// run one step of starting a chapter; if it fails, report it and keep going, so the chapter still starts
function safe(fn, label) { try { fn(); } catch (err) { showError(`${label}: ${err && err.message}`); } }
// pointer, touch, mouse and key events: iPhone Safari doesn't always deliver one kind for a tap on plain text
const TAP_EVENTS = ['pointerdown', 'touchend', 'mousedown', 'click', 'keydown'];
// A phone or mouse sends several events for a single tap (touch, pointer, mouse, click). For screens that stay open
// across taps (the slideshow, the credits), accept one tap at a time and ignore the rest of the same tap.
function oneTap(fn, gap = 500) { let last = 0; return () => { const now = performance.now(); if (now - last < gap) return; last = now; fn(); }; }
function onAnyTap(fn, delay = 450) {
  let done = false;
  const h = e => {
    if (done || (e.target && e.target.closest && e.target.closest('.lang,.mute,.full,.skipLink,#portraitPick'))) return;
    done = true; TAP_EVENTS.forEach(ev => removeEventListener(ev, h, true)); fn();
  };
  setTimeout(() => { if (!done) TAP_EVENTS.forEach(ev => addEventListener(ev, h, true)); }, delay);
  return () => { done = true; TAP_EVENTS.forEach(ev => removeEventListener(ev, h, true)); };
}
// a message that stays on screen until the player closes it (or a new one replaces it)
function notice(msg) {
  const n = $('notice'); n.hidden = false;
  $('noticeText').textContent = msg; $('noticeHint').textContent = ui(isTouch ? 'closeTap' : 'closeKey');
}
const closeNotice = () => { $('notice').hidden = true; };
let toastTimer;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.style.opacity = 0, 2400); }
function hurtFlash(a) { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; }); }
function teleport(x, z, yaw) {
  const f = $('flash'); f.style.transition = 'none'; f.style.background = '#000'; f.style.opacity = 1;
  player.x = x; player.z = z; if (yaw != null) player.yaw = yaw;
  rescuees.forEach(r => { if (r.state === 'following') { r.x = x; r.z = z + .8; } });
  setTimeout(() => { f.style.transition = 'opacity .8s'; f.style.opacity = 0; setTimeout(() => { f.style.background = ''; }, 900); }, 250);
}
const api = {
  U, toast, playMusic, addEnemy, addFire, makeSprite, P3, teleport, launch: launchVessel,
  addPickup: (x, z, kind) => { pickups.push({ x, z, kind, taken: false, sprite: makeSprite(PICK[kind], .36, .36, x, z, .18) }); },
  soften: s => soften(s), sound: k => actSound(k), stopMusic: () => { Music.cur = null; Music.name = ''; Music.pending = null; }, setCarry: n => { carry = n; },
  withdraw: tag => enemies.filter(e => e.tag === tag && !e.dead).forEach(e => { e.dead = true; e.gone = true; e.sprite.visible = false; }),
  tagLeft: tag => enemies.filter(e => e.tag === tag && !e.dead).length, addAmmo: n => { player.ammo += n; }, get carry() { return carry; },
  say: v => toast(t(v)),
  thud: (v = .2) => boom(v, 180, .6),
  fail: reason => { if (state === 'play') { endReason = reason; end('dead'); } },
  whistle: () => { [0, .16, .32].forEach(o => setTimeout(() => { tone(2900, 3100, .12, .07, 'square'); tone(2950, 2850, .12, .04, 'sine'); }, o * 1000)); },
  get px() { return player.x; }, get pz() { return player.z; },
  complete: () => { const o = curObj(); if (state === 'play' && o && o.type === 'custom') advanceObjective(); },
  get followers() { return rescuees.filter(r => r.state === 'following').length; },
  get objective() { const o = curObj(); return o && o.id; },
  get objType() { const o = curObj(); return o && o.type; },
  showCard: C => showCard(C),
  get nearPile() { let b = null, bd = 1.6; for (const p of piles) { if (p.done) continue; const d = Math.hypot(p.x - player.x, p.z - player.z); if (d < bd) { b = p; bd = d; } } return b; },
  get photos() { return photos; },
  setStealth: on => { stealthOn = on; if (!on) noticed = 0; },
  unplace: p => { if (p.placed) { p.placed = false; p.used = false; placed--; } },
  notice: m => notice(typeof m === 'string' ? m : t(m)),
  get scene() { return scene; },
  wallTex: k => world.tex[k],
  setWall(k, t) { if (wallMats[k]) { wallMats[k].map = t; wallMats[k].needsUpdate = true; } },
  wallKeys: prefix => Object.keys(wallMats).filter(k => k.startsWith(prefix))
};

/* ================= weapons ================= */
// A stage gives one weapon (weapon: {...}) or several (weapons: [...]). A weapon with melee: true
// strikes up close and needs no ammo. Ranged weapons share the player's ammo count.
const weapons = () => S.weapons || [S.weapon || {}];
const curW = () => weapons()[player.wi || 0] || {};
const rangedW = () => weapons().find(w => !w.melee) || {};
function updateWeaponLabel() {
  const W = curW();
  if (!S.hudRight) $('ammoLabel').textContent = t(W.label) || ui('ammo');
  $('swap').hidden = weapons().length < 2 || !isTouch;
  const sd = $('swapDesk'), many = weapons().length > 1 && !isTouch && state === 'play';
  sd.hidden = !many; if (many) sd.textContent = `⇄ ${t(W.label)} · ${ui('swapHow')}`;
}
function switchWeapon(i) {
  const n = weapons().length; if (n < 2 || state !== 'play') return;
  player.wi = i == null ? ((player.wi || 0) + 1) % n : Math.min(n - 1, i); if (i == null) player.autoMelee = false;
  kick = .6; updateWeaponLabel(); toast(t(curW().label)); tone(300, 420, .06, .06);
}

/* ================= combat ================= */
let pressLatch = false;
const pressHere = o => !!(o && o.type === 'hold' && o.press && !S.action && Math.hypot(player.x - o.target.x, player.z - o.target.z) < o.r);
function shoot() {
  if (player.cd > 0) return;
  const Wp = curW();
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  if (Wp.melee) { strike(Wp, fx, fz, rx, rz); return; }
  if (player.ammo <= 0) {
    const mi = weapons().findIndex(w => w.melee);
    if (mi >= 0) { player.cd = .3; toast(t(Wp.empty) || ui('outOfAmmo')); switchWeapon(mi); player.autoMelee = true; return; }
    player.cd = .4; tone(220, 180, .05, .08); toast(t(Wp.empty) || ui('outOfAmmo')); return;
  }
  player.cd = Wp.cooldown || .38; player.ammo--; kick = 1; flashT = .08;
  if (Wp.sound === 'bow') { tone(340, 120, .14, .2, 'triangle'); boom(.05, 2600, .15); }
  else if (Wp.sound === 'dart') { tone(420, 160, .16, .12, 'triangle'); boom(.12, 1400, .18); }
  else boom(.28, 1900, .55);
  let best = null, bd = 1e9;
  for (const e of enemies) {
    if (e.dead || e.ducked) continue;   // ducked behind cover: out of the line of fire
    const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz);
    if (d < 10) { if (!e.alert) e.cd = .8 + Math.random() * .8; e.alert = true; }
    const fwd = dx * fx + dz * fz, lat = dx * rx + dz * rz;
    if (fwd <= 0 || d > 28) continue;
    if (Math.abs(lat) < .26 + d * .012 && d < bd && los(player.x, player.z, e.x, e.z)) { best = e; bd = d; }
  }
  if (best) {
    best.hp -= 1 + (Math.random() < .35 ? 1 : 0) + (bd < 3 ? 1 : 0);
    best.hurtT = .14;
    if (best.hp <= 0) { best.dead = true; best.sprite.material.map = SPR[best.type].down; kills++; tone(160, 70, .25, .12, 'sawtooth'); }
  }
}
// melee: hit the nearest enemy in front within reach; only nearby enemies hear it
function strike(Wp, fx, fz, rx, rz) {
  player.cd = Wp.cooldown || .5; kick = 1; boom(.1, 700, .22);
  const reach = Wp.range || 1.7;
  let best = null, bd = 1e9;
  for (const e of enemies) {
    if (e.dead || e.ducked) continue;
    const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz);
    if (d < 4) { if (!e.alert) e.cd = .8 + Math.random() * .8; e.alert = true; }
    const fwd = dx * fx + dz * fz, lat = dx * rx + dz * rz;
    if (fwd > 0 && d < reach && Math.abs(lat) < .75 && d < bd) { best = e; bd = d; }
  }
  if (!best) return;
  tone(130, 60, .14, .3, 'square');
  best.hp -= (Wp.damage || 2) + (Math.random() < .4 ? 1 : 0); best.hurtT = .16;
  if (best.hp <= 0) { best.dead = true; best.sprite.material.map = SPR[best.type].down; kills++; tone(160, 70, .25, .12, 'sawtooth'); }
}
// a step through water: a soft swish that swells and fades, its pitch sweeping like water pushed aside
let swishBuf = null;
function splash() {
  if (!AC) return;
  if (!swishBuf) { swishBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = swishBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime, dur = .5 + Math.random() * .15, f0 = 350 + Math.random() * 150;
  const s = AC.createBufferSource(); s.buffer = swishBuf;
  const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f0 * 3.2, t + dur * .55); bp.frequency.exponentialRampToValueAtTime(f0 * 1.6, t + dur);
  const g = AC.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + dur * .35); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(bp); bp.connect(g); g.connect(AC.destination); s.start(t, Math.random() * .4); s.stop(t + dur);
}
function hurtPlayer(dmg) {
  player.hp = Math.max(0, player.hp - dmg); hurtFlash(.45); tone(110, 60, .18, .2, 'sawtooth');
  if (player.hp <= 0) end('dead');
}

/* ================= input ================= */
const keys = {};
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
let canLock = false;
const locked = () => document.pointerLockElement === $('view');
const paused = () => state === 'play' && canLock && !locked();
const joy = { id: null, ox: 0, oy: 0, f: 0, s: 0 };
let lookId = null, lookX = 0, fireId = null;
function bindInput() {
  const view = $('view');
  canLock = !isTouch && 'requestPointerLock' in view;
  addEventListener('keydown', e => {
    if (e.code === 'Enter' && !$('notice').hidden && state === 'play') { closeNotice(); return; }
    if (state === 'talk') { if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) advanceDialog(); } return; }
    keys[e.code] = true;
    if (state === 'play' && e.code === 'KeyE' && (nearNpc || nearSpot || nearLoad) && !e.repeat) { interact(); return; }
    if (state === 'play' && !e.repeat) {
      if (e.code === 'KeyQ') switchWeapon();
      const num = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code]; if (num != null) switchWeapon(num);
    }
    if (e.code === 'KeyP' && !e.repeat && (state === 'play' || state === 'map' || state === 'menu')) { state === 'menu' ? closeMenu() : openMenu(); return; }
    if (e.code === 'Escape' && state === 'menu') { closeMenu(); return; }
    if (e.code === 'KeyH' && !e.repeat && (state === 'play' || state === 'guide')) { state === 'guide' ? closeGuide() : openGuide(); return; }
    if (e.code === 'KeyM' && !e.repeat && (state === 'play' || state === 'map')) { state === 'map' ? closeMap() : openMap(); return; }
    if (e.code === 'Space' && state === 'play') { firing = true; if (!e.repeat) actQueued = true; e.preventDefault(); }
  });
  addEventListener('wheel', e => { if (locked() && state === 'play' && Math.abs(e.deltaY) > 20) switchWeapon(); }, { passive: true });
  addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'Space') firing = false; });
  document.addEventListener('mousemove', e => { if (locked() && state === 'play') player.yaw -= e.movementX * .0023; });
  document.addEventListener('mousedown', () => {
    if (locked() && state === 'play') { audio(); firing = true; actQueued = true; }
    else if (locked() && state === 'talk') advanceDialog();
  });
  $('dialog').addEventListener('pointerdown', e => { e.stopPropagation(); if (!locked()) advanceDialog(); });
  $('talk').addEventListener('click', e => { e.stopPropagation(); interact(); });
  $('notice').addEventListener('pointerdown', e => { e.stopPropagation(); closeNotice(); });
  $('notice').addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  $('talk').addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  document.querySelectorAll('.lang').forEach(b => {
    b.addEventListener('click', e => { e.stopPropagation(); b.blur(); setLang(lang === 'en' ? 'es' : 'en'); });
    b.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  });
  document.addEventListener('mouseup', () => { if (!isTouch) firing = false; });
  let lockHinted = false;   // the first time the mouse is captured, say what happened to the pointer
  document.addEventListener('pointerlockchange', () => { $('pause').hidden = !paused(); if (!locked()) firing = false; else if (!lockHinted) { lockHinted = true; toast(ui('lockHint')); } });
  document.querySelectorAll('.hdBtn').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.blur(); toggleHD(); }));
  $('supportLink').href = SUPPORT_URL;
  $('installBtn').addEventListener('click', e => { e.stopPropagation(); e.currentTarget.blur(); installGame(); });
  if ('serviceWorker' in navigator && !window.RETRO_PREVIEW && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
  $('swapDesk').addEventListener('click', e => { e.stopPropagation(); e.currentTarget.blur(); switchWeapon(); });
  $('pause').addEventListener('click', () => { const p = view.requestPointerLock(); if (p && p.catch) p.catch(() => {}); });
  document.querySelectorAll('.full, .fsBig').forEach(b => {
    b.addEventListener('click', e => { e.stopPropagation(); b.blur(); toggleFull(); });
    b.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => { fsBusyUntil = Math.max(fsBusyUntil, performance.now() + 1000); fullLabel(); resize(); if (state === 'play') setTimeout(relock, 120); }));
  fullLabel();
  document.querySelectorAll('.mute').forEach(b => {
    b.addEventListener('click', e => { e.stopPropagation(); b.blur(); audio(); toggleMusic(); });
    b.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  });

  const touchUI = $('touch'), joyEl = $('joy'), knob = $('knob');
  touchUI.addEventListener('touchstart', e => {
    e.preventDefault(); audio();
    for (const t of e.changedTouches) {
      if (t.target.closest && t.target.closest('#swap')) { switchWeapon(); continue; }
      if (t.target.closest && t.target.closest('#fire')) { firing = true; actQueued = true; fireId = t.identifier; continue; }
      if (t.clientX < innerWidth * .45 && joy.id === null) {
        joy.id = t.identifier; joy.ox = t.clientX; joy.oy = t.clientY;
        joyEl.style.display = 'block'; joyEl.style.left = t.clientX + 'px'; joyEl.style.top = t.clientY + 'px';
      } else if (lookId === null) { lookId = t.identifier; lookX = t.clientX; }
    }
  }, { passive: false });
  touchUI.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joy.id) {
        let dx = t.clientX - joy.ox, dy = t.clientY - joy.oy; const m = Math.hypot(dx, dy), R = 55;
        if (m > R) { dx *= R / m; dy *= R / m; }
        joy.s = dx / R; joy.f = -dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`;
      } else if (t.identifier === lookId) { player.yaw -= (t.clientX - lookX) * .0068; lookX = t.clientX; }
    }
  }, { passive: false });
  const endTouch = e => {
    for (const t of e.changedTouches) {
      if (t.identifier === joy.id) { joy.id = null; joy.f = joy.s = 0; joyEl.style.display = 'none'; knob.style.transform = ''; }
      if (t.identifier === lookId) lookId = null;
      if (t.identifier === fireId) { fireId = null; firing = false; }
    }
  };
  touchUI.addEventListener('touchend', endTouch); touchUI.addEventListener('touchcancel', endTouch);
}

/* ================= people to talk to ================= */
// Stages list npcs: { id, x, z, name, draw, lines: [...], card: { title, text, source } }. Text can be { en, es }.
let npcs = [], nearNpc = null, dlg = null;
function spawnNpcs() {
  npcs = (S.npcs || []).map(n => Object.assign({}, n, { tex: n.draw(U) }));
  npcs.forEach(n => { n.sprite = makeSprite(n.tex, .7, 1.05, n.x, n.z); });
}
function updateTalk() {
  let best = null, bd = 1.5;
  for (const n of npcs) { const d = Math.hypot(n.x - player.x, n.z - player.z); if (d < bd) { best = n; bd = d; } }
  let ld = null;
  if (S.loadSpots && carry < (S.loadMax || 3) && objIndex >= (S.loadFrom || 0)) { const oid = (curObj() || {}).id; let lbd = S.loadRadius || 1.9; for (const p of S.loadSpots) { if (!(loadLeft.get(p) > 0) || (p.when && !p.when.includes(oid))) continue; const d = Math.hypot(p.x - player.x, p.z - player.z); if (d < lbd) { ld = p; lbd = d; } } }
  if (ld !== nearLoad) { nearLoad = ld; renderTalkButton(); }
  let sp = null;
  if (carry > 0 && placingOpen()) { let sd = S.placeRadius || 1.3; for (const p of spots) { if (p.placed) continue; const d = Math.hypot(p.x - player.x, p.z - player.z); if (d < sd) { sp = p; sd = d; } } }
  if (best !== nearNpc || sp !== nearSpot) { nearNpc = best; nearSpot = sp; renderTalkButton(); }
}
const placingOpen = () => { const o = curObj(); return o && (o.type === 'place' || o.allowPlace); };
function renderTalkButton() {
  const b = $('talk');
  b.hidden = !(nearSpot || nearLoad || nearNpc) || state !== 'play';
  if (nearSpot) b.textContent = `${t(S.placeLabel)}${isTouch ? '' : ' (E)'}`;
  else if (nearLoad) b.textContent = `${t(nearLoad.label || S.loadLabel)}${isTouch ? '' : ' (E)'}`;
  else if (nearNpc) b.textContent = `${ui('talk')}${isTouch ? '' : ' (E)'}: ${t(nearNpc.name)}`;
}
// stages give placeSpots: [{ id, x, z }], placeLabel, and onPlace(spot, api). api.setCarry(n) loads items.
function placeAt(p) {
  if (!p || p.placed || carry <= 0) return;
  p.placed = true; carry--; placed++; tone(330, 220, .18, .1, 'triangle');
  if (S.onPlace) S.onPlace(p, api);
  nearSpot = null; renderTalkButton();
}
function interact() {
  if (nearSpot) placeAt(nearSpot);
  else if (nearLoad) {
    const l = nearLoad; carry = S.loadOne ? carry + 1 : (S.loadMax || 3); loaded++; loadLeft.set(l, loadLeft.get(l) - 1);
    tone(220, 330, .2, .1, 'triangle'); if (S.onLoad) S.onLoad(l, api, loadLeft.get(l)); nearLoad = null; renderTalkButton();
  }
  else if (nearNpc) openDialog(nearNpc);
}
function openDialog(n) {
  state = 'talk'; firing = false; joy.f = joy.s = 0; dlg = { n, i: 0 };
  $('talk').hidden = true; $('dialog').hidden = false;
  const c = $('dlgFace'), g = c.getContext('2d');
  g.fillStyle = '#0d1526'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingEnabled = false; g.drawImage(n.tex.image, 2, 0, 28, 30, 0, 0, c.width, c.height);
  renderDialog();
}
function renderDialog() {
  if (!dlg) return;
  const n = dlg.n;
  $('dlgName').textContent = t(n.name);
  $('dlgText').textContent = t(n.lines[dlg.i]);
  $('dlgCount').textContent = `${dlg.i + 1}/${n.lines.length}`;
  $('dlgHint').textContent = ui('tapContinue');
}
function advanceDialog() {
  if (!dlg) return;
  dlg.i++;
  if (dlg.i < dlg.n.lines.length) { renderDialog(); tone(500, 500, .04, .05); return; }
  const n = dlg.n, key = `${S.id}:${n.id}`;
  dlg = null; $('dialog').hidden = true; state = 'play';
  if (n.card && !Save.data.cards[key]) { Save.data.cards[key] = true; Save.store(); toast(ui('cardAdded', { x: t(n.card.title) })); tone(660, 990, .2, .1); }
  renderTalkButton();
}

/* ================= watchers: guards who patrol and notice you, but never attack ================= */
// enemyTypes[k].watch = true. Spawn with a path: [x, y, type, tag, [[x, z], [x, z], ...]].
// While a watcher can see you, in front of them and close, the Noticed meter fills; when it is full, you are stopped.
function watch(e, dt) {
  if (e.fx == null) { e.fx = 0; e.fz = 1; }
  if (e.path) {
    const [tx, tz] = e.path[e.pi], dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz);
    if (e.wait > 0) { e.wait -= dt; const a = Math.sin(e.wait * 2) * .9, c = Math.cos(a), s2 = Math.sin(a); const bx = e.bfx, bz = e.bfz; e.fx = bx * c - bz * s2; e.fz = bx * s2 + bz * c; }
    else if (d < .15) { e.wait = 1.6; e.bfx = e.fx; e.bfz = e.fz; e.pi = (e.pi + 1) % e.path.length; }
    else { e.fx = dx / d; e.fz = dz / d; move(e, e.fx * .9 * dt, e.fz * .9 * dt, .22); }
  }
  e.sprite.position.set(e.x, (e.h || 1.05) / 2, e.z);
  const px = player.x - e.x, pz = player.z - e.z, d = Math.hypot(px, pz);
  const sees = stealthOn && d < 6.5 && (px * e.fx + pz * e.fz) / Math.max(d, .01) > .45 && los(e.x, e.z, player.x, player.z)
    && !(S.stealthWithFollowers && !rescuees.some(r => r.state === 'following'));
  e.seeing = sees;
  if (sees) noticed += dt * (d < 2.5 ? .77 : .35); else noticed = Math.max(0, noticed - dt * .03);   // 70% of the original speed
  if (noticed >= 1) { noticed = 1; endReason = 'caught'; end('dead'); }
}

/* ================= the action button, for chapters without weapons ================= */
// S.action: { label (or label(api) for a per-objective label), sound, cooldown, throw, throwTex, throwRange }.
// One press does the first of these that applies: throw what you carry at a spot in front of you; work to free
// a neighbor who is stuck; sweep the pile you're at; or push a press-driven hold forward (objective press: N).
// A hint for whatever the player is doing right now: a stage can write its own (objective.hint), otherwise
// one is built from the kind of task, where the compass points, and what the player is carrying.
function hintText() {
  const o = curObj(); if (!o) return '';
  if (o.hint) return t(typeof o.hint === 'function' ? o.hint(api) : o.hint);
  const es = lang === 'es', tg = navTarget(o), d = Math.round(Math.hypot(tg.x - player.x, tg.z - player.z) * 8);
  const btn = S.action ? `"${actLabel()}"` : (es ? 'el botón rojo' : 'the red button');
  const keys = es ? '(Espacio, clic, o el botón redondo)' : '(Space, click, or the round button)';
  const go = es ? `Sigue la flecha de la brújula, arriba a la derecha: faltan ${d} m.` : `Follow the compass arrow at the top right: ${d} m to go.`;
  let h = '';
  switch (o.type) {
    case 'reach': h = go + (es ? ' Camina hasta que cambie la tarea.' : ' Walk there until the task changes.'); break;
    case 'hold': h = o.press ? go + (es ? ` Al llegar, oprime ${btn} una y otra vez ${keys} hasta que se llene la barra.` : ` When you get there, press ${btn} again and again ${keys} until the bar fills.`)
      : go + (es ? ' Al llegar, quédate en el sitio hasta que se llene la barra.' : ' When you get there, stay in place until the bar fills.'); break;
    case 'place': h = carry > 0 ? (es ? `Llevas ${carry}. ` : `You are carrying ${carry}. `) + go + (es ? ' Al llegar, oprime E (o el botón que aparece).' : ' When you get there, press E (or the button that appears).')
      : (es ? 'Tienes las manos vacías. ' : 'Your hands are empty. ') + go + (es ? ' Recoge allí con E, y después la brújula te lleva a donde va.' : ' Pick up there with E, then the compass leads you to where it goes.'); break;
    case 'load': h = go + (es ? ' Al llegar, oprime E (o el botón que aparece).' : ' When you get there, press E (or the button that appears).'); break;
    case 'sweep': h = go + (es ? ` Al llegar, oprime ${btn} una y otra vez ${keys}.` : ` When you get there, press ${btn} again and again ${keys}.`); break;
    case 'clear': { const left = enemies.filter(e => e.tag === o.tag && !e.dead).length; h = (es ? `Quedan ${left}. La brújula te lleva al lugar de la pelea, y allí al más cercano. ` : `${left} left. The compass leads you to where the fight is, then to the nearest one there. `) + (es ? 'Dispara con Espacio, clic o el botón rojo. Recoge salud y municiones por el camino.' : 'Fire with Space, click, or the red button. Pick up health and ammunition along the way.'); break; }
    case 'photo': h = go + (es ? ' Apunta el visor al sujeto hasta que la mira se ponga verde, y entonces toma la foto.' : ' Aim the viewfinder at the subject until the crosshair turns green, then take the photo.'); break;
    case 'rescue': h = go + (es ? ' Acércate a la persona y oprime E; si está atrapada, oprime el botón varias veces. Después llévala al refugio.' : ' Go up to the person and press E; if they are stuck, press the button several times. Then bring them to safety.'); break;
    default: h = go;
  }
  if (S.stealth && stealthOn) h += es ? ' Que no te vean: si sube la barra de "Visto", aléjate y espera que la patrulla se voltee.' : ' Stay out of sight: if the "Noticed" bar rises, back away and wait for the patrol to turn.';
  return h;
}
// The map: a top-down view of the stage with the current goal and the major points of the task.
// Enemies and patrols are left off, so stealth stays stealth. The game pauses while it is open.
let mapPrev = null;
function openMap() {
  if (state !== 'play' || !world) return;
  mapPrev = state; state = 'map'; firing = false; for (const kk in keys) keys[kk] = false; if (document.pointerLockElement) document.exitPointerLock();
  const { W, H, grid } = world, el = $('mapView'), c = $('mapCanvas');
  const k = Math.max(3, Math.min(12, Math.floor(Math.min((innerWidth - 24) / W, (innerHeight - 150) / H) * (devicePixelRatio || 1))));
  c.width = W * k; c.height = H * k; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(world.ground, 0, 0, c.width, c.height);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const ch = grid[z][x];
    if (world.solid.includes(ch)) { g.fillStyle = (S.map.hidden || '').includes(ch) ? '#0d1526' : 'rgba(30,34,48,.9)'; g.fillRect(x * k, z * k, k, k); }
  }
  const dot = (x, z, col, r, ring) => { g.fillStyle = col; g.beginPath(); g.arc(x * k, z * k, r, 0, 7); g.fill(); if (ring) { g.strokeStyle = '#0d1526'; g.lineWidth = Math.max(1, k / 4); g.stroke(); } };
  const sq = (x, z, col, r) => { g.fillStyle = '#0d1526'; g.fillRect(x * k - r - 1, z * k - r - 1, 2 * r + 2, 2 * r + 2); g.fillStyle = col; g.fillRect(x * k - r, z * k - r, 2 * r, 2 * r); };
  const R = Math.max(3, k * .7), o = curObj(), oid = o && o.id;
  // what is already done stays on the map as a green check, so progress shows
  const check = (x, z) => { const cx = x * k, cz = z * k, r = R * 1.1; g.fillStyle = '#0d1526'; g.beginPath(); g.arc(cx, cz, r + 1.5, 0, 7); g.fill(); g.fillStyle = '#3aa84a'; g.beginPath(); g.arc(cx, cz, r, 0, 7); g.fill();
    g.strokeStyle = '#f3efe4'; g.lineWidth = Math.max(1.5, r * .35); g.beginPath(); g.moveTo(cx - r * .5, cz); g.lineTo(cx - r * .1, cz + r * .45); g.lineTo(cx + r * .55, cz - r * .45); g.stroke(); };
  if (o && (o.type === 'place' || o.allowPlace)) spots.forEach(q => { if (q.placed) check(q.x, q.z); });
  if (o && o.type === 'sweep') piles.forEach(q => { if (q.done) check(q.x, q.z); });
  (S.loadSpots || []).forEach(q => { if (q.count > 0 && q.count < 50 && !(loadLeft.get(q) > 0) && (!q.when || q.when.includes(oid))) check(q.x, q.z); });
  (S.photoTargets || []).forEach(q => { if (q.taken && !q.air && (!q.when || q.when.includes(oid))) check(q.x, q.z); });
  rescuees.forEach(r => { if (r.state === 'saved') check(r.x, r.z); });
  npcs.forEach(n => dot(n.x, n.z, '#f3efe4', R * .6, true));
  (S.loadSpots || []).forEach(q => { if (loadLeft.get(q) > 0 && (!q.when || q.when.includes(oid))) sq(q.x, q.z, '#e8c040', R); });
  if (o && (o.type === 'place' || o.allowPlace)) spots.forEach(q => { if (!q.placed) sq(q.x, q.z, '#3d9ad6', R); });
  if (o && o.type === 'sweep') piles.forEach(q => { if (!q.done) sq(q.x, q.z, '#e0733c', R); });
  (S.photoTargets || []).forEach(q => { if (!q.taken && (!q.when || q.when.includes(oid))) dot(q.x, q.z, '#4ab45a', R, true); });
  rescuees.forEach(r => { if (r.state === 'waiting' || r.state === 'stuck') dot(r.x, r.z, '#c8a0d8', R, true); });
  // the goal: a red star drawn as an outline, so the marker under it (a door, a pickup) still shows
  if (o) { const tg = navTarget(o), x = tg.x * k, z = tg.z * k, r = R * 2.2; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * d, z + Math.sin(a) * d); } g.closePath();
    g.strokeStyle = '#f3efe4'; g.lineWidth = Math.max(3, k * .8); g.stroke(); g.strokeStyle = '#c8302a'; g.lineWidth = Math.max(1.5, k * .45); g.stroke(); }
  { const x = player.x * k, z = player.z * k, r = R * 1.6, fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    g.fillStyle = '#f3efe4'; g.strokeStyle = '#0d1526'; g.lineWidth = Math.max(1.5, k / 3); g.beginPath();
    g.moveTo(x + fx * r, z + fz * r); g.lineTo(x - fx * r * .6 + fz * r * .7, z - fz * r * .6 - fx * r * .7); g.lineTo(x - fx * r * .6 - fz * r * .7, z - fz * r * .6 + fx * r * .7); g.closePath(); g.fill(); g.stroke(); }
  { const ctx = { left: enemies.filter(e => o && e.tag === o.tag && !e.dead).length, progress: holdP, saved, total: rescuees.length, following: rescuees.filter(r => r.state === 'following').length, carry, placed, stopped, landed, swept, loaded, photos, pile: pileP, helpers: 0 };
    const sub = o ? t(typeof o.sub === 'function' ? o.sub(ctx, lang) : o.sub) : '';
    $('mapTitle').innerHTML = o ? `<b>${t(o.text)}</b><br><small>${sub || ''}</small>` : ''; }
  $('mapLegend').innerHTML = [['you', '▲', '#f3efe4'], ['goal', '★', '#c8302a'], ['done', '✓', '#3aa84a'], ['pick', '■', '#e8c040'], ['drop', '■', '#3d9ad6'], ['work', '■', '#e0733c'], ['people', '●', '#f3efe4'], ['photo', '●', '#4ab45a']]
    .map(([key, sym, col]) => `<span><b style="color:${col}">${sym}</b> ${ui('map_' + key)}</span>`).join('');
  $('mapClose').textContent = ui('mapBack'); $('mapMenu').textContent = ui('menuBtn');
  el.hidden = false;
}
function closeMap() { if (state !== 'map') return; $('mapView').hidden = true; state = mapPrev || 'play'; mapPrev = null; relock(); }
// ---- How to play: a "how" line under every task, and a guide for each chapter ----
// Everything is built from what kind of task it is, so it fits every chapter. A task can add its own with how: { en, es }.
const keyE = () => isTouch ? (lang === 'es' ? 'el botón que aparece' : 'the button that appears') : 'E';
const actName = () => S.action ? `"${actLabel()}"` : (lang === 'es' ? 'el botón rojo' : 'the red button');
const pressAct = () => isTouch ? (lang === 'es' ? `toca ${actName()}` : `tap ${actName()}`) : (lang === 'es' ? `oprime ${actName()} (Espacio o clic)` : `press ${actName()} (Space or click)`);
function howFor(o, live) {
  if (!o) return '';
  if (o.how) return t(typeof o.how === 'function' ? o.how(api) : o.how);
  const es = lang === 'es';
  switch (o.type) {
    case 'reach': return es ? 'Sigue la flecha de la brújula hasta llegar.' : 'Follow the compass arrow until you get there.';
    case 'hold': if (o.press) { const lbl = S.action ? actName() : `"${t(o.pressLabel || { en: 'Set fire', es: 'Prende fuego' })}"`; return es ? `Párate dentro del círculo que brilla y ${isTouch ? 'toca' : 'oprime'} ${lbl} una y otra vez.` : `Stand inside the glowing circle and ${isTouch ? 'tap' : 'press'} ${lbl} again and again.`; }
      return es ? 'Párate dentro del círculo que brilla y quédate ahí hasta que se llene la barra.' : 'Stand inside the glowing circle and stay there until the bar fills.';
    case 'place': return live && carry <= 0 ? (es ? `Primero recoge: acércate al punto y usa ${keyE()}.` : `Pick up first: walk up to it and use ${keyE()}.`) : (es ? `Lleva cada cosa a su sitio y usa ${keyE()}.` : `Carry each one to its spot and use ${keyE()}.`);
    case 'load': return es ? `Acércate y usa ${keyE()} para recoger.` : `Walk up to it and use ${keyE()} to pick it up.`;
    case 'sweep': return es ? `En cada sitio, ${pressAct()} una y otra vez.` : `At each spot, ${pressAct()} again and again.`;
    case 'clear': return es ? `Dispara: ${isTouch ? 'toca el botón rojo' : 'Espacio o clic'}.${weapons().length > 1 ? (isTouch ? ' Cambia de arma con "Cambiar".' : ' Cambia de arma con Q.') : ''}` : `Fire: ${isTouch ? 'tap the red button' : 'Space or click'}.${weapons().length > 1 ? (isTouch ? ' Switch weapons with "Swap".' : ' Switch weapons with Q.') : ''}`;
    case 'photo': return es ? `Apunta hasta que la mira se ponga verde, y entonces ${pressAct()}.` : `Aim until the crosshair turns green, then ${pressAct()}.`;
    case 'rescue': return es ? `Acércate a cada persona y usa ${keyE()}. Si está atrapada, ${pressAct()} varias veces.` : `Walk up to each person and use ${keyE()}. If they're stuck, ${pressAct()} several times.`;
    case 'stop': return es ? 'Pon las trampas en los carriles antes de que lleguen las lanchas.' : 'Put traps in the lanes before the landing craft arrive.';
    default: return '';
  }
}
function guideIcon(name, label) {
  const c = cv(48, 32), g = c.getContext('2d'), R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const txt = (s2, x, y, col, px) => { g.fillStyle = col; g.font = `bold ${px || 8}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s2, x, y); };
  const cap = (x, y, w, h, s2, px) => { R('#5a5e6a', x, y + 2, w, h); R('#e8e4d8', x, y, w, h - 1); R('#c8c4b8', x, y + h - 3, w, 2); txt(s2, x + w / 2, y + h / 2 - 1, '#1a1a1e', px); };
  const circ = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  switch (name) {
    case 'wasd': cap(17, 2, 13, 12, 'W'); cap(3, 17, 13, 12, 'A'); cap(17, 17, 13, 12, 'S'); cap(31, 17, 13, 12, 'D'); break;
    case 'mouse': R('#e8e4d8', 16, 4, 16, 24); R('#c8c4b8', 16, 4, 16, 2); R('#5a5e6a', 23, 4, 2, 10); R('#3d9ad6', 17, 5, 6, 9); g.strokeStyle = '#e8e4d8'; g.beginPath(); g.moveTo(24, 4); g.quadraticCurveTo(30, -2, 40, 2); g.stroke(); break;
    case 'space': cap(2, 9, 44, 14, 'SPACE', 7); break;
    case 'key': cap(13, 6, 22, 20, label, label.length > 1 ? 7 : 10); break;
    case 'thumbL': circ(24, 16, 14, 'rgba(243,239,228,.18)'); circ(24, 16, 14 - 1, 'rgba(0,0,0,0)'); g.strokeStyle = '#f3efe4'; g.lineWidth = 1.5; g.beginPath(); g.arc(24, 16, 13, 0, 7); g.stroke(); circ(29, 11, 6, '#c9926a'); R('#f3efe4', 23, 2, 2, 3); R('#f3efe4', 23, 27, 2, 3); R('#f3efe4', 10, 15, 3, 2); R('#f3efe4', 35, 15, 3, 2); break;
    case 'thumbR': circ(30, 20, 6, '#c9926a'); g.strokeStyle = '#f3efe4'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, 12); g.lineTo(40, 12); g.moveTo(8, 12); g.lineTo(13, 8); g.moveTo(8, 12); g.lineTo(13, 16); g.moveTo(40, 12); g.lineTo(35, 8); g.moveTo(40, 12); g.lineTo(35, 16); g.stroke(); break;
    case 'round': circ(24, 16, 14, 'rgba(200,55,45,.9)'); g.strokeStyle = '#f3efe4'; g.lineWidth = 1.5; g.beginPath(); g.arc(24, 16, 13, 0, 7); g.stroke(); txt(label || '', 24, 16, '#f3efe4', 6); break;
    case 'pop': R('#c8372d', 4, 9, 42, 16); R('#f3efe4', 2, 7, 42, 16); txt('E', 23, 15, '#1a1a1e', 8); break;
    case 'swap': R('#f3efe4', 6, 8, 36, 16); txt('⇄', 24, 16, '#1a1a1e', 11); break;
    case 'map': R('rgba(13,21,38,.9)', 8, 7, 32, 18); g.strokeStyle = '#f3efe4'; g.lineWidth = 1.5; g.strokeRect(8, 7, 32, 18); txt('MAP', 24, 16, '#f3efe4', 8); break;
    case 'hint': circ(24, 16, 11, 'rgba(13,21,38,.9)'); g.strokeStyle = '#f3efe4'; g.lineWidth = 1.5; g.beginPath(); g.arc(24, 16, 11, 0, 7); g.stroke(); txt('?', 24, 16, '#f3efe4', 12); break;
    case 'compass': R('rgba(13,21,38,.9)', 10, 1, 28, 30); g.strokeStyle = '#f3efe4'; g.lineWidth = 1.2; g.beginPath(); g.arc(24, 12, 8, 0, 7); g.stroke(); g.fillStyle = '#3d9ad6'; g.beginPath(); g.moveTo(24, 5); g.lineTo(28, 16); g.lineTo(24, 13); g.lineTo(20, 16); g.closePath(); g.fill(); txt('40 m', 24, 26, '#f3efe4', 6); break;
    case 'task': R('rgba(13,21,38,.9)', 2, 4, 44, 24); R('#c8372d', 2, 4, 3, 24); R('#f3efe4', 8, 8, 30, 3); R('#8a8e94', 8, 14, 34, 2); R('#ffe9a0', 8, 20, 26, 2); break;
    case 'health': txt('Health', 24, 9, '#f3efe4', 6); txt('100', 24, 21, '#f3efe4', 12); break;
    case 'counter': txt('3/8', 24, 16, '#f3efe4', 13); break;
    case 'ring': { const gr = g.createRadialGradient(24, 18, 4, 24, 18, 15); gr.addColorStop(0, 'rgba(90,224,106,.2)'); gr.addColorStop(.6, 'rgba(255,216,74,.95)'); gr.addColorStop(1, 'rgba(255,216,74,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(24, 20, 20, 9, 0, 0, 7); g.fill(); R('rgba(255,230,140,.6)', 22, 0, 4, 18); break; }
    case 'progress': R('#0d1526', 4, 12, 40, 8); g.strokeStyle = '#f3efe4'; g.lineWidth = 1; g.strokeRect(4, 12, 40, 8); R('#3d9ad6', 5, 13, 24, 6); break;
    case 'noticed': txt(lang === 'es' ? 'Visto' : 'Noticed', 24, 8, '#f3efe4', 6); R('#0d1526', 4, 14, 40, 8); g.strokeStyle = '#f3efe4'; g.strokeRect(4, 14, 40, 8); R('#e0733c', 5, 15, 26, 6); break;
    case 'clock': circ(24, 16, 12, '#f3efe4'); circ(24, 16, 10, '#0d1526'); g.strokeStyle = '#f3efe4'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 16); g.lineTo(24, 9); g.moveTo(24, 16); g.lineTo(29, 18); g.stroke(); break;
    case 'hazard': g.fillStyle = '#e8c040'; g.beginPath(); g.moveTo(24, 3); g.lineTo(42, 29); g.lineTo(6, 29); g.closePath(); g.fill(); txt('!', 24, 20, '#1a1a1e', 13); break;
    case 'mapkey': R('#5a8a4a', 4, 3, 40, 26); R('#3a6a9a', 4, 3, 40, 6); R('#1e2230', 26, 14, 10, 8); g.fillStyle = '#f3efe4'; g.beginPath(); g.moveTo(12, 15); g.lineTo(16, 23); g.lineTo(8, 23); g.closePath(); g.fill();
      g.strokeStyle = '#c8302a'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? 2 : 5; g.lineTo(38 + Math.cos(a) * d, 10 + Math.sin(a) * d); } g.closePath(); g.stroke(); R('#e8c040', 20, 22, 4, 4); R('#3d9ad6', 28, 24, 4, 4); break;
  }
  c.className = 'gicon'; return c;
}
function controlsList() {
  const es = lang === 'es', many = weapons().length > 1;
  const act = S.noWeapon ? actLabel() : (es ? 'Disparar' : 'Fire');
  if (isTouch) return [
    ['thumbL', es ? 'Pulgar izquierdo: caminar.' : 'Left thumb: walk.'], ['thumbR', es ? 'Pulgar derecho: desliza para mirar alrededor.' : 'Right thumb: swipe to look around.'],
    ['round', S.noWeapon ? (es ? `Botón redondo: la acción de este momento (${actLabel()}).` : `Round button: the action for right now (${actLabel()}).`) : (es ? 'Botón rojo: disparar o golpear.' : 'Red button: fire or strike.'), act],
    ['pop', es ? 'Botón que aparece abajo: hablar, recoger, entregar.' : 'The button that pops up: talk, pick up, drop off.'],
    ...(many ? [['swap', es ? '"Cambiar": cambia de arma.' : '"Swap": switch weapons.']] : []),
    ['map', es ? 'MAP: el mapa del lugar.' : 'MAP: the map of this place.'], ['hint', es ? '?: esta guía.' : '?: this guide.']];
  return [
    ['wasd', es ? 'W A S D o flechas: caminar.' : 'W A S D or arrow keys: walk.'], ['mouse', es ? 'Ratón: mirar alrededor (haz clic en el juego primero).' : 'Mouse: look around (click the game first).'],
    ['space', S.noWeapon ? (es ? `Espacio o clic: la acción de este momento (${actLabel()}).` : `Space or click: the action for right now (${actLabel()}).`) : (es ? 'Espacio o clic: disparar o golpear.' : 'Space or click: fire or strike.')],
    ['key', es ? 'E: hablar, recoger, entregar.' : 'E: talk, pick up, drop off.', 'E'],
    ...(many ? [['key', es ? 'Q: cambiar de arma.' : 'Q: switch weapons.', 'Q']] : []),
    ['key', es ? 'M: el mapa del lugar.' : 'M: the map of this place.', 'M'], ['key', es ? 'H o ?: esta guía.' : 'H or ?: this guide.', 'H'], ['key', es ? 'Esc: pausa.' : 'Esc: pause.', 'Esc']];
}
function screenKey() {
  const es = lang === 'es', L = [
    ['compass', es ? 'Brújula (arriba a la derecha): la flecha apunta a donde vas; el número es la distancia.' : 'Compass (top right): the arrow points where to go; the number is how far.'],
    ['task', es ? 'Recuadro de arriba a la izquierda: tu tarea, y en amarillo, cómo hacerla.' : 'Box at the top left: your task, and in yellow, how to do it.'],
    ['health', es ? 'Salud (abajo a la izquierda): si llega a cero, empiezas otra vez.' : 'Health (bottom left): if it reaches zero, you start over.'],
    ['counter', es ? 'Contador (abajo a la derecha): cuánto llevas de la tarea.' : 'Counter (bottom right): how much of the task you have done.'],
    ['progress', es ? 'Barra de progreso: se llena mientras trabajas en un sitio.' : 'Progress bar: it fills while you work at a spot.'],
    ['ring', es ? 'Círculo amarillo en el suelo: párate dentro. Se pone verde cuando estás en el sitio correcto.' : 'Yellow circle on the ground: stand inside it. It turns green when you are in the right place.']];
  if (S.stealth) L.push(['noticed', es ? 'Barra "Visto": si se llena, te atrapan. Si oyes la alarma, escóndete y espera.' : '"Noticed" bar: if it fills, you are caught. If you hear the alarm, hide and wait.']);
  if (S.timeLimit) L.push(['clock', es ? 'Reloj: el tiempo que te queda.' : 'Clock: the time you have left.']);
  if (S.hazards && S.hazards.length) L.push(['hazard', t(S.hazardMsg) || (es ? 'Peligros: aléjate de ellos.' : 'Hazards: stay away from them.')]);
  L.push(['mapkey', es ? 'En el MAPA: ▲ tú, ★ la meta, ■ amarillo recoger, ■ azul entregar, ■ naranja trabajar, ● gente.' : 'On the MAP: ▲ you, ★ the goal, ■ yellow pick up, ■ blue drop off, ■ orange work here, ● people.']);
  return L;
}
// digitize a photograph the way the intro portraits are: a w×h canvas, dithered and tinted
function digitize(img, w, h) { const c = cv(w, h), g = c.getContext('2d'); ditherTo(g, portraitLum(img, w, h, null), w, h); return c; }
let cardPrev = null, cardDone = null;
function showCard(C) {
  cardPrev = state; state = 'card'; firing = false; for (const kk in keys) keys[kk] = false; if (document.pointerLockElement) document.exitPointerLock();
  const el = $('card'), c = $('cardArt'); const [cw, ch] = C.size || [192, 128]; c.width = cw; c.height = ch;
  const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false;
  if (C.draw) C.draw(g, c.width, c.height);
  $('cardTitle').textContent = t(C.title) || ''; $('cardSub').textContent = t(C.sub) || ''; $('cardText').textContent = t(C.text) || '';
  $('cardHint').textContent = ui('tapContinue'); el.hidden = false; cardDone = C.onClose || null;
  const close = () => { TAP_EVENTS.forEach(ev => removeEventListener(ev, close, true)); el.hidden = true; if (state === 'card') state = cardPrev || 'play'; cardPrev = null; const f = cardDone; cardDone = null; if (f) f(); relock(); };
  setTimeout(() => { TAP_EVENTS.forEach(ev => addEventListener(ev, close, true)); }, 450);
}
// The pause menu: from play (the II button, P, the Menu button on the Paused screen or the map). Resume, restart the
// chapter, or leave it for the chapter list or the title. Leaving changes nothing that was saved.
function openMenu() {
  if (state === 'map') { $('mapView').hidden = true; state = 'play'; }
  if (state !== 'play') return;
  state = 'menu'; firing = false; for (const kk in keys) keys[kk] = false; if (document.pointerLockElement) document.exitPointerLock();
  $('pause').hidden = true;
  $('menuTitle').innerHTML = ''; $('menuTitle').appendChild(pixelText(ui('menuHead'), '#f3e7c9', '#c8372d'));
  $('mResume').textContent = ui('resume'); $('mRestart').textContent = ui('restart'); $('mChapters').textContent = ui('chapters'); $('mTitle').textContent = ui('toTitle'); $('menuNote').textContent = ui('menuNote');
  $('menu').hidden = false;
}
function closeMenu() { if (state !== 'menu') return; $('menu').hidden = true; state = 'play'; relock(); }
function leaveChapter(then) {
  $('menu').hidden = true; state = 'left'; firing = false; setPlayUI(false);
  if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
  then(); playMusic(S0.titleMusic);
}
let guidePrev = null;
function openGuide() {
  if (!S || !world) return;
  if (state === 'play') { guidePrev = 'play'; state = 'guide'; firing = false; for (const kk in keys) keys[kk] = false; if (document.pointerLockElement) document.exitPointerLock(); }
  else guidePrev = null;
  const es = lang === 'es', el = $('guide'), box = $('guideBox'); box.innerHTML = '';
  const add = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = txt; box.appendChild(e); return e; };
  { const top = document.createElement('div'); top.className = 'gtop'; const tt = document.createElement('div'); tt.className = 'gtitle'; tt.textContent = es ? 'CÓMO JUGAR' : 'HOW TO PLAY'; top.appendChild(tt);
    const qb = document.createElement('button'); qb.className = 'go gquick'; qb.type = 'button'; qb.textContent = es ? '¡A jugar! ▶' : 'Let\'s play ▶'; qb.addEventListener('click', e => { e.stopPropagation(); closeGuide(); }); top.appendChild(qb); box.appendChild(top); }
  const o = curObj();
  if (o && guidePrev) { add('div', 'ghead', es ? 'Ahora mismo' : 'Right now'); add('p', 'gnow', `${t(o.text)}: ${howFor(o, true)}`); }
  add('div', 'ghead', es ? 'En este capítulo, paso a paso' : 'This chapter, step by step');
  const ol = document.createElement('ol'); ol.className = 'gsteps';
  S.objectives.forEach((q, i) => { const li = document.createElement('li'); li.className = i < objIndex ? 'done' : i === objIndex ? 'now' : ''; li.innerHTML = `<b>${t(q.text)}</b><span>${howFor(q, false)}</span>`; ol.appendChild(li); });
  box.appendChild(ol);
  const rows = (list) => { const d = document.createElement('div'); d.className = 'grows'; list.forEach(([ic, text, lab]) => { const row = document.createElement('div'); row.className = 'grow'; row.appendChild(guideIcon(ic, lab)); const sp = document.createElement('span'); sp.textContent = text; row.appendChild(sp); d.appendChild(row); }); box.appendChild(d); };
  add('div', 'ghead', es ? 'Controles' : 'Controls'); rows(controlsList());
  add('div', 'ghead', es ? 'Lo que ves en la pantalla' : 'What\'s on the screen'); rows(screenKey());
  const b = document.createElement('button'); b.className = 'go'; b.textContent = es ? '¡A jugar!' : 'Let\'s play!'; b.addEventListener('click', e => { e.stopPropagation(); closeGuide(); }); box.appendChild(b);
  el.hidden = false; el.scrollTop = 0;
}
function relock() { if (canLock && state === 'play' && !locked()) { const p = $('view').requestPointerLock(); if (p && p.catch) p.catch(() => {}); } }
function closeGuide() { $('guide').hidden = true; if (state === 'guide') state = guidePrev || 'play'; guidePrev = null; relock(); }
function showHint() { if (state !== 'play') return; notice((lang === 'es' ? 'PISTA: ' : 'HINT: ') + hintText()); }
function actLabel() { const A = S.action; if (!A) return ''; const l = typeof A.label === 'function' ? A.label(api) : A.label; return t(l); }
function actSound(kind) {
  if (!AC) return;
  if (kind === 'sweep') { boom(.16, 2600, .14); boom(.1, 1400, .08); }
  else if (kind === 'throw') { tone(500, 220, .18, .06, 'triangle'); boom(.08, 1800, .08); }
  else if (kind === 'rope') { boom(.12, 900, .14); tone(160, 120, .1, .05, 'triangle'); }
  else if (kind === 'pull') { tone(140, 100, .14, .08, 'triangle'); boom(.08, 600, .12); }
  else if (kind === 'burn') { boom(.35, 700, .35); setTimeout(() => boom(.25, 1400, .2), 120); tone(140, 90, .3, .06, 'sawtooth'); }   // fire catching
  else if (kind === 'pot') { [1170, 1640, 2210].forEach(f => tone(f, f * .98, .12, .05, 'square')); boom(.04, 4000, .2); }
  else if (kind === 'drum') { boom(.18, 160, .5); tone(120, 70, .16, .18, 'sine'); setTimeout(() => boom(.08, 900, .2), 90); }   // a barril de bomba
  else if (kind === 'chant') { tone(330, 392, .14, .06, 'square'); setTimeout(() => tone(392, 330, .14, .05, 'square'), 150); }
  else if (kind === 'splash') splash();
}
// photographs: S.photoTargets [{ id, x, z, label, range, when: [objective ids] }]; stages may move them each frame
function inFrame() {
  const o = curObj(), oid = o && o.id, fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  let best = null, bd = 1e9;
  for (const p of S.photoTargets || []) {
    if (p.taken || (p.when && !p.when.includes(oid))) continue;
    const dx = p.x - player.x, dz = p.z - player.z, d = Math.hypot(dx, dz);
    if (d > (p.range || 10) || d < .4) continue;
    if ((dx * fx + dz * fz) / d < Math.cos((p.aim || 9) * Math.PI / 180)) continue;
    if (!p.air && !los(player.x, player.z, p.x, p.z)) continue;
    if (d < bd) { best = p; bd = d; }
  }
  return best;
}
function act() {
  const A = S.action, o = curObj(); player.cd = (typeof A.cooldown === 'function' ? A.cooldown(api) : A.cooldown) || .25; kick = 1;
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  // a stage can define its own presses (a whistle, a candle); returning true means it handled this one
  if (S.onAction && S.onAction(api, o)) return;
  if (A.photo && o && o.type === 'photo') {
    tone(1800, 1200, .03, .06, 'square'); boom(.05, 3000, .1);
    const f = $('flash'); f.style.transition = 'none'; f.style.background = '#fff'; f.style.opacity = .55;
    setTimeout(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; setTimeout(() => { f.style.background = ''; }, 400); }, 40);
    const p = inFrame();
    if (p) { p.taken = true; photos++; toast(t(p.label)); tone(880, 1320, .12, .08, 'triangle'); if (S.onPhoto) S.onPhoto(p, api); }
    return;
  }
  // cast a net straight ahead: it fouls the propeller of the first craft it comes down on
  if (A.net && o && A.net.when.includes(o.type)) {
    actSound('throw');
    const tx = world.tex[A.net.tex], sp = makeSprite(tx, .7, .5, player.x + fx * .6, player.z + fz * .6, .9);
    flying.push({ s: sp, net: true, x0: player.x + fx * .6, z0: player.z + fz * .6, fx, fz, range: A.net.range || 5, t: 0, T: .7 });
    return;
  }
  // throw what you carry at the nearest open spot ahead
  if (A.throw && carry > 0 && o && (o.type === 'place' || o.allowPlace)) {
    let best = null, bd = A.throwRange || 4.5;
    for (const p of spots) { if (p.placed || p.pending) continue; const dx = p.x - player.x, dz = p.z - player.z, d = Math.hypot(dx, dz); if (d < bd && (d < .9 || (dx * fx + dz * fz) / d > .55)) { best = p; bd = d; } }
    if (best) { actSound('throw'); throwTo(best); }
    else if (A.tooFar) toast(t(A.tooFar));
    return;
  }
  // free a neighbor who is stuck
  const r = rescuees.find(q => q.state === 'stuck' && Math.hypot(q.x - player.x, q.z - player.z) < 1.8);
  if (r) { actSound(A.freeSound || 'pull'); r.fp = Math.min(1, (r.fp || 0) + 1 / r.free); freeP = r.fp; if (r.fp >= 1) joinRescue(r); return; }
  // sweep
  if (o && o.type === 'sweep') {
    const helpers = rescuees.filter(q => q.state === 'following').length;
    const p = piles.find(q => !q.done && Math.hypot(q.x - player.x, q.z - player.z) < 1.4);
    actSound(A.sound || 'sweep');
    if (p && S.pileNeedsCarry && carry <= 0 && p.p === 0) { toast(t(S.needCarry || { en: 'You need something to work with.', es: 'Necesitas algo con qué trabajar.' })); return; }
    if (p && S.pileNeedsCarry && p.p === 0) { carry--; }
    if (p) { p.p = Math.min(1, p.p + (1 + helpers * .6) / (p.presses || S.pilePresses || 8)); if (p.p >= 1) { p.done = true; swept++; tone(440, 660, .2, .1, 'triangle'); if (S.onSwept) S.onSwept(p, api); } }
    return;
  }
  // a hold driven by presses
  if (o && o.type === 'hold' && o.press && Math.hypot(player.x - o.target.x, player.z - o.target.z) < o.r) {
    if (o.pressOk && !o.pressOk(api)) { if (o.onMiss) o.onMiss(api); }
    else { actSound(o.pressSound || A.sound); holdP = Math.min(1, holdP + 1 / o.press); if (o.onPress) o.onPress(holdP, api); }
    return;
  }
  actSound(A.idleSound || A.sound);
}
function throwTo(p) {
  carry--; p.pending = true;
  const tx = world.tex[S.action.throwTex] || PICK.ammo, s = makeSprite(tx, .45, .45, player.x, player.z, .9);
  flying.push({ s, p, x0: player.x, z0: player.z, t: 0, T: .5 });
}
function updateFlying(dt) {
  flying = flying.filter(f => {
    if (f.net) {
      f.t += dt; const k = Math.min(1, f.t / f.T), x = f.x0 + f.fx * f.range * k, z = f.z0 + f.fz * f.range * k;
      f.s.position.set(x, .2 + Math.sin(k * Math.PI) * 1.1, z); f.s.scale.set(.7 + k * .6, .5 + k * .3, 1);
      if (k > .35) for (const v of vessels) if (v.state === 'going' && !v.cfg.noCatch && Math.hypot(v.x - x, v.z - z) < (S.action.net.hit || 1.0)) {
        v.state = 'stuck'; stopped++; kills++; boom(.5, 300, .3); tone(90, 50, .5, .15, 'sawtooth');
        if (S.onStuck) S.onStuck(v, null, api); scene.remove(f.s); return false;
      }
      if (k >= 1) { splash(); scene.remove(f.s); if (S.onNetLand) S.onNetLand(x, z, api); return false; }   // the net lands in the water
      return true;
    }
    f.t += dt; const k = Math.min(1, f.t / f.T);
    f.s.position.set(f.x0 + (f.p.x - f.x0) * k, .25 + Math.sin(k * Math.PI) * 1.0 + (1 - k) * .6, f.z0 + (f.p.z - f.z0) * k);
    if (k < 1) return true;
    scene.remove(f.s); f.p.pending = false; f.p.placed = true; placed++;
    if (S.action.landSound === 'splash') splash(); else boom(.2, 500, .25);
    if (S.onPlace) S.onPlace(f.p, api);
    return false;
  });
}
// the first time a step needs the action button, say so
function hintAction(o) {
  if (!S.action || !o) return;
  if (o.press || o.type === 'sweep' || (o.type === 'place' && S.action.throw)) setTimeout(() => toast(ui(isTouch ? 'pressHintTouch' : 'pressHint', { x: actLabel() })), 1800);
}
function joinRescue(r) { r.state = 'following'; freeP = 0; openDialog({ id: 'rescue-' + r.id, name: r.name, lines: [r.joinLine], tex: r.tex }); }

/* ================= piles: stand at one to sweep it up; followers help ================= */
// stages give piles: [{ id, x, z }], pileTime (seconds alone), and onSwept(pile, api). Objective type 'sweep'.
function updatePiles(dt) {
  const o = curObj(); pileP = 0;
  if (!o || o.type !== 'sweep') return;
  const helpers = rescuees.filter(r => r.state === 'following').length;
  for (const p of piles) {
    if (p.done || Math.hypot(p.x - player.x, p.z - player.z) > 1.4) continue;
    if (S.action) { pileP = Math.max(p.p, .02); break; }
    p.p += dt * (1 + helpers * .6) / (S.pileTime || 4); pileP = p.p;
    if (p.p >= 1) { p.done = true; swept++; pileP = 0; tone(440, 660, .2, .1, 'triangle'); if (S.onSwept) S.onSwept(p, api); }
    break;
  }
}

/* ================= vessels: craft that travel a lane and can be stopped ================= */
// api.launch({ path: [[x, z], ...], speed, build: api => [mesh, ...] }) sends one along its lane.
// A craft that passes within catchRadius of a placed spot is stopped for good (the spot is used up);
// one that comes near the player waits while blocked; one that reaches the end of its lane has landed.
function launchVessel(cfg) {
  const [x, z] = cfg.path[0], meshes = cfg.build(api);
  const v = { x, z, pi: 1, path: cfg.path, speed: cfg.speed || 1.2, state: 'going', cfg, blockT: 0, parts: meshes.map(m => ({ m, ox: m.position.x - x, oy: m.position.y, oz: m.position.z - z })), t: 0 };
  vessels.push(v); return v;
}
function updateVessels(dt) {
  for (const v of vessels) {
    v.t += dt;
    if (v.state === 'stuck') { v.parts.forEach(p => { p.m.position.y = p.oy + Math.sin(v.t * 2.2) * .03; p.m.rotation.z = Math.sin(v.t * 1.3) * .04; }); continue; }
    if (v.state !== 'going' && v.state !== 'returning') continue;
    const [tx, tz] = v.path[v.pi], dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz);
    const blocked = v.state === 'going' && Math.hypot(player.x - v.x, player.z - v.z) < (S.blockRadius || 1.6);
    if (blocked) {
      v.blockT += dt;
      if (v.cfg.turnBackAfter && v.blockT > v.cfg.turnBackAfter) { v.state = 'returning'; v.path = [[v.x, v.z], ...v.cfg.path.slice(0, v.pi).reverse()]; v.pi = 1; if (v.cfg.onTurnBack) v.cfg.onTurnBack(v, api); }
    } else {
      const sp = v.speed * (v.state === 'returning' ? 1.4 : 1), st = Math.min(d, sp * dt); v.x += dx / (d || 1) * st; v.z += dz / (d || 1) * st;
      if (d < .05) { v.pi++; if (v.pi >= v.path.length) {
        if (v.state === 'returning') { v.state = 'gone'; v.parts.forEach(p => scene.remove(p.m)); continue; }
        if (v.cfg.onArrive) { v.cfg.onArrive(v, api); v.state = 'returning'; v.path = [...v.cfg.path].reverse(); v.pi = 1; }
        else { v.state = 'landed'; landed++; if (S.onLanded) S.onLanded(v, api); }
      } }
    }
    if (!v.cfg.noCatch) for (const p of spots) if (p.placed && !p.used && Math.hypot(p.x - v.x, p.z - v.z) < (S.catchRadius || .7)) {
      p.used = true; v.state = 'stuck'; stopped++; kills++; boom(.5, 300, .3); tone(90, 50, .5, .15, 'sawtooth'); if (S.onStuck) S.onStuck(v, p, api); break;
    }
    v.parts.forEach(p => { p.m.position.x = v.x + p.ox; p.m.position.z = v.z + p.oz; p.m.position.y = p.oy + Math.sin(v.t * 2) * .02; });
  }
}

/* ================= rescue: people who follow you to safety ================= */
// Stages list rescue: { id, x, z, name, draw, joinLine }. Walk up to someone and they follow you;
// bring them within S.shelter.r of S.shelter and they are safe.
function updateRescue(dt) {
  if (!rescuees.length) return;
  const sh = S.shelter;
  rescuees.forEach((r, i) => {
    if (r.state === 'saved') return;
    const d = Math.hypot(r.x - player.x, r.z - player.z);
    if (r.state === 'waiting' && d < 1.4 && (!r.when || r.when.includes((curObj() || {}).id))) {
      if (r.free && S.action) { r.state = 'stuck'; r.fp = 0; notice(t(r.stuckMsg || { en: 'Press the action button to help.', es: 'Presiona el botón de acción para ayudar.' })); return; }
      r.state = 'following'; openDialog({ id: 'rescue-' + r.id, name: r.name, lines: [r.joinLine], tex: r.tex }); return;
    }
    if (r.state === 'following') {
      const order = rescuees.filter(q => q.state === 'following').indexOf(r), keep = 1.0 + order * .55;
      if (d > keep) {
        const sp = 3 * (((S.map.slow || {})[tileAt(r.x, r.z)]) || 1) * dt;
        move(r, (player.x - r.x) / d * sp, (player.z - r.z) / d * sp, .2);
        if (d > 6) { r.x = player.x - (player.x - r.x) / d * 2; r.z = player.z - (player.z - r.z) / d * 2; }
      }
      r.sprite.position.set(r.x, (r.h || 1.05) / 2, r.z);
      if (sh && Math.hypot(r.x - sh.x, r.z - sh.z) < sh.r) {
        r.state = 'saved'; saved++;
        const spot = (sh.spots || [])[saved - 1];
        if (spot) { r.x = spot[0]; r.z = spot[1]; r.sprite.position.set(r.x, (r.h || 1.05) / 2, r.z); }
        toast(S.safeText ? t(S.safeText) : ui('safeN', { n: saved, m: rescuees.length })); tone(660, 990, .2, .1);
      }
    }
  });
}

/* ================= update ================= */
const curObj = () => S.objectives[objIndex];
function advanceObjective() {
  const o = curObj();
  if (o.onDone) o.onDone(api);
  if (o.done) notice(t(o.done));
  tone(520, 780, .3, .1);
  objIndex++; holdP = 0; holdStarted = false;
  if (objIndex >= S.objectives.length) { end('won'); return; }
  const nx = curObj(); if (nx.onBegin) nx.onBegin(api);
  hintAction(nx);
}
function update(dt) {
  elapsed += dt;
  let f = 0, s = 0, turn = 0;
  if (keys.KeyW || keys.ArrowUp) f += 1; if (keys.KeyS || keys.ArrowDown) f -= 1;
  if (keys.KeyA) s -= 1; if (keys.KeyD) s += 1;
  if (keys.ArrowLeft) turn += 1; if (keys.ArrowRight) turn -= 1;
  f += joy.f; s += joy.s;
  player.yaw += turn * 2.4 * dt;
  const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  const slow = ((S.map.slow || {})[tileAt(player.x, player.z)]) || 1;
  const spd = (S.moveSpeed || 3.2) * slow;
  move(player, (fx * f + rx * s) * spd * dt, (fz * f + rz * s) * spd * dt, S.boat ? .45 : .25);
  moving = len > .1; if (moving) bobT += dt * 9;
  // stages list tiles that splash underfoot in map.splash (for example 'w' for floodwater)
  if (moving && S.map.splash && S.map.splash.includes(tileAt(player.x, player.z))) { stepT -= dt; if (stepT <= 0) { stepT = .5 / Math.max(.4, len); splash(); } }
  else stepT = 0;

  player.cd -= dt; kick = Math.max(0, kick - dt * 5); flashT -= dt;
  if (!firing) pressLatch = false;
  if (firing && !S.noWeapon) {
    const o = curObj();
    if (pressHere(o)) { if (!pressLatch) { pressLatch = true; if (o.pressOk && !o.pressOk(api)) { if (o.onMiss) o.onMiss(api); } else { actSound(o.pressSound || 'burn'); holdP = Math.min(1, holdP + 1 / o.press); if (o.onPress) o.onPress(holdP, api); } } }
    else shoot();
  }
  else if (S.action && (firing || actQueued) && player.cd <= 0) { act(); actQueued = false; }
  if (flying.length) updateFlying(dt);
  { const o = curObj(), R0 = world.ring, B0 = world.beam;
    // a "stand here" step always shows its circle; any other step can ask for one (ring: true), and it follows the compass:
    // the pickup while your hands are empty, the drop-off once you carry something
    const ringOn = R0 && o && ((o.type === 'hold' && o.target) || (o.ring && !(o.ring === 'empty' && carry > 0)));   // ring: 'empty' shows only when there's something to pick up
    if (ringOn) {
      const tg = o.type === 'hold' ? o.target : navTarget(o), rr = o.type === 'hold' ? o.r : (o.ringR || (carry > 0 ? S.placeRadius : S.loadRadius) || 1.4);
      const inside = Math.hypot(player.x - tg.x, player.z - tg.z) < rr, d = rr * 2 + .3;
      R0.visible = true; R0.position.set(tg.x, .04, tg.z); R0.scale.set(d, d, 1);
      if (R0.material.color && R0.material.color.setHex) R0.material.color.setHex(inside ? 0x5ae06a : 0xffd84a); R0.material.opacity = inside ? .9 : .65 + .3 * Math.sin(performance.now() / 260);
      B0.visible = !inside; B0.position.set(tg.x, 2.25, tg.z); B0.material.opacity = .65 + .35 * Math.sin(performance.now() / 420);
    } else if (R0) { R0.visible = false; B0.visible = false; }
  }

  for (const e of enemies) {
    if (e.dead) continue;
    if ((S.enemyTypes[e.type] || {}).watch) { watch(e, dt); if (state !== 'play') return; continue; }
    if ((S.enemyTypes[e.type] || {}).cover) {
      e.hurtT -= dt; e.shootT -= dt; e.alert = true;
      if (e.coverT == null) { e.ducked = true; e.coverT = .8 + Math.random() * 1.6; }
      e.coverT -= dt;
      if (e.coverT <= 0) { e.ducked = !e.ducked; e.coverT = e.ducked ? 1.5 + Math.random() : 1.3 + Math.random() * .7; if (!e.ducked) e.cd = .35 + Math.random() * .35; }
      const d = Math.hypot(player.x - e.x, player.z - e.z), see = !e.ducked && d < 16 && los(e.x, e.z, player.x, player.z);
      e.cd -= dt;
      if (see && e.cd <= 0) {
        e.cd = 1.1 + Math.random() * .9; e.shootT = .15;
        boom(.22, 1100, clamp(.4 - d * .02, .08, .35));
        if (Math.random() < clamp(.6 - d * .04, .15, .55)) hurtPlayer(4 + (Math.random() * 6 | 0));
        if (state !== 'play') return;
      }
      const fr = e.hurtT > 0 ? 'hurt' : e.shootT > 0 ? 'shoot' : 'idle';
      if (fr !== e.frame) { e.frame = fr; e.sprite.material.map = SPR[e.type][fr]; }
      e.sprite.position.set(e.x, e.ducked ? .08 : .525, e.z);   // ducked: only the top of the head shows over the cover
      continue;
    }
    e.hurtT -= dt; e.shootT -= dt;
    const dx = player.x - e.x, dz = player.z - e.z, d = Math.hypot(dx, dz);
    const see = d < 14 && los(e.x, e.z, player.x, player.z);
    if (see && d < 9 && !e.alert) { e.alert = true; e.cd = .8 + Math.random() * .8; }
    if (e.alert) {
      if (see) { e.lx = player.x; e.lz = player.z; }
      const tx = e.lx - e.x, tz = e.lz - e.z, td = Math.hypot(tx, tz);
      if ((!see || d > 3) && td > .3) move(e, tx / td * 1.15 * dt, tz / td * 1.15 * dt, .22);
      e.cd -= dt;
      if (see && d < 10 && e.cd <= 0) {
        e.cd = 1.4 + Math.random() * 1.3; e.shootT = .15;
        boom(.22, 1100, clamp(.4 - d * .025, .08, .35));
        if (Math.random() < clamp(.72 - d * .055, .15, .7)) hurtPlayer(5 + (Math.random() * 7 | 0));
        if (state !== 'play') return;
      }
    }
    const fr = e.hurtT > 0 ? 'hurt' : e.shootT > 0 ? 'shoot' : 'idle';
    if (fr !== e.frame) { e.frame = fr; e.sprite.material.map = SPR[e.type][fr]; }
    e.sprite.position.set(e.x, .525, e.z);
  }

  for (const p of pickups) {
    if (p.taken || Math.hypot(p.x - player.x, p.z - player.z) > .55) continue;
    if (p.kind === 'health') { if (player.hp >= 100) continue; player.hp = Math.min(100, player.hp + 25); toast(ui('healthPlus')); }
    else {
      player.ammo += 12; toast('+12 ' + (t(rangedW().ammoName) || ui('ammoName')));
      // if running out put the machete in your hands, the new ammunition puts the gun back
      if (player.autoMelee && curW().melee) { const ri = weapons().findIndex(w => !w.melee); if (ri >= 0) switchWeapon(ri); }
      player.autoMelee = false;
    }
    p.taken = true; p.sprite.visible = false; tone(660, 990, .12, .1);
  }

  updateTalk();
  updateRescue(dt);
  if (vessels.length) updateVessels(dt);
  if (piles.length) updatePiles(dt);
  if (S.onTick) S.onTick(dt, api);
  if (S.stealth) {
    const any = enemies.some(e => e.seeing); if (!any) noticed = Math.max(0, noticed - dt * .12);
    // an alarm while someone sees you: a two-tone beep, faster and higher as the meter fills; silent when you're hidden
    if (any && stealthOn && noticed > .02 && state === 'play') {
      alarmT -= dt;
      if (alarmT <= 0) { alarmCount++; const f = 660 + noticed * 440; tone(f, f, .07, .07, 'square'); setTimeout(() => tone(f * 1.33, f * 1.33, .07, .06, 'square'), 90); alarmT = .6 - noticed * .42; }
    } else alarmT = 0;
  }
  for (const h of hazards) {
    const d = Math.hypot(h.x - player.x, h.z - player.z);
    if (d < h.r) {
      if (!h.warned && S.hazardMsg) { h.warned = true; notice(t(S.hazardMsg)); }
      h.acc = (h.acc || 0) + h.dps * dt;
      if (h.acc >= 5) { const dmg = Math.floor(h.acc); h.acc -= dmg; hurtPlayer(dmg); if (state !== 'play') return; }
    } else if (d > h.r + 2) h.warned = false;
  }
  if (S.timeLimit) {
    timeLeft -= dt;
    if (timeLeft <= 0) { timeLeft = 0; endReason = 'time'; end('dead'); return; }
  }
  const o = curObj(); if (!o) return;
  const dist = Math.hypot(player.x - o.target.x, player.z - o.target.z);
  if (o.type === 'photo') {
    if (photos >= o.count) advanceObjective();
  } else if (o.type === 'sweep') {
    if (swept >= o.count) advanceObjective();
  } else if (o.type === 'load') {
    if (loaded >= o.count) advanceObjective();
  } else if (o.type === 'place') {
    if (placed >= o.count) advanceObjective();
  } else if (o.type === 'stop') {
    if (o.maxLanded != null && landed > o.maxLanded) { endReason = 'landed'; end('dead'); return; }
    if (stopped >= o.count) advanceObjective();
  } else if (o.type === 'rescue') {
    if (saved >= o.count) advanceObjective();
  } else if (o.type === 'clear') {
    if (!enemies.some(e => e.tag === o.tag && !e.dead)) advanceObjective();
  } else if (o.type === 'reach') {
    if (dist < o.r) advanceObjective();
  } else if (o.type === 'hold') {
    const on = dist < o.r;
    if (on && !holdStarted) { holdStarted = true; if (o.onStart) o.onStart(api); if (o.startMsg) notice(t(o.startMsg)); }
    if (o.press) { if (!on) holdP = Math.max(0, holdP - dt * .05); }   // a press step fills only with presses
    else holdP = on ? Math.min(1, holdP + dt / o.seconds) : Math.max(0, holdP - dt / (o.seconds * 3));
    if (o.onProgress) o.onProgress(holdP, api);
    $('flagbar').style.display = on ? 'block' : 'none';
    $('flagfill').style.width = (holdP * 100) + '%';
    if (holdP >= 1) { $('flagbar').style.display = 'none'; advanceObjective(); }
  }
}

/* ================= HUD ================= */
let gctx;
function drawGun() {
  gctx.clearRect(0, 0, 96, 72);
  const bx = moving ? Math.sin(bobT) * 3 : 0, by = moving ? Math.abs(Math.cos(bobT)) * 3 : 0;
  if (S.drawWeapon) { S.drawWeapon(gctx, { kick, flash: flashT > 0, bx, by, weapon: curW().id }); return; }
  const ox = 54 + bx | 0, oy = 74 - (kick * 8 | 0) + by | 0;
  const R = (c, x, y, w, h) => { gctx.fillStyle = c; gctx.fillRect(x, y, w, h); };
  if (flashT > 0) { R('#ffe27a', ox - 9, oy - 72, 18, 12); R('#fff6c8', ox - 4, oy - 70, 8, 8); }
  R('#2f3237', ox - 3, oy - 60, 6, 24); R('#5b6068', ox - 2, oy - 60, 2, 24); R('#1d1f22', ox - 1, oy - 63, 2, 3);
  R('#3e4248', ox - 8, oy - 40, 16, 13); R('#2a2d31', ox - 8, oy - 35, 16, 1); R('#2a2d31', ox - 3, oy - 40, 1, 13); R('#2a2d31', ox + 3, oy - 40, 1, 13);
  R('#33363b', ox - 6, oy - 28, 12, 8);
  R('#6b4226', ox - 5, oy - 20, 10, 14);
  R('#a8704a', ox - 12, oy - 22, 24, 24); R('#8c5a39', ox - 12, oy - 14, 24, 1); R('#8c5a39', ox - 12, oy - 8, 24, 1);
  R('#a8704a', ox - 14, oy - 30, 6, 12); R('#c48a5e', ox - 13, oy - 30, 2, 10);
}
// The compass points to the nearest thing the current task still needs, not just one fixed spot:
// the nearest load when your hands are empty, the nearest drop-off when they are full, the nearest
// unfinished pile, the nearest person still to reach, the nearest enemy left in the group, the nearest photo.
function navTarget(o) {
  const P = player, near = list => { let b = null, bd = 1e9; for (const q of list) { const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; b = q; } } return b; };
  const oid = o.id, loadsOpen = () => (S.loadSpots || []).filter(q => loadLeft.get(q) > 0 && (!q.when || q.when.includes(oid)));
  let t = null;
  if (o.type === 'place') t = carry > 0 ? near(spots.filter(q => !q.placed)) : near(loadsOpen());
  else if (o.type === 'load') t = near(loadsOpen());
  else if (o.type === 'sweep') t = (S.pileNeedsCarry && carry <= 0) ? near(loadsOpen()) : near(piles.filter(q => !q.done));
  else if (o.type === 'clear') {
    // a fight stays pointed at its own place until you get there; then at whoever is left there; only then at stragglers
    const left = enemies.filter(e => e.tag === o.tag && !e.dead), T0 = o.target;
    if (Math.hypot(P.x - T0.x, P.z - T0.z) > 5) t = T0;
    else t = near(left.filter(e => Math.hypot(e.x - T0.x, e.z - T0.z) < 9)) || near(left);
  }
  else if (o.type === 'photo') t = near((S.photoTargets || []).filter(q => !q.taken && (!q.when || q.when.includes(oid))));
  else if (o.type === 'rescue') { const following = rescuees.some(r => r.state === 'following'); t = following && S.shelter ? S.shelter : near(rescuees.filter(r => (r.state === 'waiting' || r.state === 'stuck') && (!r.when || r.when.includes(oid)))); }
  return t || o.target;
}

function hud() {
  $('hp').textContent = player.hp;
  if (S.hudRight) { const hr = S.hudRight({ saved, total: rescuees.length, carry, placed, stopped, landed, swept, loaded, photos, helpers: rescuees.filter(r => r.state === 'following').length }); $('ammoLabel').textContent = t(hr.label); $('ammo').textContent = hr.value; }
  else $('ammo').textContent = curW().melee ? '–' : player.ammo;
  if (S.action && rescuees.length) { const r = rescuees.find(q => q.state === 'stuck' && Math.hypot(q.x - player.x, q.z - player.z) < 1.8); const o = curObj(); if (r) { $('flagbar').style.display = 'block'; $('flagfill').style.width = ((r.fp || 0) * 100) + '%'; } else if (!o || o.type !== 'hold') $('flagbar').style.display = 'none'; }
  if (S.action && $('fire').textContent !== actLabel()) $('fire').textContent = actLabel();
  if (!S.action) { const o = curObj(), lbl = pressHere(o) ? t(o.pressLabel || { en: 'Set fire', es: 'Prende fuego' }) : ui('fire'); if ($('fire').textContent !== lbl) { $('fire').textContent = lbl; $('fire').classList.toggle('act', pressHere(o)); } }
  if (S.action && S.action.photo) { const o = curObj(), on = o && o.type === 'photo'; $('cross').hidden = !on; $('cross').classList.toggle('lock', !!(on && inFrame())); $('viewfinder').hidden = !on; }
  if (S.piles) { const o = curObj(); if (o && o.type === 'sweep') { $('flagbar').style.display = pileP > 0 ? 'block' : 'none'; $('flagfill').style.width = (pileP * 100) + '%'; } }
  // the progress bar belongs to the task using it: when the task changes, it goes away
  { const o = curObj(), stuckNear = rescuees.some(q => q.state === 'stuck' && Math.hypot(q.x - player.x, q.z - player.z) < 1.8);
    if (!o || (o.type !== 'hold' && o.type !== 'sweep' && !stuckNear)) $('flagbar').style.display = 'none'; }
  if (S.stealth) { $('detect').style.display = noticed > .01 ? 'block' : 'none'; $('detectFill').style.width = (noticed * 100) + '%'; $('detectLabel').textContent = ui('noticed'); }
  if (S.timeLimit) { const m = Math.floor(timeLeft / 60), sec = String(Math.floor(timeLeft % 60)).padStart(2, '0'); $('timer').textContent = `${ui('timeLeft')} ${m}:${sec}`; $('timer').classList.toggle('low', timeLeft < 60); }
  $('hpStat').classList.toggle('low', player.hp <= 30);
  const o = curObj(); if (!o) return;
  const ctx = { left: enemies.filter(e => e.tag === o.tag && !e.dead).length, progress: holdP, saved, total: rescuees.length, following: rescuees.filter(r => r.state === 'following').length, carry, placed, stopped, landed, swept, loaded, photos, pile: pileP, helpers: rescuees.filter(r => r.state === 'following').length };
  const sub = t(typeof o.sub === 'function' ? o.sub(ctx, lang) : o.sub);
  const how = howFor(o, true);
  $('objText').innerHTML = `${t(o.text)}<small>${sub || ''}</small>${how ? `<small class="how">▸ ${how}</small>` : ''}`;
  const tg = navTarget(o), dx = tg.x - player.x, dz = tg.z - player.z;
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  $('arrow').style.transform = `rotate(${Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz)}rad)`;
  $('dist').textContent = Math.round(Math.hypot(dx, dz) * 8) + ' m';
}

/* ================= screens ================= */
const OVERLAYS = ['title', 'chapters', 'archive', 'intro', 'still', 'screen'];
function only(id) { OVERLAYS.forEach(o => $(o).hidden = o !== id); }
function setPlayUI(on) {
  $('swapDesk').hidden = true;
  $('hud').hidden = !on; $('touch').hidden = !(on && isTouch);
  const armed = !(S && S.noWeapon);
  $('fire').hidden = !(armed || (S && S.action)); $('cross').hidden = !(armed || (S && S.action && S.action.throw));
  $('viewfinder').hidden = true;
  { const hc = $('hat'); if (on && S && S.drawHat) { hc.hidden = false; const hg = hc.getContext('2d'); hg.clearRect(0, 0, hc.width, hc.height); S.drawHat(hg); } else hc.hidden = true; }
  if (S && S.action) $('fire').textContent = actLabel(); else $('fire').textContent = ui('fire'); $('timer').hidden = !(on && S && S.timeLimit);
  if (!on) { $('pause').hidden = true; $('flagbar').style.display = 'none'; $('detect').style.display = 'none'; $('talk').hidden = true; $('dialog').hidden = true; dlg = null; nearNpc = null; closeNotice(); }
}

// opening screen art: sunset over the island, a palm, and a garita
function drawTitleArt() {
  // sized so the shorter side is 108 pixels; works in landscape and portrait without cropping
  const c = $('titleArt'), asp = innerWidth / innerHeight;
  const W2 = asp >= 1 ? Math.round(108 * asp) : 108, H2 = asp >= 1 ? 108 : Math.round(108 / asp);
  c.width = W2; c.height = H2;
  const g = c.getContext('2d'), R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  reseed(1868);
  const hz = Math.round(H2 * .54), sunX = W2 * .56, band = hz / 7;
  ['#2a2350', '#3d2a5e', '#5c3466', '#8a3d63', '#b84a5e', '#e0704e', '#f2a65a'].forEach((col, i) => R(col, 0, i * band, W2, band + 1));
  g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(sunX, hz - 6, 18, 0, 7); g.fill();
  [[hz - 16, 1], [hz - 12, 2], [hz - 8, 2], [hz - 4, 3]].forEach(([y, h]) => R('#e0704e', sunX - 20, y, 40, h));
  const peak = W2 * .78;
  for (let x = 0; x < W2; x++) {
    const t = x / W2 * Math.PI * 2;
    let h = 6 + 3 * Math.sin(t * 2 + 1) + 2 * Math.sin(t * 5.3) + 1.2 * Math.sin(t * 11);
    h += 9 * Math.exp(-(((x - peak) / 10) ** 2));
    R('#2a3b2c', x, hz - 2 - h, 1, 60); R('#16241a', x, hz - h * .5, 1, 60);
  }
  const sea = ['#1f2f4d', '#22365a', '#1b2943', '#2b4168', '#1f2f4d', '#17223a'], sb = (H2 - hz) / sea.length;
  sea.forEach((col, i) => R(col, 0, hz + i * sb, W2, sb + 1));
  for (let y = hz + 2; y < H2; y += 3) { const w = Math.max(4, 26 - (y - hz) * .3); R(y % 2 ? '#f2a65a' : '#e0704e', sunX - w / 2 + (rnd() - .5) * 6, y, w, 1); }
  for (let i = 0; i < W2 * H2 / 400; i++) R('#3d5a8a', rnd() * W2, hz + 4 + rnd() * (H2 - hz), 3 + rnd() * 5, 1);
  const ink = '#0d1526';
  // palm, bottom left
  const px = Math.max(10, W2 * .08), top = H2 - 66;
  for (let i = 0; i < 70; i++) { const t = i / 70; R(ink, px + t * 16 + Math.sin(t * 3) * 3, H2 - t * 66, 3, 2); }
  [[-1, -.2], [-1, .35], [1, -.25], [1, .3], [-.3, .9], [.4, .95], [0, -.6]].forEach(([dx, dy]) => {
    for (let i = 0; i < 18; i++) { const t = i / 18; R(ink, px + 17 + dx * i * 1.3, top + dy * i + t * t * 8, 2, 1 + (t < .5 ? 1 : 0)); }
  });
  // garita on the city wall, bottom right
  const gx = W2 - 34, wy = H2 - 20;
  R(ink, gx - 18, wy, 60, 20); for (let x = gx - 18; x < W2; x += 6) R(ink, x, wy - 3, 4, 3);
  R(ink, gx, wy - 24, 14, 24); g.fillStyle = ink; g.beginPath(); g.arc(gx + 7, wy - 24, 8, Math.PI, 0); g.fill();
  R(ink, gx + 6, wy - 36, 2, 5); R(ink, gx - 2, wy - 2, 18, 3); R('#e0704e', gx + 6, wy - 18, 2, 6);
}
function showTitle() {
  state = 'title'; setPlayUI(false); only('title'); refreshScreen = showTitle;
  if (!$('logo').firstChild) {
    $('logo').appendChild(pixelText('RETROLUCIÓN', '#f3e7c9', '#c8372d'));
    const sub = pixelText('BORIKÉN LIBRE', '#3d9ad6', '#0d1526'); sub.classList.add('sub'); $('logo').appendChild(sub);
  }
  drawTitleArt();
  $('playBtn').textContent = ui('newGame');
  const saved = savedChapter();
  $('loadBtn').hidden = !saved; if (saved) $('loadBtn').textContent = `${ui('loadGame')}: ${t(saved.title)}`;
  if (Music.cur) playMusic(S0.titleMusic);
}

// chapter map
const PR = [[-67.16, 18.5], [-66.9, 18.49], [-66.6, 18.49], [-66.3, 18.48], [-66.05, 18.465], [-65.85, 18.41], [-65.62, 18.38], [-65.6, 18.23],
  [-65.75, 18.12], [-65.9, 18.0], [-66.2, 17.95], [-66.45, 17.97], [-66.62, 17.98], [-66.9, 17.95], [-67.2, 17.93], [-67.19, 18.1], [-67.15, 18.2], [-67.27, 18.36]];
const VIEQUES = [[-65.58, 18.15], [-65.3, 18.15], [-65.27, 18.1], [-65.58, 18.08]];
const CULEBRA = [[-65.34, 18.34], [-65.25, 18.33], [-65.25, 18.29], [-65.34, 18.3]];
const MAP = { w: 256, h: 130, lon0: -67.4, lon1: -65.15, lat0: 17.86, lat1: 18.95 };
// inset for chapters off the island (New York, Washington): a stretch of the U.S. East Coast, top left
const INSET = { x: 4, y: 4, w: 112, h: 42 };
const MAINLAND = [[0, 0], [70, 0], [66, 7], [60, 10], [54, 15], [50, 21], [45, 25], [40, 30], [37, 36], [33, 42], [0, 42]];
const mapXY = (lon, lat) => [(lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * MAP.w, (MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * MAP.h];
function inPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function drawMap() {
  const g = $('map').getContext('2d'), polys = [PR, VIEQUES, CULEBRA].map(p => p.map(([a, b]) => mapXY(a, b)));
  const land = (x, y) => polys.some(p => inPoly(x + .5, y + .5, p));
  const main = MAINLAND.map(([a, b]) => [INSET.x + a, INSET.y + b]);
  reseed(1511);
  g.fillStyle = '#1f2f4d'; g.fillRect(0, 0, MAP.w, MAP.h);
  for (let i = 0; i < 160; i++) { g.fillStyle = '#2b4168'; g.fillRect(rnd() * MAP.w | 0, rnd() * MAP.h | 0, 2 + rnd() * 3 | 0, 1); }
  for (let y = 0; y < MAP.h; y++) for (let x = 0; x < MAP.w; x++) {
    if (!land(x, y)) continue;
    const coast = !land(x - 1, y) || !land(x + 1, y) || !land(x, y - 1) || !land(x, y + 1);
    const [lon, lat] = [MAP.lon0 + x / MAP.w * (MAP.lon1 - MAP.lon0), MAP.lat1 - y / MAP.h * (MAP.lat1 - MAP.lat0)];
    const ridge = lat > 18.1 && lat < 18.27 && lon > -67.0 && lon < -65.95;
    g.fillStyle = coast ? '#d9c9a0' : ridge ? ((x + y) % 2 ? '#3a5c40' : '#4d7352') : '#5d8a3c';
    g.fillRect(x, y, 1, 1);
  }
  g.fillStyle = '#17223a'; g.fillRect(INSET.x, INSET.y, INSET.w, INSET.h);
  for (let y = INSET.y; y < INSET.y + INSET.h; y++) for (let x = INSET.x; x < INSET.x + INSET.w; x++) {
    if (!inPoly(x + .5, y + .5, main)) continue;
    const edge = !inPoly(x + 1.5, y + .5, main) || !inPoly(x + .5, y + 1.5, main);
    g.fillStyle = edge ? '#d9c9a0' : (x + y) % 3 ? '#5d8a3c' : '#4d7352'; g.fillRect(x, y, 1, 1);
  }
  g.fillStyle = '#f3e7c9';
  g.fillRect(INSET.x - 1, INSET.y - 1, INSET.w + 2, 1); g.fillRect(INSET.x - 1, INSET.y + INSET.h, INSET.w + 2, 1);
  g.fillRect(INSET.x - 1, INSET.y - 1, 1, INSET.h + 2); g.fillRect(INSET.x + INSET.w, INSET.y - 1, 1, INSET.h + 2);
}
const chapterXY = ch => ch.inset ? [INSET.x + ch.inset[0], INSET.y + ch.inset[1]] : mapXY(ch.lon, ch.lat);
function showChapters() {
  state = 'chapters'; setPlayUI(false); only('chapters'); refreshScreen = showChapters;
  $('chapHead').innerHTML = ''; $('chapHead').appendChild(pixelText(ui('chapHead'), '#f3e7c9', '#c8372d'));
  const got = cardTotals(); $('archBtn').textContent = `${ui('archive')} (${got.n}/${got.m})`;
  drawMap();
  const pins = $('pins'), list = $('chapList'); pins.innerHTML = ''; list.innerHTML = '';
  const dl = document.createElement('span'); dl.className = 'insetLabel'; dl.textContent = ui('diaspora');
  dl.style.left = ((INSET.x + INSET.w - 2) / MAP.w * 100) + '%'; dl.style.top = ((INSET.y + INSET.h - 2) / MAP.h * 100) + '%';
  pins.appendChild(dl);
  chapters.forEach((ch, i) => {
    const st = isDone(ch) ? 'done' : isOpen(ch) ? 'open' : built(ch) ? 'locked' : 'dev';
    const def = built(ch) ? stageDef(ch.id) : null, interlude = def && def.interlude, memoria = def && def.memoria;
    const label = st === 'locked' && ch.bonus ? ui(ch.bonus === 'ending' && allCards() ? 'stEnding' : 'stCards', cardTotals()) : st === 'locked' && GATES[ch.id] ? ui(ch.id === BOSS ? 'stBoss' : 'stFinale', gateProgress(ch.id)) : ui({ done: 'stDone', open: interlude ? 'stView' : 'stOpen', locked: 'stLocked', dev: 'stDev' }[st]);
    const [x, y] = chapterXY(ch);
    const pin = document.createElement('button');
    pin.className = 'pin is-' + st + (memoria ? ' is-memoria' : ''); pin.textContent = i + 1; pin.type = 'button';
    pin.style.left = (x / MAP.w * 100) + '%'; pin.style.top = (y / MAP.h * 100) + '%';
    pin.setAttribute('aria-label', `${i + 1}. ${t(ch.title)}, ${placeYear(ch)}. ${label}`);
    const row = document.createElement('button');
    row.className = 'chap is-' + st + (memoria ? ' memoria' : ''); row.type = 'button';
    row.innerHTML = `<span class="n">${i + 1}</span><span class="t"><b>${t(ch.title)}</b><small>${placeYear(ch)}</small></span><span class="s">${label}</span>`;
    const go = () => { if (st === 'open' || st === 'done') { audio(); launch(ch.id); } };
    pin.addEventListener('click', go); row.addEventListener('click', go);
    if (st === 'locked' || st === 'dev') { row.disabled = true; pin.disabled = true; }
    pins.appendChild(pin); list.appendChild(row);
  });
  const reset = $('resetBtn'); reset.textContent = ui('reset'); reset.dataset.arm = '';
  reset.hidden = !chapters.some(isDone) && !Object.keys(Save.data.cards).length;
}

// archive of fact cards, read from every built stage
const defCache = {};
const stageDef = id => defCache[id] || (defCache[id] = stages[id](api));
function cardTotals() {
  let n = 0, m = 0;
  chapters.filter(built).forEach(ch => (stageDef(ch.id).npcs || []).forEach(p => { if (!p.card) return; m++; if (Save.data.cards[`${ch.id}:${p.id}`]) n++; }));
  return { n, m };
}
function showArchive() {
  state = 'archive'; setPlayUI(false); only('archive'); refreshScreen = showArchive; $('archive').scrollTop = 0;
  $('archHead').innerHTML = ''; $('archHead').appendChild(pixelText(ui('archHead'), '#f3e7c9', '#3d9ad6'));
  const list = $('archList'); list.innerHTML = '';
  const intro = document.createElement('p'); intro.className = 'archIntro';
  const tot = cardTotals(); intro.textContent = `${ui('archiveIntro')} ${ui('cardsCount', { n: tot.n, m: tot.m })}.`;
  list.appendChild(intro);
  chapters.forEach((ch, i) => {
    if (!built(ch)) return;
    const people = (stageDef(ch.id).npcs || []).filter(p => p.card);
    if (!people.length) return;
    const h = document.createElement('h3'); h.textContent = `${i + 1}. ${t(ch.title)}, ${placeYear(ch)}`; list.appendChild(h);
    people.forEach(p => {
      const has = Save.data.cards[`${ch.id}:${p.id}`], card = document.createElement('article');
      card.className = 'card' + (has ? '' : ' missing');
      card.innerHTML = has
        ? `<h4>${t(p.card.title)}</h4><p>${t(p.card.text)}</p><p class="src">${ui('source')}: ${t(p.card.source)}</p>`
        : `<h4>?</h4><p>${ui('cardMissing', { x: t(p.name).toLowerCase() })}</p>`;
      list.appendChild(card);
    });
  });
}

// launch a stage: build its world, then show the portrait intro
function launch(id) {
  Save.data.last = id; Save.store();
  const ch = chapterById(id);
  S = stages[id](api); S.id = id; S.chapter = ch; S.music = S.music || {};
  if (S.interlude) {
    disposeScene(); world = null; enemies = []; pickups = []; fires = []; rescuees = []; hazards = []; npcs = [];
    if (S.music.intro) playMusic(S.music.intro); showIntro(); return;
  }
  buildWorld(S); resetRun();
  $('stageLabel').innerHTML = t(S.stageLabel) || placeYear(ch);
  closeNotice();
  updateWeaponLabel();
  if (S.music.intro) playMusic(S.music.intro);
  showIntro(S.intro, showBriefing);
}

// portrait intro: any photo is "digitized" into dithered 8-bit tones
const TONES = ['#141c30', '#252f48', '#3f3f55', '#625458', '#8a6f5e', '#b0906b', '#d4b886', '#f3e7c9']
  .map(h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function ditherTo(out, lum, w, h) {
  let lo = 1, hi = 0;
  for (const v of lum) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const span = Math.max(.05, hi - lo), img = out.createImageData(w, h), n = TONES.length - 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, v = (lum[i] - lo) / span * n + (BAYER[(y % 4) * 4 + (x % 4)] / 16 - .5);
    const t = TONES[clamp(Math.round(v), 0, n)];
    img.data.set([t[0], t[1], t[2], 255], i * 4);
  }
  out.putImageData(img, 0, 0);
}
function portraitLum(img, w, h, draw) {
  const lum = new Float32Array(w * h);
  if (!img && draw) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) lum[y * w + x] = draw(x, y, w, h); return lum; }
  if (img) {
    const tmp = cv(w, h), tg = tmp.getContext('2d');
    const s = Math.max(w / img.width, h / img.height), dw = img.width * s, dh = img.height * s;
    tg.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    try {
      const d = tg.getImageData(0, 0, w, h).data;
      for (let i = 0; i < w * h; i++) lum[i] = (d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114) / 255;
      return lum;
    } catch (e) { /* an image from another site can't be read; use the placeholder */ }
  }
  const cx = w / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = .85 - y / h * .25 + x / w * .05;
    const hd = ((x - cx) / 17) ** 2 + ((y - 50) / 21) ** 2, bun = ((x - cx - 2) / 11) ** 2 + ((y - 25) / 8) ** 2;
    const hair = ((x - cx) / 19) ** 2 + ((y - 44) / 20) ** 2 < 1 && y < 46, sh = ((x - cx) / 46) ** 2 + ((y - 122) / 48) ** 2;
    if (sh < 1) v = .28 + (cx - x) / 300;
    if (Math.abs(x - cx) < 7 && y > 64 && y < 80) v = .5 + (cx - x) / 120;
    if (hd < 1) v = .58 + (cx - 4 - x) / 70 - hd * .12;
    if (hair || bun < 1) v = .12;
    lum[y * w + x] = v;
  }
  return lum;
}
function showIntro(I = S.intro, onDone = startPlay) {
  state = 'intro'; setPlayUI(false); only('intro');
  const el = $('intro'), hint = $('introHint'), out = $('portrait'), og = out.getContext('2d');
  $('introName').innerHTML = ''; $('introName').appendChild(pixelText(t(I.name), '#f3e7c9', '#c8372d'));
  const introText = () => { $('introLines').innerHTML = I.lines.map(l => `<p>${t(l)}</p>`).join('') + (I.credit ? `<p class="credit">${t(I.credit)}</p>` : ''); };
  introText(); refreshScreen = introText;
  out.setAttribute('aria-label', t(I.alt) || 'Digitized portrait');
  $('portraitPick').hidden = new URLSearchParams(location.search).get('edit') !== '1';
  hint.dataset.i18n = onDone === startPlay ? 'tapBegin' : 'tapContinue'; hint.textContent = ui(hint.dataset.i18n);
  hint.style.opacity = 0;
  out.width = 120; out.height = Math.round(120 / (I.aspect || 1));
  const w = out.width, h = out.height, full = cv(w, h), fg = full.getContext('2d');
  let img = null, done = false, ready = false, t0 = performance.now();
  const render = () => { ditherTo(fg, portraitLum(img, w, h, I.lum), w, h); if (I.paint) I.paint(fg, w, h, U); t0 = performance.now(); };   // paint: true color over the tones, e.g. a flag
  render();
  if (I.portrait) { const im = new Image(); im.onload = () => { img = im; render(); }; im.src = I.portrait; }
  const dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1400;
  const reveal = now => {
    if (done) return;
    const p = dur ? Math.min(1, (now - t0) / dur) : 1, rows = Math.floor(p * h);
    og.fillStyle = '#0d1526'; og.fillRect(0, 0, w, h);
    if (rows) og.drawImage(full, 0, 0, w, rows, 0, 0, w, rows);
    if (p < 1) { og.fillStyle = '#f3e7c9'; og.fillRect(0, rows, w, 1); }
    else if (!ready) { ready = true; hint.style.opacity = .75; }
    requestAnimationFrame(reveal);
  };
  requestAnimationFrame(reveal);
  const pick = $('portraitPick').querySelector('input');
  pick.onchange = () => { const f = pick.files[0]; if (!f) return; const im = new Image(); im.onload = () => { img = im; render(); }; im.src = URL.createObjectURL(f); };
  const go = e => {
    if ((!ready && !e.force) || done || (e.target && e.target.closest && e.target.closest('#portraitPick'))) return;
    done = true; TAP_EVENTS.forEach(ev => removeEventListener(ev, go, true)); btn.hidden = true;
    onDone();
  };
  setTimeout(() => { TAP_EVENTS.forEach(ev => addEventListener(ev, go, true)); }, 300);
  const btn = $('introGo'); btn.textContent = ui(onDone === startPlay ? 'begin' : 'cont'); btn.hidden = false;
  btn.onclick = e => { e.stopPropagation(); go({ target: null, force: true }); };
}
function showBriefing() {
  if (!S.briefing) { startPlay(); return; }
  state = 'briefing'; refreshScreen = showBriefing;
  panel((add, p) => {
    p.appendChild(pixelText(ui('mission'), '#f3e7c9', '#c8372d'));
    add('p', 'brief', t(S.briefing));
    const b = add('button', 'go', ui('begin')); b.type = 'button';
    b.addEventListener('click', e => { e.stopPropagation(); if (state === 'briefing') { stopTap(); startPlay(); } });
    add('p', 'note', ui('tapBegin'));
  });
  const stopTap = onAnyTap(() => { if (state === 'briefing') startPlay(); });
}
function startPlay() {
  if (S.interlude) { audio(); Save.complete(S.id); showStill(); return; }
  safe(audio, 'audio'); only(null); state = 'play'; safe(() => setPlayUI(true), 'controls'); refreshScreen = renderDialog; safe(renderTalkButton, 'talk button');
  safe(() => playMusic(S.music.play), 'music'); safe(updateWeaponLabel, 'weapons');
  // the first time a chapter is played, the guide opens by itself; a chapter's prologue card comes first
  const afterPrologue = () => {
    Save.data.guides = Save.data.guides || {};
    if (!Save.data.guides[S.id]) { Save.data.guides[S.id] = true; Save.store(); safe(openGuide, 'guide'); return; }
    if (canLock) { const p = $('view').requestPointerLock(); if (p && p.catch) p.catch(() => {}); }
  };
  if (S.prologue) {
    const P = S.prologue, im = P.image ? new Image() : null;
    const card = () => { const ok = im && im.naturalWidth, pw = 120, ph = ok ? Math.round(120 * im.naturalHeight / im.naturalWidth) : 80;
      showCard({ title: P.title, sub: P.sub, text: P.text, onClose: afterPrologue, size: [pw, ph],
        draw: (g, w, h) => { g.fillStyle = '#0d1526'; g.fillRect(0, 0, w, h); if (ok) g.drawImage(digitize(im, w, h), 0, 0); } }); };
    if (im) { im.onload = card; im.onerror = card; im.src = P.image; } else card();
    return;
  }
  afterPrologue();
}
function end(kind) {
  state = kind; firing = false; setPlayUI(false);
  if (document.exitPointerLock) document.exitPointerLock();
  playMusic(kind === 'won' ? S.music.win : S.music.lose);
  if (kind === 'won') { Save.complete(S.id); setTimeout(showStill, 900); }
  else setTimeout(showDefeat, 500);
}
function showStill() {
  state = 'still'; only('still');
  const V = S.victory, el = $('still'), hint = $('stillHint'), c = $('stillArt');
  V.draw(c.getContext('2d'), U);
  c.setAttribute('aria-label', V.alt || '');
  const cap = () => { $('stillCap').textContent = t(V.caption); };
  cap(); refreshScreen = cap;
  hint.style.opacity = 0;
  let done = false;
  const go = () => {
    if (done) return; done = true;
    TAP_EVENTS.forEach(ev => removeEventListener(ev, go, true));
    showHistory();
  };
  const slides = (V.slides || []).filter(sl => sl && sl.src);
  if (slides.length) {
    // after the drawn still, the photographs, one by one; a tap moves on, and after the last comes the card
    let i = -1, timer = null;
    const ctx = c.getContext('2d');
    const next = () => {
      clearTimeout(timer); i++;
      if (i >= slides.length) { TAP_EVENTS.forEach(ev => removeEventListener(ev, next, true)); go(); return; }
      const sl = slides[i], img = new Image();
      img.onload = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height); const k = Math.max(c.width / img.width, c.height / img.height), w = img.width * k, h = img.height * k; ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h); };
      img.src = sl.src; $('stillCap').textContent = sl.caption ? t(sl.caption) : '';
      timer = setTimeout(next, sl.seconds ? sl.seconds * 1000 : 5000);
    };
    setTimeout(() => { if (done) return; hint.style.opacity = .75; TAP_EVENTS.forEach(ev => addEventListener(ev, next, true)); timer = setTimeout(next, 6000); }, 1500);
    return;
  }
  setTimeout(() => { if (done) return; hint.style.opacity = .75; TAP_EVENTS.forEach(ev => addEventListener(ev, go, true)); }, 1500);
  setTimeout(go, 8000);
}
function panel(build) {
  only('screen');
  const p = $('panel'); p.innerHTML = '';
  const add = (tag, cls, html) => { const el = document.createElement(tag); if (cls) el.className = cls; el.innerHTML = html; p.appendChild(el); return el; };
  build(add, p);
  const b = p.querySelector('button'); if (b) b.focus();
}
// A slideshow on the still screen: photographs ({ src, caption }) and the victory art of chapters ({ stage }).
// A tap moves on; after the last one, onEnd.
function showSlideshow(list, onEnd) {
  state = 'still'; only('still'); refreshScreen = null;
  const c = $('stillArt'), ctx = c.getContext('2d'), hint = $('stillHint');
  let i = -1, timer = null, over = false;
  const finish = () => { if (over) return; over = true; clearTimeout(timer); TAP_EVENTS.forEach(ev => removeEventListener(ev, tapNext, true)); onEnd(); };
  const tapNext = oneTap(() => next(), 600);
  function next() {
    clearTimeout(timer); i++;
    if (i >= list.length) return finish();
    const sl = list[i];
    if (sl.src) {
      const img = new Image();
      img.onload = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height); const k = Math.max(c.width / img.width, c.height / img.height), w = img.width * k, h = img.height * k; ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h); };
      img.src = sl.src; $('stillCap').textContent = sl.caption ? t(sl.caption) : '';
    } else if (sl.stage) {
      try { const d = stageDef(sl.stage); ctx.clearRect(0, 0, c.width, c.height); d.victory.draw(ctx, U); const ch = chapters.find(q => q.id === sl.stage); $('stillCap').textContent = ch ? t(ch.title) + (ch.year ? ', ' + ch.year : '') : ''; }
      catch (e) { return next(); }
    }
    timer = setTimeout(next, (sl.seconds || 4.5) * 1000);
  }
  hint.style.opacity = .75;
  setTimeout(() => { if (over) return; TAP_EVENTS.forEach(ev => addEventListener(ev, tapNext, true)); }, 400);
  next();
}
// The closing credits: they scroll up, then stop on the black-and-white flag. A tap skips ahead; at the end a tap returns.
function showCredits(C, onEnd) {
  state = 'credits'; only(null); refreshScreen = null;
  const el = $('credits'), roll = $('creditsRoll'); roll.innerHTML = '';
  const add = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = txt; roll.appendChild(e); return e; };
  roll.appendChild(pixelText('RETROLUCIÓN', '#f3e7c9', '#c8372d'));
  const sub = pixelText('BORIKÉN LIBRE', '#e8e4d8', '#1a1a1a'); sub.classList.add('sub'); roll.appendChild(sub);
  (C.roles || []).forEach(([role, name]) => { add('div', 'crole', t(role)); add('div', 'cname', name); });
  (C.sections || []).forEach(sec => { add('div', 'chead', t(sec.title)); (sec.lines || []).forEach(l => add('div', 'cline', t(l))); });
  add('p', 'cded', t(C.dedication));
  add('p', 'ccopy', t(C.copyright));
  // the black-and-white flag: mourning and resistance
  const f = cv(150, 100), g = f.getContext('2d');
  for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#f3efe4' : '#141414'; g.fillRect(0, k * 20, 150, 20); }
  // a black triangle with a white star, over black and white stripes
  g.fillStyle = '#141414'; g.beginPath(); g.moveTo(0, 0); g.lineTo(66, 50); g.lineTo(0, 100); g.closePath(); g.fill();
  g.strokeStyle = '#f3efe4'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(66, 50); g.lineTo(0, 100); g.stroke();
  g.fillStyle = '#f3efe4'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? 6 : 14; g.lineTo(22 + Math.cos(a) * d, 50 + Math.sin(a) * d); } g.fill();
  f.className = 'cflag'; roll.appendChild(f);
  if (C.site) add('div', 'csite', C.site);   // the last line of all: the creator's website
  const hint = add('div', 'chint', ui('tapContinue'));
  el.hidden = false; roll.classList.remove('roll'); void roll.offsetWidth; roll.classList.add('roll');
  let finished = false;
  const done = () => { finished = true; roll.classList.remove('roll'); roll.classList.add('rest'); hint.style.opacity = .8; };
  roll.addEventListener('animationend', done, { once: true });
  const tap = oneTap(() => {
    if (!finished) { done(); return; }
    TAP_EVENTS.forEach(ev => removeEventListener(ev, tap, true));
    el.hidden = true; roll.classList.remove('rest'); onEnd();
  }, 700);
  setTimeout(() => { TAP_EVENTS.forEach(ev => addEventListener(ev, tap, true)); }, 800);
}
function showHistory() {
  state = 'won'; refreshScreen = showHistory;
  // next playable chapter, skipping any still in development
  const V = S.victory, after = chapters.slice(chapters.indexOf(S.chapter) + 1), nx = after.find(built) || after[0] || null;
  panel((add, p) => {
    p.appendChild(pixelText(t(V.title), '#f3e7c9', '#3d9ad6'));
    add('p', '', t(V.text));
    if (V.source) add('p', 'note', `${ui('source')}: ${t(V.source)}`);
    if (!S.interlude) add('p', 'sub', ui('stats', { t: `${Math.floor(elapsed / 60)}:${String(Math.floor(elapsed % 60)).padStart(2, '0')}`, k: kills }));
    const nxName = nx ? t(nx.title) + (nx.year ? ', ' + nx.year : '') : '';
    const ready = nx && built(nx) && isOpen(nx);
    if (nx && !ready && nx.bonus && built(nx)) add('p', 'note', ui('endingNext', cardTotals()));
    else if (nx && !ready) add('p', 'note', GATES[nx.id] && built(nx) ? ui(nx.id === BOSS ? 'bossNext' : 'finaleNext', gateProgress(nx.id)) : ui('nextDev', { x: nxName }));
    const row = add('div', 'btnrow', '');
    if (ready && !V.creditsFrom) {   // an alternate ending goes on to the credits, not to another chapter
      const b = document.createElement('button'); b.className = 'go'; b.textContent = `${ui('next')}: ${nxName}`;
      b.addEventListener('click', () => launch(nx.id)); row.appendChild(b);
    }
    // the finale: after the names, the slideshow (photographs, then every chapter's art), then the chapters
    if (V.slideshowAfter) {
      const chapterArt = chapters.filter(q => q.id !== S.id && built(q) && stageDef(q.id).victory && stageDef(q.id).victory.draw).map(q => ({ stage: q.id }));
      const from = V.creditsFrom ? stageDef(V.creditsFrom).victory : V;   // the alternate ending borrows the finale's slideshow and credits
      const list = [...(from.slides || []).filter(q => q && q.src), ...chapterArt];
      const go = () => { clearTimeout(auto); showSlideshow(list, () => from.credits ? showCredits(from.credits, showThanks) : showChapters()); };
      const b = document.createElement('button'); const offer = ready && nx.bonus && !V.creditsFrom; b.className = offer ? 'go alt' : 'go'; b.textContent = (offer ? ui('toCredits') : ui('cont')) + ' ▶'; b.addEventListener('click', go); row.appendChild(b);
      const auto = setTimeout(() => { if (state === 'won' && !offer) go(); }, 30000);
    }
    const c = document.createElement('button'); c.className = 'go alt'; c.textContent = ui('chapters');
    c.addEventListener('click', showChapters); row.appendChild(c);
  });
}
function showDefeat() {
  const D = (S.defeats || {})[endReason] || (endReason === 'time' && S.timeout ? S.timeout : endReason === 'caught' && S.caught ? S.caught : endReason === 'landed' && S.landedDefeat ? S.landedDefeat : S.defeat); refreshScreen = showDefeat;
  panel((add, p) => {
    p.appendChild(pixelText(t(D.title), '#f3e7c9', '#c8372d'));
    add('p', '', t(D.text));
    const row = add('div', 'btnrow', '');
    const a = document.createElement('button'); a.className = 'go'; a.textContent = ui('tryAgain');
    a.addEventListener('click', () => { resetRun(); updateWeaponLabel(); startPlay(); }); row.appendChild(a);
    const c = document.createElement('button'); c.className = 'go alt'; c.textContent = ui('chapters');
    c.addEventListener('click', showChapters); row.appendChild(c);
  });
}

/* ================= prelude: the opening history, before chapter 1 ================= */
let PRE = null;
function showPrelude(after) {
  if (!PRE) { after(); return; }
  Save.data.prelude = true; Save.store();
  playMusic(PRE.music || S0.titleMusic);
  showIntro(PRE.intro, () => preludePage(0, after));
}
function preludePage(i, after) {
  state = 'prelude'; refreshScreen = () => preludePage(i, after);
  panel((add, p) => {
    p.appendChild(pixelText(ui('preludeHead'), '#f3e7c9', '#c8372d'));
    add('p', '', t(PRE.pages[i]));
    add('p', 'note', `${i + 1}/${PRE.pages.length}. ${ui('tapContinue')}`);
    if (i + 1 < PRE.pages.length) {
      const k = document.createElement('button'); k.className = 'skipLink'; k.type = 'button'; k.textContent = ui('skip');
      k.addEventListener('click', () => { cancel(); after(); }); p.appendChild(k);
    }
  });
  const cancel = onAnyTap(() => { if (state === 'prelude') (i + 1 < PRE.pages.length ? preludePage(i + 1, after) : after()); });
}

/* ================= loop and boot ================= */
let S0 = { titleMusic: 'seis' };
let last = performance.now(), fireClock = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!scene) return;
  { const pz = paused(); if ($('pause').hidden === pz) $('pause').hidden = !pz; }   // paused for any reason: always show "click to play"
  if (state === 'play' && !paused()) { update(dt); hdFxTick(dt); }
  camera.position.set(player.x, EYE + (moving && state === 'play' ? Math.sin(bobT * 2) * .015 : 0), player.z);
  camera.rotation.set(0, player.yaw, 0);
  if (S && S.boat && scene) { camera.position.y = EYE + .05 + Math.sin(fireClock * 1.4) * .04; camera.rotation.z = Math.sin(fireClock * 1.1) * .025; }
  fireClock += dt;
  fires.forEach((f, i) => { f.sprite.material.map = FIRE[(Math.floor((fireClock + f.t) * 8) + i) % 2]; });
  if (hazards.length && S.hazardTex) { const fr = S.hazardTex; hazards.forEach((h, i) => { h.sprite.material.map = world.tex[fr[(Math.floor((fireClock + h.t) * 10) + i) % fr.length]]; }); }
  if (['play', 'talk', 'intro', 'won', 'dead', 'still'].includes(state)) renderer.render(scene, camera);
  if (state === 'play' || state === 'talk') { drawGun(); hud(); }
}
function boot(opts = {}) {
  Object.assign(S0, opts);
  Save.load();
  lang = Save.data.lang || ((navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en');
  HD = !!Save.data.hd;
  renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: HD }); renderer.setPixelRatio(1);
  hdLook();
  camera = new THREE.PerspectiveCamera(72, 1, .05, 300);
  addEventListener('resize', () => { resize(); if (state === 'title') drawTitleArt(); }); resize();
  gctx = $('gun').getContext('2d');
  $('hintBtn').addEventListener('click', e => { e.stopPropagation(); openGuide(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && state === 'guide') closeGuide(); });
  $('mapBtn').addEventListener('click', e => { e.stopPropagation(); openMap(); });
  $('menuBtn').addEventListener('click', e => { e.stopPropagation(); e.currentTarget.blur(); openMenu(); });
  $('menuBtn').addEventListener('touchstart', e => { e.stopPropagation(); }, { passive: true });
  $('pauseMenu').addEventListener('click', e => { e.stopPropagation(); openMenu(); });
  $('mapMenu').addEventListener('click', e => { e.stopPropagation(); openMenu(); });
  $('mResume').addEventListener('click', e => { e.stopPropagation(); closeMenu(); });
  $('mRestart').addEventListener('click', e => { e.stopPropagation(); $('menu').hidden = true; state = 'play'; resetRun(); updateWeaponLabel(); startPlay(); });
  $('mChapters').addEventListener('click', e => { e.stopPropagation(); leaveChapter(showChapters); });
  $('mTitle').addEventListener('click', e => { e.stopPropagation(); leaveChapter(showTitle); });
  ['menu', 'pauseMenu'].forEach(id => $(id).addEventListener('touchstart', e => e.stopPropagation(), { passive: true }));
  $('mapBtn').addEventListener('touchstart', e => { e.stopPropagation(); }, { passive: true });
  $('mapView').addEventListener('click', e => { e.stopPropagation(); closeMap(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && state === 'map') closeMap(); });
  $('hintBtn').addEventListener('touchstart', e => { e.stopPropagation(); }, { passive: true });
  $('miniFlag').getContext('2d').drawImage(flagCanvas(), 0, 0);
  bindInput();
  // New game: always from the beginning, the prelude and then the first chapter
  $('playBtn').addEventListener('click', () => {
    audio();
    const first = chapters.find(built);
    const go = () => { if (first) launch(first.id); else showChapters(); };
    if (PRE) showPrelude(go); else go();
  });
  // Load saved game: the chapter you were playing, or the next one if you finished it
  $('loadBtn').addEventListener('click', () => { audio(); const ch = savedChapter(); if (ch) launch(ch.id); else showChapters(); });
  $('chapBtn').addEventListener('click', () => { audio(); showChapters(); });
  $('preludeBtn').addEventListener('click', () => { audio(); showPrelude(showTitle); });
  $('chapBack').addEventListener('click', showTitle);
  $('resetBtn').addEventListener('click', e => {
    const b = e.currentTarget;
    if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = ui('resetConfirm'); return; }
    Save.reset(); showChapters();
  });
  $('archBtn').addEventListener('click', showArchive);
  $('archBack').addEventListener('click', showChapters);
  applyText();
  const first = () => { if (state === 'title' || state === 'chapters') playMusic(S0.titleMusic); TAP_EVENTS.forEach(ev => removeEventListener(ev, first, true)); };
  TAP_EVENTS.forEach(ev => addEventListener(ev, first, true));
  showTitle();
  requestAnimationFrame(frame);
}

return {
  boot, U,
  chapters: list => chapters.push(...list),
  prelude: p => { PRE = p; },
  stage: (id, factory) => { stages[id] = factory; },
  music: { song, bars, add: o => Object.assign(SONGS, o) },
  debug: { go: (x, z) => { player.x = x; player.z = z; }, get hd() { return { HD, lights: lights.length, fx: hdFx.list.length, kinds: [...new Set(hdFx.list.map(p => p.kind))], buffer: [$('view').width, $('view').height] }; }, collectAll: () => { chapters.filter(built).forEach(ch => (stageDef(ch.id).npcs || []).forEach(q => { if (q.card) Save.data.cards[`${ch.id}:${q.id}`] = true; })); Save.store(); }, finishAll: ids => { ids.forEach(i => { Save.data.done[i] = true; }); Save.store(); }, get sound() { return { state: AC && AC.state, song: Music.name, playing: !!Music.cur }; }, pauseSound: () => AC && AC.suspend(), breakSound: () => { if (AC) { AC.resume = () => Promise.resolve(); AC.suspend(); } }, get probe() { return { keyW: !!keys.KeyW, paused: paused(), canLock, state, elapsed: +elapsed.toFixed(2) }; }, get weapon() { return [curW().id, player.ammo]; }, get alarms() { return [alarmCount, !!AC]; }, next: () => advanceObjective(), get foes() { return enemies.filter(e => !e.dead).map(e => [e.type, +e.x.toFixed(1), +e.z.toFixed(1), e.hp, !!e.ducked]); }, nostealth: () => { stealthOn = false; }, downTag: tag => enemies.filter(e => e.tag === tag && !e.dead).forEach(e => { e.dead = true; e.sprite.material.map = SPR[e.type].down; kills++; }), heal: () => { player.hp = 100; }, yaw: a => { player.yaw = a; }, get pos() { return [player.x, player.z, objIndex, noticed]; }, get piles() { return [piles.length, swept, pileP, (curObj() || {}).type, piles.map(p => p.p)]; }, get cam() { const f = inFrame(); return [photos, (curObj() || {}).id, f && f.id, (S.photoTargets || []).map(p => p.id + (p.taken ? "*" : "")), (S.photoTargets || []).filter(p => p.air).map(p => [p.x, p.z])]; }, get fleet() { return { stopped, landed, placed, carry, vessels: vessels.map(v => v.state + (v.cfg.noCatch ? '*' : '')).join(','), spots: spots.map(p => (p.placed ? 'P' : '-') + (p.used ? 'u' : '')).join(' ') }; }, win: () => state === 'play' && end('won'), lose: () => state === 'play' && end('dead'), get state() { return state; } }
};
})();
