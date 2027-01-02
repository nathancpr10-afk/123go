import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./lib/storage";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { installCrashReporting, reportError } from "./lib/crash";
import { finishGoogle } from "./lib/google";
import { initAppearance } from "./lib/theme";

installCrashReporting();
initAppearance();

// Retour de connexion Google : la session doit être prête avant le premier affichage.
void finishGoogle().catch((e) => reportError("google", e)).finally(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
});

// PWA : service worker (production uniquement, échec silencieux en aperçu)
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
