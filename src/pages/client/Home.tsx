import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, LocateFixed, Map as MapIcon, MapPin, Search, SearchX, SlidersHorizontal, Store, Tag as TagIcon, X, Clock, Loader2, Check, Star } from "../../components/icons";
import { useCatalog } from "../../lib/catalog";
import { useGeo } from "../../store/geo";
import { useStore } from "../../store/store";
import { fcfa, norm, num } from "../../lib/format";
import { CATEGORIES, categoryLabel, customCategoryId, dishCategoryLabel, isCustomCategoryId, isReservedCategoryLabel } from "../../data/categories";
import type { CategoryId } from "../../lib/types";
import { Button, Chip, EmptyState, Img, Sheet, useToast } from "../../components/ui";
import { DEFAULT_CENTER, QUARTIERS, haversineKm } from "../../lib/geo";
import { navigate, useRoute } from "../../lib/router";
import { PhotoCarousel } from "../../components/PhotoCarousel";
import { dishPhotoRatio } from "../../lib/photoRatio";
import { TikTokFeed } from "../../components/TikTokFeed";
import clsx from "clsx";
import { useBackClose, useFocusTrap } from "../../lib/ux";

/** Pendant le chargement des plats en ligne : des blocs qui respirent,
 *  jamais un faux « aucun plat » pendant que les données arrivent. */
function FeedSkeleton() {
  return (
    <div className="fil flex min-w-0 snap-y snap-mandatory flex-col gap-6 md:grid md:snap-none md:grid-cols-2 md:gap-7 lg:grid-cols-3" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <article key={i}>
          <div className="relative w-full overflow-hidden rounded-[16px] bg-sand">
            <div className="h-full w-full animate-pulse bg-sand" />
          </div>
          <div className="px-1 pb-1 pt-2.5">
            <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-sand" />
            <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-sand" />
          </div>
        </article>
      ))}
    </div>
  );
}

type FilterId = "near" | "open" | "cheap" | "available";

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

/** Synonymes locaux : le mot tapé ne correspond pas toujours à celui de la carte ou de la description. */
const SYNONYMS: Record<string, string[]> = {
  to: ["foutou"],
  foutou: ["to"],
  maquis: ["grillades", "braise"],
  braise: ["grille"],
  grille: ["braise"],
  burger: ["burgers"],
  burgers: ["burger"],
  sandwich: ["sandwichs"],
  sandwichs: ["sandwich"],
};

/** Chaque mot de la recherche doit retrouver sa place (ou un synonyme) dans le texte du plat. */
function textMatches(haystack: string, cleanQuery: string): boolean {
  if (!cleanQuery) return true;
  if (haystack.includes(cleanQuery)) return true;
  return cleanQuery.split(/\s+/).filter(Boolean).every((t) =>
    fuzzyIncludes(haystack, t) || (SYNONYMS[t] ?? []).some((s) => fuzzyIncludes(haystack, s)));
}

interface ParsedQuery { text: string; maxPrice: number | null; near: boolean; open: boolean; }

/**
 * La phrase tapée est comprise : « moins de 2 000 », « 1 500 F », « pas cher » valent un
 * prix maximum ; « près de moi / proche » et « ouvert / ce soir » valent des filtres.
 * Ces mots sont retirés du texte cherché pour ne pas filtrer sur du vide.
 */
function parseQuery(raw: string): ParsedQuery {
  const nq = norm(raw);
  let text = nq;
  let maxPrice: number | null = null;
  const take = (m: RegExpMatchArray) => {
    const n = parseInt(m[1].replace(/[\s.]/g, ""), 10);
    if (!(n >= 100 && n <= 100000)) return;
    maxPrice = n;
    text = text.replace(m[0], " ").replace(/\b(fcfa|f|moins de|au maximum|max|jusqu a|inferieur a)\b/g, " ").replace(/\s+/g, " ").trim();
  };
  const m1 = nq.match(/(?:moins de|au maximum|max|jusqu a|inferieur a|<=|<)\s*(\d[\d\s.]*\d|\d)/);
  if (m1) take(m1);
  if (maxPrice === null) {
    const m2 = nq.match(/(\d[\d\s.]*\d|\d)\s*(?:fcfa|f)\b/);
    if (m2) take(m2);
  }
  if (maxPrice === null && /\b(pas cher|petit prix|moins cher|economique)\b/.test(nq)) {
    maxPrice = 1000;
    text = text.replace(/\b(pas cher|petit prix|moins cher|economique)\b/g, " ").replace(/\s+/g, " ").trim();
  }
  const near = /\b(pres de moi|pres d ici|proches?|autour de moi|a proximite|proximite)\b/.test(nq);
  if (near) text = text.replace(/\b(pres de moi|pres d ici|proches?|autour de moi|a proximite|proximite)\b/g, " ").replace(/\s+/g, " ").trim();
  const open = /\b(ouverte?|ce soir|maintenant|tout de suite)\b/.test(nq);
  if (open) text = text.replace(/\b(ouverte?|ce soir|maintenant|tout de suite)\b/g, " ").replace(/\s+/g, " ").trim();
  return { text, maxPrice, near, open };
}

function Highlight({ text, query }: { text: string; query: string }) {
  const at = norm(text).indexOf(norm(query));
  // norm() peut changer la longueur : on ne surligne que si les positions correspondent.
  if (at < 0 || norm(text).length !== text.length) return <>{text}</>;
  const end = at + norm(query).length;
  return <>{text.slice(0, at)}<mark className="rounded-[3px] bg-brand/30 text-ink">{text.slice(at, end)}</mark>{text.slice(end)}</>;
}

const FILTERS: { id: FilterId; label: string; icon: typeof Clock }[] = [
  { id: "open", label: "Ouvert", icon: Clock },
  { id: "available", label: "Disponible", icon: Check },
  { id: "near", label: "Près de moi", icon: LocateFixed },
  { id: "cheap", label: "Moins de 1 000 F", icon: TagIcon },
];

export default function Home() {
  const catalog = useCatalog();
  const { loading } = useStore();
  const geo = useGeo();
  const toast = useToast();
  const categoryOptions = useMemo(() => {
    const custom = new Map<string, { id: string; label: string; short: string }>();
    catalog.forEach(({ dish }) => {
      const label = dish.customCategory?.trim();
      if (!label || isReservedCategoryLabel(label)) return;
      const id = customCategoryId(label);
      if (!custom.has(id)) custom.set(id, { id, label, short: label });
    });
    return [...CATEGORIES, ...custom.values()];
  }, [catalog]);
  // Recherche et filtres retrouvés quand on revient sur la liste (le temps de la visite).
  const [saved] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem("ou-manger:feed") ?? "{}") as { q?: string; filters?: FilterId[]; cat?: string; maxPrice?: string }; }
    catch { return {}; }
  });
  const [q, setQ] = useState(saved.q ?? "");
  // L'onglet Recherche arrive ici (/recherche) : la page de recherche s'ouvre aussitôt.
  // La fermer laisse la liste des résultats affichée sous l'onglet Recherche.
  const { path } = useRoute();
  const [searchOpen, setSearchOpen] = useState(() => path === "/recherche");
  const prevPath = useRef(path);
  const searchRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (path === "/recherche" && prevPath.current !== "/recherche") setSearchOpen(true);
    prevPath.current = path;
  }, [path]);
  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSearchOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);
  const [history, setHistory] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("ou-manger:search_history") ?? "[]"); } catch { return []; }
  });
  const saveSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setQ(clean);
    const next = [clean, ...history.filter((h) => h.toLowerCase() !== clean.toLowerCase())].slice(0, 15);
    setHistory(next);
    try { localStorage.setItem("ou-manger:search_history", JSON.stringify(next)); } catch { /* ignore */ }
    setSearchOpen(false);
  };
  const removeSearch = (term: string) => {
    const next = history.filter((h) => h !== term);
    setHistory(next);
    try { localStorage.setItem("ou-manger:search_history", JSON.stringify(next)); } catch { /* ignore */ }
  };
  const clearSearches = () => {
    setHistory([]);
    try { localStorage.removeItem("ou-manger:search_history"); } catch { /* ignore */ }
  };
  const [filters, setFilters] = useState<FilterId[]>(saved.filters ?? []);
  const [cat, setCat] = useState<string>(saved.cat ?? "all");
  const [maxPriceInput, setMaxPriceInput] = useState(saved.maxPrice ?? "");
  // Critères compris dans la phrase tapée, retirés un par un depuis les puces de la liste
  // (clé : la phrase exacte qui les a produits).
  const [dismissed, setDismissed] = useState<{ price?: string; near?: string; open?: string }>({});
  // Quartier choisi (en-tête sur ordinateur, panneau de filtres sur téléphone) : il filtre vraiment.
  const [quartier, setQuartier] = useState(() => {
    try { return localStorage.getItem("ou-manger:quartier") ?? ""; } catch { return ""; }
  });
  useEffect(() => {
    const onQ = (e: Event) => setQuartier((e as CustomEvent<string>).detail ?? "");
    window.addEventListener("ou-manger:quartier", onQ);
    return () => window.removeEventListener("ou-manger:quartier", onQ);
  }, []);
  const applyQuartier = (val: string) => {
    setQuartier(val);
    try { localStorage.setItem("ou-manger:quartier", val); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent("ou-manger:quartier", { detail: val }));
  };
  useEffect(() => {
    try { sessionStorage.setItem("ou-manger:feed", JSON.stringify({ q, filters, cat, maxPrice: maxPriceInput })); } catch { /* ignore */ }
  }, [q, filters, cat, maxPriceInput]);
  useBackClose(searchOpen, () => setSearchOpen(false));
  useFocusTrap(searchRef, searchOpen);
  useEffect(() => {
    if (!searchOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [searchOpen]);
  const [filterOpen, setFilterOpen] = useState(false);
  const parsed = useMemo(() => parseQuery(q), [q]);
  const nq = norm(q);
  const manualMax = (() => { const n = parseInt(maxPriceInput.replace(/\D/g, ""), 10); return maxPriceInput && n >= 100 && n <= 100000 ? n : null; })();
  const effMax = manualMax ?? (parsed.maxPrice !== null && dismissed.price !== nq ? parsed.maxPrice : null);
  const parsedNearActive = parsed.near && dismissed.near !== nq;
  const nearActive = filters.includes("near") || parsedNearActive;
  const parsedOpenActive = parsed.open && dismissed.open !== nq;
  const openActive = filters.includes("open") || parsedOpenActive;
  const activeFilterCount = filters.length + (cat !== "all" ? 1 : 0) + (effMax !== null ? 1 : 0)
    + (parsedNearActive && !filters.includes("near") ? 1 : 0) + (parsedOpenActive && !filters.includes("open") ? 1 : 0) + (quartier ? 1 : 0);
  // « Près de moi » compris dans la phrase : la position est demandée une seule fois.
  useEffect(() => {
    if (nearActive && !geo.pos && geo.status === "idle") void geo.request();
  }, [nearActive, geo]);

  const toggle = async (id: FilterId) => {
    if (id === "near" && !filters.includes("near")) {
      setFilters((f) => [...f, "near"]);
      if (!geo.pos) {
        const ok = await geo.request();
        if (!ok) toast("Position indisponible : centre-ville utilisé.", "error");
      }
      return;
    }
    setFilters((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  };

  const results = useMemo(() => {
    const ref = geo.pos ?? DEFAULT_CENTER;
    return catalog
      .filter(({ dish, vendor, open }) => {
        if (isCustomCategoryId(cat)) {
          if (norm(dish.customCategory ?? "") !== cat.slice(7)) return false;
        } else if (cat !== "all" && dish.category !== cat) return false;
        if (quartier && !norm(vendor.quartier).includes(norm(quartier))) return false;
        // Recherche par nom de boutique : si la boutique elle-meme correspond
        // (nom, quartier, repere), tous ses plats remontent.
        const vendorHit = textMatches(norm(`${vendor.name} ${vendor.quartier} ${vendor.landmark ?? ""}`), parsed.text);
        if (!vendorHit && !textMatches(norm(`${dish.name} ${dish.description} ${vendor.name} ${vendor.quartier} ${dishCategoryLabel(dish)}`), parsed.text)) return false;
        if (openActive && !(open && dish.available)) return false;
        if (filters.includes("available") && !dish.available) return false;
        if (filters.includes("cheap") && dish.price >= 1000) return false;
        if (effMax !== null && dish.price > effMax) return false;
        if (nearActive && haversineKm(ref, vendor) > 5) return false;
        return true;
      })
      .sort((a, b) => {
        if (nearActive) return haversineKm(ref, a.vendor) - haversineKm(ref, b.vendor);
        const sa = (a.dish.available ? 2 : 0) + (a.open ? 1 : 0);
        const sb = (b.dish.available ? 2 : 0) + (b.open ? 1 : 0);
        return sb - sa || b.rating.avg - a.rating.avg;
      });
  }, [catalog, parsed, filters, cat, geo.pos, effMax, nearActive, openActive, quartier]);

  const pristine = !q && filters.length === 0 && cat === "all" && effMax === null && !quartier;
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

  const reset = () => { setQ(""); setFilters([]); setCat("all"); setMaxPriceInput(""); setDismissed({}); applyQuartier(""); };

  // Filtres actifs affichés en puces : on voit ce qui réduit la liste et on retire d'un toucher.
  const chips = [
    ...(q && parsed.text ? [{ key: "q", label: `« ${q} »`, remove: () => setQ("") }] : []),
    ...(effMax !== null ? [{ key: "price", label: `≤ ${fcfa(effMax)}`, remove: manualMax !== null ? () => setMaxPriceInput("") : () => setDismissed((d) => ({ ...d, price: nq })) }] : []),
    ...(nearActive ? [{ key: "near", label: "Près de moi", remove: () => { if (filters.includes("near")) setFilters((f) => f.filter((i) => i !== "near")); if (parsedNearActive) setDismissed((d) => ({ ...d, near: nq })); } }] : []),
    ...(openActive ? [{ key: "open", label: "Ouvert", remove: () => { if (filters.includes("open")) setFilters((f) => f.filter((i) => i !== "open")); if (parsedOpenActive) setDismissed((d) => ({ ...d, open: nq })); } }] : []),
    ...FILTERS.filter((x) => x.id === "cheap" && filters.includes("cheap")).map((x) => ({ key: x.id, label: x.label, remove: () => setFilters((f) => f.filter((i) => i !== x.id)) })),
    ...(cat !== "all" ? [{ key: "cat", label: categoryOptions.find((c) => c.id === cat)?.label ?? (isCustomCategoryId(cat) ? cat : categoryLabel(cat as CategoryId)), remove: () => setCat("all") }] : []),
    ...(quartier ? [{ key: "quartier", label: quartier, remove: () => applyQuartier("") }] : []),
  ];

  // Suggestions pendant la saisie : plats et boutiques qui correspondent.
  const suggestions = useMemo(() => {
    const nq = parsed.text;
    if (nq.length < 2) return [];
    const vendorOut: { key: string; kind: "vendor"; label: string; sub: string; to: string }[] = [];
    const dishOut: { key: string; kind: "dish"; label: string; sub: string; to: string }[] = [];
    const vendors = new Set<string>();
    for (const { dish, vendor } of catalog) {
      if (!vendors.has(vendor.id) && textMatches(norm(`${vendor.name} ${vendor.quartier} ${vendor.landmark ?? ""}`), nq)) {
        vendors.add(vendor.id);
        vendorOut.push({ key: `v-${vendor.id}`, kind: "vendor", label: vendor.name, sub: `Boutique · ${vendor.quartier}`, to: `/vendeur/${vendor.id}` });
      }
      if (textMatches(norm(dish.name), nq)) dishOut.push({ key: dish.id, kind: "dish", label: dish.name, sub: `${fcfa(dish.price)} · ${vendor.name}`, to: `/?plat=${dish.id}` });
    }
    // Les boutiques d'abord : chercher le nom d'une boutique doit la montrer en premier.
    return [...vendorOut.slice(0, 3), ...dishOut].slice(0, 8);
  }, [catalog, parsed]);

  return (
    <div className="relative">
      <div className="bg-orange" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[480px] px-4 pb-10 pt-3 md:max-w-5xl">
        <h1 className="sr-only">Bien manger près de chez toi</h1>
        {/* Recherche sobre intégrée + bouton Filtrer */}
        <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-6 hidden items-center gap-2.5 md:flex">
          <div className="relative min-w-0 flex-1">
            <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Rechercher un plat, une boutique ou un quartier"
              placeholder="Une envie ? Un plat, une boutique, un quartier..."
              className="h-12 w-full min-w-0 rounded-[14px] border border-white/[0.07] bg-surface pl-11 pr-10 text-[15px] text-ink shadow-[0_4px_20px_rgba(0,0,0,0.3)] placeholder:text-muted focus:border-brand focus:outline-none"
            />
            {q && (
              <button
                type="button"
                aria-label="Effacer"
                onClick={() => setQ("")}
                className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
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
                ? "border-brand bg-brand text-white"
                : "border-white/[0.08] bg-surface text-ink hover:border-white/20"
            )}
          >
            <SlidersHorizontal size={17} aria-hidden />
            {activeFilterCount > 0 && (
              <span className="text-[12px] font-bold tabular">{activeFilterCount}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate("/carte")}
            aria-label="Carte"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[14px] border border-white/[0.08] bg-surface px-3.5 text-[14px] font-semibold text-ink transition hover:border-white/20 active:scale-[0.98]"
          >
            <MapIcon size={17} aria-hidden />Carte
          </button>
        </form>

        {/* Flux principal : STRICTEMENT photo sans cadre + nom boutique + prix en gris */}
        {chips.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2" aria-label="Filtres actifs">
            {chips.map((c) => (
              <Chip key={c.key} aria-pressed={undefined} aria-label={`Retirer : ${c.label}`} onClick={c.remove}>
                <span className="max-w-[160px] truncate">{c.label}</span><X size={14} aria-hidden />
              </Chip>
            ))}
            <span className="text-[12px] text-muted">{results.length} plat{results.length > 1 ? "s" : ""}</span>
          </div>
        )}

        <section aria-live="polite">
          {loading ? (
            <FeedSkeleton />
          ) : feedList.length === 0 ? (
            <EmptyState
              icon={<SearchX size={20} />}
              title="Aucun plat ne correspond… pour l'instant"
              text="Essaie un autre mot, enlève un filtre ou regarde les rubriques ci-dessous : ton prochain plat est sûrement là."
              action={
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={reset}>Voir toutes les bonnes adresses</Button>
                  {categoryOptions.filter((c) => c.id !== cat && catalog.some((i) => isCustomCategoryId(c.id) ? norm(i.dish.customCategory ?? "") === c.id.slice(7) : i.dish.category === c.id)).slice(0, 3).map((c) => (
                    <Chip key={c.id} onClick={() => { reset(); setCat(c.id); }}>{c.short}</Chip>
                  ))}
                </div>
              }
            />
          ) : (
            <>
            <TikTokFeed items={feedList} />
            <div className="fil fil-desktop flex min-w-0 snap-y snap-mandatory flex-col gap-6 md:grid md:snap-none md:grid-cols-2 md:gap-7 lg:grid-cols-3">
              {feedList.map((item) => (
                <article
                  key={item.dish.id}
                  onClick={() => navigate(`/?plat=${item.dish.id}`)}
                  className="group block min-w-0 snap-start cursor-pointer transition-transform duration-200 active:scale-[0.985]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-surface shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
                    {(() => {
                      const list = item.dish.photos?.length ? item.dish.photos : item.dish.photo ? [item.dish.photo] : [];
                      if (list.length > 1) {
                        return (
                          <div onClick={(e) => e.stopPropagation()} className="h-full w-full">
                            <PhotoCarousel photos={list} alt={item.dish.name} feed fit="cover" focal={item.dish.photoFocal} onTap={() => navigate(`/?plat=${item.dish.id}`)} />
                          </div>
                        );
                      }
                      return (
                        <Img
                          src={item.dish.photo}
                          alt={item.dish.name}
                          fallbackLabel={item.dish.name}
                          feed
                          fit="cover"
                          ratio={dishPhotoRatio(item.dish)}
                          focal={item.dish.photoFocal}
                          className="h-full w-full"
                        />
                      );
                    })()}
                    <span className="dish-rating" role="img" aria-label={`Note du vendeur : ${item.rating.avg.toFixed(1).replace(".0", "").replace(".", ",")} sur 5`}>
                      <span className="flex items-center gap-1">
                        <Star size={17} className="fill-star text-star" aria-hidden />
                        <span className="text-[13px] font-extrabold tabular">{`${item.rating.avg.toFixed(1).replace(".0", "").replace(".", ",")}/5`}</span>
                      </span>
                    </span>
                  </div>

                  <div className="px-1 pb-1 pt-2.5">
                    <h2 className="truncate font-display text-[17px] font-bold tracking-[-0.02em] text-ink">
                      <button type="button" className="block w-full truncate text-left" onClick={() => navigate(`/?plat=${item.dish.id}`)}>{item.dish.name}</button>
                    </h2>
                    <p className="dish-price mt-1 text-[24px] font-extrabold text-price tabular">
                      <span className="price-amount">{num(item.dish.price)}</span>{" "}
                      <span className="price-unit">FCFA</span>
                    </p>
                    <div className="feed-location">
                      <p className="feed-vendor-name">{item.vendor.name}</p>
                      <p className="feed-location-detail">
                        <MapPin size={14} aria-hidden />
                        <span>{item.vendor.quartier}{item.vendor.landmark ? ` · ${item.vendor.landmark}` : ""}</span>
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            </>
          )}
        </section>
      </div>

      {/* Mobile : boutons flottants Loupe + Filtre */}
      {/* Boutons flottants : toujours au-dessus du fil, même pendant le défilement. */}
      <div className="fixed right-3 top-3 z-40 flex items-center gap-2 md:hidden">
        {/* Recherche et filtre réunis : une seule capsule à deux cases. */}
        <div className="flex items-center gap-0.5 rounded-full border border-white/20 glass-photo p-1 text-white">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Rechercher"
            className="flex h-11 w-12 items-center justify-center rounded-full transition active:scale-90"
          >
            <Search size={21} />
          </button>
          <span className="h-5 w-px bg-white/20" aria-hidden />
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            aria-label="Filtrer"
            className={clsx("flex h-11 min-w-12 items-center justify-center gap-1.5 rounded-full px-3 transition active:scale-90", activeFilterCount > 0 && "bg-brand")}
          >
            <SlidersHorizontal size={20} />
            {activeFilterCount > 0 && <span className="text-[12px] font-bold tabular">{activeFilterCount}</span>}
          </button>
          <span className="h-5 w-px bg-white/20" aria-hidden />
          <button
            type="button"
            onClick={() => navigate("/carte")}
            aria-label="Carte"
            className="flex h-11 w-12 items-center justify-center rounded-full transition active:scale-90"
          >
            <MapIcon size={21} />
          </button>
        </div>
      </div>

      {/* Page de recherche plein écran avec historique (style screenshot) */}
      {searchOpen && (
        <div ref={searchRef} className="fixed inset-0 z-50 flex flex-col bg-bg" role="dialog" aria-modal="true" aria-label="Recherche">
          <form
            onSubmit={(e) => { e.preventDefault(); saveSearch(q); }}
            className="flex items-center gap-2 border-b border-line px-3 py-2.5"
          >
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Fermer la recherche"
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-sand"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="relative min-w-0 flex-1">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                aria-label="Rechercher un plat, une boutique ou un quartier"
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Un plat, une boutique, un quartier…"
                className="h-11 w-full min-w-0 rounded-[12px] bg-surface pl-9 pr-3 text-[14px] text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </div>
            <button
              type="button"
              onClick={() => navigate("/carte")}
              aria-label="Carte"
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-sand active:scale-90"
            >
              <MapIcon size={20} />
            </button>
          </form>

          <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 py-3">
            {suggestions.length > 0 && (
              <ul className="mb-4 divide-y divide-line/60" aria-label="Suggestions">
                {suggestions.map((s) => (
                  <li key={s.key}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setQ("");
                        // La liste disparaît aussitôt : on enregistre tout de suite la recherche vidée.
                        try { sessionStorage.setItem("ou-manger:feed", JSON.stringify({ q: "", filters, cat, maxPrice: maxPriceInput })); } catch { /* ignore */ }
                        navigate(s.to, { replace: true });
                      }}
                      className="flex min-h-14 w-full items-center gap-3 text-left"
                    >
                      {s.kind === "vendor" ? <Store size={16} className="shrink-0 text-brand-ink" aria-hidden /> : <Search size={16} className="shrink-0 text-muted" aria-hidden />}
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] text-ink"><Highlight text={s.label} query={parsed.text} /></span>
                        <span className="block truncate text-[12px] text-muted">{s.sub}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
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
                <div className="sticky top-0 z-10 -mx-4 bg-bg px-4 pb-3 pt-1">
                <p className="mb-3 text-[13px] text-muted">Parcourir par envie</p>
                <div className="flex flex-wrap gap-2">
                  {categoryOptions.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => saveSearch(c.short)}
                      className="inline-flex h-11 items-center rounded-[12px] border border-line bg-surface px-3.5 text-[14px] font-semibold text-ink transition-colors hover:border-brand"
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
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink"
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
                    checked ? "border-brand bg-brand/15 text-ink" : "border-line bg-sand text-ink hover:border-brand/50"
                  )}
                >
                  <span className="flex items-center gap-3">
                    {id === "near" && geo.status === "loading" ? <Loader2 size={16} className="animate-spin text-brand-ink" /> : <Icon size={16} className={checked ? "text-brand-ink" : "text-muted"} />}
                    {label}
                  </span>
                  {checked && <Check size={16} className="text-brand-ink" aria-hidden />}
                </button>
              );
            })}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="mb-2.5 text-[14px] font-bold text-ink">Prix maximum</legend>
            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
                  aria-label="Prix maximum en francs CFA"
                  placeholder="Ex. : 2 000"
                  className="h-11 w-full min-w-0 rounded-[14px] border border-line bg-surface pl-4 pr-12 text-[15px] tabular text-ink placeholder:text-muted focus:border-brand focus:outline-none"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[13px] font-bold text-muted">F</span>
              </div>
              {maxPriceInput && (
                <button type="button" onClick={() => setMaxPriceInput("")} aria-label="Effacer le prix maximum" className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink"><X size={16} /></button>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[500, 1000, 2000, 3000].map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={manualMax === p}
                  onClick={() => setMaxPriceInput(manualMax === p ? "" : String(p))}
                  className={clsx("inline-flex h-11 items-center rounded-full border px-3.5 text-[13px] font-semibold tabular transition-colors", manualMax === p ? "border-brand bg-brand/15 text-ink" : "border-line bg-sand text-ink hover:border-brand/50")}
                >
                  ≤ {num(p)} F
                </button>
              ))}
            </div>
            {parsed.maxPrice !== null && manualMax === null && dismissed.price !== nq && (
              <p className="mt-2 text-[12.5px] leading-snug text-muted">Votre recherche « {q} » est comprise comme : au maximum {fcfa(parsed.maxPrice)}. Ce critère se retire depuis la liste.</p>
            )}
            {maxPriceInput !== "" && manualMax === null && (
              <p className="mt-2 text-[12.5px] text-muted">Indiquez un montant entre 100 et 100 000 F.</p>
            )}
          </fieldset>

          <fieldset className="mt-5">
            <legend className="mb-2.5 text-[14px] font-bold text-ink">Quartier</legend>
            <input aria-label="Écrire un quartier" placeholder="Écrire un quartier" maxLength={80} value={quartier} onChange={(e) => applyQuartier(e.target.value)} className="mb-3 h-11 w-full rounded-[10px] border border-line bg-surface px-3 text-[16px] text-ink" />
            <div className="flex max-h-[24vh] flex-wrap gap-2 overflow-y-auto pr-0.5">
              {[{ value: "", label: "Tous les quartiers" }, ...Object.keys(QUARTIERS).map((qq) => ({ value: qq, label: qq }))].map((o) => {
                const selected = quartier === o.value;
                return (
                  <button
                    key={o.label}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => applyQuartier(o.value)}
                    className={clsx("inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors", selected ? "border-brand bg-brand/15 text-ink" : "border-line bg-sand text-ink hover:border-brand/50")}
                  >
                    {o.label}
                    {selected && <Check size={16} className="text-brand-ink" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="mb-2.5 text-[14px] font-bold text-ink">Catégories</legend>
            <div className="flex max-h-[34vh] flex-wrap gap-2 overflow-y-auto pr-0.5">
              {[{ id: "all" as const, short: "Toutes les catégories" }, ...categoryOptions].map((c) => {
                const selected = cat === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCat(c.id)}
                    className={clsx(
                      "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors",
                      selected ? "border-brand bg-brand/15 text-ink" : "border-line bg-sand text-ink hover:border-brand/50"
                    )}
                  >
                    {c.short}
                    {selected && <Check size={16} className="text-brand-ink" aria-hidden />}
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
              className="inline-flex h-12 items-center justify-center rounded-full bg-brand px-4 text-[14px] font-bold text-white transition hover:bg-brand-deep active:scale-[0.98]"
            >
              Afficher les plats
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
