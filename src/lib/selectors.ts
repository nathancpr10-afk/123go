import type { DB, EventType, Review, Subscription, Vendor } from "./types";
import { DEMO_MONTHLY } from "../data/seed";
import { LAUNCH_FREE } from "./config";

export function ratingOf(reviews: Review[], vendorId: string, dishId?: string) {
  const list = reviews.filter((r) => r.vendorId === vendorId && r.rating > 0 && (dishId ? r.dishId === dishId : !r.dishId));
  const count = list.length;
  const avg = count ? list.reduce((s, r) => s + r.rating, 0) / count : 0;
  return { avg, count };
}

export type SubStatus = "active" | "expiring" | "expired";

export function subscriptionStatus(sub: Subscription, now = Date.now()): { status: SubStatus; daysLeft: number } {
  const daysLeft = Math.ceil((new Date(sub.expiresAt).getTime() - now) / 86_400_000);
  // Lancement gratuit : aucune boutique n'expire.
  if (LAUNCH_FREE) return { status: "active", daysLeft: Math.max(daysLeft, 0) };
  if (daysLeft <= 0) return { status: "expired", daysLeft: 0 };
  return { status: daysLeft <= 7 ? "expiring" : "active", daysLeft };
}

/** Un vendeur n'est visible des clients que si son abonnement n'est pas expiré. */
export const isPublic = (v: Vendor) => subscriptionStatus(v.subscription).status !== "expired";

export type Metric = "views" | "visits" | "directions" | "favorites" | "whatsapp";

export const METRICS: { id: Metric; label: string; hint: string }[] = [
  { id: "views", label: "Vues des plats", hint: "Fois où la fiche d'un de vos plats a été ouverte" },
  { id: "visits", label: "Visites du profil", hint: "Ouvertures de votre vitrine" },
  { id: "directions", label: "Clics itinéraire", hint: "Clients ayant ouvert l'itinéraire vers vous" },
  { id: "favorites", label: "Ajouts aux favoris", hint: "Plats ou vitrine ajoutés en favoris" },
  { id: "whatsapp", label: "Contacts", hint: "Contacts via le support" },
];

const EVENT_METRIC: Record<EventType, Metric> = {
  dish_view: "views", profile_visit: "visits", directions: "directions", favorite: "favorites", whatsapp: "whatsapp",
};

export interface MonthPoint {
  key: string;
  label: string;
  current: boolean;
  values: Record<Metric, number>;
}

export function monthlySeries(db: DB, vendor: Vendor, months = 6, now = new Date()): MonthPoint[] {
  const out: MonthPoint[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const values: Record<Metric, number> = { views: 0, visits: 0, directions: 0, favorites: 0, whatsapp: 0 };
    if (vendor.isDemo && vendor.id === "v1") {
      const idx = months - 1 - i;
      (Object.keys(values) as Metric[]).forEach((m) => (values[m] = DEMO_MONTHLY[m][idx] ?? 0));
    }
    out.push({
      key, current: i === 0,
      label: new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(d).replace(".", ""),
      values,
    });
  }
  for (const e of db.events) {
    if (e.vendorId !== vendor.id) continue;
    const d = new Date(e.ts);
    const p = out.find((o) => o.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (p) p.values[EVENT_METRIC[e.type]] += 1;
  }
  return out;
}
