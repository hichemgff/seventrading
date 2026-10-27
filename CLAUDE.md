# Minotor Trading — notes pour Claude

Application web de suivi pour traders de **prop firms** (futures) : challenges,
comptes financés, payouts, dépenses, risk management,
le Mode Trading (salle de séance), et une **Communauté** façon Strava × Instagram.
Production : https://seventrading.vercel.app (Vercel, déployé depuis `main`).
**Le domaine à afficher est minotortrading.com** (images partagées, bilan, liens) — jamais l'adresse vercel.app.
En-tête : titre « Minotor Trading — Le cockpit des traders de prop firms », meta description, canonical, Open
Graph et Twitter (image de partage `og.png` 1200 × 630 à la racine, servie par Vercel).

## Règles de travail avec l'utilisateur

- **Toujours répondre en français.**
- Branche de travail : `claude/seven-trading-improvement-1s1mpy`. Pousser la
  branche, puis déployer avec `git push origin HEAD:main` (Vercel déploie `main`).
- Quand l'utilisateur dit « montre-moi avant », « en démo », « ne déploie pas » :
  pousser **seulement la branche** et donner le lien de preview Vercel de la
  branche. Sinon, il préfère qu'on déploie directement.
- **Pousser `main` avant la branche** : Vercel ne construit qu'une fois par commit ;
  si la branche part la première, la poussée sur `main` du même commit ne donne
  qu'un aperçu et la production ne change pas (un aperçu ne peut pas être promu). Si la branche est partie
  la première par erreur, déployer avec un nouveau commit (poussé d'abord sur `main`).
- **Vérifier chaque déploiement octet pour octet** : récupérer la page de
  production (outil Vercel `web_fetch_vercel_url`, équipe `team_IEYGI51dAmZCmW56KDYqRwM2`,
  projet `prj_6En0um5KuFQSjmpAIyTV03Pqi2Fr`) et comparer le SHA-256 du texte
  renvoyé avec `sha256sum index.html`.
- Les cartes de compte du tableau de bord doivent rester à **320 × 599 px**
  (test `outils/tests/geoo.mjs`) — **toutes**, depuis la refonte des comptes : mode boss et carnet
  compris (le carnet prend la place du code-barres des séances ; plus de 661 ni de 635).
- Pas de PR sauf demande explicite.
- Terminer chaque commit par les lignes d'attribution fournies par la session.

### Ce que l'utilisateur a retiré — ne jamais le réintroduire

Morph carte → fiche, célébrations/confettis, iris, Parcours, cartes
holographiques, transition « or liquide », courbe de carrière, ancienne médaille
de payout et son son, accueil en bento et « À faire aujourd'hui », onglets et
sparkline de la fiche, assistant « Jours d'objectif » (et son étape
d'onboarding), règle « Objectif atteint = STOP », **sons et vibrations**,
barres de trades par compte et bloc « Comptes » du profil, Réglages (remplacés
par « Mon profil »), bloc « Pilote du challenge » de la fiche compte (chances de
passer, durée probable, stop du jour conseillé), compte à rebours de jours,
sections « Ce que ton historique en dit » et « Le catalogue » de la page
Propfirms (les prix viennent du comparateur), le multivers, la constellation, le mur
des cicatrices (et l'autopsie) et la section « Ton profil » (radar et signature) de Statistiques, le bandeau arc-en-ciel « Équation du risque » de l'accueil, le bouton « Équation du risque » à côté de la bascule de phase de Mes comptes (`.phase-rit`, 15 octobre 2026), le préchargeur d'autrefois (braises d'or, taureau de verre en 3D, ondes, rayons, messages et ligne de chargement ; remplacé par « Verre liquide », 15 octobre 2026), la section « Équation du risque » du détail d'une séance et son losange ◆ dans la ligne de la séance (15 octobre 2026 : « elle n'a plus lieu d'être » ; le report de l'équation reste écrit dans `jour.risk`, le Mode Trading y lit l'heure du plan), les onglets « Abonnements » et « Records » du profil de la Communauté (18 octobre 2026 : les abonnés et abonnements deviennent des nombres façon Instagram, les records passent « à la une » de l'Aperçu), le critère « Jours verts » du Classement (« laisser seulement les payouts ») et le compte d'un payout sans son certificat dans la Communauté, la puce « Graphique » du compositeur de la Communauté (18 octobre 2026 : partager sa séance, c'est partager son graphique), toute mention de FinancialJuice, de Forex Factory et de TradingView à l'écran (même jour : « tu mets Minotor à chaque fois » ; leurs liens, le widget de la carte thermique, la fiche « TradingView » du dictionnaire), la page Macroéconomie (vue `macro`), et la médaille à rubans des certificats avec leurs rayons, leur double cadre, leurs équerres, leurs crochets et leurs filets (22 octobre 2026 : « un labyrinthe à la place des lignes », « mieux qu'une médaille » ; le labyrinthe entier et la lentille de verre les remplacent) — et la couronne de laurier proposée à sa place (« je veux pas de la couronne de laurier »).

### Préférences de contenu

- **Aucun montant de P&L** dans le Classement ni sur les profils (couleurs et
  nombres de jours seulement). Seules les séances qu'un trader publie lui-même
  montrent un net.
- **Rien de natif du navigateur** dans les écrans : pas de `prompt`/`confirm`/`alert`
  (utiliser les fenêtres `modal-overlay` de l'app, cf. `cpfDialogue`), pas de `<select>`
  ni de case à cocher visibles (listes de choix et interrupteurs maison), pas de bulles
  `title` (bulles `data-tip` ; filet de sécurité dans `v11.js` : tout `title`, même posé plus tard,
  devient un `data-tip`). Les écrans d'admin reprennent les composants de « Mon
  profil » (`settings-section`, `pf-champ`, `settings-btn`).
- **Libellés en français** (le jargon des traders reste : drawdown, payout, buffer, profit factor…) : plus de « Accounts
  Tracking » (la page des comptes s'appelle « Mes comptes »), « EQUITY DETAILS », « Win Rate », « FUNDED PAYOUT » ; une
  phase s'écrit Challenge / Financé / Live (`estLive`). La palette (⌘K) et l'aide (?) nomment les vues **comme le menu**
  (« Comptabilité », « Comptabilité, mois par mois »).
- **Jamais FinancialJuice, Forex Factory ni TradingView à l'écran** (choix de l'utilisateur, 18 octobre 2026 : « tu mets
  Minotor à chaque fois, que ce soit dans le Mode Trading ou ailleurs ») : le fil s'appelle **« Le fil Minotor »**, le
  calendrier **« le calendrier Minotor »** (« Calendrier complet indisponible » quand l'agenda se tait), la carte thermique du
  Nasdaq 100 est dessinée par Minotor (au dessin de TradingView, sans leur logo : voir le Mode Trading), un graphique dit
  « graphique Minotor » ; **retirer une mention ne change jamais le design** (choix de l'utilisateur, 18 octobre 2026 : « ne
  change pas le design, juste t'enlèves les mentions à d'autres sites ») ; aucun lien vers leurs sites (l'explication d'une
  news n'a plus « Lire sur… »), aucun widget, aucune fiche « TradingView » au dictionnaire ; l'IA des news ne nomme pas la
  source (`api/explique`, consigne et `valider`). **Une seule exception** : la ligne « Crédits » de Mon profil → Mes données
  (`.pf-credits`), que demande la licence Apache 2.0 de Lightweight Charts (son avis et un lien vers tradingview.com sur une
  page du site) ; ne pas la retirer sans changer de bibliothèque. `index.html` étant public, ses commentaires ne les nomment
  pas non plus ; les fonctions Vercel (`api/`), CLAUDE.md et les tests gardent les vrais noms des sources. Test : `sources.mjs`.
- Taux de change par défaut : 1 € = 1,13345 $US (`B30_TAUX_DEFAUT`).
- Heure de référence : **Paris** (`parisNow()`, `todayISO()`). Une date seule (`AAAA-MM-JJ`) ne passe jamais telle
  quelle à `new Date()` (lue en UTC, elle recule d'un jour à l'ouest de Greenwich) ; les dates écrites
  (`createdAt`, `passedAt`…) viennent de `todayISO()`, pas de `toISOString()`. Test : `fuseau.mjs`.
- Admins (les deux créateurs) : `hichemgff@gmail.com` et `eyniss.bouzned@gmail.com`
  (`ADMIN_EMAILS`, et `admin()` dans les règles Firestore). Seul le compte de Hichem
  passe tout seul en **profil privé** ; l'import Notion reste à lui seul (l'utilisateur de ces sessions est son associé).
  **Before 30 a quitté Minotor** (11 octobre 2026, demande de l'utilisateur, avec l'accord de Hichem) : c'est
  maintenant un site à part, `before30/` (voir « Before 30, le site à part » plus bas).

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
- **Menu de gauche** : la rubrique de Challenges / Financés / Live s'appelle **« Mes comptes »** (anciennement
  « Trading », choix de l'utilisateur). La page `sim` (le panier et les cycles d'achat) s'appelle **« Cycles »** dans le menu, la palette et
  l'aide (anciennement « Propfirms », choix de l'utilisateur). Le « Rituel du matin » (`ouvrirRituel` : le menu, la palette ; le
  bouton `.phase-rit` d'à côté de la bascule de phase est retiré, choix de l'utilisateur, 15 octobre 2026) s'appelle **« Ma stratégie »** (anciennement « Équation du risque », choix de l'utilisateur, 25 octobre 2026 : « l'équation du risque qu'on va renommer en « Ma stratégie » ») : refait en tableau de bord, voir « L'équation du risque » plus bas. **Le nom à l'écran est « Ma stratégie »** (le menu, le titre de la page `.eq-marque`, la palette — « Ta stratégie et ton équation du risque, avant la séance » —, l'aide, la visite guidée, l'onboarding, l'admin `ADM_PAGES` / `ADM_FX`, les leçons et le lexique de Learning, les libellés accessibles) ; **le calcul du jour garde son nom** d'équation du risque (la règle « Équation du risque remplie » de la Discipline et ses lectures, la source « Équation du risque posée » du Pass, « Équations posées » de l'admin, les textes qui parlent de « ton équation ») : aucune donnée à migrer.
  **Le menu est rangé par titres** (choix de l'utilisateur, sans titres repliables ni pastilles en plus) : Tableau de bord ;
  **Mes comptes** (Challenges, Financés, Live, Démo — voir « Les comptes démo ») ; **Ma journée** (Ma stratégie — `data-view="equation"`,
  `closeSidebar();ouvrirRituel()` —, Mode Trading, Discipline) ; **Ma progression** (Statistiques, Calendrier, Objectifs,
  Empire) ; **Mon argent** (Comptabilité — la vue `compta-global`, anciennement « Vue globale » ; « Mois par mois »,
  `compta-mensuel`, n'a plus d'entrée de menu : c'est une vue de la page, choix de l'utilisateur, 16 octobre 2026 —,
  Coffre-fort) ; **Prop firms** (Comparateur, Cycles) ; puis **Learning** (`data-view="learning"`, la bibliothèque du trader, le dictionnaire dedans : voir « Learning ») et Communauté, seules, et Admin comme avant (plus d'entrée
  Before 30 : un ancien lien `switchView('before30')` ramène à l'accueil). Icônes du
  nouveau design dans `JD_V2_ICONES` (`v2-body.js`, clé = `data-view`). **« Mode Trading »** (`data-view="trading"`,
  `closeSidebar();mtOuvrir()`, icône écran ; aussi la palette ⌘K — `_mt` — et G puis T dans l'aide) a pris la place de
  **« Macroéconomie »** (choix de l'utilisateur) : la vue `macro` (ses widgets TradingView et ses liens) est **supprimée**
  (18 octobre 2026) ; un ancien lien `switchView('macro')` ramène à l'accueil, comme Before 30 ; `MACRO_CAL` / `macroDe` servent
  toujours au calendrier, à l'équation et au Mode Trading.
  **En mode Swing** (voir « Les deux modes : Scalping et Swing »), `jdModeMenu` change trois choses et les rend telles quelles
  au retour du Scalping : le titre « Ma journée » devient **« Ma semaine »**, « Ma stratégie » devient **« Plan de la
  semaine »** (`swAller('plan')` ; l'équation reste dans la palette et le Mode Trading) et **« Mes positions »**
  (`data-view="positions"`, `data-jdm-ajout`, `swAller('pos')`) s'ajoute dessous.
- **Live** : un compte funded avec `live:true`, montré dans la 3ᵉ section « Live »
  (onglet `#btn-l`, menu `data-phase="live"`). `currentPhase` reste `'funded'` ;
  `vueLive`, `phaseVue()`, `dansVue(a)` séparent Financés et Live.
  Migration ponctuelle `migrTptLive` (dans `enterApp`) : les comptes financés
  Take Profit Trader de hichemgff@gmail.com passent en Live une fois
  (`data.migrations.tptLive`).
- **Démo** : un challenge avec `demo:true` (`estDemo`), montré dans la 4ᵉ section « Démo » (onglet `#btn-d`, menu
  `data-phase="demo"`) ; `currentPhase` reste `'challenge'` ; `vueDemo`, `phaseVue()` (= 'demo'), `dansVue(a)` séparent Démo et
  Challenges. Tout ce qui additionne des comptes lit le réel par défaut ; voir « Les comptes démo ».
- **Drawdown** (`ddEtat`) : `acc.drawdown` (base) et `acc.ddType` (`eod` par
  défaut, `trailing`, `solde` ou `statique` ; `ddTypeOk`, `ddTypeNom` : « EOD », « trailing », « sur le solde »,
  « statique »). EOD : seuil = plus haut solde de clôture − base,
  recalculé à minuit (Paris), plafonné au solde de départ ; le P&L du jour
  s'ajoute au restant. **Un retrait daté d'un jour** (un payout de la séance `d.payout` ou du compte `pd.retraits`, un achat payé
  avec le solde) **sort du solde après la clôture de ce jour-là** : le plus haut solde de clôture se mesure avant lui — un payout
  fait baisser le solde, jamais le seuil : il grignote le drawdown (demande de l'utilisateur, 20 octobre 2026, pour le live de
  Take Profit Trader : « je sors 200 tous les jours : le premier jour ça me grignote 200 ; ensuite, si je fais 200 les jours
  d'après, mon drawdown ne bouge pas ; il ne bouge que si je fais plus que ma plus grosse journée » ; avant, le retrait du jour
  sortait avant la clôture et ne grignotait rien). Un retrait noté le lendemain matin compte donc après la clôture du lendemain :
  le seuil est alors surestimé d'une journée (l'erreur prudente). `ddEtat` rend aussi `size` et, en EOD, `jourW` (les retraits
  d'aujourd'hui) ; **`ddApres(E, x)`** = le drawdown qu'il resterait demain après un retrait de x aujourd'hui (en EOD, la clôture
  du jour compte avant le retrait ; null pour un trailing). Trailing : `d.ddReste` saisi après chaque séance.
  **Sur le solde** (le 4e type, demande de l'utilisateur, 19 octobre 2026 : « rajoute le terme en plus pour le drawdown » ; en
  anglais « balance-based trailing », chez E8 « dynamic ») : le seuil suit le plus haut solde **clôturé** moins la base, trade
  après trade, sans les gains latents — avec un relevé, le plus haut de chaque séance trade clôturé après trade clôturé
  (`ddPicJour` → `cvlIntraday` de `veille.js`), sans relevé la clôture de chaque séance ; un retrait sort du solde après la
  séance du jour (comme en EOD) ; plafonné au solde de départ, il ne redescend jamais (`{type:'solde', verrou}`). L'assistant, la fiche
  (« Sur le solde » dans le sélecteur du drawdown), la carte et le compte du comparateur (`wcfDdType` : BALANCE → `solde`).
  Affiché sur les cartes challenge (ligne du bas du bloc d'objectif) et dans
  la fiche (`ddPanneauHTML`).
- **Payouts** : par séance (`d.payout`) ou sur le compte (`pd.retraits`,
  `signalerPayout` depuis le bouton « $ Payout sorti » d'une carte financée/live
  ou le panneau Retraits) ; ils sortent du solde (`payoutsTotal`) ;
  `acc.buffer` = marge avant retrait (`retraitsPanneauHTML`).
  **Ta part sort du compte** (demande de l'utilisateur, 27 octobre 2026 : « si j'ai fait 417 dollars sur un live qui a un 90/10,
  il faut retirer, si je décide de signaler un payout, seulement le 90 %, pas la totalité ; adapte à toutes les prop firms et à
  tous les types de profit split ») : un payout signalé **est ta part du profit** (profit × split du prochain payout,
  `splitDefaut` : saisi, sinon le comparateur, « 100 % puis 90/10 » selon le rang) ; **c'est elle qui sort du solde** et elle seule
  rejoint la comptabilité ; **la part de la firme reste dans le solde** — sans être à toi : le retirable suivant se compte sans
  elle. Un live 90/10 à +417 $ : « Signaler un payout » propose 375,30 $, le solde baisse de 375,30 $, 41,70 $ restent (la fenêtre
  le dit : « Ton payout de $375.30 sort du solde : c'est ta part (90 %) d'un profit de $417. La part de la firme ($41.70, 10 %)
  reste dans le solde du compte. » ; le champ suit le split tant qu'on n'a pas tapé de montant).
  - **Les marques** : un retrait `part:true` (montant = ta part), une séance `payoutPart` (`d.payout` = ta part), une ligne du
    registre `pu:1` (Reçu = ta part, celle qui sort du compte ; Demandé = le profit qu'elle consomme, ta part ÷ split ; « Part de la
    firme » = demandé − reçu, restée dans le compte). `payoutEstPart(o)`, `payoutPour(o)` (ta part : le montant, ou pour un payout
    d'avant montant × split), `payoutProfit(o)` (le profit consommé : ta part ÷ split, ou le montant d'avant). **Un payout d'avant
    garde son sens** (le profit était sorti, ta part = montant × split) : seuls les nouveaux portent les marques ; au chargement, le
    rattrapage d'une ligne du registre datée d'avant `PAYOUT_PART_DEPUIS` (« 2026-10-27 ») suit l'ancienne règle ; une ligne neuve
    (un geste, ou datée de ce jour ou après) suit la nouvelle (`cptaLigneVersCompte`, `cptaGroupeVersComptes` : un payout groupé,
    chaque compte perd sa part du reçu). Le demandé estimé d'un groupe = le reçu ÷ le split commun (`cptaBrutEstime`).
  - **Le cycle** (`fundedCycle`) : `s` = le split du prochain payout (fraction) ; `retenu` = la part de la firme laissée par les
    payouts `part` (dans le solde, pas à toi), `gainT` = gain − retenu ; **le retirable** = (gainT − buffer) × s (`C.lim` =
    `split`, « ta part 90 % du profit » sous le retirable, `cptRetSous`), puis le plafond, la part du gain, le minimum ; **le gain à
    atteindre** = buffer + payout visé ÷ s + retenu (le payout visé est ta part ; d'après le dernier payout, sa part, `payoutPour`) ;
    `C.s`, `C.retenu`. Le live PRO+ (`jour1`) : « La part de la firme — profit split 90/10 : elle reste dans le solde du compte ».
  - **À l'écran** : la fenêtre « Signaler un payout » (« Ton payout ($) », prérempli du retirable), la séance (« Ton payout sur cette
    séance ($) », « Ta part (90 %) d'un profit de $… »), les Retraits de la fiche (« ta part · 90 % » sous un payout nouveau, « pour
    toi » sous un payout d'avant), la feuille d'une ligne du journal (Demandé « Le profit : ta part en sort, celle de la firme reste
    dans le compte », « Part de la firme »), le centre d'ajout (demandé = « le profit », reçu = « ta part, sort du compte »).
  - Tests : `payoutpart.mjs` (1440 900, 390 844), et `cycle.mjs`, `buffers.mjs`, `livetpt.mjs`, `jours.mjs`, `payreg.mjs`,
    `paygrp.mjs`, `cptapay.mjs`, `solde.mjs`, `tvpayout.mjs` mis au même modèle.
  **Cycle d'un financé / live** (`fundedCycle(acc,pd,total)`, carte, vue liste `v7.js`, accueil, fiche, équation) : sur
  le gain encore dans le compte (solde − départ, payouts retirés déduits) et sur **la règle de payout de la firme, lue en
  direct dans le comparateur** (`payoutRegle`, refaite le 14 octobre 2026 après la remarque d'un client sur « le calcul du
  P&L avec les buffers », pour toutes les firmes ; test `buffers.mjs`) :
  - **la formule** : celle du compte (`acc.cpf`, type `fin`), sinon celle qui suit son évaluation (`wcfFinChoix(f, éval,
    taille, drawdown)` : même identifiant, sinon la plus proche parmi les formules qui ont la taille et ne vont pas mieux
    à une autre évaluation — la Qualification de Bulenox donne le Master ; deux tailles égales dans l'évaluation, celle du
    même drawdown — le Builder 50K de MFF ; `devine` quand c'est un vrai choix : Tradeify Select → Flex ou Daily, Topstep
    → XFA Standard ou Consistency, gardé dans `acc.cpf.devine`), sinon la seule de la firme pour cette taille, sinon ce
    que toutes ses formules disent de la même façon (le safety net d'un Apex 50K) ; le reste attend que le trader
    choisisse la sienne (`R.ambigu`) dans **les Retraits de la fiche** (liste maison, `cpdFormuleChoisir` → `acc.cpf`) ;
  - **le buffer** (`prBufLire` : « Safety net $52,100 » → 2 100, « Buffer = drawdown ($1,500) », « Buffer +$100 ($52,600
    min) » → 2 600, « Solde min requis ($26,500) » → 1 500 ; « Aucun » → 0, et compte comme 0 quand les formules
    diffèrent — un Funded Next 50K sans formule n'a plus le buffer de Rapid Daily ; « Objectif 1er payout » n'est pas un
    buffer ; « Buffer requis » sans montant = `bInconnu`) : la part du gain qui reste toujours dans le compte ; saisi sur
    le compte (`acc.buffer`, 0 = aucun, choisi ; chez Apex l'ancien `apexBuffer`), il passe avant (`bufferCompte`) ;
  - **le plafond du payout n°N** (`prCapLire` / `prCapPour` : fixe « $1,500 / retrait », par n° « $1,000 (P1-3) → $1,200 »,
    « (P1) puis », « puis levé », échelle « $1,500 → $3,000 (P1-P6) » — entre les deux bouts, au moins le dernier payout ;
    la variante « avec DLL » ignorée), **la part du gain** (« max 50% du profit », « 50% / cycle »), **le minimum** d'une
    demande (« min $500 », « $250 min »), le nombre de payouts (« max 6 payouts », `fini`), **l'objectif d'un payout**
    (`prObjLire` : « Objectif 1er payout $1,500 », « Objectif profit ($1,500 P1 puis $1,000) », « target de retrait :
    $1,500 puis $1,000 » — les suivants comptés depuis le dernier retrait, `prDepuis`) ;
  - **un compte live lit la règle du compte live que décrit le comparateur** (`f.live`, voir « Le compte live de Take Profit
    Trader » plus bas : le PRO+ — aucun buffer, 90/10, un payout chaque jour dès le premier, drawdown EOD) ; une firme dont le
    comparateur ne décrit pas le live : aucune règle (le comparateur décrit le financé), seul un buffer saisi compte ;
  - **Apex n'a plus de tableau à part** (il était faux : un 50K gardait 1 600 $ au lieu du safety net de 2 100 $, et le
    payout valait toujours 1 000 $) : sa règle vient du comparateur comme les autres (`C.apex` est toujours faux) ;
  - **les jours du cycle et la cohérence** (demande de l'utilisateur, 14 octobre 2026 : « ajouter le minimum de jours de
    trading selon les règles des prop firms pour les payouts », « Lucid : 5 jours à 150 $ sur le 50K », « la consistance pour
    les comptes et les challenges ») — lus dans le champ `frequence` du financé (`prJoursLire`) : **jours de trading
    minimum** (« 5 jours min », « 8 jours / période », « 5 jours »), **jours gagnants d'au moins X $** (« 5 jours gagnants
    ($150 min) », « ≥ $200 » ; une fourchette « $100-$150 » = minimum selon la taille, `jgApprox`), **un payout tous les N
    jours** (`tous` : compté depuis le dernier payout, sinon l'ouverture), **cycle en gain** (`netPos` : le profit depuis le
    dernier payout reste positif) ; et **la cohérence** (`coherence`, `prCohLire` : « 40% », « 20% puis 25% puis 30% » selon
    le n° du payout, `prCohPour`) : la meilleure journée du cycle ≤ cohérence × profit du cycle — elle porte le gain à
    atteindre (`need ≥ gain − profit du cycle + meilleure ÷ cohérence`). **Le cycle** = les séances d'après le dernier payout
    (`prCycleJours` : une séance de payout ferme le sien ; un payout signalé sur le compte, les séances datées d'après lui) ;
    une séance compte si elle a un résultat ou un P&L (`prJourFait`). Formules ambiguës : ce qu'elles disent toutes, sinon le
    plus clément (`prJoursCommuns`). Tant qu'une condition manque, **rien n'est retirable** (`C.libre` = 0, `C.lim` = sa clé :
    `jours`, `gagnants`, `coherence`, `cycle`, `delai`) ; `C.conds` (toutes), `C.manque`, `C.cJ` ; l'argent est là mais des
    jours manquent = `C.attente` (étape `payout`, reste 0) : la carte dit « En cours · encore 1 jour ≥ $150 », la médaille
    « encore 1 j », l'instrument « Reste 1 jour ≥ $150 à faire » et « Retirable $0 · quand les jours y sont » (`cptManqueTxt`,
    `cptManqueMot`, `cptManqueK`, `prCondTxt`) ; la fiche liste chaque condition (voir « La fiche épurée »). **Les jours en cases**
    (demande de l'utilisateur, 15 octobre 2026 : « les jours à valider par rapport au challenge ou au payout, que ça soit
    visuel ») : `cptJoursHTML(c, o)` (`comptes.js`) dessine une case par jour exigé, pleine quand il est fait — vert pour un
    jour gagnant au minimum de la firme (un gain), gris clair `#AEAEB2` pour un jour de trading —, vide en gris d'Apple ; au-delà
    de 12 jours exigés, la piste `apProg` ; la bulle dit les jours (date et résultat) et les jours gagnants restés sous le
    minimum. Les conditions `jours` / `gagnants` de `fundedCycle` et de `challengeCycle` portent leurs jours (`L`, et `X` les
    gagnants sous le minimum : `prJourCase`). Sur la carte, la ligne du bas (`cptLigneHTML`, `cptJoursCond` : la condition pas
    encore tenue où il reste le plus de jours) : « Jours gagnants ≥ $150 ▮▮▮▮▯ 4 / 5 », « ✓ Objectif atteint ▮▮▮▮▯ 4 / 5 jours » ;
    dans la fiche, sous le parcours (`cptRegleChHTML` d'un challenge ; `cptRegleFiHTML` d'un financé : « Pour le payout n°N · la
    règle de … », `cptJoursChipHTML`) et dans « Pour demander le payout n°N » (`cpdJoursV`), plus grandes, une bulle par case. **Lucid et
    Tradeify Select relus** (centres d'aide officiels, 14 octobre 2026) : Lucid Flex « 5 jours gagnants ($100 / $150 / $200 /
    $250 min) · cycle en gain », 50 % du profit, max 5 payouts, min $500 ; Lucid Direct « Objectif profit ($3,000 P1 puis
    $2,500) » (50K), max 5 payouts, min $500, pas de buffer ; Lucid Pro « Objectif de profit $500 par cycle » (50K,
    `prObjLire`), min $500 ; les Daily « cycle en gain » ; Tradeify Select Flex « 5 jours gagnants ($X min) · cycle en
    gain », Select Daily « cycle en gain ». Dans Firestore, les correctifs `lucid-2026-10` et `tradeify-select-2026-10` de
    `CPF_CORRECTIFS` (`cpfCorriger` : un champ n'est remplacé que s'il dit encore le texte d'avant, `depart` ; sinon la valeur
    de `firmes.json`, `cpfDepartVal`) ; test `jours.mjs`.
  Étapes : **buffer** (le gain sous le buffer) → **payout n°N** (le gain à atteindre `C.need` = buffer + payout visé, au
  moins payout ÷ part du gain, au moins l'objectif ; payout visé : `acc.payoutVise` saisi dans les Retraits, sinon **le
  minimum d'une demande de la firme** (`C.pSrc` = `minimum` : le payout s'ouvre dès que ce minimum peut sortir, le plafond
  ne fait plus que borner le retirable — Lucid, Apex, TradeDay, Alpha Direct ; demande de l'utilisateur, 15 octobre 2026 :
  « il prend en compte le maximum payout, il faut lui indiquer le minimum payout qui est de 500 dollars chez Lucid » ; un
  Lucid Flex 25K : payout disponible à +1 000 $, soit 500 ÷ 50 % du gain), sinon le plafond de la firme pour ce n°, sinon le
  dernier payout retiré, sinon le buffer, sinon l'objectif du financé, jamais sous le minimum) → **payout disponible**
  (anneau ✓) ; après un retrait le solde redescend et le cycle repart vers le payout
  suivant. **Le retirable** (`C.libre`) = ce qui dépasse le buffer (`C.dessus`), dans la limite du plafond et de la part
  du gain, une fois l'objectif et le minimum atteints ; `C.lim` dit ce qui le limite (`plafond`, `part`, `objectif`,
  `minimum` → `cptRetSous` : « plafond $1,500 » sous le retirable de la carte et de la fiche). Les Retraits de la fiche
  (`cpdRetraitsHTML`) montrent **la règle de payout** en liste des Réglages d'iOS (`.cpd-pr` : formule et son choix,
  buffer et son texte, plafond du payout en cours, part du gain, objectif, minimum, payouts, fréquence) et « Avant de
  pouvoir retirer » ce qu'il manque (`cpdManque`). **La création ne recopie plus la règle** : l'assistant (`wizState.bufRegle`),
  la validation (`validerChallenge`, un buffer saisi qui redit la règle n'est pas gardé ; en Live, `valChoisir` efface le
  buffer prérempli) et l'onboarding laissent `acc.buffer` vide ; une fois par membre, `migrBufferRegle`
  (`data.migrations.bufferRegle`, dans `enterApp`) efface les buffers recopiés autrefois qui redisent la règle, celui d'un
  live, et « Objectif 1er payout » recopié comme un buffer ; un buffer saisi différent reste. La carte
  montre « Buffer » / « Payout n°N » en objectif et `cycleLigneCarte` en bas. **Mode boss** : seulement
  de 50 % à l'objectif de l'étape (jamais « 0 % restants »), en dollars (« Payout dans $720 »). Son bandeau (`.acc-boss`,
  `outils/design/v4.css`), **refait** (choix de l'utilisateur : « beaucoup mieux », animations, belle icône, ni or ni
  ambre ni braise, pas de dégradé) : pilule de 28 px (dans le bandeau du haut de la carte, qui garde ses 599 px) en **verre gris du site** au filet
  blanc, un **trait de lumière verte** qui en fait le tour (`.ab-run`), le **taureau Minotor** (`--au-logo`, le boss
  c'est le Minotaure) dans un disque noir qui respire, un arc vert qui tourne autour (`.ab-ring`), « BOSS » en blanc,
  la **barre de la dernière ligne droite** (`.ab-hp`, `--pr` = avancement, vert plein, crans de 10 %, point de tête qui
  pulse) avec **le coup de la dernière séance** (`--coup`, vert pâle qui flashe), le reste en vert ; la carte, elle, n'a ni liseré ni halo (style d'Apple : `comptes.css` lui rend le filet du verre et coupe `ab-halo` de
  `v4.css`), sa médaille garde le ton du compte ; le niveau (50 / 75 / 90 %, `niv-N`, I à III dans la
  bulle) accélère tout (`--ab-t`). Test : `cycle.mjs`.
  **Payé avec le solde** (`payerAvecSolde`, choix de l'utilisateur : « j'ai payé le compte du 09/10 avec l'argent de mon
  solde ») : un achat réglé avec l'argent d'un financé (un compte, un reset…) — bouton de la plaque Retraits et menu ⋯ —
  est un retrait `achat:true` (montant, date, `lib`) : il fait baisser le solde (`payoutsTotal`, drawdown, courbe de la
  fiche qui redescend, sans losange) **sans être un payout** (`payoutsListe` l'ignore : ni n°, ni payout visé, ni « Payé
  ×N », ni comptabilité, ni vitrine ; `soldeSorties` / `soldeSortiesTotal`, `E.poP` = payouts seuls, `E.deb` = ces
  sorties). La dépense de cet achat dans la comptabilité (même montant, à 3 jours près) est proposée à 0 $
  (`jdConfirmer` : l'argent n'est pas sorti de la poche, sinon le net le compterait deux fois ; `payeSolde` garde le prix,
  `dep` relie la sortie) ; annuler la sortie (×) rend le solde et le prix. Ligne neutre, montant en rouge. Test : `solde.mjs`.
  Chaque payout
  signalé rejoint **la comptabilité** (`cptaPayoutSync`) : ligne de
  `accounting.payouts` = ta part (un payout nouveau : son montant, `pu:1` ; un payout d'avant : montant après le profit split, `splitDefaut` :
  split saisi `acc.split`, sinon celui du comparateur pour la formule ou la
  firme, « 100 % puis 90/10 » selon le rang ; 100 % si inconnu), donc trésor de
  l'accueil et stats. Lien par `cpta` (retrait) / `payoutCpta` + `payoutSplit`
  (séance) ; retirer ou vider le payout efface la ligne ; la ligne d'achat du
  compte passe en « payout ».
  **Dans l'autre sens** (`cptaLigneVersCompte`) : une ligne du registre des payouts
  qui nomme un compte financé/Live (`cptaCompteDe`) en sort aussi — elle devient un
  retrait `manuel` lié par `cpta`. Le registre a deux montants : **Demandé**
  (`row.brut` : le profit — une ligne d'avant, ce qui sortait du compte) et **Reçu** (`row.amount`,
  ce qui arrive vraiment, et depuis le 27 octobre 2026 ce qui sort du compte, `pu:1` : la comptabilité ne compte que lui) ; colonne **Frais** =
  demandé − reçu (« Part de la firme » d'une ligne `pu`, restée dans le compte). Sans demandé saisi, il est **rempli d'après le profit split du
  comparateur** (`cptaBrutEstime`, `brutAuto`, petit « auto » doré et bulle) : il suit
  le reçu, le compte et la date ; un demandé tapé par le trader n'est plus jamais
  touché, l'effacer fait revenir l'estimation. Colonne **Profit split** : tapé
  (`row.split`, en or), il remplace celui du comparateur et recalcule le demandé
  depuis le reçu ; sinon il est lu dans demandé / reçu (en gris) ; un demandé tapé
  efface `row.split`. Un reçu saisi à la main (`recuSaisi`) n'est plus recalculé depuis
  le compte. Modifier/vider/supprimer la ligne ou changer de compte met le compte à
  jour (`cptaDelier`). Au chargement, `cptaVersComptes` rattrape les lignes
  d'autrefois (relie un payout du compte équivalent plutôt que de doubler, ne défait
  jamais un lien). Test : `payreg.mjs`.
- **Le compte live de Take Profit Trader (PRO+)** (demande de l'utilisateur, 20 octobre 2026 : « quand un compte TPT est live,
  il n'a pas de buffer, un profit split de 90/10 et un payout chaque jour dès le premier ; chaque payout retiré grignote le
  drawdown ») :
  - **La règle** : le comparateur décrit le compte live d'une firme dans `f.live` (`firmes.json`, gardé d'un relevé à l'autre par
    `convertir.py`) — chez Take Profit Trader `{nom:'PRO+', split:'90/10', buffer:'Aucun', cap:'Daily dès le 1er jour…',
    frequence:'Quotidien dès le 1er jour', coherence:'Aucune', ddType:'EOD', note}` ; une fiche de Firestore qui ne l'a pas
    prend celui des données de départ (`prLiveDe`, pas de correctif). `prLiveCompte(a)` (un compte live, mémorisé tant que
    les données du comparateur ne changent pas) la donne à `payoutRegle` (`R.lr`, `R.formule` = « PRO+ », le buffer, le plafond,
    les jours lus comme ceux d'un financé ; `R.jour1` = « dès le 1er jour »), à `splitTextes` (90/10 : la fenêtre « Signaler un
    payout », la comptabilité, le demandé estimé) et à **`ddType`** (EOD, même si le compte garde le « trailing » du PRO dont il
    vient : un financé n'a pas de sélecteur de type). Un financé PRO (pas live) garde sa règle (buffer = drawdown, 80/20,
    trailing) ; un live d'une autre firme reste sans règle. Les payouts déjà notés gardent le split de leur saisie.
  - **Le cycle « chaque jour »** (`fundedCycle` : `jour1` = la règle le dit, sans buffer ni payout visé saisis ; `C.jour1`) :
    pas de palier à atteindre (`P` = 0, `need` = 0, `pSrc` = `jour`) — un gain dans le compte est disponible tout de suite
    (étape `dispo`, retirable = tout le gain) ; sans gain, l'étape `payout` attend le prochain (`reste` = la perte à reprendre).
    Un buffer ou un payout visé saisis reprennent la main. L'équation ne le compte pas comme un « palier de payout ».
  - **À l'écran** : la carte (toujours 320 × 599) montre Payouts ×N, **Drawdown** (`E.dd` d'un compte `jour1`, même en
    production) et Retirable (« chaque jour », « au prochain gain », « $X à reprendre »), sans ligne d'objectif sur la courbe ;
    la médaille dit « prochain gain » ; la fiche : le parcours devient **« Ton drawdown · chaque payout le grignote »** (du seuil
    au drawdown plein, « Il te reste $X ») et la plaque Payouts a **« Chaque jour, dès le premier »** (`cpdJour1HTML` : l'anneau
    du jour, la règle, le drawdown restant et son seuil, **« Si tu retires tes $X aujourd'hui » → ce qu'il resterait demain**
    (`ddApres`), ta part après le profit split ; sans base de drawdown, un champ pour la saisir, `ddChoisirBase`) ; la règle
    repliée « La règle de payout de Take Profit Trader · PRO+ » ; « Payout visé » vide = « Chaque jour ». L'accueil, le Mode
    Trading, l'équation et le Swing lisent le même drawdown.
  - **Créer un compte live** (remarque de l'utilisateur, 20 octobre 2026 : « rien n'a changé » — l'assistant montrait encore le
    PRO : trailing, buffer de $1,500, 80/20, « Daily (après buffer) ») : `wcfReglages(f, p, t, type, live)` — en Live, la règle
    du compte live du comparateur (`prLiveDe`) remplace celle du financé choisi : son type de drawdown, son buffer, son profit
    split, son payout, sa cohérence (`R.live` = « PRO+ », `R.jour1`) ; le montant du drawdown, la perte max et les contrats
    restent ceux de la taille. L'assistant « + Ajouter compte » (le récapitulatif : « Take Profit Trader · PRO+ · $25K »,
    « $1,500 · EOD », buffer aucun, 90/10, « Daily dès le 1er jour », la phrase du compte live ; Financé ↔ Live relit la règle,
    `wizType` ; l'étape de l'objectif le dit, le buffer dit « aucun » ; le compte créé : `ddType` EOD, pas de buffer, les
    règles du PRO+), la validation d'un challenge en Live (`validerChallenge`), l'onboarding (`obAppliquer`, une carte Live)
    et le nouveau compte Tradovate (`tvnReglages`, la ligne « Compte live »). **Les comptes live d'avant** :
    `prLiveReglesSuivre` (à chaque chargement, `enterApp`) remet `ddType` et les règles recopiées du financé (partage,
    payout, cohérence, « perte totale tolérée · trailing ») à celles du compte live — seulement un texte qui redit encore le
    financé de la firme pour cette taille ; une règle retouchée à la main ne bouge pas, rien ne change la seconde fois. Le type
    de compte de l'assistant s'écrit Challenge · Financé · Live · Démo (plus « Funded »).
  - Test : `livetpt.mjs` (1440 900, 390 844 ; l'exemple de l'utilisateur : +200 puis 200 retirés → 1 800 ; +200 / 200 → 1 800 ;
    +300 / 300 → 1 700 ; −150 → 1 550 ; l'assistant, la validation en Live, l'onboarding, Tradovate, les règles d'avant).
- **Les règles d'un challenge** (même demande) : `challRegle(a)` lit l'évaluation du comparateur (celle du compte,
  `acc.cpf`, sinon la seule pour cette taille, sinon ce que toutes disent — le moins de jours, la constance la plus
  clémente, `approx`) : **les jours de trading minimum** (`jours`) et **la constance** (`constance` ; 100 = aucune), sinon
  une règle « Constance N % » du compte. `challengeCycle(acc, pd)` : l'objectif **porté plus haut par la constance** quand la
  meilleure journée pèse trop (`eff` = max(objectif, meilleure ÷ constance)), les conditions (`objectif`, `constance`,
  `jours`), `ok` = toutes tenues, `argent` = l'objectif effectif atteint, `jReste`. La carte (`cptEtat` : `E.ch`, `E.cible` =
  l'objectif effectif, `E.cibleBase`, `E.fait`, `E.attente` = l'argent est là mais des jours manquent, `E.manque`) dit
  « En cours · encore 1 jour de trading » et « ✓ Objectif atteint · 4 / 5 jours », ou « Constance 50 % · objectif porté à
  $4,800 » ; la fiche le dit en pastilles (`cptRegleChHTML`). Test : `jours.mjs`.
- Les séances du carnet de trades (`tvSeancesHTML`) sont **repliées par défaut**
  (`tvPlis` = séances dépliées) — dans l'ancien thème : dans le nouveau design, le carnet n'a plus sa liste des séances
  (le journal de la fiche les donne, repliées par défaut).
- **À l'essai** (`ESSAI_DD`, vrai sur toute adresse d'aperçu `*.vercel.app` hors
  production, en local, ou après `?essai=1` / `localStorage.jdEssai='1'`) : drawdown des challenges, type EOD /
  trailing dans l'assistant, fenêtre de validation Financé / Live + buffer.
  En production : validation par simple confirmation (cpfDialogue).
- **Graphique de la séance** (`sg*`, en production) : dans le carnet d'une
  séance, les bougies du contrat continu (fonction Vercel `api/bougies.js`,
  source Yahoo ; 1 min sur 30 jours, 5 min sur 60, 1 h au-delà, repli
  automatique) et les trades du CSV (flèche à l'entrée, point à la sortie,
  pointillé). **L'unité par défaut est 5 minutes** (`sgTfDefaut` : 5 min tant que la source en a, 57 jours, puis 1 h ; choix de
  l'utilisateur, 23 octobre 2026 : « pour les graphiques de Comparer, la vue par défaut en 5 minutes, et même dans les séances »)
  — dans les séances, Comparer, la Communauté (le graphique publié et sa vue en grand) et le direct ; on choisit une autre unité
  dans le graphique. `sgTfFin` donne la plus fine qui existe encore (1 min sur 28 jours) : la story de la séance et les Replays
  (`styTf`), une vidéo, gardent le détail de la minute. Bibliothèque Lightweight Charts 4.2.3 (unpkg), heures de Paris :
  réglage « Heure du relevé Tradovate » (`data.tvFuseau`, Paris par défaut).
  Les trades sont dessinés au prix et à la seconde exacts (`sgTradesPrimitive` :
  triangle bleu achat / rouge vente, ligne verte gagnant / rouge perdant).
  L'ancien « Entrées et sorties de la séance » (`rpBloc` du carnet) est retiré.
  **Le graphique refait** (choix de l'utilisateur : « upgrade le design du graphique ») : en-tête à icône (titre, nombre de trades,
  plage horaire), le contrat en pastille neutre, la bande du résumé `.sg-res` (net de la séance, trades longs / shorts, réussite,
  meilleur · pire trade), liseré du haut au ton du net ; bougies pleines `#30D158` / `#FF453A` (le vert et le rouge d'Apple), réticule gris discret — plus d'or.
  **Le graphique se montre dès que la séance est ouverte** (choix de l'utilisateur), au-dessus du dépliant, qui s'appelle
  **« Détail de la séance »** (anciennement « Carnet de la séance ») ; ses bougies ne se chargent que pour une séance ouverte
  (`sgMonterTout` saute les `.day-card` repliées, `jourBascule` le monte à l'ouverture).
  La validation d'un challenge passe par la fenêtre `val-overlay`
  (Financé ou Live, buffer ou non) puis `validerChallenge`.
  **Frais d'activation du financé** : les deux chemins (confirmation en production,
  `val-overlay` à l'essai) ont un champ prérempli d'après le comparateur
  (`activationDe` : formule et taille du challenge ; vide si la formule ne demande
  rien ou si on ne sait pas), modifiable ; un montant > 0 devient une dépense
  « Activation du compte financé » (`validerChallenge`, `o.activation`). Test : `activ.mjs`.
- **Jamais d'identifiant interne affiché** (ACC-88-F) : `nomCompte(a)` /
  `nomDe(id)` ; chaque compte reçoit un nom lisible s'il n'en a pas
  (`assurerNoms`, « Apex 50K », numéroté « #2 » en cas de doublon ; de même le financé né d'une
  validation, si un autre financé porte déjà le nom du challenge).
- **Pas de notion de jour** pour challenges et financés : un compte n'a que les
  séances tradées (`pd.days`, créées par l'import CSV ou la feuille « Saisir ma séance », voir « Les comptes »), aucune
  case prévue d'avance, pas de « Jours restants » ; les cases vides d'autrefois
  sont effacées au chargement (`jourVide`, dans `ensureAccountingShape`) — mais pas
  une séance vide ajoutée à la main d'autrefois (`ajoutee:true`, `adjustDaysCount(1)` ; « + Séance » ouvre maintenant la
  feuille, et l'ancien thème garde ce geste), qui attend son CSV (bouton « CSV de la séance ») ou sa saisie — la feuille
  la reprend d'abord. Une séance nouvelle (relevé ou feuille) **prend sa place dans l'ordre des dates** (`tvAppliquer`,
  `sjEnregistrer` : S1 reste la plus ancienne ; les séances dépliées suivent par `jourPlisSuivre`). Test : `csvjour.mjs`.
  Libellés « Séance N » / « S1 ». Ne pas réintroduire de compte à rebours de jours.
  **Pas de séance le samedi ni le dimanche** (demande de l'utilisateur) : le report de l'équation du risque
  (`eqJourDuCompte`) ne crée plus de séance un jour de week-end (`jourWeekend`, date lue telle quelle), il ne
  s'écrit que dans une séance déjà là ; au chargement, une séance du week-end qui ne porte que ce report
  (« À saisir », seulement ◆ — `jourEquationSeule` : ni P&L, ni trades ce jour-là, ni note, ni capture, ni vocal,
  ni payout) s'efface. Test : `seances.mjs`.
- **Les vocaux des notes de session** (`outils/vocal/vocal.js` et `vocal.css`, préfixe `vx`, état `VX` ; demande de
  l'utilisateur : « pouvoir faire des vocaux pour la description de notre session ») : sous le champ « Notes de
  session » d'une séance (`vxHTML('f', index)` dans `renderDays`) et dans le journal d'un groupe linké
  (`vxHTML('g', date)` dans `lkSeanceHTML`, pour tous ses comptes), « Enregistrer un vocal » (`vxDemarrer`) :
  micro du navigateur (`getUserMedia` + `MediaRecorder`, opus 16 kb/s, **5 min au plus**), point rouge, minuteur,
  niveau de la voix, et **ce qui est dit s'écrit en direct** (`SpeechRecognition`, `fr-FR` ; Chrome, Edge, Safari —
  sinon le vocal est gardé tel quel et le bouton le dit). « Terminer » (`vxTerminer`) : le texte (majuscule, point)
  s'ajoute aux notes (`vxNotes`, recopié dans les comptes linkés de même date), le son va dans la réserve IndexedDB
  du coffre-fort (`vaultPut`, comme les captures : un document Firestore plafonne à 1 Mo) et sa fiche dans la séance :
  `d.vocaux = [{id, ms, at ('AAAA-MM-JJ HH:MM' de Paris), type, size, pk (onde : 40 chiffres 0-9), tx (texte écrit),
  sync}]` ; marque micro dans le résumé de la séance (`.dm.vxk`). « Annuler » ne garde rien ; un flux muet (micro pris
  par la retranscription sur certains téléphones) ne garde que le texte ; la fiche fermée en route termine et garde le
  vocal sur le bon compte. **Lecteur maison** (rien de natif) : lecture / pause, onde qu'on touche ou qu'on règle au
  clavier pour avancer (`vxAller`, `vxTouche`), durée, vitesse ×1 / ×1,5 / ×2, suppression (`vxSupprimer`,
  `jdConfirmer` : le son part, le texte des notes reste). **Copie dans Firestore** (`vocaux/{uid}_{id}`, son en base64,
  ≤ 640 Ko) pour l'écouter sur un autre appareil (`vxRapatrier`) ; tant que la règle ci-dessous n'est pas publiée,
  l'écriture est refusée sans bruit et le vocal reste écoutable sur l'appareil où il a été enregistré (ailleurs : bouton
  éteint, « sur l'appareil où il a été enregistré »). Micro refusé ou absent : fenêtre `jdAlerte`. Test : `vocal.mjs`
  (micro et retranscription simulés ; 1440, 390, 360).
- **Comptes linkés** (`lk*`) : `data.liens = [{id, nom, comptes:[…]}]`, des
  comptes d'une même phase tradés ensemble. Chaque compte garde ses journées et
  son carnet ; un CSV importé **depuis la page du groupe** `view-lien` (`tvImp.lien`)
  va dans chacun (`tvImportValider`, `tvCtxDe`) ; importé depuis la fiche d'un
  membre (ou une de ses séances), il ne touche **que ce compte** (choix de
  l'utilisateur ; l'aperçu le dit). Test : `lienfiche.mjs`. **Effacer les CSV du groupe** (page du groupe) : « ✗ Effacer
  le CSV » sur chaque séance du journal (`lkJourVider` : les trades de cette date quittent chaque
  compte, P&L de la journée à zéro, notes et note sur 10 gardées) et « Vider les carnets du
  groupe » (`lkVider` : trades effacés, P&L inscrit gardé, comme « Vider le carnet » d'une fiche) ;
  fenêtres `jdConfirmer`. Test : `lkvider.mjs` (et 390 844). la note et la note
  sur 10 d'une journée datée se recopient (`lkRecopier`), la page du groupe
  trace une seule équity (somme par date). Un compte n'est que dans un groupe.
  L'assistant « + Ajouter compte » propose de lier les comptes créés
  (`wizLienHTML` : nouveau groupe si N ≥ 2, ou un groupe existant de la phase ;
  une duplication présélectionne le groupe du compte d'origine).
  Sur le tableau de bord, groupés par mois ou semaine, les comptes actifs sont
  dans « En cours » et les validés/cramés au mois de leur issue ; un groupe se
  range de même (« En cours » si un compte est actif, sinon sa dernière issue),
  en tête de sa section, sans espace à part. Replié, c'est une **pile** de
  cartes (cartouche : Déployer, Ouvrir le groupe) ; un clic
  les distribue (`lkDeployer` : onde, vol en 3D) et
  les ramasse (`lkReplier`, bouton « Regrouper » ou en-tête). État gardé dans `localStorage` `jd-lk-deplie` ;
  `html.v2-calme` ou « mouvement réduit » = bascule sans animation.
- Collections de la Communauté :
  - `public/{uid}` — pseudo, avatar 96 px (`av`), stats par jour (`stats.jours`
    : `pay` = le montant des payouts **certifiés** du jour, `pn` = leur nombre, `pnl`, `sv` = le nombre de comptes dont la
    séance du jour est **vérifiée** — voir « Les séances vérifiées » ; `cv` = les challenges validés ce jour-là, comptes réels, au jour
    de `passedAt` ; `stats.pay` / `stats.nPay` de même ; `stats.val` = ses challenges validés depuis le début, `stats.cvSe` = le moins
    de séances tradées pour valider un challenge — le Classement, voir « Le Classement »), `epingles` (ses publications épinglées en
    tête de son mur, trois au plus), `pass` (son Pass de la saison, 23 octobre 2026 : `{s, n, g, l, w:{k, g}, m:{k, g}, d:{k, g}, f, eq,
    dm}` — voir « Le Pass de la Communauté »),
    bio, ville, tags, couverture, firmes, `suivis`, et `geo` = `{la, lo}` arrondis à 0,1° seulement si le membre a choisi
    d'apparaître dans « Autour de moi » ; pour un profil privé : `prive:true`, `autorises` (abonnés acceptés), rien d'autre.
  - `partage/{uid}` — trades par jour (chaînes `t0|t1|ent|sor|sens|qty|net|sec|compte|contrat|fuseau|v`,
    contrat = racine `sgRacine` (MNQ…), fuseau du relevé du trader `P`/`NY`/`C`/`U` ; `v` = `1` quand le trade vient de
    Tradovate par la synchro (absent sinon : les lecteurs d'autrefois s'arrêtent au 11e) ;
    contrat et fuseau manquent dans les anciens partages)
    + réglages `cmp` (apparaître dans Comparer) et `story` (`res`/`masque`/`non`).
  - `prive/{uid}` — profil complet d'un compte privé, lisible par ses abonnés acceptés.
  - `posts/{pid}`, `posts/{pid}/comments/{cid}`, `postImg/{pid}`, `reports/{rid}`. Une publication porte aussi (18 octobre
    2026) `cat` (seance | payout | challenge | macro | micro | analyse), `ni` (son nombre d'images), `g` (le graphique relié
    au compte : `{iso, k, cpt, f, sym, tz, n, net, t:['t0|t1|ent|sor|sens|qty|net|sec'], v}` — `v` = 1 : vérifiée ; il fait aussi son
    replay, voir « L'Instagram du trading »), `sd` (un sondage, 23 octobre 2026 : `{q, o:[deux à quatre réponses], fin}`), `pay` (`{id, f, c, v, d, n,
    cert}`), `chal` (`{id, f, c, d, t, se, v}`), `ev` (une annonce ou une news : `{k, id, t, fr, j, h, pays, imp, pr, pc, v,
    th, gl, urg}`), `rp` (un repartage : `{pid, uid, pseudo, cat}`) ; refusés par les règles, ils partent dans une enveloppe
    au bout du texte (`cmEnvTexte`, après `SF_MARQUE`, lue par `cmEnv`) que **l'ancienne version lit sans se tromper** (elle
    prend ce qui suit la marque pour une séance) : avec une séance, la séance au premier niveau et le reste dans `_v2` ; sans
    séance, `~` puis `{v:2, …}`, qu'elle ne sait pas lire (le texte et l'image seulement, jamais une fausse séance) ; le
    `{v:2, …}` seul des premiers essais se relit. L'enveloppe tient en 1 900 caractères et le texte en garde au moins 400 : trop
    longue, elle laisse d'abord les derniers trades et les repères de la séance (`tr`, `mk`, qu'aucune publication ne montre),
    puis des trades du graphique (`g.n` et `g.net` restent ceux de toute la séance), puis des points de la courbe. Une séance
    publiée porte `s` **et** `g` (depuis le 18 octobre 2026). Les images en plus : `postImg/{pid}_2`, `_3`… (six
    au plus). Le vote d'un membre : `votes.<uid>` = `{l (like), n (sa note d'une séance, 1 à 5), r (repartagée), c (les commentaires
    qu'il a likés : leurs identifiants, 300 au plus), p (sa réponse à un sondage : son index)}` — un seul champ, écrit par `cmVoter` : la règle qui laisse liker une
    publication laisse liker un commentaire, aucune règle de plus. Un commentaire (`posts/{pid}/comments/{cid}`) =
    `{uid, pseudo, texte, cree, re}` — `re` = le commentaire du haut du fil auquel il répond (19 octobre 2026) ; si la règle des
    commentaires limite ses champs, y ajouter `re` : sinon la réponse part avec son enveloppe au bout du texte (`SF_MARQUE` puis
    `{"re":"…"}`, lue par `cmComLire` ; l'ancienne version montre le texte seul). Une publication et un commentaire qui taguent des
    traders portent `men` (leurs identifiants, dix au plus, 23 octobre 2026 ; voir « Taguer un trader »).
  - `mentions/{id}` — `{de, a, pid, cid, t ('post' | 'com'), ps, ex, cree}` : le mot laissé au trader tagué (@Pseudo) ; lu par
    `where('a','==', moi)`, effacé par lui (voir « Règle Firestore des mentions »).
  - `annuaire/{empreinte}` — `{uid, maj}` : l'empreinte SHA-256 de « minotor: » + le numéro au format international, seulement
    si le membre l'a lié dans Explorer (jamais le numéro) ; lue une à une, jamais listée.
  - `direct/{uid}` — le direct d'un trader qui l'a allumé (voir « En direct dans la Communauté ») : `{uid, p, deb, maj, del, sym,
    tr, pos, n, net?, fin}`, ses trades de la synchro déjà sortis depuis plus que le différé ; lu un à un, seulement par ses
    abonnés (acceptés, pour un profil privé).
  - `conversations/{a_b}` — les messages privés (19 octobre 2026, voir « La Communauté en plein écran ») : l'identifiant = les
    deux uid rangés et joints par `_` (`cmmCid`) ; `{membres:[a, b], cree, maj, dernier:{t, uid, cree, p, r}, lu:{uid: ms}, ok:{uid:
    true} (acceptée), masque:{uid: ms}, bloque:{uid: true}, ecrit:{uid: ms} (« écrit… »), noms:{uid: pseudo}}` — chacun n'écrit que
    **sa** clé de chaque carte ; `conversations/{a_b}/messages/{mid}` = `{uid, texte (1 000 caractères au plus), cree, p (une
    publication envoyée : {pid, uid, ps, ex, cat, img})}`, le like d'un message `aime.<uid>`. Lues par
    `where('membres','array-contains', moi)` (aucun index composé) et `orderBy('cree')` pour les messages.
  - Si les règles Firestore refusent un champ nouveau, le code **republie
    sans ce champ** (voir `socPublier` — position, puis les champs facultatifs —, `sfPublier`) : ne pas casser ce repli.

### Règle Firestore attendue pour les profils privés

```
match /prive/{uid} {
  allow write: if request.auth != null && request.auth.uid == uid;
  allow read: if request.auth != null && (request.auth.uid == uid
    || request.auth.uid in get(/databases/$(database)/documents/public/$(uid)).data.autorises);
}
```

### Règle Firestore de l'annuaire (« Trouver vos traders » par numéro, publiée le 18 octobre 2026)

Sans elle, la recherche par numéro et « Lier mon numéro » le disent (« la règle Firestore « annuaire » doit être publiée ») ;
le reste d'Explorer marche. Personne ne prend l'empreinte d'un autre (`update` seulement sur la sienne, 18 octobre 2026) : lier
un numéro déjà lié à un autre compte est refusé, et « Lier mon numéro » le dit (« Ce numéro est déjà lié à un autre compte
Minotor », `exTelLier` relit l'empreinte après le refus).

```
match /annuaire/{h} {
  allow get: if connecte();
  allow list: if false;
  allow create: if connecte() && request.resource.data.uid == request.auth.uid
    && request.resource.data.keys().hasOnly(['uid','maj']);
  allow update: if connecte() && resource.data.uid == request.auth.uid
    && request.resource.data.uid == request.auth.uid
    && request.resource.data.keys().hasOnly(['uid','maj']);
  allow delete: if connecte() && resource.data.uid == request.auth.uid;
}
```
Si la règle de `public/{uid}` limite ses champs, y ajouter `geo` (sinon le profil se republie sans la position).

### Règle Firestore des vocaux (publiée)

```
match /vocaux/{id} {
  allow read, delete: if connecte() && resource.data.uid == request.auth.uid;
  allow create, update: if connecte() && request.resource.data.uid == request.auth.uid;
}
```

### Règle Firestore du direct (« En direct dans la Communauté », publiée le 18 octobre 2026)

Sans elle, allumer le direct le dit tout de suite (une fenêtre, et la feuille « Modifier le profil ») et rien ne part ; le
reste de la Communauté marche. Un abonné lit le direct d'un trader qu'il suit (`suivis` de son propre `public/{uid}`, qu'un
profil privé publie aussi) ; un profil privé, seulement ses abonnés acceptés (`autorises`).
**Le fichier de règles complet publié le 18 octobre 2026** (celui de la console, ces deux règles comprises) a été passé dans
l'émulateur Firestore de Google (le jar `cloud-firestore-emulator` et `@firebase/rules-unit-testing`, installés hors du dépôt,
projet `demo-…`) : 32 scénarios, direct (le propriétaire écrit, un champ en trop refusé ; l'abonné lit, le non-abonné, un membre
sans profil et un visiteur non ; un profil privé : l'abonné accepté lit, les autres non ; lister refusé) et annuaire (lire une
empreinte, jamais lister ; lier et relier la sienne ; prendre celle d'un autre, écrire au nom d'un autre, un champ en trop,
effacer celle d'un autre : refusés). Pour arrêter l'émulateur, son numéro de processus (pas `pkill -f` : le motif tue le shell).

```
match /direct/{uid} {
  allow create, update: if connecte() && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['uid','p','deb','maj','del','sym','tr','pos','n','net','fin']);
  allow delete: if connecte() && request.auth.uid == uid;
  allow read: if connecte() && (request.auth.uid == uid
    || (uid in get(/databases/$(database)/documents/public/$(request.auth.uid)).data.get('suivis', [])
        && (get(/databases/$(database)/documents/public/$(uid)).data.get('prive', false) == false
            || request.auth.uid in get(/databases/$(database)/documents/public/$(uid)).data.get('autorises', []))));
}
```

### Règle Firestore des messages privés (« conversations », publiée le 19 octobre 2026)

Sans elle, la boîte le dit (« La messagerie n'est pas encore ouverte », `CMM.ko = 'regle'`) et rien ne part ; le reste de la
Communauté marche. Seuls les deux membres lisent une conversation et ses messages ; chacun n'écrit que sa clé (`lu`, `ok`,
`masque`, `bloque`, `ecrit`, `noms`) ; on n'écrit plus à qui nous a bloqué ; on ne retire que ses propres messages ; un like ne
touche que `aime.<soi>`. Passée dans l'émulateur Firestore de Google le 19 octobre 2026 (50 scénarios :
`outils/tests/regles/conversations.rules` et `conversations.mjs`, le jar et `@firebase/rules-unit-testing` installés hors du
dépôt). Les trois fonctions vont à côté de `connecte()`, le `match` avec les autres. **Le fichier complet de la console**
(les règles publiées jusque-là, recopiées par l'utilisateur le 19 octobre 2026, plus celles-ci) : `outils/tests/regles/firestore.rules`,
à copier tel quel ; passé dans l'émulateur par `outils/tests/regles/complet.mjs` (78 scénarios : les 50 des conversations et 28
sur les règles d'avant, inchangées — la comparaison avec le fichier de la console ne montre que les deux ajouts ; depuis le 23 octobre
2026, 96 avec les 18 des mentions et du Pass publié : voir « Règle Firestore des mentions » ; depuis le 25 octobre 2026, 131
avec les 35 de la suspension d'un membre : voir « Règle Firestore de la suspension d'un membre »). Une règle à
venir s'ajoute à ce fichier, et ce test avec elle :

```
function convChamps(d) {
  return d.keys().hasOnly(['membres','cree','maj','dernier','lu','ok','masque','bloque','ecrit','noms']);
}
function convSeul(m) {
  return request.resource.data.get(m, {}).keys().hasOnly([request.auth.uid]);
}
function convMienne(m) {
  return request.resource.data.get(m, {}).diff(resource.data.get(m, {})).affectedKeys().hasOnly([request.auth.uid]);
}
match /conversations/{cid} {
  allow get: if connecte() && ((resource == null && request.auth.uid in cid.split('_'))
    || (resource != null && request.auth.uid in resource.data.membres));
  allow list: if connecte() && request.auth.uid in resource.data.membres;
  allow create: if connecte()
    && request.resource.data.membres is list && request.resource.data.membres.size() == 2
    && request.auth.uid in request.resource.data.membres
    && request.resource.data.membres[0] < request.resource.data.membres[1]
    && cid == request.resource.data.membres[0] + '_' + request.resource.data.membres[1]
    && convChamps(request.resource.data)
    && convSeul('lu') && convSeul('ok') && convSeul('masque') && convSeul('bloque') && convSeul('ecrit')
    && request.resource.data.dernier.uid == request.auth.uid;
  allow update: if connecte() && request.auth.uid in resource.data.membres
    && request.resource.data.membres == resource.data.membres
    && request.resource.data.cree == resource.data.cree
    && convChamps(request.resource.data)
    && convMienne('lu') && convMienne('ok') && convMienne('masque') && convMienne('bloque') && convMienne('ecrit') && convMienne('noms')
    && (request.resource.data.get('dernier', null) == resource.data.get('dernier', null)
      || (request.resource.data.dernier.uid == request.auth.uid
        && !resource.data.get('bloque', {}).keys().hasAny(resource.data.membres.removeAll([request.auth.uid]))));
  allow delete: if false;

  match /messages/{mid} {
    function conv() { return get(/databases/$(database)/documents/conversations/$(cid)).data; }
    allow read: if connecte() && request.auth.uid in conv().membres;
    allow create: if connecte() && request.resource.data.uid == request.auth.uid
      && request.auth.uid in conv().membres
      && !conv().get('bloque', {}).keys().hasAny(conv().membres.removeAll([request.auth.uid]))
      && request.resource.data.keys().hasOnly(['uid','texte','cree','p'])
      && request.resource.data.texte is string && request.resource.data.texte.size() <= 1000;
    allow update: if connecte() && request.auth.uid in conv().membres
      && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['aime'])
      && request.resource.data.get('aime', {}).diff(resource.data.get('aime', {})).affectedKeys().hasOnly([request.auth.uid]);
    allow delete: if connecte() && resource.data.uid == request.auth.uid;
  }
}
```

## Les deux modes : Scalping et Swing (`outils/swing/`, demande de l'utilisateur, 16 octobre 2026)

« Minotor est adapté pour les personnes qui font du scalping, c'est parfait ; il faut refaire un dashboard pour le swing, un
bouton en haut du dashboard pour changer de mode. À l'onboarding : swing seul → le dashboard swing ; les deux → les deux
modes ; scalping seul → le dashboard scalping ; tout le monde peut changer de mode. La partie actuelle, qui devient le
scalping, tu ne changes absolument rien. Les sections communes (Empire, Discipline, Objectifs…) restent, mais à l'intérieur
tu adaptes ce qui doit l'être pour le swing. » Puis, le 17 octobre 2026 : « chaque détail du dashboard swing doit être
adapté au swing — la discipline, les comptes, les challenges… même les détails des comptes ; tout doit être changé de A à Z ».
Section par section d'abord, chacune montrée sur l'aperçu de la branche (les comptes, en production le 18 octobre 2026), puis,
le 18 octobre 2026 : « Occupe de finaliser TOUTES les sections pour le swing et déploie direct » — **toutes les sections ont
leur version Swing**, déployées sans aperçu (voir « Toutes les sections en mode Swing » plus bas). La comptabilité est **une
seule, filtrée par mode** (Tout · Scalping · Swing, choix de l'utilisateur) : une position clôturée écrit dans le solde de ses
comptes, jamais dans la comptabilité.
Fichiers : `mode.js` / `mode.css` (le mode, la bascule, la transition, le menu, la palette, Mon profil), `swing.js` /
`swing.css` (le cockpit : moteur, sources, blocs, gestes), `positions.js` (les feuilles et le menu ⋯ des positions),
`adapte.js` (la bibliothèque de la Discipline et l'onboarding en mode Swing), `sw-comptes.js` / `sw-comptes.css` (le mode d'un
compte, les positions dans le solde, Mes comptes en mode Swing), `sw-fiche.js` / `sw-fiche.css` (la fiche d'un compte en mode
Swing), `sw-commun.js` (le socle des sections) et une paire `.js` / `.css` par section : `sw-argent`, `sw-stats`, `sw-kal`,
`sw-obj`, `sw-disc`, `sw-empire`, `sw-trading`, `sw-barre`, `sw-commu`, `sw-firmes`, `sw-ob`, `sw-tour` ; injectés par
`python3 outils/comparateur/injecte.py` (styles avant `responsive.css` : mode, swing, sw-comptes, sw-fiche, puis ceux des
sections dans cet ordre ; code après la vocale : swing, positions, mode, adapte, sw-comptes, sw-fiche, sw-commun, puis les
sections). Rien de natif, aucun `title`, aucune nouvelle fonction Vercel.
- **Le mode** : `data.mode` = `'scalping'` | `'swing'` (absent = Scalping : rien ne change pour qui ne bascule pas) ;
  `data.modes` = les modes déclarés (`jdModesDeStyles(styles)` : Swing seul → `swing` ; Swing et Scalping ou Day trading →
  les deux, le Scalping d'abord ; sinon Scalping). `jdMode()` ; `html.jd-swing` en mode Swing (et seulement avec `html.v2` :
  l'ancien thème n'a qu'un mode). **Le mode Scalping n'a que la bascule en plus** : sans `jd-swing`, tout est comme avant.
- **La bascule** `#jdm`, **dans la barre du haut**, avant la recherche (`.hud-status`, posée par `jdModeMonter`, qui pose aussi
  l'hôte `#sw` après `#acc2` ; choix de l'utilisateur, 17 octobre 2026 : « le bouton mode doit être sur la barre du haut pour ne
  pas tout dérégler en termes de design le dashboard » — l'accueil n'a rien en plus, ne pas la remettre dans la page) : le
  sélecteur segmenté d'Apple (`.jdm-seg`, `role=radiogroup`, 206 × 36 px, 192 × 34 sous 860 px ; pouce `#5C5C61` qui glisse ;
  Scalping au symbole éclair, Swing à la lune ; ← → Début Fin, `jdModeTouche`) ; **au téléphone** (560 px et moins), un bouton
  rond de verre de la taille de la recherche et de la cloche (`.jdm-rond`, au symbole du mode en cours, il passe à l'autre ;
  `aria-label` « Mode Swing. Passer en mode Scalping ») ; sous 380 px, la flèche du menu du compte (`.hud-moi-ch`) laisse sa place.
  `#jdm` porte `data-carre` (le filet des coins de `v12.js` ne l'arrondit pas à 8 px). `jdModeChoisir(m, {focus, sans,
  aller})` écrit le mode (et l'ajoute à `modes`), puis sur l'accueil, sur Mes comptes, sur la fiche d'un compte et sur chaque
  page qui a sa version Swing (`JDM_PAGES` : la Discipline, les Statistiques, le Calendrier, les Objectifs, la comptabilité et
  ses vues, le coffre-fort, l'Empire, la Communauté, le comparateur, Cycles — la page reste et se redessine dans le nouveau
  mode, `jdModePageSur` / `jdModePageRendre`, ou le rendu d'une section, `jdModeRenduSection` → `<préfixe>PageSur` /
  `PageRendre`, `JDM_RENDUS`), ou depuis une autre page avec `aller` (la bascule de la barre : la vue passe au tableau de bord
  du nouveau mode, depuis le Dictionnaire par exemple), en haut de page — joue **« le temps change
  d'échelle »** (`jdModeZoom`, `#jdm-zoom` sous la barre du haut et sa bande : une règle du temps de « 1 s » à « 1 mois »
  glisse sous une fenêtre de verre, de « 5 min » à « 3 j » ou l'inverse, le nom du mode et « la minute » / « la semaine » ;
  1,1 s, la vue nouvelle posée à 0,52 s sous le voile ; seulement `transform` et `opacity`, rien en mouvement réduit ni avec
  `{sans:1}`). `renderHome` enveloppé : en mode Swing il dessine `#sw` (`swRendre`) au lieu du bandeau « Bonjour » et de
  `#acc2` (cachés par `mode.css`) ; revenir au Scalping redessine l'accueil d'avant. `switchView` enveloppé (le mode
  appliqué, `swEntree`, `swQuitter` en quittant l'accueil) ; `jdV2Maj` enveloppé au premier rendu (`jdModeV2Envelopper`).
- **Partout ailleurs** : la palette ⌘K (`jdModePalette`, groupe « Mode » : « Passer en mode Swing / Scalping » ; en Swing,
  « Plan de la semaine », « Ouvrir une position », « Le stress test » ; `ICO_SF` : `eclair` → bolt, `lune` → moon), **Mon
  profil → Préférences** (« Mode du tableau de bord », `#pf-mode`, `jdModeProfil`), le menu (voir « Architecture »).
- **Le cockpit Swing** `#sw` (`data-casse="non"`, au style d'Apple : le verre du site, tuiles grises au symbole blanc,
  sélecteurs segmentés au pouce gris, le vert pour un gain, le rouge pour une perte, l'orange pour ce qui attend, l'or pour la
  seule action principale) — dix blocs (`SW_BLOCS`, chacun ses sources `dep` ; `swBloc` ne redessine que si son HTML change et
  rend le focus par `data-f` ; « Le marché en daily » garde son graphique tant que le marché et ses bougies ne changent pas,
  `swMkPoser`, et garde le focus) :
  1. **Ta semaine** (`#sw-salle`, le pupitre : le mot géant « S42 », le seul de la page) : salut, jour et semaine, « Ta semaine
     en swing », le feu de la semaine en trois lampes (un clic : le plan), « Ouvrir une position » (capsule d'or), « Stress
     test » ; le latent des positions ouvertes en grand, le risque au stop, le réalisé de la semaine et du mois ; puis **la
     semaine en bougies** (`swSemaineHTML` : les vraies bougies daily du marché de référence de lundi à vendredi, à la même
     échelle, la clôture de la semaine d'avant en filet, aujourd'hui éclairé et son cours, la variation, les annonces fortes,
     les résultats, le rollover, le réalisé du jour) et **la porte du week-end** (fermeture le vendredi à 17 h et réouverture
     le dimanche à 18 h de New York, compte à rebours, un week-end sur dix, les positions exposées).
  2. **Ton plan de la semaine** (`#sw-plan`) : **ta forme d'abord** (En forme · Pas au top · Pas en état, trois piles,
     `data.swing.plans[semaine].forme`), le feu (lampes, « Taille normale / Demi-taille / Aucune nouvelle position », l'anneau
     du score sur 10) et **six voyants** (`swLectures`, le pourquoi dans la bulle) : **Volatilité** (indice du marché — VXN
     agité dès 22, extrême dès 30 ; VIX 19 / 26 — et ATR 14 j ÷ ATR 50 j, 1,2 / 1,6 ; « Calme » sous 16 et 0,9), **Calendrier**
     des cinq prochaines séances (la Fed pèse 2, une autre annonce forte 1, deux résultats de poids lourds 1 : chargée dès 3,
     quelques annonces dès 1), **Le week-end** (le stop le plus exposé face aux gaps de son marché : sous le gap d'un week-end
     sur dix = exposé, sous un sur trente-trois = à surveiller ; une position sans stop = exposé), **Tes comptes** (le risque au
     stop de chaque compte face à son drawdown restant, `ddEtat` : à surveiller dès 25 %, contre toi dès 50 %), **Règles des
     firmes** (une position gardée la nuit sur un compte qui demande d'être à plat = hors règle ; ouverte aujourd'hui = « À plat
     ce soir ») et **Tendance de fond** (le cours face aux moyennes 20 / 50 / 200 j : une indication, hors de la note). **Le
     feu** (`swFeu`) : cinq voyants notés 0 / 1 / 2 ramenés sur 10 ; vert dès 8 sans aucun zéro, stop sous 4 ou dès deux zéros,
     sinon prudence ; il attend ta forme ; pas au top = prudence au mieux, pas en état = stop. **Le risque par position**
     (`swRisqueMax`) : 20 % du drawdown restant (`pref.risque`), la moitié en prudence, rien au stop. « Poser mon plan »
     (`swPlanPoser`) garde le feu, le score et les voyants (`plans[semaine] = {forme, feu, s, posee, jour, lect}`) et coche la
     règle « Plan de la semaine posé » de la Discipline si elle existe (`swCocherDiscipline`).
  3. **Tes positions** (`#sw-pos`) : une carte par position ouverte (`swPosCarteHTML` : l'actif, le sens, la taille, les
     comptes et leurs logos — ou « Hors compte Minotor » —, **l'échelle de prix** `swEchelleHTML` : stop, entrée, cibles et
     cours sur une piste, la part entre l'entrée et le cours en vert ou en rouge, les crans de R, les étiquettes qui se
     chevaucheraient s'effacent ; latent et R, cours — « estimé en direct » ou différé —, risque au stop et sa part du DD,
     **ce qui l'attend** `swAlertes` — la règle de la firme, une pastille par firme, « Hors règle · Apex Trader Funding (2
     comptes) » ou « À plat à 22:59 » et son compte à rebours (en orange : un avertissement, jamais le rouge d'une perte) ; la prochaine annonce forte ; le rollover ; les résultats des
     poids lourds pour le Nasdaq ; sans stop —, la thèse et son invalidation, « Déplacer le stop », « Clôturer », ⋯).
  4. **Le stress test** (`#sw-stress`) : le curseur (`role=slider`, de −10 à +10 %, flèches ±0,1, Maj ±1, Page ↑ ↓ ±1, Début,
     Fin, souris et doigt sur la piste) part d'**un week-end sur dix du côté qui te coûte** (le signe du delta de tes
     positions, `swDelta`) ; les repères du passé (`swReperes` : pire week-end, un week-end sur dix, une semaine sur dix, pire
     semaine, un jour sur dix, pire jour de l'année, aucun mouvement) ; **Gap** (le stop est sauté : la sortie au prix
     d'ouverture) ou **Continu** (le stop tient, la dernière cible est prise) ; chaque actif bouge du même pourcentage ; tes
     comptes (`swComptesSous` : drawdown restant avant → après, « Cramé » à zéro, « Au bord » sous 10 %, la perte max du jour
     atteinte) et tes positions (stop sauté, exécuté, cible prise).
  5. **Les 30 prochains jours** (`#sw-cal`, `role=grid`, flèches d'un jour à l'autre) : les semaines de bourse de lundi à
     vendredi jusqu'à dans 30 jours — les annonces américaines fortes (Forex Factory pour les semaines qu'il publie, sinon
     `MACRO_CAL` : CPI, PPI, NFP à 8 h 30 et la Fed à 14 h de New York, ramenées à Paris), les décisions de la Fed
     (`SW_FOMC` et `api/taux`, avec la probabilité des contrats fed funds), les résultats des huit poids lourds, les OPEX et
     les « quatre sorcières », l'échéance et **le rollover des indices** (`swTrimestres` : le troisième vendredi, la veille s'il
     est férié ; le rollover huit jours plus tôt), la fin du contrat du pétrole et le premier avis de l'or s'ils sont tradés, les
     fériés et demi-séances (`SW_FERIES`, `SW_DEMI`), les fins de mois.
  6. **Le marché en daily** (`#sw-mk`) : NQ · ES · YM · RTY · CL · GC (`SW_MK`), six mois de bougies (Lightweight Charts,
     moyennes 20 / 50 / 200 j, le haut et le bas de la semaine d'avant, légende qui suit le réticule) et sept faits (le cours,
     l'ATR 14 j, le range de la semaine face à l'ATR hebdo, la semaine et le mois d'avant, le plus haut sur un an, les
     moyennes). Le marché choisi devient le marché de référence de tout le cockpit (`SW.ui.mk`, `swMarche` : sinon celui des
     positions, de ta stratégie de l'équation, de l'onboarding, le NQ).
  7. **Les week-ends** (`#sw-we`) : la répartition des gaps du dimanche soir face à la clôture du vendredi (cinq ans de
     bougies hebdo, de −2,5 à +2,5 %), tes stops posés dessus, la moitié, un sur dix, le pire, le plus fort ; **les lundis qui
     suivent une échéance trimestrielle sont écartés** (`swLundiRoll` : la série continue de Yahoo y change de contrat, un faux
     gap de 1 à 3 %), le pétrole et l'or n'ont pas de statistique de week-end (un contrat par mois).
  8. **La saison** (`#sw-sais`) : la médiane de chaque mois sur dix ans de l'indice et ses années en hausse ; le mois en cours
     n'est pas compté.
  9. **Où swinguer** (`#sw-regles`) : tes comptes par firme et **ce que leur formule dit de la nuit, d'après le comparateur**
     (`swNuitDe(a)` → `mtRegles(a).sw` → `cpfSwingCompte` : la formule du compte, sinon ce que disent toutes celles de sa firme ;
     18 octobre 2026, avec le mode swing du comparateur) — la firme « Garde la nuit et le week-end » (Phidias Premium,
     DayTraders.com, Elite Trader Funding), « Garde la nuit · à plat le vendredi à 22:50 » (The5ers), sinon « À plat chaque soir
     à … » (`mtRegles` / `mtFlat(F, now, sw)` du Mode Trading) ; un compte dont la formule garde la nuit dit « Premium : nuit
     et week-end » à la place de l'interrupteur ; les autres ont **« Ce compte l'autorise »** (`data.swing.overnight[k]`,
     `swNuit`) : sa règle ne signale plus rien. **La règle d'une position** (`swRegle`) : en règle sur une formule qui garde la
     nuit et le week-end ; la nuit sans le week-end, hors règle si elle a passé un flat du vendredi (`swFlatsVen`) ; sinon le
     flat de chaque soir. Quand tes comptes sont tous chez des firmes qui ferment chaque soir : la phrase, et « Les prop firms
     qui gardent la nuit » (`swReglesCpfHTML` : les firmes de futures par leur nom, puis « N de forex et de CFD · N de crypto » ;
     `swVoirCpf` : le comparateur en mode swing). La carte et la fiche d'un compte en
     Swing le disent aussi (`swcEtat` : `nuitF` d'après la formule, `nuitM` à la main, `ven` ; « D'après sa formule » dans « Le
     compte » de la fiche).
  10. **Ton journal swing** (`#sw-jr`) : la frise des positions sur douze semaines, réussite, R moyen, total, tenue moyenne, les
     clôturées (page de calendrier, entrée → sortie, motif, $ et R ; ⋯ : Rouvrir, Supprimer).
- **Les feuilles** (`positions.js`, `#sw-f`, une feuille d'Apple, dialogue modal, focus gardé, en bas d'écran au téléphone ;
  Échap ou × avec des changements → `jdConfirmer` ; ⌘ / Ctrl + Entrée enregistre) : **ouvrir / modifier une position**
  (l'actif en tuiles — `SW_CT` : NQ, MNQ, ES, MES, YM, MYM, RTY, M2K, CL, MCL, GC, MGC, et « Autre » : un symbole Yahoo, son
  nom, la valeur d'un point —, le sens, les contrats par compte, les comptes et les groupes linkés, l'entrée — « Au cours » —,
  la date et l'heure de Paris, le stop, trois cibles, la thèse, l'invalidation ; **à mesure** : la distance du stop en points
  et en ATR, le risque par compte et sa part du drawdown du compte le plus exposé, le R de chaque cible, **la taille que permet
  ton plan de la semaine** et « Prendre N » ; refus : entrée manquante, stop ou cible du mauvais côté, date future),
  **déplacer le stop** (« Au point mort », l'historique ; `stop0` garde le R de départ), **clôturer** (prix au cours, date,
  heure, motif — cible, stop, thèse invalidée, à la main —, le résultat en $ et en R). Le menu ⋯ (`#sw-menu`, `role=menu`,
  flèches, Échap rend le focus) : Modifier, Déplacer le stop, Clôturer, Supprimer (`jdConfirmer`) ; il se range quand la page
  défile vraiment (6 px depuis son ouverture, `SWF.menuXY` : l'ancrage du navigateur, qui réajuste la page d'une fraction de
  pixel quand un bloc au-dessus se redessine, le refermait à peine ouvert — bug trouvé le 18 octobre 2026, test `swcomptes.mjs`
  sous charge).
- **Les données** : `data.swing = {v:1, positions, plans, pref:{sym, risque}, overnight}` ; une position `{id, sym, (y, nom, pv
  pour un autre actif), sens, qty (par compte), comptes, entree, date, heure, stop, stop0, cibles, these, invalid, cree, maj,
  stops:[{t, v}], ferme:{prix, date, heure, motif}}`. Lu sans rien écrire (`swS`) ; écrit par `swEcrire` (puis `swcSync`, qui
  remet les séances swing des comptes d'accord, puis `saveUserData`). Le mode d'un compte : `acc.mode` (voir plus bas).
- **Les sources** (celles du Mode Trading et de la bibliothèque, aucune nouvelle) : `api/serie` (un an de bougies daily du
  contrat continu, cinq ans de bougies hebdo, dix ans de mois de l'indice ; `spark` pour un autre actif), `api/marche`
  (`q=cotes` toutes les 30 s ; `q=direct`, le direct estimé du NQ, de l'ES et du Dow pendant la séance de Wall Street, s'il y a
  une position dessus — « estimé en direct » seulement lu il y a moins de 30 s : `S.ok` = la dernière lecture réussie, une
  relecture qui échoue ne le rajeunit pas, `swCoursCt` ; `q=resultats`), `api/agenda`, `api/taux q=fed`. Chaque source
  (`swSrc`) : `{d, t (dernière tentative), ok (dernière réussite), err, att}`. Les calculs d'un relevé sont gardés avec lui
  (`SW_MEMO`, une WeakMap : `swDaily`, `swHebdo`, `swSaison`) — sans elle, chaque bloc refaisait les bougies (l'heure de New
  York par `Intl`), 200 ms à chaque redessin. Chaque seconde (`swTic`) : les comptes à rebours ; les cours toutes les 30 s ;
  tout, toutes les 10 minutes et à minuit.
- **Les sections communes en mode Swing** (`adapte.js` ; le mode Scalping ne voit rien de tout cela) : **la Discipline**
  (« Configurer » montre la bibliothèque du swing, `DSC_BIBLIO_SWING` : Routine — Plan de la semaine posé, Revue du week-end
  faite, Journal de trading rempli —, Positions — Stop posé à l'entrée, Plan écrit avant d'entrer, Pas de moyenne à la baisse,
  Risque par position limité —, Les nuits et les week-ends — À plat selon les règles de ma firme, Positions protégées avant une
  annonce majeure, Exposition du week-end choisie —, Clip size, Mental — Pas de micro-gestion, Laisser courir jusqu'au plan ;
  une règle ajoutée en mode Swing porte `mode:'swing'` et n'entre pas dans la checklist du soir du mode Scalping, `riskItems` ;
  les règles d'avant, sans mode, restent dans les deux), **l'onboarding** (sous « Ton style », `obModeNote` dit le tableau de
  bord qu'il aura ; `obEcrire` écrit `mode` et `modes` — rien si l'étape est passée — ; l'arrivée le redit ; un trader qui ne
  fait que du swing reçoit la routine et le mental du swing, `obBiblio`), **le dictionnaire** (cinq termes, `m:'swing'` →
  « Le cockpit Swing » : gap du week-end, stress test, OPEX, saisonnalité, thèse et invalidation ; leurs formes au survol).
  Les comptes : voir « Les comptes en mode Swing » ; toutes les autres sections : voir « Toutes les sections en mode Swing ».
  **Le comparateur** ne montre en mode Swing que les formules qui gardent la nuit (voir « Le mode swing » du comparateur), lues
  pour le swing par `sw-firmes.js`, et se redessine sur place quand on change de mode (`jdModePageSur` / `jdModePageRendre`).
- **À valider avec l'utilisateur** (valeurs de départ) : les seuils des voyants et du feu (vert dès 8 / 10 sans zéro, stop sous 4
  ou dès deux zéros), le risque par position (20 % du drawdown restant, la moitié en prudence), la lecture des règles des firmes
  (la nuit de la formule du compte, sinon l'heure de flat du comparateur ; « Ce compte l'autorise »), le marquage `mode:'swing'`
  des règles de la Discipline, la bibliothèque du swing, les minutages de la transition.
- **Le style** : comme l'équation du risque, le mot d'un voyant reste blanc et sa pastille dit l'état (`.sw-vo-e`, exemptée dans
  `apple.mjs` comme `.eq-vo-e`) ; « Hors règle » et « gardée la nuit » en orange (un avertissement) ; sur l'échelle d'une position,
  le cours en étiquette pleine verte ou rouge au chiffre blanc (`.sw-ld-p`, comme `.cpt-tg` dans `vert.mjs`) et son repère en gris ;
  les barres de la saison et des week-ends sont fines (22 px au plus, 60 % de leur colonne) ; l'interrupteur `.sw-sw` dessine sa
  piste par `::before` (44 px de haut au téléphone).
- Test : `swing.mjs` (1440 900, 1280 800, 390 844, 360 740 ; relevés réels `sw-releve.json` du 16 octobre 2026, horloge du
  vendredi 16 octobre à 15:20 de Paris, trader de démonstration de `swdemo.mjs`) ; le style : `apple.mjs` et `vert.mjs` avec
  `seul=swing`.

### Les comptes en mode Swing (`outils/swing/sw-comptes.*`, `sw-fiche.*`, 17 octobre 2026, en production le 18 octobre 2026)

Choix de l'utilisateur : **« au choix, compte par compte »** — un compte se trade en Scalping, en Swing ou dans les deux ; un
compte des deux modes apparaît des deux côtés, et son solde compte ses séances et ses positions. Le mode Scalping ne change
pas, sauf deux choses : Mes comptes y cache les comptes réglés « Swing » seulement, et ses analyses ne comptent pas les séances
swing (voir plus bas).
- **Le mode d'un compte** (`jdCompteMode(k)`) : `acc.mode` = `'scalping'` | `'swing'` | `'deux'` ; absent : `'deux'` si une
  position du carnet swing le nomme (`swcPortes`), sinon `'scalping'` (un compte d'avant reste où il était).
  `jdCompteDuMode(k, mode)` filtre Mes comptes. Il se règle :
  - dans « Mode du compte » du menu ⋯ d'une carte (`swcChoixOuvrir(k)`) ;
  - dans « Tes comptes en swing » du pupitre : la feuille `#sw-f` de type `comptes` (`swcChoixHTML` / `swcChoixOk`), un
    sélecteur segmenté Scalping · Les deux · Swing par compte, rangés par phase, les comptes terminés derrière un
    interrupteur, « N comptes en swing », Enregistrer ;
  - dans « Le compte » de la fiche (en Swing ; en Scalping, `#swd-mode-sc` pour un membre qui a le Swing).
  - Un compte créé en mode Swing naît `'swing'` (`createAccountFromWizard` enveloppé).
  - À l'onboarding (`obEcrire`) : Swing seul → `'swing'` ; Swing et un style de la journée → `'deux'`.
  - Une position ouverte sur un compte `'scalping'` le passe en `'deux'`. Dans la feuille d'une position, les comptes du swing
    d'abord, ceux du scalping derrière « Tes comptes en scalping ».
- **Les positions clôturées comptent dans le solde** (`swcSync(d)`, appelé par `swEcrire` et au chargement par
  `swcSyncCharge`, écriture muette) : chaque compte d'une position clôturée reçoit son net dans **une séance swing par compte et
  par date de clôture** (`pd.days` de sa phase : `{pl, status, date, sw:{v:1, pos:[{id, sym, sens, qty, e, s, de, h, m, brut,
  frais, net}]}}`), rangée à sa date après les séances de scalping du même jour.
  - Net = brut − frais (`swcFrais` : le barème des commissions de la firme, `tvTauxB(tvBaremeDe(a))`, aller-retour par
    contrat ; 0 pour un autre actif).
  - Idempotent (`swcCanon`) : rouvrir ou supprimer une position la retire, changer sa date la déplace, une séance de scalping
    ne bouge jamais.
  - Le solde, le drawdown EOD, l'objectif, le cycle de payout et les jours de la firme la comptent d'eux-mêmes (le grand
    chiffre et le solde d'une carte, `cptEtat`, dans les deux modes) ; **la comptabilité, jamais**.
  - **En mode Scalping, les analyses ne la comptent pas** (18 octobre 2026 : une séance swing n'est pas une séance de
    scalping) : les Statistiques, l'Empire et le monde (`statsCalc` saute `j.sw` hors du mode Swing ; `st2Dll`, `st2SemCalc`),
    le calendrier (`kalJours`), « Tes séances » de l'accueil (`a2Donnees`), l'équation (`eqJournees` et ses journées), les jours
    publiés dans la Communauté (`socJours(d, {sansSwing:true})` de `sfJoursMoi` et du rail). En mode Swing, chaque section lit
    les positions elles-mêmes (`swgFermees`, voir « Toutes les sections en mode Swing »), et `statsCalc` compte tout. Test :
    `swsections.mjs`.
  - **Rien du scalping n'y écrit** : chaque recherche d'une séance par sa date saute les séances swing (`tvViser`,
    `tvBaremeSuivre`, `lkJour`, `sjJourDe`, `eqJourDuCompte` et le dé-report de l'équation, `mtPlan` de l'assistant) — un CSV,
    une saisie à la main, le report de l'équation ou la note d'un groupe linké vont toujours dans une séance de scalping.
  - **Une date compte une fois** pour les jours des règles des firmes : `prParDate` réunit la séance swing et la séance de
    scalping d'un même jour (`fundedCycle`, `challengeCycle`).
- **Mes comptes en Swing** (`cptRendre` → `swcSalle`, `cptCarteHTML` → `swcCarteHTML`, `swcLigneTabHTML`, `SWC_COLS`) :
  - le pupitre : « Tes challenges en swing » ; le réalisé (les payouts d'un financé), le latent dessous ; « Ouvrir une
    position » (capsule d'or), « Ajouter un compte », « Tes comptes en swing » ; la course ; cinq instruments (positions, latent,
    risque au stop — la part du drawdown restant du compte le plus exposé —, le week-end, la nuit « Hors règle » ou la réussite).
    Sans compte en swing : « Quels comptes trades-tu en swing ? ». Au téléphone, l'action d'or sur toute la largeur ;
  - **la carte** (toujours 320 × 599, les blocs de la carte de scalping) : le bandeau (mode boss, « Hors règle » en orange,
    « N positions », « À plat », « Prêt ») ; la médaille et le grand chiffre ; le latent dans la bulle du solde ; le graphique
    « cours et volume » par jour (« Jour N », « N jours ») avec **le latent en pointillé gris** (un pointillé n'est jamais vert ni
    rouge) et sa pastille grise (`o.lat` de `cptCourbeHTML`) ; trois instruments (Reste, Latent, Risque au stop ; un compte terminé : Positions, R moyen, Durée) ; la
    ligne des jours de la firme ou de la nuit ; les positions ouvertes en pastilles (le sens en gris), sinon le code-barres des
    nets ; l'action « Ouvrir une position » (`swcPosition(k)` : la feuille, ce compte coché) ;
  - la liste : Latent, Positions « N · M », Risque au stop ;
  - le menu ⋯ : « Ouvrir une position » à la place de « Saisir ma séance », et « Mode du compte » ;
  - les cours toutes les 30 s (`swcCharger`) ne redessinent que les cartes qui changent (`swcMajCartes`, jamais celle qui a
    le focus) ; écrire une position redessine la page ou la fiche (`swMaj` enveloppé → `swcApres`).
- **La fiche en Swing** (`sw-fiche.js` : `swdHeroHTML`, `swdPoser`, `swdApres`) :
  - le pupitre : « Ouvrir une position » (capsule d'or), le solde « avec le latent $X », les instruments de la carte, le
    parcours, la règle de la firme, puis la nuit, le week-end et le drawdown avec le latent en pastilles (`swdNuitPucesHTML`) ;
  - le sommaire (`cpdNavItems` enveloppé) : Positions · Journal · Payouts (financé) · Analyse · Le compte ; « + Position » ;
  - **Tes positions** (`#swd-pos`) : les cartes du cockpit et tous leurs gestes — **les styles du cockpit valent pour
    `:is(#sw,.swd)`** (`swing.css`) ; une position copiée sur plusieurs comptes y montre **la part de ce compte** (« Latent ·
    ce compte », « Risque · ce compte » — « ce compte » se tait sur une carte étroite —, la part de son drawdown et le total
    « en tout » : `swPosCarteHTML(p, now, k)`, la carte `#swd-p-…` ; le cockpit garde le total) ; une note pour un compte des deux modes ;
  - **Ton journal** (`#swd-jr`) : une ligne par position clôturée (date, actif, sens, motif, R, net du compte), 10 puis
    « Voir les N plus anciennes », ⋯ : Rouvrir, Supprimer ;
  - les Payouts d'un financé, inchangés ;
  - l'analyse en trois onglets, Courbe · Calendrier · Positions (`CPD_ANA_SW`, gardés dans `jd-cpd-ana-sw` ; les mots du
    jour, `cpdMots` : « J3 », « 4 jours », « Jours verts ») ; **Tes positions en chiffres** (`#swd-st` : réussite en anneau, R
    moyen, par position, profit factor, tenue, meilleure, pire, frais payés, long · short, par actif) ; un clic sur un jour de
    la courbe ou du calendrier allume sa ligne du journal (`cptAllerSeance` enveloppé) ;
  - dans « Le compte » : **la nuit et le mode** (`#swd-nuit` : « Ce compte l'autorise », `data.swing.overnight`, et le mode) ;
  - les séances de scalping, le carnet et « Saisir ma séance » attendent le mode Scalping (cachés par `.swd-on`).
  - **En Scalping**, une séance swing du journal se lit sans se modifier (`swdSeanceSwing` : ses positions, « Passer en mode
    Swing ») ; la fiche ne change pas autrement.
- Test : `swcomptes.mjs` (1440 900, 390 844, 360 740 ; le trader de démonstration de `swdemo.mjs`) ; le style : `apple.mjs` et
  `vert.mjs` avec `seul=swing` (« swing comptes », « swing fiche », « swing financé », « swing choix »).

### Toutes les sections en mode Swing (`outils/swing/sw-*.js`, 18 octobre 2026)

Demande de l'utilisateur : « Occupe de finaliser TOUTES les sections pour le swing et déploie direct » (cette fois sans aperçu :
déployé directement). Chaque section a sa version Swing, dans son propre fichier de `outils/swing/` (chargé après tous les
modules : il enveloppe leurs fonctions, comme `adapte.js`) ; **le mode Scalping ne change pas** — tout est conditionné par
`jdMode()==='swing'` (ou `html.jd-swing`), et les tests d'avant de chaque module passent tels quels — sauf une chose voulue : ses
analyses ne comptent plus les séances swing des comptes (voir « Les comptes en mode Swing »).
- **Le socle commun** (`sw-commun.js`) : `jdASwing(d)` (le membre a-t-il le swing : son mode, ses modes, un compte Swing ou des
  deux, une position) ; **le mode d'une ligne de la comptabilité** `jdLigneMode(row, X)` (`X = jdIndexComptes(d)`) : la ligne suit
  le compte qu'elle nomme (`row.account`, ou les comptes d'un payout groupé `row.comptes`) — un compte des deux modes la met dans
  les deux (`'deux'`) ; sans compte, `row.mode` (`'scalping'` | `'swing'`, posé quand on l'ajoute en mode Swing ou dans sa
  feuille) ; sinon le côté de tous les comptes du membre s'ils sont tous du même ; sinon `null` (« d'aucun mode » : dans Tout
  seulement) ; `jdFiltreLignes(mode, d)` en fait un filtre (`f.sans` compte les lignes d'aucun mode écartées) ; **les positions
  clôturées** `swgFermees(d, {de, a, k})` (une ligne par position : son net = la somme de ses comptes, brut moins les commissions
  de la firme `swcRes`, une position hors compte son brut ; son R, sa tenue en nuits, ses week-ends `swgWe`, sa sortie, ses stops
  déplacés, son risque de départ) ; `swgParJour(L)` (le net, le nombre et les R par date de clôture) ; `swgBilan(L)` (réussite —
  une gagnante = un net positif —, espérance en R, gain et perte moyens en R, l'équilibre 1 ÷ (1 + gain moyen ÷ perte moyenne),
  profit factor, meilleure, pire, tenue moyenne, week-ends) : les mêmes chiffres partout.
- **La bascule redessine la section sur place** (`JDM_PAGES` de `mode.js` : la Discipline, les Statistiques, le Calendrier, les
  Objectifs, la comptabilité, le coffre, l'Empire, la Communauté, le comparateur, Cycles — en plus de Mes comptes et de la
  fiche) ; depuis une page sans version swing (le Dictionnaire…), elle mène au tableau de bord du nouveau mode.
- **Le trader de démonstration enrichi** (`outils/tests/swdemo2.mjs`, `SW_PLUS`, évalué après `SW_DONNEES`) : les modes des
  comptes (les Apex « Les deux », le Topstep et le TPT « Swing »), trois comptes de plus (Tradeify 50K financé Swing, Lucid 50K
  Scalping, MFF 50K financé Scalping), seize positions clôturées du 3 août au 14 octobre 2026, neuf dépenses (une d'aucun mode,
  une écrite `mode:'swing'`) et trois payouts.
- **L'argent : la comptabilité, le bilan, le coffre-fort** (`sw-argent.js` / `sw-argent.css`, préfixe `swa`, état `SWA` ; choix de
  l'utilisateur : « une seule comptabilité, filtrée par mode (Tout · Scalping · Swing) ; une position clôturée écrit dans le
  solde de ses comptes, jamais dans la comptabilité »). Pour un membre qui a le swing (`jdASwing`), dans le nouveau design
  seulement ; **un membre sans swing voit exactement l'ancienne page** (le même HTML, contrôlé par le test).
  - **Le filtre** : le sélecteur segmenté d'Apple « Tout · Scalping · Swing » (`swaSegHTML`, `.swa-seg`, `role=radiogroup`, ←
    → Début Fin, le focus suit ; `swaSegTouche`, `swaChoisir`) dans la barre de la comptabilité, juste après la vue (au
    téléphone sur sa ligne, 40 px). **Swing par défaut en mode Swing, Tout en mode Scalping** ; le choix est retenu pour chaque
    mode et chaque page (`swaFiltre(page)`, `SWA.ch = {cpta:{scalping, swing}, coffre:{…}}`, `localStorage` `jd-swa`).
  - **Il filtre toute la page** par la règle de `jdFiltreLignes` : le temps d'un rendu (`swaDans`), `acctData()` ne rend que
    les lignes du mode (`swaVue` : les mêmes objets, filtrés) ; la vue d'ensemble, Mois par mois et le Journal (mois et totaux,
    sommaire, recherche, menu des firmes, CSV) se dessinent comme si la comptabilité n'avait qu'elles (`cptaVue`, `cpJournal`,
    `cpCsv`, `cpjFirmeMenu` enveloppés) ; **la feuille d'une ligne et le statut lu sur un compte lisent toujours toutes les
    lignes** (`swaHors` : `cpjRow`, `cpjLotRows`, `cpIssue`) ; « Ajoute tes dépenses passées » et « Depuis mes comptes » ne
    proposent que les comptes du mode (`cpaComptesSansAchat` enveloppé).
  - **Les lignes sans mode** : une note discrète sous la barre (`swaSansHTML` : « 1 ligne sans compte n'est que dans « Tout » »)
    et « La voir » (`swaSansVoir`) : le journal sur elles seules (`SWA.sansMode`), une puce « Sans mode » qui se retire d'un
    clic (`swaSansFin`).
  - **La feuille « Modifier »** (`cpjFeuilleHTML` enveloppé, `swaModeLiHTML`) : un groupe « Mode » à la fin — en lecture seule
    quand la ligne nomme un compte suivi (« Swing · suit le compte Topstep 100K »), sinon **Scalping · Swing · Aucun**
    (`.swa-mseg`, ce que le choix fait : `swaOuVa`), un champ de la copie (`CPJ_CH` gagne `mode`) écrit par « Enregistrer »
    (`row.mode`, effacé pour « Aucun ») ; abandon confirmé.
  - **Une ligne ajoutée en mode Swing** qui ne nomme aucun compte suivi reçoit `mode:'swing'` (`swaMarquer`, après
    `cpaEnregistrer` et `docToPayout`) ; en mode Scalping rien n'est écrit.
  - **Le bilan** : un choix « Mode » sous la période (`.cpb-seg.swa-cpb`, `swaBilanMode`, par défaut le filtre de la
    comptabilité) ; le document ne garde que les lignes du mode et les justificatifs qui vont avec (`swaDocsDuMode`) et le dit
    (« Année 2026 · Swing ») ; les CSV d'un mode le disent dans leur nom (`swaNomFichier`).
  - **Le coffre-fort** (`vtRendre`, `vtDonnees`, `vcChallenges` enveloppés) : la même barre en tête de `#vt-host` (son propre
    choix, « 2 payouts sur 3 ») ; le trésor, les 12 mois, la vitrine (payouts et challenges validés du mode) et les
    compartiments suivent (`swaVtFiltrer`) ; **les justificatifs restent tous**, « justifiés x / y » ne compte que les payouts
    du mode.
  - La bascule de mode redessine ces pages sur place, le journal reste le journal (`swaPageSur`, `swaPageRendre`, appelés par
    `jdModeRenduSection` de `mode.js`). Données : `row.mode` (`'scalping'` | `'swing'`), facultatif, seulement sur une ligne qui
    ne nomme aucun compte suivi ; les fonctions d'origine sont gardées dans `SWA_O`. Test : `swargent.mjs` (1440 900, 390 844,
    360 740) ; le style : `apple.mjs` / `vert.mjs` avec `seul=swing compta,swing bilan,swing coffre`.
- **Les Statistiques** (`sw-stats.js` / `sw-stats.css`, préfixe `sws`, état `SWS` gardé dans `localStorage` `jd-sws` : période,
  filtre, rubrique, pas de la courbe, détails) : en mode Swing, **les statistiques de tes positions**, dans l'hôte `#sws`
  (`data-casse="non"`) dessiné à la place de `#st2` (caché, `hidden`, jamais détruit ; `renderStats` enveloppé : en Scalping,
  `#sws` se cache et `#st2` se redessine tel quel).
  - **La matière** est celle des Statistiques du scalping : les classes `st2-…` et leurs aides (bulles dans `SWS_TIPS` le temps du
    rendu, `swsAvecTips`) ; chaque règle des feuilles `<style>` qui nomme `#st2` est recopiée une fois pour `#sws` (`swsStyles` /
    `swsCloner`, une feuille `style[data-sws]` juste avant la sienne ; sur le texte des feuilles, environ 20 ms à la première visite
    — ne jamais écrire `#st2` dans un `:not()`).
  - **Les chiffres** : `swgFermees` / `swgBilan` (l'argent additionne les comptes d'une position ; le R et la réussite la comptent
    une fois). **La barre collante** : la période (30 jours · Ce mois · 3 mois · Cette année · Depuis le début, sur la date de
    clôture, comparée à sa jumelle), le filtre des comptes (`#sws-cf` → `#sws-pop.jd-cf-pop`, `role=listbox` : tous tes comptes,
    les comptes du swing rangés par phase, « Hors compte Minotor » ; feuille en bas d'écran au téléphone), « Mes positions · Le
    marché » à côté du titre, et **le sommaire** : comme « Mes trades », une seule page qui défile (`SWS_SOMM` : L'essentiel et les
    six rubriques ; `swsAller`, `swsSuivre`, le pouce qui suit la lecture ; plus d'onglets, 25 octobre 2026).
  - **L'essentiel** (`#sws-verdict`) : le net réalisé et son écart à la jumelle, la courbe du cumul position après position (la
    jumelle en tirets gris, viseur) et une barre pleine par position ; l'espérance en R, le profit factor, la réussite face à
    l'équilibre (anneau d'Activité), le plus gros recul et les positions pour le rattraper. **Le coach** (`swsCoach`) : « À faire à
    ta prochaine position » (la fuite la plus chère : sans stop, laisser courir, stops déplacés, week-ends, plan écrit, sens,
    actif, jour d'entrée) et « Ajouter à ma Discipline » (`swsRegle`, `jdConfirmer` : la règle de `DSC_BIBLIO_SWING` dans
    `risk.regles` avec `mode:'swing'`, une fois — la seule action dorée) ; « À garder ».
  - **Les rubriques** : Résultat (courbe par position, semaine ou mois ; distribution des R ; régularité semaine par semaine ;
    meilleure et pire), **Argent réel** (`swsRubArgent`, la rubrique de « Mes trades » — voir plus bas — sur les lignes de la
    comptabilité du swing, `staFiltreMode(d,'swing')`, et sur le compte choisi dans le filtre, `staFiltreCompte` : un payout groupé y
    compte la part de ce compte ; « Tes positions » face à l'argent réel ; absente en vue Démo, `swsRubsVu`), Edge (l'équation en R ; long ou short ; par actif ; par jour d'entrée, le dimanche soir avec le lundi ; par
    sortie), Tenue (le jour même, 1-2, 3-5, 6-10, plus de 10 nuits ; les week-ends ; les perdantes qui durent), Exécution (le stop au
    départ, les stops déplacés dont au point mort, à la main ou au plan, la thèse et l'invalidation écrites, laisser courir : les
    gagnantes sorties à la main avant leur première cible, ce qu'il restait), Comptes (par compte et par prop firm, hors compte à
    part). Sous 10 positions « à confirmer » ; une ligne de moins de 3 positions reste grise. La page vierge (`#sws-vierge`) a son
    « Ouvrir une position ».
  - Test : `swstats.mjs` (1440 900, 390 844, 360 740) ; le style : `apple.mjs` / `vert.mjs` avec `"seul=swing stats"`.
- **Le calendrier** (`sw-kal.js` / `sw-kal.css`, préfixe `swk`, état `SWK` ; `swkal.mjs` compare le calendrier du Scalping au
  caractère près après un aller-retour). La mesure, la portée et les couches du swing sont gardées à part (`localStorage`
  `jd-kal-sw`) ; la vue, le mois, le relief et le jour ouvert restent ceux de `KAL`.
  - **La mesure** « Positions · Argent réel » (le même `.kal-mes`, les mêmes touches) : « Positions », par défaut, vaut le net des
    positions clôturées à leur date de clôture (`swgFermees` ; une position copiée compte ses deux nets) ; « Argent réel » ne
    prend que les lignes du swing (`jdFiltreLignes('swing')`).
  - **Une case** : le net, « 2 clôturées · +2,6 R », le repère gris d'une position ouverte ce jour-là (`.swk-ent`), les annonces
    du cockpit (`swEvenements`, pastilles grises `.swk-ev`, « +N » et la bulle), la Discipline, la note, l'argent. **Les traits**
    (`.swk-tr`) : une capsule par position, de l'entrée à la sortie (aujourd'hui si elle court) — grise ouverte ; verte, rouge
    ou orange, pleine, une fois clôturée ; trois couloirs au plus, puis « +N » ; le survol allume toute la position ; un clic
    ouvre le jour de sa clôture sur sa ligne (`swkViser`). **La colonne Semaine** : net, R et la coche du plan posé
    (`swS().plans[swCleSem(lundi)]`).
  - **Le pupitre** : anneau gagnantes / perdantes, meilleure · pire position, R du mois, tenue moyenne, week-ends exposés
    (`swkWeMois`), l'argent réel du swing ; **l'année** : le net de chaque mois et « N positions » ; **le panneau du jour**
    (`.swk-p`) : Clôturées, Ouvertes ce jour, Couraient, ce qui attendait tes positions, le plan de la semaine et son feu, Jalons,
    Discipline, note (un clic sur une position ouvre la fiche de son compte) ; **la portée** : une phase prend la part de ses
    comptes, un compte (liste maison `.swk-cpt`) sa seule part. Au téléphone, cibles de 40 px.
- **Les objectifs** (`sw-obj.js` / `sw-obj.css`, préfixe `swo`) : un objectif créé en Swing porte `mode:'swing'` ; chaque mode ne
  voit que les siens (la page, l'historique, « Reprendre », Configurer, `#nav-goals` `swoBadge`, l'accueil du Scalping).
  - **Neuf mesures** (`SWO_SOURCES`, ajoutées à `GOAL_SOURCES`) : `sw-gain` (gain des positions ; la portée d'une prop firm prend
    la part de ses comptes), `sw-r`, `sw-nb`, `sw-reussite`, `sw-stop` (stop à l'entrée : un `stop0` dont le premier `stops` est
    à la minute de `cree`), `sw-plan` (plans à feu, comptés au jour où ils ont été posés), `sw-risque` (plafond : risque au stop de
    départ ÷ drawdown restant du compte au matin de l'entrée, `ddEtat` ; une position sans stop vaut 100 %), `sw-we` (plafond :
    une par position et par week-end passé), `sw-simul` (plafond : le plus de positions ouvertes en même temps, heure de Paris ;
    une sortie sans heure compte pour 17:00). Une somme suit le rythme ; une part ou un plus haut se juge à la cible, sans ligne
    du rythme ; unités « 67 % », « 3,0 R » ; cartes « Jour N sur M » (`swoCksHTML`) ; la bibliothèque `OBJ_BIBLIO_SWING`
    (Argent, Positions, Discipline, Exposition, Libre) ; les suggestions tirées de l'historique swing ; les mesures gardées le
    temps d'un passage (`swoTic`, une microtâche : la page de quinze objectifs passe de 2 s à 150 ms).
  - Tests : `swkal.mjs`, `swobj.mjs` (1440 900, 390 844, 360 740). À valider avec l'utilisateur : trois couloirs de traits par
    semaine, le stop « à l'entrée » lu sur la minute de création, le risque rapporté au drawdown du matin de l'entrée, un week-end
    exposé compté une fois par position, un plan compté au jour où il a été posé.
- **La Discipline à la semaine** (`sw-disc.js` / `sw-disc.css`, préfixe `swd2`, état `SWD2`) : en mode Swing, `renderRisk`,
  `dscRendre`, `dscMajNav` et `dscOuvrirJour` passent à la semaine (`swd2Rendre`) ; revenir au Scalping vide l'hôte `#dsc` et la
  page d'avant se redessine telle quelle (au caractère près, test). « Cette semaine, as-tu tenu parole ? », ‹ › d'une semaine à
  l'autre (« Semaine du 12 au 16 oct. », « Cette semaine »), le mot géant « S42 » ; `openRiskDay(k)` ouvre la semaine de ce jour.
  - **Les cases restent rangées jour par jour** dans `risk.days[iso].checks` ; la page les montre en grille : une carte « Pour
    tous les comptes », puis une par compte du swing (`jdCompteDuMode(k,'swing')`), une ligne par règle, une colonne par jour de
    bourse (lundi → vendredi ; un samedi ou un dimanche seulement s'il a été coché), le rond plein des Rappels
    (`button.swd2-c[role=checkbox]` ; ← → ↑ ↓ Début Fin, Espace coche, le focus reste).
  - **Les règles de la semaine** (`SWD2_REC`, reconnues par leur libellé sans accents ni casse) : « Plan de la semaine posé » et
    « Revue du week-end faite » ont une seule case, rangée sur le lundi ; « Exposition du week-end choisie », sur le vendredi ;
    la décocher l'enlève de toute la semaine.
  - L'anneau de la semaine, le score (tenues / dues jusqu'à aujourd'hui), « Tout est respecté », le verdict en pastille (« Bilan
    à faire » tant que le trader n'a touché à rien), **le mot de la semaine** (`risk.days[dernier jour de bourse].motSemaine`,
    jamais la conclusion du soir) ; les 12 dernières semaines (courbe, barres, tuiles ; une semaine sans geste du trader est
    « sans bilan » et ne casse pas la série), cinq instruments, la règle par règle sur 12 semaines.
  - **Les règles du scalping** (fenêtres horaires, « Trader uniquement de … à … », sessions, « Équation du risque remplie »,
    règles des comptes du scalping) restent dans les données, repliées sous « N règles du scalping · elles se cochent en mode
    Scalping ».
  - **Vérifié par Minotor** (`swd2Verif` / `swd2Synchro`, sur la semaine affichée et la semaine en cours, écriture muette) : ce
    que disent les positions se coche tout seul (`risk.days[iso].auto[clé]`), sceau gris (tenue) ou orange (pas tenue) et sa
    bulle ; une case changée par le trader porte `risk.days[iso].man[clé]` et Minotor n'y touche plus. Six règles lues : le plan
    posé (`swing.plans[semaine].posee`), le stop à l'entrée (`stop0` ; pas si le premier stop vient plus de 5 min après la
    position), le plan écrit (thèse et invalidation), le risque par position (risque au stop de départ ≤ la part du drawdown
    restant à l'ouverture que permet le plan, `swRisqueMax`), à plat selon les règles de la firme (une position gardée au-delà de
    l'heure de flat d'un compte qui ne l'autorise pas ; la nuit de sa formule, `swNuitDe` : la nuit et le week-end, rien à
    vérifier, la nuit seule le vendredi ; le soir pas encore venu, rien), l'exposition du week-end (le vendredi :
    chaque position gardée a son stop). Les cases cochées par Minotor seules ne font pas un bilan.
  - **Aucun verdict n'est écrit sur un jour en mode Swing** (`swCocherDiscipline` enveloppé : le plan posé coche sa règle en
    `auto` et rend au jour son verdict d'avant). Le compte du menu (`#nav-risk`) dit la semaine et suit la bascule
    (`jdModeChoisir` enveloppé). Test : `swdisc.mjs` (1440 900, 390 844, 360 740).
- **L'Empire en mode Swing** (`sw-empire.js` / `sw-empire.css`, préfixe `swe`) : `empDonnees` enveloppé (`sweDonnees`, `D.sw`),
  puis `empChiffresHTML`, `empMissionsHTML`, `empChroniqueHTML`, `empCiteHTML`, `empTeteHTML`, `empPremiersPasHTML` et
  `empAller` passent à leur version swing.
  - Les comptes du swing (« Les deux » compris) et les lignes de la comptabilité du swing (`jdFiltreLignes('swing')`) : tuiles
    Édifices, Payouts (vert), **Positions** (clôturées, R total, gagnantes, à la place de « Séances »), Conquête, l'or de l'empire
    (un seul monde : niveau, XP, personnages et or restent ceux du monde) ; ligne d'horizon, chantiers, validés, financés, ruines
    et terres (`mapxDonnees` sur une vue des seules données du swing, `sweMapx`) ; l'âge lu sur les positions clôturées
    (`sweAge`) ; la chronique avec **les positions clôturées** (« Position clôturée · MNQ long · +1,1 R · Tradeify 50K » ; un clic
    ouvre le compte, hors compte le journal swing) et « La meilleure position ».
  - **Les Travaux du swing** (`SWE_MIS`, identifiants `sw-…`, séparés de ceux du Scalping dans `monde.mis.f` / `fs`) : un stop sur
    chaque position, une thèse pour chaque entrée, le plan, le bilan (la Discipline de la semaine faite) et la revue du week-end (sa
    règle cochée, ou un jour « Revue » au calendrier), la toison d'or en bonus (un payout du swing). En mode Swing, `mdmListe` les
    rend à la place de ceux du Scalping (avec les deux Travaux du monde) ; l'XP et l'or se reçoivent en entrant dans le monde
    (`mdmVerifier`) ; `mdmContexte` donne au fil d'Ariane le bilan de la semaine ; « Y aller » mène au plan ou aux positions du
    cockpit (`swAller`, aussi `mdmAller` depuis le monde) ou à la Discipline de la semaine. Restent communs aux deux modes : « À
    débloquer », le niveau, les personnages et l'or (un seul monde). Test : `swempire.mjs` (1440 900, 390 844, 360 740).
- **Le Mode Trading** (`sw-trading.js` / `sw-trading.css`, préfixe `swt`, état `SWT`) : en mode Swing, la salle du Mode Trading
  suit des positions gardées plusieurs jours, la nuit, le week-end et les annonces qui les menacent. **Le mode Scalping ne voit
  rien** : chaque fonction enveloppée de la salle (`trading.js`, `assistant.js`, `biblio.js`) rend ce qu'elle rendait quand
  `jdMode()` n'est pas `'swing'` (`swtSw()`), et les réglages du Scalping de `jd-mt` (`mur`, `colonne`, `biblio`) ne bougent pas.
  - **Le mode qui change, salle ouverte** : elle se redessine sur place (`jdModeAppliquer` enveloppé, et chaque seconde
    `swtVeiller` compare `SWT.rendu`) : `#mt.swt`, « Swing » en pastille à côté du titre (`.swt-mq`, cachée sous 560 px), la
    disposition du mode.
  - **Les blocs** (getters sur `MT_BLOCS`, `SWT_BLOCS`) : « Tes comptes en séance » devient **« Tes positions »** (même bloc, même
    couleur, icône `positions`), et « Ta discipline » dit « Tes règles du swing, à cocher ».
  - **Tes positions** (`swtPositions`) :
    - le latent, le risque au stop (et ce qu'un stop verrouille), les positions hors règle, « Ouvrir une position » (capsule d'or,
      `swPosOuvrir`) ;
    - les lignes du week-end (`swcWe`, ambre à moins de 3 h), de la nuit (« Hors règle » par firme, le prochain flat d'un compte
      qui porte une position et n'autorise pas la nuit — la nuit de sa formule, `swNuitDe` / `swFlatMs` : une formule qui garde la
      nuit et le week-end n'en a pas, la nuit seule le vendredi) et de l'annonce (`mtZones`) ;
    - une carte par position (`swtPositionHTML`) : l'actif et son sens, la taille, les comptes et leurs logos (ou « Hors compte
      Minotor ») ;
    - **entrée → cours** : le direct estimé quand il est frais (« ≈ »), sinon le différé ; la pastille du bloc le dit ;
    - **le latent et le R** ;
    - **le stop** : la distance en points (en $ pour l'or, le pétrole et un autre actif), la part du chemin entrée → stop déjà
      faite (ambre dès 50 %, rouge dès 80 %), « gain verrouillé » ;
    - **le risque au stop** et la part du drawdown du compte le plus exposé ;
    - ce qui l'attend (`swAlertes`), l'invalidation ;
    - « Déplacer le stop » et « Clôturer » : les feuilles du cockpit (`#sw-f`, z-index 2400) par-dessus la salle ; Échap ne ferme
      qu'elles (`mtClavier` enveloppé) ; le focus revient au bouton, ou au bloc quand la position est partie ;
    - **Tes comptes en swing** (`swtComptesHTML`) : le drawdown avec le latent (`swcEtat`), le risque au stop, la nuit
      (« Autorisée · Premium : nuit et week-end » d'après la formule, « Autorisée · ce compte l'autorise », « Gardée · à plat 22:50
      le vendredi », sinon l'heure du flat et son compte à rebours ; la bulle dit d'où vient la règle) ;
    - sans position : ce qu'il faut pour en ouvrir une, et ce que le plan permet par position.
  - **Les cours** :
    - ce que lit la salle (cotes, direct estimé, agenda, Fed, résultats) passe au carnet du swing quand il est plus frais
      (`swtMiroir`) : le même latent partout ;
    - chaque minute, la salle lit les autres actifs et, plan pas posé, les bougies du feu (`swtCharger`) ;
    - les cours redessinent le bloc (`mtCotes`, `mtDirectMaj`, `swArrive`, `swMaj` enveloppés).
  - **Ta discipline** (`swtDiscipline`, `swtDscEtat`) :
    - `riskItems` sans les horaires (groupe `Horaires`, « Trader uniquement de … à … »), sans les règles `mode:'scalping'`, sans
      les comptes du seul Scalping ;
    - ce que Minotor voit d'une règle qu'il sait lire (`swtDscTag`) ;
    - la frise de la semaine (`swtSemaineHTML`) ;
    - cocher passe par `mtCocher`.
  - **Le briefing** (`swtBriefing`) :
    - la phrase du jour, la phrase du moment (`SWT_MOMENTS`) ;
    - **le plan de la semaine** (`swtPlanHTML`) : ta forme en trois choix (← →, `swtFormeTouche`), le feu, « Poser mon plan »
      (`swPlanPoser`) ; une fois posé, « Revoir » (`swAller('plan')`) ;
    - cinq lignes au plus : l'annonce et ce qu'elle trouve ouvert (« CPI à 14:30 · dans 12:00 · 2 positions ouvertes, 1 sans stop
      »), la position la plus menacée et le latent, le week-end, la nuit, la discipline, puis comme en Scalping.
  - **La disposition** : `pref.sw = {mur, colonne, bib}` (`swtPref`, `SWT_DEF`).
    - Par défaut : le briefing, tes positions sur 8 colonnes, le chrono, la Fed, les obligations, le fil, les niveaux, la carte ;
      la discipline, le mouvement et les poids lourds masqués.
    - « Rétablir » ne touche que la sienne.
    - Un élément de la bibliothèque ajouté en Swing ne va que là, et `mtDispoPropre` enveloppé l'écarte toujours de celle du
      Scalping.
  - **L'assistant** :
    - l'heure de flat (`swtFlatVeille`, clés `swflat:`) seulement pour les comptes qui portent une position et n'autorisent pas la
      nuit ;
    - la fermeture du week-end une heure puis un quart d'heure avant (`swtWeVeille`, clés `swwe:`) ;
    - la bulle des 5 minutes avant une annonce forte, le chrono et le compte à rebours plein écran montrent les positions exposées
      ;
    - la zone news ne vise que les comptes qui portent une position (`mtSel` → `swtSel`) ;
    - la stratégie et le plan du jour de l'équation se taisent ; la pause rappelle le plan de la semaine ; le vendredi soir, la
      bulle du Scalping « Les futures ferment pour le week-end » se tait (`mtAlerter` enveloppé : les bulles du week-end de tes
      positions le disent).
  - **Test** : `swtrading.mjs` (1440 900, 390 844, 360 740 ; `swdemo.mjs` puis `swdemo2.mjs`, le vendredi 16 octobre 2026 à 15:20,
    une annonce forte ajoutée à 16:00) ; le style : `apple.mjs` et `vert.mjs` avec `seul=swing trading`.
  - **À valider avec l'utilisateur** :
    - la disposition par défaut ;
    - les seuils : ambre à 50 % et rouge à 80 % du chemin vers le stop, le week-end en ambre à 3 h, les bulles à 1 h et 15 min ;
    - poser le plan depuis la salle.
- **La barre du haut : la bande défilante et les alertes de tes positions** (`sw-barre.js` / `sw-barre.css`, préfixe `swn`, état
  `SWN`).
  - **La bande défilante** passe par le crochet `window.jdTickSwing(items, d)` de `bandeau()` (`outils/design/v5.js`), qui rend
    null en Scalping (la bande d'avant, au caractère près) ; `window.jdTickMaj()` la redessine. En Swing, après « Net réel »
    (inchangé), **tes positions ouvertes** dans l'ordre du carnet — le sens dans une tuile ronde grise (`.swn-tk-s` : ▲ long, ▼
    short), l'actif, **le latent** sur tous ses comptes au cours estimé (« ≈ ») ou différé (`swCours`), en vert ou rouge plein
    (`.v2-tk-v`), **son R** (`swcR`) ou « sans stop » en orange — puis **les comptes du swing seulement** (`jdCompteDuMode`). Les
    cours se relisent toutes les 30 s tant qu'une position est ouverte (`swnCours`) et le latent change à sa place (`swnTkPoser`,
    `swArrive` enveloppé). Un clic (`swnAller`) mène au cockpit sur la carte de la position, qui s'allume d'un filet clair
    (`.swn-vise`, 2,4 s, qui suit la carte quand son bloc se redessine : `swBloc` enveloppé ; fixe en mouvement réduit).
  - **Les alertes de tes positions** (`swnVeiller`), en mode Swing seulement et quand une position est ouverte (avant les annonces
    de la cloche, `notifAnnonces` enveloppée ; 1,2 s après un geste sur une position ; en passant en Swing), une fois chacune
    (`notifs.nv` : `sw:d:<jour>`, `sw:f:<instant>`, `sw:w:<instant>`, `sw:s:<id>` rafraîchie tous les cinq jours), au style des
    autres (`swnContenu` par `ntfContenu`), un clic (`notifAller('swing', id)`) mène à la position : `sw-annonce` « Annonce forte
    demain » (« Annonces fortes lundi » le vendredi ; dès 18 h, les annonces américaines fortes du prochain jour de bourse,
    `ntfFortes`, réunies par heure ; « · 4 positions ouvertes, 1 sans stop » ; elle prend la place de « Demain, jour
    d'annonces » du même soir) ; `sw-flat` « À plat à 22:59 » (un quart d'heure avant le flat d'un compte qui interdit la nuit
    et porte une position, `swRegle` ; « Ce compte l'autorise » la fait taire ; plusieurs flats au même moment en une seule ;
    « (gardée la nuit) » pour une position déjà hors règle) ; `sw-we` « Week-end dans 1 h » (le vendredi, l'heure qui précède la
    fermeture, `swcWe` : les positions exposées, celles sans stop, le gap d'un week-end sur dix, `swHebdo`) ; `sw-stop` « Position
    sans stop » (une fois par position ; plusieurs en une). Les bulles attendent comme les autres (`notifBullesPossibles`) et
    pendant la feuille d'une position (`html.sw-f-ouv`).
  - **Mon profil → Préférences** : « Alertes de tes positions » (`swnProfilHTML`, après « Annonces économiques », seulement si
    `jdASwing`) ; `notifs.swing = false` les coupe.
  - Test : `swbarre.mjs` (1440 900, 390 844, 360 740 ; l'horloge avance du jeudi 19 h au vendredi 23 h 30).
- **La Communauté** (`sw-commu.js` / `sw-commu.css`, préfixe `swm`, état `SWM`) : en Swing, on partage **une position clôturée**
  comme une séance en scalping. Le mode Scalping ne change pas (ses sections, ses puces, son raccourci, son pupitre) ; une
  position y est dans « Tout ». Les fonctions de la Communauté sont enveloppées (les originales dans `SWM.av`) ; `renderCommu`
  appelle d'abord `swmPreparer` : en Swing, `CM_SECS` / `CM_DANS` deviennent `SWM_SECS_SW` / `SWM_DANS_SW` (ce qui était choisi
  passe d'un mode à l'autre : Séances ↔ Positions, une séance jointe ↔ ta position).
  - **Le compositeur en Swing** : la puce « Position » remplace « Séance » (au repos, le rond « Joindre ta position » remplace
    celui de la séance, « Raconte ta position… ») ; « Dans » propose Position · Payout · Analyse macro ·
    Analyse micro. `swmPickHTML` liste tes positions clôturées des 90 derniers jours (`swmListe` = `swgFermees` : l'actif, le
    sens, la taille, l'entrée → la sortie, la tenue, le R, le net), quatre puis « Voir les N autres » (`SWM.pkTout`), un groupe
    radio (flèches, Début, Fin, `swmPkTouche`), « Déjà partagée » ; la plus récente pas encore partagée est jointe d'office
    (`swmPoser`) ; l'aperçu montre la carte et son graphique daily ; sans position, « Mes positions ».
  - **La publication** (`swmPublier`, sur le modèle de `sfPublier`) : `cat:'position'` et `sp` = `swmPayload(id)` = `{id, sym, nom,
    y (le symbole Yahoo d'un autre actif), sens, qty, nc (ses comptes s'ils sont plusieurs), de, hDe, iso, h, e, s, st (le stop
    de départ, celui du R), sb (le stop à la clôture s'il a bougé), c (les cibles : des nombres), R, net (ses comptes, frais
    déduits), n (nuits), we (week-ends), m (cible | stop | invalid | main), th (la thèse, 200 caractères)}` — jamais un tableau
    dans un tableau, un champ vide ne part pas. Refusée par Firestore, elle part dans l'enveloppe du texte (`cmEnvTexte` : « ~ »
    puis `{v:2, cat, sp}`) : l'ancienne version n'y lit que le texte. Retenue dans `social.partages` (« pos:<id> »). Ce qu'on
    relit d'un autre est contrôlé (`swmLire` : null n'est pas 0, date et heure vérifiées, sortie connue `SWM_SORTIE`, texte
    échappé).
  - **La carte** `.swm-c` (`swmCarteHTML` ; `.cm-sp` est la classe d'espacement de `socle.css`), dans les deux modes — au niveau
    de la séance depuis le 19 octobre 2026 : bord à bord, sans remplissage, le R en SF Pro Display 34 px et le net à côté, le
    graphique daily bord à bord, l'entrée → la sortie sous un filet, « Agrandir » = le rond de l'en-tête (plus de lien `.swm-ag2`) : la tuile
    de l'actif (symbole `calques`), l'actif et son sens en pastilles grises, la taille ; le R en grand et le net
    (`data-montant="position"` : le net d'une position publiée par son auteur, le seul montant) ; Entrée → la tenue (« 6 nuits ·
    1 week-end ») → Sortie · motif ; **le graphique daily** (`.swm-g`, 230 px, 200 au téléphone), petit et immobile, monté quand
    on le voit (`swmMonterTout`) : les bougies daily du contrat continu (celles du cockpit pour les six marchés, `swD` /
    `swCharger`, sinon `api/serie?s=<y>&p=1A`, gardées 30 min `SWM.src`), la position en trait plein de l'entrée à la sortie, le
    stop en rouge, les cibles en gris ; sans bougies, l'échelle de la position (`swmEchelleHTML`) et la raison ; « Agrandir »
    (`swmOuvrir(pid)`, le calque `#cm-gv` : La position · 3 mois · 1 an `SWM_PER`, ← → Début Fin, zoom, légende, Net · Tenue ·
    Sortie, les niveaux en R `swmNiveaux`, la thèse, Échap rend le focus). Un repartage montre l'original en petit ; le pouls dit
    « a partagé une position » ; la tuile du mur et de la mosaïque (`.cm-tuile.swm-t` : la date, l'actif, le R, le sens).
  - **Le Fil en Swing** : les sections **Tout · Positions · Payouts · Analyses** ; le raccourci de Positions (`swmRacHTML` : « Ta
    dernière position clôturée · MNQ long · +1,1 R · +$678.18 · 2 nuits » et « Partager », `swmRacPosition`) ; ta semaine en
    positions dans le rail (`swmSemaineHTML` : barres sans montant, R total) ; « Ta position » dans les stories ; « dont N
    positions » au pupitre. Comparer et le Classement ne changent pas.
  - Test : `swcommu.mjs` (1440 900, 390 844, 360 740 ; `sfmock.mjs`, `swdemo.mjs` + `swdemo2.mjs`) ; le style : `apple.mjs` et
    `vert.mjs` avec `'seul=swing commu'`.
- **Le comparateur et Cycles** (`sw-firmes.js` / `sw-firmes.css`, préfixe `swf2` — `swf` est pris par les feuilles des positions —,
  état `SWF2`) : chaque offre se lit pour le swing ; hors du mode Swing, chaque enveloppe rend la fonction d'origine telle quelle.
  - **La lecture Swing d'une offre** (`swf2Lecture`, mémorisée par taille ; `swf2LectureCalc`), cinq points : la nuit et le
    week-end — **la règle de la formule dans le comparateur** (`swf2NuitPt` → `cpfSwing`, depuis la fusion avec le mode swing du
    comparateur, 19 octobre 2026) : « Garde la nuit et le week-end » (Phidias Premium, DayTraders.com, Elite Trader Funding),
    « Garde la nuit · à plat le vendredi » (The5ers), sinon « À plat chaque soir à 22:59 », heure de Paris (`swf2FlatPt`, `swf2Flat` ;
    sa bulle nomme les formules de la firme qui gardent la nuit, sinon son exception en live, `cpfSwingExc`) ; une firme sans
    formule (le guide, une gamme de Cycles qui n'est pas reliée) : `swf2NuitFirmePt` (« Nuit et week-end : 2 formules » chez
    Phidias) —, le type de drawdown (`SWF2_DD`), la perte max du jour (`swf2Dll` ; « Non précisée » d'un financé reste neutre, ni
    avec ni sans : `inconnu`), la constance ou la cohérence d'un financé (`cpfCohCat`), les annonces (celles d'une évaluation viennent de la
    formule financée qui la suit, `wcfFinPour` puis `prTaille`, sinon de la règle commune à ses financés, sinon « règle
    inconnue »). Chaque point est une pastille d'Apple (`.ap-badge.swf2-p`) et sa bulle dit pourquoi : orange `ap-t-ora` pour ce
    qui gêne le swing, une coche grise pour ce qui l'aide, gris `ap-t-neu` pour le neutre — jamais de vert.
  - **Le score swing** (`swf2Score`, interne, jamais affiché) : drawdown EOD 45, sur le solde 40, statique 25, inconnu 15, trailing
    ou intrajour 0 ;
    pas de perte max du jour +20 (non précisée +10) ; pas de constance +15 (sinon au prorata) ; drawdown face à l'objectif 15 × DD
    ÷ objectif (plafonné ; un financé face à 6 % de sa taille, un direct 7,5) ; annonces autorisées 5, inconnues 2,5, restreintes 0.
    **Le rang** (`swf2Cmp`) : une formule qui garde la nuit passe devant toutes celles qui se ferment chaque soir
    (`swf2NuitRang`), puis le score (un EOD passe toujours devant un trailing), à égalité le week-end, puis le moins cher.
  - **L'intention « Pour le swing »** (`SWF2_PRESET`, `swf2Pour` : drawdown EOD, sur le solde ou statique, sans perte max du jour),
    en tête,
    **à un clic** : elle n'est plus choisie d'office (19 octobre 2026 : le comparateur Swing ne montre déjà que les comptes qui
    gardent la nuit, et elle cacherait presque tout le forex, dont les comptes ont une perte max du jour) ; en entrant dans le
    comparateur en Swing, les deux onglets se rangent **par popularité**, comme en Scalping (24 octobre 2026 : « Adapté au swing »
    mettait en tête une firme que personne ne connaît ; voir « Le classement par popularité ») — **le tri** « Adapté au swing »
    (`SWF2_TRI`, en tête du menu des tris, le bouton dit alors « Swing ») reste **à un clic**, et l'intention « Pour le swing »
    gardée d'une visite à l'autre range toujours par lui (`swf2Avant`, appelé par `renderComparateur`) ; en Scalping, intentions
    et tris d'avant (`SWF2.avant`).
  - **Le bandeau** (`swf2HeroHTML`) : « Trouve le compte qui va avec ton swing. » ; sa phrase dit ce que montre la liste
    (`swf2HeroTxt` : « N comptes d'évaluation chez N prop firms (N de futures, N de forex et de CFD, N de crypto) gardent ta
    position d'un jour à l'autre (N aussi le week-end), lus pour le swing… », un seul marché : « chez 5 prop firms de crypto ») ; la nuit, firme par firme, est dans le bandeau du comparateur
    Swing (`cpxSwingHTML`) — plus de phrase « 11 firmes sur 15 demandent d'être à plat » ni de « Les voir » (`swf2NuitHTML`
    retiré, 19 octobre 2026 : le comparateur Swing ne montre jamais une formule qui se ferme chaque soir) ; « À la une »
    (le plus adapté au swing, le moins cher et le mieux noté de l'intention, **chez les dix prop firms les plus populaires de la
    liste** — `cpfPopTop` ; une tuile sans offre notée se tait ; sur le financé, comptes en drawdown EOD, sans perte max du jour,
    sans cohérence).
  - **Les cartes** : les pastilles à la place de la lecture Minotor (`cpxLectureHTML`) et de la ligne « La nuit · Le week-end »
    du mode swing du comparateur (`cpxSwLigneHTML` se tait : une seule ligne de la nuit par carte) ; la barre tient sur une ligne
    à 1 440 px (la recherche part de 140 px en mode Swing) ; **la liste** : une colonne « Pour le
    swing » de cinq symboles (`.swf2-ic`) à la place de « Objectif / DD » (évaluation) ou de « News » (financé), cachée sous
    601 px de conteneur ; **la fiche** (`swf2FicheHTML`) : « Pour le swing » en liste d'iOS avant la lecture Minotor, chaque
    ligne focusable avec sa bulle ; **la comparaison** (`swf2CwHTML`) : la plaque « Pour le swing » en tête des critères, son
    verdict (« Pour le swing, B … passe devant : drawdown EOD, sans perte max du jour. »), « pareil pour les N », « Seulement les
    différences » respecté ; une formule qui garde la nuit y passe aussi devant (« Pour le swing, B EOD 50K chez DayTraders.com
    passe devant : garde la nuit et le week-end. ») ; **le guide d'une firme** (`swf2GuideHTML`) : l'encart `.swf2-gd` (la nuit de
    la firme, `swf2NuitFirmePt` ; chaque formule sur son 50K, sa nuit en plus quand elles diffèrent ; la plus adaptée).
  - **Cycles** (`cy2CarteHTML` enveloppé) : la lecture swing de la taille choisie sur chaque carte (`swf2CyHTML`) ; « N comptes en
    swing » (`swf2Parc`, `jdCompteDuMode`). **Réinvestir** : les verdicts et le plan lus sur les comptes du swing et les lignes de
    la comptabilité du swing (`rvHisto` enveloppé, `jdFiltreLignes`) — **la cagnotte reste une seule** (`rvLivre` inchangé) ; chez
    chaque firme et à chaque taille, seule la formule la plus favorable au swing reste — celle qui garde la nuit, puis le drawdown
    (`swf2RangOption`, `swf2Options`, l'écartée dans
    `SWF2.ecart`) ; les raisons le disent (`swf2Raisons`) ; une pastille « Pour le swing » (`.swf2-rvt`) au titre des deux plaques.
  - Test : `swfirmes.mjs` (1440 900, 390 844, 360 740 : la lecture sur des offres connues — et sur celles qui gardent la nuit, la
    nuit d'une firme —, le rang recalculé sur toutes les offres (la nuit d'abord), le comparateur Swing (seulement les comptes qui
    gardent la nuit, futures et forex), l'intention à un clic, le tri, « À la une », la liste, la fiche au clavier, la comparaison
    (la nuit dite une seule fois), le guide, Cycles et Réinvestir, le retour au
    Scalping au caractère près) ; le style : `apple.mjs` / `vert.mjs` avec `seul=swing comparateur,swing cycles`. À valider avec
    l'utilisateur : les poids du score et les critères de l'intention.
- **L'onboarding** (`sw-ob.js` / `sw-ob.css`, préfixe `swb`) s'adapte dès que « Ton style » déclare le swing (`swbStyle` : `OB.s.styles`
  lu par `jdModesDeStyles`) ; rien si l'étape est passée, dans l'ancien thème, ni pour un trader du scalping (les fonctions
  d'`onboarding.js` enveloppées rendent leur HTML d'avant).
  - **Tes règles** : Swing seul, la bibliothèque du swing (`DSC_BIBLIO_SWING`) à la place des sessions et des horaires, six règles
    cochées d'office (`SWB_DEF` : plan de la semaine, journal, stop à l'entrée, à plat selon la firme, pas de micro-gestion,
    laisser courir) ; Swing et un style de la journée, l'étape d'avant puis « Côté Swing » (ses règles marquées « Swing ») ; le
    brouillon `OB.s.reglesSw` ; écrites dans `risk.regles` avec `mode:'swing'` (`swbApresEcrire`, après `obEcrire`).
  - **Tes comptes** : Swing seul, « Ce compte servira au swing » ; les deux modes, un sélecteur segmenté Scalping · Les deux · Swing
    par carte (`c.mode`, « Les deux » par défaut, ← →), écrit dans `acc.mode` de chacun de ses comptes (relevés pendant l'écriture
    par l'enveloppe d'`assurerNoms`) ; une carte fermée dit son mode en pastille.
  - **L'aperçu** (le mode à côté de MINOTOR, « Ton cockpit Swing » : ta semaine, ton plan, tes positions ; le mode des comptes ; les
    règles du swing marquées), **le récapitulatif, « Tes marchés » et la note du style** (`obModeNote`) disent le cockpit Swing et
    la bascule dans la barre du haut ; **l'arrivée** : le cockpit Swing, « Ouvrir ma première position » (`swAller('pos')` puis
    `swPosOuvrir()`) et « Poser mon plan de la semaine » (`swAller('plan')`) ; « Lancer la visite guidée » ouvre la visite du mode
    affiché (les autres gestes la remettent à plus tard, `swbVisitePlusTard`).
- **La visite guidée du Swing** (`sw-tour.js` / `sw-tour.css`, préfixe `swu` ; en Scalping, la visite d'avant) : 17 étapes
  (`swuEtapes`) — la bienvenue, la bascule `#jdm`, le menu « Ma semaine », ta semaine `#sw-salle`, ton plan `#sw-plan`, tes
  positions `#sw-pos`, le stress test `#sw-stress`, les 30 prochains jours `#sw-cal`, où swinguer `#sw-regles`, Mes comptes en swing
  (`#cpt-salle`, sur la phase qui a des comptes en swing, `swuPhase`), la Discipline, les Statistiques, le Calendrier, la
  Comptabilité, la Communauté (`#cm-seuil`) — chaque page visée par le premier bloc de sa vue (`swuHote`) —, la recherche, la fin
  (« Ouvrir une position », « Poser mon plan de la semaine », « Régler ma Discipline ») ; ses scènes (`swuIllu`, clés `sw-…`) en gris
  opaques, l'anneau des statistiques `apAnneau`. **Son état est à part** : `data.tutoriel.sw`, de la même forme que celui du
  Scalping (le temps d'un appel de `tuOuvrir`, `tuSauver` ou `tuEtat`, il prend la place de `data.tutoriel`, puis tout est remis,
  `swuAvec` ; `TU.sw` dit la visite ouverte). Mon profil → Préférences (« Visite guidée du Swing »), la palette, l'aide « ? » et le
  rappel (`swuRappel`) suivent le mode affiché.
- Tests : `swob.mjs`, `swtour.mjs` (1440 900, 390 844, 360 740) ; le style : `apple.mjs` / `vert.mjs` avec `seul=swing visite` (ce
  bloc d'états reste le dernier des états du Swing : la visite reste ouverte d'un état à l'autre). À valider avec l'utilisateur :
  les règles du swing cochées d'office.
- **Ensemble** : `swsections.mjs` (1440 900, 390 844) — la bascule de la barre du haut sur chaque page de `JDM_PAGES` (la page
  reste, se redessine en Swing, le Scalping revient au mot près ; au clavier et au bouton rond du téléphone), depuis le
  Dictionnaire vers le cockpit ; les séances swing hors des analyses du Scalping (statistiques, calendrier, accueil, équation,
  Communauté) et dans le solde des comptes ; rien de natif, aucun `title`, rien qui déborde. Le style : `apple.mjs` et `vert.mjs`
  avec `seul=swing` passent toutes les sections (le bloc des états « swing visite » reste le dernier : la visite reste ouverte
  d'un état à l'autre).
- **À valider avec l'utilisateur** (valeurs de départ des sections) : le calendrier (trois couloirs de traits par semaine) et les
  objectifs (le stop « à l'entrée » lu sur la minute de création, le risque rapporté au drawdown du matin de l'entrée, un
  week-end exposé compté une fois par position, un plan compté au jour où il a été posé) ; la Discipline (le verdict « Partiel »
  dès 60 %, l'exposition du week-end rangée sur le vendredi, le risque par position à 20 % du drawdown restant à l'ouverture,
  5 min pour « stop à l'entrée ») et l'Empire (l'XP et l'or des Travaux : 40/15, 30/10, 80/30, 100/40, 60/25, 150/80 ; deux
  Travaux ajoutés sans être demandés, « Une thèse pour chaque entrée » et la toison d'or) ; le Mode Trading (la disposition par
  défaut, la discipline masquée ; ambre à 50 % et rouge à 80 % du chemin vers le stop, le week-end en ambre à 3 h, les bulles à
  1 h et 15 min ; poser le plan depuis la salle) ; le comparateur (les poids du score swing, les critères de l'intention « Pour
  le swing ») ; l'onboarding (les six règles du swing cochées d'office).

## Les comptes démo (`outils/demo/`, demande de l'utilisateur, 18 octobre 2026)

« Y a-t-il un moyen d'intégrer les comptes démo pour les personnes qui veulent tracker des comptes démo pour s'entraîner ? »,
puis, sur la proposition : « on met une section démo, tout le reste énoncé plus haut, je suis d'accord ; juste, même dans la
Communauté il ne faut pas donner le moyen de partager ses séances ni rien, et pour Statistiques, Calendrier, Objectifs et
Accueil très bien de mettre un sélecteur démo ; ne déploie pas avant que je te le dise » (montré sur l'aperçu de la branche).
- **Un compte démo** = un challenge (`acc.phase` 'challenge') marqué `acc.demo:true` (`estDemo(a)`), rangé dans sa propre
  section **« Démo »** de Mes comptes (4ᵉ onglet `#btn-d`, menu `data-phase="demo"` au symbole `play_circle`, palette « Comptes
  démo » `_d`). Comme Live : `vueDemo`, `phaseVue()` = 'demo', `dansVue(a)` (la vue Démo ne montre que les comptes démo ;
  Challenges, Financés et Live, jamais), `applyPhase('demo')`, `jdSectionDe(a)` → 'demo' | 'live' | 'funded' | 'challenge'. La
  fiche d'un compte démo garde la vue Démo (`openAccountPage` pose `vueDemo`). Après une action sur un compte, la page reste sur
  sa section (`applyPhase(phaseVue())` — un compte live revenait autrefois dans « Financés »).
- **Deux sortes**, dans l'assistant (type « Démo » : `wizType('demo')`, `wcfType()` = 'eval') : **aux règles d'une prop firm**
  (la firme, la formule d'évaluation et la taille du comparateur : objectif, drawdown et son type, perte max, constance, jours —
  `acc.cpf`) ou **libre** (« Autre prop firm » : son simulateur, un solde de départ ; l'objectif est facultatif, 0 = « Sans
  objectif » ; le drawdown aussi). Jamais d'achat en comptabilité (`wizState.achat` faux, `#wiz-achat` vide). Le type de drawdown
  se choisit même en production (`ESSAI_DD` ou le type démo).
- **Le nom automatique** finit par « · démo » (`nomBase(a)` ; `nomBase(a,true)` sans ; `assurerNoms` numérote avant le suffixe :
  « Apex 50K #2 · démo »). Un compte démo sans prop firm : « Compte libre », le symbole de la démo sur la tuile grise
  (`cptLogo(f, cls, demo)`).
- **La carte et la fiche** (320 × 599, comme les autres) : le drawdown se montre même en production (`ddVisible(a)` =
  `ESSAI_DD || estDemo(a)` : ligne et instrument de la carte, panneau de la fiche, saisie trailing) ; un compte démo en cours au
  drawdown dépassé a le bandeau « Drawdown dépassé · en réel, le compte serait tombé » (le trader décide s'il le marque cramé) ;
  un compte libre sans objectif a pour action « Saisir ma séance » ; **valider** (`markChallengePassed` → `validerDemo`,
  `jdConfirmer`) le passe en « Validé … · en démo » sans financé ni frais d'activation ; validé, son action est **« Passer en
  réel »** (`dmoPasserReel(name)` : l'assistant en challenge réel, la formule du comparateur relue — son prix revient et l'achat
  est proposé —, le nom sans « · démo », jamais dans un groupe démo ; le compte démo reste tel quel) ; le menu ⋯ n'a aucun payout
  (« Passer en réel » ; « Recommencer en démo » pour un compte cramé) ; pas de filtre « Payout » dans la barre (un filtre
  « Payout » choisi ailleurs y vaut « Tous »). La phase se dit « Démo » partout (fiche, barre de la fiche — classe `dmo`, jamais
  `dm`, prise par les marques du journal —, fenêtre « agrandir », feuille « Saisir ma séance »). Les groupes linkés : entre comptes
  démo seulement (`lkEditer`, `wizLienHTML`, `createAccountFromWizard`). Le titre de l'assistant dit « Nouveau compte démo »,
  « Passer en réel », et « Dupliquer » + le nom (plus l'identifiant interne).
- **Le monde d'un compte** (`jdMondeOk(a, m)` : 'demo' → les comptes démo ; 'tout' → tous ; sinon le réel) : **tout ce qui
  additionne des comptes lit le réel par défaut** — `statsCalc({de, a, monde})`, `a2Donnees(data, {monde})` (l'argent reste le
  réel), `swgFermees(d, {…, monde})` (une position sur un compte réel et un compte démo compte la part de chacun de son côté ;
  hors compte Minotor = réel).
- **Le sélecteur « Réel · Démo »** (`outils/demo/demo.js`) : `jdMondeSegHTML(page)` (le sélecteur segmenté d'Apple `.jd-monde`,
  `role=radiogroup`, ← → Début Fin ; '' quand le membre n'a aucun compte démo : sa page reste celle d'avant), `jdMondeVue(page)`
  (Réel par défaut ; Démo par défaut pour qui n'a que des comptes démo ; gardé par page dans localStorage `jd-demo`),
  `jdMondeChoisir(page, m)` → `JD_MONDE_RENDU[page]()` ; pages : `stats`, `kal`, `obj`, `accueil`. Aussi `jdDemoK`, `jdADemo`,
  `jdAReel`, `jdMondeK`, `jdComptesDuMonde`, `jdDemoPil()` (la pastille grise « Démo »). Les fichiers de chaque zone :
  `dm-reel`, `dm-social`, `dm-stats`, `dm-kal`, `dm-obj`, `dm-accueil`, `dm-ops`, `dm-ob` (`.js` / `.css`, injectés en tout
  dernier par `python3 outils/comparateur/injecte.py`, après la synchro Tradovate).
- **Au téléphone** (560 px et moins), la bascule de phase de Mes comptes (Challenges · Financés · Live · Démo) prend toute la
  largeur en parts égales (`demo.css` ; avec ses 24 px de marge par bouton, elle débordait de 20 px à 390 px). **L'île** de
  `v5.js` dit « Validé en démo » (`markChallengePassed` rend la promesse de `validerDemo`).
- Données de test : `outils/tests/demodemo.mjs` (`DM_PLUS`, après `SW_DONNEES` + `SW_PLUS` : cinq comptes démo — APX-9-C et
  APX-7-C liés « Copy démo » avec carnet, TOP-9-C validé, APX-8-C cramé, SIM-1-C libre — et trois positions : d1 et d2 démo, d3
  sur un compte réel et un compte démo ; `DM_SEUL` : un membre qui n'a que des comptes démo). Test du socle : `demo.mjs`
  (1440 900, 390 844) ; le style : `apple.mjs` / `vert.mjs` avec `seul=demo` (avant le bloc des états « swing visite »).

### Rien ne se mélange au réel : l'argent, la bande défilante, Mon profil, l'admin (`outils/demo/dm-reel.*` et les modules de l'argent)

Un compte démo (`estDemo`) n'entre jamais dans ce qui parle d'argent ni de vrais comptes. **Un membre sans compte démo voit
exactement les pages d'avant** (les tests d'avant passent tels quels ; seule l'admin gagne la fonction « Comptes démo », la page
« Démo » de l'Usage et une colonne du CSV).
- **La comptabilité** : `cpIndexComptes(data, {monde})` n'indexe que les comptes réels par défaut (`'demo'` ou `'tout'` sur
  demande, `cpComptesDuMonde`) — le statut d'une ligne (`cpIssue`), la réussite du pupitre, le journal ; l'accueil et les
  Statistiques lisent l'issue d'un compte démo sur le compte lui-même (leurs replis `etat==='passed'`). « Ajoute tes dépenses
  passées » et « Depuis mes comptes » (`cpaComptesSansAchat`), les comptes d'un payout (`cpaComptesFinances`, `cpaPCompte`),
  « relier » (`cpRelierHTML`, `cpRelier`), la liste des comptes à saisir (`majListeComptes` → `#account-list`) et `cptaCompteDe`
  (une ligne du registre ne sort jamais d'un compte démo) : réels seulement ; `cpjCompte` dit le nom d'un compte démo qu'une ligne
  nommerait, jamais sa clé.
- **Le coffre et ses certificats** : la vitrine « Challenges validés » et la Communauté (`vcChallenges`) ; `vcDonnees` rend null
  pour un compte démo (`vcOuvrir` ne dessine rien : un challenge validé en démo n'a pas de certificat). Le trésor, les
  compartiments et **le bilan** ne lisent que la comptabilité.
- **Cycles et Réinvestir** : `simParc` (« ce que tu détiens chez elle », les plafonds `comptesMax`), `rvHisto` (verdicts, plan) ; en
  Swing, `swf2Parc` et l'enveloppe swing de `rvHisto` (`SWF2.rv.comptes`).
- **Le mode Swing** : `jdIndexComptes` ne range que les comptes réels (`I`, `cotes`) et dit `X.sw` (le membre a le swing côté réel :
  son mode, ses modes, un compte réel du swing, une position qui touche un compte réel ou hors compte ; sans compte démo, c'est
  `jdASwing`) ; `jdLigneMode` replie sur lui ; `swaActif` (le filtre Tout · Scalping · Swing) ne s'allume pour un membre qui a des
  comptes démo que si son réel a le swing.
- **La bande défilante** (`bandeau` de `v5.js`) : aucun compte démo (un membre qui n'a que des comptes démo n'a pas de bande) ; en
  Swing (`jdTickSwing` → `swnReelles`), une position toute en démo n'y est pas, une position mixte n'y compte que ses comptes réels
  (latent, R). L'île lit le monde du compte qu'elle annonce (`plDuJour(d, iso, demo)` : la semaine d'une séance démo, « tous
  comptes démo confondus » ; l'aurore ignore un compte démo cramé). **Les alertes de tes positions** (`swnVeiller`) restent pour une
  position démo (c'est de l'entraînement ; le compte y est nommé « · démo »).
- **Mon profil** : les quatre chiffres (`profilChiffres`) sur les comptes réels.
- **L'admin** : ce qui parle des comptes de prop firm est réel — `admStatsFirmes` (et `firmes/_stats`), « Comptes suivis »
  (`ADM_FX` `comptes`), l'étape « Un challenge validé » d'`ADM_ETAPES`, les comptes ouverts et le fil, `adminResumeCompte` (`n` ;
  `demo` = son nombre de comptes démo), les pupitres des Membres, des Prop firms et du dossier (« · N démo à part ») ; ce qui mesure
  l'usage compte la démo (séances, trades, vocaux, premier compte, « Un compte suivi », « Une séance saisie »). En plus : la fonction
  « Comptes démo » (`ADM_FX` `demo`, 19 fonctions), la page « Démo » (`ADM_PAGES`), la dernière colonne « Comptes démo » du CSV des
  membres ; la ligne d'un membre dit « +N » en gris à côté de ses comptes réels (`dm-reel.js` enveloppe `adminLigneCompte` ; un
  membre qui n'a que des comptes démo n'est pas éteint ; au téléphone la colonne reste cachée) ; « Sans compte » et « nouveaux
  inscrits sans compte » = ni réel ni démo (`adminFiltrer` enveloppé) ; le dossier range ses comptes démo dans une plaque « Démo »
  à part, après Challenges et Financés (`adminCartesHTML`).
- Test : `demoargent.mjs` (1440 900, 390 844) : chaque page de l'argent (comptabilité et journal, coffre et vitrine, bilan, Cycles,
  Mon profil, la bande en Scalping et en Swing, la comptabilité et Cycles en Swing) relevée avec les seules données réelles du
  trader de démonstration, puis avec ses cinq comptes démo (`DM_PLUS`) — le réel au caractère près ; un membre qui n'a que des
  comptes démo (`DM_SEUL`) ; l'admin sur un Firestore simulé (Thomas avec et sans démo, Léa, Sami, Nora).

### La Communauté, l'Empire et le monde : rien ne se partage (`outils/demo/dm-social.js`)

Choix de l'utilisateur : « il ne faut pas donner le moyen de partager ses séances ni rien ». Rien d'un compte démo (`estDemo`) ne
part dans la Communauté ni ne s'y propose ; l'Empire et le monde ne le voient jamais. Les filtres sont à la source, dans chaque
fonction qui lit les comptes :
- `index.html` : `socJours`, `socStats` (le profil publié), `socTradesPartages` (`partage/{uid}` : Comparer et la story ; aussi les
  partages que l'admin republie pour les autres), `sfTradesMoi`, `sfJoursMoi` (« Ta séance », « Ta semaine », le compositeur, le
  pouls), `spFirmesMoi`, `spDepuisMoi` (les prop firms et « Trade depuis » du profil), `svTrades` (« Trader vérifié », Côte à
  côte), `mapxDonnees` (édifices, ruines, terres, chronique : la page de l'Empire, `sweMapx`, l'ancien monde 3D `m3*`, le monde
  `mdConstruire` / `mdPeupler`), `wowSerieVerte` et `wowVerifierSuccesGlobaux` (les succès : séries vertes, « Premier challenge
  passé ») ; `mapxAge` et `m3MeteoAuto` lisent `statsCalc()`, déjà le réel ;
- `publier.js` : `socJours`, `socStats`, `cmGJours`, `cmGListe` (la séance et son graphique), `cmChalListe` (par-dessus
  `vcChallenges`) et `cmChalChoisir` (un id hors de la liste ne se choisit pas) ;
- `sw-commu.js` : `swmListe` et `swmSemaineHTML` passent `monde:'reel'` à `swgFermees` — une position des seuls comptes démo ne se
  propose jamais ; une position copiée sur un compte réel et un compte démo n'emporte que sa part réelle (ses comptes réels, leur
  net, pas de `nc`) ;
- `empire.js` : `empDonnees` ; `sw-empire.js` : `sweDonnees` (`swgFermees` du réel, `E.vide`) et les Travaux du swing
  (`swePosReelle` : « Un stop sur chaque position », « Une thèse pour chaque entrée ») ; `monde-perso.js` : `mdFaits` (personnages,
  montures, niveau) ; `monde-missions.js` : `mdmContexte` (les séances du jour et le compte cramé des Travaux).
`dm-social.js` (préfixe `dms`) ferme les portes venues d'ailleurs : `rapPartager` (« Partager » du rapport de la semaine des
Statistiques) — en vue « Démo » (`jdMondeVue('stats')`), une fenêtre maison « Ta semaine démo reste à toi » et rien ne part ; en vue
« Réel », il se calcule le temps de sa partie synchrone sur la vue sans démo (`dmsAvecReel` : `getUserData` rend `dmsReel(d)`, comme
`sweMapx`) — et `vcCommunaute` (« Publier dans la communauté » du certificat d'un challenge démo : « Un challenge démo ne se partage
pas »). Pour un membre qui a des comptes démo (`cmADemo` = `jdADemo`), les états vides le disent : le compositeur (« Aucune séance de
tes comptes réels sur les 45 derniers jours : seules elles se partagent, tes comptes démo restent ton entraînement », « Aucun
challenge réel validé pour l'instant : un challenge validé en démo ne se partage pas », en Swing « Aucune position clôturée de tes
comptes réels… ») et les raccourcis des séances et des positions ; sans compte démo, les mots d'avant. Les Travaux bâtis sur la
Discipline (le fil d'Ariane, « Ne lâche jamais le fil », « Quatre soirs au fil », le bilan de la semaine du swing) lisent la
Discipline telle qu'elle est (elle sert aux deux mondes). `pcEvenements`, `pcPnlJours`, `pcEtatAu`, `pcRythme` et `cineGenerique`
servent au Parcours retiré (`switchView('parcours')` ramène à l'accueil) : jamais appelées, pas touchées. Test : `demosocial.mjs`
(1440 900, 390 844) — tout ce que lisent la Communauté, l'Empire et le monde, calculé sur les données entières (A) et sans rien de
démo (B) : A = B, et sans la marque « démo » A ≠ B (la démo est bien dans les fenêtres lues) ; à l'écran A = B au mot près (le Fil,
Comparer, le Classement, le profil, le Fil en Swing, l'Empire en Scalping et en Swing) ; `public/moi` et `partage/moi` publiés ;
publier une séance, une position (d3 : sa part réelle) ; les portes ; un membre qui n'a que des comptes démo (rien ne part, l'Empire
neuf, aucun succès, les états vides qui le disent).

### Les Statistiques et le Calendrier, en Réel ou en Démo (`outils/demo/dm-stats.*`, `dm-kal.*`)

- **Le sélecteur « Réel · Démo »** (`jdMondeSegHTML('stats')`, `jdMondeSegHTML('kal')`) : dans les Statistiques, dans la barre
  collée devant la période (`.st2-b2` : le sélecteur puis le rail ; en Swing, `.sws-b2`) ; au téléphone, dans l'en-tête sous le
  titre, sur toute la largeur (`.st2-tete-m`, `.sws-tete`, 40 px) ; dans la page vierge, à droite du titre. Dans le Calendrier, en
  tête de la barre devant la mesure (`.kal-bg>.jd-monde`, toute la largeur et 40 px sous 760 px). `JD_MONDE_RENDU.stats` redessine
  comme un changement de période (`stEntree=2`, « Un mois » et la liste des comptes refermés) ; `JD_MONDE_RENDU.kal` redessine le
  calendrier, le panneau ouvert compris.
- **Statistiques** : `st2Monde`, `st2Vue(data, monde)` (les seuls comptes du monde, ses groupes linkés recopiés — `lkListe` modifie
  `l.comptes` —, en démo aucune ligne de la comptabilité), `st2Sc` (`statsCalc({…, monde})` ; `statsCalc` compte les issues du
  seul monde lu et la vue Démo n'y lit rien du registre), `st2Trades(data, monde)` (le réel par défaut — l'équation le lit —, une
  mémoire par monde : `window._st2T = {reel, demo}`).
  - En démo : la pastille « Démo » du pupitre (`st2DemoPil`), « Un mois » sur les mois démo (`statsMoisDispos('demo')`), les jalons
    sans payout, ni « Partager » ni « Comptabilité » ; Comptes : « Ce que deviennent tes comptes démo » (un anneau « Validés en
    démo »), « Démo » / « compte démo » dans la constance, la durée de vie et les tailles, `st2FirmesDemoBloc` (validés · cramés · en
    cours, le trading, sans argent) ; une barre démo ouvre le calendrier en démo (`kalDepuisAccueil(iso, st2Monde())`) ; la page
    vierge démo.
  - Swing : `swsMonde`, `swsListe(…, monde)` → `swgFermees(d, {monde})`, le filtre des comptes du monde (`swsOptions`, gardé à
    part : `SWS.kD`).
- **Calendrier** : `kalMonde`, `kalPorteeDe(monde, A)`, `kalJours(de, a, arg, monde)`. En démo : le P&L et les jalons des comptes
  démo, la Discipline, les annonces, les notes ; ni « Argent réel » (`kalArg` faux ; la mesure choisie revient en réel) ni couche
  Argent ; la portée « Tous les comptes démo » ou un compte démo (`KAL.porteeD`, à part de `KAL.portee`) ; le panneau : « P&L de
  trading en démo », « Démo · séance N », « Validé en démo », sans « Ajouter à ce jour ».
  - Le mois de l'accueil suit `jdMondeVue('accueil')` ; un jour démo ouvert depuis l'accueil ou les Statistiques passe le Calendrier
    en démo. Les ← → du sélecteur changent le monde, jamais le mois.
  - Swing : `swkMonde`, `swkPortee`, `SWK.porteeD` ; les positions qui portent un compte démo (leur part démo), une position hors
    compte est du réel ; « Positions en démo », sans argent.
- **index.html** : `statsMoisDispos(monde)`, `coachTrades(d, monde)`, `rapCalc(d, dec, monde)` lisent le réel par défaut
  (`rapPartager` ne partage que le réel) ; `calRendre(pre)` et `jourDetail(iso, monde)` (l'ancien thème) suivent
  `jdMondeVue('kal')` (`'accueil'` pour `hcal`), sans argent en démo. « Ta signature » (`sigChecklist`, enveloppée dans
  `dm-stats.js`) se lit sur les trades démo pour un compte démo.
- Tests : `demostats.mjs`, `demokal.mjs` (1440 900, 390 844) : la vue « Réel » comparée au caractère près — rubrique par rubrique,
  mois, année, argent réel, portée, panneau, accueil — à la page du même membre sans ses comptes démo ; la démo recalculée à part ;
  souris, clavier, le choix gardé (et après un rechargement), `DM_SEUL`, `calRendre` / `jourDetail` ; rien de natif, aucun title,
  rien qui déborde.

### Les Objectifs et le Tableau de bord, en Réel ou en Démo (`outils/demo/dm-obj.*`, `dm-accueil.*`)

- **Les Objectifs** : le sélecteur « Réel · Démo » du pupitre (`jdMondeSegHTML('obj',{cls:'obj-monde'})`, posé par `objSalleHTML`
  juste après « Semaine · Mois » ; au téléphone sur sa ligne, 40 px ; `JD_MONDE_RENDU.obj` → `renderGoals`) ; `objMonde()` lit la
  vue, `objDuMonde(g)` (un objectif `demo:true` dans la vue Démo, les autres dans le Réel), `objCompteDuMonde(a)`,
  `objSonde(per,k,source,dir)` (une mesure sans objectif, dans le monde affiché : `objMoyenne`, les valeurs de la bibliothèque).
  - Un objectif créé en vue Démo porte `demo:true` (`objNouveau`) et ne mesure que les comptes démo : `goalSeries` (validés,
    cramés ; l'argent — payout, net, expense, bought — seulement pour un objectif réel), `goalValue` (les mesures à l'instant),
    `goalSizes(m)`, `goalHint` (« sur tes comptes démo ») ; un objectif réel, que les comptes réels.
  - Chaque vue ne montre que ses objectifs (`objDe`, l'historique, la mesure par mesure `objBasHTML`, Configurer, « Reprendre ») ;
    suggestions et cibles proposées tirées de l'historique du monde (`objPropose`, `dmoObjSuggestions`).
  - La bibliothèque de la vue Démo (`dmoObjBiblio`, enveloppe de `swoBiblio`) : ni l'argent (`DMO_OBJ_HORS`) ni les financés, avec
    « P&L de tes séances » (`pl`, `DMO_PL` dans `GOAL_SOURCES`, `dmoPlSerie` : le P&L des séances des comptes du monde de
    l'objectif, sans les séances swing) ; en Swing, « Argent » devient « Résultat ».
  - La pastille `#nav-goals` reste réelle (`renderGoals`, `swoBadge`). `objCfgOuvrir({id})` passe la page dans le monde de
    l'objectif.
  - En Swing (`sw-obj.js`) : `swoBase(d,m)` = `swgFermees(d,{monde:m})` mémorisé par monde, `swoPosDuMonde(p,A,m)` (une position
    sans compte Minotor compte dans le réel), `swoMesure0` et `swoSuggestions` sur les positions du monde, le risque sur ses seuls
    comptes.
  - Les mesures qui ne dépendent d'aucun compte (Discipline, séances notées, saisie à la main, plan de la semaine `sw-plan`)
    donnent la même valeur dans les deux vues.
- **Le Tableau de bord** : le même sélecteur, la page « accueil », un seul choix pour les deux modes (`JD_MONDE_RENDU.accueil` →
  `dmoAccueilRendre`), en tête de `#acc2` (`a2MondeHTML`, `.a2-monde`, sous le bandeau « Bonjour », qui ne bouge pas) et sous le
  titre du pupitre « Ta semaine » du cockpit (`.sw-s-monde`).
  - Scalping, vue Démo (`a2Donnees(data,{monde:'demo'})`) : pas de trésor ; « Tes comptes démo en cours » sans le filtre de phase
    (`A2F` reste celui du réel ; cartes et pions s'ouvrent dans la section Démo, `a2Sec` ; « Ajouter un compte démo » ; un compte
    libre a le symbole de la démo et « Compte libre », `a2LogoC` / `a2FirmeC`, et son pion dit « sans objectif ») ; « Tes séances
    démo » ; « Tes objectifs démo » (« Tout voir » → `a2ObjVoir`, les Objectifs dans la même vue) ; le mois de l'accueil suit la
    même vue (voir le calendrier).
  - Swing (`swMonde()` : null sans compte démo ; `swPosM`, `swNbM`, `swCptM`) : en Démo, les positions qui ont au moins un compte
    démo ; en Réel, au moins un compte réel ou aucun compte Minotor ; latent, risque et réalisé sur les seuls comptes du monde
    (`swPosCarteHTML(p,now,k,mo)`, `swRealise`, `swExposition`, `swScenario`, `swComptesSous`, `swDelta`) ; les voyants
    (`swLectures(now,mo)`), le stress test, les week-ends, les 30 jours, « Où swinguer » (un compte libre sous « Compte libre »,
    sans règle de firme) et le journal suivent ; « Poser mon plan » garde le feu de la vue affichée (le plan de la semaine est
    unique).
  - En Swing, le sélecteur de `#acc2` (caché) s'efface (`renderHome` enveloppé) ; `jdMondeChoisir` rend le focus au sélecteur
    visible de la page. Le gestionnaire clavier des radiogroupes du cockpit (`swLier`) laisse `.jd-monde` à son propre clavier.
- Tests : `demoobj.mjs`, `demoaccueil.mjs` (1440 900, 390 844 ; le réel au mot près avant et après les comptes démo, chaque bloc du
  cockpit compris).

### Là où l'on s'entraîne : l'équation, la Discipline, le Mode Trading, les positions, Tradovate (`outils/demo/dm-ops.*`)

Dans l'équation du risque, la Discipline, le Mode Trading, la feuille d'une position et la synchro Tradovate, un compte démo est
un compte comme un autre — on le vise et il reçoit le report, on coche ses règles, on le suit en séance (les règles de la firme
qu'il suit, flat et news, valent pour lui), on y pose une position, on le relie à Tradovate —, mais il se reconnaît partout (la
pastille grise « Démo », `jdDemoPil`, à la place de sa phase) et **ne se mêle jamais à un groupe réel** : dans chaque liste rangée
par phase, ses comptes forment la section « Démo », après les comptes réels, avec leurs groupes linkés. Les aides (préfixe `dmop`,
appelées derrière un `typeof`, le chemin d'avant gardé) : `dmopPil(a)` / `dmopPilK(k)`, `dmopReelsDabord(L)` (les réels d'abord),
`dmopLiens(dans, d)` (les groupes linkés, chacun dans son monde : un groupe d'autrefois qui mêlerait les deux se scinde, sa part
démo prend l'identifiant `<id>-demo`), `dmopMonde(clés, d)` (`demo` si ce ne sont que des comptes démo, sinon le réel ; sans
compte, `jdMondeDefaut`). **Un membre sans compte démo garde exactement les mêmes listes** (le test compare le HTML avec et sans
les aides).
- **L'équation** : `eqSect(a)` (la section qu'on affiche ; `eqPhase` reste le calcul — un compte démo se calcule comme un
  challenge), `EQ_PH.demo` « Démo » ; « Reporter sur » (`eqReportHTML` : la section « Démo », ses groupes linkés `eqLkGroupes`,
  `eqPhaseTout('demo')`), les lignes par compte et tes comptes aujourd'hui (`eqUnites` : les réels, puis la rangée `eqSepDemoHTML`
  « Démo · N comptes démo · ton entraînement », puis les comptes démo), les groupes de l'avis (`eqGroupesAvis` : la section entre
  dans le conseil, « N comptes démo »), le chemin. **L'historique lu** (`eqMonde`) : le réel ; la démo quand l'équation ne vise que
  des comptes démo (le Jour « Tes séances démo », l'Heure « Tes carnets démo ») et pour qui n'a que des comptes démo
  (`eqJournees(clés, monde)`, `eqTradesTous(monde)` : les décisions `T` du monde, les copies `Tc` de tous les comptes — chaque
  compte lit ses propres trades —, par `st2Trades(data, 'tout')`) ; l'historique des équations (`eqHisto`) ne compte que
  le réel d'une fiche qui visait les deux, jamais les deux additionnés.
- **La Discipline** : `dscSectDe(a)` (`dscPhaseDe` reste la phase, que lisent les Statistiques), `DSC_RANG`, `dscPhHTML(a)` ; une
  carte par compte démo actif, après les réels (`.dsc-carte.demo`, la pastille à la place de la phase) ; « Configurer » par compte
  les range sous « Démo » (`.dsc-cph.demo`, ses groupes linkés `dscCfgGroupes`), « Pour » et l'aperçu avec la pastille ; à la
  semaine (`swd2Cartes`, `swd2CarteHTML`) de même. Le score du jour compte les règles des comptes démo.
- **Le Mode Trading** : `mtSect`, `mtInfo` (`gk` = le groupe, `demo` pour un compte démo ; `fk` reste la firme, ses logos et ses
  règles ; un compte démo sans prop firm : « Compte libre ») ; `mtGroupes` : les groupes linkés scindés par monde, les comptes démo
  hors d'un groupe linké dans « Comptes démo » (toujours un groupe, même d'un compte : jamais « à part » avec les réels), les
  groupes démo en dernier ; « Tes comptes en séance » : les groupes réels, « À part », puis le sous-titre « Démo » (`.mt-st-dm`) et
  ses groupes (`.mt-grs-dm`) ; un groupe démo ouvre sa petite ligne par la pastille (« Démo · 2 comptes », `mtGrSous`,
  `small.mt-gr-dm`) ; « Ta discipline » de même (une règle « ×N » ne réunit jamais un compte réel et un compte démo). En Swing
  (`sw-trading.js`), la position et le compte démo portent la pastille.
- **La feuille d'une position** (`swfPosHTML`) : les comptes démo derrière « Tes comptes démo » (`data-swf="voirdm"`,
  `o.voirDm`), avec leurs groupes linkés ; jamais cochés d'office, sauf ouverte depuis un compte démo (`swcPosition(k)` : coché, la
  section ouverte).
- **La synchro Tradovate** (`sync.js`) : la liste des comptes à relier a son groupe « Comptes démo », en dernier (un nom qui ne dit
  pas « démo » prend « · démo », `nomOption`) ; un compte relié démo porte la pastille ; l'environnement « demo » de Tradovate ne
  relie jamais rien tout seul et se dit « Tradovate démo » (`envHTML`, sa bulle : ce n'est pas un compte démo de Minotor) pour qui
  a des comptes démo (les autres gardent « Démo » / « Live »). Au téléphone (760 px et moins, `sync.css`), un compte vu passe sur
  deux lignes : la liste de choix et « Ignorer » sortaient du panneau.
- Test : `demoops.mjs` (1440 900, 390 844).

### L'onboarding et la visite guidée (`outils/onboarding/`, `outils/swing/sw-ob.*`, `outils/tutoriel/`, `outils/swing/sw-tour.js`)

- **« Je débute »** propose « Commencer par un compte démo » (`obDmoPropHTML`, action `dmo-on` ; décochée par défaut :
  l'onboarding d'avant). Cochée, deux étapes facultatives (« Plus tard ») :
  - **« Ton entraînement »** (`obE_entrainement`, `OB_DMO` : aux règles d'une prop firm, ou libre sur ton simulateur ; action
    `dmo-type`) ;
  - **« Ton compte démo »** (`obE_demo` : la firme, la formule et la taille du comparateur — `wcfReglages` remplit objectif,
    drawdown et son type, perte max, sans prix —, ou un solde de départ sans objectif ni drawdown, réglables dans « Ajuster » ; nom
    facultatif, « Firme 50K · démo » par défaut, `obDmoNomAuto`).
- Le brouillon `OB.s.demo = {on, type ('firme' | 'libre'), c}` (`obDmo`, `obDmoOn`, `obDmoCarte`, `obDmoPret`, `obCartesFaites`).
- **« Tes comptes »** : chaque carte a la phase **Démo** (`OB_PH.demo` ; `.ob-phases` en quatre colonnes de 40 px au téléphone) :
  ni prix ni achat (`obAchete`, `obReglPanneauHTML`, `obOptionsHTML`), « Autre » facultatif (un compte libre, `obLogoCarte`,
  `obObjTxt`), ×N liés entre démos seulement.
- **`obEcrire`** : `acc.demo = true` (un challenge), nom « … · démo », règles « Aucun » / « Aucune » pour un compte libre, rien en
  comptabilité, jamais dans un groupe avec un compte réel, `hasChallenge` sans les démos, Mes comptes ouvert sur « Démo » pour qui
  n'a que des démos ; rien d'écrit si l'étape est passée. À chaque connexion ensuite (`enterApp`), un membre qui n'a que des
  comptes démo actifs arrive sur « Démo » (les comptes réels d'abord : un challenge réel actif → Challenges, sinon un financé réel
  → Financés).
- L'aperçu, le récapitulatif (ligne « Ton compte démo », « dont N démo ») et l'arrivée le disent (« 1 compte démo créé », la tuile
  « Ton compte démo est prêt » → `openPhase('demo')`, action `dmo-voir`). En Swing, le même chemin et le mode du compte démo
  (`swbDmoModeHTML`, `swbCartes`, `swbFaites`).
- **La visite guidée** : l'étape « Mes comptes » cite « Démo » (Scalping : une ligne de la liste ; Swing : une phrase), la carte est
  montrée dans « Démo » pour qui n'a que des démos (`tuPhaseComptes`, `swuPhase`), et `TU.dep.demo` y ramène
  (`applyPhase(D.demo?'demo':D.live?'live':D.phase)`). **`tuReveler`** (défaut d'avant corrigé le 18 octobre 2026) : la visite
  révèle sa cible encore cachée par l'apparition au défilement (`.jd-rv` sans `.in`) avant de la mesurer — sinon, quand
  l'observateur tardait (machine chargée, téléphone lent), la carte était mesurée décalée de 22 px et finissait sous la bande
  défilante. Au téléphone, la colonne de texte des cartes de « Où en es-tu » ne s'écrase plus à 0 px.
- Test : `demoob.mjs` (1440 900, 390 844, 360 740 ; un observateur retardé de 700 ms pour `tuReveler`).

### À valider avec l'utilisateur (valeurs de départ des comptes démo)

- L'argent : les alertes des positions démo gardées ; le partage de l'admin (l'usage compte la démo, les comptes de prop firm le
  réel) ; « Sans compte » = ni réel ni démo ; la fonction, la page et la colonne « Démo » de l'admin même quand aucun membre n'a de
  compte démo ; un membre qui n'a le swing que sur ses comptes démo n'a pas le filtre de mode de la comptabilité.
- Les Objectifs et l'accueil : la mesure « P&L de tes séances » en vue Démo, et sa bibliothèque sans argent ni financés ; les
  mesures qui ne dépendent d'aucun compte identiques dans les deux vues ; le plan de la semaine unique (le feu de la vue affichée) ;
  une position copiée sur un compte réel et un compte démo dans les deux vues (chacune sa part), une position hors compte en Réel
  seulement ; le compte libre sans objectif au départ de la course ; l'emplacement des trois sélecteurs.
- Les Statistiques et le Calendrier : le sélecteur dans la barre collée sur ordinateur, dans l'en-tête (qui ne reste pas collé) au
  téléphone ; la rubrique Comptes en démo (un anneau « Validés en démo », les prop firms sans argent, ni « Partager » ni
  « Comptabilité ») ; le panneau du jour en démo sans « Ajouter à ce jour » ; un jour démo ouvert depuis l'accueil ou les
  Statistiques passe aussi le Calendrier en Démo ; « Argent réel » choisi en réel revient au retour en réel.
- L'équation, la Discipline et le Mode Trading : un compte démo se calcule comme un challenge (type 1, arbre T1) ; l'historique lu
  est le réel, la démo seulement quand l'équation ne vise que des comptes démo (ou pour qui n'a que des comptes démo) ; le score de
  la Discipline (le jour, la série, la pastille du menu) compte les règles des comptes démo ; les règles de la firme suivie (flat,
  news, bulles de l'assistant) valent pour un compte démo ; le groupe « Comptes démo » du Mode Trading reste un groupe même d'un
  seul compte ; un groupe linké d'autrefois qui mêlerait réel et démo n'est scindé qu'à l'affichage.
- L'onboarding : le texte de « Commencer par un compte démo » et son état décoché par défaut ; les noms « Ton entraînement » et
  « Ton compte démo » ; le compte libre sans objectif ni drawdown par défaut ; toutes les firmes du comparateur, sans prix ; à
  l'arrivée, la tuile Démo secondaire (« Lancer la visite guidée » garde l'or) ; les cartes démo ×N liables entre elles ; « Autre »
  facultatif pour un démo ; au téléphone, la phase en quatre colonnes sans pastilles.
- La Communauté et le monde : le profil publié (« Trade depuis », prop firms, « Trader vérifié »), le niveau, les personnages, les
  montures et les succès ne comptent que le réel (un membre tout en démo reste « Citoyen ») ; le rapport de la semaine refusé en
  vue Démo par une fenêtre ; les Travaux bâtis sur la Discipline la lisent entière (règles des comptes démo comprises) ; le texte
  des états vides.

### Les tests des comptes démo

`demo.mjs` (le socle : la section, les cartes à 320 × 599, la fiche, la validation, « Passer en réel », l'assistant, les groupes
linkés, la palette — « Démo · actif », ouvert dans sa section) ; `demoargent.mjs`, `demosocial.mjs`, `demostats.mjs`, `demokal.mjs`,
`demoobj.mjs`, `demoaccueil.mjs`, `demoops.mjs`, `demoob.mjs` (1440 900 et 390 844, `demoob` aussi 360 740) ; les données :
`demodemo.mjs` (`DM_PLUS` après `SW_DONNEES` et `SW_PLUS`, `DM_SEUL`) ; le style : `apple.mjs` / `vert.mjs` avec `seul=demo`.

## Before 30, le site à part (`before30/`, projet Vercel « before30 »)

- **Retiré de Minotor** (choix de l'utilisateur, accord de Hichem) : plus d'entrée de menu, de vue, de fenêtres ni de
  code `before30*` dans `index.html`. Restent : `B30_TAUX_DEFAUT` / `B30_TAUX_MAJ`, `eurC`, `b30CsvParse` (lecture des
  relevés Tradovate) et la mention « Before 30 » du dossier d'un membre dans l'admin (lecture seule, son parcours).
- **Le site** : `before30/index.html` (coquille, Firebase 10.12 en module, même projet `seven-tracking`), `style.css`
  (la matière de Minotor à l'azur : verre liquide, pupitres « salle de contrôle », sol en perspective, mot géant en
  contour ; l'or reste à la pocket Minotor Trading), `js/donnees.js` (données, calculs, import CSV / PDF, démo),
  `js/ui.js` (composants maison : listes, calendrier, fenêtres, bulles `data-tip`, courbes, anneaux — rien de natif),
  `js/vues.js` (Accueil, Pockets en bocaux de verre, Le cap, Objectifs, Calendrier, détail d'une pocket et d'une
  journée), `js/app.js` (connexion, enregistrement, gestes). Pas de build : servi tel quel. Accès réservé à
  `hichemgff@gmail.com` (`B30_EMAILS`, écran « espace privé » pour les autres) ; **démo** à données fictives : `?demo`.
- **Données inchangées** : le champ `before30` de `users/{uid}` (`date`, `taux`, `tauxMaj`, `pockets`, `moves`,
  `goals`), relu tel quel. Le site **n'écrit que ce champ** : `setDoc(ref,{before30},{mergeFields:['before30']})`,
  et suit les écritures d'un autre appareil (`onSnapshot`). Il lit `accounting` pour « Ce que le trading finance ».
- **Minotor ne l'écrase jamais** : pour le document de Hichem (`B30_DOCS`), `saveUserData` passe par `jdEcrireUser` —
  chaque champ de premier niveau remplacé tel quel (`mergeFields` en `FieldPath`), `before30` exclu, un champ retiré
  effacé par `deleteField` (clés suivies dans `window._jdCles`) ; les autres membres s'écrivent comme avant. L'admin qui
  retire un compte n'écrit que `accounts`. **Le taux de change de Minotor** vit dans `data.taux` (`jdTaux`, repris une
  fois de `before30.taux`) : repères de l'accueil, bilan, convertisseur.
- **Adresse : https://before30-seven.vercel.app** (projet Vercel `before30`, `prj_d7BpofIgZyeyd3FYMPtV6hvwz7rb`, dossier
  racine `before30/`, déployé depuis `main` comme Minotor ; `before30.vercel.app` était déjà pris). Le `.vercelignore`
  de la racine s'applique AUSSI à ce projet : ne jamais y mettre `before30`. Côté Minotor, `vercel.json` redirige
  `/before30…` vers le nouveau site. **`before30/vercel.json`** (`git.deploymentEnabled` : `"claude/**": false`) : le projet Before 30 ne
  construit plus les branches de travail de Claude (elles le faisaient échouer tant qu'elles n'avaient pas le dossier :
  « Root Directory "before30" does not exist ») ; `main` et les autres branches se construisent comme avant. Google : ajouter `before30-seven.vercel.app` dans Firebase → Authentication →
  Settings → Authorized domains (sinon le site le dit et propose l'e-mail).
- Tests : `node before30.mjs 1440 900` (et 390 844 : écrans de la démo, payout, pocket, import CSV et doublons,
  journée, objectifs, Firebase simulé — seul `before30` est écrit) et `node b30minotor.mjs` (plus de vue, taux,
  écriture protégée). Vérifier le déploiement comme Minotor : SHA-256 de la page de production contre
  `sha256sum before30/index.html`.

## La couche de design v2 (« nouveau design »)

- Le design actuel (style Vercel + verre façon macOS) est injecté dans
  `index.html` entre `<!--JD-V2-->…<!--/JD-V2-->` (CSS) et
  `<!--JD-V2-JS-->…<!--/JD-V2-JS-->` (JS).
- **Sources** : `outils/design/` (`v2.css` … `v13.css`, `v2-body.js` … `v7.js`, `v10.js`, `v11.js`,
  `v2-head.html`). Pour modifier le design : éditer ces fichiers puis lancer
  `python3 outils/design/injecte.py`, qui réécrit les deux blocs. Ne pas éditer
  ces blocs directement dans `index.html` (ils seraient écrasés).
- Tout est scopé sous `html.v2` ; `html.v2-calme` = mouvement réduit.
- `v2-body.js` contient un normaliseur de casse qui passe les textes en
  MAJUSCULES en casse de phrase : exclure un bloc avec `data-casse="non"`.
- Attention aux règles globales existantes : par exemple `.or{color:…!important}`,
  `.pos/.neg` en `!important`, et les champs de `.view` très spécifiques
  (préfixer par `#soc-host` ou un id pour les surcharger). **Toutes les ombres portées sont retirées**
  (`html.v2 :where(body *:not(canvas)){box-shadow:none!important}`, `v2.css`) : un anneau, une coche vide ou un
  liseré indispensable passe par une **bordure** (ou un `box-shadow … !important` sous un sélecteur plus fort).

## Le style Apple (`outils/apple/`, choix de l'utilisateur, 13 octobre 2026)

« Prends tout ce qu'il y a dans developer.apple.com/design et applique-le au site », puis « regarde la librairie entière
d'Apple, tu as tous les éléments possibles » et « j'aime pas le gris des cartes ». Les composants d'iOS 26 et de macOS 26
(Liquid Glass), à leurs mesures (relevées dans Framework7 v9, licence MIT). Trois parties :
- **`apple.css`**, injecté **en tout dernier** par `outils/comparateur/injecte.py` (après `vert.css`) ; chaque règle est
  forcée par `html.v2 :is(<sélecteurs>,#ap#ap#ap#ap)` (comme le `#vc` de `vert.css`). Le monde (`#md`), la citation du jour,
  le bilan, le code et Before 30 gardent leur police ; l'admin est au même style que le reste du site depuis le 15 octobre 2026.
  - **La police d'Apple partout** (`--ap-font` : `-apple-system`, le vrai SF Pro sur Mac, iPhone et iPad, Inter ailleurs ; SF
    Pro et les SF Symbols ne peuvent pas être servis par un site) ; les grands titres en SF Pro Display gras, approche serrée.
    Geist ne sert plus que là où `apple.css` ne passe pas.
  - **Les couleurs sémantiques du mode sombre** (`--ap-*` : libellés, séparateurs, remplissages, couleurs système) ; `--v-*` et
    `--bg` ramenés à Apple (noirs francs, filet `rgba(84,84,88,.34)`, texte secondaire `rgba(235,235,245,.62)`).
  - **Le fond noir franc** (plus de grille dorée ni d'aurore : `body::before/::after`, `.v2-aurore`, `.jd-aurora`, et `.v2-grille` de `v4.js` — la grille de points d'or qui s'allumait autour de la souris, oubliée jusqu'au 16 octobre 2026) et **aucun
    décor** (choix de l'utilisateur : « les retirer ») : ni sol en perspective, ni halo qui suit la souris, ni rayon, ni
    projecteur, ni inclinaison des cartes. **Les mots géants restent** (« pas si dégueu, mais à adapter au style Apple ») :
    lettres pleines très discrètes (dégradé `rgba(235,235,245,.085)` → `.012`), SF Pro Display 800, approche −0,055 em ; les
    rangs en filigrane de même.
  - **Les cartes : le verre sombre**, plus le gris plein `#1C1C1E` (essayé puis refusé : « j'aime pas le gris des cartes ») —
    `--lg-teinte` `rgba(20,20,22,.6)`, voile clair en haut, filet `rgba(255,255,255,.085)`, arête de lumière en haut, pas
    d'ombre portée.
  - **La barre du haut** (et sa bande) : le verre noir flouté de la barre d'outils de macOS 26 ; recherche, cloche, menu et
    compte en **boutons de verre** ronds ou en capsule. **Le menu** : la barre latérale flottante de macOS 26 (verre, 24 px de
    rayon à partir de 1 200 px), sélection grise de 10 px de rayon (plus de trait d'or : `::before` / `::after` de
    `.nav-item`), titres de groupe en 11,5 px gras gris.
  - **Les boutons** : l'action principale est **la capsule « bordered » d'Apple teintée d'or** (`--ov-*` redéfinis : aplat or à
    20 %, texte or pâle, ni dégradé ni liseré ; les listes d'`or-verre.css`, plus `.obj-btn.dore` et `.cpt-b1`) ; les autres,
    **la capsule de verre d'iOS 26** (verre clair `rgba(255,255,255,.075)`, arête de lumière, libellé blanc en 600, ressort au
    clic) ; détruire, la capsule teintée de rouge ; **les boutons ronds** (⋯, ‹ ›, ×, étoile, − +, fermer) : le bouton de verre
    circulaire ; un choix déjà en vigueur (« Aujourd'hui ») est éteint.
  - **Les sélecteurs segmentés** (les rails de période, de phase, de vue… : la liste `acc-seg` … `sp-e-seg`) : la piste grise
    d'Apple (`rgba(118,118,128,.24)`) et le pouce gris `#5C5C61` (`--nr-on` : les onglets choisis d'`or-rare.css` aussi) ; les
    rails d'onglets d'une fenêtre (`.cpa-tabs`, `.cpf-ptabs`, `.pf-nav`) : les onglets seuls. **Les pastilles de filtre**
    (couches du calendrier, catégories du dictionnaire, jours…) : capsules grises, pouce gris quand elles sont choisies.
  - **Les interrupteurs d'iOS 26** : piste `#39393D`, **pouce blanc en capsule**, vert d'Apple quand c'est activé, pour toutes
    les formes de la maison (`.pf-sw`, `.cpa-int`, `.ob-sw`, `.cm-sw-t`, `.cc-sw`, `.cpf-sw`, `.cpf-tgl`), plus larges qu'avant
    (52 × 26 pour la plupart).
  - **Les champs** : un remplissage gris discret, sans creux ni filet, un anneau clair au focus ; les listes de choix maison
    (`select.jd-sel`) en capsule de verre ; **les recherches** en capsule grise — le champ d'une capsule à icône (`.cpt-q`,
    `.cpf-search`) reste transparent et prend toute la capsule (règle à cinq identifiants : celle des champs en a quatre et ses
    `:not()` la faisaient passer devant, un rectangle gris derrière « Une firme, une formule… », bug du 14 octobre 2026) ; une
    liste de choix à logo (`select.jd-sel-logo`, la prop firm de la fiche) garde ses 38 px à gauche ; un texte éditable d'une
    liste (règles de la fiche) n'a qu'un léger fond qui épouse le texte, sans anneau. Test : `champs.mjs`. **Les cases à cocher de macOS** : carré arrondi
    gris ; cochée, vert d'Apple et coche **blanche** ; les coches de la Discipline : le rond plein des Rappels.
  - **Menus et popovers** (`.jd-cf-pop`, `.cpt-menu`, menus de la barre, calendrier maison, `.st2-pop`, `.cm-menu`, `.cpf-pop`…) :
    le verre épais (`--ap-plaque`, flou de 36 px), 18 px de rayon, lignes surlignées en gris. **Les alertes d'iOS 26**
    (`jdAlerte`, `jdConfirmer`, `jdDemander`) : plaque de verre de 34 px de rayon, texte à gauche (titre 17 px, texte 15 px gris),
    deux boutons capsule de 48 px côte à côte. **Les grandes fenêtres et les feuilles** (centre d'ajout, Configurer, fenêtre de la
    courbe, feuille de la Communauté…) : verre épais, 32 px de rayon. La palette et l'aide : verre épais, le symbole blanc sur une
    tuile grise (plus d'or). **Les bulles d'aide** (`.cpf-tip` et celles des graphiques) : celles de macOS 26.
  - Les tableaux en listes de macOS, des barres de défilement fines, **l'anneau de focus clair** (`outline-color`, plus l'or).
- **`symboles.js`** — **les icônes façon SF Symbols** : `JD_SF` (145 tracés pleins sur la grille 56 × 56 de Framework7 Icons
  5.0.5, licence MIT recopiée en tête du fichier) et `jdSF(nom, classe)`. Fabriqué par
  `python3 -I outils/apple/symboles.py <dossier svg de framework7-icons>` (la liste `NOMS`, tracés à deux décimales ; le `transform="translate(…)"` d'un tracé ou de son `<g>` est appliqué aux coordonnées — sinon une quinzaine de symboles, `money_dollar_circle`, `building_2`, `layers`… sortaient décalés en haut à gauche). Injecté
  **en tête** du bloc `JD-V2-JS` (`outils/design/injecte.py`) : le menu latéral (`JD_V2_SF` de `v2-body.js`), la palette
  (`ICO_SF` d'`index.html`) et l'aide (`ICA_SF` de `v3.js`) s'en servent d'eux-mêmes.
- **`apple.js`** puis **`apple-icones.js`**, à la fin du bloc `JD-V2-JS` (le dernier de la page, après tous les modules) : la
  recherche et le bouton du menu (masques), la cloche et `BARRE_IC` ; puis **les 22 jeux d'icônes des modules** (`A2_ICO`,
  `CPT_IC`, `EQ_ICO`, `MT_ICO`… ; table `C` des noms qui reviennent, `P` de ceux propres à un module) : chaque entrée reçoit
  son symbole dans le `<svg>` du module (un `<svg class="jd-sfi">` intérieur à 88 % de la case, `path.jd-sfp` plein), qui
  garde sa classe et sa taille ; une entrée sans équivalent garde son tracé ; l'admin a les siens (`ADM_SF` de `pilotage.js`) et le monde garde les siens. Une
  nouvelle icône : un nom de `JD_SF` dans la table (et dans `NOMS`, puis relancer `symboles.py`, s'il manque).
- **Les vrais SF Symbols** (demandés par l'utilisateur) : **impossibles sur un site**. La licence d'Apple les réserve aux apps
  de ses plateformes (images « fournies par le système » des accords Xcode et SDK d'Apple ; un site n'y entre pas), et ce sont
  des caractères privés que seule la police SF des développeurs sait dessiner : ni Windows, ni Android, ni même un Mac ou un
  iPhone ordinaire ne les afficherait (des carrés vides). Le jeu de Framework7 (MIT, dessiné pour leur ressembler) reste.
- **`apple-ui.js`, le socle** (deuxième passe du 13 octobre 2026, captures à l'appui : « le vert n'est pas une couleur
  d'accent ! le vert doit être représenté que pour du gain ou positif », « la matière certificat, à laisser que pour les cards
  challenge certificat, ça fait trop sinon », « je veux pas de transparent sur les bougies ou barres de progression », les
  ronds à crans, les frises et les cartes à liseré « pas au style d'Apple »). Injecté **en tête** du bloc `CPF-JS`
  (`outils/comparateur/injecte.py`) ; styles `.ap-*` à la fin d'`apple.css` :
  - `apAnneau(p, {t, ep, w, c, tip, lib})` — **l'anneau d'Activité** : trait épais, bouts ronds, départ à midi, piste opaque
    `#2C2C2E`, couleur pleine, il se trace à l'arrivée ; `apAnneau([{v, t}, …])` = l'anneau partagé (gagnés / perdus) façon
    Swift Charts. **Plus aucun anneau à crans, graduations, aiguille, bouton au bout de l'arc, lueur ni bague qui tourne.**
  - `apJauge(v, max, {note})` (une note sur 10 dans un petit anneau : vert de 7 à 10, orange de 4 à 6, rouge en dessous),
    `apProg(p, {t, h})` (la piste d'Apple : capsule opaque, part faite pleine), `apBarres(L, {w, h, gap, max, r})` (barres pleines
    aux coins arrondis autour d'une ligne de zéro en filet plein ; un zéro = un petit trait orange), `apSpark(L, {w, h, base})`
    (la petite courbe de la Bourse : trait plein, ligne de départ en filet), `apTon(x)`.
  - Tons : `.ap-t-pos` (un gain, `#30D158`), `.ap-t-neg` (une perte, `#FF453A`), `.ap-t-ora` (équilibre, retard, `#FF9F43`),
    `.ap-t-neu` (ni gain ni perte, le gris d'Apple `#8E8E93`), `.ap-t-bl`.
  - **La liste des Réglages d'iOS** : `.ap-gr` > `.ap-gr-t` (titre), `.ap-gr-b` (le bloc) > `.ap-li` (`.ap-tu` tuile grise de
    30 px au symbole blanc, `.ap-li-t` avec `<b>` / `<em>`, `.ap-li-v` la valeur, `.ap-li-ch` le chevron ; séparateur fin à 60 px),
    `.ap-gr-p` (la note) ; **la pastille** `.ap-badge` (capsule `#2C2C2E`) ; **la page de calendrier** `.ap-date`.
- **Les règles du style Apple** (elles priment sur les choix plus anciens qui les contredisent, ci-dessous) :
  - **Le vert `#30D158` ne dit qu'un gain ou une valeur positive** (montant, %, barre, point, courbe d'un gain ; la progression
    d'un compte en gain ou d'un objectif atteint ; « Validé », « Payé ») — **jamais un accent** : ni point d'état (« en direct »,
    « à jour »), ni icône, ni bordure, liseré, lueur, anneau autour d'un logo, tuile d'icône, fond de pastille / case / carte, ni
    couleur de phase (Financé n'est plus vert, Live plus violet en accent). Le rouge `#FF453A` de même pour une perte ;
    l'orange pour l'équilibre et le retard ; l'or pour la marque et l'action principale ; **tout le reste aux couleurs de libellé
    d'Apple** (blanc, `rgba(235,235,245,.6)`, gris opaques `#1C1C1E` / `#2C2C2E` / `#3A3A3C`, gris système `#8E8E93`).
    Une couleur d'identité (rubrique, firme) ne va plus sur une bordure : au plus dans une tuile d'icône.
  - **Les cartes** : le verre sombre, sans liseré coloré, sans lueur de coin, sans bordure verte / rouge, **sans mot géant ni
    numéro en filigrane à l'intérieur** (le mot géant reste permis une fois par page, dans le pupitre du haut), sans pointillés
    (sauf une zone de dépôt), sans hachures, sans décor qui tourne, respire ou balaie.
  - **La matière certificat** (fond noir, lueur verte dans le coin, liseré vert) : **seulement** les cartes certificat de la
    vitrine (`.a2-ce`) et la fenêtre du certificat (`#vc-ov`). `apple.css` rend neutres `--vc-f`, `--vc-b`, `--rc-*`, `--cg-*`,
    `--cr-*` partout ailleurs, `--ve` / `--ve-t` (liserés, bords) = filet blanc à 10 %, `--ve-p` (points, icônes) = `#8E8E93`,
    `--ve-an` / `--re-an` (anneaux) = le vert / le rouge pleins ; le mode boss (`.acc-boss`) garde son vert.
  - **Graphiques et jauges pleins, jamais translucides** : barres, bougies, pistes, anneaux, traits ; pistes opaques `#2C2C2E` ;
    « rien » = pas de barre (ou un trait gris), jamais une barre vide en contour ou en pointillés.
  - **La bande défilante** façon Bourse : logos sans anneau de couleur, petites courbes pleines, séparateur gris.
  - Restent tels quels (choix de l'utilisateur) : la médaille E des comptes (sans le taureau), la porte du coffre, la vitrine des
    certificats, le graphique « cours et volume », le mode boss, les interrupteurs verts d'iOS, la coche verte d'une règle tenue.
  - **Le contrôle `apple.mjs`** (`node apple.mjs 1440 900 [seul=vue,…] [cat=…] [detail]`) : vue par vue, ce qui sort encore du
    style — `accent` (vert / rouge hors d'un gain / d'une perte), `certificat` (lueur), `liseré`, `crans`, `translucide`,
    `filigrane`, `icone` (icône au trait qui n'est pas un symbole) ; détail dans `shots/apple.json`.

## Le mode clair (`outils/apple/clair.*`, choix de l'utilisateur, 18 octobre 2026)

« Le site en mode clair pour les gens qui ne sont pas fans du côté sombre, utilise la bibliothèque d'Apple » : tout le
nouveau design existe aussi **en clair, aux couleurs sémantiques du mode clair d'Apple** ; **le sombre reste l'apparence par
défaut et ne change pas d'un pixel** (le test le vérifie). L'ancien thème reste sombre.
- **Le réglage** : **Mon profil → Préférences → « Apparence »** (`jdApparenceHTML`, `#pf-apparence` : Sombre · Clair ·
  Automatique en sélecteur segmenté, `role=radiogroup`, ← → Début Fin ; Automatique suit l'appareil et le dit — « Comme ton
  appareil : en ce moment, clair » —, et suit son changement le soir venu, `JD_APP_MQ`), **la palette ⌘K** (« Passer en mode
  clair / sombre », groupe Aide) et **le menu du compte** (photo de la barre du haut : « Mode clair » / « Mode sombre », juste
  avant la déconnexion, `moiRemplir` enveloppé). `jdApparence('sombre' | 'clair' | 'auto')` : gardée sur l'appareil
  (`localStorage` `jd-apparence`) et sur le compte (`data.apparence`, écriture muette : un autre appareil la reprend à la
  connexion, `jdApparenceCompte`) ; posée **avant le premier dessin** par `clair-tete.js` (bloc `JD-CLAIR-TETE`, juste après la
  balise viewport : pas d'éclair sombre), sur `html.clair` ; `jdClair()` = la page est en clair maintenant (nouveau design
  seulement). Le passage se fait d'un coup (`html.jd-app-bascule` coupe les transitions des modules le temps d'une image),
  la barre du navigateur suit (`theme-color` `#F2F2F7` / `#070605`), l'événement `jd-apparence` le dit aux scripts.
- **Les couleurs : `clair.py` donne à chaque couleur des feuilles sa jumelle claire** (`light-dark(claire, sombre)` posée
  après la déclaration d'origine ; une valeur en `var()` et une propriété personnalisée l'ont dans un bloc `@supports
  (color:light-dark(#000,#fff))` juste après la règle) — ~9 300 déclarations, ~1 500 blocs. `light-dark()` choisit selon
  `color-scheme` : `dark` partout par défaut (`:root`), `light` sous `html.v2.clair` (`clair.css`). Le choix dépend du rôle de
  la propriété (`ROLE` : texte, fond, bord, trait, ombre ; une variable prend le rôle de ceux qui la lisent, sinon celui de
  son nom, `role_du_nom`) : un texte blanc → le libellé d'Apple `#1D1D1F`, un gris de texte → le libellé secondaire
  `rgba(60,60,67,…)` ; le noir de la page → `#F2F2F7` (fond groupé), une carte `#1C1C1E` / `#141416` → blanc, `#2C2C2E` →
  gris 5 `#E5E5EA`, `#3A3A3C` → gris 4 `#D1D1D6`, le pouce `#5C5C61` → blanc (`GRIS`) ; un voile blanc qui éclaircit le noir →
  un voile noir qui assombrit le blanc ; un creux noir (champ, piste) → le remplissage discret d'Apple ; **les couleurs
  système** (`SYS`) prennent leur version claire — marques `#34C759` / `#FF3B30` / `#FF9500`, **texte en variante
  accessible `#248A3D` / `#D70015` / `#C93400`** ; une couleur d'identité pâle (faite pour le noir) est assombrie en OKLCH
  jusqu'à 4,5:1 sur le blanc pour un texte, 3:1 pour un trait ; un texte posé sur un aplat de couleur ne bouge pas. **Une
  variable d'une couleur système que lisent surtout des textes** porte la variante accessible (plus sombre) : un fond, un trait,
  un bord ou une ombre qui la lit prend la marque (`__marque__`, `var_marques` : `background:light-dark(#34C759,var(--green))` —
  les barres « Pour toi » de Cycles sortaient en vert foncé à côté du rouge vif). **La cascade de la règle est gardée** : une
  jumelle posée dans le `@supports` est suivie de ce que la règle déclarait après elle sur les mêmes propriétés (`suite_supports`,
  `famille` : un raccourci et ses détails, `-webkit-` compris) — un `background` reposé après la règle effaçait sinon son
  `background-size`, son `background-clip:text` ou son `background-image`, **en sombre aussi** (le reflet `.jd-sheen`, le voile du
  verre de l'état vide des comptes, de la barre de la fiche et de l'Empire). **Les variables en triplets** lues par
  `rgb(var(--t))` reçoivent une jumelle `--t-clair`. `clair.py` est **idempotent** (il retire
  d'abord les jumelles du passage d'avant : **les sources n'écrivent jamais `light-dark(`**) et tourne **à la fin des deux
  injecteurs** (`outils/design/injecte.py`, `outils/comparateur/injecte.py`) ; seul : `python3 -I outils/apple/clair.py`
  (`--rapport` : les transformations les plus fréquentes).
- **`clair.css`** (écrit à la main, `<style id="jd-clair">` en tout dernier, que `clair.py` ne touche pas) : l'interrupteur
  (`color-scheme`), et ce qui **reste sombre** en clair (`--jd-cs:dark;color-scheme:dark` sur son conteneur) — le monde 3D
  (`#md`), les certificats (`#vc-ov`, des images à partager) et **la vitrine des certificats** (`.a2-ce` de l'accueil et du
  coffre-fort, hors la carte « + N dans la comptabilité » : chaque carte est le certificat lui-même — le noir, la lueur et le liseré
  verts, le record en or, le montant en blanc —, posée sur la plaque blanche avec une ombre douce, l'ombre chaude d'un objet doré
  pour le record, l'anneau de focus du clair ; le rail qui défile gagne en bas la place de cette ombre et la rend par sa marge, la
  page ne bouge pas ; capture de l'utilisateur, 19 octobre 2026 : en clair, le record était un dégradé d'or à moitié blanc au
  montant noir, les autres des cartes blanches), la porte du coffre (`.vt-cf2`), les moments plein écran qu'on
  regarde dans le noir (`#sf-story`, `#wow-cine`, `#mt-cine`), **la carte du Nasdaq 100 du Mode Trading** (`.mt-carte`, hors
  `.mt-carte-att` : le dessin de TradingView gardé tel quel par l'utilisateur — cadre noir, sept crans, texte blanc —, posé
  comme un écran dans le bloc clair ; ses jumelles mettaient le texte des cases en noir sur le rouge et le vert foncés ; la
  ligne de la source, dessous, suit la salle) ; **le papier du bilan** (`.cpb-doc`, `#cpb-print`) garde ses
  couleurs de page blanche dans les deux apparences (`SANS` : ses règles n'ont pas de jumelle) ; les teintes de blocs du
  Mode Trading mêlées au noir plutôt qu'au blanc (`--mt-ct`, `--mt-ci`) ; les pastilles des jours du calendrier sur le gris 5 ;
  **les logos des prop firms et des plateformes gardent leur tuile sombre** (`#1C1C1E`, comme une icône d'app garde son fond :
  ils sont dessinés pour le noir, souvent en blanc, et disparaissaient sur la tuile devenue blanche — 116 emplacements) —
  `.jd-flogo`, `.cpf-logo`, `.cpf-plat`, `.cpt-lg`, `.v7-firme`, `.cy2-f-lg`, `.vt-cp-lg` qui portent une image, et
  `.obj-c-logo` ; une nouvelle tuile de logo s'ajoute à cette liste (`logoclair.mjs` la trouvera sinon).
  **Une retouche du clair va dans `clair.css`** (sous `html.v2.clair`), jamais en `light-dark()` dans un module.
- **La matière claire** (choix de l'utilisateur, 18 octobre 2026 : « c'est trop clair partout… on dirait que t'as juste fait une
  conversion du sombre », « la clair doit être au même niveau que la sombre ») : les jumelles donnent les couleurs, pas la matière.
  La fin de `clair.css` redéfinit en clair les jetons de la matière (`--lg-*`, `--ap-verre*`, `--ap-arete`, `--ap-plaque*`,
  `--ap-piste`, `--ov-*`, `--v-mesh`), chacun en `light-dark(clair, sombre)` (ce qui reste sombre les lit tels qu'en sombre) :
  - les plaques **blanches, un filet, une ombre douce en deux couches** (`--jd-ombre`, glissée dans `--lg-arete` : elle va d'elle-même
    à chaque plaque qui porte l'arête ; celles qui n'en avaient pas ont leur liste) ; la page `#EBEBF0` (un gris un peu plus soutenu que le fond groupé d'iOS : les
    plaques blanches s'en détachent), sous le Mode Trading aussi ;
  - la barre du haut et le menu en **verre blanc** (le menu flotte avec son ombre ; la loupe et le bouton du menu, masques posés par
    `apple.js`, prennent l'encre du clair) ; les boutons de verre blancs ; menus, fenêtres, alertes et palette en verre épais clair à
    vraie ombre ;
  - **les pouces blancs à l'ombre d'iOS** : sélecteurs segmentés, pastilles et onglets choisis, interrupteurs ;
  - **l'or de l'action principale plus dense** : la capsule teintée, un filet d'or, le texte d'or bruni `#5E4300` (jamais l'or plein) ;
  - les mots géants plus discrets ; **la médaille des comptes** au métal clair (le dégradé du ton vers le blanc, la piste d'une teinte
    pâle du ton, comme les anneaux d'Activité en clair) ;
  - **la porte du coffre** : un cadran noir entier posé comme un objet (sa bague des mois comprise, un peu de marge, un filet d'or, une
    ombre douce), plus la grande ombre noire autour ;
  - le taureau d'or un peu plus profond sur le blanc (barre, équation, Mode Trading), celui du net réel sur sa tuile sombre ;
  - l'écran d'accès (champs et onglets d'Apple en clair, nappes d'or à peine), l'onboarding et le bandeau de Mon profil sans lavis ;
  - les couleurs d'identité posées par script (les points et symboles des catégories du dictionnaire) : leur clarté plafonne,
    `oklch(from var(--c) min(l, .66) c h)` sous `@supports`.
  Les ombres passent par des `!important` à cinq identifiants (`#jdc`), plus forts que la règle qui les retire toutes (`v2.css`) et que
  les `#ap` d'`apple.css`. Le sombre ne change pas d'un pixel.
- **La deuxième passe** (même jour, après « c'est mieux » ; relevée vue par vue à 1 440 et 390 px, puis par un contrôle des cartes
  plus sombres que la page, des tuiles blanches sur blanc et des sélections invisibles) — **deux idiomes de sélection en clair** :
  - **sur une piste** (sélecteur segmenté), le pouce blanc **et l'ombre d'iOS** — y compris les pistes des modules (la feuille
    « Saisir ma séance », la fiche, Mes comptes, Comparer, les stratégies, les niveaux de l'équation, la compta, le bilan, le Swing,
    le sommaire des Statistiques, la bascule Scalping · Swing) ;
  - **hors d'une piste** (une tuile, une pastille, une date : `#5C5C61` devenait blanc sur du blanc), **le libellé d'Apple en plein
    et le texte en blanc**, comme la date choisie du Calendrier d'iOS — le jour d'une séance (`.sj-j`), l'actif et les comptes d'une
    position (`.swf-ti`, `.swf-c`), ta forme et les repères du stress test du Swing (`.sw-fo`, `.sw-pr`), le départ d'une stratégie
    (`.eq-cr-d`), la branche de l'avis (`.eq-avv-br i`), le jour de Comparer (`.cc-j.on`), aujourd'hui dans le calendrier
    (`.kal-j.auj .kal-j-n`) et dans les cinq semaines de la Discipline (`.dsc-mj.auj b`), et dans la Communauté (19 octobre
    2026) « Dans » et les pièces jointes du compositeur (`.cm-compo-dans`, `.cm-chip`), les jours d'une séance (`.cm-jours`),
    ton style (`.cm-e-tags`), les comptes d'un graphique (`.cm-pk-cpts`), les façons de trouver un trader (`.cm-xp-mb`) et les
    filtres d'À explorer (`.cm-xp-ch`) — leur pouce blanc disparaissait sur la carte blanche du compositeur ;
  - **une carte posée sur la page est blanche** et porte l'ombre des plaques (le voile clair du sombre devenait un voile gris plus
    sombre que la page) : le conseil des Statistiques (`#st2-faire .st2-ct`), le mur vide d'un profil, les intentions du
    comparateur, et dans les pages pleines de l'équation ce que Minotor voit (`.eq-lu`), les cartes à choisir (`.eq-fq.ch .eq-fq-b`,
    `.eq-chp .eq-s3` — la choisie cerclée du libellé) et les comptes de la fiche d'un voyant (`.eq-cp`) ; **une tuile dans une plaque
    blanche** prend le gris du fond groupé `#F2F2F7` (la mosaïque d'Explorer) ;
  - le sommaire de la fiche : **la lentille grise** d'iOS (`.cpd-nav-pil`) ; les capsules de verre de l'équation et du Mode Trading
    (« Ta stratégie », « Choisir · 36/36 ») : le bouton blanc et sa petite ombre ; **les curseurs** (la part réinvestie, le stress
    test) : le bouton blanc d'iOS ; **les champs** sans le dégradé du creux (il faisait une bande grise en haut) ; **le score de
    l'équation** (`.eq-sa`, dessiné avec les couleurs du sombre dans ses attributs) : une piste pâle du ton du feu et l'arc des couleurs
    claires ; le mot d'or du titre du comparateur plus profond ; la période affichée des Objectifs et le jour des Statistiques en gris
    visible.
- **Ce qui se dessine en script** : `jdClairCouleur(c, rôle)` (`clair.js`, même lecture que `clair.py` : 'texte', 'trait',
  'bord', 'fond', 'plaque') ; **les graphiques Lightweight Charts** passent par lui d'eux-mêmes (`window.LightweightCharts`
  habillé à son chargement, `jdLcHabiller` : options, séries, données colorées, lignes de prix, marqueurs `setMarkers`) et **se repeignent quand
  l'apparence change** (`jdLcRepeindre`) ; leur fond reste transparent. **Une couleur écrite dans un attribut `style` (le HTML
  d'un module) ou dans un canvas n'a pas de jumelle** : passer par une classe ou une variable de feuille, ou par
  `jdClairCouleur`.
- **Les nouveautés venues de main** (fusion du 19 octobre 2026 : le mode Swing de chaque section, le débrief, la story, le
  direct, les séances vérifiées, l'horloge et la voix du Mode Trading…) prennent leurs jumelles d'elles-mêmes ; la vidéo de la
  story est dessinée en noir dans son canvas (une image à partager, comme un certificat), sa feuille suit l'apparence ;
  `clairswing.mjs` passe aussi les sections Swing de main. En sombre, la fusion a été comparée à `main` au pixel près, vue par
  vue et dans les deux modes, animations arrêtées : identique, à quelques niveaux de tramage près dans les dégradés (invisibles).
  En clair, `cmdirect.mjs` lit le rouge des badges du clair (`#FF3B30`) : il passe dans les deux apparences.
- Tests : `clair.mjs` (le sombre identique par défaut, le réglage à la souris et au clavier, Automatique qui suit l'appareil,
  le choix d'avant le premier dessin, le compte qui le garde ; **en clair, chaque vue lisible** — chaque texte visible face au
  fond qu'on voit derrière lui, aucun bloc resté noir —, ce qui reste sombre (la vitrine des certificats comprise : sa matière, le
  record, l'ombre, la page qui ne bouge pas, la carte « + N » qui suit l'apparence), le papier du bilan identique, les graphiques, la
  palette, le menu du compte, l'ancien thème, le téléphone) et `logoclair.mjs` (chaque logo de prop firm ou de plateforme, dans
  21 vues et les deux apparences, se voit au moins aux trois quarts de ce qu'il montre sur sa tuile sombre) et `clairswing.mjs`
  (le mode Swing et les pages venues avec lui). Un contrôle inactif (`[disabled]`, `.futur` : un jour à venir) est hors du
  contrôle des contrastes, comme le veut le WCAG. **`JD_CLAIR=1`**
  fait tourner n'importe quel test en clair
  (`base.mjs` pose `jd-apparence` avant le chargement) : `JD_CLAIR=1 node comptes.mjs`.

## La Communauté (dans `index.html`, hors couche v2)

- `soc*` : socle (publication `socPublier`, classement, Comparer les séances, replay `rp*`).
  **Comparer les séances** et le **Classement** vivent dans un module à part : `outils/communaute/comparer.js`
  et `comparer.css` (préfixe `cc-`, injectés par `python3 outils/comparateur/injecte.py` : CSS juste avant
  `responsive.css`, JS après l'Équation). Il **redéfinit** `socComparerHTML`, `socClassementHTML`, `rpBarre`,
  `rpMaj`, `wowCineOuvrir` / `wowCineFermer`, `scMonter`, `scMaj`, `scMonterTout`, `socMemeBougieHTML` et
  `socConsensusHTML` (une déclaration plus tardive remplace celle d'`index.html` : modifier le module, pas ces
  fonctions-là dans `index.html`). **Au style d'Apple** (choix de l'utilisateur, 13 octobre 2026) : plus de violet d'identité (ni bordure, ni liseré, ni anneau, ni lueur), sélecteurs segmentés au pouce gris, pastilles grises, vert / rouge pleins pour les seuls résultats. **Refait le 19 octobre 2026** (« quelque chose d'exceptionnel », sans rien ajouter). En tête, **une plaque éditoriale** (`.cc-tete` : « Aujourd'hui · Comparer les séances », le jour en titre et l'année en gris, « Jour commun », la pile d'avatars, quatre chiffres à filets — traders, trades, comptes, de … à … ; plus de numéro géant, de sol, de halo ni de point « en direct ») et le **rail de dates maison** (`.cc-j`, plus de `<select>`) : une case par jour, sans boîte (jour, date, pastilles des couleurs de ses traders, bulle `data-tip` des noms), les **jours communs** à deux traders sur une case grise, le jour choisi au pouce gris, aujourd'hui marqué d'un petit point gris, les bords en fondu, interrupteur d'iOS « Seulement les jours communs » (`CC.communs`), flèches ‹ › et défilement horizontal (au doigt sur mobile), flèches du clavier. Puis **une liste groupée d'Apple** (`.cc-liste-g`, conteneur `ccl`) : l'axe commun du jour en tête (`.cc-axe` : « Heure de Paris », les heures, « Net du jour ») et **un menu déroulant par trader** du jour (`.cc-tr`, toi d'abord puis par pseudo) : avatar (`sfAvatar`, sans anneau), **sa couleur** en pastille de légende (`.cc-pt`) devant le pseudo, le contrat en pastille grise (`.cc-ct`, part sous 430 px), dessous « N comptes · N trades · 09:32 → 11:49 » (`.cc-qui-m` ; les heures partent sous 720 px de liste, elles restent dans la bulle de la frise), **frise** de ses trades en barres pleines sur l'axe commun du jour (`.cc-fr`, heure de Paris, `ccBornes`, `ccAxeHTML`), **net du jour publié** (la vraie somme des comptes, vert / rouge plein), chevron (plus de bloc de chiffres `.cc-chif`) ; **replié par défaut**, `aria-expanded`, Entrée / Espace, « Tout déplier ». Déplié (`ccPanneauHTML`, dessiné seulement à l'ouverture) : bascule **Regroupé / Par compte** en sélecteur segmenté (`role=radiogroup`, flèches), **Regroupé par défaut** — `ccRegrouper` réunit les trades copiés d'un compte à l'autre (même entrée, sortie, heures, sens, quantité et contrat ; la k-ième copie d'un compte avec la k-ième des autres), net = somme des copies, marqués « ×N comptes » (`.cc-x`, pastille grise, bulle : les comptes) dans la **liste des trades** sous le graphique (heure de Paris ; Long / Short en pastilles grises ; survoler une ligne allume le trade, `ccSurligne`) — **jamais d'étiquette « ×N » sur les graphiques** (retirée, choix de l'utilisateur) ; un seul graphique (un par contrat si MNQ et MES le même jour). Par compte : un graphique par compte (logo de la firme). Le graphique (`.sg.sg-com`) : sans liseré, réticule gris, son état (« tracé simplifié », « affiché en 5m ») en gris. Le panneau ouvert est aéré, sans boîte dans la boîte : le graphique en écran sombre (`#0E0E10`), le rejeu à plat, les trades en lignes à filets. Les choix (déplié, mode) se gardent par trader pendant la visite (`CC.ouv`, `CC.mode`). Le rejeu est habillé (`rpBarre` : la barre de lecture d'Apple — bouton de verre, piste opaque #3A3A3C, part lue #AEAEB2, pouce blanc —, heure de Paris `E.dec`, net à l'instant, **vitesse** ×1 ×2 ×5 en sélecteur segmenté `ccVitesse` (40 px au doigt : la barre tient sur une ligne à 360 px), Voir tout, Plein écran) ; plein écran `#wow-cine.cc-cine` sur fond noir (avatar, net à l'instant, Fermer, Échap). **Couleurs des traders** `CC_COULEURS` (bleu → magenta et argent ; ni vert, ni rouge, ni or, ni turquoise ; `SOC_COULEURS` reprend la même liste), une par trader et par jour, stable d'un jour à l'autre — **seulement en pastille de légende et sur le graphique**. La même bougie (cartes à deux lignes, 6 puis « Voir les autres ») et le consensus (verdict, barre longs / shorts en gris, 8 niveaux puis la suite), sans plaque autour, partent des trades regroupés. Chargement : un squelette immobile (`ccChargeHTML(txt, 'cmp' | 'cl')`) ; un état vide a son action (`ccVideHTML(ic, titre, texte, action)`, « Régler ma présence » → `ccPresOuvrir`). Mouvement : une arrivée se joue une fois (`ccArrivee(clé, sig)` → `.cc-arrive`), un autre rendu sur place se fond (`.cc-maj`), le même ne bouge pas ; rien en mouvement réduit. Les **vraies bougies** (`sc*` : `scBlocHTML`, `scMonter`, `scMaj`) utilisent les mêmes fonctions que le graphique de la fiche (`sgCharger`, `sgCreer`, `sgTradesPrimitive` ; la légende Achat / Vente garde le bleu et le rouge de ses marques) ; le rejeu (`rpEtat`) n'affiche que les bougies et les trades déjà entrés à l'instant choisi (un trade ouvert n'a que son entrée ; cadrage figé). Ancien partage sans contrat : contrat deviné au niveau des prix (`scRacine` : Nasdaq → MNQ, S&P → MES) ; sinon, ou sans bougies, l'ancien tracé entrées/sorties revient (`.sc-repli`, en traits pleins).
  **Comparer tient toujours dans la page** (bug signalé le 14 octobre 2026 : chaque trader coupé avant son net, la vitesse du rejeu coupée) : les grilles du module ont une colonne `minmax(0,1fr)` et le rail des jours ne compte pas dans la largeur (`contain:inline-size`) — sans cela, un rail d'une vingtaine de jours partagés ou plus élargissait toute la page, que le `body` (`overflow-x:clip`) coupait à droite sans barre de défilement. Garde-fou : `.cc` et `#cm>#soc-host` en `min-width:0;max-width:100%`. Signe d'une page d'avant le correctif (onglet resté ouvert) : le rail commence au premier jour, flèche ‹ éteinte, le jour choisi pas centré.
  Test : `sccmp.mjs` (1440 900, 1280 800, 390 844, 360 740 ; 45 jours partagés : la colonne fait la largeur de la page, chaque trader montre son net et son chevron, la barre du rejeu et le graphique tiennent, aussi après un jour commun et « Seulement les jours communs »).
- **Le Classement** (même module, `socClassementHTML` ; refait le 23 octobre 2026, demande de l'utilisateur, capture du classement de
  Lucid à l'appui : « faire quelque chose comme ce qu'a fait Lucid, ne prends pas leur design, on garde notre design à nous, mais je
  parle de comment les sections sont faites ; un classement par payout, également les challenges validés, par jour, par mois et all
  time » ; l'ancien podium à marches et la bande des jours `ccBandeHTML` sont retirés ; puis, le même jour, « calque-toi sur Lucid
  en gardant notre design » avec le Prop Pass : la Gloire et le podium de cartes, voir plus bas). **Trois classements** : **la Gloire
  de la saison** (le Pass, **par défaut** — `ccClBrd` rend `gloire` tant que le trader n'en a pas choisi un autre ; voir « Le Pass de la
  Communauté »), **les payouts certifiés** (le rang = leur nombre, `stats.jours[…].pn`, un ancien profil sans `pn` compte un payout par jour ; à égalité le
  montant, jamais affiché) et **les challenges validés** (`stats.jours[jour].cv` = les challenges validés ce jour-là, comptes réels
  seulement, au jour de `passedAt`, posé par `socJours` de `publier.js` ; depuis le début, le plus grand de leur somme et de
  `stats.val` ; à égalité, les payouts puis leur montant). **Aucun montant** : des nombres seulement ; profils privés et membres qui
  ne veulent pas apparaître exclus ; seuls les payouts qui ont leur certificat comptent (`cmCertifies`). Un clic ouvre la page profil.
  - **La tête** (`ccClTeteHTML`) : « Classement de la Gloire · Saison 1 · Le Labyrinthe · encore N j » / « des payouts » / « des
    challenges validés », « Qui monte le plus haut » / « Qui encaisse le plus de payouts » / « Qui valide le plus de challenges »,
    « N traders classés à la Gloire / au nombre de … · période » ; à côté **« Ta place »** (`ccClMoiHTML` : ton
    avatar et sa mini-médaille sur le podium, ton rang en grand, « sur N », « Tu es le champion » / « sur le podium », ce qui te classe ; sur la Gloire, ce
    qui te manque pour passer devant celui d'avant, `.cc-moi-ec` : « +3 431 Gloire pour passer devant Eyniss » ;
    un clic amène à ta ligne du classement complet, qui s'allume, `ccClVoirMoi` ; sinon la raison, ou « Pas encore classé ») ; dessous
    **trois choix en sélecteurs segmentés** (`role=radiogroup`, ← → Début Fin `ccSegTouche`) : **le classement** (Gloire · Payouts ·
    Challenges validés, `soc.clBoard` = `gloire` | `pay` | `chal`, `CC_BRD`), **la période** (Aujourd'hui · Cette semaine · Ce mois ·
    Depuis le début — « La saison » sur la Gloire —, `soc.periode`, `CC_PER`) et **qui** (Tous les traders · Mes abonnements, `soc.clQui` = `tous` | `abos`, `CC_QUI` : ceux que tu suis
    et toi) ; au téléphone, les noms courts (Payouts · Challenges, Jour · Semaine · Mois · Tout, Tous · Abonnements). Sur les payouts,
    « N payouts sans certificat ne comptent pas · Certifier › » (`.cc-cert` → `cmCertFeuille`).
  - **La période en chiffres** (`ccClSommeHTML`, `.cc-som`) : payouts certifiés, challenges validés, séances vérifiées, traders actifs
    (« dans la Communauté » ou « chez tes abonnements »), le symbole sur sa tuile grise, la bulle dit ce qui est compté ; sur la Gloire
    (« Toute la saison ») : la Gloire gagnée, le niveau moyen, les séances vérifiées, les traders actifs.
  - **Le podium** (`ccPodiumHTML`, `.cc-pod`, une carte `.cc-pod-c.r1` / `.r2` / `.r3` ; à la manière du Prop Pass de Lucid,
    23 octobre 2026 — il remplace la carte du champion et les deux dauphins d'avant : `ccChampionHTML` et `ccDuoHTML` restent, plus
    appelés ; ce n'est pas l'ancien podium à marches) : les trois premiers côte à côte, **le champion au milieu, plus haut** (920 px et
    moins : le champion sur toute la largeur, puis les deux autres ; 520 px et moins, l'un sous l'autre), chaque carte **sur la
    bannière que le trader porte** (`ps-ban ps-b-…` et un voile sombre `::after` ; la bannière du Minotaure, son taureau `psBanX`) :
    « Champion de la saison / du jour… » ou « 2e place », sa photo dans son cadre et la médaille d'or, d'argent ou de bronze, son
    pseudo (« Toi »), son titre (`ccTitreHTML`), sa ligue et son niveau, **le nombre qui le classe en très grand**, trois chiffres
    (`ccClStatsHTML` : sur la Gloire, niveau, ligue, payouts certifiés ; sinon jours de payout, dernier payout, challenges validés,
    séances vérifiées — ou dernier validé, réussite, payouts certifiés, séances vérifiées ; **jamais de jours verts** : choix de
    l'utilisateur du 18 octobre 2026 toujours en vigueur), pour le champion **ses payouts certifiés (ou challenges validés) en barres**
    (`ccClHistoHTML`, `.cc-hb` : jour par jour sur la semaine ou le mois, mois par mois sur 12 mois depuis le début ; rien pour
    aujourd'hui ni sur la Gloire ; un jour avec en vert plein, sans en petit trait gris, `ccClHisto`) et ses prop firms
    (`ccClFirmesHTML`), ses séances vérifiées, « Voir le profil » ; une place libre le dit (« La 2e place est libre · Un peu de Gloire
    / Un payout certifié suffit pour y monter »). En mode clair, les cartes gardent leur sombre (`clair.css`, sous `#soc-host` : la
    carte est un bouton remis à zéro par `all:unset`, qui remettait le schéma de couleurs à clair).
  - **Les ligues de la saison** (la Gloire seulement, `ccLiguesHTML`, `.cc-lg`) : une carte par ligue (Bronze, Argent, Or, Platine,
    Diamant, Minotaure ; six colonnes, trois puis deux au téléphone) — son emblème (`.ps-em`) et le niveau où elle commence, « Niveau
    10 à 24 », combien de traders y sont ; la tienne éclairée et marquée « Toi », « Encore 14 niveaux pour la ligue Or » en titre.
  - **Le classement complet** (`ccClTableHTML`, `.cc-cl-tab`, conteneur `cclb`) : un tableau à la Numbers — rang (la médaille pour les
    trois premiers), photo dans son cadre, pseudo (« Toi », le sceau des séances vérifiées, le sceau du niveau du Pass) et
    « certifiés · dernier il y a 2 jours » (sur la Gloire, son titre), puis **cinq colonnes de nombres** (`ccClCols` : Payouts, Jours
    de payout, Challenges, Séances vérifiées, Dernier payout — ou Challenges, Réussite, Payouts, Séances vérifiées, Dernier validé —
    ou, sur la Gloire, Gloire, Niveau (le sceau), Payouts, Challenges, Séances vérifiées), qui partent de la moins utile à 1 000 px (le dernier, déjà dit sous le
    pseudo), 860 et 720 px ; au téléphone (600 px), le rang, la photo, le pseudo et sa ligne, le nombre et son unité ; 20 lignes puis « Afficher les N
    suivants » (`CC.clTout`), ta ligne toujours en vue (après « … »), surlignée en gris. **Les sans-payout** (ou sans challenge validé)
    de la période à part, en pastilles (`ccClSansHTML`).
  - **Les records** (`ccRecordsHTML`, `CC_REC`, `ccClRecords` ; depuis le début, de la Communauté ou de tes abonnements) : six cartes —
    le plus de payouts certifiés, le plus de payouts en un jour (et le jour), le plus de challenges validés, **le challenge validé le
    plus vite** (le moins de séances tradées : `stats.cvSe`, posé par `socStats` de `publier.js`), le plus de mois avec un payout
    certifié, le plus de séances vérifiées — chacune son détenteur (photo, pseudo, « +N » à égalité) ou « À prendre ». Sur la
    Gloire, **les records de la saison** (`ccRecordsGloireHTML`) : le plus haut niveau, la plus grande Gloire de la saison, la plus
    grosse semaine, le plus de fils d'Ariane (les bilans de Discipline de la saison).
  - **La médaille** (`ccMedHTML`, `.cc-med.med1` / `med2` / `med3` — jamais `.m3`, classe globale du monde 3D qui la cachait —) :
    frappée d'or, d'argent ou de bronze, l'un des rares ors permis, sans lueur ; `.mini` dans les lignes et « Ta place ».
  - **États vides** (une tuile et une action : « Régler ma présence », « Trouver des traders » pour tes abonnements, « Voir depuis le
    début », « Certifier mes payouts ») ; le chargement, un squelette immobile ; **l'arrivée, une fois** (les cartes montent, la
    médaille se pose, les barres poussent, les lignes en cascade ; rien en mouvement réduit) ; la légende du bas dit ce qui compte
    (certificats, comptes réels, à égalité le montant sans jamais l'afficher, aucun montant montré ; sur la Gloire : « La Gloire de la
    saison récompense les habitudes… Jamais un montant, jamais la prise de risque »).
  Test : `sccl.mjs` (1440 900, 390 844 ; aussi 1280 800, 360 740 : la Gloire par défaut, les trois choix, le podium — le champion et ses
  12 mois, les 2e et 3e et leurs médailles visibles —, le classement complet dans l'ordre, Ta place et sa ligne qui s'allume, la
  période en chiffres, les records ; aucun montant sur 3 classements × 2 portées × 4 périodes ; les challenges validés publiés jour par jour et le plus vite en N
  séances ; Mes abonnements ; le clavier ; « Certifier » qui fait compter un payout ; hors du classement, la raison ; rien de natif,
  rien ne déborde, cibles de 40 px au téléphone).
  - **À valider avec l'utilisateur** : « Depuis le début » ouvert par défaut ; « Mes abonnements » comme troisième choix ; les cinq
    colonnes du tableau et l'ordre où elles partent ; les six records (dont « le challenge validé le plus vite » en séances) ; la
    période en chiffres (traders actifs = ceux qui ont tradé) ; à égalité de challenges validés, les payouts puis leur montant ; la
    Gloire ouverte par défaut, le podium sur les bannières, les quatre records de la saison, les ligues.
- **Les payouts certifiés** (`cmCertifies` de `publier.js`) : un payout de la comptabilité dont **le certificat de la prop firm**
  (sa preuve, PDF ou capture) est dans le coffre-fort — relié au payout (`d.payout`), sinon un justificatif de la même firme au même
  montant (2 % près, reçu ou demandé), le plus proche en date (la règle du sceau de la vitrine). **Seuls eux comptent dans la
  Communauté** : `socStats` / `socJours` (le profil public), le classement, le pouls, les records et les trophées des profils, le rail
  « Payouts certifiés du mois ». Le fichier reste sur l'appareil : la Communauté ne voit que « certifié ». **La feuille des
  certificats** (`cmCertFeuille`, ouverte par « Certifier » du classement, d'un raccourci ou du choix d'un payout) : chaque payout,
  « Certifié » ou « Ajouter le certificat » (`cmCertAjouter` : le fichier choisi entre au coffre-fort relié au payout, le profil
  public se republie et la liste se relit, `socChargerPublic`).
- **Le module de la Communauté** (`outils/communaute/` : `socle.css`, `fil.css`, `fil.js`, puis `publier.js` / `publier.css`
  — ce qu'on publie — et `explorer.js` / `explorer.css` — Explorer —, refonte demandée par l'utilisateur : « un truc
  exceptionnel », au langage de Minotor ; puis, le 18 octobre 2026, « inspire-toi d'Instagram, principalement », montré sur l'aperçu de la
  branche puis en production le même jour) — injecté par
  `python3 outils/comparateur/injecte.py` (styles avant `responsive.css` : socle, fil, comparer, publier, explorer, direct, plein,
  messages, marche, vivant, replays, pass, mentions ; code après l'équation : fil, comparer, publier, explorer, direct, plein, messages,
  marche, vivant, replays, pass-donnees, pass-cosmetiques, pass, mentions — `direct.*`, voir « En direct dans la Communauté » ;
  `plein.*`, `messages.*`, `marche.*`, voir « La Communauté en plein écran » ; `vivant.*` et `replays.*`, voir « L'Instagram du
  trading : les Replays, les sondages, le Fil plus loin » ; `pass*` et `mentions.*`, voir « Le Pass de la Communauté »). Classes préfixées `cm-` ; les fonctions d'`index.html` du même
  nom (`renderCommu`, `socOnglet`, `socProfilHTML`, `sfRendre`, `sfPostHTML`, `spPageHTML`, `spEditer`…) sont remplacées
  par les déclarations plus tardives du module (les anciens styles `sf-` / `sv-` d'`index.html` ne servent plus). Hôte
  `#cm` (`data-casse="non"`) ; `data-onglet` = la rubrique ouverte (plus de `--ct` ni de `CM_TON` : les rubriques n'ont plus de couleur d'identité). **Au style d'Apple** (choix de l'utilisateur, 13 octobre 2026) : verre gris du site, tuiles d'icône grises #3A3A3C au symbole blanc, pastilles grises #2C2C2E, sélecteurs segmentés au pouce gris #5C5C61, interrupteurs et champs d'iOS ; vert / rouge pleins pour les seuls résultats ; l'or pour l'action principale (`cm-btn.cm-dore`, la capsule teintée d'or : Publier, Suivre un profil, Enregistrer) ; rien qui tourne, respire ou balaie. **Refaite une troisième fois le 19 octobre 2026** (demande de l'utilisateur : « améliore globalement l'espace communauté pour faire quelque chose d'exceptionnel, que ce soit la partie mur… ou encore l'explorer, le fil… ; ne rajoute pas de fonctionnalité » ; montrée sur l'aperçu de la branche) : la présentation seule — le contenu d'abord (le média en héros), moins de boîtes dans les boîtes, une typographie d'éditeur (SF Pro Display serrée ; 34 / 28 / 22 / 17 / 15 / 13 / 11 px), **toutes les rubriques à la largeur du pupitre** (le même jour : « que ça prenne la même taille que le haut, pas réduit, et ça pour toutes les sections de communauté » ; le Fil, Explorer et les profils ne sont plus des colonnes centrées de 640 ou 960 px), le mouvement d'Apple (opacité et déplacement, 200 à 360 ms, chaque arrivée une seule fois) ; voir les puces ci-dessous.
- **Le pupitre** (`#cm-seuil`, un seul par page — Classement et Comparer n'en ajoutent pas ; `cmSeuilMaj`, section « LE PUPITRE » de
  `socle.css` ; refait le 19 octobre 2026) : une plaque de verre (plus de liseré, de sol, de halo ni de rayon) **à la manière d'un
  grand titre d'iOS** — la ligne du jour en petites capitales (« En direct · lundi 19 octobre · lu à 14:32 », point gris fixe),
  « Communauté » (SF Pro Display, 34 px), la phrase du jour (`cmSeuilPhrase`), puis **la recherche de traders dessous** (`#sf-q`,
  380 px, `sfChercher`, liste `.cm-res` sous elle : flèches, Entrée, Échap) ; **le jour de la semaine en grand en haut à droite**
  (`#cm-s-mot`, le seul mot géant de la page, immobile, jamais sous la recherche) ; **quatre grands chiffres sur une ligne, sans
  aucun montant** (`cmPouls` → `cmSeuilInstrHTML`, `.cm-s-instr>.cm-in` : le nombre, ce qu'il compte, sa précision — ont tradé
  aujourd'hui et la pile d'avatars sans anneau ; le moral du jour, barre pleine vert / rouge ; posts du jour dont séances ; payouts
  certifiés de la semaine, en nombre ; un profil privé n'y est jamais compté ni montré ; quatre colonnes jusqu'à 820 px de pupitre,
  les libellés passent à la ligne) ; puis **le pouls sur sa propre ligne** (`#cm-pouls`, `cmPoulsMontrer` : un événement des
  7 derniers jours toutes les 5 s — payout, série verte, séance partagée, post — la photo, la phrase, l'heure, qui change en fondu ;
  pause au survol, clic = le profil, la story ou le post ; les points de page au bout, gris #48484A, celui du moment #AEAEB2) ;
  enfin **les six rubriques** en sélecteur segmenté d'Apple — **Le Fil · Explorer · Le Pass · Classement · Comparer · Mon profil**
  (`#cm-tabs`, posées par `cmTabsBoutons` : `index.html` ne pose que la piste ; `cmTabsMaj`, `cmPil` : piste grise, pouce #5C5C61 ;
  flèches, Début, Fin ; pastille des demandes d'abonnement sur Mon profil, des récompenses à réclamer sur Le Pass — le rouge des
  badges, « 9+ » ; au téléphone, six colonnes égales au symbole au-dessus d'un nom court — Fil, Explorer, Pass, Podium, Comparer,
  Profil —, le nom entier lu par un lecteur d'écran ; Le Pass le 23 octobre 2026, voir « Le Pass de la Communauté »). Au téléphone : les rubriques
  sous le titre, puis (sur le Fil seulement) le pouls sur deux lignes, trois chiffres et le moral. Piège : la classe `.cm-in` sert
  aussi à l'apparition d'une publication — une règle des instruments se pose sur `.cm-s-instr>.cm-in`, jamais sur `.cm-in` seul.
- **Ta présence** (`#soc-profil`, `socProfilHTML` de `fil.js`, sur Classement et Comparer ; refaite le 19 octobre 2026 — ses styles
  sont dans `comparer.css` sous `#soc-profil`, ceux de `socle.css` restant dessous) : **repliée en une ligne** dès que le pseudo est
  choisi — ton avatar (`sfAvatar` dans `.cm-pres-i`), « Ta présence », les pastilles grises (le pseudo `.nom`, ✓ / × Classement,
  ✓ / × Comparer, Story ; plus de point de couleur) et « Régler » (`cmPresBascule`, `CM.presOuv`) ; **dépliée** : une liste des
  Réglages d'iOS (`.cm-pres-li` : tuile grise `.cm-pres-tu`, libellé `.cm-pres-lb`, contrôle à droite) — Ton pseudo (`#soc-pseudo`),
  Dans le classement (`#soc-visible`), Dans « Comparer les séances » (`#soc-cmp`), Ma story (`#soc-story`, sélecteur segmenté de
  trois choix, champ caché) —, « Replier » et **« Enregistrer » en capsule teintée d'or** (`cm-dore`) en tête, la note dessous ;
  redessinée seulement si ses réglages changent (`dataset.sig`). Profil privé : bandeau `.soc-prive-b` et « Passer en
  public » (`socPasserPublic`, `jdConfirmer`) ; il sort du classement et de « Comparer ». Les séances partagées
  (`socTradesPartages`) restent sous ~850 Ko : au-delà, les jours les plus anciens partent (Firestore refuse un document
  de plus de 1 Mo). Signalements des admins : `#soc-signal` (`socSignauxHTML`). Test : `socprive.mjs` (et 390 844).
- **Le Fil** (`sf*`, `sfRendre` → `.cm-fil` ; refait le 19 octobre 2026 : Instagram et Threads pour le geste, Apple pour la matière ;
  section « LE FIL, REFAIT » de `fil.css`, `publier.css`, `sw-commu.css`) : **la largeur du pupitre** (ses bords tombent sur ceux
  de `#cm-seuil`, plus de marge de chaque côté) — **la colonne du fil** s'étire (`minmax(0,1fr)`) et **le rail** est collé à sa droite
  dès 870 px de conteneur (300 px ; 330 dès 1 040 ; 360 dès 1 240 ; `cmRailCaler` : plus haut que l'écran, il se colle par le
  bas) ; au téléphone (640 px et moins), les stories et la liste prennent toute la largeur, une publication n'a plus de plaque, un
  filet la sépare de la suivante, son média touche les bords. **Les stories** (`.cm-st` > `.cm-stories`) : la photo de 64 px (58 au
  téléphone) dans un anneau gris de 2 px à 3 px d'elle (#8E8E93 pas vue, #3A3A3C vue), immobile, le nom en 12 px, le net seulement
  si le trader l'a choisi ; le rail s'efface aux bords (`cmStBords` : `a-g` / `a-d`) et a ses flèches de verre à la souris
  (`cmStDefiler`, cachées à 760 px et moins et au doigt) ; visionneuse `#sf-story.cm-sv` sur #1C1C1E : barres grises, clavier ;
  un trader en direct passe en tête, l'anneau rouge « En direct » à la place de sa story (voir « En direct dans la Communauté »).
  Puis le compositeur, **les sections**, les publications. **Le mouvement** : une publication paraît une fois (fondu et léger
  glissé, `sfAnimer`, `CM.vus`), la liste change de section en fondu (`.cm-change`), une image paraît une fois chargée
  (`img.cm-ok`), le double-tap fait son cœur ; rien en mouvement réduit. **Le rail** : des listes groupées d'Apple (`cmRsHTML` : le
  titre au-dessus et son lien, un seul bloc de verre `.cm-rs-b`) — demandes d'abonnement (`sfDemandesHTML`, `sfRepondre`), Ta
  semaine (barres pleines, sans montant), **Payouts certifiés du mois** (rangs en pastilles grises : le nombre, jamais le montant),
  Traders à suivre (« Explorer »). Le repli de `sfPublier` (republier sans le champ refusé)
  reste. **Firestore refuse un tableau dans un tableau** (« Nested arrays are not supported », bug du 14 octobre 2026) : les derniers
  trades d'une séance (`tr`) partent en objets `{h, s, n}` (`sfPourFirestore`, lus par `sfTrL` sous les deux formes), les trades d'un
  graphique en chaînes ; un refus `invalid-argument` fait partir le tout dans l'enveloppe du texte. Le simulateur des tests
  (`sfmock.mjs`) refuse comme Firestore (`addDoc`, `setDoc`, `updateDoc`) et connaît `where` (le mur d'un profil).
  - **Les sections** (choix de l'utilisateur, 18 octobre 2026 : « compartimenter ») : `.cm-secs`, le sélecteur segmenté **Tout ·
    Séances · Payouts · Analyses** (`sf.sec`, `cmSecChoisir`, `CM_SECS`) ; dans Analyses, **Toutes · Macro · Micro** (`.cm-ana`,
    `sf.ana`) ; à droite, à qui l'on s'intéresse — **Pour toi · Abonnements · Enregistrés · Mes posts** — dans un menu maison
    (`.cm-aud`, `sf.filtre`) ; `#tag` (blanc, gras). Une publication va dans sa section par sa catégorie (`cmCat` : `cat`, sinon
    ce qu'elle porte — payout, challenge, séance ou graphique, annonce —, sinon ses mots, sinon « Analyse » ; `CM_CATS` : Séance,
    Payout, Challenge validé → Payouts ; Analyse macro, Analyse micro, Analyse → Analyses), dite **sous le pseudo, en texte gris**
    (`.cm-cat` dans `.cm-qui-2` : le symbole gris et son nom, plus de pastille). **Le raccourci de la section** (`cmRacHTML`, `.cm-rac`, choix de l'utilisateur :
    « automatiser au maximum, un ou deux clics ») : Séances — « Ta dernière séance · jour, net, trades, compte », telle qu'elle
    partira (le graphique du compte qui a le plus de trades ce jour-là), et « Partager » ; Payouts — ton payout pas encore partagé (Certifié ou non, « Certifier ») et ton dernier challenge validé,
    « Partager » ; Analyses — la prochaine annonce forte américaine de l'agenda (« Commenter ») et « Une news ». Un clic joint ce
    qu'il faut et donne la main au champ (`cmRacSeance`, `cmRacPayout`, `cmRacChal`, `cmRacAnnonce`, `cmRacNews`).
  - **Le compositeur** (`.cm-compo`, `sfComposerHTML`) : **au repos, une ligne** — ta photo, la capsule « Raconte ta séance… » (la
    seule invite) et quatre ronds pour joindre (`.cm-cr` : ta séance, des photos, un payout, une actu ; trois sous 380 px, la photo
    laisse sa place au téléphone) ; il se déplie quand on y entre, qu'on écrit ou qu'on joint (`cmCompoFocus`, `.deplie`) et se
    replie vide quand on le quitte (`cmCompoQuitter`, `CM.compoOuvert`). Déplié, **la barre de saisie d'iMessage** (la carte de
    verre est le champ, `#sf-ta` transparent ; compteur, ⌘ / Ctrl + Entrée ; sans pseudo, une invitation) : le champ ; ce qui est joint (son choix et son aperçu,
    `cmCompoPanneauHTML`) ; les images ; **une ligne des pièces jointes** (`.cm-chips`, un choix à la fois — `cmJoindre`, `sf.att` :
    Séance, Photos · N, Payout, Challenge, Actu macro — plus de « Graphique » : la séance le partage) ; puis **« Dans »** (la section où part la publication : Séance,
    Payout, Analyse macro, Analyse micro, `sf.dans`, posée d'elle-même par ce qui est joint, `cmCatCompo`) et « Publier » (capsule
    d'or). **Un payout** (`cmPayPickHTML`) : la liste de tes payouts (Certifié / Sans certificat, Déjà partagé), un clic le choisit
    et **son certificat Minotor se dessine tout seul** (`cmCertImage` → `vcRendre` de `certificat.js`, sans ouvrir sa fenêtre) en
    première image, le texte prérempli (`C.partage`) ; choisi, la liste se replie sur lui (« Changer », `CM.pkOuvert`). Un payout
    sans certificat se publie, mais ne compte pas (« Ajouter le certificat »). **Un challenge validé** de même (`vcChallenges`).
    **Ta séance** (`cmSeancePickHTML`, choix de l'utilisateur, 18 octobre 2026 : « la section pour partager ta séance doit partager
    un graphique maintenant ») : les séances des 45 derniers jours (`cmSeanceJours` : celles d'un relevé, puis celles saisies à la
    main), le jour (`sf.iso`) et le compte (`sf.gK`, celui qui a le plus de trades, `cmSeancePoser`), l'aperçu en vraies bougies ;
    la publication emporte **le graphique du compte et sa séance** (`cmSeanceCompo` → `g` = `cmGPayload`, `s` = `cmSeanceCompte` :
    les mêmes trades, le même net, ses records) ; une séance saisie sans relevé n'a pas de graphique : sa carte de séance et
    « Importe le relevé de cette séance… » (`.cm-pk-sans`), elle part avec `s` seul. Ancien `sf.att` = `graph` → `seance`.
    **Une actu macro** (`cmMacPickHTML`) : « Annonces de la semaine » (l'agenda, `api/agenda` : les fortes et les
    moyennes américaines, de la veille à huit jours) ou « News » (le fil traduit, `api/fil?fr=1`, l'urgent d'abord),
    chacune avec **son verdict pour le Nasdaq** lu par le moteur des news du Mode Trading (`mtNxLireEvt`, `mtNxLire`). Un partage
    de payout ou de challenge est retenu dans `social.partages` (« Déjà partagé »). Depuis le coffre-fort, « Publier dans la
    communauté » d'un certificat (`vcCommunaute`) ouvre le compositeur dans Payouts, le payout et son certificat joints.
  - **Une publication** (`sfPostHTML`, `article.cm-post#sf-p-<pid>`, `data-cat`) : **l'en-tête** (`.cm-post-h` : la photo de 40 px ;
    le pseudo en 15 px, la série en pastille grise à la flamme — cachée sous 380 px —, l'heure courte `cmQuandHTML` — « 25 min »,
    « 2 h », la phrase entière pour un lecteur d'écran — ; dessous, `.cm-qui-2` / `cmPostSousHTML`, le compte et le logo de sa
    firme, puis la catégorie ; « Suivre » en texte gras `.cm-suivre-t`, le menu maison ⋯ `cmMenu` : copier le résumé, repartager,
    signaler, supprimer) ; le texte en 15 px, quatre lignes puis « plus » ; puis **le média en grand, bord à bord** (`cmMediaHTML`,
    `.cm-media`, `margin:0 -16px` ; les blocs pleine largeur portent `data-carre`, sinon le filet des coins de `v12.js` les
    arrondit) : **la séance au dessin d'une appli de Bourse** — son graphique (`.cm-g`, voir plus bas : le titre et sa ligne, le net
    publié en SF Pro Display 34 px vert ou rouge plein, les bougies ou la courbe sans cadre, trois chiffres sous un filet `.cm-g-k` /
    `.cm-kpis` — le nombre en grand, « trades », « réussite », « durée » dessous —, les records en pastilles) ; sans graphique
    (saisie à la main, ou d'autrefois), la carte de séance au même dessin (`.cm-act`, `sfActiviteHTML`) —, **l'affiche d'une
    annonce ou d'une news** (`.cm-ev` : la ligne de tête en petites capitales et son point orange quand l'impact est fort, le titre
    en français en 30 px, le jour et l'heure de Paris, Prévu / Précédent en chiffres, le verdict pour le Nasdaq `.cm-ev-p` — le
    symbole à sa couleur sur la pastille grise — et le thème ; « jamais une prévision ni un conseil »), **le certificat d'un payout
    et sa bande collée dessous** (`.cm-pb` : logo de la firme, compte, date, le montant en vert, « Certifié » — la pastille grise au
    sceau blanc — ou « Sans certificat »), **le carrousel** sans cadre ; un repartage, l'original en carte compacte grise. Puis
    **les gestes** (symboles de 24 px et leurs nombres : like — double-tap au cœur blanc —, commenter, **repartager**, partager
    ailleurs ; l'enregistrement à droite) ; **la note** d'une séance d'un autre, en une ligne discrète ; « Liké par » et la pile
    des photos ; « Voir les N commentaires » et **les deux derniers commentaires** (`cmApercus` / `cmApercuLire` : lus quand la
    publication paraît — `orderBy('cree','desc')`, `limit(2)`, une lecture par publication commentée —, gardés dans `CM.ap` tant que
    leur nombre ne change pas, cachés quand tous sont ouverts) ; enfin le champ sans cadre (`.cm-ajout`, « Publier » paraît quand on
    écrit, `.plein`).
  - **« Like » partout, plus « respect »** (choix de l'utilisateur, 19 octobre 2026 : « change « respect » par like ») : le bouton
    (« Liker »), « Liké par », les nombres (« 3 likes »), la cloche (« Like », « X a liké « … » »), le pupitre, les cartes d'Explorer,
    l'admin (« Likes et commentaires », « Likes par post »), la visite guidée et les trophées du profil (« Apprécié » : recevoir 25
    likes ; « Mentor » : 100). Les identifiants du code ne changent pas (`.cm-respect`, la notification `t:'respect'`, `votes.l`).
  - **Les commentaires : répondre, liker** (demande de l'utilisateur, 19 octobre 2026 : « pouvoir répondre aux commentaires et
    pouvoir liker les commentaires »), à la manière d'Instagram, dans `fil.js` (`cmComHTML`, `cmComsHTML`, `sfComs`,
    `sfCommenter`, `cmComAimer`, `cmRepondre`, `cmReAnnuler`) : chaque commentaire (et les deux de l'aperçu) a **son cœur** à droite
    (`.cm-c-l`, `aria-pressed`, « Liker le commentaire de X · N likes » ; plein en blanc, il rebondit ; un like refusé par Firestore
    revient et le dit), et dessous l'heure, « N likes », « Liké par l'auteur » quand l'auteur de la publication l'a liké,
    **« Répondre »** et, pour le sien, « Supprimer » (`jdConfirmer` : « Ses N réponses restent visibles »). « Répondre » met
    « @Pseudo » dans le champ (pas pour sa propre réponse), le bandeau « Réponse à @Pseudo » et sa croix au-dessus du champ (Échap
    l'annule sans fermer la publication en grand) ; la réponse se range **sous le commentaire du haut du fil** (une réponse à une
    réponse aussi), en retrait, la photo plus petite ; « Voir les N réponses » / « Masquer les réponses » (`aria-expanded`, le focus
    reste) ; une réponse qu'on vient d'écrire s'allume une fois ; une @mention mène au profil (`.cm-men`, `role=link`). Une
    publication affichée deux fois (le Fil et la publication en grand) : tout se fait sur chacune, le geste sur celle où il a eu
    lieu. Au doigt : des cibles de 40 px. Test : `cmcoms.mjs` (et « strict » : la règle refuse `re`).
  - **Noter une séance** (`cmNoteHTML`, `#sf-nt-<pid>`, choix de l'utilisateur : « noter les sessions des autres ») : « Note cette
    séance » et cinq étoiles (`role=radiogroup`, ← → Début Fin, un clic sur la même retire la note ; au survol, la note qu'on
    donnerait), pleines en blanc, vides en gris (l'or reste à l'action principale) ; la moyenne de la communauté à droite
    (« 4,0 · 3 notes », l'auteur exclu). Sur sa propre séance, la moyenne seule. La note vit dans le vote (`votes.<uid>.n`,
    `cmVoter` : la règle qui laisse liker une publication la laisse passer). Pas de note sur une analyse ni sur un repartage.
  - **Repartager** (`sfRepartager`, la feuille `.cm-sheet-rp` : ton mot, facultatif, et l'original en aperçu) : une publication à soi
    qui porte l'original (`rp`), la catégorie de l'original (elle va dans sa section) ; le vote de l'original le compte (`r`), le
    bouton s'allume (`.cm-rep.on`, la capsule plus claire — le vert dit un gain, pas un état) avec leur nombre ; « Tu as repartagé /
    X a repartagé la publication de Y » au-dessus, l'original dedans (`.cm-emb`, un clic l'ouvre en grand ; s'il n'est pas chargé,
    lu une fois, `cmOrigsCharger` ; supprimé : « n'est plus disponible » ; d'un profil privé : « Elle vient d'un profil privé »).
    « Retirer mon repartage » (`cmRepartageRetirer`). Sur sa propre publication, le nombre seul.
  - **Plusieurs images** (`cmImgs`, `soc.imgs`, six au plus, compressées sous 560 Ko chacune quand il y en a plusieurs, 900 Ko
    seule, `cmCompresser` ; vignettes `.cm-ci` à retirer d'une croix, « + 2 / 6 » ; glissées, collées ou choisies) : **le
    carrousel** (`cmCarrouselHTML`, `.cm-car` : défilement aimanté au doigt, flèches de verre au survol, « 2/3 » en haut à droite,
    les points dessous — #48484A, celui du moment #AEAEB2 —, ← → au clavier ; les images au-delà de la deuxième attendent qu'on y
    aille, `data-tard` ; une image qui n'arrive pas quitte le carrousel). Un clic agrandit l'image (**la visionneuse** `#soc-lb` :
    flèches, « 2 / 3 », ← →, Échap), un double-clic la like (le clic attend 240 ms).
  - **Le graphique relié au compte** (choix de l'utilisateur : « publier son graphique, directement connecté à son compte », « l'agrandir
    car il sera plus petit sur le fil » ; depuis le 18 octobre 2026, c'est ce que publie une séance) : la séance d'un compte (ses
    trades : heures, sens, prix, net — `cmGPayload` sur `cmGListe`, 80 trades au plus, le net `g.net` et le nombre `g.n` de toute la
    séance, que `cmGStats` préfère quand les trades sont coupés ; le contrat lu sur ses trades, sinon deviné au niveau des prix,
    `scRacine`) ; en tête, le titre de la séance (« Séance du jeudi matin », `s.titre`, sinon « Séance du 16 oct. »), la date, le
    contrat, le compte et le net ; dessous trades, réussite, heures, durée et ses records (`s.prs`) ; à l'affichage, **les vraies bougies du contrat continu**
    (`api/bougies`, `sgCharger` / `sgCreer` / `sgTradesPrimitive`, comme le graphique de la séance) avec ses trades posés dessus ;
    **petit et immobile dans le fil** (260 px, 220 au téléphone ; la molette fait défiler la page ; monté quand on le voit,
    `cmGMonterTout`) ; sans bougies, la courbe de la séance et la raison (`cmGRepli`). **« Agrandir »** (le rond de l'en-tête du
    graphique, plus de lien `.cm-g-ag2` ; `cmGOuvrir`, `#cm-gv`,
    le verre épais, plein écran au téléphone) : le graphique en grand, zoom et défilement, les unités de temps en sélecteur segmenté
    (`cmGUnite`), trades, réussite, durée, meilleur et pire, **la liste des trades**, « graphique Minotor » en pied, Échap rend le
    focus au bouton. Le pouls dit « a publié sa séance », les records du profil (« Meilleure séance », « Précision ») comptent
    aussi les publications d'autrefois qui n'avaient que leur graphique.
  - **La séance qui se rejoue** (le graphique publié refait le 23 octobre 2026, demande de l'utilisateur : « quand une personne poste
    son graphique, fais-moi un truc meilleur avec un effet wow » ; `cmGEnrichir`, appelé par `cmGMonter` une fois les bougies
    posées ; section « LA SÉANCE QUI SE REJOUE » de `publier.js`) : sous le titre, **le net en grand et son récit sur la même ligne**
    (`.cm-g-nl` : le net, puis `.cm-g-mo`, le trade qui vient de sortir — « 10:42 Trade 3 sur 7 · +$120 » — ou l'entrée en cours) ;
    **la courbe du P&L de la séance sous les bougies** (une série « baseline » de Lightweight Charts sur sa propre échelle `cmeq`,
    en bas du graphique : verte au-dessus de zéro, rouge en dessous, coupée exactement à zéro, un trait plein sans aire, la ligne de
    zéro en filet `#3A3A3C` ; pour chaque bougie, le réalisé des trades sortis avant sa fin ; l'étiquette « P&L de la séance »
    `.cm-g-bl`) ; **quand la publication paraît** (à moitié dans l'écran, IntersectionObserver), **la séance se rejoue une fois** en
    2,9 s (jusqu'à 4,2 s pour une longue séance, `CM_RJ`, `cmGRejouer`) : les bougies se posent de gauche à droite derrière **une tête
    de lecture et son heure** (une primitive de la série, `cmGTete` : un filet gris plein et l'heure dans une capsule), chaque trade
    entre puis sort à son heure (`G.prim.rejeu`), la courbe monte ou descend marche après marche, le net compte avec elle (il roule,
    il ne saute pas) ; les bougies pas encore « arrivées » restent dans les données, transparentes : **les échelles ne bougent pas**
    pendant le rejeu. Une fois par publication et par visite (`CM.rjVus`) ; **« Rejouer »** (le rond de l'en-tête, `.cm-g-rj` ;
    dans la vue en grand, « Rejouer la séance » sous l'en-tête, qui balaie ce qui est à l'écran après un zoom) le relance
    (`cmGRejouerBtn`). Ensuite, **comme dans l'appli Bourse**, la souris ou le doigt sur le graphique lit le P&L de la séance à cet
    instant (`cmGScrub` : le net de l'instant, « à 10:15 après 2 trades », « avant le premier trade » ; en partant, le net de la
    séance revient). Une publication ouverte en grand (`#cm-pv`) a sa propre clé (`pv:` + pid) : son graphique ne retire pas celui
    de la même publication restée dans la page. Mouvement réduit : rien ne se rejoue, la séance posée telle quelle. Le graphique
    porte `role=img` et sa description (trades, contrat, la courbe dessous). Test : `cminsta.mjs`. À valider avec l'utilisateur :
    le rejeu joué une fois par publication et par visite, sa durée (2,9 s, jusqu'à 4,2 s), la courbe du P&L sous les bougies (le
    quart bas du graphique), le récit à côté du net.
  - **Une publication en grand** (`cmPostOuvrir(pid, liste)`, `#cm-pv` : depuis un mur, Explorer, un repartage ; une publication
    déjà dans le fil affiché s'éclaire à sa place au lieu de s'ouvrir) : le verre épais, la publication entière et ses gestes —
    sur ordinateur (960 px et plus) et avec un média, **deux colonnes comme sur Instagram** (`sfPostHTML(p, i, {grand:true})`,
    `.cm-pv-c.a-media` : le média à gauche sur fond noir `.cm-pg-m` ; à droite l'en-tête, le texte, la note et les commentaires
    qui défilent `.cm-pg-s`, les gestes et le champ collés en bas `.cm-pg-p`), sinon une colonne dans l'ordre du fil —, **le
    certificat d'un payout ou d'un challenge entier** (bug signalé le 19 octobre 2026 : « la photo où il y a le certificat est coupée
    en bas » — sa bande collée passait dessus) : à 960 px et plus, une image seule ou un carrousel de certificats (`.cm-car-cert`,
    4:5) se pose en entier dans la colonne noire (`.cm-pg-img`, `object-fit:contain`), la bande dessous ;
    « 1 / 10 », ‹ › et ← → d'une publication à la suivante de la liste (`CM.listes`), Échap ; la fermeture redessine le mur (ses
    compteurs) et rend le focus à la tuile de la dernière publication vue ; au téléphone, une feuille qui monte du bas.
  Tests : `sfeed.mjs`, `cminsta.mjs`.
- **Le mur et ses tuiles** (`cmTuileHTML`, `cmMurHTML`, `cmTuilesVoir`, `cmTCourbe` de `fil.js` ; styles à la fin de `fil.css`,
  « LE MUR, EXPLORER ET LES PROFILS, REFAITS », 19 octobre 2026 ; le mur d'un profil, ses Enregistrés et la mosaïque d'Explorer) :
  une tuile = une vignette composée selon ce qu'elle porte, ses tailles suivent la tuile (requête de conteneur `cmt`). Une séance
  (et un graphique relié) : le jour et le contrat, la courbe sur toute la largeur, au milieu (trait plein, ligne de zéro), le net en
  grand (`data-montant="seance"`, arrondi par `cmCourt`), trades et réussite ; une grande tuile y ajoute le titre. Un payout : son
  certificat, sinon une affiche (logo de la firme, montant en vert, « Certifié » / « Sans certificat »). Un challenge validé :
  « Validé » en vert, jamais son montant. **Une tuile est en portrait 4:5** (la grille d'Instagram, demande de l'utilisateur, 23
  octobre 2026, capture à l'appui : « l'image doit se voir intégralement, pas être coupée, fais la même chose qu'Instagram » —
  autrefois carrée, elle coupait le bas des certificats) : **une image se voit toujours en entier** (`object-fit:contain`) — un
  certificat (1 080 × 1 350, le même format) remplit la tuile ; une image d'un autre format se pose entière sur sa propre copie
  floutée et assombrie (`img.cm-t-fd`, `aria-hidden`, comme une photo dans Photos d'Apple) ; elle paraît en fondu une fois chargée.
  **Un sondage** (`.cm-tuile.sd`) : « Sondage », la question, ses trois premières réponses en barres grises pleines et leur part,
  « N votes ». **Une publication épinglée** (voir « L'Instagram du trading ») passe en tête du mur avec l'épingle en haut à gauche
  (`.cms-pin`, « Épinglée · » dans son libellé). Une annonce : l'heure en grand ; une
  news : son titre. Un texte : une citation (plus grande à 72 caractères ou moins). Le symbole du type en haut à droite, le voile au
  survol et au focus avec les likes et les commentaires ; chaque tuile paraît en fondu une seule fois (`CM.tVus`) et reste un
  bouton (`aria-label`) qui ouvre la publication en grand (`cmPostOuvrir`). Trois colonnes à 3 px (quatre dès 1 180 px de conteneur,
  `@container cmpf` / `cmxp` : sur toute la largeur d'un grand écran, les tuiles restent à taille humaine), les coins du conteneur arrondis
  (`data-carre` sur le mur : le filet des coins de `v12.js` ne l'arrondit pas) ; au téléphone, de bord à bord. Squelettes immobiles
  (le `.sq` de `socle.css` palpite ; arrêté dans le mur et Explorer), mur vide illustré.
  **La vignette d'une séance** (23 octobre 2026, capture de l'utilisateur sur « À explorer » : « il faut changer le design ici aussi » ;
  `cmVgVoir`, `cmVgModele`, `cmVgSvg`, `cmVgPoser` de `fil.js`, `.cm-vg`) : une séance publiée avec son graphique (`cmVgG` : ses
  trades et son jour) se montre en petit **telle qu'elle est dans sa publication** — les vraies bougies de son contrat (`sgCharger`,
  l'unité et le cadrage du graphique publié, `sgTfDefaut` ; regroupées par 2, 3… quand la séance est longue, pour garder 5 px par
  bougie), ses entrées et ses sorties (le triangle bleu d'un achat, rouge d'une vente ; le trait vert d'un trade gagnant, rouge d'un
  perdant, sur un liseré sombre), et dessous, dès 170 px de large, **la courbe du P&L de la séance en marches** (verte au-dessus de
  zéro, rouge en dessous) ; un seul SVG d'une dizaine de chemins, aux couleurs des feuilles ; le relevé est lu un peu avant qu'on la
  voie (`rootMargin` 480 px) et gardé (`CM.vgM` : la redessiner, ouvrir la publication ne relit rien), la vignette se dévoile de
  gauche à droite la première fois (rien en mouvement réduit), se redessine quand la tuile change de forme (`ResizeObserver`) ; sans
  bougies (une séance d'autrefois, la source muette), la courbe de la séance revient (`vg-ko`). **Dans Explorer** (`cmTuileHTML(p,
  {auteur:true})` : la mosaïque et la feuille d'une prop firm), une tuile dit **qui l'a publiée** — une séance, l'auteur en tête
  (`cmTQuiHTML` : sa photo dans son cadre et son pseudo), le jour au bout de la ligne du bas (`.cm-t-std`, parti sous 300 px de
  tuile) ; une citation, son auteur au pied et sa catégorie dans le symbole d'en haut ; sur un mur, rien ne change (c'est le sien).
- **Explorer** (`explorer.js`, `exRendre`, `.cm-xp` ; choix de l'utilisateur : « une section en mode explorer comme sur Instagram,
  où seront mis en avant les profils les plus populaires ou performants » et « trouver les personnes selon leur numéro de
  téléphone ou leur emplacement, comme Strava : Trouver vos traders » ; **refait une deuxième fois le 19 octobre 2026** : « améliore
  la partie Explorer, fais quelque chose d'exceptionnel, c'est assez basique ») : à plat sur la page, des titres d'éditeur, toute la
  largeur du pupitre, la matière d'Apple (`#1C1C1E` sur le noir) ; les données une fois par rendu (`exDonnees` : `X` les profils
  publics avec leurs scores, `toi`, `pop`, `perf`, `posts`, `tags`, `firmes`, `une`) ; à l'arrivée, les sections montent en
  cascade une fois (`.cm-xp-arr`).
  - **En tête** (`exTeteHTML`, `.cm-xp-top`) : « Explorer » en grand titre (34 px) et sa phrase, puis **Trouver vos traders**
    (`.cm-xp-tr`, son petit titre gris `.cm-xp-tr-t`) : la grande capsule de recherche `#ex-q` (52 px) et trois choix sobres
    (`.cm-xp-mb` : par numéro, autour de moi, mes contacts ; leur explication en bulle et pour un lecteur d'écran, `.cm-sr` ; trois
    colonnes au téléphone ; le panneau choisi paraît en fondu, `.entre`) — par pseudo, ville ou style (`#ex-q`, le champ garde la
    main, `exChercher`) ; **Par
    numéro** (`exTelHTML` : le numéro d'un trader → son empreinte SHA-256, `exTelNorme` / `exTelHash`, lue dans `annuaire/` ; « Lier mon
    numéro » — seule l'empreinte est écrite, « finissant par 32 » —, « Retirer », `jdConfirmer`) ; **Autour de moi** (`exGeoHTML` :
    « Utiliser ma position » — la position du navigateur arrondie à 0,1°, une dizaine de kilomètres —, les traders qui ont choisi d'y
    apparaître à moins de 150 km, « tout près de toi » / « à ~N km » ; **dans ta ville** — la ville de ton profil — même sans
    position ; l'interrupteur « Apparaître dans Autour de moi », `social.geoOn` / `social.geo` → `public.geo`) ; **Mes contacts** (le
    sélecteur de contacts d'Android avec Chrome, `navigator.contacts` : les numéros ne quittent pas l'appareil, seules leurs
    empreintes sont cherchées ; ailleurs, il le dit et propose le numéro). Sans la règle « annuaire », la recherche et « Lier » le
    disent.
  - **À la une** (`exUneHTML`, `exUneCarteHTML`, `.cm-xp-une`, `aria-roledescription="carrousel"`) : la date du jour en petit, « À la
    une » (28 px), puis **les histoires du jour en grandes cartes** (28 px de rayon, `.cm-une`, à la manière des cartes Aujourd'hui de
    l'App Store) qui défilent, aimantées (`.cm-xp-une-r`), la suivante qui dépasse — le texte à gauche (ce que c'est en petit et son
    symbole, le titre en SF Pro Display 30 px, une phrase, l'auteur, les actions en capsules de verre), l'image à droite sur un
    écran sombre `#0E0E10` (`.cm-une-v`, un clic fait la même chose que l'action) ; au-dessous de 860 px de conteneur, l'image
    au-dessus du texte. Chaque histoire une seule fois (`exUne`, les meilleures des 7 derniers jours, sinon des 30, jamais les
    tiennes ; score = likes × 2 + commentaires × 3 + repartages × 4 + notes × 2) : **en direct** (un trader que tu suis, `cmlListe` :
    sa photo dans l'anneau rouge des badges `.cm-une-lr.cml-live` et « EN DIRECT », « Sa séance en différé de 5 min, depuis 15:59 »,
    « Voir sa séance » → `cmlVoir`), **la séance du jour** (refaite le 24 octobre 2026, capture de l'utilisateur : « il faut que tu me changes le
    design de ça » ; `exUneSeanceHTML`, voir plus bas), **le payout de la semaine** et **le challenge validé**
    (leur certificat entier), **le trader de la semaine** (le plus performant : sa photo sur la nappe de sa couverture, ses 4 semaines
    `svCal4HTML`, « Voir le profil » et « Suivre » ; jamais un montant), **l'analyse qui fait parler** (son image, sinon sa citation) —
    six au plus. **La séance du jour** (`exUneSeanceHTML`, `.cm-une.k-seance`) : à gauche la fiche — « La séance du jour · ven
    23 oct », le titre (deux lignes), le trader (sa photo, son niveau `psSceauDe`, « Vérifiée »), son compte et son contrat (le logo
    de la firme), ce qu'il en dit (deux lignes), **quatre chiffres à filets** (`.cm-unes-k` : trades, réussite, meilleur trade —
    `cmCourt`, en vert —, durée ; deux par deux sur une carte étroite), « Voir la séance », **« Rejouer »** (`exUneRejouer`) et ses
    likes et commentaires ; à droite **l'écran** (`.cm-unes-e`) — le net en grand et sa ligne (« 31 trades · 14:02 → 16:46 »),
    **les vraies bougies du contrat avec les entrées et les sorties et la courbe du P&L en marches dessous** (le dessin des vignettes,
    `cmVgSvg(M,w,h,true,{hk:.66,b0:.72})`, le même relevé gardé `cmVgModele`), les heures de Paris dessous (`exUneHM`). **La séance
    se rejoue** quand sa carte est montrée et visible, une fois par visite (`exUneQuand`, `EX_UNE_RJ`) : une tête de lecture et son
    heure balaient l'écran (`exUneJouer`, 2,6 à 4,2 s), les bougies prennent leur couleur derrière elle — devant, la séance attend
    en gris plein `#2C2C2E` (le calque `.cm-unes-l.f`, sans trades ni courbe ; `.att` tant qu'elle n'a pas été rejouée) —, chaque
    trade entre puis sort à son heure et **le net suit, marche après marche** (« Trade 16 sur 31 · 15:28 ») ; ensuite **la souris
    lit le P&L à chaque instant** (`exUneSurvol` : « À 15:12 · après 12 trades »), en partant le net revient. Sans bougies (une
    séance saisie sans relevé, une source muette) : la courbe de la séance en marches (`exUneMarchesSvg`), rejouée de même ; sous
    860 px de conteneur, l'écran au-dessus de la fiche. Rien ne bouge en mouvement réduit. Test : `cmune.mjs`. **Le défilement seul** : toutes les 8 s (`EX_UNE_S`), le point du moment (les points de page d'iOS `.cm-xp-une-pt`,
    `aria-current`) s'allonge et se remplit (animation CSS, `animationend` → `exUneAller(1)`) ; il attend au survol, au focus, hors
    de l'écran (`.hors`, IntersectionObserver) et avec le bouton pause (`.cm-xp-une-p`, « Mettre en pause le défilement » /
    « Reprendre ») ; un geste (un point, ‹ ›, le doigt, la molette en largeur, les flèches) prend la main : il s'arrête pour la visite
    (`exUneMain`, `EX.uneArret`). ← → d'une carte à l'autre quand le focus est dans le carrousel (le focus suit). Rien qui bouge en
    mouvement réduit (ni défilement seul, ni tracé). La carte du moment est gardée quand la page se redessine (`EX.une`).
  - **Des traders à découvrir** (`exTradersHTML`, `.cm-xp-trd`) : le sélecteur segmenté **Pour toi · Les plus suivis · Les plus
    performants** (`.cm-xp-seg`, `role=radiogroup`, ← → Début Fin, `exTraders`, `EX.tr` ; Pour toi par défaut quand il a trois
    traders au moins) puis un rail de **cartes à couverture** (`exCarteHTML`, `.cm-xp-pc`, 204 px) : la nappe de la couverture
    choisie par le trader en bandeau (`--hc`, `--sc` de `CM_COUV`), le rang en disque sombre (suivis, performants), la photo qui
    chevauche détourée par la carte (l'anneau gris d'une story, l'anneau rouge du direct de `direct.css`), le pseudo et le sceau
    « vérifié », la ville et le style, **ses 4 dernières semaines en vingt barres pleines** (`exMini4` : les jours de bourse, vert,
    rouge, gris sans séance, un point blanc les jours de payout certifié), **pourquoi lui** (`exRaison` : « Suivi par Eyniss et 2
    autres » et leurs photos, « Trade aussi chez Apex Trader Funding » et son logo, « Scalping, comme toi », « Dans ta ville » ; les
    suivis : abonnés et réactions ; les performants : payouts certifiés, séries vertes), « Suivre ». **Pour toi** (`toi`) : ceux que
    tu ne suis pas encore, notés par ce qui vous rapproche — chaque abonnement à toi qui le suit 4, chaque prop firm commune 2, chaque
    style commun 1,5, la même ville 2, ses abonnés (0,3 chacun, 10 au plus), une séance ces deux semaines 1 — complétés par les plus
    actifs jusqu'à six. **Les plus suivis** : abonnés × 3 + réactions + publications ; **les plus performants** : payouts certifiés du
    mois × 100 + série verte × 6 + jours verts × 2 (jamais un montant).
  - **Par prop firm** (`exFirmesHTML`, `.cm-xp-fm`) : une grille de cartes (`.cm-xp-fc` : le logo sur sa tuile sombre, sinon son
    sigle `exSigle`, « 5 traders · 1 payout partagé · dont toi », les photos) — les firmes des profils publics (`public.firmes`) et
    les tiennes, lues dans le comparateur (`exFirmeDe` → `cpfPfTrouver` : « Apex », « Apex Trader Funding » ne font qu'une), les
    publications des 30 jours qui les nomment (un payout, un challenge, le graphique d'une séance) ; seulement celles où un autre
    trader que toi trade ; 8 puis « Voir les N autres ». Un clic : **la feuille de la firme** (`exFirmeOuvrir`, la feuille de
    `cmCalqueOuvrir`) — trois chiffres (traders, payouts partagés, publications), « Son guide dans le comparateur »
    (`exFirmeGuide` → `cpfAller('guide', id)`), ses traders en liste d'iOS (Suivre), « Ce qu'ils ont partagé » en tuiles (une tuile
    range la feuille et ouvre la publication en grand) ; Échap rend le focus à la carte.
  - **À explorer** (`exMosaiqueHTML`) : **des filtres** en pastilles d'Apple (`.cm-xp-ch`, `role=radiogroup`, ← → Début Fin,
    `exFiltre`, `EX.f`) — Tout, Séances (les positions du Swing comprises), Payouts (et challenges), Analyses, Vérifiées, puis les
    tags du moment (`exTags` : ceux d'au moins deux publications des 30 jours, six au plus, jamais un nombre seul), chacun avec son
    nombre ; puis la mosaïque des publications qui font réagir sur 30 jours (likes, commentaires, repartages, notes ; une grande tuile
    `.cm-tuile.big` tous les six, à gauche puis à droite — `i%12===0|6`, `grid-auto-flow:row dense` ; en quatre colonnes, colonnes
    1-2 puis 3-4 —, aucune sous 5 publications ; vide : une tuile grise et « Aller au Fil ») ; un clic l'ouvre en grand, ‹ ›
    parcourent la mosaïque filtrée. Chaque tuile dit son auteur, une séance montre sa vignette (voir « Le mur et ses tuiles »).
  - Les icônes ajoutées à `CM_IC` (`pause`, `jouer`, `direct`, `tag`) ont leur symbole dans `apple-icones.js`. Test : `cminsta.mjs`
    (et `cmdirect.mjs` pour la carte en direct).
- **Les profils** (`sp*` / `sv*`, `spPageHTML` → `.cm-pf.cm-ig`), **façon Instagram** (choix de l'utilisateur, 18 octobre 2026 ;
  refaits le 19 octobre 2026 ; toute la largeur du pupitre) : l'en-tête (`.cm-ig-h`, le verre du site, une nappe douce de la couverture choisie, `CM_COUV`) **en
  trois colonnes** — **la photo ronde** (`.cm-ro.xl`, 150 px ; l'anneau gris s'il a une story, un clic la montre) ; le pseudo et sa
  série, **Suivre** (capsule d'or) / **Modifier le profil**, partager, **les trois nombres d'Instagram** — publications, abonnés,
  abonnements —, des boutons (les abonnés et les abonnements ouvrent leur liste en feuille, `spListe`, en liste d'iOS ; les
  publications mènent au mur), « Trader vérifié », privé, ville, « Trade depuis », la bio, les tags, ses prop firms (logos),
  « N demandes d'abonnement à accepter » sur le sien ; puis, derrière un filet, **ses 4 dernières semaines** (`svCal4HTML` :
  pastilles pleines vert / rouge toutes de même taille, point blanc les jours de payout certifié, aujourd'hui cerclé de gris). De
  600 à 820 px, les 4 semaines passent dessous ; sous 600 px, l'en-tête d'Instagram (la photo de 86 px à gauche, les nombres à
  droite). **Plus d'onglet Abonnements ni Records** : **les records à la une** (`cmHlHTML`, les bulles rondes des « à la une »
  d'Instagram : meilleure séance publiée — son net —, précision, série verte, semaine record, payouts certifiés, mois record,
  « L'année » — douze barres ; l'histogramme en feuille, `cmAnneeOuvrir` : le total en grand, un mois sur deux quand c'est étroit,
  conteneur `cmhi` — et « Côte à côte » — les deux photos ; toi et lui en barres, la meilleure en blanc, sans un montant,
  `cmCoteOuvrir`). Puis les onglets (sélecteur segmenté) : **Aperçu** = **le mur** de toutes ses publications (voir « Le mur et
  ses tuiles » ; lu par `cmMurCharger` : `where('uid','==',uid)`, 300 au plus, sinon celles du fil ; ses publications épinglées
  d'abord), **Replays** (seulement s'il en a : ses séances publiées avec leur graphique, en grille de trois affiches verticales —
  quatre dès 1 180 px —, comme les Reels d'un profil Instagram ; `sf.svTab = 'replays'`, `cmrGrilleHTML`, voir « L'Instagram du
  trading »), **Trophées** (la vitrine de
  dix, à la manière d'Apple Forme : la médaille dans un anneau qui se remplit en gris, `cmTropheeHTML`) et, sur le sien,
  **Enregistrés** (`cmFavsCharger`). Profil privé non suivi (`svPriveHTML`, `.cm-pf-verrou`) : l'en-tête, puis le cadenas, « Ce
  compte est privé », « Demander à suivre ». **Aucun montant** hors séance publiée (`data-montant="seance"`) et payout partagé : les
  payouts se comptent, jamais en dollars.
- **Modifier le profil** (`spEditer`, feuille de verre `#sf-prof .cm-sheet` sans liseré, en bas d'écran au téléphone) : photo (le brouillon
  survit au recadrage, `CM.brouillon`), ville, bio (160), style (8 tags au pouce gris), couverture, Confidentialité (`#sp-prive`,
  `#sp-cmp`, story) ; Échap ou × avec des changements → `jdConfirmer` (« Abandonner » / « Continuer »).
- Pièges : les classes courtes globales (`.or`, `.rouge`, `.pf`, `html.v2 .up`, `.pos` / `.neg`) — les modificateurs du
  module s'appellent `cm-dore`, `cm-danger`, `cm-mg`, `hausse` / `baisse` ; les champs se surchargent par `#view-commu` /
  `#sf-prof` ; le corps d'une feuille (`.cm-sheet-b`) garde ses blocs à leur hauteur (un interrupteur à hauteur minimale
  s'y laisserait écraser) ; dans le profil, `data-carre` sur l'histogramme ; une règle `… svg{width}` du module ne règle
  que la case d'une icône d'`apple-icones.js` (le symbole intérieur `svg.jd-sfi` porte sa taille en style).
- **À valider avec l'utilisateur** (la refonte du 19 octobre 2026) :
  - **le pupitre** : la recherche sous le titre, le jour seul en haut à droite, le pouls sur sa ligne au-dessus des rubriques ;
  - **le compositeur** : replié sur une ligne et ses quatre ronds (trois sous 380 px) ; une seule invite, « Raconte ta séance… » ;
  - **les deux derniers commentaires sous chaque publication** : une lecture Firestore (`limit(2)`) par publication commentée
    quand elle paraît, un coût ;
  - **une publication** : l'heure courte, la série cachée sous 380 px, la catégorie en texte gris, les libellés des trois chiffres
    en minuscules sous le nombre ; « Agrandir » réduit au rond de l'en-tête ; la publication en grand sur deux colonnes dès 960 px ;
  - **le mur** : le challenge validé dit « Validé » sans son P&L ; le net arrondi des tuiles ; la citation plus grande à
    72 caractères ou moins ;
  - **la largeur** : le rail du Fil de 300 à 360 px selon la place, quatre colonnes au mur et à la mosaïque dès 1 180 px de
    conteneur, le podium du Classement resté centré (700 px) dans sa rubrique pleine largeur ;
  - **Explorer** : la grande tuile tous les six (aucune sous 5 publications), les explications des trois façons
    de trouver un trader en bulles, plus de libellé « Payouts certifiés » sur les cartes des plus performants ;
  - **le profil** : les 4 semaines en colonne à droite de l'en-tête ;
  - **le Classement** : les rangs des marches en 68 / 52 / 44 px (hors de l'échelle de 34 px), des marches plus hautes
    (150 / 112 / 86 px), pas de bande des jours au téléphone, la phrase « à égalité, le montant départage » dans la note du bas ;
  - **Comparer** : le bloc de chiffres de droite (`.cc-chif`) retiré, les heures d'un trader parties sous 720 px de liste, le
    contrat sous 430 px ;
  - **Ta présence** : « Enregistrer » en capsule teintée d'or, ton avatar à la place de l'icône ;
  - **les minutages** : les marches en 360 ms, les avatars 180 ms après, 40 ms d'une place à l'autre, une cascade de 30 à
    40 ms.
- **À valider avec l'utilisateur** (les commentaires et Explorer, 19 octobre 2026) :
  - **les commentaires** : une réponse toujours rangée sous le commentaire du haut du fil (un seul niveau, comme Instagram) ;
    « Liké par l'auteur » ; « @Pseudo » mis d'office dans le champ ; les likes de commentaires dans le vote (`votes.<uid>.c`,
    300 au plus) ; le trophée « Respecté » devenu « Apprécié » ;
  - **À la une** : six histoires au plus (en direct, la séance du jour, le payout de la semaine, le trader de la semaine,
    l'analyse qui fait parler, le challenge validé), 8 s par carte, le défilement seul arrêté pour la visite au premier geste ;
  - **Pour toi** : les poids (un abonnement en commun 4, une prop firm 2, un style 1,5, la ville 2, les abonnés 0,3 chacun, une
    séance ces deux semaines 1) ; ceux que tu suis déjà écartés ;
  - **Par prop firm** : seulement les firmes où un autre trader que toi trade ; 8 puis « Voir les N autres » ;
  - **À explorer** : les tags du moment à partir de deux publications, six au plus.
- « Mon profil » (barre du haut) = données personnelles et sécurité (`profil*`),
  distinct de la page profil de la Communauté.

### La Communauté en plein écran, ses messages et son marché (`outils/communaute/plein.*`, `messages.*`, `marche.*`)

Demande de l'utilisateur, 19 octobre 2026 : « mets-moi la section communauté en plein écran comme t'as fait sur le Mode Trading
et améliore la communauté pour que ce soit un vrai réseau social de trading ultime ; quelque chose d'exceptionnel, avec un effet
wow ». Déployé directement (sans aperçu). Rien n'a changé dans les rubriques elles-mêmes : la coque les entoure.
- **Le plein écran** (`plein.js` / `plein.css`, préfixe `cmx`, état `CMX`) : dans le nouveau design, la vue `commu` prend tout
  l'écran (`html.cmx`, `cmxSuivre` → `cmxEntrer` / `cmxSortir`, posé après chaque `switchView` et quand une classe de `<html>`
  change) : la barre du haut de l'app, la bande défilante et le menu s'effacent. **Sa barre** `#cmx-barre` (le verre de la barre
  d'outils de macOS 26, collée en haut, un filet une fois la page défilée `cmx-defile`) : à gauche le taureau, « Communauté » et
  ce qui se passe (`cmxSousMaj` : « En direct · 12 traders aujourd'hui », un point gris fixe ; un clic remonte en haut) ; au
  milieu **les rubriques** (la piste `#cm-tabs`, déplacée là le temps du plein écran, `cmxPlacer` / `CMX.place`, rendue à sa
  place en sortant) ; à droite la bascule Scalping · Swing (`#jdm`, déplacée aussi), **la recherche** (`/` ; le panneau `#cmx-pan`
  sous son bouton, la recherche des traders `#sf-q` dedans et les hashtags du moment, `cmxRechPlus`), **l'Activité** (le cœur),
  **les messages** (l'avion), **« Publier »** (capsule teintée d'or, la seule action principale : le Fil, le compositeur déplié qui
  prend la main, `cmxPublier`), le plein écran du navigateur (`cmxPleinEcran`) et **Quitter** (× ; Échap). Les pastilles des
  nouveautés au rouge des badges d'Apple (`cmxBadges` : `notifNonLues`, `cmmNonLus`). **Au téléphone** (900 px et moins,
  `cmxTel`) : les rubriques dans **la barre d'onglets flottante d'iOS 26** en bas (`#cmx-onglets`, une capsule de verre qui se
  fait petite quand on descend, `cmx-mini`, et revient quand on remonte). **Le pupitre** `#cm-seuil` ne reste qu'au Fil (sans
  son titre : la barre le dit) ; chaque rubrique garde sa place dans la page (`CMX.scroll`) et toucher la rubrique choisie
  remonte en haut (comme sur iPhone). **L'entrée** : depuis le menu, l'app s'ouvre comme sur iPhone (une View Transition qui
  part de l'entrée du menu, `cmxVT('ouvre')` : un rectangle arrondi qui grandit jusqu'à l'écran ; si le navigateur n'a pas
  photographié l'écran de départ au bout de 700 ms — un appareil lent, le rendu logiciel des tests au téléphone, où il prenait
  4 s —, la transition est sautée, `skipTransition` : on n'attend jamais l'animation) ; **la sortie** (Quitter ou Échap,
  `cmxQuitter`) ramène la vue d'avant (`CMX.avant`) et se referme vers l'entrée du menu, le focus y revient une fois la vue
  changée. **Échap**
  (`cmxClavier`, écouté en capture sur `window`) : un panneau de la barre se ferme ; sinon, rien d'autre d'ouvert (publication
  en grand, feuille, menu, story, liste, fenêtre de l'app, `cmxCouvert`) et pas dans un champ : une conversation se referme, puis
  la rubrique d'avant revient (`cmmEchap`), puis la Communauté se referme. Pas de plein écran pendant la visite guidée ni
  l'onboarding, ni dans l'ancien thème. Le rail du Fil se colle sous la barre (`cmRailCaler` enveloppé) ; les bulles des
  notifications arrivent sous elle (`ntfBanc` enveloppé). Mouvement réduit : rien ne bouge (ni View Transition, ni arrivée).
- **L'Activité** (le cœur de la barre, `cmxActivite`, comme sur Instagram) : les demandes d'abonnement à traiter (Accepter ·
  Refuser), puis les likes, les commentaires et les nouveaux abonnés (« Suivre en retour »), rangés **Nouveau · Aujourd'hui ·
  Cette semaine · Plus tôt**, la vignette de la publication à droite (son image, sinon la courbe de sa séance, sinon le symbole de
  ce qu'elle est) ; un clic l'ouvre en grand (ou le profil). Les mêmes données que la cloche de l'app (`users/{uid}.notifs`) :
  ouvrir l'Activité, c'est tout avoir vu (`cmxActOuvrir` : la pastille s'éteint, les bulles se rangent). Les annonces
  économiques, les débriefs et les comptes restent à la cloche : ici, la vie sociale.
- **Les messages privés** (`messages.js` / `messages.css`, préfixe `cmm`, état `CMM`), comme ceux d'Instagram et d'iMessage — la
  rubrique `messages` (`soc.onglet`, pas d'onglet dans la piste : on y entre par l'avion de la barre, « Message » d'un profil ou
  la bulle d'un message reçu) :
  - **la boîte** (`cmmBoiteRendre`) : **Principal · Demandes** en sélecteur segmenté (une conversation acceptée, ou avec un
    trader qu'on suit, est dans Principal ; sinon c'est une demande), la recherche, une ligne par conversation (la photo — l'anneau
    rouge s'il est en direct —, le nom, le dernier message et son heure, le point rouge des badges d'un non-lu), « Nouveau message » ;
  - **une conversation** (`cmmFilRendre`) : les bulles d'iMessage (les miennes à droite), les jours et les heures **de Paris**
    (`cmmHM`), « Vu » (pas pour une demande pas encore acceptée), « écrit… » (`ecrit.<uid>`, six secondes), **le like d'un
    message d'un double-clic** (le cœur blanc sur sa bulle), retirer son message (`cmmRetirer`), une publication envoyée en carte
    (un clic l'ouvre en grand), le brouillon gardé par conversation, Entrée envoie (Maj + Entrée : une ligne ; au doigt, Entrée fait une ligne et le bouton
    envoie), un message qui n'est
    pas parti le dit et se renvoie (`cmmReessayer`) ;
  - **l'envoi, à toute épreuve** (bug du 19 octobre 2026, capture de l'utilisateur : « je vois pas le message envoyé » — la
    conversation dans la boîte, « Toi : Ce premier message est … », le fil vide ; reproduit avec le vrai SDK et les règles dans
    l'émulateur, `regles/messages.mjs`) :
    - **le premier message** crée la conversation (`cmmEcrireConv`) : tant que Firestore ne l'a pas confirmée (`CMM.creation[cid]`),
      personne n'écoute ses messages — la règle de lecture relit la conversation chez Firestore, et l'écoute partait sur l'écho
      local de la conversation (`cmmRecevoir`), avant elle : refusée pour de bon (`permission-denied`), le fil disait « ne se lisent
      pas » ; l'écoute part une fois la conversation confirmée (`cmmEnvoyer`) ;
    - **la file d'attente** (`CMM.pend`) : un message parti d'ici y reste tant que Firestore ne l'a pas confirmé (l'écoute le montre
      déjà, sans doublon, « Envoi… ») ; refusé, il revient **« Non envoyé · Réessayer »** et sa bulle dit pourquoi (`cmmRaison` :
      « Firestore a refusé ce message. Une règle publiée il y a peu met quelques minutes à s'appliquer… ») — avant, l'écho local
      le sortait de la file, puis Firestore le retirait de l'écoute : il disparaissait sans un mot ;
    - **un message perdu** (`cmmPerdu`) : ton dernier message que la boîte annonce (`dernier`) mais que Firestore n'a pas (refusé
      avant le correctif, ou parti d'un appareil fermé trop tôt) revient **« Pas arrivé · Renvoyer »** (`cmmRenvoyer` : tel quel,
      ou son début dans le champ s'il était coupé à 140 caractères) — seulement d'après une réponse de Firestore lui-même
      (`CMM.mServ`, pas le cache), et seulement s'il manque depuis 6 s (`CMM_PERDU_MS` : un autre appareil du même trader reçoit
      la conversation un instant avant le message) ; retirer son dernier message écrit la boîte d'abord (`dernier.r`), puis le
      retire (`CMM.retires`) : jamais « Pas arrivé » ;
    - **l'écoute qui échoue repart d'elle-même** (`cmmEcouteEchec`, `CMM_RELANCES` : 0,7 s, 1,8 s, 4,5 s, 10 s, 25 s ; une
      génération `CMM.mGen` écarte les réponses d'une écoute d'avant) : rien pendant la première relance, « Nouvel essai en
      cours… » ensuite, puis **un bandeau sous le fil** (`cmmAlerteHTML`, `.cmm-alerte` : « Ces messages ne se lisent pas pour
      l'instant » ou « Les messages ne se chargent pas », **Réessayer** `cmmRelancer`) — les messages déjà là, le début de la
      conversation et le champ restent (avant, la page « ne se lisent pas » remplaçait tout) ;
    - une règle Firestore publiée met **jusqu'à quelques minutes à s'appliquer partout** (davantage pour les écoutes déjà
      ouvertes) : juste après une publication, une requête peut passer et la suivante être refusée ;
  - **une demande** : « X veut t'envoyer un message », Bloquer (rouge) · Supprimer · **Accepter** (or) ; un trader bloqué ne
    peut plus écrire (la règle le refuse aussi), Débloquer ;
  - **envoyer une publication** (l'avion d'une publication du Fil, `cmmPartager`) : une feuille, « À : » et la recherche, un ou
    plusieurs traders cochés, un message facultatif, « Envoyer » ; « Partager ailleurs » garde l'ancien partage ;
  - **l'écoute en direct** (`cmmDemarrer` à la connexion, `onSnapshot` sur `where('membres','array-contains', moi)` ; la
    conversation ouverte sur ses 60 derniers messages, « Voir les messages plus anciens ») : la pastille de l'avion et de l'entrée
    Communauté du menu, **la bulle d'un message reçu** ailleurs dans l'app (celle des notifications : la photo du trader, son nom,
    le message ; un clic ouvre la conversation, `notifAller('message', cid)`). Sans `onSnapshot`, un relevé toutes les 30 s (8 s
    pour la conversation ouverte). Données et règle : voir les collections et « Règle Firestore des messages privés ».
- **Le réseau de trading** (`marche.js` / `marche.css`, préfixe `cmk`, état `CMK`) — ce qui en fait un réseau de traders :
  - **« Le marché »** dans le rail du Fil (`cmkRailHTML`, posé par `sfRailHTML` enveloppé) : NQ, ES, Dow, Russell, VIX, dollar,
    10 ans, or, pétrole, bitcoin (`CMK_COTES`) — le cours, la séance en petite courbe, la variation dans une pastille pleine
    (verte en hausse, rouge en baisse ; **la volatilité et le taux à 10 ans en gris** : leur hausse n'est ni un gain ni une perte,
    `CMK_NEUTRES`) ; six puis « Voir les 4 autres » ; les cotes différées de `api/marche?q=cotes`, celles du Mode Trading quand
    elles sont plus fraîches ; « Différé · lu à 14:32 » (heure de Paris). **Au téléphone** (conteneur du Fil sous 870 px), une
    bande qui défile en tête du Fil (`cmkBandeHTML`) ;
  - **« Aujourd'hui »** : les annonces américaines fortes du jour (l'agenda, `cmkAnnonces` ; sinon celles du prochain jour de
    bourse), l'heure de Paris et le compte à rebours en orange, **« Commenter »** qui joint l'annonce au compositeur ;
  - **« Tendances »** : les $cashtags et les #hashtags des sept derniers jours et leur nombre de publications (`cmkTendances`) ;
  - **les $cashtags** dans les textes (`$NQ`, `$ES`, `$NVDA`… ; un micro se range sous son contrat, `CMK_CASH` : `$MNQ` → `$NQ`) :
    des liens (`.cmk-cash`, `sfTexteHTML` enveloppé) qui filtrent le Fil (`sf.tag = '$nq'`, `sfFiltrer` enveloppé) et ouvrent
    **sa carte** en tête (`cmkTeteHTML`) : le cours et sa séance, **les traders qui l'ont tradé aujourd'hui** (seulement ceux qui
    apparaissent dans Comparer, `socSourcesCmp` ; le contrat deviné au prix pour un ancien partage), **longs et shorts en gris**
    (une direction n'est ni un gain ni une perte), ses publications, « Publier sur $NQ » (le compositeur, le cashtag écrit) ;
  - **les nouvelles publications en direct** (`cmkEcouter` : `onSnapshot` sur les cinq dernières, `orderBy('cree','desc')`,
    `limit(5)` ; il remplace la relecture de chaque minute, `sfSurveiller` saute, et se tait en quittant la Communauté) : la
    pastille « 3 nouvelles publications » et les photos de leurs auteurs ; un clic les pose en tête du Fil, sans recharger.
  - Jamais un conseil d'achat ou de vente. Le symbole des tags (`cmTagLib` de `fil.js` : `$NQ` en majuscules, `#tag`).
- **Le mode clair** : la coque et ses panneaux suivent (`clair.css` : la variation en vert ou rouge foncés d'Apple au chiffre blanc,
  la neutre sur le gris 5, les longs / shorts, les pastilles).
- **À valider avec l'utilisateur** : l'entrée « comme une app » (la View Transition depuis le menu) ; « Publier » dans la barre ;
  le pupitre seulement au Fil ; Principal · Demandes (une demande = un trader qu'on ne suit pas), « Vu » caché tant qu'une demande
  n'est pas acceptée ; la volatilité et le taux à 10 ans en gris ; six marchés puis « Voir les 4 autres » ; les traders d'un
  $cashtag lus dans Comparer seulement ; cinq publications écoutées en direct.
- Tests : `cmplein.mjs` (le plein écran et le réseau de trading), `cmmsg.mjs` (les messages) — 1440 900 et 390 844 ; le Firestore
  simulé de `sfmock.mjs` (`communaute(p, {dm:true})` : les conversations, `onSnapshot`, `dmKo` pour la règle absente ; comme le
  vrai SDK, `dmCourse` (ms) — la conversation créée se voit tout de suite, Firestore la confirme plus tard, une écoute de ses
  messages partie avant est refusée —, `dmRefusMsg` (avec `window.__dmRefusMsg`) — un message se montre puis disparaît, refusé —
  et `dmLectureKo` (avec `window.__dmLectureKo`) — la lecture des messages refusée ; section 9 de `cmmsg.mjs`, les envois
  difficiles) ; **le vrai SDK** : `regles/messages.mjs` (la page de Minotor, le SDK Firebase 10.12.0 de la production et
  `regles/firestore.rules` dans l'émulateur ; `JD_FIREBASE` = le dossier du paquet npm firebase, installé hors du dépôt ; côté
  Node, l'API REST de l'émulateur ; `LAT=150` ajoute la latence d'un vrai réseau, appliquée par Chromium) ;
  `marcheSimule(p, {agenda})` : les cours et deux annonces fortes) ; `apple.mjs` / `vert.mjs` ont les états « commu messages »,
  « commu conversation », « commu activité », « commu recherche », « commu cashtag ».

### L'Instagram du trading : les Replays, les sondages, le Fil plus loin (`outils/communaute/replays.*`, `vivant.*`)

Demande de l'utilisateur, 23 octobre 2026 : « pour la partie le Fil et Explorer, on peut encore améliorer ces sections, faire
quelque chose d'exceptionnel, que ce soit l'Instagram du trading ; tu n'enlèves rien de ce qu'il y a actuellement, c'est très bien,
mais il faut aller plus loin pour avoir un vrai Instagram du trading ». Déployé directement. Rien n'est retiré : tout s'ajoute au
Fil, à Explorer, aux profils et aux stories d'avant.
- **Les Replays, le Reel du trading** (`replays.js` / `replays.css`, préfixe `cmr`, état `CMR`) : chaque séance publiée avec son
  graphique (`g`, pas un repartage ni un profil privé, `cmrOk`) **se rejoue en vertical en 15 secondes**, dessinée par le moteur de
  « Ta story » (`styDessiner` de `story.js`, 1 080 × 1 920, `cmrModele` : ses trades à l'heure de leur fuseau, les vraies bougies du
  contrat continu — `sgCharger`, l'unité de `styTf` ; sans bougies, la séance sans elles —, la courbe, le net) : les bougies qui
  défilent, ses entrées et ses sorties, la courbe du P&L qui se trace, le résultat. **Rien de nouveau dans Firestore** : un replay
  est une publication qui a son graphique.
  - **Les rangées** (`cmrRangHTML`, `section.cmr-rang`, des affiches verticales 9:16 qui défilent, `.cmr-t` : une image de la séance
    dessinée quand on la voit — `cmrPosters`, à 10,6 s du replay —, le jour, le net, l'avatar et le pseudo ; 12 au plus, « Tout
    voir » ouvre le lecteur) : **dans le Fil, après la deuxième publication** (Tout et Séances ; pas dans Payouts, Analyses,
    Enregistrés ni sur un #tag ; en Swing, dans Tout ; son public — Pour toi, Abonnements —, les plus récentes d'abord) et **dans
    Explorer, sous « À la une »** (celles qui font réagir sur 30 jours : likes × 2 + commentaires × 3 + repartages × 4 + notes × 2,
    puis les plus récentes) ; deux au moins. **L'onglet « Replays » d'un profil** (voir « Les profils »).
  - **Le lecteur** (`cmrOuvrir(pid, ou)`, `#cm-rl`, z-index 2980, `role=dialog`, focus gardé, la page derrière figée) : **une
    séance par écran**, en défilement aimanté vertical (molette, doigt, ↑ ↓, Page ↑ ↓, j / k, Début, Fin ; « 3 / 12 » ; les autres
    écrans `inert`) ; elle **se joue en boucle** (30 images par seconde, `cmrTic`), **un clic la met en pause** (le symbole de
    lecture au tiers haut), **un double-clic la like** (le cœur qui éclate, comme sur Instagram), ← → reculent et avancent de 1,5 s,
    Espace pause, **la barre du bas se fait glisser** (`role=slider`) ; à droite (en bas au téléphone) like, commenter (la
    publication en grand par-dessus, le champ du commentaire prend la main ; Échap la referme et rend le focus à « Commenter »),
    envoyer (en message privé, `cmmPartager`), enregistrer ; en bas l'auteur (un clic : son profil), « Suivre » (« Abonné »), le
    titre de la séance s'il en a un, son texte sur deux lignes, le jour, le contrat, les trades, le compte. Le bas de l'image (« Trade
    N/M », la signature) est caché sous ces informations (`CMR_BAS`). Le lecteur s'arrête quand une feuille, une story ou une
    publication en grand passe par-dessus (`cmrCouvert`) ; Échap le ferme et rend le focus à l'affiche de la dernière séance vue ;
    les lettres ne déclenchent pas les raccourcis de l'app (?, ⌘K). **Mouvement réduit** : rien ne se joue tout seul, l'image du
    résultat ; « Lire » la joue. **En clair**, le lecteur et les affiches restent sombres (des images, comme la story).
- **Les sondages** (`vivant.js`, préfixe `cms`, état `CMS`) : la puce **« Sondage »** du compositeur (une question de 120
  caractères, **deux à quatre réponses** de 40, sans doublon ; Entrée passe au champ suivant et ajoute une réponse au bout ; la
  durée **1 h · 24 h · 3 jours · 7 jours**, 24 h par défaut, en sélecteur segmenté ; trois idées en un clic, `CMS_IDEES` : « Le NQ
  demain ? », « Tu trades l'annonce ? », « Ta séance aujourd'hui ? » ; ce qui manque est dit et le champ fautif secoué). Un
  sondage part dans **Analyse micro** (Analyse macro si on la choisit) ; la publication porte **`sd = {q, o:[…], fin}`** (refusé par
  Firestore, il part dans l'enveloppe du texte, comme le reste ; `cmEnv` le lit). **Voter** d'un clic (`cmsVoter`) : **son vote vit
  dans `votes.<uid>.p`** (l'index de la réponse, à côté du like et de la note : la règle qui laisse liker une publication le laisse
  passer, aucune règle de plus ; `cmVote` / `cmVoteObj` le gardent) ; on **change d'avis tant qu'il court** ; les résultats en
  barres grises pleines (un vote n'est ni un gain ni une perte), la réponse en tête plus claire, la sienne cochée, « 4 votes · Se
  termine dans 20 h · tu peux changer d'avis » ; l'auteur voit les résultats tout de suite ; fini, « Terminé » et plus de vote. Sur
  le mur, sa tuile (voir « Le mur et ses tuiles »).
- **Des traders pour toi, dans le Fil** (`cmsSuggestionsHTML`) : **après la sixième publication**, les cartes « Pour toi »
  d'Explorer (`exDonnees().toi`, `exCarteHTML`) en rangée qui défile, « Tout voir » (Explorer), × écarte une carte le temps de la
  visite (`CMS.sugX`, le focus passe à la voisine) ; deux au moins ; seulement dans les listes rangées par date.
- **« Tu es à jour »** (`cmsAJourHTML`) : après la dernière publication des trois derniers jours (`CMS.aJour`, 72 h) — « Tu as vu les
  publications des trois derniers jours », puis « Publications plus anciennes » ; si tout est récent, « Tu as vu toutes les
  publications » ; pas dans Enregistrés, Mes posts ni sur un #tag. `cmListeHTML` est enveloppé : la rangée des Replays après la
  deuxième publication, les traders pour toi après la sixième, « Tu es à jour » à sa place.
- **Épingler sur son profil** (`cmsEpingler`) : le menu ⋯ d'une de ses publications dit **« Épingler sur mon profil »** (« Retirer
  de mon profil » une fois épinglée ; il se met à jour là où la publication est affichée, `data-cms-pin`) ; **trois au plus**
  (`social.epingles`, la plus récente épinglée d'abord ; au-delà, une fenêtre `jdAlerte` le dit), **publiées dans
  `public.epingles`** (et `prive/{uid}` pour un profil privé ; la règle de `public` ne limite pas ses champs) ; une bulle
  « Épinglée en tête de ton profil » ; sur le mur, elles passent en tête avec l'épingle (`cmMurHTML` et `cmTuileHTML` enveloppés).
- **Répondre à une story** (`cmsStoryReponseHTML`, `cmsStoryRepondre`) : sous la story d'un autre trader, le champ « Répondre à
  X… » (pas sur la sienne) : la story se met en pause tant qu'on y écrit (les flèches restent dans le champ, l'anneau de focus
  blanc, jamais l'or) ; Entrée l'envoie **en message privé** (« En réponse à ta séance d'aujourd'hui / d'hier / du 16 oct. : … »,
  `cmsQuand`), une bulle le dit ; sans la règle des conversations, une fenêtre le dit.
- **Données** : rien de nouveau hors de ce qui est dit (`sd` d'une publication, `votes.<uid>.p`, `social.epingles` →
  `public.epingles`) ; aucune règle Firestore à publier.
- **À valider avec l'utilisateur** : la place des Replays (après la deuxième publication du Fil, sous « À la une » d'Explorer) et
  leur ordre dans Explorer ; la boucle de 15 s ; un clic = pause, un double-clic = like ; le net sur les affiches ; le bas de
  l'image caché dans le lecteur ; l'onglet Replays du profil ; les durées des sondages (1 h, 24 h par défaut, 3 j, 7 j), le sondage
  rangé en Analyse micro, les trois idées ; les traders pour toi après la sixième publication ; « Tu es à jour » à 72 h ; trois
  publications épinglées au plus ; le texte d'une réponse à une story.
- Tests : `cmreplays.mjs` (1440 900, 390 844 : la rangée du Fil et ses affiches, les sections, le lecteur — dialogue, focus,
  boucle, pause, ← →, la barre glissée, Espace, double-clic qui like dans Firestore, enregistrer, suivre, commenter par-dessus,
  ↓, molette, Début / Fin, Tab gardé, ? bloqué, Échap —, le profil, l'onglet Replays, Explorer, le mode clair, le mouvement réduit,
  le Swing), `cmvivant.mjs` (1440 900, 390 844, et `strict` : l'enveloppe ; les sondages — afficher, voter, changer, finir, le
  compositeur et ses refus, la publication —, les traders pour toi, « Tu es à jour », épingler et ses limites, le mur, répondre à
  une story) ; le style : `apple.mjs` / `vert.mjs` avec `seul=commu` (« commu replays », « commu sondage », « commu sondage
  compo »).

### Le Pass de la Communauté : la gamification (`outils/communaute/pass-donnees.js`, `pass-cosmetiques.js`, `pass.js`, `pass.css`)

Demande de l'utilisateur, 23 octobre 2026 (cinq captures du Prop Pass de Lucid à l'appui) : « pour la partie classement de
communauté tu peux faire beaucoup mieux, calque-toi sur Lucid en gardant notre design ; donne la possibilité de taguer des
utilisateurs, que ce soit dans les posts ou dans les commentaires ; et surtout, ce que je veux, c'est vraiment gamifier l'espace
communauté comme l'a fait Lucid avec Prop Pass… l'espace communauté ultime, à mi-chemin entre Instagram, Strava et Lucid en termes
de gamification ; n'enlève rien de ce qu'il y a actuellement, mais améliore, innove ». Déployé directement ; rien n'est retiré.
- **La saison** (`PS_SAISONS`, au fil du mythe ; `psSaison`) : S1 « Le Labyrinthe » du 1er octobre au 31 janvier 2027 (ce que les
  données disent d'octobre compte déjà), S2 « La Toison d'or » (février → avril 2027), S3 « L'Odyssée », S4 « L'Olympe » ; ensuite,
  une saison tous les trois mois. **La Gloire de la saison** fait **le niveau** (1 à 100 ; `psSeuil(n) = 120(n−1) + 4(n−1)n` : passer
  du niveau k au suivant coûte 120 + 8k de Gloire ; `psNiveau`) et **la ligue** (`PS_LIGUES` : Bronze dès le niveau 1, Argent 10,
  Or 25, Platine 45, Diamant 65, Minotaure 85 ; chacune sa couleur et son emblème `.ps-em`, un hexagone frappé).
- **La Gloire récompense les habitudes, jamais la prise de risque** : rien ne demande de trader, de gagner ni de prendre plus de
  positions, jamais un montant. Ses sources (`PS_SRC`, chacune son plafond par jour) :
  - **lues dans les données** (comptes réels ; `psDonnees`) : la visite du jour 20, le bilan de Discipline 40 (`dscTenu`), une
    journée parfaite 30 (`dscParfait`), l'équation posée 30, une séance notée et commentée 30 (une note sur 10 et des notes ou un
    vocal), une séance vérifiée 25 (`tvvJours`), un payout certifié 300 (`cmCertifies`), un challenge validé 250 ;
  - **comptées quand on les fait** (`psCompter(source, clé, n)` : une clé ne compte qu'une fois par jour) : publier 40 (120 par
    jour au plus), commenter 10 (80), liker 2 (50), noter la séance d'un autre 5 (25), voter à un sondage 5 (25), suivre un nouveau
    trader 10 (30 ; une fois par trader, `P.f`), taguer 5 (15), un like reçu 3 (150), un nouvel abonné 15 (60 ; une fois par
    abonné, `P.ab`), et les bonus des défis (`b`) ;
  - **les crochets** (fin de `pass-donnees.js`) : `cmApresPublier`, `sfCommenter`, `cmVoter` (la publication d'un autre),
    `sfSuivre`, `notifBulles` (les likes reçus et les nouveaux abonnés que voit la cloche), `notifRafraichir` (le plus haut nombre
    d'abonnés, la visite), `enterApp` (la visite, 2,5 s après), `saveUserData` (le calcul se refait quand les données changent).
- **La piste de la saison, à deux voies** (`psRecompense`, `PS_PISTE_A`, `PS_PISTE_B`) : chaque niveau a sa récompense **sur la voie
  du trader** (des drachmes, un coffre de bronze tous les quatre niveaux, d'argent tous les cinq, un objet de la saison aux niveaux
  10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90 et 100) **et sur la voie d'Ariane**, plus riche (des coffres d'or et du Minotaure, des
  objets), qui demande des bilans de Discipline dans la saison : `psFilRequis(n) = ⌈0,6 n⌉` — **le fil d'Ariane** (choix de
  l'utilisateur d'avant : la Discipline est le fil d'Ariane). Une case : verrouillée, Ariane (il manque des bilans), prête, réclamée
  (`psCase`) ; **les grandes récompenses** de la saison en tête (`psGrandesHTML`).
- **Les drachmes**, la monnaie du Pass (200 au départ, avec un coffre de bronze et cinq objets de départ, `PS_DEPART`) : elles
  viennent des récompenses et achètent des coffres et des objets de l'Agora ; **un objet déjà possédé rend 40 % de son prix**
  (`psRemb` ; un doublon de coffre, une vente).
- **Les défis** (`psDefis`, tirés du jour par une graine : les mêmes pour tous) : **trois du jour** (une habitude — l'équation, le
  bilan, une journée parfaite — et deux gestes de la Communauté ; 40 Gloire et 60 drachmes chacun, un coffre de bronze pour les trois,
  `PS_DEF_R`), **trois de la semaine** (150 Gloire, 200 drachmes ; un coffre d'argent pour les trois), **le défi du mois** (400
  Gloire, 600 drachmes et un coffre d'or ; son anneau, et les traders qui l'ont fini, lus dans `public.pass.dm`,
  `psDefiMoisParticipants`) et **les premiers pas** (`PS_PP`, treize, une fois : le pseudo, la photo, une première publication,
  suivre trois traders, commenter, liker cinq publications, taguer, le premier bilan, la première équation, certifier un payout,
  relier Tradovate, ouvrir un coffre, porter un cadre — des drachmes). Jamais un défi qui demande de trader.
- **Les succès** (`PS_SUC`, 14 échelles de cinq paliers I → V, sur toute l'histoire : Le fil d'Ariane, Main de fer, L'oracle, La
  tablette, Vérifié, La toison d'or, Thésée, La plume, L'agora, Le meneur, Le mentor, Le fidèle, Chasseur de trésors, Le
  collectionneur) : **des drachmes et des coffres** (`PS_SUC_R` : 100, 250, 600, 1 500, 4 000 drachmes ; un coffre d'argent au
  palier III, d'or au IV, du Minotaure au V) — **jamais de Gloire**, qui reste celle de la saison (un trader d'expérience ne prend
  pas la tête de la saison le premier jour ; corrigé pendant les essais : « Tout réclamer » le faisait passer du niveau 11 au 19).
- **Les coffres** (`PS_COFFRES`, leurs chances dites sur la page) : bronze 300 drachmes (commun 70 %, peu commun 25, rare 5), argent
  800, or 2 000, Minotaure 5 000 (rare 40, épique 40, légendaire 18, mythique 2) ; le tirage par `crypto.getRandomValues`. **Ouvrir
  un coffre** (`psOuvrirClic` → `#ps-ouv.ps-ouv`, dialogue modal, la page figée, le focus gardé, Échap ; le message de l'écran
  s'efface pendant l'ouverture) : le coffre s'ouvre, l'objet monte sur la lueur de sa rareté, « Nouveau dans ta collection » ou
  « Doublon : +N drachmes » ; un lecteur d'écran l'entend.
- **L'Agora** (`psAgora`) : la vitrine du jour, la même pour tous, qui change à minuit (heure de Paris) — un objet à la une à −20 %
  (rare ou plus), six autres ; jamais un objet de la saison (`excl`) ni un mythique ; acheter (`psAcheter`).
- **La collection** (`pass-cosmetiques.js`, `PS_OBJ`, six raretés `PS_RARE` : Commun, Peu commun, Rare, Épique, Légendaire,
  Mythique ; `excl` = seulement sur la piste, `depart` = donné au départ) :
  - **les cadres**, autour de la photo partout où elle paraît (le Fil, les commentaires, le profil, le Classement, Explorer, la
    liste des @ : `cmAv` et `sfAvatar` enveloppés, `psCadrer`) ;
  - **les bannières** : le fond de la carte de trader, de l'en-tête du profil (`.cm-ig-h.ps-ban`) et de la carte du podium ;
  - **les titres** (sous le pseudo : le profil, le Classement, la carte) et **les citations** (le profil, la carte) ;
  - **les habillages de certificat** (`PS_SKIN`, `vcTon` enveloppé) : la matière des certificats de payout et de challenge validé
    que le trader dessine — le labyrinthe, la lentille, la lueur ; **le montant reste vert, le record reste en or** ;
  - porter, retirer (`psEquiper`, `psRetirer`), vendre (`psVendre`, `jdConfirmer` ; 40 % du prix ; ni un objet de départ ni un objet
    porté) ; **le sceau du niveau** (`psSceauHTML` : une capsule grise, le point à la couleur de la ligue, le niveau) suit le pseudo
    dans le Fil et les commentaires (`cmNomLien` enveloppé), le profil et le classement complet.
- **La carte de trader** (`psCarteHTML`, `psCarteDe` ; en tête du Pass, dans la Collection — « telle que la voient les autres » — et
  sur un profil, onglet Trophées) : sa bannière, sa photo dans son cadre et le sceau, son pseudo, sa ligue et son niveau, son titre,
  la Gloire de la saison et la barre vers le niveau suivant, quatre chiffres (payouts certifiés, challenges validés, fils d'Ariane,
  séances vérifiées — jamais un montant), sa citation ; « Partager ma carte » et la télécharger : une image 1 080 × 1 350 dessinée en
  canvas (`psCvEmbleme`, `psCvMotif`).
- **La page** (`pass.js`, la rubrique `pass` — `soc.onglet`, `psRendre(h)` — ; préfixe `ps`, état `PSU`) :
  - **la sixième rubrique** de la Communauté (Le Fil · Explorer · **Le Pass** · Classement · Comparer · Mon profil), sa pastille
    rouge des badges dit les récompenses à réclamer (`psTabBadge`) ; dans la barre de la Communauté en plein écran, **la capsule du
    Pass** (`#cmx-b-pass`, `psChipMaj` : le niveau dans son anneau, les drachmes, le point rouge ; cachée à 900 px et moins, où la
    rubrique est dans la barre d'onglets du bas) ;
  - **le pupitre** (`psHeroHTML` ; le mot géant de la saison, « Labyrinthe ») : ta carte de trader, **ton niveau dans son emblème**,
    la ligue et la suivante, la Gloire de la saison vers le niveau suivant, quatre chiffres (aujourd'hui, cette semaine — ta place
    de la semaine, un clic : le classement de la semaine —, fils d'Ariane, drachmes) et **« Tout réclamer »** (la seule action
    principale, `psToutClic`, `psToutReclamer` : la piste, les défis, les succès, d'un geste, et ce qui est arrivé) ;
  - **sept onglets** (sélecteur segmenté, ← → Début Fin, le focus reste) : **Saison** (la piste qui défile — ‹ ›, flèches, Début /
    Fin —, puis d'où vient la Gloire), **Défis**, **Coffres** (les ouvrir, les acheter), **Agora**, **Collection** (par type, ta carte),
    **Succès**, **Activité** (la Gloire jour par jour depuis le début de la saison, tes mouvements : `tx`, 60 au plus) ;
  - un message (`psToast`) dit ce qui arrive ; les chiffres comptent à l'arrivée ; rien ne bouge en mouvement réduit ; **pas de
    confettis** ni de son ; rien de natif, aucun `title`.
- **Monter de niveau** (`psVerifierNiveau`, seulement après l'arrivée : le premier calcul ne notifie rien) : une notification dans la
  cloche et sa bulle (`t:'pass'` : « Niveau 11 · Tu passes au niveau 11 de la saison Le Labyrinthe (ligue Argent). Tes récompenses
  t'attendent dans le Pass. ») ; un clic ouvre le Pass (`notifAller('pass')`).
- **Le Classement de la Gloire** : le classement par défaut, son podium sur les bannières, ses ligues, ses records — voir « Le
  Classement ».
- **Les données** : `users/{uid}.pass` = `{v, j:{jour:{source:n}}, jk:{iso, k}, tot:{source:n}, dr, inv:{objet:1}, eq:{c, b, t, q, k},
  co:{coffre:n}, rec:{saison:{a:[niveaux], b:[niveaux]}}, def:{j, s, m, pp}, suc:{succès:palier}, f, ab, tx, vu:{s, n, g}, hist}`,
  écrit seul (`jdSauverChamps`, 1,2 s après le dernier geste ; les jours d'avant la saison s'élaguent, `psElaguer`) ;
  **`public/{uid}.pass`** (`psPublic` ; `updateDoc` du seul champ, 15 s après le dernier changement, pas pour un profil privé ;
  `socPublier` le joint aussi au profil publié) = `{s (la saison), n (le niveau), g (la Gloire), l (la ligue), w:{k (lundi), g},
  m:{k (mois), g}, d:{k (jour), g}, f (fils d'Ariane), eq (ce qui est porté), dm:{k, v, q} (le défi du mois)}`, lu par `psDe(uid)` /
  `psLirePublic` (une autre saison : niveau 0 ; ce qui est porté reste). **Aucune règle Firestore à publier pour le Pass** (celle de
  `public/{uid}` ne limite pas ses champs).
- **Le mode clair** : la carte de trader, les bannières (le profil, le podium), l'emblème d'une ligue, l'aperçu d'un habillage de
  certificat et l'ouverture d'un coffre gardent leurs couleurs (`clair.css`).
- **À valider avec l'utilisateur** (valeurs de départ) : la saison de quatre mois puis trois ; la courbe des niveaux (120 + 8k) et les
  seuils des ligues ; les points et plafonds de chaque source ; la voie d'Ariane à 60 % de bilans ; les prix des coffres et leurs
  chances, les prix des raretés, le remboursement à 40 %, la remise de l'Agora (−20 %) ; les récompenses des défis et des succès ;
  les noms au fil du mythe (saisons, objets, succès) ; le Classement ouvert sur la Gloire.
- Tests : `pass.mjs` (1440 900, 390 844 ; `passdemo.mjs` : un mois d'octobre de trader et le Pass des autres traders — la saison et le
  niveau recalculés à part, la piste et ses deux voies au clavier, réclamer et « Tout réclamer » — les succès sans Gloire —, les
  coffres — ouvrir, Tab gardé, Échap, acheter —, l'Agora, porter un cadre — dans le Fil et dans le Pass publié —, vendre, les défis,
  l'activité, la notification du niveau, la carte en image, le Classement de la Gloire — le podium, les ligues, les records, Ta place,
  le clavier —, le profil d'un autre — sa bannière, son titre, sa citation, sa carte —, le mouvement réduit ; rien de natif, aucun
  `title`, rien ne déborde ; `JD_CLAIR=1` : en clair).

### Taguer un trader : @Pseudo (`outils/communaute/mentions.js`, `mentions.css`, préfixe `cmn`, état `CMN`)

- **En écrivant** — le compositeur du Fil (`#sf-ta`), un commentaire (`.cm-ajout input`), le mot d'un repartage (`#cm-rp-t`),
  `CMN_CHAMPS` — **« @ » ouvre la liste des traders** (`#cmn-pop`, `role=listbox`, le verre épais d'Apple, posée sous le curseur : un
  miroir du champ dit où il est, `cmnPlacer`) : ceux que tu suis d'abord, puis ceux dont le pseudo commence par ce que tu tapes ;
  leur photo dans son cadre, leur niveau ; ↑ ↓, Entrée ou Tab pour choisir, Échap pour fermer ; au doigt, un toucher (le champ garde
  la main, 48 px par ligne).
- **Dans un texte** (une publication, un commentaire), « @Pseudo » devient un lien vers son profil (`.cm-men`, `role=link`, Entrée).
- **Le trader tagué est prévenu** : la publication et le commentaire portent `men` (leurs identifiants, dix au plus, `cmnUids` ; pas
  soi-même) ; un mot part dans **`mentions/{id}`** (`cmnNotifier` : `{de, a, pid, cid, t ('post' | 'com'), ps, ex (140 caractères),
  cree}`) ; la cloche le relève (`cmnRelever`, à chaque `notifRafraichir`) : « X t'a mentionné » (dans une publication ou un
  commentaire), sa bulle, et l'Activité de la Communauté ; un clic ouvre la publication en grand, le commentaire allumé
  (`cmnVoirCom`, `.cmn-vise`). **Sans la règle « mentions »** (refus `permission-denied` : `CMN.ko = 'regle'`), une publication qui te
  tague se voit quand même (la cloche lit `men` dans les publications qu'elle relève) ; un commentaire, seulement avec la règle.
  Taguer rapporte un peu de Gloire (`tag`).
- Test : `mentions.mjs` (1440 900, 390 844 : la liste — combobox, au clavier, à la souris, Tab, Échap, un pseudo inconnu —, le lien
  vers le profil, `men` et `mentions/` d'une publication et d'un commentaire, la cloche et sa bulle, relire sans doubler, l'Activité,
  un clic qui ouvre la publication, sans la règle ; au téléphone, la liste sur toute la largeur).

### Règle Firestore des mentions (à publier dans la console, 23 octobre 2026)

Sans elle, taguer marche toujours dans une publication (la cloche lit `men`) ; un commentaire qui tague ne prévient personne. Elle
est dans `outils/tests/regles/firestore.rules` (le fichier complet de la console, à copier tel quel) et passée dans l'émulateur de
Google par `complet.mjs` (96 scénarios à l'époque, 131 depuis la règle de la suspension d'un membre).

```
match /mentions/{id} {
  allow create: if connecte() && request.resource.data.de == request.auth.uid
    && request.resource.data.a is string && request.resource.data.a != request.auth.uid
    && request.resource.data.keys().hasOnly(['de','a','pid','cid','t','ps','ex','cree'])
    && request.resource.data.get('ex', '') is string && request.resource.data.get('ex', '').size() <= 200;
  allow read, delete: if connecte() && (resource.data.a == request.auth.uid || resource.data.de == request.auth.uid);
  allow update: if false;
}
```

### Règle Firestore de la suspension d'un membre (à publier dans la console, 25 octobre 2026)

Sans elle, « Suspendre » et « Supprimer » le disent dans leur feuille (« Firestore refuse : la règle « suspensions » n'est pas encore
publiée ») et rien ne change. **Publier le fichier complet** `outils/tests/regles/firestore.rules` (à copier tel quel) : en plus de la
fonction et du `match` ci-dessous, il ajoute `!suspendu()` à `users/{uid}` (le membre lui-même), à l'écriture de `public` et de
`prive`, à la création des publications, des commentaires, des images, des mentions, du direct, des conversations et des messages ; et
il laisse les admins effacer `prive`, `direct`, `presence`, `monde` et `defis` d'un membre. Passé dans l'émulateur de Google par
`complet.mjs` (131 scénarios : les 50 des conversations, 18 sur les mentions et le Pass publié, 35 sur la suspension, 28 sur les
règles d'avant).

```
function suspendu() {
  return exists(/databases/$(database)/documents/suspensions/$(request.auth.uid))
    && (get(/databases/$(database)/documents/suspensions/$(request.auth.uid)).data.get('fin', 0) == 0
      || get(/databases/$(database)/documents/suspensions/$(request.auth.uid)).data.get('fin', 0) > request.time.toMillis());
}
match /suspensions/{uid} {
  allow read: if connecte() && (request.auth.uid == uid || admin());
  allow create, update: if admin()
    && request.resource.data.keys().hasOnly(['etat','le','par','raison','fin','email','pseudo','prive'])
    && request.resource.data.etat in ['suspendu','supprime']
    && request.resource.data.get('raison', '') is string && request.resource.data.get('raison', '').size() <= 300;
  allow delete: if admin();
}
// et dans match /users/{uid} :
//   allow read, write: if connecte() && ((request.auth.uid == uid && !suspendu()) || admin());
```

## Le comparateur de prop firms (menu Trading → Comparateur)

- **Refait pour ne plus ressembler à mapropfirm.fr** (choix de l'utilisateur ; styles `outils/comparateur/cpx.css`, injecté après `cpf-pf.css`). Vue `comparateur` (`cpfListeHTML`) : bandeau « Trouve le compte qui te ressemble » et, en éval, **À la une** (la plus populaire, puis le moins cher et la plus forte remise chez les dix prop firms les plus populaires — voir « Le classement par popularité » ; en financé trois repères chiffrés) ; **intentions** (`CPF_PRESETS` + `CPX_INTENTS` : Petit budget, Les mieux notés, Sans constance, Pour débuter) ; **barre collante** `.cpx-bar` (Évaluation / Financé, rail des tailles `cpxTaille`, recherche (« Une firme… », de 118 px à toute la place qui reste : la barre tient sur une ligne à 1 440 px), tri en liste maison `CPX_TRIS` — **Popularité** par défaut, puis Prix, Note, Taille, Prop firm, Activation, « Objectif / drawdown » —, **Affiner**, cartes / liste `cpf.vueL`) — pas collante sur mobile ; ligne du nombre de comptes et des **filtres actifs** en pastilles retirables (`cpxActifsHTML`). Les offres en **cartes** (`cpxCarte`, 24 puis « Afficher plus », `cpf.nb`) : logo, formule, note, taille, prix et remise, objectif / drawdown / activation, et **la lecture Minotor** (`cpxLectureHTML` : objectif = N× le drawdown avec jauge verte / or / rouge, coût pour 1 000 $ de drawdown), code, « + Comparer » (`cpxSel`, A-D, barre de sélection puis **la fenêtre de comparaison** `cpfModalHTML`, « Face à face », refaite une deuxième fois à la demande de l'utilisateur : largeur selon le nombre de comptes, **notre choix** en tête (`.cpx-cw-ver` : médaille, compte meilleur sur le plus de critères — à égalité le moins cher, « Au coude à coude » —, ce qu'il gagne en mots), une **carte par compte** au dessin des offres (médaille du rang, lettre A-D, « Notre choix », logo, taille, prix et remise, « Meilleur sur N / M » en crans d'or, Voir la fiche, retirer `cpxRetirerCmp`), un rappel des comptes collé en haut une fois les cartes passées (`.cpx-cw-pin`, `cpxCwPin`), puis les critères par thème dans des **plaques de verre** à icône (Le prix, Les règles, La lecture Minotor, Le compte) : libellé au-dessus, un chiffre a sa **barre** (le meilleur en or avec ✓, « le plus bas / haut l'emporte »), une ligne identique pour tous tient en une valeur « pareil pour les N » ; « Seulement les différences » ; plein écran opaque et défilement horizontal à libellés fixes sur mobile ; `data-carre`) ; **le classement** : chaque carte porte son numéro dans le tri choisi (`cpxRangHTML`) — une **médaille ronde** frappée d'or / d'argent / de bronze sur le podium (anneau gravé, reflet), de verre sombre ensuite, posée sur le bord de la carte — aussi en première colonne de la liste ; en financé : profit split, drawdown, cohérence, news, fréquence, cap. Vue **liste** (`cpxLigne`, refaite) : une **bande de verre par offre**, comme une carte couchée (médaille, logo, formule et firme, tuile de taille, prix et remise, objectif, drawdown, activation, objectif / DD avec jauge, note, Comparer), lueur or / argent / bronze du podium, sur mobile médaille, nom · taille, prix et +. Un clic ouvre **la fiche** en panneau latéral (`cpfFicheHTML`, bas d'écran sur mobile) ; **Affiner** (`cpfAffinerHTML`) : tous les filtres de `cpfDefs` en pastilles avec leur nombre, budget max. Plus de tableau à colonnes ni de menus de filtres. **Guides** (`cpfGuidesHTML`) : bibliothèque, cartes à la couleur de la firme (`jdFirmeCouleur`, logo en filigrane), son meilleur point, Dès / Formules / note, filtres (`CPF_GFILTRES` : promo, EOD, sans activation, directs) et tri (**Popularité** par défaut, A → Z, prix, note `cpfNoteFirme`). **Page d'un guide** (`cpfGuideHTML`), refaite une deuxième fois, **plus visuelle et animée** (choix de l'utilisateur ; styles `outils/comparateur/cpx-guide.css`, injecté après `cpx.css`) : bandeau vivant à la couleur de la firme (aurore qui dérive et suit la souris `--mx/--my`, grille en perspective, logo cerclé d'un anneau qui tourne `.cpx-gh-logo`, note Minotor en anneau qui se remplit, **ticket du code promo** à encoches avec reflet `.cpx-tk`), **l'essentiel** en six tuiles à icône (`CPX_GI`, `cpxGI`), navigation à icônes collante qui suit la lecture, sections numérotées « 01 »… (`cpfSec`, titres en noms : En bref, Les formules, Les règles, Styles de trading, Plateformes, Frais et contrats, Le compte financé, Notre avis, Bon à savoir, Questions) : En bref = texte, tailles et **carte d'identité** (`.cpx-id`) ; Les formules = **une carte par formule** qui la choisit (`.cpx-fm`, dès / à, plage de prix, DD, constance, activation, note) puis **une tuile par taille** (`.cpx-tl` : prix, barres objectif / drawdown, ×, contrats, DLL) et le tableau complet replié (`.cpx-det`) ; Les règles = **le drawdown dessiné** (`cpxDDGraphe` : solde sur 4 séances et seuil de liquidation EOD en marches / trailing / statique, tracé animé), objectif / DD par formule, constance en anneaux, news / **horloge de clôture** (`.cpx-hor`) / comptes ; Styles = barre autorisés / sous condition / interdits et tuiles à pastille ; Plateformes en tuiles à logo ; contrats par taille en barres ; Le compte financé = **frise** à 4 étapes qui s'allument (`.cpx-fr`) et tuiles à icône ; Notre avis = points forts / faibles, pour qui, notes en anneaux ; Bon à savoir = promo, inactivité, support, pays ; FAQ en accordéon. **Animations** : chaque bloc `.cpx-rv` paraît au défilement (`cpxGuideAnim` : IntersectionObserver → `cpxVoir` → `.vu`), enfants en cascade (`.cpx-st`, `--i`), barres `.cpx-bw` et anneaux `.cpx-ar` qui se dessinent, chiffres qui montent (`cpxCpt` / `cpxCompter`) ; `cpfGuideMaj` (changement de formule) redessine sans fondu (`.deja`) ; sans `.cpx-anim` (mouvement réduit, aperçu de l'admin) tout est en place. Seuls les intitulés de la FAQ restent des questions.
- **Le classement par popularité** (demande de l'utilisateur, 24 octobre 2026 : « refais le classement des prop firms, je ne sais
  pas pourquoi tu mets en avant Static », « il n'y a même pas FTMO », « laisse DayTraders mais n'abuse pas à le mettre en premier »
  — le tri par prix d'avant mettait en tête la formule Static de DayTraders.com, un 25K à 40 $) : **le comparateur s'ouvre rangé par
  popularité**, dans les deux modes et les deux onglets (`cpf.tri` = `{k:'pop', s:-1}`, décroissant : les plus populaires d'abord ;
  « Popularité » en tête de `CPX_TRIS`, les autres tris à un clic ; les intentions Sans constance et Pour débuter rangent aussi par
  popularité, Petit budget par prix, Les mieux notés par note).
  - **La popularité d'une firme** (`cpfPop(f)`, de 0 à 1) : **sa fréquentation sur PropFirmMatch** (`f.pop`, le nombre relevé dans
    leurs listes le 24 octobre 2026 ; une fiche de Firestore sans `pop` prend celle des données de départ, `cpfPopDe`) et **ses avis
    vérifiés** (Trustpilot : `trust.avis`, pondéré par `trust.note` ÷ 5 ; une note cachée par Trustpilot compte pour 4 sur 5), à
    parts égales, chacun sur une échelle logarithmique (log₁₀(1 + pop) ÷ log₁₀(120 001) ; log₁₀(1 + avis) ÷ 5) ; un seul des deux :
    lui seul (la fréquentation sans avis, pour 60 %).
  - **Le classement** (`cpfTrierPop`) : une offre de chaque firme à son tour (les plus populaires d'abord), puis une deuxième, et
    ainsi de suite — les premières cartes sont autant de firmes différentes, jamais vingt tailles d'une même firme ; chez une firme,
    ses formules dans leur ordre, chacune à la taille la plus proche du 50K d'abord. La médaille du rang (`cpxRangHTML`) dit « 1er au
    classement par popularité ».
  - **À la une** (`cpxHeroHTML`) : « La plus populaire » (le n° 1 du classement), « Le moins cher » et « La plus forte remise »
    **chez les dix prop firms les plus populaires de la liste** (`cpfPopTop`, leur bulle le dit) — jamais une firme que personne ne
    connaît parce qu'elle vend un petit compte à 40 $ ; en Swing, de même (`swf2HeroHTML`).
  - **Le bandeau du comparateur Swing** (`cpxSwingHTML`) range ses firmes et « Les N autres » par popularité ; **les guides** aussi
    (`cpf.gt` = `pop` par défaut, « Popularité » en tête de leurs tris).
  - La barre tient sur une ligne avec « Popularité » (la recherche part de 118 px, son texte d'attente est « Une firme… »).
  - **Les listes de choix de la firme d'un compte** (le nouveau compte, l'onboarding, le centre d'ajout : `cpfFirmesCompte`) se rangent
    aussi par popularité — l'étape « Chez qui tu trades ? » de l'onboarding en montre 18 puis « Voir les N autres prop firms »
    (`OB_FIRMES_N`, `firmes-tout`), les grilles de logos du centre d'ajout 15 puis « +N » (`cpaLogosHTML`, `CPA_FIRMES_N`,
    `cpaFirmesTout`) ; une firme choisie reste toujours en vue ; « Ordre d'affichage » (`ordre`) ne range plus que les autres listes (`cpfFirmes` : les cartes de Cycles, les
    rayons de Learning). **Admin** → une firme → Pays et réputation : « Popularité (PropFirmMatch) » (`pop`). Dans Firestore, le
    correctif `pop-2026-10-24` de `CPF_CORRECTIFS` pose `pop` là où il manque (une fois, par le premier admin).
  - Tests : `comparateur.mjs` (le tri, les premières cartes d'autant de firmes dans l'ordre de leur popularité, DayTraders.com hors des
    dix premières, À la une, la barre sur une ligne), `swfirmes.mjs` (la popularité et le classement recalculés à part, « Adapté au
    swing » à un clic), `cpfswing.mjs`.
- **Les prop firms de PropFirmMatch** (demande de l'utilisateur, 24 octobre 2026 : « rajoute les mêmes firmes que propfirmmatch ») :
  toutes celles des trois listes de PropFirmMatch (futures, forex et CFD, crypto) qui manquaient, **relevées sur leurs sources
  officielles** (site, centre d'aide, conditions ; PropFirmMatch ou Trustpilot seulement pour recouper ou quand le site est
  inaccessible, dit dans la note de la fiche — les prix de Moneta Funded en viennent, sauf deux confirmés à sa caisse) : **48
  firmes, 236 formules, 1 197 tailles** — futures : Top One Futures, Goat Funded Futures, Blue Guardian Futures, AquaFunded
  Futures, Blueberry Futures, Earn2Trade, Traders Launch, E8 Futures, The Trading Pit Futures, Funded Futures Family,
  FuturesElite, Hola Prime Futures, Finotive Futures, Ylos Trading, FTMO Futures ; forex et CFD : Goat Funded Trader, BrightFunded,
  Top One Trader, Blueberry Funded, AquaFunded, For Traders, Instant Funding, Audacity Capital, Lark Funding, FundedElite,
  Finotive Funding, Funded Trading Plus, Hola Prime, ThinkCapital, Fintokei, RZR Funded, Nordic Funder, The Trading Pit, BEM
  Funding, Moneta Funded, Ment Funding, Atmos Funded, Orion Funded, WSFunded, Tradeify FX, Leveraged, City Traders
  Imperium ;
  crypto : E8 Perpetuals, For Traders Crypto, WenCrypto, My Funded Perps, Kraken Prop, Propr. Chacune : son logo 72 × 72 (tiré de son
  icône officielle), sa popularité PropFirmMatch (`pop`), ses avis Trustpilot, sa nuit (`swing`), ses règles du financé au format
  que lit le moteur des payouts (tous passés par `fundedCycle` / `challengeCycle` sans anomalie), son guide pour le scalping.
  - **Laissées de côté** : Trade The Pool (des actions seulement, pas un marché de Minotor), Axi Select (pas d'évaluation à acheter :
    Axi copie tes trades sur ton propre compte réel), Darwinex Zero (un abonnement sans drawdown ni objectif : rien à classer par
    prix ni par règles) ; la formule Prime de WSFunded (absente de sa caisse), Equities One-Step Daily de Nordic Funder (des actions).
  - **Les données** : un compte « direct » d'une firme de forex garde sa constance = sa cohérence ; les plateformes nouvelles
    (ATAS, BlackArrow, DeepCharts, E8 Terminal, Kraken Pro, MyFundedPerps, Propr, PropX, Quantower, ThinkTrader, TickBlaze,
    Volumetrica ; PropX n'a pas de logo publié : ses initiales, le repli d'origine) ; **les abonnements au mois**
    (`CPF_PF_MENSUEL` : une firme entière, ou la liste de ses formules mensuelles — FTMO Futures, Blueberry Futures, Earn2Trade,
    Elite Daily de Top One Futures, One-Step Prime de Hola Prime Futures, sept formules de Funded Futures Family).
  - **Firestore** : le correctif **`pfm-2026-10-24`** (`plateformes:true`, `ajoute` : `CPF_PFM_NOUVELLES`) les pose une fois, par
    le premier admin, avec leurs plateformes dans `_meta` (sans écraser un nom choisi dans l'admin) ; rien d'autre n'est réécrit.
  - **Les noms** : `CPF_PF_ALIAS` (« e2t », « mfp », « nordic », « fff », « ylos »… ; un tableau = plusieurs candidates, la marque
    de futures d'abord : « goat », « hola », « topone », « blueberry », « finotive », « tradingpit », « aqua ») et `CPA_ALIAS` (les
    libellés de banque : AQUAFUTURES, FFF, YLOS, FTP, WSF, TRADINGPIT, E2T, MFP, CTI… ; un site se lit aussi sans son extension). **Les noms trop courants**
    (`CPA_VAGUES` de `cpaFirmeTexte` : « For Traders », « Instant Funding », « Propr » ne comptent qu'écrits d'un seul tenant —
    « FORTRADERS », « instantfunding.io » —, « Leveraged » que suivi d'une forme de société — « Leveraged Ltd », « leveraged.com » —,
    et leur début coupé par une banque jamais ; leur site entier compte toujours) : une facture qui parle de « proprietary trading »
    ou d'« instant funding » ne devient pas une dépense chez elles ; un nom lu dans le nom plus long d'une autre firme ne compte pas
    pour lui (« Blue Guardian » dans « Blue Guardian Futures », « FTMO » dans « FTMO Futures »).
  - **Les listes de choix** : l'onboarding met les firmes de futures d'abord en Scalping (`obFirmes`) ; le centre d'ajout, les firmes
    des comptes et des lignes du membre d'abord (`cpaFirmesOrdre`), puis la popularité.
  - **Cycles** : le catalogue d'un membre (`cpfPfCompleter`) ne reçoit que ce que Cycles peut lui montrer — le scalping des marchés où
    il a des comptes (`cpfMarchesMembre`) et, s'il a le swing, ce qui garde la nuit (tous marchés) — : son document reste léger
    (~175 Ko de catalogue pour un membre des futures, ~350 Ko avec le swing).
  - **Le comparateur** : le rail des tailles garde six tailles au plus en futures (sept ailleurs : les choisies, puis les plus
    courantes, `cpxRailTailles`) : la barre collante tient sur une ligne à 1 440 px.
  - **Le monde** a toujours ses 15 îles (`MD_ILES`) ; un compte chez une nouvelle firme s'élève à Cnossos.
  - Test : `pfm.mjs` (1440 900, 390 844 : les données, le moteur des payouts, les noms, le comparateur, le correctif, le monde, le
    barème, les listes de choix).
- Cartes en **verre liquide** comme le reste de la maison (variables `--lg-*` de
  `outils/design/v6.css`) ; projecteur d'or au survol des cartes de guides (`SPOT` de `v3.js`).
- Admin → onglet **« Prop firms du comparateur »** : liste, fiche éditable
  (infos, promo & liens, règles & styles, textes du guide, grilles des
  formules d'évaluation et financées, historique), import/export JSON.
- Données : `firmes/{id}` (une fiche par firme : `evals[]` et `finances[]`,
  chacune avec `tailles[]`), `firmes/_meta` (plateformes), `firmesHisto/{auto}`
  (copie à chaque enregistrement). Tant que Firestore est vide ou refuse la
  lecture, le comparateur affiche les données de départ intégrées (`CPF_DEPART`).
  Le premier enregistrement admin publie d'abord toutes les données de départ.
- Prix : `prix` = prix public, `promo` = prix avec un **code officiel** de la
  firme (`code`, `remise`, `fin` jj/mm ; une promo échue disparaît seule). Jamais
  le code d'affiliation « ANT » de mapropfirm ni leurs liens d'affiliation : quand
  leur remise passe par ANT, on garde le **prix remisé** sans le code
  (`codeCache:true`, affiché « Code à venir ») — choix de l'utilisateur, pour avoir
  exactement les prix de mapropfirm. Un nouveau relevé (`releveV` de `firmes.json`
  plus grand que `firmes/_meta.releveV`) se propose dans Admin → Comparateur
  (« Mettre à jour les prix ») et garde les promos à code saisi dans l'admin.
  **Dernier relevé : 10 octobre 2026** (`releveV` 7) — Funded Next : formule Legacy retirée, **Direct** ajoutée
  (50K, code officiel `FNDIRECT`), buffer sur le financé Rapid Daily, plus de jours minimum sur Flex, inactivité
  30 jours en évaluation comme en financé ; avis Trustpilot à jour (Phidias : Trustpilot ne montre plus la note,
  `trust.note` nul, lien et nombre d'avis gardés — `releve_guides.py` le lit). Sources : `propfirms-data.csv` et
  `funded-data.csv` à la racine de mapropfirm.fr, `SANS_PROMO` de `/js/index.min.js`, codes de `/js/promos.js`,
  pages `/guides/<id>`.
  Notes /10 : reprises de mapropfirm comme point de départ (note par formule,
  `note` d'une taille seulement si elle diffère), à ajuster dans l'admin.
  **Les correctifs des règles** (`CPF_CORRECTIFS`, `cpfCorrectifs` de `cpf-admin.js`, appelé à la fin de `cpfCharger`) : une
  règle corrigée dans `firmes.json` qui doit aussi arriver dans Firestore (le relevé ne touche qu'aux prix et aux promos) se pose
  **une fois, par le premier admin qui ouvre l'app** (un petit guetteur charge le comparateur 6 s après la connexion d'un admin,
  sans attendre qu'il passe par le comparateur, Cycles ou l'admin) — la fiche d'avant copiée dans `firmesHisto` (`note`), le seul
  champ visé modifié là où il manque, puis `_meta.correctifs` (écrit en `merge`, seulement si une fiche a vraiment été corrigée)
  le retient ; un membre n'écrit jamais rien. Premier
  correctif, `apex-min-500` (14 octobre 2026, demande de l'utilisateur : « ajoute le ») : **le minimum de 500 $ par demande de
  payout d'Apex**, quelle que soit la taille, ajouté au texte du plafond de ses huit tailles financées (« … - max 6 payouts - min
  $500 ») — sans lui, entre 2 100 et 2 600 $ de gain sur un 50K, le site annonçait un retirable qu'Apex refuse. Test : `buffers.mjs`.
- **Deux comparateurs, un par mode** (demande de l'utilisateur, 19 octobre 2026 : « dissocier les propfirm swing et scalping…
  et avoir aussi des propfirm forex, ce que les swingeurs ont l'habitude de trader », puis « que le comparateur swing apparaisse
  que sur le mode swing et vice versa pour le scalping » ; avant, le 18 octobre 2026 : « sur le mode swing, que le comparateur
  s'adapte aux prop firms qui permettent le swing, regarde propfirmmatch.com » ; puis, le 19 octobre 2026 : « est-ce que les
  scalpeurs tradent sur forex CFD ? », « on devrait rajouter les prop firms crypto aussi » — oui : le forex, les CFD et la
  crypto sont aux deux comparateurs). **Le comparateur suit la bascule Scalping ·
  Swing de la barre du haut** (`jdMode` → `cpfModeTableau`) : plus d'interrupteur « Mode swing » ; `cpfSwingInit` pose
  `cpf.swing` d'après le mode et remet à zéro le marché, la nuit et le pliage des autres firmes quand le mode change
  (`cpf.swingDe`) ; changer de mode sur le comparateur le redessine sur place (`jdModePageSur`).
  - **Les marchés** (`f.marche` : vide ou `'futures'`, `'forex'` — le forex et les CFD —, `'crypto'` ; `cpfMarcheDe(f)`,
    `cpfFutures`, `cpfForex`, `cpfCrypto`, `cpfMarcheNom`, `CPF_MARCHES`, `cpfMarchesDe(offres)`) : **le marché** en sélecteur
    segmenté d'Apple (`cpxMarcheSegHTML` : Tout, puis les marchés qui ont des offres dans le comparateur du mode — rien quand il
    n'y en a qu'un ; `cpf.marche`, `cpfMarche`, ← → Début Fin `cpxSwMkTouche`), sous le titre en Scalping (`.cpx-mk-sc`), dans
    « Le comparateur Swing » en Swing ; **le Scalping s'ouvre sur Futures, le Swing sur Tout** (`cpfSwingInit`, aussi le filtre
    des guides `cpf.gf`) ; la phrase du bandeau dit le marché (`cpxMarcheDit` : « chez 5 prop firms de crypto », ou « (futures,
    forex et CFD, crypto) » sur Tout) ; sur « Tout », chaque offre dit son marché (`cpxMarcheMot`, `.cpx-mk`, `.fx`, `.cx`).
  - **Le comparateur Scalping** : les futures, le forex et les CFD, la crypto (`cpfPourScalping` : tout sauf un programme pensé pour
    le swing seul — `cpfSwingSeul` : The5ers Futures, la firme, `f.swingSeul` ; Diamond Hands d'Elite Trader Funding, le compte Swing
    de FTMO, Alpha Swing et les formules « · Swing » de FundingPips, la formule, `p.swingSeul` ; Direct to Funded reste dans les
    deux) ; le rail des tailles d'avant (`CPF_TAILLES`) ; la fiche dit **« La clôture »** (`cpxClotureFicheHTML` : l'heure où tout
    se ferme, à Paris et à New York ; « Pas d'heure imposée par la firme » pour une formule qui garde la nuit) et, pour le forex et
    la crypto, « Scalping » (ce que la firme en dit, `f.scalping`), « Levier », « Ce qu'on y trade » ; la comparaison, « À plat
    à » ; **le guide d'une firme se lit pour le scalping** (`cpfGuideTxt` : `f.guide.scalping = {intro, pour, contre, pourQui}`
    passe devant ses textes, champ par champ — une firme pensée pour le swing ne se lit pas pareil pour un scalpeur).
  - **Le comparateur Swing** : seulement les formules qui gardent la nuit (`cpfPourSwing` : `swing.nuit`), futures, forex et
    crypto ; en tête, « Le comparateur Swing » (`cpxSwingHTML`, `.cpx-sw`) : **le marché** (Tout · Futures · Forex et CFD ·
    Crypto) et **ce que tu gardes** (La nuit · Nuit et week-end, `cpf.swingWe`, `cpxSwSegTouche`) ; les firmes qui gardent la nuit
    rangées par marché, « Futures », « Forex et CFD » et « Crypto », et leur nombre (`.cpx-sw-g`, leurs formules dessous, un clic =
    le guide) ; « Les N autres prop firms ferment tout chaque soir » (ou
    « ferment le week-end, ou chaque soir ») replié (`aria-expanded`, `cpf.swingAutres`) : une ligne par firme, son heure de Paris
    du jour (« à plat », « le vendredi » pour The5ers Futures), son exception en live (`cpfSwingExc`), sa règle en bulle, et la note
    « Elles sont dans le comparateur du mode Scalping » ; sur « Tout », chaque offre dit son marché (`cpxMarcheMot`, `.cpx-mk`) ;
    le rail des tailles (`CPF_TAILLES_RAIL`) garde sept tailles au plus (`cpxRailTailles` : les choisies, puis les plus courantes)
    pour que la barre collante tienne sur une ligne ; la fiche dit **« La nuit et le week-end »** (`cpxSwFicheHTML` : permis ou non,
    la taille la nuit, le vendredi, la note, « La règle officielle ↗ ») ; la comparaison ne redit pas la nuit quand la plaque
    « Pour le swing » de `sw-firmes.js` la dit déjà (« La nuit et le week-end », une seule ligne). `sw-firmes.js` lit en plus
    chaque offre pour le swing (voir « Le comparateur et Cycles » de « Toutes les sections en mode Swing ») : son bandeau, ses
    cinq pastilles (la nuit d'abord), le tri « Adapté au swing » choisi en entrant, l'intention « Pour le swing » à un clic.
  - **Partout, la même règle** (`cpfDuMode(f, p, m)`, `cpfFirmeDuMode`, `cpfFirmesMode`) : les offres (`cpfOffres`), les guides,
    Cycles (`cyGammeDuMode` : une gamme reliée suit sa formule, une gamme libre sa firme ; une firme inconnue du comparateur reste
    partout), Réinvestir (`rvOptions`), le catalogue de Cycles (`cpfPfCompleter` : le swing seul n'y entre que pour un membre qui
    a le swing, `jdASwing` ; le forex et la crypto, pour qui a le swing ou un compte chez une firme de ce marché). **Les marchés d'un
    membre** (`cpfMarchesMembre(d)` : les futures toujours, le forex et la crypto dès qu'il a un compte chez une firme de ce marché,
    gardé tant que ses comptes ne changent pas) : Cycles et Réinvestir du mode Scalping ne proposent que ceux-là (`cyMarcheVu`, lu
    par `cyGammeDuMode` et `rvOptions`) — un trader de futures n'y voit pas quatorze prop firms de forex et de crypto ; le comparateur, lui, les montre
    toutes, à un clic. **Noter un compte qu'on a déjà** — l'assistant « + Ajouter compte », l'onboarding (`obFirmes`,
    `obFormules`), le centre d'ajout (`cpaFirmesMode`) — : en Scalping, toutes sauf les programmes du swing seul (le forex et la
    crypto compris) ; en Swing, toutes (`cpfPourCompte`, `cpfFirmesCompte`) ; lire un texte (une capture, une facture) reconnaît
    toutes les firmes (une ligne « THE5ERS » est The5ers, « THE5ERS FUTURES » The5ers Futures, « HYROTRADER », « BREAKOUTPROP »,
    « CRYPTOFUNDTRADER », « BITFUNDED », « TRADEIFY247 » / « TRADEIFYCRYPTO » leurs firmes crypto, `CPA_ALIAS`). **Jamais le
    forex ni la crypto** : la synchro Tradovate (`tvnFirmes`, `tvnFut` : un compte Tradovate est un compte de futures), le barème
    des commissions d'un relevé (`tvFirme`) et le monde (une île par firme de futures, `monde-jeu.js`).
  - **Les données** : une formule (évaluation ou financée) qui garde une position d'un jour à l'autre
    porte `swing = {nuit, weekend, limite (la taille permise la nuit), note, src (la règle officielle)}` ; sans `swing`, tout se
    ferme chaque soir à l'heure de clôture de la firme (`f.flat`, heure de Paris pour un écart de 6 h avec New York ; `cpfFlat`
    donne celle de New York et celle de Paris **aujourd'hui** — 5 h d'écart deux semaines par an, `cpfDecalNY`). La firme dit
    en plus ses exceptions (`f.swingNote`, `f.swingSrc` : le live d'Alpha Prime, l'ancien Live de Tradeify d'avant le 3 décembre
    2025, LucidLive sans swing…), chacune des 15 firmes de futures. **Qui garde la nuit** : Phidias **Premium et Premium OTP** (nuit et week-end, en
    évaluation comme en CASH, à la taille max du compte) — aucune autre des 12 firmes d'origine (Apex, Bulenox, FFN, Funded Next,
    Lucid, MFF, TPT, Topstep, TradeDay, Tradeify, Alpha : tout se ferme chaque soir) ; et **trois firmes ajoutées** (logos 72 ×
    72 tirés de leurs emblèmes officiels) : **DayTraders.com** (`daytraders` : EOD, Trail, Static, S2F direct, S2L — nuit et
    week-end, positions réévaluées chaque soir, rien fermé d'office ; comptes Pro : 8 jours gagnants à 100 / 200 / 300 / 300 /
    400 $ selon la taille, demande de 500 $ au moins, plafond de 1 000 $ (25K) à 5 000 $ (300K), 6 payouts, cohérence 30 %, solde min après retrait ; le live d'un
    S2L : la nuit non publiée), **The5ers Futures** (`the5ers-futures`, programme Swing seulement, 25K 69 $ et 50K 120 $ : la nuit
    à 1 mini / 10 micros, réduire 10 min avant la clôture de 16:50 à New York, jamais le week-end ; financé 80/20, 1er payout à +4 %,
    puis tous les 14 jours, plafond 3 % du solde ; BlackArrow seulement) et **Elite Trader Funding**
    (`elite-trader-funding`, plus listée sur propfirmmatch depuis la fin de leur partenariat : Diamond Hands 100K, au mois, et Direct to
    Funded 10K / 50K / 100K, nuit et week-end ; les autres formules d'ETF, qui se ferment chaque soir, ne sont pas relevées).
    Les clôtures corrigées d'après les règles officielles : **Take Profit Trader 22h55** (16:55, fermeture d'office ; mapropfirm
    disait 23h00), **Tradeify 22h45** (16:45 ; mapropfirm : 22h59) — aussi dans `convertir.py` (`FLAT`), qui garde désormais le
    swing, les notes, les firmes ajoutées et leurs drapeaux d'un relevé à l'autre.
  - **Les données du forex** : `f.marche = 'forex'`, `f.levier` (le levier par actif : la fiche, le guide), `f.instruments` (« Ce
    qu'on y trade »), les plateformes du forex (`mt4`, `mt5`, `ctrader`, `dxtrade`, `matchtrader`, `tradelocker` : `flux:false`,
    logos de 48 × 48 tirés de leurs icônes officielles), l'évaluation en plusieurs étapes (`p.etapes` : la pastille « 2 étapes » ou
    « 3 étapes », sauf quand le nom de la formule le dit déjà, `cpfPastillesFormule`) et l'objectif de chaque étape (`objectif`,
    `objectif2`, `objectif3` : « $1,000 puis $500 », `cpfObjectifs`, `cpfObjTxt`), un compte financé dès l'achat en
    `type:'direct'`, un prix en euros converti au taux de Minotor (FTMO : 1 € = 1,13345 $, la source le dit), des frais payés à la
    réussite comptés en activation (Bootcamp de The5ers), une « pause du jour » comptée comme une perte max du jour (elle ferme
    les positions), les commissions par lot (`commissions` : `{c, p, s}` par classe d'actifs, sans sigle en majuscules —
    `tvCommissions` les lirait comme des contrats). La nuit d'une formule porte la règle du compte financé (FTMO Standard : la nuit,
    pas le week-end, quand l'évaluation permet les deux ; sa note le dit). Relevé du 19 octobre 2026 sur les sites officiels (trois
    recherches, une par lot ; les offres à durée ou à places limitées — le Summer Plan de The5ers, les Labs de FundedNext — ne sont
    pas relevées) : **FTMO** (`ftmo`, Prague, 2015 : 2-Step Standard et Swing, 1-Step,
    Instant ; prix en euros convertis, ceux du compte Swing relevés sur PropFirmMatch ; seul le compte Swing garde la nuit et le
    week-end une fois financé, levier 1:30 ; en Standard, à plat le week-end une fois financé), **The5ers** (`the5ers`, le logo de
    The5ers Futures : High Stakes New et Classic, Pro Growth, Hyper Growth, Bootcamp ; nuit et week-end partout), **FundedNext**
    (`fundednext-cfd`, nommée comme la marque, le logo de Funded Next : Stellar 2-Step, 1-Step, Lite et Instant ; nuit et week-end
    partout), **FXIFY** (`fxify`, Londres, 2023 : One Phase, Two Phase Standard, Classic et Pro, Three Phase, Lightning, Instant Funding
    et sa version Lite ; nuit et week-end sur les évaluations ; les comptes Instant fermés d'office le vendredi à 15:45 de New York, `flat`
    21h45), **Blue Guardian** (`blue-guardian`, Dubaï, 2021 : Instant, 1 Step et 2 Step en Standard ou Nano, Buy Now Pay Later — 10 $ à
    l'achat, le reste à la réussite compté en activation — ; nuit et week-end partout ; ni le Fast Track ni l'Instant Starter), **Maven
    Trading** (`maven-trading`, Sainte-Lucie, 2022 : 1, 2 et 3 Step, 2 Step OMO, Buy Now Pay Later, Instant Funding ; tous sans swap,
    nuit et week-end partout ; pas l'Instant Mini, un compte de 24 h), **FundingPips** (`fundingpips`, Dubaï, 2022 : 2 Step Standard,
    2 Step Pro, 2 Step Flex et 1 Step Flex — sans l'option Swing, le compte financé est fermé chaque soir à 22:45 (heure de Paris) :
    au comparateur Scalping seulement —, les mêmes « · Swing » avec l'option (+10 %, comptée dans leurs prix ; le swing seul), et
    Zero, financé dès l'achat, la nuit sans le week-end ; `flat` 22h45), **E8 Markets** (`e8-markets`, Dallas, 2021 : E8 One, une
    formule par drawdown — 4, 6, 8, 10 et 14 % —, et E8 Pro à 6, 8 ou 10 %, nuit et week-end partout ; E8 Signature, 25K à 150K,
    fermé chaque soir à 22:00 de Paris — 23:00 à l'heure du serveur —, au comparateur Scalping seulement ; `flat` 22h00) et **Alpha
    Capital Group** (`alpha-capital-group`, Londres, 2021 : Alpha Swing — le swing seul —, Alpha One 6, 10 et 12 %, Alpha Pro 6, 8
    et 10 %, Alpha Direct ; le week-end interdit une fois qualifié sur Alpha Pro et Alpha Direct, `flat` 22h59). Le compte Swing de
    FTMO est le swing seul aussi. Pour le comparateur Scalping, chaque firme de forex dit ce qu'elle permet du scalping
    (`f.scalping` : « Tout type autorisé » chez FTMO, « Max 30 % du profit sur des trades de moins de 30 s » chez FundedNext,
    « Max 50 % des trades tenus moins de 1 min » chez E8 et Maven, « Durée minimale de 2 min par trade » chez Blue Guardian…, et ses
    styles `f.styles`) et a son guide pour le scalping (`guide.scalping`). Prix publics, sans code (les codes
    du moment — FP −10 % chez FundingPips, E8 −30 % sur une première commande, 10KFOR40 chez Alpha Capital — n'ont pas de date de fin
    publiée : à poser dans l'admin si on le veut) ; Trustpilot n'affiche plus la note de Blue Guardian, de Maven, d'E8 Markets ni
    d'Alpha Capital (faux avis retirés) : leur guide le dit. **Les règles de payout lues par le moteur de Minotor** (`prJoursLire`,
    `prCapLire`, `prObjLire`, `prBufLire`) : « Tous les 14 jours » compte des jours du calendrier depuis le dernier payout, sinon
    l'ouverture (« 10 jours ouvrés » d'une firme s'écrit 14 jours) ; le premier payout à la demande (FXIFY : dès un trade gagnant) ;
    « N jours gagnants (≥ $X) » au minimum de la firme pour chaque taille ; « objectif de profit $X par cycle » ; les plafonds par n°
    enchaînés (« $X (P1) puis $Y (P2) puis levé ») ; « max 50% du profit » (E8 Pro : la moitié du gain reste sur le compte) ;
    « Solde min requis ($X) » pour ce qui doit rester après un payout. Les commissions par lot (`{c, p, s}`) ou en pourcentage de la
    valeur (`pct` : « 0,04 % » dans le guide, « Non publié » sans l'un ni l'autre). **Aucune commission d'une firme de forex n'entre
    dans le barème d'un relevé Tradovate** (`tvFirme` : « The5ers » s'y lit The5ers Futures ; une firme qui n'a que du forex n'a pas
    de barème, comme avant qu'elle n'arrive au comparateur).
  - **Les prop firms crypto** (demande de l'utilisateur, 19 octobre 2026 : « on devrait rajouter les propfirm crypto aussi » ;
    `f.marche = 'crypto'`, aux deux comparateurs : toutes leurs formules gardent la nuit et le week-end) — relevées le 19 octobre
    2026 sur leurs sites officiels (deux recherches, `crypto/lotA.json` et `lotB.json` du bloc-notes, passées par `convfx.py` et
    `regles.py` comme le forex ; les textes en apostrophe typographique) : **HyroTrader** (`hyrotrader`, Émirats arabes unis, 2023 :
    Zero-Step, One-Step, Two-Step de 5K à 200K, drawdown statique, constance de 40 % sur One-Step et Two-Step ; financé 80/20 —
    jusqu'à 90/10 au choix de la firme —, un retrait plafonné à 5 % du solde de départ, 100 $ au moins, à la demande, positions
    fermées, payé en USDT ou USDC sous 24 h ; sur Bybit, BloFin ou sa plateforme ; la règle de 50 % du gain par trade de Zero-Step
    n'est pas modélisée en constance du jour : elle contredirait « validable en un jour »), **Breakout** (`breakout`, États-Unis,
    2023, rachetée par Kraken en 2025 : 1-Step Classic, Pro et Turbo — dès 20 $ en 5K —, statiques, et Spark, 50K, drawdown sur le
    solde sans perte max du jour ; financé 80/20, 90/10 en option, sans plafond, 50 $ au moins, à la demande dès le premier jour ;
    le Breakout Terminal ; commissions 0,08 % des cryptos, 0,0008 % du Spark ; une partie des chiffres vient d'extraits de ses
    pages, `breakoutprop.com` étant derrière une vérification), **Crypto Fund Trader** (`crypto-fund-trader` : 2 Phases et 1 Phase
    — 1 Phase sur le solde —, Instant, financé dès l'achat, et Break, sur le solde ; MT5, Match-Trader et Bybit ; un payout après
    15 jours de trading par cycle — ou 30 jours depuis le dernier —, 7 avec l'option à +20 % du prix, lu comme 15 jours minimum ;
    sans plafond de payout, le gain d'un jour plafonné à 10 000 $ ; Instant : le split de 50 à 90 % à chaque doublement du compte,
    un objectif de 10 % par cycle ; Break : cohérence de 40 %, 5 comptes au plus, 198 $ d'activation ; CFT Ascend écarté : une
    bourse fixe à la fin de la phase 2, sans compte financé), **Bitfunded** (`bitfunded`, Émirats arabes unis, 2023 : 2-Step,
    1-Step, Instant Funding ; sa plateforme, bots interdits ; un financé par taille ; payout au jour choisi, de 2 à 60 jours après le
    premier trade, deux par 30 jours au plus ; Instant 60/40, le premier payout à tout moment puis un par mois avec 5 % de gain) et
    **Tradeify 247** (`tradeify-247`, la marque crypto de Tradeify, 2026 : 1-Step, 2-Step, Instant Funding — sur le solde,
    cohérence de 20 % — ; DXtrade et MT5 ; trades de 20 s au moins ; sans plafond, 100 $ au moins, à la demande, à plat ; le code
    `OCT` à −40 % jusqu'au 31/10, `promoFin` ; la règle de la 2-Step avant le premier payout — trois journées gagnantes de 0,5 % —
    n'est pas modélisée, le moteur reste clément). Leurs plateformes (`bybit`, `blofin`, `tealstreet`, `tigercom`, `hyro`,
    `breakout`, `bitfunded` : `flux:false`) et leurs logos (72 × 72, tirés de leurs icônes officielles) ; chacune ce qu'elle dit du
    scalping (`f.scalping`, ses styles) et son guide pour le scalping (`guide.scalping`) ; leurs commissions en pourcentage de la
    valeur (`pct`) ; leurs surnoms (`CPF_PF_ALIAS` : `breakoutprop`, `cryptofund`, `cft`, `tradeifycrypto` ; `CPA_ALIAS` pour lire une
    facture). Aucune n'entre dans le barème d'un relevé Tradovate, la synchro Tradovate ni le monde. Deux firmes distinctes du
    comparateur ne se rangent jamais l'une sous l'autre par leur nom (`firmRoot` d'`index.html`, `firmCpfId` : « Tradeify 247 »
    n'est pas « Tradeify », ni « The5ers Futures » « The5ers » — dans Cycles, les Statistiques, les Objectifs, la comptabilité) ;
    « Funded Next » et « FundedNext » (la firme de CFD) ont la même clé de nom : là, seul `acc.cpf.f` les distingue.
  - **Les guides** : la bibliothèque suit le mode (`cpfGFiltres` : les pastilles des marchés de ses firmes — Futures, Forex et CFD,
    Crypto —, sur Futures en ouvrant le Scalping, `cpf.gf` ; le guide d'une firme hors du mode n'a pas « Ses comptes dans le
    comparateur ») ; en Scalping, les textes de la firme pour le scalping (`cpfGuideTxt`, voir plus haut) ; un texte des données qui
    finit une phrase prend son point s'il ne l'a pas déjà (`cpfPt` : « 1:1. » ne devient plus « 1:1.. ») ; dans Les règles **« La nuit et le week-end »**
    (`cpxSwingGuideHTML` : une carte par formule qui garde la nuit, ou la seule carte « pas de swing chez … » et son heure), la
    tuile « Clôture des positions » qui suit (`cpxClotureTitre`, `cpxClotureTexte` : « Pas d'heure » chez DayTraders, « sauf
    Premium et Premium OTP » chez Phidias), et le style « Swing (garder la nuit) » calculé en tête des styles de trading.
  - **L'admin** : chaque formule a ses réglages (`cpfAdmSwing` : Garde la nuit, Garde le week-end, taille permise la nuit, règle officielle,
    précision ; un swing vide n'est pas enregistré, `cpfAdmPropre`), la firme « La nuit et le week-end » (note et lien) ; « Marché » (Futures, Forex et CFD, Crypto) ; pour le forex et la crypto, la firme
    a « Levier », « Ce qu'on y trade » et « Pensée pour le swing seul », une formule « Étapes de l'évaluation » et sa grille la colonne « Objectif étape 2 » ; ses commissions, « Prix $ par lot » ou « Ou % de la valeur ».
  - **Firestore** : le correctif **`swing-2026-10`** (`CPF_CORRECTIFS`, `ajoute` + `poser`) ajoute les trois firmes qui y manquent,
    pose le swing des formules et les notes là où elles manquent, et les clôtures de TPT et de Tradeify (seulement si elles disent
    encore 23h00 / 22h59) — une fois, par le premier admin, la fiche d'avant dans `firmesHisto`. Le correctif **`forex-2026-10-19`** (`plateformes:true`) ajoute les prop
    firms de forex qui manquent (celles de `CPF_DEPART` à `marche:'forex'`), pose `swingSeul` et `marche` là où ils manquent (une fiche
    d'avant dans `firmesHisto` pour chaque fiche touchée) et les plateformes du forex dans `firmes/_meta` (`Object.assign` : une
    plateforme renommée dans l'admin le reste) — une fois, par le premier admin. Il s'appelait `forex-2026-10` du temps du premier lot
    (FTMO, The5ers, FundedNext) : renommé quand les six autres firmes sont arrivées, pour qu'un Firestore où l'admin avait déjà posé le
    premier lot (sur l'aperçu de la branche) reçoive quand même les autres. Le correctif **`dd-solde-2026-10`** passe de TRAIL à
    BALANCE (le drawdown sur le solde) les tailles que les données de départ disent BALANCE et où Firestore dit encore TRAIL. Le
    correctif **`marches-2026-10`** (`plateformes:true`, `ajoute` : les prop firms crypto de `CPF_DEPART`) ajoute les formules du
    forex fermées chaque soir une fois financé (FundingPips sans l'option Swing, E8 Signature) à leur place dans l'ordre des données
    de départ, marque le swing seul (le compte Swing de FTMO, Alpha Swing, les formules « · Swing » de FundingPips), pose les
    clôtures de FundingPips (22h45, s'il dit encore 22h59) et d'E8 (22h00, s'il n'en dit pas), remplace les textes qui disent
    encore l'ancien (reconnus par leur empreinte, `cpfEmpreinte`, sans les recopier dans le code), et pose ce que les firmes de
    forex et de crypto disent du scalping (`scalping`, les styles qui manquent, `guide.scalping`) là où rien n'est écrit — une
    fois, par le premier admin ; ce qu'un correctif vient d'écrire est gardé dans la copie lue (`cpfCorrPoser`) : le suivant part
    de là, pas de la fiche d'avant.
  - **Le Mode Trading** : un compte dont
    la formule garde la nuit et le week-end n'a pas d'heure de flat (`mtFlat(F, now, P)`), la nuit seule : le vendredi seulement ;
    sa ligne dit « Nuit et week-end » ou « Garde la nuit » (lune) à la place du flat. Les noms (« ETF », « DayTraders », « FTMO »…) retrouvent leur
    firme (`CPF_PF_ALIAS` ; `cpfPfTrouver` : le nom exact, puis le nom de firme le plus long qui ouvre le texte — « The5ers Futures 50K »
    chez The5ers Futures, « The5ers 50K » chez The5ers —, sauf qu'un surnom plus long que ce nom passe devant — « FundedNext CFD » chez
    la firme de CFD, pas chez Funded Next —, puis les surnoms, le plus long d'abord : « Alpha Capital » chez Alpha Capital Group, « Alpha »
    chez Alpha Futures), Diamond Hands est mensuel dans
    Cycles (`cpfPfMensuel`). Tests : `cpfswing.mjs` (et 390 844) et `swfirmes.mjs`.
- **La jauge « objectif / drawdown »** de la lecture Minotor : verte quand l'objectif est facile (≤ 1,25 × le drawdown), ambre
  moyenne, **rouge quand il est dur** (> 1,6 ×) — `vert.css` la passait toute en vert (18 octobre 2026), même à 3,3 × ; corrigé.
- **Sources** : `outils/comparateur/` (`cpf.css`, `cpf.js`, `cpf-guide.js`,
  `cpf-admin.js`, `firmes.json`). Après modification :
  `python3 outils/comparateur/injecte.py` (réécrit `<!--CPF-->…` et `<!--CPF-JS-->…`
  dans `index.html` ; ne pas éditer ces blocs à la main). `convertir.py`
  régénère `firmes.json` depuis un relevé de mapropfirm.fr (CSV publics +
  `releve_guides.py` pour les faits des guides).
- Règles Firestore (publiées le 6 octobre 2026 avec celles de `prive/`, dans le
  fichier de règles complet qui utilise les fonctions `connecte()` et `admin()`) :

```
function admin() { return connecte() && request.auth.token.email in
  ['hichemgff@gmail.com', 'eyniss.bouzned@gmail.com']; }
match /firmes/{id} { allow read: if connecte(); allow write: if admin(); }
match /firmesHisto/{id} { allow read, write: if admin(); }
```

## L'admin (menu Admin, réservé aux deux créateurs)

Six onglets : **Vue d'ensemble**, **Membres** (`renderAdmin`, le dossier d'un membre), **Usage** (ce que les membres
utilisent vraiment), **Prop firms** (stats calculées sur les comptes des membres, `admStatsFirmes`, et publication anonyme
dans `firmes/_stats` au-delà d'un seuil d'évaluations terminées → bloc « Chez les membres Minotor » des guides),
**Communauté** (engagement, signalements, posts) et **Comparateur** (à surveiller, éditeur des firmes, intérêt, journal).

**Réorganisé** (demande de l'utilisateur, 15 octobre 2026 : « le réorganiser, le rendre plus utile, ergonomique et
compréhensif, et rajouter des infos qu'on ne voit pas ») — chaque chiffre dit comment il est compté (bulle `data-tip` sur son
libellé, symbole d'information gris `.adm-hm-i` ; `admAideHTML` à côté d'un titre de plaque), chaque bloc dit ce qu'il faut en
retenir (`.adm-box-p`), un nom mène toujours au dossier (`admVoirMembre`) :
- **Vue d'ensemble** (`admPilotage`), rangée par thèmes (`admGroupe` : un titre de 22 px et sa phrase) : le pupitre (Membres,
  Actifs, **Séances saisies**, Payouts déclarés de la période, chaque écart comparé à la période d'avant — en nombre quand il n'y
  avait rien avant, `admEcart`) ; **Aujourd'hui** : « Depuis minuit » (huit cases comparées à hier : membres venus, ouvertures de
  Minotor, inscriptions, séances saisies, comptes ouverts, payouts déclarés, posts, équations posées ; le dernier arrivé et son
  heure, `vuTs`) et **À traiter** (`admATraiter`, plus « document approche 1 Mo ») ; **La croissance** : « Jusqu'où vont les
  membres » (six étapes **cumulées**, `ADM_ETAPES` / `admEtape` : chaque étape suppose les précédentes, « au total » compte ceux qui
  en ont sauté une ; l'étape avant laquelle on perd le plus de monde en orange ; **un clic = les membres arrêtés juste avant**,
  `admVoirEtape` → filtre `etapeN` des Membres, pastille « Arrêtés avant « … » » qui se retire d'un clic) et « Reviennent-ils ? »
  (`admRetentionHTML` : revenus dans la semaine, encore là après un mois, jours de visite par membre actif ; le tableau des
  semaines d'inscription S0 → S7 en gris pleins, plus clairs quand la part est grande) ; **L'activité** : les membres venus chaque
  jour (moyenne, semaine, 30 jours, jours par membre actif), inscriptions et **séances saisies par semaine**, comptes ouverts par
  mois ; **L'argent des membres** : payouts au-dessus et achats en dessous de zéro, mois par mois (`admDiv` : la même échelle,
  chaque moitié à la place de son plus grand mois), et quatre chiffres (payouts, achats, net sur 12 mois, net depuis le début
  avec gagnants et perdants) ; **Ce qui se passe** (18 événements sur deux colonnes, l'onboarding terminé compris) ; **Les
  classements** (meilleurs payouts, ceux qui saisissent le plus, les plus présents, les firmes les plus suivies). Les exports CSV
  vivent dans leur onglet (Membres, Prop firms, Comparateur).
- **Membres** : colonne **Séance** (sa dernière séance saisie, `adminSeanceHTML` : blanc sous 4 jours, orange au-delà de 21) à
  la place des Espaces, tri par dernière séance, filtres « Onboarding en cours » et « Avec un payout » ; l'export CSV dit aussi
  les séances, la dernière, les trades, les fonctions, l'étape du parcours et la taille du document. **Le dossier**
  (`admDossier` + `admDossierPlus` + `admDossierDonnees`) : « Copier l'e-mail » dans le pupitre ; **son parcours** (inscrit,
  onboarding — terminé, ou l'étape où il s'est arrêté —, premier compte, première et dernière séance, visite guidée, dernière
  visite et son heure ; Before 30 s'il en a un) ; **ce qu'il utilise** (les 18 fonctions `ADM_FX`, chacune avec son nombre et sa
  dernière fois) ; **sa présence** sur 13 semaines (une case par jour : visite, séance saisie ; aujourd'hui cerclé) ; **son profil
  de trader** (les réponses de l'onboarding : expérience, styles, marchés, plateformes, firmes ; fuseau ; Communauté, abonnés et
  abonnements, posts) ; **son argent mois par mois** (`admDiv`) ; puis ses comptes et ses dépenses, et **ses données** (taille du
  document sur 1 Mo et la part des carnets, version d'écriture `_v`, e-mail et identifiant à copier).
- **Usage** (`admUsage`, nouvel onglet, pastille = documents qui approchent 1 Mo) : **les pages les plus ouvertes** (30 jours, la
  part des visites ; celles qu'on n'ouvre jamais), **les fonctions qu'ils utilisent** (`ADM_FX` lues par `admLecture` dans chaque
  document, mémorisé par document : membres qui s'en servent et %, ces 30 jours quand la date est connue, en moyenne), **qui sont
  les membres** (les réponses de l'onboarding, `setup`), **leur arrivée** (onboarding terminé / en cours / pas commencé, la moitié le
  termine en N jours, où ils s'arrêtent ; la visite guidée ; fonctions par membre), **appareils et heures**, **la santé des
  données** (`ADM_LIM` = 1 Mio : le plus gros document, la médiane, au-delà de 70 % (orange) et de 90 % (rouge), les plus lourds et la part de
  leurs carnets). Pièces : `admBarListe` (liste groupée d'iOS à barres pleines, `vw` = largeur des valeurs pour que les barres s'alignent),
  `admKv` (liste des Réglages d'iOS).
- **Prop firms** : **le coût d'un financé** (dépenses ÷ évaluations passées : dans le pupitre, en colonne, en tri, dans le CSV) ;
  le détail d'une firme montre aussi les membres qui y tradent (pastilles → dossier).
- **Communauté** : les signalements d'abord, puis **l'engagement** (likes et commentaires par post, posts avec une séance ou
  une image, sans réaction, membres avec un pseudo), **les posts qui marchent** (likes + 2 × commentaires, `admLikes`) et **les plus suivis**
  (`admAbonnes` : les profils publics qui les suivent).
- **Comparateur** (`cpfAdmListe`) : à surveiller d'abord (fiches à revérifier, promos qui finissent, `admSanteComparateur`), puis
  « Les firmes du comparateur » (les outils et la liste réunis ; « 6 formules » et dessous « 20 tailles », `cpfFormulesNb` ; la
  dernière colonne à 100 px dans `responsive.css` — en `auto`, celle de l'en-tête, vide, valait 0 et décalait les titres), puis **de la visite au site d'une firme**
  (`admComparateurInteret` : visites → guides → codes → sites et le taux de chaque étape, puis firme par firme avec « clic /
  guide » ; l'export des clics et des visites) et le journal.

- Sources : `outils/admin/pilotage.js` et `pilotage.css`, injectés avec le
  comparateur par `python3 outils/comparateur/injecte.py`.
- **Centre de pilotage** : en-tête « Centre de pilotage » (grand titre de 32 px) avec l'état des données
  (`#adm-etat`, `admEtatMaj` : heure de lecture en gris, « Actualiser » en capsule de verre) et les onglets `.adm-nav`
  (sélecteur segmenté d'Apple, symboles `ADM_NAV_SF` posés par `admNavIcones`) avec pastilles (`admNbMaj` : total à traiter,
  grises, rouges — le badge d'Apple — pour un signalement ou une règle Firestore manquante ; membres à relancer, promos /
  fiches ; Usage = documents qui approchent 1 Mo) ; au téléphone, le symbole seul sauf l'onglet ouvert, que le rail ramène au
  milieu (`admNavCentrer`). La période de la vue d'ensemble : 7 / 30 / 90 jours (`adm.per`), comparée à la précédente.
  **À traiter** (`admATraiter`) : signalements, promos qui finissent sous 7 j, nouveaux inscrits sans compte, membres qui ne
  reviennent plus, documents qui approchent 1 Mo, fiches à revérifier, comptes sans e-mail, règles Firestore manquantes —
  chacun avec son bouton d'action. **Membres** : dernière visite (en blanc si récente, en orange au-delà de 14 j) et présence
  sur 30 jours (`adminPresenceHTML`, une case grise pleine par jour de visite), tri par dernière visite par défaut, compteurs
  sur les filtres. Test : `admin.mjs`.
- **Au style d'Apple, comme le reste du site** (choix de l'utilisateur, 15 octobre 2026 : « il faut le même design que le
  reste du site » ; la salle de contrôle noir et or d'avant — grille en perspective, faisceau, néon, « En direct », défilé,
  équerres et titres dorés, trait d'or, clignotements — est retirée : ne pas y revenir). Chaque onglet ouvre sur **le pupitre**
  (`admHero` : le verre sombre du site, **le mot géant de la page** — Pilotage, Membres, Firmes, Communauté, Comparateur, Dossier —,
  le seul, immobile, à la taille de sa longueur `--n` ; le titre et sa phrase grise ; quatre chiffres à filets : tuile grise au
  symbole blanc `.adm-ki`, chiffre blanc — vert pour un gain, rouge pour une perte, `t` —, l'écart en capsule grise `.adm-ec` dont
  seul le texte dit le sens — `up` vert, `dn` rouge, `att` orange pour ce qui attend (**jamais la classe `.or`**, prise par une règle
  globale qui force l'or) —, une petite courbe pleine `admSpark` façon Bourse, une piste `apProg` ou l'anneau d'Activité
  `apAnneau`) : vue d'ensemble, `admHeroMembres`, `admHeroFirmes`, `admHeroCommu`, `admHeroComparateur` et **le dossier d'un
  membre** (`admDossier`). Les plaques : le verre du site, 24 px, sans liseré ni lueur, titrées d'une tuile grise au symbole
  blanc (`admBoxH`, `.adm-tu`) ; les symboles façon SF Symbols (`ADM_SF`, `admIco`, tracé au trait d'autrefois en secours).
  **Les listes groupées d'iOS** (remplissage gris, filets fins) : À traiter (le nombre en pastille — rouge pour ce qui est
  urgent, orange pour ce qui attend —, le bouton de verre à droite), le pipeline (étape dans un disque gris, piste grise
  `apProg`), les classements (rang dans un disque gris), les fiches à revérifier, le journal, la liste des firmes du
  comparateur ; les membres et les prop firms en lignes de la liste de macOS (rangées serrées par requête de conteneur `adml`,
  `admsec`). **Les graphiques pleins** (`admBarres`, ton `t` : gris pour un nombre, vert les payouts, rouge les achats ; au
  survol, les autres barres passent à leur teinte pleine plus sombre ; un mois sur trois légendé) ; l'activité en trait plein
  gris (`admAire`), le point de fin cerclé de sombre. Filtres des membres en pastilles d'Apple, tris et périodes en
  sélecteurs segmentés, « Supprimer » en capsule teintée de rouge, l'or pour la seule action principale ; « Signalé » dans la
  pastille rouge des badges ; un code promo dans la liste des firmes en capsule grise (l'or reste au comparateur). Le
  « tout est à jour » : le rond plein des Rappels. Dossier : challenges et financés **repliés par défaut** (`adminPlis`, une
  plaque de verre par phase, actifs / passés / cramés en capsules grises — passés en vert, cramés en rouge, à zéro en gris `z`),
  dépenses limitées aux 8 dernières (`adminDepTout`). L'effet d'apparition au défilement (`jd-rv`) est coupé dans l'admin ;
  une carte de compte incomplète se dessine sur une copie normalisée. `admin.mjs` contrôle le style à chaque onglet (plus
  d'or hors de l'action principale et des codes promo, aucune animation en boucle, aucun dégradé d'or, rien hors de l'écran)
  et `apple.mjs` passe aussi l'admin (seul le mot géant du pupitre reste, comme sur les autres pages).
- Suivi : `presence/{uid}` (`creeLe`, `vuLe`, `vuTs`, `jours`, écrit une fois par jour par `admSuivreConnexion`) et
  `evenements/{AAAA-MM-JJ}` (compteurs anonymes, sans nom ni identifiant, jamais pour un admin ni pendant la lecture seule
  d'un compte : `vue`, `guide`, `code`, `site`, `cmp` du comparateur via `cpfCompter`, et depuis le 15 octobre 2026
  `sessions.n` — une ouverture de Minotor par chargement —, `appareil.tel|tab|ordi`, `heure.hHH` de Paris et `pages.<page>` —
  chaque page ouverte une fois par visite, `admCompterPage` appelé par `switchView`, Challenges / Financés / Live séparés, la
  fiche = `fiche` ; les écrans par-dessus la page (`mtOuvrir`, `eqOuvrir`, `mdOuvrir`, `openSettings`, `sjOuvrir`,
  `cpaOuvrir`, `cpbOuvrir`, `tuOuvrir`, `vcOuvrir`) sont enveloppés une fois par `admSuivreSession` ; les compteurs attendent 2,5 s dans une file et partent en une
  seule écriture, `admCompterTout` → `admCompterEnvoyer`, aussi dès que la page passe en arrière-plan ou se ferme). La règle
  `evenements` publiée suffit. Dans les tests, cette écriture arrive aussi dans le Firestore simulé dès qu'un membre (pas un
  admin) ouvre une page : un test qui lit ses écritures les filtre par chemin (`vocal.mjs` ne regarde que `vocaux/`).
- Règles Firestore (publiées avec le reste) :

```
match /presence/{uid} {
  allow write: if connecte() && request.auth.uid == uid;
  allow read: if admin();
}
match /evenements/{jour} {
  allow read: if admin();
  allow write: if connecte() && jour.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$');
}
```

### Suspendre ou supprimer un membre (`outils/admin/moderation.js` + `moderation.css`, préfixe `amo`, état `AMO`)

Demande de l'utilisateur, 25 octobre 2026 : « dans l'admin il faut donner la possibilité de supprimer des comptes ou de suspendre des
comptes » — les comptes **des membres** (retirer un compte de trading d'un membre existait déjà : « Supprimer ce compte » sur chaque
carte de son dossier). Injecté par `python3 outils/comparateur/injecte.py` juste après `pilotage.*`. **Jamais sur un admin ni sur
soi-même** (`amoCible`) : leur dossier n'a pas les boutons.
- **Le dossier d'un membre** (`admDossier` : `amoActionsHTML(u)` avant « Fermer le dossier ») : **« Suspendre »** (capsule de verre,
  le cadenas) et **« Supprimer »** (capsule teintée de rouge). Suspendu : une plaque sous le pupitre (`amoBandeauHTML` : « Suspendu
  depuis le … · jusqu'au … inclus » ou « sans limite, jusqu'à ce que tu le réactives » · par Hichem / Eyniss · retiré de la Communauté,
  sa raison entre guillemets), **« Modifier »** et **« Réactiver »** (capsule teintée d'or, `jdConfirmer`). Dans « Ses données »,
  la ligne **« Sa connexion »** (`amoConnexionLigne` : ouverte ou bloquée, sa dernière connexion, e-mail / Google — seulement quand
  la fonction Vercel est reliée).
- **La liste des membres** : la pastille « Suspendu » (texte orange sur gris, `adminLigneCompte` enveloppé), la puce de filtre
  **« Suspendus N »** (`adminFiltre === 'suspendus'`, `adminFiltrer` enveloppé ; seulement s'il y en a) ; sous la liste, la plaque
  repliée **« Membres supprimés »** (`amoSupprimesHTML` : l'e-mail, le pseudo, le jour, par qui ; « Retirer de la liste » →
  `amoLeverMarque`, `jdConfirmer` : la marque s'efface, il repart d'un espace vide s'il se reconnecte).
- **La feuille** (`#amo`, une feuille d'Apple : dialogue modal, focus gardé, Échap, ⌘ / Ctrl + Entrée valide ; au téléphone, elle
  monte du bas ; les raccourcis de l'app — `?`, ⌘K — attendent : `amoClavier` écoute `window` en capture, avant l'aide de `v3.js`) :
  - **Suspendre** (`amoSuspendre`) : combien de temps (sélecteur segmenté 7 jours · 30 jours · Sans limite, `AMO_DUREES` ; **Sans
    limite par défaut** ; une fin datée = la fin du jour de Paris, `amoFinJour`), sa raison (facultative, 300 caractères, compteur ;
    il la lit sur son écran), **« Retirer son profil de la Communauté »** (interrupteur d'iOS, allumé par défaut : `public/{uid}`,
    `partage/{uid}` et `direct/{uid}` effacés ; ils reviennent tout seuls à sa prochaine connexion après la levée), « Ce qui se passe »,
    puis « Suspendre Thomas » (capsule teintée de rouge) ;
  - **Modifier** (`amoModifier`) : la durée (« Garder la date » d'abord, puis 7 / 30 jours depuis aujourd'hui, Sans limite) et la
    raison ; la date de début et la Communauté ne bougent pas ;
  - **Supprimer** (`amoSupprimer`) : ce qui est effacé (son espace — comptes, séances, dépenses, payouts comptés —, sa place dans la
    Communauté, sa présence, **ses publications et leurs images** — interrupteur, allumé —, sa connexion si la fonction est reliée),
    ce qui reste (ses commentaires sous les publications des autres, ses messages privés chez ceux à qui il a écrit), et **« Pour
    confirmer, écris SUPPRIMER »** : « Supprimer définitivement » ne s'allume qu'avec le mot.
- **Ce qui est écrit** :
  - suspendre (`amoExecSuspendre`) : **`suspensions/{uid}`** = `{etat:'suspendu', le (ms), par (l'e-mail de l'admin), raison, fin (ms,
    0 = sans fin), email, pseudo, prive (retiré de la Communauté)}` ; refusé (règle pas publiée) : rien d'autre ne part, la feuille le
    dit et « Copier la règle » (`AMO_REGLE`) ; puis la Communauté et la connexion (si reliée) ; ce qui n'a pas suivi est dit
    (`jdAlerte`, une liste) ;
  - réactiver (`amoReactiver`) : `suspensions/{uid}` effacé (et la connexion rouverte) ;
  - supprimer (`amoExecSupprimer`) : **la marque d'abord** (`suspensions/{uid}` = `{etat:'supprime', …}` : un appareil du membre resté
    ouvert ne peut plus réécrire son document), puis `users/{uid}` (refusé : la marque est retirée, rien n'est effacé, la feuille le
    dit), puis `public`, `partage`, `prive`, `direct`, `monde`, `defis`, `presence`, ses publications (`where('uid','==',uid)`), leurs
    images (`postImg/{pid}` et `_2`… jusqu'à `ni`) et les signalements de ces publications, puis la connexion (si reliée). **La marque
    reste** (la plaque « Membres supprimés ») : s'il se reconnecte, il voit que son compte a été supprimé au lieu d'un espace vide.
- **Le membre suspendu** :
  - à la connexion, `enterApp` lit `suspensions/{uid}` **avant ses données** (`amoVerifier` ; jamais pour un admin ; une suspension
    finie ne compte plus) et, suspendu, ne charge rien : **l'écran** (`amoEcran`, `#amo-ecran`, z-index 6000, le reste de la page
    `inert`, `html.amo-bloque`) — le taureau, « Compte suspendu », « Ton compte est suspendu », depuis le … · jusqu'au … inclus (ou
    sans date de fin), **« Le mot de l'équipe Minotor »** (la raison), ses données gardées, « Si tu penses que c'est une erreur,
    contacte l'équipe Minotor », **« Se déconnecter »** (`amoSortir`) ; un compte supprimé : « Ton compte a été supprimé » ;
  - pendant la visite (`amoEcouter`, `onSnapshot` sur sa suspension, aussi au bout d'`enterApp`) : une suspension qui tombe ferme
    l'écran tout de suite (`amoBloquer` : `window.amoBloque`, `JD_SYNC.stop` ; `saveUserData` et `jdSauverChamps` n'écrivent plus
    rien) ; levée — ou sa fin passée (un minuteur quand elle finit sous 24 h) — la page se recharge (`window.amoSansRecharger` pour les
    tests) ;
  - une connexion bloquée par Firebase (`auth/user-disabled`) dit « Ce compte est suspendu… » sur l'écran d'accès.
- **La fonction Vercel `api/membre.js`, optionnelle** (la connexion Firebase du membre) : POST `{action:'etat'|'suspendre'|'reactiver'|
  'supprimer', uid}`, en-tête `Authorization: Bearer <jeton Firebase de l'admin>` (vérifié à la main : signature RS256 des clés de
  Google, projet, émetteur, dates, e-mail dans la liste des admins) ; le compte de service → un jeton d'accès OAuth → l'API
  d'administration de Firebase Authentication (`accounts:lookup`, `accounts:update` — `disableUser` et `validSince` : ses sessions
  coupées —, `accounts:delete`). Jamais sur un admin ni sur soi. Aucune dépendance (`fetch`, `crypto`). **Elle attend
  `FIREBASE_SERVICE_ACCOUNT`** dans les variables d'environnement du projet Vercel (le fichier JSON de la clé d'un compte de service,
  tel quel ou en base64 : Firebase → Paramètres du projet → Comptes de service → « Générer une nouvelle clé privée », puis un
  redéploiement) ; sans elle, elle répond `{pret:false}` et l'admin suspend et supprime **par Firestore seul** : la règle
  « suspensions » coupe l'accès à Minotor, la connexion Firebase reste (il ne voit que son écran) ; la feuille le dit (`amoPret`).
  La clé n'est jamais écrite dans une réponse ni dans un journal.
- **La règle Firestore** : voir « Règle Firestore de la suspension d'un membre ».
- Tests : `admmembres.mjs` (1440 900, 390 844, `JD_CLAIR=1`), `membreapi.mjs` (la fonction, sans réseau), `regles/complet.mjs`.
- **À valider avec l'utilisateur** : les durées (7 jours, 30 jours, sans limite — par défaut) ; la Communauté retirée par défaut ; la
  marque « supprimé » qui reste (et « Retirer de la liste ») ; les commentaires et les messages privés d'un membre supprimé qui restent ;
  aucune adresse de contact sur l'écran du membre (« contacte l'équipe Minotor »).

### Les logos des prop firms partout

`jdFirmeLogo(nom)` / `jdLogoHTML(nom,cls)` / `jdNomFirme(nom)` (dans `cpf-pf.js`)
trouvent le logo du comparateur pour un nom saisi n'importe comment (un `.jd-flogo` ne s'étire jamais : `flex-grow/shrink:0 !important`) ; dans
`index.html`, passer par `fNom()` / `fLogo()` (texte seul si le module n'est pas
chargé). La pastille `jdFirme` de `outils/design/v7.js` (barre défilante,
cartes, vue liste, fiche) affiche le logo.

### Création d'un compte depuis le comparateur (`wcf*`)

L'étape 1 de « + Ajouter compte » propose la prop firm (`#wiz-cf-f`, logos), la
formule (évaluation pour un challenge, financée pour Funded/Live, `#wiz-cf-p`)
et la taille (`.wcf-t`) issues de `cpfFirmes()` ; `wcfChoisir` remplit tout
(objectif, drawdown et son type EOD/trailing/statique, perte max du jour,
contrats, buffer — montré, pas recopié sur le compte : il suit le comparateur, voir « Cycle d'un financé » ; un live n'en
a pas —, objectif du 1er payout, constance/cohérence/partage/payout en règles, prix) et un
récapitulatif `.wcf-recap` l'affiche. En Live, la règle du compte live que décrit le comparateur remplace celle du financé
(le PRO+ de Take Profit Trader, voir « Le compte live de Take Profit Trader »). Le compte garde `acc.cpf={f,p,t,type,formule}` ;
à la validation, `wcfFinChoix` (`wcfFinPour`) trouve la formule financée qui va avec. À la
dernière étape, un interrupteur ajoute l'achat (prix avec code) aux dépenses de
la comptabilité. « Autre prop firm » (`_autre`) = saisie manuelle d'autrefois.

### La palette (⌘K) et l'aide des raccourcis (?)

La palette de commandes (`ouvrirPalette`, `.jdk`, dans `index.html`) et l'aide des
raccourcis (`.v2-aide`, `outils/design/v3.js` et `v3.css`) sont des plaques de verre
avec des **icônes au trait** (jeu `ICO` / `ICA` : accueil, cible, carte, live,
bouclier, calendrier, drapeau, compta, coffre, stats, firme, comparer, commu, globe,
couronne, soleil, plus, profil…) — avec le style Apple, leurs symboles façon SF Symbols (`ICO_SF` / `ICA_SF`, blancs
sur une tuile grise) —, touches en pastilles de verre, ligne choisie surlignée en gris et « ↵ ». Un compte montre le logo de sa firme. Les destinations de
l'aide (G puis la lettre) se cliquent aussi. Styles de la palette dans `v12.css`.

### Aucun menu déroulant natif (`outils/design/v10.js` et `v10.css`)

**Tous** les `<select>` du site (même dessinés plus tard par `innerHTML`) gardent
leur place, leur valeur et leurs événements, mais prennent l'habit de la maison
(`select.jd-sel`) et ouvrent la liste maison `.jd-cf-pop` : le `mousedown` natif
est bloqué, au doigt (`pointer:coarse`) le select ne prend pas le geste et le
document retrouve celui qui est sous le doigt, au clavier flèches = option
voisine, Espace/Entrée = la liste, Échap = ferme. Un select `data-jd-firme`
montre le logo de la firme (fermé et dans la liste). Les champs `<input list>`
perdent leur `datalist` native au profit de la même liste (logos pour
`propfirm-list`). Écrire un `<select>` normal suffit ; `data-natif` l'exclut.

### Verre liquide : cases à cocher, calendrier, horloge (`outils/design/v11.js` et `v11.css`)

Avec le style Apple, les cases prennent la forme de macOS (carré arrondi gris ; cochée, vert d'Apple et coche blanche).

Toutes les cases à cocher ont l'habit verre liquide (or quand cochées) en CSS
seul ; une case cachée pour un interrupteur maison reste cachée. Tous les champs
`type=date|month|time` gardent leur saisie au clavier mais ouvrent le calendrier,
la grille des mois ou l'horloge maison (`.jd-cal`, lundi en premier, « Aujourd'hui »,
« Effacer » si non requis, `min`/`max` respectés) : souris, doigt, clavier (Espace,
Alt+↓, F4 ; flèches, PageUp/PageDown, Entrée, Échap). La liste de choix (`.jd-cf-pop`)
partage la même matière. `data-natif` exclut un champ.

### Les messages de l'app (`outils/dialogue/alerte.js` et `alerte.css`)

Plus aucune boîte du navigateur pour un message : `window.alert` passe par
`jdAlerte(msg | {titre, texte, type:'ok'|'err'|'info', liste, apres, ok})` (deux boutons dont un libellé ne tient pas dans sa
moitié — « Refaire mon équation » — passent l'un sous l'autre, l'action en haut, comme une alerte d'iOS : `.jda-b.empile`), une plaque
de verre (icône ronde vert / rouge / dorée, titre, texte, bouton d'or « Compris »,
Entrée/Échap ferment), en file d'attente (une à la fois), au-dessus de tout (z-index 5000).
Ton lu dans un message brut : « ✓ » = c'est fait, « ⚠ » ou un mot d'échec = un souci ;
un premier paragraphe court devient le titre. Pour un nouveau message, appeler `jdAlerte`
avec un vrai titre. **Confirmations et questions** : `confirm`/`prompt` (bloquants) ne
s'utilisent plus — `await jdConfirmer({titre, texte, ok, annuler, danger})` → true/false (bouton
rouge et focus sur « Annuler » si `danger`), `await jdDemander({titre, texte, etiquette, valeur, ph,
long, max, requis, ok, danger})` → texte ou null ; la fonction appelante devient `async`. Cramer un
compte = une seule fenêtre (confirmation + raison, gardée sur le compte : `blownReason`). Seuls restent natifs ceux
de Before 30 et de l'import Notion (espace de Hichem, non modifié). Test : `popups.mjs` (et 390 844). Injecté par `python3 outils/comparateur/injecte.py`. Test : `csvdepot.mjs`.
**CSV Tradovate déposé** : sur la zone de capture d'une séance, il va au carnet de cette
séance (`shotFichier` → `tvFichier(l,i,null,true)` : une séance datée d'un autre jour garde
sa date, le relevé va à la sienne) ; ailleurs sur la fiche, au carnet (`tvEstCsv`, dépôt
sur `document`) ; hors de la fiche, un fichier lâché n'ouvre jamais le navigateur dessus.
Un fichier de plusieurs séances posé sur une séance n'est plus refusé : chacune va à sa
date (`tvImp.plusieurs`, dit dans l'aperçu). Un fichier illisible parmi d'autres : fenêtre
maison qui le nomme, les autres passent.
**Lecture du relevé** (`tvLire`) : séparateur deviné (virgule, point-virgule, tabulation, `|`),
BOM et UTF-16 tolérés, en-tête cherché sur 50 lignes, noms de colonnes ramenés à une clé
(`tvCle`, alias `TV_COLS` : « pnl », « P&L », « P/L », « Buy Price », « bought_timestamp »…),
nombres à l'américaine ou à la française (`tvNum`), heures sur 12 (AM/PM) et dates ISO
(`tvHorodate`). Un fichier refusé montre sa première ligne lue dans le message. Un export vide
(Tradovate n'écrit que « undefined » quand le compte a été cramé : il ne laisse plus télécharger
la journée) → fenêtre « Ce fichier est vide », qui le dit (séance à saisir à la main). Test : `tvformes.mjs`.
**Le barème des commissions vient du comparateur** (demande de l'utilisateur, 14 octobre 2026 : Alpha Futures, Funded
Futures Network et Phidias n'étaient pas au barème et retombaient sur 1,30 $ par contrat) : le CSV ne porte que le brut,
les frais sont les **commissions de la firme dans le comparateur** (Admin → Comparateur, « Commissions » : aller-retour
par contrat, frais de bourse compris), lues par `tvCommissions(f)` classe par classe et **contrat par contrat** — un prix
après un contrat vaut pour lui et ceux qui le précèdent sans prix (« ES, NQ, RTY — YM : $5.76 », « ZT, ZF : $3.32 »,
« QG ($2.52) »), une classe sans liste donne le contrat de son nom (« ZF (5-Year) ») ; une plage (« 6A–6S ») et l'EUREX
(en euros) ne se devinent pas. Standard et micro = la classe qui nomme le NQ et le MNQ, sinon d'après le nom de la classe
(« Contrats Standard / Micro » de TPT). Un trade paie le taux de sa racine (`sgRacine` : MNQZ6 → MNQ), sinon le standard
ou le micro (`tvTauxB`). `tvFirme(nom)` : la firme du comparateur (`cpfPfTrouver` ; une fiche de Firestore sans
commissions prend celles de `CPF_DEPART`), sinon **`TV_BAREME`**, gardé en secours et en mémoire (`tvFirmeAncienne`),
sinon le taux du carnet (`tv.frais`, 1,30 $). Les neuf firmes de l'ancien barème ont les mêmes taux pour le NQ et le MNQ.
La liste des firmes de la fiche (`#modal-propfirm`, `tvFirmeOptions`) est celle du comparateur (noms officiels) ; la
liste des champs à saisir (`#propfirm-list`) reçoit les firmes qui y manquent (`tvListeFirmes`, sans réécrire les
autres : les objectifs se rangent par firme d'après elle). Le détail de la séance et l'aperçu de l'import disent les taux
de ses contrats (`tvBaremeTxt` : « Barème Alpha Futures — $1.32 le MNQ, $4.78 le NQ »).
**Les séances suivent le barème** (`tvBaremeSuivre`, après chaque lecture du comparateur : `cpfCharger` pose `cpf.lu`
et émet `jd-cpf-charge` ; `enterApp` lance la lecture pour tous les membres) : chaque carnet retient les taux qui ont
écrit ses séances (`pd.tv.tx = {racine: taux}`, posé par `tvAppliquer` ; sans `tx`, ceux de l'ancien barème) ; quand
le comparateur dit autre chose, une séance dont le P&L est encore celui de ces taux est réécrite aux nouveaux (statut
compris) — une séance retouchée à la main ou aux frais corrigés (`fraisJour`) ne bouge pas, et rien ne s'écrit quand
rien ne change (écriture muette). Le calendrier compte ses trades gagnants au même barème. Test : `bareme.mjs` (et 390 844).

### La barre du haut : menu du compte et notifications (`outils/barre/`)
Avant eux, **la bascule Scalping · Swing** (`#jdm`, voir « Les deux modes : Scalping et Swing »). Recherche, cloche et photo sont **trois boutons ronds de 36 px** (34 sur mobile ; la recherche n'a plus
de champ « Rechercher… » ni ⌘K visible, bulle `data-tip`) ; le pseudo est en 14,5 px, photo 30 px (choix de
l'utilisateur). **La bande défilante** (`.v2-tick`, `bandeau()` de `v5.js`, styles `v5.css`, 36 px), refaite en **ruban de cotes** (choix de l'utilisateur : plus de pastilles encadrées) : le prolongement de la barre du haut : **aucune démarcation** (choix de l'utilisateur — ni filet entre la barre et la bande, ni filet sous la bande ; même matière que la barre, au repos comme une fois la page défilée `v2-defile`, l'ombre douce passe sous la bande ; règles en fin de bloc « barre haute » de `v6.css`), fenêtre `.v2-tick-f` (fondu aux bords) où tout défile. **Le net réel** est la première cote, dessinée comme les comptes (plus de bloc fixe à gauche, choix de l'utilisateur) : le taureau `#jd-seal` pour logo (`.v2-tk-seau`), **cerclé de vert ou de rouge selon le signe** (or s'il est nul), « Net réel » en blanc comme les autres noms, petite courbe du net cumulé (payouts − dépenses dans l'ordre des dates), ▲/▼ et montant **vert ou rouge selon le signe** ; un clic ouvre la comptabilité (`data-vue`). Puis les comptes actifs, **sans cadre** : logo rond de 22 px cerclé de la couleur de sa phase (`--ph` : or challenge, vert financé, violet live ; sans logo, un point), nom, petite courbe des 15 dernières séances (`.v2-tk-sp`), ▲/▼ et P&L vert / rouge, % ; un petit losange d'or sépare deux comptes ; au survol, nom en or et lueur. **Peu de comptes** (la bande tient dans l'écran) : elle part du bord droit, traverse jusqu'à sortir à gauche et revient par la droite (`tickRegler`, classe `entre`, `--tw` = largeur de la bande, recalculée au redimensionnement) ; sinon deux copies en boucle sans couture. 45 px/s, pause au survol.
**Mon profil** (`profilRendre`, styles en fin de `barre.css`) : fenêtre de 940 px — bandeau (photo 96 px avec
bouton appareil photo, nom, e-mail, badges : membre depuis, Google / e-mail, profil public / privé, Admin),
quatre chiffres cliquables (`profilChiffres` : comptes actifs, payouts, séances, challenges validés), sommaire
à gauche (`profilAller`, suit la lecture) et sections : Identité (+ « Voir ma page Communauté »), Adresse
e-mail (dernière connexion), Mot de passe, **Préférences** (fuseau du relevé Tradovate `profilFuseau` →
`sgChoisirFuseau`, animations `profilAnim` → `jdAnimations`), **Mes données** (copie JSON `profilExporter`,
Déconnexion). Mêmes identifiants qu'avant (`pf-pseudo`, `pf-mdp`… ; test `profil.mjs`).

La photo et le pseudo (`#hud-moi-b`) ouvrent au survol (souris) ou au clic un menu
`#hud-moi-pop` : « Mon profil » (`openSettings`) et « Déconnexion » (`moiSortir`).
La cloche (`#hud-notif`, **pastille rouge** = non lues : le rouge des badges d'Apple `#FF453A`, chiffre blanc — plus d'or,
choix de l'utilisateur ; `apple.mjs` l'exempte de la règle « le rouge ne dit qu'une perte ») ouvre `#hud-notif-pop` : demandes
d'abonnement (Accepter/Refuser), nouveaux abonnés, likes et commentaires sur mes
posts, signalements pour les admins — calculés depuis `public/`, `posts/`, `reports/`
(`notifRafraichir`, après la connexion puis toutes les 5 min) — et **les annonces économiques** ; l'état vit dans
`users/{uid}.notifs` (le premier relevé ne notifie rien).
**Au style d'Apple** (choix de l'utilisateur, 14 octobre 2026 : « comme sur Apple, regarde la librairie… que ça apparaisse sur
le côté en popup ») : une notification est une carte de verre (`notifItemHTML`, `ntfContenu`) — l'icône de l'app (le taureau
`#jd-seal` sur le carré noir des icônes d'app, `ntfLogo`) ou la photo du trader (son avatar à sa teinte, une silhouette grise
s'il n'a pas de profil public) avec le petit taureau en badge (`ntfIcone`), le titre en gras, l'heure à droite (« maintenant »,
« il y a 5 min »), le texte ; la croix en haut à gauche au survol (`notifRetirer`, toujours là au doigt). Le centre
(`.ntf-tete` « Notifications », « Tout effacer » en capsule) est un verre plus dense (94 %). **Les bulles** (`notifBulles` →
`notifBulle`, conteneur `#ntf-banc`, `role=region`, `aria-live`) : chaque nouvelle notification arrive sur le côté droit, sous la
barre et sa bande défilante (`--ntf-haut`), en glissant depuis le bord (la bannière de macOS ; au téléphone, sur toute la
largeur sous la barre, elle descend comme sur iOS) ; six secondes (`NTF_DUREE`, retenue au survol et au focus), un glissé vers la
droite (vers le haut au téléphone) ou sa croix la renvoie, un clic mène où elle dit ; trois au plus. Aucune bulle
(`notifBullesPossibles`) pendant le Mode Trading, l'équation, le monde, l'onboarding, la visite guidée, une fenêtre ouverte
(visible pour de bon : le centre d'ajout reste dans la page une fois fermé), ni quand le centre est ouvert — elles restent dans la
cloche ; ouvrir la cloche range les bulles. Une demande d'abonnement neuve arrive aussi en bulle (`notif.demVus`).
**Les annonces économiques** (demande de l'utilisateur : « ajouter les annonces, prévenir quand c'est le jour des news ») :
les annonces **américaines à fort impact** de Forex Factory (`/api/agenda`, relu au plus toutes les 30 min, `ntfAgenda`, ou le
cache du Mode Trading ; hors des semaines couvertes, les grandes dates de `MACRO_CAL` à 8 h 30 / 14 h de New York, `ntfNy`),
vérifiées toutes les 30 s (`notifAnnonces`) : **le jour même** (« Jour d'annonces », dès la première visite d'un jour de bourse
s'il reste une annonce au-delà du quart d'heure), **la veille au soir** dès 18 h (« Demain, jour d'annonces », le vendredi
« Lundi… ») et **un quart d'heure avant** chaque annonce (« Annonce à 14:30 », celles d'une même minute ensemble, « Dans N
min. » puis « C'est tombé. »), à l'heure de Paris (`ntfParis`) ; chacune une fois par compte (`notifs.nv` = {clé: instant},
nettoyé après dix jours) ; un clic ouvre le Mode Trading. **Mon profil → Préférences** : interrupteur « Annonces économiques »
(`profilNotifHTML`, `notifAnnoncesBascule` → `notifs.annonces = false`). Dans les tests, `base.mjs` sert un agenda vide par
défaut (sinon le secours MACRO_CAL poserait une bulle sur ce qu'un test clique) ; un test pose sa route. Test : `barre.mjs`
(et 390 844). Sources `barre.js` et
`barre.css`, injectées par `python3 outils/comparateur/injecte.py`. Ne pas mettre
« logout » dans un `onclick` de la barre (l'ancien thème vide ces boutons).
Les écritures de suivi (notifications vues, relevé) passent par `notifSauver` :
`window.jdSauverMuet` fait taire la pastille « Enregistré » des enveloppes de `saveUserData` (v3.js, v5.js).

### L'avatar par défaut

Sans photo, un membre a un avatar à **sa teinte** (`jdAvTeinte(uid)` / `jdAvStyle`, la même partout) :
dégradé profond, reflet, initiales blanches (`.jd-av`, `barre.css`) — barre du haut (`data-ini` sur
`.hud-stat`), menu du compte, Mon profil, Communauté (`sfAvatar`), admin (`adminAvatar`). Plus de disque doré.

### Le logo et le nom

Le symbole `#jd-seal` (webp 512 en `data:`, utilisé par la barre, le préchargeur, l'écran
d'accès, le bilan, l'onboarding) est le **taureau à cornes en or** choisi par l'utilisateur,
**sans aucune mention de sa source** (choix de l'utilisateur) ; favicon et apple-touch-icon en
PNG 180 (carré noir arrondi). Le nom s'écrit **MINOTOR TRADING** dans **la police d'Apple** (choix de l'utilisateur) : `--v-brand` de `v2.css` = `-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter…` — le vrai SF Pro sur Mac / iPhone / iPad, **Inter** ailleurs (chargée dans `#jd-polices` ; SF Pro ne peut pas être hébergée : licence Apple). Même pile pour `.au-mot` (`auth.css`) et la marque des certificats (`VC_MARQUE`, `certificat.js`). **Couleurs : MINOTOR en blanc** (dégradé blanc → ivoire), **TRADING et les filets en or** — pas tout en or (choix de l'utilisateur). MINOTOR en grand (600, espacé), TRADING en petites capitales espacées, lettres en `<i>`, centré entre deux filets d'or (`.au-sous`, `.au-vl-mq-s` du préchargeur). **Partout le même logo** (choix de l'utilisateur) : barre du haut, préchargeur (le nom sous la lentille de verre, `.au-vl-mq`), écran d'accès, onboarding (`.ob-marque`), bilan pour le comptable (`.cpb-marque`, TRADING lettre à lettre en `<em>` entre deux filets), certificats, et l'image de partage `og.png` — régénérée par `node outils/tests/og.mjs` (taureau `#jd-seal` lu dans `index.html`). Michroma reste chargée pour les titres des certificats (PAYOUT, CERTIFICAT). **Espacement des lettres** : la couche `v2zero` d'`injecte.py` le remet à zéro partout ; seul ce que déclarent `v2.css` et `outils/apple/apple.css` passe (couche `v2fort` : les titres serrés d'Apple, le jour de la page de calendrier `.ap-date` en capitales) — un espacement voulu ailleurs (bilan, accès) se déclare donc dans `v2.css` (ou `apple.css`). Logo de la barre : 44 px (36 px sur mobile), **sans filet entre le logo et le nom** (choix de l'utilisateur), animé comme sur l’écran d’accès (`.hud-halo` d’or qui tourne, `.hud-reflet` masqué par `--au-logo`, flottement `hudFlotte` ; rien en mouvement réduit). **La barre du haut ne garde que MINOTOR** (choix de l'utilisateur, 16 octobre 2026 : « enlève le texte trading et laisse juste minotor, bien centré par rapport au logo » ; `.hud-subtitle` caché), rogné à la hauteur de ses capitales (`text-box`) et centré au pixel sur l'encre du taureau (1 px plus bas sur ordinateur : ses cornes montent l'encre du logo ; 3 px de marge dedans, sinon le dégradé coupe le bas des O et des R).

### L'écran d'accès et le préchargeur (`outils/auth/`)

`auth.css` et `auth.js`, injectés par `python3 outils/comparateur/injecte.py`.
**Préchargeur** (`#boot-overlay.au-boot`, actif dès l'ouverture) : **« Verre liquide »**, la proposition C (choix de
l'utilisateur parmi cinq, 15 octobre 2026 : « je suis pas fan de l'animation, on peut faire beaucoup mieux et dans le style
d'Apple » puis « j'aime beaucoup le C » ; planche des cinq : l'artefact AGUsBJkczfo1VxdNoBym5U). Sur un fond noir franc, le nom
(`.au-vl-mq` : MINOTOR blanc, TRADING en or entre deux filets d'or, police d'Apple) sort du flou ; **une lentille de verre**
(`.au-vl-lens`, 140 px : reflet en haut, épaisseur sombre en bas, filet clair) paraît sur le M et le I, **glisse en grossissant
le nom** (dedans, la même scène grossie 1,34 fois, `.au-vl-mag`), puis **monte au-dessus** avec un léger rebond, et **le
taureau** (`--au-logo` en image) y paraît ; tant que le site se charge, **un filet de lumière fait le tour de l'arête** (un
tour en 7 s). Repères : nom à 0,04 s, lentille à 0,16 s, glissé de 0,24 à 1,08 s, montée de 1,02 à 1,6 s, taureau à 1,06 s.
**Rien d'autre que transform, opacity et filter ne bouge** (le navigateur joue tout hors du fil principal : l'intro reste
fluide pendant que la page de plusieurs Mo se charge) : la lentille vient de la gauche par deux enveloppes (`.au-vl-lx`
glisse, `.au-vl-ly` monte, chacune son rythme) et la scène grossie recule d'autant (`.au-vl-mx` / `.au-vl-my`, 1,34 fois le
chemin, même rythme) ; l'arête tourne en `rotate` — **jamais de propriété personnalisée animée** (un `@property` global
comme `--cx` casserait les autres modules), ni boucle image par image (plus de canvas ni de braises). Plus de message ni
de ligne de chargement : `#au-etat` (`role=status`) ne parle qu'au lecteur d'écran (« Chargement de ton espace… », puis
« Bienvenue »). `runBootSequence` le (re)lance (un élément qui réapparaît rejoue ses animations) ; `bootTerminer(fn)`
déclenche la sortie quand l'intro a joué (`AU_MIN` 1,7 s ; 0,2 s en mouvement réduit) : la lentille s'ouvre et se floute
(0,64 s), le nom s'efface (0,42 s), le fond noir s'efface de 0,22 à 0,84 s pendant que la vue se pose (`body.au-arrivee` :
`.view.active` de 0,985 à 1) ; `fn` est appelé à cet instant (l'écran d'accès apparaît alors) ; une fin demandée pendant
la sortie appelle `fn` tout de suite. Rangé (`hidden`) 0,9 s après. Filet à 12 s. Aucun son. Mouvement réduit : la lentille
posée avec le taureau, un fondu à l'arrivée et au départ. L'espacement des lettres du nom est déclaré aussi dans `v2.css`
(`.au-vl-mq-m` et ses lettres, `.au-vl-mq-s` et son `b`), sinon la couche `v2zero` l'effacerait. Le préfixe `au-v-` est
pris par la vitrine de l'écran d'accès : celui du préchargeur est `au-vl-`.
L'alpha du logo `#jd-seal` sert de masque à l'écran d'accès, à la barre et au mode boss (`--au-logo`, posé par un petit
script juste après le préchargeur).
`base.mjs` attend que le préchargeur ait fini avant de rendre la page aux tests.
**Écran d'accès** (`#login-overlay.au-acces`, `data-tab`) : à gauche la marque
(accroche avec « prop firms » en or ; vitrine `#au-vitrine` : carte de compte en verre
inclinée en 3D qui suit la souris `--vx/--vy`, anneau vers l'objectif, chiffres qui
défilent `auCompter`, jauge de drawdown, courbe ; trois pastilles à des profondeurs
différentes ; logos des firmes du comparateur qui défilent `auVitrine`), à
droite la carte de verre (onglets à pastille glissante, « Continuer avec Google »,
champs à icône, œil du mot de passe `auOeil`, jauge `auForce`, bouton d'or à roue
`authOccupe`). Une seule colonne sous 980 px. Les identifiants d'avant restent
(`login-email`, `doLogin`, `doSignup`, `doReset`, `switchAuthTab`…).
**Google** : `doGoogle` (`GoogleAuthProvider`, fenêtre puis redirection si bloquée,
`getRedirectResult` pour les erreurs) ; un profil vide prend le prénom et le nom du
compte Google (`enterApp`). À activer dans la console Firebase (Authentication →
Sign-in method → Google) avec les domaines autorisés.

### L'onboarding et la visite guidée (`outils/onboarding/`, `outils/tutoriel/`)

**L'onboarding** (`onboarding.js` et `onboarding.css`, préfixe `ob`, état `OB`) remplace l'ancien `#onb-overlay` :
`enterApp` → `startOnboarding()` → `obOuvrir()` pour un compte neuf (`data.onboarded` faux) ; un compte installé ne le
revoit jamais (`obOuvrir({force:true})` seulement pour un essai). Plein écran `#ob` (z-index 2300, `data-casse="non"`,
dialogue modal, l'app derrière `inert`, page figée `html.ob-actif`) ; sous le préchargeur il attend que celui-ci ait cédé
la place (`.attend`). Verre gris du site, marque comme partout (taureau, MINOTOR blanc, TRADING en or), or rare : seul
« Continuer » est en verre doré ; un choix s'éclaire en verre clair avec une coche verte, un interrupteur actif est vert plein.
**Le parcours** — une idée par écran, quatre chapitres en haut (barre de progression par chapitre, « Étape N sur M ») :
**Bienvenue** (le logo en verre, « Ton cockpit de trader de prop firms. », trois idées illustrées par les scènes de la visite,
« Commencer ») → **Toi** : *Comment on t'appelle ?* (pseudo vérifié comme dans Mon profil — 3 à 20 caractères sans accent —,
photo recadrée 256 / 96 px, prénom), *Comment tu trades ?* (expérience en quatre cartes à barres, style Scalping / Day trading /
Swing), *Ce que tu trades* (NQ, ES, YM, RTY, CL, GC avec leur micro, plateformes du comparateur avec logos, fuseau du relevé
Tradovate) → **Tes comptes** : *Où en es-tu ?* (seule étape exigée : « Je débute », « Je viens d'acheter », « J'ai déjà des
comptes » ; « Je débute » saute les deux suivantes), *Chez qui tu trades ?* (logos du comparateur, « dès $X », « Une autre »),
*Tes comptes* (une carte par firme choisie — elles suivent l'étape d'avant, `obSemer` : une firme cochée en revenant reçoit sa
carte, une firme décochée emporte sa carte encore vide, un compte rempli ou une carte retirée à la main ne bougent plus —, une
seule ouverte à la fois : phase Challenge / Financé / Live, formule et taille du
comparateur — `wcfReglages` remplit objectif, drawdown et son type, perte max, contrats, buffer, prix avec code —, « Ajuster »,
nombre de comptes identiques et « Les lier ensemble », achat en comptabilité ; en cours : date d'ouverture et « Déjà réalisé » ;
« Autre » = saisie à la main) → **Tes règles** (routine, session ou horaires à soi, clip size − / +, mental : les textes de
`DSC_BIBLIO`) → **Communauté** (public / privé, classement, « Comparer les séances », story) → **Récapitulatif** (« Modifier » /
« Compléter » par section, « Créer mon espace ») → **l'arrivée** (« Bienvenue à bord, pseudo. », comptes créés, règles,
achats, profil ; « Lancer la visite guidée » ou « Explorer par moi-même »). Sur grand écran, **l'aperçu** « Ton espace se
construit » suit chaque choix (`obApercu`). Tout se passe (« Plus tard » : l'étape n'est pas appliquée) sauf la situation ;
« Passer la configuration » (confirmation `jdConfirmer`) crée tout de suite ce qui est saisi. Clavier : Entrée continue (sur une
carte : la choisit, puis continue ; Espace bascule), Échap revient, ← → entre les étapes hors d'un champ, flèches dans un groupe
de choix ; ⌘K et les raccourcis attendent. Un redessin qui suit un clic attend sa fin (`obApresClic`). Un message d'erreur
(`.ob-msg`, « Compte n°2 : choisis sa formule. ») s'efface dès que ce qu'il nommait est réglé.
**Le brouillon** (`OB.s`, version `OB_V`) est gardé à chaque geste dans `localStorage` `jd-ob:<uid>` et dans
`users/{uid}.obBrouillon` (écriture muette) : on reprend à la même étape, choix intacts (« On reprend là où tu t'étais arrêté »,
« Recommencer »). **Les données écrites** (`obEcrire`, en partant des données déjà là — l'ancien `finishOnboarding` repartait
de zéro —, sur une copie posée d'un coup à la fin : une erreur en route ne laisse rien à moitié écrit) : `profil.prenom` / `photo` / `mini`,
`social.pseudo`, `social.tags` (style et contrats, s'ils sont vides), `social.prive` / `visible` / `cmp` / `story` ;
`setup = {instrument, clipSize, experience, styles, instruments, plateformes, firmes}`, `tvFuseau` ; les comptes (`ACC-NN-C` /
`-F`, forme de `createAccountFromWizard` : `cpf`, `rules`, `drawdown`, `ddType`, `dailyLoss`, `clipSize`, `buffer`, `live`, noms
par `assurerNoms`, « Déjà réalisé » = première séance « Reporté à la création du compte »), leurs achats dans
`accounting.expenses` (reliés par `lot`), les comptes identiques liés dans `data.liens` ; les règles dans `risk.regles` (comme
la Discipline les écrit : `{id, label, desc, accounts:[], jours:[]}`) et l'ancienne liste `data.rules` gardée d'accord ;
`hasChallenge`, `hasFunded`, `onboarded=true`, `onboardedAt` ; `mode` et `modes` d'après le style (`jdModesDeStyles` : Swing
seul → Swing, avec un style de la journée → les deux ; dit sous « Ton style » par `obModeNote` et à l'arrivée) et le mode
de chaque compte créé (`acc.mode` : `'swing'` pour qui ne fait que du swing, `'deux'` avec un style de la journée, rien sinon) ; le brouillon
effacé ; `socPublier()`. Règles passées : la Discipline garde ses règles de départ. Test : `onboarding.mjs`.

**La visite guidée** (`tutoriel.js` et `tutoriel.css`, préfixe `tu`, état `TU`) : `tuOuvrir()` — après l'onboarding
(« Lancer la visite guidée »), puis depuis **Mon profil → Préférences** (« Revoir la visite » / « Reprendre la visite »,
`profilVisiteHTML`), **la palette ⌘K** (« Visite guidée ») et **l'aide ?** (« Revoir la visite guidée », `v3.js`). Un projecteur :
`.tu-trou` (son ombre fait le voile, la découpe arrondie glisse d'une cible à l'autre, une grande cible n'en montre que le haut),
`.tu-lien` éclaire l'entrée du menu de la page montrée ; une bulle de verre (`.tu-bulle`, dialogue modal, focus gardé dedans,
l'app `inert`) avec une petite scène animée par étape (`tuIllu`, aussi utilisées par la bienvenue de l'onboarding), titre, texte,
progression, Précédent / Suivant, « Passer la visite ». Vingt et une étapes (`tuEtapes`) : bienvenue, le menu, Tableau de bord, Mes
comptes (puis une carte de compte, ou « Ajouter compte »), Ma journée (puis la Discipline), Ma progression (puis le calendrier),
Mon argent (puis la comptabilité), Prop firms (puis le comparateur), Communauté (l'entrée du menu, puis **le pupitre en direct** `#cm-seuil` de la vue ouverte : instruments sans montant et les quatre rubriques), la recherche ⌘K,
les notifications, le menu du compte, la bande défilante (ou ce qu'elle montrera), les raccourcis, la fin (« Ajouter mon premier
compte », « Poser l'équation du risque », « Ouvrir le comparateur », « Régler ma Discipline »). Elle ouvre la vue à montrer et
ramène à celle de départ (le menu replié le redevient). La vue montrée est posée tout de suite sous le voile (`tuPoser` termine
ses animations d'arrivée : sinon la cible, encore en train de glisser, serait cadrée trop haut, sous la bande défilante ;
`tuPosee` attend aussi celle qui ne démarre qu'après le défilement — l'apparition au défilement des cartes de comptes —, puis
`tuCadrer` recadre une cible qui finirait sous la bande) ; une
cible redessinée (un enregistrement) est reprise par le suivi ; sur un écran peu haut, la bulle d'une grande cible laisse son
illustration (`.compacte`) avant que le projecteur ne coupe la cible. Sur téléphone (< 760 px) le menu latéral s'ouvre pour les
étapes du menu et la bulle se pose en bas (sans son illustration si elle couperait la cible). Clavier : ← → (Entrée), Échap ; les raccourcis de l'app attendent. **`data.tutoriel`** =
`{v, etat ('en-cours' | 'interrompu' | 'plus-tard' | 'termine'), etape, vues, debut, maj, fin, n, rappel}` (écritures muettes) :
une visite interrompue reprend à son étape (« Reprendre · chapitre N/21 » ou « Recommencer ») ; une visite en pause ou remise à
plus tard se rappelle une fois, discrètement (`tuRappel`, appelé par `enterApp`). Test : `tutoriel.mjs`.

### La comptabilité (`outils/compta/compta.js` et `compta.css`)

Les vues `compta-global` et `compta-mensuel` n'ont plus qu'un hôte (`#cp-g`, `#cp-m`) dessiné par `cptaVue(kind)` (appelé par
`renderGlobal` / `renderMonthly`). **Réorganisée deux fois le 16 octobre 2026** : après le retour d'un client rapporté par
l'utilisateur (il ne comprenait pas comment rentrer ses dépenses d'avant ; « enlève la section mois par mois… mettre une vue dans
la comptabilité pour ça »), puis sur la planche « La comptabilité, réorganisée » (choix de l'utilisateur : « A, J1 et le bilan »,
« vasy je valide tes choix »). **Une seule page « Comptabilité »** (le menu n'a plus « Mois par mois » ; `switchView` allume
« Comptabilité » pour les deux vues, `navVue` ; la palette et l'aide disent « Comptabilité, mois par mois ») ; sous le titre,
**la barre** `.cp-barre` : **la vue** en sélecteur segmenté d'Apple (`.cp-vue`, `role=radiogroup` : **Vue d'ensemble · Mois par
mois · Journal**, `cpVue('g' | 'm' | 'j')`, ← → / Début / Fin et le focus qui suit, `cpVueTouche` ; au téléphone « Mois », sans
icônes : les trois tiennent sur une ligne) puis la période (Tout / 12 mois / années, et le mois venu de « Mois par mois ») ou le
mois (‹ « Octobre 2026 » `.cp-mois-l` › et « Ce mois-ci »). La vue d'ensemble et le journal partagent `#cp-g` (`CP.vue` = `g` |
`j`) : le menu et la palette ouvrent toujours la vue d'ensemble (`window.cpEntree`), un choix de la barre garde le journal
(`CP._garder`). En-tête : Bilan, Importer, + Dépense, + Payout (capsule teintée d'or).
- **La vue d'ensemble** (A), dans cet ordre : **« Ajoute tes dépenses passées »** (`cpPasseHTML`, avant le bilan) : la zone de
  dépôt « Dépose une capture de ton historique de commandes » (`label.cp-depot`, `cpPasseFichiers` → le centre d'ajout sur
  Factures, chaque achat devient une ligne), puis trois tuiles — « Depuis tes comptes Minotor » (le nombre de comptes sans ligne
  d'achat, `cpaComptesSansAchat`), « Colle un tableau », « Une par une » ; entier sur une comptabilité vide (avec « comment
  faire » en trois temps), en plus court tant que des comptes n'ont pas leur ligne d'achat ou qu'il y a moins de cinq dépenses,
  × le range (`cpPasseMasquer`, `CP.passeN` gardé dans `jd-cpta` : il revient quand un compte de plus manque) ; **le pupitre**
  (le bilan net et ses cinq instruments) ; puis **côte à côte** (`.cp-duo`, requête de conteneur `cpg`) **Par prop firm**
  (`.cp-duo-f`, une carte par firme : net, balance, ×ROI ; quatre puis « Voir les N autres » `cpFirmesTout` ; un clic ouvre **le
  journal de la firme**, `cpFirme`) et **Dernières opérations** (`.cp-duo-o`, `cpOpsHTML` : les six plus récentes, dépenses et
  payouts mêlés, en lignes du journal — une dépense « −$149.00 » —, « et N autres opérations sur cette période », « Tout le
  journal » ; un clic ouvre la feuille par-dessus la page) ; enfin le graphique (« Mois après mois » ; « Jour par jour » pour un
  mois). Au téléphone, les opérations passent avant les firmes, qui défilent en largeur (toutes).
- **Mois par mois** : le rail des mois (une colonne par mois, payouts en haut, dépenses en bas, clic = mois), le pupitre du mois
  (et l'écart avec le mois d'avant), ses prop firms et **« Ce mois-ci »** (huit opérations ; « Tout le mois dans le journal » →
  `cpJournalMois`), le graphique jour par jour (`renderMonthChart(exp, pay, mois, hôte)` d'`index.html`, aussi pour un mois choisi
  dans la vue d'ensemble).
- **Le journal** (J1, façon Wallet : les transactions de l'Apple Card ; `cpJournalPageHTML`, `cpJournal('g')`) : la barre
  (Dépenses / Payouts en sélecteur segmenté avec leur nombre `cpOnglet`, la recherche `cpChercher` qui garde la main — firme,
  compte et son nom, note, date, montant —, « Toutes les firmes » qui ouvre la liste des firmes de la période `cpjFirmeMenu` —
  logos, nombre de lignes ; flèches, Entrée, Échap — et la croix du filtre, CSV `cpCsv`), le sommaire (« 68 dépenses ·
  $9,882.00 · toutes périodes »), puis **une ligne par opération** (`cpjLigneHTML`, un `button.cpj-r` : le logo de la firme, ce
  que c'est — le libellé, ou « Payout · compte » —, dessous le compte et la date, le statut en pastille, le montant à droite — un
  payout en vert, le demandé dessous —, un chevron), **rangées par mois avec leur total** (`.cpj-mb` : « Août 2026 · 3 dépenses ·
  $397.00 »), 25 puis « Afficher 25 de plus » / « Tout afficher » (`cpPlus`). **Un lot** (les achats d'un même lot, ou
  identiques et côte à côte : `cpGroupeCle` → `cpjUnites`, clé `cpLotCle`, `CP_LOTS`) tient en une ligne « ×N » (« 5 comptes ·
  22 sept. », « $149.00 chacun », ses issues en pastilles `cpjPointsHTML`). **Plus aucun champ encadré** : un clic ouvre **la
  feuille « Modifier »** — sur un grand écran dans la colonne de droite du journal (`#cpj-cote`, collée sous la barre, sa hauteur
  suit l'écran `cpjHauteur` ; la ligne choisie s'éclaire, `cpjMarquer` ; sans ligne choisie : « Choisis une opération »),
  ailleurs par-dessus la page (`#cpj-ov`, `role=dialog`, Tab gardé dedans ; au téléphone, une feuille qui monte du bas) ; elle
  passe de l'une à l'autre quand l'écran change de taille. Vide, le journal dit quoi faire (`.cp-j-vide` : « Aucune dépense sur
  cette période », « + Dépense » et « Importer une capture » ; « Aucun payout… » ; une recherche sans résultat : « Effacer la
  recherche » `cpEffacerQ`, « Retirer le filtre »).
- **La feuille** (`cpjOuvrir(t, id)`, `t` = `exp` | `pay` | `lot` ; état `CPJ`) : en tête le logo, le titre, « Dépense du 5 août
  2026 » et × ; des groupes des Réglages d'iOS (`cpjLi` : tuile grise, libellé, champ à droite ; `cpjIn`) — une dépense : Date,
  Prop firm (son logo suit la saisie), Compte, Prix, Libellé, puis **Statut** (`cpjStatutLi` : lu sur le compte — un clic ouvre
  sa fiche, `cpjFiche` —, ou choisi à la main dans le menu de l'issue `cpStatutMenu`, qui propose aussi de relier la ligne à un
  compte suivi, `cpRelier`) et « Fait partie d'un lot de N achats » ; un payout : Date, Prop firm, Compte (« Payout groupé · … »),
  Reçu, Demandé (l'estimation du profit split en indice, « auto »), Profit split, Frais (demandé − reçu, qui suit la saisie,
  `cpjFrais`), Commentaire ; un lot : le prix de chaque achat, le total, ses N dépenses (chacune ouvre sa feuille, ‹ revient au
  lot, `cpjRetour`), « Supprimer le lot ». **On règle une copie** (`CPJ.d`, champs `CPJ_CH`) ; « Enregistrer » (allumé dès qu'un
  champ change ; ⌘ / Ctrl + Entrée) applique tout d'un coup par **`rowAppliquer(kind, id, champ, valeur)`** d'`index.html` (ce
  que faisait `editRow`, conséquences comprises : le demandé estimé, le reçu saisi, le compte financé qui gagne ou perd le
  payout…), puis `persist()` et `afterRowChange()` ; fermer avec des changements (×, Échap, un clic à côté, une autre ligne) →
  `jdConfirmer` (« Abandonner les changements ? ») ; « Supprimer » → `jdConfirmer` puis `delRow` ; le statut agit tout de suite,
  comme avant. Une synchro ou un enregistrement redessine la feuille ouverte sans perdre ce qui est tapé (`cpjMaj`) ; passer à une
  autre vue range la feuille de la colonne (ses changements l'attendent au retour du journal), elle ne ressurgit jamais par-dessus
  la page. **Jamais d'identifiant de compte à l'écran** : une ligne qui garde l'identifiant d'un compte suivi (« APE-18-C », d'un
  ancien import) montre son nom (`cpjCompte`, aussi dans le CSV et dans le champ Compte de la feuille : laissé tel quel, la ligne
  ne change pas ; une saisie écrit ce qui est tapé).
**Bilan net** (net, « pour 1 $ investi », barres encaissé / dépensé, état de rentabilité, petite courbe du net cumulé), cinq
instruments (payouts reçus, dépenses, pour 1 $ investi, **réussite** lue sur les comptes eux-mêmes quand la ligne d'achat les
nomme — validé, cramé, en cours, financé payé — sinon sur le statut choisi, part des firmes = demandé − reçu), le graphique
`renderMoneyChart`. Le CSV (`cpCsv`, « ; ») : ce que montre le journal (onglet, période, firme, recherche). Une dépense
« Activation… » n'est pas un compte acheté (`cpAchat`). État dans `CP` (période et onglets gardés dans `localStorage` `jd-cpta` ;
la vue, non). Les chiffres montent à l'arrivée (`window.cpEntree` posé par `switchView`). Injecté par `python3
outils/comparateur/injecte.py`. Tests : `compta.mjs` (1440 900, 390 844, 360 740), `cpstatut.mjs`, `payreg.mjs`, `paygrp.mjs`,
`cpapay.mjs`, `cpaj.mjs`.
**Au style d'Apple** (choix de l'utilisateur, 13 octobre 2026 : « le vert n'est pas une couleur d'accent ! le vert doit être représenté que pour du gain ou positif ») : le bilan et les tuiles ne font qu'**un pupitre** `.cp-salle` (`.cp-hero`, ton `pos` / `neg` / `nul` / `vide`) dans **le verre sombre du site** (`--lg-*`) — plus de point « en direct », de sol, de halo ni de faisceau ; seul **le mot géant** reste (« Bilan », l'année, « 12 mois » ou le mois, `.cp-s-mot`, le seul de la page). À gauche le net en grand (`.cp-net`, qui compte : vert en gain, rouge en perte, orange à l'équilibre), l'écart avec le mois d'avant en capsule grise (`.cp-cmp`, texte vert / rouge), « pour 1 $ investi », Encaissé / Dépensé en **pistes d'Apple** (`cpPiste` → `apProg` : capsule opaque #2C2C2E, part pleine), l'état de rentabilité en capsule grise (`.cp-etat` : seul son texte est vert, rouge ou orange) ; à droite **la courbe du net cumulé** façon Bourse (`cpSeries` → `cpCourbeHTML` : trait plein vert / rouge selon le net, ligne de zéro en filet plein, ni aire ni point au bout — les points ne servent qu'au viseur gris `.cp-c-x` et à la bulle `.cp-c-tip`) et **le code-barres** (`cpCodeHTML` : barres pleines, payouts au-dessus de zéro, dépenses en dessous ; survol = le point de la courbe ; clic en vue globale = ce mois dans « Mois par mois »). Cinq instruments sans cadre (`data-carre`), icônes en tuiles grises au symbole blanc : payouts reçus et dépenses (12 dernières colonnes en mini-barres pleines `.cp-mb`, **chacune à sa propre échelle**, un mois vide en petit trait gris), **pour 1 $ investi** (piste : la part de tes frais que les payouts couvrent, pleine une fois rentabilisé), **réussite** (`cpAnneau` → l'anneau d'Activité `apAnneau` en deux parts : évaluations validées en vert, cramées en rouge, le taux en blanc au centre), part des firmes (piste du reçu sur le demandé). **Par prop firm** (`.cp-f`) : carte de verre **sans liseré, lueur, rang en filigrane ni inclinaison** — logo, comptes · payouts, ×ROI et % validés / payés en pastilles grises, net en grand vert / rouge qui compte, **balance** `.cp-f-bal` en barres pleines (dépensé en rouge vers la gauche, reçu en vert vers la droite, depuis un axe central). Rail des mois de « Mois par mois » : barres pleines, mois choisi au pouce gris, le mois en cours marqué d'un petit point gris. Graphique `renderMoneyChart` : réticule gris, sans halo. **Le journal** : la liste groupée d'iOS (`.cpj-g` : lignes de 62 px séparées d'un filet, le logo tel quel) ; onglets en sélecteur segmenté, recherche en capsule au symbole loupe ; le statut d'une ligne en capsule grise au symbole façon SF Symbols (`.cpj-st`, `CP_SF`, `cpEtatIco` : horloge, coche, flamme, dollar ; le lien au compte en blanc) — seul le texte dit l'issue : vert pour Validé et Payé ×N, rouge pour Cramé, gris pour En cours et À préciser ; le montant d'un payout en vert, d'une dépense en blanc ; le menu du statut et celui des firmes en verre, coche blanche ; **la feuille** : le verre épais d'Apple, « Enregistrer » en capsule teintée d'or (la seule action principale), « Supprimer » en capsule teintée de rouge (exemptée dans `apple.mjs`, comme les autres boutons qui détruisent). `cpLier` ne relie plus que la courbe et les barres (plus de halo qui suit la souris ni de carte qui s'incline). **Animations** (`cpAnimer`, à l'arrivée, au changement de période ou de mois — pas quand on filtre une firme ou qu'on cherche) : mot qui se resserre, courbe qui se trace, barres et pistes qui poussent, anneau qui se dessine, chiffres qui comptent, instruments, firmes et lignes du journal en cascade ; changer de mois tourne la page (`cp-glisse-d/g`). Rien en mouvement réduit.
**Le centre d'ajout** (`outils/compta/ajout.js` et `ajout.css`, `cpaOuvrir(onglet, kind, mode)`) :
boutons « Importer », « + Dépense » et « + Payout » de l'en-tête. Deux modes (`CPA.mode`, bascule Dépenses / Payouts dans l'en-tête de la
fenêtre). Au style d'Apple (choix de l'utilisateur, 13 octobre 2026) : la bascule Dépenses / Payouts (`.cpa-mode`), les onglets et les choix (`.cpa-seg`) sont des sélecteurs segmentés d'Apple (piste grise, pouce #5C5C61 — ni rouge ni vert) ; firmes en tuiles à logo (anneau gris quand elle est choisie), comptes, groupes, types et quantités en pastilles grises (pouce gris une fois cochées), coche et lien en symboles blancs (`jdSF`) ; récapitulatif du bas (`.cpa-recap`) en verre flouté de barre d'outils ; un montant n'est vert (payout) ou rouge (dépense) que s'il n'est pas nul ; l'orange pour ce qui manque (`.cpa-manque`, fichier illisible) ; zone de dépôt en pointillés neutres, lignes du lot sur remplissage gris, le « + » d'une ligne en bouton de verre (`.cpa-rond`), le message de fin en capsule de verre ; « Chaque mois » au symbole `arrow_2_circlepath` (clé `cycle` de `CPA_ICO` : `rep` est traduit en « divide » par `apple-icones.js`). L'or ne reste qu'à « Enregistrer » (`.cp-btn.cp-or`). **Payouts** : saisie rapide (logos, comptes financés/Live de la firme en
pastilles — `cpaComptesFinances` —, date, **demandé** ou **reçu** : l'autre se calcule avec
`splitDefaut` ; la ligne garde le demandé saisi et sort du compte par
`cptaLigneVersCompte`), reçus & certificats, tableau collé ; pas d'onglet « Depuis mes
comptes ». **Plusieurs comptes** : les pastilles se cochent (`CPA.p.comptes`, noms),
un groupe linké se coche d'un clic (`cpaGroupes`, `cpaPGroupe` → « Montant global du
groupe » par défaut) ; « Même montant pour chaque compte » ou « Montant global »
réparti à parts égales (`CPA.p.rep`, `cpaPParts`) ; une ligne de lot par compte.
**Profit split** saisissable (`CPA.p.split`, sinon `cpaSplit` du comparateur, compte
par compte) : avec un reçu seul, il suit la ligne (`row.split`).
**Payout groupé** (choix de l'utilisateur) : plusieurs comptes cochés = **un seul** payout au lot
et **une seule ligne** en comptabilité (« Payout groupé · nom du groupe », sinon « N comptes » ;
`row.comptes` = noms, `row.groupe` = id du groupe linké). Chaque compte en reçoit sa part
(`cptaGroupeVersComptes` : reçu partagé à parts égales `cptaPart`, demandé de chacun selon son
profit split, ou le demandé saisi partagé ; retraits `groupe:true`, liés par `cpta`, tous
recréés à chaque modification ; `cptaLiensDe` = tous les liens d'une ligne). Le journal le dit
(« N comptes » sous le titre, « Payout groupé · … » dans la feuille) ; changer le compte de la ligne la rend simple ;
la supprimer retire toutes les parts ; sur la fiche, une part s'affiche « Payout groupé » et ne
se retire pas seule (fenêtre qui renvoie au registre). Test : `paygrp.mjs`. **Plus de cases « Validé / Payout »** : un **statut** (`cpjEtat` ; `cpStatutHTML` dans l'ancien thème) — pastille lue
sur le compte que la ligne nomme (`cpIssue` : En cours, Validé, Cramé, **Payé ×N** avec le
nombre et le total des payouts du financé ; lien vers la fiche), ou choisie à la main pour un
ancien compte non suivi (`cpStatutMenu`, champ `statut`, validated/paidOut gardés d'accord),
« À préciser » sinon (hors du taux de réussite) ; le menu propose aussi de **relier** la ligne
à un compte suivi de la même firme sans ligne d'achat (`cpRelier`). Test : `cpstatut.mjs`.
Le commentaire d'une dépense titre sa ligne du journal (son libellé) et son lot ; il reste dans la recherche.
Test : `cpapay.mjs`. Tout arrive dans un **lot** (`CPA.lot`, à droite) qu'on relit, corrige
(crayon), puis « Enregistrer » ; un doublon probable (même jour, montant, firme, ou n°
de facture) arrive décoché. Quatre onglets : **Saisie rapide** (logos du comparateur,
formule, taille avec prix à code, type, quantité ×N, « Chaque mois » jusqu'à un mois),
**Factures & reçus** (PDF par pdf.js 3.11.174 de cdnjs ; photos, captures et PDF scannés lus par PaddleOCR dans un
worker, Tesseract.js en secours — voir « La lecture des captures » plus bas ; `.txt`/`.eml` ; texte d'un mail
collé — `cpaAnalyser` trouve firme, total, date, taille, quantité, type, n° ; en € →
converti au taux (`cpaTaux` → `jdTaux`) ; tout reste dans le navigateur ; les factures vont au
coffre-fort avec `doc:'facture'`, hors « Montant justifié » ; **un historique donne une ligne par achat** (retour d'un
client, 16 octobre 2026 : « sur le screen, ça ne capte qu'un compte alors qu'il y en avait une dizaine » — l'analyse ne
gardait qu'un achat par fichier, et parfois un faux montant : l'année de « Oct 6, 2026 $129.00 », un n° de commande, le salaire
d'un relevé) : `cpaAnalyserTout` → `cpaHistorique` lit chaque ligne qui a sa date et son montant (ou deux lignes voisines, les
cartes d'une appli de téléphone, au même décalage pour toutes) ; une ligne échouée, refusée, annulée ou remboursée est écartée
et dite (`CPA_PAS_PAYE`) ; un relevé de banque (plusieurs firmes, ou des débits et des crédits) ne garde que les lignes d'une
prop firm, ses débits pour des dépenses, ses crédits pour des payouts ; une facture seule (dates et montants sur des lignes
différentes) reste une facture. Les montants (`cpaMontantsSignes`, signés) : le $ après un nombre ne vaut que s'il n'ouvre pas
le montant suivant, une taille de compte n'est pas un prix. Les lignes lues dans une image sont remises à leur hauteur (`cpaOcrLignes`,
`cpaRangees` : une table lue en colonnes redevient une ligne par achat) ; un PDF de même (`cpaPdfLignes`, 12 pages). Dans le lot (`cpaPousserTout`), les
lignes d'un fichier gardent l'ordre de la capture (« · 3/8 »), ne sont jamais « déjà dans le lot » entre elles (`lect`), le
fichier ne rejoint le coffre-fort qu'une fois ; la liste des fichiers lus dit « 8 achats lus · $1,185 · 2 écartées (1 échoué, 1
remboursé) », et quand la firme ne se lit pas (son logo) demande « Ces 3 lignes viennent de quelle prop firm ? » avec les logos
(`cpaFirmeLecture` : un clic pour toutes) ; réimportée, une capture arrive décochée (« déjà enregistrée »). Test : `cpahisto.mjs`
(captures fabriquées par `node factices/fabrique.mjs` : historique sombre, factures claires, relevé de banque, téléphone)) ;
une page copiée telle quelle, chaque champ sur sa ligne (un tableau fait de blocs, une carte d'appli), se lit aussi fiche par
fiche (étape 3 de `cpaHistorique` : une fiche commence à une date seule, ou au n° de commande juste avant, et prend son
premier montant qui n'est pas un total), **Coller un tableau** (`cpaTableau` : Excel, Sheets, Notion, CSV, Markdown ; chaque
en-tête à une seule clé, la première qui va — `CPA_TAB_COLS` : « Date paid » est une date, « Nombre » une quantité,
« Sous-total » ou « TVA » jamais le prix —, sinon le contenu ; la colonne **Statut** écarte ce qui n'a pas été payé, la colonne
**Produit** donne le libellé, la taille et le type, un **n° de commande** va au commentaire ; un montant en euros au taux de
Minotor `cpaTaux`, un débit en positif ; l'ordre jour / mois lu dans la colonne (un « 13 » en second = mois / jour) ou la
langue des en-têtes ; la prop firm qui manque se lit dans la ligne, sinon se choisit d'un clic pour toutes, dans l'onglet
même (`cpaLusHTML`, les lectures marquées `tab`) ; un texte sans colonnes — moins de trois cellules par virgule, des lignes
inégales — n'est pas un tableau : il passe par la lecture d'un historique, `{texte:true}`) et
**Depuis mes comptes** (`cpaComptesSansAchat` : comptes sans ligne d'achat, au prix du
comparateur ; aussi la tuile « Depuis tes comptes Minotor » du panneau des dépenses passées). Un achat ×N donne N lignes
reliées par `lot` ; le journal montre un lot (ou des achats identiques : `cpGroupeCle`)
en une ligne « ×N », dont la feuille règle le prix commun, ouvre chaque achat et supprime le lot. Glisser des fichiers sur la page ouvre l'onglet
Factures. Test : `cpaj.mjs` (factures factices dans `outils/tests/factices/`, CDN
servis par curl ; et 390 844).

**La lecture des captures** (demande de l'utilisateur, 19 octobre 2026 : « la lecture de capture d'écran ne fonctionne
toujours pas… c'est pas professionnel de proposer un outil qui ne fonctionne pas ») : sur 22 vraies formes de captures, l'ancienne
lecture (Tesseract.js et la lecture d'avant) se trompait surtout dans la lecture du texte reconnu, et Tesseract sur les images
abîmées (photo d'un écran, capture minuscule, JPEG de WhatsApp). Refaite des deux côtés :
- **Le moteur : PaddleOCR** (PaddleOCR.js 0.4.2, Apache-2.0 ; le meilleur des moteurs libres essayés sur le banc) dans un worker de
  module, `ocr/1/lecteur.mjs`, servi par Vercel avec ses fichiers : `ort-wasm-simd-threaded.wasm` (ONNX Runtime Web 1.30.0, en
  WebAssembly seul), les modèles `PP-OCRv6_tiny_det.tar` (les lignes) et `latin_PP-OCRv5_mobile_rec.tar` (le texte), `manifeste.json`
  (la barre de préparation) et `LICENCE.txt`. ~34 Mo la première fois, puis gardés dans le cache du navigateur (Cache API
  `minotor-ocr-1`, et `vercel.json` les sert en cache pour de bon, le `.mjs` en `text/javascript`) ; tout reste dans le
  navigateur. **Fabriqué par** `cd outils/ocr && npm install && node fabrique.mjs` (`lecteur.mjs` et `cadre.mjs` d'ici — le
  cadre donne à OpenCV.js, dans le worker, un `document` et des canevas `OffscreenCanvas` —, esbuild, les modèles téléchargés chez
  PaddlePaddle et vérifiés par leur SHA-256, cache dans `outils/ocr/.cache/`, hors git). Changer un fichier = une nouvelle
  version (`VERSION` de `fabrique.mjs` et `CPA_OCR_DIR` d'`ajout.js`) ; le worker efface les caches des versions d'avant.
- `cpaOcr` : PaddleOCR quand le navigateur le peut (`cpaPaddlePossible` : Worker, OffscreenCanvas, createImageBitmap, WebAssembly
  SIMD ; `cpaPaddleLire`, protocole `lire` → `etat` / `fini` / `erreur`), la préparation dite en % (« Préparation du lecteur ·
  42 % ») ; sinon, ou si le worker échoue ou se tait 120 s (`cpaPaddleArret`, `CPA.pwKo`), Tesseract.js 5.1.1 de jsdelivr
  (`cpaOcrTesseract`, image préparée par `cpaOcrPrep`). Une photo HEIC que le navigateur n'ouvre pas le dit (`cpaBitmap` :
  « exporte-la en JPEG ou fais une capture d'écran »). Une capture très haute (défilée sur un téléphone, plus de 2,4 fois sa
  largeur) est lue par tranches qui se chevauchent (`cpaPaddleImage` : une ligne coupée au bord d'une tranche et les doublons
  écartés).
- **La lecture** (`cpaHistorique`, `cpaDates`, `cpaMontantsSignes`), ce qu'elle sait de plus : les dates sans année (« 3 oct. »,
  « Oct 3 ») et relatives (« Aujourd'hui », « Hier », « il y a 2 jours », même un peu mal reconnues, `cpaRelatif`), les jours en
  en-tête au-dessus de leurs lignes (« Lundi 13 octobre », `cpaJourSemaine`) ; les montants sans symbole quand la capture n'en
  montre aucun (en euros si elle dit €) ; les colonnes Débit / Crédit d'un relevé (le signe d'un montant par sa colonne,
  `CPA_COL_DEB` / `CPA_COL_CRE` de `cpaRangees`) et sa colonne de solde, laissée de côté ; deux devises sur une ligne (le dollar
  gardé, l'autre en note « payé … ») ; les cartes côte à côte ; un bloc « Total » quand c'est son seul montant ; le statut écrit
  sous la ligne (« Remboursé ») ; le jour et le mois séparés de PayPal ; un montant seul sur sa ligne rattaché au nom au-dessus.
- **Les applis de banque** (retour de l'utilisateur, même jour, capture à l'appui : une image WhatsApp lue, « Aucun achat de prop
  firm trouvé · 3 écartées (3 pas une prop firm) ») : le nom du marchand sur sa propre ligne, au-dessus de la date et du montant
  (N26 : le nom, « Mastercard · 3 oct. », le montant ; une banque : le nom en titre, puis « 03/10/2026 −167,00 $ ») — une opération
  sans nom (`cpaNom` : rien ne reste une fois retirés la carte, le paiement, le statut, le jour, `CPA_GENERIQUE`) prend la ligne libre
  juste au-dessus d'elle (celle d'en dessous seulement quand aucune ne marche au-dessus : une capture coupée en haut ne décale pas
  tout) ; « Oct 3, 14:32 » sous le nom et le montant débité (Revolut) rejoint sa ligne ; « 03/10 » sans année (« CARTE 03/10 … ») ;
  les libellés de banque (`cpaFirmeTexte` : le site sans son extension — « DAYTRADERS », « THE5ERS » —, le début d'un nom long que
  la banque a coupé — « FUNDED FUTURES NETW », « MYFUNDEDFUT », « TAKE PROFIT TRAD » —, l'intermédiaire collé devant — « PADDLE.NET*
  APEXTRAD » —, des alias de plus). **Un relevé** (seules ses lignes de prop firm restent) = deux firmes ou plus, ou des montants
  signés dont une ligne nomme une firme ; des montants signés **sans aucune firme sur les lignes** (la page d'une firme, son nom dans
  le logo ; un libellé qui ne se lit pas) ne sont plus un relevé : les lignes restent et prennent la firme de l'en-tête, sinon elle
  se choisit d'un clic ; le sens d'un montant signé compte toujours (un crédit n'est pas une dépense). **Ce qui est écarté se voit**
  (`cpaEcartHTML` : « Voir les N lignes écartées » sous la lecture du fichier, `aria-expanded`, chaque ligne lue et sa raison) et
  **s'ajoute quand même** (`cpaEcAjouter` : la ligne rejoint le lot, « Dans le lot », sa prop firm se demande ; « Les N ajouter au
  lot ») : une lecture qui se trompe ne laisse jamais rien d'irrécupérable.
- Test : `cpaocr.mjs` (1440 900 ; le banc `outils/tests/factices/banc/`, 27 captures fabriquées par `node factices/banc/fabrique.mjs`
  — `node factices/banc/fabrique.mjs W X` pour n'en refaire que quelques-unes — avec leur `attendu.json` — historiques de commandes
  clairs et sombres, factures, Stripe, WooCommerce, PayPal, Revolut (en-têtes de jour, ou « Oct 3, 14:32 » sous le nom), Gmail, des
  banques (à Débit / Crédit, N26 et le nom au-dessus de la date par WhatsApp, une banque française au téléphone et ses libellés en
  majuscules), la page d'une firme dont le nom n'est que dans le logo, cartes, téléphone, JPEG de WhatsApp, photo d'un écran, capture
  minuscule, écran entier, capture défilée d'iPhone de 1 170 × 7 668 — : chaque ligne à sa date, à son montant et à sa firme, rien en
  trop, 121 sur 121 ; `cpahisto.mjs` y ajoute dix applis de banque en texte et « Ajouter quand même » ;
  la lecture seule, sur des lignes données ; l'avancement ; la lecture par tranches ; aucune tâche longue ; le cache ; la photo
  HEIC ; Tesseract en secours, le worker absent). Avec Tesseract et la même lecture, ~94 % des lignes.

**Le bilan pour le comptable** (`outils/compta/bilan.js` et `bilan.css`, bouton « Bilan » de l'en-tête, `cpbOuvrir`), **au style
d'Apple** (choix de l'utilisateur, 16 octobre 2026, sur la planche de la comptabilité : « le bilan tel que montré » ; plus de bandeau
noir, de filets d'or, de cartes à liseré ni de Cinzel — ne pas y revenir). **La fenêtre** (`#cpb`, `role=dialog`, focus gardé dedans,
Échap la ferme et rend le focus au bouton « Bilan », `data-lx="non"`) : à gauche les listes des Réglages d'iOS (`.cpb-gr`,
`.cpb-li`, tuile grise `.cpb-tu`) — la période en sélecteur segmenté (`.cpb-seg`, `role=radiogroup` : les années, 12 mois, Tout,
Choisir — de tel mois à tel mois, `cpbPeriode`, ← → / Début / Fin, `cpbSegTouche`), « Sur le document » (Nom, Taux 1 € = … $ —
par défaut `B30_TAUX_DEFAUT`, « Un seul taux, indicatif… »), les six sections en interrupteurs d'iOS (`button.cpb-sec[role=switch]`
et son `.cpa-int[aria-checked]`, vert d'Apple quand c'est activé, `cpbSection`), la note ; en bas « Lignes en CSV » (capsule de
verre) et « Enregistrer en PDF » (capsule teintée d'or, la seule action principale ; « choisis Enregistrer au format PDF » dans sa
bulle et pour un lecteur d'écran). À droite **l'aperçu : de vraies pages A4** (794 × 1123 px) l'une sous l'autre, à la largeur de
la colonne (`cpbEchelle` → `--cpb-k`, une mise à l'échelle par `transform` dans une enveloppe `.cpb-pgw` : un `zoom` recomposait le
texte autrement que la mesure, et une ligne se cachait en bas d'une page au téléphone), avec en haut **« Page N sur M » ‹ ›**
(`.cpb-pgr`, `cpbPage`, le numéro suit la lecture — `cpbSuivre`, IntersectionObserver) et × (opaque : il passe sur le papier).
Le nom se tape et se lit tout de suite dans l'en-tête ; la page se recompose quand on s'arrête (`cpbApercuBientot`). **Le document,
page par page** (`cpbPieces` → `cpbMesurer` → `cpbPaginer` : chaque morceau mesuré hors de l'écran, `.cpb-mesure`) : un titre
n'est jamais seul en bas d'une page (il part avec le début de ce qui le suit), un tableau se coupe entre deux lignes (jamais moins
de deux en bas d'une page ni une seule en haut de la suivante, ses en-têtes repris, « Détail des dépenses · suite » `.cpb-suite`,
le total avec la dernière ligne), et le pied de chaque page dit « page N sur M ». Sur papier blanc (`.cpb-doc`, police d'Apple
`-apple-system` / Inter ; `.cpb-doc` reste hors de la police imposée par `apple.css`) : **l'icône de l'app** (le taureau `#jd-seal`
sur son carré noir), la marque (MINOTOR espacé, TRADING en or réparti lettre à lettre entre deux filets — l'espacement déclaré dans
`v2.css`, sinon la couche `v2zero` l'efface), la période en grand (« Année 2026 », du … au …) ; établi pour (le nom, l'e-mail du
compte), établi le, la devise et le taux ; **la synthèse** sur un panneau gris (résultat net en grand, payouts reçus, dépenses, en
$ et en €), « Pour 1 $ dépensé » en piste pleine, demandé / part des firmes / comptes en tableau léger ; mois par mois (barres pleines
vertes et rouges aux coins du haut arrondis, `cpbGrapheHTML`, puis le tableau et son total), par prop firm (logo sur une tuile
sombre, net vert ou rouge signé), dépenses par nature (`cpbNature` d'après le libellé, la part en piste grise), détail des dépenses
et des payouts (le compte par son nom, `cpbCompte` → `cpjCompte` ; un payout groupé nomme ses comptes), justificatifs du
coffre-fort, note. Vert `#248A3D` et rouge `#D70015` (les nuances lisibles sur papier blanc d'Apple) pour les seuls chiffres ;
les barres au vert et au rouge d'Apple. Tableaux à la Numbers : en-têtes gris, filets fins, total sur fond gris. **« Enregistrer en
PDF »** = l'impression du navigateur sur ces mêmes pages (`cpbImpressionPreparer` : `#cpb-print`, composé à nouveau, `data-casse`
et `data-lx` à `non` ; `html.cpb-imprime`, `@page{size:A4;margin:0}` — ni en-tête ni pied du navigateur —, une page de 296,5 mm par
feuille ; le fond noir du site et la marge du bas de la page, plus forts que l'impression, sont forcés à zéro : ils ajoutaient une
feuille noire ; `cpbImpressionFin`) ; le titre de la page devient « Bilan Minotor — Année 2026 — nom » (le nom du fichier
proposé). « Lignes en CSV » = un fichier daté (« ; », le compte par son nom). `cpbDocHTML()` rend toutes les pages d'un bloc.
Test : `bilan.mjs` (1440 900, 1024 768, 390 844, 360 740 ; le PDF dans `shots/bilan.pdf`, autant de feuilles A4 que de pages dans
l'aperçu).

### L'accueil (`outils/accueil/accueil.js` et `accueil.css`)

La bascule Scalping · Swing est dans la barre du haut (`#jdm`) ; en mode Swing, le cockpit swing (`#sw`) remplace le bandeau et
`#acc2` (voir « Les deux modes : Scalping et Swing »). Ce qui suit est l'accueil du mode Scalping, inchangé.
Le bandeau « Bonjour » (`.home-hero` : salut, date, bénéfice net global, « Voir autrement » /
« Repères ») **ne se touche pas** (choix de l'utilisateur), sauf le **bouton « Mode Trading »** (`#mt-lance`, sous la phrase, sans sous-titre) et la **phrase du jour** demandée ensuite
(`#home-quote`, `a2Phrase` : motivation pour la vie en général, pas seulement le trading — `A2_PHRASES`
= [texte, auteur] : citations à l'auteur vérifiable (sinon sans auteur) et phrases sans auteur ; une par jour
de Paris, ordre mélangé, toutes vues avant qu'une revienne ; grand guillemet d'or, Cormorant Garamond
italique — `#jd-police-citation` —, auteur en or, pas de cadre) ; `renderHome` le remplit — le bénéfice net a
son sélecteur **Ce mois · Cette année · Depuis le début** (`homeNetRendre` / `homeNetPer`, `homeFiltre.mode`
= mois / annee / tout, gardé dans `jd-home-filtre` ; seul le bandeau se redessine). **Sous le net** (refait à la demande de l'utilisateur, seule autre partie touchée) : l'opération du net sur une plaque de verre `.hn-eq` (Payouts reçus − Dépenses, puis « Pour 1 $ dépensé : $X reçus », fil vert / rouge de leur part en bas) et la ligne des repères `.ech2` (`echHTML`) : « Ton net te paie : mois de loyer ×35 · Voyage 40 % » (`echFait` : net de la période en € — taux Before 30 ou défaut — ÷ prix du repère ; ×N = N fois, sous une fois la part déjà payée en %, jamais « 0,4 » qui ne se comprend pas) ; chaque repère est un **médaillon** (`echAnneau`, `.ech3`, choix de l'utilisateur) : l'anneau d'Activité de 52 px (piste opaque `#2C2C2E`, arc plein au vert d'un gain) qui se remplit de la part payée à l'arrivée, chiffre au centre, libellé dessous ; plein (×N), le chiffre passe en vert — plus de lueur ni de bague de crans qui tourne (style Apple : dans le bandeau, seuls les verts d'accent sont partis, avec les deux icônes de l'opération du net `.hn-eq-c`, désormais des pastilles grises), « Modifier » → fenêtre maison `echOuvrir` (ton net de la période et son taux, « Comment ça marche », une ligne par repère : nom, prix en €, ce que ton net en paie en direct, ↑ pour le remonter, × ; idées toutes prêtes, éteintes une fois ajoutées ; rien d'enregistré avant « Enregistrer »). **Revue après la remarque d'un client** (15 octobre 2026 : « ça bugue, je ne comprends pas comment l'utiliser ») : un prix se lit à la française (`echPrix` : « 1.200 », « 1 200 », « 1 200,50 € » ; un prix sous 5 € fait demander s'il ne manque pas des zéros, `.ech-av`) — « 1.200 » valait 1,20 € ; **Entrée** passe du nom au prix puis à la ligne suivante, et n'enregistre qu'au dernier champ (⌘ / Ctrl + Entrée partout) — elle fermait la fenêtre ; une ligne à moitié remplie **se signale** (`.ech-msg`, la ligne en orange, le focus dessus) au lieu de disparaître ; fermer avec des changements → `jdConfirmer` (« Abandonner les changements ? ») ; l'accueil montre **les trois premiers** (`ECH_MAX`) et « +N » ouvre les autres — on ne les voyait nulle part ; chaque médaillon est **un bouton** (il ouvre sa ligne, sa bulle `data-tip` dit le calcul, `echBulle` : « Ton net (31 062 €) paie 26 fois « Loyer » (1 200 €) ») ; un multiple énorme s'abrège pour tenir dans l'anneau (`echCourt` : ×1,2 k, ×26 k, ×1,3 M) ; un net qui n'est pas positif sur la période **le dit** (« Ce mois-ci, ton net n'est pas positif : tes 5 repères reviennent dès qu'il l'est », « Voir avec ton net depuis le début » → `homeNetPer('tout')`) au lieu d'effacer les médaillons ; au téléphone, trois médaillons de 62 px et « +N » sur une ligne. Sans repère : « Et en vrai, ton net représente quoi ? » et « Ajouter un repère ». Plus de boutons « Voir autrement » / « Repères » (`echAlt`/`echEdit` retirés). `renderHome` appelle ensuite `acc2Rendre(data)`, qui dessine l'hôte `#acc2`, **au style d'Apple** (13 octobre 2026 : le vert ne dit qu'un gain ; plus de point « en direct », de liseré, de pion cerclé de couleur, de sol, de halo, de faisceau, de projecteur ni d'inclinaison ; les pièces du socle `apple-ui.js`) : **Le trésor** (le bandeau arc-en-ciel « Équation du risque » qui le précédait est retiré, choix de l'utilisateur : l'équation est dans le menu, rubrique Ma journée) — **le même pupitre que le trésor du coffre-fort** (`.a2-tresor.vt-salle`, styles du coffre étendus à `#acc2` dans `coffre.css`) : le mot « Coffre » (le seul mot géant de la page, dans ce pupitre du haut), la porte `vtCadranHTML` à gauche (total au centre, les 12 derniers mois en aiguilles d'or, anneau de l'objectif de payout `homeMilestones.payout` fixé par `a2Objectif` → `jdDemander`), à droite les 12 derniers mois en grand (`.vt-tr-n`, vert plein sans lueur) et **la vitrine** (un certificat par payout, du plus récent, « Record » sur le plus gros, défilement `a2Vitrine`), en bas la bande de cinq instruments du coffre (`.vt-ks` : moyenne, record, le dernier, rythme, pour 1 $ investi — trois puis deux de 641 à 1 180 px, deux par ligne au téléphone, le cinquième sur toute la largeur ; voir « Le coffre-fort ») ; la part de chaque prop firm en barre est retirée (choix de l'utilisateur) ; **Tes comptes en cours** (une carte par compte, `a2CarteHTML` : le verre gris du site, sans liseré ni taille géante en filigrane, logo, nom, la phase en pastille grise `.ap-badge` ; **la médaille** des cartes du tableau de bord (choix de l'utilisateur : `cptMedailleHTML`, réduite à 80 %, dans `.a2-ca-hr` ; sa couleur `--cs` suit le P&L : vert, rouge, orange à l'équilibre, gris avant la première séance — plus de violet pour le live) : le compte est lu comme sur la carte du tableau de bord (`cptEtat`) — **le grand chiffre** (P&L du challenge, ou gain encore dans le compte d'un financé) qui compte (`.a2-nb`), à la couleur de son propre signe (`hausse` / `baisse` / `egal`), sa phrase (`cptSousCadran`) et **le solde** sur une ligne (`.a2-ca-so`, sans son %) ; **le graphique « cours et volume »** (`cptCourbeHTML`, `.cpt-skw`) des cartes du tableau de bord (leurs `div` passées en `span` : un bouton ne contient que des `span`) ; sans le module des comptes, la petite courbe de la Bourse (`apSpark`, `.a2-ca-sk`) ; bande de trois instruments à filets : Reste (challenge) ou Payouts ×N (financé), Drawdown (piste grise `apProg`, rouge sous 25 %) ou part des séances gagnantes (piste verte), Séances ; filtre Tous / Challenges / Financés / Live `a2Filtre` (gardé dans `jd-acc2-f`, caché s'il n'y a qu'une phase) ; 7 cartes puis « + N, voir tous » ; moins de 4 cartes → carte « Ajouter un compte » (rond gris au « + » blanc, même verre que les cartes) ; clic = fiche ; en tête deux capsules grises : % de challenges validés (sur les terminés) et % de financés payés, lus par `cpIndexComptes` — l'ancien entonnoir « De l'achat au payout » est retiré, choix de l'utilisateur) ; **Tes séances** (les 30 dernières, tous comptes confondus) ; **le mois en grand** (`#kal-home`, toute la largeur : `kalAccueil` → `kalMoisHTML(k,{accueil:true})`, le format de la page Calendrier sans relief ni mot géant, un clic sur un jour l'ouvre dans le calendrier) ; **Tes objectifs** seulement s'il y en a (semaine et mois **en cours**, `objCleAuj` ; les cartes-instruments de la page Objectifs, voir plus bas). Bulles maison `.a2-tt` (`data-a2`, survol ou toucher ; un gain en vert, une perte en rouge, l'équilibre en orange). Plus de lingots 3D (`v5.js` ne les pose plus : il lui faut `#h-milestones`, retiré), plus de « Suivi du jour », « Argent réel », « Flux », grille de cartes ni filtre de période. Pas de bento.
**Tes comptes en cours, tes séances, tes objectifs en pupitres** (`vt-salle` + `a2-pu`, le verre du site ; chacun son titre et une phrase grise `.a2-pu-sous` — plus de « En direct » ni de mot géant) : **Comptes** — titre et nombre (`.a2-n`, pastille grise), les taux (`.a2-taux`), le P&L en cours qui compte et ce qui se passe (prêts, mode boss), le filtre de phase, **la course** (`.a2-co` : chaque compte en pion neutre — le logo tel quel sur un disque gris, sans anneau de couleur — à son avancement vers l'objectif ou le prochain payout, lu comme la carte du tableau de bord : un Apex sur tout son palier, `pctTout` ; couloirs dont l'écart suit la largeur, zone « Mode boss » grise et pleine, piste en filet plein, clic = la fiche), cinq instruments à filets (en cours, mode boss, prêts, le plus proche, reste à faire ; tuiles d'icône grises au symbole blanc), puis les cartes (`.a2-cas-w`) ; **Séances** — le net des 30 dernières qui compte, l'anneau d'Activité partagé (`apAnneau` : gagnantes en vert, à l'équilibre en orange, perdantes en rouge ; la part des gagnantes au centre), les barres pleines des séances (`rect.g` / `.r` / `.z` ; au survol, les autres passent à une teinte pleine plus sombre) et la courbe du cumul en trait gris plein, sans point au bout (`.a2-se-cum`), sans cadre autour ; cinq instruments (série et ses pastilles, meilleure, pire, moyenne, gagnantes) ; les cinq dernières sur leur page de calendrier d'Apple (`.ap-date` : jour, date, mois) avec leur résultat en vert / rouge / orange, au gris d'Apple, sans bordure colorée ; **Objectifs** — **les cartes-instruments de la page Objectifs elles-mêmes** (choix de l'utilisateur : `objCarteHTML(objEtat(g))` dans `#obj-acc`, les styles d'`objectifs.css` valent pour `:is(#obj,#obj-acc)` ; sans le module, de petites cartes à l'anneau d'Activité `.a2-gk-*`), « Tout voir », les séances restantes. Rien en mouvement réduit.
Test : `accueil.mjs` (et 390 844).

### La Discipline, ex-Risk Management (`outils/discipline/discipline.js` et `discipline.css`)

Le menu « Risk Management » s'appelle **Discipline** (vue `risk`, `#nav-risk`, palette, aide, calendrier :
couche « Discipline »). En mode Swing, « Configurer » montre la bibliothèque du swing et les règles ajoutées en Swing restent
hors de la checklist du Scalping (voir « Les deux modes : Scalping et Swing »). La vue n'a plus qu'un hôte `#dsc`, dessiné par `dscRendre` (appelé par `renderRisk`) :
en haut le jour (‹ › , « Aujourd'hui », `DSC.date`), le titre (« Aujourd'hui, as-tu tenu parole ? », « Le bilan
du… », « Ce qui t'attend demain »), « Configurer » et « Tout est respecté », l'anneau du jour (une case
par règle), trois tuiles (série de jours parfaits — un jour sans bilan ne la casse pas —, moyenne et jours
parfaits sur 30 jours) ; puis une carte **« Pour tous les comptes »** et **une carte par compte** (logo, phase,
mini-anneau, « Tout cocher », « Régler », petite croix en haut à droite `dscEffacerCarte` qui efface les règles
de la carte après confirmation — un compte : ses règles propres, ses horaires et sa taille ; « Pour tous » : les
règles générales) où l'on coche le soir (`dscCocher`, le rond plein des Rappels d'Apple) ; **le mot du soir**
(la conclusion ; plus de boutons de verdict, choix de l'utilisateur : le verdict Respecté / Partiel / Non
respecté suit toujours les cases — `vAuto` — et s'affiche en pastille sous l'anneau) ; les **cinq dernières semaines** (clic = le jour) et **règle par règle** (30 jours,
de la plus difficile). Un jour parfait = toutes les cases, ou jugé « Respecté ». `openRiskDay(k)` ouvre la
Discipline à cette date (`dscOuvrirJour`) ; l'ancienne vue `riskday` n'est plus utilisée.
**Au style d'Apple** (choix de l'utilisateur, 13 octobre 2026 ; avant : la salle de contrôle) : en-tête (le jour ‹ ›, « Aujourd'hui », « Configurer » en capsule teintée d'or, seule action principale) ; **le pupitre** `.dsc-salle` (le verre sombre du site, sans sol, halo, faisceau ni point « en direct » ; le nom du jour en mot géant, le seul de la page ; la question du soir, le score « N / M » qui compte, « Tout est respecté », « Toutes tes règles sont tenues » et le verdict en pastilles `.ap-badge`) ; **l'anneau du jour** (`dscCadranHTML` → `dscCasesHTML` : l'anneau d'Activité découpé en une case par règle, depuis midi, bouts ronds, espacées — tenue en vert plein, pas tenue d'un jour passé en rouge, à cocher #3A3A3C, à venir #2C2C2E ; ni bague, ni point de tête, ni lueur ; au survol d'une case ou de sa règle, les autres passent à leur teinte sombre, jamais d'opacité ; le mini-anneau des cartes `dscMiniHTML` au même dessin) ; les 35 derniers jours : la courbe (trait plein, points pleins dans le SVG) et les barres pleines sur une ligne de zéro pleine (sans bilan : un petit trait gris), légende pleine (`dscLegendeHTML`) ; cinq instruments à filets (série en petits carrés pleins, moyenne sur `apProg`, jours parfaits dans `apAnneau`, règles du jour, comptes suivis). La checklist du soir : une carte de verre par compte (logo, mini-anneau, Tout cocher, Régler, ×), les règles en liste d'Apple avec le rond plein des Rappels (`.dsc-co.dsc-ck`, vert et coche blanche quand c'est tenu) ; le mot du soir (« Enregistré » en gris) ; les cinq dernières semaines (une case par jour : son numéro et la barre pleine de son bilan à la couleur de son état ; le jour affiché plus clair, aujourd'hui sur le pouce gris) et la règle par règle (une ligne de liste et sa piste `apProg`), en plaques qui paraissent au défilement (`.dsc-rv` → `.vu` / `.fini`), sans mot géant, rang ni liseré. Plus aucune matière certificat. Cocher allume la ligne, sa case de l'anneau et le score ; arrivée et changement de jour : l'anneau se trace, les pistes se remplissent ; rien en mouvement réduit.
**La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 15 octobre 2026, après l'équation : « la même chose pour la
section discipline, plus simplifiée, plus claire, mais sans rien enlever ») : en vue, le jour, la question du soir, le score et
l'anneau, « Tout est respecté », la pastille du verdict, les 35 jours, les chiffres des cinq instruments, les cartes à cocher, le mot
du soir, les cinq semaines et la règle par règle. Les phrases qui expliquent ou répètent passent en bulle (`data-tip`) et restent
lues par un lecteur d'écran (`.dsc-sr`, visuellement caché, pour `#dsc` et `#dsc-cfg`) : la phrase d'intro (bulle sur le titre),
l'étiquette du pupitre (« En direct · le bilan du soir ») et le décompte des règles (ils redisent le titre, la pastille et les
instruments), la phrase de chaque instrument (« sur 21 bilans · 30 jours », bulle sur l'instrument), le nombre de bilans et la
moyenne des 35 jours (bulle sur le titre : la moyenne des 30 jours reste en vue dans « Moyenne »), le mode d'emploi de la
checklist, « Tes règles de trader », l'explication d'une règle de taille (la pastille « Taille » reste), la phrase du mot du soir
(le champ dit déjà quoi écrire), « Un clic ouvre le bilan du jour », le bilan d'une semaine (« 0/4 parfaits », bulle sur la
case S…) et la période de la règle par règle (bulles sur leur icône). Dans « Configurer » : la phrase d'en-tête et « Ce que tu
ajoutes vaut pour ces jours. » pour un lecteur d'écran, l'intro de la bibliothèque réduite à sa portée (« Un clic ajoute la
règle à tous tes comptes, tous les jours. ») ; les descriptions des règles de la bibliothèque restent (elles servent à choisir).
Sans aucune règle, l'accueil (« Ta discipline commence ici », « Comment ça marche ») garde ses explications. Au téléphone, le
pupitre n'a plus les rangées de l'étiquette et du décompte. Ne pas remettre ces phrases en vue. Test : `disc.mjs` (« la forme
simplifiée », « rien n'est perdu »).
**Données** (inchangées pour l'historique) : `data.risk.days[iso] = {checks, conclusion, verdict, vAuto}` ;
`data.risk.comptes[n] = {horaires, clip, parJour}` (fenêtres horaires et contrats max d'un compte, exception
par jour de la semaine) ; **`data.risk.regles`** = une seule liste `{id, label, desc, accounts (vide = tous),
jours (vide = tous)}`, reprise une fois des listes par jour de la semaine d'autrefois (`dscRegles`, ids
gardés). `riskItems(k)` → `dscItemsDe` (un compte non actif sort, sauf d'un jour où il a été coché).
**« Configurer »** (`dscCfgOuvrir(mode, sel, onglet)`) : la fenêtre de verre du centre d'ajout (classes
`cpa-*`, `#dsc-cfg`) — bascule **Tous les comptes / Par compte**. Onglets (choix de l'utilisateur) : **Règles**
(la bibliothèque, ouverte par défaut) et **Mes règles** (créer les siennes : libellé, précision, jours L…D sur le pouce gris ; « Ajoutée » en gris, « Réglé » éteint — un choix déjà en vigueur —, la répartition des tailles en barres pleines grises),
les mêmes des deux côtés ; par compte, d'abord **Choix du compte** (pastilles des comptes actifs par phase, groupe
linké d'un clic, « Continuer vers les règles » ; les autres onglets rappellent les comptes choisis `.dsc-pour`,
« Changer »). Plus d'onglet « Horaires & contrats » (choix de l'utilisateur) : les fenêtres et la taille d'un compte
se règlent dans **Règles** (sessions, tes propres horaires, clip size) ; plusieurs comptes reçoivent les mêmes
réglages ; les exceptions par jour d'autrefois (`parJour`) restent appliquées. La bibliothèque **Règles**
(`DSC_BIBLIO`, choix de l'utilisateur), dans cet ordre : **Routine** (seulement « Équation du risque remplie » et
« Journal de trading rempli »), **Horaires** (`DSC_SESSIONS`, heure de Paris : Session Européenne 09:00 → 15:30,
Session US 15:30 → 22:00, Session Asian 00:00 → 09:00, avec la part des trades prise dans chacune — heures d'entrée
des carnets ramenées à Paris — et **« Tes propres horaires »**, saisis à la main : `dscHorairesPersoHTML`, de / à,
« Ajouter », ceux déjà posés en pastilles avec une croix), **Clip size** (un réglage **− / +**, `dscClipHTML`, « Ajouter » / « Mettre à jour » /
« Réglé » ; pour tous les comptes, une seule règle « N contrats au maximum », mise à jour sans doublon ; dessous la
répartition des trades par taille — un clic règle la valeur —, le clip habituel, le plus gros pris et ce qui est déjà
réglé, `dscTrading`), puis **Mental** (seulement « Pas de revenge trading » et « Pas d'overtrading ») ; risque et
exécution retirés. Par compte, un clic règle la fiche des comptes choisis ; pour tous les comptes, il devient une
règle) ; à droite **la checklist du soir** des **jours choisis — plusieurs à la fois** (`DSC.cfg.jours`, pastilles L…D et
Tous / Semaine / Week-end ; tous par défaut) : l'aperçu les réunit (une règle qui ne vaut pas pour tous porte ses
jours en petit) et **tout ce qu'on ajoute vaut pour ces jours** (`dscJoursRegle` ; une même règle déjà là gagne ces
jours ; sessions, tes horaires et clip size d'un compte vont dans les exceptions de ces jours, `dscFichesJours`) ;
« Enregistrer mes règles » ; Échap ou × avec des changements → `jdConfirmer`. Test : `disc.mjs` (et 390 844).

**La Discipline qui se coche toute seule** (`outils/discipline/verif.js` et `verif.css`, préfixe `dsv`, état `DSV` ; une des
idées de la synchro Tradovate choisies par l'utilisateur, 18 octobre 2026) : les règles qui se mesurent sont lues sur les
trades du jour (les carnets, relevé CSV ou synchro Tradovate, en heure de Paris : `st2Paris`) et se cochent seules, avec
leur preuve sous le libellé (`dsvPreuveHTML` : « Vérifiée · 7 trades, 2 contrats au plus », « Pas tenue · 3 contrats à
15:51 » ; le détail dans la bulle) :
- **la taille** (la fiche d'un compte `clip:…`, « N contrats au maximum », « pas plus de N contrats ») : la taille d'une
  **position** (`dsvPositions` : du premier contrat au retour à plat ; une entrée sortie en plusieurs fois et des contrats
  ajoutés en route ne font qu'une position, un trade ; les sorties d'une seconde passent avant ses entrées) ;
- **les horaires** (la fiche `hor:…`, « Trader uniquement de … à … », les sessions) : l'heure d'entrée de chaque trade ; une
  règle générale ne regarde pas un compte qui a sa propre fenêtre (ou sa taille) ce jour-là ;
- **le nombre de trades** (« N trades au maximum par séance ») : les positions d'un compte ce jour-là ;
- **la perte max du jour** (« Daily loss limit… », « perte max du jour ») : le pire point réalisé (trades clôturés, frais du
  barème déduits, `tvNet`) face à `acc.dailyLoss` ; un compte sans perte max ne compte pas pour une règle générale ;
- **les annonces** (« À plat 2 min avant et après les annonces fortes », `DSV_NEWS_LAB` ; « N min » se lit dans le libellé) :
  aucune position ouverte autour des annonces américaines fortes de la cloche (`ntfFortes` : l'agenda, sinon `MACRO_CAL` ;
  l'agenda est demandé s'il manque, la page se relit à son arrivée) ;
- **la routine** : « Équation du risque remplie » = posée (`rituals[jour].posee`) avant le premier trade ; « Journal de
  trading rempli » = une note sur 10 (`score`) et des notes (ou un vocal) sur chaque séance du jour — aujourd'hui, ce qui
  manque attend ce soir (`att` : « À faire ce soir · 2 séances à compléter », ni cochée ni « pas tenue »).
Le mental et tes règles libres restent à la main. Un compte qui n'a pas tradé ce jour-là (quand d'autres l'ont fait) tient ses
règles (« pas de trade sur ce compte ») ; une séance saisie sans relevé ne se lit pas (« À cocher toi-même · séance saisie sans
relevé »). Aujourd'hui, la lecture vaut « pour l'instant » (la bulle le dit). **Les cases** : `days[iso].auto` = ce que la
lecture a posé (`ok` | `ko`), `days[iso].man` = les cases du trader (`dscCocher`, `dscPoser`, `mtCocher`) : une case
touchée n'est plus jamais changée par la lecture, qui s'affiche à côté quand elle dit autre chose (« Ta saisie · Minotor lit :
pas tenue · … ») ; une lecture qui ne tient plus (relevé effacé) retire sa case. **Le bilan** (`dscTenu`, `dscMain`,
`dscComplet` de `discipline.js`) : une journée seulement pré-remplie par ses trades n'est pas un bilan (« Pas de bilan »,
« Tes trades ont coché N règles · le reste attend ton bilan ») et ne casse pas la série ; elle le devient dès que le trader
y met la main, ou quand toutes ses règles ont été lues (un jour parfait, ou non tenu, sans un geste). « Tout est
respecté » / « Tout cocher » ne cochent pas ce que tes trades disent pas tenu ni le journal qui attend (`dscActionnables` ;
« Le reste est respecté »). La checklist porte « N vérifiées par tes trades » (`dsvResume`). **Quand** : à chaque dessin de
la page (`dsvAppliquer`, pour le jour montré), après chaque relevé écrit (`tvAppliquer` enveloppé → `dsvApres` : hier et
aujourd'hui, la page et le Mode Trading suivent), après « Poser » de l'équation (`eqCocherDiscipline` enveloppé) et à
l'arrivée (`enterApp` enveloppé). **Rien d'écrit avant `risk.verifDepuis`** (la veille de la première lecture) : un jour plus
ancien montre « D'après tes trades : tenue / pas tenue » sans rien changer. Rien en mode Swing (les positions n'ont pas de
carnet), rien un jour sans séance, rien un jour à venir. **Le Mode Trading** : sous chaque règle de « Ta discipline », la
preuve en direct (`dsvMtTag`, « Vérifiée · … » en vert, « Pas tenue · … » en ambre). **« Configurer »** : la famille
**« Trades par séance »** (après Clip size ; `dscNbtHTML` : − / +, tes séances rangées par nombre de trades, « Ta séance
type », une règle par jours et par comptes mise à jour sans doublon, `dscCfgNbtAppliquer`), la carte **« Les annonces
fortes »** dans Horaires (`dscCfgAnnonces`), et « Se cochent seules » sur Routine, Horaires, Clip size et Trades par séance
(pas en mode Swing). Au style d'Apple : le libellé de la preuve en gris, son symbole vert (tenue), rouge (pas tenue, et le mot),
orange (ce soir), gris sinon (`.dsv-p`, exempté dans `apple.mjs` comme les coches de la Discipline). Test : `dscauto.mjs`
(1440 900, 390 844).

### Le Mode Trading (`outils/trading/trading.js` et `trading.css`, son assistant `assistant.js` et `assistant.css`)

L'écran qu'on garde ouvert pendant la séance (sur un deuxième écran ou à côté de la plateforme). Le
bouton **« Mode Trading »** du bandeau « Bonjour » (`#mt-lance` : petite plaque aux coins de 16 px et au liseré de la grande carte, voile de verre teinté d'or, fil d'or au pied, reflet au survol ; pour tous, sans sous-titre — choix de
l'utilisateur) ouvre `mtOuvrir` : `#mt`, une salle plein écran au-dessus de l'app (z-index 2200, sous les
fenêtres `cpa-ov` et `jda-ov`), page derrière figée (`html.mt-actif`). Barre du haut : heures de Paris et de
New York, état du marché (`mtMarche` : avant l'ouverture US, séance, pause des futures, fermé, férié lu dans
l'agenda), formats **Mur** (grille de 12 colonnes) / **Colonne** (une colonne de 560 px). **L'état du marché ne passe jamais sous
les boutons** (bug signalé par l'utilisateur, capture à l'appui, 23 octobre 2026 : « Avant l'ouverture US » écrit sous « Mur ») :
quand la place manque, les libellés partent du plus long au plus court — « · écran toujours allumé » sous 1 600 px (`.mt-wake`, la
bulle de « En direct » le dit), « Bibliothèque » et « Personnaliser » sous 1 400 px (leurs icônes restent), tous sous 1 280 px —,
entre 861 et 1 080 px l'état passe sur une deuxième rangée de la barre (104 px, la bande des marchés dessous) ; en dernier recours
il se coupe en « … » et sa bulle (`data-tip`) le dit en entier. **Les blocs se posent librement** (choix de l'utilisateur) : on les attrape par leur titre (ou la poignée qui apparaît en haut au survol) et on les pose où l'on veut — une ombre à la couleur du bloc tenu montre la place, les voisins se poussent et tout se tasse vers le haut (`mtTasser`) ; **les quatre bords et les quatre coins les redimensionnent** (`.mt-rz` n, s, e, w, ne, nw, se, sw ; rangées de 8 px, `MT_U` ; demande de l'utilisateur, 15 octobre 2026 : « agrandir ou réduire une section à gauche et en haut également ») — par la droite ou le bas comme avant ; **par la gauche, le bord droit reste** ; **le bord gauche ou droit est une séparation, comme une vue partagée d'Arc** (demande de l'utilisateur, 15 octobre 2026 : « quand y'a deux éléments côte à côte, l'élément qui s'agrandit fait réduire celui qui est collé et inversement ») : les blocs côte à côte (leurs rangées se font face sur plus que l'espace entre deux blocs, `mtFace`, `MT_FACE` = 2 rangées) **rétrécissent au lieu de descendre** ; un voisin à sa largeur minimale (3 colonnes) glisse et fait rétrécir les siens, en cascade ; quand toute la chaîne est au minimum, le bord s'arrête ; le bord qui recule, le voisin collé le suit et grandit, aussi loin que la place libérée est libre sur toute sa hauteur (sinon un vide reste, rien ne descend) ; **tiré par-dessus tout un voisin, celui-ci passe dessous** comme autrefois (sa largeur de départ, rangé après le bloc tenu) ; pendant le geste, les voisins suivent la séparation au pixel près, sans transition sur leur position (`.mt-suit`), puis se calent sur la grille au lâcher (`mtPartage(o, D, côté, bord, bord pour passer, n, forcer)` → `{e, pos, passes}`, calculé deux fois : en colonnes pour la grille, en fractions pour l'image `gl.vue` ; un voisin à hauteur libre se remesure pendant le geste) ; au clavier, Maj / Alt + Maj + ← → partagent aussi (`mtLargeurClavier`) et, bloqué, un appui de plus fait passer le voisin collé dessous ; **par le haut, le bas reste** et les blocs juste au-dessus, dans ses colonnes, raccourcissent d'autant (jamais sous leur hauteur minimale) ou rallongent quand on le repousse (`mtHaut`, `mtHautMin`, `mtDessus` lit les blocs à leur place du moment ; ils deviennent de hauteur fixe) ; un coin du haut fait rétrécir le voisin côte à côte et céder le bloc du dessus ; seul un bloc à peine plus haut, qui ne lui fait pas face, le fait passer sous lui ; le bord du haut est une bande fine au-dessus du titre, dont la poignée de déplacement garde le milieu ; le geste suit le pointeur même si la salle défile ; double-clic sur un bord ou un coin = la hauteur suit de nouveau le contenu (`auto`, remesurée par `mtSuivre` et un `ResizeObserver`) ; au clavier, la poignée : flèches = déplacer, Maj + flèches = taille par la droite et le bas, Alt + Maj + flèches = par la gauche et le haut ; Échap pendant un geste annule ; en Colonne, seuls le haut et le bas. Disposition par format `{blocs:[{b,x,y,w,h,auto}], caches}` (`mtDispoPropre` reprend l'ancienne en colonnes), positions écrites par `mtDisposer`. Sous 860 px, les blocs s'empilent. **Personnaliser** : masquer (les masqués attendent en pastilles à point de couleur), Verrouiller la disposition, bandeau des marchés, Rétablir ; sur mobile, monter / descendre. Plein écran (`requestFullscreen` sur la page entière, pour garder les fenêtres de l'app), Quitter
(Échap). L'écran ne se met pas en veille (Wake Lock). **Alertes visuelles seulement** (pas de son) : cadre ambre
à 5 min d'une annonce à fort impact (`html.mt-alerte-5`), rouge à 1 min (`mt-alerte-1`), compte à rebours dans
le titre de l'onglet. Bandeau des marchés (NQ, ES, YM, RTY, VIX, dollar, 10 ans, or, pétrole, BTC, différés).
**Le direct estimé** (demande de l'utilisateur : « les indices Nasdaq, ES en direct, pas en différé ») : les futures du CME
n'arrivent gratuitement qu'avec 10 min de retard, et les montrer en direct aux membres demanderait la licence de diffusion du
CME (~29 000 $ par an, plus un forfait par membre) — un abonnement TradingView est personnel et leurs conditions interdisent
d'en tirer les cours. Pendant la séance de Wall Street (`mtMarche` = `us`), **NQ, ES et Dow sont donc estimés d'après leur
indice, qui est en direct** (Nasdaq 100, S&P 500, Dow ; le Russell est en retard chez Yahoo : pas de RTY) : indice maintenant +
l'écart future − indice des cinq dernières minutes communes (`api/marche` `q=direct`, `directCalc`), arrondi au tick ;
relevé sur cinq séances : 1,75 pt d'écart habituel avec le vrai NQ (9 fois sur 10 sous 5 pts), 0,3 pt sur l'ES, contre 16 et
2,25 pts pour le cours différé. `mtDirect` le relit toutes les 5 s (rien hors séance), `mtEst(k)` le rend s'il a moins de 30 s
(sinon le cours différé revient), `mtPrixEst(k, différé)`. Partout il est **dit** : « ≈ » devant la cote et « Direct estimé »
au bout du bandeau (cotes mises à jour à leur place, `mtBandeauMaj` : le défilement ne repart pas), pastille « Estimé en
direct » (point à la couleur du bloc, `.mt-pil-dir`) et « Cours estimé en direct » dans les niveaux (les niveaux eux-mêmes
restent tirés du future différé), le mouvement attendu (l'amplitude du jour s'étend au prix estimé), le briefing, les
cassures de niveaux (« cours estimé en direct d'après le Nasdaq 100 » ; passer du différé à l'estimé n'est pas une cassure,
`MTA.src`). Hors séance (nuit, session asiatique), le cours différé reste, dit comme avant. Ce n'est jamais un prix pour
passer un ordre. La bibliothèque et l'équation gardent le cours différé.
**Une couleur par bloc** (choix de l'utilisateur, « comme les firmes dans Cycles ») : `MT_BLOCS[b].c` (teinte) et `.cp`
(force du contour), posés en `--mt-c` / `--mt-cp` par `mtCouleur(b)` sur le bloc, l'ombre de dépôt, la pastille d'un
masqué et la ligne du briefing qui y mène ; tout en découle (`--mt-ct` texte teinté, `--mt-ci` icône) : contour
`color-mix(in srgb, --mt-c --mt-cp, blanc 12 %)` (plus fort au survol, au focus et pendant un geste), liseré lumineux du
haut, lueur dans le coin, tuile de l'icône, titres des sous-parties, poignée, coins de redimensionnement, barre de
défilement, pointillés de Personnaliser, onglet choisi dans l'en-tête. Palette : **briefing argent `#DCDFE5`** (30 %),
**chrono violet `#A852F1`** (68 %), **comptes magenta `#FD6CD4`** (47 %), **discipline lavande `#C2B5FD`** (37 %), **fil
orange `#F87103`** (52 %), **niveaux azur `#74B2F8`** (42 %), **mouvement rose `#FDBDD7`** (33 %), **la Fed vieux rose
framboise `#A96A82`** (68 %, la teinte des taux d'autrefois), **les obligations US sépia `#9E7E60`** (60 % ; le papier des
titres du Trésor, la seule teinte encore libre hors des verts et des cyans : ΔE ≥ 20,7 avec tous les blocs et les états,
OKLab 0,086 avec la Fed, contour 3,06:1), **poids lourds bleu
`#4F76E2`** (68 %), **carte acier `#8990A3`** (54 %) — CIEDE2000 ≥ 18 entre deux blocs (OKLab ≥ 0,08), aucun voisin de la
disposition par défaut sous 18 ; ni vert des gains, ni rouge des pertes, ni ambre / or, ni turquoise ; teintes à ≥ 4,5:1
sur la plaque, contours réglés bloc par bloc à ~3,1:1. Le texte courant reste blanc / gris ; les états gardent leurs
couleurs (ambre / rouge des alertes, chiffre qui tombe ambre au-dessus / bleu clair en dessous, vert / rouge des P&L) ;
le fond de la salle est neutre. Plus d'or que la marque et l'action principale (« Terminé », « Poser mes règles »).
**Mise en page** : en-tête identique partout (tuile d'icône colorée de 34 px, titre 15 px qui garde sa ligne — la pastille
passe dessous plutôt que de le couper —, sous-titre 12 px, **une seule** pastille d'état à droite `.mt-b-x` : « dans
03:56 » ambre / rouge selon la phase, « Choisir · 3/39 », « 1/6 », filtre du fil, « Différé ~13 min », « 5 sur 8 en
hausse ») ; corps 13,5, méta 12, étiquettes 11,5, chiffres Geist alignés, espacements de 4 en 4 ; sous-parties
`.mt-st` titrées dans la couleur du bloc avec un filet, séparées par des filets fins (plus de cartes dans les cartes) ;
chaque bloc est un conteneur (`container-type`, `mtb`) : son contenu suit **sa** largeur (comptes en 2 × 2 sous 440 px,
niveaux côte à côte dès 600, colonnes du tableau qui se retirent). Disposition par défaut (`MT_DEF`, Rétablir) : Mur =
le briefing en bandeau sur toute la largeur, puis chrono (et son calendrier) + niveaux + mouvement | comptes + discipline +
poids lourds + carte | fil + obligations + Fed ; Colonne = chrono, briefing, comptes, discipline, fil, obligations, Fed,
niveaux, mouvement (poids lourds et carte masqués). Une ancienne disposition avec « Les taux » (`taux`) devient la Fed à sa
place et les obligations juste dessous (masqué : les deux, `mtDispoPropre`). **Piège** : la couche v2 neutralise les `box-shadow` dans la salle (`none` partout) — un repère
visuel (barre, anneau, cadre) passe par une bordure ou un pseudo-élément, jamais par une ombre.
**Le contenu suit la taille du bloc** (demande de l'utilisateur, 14 octobre 2026 : « quand on agrandit ou réduit une section, adapter le contenu à l'intérieur » ; essayé sur l'aperçu de la branche puis validé : « c'est bon » ; fin de `trading.css` et de `biblio.css`, test `mtaille.mjs`) : un bloc posé à la main (`.fixe`, hors pile) devient un conteneur à deux dimensions (`container-type:size`, nom `mtb` ; ses hauteurs se lisent sur la boîte de contenu, la hauteur du bloc moins 38 px). **Agrandi**, l'élément principal prend la place libre : le compte à rebours du chrono grossit (`cqi` / `cqh`) et le calendrier prend le reste en défilant seul (`.mt-cal ul`) ; **les niveaux s'étagent comme sur une échelle de prix** (entre deux lignes, un `li.mt-niv-e` aria-hidden dont la part de la place libre suit l'écart de prix `--g`, qui dit « 297 pts » s'il fait au moins 22 px — requête sur le conteneur `mtne`) ; les jauges et les chiffres du mouvement grossissent ; les huit lignes des poids lourds et les lignes du briefing se partagent la hauteur ; la trajectoire de la Fed, le graphique et la courbe des obligations, la carte, le fil et les graphiques de la bibliothèque s'étirent. **Réduit**, les détails partent dans l'ordre de leur importance avant tout défilement — chrono : le calendrier (sous 820 px, 900 dans un bloc de moins de 400 px de large), les prévisions, « Comprendre » et la glose, les règles des firmes, la pastille de l'en-tête (le compte à rebours et l'annonce restent toujours) ; la carte réduite d'une annonce lointaine, elle, garde le calendrier bien plus longtemps (son titre et ses filtres partent d'abord, quand ils laisseraient moins de trois lignes à la liste, puis le calendrier, quand il n'en tiendrait plus une — la carte remplit alors le bloc —, puis la deuxième ligne de la carte : seuils comptés sur la boîte du conteneur, en-tête du bloc compris, 48 px) ; ailleurs la source, les phrases, le tableau des réunions, la distribution, les pentes puis la courbe des taux… ; un en-tête court garde sa pastille sur sa ligne (le titre se coupe) ; les comptes et la discipline gardent leurs lignes du haut (premier flat, frise) et leur liste défile seule (`.mt-cpt-l`, `.mt-dsc-l`). **Large** (règles de largeur, valables aussi pour un bloc à la hauteur de son contenu) : la carte du chrono en paysage dès 860 px (`.mt-ch-g` l'annonce et le compte à rebours, `.mt-ch-d` les prévisions ou les chiffres tombés et les règles des firmes ; `display:contents` en portrait), NQ et ES côte à côte dès 640 (`.mt-mvs`), la Fed en deux moitiés dès 780 (`.mt-fed-a` / `.mt-fed-b`), la discipline frise à gauche et règles à droite dès 900 (`.mt-dsc-v` / `.mt-dsc-l`), les poids lourds sur deux colonnes dès 920, les groupes et les comptes seuls dès 1 000 ; large et bas, les niveaux sur deux colonnes. Les règles qui cachent passent par `#mt` (celles des modules sont plus fortes) ; un élément qui s'étire a `flex-basis` 0 et une hauteur minimale ; **la racine d'un graphique Lightweight Charts (et le tracé SVG de secours) est posée en absolu dans `.mt-g-c`** : sinon un graphique agrandi ne pourrait plus rapetisser. Le titre d'un bloc ne passe jamais sous son icône (`max-width` : il se coupe).
Blocs (`MT_BLOCS`, fonctions `mtB_*`) : **le briefing** — une vraie synthèse : une phrase-titre neutre (le jour, les
annonces fortes, le mouvement attendu) puis les **cinq choses qui comptent maintenant** (`mtB_briefing`, de la plus
pressante à la moins pressante — chrono, comptes à mettre à plat / drawdown le plus court / flat proche, discipline
(fenêtre, règles cochées), dernier titre urgent du fil — sinon le dernier important — avec la pastille de son verdict pour le
Nasdaq, NQ face aux niveaux voisins, part du mouvement faite, résultats
d'un poids lourd), chacune marquée de la couleur de son bloc ; un clic (`mtAller`) fait défiler jusqu'au bloc, l'allume
dans sa couleur (`.mt-eclaire`, éclat fixe en mouvement réduit) et lui donne le focus ; un bloc masqué garde sa ligne,
sans lien ; **le chrono des news** (`mtProchaine` : calme, proche,
imminent, tombé ; plusieurs annonces de la même minute ensemble ; glose française `mtGlose`) : la pièce maîtresse —
l'annonce, le compte à rebours géant (blanc, ambre, rouge ; taille en `cqi`), les prévisions en petit tableau, **la règle
news de chaque firme** pour les comptes en séance (`mtNewsDe` lit le `news` du comparateur, « sois flat de 14:28 à 14:32
(±2 min) ») ; **le chiffre qui tombe** lu dans le fil (`mtResultat` : « Actual … (Forecast …, Previous …) », au-dessus /
en dessous / conforme ; le titre commence par le pays de la devise, `MT_PAYS` : « US », « UK », « Canada »…) et
**« Comprendre ce chiffre »** (« Comprendre l'annonce » avant qu'il tombe ; `mtNxChrono` : l'explication des annonces de la
minute, ‹ › de l'une à l'autre) ; **loin de l'annonce, la carte se fait petite** (demande de l'utilisateur, 15 octobre 2026 : « la
grosse annonce de demain en plus petit, qu'on voie mieux le calendrier », puis « encore plus petit, comme ça j'ai une bonne vision
de tout ») : plus de 8 h avant (`MT_CH_LOIN`, `mtChReduit` ; toujours la veille au soir), `.mt-ch.reduit`, **une carte de deux
lignes** (72 px, plus l'étiquette « Prochaine annonce à fort impact » : elle n'est lue que par un lecteur d'écran, `.mt-sr`) —
l'annonce (un point à la couleur du bloc) et son compte à rebours en petit (`.mt-ch-c`, « dans 14:44:10 ») ; puis son jour en
court (`mtChQuand(ts, now, true)` : « Demain à 14:30 », « Aujourd'hui à 20:00 » ; la forme longue « Demain, jeudi 15 oct. à
14:30 » et ce qu'elle est dans la bulle de la ligne `.mt-ch-m`), les comptes à mettre à plat (`.mt-ch-z`, « 2 comptes à mettre à
plat », leurs règles en bulle ; sous 420 px de large « 2 comptes », la suite lue par un lecteur d'écran) et sa glose, la ligne
coupée en « … », avec au bout « Comprendre » (l'icône seule sous 600 px de large) et « Détails » (son chevron seul sous 420 px ;
`mtChDetails` : les prévisions et les règles des firmes, dépliées pour une annonce, `MT.chDet` = sa clé). **Dans un bloc large
(≥ 900 px), une seule ligne** (49 px) : l'annonce, son jour et le reste, les boutons, le compte à rebours au bout. Sous 380 px
de large, la deuxième ligne passe sur deux (78 px ; « Demain à 14:30 » et « 2 comptes » jamais coupés) et la pastille de
l'en-tête du bloc, qui redirait le compte à rebours, laisse sa place (`.mt-b-chrono:has(>.mt-ch-red)`). Au téléphone, mêmes
lignes, boutons de 40 px. Le calendrier, juste dessous, devient l'élément principal : posé à la main, il reste en vue dès 336 px
de haut (304 dans un bloc large), là où la grande carte le cachait sous 920 px (`#mt-c-chrono.mt-ch-red`, qui écarte aussi les
règles de taille de la grande carte). **Sa liste s'ouvre sur ce qui arrive** quand elle défile (bloc posé à la main,
`mtCalPlacer` : la ligne « Maintenant », l'annonce d'avant au-dessus, et elle la suit d'un redessin à l'autre ; un
`ResizeObserver` la recale quand le bloc change de taille) ; **dès que le trader la fait défiler, elle reste où il l'a mise**
pour ce jour-là (`mtCalDefile`, `MT.cal.pos` / `MT.cal.posJ`, oubliés à l'ouverture de la salle : avant, le redessin du fil,
toutes les 30 s, la remontait en haut) ; ce qui dépasse en haut ou en bas s'efface en fondu (`mtCalBords`, classes `d-h` /
`d-b`, le bord de défilement d'iOS 26). La grande carte revient d'elle-même à 8 h de l'annonce ; à minuit (Paris), « demain »
devient « aujourd'hui » et le calendrier passe au jour nouveau (`mtSeconde` compare `MT.chRed` et `MT.chJour`) ; puis
**le calendrier Forex Factory complet, jour par jour** (demande de l'utilisateur ; `mtCalHTML`, il remplace « Aujourd'hui »
et « Ensuite ») : toutes devises, tous impacts (fort, moyen, faible, férié) de la semaine — et de la suivante quand Forex
Factory la publie ; au-delà, les quinze jours suivants qui ont une grande annonce de `MACRO_CAL` (« calendrier Minotor ») ;
les jours de la semaine choisie en pastilles L M M J V avec la date (`mtCalJours` : un samedi / dimanche seulement s'il a
des annonces avec tes filtres), un point rouge par annonce forte, aujourd'hui par défaut (`MT.cal.jour`, remis à zéro à
l'ouverture), ‹ › et le clavier (← →, Début, Fin ; `role=tablist`) ; **Filtres** (bouton qui résume « USD · tous impacts »,
panneau de pastilles Impact et Devises — USD par défaut, « Toutes », la dernière retirée = toutes ; `pref.cal = {dev, imp}`,
`mtCalPropre` ; Échap le ferme) ; la liste en tableau aligné (chaque ligne est un bouton qui ouvre l'explication de
l'annonce, `.mt-cal-t` → `mtNxCal`, ‹ › entre les annonces du jour montré ; heure de Paris, impact, devise en code, annonce et glose
française — `MT_GLOSE` couvre aussi les annonces faibles et les autres banques centrales —, Réel / Prévu / Préc. ; Réel
seulement quand un chiffre est tombé ou qu'une annonce de la dernière demi-heure attend le sien), le filet **« Maintenant »**
entre le passé (éteint) et le reste, la **prochaine annonce** (et celles de la même minute) en avant avec son compte à
rebours sur la première ligne ; jour vide : « N annonces masquées par tes filtres · Tout afficher », « Voir lundi ». Un bloc
redessiné rend le focus à l'élément qu'il avait (`data-mf`). **Tes comptes en séance** (choisis par le trader,
`pref.comptes`, tous les actifs par défaut : premier flat et comptes à mettre à plat en deux lignes `.mt-ln`) **en menus
déroulants par groupe** (demande de l'utilisateur ; `mtGroupes` : les groupes linkés `data.liens` d'abord, puis les autres
comptes réunis par prop firm ; un compte seul de sa firme reste à part, « À part ») : en-tête `button.mt-gr-h`
(`aria-expanded`, `aria-controls`, Entrée / Espace) avec les logos empilés, le nom (chaîne pour un groupe linké), le
nombre de comptes et la phase, et **le résumé qui sert en séance** (`mtResumeG` : drawdown le plus court avec sa barre,
flat le plus proche et son compte à rebours, règle news la plus stricte, perte max la plus basse, taille) ; déplié, **une
ligne compacte par compte** (`mtCompteHTML` : nom, phase, heure de flat de la firme `mtFlat` ramenée à New York, puis
drawdown restant `ddEtat`, perte max, taille max, news — le détail en bulle `data-tip` —, règle de scalping, « Ton plan ») ;
ouvert / fermé gardé dans `pref.ouv` (`c|lk:id`, `c|f:apex` ; sans réglage, ouverts quand le bloc en a deux au plus),
« Tout déplier / replier ». **Ta discipline** (`mtDscEtat`, partagé avec le briefing : les règles du jour de la Discipline,
`riskItems`, cochées ici → `mtCocher` → bilan du soir ; frise des sessions en gris et des horaires du trader dans la
couleur du bloc, avec « maintenant ») : « Pour tous les comptes » comme avant, puis **un menu déroulant par groupe de
comptes** (mêmes groupes, `pref.ouv` `d|…`) où la même règle des comptes du groupe ne fait qu'une ligne « ×N » (bulle :
les comptes) : un clic la coche sur tous (`mtCocher([clés])`), à moitié cochée = `aria-checked="mixed"` ; les comptes seuls
gardent leur liste titrée ; **le fil Minotor** (`fil` ; à l'écran ni le nom de sa source, FinancialJuice, ni de lien vers elle :
« Le fil Minotor · mis à jour … », la légende « Urgent : une news critique », un titre en grand signé « Le fil Minotor » ;
Tout / Important / Mes mots, `pref.mots` surlignés dans l'orange du fil ;
**deux niveaux** (demande de l'utilisateur, 13 octobre 2026 : « les news importantes également mais pas urgentes ») —
**urgent = le rouge de FinancialJuice, et seulement lui** : `api/fil` lit leur niveau (`r:1`), la ligne prend un **fond rouge
plein** `li.fj-rouge` (#B4232A, texte blanc ; pas la classe globale `.rouge`), gardé par titre dans `MT.fil.rouges` ;
**important (pas urgent) = lu par le lexique de Minotor** (`li.nx-imp` : le filet à l'orange du fil, la pastille
« Important » ; voir « Les news expliquées » plus bas) ; le filtre « Important » montre les deux, l'interrupteur « Urgent
seulement » (`.mt-fil-urg`, `mtFilUrg`, `pref.filUrg`) les seuls rouges ; une légende sous la liste ; trait blanc et « Donnée
US » = chiffre américain, nouveau titre qui s'allume ; **chaque titre est un bouton** (`.mt-fil-t`, `mtNxFil`, la ligne
entière) qui ouvre son explication, et sous un titre urgent ou important, **la pastille du verdict pour le Nasdaq** ; **en français à la demande** (demande de l'utilisateur) : l'interrupteur « Traduire en français » en tête de la
liste (`.mt-fil-lang`, `mtFilFr`, `pref.filFr`, anglais par défaut ; l'en-tête du bloc garde sa seule ligne) relit le fil par
`api/fil?fr=1` — chaque titre montré en français (`mtFilTexte`, `lang="fr"`), **l'original en bulle** (« VO : … »), les
traductions gardées par titre (`MT.fil.fr`) ; le briefing et les titres en grand de l'assistant suivent ; « Mes mots » cherche
dans l'original et la traduction (`mtFilMot`) ; le chiffre qui tombe (`mtResultat`) lit toujours l'anglais ; service muet
(`tr:0`) : le fil reste en anglais et le pied le dit) ; **les niveaux du jour** du **NQ seul** (choix de l'utilisateur : plus l'ES ; veille, nuit, ouverture, 30
premières minutes, en échelle autour du prix, retard affiché ; les cassures de niveaux de l'assistant aussi) ; **le
mouvement attendu** (VXN pour NQ, VIX pour ES : un écart-type sur la journée, part déjà faite) ; **les poids lourds du
Nasdaq** (8 valeurs, résultats à venir) ; **la carte thermique du Nasdaq 100, dessinée par Minotor au dessin de TradingView,
sans leur logo** (`mtB_carte` ; choix de l'utilisateur, 18 octobre 2026 : « la carte thermique, tu gardes le design de
TradingView, juste tu enlèves leur logo » — leurs conditions interdisent de masquer le logo de leur widget, d'où la carte refaite
à l'identique ; la carte « Minotor » de couleurs Apple d'avant est refusée, ne pas y revenir ; relevée sur leur widget, captures à
l'appui) : `api/marche q=ndx` relu chaque minute par `mtNdx`, rien quand la carte est masquée ; **le cadre** noir au filet gris
`#4A4A4A` ; **les secteurs de TradingView** (`MT_HM_SECT`, leurs noms français : Technologie électronique, Services
technologiques, Commerce de détail, Communications… ; `MT_HM_VAL` : le secteur de chaque valeur, relevé sur leurs données — une
valeur inconnue, un nouvel entrant, va dans « Divers » ; Alphabet une seule fois, GOOGL, `mtHmValeurs`) ; le pavage
« squarified » `mtPaver`, d'abord les secteurs (2 px du bord) puis leurs valeurs ; chaque secteur sous son **en-tête** de 19 px
« Technologie électronique › » (13 px, `#DBDBDB`, le chevron fin, coupé en « Commerce de... › » puis « ... › », la place gardée
sans nom quand il est trop étroit ; un secteur trop bas n'en a pas), ses cases à 3 px de ses bords et 2 px l'une de l'autre,
**nettes** (sans arrondi) ; **sept crans pleins** (`MT_HM_TONS` : `#F23645` `#B22833` `#801922`, l'équilibre `#3D3D3D` de −0,5 à
+0,5 %, `#1A3326` `#056636` `#089950`) au pas `mtHmPas` (le plus petit de 0,5 / 1 / 1,5 / 2 / 2,5 / 3… qui couvre 95 % des
variations du jour : −6,75 % … 6,75 % un jour agité, `mtHmCran`) ; **le symbole et la variation en blanc**, police de 24 / 18 /
14 / 12 / 11 px selon la taille de la case (« NVDA », « −1,43% », la variation coupée en « −5,0... » au besoin, mesurée au
canevas `mtHmCoupe`), une petite case garde le symbole seul — pas les petits logos des entreprises (leurs images) ; **la
légende** en bas à gauche (`mtHmLegendeRendre`, sept boutons `aria-pressed`, l'intervalle dans la bulle `data-tip`) : un clic
**masque un cran** (la carte se repave sans ses valeurs, `mtHmLegende`, `MT.carteV.cache`) ; **au survol**, le secteur en bleu
`#3179F5` et la case cerclée de bleu, **la bulle du bas** (`mtHmBulle` : le symbole, « 214,13 PRIX », « 5,16 T CAPITALISATION
BOURSIÈRE », « −1,43% VARIATION DU JOUR » — le texte en capitales dans `data-casse="non"` : la couche v2 efface text-transform) ;
au doigt, la case touchée ; **un clic sur un en-tête (ou sur une case) ouvre le secteur en grand** (`mtHmOuvrir` : « ‹ Tous •
Technologie électronique » en haut, ses seules valeurs ; « Tous » ou Échap, `mtHmEchap`, y ramènent, le focus revenant à
l'en-tête) ; **+ / − / recadrer** à droite au survol (pas au doigt, `mtHmZoomer`) et ⌘ ou Ctrl + molette (le pincement d'un
pavé tactile, `mtHmZoom` autour du pointeur, × 8 au plus) agrandissent la carte, qu'on fait glisser à la souris (la molette
seule fait défiler la salle) ; état `MT.carteV = {sect, k, ox, oy, cache}`, remis à zéro à l'ouverture de la salle ; dessous
« Carte Minotor · couleur = variation du jour · mis à jour à … » ; `role=group` et un résumé pour un lecteur d'écran (valeurs,
hausses, baisses, plus forte hausse et baisse ; les cases `aria-hidden`, les en-têtes des boutons) ; redessinée quand le bloc
change de taille, `ResizeObserver` ; réduit, la source puis la légende partent) ; **la Fed** et **les obligations US**, deux blocs à part (demande de l'utilisateur : « pour les obligations
US fais-moi une section à part ») —
**la Fed** (`mtB_fed`, framboise ; `mtFedProbaHTML` et `mtFedTrajHTML`, repris par la bibliothèque) : fourchette actuelle et taux effectif, la prochaine réunion (décision à 14 h à New York, « avec projections »),
l'issue la plus probable en grand et hier, baisse / statu quo / hausse en barre neutre (gris bleuté, blanc, couleur du bloc :
une baisse n'est ni un gain ni une perte), la distribution par fourchette (« actuelle » marquée, écart avec hier en points),
**la trajectoire attendue** (marches du taux implicite sur la bande de la fourchette, puis réunion par réunion : taux
attendu, écart depuis aujourd'hui en pb, issue la plus probable), et la mention **« Estimation Minotor d'après les contrats
fed funds (méthode FedWatch) »** — pas l'outil du CME ; pastille : « Fed 28 oct. · 14 j 5 h ». **Les obligations US**
(`mtB_oblig`, sépia ; côte à côte dès 720 px de bloc) : **3 mois, 2, 5, 10 et 30 ans** — niveau, variation en points de
base depuis la clôture d'avant (▲ / ▼, jamais vert ni rouge : un taux qui monte n'est ni un gain ni une perte), courbe du
jour au pas de 15 min avec la clôture d'avant en pointillé ; chaque ligne est un bouton radio (`mtOblChoisir`, flèches) qui
met l'échéance dans **le graphique d'historique** (Lightweight Charts, à la couleur du bloc, réticule, légende sous le
réticule ; **l'unité de temps** en sélecteur segmenté, 5 min par défaut — voir « Les unités de temps » plus bas : 5 min à
4 h par `api/taux` `q=serie`, Jour et Semaine = les clôtures du Trésor prolongées par la séance en cours ; l'en-tête dit la
variation du jour, ou celle des bougies affichées en Jour et en Semaine ; `pref.obl = {k, u}`) ; **la courbe des taux** de 3
mois à 30 ans (`mtOblCourbeHTML` : la dernière clôture publiée en blanc, un mois plus tôt en tirets sépia, un an plus tôt en
pointillés gris, les cinq échéances en séance en ronds creux ; au survol, les valeurs de l'échéance, `mtCbSurvol`) ; **les
pentes** 2 – 10, 10 – 30 et 3 mois – 10 ans (niveau, « se pentifie » / « s'aplatit », historique d'un an en SVG maison avec
le zéro, la part sous zéro éclairée d'ambre ; **courbe inversée** en ambre) ; retard dit en pastille (« Différé ~N min »,
« Marché fermé · mar. 13 oct. », « Clôture du Trésor du 9 oct. ») et en pied (sources, dernière séance publiée). Redessiné
seulement quand une donnée change (`MT.oblSig` : le graphique garde son réticule). Le briefing cite la Fed quand la réunion
approche (`mtFedBrief`), le 10 ans quand il bouge et l'inversion (`mtOblBrief`), chacun dans sa couleur. Réglages dans `localStorage` `jd-mt`. Au doigt (sous 860 px) : cibles d'au moins 40 px ; focus clavier
visible partout ; mouvement réduit : rien ne bouge.
**Données** (fonctions Vercel) : `api/fil.js` (RSS public de FinancialJuice, CDN 15 s — la source refuse par moments les
serveurs de Vercel : un second essai (pas après un 429 « trop de demandes »), puis le dernier flux reçu de moins de 15 min, `vieux:true`, et la cause dans les journaux — non documenté
officiellement : vérifier leurs conditions avant d'ouvrir à tous, sinon leur widget ; **le rouge** : leur page d'accueil
donne un jeton `info`, gardé 20 min, puis `live.financialjuice.com/FJService.asmx/Startup` rend leurs 20 derniers titres avec
`Level` (`active` / `active-critical` = le fond #b80101 de leur site) et `Breaking` → `r:1`, `rg` = rouge lu ; le RSS ne le
dit pas ; `?fr=1` : chaque titre avec sa traduction `f`, par le service public de Google Traduction — `translate_a/t`, client
`gtx`, sans clé, non documenté : vérifier ses conditions avant d'ouvrir à tous —, par lots de 50 en POST, gardée tant que
l'instance vit (`TRAD`) et derrière le cache CDN du fil ; `tr` = la traduction a répondu), `api/agenda.js`
(calendriers JSON de la semaine et de la suivante de Forex Factory — la suivante n'existe qu'en fin de semaine, sinon 404 ;
`evts` = fort, moyen, fériés de toutes les devises, comme avant pour le chrono, l'assistant et l'équation ; `faibles` = le
reste ; `sem` = les semaines couvertes ; Forex Factory ne donne pas le réel ; CDN 30 min ; secours : `MACRO_CAL` à 8 h 30 /
14 h de New York), `api/taux.js` (`q=fed`, CDN 5 min : quinze contrats fed funds `ZQ…CBT` de Yahoo, taux implicite = 100 −
prix, la fourchette et le taux effectif de la Fed de New York (sinon FRED), les dates du FOMC lues sur sa page officielle
— gardées un jour, secours `FOMC_SECOURS` relu le 12 octobre 2026 — ; méthode FedWatch : un mois sans réunion donne le
taux de départ et d'arrivée, un mois de réunion (décision le jour d) : taux du mois = d/N × départ + (N − d)/N × arrivée,
l'arrivée = le mois suivant s'il n'a pas de réunion, puis l'arbre en crans de 25 pb (`fedwatch`, `chaine`, `arbre`), la
veille avec les clôtures d'avant ; `q=oblig`, CDN 60 s : les séries des graphiques de MarketWatch (3 mois, 2, 5, 10, 30 ans ;
`s` la séance, `s5` cinq séances) — non documentées, jeton
public de leurs pages : vérifier leurs conditions avant d'ouvrir à tous —, séance close à 17 h à New York ; sinon Yahoo
`^IRX` / `^FVX` / `^TNX` / `^TYX` et la courbe du Trésor pour le 2 ans ; en dernier recours la courbe du Trésor (clôtures) ;
`q=serie&k=3m|2|5|10|30&i=5m|15m|1h|4h`, CDN de l'unité : une échéance en bougies (Yahoo `^IRX` / `^FVX` / `^TNX` / `^TYX`
sur leur séance de Chicago, par `api/serie.js` ; MarketWatch pour le 2 ans, cinq séances, et en secours ; `pc`, `j` : la
variation du jour) ; `q=histo&p=1M|6M|1A|2A|5A|10A`, CDN 3 h : la courbe du Trésor (un CSV par année, l'année close gardée
un jour ; 2A en séances — l'unité Jour —, 5A et 10A en semaines — l'unité Semaine —)
et la courbe entière à la dernière séance, un mois et un an plus tôt (`histoLire`) ; CNBC refuse les appels serveur (403)),
`api/marche.js` (`q=cotes` 30 s, `q=niveaux` 2 min — même source que `api/bougies.js`, ~10 min de retard sur les
futures —, `q=direct` 5 s : le direct estimé, ci-dessus — le « spark » 1 min de Yahoo pour les trois futures et leurs indices,
celui de cinq jours dans les dix premières minutes de la séance, quand l'écart vient de la veille —, `q=resultats` 6 h, calendrier de Nasdaq ; `q=ndx` 60 s : le Nasdaq 100 entier de l'API publique de Nasdaq,
non documentée — noms courts `nomCourt` — ; `q=resultats100` 6 h : les publications des 100 sur dix séances), `api/serie.js`
et `api/macro.js` (la bibliothèque, ci-dessous), `api/explique.js` (l'explication d'un titre par Claude, optionnelle : voir
« Les news expliquées »). Injecté par `python3 outils/comparateur/injecte.py`
(lignes à part, après tous les modules : `trading.*`, `assistant.*`, `biblio.*`, `news.*`, puis `horloge.*` et `voix.*` — l'horloge de ta
position et ta voix au moment du trade, voir « La synchro Tradovate »). Test : `mtrade.mjs` (et 390 844), qui fait d'abord tourner `api/agenda.js` et
`api/taux.js` sur des relevés réels sans réseau (`mtdonnees.mjs` : `mt-releve.json` — semaine Forex Factory, Fed de New
York, quinze contrats fed funds, séries MarketWatch, courbe du Trésor, 12 octobre 2026 — et `mt-fomc.htm`, les panneaux
2026 et 2027 de la page du FOMC).
**L'assistant** (`outils/trading/assistant.js` et `assistant.css`, injectés juste après `trading.*` ; état `MTA` ; chaque
seconde `mtSeconde` → `mtVeiller`) — demande de l'utilisateur : « l'assistant personnel numéro 1 des traders », un effet
wow, **tout visuel** (ni son ni vibration) :
- **Le compte à rebours plein écran** (`#mt-cine`, `mtCine*`) : avant une annonce à fort impact (`mtProchaine`, les annonces
  de la même minute ensemble ; seulement une fois l'agenda arrivé, pas sur le secours d'avant), au délai réglé (30 s par
  défaut ; 15 s, 45 s, 1 min, 2 min), la salle s'assombrit (voile flou, deux bandes de cinéma, trait de lumière) et un cadran
  géant prend le centre : les secondes (un battement par seconde, rouge sous 10 s, plus fort sous 3), un anneau qui se vide
  et 60 crans qui s'éteignent (ambre au-delà d'une minute), l'annonce et sa glose, **ce qu'elle fait d'habitude au Nasdaq**
  (`mtNxCineNqHTML` : « Pour le Nasdaq · au-dessus des attentes ▼ plutôt défavorable · en dessous ▲ plutôt favorable »),
  prévu / précédent, la règle news des
  firmes des comptes en séance (`mtZones`, `mtZoneRegle` : « Alpha Zero 50K : sois flat de 14:28 à 14:32 (±2 min) ») et
  **ta stratégie** de l'équation pour les annonces (`mtStrategie` : tu coupes autour, flat de … à … / taille réduite /
  prudence) ; à zéro « C'est tombé » (éclair blanc), le fil relu toutes les 5 s (`mtCinePoll`) jusqu'au chiffre
  (`mtResultat`), montré en grand une douzaine de secondes (au-dessus des attentes en ambre, en dessous en bleu clair,
  conforme en blanc ; **son verdict pour le Nasdaq** `mtNxCineVerdictHTML` ; les autres chiffres du groupe en cartes ;
  **« Comprendre ce chiffre »** — `mtCineComprendre` : le compte à rebours se ferme et l'explication du chiffre s'ouvre — au-dessus
  de « La salle revient dans 12 s »), puis la salle revient ;
  sans chiffre au bout de 90 s, elle revient aussi. **Échap, un clic ou « Fermer »** : il ne revient plus pour cette
  annonce (`MTA.faits`). Il suit les cadres ambre / rouge (`mt-alerte-5` / `mt-alerte-1`, le cadre reste par-dessus), le
  titre de l'onglet (« ⏱ 00:27 · CPI », puis « C'est tombé · CPI »), rend la salle `inert`, passe par-dessus la pause et
  par-dessus l'équation ouverte depuis la salle (`html.mt-cine-on`, l'Échap de l'équation lui cède la touche) ; un bloc
  tenu à la main le fait attendre. Quand la place manque (au téléphone), la scène défile : ses parties ne se tassent jamais
  l'une sur l'autre (`.mtc-scene>*{flex-shrink:0}` ; une fois le chiffre tombé, la lecture « au-dessus / en dessous » s'efface au
  téléphone, son verdict suffit).
- **Les titres urgents en grand** (`#mt-flash`, `mtFlash*`, étiquette « Urgent ») : un **nouveau** titre rouge du fil (`mtImportant` = `cle`)
  ou qui contient les mots du trader (« Tes mots », dans l'orange du fil ; jamais une donnée US, le chrono s'en charge)
  s'affiche en grand quelques secondes (8 s par défaut ; 5, 12, 20 s) ; un clic le ferme et il **rejoint le fil** (la plaque
  vole jusqu'à sa ligne, qui s'allume : `li.flashe`, `MT.fil.flashes`, `data-id`) ; file d'attente (« +N à suivre »,
  « Tout fermer », Échap = toute la file), jamais par-dessus le compte à rebours, la pause, l'équation ni l'explication ; la
  pastille de son verdict dans l'en-tête et **« Comprendre »** (`mtFlashComprendre` : le titre rejoint le fil et son
  explication s'ouvre ; pas sur un essai). **Aucun titre déjà
  là à l'ouverture** : le premier relevé après `mtOuvrir` sert d'amorce (`MT.fil.amorce`) et un titre de plus de 10 min
  ne s'affiche jamais.
- **Les bulles** (`#mt-bulles`, `mtAlerter` → `mtBulle*` ; une alerte ne passe qu'une fois, `MTA.vus` ; trois à la fois, deux
  sous 860 px, une sous 520 ; couleur du bloc d'où elles viennent, état ambre / rouge, compte à rebours vivant, un clic mène
  au bloc) : l'annonce forte à 5 min (« CPI et 2 autres à 14:30 », comptes à mettre à plat, ta stratégie), le début de la
  zone news d'une firme (« À plat maintenant », rouge), **l'heure de flat** de chaque firme à 15, 5 (ambre) et 1 min (rouge,
  « Mets-toi à plat », jusqu'au flat) — `mtFlatVeille`, seule l'étape en cours passe —, **les jalons** (`mtJalons`, heure de
  New York : Wall Street ouvre à … (5 min avant), ouvre, range d'ouverture posé, dernière heure, ferme à …, a fermé, pause
  des futures ou week-end, reprise ; les annonces à impact moyen 2 min avant) et **les cassures de niveaux** (`mtNivCroise`,
  à chaque relevé des cours : PDH / PDL / PDC / ouverture ; ONH / ONL seulement pendant la séance US ; IBH / IBL une fois
  complets ; « cours différé d'environ 10 min », ou « cours estimé en direct » pendant la séance). Pendant le compte à rebours ou l'équation elles attendent ; pendant la
  pause, seules les critiques (flat, zone news, annonce) passent.
- **Le journal du jour** : la pastille « N alertes » de l'en-tête du briefing (`mtJournalPil`) déplie la liste
  (`mtJournalHTML`, de la plus récente ; un clic = le bloc ; Échap la replie).
- **La pause anti-revanche** (bouton « Pause » de la barre, `mtPause*`, `#mt-pause`) : compte à rebours (5 min par défaut ;
  2, 3, 10), respiration guidée (inspire 5 s, expire 5 s ; cercle lavande, la couleur de la Discipline), les règles
  « revenge / overtrading » du jour et le plan ; « + 1 min » ; la finir plus tôt → `jdConfirmer` (« Continuer ma pause ») ;
  à la fin « Pause terminée. » et « Reprendre » (verre doré). Ce qui a attendu passe ensuite.
- **La salle selon le moment** (`mtMoment`, heure de New York : session asiatique, européenne, pré-ouverture, ouverture,
  cœur de séance, dernière heure, après la clôture, pause des futures, marché fermé, jour férié) : `#mt[data-moment]` règle
  la lueur du haut (`--mt-amb`, `@property`, transition de 3 s), les blocs mis en avant (`.avant` : halo à leur couleur,
  `mtMiseEnAvant`), la pastille et la phrase du briefing ; un trait de lumière traverse la salle quand le moment change
  (`mtBalai`).
- **Le plan du jour** (`mtPlan`, `data.rituals[aujourd'hui]`) : dans le briefing (`mtPlanHTML`) le feu et la taille
  (`EQ_FEUX`), le score affiché sur 20 (`eqScoreFiche` → `aff`), l'heure où l'équation a été posée, clip, **branche à
  attendre** (un conseil, comme l'équation v3 : « attends T2 → T3 », `T4+` au-delà ; `mtPlanBranche` / `mtPlanBrN`),
  amplitude et heure de tes comptes ; sur chaque compte de « Tes comptes » une ligne « Ton plan » (`mtPlanCompteHTML` :
  « 2 contrats max · attends T2 · amplitude ≥ 65 pts · Prime time · 15:30 → 17:30 » ; une fiche v2 garde la branche
  choisie, « branche T2 (conseil : attends T3) » ; journée au stop : « aucune entrée aujourd'hui ») ; sinon « Poser mon
  équation » (ou « La terminer », verre doré),
  qui ouvre l'équation **par-dessus la salle** (`mtEquation`, `html.mt-actif #eq{z-index:2250}`), relue à sa fermeture
  (`mtEqVeille`). Rien le week-end.
- **Personnaliser → Ton assistant** (`mtAsEditHTML`, `pref.as` = `{cine, delai, flash, duree, flat, jalons, niv, pause}`,
  `mtAsPropre`) : interrupteurs et pastilles, et **Essayer** (`mtEssaiCine` : un compte à rebours de 10 s puis un faux chiffre ;
  `mtEssaiFlash`), marqués « Essai ».
- Le focus clavier de la salle est blanc (ou à la couleur du bloc), plus l'or de l'app ; une plaque qui s'ouvre prend le
  focus sans anneau. Lecteurs d'écran : `#mt-vif` (assertif) et `#mt-vif-p`. Mouvement réduit : toutes les informations,
  sans animation. Dans les tests, l'horloge de Playwright (`p.clock.pauseAt` / `runFor`) mène aussi les animations CSS.
- **À valider avec l'utilisateur** (valeurs de départ) : 30 s avant l'annonce, chiffre montré 12 s, salle rendue au bout de
  90 s sans chiffre, titres 8 s, pause 5 min, respiration 5 s / 5 s ; fermer le compte à rebours l'annule pour toute
  l'annonce ; titres en grand = « urgents » du fil (le rouge de FinancialJuice) et « Tes mots » (ni données US, ni titres de
  plus de 10 min) ;
  cassures de niveaux sur des cours différés (~10 min, désactivables) ; ambiances et blocs mis en avant par moment
  (`MT_MOMENTS`) ; le fil FinancialJuice relu toutes les 5 s pendant l'attente d'un chiffre (vérifier leurs conditions).
- Couleurs : le plan du jour (vert / ambre / rouge) et le filet du titre en grand sont en **couleur pleine** (jamais de
  dégradé sur le vert ou le rouge) ; seuls le voile du compte à rebours et les halos d'ambiance restent en lumière diffuse.

**Les news expliquées** (`outils/trading/news.js` et `news.css`, injectés après `biblio.*` ; préfixe `mtNx`, état `MTNX` ;
demande de l'utilisateur, 13 octobre 2026 : « expliquer les news importantes quand elles sortent, qu'on puisse cliquer dessus et
avoir une explication et également savoir si c'est positif ou négatif pour le Nasdaq, et les news importantes également mais pas
urgentes ») — **une lecture des réactions habituelles du marché, jamais une prévision ni un conseil d'achat ou de vente** (la
plaque le dit en pied ; jamais « achète » ni « vends ») :
- **Le moteur** (`mtNxLire(en, fr, {rouge})` pour un titre, `mtNxLireEvt(e, r)` pour une annonce de l'agenda et son chiffre ;
  sans rien de la page, testé sur de vrais titres) : **le lexique** `MT_NX_THEMES` — 19 thèmes (la Fed, taux et obligations,
  inflation, emploi, croissance et consommation, droits de douane, Chine, géopolitique, poids lourds du Nasdaq, semi-conducteurs,
  résultats d'entreprises, pétrole et énergie, dollar, le marché, budget américain, banques et crédit, intelligence artificielle,
  immobilier, actualité), chacun avec ses mots **anglais et français** (le fil peut être traduit ; mots entiers, sans casse ni
  accents, `mtNxRe`), son poids, sa couleur (celle d'un bloc de la salle), son ampleur habituelle, ses signaux de ton
  (`plus` / `moins` : « rate cut » soutient, « tariffs » pèse…), ce qui l'affaiblit (`contre` : une obligation allemande pour
  les taux américains…) et ses mouvements (`MT_NX_MV` : « Nasdaq futures drop
  0.6% ») ; `MT_NX_EXCL` (11 motifs jamais importants : échéances d'options, fixing du yuan, adjudications de bons à court terme,
  fins de discours, récapitulatifs de séance, statistiques de la CFTC…) ; `MT_NX_AMORTIS`
  (avis de banques et d'analystes, agences de notation, sources étrangères : comptent moins). **Important = score ≥ 3**, jamais un
  titre exclu ; un rouge de FinancialJuice reste **urgent** quoi qu'il arrive. **Les chiffres américains** (« Actual … (Forecast
  …, Previous …) », `mtNxChiffre`) passent par **la table des indicateurs** `MT_NX_IND` (44 : CPI et sous-jacent, PPI, PCE,
  salaires, ECI, NFP, ADP, chômage, inscriptions, JOLTS, ventes au détail, PIB, ISM et PMI, confiance, immobilier, décision de
  la Fed, stocks de pétrole…) : ce que c'est, pourquoi ça compte, **le sens habituel pour le Nasdaq** d'un chiffre au-dessus / en dessous des
  attentes (`haut` / `bas` ; un chiffre à double tranchant — emploi, croissance — le dit : « l'économie tient, mais les baisses
  de taux s'éloignent »), la surprise calculée (`mtNxSurprise` : écart en points ou en %, nette / forte selon le pas de
  l'indicateur ; `inv` pour le chômage). Une donnée US publiée est « Importante » si son ampleur habituelle n'est pas faible ou
  si sa surprise est forte, sinon seulement « Donnée US ».
- **Le verdict pour le Nasdaq** (`MT_NX_V`) : **plutôt favorable** (▲, le vert d'Apple : positif), **plutôt défavorable** (▼,
  rouge), **neutre** (●, gris d'Apple), **à double tranchant** (◆, orange) ; « Selon le chiffre » pour une annonce à venir (les
  deux scénarios côte à côte). **La pastille** `.mt-nx-v` (`mtNxPilHTML`) : la pastille d'Apple (capsule `#2C2C2E`, sans
  bordure), le symbole à la couleur du verdict, le texte blanc, la bulle « Pour le Nasdaq : … » ; dans le fil, le briefing, le
  titre en grand, le compte à rebours.
- **La plaque d'explication** (`#mt-nx`, z-index 29 dans `#mt` : sous les bulles, les titres en grand, la pause et le compte à
  rebours ; `mtNxOuvrir`, `mtNxFermer`, `mtNxRendre`) — ouverte par un titre du fil, une annonce du calendrier, « Comprendre ce
  chiffre » du chrono, « Comprendre » d'un titre en grand ou du compte à rebours : dialogue modal (la salle `inert`, le focus
  gardé dedans, Échap ferme et rend le focus à ce qui l'a ouverte, ← → ou ‹ › passent au titre ou à l'annonce voisins, « 3 / 11 »),
  voile flou sur la salle ; **au style d'Apple** (le Mode Trading garde ses couleurs de blocs) : la feuille de verre épais (flou
  de 36 px, 32 px de rayon, filet clair, aucune bordure ni lueur de couleur), la couleur du thème seulement dans les tuiles
  d'icône, des cases grises sans bordure, les titres de section en gris ; **au téléphone, une feuille en bas d'écran** (poignée,
  cibles de 40 px). Contenu : le niveau (Urgent en rouge FinancialJuice, Important, Donnée US, Annonce · impact), le thème,
  l'heure ; le titre en français et l'original (« VO ») ; **le verdict en grand** et l'ampleur habituelle (faible / moyenne /
  forte) ; pour un chiffre, réel / prévu / précédent et la surprise (au-dessus en ambre, en dessous en bleu clair, comme le
  chrono) ; **Ce que ça veut dire** (ou « Ce que c'est »), **Pourquoi ça compte**, **Pour le Nasdaq** (« D'habitude… » ; les
  deux scénarios, les forces en jeu d'un chiffre à double tranchant, ce que les contrats fed funds attendent `mtNxRegime`), **À
  surveiller ensuite** (`mtNxSurv` : la prochaine annonce du thème dans l'agenda, la réunion de la Fed et sa probabilité, les
  rendements, la cote de l'entreprise et ses résultats, le pétrole, le dollar, le VIX, le NQ — chacune mène à son bloc,
  `mtNxAller`) ; en pied, d'où vient la lecture (« Lecture Minotor (règles) » ou « enrichie par l'IA (Claude) ») et
  l'avertissement — plus de lien vers la source (18 octobre 2026) ; l'original anglais d'une annonce est marqué « VO ». Le contenu se redessine quand le fil, la traduction, l'IA ou
  les cours changent, sans toucher au focus ni au défilement (le voile et la plaque ne rejouent pas leur entrée).
- **L'IA, optionnelle** (`api/explique.js`, `mtNxIA`) : seulement si **`ANTHROPIC_API_KEY`** est posée dans les variables
  d'environnement du projet Vercel (Settings → Environment Variables, puis un redéploiement) ; modèle `claude-opus-5-5`
  (`MINOTOR_IA_MODELE` pour en choisir un autre), appel HTTP direct à l'API Messages (pas de dépendance npm : les fonctions du
  projet n'en ont aucune), sortie JSON contrôlée par un schéma (`output_config.format`, effort bas, 4 000 jetons au plus, 20 s
  au plus ; `vercel.json` donne 30 s à la fonction), relue (`valider` : textes, verdict, ampleur, thème) et **écartée si elle
  ressemble à un conseil** (« achète », « vends », « il faut acheter »… : `conseil`) ; demandée **au clic seulement**, d'après
  l'identifiant du titre (le serveur relit le titre dans le RSS de FinancialJuice : personne ne peut lui faire expliquer autre
  chose), gardée 24 h en mémoire et au CDN (`s-maxage=86400`). Sans clé : `{ia:false, raison:'cle'}`, la salle ne la redemande
  plus de la séance (`MTNX.iaKo`) ; en cas d'échec, l'explication à règles reste. La clé n'est jamais écrite dans une réponse ni
  dans un journal.
- **À valider avec l'utilisateur** : la table des indicateurs (sens habituels et ampleurs), le lexique (thèmes, mots, poids,
  seuil d'« Important »), les exclusions et les sources amorties ; l'activation de l'IA (la clé, son coût) ; les conditions
  d'usage du RSS de FinancialJuice et de Google Traduction avant d'ouvrir à tous.

**La bibliothèque** (`outils/trading/biblio.js` et `biblio.css`, préfixe `mtBib`, état `MTB` ; demande de l'utilisateur :
« une bibliothèque ultra complète sur l'ensemble du trading… des graphiques ») — le bouton « Bibliothèque » de la barre (à
côté de Personnaliser ; le plein écran se cache sous 520 px) ouvre `#mt-bib` (`mtBibOuvrir`, plaque de verre, plein écran
sous 860 px, la salle `inert`, focus gardé dedans, Échap ferme et rend le focus au dernier bloc ajouté — sinon au bouton) :
recherche sans accents (« cpi », « 10 ans »), **rail des catégories** (flèches, Début, Fin ; « Macro US » a ses sous-rubriques
Inflation, Emploi, Croissance, Immobilier, Confiance), puis **une carte par élément** (`mtBibCarte` : icône et liseré à la
couleur de sa catégorie, nom, phrase en français, **aperçu vivant** — mini-courbe, ou barres autour de zéro pour une série macro,
chargé quand la carte paraît, `mtBibObserver` —, dernier chiffre et variation, « Ajouter » / « Ajouter encore », « Déjà dans ta
salle ×N », « Voir »). **116 éléments** (`MT_BIB`, `mtBibDef`) en 11 catégories (`MT_CATS`, chacune la couleur d'un bloc fixe de
même nature : Indices US 8 azur des niveaux, Taux 14 sépia, La Fed 5 framboise, Volatilité et sentiment 14 rose
du mouvement, Macro US 28 violet du chrono, Actions et secteurs 14 bleu des poids lourds, Matières premières 7 orange, Devises 8
argent, Crypto 3 magenta, Monde 10 acier, Outils et comparaisons 5 lavande). Types (`MT_BT` → `mtBib*`) : **actif** (Lightweight
Charts, ligne ou bougies, à l'unité de temps — 5 min par défaut —, dernier cours, variation, réticule ; le graphique libre et
« Un actif au choix » prennent un symbole Yahoo, `mtSymNorme` : « es » → `ES=F`, « nvda » → `NVDA`), **rendement**, **courbe**, **pente**, **Fed**
(probabilités, trajectoire), **macro** (`mtBibMacroBloc` : niveau, variation sur un mois ou un an selon la série, Dernière /
Précédente / Sur un an / **Prochaine** — lue dans l'agenda Forex Factory par l'expression `ff` de l'élément —, « Pour le NQ » :
ce qu'un chiffre fort ou faible fait d'habitude, jamais un conseil ; barres neutres, jamais vert / rouge), put / call du CBOE,
peur et avidité de CNN (`mtBibFg`), structure par terme du VIX, Nasdaq 100 (plus fortes hausses et baisses, largeur, résultats
à venir), secteurs, monde, **performance relative** (en % depuis la première bougie affichée, qui suit le glisser ; 1 h par
défaut, comme un **rendement**), **corrélation glissante** du NQ (20 / 60 séances, une clôture par
jour), liste de cotes. Les prix seuls sont vert / rouge plein ; un taux, un indice de sentiment ou un chiffre macro est neutre ou
à la couleur du bloc ; aucune flèche « acheter / vendre ». **Chaque ajout est un bloc de la grille** comme les autres (bougé,
redimensionné, masqué — pastille à sa couleur —, et **retiré** : « Retirer de ma salle » dans Personnaliser ou ses réglages,
`mtBibRetirer` → `jdConfirmer`), posé en bas de la colonne la plus courte ; **plusieurs fois le même avec d'autres réglages** :
`pref.biblio = {'bib-xxxxxxx': {e (l'élément), r (réglages : u, per, style, sym, vue, syms, avec, fen), n}}` (`mtBibPropre`,
`mtBibReglages`), dans `jd-mt`. Réglages par la roue de l'en-tête du bloc (`.mt-bb-r`, `mtBibReglages_`) ; l'unité de temps (ou
la période) en sélecteur segmenté d'Apple sous le titre. `mtBlocInfo(b)` = `MT_BLOCS[b]` ou l'instance (`mtBibInfo`). Rendu
détaché puis posé, redessiné seulement si la donnée a changé (signature) : le réticule reste ; relu chaque minute (`mtBibMinute`). Graphiques : `mtGraphe` (Lightweight
Charts par `sgLib`, Geist, réticule blanc, molette laissée à la page, heure de Paris ; SVG en secours) et `mtSvgLigne` (SVG maison,
survol). **Une source muette ne casse jamais un bloc** : « Source indisponible · HH:MM » en pastille, le reste du bloc tient.
**Les unités de temps** (demande de l'utilisateur, 19 octobre 2026 : « le graphique du Nasdaq et tous les autres graphiques
avec du 5 minutes, 15 minutes, 1 heure et 4 heures ») : le graphique des obligations US, chaque **actif**, chaque **rendement**
et la **performance relative** ont, à la place des périodes, le sélecteur **5 min · 15 min · 1 h · 4 h · Jour · Semaine**
(`mtUniRail`, le sélecteur segmenté d'Apple, ← → Début Fin, `mtRailTouche`) — 5 min sur cinq jours, 15 min sur un mois, 1 h
sur trois mois, 4 h sur un an, Jour sur deux ans, Semaine sur dix ans. Le graphique s'ouvre sur ses 100 à 200 dernières
bougies (`mtUniN`) ; **on remonte le temps en le faisant glisser** (au doigt à l'horizontale ; la molette fait toujours
défiler la salle) ; sa place est gardée le temps de la visite (`MTG.vues`) ; au bord où il continue, les heures de l'axe
s'effacent en fondu (`mt-g-ga` / `mt-g-gd`). **Le 4 h** est réuni dans `api/serie.js` (`agreger4h`, `ancreDe`) à l'heure de
la place, changements d'heure compris : un future du CME sur la journée de New York (18:00, 22:00, 02:00… ; la dernière
s'arrête à 17:00), une action ou un indice sur sa séance (9:30, 13:30), la crypto sur minuit UTC, le reste sur 18:00 à New
York. **La variation** : de 5 min à 4 h, la séance face à la clôture d'avant ; en Jour et en Semaine, les bougies affichées
(« sur les 100 séances affichées », « du 1 avr. 2026 au 17 août 2026 »), qui suivent le glisser. Réglages `r.u` et
`pref.obl.u`, les anciennes périodes reprises (`MT_PER_UNI`). Restent en périodes (des clôtures ou des tableaux) : les pentes,
les séries macro, la corrélation, les secteurs, le monde, la liste de cotes, la structure du VIX, le put / call, la peur et
l'avidité, la Fed, la courbe des taux, le Nasdaq 100 ; les petites courbes gardent la leur. **Choix validés par l'utilisateur**
(19 octobre 2026 : « Je valide tes choix, c'est parfait ») : 5 min par défaut (1 h pour un rendement et la performance
relative), la performance relative en % depuis la première bougie affichée (plus la base 100), l'ouverture sur les 100 à 200
dernières bougies, le fondu des heures de l'axe, les rendements de 5 min à 4 h seulement pendant leur séance de Chicago (rien
la nuit sur le 3 mois, le 5, le 10 et le 30 ans) et le 2 ans sur cinq séances au plus, le 4 h calé sur la journée du CME.
**Données** : `api/serie.js` (Yahoo `v8/chart` — `?s=SYM&i=5m|15m|1h|4h|1d|1wk`, bougies à l'unité ; l'ancienne forme
`?p=1J…10A` gardée pour le cockpit Swing et la Communauté — et `spark` — `?l=` jusqu'à 20 symboles, clôtures, `&i=` ou `&p=`
—, CDN de 60 s à 6 h selon l'unité ; non documenté), `api/macro.js` (`?id=` / `?l=` jusqu'à 12 ; `M` = 33 séries : BLS —
les pages `data.bls.gov/timeseries`, l'API v1 sans clé en secours, quota bas —, DBnomics pour le BEA et la Fed (PCE, PIB,
revenus, production industrielle, M2, bilan de la Fed), Census (ventes au détail, mises en chantier, permis, ventes et prix des
maisons neuves : zip des séries, lu sans bibliothèque), DOL (inscriptions au chômage), université du Michigan (CSV), Fed de New
York (Empire State — l'ISM n'est pas public —, taux effectif), CBOE (put / call, fichiers de leur CDN, non documentés), CNN
(peur et avidité, non documenté) ; caches mémoire 1 à 3 h, CDN 1 à 6 h), `api/taux.js` `q=histo`, `api/marche.js` `q=ndx` /
`q=resultats100` (API publique de Nasdaq, non documentée). Muets ou refusés au relevé : FRED (depuis Vercel), les fichiers
de téléchargement du BLS (403), le BLS de DBnomics (arrêté à janvier 2025), l'ISM, la NAR et la FHFA, l'API du Census (clé),
le RVX et le MOVE de Yahoo. Test : `mtbiblio.mjs` (sources sur relevés réels `mt-biblio.json` du 13 octobre 2026, les unités
de temps sur des bougies fabriquées `mtfab.mjs` — séances, week-ends, changements d'heure —, les deux blocs des taux, la
bibliothèque, les 36 types dans la salle, réglages, sources muettes, clavier, mobile).

### La page de l'Empire (`outils/empire/empire.js` et `empire.css`)

Refaite une deuxième fois, **au style d'Apple** (choix de l'utilisateur, 13 octobre 2026 : « Empire, faut me refaire toute la
page », « c'est pas dans l'esprit du site » ; la salle de contrôle d'avant — pupitre, sol, halo, mot géant, matière certificat,
édifices à fenêtres, ruines déchiquetées — est retirée : ne pas y revenir). Avec le nouveau design, `renderEmpire` dessine l'hôte
`#emp` (`data-casse="non"`, `empRendre`) ; l'ancien thème garde la carte d'autrefois (`mapx*`, `#emp-host`, arrêtée et vidée en
v2). Préfixe `emp-`, état `EMP` (`chron`, `terres`, `ouv` = listes dépliées, `cap`). Les pièces du socle (`apAnneau`, `apProg`,
`.ap-gr` / `.ap-li` / `.ap-tu`, `.ap-badge`, `.ap-date`), le verre sombre du site, les symboles `JD_SF` par `empSF` (`EMP_SFX`,
vide : `symboles.py` place déjà chaque tracé sur la grille 56 × 56) ; mise en page par requêtes de conteneur `emp`. Le vert ne dit qu'un
gain (payouts, net positif, validé ou payé), le rouge une perte ou une ruine, l'or seulement l'action principale ; le reste blanc
ou gris.
- **L'en-tête** : « Empire » en grand titre, sa phrase grise.
- **La carte héros** `#emp-salle.emp-hero` (zones : l'anneau, le titre, l'âge, les actions) : le **niveau** dans l'anneau d'XP
  (`apAnneau(N.p)`, gris neutre, « Niveau » et le chiffre au centre), le **titre** (le plus haut personnage débloqué de
  `MD_SKINS`), « 10 059 XP · encore 601 XP avant le niveau 14 » (`mdNiveau`), l'âge de l'empire (`empAge`, la règle de
  `mapxAge`) en `.ap-badge` grise puis sa phrase (seul son montant en vert / rouge), l'action principale **« Entrer dans
  l'empire en 3D »** (`.emp-b1`, capsule teintée d'or `--ov-*` ; `m3Ouvrir` → `mdOuvrir`) et « Mes comptes » (`.emp-b2`, capsule
  de verre d'`apple.css`).
- **Cinq tuiles neutres** `.emp-k` (chiffre `.emp-k-v` blanc) : édifices, payouts (le reçu du registre, en vert, « $ pour 1 $
  investi »), séances (`statsCalc()` **sans argument**), conquête (validés / challenges terminés, l'anneau partagé validés vert /
  tombés rouge), or (`mdOr`, sinon le net réel).
- **Ce qui se construit** `#emp-cite` : **la ligne d'horizon** (`empHorizonHTML`, `.emp-bat`) — une barre pleine par compte, du
  premier au dernier, autant que la largeur en permet (`empCap` : 3 px au moins, 2 px entre deux, 140 au plus ; « les N derniers
  sur M » ; redessinée quand la largeur change), haute comme la taille du compte : chantier = piste `#2C2C2E` et sa part bâtie
  `#636366` à la hauteur de son avancement, financé en cours gris `#8E8E93`, validé ou payé vert, ruine rouge et basse ; au survol
  les autres passent à une teinte pleine plus sombre (jamais d'opacité), bulle `data-tip`, clic = la fiche. Puis quatre listes
  groupées (2 × 2, une colonne sous 700 px) : chantiers (avancement `apProg` gris, %), validés (date, P&L du challenge), financés
  (payouts du registre rattachés par `mapxDonnees`, en vert), ruines (raison, date) ; 4 lignes puis « Afficher les N autres » /
  « Réduire » (`EMP.ouv`, le focus reste sur la ligne) ; une ligne = la fiche (`empOuvrir`).
- **Les missions du jour** `#emp-mis` (`mdmListe`, jour et semaine seulement) : à faire, la ligne entière mène (« Y aller › » →
  `empAller` ; au téléphone le chevron seul, le libellé reste lu) ; faite / remplie / pas de séance / pas cette fois en
  `.ap-badge` ; progression `apProg` et « 0 / 3 » ; dans l'en-tête l'anneau du jour (vert seulement quand tout est fait).
- **Tes terres** `#emp-terres` : une ligne par prop firm (`mapxDonnees().terrs`, du meilleur net au moins bon) — logo, comptes ·
  debout · payouts, reçu (vert) au-dessus de dépensé (rouge) en barres pleines à la même échelle (sous le nom quand la page fait
  moins de 780 px), le net vert / rouge, « % validés · ×ROI » ; 6 puis « Voir les N terres ».
- **À débloquer** `#emp-deb` : les personnages en tuiles (le symbole de ce qui les débloque, cadenas sinon), les trois plus
  proches (`apProg`), d'où vient ton XP (la part de chaque fait lue sur `mdNiveau` lui-même).
- **La chronique** `#emp-chron` : les 12 derniers mois en barres pleines (victoires vertes au-dessus, chutes rouges en dessous,
  chaque moitié haute comme son plus grand mois), **les temps forts** (premier édifice, meilleur mois, plus gros payout, mois le
  plus dur), puis les événements (`mapxDonnees().evts`, 8 puis 60), chacun sur sa page de calendrier `.ap-date` (le jour écrit
  en capitales), un payout en vert, clic = la fiche.
- **Compte neuf** : la carte héros (« Ajouter un compte » en action principale, le 3D à côté), « Comment l'empire grandit » en
  quatre lignes (`.emp-pa`), les personnages à débloquer. Sans le monde chargé, niveau, or, personnages et missions s'effacent
  sans rien casser.
- **Arrivée** (`window.empEntree` posé par `switchView`, classe `emp-entree` 2,6 s) : cartes en fondu qui monte, anneaux qui se
  tracent, pistes qui se remplissent, barres qui poussent, chiffres qui comptent ; un redessin (liste dépliée) ne rejoue rien ;
  rien en mouvement réduit. En sortant du monde, la page se redessine (crochet `MD_CROCHETS.fermer`). Injecté par
  `python3 outils/comparateur/injecte.py` (styles avant `responsive.css`, code après les comptes). Test : `empire.mjs` (1440 900,
  1280 800, 390 844, 360 740) ; `apple.mjs seul=empire` : rien.

### Le monde Minotor, le jeu de l'Empire (`outils/monde/`)

Avec le nouveau design, « Entrer dans l'empire en 3D » (`m3Ouvrir`) ouvre **un nouveau monde** (`mdOuvrir`, `#md`, z-index 2150) ;
l'ancien monde 3D (`m3*`) ne sert plus qu'à l'ancien thème. Choix de l'utilisateur : « un vrai jeu, parfait », **réaliste** (« va loin
dans le détail » : constructions, eau, ciel, temps, sol), des constructions **logiques** (jamais sur une pente), **nager**, une **nuit où
l'on voit bien** (« on voit pas bien »), un **open world** où les traders se croisent, des **skins débloqués par le niveau** ; puis un **sol
sans défaut**, **les logos des firmes partout**, et du sens (missions liées au trading, ton empire raconté, embellir sa cité, défis entre
traders). Le 11 octobre 2026, l'utilisateur a choisi **la Grèce antique**, dans l'univers de la marque (le Minotaure) : la ville moderne,
les voitures et les yachts d'avant sont remplacés par **une cité antique** (maisons blanches et ocre à tuiles, palais minoens, stoas,
temples, agora, théâtres, voies dallées, braseros, ponts de pierre en arches, port antique), **Cnossos et le Labyrinthe du Minotaure**,
**le temple de chaque firme** (logo au fronton), **des chevaux et des chars**, **des trières, des galères et des barques**, **des skins de
héros**, des textes au fil du mythe (le challenge = ton Labyrinthe, la Discipline = ton fil d'Ariane), **les Travaux** (missions) et
**les Jeux** (défis) ; puis (« va sur Internet pour être le plus performant en design et en jeu », 14 octobre 2026) **de vraies
statues grecques** (les moulages scannés du musée national du Danemark, domaine public), **le fil d'Ariane** (le jour où ton bilan de
Discipline est fait, un fil rouge te guide dans le Labyrinthe), **des cyprès**, la frise et la double hache de Cnossos. Aucun son,
aucun confetti. Fichiers (injectés après le Mode Trading par `python3 outils/comparateur/injecte.py`,
dans l'ordre terre, bati, ville, rue, montures, sol, nature, eau, mer, ciel, perso, jeu, reseau, enseignes, missions, empire, deco,
defis, statues, ariane). **La page de l'Empire** (`outils/empire/`) lit `MD_SKINS`, `mdFaits`, `mdNiveau`, `mdOr`, `mdmEtat`, `mdmListe`, `mdmDuMonde`,
`MD_CROCHETS.fermer` : garder ces noms et leurs signatures.
- `monde-terre.js` — **un archipel identique pour tous** (`mdPlanMonde`) : **Cnossos** au centre (`W.hub`, `MD_HUB_R` 140 m), une île par
  prop firm du comparateur (rangées par identifiant, `MD_ILE_R` 110 m, anneau `MD_ANNEAU` 465 m), un pont de la cité à chaque île, des
  passerelles entre voisines, trois pontons au port de Cnossos (34 m). **Urbanisme** : Cnossos **en étoile** (`MD_ETOILE` : l'agora et le
  Labyrinthe au centre, deux boulevards circulaires, une avenue par pont, des îlots de palais, un quai à pic) ; chaque île **en damier**
  (`mdUrbanisme` : pas de 35 m = îlot de 27 m + rue de 8 m, trottoirs de 2,5 m à 15 cm de haut `MD_TROT_H`, le temple de la firme sur sa
  place, une avenue vers le pont), la nature autour (plage, talus, colline). Les parcelles (`lots`, quatre de 11 × 11 m par îlot, 36 à 44
  par île, 72 à Cnossos) sont aplanies (`mdHaut` : fondations exactement de niveau) ; `mdSolMarche` (le trottoir compris) pour la marche.
  `mdPeupler` : les comptes du trader sur l'île de leur firme (`cpfPfTrouver`) ; île pleine = les plus vieilles ruines déblayées,
  comptées par **le mémorial** de la place (`W.memoriaux`). **Les trottoirs du bord de la ville** (`U.bandes`, rectangles en (u, v)) :
  une rue sans îlot d'un côté a quand même son trottoir à bordure, les carrefours du bord sont bordés et leurs angles refermés ; rien ne
  se chevauche ; `mdTrottoir` et `mdDistVille` les connaissent.
- `monde-ville.js` — **la cité, faite en code** (plus aucun kit d'immeubles) : des pièces (`MdbP` : listes `tj` toujours, `pr` de près,
  `lo` de loin ; formes `mdvGeo`) posées en instances (`MdInst`, par groupes de distance, `MDV_PRES` 52 m). **Les maisons** (`mdbMaison` :
  enduit blanc ou ocre `MDV_ENDUITS`, toit de tuiles à quatre pans, volets peints, parfois un portique, une échoppe à auvent, un balcon de
  bois) ; à Cnossos **les palais minoens** (`mdbMinoen` : colonnes rouges évasées vers le haut — en enduit mat, comme celles de la colonnade
  de l'agora : peintes en marbre, elles brillaient comme du plastique —, toits plats, terrasses à pergola) ; au
  premier rang des îles, **des stoas** (`mdbStoa` : portique dorique, boutiques sous le portique, deux hermès aux bustes d'Homère et de
  Socrate — `monde-statues.js` —) ; sur chaque île (si un îlot entier y est libre), **un théâtre** sur un
  îlot entier loin de la place (`mdvTheatreIle`, `mdbTheatre` : cavea de neuf gradins de pierre blanche `MDV_TH`, murs de soutènement,
  orchestra et son autel, proskénion à colonnes, skéné tournée vers la place ; on entre dans l'orchestra par les parodoi) ; **le temple de
  chaque firme** sur sa place (`mdvTempleFirme` : périptère dorique 6 × 9, frise à triglyphes, logo au fronton `mdvLogoFronton`, lumineux la
  nuit) ; **Cnossos** (`mdvCnossos`) : **le Labyrinthe** (`MD_LAB`, `mdLabPlan` : sept anneaux de murs, un seul chemin de l'entrée à la salle
  du centre, `S.labyrinthe`), **le Minotaure de bronze** au centre (`mdMinotaure`), les braseros du feu sacré, les tas d'or du trésor, la
  colonnade circulaire de l'agora (coupée au droit des avenues). **Un compte = un édifice** (`mdSpecCompte`) : challenge en cours = chantier
  (les colonnes montent tambour par tambour avec la progression, échafaudage, chèvre à poulie, roue à cage, blocs à terre), validé = temple
  achevé et son étendard vert, financé = temple à quatre colonnes, financé qui a payé = **temple doré** (chapiteaux, acrotères, boucliers et
  étendard d'or), live = **tholos de porphyre**, cramé = **colonnes tombées**. `S.edifices` (une ligne par édifice, sa `sorte`, `n` parcelles).
  **Les matières** (`mdVilleMats`, clés de shader regroupées : peu de programmes) : textures Poly Haven (enduit, tuiles, pierre de taille,
  pierre blanche, maçonnerie, bois, voie, dallage) plaquées en coordonnées locales (`mdvTexMat`, nuances, pied des murs sali), marbre aux
  veines discrètes (`mdvMarbre`) et **fûts cannelés** (vingt cannelures en relief calculé, effacées au loin et quand elles ne couvrent plus
  quatre pixels : sinon elles moirent), bronze patiné, porphyre, fenêtres qui luisent la nuit ; uniformes `MDV_U` (nuit, temps, pluie qui
  mouille `mdvMouille`). Les flammes (`feu`, `feuSacre` qui brûle aussi le jour) : mélange normal, jamais additif (elles blanchissaient).
  **Piège de three r128** : une matière qui prend une teinte par exemplaire (`MDV_TEINTE` : `instanceColor`) ne se partage jamais avec
  des instances sans couleur — three ne recompile pas pour elles, la première dessinée impose son programme à l'autre (les colonnes
  rouges de l'agora devenaient blanches) : leur donner leur matière, ou une couleur d'instance à 1.
- `monde-rue.js` — **les voies dallées** de basalte (`voie`), trottoirs à bordure, places et quai dallés, **ponts de pierre en arches**
  (`mdPonts`), **les braseros** sur colonne de bronze à la place des lampadaires (`mdLampadaire`, `S.lumieres` : ils éclairent la nuit ;
  près de 1 800 dans l'archipel : au loin, vasque et flamme à six pans et sans ombre, `mdvTLoin` — une instance qui porte ombre est
  dessinée une seconde fois dans la carte des ombres, où qu'elle soit), les
  arbres d'alignement, bancs, fontaines ; les bornes où sont attachées les montures (`mdBordRue` → `mdvhGarer`) ; **la circulation**
  (`MdTrafic` : cavaliers et chars **à droite**, ils tournent aux carrefours, s'arrêtent devant le joueur et derrière une monture laissée
  sur la chaussée — `laisse`, `mdvhDemiL` : jamais l'un dans l'autre —, puis la **doublent par la gauche** quand la voie d'en face est libre
  sur 42 m, `c.dep`, `c.decC` ; un coincé loin de tout regard passe). Les braseros d'une avenue qui mène à une firme sont notés dans
  `S.lampesBan` pour ses bannières.
- `monde-montures.js` — **les chevaux et les chars** (choix de l'utilisateur : « on remplacera les véhicules par des chevaux, des
  chars ») : le cheval de `3d/ville/cheval.glb` (« Horse » de Nicole Harris, **CC BY 4.0, crédits obligatoires**), que le jeu anime lui-même :
  le pas, le trot, le galop, la course et l'arrêt (`MDCH_ALLURES`, `mdchCuire` : calculés sur ses 36 os puis **cuits en poses** dans une
  texture, lue par le shader — un dessin pour tous les chevaux, `MdChevaux` : près, loin, tapis, ailes), l'allure suit la vitesse
  (`MDCH_SEUILS`, `mdchAvancer`), les sabots restent au sol ; les robes (`MDCH_ROBES` : bai, alezan, noir, gris pommelé, isabelle, blanc,
  pie, Pégase) et les tapis de selle (`MDCH_TAPIS`, teintures antiques) peints par le shader ; **les ailes de Pégase** (`mdchAiles` : plumes
  dessinées une à une, rémiges écartées au bout) ; **les chars** faits en code (`MDCH_CHARS`, `MdChars` : char de course, bige, char de
  guerre, quadrige, char d'apparat ; caisse, roues qui tournent, timon, joug, chevaux attelés `D.xs`). Le catalogue `MDVH_CAT` (débloqué par
  les faits du trader comme les skins : bai, alezan et bige d'emblée ; noir et char de course à 10 séances ; gris et char de guerre au premier
  challenge validé ; isabelle et quadrige au premier financé ; blanc au premier payout ; pie à 5 journées vertes ; char d'apparat à 5
  payouts ; **Pégase** au premier live), `MDVH` (`mdVehiculesCharger`, `mdvhIds`). Attachées le long des trottoirs (une borne, un obstacle
  `mdvhObstacle`) ; `E` à côté (`mdvhProche`, `mdvhMonter`) ou « Mes montures » (`mdVehiculesOuvrir`, `#md-b-vh`, `mdVehiculeAppeler`).
  **Mener** (`mdConduire`) : Z / S presser et retenir, Q / D tourner (un cheval pivote à l'arrêt, un char tourne large), Maj au galop, Espace
  halte ; jamais dans l'eau ni sur un ponton, un char pas sur une passerelle (`mdvhSol`) ; chocs contre édifices, arbres, braseros,
  montures ; le cavalier assis sur le dos qui monte et descend (`mdvhSiege`, geste `moto` de `mdPoseConduite` : mains aux rênes
  `mdvhPoignees`, jambes le long des flancs), le cocher debout dans la caisse (geste `char`) ; plaque `#md-vh` (allure, km/h) ; `E` descend
  (`mdvhSortir`), la monture reste là ; la nuit, ta monture porte une lanterne (`C.phares` de `monde-ciel.js`). **Les PNJ** (`mdPnjInit`,
  `mdPnjFrame`) : 10 cavaliers et cochers (6 au doigt) aux tenues variées sur les montures de la circulation les plus proches ; au-delà,
  **des cavaliers figés** cuits en statues (`mdcavCuire`, `mdcavFrame`) : jamais une monture sans personne.
- `monde-sol.js` — le relief texturé (Poly Haven, CC0, `mdSolMat`) : sable mouillé au bord de l'eau, herbe et prairie mêlées, roche sur
  les pentes (projetée sur trois axes), neige ; le quai de pierre (`mdQuai`, la pierre de la cité), le fond de la mer. **Sans répétition ni
  flou** : chaque texture est lue deux fois (tournée, à une autre échelle) et mêlée par un bruit lent (`mdAT`, normales ramenées `mdATn`),
  le détail fin reprend de près (`prS`, moins de 24 m), les UV du relief sont les coordonnées du monde ; le reflet du ciel y est plus fort
  (`envMapIntensity` 1,5) ; un sommet plat reste en herbe. Le fond de la mer (−14,3 m) a la teinte du sable profond des pentes.
- `monde-nature.js` — les arbres du kit Stylized Nature (CC0) en trois niveaux (`MdForet` : le modèle complet à moins de 32 m, allégé
  à moins de 95 m, au loin un portrait peint au chargement `mdnPortraits`, toujours tourné vers la caméra), buissons, rochers ; l'herbe et
  les fleurs autour du joueur (`MdHerbe`). **Bien posés** (`mdSolMin`, centre et six points). **Les feuilles mortes** (`mdFeuilles`) sous les
  platanes, selon le mois (`MDN_SAISON`). `MdForet` garde de la place pour les arbres plantés en embellissant (`MDD_RESERVE`). **Le
  cyprès de Méditerranée** (`mdnCypresPreparer`, fait en code, aucun kit libre n'en a : une flamme vert sombre en touffes — creux plus
  sombres peints dans les sommets, relief calculé de près, matière `cypres` —, un tronc court ; « Cypres » et « Cypres_loin » rejoignent
  `MDV.pieces` et `MDN_TYPES`, son portrait lointain compris — le shader des portraits compte les essences) : un arbre de rue sur deux
  (`mdArbreVille`), toute l'allée du pont, les quatre angles de la place du temple (il l'encadre sans le cacher), des bosquets sur le
  plateau, le cyprès de la boutique. **Le pin parasol** (« PinParasol », même fabrique : un long fût nu qui penche, une branche vers chaque
  touffe du tour, la couronne plate en nuage de sept touffes — une au milieu, six autour, bombées dessus, presque plates dessous) : la
  promenade du quai de Cnossos et des bosquets du plateau. Aperçu rapide d'une essence faite en code, sans tout le monde : charger
  `three.min.js` et `monde-nature.js` (avec `var MDV={pieces:{}}`) dans une page vide, `mdnCypresPreparer()`, rendre `MDV.pieces[…]`.
- `monde-eau.js` — la mer : carte des fonds photographiée d'en haut au chargement (`mdEauFonds`), turquoise sur les hauts-fonds, bleu
  nuit au large, écume au bord, trois houles portées par le vent réel, reflet du ciel selon Fresnel, ronds de pluie ; profondeur lissée
  (`mdProf`), écume continue (`mdEn`), **le trajet du regard** (`chem` : l'eau s'opacifie selon la longueur d'eau traversée), l'eau
  s'efface au ras du sable (`rive`).
- `monde-mer.js` — **nager et tenir la barre** (choix de l'utilisateur). Le sol sous les pieds : `mdSolPied`. **Nager** : depuis une plage
  (on marche tant qu'on a pied, `P.mouille` ; on nage au-delà de `MD_NAGE_PROF` 1,15 m) ou d'un quai, d'un ponton (éclaboussure
  `mdEclabousser`) — jamais par-dessus le garde-corps d'un pont ; en surface (`MD_NAGE_Y` −1,05 m, `MD_NAGE_Y_PLACE` −1,32 m sur place), 2 m/s
  (3,2 avec Maj), sous les ponts, jusqu'au large (`mdNageR`) ; on ressort sur une plage ou un ponton (moins de 1,35 m) ; les coques
  repoussent le nageur (`mdBateauxRepousse`). **La barre** : `E` à côté d'un navire du port (`mdBateauProche`, `mdBarrePrendre`), debout au
  poste du timonier entre les deux rames-gouvernails (`mdBarrePoste`, donné par le navire) ; `mdPiloter` : rameurs et marche arrière,
  barre qui ne mord qu'en avançant, dérive, assiette, houle, sillage ; les rames battent selon la vitesse ; `mdBateauBloque` : ni haut-fond
  (tirant d'eau du navire, `mdBateauC`), ni pont, ni ponton, ni autre navire, ni le large ; plaque en nœuds. `E` lâche la barre
  (`mdBarreQuitter`) : sur un ponton ou un quai bas, sinon on plonge ; le navire dérive jusqu'à s'arrêter (`mdBateauxLibres`).
- `monde-ciel.js` — **le ciel de Paris** : soleil et lune à leur vraie place à l'heure de Paris (éphémérides), ciel physique (three.js
  Sky), nuages qui passent avec le vent, étoiles, lune et sa phase ; **la météo réelle** (`api/meteo.js` : MET Norway, secours Open-Meteo,
  cache 10 min) — pluie, neige, orage et éclairs, brouillard ; le sol se mouille, la cité s'allume la nuit. **Le reflet du ciel**
  (`C.envSc` → PMREM) est **un seul shader opaque** (encodé en RGBE : un objet transparent y écraserait l'exposant — n'y jamais mettre de
  transparent). **L'ombre du jour** : la clarté du ciel (`C.hemi`) éclaire ce qui est à l'ombre. **La nuit lisible** (choix de
  l'utilisateur) : la lune, sinon la clarté du ciel nocturne (`C.cielHaut`), une ambiance bleutée, le sol des rues qui renvoie une lumière
  chaude (`C.solNuit`), **la lueur de la cité** dans le ciel (`C.cielU`, `uCielNH`, `uCielNZ`) et dans le reflet (`uNuitH`, `uNuitZ`) ; **les
  lampes vraies** (`mdcLampes*`) : les 6 braseros les plus proches (4 au doigt) éclairent pour de bon (des `PointLight` qui passent d'un
  brasero à l'autre en fondu) et **la lanterne** de ta monture (`C.phares`, une `SpotLight` chaude) — elles n'existent que la nuit (les
  ajouter recompile les matières, une fois au crépuscule) ; les halos au sol (`l.halo`) sont hors du tone mapping. Réglages (puce de la
  barre du haut, `mdCielOuvrir`) : Heure de Paris / Toujours le jour, Météo de Paris / un temps choisi (`localStorage` `jd-monde-ciel`).
- `monde-bati.js` — **les navires de l'Antiquité, faits en code** (`MDNAV_TYPES`
  — `MDN_TYPES` est pris par la nature —, `mdnFaire`, `mdNaviresFaire` → `MDB`) : la **trière** (36 m, trois rangs de rames, éperon de bronze, yeux peints, acrostole, aphlaste,
  ornements d'or : une par payout, 9 au plus), la **galère** (24 m, un rang), le **navire marchand** (17 m, sous voile, cou de cygne,
  amphores sur le pont), la **barque** (7 m) ; la coque lissée station par station (`mdnForme`, `mdnCoqueGeo` : poix noire, bande peinte,
  tonture), la voile de lin au taureau de Minotor (`mdnVoileTex`), **les rames qui battent** (`M.rame` : pivot `aPiv`, `aRame` par navire,
  `mdnRame`). Dessinés en instances (`mdFlotteInstances`, `mdFlotteSync`) avec leurs matières à eux (`mdnMats`), un pavillon en tête
  de mât qui flotte au vent de Paris.
  Placement (`mdFlotte` de `monde-jeu.js`) : galères et barques à couple des pontons, puis une baie par navire entre deux ponts.
- `monde-perso.js` — **de vrais personnages** (choix de l'utilisateur) : modèles animés CC0 de Quaternius (`3d/persos/`), un squelette de
  65 os, visage, yeux, cheveux, tenues texturées, animations re-ciblées au chargement (`mdCibler`) ; `mdPerso(skin, app)` (le bonhomme
  d'autrefois `mdPersoSimple` en secours) ; jamais détruire ses géométries ni ses matières partagées (`mdPersoJeter`). **Allures**
  (`mdAnimerReel`) : repos, marche, jogging, sprint (les pieds ne glissent pas, `MD_ALLURE`), envol, air, réception ; immobile 9 s : bras
  croisés, téléphone ou discussion. **Gestes** : saluer (`mdSaluer`), bravo, danser ; en selle (`mdPoseConduite`), debout dans un char.
  **12 skins de héros** (`MD_SKINS` : `id` inchangés — recrue, apprenti, conquerant, finance, premier, serie5, marchand, serie10, live,
  chevalier, roi, minotaure — ; noms affichés : Citoyen, Éphèbe, Hoplite, Stratège, Thésée, Coureur d'Olympie, Armateur, Achille, Pythie
  de Delphes, Héraclès, Minos roi de Crète, Minotaure) ; leurs attributs faits en code : **casque corinthien** à cimier (`mdCasque`),
  **couronne de laurier** (`mdLaurier`), **bouclier rond et lance** dans le dos (`mdBouclier`), **peau du lion de Némée** et massue
  (`mdLion`), cape (`mdCape`), couronne (`mdCouronne`), cornes (`mdCornes`), aura, teintures (`mdTeinter`). **L'apparence** : corps Homme /
  Femme et 4 teints (`MD_TEINTS`), gardés dans `users/{uid}.monde` (`skin`, `corps`, `teint`). **Les faits** du trader (`mdFaits`) et **le
  niveau** (`mdNiveau`). « Ton personnage » montre un **portrait 3D** de chaque skin (`mdPortraits`).
- `monde-jeu.js` — la construction (`mdConstruire`, `renderer.compile` pendant le chargement), le rendu (ACES, soleil et ombres qui
  suivent le joueur, résolution qui s'adapte `mdQualite`), **marcher** (ZQSD / WASD / flèches, Maj, Espace, souris, pad au doigt ;
  `mdMarche` : ni dans un mur, ni sur une pente trop raide, glisse le long des obstacles, entre dans l'eau et nage ; 4,8 m/s, 7,6 avec Maj ;
  caméra commune `mdCamSuivre`) ; `mdFrame` : en selle `mdConduire`, à la barre `mdPiloter`, sinon `mdMarche` ; `E` (`mdInteragir`) :
  descendre, lâcher la barre, monter, prendre la barre, la fiche ; **la vue du ciel** (clic sur une île, « Marcher ici » `mdDescendre`,
  arrivée au pied du pont `mdArrivee`) ; **étiquettes** (`mdEtiquettesFrame` : aucune ne se chevauche, cachées derrière le relief ou un mur,
  jamais sous l'interface — `mdZonesUI`) ; mini-carte (le logo de chaque firme sur son temple) ; « Ton personnage » (`mdSkinsOuvrir`), « Les
  traders dans le monde » (`mdJoueursOuvrir`) ; « Les commandes » (`mdAideBascule`) porte **les crédits** (Quaternius et Poly Haven CC0 ; le
  cheval CC BY 4.0 ; météo MET Norway) et « Revoir le guide ». **Les crochets des modules** (`MD_CROCHETS`, `mdCrochets`) : `construit`,
  `pret`, `image`, `touche`, `echap`, `fermer`. Échap ne se lit qu'à l'appui.
- Le relief : une grille par île, à la taille de **toute sa pente sous-marine**, à la hauteur de cette île seule (`mdHautIle`), sans les
  carrés posés sur le fond (un plan à −14,3 m). Tout le décor reflète le ciel (`S.env`, refait quand le soleil a bougé ou que les nuages
  ont changé).
- `monde-reseau.js` — **l'open world** : présence dans `monde/{uid}` (`p` pseudo, « Un trader » pour un profil privé, `s` skin, corps et
  teint en un seul champ `mdSkinCode` « roi.f2 », `x y z r` — en selle ou à la barre, la place et le cap de la monture ou du navire —, `g`
  geste, ou `v:<monture>.<couleur>.<vitesse>` en selle (`mdvhCode`, `mdvhAutre` : la monture dessinée, le personnage dessus),
  `b:<navire>.<vitesse>` à la barre (`mdBarreCode`, `mdBarreAutre` : chez les autres, ce navire du port quitte son quai et suit), `nage` /
  `flotte` dans l'eau ; `t`, `v`), une écriture par seconde au plus en mouvement, un battement toutes les 12 s, effacée en quittant ;
  écoute de la collection (`onSnapshot`) ; plus de 45 s sans nouvelles = parti ; animés à plein régime de près, pas hors de l'écran ni
  au-delà de 260 m. Sans la règle, le monde reste jouable seul (`reseauKo` : « La salle commune n'est pas encore ouverte »). **Règle Firestore
  (publiée le 14 octobre 2026)** :

```
match /monde/{uid} {
  allow read: if connecte();
  allow write: if connecte() && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['p','s','x','y','z','r','g','t','v']);
  allow delete: if connecte() && request.auth.uid == uid;
}
```
- `monde-enseignes.js` — **les logos des firmes dans le monde** (choix de l'utilisateur) : chaque île porte les couleurs de sa firme
  (`jdFirmeCouleur`) — à Cnossos, au départ de chaque avenue, une **stèle « Avenue … »** (`totems`) ; des **bannières** aux braseros de
  cette avenue, du pont et de l'avenue de l'île (`S.lampesBan` : étendards de laine à grecque crème et frange, deux faces, une potence) ;
  sur le pylône de chaque pont, le **médaillon** de la firme ; au bout du pont, **les propylées** au-dessus de l'avenue (« Bienvenue chez … »
  côté pont, « À bientôt » côté ville ; `portiques`), posées là où leurs colonnes tombent sur les trottoirs (`mdeLibre`, `mdeArbre`) ; sur la
  place, le logo en **mosaïque** devant le temple. Propylées, stèles et médaillons s'éclairent la nuit (`uNuit`). Les logos du comparateur
  sont posés sur une tuile sombre comme sur le site (`mdeTuile`) ; chaque sorte d'enseigne = un atlas et un seul dessin pour toutes les
  firmes (`mdeAtlas`, `mdeMatiere`, case par exemplaire `aCase` ; atlas plus légers au doigt, `MDE_K`). `S.enseignes` : `portiques`,
  `totems`, `medaillons`, `mosaiques`, `cases`, `matBan` (les étendards d'embellissement la reprennent).
- `monde-missions.js` — **les Travaux** (les missions ; choix de l'utilisateur : « liées au trading »). Ils récompensent les **bonnes
  habitudes, jamais la prise de risque** : rien ne demande de trader, de gagner ni de prendre plus de positions ; un Travail « si tu
  trades » ne compte que les jours tradés. Chaque jour (`MDM_DEF`, lus dans les données — `mdmContexte`) : « Consulte l'oracle » (l'équation
  du risque, `rituals[jour].posee`), « Suis le fil d'Ariane » (le bilan de Discipline, `dscTenu`), « Ne lâche jamais le fil » (toutes les
  règles, `dscParfait`), si tu trades : « Hors de portée du Minotaure » (sous la perte max du jour, aucun compte cramé) et « Grave ta
  séance » (la note), « Écris sur la tablette » (le mot du jour) ; chaque semaine : trois oracles, quatre soirs au fil, **le repos du héros**
  (étiquette « Repos »), le conseil des sages (« Revue »), en bonus la toison d'or (un payout reçu) ; **deux Travaux du monde** par jour, les
  mêmes pour tous (`mdmDuMonde`) : trois propylées, 2 km à cheval ou en char, 150 m à la nage, la barre d'une galère, 3 îles, les trois
  gestes, le tour du Labyrinthe, **la traversée du Labyrinthe** jusqu'au Minotaure (`c.lab`), une épreuve des Jeux — comptés à chaque image
  (`mdmFrame`). Ils rapportent **de l'XP** (`mdFaits` → `xpM`, ajouté par `mdNiveau`) et **de l'or** (`mdOr` : 1 pour 25 $ de payouts reçus,
  plus celui des Travaux, moins ce que coûte la cité) ; bandeau sobre `#md-toast` (« Travail accompli », « Niveau N »). Le **suivi** en
  haut à gauche (`#md-mis`, replié sous 720 px, `localStorage` `jd-monde-mis`) ; « Y aller » (`mdmAller`). Données :
  `users/{uid}.monde.mis` = `{j, f, s, fs, c}`, `monde.xp`, `monde.or`.
- `monde-empire.js` — **ton empire raconté, au fil du mythe** : le **guide d'arrivée** (la première fois, `monde.guide`) — six étapes,
  la caméra vole vers ce qu'elles racontent (Cnossos et le Labyrinthe ; une île = une prop firm, ses propylées et son temple ; un compte =
  un édifice : le challenge est ton Labyrinthe ; une trière = un payout ; le mémorial ; les Travaux, l'or et les Jeux, la Discipline ton fil
  d'Ariane). Le **panneau « Ton empire »** (`#md-b-empire`, `mdEmpireOuvrir(onglet)`) : **Empire** (quatre chiffres, la légende de la cité,
  tes comptes île par île, « Y aller » devant l'édifice `mdEmpireAller`, la fiche), **Les Travaux**, **Embellir**, **Les Jeux**.
- `monde-deco.js` — **embellir sa cité** avec l'or : la boutique antique (`MDD_CAT`, `mddPiece` pour les pièces faites en code) — massif,
  buisson, jarre fleurie, amphores, rocaille, platane, cyprès, banc de marbre, brasero (il éclaire la nuit), hermès, étendard de la firme,
  autel des offrandes (son feu sacré), fontaine, colonne votive, le sceau Minotor, **ta statue de bronze** (`mdStatue`) ; les plus beaux
  s'ouvrent avec les réussites. **Les quartiers** (`MDD_QUARTIERS`) : les rues de tes îles d'emblée, leur nature dès un challenge validé,
  Cnossos dès le premier payout. **Placer** (`mddChoisir`, `mddZone` : jamais sur la chaussée, dans l'eau, sur la plage, en pente, ni sur
  un autre objet), R pour tourner, Entrée pour poser, Échap pour annuler ; **ranger** rend l'or. Données : `users/{uid}.monde.deco` =
  `[{t, x, z, r}]` (80 au plus, `MDD_MAX` ; les identifiants d'avant restent valables).
- `monde-defis.js` — **les Jeux** : cinq épreuves contre la montre (`MDF_DEFIS`, identifiants d'avant gardés), **la même monture pour
  tous** : la course de chars (`cite-auto`, en char de course autour du grand boulevard de Cnossos), la course à cheval (`cite-moto`, sur un
  cheval bai), le sprint du pont (en char, de l'agora aux propylées d'une île), la régate du port (à la barre d'une galère, six bouées), la
  traversée à la nage. Des portes balisent le parcours (`mdfPortesPoser`) ; le chrono part à la première, quitter sa monture, la vue du ciel
  ou Échap abandonne ; un temps trop court n'est pas retenu (`min`). Records dans `users/{uid}.monde.rec` (et `recM`), publiés dans
  `defis/{uid}` (`mdfPublier`) ; le classement du mois dans l'onglet Les Jeux ; **le meilleur temps du mois de chaque épreuve a sa statue
  de bronze** dans l'allée des champions, au bord du port (`mdfStatues`). **Le départ des Jeux** (`mdfDecor`, crochet `construit`, à la
  première porte de la course de chars, `S.jeuxDepart`) : la ligne de départ de marbre en travers du grand boulevard, les bornes de
  virage (trois cônes sur un socle) de part et d'autre, le trépied de bronze promis au vainqueur. Sans la règle, les records restent à soi. **Règle Firestore
  (publiée le 14 octobre 2026)** :

```
match /defis/{uid} {
  allow read: if connecte();
  allow write: if connecte() && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['p','s','t','m','tm','u']);
}
```
- `monde-statues.js` — **les statues de la cité** (demande de l'utilisateur : être « le plus performant en design ») : treize moulages
  d'œuvres grecques du musée national du Danemark (SMK, collection royale des moulages, scannés et versés au domaine public), allégés
  par `outils/monde/antique/statues.mjs` (`3d/ville/statues.glb`, ≈ 620 Ko : de 3 000 à 9 000 triangles chacune et une version
  lointaine) ; `mdStatuesCharger` (au chargement du monde : sans elles, la cité n'en a pas) les remet en flottants (`mdstAplatir` : r128
  ne dénormalise pas) et les range dans `MDV_GEOS` (« st-<id> », « st-<id>-loin ») ; `MDST_DEF` = leur matière (le bronze pour celles qui
  en étaient : Poséidon, le Discobole, le Doryphore, Athéna ; le marbre pour les autres), leur nom et leur plaque. `mdstPoser` : un
  socle de marbre gris de l'Hymette, plus sourd que la statue (plinthe, dé, corniche ; un gradin de plus au-delà de 2 m), la statue de
  près (ombre comprise) et de loin, un obstacle. Les bancs et les socles des braseros : un marbre chaud un peu patiné (pas de blanc pur,
  qui sortait blanc comme neige au soleil).
  `mdStatuesPoser` (crochet `construit`) : **douze dieux et héros** entre les avenues de l'agora de Cnossos (Athéna, Apollon du
  Belvédère, Aphrodite de Milo, Héraclès, la Korè, le Doryphore — chacun deux fois, face à face —, tournés vers ceux qui arrivent),
  **deux lions couchés** à l'entrée du Labyrinthe, **Poséidon du cap Artémision** colossal (×2,4, 5 m) en bronze sur un haut socle au
  bord du quai du port, qui lance son trident vers le large, **le Discobole** à l'allée des champions (les Jeux), **deux statues
  devant le temple** de chaque île (de part et d'autre de la mosaïque, paires `paires` : Apollon et Athéna, Héraclès et Aphrodite, les
  deux cariatides de l'Érechthéion, les guerriers d'Égine…), les bustes d'Homère et de Socrate sur les hermès des stoas et sur l'hermès
  de la boutique (`mddPoser`). Chaque place est vérifiée libre (`mdeLibre`, `mdeArbre`). **Près d'une statue** (`mdstFrame`, crochet
  `image`) : l'invite dit son nom et son histoire (`S.sculptures` — `S.statues` est pris par les cavaliers figés de `monde-montures.js`
  —, une entrée peut porter sa propre invite `html()`), seulement si ni édifice, ni monture, ni navire n'est à portée.
- `monde-ariane.js` — **le fil d'Ariane** (choix de l'utilisateur : « la discipline = le fil d'Ariane ») : le jour où le bilan de
  Discipline est fait (`mdmContexte().tenu`, relu toutes les 10 s, `mdArianeLire`), un fil de laine rouge (tube `md-ariane`, il luit
  doucement la nuit) se déroule de la pelote, à l'entrée du Labyrinthe, jusqu'au Minotaure : chaque couloir parcouru le long (le mur en
  travers ferme le raccourci), le seul chemin (`mdArianeChemin`, lu sur `mdLabPlan`) ; sans bilan, la pelote attend et son invite dit
  comment l'obtenir (« Y aller » → `mdmAller('dsc')`), et entrer dans le Labyrinthe sans le fil le dit une fois (`mdmToast`). **L'entrée** :
  les piliers en enduit rouge minoen et leur chapiteau noir, **les cornes de consécration** de Cnossos dessus, **la double hache d'or**
  (le labrys, qui a donné son nom au Labyrinthe : forme `labrys`) sur leur face ; **la frise minoenne** du mur d'enceinte (spirales
  courantes blanches sur fond bleu entre deux filets rouges, `mdArianeFriseTex`, sauf à l'entrée) et sa plinthe rouge ; **les pithoi**
  (`mdCnossosPithoi` : les grandes jarres à cordons des magasins du palais, par trois contre le rang extérieur de la colonnade de
  l'agora, forme `pithos`).
- `monde.css` — l'interface au style du site (verre gris, icônes au trait, pas d'or plein). Tests : `monde.mjs` et `monde-sens.mjs` (et
  390 844) ; captures de travail : `monde-grec.mjs [960 600] [vues]` (ciel, cite, labyrinthe, minotaure, ile, temple, rue, maison, theatre,
  theatre2, orchestra, stoa, colonnes, compte, chantier, ruine, attaches, cavaliers, chars, monte, mener, pont, arches, port, triere,
  galere, barque, barre, nuit, arrivee, lions, dieu, poseidon, place, hermes, pins, jeux — les statues, les pins parasols et le départ des Jeux, à hauteur d'homme
  (`mvOeil`) —, galerie —
  les douze héros côte à côte —, heros — le panneau « Ton personnage » ; `MV_OUT` = dossier des
  images, à mettre dans le bloc-notes de la session ; SwiftShader : une première image en ~90 s, puis une minute par vue).
- **Les fichiers des personnages** : `3d/persos/` à la racine (servi par Vercel ; `outils/` ne l'est pas) — `persos-h.glb`, `persos-f.glb`,
  `anims.glb` (glTF compressés meshopt, lus avec `GLTFLoader` et `meshopt_decoder.js` de three r128 chargés à la demande), `tx/*.jpg`,
  `LICENCE.txt` (CC0). Ils se refabriquent avec `outils/monde/persos/` (`LISEZMOI.md`). `base.mjs` sert `/3d/` aux tests.
- **Le décor** : `3d/ville/` — `nature.glb` (arbres, buissons, rochers ; leur version `_loin`), `cheval.glb` (le cheval, **CC BY 4.0**),
  `statues.glb` (les treize statues, moulages du SMK, domaine public — crédit de courtoisie dans « Les commandes » et `LICENCE.txt`),
  `tx/` (textures JPEG / WebP : la cité, le sol, la nature), `LICENCE.txt` (sources et crédits ; ceux du cheval sont obligatoires, rappelés
  dans « Les commandes » avec un lien vers ce fichier). La nature se refabrique avec `outils/monde/ville/` ; les textures de la cité et le
  cheval avec `outils/monde/antique/` (`phdl.py`, `textures.py`, `cheval.mjs`, `inspecter.mjs`, `statues.mjs` ; marche à suivre dans
  `LISEZMOI.md`).

### L'équation du risque (`outils/equation/equation.js` et `equation.css`, données `api/equation.js`)

À l'écran, la page s'appelle **« Ma stratégie »** depuis le 25 octobre 2026 (voir « Menu de gauche ») ; le calcul du jour reste
l'équation du risque. Ce que le trader y dit (sa stratégie, son marché, ses heures, son amplitude, ses annonces) personnalise
aussi Statistiques → Le marché (voir « Le marché, lu pour ta stratégie »).

À valider avec l'utilisateur : tous les seuils sont des valeurs de départ ; les admins les règlent dans « Réglages experts ».
Choix à confirmer : **ta forme passe avant le feu, sans points** (16 octobre 2026 ; la planche la notait en points : en verrou,
« En forme » ne change jamais le feu — pas au top, Prudence au plus ; pas en état, Stop) ; le feu retenu n'est jamais plus clément que celui des sept paramètres notés sans le clip ; les bases
d'amplitude par marché (l'ES à 10 pts d'après le range quotidien, pas 15 au rapport des prix) ; **le plancher du seuil
d'amplitude : jamais sous 80 % de la base** (plafond 200 %) ; le facteur de la semaine (moyenne géométrique ATR / indice,
borné 0,85 – 1,3 ; « calme » sous 0,95, « agitée » au-delà de 1,1) ; « bien à l'aise » (× 0,9 : challenge au drawdown
restant ≥ 90 % et sous 25 % de l'objectif ; financé / live au gain ≥ 150 % de son buffer, payout pas encore disponible ;
drawdown inconnu = pas à l'aise pour un challenge) ; les heures de la stratégie ne règlent que l'Heure (l'amplitude et le
retracement gardent la fenêtre de la Discipline, sinon la séance du marché) ; deux tranches bout à bout restent deux
(chacune son prime time) et tes heures déclarées ne sont jamais « hors zone » ; avec l'« Ouverture US » conseillée, un
compte sans horaires et sans 20 trades passe en prime time (fenêtre = ouverture) ; « Passer » garde les réponses déjà
données ; les fenêtres autour d'une annonce ; les poids de la macro par marché ; le Russell lit le VIX (Yahoo ne sert plus
le RVX).

L'ancien « Rituel du matin » est un **tableau de bord plein écran** `#eq` (z-index 2150, `data-casse="non"`, page derrière
figée `html.eq-actif`), même matière que la Discipline et le Mode Trading. **Toute la largeur de l'écran** (remarque de l'utilisateur, 15 octobre 2026 : « le
contenu ne prend pas toute la page, il y a du vide à gauche et à droite ») : `.eq-top`, `.eq-nav` et `.eq-main` n'ont plus de largeur
maximale (1 400 px autrefois) ; la marge suit l'écran (`--eq-gout` : `clamp(28px, 2.6vw, 56px)`, 16 px sous 860 px). Points d'entrée : `ouvrirRituel(jour)` /
`fermerRituel()` (le menu — Ma journée —, la palette ⌘K, le Mode Trading ; plus de bouton à côté de la bascule de phase ; à la
fermeture, le focus revient à ce qui l'a ouverte, `EQ.avant`). Tout le code est préfixé `eq` (état `EQ`). **v2 « le fond »** : les
12 paramètres (`RISK_PARAMS`, inchangés ; l'équation retouche deux libellés, `EQ_PAR_V2` : la branche — un conseil
aujourd'hui ; une fiche v2 la notait « Trop tôt / Un cran tôt / Bonne branche » —, la tendance se lit sans sens — une fiche
d'avant garde les mots d'autrefois, `eqP(id, f)`)
se remplissent seuls — niveau, valeur clé et surtout **le pourquoi** (chiffres lus, source, heure de la donnée) — et
restent modifiables d'un clic ; une saisie (`man`) n'est plus jamais écrasée, « Ta saisie ↺ » (`eqRetour`) rend
l'automatique. Aujourd'hui l'automatique suit les sources ; un autre jour, ce qui a été enregistré reste. Une lecture des
données, jamais une prédiction (aucune chance de réussite), **jamais un conseil d'achat ou de vente**.
- **Ta forme** (`EQ_FORME_P`, id `forme`, famille « Toi » ; choix de l'utilisateur, 16 octobre 2026 : « il manque une donnée à
  choisir dans l'équation, c'est la fatigue, malade ») : le seul paramètre que personne ne lit pour toi — **En forme** (reposé,
  concentré : le feu ne change pas), **Pas au top** (fatigué, stressé, mal dormi : le feu ne dépasse pas la prudence,
  demi-taille au plus), **Pas en état** (malade, épuisé, contrarié : stop, aucune entrée) ; `EQ_FORME_DIT`, trois piles
  (`eqBattHTML`) dans un groupe de boutons radio (`eqFormeChoixHTML` : dans le haut tant qu'elle n'est pas dite, dans sa fiche,
  en tête du chemin avec les touches 1 2 3). **Elle ne compte pas de points** (`eqFeuForme`) : hors du score, elle passe avant le
  feu, qui ne s'allume pas tant qu'elle n'est pas dite (« Ta forme d'abord ») ; elle n'est pas reportée sur les séances (le feu
  l'est). « Nouveau » sur son voyant tant qu'elle n'a jamais été dite. Fiches **v5** (`eqAvecForme`) ; une v4 n'en a pas.
- **Huit paramètres notés** (`EQ_NOTES`, 0 / 1 / 2 sur 16, **ramenés sur 20** : le feu se décide sur la valeur exacte
  `s20` — 11 sur 16 = 13,75 —, l'écran affiche l'arrondi `aff` / `affMax`, `eqSur20` ; `f.score` garde l'affiché). **La
  branche est un conseil** (`EQ_CONSEIL`, `eqEstConseil` : ni niveau ni choix, hors du score ; choix de l'utilisateur, voir
  plus bas) ; **la tendance au carnet, une indication** (`EQ_INDIC`, `eqEstIndic` ; choix de l'utilisateur, 14 octobre
  2026 : « la tendance au carnet est seulement une indication, pas un souci potentiel » ; voir plus bas). Les fiches
  d'avant gardent leur notation : sans `v`, douze paramètres sur 24 (`eqAncienne`) ; **v2**, dix paramètres dont la
  branche, sur 20 (`EQ_NOTES_V2`, `eqFicheV2`, `eqNotes(f)`) ; **v3**, neuf dont la tendance (`EQ_NOTES_V3`, `eqFicheV3`) —
  **v4**, les huit d'aujourd'hui sans ta forme (`eqFicheV4` : son feu ne l'attend pas) — un jour passé garde sa version, la
  fiche du jour (ou d'un jour à venir) passe en v5 dès qu'elle est ouverte (`eqFicheDe` → `eqFicheMaj` : l'ancien niveau de la
  branche, puis celui de la tendance, s'effacent ; leur note reste ; une v4 du jour gagne ta forme, et son feu l'attend).
  **Dynamique et matelas ne se notent pas** : la famille « À chaque entrée », deux voyants au cadenas (« Exigée · à chaque
  entrée »), hors de la note ; leur fiche dit la règle (`EQ_LOCK`, « Pas de dynamique, pas d'entrée. », ce qu'elle veut dire
  dans la bulle de son icône, reportés « Exigée à chaque entrée »), avec « Ajouter à ma Discipline » (`eqDscAjouter`, `jdConfirmer`).
- **Quatre paramètres par compte** (`EQ_CPT` : amplitude, heure, clip size, branche) : dans la fiche du voyant, une ligne par compte visé (logo,
  phase, conseil, saisie ; **3** puis « + N comptes · dont N au rouge », `eqPlusComptes` — clip size et branche, côte à côte sur une même rangée, se déplient et se replient **ensemble** ; sur une tuile large, en cartes
  côte à côte), la tuile prend **le plus faible** (la branche : de « Attends T2 » à « Attends T2 → T4 »), chaque compte a
  **son feu** (`eqFeuCompte`, sur les paramètres notés de la fiche). Beaucoup de comptes : jamais plus de quatre noms dans une phrase (`eqParConseil`, `eqNoms` :
  « A, B, C et N autres »), conseils identiques réunis (« 1 contrat pour tes 36 comptes »).
- **Les comptes linkés, réglés d'un coup** (choix de l'utilisateur, 14 octobre 2026 : « quand j'ai des comptes linkés, avoir
  la possibilité de changer des paramètres du risque pour un groupe directement ») : dans ces quatre tuiles, un groupe linké
  (`data.liens`, deux comptes visés au moins, `eqGroupesLk`) passe **en tête**, en **une ligne de groupe** (`eqGrLigneHTML`,
  `.eq-cp.grp`, sur toute la largeur) : un bouton (logos empilés, nom du groupe qui passe à la ligne plutôt que d'être coupé,
  « N comptes », chevron ; `aria-expanded`) qui **déplie ses comptes** dessous en lignes à filets, chacun réglable à part
  (repliés par défaut ; clip size et branche se déplient ensemble, `EQ.grOuv`, `eqGrCle`), puis **le réglage du groupe**
  (`eqGrCtl`) et sa phrase (« Pour ses 2 comptes · conseils de 65 à 70 pts »). Des comptes tradés ensemble prennent **la même
  valeur** : − / + (`eqGrPas`) partent de la valeur commune, sinon de **la plus prudente** de ses comptes (la plus petite
  taille, le plus grand seuil, la branche la plus tardive) et règlent tous ses comptes sur la même ; une valeur tapée
  (`eqGrVal`) de même ; ↺ (`eqGrRetour`) rend à chacun son conseil ; des valeurs différentes se lisent « 65–70 » dans le champ
  (« − / + les alignent »). L'heure (`eqGrHeureCtl`) : les mêmes fenêtres pour tous (× les retire de chacun), sinon celles
  qu'ils ont en commun et « Selon le compte » (bulle : compte par compte) ; « + » (`eqGrHeureOuvre`, `eqGrHeureAjout`) en
  ajoute une à chacun, dans la Discipline. Ce sont des **saisies par compte** (`eqCptSetTous`) : la fiche ne change pas de
  forme, report, avis et Mode Trading les lisent comme avant ; le point du groupe = le plus faible de ses comptes ; « + N
  comptes » compte les comptes des groupes cachés ; l'avis nomme le groupe quand tous ses comptes partagent un conseil
  (`eqLabelGroupe` : « Apex ×5 · 5 challenges »). Les − / + des lignes gardent le focus (`data-f`).
- **La semaine de référence** = les cinq dernières séances terminées avant le jour de l'équation (date de New York),
  pondérées 1, 1, 1, P, P (P = 2), sur **le marché de ta stratégie** (sa séance principale). Repli : le NQ lu sur l'ES
  (base × 0,25), sinon un autre marché à l'échelle des bases conseillées ; « données ES (repli) ».

**« Ta stratégie »** (`EQ_CFG`, `eqCfg*`, `#eq-cfg` par-dessus l'équation rendue inerte) — la première ouverture sans
`data.eqProfil` pose d'abord **six questions** (cinq pour une stratégie sans arbre), une par écran, dans l'esprit de
l'onboarding (grandes cartes, le choix conseillé posé et marqué « Conseillé », progression, Retour / Continuer, « Passer » ;
chaque écran dit en une phrase ce que la réponse change, `EQ_CFG_DIT`) : **ta stratégie** (la bibliothèque et les tiennes,
voir « Les stratégies » plus bas ; ses réglages conseillés se posent dans les questions suivantes), **le marché** (les six de l'onboarding avec leur micro, leur indice et leur ouverture
à Paris ; conseillé = le premier de `setup.instruments`, sinon NQ, `eqMarcheConseille` ; dessous, **le contrat** — « Tu trades
le mini ou le micro ? », aucun choisi d'office, ce que vaut un point de chacun : NQ 20 $, MNQ 2 $… ; choix de l'utilisateur,
14 octobre 2026 : « il faut demander si c'est du micro Nasdaq ou du mini »), **ton amplitude de base**
(« Quelle amplitude attends-tu ? » ; choix de l'utilisateur : « l'amplitude attendue est la base ; après, selon les comptes,
selon leur avancement, elle peut être plus ou moins grande » — − / + au pas du marché, champ — sans équivalent en dollars,
retiré à la demande de l'utilisateur —, « Revenir au conseil », et « Aujourd'hui, pour un compte sans rien à protéger » :
le seuil du jour par type de compte avec son calcul, la semaine passée et les facteurs d'avancement, `eqCfgApercu`),
**les heures** (« Quand trades-tu ? » : des **cases** qui se cochent une à une, plusieurs à la fois — ouverture et ses
120 premières minutes, conseillée ; toute la séance ; session européenne ; **Session Asian** 00:00 → 09:00, celle de la
Discipline, `DSC_SESSIONS` / `eqAsie` — et **Tes horaires** : autant de tranches de … à … qu'il en faut (« Ajouter une
tranche » part de la fin de la dernière, × en retire une ; décoché, « Tes horaires » garde ses tranches de côté) — champs de
136 px, où une heure sur 12 h « 03:00 PM » tient aussi ; au moins une session ou une tranche, une tranche sans durée bloque
« Continuer » ; ← → d'une case à l'autre, Espace coche, Entrée continue ; frise avec la réunion des tranches et le prime
time de chacune ; `eqCfgHeure`, `eqCfgTrancheAjouter`, `eqCfgTrancheRetirer` ; une fenêtre de New York conseillée par la
stratégie a sa carte, à l'heure de Paris du jour), **l'arbre** (seulement pour une stratégie qui entre par séquences ; l'image de
la séquence amplitude → dynamique → matelas répétée quatre fois, `eqArbreHTML`, et T1 à T4 par type de compte ;
conseillé : challenge T1, financé T2, live T3, `EQ_ARBRE_DEF`), **les annonces** (je coupe autour · je réduis ma taille —
conseillé — · je les trade, `EQ_ANN`) ; puis **le récapitulatif** (une ligne par réponse et ce qu'elle règle — « Ouverture
US + Session Asian · 2 tranches à toi », « Ta fenêtre : 14:00 → 17:30 · 22:30 → 09:00 », le prime time de chaque tranche —,
« Modifier » → la question seule, « Valider » / « Annuler »), « Enregistrer ma stratégie » → l'équation se recalcule (les
saisies restent, un jour passé garde ce qui a été enregistré). « Passer » enregistre la stratégie conseillée (avec les
réponses déjà données) marquée `passe:true` : elle ne revient plus d'elle-même, une pastille « Stratégie par défaut ·
Régler » reste dans l'en-tête (`eqDefautHTML`). Ensuite le bouton **« Ta stratégie »** (`eqStratOuvrir`) ouvre le
récapitulatif ; **les deux admins** (`adminAutorise()`) y ont **« Réglages experts »** (`eqExpertsOuvrir`, `.eq-st` : 69
seuils en 12 groupes rangés par famille, `EQ_STRAT_DEF`, chacun expliqué, montrés tels que la stratégie les règle, dans
l'unité du marché ; une surcharge s'écrit dans `data.eqStrat` avec `_marche` — un seuil en points ou d'indice de
volatilité ne vaut que pour ce marché — et se marque « Ta stratégie : … » ; « Rétablir ta stratégie » les efface). Un
membre ne voit pas ces réglages et ses anciennes surcharges sont ignorées (un ancien minimum d'amplitude est repris comme
base conseillée). Clavier : Entrée continue (sur une carte : la choisit), flèches dans un groupe, Échap revient d'un
écran (au premier écran de la première fois : l'équation se ferme sans rien écrire ; au récapitulatif ouvert ensuite :
retour à l'équation, `jdConfirmer` s'il y a des changements) ; ⌘K, le chemin et les raccourcis de l'app attendent.
**`data.eqProfil`** = `{v:1, strat (la stratégie choisie : 'minotor' par défaut, ou l'id d'une des tiennes), marche, contrat ('mini' | 'micro' ; absent = pas encore dit), ampMin (la base, en unités de prix), heures:{sessions:['ouverture'|'seance'|'europe'|'asie'|'ny|HH:MM|HH:MM'…],
perso:[{de, a}…]}, arbre:{challenge, funded, live}, annonces:'coupe'|'reduis'|'trade', maj, passe}` ; l'ancienne forme des
heures `{type, de, a}` se relit (`eqHeuresNet` : sessions rangées sans doublon, tranches invalides écartées, l'ouverture si
rien).
**Les seuils en coulisse** (`eqStrat()` = `eqStratDe(eqProfilEff(d), surcharges des admins seulement)`) : les valeurs
d'avant la stratégie (celles du NQ, `eqStratDefaut`) → le marché (seuils en points ramenés à son échelle, son indice de
volatilité) → les réponses (base, heures, arbre, annonces : une annonce forte pèse `mxNews` 90 / 60 / 15 min ; « je les
trade » ôte au Jour son cran d'annonce) → les surcharges. Sans stratégie, ou avec la stratégie conseillée sur le NQ :
exactement les seuils d'avant.

**Les stratégies** (`outils/equation/strategies.js` et `strategies.css`, injectés juste après `equation.*` ; préfixe `eqSt` ;
demande de l'utilisateur, 16 octobre 2026 : « que l'équation du risque puisse permettre à tout le monde de rentrer sa propre
stratégie, et cela changerait les paramètres de l'équation selon la stratégie adoptée ; des stratégies de trading déjà
existantes, et la possibilité de créer une stratégie manuellement »). Une stratégie dit à l'équation :
- **ce qu'elle regarde** : chacune des six lectures du marché (`EQ_ST_PARAMS` : amplitude, retracement, volatilité, tendance
  au carnet, où on se situe, contexte macro) est **notée**, **une indication** (lue et montrée, hors de la note) ou **ignorée**
  (ni tuile, ni ligne d'avis ; l'amplitude ne s'ignore jamais : son seuil sert partout) ; le jour, l'heure et le clip size
  restent notés, ta forme passe toujours avant le feu ;
- **ce qui est pour elle** : l'ordre de ses trois lectures, de la pire à la meilleure (`o`, des indices de `EQ_ST_LECT` dans
  l'ordre d'origine : un retracement net est pour un contrarien, contre une cassure) ;
- **ses règles d'entrée** (la famille « À chaque entrée » : non négociables, hors de la note, chacune peut rejoindre la
  Discipline ; `{id 'e-…', nom, regle, dit, dsc}`) ;
- **l'arbre** (T1 → T4 : la branche à attendre, compte par compte) — sans arbre, pas de branche ;
- **ses réglages conseillés** (`conseil` : les heures — dont des **fenêtres de New York** `ny|HH:MM|HH:MM`, ramenées chaque jour
  à Paris en suivant les changements d'heure, `eqSessNy`, `EQ_NY_NOMS` —, les annonces, l'amplitude × la base du marché,
  `eqStAmpReco`).

**La bibliothèque** (`EQ_STRATS`) : **Contrarien Minotor** (l'origine : exactement l'équation d'avant — la tendance en
indication, l'arbre, la dynamique et le matelas), **Opening Range Breakout** (Toby Crabel), **Retour à la VWAP**, **Pullback
dans la tendance**, **ICT Silver Bullet** (10:00 → 11:00 à New York, amplitude × 0,75), **Cassure du range asiatique** (la
session européenne), **Comblement du gap**, **Scalping au carnet** (× 0,4), **Range : supports et résistances**, **Trading des
annonces** (8:25 → 9:30 à New York, « je les trade », × 1,25, la news majeure pour elle). Chacune : sa famille (`EQ_ST_STYLES`,
un symbole, jamais une couleur), son origine (des faits vérifiables), sa phrase, quatre étapes, quand elle marche, quoi éviter,
trois règles. Une méthode décrite, **jamais un conseil d'achat ou de vente** (le test le vérifie).

**La première question de « Ta stratégie »** (`eqCfgE_strategie`) : dix cartes (`.eq-cc.stc` ; l'origine marquée « D'origine »,
les tiennes « À toi » sous « Tes stratégies ») et, collée à droite, **la fiche de celle choisie** (`eqStDetailHTML`,
`aside.eq-std` : comment elle marche, ce que l'équation regarde — chaque lecture notée, en indication ou ignorée, ce qui est
**pour toi** puis **contre toi**, l'un sous l'autre —, à chaque entrée, ses réglages conseillés, quand elle marche, à éviter ;
pour une des tiennes, « Modifier ma stratégie » et « Supprimer »), puis « Créer ma stratégie » (`.eq-st-cree`). Choisir une
stratégie (`eqStChoisir`) pose ses réglages conseillés — seulement quand elle change : heures, annonces, amplitude, l'arbre par
défaut —, que les questions suivantes marquent « Conseillé ». Les questions suivent la stratégie (`EQ_CFG_TOUS`, `EQ_CFG`
mutable, `eqCfgSync`, `EQ_CFG_RECAP` = sa longueur : la question de l'arbre seulement pour une stratégie à arbre). Le
récapitulatif commence par elle (`eqStRecapLigne` : ses notés et ce qui est pour toi, ses indications, ses règles).

**Créer ma stratégie** (`eqStCreer`, `eqStModifier` ; `EQ.cfg.cree`, trois écrans `EQ_ST_CR` dans la même fenêtre) : **ton
idée** (son nom — exigé : « Donne un nom à ta stratégie. » —, sa phrase, « Elle part de… » : de zéro ou d'une des dix,
`eqStDepuis`, qui copie ses lectures, ses règles et ses réglages), **le marché** (chaque lecture en sélecteur segmenté Notée ·
Indication · Ignorée ; notée, ses trois lectures rangées de la meilleure à la pire, ↑ ↓, le focus suit, `eqStCrOrdre`), **à
chaque entrée** (ses règles en champs — son nom, ce qu'elle veut dire —, × en retire une, « Ajouter une règle », six idées
`EQ_ST_SUGG`, six règles au plus ; la carte « J'entre par séquences (l'arbre T1 → T4) »). Entrée dans un champ passe au suivant
(au dernier, l'écran suivant, `eqStCrEntree`) ; Retour et Échap reviennent d'un écran ; quitter avec des changements →
`jdConfirmer`. « Utiliser cette stratégie » (`eqStCrFinir`) la range dans le brouillon (`EQ.cfg.persos`) et la choisit :
ouverte depuis le récapitulatif ou depuis « Modifier » de sa ligne, retour au récapitulatif ; sinon, la question suivante.
Rien n'est écrit avant « Enregistrer ma stratégie » (`data.eqStrategies`, douze au plus) ; supprimer (`eqStSupprimer`,
`jdConfirmer` en rouge) rend la main à l'origine.

**Dans l'équation** : chaque fiche garde sa stratégie (`f.st` = `eqStSnap` : `{id, nom, court, notes, indic, conseil, off,
ord, entree, arbre}`, de quoi la relire sans la bibliothèque — une stratégie supprimée depuis garde son nom et ses règles —,
sans tableau dans un tableau), sur une fiche v5 seulement (`eqAvecForme`) ; une fiche d'avant (sans `st`) = l'origine. La
fiche d'aujourd'hui (et d'après) suit la stratégie choisie (`eqStSuivre`, appelé par `eqFicheDe` et `eqCalculerAutos`) :
quand elle change, ce qui n'est plus regardé s'efface (niveau, texte ; la branche et sa saisie par compte ; les règles
d'avant), un niveau tapé garde **sa lecture** (« Net » reste « Net », à son nouveau rang). `eqStAppliquer` règle les globales
des familles d'après la fiche affichée (`EQ_FAM[].ids`, `EQ_ORDRE`, `EQ_FAM_DE`, `EQ_LOCK`, `EQ_INDIC`, `EQ_CONSEIL`,
`EQ_LOCK_TXT`, `EQ_META` : une règle = un paramètre, « Obligatoire à chaque entrée ») ; `eqNotes`, `eqEstConseil`,
`eqEstIndic` lisent la fiche (les listes d'origine, `EQ_CONSEIL_ORIG` / `EQ_INDIC_ORIG`, pour une fiche d'avant). **Les
niveaux** : le moteur lit toujours la lecture d'origine (`A[id].nivO`) ; le niveau affiché est son rang dans la stratégie
(`niv = ord.indexOf(nivO)`, `eqStNiv` / `eqStCanon` ; `eqRegime` lit la lecture d'origine) ; les trois mots d'un paramètre
suivent son ordre (`eqStPar`, appelé par `eqP`). Suivent aussi : la pastille du haut (`.eq-stp`, `eqStPastilleHTML` : son nom
court, un clic ouvre « Ta stratégie » ; éteinte un jour passé), l'avis (« Ta stratégie : … » ; son rappel nomme ses règles, les
sigles gardés, `eqMin1`), le chemin (l'étape « À chaque entrée » : ses règles et sa méthode pas à pas, `eqStEntreeVueHTML`),
la fiche d'une règle (sa règle, « Ajouter à ma Discipline » avec sa ligne `dsc`), `eqEcrire` (`f.eq['e-…']` = « Obligatoire à
chaque entrée » ; rien pour ce qu'elle ignore), le report et le Mode Trading (pas de branche sans arbre). Une famille d'une
seule tuile garde son titre sur une ligne (`.eq-fv{min-width:min-content}`, l'en-tête en `min-width:auto`).

**À valider avec l'utilisateur** : les dix stratégies telles qu'écrites (leurs lectures notées, leurs ordres — « où on se
situe » en indication pour les cassures, la volatilité endormie contre elles et contre la Silver Bullet, la news majeure pour
le trading des annonces —, leurs règles, leurs heures, leurs annonces, leurs facteurs d'amplitude). Test : `strategies.mjs`.

**Les marchés** (`EQ_MARCHES`, `EQ_VOLX` ; seuils de volatilité aux mêmes rangs que VXN 30 / 16 sur cinq ans de clôtures ;
bases à la même part du range quotidien que 60 pts sur le NQ ; séance de New York ramenée à Paris en suivant les
changements d'heure, `eqNyVersParis`) :

| Marché | Yahoo | Indice (extrême / endormi) | Base conseillée | Repli compté · chiffres ronds | Séance (New York) | Macro |
|---|---|---|---|---|---|---|
| NQ / MNQ | `NQ=F` | VXN 30 / 16, sinon VIX 26 / 13 | 60 pts (1 200 $ / 120 $) | 5 pts · 100 | 9:30 → 16:00 | tout |
| ES / MES | `ES=F` | VIX 26 / 13, sinon VXN | 10 pts (500 $ / 50 $) | 1 pt · 25 | 9:30 → 16:00 | poids lourds × 0,75, semis × 0,5 |
| YM / MYM | `YM=F` | VXD 22,5 / 11,5, sinon VIX | 75 pts | 6 pts · 100 | 9:30 → 16:00 | × 0,35, × 0,2 |
| RTY / M2K | `RTY=F` | RVX 34 / 17 (absent : VIX) | 6 pts | 0,5 pt · 10 | 9:30 → 16:00 | × 0,25, × 0,25 |
| CL / MCL | `CL=F` | OVX 54 / 27 | 50 ticks = 0,50 $ (500 $ / 50 $) | 4 ticks · 1 $ | 9:00 → 14:30 | sans pétrole ni tech ; stocks de pétrole = annonce forte |
| GC / MGC | `GC=F` | GVZ 25 / 12 | 12 pts (1 200 $ / 120 $) | 1 pt · 25 | 8:20 → 13:30 | sans tech, pétrole × 0,5 |

Une composante pondérée pèse au seuil ÷ poids (S&P : poids lourds dès −1,33 %, semis dès −4 %). Unités : `eqPts` (points,
ticks pour le pétrole), `eqPx` (prix au centime sous 10 000).

**Les sources** (`eqSources` ; pastilles Marché · Agenda macro · Le fil · Tes carnets · Ta discipline ; relues toutes les
2 min tant que l'équation du jour est ouverte ; caches frais partagés avec le Mode Trading `MT`) :
**`api/equation.js`** (fonction Vercel, un seul appel, CDN 120 s ; `?ref=NQ|ES|YM|RTY|CL|GC`, sans paramètre le NQ,
`out.ref`) — Yahoo : le contrat du marché (sinon son micro, sinon un voisin : NQ ↔ ES, YM et RTY → ES) en séances sur 3 mois et en barres de 5 min
sur 10 jours (24 h, prix au tick), ses indices de volatilité sur 3 mois, pétrole `CL=F`, SOX, 10 ans `^TNX`,
3 mois `^IRX`, dollar, la nuit asiatique (Nikkei, Hang Seng, Kospi, Taïwan), MSCI AC Far East, les huit poids lourds ;
la fourchette de la Fed (API de la Fed de New York, `markets.newyorkfed.org`, sinon FRED — muet depuis Vercel ; gardée 6 h en mémoire) ; fed funds des six prochains mois (`ZQ…CBT`, taux = 100 − prix) ;
un morceau manquant est nommé dans `manque`, 502 seulement si tout manque. Le client garde une réponse par marché
(`EQ.src.marche` + `EQ.src.mk`) et ne lit une donnée que si son `ref` est celui de la stratégie. Repli : `api/marche`
(cotes et niveaux : volatilité et position seulement). Puis `api/agenda` (sinon `MACRO_CAL`), `api/fil` (chiffre tombé :
`mtResultat`) et l'app (séances, carnets `st2Trades`, Discipline, `ddEtat`, `objectifGlobal`, `fundedCycle`, règles news
`mtNewsDe`). Relevés réels : `outils/tests/eqmarche.json` (NQ, 10 octobre 2026), `eqmarche-cl.json` (pétrole, 11 octobre).

**Les formules par défaut** (moteur pur `eqCalc*`, testé directement ; valeurs du NQ, ramenées au marché) :
- **Amplitude** (par compte, `eqCalcSeuil`) : seuil = **ta base** (Ta stratégie) × **la semaine** (`eqFacteurSemaine` :
  moyenne géométrique de l'ATR pondéré ÷ ATR 20 j et de l'indice ÷ sa moyenne 20 j, bornée 0,85 – 1,3) × **le type**
  (challenge 1, financé 1,1, live 1,2) × **l'avancement** (`eqCalcAvancement`, sur la logique de protection de l'arbre :
  drawdown restant sous `brDd1` 50 % × 1,15 `ampDd1`, sous `brDd2` 25 % × 1,3 `ampDd2` ; challenge à `brObj` 80 % de
  l'objectif ou financé / live au palier de payout × 1,15 `ampAcquis` ; **bien à l'aise** × 0,9 `ampAise` — challenge au
  drawdown restant ≥ 90 % `ampAiseDd` et sous 25 % de l'objectif `ampAiseObj`, financé / live au-delà de son buffer d'au
  moins 50 % `ampAiseBuf`, payout pas encore disponible) : les facteurs se multiplient, bornés à **80 % de la base au
  moins** (`ampPlancher`) et 200 % au plus (`ampPlafond`), arrondi au pas du marché (5 pts NQ, 1 pt ES, 5 ticks CL). La
  part de l'ATR d'autrefois (`ampPart`) n'existe plus. En mots (`eqSeuilTxt`) : « base 100 × live 1,2 × drawdown 40 % 1,15
  × semaine calme 0,9 → 125 pts » — chaque ligne de compte de la tuile montre son seuil et ce calcul, le pourquoi la base,
  la semaine et les seuils par conseil (« 65 pts : Apex · 70 pts : Alpha »), le détail le calcul de chaque compte. Ou le
  seuil tapé (gardé, « plus bas que le conseil » et en alerte) ; puis les mouvements d'au moins ce seuil (zigzag) par
  séance dans la fenêtre du compte (Discipline, sinon la séance du marché), en moyenne pondérée : ≥ 4 Franche, ≥ 2 Limite,
  sinon Insuffisante (sans barres de 5 min : ATR × volatilité ÷ seuil, 5 et 3,5).
- **Retracement** : sur les cinq séances (fenêtre commune, seuil du challenge), après une montée (une baisse) d'au moins
  le seuil, la part reprise (médiane pondérée, repli compté dès 5 pts sur le NQ) et l'efficacité |clôture − ouverture| ÷
  chemin : ≥ 45 % et efficacité ≤ 0,35 Net ; < 25 % ou efficacité ≥ 0,45 Aucun ; sinon Partiel. Moins de 4 retours : la
  séance la plus récente (« échantillon court »).
- **Jour** : tes journées (comptes additionnés) du même jour de semaine, 3 au moins : P&L moyen > 0 et ≥ 55 % gagnantes
  Favorable, < 0 et ≤ 45 % Défavorable, sinon Neutre ; un cran de moins si les cramages s'y concentrent (≥ 2 et ≥ 35 %)
  ou si ≥ 40 % de ses séances ont été compliquées (perte ≥ 60 % de la perte max du jour, sinon 2 × le P&L moyen, ou
  Discipline non respectée), un de moins un jour d'annonce à fort impact (pas si tu les trades) ; week-end Défavorable.
- **Heure** (par compte) : fenêtres de la Discipline (`data.risk.comptes[nom].horaires` et exceptions du jour, règles
  « Trader uniquement de … à … » ; sinon **les heures de ta stratégie**, `eqHeuresFen` : la réunion `eqUnion` des sessions
  cochées et de tes tranches — celles qui se chevauchent ne font qu'une, deux bout à bout restent deux, une tranche qui
  passe minuit compte, `eqSegs` / `eqDans`). Avec 20 trades ou plus : part de la fenêtre sur des heures gagnantes
  (tranches d'1 h calées sur :30, heure de Paris) ≥ 60 % Prime time, sur des heures perdantes ≥ 60 % Hors zone ; sinon les
  120 premières minutes de **chaque** tranche font le prime time (`eqPrimes`, `primeDuree`), et hors zone = hors de 09:00 →
  22:00 et de tes heures déclarées (la nuit asiatique cochée n'est jamais hors zone). Une plage ajoutée depuis la tuile va
  dans la Discipline ; une annonce forte dans la fenêtre est signalée.
- **Volatilité** : l'indice du marché (sinon le second) du moment — d'un jour passé, la clôture de la veille — et ATR
  pondéré ÷ ATR 20 j : Extrême à son seuil extrême (VXN 30) ou ATR × 1,6 ; Modérée (marché endormi) sous son seuil endormi
  (VXN 16) et ATR < 0,9 × ; sinon Idéale.
- **Tendance au carnet**, **lue sans sens** (la stratégie est contrarienne ; plus de sens du jour, `eqSensHTML` / `f.sens`
  retirés — une fiche d'avant qui en a un se relit) : les deux dernières séances (24 h), moyenne de la variation et de la
  pente (régression des clôtures) en ATR : |score| < 0,35 (`tendSeuil`) marché équilibré, ≥ 0,35 tendance nette, ≥ 0,7
  (`tendFort`) à sens unique ; structure des plus hauts / bas. **Une indication, sans niveau** (fiches v4 et v5) : une pastille
  neutre « Indication » à la place des trois niveaux, hors du score et du feu, son voyant marqué « i » (« une indication »),
  une ligne « — une indication, hors de la note » dans l'avis, sa seule lecture
  (« Baissière ») dans le report et dans `n.carnet.val` ; une fiche v3 la notait encore Contre moi / Neutre / Pour moi.
- **Clip size** (par compte) : base (clip de la Discipline, règle « N contrats au maximum », `acc.clipSize`, clip habituel
  des carnets, sinon 1) × financé 0,8 / live 0,6 × 0,5 si drawdown restant < 35 % ou challenge à 80 % de l'objectif × 0,5
  un jour de prudence × 0,67 en volatilité extrême, arrondi en dessous, au moins 1 (un jour de stop : « Aucune entrée »,
  plus « 0 contrat »). Au conseil ou dessous Prudent, un contrat (ou 25 %) de plus Standard, au-delà Trop gros. **Le contrat**
  (`eqContrat`, `eqProfil.contrat`) : tant qu'il n'est pas dit, la tuile le demande (`.eq-ct-q`, « Tu trades le mini ou le
  micro ? », `eqContratChoisir` l'écrit dans Ta stratégie) ; la taille se dit dans ce contrat (`eqClipU` / `eqClipMot` /
  `eqClipConseil` : « 1 micro », « 3 minis », sinon « contrats » ; le report, l'avis, le Mode Trading `mtPlanClipU`) et le
  clip habituel des carnets y est ramené (1 mini = 10 micros, racine `sgRacine`). **En micro, le plus petit contrat n'est
  jamais trop gros** : un jour de stop, 1 micro reste Standard (2 micros ou plus, Trop gros ; en mini, 1 contrat un jour de
  stop reste Trop gros). En mini, un conseil sous un mini se dit aussi en micros (« moins d'un mini : en micro, 6 MNQ »).
- **Où on se situe** (aujourd'hui seulement) : le prix face à la veille (plus haut, plus bas, clôture), la nuit,
  l'ouverture, la semaine, les chiffres ronds du marché (échelle `.eq-ech`) : à moins de 0,08 × ATR d'un niveau majeur
  Extrême de zone, entre 35 et 65 % du range de la veille Milieu de range, sinon Zone correcte.
- **Branche** (par compte, `eqCalcBranche`) : **Tn = entrer en contrarien après la n-ième séquence amplitude → dynamique →
  matelas ; plus tard = plus sûr.** **Un conseil, sans choix ni note** (choix de l'utilisateur : « juste conseiller selon
  les comptes et selon l'environnement global de la journée quelle branche attendre ») : **la branche à attendre
  aujourd'hui** = l'arbre de ta stratégie pour ce type de compte (T1 / T2 / T3), + 1 cran si le drawdown restant < 50 %
  (`brDd1`), + 2 sous 25 % (`brDd2`), + 1 pour un challenge à 80 % de l'objectif (`brObj`) ou un financé / live au palier
  de payout, + 1 un jour de prudence (pré-feu) ou de volatilité extrême ; au-delà de T4 « T4 ou au-delà » ; un jour de
  stop, aucune entrée (`eqBrConseil`, `eqBrAttends`, `eqBrCourt`). **Modifiable compte par compte** (choix de l'utilisateur, ensuite : « les branches doivent être modifiables ») :
  − / + autour de la pastille (`eqBrPas`, de T1 à « T4 ou au-delà » = 5), ↺ rend le conseil (`eqCptRetour`) ; la saisie est
  gardée dans `cpt[nom].branche = {c (le conseil), au, man:true, t}`, appliquée dans `eqAutoBranche` (le conseil reste dans
  `R.cons`, dit à côté : « ta saisie · conseil T2 ») ; **un jour de stop aussi** (choix de l'utilisateur, 14 octobre 2026 :
  « je ne comprends pas pourquoi je ne peux pas rentrer des branches manuellement ») : « − » (« Choisir quand même une
  branche ») part de la branche qu'aurait conseillée la journée sans le stop, « + » reste éteint ; le conseil « aucune
  entrée » reste (`R.cons.stop`, fiche `branche:{c:0, t, man:true}`), le report dit « Attends T2 · ta saisie, journée au
  stop », ↺ rend « Aucune entrée » ; **toujours hors du score**. Le Mode Trading lit la branche choisie (« attends T3 (ton choix · conseil T2) », `mtPlanBranche` ; un jour de stop :
  « journée au stop · 1 micro max (conseil : aucune entrée) · attends T2 (ton choix · conseil : aucune entrée) »). La tuile : « Attends T2 → T4 », une pastille neutre
  « Conseil » au lieu des trois niveaux ; chaque compte « Attends T2 » (`.eq-cp-att`) et ses raisons en court (« arbre T1 ·
  prudence : +1 ») ; le détail : l'image de l'arbre et les raisons compte par compte. Son voyant est marqué « i » (« un
  conseil », jamais une couleur de niveau) ; le haut la montre en pastille (« attends T2 → T4 », `.eq-hpp`) ; le sommaire
  note « Tes comptes » sur le clip seul (« 2/2 ») ; l'avis dit « attends T2 », le report « Attends T2 » (« Aucune entrée ·
  journée au stop »), le chemin la rappelle (« Compris », 1 2 3 sans effet). Plus de pastilles T1 – T4 ni d'alerte de branche.
- **Contexte macro** (`eqCalcMacro`, composantes en couleurs pleines) : annonces du jour (chiffre tombé), pétrole (± 3 %
  pèse), poids lourds (poids approximatifs NVDA 9, MSFT 8, AAPL 8, AMZN 5, META 4, GOOGL 4, AVGO 4, TSLA 3 ; −1 %), Asie
  pondérée et MSCI (−1,5 %), semis (SOX −2 %), Fed et taux (attente des fed funds ; 10 ans +8 pb), fil (mots du marché) ;
  pondérées par marché (tableau ci-dessus). News majeure = une annonce forte pas encore tombée (ou depuis moins de 90 / 60
  / 15 min selon ta réponse) ; Calme relatif = deux composantes pesantes ; sinon Dégagé. Les marchés ne comptent que pour
  aujourd'hui et demain. Par annonce forte (réunies par heure, `R.plans`) : je coupe → « tu coupes autour, flat de … à … »
  (5 min avant, 15 après, élargi à la règle news la plus large de tes firmes) ; je réduis → « taille réduite de … à … »
  (15 min avant et après) ; je les trade → « prudence au moment où elle tombe » ; puis les règles news des firmes
  (`mtNewsDe`), seulement pour une annonce à fort impact de l'agenda.

**Le feu** (`eqCalcFeu`) : vert dès 15 / 20 avec moins de 3 rouges, stop sous 10 ou dès 5 rouges, prudence entre les deux.
Il se calcule d'abord sans le clip (`eqPreFeu`, sept paramètres ramenés sur 20 : il règle les conseils du clip et de la
branche), puis avec ; **le feu retenu est le plus sévère des deux** (`eqCalcFeuJour`, `.eq-retenu` l'explique : 8 sur 16 =
10 / 20 en prudence, mais 6 sur 14 sans le clip → stop). Puis **ta forme** (`eqFeuParts` → `{brut, jour, feu, fo}`,
`eqFeuForme`) : en forme, rien ne change ; pas au top, le feu ne dépasse pas la prudence ; pas en état, stop (`S.parForme`
quand elle l'a abaissé : `.eq-retenu.forme` le dit, « Ta forme le limite aujourd'hui ») ; le pré-feu (clip, branche) et le
feu de chaque compte (`eqFeuCompte`) la prennent aussi. Les fiches d'avant gardent leur règle : sur 24 (`eqFeu24`), dix
paramètres dont la branche (v2), neuf dont la tendance (v3), ou les huit sans ta forme (v4). **L'avis** (`eqAvisPropose`) : le feu et la taille ; le marché en six lignes ; tes comptes —
les comptes visés seulement s'il y en a, une ligne chacun jusqu'à 4, au-delà regroupés par conseil identique
(`eqGroupesAvis` : logos empilés, « 17 challenges ») et « Voir compte par compte (N) » (`eqAvisComptesBascule`) ; les
alertes ; le rappel (dynamique et matelas). Modifiable (Modifier / Terminé), `avisAuto`, « Reprendre la proposition ».

**L'écran (16 octobre 2026, « une image vaut mille mots »)** — choix de l'utilisateur sur la planche « L'équation du risque, en
images » (« dans equation faut me refaire ça… c'est trop complexe… il faut que ça soit plus visuel », « réorganise toute la page
dans le style Apple », puis « vas-y avec ta recommandation ») : **un voyant par paramètre**, qui ouvre **sa fiche**, et **le
chemin** pour la faire et la refaire, une question par écran. Plus de roue ni d'anneaux par famille, de lignes de familles à
pastilles, de grille de tuiles dans la page, de menu des niveaux ni de pas à pas d'autrefois : ne pas y revenir. Les douze
paramètres et ta forme en **cinq familles** (`EQ_FAM`) : **Toi** `#FFB89C` pêche abricot (ta forme), **Le marché** `#4D9DFF`
azur (amplitude, retracement, volatilité, tendance au carnet, où on se situe), **Le moment** `#A98BFF` violet (jour, contexte
macro, heure), **Tes comptes** `#F26BC9` magenta (clip size, branche), **À chaque entrée** `#C5CBD5` argent (dynamique,
matelas). Teintes vérifiées (CIEDE2000 ≥ 19 entre familles, ≥ 20 face au rouge, à l'ambre et au cyan ; icônes ≥ 6:1 sur leur
tuile ; la pêche : 20,1 de l'ambre, 23,8 du rouge, 7,1:1 — la planche montrait un havane, trop près de l'ambre et de l'or, et
`#FFB4A2` se lisait comme un rouge clair). **La couleur d'une famille ne va qu'à ses tuiles d'icône** (ni contour, ni liseré, ni
lueur) ; **l'état** (vert pour toi, orange à surveiller, rouge contre toi, gris pour ce qui ne se note pas) va aux pastilles des
voyants, au sélecteur des niveaux, aux lampes du feu et à l'anneau du score. Pas de vert, de rouge, d'ambre, d'or ni de turquoise
comme couleur de famille. **Un seul ordre partout** (`EQ_ORDRE`) : les voyants, le sommaire, ‹ › d'une fiche, le chemin, l'avis,
les réglages experts (groupes rangés par famille).
- **La tête collante** `.eq-tete` : la barre (à gauche **le taureau de Minotor** `.eq-sceau`, comme dans le Mode Trading
  `.mt-sceau` — remarque de l'utilisateur, 15 octobre 2026 : « pourquoi dans la page équation du risque le logo disparaît »,
  puis « fais comme ce que t'as fait sur Mode Trading » ; il reste au téléphone —, « Ma stratégie » (le nom de la page depuis le 25 octobre 2026) et l'heure de Paris ;
  journée ‹ › au milieu — sous 420 px la date en court, « ven. 16 oct. » (`.eq-dc`) ; colonne de droite
  `minmax(max-content,1fr)` : les actions gardent leur ligne, jamais par-dessus la journée ; avec la pastille « Stratégie par
  défaut », les boutons passent en icônes sous 1 560 px, et la pastille se réduit à « Régler » sous 1 180 px ; sur téléphone,
  sous 860 px, la journée descend au début de la page `.eq-jour-m` ; à droite « Ta stratégie » et **Tableau · Le chemin**
  `.eq-rail`, `eqMode`) et **le sommaire** `.eq-nav` : le feu (score, retour en haut), une pastille par famille (son point,
  son sous-score — « avant le feu » pour Toi, un cadenas pour « À chaque entrée » — et ses niveaux, `eqLvHTML`), L'avis,
  Historique. Clic → `eqSection` (défilement, focus sur le titre de la section ; depuis une fiche ou le chemin, l'équation
  revient d'abord) ; la pastille de la section lue s'allume (IntersectionObserver sur `#eq`, `eqNavSuivre`, `eqNavMaj` ; après
  un clic, `EQ.navLock` tient la pastille jusqu'au prochain geste du trader ; en bas de page, l'historique). Le haut passé,
  « Poser l'équation » reste à droite du sommaire (`.eq-nav-d`, tant qu'elle n'est pas posée). Sur téléphone, rail qui
  défile (fondus).
- **Le haut** `#eq-haut-s` (`eqHautHTML`) : à gauche **le feu en trois lampes** (`eqFeu3HTML`, `.eq-feu3` : rouge, ambre,
  vert, celle du jour allumée), « Ton feu aujourd'hui », le feu en titre (« Prudence » ; « Ta forme d'abord » tant qu'elle n'est
  pas dite, « Encore N à régler », « Pose ton équation »), la taille (« Demi-taille » ; sa phrase en bulle), puis **la question
  de ta forme** tant qu'elle n'est pas dite (`eqFormeChoixHTML`), sinon **ce qui compte en pastilles** (`eqHautPucesHTML`,
  `.eq-hpp` : ta taille au plus, la branche à attendre, la prochaine annonce forte et ce que tu fais — « CPI 14:30 · à plat
  14:25 → 14:45 », `eqAnnCourt` —, ta forme quand elle n'est pas « en forme » ; chacune sa bulle) et, quand ta forme ou la
  journée seule a retenu le feu, sa phrase (`.eq-retenu`, `.forme`) ; à droite **le score dans l'anneau d'Activité**
  (`eqScoreAnneauHTML`, `.eq-sa` : à la couleur du feu, `EQ_AN` ; tant qu'il manque des paramètres, combien sont réglés, en
  gris), **« Poser l'équation »** (la seule action principale), « Choisir mes comptes » (`eqRepVoir` : la page va à « Tes
  comptes aujourd'hui » et déplie le choix) ou « Elle ira sur N comptes et dans ta Discipline », et **« Refaire mon
  équation »** (`.eq-refaire`, capsule de verre). En bas : « Comment c'est noté » (`.eq-info`, `eqRegleBascule`,
  `EQ.regleOuv`, `aria-expanded` → `#eq-regle` : les trois feux et leurs seuils, le décompte, la règle, ta forme comprise),
  « Régler pas à pas » (le chemin) tant que des paramètres attendent, et les sources (pastilles : l'heure en vue, la source en
  bulle ; une source muette en orange).
- **Les voyants** (`eqVoyantsHTML`) : une section par famille (`section.eq-fv#eq-f-<famille>`, côte à côte tant qu'elles
  tiennent : son icône — sa phrase `eqFamDit` en bulle —, son nom, ses points « 6/10 points », « avant le feu », « hors de la
  note »), **un voyant par paramètre** (`button.eq-vo#eq-vo-<id>`, `eqVoyantHTML` ; état `e-n0` / `e-n1` / `e-n2`, `e-x` à
  régler, `e-l` non négociable, `e-i` un conseil ou une indication) : le symbole sur la tuile de sa famille (ta forme : sa
  pile), la pastille d'état au coin (`.eq-vo-e` : ✓ vert, ! orange, × rouge, un cadenas, « i »), son nom, son mot en grand
  (« Limite », « 1 micro », « À dire »), une petite ligne (`eqVoDet` : « seuil 65 pts », « ta saisie », ce que dit ta
  forme…) ; « Nouveau » sur ta forme tant qu'elle n'a jamais été dite ; son libellé accessible dit tout (« Amplitude : Limite
  (seuil 65 pts) — à surveiller, 1 point sur 2. Ouvrir sa fiche »). Deux par ligne sous 860 px. Un clic = sa fiche.
- **La fiche d'un voyant, en pleine page** (`eqVoir(id)` → `main#eq-vf.eq-vfp`, `eqVfHTML` ; remarque de l'utilisateur, 16
  octobre 2026 : « je pense que c'était mieux en pleine page » — la feuille par-dessus l'équation « sautait » d'un paramètre à
  l'autre, recentrée sur sa nouvelle hauteur ; ne pas revenir aux fenêtres) : elle prend la place du tableau, sous la barre du
  haut ; **sa barre** (`eqVfNavHTML`, `.eq-chn.eq-vfn`) : « ‹ L'équation » (`[data-f=vf-x]`, « ‹ Le chemin » quand on vient du
  chemin, `EQ.voirRetour`), les treize voyants en traits rangés par famille à la couleur de leur état (`[data-f=vfp-<id>]`,
  `eqVoirAller`), la famille et son rang (« 2 sur 5 »), ‹ › (← →, `eqVoirDe`) ; Échap ou « ‹ » ramènent au tableau à l'endroit
  quitté (`EQ.scTab`), le focus sur le voyant. Dedans **la tuile** (`eqTuileHTML(id, i, page)`, la même anatomie pour tous ; en
  pleine page `.eq-t.page` : `.eq-t-top` en deux colonnes — à gauche `.eq-t-a`, le nom, la valeur et les niveaux ; à droite
  `.eq-t-b`, ce que Minotor voit ; ta forme : ce qu'elle fait au feu, `eqFormeEffetHTML` ; dessous, sur toute la largeur, les
  comptes, « Note » et « Détail » ; une colonne sous 860 px) : l'en-tête (icône, nom, badge source / « Ta saisie ↺ » `eqRetour` /
  « Relu » — sa bulle dit d'où vient la donnée et son heure), la valeur en grand et sa pastille d'état (« Conseil »,
  « Indication » pour ce qui ne se note pas) ; **« Lu pour toi »** (`.eq-lu`, `eqLuTitre` — « Ta saisie · Minotor lisait
  … », « Ce que Minotor voit » — : **l'instrument du cockpit**, `eqInstr` → `figure.eq-ins.i-<id>` : pistes d'Apple
  `eqPisteHTML` à repères, la journée de 8 h à 22 h `eqJourneeHTML` avec tes fenêtres, ton prime time et les annonces…, et la
  phrase qui le lit) ; **les trois niveaux en sélecteur segmenté d'Apple** (`.eq-seg3` > `.eq-s3.n{0,1,2}`, `role=radiogroup`,
  `eqNivChoisir` ; ← → d'un niveau à l'autre sans changer de paramètre ; « Retirer ton niveau » `.eq-n-x` pour un niveau tapé
  sans lecture automatique) ; ce qui lui est propre (les comptes et leurs réglages, les comptes linkés, la macro composante
  par composante — leur phrase en bulle) ; puis « Note » (le champ s'ouvre à la demande, `eqNoteOuvre`) et **« Détail »**
  (`eqDetail`, `#eq-det-<id>` toujours dans la page, `hidden` replié : **le pourquoi en entier** `.eq-pq`, d'où vient la donnée
  et son heure `.eq-t-src`, puis barres ATR, jauges du retour, courbe de l'indice, deux jours, échelle des niveaux, jours de la
  semaine, P&L par heure, liste macro, le calcul du seuil de chaque compte, l'image de l'arbre). Une tuile sans lecture
  automatique garde sa consigne en vue (`.eq-pq.vide`). **Les lignes par compte** : le calcul (« base 60 × live 1,2 × … ») en
  bulle sur le nom ; en vue seulement ce qui demande l'attention (une saisie face au conseil, une annonce forte dans la
  fenêtre, `.eq-cp-s.al`) ; un groupe linké, sa phrase en bulle. Ta forme : ses trois piles ; un conseil ou une indication :
  la pastille, sans choix ; dynamique et matelas : leur règle et, à droite, leur séquence (`eqLockHTML(id, page)`, `.eq-lock`,
  `.eq-lock-v`, l'image de l'arbre).
- **Le chemin, en pleine page** (`eqMode('pas')` → `main.eq-chm.eq-chp`, `eqCheminHTML` ; choix de l'utilisateur : « il faut que
  je puisse refaire le chemin de l'équation du risque », puis, 16 octobre 2026 : « il y a des bugs sur le popup de l'équation, ça
  saute quand je change d'étape » et « c'était mieux en pleine page ») : il prend la place du tableau ; **rien ne saute d'une
  étape à l'autre** — la page part de son haut, la barre des étapes reste sous la barre du haut, la question au même endroit,
  la barre d'action collée en bas de l'écran (`.eq-chp-pied`, sticky : « Précédent » à gauche, les touches au milieu, l'action
  à droite) ; une étape nouvelle paraît en fondu (`.neuf`, l'opacité seule ; `eqRendre` compare la vue `EQ.vueR`) ; aucune
  fenêtre ne rejoue son entrée. **Une question par écran**, dans l'ordre de la page (`eqCheminEtapes` : ta forme, les cinq du
  marché, les trois du moment, le clip et la branche, puis « À chaque entrée » — dynamique et matelas ensemble —, douze
  étapes) ; **la barre des étapes** (`eqChNavHTML`, `.eq-chn` : « ‹ L'équation » `[data-f=ch-x]`, puis une suite de traits par
  famille, son nom au-dessus avec son point, l'étape montrée plus haute et cerclée de blanc, une étape réglée à la couleur de
  son niveau, « Ton feu » au bout ; un clic y va, `eqPasAller` ; au téléphone, le rail défile, la famille montrée au milieu,
  `eqChnCentrer`) ; **à gauche la question** (`.eq-chp-q` : la famille et « étape 3 sur 12 »), **à droite ce que Minotor voit**
  (`.eq-chp-v` : l'instrument ; ta forme : ce qu'elle fait au feu ; dynamique et matelas : leur séquence) ; au téléphone l'un
  sous l'autre, ce que Minotor voit juste sous la question (avant les niveaux ; ta forme garde ses cartes d'abord) ; la question (« Comment tu te sens aujourd'hui ? » pour ta forme), ce qu'elle veut dire
  (`EQ_CH_DIT`), **ce que Minotor lit** (« Minotor lit : Limite », `.eq-ch-lit`), **les trois niveaux en grandes cartes**
  (`eqSeg3HTML(…, 'ch')` : la touche 1 2 3, le symbole de l'état dans son disque, le niveau et ce qu'il veut dire — « contre
  toi », « à surveiller », « pour toi » ; ta forme en grandes cartes, 1 = en forme), les comptes regroupés par conseil
  (`.eq-ch-cpt`) et « Régler compte par compte » (`eqChVoir` : la fiche du voyant, « ‹ Le chemin » ramène à l'étape) ; dynamique et matelas : leur règle et « Ajouter à ma Discipline » (`.eq-ch-lk`).
  L'action : **« C'est juste »** confirme une lecture automatique, « Continuer » un niveau choisi, « Passer » laisse à régler,
  « Compris » pour un conseil, une indication ou les règles d'entrée ; « Précédent ». Un niveau choisi passe à l'étape
  suivante (260 ms, pas en mouvement réduit) ; → ou Entrée la suivante, ← la précédente, Échap l'équation. Il s'ouvre sur le
  premier paramètre noté encore à régler (ta forme d'abord), sinon sur ton feu. **La fin** : ton feu (lampes, titre, taille,
  anneau), le bilan en lignes (`.eq-ch-bil` : pour toi, à surveiller, contre toi, à régler, hors de la note — chaque groupe avec
  les symboles de ses paramètres dans les tuiles de leur famille, `.eq-ch-ics`), **« Poser
  l'équation »** (`eqChPoser` : l'équation revient, posée ; une fois posée, « Voir mon équation ») et **« Revoir une étape »**
  (`eqChRevoir`, `EQ.chRev` : chaque étape et son état, un clic y retourne). Un lecteur d'écran entend chaque étape
  (`eqChAnnonce` → `#eq-vif`) ; le focus va au titre de l'étape (`eqChFocus`).
- **Refaire mon équation** (`eqRefaire`, à la place de « Repartir de zéro » ; remarques de l'utilisateur : « quand j'appuie
  sur le bouton poser à nouveau il se passe rien, je peux pas repartir de zéro », 15 octobre 2026, puis « je peux toujours pas
  refaire mon équation », 16 octobre) : `jdConfirmer` en rouge, puis `eqEffacerFiche` — la fiche du jour s'efface (ta forme,
  les niveaux, les notes, les réglages par compte, l'avis), ce qu'elle avait reporté sur les séances aussi quand la séance le
  dit encore (`eqDereporter` ; une séance que le report avait créée et qui ne porte plus rien s'efface), la case « Équation du
  risque » de la Discipline se décoche si la pose l'avait cochée (`eqDecocherDiscipline`) ; les comptes visés restent choisis,
  Minotor relit le marché et **le chemin repart de ta forme**. Une équation pas encore commencée : le chemin, directement.
  **Posée** (chaque réglage s'enregistre et se reporte déjà sur les comptes visés, `eqToucher` → `eqEcrire` → `eqReporter`) :
  « Poser l'équation » laisse la place à son état (`eqPoseeHTML` : « Posée à 09:12 », « Reportée sur 3 comptes · Discipline
  cochée » ; « Tes changements s'enregistrent d'eux-mêmes » en bulle).
- **Tes comptes aujourd'hui** (`eqComptesJourHTML`, `#eq-cj-s`, sous les voyants) : une ligne par compte visé (un groupe linké
  en une ligne, « 3 comptes linkés ») — logos, nom, phase, ce que l'équation lui conseille en pastilles (`eqCjVals` : sa taille,
  la branche à attendre, son seuil d'amplitude ; « selon le compte » quand un groupe diffère) et le point de son feu ; 6 puis
  « N autres » (`eqCjBascule`, `EQ.cjOuv`) ; **« Reporter sur N comptes »** (`[data-f=cj-rep]`, `aria-expanded`) déplie le
  choix des comptes (`eqReportHTML` : par phase, les groupes linkés d'un clic, au-delà de huit comptes les visés seulement).
- **Ton plan face au réel** (`eqPlanReel(k)`, `eqPlanReelLigne` ; une des idées de la synchro Tradovate choisies par
  l'utilisateur, 18 octobre 2026 : « l'Équation du risque compare aussi ton plan au réel : Plan tenu : taille ✓, horaires ✓, 1
  trade hors fenêtre ») : ce que l'équation de ce jour-là a dit, face aux trades du jour (les carnets, relevé ou synchro ;
  heure de Paris ; une position compte pour un trade, `dsvPositions` de `verif.js`), pour chaque compte visé qui a tradé
  (sinon ceux qui ont tradé) — **la taille** (la valeur posée dans la fiche, `f.cpt[nom].clipsize.val` : ta saisie, sinon le
  conseil ; dans le contrat de ta stratégie, un mini vaut dix micros ; une journée au stop — le feu, ou une taille à 0 —
  « journée au stop · N trades », et rien d'autre ne se lit), **les horaires** (la fenêtre du compte dans la Discipline,
  sinon les heures de ta stratégie ; l'heure d'entrée de chaque position), **les annonces fortes** (de l'agenda,
  `dsvAnnonces` ; tu coupes : à plat de 5 min avant à 15 min après, élargi à la règle news de la firme ; tu réduis : la
  moitié de ta taille au plus de 15 min avant à 15 min après ; tu les trades : rien). « Plan tenu » (le vert d'une règle
  tenue), « Plan tenu en partie » (orange), « Plan pas tenu » (rouge), puis chaque point en pastille grise — la coche verte
  s'il est tenu (« taille », « horaires », « à plat pendant CPI »), la croix rouge sinon (« 3 micros à 15:51 », « 1 trade hors
  fenêtre », « position ouverte pendant CPI ») —, le détail dans sa bulle (au clavier aussi), « pour l'instant » aujourd'hui.
  **Où** : sous chaque compte de « Tes comptes aujourd'hui » (un groupe linké : le moins tenu de ses comptes, « selon le
  compte » s'ils diffèrent) et son décompte (« 3 comptes · plan tenu sur 1 / 3 pour l'instant ») ; **le débrief** de la
  séance (« Ton équation », et son texte prêt : « Ton équation : plan tenu en partie — tenu : … ; pas tenu : … ») ; **le Mode
  Trading** (sous « Ton plan » de chaque compte, `PL.reel` lu une fois par `mtB_comptes`). Rien n'est écrit. Styles `.eq-pr`
  d'`equation.css`, hors de `#eq` (le débrief et la salle les reprennent). À valider avec l'utilisateur : « je réduis » lu
  comme la moitié de la taille du jour au plus. Test : `planreel.mjs` (1440 900, 390 844).
- **La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 15 octobre 2026 : « simplifie sans rien enlever… dans le
  fond c'est super bien, mais dans la forme c'est encore un peu trop confus, il y a un peu trop d'explications ») : la page
  montre les voyants (le mot et l'état) ; chaque explication reste à un clic (la fiche, « Comment c'est noté », « Détail »)
  ou dans une bulle (`data-tip`) doublée d'un texte pour lecteur d'écran (`.eq-sr`, visuellement
  caché ; `#eq [hidden]` cache vraiment). Ne pas remettre en vue les trois feux et leurs seuils, le décompte, les pourquoi, les
  calculs par compte ni les phrases des familles. Test : bloc « La forme simplifiée » d'`equation.mjs` (rien de tout cela en
  vue à l'ouverture, chaque chose retrouvée à sa place, ligne `MESURE` : texte visible et hauteurs).
- **L'avis du jour, en images** (`eqAvisHTML` → `eqAvisZoneHTML`, que reprend aussi `eqMajAvis` quand une note change ; les
  colonnes de texte d'avant, `eqAvisCorpsHTML` et « Lire les explications », sont retirées ; remarque de l'utilisateur, 16 octobre 2026, capture des trois colonnes de texte
  d'avant à l'appui : « ça n'a rien changé, je t'avais demandé de rendre ça plus visuel » ; ne pas revenir aux colonnes de
  texte) : **le verdict** (`eqAvvVerdictHTML`, `.eq-avv-v` : le feu en trois lampes côte à côte, son nom et le score ; « Ta
  taille » en quatre crans — taille normale les quatre en vert, demi-taille deux en ambre, aucun un jour de stop —, la phrase
  du stop ; « Ta forme le limite aujourd'hui ») ; puis trois cartes (`.eq-avv-g` : ta lecture et ta journée côte à côte, tes
  comptes dessous ; une colonne sous 860 px) — **Ta lecture du jour** (`eqAvvLectureHTML` : les paramètres notés en traits à la
  couleur de leur état dans l'ordre de la page, « 4 pour toi · 2 à surveiller · 2 contre toi », ta forme et la tendance — une
  indication — en pastilles, puis **contre toi** et **à surveiller** en lignes (la tuile de la famille, le nom, sa petite ligne
  `eqVoDet`, le niveau en pastille d'état) et **pour toi** en pastilles ; la phrase entière de chaque paramètre dans la bulle,
  `eqLigneParam` ; un clic ouvre sa fiche), **Tes comptes** (`eqAvvComptesHTML` : une carte par compte — au-delà de quatre, une
  par conseil identique, « Voir compte par compte (N) » déplie tout dans une liste qui défile, `.eq-avv-as.long` — avec quatre
  pictogrammes : la taille en carrés (`.eq-avv-sq`, au vert jusqu'au conseil), la branche à attendre sur T1 → T4
  (`.eq-avv-br`, un conseil), le seuil d'amplitude, les heures sur la journée ; le point de son feu), **Ta journée**
  (`eqAvvJourneeHTML` : la frise de 8 h à 22 h en grand — tes heures, ton prime time, « à plat » en rouge sombre plein et
  « taille réduite » en ambre sombre plein autour d'une annonce, l'annonce forte et son heure, maintenant —, sa légende, les
  alertes — l'heure de chaque annonce forte en pastille, ce que tu fais autour, les règles news des firmes ; les autres alertes,
  `eqAlertes({sansPlans:true})` — et le rappel des deux règles d'entrée, en pastilles). Le texte proposé (`eqAvisPropose`)
  reste celui qu'enregistre la fiche et que « Modifier » réécrit ; un avis écrit par le trader s'affiche en tête, tel quel
  (`eqAvvMotHTML`, « Ton avis »), les images dessous ; pas encore d'avis : ce qui manque en tuiles (un clic ouvre la fiche) et
  la piste de ce qui est réglé (`eqAvvAttenteHTML`). La phase d'un compte n'est plus une couleur : Financé et Live en pastille
  grise (`.eq-ph`).
- **Au style d'Apple** : la capsule teintée d'or d'Apple pour l'action principale (`.eq-go`, `.eq-nav-go`, `.eq-ch-b.or`,
  `.eq-pil.or` : « Poser l'équation », « C'est juste », « Continuer »…), les autres en capsules et boutons ronds de verre ;
  pistes, anneaux et lampes pleins ; dans « Ta stratégie », la progression en gris et les tuiles d'icône sans bordure ; sous
  380 px, les trois niveaux l'un sous l'autre. `apple.mjs` et `vert.mjs` passent la page, une fiche, ta forme, le chemin et sa
  fin (vues « équation page », « fiche », « forme », « chemin », « fin ») ; les points d'état de l'équation y sont des contrôles
  (`.eq-vo-e`, `.eq-feu3`, `.eq-sa`, `.eq-cj-f`, `.eq-s3>i`, `.eq-etat>i`, `.eq-lv`, `.eq-ch-prog`, `.eq-ch-g`, `.eq-nv-f`,
  `.eq-cp-d`).
- **Animations** : apparition au défilement (`animation-timeline: view()` — opacité seule, rien ne bouge sous le doigt), voyant
  réglé qui s'allume (`.allume`), l'anneau du score qui se trace, une page nouvelle (le chemin, une étape, une fiche, le retour
  au tableau) en fondu, l'arbre de la stratégie qui se trace (`eqArTrace`) ; rien en mouvement réduit. Sur téléphone et au doigt : cibles d'au moins 40 px (la stratégie
  comprise).
Report, « Poser » (`eqPoser`, règle « Équation du risque » de la Discipline cochée `eqCocherDiscipline`), historique (scores
ramenés sur 20) : comme avant. Échap : réglages experts → stratégie (un écran en arrière) → plage en cours → la fiche d'un
voyant → le chemin → l'équation ; ⌘K et les raccourcis de l'app sont tenus derrière.
**Données** : `data.rituals[iso] = {v:5, marche, eq:{id:texte, avis}, accs, n:{id:{niv, val, note, auto, man, nivMan, src,
pq}} (ta forme : `n.forme.niv`, 0 pas en état, 1 pas au top, 2 en forme), cpt:{nom:{amplitude:{val, man, c}, clipsize:{val, man, c}, branche:{c, au}}}, avisAuto, posee, poseeDsc, score,
feu}` (`branche.c` = la branche conseillée — 0 un jour de stop —, `au` au-delà de T4, `t` et `man:true` la branche choisie
par le trader, `eq.branche` = « Attends T2 → T4 » ; `score` = l'affiché sur
20 ; une fiche v2 garde `branche:{t, man, c}` et son niveau, l'ancien `{niv}` se relit, `eqBrT`) ; `pq` = le pourquoi
enregistré (relire un jour passé sans les sources) ; `eqReporter` écrit dans `jour.risk` de chaque compte visé **son** texte
pour amplitude, heure, clip et branche (« Franche · 65 pts », « Prime time · 15:30 → 17:30 », « Prudent · 3 contrats »
— « 2 micros » dans le contrat de ta stratégie, « Aucune entrée · journée au stop » —, « Attends T2 »). Les fiches d'avant (sans `v`, sur 24) restent lisibles (`eqLire` avec leurs mots d'alors, « Relu »), leur
`sens` et leur branche « T2 – T3 » compris, et gardent leur score et leur note libre. Ouvrir sans rien toucher n'écrit
rien (`_neuf`). Mouvement réduit : rien ne bouge. Injecté par `python3 outils/comparateur/injecte.py` (CSS avant
`responsive.css` / `or-verre.css`, JS après le Mode Trading). Test : `equation.mjs` (moteur sur données synthétiques — NQ,
ES et pétrole : seuils par avancement, plancher et plafond, heures en plusieurs tranches, branche en conseil, huit
paramètres ramenés sur 20, ta forme qui passe avant le feu —, relevés réels, stratégie, écran (voyants, fiches, chemin, Refaire
mon équation), fiches v1 / v2 / v3 / v4, `empireGros` à 36 comptes ; 1440 900, 1280 800, 390 844, 360 740).

### Learning, la bibliothèque du trader (`outils/apprendre/` : `learning.js`, `learning.css`, `lecons-*.js`, et le dictionnaire `lexique.js`, `dico.js`, `dico.css`)

Demande de l'utilisateur (23 octobre 2026) : « refais la section dictionnaire, nomme-la **Learning** et mets le dictionnaire
dedans ; une bibliothèque de connaissances sur le trading » (le nom anglais est son choix). Le menu : **Learning** seule, après
Cycles et avant Communauté (`data-view="learning"`, symbole `book` de `JD_V2_SF`, icône `learning` de `JD_V2_ICONES` ; plus de
titre « Apprendre »). La vue `learning`, un seul hôte `#lrn` (`data-casse="non"`) dans `#view-learning`, dessiné par `lrnRendre`
(préfixe `lrn`, état `LRN = {onglet, page, ray, niv, q, sel, pos, retour, io, qz, lq, ouvertA, _garde, _sync, _cible}`).
**L'ancienne vue `dico` n'existe plus** : `switchView('dico')` ouvre Learning sur son onglet Dictionnaire (un ancien lien, la
palette, G puis D). La palette ⌘K : « Learning » (groupe Aller à) ; quand on cherche, chaque terme (groupe « Lexique »), chaque
leçon et chaque parcours (groupe « Learning », `q:1`). L'aide : G puis L (Learning), G puis D (Learning · Dictionnaire). L'admin
compte la page `learning` (`ADM_PAGES`) et la fonction « Learning (leçons, cartes et quiz) » (`ADM_FX` `dico` : cartes, quiz,
leçons lues, quiz des leçons). Des définitions et des méthodes décrites, **jamais un conseil d'achat ou de vente ni une promesse
de gain** ; une règle de prop firm se dit « selon la firme ».
- **Le pupitre** `.lrn-salle` (le verre du site ; le mot « LEARNING » géant, le seul de la page, `.lrn-s-mot` dans la liste des
  mots géants d'`apple.css`) : « Learning · 63 leçons · 269 termes · 44 annonces », « La bibliothèque du trader » et sa phrase,
  **la recherche de toute la bibliothèque** `#lrn-q` (combobox, jamais redessinée : elle garde la main ; la liste `#lrn-res`,
  options `lrn-r-N` rangées en groupes `.lrn-res-g` — Leçons, Dans le dictionnaire, Prop firms, Parcours — ; sans accents ni
  casse, le titre d'abord, `lrnChercher` / `lrnScoreL` ; flèches, Entrée, Échap ferme puis vide ; dans l'onglet Dictionnaire, elle
  cherche les termes seulement et filtre la liste, `DICO.q`), et **ta progression** (`lrnHautMaj` : leçons lues dans l'anneau
  d'Activité, parcours finis, termes appris, série). Puis **quatre onglets** (`LRN_ONGLETS`, le sélecteur segmenté d'Apple
  `.lrn-tabs`, `role=tablist`, ← → Début Fin : le focus suit et l'onglet s'ouvre, `lrnOnglet(k, {focus, haut})` ; au téléphone,
  leur nom court — Accueil, Leçons, Lexique, Réviser) :
  - **Accueil** (`lrnAccueilHTML`) : « Commence ici » (le parcours « Débuter en prop firm ») ou **« Reprendre »** (la leçon en
    cours, `data.apprendre.der`, et son parcours, `lrnPcEnCours`) ; **les parcours** (`LRN_PARCOURS`, 9 : Débuter en prop firm,
    Maîtriser son risque, Du challenge au payout, Comprendre les futures, Lire le marché, Trader les jours d'annonces, Le mental
    du trader, Mesurer pour progresser, Passer au swing ; chacun son anneau « lues / N ») ; **Aujourd'hui** (la leçon du jour,
    `lrnDuJour` : une par jour de Paris, `(jour × 53 + 11) mod N`, hors stratégies ; le terme du jour du dictionnaire,
    `dicoDuJour`) ; **les rayons** (12 tuiles, `LRN_RAYONS`) ; **réviser** (cartes mémoire, quiz du lexique, quiz des leçons).
  - **Bibliothèque** (`lrnBiblioHTML`) : les rayons en pastilles (Tous, chacun, « Signets » `_sig`) et le niveau en sélecteur
    segmenté (Tous · Débutant · Intermédiaire · Avancé, `role=radiogroup`) ; une carte par leçon (`lrnCarteHTML` : rayon, niveau,
    minutes, état — commencée, lue —, signet) ; **l'annuaire des annonces** (rayon `annonces`, automatique : les 44 indicateurs
    de `MT_NX_IND` du Mode Trading, par famille, impact et verdict pour le Nasdaq, `lrnAnnLigneHTML`) ; **les prop firms, une par
    une** (rayon `firmes`, automatique : les firmes du comparateur, un clic ouvre son guide, `lrnFirmeOuvrir` →
    `cpfAller('guide', id)`).
  - **Dictionnaire** : le lexique de `dico.js` (voir plus bas) sous le titre « Le dictionnaire du trader ».
  - **Entraînement** : six instruments (`lrnKsMaj` : leçons lues, termes appris, à revoir aujourd'hui, série, quiz du lexique,
    quiz des leçons), les cartes mémoire et le quiz du lexique (`dico.js`), puis **le quiz des leçons** (`lrnQzLancer`, `#lrn-qz` :
    dix questions des quiz des leçons, tes leçons lues d'abord, deux au plus par leçon ; touches 1 à 4 ; chaque réponse expliquée et
    « Relire la leçon » ; la correction, erreurs d'abord, chacune avec sa leçon ; le record, `lquiz`).
- **Les leçons** (`window.LRN_LECONS`, un fichier par rayon : `lecons-prop`, `-risque`, `-futures`, `-ordres`, `-marche`,
  `-macro`, `-mental`, `-progres`, `-swing`, `-strategies` ; **63 leçons** — 10, 7, 6, 4, 7, 5, 6, 5, 3, 10 —, 24 pour débuter,
  31 intermédiaires, 8 avancées ; 189 questions, 43 exemples chiffrés, 23 tableaux, 32 schémas). Une leçon : `{i, r (rayon), n
  (niveau 1 à 3), t, s (chapeau), b (blocs), a (à retenir), q (quiz), d (termes du lexique), m (où ça sert dans Minotor), eq (une
  stratégie de l'équation)}`. Les blocs : `['h', titre]`, `['p', texte]`, `['l', [puces]]`, `['o', [étapes]]`, `['x', titre,
  [[libellé, valeur, ton]…], conclusion]` (un exemple chiffré : `ton` = `neg`, `ora`, `tot`…), `['i', type, texte]` (une note :
  savoir, attention, astuce, minotor, idee, origine), `['t', [colonnes], [[cellules]…], légende]` (un tableau), `['s', {t:…}]`
  (un schéma). Dans un texte : `**gras**`, `[[terme|libellé]]` (la fiche du lexique, `a.lrn-tl[data-ouvrir]`),
  `{{leçon|libellé}}` (une autre leçon, `a.lrn-ll[data-lrn-ouvrir]`) ; un quiz : `[question, [réponses], n° de la bonne,
  explication]` (les réponses dans un ordre fixe par leçon, `lrnOrdre`). Les montants « 3 000 $ », les apostrophes
  typographiques. **Les stratégies** (`eq` = un id d'`EQ_STRATS`, `outils/equation/strategies.js`) : la leçon y ajoute la méthode
  pas à pas, ses règles d'entrée, le marché qu'elle aime et ce qui la piège (`lrnStratHTML`). **Une annonce** (`ann-<clé>`,
  `lrnAnnonces` sur `MT_NX_IND`) : ce qu'elle mesure, pourquoi elle compte, pour le Nasdaq d'habitude — un chiffre plus fort, plus
  faible, et leur verdict (`MT_NX_V`) —, quand elle tombe (`LRN_ANN_QUAND`, heure de New York et de Paris), ses termes
  (`LRN_ANN_TERMES`).
- **Une leçon en pleine page** (`lrnOuvrir(id, {par, dePc, depuis})`, `#lrn-page` ; `#lrn-maison`, les onglets, caché) : sa barre
  collée sous la barre du haut (`lrnBarreHTML` : « ‹ Learning » — « ‹ Le parcours » quand on vient d'un parcours —, le rayon ou
  le parcours, « 3 / 10 », le signet, ‹ › vers la leçon voisine, la progression de lecture `#lrn-lb-pr`) ; l'en-tête (rayon,
  niveau, minutes de lecture `lrnMinutes`, état ; les étapes du parcours en traits `.lrn-art-pcs`) ; **le sommaire** à gauche dès
  1 180 px (`.lrn-toc`, la partie lue s'allume, `lrnProgMaj`) ; les blocs ; **À retenir** ; **le quiz de la leçon** (`#lrn-qzl`,
  souris, touches 1 à 4 ou A à D, chaque réponse expliquée, « Recommencer » ; le meilleur score gardé, `lecons[id].q` / `qt`) ;
  **Dans Minotor** (`LRN_MINOTOR` et `DICO_MINOTOR` : un clic mène à l'écran) ; **les termes de cette leçon** (`lrnTermesDe` :
  ceux qu'elle nomme et ceux de son texte ; la fiche du lexique, à son tour, propose « Dans Learning » : `lrnLeconsDuTerme`) ;
  la suite (la leçon suivante du rayon ou du parcours, « Parcours terminé »). **Elle est lue** quand sa fin (`#lrn-fin`) paraît
  (au moins 6 s après l'ouverture, `lrnObsDemarrer`) ou que son quiz est fini (`lrnMarquerLue` ; un lecteur d'écran l'entend,
  `#lrn-vif`). ← → passent à la voisine ; **Échap** (après la fiche d'un terme et la liste de la recherche) ou « ‹ » ramènent à
  l'endroit quitté (`lrnFermerPage` : l'onglet à sa hauteur, `LRN.pos`, le focus sur ce qui l'a ouverte, `LRN.retour` — gardé tant
  qu'on passe d'une page à l'autre ; une leçon ouverte depuis un parcours y revient, le focus sur son étape, `LRN._cible`). **Un
  parcours** (`lrnParcoursOuvrir`) : son anneau, « Commencer » / « Continuer · leçon 3 » / « Revoir depuis le début », ses étapes
  (lue, la suite). Le menu « Learning » ramène toujours aux onglets ; une autre vue range la page (`switchView` enveloppé).
- **Les schémas** (`lrnSchema`, SVG aux classes de la feuille — le mode clair les suit) : `calc` (un calcul posé en cases),
  `dd4` (les quatre drawdowns sur la même semaine), `barres`, `journee` (la journée de Paris, ses bandes et ses repères),
  `courbes`, `bougies`, `profil` (de volume), `ruine` (un tableau : les séries de pertes, `lrnSerieProba`). Largeur `lrnScW` (640 px,
  la largeur de l'écran moins 32 px au téléphone, 288 au moins) ; les étiquettes se placent sans se chevaucher ni sortir
  (`lrnPlacer`, `lrnBoite`, `lrnCoupe`, mesurées par `lrnLarg`). **Les tableaux** de trois colonnes ou plus dont les cases disent
  des phrases deviennent au téléphone une carte par ligne (`.lrn-tbl-c`, sous 620 px : chaque case précédée du nom de sa colonne,
  `data-l`).
- **Les données** (`lrnD`, dans `data.apprendre`, celles du dictionnaire) : `lecons = {id: {vu, lu (dates de Paris), q (meilleur
  score), qt (questions)}}`, `signets = [id]`, `der = {id, at}` (la dernière ouverte, « Reprendre »), `lquiz = {meilleur, faits,
  dernier, der}` ; une leçon lue et un quiz fini comptent dans la série du dictionnaire (`dicoSerieTouche`). Écrites par
  `dicoSauver` (`saveUserData`). **Un autre appareil qui écrit le document** (`jdSyncVue`, enveloppé) : une page ouverte reste
  ouverte (seul son état suit, `lrnEtatMaj`), les onglets se redessinent sans rejouer leur arrivée (`LRN._sync`).
- **Au style d'Apple** : le verre du site, la couleur d'un rayon (`--c`, `LRN_RAYONS[].c` : les teintes du lexique et du Mode
  Trading, ni vert, ni rouge, ni or) seulement dans ses tuiles d'icône ; le vert et le rouge pleins seulement pour juste / faux ;
  l'or pour la seule action principale (« Commencer », « Continuer », `.lrn-or`) ; symboles façon SF Symbols (`LRN_SF`, `lrnIco`).
  **En clair** (`clair.css`) : ce qui est posé à même la page (les blocs d'une leçon, les listes de l'accueil et de la
  bibliothèque) est une plaque blanche à l'ombre douce. Arrivée en cascade (`window.lrnEntree`, `lrnCascade`), rien en mouvement
  réduit ; au téléphone, cibles de 40 px. Injecté par `python3 outils/comparateur/injecte.py` (styles : `dico.css`, `learning.css`,
  `survol.css` avant `responsive.css` ; code : `lexique.js`, les `lecons-*.js`, `dico.js`, `learning.js`, `survol.js`, à la fin).
  **Piège de `clair.py`** : un commentaire posé juste devant un `@media` fait prendre le bloc pour une règle (les règles du bloc
  n'ont plus de jumelle claire : le sommaire de la leçon, blanc sur blanc) — un commentaire se met dans le bloc, après l'accolade.
- **Le dictionnaire, dans Learning** (`lexique.js`, `dico.js`, `dico.css` ; préfixe `dico` / `dc2-` — `dc-` est pris par les
  séances, `.pt` est globale, d'où `.dc2-pt`) : `dicoRendre` ouvre Learning sur son onglet ; le pupitre, la recherche et le terme
  du jour sont ceux de Learning.
  - **Les données** (`lexique.js`) : `DICO_CATS` (9 catégories, chacune à sa couleur d'identité — Prop firms azur `#74B2F8`,
    Risque magenta `#FD6CD4`, Ordres argent `#DCDFE5`, Futures bleu `#4F76E2`, Analyse violet `#A852F1`, Macro orange `#F87103`,
    Statistiques lavande `#C2B5FD`, Psychologie rose `#FDBDD7`, Outils acier `#8990A3`), `DICO_TERMES` (**269 termes**, `{i, t,
    en, c, d, x, l, m, a}` : nom, nom anglais, catégorie, définition en 1 à 3 phrases, exemple chiffré, termes liés, endroit de
    Minotor, mots de recherche) et `DICO_MINOTOR` (clé → [libellé, ouverture]). Chiffres des contrats vérifiés (CME) : NQ 20 $ le
    point / 5 $ le tick de 0,25, MNQ 2 $ / 0,50 $, ES 50 $ / 12,50 $, MES 5 $ / 1,25 $, YM 5 $, RTY 5 $ le tick de 0,10, CL 10 $ le
    tick, GC 10 $ le tick ; heures en New York et Paris. Un terme ajouté : identifiant unique, liens qui existent, apostrophes
    typographiques.
  - **L'onglet** : les catégories en pastilles grises avec leur point et leur nombre (+ Favoris), l'index A → Z sur une piste
    grise (lettres vides éteintes), les cartes `.dc2-c` rangées par lettre (36 puis « Voir les N autres » ; une recherche les range
    par pertinence), l'étoile `dicoFav`. **La fiche** `#dc2-fiche` (la feuille de verre épais, posée sur `body`, z-index 2300,
    panneau à droite, bas d'écran sous 700 px) : catégorie, rang, définition, l'exemple, les termes liés, « Dans Minotor »,
    **« Dans Learning »** (trois leçons qui en parlent), la carte mémoire, Précédent / Suivant (← →), favori ; Échap, piège du
    focus, retour du focus.
  - **Réviser** : **les cartes mémoire** (`dicoMcPreparer` : 12 par série, les dues d'abord ; la carte se retourne en 3D — Espace /
    clic ; « Je savais » = `n+1`, revient dans `DICO_INTERV[n]` jours — 1, 3, 7, 16, 35, 90 —, « À revoir » = `n=0` ; **apprise**
    à `n ≥ 2`) et **le quiz du lexique** (`dicoQzLancer` : 10 termes, distracteurs de la même catégorie, « quel terme ? » — le terme
    masqué, `dicoMasque` — ou « que veut dire ? » ; touches 1 à 4 ; le score dans l'anneau d'Activité ; la correction, « Revoir mes
    erreurs en cartes »). Vert / rouge pleins seulement pour juste / faux.
  - **Données** : `data.apprendre = {favs:[id], cartes:{id:{n, prochain}}, quiz:{meilleur, faits, dernier, der}, serie:{n, der,
    max}, …}` (`dicoD`) ; la série compte les jours où une carte a été répondue, un quiz fini ou une leçon lue.
- **Le dictionnaire au survol** (`outils/apprendre/survol.js` et `survol.css`, préfixe `lx`, état `LX` ; demande de l'utilisateur,
  16 octobre 2026 : « les termes qu'on retrouve dans Minotor Trading et qui sont dans le dictionnaire : quand il passe sa souris
  dessus, une explication du terme ») : partout dans l'app, un terme du lexique est souligné de pointillés discrets (le gris des
  libellés, `::highlight(jd-lex)` ; plus net sous la souris, `jd-lex-sur`) ; la souris posée dessus (380 ms), une bulle de verre
  (`#lx-bulle`, celle de macOS 26) dit sa catégorie (le point à sa couleur), son nom, son nom anglais et sa définition. **La bulle ne
  prend jamais la souris** (`pointer-events:none` : elle ne cache ni ne vole aucun clic) et se range dès que la souris quitte le terme
  (aussi au défilement, à un bouton enfoncé — rien pendant un glisser —, à Échap). **Un clic sur le mot ouvre sa fiche**
  (`dicoOuvrir`) — seulement là où un clic ne fait rien d'autre (`lxFicheAuClic` : le curseur n'y est pas la main, et rien autour n'a
  son propre clic, `LX_CLIC` : `onclick`…, `label`, `summary`, `tabindex`, `draggable`), et seulement si le texte sous le pointeur est
  dans la cible du clic (bug du 16 octobre 2026 : un bouton qui redessine son module au clic — le « + » de la branche dans la fiche
  d'un voyant de l'équation — laissait sous la souris un texte neuf, qui ouvrait la fiche du dictionnaire ; sa cible est alors sortie
  de la page), jamais pendant une sélection de texte ; la
  bulle le dit (« Clic sur le mot : sa fiche du dictionnaire ») et le curseur y est celui de l'aide (`html.lx-aide`) ; dans une carte
  ou une ligne qui s'ouvre, la bulle vient sans cette phrase et le clic garde son rôle. **Sans toucher au HTML des modules** : les
  surlignages de CSS (`CSS.highlights`, des `StaticRange` : rien n'est inséré, aucun `textContent` ne change — le test compare le
  HTML d'une vue au caractère près) et la position du texte sous le pointeur (`caretPositionFromPoint`, sinon `caretRangeFromPoint`) ;
  un navigateur sans surlignages garde la bulle, sans pointillés. Le texte est relu quand il change (`MutationObserver` sur `body`,
  par tranches de 5 à 14 ms quand le navigateur est libre, `requestIdleCallback`) ; un texte retiré part des surlignages
  (`lxElaguer`). **Les formes** (`LX_FORMES`, par identifiant du lexique ; 248 termes, ~480 formes) : jamais un mot courant seul
  (point, position, volume, solde, tendance, support, marge, discipline, routine, journal, plan, patience…), les sigles en majuscules
  seulement (`=ES`, `=MES`, `=NQ`, `=CPI`… : « tu es », « mes comptes »), des expressions pour les faux amis (« Take Profit » sans
  « Trader », « le range » / « du range » mais pas « Range ici », « à plat » mais pas « mis à plat », « longs » devant « / shorts »),
  pas « levier » seul (« le levier qui a le plus bougé » des Statistiques), « liquidité » au singulier (pas « les liquidités » de la
  Fed), ni « glissement » (le glisser-déposer), « consensus » (celui de Comparer), « Momentum » (une formule de Bulenox) ou
  « abonnement » seul (les abonnés de la Communauté) ; le pluriel vient seul, la forme la plus longue l'emporte (« drawdown EOD »,
  « perte max du jour »), identifiée à sa place dans le texte (`lxIdDe`, expressions collantes `y`) ; un terme n'est souligné qu'une
  fois dans un même texte (la bulle vient sur chacune de ses occurrences). **Jamais souligné** (`LX_HORS`) : champs, boutons, liens,
  `nav` (le menu), la barre du haut, la bande défilante, la palette, l'aide, les notifications, ce qui a déjà sa bulle (`data-tip`,
  `data-st`, `data-a2`), les listes et calendriers maison, `aria-hidden` (les mots géants), `inert`, les rôles interactifs, le
  dictionnaire lui-même et Learning (`#view-learning`, `#lrn` : ses leçons lient déjà leurs termes), l'admin, le monde, l'accès,
  le bilan et les certificats. Seulement à la souris (`hover:hover` et
  `pointer:fine`) et dans le nouveau design : rien au doigt, rien dans l'ancien thème. **Mon profil → Préférences** : « Définitions au
  survol » (`lxProfilHTML`, `lxBascule` ; `localStorage` `jdLexique` = `off` les coupe, sur cet appareil). Lire tout ce qu'une session
  de test affiche : ~100 ms en ~35 tranches, la plus longue ~10 ms. Injecté juste après `dico.js`. Test : `lexique.mjs`.
- **Tests** : `learning.mjs` (1440 × 900, puis 390 × 844 et 360 × 740 ; `JD_CLAIR=1` en clair) — le contenu (identifiants, liens qui
  existent, réponses des quiz, jamais un conseil, aucune source interdite), le menu, le pupitre, les onglets au clavier, l'accueil,
  la bibliothèque (rayons, niveau, signets, annonces, prop firms), une leçon en pleine page (sommaire, liens, quiz, lue au
  défilement, signet, ← →, Échap et le focus, un autre appareil qui écrit), une stratégie, une annonce, un parcours, la recherche,
  le quiz des leçons, « Dans Minotor », un ancien lien « dico », les données, les schémas (aucun texte qui en chevauche un autre
  ni qui sort), les tableaux en cartes au téléphone, rien qui déborde, rien de natif, cibles de 40 px, mouvement réduit ; `dico.mjs`
  (le dictionnaire et la révision dans Learning) ; `lexique.mjs` (le survol) ; `sources.mjs` (aucune source interdite dans
  Learning) ; `apple.mjs` / `vert.mjs` / `clair.mjs` / `responsive.mjs` ont les états de Learning.
- **À valider avec l'utilisateur** : le nom des quatre onglets et leurs noms courts au téléphone ; les neuf parcours et leur
  ordre ; une leçon « lue » à la fin de sa page (6 s au moins) ou à la fin de son quiz ; la leçon du jour hors stratégies ; le quiz
  des leçons (tes lectures d'abord, deux questions au plus par leçon) ; les niveaux de chaque leçon ; l'annuaire des annonces et les
  guides des prop firms rangés dans la bibliothèque ; le menu sans titre « Apprendre ».

### Les objectifs (`outils/objectifs/objectifs.js` et `objectifs.css`)

La vue `goals` (« Objectifs ») n'a plus qu'un hôte `#obj` (`data-casse="non"`), dessiné par `objRendre` (appelé par `renderGoals`, qui garde la migration des objectifs d'autrefois et la pastille `#nav-goals` — semaine et mois **en cours**). **Données inchangées** : `data.goals = [{id, period:'week'|'month', periodKey, label, source, firm, size, dir, target, current, log}]`, mesures par `goalValue` / `goalSeries` / `goalPace` / `goalSplit` / `goalHint` d'`index.html` (`GOAL_SOURCES`) ; un objectif vaut pour **une seule période**. **Au style Apple** (choix de l'utilisateur, 13 octobre 2026 : le vert seulement pour ce qui est atteint, l'orange pour le retard et le partiel, le rouge pour le manqué, tout le reste dans les gris d'Apple ; anneaux `apAnneau`, pistes `apProg` et pastilles `.ap-badge` du socle `apple-ui.js`, par `objAn`, `objPg`, `objBadge` — un repli au même balisage sans le socle). **Le pupitre** `.obj-salle` (le verre gris du site, `data-carre` ; ni sol, ni halo, ni faisceau, ni point « en direct ») : « Objectifs » et la pastille « en cours » (`.obj-maint.ap-badge`), Semaine / Mois en `role=radiogroup` maison (le sélecteur segmenté d'Apple ; flèches, `OBJ.per`, `objMode`), ‹ › (`objDecaler`), calendrier maison (`#gl-week-pick` / `#gl-month-pick`), « Cette semaine » / « Ce mois » (au téléphone, une capsule pleine largeur sous la navigation ; sous 400 px la période se lit « 12 au 16 oct. », « Semaine du » dans `.pre`) ; **l'anneau de la période** (`objAn` → `apAnneau`, comme l'anneau d'Activité : un seul arc, la moyenne des avancements `objBilan` — un plafond tenu compte la part de la période passée —, au ton de l'état : vert en bonne voie ou gagnée, orange à rattraper, rouge manquée, gris sans objectif ; ni crans, ni repère du rythme, ni anneau de dépassement ; au centre le % qui compte, « N / M atteints » et l'état en `.ap-badge`), titre selon l'état, le temps de la période en segments gris pleins (`objTempsHTML`), « Configurer » (seule action en verre doré, quand la période a des objectifs), « + Objectif », « Reprendre la semaine d'avant » (`objReprendre`, `objAReprendre`) ; à droite **les barres** des 16 semaines / 12 mois (`objCodeHTML` : barres pleines aux coins arrondis — gagnée verte, partielle orange, manquée rouge, en cours `#8E8E93`, à venir `#48484A`, sans objectif un petit trait gris —, la période affichée sur un fond gris clair, `data-tip`, clic = `objAller`, survol = la case de l'historique `.lie` ; étiquettes jamais coupées, une sur quatre au téléphone ; légende en petites barres `objLegHTML`) et, derrière elles, **le mot géant** de la page (« Semaine 42 » ou le mois, `objMot` : le seul de la page, lettres pleines très discrètes d'`apple.css`, immobile, à la largeur de sa colonne — `.obj-s-d` est un conteneur, `18cqi` — : il ne passe plus sous le texte) ; quatre instruments à filets (tuile d'icône grise, petites barres ou piste pleines : atteints, en bonne voie, en retard / manqués, **série** `objSerie` — une période sans objectif ne la casse pas —, son chiffre vert s'il y en a une). **Une carte par objectif** (`objCarteHTML`, état `objEtat` : atteint · en avance / dans le rythme · en retard · manqué · plafond tenu / dépassé · à venir) : le verre gris, **sans liseré, sans lueur, sans mot géant** ; l'état en `.ap-badge` (`objBadge` : le texte vert, orange ou rouge sur la pastille grise), logo `fLogo` sur tuile sombre ou icône de la mesure sur tuile grise, portée en pastilles, **l'anneau** au ton de l'état (plein au-delà de la cible), valeur / cible et % au centre, **la courbe du cumul jour par jour** au trait plein du ton de l'état (`--cl`), le rythme en pointillés gris, la cible en filet gris avec sa pastille (« Cible $1,500 », « Plafond $400 »), aujourd'hui en filet, ni aire ni points (viseur gris et bulle de verre au survol, `objCourbeHTML`, `objCourbeLier`) ; une mesure « à l'instant » en piste ; trois instruments (`objCksHTML` : reste / marge, par séance `objParSeance`, au rythme actuel ; leur sous-texte passe à la ligne), détail par prop firm en pistes, saisie manuelle en pastilles grises par séance → `jdDemander` (`objSaisir` → `setGoalDay`) ; clic ou « Régler » = ses réglages, × (bouton de verre rond) → `jdConfirmer` (`objSupprimer`) ; tuile « Ajouter un objectif » (`.obj-plus`). **Les plaques** `.obj-pl` (verre gris, tuile d'icône grise, sans liseré ni mot géant ; paraissent au défilement, `objRv` : `.vu` puis `.fini`) : **l'historique** en cases grises (période, date, petite piste et score à la couleur de l'issue — gagnée, partielle, manquée —, en cours en gris, sans objectif un tiret ; la période affichée en filet gris clair ; clic = la période ; compteurs en `.ap-badge`) et **la mesure par mesure** (périodes closes, un objectif libre sous son nom : piste verte dès 75 %, orange dès 40 %, rouge en dessous, une petite barre par période ; en pied « La mieux tenue » / « Celle qui te résiste » en tuiles neutres, le % à sa couleur). Période vide : **trois suggestions** (`objSuggestions`, `objPropose` sur les 6 périodes closes ; tuiles grises), « Ajouter les trois » (verre doré), la bibliothèque, « Reprendre » ; période passée vide : retour à la période en cours. **Plus de matière certificat ni de vert d'accent** : texte blanc / gris, le vert, l'orange et le rouge pleins ne vont qu'aux chiffres, aux arcs, aux pistes, aux barres et aux pastilles d'état. Venu d'une carte qui passe l'id d'un objectif, `objAller(per, k, id)` ouvre la période et **la carte vient au milieu de l'écran et s'allume** (`objViser`, `.obj-carte.vise::before` : un anneau gris clair qui respire deux fois ; fixe en mouvement réduit). **Arrivée** (`window.objEntree` posé par `switchView`, `objAnimer`) : les cartes montent, les anneaux (`ap-an-in`) et les pistes (`ap-pg-in`, seulement à l'arrivée ou quand leur plaque paraît — jamais à chaque enregistrement) se remplissent, les courbes se tracent, les barres poussent, les chiffres comptent (`objCompter`) ; changer de période tourne la page (`obj-glisse-d/g`, rotation qui ne déborde jamais) ; rien en mouvement réduit. **« Configurer »** (`objCfgOuvrir({per, ong, id})`, `#obj-cfg`, classes `cpa-*`) : bascule Semaine / Mois (`.obj-c-mode`) et ‹ › de la période, onglets **Bibliothèque** (`OBJ_BIBLIO` : Argent, Comptes, Discipline, Libre ; tuiles grises, « Déjà là · régler »), **Mes objectifs** (lignes grises, piste au ton de l'état), **Réglages** (nom, mesure, sens en sélecteur segmenté, prop firm en logos + « Une autre prop firm… », taille, cible − / + `objCfgPas`, « Proposé »), aperçu de la carte à droite ; tout sur une copie (`OBJ.cfg.B`), « Enregistrer mes objectifs » ; Échap ou × avec des changements → `jdConfirmer` ; au téléphone, les trois onglets tiennent sur la ligne. `addGoal(period)` (palette) ouvre la bibliothèque ; `jumpWeek` (calendrier) et la palette posent `OBJ.per`. Le bloc « Tes objectifs » de l'accueil : voir « L'accueil » (les cartes de cette page, dans `#obj-acc`). Injecté par `python3 outils/comparateur/injecte.py` (CSS avant `or-verre.css`). Test : `obj.mjs` (1440, puis 390, 360, 1280).

### Le coffre-fort (`outils/coffre/coffre.js` et `coffre.css`)

La vue `payout` (« Coffre-fort ») n'a plus qu'un hôte `#vt-host` dessiné par `vtRendre` (appelé par `renderVault` avec le nouveau design ; l'ancien rendu reste en `.vt-v1` pour l'ancien thème). Données de `vtDonnees` (= `a2Donnees` du tableau de bord, plus les preuves et les firmes). **Au style d'Apple** (13 octobre 2026, captures à l'appui : la frise du rythme, le « Compartiment n° 01 » et le mois « $789 oct » encadré de vert « faut changer ») : le verre sombre du site, des tuiles d'icône grises au symbole blanc (`vtSym` → `jdSF`, sinon le tracé d'autrefois `vtIco`), des barres et des pistes pleines (`apProg`, `apBarres`), le vert pour un gain seulement ; plus de liseré, de lueur, de roue qui tourne, de numéro en filigrane, de frise, de sol, de halo, de faisceau, d'inclinaison ni de projecteur. Seules la porte du coffre et la vitrine des certificats gardent leur dessin (choix de l'utilisateur). Quatre sections :
**Le trésor**, le pupitre du haut `.vt-salle` (le mot « Coffre » géant y reste, une fois par page, immobile) — à gauche **la porte du coffre** (`vtCadranHTML`, `.vt-cf2`, aussi sur l'accueil ; voir plus bas), à droite « Les 12 derniers mois » en grand (`.vt-tr-n`, vert plein sans lueur, qui compte), ce mois-ci et l'écart (▲ vert / ▼ rouge), puis **mois par mois** (`vtMoisHTML`, au style du rail des mois de la comptabilité : 12 colonnes `.vt-mb`, barres pleines vertes — un payout est un gain —, le montant au-dessus, une ligne de zéro en filet plein d'un bout à l'autre, le mois en cours en blanc ; **le meilleur mois** n'est plus encadré : son montant en gras blanc et une petite étiquette grise « Meilleur » au-dessus (`.vt-mb.max`), collée au bord du rail aux extrémités ; sur un rail de moins de 400 px, seul son montant reste ; un clic ouvre le mois dans la comptabilité) ; en bas **six instruments en bande à filets** `.vt-ks` (séparateurs `#38383A`) : moyenne, record (sans filet ni étiquette d'or), le dernier, **rythme** (le chiffre « tous les N j » et, dessous, les écarts entre les derniers payouts — 10 au plus — en barres grises pleines, `vtRythmeHTML` → `apBarres`, une bulle par écart ; plus de frise), pour 1 $ investi (vert ou rouge, la piste d'Apple et le repère gris du seuil de rentabilité, `vtRoiHTML`), justifiés x / y (piste grise, `vtPisteHTML`) — six en ligne, trois sous 1 180 px, deux au téléphone. **La vitrine**, section à part (`vtVitrineHTML`, onglets **Payouts** / **Challenges validés** — `VT_VIT`, gardé dans `jd-vt-vit` ; challenges = comptes `state:'passed'`, date `passedAt`, `vcChallenges`) : **une petite lentille de verre** quand le payout a sa preuve (`.vt-sceau`, choix de l'utilisateur, 22 octobre 2026 : « le rond avec la flèche verte, c'est pas du tout dans le style » — la lentille du certificat : le verre sombre, un reflet en haut, un filet clair au bord, le sceau blanc d'Apple `checkmark_seal` dedans ; d'or sombre sur la carte du record ; plus de disque doré ni de coche verte, `or-rare.css` ne la force plus) — clic = visionneuse —, sinon le même verre, vide, et son trombone gris `vtPreuve` qui range le fichier relié (`d.payout`) ; les challenges validés portent la même lentille et son sceau (`.vt-sceau.ok`) ; présentoir : chaque certificat se reflète (`-webkit-box-reflect`), s'incline vers la souris avec un projecteur (`vtLier`, seulement pour la vitrine), arrive en se retournant ; la flèche « Précédents » ne tourne que le dessin du bouton (`button:first-child>svg` : sinon le symbole intérieur `svg.jd-sfi` sortait de sa case). **Les compartiments** (`vtFirmesHTML`) : une **carte d'Apple** par prop firm, au gris d'Apple (`rgba(118,118,128,.14)`) posé sur la plaque, sans bordure — le logo tel quel, le nom, « N payouts · dernier le … », le total en vert qui compte et **la part du trésor** en pastille grise au bout de la ligne (« 48 % du trésor », `.vt-cp-part.ap-badge`), **les 12 mois en barres pleines vertes** sur une ligne de zéro en filet plein (`.vt-cp-mo` > `.vt-cp-c` : une colonne par mois et sa bulle ; un mois sans payout n'a pas de barre ; au survol, les autres barres passent au vert sombre `#18692C`), la grille record, moyenne, dépensé, net (vert / rouge), pour 1 $ investi, part retenue (demandé − reçu) ou comptes payés, puis les comptes payés en capsules grises (×N) et **les justifiés** (« 1/13 justifié » et une piste grise) ; plus de liseré à la couleur de la firme, de roue `.vt-cp-porte`, de rang en filigrane `.vt-cp-rg` ni de plaque « Compartiment n° ». **Les justificatifs** : rangés par mois ; la zone de dépôt en tête (la seule bordure en pointillés permise, tuile grise au symbole « déposer » ; plus de fente animée ni de lueur d'or) ; cartes au gris d'Apple avec aperçu (PDF rendus par pdf.js 3.11.174 de cdnjs, cache `VT_TH` ; fond `#1C1C1E`, plus de hachures) ; étiquette Justificatif / Preuve / Facture en capsule grise posée sur l'aperçu ; firme, montant (blanc), date modifiables via `editDoc` ; actions en boutons ronds : ouvrir, `docToPayout`, `delDoc` ; le payout relié en capsule grise. Une preuve se relie au payout par `d.payout`, sinon toute seule : même firme, même montant (reçu ou demandé, à 2 % près), la plus proche en date. Visionneuse maison `vtOuvrir` (Télécharger, Échap). Un fichier lâché n'importe où sur la vue entre au coffre (la capsule « Lâche pour ranger dans le coffre » en verre gris). Le trésor du tableau de bord a un bouton « Ouvrir le coffre-fort ». Injecté par `python3 outils/comparateur/injecte.py`. Test : `coffre.mjs` (et 390 844).
**La porte du coffre** (inchangée, choix de l'utilisateur) — **Le cadran** (`vtCadranHTML(D, tipFn)`, partagé avec le trésor du tableau de bord) : une porte de coffre vivante — 12 segments d'or (un par mois, plus clairs quand le mois a rapporté, vides discrets, repère du mois en cours), une bague de crans qui tourne (90 s), un reflet qui fait le tour (7 s), l'objectif en anneau, le total qui monte de 0 (`vtCompter`) et brille ; les segments se dessinent à l'arrivée (`vt-entree` / `a2-entree`, rejouée si on revient après 4 s, `VT_DER`). **Retirés, choix de l'utilisateur : la courbe du trésor et le « chemin des paliers »** (styles qui n'allaient pas avec le site — ne pas les remettre). Le cadran prend des identifiants de dégradés uniques (`VT_UID`) : celui du tableau de bord, caché plus haut dans la page, captait sinon les `url(#…)` et le segment d'or ne s'affichait pas. **La porte** (choix de l'utilisateur : « remets la couleur en or, le fond noir était mieux ») : les mois en **éventails de cinq fines aiguilles d'or** (plus longues au centre, longueur selon le montant, or plein, pointe claire `.vt-sg-pt` ; `.vt-sg-v` = une aiguille ; plus de lingots rectangulaires, « la forme fait moche », choix de l'utilisateur), liseré moleté d'or qui tourne lentement, **porte noire** à bord d'or (dégradés `fond` / `bord` / `coeur` propres à chaque cadran), huit verrous d'or qui se ferment à l'arrivée (`.vt-cf-vb`), métal brossé, rivets, disque à combinaison qui tourne puis s'arrête (`.vt-cf-crans`, index doré), objectif en anneau ; **le mois en cours** = son nom dans une capsule d'or (`.vt-sg-cap`) et une petite aiguille (`.vt-cf-aig`) — plus de triangle flou (« horrible »). Une version en verre gris et lingots verts a été essayée puis refusée : ne pas y revenir. **Le survol d'un mois** (choix de l'utilisateur : « tout s'éclaire, ça rend pas bien ») : ses aiguilles restent fines et passent en ivoire, ses crans vides s'allument, les autres mois s'estompent (`.vt-cf2:has(.vt-sg:hover)`) — jamais de trait épaissi ni de grand halo.
**Les certificats** (`outils/coffre/certificat.js`, `vcOuvrir('pay', id du payout)` ou
`vcOuvrir('chal', clé du compte)`, aussi depuis la vitrine du tableau de bord) : inspirés des vrais
certificats des prop firms, au dessin de Minotor, **dessinés en canvas** (`vcDessiner`, 1080 × 1350 ;
story 9:16 `vcStory`, 1080 × 1920 : le certificat posé sur un fond) — l'aperçu est l'image exportée. **Le dessin**
(choix de l'utilisateur, 22 octobre 2026, la proposition F de la planche « Les certificats », artefact
`Hs2geqGDEtQnp2VB3qaJtA` : « un labyrinthe à la place des lignes », « mieux qu'une médaille », « le labyrinthe centré », « je
veux la lentille de verre », « le logo me paraît petit, agrandis-le ») : **tout centré** ; derrière, **le labyrinthe crétois à
sept circuits**, celui des pièces de Cnossos, **entier** (rien de coupé par le bord) et centré sur la lentille (`VC_LAB` : la
méthode de la graine — une croix, quatre équerres, quatre points —, un seul chemin de l'entrée, en bas, au centre ;
`vcLabPoint` le dessine rond — chaque « carré » de Tchebychev devient un cercle, le bas descend d'un cran pour que le tour
reste rond, r0 = 5,81 ouvre le cœur — ; `vcLabyrinthe` : 36 px par unité, 480 px de rayon, des murs pleins de 2,2 px, lumineux
près du verre — 0,72 — et pâles au bord — 0,16 —, leur lueur en ombre colorée (Safari compris), effacés doucement derrière le
titre, le nom et les informations) ; en son cœur, **la lentille de verre** du préchargeur (`vcVerre`, 215 px de rayon, posée
dans le cœur sans toucher un mur : son ombre, le verre sombre, la lumière des murs prise au bord, un reflet en haut, les filets
clairs du bord) qui garde **le taureau** (108 px), le libellé et **le montant sous le verre** ; « PAYOUT » + « CERTIFICAT » (ou
« CHALLENGE » + « VALIDÉ ») en Michroma, « Décerné à » et le nom, puis les six informations et la signature, centrés. **Plus de
rayons, de cadre, d'équerres, de crochets, de filets ni de médaille à rubans** (ne pas y revenir). **Deux tons** (`vcTon`,
choix de l'utilisateur : « en vert pour les payouts et les challenges, en or juste pour le record ») : **vert** — fond noir,
lueur verte dans le coin, labyrinthe vert `#30D158`, « CERTIFICAT » / « VALIDÉ » et le montant en vert plein (sans dégradé ni
lueur), **le taureau en blanc** dans le verre vert (`vcTaureauBlanc`), signature en blanc ivoire — pour tous les payouts et les
challenges validés ; **or** pour **le record** seul (le plus gros payout, la même règle que la vitrine : `C.record`) : le
labyrinthe, le verre et le taureau d'or, « Ton plus gros payout » et la pastille « ★ RECORD » sous le montant, dans la lentille
(`vcRecord`). La marque (taureau de l'en-tête, TRADING) garde son or. La fenêtre suit le ton (`#vc-ov.vert` / `.or`). Contenu :
marque, logo de la firme, titre, « Décerné à » (pseudo, sinon prénom nom, modifiable dans la fenêtre), montant, six informations
(`vcDonnees`), « Vérifié par Minotor Trading » et un n° `MT-AAAA-P…`/`C…`. Les propositions écartées de la planche (la frise
grecque, le fil d'Ariane, la pièce de Cnossos, le laurier, le verre à droite, le taureau sous le verre) et leur banc d'essai
ne sont pas dans le dépôt. Fenêtre `#vc-ov` : format,
nom, **Télécharger** (PNG nommé), **Partager** (`navigator.share` avec le fichier, si le téléphone le
permet), **Publier dans la communauté** (`soc.img` compressé par `socCompresser`, texte prérempli dans
le compositeur du Fil). Un dessin par tour (`VC.tour`), polices attendues une fois. Dans la fenêtre, le certificat entre en se retournant, flotte, suit la souris en 3D (`--rx/--ry`) et un reflet le traverse (`.vc-eclat`). La story porte « minotortrading.com ». Test : `certificat.mjs`
(et 390 844).
**Le moment du certificat** (`outils/coffre/moment.js` et `moment.css`, préfixe `vcm`, état `VCM` ; la proposition E de la
planche des animations, choix de l'utilisateur, 19 octobre 2026 : « integre le E c'est le meilleur » — ce n'est pas une des
célébrations retirées d'autrefois : ni confettis, ni son, ni médaille plein écran) : quand **un payout sort** (`signalerPayout`
enveloppé — « $ Payout sorti » d'une carte, « Signaler un payout » des Retraits, le payout détecté par la synchro — et
`cpaEnregistrer` enveloppé : un payout seul, des sept derniers jours, du centre d'ajout ; un historique de plusieurs payouts n'en
lève pas) ou qu'**un challenge est validé** (`validerChallenge` enveloppé : la confirmation de la production, la fenêtre de
validation à l'essai, « Valider le challenge » de la veille ; jamais un compte démo, qui passe par `validerDemo`), `vcMoment(type,
id, {n})` : la page s'assombrit (voile noir à 74 %, flou de 22 px ; la page derrière `inert`, figée `html.vcm-actif`), **le vrai
certificat** (`vcRendre` → `vcDessiner`, 1080 × 1350 : vert, l'or pour le record) arrive en se retournant (`vcm-entre` : de
rotateY −100° à 8° puis 0), flotte (±5 px, 4 s), un éclat le traverse une fois ; au-dessus, le titre (`vcmTitre` : « Payout n°2
sorti sur Apex 50K », « Ton plus gros payout, sur Apex 50K », « Challenge Topstep 50K validé » · « ton certificat est prêt » ; le
rang est celui du compte, `vcmRang`), dessous **Télécharger** (`vcTelecharger`), **Partager** (si l'appareil partage un fichier,
`vcPartager`) et **« Publier dans la communauté »** (la capsule teintée d'or, la seule action principale : le moment s'efface et
`vcCommunaute` ouvre le compositeur, le certificat joint), puis « Échap ou un clic à côté pour le ranger » ; × en haut à droite
(bouton rond de verre). Il reste jusqu'au geste du trader. **Ranger** (`vcmRanger` : Échap, un clic à côté du certificat, ×) : le
titre et les actions s'effacent, la pastille **« Vitrine des payouts »** (ou « Challenges validés ») paraît en bas à droite (au
milieu au téléphone), le certificat vole jusqu'à elle en rapetissant (0,78 s), **son nombre monte** (N − 1 → N, la vitrine qui
compte ce certificat, `vcmNb`) et la pastille rebondit, puis tout s'efface (2 s) et le focus revient où il était. Un clic sur le
certificat ne range rien. Clavier : le focus sur le moment (son titre est lu, `aria-labelledby`), Tab tourne entre ses boutons,
Échap range, les raccourcis de l'app (⌘K, ?) attendent ; un lecteur d'écran entend « Rangé dans la vitrine des payouts du
coffre-fort (3) ». Mouvement réduit (`v2-calme` ou le réglage du système) : un fondu, le certificat posé, le nombre qui change.
**Sombre aussi en mode clair** (`#vcm` dans la liste de `clair.css`, comme `#vc-ov` : une image à partager). Seulement dans le
nouveau design. **Les tests le coupent** (`base.mjs` pose `window.JD_MOMENT=false` avant le chargement : sinon il prendrait le clic
suivant d'un test) ; `moment.mjs` le rallume. Test : `moment.mjs` (1440 900, 390 844).

### Le calendrier (`outils/calendrier/calendrier.js` et `calendrier.css`)

La vue `calendar` n'a plus qu'un hôte `#kal`, dessiné par `kalRendre` (appelé par `renderCalendar` ; `calRendre('hcal')` d'autrefois reste pour l'accueil). Centré sur le **P&L de trading** : chaque case = somme des séances (`pd.days` de tous les comptes), son P&L en vert / rouge (orange à l'équilibre), nombre de trades et % gagnants (carnet `pd.tv.trades`), sinon de séances, puis des pastilles grises : payout (montant vert), dépense (montant rouge), validé (vert), cramé (rouge), note ; le symbole gris de la Discipline (`kalRiskHTML` : ✓ respectée, − partielle, × non respectée, un rond si elle est ouverte) ; annonces macro en pastille grise au texte blanc (`macroDe` : CPI, PPI, NFP, FOMC ; `MACRO_CAL` tenu jusqu'au 31 décembre 2026, d'après le BLS et la Fed). Colonne **Semaine** (total à sa couleur, une barre pleine par jour autour de zéro, jours, verts ; clic = objectifs de la semaine). **Portée** : tous, Challenges, Financés, Live ou un compte (bouton du rail → liste maison `kalCompteMenu`, recherche, logos, par phase) ; **couches** (Argent, Jalons, Discipline, Annonces, Notes) ; vue **Année** (12 mois en pastilles rondes pleines — vert, rouge, orange, gris sans séance, aujourd'hui cerclé —, meilleur / pire mois). Un clic sur un jour ouvre le **panneau du jour** `#kal-p` (verre sombre, listes groupées à la manière d'Apple `.kal-p-g` : séances par compte → fiche, argent, jalons et Discipline sur tuiles grises, Discipline → `jourVersRisk`, **note du jour** et étiquettes Repos / Jour de news / Revue / Absent dans `data.calNotes[iso]`, « + Dépense » / « + Payout » datés → centre d'ajout). Clavier : ← / → (mois, ou jour quand le panneau est ouvert), Échap. État dans `KAL` (`localStorage` `jd-kal`). **Relief 3D** (bouton de l'en-tête, `KAL.relief`, `kalRelief`) : le mois incliné (`.kal-scene.relief`), chaque jour tradé monte en tour pleine `.kal-tour` (vert, rouge ou orange, hauteur selon |P&L|, sans lueur). Le même dessin sert aussi à **l'accueil** (`#kal-home`, `kalAccueil` via `renderHomeCal` : en grand, toute la largeur, format `accueil` sans relief ni mot géant ; un clic ouvre le jour dans le calendrier). **Before 30 n'est pas touché** : c'est l'espace de Hichem (l'associé), son calendrier reste celui d'origine. Test : `kal.mjs` (et 390 844).
**La vue « Argent réel »** (demande de l'utilisateur, 15 octobre 2026 : « voir la rentabilité d'argent réel, payouts, dépenses, comment évolue ma rentabilité au fil des jours… c'est une autre vue, n'efface rien ») : un sélecteur segmenté **P&L de trading · Argent réel** en tête de la barre, devant la portée (`.kal-mes`, `role=radiogroup`, ← → / Début / Fin sans changer de mois, `kalMesure`, `KAL.mesure` = `pl` | `argent`, gardé dans `jd-kal`) ; la vue P&L reste exactement celle d'avant, et **l'accueil garde toujours le P&L**. En argent réel, chaque jour vaut **payouts reçus − dépenses** (le reçu du registre, `amount`, et le prix des dépenses, `price` ; mesure `KAL_AR`, à côté de `KAL_PL` ; une case dit « payout · 2 dépenses »), la semaine et le mois leur somme, les tours du relief leur net ; **le pupitre** (`kalArgentHeroHTML`) : le net du mois en grand (reçus · dépensés), **la courbe de ta rentabilité depuis le début** (elle part du net d'avant le mois, `kalArgentAvant`, et suit chaque payout et chaque dépense ; recadrée sur ses valeurs quand zéro est loin, la ligne de zéro = tes payouts ont remboursé tes dépenses), les barres des jours, puis **Ta rentabilité** (le net de tout ton argent réel jusqu'à la fin du mois ou aujourd'hui, « pour 1 $ dépensé : $X reçus », une piste qui se remplit de la part des dépenses remboursée), **Payouts reçus**, **Dépenses**, **Meilleur · pire jour** ; la vue Année (chaque jour et chaque mois à leur net, « N mouvements », ta rentabilité à la fin de l'année) ; le panneau du jour s'ouvre sur l'argent réel. **La portée** en argent réel : tout ; un compte (les lignes qui le nomment, par son nom ou sa clé) ; Challenges, Financés, Live (les lignes qui nomment un compte de cette phase, `kalArgentFiltre`) — la vue P&L, elle, ne range toujours pas l'argent par phase.
**Au style Apple** (choix de l'utilisateur, 13 octobre 2026) : en haut **un seul pupitre** `.kal-salle` (le bandeau `.kal-k.vedette` et les instruments des couches choisies, sans cadre, séparés par des filets, `data-carre` ; autant de colonnes que d'instruments `--kn`, la dernière rangée se partage la largeur) — le verre gris du site, **ni sol, ni halo, ni faisceau, ni point « en direct »** ; le **nom du mois géant** (`.kal-s-mot`, le seul de la page, immobile ; pas sur l'accueil), le P&L du mois en grand (blanc sans séance, sinon vert, rouge ou orange) qui compte (`.kal-nb[data-v]`, `data-c` = format court) ; à droite **la courbe du cumul** (`kalCourbeHTML` : un trait plein vert ou rouge selon le signe sur la ligne du zéro `#3A3A3C`, sans aire ni point final ; viseur `.kal-v-x` et bulle `.kal-v-tip` au survol, clic = le jour) et **les barres des jours** (`kalCodeHTML` : une barre pleine aux coins arrondis par jour autour de zéro, un petit trait orange pour un jour à 0 $ ; un mois sans séance n'a que la phrase sur la ligne du zéro). Instruments : **jours gagnants** en anneau `apAnneau` (verts, à l'équilibre, rouges) et son %, « N verts · M rouges » colorés seulement s'il y en a ; meilleur / pire jour en pistes `apProg` (un clic : ce jour) ; série verte (flamme grise, les 10 dernières séances en petites barres pleines, record) ; argent réel (une piste partagée reçu vert / dépensé rouge) ; jalons (✓ / × gris, nombres colorés). **Les liens** (`kalLier`) : survoler la courbe, une barre ou une case allume le même jour partout (`.lie`, `data-iso`) ; plus d'inclinaison ni de projecteur. Cases : grand numéro fin, fond gris (plus clair quand le jour est tradé, et au survol), **aujourd'hui = son numéro sur le disque gris des sélecteurs d'Apple (#5C5C61), chiffre blanc** (le blanc n'est pas un accent), la sélection en filet gris clair, les jours hors du mois estompés ; plus de carte de chaleur (`--i`), de lueur (`.kal-j-niv`) ni d'anneau de réussite (`.kal-j-r`). Au téléphone, les pastilles deviennent de petites barres pleines. **Animations** (`kalAnimer`, seulement à l'arrivée `window.kalEntree`, au changement de mois `window.kalDir` ou de vue — pas quand on change de portée ou de couche) : mot du mois qui se resserre, courbe qui se trace, barres qui poussent, anneau (`ap-an-in`) et pistes (`ap-pg-in`), cases qui s'allument en diagonale (`--r`, `--c` : elles montent, sans rotation ni faisceau), page qui se retourne dans le sens du mois choisi (`kal-glisse-d/g`), mois de l'année en cascade. Rien en mouvement réduit. Pas d'or ni de vert d'accent : le vert, le rouge et l'orange pleins ne vont qu'aux montants, aux barres, aux arcs et aux pistes (payouts en vert, dépenses en rouge, annonces en gris). Le même pupitre s'affiche sur l'accueil (`#kal-home`).

### Le responsive (`outils/responsive/responsive.css`)

Retouches qui ne tiennent à aucun module, injectées par `python3 outils/comparateur/injecte.py` juste avant
`or-verre.css`, contrôlées par `responsive.mjs` (parcourt les vues, la fiche, l'assistant, Mon profil, la
Communauté, le comparateur — liste, fiche, Affiner, comparaison —, les guides, le centre d'ajout, le bilan, les
fenêtres Configurer, le Mode Trading et l'admin ; signale le défilement horizontal de la page et tout bloc qui
sort de l'écran sans conteneur qui défile ; captures dans `shots/resp/<largeur>/`). Retenu : cartes du tableau
de bord centrées sous 820 px (toujours 320 px), dates de la fiche sur deux colonnes sous 520 px, bénéfice net
de l'accueil aligné à gauche sous 900 px (et, de 1024 à 1440 px, le bloc « Bonjour » se rétrécit pour que le net reste à droite
au lieu de passer dessous), barre de sélection du comparateur sans décalage du menu sous 1200 px
et sur deux lignes en tablette, colonnes de l'admin « Prop firms du comparateur » qui se partagent la place ;
la photo du compte reste dans la barre jusqu'à 860 px (`barre.css`) ; la **vue liste du comparateur suit la
largeur de son conteneur** (`@container cpxl` : 1060 / 880 / 600 px), pas celle de l'écran ; sous 820 px, les choix
de la barre du tableau de bord (Grouper, Afficher, Vue) défilent au doigt au lieu d'être coupés (test `cartes.mjs`).

### Les boutons d'or en verre liquide (`outils/boutons/or-verre.css`)

Avec le style Apple (`outils/apple/apple.css`), cette matière devient la capsule « bordered » d'Apple teintée d'or :
un aplat d'or à 20 %, texte or pâle, sans dégradé ni liseré (voir « Le style Apple »).

Choix de l'utilisateur : **plus aucun bouton d'or plein** (dégradé vif, texte sombre) sur tout Minotor Trading. Tous
les boutons dorés sont du **verre teinté d'or, discret** : fond translucide (`--ov-fond` sur `--ov-teinte`), liseré
doré fin, texte or pâle `#F1DB94`, reflet en haut, léger halo au survol ; les onglets, jours et pastilles choisis
prennent la même matière, plus légère. Fichier injecté **en dernier** par `python3 outils/comparateur/injecte.py`
(après tous les modules) ; chaque sélecteur reprend celui d'origine précédé de `html.v2`. Un nouveau bouton doré :
l'ajouter à la liste de ce fichier (ou lui donner directement cette matière) — un bouton dessiné par un pseudo-élément
aussi (le « Ouvrir → » de l'entrée de l'empire est le `::before` de `.m3-entree` ; `orverre.mjs` les regarde). Before 30 n'est pas touché (espace de
Hichem). Les repères de données (cases du calendrier « parfait », cases cochées, compteurs) restent en or. Test :
`orverre.mjs` (parcourt les vues et les fenêtres, liste tout bouton encore en or plein ; « liste » pour le détail ;
et 390 844).

### Le vert et le rouge d'Apple (choix de l'utilisateur, définitif)

« Le vert et le rouge d'Apple » (couleurs système du mode sombre) : **un seul vert `#30D158`** et **un seul rouge `#FF453A`**,
partout où il y avait du vert ou du rouge — marques des graphiques (barres, capsules, jauges, code-barres : `--ch-v` / `--ch-r`),
traits et points des courbes (`--ch-lv` / `--ch-lr`), chiffres et texte (`--v-txt` / `--r-txt`), matière translucide du
certificat (`--ve`, `--ve-p`, `--rc-*`…), anneaux. Les trois verts d'avant (barres `#22A55C`, traits `#2FCB6E`, texte `#4BE08A`)
et les trois rouges (`#E0474E`, `#F2555A`, texte `#FF8A8E`, avec `#E5484D`) ne font plus qu'un ; structure, opacités et règles
inchangées. Nuances : vert foncé `#248A3D`, pâles `#8DE6A3`, `#C1F1CD`, `#E0F8E6`, rouge pâle `#FFB5B0` ; anneaux (voir plus bas) ;
teintes pleines de survol des barres `#18692C` / `#7C221C`. Toute autre nuance de vert ou de rouge prend la teinte d'Apple à la
même clarté. Gardent leurs couleurs : la carte du Nasdaq 100 du Mode Trading (les sept crans de TradingView, choix de l'utilisateur), les marques (Google, YouTube, Trustpilot, le rouge de FinancialJuice `#B4232A` et son éclair),
les firmes (`#1D7443`, palette de `v7.js`), les avatars, les identités (Mode Trading, lexique), le monde (`outils/monde/`),
Before 30, et la palette néon de l'ancien thème (`#00FF88`, `#FF3040`…), invisible dans le nouveau design. Ne pas réintroduire
les anciens verts et rouges.

### Jamais de dégradé sur le vert ou le rouge (choix de l'utilisateur)

« Quand tu mets les couleurs rouge ou vert, je ne veux pas de dégradé, ça fait moche » : un montant, une barre, une
jauge, une case ou une aire en vert / rouge est d'**une seule couleur pleine** (le vert `#30D158`, le rouge `#FF453A` d'Apple,
voir plus bas) — plus de texte en dégradé (`background-clip:text`), plus de barre en dégradé. Fait
dans la comptabilité, le calendrier (cases, code-barres, instruments, tours du relief) et le graphique « Mois par mois »
(`renderMoneyChart`). Un nouveau bloc : couleur pleine.

### Les graphiques en couleurs pleines (choix de l'utilisateur, octobre 2026)

« J'aime pas l'effet transparent vert et rouge » sur les barres, curseurs et courbes, « la courbe doit être beaucoup plus
visible et plus design », « je veux plus d'effet transparent sur les curseurs, courbes, graphiques » : **les marques des
graphiques sont pleines**, à la manière d'Apple — barres, capsules, jauges, code-barres, barres fendues en `#30D158` / `#FF453A`
(le vert et le rouge d'Apple, ceux des bougies du graphique de la séance ; `--ch-v` / `--ch-r` de `vert.css`, `--vb-f` / `--rb-f` y
renvoient, sans trait autour), traits et points des courbes des mêmes couleurs (`--ch-lv` / `--ch-lr`), l'équilibre en orange plein ;
**plus d'aire** sous les courbes, un trait plein et épais (2,6 à 3 px), les points pleins cerclés de la couleur de la plaque
(`#141416`), le dernier plus gros ; au survol, les autres barres passent à une teinte **pleine plus sombre** (`#18692C` / `#7C221C`, jamais d'opacité) ;
le viseur gris plein `#5A5A61` ; l'étiquette de la dernière valeur en pastille pleine (texte blanc). **Le découpage vert / rouge
d'une courbe** passe par `jdDecoupeSigne` (`comptes.js`, aussi utilisé par la fiche et les Statistiques) : chaque tronçon prend
la couleur de son signe, seul l'endroit où la courbe croise zéro change de couleur à la hauteur du zéro (un découpage à la hauteur
du zéro teintait des deux couleurs un tronçon qui longe zéro). Restent translucides : les lisérés et la matière du certificat,
les points « en direct » et les pastilles d'état. Les chiffres prennent le même vert, plein.
Tests : `vert.mjs` (les couleurs pleines des graphiques passent, `PLEINS`), la palette de `stats2.mjs` (un vert translucide sur
une barre ou un point est signalé).

### Un seul vert (choix de l'utilisateur)

Le turquoise d'autrefois (`#14B8A6`, `#2DD4BF`, `#5EEAD4`, `#0D9488`, « tire sur le cyan ») est remplacé **partout** par le
même vert que les gains, celui d'Apple : `#30D158` (base et chiffres, `--v-green`), `#8DE6A3` (pâle), `#248A3D` (foncé),
`#C1F1CD` / `#E0F8E6` (très pâles), dans tous les modules (`outils/*`), la couche v2 et les parties d'origine
d'`index.html` (objectifs d'autrefois, jalons, cycles, graphique « Mois par mois » `CH_IN`). La phase **Financé** prend
ce vert. Seul Before 30 (espace de Hichem) garde ses couleurs. Ne plus introduire de turquoise.

### Le vert du certificat, partout (`outils/couleurs/vert.css`)

**Remplacé en partie par le style Apple (13 octobre 2026, voir « Le style Apple ») :** la matière certificat ne reste qu'aux cartes
certificat (`.a2-ce`, `#vc-ov`) et le vert ne dit plus qu'un gain — `apple.css` neutralise les variables de ce fichier partout
ailleurs. Ce qui suit décrit `vert.css` tel qu'il est écrit (ses sélecteurs servent encore à forcer les couleurs pleines).

Choix de l'utilisateur, en trois temps (« remplace tout le vert du site que j'aime pas, laisse que les chiffres dans cette
couleur, le reste avec le vert que j'aime », puis « le vert pâle c'est que pour les chiffres, pas les autres éléments » et
« arrête de mettre en accent le blanc… breakeven orange… le rond en vert comme j'aime ») :
- **Le vert plein ne sert qu'aux chiffres et au texte** (montants, pourcentages, « Payé », « Validé ») : `#30D158`, le vert d'Apple
  (autrefois un vert pâle à part, `#4BE08A`).
- **Tout élément** — anneau, arc, crans, liseré, bord, icône — prend **le vert sombre du
  liseré de la carte certificat** (les graphiques — barres, courbes, points, curseurs — sont pleins, voir plus haut) (troisième demande, « même ça c'est le vert que j'aime pas », sur des anneaux à 62 % et
  des points à 85 %) : `#30D158` en transparence, **jamais plus vif que le liseré** (`--ve` et `--ve-t` .45 pour les
  lisérés, bords, anneaux, crans, traits et courbes ; `--ve-p` .55 pour les points et les icônes ; `--ve-l` lueur .22) —
  règle chiffrée : canal vert × opacité ≤ 124 (`#30D158` jusqu'à 59 %) ; jamais de `#30D158` plein ni d'aplat vert. Matières : la carte
  certificat (fond noir, lueur verte dans le coin, liseré `--ve` : `--vc-f` / `--vc-b`) et la barre au trait (un trait net
  `--vb-t` autour d'un fond à peine teinté `--vb-f`) ; rouge `--rc-*` / `--rb-*` (`#FF453A` : en transparence sur les éléments, plein en texte).
- Un module dont le ton colore ses chiffres (`--t`, pâle) a un second ton pour ses éléments (`--te`, profond) : il n'en reste
  qu'aux Statistiques (`#st2`) ; les comptes et la comptabilité n'en ont plus (style Apple).
- **Sur un fond vert sombre, le contenu est blanc** (quatrième demande : « quand il y a le fond vert sombre, pas besoin de
  mettre le texte ou l'icône en vert aussi — mets-le en blanc pour que ça ressorte mieux, sinon ça fait trop de vert ») :
  pastilles et étiquettes du certificat, tuiles d'icône, certificats de la vitrine, boutons d'action « vifs », statuts « Payé », tuiles de l'Empire et du guide —
  texte, chiffres et icônes en blanc `#F2F2F4` ; le vert reste au liseré, à la lueur et aux petits points d'état. Même règle
  pour le rouge (section 11 de `vert.css`). Les chiffres gardent leur vert / rouge sur le verre gris neutre (cartes, pupitres).
  **Jamais de noir sur du vert** (choix de l'utilisateur : « jamais de noir sur du vert, toujours du blanc ») : sur un fond vert ou
  rouge, même plein, le texte et les icônes sont blancs `#F2F2F4` (étiquette du dernier point de la courbe de la fiche et de la
  fenêtre « agrandir » — à la matière du certificat —, coches de la Discipline, sceau du coffre, pastilles du monde…). Test : `vert.mjs noir`.
- **Les anneaux : le dégradé vert → noir, en plein, de la carte « Challenge validé »** (choix de l'utilisateur : « je veux pas voir
  ce vert [translucide] dans les anneaux nulle part ») : dégradés SVG communs `#jd-an-v` / `#jd-an-r` (posés par `v12.js`),
  `--ve-an` / `--re-an` dans `vert.css` (`url(#jd-an-v) #1C7B34` : une couleur pleine de secours ; vert `#26A746` → `#18692C` →
  `#08240F`, rouge `#CC372E` → `#80231D` → `#2E0C0A`, secours `#9E2B24`) — cadrans des comptes, de
  l'accueil, de la fiche, anneaux des pages ; un seul trait, **sans lueur ni double cercle** — l'effet « tube » (liseré +
  cœur sombre) a été essayé puis refusé (« flou », « horrible ») : ne pas y revenir. Les pastilles d'état (« Financé », « Au-dessus
  de la base ») : texte blanc.
- **Le blanc n'est pas une couleur d'accent** : anneau, barre, point, onglet ou repère allumé ne sont jamais blancs (vert
  profond, couleur de famille ou gris discret) ; le texte courant reste blanc / gris ; le point final d'une courbe a un
  anneau sombre, pas blanc.
- **L'équilibre (zéro, breakeven) est orange** `#FF9F43` (texte `#FFB66B`) : case, semaine, mois (pupitre `eq`) ou année du
  calendrier tradés à 0 $, barre nulle du code-barres, carte, fiche, pupitre ou en-tête de section au P&L nul (`t-nul`, `.nul`),
  arc « moyen ». Ce qui n'a pas encore été tradé n'est pas un équilibre : chiffre neutre (`t-vide`, `vide`), éléments au vert profond.
- Take Profit Trader, Lucid et deux teintes de la palette des firmes (`v7.js`) ont un vert forêt `#1D7443` (un vert de firme
  qui reste sous l'éclat du liseré), comme la première formule des guides (`CPX_PC`) ; les « + » de Cycles prennent la
  matière du certificat à la couleur de leur firme.
- L'anneau du score de l'équation (`eqScoreAnneauHTML`, depuis le 16 octobre 2026 ; plus d'anneaux par famille) : la couleur
  pleine du feu (vert, ambre, rouge, gris) sur une piste sombre du même ton ; les points d'état de l'équation (pastilles des
  voyants, niveaux, lampes du feu, sources) gardent leur rouge / ambre / vert pleins ; « Conseil » et « Indication » ont un
  point gris ; la tuile du cadenas (`.eq-lock-i`) garde l'argent de sa famille « À chaque entrée » (une identité en argent,
  pas un blanc d'accent).
- La tuile « Rythme » (coffre et accueil, `vtRythmeHTML`) : au style d'Apple, le chiffre et les écarts entre les derniers payouts en barres grises pleines (`apBarres`) ; plus de frise (« pas Apple »).
Injecté **en tout dernier** par `python3 outils/comparateur/injecte.py` (après `or-rare.css`) ; chaque règle est forcée par
`html.v2 :is(<sélecteurs>,#vc#vc#vc#vc)` (quatre identifiants : elle passe devant les règles des modules, même en
`!important`), un pseudo-élément après la parenthèse (`:is(…)::before`). Le monde (`#md`), l'écran d'accès, le bilan,
Before 30 et les avatars ne sont pas touchés. Un nouveau bloc vert : chiffre en vert plein `#30D158`, le reste en vert profond (le même,
en transparence).
Test : `vert.mjs` — fonds délavés (sans option), `rouge`, `traits` (anneaux et arcs épais en vert pâle ou plein), `pale`
(un vert plus pâle que `#30D158` sur un élément), `vif` (un élément plus vif que le liseré du certificat : canal vert × opacité > 124),
`surfond` (un texte, un chiffre ou une icône verts sur un fond vert sombre — ou rouges sur rouge), `noir` (un texte ou une
icône sombres sur un fond vert ou rouge), `blanc` (le blanc en accent) ; `seul=vue,…` ; et 390 844.

### L'or rare (`outils/boutons/or-rare.css`)

Choix de l'utilisateur : « de l'or un peu trop partout, ça fait pas classe — rare, léger, équilibré ». L'or ne reste
que pour **la marque** (logo, MINOTOR TRADING), **l'action principale** d'un écran (boutons de verre doré
d'`or-verre.css`) et **un seul repère par section** (le cadran du coffre, le record — certificat `.a2-ce.rec` ; la tuile « Record » du trésor et le meilleur mois du coffre n'en ont plus, style Apple —, la médaille du classement, le mode boss, le code promo, la note
Minotor, la carte de l'Empire, les jauges de la phase challenge). Tout le reste est neutre : **chiffres en blanc**
(trésor, vitrine, compartiments, tuiles, objectifs, verdict, cartes de compte), étiquettes au-dessus des titres en
gris, **onglets et périodes choisis en verre clair** (plus de pastille dorée), icônes dans des tuiles à filet
blanc, cadres en filet blanc, compteurs en pastille neutre ; dans `#acc2`, `#vt-host`, `#st2`, l'accent
`--a2-or-l` devient un ivoire discret (`#E6E1D3`). Fichier injecté **en tout dernier** (après `or-verre.css`).
**Deuxième passe** (« plein de choses encore en or : mets du vert, du rouge ou du blanc ») : l'or des **données**
disparaît aussi — les variables d'or de chaque module (`--a2-or`, `--k-or`, `--cp-or`, `--d-or`, `--o-or`, `--mt-or`,
`--c-gold` du comparateur) deviennent l'argent `#D6D6DB` / `#F2F2F4`. **Vert** = ce qui réussit (jours tenus de la Discipline,
« Payé »), **rouge** = ce qui coûte, **blanc** = le neutre (jauges et cartes de challenge,
anneaux « en cours », « Sommet » de la courbe, radar, long, annonces du calendrier, aujourd'hui en disque blanc,
« moyen » des jauges et des notes, frise / horloge / barres du guide, meilleure tranche de l'horloge des stats
cerclée de blanc). L'écran d'accès, le bilan et Before 30 ne sont pas touchés (l'admin est au style d'Apple, voir « L'admin »).
**Troisième passe, page par page avec l'utilisateur** : **plus aucun or plein nulle part** (« c'est horrible ») — les
ronds « + » (Ajouter un compte, photo de profil, centre d'ajout), compteurs et étiquettes en verre clair ou disque blanc ;
**un gain en vert** (la vitrine : chaque certificat a un **liseré vert et le montant vert** ; **le record est une carte d'or brillante** — fond d'or, liseré d'or clair, reflet qui passe en boucle `a2Brille`, étiquette « Record » en or, montant en blanc —, payout du calendrier, « Payé », meilleur mois du coffre, médaillons des
repères de l'accueil) ; **un compte en gain en vert** — même vert que le financé, challenge compris — et **en perte
en rouge** (cartes « Tes comptes en cours », `.a2-ca.neg`) ; **les annonces CPI / PPI / NFP / FOMC en rouge** (c'est
important) ; ce qui est activé (cases cochées, interrupteurs, coches de la Discipline) en vert ; bouton Mode Trading :
texte et flèche blancs, seul le pictogramme reste doré. Test : `orplein.mjs` (tout fond d'or opaque visible).
**Ne pas abuser du blanc non plus** (choix de l'utilisateur : « le blanc, faut pas en abuser ») : dans le comparateur,
**le prix des offres est en vert** (cartes `.cpx-px b`, liste `.cpx-l-p b.px`), **le code promo en or** (verre doré
`.cpf-code`, jamais d'or plein) et **les notes moyennes en ambre** (`--c-amber` `#F0B44C` : anneau d'une note de 7,
jauge « moyen » de la lecture Minotor) — vert pour le haut, rouge pour le bas. Un nouveau bloc : pas d'or par défaut. Test : `ordose.mjs` (compte l'or par vue, page entière ; « detail » pour les sélecteurs).

### Les statistiques (`outils/stats/stats.js` et `stats.css`)

« Le cockpit », **refait pour l'ergonomie et la lisibilité** (choix de l'utilisateur, 13 octobre 2026 : « c'est trop fouillis »,
« des statistiques hyper pertinentes pour le trading » — l'organisation), **au style d'Apple** (la matière, voir plus bas). La vue
`stats` n'a qu'un hôte `#st2` (`data-casse="non"`), dessiné par `st2Rendre` (appelé par `renderStats`) ; tout le code est préfixé
`st2`. Les calculs passent une fois par rendu par `st2Donnees(data)` (`D`) : période `D.B` (`st2Bornes`), séances `D.S` / `D.S0` /
`D.Sall`, journées `D.J` (tous comptes additionnés à une date), trades `D.Tc` (toutes les copies : l'argent) et `D.T` (une décision
par trade : les comportements ; rang et revanche marqués par `st2Marquer`, `D.mq`), edge `D.EJ` / `D.ET` (`st2Edge` : réussite,
échec `tauxP`, gain et perte moyens, ratio, **équilibre** `seuil` = 100 / (1 + ratio), profit factor, espérance, recul, séries,
concentration `top1` / `top3` / `n80`), constats `D.cts`, firmes `D.F`. **La période pilote toute la page** (rail 30 jours · Ce mois ·
3 mois · Cette année · Depuis le début, et « Un mois » : fenêtre maison `.st2-pop`, une case grise par mois, son net en vert ou en
rouge) et se compare à sa **période jumelle** (les 30 jours d'avant, le mois d'avant à la même date… ; en « Depuis le début », tes 30
derniers jours contre les 30 d'avant : `D.tend`, `st2Base`). État dans `ST2` (`localStorage` `jd-st2` : période, rubrique ouverte
`rub`, détails dépliés `det`, pas de la courbe…).
**Une seule page qui défile** (choix de l'utilisateur, 25 octobre 2026 : « on n'y comprend rien, il faut appuyer sur des
flèches pour aller à l'étape suivante, j'aime pas du tout ; se rapprocher de la section statistiques d'avant le changement, en
améliorant la navigation » — **plus d'onglets ni de flèches d'une rubrique à l'autre** : ne pas y revenir). De haut en bas : la
barre collante (le titre, **« Mes trades · Le marché »** — voir « Le marché, dans les Statistiques » —, la période et **le
sommaire**), **l'essentiel**, **le mot du coach**, **la carte des séances**, puis **les six rubriques l'une sous l'autre**.
- **Le sommaire** (`ST2_SOMM` : L'essentiel, Carte des séances, puis les six rubriques — Argent réel seulement hors de la vue
  Démo, `st2SommVu` ; `st2NavHTML`, dans le sélecteur
  segmenté d'Apple, `[data-nav]`, `aria-current`) : **un clic mène à sa partie** (`st2Onglet` → `st2Aller` : la page défile
  jusqu'à elle sous la barre, `st2DocY` — sa place sans ses décalages d'entrée ; une plaque pas encore parue paraît d'emblée),
  et **le pouce suit la lecture** (`st2Suivre`, au défilement : la dernière partie dont le haut est passé sous la barre ; en bas
  de page, la dernière ; le mot du coach compte dans « L'essentiel », `st2SommDeEl`) ; après un clic, le pouce reste sur la partie
  visée le temps du défilement doux (`ST2_NAVV`, lu sur `performance.now()` : l'horloge figée des tests ne le bloque pas). La
  réponse de chaque rubrique (`st2RubVerdict`) se lit dans son libellé accessible (« Edge : négatif, −$5.31 par trade ») et en tête
  de la rubrique ; son ton (`t-pos`, `t-neg`, `t-nul`, `t-vide`) reste sur la plaque. Un réglage ne redessine que sa rubrique
  (`st2RubMaj`), un bloc que lui-même (`st2BlocMaj`). Au téléphone : le nom court (`.st2-nav-c` : Essentiel, Carte, Résultat…),
  le rail défile, la partie lue au milieu.
- **La carte des séances** (`#st2-carte`, `st2CarteSecHTML`, `st2CarteDonnees` ; la carte thermique d'avant le cockpit, **revenue
  à la demande de l'utilisateur** : « tu as enlevé la carte thermique qui était la meilleure chose des statistiques, remets-la ») :
  sa réponse (les semaines, les journées vertes et rouges, la meilleure et la pire semaine, ton meilleur jour), puis **une ligne par
  semaine** (le lundi qui l'ouvre, le nom du mois quand il change), **une case par jour de bourse** (le samedi et le dimanche
  seulement s'ils ont une séance), **son net** (tous comptes additionnés) en couleur pleine — quatre paliers de vert (`g1`…`g4`),
  quatre de rouge (`p1`…`p4`), tirés des quartiles des journées non nulles de la période (une journée énorme n'écrase pas les
  autres), l'orange d'une journée à l'équilibre (`z`), une case grise sans séance —, un petit point aux jours de jalon (payout,
  validé, cramé) ; au bout de chaque ligne, le net de la semaine et ses jalons en pastilles ; en bas, **jour par jour**, les
  journées vertes et rouges et leur net ; la légende (les paliers et leurs montants, « 1 payout · 1 validé · 1 cramé »). La bulle
  d'une case : le jour, son net, ses séances, ses trades, ses comptes, ses jalons. **Un clic (ou Entrée) ouvre le jour dans le
  calendrier** (`data-kal`) ; les flèches vont d'une case à l'autre (`st2CarteTouche`, `role=grid`, tabindex itinérant : ← → dans
  l'ordre de lecture, ↑ ↓ la même colonne, Début, Fin). Au-delà de 30 semaines, les 26 dernières et « Voir les N semaines
  d'avant » (`ST2.carteTout`, `st2CarteTout`). Au téléphone, la lettre du jour (`ST2_JC`), les montants courts, des cases de 40 px.
- **L'essentiel** (`#st2-verdict.st2-salle`, le pupitre) : le net qui compte, son écart à la jumelle, « Tu progresses / recules /
  tiens ton niveau » (ce qui a le plus bougé : dans sa bulle), la couverture, la courbe du cumul (jumelle en fantôme, viseur) et le code-barres
  des journées ; dessous **quatre chiffres clés** (`st2KsHTML`, par trade dès qu'il y a des relevés, sinon par journée) :
  **l'espérance**, **le profit factor** (« Pour 1 $ perdu, tu gagnes $X »), **les trades gagnants face à l'équilibre** que demande
  ton ratio gain / perte (dans l'anneau d'Activité), **le plus gros recul** et le temps pour le rattraper (`st2Recul`) — chacun
  avec son écart à la jumelle, sa phrase dans sa bulle ; sous le seuil d'échantillon, la phrase reste en vue et dit « à
  confirmer », sans couleur. Au téléphone : le net et son verdict, les quatre chiffres, puis la courbe.
- **Le mot du coach** (`#st2-faire`, `st2FaireHTML`) : **À faire à ta prochaine séance** (le geste qui vise la fuite n°1, ce
  qu'elle coûte, sa règle — d'où il vient : dans la bulle du chiffre ; « Ajouter à ma Discipline » → `st2Regle` → `jdConfirmer`, la règle rejoint `risk.regles` — la seule action
  dorée ; « Toutes tes erreurs ») et **À garder** (la force n°1). `st2CoachMaj` les redessine après un ajout.
- **Une rubrique** (`st2Rub`) : « Rubrique N sur 6 » (pour un lecteur d'écran), la question en titre, **la réponse en une phrase** (`p.st2-rep`), des **blocs**
  (`st2BlocHTML`, `article.st2-bloc`) qui **commencent par leur conclusion** (`p.st2-lec`), avec leur échantillon (« N trades · à
  confirmer » sous 30 trades, 20 journées ou séances : `st2EchHTML`, `ST2_SEUIL` ; une ligne sous son seuil reste grise, « trop
  peu »), leur graphique, et **le détail qui se déplie** (`st2DetHTML`, `aria-expanded`, gardé dans `ST2.det`).
  - **Résultat** : journées vertes, journée moyenne et médiane, meilleure, pire ; ta courbe (cumul, journées, semaines, mois) ;
    **ton plus gros recul** (du sommet au creux, rattrapé en N journées ou ce qu'il reste à reprendre, la courbe sous l'eau) ;
    **ta régularité** (une journée sur deux entre Q1 et Q3, la médiane, l'écart-type : `st2Quart` ; ce que pèse la meilleure
    journée ; les séries) ; le rapport de la semaine (indépendant de la période, `rapSem`, Partager → `rapPartager`).
  - **Argent réel** (`outils/stats/argent.js` et `argent.css`, préfixe `sta` ; demande de l'utilisateur, 25 octobre 2026 : « ça serait
    bien d'intégrer sur la partie mes trades une partie sur l'argent réel aussi ») — « Est-ce que le trading me rapporte vraiment ? » :
    l'argent qui est vraiment entré et sorti de ta poche sur la période, **payouts reçus − dépenses** de la comptabilité (le reçu
    `amount` des payouts, le prix `price` des dépenses ; rien au-delà d'aujourd'hui), face à sa jumelle. `staDonnees(d, B, auj, {f,
    part, trading, quoi})` : la période et sa jumelle, ce qui précède la période (`avant`), le net depuis le début (`tot`), chaque jour
    et son cumul, **le point mort** (`pm` : le dernier jour où ton argent réel est repassé au-dessus de zéro, ou ce qu'il manque),
    les natures des dépenses (`cpbNature` du bilan : comptes, resets, activations…), `cpStats` de la comptabilité (achats, validés,
    payés, cramés ; demandé, frais des firmes), les prop firms (reçu et dépensé, rangées par net), le payout moyen et le plus gros,
    le rythme (l'écart médian entre deux payouts), le dernier. **La réponse** (`staVerdict`) : « Oui : +$X dans ta poche sur les 30
    derniers jours ($Y reçus, $Z dépensés) », « Pas encore : tes dépenses dépassent tes payouts de $X », « À l'équilibre », la
    comptabilité vide ou une période sans mouvement (et le net depuis le début). **Quatre chiffres** (Dans ta poche, Payouts reçus,
    Dépenses, Pour 1 $ dépensé et sa piste) puis **cinq blocs** : **ta rentabilité, jour après jour** (`staCourbeHTML` : la courbe en
    marches de l'argent réel cumulé depuis le début, découpée au signe — verte au-dessus de zéro, rouge en dessous, `jdDecoupeSigne` —,
    les barres pleines du net de chaque jour, un viseur à la souris et au clavier — ← → Début Fin, `staLier` — dont la bulle dit le jour,
    chaque payout et chaque dépense par son libellé, `staLib`, jamais un identifiant de compte, et la rentabilité à cet instant),
    **ton trading et ta poche** (le net des séances — des positions en Swing — face aux payouts, aux dépenses et à ce qui reste
    vraiment), **tes payouts** (nombre, moyenne, le plus gros, rythme, le dernier, la part des firmes = demandé − reçu), **où va ton
    argent** (les dépenses par nature et leur part, en pistes rouges pleines), **par prop firm** (logo, reçu face à dépensé en balance,
    six puis « Les N autres prop firms »). « Comptabilité » à côté du titre ouvre la comptabilité. **Le mode** : la page du Scalping
    d'un membre qui a le swing laisse de côté les lignes du swing (`staFiltreMode(d,'scalping')` : une ligne d'aucun mode reste) ;
    absente en vue **Démo** (pas d'argent : `st2SommVu`, `st2Arg` rend null). À valider avec l'utilisateur : la place (juste après
    Résultat), le point mort lu sur l'argent réel depuis le début, la jumelle de « Depuis le début » (les 30 derniers jours face aux 30
    d'avant), six firmes puis le reste replié. Test : `argent.mjs` (1440 900, 390 844).
  - **Edge** : **l'équation de ton edge** (réussite × gain moyen − échec × perte moyenne = espérance ; le levier qui a le plus bougé ;
    l'équilibre en trois jauges — réussite, ratio, profit factor — par trade ou par journée) ; long ou short ; par instrument ; du
    brut au net (frais ; le détail : tes trades en chiffres).
  - **Horaires** (heure de Paris) : l'horloge de tes gains (15 min / 1 h, règle d'arrêt `st2Arret`) ; **tes horaires de la
    Discipline** (`st2HorDsc` : les trades pris dans tes fenêtres — la fiche du compte, sinon les règles « Trader uniquement de …
    à … » —, dedans face à dehors ; « Régler mes horaires ») ; les jours de la semaine ; les jours d'annonce face aux jours calmes.
  - **Erreurs** : **le classement** (`st2ListeBloc` : fuites et pistes de la plus chère à la moins chère, preuve, geste, « Ajouter
    cette règle », « Voir le détail » qui mène au bloc du constat et l'allume, `st2Flash` ; puis ce qui marche, à
    garder) ; **combien de trades par séance** (`st2Surtrading` : le résultat d'une séance selon son nombre de trades — 1, 2 à 3,
    4 à 6, 7 à 10, plus de 10, trois séances au moins par groupe — et le rang du trade) ; après une perte (revanche, à froid,
    lendemain d'une journée rouge) ; **tes perdants durent-ils plus longtemps** (`st2Durees`) ; **ta taille** (`st2Tailles` : par
    nombre de contrats, et la taille qui grossit juste après une perte) ; **ta perte max du jour** (`st2Dll` : la part du
    `dailyLoss` du compte prise au pire point réalisé de chaque séance, frôlée dès 80 %, atteinte à 100 %) ; quand tu tiens tes
    règles ; ta note ; plusieurs comptes le même jour.
  - **Comptes** : ce que deviennent tes comptes (anneaux d'Activité Challenge / Financé / Live : taux sur les comptes terminés,
    sinon « N en cours ») ; **la règle de constance** (`st2Constance` : la part de la meilleure journée dans le gain de chaque
    compte en cours de la période, depuis l'ouverture pour un challenge, depuis le dernier payout pour un financé ; la règle lue
    dans le comparateur, `st2RegleConstance` — constance d'une évaluation, cohérence d'un financé —, sinon les repères usuels
    30 / 40 / 50 % « selon la firme ») ; combien de temps tient un compte ; par taille ; par prop firm.
- **Le coach** (`st2Coach`) : des constats chiffrés (fuite, force, piste), chacun avec sa rubrique et son bloc (`rub`, `bloc`), son
  échantillon minimal (`seuil`), « solide » à 30 cas ; dont la taille qui grossit après une perte, les trades hors de tes horaires,
  la perte max du jour frôlée. Le gros chiffre d'un constat dit la même chose que son titre (`fig`). Rien de prédit (ni Monte Carlo,
  ni chances de passer), aucun conseil d'achat ou de vente, pas d'entonnoir, plus de section « Ton profil ».
**La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 16 octobre 2026, après l'équation et la Discipline :
« maintenant tu vas faire la même chose pour statistiques ») : en vue, les chiffres, les états, les graphiques, une conclusion
courte par bloc et les actions ; ce qui explique ou redit passe dans une **bulle** (`st2Tip` → `data-st` : au survol, au toucher —
au-dessus de l'élément, 3,2 s — et au clavier : l'élément est focusable, `.st2-tt-t`) et reste lu par un lecteur d'écran
(`.st2-sr`). La couverture de la barre (« 21 journées · 208 trades · heures de Paris ») dans la bulle « À jour » ; la phrase du
verdict dans la bulle du verdict ; la lecture de chaque chiffre clé dans sa bulle, sous son titre (`st2Cel(…, cache)`,
`.st2-tt-l`) ; dans « À faire », **le chiffre de la fuite** (`st2CtFig(f, [d'où il vient])` : « −$1,042 au-delà du 1er trade »)
remplace la phrase « Elle vise ta fuite n°1 … », passée dans sa bulle ; dans « À garder », ce que mesure le chiffre et sa preuve
dans la bulle du chiffre ; « N autres sont classées ci-dessous » pour un lecteur d'écran. **Les blocs** (`st2BlocHTML` : `o.lecX` =
ce qui explique — comment c'est compté, comment le lire, ce qui a bougé —, dans la bulle du titre du bloc et lu par un lecteur
d'écran ; `o.lecSr` = ce qui redit les chiffres posés juste dessous, pour un lecteur d'écran seulement) : la courbe en barres
(« Chaque barre est … »), le recul (« −$1,612 · Pas encore rattrapé : il reste … » ; d'où à où et la descente dans la bulle), la
régularité (ce que pèsent les plus grosses journées : en tête de son détail), le rapport de la semaine (la semaine en vue ;
« quelle que soit la période » dans la bulle), l'équation de ton edge (« Il te manque 11 points pour être à l'équilibre (61 %) » ;
le raisonnement et le levier qui a bougé dans la bulle), long ou short, l'horloge (la règle d'arrêt), tes horaires, les jours de
la semaine (sous chaque barre, le jour et son net ; la part de vertes dans la bulle de la colonne), les annonces (le compte cramé
dans la bulle de la colonne), le classement des erreurs (son mode d'emploi dans la bulle du titre, **la preuve de chaque erreur
dans la bulle de son titre** ; le geste « À faire », le chiffre, les badges et les actions restent), le sur-trading (la moyenne
de trades par séance), la revanche (sa définition), les durées, la perte max du jour, la Discipline (la date du relevé), la note,
la constance, les tailles, les prop firms (« aucune dépense ni payout »). **Les listes divergentes** (`st2DvHTML`) : le libellé, la
barre et la valeur ; l'échantillon de chaque ligne (« 6 séances · 17 % vertes ») dans sa bulle, « trop peu » en vue. Les états
vides (`st2VideRub`, `st2SansTradesHTML`, la page vierge) gardent leurs explications. Texte en vue à 1 440 px (essentiel et coach
compris) : Résultat 2 970 → 2 066 caractères, Edge 2 699 → 1 809, Horaires 2 763 → 1 890, Erreurs 5 984 → 3 898, Comptes
2 482 → 1 698. Ne pas remettre ces phrases en vue. Test : `stats2.mjs` (« la forme simplifiée », « rien n'est perdu », « restent
en vue », la bulle d'un titre au clavier et au toucher, ligne `MESURE`).
**Au style d'Apple** (13 octobre 2026, règles communes du chantier iOS 26 / macOS 26 ; il remplace la « salle de contrôle »
d'avant) : le pupitre `#st2-verdict.st2-salle` a le verre du site et **le mot géant de la période** (`.st2-s-mot`, le seul de la
page), plus de sol, de halo, de faisceau ni de point « en direct » ; l'écart face à la jumelle en capsule grise ; la courbe du
cumul en trait plein (la jumelle en tirets gris `#636366`, ligne de zéro en filet plein `#3A3A3C`, aucun point : au survol, le
viseur — trait gris plein `#5A5A61` et point plein au signe du jour) ; **le code-barres des journées** (barres pleines arrondies,
`--cb` ; la ligne de zéro en filet plein posée par `.st2-cb::before` ; un jour sans séance = petit trait gris ; au survol, les
autres barres passent à leur teinte pleine plus sombre) ; la réussite dans **l'anneau d'Activité** (`st2Anneau` → `apAnneau` :
gagnants en vert, perdants en rouge, à zéro en orange ; l'équilibre est dit à côté du chiffre et dans la phrase — plus de cran).
**La couleur ne reste qu'aux montants** (le vert d'un gain, le rouge d'une perte, l'orange de l'équilibre) : les phrases (réponses
des rubriques, conclusions des blocs, bulles) mettent en gras blanc ce qui n'est pas un chiffre (« **Oui** : **+$1,234** »,
« Ta meilleure heure : **15:30 – 16:30** (+$420) ») ; un écart « ▲ +$12 » reste d'un bloc avec sa couleur (`st2Nw`). **Les
plaques** (`st2SecHTML`) : le verre du site, **sans liseré, lueur ni mot géant**, la question à côté d'une tuile grise `#3A3A3C` au
symbole blanc ; **les blocs** et les cartes du coach en gris très léger (`--st2-enc-f` / `--st2-enc-b`), jamais la matière
certificat ; les pastilles d'état sont celles d'Apple (`.ap-badge` : « À jour » sans point vert, « Échantillon court », « N trades
· à confirmer », « Solide » / « À confirmer (N) ») ; symboles façon SF Symbols (`st2Ico` passe par `jdSF` pour `ratio`, `esper`,
`brut`, `import`, `regu`, `serie`, `taille`, `stop`, `nombre`, `instr` — `ST2_SF` ; `#st2 svg>svg.jd-sfi` garde 88 % de la case) ;
barre collante et sommaire aux gris d'Apple (piste `rgba(118,118,128,.24)`, pouce `#5C5C61`). **Le coach** : cartes neutres, tuile
d'icône grise, le gros chiffre vert ou rouge **seulement** s'il dit un gain (+$…) ou une perte (−$…), blanc sinon (`st2CtCls`) ;
**une seule action dorée**, « Ajouter à ma Discipline » de la carte « À faire » ; dans le classement des erreurs, « Ajouter cette
règle » est une capsule de verre. **Les listes** (le classement des erreurs, la règle de constance, les prop firms) : **des listes
groupées d'Apple** (un bloc arrondi, des lignes séparées par un filet), le rang dans un disque gris. **Les graphiques** : le plus
gros recul de la courbe = un filet gris au niveau du sommet (`.st2-co-rec-h`) puis un trait rouge plein jusqu'au creux
(`.st2-co-rec`), son montant en capsule grise ; sous l'eau, des barres rouges pleines ; la régularité en traits pleins (un par
journée) sur une bande grise, la moitié centrale en capsule `#2C2C2E`, la médiane ; la perte max du jour en barres pleines (grises,
orange dès 80 %, rouges à 100 %) sous deux repères en filets gris pleins (plus de pointillés colorés) ; **les graphiques
divergents** (`st2DivHTML`, `st2Echelle` : horloge, jours de la semaine, rapport de la semaine) en barres pleines aux coins de 4 px
(1,5 px contre le zéro), **ni cercle d'or sur la meilleure colonne, ni cercle rouge sur la pire** (son jour en gras blanc), rien
pour une colonne vide, aujourd'hui à peine éclairé ; l'horloge : la règle d'arrêt en trait gris plein `#8E8E93` et pastille grise ;
les lignes divergentes en demi-pistes opaques autour du centre (`.st2-dv-p` > `.cg` les pertes, `.cd` les gains ; une ligne
« trop peu » en gris `#636366`) ; long / short (et dans / hors horaires) en gris neutres (`#AEAEB2` / `#636366` : ni un gain ni
une perte) ; les durées et la règle de constance en capsules pleines sur des pistes `#2C2C2E` (la règle de la firme en repère
orange). **Tes comptes** : **anneaux d'Activité** (`st2AnneauHTML` → `apAnneau` : réussis en vert, cramés en rouge, le taux au
centre en blanc ; sans compte terminé, la piste seule et « N en cours » ; sans compte, « Aucun … ») ; la durée de vie en piste de
8 px, la plage des comptes tombés en capsule rouge pleine (6 % au moins), une encoche à la médiane ; « où tombe un challenge » en
piste d'Apple neutre (`apProg`, `.st2-pos-pg`) ; les firmes : validés `#248A3D` / payés `#30D158` / cramés `#FF453A` / en cours
`#636366`. « Partager » (rapport de la semaine) est une capsule de verre. Page vierge : le fantôme en gris. Les règles
d'`or-rare.css` qui visaient les anciennes formes sont neutralisées dans `stats.css` (bloc « 13 bis », `html.v2 #st2[data-casse] …`).
`statsCalc(per)` prend la période en argument (`{de,a}`) ; **l'Empire l'appelle sans argument** (toute l'histoire). **Dédoublonnage**
(`st2Trades`, mémorisé ; `saveUserData` vide la mémoire, `window._st2T=null`) : un CSV importé depuis un groupe linké est copié dans
chaque compte avec les mêmes `id` — une seule décision, jamais entre comptes indépendants. **Heure de Paris** : `st2Paris` convertit
l'heure du relevé (`data.tvFuseau`), décalage lu une fois par semaine dans le cache `ST2_OFF`, jamais d'`Intl` par trade. Pendant un
rendu, `firmGroupOf` est mémorisé (`st2AvecCache`). La barre collante vit dans un dock `.st2-dock` collé sous la bande défilante ;
collée (`#st2.st2-colle`), un voile opaque masque ce qui défile derrière. Bulles maison `st2Tip` (`data-st`, une seule `#st2-tt`) ; au
clavier, la bulle suit l'élément quand la page défile pour le montrer. Chaque plaque paraît au défilement (`st2Reveler`). Arrivée
(`stEntree` posé par `switchView`) : cascade, tracés, anneaux qui se tracent, chiffres qui montent ; `saveUserData` → `st2Planifier`
(un rendu sans animation, défilement et focus gardés). Les phrases prennent les formes accordées de la période (`B.sur` « sur les 30
derniers jours » / « en octobre 2026 » / « sur toute ton histoire », `B.dela`, `B.prec.aux` « aux 30 jours d’avant ») : ne jamais
coller `B.lib` derrière une préposition ; un montant ne se coupe jamais après son signe (`st2Nw`), un pourcentage garde son espace
insécable. Le cœur des anneaux d'issue reste dans le disque libre sous l'arc (contrôlé par le test). Compte neuf : page vierge
`#st2-vierge` (avec « Mes trades · Le marché » : le marché se lit même sans un trade). **En clair** (`clair.css`), les paliers de la
carte : les pâles au chiffre noir, les forts pleins au chiffre blanc (`#2DA44E`, `#1F7A35` ; `#FF3B30`, `#D70015`). Rien en
mouvement réduit. Injecté par `python3 outils/comparateur/injecte.py`. Test : `stats2.mjs` (1440 900, 390 844, 360 740).

### Le marché, dans les Statistiques (`outils/stats/marche-moteur.js`, `marche-page.js`, `marche-page.css`)

Demande de l'utilisateur (25 octobre 2026) : « rajouter une partie à l'intérieur des statistiques, des statistiques de marché sur le
Nasdaq, le S&P 500, le Dow Jones, l'or… dans le temps, depuis 1 an, 2 ans, 5 ans, 10 ans, 20 ans : comment il s'est comporté, les
mois compliqués ou pas, les jours qui sont directionnels ou qui ont du retracement et bien d'autres choses ; fais-moi quelque chose
d'exceptionnel ». Déployé directement. **Une lecture du passé, jamais une prévision ni un conseil** (le pied de la page le dit ; aucun
« acheter », « vendre », « tu devrais »). Aucune source n'est nommée à l'écran.
- **L'entrée** : en tête des Statistiques, à côté du titre, le sélecteur segmenté **« Mes trades · Le marché »** (« Mes positions ·
  Le marché » en mode Swing ; `stmVueSegHTML`, `.stm-vue`, `role=radiogroup`, ← → Début Fin) — posé par `stats.js` et `sw-stats.js`,
  aussi sur leurs pages vierges (le marché se lit sans un trade). `stmVue('marche' | 'trades')` : « Le marché » prend la place de la
  page (l'hôte `#stm`, posé après `#st2` et `#sws`, qui se cachent sans être détruits) ; le choix, le marché et la période sont gardés
  (`localStorage` `jd-stm`). Seulement dans le nouveau design.
- **Les dix marchés** (`STM_INSTR`, `stmInstr`) : Nasdaq 100 (`^NDX`), S&P 500, Dow Jones, Russell 2000 (les indices de la séance de
  Wall Street), l'or (`GC=F`) et le pétrole WTI (`CL=F`), le DAX et le CAC 40 (leur séance de 9:00 à 17:30), le bitcoin (sept jours
  sur sept) et l'euro face au dollar (`6E=F`) ; chacun sa séance (`sess` : `us`, `eu`, `24`, `7j` — pas de gap d'ouverture pour ce
  qui traite presque 24 h sur 24), son unité de mouvement (points, dollars, pips : `stmMv`) et ses seuils de « séance qui bouge »
  (`ech`). Le marché se choisit dans **la liste** de la barre (`stmPopOuvrir`, `#stm-pop`, `role=listbox`, rangée par groupes
  `STM_GROUPES` — indices américains, Europe, matières premières, devises et crypto ; flèches, Entrée, Échap) ou **ses tuiles** en tête
  du bilan (le sigle, le nom, la performance de la période quand son historique est là).
- **Les périodes** (`STM_PER`, sélecteur segmenté) : **1 an · 2 ans · 5 ans · 10 ans** (par défaut) **· 20 ans · 30 ans · Tout** — des
  mois entiers (10 ans = les 120 derniers mois, le mois en cours compris) ; une période plus longue que l'historique du marché est
  éteinte (`stmPerOk` ; l'or et le pétrole commencent en 2000, le bitcoin en 2014) et se lit comme « Tout » (`stmPerEff`).
- **La page** : une seule page qui défile, comme « Mes trades » — la barre collante (`.stm-dock` : le titre, « Mes trades · Le
  marché », le marché, la période ; puis **le sommaire** `STM_SOMM`, `.stm-nav` : un clic mène à sa partie, `stmAller` ; le pouce
  suit la lecture, `stmSuivre`, `STM.lock` sur `performance.now()`) ; dix parties, et « Pour ta stratégie » juste après le bilan (voir « Le marché, lu pour ta stratégie ») (`stmSecHTML` : un petit titre, la question, **la
  réponse en une phrase**, puis des blocs `.stm-bl` qui commencent par leur conclusion `.stm-lec`), chacune paraît au défilement
  (`.stm-rv`) :
  1. **Le bilan** (`stmSalleHTML`, le pupitre `.stm-salle` et le sigle en mot géant, le seul de la page) : le dernier cours et sa
     variation, **la performance de la période en grand** et par an (`cagr`), « du … au … · N séances » ; **le cours** sur la période
     en échelle logarithmique (`stmCourbeHTML` : trait plein vert ou rouge selon la période, le viseur et sa bulle au survol, les
     années en bas) et **sous l'eau** dessous (l'écart au plus haut, en rouge plein) ; six chiffres : volatilité annualisée, plus
     forte baisse (et le jour où le plus haut a été repris), séances en hausse (l'anneau d'Activité), amplitude d'une séance (en % et
     en unités du marché), l'écart au plus haut historique, meilleure · pire année.
  2. **Les mois** : **la carte des mois** (`stmMoisHTML`, la carte thermique année × mois, chaque case la performance du mois — quatre
     paliers de vert, quatre de rouge, l'orange à l'équilibre —, la colonne de l'année, le mois en cours cerclé ; une bulle par case,
     les flèches d'une case à l'autre `stmGrilleTouche`, `role=grid` ; la plus récente en haut ; au-delà de 30 années, les 30
     dernières et « Voir les N années d'avant » `STM.ansTout`) ; **chaque mois en moyenne** (barres pleines autour de zéro, la part de mois en hausse) ; **les mois
     compliqués** (ceux qui baissent le plus souvent ou le plus fort, `stmCompliques`) et **les plus porteurs** ; **novembre → avril
     ou mai → octobre** (`stmSemestres`).
  3. **Les jours** : **les jours particuliers** (`stmSpeciaux` : premier et dernier jour du mois, les échéances d'options du troisième
     vendredi, les « quatre sorcières », la veille et le lendemain d'un jour férié — face à une séance ordinaire) et **les jours de la
     semaine** (performance moyenne, part en hausse, amplitude).
  4. **La nature des séances** (`stmNature`) : **directionnelle** (le corps — ouverture → clôture — fait au moins 60 % du chemin de la
     séance, `STM_DIR`), **de retracement** (au plus 30 %, `STM_RET` : allée loin, revenue près de son ouverture — en orange),
     **mixte** entre les deux ; la barre des parts (haussières en vert, baissières en rouge, mixtes en gris, retracement en orange) ;
     **où se pose la clôture** (cinq tranches de l'amplitude) ; **ce qu'une séance rend** (la part de la montée perdue avant la
     clôture, et de la descente reprise) ; **et le lendemain ?** (la matrice : la sorte de la séance suivante, face à d'habitude) ;
     **les séances qui se resserrent** (incluses, englobantes, après une NR7) ; **année par année**.
  5. **L'amplitude** (`stmAmplitude`) : la répartition des séances (en %, et en unités du marché), **aujourd'hui face au passé**, les
     séances qui bougent (au-delà des seuils `ech`), année par année.
  6. **Les gaps** (`stmGaps`, seulement les marchés qui ont une vraie séance d'ouverture — les indices américains et européens ; pas
     l'or, le pétrole, l'euro ni le bitcoin) : leur taille,
     **comblés, selon leur taille**, dans la séance.
  7. **Les heures** (`stmHeures`, sur les bougies d'une heure des deux dernières années, lues quand on arrive à la partie,
     `stmChargerHH`) : **heure par heure** (amplitude, mouvement moyen, part en hausse ; l'heure du plus haut et du plus bas de la
     séance) et **la première heure** face à toute la séance ; la séance de la place (Wall Street : 7 tranches depuis 9:30 à New
     York, changements d'heure suivis ; Francfort et Paris : 9 tranches ; le reste en heures de Paris).
  8. **Séries et réactions** (`stmSeries`) : **après une série** de séances en hausse ou en baisse, **après une grosse séance**.
  9. **Les records** (`stmRecords`) : les meilleures et les pires séances, semaines, mois et années, **les plus fortes baisses** (du
     plus haut au plus bas, le temps de la reprise).
  10. **Comparer les marchés** (`stmComparerHTML`, lus trois à la fois quand on le demande, `stmComparerCharger`) : **les dix marchés**
      dans un tableau trié d'un clic sur un titre (`STM_COLS` : performance, par an, volatilité, plus forte baisse, en hausse, amplitude,
      directionnelles, retracement ; meilleur · pire mois ; un clic sur un marché l'ouvre) et **qui bouge avec qui** (la corrélation
      des variations quotidiennes, `stmCorr`, une case grise d'autant plus claire que la corrélation est forte).
- **Le moteur** (`marche-moteur.js`, sans page ni réseau) : `stmPrep` (les séances en objets, datées sans `Date` par `stmCivil`),
  `stmPeriode`, `stmCalcul(D, per, I, HH)` → `{P, bilan, mois, jours, nature, ampl, gaps, series, records, speciaux…}`, `stmResume`
  (une ligne de « Comparer ») ; mémorisé par marché et par période (`STM.calc`, `STM.res`, `STM.hcalc`). **Les années sans vraies
  ouvertures ou sans vrais extrêmes** (la source les remplace par la clôture : les indices américains d'avant 2001 ou 2007, l'or
  d'avant 2012) sont écartées de ce qui en a besoin (la nature, l'amplitude, les gaps), et la page le dit.
- **Les données** (`api/serie.js`, aucune nouvelle fonction Vercel) : **`?s=SYM&h=1`** = tout l'historique quotidien, une séance par
  jour de bourse (`{hist:1, d0, j, o, h, l, c}` : `j` = les jours depuis `d0`, des tableaux — quarante ans en quelques centaines de
  kilo-octets ; `enHistorique`), cache 6 h ; **`?s=SYM&hh=1`** = les bougies d'une heure des deux dernières années (`{hh:1, b:[[s, o,
  h, l, c]…]}`), cache 1 h ; `vercel.json` donne 30 s à `api/serie.js`. Lues à la demande (`stmCharger`, `STM.src` : `att`, `D`,
  `err`) et gardées le temps de la visite. **Une source muette** : un message et « Réessayer », le reste de la page tient.
- **Au style d'Apple** : le vert d'un gain, le rouge d'une perte, l'orange de l'équilibre et du retracement, le reste en gris (barres
  et repères neutres `#AEAEB2`, `#636366`) ; des graphiques pleins ; ni liseré ni lueur. Bulles maison (`stmTip`, `data-sm`, une seule
  `#stm-tt` : survol, clavier, toucher). Au téléphone : les noms courts, les cibles de 40 px, les tableaux qui défilent. **En clair**
  (`clair.css`) : les paliers de la carte des mois comme ceux de la carte des séances, les sélecteurs au pouce blanc. Rien en
  mouvement réduit.
- Tests : `marche.mjs` (1440 900, 390 844 ; les séances fabriquées de `marchefab.mjs` — une marche au hasard à graine fixe pour chaque
  marché, au format exact de `api/serie.js`, et les bougies d'une heure du Nasdaq 100 sur deux ans —, le moteur recalculé à part, le
  sélecteur, chaque partie, les périodes, la carte des mois au clavier, la liste des marchés, Comparer et son tri, une source muette
  et « Réessayer », jamais un conseil ni une source nommée, rien de natif ni qui déborde, le mode Swing) ; `apple.mjs` / `vert.mjs`
  (états « stats marché », « stats marché or », « stats marché comparer ») et `clair.mjs` (la page en clair).
- **À valider avec l'utilisateur** : les seuils d'une séance directionnelle (60 %) et de retracement (30 %), les dix marchés et leurs
  seuils de « séance qui bouge », 10 ans par défaut, les jours particuliers retenus, la corrélation en cases grises.

### Le marché, lu pour ta stratégie (`outils/stats/marche-strategie.js` et `marche-strategie.css`, préfixe `sts`)

Demande de l'utilisateur (25 octobre 2026) : « adapter selon la stratégie qu'utilise l'user, qu'il aura au préalable rentrée dans
l'équation du risque qu'on va renommer en « Ma stratégie » : adapter les statistiques de marché — même si on doit garder des
statistiques généralistes bien sûr —, personnalisées selon la stratégie utilisée par l'user ». Déployé directement. **Les dix
parties générales du Marché restent toutes** ; une onzième s'ajoute, **« Pour ta stratégie »** (`#stm-strat`, `STM_SOMM` : juste
après le bilan, « Ta stratégie » au sommaire), qui lit le marché avec ce que le trader a dit dans Ma stratégie — `data.eqProfil`
(sa stratégie, son marché, son contrat, son amplitude de base, ses heures, ses annonces : `eqProfilEff`) et la stratégie elle-même
(`eqStActive` : une des dix de `EQ_STRATS`, ou une des siennes, `data.eqStrategies`). Une lecture du passé, jamais une prévision ni
un conseil d'achat ou de vente ; aucune source nommée à l'écran.
- **Le contexte** (`stsCtx` : `{P, st, M (eqMarche), mk (STS_MK : l'indice ou le future du marché et son future — NQ → ^NDX et
  NQ=F), I, h (eqHeuresNet), amp (la base de Ma stratégie, sinon celle du marché), ann, defaut (pas encore de stratégie), sig}`).
  **Le marché ouvert** : celui de ta stratégie tant que le trader n'en a pas choisi un autre dans la page (`stsMarcheDefaut`,
  `STM.kc` gardé dans `jd-stm` ; `stmChoisir` le pose) ; sur un autre marché, la partie le dit et propose d'y aller (`.sts-autre`,
  « Voir le Nasdaq 100 », `data-stm-k`).
- **En tête** : la stratégie (« Ta stratégie · Contrarien », ou « Stratégie conseillée » tant qu'elle n'est pas réglée), son symbole
  sur sa tuile grise (`STS_STYLE_SF`), ses réglages en pastilles (le marché, ta fenêtre à Paris aujourd'hui — `eqHeuresFen`, la
  bulle dit tes heures —, ta base, les annonces) et **« Ouvrir Ma stratégie »** (« Régler Ma stratégie » sans stratégie,
  `data-stm-act="strat"` → `ouvrirRituel`) ; en refermant Ma stratégie, la partie se relit (`stsApresStrategie`, appelé par
  `eqFermer`). **La réponse** : « Dans ta fenêtre (15:30 → 17:30), le Nasdaq 100 a fait au moins ta base de 60 pts 64 % des jours ;
  après un tel mouvement, le prix en a repris au moins la moitié avant la fin de ta fenêtre 41 % du temps » (`stsRepFam`).
- **Ce que ta stratégie demande au marché** (`stsDemandeHTML`) : ses lectures notées et leur meilleure lecture (`stsMeilleure` :
  `eqStRole`, `eqStOrd`), et combien de jours l'ont offerte — ta base atteinte dans ta fenêtre (deux ans), des retours nets
  (retracement « Net » pour elle) ou des mouvements qui ne reviennent pas (« Aucun »), un marché équilibré ou une tendance qui dure
  (le carnet), des matins de gros chiffre (la news majeure) — en lignes de liste, une piste grise et la part.
- **Ta fenêtre** (`stsFenetres`, `stsFenetre`) : tes tranches de Paris, jour par jour, **les changements d'heure suivis** (`stsFen` :
  `eqHeuresFen` du jour, mémorisé par écart New York − Paris) ; une bougie compte quand la moitié de son heure tombe dans la tranche ;
  un jour de semaine sans les trois quarts de ses bougies n'est pas lu ; douze jours au moins pour dire un chiffre (`STS_MIN`). Quatre
  chiffres (l'amplitude de ta fenêtre, ta base atteinte et sur les 20 derniers jours, la part de l'amplitude du jour qui s'y fait, le
  plus haut ou le plus bas du jour qui s'y forme), **heure par heure** (`.sts-hr` : l'amplitude moyenne de chaque heure de ta fenêtre,
  barres pleines grises, la plus vive plus claire ; rangées par tranche et par place dans la tranche, `parH` — une heure d'été et une
  d'hiver ne font qu'une —, dites à l'heure de Paris d'aujourd'hui, `stsHeureLib`) et **ta base, jour par jour** (`.sts-jr`).
- **Les familles** (`STS_FAM` ; une stratégie à soi : d'après ses lectures, `stsFamilles` — un retracement « Net » pour elle : les
  retours ; « Aucun » : la cassure ; une tendance : la tendance ; la news majeure : les annonces) — un bloc chacune (`stsFamHTML`) :
  - **retour** (Contrarien Minotor, VWAP, Range) : `stsRetour` — une fenêtre d'au moins ta base, son mouvement du premier extrême au
    second, ce que le prix en reprend avant la fin de ta fenêtre et de la journée (moitié ou plus, médiane, quatre tranches en barre de
    parts grises) ;
  - **cassure** (Opening Range Breakout) : `stsCassure` sur la première bougie de ta fenêtre face au reste de la séance — le range
    cassé (par le haut), la sortie qui tient jusqu'à la clôture, le retour dans le range (orange : un retracement), l'autre côté,
    l'extension en tailles du range, sa taille, étroit face à large ;
  - **nuit** (Cassure du range asiatique) : la même lecture sur le range de 00:00 à 09:00 à Paris, cassé après 09:00 ;
  - **tendance** (Pullback) : `stsTendance` — la fenêtre qui avance (60 % de son amplitude d'ouverture à clôture), son repli médian,
    les replis d'un tiers au plus, les séances directionnelles et leur suite ;
  - **balayage** (ICT Silver Bullet) : `stsBalayage` — le plus haut ou le plus bas du jour (depuis minuit à Paris) dépassé dans ta
    fenêtre, puis rejeté à sa fin et à la clôture ;
  - **gap** (Comblement du gap) : `stsGap` sur les bougies de l'indice — comblé dans la première heure, deux heures, la séance, par
    taille (0,1 à 0,3 %, 0,3 à 0,6 %, plus de 0,6 %) ;
  - **moyenne** (Retour à la VWAP) : `stsMoyenne` — faute de volumes, le prix moyen = la moyenne des prix typiques depuis l'ouverture ;
    le retour à lui après la première heure, les passages, la clôture près de lui ;
  - **veille** (Range) : `stsVeille` sur les séances de la période — dans le range de la veille, les faux départs (par le haut, le bas) ;
  - **annonce** (Trading des annonces) : `stsAnnonce` — la bougie de 8 h à New York face aux autres heures de 7 h à 12 h, les matins de
    gros chiffre (deux fois plus agitée), la séance qui continue ou se retourne ;
  - **heures** (Scalping au carnet) : l'heure la plus vive et la plus calme de ta fenêtre.
- **Les heures lues** : les bougies d'une heure des deux dernières années (`api/serie?s=…&hh=1`, aucune nouvelle fonction) — celles de
  **l'indice** (sa séance de Wall Street, une bougie toutes les heures depuis 9 h 30, `STM.hh`) quand ta fenêtre tombe dans sa séance et
  s'y cale au moins aussi bien, sinon celles **du future** (`NQ=F`…, sur l'heure, presque 24 h sur 24, `STM.hf`) — `stsSourceFen` ;
  la nuit, le balayage et la bougie de 8 h lisent le future ; le gap et le prix moyen, l'indice (`stsBesoins`). Lues quand la partie
  paraît (`stsCharger`), une fois par visite ; les calculs gardés tant que la stratégie et les séries ne changent pas (`STM.stc`,
  `stsCalcHeures`). Pendant la lecture, un squelette ; une source muette : « Réessayer » (`data-stm-act="strat-hh"`) ; la note du pied
  dit les bougies lues (« du future NQ » ou « de l'indice »), les jours lus et ta fenêtre telle qu'elle a été lue à Paris (`stsLue`).
- **Dans les parties générales** : « La nature des séances » dit en plus ce que ta stratégie y cherche (`stsNatureMot`) ; **« Les
  heures » éclaire les heures de ta fenêtre** (`stsHeureFen` : la colonne `.stm-hr-c.fen` et sa légende « Ta fenêtre », la bulle
  « Dans ta fenêtre (Ma stratégie). »).
- **Au style d'Apple** : le verre de la page, des tuiles grises au symbole blanc, des pistes et des barres pleines grises (une amplitude
  ou une part de jours n'est ni un gain ni une perte), l'orange d'un retour dans le range, jamais le vert ni le rouge hors d'un gain ou
  d'une perte ; au téléphone, l'action sur toute la largeur, cibles de 40 px.
- Test : `marchestrat.mjs` (1440 900, 390 844 ; les séances de `marchefab.mjs`, dont `fabFutur` — le future presque 24 h sur 24, à
  l'heure de New York, les changements d'heure compris) : chaque calcul refait à part en Node (la fenêtre, les retours, la cassure du
  range d'ouverture, le gap, la fenêtre et le balayage de la Silver Bullet, la bougie de 8 h), le marché ouvert par défaut, la place
  et le sommaire, les pastilles, ce que demande la stratégie, les blocs de chaque famille, les heures dites à Paris, la nature des
  séances, « Les heures » éclairées, les heures de l'indice lues une fois ; une stratégie à soi ; un autre marché et le choix gardé ;
  Ma stratégie ouverte puis refermée (Pullback) ; la stratégie par défaut ; une source muette et « Réessayer » ; jamais un conseil ni
  une source nommée, rien de natif ni qui déborde, cibles de 40 px au téléphone.
- **À valider avec l'utilisateur** : la place de la partie (juste après le bilan) ; le marché de ta stratégie ouvert par défaut ; les
  familles de chaque stratégie de la bibliothèque et celles d'une stratégie à soi ; la première bougie de ta fenêtre comme range
  d'ouverture ; la moitié d'une heure dans la fenêtre pour qu'une bougie compte ; le prix moyen sans volumes ; la bougie de 8 h pour
  les annonces ; douze jours au moins pour un chiffre.

### Les comptes : Challenges · Financés · Live (`outils/comptes/`)

La quatrième section, **Démo**, a les mêmes cartes (320 × 599) et la même fiche, avec ce qui lui est propre (voir « Les comptes
démo »).

Refaits à la demande de l'utilisateur (« refaire le design des comptes en détail », puis « même la page challenge,
financé, live » et « le détail, beaucoup visuel, avec des animations ») ; cartes gardées à 320 × 599 ; **une seule action
visible, le reste dans un menu ⋯**. **Au style d'Apple** depuis le 13 octobre 2026 (chantier du style Apple) : le verre sombre
des cartes, **sans liseré, lueur, bordure verte ni mot géant dans une carte** ; les anneaux, pistes et barres du socle
(`apAnneau`, `apProg`, `apBarres` d'`outils/apple/apple-ui.js`), pleins et opaques ; les états en pastilles `.ap-badge`
(`cptBadge(texte, ton, classe)` : `pos` vert, `neg` rouge, sinon gris) ; **le vert et le rouge ne disent qu'un gain et une
perte — la phase n'est plus une couleur** (Financé n'est plus vert ni Live violet : la pastille grise de la phase suffit) ;
un seul mot géant par pupitre (le nom de la page ; la taille du compte sur la fiche), en lettres pleines discrètes
d'`apple.css`. Plus de sol en perspective, de halo qui suit la souris, de faisceau, de point « en direct » ni de cadran à
graduations (`cptCadranHTML`, `cptPisteHTML`, `cptSalleLier`, `cptFicheLier` retirés). **En mode Swing**, le pupitre, la
carte, la liste, le menu ⋯ et la fiche sont ceux de « Les comptes en mode Swing » (`cptSwing()`, voir « Les deux modes ») ;
ce qui suit décrit le mode Scalping.
Fichiers : `comptes.js` / `comptes.css` (la page, les cartes, la liste, le menu) et `fiche.js` / `fiche.css` (la fiche),
injectés par `python3 outils/comparateur/injecte.py` (styles avant `responsive.css`, code en dernier). Dans le nouveau
design, `renderAccounts` et `carteCompte` d'`index.html` sont remplacés (`cptRendre`, `cptCarteHTML` ; l'ancien thème
garde les siens) ; les piles linkées (`lkBlocHTML`), le glisser-déposer (`.acc-drag-handle`, seulement en « Aucun »)
et l'admin (carte en lecture seule quand `data` n'est pas `getUserData()` : ni menu ni action) appellent toujours
`carteCompte`. `v7.js` ne touche plus aux cartes `.cpt-c` et laisse la liste au module (`cptPrend`, `v7Vue` → `cptVue`).
- **Un compte** (`cptEtat`) : les calculs de la carte d'origine — objectif du challenge, cycle du financé
  (`fundedCycle` : buffer → payout n°N → disponible, la règle de payout de la firme), mode boss (50 % → 100 %, niveaux 1-3, « Payout dans $X »),
  drawdown **seulement à l'essai** (`ESSAI_DD`), carnet (`tvStats`), dernière séance, financé né d'un challenge validé
  (`sourceChallengeName` → « Voir le financé »), ton (`E.ton`, lu sur le grand chiffre : le gain encore dans le compte d'un financé / live, le P&L d'un challenge) :
  vert en gain (`t-pos`, aussi un challenge validé), rouge en perte (`t-neg`), gris cramé (`t-off`), **orange à l'équilibre**
  (`t-nul` : P&L nul après des séances) et **neutre** pour un compte qui n'a pas encore tradé (`t-vide` : chiffre blanc,
  médaille grise ; aussi le pupitre des financés sans payout retiré) ; plus de `t-li` : un live se lit à son gain, comme un
  financé. Le ton ne colore que la médaille, la courbe et les chiffres : la carte reste neutre.
  Classes de signe `hausse` / `baisse` (jamais `.pos` / `.neg` : règles globales en `!important`).
- **La page** : la barre de phase d'avant, puis **le pupitre** `#cpt-salle` (verre du site ; le nom de la page en mot géant,
  le seul de la page ; « Ajouter un compte » en capsule teintée d'or et « Lier des comptes » en verre ; challenges : P&L des
  challenges en cours ; financés / live : payouts retirés ; le grand chiffre en vert / rouge / orange, blanc à zéro ; **la
  course** `cptCourseHTML` — chaque compte en cours posé à son avancement : son logo dans un rond gris (plus de cercle au ton
  du compte ; logo de 20 px, `flex:0 0 20px`), une tige grise, couloirs `cptLargPiste` pour ne pas se chevaucher, piste
  opaque, repères gris 0 / 25 / 50 / 75 % et l'objectif (ou le payout), zone « Mode boss » grise de 50 à 100 % sur sa propre
  rangée, clic = la fiche ; cinq instruments à filets : **Réussite** en `apAnneau` (validés en vert, cramés en rouge) / en
  cours / validés (vert s'il y en a) / cramés (rouge s'il y en a) / reste à faire, ou retirable (vert s'il y en a) / payouts
  prêts / en cours / **payés** en `apAnneau` / cramés) ; sans aucun compte, le pupitre dit quoi faire et la barre se cache.
  **La barre d'outils** `#cpt-bar` (posée une fois : la recherche garde la main) : recherche (nom, firme, « 50K » ; elle part
  de 200 px, la barre tient sur une ligne à 1 440 px), Afficher (Tous, En cours, Validés — challenges seulement —, Cramés,
  Payout), Grouper (Mois, Semaine, Aucun), Cartes / Liste (`CPT.vue`, `localStorage` `jd-cpt-vue`). **Les sections**
  (`.acc-grp.cpt-sec`) : l'en-tête est **une plaque du verre du site**, sans liseré ni lueur (`cptSecTeteHTML`, choix de
  l'utilisateur : « ça faut me le styliser ») — chevron dans un rond gris, nom et « N comptes » (le nombre en pastille),
  **anneau des issues** `apAnneau` (`.cpt-sec-an` : validés en vert, cramés en rouge ; pour un financé, la part des comptes
  payés) et son taux, états en pastilles grises `.ap-badge`, accordés (« 1 cramé » ; « N en mode boss », « à valider » dans
  « En cours »), **la bande des comptes** en `apBarres` (`svg.cpt-sec-b` : une barre pleine par compte, 40 au plus, gain
  au-dessus de zéro, perte en dessous, bulle `data-tip` « nom · P&L », plus larges quand il y a peu de comptes, qui poussent
  à l'arrivée ; cachée sous 640 px), puis son P&L à droite (« P&L du mois », « P&L en cours » ; vert / rouge / orange).
  États vides en français. L'arrivée (`cptAnimer` : médailles, courbes, chiffres) seulement en changeant de page ou de
  phase (`window.cptEntree`), pas à chaque enregistrement, et **une seule fois** : par le menu (`openPhase` = `applyPhase`
  puis `switchView`), `applyPhase` la joue au rendu et `switchView` ne la rejoue pas (`CPT.anime` = le rendu qui l'a jouée) ;
  un second décompte lancé pendant le premier garde sa valeur finale et le remplace (`cptCompter` : `el._cptFin`, le jeton
  `el._cptJ`) — bug du 20 octobre 2026 : sur une phase de peu de comptes (un rendu de moins de 120 ms), l'arrivée rejouée
  prenait « $0 », déjà écrit, pour la valeur finale, et le grand chiffre des cartes et le net du pupitre restaient à $0
  (test : `comptes.mjs`, « arrivée par le menu ») ; le retour d'une fiche ramène à la carte quittée (`CPT.scroll`).
- **Le grand chiffre** (carte, fiche, accueil) : pour un financé / live, **le gain encore dans le compte** (solde −
  départ, `cptPlCadran` = `fundedCycle(…).gain`), la base même du cycle que la médaille et le parcours mesurent — plus le P&L total des séances,
  qui ne disait rien une fois des payouts retirés (choix de l'utilisateur) ; le % à côté du solde aussi (`cptPctSolde`) ; la
  fiche garde « P&L des séances » dans la ligne sous le solde. Pour un challenge, son P&L (le même nombre).
- **La carte** (`.account-card.cpt-c`, 320 × 599, `data-pct`) : le verre du site, **sans liseré, lueur ni mot géant** ;
  bandeau du haut (le **mode boss** `.acc-boss` tel quel — la carte n'a pour autant ni bord vert ni halo —, sinon l'état
  `.cpt-bd` en pastille `.ap-badge` et sa précision en gris : En cours + séance, Prêt, Objectif atteint, Payout n°N
  disponible et son montant en vert, Validé le… · financé créé, Cramé le… et « Pourquoi ? » (bulle de la raison) ;
  « Payé ×N » / « Payout sorti » en pastille à droite), logo (`cptLogo`, un sigle gris sans logo), nom (un vrai bouton :
  le clavier ouvre la fiche par lui), firme · taille, poignée (en « Aucun ») et **⋯** ; **la médaille** (choix de
  l'utilisateur, proposition E parmi cinq, après « le rond dans les cartes fait chronomètre » ; `cptMedailleHTML(E, clé,
  classe)`, `.cpt-md` dans `.cpt-hr`, `--md-w` = 120 px) : un disque au dégradé du ton du compte (vert → noir en gain, rouge
  en perte, orange à l'équilibre, gris pour un compte neuf ou cramé), l'arc d'avancement (`--p`, `@property --md-a`) et ses
  deux capuchons, un reflet qui passe en boucle (décalé d'une carte à l'autre, `--md-d`) et, au centre, **le % qui compte**
  (`cptCompterN`, `.cpt-md-n`) et son mot (`cptMedailleMot` : mode boss, de $3K, buffer, payout n°N, payout prêt, validé,
  cramé ; « — » sans objectif) — **plus de taureau** (l'utilisateur : « ça faut enlever le logo car ça rentre pas ») ; à
  côté, « P&L du challenge » / « Gain dans le compte », **le chiffre en grand qui compte, en blanc** (`.cpt-pl`, plus petit
  au-delà de $99,999) et le solde avec son % ; **le graphique « cours et volume »** (choix de l'utilisateur, proposition 5 ;
  `cptCourbeHTML`, `.cpt-cv5`, 132 px) : le P&L cumulé en ligne pleine découpée au signe (vert au-dessus de zéro, rouge
  dessous), le volume des séances en barres sous la courbe (vert / rouge), une échelle à droite (`cptPasAxe`, `cptKAxe` ;
  une étiquette s'efface près d'une pastille), l'objectif (challenge, ou l'étape du cycle d'un financé) en pointillé avec sa
  pastille sur l'échelle — hors de l'échelle, « Objectif $3K ↑ » épinglé en haut à gauche en **pastille grise** (`.cpt-epi`,
  32 % de marge) —, la dernière valeur en pastille pleine sur l'échelle (`.cpt-tg`, chiffre blanc sur vert / rouge) avec
  son pointillé — quand elle frôle l'objectif, le libellé de l'objectif passe sous son trait (`.cpt-cv-lab.dessous`) et sa
  pastille d'échelle s'efface devant celle de la valeur —, le point de fin sans anneau (`.cpt-cvp.fin`) ; dates de la première et de la dernière séance dessous ;
  arrivée en volet (`cpt-devoile`) ; au survol, le réticule (`.cpt-sk-x`, `.cpt-sk-y`, la valeur sur l'échelle
  `.cpt-sk-v`) et la légende en haut à gauche (`.cpt-sk-b` : « Séance N · date », le résultat, le %) ; clic = agrandir ;
  d'un compte cramé, en gris ; **trois instruments** à filets (`cptKsCellules` ; le drawdown de l'essai en `apProg`, rouge
  sous 25 %, orange sous 50 % ; seul un retirable positif est vert) ; la ligne du cycle (mêmes mots que `cycleLigneCarte`),
  du drawdown ou de la dernière séance (`.cpt-ln` : un montant ne se coupe jamais, la phrase de gauche cède) ; le carnet en
  trois pastilles (`.cpt-tv` : trades, % gagnés en `apAnneau` vert / rouge, longs / shorts en barre fendue pleine grise —
  une direction n'est pas un gain) ou le **code-barres des séances** (`.cpt-cb` : les 36 dernières en `apBarres`, pleines
  autour de zéro, et « N séances ») ; **l'action utile** (`.cpt-act`, capsule de verre d'Apple, `.vif` un peu plus
  claire : Challenge passé `.pass-btn`, Payout sorti `.payout-btn`, Voir le financé, Restaurer `.restore-btn`).
- **Le menu ⋯** (`cptMenu`, `.cpt-menu` posé sur `body`, `role=menu`, flèches / Début / Fin / Échap / Tab) : selon
  l'état — challenge passé, marque payout (`basculerPayout`), payout (`signalerPayout`), compte cramé, dupliquer,
  agrandir la courbe, ouvrir la fiche, supprimer ; validé : voir le financé, annuler la validation, supprimer
  définitivement ; cramé : restaurer, racheter le même compte (`dupliquerCompte`), supprimer définitivement.
- **La liste** (`.cpt-tab`, `cptLigneTabHTML`) : une bande de verre par compte (logo, nom, état en pastille `.ap-badge` —
  Validé, Atteint, Payé ×N en vert, Cramé en rouge, En cours, Mode boss, Payout prêt en gris —, solde, P&L, **avancement en
  `apProg`** — vert, gris pour un cramé — et son %, prochaine étape, séances, dernière séance, ⋯ dans sa colonne `c-act`),
  triable (`cptTrier`, `jd-cpt-tri`) ; un groupe linké y est une plaque grise avec « Ouvrir le groupe ».
  `accVue('vue','liste')` y mène aussi.
- **Saisir ma séance** (`seance.js` / `seance.css`, préfixe `sj`, état `SJ` ; remarque d'un client rapportée par
  l'utilisateur le 14 octobre 2026 : « il ne savait pas comment fonctionnait le détail d'un compte pour rentrer ses trades
  de la journée, il a été obligé de descendre tout en bas pour créer une ligne ») : **l'action principale de la fiche**,
  « Saisir ma séance » en capsule teintée d'or dans le pupitre, **quel que soit l'état du compte** (`cptSaisirHTML` ; un
  challenge validé ou un compte cramé l'a aussi — remarque de l'utilisateur, 15 octobre 2026 : on y saisit encore la séance
  qui l'a validé ou cramé ; au téléphone sur toute la largeur sous l'en-tête, `.sj-cta-m`), « + Séance » dans la barre
  collante une fois le pupitre passé (`.cpd-nav-plus`, hors du sommaire : `cpdNavSuivre` ne compte que
  `.cpd-nav-in>button`), **la première ligne du journal** (« Saisir une séance », `#modal-days>.sj-ajout` posée par
  `sjSeancesBrancher` : une ligne de la liste d'Apple aux colonnes des séances, la tuile teintée d'or au « + », là où la
  séance nouvelle va s'afficher — même remarque : « le bouton séance n'est pas forcément visible » ; elle remplace la
  pastille « + Séance » du titre, cachée en v2 ; pas de ligne quand le journal est vide), le journal vide (« Ta première
  séance » : « Importer mon relevé » / « Saisir à la main ») et le menu ⋯ d'une carte (`sjDepuisCarte` : la fiche, puis la
  feuille ; pas dans le ⋯ de la fiche). `sjOuvrir(mode)` ouvre **une feuille
  d'Apple** (`#sj.sj-ov`, dialogue modal, focus gardé, Échap rend le focus, au téléphone une feuille qui monte du bas) en
  deux modes (sélecteur segmenté) : **« Importer le relevé »** (conseillé ; par défaut, sauf pour un compte qui n'a que
  des saisies à la main) — zone de dépôt, « Choisir le fichier », les trois étapes de Tradovate ; un CSV passe par
  l'aperçu habituel (`tvFichier`), puis la séance s'ouvre et s'allume (`tvImportValider` enveloppé, `SJ.imp`) ; un compte
  linké dit que le relevé ne remplit que lui et mène au groupe (`lkOuvrir`) — et **« Saisir à la main »** : le jour (les
  quatre derniers jours de bourse en tuiles, `sjOuvres` — le week-end, vendredi —, ou « Une autre date » au calendrier
  maison, pas après aujourd'hui), le résultat (Gain / Breakeven / Perte au pouce gris, montant net en $ : vert / rouge
  seulement sur le montant ; « -250 » choisit Perte), la note sur 10, les notes et **la vidéo de la séance** (`#sj-video`,
  `SJ.video` : son lecteur paraît dans la feuille dès que le lien est reconnu, `sjVideoMaj` ; un texte qui n'est pas une
  adresse est refusé, `SJ.msgV`), facultatives. Une séance déjà là ce
  jour-là se reprend et se met à jour (« Séance N déjà là », « Ouvrir ») ; celle d'un relevé garde le P&L de ses trades
  (« Calculé depuis ton relevé ») ; notes et note se recopient dans les comptes linkés (`lkRecopier`). Après
  l'enregistrement, la séance s'ouvre à l'écran (`cptAllerSeance`). Test : `seance.mjs` (1440, 390, 360).
- **La vidéo d'une séance se lit sur le site** (`video.js` / `video.css`, préfixe `vdo`, état `VDO` ; demande de l'utilisateur,
  16 octobre 2026 : « quand je rentre le lien de la vidéo YouTube, la vidéo apparaît sur notre site, pas que ça sort l'user du
  site ») : un lien YouTube (youtu.be, watch, shorts, live, embed ; www., m., music.), Vimeo (public ou non répertorié) ou
  Twitch (une vidéo, un clip) devient un lecteur (`vdoInfo` → `vdoHTML`) dans la séance dépliée (`vdoChamp`, appelé par
  `cpdSeancesHabiller` : sous le champ du lien, le champ sur toute la largeur `.a-vdo` ; l'aperçu suit la saisie, le lien
  s'enregistre au changement comme avant) et dans la feuille « Saisir ma séance ». À la souris, l'affiche (l'image de YouTube —
  `maxresdefault` quand elle existe, sinon `hqdefault`, `vdoImg` —, un voile uni, le bouton de lecture de verre, la marque dans
  une capsule de verre et l'instant du lien « à 1:30 ») puis, au clic, le lecteur qui démarre et prend le focus ; au doigt, le
  lecteur tout de suite, `loading="lazy"` (un seul geste pour lire, sur iPhone aussi). YouTube en confidentialité renforcée
  (`youtube-nocookie.com`, `enablejsapi=1` : il dit où il en est, `VDO.temps` / `VDO.etat`), l'instant du lien respecté
  (`t=1m30s`, `start=`), `referrerpolicy="strict-origin-when-cross-origin"` (sans l'origine, YouTube refuse de lire), nommé par
  `aria-label` (jamais `title`). **Une séance redessinée** (une note, un état) **ne coupe pas la vidéo** (`renderDays` enveloppé :
  `vdoAvant` / `vdoApres` la déplacent sans la recharger, `moveBefore` ; sans lui, elle reprend à son instant, en pause si elle
  l'était) ; une séance repliée ou une fiche quittée la met en pause (`vdoVeiller`, `vdoPause` ; Twitch : l'affiche revient). Le
  lien « Voir sur YouTube » qui sortait du site est caché pour une vidéo qui se lit ici ; un autre lien le dit (« ne se lit pas
  ici ») et reste « Ouvrir le lien ». Test : `video.mjs` (1440, 390).
- **Le débrief qui s'écrit tout seul** (`debrief.js` / `debrief.css`, préfixe `dbf`, état `DBF` ; une des idées de la synchro
  Tradovate choisies par l'utilisateur, 18 octobre 2026) : en tête de la séance dépliée (`dbfPoser`, appelé par
  `cpdSeancesHabiller`), « Le débrief » d'une séance qui a un relevé (`dbfSeance` : ses trades regroupés en positions —
  `dsvPositions` de `verif.js`, une position compte pour un trade —, heures de Paris) : cinq chiffres à filets (trades, et les
  lignes du carnet quand elles diffèrent ; net ; gagnants ; durée moyenne, gagnants et perdants ; taille au plus), **ses règles
  de la Discipline** ce jour-là (`dbfDiscipline` → `dsvLire` : les règles pour tous et celles du compte, tenues ou pas, en
  pastilles), **ton équation** (« Plan tenu », « en partie », « pas tenu », chaque point en pastille : `eqPlanReel`, voir
  « Ton plan face au réel » dans l'équation), **ce qui la distingue de tes habitudes** sur ce compte (`dbfHabitudes` : les médianes des 20 séances d'avant avec
  un relevé, cinq au moins ; `dbfEcarts` : plus ou moins de trades, une taille plus grosse, un début plus tôt ou plus tard, plus
  ou moins de gagnants, ta meilleure ou ta pire séance depuis N séances, les perdants tenus N fois plus longtemps que les
  gagnants — seulement ce qui se remarque ; avant cinq séances, « Encore N séances avec un relevé… »), **le texte prêt**
  (`dbfTexte`) et « Ajouter à mes notes » (capsule teintée d'or, `dbfAjouter` → `updateDay(i,'notes')` ; puis « Dans tes
  notes »), et **ce qu'il te reste** (« Ta note sur 10 » mène aux dix notes, « Ton vocal » lance `vxDemarrer('f', i)` ; tout
  fait : « Séance complète »). Rien n'est écrit sans ton geste : le débrief se recalcule à chaque dessin. **La fin de séance**
  (la synchro Tradovate, `sync.js` → `dbfVeiller` à chaque lot rangé : 20 minutes sans nouveau trade sur ce compte, `DBF_FIN` ;
  pas pour un relevé de plus de deux jours) : une notification « Ta séance est prête » dans la cloche (`t:'debrief'`,
  `ntfContenu` et `notifAller('debrief', compte, jour)` de `barre.js`, une seule par séance, `DBF.vus`), dont un clic ouvre la
  fiche, la séance dépliée et son débrief (`dbfOuvrir`). Jamais les classes `.pos` / `.neg` (globales en `!important`) :
  `hausse` / `baisse` / `egal`, `e-ora`. Test : `debrief.mjs` (1440 900, 390 844).
- **Ta séance en story** (`story.js` / `story.css`, préfixe `sty`, état `STY` ; une des idées de la synchro Tradovate choisies
  par l'utilisateur, 18 octobre 2026 : « À la fin de la séance, Minotor fabrique une vidéo verticale de 15 secondes : les bougies
  défilent, tes entrées et tes sorties apparaissent, la courbe se trace, et le net s'affiche à la fin si tu le veux, signé
  minotortrading.com ») : **« Ta story »** au pied du débrief d'une séance qui a ses trades (`dbfHTML` enveloppé ; la
  notification « Ta séance est prête » le dit). **La feuille** (`#sty`, dialogue modal, le verre épais d'Apple, focus gardé,
  Échap rend le focus, au téléphone une feuille qui monte du bas) : **l'aperçu qui se joue en boucle** (le canvas même de la
  vidéo, 1080 × 1920 ; en mouvement réduit, l'image du résultat), trois interrupteurs d'iOS — **Montrer le net** (éteint par
  défaut : sans lui, **aucun montant** — les trades et la courbe en points par contrat, le résultat en « 7 trades · 57 %
  gagnants »), le compte (la prop firm et la taille), ton pseudo —, **« Fabriquer la vidéo »** (capsule teintée d'or) : la
  story se joue une fois sur l'aperçu, enregistrée (`captureStream(30)` + `MediaRecorder`, 6 Mb/s : MP4 — H.264 quand le
  navigateur sait en faire — sinon WebM ; « Fabrication · N s » ; garder l'onglet au premier plan), puis **« Télécharger »**
  (`Minotor-seance-AAAA-MM-JJ.mp4`), **« Partager »** quand le téléphone sait partager un fichier (`navigator.share`), « Refaire ».
  **Le dessin** (`styDessiner(ctx, t, M, o)`, une image à l'instant t ; `styModele` : les trades du carnet, nets du barème, et
  les vraies bougies du contrat — `sgCharger`, l'unité la plus fine qui existe encore pour ce jour (`sgTfFin`, pas l'unité par
  défaut des graphiques, 5 min), plus large au-delà de 110 bougies, `styTf`) : la marque (le taureau, MINOTOR, TRADING en or) et le jour ; « Ma séance », @pseudo · compte · contrat ·
  N trades ; **les bougies qui défilent** jusqu'au curseur du temps (de 0,8 à 10,8 s, la séance entière), **les entrées**
  (triangles bleu achat / rouge vente) **et les sorties** (le trait vert ou rouge du trade) à leur heure, l'étiquette du dernier
  trade sorti ; **la courbe de la séance** qui se trace dessous (en marches, verte au-dessus de zéro, rouge en dessous) ;
  « Trade 3 / 7 » et l'heure ; puis **le résultat** (de 10,8 à 13,8 s, sur un voile noir : le net en grand si tu le veux,
  Trades · Réussite · Meilleur) ; à la fin, le taureau, MINOTOR TRADING et **minotortrading.com**, qui signe aussi chaque
  image. Couleurs pleines : le vert et le rouge d'Apple pour les seuls gains et pertes, l'or pour la seule marque. Test :
  `story.mjs` (1440 900, 390 844 ; une vraie vidéo 1080 × 1920 de 15 s ; `shots/story_t*.png`, quatre images de la story).
- **Le compte qui se met à jour tout seul** (`veille.js` / `veille.css`, préfixe `cvl`, état `CVL` ; une des idées de la synchro
  Tradovate choisies par l'utilisateur, 18 octobre 2026) : Minotor lit les séances (et le relevé, à la seconde) et voit, avec le
  jour et l'heure :
  - **l'objectif d'un challenge atteint** (`cvlObjectif` : le premier jour où `challengeCycle` dit toutes les conditions tenues
    — l'objectif, la constance, les jours de la firme — et l'heure du trade qui a franchi l'objectif ce jour-là) ;
  - **le drawdown touché** (`cvlDrawdown`, EOD, sur le solde ou statique, la base de `ddBase`) : séance après séance, le solde au
    plus bas (trades clôturés, frais déduits, dans l'ordre des sorties ; sans relevé, le résultat de la séance) face au seuil de
    liquidation de ce jour-là (comme `ddEtat`) — même si la clôture est remontée au-dessus ; sur le solde, le seuil monte à
    chaque trade clôturé à un nouveau plus haut, pendant la séance aussi (un trade ne le touche que sous le seuil du moment) ;
    un retrait sort du solde après la clôture du jour (comme `ddEtat`) et ne compte jamais comme une perte — un payout noté sur
    la séance non plus (il comptait autrefois comme une perte de la séance sans relevé). Seulement ce qui est sûr : le latent n'est pas
    connu, un drawdown « trailing » se lit à la main, un compte sans drawdown aussi.
  `cvlLire(k)` rend la proposition (le drawdown d'abord), gardée avec le compte tant que ses séances, son relevé et son état ne
  changent pas (`CVL_MEMO`, une WeakMap : Mes comptes la lit pour chaque carte). **À l'écran** : une plaque en tête du pupitre de
  la fiche (`cvlBandeauHTML`, posée par `cptFicheRendre` ; pas en mode Swing) — « Objectif atteint le vendredi 16 octobre à
  15:53 » et « Valider le challenge » (capsule teintée d'or → `markChallengePassed(k, date)` : la validation garde **le jour
  où l'objectif a été atteint**, `passedAt`, par `validerChallenge(o.date)`) ou « Plus tard » ; « Drawdown touché le jeudi 15
  octobre à 15:51 ? » (au plus bas, le seuil, son type) et « Marquer cramé » (capsule teintée de rouge →
  `markAccountBlown(k, {date, raison})` : la fenêtre a déjà la raison écrite, `blownAt` = ce jour-là) ou « Pas cramé » ;
  `cvlNon` écarte la proposition pour ce jour-là (`acc.veille.non`, elle ne revient plus). **La carte** de Mes comptes le dit
  dans son bandeau (« Drawdown touché ? le 15 oct. à 15:51 », la pastille au texte orange : un avertissement ; toujours 320 ×
  599). **Quand des trades arrivent** (`tvAppliquer` enveloppé → `cvlVeiller`) : une notification par proposition nouvelle
  (`t:'compte'`, « Objectif atteint » / « Drawdown touché ? », une seule par compte et par jour : `notifs.nv`), qui ouvre la
  fiche (`notifAller('compte', k)` → `cvlOuvrir`). Test : `veille.mjs` (1440 900, 390 844).
- **La fiche** (`fiche.js`, à la place de `ficheHero` ; même contrat : `#modal-hero`, `#modal-kpi`, puis `ficheChart`) :
  plus de grand panneau ni d'en-tête « CHALLENGE DETAIL » ; **le pupitre** (`cptFicheHeroHTML` : nom, état en pastille ou
  boss, action utile et ⋯ — sans « Ouvrir la fiche » — ; **la médaille de la carte en grand** (`cptMedailleHTML(E, E.n,
  'xl')`, 200 px, 190 au téléphone), à la place du cadran à graduations et bague qui tourne (l'utilisateur : « ça faut
  changer, ça n'a plus de sens ») ; « Solde du compte » (sans point) qui compte, le gain en vert / rouge et son %, le
  départ ; les trois instruments ; **le parcours** `cptParcoursHTML` — départ → mode boss → objectif, ou départ → buffer →
  payout n°N — : une piste `apProg` (verte, grise pour un cramé), un repère gris à chaque étape intermédiaire, « ✓ » devant
  une étape atteinte, « Tu es ici · N % » (« Tombé ici », « Validé ») en pastille `.ap-badge` qui se cale au bord près des
  extrémités ; **aucune étiquette du parcours n'en chevauche une autre** (bug du 20 octobre 2026 : sur l'Apex 100K PA de la
  démo des testeurs, en mode boss, « Buffer » à 86 % s'écrivait sur « Payout n°3 » ; le buffer d'un financé tombe souvent
  entre 70 et 92 % de la piste) — `cptPcPlacer` mesure la piste et chaque étiquette (au sous-pixel, `cptPcLarg`) : les deux
  bouts restent sous la piste ; une étape du milieu reste sous son repère si elle y tient (au besoin un peu décalée, le texte
  calé du côté du repère), sinon passe **au-dessus de la piste, à son repère** (`.haut`, centrée ou en drapeau ; elle paraît
  à 0,95 s, une fois « Tu es ici » arrivé), sans toucher « Tu es ici » (10 px d'écart, 12 entre deux étiquettes), sinon se
  range **sous la piste juste avant sa voisine**, le texte calé vers son repère (`.vg` / `.vd` : le cas du bug, « Tu es ici »
  à 70 % occupant le dessus), et en dernier recours une rangée de plus (`.r2`, `--rg` ; rare : sur un téléphone de 320 px, une
  piste de 246 px, quand les étapes sont cochées et que « Tu es ici » est au bout) ; la piste et « Tu es ici » ne bougent
  jamais. `cptPcSuivre(h)` après chaque dessin du pupitre (`cptFicheRendre`, et `swdCours` du mode Swing), puis un
  ResizeObserver (la fenêtre, la colonne, une police qui arrive) ; test `comptes.mjs` ;
  **la règle de la firme en pastilles** (`cptRegleChHTML`, à la place des trois faits d'autrefois —
  dernière séance, série, retirable — que l'épuration a retirés : objectif, constance et ce qu'elle demande encore, jours
  de trading ; pour un financé, ce qui reste à tenir avant le payout ; « ✓ » quand c'est tenu) ; la taille du compte en
  mot géant, seul décor) ; **la bande des chiffres** `#modal-kpi` (Séances, Moyenne, Meilleure, Pire, Reste à faire) n'est
  plus montrée dans le nouveau design (épuration : le pupitre et l'analyse les disent ; l'ancien thème la garde) ; le reste de la
  fiche, voir « Sous le pupitre » (clic sur une case du calendrier = la séance ouverte et allumée `cptAllerSeance`) ; le
  reste à faire, les règles et le journal : voir « Sous le pupitre » ; titres de section à icône (tuile grise, symbole
  blanc), « Règles du compte », plus d'or. **Animations** (`cptFicheRv`) : chaque bloc paraît au défilement et ce qu'il contient s'anime
  alors (animations en pause tant qu'il n'est pas vu ; barres, anneaux, chiffres `cptCompterTexte`, cascades) ; un bloc
  déjà vu pendant cette ouverture ne rejoue pas quand une saisie le redessine. Pour un financé, **le reste à faire, le
  prochain payout (`jaugeHTML` enveloppé) et les retraits suivent le même cycle que la carte** (buffer + payout visé sur
  le gain encore dans le compte, avec la règle de payout de la firme ; chez Apex, le champ Buffer règle aussi `apexBuffer`). Une action
  lancée depuis la fiche la met à jour, ou la ferme si le compte est supprimé (`cptFicheSuivre`). Rien en mouvement réduit.
- **La fenêtre « agrandir la courbe »** (`renderChartModal` enveloppé à la fin de `detail.js`, classe `.cpg` sur `.chart-modal` ; l'ancien thème retrouve le contenu d'origine), au style Apple : en-tête à logo, la phase en pastille grise `.ap-badge` (sans point), le sélecteur segmenté Courbe / Séances / Répartition (`.chart-tab`, `setChartMode`), sept chiffres à filets (`computeAccountStats`), la courbe du compte de la fiche (`cpdDessiner`, `cpdBrancherPlot` : un clic ferme la fenêtre et ouvre la séance), les séances (`cpgBarres`) et la répartition (`cpgRepart`) en barres pleines SVG tracées en pourcentages, toutes les séances en cartes neutres à page de calendrier d'Apple (le P&L seul en couleur).
- **La barre du haut de la fiche** (`renderAccountLife` enveloppé dans `fiche.js`, choix de l'utilisateur : « ça fait tache ») :
  Retour, le logo de la firme, le nom, la phase en pastille grise (Challenge / Financé / Live) et l'issue en pastille (Validé
  en vert, Cramé en rouge) — séparateurs « — » / « · » cachés (`.cpt-bar-sr`) : le fil d'Ariane lit « Apex 150K — Challenge
  · Cramé » —, la firme · taille si le nom ne la dit pas déjà, « Dupliquer » en verre (bulle `data-tip`). **La vie du
  compte en frise** `.cpt-vie` (Créé le → Passé le → Cramé le, points creux gris qui se remplissent, traits gris qui
  s'allument, mêmes champs `life-in` et `setAccountDate`, la durée ; au téléphone, une étape par ligne) est descendue dans
  « Le compte » (épuration) : la plaque « La vie du compte » `#cpd-vie` (`cpdVie`), où `renderAccountLife` l'écrit
  (`.cpd-vie-c` ; `.cpt-bar-vie0` cache l'ancienne place). Le titre commence toujours par le nom du compte.
- **La fiche épurée** (demande de l'utilisateur, 14 octobre 2026 : « beaucoup trop d'information et de répétition » ; plan
  en six points approuvé, montré sur la branche, en production le 15 octobre 2026) — l'ordre (`cpdOrdonner`) : **le pupitre** (médaille, solde, gain, trois
  instruments, « Saisir ma séance », la règle en pastilles) ; **le sommaire** (`cpdNavItems` : Séances · Payouts (financé) ·
  Analyse · Le compte, et « + Séance ») ; **les séances**, la plus récente en haut (`cpdJournal` : les dix dernières, puis
  « Voir les N séances plus anciennes » `.cpd-jv`, `CPD.jTout` ; les plus anciennes ont `.cpd-jx` ; une séance ouverte
  d'ailleurs se montre toujours ; la numérotation reste S1 = la plus ancienne) ; pour un financé, **Payouts** (voir plus
  bas) ; **l'Analyse** (`#cpd-ana` : un sélecteur segmenté Courbe · Calendrier · Trades, `CPD_ANA`, `cpdAnaChoisir(v)`, une
  section à la fois `.cpd-anx.on`, ← → Début Fin, le choix gardé dans `localStorage` `jd-cpd-ana`) ; puis **« Le compte »**,
  replié (`#cpd-compte`, un bouton `aria-expanded` ; `cpdCompteBasculer(force)`, gardé dans `jd-cpd-compte` = '1' ouvert ;
  `.cpd-cf` sur le corps le replie ; ses membres `.cpd-cmx` : la vie du compte, les réglages, le drawdown d'un challenge,
  les règles ; le sommaire l'ouvre). **Retirés** (`.cpd-cache`) : la bande des chiffres, « Total réalisé » (`.modal-summary`),
  « Reste à faire » (`#modal-remaining`), l'ancienne jauge (`#acc-jauge`) et l'ancien graphique ; le carnet n'a plus sa liste
  « séance par séance » (`tvSeancesHTML` rend '' en v2) et ses mesures disent ce qu'elles comptent (« profit factor des
  séances » sous la courbe, « Profit factor des trades » dans le carnet). **Payouts** (`cpdRetraitsHTML`, le prochain payout et
  les retraits d'autrefois réunis) : Buffer et Payout visé dans l'en-tête ; **le prochain payout** (`cpdProchainHTML` : le
  reste au cœur de l'anneau, puis « Pour demander le payout n°N » `cpdCondsHTML` — une ligne par condition, le rond plein des
  Rappels quand elle est tenue, `.cpd-co-i`, exempté dans `apple.mjs` comme les coches de la Discipline —, et le rythme) ;
  trois chiffres (Solde, Payouts retirés, Retirable — ou « Avant de pouvoir retirer », `cpdManque` : un montant, ou « 3 jours »
  quand il ne manque que des jours) ; **la règle de payout repliée** (`.cpd-prw` > `.cpd-prb` `aria-expanded`, `CPD_PR`,
  `cpdRegleBasculer` ; ouverte d'office quand la formule est à choisir, devinée, absente du comparateur, ou pour un live) ;
  les payouts, les sorties « payés avec le solde », « Signaler un payout », « Payé avec le solde ». La fiche se réutilise d'un
  compte à l'autre : `cpdOrdonner` retire `.cpd-cmx` avant de le reposer (sinon les Payouts d'un financé ouvert après un
  challenge restaient cachés dans « Le compte » replié). **Le pupitre est une plaque entière** (coins et filet du bas,
  26 px, 22 au téléphone ; remarque de l'utilisateur, 15 octobre 2026 : « pourquoi c'est pas arrondi en bas ») : il était
  soudé à la bande des chiffres, que l'épuration retire ; il ne s'y soude encore que si elle est là
  (`#modal-hero.cpt-fh:has(+#modal-kpi:not(.cpd-cache))`). L'ancien thème retrouve tout (`cpdRestaurer`). Tests :
  `fichedetail.mjs`, `comptes.mjs`, `essai.mjs`, `dd.mjs`, `buffers.mjs`.
- **Sous le pupitre** (`detail.js` / `detail.css`) — **le style Apple** (choix de l'utilisateur, 13 octobre 2026) : des **plaques de verre sombre** `.cpd` (matière `--lg-*`, 24 px) **sans liseré, sans lueur, sans sol ni mot géant** (`.cpd-dec` caché), titrées à la manière d'Apple (`cpdTete` : tuile grise de 32 px au symbole blanc `cpdIco` → `jdSF` par `CPD_SF`, titre en 17 px, phrase en gris) ; dedans, des blocs au remplissage gris d'Apple et les composants du socle (`apAnneau`, `apJauge`, `apProg`, `apBarres`, `apSpark`, `.ap-date`, `.ap-badge`, appelés par `cpdAp`). Vert = un gain, rouge = une perte, orange = l'équilibre, le reste aux libellés d'Apple. **Ordre** (`cpdOrdonner`, ne déplace rien si l'ordre est bon ; l'ancien thème retrouve ordre et blocs d'origine par `cpdRestaurer`, appelé depuis `ficheHero`) : pupitre, bande des chiffres, **sommaire collant** `#cpd-nav` (verre flottant, pouce gris qui glisse, suit la lecture ; `cpdAller`), **la courbe du compte** `#cpd-courbe` (remplace `ficheChart` : cumul séance après séance — pour un financé le gain encore dans le compte, qui redescend d'un losange gris à chaque payout —, objectif, mode boss, buffer et payout n°N en pointillés gris, seuil de liquidation en marches rouges à l'essai, plus gros recul `cpdRecul` en zone grise ; le dessin « cours et volume » : échelle à droite, volume en barres pleines, repères en pastilles grises, la dernière valeur en pastille pleine verte / rouge au chiffre blanc, réticule `#5A5A61`, légende `.cpd-tip` (bulle de macOS), au survol les autres barres en teinte pleine sourde ; légende en traits `cpdLgSw` ; clic / Entrée = la séance ; « Tableau » ; cinq instruments), le **prochain payout** (financé, `cpdJaugeHTML` : le reste au cœur de l'anneau d'Activité, progression `apProg`, séances à ton rythme, date sur la page de calendrier `cpdPage`, rythme en `apBarres`), **le calendrier mois par mois** `#cpt-fcal` (`cpdCalHTML` : cases grises d'Apple, le P&L seul en couleur, aujourd'hui en capsule grise, losange gris les jours de payout ; par jour de la semaine et semaine par semaine en barres pleines autour d'un zéro gris), **le carnet** (`tvBandeau`, `tvCadrans`, `tvGrille`, `tvCourbe`, `tvSeancesHTML` enveloppés en v2, aussi pour le carnet d'une séance : net et cascade brut → frais → net, **la réussite dans l'anneau d'Activité** à trois arcs, **le sens des positions en gris** (▲ Long / ▼ Short ne sont ni un gain ni une perte), gain moyen contre perte moyenne, dix mesures, **trade par trade en barres pleines** (`.cpd-tpt`, SVG en pourcentages, quadrillage plein discret, une colonne de survol par trade `.tv-bar.cpd-wf-c` qui garde la bulle du carnet, `cpdViserBarre`) et, pour une séance, **une carte neutre par trade** `.cpd-tr` ; **séance par séance** en liste groupée (code-barres `apBarres` dans une colonne de 120 px, chevron gris)), **le journal des séances** (`jourResume` enveloppé, `cpdResume`) **en liste d'Apple** (page de calendrier, « S3 », le jour — au téléphone le seul nom du jour —, l'état en mot sans point, icônes grises à `data-tip` dont le micro `.dm.vxk` et le **vrai logo YouTube** `CPD_YT`, la petite courbe `apSpark`, **la note en jauge** `apJauge` — vert de 7 à 10, orange de 4 à 6, rouge en dessous —, P&L, cumul, chevron) ; **la séance dépliée en groupes gris** (`cpdSeancesHabiller` après chaque `renderDays` : le résultat — P&L en grand, l'état en **sélecteur segmenté** Positive / Breakeven / Négative —, la date et son relevé, la note — sa jauge, son mot, les dix notes en sélecteur, seule la choisie porte le pouce gris `.cpd-sel` —, horaires et vidéo, notes et vocaux, le graphique de la séance, **le détail de la séance** en groupe repliable — « ✗ Effacer le CSV » en capsule de verre, les frais en ligne d'Apple, « Ta signature » en pastilles grises (tenu en vert, pas tenu en rouge) ; plus d'équation du risque, retirée). **Plus de capture du graphique** (le graphique de la séance la remplace) : le champ reste caché, un CSV lâché sur une séance va dans son carnet. Le total en piste d'Apple (`--pf`), puis **les réglages en liste des Réglages d'iOS** (`cpdReglagesHabiller` : tuile grise `.cpd-tu`, libellé et précision, champ à droite, dessous au téléphone ; l'ancienne ligne « Buffer et payout (Apex) » `#modal-buffer-config` est cachée en v2 — bug du 15 octobre 2026 : une règle de `detail.css` montrait toutes les lignes des réglages, et elle apparaissait sur chaque fiche, un challenge TPT compris, avec 1 100 / 2 100 ; le buffer et le payout visé se règlent dans la plaque Payouts, pour toutes les firmes —), **le reste à faire** (trois chiffres, puis la piste `apProg` avec le repère du mode boss ou du buffer en filet gris : `cpdResteRendre` redessine ce que `cptResteViz` pose ; plus de carte verte ni de piste hachurée), le drawdown d'un challenge, les règles. **Drawdown et retraits** (`ddPanneauHTML` / `retraitsPanneauHTML` enveloppés : `cpdDdHTML`, `cpdRetraitsHTML`, mêmes chiffres et gestes ; classes des tests gardées : `.dd-c` `.dd-l` `.dd-v`, `.dd-seg`, `.dd-saisie`, `.po-l`, `.po-x`). Drawdown : type en sélecteur segmenté, base en champ « $ », le restant en grand (vert, orange sous 50 %, rouge sous 25 %) et son état en pastille grise, **le matelas en piste d'Apple** (filets à 25 et 50 %), quatre instruments, **le matelas séance après séance** (`cpdDdHisto` : barres pleines SVG, seuils légendés dans la marge de droite, une colonne-bouton par séance = la séance), saisie trailing, explication. Retraits : **une ligne de liste par payout** (page de date, n°, séance, montant en vert et « pour toi », croix ronde grise) ; « Payés avec le solde » de même, montant en rouge. **Les règles du compte en liste des Réglages d'iOS** (`cpdReglesRendre`, `cpdReglesHabiller` : une ligne par règle — tuile grise au symbole blanc selon `CPD_RG_SF`, libellé et précision, valeur à droite, croix au survol, toujours là au doigt —, « Ajouter une règle » en dernière ligne ; les champs d'`index.html` restent éditables d'un clic). Les chevrons de repli de la fiche : le chevron gris d'Apple. Sur la page d'un groupe linké, les notes sur 10 du journal en sélecteur segmenté. Chaque plaque se pose une fois quand on la voit (`.vu`, puis `.fini`), rien en mouvement réduit ; `vert.css` ne touche plus ces vues. Test : `fichedetail.mjs` (et 390 844).
Tests : `comptes.mjs` (le module entier), `fichedetail.mjs`, `cartes.mjs`, `cycle.mjs`, `dd.mjs`, `essai.mjs`, `geoo.mjs`,
`seances.mjs`, `lien.mjs` (et 390 844).

### Les vestiges de l'ancien design (`outils/design/v12.css`)

L'ancien thème « HUD » (cartes en biseau `--chamfer`, angles vifs, pointillés,
barre de couleur à gauche) passe au verre liquide : `html.v2{--chamfer:none}`,
coins arrondis et matière `--lg-*` sur les cartes de Before 30, du total Propfirms, du carnet de trades, de la fiche
compte ; la couleur de chaque carte reste en lueur dans le coin (`--teinte-v12`) ;
les pointillés deviennent des encarts de verre. Polices : avec le nouveau design,
seul Cinzel (le logo) est chargé depuis Google (`#jd-polices`, `data-v1`/`data-v2`
basculés par `jdDesign`) ; Share Tech Mono, Orbitron, Rajdhani et Montserrat
pointent vers Geist (`v2-head.html`), chiffres alignés (`tabular-nums`).
Une nouvelle carte : la mettre dans la liste de `v12.css` (ou utiliser `--lg-*`).
Filet de sécurité `v12.js` : après chaque rendu (et à chaque changement de vue,
sur la vue affichée), tout bloc à fond ou cadre, d'au moins 70 × 26 px, aux
coins < 6 px reçoit `jd-arr` (16 px, 10 px pour les petits ; collé au bord d'une
carte arrondie : seulement les coins communs). Tableaux, champs, graphiques, carte
3D exclus ; `data-carre` exclut un élément. Les petits éléments (14 à 40 px de haut : pastilles,
onglets, petits boutons) deviennent des pilules (`jd-arr-pil`) ou prennent 8 px
(`jd-arr-s`) ; le biseau de l'ancien thème (`clip-path` en polygone) est retiré
(`jd-arr-nc`). Le filet repasse après chaque clic (ce qui s'ouvre sans toucher au
DOM) et reprend un élément dont le code a réécrit la classe. Les pastilles dont la
classe est réécrite à chaque rendu (`rd-tag`, `per-now-tag`, `dc-n`, `dc-sum em`,
`day-st-btn`) ont aussi leur règle explicite dans `v12.css`. Les champs des
registres (`.tbl .cell-in`) ont la matière des autres champs (34 px, coins 10 px).
**Champs nombre sans flèches** (choix de l'utilisateur). Les montants en dollars des registres et du coffre
sont enveloppés dans `span.jd-usd` (le « $ » dans le champ). Les pilules du filet ont
un rayon figé en px (`--jd-arr-r`) ; les bulles (`.ch-tip`, `.tv-tip`) sont hors filet.
Dans les registres, les logos des firmes font 28 px. Les **chevrons de repli**
(`acc-grp-ch`, `dc-ch`, `tv-s-ch`, `tvj-ch`, `drisk-chev`, `hud-moi-ch`) sont des
pastilles de verre rondes au chevron fin, qui pivotent avec un rebond et
s'éclairent d'or au survol.
**Pas de carte derrière les cartes** : une grille de tuiles (`kpi-grid fc-kpi`)
est transparente, et un message vide (`tbl-empty`, `adm-vide`, `st-vide`) posé
dans une carte n'a pas son propre cadre. Le filet ne touche pas aux enfants d'un
parent arrondi qui les découpe (`overflow`). `coins.mjs` vérifie les deux.
Le contour de focus garde la forme de l'élément : son rayon de 4 px ne vaut que pour l'ancien thème (il faisait
d'une pilule qui prend le focus un rectangle, que le filet figeait ensuite à 10 px ; test `csvdepot.mjs`).

### Le carnet de trades et le graphique de la séance (`outils/design/v13.css`)

Le carnet (`#tv-sec` sur la fiche, `.tvj-b` dans une séance) en verre liquide :
tuiles de verre arrondies et espacées (bandeau du net, la première en vedette
dorée ; trois cadrans ; les 12 mesures sur une seule plaque à filets fins ;
P&L cumulé ; séances), libellés en casse de phrase, chiffres Geist alignés.
Anneaux façon iOS (`tvDonut(segs, [valeur, légende])` : arcs arrondis séparés,
chiffre au centre), barres du P&L en dégradé (identifiants uniques `tvCourbeN`).
Le graphique de la séance (`.sg`) est une carte de verre ; unités et fuseaux en
rail à lentille ; légende en pastilles ; Lightweight Charts sans logo
(`attributionLogo:false` ; le pied dit « graphique Minotor », les crédits de la bibliothèque sont dans Mon profil), police
Geist, grille horizontale seule, axes sans filet, réticule d'or, pas de ligne
du dernier prix. Bulles (`.tv-tip`, `.sg-tip`) en verre flouté. Sélecteurs
`:is(#tv-sec,.tvj-b)` : les `.tv-g` des Statistiques et les tableaux de l'admin
ne bougent pas. Sur mobile, la fiche (`#account-page-host .modal-body`) et le
carnet d'une séance rendent de la largeur au graphique.
Sur les **cartes de compte de l'ancien thème** (même fichier ; le nouveau design dessine ses cartes dans
`outils/comptes/`, voir « Les comptes ») : le carnet
(`.acc-tv`) n'est plus qu'une rangée de trois pastilles de verre, sans mention
« Carnet » ni net (choix de l'utilisateur) : nombre de trades (icône dorée), % gagnés
(anneau, pastille verte ≥ 50 %, rouge sinon), longs / shorts (barre fendue verte /
rouge) ; détail dans les bulles `data-tip` ; la petite courbe (`buildEquityChart`) part de 0 $ un pas
avant la première séance, aire en dégradé jusqu'à la ligne de base, verte
au-dessus et rouge en dessous (clipPath), sans étiquettes ni points
intermédiaires, point final seul ; la plaque de la courbe et celle de l'objectif
sont du verre creusé. Au survol d'une séance, l'invite « agrandir » s'efface.

### Propfirms ← comparateur

La page Propfirms (vue `sim`, catalogue `data.catalogue` propre à chaque membre)
reprend les prix du comparateur : une gamme reliée (`cpf:{f,p}`) recopie à
chaque affichage les tailles de la formule (prix avec code officiel, prix
public, activation, objectif, perte max) via `cpfPfSync`, appelé par
`ensureSimShape`. Le reset et le tarif de pack restent saisis par le membre.
`cpf:false` = gamme déliée (prix à la main). Les gammes d'origine se relient
seules (`CPF_PF_LIENS`). Logos des cartes = logos du comparateur.
**Tout le comparateur y est** : chaque formule d'évaluation (prix connus) de
chaque firme publiée a sa gamme reliée (`cpfPfCompleter`, appelé par
`cpfPfSync`), rangée sous la carte de sa firme (une carte par firme, celles qui
manquaient comprises), dans l'ordre du comparateur (`cpfPfRang`) et sous le nom
de la formule. Une gamme retirée ou déliée ne revient pas
(`data.catalogueRetires`, clés « firme/formule »). Au-delà de 3 types de compte
(ou si leurs noms dépassent 30 caractères en tout), le rail des gammes devient
une liste maison (`.pf2-gam.liste`). Plus d'éditeur de catalogue à l'écran :
`cpfPfAjouter`, `cpfPfPerso`, `cpfPfRelier`, `cpfPfDelier` restent dans le code
sans bouton. Facturation au
mois : `CPF_PF_MENSUEL` / `cpfPfMensuel` (Phidias : mensuel sauf « OTP »).
Sources : `outils/comparateur/cpf-pf.js` et `cpf-pf.css` (même injection).
**La page Cycles au style d'Apple** (`outils/cycles/cycles.js` et `cycles.css`, préfixe `cy2-` ; choix de l'utilisateur, 13 octobre 2026 ; avant : la salle de contrôle) : dans le nouveau design, `renderSim` dessine l'en-tête (« Le comparateur » en capsule de verre), **le pupitre** `#cy2-salle` (le verre sombre du site, sans sol, halo, faisceau ni point « en direct » ; le nom du cycle en mot géant, le seul de la page, à une taille qui suit sa longueur `--n` pour tenir ; les cycles en sélecteur segmenté d'Apple — les mêmes `.cyc-tabs .cyc-t`, glisser-déposer, Alt+← →, le cycle choisi sur le pouce gris —, « + Cycle », Renommer et Supprimer en boutons ronds de verre ; ce que coûte le cycle en grand qui compte, ≈ en € ; l'économie des codes promo en vert sur le chiffre seul ; « Ajouter des comptes » en capsule teintée d'or ; la composition : la barre du cycle en segments pleins gris, puis une ligne par firme — son logo tel quel, son nom, sa barre pleine grise (un coût n'est ni un gain ni une perte), sa part ; au survol, les autres barres passent à leur teinte sombre ; « Tout le plan » : une colonne par cycle, une barre pleine grise, le cycle affiché sur le pouce gris ; six instruments à filets, tuiles d'icône grises, remise et activations sur `apProg`), **le panier** `#cy2-pan` (la liste groupée d'iOS : une ligne par achat, colonnes alignées d'une ligne à l'autre par `subgrid` — logo, firme, formule · taille, sa part sur la piste grise, quantité − / +, total et détail, × ; « Vider le panier » en capsule teintée de rouge, `jdConfirmer`) et **les prop firms** (une carte d'Apple neutre par firme : ni liseré, ni lueur, ni rang en filigrane, ni inclinaison — le logo dit la firme ; sans logo, son sigle sur une tuile à sa couleur, grise si la firme est verte ou rouge, `cy2TeinteHex` → `--ft` ; un filet un peu plus clair quand elle est dans le cycle ; ce que tu détiens chez elle en pastilles grises, validés en vert et cramés en rouge sur le mot seul ; formules en sélecteur segmenté jusqu'à trois, au-delà la liste maison au bouton menu d'iOS `.cy2-f-chev` — ses deux chevrons seuls : la flèche de la liste maison (image de fond de `v10.css`, qu'`apple.css` laisse) y est retirée, sinon les deux se brouillaient en un signe cassé (bug du 14 octobre 2026) ; tailles en tuiles grises au prix du comparateur en vert, la choisie sur le pouce gris et son prix en blanc ; code promo en verre doré ; ce que la firme pèse dans le cycle en pastilles grises). Le plan, cycle par cycle (`#sim-recap`) : une ligne de liste par cycle et sa piste pleine grise. L'ancien thème garde l'ancienne page. Injecté par `python3 outils/comparateur/injecte.py` (styles avant `responsive.css`). Test : `cycles.mjs` (et `pfcpf`, `pftout`, `cycdrag`).
**La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 16 octobre 2026 : « la même chose pour la partie cycle », après
l'équation, la Discipline et les Statistiques) : en vue les montants, les états, les graphiques et les gestes ; une phrase qui explique
ou redit passe dans la bulle (`data-tip`) de ce qu'elle explique et reste lue par un lecteur d'écran (`.cy2-sr`, visuellement caché,
défini dans `cycles.css` pour toute la page ; ce qui porte une bulle d'explication a le curseur d'aide, `.cy2-tt`) — la phrase de la
page (bulle du titre « Cycles »), « un clic ouvre un cycle » (bulle des colonnes de « Tout le plan »), ce que montre la liste des prop
firms (bulle de son titre ; « 12 firmes » reste), d'où vient le prix d'une carte (« Prix du comparateur : formule … chez … », bulle du
prix ; la note ne reste en vue que pour une formule sans taille), « Monte la quantité pour ajouter cette taille au cycle » (bulle du +
d'une taille pas encore prise : « Ajoute un compte de cette taille au cycle »), « Aucun compte chez elle » (« 0 compte en cours » le
dit), la phrase du plan cycle par cycle (bulle de son titre) ; pour la cagnotte et les conseils, voir « Réinvestir ses payouts ». Les
états vides (panier vide, cagnotte vide) gardent leurs explications. Texte en vue à 1 440 px : 12 754 → 8 331 caractères, la page de
7 473 à 6 499 px. Ne pas remettre ces phrases en vue. Tests : `cycles.mjs` et `reinvest.mjs` (« la forme simplifiée », MESURE).
La cagnotte des payouts, le plan conseillé et les tranches : voir « Réinvestir ses payouts » plus bas (`reinvest.mjs`).
**La caisse** (d'avant la page Cycles d'aujourd'hui, qui ne la montre plus ; le code reste : `simCaisseHTML`, styles `.spn` en fin de `outils/design/v8.css`) :
en haut de la page, un seul panneau de verre sous le titre « Ton panier » — les cycles en pilules sur une ligne dans un rail en pilule (rayons emboîtés ; `v6.css` impose 28 px aux `.cyc-tabs`, surchargé par `:is(#jd-v12,…)`)
(`simCyclesHTML`, mêmes `.cyc-t` déplaçables, Renommer / Supprimer en icônes), à gauche les lignes
du panier (logo, firme, formule · taille, quantité − / +, total et détail, ×) ou un panier vide
avec « Voir les prop firms », à droite l'addition (total en or, en €, Comptes / Remise / Resets /
Activations / HT / TVA, durée des abonnements − / +, « Vider le panier »), et « Tout le plan » en
pied quand il y a plusieurs cycles. Sur mobile l'addition passe au-dessus. L'ancien rendu
(`sim-tot`, `#sim-panier`) ne sert plus qu'à l'ancien thème (`.sim-v1`).

### Réinvestir ses payouts : la cagnotte, le plan, les tranches (`outils/cycles/reinvest.js` et `reinvest.css`)

Demande de l'utilisateur (13 octobre 2026) : « selon les payouts sortis, des conseils en termes d'investissement et de cycles
à prendre, et décider combien de pourcentage d'un payout est destiné au réinvestissement, pour adapter les cycles, les
subdiviser ». Dans la page Cycles (nouveau design seulement ; l'ancien thème n'a rien), dessiné avec elle par `cy2Rendre` :
`rvHautHTML` avant le pupitre du cycle, `rvTranchesHTML` sous le panier, `rvCouvHTML` dans le pupitre du cycle, `rvLier`
(gestes). Préfixe `rv`, état `RV`. **Au style d'Apple, comme le reste de la page** (verre sombre du site ; ni liseré, ni
sol, ni point « en direct », ni mot géant — le nom du cycle reste le seul de la page ; **aucune couleur d'identité** : le
bleu d'avant est retiré, la cagnotte est grise) : le vert d'Apple pour un gain (payout reçu, la part pour toi, une économie),
le rouge pour une dépense, l'orange pour ce qui dépasse (la cagnotte trop engagée, le symbole d'alerte du pack) ; l'or pour
la seule action principale (« Créer les N tranches ») ; sélecteurs segmentés et pastilles au pouce gris, boutons capsule et
ronds de verre, interrupteur d'iOS (`.rv-sw`, inscrit dans les exceptions des contrôles de `vert.mjs` et `apple.mjs`),
curseur au pouce gris clair (le blanc n'est pas un accent), tuiles d'icône grises, symboles façon SF Symbols (`RV_SF`,
`rvIco`, `rvSym` ; sans le jeu, le tracé au trait `RV_IC`), la date d'une tranche en page de calendrier d'Apple (`.ap-date`,
`rvDateTuile`), pistes et barres pleines et opaques, verdicts et états en pastilles grises (`À privilégier` plus claire).
- **Ta cagnotte** (`#rv-salle`, pupitre, `data-casse="non"`) : **la part de chaque payout réinvestie** — curseur maison
  (`role=slider` : flèches, Maj, PageUp / PageDown, Début / Fin, souris ; enregistré au lâcher), − / +, choix 20 / 30 / 50 /
  75 / 100 % — et **payout par payout** (`rvPayoutsHTML` : un clic sur la part retourne la carte : 0 / 25 / 50 / 75 / 100 %,
  − / +, « Part globale », Échap) ; le disponible en $ et en € (`jdTaux`), sa formule (mis de côté − payé par la cagnotte),
  ce que les tranches en réservent, l'exemple du payout moyen, **le rythme réel** (dépenses ÷ payouts) ; le grand livre mois
  par mois (barres pleines : pour toi vert, mis de côté gris, dépensé en comptes rouge ; la cagnotte en trait gris clair
  façon Bourse, ni aire ni point au bout) ; six
  instruments ; **le grand livre** mouvement par mouvement (`#rv-livre`, « Repartir de zéro » → `jdConfirmer`, « Reprendre
  tout l'historique »).
- **La cagnotte est une enveloppe** (`rvLivre`) : dans l'ordre des dates (un même jour, le payout d'abord), chaque payout du
  registre (`accounting.payouts`, **le reçu**) y verse reçu × part ; chaque dépense de prop firm (compte, reset, activation,
  abonnement : `rvNature`) y puise ; vide, la dépense est avancée « de ta poche » et la cagnotte reste à 0 (elle ne doit
  rien). **Hors cagnotte** : plateformes, données, formation (mots du libellé, ou ligne sans firme ni compte), l'achat payé
  avec le solde d'un financé (`payeSolde`), tout ce qui précède le premier payout (ou la date « repartir de zéro »). Une
  ligne = un mouvement : rien n'est compté deux fois.
- **Les conseils** (`rvHisto`, `rvPlanCalc`, `rvRaisons` — une lecture de l'historique réel, jamais une prédiction ni un %
  de chances) : firme par firme, challenges validés (passés ou devenus financés) / cramés / en cours, délai création →
  verdict, payouts reçus et dépenses ; un score interne (réussite et reçu ÷ dépensé, ramenés vers la moyenne du trader tant
  que l'échantillon est court : (validés + 2 g) / (terminés + 2), (reçu + 300 × son rapport moyen) / (dépensé + 300)) ;
  **verdicts** (`rvVerdict`) : **À privilégier** (un payout et reçu ≥ dépensé, ou ≥ 3 terminés à un taux ≥ max(30 %, sa
  moyenne) — et score ≥ 0,98), **À écarter** (≥ 3 terminés sans validé ni payout, ou taux ≤ max(15 %, moitié de sa moyenne)
  avec reçu < 30 % du dépensé), Peu d'historique (< 3 terminés, aucun payout), Dans ta moyenne, Jamais essayée. **Base
  prudente** tant que l'historique est court (moins de 4 challenges terminés, sauf 1 payout et 2 terminés) : réserve de
  30 %, 50K au plus au meilleur prix pour 1 000 $ de drawdown, 3 comptes au plus par tranche, les firmes où il a réussi
  puis les mieux notées du comparateur qu'il n'a jamais essayées.
- **Le plan proposé** (`#rv-plan`) : libre = disponible − ce que les tranches réservent ; réserve = min(libre, disponible ×
  réserve) (20 % par défaut ; 10 / 20 / 30 %) ; le reste s'engage. Une firme si la somme est courte, une 2ᵉ si elle paie 3
  comptes de la 1ʳᵉ et que son score fait ≥ 70 % du sien, une 3ᵉ si elle en paie 10 ; parts selon le score. Chez chacune
  (`rvChoix`) : sa meilleure taille (≥ 3 terminés, au-dessus de sa moyenne), sinon l'habituelle, sinon le 50K — chez une firme
  où il n'a jamais pris cette taille mais en a validé une autre, celle-là — ramenée plus petite si elle ne tient pas dans la
  somme ; la formule qu'il connaît (`acc.cpf.p`), sinon la moins chère. **Plafonds de comptes du comparateur**
  (`comptesMax` : « 20 PA max », « 5 simultanés »… moins ses comptes actifs `simParc` et ceux déjà réservés ; une firme au
  plafond est laissée de côté et dite). **Tarif de pack** (`prix5` dès `SIM_PACK` comptes d'une taille dans une tranche,
  comme `panierCalc` : le total d'une tranche est celui du cycle créé). Puis **1 à 4 tranches** (3 par défaut) d'un coût
  proche : la première maintenant, les suivantes espacées de **la médiane de ses délais de verdict** (3 au moins, bornée à 5 –
  30 jours ; sinon 14), jamais un samedi ni un dimanche (`rvPlus`) ; un plan récent se poursuit (numérotation, la suite attend
  le verdict de la dernière tranche). « Pourquoi ce plan » : une phrase chiffrée par conseil ; la phrase en tête (`rvPhrase`) ;
  « Et si ton prochain payout était de… » (simulation : rien ne se crée) ; « Créer la tranche N » / « Créer les N tranches »
  (`rvCreer`, `jdConfirmer`) → des cycles comme les autres, plus `rv` (un « Cycle 1 » vide devient la tranche 1). **Ce que tes
  payouts te permettent** (`#rv-perm`) : par firme le verdict, ses faits, son compte et combien la somme en paie (×N) ; les
  firmes jamais essayées repliées. « Pourquoi ce plan » : chaque raison à son symbole gris (une firme : son logo). Le plan se replie en une bande (`RV.plie`, `localStorage` `jd-rv`).
- **Tes tranches** (`#rv-tr`) : les tranches en cartes, sur le remplissage gris (celle du cycle affiché au filet un peu plus
  clair ; Ouvrir, « C'est acheté » → une dépense par compte en comptabilité, marquée `rv`, Clore / Rouvrir) ; une dépense de la même firme, à un prix proche (± 20 % ou le prix public), datée du jour de la tranche ou
  après, vaut un compte acheté (`rvTranchesCalc` : celles marquées pour la tranche d'abord, chaque dépense une seule fois) ;
  ce qui reste à acheter reste **réservé** dans la cagnotte. **Scinder** le cycle affiché en 2 à 4 tranches (aperçu au coût
  réel, avec le surcoût quand le pack ne joue plus), **Fusionner** des cycles (aperçu ; le nom d'avant la scission revient),
  l'interrupteur maison « payé par ta cagnotte » sur n'importe quel cycle.
- **Données** : `data.reinvest = {v:1, pct, parPayout:{id du payout: part}, depuis, reserve, tranches, maj}` — sans réglage
  rien n'est écrit (30 % affiché « part par défaut ») ; un cycle du plan, scindé ou payé par la cagnotte porte `rv = {grp, t,
  quand, cree, cagnotte, fait}` ; une dépense créée par « C'est acheté », `rv` = l'id de son cycle.
- **À valider avec l'utilisateur** (valeurs de départ) : part de 30 %, réserve de 20 % (30 % en base prudente), 3 tranches,
  14 jours sans délai connu (5 – 30), 3 comptes par tranche en base prudente, les seuils des verdicts et du score, `comptesMax`
  lu comme un plafond du plan, les mots qui mettent une dépense hors cagnotte, la tolérance de prix (± 20 %).
- **La forme simplifiée** (16 octobre 2026, avec le reste de la page) : la formule du disponible (mis de côté − payé par la
  cagnotte), « tout est libre » et l'avance de ta poche dans la bulle du chiffre ; l'exemple chiffré de la part (« Sur ton payout moyen
  de … ») dans la bulle de son titre ; le rythme réel dans la bulle de son instrument (`rvReelTxt`) ; « un clic sur la part la règle pour
  ce payout seul » dans celle de « Payout par payout » ; la phrase de « Ce que tes payouts te permettent » dans celle de son titre (« $X à
  engager » reste en vue) et les faits de chaque firme (« 3 validés sur 6 terminés · … ») dans celle de son verdict ; la phrase du plan
  coupée après sa première phrase (la réserve et ce qui reste libre, redits au pied du plan, pour un lecteur d'écran) ; la raison de
  « Base prudente » dans sa pastille ; les phrases du grand livre, de « Tes tranches » et de « payé par ta cagnotte » dans celles de
  leurs titres ; la raison du surcoût d'une scission dans sa bulle (« Scindé, le cycle coûte $X de plus » reste). **« Pourquoi ce
  plan » se replie** (`RV.pq`, `rvPqBascule`, gardé dans `jd-rv` avec le plan replié) : un bouton (« 7 raisons », leurs symboles et
  logos en rang, chevron, `aria-expanded`) ; la liste reste dans la page, `hidden`. Texte en vue de la cagnotte et des conseils :
  5 305 → 3 032 caractères.
Injecté par `python3 outils/comparateur/injecte.py` (juste après `cycles.*`). Test : `reinvest.mjs` (et 390 844, 360 740) — la scission
et la fusion s'y vérifient sur une tranche composée par le test (6 Apex 50K au tarif de pack) : le plan proposé change avec la date
(les promos du comparateur), et le 16 octobre 2026 sa tranche 1 n'avait plus de quoi faire jouer le pack.

## La synchro Tradovate (`outils/tradovate/` + `extension/tradovate-minotor/`, demande de l'utilisateur, 17 octobre 2026)

« Est-il possible de synchroniser directement via Tradovate les comptes ? » — puis « on le fait ». Les trades arrivent
**en direct** dans Minotor pendant la séance, par une **extension de navigateur** qui lit, **en lecture seule**, le flux
que l'onglet `trader.tradovate.com` du trader reçoit déjà. On ne passe pas par l'API de Tradovate (fermée aux comptes de
prop firms : il faut être partenaire NinjaTrader) : on observe ce que la page reçoit. C'est la voie étudiée avant de coder
(workflow de recherche, étude dans le bloc-notes de la session). **Avant un lancement public** (voir « À faire » plus bas) :
un essai sur un vrai compte de prop firm et une demande écrite à NinjaTrader. Le code côté Minotor, lui, ne fait rien tant
qu'aucune extension n'est présente ET qu'aucun compte n'est relié : il est sans risque en production.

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
dans `profilRendre`) **seulement si l'extension est là, si un compte est relié, ou pour les admins** (avant le lancement
public, un membre sans l'extension ne voit rien). **Piège** (bug de la 0.1, masqué par le test d'alors) : `currentUser`,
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
  par Tradovate » (sinon « trades importés » comme avant).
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
  (le profit split, `cptaPayoutSync`) et la vitrine des certificats ; le retrait garde `tvp` (l'id de la proposition). Une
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
`explorer.*` (styles avant `responsive.css`).
- **Au choix du trader** (Communauté → Mon profil → Modifier le profil → Confidentialité, sous « Ma story » : `cmlReglagesHTML`,
  lu par `cmlReglagesLire`, appliqué par `spEnregistrer` → `cmlApresReglages`) : « En direct pendant que tu trades » (éteint par
  défaut), le différé (5 · 10 · 15 min, sélecteur segmenté) et « Montrer mon net » (éteint par défaut) n'apparaissent qu'une fois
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
  abonnés »), « EN DIRECT » ou « Terminé », « Différé de 5 min · depuis 14:50 » ; **ses trades sur les vraies bougies du contrat**
  (`sgCharger` / `sgCreer` / `sgTradesPrimitive`, comme le graphique de la séance ; **les bougies aussi s'arrêtent au différé**),
  sa position ouverte (l'entrée seule) ; Trades et gagnants, le net (s'il le montre) sinon **les points** (« le net reste privé »),
  la position (« Short 1 · depuis 15:31 », ou « à plat, avec le différé ») ; relue toutes les 30 s.
- **À vérifier sur un vrai compte** : que les positions et les trades de la synchro arrivent assez vite pour qu'un direct de 5 min
  « vive » (le différé s'ajoute au retard de l'onglet Tradovate).
- Test : `cmdirect.mjs` (1440 900, 390 844 ; Firestore simulé de `sfmock.mjs`, heure fixée, bougies simulées).

### À faire avant un lancement public (dans l'étude)

1. **Un essai sur un vrai compte de prop firm** (Apex ou Lucid) : les `buyFillId/sellFillId` du relevé « Performance »
   égalent-ils les ids des fills ? Le brut recalculé égale-t-il le `pnl` au centime ? L'instantané couvre-t-il la journée
   en cours seule (d'où les trous quand l'onglet est fermé — le CSV reste le filet) ? `fillFee` est-il rempli sur les
   comptes de démo des firmes ?
2. **Écrire à NinjaTrader** (accès partenaire en lecture seule ; leur appli référence un serveur OAuth `mcp-demo/mcp-live`).
3. **Sortir les carnets du document** `users/{uid}` (1 Mo) avant d'ouvrir la synchro à des comptes copiés, **et** regrouper
   les copies d'un groupe linké par signature dans les Statistiques (chaque compte aura ses propres ids de fill). Non fait
   dans cette première version : limitation à documenter au trader.
4. Politique de confidentialité sur `minotortrading.com`, fiche du Chrome Web Store, déclaration « Limited Use ».

### Tests

- `node outils/tests/tvxparse.mjs` — le cœur de lecture sur des trames synthétiques (long, short, retournement,
  idempotence, archivage, paire sans contrat qui attend, comptes, soldes ; 0.5 : le solde du compte et son heure, les positions
  ouvertes et leur heure d'ouverture — long, short, à plat, une position d'un autre jour).
- `node outils/tests/tvxsw.mjs` — le service worker dans un bac à sable Node (`chrome.*` simulé) : file, comptes vus,
  `ready`/`envoyer`, origine, l'accusé trade par trade (la course), `maj`, la republication de chaque minute qui n'écrit
  rien, l'élagage à 10 jours, **le redémarrage** (un worker neuf sur le même disque retrouve tout), et **l'historique** (le
  relevé Performance capté : gardé, livré au seul compte relié, accusé par empreinte, pas de remous si on le rouvre, un plus
  complet repart, un compte non relié gardé mais pas livré, survit au redémarrage et s'élague) ; 0.5 : les soldes et les
  positions des seuls comptes reliés, une position qui réveille Minotor puis se redit chaque minute, un solde qui baisse sans
  trade qui le réveille.
- `node outils/tests/tvxe2e.mjs 1440 900` — **la vraie extension chargée dans Chromium** (`--load-extension`, sans
  réseau vers Tradovate : la page `trader.tradovate.com` est simulée avec une CSP comme la vraie, ses sockets vont vers
  127.0.0.1:9, les trames sont posées sur la vraie socket enveloppée ; `minotortrading.com` est routé vers l'index du
  dépôt) : la détection, la socket native intacte, la socket du marché jamais lue, la liaison par la liste de choix maison,
  le trade du jour, un trade en direct (environ 1 s), **le worker arrêté pour de bon** (`ServiceWorker.stopAllWorkers`, un
  marqueur prouve qu'il repart à neuf) puis le trade suivant, la synchro en pause puis reprise, l'onglet Minotor fermé puis
  rouvert, le popup, et **l'historique** (le trader ouvre son relevé Performance — un XHR cross-origin avec un jeton en en-tête
  que le crochet ne lit jamais, servi par Playwright avec CORS — : le worker le capte, les trades passés arrivent sur la carte,
  le trade du jour n'est pas doublé, les séances passées créées, rouvrir ne double rien) ; 0.5 : **une position ouverte** dans
  la page Tradovate jusqu'à l'horloge du Mode Trading de Minotor (puis à plat, elle s'en va) et **le solde d'un financé qui
  baisse de $1,500 sans trade** jusqu'à « Payout détecté ». Sur l'extension 0.1, il échoue dès le trade en direct.
- `node outils/tests/tvsync.mjs 1440 900` (et 390 844) — le côté Minotor de bout en bout, en simulant les messages de
  l'extension : détection, `ready`, un lot avant liaison n'écrit rien, la liaison (sans plancher `depuis`), l'arrivée (mêmes id
  que le CSV, sens et brut, fuseau, bulle, séance créée), dédoublonnage par id et par signature, garde `depuis` (posée à la
  main), contrôle de complétude, fuseau de New York, le panneau Mon profil, et **l'historique** (le relevé Performance d'un
  compte relié importé par `tvLire` — tout le passé sur la carte, sans doubler l'existant ; un relevé d'un compte non relié
  ignoré ; rejoué, aucun doublon).

## Le pack Founder (`.claude/skills/founder-*`, demande de l'utilisateur, 14 octobre 2026)

« J'aimerais intégrer ce skill » : les onze skills de [Jakeschincariol/founder-skill](https://github.com/Jakeschincariol/founder-skill)
(licence MIT, commit fd9385b du 6 octobre 2026), recopiés tels quels, chacun avec son `LICENSE` et, en fin de `SKILL.md`, une section
ajoutée « Règles propres à ce projet (seventrading) » : réponses et documents en français (les clés des JSON, les colonnes des CSV et
les briefs des acheteurs restent en anglais : les outils les lisent), rien d'écrit hors de `founder/`, rien d'inventé sur Minotor (prix,
budget, chiffres : on les demande), aucune promesse de gain ni conseil d'achat ou de vente, montants en dollars (un montant en euros
converti au taux de Minotor). Ils testent une idée d'entreprise (ou Minotor lui-même) avant d'y mettre de l'argent, dans cet ordre —
chacun peut aussi tourner seul et lit ce qui est déjà dans `founder/` :
`/founder-board` (le conseil : trois sous-agents, une lentille chacun — l'offre, le monopole, le produit —, score et vote) →
`/founder-competitors` (concurrents et créneau libre, sources publiques) → `/founder-consumer` (le panel : 100 acheteurs simulés, un
sous-agent chacun, par vagues de 10 ; `--quick` = 20, à proposer avant) → `/founder-pricing` (Van Westendorp sur les réponses du
panel) → `/founder-offer` → `/founder-cfo` (`founder/numbers.json` : marge, point mort, année 1, trésorerie) → `/founder-marketing` →
`/founder-brand` → `/founder-ops` → `/founder-launch` → `/founder-plan` (`business-plan.md`, verdict calculé sur les chiffres :
Profitable / Not yet / Incomplete).
- **`founder/`** (à la racine) reçoit tout : **jamais servi par Vercel** (`founder` dans `.vercelignore`) et suivi par git (le dépôt est
  privé) pour survivre à la session ; `founder/LISEZMOI.md` le dit.
- **Les outils** (Python 3.8+, bibliothèque standard, sans réseau) : `founder-cfo/unit_economics.py`, `founder-consumer/panel.py`,
  `founder-pricing/van_westendorp.py`, `founder-plan/compile.py`. Ils se lisent entre voisins (`../founder-cfo/unit_economics.py`,
  `../founder-board/lenses.md`) : garder les onze dossiers côte à côte. `.claude/skills/.gitignore` écarte leur `__pycache__`.
- **Mettre à jour** : recopier les dossiers `skills/founder-*` d'un nouveau commit en gardant le `LICENSE` et la section ajoutée de
  chacun, puis relancer leurs tests sur un miroir (`tests/`, `.claude-plugin/`, `README.md`, `LICENSE` du clone, et `skills/` = nos
  copies) : `python3 -I -m unittest discover -s <miroir>/tests -t <miroir>/tests` (29 tests ; l'un refuse tout tiret cadratin dans
  les skills, nos ajouts compris).
- Les acheteurs simulés disent oui trop facilement (le skill le dit) : une piste, jamais une preuve ; confirmer avec de vrais traders.

### Le panel de testeurs (`.claude/skills/minotor-testeurs`, demande de l'utilisateur, 14 octobre 2026)

« Qu'il teste Minotor Trading comme si c'était des traders, pour voir s'ils arrivent à tout comprendre, si ça leur est
utile, quelle section est plus utilisée qu'une autre », puis « qu'il se balade sur le site directement » :
`/minotor-testeurs` (notre skill, pas celui du pack). Des traders simulés pilotent **le vrai Minotor** et rendent un
questionnaire ; chaque geste est noté.
- **La salle de test** (`outils/tests/testeurs-salle.mjs`, ports 8790 pour la page et 8791 pour les commandes) :
  `index.html` servi en local, un onglet Playwright par testeur (1440 × 900, ou 390 × 844 au doigt), mouvement réduit,
  heure de Paris. Les données du marché viennent de l'API de la production (gardées 15 s à 5 min, partagées) ;
  Firebase, les autres sites et l'IA des news (`api/explique`) sont coupés, un lien vers un autre site est arrêté et dit.
  **Le trader de démonstration** (`testeurs-demo.mjs`) :
  - Thomas (ThomasNQ), treize comptes :
    - challenges : trois Apex 50K copiés en groupe « Copy Apex », un Topstep 50K en mode boss (`TOP-21-C`), un Tradeify 50K dans le rouge ;
    - deux validés, trois cramés ;
    - financés : l'Apex 100K PA (`APX-05-F`) et un Lucid avec leurs payouts, un Topstep XFA cramé ;
    - un TPT PRO+ live.
  - Autour des comptes :
    - un carnet de trades MNQ sur cinq semaines, dépenses et payouts sur huit mois ;
    - six règles de Discipline, les objectifs de `OBJECTIFS_JS`, la stratégie de l'équation (micro, NQ) ;
    - la Communauté simulée de `sfmock.mjs`.
  - Et encore :
    - `ESSAI_DD` éteint comme en production ;
    - le relevé `releve-du-jour.csv` du jour (`releveDuJour`).
  **Ce que voit un testeur** (`testeurs-observer.js`, injecté dans la page) :
  - l'écran (les écrans connus par sélecteur ; une fenêtre inconnue, devinée par ce qui couvre le milieu de l'écran, prend son titre ; sinon la vue) ;
  - le texte visible ;
  - les éléments numérotés (`data-tst`), rangés Barre du haut / Menu / Bande défilante / Page / Fenêtre / Par-dessus, libellés par `aria-label`, texte ou `data-tip`, avec leur état ;
  - une capture (`founder/testeurs/captures/<id>/`).

  **Les commandes** (`testeurs-nav.mjs <id> <commande>`) : ouvrir, regarder, clic (n° ou texte), survoler, ecrire, touche, defiler (`defiler menu` / `defiler menu haut` pour le menu de gauche, qui défile seul), fichier, tache, bilan, fermer.

  **Le journal** (`founder/testeurs/journaux/<id>.jsonl`) : vues, gestes, clics sans effet, erreurs de la page, tâches.
  Ne jamais arrêter la salle par `pkill -f` (le motif tue le shell qui le lance) : `kill $(cat founder/testeurs/salle.pid)`.
- **Les testeurs** (`traders.json` : cinq segments, débutant en challenge, multi-comptes, financé expérimenté, temps
  partiel, scalpeur des annonces ; 65 % sur ordinateur) sont des sous-agents **`Explore`** en `sonnet` : un
  `general-purpose` reçoit CLAUDE.md, qui lui dirait tout de Minotor, et ne testerait plus rien. Explore n'écrit pas de
  fichier : le questionnaire revient en message final, rangé par `testeurs.py save <id>`. Chacun : une dizaine de gestes de
  découverte, deux sections imposées (`A_VOIR`, pour couvrir le menu), quatre tâches sur sept (15 gestes au plus
  chacune), puis le questionnaire (par section vue : ce qu'il comprend, clarté, utilité, fréquence, ce qui le perd ; mots
  flous, top 3, la moins utile, frein, manque, recommandation sur 10).
- **Les tâches** (`taches.json`, chacune vérifiée dans la page à sa fin, champ `verif`, réponse comparée à la vérité) :
  ajouter un challenge Apex 50K, le gain du mois (payouts − dépenses), le feu du jour et la taille sur le Topstep, enregistrer
  sa séance du Topstep (saisie ou relevé), le prochain payout de l'Apex 100K PA, le bilan du soir (cinq règles sur six),
  le 50K le moins cher (tout compris, activation comprise, ou au prix d'achat seul : les deux comptent).
- **`testeurs.py`** (`init`, `briefs`, `check`, `save`, `tally` → `resultats.md` / `resultats.json`) et le rapport
  `founder/testeurs/rapport.md` ; `sections.json` dit ce que chaque section fait vraiment. Captures, relevé et journal de
  la salle hors de git (`founder/testeurs/.gitignore`).
- **Le premier tour (14 octobre 2026, douze testeurs)** : `founder/testeurs/rapport.md` (et `resultats.md`). 46 tâches
  réussies sur 48, recommandation 6,9 / 10, aucune erreur de la page en 600 gestes ; la fiche d'un compte et le tableau de
  bord sont les plus utiles, l'Équation du risque la moins claire (2,3 / 5). Ce qui revient : un bloc « Aujourd'hui » en tête
  de l'accueil (onze sur douze), l'accueil trop long, « Saisir ma séance » à portée de main, une phrase « payout possible
  aujourd'hui », un champ « prix payé » dans l'assistant, moins de jargon (mode boss, Empire, Cycles, jalons). L'import d'un
  relevé recalcule sans le dire les frais des séances déjà dans le carnet (barème de la firme) : le solde bouge plus que la
  séance. Rien n'a été changé dans Minotor : le rapport propose, l'utilisateur choisit. Le pilote a révélé deux défauts de la
  salle, corrigés avant les autres (le menu qui ne remontait pas, la clé du « moins cher » ; sa réponse revérifiée) ; au
  téléphone, la salle touche maintenant l'endroit de l'élément (`touchscreen.tap`) : une liste de choix de la maison ne
  prend pas le geste elle-même, P006 n'avait pas pu l'ouvrir.
- Test : `python3 -I outils/tests/testeurs_outil_test.py`.

## Tests

Tests navigateur Playwright dans `outils/tests/` (Chromium déjà présent dans
les environnements Claude Code web : `/opt/pw-browsers/chromium`).

```
cd outils/tests && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install
node geoo.mjs            # cartes 320×599
node sfeed.mjs 1440 900  # le Fil : stories, compositeur, posts, likes, commentaires, une séance publiée (et l'enveloppe quand Firestore refuse), le profil façon Instagram, le classement des payouts (et 390 844, « strict » pour des règles strictes)
node cmune.mjs 1440 900    # Explorer → la séance du jour à la une : la fiche (titre, trader, compte, quatre chiffres, Voir la séance, Rejouer, likes), l'écran (les bougies du MNQ, les trades, la courbe du P&L, la séance en gris derrière, les heures de Paris), le rejeu (le net de $0 au net de la séance, marche après marche, la tête de lecture et son heure), une fois par visite, la souris qui lit le P&L, Rejouer, un clic qui ouvre la publication, sans bougies (la courbe en marches), mouvement réduit ; rien ne déborde (et 390 844, JD_CLAIR=1)
node cminsta.mjs 1440 900 # la Communauté façon Instagram : les sections du Fil (Tout · Séances · Payouts · Analyses, Macro · Micro, « Pour toi » en menu), partager sa séance = son graphique relié au compte (un seul « Partager » dans le raccourci, plus de puce « Graphique », publiée avec sa séance — le même net — et montrée en graphique ; une séance saisie à la main part sans graphique), l'enveloppe d'une séance et de son graphique (1 900 caractères, le texte en garde 400), la catégorie en pastille, le repartage, la bande d'un payout certifié, l'annonce et son verdict, le carrousel (« 2/3 », la troisième image qui attend, la visionneuse ← →), le graphique relié au compte (monté quand on le voit, petit et immobile, « Agrandir » : unités, trades, Échap), noter une séance (souris, clavier, la moyenne), repartager puis retirer, partager en un clic un payout (son certificat dessiné tout seul), un challenge validé, son graphique, trois images, une annonce, une news ; Explorer (le titre et Trouver vos traders ; à la une : ses cartes et leurs points, le défilement seul, la pause, un point qui prend la main, ← → et le focus, « Voir le profil » ; les traders à découvrir : Pour toi, les plus suivis et leurs rangs, les plus performants au clavier, jamais un montant ; Par prop firm et la feuille d'une firme, Échap ; les filtres de la mosaïque ; les vignettes d'À explorer (une séance en petit : ses bougies, ses trades, la courbe du P&L ; son auteur en tête, le jour au bout de la ligne du bas ; une citation, son auteur au pied ; rien de relu en revenant ; un mur ne redit pas l'auteur) ; pseudo, numéro et son empreinte, lier / retirer, la règle « annuaire » absente, autour de moi et dans ta ville, apparaître, contacts ; la mosaïque et la publication en grand ← → Échap), mon mur ; rien qui déborde, rien de natif, aucun title (et 390 844 : cibles de 40 px)
node cmplein.mjs 1440 900 # la Communauté en plein écran : l'entrée par le menu (la barre et le menu de l'app s'effacent), les rubriques, la recherche (« / »), l'Activité, « Le marché » (six puis « Voir les 4 autres », les tons — la volatilité et le taux en gris —, l'heure de Paris), « Aujourd'hui » (« Commenter »), les tendances, un $cashtag (le lien, le filtre, sa carte, ceux qui l'ont tradé, « Publier sur $NQ »), les nouvelles publications en direct (la pastille, posées en tête sans recharger), Échap qui quitte ; le mode clair ; rien de natif ni qui déborde (et 390 844 : la barre d'onglets du bas, la bande des marchés)
node cmmsg.mjs 1440 900   # les messages privés : la boîte (Principal, Demandes, non-lus, pastille), une conversation (jours et heures de Paris, « Vu »), envoyer, recevoir en direct, « écrit… », liker d'un double-clic, une demande (accepter, supprimer, bloquer, débloquer), envoyer une publication à plusieurs, nouveau message, « Message » d'un profil, la bulle d'un message reçu ailleurs, Échap, la règle absente ; les envois difficiles (le premier message pendant que la conversation se crée, un message refusé qui ne disparaît pas, « Pas arrivé · Renvoyer », un message retiré, la lecture refusée et son bandeau) ; rien de natif ni qui déborde (et 390 844)
node regles/conversations.mjs 8085 # la règle Firestore des conversations dans l'émulateur de Google (le jar et @firebase/rules-unit-testing installés hors du dépôt ; 50 scénarios)
node regles/complet.mjs 8095   # le fichier de règles complet de la console (regles/firestore.rules) dans l’émulateur : les 50 scénarios des conversations, 18 sur les mentions et le Pass publié, 35 sur la suspension d’un membre (ce que lit et écrit un membre suspendu, ce que les admins effacent) et 28 sur les règles d’avant (131) ; une erreur de syntaxe est dite tout de suite
JD_FIREBASE=<paquet firebase> node regles/messages.mjs 8097 # les messages privés avec le VRAI SDK Firebase 10.12.0 et les règles publiées dans l'émulateur : le premier message pendant que la conversation se crée, un message refusé (« Non envoyé · Réessayer »), un message perdu (« Pas arrivé · Renvoyer », l'autre le lit), deux appareils (jamais « Pas arrivé » pendant un envoi ni après un message retiré), la lecture refusée (bandeau, Réessayer) ; LAT=150 N=8 : la latence d'un vrai réseau
node cmcoms.mjs 1440 900  # les commentaires : liker un commentaire (votes.<uid>.c, un second clic le retire, un like refusé qui revient), répondre (la mention, le bandeau, rangée sous le commentaire du haut, re = son identifiant — « strict » : la règle refuse re, l'enveloppe le garde —, replier, répondre à sa réponse, Échap, supprimer), en grand (le like, répondre, Échap qui cesse de répondre sans fermer), le certificat d'un payout entier dans la publication en grand (une image, puis un carrousel) ; rien de natif, aucun title (et 390 844)
node cmreplays.mjs 1440 900 # les Replays (le Reel du trading) : la rangée du Fil après la deuxième publication (affiches 9:16 dessinées quand on les voit, ni repartage ni profil privé, les plus récentes d'abord) et ses sections (Séances oui ; Payouts, Analyses, Enregistrés, #tag non), le lecteur (dialogue, écrans inert, « 1 / 6 », le focus, la boucle, un clic = pause, ← →, la barre glissée, Espace, double-clic qui like dans Firestore, enregistrer, suivre, commenter par-dessus puis Échap, ↓, molette, Début / Fin, Tab gardé, ? bloqué, Échap qui rend le focus à l'affiche), l'auteur → son profil, l'onglet Replays du profil, Explorer sous « À la une » (par réactions), le mode clair (lecteur et affiches sombres), le mouvement réduit (l'image du résultat, Lire), le Swing (Tout oui, Positions non) (et 390 844)
node cmvivant.mjs 1440 900 # le Fil plus loin : les sondages (afficher, voter, changer d'avis, un like qui garde le vote, un sondage fini ; le compositeur — idées, refus dits, Entrée qui ajoute une réponse, quatre au plus, la durée au clavier, publier, sd ou l'enveloppe en strict —), les traders pour toi après la sixième publication (× et le focus), « Tu es à jour » (sa place, son texte, pas dans Enregistrés), épingler (le menu, social.epingles et public.epingles, retirer, la quatrième refusée, le mur épinglé d'abord), répondre à une story (pas la sienne, la pause, le message privé, la bulle, Échap) (et 390 844, « strict »)
node svtest.mjs 1440 900 # la page profil façon Instagram : la photo ronde, publications · abonnés · abonnements (la liste en feuille), bio, prop firms, 4 semaines, les records à la une, l'année et côte à côte en feuilles, Aperçu (le mur) et Trophées, une tuile en grand (← →, Échap rend le focus), Suivre, mon profil (Enregistrés), depuis le fil (et 390 844)
node svabo.mjs           # profils privés, demandes d'abonnement
node svprive.mjs         # passage en privé
node sfreg.mjs           # réglages Comparer / story, recherche
node socprive.mjs        # profil privé : bandeau du classement / Comparer, « Passer en public », taille du partage
node commu.mjs 1440 900   # Communauté : les six rubriques (Le Fil, Explorer, Le Pass, Classement, Comparer, Mon profil) en sélecteur segmenté d'Apple (pouce gris, ni couleur d'identité ni liseré ; au téléphone, six colonnes aux noms courts), compositeur en barre de saisie, pupitre sans montant, pouls, Fil, profils sans montant, feuille d'édition, Ta présence ; à chaque étape rien ne déborde, aucun libellé hors de son bouton, aucune étiquette qui en chevauche une autre, aucun bloc écrasé, rien de natif, cibles de 40 px (et 1280 800, 390 844, 360 740)
node profil.mjs          # Mon profil
node cycdrag.mjs         # pastilles de cycle déplaçables (Propfirms)
node cycles.mjs          # la page Cycles : pupitre, panier, cartes des prop firms, la forme simplifiée (bulles et lecteur d'écran, MESURE) (et 390 844, 360 740)
node reinvest.mjs 1440 900 # réinvestir ses payouts (Cycles) : la cagnotte exacte sur des données construites (hors cagnotte, avant le premier payout), la part globale (choix, clavier, souris) et payout par payout, le grand livre (repartir de zéro), les verdicts (la firme qui réussit en tête, celle qui échoue écartée, sa taille), le plan (réserve, plafonds du comparateur, tarif de pack, tranches au rythme de ses verdicts, jamais un week-end), simulation, créer les tranches, achats lus en comptabilité, « C'est acheté », clore, scinder et fusionner (au coût réel), payer un cycle par la cagnotte, base prudente, sans payout, mouvement réduit, ancien thème ; la forme simplifiée (ce qui explique dans des bulles et lu par un lecteur d'écran, « Pourquoi ce plan » replié — souris, clavier, gardé —, rien n'est perdu, MESURE) ; rien de natif, aucun title, rien qui déborde, cibles de 40 px (et 390 844, 360 740)
node lien.mjs            # comptes linkés : groupe, CSV commun, notes, groupe Live titré « Live » (et 390 844)
node lienfiche.mjs        # CSV : la page du groupe → tous ses comptes, la fiche d'un compte → lui seul
node lkvider.mjs          # effacer les CSV de tout un groupe : une séance ou tous les carnets (et 390 844)
node lienwiz.mjs         # lier des comptes dès leur création (assistant)
node seances.mjs         # pas de jours : séances seules (la plus récente en haut), fiche « Reste à faire », pas de séance le week-end
node planreel.mjs 1440 900 # ton plan face au réel : la taille (une position renforcée, un NQ = dix micros, ta saisie), les horaires (la fenêtre de la Discipline, sinon les heures de ta stratégie), les annonces (je coupe, je réduis, je les trade), une journée au stop, en mini ; seulement les comptes visés ; rien d'écrit ; « Tes comptes aujourd'hui » de l'équation et son décompte, le débrief (sa ligne, son texte), le Mode Trading, les bulles (et 390 844)
node debrief.mjs 1440 900 # le débrief qui s'écrit tout seul : en tête de la séance dépliée, ses chiffres (positions, net, gagnants, durées, taille), ses règles de la Discipline, ce qui change de tes habitudes (plus de trades, taille, début plus tôt, perdants tenus plus longtemps), le texte prêt, « Ajouter à mes notes », « Ta note sur 10 », « Ton vocal » ; la fin de séance en notification « Ta séance est prête » (une seule), qui ouvre la fiche et la séance ; pas de débrief sans relevé ; avant cinq séances ; ni title ni natif, rien ne déborde (et 390 844 : cibles de 40 px)
node seancev.mjs 1440 900 # les séances vérifiées : le moteur (la synchro, l'historique capté, un relevé déposé, en partie, le P&L retouché, des frais négatifs, une séance swing), la synchro qui confirme un trade du relevé redit à l'identique (pas un trade qui diffère, rien de doublé), un relevé capté déjà là ; le profil public (sv par jour) et le 12e champ des trades partagés ; la fiche (le sceau du journal, le débrief et sa pastille, une séance en partie) ; la Communauté (v:1 publié et sa pastille, une séance en partie sans, l'enveloppe, une publication d'autrefois, le pouls, le mur), Comparer (à côté du pseudo, le résumé, Par compte, rien ne déborde, le sceau seul au téléphone), le Classement (une ligne, ta place classé ou pas, la légende), le profil (le sien, un autre, sans séance vérifiée) (et 390 844)
node tvnouveau.mjs 1440 900 # le nouveau compte Tradovate détecté tout seul : la devinette (préfixes, financé « PA- », surnom, taille, rien d'inventé), la cloche et sa bulle une fois par compte, la feuille (firme devinée et d'où, phase, formule, taille, le compte du comparateur, l'achat ; clavier, Tab gardé), « Créer et relier » (le compte de l'assistant, ses règles, relié, l'extension prévenue, son achat au prix du comparateur, Mes comptes, la bulle, ses trades qui arrivent), une firme à choisir et un financé sans achat, « Il existe déjà », « Ignorer », Échap, Mon profil (« Créer dans Minotor ») ; rien de natif, aucun title, rien ne déborde (et 390 844 : la feuille du bas, cibles de 40 px)
node story.mjs 1440 900   # ta séance en story : « Ta story » au pied du débrief, la feuille (l'aperçu qui se joue, trois interrupteurs, le focus), le dessin instant par instant (la marque, les bougies qui défilent, les trades en points sans le net, le résultat, la fin signée minotortrading.com ; avec le net, le net en grand), une vraie vidéo verticale 1080 × 1920 de 15 s, « Télécharger », Échap, une séance sans trades (et 390 844)
node cmdirect.mjs 1440 900 # en direct dans la Communauté : l'écriture (éteint par défaut ; seulement les trades de la synchro des comptes reliés, d'aujourd'hui, sortis depuis plus que le différé — 5, 10, 15 min — ; une copie d'un groupe n'en fait qu'une ; la position passé le différé ; le net seulement si on le montre ; fini au bout de 30 min ; une écriture au plus toutes les 30 s ; règle refusée : rien ne repart), la lecture (seulement les traders suivis, frais, pas finis), l'anneau (le rail du Fil — toi d'abord, à la place de la story —, la photo du profil, Explorer ; il s'allume et s'éteint à sa place, le compositeur garde ce qui est tapé), la visionneuse (les bougies coupées au différé, le net privé en points ou montré, la position, « Ce que voient tes abonnés », Échap), les réglages de Modifier le profil (allumer, le différé, le net, la règle vérifiée tout de suite, éteindre, sans synchro) ; aucun title, rien de natif, rien ne déborde (et 390 844 : la feuille du bas, cibles de 40 px)
node veille.mjs 1440 900  # le compte qui se met à jour tout seul : l'objectif atteint (le jour, l'heure du trade qui l'a franchi) et le drawdown touché en cours de séance (sous le seuil EOD alors que la clôture est remontée), rien pour un trailing ni sans drawdown ; une notification par proposition, qui ouvre la fiche ; la plaque en tête de la fiche, « Valider le challenge » au jour atteint (passedAt), « Marquer cramé » avec le jour et la raison écrite, « Pas cramé » qui la fait taire ; un relevé qui arrive relit les comptes ; la carte (« Drawdown touché ? », 320 × 599) (et 390 844)
node video.mjs 1440 900   # la vidéo d'une séance lue sur le site : liens reconnus (YouTube sous toutes ses formes, Vimeo, Twitch), affiche puis lecteur dans la séance, aperçu qui suit la saisie, lien enregistré au changement, un lien qui ne se lit pas ici, la vidéo qui continue quand la séance se redessine (et reprend à son instant sans moveBefore), pause d'une séance repliée, la feuille (champ, aperçu, enregistrement, texte refusé), le lecteur direct au doigt (et 390 844)
node seance.mjs 1440 900  # « Saisir ma séance » : le pupitre (aussi d'un compte validé ou cramé, arrondi en bas), la ligne « Saisir une séance » en tête du journal (la pastille du titre cachée, pas de ligne sur un journal vide), la feuille (à la main : jour, résultat, montant, note ; mise à jour sans doublon ; date ancienne rangée en tête ; relevé CSV → aperçu → séance ouverte ; séance d'un relevé au P&L gardé), clavier, « + Séance », barre collante, compte linké, journal vide, menu ⋯ d'une carte, ancien thème (et 390 844, 360 740)
node vocal.mjs 1440 900  # vocaux des notes de session : enregistrer, texte dans les notes, lecteur, annuler, supprimer, sans retranscription, micro refusé, fiche fermée, groupe linké, copie Firestore (et 390 844, 360 740)
node dd.mjs              # drawdown EOD/trailing/sur le solde (le gain du jour qui remonte le seuil, le plus haut entre deux trades d'un relevé, figé au départ, la veille qui le voit touché au bon trade, la fiche et son explication), validation Financé/Live + buffer, payouts (le dernier effacé retire « Payout sorti »), Live dans la liste des comptes
node essai.mjs           # production : fonctions à l'essai éteintes, payouts et Live actifs
node sccmp.mjs 1440 900  # Communauté → Comparer : un menu déroulant par trader (replié), Regroupé par défaut (« ×N comptes ») / Par compte, rail de dates (45 jours : il défile dans sa case, Comparer tient dans la page), bougies, rejeu, plein écran, repli, couleurs, rien ne déborde (et 1280 800, 390 844, 360 740)
node sccl.mjs 1440 900   # Communauté → le Classement façon Lucid (nos couleurs) : la Gloire par défaut, les trois choix (Gloire · Payouts · Challenges validés, Aujourd'hui · Cette semaine · Ce mois · Depuis le début, Tous · Mes abonnements, au clavier), la période en chiffres, le podium (le champion et ses 12 mois, les 2e et 3e, médailles visibles), le classement complet dans l'ordre, Ta place, les records (le challenge validé le plus vite) ; seuls les payouts certifiés comptent (« Certifier »), les challenges validés publiés jour par jour (comptes réels) ; aucun montant (3 × 2 × 4 combinaisons), profils privés exclus (et 1280 800, 390 844, 360 740)
node pass.mjs 1440 900     # le Pass de la Communauté (passdemo.mjs : un mois d'octobre et le Pass des autres) : l'onglet et la capsule, la saison et le niveau recalculés à part, la piste à deux voies (réclamer, Fin / Début, le focus), « Tout réclamer » (les succès sans Gloire), les coffres (ouvrir : dialogue, focus, Tab, Échap ; acheter), l'Agora, la collection (porter un cadre — le Fil, le Pass publié —, « Sans cadre », vendre), les défis et les succès, l'activité, le niveau dans la cloche, la carte en image 1080 × 1350, le Classement de la Gloire (podium, ligues, records, Ta place, clavier), le profil d'un autre (bannière, titre, citation, carte), mouvement réduit ; rien de natif, aucun title, rien ne déborde (et 390 844 ; JD_CLAIR=1 : en clair)
node mentions.mjs 1440 900 # taguer un trader : « @ » ouvre la liste (combobox, clavier, souris, Tab, Échap), le lien vers le profil, men et mentions/ (publication, commentaire), la cloche, l'Activité, sans la règle « mentions » (et 390 844 : la liste sur toute la largeur)
node graphe.mjs          # graphique de la séance (bougies simulées) : 5 minutes par défaut (sgTfDefaut, 1 h au-delà de 57 jours ; sgTfFin = la minute pour la story), 1 min au choix, 1440 900 et 390 844
node comparateur.mjs     # comparateur, guides, admin Firmes (et 390 844 pour mobile)
node clairswing.mjs 1440 900 # le mode clair sur le mode Swing : le cockpit, Mes comptes et la fiche en Swing, une feuille de position, la Discipline, le comparateur, la Communauté, Mon profil, les sections Swing venues de main (Statistiques, Calendrier, Objectifs, comptabilité, coffre-fort, Empire, Cycles, Mode Trading) — chaque texte lisible, aucun bloc resté noir (clairaudit.mjs, le contrôle partagé avec clair.mjs)
node cpfswing.mjs 1440 900 # les deux comparateurs : les données (les firmes de futures et leur nuit, les programmes du swing seul, le forex et la crypto — chaque firme son site, son levier, ce qu'on y trade, ses formules qui gardent la nuit, leurs prix, l'objectif de la 2e étape, la règle officielle, des plateformes connues ; les formules du forex fermées chaque soir une fois financé, seulement au Scalping), le Scalping d'abord (ouvert sur les futures, le marché Tout · Futures · Forex et CFD · Crypto au clavier, aucun programme du swing seul, le rail des tailles d'avant, « La clôture » — celle d'E8 Signature et de FundingPips sans l'option —, les guides et leurs mots pour le scalpeur), puis le Swing (seulement les comptes qui gardent la nuit, sur « Tout », La nuit · Nuit et week-end au clavier, les firmes rangées par marché, les autres repliées, le rail tenu sur une ligne, la fiche d'un compte de forex — levier, ce qu'on y trade, ses étapes —, la comparaison qui dit la nuit une fois), le marché remis à zéro au changement de mode, les guides de chaque mode, le Mode Trading (pas de flat pour un compte qui garde la nuit), le cockpit Swing (« Où swinguer » et le comparateur), les correctifs swing-2026-10, forex-2026-10-19, dd-solde-2026-10 et marches-2026-10 sur un Firestore d'avant le swing, d'après le swing, où le premier lot du forex est déjà posé et sur celui de la production du 19 octobre (`cpf-forex-prod.json` : une fois, par le premier admin ; les plateformes du forex et de la crypto sans écraser celles de l'admin), l'admin (Marché, Levier, swing seul, étapes), rien qui déborde, aucun title, rien de natif (et 390 844)
node pftout.mjs           # Propfirms : toutes les formules et firmes du comparateur du mode (le Scalping sans le swing seul, et le forex ou la crypto seulement avec un compte chez une firme de ce marché — un compte HyroTrader y fait entrer la crypto, pas le forex ; le rangement par enseigne : Tradeify 247 n'est pas Tradeify, Apex Trader Funding reste Apex ; le Swing seulement les comptes qui gardent la nuit, et au catalogue ce que Cycles peut montrer)
node pfm.mjs 1440 900     # les prop firms de PropFirmMatch : leurs données (logo, popularité, avis, formules, prix, nuit), le moteur des payouts sur chacune, les noms (surnoms, libellés de banque, noms trop courants), le comparateur, le correctif pfm-2026-10-24 (une fois, par le premier admin), le monde (Cnossos), le barème, l'onboarding (les futures d'abord), le centre d'ajout (les firmes du membre d'abord) (et 390 844)
node pfcpf.mjs           # Propfirms ← comparateur : logos, prix reliés
node logos.mjs           # logos des firmes : cartes, barre défilante, menus, compta, stats
node logoforme.mjs       # aucun logo de firme étiré (toutes les vues, fenêtres et listes ; mesurés au repos, animations d'entrée finies ; et 390 844)
node menus.mjs           # aucun menu natif : souris, clavier, doigt, suggestions
node verre.mjs           # cases à cocher, calendrier, mois, horloge en verre liquide
node orverre.mjs          # aucun bouton d'or plein : tous en verre doré discret (vues et fenêtres, pseudo-éléments compris ; et 390 844)
node coins.mjs           # aucune carte à coins carrés (vues, fenêtres, onglets ; 390 844 pour mobile)
node carnet.mjs           # carnet de trades et graphique de séance : captures, rien ne déborde (et 390 844)
node comptes.mjs 1440 900 # Challenges / Financés / Live : pupitre, recherche qui garde la main, menu ⋯ (souris, clavier), liste triable, financés, fiche (parcours, calendrier, blocs au défilement, cramer / supprimer depuis la fiche), l'arrivée par le menu depuis une autre page jouée une seule fois (le gain des cartes et le net du pupitre à leur valeur, jamais « $0 ») ; le parcours de la fiche sans aucune étiquette qui en chevauche une autre, à 1440, 1280, 390 et 360 px (l'Apex 100K PA de la démo des testeurs, un challenge 150K en mode boss à 95 %, puis 416 étapes posées : le buffer d'un financé de 2 à 98 % face à « Tu es ici » de 0 à 120 %, un challenge à chaque avancement, le drawdown d'un live ; la piste et « Tu es ici » jamais touchés, l'ordre des étapes gardé ; une piste qui rétrécit, suivie par le ResizeObserver) (et 390 844)
node fichedetail.mjs 1440 900 # la fiche épurée : ordre (séances, payouts, analyse, « Le compte » replié), sommaire collant (Séances · Payouts · Analyse · Le compte, il ouvre « Le compte »), les onglets de l'analyse (souris, clavier, choix gardé), « Le compte » qui s'ouvre et se replie (la vie du compte dedans), courbe (survol, clavier, tableau, payout du financé, recul), calendrier mois par mois (flèches), carnet (cascade, anneau de réussite, trade par trade, plus de liste des séances), journal (la plus récente en haut, dix puis « Voir les N plus anciennes », notes en jauge), Payouts du financé (le prochain payout une fois, la règle repliée qui se déplie), la ligne « Buffer et payout (Apex) » cachée (même sur un financé Apex : le buffer est dans les Payouts), aucune bulle title (et 390 844)
node cartes.mjs           # cartes : toutes à 320×599, carnet en trois pastilles sinon code-barres des séances, action + menu ⋯, bulle de la courbe ; P&L négatif, le signe devant le dollar (carte, fiche, fenêtre du graphique, repères sans chevauchement), saisies échappées, choix de la barre qui défilent au téléphone (et 390 844)
node cptapay.mjs          # payouts → comptabilité (profit split), séances repliées à l'ouverture (le journal de la fiche)
node paygrp.mjs           # payouts : plusieurs comptes / groupe linké, montant global, profit split saisi (et 390 844)
node payreg.mjs           # registre des payouts : demandé / reçu / frais, liaison registre ↔ compte
node buffers.mjs 1440 900 # la règle de payout de chaque firme (comparateur) : buffer, plafond (fixe, par n°, levé), part du gain, objectif, minimum ; le live de Take Profit Trader et sa règle PRO+, un live d'une autre firme sans règle ; formule devinée ou à choisir dans les Retraits ; migration des buffers recopiés ; le minimum de 500 $ d'Apex et son correctif posé une fois dans Firestore par le premier admin (jamais par un membre) ; le payout visé = le minimum de la firme (Apex 50K, Lucid Flex 25K : disponible à +1 000 $, retirable 50 % du gain plafonné à 1 000 $) ; validation ; carte et fiche (et 390 844)
node jours.mjs 1440 900   # les jours et la constance des prop firms (et les jours en cases : carte, fiche, conditions du payout, bulles, le cinquième jour qui remplit tout ; et 390 844) : lecture des règles du comparateur (jours de trading, jours gagnants au minimum de la taille, tous les N jours, cycle en gain, cohérence par n° de payout), le cycle d'un financé (rien de retirable tant qu'il manque un jour, l'attente), un challenge (jours minimum, constance qui porte l'objectif), les cartes (Lucid, TradeDay, Topstep) en 320 × 599
node cycle.mjs            # financé : buffer → payout n°N → dispo, après retrait le cycle repart ; mode boss en dollars ; la médaille suit l'étape (« payout n°2 », « payout prêt »)
node livetpt.mjs 1440 900 # le compte live de Take Profit Trader (PRO+) : sa règle (aucun buffer, 90/10, chaque jour dès le premier, EOD malgré le trailing hérité du PRO), le drawdown de l'exemple de l'utilisateur (le payout du jour sort après la clôture : 1 800, 1 800, 1 700, puis 1 550), les payouts du compte le même jour, un jour sans séance, le cycle (prochain gain, disponible, à reprendre, tout le gain, un payout visé qui reprend la main), ce qu'il resterait demain, la veille (un payout n'est pas une perte), le financé PRO et un live Apex inchangés ; la carte (320 × 599, Payouts, Drawdown, Retirable), la fiche (le parcours devient le drawdown, la plaque « Chaque jour, dès le premier », la règle PRO+), « Signaler un payout » à 90 %, l'accueil ; créer un compte live : l'assistant (le récapitulatif PRO+ — EOD, aucun buffer, 90/10, chaque jour —, Financé ↔ Live, les étapes, le compte créé et ses règles ; un financé PRO garde le PRO), un challenge validé en Live, l'onboarding, le nouveau compte Tradovate ; les règles d'un live d'autrefois remises au PRO+ (une fois, pas une règle retouchée, pas un financé) (et 390 844)
node solde.mjs            # financé TPT 25K : buffer de la firme (1 500 $), retirable, anneau = gain dans le compte ; « Payé avec le solde » (pas un payout, dépense à 0 $, annulation) (et 390 844)
node activ.mjs            # frais d'activation du financé à la validation d'un challenge ; financé numéroté si son nom est pris
node compta.mjs           # comptabilité : trois vues dans la page (Vue d'ensemble · Mois par mois · Journal, au clavier ; le menu reste sur « Comptabilité » et rouvre la vue d'ensemble) ; la vue d'ensemble (le bilan, tes prop firms et tes dernières opérations côte à côte, le graphique ; au téléphone, les opérations d'abord et les firmes qui défilent ; un clic sur une firme ouvre son journal) ; le journal façon Wallet (une ligne par opération sans champ, les mois et leur total, un lot ×N, la recherche qui garde la main, le menu des firmes, la période, CSV des dépenses et des payouts, le compte par son nom) ; la feuille « Modifier » (dans la colonne ou par-dessus la page, Enregistrer, abandonner les changements, le statut, un payout et ses frais, supprimer, un lot et ses achats, rangée en quittant le journal, son brouillon gardé) ; « Mois par mois » et « Tout le mois dans le journal » ; « Ajoute tes dépenses passées » (court, × qui le range pour de bon ; entier sur une compta vide ; une capture déposée dessus ouvre le centre d'ajout et lit chaque achat) ; la compta vide qui dit quoi faire (et 390 844, 360 740)
node cpaj.mjs             # centre d'ajout : saisie groupée, factures lues, tableau collé, comptes sans achat, lots
node cpaocr.mjs 1440 900   # la lecture des captures : PaddleOCR dans son worker sur les 27 captures du banc (factices/banc/, chaque ligne à sa date, à son montant, à sa firme, rien en trop), la lecture seule (dates sans année ou relatives, montants sans symbole, Débit / Crédit, deux devises, en-têtes de jour, cartes côte à côte, statut dessous), l'avancement de la préparation, la capture défilée lue par tranches, aucune tâche longue, le cache du navigateur, la photo HEIC, Tesseract en secours quand le worker manque
node cpahisto.mjs 1440 900 # les historiques dans le centre d'ajout : une ligne par achat (historique de commandes sombre : 8 achats sur 10 lignes, l'échouée et la remboursée écartées et dites ; factures claires ; relevé de banque : les seuls débits des prop firms, convertis en dollars ; capture de téléphone en cartes), les montants (ni l'année, ni un n° de commande, ni une taille), l'ordre de la capture, deux achats le même jour restent deux, la firme qui ne se lit pas choisie d'un clic, une dépense par achat et un fichier au coffre, la capture réimportée décochée, un historique de payouts, une facture seule inchangée ; les tableaux collés (statut payé / remboursé, produit en libellé, euros convertis, CSV américain à « Paid at » et « Order ID », la prop firm choisie d'un clic dans l'onglet, Markdown, relevé de banque, « Nombre » = quantité, sans en-tête) et une page copiée sans colonnes, fiche par fiche, dépenses ou payouts ; les applis de banque en texte (le nom au-dessus de la date, N26, « Oct 3, 14:32 », « 03/10 » sans année, les libellés coupés ou derrière un intermédiaire, PayPal, Wise, la page d'une firme aux montants signés, un relevé mêlé) ; les lignes écartées dépliées et « Ajouter quand même » (et 390 844)
node cpapay.mjs           # centre d'ajout en mode payout : compte financé, demandé → reçu, lien au compte
node cpstatut.mjs         # statut des achats, dans la feuille du journal : lu sur le compte (payé ×N, un clic ouvre sa fiche), à la main (le menu de l'issue : souris, clavier, Échap qui ne ferme que lui, un second clic le referme), relier à un compte suivi (et 390 844)
node bilan.mjs            # bilan pour le comptable au style d'Apple : la fenêtre (focus, Échap), les pages A4 (rien ne déborde, « page N sur M », aucun titre seul en bas d'une page, un tableau coupé reprend ses en-têtes), « Page N sur M » ‹ ›, la période (souris, clavier, Choisir), le nom et le taux qui suivent, une section retirée, le PDF (autant de feuilles A4 que de pages, rien d'autre d'imprimé), le CSV (et 1024 768, 390 844, 360 740)
node dscauto.mjs 1440 900 # la Discipline qui se coche toute seule : chaque règle mesurable lue sur les trades du jour (taille d'une position, horaires de la fiche et des règles, nombre de trades, perte max du jour, à plat pendant les annonces, équation posée avant le premier trade, journal), la preuve et sa bulle, le mental à la main, une journée pré-remplie qui n'est pas un bilan, « Le reste est respecté », « Ta saisie », un relevé qui arrive (tvAppliquer) et relit la journée, le Mode Trading, un jour d'avant la première lecture en lecture seule, rien en mode Swing, « Configurer » (Trades par séance, les annonces fortes, « Se cochent seules »), une journée entièrement lue qui devient un bilan (et 390 844)
node disc.mjs             # Discipline : la forme simplifiée (aucune phrase d'explication en vue, chacune en bulle et lue par un lecteur d'écran ; chiffres, anneau, cases et actions en vue), reprise des règles, bilan du soir par compte, Configurer (et 390 844, 360 740)
node obj.mjs              # Objectifs : semaine / mois, cartes, historique, Configurer (bibliothèque, portée, cible), suppression, suggestions (et 390 844)
node lexique.mjs          # le dictionnaire au survol : le moteur (formes, pluriel, sigles, faux amis), le HTML intact, ce qui n'est jamais souligné, une fois par texte, un texte ajouté / modifié / retiré, la bulle (définition, catégorie, dans l'écran, ne prend pas la souris, curseur), le clic sur le mot (sa fiche ; pas dans ce qui se clique, pas en sélectionnant, pas sur le texte neuf qu'un bouton redessine sous la souris), le défilement et le bouton qui la rangent, Mon profil → Préférences, le dictionnaire, l'ancien thème, la lecture en tranches, rien au doigt
node learning.mjs 1440 900 # Learning, la bibliothèque du trader : le contenu (63 leçons, identifiants, liens, quiz, jamais un conseil ni une source interdite), le menu, le pupitre, les onglets au clavier, l'accueil (Commence ici, Reprendre, parcours, aujourd'hui, rayons, réviser), la bibliothèque (rayons, niveau, signets, annonces, prop firms), une leçon en pleine page (sommaire, liens vers le dictionnaire et les leçons, quiz à la souris et au clavier, lue au défilement, signet, ← →, Échap qui ramène à l'endroit quitté et rend le focus, un autre appareil qui écrit), une stratégie, une annonce, un parcours, la recherche, le quiz des leçons, les données, les schémas sans chevauchement, les tableaux en cartes au téléphone ; rien qui déborde, rien de natif, cibles de 40 px, mouvement réduit (sans argument : aussi 390 844, 360 740 ; JD_CLAIR=1 en clair)
node dico.mjs 1440 900   # le dictionnaire et la révision dans Learning : la recherche du haut qui filtre le lexique et garde la main (flèches, Entrée, Échap), catégories, A → Z, fiche (liés, Dans Minotor, Dans Learning, favori, ← →), cartes mémoire (retournement, répétition espacée, série), quiz du lexique (score, correction, record, erreurs en cartes), les anciens liens « dico », palette et G puis D, rien ne déborde, rien de natif (sans argument : aussi 390 844, 360 740, 1280 800)
node marche.mjs 1440 900   # Statistiques → Le marché : les séances fabriquées (marchefab.mjs), le moteur recalculé à part (performance, volatilité, mois, nature des séances, jours), « Mes trades · Le marché », chaque partie et le sommaire qui suit la lecture, les heures lues à la demande, la carte des mois au clavier et ses bulles, les périodes (30 ans éteint pour l'or), la liste des marchés (Échap), Comparer (dix lignes, le tri), une source muette et « Réessayer », jamais un conseil ni une source nommée, rien de natif ni qui déborde, cibles de 40 px, mouvement réduit, le mode Swing (et 390 844)
node marchestrat.mjs 1440 900 # Statistiques → Le marché, lu pour ta stratégie : chaque calcul refait à part (la fenêtre, les retours, la cassure d’ouverture, le gap, la Silver Bullet, la bougie de 8 h), le marché de ta stratégie ouvert par défaut, la partie après le bilan, ses pastilles et ses blocs, les heures dites à Paris, « Les heures » éclairées, une stratégie à soi, un autre marché, Ma stratégie refermée qui relit la partie, une source muette ; rien de natif ni qui déborde (et 390 844)
node argent.mjs 1440 900   # Statistiques → Argent réel : le moteur sur une comptabilité construite (payouts reçus − dépenses de la période, la jumelle, avant la période, depuis le début, le point mort, les natures, les firmes, la part des firmes), la rubrique après Résultat (question, réponse, quatre chiffres, cinq blocs, « Comptabilité »), le sommaire, le viseur à la souris et au clavier (la bulle sans identifiant de compte), « Depuis le début », une période sans mouvement, une comptabilité vide, six firmes puis le reste, absente en Démo, le Swing (les lignes du swing, le filtre d'un compte, la part d'un payout groupé) ; rien de natif, rien qui déborde, cibles de 40 px (et 390 844 ; JD_CLAIR=1 en clair)
node stats2.mjs 1440 900   # Statistiques : le moteur sur des données construites à la main (espérance, profit factor, équilibre, quartiles, recul et temps pour le rattraper, sur-trading, durées, taille après une perte, perte max du jour, règle de constance du comparateur), seuils d'échantillon, l'essentiel en quatre chiffres (réussite en anneau d'Activité), le coach (une seule action dorée), une seule page qui défile (le sommaire : un clic mène à sa partie, le pouce suit la lecture, la réponse dans le libellé), la carte des séances (les paliers, la bulle, le clic qui ouvre le calendrier, les flèches, « Voir les N semaines d'avant »), chaque rubrique (question, réponse, blocs qui commencent par leur conclusion, détail repliable), période et jumelle, comptes linkés, heure de Paris, Discipline ; la forme simplifiée (rien de ce qui explique en vue, chaque phrase retrouvée dans sa bulle et lue par un lecteur d'écran, les chiffres et les actions en vue, ligne MESURE) ; style d'Apple (pupitre sans décor, plaques, blocs et cartes sans liseré, lueur ni mot géant, horloge sans cercle d'or ni rouge, anneaux d'issue d'Apple, aucune matière certificat, le vert et le rouge seulement pour un gain ou une perte) ; palette (graphiques pleins), rien ne déborde, cibles de 40 px, états vides et petits échantillons (et 390 844, 360 740)

node coffre.mjs           # coffre-fort : trésor, courbe, vitrine et sceaux, compartiments par firme, justificatifs, dépôt (et 390 844)
node certificat.mjs       # certificats payout / challenge validé : image 1080×1350, story, nom, téléchargement, communauté (et 390 844)
node moment.mjs 1440 900   # le moment du certificat : un payout signalé (le titre, le vrai certificat, les actions, la pastille N − 1 → N), le record en or, un challenge validé, un payout seul du centre d'ajout (et pas un historique), un compte démo sans moment ; le focus, Tab, ⌘K qui attend, Télécharger, Publier dans la communauté, Échap / clic à côté / × qui le rangent (le vol vers la pastille, le nombre qui monte, la page rendue) ; mouvement réduit, mode clair (il reste sombre), téléphone ; coupé par défaut pour les autres tests (et 390 844)
node kal.mjs              # calendrier : P&L par jour, semaines, portée, couches, année, panneau du jour ; la vue Argent réel (le mois = payouts − dépenses, chaque case son net, la rentabilité depuis le début et la courbe qui y arrive, portée Financés, panneau, année, retour au P&L identique au clavier, l'accueil reste en P&L) (et 390 844)
node csvjour.mjs          # CSV Tradovate sur une séance vide d'autrefois (adjustDaysCount) ; frais corrigés dans l'aperçu → P&L de la séance
node fuseau.mjs           # dates au jour de Paris sur un appareil à l'ouest de Greenwich (TZ=America/Martinique par défaut) : fiche, création, validation ; palette le 31 (douze mois)
node csvdepot.mjs         # CSV déposé n'importe où sur la fiche, messages en fenêtre maison (et 390 844)
node tvformes.mjs         # relevé Tradovate sous toutes ses formes (P&L, PM, Excel FR, tabulations, ISO)
node bareme.mjs 1440 900  # le barème des commissions lu dans le comparateur : standard / micro des 12 firmes, contrat par contrat, noms reconnus, aucune firme de forex (« The5ers » s'y lit The5ers Futures), fiche sans commissions, firme absente, commission corrigée ; séances écrites aux anciens taux remises d'accord (pas celles retouchées ni aux frais corrigés, rien d'écrit sans changement, aller et retour d'une commission) ; liste des firmes de la fiche, taux de la séance, changer de firme, import FFN, liste des firmes à saisir, calendrier (et 390 844)
node popups.mjs           # confirmations et questions en fenêtre maison, aucune boîte native ; « Garder » garde la date de validation, restaurer efface la raison du cramage ; aucun title (bulles maison) (et 390 844)
node sources.mjs 1440 900 # jamais FinancialJuice, Forex Factory ni TradingView à l'écran : le menu entier, une fiche et sa séance, le Mode Trading (blocs, une news et une annonce expliquées, la bibliothèque), l'équation et deux fiches, le cockpit Swing, la Communauté (compositeur, actu macro), le dictionnaire, Mon profil (la seule ligne de crédits) ; texte affiché et attributs lus (bulles, libellés, liens, sources des scripts) ; la page Macroéconomie retirée (et 390 844)
node mtrade.mjs 1440 900  # Mode Trading : la barre du haut (l’état du marché le plus long à côté des boutons de 1 700 à 861 px, sur deux rangées de 861 à 1 080 px, rien ne se chevauche ni ne se coupe) ; la carte thermique du Nasdaq 100 dessinée par Minotor au dessin de TradingView (100 valeurs — Alphabet une fois — dans la carte, les secteurs et leurs en-têtes, la surface, les sept crans au pas du jour et la légende calculés à part sur le relevé, le cadre, le texte blanc, la bulle du bas et le secteur en bleu au survol, un cran masqué puis rendu, un secteur en grand — en-tête, case, Tab et Entrée, « Tous » et Échap, le focus —, + / glisser / recadrer / Ctrl + molette ; ni logo, ni lien, ni widget, aucun title), « Le fil Minotor », le calendrier Minotor, les explications sans lien vers un autre site ; les news expliquées (moteur sur 211 vrais titres du fil — mt-news.json : 8 urgents, ~40 importants, le bruit jamais important, 30 étiquetés à la main, anglais / français d'accord — et 50 titres fabriqués, chiffres et surprises ; api/explique sans clé, avec une clé et des réponses de Claude simulées : refus, format, conseil, délai, la clé jamais écrite ; à l'écran : deux niveaux et pastilles, filtre Important / Urgent seulement, plaque depuis le fil, le calendrier, le chrono, le titre en grand et le compte à rebours, focus, Échap, ← →, IA, style d'Apple, feuille au téléphone, rien ne se chevauche), fonctions Vercel sur relevés réels (Forex Factory, méthode FedWatch, rendements, secours), le direct estimé (calcul de l'écart, tick, hors séance, indice en retard, écart de la veille ; à l'écran : bandeau mis à jour à sa place, niveaux, mouvement, cassure dite « estimé », retour au différé), calendrier jour par jour (jours, clavier, filtres gardés, maintenant, prochaine, réel, semaine suivante de Minotor, Forex Factory muet), comptes et discipline en menus déroulants par groupe (résumé, aria-expanded, clavier, état gardé, règle ×N cochée d'un coup, mixed), la Fed et les obligations US en deux blocs (Fed, trajectoire ; 3 mois → 30 ans, graphique, courbe des taux, pentes, inversion, sources muettes ; ancienne disposition « taux » reprise), aucun title ; une couleur par bloc (10 teintes distinctes, contours teintés ≥ 3:1, ombre de dépôt et masqués à la couleur du bloc), en-têtes identiques, briefing en lignes qui mènent au bloc, chrono des news, chiffre qui tombe, règles des firmes, discipline, fil, niveaux, grille libre, cibles de 40 px au doigt, mouvement réduit ; l'assistant, à l'heure simulée (p.clock) : compte à rebours plein écran à 30 s (assombrissement, règles des firmes, stratégie, « C'est tombé », chiffre en grand, la salle revient), titres rouges en grand et leur file (jamais par-dessus le compte à rebours ni la pause, aucun titre déjà là à l'ouverture), bulles (annonce, zone news, flat 15 / 5 / 1 min, jalons, cassures de niveaux), journal, pause, lumière du moment, plan du jour, équation par-dessus la salle, Essayer, réglages, fermeture à la main, rien qui déborde ; le soir, la carte du chrono en petit pour l'annonce de demain, la grande carte le jour même (et 390 844)
node mtaille.mjs 1440 1000 # Mode Trading : le contenu suit la taille du bloc — un vrai geste sur le coin (l'échelle des niveaux proportionnelle aux écarts de prix, puis resserrée ; double-clic = la hauteur du contenu), un graphique agrandi puis réduit qui suit toujours son cadre, chaque bloc à quatre tailles (grand, haut, petit, large et bas : rien ne déborde, pas de grand vide, l'essentiel en vue, les mises en page larges), la bibliothèque (ES, CPI), les quatre bords (par la gauche, le bord droit reste et le voisin rétrécit ; par le haut, le bas reste et le bloc du dessus cède la place — la Fed sous les obligations, le chrono sous le briefing — ou la reprend ; Échap ; le coin haut-gauche ; Alt + Maj + flèches ; double-clic sur un bord ; huit curseurs), la vue partagée (pendant le geste le voisin suit au pixel près et sans transition ; une colonne, deux en cascade, bloqué à trois, par-dessus tout le voisin il passe dessous ; et inversement, le voisin collé regrandit ; Échap ; au clavier, la cascade puis le voisin qui passe dessous), la carte réduite d'une annonce lointaine (72 px au lieu de 504, son jour en court et en entier dans sa bulle, « Détails » à la souris et au clavier, le calendrier en vue dès 336 px de haut, son titre et ses filtres quand ils laissent trois lignes, rien ne déborde à quinze tailles, une ligne dans un bloc large, deux pour la deuxième dans un bloc étroit, la première seule dans un bloc minuscule ; la liste ouverte sur « Maintenant », gardée où le trader l'a mise après un redessin, un autre jour et le retour, en fondu là où elle dépasse ; minuit qui change « demain » en « aujourd'hui », la grande carte de retour à 8 h ; la grande carte mesurée avant le CPI, l'horloge de la page avançant aussi en temps réel) ; et 390 844 : la pile, rien ne change, la carte réduite au téléphone (deux lignes, cibles de 40 px, pas de pastille en double)
node mtbiblio.mjs 1440 900 # Mode Trading → la bibliothèque : api/serie, api/macro, api/taux q=histo, api/marche q=ndx sur relevés réels (mt-biblio.json) ; les unités de temps (api/serie et api/taux q=serie en 5 min → Semaine sur des bougies fabriquées — mtfab.mjs : séances, week-ends, trous, changements d'heure —, le 4 h réuni et ses ancres, Jour et Semaine datés de leur jour de bourse ; à l'écran : le sélecteur au clavier, 100 à 200 bougies à l'ouverture, glisser pour remonter, la molette qui fait défiler la salle, la vue gardée puis rendue au bord droit, la variation du jour ou des bougies affichées, les anciennes périodes reprises) ; la Fed et les obligations (5 échéances, choix de l'échéance à la souris et au clavier, unité gardée, graphique, courbe des taux au survol, pentes, inversion, briefing) ; la bibliothèque (ouverture, focus, recherche, catégories et couleurs, aperçus, ajouter deux fois, Échap → le nouveau bloc), 36 types posés dans la salle, réglages, sources muettes, retirer, masquer, rouvrir ; rien de natif, aucun title, 40 px au doigt, mouvement réduit (et 390 844)
node monde-sens.mjs 1440 900 # le sens du monde : logos des firmes (propylées, stèles, médaillons, bannières, mosaïques, étiquettes), guide d'arrivée au fil du mythe, les Travaux (lus dans les données, jamais le risque, Travail du monde aux propylées, traversée du Labyrinthe), « Ton empire » (onglets, Y aller), embellir (poser un banc, son prix, jamais sur la chaussée, ranger), les Jeux (portes, record publié, course de chars, régate, nage, statue du champion du mois), Échap (et 390 844)
node monde.mjs            # le monde de l'Empire : archipel, cité antique (parcelles plates, édifices en pièces, temples des firmes et logos, théâtres, stoas, Labyrinthe à un seul chemin, Minotaure de bronze, trottoirs), marche, ponts, étiquettes, ciel de Paris (nuit lisible même sans lune, braseros qui éclairent, pluie), chevaux et chars (attachés, montés, menés, allures, jamais dans l'eau, descendre, vus par les autres), circulation à droite (cavaliers et chars, PNJ en selle, cavaliers figés au loin, doubler une monture laissée sur la voie sans la toucher), nager (entrer dans l'eau, sous un pont, remonter sur un ponton, garde-corps), navires (trières, galères, marchands, barques, à flot, rames qui battent ; prendre la barre, ni fond ni pont, lâcher la barre), vrais personnages (allures, salut, portraits, corps et teint), skins de héros, statues (sur leurs socles, jamais sur une chaussée, lions et Poséidon, invite), fil d'Ariane (seulement avec le bilan de Discipline, aucun mur traversé, pelote), double hache et frise, cyprès et pins parasols, départ des Jeux (ligne, bornes, trépied), open world (et 390 844)
node equation.mjs 1440 900 # équation du risque : le moteur eqCalc* (synthétique NQ, ES et pétrole ; relevés réels eqmarche.json et eqmarche-cl.json), ta forme (un verrou avant le feu : en forme le feu ne change pas, pas au top Prudence au plus, pas en état Stop ; le feu attend qu'elle soit dite ; une fiche v4 sans elle), seuil d'amplitude = base × semaine × type × avancement (plancher 80 %, plafond 200 % ; le calcul en mots), « Ta stratégie » (première ouverture, six questions — la stratégie d'abord, l'origine choisie —, clavier, Échap, l'amplitude de base, les heures en cases et tes tranches, récapitulatif, Modifier, Passer, seuils en coulisse identiques sur le NQ, réglages experts des seuls admins), l'écran (le haut : le feu en trois lampes, le score dans l'anneau, ce qui compte en pastilles, la question de ta forme ; un voyant par paramètre rangé par famille, son état et son mot ; la fiche d'un voyant en pleine page — à la place du tableau, sa barre (retour, les treize voyants en traits, ‹ ›), la question à gauche et ce que Minotor voit à droite, instrument « Lu pour toi », trois niveaux en sélecteur segmenté, ← → d'un paramètre à l'autre sans que rien ne saute, Échap qui ramène au tableau à l'endroit quitté et rend le focus, le détail et son pourquoi ; le chemin en pleine page — une question par écran, la barre des étapes, ta forme d'abord, 1 2 3, « C'est juste », rien ne saute d'une étape à l'autre (la barre, la question et la barre d'action à la même place), « Régler compte par compte » puis « ‹ Le chemin », la fin sur ton feu, « Poser l'équation », « Revoir une étape » ; l'avis en images — le verdict et ta taille en crans, ta lecture du jour en traits et en lignes, une carte par compte à quatre pictogrammes, ta journée sur la frise, les alertes et le rappel, l'avis écrit par le trader en tête ; « Refaire mon équation » : confirmation en rouge, fiche, report et case de la Discipline effacés, le chemin qui repart ; tes comptes aujourd'hui et « Reporter sur »), la forme simplifiée (rien de ce qui explique en vue, chaque chose retrouvée ; ligne MESURE), la branche en conseil (réglable d'un cran, jamais notée), le contrat mini / micro, la tendance en indication, les comptes linkés réglés d'un coup, saisie jamais écrasée, feu, avis, report, Discipline, historique, fiches v1 / v2 / v3 / v4, ES et pétrole à l'écran (?ref=), sans API, 36 comptes regroupés, cibles de 40 px au doigt, toute la largeur (et 1280 800, 390 844, 360 740)
node swing.mjs 1440 900   # les deux modes et le cockpit Swing : la bascule dans la barre du haut (sans toucher au logo ni au fil d'Ariane ; bouton rond au téléphone ; souris, clavier, transition, depuis une autre page, mouvement réduit, palette, Mon profil, menu « Ma semaine »), le Scalping inchangé ; le moteur sur relevés réels (daily, week-ends sans les lundis de rollover, saison, rollover et échéances, annonces, risque, stress test gap / continu, feu et forme, onboarding) ; le cockpit bloc par bloc (la semaine en bougies et la porte du week-end, le plan et ta forme, poser le plan et la Discipline cochée, les positions et leur échelle, la feuille — ouvrir, refus, aide à mesure, ⌘ Entrée, Échap —, déplacer le stop, clôturer, supprimer, le menu ⋯ au clavier, le stress test au curseur, au clavier et à la souris, les 30 jours au clavier, le daily et l'ES, les week-ends, la saison, « Ce compte l'autorise »), le menu depuis une autre page, la Discipline en Swing (bibliothèque, règles hors du Scalping) ; rien de natif, rien qui déborde, cibles de 40 px (et 1280 800, 390 844, 360 740)
node swcomptes.mjs 1440 900 # les comptes en mode Swing : le moteur (une position clôturée écrit son net — brut moins les commissions de la firme — dans une séance swing par compte et par date, idempotent, rouvrir / reclôturer / changer de date, deux positions le même jour, les recherches du scalping qui sautent les séances swing, une date comptée une fois pour les jours de la firme, le mode d'un compte et son filtre) ; Mes comptes (le pupitre, les cartes à 320 × 599, leur contenu, la feuille depuis une carte — le compte coché, les comptes du scalping derrière un interrupteur, Échap —, le menu ⋯, « Tes comptes en swing » au clavier, la liste et son tri, les cours mis à jour à leur place) ; la fiche (l'action, le sommaire, l'ordre des plaques, la note des deux modes, les onglets de l'analyse et leur clé, la courbe par jour, un jour qui allume sa ligne du journal, clôturer depuis la fiche, rouvrir depuis le journal, « Ce compte l'autorise », le mode) ; en Scalping (la séance swing en lecture seule, le mode du compte, Mes comptes filtré) ; la bascule qui reste sur la page ; aucun title, rien de natif, rien qui déborde, cibles de 40 px au téléphone (et 390 844, 360 740)
node swsections.mjs 1440 900 # toutes les sections en mode Swing ensemble : la bascule de la barre du haut sur chaque page adaptée (Discipline, Statistiques, Calendrier, Objectifs, Comptabilité et ses vues, Coffre-fort, Empire, Communauté, Comparateur, Cycles) — la page reste, se redessine en Swing, le Scalping revient au mot près ; au clavier, depuis le Dictionnaire vers le cockpit ; les séances swing hors des analyses du Scalping (statistiques, calendrier, accueil, équation, Communauté) et dans le solde des comptes ; rien de natif, aucun title, rien qui déborde (et 390 844)
node swargent.mjs 1440 900 # l'argent en Swing : la comptabilité filtrée Tout · Scalping · Swing (le mode d'une ligne, les lignes sans mode, la feuille et son mode, une ligne ajoutée en Swing), le bilan d'un mode, le coffre-fort ; un membre sans swing voit la page d'avant au caractère près (et 390 844, 360 740)
node swstats.mjs 1440 900 # les Statistiques de tes positions : le moteur recalculé à part (net, R, réussite, équilibre, recul), l'essentiel, le coach, les cinq rubriques sur une seule page (le sommaire qui suit la lecture, « Mes positions · Le marché »), la période et sa jumelle, le filtre des comptes, la page vierge ; retour au Scalping intact (et 390 844, 360 740)
node swkal.mjs 1440 900   # le calendrier en Swing : la mesure Positions (cases, traits des positions, colonne Semaine, pupitre, année, panneau du jour, portée), Argent réel du swing, la bascule qui rend le calendrier du Scalping au caractère près (et 390 844, 360 740)
node swobj.mjs 1440 900   # les objectifs en Swing : les neuf mesures du swing recalculées à part, chaque mode ne voit que les siens, la bibliothèque, Configurer, les suggestions (et 390 844, 360 740)
node swdisc.mjs 1440 900  # la Discipline à la semaine : la grille (clavier), les règles de la semaine, le score et l'anneau, le mot de la semaine, les 12 semaines, « Vérifié par Minotor » (auto / man), aucun verdict écrit sur un jour, le compte du menu ; retour au Scalping au caractère près (et 390 844, 360 740)
node swempire.mjs 1440 900 # l'Empire en Swing : les tuiles (Positions), la ligne d'horizon, les terres et la chronique du swing, les Travaux du swing (XP, or, fil d'Ariane), Y aller (et 390 844, 360 740)
node swtrading.mjs 1440 900 # le Mode Trading en Swing : Tes positions (cours, latent, R, stop, risque), ta discipline, le briefing et le plan de la semaine, la disposition à part, l'assistant (flat des comptes qui portent une position, week-end, annonce), la bulle du Scalping du vendredi soir qui se tait ; retour au Scalping intact (et 390 844, 360 740)
node swbarre.mjs 1440 900 # la barre du haut en Swing : la bande défilante (tes positions, leur latent et leur R, les comptes du swing), un clic qui mène à la position, les alertes de tes positions (annonce, flat, week-end, sans stop), Mon profil (et 390 844, 360 740)
node swcommu.mjs 1440 900 # la Communauté en Swing : partager une position clôturée (la carte, le graphique daily, Agrandir, l'enveloppe du texte), les sections Tout · Positions · Payouts · Analyses, le raccourci, le mur, Explorer, le pouls ; retour au Scalping intact (et 390 844, 360 740)
node swfirmes.mjs 1440 900 # le comparateur et Cycles en Swing : la lecture swing des offres (futures et forex), le score, le rang (la nuit d'abord), l'intention « Pour le swing » à un clic, le tri, la fiche, la comparaison (la nuit une seule fois), le guide, Cycles et Réinvestir (seulement les firmes qui gardent la nuit) ; retour au Scalping au caractère près (et 390 844, 360 740)
node swob.mjs 1440 900    # l'onboarding d'un trader du swing : ses règles, le mode de ses comptes, l'aperçu, le récapitulatif, l'arrivée (et 390 844, 360 740)
node swtour.mjs 1440 900  # la visite guidée du Swing : ses 17 étapes posées sur des éléments visibles, son état à part, Mon profil, la palette, l'aide, le rappel (et 390 844, 360 740)
node demo.mjs 1440 900    # les comptes démo, le socle : la section Démo (onglet, menu, palette « Démo · actif » qui l'ouvre dans sa section), les cartes à 320 × 599, le drawdown montré en production, la fiche, valider en démo (sans financé), « Passer en réel », l'assistant (aux règles d'une firme ou libre, sans achat), les groupes linkés entre démos, les filtres du socle (statsCalc, a2Donnees, swgFermees), rien de natif, aucun title, rien qui déborde (et 390 844)
node demoargent.mjs 1440 900 # les comptes démo hors de l'argent : comptabilité et journal, coffre et vitrine, bilan, Cycles, Mon profil, la bande défilante en Scalping et en Swing, l'admin — le réel au caractère près avec et sans les comptes démo ; un membre tout en démo (et 390 844)
node demosocial.mjs 1440 900 # les comptes démo hors de la Communauté, de l'Empire et du monde : tout ce qui est lu, calculé avec et sans la démo (identique), les documents publiés, la publication d'une séance et d'une position, le rapport de la semaine et le certificat refusés en démo (et 390 844)
node demostats.mjs 1440 900 # les Statistiques en Réel ou en Démo (Scalping et Swing) : la vue Réel au caractère près, la démo recalculée à part, le sélecteur (souris, clavier, gardé) (et 390 844)
node demokal.mjs 1440 900   # le Calendrier en Réel ou en Démo : mois, année, argent réel, portée, panneau, le mois de l'accueil (et 390 844)
node demoobj.mjs 1440 900   # les Objectifs en Réel ou en Démo : chaque vue ses objectifs, la bibliothèque Démo (« P&L de tes séances »), le Swing (et 390 844)
node demoaccueil.mjs 1440 900 # le Tableau de bord en Réel ou en Démo : l'accueil du Scalping, le cockpit Swing bloc par bloc (le réel au mot près) (et 390 844)
node demoops.mjs 1440 900   # les comptes démo où l'on s'entraîne : l'équation (report, lignes, avis), la Discipline (cartes, Configurer, la semaine), le Mode Trading (groupes, discipline, Swing), la feuille d'une position, la synchro Tradovate (et 390 844)
node demoob.mjs 1440 900    # l'onboarding « Commencer par un compte démo » (firme ou libre, cartes Démo, écriture), la visite guidée (Mes comptes, la carte, tuReveler avec un observateur retardé) (et 390 844, 360 740)
node strategies.mjs 1440 900 # les stratégies de l'équation : la bibliothèque (dix, chacune ses règles, ses étapes, ses réglages conseillés ; jamais d'achat ni de vente), ce qu'elles font de l'équation (notées, indications, ignorées, ordres ; l'origine = l'équation d'avant), Firestore (aucun tableau dans un tableau), l'amplitude conseillée, les fenêtres de New York ramenées à Paris jour par jour, la fiche qui suit la stratégie (« Net » tapé garde sa lecture), la première question (souris, clavier, fiche à droite), Silver Bullet de bout en bout (pas de branche, ses trois règles, les niveaux remis dans son ordre, sa fenêtre, la fiche d'une règle et la Discipline, le chemin, l'avis, poser, le report, le Mode Trading), les jours passés avec leur stratégie, revenir à l'origine, créer sa stratégie (trois écrans, clavier, ordre, règles, arbre), la modifier, la supprimer, rien de natif ni qui déborde (et 390 844 : cibles de 40 px)
node empire.mjs 1440 900  # la page de l'Empire au style d'Apple : menu, un seul hôte, niveau dans l'anneau d'XP / titre / XP du monde, tuiles justes (payouts en vert), ligne d'horizon en barres pleines (autant que la largeur en permet), listes dépliées / repliées (focus gardé), missions (« Y aller »), terres (nets = payouts − dépenses), chronique (pages de calendrier), aucun décor d'avant, clic = la fiche, « Entrer dans l'empire en 3D » → m3Ouvrir → mdOuvrir, mouvement réduit, ancien thème, compte neuf, rien ne déborde, cibles de 40 px (et 1280 800, 390 844, 360 740)
node accueil.mjs          # accueil : bandeau intact, les repères (prix à la française, Entrée qui passe au champ suivant, ligne à moitié remplie signalée, idées, ↑, « +N », bulle du calcul, médaillon qui ouvre sa ligne, abandon confirmé, net négatif expliqué, gros multiple dans l'anneau), plus de bandeau arc-en-ciel, coffre, vitrine, comptes (médaille et graphique « cours et volume ») et taux, séances, mois en grand (et 390 844, 360 740)
node cpfwiz.mjs           # création d'un compte depuis le comparateur (et 390 844)
node payoutpart.mjs 1440 900 # ta part sort du compte : le moteur (un live TPT 90/10 à +417 $ → 375,30 $, un PRO à 80 %, Apex à 100 %), la fenêtre « Signaler un payout » (préremplie, suit le split, ses mots), la part de la firme gardée dans le solde et hors du retirable suivant, la comptabilité (reçu = ta part, demandé = le profit), une ligne du registre, un payout groupé, le rattrapage d'une ligne d'avant, le sens des payouts d'avant, un payout de séance, la carte et la fiche (et 390 844)
node sauvegarde.mjs 1440 900 # la sauvegarde : les gros champs compressés (_z ; jamais accounts, notifs, pass, before30, ni accounting de Hichem ; une version d'avant qui écrit en clair à côté), le × du bandeau (masqué pour cet échec, revient pour un autre) ; l'incident du 23 octobre rejoué (document de plus de 1 Mio refusé, bandeau, copie de secours, rechargement qui la ramène compressée), les carnets compressés relus à l'identique (accents, emoji), rien sous 450 Ko, les appareils d'avant et d'après, undefined, une chaîne illisible jamais réécrite, le document de Hichem (before30), la vue lecture seule de l'admin, « Récupérer depuis une copie », le bandeau presque plein, la taille stockée de l'admin, la page fermée pendant une écriture en route (localStorage), un changement fait pendant le trajet jamais annulé (et 390 844, JD_CLAIR=1)
JD_FIREBASE=<paquet firebase> node regles/sauvegarde.mjs 8099 # la sauvegarde avec le VRAI SDK 10.12.0 dans l'émulateur de Google : le refus au-delà de 1 Mio, la copie qui revient compressée, l'autre appareil, le document de Hichem, un changement fait pendant le trajet (DIAG=1 : chaque essai de transaction et chaque requête)
node synchro.mjs 1440 900 # plusieurs onglets ou appareils : ce qu'écrit l'autre appareil arrive ici (séance, compte cramé), un onglet en retard n'efface plus rien (notification limitée à son champ, transaction qui relit et fusionne), le même compte des deux côtés, transaction rejouée, l'écho ignoré, la fiche ouverte (jamais pendant une saisie), refus dits une fois, relance hors ligne, écriture simple sans le SDK (et 390 844)
node barre.mjs           # menu du compte et notifications au style d'Apple : pastille rouge, bulle sur le côté (photo et taureau en badge ; retenue au survol, partie après 6 s, croix, clic qui mène), annonces économiques sur un agenda simulé (un quart d'heure avant, jour d'annonces, seulement les américaines fortes), centre en cartes, croix d'une carte, interrupteur de Mon profil ; une écriture refusée par Firestore se voit, la dernière saisie part quand la page se ferme (et 390 844 : les bulles sous la barre, sur toute la largeur)
node acces.mjs           # écran d'accès et préchargeur « Verre liquide » (affiché, état dit au lecteur d'écran, seuls transform / opacity / filter animés, lentille au-dessus du nom, sortie jamais avant 1,7 s, écran d'accès à la sortie, tout rangé, fin tardive, mouvement réduit), Google (et 390 844)
node onboarding.mjs       # onboarding d'un compte neuf : les trois chemins, passer / revenir / reprendre, données écrites, clavier, rien qui déborde (1440, 390, 360)
node tutoriel.mjs         # visite guidée : après l'onboarding, chaque étape posée sur un élément visible (jamais sous la barre du haut, la Communauté ouverte sur son pupitre), bulle dans l'écran (sans illustration au téléphone si elle couperait la cible), clavier, téléphone, relance (Mon profil, palette, aide), reprise, rappel (1440, 1280, 390, 360)
node admmembres.mjs 1440 900 # suspendre ou supprimer un membre : le dossier (pas pour un admin ni pour soi), la feuille (clavier, Tab gardé, ? et ⌘K qui attendent, la raison et son compteur, Échap, ⌘ Entrée), ce qui est écrit (la suspension, la Communauté retirée), la plaque, la pastille et le filtre « Suspendus », modifier, réactiver, supprimer (le mot SUPPRIMER, la marque d’abord, le document, la Communauté, les publications, leurs images et leurs signalements), « Membres supprimés », la règle absente, la fonction pas reliée ; le membre : l’écran à la connexion (seule sa suspension est lue), levée, une suspension qui tombe en direct, plus rien d’écrit, un compte supprimé, se déconnecter ; rien de natif, aucun title (et 390 844 : la feuille du bas ; JD_CLAIR=1)
node membreapi.mjs       # api/membre.js sans réseau : sans clé, le jeton de l’admin (signature, projet, dates, admin), jamais sur un admin ni sur soi, suspendre (connexion bloquée, sessions coupées), réactiver, supprimer, les mémoires, jamais un jeton ni une clé dans une réponse
node admin.mjs           # admin : la vue d'ensemble par thèmes (depuis minuit, à traiter, le parcours cumulé — un clic sur une étape filtre les membres arrêtés avant —, le retour par semaine d'inscription, l'activité, l'argent, le fil, les classements), Membres (colonne Séance, filtres, et le dossier : parcours, fonctions, présence 13 semaines, profil, argent, données), Usage (pages, fonctions, profil, arrivée, appareils, santé des données et sa pastille), Prop firms (coût d'un financé, membres d'une firme), Communauté (engagement, posts qui marchent, plus suivis), Comparateur (ordre, de la visite au site, l'éditeur d'une firme) ; les compteurs anonymes (un membre : visite, appareil, heure, chaque page une fois, en une écriture, Mon profil ouvert par son enveloppe compté aussi ; un admin jamais) ; le style d'Apple à chaque onglet : plus d'or hors de l'action principale, aucune animation en boucle, rien hors de l'écran (et 1280 800, 390 844, 360 740)
node before30.mjs 1440 900 # Before 30, le site à part : démo, gestes, import, Firebase simulé (n'écrit que before30) (et 390 844)
node b30minotor.mjs       # Minotor sans Before 30 : plus de vue, taux propre, before30 jamais écrasé
node tvxparse.mjs         # synchro Tradovate : le cœur de lecture des trames (extension/tradovate-minotor/parse.js)
node tvxsw.mjs            # synchro Tradovate : le service worker sans état (file, accusés trade par trade, redémarrage, historique capté)
node tvsync.mjs 1440 900  # synchro Tradovate : le côté Minotor (liaison, arrivée, doublons, garde « depuis », historique du relevé Performance, panneau de Mon profil) (et 390 844)
node tvxe2e.mjs 1440 900  # synchro Tradovate : la VRAIE extension dans Chromium, de la page Tradovate simulée au carnet (worker arrêté, historique Performance compris ; 0.5 : la position jusqu'à l'horloge, le solde jusqu'au payout détecté)
node tvpayout.mjs 1440 900 # le payout détecté tout seul : la première lecture, un solde qui suit les trades, les commissions, une petite sortie, une sortie de $1,500 sans trade (la cloche, sa bulle, une fois), d'un jour à l'autre, jamais un challenge ni un compte cramé ni un payout déjà enregistré, le bandeau de la fiche (le solde lu et celui des trades), « L’enregistrer » (la fenêtre remplie, le payout dans le compte, la comptabilité, le certificat), la proposition suivante, « Ce n’est pas un payout », depuis la notification, une fenêtre annulée, la synchro en pause (et 390 844)
node mtvoix.mjs 1440 900  # ta voix au moment du trade : « Dire » dans la barre du Mode Trading, la plaque (5 s, l'anneau, la voix écrite en direct), la voix sur le compte de ta position (séance du jour créée, notes, réserve, copie), sans position « Sur quel compte ? » (un groupe linké d'un choix), Annuler, Échap, le micro refusé ; sur le graphique de la séance, le repère à l'instant exact (entre l'entrée et la sortie du trade), l'écouter, « Rejouer avec ta voix » (s'arrête à ta voix, la fait entendre, reprend, finit), la pause, une autre unité de temps, la liste des vocaux (et 390 844)
node mthorloge.mjs 1440 900 # l'horloge de ta position (Mode Trading) : rien sans position ni hors du Mode Trading, l'îlot (en bas à gauche, ne prend pas la souris), sa phrase, la position et le compte, tes durées, l'anneau qui se remplit, le cran, l'ambre au-delà de tes gagnants puis de tes perdants, un lecteur d'écran, ×3 comptes et +1, une position d'un autre jour, à plat, l'onglet Tradovate muet, un autre format, fermer et rouvrir, des gagnants plus longs, pas assez de trades, la synchro en pause, mouvement réduit (et 390 844)
node og.mjs              # régénère og.png (image de partage 1200 × 630) avec le logo du site
node orplein.mjs           # plus aucun or plein (rond, pastille, étiquette) sur les vues et fenêtres
node ordose.mjs            # la dose d'or par vue (texte, icônes, fonds ; « detail » pour les sélecteurs) : l'or reste rare
node apple.mjs 1440 900   # le style Apple, vue par vue : vert / rouge en accent, matière certificat hors des certificats, liserés, crans, marques translucides, filigranes, icônes au trait (seul=vue,… cat=… detail)
node vert.mjs              # le vert du certificat : aucun aplat ni voile en vert hors des chiffres et des graphiques (ceux-ci en couleurs pleines, PLEINS : le vert #30D158 et le rouge #FF453A d'Apple, et leurs teintes de survol) (pseudo-éléments, SVG et color-mix compris) ; « rouge » pour les pertes ; « traits » : aucun anneau, arc ou cran vert ; seul=vue,… ; detail (et 390 844)
node champs.mjs 1440 900   # les champs au style d'Apple, vue par vue : aucun champ grisé dans une capsule de recherche, aucun logo sur le texte d'une liste de choix, aucune flèche de liste de choix sous une autre icône (le bouton « N formules » de Cycles), aucune page de calendrier collée au bord de sa liste (le journal des séances à 20 px, 16 au téléphone), la précision d'une règle éditée qui épouse son texte (et 390 844)
node responsive.mjs 390 844  # rien ne sort de l'écran : vues, fiches, fenêtres, comparateur, guides (aussi 360 740, 768 1024, 1024 768, 1280 800)
node logoclair.mjs 1440 900 # les logos des prop firms et des plateformes se voient dans les deux apparences : 21 vues, chaque logo face à ce qu'il montre sur sa tuile sombre (et 390 844)
node clair.mjs 1440 900   # le mode clair : sombre identique par défaut, réglage (souris, clavier, Automatique), avant le premier dessin, gardé sur le compte ; en clair, chaque vue lisible (contrastes, aucun bloc resté noir), ce qui reste sombre (la carte du Nasdaq 100 du Mode Trading comprise, sur les cours d'un relevé : cadre noir, sept crans et texte blanc de TradingView, le bloc autour clair), bilan identique, graphiques repeints, palette, menu du compte, ancien thème (et 390 844) ; JD_CLAIR=1 devant n'importe quel test le fait tourner en clair
python3 -I testeurs_outil_test.py  # le panel de testeurs : profils distribués (quotas, tâches équilibrées, tout le menu couvert), consignes, réponses rangées ou refusées, dépouillement des journaux de la salle
```

`base.mjs` coupe le moment du certificat (`window.JD_MOMENT=false`, posé avant le chargement ; `moment.mjs` le rallume) et sert la page (port décalé par `JD_PORT` : deux copies du dépôt, ou deux tailles du même test lancées en même
temps, prennent chacune un `JD_PORT` différent — les ports de base des tests vont de 8351 à 8987 : deux files de tests lancées en même temps
se décalent d'au moins 1 000, sinon un test de l'une retombe sur le port d'un test de l'autre, 8611 + 300 = 8711 + 200, et échoue sur
`EADDRINUSE`) et injecte des données fictives (`empireGros`) ; `objectifsDuJour(p)` / `OBJECTIFS_JS` y ajoute
des objectifs de la semaine et du mois en cours (et `OBJECTIFS_VOIR_JS` fait paraître le bloc de l'accueil sans défiler) :
`orplein`, `ordose`, `coins`, `responsive` et `orverre` finissent par l'état « accueil objectifs » ;
`sfmock.mjs` simule Firestore et une communauté de traders ; `swdemo.mjs`, le mode Swing (les relevés réels du 16 octobre
2026, l'heure, un trader de démonstration et ses positions : `swing.mjs`, et `apple.mjs` / `vert.mjs` avec `seul=swing`) ;
`swdemo2.mjs` (`SW_PLUS`, après `SW_DONNEES`), le même trader plus riche — modes des comptes, trois comptes, seize positions
clôturées, dépenses et payouts des deux modes — pour les tests des sections du Swing (`swsections.mjs`, `swargent.mjs`…). Les captures vont
dans `outils/tests/shots/` (ignoré par git). Avant de déployer : relancer au
moins `geoo`, `sfeed` et le test de la zone modifiée, et regarder les captures.
**Deux tests supposent un jour de semaine** (relevé le dimanche 18 octobre 2026, à l'identique sur la version en production) :
`seance.mjs` (4 échecs : « aujourd'hui » n'est pas un jour de bourse, la feuille propose le vendredi) et `obj.mjs` (2 échecs) ;
un samedi ou un dimanche, ces échecs ne disent rien du code. Plusieurs tests lancés en même temps chargent la machine : un
échec d'horloge ou de geste qui ne se reproduit pas seul se relance au calme avant d'être pris pour un défaut — et s'il se
reproduit sous charge, il se cherche (le menu ⋯ des positions qui se refermait était un vrai défaut, voir `SWF.menuXY`).
Relevé le 18 octobre 2026 (quatre voies en même temps, après la fusion du Swing et de la synchro Tradovate) : `mtrade.mjs`
(son horloge, installée sans pause, avance avec le temps réel : il attend moins de 10 s entre l'installation et ses premières
lectures — 5 échecs d'heure, de bulle et de compte à rebours, et « Échap pendant un geste ») et `tvxe2e.mjs` (la capture
finale attend une police) échouent sous charge et passent seuls ; `veille.mjs` mesure maintenant la boîte de la carte
(`offsetWidth`, comme `geoo.mjs` : l'arrivée des cartes, encore en cours, la réduisait à l'œil), et ses séances datées sont les
quatre derniers jours de bourse (un samedi, l'objectif « atteint » tombait un week-end, 19 octobre 2026).

## Idées évoquées, pas encore demandées

Ligues hebdomadaires de discipline, radar des prop firms (délais de payout,
codes promo), salle de marché en direct, badge « Vérifié », revues annotées,
messages privés, débriefs vocaux ; côté outil : probabilité de réussite d'un
challenge (Monte Carlo), rentabilité par firme, gardien des règles, planificateur
de payouts, détecteur de tilt, dossier fiscal annuel.
