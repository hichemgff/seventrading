---
paths:
  - "outils/tests/base.mjs"
  - "outils/tests/package.json"
  - "outils/tests/notifs.mjs"
---
# Les tests, un par un (partie 3)

Les deux premières parties (`tests.md`, `tests-2.md`) dépassent déjà 40 000 caractères (au-delà, seule la tête d'une note est
chargée) : les tests nouveaux s'ajoutent ici, au même format.

```
node notifs.mjs 1440 900  # les notifications, les bugs du 31 octobre 2026 (« règle tout les bugs concernant les notifications », 18 relevés par un lecteur, un contrôle chacun, numérotés [0] à [17]) sur le Firestore simulé de sfmock.mjs : hors ligne (getDocs rend le cache vide, metadata.fromCache) ou une lecture ratée n'efface plus les abonnés, les publications ni les signalements retenus ; répondre sous sa propre publication ne se notifie pas ; les signalements par identifiant ; jamais l'enveloppe JSON d'une publication (cloche, mention, Activité) ; un clic sur un like quand le Fil montre une autre section ; l'Activité (sa pastille, son seuil vuAct, le focus) ; aucune bulle sur « Saisir ma séance », l'équation ou un panneau de la Communauté, et celles déjà là se rangent ; les clés « une fois » de chaque module (nouveau compte, compte, position, débrief) ; une publication sortie des 80 dernières (un like ; sans la règle « mentions », une mention), une toute neuve (notifPostNeuf), notifs.posts élagué ; deux relevés qui se chevauchent (une mention, une fois) ; ce qui arrive cloche ouverte est vu, le niveau du Pass s'y affiche ; une demande acceptée depuis le Fil ; la vue lecture seule d'un membre ; « Tout effacer » sur un autre appareil (jdSyncRecu) ; le focus du clavier dans le centre ; « hier », les heures qui avancent, l'heure d'une bulle ; les mentions (pas de flot après une lecture ratée, plus de 50 mots) ; la synchro Tradovate de Hichem qui se tait chez les autres ; l'écoute des messages privés qui repart ; les changements d'heure ; le glissé au doigt (CDP touch : vers le bas, vers le haut ou la droite, un petit glissé) ; puis deux appareils sur un même Firestore simulé (transactions, écoute, updateDoc mis en file hors ligne comme le vrai SDK) : l'un hors ligne ouvre sa cloche, l'autre fait « Tout effacer », rien ne revient ; une notification arrivée pendant ce temps reste ; « vu » ne recule jamais (et 390 844 ; JD_CLAIR=1 : captures shots/notifs-*-clair-*). 60 contrôles ; sur le code d'avant (c791fa2) : 41 échecs en 1440, 43 en 390 ; « hier » ne se vérifie pas entre 23 h 30 et minuit (heure de Paris) ; une attente de 62 s (les heures du centre ouvert)
```
