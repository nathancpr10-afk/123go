import { useState } from "react";
import { Camera, CheckCircle2, LocateFixed, X } from "lucide-react";
import type { CategoryId, Hours, Result } from "../lib/types";
import type { VendorProfileInput } from "../store/store";
import { CATEGORIES } from "../data/categories";
import { QUARTIERS, getPosition } from "../lib/geo";
import { DAY_ORDER, DAYS_LONG, dayShort } from "../lib/hours";
import { fileToDataUrl } from "../lib/image";
import { Button, Field, Select, TextArea, TextInput } from "./ui";
import { VendorAvatar } from "./shared";
import clsx from "clsx";

export function CommerceForm({
  initial, submitLabel, onSubmit,
}: {
  initial?: Partial<VendorProfileInput> & { preciseLocation?: boolean };
  submitLabel: string;
  onSubmit: (v: VendorProfileInput) => Result<unknown>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<CategoryId>(initial?.category ?? "riz");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [quartier, setQuartier] = useState(initial?.quartier ?? "");
  const [landmark, setLandmark] = useState(initial?.landmark ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [hours, setHours] = useState<Hours>(initial?.hours ?? { days: [1, 2, 3, 4, 5, 6], open: "09:00", close: "20:00" });
  const [avatar, setAvatar] = useState<string | undefined>(initial?.avatar);
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(initial?.preciseLocation && initial.lat ? { lat: initial.lat, lng: initial.lng! } : null);
  const [gpsState, setGpsState] = useState<"idle" | "loading" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const toggleDay = (d: number) =>
    setHours((h) => ({ ...h, days: h.days.includes(d) ? h.days.filter((x) => x !== d) : [...h.days, d] }));

  const locate = async () => {
    setGpsState("loading");
    try { setGps(await getPosition(10000)); setGpsState("idle"); } catch { setGpsState("error"); }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (name.trim().length < 2) er.name = "Indiquez le nom de votre commerce.";
    if (!quartier.trim()) er.quartier = "Indiquez votre quartier.";
    const digits = phone.replace(/\D/g, "").replace(/^226/, "");
    if (digits.length !== 8) er.phone = "Numéro à 8 chiffres (ex. 70 12 34 56).";
    if (hours.days.length === 0) er.hours = "Choisissez au moins un jour d'ouverture.";
    setErrors(er);
    if (Object.keys(er).length) return;
    const r = onSubmit({
      name, category, description, quartier, landmark, phone: digits, hours, avatar,
      ...(gps ? { lat: gps.lat, lng: gps.lng, preciseLocation: true } : { preciseLocation: false }),
    });
    if (!r.ok) setFormError(r.error);
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="flex items-center gap-4">
        <VendorAvatar vendor={{ name: name || "?", avatar, color: "#173D32" }} size={64} />
        <div>
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-ink/25 px-3 text-sm font-semibold hover:bg-sand/60">
            <Camera size={16} />{avatar ? "Changer le logo" : "Ajouter un logo ou une photo"}
            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setAvatar(await fileToDataUrl(f, 256, 0.8).catch(() => avatar)); }} />
          </label>
          {avatar && <button type="button" onClick={() => setAvatar(undefined)} className="ml-2 text-sm text-muted underline">Retirer</button>}
          <p className="mt-1 text-xs text-muted">Optionnel. Sans photo, votre initiale s'affiche.</p>
        </div>
      </div>

      <Field label="Nom du commerce" error={errors.name} htmlFor="c-name"><TextInput id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Chez Mariam" autoComplete="organization" /></Field>

      <Field label="Spécialité principale" htmlFor="c-cat">
        <Select id="c-cat" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </Select>
      </Field>

      <Field label="Présentation" hint={`${description.length}/280 — quelques phrases pour donner envie.`} htmlFor="c-desc">
        <TextArea id="c-desc" value={description} maxLength={280} onChange={(e) => setDescription(e.target.value)} placeholder="Vos spécialités, votre histoire, ce qui rend vos plats uniques…" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Quartier" error={errors.quartier} htmlFor="c-q">
          <TextInput id="c-q" list="c-quartiers" value={quartier} onChange={(e) => setQuartier(e.target.value)} placeholder="Ex. Zogona" />
          <datalist id="c-quartiers">{Object.keys(QUARTIERS).map((q) => <option key={q} value={q} />)}</datalist>
        </Field>
        <Field label="Téléphone du commerce" error={errors.phone} hint="Affiché aux clients pour vous joindre." htmlFor="c-phone">
          <TextInput id="c-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="70 12 34 56" autoComplete="tel-national" />
        </Field>
      </div>

      <Field label="Repère pour vous trouver" hint="Ex. « À côté de la pharmacie, derrière le marché »" htmlFor="c-land">
        <TextInput id="c-land" value={landmark} onChange={(e) => setLandmark(e.target.value)} />
      </Field>

      <div className="rounded-[8px] border border-line bg-surface p-4">
        <p className="text-sm font-semibold">Position sur la carte</p>
        <p className="mt-0.5 text-xs text-muted">Pour que l'itinéraire Google Maps vous mène au bon endroit, enregistrez votre position depuis votre point de vente.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={locate} loading={gpsState === "loading"}><LocateFixed size={16} />{gps ? "Actualiser ma position" : "Utiliser ma position actuelle"}</Button>
          {gps && <span className="inline-flex items-center gap-1 text-sm font-semibold text-leaf"><CheckCircle2 size={16} />Position précise enregistrée</span>}
          {gps && <button type="button" onClick={() => setGps(null)} aria-label="Retirer la position précise" className="text-muted"><X size={16} /></button>}
        </div>
        {!gps && <p className="mt-2 text-xs text-muted">Sans position précise, le centre du quartier est utilisé.</p>}
        {gpsState === "error" && <p role="alert" className="mt-2 text-xs font-medium text-brick">Position indisponible. Autorisez la localisation dans votre navigateur.</p>}
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Horaires d'ouverture</legend>
        <div className="flex gap-1.5" role="group" aria-label="Jours d'ouverture">
          {DAY_ORDER.map((d) => (
            <button key={d} type="button" aria-pressed={hours.days.includes(d)} aria-label={DAYS_LONG[d]} onClick={() => toggleDay(d)}
              className={clsx("flex size-10 items-center justify-center rounded-full border text-sm font-bold transition-colors", hours.days.includes(d) ? "border-piment bg-piment text-white" : "border-line bg-surface text-muted")}>
              {dayShort(d)}
            </button>
          ))}
        </div>
        {errors.hours && <p className="mt-1 text-xs font-medium text-brick" role="alert">{errors.hours}</p>}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Ouverture" htmlFor="c-open"><TextInput id="c-open" type="time" value={hours.open} onChange={(e) => setHours({ ...hours, open: e.target.value })} /></Field>
          <Field label="Fermeture" htmlFor="c-close"><TextInput id="c-close" type="time" value={hours.close} onChange={(e) => setHours({ ...hours, close: e.target.value })} /></Field>
        </div>
      </fieldset>

      {formError && <p role="alert" className="text-sm font-medium text-brick">{formError}</p>}
      <Button type="submit" full>{submitLabel}</Button>
    </form>
  );
}
