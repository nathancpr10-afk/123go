/** Apparence : thème unique (clair) et mode « économie de données ». */
const LITE_KEY = "ou-manger:lite";

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => {
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* stockage indisponible */ }
};

function applyTheme() {
  document.documentElement.dataset.theme = "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#F4F4F2");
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
  applyTheme();
  applyLite(getLite());
}
