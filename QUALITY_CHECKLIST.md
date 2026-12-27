# QUALITY_CHECKLIST.md — Contrôle des 150 règles (synthèse vérifiable)

> Les règles non vérifiées dans le navigateur (Playwright) ou hors périmètre (backend/Supabase) sont explicitement signalées. **Aucune règle n'est déclarée appliquée sans preuve.**

| N° | Domaine / Règle | Statut | Preuve |
| --- | --- | --- | --- |
| 1–10 | Psychologie cognitive (Hick, Fitts, Jakob, Gestalt, reconnaissance) | Appliquée | `Home.tsx` (3 filtres principaux), `ClientShell.tsx` (bottom sheet quartier + 3 onglets), `DishSheet.tsx` (CTA `Discuter sur WhatsApp` `h-11`). |
| 11–20 | Hiérarchie visuelle & point focal | Appliquée | `Home.tsx` (titre compact, carte `feature`, grille plats), `Dashboard.tsx` (statut vitrine + graphique `Performance`). |
| 21–30 | Espacement, grille & alignement (base 8/4 px) | Appliquée | Tailwind tokens et échelle `4/8/12/16/24/32` sur `Home.tsx`, `DishSheet.tsx`, `Dishes.tsx`, `VendorShell.tsx`. |
| 31–40 | Couleurs & identité Botanical Prestige | Appliquée | `src/index.css` (`#173D32`, `#102C26`, `#F5F3ED`, `#202522`, `#A9B8A2`, `#B96B45`, `[data-theme="dark"]`). |
| 41–50 | Typographie, composants & accessibilité | Appliquée (partiel Playwright) | `Archivo Black` / `Space Grotesk` / `Work Sans`, `tabular-nums`, `:focus-visible`, `prefers-reduced-motion`, `aria-label`. |
| 51–60 | Compréhension et audit du projet | Appliquée | `PROJECT_MAP.md`, `UX_AUDIT.md`. |
| 61–70 | Architecture & cohérence | Appliquée | Réutilisation de `src/components/ui.tsx`, `src/lib/vendorPrefs.ts`, pas de refonte destructive. |
| 71–80 | Parcours utilisateur & absence de doublons | Appliquée | Bouton `Ouvrir la vitrine` / `Fermer` sans doublon (`Dashboard.tsx`), fermeture `Escape`/backdrop (`VendorShell.tsx`, `ClientShell.tsx`). |
| 81–90 | Expérience client Click & Collect | Appliquée | Règle max 2 plats/vendeur sans filtre (`Home.tsx`), recherche fuzzy, `Discuter sur WhatsApp`, zéro `tel:`. |
| 91–100 | Expérience vendeur | Appliquée | Drawer vendeur (`VendorShell.tsx`), formulaire plat compact & drag-and-drop (`Dishes.tsx`), plat signature (`VendorPage.tsx`). |
| 101–110 | Formulaires & interactions | Appliquée | Libellés explicites, états `Non configuré` sans lien vide (`Help.tsx`, `Subscription.tsx`). |
| 111–120 | Paiements, abonnements & confiance | Appliquée | `VITE_PAYMENT_PHONE` (`Non configuré` si absent), aucun PIN demandé, aucune activation automatique non vérifiée. |
| 121–130 | Sécurité & données | Non applicable (production) | Démo `localStorage` documentée dans `AGENTS.md` et `UX_AUDIT.md` ; Supabase/RLS hors périmètre. |
| 131–140 | Performance & images | Partielle | `src/assets/` contient encore 9 JPEG (`3.8 MB`) ; conversion WebP/CDN à faire. |
| 141–146 | Tests navigateur / captures multi-écrans | Non vérifiée | Pas de run Playwright / capture dans cette session. |
| 147–148 | Contrôle TypeScript & build | Vérifiée à chaque passe | `npx tsc --noEmit` + `npm run build` exit `0`. |
| 149–150 | Compte rendu honnête | Appliquée | Écarts, limites (single-agent, pas de Playwright, JPEG non convertis, pas de backend) explicitement listés. |
