// assets et version sont injectés à la compilation.
const nameV2 = 'atelier-cartable-v2-shell-' + version
const owned = /^atelier-cartable-v2-shell-[0-9a-f]{64}$/

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    if (self.location.origin !== 'http://127.0.0.1:4174') throw new Error('Origine non prévue')
    const cache = await caches.open(nameV2)
    // addAll est atomique. Chaque réponse doit correspondre au build attendu.
    await cache.addAll(Object.entries(assets).map(([path, integrity]) =>
      new Request(path, { integrity, cache: 'no-store', credentials: 'omit', redirect: 'error' })
    ))
  })())
})

// Pas de skipWaiting ni rechargement forcé. Le navigateur attend
// la fermeture de tous les clients contrôlés par la version précédente.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.allSettled(
    keys.filter(key => owned.test(key) && key !== nameV2).map(key => caches.delete(key))
  )).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.search ||
      !(url.pathname === '/' || Object.hasOwn(assets, url.pathname))) {
    event.respondWith(Response.error())
    return
  }
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  event.respondWith((async () => {
    const cache = await caches.open(nameV2)
    const hit = await cache.match(path)
    if (hit) return hit
    const response = await fetch(path, {
      integrity: assets[path], cache: 'no-store', credentials: 'omit', redirect: 'error',
    })
    if (response.ok) await cache.put(path, response.clone()).catch(() => {})
    return response
  })())
})
