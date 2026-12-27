import { useEffect, useMemo, useState } from "react";
import { Camera, ImagePlus, MoreVertical, Pencil, Plus, Star, Trash2, UtensilsCrossed } from "lucide-react";
import { useStore, type DishInput } from "../../store/store";
import type { Dish } from "../../lib/types";
import { Button, EmptyState, Field, Select, Sheet, Switch, Tag, TextArea, TextInput, useToast } from "../../components/ui";
import { Img } from "../../components/shared";
import { CATEGORIES } from "../../data/categories";
import { fcfa } from "../../lib/format";
import { fileToDataUrl } from "../../lib/image";
import { setQuery, useRoute } from "../../lib/router";
import { getSignatureDishId, setDishOrder, setSignatureDishId, sortDishesForVendor } from "../../lib/vendorPrefs";

export default function Dishes() {
  const { db, myVendor, toggleDish, deleteDish, storageError } = useStore();
  const { query } = useRoute();
  const toast = useToast();
  const [editing, setEditing] = useState<Dish | "new" | null>(null);
  const [deleting, setDeleting] = useState<Dish | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const v = myVendor!;
  const sigId = useMemo(() => getSignatureDishId(v.id), [v.id, tick]);
  const dishes = useMemo(
    () => sortDishesForVendor(v.id, db.dishes.filter((d) => d.vendorId === v.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db.dishes, v.id, tick]
  );

  const toggleSignature = (dishId: string) => {
    const next = sigId === dishId ? null : dishId;
    setSignatureDishId(v.id, next);
    setTick((t) => t + 1);
    toast(next ? "Plat défini comme signature" : "Statut signature retiré");
  };

  const reorder = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const fromIdx = dishes.findIndex((d) => d.id === fromId);
    const toIdx = dishes.findIndex((d) => d.id === toId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...dishes];
    const [item] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, item);
    setDishOrder(v.id, next.map((d) => d.id));
    setTick((t) => t + 1);
  };

  useEffect(() => {
    if (query.get("ajouter")) { setEditing("new"); setQuery("ajouter", null, { replace: true }); }
  }, [query]);

  return (
    <div className="anim-rise">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Mes plats</h1>
          <p className="text-sm text-muted">{dishes.length} plat{dishes.length > 1 ? "s" : ""} · {dishes.filter((d) => d.available).length} disponible{dishes.filter((d) => d.available).length > 1 ? "s" : ""}</p>
        </div>
        <Button onClick={() => setEditing("new")}><Plus size={18} />Ajouter</Button>
      </div>

      {storageError && <p role="alert" className="mt-4 rounded-xl bg-brick/10 p-3 text-sm font-medium text-brick">Espace de stockage de l'appareil plein : vos dernières modifications risquent de ne pas être conservées. Supprimez des photos volumineuses.</p>}

      {dishes.length === 0 ? (
        <EmptyState icon={<UtensilsCrossed size={20} />} title="Aucun plat en ligne" text="Ajoute ton premier plat en moins d'une minute." action={<Button size="sm" onClick={() => setEditing("new")}><Plus size={16} />Ajouter un plat</Button>} />
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3">
          {dishes.map((d) => {
            const isSig = d.id === sigId;
            const isDragging = dragId === d.id;
            const isOver = overId === d.id && dragId !== d.id;
            return (
              <li
                key={d.id}
                draggable
                onDragStart={(e) => {
                  setDragId(d.id);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", d.id);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (overId !== d.id) setOverId(d.id);
                }}
                onDragLeave={() => { if (overId === d.id) setOverId(null); }}
                onDrop={(e) => {
                  e.preventDefault();
                  const from = e.dataTransfer.getData("text/plain") || dragId;
                  if (from) reorder(from, d.id);
                  setDragId(null);
                  setOverId(null);
                }}
                onDragEnd={() => { setDragId(null); setOverId(null); }}
                className={`relative flex cursor-grab flex-col overflow-hidden rounded-[14px] border border-line bg-surface transition-colors active:cursor-grabbing ${isDragging ? "opacity-45" : ""} ${isOver ? "ring-2 ring-inset ring-forest" : ""}`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand">
                  {(() => {
                    const list = d.photos?.length ? d.photos : d.photo ? [d.photo] : [];
                    if (list.length > 1) {
                      return (
                        <>
                          <div className="flex h-full w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {list.map((src, i) => (
                              <div key={i} className="h-full w-full shrink-0 snap-center">
                                <Img src={src} alt={`${d.name} ${i + 1}`} className={`h-full w-full ${d.available ? "" : "[&_img]:grayscale"}`} fallbackLabel="Photo" />
                              </div>
                            ))}
                          </div>
                          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-center justify-center gap-1">
                            {list.map((_, i) => (
                              <span key={i} className={`h-1 rounded-full ${i === 0 ? "w-3.5 bg-white" : "w-1 bg-white/45"}`} />
                            ))}
                          </div>
                        </>
                      );
                    }
                    return <Img src={d.photo} alt={d.name} className={`h-full w-full ${d.available ? "" : "[&_img]:grayscale"}`} fallbackLabel="Photo" />;
                  })()}
                  <div className="absolute left-2 top-2">
                    {isSig && <Tag tone="orange">Signature</Tag>}
                  </div>
                  <button
                    type="button"
                    aria-label={`Actions pour ${d.name}`}
                    aria-expanded={menuId === d.id}
                    onClick={() => setMenuId((cur) => (cur === d.id ? null : d.id))}
                    className="absolute right-2 top-2 flex size-10 items-center justify-center rounded-full border border-white/20 bg-[#0A0806]/75 text-white"
                  >
                    <MoreVertical size={16} />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold leading-snug text-ink">{d.name}</p>
                    <p className="text-[13px] font-extrabold text-piment tabular">{fcfa(d.price)}</p>
                  </div>
                  <Switch checked={d.available} onChange={() => { toggleDish(d.id); toast(d.available ? "Plat marqué épuisé" : "Plat disponible"); }} label={`Disponibilité : ${d.name}`} />
                </div>
                <div className="relative shrink-0">
                  {menuId === d.id && (
                    <>
                      <div className="fixed inset-0 z-20" onClick={() => setMenuId(null)} aria-hidden />
                      <div className="fixed left-1/2 top-1/2 z-30 w-56 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[14px] border border-line bg-surface p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.65)]">
                        <button
                          type="button"
                          onClick={() => { setMenuId(null); setEditing(d); }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[13px] font-semibold text-ink hover:bg-sand"
                        >
                          <Pencil size={15} className="text-muted" />
                          Modifier
                        </button>
                        <button
                          type="button"
                          onClick={() => { setMenuId(null); toggleSignature(d.id); }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[13px] font-semibold text-ink hover:bg-sand"
                        >
                          <Star size={15} className={isSig ? "fill-sahel text-sahel" : "text-muted"} />
                          {isSig ? "Retirer la référence" : "Mettre comme référence"}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setMenuId(null); setDeleting(d); }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[13px] font-semibold text-closed-ink hover:bg-closed-bg"
                        >
                          <Trash2 size={15} />
                          Supprimer
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <DishForm key={editing === "new" ? "new" : editing?.id ?? "none"} dish={editing} defaultCategory={v.category} onClose={() => setEditing(null)} />

      <Sheet open={!!deleting} onClose={() => setDeleting(null)} title="Supprimer ce plat ?">
        <div className="p-5">
          <p className="text-[15px]">« {deleting?.name} » sera retiré de votre menu. Cette action est définitive.</p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>Annuler</Button>
            {/* Règle 98 : action destructive en contour rouge, jamais pleine. */}
            <Button variant="outline" className="!border-[#E5484D]/60 !text-[#E5484D] hover:bg-[#2A1214]" onClick={() => { if (deleting) { if (sigId === deleting.id) { setSignatureDishId(v.id, null); setTick((t) => t + 1); } const r = deleteDish(deleting.id); toast(r.ok ? "Plat supprimé" : r.error, r.ok ? "ok" : "error"); } setDeleting(null); }}>Supprimer</Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}

function DishForm({ dish, defaultCategory, onClose }: { dish: Dish | "new" | null; defaultCategory: Dish["category"]; onClose: () => void }) {
  const { saveDish } = useStore();
  const toast = useToast();
  const existing = dish && dish !== "new" ? dish : null;
  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [price, setPrice] = useState(existing ? String(existing.price) : "");
  const [category, setCategory] = useState(existing?.category ?? defaultCategory);
  const [photo, setPhoto] = useState<string | undefined>(existing?.photo);
  const [photos, setPhotos] = useState<string[]>(() => {
    const base = existing?.photos?.length ? existing.photos : existing?.photo ? [existing.photo] : [];
    return base.slice(0, 5);
  });
  const [available, setAvailable] = useState(existing?.available ?? true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const pickMany = async (list: FileList | null) => {
    if (!list?.length) return;
    const room = 5 - photos.length;
    if (room <= 0) return setError("Maximum 5 photos par plat.");
    setBusy(true); setError("");
    try {
      const added = await Promise.all(
        Array.from(list).slice(0, room).map((f) => fileToDataUrl(f, 800, 0.74))
      );
      const next = [...photos, ...added].slice(0, 5);
      setPhotos(next);
      setPhoto(next[0]);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  const removePhoto = (idx: number) => {
    const next = photos.filter((_, i) => i !== idx);
    setPhotos(next);
    setPhoto(next[0]);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const input: DishInput = { name, description, price: Number(price.replace(/\s/g, "")), category, photo: photos[0] ?? photo, photos, available };
    const r = saveDish(existing?.id ?? null, input);
    if (!r.ok) return setError(r.error);
    toast(existing ? "Plat modifié" : "Plat ajouté à votre menu");
    onClose();
  };

  if (!dish) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg md:items-center md:justify-center md:bg-black/80 md:p-4" role="dialog" aria-modal="true">
      <div className="flex h-full w-full flex-col bg-bg md:h-auto md:max-h-[90dvh] md:max-w-lg md:overflow-hidden md:rounded-[14px] md:border md:border-line">
        <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
          <h2 className="font-display text-lg font-extrabold text-ink">{existing ? "Modifier le plat" : "Nouveau plat"}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-sand">×</button>
        </div>
        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" noValidate>
          {/* Règle 39 : 16 px entre deux champs de formulaire. */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {photos.length > 0 ? (
          <div className="space-y-2">
            <div className="relative overflow-hidden rounded-[12px] bg-sand">
              <img src={photos[0]} alt="Photo principale du plat" className="aspect-[16/10] w-full object-cover" />
              <span className="absolute left-2.5 top-2.5 rounded-full border border-white/20 bg-black/75 px-2.5 py-0.5 text-[11px] font-bold text-white">
                {photos.length}/5 photo{photos.length > 1 ? "s" : ""}
              </span>
              {photos.length < 5 && (
                <label className="absolute bottom-2.5 right-2.5 flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3.5 text-[12px] font-bold text-white transition hover:bg-black/90">
                  <Camera size={14} />Ajouter ({photos.length}/5)
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { pickMany(e.target.files); e.target.value = ""; }} />
                </label>
              )}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {photos.map((src, i) => (
                <div key={i} className="relative size-14 shrink-0 overflow-hidden rounded-[8px] border border-line bg-sand">
                  <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    aria-label={`Supprimer photo ${i + 1}`}
                    onClick={() => removePhoto(i)}
                    className="absolute right-0.5 top-0.5 flex size-5 items-center justify-center rounded-full bg-black/80 text-[11px] font-bold text-white"
                  >×</button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <label className="flex h-24 cursor-pointer items-center justify-center gap-3 rounded-[12px] border-[1.5px] border-dashed border-line bg-sand/50 px-4 text-left transition-colors hover:bg-sand">
            <ImagePlus size={24} className="shrink-0 text-orange" />
            <div className="min-w-0">
              <span className="block text-[13.5px] font-semibold text-ink">{busy ? "Traitement des photos…" : "Importer jusqu'à 5 photos"}</span>
              <span className="block text-[11.5px] text-muted">Lumière du jour, plat entier</span>
            </div>
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { pickMany(e.target.files); e.target.value = ""; }} />
          </label>
        )}

        <Field label="Nom du plat" htmlFor="d-name"><TextInput id="d-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Attiéké poisson braisé" autoFocus={!existing} /></Field>
        <div className="space-y-2">
          <Field label="Prix" htmlFor="d-price">
            <div className="relative">
              <TextInput id="d-price" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ""))} placeholder="1500" className="pr-10 tabular font-bold" />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-muted">F</span>
            </div>
          </Field>
          <div className="flex flex-wrap gap-1.5">
            {[500, 1000, 1500, 2000, 2500].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setPrice(String(v))}
                className={`rounded-[8px] border px-2.5 py-1 text-[12px] font-bold tabular transition-colors ${price === String(v) ? "border-ink bg-ink text-bg" : "border-line bg-surface text-ink hover:border-ink/40"}`}
              >
                {v.toLocaleString("fr-FR")} F
              </button>
            ))}
          </div>
        </div>
        <Field label="Rubrique" htmlFor="d-cat">
          <Select id="d-cat" value={category} onChange={(e) => setCategory(e.target.value as Dish["category"])}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.short}</option>)}</Select>
        </Field>
        <Field label="Description (optionnel)" htmlFor="d-desc"><TextArea id="d-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} placeholder="Ex. Riz gras au poulet du jour, carottes et chou." /></Field>
        <div className="flex items-center justify-between rounded-[10px] border border-line bg-surface p-3">
          <p className="text-[14px] font-semibold">Disponible aujourd'hui</p>
          <Switch checked={available} onChange={setAvailable} label="Disponible" />
        </div>
        {error && <p role="alert" className="text-sm font-medium text-closed-ink">{error}</p>}
          </div>
        <div className="shrink-0 border-t border-line bg-surface/95 px-4 pb-5 pt-3">
          <Button type="submit" full disabled={busy}>{existing ? "Enregistrer les modifications" : "Enregistrer le plat"}</Button>
        </div>
      </form>
      </div>
    </div>
  );
}
