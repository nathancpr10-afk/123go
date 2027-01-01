# Terre cuite, gris et fluidité — rapport local

## Build mesuré

- Fichier : `dist/index.html`
- Taille : **482 994 octets**
- SHA-256 : `d8bedba4a524299b15ec5aeb7e516a248dc2354c64c9e5759ebf248c98198d7c`
- Mesure : Chromium headless via Playwright, viewport **390 × 844**, service worker bloqué.
- Aucun commit, push, déploiement ou publication.

## Changements intégrés

- **Terre cuite `#A34A2A`** remplace le braise vif sur les CTA, l’indicateur actif de navigation et les grands accents ; survol `#873A20`.
- **Gris neutres** : fond `#F4F4F2`, surfaces secondaires `#E9E9E6`, bordures `#D8D8D4`, champs `#C9C9C4`, texte secondaire `#626262`.
- **Liquid glass** en mode normal : quai gris translucide avec flou 24 px, CTA avec flou 18 px et reflet, commandes photo gris foncé avec flou 12 px.
- Texte blanc **`#FFFFFF`** sur les CTA terre cuite : contraste **5,882:1**. Le gris secondaire sur fond gris atteint **5,539:1**.
- Safran **`#E8AD24`** reste réservé aux notes, favoris, sélections et petits repères ; les pastilles de statut utilisent le Safran foncé **`#8A5E0B`**.
- Les interrupteurs fonctionnels restent **vert `#1F7A3D` si actifs et gris `#D8D8D4` si inactifs**.
- Le « 404 » utilise la terre cuite et retrouve sa taille **72 px**.
- Manifeste PWA et couleur de thème alignés sur **`#F4F4F2`**.
- Les animations du fil restent en `transform`/`opacity` ; le shimmer utilise `translate3d`.

## Mesures de défilement et transitions

Les frames mobiles sont celles où `scrollY` change réellement. Le snap `y mandatory` est conservé. La passe isolée finale ne présente aucune frame au-dessus de 20 ms.

| Scénario | Mode | Frames | Frames mobiles | FPS | Médiane | p95 | Max | > 20 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Une roulette 500 px | normal | 19 | 9 | 59,99 | 16,7 ms | 16,7 ms | 16,7 ms | 0 |
| Cinq roulettes 500 px | normal | 88 | 45 | 60 | 16,7 ms | 16,8 ms | 16,8 ms | 0 |
| Transition de l’indicateur du quai | normal | 41 | — | 59,99 | 16,7 ms | 16,7 ms | 16,7 ms | 0 |
| Ouverture de la fiche plat | normal | 42 | — | 60 | 16,7 ms | 16,7 ms | 16,8 ms | 0 |
| Une roulette 500 px | `data-lite` | 18 | 9 | 60 | 16,7 ms | 16,7 ms | 16,7 ms | 0 |
| Cinq roulettes 500 px | `data-lite` | 87 | 45 | 60 | 16,7 ms | 16,7 ms | 16,8 ms | 0 |
| Chargement d’image retardée | normal | 42 | — | 60,01 | 16,7 ms | 16,8 ms | 16,8 ms | 0 |

Dans les cinq roulettes, le défilement réel va de **0 à 4 220 px**, avec recalage snap à **844 px** par écran. Ce sont des résultats Lab locaux, pas une garantie pour tous les appareils.

## Chargements, économie de données et accessibilité

- **Normal** : 6 squelettes au départ, shimmer `skeleton-shimmer`, 35 positions distinctes pendant le chargement, 12 valeurs d’opacité pour le fondu, frame max **16,8 ms**.
- **`data-lite`** : shimmer masqué (`display: none`), quai gris opaque sans flou ; le fondu des images reste mesuré à **0,18 s**.
- **Mouvement réduit, sans `data-lite`** : shimmer masqué, flous du quai/CTA retirés, transition d’image **0,00001 s**, aucune animation persistante à la fin.
- Dix routes auditées : **0 ancien orange vif détecté**, **0 texte sombre sur CTA terre cuite**.
- Le fond calculé est **`rgb(244, 244, 242)`** ; le texte principal est **`rgb(36, 36, 36)`**.
- « 404 » : terre cuite **`rgb(163, 74, 42)`**, **72 px**, aucun débordement horizontal de 240 à 1280 px.
- Point du wordmark : Safran foncé **`rgb(138, 94, 11)`**.
- Filtres sélectionnés : Safran pâle avec texte charcoal ; interrupteur inactif mesuré en **`rgb(216, 216, 212)`**.

## Vérifications fonctionnelles

- Typecheck, lint syntaxique, `node --check` et `git diff --check` : réussis.
- Tests unitaires : **3/3**.
- Scénarios UX/partage : **6/6**.
- Parcours E2E : **13/13**, `erreurs JS []`.
- Audit qualité local : **30/30**.
- Audit ciblé des dix routes : aucune couleur orange vif historique et aucun mauvais texte sur terre cuite.

## Limites

- Pas de vrai téléphone, lecteur d’écran ou INP terrain.
- Les images paresseuses sous le viewport restent attendues non chargées ; le cas retardé teste explicitement le chargement.
- Les mesures headless peuvent varier ; la passe de répétition finale est celle consignée ici.
- Rapport détailé : `performance-vivid.json`.
