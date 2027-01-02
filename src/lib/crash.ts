// Suivi des plantages : les erreurs JavaScript sont envoyées dans la table
// `client_errors` de Supabase (lisible seulement depuis le tableau de bord).
// Aucune donnée de compte : message, pile, page (sans paramètres) et navigateur.
import { rpc } from "./supabase";

const seen = new Set<string>();
const IGNORED = /^(Script error\.?|ResizeObserver loop)/;

export function reportError(kind: string, error: unknown): void {
  try {
    if (!import.meta.env.PROD) return;
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    if (!message || IGNORED.test(message) || seen.has(message) || seen.size >= 10) return;
    seen.add(message);
    void rpc("log_client_error", {
      p_kind: kind,
      p_message: message.slice(0, 500),
      p_stack: error instanceof Error ? (error.stack ?? "").slice(0, 2000) : null,
      p_page: (window.location.hash.split("?")[0] || "#/").slice(0, 200),
      p_ua: navigator.userAgent.slice(0, 300),
    }).catch(() => {});
  } catch {
    /* le suivi ne doit jamais provoquer une erreur */
  }
}

export function installCrashReporting(): void {
  window.addEventListener("error", (e) => reportError("error", e.error ?? e.message));
  window.addEventListener("unhandledrejection", (e) => reportError("promise", e.reason));
}
