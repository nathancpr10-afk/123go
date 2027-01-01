/* Installation PWA — Chrome gère la confirmation, jamais un APK.
   Le site ne peut pas ouvrir automatiquement une PWA déjà installée. */
const DISMISS_KEY = "ou-manger:install-banner-dismissed:v1";
const SEEN_KEY = "ou-manger:install-banner-seen:v1";
const INSTALLED_KEY = "ou-manger:install-installed:v1";

let deferredPrompt = null;
let banner = null;

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* stockage indisponible */ } };
const isStandalone = () => window.matchMedia?.("(display-mode: standalone)")?.matches || navigator.standalone === true;
const isInstalled = () => isStandalone() || read(INSTALLED_KEY) === "1";
const status = (text) => { const el = banner?.querySelector(".pwa-install-banner__status"); if (el) el.textContent = text; };

function removeBanner() {
  banner?.remove();
  banner = null;
}

function dismissBanner() {
  write(DISMISS_KEY, "1");
  removeBanner();
}

function showBanner() {
  if (banner || isInstalled() || read(DISMISS_KEY) === "1" || read(SEEN_KEY) === "1" || !document.body) return;
  // Une seule proposition au premier passage où Chrome annonce l'installation.
  write(SEEN_KEY, "1");
  banner = document.createElement("aside");
  banner.className = "pwa-install-banner";
  banner.setAttribute("aria-label", "Installer Où Manger");
  banner.innerHTML = `
    <div class="pwa-install-banner__copy">
      <strong>Installer Où Manger</strong>
      <span>Sur ton écran d’accueil, sans APK.</span>
    </div>
    <div class="pwa-install-banner__actions">
      <button type="button" class="pwa-install-banner__install">Télécharger</button>
      <button type="button" class="pwa-install-banner__later">Plus tard</button>
    </div>
    <p class="pwa-install-banner__status" role="status" aria-live="polite">Chrome gère la confirmation.</p>`;
  document.body.append(banner);

  banner.querySelector(".pwa-install-banner__later")?.addEventListener("click", dismissBanner);
  banner.querySelector(".pwa-install-banner__install")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    if (!deferredPrompt) {
      status("Dans Chrome : menu ⋮ → Installer l’application.");
      return;
    }
    button.disabled = true;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      // L événement appinstalled confirmera ensuite l'installation réelle.
      dismissBanner();
      if (choice.outcome !== "accepted") status("Installation annulée.");
    } catch {
      button.disabled = false;
      status("Dans Chrome : menu ⋮ → Installer l’application.");
    }
  });
}

function onBeforeInstallPrompt(event) {
  event.preventDefault();
  deferredPrompt = event;
  showBanner();
}

function onInstalled() {
  write(INSTALLED_KEY, "1");
  deferredPrompt = null;
  removeBanner();
}

window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
window.addEventListener("appinstalled", onInstalled);
window.matchMedia?.("(display-mode: standalone)")?.addEventListener?.("change", () => {
  if (isStandalone()) onInstalled();
});

// Le service worker est indispensable à l'installation PWA. L'enregistrement
// existant du bundle est conservé ; cette vérification évite un doublon.
async function ensureServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) await navigator.serviceWorker.register("./sw.js", { scope: "./" });
  } catch { /* l'installation restera disponible depuis le menu Chrome */ }
}
if (document.readyState === "complete") ensureServiceWorker();
else window.addEventListener("load", ensureServiceWorker, { once: true });
