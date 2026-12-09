/* Service worker — offline-first (works with zero connectivity, like SnakeBite911) */
const CACHE = 'palawan-ryl-v5';
const ASSETS = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'report.js',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'cobra-logo.png',
  'aid_steps.json',
  'emergency_contacts.json',
  'hospitals.json',
  'hotlines.json',
  'palawan_snakes.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(resp => {
      const copy = resp.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return resp;
    }))
  );
});
