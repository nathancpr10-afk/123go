import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, LocateFixed, Navigation, Store, MessageCircle } from "../../components/icons";
import { useStore } from "../../store/store";
import { useGeo } from "../../store/geo";
import { navigate } from "../../lib/router";
import { DEFAULT_CENTER, directionsUrl, haversineKm, type LatLng } from "../../lib/geo";
import { openStatus } from "../../lib/hours";
import { isPublic } from "../../lib/selectors";
import { CATEGORIES, categoryLabel } from "../../data/categories";
import type { CategoryId } from "../../lib/types";
import { distanceLabel, fcfa } from "../../lib/format";
import { Button, Chip, useToast } from "../../components/ui";
import { StatusDot, VendorAvatar } from "../../components/shared";
import clsx from "clsx";

/* Tuiles OpenStreetMap (slippy) : projections monde <-> lat/lng. */
const TAU = Math.PI * 2;
function worldPt(p: LatLng, z: number) {
  const s = 256 * 2 ** z;
  const sin = Math.sin((p.lat * Math.PI) / 180);
  return {
    x: ((p.lng + 180) / 360) * s,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (2 * TAU)) * s,
  };
}
function latLngFromWorld(x: number, y: number, z: number): LatLng {
  const s = 256 * 2 ** z;
  const n = Math.PI * (1 - (2 * y) / s);
  return { lng: (x / s) * 360 - 180, lat: (Math.atan(Math.sinh(n)) * 180) / Math.PI };
}

/**
 * Carte : la carte s'ouvre depuis l'accueil et la recherche, sans onglet en plus.
 * Tuiles OpenStreetMap interactives dès l'ouverture : un repère par vendeur filtré, déplacement au
 * doigt et zoom pour voir les autres zones, liste synchronisée (triée par distance quand la position
 * est connue), fiche de la boutique sélectionnée épinglée en bas.
 */
export default function MapPage() {
  const { db, track } = useStore();
  const geo = useGeo();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openOnly, setOpenOnly] = useState(false);
  const [nearOnly, setNearOnly] = useState(false);
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [center, setCenter] = useState<LatLng>(DEFAULT_CENTER);
  const [zoom, setZoom] = useState(12);
  const [size, setSize] = useState({ w: 390, h: 440 });
  const mapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);

  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      if (r.width > 0) setSize({ w: Math.max(280, r.width), h: Math.max(300, r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ref = geo.pos ?? DEFAULT_CENTER;
  const filtered = useMemo(() => {
    const list = db.vendors.filter((v) => {
      if (!isPublic(v)) return false;
      if (cat !== "all" && v.category !== cat) return false;
      if (openOnly && !openStatus(v).open) return false;
      if (nearOnly && haversineKm(ref, v) > 5) return false;
      return true;
    });
    return geo.pos ? [...list].sort((a, b) => haversineKm(geo.pos!, a) - haversineKm(geo.pos!, b)) : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db.vendors, db.dishes, cat, openOnly, nearOnly, geo.pos]);

  const selected = filtered.find((v) => v.id === selectedId) ?? filtered[0] ?? null;
  const chosenVendor = selectedId ? filtered.find((v) => v.id === selectedId) ?? null : null;

  const fitOverview = () => {
    const pts: LatLng[] = [...filtered];
    if (geo.pos) pts.push(geo.pos);
    if (!pts.length) { setCenter(DEFAULT_CENTER); setZoom(12); return; }
    let chosen = 11;
    for (let z = 16; z >= 10; z--) {
      const ws = pts.map((p) => worldPt(p, z));
      const spanX = Math.max(...ws.map((p) => p.x)) - Math.min(...ws.map((p) => p.x));
      const spanY = Math.max(...ws.map((p) => p.y)) - Math.min(...ws.map((p) => p.y));
      if (spanX <= size.w * 0.9 && spanY <= size.h * 0.9) { chosen = z; break; }
    }
    const ws = pts.map((p) => worldPt(p, chosen));
    const midX = (Math.max(...ws.map((p) => p.x)) + Math.min(...ws.map((p) => p.x))) / 2;
    const midY = (Math.max(...ws.map((p) => p.y)) + Math.min(...ws.map((p) => p.y))) / 2;
    setCenter(latLngFromWorld(midX, midY, chosen));
    setZoom(chosen);
  };

  const fitKey = `${filtered.map((v) => v.id).join(",")}|${geo.pos ? `${geo.pos.lat},${geo.pos.lng}` : ""}|${Math.round(size.w / 120)}x${Math.round(size.h / 120)}`;
  useEffect(() => {
    if (!selectedId) fitOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);

  useEffect(() => {
    if (chosenVendor) {
      setCenter({ lat: chosenVendor.lat, lng: chosenVendor.lng });
      setZoom((z) => Math.max(z, 13));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const centerWorld = worldPt(center, zoom);
  const tiles = useMemo(() => {
    const cw = worldPt(center, zoom);
    const x0 = Math.floor((cw.x - size.w / 2) / 256);
    const x1 = Math.floor((cw.x + size.w / 2) / 256);
    const y0 = Math.floor((cw.y - size.h / 2) / 256);
    const y1 = Math.floor((cw.y + size.h / 2) / 256);
    const n = 2 ** zoom;
    const out: { key: string; left: number; top: number; src: string }[] = [];
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        if (y < 0 || y >= n) continue;
        const tx = ((x % n) + n) % n;
        out.push({
          key: `${zoom}/${x}/${y}`,
          left: x * 256 - cw.x + size.w / 2,
          top: y * 256 - cw.y + size.h / 2,
          src: `https://tile.openstreetmap.org/${zoom}/${tx}/${y}.png`,
        });
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center, zoom, size]);

  const onMapDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    dragRef.current = { x: e.clientX, y: e.clientY, cx: centerWorld.x, cy: centerWorld.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMapMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    setCenter(latLngFromWorld(d.cx - (e.clientX - d.x), d.cy - (e.clientY - d.y), zoom));
  };
  const onMapUp = () => { dragRef.current = null; };

  const minPrice = (vendorId: string) => {
    const prices = db.dishes.filter((d) => d.vendorId === vendorId && d.available && !d.archived).map((d) => d.price);
    return prices.length ? Math.min(...prices) : null;
  };

  const toggleNear = async () => {
    const next = !nearOnly;
    setNearOnly(next);
    if (next && !geo.pos) {
      const ok = await geo.request();
      if (!ok) toast("Position indisponible : centre-ville utilisé.", "error");
    }
  };

  const reset = () => { setOpenOnly(false); setNearOnly(false); setCat("all"); setSelectedId(null); };
  const selKm = selected && geo.pos ? haversineKm(geo.pos, selected) : null;

  return (
    <div className="anim-rise mx-auto max-w-5xl px-4 pb-10 pt-4 md:pt-6">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => (history.length > 1 ? history.back() : navigate("/"))}
          aria-label="Retour"
          className="goutte flex size-11 shrink-0 items-center justify-center bg-sand text-ink active:scale-90"
        >
          <ArrowLeft size={19} />
        </button>
        <div className="min-w-0">
          <h1 className="verre-texte font-display truncate text-[22px] font-extrabold leading-tight">Carte</h1>
          <p className="text-[13px] text-muted">{filtered.length} vendeur{filtered.length > 1 ? "s" : ""} près de chez vous</p>
        </div>
      </header>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Filtrer la carte">
        <Chip active={openOnly} aria-pressed={openOnly} onClick={() => setOpenOnly((v) => !v)}>Ouvert</Chip>
        <Chip active={nearOnly} aria-pressed={nearOnly} onClick={() => void toggleNear()}>Près de moi</Chip>
        <span className="w-px shrink-0 bg-line" aria-hidden />
        <Chip active={cat === "all"} aria-pressed={cat === "all"} onClick={() => setCat("all")}>Toutes</Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c.id} active={cat === c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.short}</Chip>
        ))}
      </div>

      <div
        ref={mapRef}
        onPointerDown={onMapDown}
        onPointerMove={onMapMove}
        onPointerUp={onMapUp}
        onPointerCancel={onMapUp}
        className="map-shell relative mt-3 h-[52dvh] min-h-[340px] touch-pan-y cursor-grab select-none overflow-hidden rounded-[16px] border border-line bg-sand active:cursor-grabbing"
        role="application"
        aria-label="Carte interactive des vendeurs"
      >
        <div className="map-fallback" aria-hidden="true"><span>Carte schématique</span></div>
        <p className="map-error" role="status">Fond de carte indisponible. Les repères et la liste restent utilisables.</p>
        {tiles.map((t) => (
          <img
            key={t.key}
            src={t.src}
            alt=""
            aria-hidden
            loading="lazy"
            decoding="async"
            className="map-tile absolute size-64 max-w-none"
            style={{ left: t.left, top: t.top, opacity: 0 }}
            onLoad={(event) => { event.currentTarget.style.opacity = "1"; }}
            onError={(event) => {
              event.currentTarget.parentElement?.setAttribute("data-map-error", "true");
              event.currentTarget.style.display = "none";
            }}
          />
        ))}

        {filtered.map((v) => {
          const w = worldPt(v, zoom);
          const left = w.x - centerWorld.x + size.w / 2;
          const top = w.y - centerWorld.y + size.h / 2;
          if (left < -20 || left > size.w + 20 || top < -20 || top > size.h + 20) return null;
          const isSel = selected?.id === v.id;
          return (
            <button
              key={v.id}
              type="button"
              aria-label={`${v.name}, ${v.quartier}`}
              aria-pressed={isSel}
              onClick={() => setSelectedId(v.id)}
              onPointerDown={(e) => e.stopPropagation()}
              className={clsx(
                "absolute z-10 flex size-9 -translate-x-1/2 -translate-y-full items-center justify-center rounded-full border shadow-md transition-transform active:scale-90",
                isSel ? "z-20 scale-125 border-white bg-mango text-white" : "border-white/80 bg-brand text-white"
              )}
              style={{ left, top }}
            >
              <Store size={16} aria-hidden />
            </button>
          );
        })}

        {geo.pos && (
          <span
            aria-hidden
            className="absolute z-10 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#2f6fed] shadow"
            style={{
              left: worldPt(geo.pos, zoom).x - centerWorld.x + size.w / 2,
              top: worldPt(geo.pos, zoom).y - centerWorld.y + size.h / 2,
            }}
          />
        )}

        {filtered.length === 0 && (
          <span className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface px-3.5 py-2 text-[13px] font-semibold text-ink shadow">
            Aucune boutique pour ces filtres
          </span>
        )}

        <div className="absolute right-3 top-3 z-20 flex flex-col overflow-hidden rounded-[10px] border border-line bg-surface shadow">
          <button type="button" aria-label="Zoomer" onClick={() => setZoom((z) => Math.min(17, z + 1))} className="flex size-11 items-center justify-center text-lg font-bold text-ink active:bg-sand">+</button>
          <span className="h-px bg-line" aria-hidden />
          <button type="button" aria-label="Dézoomer" onClick={() => setZoom((z) => Math.max(10, z - 1))} className="flex size-11 items-center justify-center text-lg font-bold text-ink active:bg-sand">−</button>
        </div>

        {geo.pos && (
          <button
            type="button"
            aria-label="Centrer sur ma position"
            onClick={() => { setCenter(geo.pos!); setZoom((z) => Math.max(z, 13)); }}
            className="absolute bottom-3 right-3 z-20 flex size-11 items-center justify-center rounded-full border border-line bg-surface text-brand-ink shadow active:scale-90"
          >
            <LocateFixed size={18} aria-hidden />
          </button>
        )}

        <a
          href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer"
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-1 left-2 z-10 rounded bg-white/70 px-1 py-px text-[10px] font-medium text-ink/70"
        >
          © OpenStreetMap
        </a>
      </div>
      <p className="mt-2 text-[12px] text-muted">Touchez un repère ou déplacez la carte pour voir les autres zones ; la liste ci-dessous suit vos filtres.</p>

      {selected && (
        <div className="sticky bottom-[calc(84px+env(safe-area-inset-bottom))] z-20 mt-3 md:bottom-4">
          <div className="flex items-center gap-3 rounded-[16px] border border-line bg-surface p-3 shadow-[0_14px_34px_rgba(41,37,34,0.18)]">
            <VendorAvatar vendor={selected} size={44} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-[15px] font-bold leading-tight text-ink">{selected.name}</p>
              <p className="truncate text-[12px] text-muted">{selected.quartier}{selKm !== null && ` · ${distanceLabel(selKm)}`}</p>
            </div>
            <StatusDot vendor={selected} short />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/vendeur/${selected.id}`)}
              className="jeton jeton-doux flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-brand/45 bg-brand/10 px-4 text-[14px] font-extrabold text-ink active:scale-[0.98]"
            >
              <Store size={16} aria-hidden />Boutique
            </button>
            <a
              href={directionsUrl(selected)} target="_blank" rel="noopener noreferrer" onClick={() => track(selected.id, "directions")}
              className="jeton jeton-doux cta-route flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-brand/45 bg-brand/10 px-4 text-[14px] font-extrabold text-ink active:scale-[0.98]"
            >
              <Navigation size={17} />Itinéraire
            </a>
            <a
              href={`https://wa.me/226${selected.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${selected.name}, est-ce que vos plats sont disponibles aujourd'hui ?`)}`}
              target="_blank" rel="noopener noreferrer" aria-label="Contacter sur WhatsApp" onClick={() => track(selected.id, "whatsapp")}
              className="jeton cta-wa flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-brand px-4 text-[15px] font-extrabold text-white active:scale-[0.98]"
            >
              <MessageCircle size={17} />WhatsApp
            </a>
          </div>
        </div>
      )}

      <section aria-label="Boutiques sur la carte" className="mt-5">
        {filtered.length === 0 ? (
          <div>
            <p className="rounded-xl bg-sand/60 p-4 text-sm text-muted">Aucune boutique ne correspond à ces critères. Élargissez la recherche.</p>
            <Button className="mt-3" size="sm" onClick={reset}>Tout afficher</Button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filtered.map((v) => {
              const km = geo.pos ? haversineKm(geo.pos, v) : null;
              const from = minPrice(v.id);
              const isSel = selected?.id === v.id;
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    aria-pressed={isSel}
                    onClick={() => { setSelectedId(v.id); document.querySelector("[role='application']")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
                    className={clsx(
                      "flex min-h-[68px] w-full items-center gap-3 rounded-[14px] border bg-surface p-3 text-left transition-colors active:scale-[0.99]",
                      isSel ? "border-brand" : "border-line hover:border-brand/50"
                    )}
                  >
                    <VendorAvatar vendor={v} size={48} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[15px] font-bold leading-tight text-ink">{v.name}</span>
                      <span className="block truncate text-[12.5px] text-muted">
                        {categoryLabel(v.category)} · {v.quartier}{km !== null && ` · ${distanceLabel(km)}`}{from !== null && ` · dès ${fcfa(from)}`}
                      </span>
                    </span>
                    <StatusDot vendor={v} short />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
