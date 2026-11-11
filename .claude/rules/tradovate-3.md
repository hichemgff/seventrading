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
  - "outils/tests/tvcomptes.mjs"
  - "outils/tests/seancev.mjs"
  - "outils/tests/tvnouveau.mjs"
  - "outils/tests/tvpayout.mjs"
  - "outils/tests/mthorloge.mjs"
  - "outils/tests/mtvoix.mjs"
  - "outils/tests/cmdirect.mjs"
---
# La synchro Tradovate et ce qu'elle nourrit (partie 3 sur 3)

Suite des parties 1 et 2 (mêmes chemins). La partie 2 décrit la 0.10 et la 0.10.1 ; ici, de la 0.10.2 à la 0.10.6, la correction du 9 novembre au soir (Minotor seul) et la synchro dans Mes comptes.

### Les relevés relus, gardés à plusieurs, et le tarif réel des frais (0.10.2, 9 novembre 2026)

L'utilisateur, après la 0.10.1 : « toujours la même chose, le chiffre ne colle pas et en plus ça importe que la session
d'aujourd'hui en ne prenant pas en compte les autres sessions !!! ». Deux causes que la 0.10.1 ne couvrait pas :
- **Le relevé de ce matin n'était jamais relu** : l'extension le garde (dix jours), mais il avait été lu et accusé par la version
  d'avant (qui laissait une journée déjà tradée) ; rouvert à l'identique, il ne repart pas (même empreinte). **`histoRelire`** (à
  chaque `ready`, une fois par compte, `tvx.hv` = 3) envoie `histoAck {cle: env|nom et env|id, emp: 'relire-3'}` puis `whois` :
  une extension 0.10.1 ou d'avant redonne son dernier relevé, une 0.10.2 tous — **sans changer d'extension** pour le premier.
- **Un relevé chassait le précédent** : `sw.js` ne gardait que le dernier par compte ; en ouvrant ses rapports, Tradovate charge
  « Aujourd'hui », qui écrasait « Cette année » quand l'onglet Minotor n'était pas là pour le lire. **Extension 0.10.2** :
  `S.histo[clé]` est une liste (six au plus, `HISTO_MAX` ; un objet seul d'un disque d'avant se relit), `S.histoAck[clé]` un
  ensemble d'empreintes (une chaîne d'avant se relit) ; `histoEnAttente` livre chaque relevé non accusé **du plus ancien au plus
  récent** (le plus récent a le dernier mot sur une journée) ; un accusé `relire…` efface ceux du compte. `recevoirHisto` ne
  remplace plus le diagnostic du flux (`sante`).
- **Le tarif réel** : le bloc ALL TRADES d'un relevé donne `tvx.fpc` = frais / contrats (0,64 $ pour le live TPT de l'utilisateur,
  113,92 / 178) ; **`fraisAuTarif`** met les frais d'une séance en direct à ce tarif (`fraisJour` = fpc × contrats des trades de
  Tradovate du jour) — le P&L en direct colle à celui de Tradovate avant même son relevé. La provenance des frais d'une journée
  (`tv.fraisS`) : `r1` un relevé de cette seule journée (exact), `r` un relevé de plusieurs journées (réparti au prorata des
  contrats), `f` le tarif appris ; un relevé de plusieurs journées ne remplace jamais `r1` ; le tarif ne touche ni `r`, ni `r1`, ni
  des frais corrigés à la main (`fraisJour` sans provenance).
- **Mon profil** (`releveLigne`) : « Dernier relevé lu à 10:42 : du 6 novembre 2026 au 9 novembre 2026 · 109 trades sur 2 journées
  · frais réels 0,64 $ par contrat », et pour un relevé d'une seule journée, « Pour tes séances d'avant, ouvre-le sur « Cette
  année » » (`tvx.hder` = `{at, de, a, n, j, fpc}`).
- Tests : `tvxsw.mjs` (86 : un disque d'avant relu, deux relevés livrés dans l'ordre, l'accusé par relevé, `relire`, six au plus),
  `tvsync.mjs` section 16 (le `relire-3` une fois, le tarif appris, une séance en direct à ce tarif, les frais exacts d'une journée
  gardés, le panneau), `tvxe2e.mjs`, `seancev.mjs`, `sallelive.mjs`.

### Les frais réels sans relevé, et le chemin vers Rapports retenu (0.10.3, 9 novembre 2026)

La capture du panneau par l'utilisateur (« le montant n'est toujours pas bon » ; « je veux que les séances s'intègrent sans que
j'aie besoin d'aller dans Rapports ») : « Aujourd'hui, ton onglet Tradovate a lu 105 exécutions → 62 trades » (le direct complet),
la carte à +$642 contre $661.58 chez Tradovate (le « Total » de son tableau des comptes), et « L'extension ne trouve pas le bouton
Rapports de Tradovate ».
- **Les frais** : Minotor comptait le barème du comparateur (0,75 $ par contrat), Tradovate facture 0,64 $. **`fraisDuSolde`** (à
  chaque solde reçu, `fraisSoldeAppliquer` dans la file `TVX.file`, et à chaque lot, avant `fraisAuTarif`) : le P&L réalisé que
  Tradovate donne pour la journée (`cashBalance.realizedPnL`, dans `soldes`) est **net de ses frais** ; les frais réels du jour =
  la somme brute des trades de Tradovate de la journée − ce P&L, **seulement s'ils sont plausibles** (`fraisPlausibles` : entre la
  moitié et 1,6 fois le barème — `baremeJour`, les frais du barème sans `fraisJour` —, de 0,05 à 8 $ par contrat) : un P&L brut, ou
  des trades qui manquent encore, ne donnent rien. Provenance **`s`** (un relevé d'une journée, `r1`, garde le dernier mot ; un
  relevé de plusieurs journées et le tarif appris ne la remplacent pas) ; le tarif par contrat appris au passage (`tvx.fpc`,
  `fpcJ`). Le contrôle de complétude ne dit plus « Écart » pour un écart qui est celui des frais. Mon profil (`fraisLigne`) :
  « Frais réels du jour : $113.92, d'après ton P&L Tradovate » (ou « d'après ton relevé », ou « au tarif réel… »).
  `window.tvxFraisDuSolde`. **À vérifier sur le vrai compte** : que `realizedPnL` est bien net (sinon rien ne change, le barème reste).
- **Le chemin vers Rapports** (`releve.js`) : le chemin n'était **jamais retenu** — l'élément cliqué était décrit 1,5 s après le
  clic, quand le menu qui le portait s'était refermé, et le décrire exigeait qu'il soit encore visible. Désormais chaque vrai clic
  est **décrit à l'instant du clic** (`decrire`) ; quand la fenêtre des rapports paraît (guettée 12 s), le dernier clic est l'étape
  qui l'ouvre et le clic d'avant (s'il a eu lieu dans les 6 s) celle qui a ouvert le menu (`retenir` : `cheminRapports = {v:2, at,
  etapes}`, deux au plus) ; `ouvrirRapports` rejoue (une étape de menu n'est cliquée que si la suivante n'est pas déjà là ;
  `trouver` : l'id, le texte ou le nom, les classes, la place). `boutonRapports` reconnaît aussi un texte « Rapports » posé dans un
  span d'un élément de menu. Un chemin appris après un échec « bouton » relance une tentative tout de suite (au lieu de six heures).
  Extension **0.10.3**.
- Tests : `tvsync.mjs` section 17 (un P&L brut : rien ; un écart absurde : rien ; le P&L net : les frais réels, la séance comme
  Tradovate, le tarif appris, le panneau ; un trade de plus : les frais suivent ; aucune bulle « Écart »), `tvxe2e.mjs` (« Rapports »
  dans un menu ☰ qui se referme : le chemin retenu en deux étapes, puis rejoué seul — menu, Rapports, « Cette année », Aller, la
  fenêtre refermée ; sous charge, « rouvrir la même vue ne double rien » a échoué une fois — passe seul).

### Le relevé lu là où il s'affiche : dans son cadre (0.10.4, 9 novembre 2026)

L'utilisateur : « pour la session actuelle le P&L est bon, parfait ; mais ça ne récupère pas les autres jours ». Le panneau ne
montrait **jamais** « Dernier relevé lu » : aucun relevé n'était jamais arrivé à Minotor — même ouvert à la main, même après la
redemande de ceux que l'extension garde. Cause retenue (le vrai DOM n'a pas été vu) : **le relevé s'affiche dans un cadre** (une
page du serveur de rapports, ses tableaux et ses graphiques « move mouse over diagrams »), que l'extension ne regardait pas — ses
scripts n'allaient que dans la page principale de `trader.tradovate.com` (`all_frames: false`) ; d'où aussi « ne trouve pas le
bouton Rapports » (la fenêtre, et son « Aller », dans un cadre : `fenetre()` ne la voyait jamais, le chemin n'était jamais appris).
- **`rapport.js`** (nouveau, monde isolé, `parse.js` avant lui, **dans tous les cadres** de `trader.tradovate.com`,
  `web-trader.ninjatrader.com` et **`*.tradovateapi.com`** — permission d'hôte ajoutée) : lit **le relevé à l'écran** (un tableau
  dont un en-tête dit « BUY PRICE » → `tableauPerf`, `resumePerf`), à chaque changement de la page (1,5 s au plus), le compte par
  l'adresse du cadre (`account=…`) ou un texte « LIVE •2171512 », et le confie au worker (`histo`, `vue: 1`, `res`) avec sa trace
  (`reldiag`, forme « page »). Dans un cadre, une fenêtre qui porte « Aller » le signale (`rapportVu`) ; sur l'ordre de `releve.js`
  (`relever`), il choisit « Cette année » (une vraie liste, ou **une liste maison** : l'élément qui montre la période, puis l'option)
  et clique Aller (`releverFait`).
- **`releve.js`** : une fenêtre vue dans un cadre (`rapportVu`) vaut une fenêtre ouverte — pour apprendre le chemin du clic, et pour
  l'ouverture automatique : `relever`, puis l'attente du relevé (le worker l'a reçu, `histo`, ou un cadre l'a lu, `relDiag`), puis la
  croix de la fenêtre qui porte le cadre ; état « cadre » si rien n'est venu. Dans la page principale aussi, une liste « Date »
  maison (`listeMaison`).
- **`hook.js` / `bridge.js` dans tous les cadres** (`all_frames`, `match_about_blank` ; une origine « null » se parle en `*`) ; la
  requête de rapport reconnue plus largement (`requestreport` ou `/reports/`, tout serveur ; l'environnement par le nom du serveur,
  sinon celui de la page ; le nom de rapport et le compte lus sous plusieurs formes ; une réponse JSON fouillée pour son tableau ou
  son CSV, `texteRelevé`) ; **chaque réponse de rapport est tracée** (`reldiag` : serveur, chemin, statut, forme, compte, trades lus —
  jamais le contenu).
- **`sw.js`** : `relDiag` (les cinq dernières traces, sur le disque, dans `pull`/`ready`) ; un relevé sans serveur ni compte va au
  **seul** compte relié qui convient (deux : il attend). `minotor.js` relaie `reldiag`. Extension **0.10.4**.
- **Mon profil** (`relDiagLigne`) : « Dernier relevé vu par l'extension à 10:42 : rpt-live.tradovateapi.com · lu à l'écran · compte
  2171512 · 62 trades lus », ou « Aucun relevé vu par l'extension pour l'instant… » — **la ligne à demander à l'utilisateur** ;
  `autoLigne` connaît l'étape « cadre ».
- Tests : `tvxsw.mjs` (89 : le compte d'un relevé sans compte, deux comptes reliés : il attend, `reldiag`), `tvxe2e.mjs` (la page
  simulée autorise les cadres du serveur de rapports, `frame-src` ; le relevé dans un cadre de `rpt-demo` avec sa liste maison : le
  chemin appris quand le cadre paraît, « Cette année » et Aller dans le cadre → vendredi dans Minotor, Mon profil dit ce que
  l'extension a vu ; puis seule : le menu, Rapports, « Cette année » et Aller dans le cadre, la fenêtre refermée, le trade du jeudi
  ajouté). Les clics souris de Playwright n'atteignent pas ce cadre positionné : le geste du trader y est simulé par des clics de la page.

### L'extension va chercher les autres jours elle-même : les menus ouverts, les relevés en grille (0.10.5, 9 novembre 2026)

L'utilisateur, après la 0.10.4 : « toujours pas les autres jours » ; « le souci, c'est que l'extension doit aller d'elle-même regarder
les autres jours ». Deux causes vues dans le code (le vrai DOM de Tradovate n'a toujours pas été vu) :
- **Un échec « bouton » bloquait la journée** : l'extension attendait 24 h avant de réessayer, et une nouvelle version n'effaçait pas
  l'échec noté par la précédente — une 0.10.4 installée après l'échec de la 0.10.3 n'a peut-être rien retenté. Désormais
  `autoHisto[clé].v` = la version qui a essayé : **une nouvelle version réessaie tout de suite** (sauf un `ok`), et un échec
  « bouton » se retente au bout de 3 h.
- **« Rapports » caché dans un menu** : l'extension attendait que le trader lui montre le chemin. **`explorerMenus`** (`releve.js`) :
  quand ni le bouton nommé ni le chemin retenu ne mènent aux rapports, elle **ouvre elle-même les déclencheurs de menu** de la barre
  du haut (au-dessus de 90 px) ou du rail de gauche (moins de 70 px) — un élément `aria-haspopup` ou `aria-expanded`, des classes
  `menu`, `burger`, `bars`, `toggle`, `dropdown`, `more`, `kebab`, `ellipsis`, `options`, ou un texte ☰ ≡ ⋮ ⋯ « Menu » ; dix au
  plus —, **jamais** un bouton d'ordre (`sur`), une déconnexion ni un effacement (`DANGER` : déconnexion, logout, quitter, supprimer,
  reset, liquider…), ni un lien qui quitte la page (`href` http, `/`, `target=_blank`) ; elle les presse (la suite des événements de
  souris, `presser` : un menu qui s'ouvre à l'appui aussi, une icône SVG aussi), regarde 700 ms si « Rapports » paraît, et **referme**
  celui qui ne l'a pas (un second appui, seulement s'il a ouvert quelque chose). Trouvé : le chemin est retenu (`cheminRapports` avec
  `auto: 1`, le menu puis Rapports) et rejoué la fois suivante. Pas trouvé : `autoHisto[clé].menus = {n, vus: [{m: le menu, l: ses
  intitulés}]}` (six menus, dix intitulés de 32 caractères au plus — des libellés de l'interface, jamais un montant).
- `boutonRapports` : un élément **caché** qui porte le nom dans un attribut (une bulle) ne masque plus la recherche par le texte visible ;
  « Rapport », « Report », « Account Report » au singulier aussi.
- **Mon profil** (`autoLigne`) : « L'extension ne trouve pas le bouton Rapports de Tradovate (essai à 13:46). Menus ouverts : « ⋮ »
  (Réglages, Aide, Thème). Ouvre tes rapports une fois toi-même : elle retiendra le chemin. » — **la ligne à demander à
  l'utilisateur** si la 0.10.5 échoue encore (avec « Dernier relevé vu par l'extension… »).
- **`rapport.js` lit aussi un relevé dessiné en grille** (`lignesGrille` : des `div`, pas un `<table>` — la feuille « BUY PRICE », la
  rangée qui porte aussi SYMBOL et SELL PRICE, ses rangées sœurs du même nombre de cellules, et ALL TRADES en paires libellé / valeur),
  le relit toutes les 2 s dans un cadre (en plus des changements de la page), et le dit quand une page a l'air d'un relevé sans rien de
  lisible (`direVide` : `reldiag` forme `vide`, le nombre de tableaux, de lignes, de cadres, de toiles — « vu mais illisible » dans Mon
  profil). Le texte cherché est celui qu'on voit (`texteVu`, sans les scripts : un script de la page qui contient « BUY PRICE » ne
  passe plus pour un relevé affiché). Permissions d'hôte : `*.tradovate.com`, `*.ninjatrader.com` en plus. Extension **0.10.5**.
- **Piège des tests** : `attendre(fn)` s'arrête dès que `fn` rend une valeur vraie — un tableau vide `[]` l'est ; rendre `null` tant
  que la liste est vide (le scénario de la grille semblait échouer côté extension : il lisait Minotor une seconde après « Aller »).
- Tests : `tvxe2e.mjs` (82 : un relevé en grille dans un cadre, lu → le trade du 3 novembre ; une barre avec « Se déconnecter »
  — jamais touché —, un menu ⋮ sans Rapports — ouvert puis refermé — et un menu ≡ qui porte « Rapports du compte » : l'extension le
  trouve seule, relève dans le cadre, referme, retient le chemin ; sans menu qui porte Rapports : « bouton », les menus vus, et Mon
  profil qui les dit), `tvxsw.mjs` (89), `tvxparse.mjs` (75), `tvsync.mjs`.

### Chaque journée à son Total P/L de Tradovate (0.10.6, 9 novembre 2026)

L'utilisateur, après la 0.10.5 (« ça fonctionne ! ») : « pourquoi cette différence ? » — la carte à −$852 (solde $24,148), le relevé de
l'année : Gross P/L $(13.50), 451 trades, 1 240 contrats, Trade Fees & Comm. $(845.62), Total P/L $(859.12) ; puis vendredi : +$926
dans Minotor, Total P/L $932.28 dans son relevé du jour (« Date personnalisée », JOUR 11/06/2026 : 148 contrats, frais $(94.72)) —
« il doit prendre le Total P/L dans All trades, c'est simple ».
- **La cause** : le bloc ALL TRADES d'un relevé de plusieurs journées ne donne qu'**un** total de frais ; Minotor le répartissait au
  prorata des contrats (0,682 $ chacun), quand Tradovate avait facturé 0,64 $ vendredi et aujourd'hui (d'autres journées plus) — et les
  frais exacts du jour (`s`, 113,92 $ pour 178 contrats) étaient gardés sans que le reste soit réajusté : 845,62 × 178 / 1 240 =
  121,39 $ de part, 7,47 $ manquaient au total (−$851.65 affiché −$852).
- **Minotor** (`sync.js`) : le relevé de plusieurs journées est **gardé** (`C.tv.frel = {de, a, f, q: contrats par journée, n:
  trades par journée, at}` ; celui qui remonte le plus loin garde le dernier mot) ; **`fraisRepartir`** : une journée aux frais exacts
  (`r1` son propre relevé, `s` le P&L de Tradovate du jour) garde les siens tant qu'ils couvrent autant de trades que le relevé ce
  jour-là (`C.tv.fraisN`, posé avec `r1` et `s` ; inconnu d'avant : gardés), une journée que le carnet n'a pas entière garde sa part
  sans l'écrire, **le reste du total** va aux autres (`r`) au prorata, la dernière au centime ; un reste négatif : le prorata d'avant.
  Appelé après chaque relevé (`appliquerHisto`) et chaque P&L du jour (`fraisDuSolde`) : **le total du compte est celui de Tradovate
  au centime**, et chaque journée qui devient exacte réajuste les autres. `HISTO_V` = 4 : les relevés gardés par l'extension sont
  relus une fois (`relire-4`), sans rien faire. Mon profil (`exactesLigne`) : « Frais de Tradovate : total du relevé $845.62 · 2
  journées au centime, 16 qui se partagent le reste (l'extension les relève une à une) » ; `autoLigne` : « Puis 16 journées relevées
  une à une : chacune prend son Total P/L de Tradovate », ou l'étape qui a arrêté (`JOURS_ETAPES`). `aRelever` redonne à l'extension
  (0.10.6 et plus, `verAu`) un compte qui a des journées `r`.
- **L'extension 0.10.6** : après le relevé de l'année, **chaque journée relevée seule**. `releve.js` (`chaqueJour`, dans les deux
  chemins — la fenêtre dans un cadre ou dans la page — avant de la refermer) donne l'ordre `relever {at, parJour: 1}` ; `rapport.js`
  (le document qui porte « Aller ») prend les journées du relevé qu'il vient de lire (`dernierLu.jours`, `joursDe` : la date la plus
  tôt de chaque ligne, MM/DD/YYYY), les plus récentes d'abord, quarante au plus, **jamais aujourd'hui** (sa séance peut continuer),
  jamais une journée déjà relevée seule (`joursLus = {compte: {iso: ms}}`, sur le disque) ; pour chacune : **« Date personnalisée »**
  (`choisirPeriode(UN_JOUR)`, une vraie liste ou une liste maison ; rien si elle y est déjà), **le champ « JOUR »** (`champJour` : la
  feuille « JOUR : » / « DAY » et le champ près d'elle, sinon un champ qui montre une date ; `poserJour` : MM/DD/YYYY — ISO pour un
  champ `date` —, le setter natif, `input`, `change`, `blur`), **Aller**, puis l'attente (15 s) que le tableau lu soit celui de cette
  journée seule — il part au worker comme tout relevé, Minotor en prend les frais exacts (`r1`). `releverFait` : `encours` (le nombre),
  puis `jours-ok` / `jours-perso` / `-champ` / `-aller` / `-lecture` / `-autre` (une autre période montrée) / `-geste` / `-rien`, avec
  `ok` et `n` ; `releve.js` attend 20 s par journée (quinze minutes au plus) et le garde dans `autoHisto[clé].jours`. Un vrai geste du
  trader dans le cadre, ou `releverStop` (un geste dans la page), arrête tout. Une étape qui ne répond pas arrête la suite ; ce compte
  se retente au bout de 24 h (6 h si tout va bien, 5 min après un geste : il reprend où il en était, `joursLus`). **Une nouvelle version réessaie tout de suite, même après un `ok`** (Minotor ne
  redemande un compte que s'il lui manque quelque chose).
- **Pas encore vu sur le vrai Tradovate** : que « Date personnalisée » et le champ « JOUR » acceptent une date posée par le script (la
  capture de l'utilisateur montre DATE « Date personnalisée », JOUR « 11/06/2026 », DE… et Aller). Si ça bloque, Mon profil dit
  l'étape (« le champ « Jour » introuvable »…) : la ligne à demander.
- Tests : `tvsync.mjs` section 18 (aujourd'hui aux frais exacts, le relevé de l'année : le reste à 6 $ réparti, le total au centime ;
  une journée relevée seule à 1,11 $ : le reste réparti de nouveau, sa séance celle de Tradovate, Mon profil), `tvxe2e.mjs` (85 : la
  page de rapports simulée a « Date personnalisée », le champ JOUR et les frais exacts de chaque journée — vendredi $(1.20), jeudi
  $(0.80) contre $(2.00) pour l'année — : seule, après l'année, vendredi puis jeudi relevés seuls, leurs frais exacts dans Minotor,
  `joursLus` ; la fois suivante, rien n'est relevé deux fois), `tvxsw.mjs`, `tvxparse.mjs`, `seancev.mjs`, `sallelive.mjs`.

### Un trade de plus après le relevé du jour (Minotor seul, 9 novembre 2026 au soir)

L'utilisateur, captures à l'appui (son challenge Take Profit Trader 25K, une séance) : « j'ai repris un trade par la suite et ça
s'est bien mis à jour en temps réel mais de manière fausse, encore une fois c'est le souci des frais » — +$668 dans Minotor, TOTAL
$663.00 dans le tableau des comptes de Tradovate.
- **La cause** : le relevé « Aujourd'hui » (Tradovate le charge à l'ouverture des Rapports ; l'extension le lit) donnait aux frais du
  jour la provenance `r1`, qui avait **le dernier mot** : `fraisDuSolde` ne regardait plus le P&L de Tradovate du jour, `fraisAuTarif`
  non plus. Le trade pris ensuite arrivait en direct **sans ses frais**.
- **Désormais** : des frais exacts (`r1`, `s`) ne valent que **pour les trades qu'ils couvrent** (`C.tv.fraisN` : leur nombre ;
  `C.tv.fraisQ` : leurs contrats). `fraisDuSolde` : un `r1` garde le dernier mot tant que la journée a ce nombre de trades ; un trade
  de plus (ou un `r1` d'avant, sans `fraisN`), et le P&L de Tradovate du jour (net de ses frais) reprend la main (`s`). `fraisAuTarif`
  (sans P&L de Tradovate) : les frais exacts + le tarif réel × les contrats des trades venus depuis (`f`). `fraisRepartir` : une journée
  qui reçoit des trades après le relevé de l'année garde, dans ce total, sa part exacte d'alors (`frel.fx`), les autres journées ne
  bougent pas. **Rien à réinstaller** (extension 0.10.6 inchangée).
- Tests : `tvsync.mjs` section 19 (le relevé « Aujourd'hui », un trade de plus puis le P&L de Tradovate : la séance au centime ; un
  trade de plus sans P&L : son tarif ajouté aux frais exacts), `tvxe2e.mjs` (85, seul : sous la charge de cinq tests en parallèle,
  « seule : le menu, Rapports… » a dit « fenetre » — l'ouverture a passé ses 8 s), `sallelive.mjs`, `seancev.mjs` (l'échec connu du
  profil de SniperNQ).

### La synchro dans Mes comptes, plus dans Mon profil (`comptes-sync.js` + `.css`, préfixe `tsc`, 9 novembre 2026)

Demande de l'utilisateur, mot pour mot : « Il faut ajouter dans les comptes, quand on ajoute un compte, le fait de pouvoir synchroniser
automatiquement les comptes et faire l'explication de comment ça fonctionne ainsi que le lien de l'extension ; ensuite il faut que
quand un compte est détecté mettre une pastille pour indiquer à la personne qu'un compte est détecté, je parle à côté de challenges,
financés, live, démo, et également envoyer une notification ; ensuite il faut déplacer également les infos qu'on retrouve dans Mon
profil concernant la synchronisation dans comptes (challenge, financé, live et démo) : ça doit être visible dans la partie Mes Comptes,
pas dans la partie Mon profil. » Injecté après `payout.js` (styles après `nouveau.css`). Réservé comme toute la synchro (`tvxAutorise`).
- **Mon profil n'a plus la synchro** : `tvSyncProfilHTML(opts)` ne dessine plus rien sans `opts.phase` (l'appel de `profilRendre` rend
  `''`). Les mentions « Mon profil → Synchro Tradovate » / « Mon profil → Préférences » (la bulle d'un compte vu, `direct.js`) disent
  « Mes comptes → Synchro Tradovate ». **Les notes plus haut qui disent « Mon profil » pour le panneau (`fluxLigne`, `relDiagLigne`,
  `autoLigne`, `releveLigne`, `exactesLigne`, `fraisLigne`, `soldeLigne`, l'étape guidée) parlent maintenant de la plaque de Mes comptes.**
- **La plaque « Synchro Tradovate »** (`#tsc`, `tscRendre`, entre la barre `#acc-bar` et la grille des cartes ; `renderAccounts` et
  `applyPhase` enveloppés) : un en-tête-bouton (la tuile du symbole de la synchro, « Synchro Tradovate », l'état — le point vert d'une
  synchro active, orange de ce qui attend, gris sans extension — et « 2 comptes reliés · 1 détecté à relier », la pastille, le chevron ;
  `aria-expanded`) ; dedans, **le panneau de `sync.js` filtré sur la phase vue** (`tvSyncProfilHTML({phase})`, `phaseVue()` : `challenge`,
  `funded`, `live`, `demo`) — ses comptes reliés (`phaseMesComptes` : démo, sinon live = financé `estLive`, sinon la phase du compte) et
  les comptes détectés qui lui reviennent (`phaseDetecte` : la phase devinée par `tvnDevine`, challenge par défaut ; jamais démo) —, puis
  **« Comment ça marche ? »** (`tscAideHTML` : les trois étapes, **« Télécharger l'extension · version 0.10.6 »** en capsule teintée d'or,
  l'installation — décompresser, `chrome://extensions`, le mode développeur, « Charger l'extension non empaquetée », le dossier
  `tradovate-minotor`, une mise à jour —, la promesse : lecture seule, jamais le mot de passe ni le jeton). **Dépliée** par défaut et
  d'office quand un compte est détecté ou que l'extension manque ; repliée si le trader l'a repliée (`localStorage` `jd-tsc-ouv`).
  `sync.js` → `rafraichirPanneau` → `window.tscMaj` (**un seul redessin par rafale, 250 ms** ; rien n'est réécrit si le HTML est le même :
  sans cela, la plaque redessinée à chaque message de l'extension faisait passer le direct de 1,8 s à 4,1 s dans `tvxe2e`).
- **Les pastilles** (`tscPastilles`, `.tsc-pt`, le rouge des badges comme la cloche) sur **Challenges, Financés, Live et Démo** — la
  bascule de Mes comptes (`#btn-c`, `#btn-f`, `#btn-l`, `#btn-d`) et le menu (`.nav-item[data-phase]`) : le nombre de comptes détectés
  dans Tradovate, ni reliés ni ignorés, rangés dans leur phase devinée (`window.tvxDetectes()` de `sync.js` : `{cle, nom, env, taille,
  phase, c}`, vide synchro en pause) ; « 1 compte Tradovate détecté : à relier dans Challenges » pour un lecteur d'écran et en bulle.
  **La notification** « Nouveau compte Tradovate » existait déjà (`tvnProposer` de `nouveau.js`, une par compte).
- **« Nouveau compte »** (`renderWiz` enveloppé → `tscWizMaj`, `#wiz-tvx` à la première étape, sous le type ; ni pour « Passer en réel »
  ni pour « Dupliquer ») : « Synchronisation automatique » — l'état de l'extension, les comptes détectés (firme et taille devinées, leur
  phase, le serveur) et **« Créer et relier »** (ferme l'assistant, ouvre la feuille de `nouveau.js`, `tscWizCreer`), **« Ou relier le
  compte que tu crées ici à : »** (les choix `lk-wiz` des comptes linkés : « Ne pas le relier » ou un compte détecté, `wizState.tvxCle` ;
  un seul compte à la fois — plusieurs : « relie-les ensuite dans Mes comptes ») ; `createAccountFromWizard` enveloppé : le compte créé
  est relié (`tvxLierCle`) et la bulle « Compte relié à Tradovate » le dit ; puis « Comment ça marche ? » et le lien.
- **Le lien de l'extension** : `telechargements/minotor-tradovate.zip`, **servi par Vercel** (le dossier source `extension/` reste dans
  `.vercelignore`), construit par **`python3 -I outils/tradovate/empaqueter.py`** (le dossier `tradovate-minotor`, dates fixes ; il
  s'arrête si `TSC_EXT.ver` de `comptes-sync.js` n'est pas la version du manifest). **À chaque nouvelle version de l'extension** : la
  version dans `manifest.json`, `minotor.js` et `TSC_EXT`, puis le script. `vercel.json` sert le fichier (`handle: filesystem`).
- Tests : **`tvcomptes.mjs`** (1440 900, 390 844), et les tests qui lisaient le panneau dans Mon profil le lisent dans Mes comptes :
  `tvsync.mjs` (`__synchro(motif)` : la phase du compte relié dont le nom Tradovate répond au motif), `tvxe2e.mjs` (`openPhase` ; et il
  attend le trade de la position, apparié par le secours 8 s après la sortie, avant le relevé de la 0.8 — arrivé pendant « rouvrir la
  même vue ne double rien », il faisait échouer ce contrôle de temps en temps), `tvnouveau.mjs`, `admintout.mjs`.

#### À valider avec l'utilisateur
- La plaque entre la barre et les cartes, dépliée par défaut ; les pastilles au rouge des badges ; la phase devinée d'un compte détecté
  (un compte dont le nom ne dit rien va dans Challenges) ; le zip servi par Vercel (n'importe qui peut le télécharger : la synchro, elle,
  reste réservée).

### Ouverte à tous les membres (11 novembre 2026)

Demande de l'utilisateur : « tu peux donner accès à la synchro Tradovate à tout le monde ». **`tvxAutorise()` est vrai pour tout membre
connecté** (`TVX_POUR_TOUS = true` dans `sync.js`, un seul interrupteur : `false` la réserve de nouveau à Hichem et aux deux admins —
`TVX_EMAILS`, `adtAdmin`). Tout ce qui la lit s'ouvre avec elle : la plaque et les pastilles de Mes comptes, « Nouveau compte », les
séances vérifiées, le direct et la salle en direct, l'horloge, la voix sur la position, le payout détecté, le nouveau compte détecté.
Ce qui est écrit plus haut sur « réservée » (partie 1, `tvxAutorise`, `horsSynchro`) décrit le comportement avec l'interrupteur à `false`.
- **Les tests** : `window.JD_TVX_TOUS` passe avant l'interrupteur ; `base.mjs` et `tvxe2e.mjs` le posent à `false` par défaut (les scénarios
  « un membre : rien » restent vrais), **`JD_TVX_TOUS=1`** montre la production. `tvcomptes.mjs` (section 6 bis) : un membre ordinaire a la
  plaque, le compte détecté, sa pastille et sa notification.
- **Avant un vrai lancement public**, la partie 2 (« À faire avant un lancement public ») reste à faire : l'accord de NinjaTrader, les
  carnets hors du document `users/{uid}` (1 Mo) pour les comptes copiés, la politique de confidentialité.

