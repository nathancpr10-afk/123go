import type { CategoryId } from "../lib/types";

export const CATEGORIES: { id: CategoryId; label: string; short: string }[] = [
  { id: "attieke", label: "Attiéké & poisson", short: "Attiéké" },
  { id: "foutou", label: "Foutou & sauces", short: "Foutou" },
  { id: "riz", label: "Riz & plats locaux", short: "Riz & local" },
  { id: "fastfood", label: "Pizza, burgers & sandwichs", short: "Pizza & burgers" },
  { id: "grillades", label: "Grillades", short: "Grillades" },
  { id: "autre", label: "Autres spécialités", short: "Autres" },
];

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? "Autres spécialités";
