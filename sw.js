/**
 * The app's own service worker.
 *
 * Whacka used to serve this file. Without it the app cannot be installed on a
 * phone, so it lives here now: cache the app shell and its files, serve them
 * when the network is gone, and answer the page's publish question so an
 * update never hides behind a stale copy.
 *
 * Bump MARK with every publish: it is the cache name, so a new mark replaces
 * the old cache instead of serving the previous build.
 */
const MARK = 'nada-2026-12-15-01'
const CACHE = 'nada-' + MARK
const SCOPE = self.registration.scope

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n)))
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  const data = event.data
  if (data && data.type === 'WK_PUBLISH' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ type: 'WK_PUBLISH', publish: MARK })
  }
})

function put(request, response) {
  if (!response || !response.ok || response.type === 'opaque') return
  const copy = response.clone()
  caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {})
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  let url
  try {
    url = new URL(request.url)
  } catch {
    return
  }
  // Only the app's own files: the database, the map tiles and everything else
  // go straight to the network, never through this cache.
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          put(request, response)
          return response
        })
        .catch(async () => (await caches.match(request)) || (await caches.match(SCOPE)) || Response.error()),
    )
    return
  }

  event.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request).then((response) => {
          put(request, response)
          return response
        }),
    ),
  )
})
