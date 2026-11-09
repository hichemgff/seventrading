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
# La synchro Tradovate et ce qu'elle nourrit (partie 2 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

(Les sections « L'horloge de ta position », « Ta voix au moment du trade », « En direct dans la Communauté » et « À faire avant un lancement public » ont quitté la partie 1 le 8 novembre 2026, telles quelles, pour qu'elle reste sous 40 000 caractères.)

### Les morceaux identiques, le relevé qui fait foi, vendredi rendu (0.10.1, 9 novembre 2026)

L'utilisateur, captures à l'appui : « c'est faux ce qu'il dit » (Minotor : 56 trades, +$872 ; le relevé de Tradovate : 62 trades,
Total P/L $661.58) puis « il n'a importé que la session d'aujourd'hui alors qu'il y avait une session vendredi ».
- **Les 6 trades manquants** : `appliquerLot` reconnaissait un trade déjà là à sa signature (`tvxSign` : jour, secondes, sens,
  contrat, quantité, prix) — même au sein d'un lot. Or Tradovate découpe un gros ordre en morceaux identiques (deux paires
  `b1-s`, `b2-s`, mêmes secondes, mêmes prix) : le second passait pour un doublon. Désormais **la signature ne reconnaît qu'un trade
  sans identifiant de Tradovate** (`idTv` : « achat-vente », deux nombres ; la vue « Aller » donne `v<n>-w<n>`, un CSV repassé par
  Excel autre chose), **une fois chacun** (`parSignature`, `prendreSign`) ; un identifiant de Tradovate ne se reconnaît qu'à
  lui-même.
- **Le relevé fait foi, journée par journée** (`appliquerHisto`, vue « Aller » comme CSV) : chaque trade du relevé retrouve le sien
  (son identifiant de Tradovate, sinon sa signature, une fois chacun) ; ceux qui manquent s'ajoutent ; un trade venu de Tradovate (`o`
  x ou h) que le relevé n'a pas, **entré entre son premier et son dernier trade ce jour-là**, s'en va (un relevé pris en cours de
  séance ne touche pas à la suite) ; un identifiant de Tradovate déjà au carnet n'entre jamais deux fois. Les frais réels suivent
  (les comptes égaux). Bulle « Séances alignées sur ton relevé Tradovate ». Avant, la vue « Aller » laissait toute journée qui avait
  déjà des trades.
- **« Aujourd'hui » n'est pas l'historique** : l'historique n'est marqué importé (`histo`, `hde` = sa première journée) que si le
  relevé remonte avant aujourd'hui, ou jusqu'à la création du compte (`createdAt`) ; une reprise du solde n'est retirée que par un
  relevé qui remonte jusqu'à elle (`retirerReprises(C, de)`). **`histoRevoir`** (à chaque `ready`, une fois par compte) : un
  historique marqué sans aucun trade du relevé (`o:'h'`) d'avant son jour redevient à importer (`hRevu`) — l'extension rouvrira
  « Cette année », l'étape guidée revient — et une reprise retirée à tort peut revenir (`rep` effacé).
- **Les trades écartés ce matin reviennent seuls** : `lotRelire` (une fois par compte, `tvx.lv` = 2, extension 0.10.1 et plus :
  `TVX.ver`) envoie `relire` `{cle, depuis: dix jours}` ; `sw.js` efface les accusés de ces trades encore gardés, `minotor.js` relaie
  et tire ; `appliquerLot` ne garde que ceux qui manquent (par leur identifiant). Extension **0.10.1**.
- Tests : `tvsync.mjs` (section 6 : un autre identifiant de Tradovate aux mêmes secondes et prix = un deuxième morceau, un CSV
  repassé par Excel reconnu une fois ; 13 : la journée complétée, le direct hors de la fenêtre gardé ; 15 : deux morceaux identiques
  d'un lot, la migration, `relire` une fois, le relevé « Aujourd'hui » qui fait foi sans marquer l'historique ni retirer la reprise
  de vendredi, « Cette année » qui ramène vendredi), `tvxsw.mjs` (80 : `relire`), `tvxe2e.mjs`, `seancev.mjs`.

### La journée en direct sans passer par Rapports (extension 0.10, 9 novembre 2026)

L'utilisateur, le lendemain de la 0.9 : « j'ai toujours besoin, même la deuxième fois, d'aller dans Rapports pour que le P&L se
mette à jour » — **les trades du jour n'arrivaient pas en direct** sur le vrai compte. Cause la plus probable (le vrai flux n'a pas
été vu) : le préfiltre `utile()` de `hook.js` exigeait des mots (`users`, `fills`, `positions`, `fillPair`…) ; l'appli reçoit son
instantané **en morceaux** (`splitResponses`, documenté par Tradovate) et ses contrats **un par un** (`contract/find`, un objet) — le
morceau des ordres (le compte d'une exécution) et le contrat (le symbole) étaient jetés : `rows()` n'émettait rien. Et l'appli web ne
s'abonne peut-être pas aux `fillPair` (« entityTypes » au choix du client).
- **`hook.js`** : toute trame `"e":"props"` ou `"s":200` est lue ; 9 s après une exécution, une publication de plus (le secours).
- **`parse.js`** : `snapshot` lit une réponse à une seule entité (`devinerType` reconnaît aussi l'exécution — jamais un rapport
  d'exécution, `execType`/`ordStatus` —, l'ordre, la position, le solde, le compte) ; **le secours** (`secours`, dans `rows`) apparie
  les exécutions d'un compte, d'un contrat et d'un jour **premier entré premier sorti**, à partir de `prevPos` (la position d'hier,
  refermée d'abord, sans ligne), seulement si la position du jour est connue et que ses `bought`/`sold` égalent la somme des
  exécutions (sinon rien n'est deviné), jamais une exécution que Tradovate a déjà appariée (`pris`) ni une paire qu'elle a donnée,
  et **8 s après la sortie** (`SECOURS_MS`) : la vraie paire a les mêmes identifiants (`achat-vente`). `diag(store, env)` : exécutions,
  paires, trades, appariés par le secours, en attente, sans contrat, sans compte, sans position, incomplet — jamais un montant.
- **Le diagnostic** voyage avec chaque publication (`diag` → pont → worker : `sante[env].diag`, montré par le popup via `etat`,
  livré à Minotor dans `pull`/`ready` : `flux`) ; `minotor.js` (0.10.0) le relaie quand il change (`type: 'flux'`) ; Minotor
  (`TVX.flux`, `fluxLigne`) l'écrit sous l'état du panneau : « Aujourd'hui, ton onglet Tradovate a lu 12 exécutions → 6 trades (dont 6
  appariés par Minotor) », et ce qui retient (« 1 trade attend son contrat : recharge l'onglet Tradovate »). **C'est la ligne à demander
  à l'utilisateur** si un trade n'arrive toujours pas.
- **Pas encore vu sur le vrai flux** : que l'appli lise bien son contrat par une réponse de la socket de trading, que la position porte
  `bought`/`sold` et `prevPos`, et que Tradovate apparie premier entré premier sorti (sinon la vraie paire, quand elle vient, prend la
  place : le secours ne double jamais une exécution appariée).
- Tests : `tvxparse.mjs` (75 : les morceaux, le contrat lu seul, le rapport d'exécution écarté, le secours avec la position d'hier, le
  short, l'attente de 8 s, la vraie paire égale ou dans un autre ordre, une exécution qui manque, le contrat qui arrive plus tard),
  `tvxsw.mjs` (77 : le diagnostic gardé, livré, gardé sans nouveau), `tvxe2e.mjs` (le cas du vrai compte, dans la vraie extension :
  les ordres dans un morceau sans « users », le contrat par `contract/find`, deux exécutions sans paire → le trade dans Minotor ; la
  ligne de Mon profil), `tvsync.mjs`.

### La reprise du solde, le relevé ouvert tout seul et ses frais réels (extension 0.9, 8 novembre 2026)

Demandes de l'utilisateur : « il faudrait un moyen pour que ça l'importe automatiquement sans que j'aie besoin d'aller sur la page
Rapports Performance » — choix parmi deux voies sans jeton (le prendre reste exclu) : **« les deux »** — ; puis « le total n'est pas
bon, ça doit être un souci de frais, il faut récupérer le montant ici » (le bloc ALL TRADES : Trade Fees & Comm. $(94.72), Total
P/L $932.28).
- **La reprise du solde** (Minotor, `sync.js` : `repriseSolde`, après chaque lecture du solde dans `recevoirSoldes`, dans la file
  `TVX.file` ; `window.tvxRepriseSolde`) : le gain chez Tradovate (le solde `acc.tvx.cb.amt` moins son départ, `departTv` : celui de
  l'historique du solde s'il est connu, sinon la taille du compte quand le solde en est à moins de 50 %, sinon 0 $ quand le solde est
  sous la moitié de la taille — le live de Take Profit Trader, dont le solde est le profit) face à celui de Minotor (`cptEtat` :
  solde − taille) ; l'écart (au moins `REP_MIN` = 5 $) devient **une séance « Reprise du solde »** au dernier jour de semaine passé
  sans séance (`dernierJourLibre`, marque `d.tvs.r`), bulle « Reprise du solde Tradovate : +$932.28 ». Une seule fois par compte
  (`acc.tvx.rep = {at, v, d}`) ; jamais quand l'historique est là (`x.histo`), ni pendant une séance (`cb.pnl` non nul : le solde ne
  compte peut-être pas encore le jour), ni avec une séance d'aujourd'hui dans Minotor, ni une perte d'un financé (`rep.non` : un
  payout pas encore enregistré ? le panneau le dit). **Quand le relevé arrive**, `tvAppliquer` réécrit la journée d'après ses trades
  (et retire `tvs`) et `retirerReprises` retire une reprise restée sans trades (une reprise où le trader a écrit reste, à 0 $).
- **Les frais réels du relevé** : le crochet lit aussi le bloc ALL TRADES de la vue « Aller » (`resumePerf` : `{frais, contrats,
  brut, net}`, dans le message `histo` → `res`, jusqu'à la page ; l'empreinte du worker le compte) ; `appliquerHisto` (`fraisReleve`,
  `window.tvxFraisReleve`) les répartit sur les journées du relevé au prorata des contrats, dans `tv.fraisJour` (à la place du
  barème du comparateur), là où le carnet a autant de trades que le relevé ce jour-là — aussi sur des trades déjà là (une vue
  « Aller » lue avant la 0.9) ; `acc.tvx.hfr` (frais réels), `hsr` (une vue lue sans eux). Bulle « Frais réels de Tradovate
  appliqués ».
- **Le relevé ouvert tout seul** (`releve.js`, nouveau script de contenu, monde isolé, `document_idle`, sur les pages Tradovate) :
  Minotor donne au `ready` les comptes à relever (`releves` : `aRelever` — reliés, sans historique, ou dont les trades viennent d'une
  vue « Aller » sans frais réels : ids `v<n>-w<n>` sans `hfr`) ; le worker les garde (`releves`, seulement des comptes reliés).
  Chaque minute (et 3 s après un changement de `releves` ou du chemin appris), si un de ces comptes est **affiché** en haut de
  Tradovate (`affiche` : son nom, à moins de 140 px du haut), **sans aucune position ouverte** (`pos`), et que **le trader n'agit
  pas** (20 s sans vrai geste, ou l'onglet caché), `tenter` : le bouton « Rapports » (`boutonRapports` : title, aria-label, bulle
  `/rapports|reports/`, sinon le chemin retenu quand le trader l'a ouvert lui-même, `cheminRapports`), la fenêtre « Rapports du
  compte » (`fenetre` : un « Aller » dans un bloc qui porte « Performance » et « Télécharger le CSV ») **pour ce compte**
  (`deCompte`, sinon `compte`), l'onglet « Performance », la liste Date → **« Cette année »** (setter natif, `input` + `change`),
  **Aller**, la réponse captée par le crochet (`recu`), puis la croix **en haut à droite de la fenêtre seulement** (`fermer` :
  jamais une autre croix — celle d'un onglet de graphique —, jamais Échap). Jamais un bouton d'ordre (`INTERDIT`), une fenêtre de
  rapports déjà ouverte est au trader (`deja`), un vrai geste arrête tout (`geste`). Où il en est : `autoHisto` (`{env|compte:
  {at, etat, n}}` ; une tentative par compte toutes les six heures, cinq minutes après un geste) ; le worker ne l'écrit jamais et
  le relit pour Minotor (`avecAuto`, `auto` dans `pull`/`ready` ; `minotor.js` le relaie quand il change). Mon profil
  (`autoLigne`) : « Relevé ouvert tout seul… », « ne trouve pas le bouton Rapports : ouvre-le une fois toi-même, elle retiendra le
  chemin », « montrait un autre compte », ou ce qui a manqué ; l'étape guidée le dit en tête.
- **Un défaut du worker corrigé** (même jour, vu par le test) : une position refermée d'un compte que la publication ne nomme pas
  (un onglet rechargé) restait ouverte ; la liste publiée est complète : une position gardée qui n'y est plus est refermée.
- **Pas encore essayé sur le vrai Tradovate** : le bouton Rapports a-t-il un nom lisible (sinon, le chemin appris au premier clic du
  trader), la liste Date est-elle une vraie liste (`select`), la croix est-elle en haut à droite de la fenêtre.
- Tests : `tvxparse.mjs` (`resumePerf`), `tvxsw.mjs` (`releves`, `auto` relu, `res`, la position refermée), `tvsync.mjs` section 14
  (la reprise — attendre la fin d'une séance, une seule, le panneau —, `releves` au `ready`, l'état du relevé, les frais réels qui
  remplacent la reprise, sur des trades déjà là, une reprise sans trades retirée, un financé sous Minotor jamais écrit en perte),
  `tvxe2e.mjs` (l'interface simulée : rien avec une position ouverte ; à plat, Rapports → Performance → « Cette année » → Aller → la
  croix, jamais le bouton d'ordre ni la croix de l'onglet ; les trades et les frais réels dans Minotor ; plus rouvert ensuite).

### Le relevé vu par « Aller », et plus aucune demande à Tradovate (extension 0.8, 8 novembre 2026)

**Le verdict du vrai compte** (le live Take Profit Trader de l'utilisateur, avec la 0.7) : « Tradovate a donné : 0 exécution · 0
trade · 0 ordre · 1 solde de jour (7 nov.) · 1 mouvement du solde » et la ligne `NewSession` à $0.00 — **sur la socket de trading,
Tradovate ne donne que la séance en cours** ; les séances passées ne vivent que dans ses relevés (le serveur `rpt-*`, jeton requis).
L'utilisateur a décrit le geste qui les montre : « il faut aller dans Rapports, ensuite choisir la date ou une plage personnalisée
et cliquer sur Aller, et on a l'historique ». Et la 0.4.1 ne lisait que « Télécharger le CSV » : la vue « Aller » arrive en HTML.
- **Extension 0.8.0 : de nouveau purement passive.** Toutes les demandes de la 0.6 et de la 0.7 sont retirées du crochet (plus de
  `demander`, de socket gardée, d'ids `97…`) et du pont (plus de `demandes`) ; la promesse redit « n'envoie rien à Tradovate »
  (`welcome.html`, `README.md`). `sw.js` garde le traitement de `cbl` pour ce qu'un disque d'avant porte encore ; l'élagage
  qui garde un trade passé non rangé d'un compte relié reste.
- **La vue « Aller » lue** (`publierHisto` de `hook.js`) : une réponse du relevé Performance sans `buyFillId` mais avec des
  cellules de tableau passe par `lignesHtml` (`DOMParser`, qui n'exécute aucun script) puis `TVXParse.tableauPerf` : l'en-tête
  « SYMBOL · QTY · BUY PRICE · BUY TIME · DURATION · SELL TIME · SELL PRICE · P&L » cherché parmi les lignes (`COLS_VUE`), une
  ligne de CSV par trade (`symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId`, les
  identifiants inventés `v<n>`/`w<n>` : deux lignes identiques, un ordre scindé, restent deux trades). Publié `histo` avec
  `vue: 1` (pont, worker, relais : `vue` passe jusqu'à la page) ; l'empreinte du worker lit aussi la fin du relevé (deux
  périodes au même début ne se confondent pas).
- **Minotor** (`appliquerHisto`, `h.vue`) : ce relevé sans identifiants **ne remplit que les journées où le compte n'a encore
  aucun trade** (le direct, un CSV, le relevé téléchargé gardent les leurs ; rouvrir la même vue ne double rien), ses trades
  marqués `o:'h'` ; puis `tvAppliquer` comme d'habitude (séances, barème). Le panneau ne dit plus rien de l'historique du solde
  sauf s'il a servi (des séances reprises) ; **l'étape guidée** suit le geste de l'utilisateur : Rapports (onglet Performance) sur
  ce compte → Date : « Plage personnalisée » depuis l'ouverture (ou « Semaine dernière », « Ce mois »…) → **Aller** (ou
  « Télécharger le CSV ») ; « Dès que le relevé s'affiche, Minotor range tout seul tes séances passées… ».
- **Pas encore essayée sur le vrai relevé** : que la réponse de « Aller » porte bien le tableau des trades (la note du 18 octobre
  dit qu'elle arrive en HTML) et le compte dans les paramètres de la requête.
- Tests : `tvxparse.mjs` (`tableauPerf`), `tvxsw.mjs` (`vue`, l'empreinte), `tvsync.mjs` section 13 (la vue « Aller » : les
  lignes identiques gardées, « $(35.00) », une journée déjà tradée laissée, rouvrir ne double rien ; le panneau et l'étape
  guidée), `tvxe2e.mjs` (rien n'est envoyé à Tradovate, même après deux liaisons et un rechargement ; la vue « Aller » servie en
  HTML avec un script qui ne s'exécute pas : trois trades du 28 octobre et leur séance).

### L'historique d'un compte, toutes les sources (extension 0.7, 8 novembre 2026 — retirée par la 0.8)

Suite de « L'historique d'un compte dès qu'on le relie » (partie 1). L'utilisateur, après la correction de `NewSession` :
« l'historique n'arrive toujours pas ! » — sur son live Take Profit Trader, les mouvements du solde (`cashBalanceLog/deps`) ne
portent pas les trades (une ligne `NewSession`). La 0.7 demande donc **toutes les sources à la fois**, une fois par compte relié
et par page, sur la socket de trading (lectures seules, jamais le jeton, ids `97…`) :
- **par compte** : `cashBalanceLog/deps`, `cashBalance/deps` (les soldes jour par jour), `order/deps` (les ordres : ils disent à
  quel compte va une exécution) ; **une fois par page** : `fill/list` et `fillPair/list` (les exécutions et leurs paires), puis
  `contract/items?ids=…` pour les contrats que le magasin ne connaît pas (`contratsManquants`, 200 au plus).
- **Les exécutions, leurs paires, les ordres et les contrats** entrent dans le magasin du crochet (`ingest`, `TYPE_DE`) comme le
  flux du jour : `rows()` en fait des trades, publiés comme d'habitude (`publier`), donc rangés par `appliquerLot` avec **les
  mêmes identifiants que le relevé** (jamais de doublon, `o:'x'`). La publication complète de chaque minute ne republie que les
  trades de moins de trois jours (et les neufs) : l'historique ne repart pas chaque minute.
- `finir(S)` (toutes les réponses, ou 30 s) publie pour chaque compte `{cbl:{env, cid, s, liste, diag, cbh, src}}` : `cbh` =
  `soldesHisto` (`{td, amt, pnl, ts}` par journée, ce compte seul) ; `src` = ce que chaque source a donné (`etendue` : le code, le
  nombre de lignes **de ce compte** — les exécutions par leur ordre, les paires par leur exécution d'achat —, la première et la
  dernière journée ; jamais un montant). **Tradovate n'a rien répondu pour un compte : rien n'est publié** (sinon un historique
  vide aurait bloqué la demande six heures ; la page suivante redemande).
- `sw.js` : `cbl` porte `fv: 3`, `cbh`, `src` (dans l'empreinte) ; **l'élagage garde le trade passé d'un compte relié tant que
  Minotor ne l'a pas rangé**, et l'accusé d'un compte relié reste (un vieux trade rangé, republié, ne repart pas : `recevoir` saute
  un trade déjà accusé). `bridge.js` redemande un historique d'une version d'avant (`fv !== 3`). `minotor.js` relaie `cbh`, `src`.
  Version **0.7.0**.
- **Minotor** (`appliquerCbl`) : quand les mouvements du solde ne disent aucune journée, **les soldes jour par jour prennent le
  relais** (`tvsSoldesJours`, `window.tvxSoldesJours` : le net d'une journée = l'écart du solde d'un jour à l'autre, la lecture
  « début » ou « fin » de journée choisie sur celle qui colle au P&L réalisé ; un écart trop loin du P&L — un retrait ce jour-là —
  laisse le P&L réalisé ; le solde de départ ; marque `d.tvs.c`, `cbl.par = 'soldes'`) ; un échec des mouvements n'est plus un
  échec quand les soldes répondent. Des trades passés arrivés par leurs exécutions (`src.trades.n`) **marquent l'historique
  importé** (`acc.tvx.histo` : « ✓ historique importé », l'étape guidée s'efface ; « 47 trades de ce compte repris de Tradovate,
  avec leurs heures et leurs prix »). `cbl.src` gardé (`srcPropre`) ; **le panneau dit ce que chaque source a donné**
  (`srcLigne`, `.tvx-src` : « Tradovate a donné : 94 exécutions (6 nov.) · 47 trades · 3 ordres · 2 soldes de jour (6 nov. → 9
  nov.) · 1 mouvement du solde », une source refusée avec son code) — c'est ce qu'il faut demander à l'utilisateur si rien
  n'arrive.
- **Pas encore essayée sur un vrai compte** : on ne sait pas si `fill/list` rend les exécutions archivées (d'avant la séance en
  cours) ; la ligne des sources le dira.
- Tests : `tvxparse.mjs` (`soldesHisto`, `etendue`), `tvxsw.mjs` (l'élagage et l'accusé gardé, `cbh`/`src`), `tvsync.mjs`
  section 12 ter (les soldes jour par jour, la ligne des sources, l'historique par les exécutions), `tvxe2e.mjs` (le serveur
  simulé répond à toutes les sources : une exécution du 28 octobre sur un contrat inconnu devient un trade et sa séance).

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

### La salle en direct (8 novembre 2026)

La synchro nourrit aussi **« En séance maintenant » de la salle des traders** (`outils/communaute/salle-live.js`, note
`communaute-traders`) : l'anneau du direct et le P&L du jour en temps réel des traders reliés qui sont dans la salle. `sync.js` émet
**`jd-tvx-trades`** (`detail: {nom, n}`) après chaque lot rangé par `appliquerLot` : la salle réécrit le direct tout de suite. Réservé comme
le reste (`cmlPermis` → `tvxAutorise`) ; jamais le sens, la taille ni le prix d'une position.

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

Depuis le 31 octobre 2026, le membre de chaque test du côté Minotor de la synchro est Hichem (`hichemgff@gmail.com`, la seule
adresse qui l'a jusqu'au 8 novembre 2026 ; depuis, l'autre admin aussi : `tvsync.mjs` le vérifie sous ses deux écritures) ; chacun refait
aussi le tour avec un autre membre (`t@e.fr`) et avec une adresse voisine de celle d'un admin hors de Gmail (`eyniss.bouzned@outlook.fr`,
autrefois l'autre admin, `eyniss.bouzned@gmail.com`) : rien. `tvxparse` et `tvxsw`, qui ne regardent que l'extension, ne changent pas.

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
  ignoré ; rejoué, aucun doublon) ; **la réservation à Hichem** : un membre et l'autre admin, l'extension présente — ni
  `whois`, ni « ready », ni accusé, plus d'écoute, aucun compte gardé, un lot qui n'écrit rien, aucune position, aucune
  notification de la synchro (celles déjà dans la cloche en partent), relier ne fait rien, ni panneau ni mention dans Mon
  profil ; Hichem sans l'extension a son panneau, son adresse en majuscules et entourée d'espaces suffit, `window.currentUser`
  ne donne rien.
