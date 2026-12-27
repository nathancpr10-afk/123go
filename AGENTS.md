# AGENTS.md — 123go

## Produit
**123go** est une PWA de découverte culinaire locale en **Click & Collect** au Burkina Faso (Ouagadougou). Pas de panier, pas de livraison, pas de commande intégrée, pas de chat interne.

## Règles métier incontournables
- Contact client → vendeur exclusivement via **WhatsApp** (`Discuter sur WhatsApp`, message prérempli). Aucun lien `tel:` ni appel téléphonique classique.
- Aucun QR code dans le MVP.
- Flux d'accueil sans filtre : maximum **2 plats par vendeur** ; catalogue complet visible sur la vitrine du vendeur.
- Espace vendeur prioritaire à l'ouverture si connecté en tant que vendeur (`useLaunchRedirect`).
- Navigation vendeur : rail latéral sur desktop, drawer rétractable sur mobile (pas de bottom nav mobile vendeur).
- Réorganisation des plats par glisser-déposer (sans boutons fléchés `↑`/`↓`).
- Abonnement : `1 mois offert`, puis `1 000 F / mois`, sans débit automatique. Ne jamais simuler un paiement réel ni demander de code PIN/OTP.
- Coordonnées de paiement et de support lues depuis `VITE_PAYMENT_PHONE`, `VITE_SUPPORT_PHONE`, `VITE_SUPPORT_EMAIL` ; afficher `Non configuré` si absentes.
- Un seul compte utilisateur pour client et vendeur.

## Direction artistique (Botanical Prestige V2.0)
- Couleurs : `#173D32` (forest), `#102C26` (forest-deep), `#F5F3ED` (ivory bg), `#202522` (charcoal ink), `#A9B8A2` (sage), `#FFFFFF` (surface), `#B96B45` (terracotta).
- Typographie : `Archivo Black` (logo), `Space Grotesk` (titres), `Work Sans` (interface/corps), `tabular-nums` pour les prix (`1 500 F`).
- Mode sombre : piloté par `data-theme="dark"` sur `<html>` (`localStorage["123go:theme"]`).
- `.glass-bar` réservé aux couches flottantes (header, bottom nav, bouton favori sur image).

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
