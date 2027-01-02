import { useEffect, useRef, useState } from "react";
import type { CatalogDish } from "../lib/catalog";
import { TikTokCard } from "./TikTokCard";

/**
 * Fil vertical façon TikTok : une carte plein écran par écran, scroll snap
 * obligatoire, avec indicateur de pagination (points + compteur).
 * Sur téléphone uniquement (le desktop garde la colonne dans Home.tsx).
 * Dimensions : la zone de scroll fait 100dvh moins les barres haute et
 * basse (compteur + pagination + zone du quai), soit environ 116 px.
 */
export function TikTokFeed({ items }: { items: CatalogDish[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(0);

  // IntersectionObserver : détecte la carte qui occupe le centre de l'écran.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root || items.length === 0) return;
    const sections = sectionsRef.current.filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const idx = Number((entry.target as HTMLElement).dataset.idx);
            if (!Number.isNaN(idx)) setActive(idx);
          }
        });
      },
      { root, threshold: [0.5, 0.6, 0.75] }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const goTo = (i: number) => {
    const el = sectionsRef.current[i];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="tiktok-feed">
      {/* Barre de position discrète en haut */}
      <div className="tiktok-bar" aria-label={`Plat ${active + 1} sur ${items.length}`}>
        <span className="tiktok-count">{active + 1}</span>
        <span className="tiktok-total">/ {items.length}</span>
      </div>

      <div ref={scrollRef} className="tiktok-scroll">
        {items.map((item, i) => (
          <div
            key={item.dish.id}
            data-idx={i}
            ref={(el) => { sectionsRef.current[i] = el; }}
            className="tiktok-item"
          >
            <TikTokCard item={item} />
          </div>
        ))}
      </div>

      {/* Pagination : points en bas, clique pour aller à la carte */}
      <div className="tiktok-bar">
        {items.map((item, i) => (
          <button
            key={item.dish.id}
            type="button"
            className="tiktok-dot"
            style={{ width: active === i ? 20 : 6, backgroundColor: active === i ? "#fff" : "rgba(255,255,255,.45)" }}
            aria-label={`Aller à « ${item.dish.name} »`}
            aria-current={active === i}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  );
}
