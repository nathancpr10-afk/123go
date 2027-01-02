import { useState } from "react";
import { Clock, Heart } from "../../components/icons";
import { useStore } from "../../store/store";
import { useCatalog } from "../../lib/catalog";
import { DishCard } from "../../components/DishCard";
import { Masonry } from "../../components/Masonry";
import { dishPhotoRatio } from "../../lib/photoRatio";
import { Button, EmptyState } from "../../components/ui";
import { navigate } from "../../lib/router";

export default function Favorites() {
  const { favorites } = useStore();
  const catalog = useCatalog();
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

  return (
    <div className="anim-rise mx-auto max-w-6xl px-4 pb-10 pt-6 md:pt-10">
      <h1 className="verre-texte font-display text-4xl font-extrabold tracking-[-0.02em]">Mes favoris</h1>
      <div className="mt-6">
        {dishes.length === 0 ? (
          <EmptyState icon={<Heart size={26} />} title="Pas encore de favori" text="Touche le cœur sur un plat qui te fait envie : tu le retrouveras ici en un clin d'œil, même sans connexion." action={<Button onClick={() => navigate("/")}>Trouver mon prochain plat</Button>} />
        ) : (
          <Masonry items={dishes} heights={dishes.map((i) => 1 / dishPhotoRatio(i.dish) + 0.34)} renderItem={(i) => <DishCard item={i} />} />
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
          <EmptyState icon={<Clock size={20} />} title="Rien ici pour l'instant" text="Ouvre la fiche d'un plat qui te fait envie : il apparaîtra ici, prêt à être retrouvé." />
        ) : (
          <Masonry items={recent} heights={recent.map((i) => 1 / dishPhotoRatio(i.dish) + 0.34)} renderItem={(i) => <DishCard item={i} />} />
        )}
      </section>
    </div>
  );
}
