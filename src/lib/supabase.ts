// Client Supabase (REST + Auth + Storage), sans paquet externe.
// Seule la clé PUBLIQUE (publishable) est utilisée : la clé « service_role » ne doit
// jamais être ici, car tout VITE_* est visible dans le navigateur. La protection
// réelle est assurée par les politiques RLS (voir supabase/migrations).
const DEFAULT_URL = "https://quacqsaopgotrhbkhvzc.supabase.co";
const DEFAULT_KEY = "sb_publishable_n89iBlMptNzTciv7jmUJ6g_L0qb_BQz";

const SUPABASE_URL =
  (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim() || DEFAULT_URL;
const SUPABASE_KEY =
  (import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() || DEFAULT_KEY;

export const supabaseUrl = SUPABASE_URL;
export const supabaseKey = SUPABASE_KEY;
export const supabaseConfigured: boolean = Boolean(SUPABASE_URL && SUPABASE_KEY);

/** Domaine fictif qui transforme un numéro de téléphone en identifiant de connexion. */
export const PHONE_EMAIL_DOMAIN = "tel.ou-manger.app";

const STORAGE_PHOTO_RE = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg)$/;
const LOCAL_PHOTO_RE = /^images\/[a-z0-9/_.\-]+\.(webp|jpg|png)$/;

export interface AuthUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}

export interface StoredSession {
  access_token: string;
  refresh_token: string;
  /** Fin de validité du jeton d'accès, en secondes (epoch). */
  expires_at: number;
  user: AuthUser;
}

const SESSION_KEY = "ou-manger:auth:v1";
const SESSION_EVENT = "ou-manger:session";

export class SbError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "SbError";
    this.status = status;
  }
}

export function getStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as StoredSession;
    return s && s.access_token && s.refresh_token && s.user?.id ? s : null;
  } catch {
    return null;
  }
}

export function setStoredSession(s: StoredSession | null): void {
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    /* stockage indisponible : la session ne survivra pas au rechargement */
  }
  try {
    window.dispatchEvent(new Event(SESSION_EVENT));
  } catch {
    /* ignore */
  }
}

/** Notifie les autres onglets (et celui-ci) quand la session stockée change. */
export function onSessionChange(cb: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === SESSION_KEY) cb();
  };
  window.addEventListener(SESSION_EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SESSION_EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function errorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    const m = d.msg ?? d.message ?? d.error_description ?? d.error;
    if (typeof m === "string" && m) return m;
  }
  return fallback;
}

function buildHeaders(token?: string, extra?: Record<string, string>): Record<string, string> {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${token ?? SUPABASE_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

async function request(
  path: string,
  init: RequestInit,
): Promise<{ res: Response; data: unknown }> {
  const res = await fetch(`${SUPABASE_URL}${path}`, init);
  return { res, data: await parseBody(res) };
}

function toSession(data: unknown): StoredSession | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  const user = d.user as AuthUser | undefined;
  if (typeof d.access_token !== "string" || typeof d.refresh_token !== "string" || !user?.id) return null;
  const expiresIn = typeof d.expires_in === "number" ? d.expires_in : 3600;
  return {
    access_token: d.access_token,
    refresh_token: d.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + expiresIn,
    user,
  };
}

/** Échange le jeton de rafraîchissement contre une session fraîche (rotation assurée par Supabase). */
export async function refreshSession(refreshToken: string): Promise<StoredSession | null> {
  if (!refreshToken) return null;
  try {
    const { res, data } = await request("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) return null;
    const session = toSession(data);
    if (session) setStoredSession(session);
    return session;
  } catch {
    return null;
  }
}

/** Session stockée, rafraîchie si elle est sur le point d'expirer. Null si déconnecté. */
export async function validSession(): Promise<StoredSession | null> {
  const s = getStoredSession();
  if (!s) return null;
  if (s.expires_at * 1000 > Date.now() + 30_000) return s;
  return refreshSession(s.refresh_token);
}

function siteOrigin(): string {
  try {
    return `${window.location.origin}${window.location.pathname}`;
  } catch {
    return SUPABASE_URL;
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
  metadata: Record<string, string>,
  captchaToken?: string,
): Promise<{ user: AuthUser | null; session: StoredSession | null }> {
  const { res, data } = await request("/auth/v1/signup", {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify({ email, password, data: metadata, email_redirect_to: siteOrigin(), gotrue_meta_security: { captcha_token: captchaToken } }),
  });
  if (!res.ok) throw new SbError(errorMessage(data, "Création de compte impossible."), res.status);
  const session = toSession(data);
  if (session) setStoredSession(session);
  const d = (data ?? {}) as Record<string, unknown>;
  return { user: (d.user as AuthUser | undefined) ?? session?.user ?? null, session };
}

export async function signInWithEmail(email: string, password: string, captchaToken?: string): Promise<StoredSession> {
  const { res, data } = await request("/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify({ email, password, gotrue_meta_security: { captcha_token: captchaToken } }),
  });
  if (!res.ok) {
    throw new SbError(errorMessage(data, "Identifiant ou mot de passe incorrect."), res.status);
  }
  const session = toSession(data);
  if (!session) throw new SbError("Connexion impossible.", res.status);
  setStoredSession(session);
  return session;
}

export async function signOutSession(): Promise<void> {
  const s = getStoredSession();
  setStoredSession(null);
  if (!s) return;
  try {
    await request("/auth/v1/logout", { method: "POST", headers: buildHeaders(s.access_token) });
  } catch {
    /* meilleur effort : la session locale est déjà effacée */
  }
}

export async function fetchAuthUser(token: string): Promise<AuthUser> {
  const { res, data } = await request("/auth/v1/user", { headers: buildHeaders(token) });
  if (!res.ok) throw new SbError(errorMessage(data, "Session expirée."), res.status);
  return data as AuthUser;
}

/** Requête authentifiée ; en cas de 401, un rafraîchissement puis un nouvel essai. */
async function authedRequest(
  path: string,
  init: RequestInit,
  token?: string,
): Promise<{ res: Response; data: unknown }> {
  const withToken = (t?: string): RequestInit => ({
    ...init,
    headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${t ?? SUPABASE_KEY}` },
  });
  let out = await request(path, withToken(token));
  if (out.res.status === 401 && token) {
    const fresh = await refreshSession(getStoredSession()?.refresh_token ?? "");
    if (fresh && fresh.access_token !== token) out = await request(path, withToken(fresh.access_token));
  }
  return out;
}

export async function restSelect<T>(table: string, query: string, token?: string): Promise<T[]> {
  const { res, data } = await authedRequest(`/rest/v1/${table}?${query}`, { headers: buildHeaders(token) }, token);
  if (!res.ok) throw new SbError(errorMessage(data, `Lecture impossible (${res.status}).`), res.status);
  return (Array.isArray(data) ? data : []) as T[];
}

export async function restInsert<T>(table: string, body: unknown, token?: string): Promise<T> {
  const { res, data } = await authedRequest(
    `/rest/v1/${table}`,
    { method: "POST", headers: buildHeaders(token, { Prefer: "return=representation" }), body: JSON.stringify(body) },
    token,
  );
  if (!res.ok) throw new SbError(errorMessage(data, "Enregistrement impossible."), res.status);
  return (Array.isArray(data) ? data[0] : data) as T;
}

export async function restUpdate<T>(table: string, query: string, body: unknown, token?: string): Promise<T> {
  const { res, data } = await authedRequest(
    `/rest/v1/${table}?${query}`,
    { method: "PATCH", headers: buildHeaders(token, { Prefer: "return=representation" }), body: JSON.stringify(body) },
    token,
  );
  if (!res.ok) throw new SbError(errorMessage(data, "Modification impossible."), res.status);
  return (Array.isArray(data) ? data[0] : data) as T;
}

export async function restDelete(table: string, query: string, token?: string): Promise<void> {
  const { res, data } = await authedRequest(
    `/rest/v1/${table}?${query}`,
    { method: "DELETE", headers: buildHeaders(token, { Prefer: "return=minimal" }) },
    token,
  );
  if (!res.ok) throw new SbError(errorMessage(data, "Suppression impossible."), res.status);
}

export async function restUpsert(table: string, body: unknown, onConflict: string, token?: string): Promise<void> {
  const { res, data } = await authedRequest(
    `/rest/v1/${table}?on_conflict=${onConflict}`,
    {
      method: "POST",
      headers: buildHeaders(token, { Prefer: "resolution=merge-duplicates,return=minimal" }),
      body: JSON.stringify(body),
    },
    token,
  );
  if (!res.ok) throw new SbError(errorMessage(data, "Enregistrement impossible."), res.status);
}

export async function rpc(fn: string, body: unknown, token?: string): Promise<unknown> {
  const { res, data } = await authedRequest(
    `/rest/v1/rpc/${fn}`,
    { method: "POST", headers: buildHeaders(token), body: JSON.stringify(body) },
    token,
  );
  if (!res.ok) throw new SbError(errorMessage(data, "Action impossible."), res.status);
  return data;
}

/** Lecture REST anonyme (compatibilité avec l'ancien helper). */
export async function supabaseSelect<T>(table: string, query: string): Promise<T[]> {
  return restSelect<T>(table, query);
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

export function isStoragePhotoPath(p: string): boolean {
  return STORAGE_PHOTO_RE.test(p);
}

/** Chemin stocké en base → URL affichable (bucket public, images locales de démo ou URL externe). */
export function photoPublicUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  if (isStoragePhotoPath(path)) return `${SUPABASE_URL}/storage/v1/object/public/photos/${path}`;
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("images/") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  return undefined;
}

/** Valeur affichée par l'interface → chemin stockable en base, ou null si non autorisé. */
export function toPhotoPath(src: string | null | undefined): string | null {
  if (!src) return null;
  if (isStoragePhotoPath(src)) return src;
  const prefix = `${SUPABASE_URL}/storage/v1/object/public/photos/`;
  if (src.startsWith(prefix)) {
    const p = src.slice(prefix.length);
    return isStoragePhotoPath(p) ? p : null;
  }
  if (LOCAL_PHOTO_RE.test(src)) return src;
  return null;
}

function newPhotoId(): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  if (uuid) return uuid;
  const hex = (n: number) =>
    Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
  return `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`;
}

/** Envoie une photo (data URL redimensionnée par l'interface) dans le bucket `photos`. */
export function dataUrlToBlob(dataUrl: string): Blob {
  // Décodage manuel : fetch(data:) est refusé par notre CSP (connect-src sans data:)
  // et capricieux selon les navigateurs — c'est lui qui bloquait l'envoi des photos.
  const comma = dataUrl.indexOf(",");
  const header = dataUrl.slice(0, comma);
  const mime = /data:([^;]+)/.exec(header)?.[1] ?? "image/jpeg";
  const binary = header.includes(";base64")
    ? atob(dataUrl.slice(comma + 1))
    : decodeURIComponent(dataUrl.slice(comma + 1));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export async function uploadPhoto(dataUrl: string, userId: string, token: string): Promise<string> {
  let blob: Blob;
  try {
    blob = dataUrlToBlob(dataUrl);
  } catch {
    throw new SbError("Photo illisible : réimporte-la.", 0);
  }
  // L'extension et le Content-Type suivent le format encodé par l'import
  // (WebP ~82 quand le navigateur sait l'écrire, sinon JPEG).
  const ext = blob.type.includes("webp") ? "webp" : "jpg";
  const path = `${userId}/${newPhotoId()}.${ext}`;
  const send = (jwt: string) =>
    fetch(`${SUPABASE_URL}/storage/v1/object/photos/${path}`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${jwt}`,
        "Content-Type": blob.type || "image/jpeg",
        "x-upsert": "false",
      },
      body: blob,
    });
  let res: Response;
  try {
    res = await send(token);
    if (res.status === 401) {
      // Jeton expiré entre-temps : on le rafraîchit une fois et on réessaie.
      const fresh = await refreshSession(getStoredSession()?.refresh_token ?? "");
      if (fresh && fresh.access_token !== token) res = await send(fresh.access_token);
    }
  } catch {
    throw new SbError("Envoi de la photo impossible (réseau).", 0);
  }
  if (!res.ok) {
    const data = await parseBody(res);
    throw new SbError(errorMessage(data, "Envoi de la photo impossible."), res.status);
  }
  return path;
}

/** Numéro de téléphone ou e-mail saisi → identifiant Supabase (email fictif si téléphone). */
export function identifierToEmail(identifier: string): string {
  const v = identifier.trim();
  if (v.includes("@")) return v.toLowerCase();
  const digits = v.replace(/\D/g, "").replace(/^226/, "");
  return `${digits}@${PHONE_EMAIL_DOMAIN}`;
}

/** E-mail du compte → identifiant tel qu'affiché (numéro seul pour les comptes téléphone). */
export function emailToIdentifier(email: string | undefined | null): string {
  const v = (email ?? "").trim();
  const suffix = `@${PHONE_EMAIL_DOMAIN}`;
  if (v.endsWith(suffix)) return v.slice(0, -suffix.length);
  return v;
}

/** Messages d'erreur Supabase/Auth → texte clair en français pour l'interface. */
export function authErrorMessage(
  error: unknown,
  fallback = "Une erreur est survenue. Réessayez.",
): string {
  const raw = error instanceof Error ? error.message : String(error ?? "");
  const m = raw.toLowerCase();
  if (/rate limit|too many|security purposes/.test(m)) return "Trop d'essais. Patientez une minute puis réessayez.";
  if (/captcha/.test(m)) return "Vérification anti-robots non validée. Attendez la coche puis réessayez.";
  if (/invalid login credentials|invalid_grant/.test(m)) return "Identifiant ou mot de passe incorrect.";
  if (/already.*registered|already exists|user.*exists/.test(m)) {
    return "Un compte existe déjà avec cet identifiant. Connectez-vous.";
  }
  if (/email.*invalid|invalid.*email/.test(m)) return "Adresse e-mail invalide.";
  if (/weak password|password.*at least|password.*short/.test(m)) {
    return "Mot de passe trop court : 6 caractères minimum.";
  }
  if (/failed to fetch|network|load failed|réseau/.test(m)) {
    return "Connexion réseau impossible. Vérifiez votre connexion puis réessayez.";
  }
  if (/limite de \d+ plats/.test(m)) return raw;
  if (/violates row-level security|permission denied/.test(m)) return "Action non autorisée pour ce compte.";
  if (/duplicate key|unique constraint/.test(m)) return "Cet élément existe déjà.";
  return fallback;
}
