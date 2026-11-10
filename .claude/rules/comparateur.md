---
paths:
  - "outils/comparateur/**"
  - "outils/tests/comparateur.mjs"
  - "outils/tests/cpfswing.mjs"
  - "outils/tests/pfm.mjs"
  - "outils/tests/pftout.mjs"
  - "outils/tests/pfcpf.mjs"
  - "outils/tests/swfirmes.mjs"
---
# Le comparateur de prop firms (partie 1 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

## Le comparateur de prop firms (menu Trading → Comparateur)

- **Refait pour ne plus ressembler à mapropfirm.fr** (choix de l'utilisateur ; styles `outils/comparateur/cpx.css`, injecté après `cpf-pf.css`). Vue `comparateur` (`cpfListeHTML`) : bandeau « Trouve le compte qui te ressemble » et, en éval, **À la une** (la plus populaire, puis le moins cher et la plus forte remise chez les dix prop firms les plus populaires — voir « Le classement par popularité » ; en financé trois repères chiffrés) ; **intentions** (`CPF_PRESETS` + `CPX_INTENTS` : Petit budget, Les mieux notés, Sans constance, Pour débuter) ; **barre collante** `.cpx-bar` (Évaluation / Financé, rail des tailles `cpxTaille`, recherche (« Une firme… », de 118 px à toute la place qui reste : la barre tient sur une ligne à 1 440 px), tri en liste maison `CPX_TRIS` — **Popularité** par défaut, puis Prix, Note, Taille, Prop firm, Activation, « Objectif / drawdown » —, **Affiner**, cartes / liste `cpf.vueL`) — pas collante sur mobile ; ligne du nombre de comptes et des **filtres actifs** en pastilles retirables (`cpxActifsHTML`). Les offres en **cartes** (`cpxCarte`, 24 puis « Afficher plus », `cpf.nb`) : logo, formule, note, taille, prix et remise, objectif / drawdown / activation, et **la lecture Minotor** (`cpxLectureHTML` : objectif = N× le drawdown avec jauge verte / or / rouge, coût pour 1 000 $ de drawdown), code, « + Comparer » (`cpxSel`, A-D, barre de sélection puis **la fenêtre de comparaison** `cpfModalHTML`, « Face à face », refaite une deuxième fois à la demande de l'utilisateur : largeur selon le nombre de comptes, **notre choix** en tête (`.cpx-cw-ver` : médaille, compte meilleur sur le plus de critères — à égalité le moins cher, « Au coude à coude » —, ce qu'il gagne en mots), une **carte par compte** au dessin des offres (médaille du rang, lettre A-D, « Notre choix », logo, taille, prix et remise, « Meilleur sur N / M » en crans d'or, Voir la fiche, retirer `cpxRetirerCmp`), un rappel des comptes collé en haut une fois les cartes passées (`.cpx-cw-pin`, `cpxCwPin`), puis les critères par thème dans des **plaques de verre** à icône (Le prix, Les règles, La lecture Minotor, Le compte) : libellé au-dessus, un chiffre a sa **barre** (le meilleur en or avec ✓, « le plus bas / haut l'emporte »), une ligne identique pour tous tient en une valeur « pareil pour les N » ; « Seulement les différences » ; plein écran opaque et défilement horizontal à libellés fixes sur mobile ; `data-carre`) ; **le classement** : chaque carte porte son numéro dans le tri choisi (`cpxRangHTML`) — une **médaille ronde** frappée d'or / d'argent / de bronze sur le podium (anneau gravé, reflet), de verre sombre ensuite, posée sur le bord de la carte — aussi en première colonne de la liste ; en financé : profit split, drawdown, cohérence, news, fréquence, cap. Vue **liste** (`cpxLigne`, refaite) : une **bande de verre par offre**, comme une carte couchée (médaille, logo, formule et firme, tuile de taille, prix et remise, objectif, drawdown, activation, objectif / DD avec jauge, note, Comparer), lueur or / argent / bronze du podium, sur mobile médaille, nom · taille, prix et +. Un clic ouvre **la fiche** en panneau latéral (`cpfFicheHTML`, bas d'écran sur mobile) ; **Affiner** (`cpfAffinerHTML`) : tous les filtres de `cpfDefs` en pastilles avec leur nombre, budget max. Plus de tableau à colonnes ni de menus de filtres. **Guides** (`cpfGuidesHTML`) : bibliothèque, cartes à la couleur de la firme (`jdFirmeCouleur`, logo en filigrane), son meilleur point, Dès / Formules / note, filtres (`CPF_GFILTRES` : promo, EOD, sans activation, directs) et tri (**Popularité** par défaut, A → Z, prix, note `cpfNoteFirme`). **Page d'un guide** (`cpfGuideHTML`), refaite une deuxième fois, **plus visuelle et animée** (choix de l'utilisateur ; styles `outils/comparateur/cpx-guide.css`, injecté après `cpx.css`) : bandeau vivant à la couleur de la firme (aurore qui dérive et suit la souris `--mx/--my`, grille en perspective, logo cerclé d'un anneau qui tourne `.cpx-gh-logo`, note Minotor en anneau qui se remplit, **ticket du code promo** à encoches avec reflet `.cpx-tk`), **l'essentiel** en six tuiles à icône (`CPX_GI`, `cpxGI`), navigation à icônes collante qui suit la lecture, sections numérotées « 01 »… (`cpfSec`, titres en noms : En bref, Les formules, Les règles, Styles de trading, Plateformes, Frais et contrats, Le compte financé, Notre avis, Bon à savoir, Questions) : En bref = texte, tailles et **carte d'identité** (`.cpx-id`) ; Les formules = **une carte par formule** qui la choisit (`.cpx-fm`, dès / à, plage de prix, DD, constance, activation, note) puis **une tuile par taille** (`.cpx-tl` : prix, barres objectif / drawdown, ×, contrats, DLL) et le tableau complet replié (`.cpx-det`) ; Les règles = **le drawdown dessiné** (`cpxDDGraphe` : solde sur 4 séances et seuil de liquidation EOD en marches / trailing / statique, tracé animé), objectif / DD par formule, constance en anneaux, news / **horloge de clôture** (`.cpx-hor`) / comptes ; Styles = barre autorisés / sous condition / interdits et tuiles à pastille ; Plateformes en tuiles à logo ; contrats par taille en barres ; Le compte financé = **frise** à 4 étapes qui s'allument (`.cpx-fr`) et tuiles à icône ; Notre avis = points forts / faibles, pour qui, notes en anneaux ; Bon à savoir = promo, inactivité, support, pays ; FAQ en accordéon. **Animations** : chaque bloc `.cpx-rv` paraît au défilement (`cpxGuideAnim` : IntersectionObserver → `cpxVoir` → `.vu`), enfants en cascade (`.cpx-st`, `--i`), barres `.cpx-bw` et anneaux `.cpx-ar` qui se dessinent, chiffres qui montent (`cpxCpt` / `cpxCompter`) ; `cpfGuideMaj` (changement de formule) redessine sans fondu (`.deja`) ; sans `.cpx-anim` (mouvement réduit, aperçu de l'admin) tout est en place. Seuls les intitulés de la FAQ restent des questions.
- **Le score Minotor** (demande de l'utilisateur, 28 octobre 2026 : « pourquoi le classement est illogique, tu mets en 3e Apex
  alors qu'il a une note de 4 », puis « trier au score Minotor et mettre aussi un score de popularité », « des chiffres pleins,
  pas de virgule, sinon ça ferait moche sur le rond ») : **le tri par défaut des évaluations**, dans les deux modes (`cpf.tri.eval`
  = `{k:'note', s:-1}` ; le financé reste rangé par popularité, il n'a pas de score), et des guides (`cpf.gt` = `note`).
  - **Le calcul** (`cpfScoreCalc(f, p, l)` de `cpf.js`, gardé par taille dans `CPF_SC_CACHE`, recalculé le lendemain), **refait le
    9 novembre 2026** (demande de l'utilisateur : « tu mets FTMO en premier alors que le compte a une daily loss à 1 000, ça peut pas
    être devant un compte Lucid, Take Profit Trader ») : 30 % **le prix** (ce que coûtent 1 000 $ de drawdown, activation et promo en
    cours comprises ; 40 $ ou moins → 10, 300 $ ou plus → 0, échelle logarithmique ; un abonnement au mois compte pour un mois), 45 %
    **les règles** (45 % l'évaluation, `cpfScEval` : 30 % l'objectif de toutes les étapes ÷ le drawdown — 1× → 10, 2× → 0 —, 20 % le
    type de drawdown — STATIC 10, EOD et BALANCE 7, TRAIL et INTRADAY 2 —, **30 % la perte max du jour**, 20 % la constance — 50 % → 7 ;
    55 % le compte financé, `cpfScFin` : **25 % la perte max du jour**, 20 % la constance, 15 % la fréquence des payouts, 15 % le
    plafond, 15 % le drawdown, 10 % le split, à la même taille ou la plus proche ; la formule financée du même id, sinon `CPF_SC_LIEN`,
    sinon toutes celles de la firme), 25 % **la confiance** (`cpfScConf` : la note Trustpilot avec 1 000 avis à 4/5 ajoutés, 2,5/5 → 0,
    5/5 → 10 ; une note cachée compte pour 4/5, aucun avis pour 3,5/5 ; **une page Trustpilot partagée avec une firme d'un autre
    marché** — FTMO et FTMO Futures, E8, FundedNext, Hola Prime… — ne prête à chacune que sa part des avis, au prorata de la
    popularité, `cpfScAvisPart`). **La perte max du jour** (`cpfScDll`) : aucune → 10 ; une perte qui **ferme le compte** (« ferme le
    compte », « compte perdu », « bloqué » dans le texte du financé, `cpfScDllTxt` ; l'évaluation d'une formule en hérite,
    `cpfScDurEval`) = 13 × (perte ÷ drawdown) − 3 (la moitié → 3,5, un tiers → 1,3) ; une **pause du jour** = 3 + 0,7 × la même chose
    (60 % → 6,4), un point de moins quand la 3e pause du mois ferme le compte. Une formule = la moyenne de ses tailles
    (`cpfScoreFormule`), une firme = la moyenne de ses formules (`cpfScoreFirme`). Le classement des futures sur les données de départ
    après la refonte : Alpha Standard 50K 8,5, MFF Rapid EOD 8,4, Ylos 8,2, FundedNext Flex 8,2, Lucid Flex 8,0, TPT 25K 8,0…
    FTMO Futures 7,5 au mieux (Pro 50K 7,2 : sa perte max du jour de 1 000 $ ferme le compte), Apex 7,5, Topstep 6,9. Avant (28
    octobre 2026) : 35 % prix, 35 % règles (55 / 45), 30 % confiance, la perte max du jour à 4 % du score et absente du financé —
    FTMO Futures Pro 8,6 en tête.
  - **L'affichage** : `cpfNote(o)` = le score arrondi (l'anneau, les filtres « Score Minotor » 8-10 / 4-7 / 1-3, « Les mieux notés »
    à 8 et plus, la comparaison) ; `cpfNoteFirme` / `cpfNoteFormule` (cpf-guide.js) arrondis pour les guides, Learning et Réinvestir ;
    la bulle de l'anneau dit les trois parts (`cpxAnneau`) ; la fiche, « Le score Minotor » en trois barres pleines après la lecture
    (`cpxScoreHTML`, `.cpx-sc`) ; « À la une » : « Le meilleur score » (le n° 1 du classement), puis le moins cher et la plus forte
    remise chez les dix plus populaires ; l'admin montre le score calculé de chaque formule en lecture seule (`cpfAdmScore`, plus de
    « Note Minotor » à saisir).
  - **Le classement** (`cpfTrierScore`) : du meilleur score au moins bon ; au même chiffre entier, une offre de chaque firme à son
    tour, et une firme déjà vue plus haut passe après les autres (`rg` compte ses offres déjà rangées) — un 8 ne passe jamais derrière
    un 7. Le bouton du tri dit « Score » (le nom court, 3e élément de `CPX_TRIS` : la barre tient sur une ligne en Swing), le menu et
    « classés par score Minotor » le nom entier (`cpxTriMin`). Les intentions Sans constance et Pour débuter rangent aussi par score.
  - **La popularité à part** (`cpfPopMot` : Très connue ≥ 0,7, Connue ≥ 0,55, Peu connue ; `cpfPopRang` : son rang chez les firmes du
    même marché) : trois barres grises et le mot sous la firme de chaque carte (`cpxPopuHTML`, `.cpx-popu`), les barres seules dans la
    vue liste, une ligne de la fiche et de la comparaison ; elle n'entre pas dans le score. Le tri « Popularité » reste à un clic.
  - Tests : `comparateur.mjs` (le tri par défaut, les anneaux entiers et décroissants, une firme à son tour, la bulle, À la une, la
    fiche, le tri « Popularité », l'admin), `swfirmes.mjs` (l'ordre du score en Swing, le menu des tris).
- **Le classement par popularité** (le tri « Popularité » depuis le 28 octobre 2026 ; avant, le tri par défaut — demande de l'utilisateur, 24 octobre 2026 : « refais le classement des prop firms, je ne sais
  pas pourquoi tu mets en avant Static », « il n'y a même pas FTMO », « laisse DayTraders mais n'abuse pas à le mettre en premier »
  — le tri par prix d'avant mettait en tête la formule Static de DayTraders.com, un 25K à 40 $) : le comparateur s'ouvrait rangé par
  popularité ; il le reste pour l'onglet Financé (`cpf.tri.fin` = `{k:'pop', s:-1}`) et la liste des firmes d'un compte ; ailleurs,
  « Popularité » est à un clic, après « Score Minotor ».
  - **La popularité d'une firme** (`cpfPop(f)`, de 0 à 1) : **sa fréquentation sur PropFirmMatch** (`f.pop`, le nombre relevé dans
    leurs listes le 24 octobre 2026 ; une fiche de Firestore sans `pop` prend celle des données de départ, `cpfPopDe`) et **ses avis
    vérifiés** (Trustpilot : `trust.avis`, pondéré par `trust.note` ÷ 5 ; une note cachée par Trustpilot compte pour 4 sur 5), à
    parts égales, chacun sur une échelle logarithmique (log₁₀(1 + pop) ÷ log₁₀(120 001) ; log₁₀(1 + avis) ÷ 5) ; un seul des deux :
    lui seul (la fréquentation sans avis, pour 60 %).
  - **Le classement** (`cpfTrierPop`) : une offre de chaque firme à son tour (les plus populaires d'abord), puis une deuxième, et
    ainsi de suite — les premières cartes sont autant de firmes différentes, jamais vingt tailles d'une même firme ; chez une firme,
    ses formules dans leur ordre, chacune à la taille la plus proche du 50K d'abord. La médaille du rang (`cpxRangHTML`) dit « 1er au
    classement par popularité ».
  - **À la une** (`cpxHeroHTML`) : « La plus populaire » (le n° 1 du classement ; « Le meilleur score » depuis le 28 octobre 2026), « Le moins cher » et « La plus forte remise »
    **chez les dix prop firms les plus populaires de la liste** (`cpfPopTop`, leur bulle le dit) — jamais une firme que personne ne
    connaît parce qu'elle vend un petit compte à 40 $ ; en Swing, de même (`swf2HeroHTML`).
  - **Le bandeau du comparateur Swing** (`cpxSwingHTML`) range ses firmes et « Les N autres » par popularité ; **les guides** aussi jusqu'au
    28 octobre 2026 (depuis, `cpf.gt` = `note` : rangés par score Minotor, « Popularité » à un clic).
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
  Notes /10 : reprises de mapropfirm comme point de départ (note par formule, `note` d'une taille seulement si elle diffère) —
  **plus lues depuis le 28 octobre 2026** : le score Minotor les remplace (voir « Le score Minotor » ; les champs restent dans les données).
  **Les correctifs des règles** (`CPF_CORRECTIFS`, `cpfCorrectifs` de `cpf-admin.js`, appelé à la fin de `cpfCharger`) : une
  règle corrigée dans `firmes.json` qui doit aussi arriver dans Firestore (le relevé ne touche qu'aux prix et aux promos) se pose
  **une fois, par le premier admin qui ouvre l'app** (un petit guetteur charge le comparateur 6 s après la connexion d'un admin,
  sans attendre qu'il passe par le comparateur, Cycles ou l'admin) — la fiche d'avant copiée dans `firmesHisto` (`note`), le seul
  champ visé modifié là où il manque, puis `_meta.correctifs` (écrit en `merge`, seulement si une fiche a vraiment été corrigée)
  le retient ; un membre n'écrit jamais rien. Premier
  correctif, `apex-min-500` (14 octobre 2026, demande de l'utilisateur : « ajoute le ») : **le minimum de 500 $ par demande de
  payout d'Apex**, quelle que soit la taille, ajouté au texte du plafond de ses huit tailles financées (« … - max 6 payouts - min
  $500 ») — sans lui, entre 2 100 et 2 600 $ de gain sur un 50K, le site annonçait un retirable qu'Apex refuse. Test : `buffers.mjs`.
