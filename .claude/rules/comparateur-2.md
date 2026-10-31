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
# Le comparateur de prop firms (partie 2 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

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
    « Funded Next » et « FundedNext » (la firme de CFD) ont la même clé de nom : là, seul `acc.cpf.f` les distingue. Depuis le
    31 octobre 2026, chaque section range par **la firme canonique** (`jdFirmeCanon` d'`index.html` → `cpfPfCanon` : la lecture de
    `cpfPfTrouver` qui ne devine jamais entre deux firmes, sa clé `firmKey(id)` et son nom officiel ; voir « Une prop firm, un
    nom » dans `propfirms-cycles.md`).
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
- **Le coût du drawdown** de la lecture Minotor (demande de l'utilisateur, 30 octobre 2026 : « pour 1 000 $ de drawdown » se lisait
  comme un calcul de drawdown) : « Coût du drawdown : $87.20 les 1 000 $ » (`cpxLectureHTML`), une bulle qui l'explique (le prix tout
  compris divisé par le drawdown, pour comparer des tailles différentes) ; dans la comparaison, « Coût du drawdown (les 1 000 $) ».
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
