const CACHE = 'ohb-next-v41'
const BASE = self.location.pathname.replace(/\/sw\.js$/, '')

function withBase(path) {
  return `${BASE}${path}`
}

function stripSlash(pathname) {
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
}

const CORE = [
  '/',
  '/about/',
  '/search/',
  '/bible/ko/krv.json',
  '/bible/ko/krv-names.json',
  '/bible/ko/krv-jesus.json',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/icons/icon-180.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
].map(withBase)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      await self.clients.claim()
      warmBibleRoutes()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  event.respondWith(handleRequest(request))
})

async function matchCached(cache, request) {
  const direct = await cache.match(request)
  if (direct) return direct

  const url = new URL(request.url)
  const stripped = stripSlash(url.pathname)
  const candidates = [stripped, `${stripped}/`, withBase('/search'), withBase('/search/'), withBase('/'), withBase('/index.html')]
  for (const candidate of candidates) {
    const matched = await cache.match(candidate)
    if (matched) return matched
  }
  return null
}

async function handleRequest(request) {
  const cache = await caches.open(CACHE)
  const url = new URL(request.url)
  const cached = await matchCached(cache, request)

  try {
    const response = await fetch(request)
    if (response && response.ok) {
      cache.put(request, response.clone())
    }
    return response
  } catch (error) {
    if (cached) return cached
    if (request.mode === 'navigate') {
      const fallback = (await cache.match(withBase('/'))) || (await cache.match(withBase('/index.html')))
      if (fallback) return fallback
    }
    throw error
  }
}

async function warmBibleRoutes() {
  try {
    const cache = await caches.open(CACHE)
    const bibleResponse =
      (await cache.match(withBase('/bible/ko/krv.json'))) || (await cache.match(withBase('/bible/ko/krv.json/')))
    if (!bibleResponse) return
    const bible = await bibleResponse.json()
    const urls = []
    for (const book of bible.books) {
      for (const chapter of book.chapters) {
        urls.push(withBase(`/read/${book.id}/${chapter.chapter}/`))
        urls.push(withBase(`/read/${book.id}/${chapter.chapter}`))
      }
    }
    for (const url of urls) {
      if (await cache.match(url)) continue
      try {
        const response = await fetch(url)
        if (response.ok) await cache.put(url, response)
      } catch {
        break
      }
    }
  } catch {
    // Offline warming can wait until the next online visit.
  }
}
