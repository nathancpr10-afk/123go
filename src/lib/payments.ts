/**
 * Paiements et abonnements : règles métier pures (aucun réseau, aucune API Mobile Money).
 *
 * Deux registres séparés (demandes / transferts entrants) et un journal en ajout seul.
 * RIEN ici n'est une preuve de paiement côté application : en production, ces règles doivent
 * s'exécuter sur le serveur (voir supabase/payments.sql). La déclaration d'un vendeur n'active jamais rien.
 */
export const OPERATORS = ["Orange Money", "Moov Money", "Telecel Money", "Wave"] as const;
export type Operator = (typeof OPERATORS)[number];

export const PRICE_FCFA = 1000;
/** Durée de validité d'une demande, en jours (réglable). Une demande expirée n'est jamais supprimée. */
export const REQUEST_VALIDITY_DAYS = 7;
export const SUBSCRIPTION_DAYS = 30;
const DAY = 86_400_000;

export type RequestStatus = "created" | "awaiting_verification" | "confirmed" | "rejected";
export type DisplayStatus = RequestStatus | "expired";
export type TxStatus = "unassigned" | "linked" | "counted" | "disputed";

export interface PaymentRequest {
  id: string;
  vendorId: string;
  operator: Operator;
  amount: number;
  reference: string;
  createdAt: number;
  expiresAt: number;
  status: RequestStatus;
  rejectReason?: string;
  history: { at: number; status: RequestStatus; by: string }[];
}

/** Ce que l'application de surveillance des SMS doit envoyer au serveur. */
export interface MonitorEvent {
  eventId: string; // identifiant unique créé par le téléphone, réutilisé à chaque renvoi
  operator: Operator;
  operatorTxId?: string; // identifiant de transaction donné par l'opérateur, s'il figure dans le SMS
  amount: number;
  receivedAt: number;
  sender?: string;
  recipient: string;
  reference?: string;
}

export interface IncomingTx extends MonitorEvent {
  status: TxStatus;
  requestId?: string;
  anomalies: string[];
  disputeReason?: string;
}

export type AuditType =
  | "request_created" | "transfer_declared" | "transaction_received" | "duplicate_ignored"
  | "attached" | "detached" | "confirmed" | "rejected" | "subscription_extended" | "disputed";

export interface AuditEntry { seq: number; at: number; type: AuditType; actor: string; subject: string; detail: string }

export interface Ledger { requests: PaymentRequest[]; incoming: IncomingTx[]; audit: AuditEntry[] }
export const emptyLedger = (): Ledger => ({ requests: [], incoming: [], audit: [] });

export type Outcome<T> = { ok: true; ledger: Ledger; data: T } | { ok: false; ledger: Ledger; error: string };

const log = (l: Ledger, at: number, type: AuditType, actor: string, subject: string, detail = ""): Ledger => ({
  ...l,
  audit: [...l.audit, { seq: l.audit.length + 1, at, type, actor, subject, detail }],
});
const done = <T>(ledger: Ledger, data: T): Outcome<T> => ({ ok: true, ledger, data });
const fail = <T>(ledger: Ledger, error: string): Outcome<T> => ({ ok: false, ledger, error });

export const displayStatus = (r: PaymentRequest, now = Date.now()): DisplayStatus =>
  r.status === "created" && now > r.expiresAt ? "expired" : r.status;

export const STATUS_LABEL: Record<DisplayStatus, string> = {
  created: "Transfert à faire",
  awaiting_verification: "En attente de vérification",
  confirmed: "Paiement confirmé",
  rejected: "Rejeté",
  expired: "Expirée",
};

const randomCode = () => {
  // Sans I, O, 0, 1 : la référence se recopie à la main.
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => alphabet[b % alphabet.length]).join("");
};

/** Une seule demande ouverte par vendeur et opérateur : toucher deux fois ne crée pas deux paiements. */
export function createRequest(l: Ledger, vendorId: string, operator: Operator, now = Date.now(), code = randomCode): Outcome<PaymentRequest> {
  const open = l.requests.find((r) => r.vendorId === vendorId && r.operator === operator && ["created", "awaiting_verification"].includes(displayStatus(r, now)));
  if (open) return done(l, open);
  let reference = `123GO-${code()}`;
  while (l.requests.some((r) => r.reference === reference)) reference = `123GO-${code()}`;
  const r: PaymentRequest = {
    id: `req-${reference}`, vendorId, operator, amount: PRICE_FCFA, reference,
    createdAt: now, expiresAt: now + REQUEST_VALIDITY_DAYS * DAY, status: "created",
    history: [{ at: now, status: "created", by: vendorId }],
  };
  return done(log({ ...l, requests: [r, ...l.requests] }, now, "request_created", vendorId, r.id, operator), r);
}

const setStatus = (l: Ledger, id: string, status: RequestStatus, at: number, by: string, extra: Partial<PaymentRequest> = {}): Ledger => ({
  ...l,
  requests: l.requests.map((r) => (r.id === id ? { ...r, ...extra, status, history: [...r.history, { at, status, by }] } : r)),
});

/** « Signaler mon transfert » : passe en attente de vérification. N'active rien. Accepté même après expiration. */
export function declareTransfer(l: Ledger, requestId: string, vendorId: string, now = Date.now()): Outcome<null> {
  const r = l.requests.find((x) => x.id === requestId && x.vendorId === vendorId);
  if (!r) return fail(l, "Demande introuvable.");
  if (r.status !== "created") return fail(l, "Ce transfert a déjà été signalé.");
  return done(log(setStatus(l, r.id, "awaiting_verification", now, vendorId), now, "transfer_declared", vendorId, r.id), null);
}

const norm = (s?: string) => (s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const sameTransfer = (a: MonitorEvent, b: MonitorEvent) =>
  a.eventId === b.eventId ||
  (a.operator === b.operator &&
    (a.operatorTxId && b.operatorTxId
      ? norm(a.operatorTxId) === norm(b.operatorTxId)
      : a.amount === b.amount && norm(a.recipient) === norm(b.recipient) && norm(a.sender) === norm(b.sender) &&
        norm(a.reference) === norm(b.reference) && Math.abs(a.receivedAt - b.receivedAt) < 120_000));

/** Enregistre un transfert reçu. Idempotent. Seule la référence peut le relier à une demande, jamais le montant. */
export function ingestTransaction(l: Ledger, e: MonitorEvent, now = Date.now()): Outcome<IncomingTx> {
  const known = l.incoming.find((t) => sameTransfer(t, e));
  if (known) return done(log(l, now, "duplicate_ignored", "monitor", known.eventId, e.eventId), known);
  const match = e.reference ? l.requests.find((r) => norm(r.reference) === norm(e.reference)) : undefined;
  const anomalies: string[] = [];
  if (!e.operatorTxId) anomalies.push("Pas d'identifiant opérateur");
  if (!match) anomalies.push("Aucune demande avec cette référence");
  else {
    if (match.operator !== e.operator) anomalies.push("Opérateur différent");
    if (match.amount !== e.amount) anomalies.push("Montant différent");
    if (e.receivedAt > match.expiresAt) anomalies.push("Reçu après expiration");
    if (match.status === "confirmed") anomalies.push("Demande déjà payée");
    if (match.status === "rejected") anomalies.push("Demande rejetée");
  }
  const linkable = match && (match.status === "created" || match.status === "awaiting_verification") ? match : undefined;
  const tx: IncomingTx = { ...e, status: linkable ? "linked" : "unassigned", requestId: linkable?.id, anomalies };
  return done(log({ ...l, incoming: [tx, ...l.incoming] }, now, "transaction_received", "monitor", tx.eventId, anomalies.join(" · ")), tx);
}

/* ---------- Actions réservées à l'administration (à exécuter sur le serveur) ---------- */

export interface Admin { id: string; isAdmin: true }

export function attach(l: Ledger, admin: Admin, eventId: string, requestId: string, now = Date.now()): Outcome<null> {
  const tx = l.incoming.find((t) => t.eventId === eventId);
  const r = l.requests.find((x) => x.id === requestId);
  if (!tx || !r) return fail(l, "Transfert ou demande introuvable.");
  if (tx.status === "counted") return fail(l, "Ce transfert a déjà servi à un paiement.");
  if (tx.status === "disputed") return fail(l, "Ce transfert est contesté.");
  if (r.status === "confirmed") return fail(l, "Cette demande est déjà payée.");
  const next = { ...l, incoming: l.incoming.map((t) => (t === tx ? { ...t, status: "linked" as const, requestId } : t)) };
  return done(log(next, now, "attached", admin.id, eventId, requestId), null);
}

export function detach(l: Ledger, admin: Admin, eventId: string, now = Date.now()): Outcome<null> {
  const tx = l.incoming.find((t) => t.eventId === eventId);
  if (!tx || tx.status !== "linked") return fail(l, "Seul un transfert rattaché et non comptabilisé peut être détaché.");
  const next = { ...l, incoming: l.incoming.map((t) => (t === tx ? { ...t, status: "unassigned" as const, requestId: undefined } : t)) };
  return done(log(next, now, "detached", admin.id, eventId, tx.requestId ?? ""), null);
}

export interface Extension { vendorId: string; startsAt: number; expiresAt: number }

/** Seule porte d'activation : un transfert reçu, rattaché, au bon montant, jamais déjà compté. */
export function confirmPayment(l: Ledger, admin: Admin, requestId: string, eventId: string, currentExpiry: number, now = Date.now()): Outcome<Extension> {
  const r = l.requests.find((x) => x.id === requestId);
  const tx = l.incoming.find((t) => t.eventId === eventId);
  if (!r || !tx) return fail(l, "Demande ou transfert introuvable.");
  if (r.status === "confirmed") return fail(l, "Cette demande est déjà payée.");
  if (r.status === "rejected") return fail(l, "Cette demande a été rejetée.");
  if (tx.status !== "linked" || tx.requestId !== r.id) return fail(l, "Rattachez d'abord ce transfert à la demande.");
  if (tx.amount < r.amount) return fail(l, "Montant reçu insuffisant.");
  const startsAt = Math.max(now, currentExpiry);
  const extension: Extension = { vendorId: r.vendorId, startsAt, expiresAt: startsAt + SUBSCRIPTION_DAYS * DAY };
  let next = setStatus(l, r.id, "confirmed", now, admin.id);
  next = { ...next, incoming: next.incoming.map((t) => (t.eventId === eventId ? { ...t, status: "counted" as const } : t)) };
  next = log(next, now, "confirmed", admin.id, r.id, eventId);
  next = log(next, now, "subscription_extended", admin.id, r.vendorId, `${new Date(startsAt).toISOString()} → ${new Date(extension.expiresAt).toISOString()}`);
  return done(next, extension);
}

export function rejectRequest(l: Ledger, admin: Admin, requestId: string, reason: string, now = Date.now()): Outcome<null> {
  const r = l.requests.find((x) => x.id === requestId);
  if (!r || r.status === "confirmed" || r.status === "rejected") return fail(l, "Cette demande ne peut plus être rejetée.");
  if (!reason.trim()) return fail(l, "Indiquez le motif du rejet.");
  const freed = { ...l, incoming: l.incoming.map((t) => (t.requestId === r.id && t.status === "linked" ? { ...t, status: "unassigned" as const, requestId: undefined } : t)) };
  return done(log(setStatus(freed, r.id, "rejected", now, admin.id, { rejectReason: reason.trim() }), now, "rejected", admin.id, r.id, reason.trim()), null);
}

/** Contestation, annulation ou inversion : on documente. L'abonnement n'est pas modifié et rien n'est remboursé. */
export function disputeTransaction(l: Ledger, admin: Admin, eventId: string, reason: string, now = Date.now()): Outcome<null> {
  const tx = l.incoming.find((t) => t.eventId === eventId);
  if (!tx || !reason.trim()) return fail(l, "Transfert introuvable ou motif manquant.");
  const next = { ...l, incoming: l.incoming.map((t) => (t === tx ? { ...t, status: "disputed" as const, disputeReason: reason.trim() } : t)) };
  return done(log(next, now, "disputed", admin.id, eventId, reason.trim()), null);
}

export type MonitorState = "connected" | "offline" | "pending" | "error";

/** État de l'application de surveillance d'après son dernier signal (alerte au-delà de 15 minutes). */
export function monitorState(lastSeen: number | null, pending: number, lastError: string | null, now = Date.now()): MonitorState {
  if (lastError) return "error";
  if (lastSeen === null || now - lastSeen > 15 * 60_000) return "offline";
  return pending > 0 ? "pending" : "connected";
}
