# DESIGN.md — 123go « L'étal »

Palette et règles du cahier des charges maître (31/12). Jetons : `@theme` dans `src/index.css`. Clair uniquement.

- Orange `#E85D04` / `#C94A02` : actions et prix. Crème `#FBF7F0`, blanc, `#F4EDE4`. Texte `#1C1917` / `#6B625A`. Vert : statuts positifs. Rouge : erreurs.
- Écart signalé : blanc sur `#E85D04` = 3,5:1 ; les boutons à petit texte utilisent `#C94A02` (4,7:1), les petits prix `#B34400`.
- Signatures : l'auvent festonné (`.auvent`) et l'étiquette de prix percée (`.etiquette`). Mosaïque de photos, envies en assiettes rondes.
- Police système. Aplats, pas de dégradé, pas de flou. Rayons 8, 12, 16, 999.
- Cibles tactiles 44 px. Animations courtes, `prefers-reduced-motion` respecté.
