import { useState } from "react";
import { Clock, Heart, MapPin } from "../../components/icons";
import { useStore } from "../../store/store";
import { useCatalog } from "../../lib/catalog";
import { DishCard } from "../../components/DishCard";
import { Button, EmptyState } from "../../components/ui";
import clsx from "clsx";
import { navigate } from "../../lib/router";
import { isPublic } from "../../lib/selectors";
import { StatusDot, VendorAvatar } from "../../components/shared";
import { categoryLabel } from "../../data/categories";

export default function Favorites() {
  const { favorites, db } = useStore();
  const catalog = useCatalog();
  const [tab, setTab] = useState<"dishes" | "vendors">("dishes");
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("ou-manger:recent") ?? "[]"); } catch { return []; }
  });
  const recent = recentIds
    .map((id) => catalog.find((c) => c.dish.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
  const clearRecent = () => {
    setRecentIds([]);
    try { localStorage.removeItem("ou-manger:recent"); } catch { /* ignore */ }
  };
  const dishes = catalog.filter((c) => favorites.dishes.includes(c.dish.id));
  const vendors = db.vendors.filter((v) => favorites.vendors.includes(v.id) && isPublic(v));

  return (
    <div className="anim-rise mx-auto max-w-6xl px-4 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.02em]">Mes favoris</h1>
      <div role="tablist" aria-label="Type de favoris" className="mt-4 grid max-w-sm grid-cols-2 gap-1 rounded-full bg-sand p-1">
        {([["dishes", `Plats (${dishes.length})`], ["vendors", `Vendeurs (${vendors.length})`]] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={clsx("flex h-11 items-center justify-center rounded-full text-[14px] font-bold transition-colors", tab === id ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink")}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "dishes" ? (
          dishes.length === 0 ? (
            <EmptyState icon={<Heart size={26} />} title="Pas encore de plat favori" text="Touchez le cœur d'un plat pour le retrouver ici, même sans connexion." action={<Button onClick={() => navigate("/")}>Découvrir des plats</Button>} />
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">{dishes.map((i) => <DishCard key={i.dish.id} item={i} />)}</div>
          )
        ) : vendors.length === 0 ? (
          <EmptyState icon={<Heart size={26} />} title="Aucun vendeur en favori" text="Ouvrez une boutique et touchez le cœur pour la suivre." action={<Button onClick={() => navigate("/")}>Voir les vendeurs</Button>} />
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {vendors.map((v) => (
              <li key={v.id}>
                <button onClick={() => navigate(`/vendeur/${v.id}`)} className="flex w-full items-center gap-3 rounded-[8px] border border-line bg-surface p-3 text-left transition-colors hover:border-ink active:scale-[0.99]">
                  <VendorAvatar vendor={v} size={52} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 font-display text-lg font-bold">{v.name}</span>
                    <span className="block text-[13px] text-muted">{categoryLabel(v.category)}</span>
                    <span className="mt-0.5 flex items-center gap-2 text-[13px] text-muted"><MapPin size={12} />{v.quartier}<StatusDot vendor={v} short /></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <section className="mt-10 border-t border-line pt-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Récemment consultés</h2>
          {recent.length > 0 && (
            <button onClick={clearRecent} className="text-[13px] font-semibold text-muted hover:text-ink underline underline-offset-2">
              Effacer
            </button>
          )}
        </div>
        {recent.length === 0 ? (
          <EmptyState icon={<Clock size={20} />} title="Aucun plat consulté récemment" text="Ouvrez la fiche d'un plat pour le retrouver ici." />
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
            {recent.map((i) => <DishCard key={i.dish.id} item={i} />)}
          </div>
        )}
      </section>
    </div>
  );
}
