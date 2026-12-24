// Use normal HTTP revalidation online. Fall back to previously used
// styles and scripts offline, without intercepting large PDFs or scans.
const cacheName = 'rajcalendar-ui-v3';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith('rajcalendar-') && key !== cacheName) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin ||
      !['style','script'].includes(request.destination)) return;
  const response = fetch(request);
  event.respondWith(response.catch(async () => (await caches.match(request)) || Response.error()));
  event.waitUntil(response.then(async result => {
    if (result.ok) {
      const copy = result.clone();
      await (await caches.open(cacheName)).put(request,copy);
    }
  }).catch(()=>{}));
});
