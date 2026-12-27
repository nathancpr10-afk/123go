# 123go — Système de design V3 « Marché vivant »

## Direction
123go aide les habitants de Ouagadougou à découvrir visuellement un plat, son vendeur et son quartier, puis à s'y rendre. L'interface doit évoquer un marché urbain vivant et organisé : repères nets, photos généreuses, navigation directe, pas une boutique en ligne.

Caractère : direct, vivant, fiable.
Signature : le repère de quartier (nom du quartier + pictogramme de localisation) est présent dans l'en-tête et dans les résultats; les photos sont la matière principale du feed.

## Palette sémantique
| Rôle | Token | Hex | Usage |
|---|---|---|---|
| Primaire | `--color-ink-blue` | `#26345A` | CTA principal, navigation active, focus |
| Primaire pressé | `--color-ink-blue-deep` | `#1D2949` | Pression / hover |
| Fond | `--color-bg` | `#F4F5F1` | Fond général minéral, légèrement froid |
| Surface | `--color-surface` | `#FFFFFF` | Cartes, sheets, champs |
| Surface secondaire | `--color-surface-alt` | `#E9ECE6` | Filtres inactifs, fonds de groupe |
| Texte | `--color-ink` | `#211F1B` | Texte principal |
| Texte secondaire | `--color-muted` | `#626760` | Métadonnées |
| Accent maïs | `--color-maize` | `#D6A52C` | Étoiles, petits repères, accent éditorial; jamais texte fin sur blanc |
| Statut positif | `--color-leaf` | `#476B50` | Ouvert, disponible, vérifié uniquement |
| Statut négatif | `--color-red-earth` | `#A43D36` | Fermé, épuisé, actions destructives |
| Bordure | `--color-line` | `#DDE1D9` | Séparateurs et contours |

Cette palette écarte le couple orange/ivoire et le vert botanique dominant. L'indigo encre est la couleur d'action, le jaune maïs apporte une note locale sans porter de texte de petite taille, et le vert est réservé aux statuts. Le fond est minéral et neutre, pas crème.

Contrastes mesurés : indigo/blanc 12.2:1; encre/fond 15.0:1; feuille/fond 5.5:1; maïs/indigo 5.4:1. Les petits textes respectent au minimum 4.5:1; les grands textes au minimum 3:1.

## Typographie
- Famille unique système : `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Pas de Google Fonts ni de serif décorative.
- Échelle : 12 / 13 / 14 / 16 / 18 / 20 / 24 px.
- Titres d'écran : 20–24 / 700; titre de carte : 14 / 600; prix : 14 / 700; métadonnées : 12 / 400.
- Prix, notes et compteurs en chiffres tabulaires.
- Phrase case, jamais d'eyebrow en capitales.

## Espacement et géométrie
- Base 4 px : 4 / 8 / 12 / 16 / 24 / 32.
- Groupes liés : 8–12 px; entre sections : 24–32 px; marge écran mobile : 16 px.
- Cibles tactiles : 44 × 44 px minimum, idéalement 48 × 48 px; 8 px entre cibles indépendantes.
- Boutons : 44–48 px de haut; principal plein indigo, secondaire contour neutre, tertiaire texte.
- Rayons : 6 px pour chips/badges, 8–10 px pour cartes et boutons, 14–16 px pour sheets. Pas de pilules partout.
- Profondeur : bordures fines; ombre seulement si elle clarifie un élément superposé.

## Règles UX
- Hick : 3 filtres rapides maximum visibles; filtres avancés et tri restent secondaires. Les catégories sont une rangée séparée et horizontale.
- Fitts : cibles tactiles larges, actions importantes en bas ou dans une zone facile à atteindre.
- Divulgation progressive : montrer d'abord plat, prix, vendeur, quartier et disponibilité; détails et avis dans la fiche.
- Une action primaire par écran. Sur une fiche plat/vendeur, l'action primaire est Itinéraire.
- Le feed est un masonry à colonnes avec hauteurs d'images variées; photos distinctes et vraies.
- Le quartier sélectionné filtre réellement les résultats.
- Aucun panier, commande, chat ou WhatsApp comme action centrale.
- Aucun mode sombre pour la V1.
- La couleur ne porte jamais seule une information : ajouter libellé, icône ou texte.
- Respect de `prefers-reduced-motion`, focus clavier visible et contrastes WCAG 2.2 AA.

## États des boutons
- Primaire : fond indigo, texte blanc; pressé en indigo profond.
- Secondaire : fond blanc, contour gris, texte encre.
- Tertiaire : texte indigo, sans fond.
- Destructif : rouge terre, libellé explicite.
- Désactivé : contraste réduit sans rendre le libellé illisible.
