---
paths:
  - "outils/swing/sw-*"
  - "outils/tests/sw*.mjs"
---
# Toutes les sections en mode Swing (partie 1 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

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
  - **L'essentiel** (`#sws-verdict`) : le P&L réalisé et son écart à la jumelle (« ▲ +$6,628 face aux 30 jours d'avant
    (+$1,332) »), le verdict, la courbe du cumul position après position (la jumelle en tirets gris, viseur) et une barre pleine
    par position ; quatre chiffres clés — une position en moyenne (en R), le profit factor, les positions gagnantes (anneau
    d'Activité), la plus grosse baisse. **Le coach** (`swsCoach`) : « À faire à ta prochaine position » (la plus chère des fuites :
    des faits — sans stop, laisser courir — ou une comparaison qui tient — stops déplacés, week-ends, plan écrit, sens, actif, jour
    d'entrée) et « Ajouter à ma Discipline » (`swsRegle`, `jdConfirmer` : la règle de `DSC_BIBLIO_SWING` dans `risk.regles` avec
    `mode:'swing'`, une fois — la seule action dorée) ; « À garder » seulement avec une force (sinon « À faire » prend la largeur).
  - **La refonte des Statistiques (étape 9 du cahier, 31 octobre 2026)** — le Swing reçoit, par ses seules retouches, ce que
    « Mes trades » a reçu (`stats2.mjs` passe sans retouche) :
    - **Le R expliqué** : la tuile « Une position en moyenne · +0,7 R » et son étiquette « 0,7 fois ton risque de départ » (« perte
      de 0,3 fois ton risque » en négatif), son libellé souligné, sa bulle commence par la définition du R (`ST2_DEF.r`, fiche
      `r-multiple`) ; « Tes positions, en R » et ses colonnes « −1 R ou pire (stop touché) · entre −1 et 0 · jusqu'à 1 R · 1 à 2 R ·
      2 à 3 R · 3 R et plus » (`SWS_BINS`, une sous-grille garde la ligne de zéro au même niveau).
    - **Les mots** : « P&L réalisé · 30 derniers jours », « Plus grosse baisse » (« reprise en 1 position », « il reste $X à
      reprendre »), « Positions gagnantes » en blanc et « 37 % pour ne pas perdre », « P&L moyen par position » (« une sur deux fait
      plus de … »), l'équation et sa conclusion (« Ta marge : … » ou les deux leviers « Pour ne plus perdre : … »), « sem. du 21
      sept. » sous les colonnes de la régularité (plus de « S39 » ; « sem. du » en petit au-dessus, une étiquette sur deux au-delà de
      9 semaines, sa bulle dit pourquoi pas de carte jour par jour), « Historique court » et « Rien à comparer : 2 positions avant »,
      « (5 avant) » dans la couverture, « sur plusieurs comptes ». Plus en vue : espérance, cumul, médiane, équilibre, fuite.
    - **Le verdict** (`swsVerdict`, la table de `st2Verdict` en positions) : le P&L (un fait, max($50, 5 %)), une position en moyenne
      en R (« mieux / moins bien par position » seulement si `swsTientR` le tient — les R ×100 dans `st2Tient`, son écart minimal
      vaut 0,1 R —, et seulement face à 10 positions avec un R avant), le nombre de positions ; moins de 3 positions avant : « Tu
      gagnes. » + « Rien à comparer » ; « Depuis le début » : tes 30 derniers jours (« Sur tes 30 derniers jours »). Sa phrase et
      ce qui a le plus bougé (aux noms et aux valeurs des tuiles) dans la bulle du titre (ⓘ) et pour un lecteur d'écran. Les écarts
      des chiffres clés et de l'équation se taisent sous 10 positions ou face à moins de 10 positions avant ; « avant : … ».
    - **Le coach** : une comparaison d'un groupe à un autre ne s'écrit (« te coûte », « te rapporte ») qu'avec un écart qui tient
      (`swsTient` : `st2Tient` sur le net d'une position, 10 positions de chaque côté, 30 pour « Solide », k = 1 pour le sens, le
      stop déplacé, le week-end et le plan écrit, le nombre d'actifs d'au moins 10 positions, le nombre de jours d'entrée présents ;
      une position copiée se refait sur la part d'un compte) ; son chiffre est l'excès sur la base (« −$X · de plus que tes
      shorts ») et ses deux moyennes vont dans sa bulle. Les blocs qui opposent deux groupes (week-ends, à la main ou au plan, plan
      écrit, par actif, par jour d'entrée) reprennent le constat du coach, sinon « trop peu pour trancher » ou « l'écart n'est pas
      net » (`swsDuelLec`). Pastilles « Solide · 16 positions », « À confirmer · 2 gagnantes » (`swsCtFiable`), « Voir la preuve ».
    - **Les deux signes** : le souligné en pointillés (`swsSouligner`, après chaque rendu et `swsPas` : la passe de `st2Souligner`
      sur `SWS_TIPS`, une fois par terme et par partie, jamais dans un titre, un bouton, une pastille ni un graphique ; les termes
      du Swing dans `ST2_DEF` sans forme, leurs formes dans `SWS_DEF_F` — « R » avec son nombre, « +1,3 R » — : R, P&L réalisé,
      profit factor, positions gagnantes, pour ne pas perdre, plus grosse baisse, edge, longs / shorts, thèse, invalidation, tenue,
      point mort, payout, dans ta poche) ; le ⓘ dans chaque titre qui porte une explication, le verdict et le chiffre du coach.
      Depuis l'étape 10, aussi après le libellé de chaque tuile, ligne, terme de l'équation et jauge dont la bulle explique un
      chiffre (`st2PqI`), et de chaque chiffre de son Argent réel et de Tes payouts ; les colonnes d'un duo (`swsDuoHTML`) n'ont plus
      de bulle (elle redisait la colonne) ; seules les colonnes de « Tes positions, en R » (un graphique) en gardent une sans signe.
    - **Les bulles** (`swsBrancher`, le geste de `st2Brancher`) : plus de minuterie au doigt, toucher ailleurs, défiler ou Échap
      ferme ; le second toucher, un clic sur le mot ou Entrée ouvre la fiche (`dicoOuvrir`) ; au téléphone, 14 px sur min(320 px,
      écran − 32 px).
    - **Au téléphone** (≤ 640 px) : l'en-tête (`header.sws-tete` : le titre, « Mes positions · Le marché », « Réel · Démo », « Tous
      tes comptes ▾ ») défile ; une seule rangée collée (`.st2-dock.sws-dk2` > `.st2-barre.sws-dk-r` : `.sws-dk-somm`, la partie
      lue ▾, et `.sws-dk-per`, la période ▾ — 48 px, 54 avec sa marge), chacune sa feuille (`swsPopOuvrir(btn, 'somm' | 'per')`,
      `#sws-pop`, `swsPopChoix`) ; elle s'efface quand on lit vers le bas (`.sws-cache`, `swsDockSuivre`, `SWS_DK`), revient en
      remontant, en haut, feuille ouverte et pendant le défilement du sommaire ; reste en mouvement réduit. Plus de rail dans la
      barre. L'équation garde ses règles du téléphone dans `sw-stats.css` (la règle `.st2-eq-o` de « Mes trades » part au §7.4).
      Plus rien sous 11 px (étape 10, `sw-stats.css`) : les axes, la légende du pupitre, les libellés de Tes payouts et des jauges,
      les parts de « Où va ton argent ».
  - **Les rubriques** : Résultat (courbe par position, semaine ou mois ; tes positions, en R ; régularité semaine par semaine ;
    meilleure et pire), **Argent réel** (`swsRubArgent`, la rubrique de « Mes trades » — voir plus bas — sur les lignes de la
    comptabilité du swing, `staFiltreMode(d,'swing')`, et sur le compte choisi dans le filtre, `staFiltreCompte` : un payout groupé y
    compte la part de ce compte ; « Tes positions » face à l'argent réel ; absente en vue Démo, `swsRubsVu`), Edge (l'équation en R ; long ou short ; par actif ; par jour d'entrée, le dimanche soir avec le lundi ; par
    sortie), Tenue (le jour même, 1-2, 3-5, 6-10, plus de 10 nuits ; les week-ends ; les perdantes qui durent), Exécution (le stop au
    départ, les stops déplacés dont au point mort, à la main ou au plan, la thèse et l'invalidation écrites, laisser courir : les
    gagnantes sorties à la main avant leur première cible, ce qu'il restait), Comptes (par compte et par prop firm, hors compte à
    part). Sous 10 positions « à confirmer » ; une ligne de moins de 3 positions reste grise. La page vierge (`#sws-vierge`) a son
    « Ouvrir une position ».
  - Test : `swstats.mjs` (1440 900, 390 844, 360 740 ; depuis l'étape 9 : la tuile R, son étiquette et sa définition, les mots,
    aucune étiquette S32, le verdict et sa bulle, le coach sur un jeu construit — 24 longs perdants face à 24 shorts gagnants —,
    les deux signes, la bulle au doigt et au clavier, la rangée collée et ses feuilles au téléphone) ; `swsections.mjs` (les mots
    de la refonte) ; le style : `apple.mjs` / `vert.mjs` avec `"seul=swing stats"`.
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
  - **La publication** (`swmPublier`, sur le modèle de `sfPublier` ; la cloche la suit aussitôt, `notifPostNeuf`, 31 octobre 2026) : `cat:'position'` et `sp` = `swmPayload(id)` = `{id, sym, nom,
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
