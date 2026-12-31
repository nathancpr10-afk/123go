import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Flag, Heart, MapPin, Share2, MessageCircle, Navigation } from "./icons";
import { useCatalog } from "../lib/catalog";
import { useRoute, setQuery } from "../lib/router";
import { useStore } from "../store/store";
import { directionsUrl } from "../lib/geo";
import { distanceLabel, fcfa } from "../lib/format";
import { categoryLabel } from "../data/categories";
import { Button, Img, Sheet, Tag, useToast } from "./ui";
import { shareOrCopy, vibrate } from "../lib/ux";
import { FavButton, StatusDot, VendorAvatar } from "./shared";
import { PhotoCarousel } from "./PhotoCarousel";
import { sortDishesForVendor } from "../lib/vendorPrefs";

/** Fiche plat : s'ouvre via ?plat=ID, donc le bouton retour du téléphone la ferme. */
export function DishSheet() {
  const { query } = useRoute();
  const id = query.get("plat");
  const catalog = useCatalog();
  const { track, toggleFavDish, favorites } = useStore();
  const item = id ? catalog.find((c) => c.dish.id === id) : undefined;
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState<string | null>(null);
  // La feuille reste montée d'un plat à l'autre : le signalement se réinitialise à chaque plat.
  // Pas de notation ici (demande de l'utilisateur) : on ne note qu'après avoir goûté, sur la page de la boutique.
  useEffect(() => {
    setReportOpen(false);
    setReported(null);
  }, [id]);
  const photoList = item
    ? (item.dish.photos?.length ? item.dish.photos : item.dish.photo ? [item.dish.photo] : [])
    : [];
  // Menu complet du vendeur, dans le même ordre que sa boutique (signature et ordre choisis par le vendeur).
  const menuDishes = item
    ? sortDishesForVendor(item.vendor.id, catalog.filter((c) => c.vendor.id === item.vendor.id && c.dish.id !== item.dish.id).map((c) => c.dish))
    : [];
  // Informations du vendeur qui ressortent dans la fiche (demande de l'utilisateur) : idée rapide
  // du vendeur en un coup d'œil — rubrique, quartier, repère (« près de la mosquée… »), distance,
  // horaires, note des clients précédents (en texte, sans étoiles dans la fiche).
  const vendorInfo = item && (
    <section aria-label="Informations du vendeur" className="mt-4 rounded-[14px] border border-line bg-surface p-3.5">
      <div className="flex items-start gap-3">
        <VendorAvatar vendor={item.vendor} size={48} />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wide text-brand-ink">{categoryLabel(item.vendor.category)}</span>
          <span className="mt-0.5 block truncate font-display text-[16px] font-bold leading-tight text-ink">{item.vendor.name}</span>
          <span className="mt-1 flex items-center gap-1 text-[12.5px] font-semibold text-ink/85">
            <MapPin size={13} className="shrink-0 text-brand-ink" aria-hidden />
            {item.vendor.quartier}{item.km !== null && ` · à ${distanceLabel(item.km)}`}
          </span>
          {item.vendor.landmark && (
            <span className="mt-0.5 block text-[12.5px] font-medium leading-snug text-ink/75">{item.vendor.landmark}</span>
          )}
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <StatusDot vendor={item.vendor} />
            {item.rating.count > 0 && (
              <span className="inline-flex items-center rounded-[4px] bg-sand px-1.5 py-0.5 text-[11px] font-semibold text-ink">
                Note {item.rating.avg.toFixed(1).replace(".", ",")} · {item.rating.count} avis
              </span>
            )}
          </span>
        </span>
      </div>
      {item.vendor.description && <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-snug text-muted">{item.vendor.description}</p>}
    </section>
  );
  // Menu du vendeur en grille photo deux colonnes, comme « Mes plats » (demande de l'utilisateur).
  const othersBlock = menuDishes.length > 0 && (
    <section className="mt-4" aria-label={`Menu de ${item?.vendor.name}`}>
      <h3 className="font-display text-[15px] font-bold text-ink">Menu de {item?.vendor.name}</h3>
      <ul className="mt-2.5 grid grid-cols-2 gap-3">
        {menuDishes.map((d) => (
          <li key={d.id} className="min-w-0">
            <button type="button" onClick={() => setQuery("plat", d.id)} className="group block w-full text-left transition-transform duration-200 active:scale-[0.98]">
              <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-sand">
                <Img src={d.photo} alt="" fallbackLabel="" className={`size-full [&_img]:transition-transform [&_img]:duration-300 group-hover:[&_img]:scale-[1.03] ${d.available ? "" : "[&_img]:grayscale-[0.7]"}`} />
                {!d.available && (
                  <span className="absolute left-2 top-2 rounded-[6px] bg-closed-bg px-1.5 py-0.5 text-[11px] font-semibold text-closed-ink">Épuisé</span>
                )}
              </span>
              <span className="mt-1.5 block truncate text-[13.5px] font-bold leading-tight text-ink">{d.name}</span>
              <span className="mt-0.5 block text-[13.5px] font-bold text-price tabular">{fcfa(d.price)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );

  const toast = useToast();
  const [burst, setBurst] = useState(0);
  const lastTap = useRef(0);
  useEffect(() => { setBurst(0); }, [id]);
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
        <p className="text-[12px] text-gombo">Signalement enregistré : « {reported} ».</p>
      ) : reportOpen ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {["Boutique fermée", "Plat épuisé", "Prix erroné"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => submitReport(r)}
              className="min-h-11 rounded-full border border-line bg-sand px-3 text-[12px] font-semibold text-ink/90 hover:border-brand"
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
    <Sheet open routed onClose={close} wide full>
      {!item ? (
        <div className="p-8 text-center">
          <p className="font-display text-xl font-bold">Ce plat n'est plus disponible</p>
          <p className="mt-1 text-muted">Il a peut-être été retiré par le vendeur.</p>
          <Button className="mt-4" onClick={close}>Fermer</Button>
        </div>
      ) : (
        <div className="flex h-[100dvh] flex-col overflow-y-auto bg-bg md:grid md:overflow-hidden md:h-auto md:max-h-[90dvh] md:grid-cols-2 md:bg-transparent">
          {/* En-tête mobile : retour à gauche, partage et favori groupés à droite. */}
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3 md:hidden">
            <button onClick={close} aria-label="Retour" className="goutte flex size-11 items-center justify-center glass-photo text-white active:scale-90">
              <ArrowLeft size={20} />
            </button>
            <div className="flex items-center gap-2">
              <button type="button" onClick={share} aria-label="Partager ce plat" className="goutte flex size-11 items-center justify-center glass-photo text-white active:scale-90"><Share2 size={20} /></button>
            </div>
          </div>

          {/* Photo large et nette (swipe si plusieurs photos, points sans chiffres) */}
          <div className="relative h-[68dvh] shrink-0 md:h-auto">
            <div className="relative h-full w-full overflow-hidden bg-sand">
              <PhotoCarousel photos={photoList} alt={item.dish.name} className="touch-manipulation" imgClassName="md:min-h-[460px]" onTap={onPhotoTap} />
              {burst > 0 && (
                <span key={burst} aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Heart size={96} className="anim-burst fill-mango text-mango drop-shadow-lg" />
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col bg-bg md:min-h-0 md:flex-1 md:bg-transparent">
            <div className="px-4 pb-4 pt-3 md:hidden">
              {/* Ligne statut */}
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Tag>{categoryLabel(item.dish.category)}</Tag>
                {item.dish.available ? <Tag tone="leaf">Disponible</Tag> : <Tag tone="brick">Épuisé</Tag>}
                <StatusDot vendor={item.vendor} />
              </div>

              {/* Titre + prix (aucune étoile ici : on ne note qu'après avoir goûté, sur la boutique) */}
              <div>
                <div className="min-w-0">
                  <h2 className="font-display text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{item.dish.name}</h2>
                  <p className="my-1 text-[40px] font-extrabold leading-none tabular text-price">
                    {fcfa(item.dish.price)}
                  </p>
                </div>
              </div>

              {item.dish.description && (
                <p className="text-[13px] leading-snug text-muted">{item.dish.description}</p>
              )}

              {/* Informations du vendeur, sur place dans la fiche (menu juste en dessous). */}
              {vendorInfo}

              {report}
              {othersBlock}
              {/* Actions principales : 1 seul bouton plein (Itinéraire), WhatsApp nommé en contour */}
              <div className="sticky bottom-0 -mx-4 -mb-4 mt-2 flex items-center gap-3 bg-bg px-4 py-3">
                <FavButton active={favorites.dishes.includes(item.dish.id)} label={item.dish.name} onClick={() => toggleFavDish(item.dish.id)} className="fav-barre size-14 shrink-0" />
                <a
                  href={directionsUrl(item.vendor)} target="_blank" rel="noopener noreferrer"
                  onClick={() => track(item.vendor.id, "directions", item.dish.id)}
                  className="jeton flex h-14 min-w-0 flex-1 items-center justify-center gap-3 rounded-full bg-brand px-4 text-[15px] font-extrabold text-white active:scale-[0.98]"
                ><Navigation size={18} />Itinéraire</a>
                <a
                  href={`https://wa.me/226${item.vendor.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${item.vendor.name}, est-ce que "${item.dish.name}" est disponible ?`)}`}
                  target="_blank" rel="noopener noreferrer" aria-label="Contacter sur WhatsApp" onClick={() => track(item.vendor.id, "whatsapp", item.dish.id)}
                  className="jeton jeton-doux flex h-14 shrink-0 items-center justify-center gap-2 rounded-full border border-brand/45 bg-brand/10 px-3.5 text-[14px] font-extrabold text-ink active:scale-[0.98]"
                ><MessageCircle size={18} />WhatsApp</a>
              </div>
            </div>
            <div className="hidden flex-1 overflow-y-auto px-5 pb-3 pt-4 md:block">
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <Tag>{categoryLabel(item.dish.category)}</Tag>
                {item.dish.available ? <Tag tone="leaf">Disponible</Tag> : <Tag tone="brick">Épuisé</Tag>}
                <StatusDot vendor={item.vendor} />
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{item.dish.name}</h2>
                <p className="shrink-0 text-[32px] font-extrabold tabular text-price">{fcfa(item.dish.price)}</p>
              </div>
              {item.dish.description && (
                <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-muted">{item.dish.description}</p>
              )}

              {/* Informations du vendeur, sur place dans la fiche (menu juste en dessous). */}
              {vendorInfo}

              {report}
              {othersBlock}
            </div>

            <div className="hidden shrink-0 border-t border-line bg-bg px-4 py-3 md:block">
              <div className="flex items-center gap-3">
                <FavButton active={favorites.dishes.includes(item.dish.id)} label={item.dish.name} onClick={() => toggleFavDish(item.dish.id)} className="fav-barre size-14 shrink-0" />
                <a
                  href={directionsUrl(item.vendor)} target="_blank" rel="noopener noreferrer"
                  onClick={() => track(item.vendor.id, "directions", item.dish.id)}
                  className="jeton flex h-14 min-w-0 flex-1 items-center justify-center gap-3 rounded-full bg-brand px-4 text-[15px] font-extrabold text-white active:scale-[0.98]"
                ><Navigation size={18} />Itinéraire</a>
                <a
                  href={`https://wa.me/226${item.vendor.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${item.vendor.name}, est-ce que "${item.dish.name}" est disponible ?`)}`}
                  target="_blank" rel="noopener noreferrer" aria-label="Contacter sur WhatsApp" onClick={() => track(item.vendor.id, "whatsapp", item.dish.id)}
                  className="jeton jeton-doux flex h-14 shrink-0 items-center justify-center gap-2 rounded-full border border-brand/45 bg-brand/10 px-3.5 text-[14px] font-extrabold text-ink active:scale-[0.98]"
                ><MessageCircle size={18} />WhatsApp</a>
              </div>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  );
}
