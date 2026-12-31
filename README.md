> **Lire d'abord [RELAIS.md](RELAIS.md)** : état actuel et coordination entre assistants.

# 123go

PWA de découverte et de mise en relation entre clients et vendeurs de cuisine locale au Burkina Faso (**Click & Collect**, sans livraison ni panier).

## Lancer le projet

```bash
npm install
npm run dev      # développement
npm run build    # build de production (dist/)
```

## Ce qui est implémenté (MVP)

- **Client** : fil de découverte, recherche (insensible aux accents), filtres (Tout, Près de moi, Ouvert, < 1 000 FCFA, Top note, Vérifié), rubriques, fiche plat, vitrine vendeur, itinéraire Google Maps, favoris (plats et vendeurs), avis avec photo et quartier.
- **Vendeur** : inscription en 2 étapes (compte puis commerce) → arrivée directe dans l'espace vendeur ; tableau de bord de visibilité ; gestion des plats (ajout, photo, modification, disponibilité, suppression) ; vitrine + QR code ; abonnement (statut, formule, expiration, renouvellement Mobile Money simulé).
- **Règle persistante** : un vendeur qui rouvre la PWA retrouve son espace vendeur (`useLaunchRedirect` dans `src/App.tsx`). Le passage côté client est volontaire et ne dure que la session.
- **PWA** : `public/manifest.webmanifest`, `public/sw.js` (coquille hors ligne, cache des images), bannière hors-connexion, images chargées à la demande.

## Architecture

```
src/
  data/        données de démonstration + rubriques
  lib/         types, formats, horaires, géo, router (hash), sélecteurs, image
  store/       store.tsx (données + actions + contrôles d'autorisation), geo.tsx
  components/  UI partagée (ui.tsx, shared.tsx), DishCard, DishSheet, CommerceForm, ClientShell
  pages/       client/, vendor/, auth/
supabase/schema.sql   schéma et politiques RLS prévus
```

**Brancher Supabase** : chaque action de `store/store.tsx` (signUp, signIn, createVendor, saveDish, addReview, track…) correspond à un appel Supabase. Les contrôles actuels (rôle, propriété des données) sont à doubler par les politiques RLS de `supabase/schema.sql`, qui font foi côté serveur.

## Données de démonstration

Vendeurs, plats, avis et statistiques mensuelles du compte vendeur démo sont **fictifs** et signalés comme tels dans l'interface. Compte démo : `70 11 22 33` / `demo1234`. Les photos proviennent de Pexels (usage libre) et d'illustrations générées.

## À confirmer avant mise en production

- Formules, tarifs, durées et limites d'abonnement (aucun tarif n'est inventé dans l'interface).
- Intégration réelle du paiement Mobile Money (Orange Money, Moov Money, Coris Money…).
- Remplacement du stockage local par Supabase (authentification, stockage des photos, RLS).
- Géocodage précis des quartiers (les coordonnées actuelles sont approximatives).
