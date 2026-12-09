/* Offline support: app files are cached on first visit, so one-phone mode works with no connection. */
const CACHE = 'wiu-v4';
const FILES = ['./', './index.html', './style.css', './app.js', './words.js', './vendor/peerjs.min.js', './vendor/qrcode.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './fonts/rubik-latin-400-normal.woff2', './fonts/rubik-latin-500-normal.woff2', './fonts/rubik-latin-700-normal.woff2', './fonts/rubik-latin-800-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // only this site's own files are cached
  // Network first so updates arrive; fall back to the cached copy when offline.
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
  );
});
