import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Camera, Clock, Map, MapPin, MessageCircle, Navigation, Share2, Store as StoreIcon, X } from "lucide-react";
import { useStore } from "../../store/store";
import { useGeo } from "../../store/geo";
import { navigate, setQuery } from "../../lib/router";
import { DAY_ORDER, DAYS_LONG, fmtTime, openStatus } from "../../lib/hours";
import { directionsUrl, haversineKm, osmEmbedUrl } from "../../lib/geo";
import { distanceLabel, fcfa, relativeDay } from "../../lib/format";
import { isPublic, ratingOf, subscriptionStatus } from "../../lib/selectors";
import { categoryLabel } from "../../data/categories";
import { Button, EmptyState, Field, SectionTitle, Sheet, StarInput, Stars, Tag, TextArea, TextInput, useToast } from "../../components/ui";
import { FavButton, Img, StatusDot, VendorAvatar, Verified } from "../../components/shared";
import { fileToDataUrl } from "../../lib/image";
import { QUARTIERS } from "../../lib/geo";
import { getSignatureDishId, sortDishesForVendor } from "../../lib/vendorPrefs";

export default function VendorPage({ id }: { id: string }) {
  const { db, track, toggleFavVendor, toggleFavDish, favorites, account, myVendor } = useStore();
  const { pos } = useGeo();
  const toast = useToast();
  const [showMap, setShowMap] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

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

  const sigId = getSignatureDishId(id);
  const dishes = useMemo(() => sortDishesForVendor(id, db.dishes.filter((d) => d.vendorId === id)), [db.dishes, id]);
  const reviews = useMemo(() => db.reviews.filter((r) => r.vendorId === id).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), [db.reviews, id]);
  const rating = ratingOf(db.reviews, id);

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
  const favV = favorites.vendors.includes(vendor.id);
  const hiddenNotice = isOwner && subscriptionStatus(vendor.subscription).status === "expired";

  const share = async () => {
    const url = `${location.origin}${location.pathname}#/vendeur/${vendor.id}`;
    try {
      if (navigator.share) await navigator.share({ title: vendor.name, url });
      else { await navigator.clipboard.writeText(url); toast("Lien copié"); }
    } catch { /* annulé */ }
  };

  return (
    <div className="anim-rise pb-10">
      {/* Couverture */}
      <div className="relative mx-auto max-w-5xl md:px-4 md:pt-4">
        <Img src={cover} alt="" className="h-56 w-full md:h-72 md:rounded-[8px]" fallbackLabel="" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 md:px-8 md:pt-7">
          <button onClick={() => (history.length > 1 ? history.back() : navigate("/"))} aria-label="Retour" className="flex size-11 items-center justify-center rounded-full bg-cream/95"><ArrowLeft size={19} /></button>
          <div className="flex gap-2">
            <button onClick={share} aria-label="Partager" className="flex size-11 items-center justify-center rounded-full bg-cream/95"><Share2 size={17} /></button>
            <FavButton active={favV} label={vendor.name} onClick={() => toggleFavVendor(vendor.id)} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4">
        {hiddenNotice && <p className="mt-3 rounded-xl bg-brick/10 px-3.5 py-2.5 text-sm font-medium text-brick">Votre abonnement est expiré : cette boutique n'est plus visible des clients.</p>}

        {/* Identité */}
        <header className="relative z-10 -mt-9 flex items-end gap-3.5 md:-mt-10">
          <VendorAvatar vendor={vendor} size={72} className="border-4 border-bg !rounded-[14px]" />
        </header>
        <div className="mt-3 md:flex md:items-start md:justify-between md:gap-8">
          <div>
            <p className="text-[13px] font-semibold text-piment">{categoryLabel(vendor.category)}</p>
            <h1 className="font-display mt-0.5 flex items-center gap-2 text-[2rem] font-extrabold leading-tight md:text-4xl">
              {vendor.name}{vendor.verified && <Verified className="mt-1 size-6" />}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {rating.count > 0 ? (
                <a href="#avis" onClick={(e) => { e.preventDefault(); document.getElementById("avis")?.scrollIntoView({ behavior: "smooth" }); }} className="inline-flex min-h-11 items-center gap-1.5 font-semibold">
                  <Stars value={rating.avg} /> {rating.avg.toFixed(1).replace(".", ",")} <span className="font-normal text-muted">({rating.count} avis)</span>
                </a>
              ) : <Tag tone="orange">Nouveau sur 123go</Tag>}
              <span className="inline-flex items-center gap-1 text-muted"><MapPin size={14} />{vendor.quartier}{km !== null && ` · ${distanceLabel(km)}`}</span>
            </div>
            <div className="mt-1.5"><StatusDot vendor={vendor} /></div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 md:mt-1 md:w-80">
            <a
              href={directionsUrl(vendor)} target="_blank" rel="noopener noreferrer" onClick={() => track(vendor.id, "directions")}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[16px_16px_16px_4px] bg-[#E85D04] px-4 text-[15px] font-bold text-white transition-colors hover:bg-[#C94A02]"
            ><Navigation size={17} />Itinéraire</a>
            <a
              href={`https://wa.me/226${vendor.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${vendor.name}, je vous contacte depuis 123go.`)}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-ink/25 px-4 text-[15px] font-semibold transition-colors hover:bg-sand/60"
            ><MessageCircle size={17} />Contacter</a>
          </div>
        </div>

        <div className="mt-8 grid gap-10 md:grid-cols-5 md:gap-12">
          <div className="md:col-span-3">
            {/* À propos */}
            <section>
              <SectionTitle>À propos</SectionTitle>
              <p className="text-[15.5px] leading-relaxed text-ink/90">{vendor.description || "Ce vendeur n'a pas encore ajouté de présentation."}</p>
            </section>

            {/* Menu */}
            <section className="mt-10">
              <SectionTitle>{`Le menu (${dishes.length} plat${dishes.length > 1 ? "s" : ""})`}</SectionTitle>
              {dishes.length === 0 ? (
                <p className="rounded-xl bg-sand/60 p-4 text-sm text-muted">Le menu sera bientôt disponible.</p>
              ) : (
                /* Grille de cartes à photo dominante (photo d'abord, texte ensuite). */
                <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {dishes.map((d) => (
                    <li key={d.id} className="relative">
                      <button type="button" onClick={() => setQuery("plat", d.id)} className="group block w-full text-left">
                        <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-sand">
                          <Img src={d.photo} alt={d.name} className={`h-full w-full transition-transform duration-200 group-hover:scale-[1.02] ${d.available ? "" : "[&_img]:grayscale"}`} fallbackLabel="" />
                          {d.id === sigId && <Tag tone="orange" className="absolute left-2 top-2">Signature</Tag>}
                        </div>
                        <h3 className="font-display mt-2.5 truncate text-[15px] font-bold leading-snug">{d.name}</h3>
                        <p className="mt-0.5 flex items-center gap-2 text-[15px] font-bold text-piment tabular">
                          {fcfa(d.price)}
                          {!d.available && <Tag tone="brick">Épuisé</Tag>}
                        </p>
                      </button>
                      <FavButton active={favorites.dishes.includes(d.id)} label={d.name} onClick={() => toggleFavDish(d.id)} className="absolute right-2 top-2" />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Avis */}
            <section id="avis" className="mt-10 scroll-mt-4">
              {/* Une seule action « Noter » par écran : le bloc ci-dessous la porte (évite le choix double, loi de Hick). */}
              <SectionTitle>Notes ({reviews.length})</SectionTitle>
              {!isOwner && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-line bg-surface p-4">
                  <div>
                    <p className="text-sm font-semibold">Notez {vendor.name}</p>
                    <p className="text-xs text-muted">Partagez votre expérience sur 5 étoiles</p>
                  </div>
                  <StarInput value={0} onChange={() => (account ? setReviewOpen(true) : navigate(`/connexion?next=${encodeURIComponent(`/vendeur/${vendor.id}`)}`))} />
                </div>
              )}
              {reviews.length === 0 ? (
                <p className="rounded-xl bg-sand/60 p-4 text-sm text-muted">Aucun avis pour l'instant. Soyez le premier à partager votre expérience.</p>
              ) : (
                <ul className="space-y-5">
                  {reviews.map((r) => (
                    <li key={r.id} className="border-b border-line pb-5 last:border-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold">{r.author}{r.quartier && <span className="font-normal text-muted"> · {r.quartier}</span>}</p>
                        <span className="text-xs text-muted">{relativeDay(r.createdAt)}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2"><Stars value={r.rating} />{r.isDemo && <Tag className="!text-[11px]">Note démo</Tag>}</div>
                      {r.comment && <p className="mt-1.5 text-[14px] leading-relaxed text-ink/90">{r.comment}</p>}
                      {r.photo && <img src={r.photo} alt="Photo jointe à la note" loading="lazy" className="mt-2 h-28 w-40 rounded-xl object-cover" />}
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
                  <MapPin size={18} className="mt-0.5 shrink-0 text-orange-deep" />
                  <div>
                    <p className="font-semibold">{vendor.quartier}, {vendor.city}</p>
                    {vendor.landmark && <p className="text-muted">{vendor.landmark}</p>}
                    {!vendor.preciseLocation && <p className="mt-1 text-xs text-muted">Position approximative du quartier. Contactez le vendeur sur WhatsApp au besoin.</p>}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock size={18} className="mt-0.5 shrink-0 text-orange-deep" />
                  <div className="flex-1">
                    <p className={`font-semibold ${status.open ? "text-leaf" : "text-brick"}`}>{status.label}</p>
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
              <a
                href={directionsUrl(vendor)} target="_blank" rel="noopener noreferrer" onClick={() => track(vendor.id, "directions")}
                className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-sand px-4 text-[15px] font-semibold text-ink hover:border-piment"
              ><Navigation size={17} />Ouvrir dans Google Maps</a>
            </section>
            <p className="mt-3 px-1 text-xs text-muted">Click &amp; Collect : le vendeur ne livre pas. Récupérez votre plat sur place.</p>
          </aside>
        </div>
      </div>

      <ReviewSheet open={reviewOpen} onClose={() => setReviewOpen(false)} vendorId={vendor.id} vendorName={vendor.name} />
    </div>
  );
}

function ReviewSheet({ open, onClose, vendorId, vendorName }: { open: boolean; onClose: () => void; vendorId: string; vendorName: string }) {
  const { addReview } = useStore();
  const toast = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [quartier, setQuartier] = useState("");
  const [photo, setPhoto] = useState<string | undefined>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try { setPhoto(await fileToDataUrl(f, 640, 0.7)); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  const submit = () => {
    const r = addReview({ vendorId, rating, comment, quartier, photo });
    if (!r.ok) return setError(r.error);
    toast("Merci pour votre avis");
    setRating(0); setComment(""); setQuartier(""); setPhoto(undefined); setError("");
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={`Votre avis sur ${vendorName}`}>
      <div className="space-y-4 p-5">
        <Field label="Votre note"><StarInput value={rating} onChange={setRating} /></Field>
        <Field label="Votre commentaire" htmlFor="rv-c"><TextArea id="rv-c" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={400} placeholder="Qu'avez-vous mangé ? C'était comment ?" /></Field>
        <Field label="Votre quartier" hint="Optionnel — aide les autres clients à situer l'avis." htmlFor="rv-q">
          <TextInput id="rv-q" list="quartiers" value={quartier} onChange={(e) => setQuartier(e.target.value)} placeholder="Ex. Gounghin" />
          <datalist id="quartiers">{Object.keys(QUARTIERS).map((q) => <option key={q} value={q} />)}</datalist>
        </Field>
        <Field label="Photo (optionnel)">
          {photo ? (
            <div className="relative w-40">
              <img src={photo} alt="Aperçu" className="h-28 w-40 rounded-xl object-cover" />
              <button aria-label="Retirer la photo" onClick={() => setPhoto(undefined)} className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-ink text-cream"><X size={14} /></button>
            </div>
          ) : (
            <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/30 text-sm font-semibold hover:bg-sand/50">
              <Camera size={18} />{busy ? "Traitement…" : "Ajouter une photo"}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
          )}
        </Field>
        {error && <p role="alert" className="text-sm font-medium text-brick">{error}</p>}
        <Button full onClick={submit} disabled={busy}>Publier mon avis</Button>
      </div>
    </Sheet>
  );
}

