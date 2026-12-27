import { useMemo, useState } from "react";
import { CheckCircle2, CircleAlert, Copy, Smartphone } from "lucide-react";
import clsx from "clsx";
import { useStore } from "../../store/store";
import { subscriptionStatus } from "../../lib/selectors";
import { dateFr } from "../../lib/format";
import { Button, Field, Sheet, Tag, TextInput, useToast } from "../../components/ui";

const OPERATORS = ["Orange Money", "Moov Money", "Telecel Money", "Wave"];
const RECIPIENT = (import.meta.env.VITE_PAYMENT_PHONE as string | undefined)?.trim() ?? "";
const PRICE_LABEL = "1 000 F";
// Pendant le lancement, l'abonnement est gratuit jusqu'à nouvel ordre.
// Passer à false réaffiche le tarif (PRICE_LABEL) partout dans l'écran.
const LAUNCH_FREE = true;
const PRICE_DISPLAY = LAUNCH_FREE ? "Gratuit" : PRICE_LABEL;

function makeRef(vendorId: string) {
  const code = `${vendorId}${Date.now().toString(36)}`.slice(-5).toUpperCase();
  return `123GO-${code}`;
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
        <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">Abonnement</h1>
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
            <dd className="text-right font-bold text-piment tabular">{PRICE_DISPLAY}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-muted">Expiration</dt>
            <dd className="text-right font-semibold">{dateFr(v.subscription.expiresAt)}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-muted">Temps restant</dt>
            <dd className={clsx("text-right text-[16px] font-bold tabular", s.status === "expired" ? "text-closed-ink" : "text-ink")}>
              {s.status === "expired" ? "Expiré" : `${s.daysLeft} j`}
            </dd>
          </div>
        </dl>

        <p className={clsx("mt-2 flex items-start gap-2 rounded-[6px] p-3 text-[13px]", s.status === "expired" ? "bg-closed-bg text-closed-ink" : "bg-gombo-bg text-gombo")}>
          {s.status === "expired" ? <CircleAlert size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
          {s.status === "expired"
            ? "Ta boutique n'est plus visible des clients tant que l'abonnement n'est pas renouvelé."
            : "Ta boutique est visible des clients de 123go."}
        </p>

        <Button className="mt-4" full onClick={() => setOpen(true)}>
          <Smartphone size={17} />
          {LAUNCH_FREE ? "Renouveler mon abonnement" : `Renouveler (${PRICE_LABEL})`}
        </Button>
      </section>

      <section className="rounded-[8px] border border-dashed border-ink/25 bg-surface p-4 text-[13px] text-muted">
        <p className="font-bold text-ink">Offre de lancement</p>
        <p className="mt-1">
          {LAUNCH_FREE
            ? "Pendant le lancement, l'abonnement reste gratuit jusqu'à nouvel ordre. Aucun code PIN n'est jamais demandé dans 123go."
            : "Tous les vendeurs inscrits pendant le lancement bénéficient du 1er mois gratuit. Aucun code PIN n'est jamais demandé dans 123go."}
        </p>
      </section>

      <Sheet open={open} onClose={() => setOpen(false)} title="Renouveler mon abonnement">
        <div className="space-y-4 p-4">
          <div className="rounded-[8px] border border-line bg-bg p-3 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-muted">Référence unique</span>
              <button
                type="button"
                onClick={() => copy(ref, "Référence copiée")}
                className="inline-flex items-center gap-1 font-mono text-[13px] font-bold text-ink"
              >
                {ref} <Copy size={13} />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-muted">Numéro destinataire</span>
              {RECIPIENT ? (
                <button
                  type="button"
                  onClick={() => copy(RECIPIENT.replace(/\s/g, ""), "Numéro copié")}
                  className="inline-flex items-center gap-1 font-bold text-ink tabular"
                >
                  {RECIPIENT} <Copy size={13} />
                </button>
              ) : (
                <span className="text-[12px] font-semibold text-closed-ink">Non configuré</span>
              )}
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-muted">Montant</span>
              <span className="font-bold text-piment tabular">{PRICE_DISPLAY}</span>
            </div>
          </div>

          <fieldset>
            <legend className="mb-1.5 text-[13px] font-semibold">Réseau Mobile Money</legend>
            <div className="grid grid-cols-2 gap-2">
              {OPERATORS.map((o) => (
                <label
                  key={o}
                  className={clsx(
                    "flex cursor-pointer items-center gap-3 rounded-[8px] border p-2.5 text-[14px] font-semibold transition-colors",
                    op === o ? "border-ink bg-surface" : "border-line bg-surface/60"
                  )}
                >
                  <input type="radio" name="op" checked={op === o} onChange={() => setOp(o)} className="size-4 accent-[#173D32]" />
                  {o}
                </label>
              ))}
            </div>
          </fieldset>

          <Field label="Ton numéro Mobile Money" error={error} htmlFor="mm">
            <TextInput id="mm" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="70 12 34 56" />
          </Field>

          <p className="rounded-[6px] bg-sand/70 p-2.5 text-[12px] text-muted">
            <strong>Simulation :</strong> aucun paiement réel n'est débité ici. La vérification automatique serveur et la validation manuelle seront actives une fois Supabase connecté.
          </p>

          <Button full onClick={confirm}>Créer la demande</Button>
        </div>
      </Sheet>
    </div>
  );
}
