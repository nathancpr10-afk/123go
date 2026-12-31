/** Redimensionne et ré-encode une photo importée, sans faire confiance au MIME du fichier. */
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const MAX_PIXELS = 40_000_000;

function hasSignature(bytes: Uint8Array, kind: "jpeg" | "png" | "webp"): boolean {
  if (kind === "jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (kind === "png") return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  return bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
}

export async function fileToDataUrl(file: File, max = 720, quality = 0.72): Promise<string> {
  if (file.size > MAX_FILE_BYTES) throw new Error("Cette image dépasse 12 Mo. Choisissez une photo plus légère.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  // La signature du contenu est décisive : une extension ou un MIME modifiable ne suffit pas.
  if (!hasSignature(bytes, "jpeg") && !hasSignature(bytes, "png") && !hasSignature(bytes, "webp")) {
    throw new Error("Format non pris en charge. Utilisez une photo JPEG, PNG ou WebP.");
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
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(width * ratio));
        canvas.height = Math.max(1, Math.round(height * ratio));
        const ctx = canvas.getContext("2d");
        if (!ctx) return fail("Traitement de l’image impossible.");
        // Le canvas ré-encode en JPEG : les métadonnées et tout script embarqué sont supprimés.
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL("image/jpeg", quality);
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
