import { useEffect, useRef, useState } from "react";
import { ArrowRight, Flag, Heart, Maximize2, MapPin, Share2, MessageCircle, Navigation, Star, X } from "lucide-react";
import { useCatalog } from "../lib/catalog";
import { useRoute, setQuery, navigate } from "../lib/router";
import { useStore } from "../store/store";
import { directionsUrl } from "../lib/geo";
import { distanceLabel, fcfa } from "../lib/format";
import { categoryLabel } from "../data/categories";
import { Button, Img, Sheet, Tag, useToast } from "./ui";
import { shareOrCopy, useBackClose, vibrate } from "../lib/ux";
import { FavButton, StatusDot, VendorAvatar, Verified } from "./shared";
import { PhotoCarousel } from "./PhotoCarousel";

/** Fiche plat : s'ouvre via ?plat=ID, donc le bouton retour du téléphone la ferme. */
export function DishSheet() {
  const { query } = useRoute();
  const id = query.get("plat");
  const catalog = useCatalog();
  const { track, toggleFavDish, favorites } = useStore();
  const item = id ? catalog.find((c) => c.dish.id === id) : undefined;
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState<string | null>(null);
  const [myRating, setMyRating] = useState(0);
  // La feuille reste montée d'un plat à l'autre : note et signalement se rechargent à chaque plat.
  useEffect(() => {
    setReportOpen(false);
    setReported(null);
    try { setMyRating(id ? Number(JSON.parse(localStorage.getItem("123go:dish_ratings") ?? "{}")[id] ?? 0) : 0); }
    catch { setMyRating(0); }
  }, [id]);
  const rateDish = (stars: number) => {
    if (!id) return;
    setMyRating(stars);
    try {
      const prev = JSON.parse(localStorage.getItem("123go:dish_ratings") ?? "{}");
      prev[id] = stars;
      localStorage.setItem("123go:dish_ratings", JSON.stringify(prev));
    } catch { /* ignore */ }
  };
  const photoList = item
    ? (item.dish.photos?.length ? item.dish.photos : item.dish.photo ? [item.dish.photo] : [])
    : [];

  const toast = useToast();
  const [zoom, setZoom] = useState<number | null>(null);
  useBackClose(zoom !== null, () => setZoom(null));
  const [burst, setBurst] = useState(0);
  const lastTap = useRef(0);
  useEffect(() => { setZoom(null); setBurst(0); }, [id]);
  // Échap ferme d'abord la photo, pas la fiche entière.
  useEffect(() => {
    if (zoom === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setZoom(null); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [zoom]);
  // Deux touches rapprochées sur la photo : ajoute aux favoris (ne retire jamais).
  const onPhotoTap = () => {
    if (!item) return;
    const now = Date.now();
    if (now - lastTap.current < 320) {
      lastTap.current = 0;
      vibrate();
      setBurst((b) => b + 1);
      if (!favorites.dishes.includes(item.dish.id)) toggleFavDish(item.dish.id);
    } else lastTap.current = now;
  };
  const share = async () => {
    if (!item) return;
    const url = `${location.origin}${location.pathname}#/?plat=${item.dish.id}`;
    const r = await shareOrCopy({ title: item.dish.name, text: `${item.dish.name} · ${fcfa(item.dish.price)} chez ${item.vendor.name}`, url });
    if (r === "copied") toast("Lien copié");
    if (r === "failed") toast("Partage impossible sur cet appareil.", "error");
  };

  const submitReport = (reason: string) => {
    if (!item) return;
    try {
      const prev = JSON.parse(localStorage.getItem("123go:reports") ?? "[]");
      prev.unshift({ dishId: item.dish.id, vendorId: item.vendor.id, reason, at: new Date().toISOString() });
      localStorage.setItem("123go:reports", JSON.stringify(prev.slice(0, 50)));
    } catch { /* ignore */ }
    setReported(reason);
    setReportOpen(false);
  };

  useEffect(() => {
    if (!item) return;
    track(item.vendor.id, "dish_view", item.dish.id);
    try {
      const prev: string[] = JSON.parse(localStorage.getItem("123go:recent") ?? "[]");
      const next = [item.dish.id, ...prev.filter((x) => x !== item.dish.id)].slice(0, 20);
      localStorage.setItem("123go:recent", JSON.stringify(next));
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.dish.id]);

  const close = () => {
    // Ouverte depuis la liste : on revient en arrière, sinon (lien direct) on retire juste le paramètre.
    if ((window.history.state?.idx ?? 0) > 1) window.history.back();
    else setQuery("plat", null, { replace: true });
  };
  if (!id) return null;

  const report = item && (
    <div className="mt-3">
      {reported ? (
        <p className="text-[12px] text-[#93EFC3]">Signalement enregistré : « {reported} ».</p>
      ) : reportOpen ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {["Boutique fermée", "Plat épuisé", "Prix erroné"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => submitReport(r)}
              className="min-h-11 rounded-full border border-line bg-sand px-3 text-[12px] font-semibold text-ink/90 hover:border-piment"
            >{r}</button>
          ))}
          <button type="button" onClick={() => setReportOpen(false)} className="min-h-11 px-2 text-[12px] text-muted hover:text-ink">Annuler</button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex min-h-11 items-center gap-1.5 text-[12px] font-medium text-muted hover:text-ink"
        ><Flag size={12} />Signaler un souci</button>
      )}
    </div>
  );

  return (
    <Sheet open routed onClose={close} wide>
      {!item ? (
        <div className="p-8 text-center">
          <p className="font-display text-xl font-bold">Ce plat n'est plus disponible</p>
          <p className="mt-1 text-muted">Il a peut-être été retiré par le vendeur.</p>
          <Button className="mt-4" onClick={close}>Fermer</Button>
        </div>
      ) : (
        <div className="flex h-[90dvh] flex-col bg-[#0C0907] md:grid md:h-auto md:max-h-[90dvh] md:grid-cols-2 md:bg-transparent">
          {/* Topbar mobile : retour, logo, cœur */}
          <div className="flex shrink-0 items-center justify-between px-4 pb-1 pt-2 md:hidden">
            <button onClick={close} aria-label="Retour" className="flex size-11 items-center justify-center rounded-full border border-line bg-[#191411] text-ink">
              <ArrowRight size={17} className="rotate-180" />
            </button>
            <span className="font-display text-[19px] font-extrabold tracking-[-0.03em] text-ink">123go<span className="text-[#FF7A33]">.</span></span>
            <FavButton active={favorites.dishes.includes(item.dish.id)} label={item.dish.name} onClick={() => toggleFavDish(item.dish.id)} />
          </div>

          {/* Photo large et nette (swipe si plusieurs photos, points sans chiffres) */}
          <div className="relative min-h-0 flex-1 px-4 pt-1 md:px-0">
            <div className="relative h-full w-full overflow-hidden rounded-[16px] bg-sand md:rounded-none">
              <PhotoCarousel photos={photoList} alt={item.dish.name} className="touch-manipulation" imgClassName="md:min-h-[460px]" onTap={onPhotoTap} />
              {burst > 0 && (
                <span key={burst} aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Heart size={96} className="anim-burst fill-piment text-piment drop-shadow-lg" />
                </span>
              )}
              <div className="absolute bottom-3 right-3 flex gap-2">
                <button type="button" onClick={share} aria-label="Partager ce plat" className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-[#0A0806]/80 text-white active:scale-90"><Share2 size={17} /></button>
                {photoList.length > 0 && (
                  <button type="button" onClick={() => setZoom(0)} aria-label="Voir la photo en grand" className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-[#0A0806]/80 text-white active:scale-90"><Maximize2 size={17} /></button>
                )}
              </div>
              {item.rating.count > 0 && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-[10px] border border-white/20 bg-[#0A0806]/80 px-2.5 py-1 text-[12px] font-bold text-white md:hidden">
                  <Star size={12} className="fill-[#FF7A33] text-[#FF7A33]" />{item.rating.avg.toFixed(1).replace(".", ",")}
                </span>
              )}
              <FavButton active={favorites.dishes.includes(item.dish.id)} label={item.dish.name} onClick={() => toggleFavDish(item.dish.id)} className="absolute right-3 top-3 hidden md:flex" />
            </div>
          </div>

          <div className="flex shrink-0 flex-col bg-[#0C0907] md:min-h-0 md:flex-1 md:bg-transparent">
            <div className="px-4 pb-4 pt-3 md:hidden">
              {/* Ligne statut */}
              <div className="mb-2.5 inline-flex w-full items-center justify-center gap-3 rounded-[12px] border border-line bg-[#191411] px-3 py-2 text-[12px] font-semibold">
                {item.dish.available ? <Tag tone="leaf">Disponible</Tag> : <Tag tone="brick">Épuisé</Tag>}
                <span className="h-3.5 w-px bg-line" />
                <StatusDot vendor={item.vendor} />
              </div>

              {/* Titre + prix + notation étoiles directe */}
              <div>
                <div className="min-w-0">
                  <h2 className="font-display text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-[#F7F2EA]">{item.dish.name}</h2>
                  <p className="mt-0.5 text-[18px] font-extrabold tabular text-[#E85D04]">
                    {fcfa(item.dish.price)}
                  </p>
                </div>
                <div className="-ml-2.5 flex items-center" role="group" aria-label="Noter ce plat">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => rateDish(n)}
                      aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
                      aria-pressed={n === myRating}
                      className="flex size-11 items-center justify-center transition active:scale-90"
                    >
                      <Star
                        size={18}
                        className={n <= myRating ? "fill-[#E85D04] text-[#E85D04]" : "text-[#A39A90]/60"}
                      />
                    </button>
                  ))}
                  <span className="ml-1 text-[12px] text-muted">{myRating ? "Votre note" : "Notez ce plat"}</span>
                </div>
              </div>

              {item.dish.description && (
                <p className="line-clamp-2 text-[13px] leading-snug text-muted">{item.dish.description}</p>
              )}

              {/* Carte boutique */}
              <button
                onClick={() => { navigate(`/vendeur/${item.vendor.id}`); }}
                className="mt-3 flex w-full items-center gap-3 rounded-[14px] border border-line bg-[#191411] p-2.5 text-left transition-colors hover:border-piment/40"
              >
                <VendorAvatar vendor={item.vendor} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 truncate text-[13px] font-bold text-ink">
                    {item.vendor.name}{item.vendor.verified && <Verified />}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-muted">
                    <MapPin size={11} />{item.vendor.quartier}{item.km !== null && ` · ${distanceLabel(item.km)}`}
                  </span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-muted" aria-hidden />
                <span className="sr-only">Voir la boutique</span>
              </button>

              {/* Actions principales : 1 seul orange plein (Itinéraire leaf), Contacter en contour */}
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <a
                  href={`https://wa.me/226${item.vendor.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${item.vendor.name}, est-ce que "${item.dish.name}" est disponible ?`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[12px] border border-[#332B25] bg-[#1B1613] px-3 text-[14px] font-bold text-[#F7F2EA] transition hover:border-[#A39A90] active:scale-[0.98]"
                ><MessageCircle size={17} />Contacter</a>
                <a
                  href={directionsUrl(item.vendor)} target="_blank" rel="noopener noreferrer"
                  onClick={() => track(item.vendor.id, "directions", item.dish.id)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[16px_16px_16px_4px] bg-[#E85D04] px-3 text-[14px] font-extrabold text-white transition hover:bg-[#C94A02] active:scale-[0.98]"
                ><Navigation size={17} />Itinéraire</a>
              </div>
              {report}
            </div>
            <div className="hidden flex-1 overflow-y-auto px-5 pb-3 pt-4 md:block">
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <Tag>{categoryLabel(item.dish.category)}</Tag>
                {item.dish.available ? <Tag tone="leaf">Disponible</Tag> : <Tag tone="brick">Épuisé</Tag>}
                <StatusDot vendor={item.vendor} />
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{item.dish.name}</h2>
                <p className="shrink-0 text-[20px] font-extrabold tabular text-orange-deep">{fcfa(item.dish.price)}</p>
              </div>
              {item.dish.description && (
                <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-muted">{item.dish.description}</p>
              )}

              <button
                onClick={() => { navigate(`/vendeur/${item.vendor.id}`); }}
                className="mt-4 flex w-full items-center gap-3 rounded-[14px] border border-line bg-surface p-3 text-left transition-colors hover:border-piment/50"
              >
                <VendorAvatar vendor={item.vendor} size={44} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 truncate text-[14px] font-bold text-ink">{item.vendor.name}{item.vendor.verified && <Verified />}</span>
                  <span className="flex items-center gap-1.5 text-[12px] text-muted">
                    <MapPin size={12} />{item.vendor.quartier}{item.km !== null && ` · ${distanceLabel(item.km)}`}
                    {item.rating.count > 0 && <span className="inline-flex items-center gap-0.5 font-semibold text-ink/85"><Star size={11} className="fill-orange text-orange" />{item.rating.avg.toFixed(1).replace(".", ",")}</span>}
                  </span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-muted" />
              </button>

              {report}
            </div>

            <div className="hidden shrink-0 border-t border-line bg-[#0C0907] px-4 py-3 md:block">
              <div className="grid grid-cols-[1.38fr_1fr] gap-2.5">
                <a
                  href={`https://wa.me/226${item.vendor.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${item.vendor.name}, est-ce que "${item.dish.name}" est disponible ?`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[12px] border border-[#332B25] bg-[#1B1613] px-3 text-[14px] font-bold text-[#F7F2EA] transition hover:border-[#A39A90] active:scale-[0.98]"
                ><MessageCircle size={17} />Contacter</a>
                <a
                  href={directionsUrl(item.vendor)} target="_blank" rel="noopener noreferrer"
                  onClick={() => track(item.vendor.id, "directions", item.dish.id)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[16px_16px_16px_4px] bg-[#E85D04] px-3 text-[14px] font-extrabold text-white transition hover:bg-[#C94A02] active:scale-[0.98]"
                ><Navigation size={17} />Itinéraire</a>
              </div>
            </div>
          </div>
        </div>
      )}
      {item && zoom !== null && (
        <div className="anim-fade fixed inset-0 z-[55] flex flex-col bg-black" role="dialog" aria-modal="true" aria-label={`Photo de ${item.dish.name}`}>
          <button type="button" autoFocus onClick={() => setZoom(null)} aria-label="Fermer la photo" className="absolute right-3 top-3 z-10 flex size-11 items-center justify-center rounded-full border border-white/30 bg-black/70 text-white"><X size={20} /></button>
          <div className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]">
            {photoList.map((src, i) => (
              <Img key={i} src={src} alt={`${item.dish.name} ${i + 1}`} className="h-full w-full shrink-0 snap-center !bg-black [&_img]:!object-contain" />
            ))}
          </div>
          <p className="p-3 text-center text-[13px] font-semibold text-white">{item.dish.name}{photoList.length > 1 ? " · glisse pour voir les autres photos" : ""}</p>
        </div>
      )}
    </Sheet>
  );
}
