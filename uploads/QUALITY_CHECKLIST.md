# Quality checklist — 123go V3

## Identité visuelle
- [x] Palette Marché vivant : indigo, minéral, maïs, feuille, terre rouge.
- [x] Orange-crème et vert botanique dominant retirés.
- [x] Logo 123go sans point.
- [x] Polices distantes supprimées; system-ui uniquement.
- [x] Mode sombre retiré de la V1.
- [x] Effet blur / glass retiré.

## Feed et découverte
- [x] Grand titre de marketing retiré.
- [x] Bandeau Démo retiré.
- [x] Feed en colonnes masonry et proportions photo variées.
- [x] Prix placé sous le nom du plat.
- [x] Quartier sélectionné appliqué au filtrage local.
- [x] Trois filtres rapides au maximum affichés.

## Parcours métier
- [x] Itinéraire devient l'action principale de la fiche plat.
- [x] Itinéraire devient l'action principale de la fiche vendeur.
- [x] WhatsApp et Click & Collect retirés des parcours client inspectés.
- [ ] Vérifier toutes les pages et les parcours dans un navigateur.
- [ ] Connecter les données backend avant utilisation réelle.

## Accessibilité / responsive
- [x] Focus visible et prise en compte de reduced-motion.
- [x] Couleurs de texte principales au-dessus de 4.5:1 sur fond.
- [ ] Auditer chaque cible tactile et chaque état de focus sur mobile.
- [ ] Vérifier les écrans à 390 px et 1440 px.

## Build
- [ ] `npm ci`
- [ ] `npm run build`
- [ ] `npx tsc --noEmit`

Note : installation des dépendances expirée dans l'environnement de travail; les validations build et navigateur restent ouvertes.
