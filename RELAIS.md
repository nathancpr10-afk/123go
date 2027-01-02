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
  `targeted-glass.css`, `palette-braise-safran.css`, `app-bundle.js`, `motion.js`.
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
- Lint syntaxique local configuré (`npm run lint`) ; pas de configuration ESLint. Étude des applications de référence du brief non faite.
- Certaines zones tactiles restent sous 40 px.
- URL publique canonique : à fournir par l’utilisateur. Les URLs techniques `/123go/` sont conservées temporairement ; aucune nouvelle URL n’a été inventée.

## Journal (le plus récent en haut)
### 31/12/2026 — Arena — TERMINÉ (terre cuite, gris et liquid glass, non publié)
- Demande utilisateur : remplacer le braise trop vif par une terre cuite plus mate, conserver le liquid glass et ne pas oublier le gris. La palette effective utilise terre cuite `#A34A2A`, survol `#873A20`, fond gris `#F4F4F2`, surfaces `#E9E9E6`, bordures `#D8D8D4`, champs `#C9C9C4` et texte secondaire `#626262`.
- Les CTA terre cuite ont du texte blanc (contraste 5,882:1). Le quai, les CTA et les commandes photo conservent le liquid glass en mode normal ; `data-lite` et `prefers-reduced-motion` retirent les flous coûteux. Les interrupteurs restent vert `#1F7A3D` si actifs et gris `#D8D8D4` si inactifs.
- Manifeste PWA et couleur de thème alignés sur `#F4F4F2`. Le 404 reste en 72 px, en terre cuite, sans débordement de 240 à 1280 px.
- Build local final : **482 994 octets**, SHA-256 `d8bedba4a524299b15ec5aeb7e516a248dc2354c64c9e5759ebf248c98198d7c`.
- Vérifié sur ce build : typecheck, lint, syntaxe, unitaires **3/3**, UX **6/6**, E2E **13/13** avec `erreurs JS []`, audit qualité **30/30**, dix routes sans ancien orange vif et aucun texte sombre sur CTA terre cuite. Passe de mouvement isolée : **0 frame >20 ms**, `errors=[]` ; shimmer masqué en `data-lite` et mouvement réduit.
- Rapports mis à jour : `performance-vivid.md` et `performance-vivid.json`. Non vérifié : vrai téléphone, lecteur d’écran et INP terrain. Aucun commit, push, déploiement ou publication.
### 31/12/2026 — Arena — TERMINÉ (braise vif, fluidité et audit local, non publié)
- Palette effective alignée sur le thème clair : braise vif `#FF5A1F` sur les grands CTA/navigation, Safran `#E8AD24` sur les notes, favoris, sélections et petits repères, texte charcoal `#171717` sur les CTA. Les pastilles de statut et le point du wordmark utilisent le Safran foncé `#8A5E0B` pour garder un contraste lisible sur blanc.
- Les boutons `aria-pressed` utilisent Safran pâle avec texte charcoal, y compris avec l’ancienne classe `bg-brand`. Les interrupteurs fonctionnels restent vert `#1F7A3D` si actifs et gris si inactifs, conformément à la règle prioritaire de `RELAIS.md`.
- Le « 404 » retrouve sa taille de 72 px avec une règle `text-7xl` dans `src/palette-braise-safran.css` (utility absente du bundle précompilé). Le manifeste PWA utilise `#FFFFFF` pour ses couleurs de fond et de thème.
- `DESIGN.md`, `AGENTS.md` et la chaîne documentée dans `RELAIS.md` sont alignés sur la couche effective ; le worktree et l’historique Git n’ont pas été réinitialisés.
- Build local : **482 076 octets**, SHA-256 `a391bc9bde3f0a99abecfe31722c596944cbd5560a82a0a48a5e76d13d023fe1`.
- Mesuré sur ce build, Chromium headless 390×844, avec défilement réel et snap : cinq roulettes donnent **45 frames mobiles**, médiane **16,7 ms**, p95 **16,7–16,8 ms**, **0 frame >20 ms**, dans les modes normal et `data-lite`. Quai, fiche et chargement d’image retardé également mesurés à 60 fps. Rapport : `performance-vivid.md` et `performance-vivid.json`.
- Vérifié : typecheck, lint, syntaxe, unitaires **3/3**, UX **6/6**, E2E **13/13** avec `erreurs JS []`, audit qualité **30/30**, dix routes sans ancien Braise visible ni petit texte braise vif détecté. Shimmer normal mesuré ; shimmer masqué en `data-lite` et mouvement réduit.
- Non vérifié : vrai téléphone, lecteur d’écran et INP terrain. Aucun commit, push, déploiement ou publication.
### 31/12/2026 — Arena — demande GitHub ou-manger, accès écriture bloqué
- Choix utilisateur : renommer le dépôt `123go` en **`ou-manger`** et autoriser la mise à jour de `main` puis le déploiement public après tests. Le build de référence est celui du port 4173, SHA-256 `f78a58c93290a6c35049ccd9460f1624a596c503e1c47ac46c786467de5a1f9f`.
- Archive locale de la version courante : `/home/user/ou-manger-port-4173-latest.zip`, 134 fichiers, 2 024 245 octets, SHA-256 `a3006f8e086e8649958472c6e8dfce7ea37fc13cd2abe207e954785565deaefc`, `testzip=OK`.
- **Aucun renommage, commit, push ou déploiement distant n’a été effectué.** Le connecteur GitHub est `unsupported` et aucun identifiant d’écriture Git n’est configuré. Le dépôt local `origin` pointe encore vers `nathancpr10-afk/123go.git`; la branche locale est `travail/audit-design-system`, avec des commits et modifications non intégrés à `origin/main`.
- Pour poursuivre : renommer le dépôt dans GitHub et disposer d’un accès d’écriture compatible, puis intégrer sans force les changements et les commits locaux dans `main`, relancer les tests et déployer.
### 31/12/2026 — Arena — favoris vendeurs retirés, build local non poussé
- Les sources TS et la chaîne effective `src/app-bundle.js` ont été synchronisées : les favoris vendeurs et le partage vendeur sont retirés de l’interface et du store. Les favoris de plats, leur partage natif avec copie de secours et les liens directs sont conservés.
- Les anciennes valeurs `Favorites.vendors` restent des données historiques uniquement. La clé réversible `ou-manger:vendor-favorites-archive:v1` archive leurs identifiants sans supprimer la source ; les migrations `123go:* → ou-manger:*` et `riz → local` sont conservées.
- Build local : **473 572 octets**, SHA-256 `f78a58c93290a6c35049ccd9460f1624a596c503e1c47ac46c786467de5a1f9f`. Les ports 4173 et 4174 servent ce HTML ; aucun serveur existant n’a été interrompu.
- Vérifié : tests ciblés favoris/share/archive **10/10**, sonde projet **13/13**, tests unitaires migration/archive **3/3**, contrôle fonctionnel actualisé **16/16**, scroll/rubriques **23/23**, flash **92 frames** sans shimmer/fondu/image masquée, PWA active après rechargement, `npm test`, TypeScript, lint syntaxique, `git diff --check` et `npm audit` à zéro vulnérabilité.
- Dépendances : Vite **7.3.8**, Playwright **1.63.0** (paquet officiel Microsoft, licence Apache-2.0), `npm ci --dry-run` réussi. Les entrées `qrcode` retirées du lock étaient orphelines et sans référence active.
- Scripts npm configurés : `test`, `test:e2e`, `test:unit`, `lint`, `typecheck` et `build`. La sonde E2E utilise un port temporaire pour ne pas interrompre les aperçus existants ; le lint est un contrôle syntaxique local, pas une configuration ESLint.
- Reste non appliqué : migration Supabase/PostgreSQL et centre d’administration ; Supabase est déconnecté et aucun serveur PostgreSQL local complet n’est disponible. Audit statique consigné dans `/home/user/audit/admin-mission-sql-audit.md`, sans modifier les SQL existants. Aucun commit, push ou déploiement.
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

### 31/12/2026 — Arena — TERMINÉ (local, non poussé)
- Partage du plat : après un échec du partage natif, le lien est copié ; une annulation ne déclenche
  pas de copie et un échec de copie affiche le message d'erreur. Le dialogue de la fiche plat a un
  nom accessible (`Fiche plat — …`) sans ajouter de titre visible.
- Fil mobile : suppression du préchargement forcé de toutes les photos et chargement paresseux avec
  décodage asynchrone. Au départ, 4 photos uniques sont chargées au lieu de 8 (211 636 au lieu de
  441 356 octets décodés) ; toutes les photos visibles se chargent pendant le défilement.
- Vérifié : typecheck, lint, build, unitaires 3/3, partage 6/6 (dont copie réelle du presse-papiers),
  parcours E2E 13/13 et audit qualité 30/30 (PWA hors ligne, responsive 240–1280 px, accessibilité
  ciblée, CSP et secrets). Build
  `dist/index.html` : 473 431 octets, SHA-256 `cd05bffc200cbb52515240c1292168a19e4deebc16d638273029a54281c589a2`.
- Rapports : `/home/user/audit/grand-chantier/performance-comparison.json`, `quality-report.json`,
  `ux-regression-final.log` et `e2e-final.log`. Non vérifié : vrai téléphone, lecteur d'écran et INP
  terrain. Aucun push, déploiement ou migration Supabase.

### 01/01/2027 — Claude — fusion, logo terre cuite, animation d'ouverture (local, non poussé)
- Une seule source : `index.html` → `src/main.js` → `src/main.tsx`. **`app-bundle.js` n'est plus importé** : modifier les `.tsx`.
- Travail Arena (build 9c7a247d) fusionné par Git ; textes sans ville imposée reportés ; saisie libre du quartier côté client.
- Logo : M en terre cuite `#A34A2A`, un dessin par format (`node brand/generer.cjs`). Ouverture animée dans `index.html`.
- Base Supabase préparée dans `supabase/migrations/` (testée en local, non branchée). Anciens SQL à ne pas exécuter.
- Skills d'animation (MIT, Emil Kowalski) dans `.agents/skills/`.
- Vérifié : unitaires 9/9, parcours, partage, base 48/48. Non vérifié : vrai téléphone, installation réelle, hors ligne, npm audit (réseau coupé).
- Reste : compte Supabase + envoi d'e-mails, couche de données en ligne, rapports sécurité, conditions et confidentialité, sauvegardes, formalités données personnelles.

### 02/01/2027 — Arena — TERMINÉ (publié sur main)
- Supabase branché : Auth e-mail (numéro = e-mail fictif `@tel.ou-manger.app`, confirmation
  automatique activée), PostgREST/RLS pour boutiques, plats, avis, favoris et statistiques
  (`record_event`), photos dans le bucket Storage `photos`. Le store n'utilise plus le
  `localStorage` que pour les favoris invité.
- Migration 007 appliquée au projet `ou-manger` : colonne `profiles.role` (lue par le trigger
  d'inscription) et photos de démo locales autorisées. Base alimentée avec la démo existante :
  21 comptes, 7 boutiques, 24 plats, 14 avis, 3 favoris, historique d'événements 6 mois.
  Compte démo vendeur : 70 11 22 33 / demo1234 (bouton sur l'écran de connexion).
- CSP de `index.html` élargie à l'hôte Supabase ; service worker en v9.
- Vérifié : typecheck, lint, unitaires 9/9, build `dist/index.html` 505 404 octets.
  Non revérifié : E2E/UX/perf, `test:db` local, vrai téléphone.
- Reste : interface d'administration (RPC `admin_*` prêtes côté base), e-mails de
  confirmation/récupération si l'autoconfirmation est désactivée, sauvegardes.

### 02/01/2027 — Arena — TERMINÉ (publié sur main)
- Nouvelle animation d'ouverture avec le logo terre cuite fourni (M dans un cercle) :
  public/logo-ouverture.webp 512 px / 13 Ko (coins rendus transparents, préchargé,
  présent dans le cache du service worker, coquille en v10).
- Remplace l'ancienne ouverture 3D (rotations, reflets, ondes) par un effet « argile
  pressée » : halo chaud, anneau qui s'étend, logo qui se pose avec un léger écrasement,
  ombre douce, nom « Où Manger » en fondu et slogan « Plats & maquis · Bobo-Dioulasso ».
  Durée totale ~2,3 s, une fois par session (clé ou-manger:ouverture-v2),
  prefers-reduced-motion conserve (ouverture masquee).
- Verifie : typecheck, lint, unitaires 9/9, build ; logo-ouverture.webp present dans
  dist. Non verifie : capture navigateur (aucun navigateur dans l'environnement).

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Retour utilisateur sur la nouvelle ouverture : le carre/anneau autour du logo
  ne plait pas -> supprime (regle CSS, keyframes et div retires). Animation
  rallongee a ~3,6 s au total : logo pose en 2,1 s, halo 2,4 s, lettres a partir
  de 0,95 s (65 ms/lettre), slogan a 1,75 s, sortie a 3,1 s. Cle de session
  ou-manger:ouverture-v3, service worker v11.
- Verifie : page servie par le port 5173 sans l'anneau, typecheck, lint,
  unitaires 9/9, build (anneau absent de dist).
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- « Bobo-Dioulasso » retire de toute l'app utilisee : titre, meta description,
  og:title et JSON-LD (« partout au Burkina Faso » / « pres de chez vous »),
  slogan de l'ouverture (« Plats & maquis pres de chez vous »), ville par defaut
  des nouvelles boutiques (« Burkina Faso »), exemples de demonstration
  (seed + base en ligne : 7 boutiques mises a jour), encadre demo de la
  connexion, constante CITY inutilisee retiree, centre de carte renomme
  DEFAULT_CENTER. Seul reste l'ancien app-bundle.js, non importe.
- Ouverture : fond plein des l'affichage du HTML (l'animation demarre des
  l'ouverture de l'app, sans attendre le JS ni les donnees) puis vraie
  transition de sortie « rideau » a partir de 3,05 s : le panneau monte en
  0,8 s, le logo decale en parallaxe vers le bas, le nom et le slogan
  s'effacent, l'ombre suit le logo puis disparait. Retrait du DOM a 3,95 s,
  cle de session v4, service worker v12.
- Verifie : port 5173 (0 « bobo » dans la page servie, titre neutre,
  transition presente), typecheck, lint, unitaires 9/9, build
  (0 « bobo » dans dist), base en ligne (7 boutiques « Burkina Faso »).
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Copie marketing humanisee, angle « c'est toi qui gagnes » : fini les phrases
  toutes faites qui parlent de l'app, chaque texte dit ce que le visiteur gagne.
  Client : « Faim ? Trouve un bon plat pres de chez toi, lis les avis, puis
  passe le chercher » ; slogan d'ouverture « Bien manger, tout pres de chez
  toi » ; recherche « Une envie ? » ; resultats vides « ton prochain plat est
  surement la » ; favoris « Trouver mon prochain plat » ; avis « ton experience
  aidera les autres a bien manger » ; message WhatsApp demande la disponibilite
  et annonce le retrait sur place.
  Vendeur : boutique gratuite au lancement presentee en benefice (« commence
  par gagner — pas par payer », « 0 F, sans frais caches »), premier plat qui
  « donne faim aux clients du quartier », photo qui rapporte un client de plus.
- Aide reecrite dans le meme ton, et reponse « donnees disparues » corrigee
  (comptes/plats/favoris en ligne, reconnexion = tout retrouver).
- Verifie : port 5173 (nouveaux textes servis), typecheck, lint, unitaires
  9/9, build (ancien slogan absent de dist).
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Bugs signales par l'utilisateur, corriges :
  1. Photos qui ne partent jamais : l'envoi utilisait fetch(dataURL), refuse par
     la CSP (connect-src sans data:) — le seau photos etait resté vide.
     Décodage base64 manuel vers Blob (dataUrlToBlob, teste), réessai unique
     après rafraîchissement du jeton sur 401, message d'erreur explicite.
     Compression adaptée sous la limite du seau (~512 Ko) et photos HEIC/AVIF
     d'iPhone acceptées à l'import (le canvas ré-encode en JPEG).
  2. Doublons : appuyer plusieurs fois sur « Ajouter » créait le plat autant de
     fois (4 exemplaires identiques retrouvés en base, supprimés). Verrou
     synchrone (ref) + bouton désactivé avec libellé « Enregistrement… ».
  3. Plat sans photo : refusé dans le formulaire ET côté store (« les clients
     mangent d'abord avec les yeux »), zone photo annotée « au moins une photo ».
  4. Flash « aucun plat » à l'ouverture : l'accueil affiche un squelette
     (FeedSkeleton) tant que les données en ligne chargent ; le message vide
     ne s'affiche que si la recherche est vraiment sans résultat.
- Vérifié : typecheck, lint, unitaires 10/10 (dont décodage data URL),
  build, port 5173 sert le squelette et le bouton protégé, base nettoyée
  (24 plats de démo). En attente du réessai photo de l'utilisateur.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Retour utilisateur : la duplication de plat ne sert a rien (« (copie » dans
  le nom) -> fonction Dupliquer entierement retiree (bouton du menu, fonction,
  icone Copy, destructure saveDish devenu inutile). La copie creee pendant le
  test (« Alloco (copie) ») a ete supprimee de la base ; reste le plat d'origine
  de l'utilisateur, dont les 5 photos sont bien en ligne (l'envoi fonctionne).
- Bandes/coins noirs sur le plat ajoute : ce sont les barres noires de capture
  d'ecran cuites dans la photo source (l'affichage remplit les cadres en
  object-cover). L'import retire maintenant automatiquement les bandes
  uniformes toutes noires ou toutes blanches sur les 4 bords (max 40 % par
  cote) avant encodage. Les photos deja importees gardent leurs bandes :
  il suffit de les retirer et les réimporter.
- Verifie : typecheck, lint, unitaires 10/10, build, apercu sans « Dupliquer »,
  base nettoyee (25 plats dont celui de l'utilisateur, 5 objets photos).
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Retour utilisateur : photo de plat floue, etiree ou cachee par le cadre.
- Recherche compression (fe faite avant code) : le sans-perte mathematique
  ne gagne que 10-40 % sur une photo ; le « visuellement sans perte »
  (redimensionnement a la taille d'affichage x2 Retina + WebP qualite ~82)
  retire 60-90 % du poids d'une photo de telephone sans difference visible,
  WebP 25-35 % plus leger que JPEG a qualite egale.
- Import photo reecrit (src/lib/image.ts) : decode via createImageBitmap
  avec orientation EXIF « from-image » (une portrait dessinee dans un cadre
  paysage = etirement supprime a la source), descente par paliers de moitie
  (net), plus grand cote 1600 px au lieu de 720 (fini le flou plein ecran),
  encodage WebP qualite 82 adaptatif (JPEG si le navigateur ne sait pas
  ecrire le WebP), plafond 480 Ko sous la limite du seau (on baisse d'abord
  la qualite, puis la taille en dernier recours), ratio d'origine toujours
  conserve, metadonnees supprimees par le re-encodage. L'envoi precise le
  Content-Type et l'extension reels (.webp/.jpg) au stockage.
- Affichage : Img passe en object-contain par defaut — la photo entiere
  s'affiche, jamais etiree ni coupee par le cadre (fond sable autour si les
  proportions different). Seule la couverture de boutique garde cover.
  Cadres alignes en 4/3 (accueil mobile, fiche plat, retour vendeur, mes
  plats, apercu du formulaire) ; les zooms au survol qui coupaient les bords
  sont retires ; apercu et miniatures du formulaire en contain aussi.
- Verifie : typecheck, lint, unitaires 12/12 (dont ratio conserve et plafond
  d'encodage), build, apercu 5173 sert bien contain/1600/WebP.
- Les photos deja en ligne gardent leur ancien encodage (720 px JPEG) :
  les reimporter pour profiter du nouveau traitement.
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Retour utilisateur : plats etires verticalement ; les points du carrousel
  (plusieurs photos) sont caches par la barre de navigation ; demande que la
  barre soit plus petite et transparente.
- CAUSE RACINE de l'etirement : les utilitaires Tailwind sont PRECOMPILES
  dans src/braise-safran.css (src/index.css n'est plus importe par main.js).
  La classe object-contain, jamais utilisee avant, n'existe pas dans ce
  fichier : sans elle, le navigateur applique object-fit:fill et ETIRE la
  photo dans son cadre. Verifie dans dist : aucune regle .object-contain.
  Correctif double : style objectFit direct dans le composant Img (impossible
  a perdre) + regles explicites dans palette-braise-safran.css pour les
  utilities absentes (object-contain, bg-black/35, bg-white/55, min-w-5, w-4,
  w-[5px], h-[5px], opacity-85, md:aspect-auto), selon la convention deja
  utilisee pour text-7xl. Les memes regles sont notees dans index.css pour
  une future regeneration du bundle.
- Points caches : l'ancien CSS du fil mobile plein ecran (glass.css)
  forcais le cadre photo a height:100dvh !important, ecrasant le cadre 4/3,
  et les points se retrouvaient sous le quai de navigation. Bloc supprime
  (cartes 4/3 empilees, texte sous la photo en couleurs normales), regles
  peripheriques nettoyees (texte vendeur blanc supprime, fond sombre .fil,
  bouton decale). Les points vivent maintenant dans une petite barre
  sombre translucide toujours visible, plus petite, qui ne capte le toucher
  que sur les boutons.
- Barre de navigation plus petite et transparente : quai 336 px max,
  padding 5 px, fond verre alLEGE (alpha .54 -> .42), onglets 50 px au lieu
  de 56 px (cibles tactiles toujours >= 44 px ; l'indicateur se mesure tout
  seul dans motion.js). La hauteur 50 px est aussi forcee dans
  palette-braise-safran.css car la copie precompilee de braise-safran.css
  gardait 56 px.
- Verifie : typecheck, lint, unitaires 12/12, build, et presence REELLE dans
  dist/index.html des regles object-contain, points, quai 50 px/336 px,
  absence des anciennes regles .fil 100dvh ; apercu 5173 a jour.
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Retour utilisateur : (1) permettre de rechercher le nom des boutiques,
  (2) supprimer la fleche a cote de la carte qui ne sert a rien,
  (3) « tu massacre le feed ».
- Recherche boutiques : les resultats filtraient deja sur le nom du vendeur,
  mais les suggestions melangeaient plats et boutiques. Maintenant une
  boutique dont le nom/quartier/repere correspond ramene TOUS ses plats ;
  les suggestions mettent les boutiques en premier (icone boutique dediee,
  correlation /vendeur/<id>) ; libelles mis a jour (« plat, boutique ou
  quartier » sur bureau et plein ecran mobile).
- Fleche supprimee : le bouton fleche verte a cote de l'icone carte dans
  l'en-tete de la recherche plein ecran est retire (entree clavier toujours
  fonctionnelle via le formulaire), import ArrowRight nettoye.
- Feed massacré — restes de l'ancien mode plein ecran trouves et retires :
  la pastille de note flottait a 96 px au-dessus du bas de la photo mobile
  (regle .dish-rating du fil 100dvh) au lieu d'etre collee en bas a droite ;
  la capsule flottante loupe/filtre/carte recouvrait la premiere carte
  (aucun padding haut mobile) -> padding-top 72 px sur mobile via .feed-head,
  et marge mt-12 des puces retiree ; classes snap-y/snap-start retirees du
  fil et des cartes (defilement magnetique de l'ancien plein ecran).
- Verifie : typecheck, lint, unitaires 12/12, build, regles .feed-head et
  retrait du decalage 96 px presents/absents dans dist, apercu 5173 a jour.
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Retour utilisateur avec capture : le fil en cartes empilees est « un
  massacre » (photo en petit timbre au milieu de grands vides, capsule qui
  mange les titres, points en barre noire illisible) ; il veut le plein
  ecran. Le fil plein ecran mobile est RESTAURE (un plat par ecran,
  defilement magnetique, texte en superposition en bas au-dessus du quai),
  mais avec les correctifs des plaintes precedentes :
  - plus d'etirement : object-fit est desormais reellement applique
    (style direct + regle palette) ; en mobile plein ecran, cover force
    par CSS scope .fil (remplit l'ecran, jamais etire) ; sur ordinateur,
    les cartes 4/3 gardent contain ;
  - points du carrousel deplies en haut au centre (top:76px) : plus jamais
    caches sous la barre de navigation ;
  - pastille de note recollee en bas a droite au-dessus du quai (96px) ;
  - titres en bas a gauche en blanc au-dessus du quai : la capsule flottante
    ne les recouvre plus ; squelette de chargement revenu en plein ecran.
- La photo « Alloco » de la capture est une capture d'ecran (bandes noires
  et logo cuits dans l'image) : en plein ecran elle remplit l'ecran ;
  le recadrage automatique des bandes s'appliquera si elle est reimportee.
- Verifie : typecheck, lint, unitaires 12/12, build, presence dans dist des
  regles plein ecran (article/frame 100dvh, cover mobile, points top:76px,
  note 96px) et absence de l'ancien .feed-head ; apercu 5173 a jour.
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Retour utilisateur avec capture du fil plein ecran : « ca zoom sur
  l'image et on ne voit presque rien » + demande de rendre la barre de
  navigation transparente « liquid glass ».
- Photo zoomee corrigee : le cover du plein ecran coupait les bords
  (photo serree au centre, presque rien visible). Le fil mobile devient
  une page par plat : la photo s'affiche ENTIERE (contain) dans l'espace
  au-dessus du texte, avec un fond ambiant (la meme photo floue plein
  cadre derriere, objet « ambient » du composant Img) pour remplir
  l'ecran sans zoom ni coupe ; le texte repasse sous la photo sur fond
  clair, au-dessus du quai ; les points reviennent en bas de la photo,
  visibles ; la pastille de note est recollee en bas a droite de la photo.
  Sur ordinateur, les cartes 4/3 gagnent aussi le fond ambiant derriere
  les photos portrait.
- Quai liquid glass vraiment transparent : le fond blanc a 68 % du quai
  venait d'une regle !important de palette-braise-safran.css qui ecrasait
  glass.css. Alpha descendu a 26 % (degrade .34/.12/.24, bordure .60),
  flou depoli 24 px conserve : la photo se voit derriere la barre.
  Le mode economie de donnees garde son fond plein (volontaire).
- Verifie : typecheck, lint, unitaires 12/12, build ; regle finale du quai
  en dist = #f4f4f242 (26 %) avec blur 24px ; apercu 5173 a jour.
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — EN TEST (port 5173, non publie sur main)
- Retour utilisateur avec capture annotee en rouge (relais des remarques
  d'un autre assistant) sur le fil plein ecran corrige : la zone rouge
  (organisation de la page) est validee ; l'image du plat doit etre
  entiere dedans ; « le noir au dehors » (bandes ambiantes floutees
  sombres au-dessus/en-dessous de la photo) n'a rien a faire la ; le
  trait rouge en bas marque la fin du plat et le debut du suivant.
- Applique : fond ambiant floute retire du fil (les bandes noires/ombres
  autour de la photo disparaissent) ; la photo entiere s'affiche sur fond
  uni clair sable ; marge basse de la page passee de 78 a 88 px pour que
  la ligne de localisation ne touche pas le quai. Le defilement page par
  plat (fin d'un plat / debut du suivant) est conserve tel quel.
- Verifie : typecheck, lint, unitaires 12/12, build, apercu 5173 a jour
  (plus aucun « ambient » dans Home.tsx).
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — MISSION MASONRY (EN TEST port 5173, non publie sur main)
- Mission prioritaire utilisateur : systeme intelligent de scrolling et
  d'affichage des photos facon Pinterest/Instagram/TikTok, apres audit.
- Migration 008 (distante appliquee et verifiee + fichier local) :
  dishes.photo_sizes jsonb (dimensions mesurees a l'import, alignees sur
  photo_paths) et dishes.photo_focal jsonb (point focal premiere photo).
  Mapping store (parsePhotoSizes/parsePhotoFocal), Dish/DishInput etendus,
  saveDish ecrit les deux champs sans ecraser par du vide, restauration
  depuis la corbeille conservee.
- Import (image.ts) : nouvelle API fileToPhoto {dataUrl,width,height,focal}
  (fileToDataUrl conservee en compat pour l'avatar). Point focal estime
  automatiquement : grille 8x8 de detail (ecart-type de luminance),
  centroide pondere (weightedCentroid teste). WebP adaptatif conserve :
  le seau n'autorise que WebP/JPEG (politique + contrainte verifiees en
  base), l'AVIF y serait rejete et son encodage est trop lent sur telephone.
- Ratios (lib/photoRatio.ts) : dimensions base > photos locales de demo
  (les 9 images semences 720x475 mesurees) > cache local de mesure
  (localStorage ou-manger:photo-dims:v1, memorise au chargement).
  Le composant Img reserve la vraie hauteur via aspect-ratio avant le
  chargement de la photo (plus de saut), applique le point focal en
  object-position, et mesure+memorise les dimensions inconnues.
- Masonry (components/Masonry.tsx + lib/masonry.ts) : distribution gloutonne
  dans la colonne la plus courte, hauteurs estimees par ratio naturel,
  2 colonnes mobile / 3 (>=768px) / 4 (>=1024px), reconnecte au redimensionnement.
  Applique a : la decouverte et les resultats de recherche (Home, remplace
  le plein ecran et la grille 4/3), les menus des fiches vendeurs
  (signature + autres plats), les favoris et recents (DishCard), le menu
  de la fiche plat (proportions naturelles), la grille « Mes plats ».
  Aucune fonctionnalite retiree : carrousel multi-photos (points), note,
  favori, prix, vendeur, filtres et recherche boutiques inchanges.
- Formulaire vendeur : dimensions et point focal de chaque photo importee
  sont conserves ; toucher la photo principale place le point important
  (marqueur visible, aide en dessous, Entree/couronne au clavier = centre).
- Divers : cache media du service worker porte a 160 images (coquille v14) ;
  lazy loading deja actif sur toutes les images ; classes absentes du bundle
  precompile (gap-5, md:gap-5, md:rounded-[16px]) ajoutees explicitement
  dans palette-braise-safran.css.
- Verifie : typecheck, lint, unitaires 16/16 (colonnes, distribution,
  centroide, ratios), build, regles et absence de l'ancien plein ecran
  dans dist, apercu 5173 a jour. Pas de navigateur dans le sandbox :
  controle visuel final sur le telephone de l'utilisateur.
- En attente du retour de l'utilisateur avant publication sur main.

### 02/01/2027 — Arena — Feed decouverte facon TikTok : un plat a la fois
- Correction utilisateur apres la mission Masonry : « je veux le style feed
  un plat a la fois comme avec TikTok ». La decouverte (accueil) redevient
  le fil plein ecran valide en 20d65a3, remplace par la grille Masonry :
  sur mobile, un plat par ecran (100dvh), defilement vertical avec
  accrochage (scroll-snap mandatory, snap-stop), photo ENTIERE en contain
  sur fond sable (aucun zoom, aucune bande noire), texte du plat sous la
  photo, marge basse 88 px au-dessus du quai, points du carrousel en bas
  de la photo et pastille de note en bas a droite de la photo.
- Sur ordinateur, la grille 2/3 colonnes est conservee, avec les vraies
  proportions de chaque photo (ratio memorise) au lieu du 4/3 uniforme.
- Le Masonry reste applique la ou il n'a jamais ete rejete : favoris et
  recents, fiches vendeurs, menu de la fiche plat, grille Mes plats.
  Dimensions photo_sizes et point focal de la migration 008 sont toujours
  transmis (Img ratio/focal) et utilises sur ordinateur et les autres pages.
- Squelette de chargement restaure en pleine hauteur (un grand bloc par
  ecran), coquille du service worker v15 pour forcer le rechargement.
- Verifie : typecheck, lint, unitaires 16/16, build, regles snap/100dvh
  et absence de zoom dans dist, apercu 5173 a jour (HTTP 200).
  Controle visuel final sur le telephone de l'utilisateur.
- Toujours en test sur la branche arena/673e407f-123go : pas de publication
  sur main sans « publie » explicite.

### 02/01/2027 — Arena — Feed : retour exact a la version du debut (squelette compris)
- Demande utilisateur : supprimer les modifications faites sur le squelette
  du feed, revenir a la version montree depuis le debut, sans supprimer les
  autres modifications.
- Etat verifie par comparaison de fichiers : le squelette de chargement
  FeedSkeleton est deja identique octet pour octet a sa version
  d'introduction (346b408 : grands blocs pleine hauteur), et glass.css est
  identique a la version validee 20d65a3 (feed TikTok un plat par ecran,
  photo entiere contain fond sable, texte sous la photo).
- Reste reel de modification Masonry dans le feed : le cadre photo en
  proportions naturelles (style aspectRatio inline, coins 12/16, fond sable,
  sans ombre). Il est remplace par le cadre d'origine 20d65a3 :
  aspect-[4/3], rounded-[16px], bg-surface, ombre 0 14px 34px — invisible
  sur mobile (les regles du feed plein ecran prennent le relais comme avant).
- Autres modifications conservees intactes : transmission ratio/point focal
  des photos du feed, migration 008 (photo_sizes/photo_focal), Masonry des
  favoris, des fiches vendeurs, du menu de fiche et de Mes plats, formulaire
  vendeur avec point focal tactile, quai liquid glass, recherche boutiques.
- Coquille du service worker v16 pour que le telephone rechargeassemble la
  version restauree. Verifie : typecheck, lint, unitaires 16/16, build,
  regles d'origine presentes dans dist, apercu 5173 a jour.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Feed photo entiere en grand sur tous les ecrans
- Clarification utilisateur (choix explicite) : « photo entiere, texte
  dessous » — un plat par ecran, la photo entierement visible sans zoom ni
  coupe, le texte juste en dessous. Il rappelle que dans la version du
  premier message, le plat etait gros et prenait tout l'ecran.
- Cause trouvee : le feed plein ecran n'existait qu'en dessous de 768 px ;
  au-dessus, l'accueil retombait en petite grille de cartes, donc pas « gros
  plein ecran » dans l'apercu large. Mobile inchange (version validee
  20d65a3, glass.css identique sur ce perimetre).
- glass.css : bloc desktop (>=768 px) — fil en colonne centree de 560 px,
  chaque plat fait 100dvh moins l'en-tete fixe (56 px), photo entiere
  (contain) en grand dans l'espace au-dessus du texte, snap en proximite
  pour garder la recherche accessible en haut de page.
- Squelette de chargement : il suit maintenant exactement la forme du feed
  (articles pleine hauteur, grand bloc photo pulses dedans) sur mobile
  comme sur ordinateur, au lieu de la grille desktop de l'ancienne version.
- Autres modifications toujours conservees : ratio/point focal transmis
  aux photos, Masonry favoris/fiches vendeurs/Mes plats, migration 008,
  quai liquid glass, recherche boutiques. SW v17 (rechargement force).
- Verifie : typecheck, lint, unitaires 16/16, build, regles mobile et
  desktop presentes dans dist, apercu 5173 a jour.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Feed comme la capture du 30/12 : grande carte, etoiles a la place du coeur
- L'utilisateur montre sa capture du 30/12 (notre premier message) : grande
  photo en carte arrondie avec marges prenant presque tout l'ecran, texte
  juste en dessous (nom, prix, boutique), capsule loupe/filtre/carte en haut
  a droite, et il precise : sans le coeur en bas, a sa place les etoiles.
- Conforme aux regles du projet : coeur retire du fil uniquement (favoris
  sur la fiche plat), note du vendeur /5 a droite de la photo.
- Mise en place : sur mobile, l'article du feed passe en padding 12px/16px
  autour d'une grande carte arrondie (20 px, ombre douce) qui occupe toute
  la hauteur au-dessus du texte ; la photo remplit la carte en « cover »
  centree sur le plat grace au point focal memorise (jamais etiree, pas de
  bandes vides). Le texte est aligne sur le bord gauche de la carte.
  La pastille de note (etoile + x/5) reste en bas a droite de la photo, a
  la place de l'ancien coeur ; aucun bouton coeur dans le feed (verifie).
- Sur ordinateur, la colonne centree de 560 px garde la meme presentation
  en carte (elle l'avait deja). Le squelette de chargement suit la carte.
- Le fond clair actuel de l'application est conserve (la capture du 30/12
  etait l'ancien theme sombre) ; le point focal evite de couper le plat.
- PhotoCarousel recoit une prop fit transmise a Img (contain par defaut
  ailleurs, cover dans le feed uniquement). SW v18.
- Verifie : typecheck, lint, unitaires 16/16, build, regles carte dans
  dist, aucun FavButton dans Home, apercu 5173 a jour.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Feed mobile restaure sur le squelette TikTokFeed/TikTokCard fourni
- L'utilisateur fournit le squelette exact d'origine (TikTokFeed.tsx +
  TikTokCard.tsx, code complet et dimensions) a restaurer.
- Nouveaux composants recrees depuis ce code fourni :
  TikTokFeed (conteneur mobile seul : barre compteur 1/N en haut,
  zone de scroll interne snap-y obligatoire de hauteur 100dvh moins
  ~116 px de barres et de zone du quai, une carte h-full par ecran,
  pagination par points cliquables en bas, IntersectionObserver pour la
  carte active) et TikTokCard (section plein ecran, image de fond cover,
  degrade noir de lecture, categorie en haut a gauche, bloc infos colle
  en bas : nom 22 px + prix en pastille blanche, vendeur/quartier,
  statut Ouvert/Ferme/Epuise, note a droite, bouton Voir la fiche).
- Adaptations demandees par l'utilisateur par ailleurs, appliquees au code
  fourni : aucun coeur dans le feed (ni bouton flottant haut-droit ni bouton
  Favori — les favoris restent sur la fiche plat, regle du projet), la note
  en etoiles (pastille etoile + moyenne + nombre d'avis) est placee a
  droite, le point focal memorise centre la photo sur le plat, et les plats
  a plusieurs photos gardent leur carrousel avec ses points.
- Integration Home : sur mobile, le TikTokFeed remplace l'ancien fil a
  defilement de page ; sur ordinateur, la colonne centree plein ecran
  precedente est conservee (masquee sur mobile). Le squelette de
  chargement de l'accueil reste celui du feed en colonnes.
- SW v19. Verifie : typecheck, lint (49 fichiers), unitaires 16/16, build,
  regles et composants dans dist, aucun Heart/FavButton dans TikTokCard,
  apercu 5173 a jour.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Feed : retour a la grande carte encadree (capture du 30/12), TikTokFeed retire de l'affichage
- Retour utilisateur sur capture : le plein ecran TikTokFeed/TikTokCard
  (photo edge a edge, texte par-dessus avec degrade, compteur, points de
  pagination, categorie, boutons) n'est pas le rendu voulu.
- Le feed de la decouverte revient a la version « grande carte » de la
  capture du 30/12 (commit e3bee4c) : sur mobile, une grande carte photo
  arrondie (20 px) avec marges laterales et ombre douce qui prend presque
  tout l'ecran, photo remplissant la carte centree sur le plat (point
  focal, jamais etiree), puis en dessous le nom du plat, le prix et la
  boutique/quartier alignes sur la carte. La pastille de note (etoile +
  x/5) est en bas a droite de la photo, a la place de l'ancien coeur :
  aucun coeur dans le feed. Sur ordinateur, la colonne centree de 560 px
  garde la meme presentation en carte.
- Les composants TikTokFeed/TikTokCard restent dans le depot mais ne sont
  plus affiches dans l'accueil (ils ne sont plus importes par Home.tsx) ;
  leur CSS .tiktok-* reste inerte dans glass.css. Rien d'autre n'est touche.
- SW v20 (rechargement force). Verifie : typecheck, lint, unitaires 16/16,
  build, TikTokFeed absent du JS genere, regles de la carte presentes
  dans dist, apercu 5173 a jour.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Feed mobile comme le site en ligne (plein ecran, texte par-dessus)
- L'utilisateur montre le site publie (github.io/123go) comme reference a
  suivre : photo plein ecran bord a bord, texte par-dessus en bas a gauche
  (nom blanc, prix dore, boutique et quartier avec repere), voile sombre
  en bas de la photo pour la lecture, pastille de note en etoiles en bas a
  droite au-dessus du quai, capsule loupe/filtre/carte en haut a droite.
- glass.css (mobile uniquement) : la carte encadree est remplacee par ce
  rendu — article 100dvh sans padding, photo cover a ras des bords
  centree sur le plat (point focal conserve), fond sombre derriere,
  voile en ::after de la photo (degrade noir en bas), bloc texte en
  absolute bottom 88px+safe laisse 104px a droite pour la note, couleurs
  forcees : titre blanc avec ombre, prix #F2C879, vendeur blanc, quartier
  blanc/92. La pastille etoiles passe a bottom 104px+safe a droite (au-dessus
  du quai, jamais derriere), et les points du carrousel recoivent la classe
  carousel-points, places juste au-dessus du texte (bottom 214px+safe).
- Aucun coeur dans le feed (favoris sur la fiche plat). Sur ordinateur,
  la colonne centree precedente est conservee inchangee (photo en carte,
  texte dessous) — seul le mobile suit le site en ligne.
- Le squelette de chargement mobile suit automatiquement (articles .fil :
  grande photo pulse plein ecran, barres de texte en bas a gauche).
- TikTokFeed/TikTokCard restent dans le depot sans etre affiches.
  SW v21. Verifie : typecheck, lint, unitaires 16/16, build, regles du
  voile/texte/prix/etoiles/points presentes dans dist, apercu 5173 a jour.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Contraste du feed plein ecran renforce (prix et textes sur photo)
- Retour utilisateur : le prix n'est pas assez voyant et les textes sur les
  photos manquent de contraste.
- Voile bas de la photo renforce (noir .78 en bas, .42 a 42%, transparent
  a 68%), ombres de texte en deux couches (0 1px 3px rgba(0,0,0,.9) +
  halo 0 2px 14px) sur le nom, le prix, la boutique et le quartier.
- Prix plus voyant : dore vif #FFC93C, 30 px sur mobile, ombre renforcee.
  Boutique en blanc plein (700), quartier en blanc plein, meme ombrage.
- Mobile uniquement (l'ordinateur garde le texte sous la photo sur fond
  clair, contraste deja bon). SW v22. Verifie : build, regles dans dist
  et apercu 5173 ; unitaires 16/16.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Feed plein ecran : plus d'assombrissement en bas, textes blancs, prix terre cuite
- Retour utilisateur apres le renforcement du contraste : ne pas assombrir
  le bas de la photo, textes en blanc, prix en terre cuite.
- Le voile ::after du feed mobile passe de .78/.42 a un degrade quasi nul
  (.16 en bas, transparent a 42 %) : la photo n'est plus darken en bas.
  La lisibilite repose uniquement sur les ombres portees derriere les
  lettres (couche 0 1px 3px noir .85-.9 + halo), qui ne touchent que les
  glyphes.
- Textes inchanges en blanc plein (nom 22px/800, boutique 700, quartier),
  prix en terre cuite #C96442 a 30 px gras avec ombre renforcee (halo clair
  leger en plus pour les zones sombres), FCFA en teinte claire #E8A183.
- SW v23. Verifie : build, regles dans dist, unitaires 16/16, apercu 5173.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Logo d'ouverture anime a chaque ouverture complete
- Retour utilisateur : « le logo ne s'anime plus ».
- Cause : le script d'ouverture dans index.html gardait une marque en
  sessionStorage (ou-manger:ouverture-v5) : apres le premier affichage de
  l'onglet, tout rechargement sautait l'animation. Le fichier du logo et
  les keyframes etaient intacts (verifies en local et dans dist).
- Correction : la garde de session est retiree ; l'animation du logo
  (pose en argile, halo, ombre, nom en lettres, rideau de sortie a 3,05 s,
  retrait a 3,95 s) rejoue a chaque ouverture complete de l'app, comme
  demande au depart. Les navigations internes (sans rechargement) ne sont
  pas concernees. Le respect de prefers-reduced-motion est conserve :
  sur un appareil en « reduire les animations », l'ecran d'ouverture reste
  masque par choix d'accessibilite du systeme.
- SW v24 (nouvelle coquille forcee sur l'appareil). Verifie : build,
  cle de session absente de dist et de l'apercu 5173, logo servi (200),
  unitaires 16/16.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Promotions, nouveautes et preferences d'e-mails supprimees
- Demande utilisateur : supprimer « promotion et nouveautes » ainsi que les
  preferences d'e-mail.
- Page d'aide (src/pages/client/Help.tsx) : toute la section « Preferences
  d'e-mails » est retiree, avec son interrupteur « Promotions et
  nouveautes », son etat promoOptIn et son enregistrement localStorage
  ou-manger:email:promo. L'import Switch devenu inutile est retire.
- Nettoyage sur l'appareil : a l'ouverture de la page d'aide, l'ancienne
  cle ou-manger:email:promo est effacee du stockage local.
- Aucune autre page n'affichait ces preferences (verifie : Account.tsx ne
  mentionne deja plus que l'aide elle-meme). L'ancien app-bundle.js non
  importe par main.js contient encore l'ancien texte mais n'est plus servi.
- SW v25. Verifie : typecheck, lint, unitaires 16/16, build, mentions
  absentes de dist et de l'apercu 5173.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Mes plats et Abonnement dans le profil client des vendeurs
- Demande utilisateur : « Mes plats » et l'abonnement doivent etre presents
  dans le profil de l'espace client pour les vendeurs, pour faciliter
  l'acces.
- Avant : les lignes Mes plats / Abonnement du profil ne s'affichaient que
  dans l'espace vendeur (path /pro). En espace client, un vendeur ne les
  voyait pas (et le bouton « Passer en espace vendeur » est masque sur
  mobile).
- Account.tsx : les deux lignes passent de la condition inVendor a
  role === "vendor". Elles apparaitent donc dans le profil client comme
  dans le profil vendeur, des l'ouverture du profil. Au tap, le mode
  client de session est efface (meme geste que le bouton d'espace vendeur)
  puis navigation vers /pro/plats ou /pro/abonnement ; les gardes
  existantes de VendorRoutes (compte vendeur, boutique creee) restent en
  place derriere.
- SW v26. Verifie : typecheck, lint, unitaires 16/16, build, apercu 5173.
- Toujours en test sur arena/673e407f-123go, non publie sur main.

### 02/01/2027 — Arena — Publication GitHub Pages demandee par l'utilisateur
- L'utilisateur demande explicitement : « publier sur GitHub Pages cette
  version ». Publication via pull request de arena/673e407f-123go vers main
  (le workflow pages.yml deploye dist/ a chaque push sur main, avec les
  variables Supabase du projet ou-manger).
- Contenu publie : toute la chaine de test depuis c798df7 (ouverture sans
  carre rejouee a chaque ouverture, textes humanises, bugs photo corriges,
  WebP adaptatif 1600px, recherche par boutique, feed mobile plein ecran
  comme le site en ligne avec prix terre cuite et etoiles a droite,
  migration 008 photo_sizes/photo_focal et Masonry favoris/fiches vendeurs,
  suppression promotions/nouveautes/preferences e-mail, Mes plats et
  Abonnement dans le profil client des vendeurs).
- Avant fusion : typecheck, lint, unitaires 16/16, build local et apercu
  5173 verifies. Apres fusion : surveiller le run pages.yml sur main.

### 02/01/2027 — Arena — Audit perf : plus rapide, sans lag (branche de test, non publie)
- Demande utilisateur : analyser chaque ligne et ameliorer avec les nouvelles
  technologies pour rendre l'app plus rapide et sans lag. Audit des chemins
  chauds (feed, carrousels, store, flous, images) puis optimisations ciblees,
  sans changer le design ni les fonctionnalites.
- Store (src/store/store.tsx) : favorites et la valeur du contexte passent
  en useMemo (toutes les actions etaient deja en useCallback) — les
  consommateurs ne se re-rendent plus a chaque rendu du provider.
- Feed (Home.tsx) : la carte du plat est extraite en composant memoise
  FeedArticle — taper dans la recherche ne re-rend plus les plats affiches.
- PhotoCarousel : le suivi du point actif pendant le glisser est limite a
  un calcul par image via requestAnimationFrame (au lieu d'un setState par
  evenement de scroll), avec annulation au demontage.
- Images : prop priority sur Img (fetchpriority="high" + chargement eager)
  reservee a la premiere photo du feed et a la premiere du carrousel ;
  le reste garde le lazy loading + decoding async existants.
- Rendu hors ecran differe (content-visibility: auto) sur les cartes du
  feed (taille intrinseque 100dvh) et les cellules Masonry (360px,
  memorable) : les cartes lointaines ne sont ni peintes ni decodees tant
  que le scroll ne s'en approche pas.
- DishCard memoisee (favoris, recents, decouverte en grille).
- Flou du quai allege (blur 24px/saturate 1.25 -> 14px/1.15, toujours
  !important dans palette-braise-safran.css) : le verre reste visible mais
  le repaint sous le scroll coute beaucoup moins cher sur telephone.
- Deja en place et verifies : listeners scroll passifs (router), scans
  du quai en requestAnimationFrame (motion.js), lazy loading partout,
  WebP adaptatif a l'import, cache media SW (160 images), polices en
  swap + preload. SW v27.
- Verifie apres npm ci : typecheck, lint, unitaires 16/16, build
  (519,33 kB, gzip 148,29 kB), regles presentes dans dist, apercu 5173
  relance sur 0.0.0.0 et a jour.
- Non publie sur main : en test sur arena/40bfb391-123go.
