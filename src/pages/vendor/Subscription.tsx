import { useMemo, useState } from "react";
import { CheckCircle2, CircleAlert, Copy, Smartphone } from "../../components/icons";
import clsx from "clsx";
import { useStore } from "../../store/store";
import { subscriptionStatus } from "../../lib/selectors";
import { dateFr } from "../../lib/format";
import { LAUNCH_FREE, PRICE_LABEL } from "../../lib/config";
import { Button, Field, Sheet, Tag, TextInput, useToast } from "../../components/ui";

const OPERATORS = ["Orange Money", "Moov Money", "Telecel Money", "Wave"];
const RECIPIENT = (import.meta.env.VITE_PAYMENT_PHONE as string | undefined)?.trim() ?? "";
const PRICE_DISPLAY = LAUNCH_FREE ? "Gratuit" : PRICE_LABEL;

function makeRef(vendorId: string) {
  const code = `${vendorId}${Date.now().toString(36)}`.slice(-5).toUpperCase();
  return `OU-MANGER-${code}`;
}

export default function Subscription() {
  // L'abonnement n'est jamais prolongé ici : seule une vérification de paiement (serveur ou admin) peut le faire.
  const { myVendor } = useStore();
  const toast = useToast();
  const v = myVendor!;
  const s = subscriptionStatus(v.subscription);
  const [open, setOpen] = useState(false);
  const [op, setOp] = useState(OPERATORS[0]);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const ref = useMemo(() => makeRef(v.id), [v.id, open]);

  const tone = s.status === "active" ? "leaf" : s.status === "expiring" ? "orange" : "brick";
  const label = s.status === "active" ? "Actif" : s.status === "expiring" ? "Expire bientôt" : "Expiré";

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(msg);
    } catch {
      toast("Copie impossible", "error");
    }
  };

  const confirm = () => {
    if (phone.replace(/\D/g, "").replace(/^226/, "").length !== 8) {
      return setError("Entre le numéro Mobile Money (8 chiffres).");
    }
    setOpen(false);
    setPhone("");
    setError("");
    toast(`Demande ${ref} enregistrée. Votre abonnement sera prolongé après vérification du paiement.`);
  };

  return (
    <div className="anim-rise space-y-5">
      <div>
        <h1 className="verre-texte font-display text-2xl font-bold tracking-[-0.02em]">Abonnement</h1>
        <p className="text-[13px] text-muted">
          {LAUNCH_FREE
            ? "Gratuit pendant le lancement, jusqu'à nouvel ordre. Aucun prélèvement automatique."
            : `1 mois offert au lancement, puis ${PRICE_LABEL} / mois. Sans prélèvement automatique.`}
        </p>
      </div>

      <section className="rounded-[8px] border border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-semibold text-muted">Statut</p>
          <Tag tone={tone}>{label}</Tag>
        </div>
        <dl className="mt-3 divide-y divide-line text-[14px]">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-muted">Formule</dt>
            <dd className="text-right font-semibold">{v.subscription.plan}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-muted">{LAUNCH_FREE ? "Tarif" : "Tarif mensuel"}</dt>
            <dd className="text-right font-bold text-price tabular">{PRICE_DISPLAY}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-muted">Expiration</dt>
            <dd className="text-right font-semibold">{LAUNCH_FREE ? "Jusqu'à nouvel ordre" : dateFr(v.subscription.expiresAt)}</dd>
          </div>
          {!LAUNCH_FREE && <div className="flex items-center justify-between py-2.5">
            <dt className="text-muted">Temps restant</dt>
            <dd className={clsx("text-right text-[16px] font-bold tabular", s.status === "expired" ? "text-closed-ink" : "text-ink")}>
              {s.status === "expired" ? "Expiré" : `${s.daysLeft} j`}
            </dd>
          </div>}
        </dl>

        <p className={clsx("mt-2 flex items-start gap-2 rounded-[6px] p-3 text-[13px]", s.status === "expired" ? "bg-closed-bg text-closed-ink" : "bg-gombo-bg text-gombo")}>
          {s.status === "expired" ? <CircleAlert size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
          {s.status === "expired"
            ? "Ta boutique n'est plus visible des clients tant que l'abonnement n'est pas renouvelé."
            : "Ta boutique est visible des clients d’Où Manger."}
        </p>

        {/* Rien à renouveler pendant le lancement gratuit : le formulaire reste dans le code pour la suite. */}
        {!LAUNCH_FREE && (
          <Button className="mt-4" full onClick={() => setOpen(true)}>
            <Smartphone size={17} />
            {`Renouveler (${PRICE_LABEL})`}
          </Button>
        )}
      </section>

      <section className="rounded-[8px] border border-dashed border-ink/25 bg-surface p-4 text-[13px] text-muted">
        <p className="font-bold text-ink">Bonne nouvelle : c'est gratuit pour démarrer</p>
        <p className="mt-1">
          {LAUNCH_FREE
            ? "Pendant le lancement, ton abonnement est à 0 F : ouvre ta boutique, vends tes plats, et commence par gagner — pas par payer. Et jamais, au grand jamais, on ne te demande un code PIN ici."
            : "Ton premier mois est offert : tu te fais connaître d'abord, tu paieras ensuite. Et jamais on ne te demande un code PIN ici."}
        </p>
      </section>

      <Sheet open={open} onClose={() => setOpen(false)} title="Renouveler mon abonnement">
        <div className="space-y-5 p-5">
          {/* Récapitulatif : ce que le vendeur doit savoir avant de payer. */}
          <div className="space-y-3 rounded-[16px] border border-line bg-sand/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-muted">Montant</span>
              <span className="font-display text-[20px] font-extrabold text-price tabular">{PRICE_DISPLAY}</span>
            </div>
            <div className="flex items-start justify-between gap-3 border-t border-line pt-3">
              <span className="text-[13px] text-muted">Référence à indiquer</span>
              <button
                type="button"
                onClick={() => copy(ref, "Référence copiée")}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 font-mono text-[13px] font-bold text-ink hover:border-brand"
              >
                {ref} <Copy size={13} aria-hidden />
              </button>
            </div>
            <div className="flex items-start justify-between gap-3 border-t border-line pt-3">
              <span className="text-[13px] text-muted">Numéro à payer</span>
              {RECIPIENT ? (
                <button
                  type="button"
                  onClick={() => copy(RECIPIENT.replace(/\s/g, ""), "Numéro copié")}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 font-bold text-ink tabular hover:border-brand"
                >
                  {RECIPIENT} <Copy size={13} aria-hidden />
                </button>
              ) : (
                <span className="text-[13px] font-semibold text-closed-ink">Non configuré</span>
              )}
            </div>
          </div>

          <fieldset>
            <legend className="mb-2.5 text-[14px] font-bold text-ink">Votre réseau Mobile Money</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {OPERATORS.map((o) => {
                const selected = op === o;
                return (
                  <label
                    key={o}
                    className={clsx(
                      "flex min-h-14 cursor-pointer items-center gap-2.5 rounded-[14px] border px-3.5 text-[14px] font-bold transition-colors",
                      selected ? "border-brand bg-brand/10 text-ink" : "border-line bg-surface text-ink hover:border-brand/50"
                    )}
                  >
                    <input type="radio" name="op" checked={selected} onChange={() => setOp(o)} className="size-4 shrink-0 accent-brand" />
                    {o}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <Field label="Votre numéro Mobile Money" error={error} htmlFor="mm">
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] font-bold text-muted tabular">+226</span>
              <TextInput id="mm" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="70 12 34 56" className="h-14 pl-16 text-[17px] tabular font-bold" />
            </div>
          </Field>

          <p className="rounded-[12px] bg-sand/70 p-3 text-[12.5px] leading-relaxed text-muted">
            <strong className="text-ink">Lancement :</strong> rien n'est débité ici, promis. Le paiement ne sera activé qu'une fois le service connecté — et on te préviendra avant.
          </p>

          <Button full className="h-14 rounded-[16px] text-[15px]" onClick={confirm}>Envoyer la demande</Button>
        </div>
      </Sheet>
    </div>
  );
}
