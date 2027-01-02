import type { ReactNode } from "react";
import { Download, LogOut, Store, UserRound, RotateCcw, ChevronRight, Smartphone, Wallet, LifeBuoy, UtensilsCrossed } from "../../components/icons";
import { useStore } from "../../store/store";
import { navigate, useRoute } from "../../lib/router";
import { Button, Logo, useToast } from "../../components/ui";
import { formatPhone } from "../../lib/format";
import { useInstall } from "../../lib/pwa";
import { Appearance } from "../../components/Appearance";

function Row({ icon, title, text, onClick, trailing }: { icon: ReactNode; title: string; text: string; onClick: () => void; trailing?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 w-full items-center gap-3.5 rounded-[28px_28px_28px_8px] bg-surface p-4 text-left transition-colors hover:bg-sand active:scale-[0.99]"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[50%_50%_50%_18%] bg-brand/15 text-brand-ink">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[15px] font-bold text-ink">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-muted">{text}</span>
      </span>
      {trailing ?? <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />}
    </button>
  );
}

export default function Account() {
  const { account, role, myVendor, signOut, resetDemo } = useStore();
  const install = useInstall();
  const toast = useToast();
  // Ouvert depuis l'espace vendeur, le compte y reste (/pro/compte).
  const inVendor = useRoute().path.startsWith("/pro");

  return (
    <div className="anim-rise mx-auto max-w-2xl px-4 pb-10 pt-6 md:pt-10">
      <header>
        <h1 className="verre-texte font-display text-3xl font-extrabold text-ink md:text-4xl">Profil</h1>
      </header>

      {!account ? (
        <section className="mt-6 overflow-hidden rounded-[20px] border border-line bg-surface p-5">
          <span className="flex size-12 items-center justify-center rounded-[14px] bg-brand/15 text-brand-ink">
            <UserRound size={24} aria-hidden />
          </span>
          <h2 className="font-display mt-4 text-[22px] font-bold leading-tight text-ink">Ton prochain bon plat t'attend.</h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-muted">Connecte-toi pour retrouver tes favoris, noter tes adresses préférées et ne plus jamais arriver devant une porte fermée.</p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Button className="h-12 w-full" onClick={() => navigate("/connexion")}>Se connecter</Button>
            <Button className="h-12 w-full" variant="outline" onClick={() => navigate("/inscription")}>Créer un compte</Button>
          </div>
        </section>
      ) : (
        <section className="mt-6 rounded-[20px] border border-line bg-surface p-5">
          <div className="flex items-center gap-3.5">
            <span className="font-display flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-extrabold text-white" aria-hidden>
              {account.name.trim().charAt(0).toUpperCase() || "?"}
            </span>
            <div className="min-w-0">
              <p className="font-display truncate text-[20px] font-bold leading-tight text-ink">{account.name}</p>
              <p className="tabular truncate text-[13px] text-muted">{account.id === "acc_demo" ? "Identifiants enregistrés" : account.identifier.includes("@") ? account.identifier : formatPhone(account.identifier)}</p>
            </div>
          </div>
          <span className="mt-3 inline-flex items-center rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-[12px] font-bold text-brand-ink">
            {role === "vendor" ? "Compte vendeur" : "Compte client"}
          </span>

          {role === "vendor" && (
            <div className="mt-4 space-y-2.5">
              {!inVendor && <button
                type="button"
                onClick={() => { sessionStorage.removeItem("ou-manger:clientMode"); navigate(myVendor ? "/pro" : "/inscription/commerce"); }}
                className="hidden min-h-14 w-full items-center gap-3 rounded-full bg-brand p-3.5 text-left md:flex text-white transition-opacity hover:opacity-95 active:scale-[0.99]"
              >
                <Store size={20} aria-hidden /><span className="flex-1 font-bold">Passer en espace vendeur</span><ChevronRight size={18} aria-hidden />
              </button>}
            </div>
          )}

          <Button
            className="mt-4 h-12 w-full !border-danger/60 !text-danger hover:bg-closed-bg"
            variant="outline"
            onClick={() => { signOut(); sessionStorage.removeItem("ou-manger:clientMode"); toast("Vous êtes déconnecté"); navigate("/"); }}
          >
            <LogOut size={16} aria-hidden />Se déconnecter
          </Button>
        </section>
      )}

      <div className="mt-3 space-y-2.5">
        {!account && (
          <Row
            icon={<Store size={20} aria-hidden />}
            title="Tu cuisines pour les autres ?"
            text="Crée ta boutique gratuite : les clients du quartier te trouvent en quelques secondes."
            onClick={() => navigate("/inscription?role=vendor")}
          />
        )}

        {install.canInstall && (
          <Row
            icon={<Smartphone size={20} aria-hidden />}
            title="Installer Où Manger sur ce téléphone"
            text="Accès direct depuis l'écran d'accueil, plus rapide."
            onClick={install.prompt}
            trailing={<Download size={18} className="shrink-0 text-muted" aria-hidden />}
          />
        )}

        {role === "vendor" && (
          <>
            {/* Vendeur : acces direct depuis le profil, espace client comme espace vendeur. */}
            <Row
              icon={<UtensilsCrossed size={20} aria-hidden />}
              title="Mes plats"
              text="Disponibilité et modification de vos plats."
              onClick={() => { sessionStorage.removeItem("ou-manger:clientMode"); navigate("/pro/plats"); }}
            />
            <Row
              icon={<Wallet size={20} aria-hidden />}
              title="Abonnement"
              text="Gratuit pendant le lancement."
              onClick={() => { sessionStorage.removeItem("ou-manger:clientMode"); navigate("/pro/abonnement"); }}
            />
          </>
        )}

        <Row
          icon={<LifeBuoy size={20} aria-hidden />}
          title="Aide et assistance"
          text="Une question ? On te répond simplement, sans jargon."
          onClick={() => navigate(inVendor ? "/pro/aide" : "/aide")}
        />
      </div>

      <Appearance />

      <footer className="mt-10 border-t border-line pt-6 text-[13px] text-muted">
        <Logo size="sm" />
        <p className="mt-3 leading-relaxed">Ici, c'est simple : tu trouves un plat qui te plaît, tu regardes où il est, et tu passes le chercher. Pas de livraison, pas de commande en ligne — juste de la bonne cuisine locale, près de chez toi.</p>
        <button
          type="button"
          onClick={() => { if (confirm("Effacer les favoris enregistrés sur cet appareil et te déconnecter ?")) { resetDemo(); sessionStorage.clear(); toast("Favoris effacés sur cet appareil"); navigate("/"); } }}
          className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline underline-offset-4"
        ><RotateCcw size={14} aria-hidden />Effacer les favoris enregistrés sur cet appareil</button>
      </footer>
    </div>
  );
}
