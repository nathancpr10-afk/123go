/** Copie locale des demandes du vendeur, en attendant le serveur. Elle ne prouve rien et n'active rien. */
import { emptyLedger, type Ledger } from "./payments";

const KEY = "123go:payments:v1";

export function loadLedger(): Ledger {
  try { return { ...emptyLedger(), ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return emptyLedger(); }
}
export function saveLedger(l: Ledger): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(l)); return true; } catch { return false; }
}
