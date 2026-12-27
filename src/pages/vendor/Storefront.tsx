import { useState } from "react";
import { openStatus } from "../../lib/hours";
import { Copy, ExternalLink, MessageCircle, Pencil, UtensilsCrossed } from "lucide-react";
import { useStore } from "../../store/store";
import { CommerceForm } from "../../components/CommerceForm";
import { Button, Tag, useToast } from "../../components/ui";
import { Link } from "../../lib/router";

export default function Storefront() {
  const { myVendor, updateVendor } = useStore();
  const toast = useToast();
  const v = myVendor!;
  const [editing, setEditing] = useState(false);
  const link = `${location.origin}${location.pathname}#/vendeur/${v.id}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast("Lien copié");
    } catch {
      toast("Impossible de copier le lien", "error");
    }
  };

  return (
    <div className="anim-rise space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">Ma boutique</h1>
          <p className="text-[13px] text-muted">Informations visibles par les clients.</p>
        </div>
        {v.verified && <Tag tone="orange">Vérifié</Tag>}
      </div>

      <section className="flex flex-wrap items-center gap-2 rounded-[8px] border border-line bg-surface p-3.5">
        <Link
          to={`/vendeur/${v.id}`}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[8px] border-[1.5px] border-ink bg-surface px-3 text-[13px] font-semibold text-ink transition-colors hover:bg-sand/60"
        >
          <ExternalLink size={16} />
          Voir ma boutique
        </Link>
        {/* Règles 91-92 : un seul bouton plein par écran ; les autres en contour. */}
        <Button variant="outline" size="md" onClick={copyLink}>
          <Copy size={16} />
          Copier le lien
        </Button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`Découvrez ma boutique "${v.name}" sur 123go : ${link}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-[#332B25] bg-[#1B1613] px-3 text-[13px] font-bold text-[#F7F2EA] transition-colors hover:border-[#A39A90]"
        >
          <MessageCircle size={16} />
          WhatsApp
        </a>
      </section>

      <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => {
            const currentlyOpen = openStatus(v).open;
            if (currentlyOpen) {
              updateVendor({ forceClosed: true, forceOpen: false });
              toast("Boutique fermée manuellement");
            } else {
              updateVendor({ forceClosed: false, forceOpen: true });
              toast("Boutique ouverte manuellement (prioritaire sur l'horaire auto)");
            }
          }}
          className="flex h-12 items-center justify-center rounded-[12px] border border-[#332B25] bg-[#1B1613] px-3.5 text-[13px] font-bold text-[#F7F2EA] transition-colors hover:border-[#A39A90]"
        >
          {openStatus(v).open ? "Fermer la boutique" : "Ouvrir la boutique"}
        </button>
        <Link
          to="/pro/plats"
          className="flex h-12 items-center justify-center gap-2 rounded-[16px_16px_16px_4px] bg-[#E85D04] px-3.5 text-[13px] font-extrabold text-white transition-colors hover:bg-[#C94A02]"
        >
          <UtensilsCrossed size={16} />
          Gérer mes plats
        </Link>
        <button
          type="button"
          onClick={() => setEditing((e) => !e)}
          className="flex h-12 items-center justify-center gap-2 rounded-[12px] border border-[#332B25] bg-[#1B1613] px-3.5 text-[13px] font-bold text-[#F7F2EA] transition-colors hover:border-[#A39A90]"
        >
          <Pencil size={15} />
          {editing ? "Masquer les infos" : "Modifier les infos"}
        </button>
      </section>

      {editing && (
        <section>
          <h2 className="font-display mb-3 text-lg font-bold tracking-[-0.02em]">Informations du commerce</h2>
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
