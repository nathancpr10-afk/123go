> **Lire d'abord [RELAIS.md](RELAIS.md)** : état actuel et coordination entre assistants.

# AGENTS.md — 123go

## Produit
**123go** est une PWA de découverte culinaire locale en **Click & Collect** au Burkina Faso (Ouagadougou). Pas de panier, pas de livraison, pas de commande intégrée, pas de chat interne.

## Règles métier incontournables
- Contact client → vendeur exclusivement via **WhatsApp** (`Discuter sur WhatsApp`, message prérempli). Aucun lien `tel:` ni appel téléphonique classique.
- Aucun QR code dans le MVP.
- Flux d'accueil sans filtre : maximum **2 plats par vendeur** ; catalogue complet visible sur la vitrine du vendeur.
- Espace vendeur prioritaire à l'ouverture si connecté en tant que vendeur (`useLaunchRedirect`).
- Navigation vendeur : rail latéral sur desktop, barre du bas sur mobile (Boutique, Stats, Compte).
- Réorganisation des plats par glisser-déposer (sans boutons fléchés `↑`/`↓`).
- Abonnement : **gratuit pendant le lancement, jusqu'à nouvel ordre** (`LAUNCH_FREE` dans `src/lib/config.ts`) ; aucune boutique n'expire et le prix n'est pas affiché. Il reste dans le système (`1 000 F / mois`), sans débit automatique. Ne jamais simuler un paiement réel ni demander de code PIN/OTP.
- Coordonnées de paiement et de support lues depuis `VITE_PAYMENT_PHONE`, `VITE_SUPPORT_PHONE`, `VITE_SUPPORT_EMAIL` ; afficher `Non configuré` si absentes.
- Un seul compte utilisateur pour client et vendeur.

## Direction artistique (Braise et safran)
- Couleurs : fond sombre `#0C0907`, accent principal `#FF7A33` (orange), accent profond `#E85D04`, braise `#C23B06`, safran `#F0B45C`. Le vert (`#3FA774`) est réservé aux états (ouvert, succès), jamais à la décoration.
- Boutons : un seul bouton plein par écran (action principale) ; les autres sont en contour.
- Typographie : police d'affichage pour les titres, police de corps pour l'interface, `tabular-nums` pour les prix (`1 500 F`).
- Mode sombre : piloté par `data-theme="dark"` sur `<html>` (`localStorage["123go:theme"]`).
- `.glass-bar` réservé aux couches flottantes (header, bottom nav, bouton favori sur image). Pas de `backdrop-filter` sur les cartes ni les boutons.

## Conventions & sécurité
- TypeScript strict, composants réutilisables dans `src/components/`.
- Ne jamais considérer `localStorage` comme une base de données sécurisée ou partagée.
- Ne pas connecter Supabase, backend, `/admin` ou APK Payment Monitor dans les tâches frontend-only.
- Tous les liens `target="_blank"` doivent porter `rel="noopener noreferrer"`.

## Commandes de vérification
- `npx tsc --noEmit` — vérification des types.
- `npm run build` — build de production (`dist/index.html`).
- `cp dist/index.html preview.html` — mise à jour de l'aperçu local.

## Références
- `DESIGN.md` — tokens et système visuel.
- `UX_AUDIT.md` — audit UX/UI et arbitrages DeepSeek.
- `PROJECT_MAP.md` — cartographie des fichiers et routes.
- `QUALITY_CHECKLIST.md` — contrôles de qualité et 150 règles.
- `IMPLEMENTATION_PLAN.md` — état d'avancement.

## Définition du travail terminé
`npx tsc --noEmit` et `npm run build` passent sans erreur, les modifications réelles sont vérifiées, et le compte rendu distingue clairement ce qui est vérifié de ce qui ne l'est pas (ex. backend/Supabase non connectés).
