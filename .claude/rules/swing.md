---
paths:
  - "outils/swing/**"
  - "outils/tests/sw*.mjs"
---
# Les deux modes : Scalping et Swing, et les comptes en mode Swing

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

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
