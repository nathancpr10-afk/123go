import { supabaseKey, supabaseUrl } from "./supabase";

const headers = (token?: string): Record<string, string> => ({
  apikey: supabaseKey,
  Authorization: `Bearer ${token ?? supabaseKey}`,
  "Content-Type": "application/json",
});

/** Retourne un message d'erreur, ou null si la demande est prise en compte. */
export async function requestPasswordReset(email: string): Promise<string | null> {
  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/password-reset`, { method: "POST", headers: headers(), body: JSON.stringify({ email }) });
    if (res.status === 400) return "Adresse e-mail invalide.";
    return res.ok ? null : "Envoi impossible pour le moment. Réessayez plus tard.";
  } catch {
    return "Connexion réseau impossible.";
  }
}

// Le jeton ne sert qu'une fois : on garde la session ouverte si seul le mot de passe est refusé.
let verified: { jeton: string; access: string } | null = null;

export async function resetPassword(jeton: string, password: string): Promise<string | null> {
  try {
    if (verified?.jeton !== jeton) {
      const res = await fetch(`${supabaseUrl}/auth/v1/verify`, { method: "POST", headers: headers(), body: JSON.stringify({ type: "recovery", token_hash: jeton }) });
      const data = (await res.json().catch(() => null)) as { access_token?: string } | null;
      if (!res.ok || !data?.access_token) return "Ce lien a expiré ou a déjà servi. Redemandez-en un.";
      verified = { jeton, access: data.access_token };
    }
    const res = await fetch(`${supabaseUrl}/auth/v1/user`, { method: "PUT", headers: headers(verified.access), body: JSON.stringify({ password }) });
    if (!res.ok) return "Mot de passe refusé. Choisissez-en un autre.";
    verified = null;
    return null;
  } catch {
    return "Connexion réseau impossible.";
  }
}
