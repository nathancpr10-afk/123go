# IMPLEMENTATION_PLAN.md — Plan d'exécution & état

## Terminé
- Identité **Botanical Prestige V2.0** (`src/index.css`) avec tokens sémantiques et mode sombre.
- Mode sombre (`src/main.tsx` + `src/pages/client/Account.tsx`).
- Historique des plats récemment consultés (`src/components/DishSheet.tsx` + `src/pages/client/Favorites.tsx`).
- Plat signature + réorganisation par glisser-déposer sans flèches (`src/lib/vendorPrefs.ts`, `src/pages/vendor/Dishes.tsx`, `src/pages/client/VendorPage.tsx`).
- Drawer latéral vendeur rétractable, bottom nav mobile vendeur supprimée (`src/pages/vendor/VendorShell.tsx`).
- Formulaire d'ajout/édition de plat compact (`src/pages/vendor/Dishes.tsx`).
- Suppression des coordonnées codées en dur (`VITE_PAYMENT_PHONE`, `VITE_SUPPORT_PHONE`, `VITE_SUPPORT_EMAIL`) avec état `Non configuré` sans lien vide (`Subscription.tsx`, `Help.tsx`).
- Correction du bouton `Ouvrir la vitrine` / `Fermer` (`Dashboard.tsx`) et du libellé `Discuter sur WhatsApp` (`DishSheet.tsx`, `Help.tsx`).
- Documentation projet : `AGENTS.md`, `DESIGN.md`, `PROJECT_MAP.md`, `UX_AUDIT.md`, `IMPLEMENTATION_PLAN.md`, `QUALITY_CHECKLIST.md`.

## En cours (cette passe)
- Remplacement du `<select>` natif de quartier par un **bottom sheet personnalisé accessible** dans `src/components/ClientShell.tsx`.
- Ajustement compact du titre principal et des marges dans `src/pages/client/Home.tsx` pour remonter les plats au-dessus de la ligne de flottaison mobile.
- Vérification `npx tsc --noEmit` + `npm run build` + mise à jour `preview.html`.

## Restant (hors périmètre frontend-only ou à faire plus tard)
- Conversion des 9 JPEG de `src/assets/` (`3.8 MB`) en WebP optimisé (~640px).
- Tests navigateur automatisés (Playwright) et captures multi-viewports (non exécutés dans cette passe).
- Connexion Supabase, `/admin`, Edge Functions de rapprochement paiement et APK `123go Payment Monitor`.
