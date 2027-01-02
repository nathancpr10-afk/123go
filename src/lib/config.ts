/** Pendant le lancement, l'abonnement est gratuit jusqu'à nouvel ordre.
 *  Passer à false réaffiche le tarif et réactive l'expiration des boutiques. */
export const LAUNCH_FREE: boolean = true;
export const PRICE_LABEL = "1 000 F";
/** Adresse du support, affichée dans l'aide dès qu'elle est renseignée. */
export const SUPPORT_EMAIL: string = (import.meta.env?.VITE_SUPPORT_EMAIL as string | undefined)?.trim() || "nova.picks10@gmail.com";
/** Durée de l'essai gratuit vendeur : pas encore décidée. Aucune durée n'est affichée tant que c'est null. */
export const TRIAL_DAYS: number | null = null;
export const VENDOR_WELCOME = "Bonne nouvelle : pendant le lancement, ta boutique est gratuite — 0 F, sans frais cachés. On préfère te voir vendre tes plats que te facturer avant ton premier client.";
