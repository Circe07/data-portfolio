// Service worker: primero la red y, si no hay conexión, la última copia guardada.
// Así la web se actualiza sola cuando hay internet y sigue abriéndose sin él.
const CACHE = 'ruta-analista-v4';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    // cache:'no-cache' pide siempre al servidor si hay versión nueva (si no, el navegador
    // reutiliza durante 10 min la copia de GitHub Pages y no ves las semanas recién publicadas).
    fetch(req.mode === 'navigate' ? req : new Request(req, { cache: 'no-cache' })).then(res => {
      if (res.ok && (new URL(req.url).origin === location.origin || req.url.includes('fonts.g'))) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
