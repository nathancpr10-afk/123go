import { useMemo, useState } from "react";
import { ArrowLeft, LocateFixed, Search, SearchX, SlidersHorizontal, Tag as TagIcon, X, Clock, Loader2, Check } from "lucide-react";
import { useCatalog } from "../../lib/catalog";
import { useGeo } from "../../store/geo";
import { useStore } from "../../store/store";
import { norm, num } from "../../lib/format";
import { CATEGORIES, categoryLabel } from "../../data/categories";
import type { CategoryId } from "../../lib/types";
import { Button, EmptyState, Sheet, useToast } from "../../components/ui";
import { OUAGA_CENTER, haversineKm } from "../../lib/geo";
import { navigate } from "../../lib/router";
import { Heart } from "lucide-react";
import clsx from "clsx";

type FilterId = "near" | "open" | "cheap";

function editDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  const dp = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[n];
}

function fuzzyIncludes(haystack: string, query: string): boolean {
  if (haystack.includes(query)) return true;
  if (query.length < 4) return false;
  return haystack.split(/\s+/).some((w) => editDistance(w, query) <= (query.length >= 6 ? 2 : 1));
}

const FILTERS: { id: FilterId; label: string; icon: typeof Clock }[] = [
  { id: "open", label: "Ouvert", icon: Clock },
  { id: "near", label: "Près de moi", icon: LocateFixed },
  { id: "cheap", label: "Moins de 1 000 F", icon: TagIcon },
];

export default function Home() {
  const catalog = useCatalog();
  const { favorites, toggleFavDish, role, myVendor } = useStore();
  const geo = useGeo();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [history, setHistory] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("123go:search_history") ?? "[]"); } catch { return []; }
  });
  const saveSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setQ(clean);
    const next = [clean, ...history.filter((h) => h.toLowerCase() !== clean.toLowerCase())].slice(0, 15);
    setHistory(next);
    try { localStorage.setItem("123go:search_history", JSON.stringify(next)); } catch { /* ignore */ }
    setSearchOpen(false);
  };
  const removeSearch = (term: string) => {
    const next = history.filter((h) => h !== term);
    setHistory(next);
    try { localStorage.setItem("123go:search_history", JSON.stringify(next)); } catch { /* ignore */ }
  };
  const clearSearches = () => {
    setHistory([]);
    try { localStorage.removeItem("123go:search_history"); } catch { /* ignore */ }
  };
  const [filters, setFilters] = useState<FilterId[]>([]);
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const activeFilterCount = filters.length + (cat !== "all" ? 1 : 0);

  const toggle = async (id: FilterId) => {
    if (id === "near" && !filters.includes("near")) {
      setFilters((f) => [...f, "near"]);
      if (!geo.pos) {
        const ok = await geo.request();
        if (!ok) toast("Position indisponible : centre de Ouagadougou utilisé.", "error");
      }
      return;
    }
    setFilters((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  };

  const results = useMemo(() => {
    const nq = norm(q);
    const ref = geo.pos ?? OUAGA_CENTER;
    return catalog
      .filter(({ dish, vendor, open }) => {
        if (cat !== "all" && dish.category !== cat) return false;
        if (nq && !fuzzyIncludes(norm(`${dish.name} ${dish.description} ${vendor.name} ${vendor.quartier} ${categoryLabel(dish.category)}`), nq)) return false;
        if (filters.includes("open") && !(open && dish.available)) return false;
        if (filters.includes("cheap") && dish.price >= 1000) return false;
        if (filters.includes("near") && haversineKm(ref, vendor) > 5) return false;
        return true;
      })
      .sort((a, b) => {
        if (filters.includes("near")) return haversineKm(ref, a.vendor) - haversineKm(ref, b.vendor);
        const sa = (a.dish.available ? 2 : 0) + (a.open ? 1 : 0);
        const sb = (b.dish.available ? 2 : 0) + (b.open ? 1 : 0);
        return sb - sa || b.rating.avg - a.rating.avg;
      });
  }, [catalog, q, filters, cat, geo.pos]);

  const pristine = !q && filters.length === 0 && cat === "all";
  const feedList = useMemo(() => {
    if (!pristine) return results;
    const seen = new Map<string, number>();
    return results.filter((r) => {
      const count = seen.get(r.vendor.id) ?? 0;
      if (count >= 2) return false;
      seen.set(r.vendor.id, count + 1);
      return true;
    });
  }, [results, pristine]);

  const reset = () => { setQ(""); setFilters([]); setCat("all"); };

  return (
    <div className="anim-rise relative">
      <div className="bg-sahel" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[480px] px-4 pb-10 pt-3 md:max-w-5xl">
        {/* Recherche sobre intégrée + bouton Filtrer */}
        <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-6 hidden items-center gap-2.5 md:flex">
          <div className="relative flex-1">
            <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8A867E]" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Rechercher un plat ou un maquis"
              placeholder="Plat, maquis, quartier..."
              className="h-12 w-full rounded-[14px] border border-white/[0.07] bg-surface pl-11 pr-10 text-[15px] text-ink shadow-[0_4px_20px_rgba(0,0,0,0.3)] placeholder:text-[#6C6861] focus:border-piment focus:outline-none"
            />
            {q && (
              <button
                type="button"
                aria-label="Effacer"
                onClick={() => setQ("")}
                className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-white/10 hover:text-ink"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            aria-label="Filtrer les plats"
            aria-expanded={filterOpen}
            className={clsx(
              "relative inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[14px] border px-3.5 text-[14px] font-semibold transition active:scale-[0.98]",
              activeFilterCount > 0
                ? "border-piment bg-piment text-white"
                : "border-white/[0.08] bg-surface text-ink hover:border-white/20"
            )}
          >
            <SlidersHorizontal size={17} aria-hidden />
            {activeFilterCount > 0 && (
              <span className="text-[12px] font-bold tabular">{activeFilterCount}</span>
            )}
          </button>
        </form>

        {/* Flux principal : STRICTEMENT photo sans cadre + nom boutique + prix en gris */}
        <section aria-live="polite">
          {feedList.length === 0 ? (
            <EmptyState
              icon={<SearchX size={20} />}
              title="Aucun plat trouvé"
              text="Essaie un autre mot ou retire un filtre."
              action={<Button size="sm" onClick={reset}>Tout afficher</Button>}
            />
          ) : (
            <div className="flex snap-y snap-mandatory flex-col gap-6 md:grid md:snap-none md:grid-cols-2 md:gap-7 lg:grid-cols-3">
              {feedList.map((item) => {
                const liked = favorites.dishes.includes(item.dish.id);
                return (
                  <article
                    key={item.dish.id}
                    onClick={() => navigate(`/?plat=${item.dish.id}`)}
                    className="group block snap-start cursor-pointer transition-transform duration-200 active:scale-[0.985]"
                  >
                    <div className="relative h-[calc(100dvh-176px)] min-h-[420px] w-full overflow-hidden rounded-[16px] bg-surface shadow-[0_14px_34px_rgba(0,0,0,0.35)] md:h-auto md:min-h-0 md:aspect-[4/3]">
                      {(() => {
                        const list = item.dish.photos?.length ? item.dish.photos : item.dish.photo ? [item.dish.photo] : [];
                        if (list.length > 1) {
                          return (
                            <>
                              <div
                                className="flex h-full w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {list.map((src, i) => (
                                  <div
                                    key={i}
                                    className="h-full w-full shrink-0 snap-center"
                                    onClick={() => navigate(`/?plat=${item.dish.id}`)}
                                  >
                                    <img src={src} alt={`${item.dish.name} ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
                                  </div>
                                ))}
                              </div>
                              <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5">
                                {list.map((_, i) => (
                                  <span key={i} className={`h-1.5 rounded-full ${i === 0 ? "w-5 bg-white" : "w-1.5 bg-white/45"}`} />
                                ))}
                              </div>
                            </>
                          );
                        }
                        return item.dish.photo ? (
                          <img
                            src={item.dish.photo}
                            alt={item.dish.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-sm text-muted">
                            {item.dish.name}
                          </div>
                        );
                      })()}
                      <button
                        type="button"
                        aria-label={liked ? "Retirer des favoris" : "Ajouter aux favoris"}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavDish(item.dish.id);
                        }}
                        className="absolute bottom-3.5 right-3.5 flex size-10 items-center justify-center rounded-full border border-white/[0.18] bg-[#0F0E0C]/65 text-white transition active:scale-90"
                      >
                        <Heart size={19} className={liked ? "fill-piment stroke-piment" : "stroke-white"} strokeWidth={2.2} />
                      </button>
                    </div>

                    {/* Hiérarchie : nom du plat, prix en accent sous le nom, vendeur en information secondaire (règles 58, 106-109). */}
                    <div className="px-1 pb-1 pt-2.5">
                      <h3 className="truncate font-display text-[17px] font-bold tracking-[-0.02em] text-ink">
                        {item.dish.name}
                      </h3>
                      <p className="mt-0.5 text-[16px] font-bold text-piment tabular">
                        {num(item.dish.price)}
                        <span className="ml-1 text-[11px] font-semibold text-muted">FCFA</span>
                      </p>
                      <p className="mt-1 truncate text-[12px] text-muted">{item.vendor.name} · {item.vendor.quartier}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Mobile : boutons flottants Loupe + Filtre (+ Espace vendeur si vendeur) */}
      {/* Boutons flottants : toujours au-dessus du fil, même pendant le défilement. */}
      <div className="fixed right-3 top-3 z-40 flex items-center gap-2 md:hidden">
        {role === "vendor" && (
          <button
            type="button"
            onClick={() => { sessionStorage.removeItem("123go:clientMode"); navigate(myVendor ? "/pro" : "/inscription/commerce"); }}
            className="flex h-11 items-center justify-center rounded-[12px] border border-white/20 bg-[#0A0806]/65 px-3.5 text-[12px] font-bold text-ink transition active:scale-[0.97]"
          >
            Espace vendeur
          </button>
        )}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Rechercher"
          className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-[#0A0806]/65 text-white transition active:scale-90"
        >
          <Search size={19} />
        </button>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          aria-label="Filtrer"
          className={clsx(
            "flex h-11 items-center justify-center gap-1.5 rounded-full border px-3.5 transition active:scale-90",
            activeFilterCount > 0
              ? "border-piment bg-piment text-white"
              : "border-white/20 bg-[#0A0806]/65 text-white"
          )}
        >
          <SlidersHorizontal size={16} />
          {activeFilterCount > 0 && <span className="text-[11px] font-bold tabular">{activeFilterCount}</span>}
        </button>
      </div>

      {/* Page de recherche plein écran avec historique (style screenshot) */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#0C0907]" role="dialog" aria-modal="true" aria-label="Recherche">
          <form
            onSubmit={(e) => { e.preventDefault(); saveSearch(q); }}
            className="flex items-center gap-2 border-b border-line px-3 py-2.5"
          >
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Fermer la recherche"
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink hover:bg-sand"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                aria-label="Rechercher un plat ou un maquis"
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher un plat, un maquis…"
                className="h-11 w-full rounded-[12px] bg-surface pl-9 pr-3 text-[14px] text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-piment"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 px-2 text-[14px] font-bold text-piment hover:opacity-80"
            >
              Rechercher
            </button>
          </form>

          <div className="flex-1 overflow-y-auto px-4 py-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[14px] font-bold text-ink">Recherches récentes</span>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={clearSearches}
                  className="text-[13px] font-medium text-muted hover:text-ink"
                >
                  Tout effacer
                </button>
              )}
            </div>
            {history.length === 0 ? (
              /* Pas d'historique : on propose les rubriques pour démarrer une recherche. */
              <div className="pt-1">
                {/* Rubriques collées en haut de la zone défilante, pour rester accessibles. */}
                <div className="sticky top-0 z-10 -mx-4 bg-[#0C0907] px-4 pb-3 pt-1">
                <p className="mb-3 text-[13px] text-muted">Parcourir par type de plat</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => saveSearch(c.short)}
                      className="inline-flex h-11 items-center rounded-[12px] border border-line bg-surface px-3.5 text-[14px] font-semibold text-ink transition-colors hover:border-piment"
                    >
                      {c.short}
                    </button>
                  ))}
                </div>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-line/60">
                {history.map((term) => (
                  <li key={term} className="flex items-center gap-2 py-2.5">
                    <button
                      type="button"
                      onClick={() => saveSearch(term)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left text-[15px] text-ink/90 hover:text-ink"
                    >
                      <Clock size={16} className="shrink-0 text-muted" />
                      <span className="truncate">{term}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Supprimer ${term}`}
                      onClick={() => removeSearch(term)}
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink"
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Panneau de filtres vertical (ne pollue pas l'écran principal) */}
      <Sheet open={filterOpen} onClose={() => setFilterOpen(false)} title="Filtrer">
        <div className="px-4 pb-5 pt-2">
          {/* Règle 90 : les pills sont réservées aux filtres. Options et catégories en pastilles compactes. */}
          <fieldset>
            <legend className="mb-2.5 text-[14px] font-bold text-ink">Options</legend>
            <div className="flex flex-wrap gap-2">
            {FILTERS.map(({ id, label, icon: Icon }) => {
              const checked = filters.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggle(id)}
                  className={clsx(
                    "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors",
                    checked ? "border-piment bg-piment/15 text-ink" : "border-line bg-sand text-ink hover:border-piment/50"
                  )}
                >
                  <span className="flex items-center gap-3">
                    {id === "near" && geo.status === "loading" ? <Loader2 size={16} className="animate-spin text-piment" /> : <Icon size={16} className={checked ? "text-piment" : "text-muted"} />}
                    {label}
                  </span>
                  {checked && <Check size={16} className="text-piment" aria-hidden />}
                </button>
              );
            })}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="mb-2.5 text-[14px] font-bold text-ink">Catégories</legend>
            <div className="flex max-h-[34vh] flex-wrap gap-2 overflow-y-auto pr-0.5">
              {[{ id: "all" as const, short: "Toutes les catégories" }, ...CATEGORIES].map((c) => {
                const selected = cat === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCat(c.id)}
                    className={clsx(
                      "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors",
                      selected ? "border-piment bg-piment/15 text-ink" : "border-line bg-sand text-ink hover:border-piment/50"
                    )}
                  >
                    {c.short}
                    {selected && <Check size={16} className="text-piment" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-12 items-center justify-center rounded-full px-4 text-[14px] font-bold text-muted transition hover:bg-sand hover:text-ink"
            >
              Tout effacer
            </button>
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-full bg-piment px-4 text-[14px] font-bold text-white transition hover:bg-piment-deep active:scale-[0.98]"
            >
              Afficher les plats
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
