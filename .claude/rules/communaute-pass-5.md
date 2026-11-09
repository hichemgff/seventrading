---
paths:
  - "outils/communaute/{pass,pass-donnees,pass-codex,pass-codex-2,pass-mythes,pass-album,pass-oracle,pass-quetes,pass-plus}.*"
  - "outils/tests/minotorpass.mjs"
  - "outils/tests/pass.mjs"
---
# Le Minotor Pass (partie 5) : le nom, le tableau des tâches, le Codex, l'Oracle, les quêtes, le boss (7 novembre 2026)

Suite des notes `communaute-pass` à `communaute-pass-4` (le Pass d'avant : la piste, les coffres, le trésor, le marché, les
travaux, les insignes du Classement, la fin de saison — **tout reste**, rien n'est retiré).

## Les demandes de l'utilisateur (7 novembre 2026)

- « dans communauté justement on va renommer Le pass différemment trouve un nom plus évocateur et il faut intégrer beaucoup plus
  de choses ça tourne en rond à un moment donné … la page wikipedia de la mythologie grecque … appuie toi sur la partie learning …
  la culture trading (même, personnalité connues, évènements connues, ect.. tout ce qui touche de prêt ou de loin au trading) faut
  faire beaucoup mieux que ça ».
- Puis, par le chef de projet : **le nom est « Minotor Pass »** (pas « L'Odyssée », proposé d'abord) ; **garder** la gamification du
  profil (avatar, bannière, typographie, ambiance — retirée le 8 novembre 2026 —…), les coffres, les clés, le Trésor, le marché (« top ») ; **des points inspirés
  de l'« Aura Farm » de Lucid** (sa capture), adaptés à Minotor : un tableau de tâches en colonnes — du jour, de la semaine, du mois,
  de la saison —, cochées toutes seules, leur alpha à droite, leur progression, une récompense quand une colonne est entière ;
  **ce qui donne des points** : les payouts, **le P&L** (cela change la règle d'avant : le trading compte), la discipline, Learning et
  l'Oracle, la vie de la Communauté — mais **jamais un montant affiché** (CLAUDE.md), **jamais la démo**, des garde-fous contre la
  triche facile ; l'alpha garde son nom (ni « Aura » ni « Lupees », aucun nom de Lucid à l'écran) ; **tout est à faire** : le Codex
  (des centaines de cartes), l'Oracle de Delphes, « Ce jour dans l'histoire des marchés », des quêtes racontées comme des mythes et un
  boss par semaine lié aux annonces, des défis plus variés, des titres et des insignes au nom des mythes et des légendes. Le design
  reste celui du Pass (le design « tout trading » reste retiré).

## Le nom : « Minotor Pass »

- La rubrique de la Communauté (`fil.js` : `tab('pass','Minotor Pass',…,'Pass')` — **le nom court au téléphone reste « Pass »**),
  la capsule de la barre en plein écran (`#cmx-b-pass` : « Minotor Pass · niveau 11 · … »), les onglets (`aria-label` « Minotor
  Pass »), le pupitre (« Ton Minotor Pass »), les notifications (« … t'attendent dans le Minotor Pass »), le Grand Livre
  (« Bienvenue dans le Minotor Pass »), « Ouvrir mon Minotor Pass » (Classement), « ton avatar du Minotor Pass » (Modifier le
  profil), la palette ⌘K (« Minotor Pass » et, en cherchant, ses tâches, quêtes, Oracle, Codex — dans `index.html`, hors bloc
  injecté), l'aide (G puis P, `v3.js`), les pages de vente (`produits.py`, `pages.py`, régénérées). **Les identifiants ne changent
  pas** : `ps*`, `PSU`, `soc.onglet = 'pass'`, `users/{uid}.pass`, `public/{uid}.pass`, `notifAller('pass')`.
- **L'adresse** : `#communaute/minotor-pass` (et `/defis`, `/quetes`, `/oracle`, `/codex`, `/coffres`… ; `ADR_CM.pass`,
  `ADR_PS`) ; **l'ancienne `#communaute/pass/…` y mène toujours** et la nouvelle la remplace dans l'historique (`adrVers`,
  `ADR.remplacer`). Les titres : « Communauté, le Minotor Pass, les quêtes — Minotor Trading »…
- **Les saisons** gardent leurs noms ; la septième de la rotation, « L'Oracle de Delphes », devient **« La Pythie quantique »**
  (l'Oracle de Delphes est désormais celui de chaque jour). « L'Odyssée orbitale » (S3) reste : il n'y a plus de conflit.

## Les onglets : onze pages, rangées en cinq onglets depuis le soir du 7 novembre

Saison · Défis · **Quêtes** · **Oracle** · **Codex** · Coffres · Néo-Agora · Trésor · Ma carte · Succès · Grand Livre
(`PS_ONGLETS`, les pages). **Depuis la partie 6** (`communaute-pass-6`) : cinq onglets — Saison · Défis (Tâches · Quêtes · Oracle) ·
Collection (Codex · Trésor) · Boutique (Coffres · Néo-Agora) · Profil (Ma carte · Succès · Grand Livre) — et une seule pastille par
onglet, seulement quand un geste attend (plus de compteur des questions de l'Oracle ni des cartes pas encore vues).

## « Aujourd'hui dans le Minotor Pass » (en tête de la Saison, `psHubHTML` de `pass.js`)

Trois tuiles — l'Oracle de Delphes du jour (`porTuileHTML`), « Ce jour dans l'histoire des marchés » (`pcdCeJourHTML`), le boss de
la semaine (`pqtTuileHTML`) — puis **le chapitre de la saison** (`pqtChapitreHTML` : « Le fil de la saison · chapitre 2 sur 7 »,
le suivant et son niveau). Une colonne au téléphone (860 px et moins).

## Le tableau des tâches (l'onglet Défis ; `pass-donnees.js` : « LES DÉFIS : LE TABLEAU DES TÂCHES » ; `pass.js` : `psDefisHTML`,
`psTacheHTML`, `psMoissonHTML`)

- **Les défis d'avant y sont fondus** (`psDefisDe` garde sa forme : `jour`, `sem`, `mois`, plus `moisL` et `sai`) ; quatre colonnes
  (`.ptk-g` ; deux sous 1 180 px, une au téléphone) :
  - **Aujourd'hui** (six, les mêmes pour tous, `psDefisJour`) : une de trading (`PS_DEF_TR`), une de discipline (`PS_DEF_HAB`),
    **« Consulte l'Oracle de Delphes »** (toujours), une d'apprentissage (`PS_DEF_APP` : une leçon, dix cartes mémoire, un quiz,
    « Ce jour dans l'histoire », une carte du Codex), deux de la Communauté (`PS_DEF_SOC` : publier, commenter, liker, noter,
    voter, suivre, taguer, **annoter une revue**, **écrire dans la salle des traders**, **entrer dans une salle de marché** — celle-ci
    seulement un jour d'annonce forte, `si:'annonce'`, `psJourAnnonce` sur `macroDe`). « Remise à zéro à minuit, heure de Paris ».
  - **Cette semaine** (cinq, `psDefisSem`) : une de trading (`PS_DEF_SEM_TR` : zéro règle enfreinte — trois bilans, aucune journée
    manquée, sinon « la tâche revient lundi » ; un gain moyen au moins double de la perte moyenne sur dix trades ; **la règle
    d'arrêt tenue quatre jours tradés** (`w-arr4`, source `arr` : `dfJour` de defis.js, la semaine en cours, comptes réels — à la place
    des « dix allers-retours », 7 novembre 2026, choix de l'utilisateur : la tâche poussait à trop trader) ; une semaine positive après trois séances), une de discipline, une d'apprentissage, deux de la Communauté (dont
    deux revues annotées, un défi entre amis relevé). Remise le lundi.
  - **Ce mois** : le défi du mois (`PS_DEF_MOIS`, son anneau et ses participants restent dans leur section) et quatre autres
    (`PS_DEF_MOIS_L` : trader dix jours différents, **demander et recevoir un payout**, **valider une phase d'évaluation** ; puis huit
    leçons ou vingt jours d'Oracle, un mois sur deux).
  - **Cette saison** (`PS_DEF_SAI`, sept) : passer une évaluation et activer un financé, le premier payout de la saison, passer un
    compte en Live, vingt leçons, soixante cartes du Codex, six boss, une quête terminée.
- **Chaque tâche se coche toute seule** (`psTachesAuto` : à l'arrivée, après chaque changement — `psChange` → `psTachesBientot`,
  450 ms —, à l'ouverture du Pass, toutes les 30 s quand il est à l'écran) : réclamée d'office par `psDefiReclamer` (le chemin
  d'avant : Grand Livre, compteurs `defJ`/`defS`/`defM`/`defA`, `sai.dj`…), **« Fait · ajouté à ton alpha »**, le titre barré, le
  rond vert ; un message (`psTachesDire`) seulement quand le Pass est à l'écran. Un « Réclamer » de secours reste si l'auto est
  coupée ; `window.JD_TACHES_AUTO = false` la coupe (les tests d'avant : `pass.mjs`, `passmarche.mjs`, `passcles.mjs`,
  `passadmin.mjs`). `psAReclamer` ne compte plus ces tâches (elles n'attendent pas), seulement les premiers pas et les travaux.
- **L'alpha à droite** (« +40 α », sa bulle dit les deltas) : chaque tâche a sa récompense (`x.r`, sinon `PS_DEF_R[colonne]`,
  `psDefR`) ; **leur alpha va dans la source `tk`** (« Tâches et quêtes », `psBonus(P,g,jour,'tk')` ; cachée de « D'où vient ton
  alpha » comme `b`). **La moisson** d'une colonne (toutes ses tâches faites, `PS_DEF_R.jourTout`… : un coffre, de l'alpha et une
  carte du Codex d'une rareté donnée, `cx`) remplace « les trois du jour ».
- **Le trading lu dans les données** (`psLireTrading` dans `psDonnees`, **comptes réels seulement** : `psReel` écarte la démo) : par
  jour de Paris, les trades des relevés (`tv.trades`, une fois chacun ; `dsvParis`), sinon les séances saisies (hors swing) —
  `D.jours[jour]` reçoit des drapeaux (`trd`, `tn`, `mic` (un micro : `PS_MICRO`), `wl`, `avg`, `half` (la moitié du plus haut du
  P&L cumulé gardée), `pos`) et `D.tk[jour] = {n, w, l, sw, sl, net, pk, fin, j}` sert aux mesures de la semaine (`PS_DEF_M`).
  **Ces nombres ne quittent jamais l'appareil et ne s'affichent jamais** : seulement « fait », « pas encore », « 2 / 10 ». Aussi lus :
  les leçons lues (`lec`, `data.apprendre.lecons[id].lu`), les payouts reçus (`po`, la comptabilité, pas ceux qui attendent, pas un
  compte démo), les comptes financés ouverts (`fa`), les comptes passés en Live (`lv`, `liveAt` sinon `createdAt`).
- **Les nouvelles sources** (`PS_SRC`) : `lec` (leçon lue, 20, 40 par jour), `orc` (bonne réponse à l'Oracle, 15, 45), `rvA` (revue
  annotée, 10, 30), `sal` (salle de marché, 10, 20), `sdt` (salle des traders, 5, 10), `dfa` (défi entre amis relevé, 20), `tk` ;
  et sans alpha propre (`PS_SRC_LIBRES`, comptées par `psCompter`) : `mem`, `qz`, `ord`, `his`, `cxg`, `boss`, `qf`. Les crochets (fin
  de `pass-donnees.js`) : `cmvAnnoter`, `slEntrer`, `sdtEnvoyer`, `dfRepondre`, `dicoMcAction`, `dicoQzAction`, `lrnQzAction`.
- **Les garde-fous** : les plafonds par jour (`PS_SRC.max`) ; un like ne compte que sur la publication d'un autre (d'avant) ; **une
  publication du compositeur sans contenu** (moins de 15 caractères et rien de joint, `sfPublier` enveloppée → `PS.pubVide`) **ne
  compte pas** ; une revue, un message, une salle comptent une fois par clé et par jour.
- **La fin de saison** (`psFinale`) remet aussi les tâches de la saison et du mois, à leur propre récompense.

## Le Codex (`pass-codex.js`, `pass-codex-2.js` : les données ; `pass-album.js` : l'album, préfixe `pcd`, état `PCD_U`)

- **451 cartes, 13 familles** (`PCD_FAM`) : Divinités primordiales 14, Titans 21, Olympiens 13, Autres divinités 30, Héros et
  mortels 50, Créatures 37, Lieux 32, Objets légendaires 29 (la mythologie : 226, d'après la Théogonie d'Hésiode, Homère, la page
  Wikipédia donnée), Légendes du trading 53, Grands événements des marchés 108, Mèmes et expressions 30, Films et séries 14,
  Livres 20. Une entrée : `[id, rareté 1-6, nom, sous-titre, symbole, texte, leçon, liens, date]` — rareté = celles du Pass
  (Mortel → Primordial, `PCD_RK`) ; **le symbole** : un nom de `JD_SF` ou un caractère (Ψ, ▲…), **jamais une photo** (les
  légendes aussi) ; **les liens** `l:` (une leçon de `LRN_LECONS`), `t:` (un terme de `DICO_TERMES`) — tous vérifiés ; **la date**
  `AAAA-MM-JJ` (un événement), `nAAAA-MM-JJ` (une naissance), `AAAA` (l'année seule). **Seulement des faits sûrs** ; « selon… »,
  « dit-on », « attribuée, sans source sûre » quand le récit varie ; jamais un conseil d'achat ou de vente ; des montants seulement
  historiques (le Black Monday, LTCM…), jamais ceux d'un trader de Minotor.
- **Gagner une carte** (`pcdDonner(P, id | {r, dates}, lib, o)` ; aussi par `psDonner` : `R.c` une carte, `R.cx` une rareté) :
  `users/{uid}.pass.cx = {carte: instant}`, `cxNv` (les nouvelles, « Nouvelle » jusqu'à ce que sa fiche soit ouverte), `P.j[jour].cxg` ;
  **une carte déjà à toi se change en deltas** (`PCD_DB` : 10, 25, 60, 150, 400, 1 000) ; tirée d'une rareté, d'abord parmi celles
  qu'on n'a pas (trois fois sur quatre), **jamais une carte datée** (elles viennent de « Ce jour », du coffre du Minotaure, des
  quêtes). Elles viennent des moissons du tableau, **de chaque coffre ouvert** (`PCD_COF` : Hermès Mortelle ou Héroïque… Minotaure
  Olympienne à Primordiale ; `psCoffreOuvrir` enveloppée, la fenêtre d'ouverture le dit : `.ps-ouv-cx`), de l'Oracle, des quêtes,
  du boss, de « Ce jour ». **Elles ne se vendent ni ne s'achètent** (ni Néo-Agora, ni marché des traders) : elles disent ce que tu
  as appris et tenu.
- **Les jalons** (`pcdJalons`) : des insignes à 50, 150, 300 cartes, toutes ; chaque famille entière ; des titres (`t-c-150`
  « Archiviste du Codex », `t-c-all` « Gardien du Codex », `t-c-myt` « Mémoire de l'Olympe », `t-c-tra` « Historien des krachs »,
  `t-c-cul` « Culture de desk »).
- **L'onglet** (`pcdCodexHTML`) : « Le Codex » (N sur 451, la barre), « Ce jour dans l'histoire des marchés », puis **l'album** — le
  domaine (Tout · Mythologie · Trading · Culture), la famille, la rareté, « Seulement les miennes » (`role=switch`) ; sans famille ni
  filtre, **les treize familles** comme les chapitres d'un album (`.pcd-fm`, leur barre « 3 / 21 ») ; une famille, ses cartes
  (soixante à la fois, « Afficher les N suivantes »). Une carte (`.pcd-c`, un bouton) : son médaillon gris au symbole blanc et le
  point de sa rareté, son nom, sa rareté et son année ; pas encore à toi : grisée, le cadenas.
- **La fiche** (`pcdFicheOuvrir`, `#pcd-f`, la fenêtre de verre du Pass `.ps-fs`, `role=dialog`, la page figée `html.pcd-on`) : la
  rareté et la famille, ‹ › (et ← →) d'une carte à l'autre de l'album filtré, la croix ; le médaillon, la date, le nom, le
  sous-titre ; **son mythe ou son histoire et « La leçon pour ton trading »** (seulement à toi ; sinon « Où la trouver ») ; **« Dans
  Learning »** et **« Au dictionnaire »** (`pcdLecon` → `lrnOuvrir`, `pcdTerme` → `dicoOuvrir`) ; « Dans ton Codex depuis le… ».
  Tab gardé, Échap la ferme et rend le focus à la carte ; Échap dans la Communauté en plein écran ne la quitte pas (`cmxCouvert`).
  Au téléphone, une feuille du bas.

## « Ce jour dans l'histoire des marchés » (`pcdCeJour`, `pcdCeJourLire`)

L'événement de la date (le jour et le mois, toutes années ; la rareté la plus haute d'abord), sinon le plus proche à trois jours
près (« Cette semaine dans l'histoire des marchés »), sinon le prochain (« Bientôt »). 111 jours de l'année ont leur carte (des
événements et des naissances). « Lire l'histoire » : la fiche s'ouvre, le jour est lu une fois (`P.hi[jour]`, la source `his`), et
**la carte entre dans le Codex** (sauf « Bientôt »).

## L'Oracle de Delphes (`pass-oracle.js`, préfixe `por`)

- **Trois questions par jour** (`porQuestionsIds`, gardées dans `P.or.j[jour].q` dès qu'elles sont tirées) : une des quiz des
  leçons (189 questions, `LRN_LECONS[].q`), une du dictionnaire (268 termes : « Que veut dire « X » ? », le terme caché dans les
  définitions proposées, `porMasquer` ; un jour sur deux « Quel terme est défini ainsi ? », `dicoMasque`), une du Codex (« En quelle
  année : … ? » pour un événement, « Quelle carte du Codex se présente ainsi : « … » ? » sinon ; parmi tes cartes dès huit, sinon
  tout le Codex). Les deux premières sont les mêmes pour toute la Communauté ; les réponses mélangées d'après le jour.
- **Une réponse par question** (`porRepondre`) : la bonne en vert plein, la tienne fausse en rouge plein (comme les quiz de
  Learning), l'explication et **« Relire la leçon › » / « Voir la fiche › » / « Voir la carte › »**. Une bonne réponse : 15 alpha
  (`orc`, 45 au plus) ; les trois répondues : **un jour d'Oracle** (`ord`), 30 deltas, et **une carte si les trois sont justes**.
- **La série** (`P.or.s = {n, der, max}` ; repart de zéro après un jour sans Oracle) et ses paliers (`POR_PAL`) : 3, 7, 14, 30, 60,
  100 jours — des deltas, une carte de plus en plus rare ; à 7, 30 et 100, **l'insigne et le titre** « Initié de Delphes »,
  « Pythie des marchés », « Voix de l'Oracle ». Les jours de plus de deux semaines s'effacent.

## Les quêtes, le boss de la semaine, le fil de la saison (`pass-mythes.js` : les données ; `pass-quetes.js`, préfixe `pqt`)

- **Neuf quêtes, 66 étapes** (`PQT_QUETES`) : Thésée et le Minotaure (7), La Toison d'or (7), Les Douze Travaux d'Héraclès (12 — les
  vrais travaux, distincts des « travaux de la saison »), Le Voyage d'Ulysse (10), La guerre de Troie (7), La Titanomachie (6), Persée
  et Méduse (6), Orphée et Eurydice (5), Prométhée (6). **Toutes avancent en même temps** ; une étape = un épisode du mythe raconté,
  une habitude à tenir (« 2 équations du risque posées », « 6 bonnes réponses à l'Oracle », « 1 boss de la semaine vaincu »…) et sa
  carte ; **elle se compte depuis qu'elle a commencé** (`P.qt[quête] = {e, b, ts, f}` : `b` = le compte de sa source à ce moment,
  `pqtVie` — toute l'histoire, comptes réels pour les données). Une étape : 60 alpha, 80 deltas, sa carte ; la quête finie : 400
  alpha, 500 deltas, **un titre** (`t-q-…`, `excl:'Q:…'`), **un insigne** (`o:thesee`…), une carte, la source `qf`. Tout se coche seul
  (`pqtAuto`, appelé par `psTachesAuto`).
- **Le boss de la semaine** (`pqtBossSemaine`, `PQT_BOSS`) : l'annonce la plus forte du lundi au vendredi (`macroDe`, sinon
  `ntfFortes`) — **« Le Cyclope du NFP »**, « Le Typhon de la Fed », « L'Hydre du CPI », « La Chimère du PPI » ; sans annonce forte,
  **« Le Sphinx de la semaine »**. **Le vaincre** : le jour de l'annonce, le bilan du soir fait et toutes ses règles tenues (une journée
  parfaite ; ce bilan peut encore se faire jusqu'à dimanche) ; le Sphinx : trois journées parfaites. Vaincu (`P.bo[lundi]`, vérifié
  pour cette semaine et la précédente) : 150 alpha, 250 deltas, la carte du monstre, la source `boss` ; insignes à 1, 5, 20 boss et
  titres « Tueur de Cyclopes », « Fléau des monstres ». **Jamais en tradant plus** : rien ne demande de prendre l'annonce.
- **Le fil de la saison** (`PQT_SAISONS`, `PQT_CH_NIV`) : chaque saison a son mythe et sept chapitres (huit saisons écrites : les
  quatre premières et les quatre noms de la rotation), un chapitre s'ouvre à chaque ligue (niveaux 1, 10, 25, 45, 65, 85) et au 100.
- **L'onglet « Quêtes »** (`pqtQuetesHTML`) : le boss (son médaillon, son récit, « Pour le vaincre », ses récompenses, où il en est),
  les quêtes (une carte par quête : ses étapes en ronds, l'étape en cours — son récit, sa tâche, sa barre, sa carte —, « Au bout »),
  le fil de la saison.

## Les insignes et les titres des mythes, ce que voient les autres

- **32 insignes** (`PQT_INS`, au format `o:…` ajouté à `PS_INS_RE` ; `psInsOk` ne reconnaît que ceux du catalogue, `psInsInfo` →
  `pqtInsInfo`) : les neuf quêtes, la série de l'Oracle (7, 30, 100), les boss (1, 5, 20), le Codex (50, 150, 300, tout, chaque
  famille). Ils vont dans « Tes insignes » (Succès), sur la carte de trader (`eq.in`), dans les lignes du Classement, la cloche
  (`ntfContenu` : « Insigne · Initié de Delphes : 7 jours d'Oracle d'affilée »).
- **19 titres** (`PS_OBJ`, `excl` = `Q:`, `O:`, `B:`, `C:` : jamais dans un coffre, à la Néo-Agora ni au marché ; `psObjSource`
  enveloppée dit où les trouver) : Vainqueur du Minotaure, Porteur de la Toison d'or, Tueur de l'Hydre, Rentré à Ithaque, Bâtisseur
  du cheval de bois, Vainqueur des Titans, Tueur de Gorgone, Qui ne se retourne pas, Porteur du feu, Initié de Delphes, Pythie des
  marchés, Voix de l'Oracle, Tueur de Cyclopes, Fléau des monstres, Archiviste du Codex, Gardien du Codex, Mémoire de l'Olympe,
  Historien des krachs, Culture de desk. Distincts des ligues de discipline (Hoplite → Thésée) et des titres d'avant.
- **`public/{uid}.pass.od`** = `{cx, os, ob, q}` (cartes, série de l'Oracle, boss vaincus, quêtes finies : des nombres, jamais un
  montant ; `psPublic` et `psLirePublic` enveloppés, bornés). **« Mes quatre chiffres »** peut montrer « Cartes du Codex » et
  « Série de l'Oracle » (`PS_CHIFFRES.cx`, `.or` ; dix bascules avec la synchro, neuf sans). Aucune règle Firestore nouvelle.

## Le style (`pass-plus.css`, après `pass.css`)

Le langage du Pass : le verre, les tuiles grises au symbole blanc, la rareté dans son seul point, des capsules grises ; l'or reste à
« Tout réclamer ». Le vert plein dit ce qui est fait (le rond d'une tâche, une étape franchie) ou une réponse juste, le rouge plein
une réponse fausse. Le mode clair : les jumelles de `clair.py` suffisent. Au téléphone (640 px et moins) : une colonne partout, une
tâche tient sur sa ligne (le rond, le titre, l'alpha, la flèche de 40 px), la fiche en feuille du bas, des cibles de 40 à 48 px.

## Le poids

`index.html` : +308 Ko (16 237 302 → 16 545 187 octets), dont près de 196 Ko pour les textes du Codex et des mythes (`pass-codex.js`, `pass-codex-2.js`, `pass-mythes.js`).

## Tests

`minotorpass.mjs` (1440 900, 390 844, 360 740, `JD_CLAIR=1`) — voir `tests-3`. `pass.mjs` coupe l'auto (`JD_TACHES_AUTO = false`) et
compte six tâches du jour, cinq de la semaine, onze onglets, neuf (dix) bascules ; `adresses.mjs` : `#communaute/minotor-pass/…`,
les nouveaux onglets, l'ancienne adresse.

## Les deltas s'appellent les Mint’or (7 novembre 2026 : « Change le nom des deltas et appelle ça des Mint'or »)

La monnaie du Minotor Pass se dit **Mint’or** à l'écran (invariable : « 1 620 Mint’or », « des Mint’or », `psPl(n,'Mint’or','Mint’or')`),
partout : la plaque, l'en-tête, les tâches, les coffres, la Néo-Agora (« Entre 600 Mint’or et 4 500 Mint’or » : le nombre puis le nom, plus
de « Δ » écrit devant un prix), le Trésor, les clés secrètes (`PSK_GENRES`), l'Oracle, le Codex, les quêtes, la cloche. **Les identifiants ne
changent pas** (`dr`, `P.dr`, `psDr`, `psDeltaVisuel`, `ps3Delta`, la clé `'delta'` des portraits 3D) et **la pièce Δ reste dessinée comme
avant** (un intitulé ne change jamais le design) — redessinée le 8 novembre 2026 à la demande de l'utilisateur (« retravaille le logo des Mint'or ») : une pièce d'or frappée, le « M » aux cornes, note `communaute-pass-cosmetiques` (vague 4) ; refaite le 9 novembre 2026 (« j'aime pas du tout, fais-moi quelque chose d'exceptionnel ») : **la pièce du Labyrinthe** (la tête du Minotaure, le labyrinthe de Cnossos au revers), note `communaute-pass-cosmetiques-2`. Le « delta » du trading (l'order flow, au dictionnaire) n'a rien à voir et garde son nom.
Dans les autres notes, « les deltas » désignent désormais les Mint’or.

## Validé par l'utilisateur (7 novembre 2026 : « Oui fait tout et deploie »)

- « Dix allers-retours » remplacé par « Tiens ta règle d'arrêt quatre jours tradés » ; le boss vaincu par une séance réelle et calme
  le jour de l'annonce ; les règles des cartes (75 % de chances d'une nouvelle, un doublon en deltas, jamais au marché) ; les
  plafonds de points par jour : gardés tels quels.
- **Le quiz à la fin d'une leçon** de Learning (`lrnRepondre`, fini) compte maintenant comme un quiz de Learning (`qz`), une fois par
  leçon et par jour (`qzl:<leçon>`).

## À valider avec l'utilisateur (avant le 7 novembre)

- Le nom court « Pass » au téléphone ; « La Pythie quantique » pour la septième saison.
- Les tâches de trading (un micro, la perte moyenne sous le gain moyen, plus de gagnants que de perdants, la moitié du plus haut
  gardée ; zéro règle enfreinte, un gain moyen double, la règle d'arrêt tenue quatre jours,
  une semaine positive ; dix jours tradés, un payout reçu, une phase validée ; l'évaluation et le financé, le premier payout, le Live)
  et leur alpha ; la moisson ; les nouvelles sources et leurs plafonds ; le garde-fou de 15 caractères.
- Le Codex : 451 cartes et leurs textes (relire ce qui touche des personnes réelles) ; les cartes datées seulement le jour venu ou au
  coffre du Minotaure ; une carte en double changée en deltas ; une carte par coffre ; des cartes jamais échangeables.
- L'Oracle : trois questions, la série et ses paliers ; le vert et le rouge pleins pour juste et faux.
- Les quêtes toutes ouvertes en même temps ; le boss tranché par une journée parfaite (le bilan jusqu'à dimanche) ; le Sphinx.
- Les 32 insignes et les 19 titres, leurs noms.

## La direction artistique (7 novembre 2026)

Les œuvres des cartes, des boss et des saisons (l’or sur le noir, `pass-art/`), les cadres de rareté (la grecque gravée), la police
gravée (Cinzel) et les coffres 3D aux vraies matières : note `communaute-pass-art` (`psArtHTML`, `psArtVitrineHTML`).
