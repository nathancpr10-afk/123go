import type { CategoryId } from "../lib/types";
import { norm } from "../lib/format";

export const CATEGORIES: { id: CategoryId; label: string; short: string }[] = [
  { id: "attieke", label: "Attiéké & poisson", short: "Attiéké" },
  { id: "foutou", label: "Foutou & sauces", short: "Foutou" },
  { id: "local", label: "Plats locaux", short: "Plats locaux" },
  { id: "fastfood", label: "Pizza, burgers & sandwichs", short: "Pizza & burgers" },
  { id: "grillades", label: "Grillades", short: "Grillades" },
  { id: "patisserie", label: "Pâtisserie", short: "Pâtisserie" },
  { id: "autre", label: "Autre", short: "Autre" },
];

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? "Autre";

/** Le libellé libre reste facultatif : les plats existants utilisent leur catégorie globale. */
export const dishCategoryLabel = (dish: { category: CategoryId; customCategory?: string }) =>
  dish.customCategory?.trim() || categoryLabel(dish.category);

export const customCategoryId = (label: string) => `custom:${norm(label)}`;
export const isCustomCategoryId = (id: string) => id.startsWith("custom:");

/** Évite les doublons avec les rubriques confirmées et les anciennes valeurs réservées. */
export const isReservedCategoryLabel = (label: string) => {
  const key = norm(label);
  return !key || key === "all" || key === "riz" || CATEGORIES.some((c) => norm(c.label) === key || norm(c.short) === key);
};
