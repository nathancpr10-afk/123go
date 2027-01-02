import { supabaseKey, supabaseUrl } from "./supabase";

const call = (body: unknown) =>
  fetch(`${supabaseUrl}/functions/v1/password-reset`, {
    method: "POST",
    headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

/** Retourne un message d'erreur, ou null si la demande est prise en compte. */
export async function requestPasswordReset(email: string): Promise<string | null> {
  try {
    const res = await call({ email });
    if (res.status === 400) return "Adresse e-mail invalide.";
    return res.ok ? null : "Envoi impossible pour le moment. Réessayez plus tard.";
  } catch {
    return "Connexion réseau impossible.";
  }
}

export async function resetPassword(email: string, code: string, password: string): Promise<string | null> {
  try {
    const res = await call({ email, code, password });
    if (res.status === 401) return "Code faux ou expiré. Après 5 essais, redemandez un code.";
    if (res.status === 422) return "Mot de passe refusé. Choisissez-en un autre et redemandez un code.";
    return res.ok ? null : "Changement impossible pour le moment. Réessayez plus tard.";
  } catch {
    return "Connexion réseau impossible.";
  }
}
