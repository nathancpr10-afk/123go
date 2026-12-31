# DESIGN.md — Braise et safran

Source de vérité des couleurs : `@theme` dans `src/index.css`. Thème sombre unique.

| Rôle | Valeur |
| --- | --- |
| Fond | `#0C0907` |
| Surface | `#1B1613` |
| Texte | `#F7F2EA` |
| Texte secondaire | `#A39A90` |
| Bordure | `#332B25` |
| Accent | `#FF7A33` |
| Action principale | `#E85D04` (pressé `#C94A02`) |
| Safran | `#F0B45C` |
| Ouvert / succès (jamais décoratif) | `#3FA774` |
| Fermé / erreur | `#E5484D` sur `#2A1214` |

## Règles
- Police : Plus Jakarta Sans, avec repli système ; `tabular-nums` pour les prix.
- Cibles tactiles : 44 px minimum.
- Un seul bouton plein par écran ; les autres en contour.
- Aplats : pas de dégradé décoratif ni d'ombre colorée.
- Animations courtes. Une animation de `transform` utilise `animation-fill-mode: backwards`,
  sinon les éléments `position: fixed` restent enfermés dans le bloc animé.
