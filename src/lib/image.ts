/** Redimensionne et ré-encode une photo importée, sans faire confiance au MIME du fichier. */
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const MAX_PIXELS = 40_000_000;

function hasSignature(bytes: Uint8Array, kind: "jpeg" | "png" | "webp"): boolean {
  if (kind === "jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (kind === "png") return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  return bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
}

function hasHeicOrAvif(bytes: Uint8Array): boolean {
  // HEIC/HEIF et AVIF : conteneurs « ftyp » (photos d'iPhone récentes notamment).
  // Le navigateur décode ce qu'il sait lire ; le canvas ré-encode ensuite en JPEG.
  if (bytes[4] !== 0x66 || bytes[5] !== 0x74 || bytes[6] !== 0x79 || bytes[7] !== 0x70) return false;
  const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
  return ["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs", "mif1", "msf1", "avif", "avis"].includes(brand);
}

export async function fileToDataUrl(file: File, max = 720, quality = 0.72): Promise<string> {
  if (file.size > MAX_FILE_BYTES) throw new Error("Cette image dépasse 12 Mo. Choisissez une photo plus légère.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  // La signature du contenu est décisive : une extension ou un MIME modifiable ne suffit pas.
  if (!hasSignature(bytes, "jpeg") && !hasSignature(bytes, "png") && !hasSignature(bytes, "webp") && !hasHeicOrAvif(bytes)) {
    throw new Error("Format non pris en charge. Utilisez une photo JPEG, PNG, WebP ou HEIC.");
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    let settled = false;
    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(url);
      reject(new Error(message));
    };
    img.onload = () => {
      if (settled) return;
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      if (!width || !height) return fail("Impossible de lire cette image.");
      if (width * height > MAX_PIXELS) return fail("Cette image est trop grande. Réduisez ses dimensions avant de l’importer.");
      try {
        const ratio = Math.min(1, max / Math.max(width, height));
        const source = document.createElement("canvas");
        source.width = Math.max(1, Math.round(width * ratio));
        source.height = Math.max(1, Math.round(height * ratio));
        const sctx = source.getContext("2d");
        if (!sctx) return fail("Traitement de l’image impossible.");
        // Le canvas ré-encode en JPEG : les métadonnées et tout script embarqué sont supprimés.
        sctx.drawImage(img, 0, 0, source.width, source.height);

        // Retire les bandes toutes noires ou toutes blanches autour de la photo
        // (captures d'écran du téléphone, images déjà cadrées) : sinon elles
        // s'affichent comme des coins/barres noires sur le plat.
        let shot = source;
        try {
          const pixels = sctx.getImageData(0, 0, source.width, source.height).data;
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
            const cropped = document.createElement("canvas");
            cropped.width = right - left;
            cropped.height = bottom - top;
            const cctx = cropped.getContext("2d");
            if (cctx) {
              cctx.drawImage(source, left, top, cropped.width, cropped.height, 0, 0, cropped.width, cropped.height);
              shot = cropped;
            }
          }
        } catch { /* pixels illisibles : on garde la photo telle quelle */ }

        // Le stockage limite les fichiers (~512 Ko) : on vise ~480 Ko max
        // (la data URL base64 vaut environ octets x 4/3) en baissant d'abord la qualité, puis la taille.
        let q = quality;
        let data = shot.toDataURL("image/jpeg", q);
        for (let attempt = 0; data.length > 640_000 && attempt < 4; attempt += 1) {
          if (attempt < 2) {
            q = Math.max(0.35, q * 0.75);
          } else {
            const smaller = document.createElement("canvas");
            smaller.width = Math.max(1, Math.round(shot.width * 0.8));
            smaller.height = Math.max(1, Math.round(shot.height * 0.8));
            const mctx = smaller.getContext("2d");
            if (!mctx) break;
            mctx.drawImage(shot, 0, 0, smaller.width, smaller.height);
            shot = smaller;
          }
          data = shot.toDataURL("image/jpeg", q);
        }
        settled = true;
        URL.revokeObjectURL(url);
        resolve(data);
      } catch {
        fail("Impossible de traiter cette image. Essayez un autre fichier.");
      }
    };
    img.onerror = () => fail("Impossible de lire cette image.");
    img.src = url;
  });
}
