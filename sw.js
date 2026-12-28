// Keeps the whole app on the phone, so it opens without a connection. A new version is fetched in the background and shows at the next opening.
const NAME = 'training-d977b394be', FILES = ['./', ...["index.html","style.css","core.js","app.js","manifest.webmanifest","rubik-hebrew.woff2","rubik-latin.woff2","icon-180.png","icon-192.png","icon-512.png"]];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('training-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
/* the push is empty; what comes next was left here by the page when the rest began */
self.addEventListener('push', e => e.waitUntil(caches.open('rest-note').then(c => c.match('note')).then(r => r ? r.text() : '').catch(() => '').then(t => self.registration.showNotification('המנוחה נגמרה', { body: t || 'הסט הבא מחכה', tag: 'rest', renotify: true, icon: 'icon-192.png' }))));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(w => w[0] ? w[0].focus() : self.clients.openWindow('./'))); });
