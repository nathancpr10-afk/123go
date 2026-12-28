import { useRef, useState } from "react";
import clsx from "clsx";
import { Img } from "./ui";

/**
 * Carrousel de photos d'un plat (jusqu'à 5).
 * - Glisser / défiler horizontalement, un cadre à la fois (snap).
 * - Le point actif s'allonge en douceur et les autres s'estompent.
 * - Toucher un point amène directement à la photo correspondante.
 */
export function PhotoCarousel({
  photos, alt, className, imgClassName, onTap,
}: {
  photos: string[];
  alt: string;
  className?: string;
  imgClassName?: string;
  onTap?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);

  if (photos.length <= 1) {
    return (
      <div className={clsx("h-full w-full", className)} onClick={onTap}>
        <Img src={photos[0]} alt={alt} className={clsx("h-full w-full", imgClassName)} />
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
          const el = e.currentTarget;
          const idx = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1));
          if (idx !== slide) setSlide(idx);
        }}
      >
        {photos.map((src, i) => (
          <div key={i} className="h-full w-full shrink-0 snap-center" onClick={onTap}>
            <Img src={src} alt={`${alt} ${i + 1}`} className={clsx("h-full w-full", imgClassName)} />
          </div>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5" role="tablist" aria-label="Photos du plat">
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
              className="flex h-8 min-w-6 items-center justify-center"
            >
              <span
                className={clsx(
                  "block h-1.5 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.5)] transition-[width,background-color,opacity] duration-300 ease-out",
                  active ? "w-5 bg-white opacity-100" : "w-1.5 bg-white/50 opacity-80"
                )}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
