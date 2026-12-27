/** Empreinte du mot de passe (démo locale). En production : Supabase Auth gère ceci côté serveur. */
export async function hashPassword(identifier: string, password: string): Promise<string> {
  const text = `123go:${identifier}:${password}`;
  // Pas de repli : un encodage réversible ne doit jamais servir de « hash ».
  // crypto.subtle n'existe que sur HTTPS ou localhost.
  if (!globalThis.crypto?.subtle) throw new Error("Connexion sécurisée (HTTPS) requise pour vérifier le mot de passe.");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
