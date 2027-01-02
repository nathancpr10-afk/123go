// Connexion Supabase légère (REST, sans paquet) : seulement la clé PUBLIQUE (publishable).
// La clé « service_role » ne doit jamais être ici : tout VITE_* est visible dans le navigateur.
const URL_ = (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim() || "";
const KEY_ = (import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() || "";

export const supabaseConfigured: boolean = Boolean(URL_ && KEY_);

export async function supabaseSelect<T>(table: string, query: string): Promise<T[]> {
  if (!supabaseConfigured) throw new Error("Supabase non configuré");
  const res = await fetch(`${URL_}/rest/v1/${table}?${query}`, {
    headers: { apikey: KEY_, Authorization: `Bearer ${KEY_}` },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return (await res.json()) as T[];
}

// Contrôle de santé : lit un réglage public. Ne touche à aucune donnée.
export async function supabaseHealthy(): Promise<boolean> {
  if (!supabaseConfigured) return false;
  try {
    await supabaseSelect("app_settings", "select=key&key=eq.launch_free");
    return true;
  } catch {
    return false;
  }
}
