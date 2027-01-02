import { useState } from "react";
import { Camera, CheckCircle2, LocateFixed, X } from "./icons";
import type { CategoryId, Hours, Result } from "../lib/types";
import type { VendorProfileInput } from "../store/store";
import { CATEGORIES } from "../data/categories";
import { QUARTIERS, getPosition } from "../lib/geo";
import { DAY_ORDER, DAYS_LONG, dayShort } from "../lib/hours";
import { fileToDataUrl } from "../lib/image";
import { Button, Field, Select, TextArea, TextInput } from "./ui";
import { VendorAvatar } from "./shared";
import clsx from "clsx";

const CARD = "rounded-[20px] border border-line bg-surface p-5";
const SECTION_TITLE = "font-display text-[16px] font-bold text-ink";

export function CommerceForm({
  initial, submitLabel, onSubmit, contactFirst, stepped,
}: {
  initial?: Partial<VendorProfileInput> & { preciseLocation?: boolean };
  submitLabel: string;
  onSubmit: (v: VendorProfileInput) => Result<unknown> | Promise<Result<unknown>>;
  contactFirst?: boolean;
  /** Création de boutique : nom + contact, lieu, puis le reste (photo, présentation, horaires). */
  stepped?: boolean;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<CategoryId>(initial?.category ?? "local");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [announcement, setAnnouncement] = useState(initial?.announcement ?? "");
  const [quartier, setQuartier] = useState(initial?.quartier ?? "");
  const [landmark, setLandmark] = useState(initial?.landmark ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [hours, setHours] = useState<Hours>(initial?.hours ?? { days: [1, 2, 3, 4, 5, 6], open: "09:00", close: "20:00" });
  const [avatar, setAvatar] = useState<string | undefined>(initial?.avatar);
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(initial?.preciseLocation && initial.lat ? { lat: initial.lat, lng: initial.lng! } : null);
  const [gpsState, setGpsState] = useState<"idle" | "loading" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [step, setStep] = useState(0);

  const toggleDay = (d: number) =>
    setHours((h) => ({ ...h, days: h.days.includes(d) ? h.days.filter((x) => x !== d) : [...h.days, d] }));

  const locate = async () => {
    setGpsState("loading");
    try { setGps(await getPosition(10000)); setGpsState("idle"); } catch { setGpsState("error"); }
  };

  const phoneDigits = () => phone.replace(/\D/g, "").replace(/^226/, "");

  // Bordure rouge + focus sur le premier champ manquant, pour ne pas chercher.
  const inv = (k: string) => (errors[k] ? { borderColor: "#B42318", boxShadow: "0 0 0 3px rgba(180,35,24,.22)" } : undefined);
  const focusFirstInvalid = () => setTimeout(() => (document.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus(), 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (name.trim().length < 2) er.name = "Indiquez le nom de votre commerce.";
    if (!quartier.trim()) er.quartier = "Indiquez votre quartier.";
    if (!landmark.trim()) er.landmark = "Indiquez votre point de référence.";
    const digits = phoneDigits();
    if (digits.length !== 8) er.phone = "Numéro à 8 chiffres (ex. 70 12 34 56).";
    if (hours.days.length === 0 || !hours.open || !hours.close) er.hours = "Choisissez les jours et les heures d'ouverture et de fermeture.";
    setErrors(er);
    if (Object.keys(er).length) { setFormError("Complétez les champs marqués en rouge pour enregistrer."); focusFirstInvalid(); return; }
    setFormError("");
    const r = await onSubmit({
      name, category, description, announcement: announcement.trim(), quartier, landmark, phone: digits, hours, avatar,
      ...(gps ? { lat: gps.lat, lng: gps.lng, preciseLocation: true } : { preciseLocation: false }),
    });
    if (!r.ok) setFormError(r.error);
  };

  /** Validation de l'étape courante du parcours de création, avant d'avancer. */
  const stepValid = (s: number): boolean => {
    const er: Record<string, string> = {};
    if (s === 0) {
      if (name.trim().length < 2) er.name = "Indiquez le nom de votre commerce.";
      if (phoneDigits().length !== 8) er.phone = "Numéro à 8 chiffres (ex. 70 12 34 56).";
    }
    if (s === 1 && !quartier.trim()) er.quartier = "Indiquez votre quartier.";
    if (s === 1 && !landmark.trim()) er.landmark = "Indiquez votre point de référence.";
    if (s === 2 && (hours.days.length === 0 || !hours.open || !hours.close)) er.hours = "Choisissez les jours et les heures d'ouverture et de fermeture.";
    setErrors(er);
    if (Object.keys(er).length) focusFirstInvalid();
    return Object.keys(er).length === 0;
  };
  const nextStep = () => { if (stepValid(step)) setStep((s) => Math.min(2, s + 1)); };

  const avatarBlock = (
        <div className="flex items-center gap-4">
          <VendorAvatar vendor={{ name: name || "?", avatar, color: "var(--color-brand-deep)" }} size={72} />
          <div className="min-w-0 flex-1">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[12px] border border-line bg-sand px-3.5 text-[13px] font-bold text-ink hover:border-brand">
              <Camera size={16} aria-hidden />{avatar ? "Changer la photo" : "Ajouter une photo"}
              <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setAvatar(await fileToDataUrl(f, 256, 0.8).catch(() => avatar)); }} />
            </label>
            {avatar ? (
              <button type="button" onClick={() => setAvatar(undefined)} className="mt-1.5 block min-h-9 text-[12.5px] font-semibold text-muted underline underline-offset-4">Retirer la photo</button>
            ) : (
              <p className="mt-1.5 text-[12.5px] text-muted">Facultatif. Sans photo, votre initiale s'affiche.</p>
            )}
          </div>
        </div>
  );

  const nameField = (
          <Field label="Nom du commerce *" error={errors.name} htmlFor="c-name"><TextInput id="c-name" style={inv("name")} aria-invalid={!!errors.name} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Chez Mariam" autoComplete="organization" /></Field>
  );

  const categoryField = (
          <Field label="Spécialité principale" htmlFor="c-cat">
            <Select id="c-cat" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </Select>
          </Field>
  );

  const descField = (
          <Field label="Présentation" hint={`${description.length}/280 · quelques phrases pour donner envie`} htmlFor="c-desc">
            <TextArea id="c-desc" value={description} maxLength={280} onChange={(e) => setDescription(e.target.value)} placeholder="Vos spécialités, votre histoire, ce qui rend vos plats uniques…" />
          </Field>
  );

  const announceField = (
          <Field label="Annonce aux clients (optionnel)" hint="Ex. « Fermé dimanche pour les fêtes » ou « Plus de poisson aujourd'hui ». Laissez vide pour retirer." htmlFor="c-ann">
            <TextInput id="c-ann" value={announcement} onChange={(e) => setAnnouncement(e.target.value)} maxLength={120} placeholder="Annonce temporaire visible par vos clients" />
          </Field>
  );

  const quartierField = (
            <Field label="Quartier *" error={errors.quartier} htmlFor="c-q">
              <TextInput id="c-q" style={inv("quartier")} aria-invalid={!!errors.quartier} list="c-quartiers" value={quartier} onChange={(e) => setQuartier(e.target.value)} placeholder="Ex. Bindougousso" />
              <datalist id="c-quartiers">{Object.keys(QUARTIERS).map((q) => <option key={q} value={q} />)}</datalist>
            </Field>
  );

  const phoneField = (
            <Field label="Téléphone du commerce *" error={errors.phone} hint="Numéro de contact du commerce." htmlFor="c-phone">
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-bold text-muted tabular">+226</span>
                <TextInput id="c-phone" style={inv("phone")} aria-invalid={!!errors.phone} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="70 12 34 56" autoComplete="tel-national" className="pl-16 tabular" />
              </div>
            </Field>
  );

  const landmarkField = (
          <Field label="Point de référence *" error={errors.landmark} hint="Indiquez votre secteur ou un repère pour vous retrouver." htmlFor="c-land">
            <TextInput id="c-land" style={inv("landmark")} aria-invalid={!!errors.landmark} required value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Ex. Secteur ou à côté de la pharmacie" />
          </Field>
  );

  const gpsBlock = (
          <div className="rounded-[16px] border border-line bg-sand/50 p-4">
            <p className="text-[14px] font-bold text-ink">Position sur la carte</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">Pour que l'itinéraire mène au bon endroit, enregistrez votre position depuis votre point de vente.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <Button type="button" variant="outline" size="sm" onClick={locate} loading={gpsState === "loading"}><LocateFixed size={16} />{gps ? "Actualiser ma position" : "Utiliser ma position"}</Button>
              {gps && (
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-gombo">
                  <CheckCircle2 size={16} aria-hidden />Position précise enregistrée
                  <button type="button" onClick={() => setGps(null)} aria-label="Retirer la position précise" className="ml-1 flex size-9 items-center justify-center rounded-full text-muted hover:text-ink"><X size={16} /></button>
                </span>
              )}
            </div>
            {!gps && <p className="mt-2.5 text-[12.5px] text-muted">Sans position précise, le centre du quartier est utilisé.</p>}
            {gpsState === "error" && <p role="alert" className="mt-2.5 text-[12.5px] font-medium text-closed-ink">Position indisponible. Autorisez la localisation dans votre navigateur.</p>}
          </div>
  );

  const identite = (
      <section aria-labelledby="f-identite" className={CARD}>
        <h3 id="f-identite" className={SECTION_TITLE}>Votre commerce</h3>
        {avatarBlock}

        <div className="mt-5 space-y-4">
          {nameField}
          {categoryField}
          {descField}
          {announceField}
        </div>
      </section>
  );

  const contact = (
      <section aria-labelledby="f-contact" className={CARD}>
        <h3 id="f-contact" className={SECTION_TITLE}>Contact et adresse</h3>
        <div className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {quartierField}
            {phoneField}
          </div>

          {landmarkField}

          {gpsBlock}
        </div>
      </section>
  );

  const horairesBlock = (
      <section aria-labelledby="f-horaires" className={CARD}>
        <h3 id="f-horaires" className={SECTION_TITLE}>Horaires d'ouverture</h3>
        <fieldset className="mt-4">
          <legend className="sr-only">Jours d'ouverture</legend>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Jours d'ouverture">
            {DAY_ORDER.map((d) => {
              const on = hours.days.includes(d);
              return (
                <button key={d} type="button" aria-pressed={on} aria-label={DAYS_LONG[d]} onClick={() => toggleDay(d)}
                  className={clsx("flex size-11 items-center justify-center rounded-full border text-[13px] font-bold transition-colors", on ? "border-brand bg-brand text-white" : "border-line bg-sand text-muted hover:text-ink")}>
                  {dayShort(d)}
                </button>
              );
            })}
          </div>
          {errors.hours && <p className="mt-2 text-[12.5px] font-medium text-closed-ink" role="alert">{errors.hours}</p>}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Ouverture *" htmlFor="c-open"><TextInput id="c-open" type="time" value={hours.open} onChange={(e) => setHours({ ...hours, open: e.target.value })} /></Field>
            <Field label="Fermeture *" htmlFor="c-close"><TextInput id="c-close" type="time" value={hours.close} onChange={(e) => setHours({ ...hours, close: e.target.value })} /></Field>
          </div>
        </fieldset>
      </section>
  );

  if (stepped) {
    return (
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div>
          <p className="text-[13px] font-semibold text-brand-ink">Étape {step + 1} sur 3</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
            <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${((step + 1) / 3) * 100}%` }} />
          </div>
        </div>

        {step === 0 && (
          <section aria-labelledby="f-etape1" className={CARD}>
            <h3 id="f-etape1" className={SECTION_TITLE}>Votre commerce et contact</h3>
            <p className="mt-1 text-[13px] text-muted">Le nom que vos clients verront et le contact du commerce.</p>
            <div className="mt-4 space-y-4">
              {nameField}
              {categoryField}
              {phoneField}
            </div>
          </section>
        )}

        {step === 1 && (
          <section aria-labelledby="f-etape2" className={CARD}>
            <h3 id="f-etape2" className={SECTION_TITLE}>Où vous trouver</h3>
            <p className="mt-1 text-[13px] text-muted">Votre quartier et un repère simple pour vous retrouver.</p>
            <div className="mt-4 space-y-4">
              {quartierField}
              {landmarkField}
              {gpsBlock}
            </div>
          </section>
        )}

        {step === 2 && (
          <>
            <section aria-labelledby="f-etape3" className={CARD}>
              <h3 id="f-etape3" className={SECTION_TITLE}>Le reste, quand vous voulez</h3>
              <p className="mt-1 text-[13px] text-muted">Photo, présentation et horaires se modifient à tout moment. Des horaires sont déjà proposés.</p>
              <div className="mt-4">{avatarBlock}</div>
              <div className="mt-5 space-y-4">{descField}{announceField}</div>
            </section>
            {horairesBlock}
          </>
        )}

        <p className="text-[12.5px] text-muted">Les champs marqués * sont obligatoires.</p>
      {formError && <p role="alert" className="text-[13px] font-medium text-closed-ink">{formError}</p>}
        <div className="flex items-center gap-2.5">
          {step > 0 && (
            <Button type="button" variant="ghost" onClick={() => setStep((s) => s - 1)}>Retour</Button>
          )}
          {step < 2 ? (
            <Button type="button" className="flex-1" onClick={(e) => { e.preventDefault(); nextStep(); }}>Suivant</Button>
          ) : (
            <Button type="submit" className="h-12 flex-1 text-[15px]">{submitLabel}</Button>
          )}
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {contactFirst ? <>{contact}{identite}</> : <>{identite}{contact}</>}

      {/* Bloc 3 : horaires */}
      {horairesBlock}

      <p className="text-[12.5px] text-muted">Les champs marqués * sont obligatoires.</p>
      {formError && <p role="alert" className="text-[13px] font-medium text-closed-ink">{formError}</p>}
      <Button type="submit" full className="h-14 rounded-[16px] text-[15px]">{submitLabel}</Button>
    </form>
  );
}
