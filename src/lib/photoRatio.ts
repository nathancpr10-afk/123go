import type { Dish } from "./types";

/** Dimensions réelles d’une photo (pixels du fichier publié). */
export interface PhotoDims { width: number; height: number }

/** Photos locales de démonstration : dimensions mesurées une fois pour toutes. */
export const LOCAL_PHOTO_DIMS: Record<string, PhotoDims> = {
  "images/alloco.webp": { width: 720, height: 475 },
  "images/brochettes.webp": { width: 720, height: 475 },
  "images/burger.webp": { width: 720, height: 475 },
  "images/foutou-sauces.webp": { width: 720, height: 475 },
  "images/pizza.webp": { width: 720, height: 475 },
  "images/poisson-attieke.webp": { width: 720, height: 475 },
  "images/poulet-braise.webp": { width: 720, height: 475 },
  "images/riz-gras.webp": { width: 720, height: 475 },
  "images/sandwich.webp": { width: 720, height: 475 },
};

/** Ratio par défaut quand les vraies dimensions sont encore inconnues. */
export const DEFAULT_PHOTO_RATIO = 4 / 3;

const CACHE_KEY = "ou-manger:photo-dims:v1";
let memoryCache: Map<string, PhotoDims> | null = null;

function loadCache(): Map<string, PhotoDims> {
  if (memoryCache) return memoryCache;
  memoryCache = new Map();
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, PhotoDims>;
      for (const [url, dims] of Object.entries(parsed)) {
        if (dims && dims.width > 0 && dims.height > 0) memoryCache.set(url, dims);
      }
    }
  } catch { /* stockage indisponible : cache mémoire seul */ }
  return memoryCache;
}

function persistCache(): void {
  try {
    const entries = [...(memoryCache ?? [])].slice(-300);
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch { /* quota ou navigation privée : on garde la mémoire */ }
}

/** Mémorise les dimensions mesurées d’une image (après son chargement). */
export function rememberPhotoDims(url: string, width: number, height: number): void {
  if (!url || !(width > 0) || !(height > 0)) return;
  const cache = loadCache();
  const prev = cache.get(url);
  if (prev && prev.width === width && prev.height === height) return;
  cache.set(url, { width, height });
  if (cache.size > 400) cache.delete(cache.keys().next().value as string);
  persistCache();
}

/** Dimensions connues d’une URL (cache local), ou undefined si jamais mesurée. */
export function cachedPhotoDims(url?: string | null): PhotoDims | undefined {
  if (!url) return undefined;
  return loadCache().get(url);
}

function localDimsForUrl(url?: string | null): PhotoDims | undefined {
  if (!url) return undefined;
  for (const [path, dims] of Object.entries(LOCAL_PHOTO_DIMS)) {
    if (url === path || url.endsWith(`/${path}`)) return dims;
  }
  return undefined;
}

/**
 * Dimensions de la photo `index` d’un plat, dans l’ordre de fiabilité :
 * mesurées à l’import (base) → photo locale de démo → cache de mesure locale.
 */
export function dishPhotoDims(dish: Pick<Dish, "photo" | "photos" | "photoSizes">, index = 0): PhotoDims | undefined {
  const sized = dish.photoSizes?.[index];
  if (sized && sized.width > 0 && sized.height > 0) return sized;
  const urls = dish.photos?.length ? dish.photos : dish.photo ? [dish.photo] : [];
  const url = urls[index];
  if (!url) return undefined;
  return localDimsForUrl(url) ?? cachedPhotoDims(url);
}

/** Ratio largeur/hauteur de la photo `index` d’un plat (défaut 4/3). */
export function dishPhotoRatio(dish: Pick<Dish, "photo" | "photos" | "photoSizes">, index = 0): number {
  const dims = dishPhotoDims(dish, index);
  return dims ? dims.width / dims.height : DEFAULT_PHOTO_RATIO;
}

export function dimsRatio(dims: PhotoDims): number {
  return dims.width > 0 && dims.height > 0 ? dims.width / dims.height : DEFAULT_PHOTO_RATIO;
}
