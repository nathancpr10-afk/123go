# Audit UX/UI de 123go (avant refonte « Mango Glass »)

Base : commit `07a5488`. Méthode : lecture du code et captures 390 × 844. Pas de test sur un vrai téléphone ni avec de vrais utilisateurs.

Priorité : P1 bloque ou trompe, P2 gêne, P3 finition. Verdict : **garder**, **corriger**, **repenser**, **retirer**.

## Problèmes transversaux

| # | Problème | Pourquoi | Correction | Prio | Verdict |
|---|---|---|---|---|---|
| T1 | Aucun mode clair (le choix de thème est lu, mais le CSS n'existe qu'en sombre) | Illisible au soleil | Jetons clair et sombre, choix dans Profil | P1 | repenser |
| T2 | Couleurs écrites en dur dans les composants (`#0C0907`, `#E85D04`…) | Aucun thème possible | Jetons uniquement | P1 | corriger |
| T3 | Orange plein partout (boutons, onglet actif, prix, puces) | Plus de hiérarchie | Mango Glass : vert dominant, prix en accent réservé | P1 | repenser |
| T4 | Tutoiement et vouvoiement mélangés | Ton incohérent | Vouvoiement partout | P2 | corriger |
| T5 | Mêmes cartes encadrées partout | Lassant, tout se vaut | Sections aérées, lignes à chevron, cartes photo | P2 | repenser |
| T6 | Badges « Vérifié », « Signature », « Nouveau » | Interdits par la mission, rien n'est vérifié | Retirer | P1 | retirer |
| T7 | Flou et motif de fond décoratifs, pas d'allègement | Coûteux sur petit Android | Verre seulement sur les couches flottantes, repli opaque, mode économie de données | P2 | corriger |
| T8 | Icônes à aplat pâle, peu lisibles | Demande répétée | Nouveau jeu volumétrique d'après la planche Canva | P1 | repenser |
| T9 | Code mort : tiroir vendeur inaccessible, cartes `feature` et `wide` | Entretien, doublons | Retirer | P3 | retirer |

## Écrans client

| Écran | Problème | Correction | Prio | Verdict |
|---|---|---|---|---|
| Accueil | Une seule photo plein écran : ni intro, ni recherche visible, ni quartiers, ni vendeurs, ni carte | Accueil éditorial : recherche, raccourcis, à la une, sélections, quartiers, carte, nouveautés, boutiques, fil | P1 | repenser |
| Accueil (mobile) | Choix du quartier présent sur ordinateur seulement | Quartier dans l'en-tête mobile | P2 | corriger |
| Navigation | Recherche cachée dans une capsule flottante | Onglet Recherche : Accueil, Recherche, Favoris, Profil | P1 | repenser |
| Recherche | Texte approché seulement : « moins de 2 000 », « près de moi », « ce soir » ignorés, pas de synonymes | Analyse de la phrase, synonymes locaux, critères visibles et retirables | P1 | repenser |
| Filtres | 3 options et la rubrique | Prix, distance, quartier, ouvert, disponible, préparation, rubrique | P1 | corriger |
| Carte | Absente (carte intégrée d'un seul vendeur) | Carte de Ouagadougou : carte/liste, filtres, regroupement, fiche en bas | P1 | ajouter |
| Fiche plat | Pas d'autres plats du vendeur, pas de rubrique sur mobile ; description coupée sous la barre d'action | Ajouter, et laisser la description visible | P2 | corriger |
| Fiche plat | Grand prix, plein écran, WhatsApp et itinéraire distincts, pas d'agrandissement | Demandes de l'utilisateur | — | garder |
| Boutique | Deux boutons d'itinéraire sur la même page | Un seul | P2 | corriger |
| Boutique | WhatsApp réduit à une bulle sans nom | Bouton nommé | P2 | corriger |
| Boutique | Pas de date de mise à jour, pas de signalement | Ajouter | P2 | corriger |
| Boutique | Avis texte et étoiles | Demande de l'utilisateur | — | garder |
| Favoris | Onglets faits de puces de filtre ; « récents » dans un autre style | Sélecteur segmenté, cartes identiques partout | P2 | corriger |
| Compte | S'appelle « Compte », pas de réglage d'affichage | « Profil » avec thème et économie de données | P2 | corriger |
| Aide | Adresse de support non fournie : la carte e-mail reste masquée | **Adresse à fournir** | P1 | en attente |

## Écrans vendeur

| Écran | Problème | Correction | Prio | Verdict |
|---|---|---|---|---|
| Création de boutique | Trop de champs d'un coup, pas de premier plat | Étapes : nom, WhatsApp, lieu, premier plat ; le reste plus tard | P1 | repenser |
| Tableau de bord | Clics WhatsApp non comptés | Les compter | P1 | corriger |
| Tableau de bord | Chiffres de démonstration non signalés ; « heure de pointe » tirée de 2 actions | Mention « démo », seuil minimal | P1 | corriger |
| Plats | Ni pause, ni archive, ni copie ; « référence » et « signature » désignent la même chose | Menu contextuel complet, un seul nom | P2 | corriger |
| Plats | Réordonner par glisser : incertain sur écran tactile | « Monter en tête » reste disponible, à tester sur téléphone | P2 | à vérifier |
| Vitrine | Pas d'annonce temporaire, précision du lieu implicite | Annonce, choix précis/approximatif | P2 | corriger |
| Vitrine | Interrupteur en premier, crayon, « Mes plats », liens dans le profil | Demandes de l'utilisateur | — | garder |
| Abonnement | Prix masqué pendant le lancement | Demande de l'utilisateur (la mission dit 1 000 F : la demande directe prime) | — | garder |

## Arbitrages (vos demandes priment sur le document de mission)

- Prix d'abonnement masqué pendant le lancement.
- Pas d'agrandissement ni de téléchargement des photos (la mission propose une galerie immersive).
- Navigation vendeur à 3 onglets (Vitrine, Stats, Profil) avec « Mes plats » sous le profil, sans onglet Plats en double.
- Avis en texte et notes en étoiles conservés.

## Navigation visée

- **Client** : Accueil · Recherche · Favoris · Profil, et le raccourci Vendeur pour un compte vendeur. La carte s'ouvre depuis l'accueil et la recherche, sans onglet en plus.
- **Vendeur** : Vitrine · Stats · Profil. Depuis Vitrine : Mes plats, modifier le profil, aperçu.

## Parcours visés

- **Client** : ouvrir → voir ou chercher → fiche plat → WhatsApp ou itinéraire → retrouver dans Favoris et récents.
- **Vendeur** : créer le compte → nom, WhatsApp, lieu → premier plat → ouvrir/fermer et disponibilité au quotidien.

## Place des actions

| Action | Type | Place |
|---|---|---|
| Itinéraire | principale (plein) | bas de la fiche et de la boutique, zone du pouce |
| WhatsApp | secondaire nommée | à gauche d'Itinéraire |
| Favori, partage, retour | contextuelles | sur la photo |
| Ouvrir/fermer | principale vendeur | haut de Vitrine |
| Disponible/épuisé | interrupteur | sous chaque plat |
| Supprimer, archiver | destructives | menu « ⋯ », avec annulation ou confirmation |
