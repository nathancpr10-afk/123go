/* ou-manger — service worker : coquille hors-ligne + cache d'images */
const SHELL = "ou-manger-shell-v28";
const MEDIA = "ou-manger-media-v2";
const MEDIA_MAX = 160;
async function trim(cache) {
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MEDIA_MAX)).map((k) => cache.delete(k)));
}
const SHELL_FILES = [
  "./",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./logo-ouverture.webp",
  "./favicon-32.png",
  "./apple-touch-icon.png",
  "./fonts/plus-jakarta-sans-latin.woff2",
  "./fonts/fraunces-latin.woff2",
  "./images/alloco.webp",
  "./images/brochettes.webp",
  "./images/burger.webp",
  "./images/foutou-sauces.webp",
  "./images/pizza.webp",
  "./images/poisson-attieke.webp",
  "./images/poulet-braise.webp",
  "./images/riz-gras.webp",
  "./images/sandwich.webp",
];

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
  // Les tuiles de carte ne doivent pas chasser les photos des plats du cache.
  if (req.url.includes("tile.openstreetmap.org")) return;
  const url = new URL(req.url);

  // Navigation : réseau d'abord, repli sur la coquille en cache
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => {
      // On ne garde jamais une page d'erreur comme version hors-ligne.
      if (r.ok) {
        const copy = r.clone();
        caches.open(SHELL).then((c) => c.put("./", copy));
      }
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
        // La coquille précharge aussi les photos et polices : elle doit servir de repli
        // lorsqu'un rechargement hors ligne arrive avant leur mise en cache média.
        const hit = (await cache.match(req)) || (await caches.open(SHELL).then((shell) => shell.match(req)));
        const net = fetch(req).then((r) => { if (r.ok || r.type === "opaque") cache.put(req, r.clone()).then(() => trim(cache)); return r; }).catch(() => hit || new Response(null, { status: 504, statusText: "Hors ligne" }));
        return hit || net;
      })
    );
    return;
  }

  // Reste : réseau d'abord (manifeste et icônes à jour), cache si hors-ligne
  e.respondWith(fetch(req).catch(() => caches.match(req)));
});
