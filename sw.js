// Offline support: newest copy when online, saved copy when not.
const C = 'oigo-web-4'; // raise this with VER in index.html, so open pages move to the new version
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.json', 'icon-192.png', 'icon-512.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(x => x.startsWith('oigo') && x !== C);
  await Promise.all(old.map(x => caches.delete(x)));
  await self.clients.claim();
  // Reload open pages once, so people get the new version.
  if (old.length) for (const w of await self.clients.matchAll({ type: 'window' })) w.navigate(w.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('/voice/')) return; // the app keeps its own copy of the recorded voices
  e.respondWith((e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
