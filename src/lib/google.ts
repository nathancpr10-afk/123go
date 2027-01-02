// Connexion « Continuer avec Google » (flux PKCE : aucun jeton ne circule dans l'adresse).
import { fetchAuthUser, setStoredSession, supabaseKey, supabaseUrl } from "./supabase";

const VERIFIER = "ou-manger:pkce";
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Le bouton n'apparaît que si Google est réellement activé dans Supabase. */
export async function googleEnabled(): Promise<boolean> {
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseKey } });
    const data = (await res.json()) as { external?: { google?: boolean } };
    return data.external?.google === true;
  } catch {
    return false;
  }
}

export async function startGoogle(): Promise<void> {
  const verifier = b64(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
  localStorage.setItem(VERIFIER, verifier);
  const back = `${window.location.origin}${window.location.pathname}`;
  window.location.assign(`${supabaseUrl}/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=${encodeURIComponent(back)}&code_challenge=${challenge}&code_challenge_method=s256`);
}

/** Au retour de Google : échange le code contre une session, avant l'affichage de l'app. */
export async function finishGoogle(): Promise<void> {
  const url = new URL(window.location.href);
  const code = url.searchParams.get("code");
  const verifier = localStorage.getItem(VERIFIER);
  if (!code || !verifier) return;
  localStorage.removeItem(VERIFIER);
  url.searchParams.delete("code");
  window.history.replaceState(null, "", url.toString());
  const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=pkce`, {
    method: "POST",
    headers: { apikey: supabaseKey, "Content-Type": "application/json" },
    body: JSON.stringify({ auth_code: code, code_verifier: verifier }),
  });
  const data = (await res.json()) as { access_token?: string; refresh_token?: string; expires_in?: number };
  if (!res.ok || !data.access_token || !data.refresh_token) return;
  setStoredSession({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600),
    user: await fetchAuthUser(data.access_token),
  });
}
