# AGENTS.md — 123go

## Produit
**123go** est une PWA de découverte visuelle de street-food à Ouagadougou. L'utilisateur découvre un plat, ouvre la fiche vendeur, consulte sa localisation et lance Itinéraire (Google Maps). Favoris et avis photo complètent la découverte. Pas de commande, panier, chat ou WhatsApp.

## Règles métier incontournables
- Itinéraire est l'action principale sur la fiche plat et la fiche vendeur.
- Aucun panier, commande, Click & Collect, chat ou CTA WhatsApp.
- Aucun QR code dans le MVP.
- Feed d'accueil en masonry à hauteurs d'images variables; éviter les photos dupliquées entre plats.
- Quartier choisi = filtre effectif des résultats.
- Espace vendeur prioritaire à l'ouverture si connecté en tant que vendeur (`useLaunchRedirect`).
- Abonnement : `1 mois offert`, puis `1 000 F / mois`, sans débit automatique. Ne jamais simuler un paiement réel ni demander de code PIN/OTP.
- Coordonnées de paiement et support lues depuis les variables d'environnement; masquer les blocs non configurés.
- Un seul compte utilisateur pour client et vendeur.

## Direction artistique — Marché vivant V3
- Palette : indigo `#26345A`, indigo profond `#1D2949`, fond minéral `#F4F5F1`, surface `#FFFFFF`, encre `#211F1B`, texte secondaire `#626760`, maïs `#D6A52C`, vert statut `#476B50`, rouge terre `#A43D36`.
- Indigo = actions principales et navigation active. Maïs = accents et étoiles, jamais petit texte sur blanc. Vert = uniquement statuts. Rouge = états négatifs / destructifs.
- Typographie system-ui; aucune police distante. Logo toujours `123go` sans point.
- Pas de mode sombre en V1. Pas de blur, glassmorphism ou dégradés décoratifs.
- Espacements multiples de 4 px; cibles tactiles 44–48 px; rayon 8–10 px pour cartes/boutons.
- Contraste WCAG AA, focus clavier visible et `prefers-reduced-motion`.

## Conventions & sécurité
- TypeScript strict, composants réutilisables dans `src/components/`.
- Ne jamais considérer `localStorage` comme une base de données sécurisée ou partagée.
- Ne pas connecter Supabase, backend ou APK Payment Monitor dans les tâches frontend-only.
- Tous les liens `target="_blank"` doivent porter `rel="noopener noreferrer"`.

## Commandes de vérification
- `npx tsc --noEmit`
- `npm run build`

## Références
- `DESIGN.md` — tokens et règles visuelles.
- `.design/decisions.md` — arbitrages de direction.
- `UX_AUDIT.md` — état de l'audit.
- `PROJECT_MAP.md` — routes et fichiers.

## Définition du travail terminé
Build sans erreur, parcours client vérifiés sur mobile et desktop, et rapport distinguant clairement les éléments vérifiés des éléments encore simulés.
