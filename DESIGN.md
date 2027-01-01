# DESIGN.md — Terre cuite, safran et gris

Source de vérité effective : `src/palette-braise-safran.css`, chargée en dernier dans
`src/main.js`, avec les styles ciblés de `src/targeted-glass.css`. Les anciens tokens de
`src/index.css` et la copie compilée `src/braise-safran.css` restent dans l'historique ;
ils ne définissent pas la palette visible actuelle. Thème clair.

| Rôle | Valeur |
| --- | --- |
| Fond | `#F4F4F2` (gris neutre très clair) |
| Surface / carte | `#FFFFFF` |
| Texte principal | `#242424`, charcoal profond `#171717` |
| Texte secondaire | `#626262` |
| Bordure / champ | `#D8D8D4` / `#C9C9C4` |
| Surface secondaire | `#E9E9E6` |
| Terre cuite | `#A34A2A` |
| Action principale | fond `#A34A2A`, texte blanc `#FFFFFF`, survol `#873A20` |
| Liquid glass | quai gris translucide avec flou 24 px ; CTA avec flou 18 px et reflet |
| Safran | `#E8AD24` |
| Safran pour petits textes | `#8A5E0B` (contraste AA sur blanc) |
| Ouvert / disponible | texte gris/charcoal sur fond Safran pâle |
| Fermé / erreur | terre cuite sur fond terre cuite pâle |
| Interrupteurs fonctionnels | vert `#1F7A3D` si actif, gris `#D8D8D4` si inactif |

## Règles
- Police : Plus Jakarta Sans, avec repli système ; `tabular-nums` pour les prix.
- Cibles tactiles : 44 px minimum.
- Un seul bouton plein par écran ; les autres en contour ou en verre gris.
- Terre cuite pour les actions principales et les grands accents ; Safran pour les notes,
  favoris, sélections et petits repères. Le texte des CTA terre cuite est blanc :
  contraste **5,88:1** sur `#A34A2A`.
- Le verre est ciblé sur le quai, les actions principales et les commandes photo ; pas de
  flou général sur les cartes, les champs ou les feuilles. En mode `data-lite`, les flous
  et le shimmer sont retirés.
- Animations courtes en `transform`/`opacity`, sans animation de layout sur le fil.
  Une animation de `transform` utilise `animation-fill-mode: backwards`, sinon les
  éléments `position: fixed` restent enfermés dans le bloc animé.
- `prefers-reduced-motion` et le mode économie de données conservent le contenu et la
  lisibilité, sans animation inutile.
