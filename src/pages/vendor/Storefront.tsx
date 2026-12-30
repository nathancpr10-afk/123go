import { useEffect, useState } from "react";
import { openStatus } from "../../lib/hours";
import { ArrowLeft, ChevronRight, Copy, Eye, MessageCircle, Pencil, UtensilsCrossed } from "../../components/icons";
import { useStore } from "../../store/store";
import { CommerceForm } from "../../components/CommerceForm";
import { VendorAvatar } from "../../components/shared";
import { Switch, Tag, useToast } from "../../components/ui";
import { Link } from "../../lib/router";
import { useBackClose } from "../../lib/ux";

export default function Storefront() {
  const { myVendor, updateVendor } = useStore();
  const toast = useToast();
  const v = myVendor!;
  const [editing, setEditing] = useState(false);
  useBackClose(editing, () => setEditing(false));
  useEffect(() => { window.scrollTo(0, 0); }, [editing]);
  const link = `${location.origin}${location.pathname}#/vendeur/${v.id}`;
  const status = openStatus(v);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast("Lien copié");
    } catch {
      toast("Impossible de copier le lien", "error");
    }
  };

  const scheduled = openStatus({ hours: v.hours, forceClosed: false, forceOpen: false }).open;
  const manual = v.forceClosed || v.forceOpen;

  // Si le choix du vendeur correspond à ses horaires, ils reprennent la main.
  const toggleOpen = (open: boolean) => {
    updateVendor({ forceClosed: !open && scheduled, forceOpen: open && !scheduled });
    toast(open ? "Boutique ouverte" : "Boutique fermée");
  };

  if (editing) {
    return (
      <div className="anim-rise space-y-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setEditing(false)} aria-label="Retour" className="goutte flex size-11 shrink-0 items-center justify-center bg-sand text-ink">
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-display text-2xl font-extrabold text-ink">Mon profil</h1>
        </div>

        {/* Liens à partager : tout en haut du profil. */}
        <section aria-label="Liens de ma boutique" className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={copyLink} className="flex min-h-14 items-center justify-center gap-2 rounded-full border border-brand/45 bg-brand/10 px-3 text-[14px] font-bold text-ink active:scale-95">
            <Copy size={20} className="text-brand-ink" aria-hidden />Copier le lien
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Découvrez ma boutique "${v.name}" sur 123go : ${link}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-14 items-center justify-center gap-2 rounded-full border border-brand/45 bg-brand/10 px-3 text-[14px] font-bold text-ink active:scale-95"
          >
            <MessageCircle size={20} className="text-brand-ink" aria-hidden />Envoyer sur WhatsApp
          </a>
        </section>

          <CommerceForm
            key={v.id}
            contactFirst
            initial={{
              name: v.name,
              category: v.category,
              description: v.description,
              quartier: v.quartier,
              landmark: v.landmark,
              phone: v.phone,
              hours: v.hours,
              avatar: v.avatar,
              lat: v.lat,
              lng: v.lng,
              preciseLocation: v.preciseLocation,
            }}
            submitLabel="Enregistrer"
            onSubmit={(input) => {
              const r = updateVendor(input);
              if (r.ok) setEditing(false);
              toast(r.ok ? "Boutique mise à jour" : r.error, r.ok ? "ok" : "error");
              return r;
            }}
          />
      </div>
    );
  }

  return (
    <div className="anim-rise space-y-4">
      {/* Geste quotidien, en premier : ouvrir ou fermer la boutique. */}
      <section className="flex min-h-20 items-center gap-3 rounded-[28px_28px_28px_8px] border border-line bg-surface px-5 py-3">
        <div className="min-w-0 flex-1">
          <p className={`font-display text-[20px] font-extrabold leading-tight ${status.open ? "text-gombo" : "text-closed-ink"}`}>
            {status.open ? "Boutique ouverte" : "Boutique fermée"}
          </p>
          <p className="text-[12px] text-muted">{manual ? "Réglée à la main" : status.label.split(" · ")[1] ?? status.label}</p>
        </div>
        <div className="origin-right scale-125">
          <Switch checked={status.open} onChange={toggleOpen} label="Boutique ouverte" />
        </div>
      </section>

      <header className="flex items-center gap-3 rounded-[20px] border border-line bg-surface p-4">
        <VendorAvatar vendor={{ name: v.name, avatar: v.avatar, color: "#173D32" }} size={60} />
        <div className="min-w-0 flex-1">
          <h1 className="font-display truncate text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{v.name}</h1>
          {v.verified && <Tag tone="orange" className="mt-1">Vérifié</Tag>}
        </div>
        <button type="button" onClick={() => setEditing(true)} aria-label="Modifier le profil" className="goutte flex size-12 shrink-0 items-center justify-center bg-brand/15 text-brand-ink active:scale-90">
          <Pencil size={21} aria-hidden />
        </button>
      </header>

      <Link
        to="/pro/plats"
        className="jeton flex min-h-16 w-full items-center justify-center gap-2 rounded-full bg-brand px-4 text-[17px] font-extrabold text-white active:scale-[0.99]"
      >
        <UtensilsCrossed size={18} aria-hidden />
        Mes plats
      </Link>

      {/* Consultation occasionnelle : discrète et à l'écart. */}
      <Link to={`/vendeur/${v.id}`} className="!mt-12 flex min-h-12 items-center gap-3 px-2 text-[14px] font-semibold text-muted hover:text-ink">
        <Eye size={20} aria-hidden />
        <span className="flex-1">Aperçu de ma vitrine</span>
        <ChevronRight size={18} aria-hidden />
      </Link>
    </div>
  );
}
