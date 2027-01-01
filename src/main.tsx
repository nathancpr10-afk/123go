import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./lib/storage";
import App from "./App";
import { initAppearance } from "./lib/theme";

initAppearance();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// PWA : service worker (production uniquement, échec silencieux en aperçu)
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
