// Service worker: deja abrir el tablero sin internet con lo último descargado.
// Si cambias los archivos de la lista, sube el número de versión (v1 -> v2).
const VERSION = 'tanques-v44';
const ARCHIVOS = ['./', './index.html', './config.js', './manifest.webmanifest', './logo.jpg', './logo-crc.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('tanques-') === 0 && k !== VERSION && k !== 'tanques-fotos').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function conTiempo(p, ms) {
  return new Promise((ok, no) => { const t = setTimeout(() => no(new Error('tiempo')), ms);
    p.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); no(e); }); });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(VERSION).then(async c => {
      const g = await c.match(req);
      const red = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => g);
      return g || red;
    }));
    return;
  }
  // Imágenes propias (logo, íconos): primero la copia guardada, así no salen rotas con poca señal.
  if (url.origin === self.location.origin && req.destination === 'image') {
    e.respondWith((async () => {
      const g = await caches.match(req, { ignoreSearch: true });
      const red = fetch(req).then(r => { if (r && r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(req, copia)); } return r; });
      if (g) { red.catch(() => {}); return g; }
      return red.catch(() => Response.error());
    })());
    return;
  }
  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try {
        const r = await conTiempo(fetch(req, { cache: 'no-cache' }), 3500);
        if (r && r.ok) c.put(req, r.clone());
        return r;
      } catch (err) {
        const g = (await c.match(req, { ignoreSearch: true })) || (await caches.match(req, { ignoreSearch: true }));
        if (g) return g;
        if (req.mode === 'navigate') return (await c.match('./index.html')) || Response.error();
        return Response.error();
      }
    })());
  }
});
