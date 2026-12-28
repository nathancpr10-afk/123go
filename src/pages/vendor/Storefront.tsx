import { useState } from "react";
import { openStatus } from "../../lib/hours";
import { Copy, ExternalLink, MessageCircle, Pencil, Power, UtensilsCrossed } from "lucide-react";
import clsx from "clsx";
import { useStore } from "../../store/store";
import { CommerceForm } from "../../components/CommerceForm";
import { VendorAvatar } from "../../components/shared";
import { Button, Tag, useToast } from "../../components/ui";
import { Link } from "../../lib/router";

const ACTION_BASE =
  "flex min-h-14 w-full items-center gap-3 rounded-[16px] border px-4 text-left transition-colors active:scale-[0.99]";
const ACTION_QUIET = `${ACTION_BASE} border-line bg-surface text-ink hover:border-piment/50`;

export default function Storefront() {
  const { myVendor, updateVendor } = useStore();
  const toast = useToast();
  const v = myVendor!;
  const [editing, setEditing] = useState(false);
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

  const toggleOpen = () => {
    if (status.open) {
      updateVendor({ forceClosed: true, forceOpen: false });
      toast("Boutique fermée manuellement");
    } else {
      updateVendor({ forceClosed: false, forceOpen: true });
      toast("Boutique ouverte manuellement (prioritaire sur l'horaire auto)");
    }
  };

  return (
    <div className="anim-rise space-y-7">
      <header className="flex items-center gap-4 rounded-[20px] border border-line bg-surface p-4">
        <VendorAvatar vendor={{ name: v.name, avatar: v.avatar, color: "#173D32" }} size={64} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display truncate text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{v.name}</h1>
            {v.verified && <Tag tone="orange">Vérifié</Tag>}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold">
            <span className={clsx("inline-block size-2 rounded-full", status.open ? "bg-gombo" : "bg-closed-ink")} aria-hidden />
            <span className={status.open ? "text-gombo" : "text-closed-ink"}>{status.open ? "Ouverte" : "Fermée"}</span>
            <span className="text-muted">· {status.label.split(" · ")[1] ?? (status.label.endsWith("manuellement") ? "manuellement" : status.label)}</span>
          </p>
        </div>
      </header>

      <section aria-labelledby="partage-titre" className="space-y-3">
        <h2 id="partage-titre" className="font-display text-[16px] font-bold text-ink">Partager</h2>
        <div className="grid grid-cols-3 gap-2.5">
          <Link
            to={`/vendeur/${v.id}`}
            className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-[16px] border border-line bg-surface p-2 text-center text-[12px] font-bold text-ink transition-colors hover:border-piment/50"
          >
            <ExternalLink size={18} className="text-piment" aria-hidden />
            Voir la page
          </Link>
          <button
            type="button"
            onClick={copyLink}
            className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-[16px] border border-line bg-surface p-2 text-center text-[12px] font-bold text-ink transition-colors hover:border-piment/50"
          >
            <Copy size={18} className="text-piment" aria-hidden />
            Copier le lien
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Découvrez ma boutique "${v.name}" sur 123go : ${link}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-[16px] border border-line bg-surface p-2 text-center text-[12px] font-bold text-ink transition-colors hover:border-piment/50"
          >
            <MessageCircle size={18} className="text-piment" aria-hidden />
            WhatsApp
          </a>
        </div>
      </section>

      <section aria-labelledby="gestion-titre" className="space-y-2.5">
        <h2 id="gestion-titre" className="font-display text-[16px] font-bold text-ink">Gérer</h2>

        <button
          type="button"
          onClick={toggleOpen}
          aria-pressed={status.open}
          className={ACTION_QUIET}
        >
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-[12px] ${status.open ? "bg-gombo-bg text-gombo" : "bg-closed-bg text-closed-ink"}`}>
            <Power size={18} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold">{status.open ? "Fermer la boutique" : "Ouvrir la boutique"}</span>
            <span className="block text-[12px] text-muted">{status.open ? "Actuellement ouverte" : "Actuellement fermée"}</span>
          </span>
        </button>

        <Link
          to="/pro/plats"
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-[16px] bg-piment px-4 text-[15px] font-extrabold text-white transition-opacity hover:opacity-95 active:scale-[0.99]"
        >
          <UtensilsCrossed size={18} aria-hidden />
          Gérer mes plats
        </Link>

        <Button
          variant="outline"
          className="h-14 w-full justify-center rounded-[16px]"
          onClick={() => setEditing((e) => !e)}
          aria-expanded={editing}
        >
          <Pencil size={16} aria-hidden />
          {editing ? "Masquer les informations" : "Modifier les informations"}
        </Button>
      </section>

      {editing && (
        <section aria-labelledby="infos-titre">
          <h2 id="infos-titre" className="font-display mb-3 text-[16px] font-bold text-ink">Informations du commerce</h2>
          <CommerceForm
            key={v.id}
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
        </section>
      )}
    </div>
  );
}
