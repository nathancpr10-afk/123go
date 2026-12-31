> **Lire d'abord [RELAIS.md](RELAIS.md)** : état actuel et coordination entre assistants.

# HANDOFF — 123go : tout ce qu'il faut pour reprendre là où l'assistant précédent s'est arrêté

> **Lis ce document en entier avant de toucher au code.** Il contient l'état exact du projet,
> toutes les décisions déjà prises (et pourquoi), les règles non négociables, les pièges déjà
> rencontrés, et ce qui reste à faire. Le journal `CONTINUATION.md` raconte le détail des lots ;
> ce HANDOFF est la synthèse complète et autonome.
> Langue de travail et de l'interface : **français**, vouvoiement partout dans l'interface.

---

## 1. Le projet en bref

- **123go** : application mobile-first (PWA-like, web) de **Click & Collect** alimentaire à
  **Ouagadougou, Burkina Faso**. Les clients découvrent les plats des maquis/vendeurs locaux,
  puis commandent via **WhatsApp** — il n'y a **aucun panier, aucune commande, aucune livraison**
  dans l'app (c'est une loi du produit, voir §3).
- Dépôt GitHub public : `nathancpr10-afk/123go`. Le code de travail est dans le dossier `123go/`
  de ce workspace (clone local). Le commit publié de référence est **`812030c`**.
- **Tout le travail depuis `812030c` est commité LOCALEMENT et rien n'est poussé.**
  Règle absolue : **ne jamais `git push` sans que l'utilisateur dise « maj »** (voir §3).
- Stack : **Vite + React + TypeScript**, build **un seul fichier** `dist/index.html`
  (~1 528 kB brut / ~943 kB gzip — le poids du fichier unique est un chantier connu, §12).
  Pas de backend réel : données démo en mémoire/store local, Supabase pas encore connecté.

---

## 2. État exact au moment de la passation (30/12/2026)

- **HEAD local : `12e06e6`** (juste au-dessus du HANDOFF lui-même, qui sera le commit suivant).
  Arbre de travail propre avant ce document.
- **Build vérifié** : `npx tsc --noEmit && npm run build` → propre, `dist/index.html` 1 528,58 kB / gzip 942,89 kB.
- **Aperçu** : serveur Vite Preview sur le port **4173** (`npm run preview -- --host 0.0.0.0 --port 4173`),
  déjà lancé et fonctionnel (HTTP 200) dans l'ancien environnement — à relancer si besoin.
- **Identité git du dépôt** (déjà configurée, ne pas changer) : `Claude <noreply@anthropic.com>`.
  (Un premier commit avait échoué faute d'identité : elle est réglée localement au repo.)

### Historique complet des commits locaux (du plus récent au plus ancien)

```
12e06e6 Navigation normalisée d'après les standards des applis : libellés toujours visibles,
        barre fixe au défilement, animation pop de l'onglet actif, mot « Menu » sur bureau
2483cfa Reprise du 30/12 (suite) : grille fiche plat, étoiles retirées, Ma boutique en haut, appuis élastiques
352c099 Animations tactiles : appuis plus marqués (écrasement franc et éclaircissement)
9335041 Animations tactiles : chaque appui a du ressort
af16395 Vitrine vendeur : « Ma boutique » en premier, entièrement cliquable, sans crayon
af4cc2b Fiche plat : menu du vendeur en grille 2 colonnes, infos qui ressortent, étoiles retirées
08559d5 Reprise du 30/12 (suite) : demandes utilisateur consignées (quai, fiche plat, carte, espace vendeur)
ed0ec4d Carte : de vrais repères pour chaque vendeur (tuiles OSM déplaçables)
a66c0d6 Espace vendeur : retrait de « Aperçu de ma vitrine » et du bouton d'envoi WhatsApp
c1d5368 Carte : chargée dès l'ouverture avec tous les vendeurs de la ville (SUPPLANTÉ par ed0ec4d)
6dc5bc9 Fiche plat : infos du vendeur et tout son menu en bas de la fiche
7a30bd9 Quai mobile : retrait de l'onglet Recherche en bas (demande utilisateur)
85ec1c0 Reprise du 30/12 : passe audit consignée (navigation, recherche, carte, vendeur)
22f5d67 Vitrine : annonce temporaire du vendeur, affichée aux clients            (audit T12)
cc90237 Nettoyage audit : cartes mortes retirées, plus de couleur écrite en dur  (audit T11)
5923952 Mes plats : archiver/restaurer et dupliquer, un seul nom « signature »   (audit T10)
6b49f21 Filtres : le quartier filtre vraiment (aussi sur téléphone), « Disponible seulement » (T9)
8da29b4 Création de boutique en trois étapes, enchaînement sur le premier plat   (audit T8)
63d29b5 Tableau de bord : clics WhatsApp comptés, chiffres de démo signalés...    (audit T7)
5430503 Carte de Ouagadougou : nouvel écran /carte, depuis l'accueil et la recherche (audit T6)
729e9f9 Favoris : sélecteur segmenté Plats/Vendeurs, récents dans la même grille  (audit T5)
58802c9 Fiche plat : WhatsApp nommé, rubrique sur mobile, description entière...  (audit T4)
85417a4 Boutique : WhatsApp nommé, un seul itinéraire, date de mise à jour...    (audit T3)
232f2ba Recherche comprise : prix tapé appliqué, critères de la phrase retirables (audit T2)
f0aeadd Navigation : Accueil · Recherche · Favoris · Profil (client)...          (audit T1)
812030c ← PUBLIÉ / base de départ de tout ce travail local
```

Ordre inverse de lecture : `812030c` = base publiée ; tout ce qui est au-dessus est local uniquement.

---

## 3. Règles non négociables

### Lois du produit (rappelées dans `CONTINUATION.md` / `LAWS.md`)

1. **Click & Collect uniquement** : aucun panier, aucune commande, aucune livraison dans l'app.
2. **Aucun `tel:`** — contacts uniquement via **WhatsApp** (boutons nommés : « WhatsApp {vendeur} »).
3. **Aucun numéro personnel codé en dur** : passer par `VITE_*` ou `app_settings`.
4. **Cibles tactiles ≥ 44 px** (48 px visés pour la navigation basse).
5. **Vouvoiement** dans tous les textes affichés à l'utilisateur.

### Décisions explicites de l'utilisateur (à respecter même si un audit dirait le contraire)

1. **Jamais de `git push` sans le mot « maj » explicite de l'utilisateur.** Tout est en commits locaux.
2. **Barre du bas mobile = Accueil · Favoris · Profil uniquement.** L'onglet **Recherche a été
   retiré de la barre du bas à sa demande expresse** (il déroge à la navigation visée par l'audit).
   La recherche reste accessible : loupe sur l'accueil, en-tête bureau, tiroir, route `/recherche`.
3. **Fiche plat** : aucun détour par la page boutique — les infos du vendeur et tout son menu
   vivent **dans la fiche** ; WhatsApp nommé + Itinéraire épinglés en bas.
4. **Carte** : au toucher de « Carte », l'utilisateur doit **immédiatement** voir les vendeurs de
   sa ville avec des repères ; déplacement/zoom libres ; toucher un repère ou une ligne de liste
   sélectionne et recentre **dans la même page**.
5. **Espace vendeur** : « Aperçu de ma vitrine » **supprimé** (bas de vitrine + en-tête bureau) ;
   bouton « Envoyer sur WhatsApp » de l'édition du profil **supprimé** (seul « Copier le lien »
   subsiste). « Vue client » a été **conservé** (interprétation de l'assistant, non contestée).
6. **Fiche plat (lot 3)** : menu du vendeur en **grille 2 colonnes** comme « Mes plats » ;
   **aucune étoile de notation avant d'avoir goûté** (la note en texte des clients précédents
   suffit ; la notation interactive reste sur la page boutique) ; les infos pratiques du vendeur
   doivent **ressortir** pour une lecture rapide.
7. **Vitrine vendeur** : encadré « Ma boutique » **en premier, au-dessus** de l'interrupteur
   ouvrir/fermer ; **tout l'encadré est cliquable** (ouvre l'édition) ; **bouton crayon supprimé**.
8. **Animations tactiles « juicy »** sur les boutons, et navigation alignée sur les standards des
   grandes applis (voir §5 et §10) : l'utilisateur a donné **carte blanche** pour l'ensemble des
   éléments, avec **recherche internet d'abord**, **captures après chaque changement** pour juger
   la qualité, et travail **autonome sans lui poser de questions**.

---

## 4. Ce qui a été fait, lot par lot

### 4.1 Passe audit (tâches T1 → T12), commits `f0aeadd` → `22f5d67`, journal `85ec1c0`

- **T1 Navigation** (`f0aeadd`) : navigation client Accueil · Recherche · Favoris · Profil
  (Recherche retirée ensuite du quai mobile, voir lot 2) ; rail vendeur Vitrine · Statistiques ·
  Profil en destinations principales ; « Compte » renommé « Profil ».
- **T2 Recherche comprise** (`232f2ba`) : `parseQuery` comprend les phrases (prix tapé appliqué,
  « près de moi », « ouvert »), puces de critères retirables, synonymes + recherche floue.
  Testé en node. Piège connu : un nombre nu (« 2000 ») est du **texte**, pas un prix (volontaire).
- **T3 Boutique** (`85417a4`) : WhatsApp nommé, un seul bouton Itinéraire, date de mise à jour,
  parcours de signalement.
- **T4 Fiche plat** (`58802c9`) : WhatsApp nommé, rubrique visible sur mobile, description
  complète, « Autres plats » de la boutique (≤ 6).
- **T5 Favoris** (`729e9f9`) : sélecteur segmenté Plats/Vendeurs, « récents » dans la même grille.
- **T6 Carte** (`5430503`, supplantée par `ed0ec4d`) : nouvel écran `/carte` (iframe OSM à
  l'époque — **impasse, voir §11**).
- **T7 Tableau de bord vendeur** (`63d29b5`) : événement `whatsapp` compté de bout en bout
  (types/selectors/seed/`schema.sql`), avis « chiffres de démo », seuil d'heure de pointe = 10.
- **T8 Création de boutique** (`8da29b4`) : `CommerceForm` en **3 étapes** à la création →
  enchaîne sur `/pro/plats?ajouter=1` ; le formulaire d'édition reste en une page.
- **T9 Filtres réels** (`6b49f21`) : filtre quartier qui filtre vraiment, synchronisé
  panneau ↔ en-tête via stockage + événement `123go:quartier` ; filtre « Disponible seulement ».
- **T10 Mes plats** (`5923952`) : `Dish.archived` + action store `archiveDish` ; archivés masqués
  (catalogue, page boutique, carte, tableau de bord) ; section « Archivés » avec restauration ;
  duplication (« … (copie) », masqué, ouvre l'édition) ; « référence » → « **signature** » partout.
- **T11 Nettoyage** (`cc90237`) : variantes mortes de `DishCard` (feature/wide) retirées —
  `DishCard.tsx` réécrit en carte unique + `StatusLabel` ; ton `ink` inutilisé de `Tag` retiré
  (et son hex codé en dur) ; couleurs d'avatar codées en dur (`#173D32`…) remplacées par
  `var(--color-brand-deep)` / vraie couleur du vendeur (`CommerceForm.tsx`, `Storefront.tsx`).
- **T12 Annonce vendeur** (`22f5d67`) : `Vendor.announcement?` + `VendorProfileInput.announcement`,
  plomberie création/édition, champ `announceField` dans `CommerceForm` (étape 3 création + édition),
  bannière `Megaphone` sur la page boutique publique.

### 4.2 Lot 2 — demandes directes de l'utilisateur (`7a30bd9` → `08559d5`)

- `7a30bd9` : onglet **Recherche retiré de la barre du bas** (`QUAI_TABS` = Accueil/Favoris/Profil
  dans `ClientShell.tsx` ; `TABS` à 4 reste pour bureau/tiroir).
- `6dc5bc9` : fiche plat — les cartes « Voir la boutique » sont remplacées **dans la fiche** par
  les infos du vendeur + tout son menu (c'était alors une bande liste, remplacée par la grille au lot 3).
- `c1d5368` → **`ed0ec4d`** : carte refaite en **tuiles OSM interactives maison** (math des tuiles
  `tile.openstreetmap.org`) : chargement immédiat, cadre sur tous les vendeurs filtrés (+ position
  utilisateur) via `fitOverview`, **un repère par vendeur** (sélectionné = mango, agrandi), glisser
  pour déplacer, zoom +/− (10–17), point bleu utilisateur + recentrage (`LocateFixed`), attribution
  « © OpenStreetMap », clic ligne de liste = sélection + recentrage + défilement vers la carte,
  carte épinglée Boutique/Itinéraire conservée.
- `a66c0d6` : espace vendeur nettoyé — « Aperçu de ma vitrine » retiré (`Storefront.tsx` bas +
  en-tête bureau `VendorShell.tsx`) ; « Envoyer sur WhatsApp » retiré du profil (`Copier le lien` seul).
- `08559d5` : journal `CONTINUATION.md` mis à jour.

### 4.3 Lot 3 — grille fiche plat, étoiles retirées, « Ma boutique » d'abord, appuis élastiques (`af4cc2b` → `2483cfa`)

- `af4cc2b` (`DishSheet.tsx`) : suppression de la notation par étoiles (`myRating`/`rateDish`,
  imports `Star`) ; menu du vendeur en **grille photo 2 colonnes** (`aspect-[4/3]`, nom, prix,
  badge « Épuisé », grisé si indisponible, toucher = changer de plat dans la fiche via
  `setQuery("plat")`) ; encadré vendeur devenu **prominent** : rubrique, nom, `MapPin` + quartier
  + distance, ligne repère/lieu (landmark), horaires complets (`StatusDot`), puce note en texte
  (« Note 4,7 · 3 avis »), courte présentation.
- `af16395` (`Storefront.tsx`) : en-tête crayon remplacé par une **carte bouton pleine largeur
  « Ma boutique »** (avatar, surtitre « MA BOUTIQUE », nom, quartier + « touchez pour modifier »,
  `ChevronRight`), placée **au-dessus** de la section interrupteur ouvrir/fermer ; import `Pencil` retiré.
- `9335041` + `352c099` (`src/index.css`, `juicy` dans `ui.tsx`) : transitions élastiques
  (`cubic-bezier(0.34, 1.8, 0.64, 1)`) sur tous les boutons ; classe `.juicy` (écrasement à 0,92 +
  `brightness(1.08)` au `:active`, soulèvement au survol sur appareils avec survol) sur `Button`,
  `IconButton`, `Chip`, `Switch` ; `.jeton:active` 0,95, `.goutte:active` 0,88 ; onglets du quai et
  `.quai-vendeur` à 0,92. **Preuve mesurée** : pendant un appui maintenu sur « Ajouter »,
  `transform: matrix(0.92…)` + `brightness(1.08)` ; 120 ms après relâchement, dépassement élastique
  à `1.01086`. `prefers-reduced-motion` toujours respecté (règle globale existante).
- `2483cfa` : journal `CONTINUATION.md` (lot 3).

### 4.4 Lot 4 — navigation normalisée d'après les standards (recherche internet) (`12e06e6`)

Fait suite à une **recherche web en 3 requêtes** (voir §10) demandée par l'utilisateur :
« c'est normal de faire des recherches internet pour voir où les autres sites/apps mettent leurs boutons ».

- **`src/index.css` (règles `.quai`, ~lignes 182–194)** : réécriture complète du quai.
  Avant : onglet actif = pastille élargie (`flex-grow: 2.6`) et **libellés des onglets inactifs
  masqués** (span visuellement caché) — des icônes anonymes. Après : **tous les libellés toujours
  visibles**, en colonne icône + texte, hauteur **56 px**, cible min **48 px** ; onglet actif =
  pastille pleine + texte inversé ; **son icône joue `@keyframes pop`** (déjà définie ligne ~139)
  à chaque changement d'onglet. Le raccourci `.quai-vendeur` suit la même hauteur/libellés.
  Ajout : transition élastique sur `article` (cartes tactiles) dans la règle bouton globale.
- **`src/components/ClientShell.tsx`** : **suppression du masquage au défilement** (état
  `navHidden` + écouteur scroll supprimés) — la barre reste **toujours visible** ; le bouton
  menu bureau affiche le **mot « Menu »** à côté du hamburger sur grand écran (`lg:inline`),
  classe `juicy` ajoutée ; import `vibrate` et vibration 8 ms au toucher d'un onglet du quai.
- **`src/pages/vendor/VendorShell.tsx`** : vibration 8 ms au toucher d'un onglet du dock vendeur
  (le dock réutilise `.quai`, donc les libellés toujours visibles s'y appliquent aussi :
  Vitrine · Stats · Profil).
- Vérifié : `tsc` + build propres ; captures v4 (§9) ; **mesure navigateur** : bas du ruban =
  844 px (bas de l'écran 390×844) à toutes les positions de défilement ; **animation vérifiée** :
  `animationName = pop` sur l'icône de l'onglet Favoris activé.
- La contrainte « pas de Recherche dans la barre du bas » est **conservée** (demande utilisateur
  plus forte que le standard qui recommande la recherche proéminente — elle l'est par la loupe
  de l'accueil et l'en-tête bureau).

---

## 5. Navigation actuelle (état de référence)

| Endroit | Contenu |
|---|---|
| **Quai mobile client** (`ClientShell`, `.quai`) | Accueil · Favoris · Profil, icône + libellé **toujours visibles**, pastille active, pop sur l'icône activée, **jamais masqué au défilement**, vibration 8 ms au toucher ; + bouton « Vendeur » si compte vendeur |
| **Dock mobile vendeur** (`VendorShell`, `.quai`) | Vitrine · Stats · Profil (mêmes règles visuelles) |
| **En-tête bureau** | Bouton « ☰ Menu » (mot visible en `lg`), logo, sélecteur de quartier, navigation Accueil · Recherche · Favoris · Profil, recherche proéminente |
| **Tiroir** | Les 4 destinations + liens vendeur si applicable |
| **Route `/recherche`** | Ouvre la recherche de l'accueil (la recherche « comprise », §4.1 T2) |
| **Rail vendeur (bureau)** | Vitrine · Statistiques · Profil (principales), puis Mes plats · Abonnement · Aide (secondaires) |

Comportement conservé : toucher l'onglet déjà ouvert du quai remonte en haut de la liste
(`preventDefault` + scroll doux) — ne pas casser.

---

## 6. Animations en place

- **Pressions « juicy »** : écrasement + éclaircissement au toucher, rebond élastique au
  relâchement (`cubic-bezier(0.34, 1.8, 0.64, 1)`) — `.juicy`, `.jeton`, `.goutte`, quai, boutons.
- **Pop d'onglet** : `@keyframes pop` (scale 1 → 1,16 → 1) sur l'icône de l'onglet actif du quai.
- **Fiche plat** : double-tap sur la photo = cœur favori avec explosion (`anim-burst`).
- Tout respecte **`prefers-reduced-motion`** (règle globale existante en CSS) — toute nouvelle
  animation doit continuer à le respecter.

---

## 7. Fichiers clés

| Fichier | Rôle / points d'attention |
|---|---|
| `src/index.css` | Thème + règles `.quai` (~l.182–194), keyframes (`pop` ~l.139), classes `juicy`/`jeton`/`goutte`, transitions élastiques |
| `src/components/ClientShell.tsx` | `TABS` (4, bureau/tiroir) vs `QUAI_TABS` (3, barre du bas) ; bouton « Menu » ; vibration onglets |
| `src/pages/vendor/VendorShell.tsx` | Rail bureau + dock mobile vendeur (`DOCK`) |
| `src/components/DishSheet.tsx` | Fiche plat : infos vendeur prominentes, menu en grille 2 colonnes, **aucune étoile**, WhatsApp/Itinéraire épinglés |
| `src/pages/vendor/Storefront.tsx` | Carte « Ma boutique » cliquable **en premier**, puis interrupteur ouvrir/fermer ; plus d'« Aperçu » |
| `src/pages/client/MapPage.tsx` | Carte tuiles OSM maison : un repère par vendeur, pan/zoom, point bleu, recentrage |
| `src/components/ui.tsx` | `Button`, `IconButton`, `Chip`, `Switch` (classe `juicy`), `Logo` |
| `src/components/icons.tsx` (+ `gen_icons.py`) | Jeu d'icônes sculptées (clair/sombre) — régénérer via le script si besoin |
| `CONTINUATION.md` | Journal de bord chronologique des lots (audit, lots 2–4) |
| `AUDIT.md` | Rapport d'audit d'origine (tâches T1–T12, toutes terminées) |
| `LAWS.md` | Les lois produit (§3) |
| `HANDOFF.md` | **Ce document** |

Dans le workspace hors dépôt : `/home/user/captures-123go/` (captures §9), et les scripts de capture y sont copiés.

---

## 8. Compte démo et données

- **Vendeur démo** : téléphone `70 11 22 33` / mot de passe `demo1234`
  (connexion via le bouton « espace vendeur démo » sur l'écran de connexion).
- Données de démonstration intégrées (seed) ; statistiques vendeur marquées comme démo là où il faut.
- Ville de référence : **Ouagadougou** (quartiers : Gounghin, Zogona, Ouaga 2000, Paglayiri…).

---

## 9. Captures et vérification visuelle (comment refaire)

Dossier : **`/home/user/captures-123go/`** — rondes 1 à 4 + planches de contact :

- Ronde 1 : `01…13-*.png`, `planche.png`, script `shoot.mjs`
- Ronde 2 : `v2-01…06`, `v2-04b-carte-reperes.png`, `v2-04c-carte-selection.png`, `planche-v2.png`, `shoot2.mjs`, `mapshot.mjs`
- Ronde 3 : `v3-01…06`, `planche-v3.png`, `shoot3.mjs`, `pressshot.mjs`
- Ronde 4 : `v4-01-accueil-ruban.png`, `v4-02-defilement-ruban-fixee.png`, `v4-02b-diag.png`,
  `v4-03-favoris-pop.png`, `v4-04-carte.png`, `v4-05-bureau-menu.png`, `planche-v4.png`,
  scripts `shoot4.mjs`, `shoot4b.mjs`, `diag.mjs`

**Recette pour de nouvelles captures** (Playwright **hors dépôt**, jamais dans `123go/`) :

1. `mkdir /home/user/shot-tmp && cd shot-tmp && npm init -y && npm install playwright-core@1.54.0`
   (le shell Chromium est déjà en cache dans `~/.cache/ms-playwright/`).
2. Charger **`file:///home/user/123go/dist/index.html`** (le build single-file fonctionne en `file://`).
3. Mobile : viewport 390×844, `isMobile: true, hasTouch: true`. Bureau : 1280×800.
4. Connexion démo : bouton « espace vendeur démo », puis champs téléphone/mot de passe, submit.
5. **Pièges de sélecteurs déjà rencontrés** : `getByLabel(...).first()` peut attraper l'input de
   recherche **bureau caché** sur mobile → ajouter `:visible`. Les liens du quai n'ont **pas**
   d'`aria-label` « Aller à… » → cibler `.quai a` avec `hasText: "Favoris"`.
6. Pour prouver une animation : injecter un style qui étire la durée
   (`animation-duration: 3s !important; animation-iteration-count: infinite`) puis lire
   `getComputedStyle(el).animationName` dans `evaluate`.
7. Après usage : copier les scripts dans `captures-123go/` et **supprimer `/home/user/shot-tmp`**
   (propreté du workspace, comme fait aux rondes précédentes).
8. Une capture prise **pendant** un défilement peut montrer la barre tronquée (artefact) :
   toujours confirmer par `getBoundingClientRect()` avant de conclure à un bug
   (fait pour v4-02 : mesure parfaite, artefact de capture).

---

## 10. Recherches faites (navigation) — conclusions appliquées au lot 4

Recherche web du 30/12 (Material Design 3, Apple HIG, Nielsen Norman Group,
analyses Deliveroo/Uber Eats/Glovo) :

- **3–5 destinations** dans une barre basse (4 = point doux) ; au-delà, les cibles se dégradent.
- **Icône + libellé toujours visibles** : la plupart des icônes sont ambiguës (NN/g « Icon
  Usability ») ; jamais de libellé au survol seul ; traitement égal pour tous les onglets.
- **Barre toujours affichée** : ne jamais la masquer au défilement (désoriente).
- **État actif** : remplissage/pastille + couleur, **jamais la couleur seule** ; libellés courts
  (1–2 mots), jamais tronqués.
- **Cibles ≥ 48 px**, respecter `env(safe-area-inset-bottom)`.
- **Recherche proéminente sur l'accueil** (Deliveroo/Glovo) ; Uber Eats critiqué pour l'avoir enterrée.
- Sources consultées : `nngroup.com/articles/mobile-navigation-patterns`,
  `nngroup.com/articles/find-navigation-mobile-even-hamburger` (179 utilisateurs : navigation
  visible 89 % de réussite vs 44–56 % en menu caché), `nngroup.com/articles/icon-usability`,
  Material `m2.material.io/components/bottom-navigation`, critiques Uber Eats / Glovo.
- **Adaptation au produit** : la barre du bas reste à **3 onglets** (choix utilisateur explicite
  qui prime sur le standard « 4 »), et la recherche reste proéminente hors barre (loupe accueil,
  en-tête bureau).

---

## 11. Pièges et impasses (ne pas retenter)

- **Iframe OSM `export/embed.html` : un seul repère**, quel que soit le nombre de paramètres
  `marker=` (prouvé par capture ronde 2). La carte actuelle en **tuiles maison** fonctionne —
  ne pas revenir à l'iframe.
- **Éditions parallèles du même fichier = écrasements.** Toujours éditer un fichier à la fois,
  séquentiellement, avec des chaînes exactes uniques.
- **Scripts de patch** : si un motif ne correspond pas, le script avorte **avant** écriture
  (par conception) — corriger le motif/échappement ou appliquer directement, ne jamais forcer
  une écriture partielle. Incidents passés : un `"` parasite dans `Favorites.tsx`
  (erreurs TS17008/TS1005) ; l'icône `Map` importée masquait le `Map` global dans `Home.tsx`
  (utiliser l'alias `MapIcon`).
- **`parseQuery`** : nombres sans qualificatif = texte de recherche, pas prix (comportement voulu).
- **Captures Playwright** : voir §9 (sélecteurs `:visible`, captures pendant défilement).
- **Git** : identité déjà réglée dans le dépôt ; si un commit échoue « Author identity unknown »,
  la ré-appliquer : `Claude <noreply@anthropic.com>`.

---

## 12. Reste à faire / en attente (rien d'autre n'est en cours)

- **Adresse e-mail de support** (`VITE_SUPPORT_*`) : toujours **en attente du client** — la carte
  support reste masquée tant que la variable est vide. Ne rien inventer.
- **Supabase non connecté** ; RLS `events` toujours permissive (accepté en l'état).
- **Photos réelles des plats** : en attente (visuels de démonstration pour l'instant).
- Dossier **`uploads/` public** dans le dépôt : inchangé, à traiter quand le backend réel arrivera.
- **Poids du build single-file** (~943 kB gzip) : chantier connu, non attaqué.
- Sections éditoriales de l'accueil (audit) : non demandées, fil photo actuel conservé.
- Badge « vérifié » : déjà retiré dans la base (`812030c`).
- **Rien n'est publié** : attendre le « maj » explicite de l'utilisateur avant tout `git push`.
- Éventuelle **ronde 5 de captures** si l'utilisateur demande de continuer la carte blanche
  (le lot navigation est terminé et commité ; aucune autre tâche n'est démarrée).

---

## 13. Méthode de travail (celle qui a fonctionné pour chaque lot)

1. Lire le code exact concerné (`sed -n` / lecture de fichier) avant toute modification.
2. Patch par **chaînes exactes uniques** (une occurrence vérifiée), un fichier à la fois ;
   ou réécriture complète de fichier quand c'est plus sûr.
3. **`npx tsc --noEmit && npm run build`** après chaque tâche (doit être propre).
4. **Capture d'écran** pour tout changement visuel ou animation (recette §9) ; juger la qualité
   sur la capture, pas sur l'intention.
5. **Commit local** avec message en français décrivant le pourquoi ; journaliser dans
   `CONTINUATION.md` quand un lot se termine.
6. **Ne jamais pousser** sans « maj ». Respecter `prefers-reduced-motion` pour toute animation.
7. Travailler de façon autonome quand l'utilisateur dit « carte blanche » : rechercher,
   appliquer, vérifier par captures, commiter — sans lui poser de questions.

---

## 14. Commandes utiles

```bash
# Développement / vérification
cd 123go
npx tsc --noEmit && npm run build          # types + build (doit passer avant tout commit)
npm run preview -- --host 0.0.0.0 --port 4173   # aperçu live

# Git (rappel : push uniquement sur « maj » explicite)
git status --porcelain
git log --oneline -5
git add -A && git commit -m "…"

# Captures (voir §9 pour la recette complète)
# playwright-core installé HORS dépôt dans /home/user/shot-tmp, charger file:///home/user/123go/dist/index.html
```

---

*Passation établie le 30/12/2026, sur la base du commit local `12e06e6` (+ ce document).
L'utilisateur est à Ouagadougou (fuseau Africa/Ouagadougou) ; les dates « aujourd'hui » se lisent
dans ce fuseau. Prochaine action attendue : attendre les instructions de l'utilisateur
(ou son « maj » pour publier).*


