/**
 * Masonry « waterfall » : les cartes sont placées dans la colonne la plus
 * courte, hauteur estimée depuis le ratio naturel de leur photo.
 * Aucune image n’est forcée dans un rectangle uniforme : chaque carte garde
 * ses proportions, et l’ordre de lecture reste proche de l’ordre du flux.
 */

/** Nombre de colonnes selon la largeur d’écran : 2 sur mobile, plus sur grand écran. */
export function columnsForWidth(width: number): number {
  if (width < 768) return 2;
  if (width < 1024) return 3;
  return 4;
}

/**
 * Répartit les index dans `columnCount` colonnes en remplissant toujours
 * la colonne la plus courte (glouton, stable). `heights[i]` est la hauteur
 * estimée de l’item i dans les mêmes unités pour toutes les cartes.
 */
export function distributeIntoColumns(heights: number[], columnCount: number): number[][] {
  const cols = Math.max(1, Math.floor(columnCount) || 1);
  const columns: number[][] = Array.from({ length: cols }, () => []);
  const totals = new Array<number>(cols).fill(0);
  heights.forEach((h, index) => {
    let shortest = 0;
    for (let c = 1; c < cols; c += 1) if (totals[c] < totals[shortest]) shortest = c;
    columns[shortest].push(index);
    totals[shortest] += Number.isFinite(h) && h > 0 ? h : 1;
  });
  return columns;
}
