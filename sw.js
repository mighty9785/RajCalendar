// Service worker for rajcalendar.in
// Previously this file loaded a third-party push-notification / pop-under
// ad network (5gvci.com / nap5k.com). That has been removed: it wasn't
// declared in ads.txt, it isn't compatible with AdSense policy on the same
// pages as AdSense units, and it was actively hurting session duration
// (users bounce fast off sites that trigger pop-unders), which lowers RPM.
//
// This is now a minimal, safe caching worker that just speeds up repeat
// visits. Delete this file (and its <script> registration, if any) entirely
// if you don't need offline/precache support.

const CACHE_NAME = 'rajcalendar-v1';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/js/components.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Never intercept AdSense/analytics requests — let them go straight to network.
  if (
    event.request.url.includes('googlesyndication.com') ||
    event.request.url.includes('googletagmanager.com') ||
    event.request.url.includes('google-analytics.com') ||
    event.request.url.includes('doubleclick.net')
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
