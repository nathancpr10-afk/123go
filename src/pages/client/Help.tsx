import { useState } from "react";
import { ArrowLeft, ChevronDown, Mail } from "../../components/icons";
import { useStore } from "../../store/store";
import { navigate } from "../../lib/router";
import { Switch } from "../../components/ui";
import { SUPPORT_EMAIL } from "../../lib/config";

const FAQ: { title: string; items: { q: string; a: string }[] }[] = [
  { title: "Pour les clients", items: [
    { q: "Comment récupérer un plat ?", a: "Tu repères le plat, tu touches « Itinéraire », et tu passes le chercher directement au maquis. Pas de livraison qui traîne, pas d'attente au téléphone : tu sais où tu vas, et tu sais à quelle heure tu manges." },
    { q: "Le support ne répond pas", a: "Vérifie d'abord les horaires de la boutique : elle est peut-être fermée à cette heure-ci. Si le souci reste, écris-nous via le lien e-mail en haut de cette page — on te répond." },
    { q: "L'itinéraire ne mène pas au bon endroit", a: "Certaines boutiques donnent seulement leur quartier, pas leur adresse exacte. Lis bien le repère indiqué dans « Infos pratiques » avant de partir — et en cas de doute, écris au vendeur via WhatsApp : il te guidera." },
    { q: "Le plat est épuisé ou le prix a changé", a: "Touche « Signaler un souci » sur la page du plat pour nous prévenir. Et avant de te déplacer, confirme toujours le prix avec le vendeur : pas de mauvaise surprise en arrivant." },
    { q: "Comment donner un avis ?", a: "Ton avis aide les autres à bien manger — et il pousse les vendeurs à mieux faire. Connecte-toi, ouvre la boutique, touche les étoiles, et raconte : c'était bon ? propre ? bien accueilli ?" },
  ] },
  { title: "Pour les vendeurs", items: [
    { q: "Comment ouvrir ma boutique ?", a: "En deux minutes chrono : crée ton compte vendeur, décris ta boutique, puis ajoute tes plats avec de belles photos. Les clients du quartier peuvent te trouver dès aujourd'hui." },
    { q: "Comment fermer quand je n'ai plus rien ?", a: "Dans « Boutique », coupe l'interrupteur tout en haut : ta boutique passe en fermée, net et sans explication à donner. Pour un seul plat, mets-le plutôt en « Épuisé » depuis « Mes plats »." },
    { q: "Comment modifier les informations de ma boutique ?", a: "Dans « Boutique », touche ta boutique pour changer le contact, le quartier, le repère ou les horaires, puis « Enregistrer ». Tes clients voient la mise à jour aussitôt." },
    { q: "Ma boutique n'apparaît pas aux clients", a: "Trois choses à vérifier : au moins un plat bien publié, une boutique bien remplie (quartier, numéro, horaires), et un abonnement en règle dans « Profil ». Si tout est bon, les clients te verront." },
    { q: "Comment faire de bonnes photos ?", a: "Une belle photo, c'est souvent un client de plus. Photographie ton plat en pleine lumière, l'assiette entière, sur un fond propre — et mets jusqu'à 5 photos : quand les clients voient, ils ont envie de goûter." },
    { q: "Combien coûte l'abonnement ?", a: "Pendant le lancement, c'est 0 F : tu ouvres ta boutique, tu vends, et tu ne paies rien. Quand ce sera payant, on te le dira clairement — jamais de prélèvement surprise." },
  ] },
  { title: "Compte et application", items: [
    { q: "J'ai oublié mon mot de passe", a: "Pas de panique : écris au support (lien en haut de cette page) avec le numéro ou l'e-mail utilisé à l'inscription. On t'aidera à retrouver l'accès à ton compte." },
    { q: "Mes données ont disparu", a: "Bonne nouvelle : tes comptes, tes plats et tes favoris vivent en ligne. Tu changes de téléphone ? Reconnecte-toi, et tout est là. Seuls les favoris « invité » restent sur l'appareil." },
    { q: "Comment mettre Où Manger sur mon écran d'accueil ?", a: "Dans le menu de ton navigateur, choisis « Ajouter à l'écran d'accueil » : Où Manger s'installera à portée de doigt sur ton écran, comme une vraie appli." },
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
        Une question ? Écris-nous, on te répond simplement.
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
