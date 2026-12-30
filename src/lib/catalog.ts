import { useMemo } from "react";
import { useStore } from "../store/store";
import { useGeo } from "../store/geo";
import { haversineKm } from "./geo";
import { isPublic, ratingOf } from "./selectors";
import { openStatus } from "./hours";
import type { Dish, Vendor } from "./types";

export interface CatalogDish {
  dish: Dish;
  vendor: Vendor;
  rating: { avg: number; count: number };
  open: boolean;
  km: number | null;
}

/** Plats publics (vendeur à l'abonnement actif) enrichis du vendeur, de la note et de la distance. */
export function useCatalog(): CatalogDish[] {
  const { db } = useStore();
  const { pos } = useGeo();
  return useMemo(() => {
    const vendors = new Map(db.vendors.filter(isPublic).map((v) => [v.id, v]));
    const ratings = new Map<string, { avg: number; count: number }>();
    return db.dishes
      .filter((d) => vendors.has(d.vendorId) && !d.archived)
      .map((dish) => {
        const vendor = vendors.get(dish.vendorId)!;
        if (!ratings.has(vendor.id)) ratings.set(vendor.id, ratingOf(db.reviews, vendor.id));
        return {
          dish, vendor, rating: ratings.get(vendor.id)!, open: openStatus(vendor).open,
          km: pos ? haversineKm(pos, vendor) : null,
        };
      });
  }, [db, pos]);
}
