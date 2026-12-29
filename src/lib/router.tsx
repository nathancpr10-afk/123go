import { useLayoutEffect, useRef, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react";

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
const snapshot = () => window.location.hash || "#/";

export interface Route {
  path: string;
  query: URLSearchParams;
}

export function parseHash(h: string): Route {
  const raw = h.replace(/^#/, "") || "/";
  const [path, qs = ""] = raw.split("?");
  return { path: path || "/", query: new URLSearchParams(qs) };
}

export function useRoute(): Route {
  const h = useSyncExternalStore(subscribe, snapshot, () => "#/");
  return parseHash(h);
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  const target = `#${to.startsWith("/") ? to : `/${to}`}`;
  // Remplacer l'entrée d'un panneau crée une nouvelle page : elle recevra son propre numéro.
  const st = window.history.state;
  if (opts.replace) window.history.replaceState(st?.idx !== undefined && !st.overlay ? { idx: st.idx } : null, "", target);
  else window.location.hash = target;
  if (opts.replace) window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/** Modifie un paramètre de requête sans changer de page (ex. ?plat=ID pour la fiche plat). */
export function setQuery(key: string, value: string | null, opts: { replace?: boolean } = {}) {
  const { path, query } = parseHash(window.location.hash);
  const q = new URLSearchParams(query);
  if (value === null) q.delete(key);
  else q.set(key, value);
  const s = q.toString();
  navigate(`${path}${s ? `?${s}` : ""}`, opts);
}

export function Link({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={`#${to}`}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
      }}
      {...rest}
    />
  );
}

/**
 * Nouvelle page : on repart du haut. Retour en arrière : on retrouve sa position dans la liste.
 * Chaque entrée d'historique reçoit un numéro ; une entrée déjà numérotée est un retour.
 */
const scrollByEntry = new Map<number, { path: string; y: number }>();
let lastEntry = 0;

export function useScrollRestoration(path: string) {
  // Toute nouvelle adresse (même un simple ?plat=) doit recevoir son numéro d'entrée.
  const hash = useSyncExternalStore(subscribe, snapshot, () => "#/");
  const prevPath = useRef<string | null>(null);

  useLayoutEffect(() => {
    let idx = window.history.state?.idx as number | undefined;
    const isReturn = idx !== undefined;
    if (idx === undefined) {
      idx = ++lastEntry;
      window.history.replaceState({ ...window.history.state, idx }, "");
    }
    lastEntry = Math.max(lastEntry, idx);
    const entry = idx;
    let frame = 0;
    // La page ne change pas (fiche plat ouverte ou fermée) : on ne touche pas au défilement.
    if (prevPath.current !== path) {
      const saved = isReturn ? scrollByEntry.get(entry) : undefined;
      const target = saved?.path === path ? saved.y : 0;
      window.scrollTo({ top: target, behavior: "instant" });
      frame = requestAnimationFrame(() => window.scrollTo({ top: target, behavior: "instant" }));
      prevPath.current = path;
    }
    const remember = () => {
      // Pendant un changement de page, on n'écrase pas la position de l'ancienne.
      if (parseHash(window.location.hash).path === path) scrollByEntry.set(entry, { path, y: window.scrollY });
    };
    remember();
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", remember);
    };
  }, [path, hash]);
}
