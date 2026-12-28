// Yupavideo · service worker (Yupasoft)
// Siempre intenta traer la versión nueva de internet; si no hay conexión, usa la guardada.
// Las llamadas a Supabase y las conexiones de video NO pasan por aquí.
const CACHE = 'yupavideo-v37';
const ARCHIVOS = [
  './',
  './index.html',
  './admin.html',
  './fondo-personas.js',
  './escenas.js',
  '../portal/imagenes.js',
  '../portal/proyector.js',
  '../portal/pixel.js',
  '../portal/pixel.webp',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith("yupavideo-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (/\/guias\//.test(e.request.url)) return;      // los temas de Pixel se piden siempre frescos
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const propio = url.origin === location.origin;
  const libreria = ARCHIVOS.includes(e.request.url);
  if (!propio && !libreria) return;
  // Pregunta siempre a GitHub si hay versión nueva (si no cambió, responde «igual» y no se descarga nada); sin internet, la copia guardada (2026-12-05)
  e.respondWith(
    fetch(e.request, propio ? { cache: 'no-cache' } : undefined)
      .then(r => {
        if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
        return r;
      })
      .catch(() => caches.match(e.request, {ignoreSearch: true}))
  );
});
