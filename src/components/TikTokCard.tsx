import { MapPin, Star } from "./icons";
import type { CatalogDish } from "../lib/catalog";
import { fcfa } from "../lib/format";
import { dishCategoryLabel } from "../data/categories";
import { navigate } from "../lib/router";
import { Img } from "./ui";
import { PhotoCarousel } from "./PhotoCarousel";

/**
 * Carte plein écran façon TikTok : une image de fond qui occupe tout
 * l'écran, un dégradé vers le bas, les informations en bas.
 * Clic sur la carte → ouverture de la fiche.
 * Règles du projet : aucun cœur dans le feed (les favoris restent sur la
 * fiche plat), la note en étoiles est à droite, le prix est mis en avant.
 */
function StatusLabel({ item }: { item: CatalogDish }) {
  const base: React.CSSProperties = {
    display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 8,
    padding: "2px 8px", fontSize: 11, fontWeight: 600, color: "#fff",
    backgroundColor: "rgba(0,0,0,.55)", backdropFilter: "blur(4px)",
  };
  if (!item.dish.available) return <span style={base}>Épuisé</span>;
  if (!item.open) return <span style={base}>Fermé</span>;
  return (
    <span style={{ ...base, backgroundColor: "#2D6A4F" }}>
      <span aria-hidden style={{ width: 6, height: 6, borderRadius: 999, backgroundColor: "#fff", display: "inline-block" }} />
      Ouvert
    </span>
  );
}

export function TikTokCard({ item }: { item: CatalogDish }) {
  const { dish, vendor, rating } = item;
  const open = () => navigate(`/?plat=${dish.id}`);
  const photos = dish.photos?.length ? dish.photos : dish.photo ? [dish.photo] : [];
  const catText = dishCategoryLabel(dish);

  return (
    <section
      onClick={open}
      aria-label={dish.name}
      className="relative h-full w-full cursor-pointer overflow-hidden"
      style={{ backgroundColor: "#000000" }}
    >
      {/* Image de fond plein écran, centrée sur le plat (point focal mémorisé) */}
      {photos.length > 1 ? (
        <div className="absolute inset-0" onClick={(e) => e.stopPropagation()}>
          <PhotoCarousel photos={photos} alt={dish.name} feed fit="cover" focal={dish.photoFocal} onTap={open} />
        </div>
      ) : (
        <Img
          src={photos[0]}
          alt={dish.name}
          fallbackLabel={dish.name}
          feed
          fit="cover"
          focal={dish.photoFocal}
          className="absolute inset-0 h-full w-full"
        />
      )}

      {/* Dégradé pour faire ressortir le contenu en bas (lecture sur photo) */}
      <div
        aria-hidden
        style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: "linear-gradient(to top, rgba(0,0,0,.85), rgba(0,0,0,.25) 45%, rgba(0,0,0,.10))",
        }}
      />

      {/* Catégorie en haut à gauche (affichage seul : le glisser reste libre) */}
      <span
        aria-hidden
        style={{
          position: "absolute", left: 16, top: 16, borderRadius: 10, pointerEvents: "none",
          backgroundColor: "rgba(0,0,0,.45)", color: "#fff", padding: "4px 10px",
          fontSize: 12, fontWeight: 600, backdropFilter: "blur(4px)",
        }}
      >
        {dish.customCategory?.trim() ? catText : catText.split(" ")[0]}
      </span>

      {/* Informations en bas. Le conteneur ne capte pas les touches pour
          laisser défiler/glisser la photo ; seuls les boutons sont actifs. */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{ padding: "20px 20px 28px", zIndex: 10, pointerEvents: "none" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <h2 style={{ flex: "1 1 auto", minWidth: 0, margin: 0, fontSize: 22, fontWeight: 800, lineHeight: 1.2, color: "#fff", textShadow: "0 1px 6px rgba(0,0,0,.45)" }}>
            <button
              type="button"
              onClick={open}
              style={{
                display: "block", width: "100%", overflow: "hidden", textOverflow: "ellipsis",
                whiteSpace: "nowrap", textAlign: "left", background: "none", border: "none", padding: 0,
                color: "#fff", fontSize: 22, fontWeight: 800, lineHeight: 1.2, cursor: "pointer", pointerEvents: "auto",
              }}
            >
              {dish.name}
            </button>
          </h2>
          <p style={{ flexShrink: 0, margin: 0, borderRadius: 8, backgroundColor: "#fff", color: "#17191B", padding: "4px 10px", fontSize: 15, fontWeight: 800, pointerEvents: "auto" }}>
            {fcfa(dish.price)}
          </p>
        </div>

        <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 12px", fontSize: 13, color: "rgba(255,255,255,.95)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 600 }}>{vendor.name}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <MapPin size={14} aria-hidden />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {vendor.quartier}{vendor.landmark ? ` · ${vendor.landmark}` : ""}
            </span>
          </span>
        </div>

        <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
          <StatusLabel item={item} />
          {rating.count > 0 && (
            <span
              style={{
                marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 8,
                backgroundColor: "rgba(0,0,0,.45)", color: "#fff", padding: "2px 8px", fontSize: 12,
                fontWeight: 600, backdropFilter: "blur(4px)",
              }}
              aria-label={`Note du vendeur : ${rating.avg.toFixed(1).replace(".0", "").replace(".", ",")} sur 5, ${rating.count} avis`}
            >
              <Star size={11} className="fill-star text-star" aria-hidden />
              {rating.avg.toFixed(1).replace(".0", "").replace(".", ",")}
              <span style={{ fontWeight: 400, color: "rgba(255,255,255,.7)" }}>· {rating.count}</span>
            </span>
          )}
        </div>

        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); e.preventDefault(); open(); }}
            style={{
              height: 40, display: "inline-flex", alignItems: "center", borderRadius: 999, padding: "0 18px",
              fontSize: 13, fontWeight: 700, color: "#fff", backgroundColor: "rgba(255,255,255,.15)",
              border: "1px solid rgba(255,255,255,.6)", backdropFilter: "blur(4px)", cursor: "pointer", pointerEvents: "auto",
            }}
          >
            Voir la fiche
          </button>
        </div>
      </div>
    </section>
  );
}
