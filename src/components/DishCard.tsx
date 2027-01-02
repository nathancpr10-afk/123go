import { memo } from "react";
import { Star } from "./icons";
import clsx from "clsx";
import type { CatalogDish } from "../lib/catalog";
import { fcfa } from "../lib/format";
import { dishCategoryLabel } from "../data/categories";
import { useStore } from "../store/store";
import { setQuery } from "../lib/router";
import { FavButton, Img } from "./shared";
import { dishPhotoRatio } from "../lib/photoRatio";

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

/** Carte plat unique, la même partout (favoris, récents, découvertes). */
export const DishCard = memo(function DishCard({ item }: { item: CatalogDish }) {
  const { toggleFavDish, favorites } = useStore();
  const { dish, vendor, rating } = item;
  const fav = favorites.dishes.includes(dish.id);
  const dim = !dish.available;
  const open = () => setQuery("plat", dish.id);
  const catText = dishCategoryLabel(dish);

  return (
    <article
      onClick={open}
      className="group flex cursor-pointer flex-col overflow-hidden transition-transform active:scale-[0.985]"
    >
      <div className="relative w-full overflow-hidden rounded-[8px] bg-sand">
        <Img
          src={dish.photo}
          alt={dish.name}
          ratio={dishPhotoRatio(dish)}
          focal={dish.photoFocal}
          className={clsx("size-full", dim && "[&_img]:grayscale-[0.7]")}
          fallbackLabel="Photo"
        />
        <span className="absolute left-2 top-2 rounded-[10px] glass-photo px-2 py-0.5 text-[11px] font-semibold text-white">
          {dish.customCategory?.trim() ? catText : catText.split(" ")[0]}
        </span>
        <FavButton active={fav} label={dish.name} onClick={() => toggleFavDish(dish.id)} className="absolute right-2 top-2 size-8" />
      </div>
      <div className="flex flex-col gap-0.5 px-0.5 py-2">
        <div className="flex flex-col gap-0.5">
          <h3 className="truncate text-[13.5px] font-bold leading-tight text-ink">
            <button className="-my-2 py-2 text-left" onClick={open}>{dish.name}</button>
          </h3>
          <p className="shrink-0 text-[13.5px] font-bold text-price tabular">{fcfa(dish.price)}</p>
        </div>
        <div className="flex items-center justify-between gap-1.5 text-[11px]">
          <p className="truncate font-medium text-muted">
            <span className="text-ink">{vendor.name}</span> · {vendor.quartier}
          </p>
          <span className="flex shrink-0 items-center gap-1">
            {rating.count > 0 && (
              <span className="inline-flex items-center gap-0.5 font-semibold text-ink tabular">
                <Star size={10} className="fill-star text-star" />
                {rating.avg.toFixed(1).replace(".0", "").replace(".", ",")}
              </span>
            )}
            {(!dish.available || !item.open) && <StatusLabel item={item} />}
          </span>
        </div>
      </div>
    </article>
  );
});
