// Parcours dans un vrai Chromium sur la version compilée (dist/). Nécessite Playwright installé.
const { chromium } = require("playwright"), path = require("path"), serve = require("./serve.cjs");
(async () => {
  const s = await serve(path.resolve(__dirname, "../../dist"), 4199), b = await chromium.launch();
  const U = "http://localhost:4199/";
  let ko = 0; const ok = (label, v) => { if (!v) ko++; console.log(v ? "OK   " : "ECHEC", label); };
  const open = async (w, h) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", hasTouch: w < 700 });
    const p = await c.newPage(); p.errs = []; p.on("pageerror", (e) => p.errs.push(e.message));
    await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort()); return [c, p];
  };
  let [c, p] = await open(390, 844);
  const go = async (hash, t = 700) => { await p.goto(U + "#" + hash); await p.waitForTimeout(t); };
  await go("/", 2200);
  ok("l'ouverture disparaît", (await p.locator("#ouverture").count()) === 0);
  ok("le fil affiche des plats", (await p.locator(".fil article").count()) > 3);
  await go("/?plat=d6");
  await p.getByRole("button", { name: /Ajouter .*favoris|Enregistrer/i }).first().click().catch(() => {});
  await go("/favoris");
  ok("favoris : aucun onglet vendeurs", (await p.getByRole("tab").count()) === 0);
  await go("/vendeur/v1");
  ok("fiche vendeur : pas de partage", (await p.getByRole("button", { name: "Partager", exact: true }).count()) === 0);
  await go("/carte");
  ok("la carte affiche les repères", (await p.getByRole("button", { name: /Chez Mariam/ }).count()) > 0);
  await go("/aide");
  ok("e-mail de support présent", (await p.getByText("nova.picks10@gmail.com").count()) > 0);
  await go("/connexion");
  await p.getByRole("button", { name: "Ouvrir l’espace vendeur" }).click(); await p.waitForTimeout(1000);
  ok("connexion vendeur de démonstration", /#\/pro/.test(p.url()));
  ok("aucune erreur JavaScript (mobile)", p.errs.length === 0);
  for (const hash of ["/", "/carte", "/favoris", "/vendeur/v1", "/connexion", "/inscription", "/aide", "/pro", "/pro/plats"]) {
    await go(hash, 500);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(`pas de défilement horizontal ${hash}`, over <= 0);
    const small = await p.evaluate(() => [...document.querySelectorAll("button,a[href],input:not([type=hidden])")]
      .filter((e) => { const r = e.getBoundingClientRect(), st = getComputedStyle(e);
        return r.width > 1 && r.height > 1 && st.visibility !== "hidden" && st.display !== "inline" && (r.height < 43.5 || r.width < 43.5); })
      .map((e) => (e.getAttribute("aria-label") || e.textContent || e.tagName).trim().slice(0, 30) + " " + Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height)));
    if (small.length) console.log("INFO  cibles < 44px", hash, [...new Set(small)].join(" | "));
  }
  await c.close();
  [c, p] = await open(1440, 900); await go("/", 2200);
  ok("ordinateur : aucune erreur", p.errs.length === 0);
  await c.close(); await b.close(); s.close();
  console.log(ko ? `${ko} échec(s)` : "Tout est réussi"); process.exit(ko ? 1 : 0);
})();
