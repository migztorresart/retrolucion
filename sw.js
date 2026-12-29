/* Retrolución: the service worker. It saves the whole game on the device after the first visit, so it plays offline.
   Written by pack.py, which fills in the version and the list of files; edit the template (sw.template.js), not sw.js.
   - The page (index.html): from the internet when online, so new uploads show up; the saved copy when offline.
   - Everything else: the saved copy first (each file's address carries the version, so a new upload is a new file).
   - A new version replaces the old saved copy. */
const VERSION = '202612271906';
const CACHE = 'retrolucion-' + VERSION;
const FILES = [
 "./",
 "index.html",
 "manifest.json",
 "engine/engine.js?v=202612271906",
 "engine/songs.js?v=202612271906",
 "stages/chapters.js?v=202612271906",
 "stages/prelude-portrait.js?v=202612271906",
 "stages/prelude.js?v=202612271906",
 "stages/saved/betances-intro.js?v=202612271906",
 "stages/1511-taino/music.js?v=202612271906",
 "stages/1511-taino/portrait.js?v=202612271906",
 "stages/1511-taino/stage.js?v=202612271906",
 "stages/1950-jayuya/portrait.js?v=202612271906",
 "stages/1950-jayuya/stage.js?v=202612271906",
 "stages/1954-washington/portrait.js?v=202612271906",
 "stages/1954-washington/stage.js?v=202612271906",
 "stages/1977-liberty/music.js?v=202612271906",
 "stages/2026-barrio-obrero/music.js?v=202612271906",
 "stages/2026-barrio-obrero/stage.js?v=202612271906",
 "stages/2023-adjuntas/music.js?v=202612271906",
 "stages/2023-adjuntas/portrait.js?v=202612271906",
 "stages/2023-adjuntas/stage.js?v=202612271906",
 "stages/2026-esencia/music.js?v=202612271906",
 "stages/2026-esencia/stage.js?v=202612271906",
 "stages/2026-finca/music.js?v=202612271906",
 "stages/2026-finca/stage.js?v=202612271906",
 "stages/1821-bayamon/music.js?v=202612271906",
 "stages/1821-bayamon/stage.js?v=202612271906",
 "stages/1897-yauco/music.js?v=202612271906",
 "stages/1897-yauco/stage.js?v=202612271906",
 "stages/1999-vieques/music.js?v=202612271906",
 "stages/1999-vieques/stage.js?v=202612271906",
 "stages/2019-verano/music.js?v=202612271906",
 "stages/2019-verano/stage.js?v=202612271906",
 "stages/1934-huelga/stage.js?v=202612271906",
 "stages/2026-loiza/stage.js?v=202612271906",
 "stages/fantasma/stage.js?v=202612271906",
 "stages/libre/stage.js?v=202612271906",
 "stages/bonus-amanecer/stage.js?v=202612271906",
 "stages/bonus-areyto/stage.js?v=202612271906",
 "stages/1868-lares/music.js?v=202612271906",
 "stages/1868-lares/mariana-portrait.js?v=202612271906",
 "stages/1868-lares/stage.js?v=202612271906",
 "stages/1950-utuado/music.js?v=202612271906",
 "stages/1950-utuado/stage.js?v=202612271906",
 "stages/1950-sanjuan/stage.js?v=202612271906",
 "stages/1970-lincoln/music.js?v=202612271906",
 "stages/1970-lincoln/stage.js?v=202612271906",
 "stages/1969-young-lords/music.js?v=202612271906",
 "stages/1969-young-lords/stage.js?v=202612271906",
 "stages/1979-vieques/music.js?v=202612271906",
 "stages/1979-vieques/stage.js?v=202612271906",
 "stages/1977-liberty/portrait.js?v=202612271906",
 "stages/1977-liberty/stage.js?v=202612271906",
 "stages/memoria/albizu-portrait.js?v=202612271906",
 "stages/memoria/maravilla-portrait.js?v=202612271906",
 "stages/memoria/memoria.js?v=202612271906",
 "stages/2017-maria/music.js?v=202612271906",
 "stages/2017-maria/portrait.js?v=202612271906",
 "stages/2017-maria/stage.js?v=202612271906",
 "icons/apple-touch-icon.png",
 "icons/favicon-32.png",
 "icons/favicon.ico",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/support-button.png"
];
const THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(FILES);
    try { const r = await fetch(THREE, { mode: 'cors' }); if (r.ok) await c.put(THREE, r); } catch (err) { }   // the 3D library, from its server
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('retrolucion-') && k !== CACHE) await caches.delete(k);   // the old version's copy
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isPage = req.mode === 'navigate' || (url.origin === location.origin && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')));
  if (isPage) {
    e.respondWith((async () => {
      try { const r = await fetch(req); const c = await caches.open(CACHE); c.put('index.html', r.clone()); return r; }
      catch (err) { return (await caches.match('index.html')) || (await caches.match('./')) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreVary: true }); if (hit) return hit;
    try { const r = await fetch(req); if (r.ok && (url.origin === location.origin || req.url === THREE)) { const c = await caches.open(CACHE); c.put(req, r.clone()); } return r; }
    catch (err) { return Response.error(); }
  })());
});
