import { useEffect, useState, type ReactNode } from "react";
import { Check, ChevronDown, Heart, HelpCircle, House, LayoutDashboard, MapPin, Menu, Search, Store, UserRound, UtensilsCrossed, Wallet, X } from "./icons";
import clsx from "clsx";
import { useStore } from "../store/store";
import { Link, navigate, useRoute } from "../lib/router";
import { QUARTIERS } from "../lib/geo";
import { Logo, Sheet } from "./ui";
import { useBackClose } from "../lib/ux";

/** Navigation visée (audit) : Accueil · Recherche · Favoris · Profil. L'aide est secondaire, dans le tiroir et le profil. */
const TABS = [
  { to: "/", label: "Accueil", icon: House },
  { to: "/recherche", label: "Recherche", icon: Search },
  { to: "/favoris", label: "Favoris", icon: Heart },
  { to: "/compte", label: "Profil", icon: UserRound },
];
/** Barre du bas (téléphone) : pas d'onglet Recherche (demande de l'utilisateur) — la recherche s'ouvre par la loupe de l'accueil. */
const QUAI_TABS = [
  { to: "/", label: "Accueil", icon: House },
  { to: "/favoris", label: "Favoris", icon: Heart },
  { to: "/compte", label: "Profil", icon: UserRound },
];

export function ClientShell({ children }: { children: ReactNode }) {
  const { path } = useRoute();
  const { role, myVendor } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [quartier, setQuartier] = useState(() => {
    try { return localStorage.getItem("123go:quartier") ?? ""; } catch { return ""; }
  });

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawerOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  useEffect(() => { setDrawerOpen(false); setNavHidden(false); }, [path]);
  useBackClose(drawerOpen, () => setDrawerOpen(false));

  // La barre du bas se range quand on descend et revient dès qu'on remonte.
  const [navHidden, setNavHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 8;
      setNavHidden(y > last && y > 120 && !atEnd);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Le quartier choisi dans le panneau de filtres (téléphone) remonte jusqu'ici.
  useEffect(() => {
    const onQ = (e: Event) => { if (typeof (e as CustomEvent<string>).detail === "string") setQuartier((e as CustomEvent<string>).detail ?? ""); };
    window.addEventListener("123go:quartier", onQ);
    return () => window.removeEventListener("123go:quartier", onQ);
  }, []);

  const onQuartier = (val: string) => {
    setQuartier(val);
    setSheetOpen(false);
    try { localStorage.setItem("123go:quartier", val); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent("123go:quartier", { detail: val }));
  };
  // Accueil couvre aussi la fiche boutique ; /aide n'allume aucun onglet (le quai affiche alors tous les noms).
  const isActive = (to: string) => (to === "/" ? path === "/" || path.startsWith("/vendeur") : path === to);
  const backToVendor = () => { sessionStorage.removeItem("123go:clientMode"); navigate(myVendor ? "/pro" : "/inscription/commerce"); };

  return (
    <div className="min-h-dvh bg-bg">
      {/* Drawer latéral unifié */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="anim-fade absolute inset-0 bg-black/75" onClick={() => setDrawerOpen(false)} aria-hidden />
          <aside className="relative flex h-full w-68 max-w-[82vw] flex-col border-r border-line bg-raised p-4 text-ink shadow-2xl">
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Fermer le menu"
                className="flex size-11 items-center justify-center rounded-[10px] border border-line text-muted hover:bg-sand hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="mt-6 flex flex-col gap-1" aria-label="Navigation principale">
              {TABS.map((t) => {
                const active = isActive(t.to);
                return (
                  <Link
                    key={t.to}
                    to={t.to}
                    onClick={(e) => { e.preventDefault(); setDrawerOpen(false); navigate(t.to, { replace: true }); }}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-semibold transition-colors",
                      active ? "bg-brand text-white" : "text-ink/80 hover:bg-sand hover:text-ink"
                    )}
                  >
                    <t.icon size={18} />
                    {t.label}
                  </Link>
                );
              })}
              <div className="my-2 border-t border-line" />
              <Link
                to="/aide"
                onClick={(e) => { e.preventDefault(); setDrawerOpen(false); navigate("/aide", { replace: true }); }}
                aria-current={path === "/aide" ? "page" : undefined}
                className={clsx(
                  "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-semibold transition-colors",
                  path === "/aide" ? "bg-brand text-white" : "text-ink/80 hover:bg-sand hover:text-ink"
                )}
              >
                <HelpCircle size={18} />Aide et paramètres
              </Link>
              {role === "vendor" && (
                <>
                  <div className="my-2 border-t border-line" />
                  <Link to="/pro/vitrine" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-semibold text-ink/80 hover:bg-sand hover:text-ink"><Store size={18} />Vitrine</Link>
                  <Link to="/pro/plats" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-semibold text-ink/80 hover:bg-sand hover:text-ink"><UtensilsCrossed size={18} />Mes plats</Link>
                  <Link to="/pro" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-semibold text-ink/80 hover:bg-sand hover:text-ink"><LayoutDashboard size={18} />Statistiques</Link>
                  <Link to="/pro/abonnement" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-semibold text-ink/80 hover:bg-sand hover:text-ink"><Wallet size={18} />Abonnement</Link>
                </>
              )}
            </nav>
          </aside>
        </div>
      )}

      {/* Desktop : barre de navigation classique */}
      <header className="glass-bar sticky top-0 z-30 hidden border-b border-line md:block">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Ouvrir le menu"
              className="flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-ink hover:bg-sand"
            >
              <Menu size={18} />
            </button>
            <Link to="/" className="shrink-0"><Logo /></Link>
            <span className="h-4 w-px bg-line" aria-hidden />
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label={`Choisir un quartier (actuel : ${quartier || "Ouagadougou"})`}
              className="inline-flex min-w-0 items-center gap-1 rounded-[8px] px-1.5 py-1 text-[12px] font-semibold text-muted transition-colors hover:bg-sand/70 hover:text-ink"
            >
              <MapPin size={13} className="shrink-0 text-brand-ink" />
              <span className="max-w-[116px] truncate">{quartier || "Ouagadougou"}</span>
              <ChevronDown size={13} className="shrink-0" />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Grand écran : les quatre onglets visibles ; le tiroir garde l'aide et les liens vendeur. */}
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
              {TABS.map((t) => {
                const active = isActive(t.to);
                return (
                  <Link
                    key={t.to}
                    to={t.to}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "inline-flex h-11 items-center rounded-full px-3.5 text-[13px] font-bold transition-colors",
                      active ? "bg-brand text-white" : "text-ink/75 hover:bg-sand hover:text-ink"
                    )}
                  >
                    {t.label}
                  </Link>
                );
              })}
            </nav>
            {role === "vendor" && (
              <button
                type="button"
                onClick={backToVendor}
                className="shrink-0 rounded-[8px] border border-line bg-sand px-2.5 py-1.5 text-[12px] font-bold text-brand-ink hover:border-orange/40"
              >
                Espace vendeur
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="pb-24 md:pb-0">{children}</main>

      {/* Mobile : quai Accueil · Favoris · Profil (sans onglet Recherche, demande de l'utilisateur), et le raccourci Vendeur pour un compte vendeur. */}
      <nav
        aria-label="Navigation mobile"
        className={clsx("pointer-events-none fixed inset-x-0 bottom-0 z-30 pb-[calc(10px+env(safe-area-inset-bottom))] transition-transform duration-200 focus-within:translate-y-0 md:hidden", navHidden && "translate-y-full")}
      >
        <div className="quai glass">
          {QUAI_TABS.map((t) => {
            const active = isActive(t.to);
            const Icon = t.icon;
            return (
              <Link
                key={t.to}
                to={t.to}
                aria-current={active ? "page" : undefined}
                // Toucher l'onglet déjà ouvert remonte en haut de la liste.
                onClick={(e) => { if (path === t.to) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } }}
              >
                <Icon size={22} />
                <span>{t.label}</span>
              </Link>
            );
          })}
          {role === "vendor" && (
            <button type="button" onClick={backToVendor} className="quai-vendeur">
              <Store size={21} aria-hidden />
              <span>Vendeur</span>
            </button>
          )}
        </div>
      </nav>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Choisir un quartier">
        <div className="px-4 pb-5 pt-2">
          <p className="mb-3 text-[13px] text-muted">Sélectionnez votre quartier pour repérer plus vite les plats près de vous à Ouagadougou.</p>
          <ul className="max-h-[55vh] space-y-1 overflow-y-auto">
            {["", ...Object.keys(QUARTIERS)].map((q) => {
              const selected = quartier === q;
              const label = q || "Tout Ouagadougou";
              return (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => onQuartier(q)}
                    className={clsx(
                      "flex h-11 w-full items-center justify-between rounded-[10px] px-3 text-left text-[14px] font-semibold transition-colors",
                      selected ? "bg-brand-soft text-ink" : "text-ink hover:bg-sand/70"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <MapPin size={15} className={selected ? "text-brand-ink" : "text-muted"} />
                      {label}
                    </span>
                    {selected && <Check size={16} className="text-brand-ink" aria-label="Sélectionné" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </Sheet>
    </div>
  );
}
