import {
  createContext, useCallback, useContext, useEffect, useId, useRef, useState,
  type ButtonHTMLAttributes, type PointerEvent as ReactPointerEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from "react";
import { AlertTriangle, Check, ImageOff, Star, X } from "./icons";
import clsx from "clsx";
import { useBackClose, useFocusTrap } from "../lib/ux";
import { cachedPhotoDims, rememberPhotoDims, DEFAULT_PHOTO_RATIO } from "../lib/photoRatio";

/* ---------- Logo ---------- */
export function Logo({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const s = size === "lg" ? "text-3xl" : size === "sm" ? "text-lg" : "text-xl";
  return (
    <span className={clsx("font-logo tracking-[-0.03em] leading-none text-ink", s, className)} aria-label="Où Manger">
      Où Manger<span className="text-brand-ink">.</span>
    </span>
  );
}

/* ---------- Boutons ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "dark" | "outline" | "ghost" | "danger";
  size?: "sm" | "md";
  full?: boolean;
  loading?: boolean;
};
export function Button({ variant = "primary", size = "md", full, loading, className, children, disabled, ...rest }: BtnProps) {
  const v = {
    primary: "jeton bg-brand text-white hover:bg-brand-deep",
    dark: "jeton jeton-doux bg-sand text-ink hover:bg-sand/80",
    outline: "jeton jeton-doux border border-brand/45 bg-brand/10 text-ink hover:bg-brand/20",
    ghost: "text-ink hover:bg-sand/70",
    danger: "jeton bg-mango text-white hover:opacity-90",
  }[variant];
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={clsx(
        "juicy inline-flex items-center justify-center gap-2.5 rounded-full font-bold disabled:opacity-50 disabled:pointer-events-none",
        // Les deux tailles restent ≥ 44 px de haut : cible tactile minimale (loi de Fitts).
        // Règle 94 : CTA principal 48 px, boutons secondaires 44 px.
        size === "sm" ? "h-11 px-3 text-[13px]" : variant === "primary" ? "h-12 px-4 text-[14px]" : "h-11 px-4 text-[14px]",
        full && "w-full", v, className
      )}
    >
      {loading && <span className="size-4 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function IconButton({ label, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button aria-label={label} title={label} {...rest}
      className={clsx("juicy goutte inline-flex size-11 items-center justify-center bg-sand hover:bg-sand/70", className)}>
      {children}
    </button>
  );
}

/* ---------- Chips ---------- */
export function Chip({ active, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      aria-pressed={active}
      {...rest}
      className={clsx(
        "juicy inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold",
        active ? "border-brand bg-brand/15 text-ink" : "border-line bg-surface text-ink hover:border-brand/50",
        className
      )}
    >
      {children}
    </button>
  );
}

/* ---------- Switch ---------- */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch" aria-checked={checked} aria-label={label} type="button"
      onClick={() => onChange(!checked)}
      className="juicy flex h-11 w-12 shrink-0 items-center"
    >
      <span className={clsx("relative block h-7 w-12 rounded-full border transition-colors", checked ? "border-brand-deep bg-brand-deep" : "border-line bg-sand")}>
        <span className={clsx("absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform", checked && "translate-x-5")} />
      </span>
    </button>
  );
}

/* ---------- Champs ---------- */
const inputCls = "w-full rounded-[8px] border border-line bg-surface px-3 text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink";

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p className="text-xs font-medium text-closed-ink" role="alert">{error}</p>}
    </div>
  );
}
export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx(inputCls, "h-11", props.className)} />;
}
export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={clsx(inputCls, "py-2.5 min-h-24 resize-none", props.className)} />;
}
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={clsx(inputCls, "h-11 appearance-none bg-[length:12px] pr-8", props.className)} />;
}

/* ---------- Étoiles ---------- */
export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value.toFixed(1).replace(".0", "").replace(".", ",")} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? "fill-star text-star" : "text-ink/20"} />
      ))}
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Note" className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} sur 5`} onClick={() => onChange(i)}
          className="flex size-11 items-center justify-center active:scale-90 transition-transform">
          <Star size={30} className={i <= value ? "fill-star text-star" : "text-ink/25"} />
        </button>
      ))}
    </div>
  );
}

/* ---------- Image avec squelette et repli ---------- */
/** Par défaut « contain » : la photo entière s'affiche, jamais étirée ni coupée
 *  par le cadre (les cadres restent en fond sable). « cover » seulement pour
 *  les couvertures de boutique, où le remplissage est voulu. */
export function Img({ src, alt, className, fallbackLabel, feed = false, fit = "contain", ambient = false, ratio, focal, priority = false }: { src?: string; alt: string; className?: string; fallbackLabel?: string; feed?: boolean; fit?: "contain" | "cover"; ambient?: boolean; /** Ratio naturel (largeur/hauteur) connu d'avance : reserve la vraie hauteur, aucun saut au chargement. */ ratio?: number; /** Point focal en % : privilegie cette zone quand le cadre recadre. */ focal?: { x: number; y: number }; priority?: boolean }) {
  // L'état est lié à l'URL : changer de plat ne doit pas repeindre l'ancienne
  // image puis repasser par le squelette après le rendu.
  const [loadedSrc, setLoadedSrc] = useState<string | undefined>(undefined);
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const [measured, setMeasured] = useState<{ src: string; ratio: number } | undefined>(undefined);
  const state = !src ? "error" : failedSrc === src ? "error" : loadedSrc === src ? "ok" : "loading";
  // Priority : ratio fourni > mesure deja connue (cache) > mesure de cette
  // session > defaut 4/3. Avant le premier chargement d'une photo legacy,
  // la hauteur reservee est donc approximative une seule fois, puis exacte.
  const cached = !ratio && src ? cachedPhotoDims(src) : undefined;
  const effectiveRatio = ratio ?? (cached ? cached.width / cached.height : undefined) ?? (measured && measured.src === src ? measured.ratio : undefined) ?? DEFAULT_PHOTO_RATIO;
  return (
    <div className={clsx("relative overflow-hidden bg-sand", className)} style={{ aspectRatio: effectiveRatio }}>
      {ambient && fit === "contain" && src && state !== "error" && (
        // Fond ambiant : la meme photo floue en plein cadre derriere la photo
        // entiere et nette — remplit l'ecran sans zoomer ni couper le plat.
        <img
          src={src} alt="" aria-hidden="true" loading="lazy" decoding="async"
          className="absolute inset-0 size-full object-cover"
          style={{ filter: "blur(24px) brightness(0.55) saturate(1.15)", transform: "scale(1.25)" }}
        />
      )}
      {src && state !== "error" && (
        <img
          src={src} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async"
          // Style direct (pas seulement la classe) : la regle CSS generee ne doit
          // jamais manquer, sinon le navigateur etire la photo pour remplir le cadre.
          style={{ objectFit: fit, objectPosition: focal ? `${focal.x}% ${focal.y}%` : undefined, aspectRatio: effectiveRatio }}
          onLoad={(e) => {
            setLoadedSrc(src); setFailedSrc(undefined);
            const nw = e.currentTarget.naturalWidth, nh = e.currentTarget.naturalHeight;
            if (nw > 0 && nh > 0) {
              rememberPhotoDims(src, nw, nh);
              if (!ratio) setMeasured({ src, ratio: nw / nh });
            }
          }}
          onError={() => { setFailedSrc(src); setLoadedSrc(undefined); }}
          className={clsx(
            "absolute inset-0 size-full",
            fit === "cover" ? "object-cover" : "object-contain",
            feed ? "opacity-100" : clsx("transition-opacity duration-300", state === "ok" ? "opacity-100" : "opacity-0")
          )}
        />
      )}
      {!feed && state !== "error" && (
        <div
          className={clsx("skeleton absolute inset-0", state === "ok" && "skeleton-loaded")}
          aria-hidden
        />
      )}
      {state === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-sand text-muted">
          <ImageOff size={22} strokeWidth={1.6} />
          <span className="px-3 text-center text-xs font-medium">{fallbackLabel ?? "Photo à venir"}</span>
        </div>
      )}
    </div>
  );
}

/* ---------- États vides / erreurs ---------- */
export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-[8px] border border-line bg-surface p-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-[6px] border border-line bg-bg text-ink">{icon}</div>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-[17px] font-bold leading-snug">{title}</h3>
        {text && <p className="mt-0.5 text-[13.5px] text-muted">{text}</p>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}

export function ErrorNotice({ title, text, onRetry }: { title: string; text: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-[8px] border border-closed-ink/40 bg-closed-bg p-3.5">
      <AlertTriangle className="mt-0.5 shrink-0 text-closed-ink" size={18} />
      <div className="flex-1 text-sm">
        <p className="font-semibold text-closed-ink">{title}</p>
        <p className="mt-0.5 text-ink/85">{text}</p>
        {onRetry && <button onClick={onRetry} className="mt-2 font-semibold underline underline-offset-2">Réessayer</button>}
      </div>
    </div>
  );
}

/* ---------- Feuille modale ---------- */
export function Sheet({ open, onClose, title, ariaLabel, children, wide, routed, full }: { open: boolean; onClose: () => void; title?: string; /** Nom accessible lorsque le panneau n'a pas de titre visible. */ ariaLabel?: string; children: ReactNode; wide?: boolean; /** Panneau déjà lié à l'adresse : le retour le ferme sans aide. */ routed?: boolean; /** Plein écran sur téléphone. */ full?: boolean }) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useBackClose(open && !routed, onClose);
  useFocusTrap(ref, open);
  const drag = useRef<number | null>(null);
  const onDragStart = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse" || (e.target as HTMLElement).closest("button")) return;
    drag.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDragMove = (e: ReactPointerEvent) => {
    if (drag.current === null || !ref.current) return;
    ref.current.style.transform = `translateY(${Math.max(0, e.clientY - drag.current)}px)`;
  };
  const onDragEnd = (e: ReactPointerEvent) => {
    if (drag.current === null || !ref.current) return;
    const dy = e.clientY - drag.current;
    drag.current = null;
    if (dy > 90 && e.type === "pointerup") { closeRef.current(); return; }
    // Retour élastique, puis on retire le transform (il piégerait les éléments fixes).
    ref.current.style.transition = "transform .25s cubic-bezier(.34,1.56,.64,1)";
    ref.current.style.transform = "";
    setTimeout(() => { if (ref.current) ref.current.style.transition = ""; }, 260);
  };
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", onKey);
    if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <div className="anim-fade absolute inset-0 bg-[rgba(41,37,34,0.78)]" onClick={onClose} aria-hidden />
      <div
        ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : ariaLabel}
        className={clsx("anim-sheet relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-ink/20 bg-bg focus-visible:outline-none md:rounded-[8px]", wide ? "md:max-w-3xl" : "md:max-w-lg", full && "!h-[100dvh] !max-h-none !rounded-t-none border-0 md:!h-auto md:!max-h-[92dvh] md:!rounded-[8px] md:border")}
      >
        {title && (
          <div
            onPointerDown={onDragStart} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerCancel={onDragEnd}
            className="relative flex touch-none items-center justify-between border-b border-line bg-surface px-4 pb-3 pt-4 md:touch-auto md:pt-3"
          >
            <span aria-hidden className="absolute left-1/2 top-1.5 h-1 w-10 -translate-x-1/2 rounded-full bg-muted/50 md:hidden" />
            <h2 id={titleId} className="font-display text-lg font-bold">{title}</h2>
            <IconButton label="Fermer" onClick={onClose}><X size={18} /></IconButton>
          </div>
        )}
        <div className="overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Toasts ---------- */
interface ToastAction { label: string; run: () => void }
interface ToastItem { id: number; text: string; tone: "ok" | "error"; action?: ToastAction }
const ToastCtx = createContext<(text: string, tone?: "ok" | "error", action?: ToastAction) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((text: string, tone: "ok" | "error" = "ok", action?: ToastAction) => {
    const id = Date.now() + Math.random();
    setItems((l) => [...l.slice(-2), { id, text, tone, action }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), action ? 6000 : 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={clsx("anim-rise pointer-events-auto flex max-w-sm items-center gap-2 rounded-[6px] border px-3.5 py-2 text-[13px] font-semibold", t.tone === "ok" ? "border-gombo bg-surface text-ink" : "border-closed-ink bg-closed-bg text-ink")}>
            {t.tone === "ok" ? <Check size={15} /> : <AlertTriangle size={15} />}
            {t.text}
            {t.action && (
              <button
                type="button"
                onClick={() => { t.action?.run(); setItems((l) => l.filter((x) => x.id !== t.id)); }}
                className="-my-2 -mr-2 ml-1 h-11 shrink-0 rounded-[6px] px-2.5 text-[13px] font-extrabold text-brand-ink underline underline-offset-2"
              >{t.action.label}</button>
            )}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Divers ---------- */
export function SectionTitle({ kicker, children, right }: { kicker?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        {kicker && <p className="mb-0.5 text-[12px] font-semibold text-brand-ink">{kicker}</p>}
        <h2 className="font-display text-xl font-bold leading-tight tracking-[-0.02em]">{children}</h2>
      </div>
      {right}
    </div>
  );
}

export function Tag({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "leaf" | "brick" | "orange"; className?: string }) {
  const t = {
    neutral: "bg-sand text-ink",
    leaf: "bg-gombo-bg text-gombo",
    brick: "bg-closed-bg text-closed-ink",
    orange: "bg-warn-bg text-warn-ink",
  }[tone];
  return <span className={clsx("inline-flex items-center gap-1 rounded-[4px] px-1.5 py-0.5 text-[11px] font-semibold", t, className)}>{children}</span>;
}
