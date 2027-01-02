import { useEffect, useMemo, useState, type ReactNode } from "react";
import { columnsForWidth, distributeIntoColumns } from "../lib/masonry";

/**
 * Masonry « waterfall » : chaque carte garde les proportions naturelles de
 * sa photo (hauteur estimée par le ratio, réservée avant chargement), les
 * colonnes se remplissent au fur et à mesure sans cadre uniforme forcé.
 * 2 colonnes sur mobile, 3 puis 4 sur grand écran.
 */
export function Masonry<T>({ items, heights, renderItem, gapClassName = "gap-3 md:gap-5", columnGapClassName = "gap-5 md:gap-7" }: {
  items: T[];
  /** Hauteur estimée de chaque item, dans les mêmes unités (ratio inverse + texte). */
  heights: number[];
  renderItem: (item: T, index: number) => ReactNode;
  gapClassName?: string;
  columnGapClassName?: string;
}) {
  const [columns, setColumns] = useState(2);
  useEffect(() => {
    const update = () => setColumns(columnsForWidth(window.innerWidth));
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);
  const distribution = useMemo(() => distributeIntoColumns(heights, columns), [heights, columns]);
  if (!items.length) return null;
  return (
    <div className={`flex items-start ${gapClassName}`}>
      {distribution.map((col, c) => (
        <div key={c} className={`flex min-w-0 flex-1 flex-col ${columnGapClassName}`}>
          {col.map((i) => (
            <div key={i} className="masonry-cell min-w-0">{renderItem(items[i], i)}</div>
          ))}
        </div>
      ))}
    </div>
  );
}
