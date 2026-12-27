export interface LatLng { lat: number; lng: number }

export const OUAGA_CENTER: LatLng = { lat: 12.3714, lng: -1.5197 };

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const directionsUrl = (p: LatLng) =>
  `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;

export const osmEmbedUrl = (p: LatLng) => {
  const d = 0.006;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${p.lng - d},${p.lat - d},${p.lng + d},${p.lat + d}&layer=mapnik&marker=${p.lat},${p.lng}`;
};

/** Centres approximatifs des quartiers de Ouagadougou (à affiner avec un vrai géocodage). */
export const QUARTIERS: Record<string, LatLng> = {
  "Centre-ville": { lat: 12.3703, lng: -1.5247 },
  "Ouaga 2000": { lat: 12.3, lng: -1.488 },
  "Zone du Bois": { lat: 12.347, lng: -1.48 },
  "Patte d'Oie": { lat: 12.349, lng: -1.501 },
  Gounghin: { lat: 12.378, lng: -1.547 },
  Zogona: { lat: 12.399, lng: -1.505 },
  Koulouba: { lat: 12.377, lng: -1.509 },
  Dapoya: { lat: 12.372, lng: -1.509 },
  Cissin: { lat: 12.392, lng: -1.56 },
  Pissy: { lat: 12.34, lng: -1.57 },
  Tanghin: { lat: 12.406, lng: -1.508 },
  Tampouy: { lat: 12.415, lng: -1.55 },
  Wemtenga: { lat: 12.387, lng: -1.48 },
  Dassasgho: { lat: 12.393, lng: -1.485 },
  Karpala: { lat: 12.335, lng: -1.45 },
  Somgandé: { lat: 12.415, lng: -1.48 },
  Bogodogo: { lat: 12.35, lng: -1.44 },
};

export function getPosition(timeoutMs = 8000): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("unsupported"));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => reject(e),
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 120_000 }
    );
  });
}
