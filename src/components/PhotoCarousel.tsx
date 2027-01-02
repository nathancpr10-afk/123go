import { useEffect, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Img } from "./ui";

/**
 * Carrousel de photos d'un plat (jusqu'à 5).
 * - Glisser / défiler horizontalement, un cadre à la fois (snap).
 * - Le point actif s'allonge en douceur et les autres s'estompent.
 * - Toucher un point amène directement à la photo correspondante.
 */
export function PhotoCarousel({
  photos, alt, className, imgClassName, onTap, feed = false, ambient = false, focal, fit = "contain", priority = false,
}: {
  photos: string[];
  alt: string;
  className?: string;
  imgClassName?: string;
  onTap?: () => void;
  feed?: boolean;
  ambient?: boolean;
  focal?: { x: number; y: number };
  fit?: "contain" | "cover";
  priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const rafRef = useRef(0);
  const photoKey = `${alt}\u0000${photos.join("\u0000")}`;

  // Un nouveau plat repart toujours de sa première photo, sans conserver
  // l'index ou la position horizontale de l'ancien carrousel.
  useLayoutEffect(() => {
    setSlide(0);
    const el = ref.current;
    if (!el) return;
    const previous = el.style.scrollBehavior;
    el.style.scrollBehavior = "auto";
    el.scrollLeft = 0;
    el.style.scrollBehavior = previous;
  }, [photoKey]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  if (photos.length <= 1) {
    return (
      <div className={clsx("h-full w-full", className)} onClick={onTap}>
        <Img src={photos[0]} alt={alt} className={clsx("h-full w-full", imgClassName)} feed={feed} ambient={ambient} focal={focal} fit={fit} priority={priority} />
      </div>
    );
  }

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setSlide(i);
  };

  return (
    <div className={clsx("relative h-full w-full", className)}>
      <div
        ref={ref}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(e) => {
          // Au plus un recalcul par image (requestAnimationFrame) pendant le glisser.
          if (rafRef.current) return;
          const el = e.currentTarget;
          rafRef.current = requestAnimationFrame(() => {
            rafRef.current = 0;
            const idx = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1));
            setSlide((prev) => (prev === idx ? prev : idx));
          });
        }}
      >
        {photos.map((src, i) => (
          <div key={i} className="h-full w-full shrink-0 snap-center" onClick={onTap}>
            <Img src={src} alt={`${alt} ${i + 1}`} className={clsx("h-full w-full", imgClassName)} feed={feed} ambient={ambient} focal={focal} fit={fit} priority={priority && i === 0} />
          </div>
        ))}
      </div>

      {/* Petite barre translucide : visible sur toutes les photos (même claires),
          sans cacher la photo ; seul le bouton capte le toucher. */}
      <div className="carousel-points pointer-events-none absolute inset-x-0 bottom-2.5 flex items-center justify-center" role="tablist" aria-label="Photos du plat">
        <div className="flex items-center gap-1.5 rounded-full bg-black/35 px-2 py-1">
          {photos.map((_, i) => {
            const active = i === slide;
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Photo ${i + 1} sur ${photos.length}`}
                onClick={(e) => { e.stopPropagation(); goTo(i); }}
                className="pointer-events-auto flex h-7 min-w-5 items-center justify-center"
              >
                <span
                  className={clsx(
                    "block h-[5px] rounded-full transition-[width,background-color,opacity] duration-300 ease-out",
                    active ? "w-4 bg-white opacity-100" : "w-[5px] bg-white/55 opacity-85"
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
