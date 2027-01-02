/**
 * Store de l'application — données en ligne via Supabase (Auth, PostgREST, Storage).
 *
 * L'interface publique (signUp, signIn, createVendor, saveDish, addReview, track…)
 * est inchangée : les écrans ne connaissent pas le réseau. Les lectures du
 * catalogue sont publiques (RLS) ; chaque écriture exige un compte connecté et
 * est vérifiée côté serveur (propriété, rôle, plafonds — voir supabase/migrations).
 * Les bascules rapides (disponibilité, archives, favoris) sont optimistes :
 * l'interface réagit tout de suite, et l'état revient en arrière si le serveur refuse.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Account, AnalyticsEvent, CategoryId, DB, Dish, EventType, Favorites, Hours, Result, Review, Role, Vendor } from "../lib/types";
import { normalizeIdentifier } from "../lib/format";
import { QUARTIERS } from "../lib/geo";
import {
  SbError,
  authErrorMessage,
  emailToIdentifier,
  getStoredSession,
  identifierToEmail,
  onSessionChange,
  photoPublicUrl,
  restDelete,
  restInsert,
  restSelect,
  restUpdate,
  restUpsert,
  rpc,
  signInWithEmail,
  signOutSession,
  signUpWithEmail,
  toPhotoPath,
  uploadPhoto,
  validSession,
  type StoredSession,
} from "../lib/supabase";

const COLORS = ["#292522", "#6E3A22", "#A9432E", "#8A5E0B", "#51453A", "#7A4A21"];
const GUEST_FAV_KEY = "ou-manger:guest-favorites:v1";
const localPhone = (p: string) => p.replace(/\D/g, "").replace(/^226/, "");

export interface VendorProfileInput {
  name: string; category: CategoryId; description: string; quartier: string; landmark: string; phone: string;
  hours: Hours; lat?: number; lng?: number; preciseLocation?: boolean; avatar?: string; announcement?: string;
}
export interface DishInput { name: string; description: string; price: number; category: CategoryId; customCategory?: string; photo?: string; photos?: string[]; photoSizes?: ({ width: number; height: number } | null)[]; photoFocal?: { x: number; y: number }; available: boolean }
export interface ReviewInput { vendorId: string; dishId?: string; rating: number; comment: string; quartier: string; photo?: string }

interface Store {
  db: DB;
  account: Account | null;
  role: Role | null;
  myVendor: Vendor | null;
  /** True tant que la session et le catalogue en ligne se chargent. */
  loading: boolean;
  /** Réglages publics lus dans app_settings (lancement gratuit, essai). */
  settings: { launchFree: boolean; trialDays: number | null };
  recovered: boolean;
  favorites: Favorites;
  /** Une écriture en ligne a échoué et a été annulée ; message générique à l'écran. */
  storageError: boolean;
  /** Le catalogue en ligne n'a pas pu être chargé. */
  loadError: boolean;
  refresh: () => Promise<void>;
  signUp: (i: { role: Role; name: string; identifier: string; password: string; captchaToken?: string }) => Promise<Result<Account>>;
  signIn: (identifier: string, password: string, captchaToken?: string) => Promise<Result<Account>>;
  signOut: () => void;
  createVendor: (i: VendorProfileInput) => Promise<Result<Vendor>>;
  updateVendor: (patch: Partial<VendorProfileInput> & { forceClosed?: boolean; forceOpen?: boolean }) => Promise<Result>;
  saveDish: (id: string | null, i: DishInput) => Promise<Result<Dish>>;
  toggleDish: (id: string) => Result;
  archiveDish: (id: string, archived: boolean) => Result;
  deleteDish: (id: string) => Result;
  restoreDish: (dish: Dish) => Result;
  toggleFavDish: (id: string) => boolean;
  addReview: (i: ReviewInput) => Promise<Result<Review>>;
  track: (vendorId: string, type: EventType, dishId?: string) => void;
  resetDemo: () => void;
}

/* ---------- lignes telles que stockées en base ---------- */

interface VendorRow {
  id: string; owner_id: string; name: string; description: string | null; announcement: string | null;
  category: CategoryId; quartier: string; city: string; landmark: string;
  lat: number; lng: number; precise_location: boolean; phone: string; hours: Hours;
  force_closed: boolean; force_open: boolean; avatar_path: string | null; color: string | null;
  verified: boolean; created_at: string; subscription_expires_at: string | null;
}
interface DishRow {
  id: string; vendor_id: string; name: string; description: string | null; price: number;
  category: CategoryId; custom_category: string | null; photo_paths: string[];
  photo_sizes?: unknown; photo_focal?: unknown;
  available: boolean; archived: boolean; created_at: string;
}
interface ReviewRow {
  id: string; vendor_id: string; dish_id: string | null; author_id: string | null; author_name: string;
  rating: number | null; comment: string | null; quartier: string | null; created_at: string;
}
interface ProfileRow { id: string; name: string; role: Role }
interface EventRow { vendor_id: string; dish_id: string | null; type: EventType; created_at: string }

function mapVendor(r: VendorRow): Vendor {
  return {
    id: r.id, ownerId: r.owner_id, name: r.name, description: r.description ?? "",
    announcement: r.announcement ?? undefined, category: r.category,
    quartier: r.quartier, city: r.city, landmark: r.landmark,
    lat: Number(r.lat), lng: Number(r.lng), preciseLocation: r.precise_location,
    phone: r.phone, hours: r.hours ?? { days: [1, 2, 3, 4, 5, 6], open: "08:00", close: "20:00" },
    forceClosed: r.force_closed, forceOpen: r.force_open,
    verified: r.verified, avatar: photoPublicUrl(r.avatar_path), color: r.color ?? "#A34A2A",
    createdAt: r.created_at,
    subscription: {
      plan: "Formule de lancement",
      expiresAt: r.subscription_expires_at ?? new Date(Date.now() + 30 * 86_400_000).toISOString(),
      isDemo: false,
    },
  };
}

function parsePhotoSizes(raw: unknown): Dish["photoSizes"] {
  if (!Array.isArray(raw)) return undefined;
  const sizes = raw.map((s) => {
    const o = s as { width?: unknown; height?: unknown } | null;
    const w = Number(o?.width), h = Number(o?.height);
    return o && w > 0 && h > 0 ? { width: w, height: h } : null;
  });
  return sizes.some(Boolean) ? sizes : undefined;
}

function parsePhotoFocal(raw: unknown): Dish["photoFocal"] {
  const o = raw as { x?: unknown; y?: unknown } | null;
  if (!o) return undefined;
  const x = Number(o.x), y = Number(o.y);
  if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) return undefined;
  return { x, y };
}

function mapDish(r: DishRow): Dish {
  const photos = (r.photo_paths ?? []).map((p) => photoPublicUrl(p)).filter((p): p is string => !!p);
  return {
    id: r.id, vendorId: r.vendor_id, name: r.name, description: r.description ?? "",
    price: r.price, category: r.category, customCategory: r.custom_category ?? undefined,
    photo: photos[0], photos,
    photoSizes: parsePhotoSizes(r.photo_sizes), photoFocal: parsePhotoFocal(r.photo_focal),
    available: r.available, archived: r.archived, createdAt: r.created_at,
  };
}

function mapReview(r: ReviewRow): Review {
  return {
    id: r.id, vendorId: r.vendor_id, dishId: r.dish_id ?? undefined, accountId: r.author_id ?? "",
    author: r.author_name || "Client", rating: r.rating ?? 0, comment: r.comment ?? "",
    quartier: r.quartier ?? "", createdAt: r.created_at,
  };
}

function buildAccount(s: StoredSession, p: ProfileRow | null, vendorId?: string, roleHint?: Role): Account {
  const meta = (s.user.user_metadata ?? {}) as Record<string, unknown>;
  const role: Role =
    p?.role ?? (vendorId ? "vendor" : meta.role === "vendor" || roleHint === "vendor" ? "vendor" : "client");
  return {
    id: s.user.id,
    name: p?.name || (typeof meta.name === "string" && meta.name ? meta.name : "Compte"),
    identifier: emailToIdentifier(s.user.email),
    passHash: "",
    role,
    ...(vendorId ? { vendorId } : {}),
  };
}

function readGuestFavs(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_FAV_KEY);
    const arr = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeGuestFavs(ids: string[]): void {
  try {
    localStorage.setItem(GUEST_FAV_KEY, JSON.stringify(ids));
  } catch {
    /* stockage indisponible */
  }
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<StoredSession | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [myEvents, setMyEvents] = useState<AnalyticsEvent[]>([]);
  const [favIds, setFavIds] = useState<string[]>([]);
  const [guestFavs, setGuestFavs] = useState<string[]>(() => readGuestFavs());
  const [settings, setSettings] = useState<{ launchFree: boolean; trialDays: number | null }>({ launchFree: true, trialDays: null });
  const [storageError, setStorageError] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const sessionRef = useRef(session);
  sessionRef.current = session;
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const vendorsRef = useRef(vendors);
  vendorsRef.current = vendors;
  const dishesRef = useRef(dishes);
  dishesRef.current = dishes;
  const reviewsRef = useRef(reviews);
  reviewsRef.current = reviews;
  const favIdsRef = useRef(favIds);
  favIdsRef.current = favIds;
  const guestFavsRef = useRef(guestFavs);
  guestFavsRef.current = guestFavs;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const pendingDeletes = useRef(new Map<string, Promise<void>>());
  const adopting = useRef<string | null>(null);

  const getToken = useCallback(async (): Promise<string | null> => {
    const s = await validSession();
    if (s) setSession(s);
    return s?.access_token ?? null;
  }, []);

  const myVendorId = useCallback((): string | null => {
    const uid = sessionRef.current?.user.id;
    return uid ? vendorsRef.current.find((v) => v.ownerId === uid)?.id ?? null : null;
  }, []);

  /** Catalogue public + réglages : lisibles même sans compte. */
  const loadPublic = useCallback(async () => {
    const [vs, ds, rs, ss] = await Promise.allSettled([
      // Les avis sont lus sans author_id en anonyme (colonne réservée aux comptes).
      restSelect<VendorRow>("vendors", "select=*&order=created_at.asc"),
      restSelect<DishRow>("dishes", "select=*&order=created_at.asc&limit=1000"),
      restSelect<ReviewRow>("reviews", "select=id,vendor_id,dish_id,author_name,rating,comment,quartier,created_at&order=created_at.desc&limit=1000"),
      restSelect<{ key: string; value: unknown }>("app_settings", "select=key,value"),
    ]);
    setLoadError(vs.status === "rejected" || ds.status === "rejected");
    if (vs.status === "fulfilled") setVendors(vs.value.map(mapVendor));
    if (ds.status === "fulfilled") setDishes(ds.value.map(mapDish));
    if (rs.status === "fulfilled") setReviews(rs.value.map(mapReview));
    if (ss.status === "fulfilled") {
      const map = new Map(ss.value.map((r) => [r.key, r.value]));
      const trial = map.get("trial_days");
      setSettings({
        launchFree: map.get("launch_free") !== false,
        trialDays: typeof trial === "number" ? trial : null,
      });
    }
  }, []);

  /** Profil, favoris et statistiques du compte connecté. Retourne le profil effectif. */
  const adoptSession = useCallback(async (s: StoredSession): Promise<ProfileRow | null> => {
    if (adopting.current === s.access_token) return profileRef.current;
    adopting.current = s.access_token;
    try {
      setSession(s);
      const token = s.access_token;
      const now = new Date();
      // Un mois par requête : l'API peut plafonner les lignes retournées.
      const monthQueries = Array.from({ length: 6 }, (_, i) => {
        const start = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
        const end = new Date(now.getFullYear(), now.getMonth() - (4 - i), 1);
        return `created_at=gte.${start.toISOString()}&created_at=lt.${end.toISOString()}`;
      });
      const [profiles, favs, ...eventLists] = await Promise.all([
        restSelect<ProfileRow>("profiles", `select=id,name,role&id=eq.${s.user.id}`, token).catch(() => [] as ProfileRow[]),
        restSelect<{ dish_id: string }>("favorites", `select=dish_id&user_id=eq.${s.user.id}&order=created_at.desc`, token).catch(() => [] as { dish_id: string }[]),
        ...monthQueries.map((q) =>
          restSelect<EventRow>("events", `select=vendor_id,dish_id,type,created_at&${q}&limit=1000`, token).catch(() => [] as EventRow[]),
        ),
      ]);
      let effective = profiles[0] ?? null;
      if (!effective) {
        // Filet de sécurité : le trigger d'inscription crée le profil ; s'il manque, on reconstruit depuis les métadonnées.
        const meta = (s.user.user_metadata ?? {}) as Record<string, unknown>;
        effective = {
          id: s.user.id,
          name: typeof meta.name === "string" ? meta.name : "",
          role: meta.role === "vendor" ? "vendor" : "client",
        };
        try {
          await restInsert("profiles", { id: effective.id, name: effective.name, role: effective.role }, token);
        } catch {
          /* pas de droit d'insertion directe : le profil local suffit pour cette session */
        }
      }
      setProfile(effective);
      // Les favoris enregistrés comme invité sur cet appareil rejoignent le compte (comme avant).
      const guest = readGuestFavs();
      const serverIds = favs.map((f) => f.dish_id);
      if (guest.length) {
        writeGuestFavs([]);
        setGuestFavs([]);
        await Promise.allSettled(
          guest.filter((id) => !serverIds.includes(id)).map((dishId) =>
            restUpsert("favorites", { user_id: s.user.id, dish_id: dishId }, "user_id,dish_id", token),
          ),
        );
      }
      setFavIds([...new Set([...serverIds, ...guest])]);
      // RLS : seules les statistiques de mes propres boutiques sont visibles ici.
      setMyEvents(
        eventLists.flat().map((e) => ({
          vendorId: e.vendor_id,
          type: e.type,
          dishId: e.dish_id ?? undefined,
          ts: Date.parse(e.created_at) || 0,
        })),
      );
      return effective;
    } finally {
      adopting.current = null;
    }
  }, []);

  // Chargement initial : catalogue public + session éventuelle déjà stockée.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [s] = await Promise.all([validSession(), loadPublic()]);
        if (alive && s) await adoptSession(s);
      } catch {
        /* hors-ligne dès l'ouverture : le bandeau réseau et les caches prendront le relais */
      }
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [adoptSession, loadPublic]);

  // Session modifiée dans un autre onglet (connexion, déconnexion, jeton renouvelé).
  useEffect(
    () =>
      onSessionChange(() => {
        const s = getStoredSession();
        const cur = sessionRef.current;
        if (!s) {
          if (cur) {
            setSession(null);
            setProfile(null);
            setMyEvents([]);
            setFavIds([]);
            setGuestFavs(readGuestFavs());
          }
          return;
        }
        if (s.access_token === cur?.access_token) return;
        if (s.user.id === cur?.user.id) {
          setSession(s);
          return;
        }
        void adoptSession(s);
      }),
    [adoptSession],
  );

  const refresh = useCallback(async () => {
    await loadPublic();
    const s = sessionRef.current;
    if (s) await adoptSession(s);
  }, [adoptSession, loadPublic]);

  /* ---------- dérivés ---------- */

  const myVendor = useMemo(() => {
    const uid = session?.user.id;
    return uid ? vendors.find((v) => v.ownerId === uid) ?? null : null;
  }, [session, vendors]);

  const role: Role | null = useMemo(() => {
    if (!session) return null;
    if (profile?.role) return profile.role;
    if (myVendor) return "vendor";
    const meta = (session.user.user_metadata ?? {}) as Record<string, unknown>;
    return meta.role === "vendor" ? "vendor" : "client";
  }, [session, profile, myVendor]);

  const account: Account | null = useMemo(
    () => (session ? buildAccount(session, profile, myVendor?.id, role ?? undefined) : null),
    [session, profile, myVendor, role],
  );

  const favorites: Favorites = account ? { dishes: favIds, vendors: [] } : { dishes: guestFavs, vendors: [] };

  const db = useMemo<DB>(
    () => ({
      accounts: account ? [account] : [],
      vendors,
      dishes,
      reviews,
      events: myEvents,
      favorites: {
        guest: { dishes: guestFavs, vendors: [] },
        ...(account ? { [account.id]: { dishes: favIds, vendors: [] } } : {}),
      },
      sessionAccountId: account?.id ?? null,
    }),
    [account, vendors, dishes, reviews, myEvents, favIds, guestFavs],
  );

  /* ---------- authentification ---------- */

  const signUp: Store["signUp"] = useCallback(
    async ({ role: wantedRole, name, identifier, password, captchaToken }) => {
      const id = normalizeIdentifier(identifier);
      if (!id) return { ok: false, error: "Entrez un numéro à 8 chiffres ou une adresse e-mail valide." };
      if (name.trim().length < 2) return { ok: false, error: "Indiquez votre nom." };
      if (password.length < 6) return { ok: false, error: "Le mot de passe doit contenir au moins 6 caractères." };
      const email = identifierToEmail(id.value);
      try {
        const { session: created } = await signUpWithEmail(email, password, { name: name.trim(), role: wantedRole }, captchaToken);
        const sess = created ?? (await signInWithEmail(email, password).catch(() => null));
        if (!sess) return { ok: false, error: "Compte créé : connectez-vous avec votre identifiant." };
        const effective = await adoptSession(sess);
        return { ok: true, data: buildAccount(sess, effective, undefined, wantedRole) };
      } catch (e) {
        return { ok: false, error: authErrorMessage(e, "Création de compte impossible. Réessayez dans un moment.") };
      }
    },
    [adoptSession],
  );

  const signIn: Store["signIn"] = useCallback(
    async (identifier, password, captchaToken) => {
      const id = normalizeIdentifier(identifier);
      if (!id) return { ok: false, error: "Identifiant invalide : numéro à 8 chiffres ou e-mail." };
      if (!password) return { ok: false, error: "Entrez votre mot de passe." };
      try {
        const sess = await signInWithEmail(identifierToEmail(id.value), password, captchaToken);
        const effective = await adoptSession(sess);
        const vendor = vendorsRef.current.find((v) => v.ownerId === sess.user.id);
        return { ok: true, data: buildAccount(sess, effective, vendor?.id) };
      } catch (e) {
        return { ok: false, error: authErrorMessage(e, "Identifiant ou mot de passe incorrect.") };
      }
    },
    [adoptSession],
  );

  const signOut = useCallback(() => {
    setSession(null);
    setProfile(null);
    setMyEvents([]);
    setFavIds([]);
    setGuestFavs(readGuestFavs());
    void signOutSession();
  }, []);

  /* ---------- boutique ---------- */

  const resolveAvatarPath = useCallback(
    async (avatar: string | undefined, userId: string, token: string): Promise<string | null> => {
      if (!avatar) return null;
      if (avatar.startsWith("data:")) return uploadPhoto(avatar, userId, token);
      return toPhotoPath(avatar);
    },
    [],
  );

  const createVendor: Store["createVendor"] = useCallback(
    async (i) => {
      const sess = sessionRef.current;
      if (!sess) return { ok: false, error: "Réservé aux comptes vendeur." };
      const meta = (sess.user.user_metadata ?? {}) as Record<string, unknown>;
      const isVendor =
        profileRef.current?.role === "vendor" ||
        meta.role === "vendor" ||
        vendorsRef.current.some((v) => v.ownerId === sess.user.id);
      if (!isVendor) return { ok: false, error: "Réservé aux comptes vendeur." };
      if (vendorsRef.current.some((v) => v.ownerId === sess.user.id)) return { ok: false, error: "Votre boutique existe déjà." };
      if (i.name.trim().length < 2) return { ok: false, error: "Indiquez le nom de votre commerce." };
      if (!i.quartier.trim()) return { ok: false, error: "Indiquez votre quartier." };
      if (!i.landmark.trim()) return { ok: false, error: "Indiquez votre point de référence." };
      if (localPhone(i.phone).length !== 8) return { ok: false, error: "Indiquez un numéro à 8 chiffres." };
      const token = await getToken();
      if (!token) return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
      let avatarPath: string | null;
      try {
        avatarPath = await resolveAvatarPath(i.avatar, sess.user.id, token);
      } catch {
        return { ok: false, error: "La photo n'a pas pu être envoyée. Réessayez ou retirez-la." };
      }
      const base = QUARTIERS[i.quartier] ?? QUARTIERS["Centre-ville"];
      try {
        const row = await restInsert<VendorRow>(
          "vendors",
          {
            owner_id: sess.user.id,
            name: i.name.trim(),
            description: i.description.trim(),
            announcement: i.announcement?.trim() ? i.announcement.trim() : null,
            category: i.category,
            quartier: i.quartier.trim(),
            city: "Burkina Faso",
            landmark: i.landmark.trim(),
            lat: i.lat ?? base.lat,
            lng: i.lng ?? base.lng,
            precise_location: !!i.preciseLocation,
            phone: localPhone(i.phone),
            hours: i.hours,
            avatar_path: avatarPath,
            color: COLORS[vendorsRef.current.length % COLORS.length],
          },
          token,
        );
        const v = mapVendor(row);
        setVendors((vs) => (vs.some((x) => x.id === v.id) ? vs : [...vs, v]));
        return { ok: true, data: v };
      } catch (e) {
        if (e instanceof SbError && e.status === 409) return { ok: false, error: "Votre boutique existe déjà." };
        return { ok: false, error: authErrorMessage(e, "Création de la boutique impossible. Réessayez.") };
      }
    },
    [getToken, resolveAvatarPath],
  );

  const updateVendor: Store["updateVendor"] = useCallback(
    async (patch) => {
      const sess = sessionRef.current;
      const mine = sess ? vendorsRef.current.find((v) => v.ownerId === sess.user.id) ?? null : null;
      if (!sess || !mine) return { ok: false, error: "Accès refusé." };
      if (patch.quartier !== undefined && !patch.quartier.trim()) return { ok: false, error: "Indiquez votre quartier." };
      if (patch.landmark !== undefined && !patch.landmark.trim()) return { ok: false, error: "Indiquez votre point de référence." };
      if (patch.phone !== undefined && localPhone(patch.phone).length !== 8) return { ok: false, error: "Indiquez un numéro à 8 chiffres." };
      const token = await getToken();
      if (!token) return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
      const body: Record<string, unknown> = {};
      if (patch.name !== undefined) body.name = patch.name.trim();
      if (patch.category !== undefined) body.category = patch.category;
      if (patch.description !== undefined) body.description = patch.description.trim();
      if (patch.announcement !== undefined) body.announcement = patch.announcement.trim() || null;
      if (patch.quartier !== undefined) body.quartier = patch.quartier.trim();
      if (patch.landmark !== undefined) body.landmark = patch.landmark.trim();
      if (patch.phone !== undefined) body.phone = localPhone(patch.phone);
      if (patch.hours !== undefined) body.hours = patch.hours;
      if (patch.forceClosed !== undefined) body.force_closed = patch.forceClosed;
      if (patch.forceOpen !== undefined) body.force_open = patch.forceOpen;
      if (patch.lat !== undefined) body.lat = patch.lat;
      if (patch.lng !== undefined) body.lng = patch.lng;
      if (patch.preciseLocation !== undefined) body.precise_location = patch.preciseLocation;
      if (patch.quartier && patch.quartier !== mine.quartier && patch.lat === undefined && !mine.preciseLocation) {
        const q = QUARTIERS[patch.quartier];
        if (q) {
          body.lat = q.lat;
          body.lng = q.lng;
        }
      }
      if ("avatar" in patch) {
        try {
          body.avatar_path = await resolveAvatarPath(patch.avatar, sess.user.id, token);
        } catch {
          return { ok: false, error: "La photo n'a pas pu être envoyée. Réessayez ou retirez-la." };
        }
      }
      try {
        const row = await restUpdate<VendorRow>("vendors", `id=eq.${mine.id}`, body, token);
        setVendors((vs) => vs.map((v) => (v.id === row.id ? mapVendor(row) : v)));
        return { ok: true, data: undefined };
      } catch (e) {
        return { ok: false, error: authErrorMessage(e, "Enregistrement impossible. Réessayez.") };
      }
    },
    [getToken, resolveAvatarPath],
  );

  /* ---------- plats ---------- */

  const saveDish: Store["saveDish"] = useCallback(
    async (id, i) => {
      const sess = sessionRef.current;
      const mineId = myVendorId();
      if (!sess || !mineId) return { ok: false, error: "Accès refusé." };
      if (i.name.trim().length < 2) return { ok: false, error: "Donnez un nom au plat." };
      if (!Number.isFinite(i.price) || i.price < 50) return { ok: false, error: "Indique un prix (minimum 50 F)." };
      const sourcesAll = i.photos?.length ? i.photos : i.photo ? [i.photo] : [];
      if (!sourcesAll.length) return { ok: false, error: "Ajoute au moins une photo de ton plat — les clients mangent d'abord avec les yeux." };
      const existing = id ? dishesRef.current.find((d) => d.id === id) ?? null : null;
      if (id && (!existing || existing.vendorId !== mineId)) return { ok: false, error: "Ce plat ne vous appartient pas." };
      const token = await getToken();
      if (!token) return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
      // Photos : les data URLs partent dans le Storage ; les chemins déjà en ligne sont conservés.
      const sources = sourcesAll;
      const paths: string[] = [];
      for (const src of sources.slice(0, 5)) {
        if (src.startsWith("data:")) {
          try {
            paths.push(await uploadPhoto(src, sess.user.id, token));
          } catch (e) {
            return { ok: false, error: authErrorMessage(e, "La photo n'a pas pu être envoyée. Vérifie ta connexion, puis réessaie — ou retire-la et choisis-en une autre.") };
          }
        } else {
          const p = toPhotoPath(src);
          if (p) paths.push(p);
        }
      }
      if (!paths.length) return { ok: false, error: "Ajoute au moins une photo de ton plat — les clients mangent d'abord avec les yeux." };
      const body = {
        name: i.name.trim(),
        description: i.description.trim(),
        price: Math.round(i.price),
        category: i.category,
        custom_category: i.customCategory?.trim() ? i.customCategory.trim() : null,
        photo_paths: paths,
        // Dimensions alignees sur les photos conservees ; jamais d'ecrasement
        // par du vide quand le formulaire n'en fournit pas (edition ancienne).
        photo_sizes: (i.photoSizes ?? existing?.photoSizes ?? []).slice(0, paths.length).map((s) => (s && s.width > 0 && s.height > 0 ? s : null)),
        photo_focal: parsePhotoFocal(i.photoFocal) ?? parsePhotoFocal(existing?.photoFocal) ?? null,
        available: i.available,
      };
      try {
        const row = existing
          ? await restUpdate<DishRow>("dishes", `id=eq.${existing.id}`, body, token)
          : await restInsert<DishRow>("dishes", { ...body, vendor_id: mineId }, token);
        const dish = mapDish(row);
        setDishes((ds) => (existing ? ds.map((d) => (d.id === dish.id ? dish : d)) : [dish, ...ds]));
        return { ok: true, data: dish };
      } catch (e) {
        return { ok: false, error: authErrorMessage(e, "Enregistrement du plat impossible. Réessayez.") };
      }
    },
    [getToken, myVendorId],
  );

  /** Écriture optimiste d'un plat : appliquée tout de suite, annulée si le serveur refuse. */
  const persistDishPatch = useCallback(
    (id: string, patch: Record<string, unknown>, revert: (d: Dish) => Dish) => {
      const before = dishesRef.current.find((d) => d.id === id);
      void (async () => {
        const token = await getToken();
        if (!token) {
          if (before) setDishes((ds) => ds.map((d) => (d.id === id ? revert(before) : d)));
          setStorageError(true);
          return;
        }
        try {
          await restUpdate("dishes", `id=eq.${id}`, patch, token);
        } catch {
          if (before) setDishes((ds) => ds.map((d) => (d.id === id ? revert(before) : d)));
          setStorageError(true);
        }
      })();
    },
    [getToken],
  );

  const toggleDish: Store["toggleDish"] = useCallback(
    (id) => {
      const dish = dishesRef.current.find((d) => d.id === id);
      if (!dish || dish.vendorId !== myVendorId()) return { ok: false, error: "Accès refusé." };
      const next = !dish.available;
      setDishes((ds) => ds.map((d) => (d.id === id ? { ...d, available: next } : d)));
      persistDishPatch(id, { available: next }, (before) => ({ ...before }));
      return { ok: true, data: undefined };
    },
    [myVendorId, persistDishPatch],
  );

  const archiveDish: Store["archiveDish"] = useCallback(
    (id, archived) => {
      const dish = dishesRef.current.find((d) => d.id === id);
      if (!dish || dish.vendorId !== myVendorId()) return { ok: false, error: "Accès refusé." };
      setDishes((ds) => ds.map((d) => (d.id === id ? { ...d, archived } : d)));
      persistDishPatch(id, { archived }, (before) => ({ ...before }));
      return { ok: true, data: undefined };
    },
    [myVendorId, persistDishPatch],
  );

  const deleteDish: Store["deleteDish"] = useCallback(
    (id) => {
      const list = dishesRef.current;
      const idx = list.findIndex((d) => d.id === id);
      const dish = idx >= 0 ? list[idx] : undefined;
      if (!dish || dish.vendorId !== myVendorId()) return { ok: false, error: "Accès refusé." };
      setDishes((ds) => ds.filter((d) => d.id !== id));
      setFavIds((f) => f.filter((x) => x !== id));
      const revert = () =>
        setDishes((ds) => {
          if (ds.some((d) => d.id === id)) return ds;
          const next = [...ds];
          next.splice(Math.min(idx, next.length), 0, dish);
          return next;
        });
      const p = (async () => {
        const token = await getToken();
        if (!token) {
          revert();
          setStorageError(true);
          return;
        }
        try {
          await restDelete("dishes", `id=eq.${id}`, token);
        } catch {
          revert();
          setStorageError(true);
        }
      })();
      pendingDeletes.current.set(id, p);
      return { ok: true, data: undefined };
    },
    [getToken, myVendorId],
  );

  /** Annule une suppression : remet le plat en ligne tel qu'il était. */
  const restoreDish: Store["restoreDish"] = useCallback(
    (dish) => {
      if (!sessionRef.current || dish.vendorId !== myVendorId()) return { ok: false, error: "Accès refusé." };
      setDishes((ds) => (ds.some((d) => d.id === dish.id) ? ds : [dish, ...ds]));
      void (async () => {
        await pendingDeletes.current.get(dish.id)?.catch(() => undefined);
        pendingDeletes.current.delete(dish.id);
        const token = await getToken();
        if (!token) {
          setStorageError(true);
          return;
        }
        const sources = dish.photos?.length ? dish.photos : dish.photo ? [dish.photo] : [];
        const paths = sources.map((s) => toPhotoPath(s)).filter((p): p is string => !!p);
        try {
          await restInsert(
            "dishes",
            {
              id: dish.id,
              vendor_id: dish.vendorId,
              name: dish.name,
              description: dish.description,
              price: dish.price,
              category: dish.category,
              custom_category: dish.customCategory ?? null,
              photo_paths: paths,
              photo_sizes: dish.photoSizes ?? null,
              photo_focal: dish.photoFocal ?? null,
              available: dish.available,
              archived: dish.archived ?? false,
            },
            token,
          );
        } catch (e) {
          // 409 : la suppression n'avait pas abouti, le plat est toujours en ligne.
          if (!(e instanceof SbError && e.status === 409)) setStorageError(true);
        }
      })();
      return { ok: true, data: undefined };
    },
    [getToken, myVendorId],
  );

  /* ---------- statistiques & favoris ---------- */

  const track: Store["track"] = useCallback(
    (vendorId, type, dishId) => {
      const uid = sessionRef.current?.user.id;
      if (!uid) return; // record_event exige un compte connecté (les visiteurs anonymes ne sont pas comptés)
      if (myVendorId() === vendorId) return; // pas ses propres actions
      void (async () => {
        const token = await getToken();
        if (!token) return;
        try {
          await rpc("record_event", { p_vendor: vendorId, p_type: type, p_dish: dishId ?? null }, token);
        } catch {
          /* hors-ligne ou déjà compté cette heure : silencieux */
        }
      })();
    },
    [getToken, myVendorId],
  );

  const toggleFavDish = useCallback(
    (id: string) => {
      const dish = dishesRef.current.find((item) => item.id === id);
      if (!dish) return false;
      const uid = sessionRef.current?.user.id;
      if (!uid) {
        const has = guestFavsRef.current.includes(id);
        const next = has ? guestFavsRef.current.filter((x) => x !== id) : [...guestFavsRef.current, id];
        setGuestFavs(next);
        writeGuestFavs(next);
        if (!has) track(dish.vendorId, "favorite", id);
        return !has;
      }
      const prev = favIdsRef.current;
      const has = prev.includes(id);
      setFavIds(has ? prev.filter((x) => x !== id) : [id, ...prev]);
      if (!has) track(dish.vendorId, "favorite", id);
      void (async () => {
        const token = await getToken();
        if (!token) {
          setFavIds(prev);
          setStorageError(true);
          return;
        }
        try {
          if (has) await restDelete("favorites", `user_id=eq.${uid}&dish_id=eq.${id}`, token);
          else await restUpsert("favorites", { user_id: uid, dish_id: id }, "user_id,dish_id", token);
        } catch {
          setFavIds(prev);
          setStorageError(true);
        }
      })();
      return !has;
    },
    [getToken, track],
  );

  /* ---------- avis ---------- */

  const addReview: Store["addReview"] = useCallback(
    async (i) => {
      const sess = sessionRef.current;
      if (!sess) return { ok: false, error: "Connectez-vous pour noter ou donner un avis." };
      const vendor = vendorsRef.current.find((v) => v.id === i.vendorId);
      if (!vendor || vendor.ownerId === sess.user.id) return { ok: false, error: "Vous ne pouvez pas noter votre propre boutique." };
      if (i.dishId && !dishesRef.current.some((dish) => dish.id === i.dishId && dish.vendorId === i.vendorId)) {
        return { ok: false, error: "Ce plat appartient à une autre boutique." };
      }
      // Une fiche par client, boutique et plat : une note de plat ne remplace pas l'avis du restaurant.
      const sameScope = (x: Review) => x.vendorId === i.vendorId && x.accountId === sess.user.id && (i.dishId ? x.dishId === i.dishId : !x.dishId);
      const old = reviewsRef.current.find(sameScope);
      const rating = i.rating || old?.rating || 0;
      const comment = i.comment.trim() || old?.comment || "";
      if (!Number.isInteger(rating) || rating < 0 || rating > 5) return { ok: false, error: "Choisissez une note de 1 à 5." };
      if (!rating && comment.length < 3) return { ok: false, error: "Écrivez quelques mots." };
      const token = await getToken();
      if (!token) return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
      const quartier = i.quartier.trim();
      try {
        // Le trigger serveur remplit author_name depuis le profil.
        const row = old
          ? await restUpdate<ReviewRow>("reviews", `id=eq.${old.id}`, { rating: rating || null, comment, quartier }, token)
          : await restInsert<ReviewRow>(
              "reviews",
              { vendor_id: i.vendorId, dish_id: i.dishId ?? null, author_id: sess.user.id, rating: rating || null, comment, quartier },
              token,
            );
        const review = mapReview(row);
        setReviews((rs) => [review, ...rs.filter((x) => x.id !== review.id && !sameScope(x))]);
        return { ok: true, data: review };
      } catch (e) {
        if (e instanceof SbError && e.status === 409) return { ok: false, error: "Vous avez déjà noté ce commerce." };
        return { ok: false, error: authErrorMessage(e, "Votre avis n'a pas pu être enregistré. Réessayez.") };
      }
    },
    [getToken],
  );

  const resetDemo = useCallback(() => {
    try {
      localStorage.removeItem("ou-manger:db:v1");
    } catch {
      /* ignore */
    }
    writeGuestFavs([]);
    setGuestFavs([]);
    setSession(null);
    setProfile(null);
    setMyEvents([]);
    setFavIds([]);
    setStorageError(false);
    void signOutSession();
    void loadPublic();
  }, [loadPublic]);

  const value: Store = {
    db,
    account,
    role,
    myVendor,
    loading,
    settings,
    recovered: false,
    favorites,
    storageError,
    loadError,
    refresh,
    signUp,
    signIn,
    signOut,
    createVendor,
    updateVendor,
    saveDish,
    toggleDish,
    archiveDish,
    deleteDish,
    restoreDish,
    toggleFavDish,
    addReview,
    track,
    resetDemo,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider manquant");
  return s;
}
