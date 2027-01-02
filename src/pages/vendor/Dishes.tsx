import { useEffect, useMemo, useRef, useState } from "react";
import { Archive, Camera, ImagePlus, MoreVertical, Pencil, Plus, RotateCcw, Star, Trash2, UtensilsCrossed, X } from "../../components/icons";
import { useStore, type DishInput } from "../../store/store";
import type { Dish } from "../../lib/types";
import { Button, EmptyState, Field, Select, Sheet, Switch, Tag, TextArea, TextInput, useToast } from "../../components/ui";
import { Img } from "../../components/shared";
import { CATEGORIES, isReservedCategoryLabel } from "../../data/categories";
import { fcfa } from "../../lib/format";
import { fileToPhoto } from "../../lib/image";
import { dishPhotoRatio } from "../../lib/photoRatio";
import { setQuery, useRoute } from "../../lib/router";
import { useBackClose, useFocusTrap } from "../../lib/ux";
import { getSignatureDishId, setDishOrder, setSignatureDishId, sortDishesForVendor } from "../../lib/vendorPrefs";

export default function Dishes() {
  const { db, myVendor, toggleDish, archiveDish, deleteDish, restoreDish, storageError } = useStore();
  const { query } = useRoute();
  const toast = useToast();
  const [editing, setEditing] = useState<Dish | "new" | null>(null);
  const [deleting, setDeleting] = useState<Dish | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const v = myVendor!;
  const allDishes = useMemo(
    () => sortDishesForVendor(v.id, db.dishes.filter((d) => d.vendorId === v.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db.dishes, v.id, tick]
  );
  const dishes = allDishes.filter((d) => !d.archived);
  const archivedDishes = allDishes.filter((d) => d.archived);
  // Sans préférence, le premier plat visible est la signature par défaut.
  const sigId = getSignatureDishId(v.id, dishes[0]?.id);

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

  useBackClose(!!menuId, () => setMenuId(null));

  const remove = (dish: Dish) => {
    const wasSig = sigId === dish.id;
    const r = deleteDish(dish.id);
    if (!r.ok) { toast(r.error, "error"); return; }
    if (wasSig) { setSignatureDishId(v.id, null); setTick((t) => t + 1); }
    toast("Plat supprimé", "ok", {
      label: "Annuler",
      run: () => {
        const back = restoreDish(dish);
        if (!back.ok) { toast(back.error, "error"); return; }
        if (wasSig) setSignatureDishId(v.id, dish.id);
        setTick((t) => t + 1);
      },
    });
  };

  const archive = (dish: Dish) => {
    const wasSig = sigId === dish.id;
    const r = archiveDish(dish.id, true);
    if (!r.ok) { toast(r.error, "error"); return; }
    if (wasSig) { setSignatureDishId(v.id, null); setTick((t) => t + 1); }
    toast("Plat archivé", "ok", {
      label: "Annuler",
      run: () => {
        const back = archiveDish(dish.id, false);
        if (!back.ok) { toast(back.error, "error"); return; }
        if (wasSig) setSignatureDishId(v.id, dish.id);
        setTick((t) => t + 1);
      },
    });
  };

  const restoreArchived = (dish: Dish) => {
    const r = archiveDish(dish.id, false);
    if (!r.ok) { toast(r.error, "error"); return; }
    setTick((t) => t + 1);
    toast("Plat restauré dans le menu");
  };

  useEffect(() => {
    if (!menuId) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuId(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuId]);

  useEffect(() => {
    if (query.get("ajouter")) { setEditing("new"); setQuery("ajouter", null, { replace: true }); }
  }, [query]);

  return (
    <div className="anim-rise vendor-menu">
      <h1 className="verre-texte vendor-menu-title font-display text-3xl font-extrabold">Mon menu</h1>
      <Button className="vendor-add-fab" onClick={() => setEditing("new")}><Plus size={18} />Ajouter</Button>

      {storageError && <p role="alert" className="mt-4 rounded-xl bg-closed-bg p-3 text-sm font-medium text-closed-ink">La dernière modification n'a pas pu être enregistrée en ligne. Vérifiez votre connexion, puis réessayez.</p>}

      {dishes.length === 0 ? (
        <EmptyState icon={<UtensilsCrossed size={20} />} title="Aucun plat en ligne" text="Ajoutez votre premier plat en moins d'une minute avec le bouton Ajouter." />
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3" aria-label="Liste de vos plats, glissez pour réordonner">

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
                className={`relative min-w-0 rounded-[16px] transition-colors ${isDragging ? "opacity-45" : ""} ${isOver ? "ring-2 ring-brand" : ""}`}
              >
                <button type="button" onClick={() => setEditing(d)} aria-label={`Modifier ${d.name}`} className="group block w-full text-left">
                  <div className="relative w-full overflow-hidden rounded-[12px] bg-sand md:rounded-[16px]">
                    <Img src={d.photos?.[0] ?? d.photo} alt={d.name} ratio={dishPhotoRatio(d)} focal={d.photoFocal} className={`h-full w-full ${d.available ? "" : "[&_img]:grayscale"}`} fallbackLabel="Photo" />
                    {isSig && <Tag tone="orange" className="absolute left-2 top-2">Signature</Tag>}
                  </div>
                  <p className="font-display mt-2.5 truncate text-[15px] font-bold leading-snug text-ink">{d.name}</p>
                  <p className="tabular mt-0.5 text-[15px] font-bold text-price">{fcfa(d.price)}</p>
                </button>
                <button
                  type="button"
                  aria-label={`Actions pour ${d.name}`}
                  aria-expanded={menuId === d.id}
                  onClick={() => setMenuId((cur) => (cur === d.id ? null : d.id))}
                  className="goutte absolute right-2 top-2 flex size-11 items-center justify-center glass-photo text-white"
                >
                  <MoreVertical size={20} />
                </button>
                <div className="mt-1 flex min-h-11 items-center gap-2">
                  <Switch checked={d.available} onChange={() => { toggleDish(d.id); toast(d.available ? "Plat marqué épuisé" : "Plat disponible"); }} label={`Disponibilité : ${d.name}`} />
                  <span className={`text-[13px] font-bold ${d.available ? "text-gombo" : "text-muted"}`}>{d.available ? "Disponible" : "Épuisé"}</span>
                </div>
                <div className="relative shrink-0">
                  {menuId === d.id && (
                    <>
                      <div className="fixed inset-0 z-40 bg-black/60" onClick={() => setMenuId(null)} aria-hidden />
                      <div role="menu" aria-label={`Actions pour ${d.name}`} className="fixed inset-x-0 bottom-0 z-50 rounded-t-[24px] border-t border-line bg-surface px-4 pb-6 pt-3 shadow-[0_-18px_40px_rgba(0,0,0,0.5)] md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:w-80 md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[20px] md:border">
                        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line md:hidden" aria-hidden />
                        <p className="truncate px-1 pb-2 text-[13px] font-bold text-muted">{d.name}</p>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => { setMenuId(null); setEditing(d); }}
                          className="flex min-h-14 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] font-bold text-ink hover:bg-sand"
                        >
                          <span className="flex size-9 items-center justify-center rounded-[10px] bg-sand text-muted"><Pencil size={16} aria-hidden /></span>
                          Modifier le plat
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => { setMenuId(null); toggleSignature(d.id); }}
                          className="flex min-h-14 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] font-bold text-ink hover:bg-sand"
                        >
                          <span className="flex size-9 items-center justify-center rounded-[10px] bg-sand text-muted"><Star size={16} aria-hidden className={isSig ? "fill-star text-star" : ""} /></span>
                          {isSig ? "Retirer la signature" : "Mettre en signature"}
                        </button>
                        {dishes[0]?.id !== d.id && (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => { setMenuId(null); reorder(d.id, dishes[0].id); toast("Plat placé en tête du menu"); }}
                            className="flex min-h-14 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] font-bold text-ink hover:bg-sand"
                          >
                            <span className="flex size-9 items-center justify-center rounded-[10px] bg-sand text-muted"><UtensilsCrossed size={16} aria-hidden /></span>
                            Mettre en tête du menu
                          </button>
                        )}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => { setMenuId(null); archive(d); }}
                          className="flex min-h-14 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] font-bold text-ink hover:bg-sand"
                        >
                          <span className="flex size-9 items-center justify-center rounded-[10px] bg-sand text-muted"><Archive size={16} aria-hidden /></span>
                          Archiver le plat
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => { setMenuId(null); setDeleting(d); }}
                          className="flex min-h-14 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] font-bold text-danger hover:bg-closed-bg"
                        >
                          <span className="flex size-9 items-center justify-center rounded-[10px] bg-closed-bg text-danger"><Trash2 size={16} aria-hidden /></span>
                          Supprimer le plat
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

      {archivedDishes.length > 0 && (
        <section className="mt-8 border-t border-line pt-5" aria-label="Plats archivés">
          <h2 className="font-display text-[17px] font-bold text-ink">Archivés ({archivedDishes.length})</h2>
          <ul className="mt-3 space-y-2">
            {archivedDishes.map((d) => (
              <li key={d.id} className="flex min-h-16 items-center gap-3 rounded-[14px] border border-line bg-surface p-2.5">
                <Img src={d.photo} alt="" className="size-11 shrink-0 rounded-[8px]" fallbackLabel="" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-ink">{d.name}</span>
                  <span className="block text-[12.5px] font-bold text-price tabular">{fcfa(d.price)}</span>
                </span>
                <Button size="sm" variant="outline" onClick={() => restoreArchived(d)}><RotateCcw size={15} aria-hidden />Restaurer</Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <DishForm key={editing === "new" ? "new" : editing?.id ?? "none"} dish={editing} defaultCategory={v.category} onClose={() => setEditing(null)} />

      <Sheet open={!!deleting} onClose={() => setDeleting(null)} title="Supprimer ce plat ?">
        <div className="p-5">
          <p className="text-[15px]">« {deleting?.name} » sera retiré de votre menu. Vous pourrez annuler pendant quelques secondes.</p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>Annuler</Button>
            {/* Règle 98 : action destructive en contour rouge, jamais pleine. */}
            <Button variant="outline" className="!border-danger/60 !text-danger hover:bg-closed-bg" onClick={() => { if (deleting) remove(deleting); setDeleting(null); }}>Supprimer</Button>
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
  const [category, setCategory] = useState<Dish["category"] | "custom">(
    existing?.customCategory ? "custom" : existing?.category ?? defaultCategory
  );
  const [customCategory, setCustomCategory] = useState(existing?.customCategory ?? "");
  const [photo, setPhoto] = useState<string | undefined>(existing?.photo);
  const [photos, setPhotos] = useState<string[]>(() => {
    const base = existing?.photos?.length ? existing.photos : existing?.photo ? [existing.photo] : [];
    return base.slice(0, 5);
  });
  // Metadonnees alignees sur les photos : dimensions mesurees et point focal.
  const [photoMeta, setPhotoMeta] = useState<({ width: number; height: number; focal?: { x: number; y: number } } | null)[]>(() => {
    const base = existing?.photos?.length ? existing.photos : existing?.photo ? [existing.photo] : [];
    return base.slice(0, 5).map((_, i) => {
      const s = existing?.photoSizes?.[i];
      return s ? { width: s.width, height: s.height, focal: i === 0 ? existing.photoFocal : undefined } : null;
    });
  });
  const [available, setAvailable] = useState(existing?.available ?? true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const pickMany = async (list: FileList | null) => {
    if (!list?.length) return;
    const room = 5 - photos.length;
    if (room <= 0) return setError("Maximum 5 photos par plat.");
    setBusy(true); setError("");
    try {
      const added = await Promise.all(
        Array.from(list).slice(0, room).map((f) => fileToPhoto(f, 1600, 0.82))
      );
      const next = [...photos, ...added.map((a) => a.dataUrl)].slice(0, 5);
      setPhotos(next);
      setPhoto(next[0]);
      setPhotoMeta([...photoMeta, ...added.map((a) => ({ width: a.width, height: a.height, focal: a.focal }))].slice(0, 5));
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  const removePhoto = (idx: number) => {
    const next = photos.filter((_, i) => i !== idx);
    setPhotos(next);
    setPhoto(next[0]);
    setPhotoMeta((m) => m.filter((_, i) => i !== idx));
  };

  // Point focal manuel : un toucher sur la photo principale place le plat.
  const onPreviewTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("label, button")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const clamp = (v: number) => Math.min(95, Math.max(5, Math.round(v)));
    const focal = {
      x: clamp(((e.clientX - rect.left) / rect.width) * 100),
      y: clamp(((e.clientY - rect.top) / rect.height) * 100),
    };
    setPhotoMeta((m) => m.map((mm, i) => (i === 0 ? { ...(mm ?? { width: 0, height: 0 }), focal } : mm)));
  };

  // Formulaire plein écran : Échap ferme, la page derrière ne défile plus.
  useEffect(() => {
    if (!dish) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [dish, onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Un seul envoi à la fois : des appuis répétés ne créent pas de doublons.
    if (savingRef.current || busy) return;
    const cleanCustomCategory = customCategory.trim().replace(/\s+/g, " ");
    if (category === "custom" && cleanCustomCategory.length < 2) {
      return setError("Donnez un libellé à votre rubrique (au moins 2 caractères).");
    }
    if (category === "custom" && isReservedCategoryLabel(cleanCustomCategory)) {
      return setError("Cette rubrique existe déjà. Choisissez-la dans la liste des catégories.");
    }
    if (photos.length === 0) {
      return setError("Ajoute au moins une photo de ton plat — les clients mangent d'abord avec les yeux.");
    }
    const input: DishInput = {
      name, description, price: Number(price.replace(/\s/g, "")),
      category: category === "custom" ? "autre" : category,
      customCategory: category === "custom" ? cleanCustomCategory : undefined,
      photo: photos[0] ?? photo, photos, available,
      photoSizes: photoMeta.map((m) => (m && m.width > 0 && m.height > 0 ? { width: m.width, height: m.height } : null)),
      photoFocal: photoMeta[0]?.focal,
    };
    savingRef.current = true;
    setSaving(true);
    try {
      const r = await saveDish(existing?.id ?? null, input);
      if (!r.ok) return setError(r.error);
      toast(existing ? "Plat modifié" : "Plat ajouté à votre menu");
      onClose();
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const formRef = useRef<HTMLDivElement>(null);
  useBackClose(!!dish, onClose);
  useFocusTrap(formRef, !!dish);

  if (!dish) return null;

  return (
    <div ref={formRef} className="fixed inset-0 z-50 flex flex-col bg-bg md:items-center md:justify-center md:bg-black/80 md:p-4" role="dialog" aria-modal="true" aria-label={existing ? "Modifier le plat" : "Ajouter un plat"}>
      <div className="flex h-full w-full flex-col bg-bg md:h-auto md:max-h-[90dvh] md:max-w-lg md:overflow-hidden md:rounded-[14px] md:border md:border-line">
        <div className="flex shrink-0 items-center justify-between gap-3 px-5 pb-2 pt-4">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-muted">{existing ? "Plat existant" : "Nouveau plat"}</p>
            <h2 className="font-display truncate text-[24px] font-extrabold leading-tight text-ink">{existing ? existing.name || "Modifier le plat" : "Ajouter à mon menu"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="goutte flex size-11 items-center justify-center bg-sand text-ink"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" noValidate>
          {/* Règle 39 : 16 px entre deux champs de formulaire. */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 pb-4 pt-3">
        {photos.length > 0 ? (
          <div className="space-y-2">
            <div className="relative cursor-pointer overflow-hidden rounded-[12px] bg-sand" onClick={onPreviewTap} role="button" aria-label="Photo principale du plat — touchez pour placer le point important" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPhotoMeta((m) => m.map((mm, i) => (i === 0 ? { ...(mm ?? { width: 0, height: 0 }), focal: { x: 50, y: 50 } } : mm))); } }}>
              <img src={photos[0]} alt="Photo principale du plat" className="aspect-[4/3] w-full object-contain" />
              {photoMeta[0]?.focal && (
                <span aria-hidden className="pointer-events-none absolute z-10 rounded-full border-2 border-white shadow"
                  style={{ left: `${photoMeta[0].focal.x}%`, top: `${photoMeta[0].focal.y}%`, width: 26, height: 26, transform: "translate(-50%, -50%)", backgroundColor: "rgba(0,0,0,0.35)" }} />
              )}
              <span className="absolute left-2.5 top-2.5 rounded-full border border-white/20 bg-black/75 px-2.5 py-0.5 text-[11px] font-bold text-white">
                {photos.length}/5 photo{photos.length > 1 ? "s" : ""}
              </span>
              {photos.length < 5 && (
                <label className="absolute bottom-2.5 right-2.5 flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3.5 text-[12px] font-bold text-white transition hover:bg-black/90">
                  <Camera size={14} />Ajouter ({photos.length}/5)
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { pickMany(e.target.files); e.target.value = ""; }} />
                </label>
              )}
            </div>
            <p className="text-[12px] leading-snug text-muted">Touche la photo principale pour placer le point important (le plat) : il sera mémorisé et protégera le cadrage quand l’image est affichée dans un autre format.</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {photos.map((src, i) => (
                <div key={i} className="relative size-16 shrink-0 overflow-hidden rounded-[8px] border border-line bg-sand">
                  <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-contain" />
                  <button
                    type="button"
                    aria-label={`Supprimer photo ${i + 1}`}
                    onClick={() => removePhoto(i)}
                    className="absolute right-0 top-0 flex size-8 items-center justify-center rounded-full bg-black/80 text-[14px] font-bold text-white"
                  >×</button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] border-[1.5px] border-dashed border-brand/40 bg-brand/5 px-4 py-6 text-center transition-colors hover:bg-brand/10">
            <span className="flex size-12 items-center justify-center rounded-[14px] bg-brand/15 text-brand-ink">
              <ImagePlus size={24} aria-hidden />
            </span>
            <div className="min-w-0">
              <span className="block text-[15px] font-bold text-ink">{busy ? "Traitement des photos…" : "Ajouter des photos"}</span>
              <span className="mt-0.5 block text-[12.5px] text-muted">Au moins une photo · jusqu'à 5 · la photo entière s'affiche, sans coupe ni étirement</span>
            </div>
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { pickMany(e.target.files); e.target.value = ""; }} />
          </label>
        )}

        <Field label="Nom du plat" htmlFor="d-name"><TextInput id="d-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Attiéké poisson braisé" autoFocus={!existing} /></Field>
        <div className="space-y-2.5">
          <Field label="Prix" htmlFor="d-price">
            <div className="relative">
              <TextInput id="d-price" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ""))} placeholder="1500" className="h-14 pr-14 text-[18px] tabular font-extrabold" />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[15px] font-bold text-muted">FCFA</span>
            </div>
          </Field>
          <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Prix rapides en francs CFA">
            {[500, 1000, 1500, 2000, 2500].map((v) => {
              const selected = price === String(v);
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPrice(String(v))}
                  className={`h-11 rounded-full border text-[13px] font-bold tabular transition-colors ${selected ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink hover:border-brand/50"}`}
                >
                  {v.toLocaleString("fr-FR")}
                </button>
              );
            })}
          </div>
        </div>
        <Field label="Rubrique" htmlFor="d-cat">
          <Select id="d-cat" value={category} onChange={(e) => setCategory(e.target.value === "custom" ? "custom" : e.target.value as Dish["category"])}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.short}</option>)}
            <option value="custom">Ma rubrique personnalisée</option>
          </Select>
        </Field>
        {category === "custom" && (
          <Field label="Ma rubrique personnalisée" htmlFor="d-custom-category">
            <TextInput id="d-custom-category" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} maxLength={40} placeholder="Ex. Tandja" />
            <p className="mt-1.5 text-[12.5px] text-muted">Ce nom sera visible sur le plat et dans les filtres.</p>
          </Field>
        )}
        <Field label="Description (optionnel)" htmlFor="d-desc"><TextArea id="d-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} placeholder="Ex. Riz gras au poulet du jour, carottes et chou." /></Field>
        <div className="flex items-center justify-between gap-3 rounded-[16px] border border-line bg-surface p-4">
          <div className="min-w-0">
            <p className="text-[15px] font-bold text-ink">Disponible aujourd'hui</p>
            <p className="text-[12.5px] text-muted">Désactivez si le plat est épuisé.</p>
          </div>
          <Switch checked={available} onChange={setAvailable} label="Disponible" />
        </div>
        {error && <p role="alert" className="text-sm font-medium text-closed-ink">{error}</p>}
          </div>
        <div className="shrink-0 border-t border-line bg-bg px-5 pb-5 pt-3">
          <Button type="submit" full disabled={busy || saving} loading={saving} className="h-14 rounded-[16px] text-[15px] vendor-add-submit">{saving ? "Enregistrement…" : existing ? "Enregistrer les modifications" : "Ajouter le plat"}</Button>
        </div>
      </form>
      </div>
    </div>
  );
}
