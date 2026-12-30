import { useMemo, useState } from "react";
import { ChefHat, Plus, TriangleAlert } from "../../components/icons";
import { useStore } from "../../store/store";
import { monthlySeries, subscriptionStatus, type Metric } from "../../lib/selectors";
import { Button } from "../../components/ui";
import { Link, navigate, useRoute } from "../../lib/router";
import { num } from "../../lib/format";
import clsx from "clsx";
import { Img } from "../../components/ui";

const PERF_TABS: { id: Metric; label: string }[] = [
  { id: "views", label: "Vues" },
  { id: "visits", label: "Visites" },
  { id: "directions", label: "Itinéraires" },
  { id: "whatsapp", label: "WhatsApp" },
];

export default function Dashboard() {
  const { db, myVendor } = useStore();
  const { query } = useRoute();
  const [metric, setMetric] = useState<Metric>("views");
  const v = myVendor!;
  const series = useMemo(() => monthlySeries(db, v), [db, v]);
  const dishCount = db.dishes.filter((d) => d.vendorId === v.id && !d.archived).length;
  const sub = subscriptionStatus(v.subscription);
  const cur = series[series.length - 1];
  const prev = series[series.length - 2];
  const curVal = cur.values[metric];
  const prevVal = prev ? prev.values[metric] : 0;
  const max = Math.max(1, ...series.map((s) => s.values[metric]));
  const totalAll = cur.values.views + cur.values.visits + cur.values.directions + cur.values.whatsapp;

  const pctLabel =
    prevVal > 0
      ? `${curVal >= prevVal ? "+" : ""}${Math.round(((curVal - prevVal) / prevVal) * 100)} % vs mois préc.`
      : "Données insuffisantes";

  return (
    <div className="anim-rise space-y-4">
      {query.get("bienvenue") && (
        <div className="rounded-[24px] border border-brand/40 bg-surface p-4 text-ink">
          <p className="font-display text-lg font-bold">Votre boutique est en ligne.</p>
          <p className="mt-0.5 text-[13px] text-muted">Ajoutez votre premier plat maintenant.</p>
          <Button className="mt-3" size="sm" onClick={() => navigate("/pro/plats?ajouter=1")}><Plus size={16} />Ajouter un plat</Button>
        </div>
      )}

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-[20px] border border-line bg-surface p-5">
          <h2 className="font-display text-[16px] font-bold text-ink">Plats les plus vus</h2>
          {(() => {
            const counts = new Map<string, number>();
            db.events.forEach((e) => {
              if (e.vendorId === v.id && e.type === "dish_view" && e.dishId) {
                counts.set(e.dishId, (counts.get(e.dishId) ?? 0) + 1);
              }
            });
            const top = db.dishes
              .filter((d) => d.vendorId === v.id && !d.archived)
              .map((d) => ({ dish: d, views: counts.get(d.id) ?? 0 }))
              .sort((a, b) => b.views - a.views)
              .slice(0, 3);
            if (!top.length) return <p className="mt-2 text-[13px] text-muted">Ajoutez des plats pour suivre les plus consultés.</p>;
            if (!top[0].views) return <p className="mt-2 text-[13px] text-muted">Aucune fiche de plat consultée pour l'instant sur cet appareil.</p>;
            return (
              <ul className="mt-4 space-y-3.5">
                {top.map(({ dish, views }, idx) => {
                  const topViews = Math.max(1, top[0].views);
                  return (
                    <li key={dish.id}>
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="flex min-w-0 items-center gap-2 text-ink/90">
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand/15 text-[11px] font-extrabold text-brand-ink">{idx + 1}</span>
                          <Img src={dish.photo} alt="" className="size-14 shrink-0 rounded-[14px]" fallbackLabel="" />
                          <span className="truncate font-semibold">{dish.name}</span>
                        </span>
                        <span className="shrink-0 font-bold tabular text-muted">{num(views)} vue{views > 1 ? "s" : ""}</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${(views / topViews) * 100}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            );
          })()}
        </div>

        <div className="rounded-[20px] border border-line bg-surface p-5">
          <h2 className="font-display text-[16px] font-bold text-ink">Heure de pointe</h2>
          {(() => {
            const buckets = new Map<number, number>();
            db.events.forEach((e) => {
              if (e.vendorId === v.id && e.ts) {
                const h = new Date(e.ts).getHours();
                buckets.set(h, (buckets.get(h) ?? 0) + 1);
              }
            });
            const best = [...buckets.entries()].sort((a, b) => b[1] - a[1])[0];
            // Seuil minimal : un créneau fort ne se lit pas sur deux ou trois passages.
            if (!best || best[1] < 10) return <p className="mt-2 text-[13px] text-muted">En attente de suffisamment de visites pour calculer le créneau fort.</p>;
            const [hour, count] = best;
            return (
              <div className="mt-4">
                <p className="font-display text-[28px] font-extrabold leading-none tabular text-ink">{String(hour).padStart(2, "0")}h – {String((hour + 1) % 24).padStart(2, "0")}h</p>
                <p className="mt-1 text-[13px] text-muted">{num(count)} interaction{count > 1 ? "s" : ""} enregistrée{count > 1 ? "s" : ""} sur ce créneau.</p>
              </div>
            );
          })()}
        </div>
      </section>

      {sub.status !== "active" && (
        <Link to="/pro/abonnement" className={clsx("flex items-start gap-2.5 rounded-[24px] border p-3.5 text-[13px]", sub.status === "expired" ? "border-closed-ink bg-closed-bg text-ink" : "border-orange bg-warn-bg text-ink")}>
          <TriangleAlert size={18} className="mt-0.5 shrink-0" />
          <span className="flex-1">
            <span className="block font-bold">{sub.status === "expired" ? "Abonnement expiré" : `Expire dans ${sub.daysLeft} jour${sub.daysLeft > 1 ? "s" : ""}`}</span>
            <span className="underline underline-offset-2">Gérer mon abonnement</span>
          </span>
        </Link>
      )}

      {dishCount === 0 && !query.get("bienvenue") && (
        <div className="flex items-center gap-3 rounded-[24px] border border-brand/30 bg-gombo-bg p-3.5">
          <ChefHat size={22} className="shrink-0 text-brand-ink" />
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-bold text-ink">Votre menu est vide</p>
            <p className="text-[12px] text-muted">Ajoutez un plat pour apparaître dans la découverte.</p>
          </div>
          <Button size="sm" onClick={() => navigate("/pro/plats?ajouter=1")}>Ajouter</Button>
        </div>
      )}

      {/* Performance */}
      <section className="overflow-hidden rounded-[20px] border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-2 pt-4">
          <h1 className="font-display text-[18px] font-bold tracking-[-0.01em] text-ink">Performance</h1>
          <div className="flex gap-1 rounded-full bg-sand p-1" role="tablist" aria-label="Indicateur">
            {PERF_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={metric === t.id}
                onClick={() => setMetric(t.id)}
                className={clsx(
                  "min-h-11 rounded-full px-3.5 text-[12px] font-bold transition-colors",
                  metric === t.id
                    ? "bg-brand text-white"
                    : "text-muted hover:text-ink"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {v.isDemo && (
          <p className="mx-5 mt-1 flex items-start gap-2 rounded-[10px] bg-warn-bg px-3 py-2 text-[12.5px] font-medium text-warn-ink">
            <TriangleAlert size={15} className="mt-px shrink-0" aria-hidden />
            Chiffres de démonstration : ils illustrent l'écran et ne viennent pas de vraies visites.
          </p>
        )}

        <div className="px-5 pb-5 pt-3">
          <div className="flex flex-wrap items-end gap-3">
            <p className="text-[44px] font-bold leading-none tracking-[-0.03em] tabular text-ink">{num(curVal)}</p>
            <span
              className={clsx(
                "mb-1 inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-bold tabular",
                prevVal > 0
                  ? curVal >= prevVal
                    ? "bg-gombo-bg text-gombo"
                    : "bg-closed-bg text-closed-ink"
                  : "bg-sand text-muted"
              )}
            >
              {prevVal > 0 ? (curVal >= prevVal ? `↗ ${pctLabel}` : `↘ ${pctLabel}`) : pctLabel}
            </span>
          </div>

          {totalAll === 0 ? (
            <p className="mt-3 text-[13px] text-muted">Pas encore d'activité enregistrée. Partagez le lien de votre boutique pour démarrer.</p>
          ) : (
            <div className="mt-6 flex h-44 items-end gap-2.5" role="img" aria-label={`Évolution mensuelle : ${metric}`}>
              {series.map((p) => {
                const val = p.values[metric];
                return (
                  <div key={p.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <span className={clsx("text-[11px] font-bold tabular", p.current ? "text-ink" : "text-muted")}>{num(val)}</span>
                    <div
                      className={clsx(
                        "w-full max-w-[40px] rounded-t-[10px] rounded-b-[4px] transition-[height] duration-300",
                        p.current
                          ? "bg-brand"
                          : "bg-line"
                      )}
                      style={{ height: `${Math.max(val ? 8 : 3, (val / max) * 100)}%`, minHeight: 4 }}
                    />
                    <span className={clsx("text-[11px] font-bold capitalize", p.current ? "text-brand-ink" : "text-muted")}>{p.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
