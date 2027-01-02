import { useState } from "react";
import { ArrowLeft, ChevronDown, Mail } from "../../components/icons";
import { useStore } from "../../store/store";
import { navigate } from "../../lib/router";
import { Switch } from "../../components/ui";
import { SUPPORT_EMAIL } from "../../lib/config";

const FAQ: { title: string; items: { q: string; a: string }[] }[] = [
  { title: "Pour les clients", items: [
    { q: "Comment récupérer un plat ?", a: "Ouvrez le plat, touchez « Itinéraire » et allez le chercher sur place. Pour une question, contactez le support par e-mail. Où Manger ne livre pas et ne prend pas de paiement." },
    { q: "Le support ne répond pas", a: "Vérifiez les horaires de la boutique et réessayez plus tard. Pour une assistance, utilisez le lien e-mail en haut de cette page." },
    { q: "L'itinéraire ne mène pas au bon endroit", a: "Certaines boutiques n'ont qu'une position approximative du quartier. Lisez le repère ou le secteur indiqué dans « Infos pratiques » et contactez le support par e-mail." },
    { q: "Le plat est épuisé ou le prix a changé", a: "Sur la page du plat, touchez « Signaler un souci » et choisissez la raison. Confirmez toujours le prix avec le vendeur avant de vous déplacer." },
    { q: "Comment donner un avis ?", a: "Connectez-vous, ouvrez la boutique et descendez jusqu'à « Avis des clients ». Touchez les étoiles pour noter, puis racontez votre expérience : propreté, qualité, accueil." },
  ] },
  { title: "Pour les vendeurs", items: [
    { q: "Comment ouvrir ma boutique ?", a: "Dans « Compte », créez votre boutique avec le même compte. Ajoutez ensuite vos plats depuis « Boutique », puis « Mes plats »." },
    { q: "Comment fermer quand je n'ai plus rien ?", a: "Dans « Boutique », coupez l'interrupteur tout en haut. Pour un seul plat, allez dans « Mes plats » et mettez-le sur « Épuisé »." },
    { q: "Comment modifier les informations de ma boutique ?", a: "Dans « Boutique », touchez votre profil pour modifier le contact, le quartier, le repère ou le secteur, puis « Enregistrer »." },
    { q: "Ma boutique n'apparaît pas aux clients", a: "Vérifiez que vous avez au moins un plat, que la boutique est complète (quartier, numéro, horaires) et regardez l'état de votre abonnement dans « Compte »." },
    { q: "Comment faire de bonnes photos ?", a: "Photographiez à la lumière du jour, l'assiette entière, sur un fond propre. Vous pouvez mettre jusqu'à 5 photos par plat." },
    { q: "Combien coûte l'abonnement ?", a: "Il est gratuit pendant le lancement, jusqu'à nouvel ordre. Rien n'est prélevé automatiquement." },
  ] },
  { title: "Compte et application", items: [
    { q: "J'ai oublié mon mot de passe", a: "La récupération automatique n'existe pas encore. Contactez le support par e-mail en indiquant le numéro utilisé à l'inscription." },
    { q: "Mes données ont disparu", a: "Les comptes et les plats sont enregistrés sur votre téléphone. Effacer les données du navigateur les supprime." },
    { q: "Comment mettre Où Manger sur mon écran d'accueil ?", a: "Dans le menu du navigateur, choisissez « Ajouter à l'écran d'accueil »." },
  ] },
];

export default function Help() {
  const { account, role } = useStore();
  const [promoOptIn, setPromoOptIn] = useState(
    () => { try { return localStorage.getItem("ou-manger:email:promo") === "1"; } catch { return false; } }
  );

  const togglePromo = (v: boolean) => {
    setPromoOptIn(v);
    try { localStorage.setItem("ou-manger:email:promo", v ? "1" : "0"); } catch { /* stockage indisponible */ }
  };

  const context = account
    ? `Compte : ${account.name} (${account.id}, ${role})`
    : "Visiteur non connecté";
  const mailHref = SUPPORT_EMAIL
    ? `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Aide Où Manger.")}&body=${encodeURIComponent(`Bonjour l'équipe Où Manger,\n\n${context}\n\nMa demande : `)}`
    : "";

  return (
    <div className="anim-rise mx-auto max-w-2xl px-4 pb-12 pt-5">
      <button
        onClick={() => (history.length > 1 ? history.back() : navigate("/"))}
        aria-label="Retour"
        className="goutte mb-3 flex size-11 items-center justify-center bg-sand text-ink"
      >
        <ArrowLeft size={20} />
      </button>

      <h1 className="verre-texte font-display text-2xl font-bold tracking-[-0.02em]">Aide et assistance</h1>
      <p className="mt-1 text-[14px] text-muted">
        Une question sur un compte, une boutique ou un abonnement ?
      </p>

      <section className="mt-5 grid gap-2 sm:grid-cols-2">
        {SUPPORT_EMAIL ? (
          <a
            href={mailHref}
            className="flex items-center gap-3 rounded-[24px_24px_24px_8px] border-[1.5px] border-ink bg-surface p-4 text-ink transition-colors hover:bg-sand/60"
          >
            <Mail size={22} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[14px] font-bold">Contacter le support</p>
              <p className="truncate text-[12px] text-muted">Équipe support · {SUPPORT_EMAIL}</p>
            </div>
          </a>
        ) : null}
      </section>

      {FAQ.map((group) => (
        <section key={group.title} className="mt-7">
          <h2 className="font-display text-lg font-bold tracking-[-0.02em]">{group.title}</h2>
          <div className="mt-2.5 divide-y divide-line overflow-hidden rounded-[24px_24px_24px_8px] border border-line bg-surface">
            {group.items.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[14px] font-semibold text-ink hover:bg-bg/50">
                  <span>{item.q}</span>
                  <ChevronDown size={16} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-4 pb-3.5 text-[14px] leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}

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
