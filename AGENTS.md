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

## Direction artistique (Terre cuite, safran et gris — thème clair effectif)
- Palette effective : fond gris `#F4F4F2`, surfaces `#FFFFFF`, texte principal `#242424`, texte secondaire gris `#626262`, terre cuite `#A34A2A`, safran `#E8AD24`. Le Safran foncé `#8A5E0B` est réservé aux petits textes sur blanc.
- Terre cuite pour les actions principales et les grands accents ; Safran pour les notes, favoris, sélections et petits détails. Les anciens tokens sombres ou le braise vif de `src/index.css` ne doivent pas être restaurés.
- Les interrupteurs fonctionnels restent vert `#1F7A3D` si actifs et gris `#D8D8D4` si inactifs, conformément à la règle prioritaire de `RELAIS.md`.
- Boutons : un seul bouton plein par écran (action principale) ; les autres sont en contour ou en verre gris. Le texte des CTA terre cuite est blanc pour conserver un contraste AA.
- Typographie : police d'affichage pour les titres, police de corps pour l'interface, `tabular-nums` pour les prix (`1 500 F`).
- Liquid glass ciblé sur le quai, les actions principales et les commandes photo, avec des gris translucides. Pas de flou général sur les cartes, les champs ou les feuilles. `data-lite` et `prefers-reduced-motion` retirent les effets coûteux.
- Les règles fonctionnelles et les priorités utilisateur de `RELAIS.md` restent prioritaires.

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
