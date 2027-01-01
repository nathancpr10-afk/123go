import { useState } from "react";
import { getLite, setLite } from "../lib/theme";
import { Switch } from "./ui";

/** Réglages d'affichage : économie de données. */
export function Appearance() {
  const [lite, setLiteState] = useState(getLite);
  return (
    <section aria-labelledby="affichage" className="mt-8">
      <h2 id="affichage" className="font-display text-[17px] font-bold">Affichage</h2>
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
