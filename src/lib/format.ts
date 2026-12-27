const nf = new Intl.NumberFormat("fr-FR");

export const fcfa = (n: number) => `${nf.format(Math.round(n))}\u00a0F`;
export const num = (n: number) => nf.format(n);

export function distanceLabel(km: number): string {
  if (km < 1) return `${Math.max(50, Math.round(km * 10) * 100)}\u00a0m`;
  return `${km.toFixed(1).replace(".", ",")}\u00a0km`;
}

export function formatPhone(p: string): string {
  const d = p.replace(/\D/g, "");
  if (d.length === 8) return `+226 ${d.replace(/(\d{2})(?=\d)/g, "$1 ").trim()}`;
  return p;
}

export function dateFr(iso: string | number | Date, opts?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("fr-FR", opts ?? { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

export function relativeDay(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Aujourd'hui";
  if (days === 1) return "Hier";
  if (days < 30) return `Il y a ${days} jours`;
  if (days < 365) return `Il y a ${Math.floor(days / 30)} mois`;
  return dateFr(iso, { month: "short", year: "numeric" });
}

export const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;

export function normalizeIdentifier(raw: string): { value: string; kind: "phone" | "email" } | null {
  const t = raw.trim();
  if (t.includes("@")) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) ? { value: t.toLowerCase(), kind: "email" } : null;
  }
  let d = t.replace(/[\s.\-()]/g, "");
  if (d.startsWith("+226")) d = d.slice(4);
  else if (d.startsWith("00226")) d = d.slice(5);
  return /^\d{8}$/.test(d) ? { value: d, kind: "phone" } : null;
}
