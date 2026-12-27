import { Star } from "lucide-react";
import clsx from "clsx";
import type { CatalogDish } from "../lib/catalog";
import { fcfa } from "../lib/format";
import { categoryLabel } from "../data/categories";
import { useStore } from "../store/store";
import { setQuery } from "../lib/router";
import { FavButton, Img, Verified } from "./shared";

function StatusLabel({ item }: { item: CatalogDish }) {
  if (!item.dish.available) {
    return (
      <span className="inline-flex items-center gap-1 rounded-[4px] bg-closed-bg px-1.5 py-0.5 text-[11px] font-semibold text-closed-ink">
        Épuisé
      </span>
    );
  }
  if (!item.open) {
    return (
      <span className="inline-flex items-center gap-1 rounded-[4px] bg-closed-bg px-1.5 py-0.5 text-[11px] font-semibold text-closed-ink">
        Fermé
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-[4px] bg-gombo-bg px-1.5 py-0.5 text-[11px] font-semibold text-gombo">
      <span className="size-1.5 rounded-full bg-gombo" aria-hidden />
      Ouvert
    </span>
  );
}

export function DishCard({ item, variant = "card" }: { item: CatalogDish; variant?: "card" | "feature" | "wide" }) {
  const { toggleFavDish, favorites } = useStore();
  const { dish, vendor, rating } = item;
  const fav = favorites.dishes.includes(dish.id);
  const dim = !dish.available;
  const open = () => setQuery("plat", dish.id);
  const catText = categoryLabel(dish.category);

  if (variant === "feature") {
    return (
      <article
        onClick={open}
        className="group cursor-pointer overflow-hidden rounded-[8px] border-[1.5px] border-ink bg-surface transition-colors active:scale-[0.995]"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
          <Img src={dish.photo} alt={dish.name} className="size-full [&_img]:transition-transform [&_img]:duration-300 group-hover:[&_img]:scale-[1.02]" />
          <span className="absolute left-2.5 top-2.5 rounded-[10px] bg-[#0A0806]/80 px-2 py-0.5 text-[11px] font-semibold text-white">
            {catText}
          </span>
          <FavButton active={fav} label={dish.name} onClick={() => toggleFavDish(dish.id)} className="absolute right-2.5 top-2.5 size-8" />
        </div>
        <div className="px-3 py-2.5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display truncate text-[17px] font-bold leading-tight tracking-[-0.02em] text-ink">
              <button className="text-left decoration-piment underline-offset-2 group-hover:underline" onClick={open}>
                {dish.name}
              </button>
            </h3>
          </div>
          {/* Règle 109 : prix en accent, sous le titre, jamais à droite. */}
          <p className="mt-0.5 text-[16px] font-bold text-piment tabular">{fcfa(dish.price)}</p>
          <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-line pt-1.5 text-[11.5px]">
            <span className="inline-flex min-w-0 items-center gap-1 truncate font-semibold text-ink">
              <span className="truncate">{vendor.name}</span>
              {vendor.verified && <Verified className="size-3.5 shrink-0" />}
              <span className="truncate text-muted">· {vendor.quartier}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {rating.count > 0 && (
                <span className="inline-flex items-center gap-0.5 font-semibold text-ink tabular">
                  <Star size={11} className="fill-sahel text-sahel" />
                  {rating.avg.toFixed(1)}
                </span>
              )}
              <StatusLabel item={item} />
            </span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "wide") {
    return (
      <article
        onClick={open}
        className="group col-span-2 grid cursor-pointer grid-cols-5 overflow-hidden rounded-[8px] border border-ink/25 bg-surface transition-colors hover:border-ink active:scale-[0.99]"
      >
        <div className="relative col-span-2 overflow-hidden bg-sand">
          <Img
            src={dish.photo}
            alt={dish.name}
            className={clsx("size-full min-h-[112px] [&_img]:transition-transform [&_img]:duration-300 group-hover:[&_img]:scale-[1.03]", dim && "[&_img]:grayscale-[0.7]")}
            fallbackLabel="Photo"
          />
          <span className="absolute left-2 top-2 rounded-[10px] bg-[#0A0806]/80 px-2 py-0.5 text-[11px] font-semibold text-white">
            {catText.split(" ")[0]}
          </span>
        </div>
        <div className="col-span-3 flex flex-col justify-between p-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display line-clamp-2 text-[15px] font-bold leading-snug text-ink">
                <button className="text-left" onClick={open}>{dish.name}</button>
              </h3>
              <FavButton active={fav} label={dish.name} onClick={() => toggleFavDish(dish.id)} className="size-7 shrink-0" />
            </div>
            <p className="mt-1 text-[16px] font-bold text-piment tabular">{fcfa(dish.price)}</p>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-1.5 text-[11px]">
            <p className="truncate font-medium text-muted">
              <span className="font-semibold text-ink">{vendor.name}</span> · {vendor.quartier}
            </p>
            <span className="flex shrink-0 items-center gap-1">
              {rating.count > 0 && (
                <span className="inline-flex items-center gap-0.5 font-semibold text-ink tabular">
                  <Star size={10} className="fill-sahel text-sahel" />
                  {rating.avg.toFixed(1)}
                </span>
              )}
              <StatusLabel item={item} />
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={open}
      className="group flex cursor-pointer flex-col overflow-hidden transition-transform active:scale-[0.985]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-sand">
        <Img
          src={dish.photo}
          alt={dish.name}
          className={clsx("size-full [&_img]:transition-transform [&_img]:duration-300 group-hover:[&_img]:scale-[1.03]", dim && "[&_img]:grayscale-[0.7]")}
          fallbackLabel="Photo"
        />
        <span className="absolute left-2 top-2 rounded-[10px] bg-[#0A0806]/80 px-2 py-0.5 text-[11px] font-semibold text-white">
          {catText.split(" ")[0]}
        </span>
        <FavButton active={fav} label={dish.name} onClick={() => toggleFavDish(dish.id)} className="absolute right-2 top-2 size-8" />
      </div>
      <div className="flex flex-col gap-0.5 px-0.5 py-2">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate text-[13.5px] font-bold leading-tight text-ink">
            <button className="text-left" onClick={open}>{dish.name}</button>
          </h3>
          <p className="shrink-0 text-[13.5px] font-bold text-piment tabular">{fcfa(dish.price)}</p>
        </div>
        <div className="flex items-center justify-between gap-1.5 text-[11px]">
          <p className="truncate font-medium text-muted">
            <span className="text-ink">{vendor.name}</span> · {vendor.quartier}
          </p>
          <span className="flex shrink-0 items-center gap-1">
            {rating.count > 0 && (
              <span className="inline-flex items-center gap-0.5 font-semibold text-ink tabular">
                <Star size={10} className="fill-sahel text-sahel" />
                {rating.avg.toFixed(1)}
              </span>
            )}
            {(!dish.available || !item.open) && <StatusLabel item={item} />}
          </span>
        </div>
      </div>
    </article>
  );
}
