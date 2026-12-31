import type { Dish } from "./types";

const SIG_KEY = "ou-manger:signature";
const ORD_KEY = "ou-manger:order";
const PREFS_EVENT = "ou-manger:vendor-prefs";

function notifyPrefsChanged() {
  window.dispatchEvent(new Event(PREFS_EVENT));
}

function readMap<T>(key: string): Record<string, T> {
  try { return JSON.parse(localStorage.getItem(key) ?? "{}"); } catch { return {}; }
}

export function getSignatureDishId(vendorId: string, fallbackDishId?: string): string | null {
  const m = readMap<string | null>(SIG_KEY);
  // Une clé absente permet au premier plat de servir de signature de démonstration.
  // Une clé explicitement nulle signifie au contraire « aucune signature ».
  if (m && Object.prototype.hasOwnProperty.call(m, vendorId)) return m[vendorId] ?? null;
  return fallbackDishId ?? null;
}

export function setSignatureDishId(vendorId: string, dishId: string | null) {
  const m = readMap<string | null>(SIG_KEY);
  // Conserver null distingue le retrait volontaire de l'absence de préférence.
  m[vendorId] = dishId ?? null;
  try { localStorage.setItem(SIG_KEY, JSON.stringify(m)); } catch { /* ignore */ }
  notifyPrefsChanged();
}

export function getDishOrder(vendorId: string): string[] {
  return readMap<string[]>(ORD_KEY)[vendorId] ?? [];
}

export function setDishOrder(vendorId: string, ids: string[]) {
  const m = readMap<string[]>(ORD_KEY);
  m[vendorId] = ids;
  try { localStorage.setItem(ORD_KEY, JSON.stringify(m)); } catch { /* ignore */ }
  notifyPrefsChanged();
}

export function sortDishesForVendor(vendorId: string, dishes: Dish[]): Dish[] {
  const order = getDishOrder(vendorId);
  const sig = getSignatureDishId(vendorId);
  const idx = (id: string) => {
    const i = order.indexOf(id);
    return i === -1 ? 9999 : i;
  };
  return [...dishes].sort((a, b) => {
    if (a.id === sig) return -1;
    if (b.id === sig) return 1;
    return idx(a.id) - idx(b.id);
  });
}
