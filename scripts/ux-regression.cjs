/* Tests du partage et du nom accessible de la fiche plat, sur le build réel. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(process.env.DIST_DIR || path.join(__dirname, "../dist"));
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };

function serve() {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    let file = path.resolve(root, `.${pathname}`);
    if (!file.startsWith(`${root}${path.sep}`) && file !== root) { res.writeHead(403); return res.end(); }
    if (!path.extname(file)) file = path.join(root, "index.html");
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
    res.end(fs.readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

async function main() {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const results = [];
  try {
    async function scenario(name, mode, verify) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      const page = await context.newPage();
      await page.addInitScript((mode) => {
        window.__ux = { copied: [], shared: [] };
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => {
          window.__ux.copied.push(text);
          if (mode === "clipboard-failure") throw new Error("Copie refusée");
        } } });
        Object.defineProperty(navigator, "share", { configurable: true, value: mode === "no-share" ? undefined : async (data) => {
          window.__ux.shared.push(data.url);
          if (mode === "share-abort") throw new DOMException("Annulé", "AbortError");
          if (mode === "share-failure" || mode === "clipboard-failure") throw new Error("Partage indisponible");
        } });
      }, mode);
      await page.goto(`${base}/#/`);
      await page.locator("article").first().click();
      const dialog = page.getByRole("dialog", { name: /^Fiche plat — / });
      await dialog.waitFor();
      assert.equal(await dialog.getAttribute("aria-modal"), "true");
      await page.getByRole("button", { name: "Partager ce plat" }).click();
      await page.waitForTimeout(180);
      const state = await page.evaluate(() => window.__ux);
      await verify(page, state);
      results.push({ name, copied: state.copied.length, shared: state.shared.length, accessibleName: await dialog.getAttribute("aria-label") });
      await context.close();
    }

    await scenario("échec du partage natif → copie du lien", "share-failure", async (page, state) => {
      assert.equal(state.shared.length, 1);
      assert.equal(state.copied.length, 1);
      assert.match(state.copied[0], /#\/\?plat=/);
      await page.locator('[aria-live="polite"]').filter({ hasText: "Lien copié" }).waitFor();
    });
    await scenario("annulation du partage → aucune copie", "share-abort", async (page, state) => {
      assert.equal(state.shared.length, 1);
      assert.equal(state.copied.length, 0);
      assert.equal(await page.locator('[aria-live="polite"]').filter({ hasText: "Partage impossible" }).count(), 0);
    });
    await scenario("partage natif réussi → aucune copie", "share-success", async (page, state) => {
      assert.equal(state.shared.length, 1);
      assert.equal(state.copied.length, 0);
    });
    await scenario("partage absent → copie du lien", "no-share", async (page, state) => {
      assert.equal(state.shared.length, 0);
      assert.equal(state.copied.length, 1);
      await page.locator('[aria-live="polite"]').filter({ hasText: "Lien copié" }).waitFor();
    });
    await scenario("partage et copie impossibles → message d’erreur", "clipboard-failure", async (page, state) => {
      assert.equal(state.shared.length, 1);
      assert.equal(state.copied.length, 1);
      await page.locator('[aria-live="polite"]').filter({ hasText: "Partage impossible sur cet appareil." }).waitFor();
    });

    // Vérification du presse-papiers réel, pas seulement de l'appel simulé.
    const realContext = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"], serviceWorkers: "block" });
    try {
      const realPage = await realContext.newPage();
      await realPage.addInitScript(() => Object.defineProperty(navigator, "share", { configurable: true, value: undefined }));
      await realPage.goto(`${base}/#/?plat=d1`);
      await realPage.getByRole("button", { name: "Partager ce plat" }).click();
      await realPage.waitForFunction(async () => (await navigator.clipboard.readText()).includes("#/?plat=d1"), undefined, { timeout: 5000 });
      const copied = await realPage.evaluate(() => navigator.clipboard.readText());
      assert.match(copied, /#\/\?plat=d1$/);
      results.push({ name: "copie réelle dans le presse-papiers", copied: 1, shared: 0, clipboard: copied });
    } finally {
      await realContext.close();
    }
    console.log(JSON.stringify({ root, results }, null, 2));
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
