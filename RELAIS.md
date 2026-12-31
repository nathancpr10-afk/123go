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
- Accueil mobile : un plat par écran, comme TikTok.
- Il a demandé, puis fait annuler (commit 99ae514) : espace autour de la photo, petits boutons en verre clair,
  bas non assombri, photos vendeur au format 4:5. Ne pas les réappliquer sans nouvelle demande.

## État du code
- En ligne : https://nathancpr10-afk.github.io/123go/ (déploiement par `.github/workflows/pages.yml`).
- Chaîne utilisée : `index.html` -> `src/main.js` -> `braise-safran.css`, `prices.css`, `glass.css`,
  `app-bundle.js`, `motion.js`.
- `app-bundle.js` est du code compilé (React inclus) : modifier par remplacements ciblés et exacts.
  Le code de l'application est à la fin du fichier.
- Les `.tsx` de `src/` ne sont plus utilisés. Les modifier ne change rien au site.
- Ancien site : branche `sauvegarde-ancienne-version`.
- Données de démonstration dans le navigateur, pas de backend. Compte vendeur : 70 11 22 33 / demo1234.

## Commandes
`npm ci`, `npm run build`, `npx tsc --noEmit` (ne contrôle pas le bundle),
`node scripts/test-parcours.cjs` (parcours principaux ; lire les lignes affichées et les erreurs JS).

## Non vérifié / à faire
- Vrai téléphone, lecteur d'écran, performances : non testés.
- Inscription complète, abonnement, publication d'avis : non testés.
- Fond de carte réel non vu (réseau bloqué pendant les tests).
- Pas de lint configuré. Étude des applications de référence du brief non faite.
- Certaines zones tactiles restent sous 40 px.

## Journal (le plus récent en haut)
### 31/12/2026 — Claude — TERMINÉ
- Thème verre et charbon, onglets Recherche et Carte, animations, fil plein écran, WhatsApp en avant.
- Essai « verre clair / photos 4:5 » mis en ligne puis annulé à la demande.
- Ajout de ce relais. Aucune tâche en attente de l'utilisateur.
