/* 123go — service worker : coquille hors-ligne + cache d'images */
const SHELL = "123go-shell-v1";
const MEDIA = "123go-media-v1";
const SHELL_FILES = ["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => ![SHELL, MEDIA].includes(k)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Navigation : réseau d'abord, repli sur la coquille en cache
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => {
      const copy = r.clone();
      caches.open(SHELL).then((c) => c.put("./", copy));
      return r;
    }).catch(() => caches.match("./")));
    return;
  }

  // Images, polices : cache d'abord puis mise à jour en arrière-plan
  const isMedia = req.destination === "image" || req.destination === "font" ||
    url.hostname.endsWith("pexels.com") || url.hostname.endsWith("gstatic.com") || url.hostname.endsWith("googleapis.com");
  if (isMedia) {
    e.respondWith(
      caches.open(MEDIA).then(async (cache) => {
        const hit = await cache.match(req);
        const net = fetch(req).then((r) => { if (r.ok || r.type === "opaque") cache.put(req, r.clone()); return r; }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }

  // Reste : cache puis réseau
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
