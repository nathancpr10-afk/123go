import { Heart, BadgeCheck } from "./icons";
import clsx from "clsx";
import type { Vendor } from "../lib/types";
import { openStatus } from "../lib/hours";
import { Img } from "./ui";

export function VendorAvatar({ vendor, size = 44, className }: { vendor: Pick<Vendor, "name" | "avatar" | "color">; size?: number; className?: string }) {
  if (vendor.avatar) {
    return <img src={vendor.avatar} alt="" style={{ width: size, height: size }} className={clsx("shrink-0 rounded-[6px] border border-line object-cover", className)} />;
  }
  return (
    <span
      aria-hidden style={{ width: size, height: size, background: vendor.color, fontSize: size * 0.44 }}
      className={clsx("font-logo flex shrink-0 items-center justify-center rounded-[6px] text-white", className)}
    >
      {vendor.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

export function StatusDot({ vendor, short }: { vendor: Pick<Vendor, "hours" | "forceClosed">; short?: boolean }) {
  const s = openStatus(vendor);
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-[4px] px-1.5 py-0.5 text-[11px] font-semibold",
        s.open ? "bg-gombo-bg text-gombo" : "bg-closed-bg text-closed-ink"
      )}
    >
      <span className={clsx("size-1.5 rounded-full", s.open ? "bg-gombo" : "bg-closed-ink")} aria-hidden />
      {short ? (s.open ? "Ouvert" : "Fermé") : s.label}
    </span>
  );
}

export function Verified({ className }: { className?: string }) {
  return <BadgeCheck size={15} className={clsx("fill-sahel text-white", className)} aria-label="Maquis vérifié" />;
}

export function FavButton({ active, onClick, label, className, pop }: { active: boolean; onClick: () => void; label: string; className?: string; pop?: boolean }) {
  return (
    <button
      type="button" aria-pressed={active} aria-label={active ? `Retirer des favoris : ${label}` : `Ajouter aux favoris : ${label}`}
      onClick={(e) => { e.stopPropagation(); e.preventDefault(); onClick(); }}
      className={clsx("goutte flex size-11 items-center justify-center rounded-full border border-white/20 bg-[#0A0806]/80 text-white transition-transform active:scale-90", className)}
    >
      <Heart key={String(active)} size={16} className={clsx(active ? "fill-piment text-piment" : "text-ink", active && pop !== false && "anim-pop")} />
    </button>
  );
}

export { Img };
