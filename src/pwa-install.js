/* Installation PWA : le bouton agit toujours.
   Chrome ouvre l'installation directe quand il la propose ; sinon un guide adapté au téléphone s'affiche. */
const DISMISS_KEY = "ou-manger:install-banner-dismissed:v1";
const INSTALLED_KEY = "ou-manger:install-installed:v1";

let deferredPrompt = null;
let banner = null;

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* stockage indisponible */ } };
const isStandalone = () => window.matchMedia?.("(display-mode: standalone)")?.matches || navigator.standalone === true;
const isInstalled = () => isStandalone() || read(INSTALLED_KEY) === "1";
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const guide = () => (isIos()
  ? "Touchez Partager (le carré avec une flèche), puis « Sur l’écran d’accueil »."
  : "Touchez le menu ⋮ de Chrome, puis « Installer l’application ».");
const setStatus = (text) => { const el = banner?.querySelector(".pwa-install-banner__status"); if (el) el.textContent = text; };

function removeBanner() {
  banner?.remove();
  banner = null;
}

function onInstalled() {
  write(INSTALLED_KEY, "1");
  deferredPrompt = null;
  removeBanner();
}

function showBanner() {
  if (banner || isInstalled() || read(DISMISS_KEY) === "1" || !document.body) return;
  banner = document.createElement("aside");
  banner.className = "pwa-install-banner";
  banner.setAttribute("aria-label", "Installer Où Manger");
  banner.innerHTML = `
    <div class="pwa-install-banner__copy">
      <strong>Installer Où Manger</strong>
      <span>Ajoutez l’application à votre écran d’accueil.</span>
    </div>
    <div class="pwa-install-banner__actions">
      <button type="button" class="pwa-install-banner__install">Télécharger</button>
      <button type="button" class="pwa-install-banner__later">Plus tard</button>
    </div>
    <p class="pwa-install-banner__status" role="status" aria-live="polite"></p>`;
  document.body.append(banner);

  banner.querySelector(".pwa-install-banner__later")?.addEventListener("click", () => {
    write(DISMISS_KEY, "1");
    removeBanner();
  });

  banner.querySelector(".pwa-install-banner__install")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    if (!deferredPrompt) {
      setStatus(guide());
      return;
    }
    button.disabled = true;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (choice.outcome === "accepted") onInstalled();
      else setStatus("Installation annulée. Le bouton reste disponible.");
    } catch {
      setStatus(guide());
    } finally {
      button.disabled = false;
    }
  });
}

function onBeforeInstallPrompt(event) {
  event.preventDefault();
  deferredPrompt = event;
  showBanner();
}

window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
window.addEventListener("appinstalled", onInstalled);
window.matchMedia?.("(display-mode: standalone)")?.addEventListener?.("change", () => {
  if (isStandalone()) onInstalled();
});
// Sur téléphone, Chrome ou iPhone peuvent ne jamais envoyer l'événement : le bandeau reste proposé avec le guide.
if (window.matchMedia?.("(max-width: 767px)")?.matches) setTimeout(() => { if (!deferredPrompt) showBanner(); }, 6000);

// Le service worker est indispensable à l'installation PWA.
async function ensureServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) await navigator.serviceWorker.register("./sw.js", { scope: "./" });
  } catch { /* l'installation reste disponible depuis le menu du navigateur */ }
}
if (document.readyState === "complete") ensureServiceWorker();
else window.addEventListener("load", ensureServiceWorker, { once: true });
