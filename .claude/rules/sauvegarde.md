---
paths:
  - "outils/sauvegarde/**"
  - "outils/tests/sauvegarde.mjs"
  - "outils/tests/synchro.mjs"
  - "outils/tests/notifs.mjs"
  - "outils/tests/regles/sauvegarde.mjs"
---
# Les données d'un membre, l'écriture dans Firestore et la sauvegarde

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

## Architecture

- **Un seul fichier** : `index.html` (~2 Mo) — HTML, CSS et JS ensemble,
  identifiants et commentaires **en français**. Pas de build : ce fichier est
  servi tel quel par Vercel.
- **Firebase** (SDK modulaire 10.12, chargé en module en tête de page) :
  `window.fbAuth`, `window.fbDb`, `window.fbFns`. Auth e-mail/mot de passe.
- Données d'un utilisateur : `users/{uid}` (un seul document), lu dans
  `userDataCache` via `getUserData()`, écrit par `saveUserData(d)` (anti-rebond).
  L'écriture part 400 ms après l'appel : si Firestore la refuse, `saveUserData` émet `jd-ecriture-echec`
  et l'île (`v5.js`) comme la pastille (`v3.js`) disent « Échec de l'enregistrement » (test `barre.mjs`). L'écriture
  retenue part tout de suite (`saveVider`) quand la page passe en arrière-plan ou se ferme, et avant une déconnexion.
  **Plusieurs onglets ou appareils sur le même compte** (bug du 14 octobre 2026 : « j'ai ajouté ma séance et indiqué que mon compte
  est cramé, mais ça me supprime ma séance et remet le compte en cours après quelques minutes » — un onglet resté ouvert ailleurs, le
  Mode Trading sur un deuxième écran ou le téléphone, réécrivait tout le document avec ses vieilles données) : l'écriture passe par
  une **transaction** (`jdEcrire`) qui relit le document et, s'il a changé depuis ce que l'onglet en connaît (`JD_SYNC.base`, une
  copie de ce que le serveur avait), **fusionne à trois voies** (`jdFusion` : ce qui a changé ailleurs et pas ici prend la version
  du serveur, ce qui a changé ici garde la nôtre, jusqu'aux champs d'un compte et de sa phase — une séance saisie ici et un compte
  cramé ailleurs restent tous les deux), avec un numéro de version `_v` ; l'app **écoute son document** (`jdSyncDemarrer`,
  `onSnapshot`) et se redessine (`jdSyncVue`, jamais pendant une saisie, à la même hauteur) ; les retouches du chargement partent
  tout de suite ; les notifications n'écrivent que leur champ (`jdSauverChamps`, `updateDoc`) ; l'admin qui retire le compte d'un
  membre n'efface que lui ; une écriture refusée se dit (`jdEchec` : hors ligne, elle repart seule — 5 s, 15 s, 30 s, puis chaque
  minute, et au retour du réseau — ; refusée par Firestore, une fenêtre `jdAlerte`, une fois). Les vraies fonctions du SDK sont
  dans `window.fbTx` : un test qui simule `window.fbFns.doc` retombe sur l'écriture simple d'autrefois (`jdEcrireUser`). En production
  depuis le 15 octobre 2026 : un onglet ouvert avant ce correctif garde l'ancien code jusqu'à son rechargement. Test : `synchro.mjs` (Firestore simulé : transactions
  rejouées, écoute, updateDoc ; l'autre appareil, l'onglet en retard, le même compte des deux côtés, la fiche ouverte, les refus).
  **Les notifications** (31 octobre 2026, le n° 13 des bugs des notifications) : `jdSauverChamps` n'écrit plus le champ `notifs`
  d'un bloc à l'aveugle (`updateDoc` : un appareil hors ligne qui ouvrait sa cloche mettait sa liste entière en file dans le SDK ;
  au retour du réseau, elle effaçait ce que l'autre appareil avait fait entre-temps — « Tout effacer », une croix — et la
  notification qui y était arrivée, et « vu » reculait). **Une transaction** (`jdNotifsEcrire`) relit le champ et le fusionne à
  trois voies (`ntfFusion` de `outils/barre/barre.js` : la liste par identifiant, les abonnés et les mentions vues en ensembles —
  ajouté d'un côté, ça reste ; retiré d'un côté, ça part —, « vu » et « vuAct » le plus récent, les clés « une fois » et les
  publications suivies clé par clé) ; une seule à la fois (`JD_NTF` : une demande pendant le trajet repart après) ; hors ligne,
  elle échoue sans bruit (ni bandeau ni copie : rien n'attend dans la file du SDK) et repart au retour du réseau (l'événement
  `online`, la première nouvelle du serveur dans `jdSyncRecu`, sinon 5 s, 15 s, 30 s, puis chaque minute) ; refusée autrement,
  l'écriture entière s'en charge, comme avant. La base suit ce que la transaction a écrit, figé dans la transaction. `jdFusion`
  confie à `ntfFusion` un champ `notifs` changé des deux côtés (l'écoute, `jdEcrire`, la restauration d'une copie) ; un instantané
  qui ne change que les notifications ne redessine plus la page (la cloche suit seule). Le champ ne garde rien en mémoire sans
  l'écrire (une heure de relevé gardée ainsi faisait croire à une copie de secours qu'elle avait des changements à rendre). Les
  Firestore simulés de `synchro.mjs` et `sauvegarde.mjs` ont l'`update` d'une transaction, comme le vrai SDK. **Relu le même jour** :
  la transaction lit les notifications de ce membre après son attente (`jdMesDonnees` : pendant la vue lecture seule d'un membre,
  celles que la vue garde de côté — une transaction lente ou rejouée pendant qu'un admin ouvrait la vue écrivait celles du membre
  dans le document de l'admin) ; **l'écriture entière aussi** (`jdEcrire`, la même faille, d'avant ce jour : sa transaction lisait
  `userDataCache` après son attente — un admin qui ouvrait la vue d'un membre pendant ce temps, la synchro Tradovate de Hichem en
  route par exemple, aurait écrit tout le document du membre dans le sien ; sans données, la déconnexion en route, elle s'annule
  sans rien écrire ni rien dire, `jdAnnule`) ; la base ne prend ce que la transaction a écrit que si l'écoute n'a rien apporté de plus récent
  (`_v`) ; une écriture retenue par la vue repart toutes les 30 s ; sans données (la déconnexion en route), la transaction s'annule
  sans rien écrire (`jdAnnule` : une liste vide prise pour la nôtre effacerait tout). Test : `notifs.mjs`
  (deux appareils sur un même Firestore simulé : l'un hors ligne ouvre sa cloche, l'autre fait « Tout effacer », le premier revient ;
  une notification arrivée sur l'autre pendant ce temps reste ; « vu » ne recule jamais).
  Un document plafonne à 1 Mo : les carnets (`pd.tv.trades`, ~160 octets par trade, copiés dans chaque
  compte d'un groupe linké) y vivent aussi.
- **La sauvegarde : rien ne se perd** (`outils/sauvegarde/`, bug du 23 octobre 2026 rapporté par l'utilisateur pour le compte de
  Hichem : « tout ce que j'ai enregistré depuis 3 jours s'est effacé »). Deux défauts trouvés et corrigés :
  1. **La base des fusions était copiée après l'écriture** (`jdEcrire`, depuis le 15 octobre 2026), d'après les données d'ici, qui
     partagent leurs objets avec ce qui était parti : un changement fait pendant qu'une écriture était en route (une séance, les
     trades de la synchro Tradovate, une note) entrait dans la base sans être au serveur ; l'écriture suivante le prenait pour un
     retour en arrière venu d'un autre appareil et reprenait la version du serveur — en mémoire comme au serveur, sans un mot. Plus
     le document est gros, plus l'écriture est longue (une requête de 2,6 Mo pour un document de 1 Mo), plus c'était fréquent ; la
     synchro Tradovate écrit à chaque trade. Maintenant **la base = ce que l'écriture a envoyé, figé au moment où elle part**
     (`jdCopie(out)` dans la transaction ; `jdSauverChamps` fige ses champs de même ; l'écriture simple aussi), et un chemin pris au
     serveur qui a changé ici pendant le trajet garde sa valeur d'ici (`jdAppliquer(L, M, pris, avant)`, `jdA`). Ne jamais revenir à
     une base copiée après un `await`.
  2. **Le document plafonne à 1 Mio** : au-delà, chaque écriture du document entier est refusée (en production « … exceeds the maximum
     allowed size of 1,048,576 bytes », dans l'émulateur « maximum entity size is 1048576 bytes ») ; l'app ne gardait les changements
     qu'en mémoire (une fenêtre une fois par visite, la pastille « Échec ») et recharger ramenait la version du serveur.
  Les parades :
  - **Les carnets compressés** (`sauEmballer` / `sauDeballer` ; fflate 0.8.2, licence MIT, recopié dans `fflate.min.js`) : au-delà de
    450 Ko (`SAU.seuil`), chaque carnet d'au moins 20 trades part en une chaîne `tv.tz` = « z1: » + le JSON de ses trades compressé
    (DEFLATE) en base64, `tv.tn` = leur nombre ; une chaîne n'est jamais écrite sans avoir été relue à l'identique. **En mémoire rien
    ne change** (`tv.trades`) : seulement au bord — `jdLu` déballe ce qu'on lit (chargement, transaction, écoute, admin, partages),
    `jdPourEcrire` (`sauPourEcrire` : une copie JSON propre, sans `undefined` qui ferait refuser tout le document, before30 tel quel,
    puis emballée) ce qu'on écrit. Un carnet illisible garde sa chaîne et n'est jamais réécrit ; des trades écrits à côté de la chaîne
    par une version d'avant s'ajoutent (par identifiant). Un document de 962 Ko en pèse ~310 au serveur. Une version d'avant ce
    correctif (un onglet pas rechargé) ne lit pas `tv.tz` : recharger tous les onglets après le déploiement.
  - **Les gros champs compressés** (bug du 27 octobre 2026, capture de l'utilisateur : « Ton espace dépasse la taille maximale d'un
    document (1 Mo) » alors que les carnets étaient déjà emballés — le catalogue de Cycles, des centaines de gammes du comparateur,
    et d'autres champs qui grandissent) : une fois les carnets emballés, si le document dépasse encore 450 Ko, `sauEmballerChamps`
    compresse les plus gros champs de premier niveau (8 Ko au moins, `SAU.zMin`) dans `doc._z[champ]` = « z1: » + le JSON compressé,
    du plus gros au plus petit, jusqu'à repasser sous le seuil (chaque chaîne relue à l'identique, gardée tant que le champ ne change
    pas, `SAU.zch`). Jamais `accounts` (ses carnets ont leur propre emballage), `notifs` et `pass` (écrits seuls par `updateDoc`,
    `jdSauverChamps`), `before30` (lu par le site Before 30), ni `accounting` du document de Hichem (`sauB30Doc` : Before 30 le lit).
    À la lecture (`sauDeballerChamps`, en tête de `sauDeballer`), chaque champ revient ; un champ écrit en clair à côté par une
    version d'avant gagne sur la chaîne, la chaîne comble ce qui lui manque (`sauFusionZ`) ; une chaîne illisible reste (`SAU.zIll`).
    L'écriture champ par champ (`jdEcrireUser`) efface un `_z` qui n'a plus lieu d'être. Dans le test, un catalogue de 1,7 Mo tient
    dans un document de 440 Ko. Une version d'avant (un onglet pas rechargé) ne lit pas `_z` : recharger tous les onglets.
  - **La copie de secours** : une écriture refusée laisse une copie (données et base des fusions) dans IndexedDB `minotor-secours`
    (`sauGarder`) ; la page qui se cache ou se ferme pendant qu'une écriture attend, est en route (`sauDebut`, `SAU.vol`) ou a échoué
    en laisse une dans localStorage (`jd-secours:<uid>|<onglet>`, compressée, `sauGarderVite` : IndexedDB n'a pas le temps de finir
    quand la page se ferme). Au chargement (`enterApp` → `sauRestaurer`), chaque copie est fusionnée à trois voies avec ce que le
    serveur a et repart ; une fenêtre le dit (« Tes changements sont revenus ») ; une copie que le serveur a déjà s'efface sans bruit,
    les autres après la première écriture réussie.
  - **Le bandeau** `#sau-b` (en bas de l'écran) tant qu'une écriture échoue : la raison, le message exact de Firestore dans sa bulle,
    « Réessayer » et **× pour le masquer** (demande de l'utilisateur, 27 octobre 2026 : « j'ai compris ce message, il faut que je
    puisse l'enlever » ; `sauMasquer`, `SAU.fermeKo` = l'échec masqué, `sauCleEchec` : il reste masqué pour cet échec, revient pour
    un nouvel échec après une écriture réussie ou pour une autre raison ; au téléphone, dans le coin, 40 px) ; à 85 % de la limite,
    « Ton espace est presque plein » (× le range pour la visite).
  - **« Récupérer depuis une copie »** (Mon profil → Mes données, sous « Télécharger ») : un fichier de copie dont Minotor n'ajoute que
    ce qui manque (comptes, séances, trades, lignes, équations, bilans ; une séance reprend sa place dans l'ordre des dates), sans rien
    retirer ni remplacer (`sauUnion`), après une fenêtre qui dit ce qu'elle apporte.
  - L'admin lit la taille stockée (`sauLireStocke`, `sauTailleDe` : Usage → santé des données) ; la vue lecture seule d'un membre
    n'écrit plus rien (ni la saisie en attente — `JD_SYNC.differe`, rendue à la sortie —, ni l'écoute, ni les notifications) ;
    « quota » repart chaque minute comme hors ligne.
  Tests : `sauvegarde.mjs` (1440 900, 390 844, `JD_CLAIR=1` ; un Firestore simulé qui refuse au-delà de 1 Mio et refuse `undefined`)
  et `regles/sauvegarde.mjs` (le vrai SDK 10.12.0 dans l'émulateur de Google v1.22.0, `JD_FIREBASE=… node regles/sauvegarde.mjs 8099`,
  `DIAG=1` trace chaque essai de transaction et chaque requête) — avec l'ancien code, le scénario f y perd la séance et les 25 trades
  saisis pendant le trajet.
