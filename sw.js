const CACHE = "pizzaiolo-10";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("pizzaiolo-") && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const url = e.request.url.replace(/[?#].*$/, "").replace(/index\.html$/, "");
  const cache = caches.open(CACHE);
  const net = fetch(url, {cache: "no-cache"}).then(async r => {
    if (r.ok) await (await cache).put(url, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(cache.then(c => c.match(url)).then(hit => hit || net));
});
