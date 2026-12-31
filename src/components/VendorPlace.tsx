import { useState } from "react";
import { ArrowRight, Clock, Loader2, LocateFixed, MapPin, Store } from "./icons";
import type { Vendor } from "../lib/types";
import { useGeo } from "../store/geo";
import { haversineKm } from "../lib/geo";
import { distanceLabel } from "../lib/format";
import { DAYS_LONG, DAY_ORDER, fmtTime, openStatus } from "../lib/hours";
import { getLite } from "../lib/theme";
import { categoryLabel } from "../data/categories";
import { navigate } from "../lib/router";
import { VendorAvatar } from "./shared";
import { useToast } from "./ui";

const ZOOM = 16;

/** Petit plan autour du vendeur (tuiles OpenStreetMap). Hors ligne ou en économie de données : le repère seul. */
function MiniMap({ vendor }: { vendor: Vendor }) {
  const n = 2 ** ZOOM;
  const lat = (vendor.lat * Math.PI) / 180;
  const x = ((vendor.lng + 180) / 360) * n;
  const y = ((1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2) * n;
  const tiles: { tx: number; ty: number }[] = [];
  if (!getLite()) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) tiles.push({ tx: Math.floor(x) + dx, ty: Math.floor(y) + dy });
  return (
    <div className="mini-map relative h-40 overflow-hidden">
      {tiles.map(({ tx, ty }) => (
        <img
          key={`${tx}-${ty}`}
          src={`https://tile.openstreetmap.org/${ZOOM}/${tx}/${ty}.png`}
          alt=""
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
          className="absolute size-64 max-w-none"
          style={{ left: `calc(50% + ${(tx - x) * 256}px)`, top: `calc(50% + ${(ty - y) * 256}px)` }}
        />
      ))}
      <span aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        {!vendor.preciseLocation && <span className="absolute left-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-mango/60 bg-mango/20" />}
        <span className="relative flex size-11 items-center justify-center rounded-full border-2 border-white bg-mango text-white shadow-lg"><Store size={20} /></span>
      </span>
      {tiles.length > 0 && (
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="absolute bottom-0 right-0 bg-black/55 px-1.5 text-[9px] text-white">© OpenStreetMap</a>
      )}
    </div>
  );
}

/** Tout ce qu'il faut pour aller chez le vendeur : où, à quelle distance, quand. */
export function VendorPlace({ vendor, rating, showShopLink }: { vendor: Vendor; rating?: { avg: number; count: number }; showShopLink?: boolean }) {
  const geo = useGeo();
  const toast = useToast();
  const [allDays, setAllDays] = useState(false);
  const status = openStatus(vendor);
  const km = geo.pos ? haversineKm(geo.pos, vendor) : null;
  const today = new Date().getDay();
  const range = `${fmtTime(vendor.hours.open)} – ${fmtTime(vendor.hours.close)}`;
  const locate = async () => {
    if (!(await geo.request())) toast("Position refusée ou indisponible. Fiez-vous au quartier et au repère.", "error");
  };

  return (
    <section aria-label="Informations du vendeur" className="panel-glass mt-5 overflow-hidden rounded-[16px]">
      <div aria-hidden className="auvent h-6" />
      <div className="flex items-center gap-3 p-4">
        <VendorAvatar vendor={vendor} size={56} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold text-brand-ink">{categoryLabel(vendor.category)}</p>
          <h3 className="font-display text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{vendor.name}</h3>
          {!!rating?.count && <p className="text-[12.5px] text-muted">Note {rating.avg.toFixed(1).replace(".", ",")} · {rating.count} avis</p>}
        </div>
      </div>

      <MiniMap vendor={vendor} />

      <div className="space-y-4 p-4">
        <div className="flex items-start gap-3">
          <MapPin size={22} className="mt-0.5 shrink-0 text-mango" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[22px] font-extrabold leading-tight text-ink">{vendor.quartier}</p>
            {vendor.landmark && <p className="mt-0.5 text-[15px] font-semibold leading-snug text-ink">{vendor.landmark}</p>}
            <p className="mt-0.5 text-[12.5px] text-muted">{vendor.city}{vendor.preciseLocation ? "" : " · position approximative, demandez le repère sur WhatsApp"}</p>
          </div>
        </div>

        {km !== null ? (
          <p className="flex items-center gap-3 rounded-[16px] bg-brand-soft px-4 py-3">
            <LocateFixed size={22} className="shrink-0 text-brand-ink" />
            <span><strong className="font-display text-[22px] font-extrabold text-ink tabular">{distanceLabel(km)}</strong> <span className="text-[13px] text-muted">de vous, à vol d'oiseau</span></span>
          </p>
        ) : (
          <button type="button" onClick={locate} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-soft px-4 text-[14px] font-bold text-ink">
            {geo.status === "loading" ? <Loader2 size={18} className="animate-spin" /> : <LocateFixed size={18} />}À quelle distance de moi ?
          </button>
        )}

        <div className="flex items-start gap-3">
          <Clock size={22} className="mt-0.5 shrink-0 text-brand-ink" />
          <div className="min-w-0 flex-1">
            <p className={`text-[16px] font-extrabold ${status.open ? "text-gombo" : "text-closed-ink"}`}>{status.label}</p>
            <p className="text-[13px] text-muted">{vendor.hours.days.includes(today) ? `Aujourd'hui : ${range}` : "Pas de service aujourd'hui"}</p>
            <button type="button" aria-expanded={allDays} onClick={() => setAllDays(!allDays)} className="min-h-11 text-[13px] font-bold text-brand-ink">
              {allDays ? "Masquer la semaine" : "Voir toute la semaine"}
            </button>
            {allDays && (
              <ul className="space-y-1 text-[13px]">
                {DAY_ORDER.map((d) => (
                  <li key={d} className={`flex justify-between gap-3 ${d === today ? "font-bold text-ink" : "text-muted"}`}>
                    <span>{DAYS_LONG[d]}</span><span className="tabular">{vendor.hours.days.includes(d) ? range : "Fermé"}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {vendor.announcement && <p className="rounded-[14px] bg-warn-bg px-4 py-3 text-[13.5px] font-semibold text-warn-ink">{vendor.announcement}</p>}
        {vendor.description && <p className="text-[14px] leading-relaxed text-muted">{vendor.description}</p>}

        {showShopLink && (
          <button type="button" onClick={() => navigate(`/vendeur/${vendor.id}`)} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line text-[14px] font-bold text-ink">
            Voir toute la boutique et les avis<ArrowRight size={16} />
          </button>
        )}
      </div>
    </section>
  );
}
