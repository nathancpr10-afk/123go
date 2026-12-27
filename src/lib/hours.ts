import type { Vendor } from "./types";

const DAYS_SHORT = ["D", "L", "M", "M", "J", "V", "S"];
export const DAYS_LONG = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
export const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const dayShort = (d: number) => DAYS_SHORT[d];

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
};
export const fmtTime = (t: string) => t.replace(":", "h").replace(/h00$/, "h");

export interface OpenStatus {
  open: boolean;
  label: string;
}

export function openStatus(v: Pick<Vendor, "hours" | "forceClosed" | "forceOpen">, now = new Date()): OpenStatus {
  if (v.forceClosed) return { open: false, label: "Fermé manuellement" };
  if (v.forceOpen) return { open: true, label: "Ouvert manuellement" };
  const { days, open, close } = v.hours;
  const o = toMin(open);
  const c = toMin(close);
  const overnight = c <= o;
  const cur = now.getHours() * 60 + now.getMinutes();
  const today = now.getDay();
  const yesterday = (today + 6) % 7;

  if (days.includes(today) && (overnight ? cur >= o : cur >= o && cur < c)) {
    return { open: true, label: `Ouvert · ferme à ${fmtTime(close)}` };
  }
  if (overnight && days.includes(yesterday) && cur < c) {
    return { open: true, label: `Ouvert · ferme à ${fmtTime(close)}` };
  }
  if (days.includes(today) && cur < o) return { open: false, label: `Fermé · ouvre à ${fmtTime(open)}` };
  for (let i = 1; i <= 7; i++) {
    const d = (today + i) % 7;
    if (days.includes(d)) {
      return { open: false, label: `Fermé · ouvre ${i === 1 ? "demain" : DAYS_LONG[d].toLowerCase()} à ${fmtTime(open)}` };
    }
  }
  return { open: false, label: "Fermé" };
}
