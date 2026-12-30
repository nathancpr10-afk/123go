/** Pendant le lancement, l'abonnement est gratuit jusqu'à nouvel ordre.
 *  Passer à false réaffiche le tarif et réactive l'expiration des boutiques. */
export const LAUNCH_FREE: boolean = true;
export const PRICE_LABEL = "1 000 F";
/** Adresse du support, affichée dans l'aide dès qu'elle est renseignée. */
export const SUPPORT_EMAIL: string = (import.meta.env?.VITE_SUPPORT_EMAIL as string | undefined)?.trim() || "";
