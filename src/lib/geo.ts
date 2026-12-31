export interface LatLng { lat: number; lng: number }

export const BOBO_CENTER: LatLng = { lat: 11.17615, lng: -4.29626 };
/** Ancien nom d'export conservé pour ne pas modifier les imports internes. */
export const OUAGA_CENTER = BOBO_CENTER;
export const CITY = "Bobo-Dioulasso";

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

/** Centres approximatifs de Bobo-Dioulasso ; le vendeur peut préciser son secteur. */
export const QUARTIERS: Record<string, LatLng> = {
  "Centre-ville": { lat: 11.17615, lng: -4.29626 },
  Bindougousso: { lat: 11.19388, lng: -4.29653 },
  Ouezzinville: { lat: 11.17362, lng: -4.26961 },
  Dogona: { lat: 11.20476, lng: -4.28035 },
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
