/** Préfixe technique de la nouvelle identité. L'ancien préfixe reste uniquement pour migrer les données. */
export const LEGACY_BRAND = "123go";
const LEGACY_PREFIX = `${LEGACY_BRAND}:`;
const PREFIX = "ou-manger:";
const DB_KEY = `${PREFIX}db:v1`;

/** Convertit les anciennes catégories sans modifier les identifiants des plats ou des vendeurs. */
function migrateDb(raw: string): string {
  try {
    const db = JSON.parse(raw);
    let changed = false;
    for (const collection of ["vendors", "dishes"]) {
      if (!Array.isArray(db?.[collection])) continue;
      db[collection] = db[collection].map((item: { category?: string } | null) => {
        if (item?.category === "riz") {
          changed = true;
          return { ...item, category: "local" };
        }
        return item;
      });
    }
    return changed ? JSON.stringify(db) : raw;
  } catch {
    // Une donnée illisible est traitée par le store existant, qui en conserve une sauvegarde.
    return raw;
  }
}

const VENDOR_FAVORITE_ARCHIVE_KEY = "ou-manger:vendor-favorites-archive:v1";

/**
 * Archive les anciens favoris vendeurs sans supprimer les données sources.
 * Les vendeurs restent consultables ; seule leur logique de favori est retirée.
 */
function archiveLegacyVendorFavorites(raw: string): void {
  try {
    const db = JSON.parse(raw) as { favorites?: Record<string, { vendors?: unknown }> };
    if (!db.favorites || typeof db.favorites !== "object") return;
    const archiveRaw = localStorage.getItem(VENDOR_FAVORITE_ARCHIVE_KEY);
    const archive = archiveRaw ? JSON.parse(archiveRaw) as Record<string, { vendors?: string[]; archivedAt?: string }> : {};
    let changed = false;
    for (const [accountId, favorites] of Object.entries(db.favorites)) {
      if (!Array.isArray(favorites?.vendors)) continue;
      const ids = favorites.vendors.filter((id): id is string => typeof id === "string");
      const previous = Array.isArray(archive[accountId]?.vendors) ? archive[accountId].vendors! : [];
      const merged = [...new Set([...previous, ...ids])];
      if (merged.length === previous.length) continue;
      archive[accountId] = { vendors: merged, archivedAt: new Date().toISOString() };
      changed = true;
    }
    if (changed) localStorage.setItem(VENDOR_FAVORITE_ARCHIVE_KEY, JSON.stringify(archive));
  } catch {
    // Une archive illisible ne doit jamais empêcher l'ouverture de l'application.
  }
}

/**
 * Copie les anciennes clés vers « ou-manger: » avant toute lecture par l'application.
 * En cas de conflit, l'ancienne clé est conservée plutôt que d'écraser une donnée plus récente.
 */
export function migrateStorage() {
  const storages: Storage[] = [];
  try { storages.push(globalThis.localStorage); } catch { /* stockage indisponible */ }
  try { storages.push(globalThis.sessionStorage); } catch { /* stockage indisponible */ }

  for (const storage of storages) {
    try {
      const legacyKeys: string[] = [];
      for (let i = 0; i < storage.length; i += 1) {
        const key = storage.key(i);
        if (key?.startsWith(LEGACY_PREFIX)) legacyKeys.push(key);
      }
      for (const key of legacyKeys) {
        const nextKey = `${PREFIX}${key.slice(LEGACY_PREFIX.length)}`;
        const oldValue = storage.getItem(key);
        if (oldValue === null || storage.getItem(nextKey) !== null) continue;
        const value = key === `${LEGACY_PREFIX}db:v1` ? migrateDb(oldValue) : oldValue;
        storage.setItem(nextKey, value);
        if (storage.getItem(nextKey) !== null) storage.removeItem(key);
      }
    } catch { /* une clé en échec ne doit pas bloquer le démarrage */ }
  }

  // Couvre aussi une clé nouvelle déjà présente avec d'anciennes catégories.
  try {
    const raw = globalThis.localStorage.getItem(DB_KEY);
    if (raw) {
      const migrated = migrateDb(raw);
      if (migrated !== raw) globalThis.localStorage.setItem(DB_KEY, migrated);
      archiveLegacyVendorFavorites(globalThis.localStorage.getItem(DB_KEY) ?? migrated);
    }
  } catch { /* stockage indisponible */ }
}

migrateStorage();
