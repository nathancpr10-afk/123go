import { type ReactNode } from "react";
import { Eye, HelpCircle, LayoutDashboard, LogOut, Store, UserRound, UtensilsCrossed, Wallet } from "../../components/icons";
import clsx from "clsx";
import { useStore } from "../../store/store";
import { Link, navigate, useRoute } from "../../lib/router";
import { Logo } from "../../components/ui";

/** Rail de gauche, ordinateur seulement : les trois destinations principales d'abord,
 *  puis les écrans secondaires (« Mes plats » reste accessible depuis la vitrine et le profil). */
const RAIL_MAIN = [
  { to: "/pro/vitrine", label: "Vitrine", icon: Store },
  { to: "/pro", label: "Statistiques", icon: LayoutDashboard },
  { to: "/pro/compte", label: "Profil", icon: UserRound },
];
const RAIL_SECONDARY = [
  { to: "/pro/plats", label: "Mes plats", icon: UtensilsCrossed },
  { to: "/pro/abonnement", label: "Abonnement", icon: Wallet },
  { to: "/pro/aide", label: "Aide", icon: HelpCircle },
];

/** Barre du bas, téléphone. « Mes plats » s'ouvre depuis la vitrine, pas de doublon ici. */
const DOCK = [
  { to: "/pro/vitrine", label: "Vitrine", icon: Store, also: ["/pro/plats"] },
  { to: "/pro", label: "Stats", icon: LayoutDashboard, also: [] },
  { to: "/pro/compte", label: "Profil", icon: UserRound, also: ["/pro/aide", "/pro/abonnement"] },
];

export function VendorShell({ children }: { children: ReactNode }) {
  const { path } = useRoute();
  const { myVendor, signOut } = useStore();
  if (!myVendor) return null;
  const goClient = () => { sessionStorage.setItem("123go:clientMode", "1"); navigate("/"); };

  return (
    <div className="min-h-dvh bg-bg md:flex">
      <aside className="hidden w-60 shrink-0 border-r border-line bg-surface p-4 md:sticky md:top-0 md:flex md:h-dvh md:flex-col">
        <Logo />
        <p className="mt-3 truncate text-[13px] font-semibold text-muted">{myVendor.name}</p>
        <nav className="mt-6 flex flex-col gap-1" aria-label="Navigation vendeur">
          {[...RAIL_MAIN, ...RAIL_SECONDARY].map((t, i) => {
            const active = path === t.to;
            return (
              <span key={t.to} className="contents">
                {i === RAIL_MAIN.length && <span className="my-2 border-t border-line" aria-hidden />}
                <Link
                  to={t.to}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "flex min-h-11 items-center gap-2.5 rounded-full px-3.5 text-[14px] font-semibold transition-colors",
                    active ? "bg-brand text-white" : "text-ink hover:bg-sand"
                  )}
                >
                  <t.icon size={18} />
                  {t.label}
                </Link>
              </span>
            );
          })}
        </nav>
        <button type="button" onClick={() => { signOut(); navigate("/"); }} className="mt-auto flex min-h-11 items-center gap-2.5 rounded-full px-3.5 text-[13px] font-semibold text-muted hover:bg-sand hover:text-ink">
          <LogOut size={16} /> Se déconnecter
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="glass-bar sticky top-0 z-30 flex items-center justify-between gap-2 px-4 py-2.5 md:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo size="sm" />
            <span className="h-4 w-px bg-line" aria-hidden />
            <p className="truncate text-[14px] font-bold leading-tight text-ink">{myVendor.name}</p>
          </div>
          <button type="button" onClick={goClient} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-sand px-4 text-[12px] font-bold text-ink">
            <Eye size={16} /> Vue client
          </button>
        </header>
        <div className="hidden justify-end gap-2 px-6 pt-3 md:flex">
          <button type="button" onClick={goClient} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-sand px-4 text-[13px] font-bold text-ink"><Eye size={16} /> Vue client</button>
          <Link to={`/vendeur/${myVendor.id}`} className="inline-flex h-11 items-center rounded-full px-4 text-[13px] font-bold text-brand-ink hover:bg-sand">Aperçu de ma vitrine</Link>
        </div>

        <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-4 md:px-6 md:pb-12">{children}</main>

        <nav aria-label="Navigation vendeur mobile" className="pointer-events-none fixed inset-x-0 bottom-0 z-30 pb-[calc(10px+env(safe-area-inset-bottom))] md:hidden">
          <div className="quai glass">
            {DOCK.map((t) => {
              const active = path === t.to || t.also.includes(path);
              return (
                <Link key={t.to} to={t.to} aria-current={active ? "page" : undefined}>
                  <t.icon size={22} />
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
