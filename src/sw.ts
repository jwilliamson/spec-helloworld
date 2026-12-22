// Hand-written offline service worker (research.md R1): network first, falling back to
// the cache, for the app's own same-origin GET requests only. It never sends household
// data anywhere; it only re-serves the app's own files.
/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope;

const CACHE = "meal-planner-v1";

// The first visit loads the page before this worker controls it, so nothing would be
// cached yet. On install, cache the app page and the files it links to, so the app opens
// offline even straight after that first visit (FR-015).
self.addEventListener("install", (event) => {
  event.waitUntil(precacheApp().finally(() => self.skipWaiting()));
});

async function precacheApp(): Promise<void> {
  try {
    const cache = await caches.open(CACHE);
    const page = await fetch(self.registration.scope);
    if (!page.ok) return;
    await cache.put(self.registration.scope, page.clone());
    const html = await page.text();
    const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map((match) => new URL(match[1] ?? "", self.registration.scope))
      .filter((url) => url.origin === self.location.origin);
    await cache.addAll(urls.map((url) => url.href));
  } catch {
    // Offline or a file failed: the network-first handler below still fills the cache.
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(networkFirst(request));
});

async function networkFirst(request: Request): Promise<Response> {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    // ignoreVary: servers may send "Vary: Origin", which would stop module scripts matching.
    const cached = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
    if (cached) return cached;
    throw error;
  }
}

export {};
