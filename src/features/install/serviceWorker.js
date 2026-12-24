/* Standalone builds cache the app shell. Sites caches only static assets.
   The build puts VERSION and FILES above this line and writes it to /sw.js (see vite.config.ts).
   Requests to other sites, TVmaze included, never go through here. */
/* global VERSION, FILES */

const PREFIX = 'binge-'
const CACHE = PREFIX + VERSION

self.addEventListener('install', (event) => {
  // Skips the browser's own cache, which may still hold files from the last version.
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }))
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)))
})

// A new version waits until every window of the old one is closed, so an open page
// can always load the rest of its own files.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      ),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  // Sites omits the shell so navigation and session checks always reach the sign-in gate.
  if (!FILES.includes('/') && (request.mode === 'navigate' || !FILES.includes(new URL(request.url).pathname))) return
  const key = request.mode === 'navigate' ? '/' : request
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(key, { ignoreVary: true }))
      .then((saved) => saved ?? fetch(request)),
  )
})
