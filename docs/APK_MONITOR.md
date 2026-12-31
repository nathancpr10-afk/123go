# Application « moniteur » (Android) : protocole à réaliser

Elle n'existe pas encore. Elle ne voit que les SMS reçus : un SMS absent, retardé ou incomplet impose un rapprochement manuel.

- Permissions : lecture ou réception des SMS, accord explicite de la personne ; vérifier les règles de distribution (le Play Store restreint fortement ces permissions).
- Événement envoyé : type `MonitorEvent` (`src/lib/payments.ts`). `eventId` est créé une fois par SMS et réutilisé à chaque renvoi.
- File locale persistante : un événement n'en sort qu'après accusé de réception du serveur (`ingest_transaction`, y compris la réponse `duplicate`).
- Renvoi automatique au retour du réseau, avec délai croissant.
- Signal de vie toutes les 5 minutes (nombre en attente, dernière erreur). Alerte après 15 minutes de silence.
- États : connecté, hors ligne, synchronisation en attente, erreur (`monitorState`).
- Authentification : un secret par appareil, côté serveur uniquement, révocable. Jamais dans le site web.
