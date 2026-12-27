// Keeps the whole app on the phone, so it opens without a connection. A new version is fetched in the background and shows at the next opening.
const NAME = 'training-0e55abfffe', FILES = ['./', ...["index.html","style.css","core.js","app.js","manifest.webmanifest","rubik-hebrew.woff2","rubik-latin.woff2","icon-180.png","icon-192.png","icon-512.png"]];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('training-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
