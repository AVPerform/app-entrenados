/* Guarda la app en el celular para que abra sin señal.
   Cada vez que hay internet busca la versión nueva; si no hay, usa la guardada. */
const VERSION = 'av-4.0';
const ARCHIVOS = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;   // Google y YouTube van directo
  if (/\/panel\//.test(new URL(r.url).pathname)) return;   // el panel del coach no se guarda en el celular
  const esPagina = r.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(r.url).pathname) || /config\.js$/.test(r.url);
  if (esPagina) {   // primero internet (para tener lo último), si no hay, lo guardado
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(VERSION).then(c => c.put(r.mode === 'navigate' ? 'index.html' : r, copia)); }
      return res;
    }).catch(() => caches.match(r.mode === 'navigate' ? 'index.html' : r, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(m => m || fetch(r)));
});
