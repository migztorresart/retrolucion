/* Retrolución: the service worker. It saves the whole game on the device after the first visit, so it plays offline.
   Written by pack.py, which fills in the version and the list of files; edit the template (sw.template.js), not sw.js.
   - The page (index.html): from the internet when online, so new uploads show up; the saved copy when offline.
   - Everything else: the saved copy first (each file's address carries the version, so a new upload is a new file).
   - A new version replaces the old saved copy. */
const VERSION = '__VERSION__';
const CACHE = 'retrolucion-' + VERSION;
const FILES = __FILES__;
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
