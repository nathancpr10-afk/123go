# PROJECT_MAP.md — Cartographie du dépôt 123go

## Stack
- React + TypeScript + Vite (`vite-plugin-singlefile`) + Tailwind CSS v4 + `lucide-react`.
- Persistance actuelle : `localStorage` / `sessionStorage` (données de démonstration uniquement — Supabase non connecté).
- PWA : `public/manifest.webmanifest`, `public/sw.js`.

## Structure `src/`
- `src/App.tsx` — routage client / auth / vendeur (`HashRouter` maison via `src/lib/router.tsx`).
- `src/main.tsx` — hydratation `data-theme` et enregistrement service worker en production.
- `src/index.css` — tokens Botanical Prestige V2.0, `.glass-bar`, `[data-theme="dark"]`, animations.
- `src/store/store.tsx` — état global démo (auth, vendeurs, plats, favoris, avis, métriques).
- `src/store/geo.tsx` — géolocalisation navigateur et fallback `OUAGA_CENTER`.
- `src/lib/vendorPrefs.ts` — plat signature (`123go:signature`) et ordre personnalisé (`123go:order`).
- `src/lib/catalog.ts`, `src/lib/selectors.ts`, `src/lib/hours.ts`, `src/lib/geo.ts`, `src/lib/format.ts`.
- `src/assets/` — 9 photos JPEG locales (`3.8 MB` au total : `alloco`, `attieke`, `brochettes`, `burger`, `foutou`, `pizza`, `poulet_braise`, `riz_gras`, `sandwich`).

## Composants partagés (`src/components/`)
- `ClientShell.tsx` — header sticky `.glass-bar`, sélecteur de quartier (bottom sheet), nav desktop & bottom nav mobile.
- `DishCard.tsx` — cartes plat (`card`, `wide`, `feature`), prix `tabular-nums`, favori.
- `DishSheet.tsx` — fiche plat (photo, infos, `Discuter sur WhatsApp`, `Itinéraire`, `Voir la vitrine`, `Partager`, historique `123go:recent`).
- `CommerceForm.tsx` — formulaire boutique (identité, localisation, horaires).
- `shared.tsx` — `StatusDot`, `Verified`, etc.
- `ui.tsx` — `Button`, `Chip`, `Switch`, `Sheet`, `EmptyState`, `Logo`, `Field`, `TextInput`, `useToast`.

## Écrans (`src/pages/`)
### Client
- `client/Home.tsx` (`#/`) — flux Découvrir (max 2 plats/vendeur sans filtre, recherche tolérante aux fautes, filtres, tri).
- `client/VendorPage.tsx` (`#/vendeur/:id`) — vitrine publique, catalogue complet trié par `sortDishesForVendor`, plat `Signature`, avis, localisation.
- `client/Favorites.tsx` (`#/favoris`) — plats/vendeurs favoris + `Récemment consultés` (`Effacer`).
- `client/Account.tsx` (`#/compte`) — compte, `Mode sombre`, lien `#/aide`, installation PWA, reset démo.
- `client/Help.tsx` (`#/aide`) — FAQ Click & Collect + support WhatsApp / e-mail via `VITE_SUPPORT_*` (`Non configuré` si absent).

### Auth
- `auth/Auth.tsx` — connexion/inscription + compte démo vendeur (single account model).

### Vendeur (`VendorShell.tsx` : rail desktop + drawer mobile)
- `vendor/Dashboard.tsx` (`#/pro`) — statut vitrine (`Ouvrir la vitrine` / `Fermer`), alerte abonnement, graphique `Performance` mensuel.
- `vendor/Dishes.tsx` (`#/pro/plats`) — CRUD plats, formulaire compact, étoile signature (1/vendeur), glisser-déposer (`GripVertical`).
- `vendor/Storefront.tsx` (`#/pro/vitrine`) — édition de la vitrine et prévisualisation publique.
- `vendor/Subscription.tsx` (`#/pro/abonnement`) — offre lancement `1 mois offert` puis `1 000 F / mois`, 4 réseaux Mobile Money, `VITE_PAYMENT_PHONE` (`Non configuré` si absent).
