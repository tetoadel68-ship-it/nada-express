// This copy of the app has moved to https://nada-express.vercel.app/ .
// A browser that still has the old service worker installed gets this file on
// its next check: it clears every cached copy of the old app and unregisters
// itself, so nobody keeps running a stale build from GitHub Pages.
const MARK = 'nada-2026-12-16-11-moved'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys()
      await Promise.all(keys.map((key) => caches.delete(key)))
      await self.registration.unregister()
      const clients = await self.clients.matchAll({ type: 'window' })
      for (const client of clients) {
        client.navigate('https://nada-express.vercel.app/')
      }
    } catch (error) {
      /* nothing left to clean */
    }
  })())
})

self.addEventListener('fetch', () => {})
