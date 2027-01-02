/** Redimensionne et ré-encode une photo importée, sans faire confiance au MIME du fichier.
 *
 * Compression « visuellement sans perte » (recherche 02/01/2027) :
 * - le sans-perte mathématique ne gagne que 10 à 40 % sur une photo ;
 * - redimensionner à la taille réelle d'affichage (×2 pour les écrans Retina)
 *   puis encoder en WebP qualité ~82 supprime 60 à 90 % du poids d'une photo
 *   de téléphone (4000 px, plusieurs Mo) sans différence visible à l'écran ;
 * - le WebP est ~25-35 % plus léger que le JPEG à qualité perçue égale.
 * Le ratio d'aspect d'origine est toujours conservé : jamais d'étirement.
 * L'orientation EXIF est appliquée (createImageBitmap « from-image ») pour
 * qu'une photo portrait ne soit pas dessinée dans un cadre paysage, et
 * inversement — une des causes possibles d'étirement.
 */
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const MAX_PIXELS = 40_000_000;
/** Le seau de stockage limite les fichiers à 512 Ko : on vise 480 Ko max. */
export const MAX_PHOTO_BYTES = 480 * 1024;

function hasSignature(bytes: Uint8Array, kind: "jpeg" | "png" | "webp"): boolean {
  if (kind === "jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (kind === "png") return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  return bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
}

function hasHeicOrAvif(bytes: Uint8Array): boolean {
  // HEIC/HEIF et AVIF : conteneurs « ftyp » (photos d'iPhone récentes notamment).
  // Le navigateur décode ce qu'il sait lire ; le canvas ré-encode ensuite.
  if (bytes[4] !== 0x66 || bytes[5] !== 0x74 || bytes[6] !== 0x79 || bytes[7] !== 0x70) return false;
  const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
  return ["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs", "mif1", "msf1", "avif", "avis"].includes(brand);
}

/** Dimensions cibles : plus grand côté ≤ max, ratio d'origine conservé, jamais agrandi. */
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  if (!width || !height || max <= 0) return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) };
  const ratio = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}

/** Poids réel (octets) des données d'une data URL base64, entête exclu. */
export function dataUrlByteSize(dataUrl: string): number {
  const comma = dataUrl.indexOf(",");
  const payload = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  const padding = payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((payload.length * 3) / 4) - padding);
}

/** Échelle de qualités essayées dans l'ordre : on s'arrête dès que le fichier tient dans le seau. */
export function qualityLadder(start: number): number[] {
  const first = Math.min(0.88, Math.max(0.7, start || 0.82));
  const steps = [first, first - 0.06, first - 0.13, 0.62, 0.55].filter((q, i, all) => q >= 0.5 && all.indexOf(q) === i);
  return steps.map((q) => Math.round(q * 100) / 100);
}

type Drawable = HTMLCanvasElement | HTMLImageElement | ImageBitmap;

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

/** Dessine en descendant par paliers de moitié : bien plus net qu'un rétrécissement direct brutal. */
function drawScaled(source: Drawable, targetWidth: number, targetHeight: number): HTMLCanvasElement {
  let current: Drawable = source;
  let cw = source.width;
  let ch = source.height;
  while (cw > targetWidth * 2 && ch > targetHeight * 2) {
    const nw = Math.ceil(cw / 2);
    const nh = Math.ceil(ch / 2);
    const step = makeCanvas(nw, nh);
    const sctx = step.getContext("2d");
    if (!sctx) break;
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = "high";
    sctx.drawImage(current, 0, 0, nw, nh);
    current = step;
    cw = nw;
    ch = nh;
  }
  const out = makeCanvas(targetWidth, targetHeight);
  const ctx = out.getContext("2d");
  if (!ctx) return out;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  // Aplatit toute transparence (PNG) sur blanc plutôt qu'en noir.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(current, 0, 0, targetWidth, targetHeight);
  return out;
}

/** Retire les bandes toutes noires ou toutes blanches autour de la photo
 *  (captures d'écran du téléphone, images déjà cadrées) : sinon elles
 *  s'affichent comme des coins/barres noires sur le plat. */
function trimUniformBorders(source: HTMLCanvasElement): HTMLCanvasElement {
  const sctx = source.getContext("2d");
  if (!sctx) return source;
  let pixels: Uint8ClampedArray;
  try {
    pixels = sctx.getImageData(0, 0, source.width, source.height).data;
  } catch {
    return source; // pixels illisibles : on garde la photo telle quelle
  }
  const isBorderPixel = (idx: number) => {
    const r = pixels[idx], g = pixels[idx + 1], b = pixels[idx + 2];
    return (r < 14 && g < 14 && b < 14) || (r > 242 && g > 242 && b > 242);
  };
  const rowIsBorder = (y: number) => {
    const rowStart = y * source.width * 4;
    let border = 0;
    for (let x = 0; x < source.width; x += 1) if (isBorderPixel(rowStart + x * 4)) border += 1;
    return border >= source.width * 0.995;
  };
  const colIsBorder = (x: number, y0: number, y1: number) => {
    let border = 0;
    for (let y = y0; y < y1; y += 1) if (isBorderPixel((y * source.width + x) * 4)) border += 1;
    return border >= (y1 - y0) * 0.995;
  };
  let top = 0, bottom = source.height, left = 0, right = source.width;
  const maxTrimY = Math.floor(source.height * 0.4), maxTrimX = Math.floor(source.width * 0.4);
  while (top < maxTrimY && rowIsBorder(top)) top += 1;
  while (bottom > source.height - maxTrimY && rowIsBorder(bottom - 1)) bottom -= 1;
  while (left < maxTrimX && colIsBorder(left, top, bottom)) left += 1;
  while (right > source.width - maxTrimX && colIsBorder(right - 1, top, bottom)) right -= 1;
  if ((top > 0 || left > 0 || bottom < source.height || right < source.width) && right - left >= 8 && bottom - top >= 8) {
    const cropped = makeCanvas(right - left, bottom - top);
    const cctx = cropped.getContext("2d");
    if (cctx) {
      cctx.drawImage(source, left, top, cropped.width, cropped.height, 0, 0, cropped.width, cropped.height);
      return cropped;
    }
  }
  return source;
}

/** WebP si le navigateur sait l'encoder (Chrome, Edge, Firefox, Safari récent), sinon JPEG. */
function preferredPhotoMime(): string {
  try {
    const probe = makeCanvas(1, 1);
    return probe.toDataURL("image/webp", 0.8).startsWith("data:image/webp") ? "image/webp" : "image/jpeg";
  } catch {
    return "image/jpeg";
  }
}

/** Encode sous la limite du seau : d'abord la qualité, puis seulement la taille si nécessaire. */
function encodeUnderLimit(canvas: HTMLCanvasElement, mime: string, startQuality: number): string {
  let current = canvas;
  let data = current.toDataURL(mime, qualityLadder(startQuality)[0]);
  for (let round = 0; round < 6; round += 1) {
    for (const q of qualityLadder(startQuality)) {
      data = current.toDataURL(mime, q);
      if (dataUrlByteSize(data) <= MAX_PHOTO_BYTES) return data;
    }
    if (current.width <= 400 || current.height <= 400) break;
    current = drawScaled(current, Math.round(current.width * 0.8), Math.round(current.height * 0.8));
  }
  return data;
}

/** Décode le fichier en respectant l'orientation EXIF (photo portrait ≠ cadre paysage). */
async function decodeImage(file: File): Promise<{ source: Drawable; width: number; height: number; close: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const opts = { imageOrientation: "from-image" } as unknown as ImageBitmapOptions;
      const bitmap = await createImageBitmap(file, opts);
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch { /* repli sur l'élément <img> ci-dessous (HEIC Safari, anciens navigateurs) */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Impossible de lire cette image."));
      image.src = url;
    });
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

export interface ImportedPhoto {
  dataUrl: string;
  /** Dimensions du fichier réellement publié (apres recadrage des bandes). */
  width: number;
  height: number;
  /** Point focal estime (zone la plus detaillee, typiquement le plat), en %. */
  focal: { x: number; y: number };
}

/** Centroide pondere de cellules scorees : le point focal estime. */
export function weightedCentroid(cells: { x: number; y: number; weight: number }[]): { x: number; y: number } {
  let total = 0, sx = 0, sy = 0;
  for (const c of cells) {
    const w = Math.max(0, c.weight);
    total += w; sx += c.x * w; sy += c.y * w;
  }
  if (!(total > 0)) return { x: 50, y: 50 };
  const clamp = (v: number) => Math.min(92, Math.max(8, Math.round(v)));
  return { x: clamp(sx / total), y: clamp(sy / total) };
}

/** Estime la zone du plat : grille de detail (ecart-type de luminance par case),
 *  le centroide des cases les plus detaillees donne le point focal. */
function estimateFocal(canvas: HTMLCanvasElement): { x: number; y: number } {
  try {
    const sample = makeCanvas(48, 48);
    const sctx = sample.getContext("2d");
    if (!sctx) return { x: 50, y: 50 };
    sctx.drawImage(canvas, 0, 0, 48, 48);
    const data = sctx.getImageData(0, 0, 48, 48).data;
    const cells: { x: number; y: number; weight: number }[] = [];
    const cell = 6; // 8x8 cases de 6px
    for (let cy = 0; cy < 8; cy += 1) {
      for (let cx = 0; cx < 8; cx += 1) {
        let sum = 0, sumSq = 0, n = 0;
        for (let y = cy * cell; y < (cy + 1) * cell; y += 1) {
          for (let x = cx * cell; x < (cx + 1) * cell; x += 1) {
            const i = (y * 48 + x) * 4;
            const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
            sum += lum; sumSq += lum * lum; n += 1;
          }
        }
        const mean = sum / Math.max(1, n);
        const variance = Math.max(0, sumSq / Math.max(1, n) - mean * mean);
        cells.push({ x: ((cx + 0.5) * cell) / 48 * 100, y: ((cy + 0.5) * cell) / 48 * 100, weight: Math.sqrt(variance) });
      }
    }
    return weightedCentroid(cells);
  } catch {
    return { x: 50, y: 50 };
  }
}

export async function fileToPhoto(file: File, max = 1600, quality = 0.82): Promise<ImportedPhoto> {
  if (file.size > MAX_FILE_BYTES) throw new Error("Cette image dépasse 12 Mo. Choisissez une photo plus légère.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  // La signature du contenu est décisive : une extension ou un MIME modifiable ne suffit pas.
  if (!hasSignature(bytes, "jpeg") && !hasSignature(bytes, "png") && !hasSignature(bytes, "webp") && !hasHeicOrAvif(bytes)) {
    throw new Error("Format non pris en charge. Utilisez une photo JPEG, PNG, WebP ou HEIC.");
  }

  const decoded = await decodeImage(file);
  try {
    const { width, height } = decoded;
    if (!width || !height) throw new Error("Impossible de lire cette image.");
    if (width * height > MAX_PIXELS) throw new Error("Cette image est trop grande. Réduisez ses dimensions avant de l’importer.");
    const target = fitWithin(width, height, max);
    // Le canvas ré-encode : les métadonnées et tout script embarqué sont supprimés.
    const resized = drawScaled(decoded.source, target.width, target.height);
    const trimmed = trimUniformBorders(resized);
    return {
      dataUrl: encodeUnderLimit(trimmed, preferredPhotoMime(), quality),
      width: trimmed.width,
      height: trimmed.height,
      focal: estimateFocal(trimmed),
    };
  } finally {
    decoded.close();
  }
}

/** Compat : ancienne API, ne renvoie que la data URL. */
export async function fileToDataUrl(file: File, max = 1600, quality = 0.82): Promise<string> {
  return (await fileToPhoto(file, max, quality)).dataUrl;
}
