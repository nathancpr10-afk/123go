import { ArrowLeft, Download, LogOut, Settings, Store, UserRound, RotateCcw, ChevronRight, Smartphone, Wallet } from "lucide-react";
import { useStore } from "../../store/store";
import { navigate } from "../../lib/router";
import { Button, Logo, useToast } from "../../components/ui";
import { formatPhone } from "../../lib/format";
import { useInstall } from "../../lib/pwa";

export default function Account() {
  const { account, role, myVendor, signOut, resetDemo } = useStore();
  const install = useInstall();
  const toast = useToast();

  return (
    <div className="anim-rise mx-auto max-w-2xl px-4 pb-10 pt-6 md:pt-10">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => (history.length > 1 ? history.back() : navigate("/"))}
            aria-label="Retour"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink hover:border-piment"
          >
            <ArrowLeft size={19} />
          </button>
          <h1 className="font-display text-3xl font-extrabold md:text-4xl">Compte</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate("/aide")}
          aria-label="Paramètres et aide"
          className="flex size-10 items-center justify-center rounded-full border border-line bg-surface text-ink hover:border-piment"
        >
          <Settings size={19} />
        </button>
      </div>

      {!account ? (
        <div className="mt-6 rounded-[8px] border border-line bg-surface p-5">
          <UserRound className="text-piment" size={24} />
          <h2 className="font-display mt-2 text-xl font-bold">Rejoignez 123go.</h2>
          <p className="mt-1 text-sm text-muted">Connectez-vous pour noter les vendeurs et retrouver vos favoris.</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button onClick={() => navigate("/connexion")}>Se connecter</Button>
            <Button variant="outline" onClick={() => navigate("/inscription")}>Créer un compte</Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-[8px] border border-line bg-surface p-5">
          <p className="font-display text-2xl font-bold">{account.name}</p>
          <p className="text-muted tabular">{account.identifier.includes("@") ? account.identifier : formatPhone(account.identifier)}</p>
          <p className="mt-1 text-sm font-semibold text-orange-deep">{role === "vendor" ? "Compte vendeur" : "Compte client"}</p>
          {role === "vendor" && (
            <div className="mt-4 space-y-2">
              <button
                onClick={() => { sessionStorage.removeItem("123go:clientMode"); navigate(myVendor ? "/pro" : "/inscription/commerce"); }}
                className="flex w-full items-center gap-3 rounded-xl border border-piment/40 bg-piment p-3.5 text-left text-white"
              >
                <Store size={20} /><span className="flex-1 font-bold">Passer en espace vendeur</span><ChevronRight size={18} />
              </button>
              <button
                onClick={() => { sessionStorage.removeItem("123go:clientMode"); navigate("/pro/abonnement"); }}
                className="flex w-full items-center gap-3 rounded-xl border border-line bg-sand p-3.5 text-left text-ink hover:border-piment"
              >
                <Wallet size={20} className="text-orange" /><span className="flex-1 font-semibold">Abonnement vendeur (1 000 F / mois)</span><ChevronRight size={18} />
              </button>
            </div>
          )}
          <Button className="mt-3 h-11 !border-[#E5484D]/60 !text-[#E5484D] hover:bg-[#2A1214]" variant="outline" size="sm" onClick={() => { signOut(); sessionStorage.removeItem("123go:clientMode"); toast("Vous êtes déconnecté"); navigate("/"); }}><LogOut size={16} />Se déconnecter</Button>
        </div>
      )}

      {!account && (
        <button onClick={() => navigate("/inscription?role=vendor")} className="mt-3 flex w-full items-center gap-3 rounded-[8px] border border-piment/30 bg-closed-bg p-4 text-left">
          <Store className="text-orange-deep" size={22} />
          <span className="flex-1"><span className="block font-display text-lg font-bold">Vous vendez des plats ?</span><span className="text-sm text-ink/75">Créez votre boutique sur 123go.</span></span>
          <ChevronRight size={18} />
        </button>
      )}

      {install.canInstall && (
        <button onClick={install.prompt} className="mt-3 flex w-full items-center gap-3 rounded-[8px] border border-line bg-surface p-4 text-left hover:border-ink">
          <Smartphone size={22} className="text-orange-deep" />
          <span className="flex-1"><span className="block font-semibold">Installer 123go sur ce téléphone</span><span className="text-sm text-muted">Accès direct depuis l'écran d'accueil, plus rapide.</span></span>
          <Download size={18} />
        </button>
      )}

      <button onClick={() => navigate("/aide")} className="mt-3 flex w-full items-center gap-3 rounded-[8px] border border-line bg-surface p-4 text-left hover:border-ink">
        <span className="flex-1"><span className="block font-semibold">Aide et assistance</span><span className="text-sm text-muted">WhatsApp, e-mail, questions fréquentes et préférences d'e-mails.</span></span>
        <ChevronRight size={18} />
      </button>

      <section className="mt-10 border-t border-line pt-6 text-sm text-muted">
        <Logo size="sm" />
        <p className="mt-2">123go met en relation clients et vendeurs de cuisine locale au Burkina Faso. Click &amp; Collect : pas de livraison, pas de commande en ligne.</p>
        <p className="mt-2">Version de démonstration : vendeurs, plats et avis sont fictifs.</p>
        <button
          onClick={() => { if (confirm("Réinitialiser toutes les données de démonstration de cet appareil ?")) { resetDemo(); sessionStorage.clear(); toast("Données réinitialisées"); navigate("/"); } }}
          className="mt-4 inline-flex items-center gap-1.5 font-semibold text-ink underline underline-offset-2"
        ><RotateCcw size={14} />Réinitialiser les données de démo</button>
      </section>
    </div>
  );
}
