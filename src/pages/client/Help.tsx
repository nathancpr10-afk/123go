import { useState } from "react";
import { ArrowLeft, ChevronDown, Mail, MessageCircle } from "../../components/icons";
import { useStore } from "../../store/store";
import { navigate } from "../../lib/router";
import { Switch } from "../../components/ui";

const SUPPORT_PHONE = (import.meta.env.VITE_SUPPORT_PHONE as string | undefined)?.replace(/\D/g, "") ?? "";
const SUPPORT_EMAIL = (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined)?.trim() ?? "";

const FAQ: { q: string; a: string }[] = [
  {
    q: "Comment récupérer un plat sur 123go. ?",
    a: "Ouvre un plat, puis touche « Contacter » pour écrire au vendeur sur WhatsApp. Tu confirmes la disponibilité avec le vendeur et tu récupères ton plat sur place (Click & Collect, sans livraison).",
  },
  {
    q: "Comment devenir vendeur avec mon compte existant ?",
    a: "Un seul compte sert pour découvrir des plats et vendre. Depuis « Compte », choisis « Vous vendez des plats ? » pour créer ta boutique.",
  },
  {
    q: "Combien coûte l'abonnement vendeur ?",
    a: "Pendant le lancement, l'abonnement vendeur est gratuit jusqu'à nouvel ordre. Il n'y a aucun prélèvement automatique.",
  },
  {
    q: "Dois-je renouveler pendant le lancement ?",
    a: "Non, ta boutique reste visible sans rien payer. Plus tard, le renouvellement se fera depuis « Abonnement », par Mobile Money, avec une référence 123GO-XXXXX.",
  },
];

export default function Help() {
  const { account, role } = useStore();
  const [promoOptIn, setPromoOptIn] = useState(
    () => { try { return localStorage.getItem("123go:email:promo") === "1"; } catch { return false; } }
  );

  const togglePromo = (v: boolean) => {
    setPromoOptIn(v);
    try { localStorage.setItem("123go:email:promo", v ? "1" : "0"); } catch { /* stockage indisponible */ }
  };

  const context = account
    ? `Compte : ${account.name} (${account.id}, ${role})`
    : "Visiteur non connecté";
  const waHref = `https://wa.me/${SUPPORT_PHONE}?text=${encodeURIComponent(
    `Bonjour le support 123go., j'ai besoin d'aide.\n${context}`
  )}`;
  const mailHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    "Aide 123go."
  )}&body=${encodeURIComponent(`Bonjour l'équipe 123go.,\n\n${context}\n\nMa demande : `)}`;

  return (
    <div className="anim-rise mx-auto max-w-2xl px-4 pb-12 pt-5">
      <button
        onClick={() => (history.length > 1 ? history.back() : navigate("/"))}
        aria-label="Retour"
        className="goutte mb-3 flex size-11 items-center justify-center bg-sand text-ink"
      >
        <ArrowLeft size={20} />
      </button>

      <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">Aide et assistance</h1>
      <p className="mt-1 text-[14px] text-muted">
        Une question sur un compte, une boutique ou un abonnement ?
      </p>

      <section className="mt-5 grid gap-2 sm:grid-cols-2">
        {SUPPORT_PHONE ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-[24px_24px_24px_8px] bg-piment p-4 text-white transition-colors hover:bg-piment-deep"
          >
            <MessageCircle size={22} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[14px] font-bold">Contacter sur WhatsApp</p>
              <p className="truncate text-[12px] text-white/85">Message prérempli</p>
            </div>
          </a>
        ) : (
          <div className="flex items-center gap-3 rounded-[24px_24px_24px_8px] border border-line bg-surface p-4 text-muted">
            <MessageCircle size={22} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-ink">WhatsApp support</p>
              <p className="truncate text-[12px]">Non configuré</p>
            </div>
          </div>
        )}
        {SUPPORT_EMAIL ? (
          <a
            href={mailHref}
            className="flex items-center gap-3 rounded-[24px_24px_24px_8px] border-[1.5px] border-ink bg-surface p-4 text-ink transition-colors hover:bg-sand/60"
          >
            <Mail size={22} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[14px] font-bold">Contacter par e-mail</p>
              <p className="truncate text-[12px] text-muted">{SUPPORT_EMAIL}</p>
            </div>
          </a>
        ) : (
          <div className="flex items-center gap-3 rounded-[24px_24px_24px_8px] border border-line bg-surface p-4 text-muted">
            <Mail size={22} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-ink">E-mail support</p>
              <p className="truncate text-[12px]">Non configuré</p>
            </div>
          </div>
        )}
      </section>

      <section className="mt-7">
        <h2 className="font-display text-lg font-bold tracking-[-0.02em]">Questions fréquentes</h2>
        <div className="mt-2.5 divide-y divide-line overflow-hidden rounded-[24px_24px_24px_8px] border border-line bg-surface">
          {FAQ.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[14px] font-semibold text-ink hover:bg-bg/50">
                <span>{item.q}</span>
                <ChevronDown size={16} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-3.5 text-[13.5px] leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-7 rounded-[24px_24px_24px_8px] border border-line bg-surface p-4">
        <h2 className="font-display text-[16px] font-bold">Préférences d'e-mails</h2>
        <p className="mt-0.5 text-[12.5px] text-muted">
          Les e-mails essentiels (sécurité, compte, paiements, abonnements) restent toujours actifs.
        </p>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <div>
            <p className="text-[14px] font-semibold text-ink">Promotions et nouveautés</p>
            <p className="text-[12px] text-muted">Vos préférences sont enregistrées sur cet appareil.</p>
          </div>
          <Switch checked={promoOptIn} onChange={togglePromo} label="Promotions et nouveautés" />
        </div>
      </section>
    </div>
  );
}
