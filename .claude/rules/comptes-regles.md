---
paths:
  - "outils/comptes/**"
  - "outils/vocal/**"
  - "outils/tests/cycle.mjs"
  - "outils/tests/dd.mjs"
  - "outils/tests/buffers.mjs"
  - "outils/tests/jours.mjs"
  - "outils/tests/livetpt.mjs"
  - "outils/tests/solde.mjs"
  - "outils/tests/payoutpart.mjs"
  - "outils/tests/lien.mjs"
  - "outils/tests/lienfiche.mjs"
  - "outils/tests/lienwiz.mjs"
  - "outils/tests/lkvider.mjs"
  - "outils/tests/seances.mjs"
  - "outils/tests/seance.mjs"
  - "outils/tests/vocal.mjs"
  - "outils/tests/cartes.mjs"
  - "outils/tests/geoo.mjs"
  - "outils/tests/comptes.mjs"
  - "outils/tests/fichedetail.mjs"
  - "outils/tests/graphe.mjs"
  - "outils/tests/csvjour.mjs"
  - "outils/tests/csvdepot.mjs"
  - "outils/tests/essai.mjs"
  - "outils/tests/activ.mjs"
  - "outils/tests/payreg.mjs"
  - "outils/tests/paygrp.mjs"
  - "outils/tests/cptapay.mjs"
  - "outils/tests/tvformes.mjs"
  - "outils/tests/bareme.mjs"
---
# Les règles des comptes : drawdown, payouts, live TPT, challenges, séances, vocaux, comptes linkés

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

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
