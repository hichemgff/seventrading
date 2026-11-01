---
paths:
  - "outils/stats/**"
  - "outils/tests/stats2.mjs"
---
# Les statistiques (suite 2) : la finition de la refonte

Suite des notes `stats` et `stats-2` (presque pleine), mêmes chemins : elle se charge avec elles. Le 1er novembre 2026, une critique
de la page refaite (des problèmes classés haute, moyenne, basse) : chacun vérifié à l'écran, corrigé, sa capture revue. Les classes
nouvelles ne sont émises que par « Mes trades » (`#st2.st2-mt`), sauf mention du Swing (note `swing-sections-2`).

### Ce qui a changé, partie par partie

- **Les définitions et les formats** : `ST2_DEF.froid` (« À froid : un trade pris 2 minutes ou plus après un trade perdant ») ; `roi`
  devient « Pour $1 dépensé » ; `fiable` dit les trois niveaux (Solide, À confirmer, À surveiller). `st2Plur(n, m, p)` (un pluriel dont
  le nombre passe par `st2Nb` dès 1 000) ; `st2Mt(v)` (au téléphone, un montant de $1,000 ou plus en court, `st2Ks`) pour les valeurs des
  listes divergentes. Partout « pour $1 perdu », « pour $1 dépensé » (plus « 1 $ »).
- **Le pupitre** :
  - la tuile 1 (« Un trade en moyenne ») : quand l'écart par trade ne passe pas `st2Tient` (`st2Verdict(D).Re`), son écart est gris
    (`'neutre'`) et suivi de « · pas encore net » — le vert disait un progrès que le verdict refusait ;
  - « avant : … » s'écrit avec deux espaces insécables (`\u00a0:\u00a0`) : jamais coupé après ses deux-points ;
  - le profit factor : l'étiquette tire son nombre de la valeur affichée (`pfN = st2Pf(pf)` : « $0.60 gagnés pour $1 perdu » sous
    « 0,60 », plus de double arrondi) ; `data-v` à six décimales (aussi dans `sw-stats.js`) ;
  - la tuile 4 (« Plus grosse baisse ») : une baisse qui court du 1er jour à aujourd'hui (`sansRebond` : elle égale le P&L) a pour
    étiquette « depuis le 1er jour, sans rebond » ; si la période d'avant a fini elle aussi à son plus bas, pas d'écart (il redirait
    celui du P&L) et sa bulle le dit (« Sur les 30 jours d'avant aussi, la baisse a couru du 1er au dernier jour (−$X) : son écart est
    celui de ton P&L. ») ;
  - la couverture : chaque morceau dans un `span.st2-cov-t` (« 291 trades relevés (44 avant) · sur 57 séances ») qui passe à la ligne
    comme une phrase ; le nombre d'avant en `st2Nb` dès 1 000 ;
  - une seule pastille : avec « Historique court » ou « Rien à comparer », la capsule « Rien sur … » / « … : N jours seulement » ne
    s'ajoute plus ;
  - la courbe : **la plus grosse baisse** est une plage grise pleine derrière la courbe (`rect.st2-sc-recz`, `#2C2C2E`), le niveau du
    sommet en tirets (`path.st2-sc-rech`, `#636366`) et son montant en rouge sous le creux (`span.st2-sc-rec`, à droite du creux,
    où la courbe remonte ; à gauche, `.g`, seulement tout près du bord droit) — omis quand il vaut le P&L, et quand la courbe est par
    semaine ou par mois (sa baisse n'y est pas celle, jour par jour, de la tuile : deux montants sous le même nom) ; la légende « Plus
    grosse baisse » (`.recz`). Le Swing garde `st2-co-rec` / `st2-co-rec-h`.
- **Le verdict** (`st2Verdict0`) : sans écart net par trade, la phrase suit la tuile 1 (`dT`, l'état de son écart) — « un trade te coûte
  un peu moins qu'avant (−$5 contre −$8.67), pas encore assez pour le dire » quand la tuile bouge ; « à peu près autant » seulement quand
  elle ne bouge pas (moins de $1).
- **Le coach** (`st2Coach`) :
  - **la revanche** (juste après une perte, moins de 2 minutes) n'est une erreur que si elle fait pire que les trades à froid **et** que
    les trades pris après un gain (`apG`, 10 trades sur 5 séances au moins : `Rg = st2Tient(rev, apG, {k:1})`) ; sinon, si les trades pris
    vite (moins de 2 min après le précédent, quel qu'il soit) font pire que les autres (`Rv = st2Tient(vite, lent, {k:1})`), le constat
    `vite` la remplace (« Tes trades pris moins de 2 minutes après le précédent », geste « Après chaque trade, attends deux minutes. »,
    règle « Après chaque trade, 2 minutes sans trader ») ; sinon elle descend à « À surveiller ». `D.lec.revanche` garde `Rg`, `apG`, `Rv`,
    `vite` ; la réponse d'« Après une perte » (`st2PerteBloc`) les suit ;
  - les unités disent la comparaison : « perdus en plus face à tes trades à froid », « … face à tes autres trades », « … qu'à 2 contrats
    ou moins », « … qu'à la même taille », « … qu'après un jour vert »… ; chaque constat porte `ur` (l'unité de R : trade, contrat, jour) ;
    une ligne « À surveiller » dit son chiffre par cette unité (`st2FigSurv` : « −$12 · perdus en plus par trade · pas encore net ») ;
  - **plus de constat « concentration »** (tes meilleurs jours font ton P&L : pas une erreur à corriger ; Ta régularité le dit) ;
  - la carte « À faire » perd la pastille « Règle : … » (la règle se lit dans « Ajouter à ma Discipline » ; `span.st2-sr` « Règle
    proposée : … » pour un lecteur d'écran).
- **Les réponses des parties** (`st2RubVerdict`) : Comptes nomme le compte en cours le plus au-dessus de sa règle de constance ; la carte
  dit « Tes N semaines font X chacune » quand elles sont toutes égales, « à l'équilibre » seulement sous $1 ; Horaires compte les heures
  d'au moins 10 trades qui finissent dans le vert (« Une seule de tes 5 heures d'au moins 10 trades finit dans le vert : 16:00 – 17:00. »).
- **Tes comptes** :
  - un par un : la conclusion se calcule d'abord ; « Tes N comptes font X chacun » quand ils font tous le même P&L ; replié, les 3 premiers
    de chaque phase, le meilleur et le pire cités, puis la suite jusqu'à 8 (« Voir les N autres » compte ce qui est caché) ; deux comptes
    du même nom : « linké « Duo » · n° 1/2 » (`lkListe`) ;
  - ce que deviennent tes comptes : ni conclusion en vue (elle redisait les anneaux : lue par un lecteur d'écran) ni ligne de la période
    (la réponse de Comptes la dit) ; le ⓘ du titre dit comment un compte se termine ; les anneaux comptent les payouts **de la période**
    (`st2Issues` : `nPayP`, `mPayP`) ; quand ils ne lisent pas « depuis le début » et que leur nombre diffère de celui d'Argent réel, une
    ligne dit pourquoi (`st2PayEcart` : des payouts du swing — « dans « Mes positions » » —, qui attendent, qui manquent à ta comptabilité
    — avec « Ouvrir la comptabilité » —, ou des lignes qui ne nomment aucun de ces comptes) ;
  - la constance (`st2Constance`) : le seuil = la règle de la firme, sinon **50 %** (null quand la firme n'a pas de règle : jamais
    au-dessus) ; `dessus = part > seuil` ; trié : au-dessus d'abord, puis le plus au-dessus de son seuil, puis la plus grosse part ; « Sur
    <compte>, ton meilleur jour pèse X % de ton gain (règle …) » ou « … : au-delà de 50 %, la plupart des firmes bloquent le payout » ;
  - combien de temps tient un compte (`st2VieBloc`) et par taille (`st2TaillesBloc`) : sans compte tombé (ou avec une seule taille) sur
    la période, ils lisent depuis le début (`D.Sall`, `D.Fall`) — leur réponse commence par « Depuis le début, », leur ⓘ dit pourquoi
    (« Sur les 30 derniers jours, pas un compte n'est tombé : … ») ; au téléphone, une ligne par taille (la taille, son taux, son P&L ;
    ses comptes dessous : rien ne déborde).
- **Argent réel** (`argent.js`) : la tuile 1 s'appelle **« P&L de trading »** (classe `cpt sta-mem`, étiquette « pour mémoire · pas dans
  ta poche », définition `pnl`) ; le `dl` porte `sta-ks` ; dessous **l'égalité** (`p.sta-eg` : « +$1,200 − $216 = +$984 dans ta poche ») ;
  « Depuis le début, il te reste… » (`staRentaBloc`) quand la période n'est pas toute l'histoire ; **Tes payouts** : un seul payout →
  deux tuiles (« Ton payout », « Gardé par les firmes », `sta-mini2`) et « Un seul payout sur …, il y a N jours » (le rythme depuis le
  début seulement à partir de 3 payouts) ; deux ou plus → Moyenne, Le plus gros, Gardé, et « Ton dernier payout : … ». `staVerdict` rend
  toujours `staVerdictSt2` (le code mort est parti) ; `staPocheBloc` est retiré (le Swing ne dessine plus « Ton trading et ta poche »).
  « Ta meilleure firme en argent réel : … ».
- **La période vide** : `ST2_VIDE_SANS` (`carte`, `edge`, `quand`, `erreurs`) — ni ces parties ni leur place au sommaire (`st2SommVu`,
  `st2Rendre`) ; le pupitre propose deux périodes qui ont des séances (`st2PerVides(B)`, jamais la période en cours) ; « (au 1er) »
  (`Dq1` de `st2Bornes`) ; « tradé, validé ou cramé ».
- **Edge, Horaires, Erreurs** :
  - Horaires : la conclusion suit le grain (par heure : parmi les heures d'au moins 10 trades ; par quart d'heure : avec son nombre de
    trades) ; hors de tes horaires : « Hors de tes horaires, un trade perd plus que dedans ; sur N trades, l'écart n'est pas encore
    net. », selon les signes ; les colonnes « par trade » en `st2Nw` ;
  - Du brut au net (`st2FraisBloc`) : chaque maillon porte son opération (`data-op` : + ou =), les totaux la classe `tot` ; l'écart a son
    ⓘ ; un écart qui vaut les frais dit « tes P&L saisis ne comptent pas les frais » ; à l'ordinateur, les montants alignés (deux lignes
    réservées aux libellés, la flèche à leur hauteur) ; **au téléphone, une addition posée** (une ligne par maillon, son signe en tête,
    « = » et un filet aux totaux) ;
  - l'équation : les parts à une décimale (`p1`), et sa conclusion de même (« … avec 49,5 % de gagnants ») ;
  - sans relevé : le bloc « Tes trades n'ont pas encore parlé » seulement dans Edge ; Horaires et Erreurs le disent dans leur ligne grise
    (« aucun trade relevé ») ;
  - Ta régularité : la part des 3 meilleurs jours seulement à partir de 8 jours verts ; ta note et la Discipline : de vraies réponses quand
    la comparaison manque (« sur tes 20 jours tradés ») ; Ta semaine : pas de tuile de quart d'heure sans trade.
- **La carte** : au téléphone, la légende a trois bornes (les sept se chevauchaient) ; à 400 px au plus, « Par jour de la semaine » en
  11 px (ses colonnes font 38 px à 360, ses montants 42 px en 13 px).
- **Au téléphone, rien sous 11 px dans un rang ouvert** (`stats.css`, « finition ») : l'unité d'une ligne, les parts, les axes. Piège : ne
  pas y mettre `.st2-mini dt` — la règle de l'étape 7 les met à 12,5 px, et la même spécificité venue plus tard les ramenait à 11 px
  (+0,9 point de texte à 12 px ou moins).
- **La vue lecture seule d'un admin** (`st2Lecture()`) : les actions qui écrivent (`st2CtBouton`) sont des boutons `aria-disabled`
  (`.st2-lect`, bulle « Vue lecture seule ») ; `st2Regle` sort tout de suite ; « Partager » est caché.
- **Les bulles** (`st2Brancher`) : le focus rendu par la fiche du dictionnaire ne rouvre pas la bulle (`h._st2Retour`), ni un focus moins
  d'une seconde après un geste du pointeur (`h._st2Ptr`) ; le Swing de même. `dicoFermer` gèle le survol 700 ms (`JD_SURVOL_GELE`) : la
  souris laissée sur l'avatar de la barre du haut n'ouvre plus son menu (notes `learning`, `barre-acces`).
- **Le marché** (`marche-page.*`) : au téléphone (container `stmp`, 700 px au plus), « Chaque mois, en moyenne » en 6 colonnes sur deux
  rangées, barres de 64 px, valeurs en 12 px ; la bulle des mois compliqués dit son critère de classement.
- **En clair** (`clair.css`) : le point du jalon de la carte et de sa légende, noir à liseré blanc.

### Les tests mis à jour, la mesure

- `stats2.mjs` : le motif de test (40 trades de revanche à −$50, puis des trades à +$23 pris 3 minutes plus tard — à froid après la
  revanche, puis après un gain ; le net de chaque séance reste −$160) ; la constance (le repère de 50 %, l'ordre K1, K8, K4, K2, K3) ;
  le verdict (V2 « un peu moins … pas encore assez pour le dire », V5 « à peu près autant ») ; les jours parfaits (« sur tes 21 jours
  tradés ») ; la tuile 4 « sans rebond » sans écart (contrôle 9 et les étiquettes) ; Comptes : les rangs `st2-b-vie` et `st2-b-tailles`, le
  seul vide est la constance ; « Ce que deviennent tes comptes » sans ligne de la période, son ⓘ ; la période vide ; sans relevé ; la
  légende de trois bornes au téléphone ; « P&L de trading ».
- `argent.mjs` : « P&L de trading | Payouts reçus | Dépenses | Dans ta poche », « pour $1 dépensé », « pour mémoire », l'égalité ; un seul
  payout ; le Swing sans « Ton trading et ta poche », sa réponse en « Oui / Non… ». `statsfiltre.mjs` : la période vide propose « Depuis
  le début | Tous tes comptes » ; « P&L de trading ».
- **Mesure** (données de `stats2.mjs`, rangs fermés) : à 1 440, 6 854 px (6 897 à la fin de la refonte), 7 660 caractères en vue
  (7 788), 13 blocs ouverts, 12 graphiques, 41 soulignés, 40 ⓘ, aucune bulle sans signe ; à 390, 9 761 px (9 950), 9,5 % des caractères
  à 12 px ou moins, aucun sous 11 px ; à 360, 10 202 px, 9,4 %.

### À valider avec l'utilisateur

Le seuil de 50 % quand la règle de constance d'une firme n'est pas connue ; la revanche jugée aussi face aux trades pris après un gain,
et le constat « trades pris moins de 2 minutes après le précédent » ; le constat « concentration » retiré ; la pastille « Règle : … »
retirée du coach ; « P&L de trading, pour mémoire » dans Argent réel ; « Ton trading et ta poche » retiré du Swing ; la période vide sans
carte, Edge, Horaires ni Erreurs ; « Par jour de la semaine » en 11 px au téléphone.
