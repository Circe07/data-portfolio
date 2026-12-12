// Service worker: primero la red y, si no hay conexión, la última copia guardada.
// Así la web se actualiza sola cuando hay internet y sigue abriéndose sin él.
const CACHE = 'ruta-analista-v10';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // La cuenta (Supabase) va siempre directa a la red: nunca se guarda en caché.
  const url = new URL(req.url);
  if (url.origin !== location.origin && !url.hostname.startsWith('fonts.g')) return;
  e.respondWith(
    // cache:'no-cache' pide siempre al servidor si hay versión nueva (si no, el navegador
    // reutiliza durante 10 min la copia de GitHub Pages y no ves las semanas recién publicadas).
    fetch(req.mode === 'navigate' ? req : new Request(req, { cache: 'no-cache' })).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
