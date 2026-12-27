# DESIGN.md — Système de design 123go (Botanical Prestige V2.0)

## 1. Palette sémantique (`src/index.css`)
| Rôle | Token | Clair | Sombre |
| --- | --- | --- | --- |
| Marque / Primaire | `--color-forest` (`--color-piment`) | `#173D32` | `#173D32` |
| Marque profonde | `--color-forest-deep` | `#102C26` | `#102C26` |
| Accent chaud / Étoiles / Alerte | `--color-terracotta` (`--color-sahel`) | `#B96B45` | `#B96B45` |
| Secondaire végétal | `--color-sage` | `#A9B8A2` | `#A9B8A2` |
| Fond de page | `--color-bg` | `#F5F3ED` | `#101A17` |
| Surface carte / sheet | `--color-surface` | `#FFFFFF` | `#172520` |
| Texte principal | `--color-ink` | `#202522` | `#F2F0EA` |
| Texte secondaire | `--color-muted` | `#5C635C` | `#A9B8A2` |
| Bordure | `--color-line` | `#DCE0D8` | `#2A3B34` |
| Succès / Ouvert (fond) | `--color-gombo-bg` | `#E7EEE8` | `#1B362B` |
| Fermé / Erreur (fond) | `--color-closed-bg` | `#F2EBE6` | `#35211B` |
| Fermé / Erreur (texte) | `--color-closed-ink` | `#7D3F25` | `#F0B398` |

> **Arbitrage `#E85D04` (DeepSeek)** : non retenu comme couleur primaire globale afin de préserver l'identité **Botanical Prestige**. Le terracotta `#B96B45` assure la touche chaude pour les alertes, le point final du logo et les états d'attention.

## 2. Typographie
- **Logo** : `Archivo Black` (`123go.`).
- **Titres (display)** : `Space Grotesk`, tracking serré (`-0.02em` à `-0.03em`).
- **Interface & corps** : `Work Sans`, `font-variant-numeric: tabular-nums` (`.tabular`) pour les prix, notes et statistiques.
- **Tailles champs** : `16px` minimum sur mobile (`input, select, textarea`) pour éviter le zoom automatique iOS.

## 3. Espacements & rayons
- Grille de référence : `4 / 8 / 12 / 16 / 24 / 32 / 48 px`.
- Rayons : `4px` (badges), `6px` (boutons secondaires / nav), `8px` (boutons principaux / cartes / champs), `12px–16px` (bottom sheets & modales).
- Hauteurs de boutons : `44px` (`h-11`) pour les actions principales mobiles, `40px` (`h-10`) pour les actions secondaires compactes.

## 4. Accessibilité & mouvement
- Focus clavier visible global (`:focus-visible { outline: 2px solid var(--color-forest); outline-offset: 2px; }`).
- Respect strict de `@media (prefers-reduced-motion: reduce)`.
- Couche `.glass-bar` réservée aux éléments flottants (header sticky, bottom nav mobile, bouton favori sur photo).
