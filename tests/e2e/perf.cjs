// Mesure locale (pas un vrai téléphone) : réseau « 4G lente » et processeur ralenti 4×.
const { chromium } = require("playwright"), path = require("path"), zlib = require("zlib"), fs = require("fs"), serve = require("./serve.cjs");
(async () => {
  const dir = path.resolve(__dirname, "../../dist");
  const s = await serve(dir, 4198), b = await chromium.launch();
  const html = fs.readFileSync(path.join(dir, "index.html"));
  console.log("index.html", html.length, "octets, gzip", zlib.gzipSync(html).length);
  for (const splash of [true, false]) {
    const runs = [];
    for (let i = 0; i < 5; i++) {
      const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", reducedMotion: splash ? "no-preference" : "reduce" });
      const p = await c.newPage(); await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
      const cdp = await c.newCDPSession(p);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 94000 });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await p.addInitScript(() => { window.__v = { lcp: 0, cls: 0 };
        new PerformanceObserver((l) => l.getEntries().forEach((e) => (__v.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) __v.cls += e.value; })).observe({ type: "layout-shift", buffered: true }); });
      await p.goto("http://localhost:4198/", { waitUntil: "load" }); await p.waitForTimeout(3500);
      runs.push(await p.evaluate(() => ({ ...__v, n: performance.getEntriesByType("resource").length,
        kb: Math.round(performance.getEntriesByType("resource").reduce((a, e) => a + e.encodedBodySize, 0) / 1024) })));
      await c.close();
    }
    const med = (k) => runs.map((r) => r[k]).sort((a, z) => a - z)[2];
    console.log(splash ? "avec ouverture " : "sans ouverture ", "LCP", Math.round(med("lcp")), "ms · CLS", med("cls").toFixed(3), "· requêtes", med("n"), "· ressources", med("kb"), "Ko");
  }
  await b.close(); s.close();
})();
