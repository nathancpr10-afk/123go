# PROGRESS.md

## Session courante
Mode : B (sub-agents virtuels fichiers initialisés : `subagents/_queue/`, `subagents/_done/`, `subagents/_log.md`)
Contexte : ok

## Fait (toute la file terminée & packagée)
- [x] `subagents/_queue/`, `subagents/_done/`, `subagents/_log.md` créés et prêts.
- [x] `src/index.css` — palette Dark Mode `#110E0C`/`#E85D04` + Shape System v3 (`--shape-card: 18px`, `--shape-btn-primary: 16px 16px 16px 4px`, `--shape-btn-secondary: 12px`, `--shape-badge: 10px`, `--shape-sheet: 24px 24px 0 0`).
- [x] `src/components/DishSheet.tsx` — CTA unique `Itinéraire` leaf orange `#E85D04` (mobile & desktop), `Contacter` contour `rounded-[12px]`, prix sous le titre, notation directe 1-tap par étoiles, backdrop uni `rgba(10,8,7,0.78)`.
- [x] `src/pages/client/VendorPage.tsx` — `Itinéraire` leaf orange `#E85D04`, avis écrits supprimés (étoiles uniquement), eyebrows supprimés (`Le menu (N plats)`).
- [x] `src/pages/vendor/Storefront.tsx` — `Gérer mes plats` leaf orange `#E85D04`, actions secondaires contour (zéro vert).
- [x] `src/pages/client/Account.tsx` & `src/pages/auth/Auth.tsx` — `Se déconnecter` contour rouge `#E5484D` (`h-11`), bouton démo contour.
- [x] `./audit.sh` → **`AUDIT PASSED: 0 errors`** (`tel:` = 0, `tsc` = 0, `vite build` = `2296` modules / **`1 501,12 kB`** / **`934,37 kB`** gzip, `impeccable detect src/ --json` = `[]`).
- [x] Archive **`123go-app.zip`** régénérée (**`23M`**) avec la version finale complète.

## Bloqué
- Aucun.

## Prochaine action exacte
- Ouvrir `preview.html` ou télécharger `123go-app.zip`.
