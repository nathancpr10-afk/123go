import { useEffect, useRef, type RefObject } from "react";

/**
 * Le bouton « retour » du téléphone ferme le panneau ouvert au lieu de changer de page.
 * Une entrée d'historique est ajoutée à l'ouverture, puis retirée à la fermeture.
 */
let overlaySeq = 0;
export function useBackClose(open: boolean, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const idRef = useRef(0);
  const liveRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    if (!idRef.current) idRef.current = ++overlaySeq;
    const id = idRef.current;
    liveRef.current = true;
    if (window.history.state?.overlay !== id) window.history.pushState({ ...window.history.state, overlay: id }, "");
    const onPop = () => {
      // Seul le panneau du dessus réagit : ceux du dessous ont un identifiant plus petit.
      if ((window.history.state?.overlay ?? 0) < id) closeRef.current();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      liveRef.current = false;
      // Différé : en mode strict l'effet est rejoué, et une navigation peut suivre la fermeture.
      setTimeout(() => {
        if (liveRef.current) return;
        idRef.current = 0;
        if (window.history.state?.overlay === id) window.history.back();
      }, 0);
    };
  }, [open]);
}

/** Garde la navigation au clavier à l'intérieur d'un panneau, puis rend le focus à l'élément d'origine. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, open: boolean) {
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      const box = ref.current;
      if (e.key !== "Tab" || !box) return;
      const items = Array.from(box.querySelectorAll<HTMLElement>('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])'))
        .filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      const inside = box.contains(document.activeElement) && document.activeElement !== box;
      if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [ref, open]);
}

/** Petite vibration de confirmation (ignorée sur les appareils qui ne la proposent pas). */
export function vibrate(ms = 12) {
  try { navigator.vibrate?.(ms); } catch { /* ignore */ }
}

/** Partage natif du téléphone, avec copie du lien après un refus ou un échec. */
export async function shareOrCopy(data: { title: string; text?: string; url: string }): Promise<"shared" | "copied" | "failed"> {
  if (navigator.share) {
    try {
      await navigator.share(data);
      return "shared";
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return "shared";
    }
  }
  try {
    await navigator.clipboard.writeText(data.url);
    return "copied";
  } catch {
    return "failed";
  }
}
