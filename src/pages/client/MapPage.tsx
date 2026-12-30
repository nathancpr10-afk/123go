import { useMemo, useState } from "react";
import { ArrowLeft, Navigation, Store } from "../../components/icons";
import { useStore } from "../../store/store";
import { useGeo } from "../../store/geo";
import { navigate } from "../../lib/router";
import { OUAGA_CENTER, directionsUrl, haversineKm, osmEmbedUrl } from "../../lib/geo";
import { openStatus } from "../../lib/hours";
import { isPublic } from "../../lib/selectors";
import { CATEGORIES, categoryLabel } from "../../data/categories";
import type { CategoryId } from "../../lib/types";
import { distanceLabel, fcfa } from "../../lib/format";
import { Button, Chip, useToast } from "../../components/ui";
import { StatusDot, VendorAvatar } from "../../components/shared";
import clsx from "clsx";

/**
 * Carte de Ouagadougou : la carte s'ouvre depuis l'accueil et la recherche, sans onglet en plus.
 * La carte se charge dès l'ouverture avec tous les vendeurs filtrés comme repères ; elle se déplace
 * et se zoome librement pour voir les autres zones. Liste synchronisée (triée par distance quand la
 * position est connue), fiche de la boutique sélectionnée épinglée en bas.
 */
export default function MapPage() {
  const { db, track } = useStore();
  const geo = useGeo();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openOnly, setOpenOnly] = useState(false);
  const [nearOnly, setNearOnly] = useState(false);
  const [cat, setCat] = useState<CategoryId | "all">("all");

  const ref = geo.pos ?? OUAGA_CENTER;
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

  // Vue d'ensemble : tous les vendeurs filtrés en repères, dans un cadre qui les contient tous
  // (et le point de l'utilisateur quand la position est connue).
  const overviewUrl = useMemo(() => {
    if (!filtered.length) return osmEmbedUrl(OUAGA_CENTER);
    const lats = filtered.map((v) => v.lat);
    const lngs = filtered.map((v) => v.lng);
    if (geo.pos) { lats.push(geo.pos.lat); lngs.push(geo.pos.lng); }
    const pad = (min: number, max: number) => {
      const p = Math.max((max - min) * 0.25, 0.012);
      return [min - p, max + p] as const;
    };
    const [minLat, maxLat] = pad(Math.min(...lats), Math.max(...lats));
    const [minLng, maxLng] = pad(Math.min(...lngs), Math.max(...lngs));
    const markers = filtered.map((v) => `&marker=${v.lat},${v.lng}`).join("");
    return `https://www.openstreetmap.org/export/embed.html?bbox=${minLng},${minLat},${maxLng},${maxLat}&layer=mapnik${markers}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, geo.pos]);

  // Après un toucher sur la liste, la carte se recentre sur cette boutique-là.
  const chosenVendor = selectedId ? filtered.find((v) => v.id === selectedId) ?? null : null;
  const mapSrc = chosenVendor ? osmEmbedUrl(chosenVendor) : overviewUrl;

  const minPrice = (vendorId: string) => {
    const prices = db.dishes.filter((d) => d.vendorId === vendorId && d.available && !d.archived).map((d) => d.price);
    return prices.length ? Math.min(...prices) : null;
  };

  const toggleNear = async () => {
    const next = !nearOnly;
    setNearOnly(next);
    if (next && !geo.pos) {
      const ok = await geo.request();
      if (!ok) toast("Position indisponible : centre de Ouagadougou utilisé.", "error");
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
          <h1 className="font-display truncate text-[22px] font-extrabold leading-tight">Carte de Ouagadougou</h1>
          <p className="text-[13px] text-muted">{filtered.length} vendeur{filtered.length > 1 ? "s" : ""} à Ouagadougou</p>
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

      <div id="carte-osm" className="relative mt-3 h-[52dvh] min-h-[340px] scroll-mt-4 overflow-hidden rounded-[16px] border border-line bg-sand">
        <iframe title="Carte des vendeurs à Ouagadougou" src={mapSrc} loading="lazy" className="size-full border-0" />
      </div>
      <p className="mt-2 text-[12px] text-muted">Déplacez la carte librement pour voir les autres zones de la ville ; la liste ci-dessous suit vos filtres.</p>

      {selected && (
        <div className="sticky bottom-[calc(84px+env(safe-area-inset-bottom))] z-20 mt-3 md:bottom-4">
          <div className="flex items-center gap-3 rounded-[16px] border border-line bg-surface p-3 shadow-[0_14px_34px_rgba(10,18,11,0.18)]">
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
              className="jeton flex h-12 min-w-0 flex-1 items-center justify-center gap-3 rounded-full bg-brand px-4 text-[15px] font-extrabold text-white active:scale-[0.98]"
            >
              <Navigation size={17} />Itinéraire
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
          <ul className="grid gap-2.5 md:grid-cols-2">
            {filtered.map((v) => {
              const km = geo.pos ? haversineKm(geo.pos, v) : null;
              const from = minPrice(v.id);
              const isSel = selected?.id === v.id;
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    aria-pressed={isSel}
                    onClick={() => { setSelectedId(v.id); document.getElementById("carte-osm")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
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
