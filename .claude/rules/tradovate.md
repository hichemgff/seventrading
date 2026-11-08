---
paths:
  - "outils/tradovate/**"
  - "extension/**"
  - "outils/trading/{horloge,voix}.*"
  - "outils/communaute/direct.*"
  - "outils/tests/tvxparse.mjs"
  - "outils/tests/tvxsw.mjs"
  - "outils/tests/tvsync.mjs"
  - "outils/tests/tvxe2e.mjs"
  - "outils/tests/seancev.mjs"
  - "outils/tests/tvnouveau.mjs"
  - "outils/tests/tvpayout.mjs"
  - "outils/tests/mthorloge.mjs"
  - "outils/tests/mtvoix.mjs"
  - "outils/tests/cmdirect.mjs"
---
# La synchro Tradovate et ce qu'elle nourrit (partie 1 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

## La synchro Tradovate (`outils/tradovate/` + `extension/tradovate-minotor/`, demande de l'utilisateur, 17 octobre 2026)

« Est-il possible de synchroniser directement via Tradovate les comptes ? » — puis « on le fait ». Les trades arrivent
**en direct** dans Minotor pendant la séance, par une **extension de navigateur** qui lit, **en lecture seule**, le flux
que l'onglet `trader.tradovate.com` du trader reçoit déjà. On ne passe pas par l'API de Tradovate (fermée aux comptes de
prop firms : il faut être partenaire NinjaTrader) : on observe ce que la page reçoit. C'est la voie étudiée avant de coder
(workflow de recherche, étude dans le bloc-notes de la session). **Avant un lancement public** (voir « À faire » plus bas) :
un essai sur un vrai compte de prop firm et une demande écrite à NinjaTrader. Le code côté Minotor, lui, ne fait rien tant
qu'aucune extension n'est présente ET qu'aucun compte n'est relié : il est sans risque en production. **Depuis le 31 octobre
2026, il n'existe que pour le compte de Hichem** (voir juste dessous).

### Réservée au compte de Hichem (`tvxAutorise`, 31 octobre 2026)

Demande de l'utilisateur (31 octobre 2026) : « enlève la synchro tradovate également ça c'est que pour hichemgff@gmail.com ».
**La synchro et tout ce qu'elle nourrit n'existent que pour le membre connecté `hichemgff@gmail.com`** — et, depuis le 8 novembre 2026,
pour l'autre admin (`adtAdmin` d'`outils/admin/tout.js`, note `admin`). Pour tout autre
membre — l'extension installée ou non, un compte relié autrefois ou non —
rien ne tourne, rien ne se montre, rien ne dit qu'il y a une synchro.
- **Le prédicat** (`sync.js`, sur `window`) : `tvxAutorise()` = l'adresse du membre connecté (`currentUser.email` : le `let`
  d'`index.html`, jamais `window.currentUser`, qui n'y suffit pas), sans espaces ni majuscules, dans `TVX_EMAILS`
  (`['hichemgff@gmail.com']`) ; `horsSynchro()` = un membre connecté qui n'est pas Hichem. Avant la connexion, la page écoute
  l'extension sans rien dire ni montrer (`hello` et `comptes` gardés : elle ne les redonne pas, voir plus bas) ; à la connexion
  d'un autre membre, `tvxDemarrer` appelle **`tvxArreter`** (plus d'écoute ; `TVX.ext`, `data-tvx-ext`, les comptes vus et les
  positions oubliés ; la bulle retirée), et un message de l'extension qui arrive quand même l'arrête aussi (`surMessage`) :
  **l'extension ne reçoit jamais « ready »** (`envoyerReady`, `versExt`), ni `whois`, ni accusé. Chaque geste (`appliquerLot`,
  `appliquerHisto`, `recevoirSoldes`, `recevoirPositions`, `tvxPositions`, `proposerLiaison`, `tvxLier`, `tvxDelier`,
  `tvxIgnorer`, `tvxActiver`) s'arrête sur lui, et Mon profil n'a pas le panneau (`tvSyncProfilHTML` rend '').
- **Les notifications de la synchro** (`tvx-compte`, `tvx-payout`, `debrief` « Ta séance est prête ») : jamais créées pour un
  autre membre, et celles qu'un passage d'avant a laissées dans la cloche en partent (`notifEtat` enveloppé dans `sync.js`,
  `TVX_NOTIFS`, `tvxNotifPropre` : ni liste, ni pastille, ni bulle ; `barre.js` n'est pas touché).
- **Ce qui en découle, éteint pour les autres** : le nouveau compte (`tvnVoir` de `nouveau.js`), le payout détecté (`tvpVoir`
  de `payout.js` : ni lecture des soldes, ni bandeau, ni fenêtre), l'horloge de la position (`mthVoir` d'`horloge.js` : ni
  îlot, ni minuterie), la voix au moment du trade (`mtvGroupesPos` de `voix.js` : elle ne suit aucune position ; le compte en
  séance ou « Sur quel compte ? » restent), la fin de séance du débrief (`dbfVeiller`, `dbfFin`), le direct de la Communauté
  (`cmlPermis` de `direct.js` : ni publier, ni lire, ni anneau, ni visionneuse, ni réglage dans Modifier le profil) et **les
  séances vérifiées** (`tvvVoir` de `verifiee.js` : `tvvTrade`, `tvvJours`, `tvvSceau`, `tvvPastille` ; rien de vérifié n'est
  publié — ni `sv`, ni 12e champ, ni `g.v` / `s.v` — ; `cmVerifiee` de `publier.js` pour la pastille du Fil, du mur,
  d'« À la une » et d'Explorer et son filtre « Vérifiées » ; le profil, `fil.js` ; Comparer et le Classement, `ccVerif` de
  `comparer.js`). **Le Classement se referme sans elles** : trois chiffres (`.cc-som-l.n3`), quatre colonnes
  (`.cc-cl-tab.c4`, gabarit posé dans `@container cclb`, et au téléphone dans `cccl`), cinq records, le dernier sur deux
  colonnes (`.cc-rec-g.n5`), ni légende du sceau, ni « séances vérifiées » dans « Ta place » ni dans le texte de l'alpha ;
  **le Pass** (`psSynchro`, `PS_SYNCHRO` de `pass-donnees.js`) : ni la séance vérifiée des sources de l'alpha, ni le premier
  pas « Relie un compte à Tradovate », ni le succès « L'œil d'Argus », la carte de trader en trois chiffres (`.ps-tc-k.k3`) ;
  les bulles de la Discipline (« Se cochent seules ») et de la story disent « ton relevé » sans la synchro, et la leçon du
  Learning sur le débrief ne la nomme plus (pour tout le monde).
- **Restent pour tous** (ils lisent les carnets : un relevé CSV suffit) : la Discipline qui se coche toute seule, le débrief
  d'une séance, la story, le compte qui se met à jour tout seul (`veille.js`), ton plan face au réel, la voix au moment du
  trade (sans la position).
- **Pour Hichem, rien ne change.** Tests : chaque test de la synchro prend Hichem pour membre (son profil gardé public —
  `socPublier` passe son compte en privé tout seul — et `migrations.tptLive` posé) et refait le tour avec `t@e.fr` et avec
  l'autre admin (voir « Tests », partie 2). Piège : un admin connecté avec un Firestore simulé (`sfmock.mjs`) fait charger le
  comparateur 6 s plus tard (`cpf-admin.js`) → `jd-cpf-charge` → `swcSyncCharge`, qui efface une séance swing sans sa
  position (`seancev.mjs` lui donne la sienne).

### L'extension (`extension/tradovate-minotor/`, hors Vercel)

**Jamais servie par Vercel** (`extension` dans `.vercelignore`), suivie par git. Manifest V3, pour Chrome, Edge, Brave et
Arc (puis Firefox 128+ ; Safari demande un accord écrit de Tradovate, règle 5.2.2 d'Apple). Licence MIT. **Version 0.5.0**
(18 octobre 2026) : **le solde et les positions**, pour deux idées choisies par l'utilisateur — le payout détecté tout seul et
l'horloge de ta position (voir plus bas). Le crochet publie en plus, pour chaque compte, **le solde du compte et son heure**
(`cashBalance.amount` et `timestamp` → `amt`, `ts` de `soldes`) et **ses positions ouvertes** (`positions(store, env)` de
`parse.js` : la position de Tradovate — `netPos`, `netPrice` — et l'heure où elle s'est ouverte, lue sur les exécutions du jour
depuis `prevPos` : le dernier passage de zéro à une position, ou d'un sens à l'autre ; une position d'un jour d'avant sans
exécution qui l'ouvre aujourd'hui : `t0 = null`) ; le worker les garde (`rp` avec `amt`/`ts`, `pos`) et ne les livre que pour
les comptes reliés (`soldesLies`, `positionsLiees`, dans `pull` et `ready`) ; un solde qui bouge ou une position qui change sur
un compte relié réveille Minotor (`maj`), et une position ouverte se redit à chaque publication complète (une par minute : Minotor
la sait fraîche) ; le relais passe `soldes` et `positions` à la page, seulement quand ils changent (une position ouverte, à chaque
tirage). Toujours en lecture seule : rien d'envoyé, jamais le jeton. La 0.4.1 (même jour) : **l'étape guidée pour l'historique**, après l'échec de la « voie 2 ». La voie 2 (l'extension demandait
elle-même `reports/requestreport` sur la socket de trading déjà authentifiée, sans lire le jeton) a été **essayée sur le vrai
compte de l'utilisateur et refusée (404)** : la socket de trading ne sert pas les relevés, qui vivent sur le serveur `rpt-*`
(jeton requis). La voie 3 (prendre le jeton) est **écartée** — c'est la promesse « jamais ton jeton », et le garde-fou de
sécurité de la session l'a bloquée. La 0.4.1 **retire la voie 2** (plus de `demandes`/`essais`/`requestreport` envoyé : le
crochet redevient purement passif) et met **l'étape guidée** dans Mon profil → Synchro Tradovate : sous chaque compte relié
sans historique importé (`!acc.tvx.histo`), les trois clics (`tvx-guide` : Rapports → Performance → ce compte → Download CSV) ;
une fois le relevé capté et importé, la ligne passe à « ✓ historique importé » (`rafraichirPanneau` appelé par `appliquerHisto`)
et l'étape guidée disparaît. La capture passive (le crochet lit la *réponse* du relevé que le trader ouvre) reste la seule voie
de l'historique ; le direct arrive tout seul. Le côté Minotor écoute l'extension dès le chargement, avant la connexion (bug du
même jour : les comptes reçus avant `enterApp` étaient perdus). Test `tvsync` : l'étape guidée à la liaison, « ✓ historique
importé » après l'import. La 0.3.1 (18 octobre 2026 ; la 0.3.0 du 17) : **la reprise de tout l'historique d'un compte à sa liaison** — par **« Download CSV »** du relevé Performance (la vue « Go » arrive en HTML et n'est pas lue), le compte du relevé reconnu par son nom, son identifiant ou son surnom (`memeCompte`) (demande de l'utilisateur : « quand je lie un
compte qui a déjà une semaine, deux semaines d'historique, récupère tous les trades et intègre-les sur la carte »). Le flux en
direct ne porte que la journée en cours (Tradovate archive le reste en fin de séance) ; tout l'historique vit derrière le relevé
**« Performance »** que l'appli va chercher par HTTP. **Capture passive** (choix de l'utilisateur parmi trois — capture passive,
requête active avec le jeton, CSV manuel) : quand le trader **ouvre son relevé Performance dans Tradovate**, le crochet en lit la
*réponse* (en lecture seule) et Minotor l'importe par son chemin CSV habituel — jamais le jeton, jamais une requête de notre fait
(la requête active aurait brisé la promesse « jamais ton jeton », c'est ce que fait Loryn). La **0.2.0** (même jour) avait déjà
corrigé la 0.1, qui ne livrait que les trades déjà là à la liaison — Chrome endort le service worker après 30 s sans activité et
il perdait son magasin d'entités, l'onglet Minotor n'était jamais prévenu d'un trade neuf, et un accusé pouvait emporter un trade
arrivé entre-temps ; le test de la vraie extension (`tvxe2e.mjs`) le montre sur la 0.1.
- **`parse.js`** — le cœur, **pur** : des trames Tradovate (`'a'`+JSON, `{e:"props",d:{entityType,eventType,entity}}`,
  l'instantané de `user/syncrequest` reconnu à `d.users`) aux trades aller-retour. Un `Store` idempotent par type et id
  (jamais d'effacement sur `Deleted`/`Invalidate` : l'archivage de fin de séance ne retire pas un trade déjà envoyé),
  `rows(store,env)` = une ligne par `fillPair` reliée à ses deux fills, au contrat et au produit (valeur du point ;
  secours par racine `VPP`), le compte par l'ordre (`order.accountId` ; un fill n'a pas d'`accountId`). N'émet une ligne
  que lorsqu'il a tout (jamais de P&L deviné). Chargé par le crochet (monde MAIN) et par le test Node (double export
  CommonJS + global, sans syntaxe de module) ; le service worker n'en a plus besoin.
- **`hook.js`** (monde MAIN, `document_start`, sur `trader.tradovate.com` et `web-trader.ninjatrader.com`) — enveloppe
  `window.WebSocket` par un `Proxy` qui rend **toujours** l'instance native, et écoute passivement (`addEventListener`,
  jamais `send`). Ne lit que les sockets `wss://(demo|live).tradovateapi.com/v1/websocket` (jamais `md*`, `replay`,
  `tryit`, `risk-monitor`). **Ne touche jamais** à ce que l'appli envoie (la trame `authorize` y porte le jeton en clair),
  ni à `sessionStorage['api_authenticator_state']`, ni aux en-têtes ; ne rejoue aucune requête (c'est ce que fait Loryn,
  l'extension concurrente — on ne le fait pas, pour pouvoir dire « jamais ton jeton »). Préfiltre de chaîne + `setTimeout(0)`
  pour ne pas ralentir l'appli. **Le magasin des entités vit ici, le temps de la page** (l'onglet ne dort jamais ; le
  worker, si) : il publie des trades déjà calculés (`rows`), les comptes, les soldes du jour (P&L réalisé, solde du compte et
  son heure) et les positions ouvertes (0.5) — jamais les trames —, les
  neufs 250 ms après une rafale, **et tout, une fois par minute** (déclenché par les battements « h » de la socket) : le
  worker reprend ce qu'il aurait manqué et sait que l'onglet écoute. **L'historique** : il enveloppe aussi `XMLHttpRequest`
  (superagent) et `fetch` pour lire, **en lecture seule, la *réponse*** d'un `.../v1/reports/requestreport` **quand le trader
  ouvre son relevé** — seulement le relevé **« Performance »** (le nom et le compte sont lus dans le *corps* de la requête, le
  format aller-retour que `tvLire` sait importer ; les autres relevés, pas même lus) —, jamais l'en-tête `Authorization`
  (le jeton), jamais `setRequestHeader`, et il n'émet aucune requête. Il publie `{dir:'hook', v:2, histo:{env, compte, csv}}`
  (un même relevé, par empreinte, une seule fois).
- **`bridge.js`** (monde isolé) — relaie du monde MAIN au service worker (la CSP de Tradovate interdit au monde MAIN
  d'appeler l'extérieur ; `connect-src` ne liste pas Minotor).
- **`sw.js`** — **sans état en mémoire** : tout ce qu'il sait est relu sur le disque à chaque réveil (`charger`).
  `chrome.storage.local` : `file` (`{env|compte: {id: trade}}`, tous les comptes vus, élagués au-delà de 10 jours),
  `envoye` (les accusés), `comptes`, `envoyer` (les comptes que Minotor veut), `uid`, `rp` (les soldes du jour : le P&L
  réalisé, le solde du compte `amt` et son heure `ts`), `pos` (`{env|compte: {at, liste}}`, ses positions ouvertes ; 0.5),
  `origine` (l'adresse https du dernier onglet Minotor qui a dit `ready` : le bouton « Ouvrir Minotor » du popup y mène),
  **`maj`** (change quand un trade d'un compte relié attend : c'est ce que l'onglet Minotor écoute), **`histo`**
  (`{env|nom du compte: {csv, at, emp}}`, le dernier relevé Performance capté, élagué à 10 jours) et **`histoAck`**
  (`{env|nom: emp}`, le relevé déjà importé) ; la santé du flux dans `chrome.storage.session` (survit au sommeil du worker).
  Un lot = les trades d'un compte relié pas encore accusés ; **l'accusé nomme ses trades** (`ids`) : un trade arrivé entre le
  tirage et l'accusé reste. L'historique n'est livré (dans `pull`/`ready`, en plus des lots) que pour un compte **relié**
  (le nom du relevé retrouvé dans `comptes` ↔ un cle de `envoyer`) et pas encore accusé ; un relevé identique (même empreinte)
  ne réveille pas Minotor. À l'installation, ouvre `welcome.html`.
- **`minotor.js`** (sur les domaines Minotor) — le pont avec la page ; il tire la file quand `maj` ou `comptes` changent
  sur le disque de l'extension, et à chaque `whois`. Transport **v1 : par l'onglet Minotor ouvert**
  (postMessage), **sans aucun secret, sans écriture extérieure dans Firestore** : c'est la page qui écrit (saveUserData).
  Les trades attendent dans l'extension tant qu'aucun onglet Minotor n'est ouvert dans le même navigateur. Une v2 (dépôt
  anonyme dans Firestore, pour le téléphone) est décrite dans l'étude.
- **`popup.*`** (l'état « En écoute » si l'onglet Tradovate a publié dans les 2 min 30, les comptes vus et reliés,
  « N trades attendent ton onglet Minotor »), **`welcome.html`**, **`icons/`** (taureau d'or), **`README.md`**, **`LICENSE`**.
- Protocole crochet → pont → worker : `{__tvx:1, dir:'hook', v:2, env, rows, comptes, soldes, positions, complet}` →
  `{k:'tv', …}` (une position : `{cid, cnom, env, sym, q, px, vpp, t0}` ; un solde : `{cid, td, pnl, amt, ts}`), et
  pour l'historique `{__tvx:1, dir:'hook', v:2, histo:{env, compte, csv}}` → `{k:'histo', env, compte, csv}`.
  Protocole page ↔ extension : page → `{source:'minotor-tvx-page', type:'whois'|'ready'|'ack'|'histoAck'}` (`ack` : `lotId`,
  `ids` ; `histoAck` : `cle`, `emp`) ; extension → `{source:'minotor-tvx-ext', type:'hello'|'comptes'|'lot'|'histo'|'soldes'|
  'positions'}` (`histo` : `env, compte, csv, emp, cle` ; `soldes` : `{cle: [soldes]}` ; `positions` : `{cle: {at, liste}}`,
  des comptes reliés seulement). Un lot : `{id, env, cid, cnom, at, rows:[{id, sym, q, pa, pv,
  vpp, tb, ts, td}], rp:[{td, pnl}]}` (des objets, jamais un tableau dans un tableau : Firestore).

### Le côté Minotor (`outils/tradovate/sync.js` + `sync.css`, préfixe `tvx`, état `TVX`)

Injecté par `python3 outils/comparateur/injecte.py` (styles avant `responsive.css`, code en dernier). `enterApp` appelle
`tvxDemarrer()` ; Mon profil → Préférences montre « Synchro Tradovate » (`tvSyncProfilHTML`, un appel optionnel ajouté
dans `profilRendre`) **seulement pour Hichem** (`tvxAutorise`, 31 octobre 2026 ; avant : si l'extension était là, si un
compte était relié, ou pour les admins). **Piège** (bug de la 0.1, masqué par le test d'alors) : `currentUser`,
`currentView`, `currentAccount` sont des `let` d'`index.html` — des noms globaux, **pas des propriétés de `window`** :
`window.currentUser` vaut `undefined` dans l'app, et la synchro ne s'activait jamais. Les lire par leur nom (`uid()`), et un
test pose `currentUser = {…}` (jamais `window.currentUser`). La vue ouverte se redessine par `jdSyncVue` (à la même hauteur,
jamais pendant une saisie) ; les lots se rangent un à la fois (`TVX.file`) ; un compte sans carnet n'accuse rien.
- **`tvDepuisExt(row, tz)`** — la conversion d'une ligne de l'extension au **format exact de `tvLire`** (le relevé CSV) :
  sens par l'ordre des horodatages, entrée/sortie, `brut = (vente−achat)×qty×valeur du point`, heures tronquées à la
  seconde et ramenées au fuseau du compte (`data.tvFuseau`, via `sgDecalage`), date = l'ouverture, marquée `o:'x'`.
  L'id reste `buyFillId-sellFillId` : **un trade reçu par l'extension et le même importé par CSV ont le même id, donc
  jamais de doublon** entre les deux sources.
- **`appliquerLot(lot)`** — trouve le compte Minotor relié (`acc.tvx = {env, id, nom}`) ; convertit ; dédoublonne
  par id **et** par signature (`date|t0|t1|sens|sym|qty|ent|sor`, pour un CSV repassé par Excel qui aurait perdu ses id) ;
  la garde **`depuis`** (facultative) ignore un trade d'avant un reset si elle est posée ; ajoute au carnet et **réutilise
  `tvAppliquer`** (le même chemin que le CSV : séances créées, P&L recalculé, barème des commissions du comparateur) ; accuse
  réception (`ack`) pour que l'extension vide sa file. **Contrôle de complétude** : compare la somme des bruts d'une journée au
  `realizedPnL` que Tradovate donne par compte et par `tradeDate` (`rp`) et dit « Écart de X $ : importe ton relevé ».
  Une bulle (`#tvx-banc`, au style du site) annonce « N trades arrivés · compte Tradovate → compte Minotor ».
- **`appliquerHisto(h)`** — l'historique capté (le relevé « Performance ») : trouve le compte Minotor par le **nom** du compte
  Tradovate (`compteParNom`, le relevé n'a pas d'id), passe le CSV par **le même `tvLire`** que l'import d'un relevé déposé
  (mêmes identifiants de paire d'exécutions → aucun doublon avec le direct ni un CSV), dédoublonne par id et signature, ajoute,
  `tvAppliquer`, bulle « N trades d'historique importés · compte », puis `histoAck` (`cle`, `emp`) pour que l'extension ne le
  réoffre plus. Pas (encore) relié → on n'accuse pas, le relevé attend. Marque `acc.tvx.histo` à la date de l'import.
- **La liaison** : `tvxLier(cle, nom)` (aussi `tvxLierCle` pour les tests) relie un compte Tradovate à un compte Minotor
  (un de chaque côté) ; **plus de plancher `depuis` à la liaison** (demande de l'utilisateur : on veut TOUT l'historique sur la
  carte ; `depuis` ne sert qu'à écarter l'avant d'un reset, s'il est posé un jour). `tvxDelier`, `tvxIgnorer`, `tvxActiver`
  (interrupteur « synchro sur cet appareil », `localStorage` `jd-tvx-on`). Un compte Tradovate inconnu vu dans le flux est
  proposé à la liaison (bulle + panneau Mon profil) ; le panneau rappelle d'**ouvrir une fois son relevé Performance** pour
  récupérer tout l'historique, et marque « historique importé » une fois fait.
- **Les soldes et les positions** (0.5) : `recevoirSoldes` passe les soldes de chaque compte relié à `tvpSoldes` (le payout
  détecté) ; `recevoirPositions` garde les positions (`TVX.positions`, avec l'heure de leur arrivée) et émet `jd-tvx-positions` ;
  `tvxPositions()` les rend — `{cle, nom (le compte Minotor), at, cid, cnom, env, sym, q, px, vpp, t0}` — tant que l'onglet
  Tradovate a parlé depuis moins de 2 min 30, et rien quand la synchro est en pause sur cet appareil.
- **Sécurité** : jamais d'écriture extérieure dans `users/{uid}` (la fusion à trois voies `jdFusion` s'arrête à la
  profondeur 3 et effacerait ces trades) ; c'est l'onglet qui écrit, par `saveUserData`. L'extension ne reçoit aucun
  secret (pas le jeton de rafraîchissement Firebase, contrairement à Loryn avec sa session Supabase).

### Les séances vérifiées (`outils/tradovate/verifiee.js` + `verifiee.css`, préfixe `tvv`)

Une des idées de la synchro choisies par l'utilisateur (18 octobre 2026) : « une séance arrivée par la synchro vient de
Tradovate, pas d'une saisie à la main ; elle aurait un badge, comme les payouts certifiés, ce qui rend le Classement et
Comparer bien plus crédibles ». Injecté avec `sync.js` (styles avant `responsive.css`, code en dernier).
- **La provenance d'un trade** (`t.o`, posée par `sync.js`) : `'x'` = le flux en direct (`tvDepuisExt`), `'h'` = l'historique
  capté (`appliquerHisto` : la réponse du relevé « Performance » que le trader ouvre, pas un fichier) ; un relevé déposé
  (CSV, un fichier qu'on peut retoucher), une saisie, un trade d'autrefois n'en ont pas. **Un trade déjà au carnet que la
  synchro redit à l'identique** (même id ou même signature, même brut) **prend sa provenance** (`tvxConfirmer`) — jamais un
  trade qui diffère, et rien n'est réécrit ni doublé ; un relevé capté dont tous les trades sont déjà là marque l'historique
  importé (`acc.tvx.histo`) et le dit (« N trades déjà là, vérifiés par Tradovate »). Un CSV importé ensuite n'ajoute que ce
  qui manque : les trades de la synchro gardent leur provenance.
- **Une séance vérifiée** (`tvvSeance(acc, pd, jour, X)` → `null` sans trade ce jour-là, sinon `{iso, n, N, v, pq}` ;
  `tvvCtx` prépare les trades par jour et les deux barèmes, celui d'aujourd'hui et `pd.tv.tx`) : **tous** ses trades viennent
  de Tradovate **et** son P&L est celui de ses trades (au centime, à l'un des deux barèmes ; des frais jamais négatifs) ;
  sinon `pq` = `releve` (un relevé déposé), `partiel`, `pl` (P&L retouché à la main — un import suivant, qui réécrit le P&L
  de chaque séance d'après ses trades, la rend vérifiée de nouveau), `frais`. Une séance swing ne l'est jamais. `tvvLot(L)` :
  des trades, tous de Tradovate ? `tvvJours(d)` : les jours vérifiés (le nombre de comptes). Mots : `tvvTip`, pastille
  `tvvPastille` (grise, le sceau blanc `checkmark_seal` de `tvvSceau` — celui de « Certifié » —, `role=img`, la bulle et
  `aria-label` disent d'où viennent les trades).
- **La fiche** : le sceau en tête des marques d'une séance du journal (`cpdResume`, `vrf`, sa bulle) ; **le débrief** :
  « Vérifiée » au bout de son en-tête, « écrit par Minotor d'après tes trades Tradovate », et le texte prêt le dit ; une
  séance en partie de Tradovate le dit en une ligne grise (`.dbf-vno`).
- **La Communauté** : une séance publiée porte `g.v = 1` et `s.v = 1` quand **ses trades** viennent tous de Tradovate
  (`cmGPayload`, `cmSeanceCompte` ; la publication montre les trades et leur net, pas le P&L de la séance) — l'enveloppe du
  texte les garde ; la pastille « Vérifiée » (`cmVerifieeHTML`, celle de « Certifié ») dans l'en-tête de son graphique (avant
  « Agrandir » ; sous la courbe d'un repartage, `.cm-g-v`) ou de sa carte de séance (depuis la Communauté refaite) ; le pouls dit « a publié une séance vérifiée » ; une tuile du mur, le sceau à côté de son
  jour (« Séance vérifiée de … » pour un lecteur d'écran). **Comparer** (`ccLire` lit le 12e champ) : « Vérifiée » à côté du
  pseudo quand tous ses trades du jour viennent de Tradovate (le sceau seul au téléphone ; un lecteur d'écran l'entend dans le
  nom du bouton), le résumé du panneau le dit (ou « N trades sur M viennent de Tradovate »), et « Par compte » met le sceau sur
  chaque compte vérifié. **Le Classement** (`stats.jours[jour].sv`, un jour compte une fois) : « N séances vérifiées » de la
  période à côté du pseudo de chaque ligne (`.cc-cl-se` dans `.cc-cl-nom`, le nombre seul quand la liste est étroite), sur le
  podium, dans « Ta place » (même pas encore classé), et une légende du sceau quand un classé en a (elle reste au téléphone). **Le profil** : « Trader vérifié · N séances vérifiées
  par Tradovate » (sinon « Trader vérifié » seul : « trades importés » retiré le 7 novembre 2026).
- Test : `seancev.mjs` (1440 900, 390 844).

### Le nouveau compte détecté tout seul (`outils/tradovate/nouveau.js` + `nouveau.css`, préfixe `tvn`, état `TVN`)

Une des idées de la synchro choisies par l'utilisateur (18 octobre 2026) : « un challenge acheté apparaît dans Tradovate, et
Minotor le propose aussitôt : le compte, et sa dépense au prix du comparateur ; il devine la firme quand il le peut, sinon tu
la choisis ». Injecté après `verifiee.js`.
- **La proposition** : quand l'extension voit un compte Tradovate relié à aucun compte Minotor et pas ignoré
  (`proposerLiaison` de `sync.js` → `tvnProposer(cle, c)`), une notification dans la cloche, **une fois par compte**
  (`notifs.nv['tvn:'+cle]`, `t:'tvx-compte'` : « Nouveau compte Tradovate — APEX-778899-03 est apparu dans Tradovate : Apex
  Trader Funding $50K ? »), et sa bulle ; un clic ouvre la feuille (`notifAller('tvx-compte', cle)` → `tvnOuvrir`). Aussi
  « Créer dans Minotor » à côté de chaque compte à relier de Mon profil → Synchro Tradovate.
- **La devinette** (`tvnDevine(c)` → `{f, type, t, par}`) : la prop firm d'après le nom du compte (`TVN_PREFIXES` : « APEX »,
  « PA-APEX » — un financé d'Apex —, « TPT », « MFF(U) », « FFN », et les noms entiers des firmes), sinon son surnom
  Tradovate (`cpfPfTrouver`), **rien d'inventé** sinon (la feuille demande la firme) ; la phase (« PA- », « FUNDED », « XFA » :
  financé ; « LIVE » : live ; sinon challenge) ; la taille de Tradovate (`evaluationSize`), sinon « 50K » dans le nom ou le
  surnom.
- **La feuille** (`#tvn`, une feuille d'Apple, dialogue modal, focus gardé, Échap rend le focus, au téléphone elle monte du bas ;
  `data-lx="non"` ; les bulles de la synchro attendent tant qu'elle est ouverte) : « Créer le compte » · « Il existe déjà » ;
  la prop firm devinée (son logo, « Devinée d'après son nom « … » », Changer) ou les logos du comparateur ; la phase, la
  formule et la taille du comparateur en sélecteur segmenté et pastilles (flèches : le choix voisin) ; le compte (objectif,
  drawdown et son type, perte max, contrats, `wcfReglages`) ; **l'achat** dans la comptabilité au prix du comparateur (code
  compris), un interrupteur d'iOS — oui pour un challenge, non pour un financé ou un live. **« Créer et relier »** (capsule
  d'or, `tvnCreer`) passe par l'assistant (`addAccount` → `wcfChoisir` → `createAccountFromWizard` : le même compte qu'« +
  Ajouter compte », son nom = le surnom Tradovate s'il y en a un), le relie (`tvxLierCle` : l'extension envoie ses trades),
  efface la notification, montre Mes comptes dans sa phase et le dit en bulle. « Il existe déjà » : les comptes en cours non
  reliés, par phase, « Relier ». « Ignorer ce compte » (`tvxIgnorer` : plus jamais proposé), « Pas maintenant » (il reste dans
  la cloche).
- **À vérifier sur un vrai compte** : les noms que chaque prop firm donne à ses comptes dans Tradovate (seuls ceux d'Apex sont
  sûrs) et le champ `evaluationSize`.
- Test : `tvnouveau.mjs` (1440 900, 390 844).

### Le payout détecté tout seul (`outils/tradovate/payout.js`, préfixe `tvp` ; extension 0.5)

Une des idées de la synchro choisies par l'utilisateur (18 octobre 2026) : « Quand l'argent sort d'un compte (le solde baisse
sans trade), Minotor le voit et propose : « Payout détecté : $1,500 sur Lucid 25K. L'enregistrer ? » En un clic, la
comptabilité, le cycle du compte et le certificat sont prêts. » Injecté après `nouveau.js`.
- **La lecture** (`tvpSoldes(nom, L)`, appelé par `recevoirSoldes`) : la dernière lecture du solde de chaque compte relié est
  gardée (`acc.tvx.cb = {td, amt, pnl, ts}`, écriture muette) ; d'une lecture à la suivante, ce que le solde a bougé moins ce que
  les trades ont réalisé (`tvpRealise` : le même jour, l'écart du P&L réalisé ; d'un jour à l'autre, la fin du jour d'avant, les
  jours d'entre-deux — ceux que Tradovate ne redit plus lus dans le carnet, frais du barème déduits —, et le jour de la lecture),
  c'est l'argent sorti ou entré sans trade. **Une sortie d'au moins 100 $** (`TVP_MIN`, plus une marge de 25 $ et 5 $ par
  trade d'entre-temps pour les commissions) **d'un compte financé ou live** est proposée — jamais un challenge (un reset y fait
  aussi baisser le solde), ni un compte cramé, ni un payout déjà enregistré sur le compte (même montant à 1 % près, à sept jours
  près, `tvpDeja`), ni deux fois la même : `acc.tvx.retraits = [{id ('p' + jour + '-' + montant), td, montant, avant, attendu (le
  solde que les trades donnaient), apres, ts, etat ('' | 'fait' | 'non')}]` (20 au plus).
- **La proposition** : une notification « Payout détecté » (`t:'tvx-payout'`, une fois, `notifs.nv['tvp:…']` : « $1,500 sont
  sortis de Apex 25K le dimanche 18 octobre, sans trade. Un payout ? … ») et sa bulle ; **le bandeau en tête de la fiche**
  (`tvpBandeauHTML`, posé par `fiche.js` comme celui de `veille.js`, mêmes classes `.cvl` : « Payout détecté : $1,000 le lundi
  19 octobre », « Ton solde Tradovate est à $50,036 ; tes trades le portaient à $51,036. Un payout ? ») — la plus récente en
  attente ; il suit les réponses (`tvpBandeauMaj`). **« L’enregistrer »** (capsule teintée d'or, `tvpEnregistrer`) ouvre la
  fenêtre « Signaler un payout » **déjà remplie** (`signalerPayout(nom, pre)` d'`index.html` : `pre` = `{montant, date, tvp,
  titre, ok, texte}` ; elle rend le retrait, ou `null` si on annule) : le payout rejoint le compte (son cycle), la comptabilité
  (le profit split, `cptaPayoutSync`) et la vitrine des certificats ; le retrait garde `tvp` (l'id de la proposition) ; sa ligne de comptabilité arrive **« En attente »** (`attente`, 26 octobre 2026 : demandé, pas encore sur le compte bancaire ; voir la note `compta`). Une
  fenêtre annulée laisse la proposition. **« Ce n’est pas un payout »** (`tvpNon`) : elle s'efface et ne revient pas. Un clic sur
  la notification (`notifAller('tvx-payout', compte, id)` → `tvpOuvrir`) ouvre la fiche et la fenêtre.
- **À vérifier sur un vrai compte** : que `cashBalance.amount` baisse bien du montant d'un payout le jour où la firme le sort
  (et pas d'un frais), et ce que `realizedPnL` compte des commissions.
- Test : `tvpayout.mjs` (1440 900, 390 844) ; de bout en bout avec la vraie extension dans `tvxe2e.mjs`.

### L'horloge de ta position (`outils/trading/horloge.js` + `horloge.css`, préfixe `mth`, état `MTH` ; extension 0.5)

Une des idées de la synchro choisies par l'utilisateur (18 octobre 2026) : « Dès que tu entres, un anneau se remplit avec le
temps passé en position, posé sur tes propres durées : « En position depuis 6 min · tes gagnants durent 2 min, tes perdants
9 min » ». Injecté avec le Mode Trading, après `news.*`.
- **Où** : dans le Mode Trading seulement (`mtOuvrir` / `mtFermer` enveloppés ; une seconde, `mthTic` ; `jd-tvx-positions`
  redessine), **un îlot en bas à gauche de la salle** (`#mt-hor`, z-index 28 : sous les bulles, les titres en grand, la pause,
  le compte à rebours et l'explication d'une news ; au téléphone, sur toute la largeur en bas, les bulles de l'assistant
  au-dessus de lui ; entre 861 et 999 px aussi), le verre épais d'Apple ; **il ne prend pas la souris** (les blocs dessous
  restent cliquables), sauf « +N » et « ×N comptes » qui ont leur bulle ; la salle garde de la place en bas (`html.mth-on`).
  Une salle redessinée (un autre format) le retrouve à la seconde suivante.
- **Ce qu'il dit** : l'anneau d'Activité (piste `#3A3A3C`, arc plein au gris d'Apple, départ à midi) et le temps au centre
  (« 2:17 ») ; « En position depuis 2 min » ; la position (« Long 2 MNQ à 21,034.25 », le contrat par sa racine `sgRacine`) et
  le compte (`nomDe`) ; **tes durées** (`mthDurees` : la médiane de tes trades gagnants et celle de tes perdants, nets du barème,
  sur les 100 derniers trades du compte, cinq de chaque au moins ; sinon sur tous tes comptes, « (tous tes comptes) » ; sinon
  « Pas encore assez de trades pour tes durées » et un tour de 10 min). **L'anneau** fait le tour en la plus longue des deux
  durées ; un cran marque la plus courte. Quand tes perdants durent plus que tes gagnants : au-delà de tes gagnants, « Au-delà de
  tes gagnants » et l'anneau à **l'ambre des alertes de la salle** (`#F5A524` : un avertissement, jamais le rouge d'une perte —
  c'est du temps, pas de l'argent), puis « Au-delà de tes perdants » (l'anneau plein) ; des gagnants plus longs : « Au-delà de ta
  durée habituelle », sans ambre. Une position d'un autre jour : « En position depuis un autre jour », l'anneau vide.
- **Plusieurs positions** : une même position copiée sur les comptes d'un groupe (même contrat, même sens, ouverte à dix
  secondes près, `mthPositions`) n'en fait qu'une, « ×3 comptes » (bulle : les comptes) ; la plus ancienne en tête, « +N » pour
  les autres (bulle : chacune).
- **Un lecteur d'écran** l'entend par la région polie de la salle (`mtVif`) : la position quand elle change, l'état quand il
  change (« Au-delà de tes gagnants : 2 min en position »), « Plus de position ouverte » — jamais le temps à chaque seconde.
- Rien sans position, ni quand l'onglet Tradovate se tait (2 min 30), ni la synchro en pause. Mouvement réduit : ni arrivée
  animée, ni transition de l'anneau.
- Test : `mthorloge.mjs` (1440 900, 390 844 ; l'horloge de Playwright fait passer le temps) ; de bout en bout avec la vraie
  extension dans `tvxe2e.mjs`.

### Ta voix au moment du trade (`outils/trading/voix.js` + `voix.css`, préfixe `mtv`, état `MTV`)

Le bonus du débrief qui s'écrit tout seul (même liste d'idées, 18 octobre 2026) : « un bouton dans le Mode Trading pour dire
cinq secondes au moment d'un trade : au replay, ta voix est posée à l'instant exact ». Injecté après `horloge.*`.
- **« Dire »** dans la barre du Mode Trading (`mtvBouton`, `mtBarre` enveloppé ; juste avant « Pause », le symbole du micro —
  `MT_ICO.micro` —, l'icône seule sous 1 180 px ; enfoncé pendant l'enregistrement) : **cinq secondes** (`MTV_MS`) de ta voix.
  **L'instant gardé est celui du clic** (`ts`, le moment du trade), même si le navigateur demande d'abord le micro. **La
  plaque** sous la barre (`#mt-voix`, z-index 31, le verre épais d'Apple) : l'anneau qui se remplit en cinq secondes autour du
  point d'enregistrement, le compte à rebours, le niveau de la voix en barres pleines grises, **ce que tu dis écrit en direct**
  (la retranscription de `vocal.js`, `vxSRDemarrer`), « Posée à 15:42:10 · Apex 50K » ; « Terminer » plus tôt (capsule teintée
  d'or), « Annuler » ; **Échap** annule (le Mode Trading reste ouvert : `mtClavier` enveloppé). Ouvrir la salle range une bulle
  de la cloche arrivée juste avant (elle reste dans la cloche).
- **Sur quel compte** (`mtvCible`) : ceux de ta position ouverte (la synchro, `mthPositions` de l'horloge : une position
  copiée sur un groupe = tous ses comptes), ou de la dernière vue il y a moins de trois minutes (une voix dite juste après la
  sortie) ; sinon ton seul compte en séance ; sinon **« Sur quel compte ? »** dans la plaque (`mtvChoix` : tes groupes linkés
  — un choix pour tout le groupe — puis tes autres comptes en séance ; le focus sur le premier ; « Ne pas garder », Échap).
- **Gardée** (`mtvGarder`) : le son dans la réserve du coffre-fort (`vaultPut`) ; sa fiche dans **la séance du jour** de
  chaque compte (`d.vocaux`, la forme de `vocal.js` plus `ts` — l'instant exact, en ms —, `mt: 1` et `txt` — ce que tu as dit ;
  la séance est créée à sa date si elle n'existe pas encore, à sa place dans l'ordre : les trades de la synchro la rempliront) ;
  ce que tu as dit dans ses notes (« 15:42:10 · Je rentre long sur la cassure. ») ; la copie dans Firestore (`vxEnvoyer`).
  Elle apparaît dans la liste des vocaux de la séance (le lecteur maison de `vocal.js`).
- **Sur le graphique de la séance** (`sgMonter` enveloppé ; `sgGraphes[cle]` garde maintenant aussi `prim`, `off`, `pas`,
  `barres` et `T`) : **un repère au micro à l'instant exact** de chaque voix du Mode Trading (`mtvPoser` / `mtvPlacer` :
  l'abscisse calculée comme celle des trades, la bougie puis sa fraction, `mtvX` ; un bouton rond gris en haut du graphique et
  un filet gris plein jusqu'en bas ; suivi au défilement et au zoom, `subscribeVisibleLogicalRangeChange`, et au
  redimensionnement) ; un clic **l'écoute** (`mtvEcouter` → `vxJouer`, le repère s'allume tant qu'elle parle). **« Rejouer avec
  ta voix »** au pied du graphique (`mtvRejouer`) : la séance se rejoue (6 s de marché toutes les 100 ms, `MTV_PAS` /
  `MTV_TIC` : les bougies et les trades à mesure, `prim.rejeu`, le cadrage gardé), et **à l'instant d'une voix, elle s'arrête,
  ta voix se fait entendre, puis elle reprend** ; à la fin, toute la séance revient ; un second clic la met en pause
  (« Reprendre »). Une autre unité de temps refait le graphique et ses repères.
- Test : `mtvoix.mjs` (1440 900, 390 844 ; micro et retranscription simulés, bougies simulées).

### En direct dans la Communauté (`outils/communaute/direct.js` + `direct.css`, préfixe `cml`, état `CML`)

Une des idées de la synchro choisies par l'utilisateur (18 octobre 2026) : « Quand tu trades, un anneau « En direct » entoure ta
photo, comme sur Instagram. Tes abonnés voient tes trades apparaître sur les bougies avec quelques minutes de différé, pour que
personne ne te copie en temps réel. Le net n'apparaît que si tu le choisis, et tout reste au choix du trader. » Injecté après
`explorer.*` (styles avant `responsive.css`). **À l'écran, ce retard s'appelle « décalage »** (demande de l'utilisateur, 29 octobre
2026 : « enlève la mention différé de partout sur le site ») : « avec 5 minutes de décalage », le réglage « Décalage », « Décalé de
5 min », « à plat, avec le décalage » ; la note garde « le différé » pour la mécanique (`del`).
- **Au choix du trader** (Communauté → Mon profil → Modifier le profil → Confidentialité, sous « Ma story » : `cmlReglagesHTML`,
  lu par `cmlReglagesLire`, appliqué par `spEnregistrer` → `cmlApresReglages`) : « En direct pendant que tu trades » (éteint par
  défaut), le décalage (« Décalage » : 5 · 10 · 15 min, sélecteur segmenté) et « Montrer mon net » (éteint par défaut) n'apparaissent qu'une fois
  le direct allumé ; `data.social.direct = {on, del, net}` ; le brouillon de la feuille et « Abandonner les changements ? » les
  connaissent. Sans compte relié à Tradovate, la feuille dit que le direct suit la synchro.
- **L'écriture** (l'onglet du trader : `cmlPublier`, à chaque position reçue — `jd-tvx-positions` —, après chaque relevé écrit —
  `tvAppliquer` enveloppé — et chaque minute — `cmlDemarrer`, appelé par `enterApp`) : `direct/{uid}` = `{uid, p (pseudo), deb,
  maj, del, sym, tr, pos, n, net?, fin}` — `tr` : les trades d'aujourd'hui **de la synchro** (`o:'x'`) des comptes reliés, **déjà
  sortis il y a plus que le différé** (`'e|x|ent|sor|sens|qty'`, secondes UTC ; une position copiée sur un groupe n'en fait
  qu'une ; 120 au plus) ; `pos` : la position ouverte **depuis plus que le différé** (`'e|prix|sens|qty'`) ; `net` (frais du
  barème déduits) **seulement si le trader le montre**. **Le différé est tenu à la source** : rien de plus récent ne quitte
  l'onglet (pas même la position). En direct = une position ouverte, ou un trade sorti depuis moins de 30 min (`CML_ACTIF`) ;
  sinon le document se dit fini (`fin`, trades retirés). Une écriture au plus toutes les 30 s quand quelque chose change, une par
  minute pour dire « toujours là » ; changer le différé ou cacher son net republie à l'instant ; éteindre ferme le direct à
  l'instant (`cmlPublier(true)`). **Allumer vérifie la règle tout de suite** (`cmlSonder` : ton direct s'il a lieu, sinon un
  document « fini ») : refusée, une fenêtre `jdAlerte` le dit (« Le direct n'est pas encore ouvert »), la feuille aussi
  (`cmlReglagesMaj`, `CML.ko` : plus rien ne part de la séance).
- **La lecture** (`cmlLire`, `cmlSuivre` : `renderCommu` enveloppé, puis chaque minute tant que la Communauté est ouverte) :
  `direct/{uid}` de chaque trader **suivi** (`socProfil().suivis`, 80 au plus ; `getDoc`, copié) ; en direct = pas fini, écrit il
  y a moins de 3 min (`cmlEnDirect`, `CML_FRAIS`). Le tien n'est pas relu : ce que tu viens d'écrire (`cmlMoi`). `cmlListe` = toi
  d'abord, puis tes abonnements en direct.
- **L'anneau** (comme sur Instagram) : celui des stories passé **au rouge des badges d'Apple** (`#FF453A`, l'exception de la
  pastille de la cloche ; exempté dans `apple.mjs`) et **la pastille « EN DIRECT »** posée sur son bord du bas (`.cml-pastille`) —
  **dans le rail du Fil** (`sfStoriesHTML` : `cmlStoryHTML`, « Ta séance » ou le pseudo, « depuis 15:31 » ; **le direct prend la
  place de la story** le temps qu'il dure), **sur la photo du profil** (`.cm-ig-av.cml-live`, un bouton : « Eyniss est en direct :
  voir sa séance », le tien « Tu es en direct : ce que voient tes abonnés ») et **sur les cartes d'Explorer** (`.cm-xp-av.cml-live`).
  Quand quelqu'un s'allume ou s'arrête (`jd-cml-direct`, `cmlMajVue`), **seul ce qui change est redessiné** : le rail à sa place
  (le compositeur garde ce qui est tapé, le focus suit son anneau) ; le profil ou Explorer seulement si l'état montré change et
  qu'aucun champ n'a la main.
- **La visionneuse** (`cmlVoir`, `#cm-live`, le verre épais d'Apple, dialogue modal, focus gardé, Échap rend le focus à l'anneau ;
  au téléphone, une feuille qui monte du bas) : la photo, le pseudo (« Ta séance en direct » pour toi, « Ce que voient tes
  abonnés »), « EN DIRECT » ou « Terminé », « Décalé de 5 min · depuis 14:50 » ; **ses trades sur les vraies bougies du contrat**
  (`sgCharger` / `sgCreer` / `sgTradesPrimitive`, comme le graphique de la séance ; **les bougies aussi s'arrêtent au différé**),
  sa position ouverte (l'entrée seule) ; Trades et gagnants, le net (s'il le montre) sinon **les points** (« le net reste privé »),
  la position (« Short 1 · depuis 15:31 », ou « à plat, avec le décalage ») ; relue toutes les 30 s.
- **À vérifier sur un vrai compte** : que les positions et les trades de la synchro arrivent assez vite pour qu'un direct de 5 min
  « vive » (le différé s'ajoute au retard de l'onglet Tradovate).
- Test : `cmdirect.mjs` (1440 900, 390 844 ; Firestore simulé de `sfmock.mjs`, heure fixée, bougies simulées).

### À faire avant un lancement public (dans l'étude)
