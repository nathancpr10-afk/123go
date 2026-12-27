# UX audit — état après refonte visuelle V3

## Changements appliqués dans cette passe
- Nouvelle direction « Marché vivant » : indigo encre, fond minéral, accent maïs, vert limité aux statuts, rouge terre pour les états négatifs.
- Suppression des polices Google distantes au profit de system-ui.
- Logo uniformisé en `123go` sans point.
- Suppression du mode sombre de l'initialisation et de l'écran Compte.
- Suppression du bandeau Démo et du grand titre promotionnel sur l'accueil.
- Feed passé en colonnes masonry avec deux proportions d'images.
- Prix déplacé sous le nom du plat dans les cartes.
- Sélection du quartier reliée au filtrage effectif du catalogue local.
- Couche glass/blur retirée; header opaque.
- Cibles tactiles et focus visibles à renforcer/contrôler sur les écrans restants.

## À vérifier avant publication
1. Lancer `npm ci` puis `npm run build` et corriger toute erreur TypeScript/Vite.
2. Tester visuellement à 390 px et 1440 px.
3. Vérifier les parcours fiche plat, fiche vendeur et Itinéraire.
4. Vérifier que le filtre quartier correspond exactement aux valeurs réelles de `vendor.quartier`; prévoir une normalisation/alias si les données utilisent des variantes.
5. Vérifier les cibles tactiles de toutes les icônes et contrôles.
6. Vérifier les contrastes calculés sur les composants réels, y compris les états désactivés.
7. Remplacer les données et photos de démonstration par des contenus vérifiés avant lancement.
8. Supprimer les formulations Click & Collect / commande / chat / WhatsApp primaire des autres écrans.
9. Connecter Supabase et le backend avant toute donnée réelle ou paiement.

## Limite de cette passe
L'installation des dépendances a expiré dans l'environnement de travail. Le build de production n'a donc pas pu être exécuté; la validation visuelle navigateur reste à faire.
