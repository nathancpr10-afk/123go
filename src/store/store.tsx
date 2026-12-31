/**
 * Store de l'application — couche d'accès aux données.
 *
 * Aujourd'hui : persistance locale (localStorage) avec données de démonstration.
 * Demain : chaque action ci-dessous correspond à un appel Supabase (Auth, tables `vendors`, `dishes`,
 * `reviews`, `events`, `favorites`). Les contrôles d'autorisation présents ici (rôle, propriété des données)
 * doivent être doublés par des politiques RLS côté serveur — voir `supabase/schema.sql`.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Account, AnalyticsEvent, CategoryId, DB, Dish, EventType, Favorites, Hours, Result, Review, Role, Vendor } from "../lib/types";
import { seedDB } from "../data/seed";
import { hashPassword } from "../lib/crypto";
import { normalizeIdentifier, uid } from "../lib/format";
import { QUARTIERS } from "../lib/geo";
import { migrateStorage } from "../lib/storage";

migrateStorage();

const KEY = "ou-manger:db:v1";
const COLORS = ["#173D32", "#102C26", "#202522", "#B96B45", "#5C635C", "#7D3F25"];
const GUEST = "guest";
const EMPTY_FAV: Favorites = { dishes: [], vendors: [] };

type LoadState = "ready" | "recovered";

/** Garde une copie des données illisibles avant qu'elles soient remplacées. */
function backup(raw: string) {
  try { localStorage.setItem(`${KEY}:backup`, raw); } catch { /* stockage plein */ }
}

const localPhone = (p: string) => p.replace(/\D/g, "").replace(/^226/, "");

const LEGACY_DEMO_QUARTIERS: Record<string, string> = {
  v1: "Bindougousso", v2: "Ouezzinville", v3: "Dogona", v4: "Bindougousso",
  v5: "Ouezzinville", v6: "Dogona", v7: "Centre-ville",
};

/** Localise les anciennes données locales sans changer les comptes ni les identifiants. */
function localizeDB(db: DB): DB {
  const vendors = db.vendors.map((vendor) => {
    const legacyDemo = !!vendor.isDemo && vendor.city === "Ouagadougou" && LEGACY_DEMO_QUARTIERS[vendor.id];
    const quartier = legacyDemo ? LEGACY_DEMO_QUARTIERS[vendor.id] : vendor.quartier;
    const city = vendor.city === "Ouagadougou" ? "Bobo-Dioulasso" : vendor.city;
    const next = { ...vendor, city, quartier, landmark: legacyDemo ? "" : vendor.landmark };
    if (vendor.city === "Ouagadougou" && !vendor.preciseLocation) {
      const pos = QUARTIERS[quartier] ?? QUARTIERS["Centre-ville"];
      next.lat = pos.lat;
      next.lng = pos.lng;
    }
    if (next.subscription.plan === "Formule de démonstration") {
      next.subscription = { ...next.subscription, plan: "Formule de lancement" };
    }
    return next;
  });
  const byId = new Map(vendors.map((v) => [v.id, v]));
  const reviews = db.reviews.map((review) => {
    const vendor = byId.get(review.vendorId);
    return vendor?.isDemo && LEGACY_DEMO_QUARTIERS[vendor.id] ? { ...review, quartier: vendor.quartier } : review;
  });
  return { ...db, vendors, reviews };
}

function load(): { db: DB; state: LoadState } {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const db = JSON.parse(raw) as DB;
      if (db && Array.isArray(db.vendors) && Array.isArray(db.dishes) && Array.isArray(db.accounts)) {
        return { db: localizeDB({ ...db, reviews: Array.isArray(db.reviews) ? db.reviews : [], events: Array.isArray(db.events) ? db.events : [], favorites: db.favorites ?? {} }), state: "ready" };
      }
      backup(raw);
      return { db: localizeDB(seedDB()), state: "recovered" };
    }
    return { db: localizeDB(seedDB()), state: "ready" };
  } catch {
    try { const raw = localStorage.getItem(KEY); if (raw) backup(raw); } catch { /* stockage indisponible */ }
    return { db: localizeDB(seedDB()), state: "recovered" };
  }
}

export interface VendorProfileInput {
  name: string; category: CategoryId; description: string; quartier: string; landmark: string; phone: string;
  hours: Hours; lat?: number; lng?: number; preciseLocation?: boolean; avatar?: string; announcement?: string;
}
export interface DishInput { name: string; description: string; price: number; category: CategoryId; customCategory?: string; photo?: string; photos?: string[]; available: boolean }
export interface ReviewInput { vendorId: string; dishId?: string; rating: number; comment: string; quartier: string; photo?: string }

interface Store {
  db: DB;
  account: Account | null;
  role: Role | null;
  myVendor: Vendor | null;
  recovered: boolean;
  favorites: Favorites;
  storageError: boolean;
  signUp: (i: { role: Role; name: string; identifier: string; password: string }) => Promise<Result<Account>>;
  signIn: (identifier: string, password: string) => Promise<Result<Account>>;
  signOut: () => void;
  createVendor: (i: VendorProfileInput) => Result<Vendor>;
  updateVendor: (patch: Partial<VendorProfileInput> & { forceClosed?: boolean; forceOpen?: boolean }) => Result;
  saveDish: (id: string | null, i: DishInput) => Result<Dish>;
  toggleDish: (id: string) => Result;
  archiveDish: (id: string, archived: boolean) => Result;
  deleteDish: (id: string) => Result;
  restoreDish: (dish: Dish) => Result;
  toggleFavDish: (id: string) => boolean;
  toggleFavVendor: (id: string) => boolean;
  addReview: (i: ReviewInput) => Result<Review>;
  track: (vendorId: string, type: EventType, dishId?: string) => void;
  resetDemo: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const initial = useRef(load());
  const [db, setDb] = useState<DB>(initial.current.db);
  const [storageError, setStorageError] = useState(false);
  const dbRef = useRef(db);
  dbRef.current = db;

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [db]);

  // synchronisation entre onglets / fenêtres PWA
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) {
        try { setDb(localizeDB(JSON.parse(e.newValue) as DB)); } catch { /* ignore */ }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const account = useMemo(() => db.accounts.find((a) => a.id === db.sessionAccountId) ?? null, [db]);
  const myVendor = useMemo(() => (account?.vendorId ? db.vendors.find((v) => v.id === account.vendorId && v.ownerId === account.id) ?? null : null), [db, account]);
  const favKey = account?.id ?? GUEST;
  const favorites = db.favorites[favKey] ?? EMPTY_FAV;

  const update = useCallback((fn: (d: DB) => DB) => setDb((d) => fn(d)), []);

  const signUp: Store["signUp"] = useCallback(async ({ role, name, identifier, password }) => {
    const id = normalizeIdentifier(identifier);
    if (!id) return { ok: false, error: "Entrez un numéro à 8 chiffres ou une adresse e-mail valide." };
    if (name.trim().length < 2) return { ok: false, error: "Indiquez votre nom." };
    if (password.length < 6) return { ok: false, error: "Le mot de passe doit contenir au moins 6 caractères." };
    if (dbRef.current.accounts.some((a) => a.identifier === id.value)) return { ok: false, error: "Un compte existe déjà avec cet identifiant. Connectez-vous." };
    let passHash: string;
    try { passHash = await hashPassword(id.value, password); }
    catch (e) { return { ok: false, error: e instanceof Error ? e.message : "Erreur de sécurité." }; }
    const acc: Account = { id: uid("acc"), name: name.trim(), identifier: id.value, passHash, role };
    update((d) => {
      const guest = d.favorites[GUEST];
      const favorites = { ...d.favorites };
      if (guest) { favorites[acc.id] = guest; delete favorites[GUEST]; }
      return { ...d, accounts: [...d.accounts, acc], sessionAccountId: acc.id, favorites };
    });
    return { ok: true, data: acc };
  }, [update]);

  const signIn: Store["signIn"] = useCallback(async (identifier, password) => {
    const id = normalizeIdentifier(identifier);
    if (!id) return { ok: false, error: "Identifiant invalide : numéro à 8 chiffres ou e-mail." };
    const acc = dbRef.current.accounts.find((a) => a.identifier === id.value);
    let hash: string;
    let legacyHash: string;
    try { [hash, legacyHash] = await Promise.all([hashPassword(id.value, password), hashPassword(id.value, password, true)]); }
    catch (e) { return { ok: false, error: e instanceof Error ? e.message : "Erreur de sécurité." }; }
    const legacy = !!acc && acc.passHash === legacyHash && acc.passHash !== hash;
    if (!acc || (!legacy && acc.passHash !== hash)) return { ok: false, error: "Identifiant ou mot de passe incorrect." };
    update((d) => {
      const guest = d.favorites[GUEST];
      const favorites = { ...d.favorites };
      if (guest) {
        const cur = favorites[acc.id] ?? EMPTY_FAV;
        favorites[acc.id] = { dishes: [...new Set([...cur.dishes, ...guest.dishes])], vendors: [...new Set([...cur.vendors, ...guest.vendors])] };
        delete favorites[GUEST];
      }
      return {
        ...d,
        accounts: d.accounts.map((account) => account.id === acc.id && legacy ? { ...account, passHash: hash } : account),
        sessionAccountId: acc.id,
        favorites,
      };
    });
    return { ok: true, data: acc };
  }, [update]);

  const signOut = useCallback(() => update((d) => ({ ...d, sessionAccountId: null })), [update]);

  const createVendor: Store["createVendor"] = useCallback((i) => {
    const d = dbRef.current;
    const acc = d.accounts.find((a) => a.id === d.sessionAccountId);
    if (!acc || acc.role !== "vendor") return { ok: false, error: "Réservé aux comptes vendeur." };
    if (acc.vendorId) return { ok: false, error: "Votre vitrine existe déjà." };
    if (i.name.trim().length < 2) return { ok: false, error: "Indiquez le nom de votre commerce." };
    if (!i.quartier.trim()) return { ok: false, error: "Indiquez votre quartier ou secteur." };
    if (!i.landmark.trim()) return { ok: false, error: "Indiquez votre repère ou secteur." };
    if (localPhone(i.phone).length !== 8) return { ok: false, error: "Indiquez un numéro à 8 chiffres." };
    const base = QUARTIERS[i.quartier] ?? QUARTIERS["Centre-ville"];
    const v: Vendor = {
      id: uid("v"), ownerId: acc.id, name: i.name.trim(), description: i.description.trim(), announcement: i.announcement?.trim() || undefined, category: i.category,
      quartier: i.quartier.trim(), city: "Bobo-Dioulasso", landmark: i.landmark.trim(),
      lat: i.lat ?? base.lat, lng: i.lng ?? base.lng, preciseLocation: !!i.preciseLocation,
      phone: localPhone(i.phone), hours: i.hours, forceClosed: false, verified: false,
      avatar: i.avatar, color: COLORS[d.vendors.length % COLORS.length], createdAt: new Date().toISOString(),
      subscription: { plan: "Formule de lancement", expiresAt: new Date(Date.now() + 30 * 86_400_000).toISOString(), isDemo: true },
    };
    update((s) => ({
      ...s, vendors: [...s.vendors, v],
      accounts: s.accounts.map((a) => (a.id === acc.id ? { ...a, vendorId: v.id } : a)),
    }));
    return { ok: true, data: v };
  }, [update]);

  const ownVendorId = () => {
    const d = dbRef.current;
    const acc = d.accounts.find((a) => a.id === d.sessionAccountId);
    return acc?.role === "vendor" && acc.vendorId ? { vendorId: acc.vendorId, accId: acc.id } : null;
  };

  const updateVendor: Store["updateVendor"] = useCallback((patch) => {
    const own = ownVendorId();
    if (!own) return { ok: false, error: "Accès refusé." };
    if (patch.quartier !== undefined && !patch.quartier.trim()) return { ok: false, error: "Indiquez votre quartier ou secteur." };
    if (patch.landmark !== undefined && !patch.landmark.trim()) return { ok: false, error: "Indiquez votre repère ou secteur." };
    if (patch.phone !== undefined && localPhone(patch.phone).length !== 8) return { ok: false, error: "Indiquez un numéro à 8 chiffres." };
    update((s) => ({
      ...s,
      vendors: s.vendors.map((v) => {
        if (v.id !== own.vendorId || v.ownerId !== own.accId) return v; // un vendeur ne modifie que sa vitrine
        const next = { ...v, ...patch } as Vendor;
        if (patch.quartier && patch.quartier !== v.quartier && patch.lat === undefined && !v.preciseLocation) {
          const q = QUARTIERS[patch.quartier];
          if (q) { next.lat = q.lat; next.lng = q.lng; }
        }
        if (patch.phone) next.phone = localPhone(patch.phone);
        return next;
      }),
    }));
    return { ok: true, data: undefined };
  }, [update]);

  const saveDish: Store["saveDish"] = useCallback((id, i) => {
    const own = ownVendorId();
    if (!own) return { ok: false, error: "Accès refusé." };
    if (i.name.trim().length < 2) return { ok: false, error: "Donnez un nom au plat." };
    if (!Number.isFinite(i.price) || i.price < 50) return { ok: false, error: "Indique un prix (minimum 50 F)." };
    const existing = id ? dbRef.current.dishes.find((d) => d.id === id) : null;
    if (id && (!existing || existing.vendorId !== own.vendorId)) return { ok: false, error: "Ce plat ne vous appartient pas." };
    const dish: Dish = existing
      ? { ...existing, ...i, name: i.name.trim(), description: i.description.trim(), price: Math.round(i.price) }
      : { id: uid("d"), vendorId: own.vendorId, createdAt: new Date().toISOString(), ...i, name: i.name.trim(), description: i.description.trim(), price: Math.round(i.price) };
    update((s) => ({ ...s, dishes: existing ? s.dishes.map((d) => (d.id === dish.id ? dish : d)) : [dish, ...s.dishes] }));
    return { ok: true, data: dish };
  }, [update]);

  const toggleDish: Store["toggleDish"] = useCallback((id) => {
    const own = ownVendorId();
    const dish = dbRef.current.dishes.find((d) => d.id === id);
    if (!own || !dish || dish.vendorId !== own.vendorId) return { ok: false, error: "Accès refusé." };
    update((s) => ({ ...s, dishes: s.dishes.map((d) => (d.id === id ? { ...d, available: !d.available } : d)) }));
    return { ok: true, data: undefined };
  }, [update]);

  const archiveDish: Store["archiveDish"] = useCallback((id, archived) => {
    const own = ownVendorId();
    const dish = dbRef.current.dishes.find((d) => d.id === id);
    if (!own || !dish || dish.vendorId !== own.vendorId) return { ok: false, error: "Accès refusé." };
    update((s) => ({ ...s, dishes: s.dishes.map((d) => (d.id === id ? { ...d, archived } : d)) }));
    return { ok: true, data: undefined };
  }, [update]);

  const deleteDish: Store["deleteDish"] = useCallback((id) => {
    const own = ownVendorId();
    const dish = dbRef.current.dishes.find((d) => d.id === id);
    if (!own || !dish || dish.vendorId !== own.vendorId) return { ok: false, error: "Accès refusé." };
    update((s) => ({ ...s, dishes: s.dishes.filter((d) => d.id !== id) }));
    return { ok: true, data: undefined };
  }, [update]);

  /** Annule une suppression : remet le plat tel qu'il était. */
  const restoreDish: Store["restoreDish"] = useCallback((dish) => {
    const own = ownVendorId();
    if (!own || dish.vendorId !== own.vendorId) return { ok: false, error: "Accès refusé." };
    update((s) => (s.dishes.some((d) => d.id === dish.id) ? s : { ...s, dishes: [dish, ...s.dishes] }));
    return { ok: true, data: undefined };
  }, [update]);

  const track: Store["track"] = useCallback((vendorId, type, dishId) => {
    const d = dbRef.current;
    const acc = d.accounts.find((a) => a.id === d.sessionAccountId);
    if (acc?.vendorId === vendorId) return; // on ne compte pas les actions du vendeur sur sa propre vitrine
    const e: AnalyticsEvent = { vendorId, type, dishId, ts: Date.now() };
    update((s) => ({ ...s, events: [...s.events, e].slice(-4000) }));
  }, [update]);

  const toggleFav = useCallback((kind: "dishes" | "vendors", id: string, vendorId: string): boolean => {
    const d = dbRef.current;
    const key = d.sessionAccountId ?? GUEST;
    const cur = d.favorites[key] ?? EMPTY_FAV;
    const has = cur[kind].includes(id);
    const next: Favorites = { ...cur, [kind]: has ? cur[kind].filter((x) => x !== id) : [...cur[kind], id] };
    update((s) => ({ ...s, favorites: { ...s.favorites, [key]: next } }));
    if (!has) track(vendorId, "favorite", kind === "dishes" ? id : undefined);
    return !has;
  }, [update, track]);

  const toggleFavDish = useCallback((id: string) => {
    const dish = dbRef.current.dishes.find((d) => d.id === id);
    return toggleFav("dishes", id, dish?.vendorId ?? "");
  }, [toggleFav]);
  const toggleFavVendor = useCallback((id: string) => toggleFav("vendors", id, id), [toggleFav]);

  const addReview: Store["addReview"] = useCallback((i) => {
    const d = dbRef.current;
    const acc = d.accounts.find((a) => a.id === d.sessionAccountId);
    if (!acc) return { ok: false, error: "Connectez-vous pour noter ou donner un avis." };
    const vendor = d.vendors.find((v) => v.id === i.vendorId);
    if (!vendor || vendor.ownerId === acc.id) return { ok: false, error: "Vous ne pouvez pas noter votre propre vitrine." };
    if (i.dishId && !d.dishes.some((dish) => dish.id === i.dishId && dish.vendorId === i.vendorId)) {
      return { ok: false, error: "Ce plat appartient à une autre boutique." };
    }
    // Une fiche par client, boutique et plat : une note de plat ne remplace pas l'avis du restaurant.
    const sameScope = (x: Review) => x.vendorId === i.vendorId && x.accountId === acc.id && (i.dishId ? x.dishId === i.dishId : !x.dishId);
    const old = d.reviews.find(sameScope);
    const rating = i.rating || old?.rating || 0;
    const comment = i.comment.trim() || old?.comment || "";
    if (!Number.isInteger(rating) || rating < 0 || rating > 5) return { ok: false, error: "Choisissez une note de 1 à 5." };
    if (!rating && comment.length < 3) return { ok: false, error: "Écrivez quelques mots." };
    const r: Review = {
      id: uid("r"), vendorId: i.vendorId, ...(i.dishId ? { dishId: i.dishId } : {}), accountId: acc.id, author: acc.name.split(" ").map((p, k) => (k ? `${p[0]}.` : p)).join(" "),
      rating, comment, quartier: i.quartier.trim(), photo: i.photo, createdAt: new Date().toISOString(),
    };
    update((s) => ({ ...s, reviews: [r, ...s.reviews.filter((x) => !sameScope(x))] }));
    return { ok: true, data: r };
  }, [update]);

  const resetDemo = useCallback(() => setDb(seedDB()), []);

  const value: Store = {
    db, account, role: account?.role ?? null, myVendor, recovered: initial.current.state === "recovered", favorites, storageError,
    signUp, signIn, signOut, createVendor, updateVendor, saveDish, toggleDish, archiveDish, deleteDish, restoreDish, toggleFavDish, toggleFavVendor,
    addReview, track, resetDemo,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider manquant");
  return s;
}
