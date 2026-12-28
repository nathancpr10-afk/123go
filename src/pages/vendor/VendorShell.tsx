import { useEffect, useState, type ReactNode } from "react";
import { Eye, HelpCircle, LayoutDashboard, LogOut, Menu, Store, UtensilsCrossed, Wallet, X } from "lucide-react";
import clsx from "clsx";
import { useStore } from "../../store/store";
import { Link, navigate, useRoute } from "../../lib/router";
import { Logo } from "../../components/ui";
import { subscriptionStatus } from "../../lib/selectors";

const TABS = [
  { to: "/pro", label: "Accueil", icon: LayoutDashboard },
  { to: "/pro/plats", label: "Plats", icon: UtensilsCrossed },
  { to: "/pro/vitrine", label: "Boutique", icon: Store },
  { to: "/pro/abonnement", label: "Abonnement", icon: Wallet },
];

export function VendorShell({ children }: { children: ReactNode }) {
  const { path } = useRoute();
  const { myVendor, signOut } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawerOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  useEffect(() => { setDrawerOpen(false); }, [path]);

  if (!myVendor) return null;
  const sub = subscriptionStatus(myVendor.subscription).status;
  const goClient = () => { sessionStorage.setItem("123go:clientMode", "1"); setDrawerOpen(false); navigate("/"); };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-charbon p-4 text-white">
      <div className="flex items-center justify-between">
        <span className="font-logo text-xl tracking-[-0.03em] text-white">123go<span className="text-sahel">.</span></span>
        <button onClick={() => setDrawerOpen(false)} aria-label="Fermer le menu" className="flex size-8 items-center justify-center rounded-[6px] text-white/75 hover:bg-white/10 hover:text-white md:hidden">
          <X size={18} />
        </button>
      </div>
      <span className="mt-1 inline-flex w-fit rounded-[4px] bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/85">
        Espace vendeur
      </span>
      <p className="mt-3 truncate text-[13px] font-semibold text-white/90">{myVendor.name}</p>

      <nav className="mt-6 flex flex-col gap-1" aria-label="Navigation principale">
        <Link to="/" className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] font-semibold text-white/75 hover:bg-white/10 hover:text-white">Découvrir</Link>
        <Link to="/favoris" className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] font-semibold text-white/75 hover:bg-white/10 hover:text-white">Favoris & historique</Link>
        <Link to="/compte" className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] font-semibold text-white/75 hover:bg-white/10 hover:text-white">Compte</Link>
        <div className="my-2 border-t border-white/10" />
        {TABS.map((t) => {
          const active = path === t.to;
          return (
            <Link
              key={t.to}
              to={t.to}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex items-center gap-2.5 rounded-[6px] px-3 py-2.5 text-[14px] font-semibold transition-colors",
                active ? "bg-forest text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
              )}
            >
              <t.icon size={17} />
              {t.label}
              {t.to === "/pro/abonnement" && sub !== "active" && (
                <span className="ml-auto size-2 rounded-full bg-sahel" aria-label="Action requise" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-1 border-t border-white/10 pt-3 text-[13px]">
        <Link to="/aide" className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-white/75 hover:bg-white/10 hover:text-white">
          <HelpCircle size={16} /> Paramètres & aide
        </Link>
        <button onClick={() => { signOut(); navigate("/"); }} className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-white/75 hover:bg-white/10 hover:text-white">
          <LogOut size={16} /> Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-bg md:flex">
      {/* Rail desktop */}
      <aside className="hidden w-60 shrink-0 border-r border-line md:sticky md:top-0 md:block md:h-dvh">
        <SidebarContent />
      </aside>

      {/* Drawer mobile rétractable */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu vendeur">
          <div className="anim-fade absolute inset-0 bg-black/80" onClick={() => setDrawerOpen(false)} aria-hidden />
          <aside className="relative h-full w-64 max-w-[82vw] shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="glass-bar sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-line px-4 py-2.5 md:static md:bg-surface md:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Ouvrir le menu"
              className="hidden size-9 shrink-0 items-center justify-center rounded-[6px] border border-line bg-surface text-ink hover:bg-sand md:hidden"
            >
              <Menu size={18} />
            </button>
            <Logo size="sm" className="md:hidden" />
            <span className="h-4 w-px bg-line md:hidden" aria-hidden />
            <div className="min-w-0">
              <p className="truncate text-[14px] font-bold leading-tight text-ink">{myVendor.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goClient}
              className="inline-flex h-11 items-center gap-1.5 rounded-[8px] border border-line bg-sand px-2.5 text-[12px] font-bold text-ink hover:border-ink/30"
            >
              <Eye size={14} /> Vue client
            </button>
            <Link to={`/vendeur/${myVendor.id}`} className="hidden h-11 items-center rounded-[8px] border border-line px-3 text-[12px] font-bold text-ink hover:bg-sand/60 md:flex">
              Ma boutique
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-2xl px-4 pb-24 pt-4 md:px-6 md:pb-12">{children}</main>

        {/* Mobile : barre de navigation basse vendeur (3 onglets : Boutique, Stats, Compte) */}
        <nav
          aria-label="Navigation vendeur mobile"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[#0C0907]/95 pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <div className="mx-auto grid h-16 max-w-md grid-cols-3">
            {[
              { to: "/pro/vitrine", label: "Boutique", icon: Store },
              { to: "/pro", label: "Stats", icon: LayoutDashboard },
              { to: "/compte", label: "Compte", icon: Wallet },
            ].map((t) => {
              const active = path === t.to || (t.to === "/pro/vitrine" && path === "/pro/plats");
              const Icon = t.icon;
              return (
                <Link
                  key={t.to}
                  to={t.to}
                  className={clsx(
                    "flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                    active ? "text-piment" : "text-muted hover:text-ink"
                  )}
                >
                  <Icon size={20} strokeWidth={active ? 2.4 : 2} />
                  <span>{t.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
