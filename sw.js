/* The status page's service worker. Source: apps/status/src/service-worker.ts */
const CACHE = "orvay-status-v1";
const KEPT = new Set(["/","/history/","/about/","/summary.json","/api/v2/summary.json"]);
const OFFLINE = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta name=\"color-scheme\" content=\"light dark\"><title>Status unreachable</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem;background:Canvas;color:CanvasText}a{color:LinkText}</style></head><body><h1>This status page cannot be reached right now</h1><p>The same record is kept on GitHub, which this outage does not touch: <a href=\"https://github.com/Orvay/status/blob/gh-pages/index.md\">read the status on GitHub</a>.</p></body></html>";
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(['/', '/summary.json'])).catch(() => undefined));
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const navigate = request.mode === 'navigate';
  if (!navigate && !KEPT.has(url.pathname)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && KEPT.has(url.pathname)) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(url.pathname, copy)).catch(() => undefined);
      }
      return response;
    } catch (error) {
      const cached = await caches.match(url.pathname, { ignoreSearch: true });
      if (cached) {
        // Marked, so the page can tell a last good copy from a live answer and say which it is showing.
        const headers = new Headers(cached.headers);
        headers.set('x-status-from-cache', '1');
        return new Response(cached.body, { status: cached.status, headers });
      }
      if (navigate) return new Response(OFFLINE, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
      throw error;
    }
  })());
});
