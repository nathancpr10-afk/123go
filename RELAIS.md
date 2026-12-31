# RELAIS — à lire en premier (mis à jour le 31/12/2026)

Plusieurs assistants travaillent à tour de rôle sur 123go. Ce fichier sert à se coordonner.
Il remplace `HANDOFF.md`, `AGENTS.md` et les autres documents quand ils le contredisent sur l'état du code et le design.
Les règles métier d'`AGENTS.md` (pas de panier, ni commande, ni livraison, ni chat) restent valables.

## Protocole
1. Avant de commencer : `git pull`, lire ce fichier et `git log --oneline -15`.
2. Un seul assistant travaille à la fois. Inscrire « EN COURS » au journal et pousser ; « TERMINÉ » à la fin.
3. Petits commits en français. Ne jamais forcer un push ni réécrire l'historique.
4. Un push sur `main` met le site en ligne : construire et tester avant. Si l'utilisateur n'a pas demandé
   de mise en ligne, travailler sur une branche `travail/...`.
5. Avant de s'arrêter : ajouter une entrée au journal (fait, reste à faire, non vérifié).

## Règles de l'utilisateur (répondre en français, simplement)
- Ne rien supprimer sans lui demander.
- Loupe flottante et carte : on peut les déplacer, jamais les supprimer.
- WhatsApp mis en avant, itinéraire en retrait.
- Barre du bas : Accueil, Favoris, Profil uniquement ; ne pas réintroduire Recherche/Carte
  dans le quai. La loupe et la carte flottantes en haut restent à conserver.
- Photos du fil mobile : pas de voile sombre en bas, prix mis en avant, note du vendeur /5
  à droite ; le cœur est retiré du fil uniquement. Les favoris restent disponibles sur la fiche
  plat et les autres écrans.
- Espace vendeur → vitrine : afficher directement « Mon menu » et la liste des plats avec texte,
  sans gros bouton « Mes plats » ; bouton Ajouter fixe en bas à droite au-dessus de la navigation.
  Tous les interrupteurs sont verts si actifs et gris si inactifs.
- Accueil mobile : un plat par écran, comme TikTok.
- La notation de la fiche plat est propre au plat (`dishId`) : elle ne remplace pas l'avis ou la note
  générale du restaurant (`vendorId` seul).
- Il a demandé, puis fait annuler (commit 99ae514) : espace autour de la photo, petits boutons en verre clair,
  bas non assombri, photos vendeur au format 4:5. Ne pas les réappliquer sans nouvelle demande.

## État du code
- En ligne : https://nathancpr10-afk.github.io/123go/ (déploiement par `.github/workflows/pages.yml`).
- Chaîne utilisée : `index.html` -> `src/main.js` -> `braise-safran.css`, `prices.css`, `glass.css`,
  `targeted-glass.css`, `app-bundle.js`, `motion.js`.
- `app-bundle.js` est du code compilé (React inclus) : modifier par remplacements ciblés et exacts.
  Le code de l'application est à la fin du fichier.
- `motion.js` enrichit les `.quai` existants avec un indicateur Liquid Glass décoratif ;
  ne pas créer de seconde navigation et conserver les liens React natifs.
- Le site effectif utilise `app-bundle.js`, pas une compilation automatique des `.tsx`. Pour les correctifs
  de cette mission, les `.tsx` correspondants sont synchronisés manuellement avec le bundle.
- Ancien site : branche `sauvegarde-ancienne-version`.
- Données de démonstration dans le navigateur, pas de backend. Compte vendeur : 70 11 22 33 / demo1234.

## Commandes
`npm ci`, `npm run build`, `npx tsc --noEmit` (ne contrôle pas le bundle),
`node scripts/test-parcours.cjs` (parcours principaux ; lire les lignes affichées et les erreurs JS).

## Non vérifié / à faire
- Vrai téléphone, lecteur d'écran et INP terrain : non testés ; performances Lab variables (voir le rapport final).
- Inscription complète, abonnement et paiement : non testés ; publication d'un avis vendeur testée.
- Tuiles OSM en ligne validées ; repli schématique hors ligne validé.
- Pas de lint configuré. Étude des applications de référence du brief non faite.
- Certaines zones tactiles restent sous 40 px.
- URL publique canonique : à fournir par l’utilisateur. Les URLs techniques `/123go/` sont conservées temporairement ; aucune nouvelle URL n’a été inventée.

## Journal (le plus récent en haut)
### 31/12/2026 — Arena — correctifs boutique et flash du fil, local non poussé
- Informations de boutique : le libellé **« Quartier de Bobo-Dioulasso »** est remplacé par **« Quartier ou secteur »**. **« Repère ou secteur »** n’est plus marqué facultatif ; il est obligatoire dans le formulaire, aux étapes de création et dans les validations du store. Un repère vide affiche une erreur et bloque l’enregistrement. Le bouton « Suivant » annule aussi la soumission implicite au changement d’étape : la boutique n’est créée qu’au bouton final.
- Découvrir : la cause du flash a été identifiée dans `src/motion.js`, pas seulement masquée en CSS. L’observateur global exclut désormais les cartes du fil **et la section parente du fil** de l’animation `opacity / translate / scale`. Le flash blanc, le trait vertical à droite et le bas arrondi pendant le scroll ont ainsi disparu. Sur mobile, le conteneur de photo conserve des angles à **0px / 90°** ; plein écran, snap `y mandatory`, capsules fixes et quai sont conservés.
- Build final : **475 090 octets**, SHA-256 `ad0987f3236d8d55a8bd4cc8cdd99646042c161639fb8880176f57f14bb497a9`.
- Vérifié sur ce build : **23/23** contrôles scroll/rubrique libre, **91 frames** tactile avec **0 shimmer / 0 fondu / 0 image masquée / 0 animation de carte**, contrôle avec animations activées **85 frames / 0 animation du fil / opacity minimale 1 / coins 0px**, **16/16** contrôles fonctionnels, modification et création de boutique validées, PWA `ou-manger-shell-v6` active et contrôlée après rechargement, réseau normal **0 erreur JavaScript / 0 requête en échec**, TypeScript, `node --check` et `git diff --check`.
- Captures : `/home/user/audit/current-issues/final-motion-production.png`, `commerce-validation-final.png`, `final-scrollbar-390.png` et `final-scrollbar-1280.png`. Aucun commit, push ou déploiement. L’URL publique canonique reste à fournir par l’utilisateur.
### 31/12/2026 — Arena — TERMINÉ (scroll réel et rubriques libres, local non poussé)
- Flash du fil Découvrir corrigé au niveau du composant : `Img` et `PhotoCarousel` utilisent le mode fil avec chargement immédiat, décodage synchrone, image visible sans fondu et sans squelette superposé. Les photos des plats affichés dans le fil sont préchargées une seule fois. Les anciennes règles `!important` de masquage et la cascade `stagger` du fil ont été retirées. Plein écran, snap `y mandatory`, capsules fixes et quai conservés.
- Rubrique libre ajoutée avec le champ facultatif `customCategory` : ajout, modification, duplication et persistance sans modifier les plats existants. Les sept catégories globales restent intactes ; les libellés personnalisés apparaissent sur les cartes, fiches, recherche et filtres. Les doublons avec les rubriques confirmées ou les valeurs réservées sont refusés.
- `public/partage.jpg` et `dist/partage.jpg` : résidus clairs de la marge sombre nettoyés localement, sans régénérer le visuel (JPEG 1200×630, SHA-256 `690895ffe644816e438dfe79394678547b8312a2f5fafcc92dfae18bc67def1b`) ; contrôle visuel et pixels restants vérifiés. Service worker passé à `ou-manger-shell-v6` ; activation et mise à jour `v5 → v6` vérifiées, avec contrôle après rechargement.
- Build final : **474 504 octets**, SHA-256 `dc0bd7e660648d9babe14e2ca051db2d8567442844733e2fa75db2d45d51144c`.
- Vérifié sur ce build : **23/23** contrôles scroll/rubrique libre, **91 frames** tactile avec **0 shimmer / 0 fondu / 0 image masquée / 0 animation de carte**, **16/16** contrôles fonctionnels, réseau normal **0 erreur JavaScript / 0 requête en échec**, TypeScript, `node --check` et `git diff --check`. Captures : `/home/user/audit/current-issues/scroll-fixed-*.png`, `custom-category-form.png` et `flash-final.png`.
- Contrôle visuel final des écrans Découvrir, vendeur, connexion, aide, carte et favoris : captures `final-visual-*.png`, sans erreur JavaScript ; le repli schématique de la carte est attendu sans tuiles externes.
- Reste à fournir : l’URL publique canonique. Les URLs techniques `/123go/` ne sont pas inventées ni remplacées arbitrairement. Aucun commit, push ou déploiement.
### 31/12/2026 — Arena — TERMINÉ (flash, marque et catégories, local non poussé)
- Flash du fil Découvrir corrigé uniquement avec des règles CSS ciblées : squelette statique, images sans fondu et cartes sans animation d'entrée pendant le glissement. Plein écran, snap `y mandatory`, capsules fixes et quai conservés.
- Identité visible remplacée par **Où Manger** : logo, titres, textes, aide, compte, abonnement, WhatsApp/e-mail, manifeste PWA et image de partage. Les URLs techniques de déploiement `/123go/` sont conservées pour ne pas casser l'adresse publique existante ; aucune nouvelle URL n'a été inventée.
- Nouvelles clés `ou-manger:*` avec migration des anciennes clés locales/session, sans réinitialisation. Les anciennes catégories `riz` sont converties en `local`. L'ancien sel de mot de passe reste compatible uniquement pour migrer un compte à sa prochaine connexion.
- Liste confirmée : Attiéké, Foutou, **Plats locaux**, Pizza/burgers/sandwichs, Grillades, **Pâtisserie**, **Autre**. Les plats riz existants sont migrés vers Plats locaux.
- Build final : **472 881 octets**, SHA-256 `76dfb81375c7b22d34423e0ececea09657f7f6b2a47c90bda6ba3c1f938dda28`.
- Vérifié sur ce build : migration des clés/catégories, connexion démo avec migration du hash, **14/14** contrôles marque/catégories/PWA, **16/16** contrôles fonctionnels, tactile **0 → 844 → 1688 → 844**, **0 shimmer / 0 fondu / 0 carte animée**, service worker actif et caches `ou-manger-*`, réseau normal sans erreur, TypeScript, `node --check` et `git diff --check`.
- Aucun commit, push ou déploiement. L'ancienne chaîne subsiste seulement dans la migration de compatibilité et les URLs de déploiement réelles, pas dans le texte visible de l'application.

### 31/12/2026 — Arena — TERMINÉ (synchronisation locale, non poussé)
- Scrollbar verticale du document masquée, sans masquer les panneaux défilants internes. Le double liseré est retiré uniquement sur « Ajouter » et « Ajouter le plat » ; le focus clavier et le style verre des autres CTA sont conservés.
- « Ajouter » reste fixe en bas à droite, au-dessus du quai. Plein écran et snap `y mandatory` du fil sont conservés.
- Correctifs de cette passe synchronisés dans les sources et `app-bundle.js` : connexion sans salutation avant authentification, localisation Bobo-Dioulasso avec migration des anciennes données locales, libellés de statut courts, textes de démonstration visibles retirés et `mailto:` non construit si l’e-mail de support est absent.
- Build final : **471 335 octets**, SHA-256 `8a85fcafa4754f91429310334102b85b42aa282ad68cbe34c3464abbf03582f1`.
- Vérifié : TypeScript, `node --check`, `git diff --check`, Liquid Glass ciblé **23/23**, menu vendeur **28/28** avec horloge figée à 18 h, fiches responsives **11/11**, contrôles fonctionnels **16/16**, tactile **0 → 844 → 1688 → 844**, réseau normal **0 erreur JavaScript / 0 requête en échec**.
- Les liens WhatsApp sont conservés. Aucune adresse e-mail réelle ni numéro administratif n’a été inventé ; la carte e-mail reste masquée tant que `VITE_SUPPORT_EMAIL` n’est pas configuré. Aucun commit, push ou déploiement.

### 31/12/2026 — Arena — TERMINÉ (rollback + Liquid Glass ciblé, local non poussé)
- La couche Liquid Glass globale a été annulée et l’icône « Vendeur » restaurée à 21 px. Le build de rollback
  est identique à la référence de **468 805 octets** (SHA-256 `d2d0d78401be0a9bacc71959ddbfa0290c60830ea5e14b946f61b52a1bfe761e`).
- Le verre est désormais limité aux CTA principaux et aux actions vendeur via `src/targeted-glass.css` :
  pas de verre général sur les cartes, champs, interrupteurs, navigation ou boutons secondaires.
- Build courant : **471 483 octets**, gzip **132,33 kB**, SHA-256
  `6ebbef24719618861a23329f503779c3b3c882418e9330462954c4eb92052e0e`.
- Vérifié : ciblé **23/23**, parcours **19/19**, menu vendeur **28/28**, feuilles **11/11**, contrastes **29/29**,
  réseau normal **0 erreur / 0 requête en échec**, TypeScript et vérifications Node réussis.
- Rebranding « OÙ MANGER » et refonte typographique conservés en attente : le vrai logo officiel est absent
  du projet et doit être fourni avant de les exécuter. Aucun commit, push ou déploiement.

### 31/12/2026 — Arena — HISTORIQUE (Liquid Glass global annulé)
- Liquid Glass global client et vendeur : boutons, panneaux, feuilles, formulaires et notifications
  avec verre courbé, reflets et liseré lumineux dégradé. Le quai conserve son indicateur animé ;
  l’icône « Vendeur » est réduite à 18 px et harmonisée. Les commandes photo et le plein écran mobile
  restent lisibles sans fond parasite ; les actions des plats conservent `absolute` et le bouton
  « Ajouter » conserve `fixed`.
- Sources synchronisées via `src/main.js`, `src/liquid-glass.css`, les TSX et `app-bundle.js`.
- Build global annulé (historique) : **485 401 octets**, gzip **134,48 kB**, SHA-256
  `562815dae6a3d0bc49ae14a1c62170052aae2ce6b5afc44ce2c066bfe498675f`.
- Vérifié : Liquid Glass global **28/28**, navigation **21/21**, correctifs historiques **29/29**
  avec horloge figée à 18:00 UTC, menu vendeur **28/28**, parcours fonctionnels **19/19**, feuilles
  responsives **11/11**, et réseau normal **0 erreur / 0 requête en échec** sur trois écrans.
- Les sondes visuelles bloquent volontairement les ressources externes et le service worker ; le
  réseau normal a été testé séparément. Rapports : `/home/user/audit/liquid-glass/global/report.json`,
  `navigation-final-report.json`, `/home/user/audit/contrast-final/report-fixed-time.json` et
  `/home/user/audit/RAPPORT-FINAL.md`. Aucun commit, push ou déploiement.

### 31/12/2026 — Arena — TERMINÉ (local, non poussé)
- Correctifs de lisibilité demandés : favoris à contraste renforcé (cœur blanc / état actif saffron sur charcoal),
  plat signature visible par défaut sur la boutique publique tout en respectant un choix ou un retrait explicite,
  montant et unité `FCFA` hiérarchisés, quartier et repère vendeur renforcés après le prix.
- Sources TSX et `app-bundle.js` synchronisés ; chaîne effective inchangée. La grille publique conserve
  l’absence de débordement à 240 px et le cœur reste absent du fil mobile.
- Build courant : **468 805 octets**, SHA-256
  `d2d0d78401be0a9bacc71959ddbfa0290c60830ea5e14b946f61b52a1bfe761e`.
- Vérifié : 29/29 contrôles mobile/desktop, 6/6 choix/retrait de signature dans « Mon menu »,
  TypeScript, `node --check`, `git diff --check`, et 0 exception JavaScript au chargement normal.
  Les sondes visuelles ont bloqué les ressources externes et le service worker ; le chargement normal
  a été testé séparément. Rapports : `/home/user/audit/contrast-final/` et `/home/user/audit/RAPPORT-FINAL.md`.
  Aucun commit, push ou déploiement.

### 31/12/2026 — Arena — TERMINÉ (local, non poussé)
- Mission autonome terminée : 404, recherche accessible, SEO dynamique, validation des photos,
  carte avec repli, CSP, polices locales, neuf WebP optimisés, robots et sitemap.
- Derniers correctifs : le service worker utilise aussi la coquille préchargée pour les photos et
  polices au premier rechargement hors ligne ; le bandeau hors ligne est dans le flux pour ne plus
  masquer le titre de la carte. Sources TSX et `app-bundle.js` synchronisés.
- Vérifié sur le build final : 466 563 octets, SHA-256
  `15170d93711e664befb4617c49914370c4da7a6530428d66a8cb10f2cccc2d42` ; 15/15 contrôles ciblés,
  19/19 fonctionnels, 9/9 PWA, 4/4 polices, 52 captures et 156/156 contrôles stables, TypeScript,
  vérifications Node et `git diff --check`. Aucune erreur JavaScript ; blocages OSM intentionnels.
- Performance Lab variable : trois mesures finales 79/84/85, TBT 540–870 ms, accessibilité et
  best practices 100. Vrai téléphone, lecteur d'écran, INP terrain, inscription complète et paiement
  restent non vérifiés. Rapport : `/home/user/audit/RAPPORT-FINAL.md`. Aucun commit, push ou déploiement.

### 31/12/2026 — Arena — TERMINÉ (local, non poussé)
- Fiche publique : chaque autre plat repart en haut de la grande fiche, le carrousel reprend sa première
  photo et les images ne repassent plus par un clignotement de squelette au changement de plat.
- Le menu de la fiche remplace l'entrée `plat` au lieu d'empiler les plats : « Retour » ferme bien la fiche.
- Notes vérifiées sur `d6` et `d7` : chacune reste indépendante, l'avis vendeur sans `dishId` est conservé.
- Boutique publique : le plat signature se synchronise avec les préférences (y compris entre onglets) et
  le repère du vendeur est maintenant visible sous le quartier dans l'identité du restaurant.
- Vérifié : build 462 810 octets, `node --check`, TypeScript, 35 contrôles historiques, 24 contrôles
  ciblés, 28 contrôles vitrine, 26 contrôles navigation et 11 contrôles responsive de la fiche.
  Rapports : `/home/user/audit/public-fixes-report.json`, `sheet-responsive-report.json`, `final-probe-report.json`.
  L'ancien test photo attend encore le cœur et la note décimale volontairement retirés ; il est obsolète.
  Aucun push ni déploiement.

### 31/12/2026 — Arena — TERMINÉ (local, non poussé)
- Fil de découverte : cœur retiré uniquement dans ce fil ; favoris de la fiche plat conservés et testés.
- Fiche plat : « Votre note du plat » avec étoiles, enregistrement par `dishId` et isolation des avis
  vendeur ; moyennes entières affichées sans décimale (`5`, pas `5,0`).
- Boutique publique : plat signature en avant puis autres plats cliquables ; nom et repère du restaurant
  agrandis. Vitrine vendeur : liste directe, « Ajouter » fixe et interrupteurs vert/gris conservés.
- Vérifié : build 461 743 octets, `node --check`, TypeScript et 35 contrôles Playwright ciblés,
  dont les largeurs 240–1280 px ; aucune erreur JavaScript. Rapport et captures `final-*` dans
  `/home/user/audit`. L'ancien test historique du cœur du fil est obsolète ; les autres parcours
  historiques passent. Aucun push ni déploiement.

### 31/12/2026 — Arena — TERMINÉ (local, non poussé)
- Espace vendeur → Mes plats : suppression du titre « Mes plats » et du résumé, titre
  « Mon menu » en haut, liste des plats conservée avec leurs textes.
- Bouton Ajouter déplacé en bas à droite dans la zone du pouce, au-dessus de la navigation ;
  espace réservé au défilement et notifications décalées pour ne pas le recouvrir.
- Tous les interrupteurs : vert si actif/disponible, gris si inactif/épuisé, y compris la boutique
  et le formulaire de plat. Grille sur une colonne sous 280 px pour éviter le débordement.
- Vérifié : 28 contrôles ciblés Playwright, 12 parcours existants, 26 contrôles de navigation
  et 13 contrôles photo, aucune erreur JavaScript. Rapport : `vendor-menu-report.json`.

### 31/12/2026 — Arena — TERMINÉ (local, non poussé)
- Photos du fil : dégradé sombre du bas supprimé, prix agrandi à 24 px, note du vendeur /5
  à la place du cœur du bas ; le cœur est déplacé en haut pour conserver les favoris.
- Vérifié : build 459 091 octets, 12 parcours existants, 26 contrôles de navigation et
  13 contrôles photo, aucune erreur JavaScript. Rapport : `photo-report.json`.
- Avis et espace vendeur non modifiés : leurs précisions restent à confirmer.

### 31/12/2026 — Arena — TERMINÉ (local, non poussé)
- À la demande : Recherche (loupe) et Carte retirées de la barre du bas uniquement.
  Les boutons flottants en haut et les routes `/recherche` et `/carte` restent fonctionnels.
- Liquid Glass neutre renforcé : flou 28 px, transparence accrue, indicateur charcoal ;
  en mode économe, flou réduit à 16 px sans rendre le verre opaque.
- Vérifié : 12 parcours existants et 26 contrôles ciblés Playwright, aucune erreur JS.
  Rapport : `/home/user/audit/liquid-glass/report-bottom.json`.

### 31/12/2026 — Arena — TERMINÉ (local, non poussé)
- Base GitHub `origin/main` (`ab1c8a7`) restaurée. Les commits `707f36f` et `9c6154c`
  sont conservés sur `sauvegarde/avant-liquid-glass-9c6154c`.
- Navigation basse existante transformée en Liquid Glass : flou, transparence, reflets,
  indicateur partagé animé, palette de la version GitHub, zones tactiles et safe areas.
  Aucun second `nav`, aucune route modifiée.
- Espacement du contenu et encart vendeur de la carte ajustés pour éviter le masquage.
- Vérifié : build 457 984 octets (gzip 129,35 kB), 12 parcours existants, 29 contrôles
  Playwright (client/vendeur, clavier, reduced-motion, data-lite, 240–1280 px), aucune erreur JS.
- Non vérifié : vrai téléphone, lecteur d'écran et performances sur appareil physique.
  Aucun push ni déploiement.

### 31/12/2026 — Claude — TERMINÉ
- Thème verre et charbon, onglets Recherche et Carte, animations, fil plein écran, WhatsApp en avant.
- Essai « verre clair / photos 4:5 » mis en ligne puis annulé à la demande.
- Ajout de ce relais. Aucune tâche en attente de l'utilisateur.
