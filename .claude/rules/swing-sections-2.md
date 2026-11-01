---
paths:
  - "outils/swing/sw-*"
  - "outils/tests/sw*.mjs"
---
# Toutes les sections en mode Swing (partie 2 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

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
- **Les Statistiques en Swing : la finition** (1er novembre 2026, avec « Mes trades », note `stats-3` ; `sw-stats.js`) : la question de
  Résultat devient « Comment se passent mes positions ? » (`SWS_RUBS`) et sa réponse donne la meilleure et la pire semaine (ou le
  meilleur et le pire mois) ; la régularité compte ses semaines par `swsSemLots(D)` (mémorisé dans `D._sem`) et conclut « N semaines
  vertes sur M. » ; le mot géant passe en `.bas` dans `.st2-s-c` (pupitre et page vierge, comme « Mes trades ») ; les jauges « Positions
  gagnantes » et « Gain / perte moyens » gardent leur valeur blanche (`blanc:true` → `.st2-ja-b`) ; « Ta meilleure firme en trading : … » ;
  « pour $1 perdu » tiré de la valeur affichée (`pfN`), `data-v` à six décimales ; le focus rendu par la fiche du dictionnaire ne rouvre
  pas la bulle (`h._swsRetour`, `h._swsPtr`). Argent réel : « Ton trading et ta poche » (`staPocheBloc`) n'est plus, la réponse dit
  « Oui : +$1,595 dans ta poche. ». Tests : `swstats.mjs`, `argent.mjs`.
- **À valider avec l'utilisateur** (valeurs de départ des sections) : le calendrier (trois couloirs de traits par semaine) et les
  objectifs (le stop « à l'entrée » lu sur la minute de création, le risque rapporté au drawdown du matin de l'entrée, un
  week-end exposé compté une fois par position, un plan compté au jour où il a été posé) ; la Discipline (le verdict « Partiel »
  dès 60 %, l'exposition du week-end rangée sur le vendredi, le risque par position à 20 % du drawdown restant à l'ouverture,
  5 min pour « stop à l'entrée ») et l'Empire (l'XP et l'or des Travaux : 40/15, 30/10, 80/30, 100/40, 60/25, 150/80 ; deux
  Travaux ajoutés sans être demandés, « Une thèse pour chaque entrée » et la toison d'or) ; le Mode Trading (la disposition par
  défaut, la discipline masquée ; ambre à 50 % et rouge à 80 % du chemin vers le stop, le week-end en ambre à 3 h, les bulles à
  1 h et 15 min ; poser le plan depuis la salle) ; le comparateur (les poids du score swing, les critères de l'intention « Pour
  le swing ») ; l'onboarding (les six règles du swing cochées d'office).
