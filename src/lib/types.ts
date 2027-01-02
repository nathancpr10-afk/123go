export type Role = "client" | "vendor";

export type CategoryId = "attieke" | "foutou" | "local" | "fastfood" | "grillades" | "patisserie" | "autre";

export interface Hours {
  /** 0 = dimanche … 6 = samedi */
  days: number[];
  open: string; // "HH:MM"
  close: string; // "HH:MM" (peut passer minuit)
}

export interface Subscription {
  plan: string;
  expiresAt: string; // ISO
  isDemo: boolean;
}

/** Données PUBLIQUES d'un vendeur (aucune donnée de compte privée ici). */
export interface Vendor {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  /** Annonce temporaire affichée aux clients (fermeture, rupture, nouveauté). */
  announcement?: string;
  category: CategoryId;
  quartier: string;
  city: string;
  landmark: string;
  lat: number;
  lng: number;
  preciseLocation: boolean;
  phone: string;
  hours: Hours;
  forceClosed: boolean;
  /** Permet d'ouvrir manuellement la boutique même hors horaires automatiques. */
  forceOpen?: boolean;
  verified: boolean;
  avatar?: string;
  color: string;
  createdAt: string;
  subscription: Subscription;
  isDemo?: boolean;
}

export interface Dish {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  category: CategoryId;
  /** Libellé libre du plat ; absent pour les sept rubriques globales. */
  customCategory?: string;
  photo?: string;
  /** Photos additionnelles du plat (max 5 au total avec `photo`). */
  photos?: string[];
  /** Dimensions mesurees a l'import, alignees sur `photos` (null si inconnue).
   *  Permettent le Masonry : vraie hauteur reservee avant chargement, sans saut. */
  photoSizes?: ({ width: number; height: number } | null)[];
  /** Point focal de la premiere photo, en pourcents (0-100) : la zone du plat
   *  a privilegier quand un cadre doit recadrer. Detecte a l'import, ajustable
   *  par le vendeur au moment de publier. */
  photoFocal?: { x: number; y: number };
  available: boolean;
  /** Masqué des clients sans être supprimé ; restaurable depuis « Mes plats ». */
  archived?: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  vendorId: string;
  /** Présent pour une note propre à un plat ; absent pour un avis du restaurant. */
  dishId?: string;
  accountId: string;
  author: string;
  rating: number;
  comment: string;
  quartier: string;
  photo?: string;
  createdAt: string;
  isDemo?: boolean;
}

/** Compte PRIVÉ : ne doit jamais être exposé publiquement. */
export interface Account {
  id: string;
  name: string;
  identifier: string; // téléphone (8 chiffres) ou e-mail
  passHash: string;
  role: Role;
  vendorId?: string;
}

export type EventType = "dish_view" | "profile_visit" | "directions" | "favorite" | "whatsapp";

export interface AnalyticsEvent {
  vendorId: string;
  type: EventType;
  dishId?: string;
  ts: number;
}

export interface Favorites {
  dishes: string[];
  /** Anciennes IDs vendeuses conservées pour l'archive réversible ; jamais utilisés dans l'UI. */
  vendors: string[];
}

export interface DB {
  accounts: Account[];
  vendors: Vendor[];
  dishes: Dish[];
  reviews: Review[];
  events: AnalyticsEvent[];
  favorites: Record<string, Favorites>; // clé = accountId ou "guest"
  sessionAccountId: string | null;
}

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };
