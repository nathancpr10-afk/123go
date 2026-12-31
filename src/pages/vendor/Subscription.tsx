import { useState } from "react";
import { CheckCircle2, CircleAlert, Copy, Smartphone } from "../../components/icons";
import clsx from "clsx";
import { useStore } from "../../store/store";
import { subscriptionStatus } from "../../lib/selectors";
import { dateFr } from "../../lib/format";
import { LAUNCH_FREE, PRICE_LABEL } from "../../lib/config";
import { Button, Sheet, Tag, useToast } from "../../components/ui";
import { OPERATORS, PRICE_FCFA, REQUEST_VALIDITY_DAYS, STATUS_LABEL, createRequest, declareTransfer, displayStatus, type Operator } from "../../lib/payments";
import { loadLedger, saveLedger } from "../../lib/paymentStore";

const RECIPIENT = (import.meta.env.VITE_PAYMENT_PHONE as string | undefined)?.trim() ?? "";
const PRICE_DISPLAY = LAUNCH_FREE ? "Gratuit" : PRICE_LABEL;

export default function Subscription() {
  // L'abonnement n'est jamais prolongé ici : seule une vérification de paiement (serveur ou admin) peut le faire.
  const { myVendor } = useStore();
  const toast = useToast();
  const v = myVendor!;
  const s = subscriptionStatus(v.subscription);
  const [open, setOpen] = useState(false);
  const [op, setOp] = useState<Operator | null>(null);
  const [ledger, setLedger] = useState(loadLedger);
  const mine = ledger.requests.filter((r) => r.vendorId === v.id);
  const current = op ? mine.find((r) => r.operator === op && ["created", "awaiting_verification"].includes(displayStatus(r))) : undefined;
  const persist = (next: typeof ledger) => {
    setLedger(next);
    if (!saveLedger(next)) toast("Enregistrement impossible : l'espace de l'appareil est plein.", "error");
  };
  const choose = (o: Operator) => {
    setOp(o);
    // Sans numéro destinataire, aucune demande : il n'y a rien à payer.
    if (RECIPIENT) persist(createRequest(loadLedger(), v.id, o).ledger);
  };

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

  const declare = () => {
    if (!current) return;
    const r = declareTransfer(loadLedger(), current.id, v.id);
    if (!r.ok) return toast(r.error, "error");
    persist(r.ledger);
    toast("Transfert signalé. Votre abonnement changera seulement après vérification.");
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

      <section className="rounded-[24px] border border-line bg-surface p-4">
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
            ? "Votre boutique n'est plus visible des clients tant que l'abonnement n'est pas renouvelé."
            : "Votre boutique est visible des clients de 123go."}
        </p>

        {/* Rien à renouveler pendant le lancement gratuit : le formulaire reste dans le code pour la suite. */}
        {!LAUNCH_FREE && (
          <Button className="mt-4" full onClick={() => setOpen(true)}>
            <Smartphone size={17} />
            {`Renouveler (${PRICE_LABEL})`}
          </Button>
        )}
      </section>

      <section className="rounded-[24px] border border-dashed border-ink/25 bg-surface p-4 text-[13px] text-muted">
        <p className="font-bold text-ink">Offre de lancement</p>
        <p className="mt-1">
          {LAUNCH_FREE
            ? "Pendant le lancement, l'abonnement reste gratuit jusqu'à nouvel ordre. Aucun code PIN n'est jamais demandé dans 123go."
            : "Tous les vendeurs inscrits pendant le lancement bénéficient du 1er mois gratuit. Aucun code PIN n'est jamais demandé dans 123go."}
        </p>
      </section>

      {mine.length > 0 && (
        <section aria-label="Historique des paiements">
          <h2 className="font-display text-[17px] font-bold">Mes paiements</h2>
          <ul className="mt-2 space-y-2">
            {mine.map((r) => (
              <li key={r.id} className="rounded-[18px] border border-line bg-surface p-4 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-ink">{r.reference}</span>
                  <Tag tone={displayStatus(r) === "confirmed" ? "leaf" : ["rejected", "expired"].includes(displayStatus(r)) ? "brick" : "orange"}>{STATUS_LABEL[displayStatus(r)]}</Tag>
                </div>
                <p className="mt-1 text-muted">{r.operator} · {r.amount.toLocaleString("fr-FR")} FCFA · {dateFr(new Date(r.createdAt).toISOString())}</p>
                {r.rejectReason && <p className="mt-1 text-closed-ink">Motif : {r.rejectReason}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <Sheet open={open} onClose={() => { setOpen(false); setOp(null); }} title="Renouveler mon abonnement">
        <div className="space-y-5 p-5">
          <fieldset>
            <legend className="mb-2.5 text-[15px] font-bold text-ink">1. Choisissez votre réseau</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {OPERATORS.map((o) => (
                <button key={o} type="button" aria-pressed={op === o} onClick={() => choose(o)}
                  className={clsx("min-h-14 rounded-[18px] border px-3 text-[14px] font-bold", op === o ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink")}>
                  {o}
                </button>
              ))}
            </div>
          </fieldset>

          {!RECIPIENT && <p role="alert" className="rounded-[14px] bg-closed-bg p-4 text-[14px] font-semibold text-closed-ink">Le numéro qui reçoit les paiements n'est pas encore configuré. N'envoyez pas d'argent.</p>}

          {current && RECIPIENT && (
            <>
              <section aria-label="Instructions de transfert" className="space-y-3">
                <h3 className="text-[15px] font-bold text-ink">2. Faites le transfert avec {current.operator}</h3>
                {[
                  { label: "Numéro destinataire", value: RECIPIENT, copyValue: RECIPIENT.replace(/\s/g, "") },
                  { label: "Montant", value: `${PRICE_FCFA.toLocaleString("fr-FR")} FCFA`, copyValue: String(PRICE_FCFA) },
                  { label: "Référence à indiquer", value: current.reference, copyValue: current.reference },
                ].map((row) => (
                  <button key={row.label} type="button" onClick={() => copy(row.copyValue, `${row.label} : copié`)} className="flex min-h-16 w-full items-center justify-between gap-3 rounded-[18px] border border-line bg-surface px-4 py-2 text-left">
                    <span>
                      <span className="block text-[12px] text-muted">{row.label}</span>
                      <span className="block font-display text-[20px] font-extrabold text-ink tabular">{row.value}</span>
                    </span>
                    <Copy size={18} className="shrink-0 text-brand-ink" aria-hidden />
                  </button>
                ))}
                <p className="text-[12.5px] text-muted">Demande valable {REQUEST_VALIDITY_DAYS} jours, jusqu'au {dateFr(new Date(current.expiresAt).toISOString())}. 123go ne demande jamais votre code secret.</p>
              </section>

              {current.status === "awaiting_verification" ? (
                <p role="status" className="rounded-[18px] bg-warn-bg p-4 text-[14px] font-semibold text-warn-ink">En attente de vérification. La validation n'est pas instantanée : votre abonnement ne change qu'après contrôle du paiement reçu.</p>
              ) : (
                <div>
                  <Button full className="h-14 rounded-full text-[15px]" onClick={declare}>3. Signaler mon transfert</Button>
                  <p className="mt-2 text-center text-[12.5px] text-muted">À toucher seulement après avoir envoyé l'argent.</p>
                </div>
              )}
              <p className="text-[12px] text-muted">Version sans serveur : le signalement reste sur cet appareil et n'est pas encore transmis à 123go.</p>
            </>
          )}
        </div>
      </Sheet>
    </div>
  );
}
