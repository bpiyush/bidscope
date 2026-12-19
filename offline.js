// Only the unlock screen and encrypted snapshot are served offline.
// Attachment ciphertext is cached by content ID in the unlock page.
const name = "bidscope-shell-v1";
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  const base = new URL("./", self.location.href).pathname;
  if (![base, base+"bank.bin"].includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(name);
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        await cache.put(url.pathname,response.clone());
        return response;
      }
      return await cache.match(url.pathname) || response;
    } catch(e) {
      return await cache.match(url.pathname) || Response.error();
    }
  })());
});
