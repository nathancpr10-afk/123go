/** Apparence : thème (automatique, clair, sombre) et mode « économie de données ». */
export type ThemePref = "auto" | "light" | "dark";

const THEME_KEY = "ou-manger:theme";
const LITE_KEY = "ou-manger:lite";
const BAR = { light: "#F4F4F2", dark: "#171717" };

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => {
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* stockage indisponible */ }
};

const systemDark = () => window.matchMedia?.("(prefers-color-scheme: dark)") ?? null;

export function getThemePref(): ThemePref {
  const v = read(THEME_KEY);
  return v === "light" || v === "dark" ? v : "auto";
}

function applyTheme(pref: ThemePref) {
  const mode = pref === "auto" ? (systemDark()?.matches ? "dark" : "light") : pref;
  document.documentElement.dataset.theme = mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[mode]);
}

export function setThemePref(pref: ThemePref) {
  write(THEME_KEY, pref === "auto" ? null : pref);
  applyTheme(pref);
}

/** Économie de données demandée au navigateur, ou appareil à très petite mémoire. */
function constrainedDevice() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return !!nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory <= 2);
}

export function getLite(): boolean {
  const v = read(LITE_KEY);
  return v === null ? constrainedDevice() : v === "1";
}

function applyLite(on: boolean) {
  if (on) document.documentElement.dataset.lite = "";
  else delete document.documentElement.dataset.lite;
}

export function setLite(on: boolean) {
  write(LITE_KEY, on ? "1" : "0");
  applyLite(on);
}

export function initAppearance() {
  applyTheme(getThemePref());
  applyLite(getLite());
  // En mode automatique, on suit le téléphone quand il change.
  systemDark()?.addEventListener?.("change", () => applyTheme(getThemePref()));
}
