---
paths:
  - "outils/demo/**"
  - "outils/tests/demo*.mjs"
---
# Les comptes démo

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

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

- **Le sélecteur « Réel · Démo »** (`jdMondeSegHTML('stats')`, `jdMondeSegHTML('kal')`) : dans les Statistiques, dans l'en-tête de la
  page depuis la refonte (`st2MondeSeg` → `.st2-monde`, à droite du titre à l'ordinateur ; au téléphone, l'en-tête défile avec la page ;
  en Swing, `swsMondeSeg` → `.sws-monde`) ; dans la page vierge, à droite du titre. Dans le Calendrier, en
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
  - La refonte des Statistiques (31 octobre 2026, note `stats`) : la vue démo suit « Mes trades » tout entière (six parties, sans Argent
    réel ni « Dans ta poche ») ; **le filtre des comptes démo** (`ST2.porteeD`, à part de `ST2.portee` : « Tous tes comptes démo », ses
    firmes s'il y en a deux, ses comptes — pas de phase ; la liste ne propose aucun compte réel) ; **la légende de la carte sans payout**
    (« • un compte validé ou cramé ce jour-là ») ; Par prop firm et ses lignes portent le ⓘ comme en réel. `demostats.mjs` passe en
    Scalping et en Swing ; `dm-stats.*` n'a rien eu à changer.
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
