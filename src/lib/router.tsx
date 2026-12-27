import { useEffect, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react";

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
  if (opts.replace) window.history.replaceState(null, "", target);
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

export function useScrollTopOnPath(path: string) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [path]);
}
