# UX_AUDIT.md — Audit UX/UI et arbitrages DeepSeek

## Problèmes identifiés & gravité
| Gravité | Écran / Composant | Problème | Décision / Statut |
| --- | --- | --- | --- |
| **Critique** | `Help.tsx` | Mention de « commander » et « Appeler » ; liens vides si `VITE_SUPPORT_*` absent | **Corrigé** : état `Non configuré` sans lien vide, FAQ Click & Collect + « Discuter sur WhatsApp ». |
| **Critique** | `Dashboard.tsx` | Bouton/Switch d'ouverture en contradiction avec l'horaire réel et libellé `Ouvert/Fermé` dupliqué | **Corrigé** : bouton explicite `Ouvrir la vitrine` / `Fermer` synchronisé à `forceClosed`. |
| **Important** | `DishSheet.tsx` | Libellé `WhatsApp` seul peu explicite pour un utilisateur découvrant le Click & Collect | **Corrigé** : `Discuter sur WhatsApp` (message prérempli). |
| **Important** | `ClientShell.tsx` | Sélecteur de quartier en `<select>` natif peu cohérent visuellement sur mobile | **À corriger dans cette passe** : remplacer par un bottom sheet personnalisé accessible (`Escape`, `aria-label`, coche active). |
| **Important** | `Home.tsx` | Titre principal un peu grand sur petits écrans mobile (repousse légèrement les plats) | **À corriger dans cette passe** : compacter le titre (`text-[24px] md:text-[32px]`) et les marges verticales. |
| **Moyen** | `src/assets/` | 9 photos JPEG locales (`3.8 MB`) gonflent le bundle single-file | **Restant** : conversion WebP / hébergement Supabase Storage CDN en production. |
| **Moyen** | Sécurité / Backend | Données et auth dans `localStorage`, aucun serveur connecté | **Hors périmètre** (frontend-only), documenté honnêtement. |
| **Cosmétique** | `Subscription.tsx` | Coordonnées de paiement `Non configuré` tant que `VITE_PAYMENT_PHONE` n'est pas fourni | **Conforme** (règle #114–116). |

## Décisions DeepSeek
- **Grille `Home.tsx`** : CSS Grid responsive (`grid-cols-2 md:grid-cols-3 lg:grid-cols-4` avec cartes `wide` rythmiques) retenue plutôt que masonry JS pour préserver l'ordre DOM, l'accessibilité et la stabilité du rendu.
- **Accent `#E85D04`** : non retenu globalement afin de préserver **Botanical Prestige** (`#173D32` + `#B96B45`).
- **Mode sombre** : conservé car complet (`data-theme="dark"`, `localStorage["123go:theme"]`, `prefers-color-scheme: dark`).
- **Logo** : uniformisé en `123go.` (`Archivo Black`).
