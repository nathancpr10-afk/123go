# CONTINUATION.md — Reprise du projet 123go (27 déc. 2026)

Document à lire en premier par toute IA ou personne qui reprend le projet.

## 1. Le projet en une phrase
PWA en français de découverte et de mise en relation entre clients et vendeurs de cuisine locale à Ouagadougou (Click & Collect, sans panier ni livraison). Stack : React + Vite + Tailwind, données locales (`localStorage`) en démo, Supabase prévu (schéma dans `supabase/`).

## 2. Règles absolues (voir `LAWS.md`)
- Click & Collect uniquement : pas de panier, pas de commande, pas de livraison.
- Aucun `tel:` : contact client ↔ vendeur uniquement par WhatsApp.
- Aucun numéro personnel codé en dur (variables `VITE_*` et table `app_settings`).
- Cibles tactiles ≥ 44 px.

## 3. Direction visuelle décidée
**« Braise et safran »** (choix de l'utilisateur, 27 déc. 2026).
- Caractère : chaleureux, direct, de quartier.
- Univers : maquis, charbon de braise, épices.
- Couleur réservée aux photos des plats et aux couvertures des vendeurs ; les surfaces restent neutres.
- Signature proposée : un point de couleur qui indique si la boutique est ouverte.
- **Pas encore appliquée** dans le code. Les documents se contredisent encore (`LAWS.md` = Braise & Safran ; `IMPLEMENTATION_PLAN.md` / `QUALITY_CHECKLIST.md` = Botanical Prestige ; `PROGRESS.md` = thème `#110E0C` / `#E85D04`). À trancher dans `src/index.css` avant toute retouche.

## 4. Méthode validée par l'utilisateur
- Skill **unslop** (`.agents/skills/unslop/SKILL.md`) : audit, direction, puis neuf passes dans l'ordre (espacement, couleur, icônes, copy, type, mise en page, détails, visuels, animation). **Attendre l'accord de l'utilisateur après la direction avant de modifier.**
- Les fichiers `references/` et `scripts/` du skill ne sont pas dans l'archive : seul `SKILL.md` est disponible.
- Vérification visuelle : pas d'outil de capture disponible dans le chat. Options : captures d'écran fournies par l'utilisateur, ou Claude Code en local avec Playwright.

## 5. Modifications faites pendant cette session
Fichiers modifiés (à relire) :
- `src/pages/vendor/Subscription.tsx` : le bouton « Créer la demande » **ne prolonge plus l'abonnement** (avant, il l'accordait sans paiement). Retrait de `renewSubscription` de ce composant.
- `src/lib/crypto.ts` : suppression du repli base64 ; sans `crypto.subtle` (HTTP hors localhost), une erreur explicite est levée.
- `src/store/store.tsx` : `signIn` et `signUp` attrapent cette erreur et la renvoient proprement (sinon le bouton reste bloqué).
- `src/pages/auth/Auth.tsx` : `CommerceSetup` redirige dans un `useEffect` (et non plus pendant le rendu) ; import `useEffect` ajouté.
- `supabase/payments_and_subscriptions.sql` : numéro `57866641` retiré du schéma et de la règle RLS ; nouvelle table `app_settings` (clé `payment_recipient_phone`, à renseigner côté serveur) ; `telecel_money` ajouté à `payment_transactions`.
- `src/components/ui.tsx` : boutons `sm` passent de 36 px à 44 px de haut.
- `src/pages/client/VendorPage.tsx` : suppression du bouton « Noter » en double dans le titre de section (le bloc d'étoiles reste) ; import `MessageSquarePlus` retiré.

**Non recompilé.** Il manque `node_modules`, et le `tsconfig.json` n'est pas compatible avec le `tsc` disponible. `preview.html` est donc **obsolète** : relancer `npm install` puis `./audit.sh` (qui régénère `preview.html`).

## 6. Problèmes connus et non traités
- **Politique RLS `events`** : `with check (true)` ; n'importe qui peut insérer des événements de visite pour n'importe quel vendeur. Solution : fonction serveur ou limitation de débit.
- **Mots de passe en démo** : SHA-256 côté client avec l'identifiant comme sel, stocké dans `localStorage`. Acceptable en démo uniquement ; la production passera par Supabase Auth.
- **Contrôles de rôle côté interface uniquement** (`VendorRoutes`, `Forbidden`) : le vrai contrôle doit venir des politiques RLS.
- **Pages non entièrement relues** : `VendorPage.tsx` (fin du fichier), `Dishes.tsx`, `Storefront.tsx`, `Favorites.tsx`, `Help.tsx`, `Account.tsx`, `DishSheet.tsx`, `CommerceForm.tsx`.
- **Documents d'audit périmés** : `QUALITY_CHECKLIST.md` affirme que certaines règles sont « appliquées » sans preuve de rendu. À corriger après le premier vrai passage visuel.
- **Images** : 9 JPEG de `src/assets/` (3,8 Mo), à convertir en WebP.
- **Dossiers manquants dans l'archive** : `admin-app/` et `payment-monitor-app/` (mentionnés dans `HANDOFF.md`) ne sont pas dans cette archive.

## 7. Tâches restantes (dans l'ordre suggéré)
1. Trancher la direction de marque et l'appliquer dans `src/index.css` (couleurs, typographie).
2. Recompiler : `npm install`, `./audit.sh`. Corriger toute erreur TypeScript.
3. Obtenir un rendu réel (captures ou Claude Code + Playwright) et faire les passes `unslop` validées.
4. Brancher Supabase : Auth, tables, RLS (`supabase/schema.sql` et `payments_and_subscriptions.sql`), stockage des photos.
5. Sécuriser `events` et la vérification des paiements (validation manuelle depuis l'admin).
6. Convertir les images en WebP.

## 8. Commandes utiles
```bash
npm install
npm run dev          # développement
./audit.sh           # tsc + build + preview.html + impeccable
```
Compte démo vendeur : `70 11 22 33` / `demo1234` (fictif).

## 9. Ajouts (boutons, liste des 150 règles fournie par l'utilisateur)
- `src/pages/vendor/Dishes.tsx` : suppression d'un plat en contour rouge (règle 98), plus de bouton plein.
- `src/components/ui.tsx` : CTA principal 48 px, secondaires 44 px (règle 94) ; `IconButton` 44 px (règle 99).
- Conflits à trancher, non appliqués : règle 84 (`backdrop-filter` dans `src/index.css` ligne 94 et plusieurs `backdrop-blur` dans la navigation) ; règle 55 (graisses 700–800 interdites par `unslop`, mais les titres en `font-bold` restent) ; règle 117 (masonry) contre la grille retenue dans `DESIGN.md`.
- Non vérifié : règle 150 (`audit.sh` = 0 erreur). Relancer `./audit.sh` chez vous.

## 10. Ajouts (suite des 150 règles)
- Règle 84 appliquée : `backdrop-blur-*` retiré de 11 emplacements (`ClientShell`, `DishSheet`, `shared`, `Home`, `Dishes`, `VendorShell`) et `backdrop-filter` retiré de `.glass-bar` dans `src/index.css`. Le fond reste opaque à 94 %.
- Règle 79 appliquée : rayons de 20 et 22 px remplacés par 16 px (`DishSheet`, `Home`, `Dashboard`).
- Règle 86 appliquée : ombres `shadow-sm` retirées des boutons icône de `VendorPage`.
- Règle 100 appliquée : pression `scale(0.97)` dans `Button`. Durée à 80 ms non appliquée (ajuster si besoin).
- Règles 85 et 30 appliquées : les deux halos radiaux braise de `.bg-sahel` (`src/index.css`) sont retirés. Le motif géométrique discret est conservé ; à retirer si la direction l'exige.
- À vérifier au rendu : ces changements modifient l'apparence (fonds et coins). Ils n'ont pas été vus à l'écran.

## 11. Ajouts (règles 27, 91, 92 : un seul CTA plein par écran)
- `src/pages/vendor/Storefront.tsx` : le bouton « Copier le lien » passe en contour (il y avait deux boutons pleins avec « Gérer mes plats »).
- Vérifiés et conformes : `Dashboard` (bannière de bienvenue et carte « Ajouter » sont exclusives), `Favorites` (boutons vides uniquement), `Dishes` (boutons pleins dans les fenêtres modales), `Auth` et `Account` (un seul plein par écran).
- Non vérifié au rendu : espacements des formulaires (règle 39).

## 12. Refonte « Braise et safran » (passe du 27 déc. 2026, soir)
- Palette : déjà alignée dans `src/index.css` (fond `#0C0907`, accent `#FF7A33`, braise `#C23B06`, safran `#F0B45C`, vert réservé aux statuts). Aucun changement de couleur nécessaire.
- Cibles tactiles : tous les boutons icône interactifs passent à 44 px (`size-11`) : `DishSheet`, `Auth`, `VendorPage`, `Dishes`, `shared` (FavButton), `ClientShell`. Règles 99 et 146.
- Non fait : refonte complète des 9 écrans du texte « SAF » (dispositions, masonry, halos, animations). Décision reportée : sans capture d'écran, les changements de mise en page ne sont pas vérifiables. La règle 117 (masonry) reste en conflit avec `DESIGN.md`.
- Non fait : `npm run build` et `./audit.sh` (dépendances absentes). À relancer.
- Skill proposé : `ui-rules-refonte` (non enregistré depuis ce chat ; à télécharger si vous voulez le réutiliser).

## 13. Corrections de la première page (capture du 27 déc., 22 h 10)
- `src/components/DishCard.tsx` : prix déplacé sous le titre, aligné à gauche, en accent (règle 109).
- `src/pages/client/Home.tsx` : bouton « Espace vendeur » en style discret (fond sombre, contour léger, coins 12 px, sans dégradé ni ombre). Il ne concurrence plus la photo (règles 91, 90, 67).
- `src/components/ClientShell.tsx` : onglet « Activité » renommé « Favoris » (même icône cœur, même page).
- Non fait : déplacer le bouton filtre dans la barre de recherche (changement de mise en page). Les trois commandes restent en haut à droite de la photo.
- À vérifier au rendu après `./audit.sh`.

## 14. Fiche plat (capture du 27 déc., 22 h 16)
- `src/components/DishSheet.tsx` : espace réduit entre le haut de la fiche et la photo (en-tête `pt-2 pb-1`, zone photo `pt-1`) ; marge basse de la barre d'actions augmentée (`pb-4`).
- Badges et pills : la pastille « Disponible / Ouvert » devient un bloc à coins 12 px (règle 90, pills réservées aux filtres) ; le badge « Voir boutique » et la note sur la photo passent à 10 px (règle 89).
- Non fait : rendre la galerie de photos plus compacte, et revoir les étoiles de notation à droite du titre (règle 1, trop d'éléments à côté du titre).
- À vérifier au rendu après `./audit.sh`.

## 15. Boutique et menu (capture du 27 déc., 22 h 17)
- `src/components/DishSheet.tsx` : le bouton « Voir boutique » (pilule orange) est remplacé par une simple flèche discrète ; le libellé reste lisible par les lecteurs d'écran.
- `src/pages/client/VendorPage.tsx` : le menu passe de lignes horizontales (photo 80 px) à une grille de cartes : 2 colonnes sur mobile, 3 sur bureau, photo en 4/5 dominante, nom, prix en accent en dessous. Le badge « Signature » est sur la photo, le cœur en haut à droite. La description n'est plus affichée dans la grille (visible dans la fiche plat).
- À vérifier au rendu : la hauteur des cartes et la lisibilité des noms longs.

## 16. Recherche (capture du 27 déc., 22 h 12)
- `src/pages/client/Home.tsx` : sans historique, la recherche propose les rubriques (boutons de 44 px) au lieu du texte « Aucune recherche récente ». Toucher une rubrique lance la recherche.
- Champ de recherche : hauteur 44 px et coins 12 px (règles 146 et 90).
- Non fait : masquer la barre du bas pendant la recherche (changement de mise en page).

## 17. Filtres (capture du 27 déc., 22 h 21)
- `src/pages/client/Home.tsx` : options et catégories passent de lignes pleine largeur à des pastilles compactes (hauteur 44 px, coins arrondis), en retour à la ligne. Sélection : contour et fond orange léger, coche orange, et `aria-pressed` pour les lecteurs d'écran. Le bouton « Afficher les plats » reste le seul plein.
- Vérifier au rendu après `./audit.sh` : l'équilibre des balises JSX dans ce fichier (le contrôle grossier a été fait à la main).

## 18. Activité / favoris (capture du 27 déc., 22 h 26)
- Bug de contraste corrigé : `bg-ink` (clair en mode sombre) sous du texte blanc rendait les badges de catégorie illisibles. Badges sur photo (`DishCard.tsx`, 3 emplacements) : fond sombre translucide `#0A0806/80`, coins 10 px (règle 89).
- `src/components/ui.tsx` : les puces actives (onglets « Plats / Vendeurs », filtres) passent de fond blanc à une teinte orange légère avec contour orange ; hauteur 44 px (règle 146).
- À vérifier : la tonalité `ink` de `Tag` (ui.tsx, ligne ~272) utilise aussi `bg-ink text-white` ; à corriger si elle est utilisée.
- Non fait : la grille « Récemment consultés » laisse une demi-colonne vide quand il n'y a qu'un plat (choix de mise en page).

## 19. Compte (capture du 27 déc., 22 h 27)
- `src/pages/client/Account.tsx` : « Passer en espace vendeur » passe d'un dégradé et d'une ombre à une couleur pleine `piment` (règles 67, 85, 86).
- `Se déconnecter` (Account) et `Supprimer` (Dishes) : le contour et le texte rouges étaient écrasés par le style `outline` (bordure blanche). Ajout de `!` devant les classes, pour que le rouge l'emporte (règle 98).
- Non fait : la mise en page de la page Compte est correcte ; rien d'autre à corriger au vu de la capture.

## 28/12/2026 — audit complet

- Cause racine corrigée : `animation-fill-mode: both` sur un `transform` enfermait les éléments `position: fixed`.
- `LAUNCH_FREE` vit dans `src/lib/config.ts`.
- SQL testé sur Postgres 16 local avec un schéma `auth` simulé ; Supabase non connecté.
- Rien n’est publié : attendre la demande explicite de l’utilisateur avant tout `git push`.
- `uploads/` (captures, anciennes consignes contradictoires) est versionné dans un dépôt public : décision en attente.

## 29/12/2026 — boucle « gestes, découverte, partage »

- Ajouté : retour du téléphone qui ferme les panneaux (`src/lib/ux.ts`), position de liste retrouvée, glisser pour fermer, piège de focus, annulation après suppression d’un plat, puces de filtres, suggestions de recherche, double touche = favori, photo en grand, partage d’un plat, barre du bas qui se range, balises de partage (`public/partage.jpg`), titres de page, raccourcis PWA.
- Non fait volontairement : « tirer pour actualiser » (données locales, ce serait factice) ; `robots.txt` (ignoré sous un sous-chemin GitHub Pages).
- Priorité suivante : poids. La construction publiée fait 1 502 ko (935 ko compressés) dans un seul `index.html` (photos incluses). Retirer `vite-plugin-singlefile` et mettre les fichiers `assets/` en cache dans `sw.js`, puis vérifier avec un vrai `npm run build`.
- Identité : les documents fournis demandent un thème crème sans mode sombre ; l’utilisateur a choisi « Braise et safran », conservé.
- Non publié : attendre une demande explicite avant tout `git push`.

## 29/12 — Nouvelles icônes et formes (local, non poussé)
- Icônes originales à deux tons : `scripts/gen_icons.py` génère `src/components/icons.tsx` (lucide n'est plus importé).
- Formes dans `src/index.css` : `.goutte`, `.jeton`, `.bulle`, `.quai` (barre du bas flottante).
- Rangement : fiche plat (retour à gauche, partage + cœur à droite), Compte sans doublons, pas de bouton Renouveler tant que `LAUNCH_FREE`.
- Vérifié en navigateur simulé 390x844. Non vérifié : vrai téléphone, build Vite de production.

## 29/12 (suite) — Espace vendeur et plats
- Liste « Mes plats » en deux colonnes avec grandes photos ; bouton Modifier en pastille.
- Stats : « Gérer » retiré ; plats les plus vus et heure de pointe en tête.
- Fiche plat : bouton agrandir et visionneuse supprimés.
- Avis écrits supprimés : seules les notes par étoiles restent.
- Vendeur : onglet Compte retiré de la barre (Boutique, Plats, Stats). Mobile : raccourci « Espace vendeur » dans l'en-tête de l'espace client.

## 29/12 (corrections après retour utilisateur)
- Compte vendeur : /pro/compte et /pro/aide restent dans l'espace vendeur ; barre vendeur = Boutique, Stats, Compte.
- Client vendeur sur mobile : un seul accès « Vendeur » dans la barre du bas (bouton flottant de l'accueil supprimé).
- Stats : carte « Ta boutique » supprimée. Mes plats : mêmes cartes que la boutique publique.
- Aide : les cartes support « Non configuré » sont masquées tant que VITE_SUPPORT_* est vide.
- En attente de l'utilisateur : photos babenda, dégué, foutou, bissap, sauces feuilles (Tô, haricots, riz arachide réutilisent des photos d'autres plats).

## 30/12/2026 — passe audit : navigation, recherche, carte, vendeur (local, non poussé)

Reprise des deux passes interrompues (navigation/boutons, puis accueil/recherche) puis boucle sur le reste de `AUDIT.md`, dans le même ordre. Chaque tâche : modification, `npx tsc --noEmit` + `npm run build` propres, commit local. Base publiée inchangée : `812030c`. Commits locaux (par-dessus) :

- `f0aeadd` Navigation : quai client Accueil · Recherche · Favoris · Profil (+ raccourci Vendeur), `/recherche` ouvre la page de recherche, onglet actif = Accueil y compris fiche boutique, tiroir et en-tête bureau alignés, rail vendeur Vitrine · Statistiques · Profil en principal (le reste en secondaire), « Compte » devient « Profil ».
- `232f2ba` Recherche comprise : la phrase tapée est analysée (prix « moins de 2 000 » / « 1 500 F » / « pas cher », « près de moi », « ouvert / ce soir »), critères visibles et retirables un par un, synonymes locaux (tô ↔ foutou, braisé ↔ grillé…), champ « Prix maximum » du panneau enfin appliqué (il était ignoré), débordements petit écran corrigés (`min-w-0`).
- `85417a4` Boutique : WhatsApp nommé, un seul bouton Itinéraire, « dernière mise à jour », signalement de boutique.
- `58802c9` Fiche plat : WhatsApp nommé (mobile + bureau), rubrique sur mobile, description entière, section « Autres plats de la boutique ».
- `729e9f9` Favoris : sélecteur segmenté Plats/Vendeurs, récents dans la même grille de cartes.
- `5430503` Carte de Ouagadougou (`/carte`, depuis l'accueil et la recherche, sans onglet) : carte OSM à la demande, filtres Ouvert / Près de moi / rubriques, liste par distance, fiche épinglée en bas avec Itinéraire.
- `63d29b5` Tableau de bord : clics WhatsApp comptés (nouvel événement jusqu'au schéma Supabase), mention « chiffres de démonstration », seuil de 10 pour l'heure de pointe.
- `8da29b4` Création de boutique en 3 étapes (nom + WhatsApp → lieu → le reste), enchaînement direct sur le premier plat par `/pro/plats?ajouter=1`. Formulaire d'édition inchangé.
- `6b49f21` Filtres : le quartier filtre vraiment et devient accessible sur téléphone (panneau de filtres, synchronisé avec l'en-tête), filtre « Disponible seulement ».
- `5923952` Mes plats : archiver/restaurer (champ `archived`, masqué partout côté client), dupliquer, « référence » renommée « signature » partout. La pause reste l'interrupteur Disponible/Épuisé.
- `cc90237` Nettoyage : variantes mortes de `DishCard` retirées, ton d'étiquette « ink » retiré, plus de couleur codée en dur dans les composants (jetons partout).
- `22f5d67` Annonce temporaire vendeur (`announcement`), éditable dans le formulaire du commerce, bandeau sur la boutique publique.

Vérifié à chaque tâche par `tsc` + `vite build` (sortie locale ≈ 1 525 ko / 941 ko gzip ; le poids reste le chantier déjà noté : sortir du fichier unique). Non vérifié : vrai téléphone.

Reste à faire / en attente :
- Adresse e-mail de support (audit P1 « en attente ») : toujours en attente du client — la carte reste masquée tant que `VITE_SUPPORT_*` est vide.
- Filtre « préparation » de l'audit : aucun temps de préparation dans le modèle de plat ; rien à afficher sans inventer de données.
- Sections éditoriales de l'accueil (audit) : le fil photo actuel est conservé tel quel (décision postérieure à l'audit) ; carte, quartiers, nouveautés restent à décider si l'utilisateur les demande.
- Badges « Signature » / « Nouveau sur 123go » conservés : ce sont des demandes/utilisations postérieures à l'audit, tranchées dans le code publié.
- Supabase non connecté, RLS `events` toujours permissive, photos de plats réelles en attente, dossier `uploads/` public : inchangés.
- Rien n'est publié : attendre le « maj » explicite de l'utilisateur avant tout `git push`.

## 30/12/2026 (suite) — demandes utilisateur après la passe audit

- Quai mobile : l'onglet Recherche est retiré de la barre du bas (demande explicite, déroge à la navigation visée de l'audit). Barre du bas = Accueil · Favoris · Profil (+ raccourci Vendeur). La recherche reste accessible par la loupe de l'accueil ; en-tête bureau, tiroir et route `/recherche` conservent les quatre destinations.
- Fiche plat : la carte qui emmenait à la page boutique est remplacée, dans la fiche même, par les informations du vendeur (avatar, nom, quartier/distance, note et avis, statut, présentation courte), suivies du menu complet du vendeur (ordre de sa boutique, épuisés marqués) ; un toucher change de plat dans la fiche. WhatsApp nommé / Itinéraire restent épinglés en bas.
- Carte : l'intégration OpenStreetMap ne montrait qu'un repère ; elle est remplacée par des tuiles OSM interactives maison — un repère par vendeur filtré, glisser pour déplacer, zoom +/−, point bleu de l'utilisateur avec recentrage, toucher un repère ou une ligne de la liste = sélection + recentrage sur la boutique.
- Espace vendeur : « Aperçu de ma vitrine » supprimé (bas de la vitrine et en-tête bureau) ; bouton « Envoyer sur WhatsApp » de l'édition du profil supprimé (seul « Copier le lien » subsiste). « Vue client » conservé.
- Vérifié par captures (`captures-123go/`, navigateur sans tête 390×844, scripts `shoot.mjs`/`shoot2.mjs`/`mapshot.mjs`) : quai à trois onglets, fiche avec infos + menu, carte à repères multiples, vitrine et édition nettoyées. Non poussé : attendre le « maj ».

## 30/12/2026 (suite) — fiche plat en grille, étoiles retirées, Ma boutique en haut, appuis élastiques

- Fiche plat : le menu du vendeur en bas n'est plus une liste en bande mais une grille photo 2 colonnes comme « Mes plats » (photo, nom, prix, badge Épuisé).
- Étoiles retirées de la fiche plat (notation interactive « Notez ce plat » supprimée, icônes étoiles supprimées aussi) : on ne note pas avant d'avoir goûté — la notation reste sur la page boutique dans les avis ; la fiche montre la note des clients précédents en texte (« Note 4,7 · 3 avis »).
- Le bloc vendeur de la fiche ressort pour une idée rapide : rubrique, nom, quartier et distance, repère du lieu (landmark, ex. « À côté de la pharmacie… »), horaires complets (statut détaillé), note en texte, présentation.
- Vitrine vendeur : l'encadré « Ma boutique » passe en premier, au-dessus de l'interrupteur ouvrir/fermer ; tout l'encadré est cliquable (ouvre l'édition), le bouton crayon est supprimé (chevron à la place).
- Animations tactiles (carte blanche utilisateur) : classe `juicy` sur les boutons partagés — appui écrasé à 92 % avec éclaircissement, rebond élastique au relâchement (vérifié par capture : transformation 0,92 pendant l'appui, 1,01086 juste après relâchement) ; les boutons `jeton` à 95 %, les pastilles `goutte` à 88 %, onglets du quai à 92 % ; transition de base élastique sur tous les boutons ; `prefers-reduced-motion` toujours respecté.
- Vérifié par `tsc` + build à chaque tâche et captures `captures-123go/v3-*.png` (+ `planche-v3.png`, scripts `shoot3.mjs`/`pressshot.mjs`). Non poussé : attendre le « maj ».

## 30/12/2026 (suite) — navigation normalisée d'après les standards des applis (recherche internet)

- Recherche en ligne avant réécriture (Material Design 3, Apple HIG, Nielsen Norman Group, analyses Deliveroo/Uber Eats/Glovo) : barre basse 3–5 destinations, icône + libellé toujours visibles (jamais d'icônes seules), barre toujours présente (jamais masquée au défilement), état actif signalé par remplissage + couleur (pas la couleur seule), cibles ≥ 48 px, libellés d'un ou deux mots simples.
- Quai mobile (client et vendeur) : tous les libellés sont désormais toujours visibles en colonne icône+texte (avant : seuls l'onglet actif et, sans page active, tout le monde avait un nom ; les autres onglets étaient des icônes anonymes). L'onglet actif reste une pastille pleine, et son icône joue une courte animation « pop » à chaque changement d'onglet (vérifiée en capture : animation `pop` sur l'icône Favoris activée). Hauteur 56 px, cibles ≥ 48 px. L'onglet Recherche reste hors de la barre du bas (demande explicite toujours respectée).
- La barre du bas ne se range plus au défilement vers le bas (comportement qui désoriente) : elle reste toujours visible ; mesuré en navigateur (bas du ruban = bas de l'écran à toutes les positions de défilement). Vibration douce (8 ms) au toucher d'un onglet.
- Bureau : le bouton hamburger affiche aussi le mot « Menu » sur grand écran (les études montrent que le libellé rend le menu plus découvrable que les trois traits seuls) ; classe `juicy` ajoutée ; transition élastique ajoutée aux cartes tactiles (`article`) pour des appuis/relâchements cohérents partout.
- Vérifié par `tsc` + build et captures `captures-123go/v4-*.png` (+ `planche-v4.png`, scripts `shoot4.mjs`/`shoot4b.mjs`/`diag.mjs`) : accueil et défilement (ruban fixe, libellés visibles), page Favoris (pastille active + animation), carte, en-tête bureau avec « Menu » et recherche proéminente. Non poussé : attendre le « maj ».

## Lot 6 — 31/12 : retour avant le « jaune », identité « L'étal » (local, non publié)
- Base `a4ab94d` ; la version Mango/accueil éditorial reste sur la branche `essai-mangue`.
- Conservés : bloc boutique, plats dans la vitrine, paiement traçable, correctif de débordement de la carte.
- Palette du cahier des charges, thème sombre retiré, accueil en mosaïque, auvent et étiquettes.
- Non traité du cahier : service worker et mise à jour PWA, budgets de performance, tests en CI, rayons hors 8/12/16/999 encore présents dans d'anciens composants, données de démonstration.
