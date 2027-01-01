import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Clock, Flag, Map, MapPin, Megaphone, MessageCircle, Navigation, Share2, Store as StoreIcon } from "../../components/icons";
import { useStore } from "../../store/store";
import { useGeo } from "../../store/geo";
import { navigate, setQuery } from "../../lib/router";
import { DAY_ORDER, DAYS_LONG, fmtTime, openStatus } from "../../lib/hours";
import { directionsUrl, haversineKm, osmEmbedUrl } from "../../lib/geo";
import { dateFr, distanceLabel, num, relativeDay } from "../../lib/format";
import { isPublic, ratingOf, subscriptionStatus } from "../../lib/selectors";
import { categoryLabel } from "../../data/categories";
import { Button, EmptyState, SectionTitle, StarInput, Stars, Tag, TextArea, useToast } from "../../components/ui";
import { FavButton, Img, StatusDot, VendorAvatar } from "../../components/shared";
import { getSignatureDishId, sortDishesForVendor } from "../../lib/vendorPrefs";

export default function VendorPage({ id }: { id: string }) {
  const { db, track, toggleFavVendor, toggleFavDish, favorites, account, myVendor } = useStore();
  const { pos } = useGeo();
  const toast = useToast();
  const [showMap, setShowMap] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState<string | null>(null);
  const [prefsVersion, setPrefsVersion] = useState(0);
  const { addReview } = useStore();

  // La signature et l'ordre peuvent changer dans un autre onglet. Recharger
  // ces préférences évite d'afficher un ancien plat sous le titre « signature ».
  useEffect(() => {
    const refresh = () => setPrefsVersion((version) => version + 1);
    const onStorage = (event: StorageEvent) => {
      if (event.key === "ou-manger:signature" || event.key === "ou-manger:order") refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("ou-manger:vendor-prefs", refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("ou-manger:vendor-prefs", refresh);
    };
  }, []);

  const vendor = db.vendors.find((v) => v.id === id);
  const isOwner = !!vendor && myVendor?.id === vendor.id;
  const visible = !!vendor && (isPublic(vendor) || isOwner);

  const logged = useRef<string | null>(null);
  useEffect(() => {
    if (!vendor || logged.current === vendor.id) return;
    logged.current = vendor.id;
    track(vendor.id, "profile_visit");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vendor?.id]);

  const dishes = useMemo(() => sortDishesForVendor(id, db.dishes.filter((d) => d.vendorId === id && !d.archived)), [db.dishes, id, prefsVersion]);
  // Le premier plat visible est la signature par défaut, sauf retrait explicite.
  const sigId = getSignatureDishId(id, dishes[0]?.id);
  const signatureDish = dishes.find((d) => d.id === sigId);
  const otherDishes = dishes.filter((d) => d.id !== sigId);
  const reviews = useMemo(() => db.reviews.filter((r) => r.vendorId === id && !r.dishId).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), [db.reviews, id]);
  const rating = ratingOf(db.reviews, id);
  const opinions = reviews.filter((r) => r.comment);
  const mine = account ? reviews.find((r) => r.accountId === account.id) : undefined;
  const login = () => navigate(`/connexion?next=${encodeURIComponent(`/vendeur/${id}`)}`);
  const rate = (stars: number) => {
    if (!account) return login();
    const r = addReview({ vendorId: id, rating: stars, comment: "", quartier: "" });
    toast(r.ok ? "Merci pour votre note" : r.error, r.ok ? "ok" : "error");
  };
  const publish = () => {
    if (!account) return login();
    if (text.trim().length < 3) return setError("Écrivez quelques mots.");
    const r = addReview({ vendorId: id, rating: 0, comment: text, quartier: "" });
    if (!r.ok) return setError(r.error);
    setText("");
    toast("Avis publié");
  };

  if (!vendor || !visible) {
    return (
      <EmptyState
        icon={<StoreIcon size={26} />} title="Boutique introuvable"
        text="Ce vendeur n'existe pas ou sa boutique n'est pas visible pour le moment."
        action={<Button variant="dark" onClick={() => navigate("/")}>Retour aux plats</Button>}
      />
    );
  }

  const status = openStatus(vendor);
  const km = pos ? haversineKm(pos, vendor) : null;
  const cover = dishes.find((d) => d.photo)?.photo;
  const lastUpdate = [vendor.createdAt, ...dishes.map((d) => d.createdAt)].sort().at(-1)!;
  const favV = favorites.vendors.includes(vendor.id);
  const hiddenNotice = isOwner && subscriptionStatus(vendor.subscription).status === "expired";

  const share = async () => {
    const url = `${location.origin}${location.pathname}#/vendeur/${vendor.id}`;
    try {
      if (navigator.share) await navigator.share({ title: vendor.name, url });
      else { await navigator.clipboard.writeText(url); toast("Lien copié"); }
    } catch { /* annulé */ }
  };

  const submitReport = (reason: string) => {
    try {
      const prev = JSON.parse(localStorage.getItem("ou-manger:reports") ?? "[]");
      prev.unshift({ vendorId: vendor.id, reason, at: new Date().toISOString() });
      localStorage.setItem("ou-manger:reports", JSON.stringify(prev.slice(0, 50)));
    } catch { /* ignore */ }
    setReported(reason);
    setReportOpen(false);
  };

  const renderDish = (d: (typeof dishes)[number]) => (
    <li key={d.id} className="relative">
      <button type="button" onClick={() => setQuery("plat", d.id)} className="group block w-full text-left">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-sand">
          <Img src={d.photo} alt={d.name} className={`h-full w-full transition-transform duration-200 group-hover:scale-[1.02] ${d.available ? "" : "[&_img]:grayscale"}`} fallbackLabel="" />
          {d.id === sigId && <Tag tone="orange" className="absolute left-2 top-2">Signature</Tag>}
        </div>
        <h3 className="font-display mt-2.5 truncate text-[15px] font-bold leading-snug">{d.name}</h3>
        <p className="dish-price mt-0.5 flex items-center gap-2 text-[15px] font-bold text-price tabular">
          <span className="price-amount">{num(d.price)}</span>{" "}
          <span className="price-unit">FCFA</span>
          {!d.available && <Tag tone="brick">Épuisé</Tag>}
        </p>
      </button>
      <FavButton active={favorites.dishes.includes(d.id)} label={d.name} onClick={() => toggleFavDish(d.id)} className="absolute right-2 top-2" />
    </li>
  );

  return (
    <div className="anim-rise pb-10">
      {/* Couverture */}
      <div className="relative mx-auto max-w-5xl md:px-4 md:pt-4">
        <Img src={cover} alt="" className="h-56 w-full md:h-72 md:rounded-[8px]" fallbackLabel="" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 md:px-8 md:pt-7">
          <button onClick={() => (history.length > 1 ? history.back() : navigate("/"))} aria-label="Retour" className="goutte flex size-11 items-center justify-center glass-photo"><ArrowLeft size={19} /></button>
          <div className="flex gap-2">
            <button onClick={share} aria-label="Partager" className="goutte flex size-11 items-center justify-center glass-photo"><Share2 size={17} /></button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4">
        {hiddenNotice && <p className="mt-3 rounded-xl bg-closed-bg px-3.5 py-2.5 text-sm font-medium text-closed-ink">Votre abonnement est expiré : cette boutique n'est plus visible des clients.</p>}

        {/* Identité */}
        <header className="relative z-10 -mt-9 flex items-end gap-3.5 md:-mt-10">
          <VendorAvatar vendor={vendor} size={72} className="border-4 border-bg !rounded-[14px]" />
        </header>
        <div className="mt-3 md:flex md:items-start md:justify-between md:gap-8">
          <div>
            <p className="text-[13px] font-semibold text-brand-ink">{categoryLabel(vendor.category)}</p>
            <h1 className="vendor-name font-display mt-0.5 flex items-center gap-2 text-[2rem] font-extrabold leading-tight md:text-4xl">
              {vendor.name}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {rating.count > 0 ? (
                <a href="#notes" onClick={(e) => { e.preventDefault(); document.getElementById("notes")?.scrollIntoView({ behavior: "smooth" }); }} className="inline-flex min-h-11 items-center gap-1.5 font-semibold">
                  <Stars value={rating.avg} /> {rating.avg.toFixed(1).replace(".0", "").replace(".", ",")} <span className="font-normal text-muted">({rating.count} note{rating.count > 1 ? "s" : ""})</span>
                </a>
              ) : <Tag tone="orange">Nouveau sur Où Manger</Tag>}
              <span className="vendor-quartier inline-flex items-center gap-1"><MapPin size={14} />{vendor.quartier}{km !== null && ` · ${distanceLabel(km)}`}</span>
            </div>
            {vendor.landmark && (
              <span className="vendor-landmark mt-1 w-full"><MapPin size={15} aria-hidden />{vendor.landmark}</span>
            )}
            <div className="mt-1.5"><StatusDot vendor={vendor} /></div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 md:mt-1 md:w-80">
            <FavButton active={favV} label={vendor.name} onClick={() => toggleFavVendor(vendor.id)} className="fav-barre size-14 shrink-0" />
            <a
              href={directionsUrl(vendor)} target="_blank" rel="noopener noreferrer" onClick={() => track(vendor.id, "directions")}
              className="jeton jeton-doux cta-route flex h-14 flex-1 items-center justify-center gap-3 rounded-full border border-brand/45 bg-brand/10 px-5 text-[15px] font-extrabold text-ink active:scale-[0.98]"
            ><Navigation size={18} />Itinéraire</a>
            <a
              href={`https://wa.me/226${vendor.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${vendor.name}, je vous contacte depuis Où Manger.`)}`}
              target="_blank" rel="noopener noreferrer" aria-label="Contacter sur WhatsApp" onClick={() => track(vendor.id, "whatsapp")}
              className="jeton cta-wa flex h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-4 text-[15px] font-extrabold text-white active:scale-[0.98]"
            ><MessageCircle size={18} />WhatsApp</a>
          </div>
        </div>

        {vendor.announcement && (
          <p className="mt-4 flex items-start gap-2 rounded-[14px] border border-brand/30 bg-brand-soft px-3.5 py-2.5 text-[14px] font-medium text-ink">
            <Megaphone size={16} className="mt-0.5 shrink-0 text-brand-ink" aria-hidden />
            {vendor.announcement}
          </p>
        )}

        <div className="mt-8 grid gap-10 md:grid-cols-5 md:gap-12">
          <div className="min-w-0 md:col-span-3">
            {/* À propos */}
            <section>
              <SectionTitle>À propos</SectionTitle>
              <p className="text-[15.5px] leading-relaxed text-ink/90">{vendor.description || "Ce vendeur n'a pas encore ajouté de présentation."}</p>
            </section>

            {/* Menu : le signature est mis en avant, les autres plats restent cliquables. */}
            <section className="mt-10 vendor-public-menu">
              <SectionTitle>{signatureDish ? "Plat signature" : `Le menu (${dishes.length} plat${dishes.length > 1 ? "s" : ""})`}</SectionTitle>
              {dishes.length === 0 ? (
                <p className="rounded-xl bg-sand/60 p-4 text-sm text-muted">Le menu sera bientôt disponible.</p>
              ) : (
                <>
                  <div className={signatureDish ? "signature-dish" : "menu-all-dishes"}>
                    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                      {(signatureDish ? [signatureDish] : dishes).map(renderDish)}
                    </ul>
                  </div>
                  {signatureDish && otherDishes.length > 0 && (
                    <div className="other-dishes">
                      <SectionTitle>Autres plats</SectionTitle>
                      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                        {otherDishes.map(renderDish)}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Notes et avis */}
            <section id="notes" className="mt-10 scroll-mt-4">
              <SectionTitle>Avis des clients ({opinions.length})</SectionTitle>
              {!isOwner && (
                <div className="mb-4 rounded-[24px_24px_24px_8px] border border-line bg-surface p-4">
                  <p className="text-sm font-semibold">Votre note</p>
                  <StarInput value={mine?.rating ?? 0} onChange={rate} />
                  <label htmlFor="avis-texte" className="mt-2 block text-sm font-semibold">Racontez votre expérience</label>
                  <p className="mb-2 text-xs text-muted">Propreté du lieu, qualité, accueil. Texte seulement.</p>
                  <TextArea id="avis-texte" value={text} maxLength={500} onChange={(e) => { setText(e.target.value); setError(""); }} placeholder="Ex. L'endroit est propre et les assiettes sont bien lavées." />
                  {error && <p role="alert" className="mt-1.5 text-sm font-medium text-closed-ink">{error}</p>}
                  <Button full className="mt-3" onClick={publish}>Publier mon avis</Button>
                </div>
              )}
              {opinions.length === 0 ? (
                <p className="rounded-[16px] bg-sand/60 p-4 text-sm text-muted">Aucun avis pour le moment.</p>
              ) : (
                <ul className="space-y-2.5">
                  {opinions.map((r) => (
                    <li key={r.id} className="rounded-[24px_24px_24px_8px] border border-line bg-surface p-4">
                      <p className="flex items-center justify-between gap-2 text-[13px] font-bold">
                        <span>{r.author}{r.quartier && <span className="font-normal text-muted"> · {r.quartier}</span>}</span>
                        <span className="font-normal text-muted">{relativeDay(r.createdAt)}</span>
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-ink/90">{r.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Infos pratiques */}
          <aside className="md:col-span-2">
            <section className="rounded-[8px] border border-line bg-surface p-5">
              <h2 className="font-display text-xl font-bold">Infos pratiques</h2>

              <div className="mt-4 space-y-4 text-[15px]">
                <div className="flex gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-brand-ink" />
                  <div>
                    <p className="font-semibold">{vendor.quartier}, {vendor.city}</p>
                    {vendor.landmark && <p className="text-muted">{vendor.landmark}</p>}
                    {!vendor.preciseLocation && <p className="mt-1 text-xs text-muted">Position approximative du quartier ou du secteur. Le vendeur peut préciser son repère.</p>}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock size={18} className="mt-0.5 shrink-0 text-brand-ink" />
                  <div className="flex-1">
                    <p className={`font-semibold ${status.open ? "text-gombo" : "text-closed-ink"}`}>{status.open ? "Ouvert" : "Fermé"}</p>
                    <dl className="mt-2 space-y-0.5 text-sm">
                      {DAY_ORDER.map((d) => {
                        const on = vendor.hours.days.includes(d);
                        const today = new Date().getDay() === d;
                        return (
                          <div key={d} className={`flex justify-between ${today ? "font-bold" : ""} ${on ? "" : "text-muted"}`}>
                            <dt>{DAYS_LONG[d]}</dt>
                            <dd className="tabular">{on ? `${fmtTime(vendor.hours.open)} – ${fmtTime(vendor.hours.close)}` : "Fermé"}</dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                </div>
              </div>

              <div className="mt-5 overflow-hidden rounded-xl border border-line">
                {showMap ? (
                  <iframe title={`Carte — ${vendor.name}`} src={osmEmbedUrl(vendor)} loading="lazy" className="h-56 w-full" />
                ) : (
                  <button onClick={() => setShowMap(true)} className="flex h-28 w-full flex-col items-center justify-center gap-1 bg-sand/60 text-sm font-semibold transition-colors hover:bg-sand">
                    <Map size={20} />Afficher la carte
                    <span className="text-xs font-normal text-muted">Chargée à la demande pour économiser vos données</span>
                  </button>
                )}
              </div>
            </section>
            <p className="mt-3 px-1 text-xs text-muted">Click &amp; Collect : le vendeur ne livre pas. Récupérez votre plat sur place.</p>
            <p className="mt-1.5 px-1 text-xs text-muted">Dernière mise à jour : {dateFr(lastUpdate)}</p>
            <div className="mt-1 px-1">
              {reported ? (
                <p className="text-xs text-gombo">Signalement enregistré : « {reported} ». Merci.</p>
              ) : reportOpen ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  {["Boutique fermée", "Lieu introuvable", "Infos erronées"].map((r) => (
                    <button key={r} type="button" onClick={() => submitReport(r)} className="min-h-11 rounded-full border border-line bg-sand px-3 text-xs font-semibold text-ink/90 hover:border-brand">{r}</button>
                  ))}
                  <button type="button" onClick={() => setReportOpen(false)} className="min-h-11 px-2 text-xs text-muted hover:text-ink">Annuler</button>
                </div>
              ) : (
                <button type="button" onClick={() => setReportOpen(true)} className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"><Flag size={12} />Signaler un souci</button>
              )}
            </div>
          </aside>
        </div>
      </div>

    </div>
  );
}
