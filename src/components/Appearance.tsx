import { useState } from "react";
import clsx from "clsx";
import { getLite, getThemePref, setLite, setThemePref, type ThemePref } from "../lib/theme";
import { Switch } from "./ui";

const THEMES: { id: ThemePref; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "light", label: "Clair" },
  { id: "dark", label: "Sombre" },
];

/** Réglages d'affichage : thème et économie de données. */
export function Appearance() {
  const [theme, setTheme] = useState(getThemePref);
  const [lite, setLiteState] = useState(getLite);
  return (
    <section aria-labelledby="affichage" className="mt-8">
      <h2 id="affichage" className="font-display text-[17px] font-bold">Affichage</h2>
      <div role="radiogroup" aria-label="Thème" className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-sand p-1">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            onClick={() => { setThemePref(t.id); setTheme(t.id); }}
            className={clsx("h-11 rounded-full text-[14px] font-bold transition-colors", theme === t.id ? "bg-surface text-ink shadow-sm" : "text-muted")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold">Économie de données</p>
          <p className="text-[12.5px] text-muted">Moins d'effets, carte sans images de fond.</p>
        </div>
        <Switch checked={lite} onChange={(v) => { setLite(v); setLiteState(v); }} label="Économie de données" />
      </div>
    </section>
  );
}
