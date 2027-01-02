// Anti-robots Cloudflare Turnstile. La clé de site est publique ; la clé secrète
// se colle uniquement dans Supabase (Authentication → Attack Protection).
import { useEffect, useRef } from "react";

const SITE_KEY = "0x4AAAAAAHOHFAy_BtjD8R9S";
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
}
declare global {
  interface Window { turnstile?: TurnstileApi }
}

/** Un jeton ne sert qu'une fois : changer `attempt` redemande une vérification. */
export function Turnstile({ onToken, attempt }: { onToken: (t: string) => void; attempt: number }) {
  const box = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken);
  callback.current = onToken;

  useEffect(() => {
    let id: string | undefined;
    let alive = true;
    const render = () => {
      if (!alive || id || !box.current || !window.turnstile) return;
      id = window.turnstile.render(box.current, {
        sitekey: SITE_KEY,
        language: "fr",
        size: "flexible",
        appearance: "interaction-only",
        callback: (t: string) => callback.current(t),
        "expired-callback": () => callback.current(""),
        "error-callback": () => callback.current(""),
      });
    };
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = SRC;
      script.async = true;
      script.onerror = () => script?.remove();
      document.head.appendChild(script);
    }
    script.addEventListener("load", render);
    render();
    return () => {
      alive = false;
      script?.removeEventListener("load", render);
      callback.current("");
      if (id) window.turnstile?.remove(id);
    };
  }, [attempt]);

  return <div ref={box} />;
}
