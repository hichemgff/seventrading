---
paths:
  - "outils/cycles/**"
  - "outils/comparateur/cpf-pf.*"
  - "outils/tests/cycles.mjs"
  - "outils/tests/reinvest.mjs"
  - "outils/tests/cycdrag.mjs"
  - "outils/tests/pfcpf.mjs"
  - "outils/tests/pftout.mjs"
  - "outils/tests/cpfwiz.mjs"
  - "outils/tests/logos.mjs"
  - "outils/tests/firmes.mjs"
---
# Les logos des firmes, la création d'un compte depuis le comparateur, Cycles et Réinvestir

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Les logos des prop firms partout

`jdFirmeLogo(nom)` / `jdLogoHTML(nom,cls)` / `jdNomFirme(nom)` (dans `cpf-pf.js`)
trouvent le logo du comparateur pour un nom saisi n'importe comment (un `.jd-flogo` ne s'étire jamais : `flex-grow/shrink:0 !important`) ; dans
`index.html`, passer par `fNom()` / `fLogo()` (texte seul si le module n'est pas
chargé). La pastille `jdFirme` de `outils/design/v7.js` (barre défilante,
cartes, vue liste, fiche) affiche le logo.

### Une prop firm, un nom : la firme canonique (`jdFirmeCanon`, 31 octobre 2026)

Demande de l'utilisateur, capture de Comptabilité → « Par prop firm » à l'appui (« Lucid Trading » : 8 comptes, $557 dépensés,
$4,434 reçus ; « Lucid » : 46 comptes, $3,323 dépensés, $450 reçus ; même logo) : « toutes les dépenses Lucid, intègre-les dans
Lucid Trading, car c'est la même prop firm mais il y a deux trucs différents, ça fausse les calculs ». **La cause** : la liste des
champs à saisir (`#propfirm-list`) dit « Lucid », « Apex », « Top Step », « Trade Day » ; le comparateur (l'assistant de
création, le centre d'ajout, les factures lues) dit « Lucid Trading », « Apex Trader Funding »… ; la comptabilité rangeait par clé
à plat (`cpCle` = `firmKey` : « LUCID » ≠ « LUCIDTRADING »), le coffre-fort de même (`vtCle`) ; les Statistiques, l'Empire, les
Objectifs et Cycles réunissaient sous la plus courte clé qui préfixe les autres (`firmRoot`), mais sous l'orthographe du
formulaire (« Lucid ») et sans les surnoms (« TPT » et « Take Profit Trader » à part) ; l'admin prenait la première firme dont le
nom commence par le texte (« The5ers » chez The5ers Futures, « Tradeify 247 » chez Tradeify, « FTMO Futures » chez FTMO).
- **La règle** : un nom saisi n'importe comment → `jdFirmeCanon(nom)` (index.html, à côté de `firmKey`) = `{cle, nom, id, f}` : la
  firme du comparateur (`cpfPfCanon`), **sa clé** = `firmKey(f.id)` (« LUCID », « TPT », « THE5ERSFUTURES » : la même pour tous
  ses noms, jamais celle d'une autre firme, et qui redonne la firme quand on la relit) et **son nom officiel** (« Lucid Trading ») ;
  un nom inconnu du comparateur garde sa clé à plat (`firmKey`) et son orthographe, comme avant. `jdFirmeCle`, `jdFirmeTexte` ;
  mémorisé tant que le comparateur ne change pas (`_jdFirme.v`, dans la signature de `firmIndex`).
- **`cpfPfCanon`** (`cpf-pf.js`) : la lecture de `cpfPfTrouver`, **sans jamais deviner entre deux firmes** — le nom exact ou
  l'identifiant (à plat aussi : une clé redonne sa firme), le nom de firme le plus long qui ouvre le texte (« FTMO Futures 100K »,
  « Lucid Trading Flex »), le surnom plus long qui passe devant (« FundedNext CFD »), puis **la seule** firme dont le nom commence
  par le texte, 4 caractères au moins (« Lucid », « Take Profit »), puis les surnoms (`CPF_PF_ALIAS`, le plus long d'abord :
  « MFFU », « TPT », « Alpha Capital »). « Top » (Topstep, Top One Futures, Top One Trader), « Funded », « Blue », « The Trading » :
  aucune firme, le nom reste à part. `cpfPfTrouver` (les logos, le barème, la synchro, le monde) ne change pas. **Le seul
  homonyme** : « Funded Next » et « FundedNext » (la firme de CFD) ont le même nom à plat — la première, comme partout ; « FundedNext
  CFD » et la clé « FUNDEDNEXTCFD » donnent la seconde.
- **Chaque section range par elle** :
  - la comptabilité (`cpFirmeCle` / `cpFirmeNom` de `compta.js`) : les cartes « Par prop firm » (`cpStats`), le journal — son
    filtre, le menu des firmes, ses lignes et ses feuilles sous le nom officiel (le champ « Prop firm » garde ce qui est écrit), la
    recherche lit aussi le nom officiel (« lucid trading » trouve une ligne « Lucid »), le CSV —, les lots d'achats identiques, le
    lien d'un achat à son compte (`cpRattraperLiens`, `cpReliables`) ; `cpCle` reste la clé à plat d'un texte (la lecture des
    captures et des factures, `ajout.js`) ; le centre d'ajout (les doublons, les comptes financés d'une firme) ;
  - le bilan (`cpStats` ; `cpbFirme` dans le détail des lignes, les justificatifs et le CSV) ; le coffre-fort (`vtCle` :
    compartiments, preuves rapprochées de leur payout, firmes proposées pour un document ; le lien d'un compartiment ouvre le
    journal de sa firme) ;
  - les Statistiques (`firmGroupOf` ; l'argent réel par prop firm, `argent.js`) et le nom d'une firme à l'écran (`a2FirmeTxt` de
    l'accueil : la vitrine, les certificats, les Statistiques, le coffre) ;
  - les Objectifs (`firmGroupOf`, `goalFirms` : la liste à choisir sous les noms officiels). **La clé d'un objectif n'est plus
    réécrite** (le re-enracinement par `firmRoot` de `renderGoals` est retiré) : `goalMatch`, `objFirmeCle` / `objFirmeNom` et la
    carte d'autrefois la relisent par `firmGroupOf`, des deux côtés — « TAKEPROFITTRADER », « APEX » comptent toujours leur firme
    sous tous ses noms ; le Swing de même (`swoFermees`) ;
  - l'Empire (`mapxDonnees` : les terres) ; Cycles (`simGroupes` : une carte par firme canonique sous son nom officiel — une gamme
    reliée suit la firme de sa formule, une gamme d'une firme inconnue reste à son nom — ; `simParc`, `swf2Parc` ; `cy2ParFirme` et
    les lignes du panier) ; Réinvestir (`rvFirmes` : la firme canonique, le nom officiel d'abord, aussi pour les options du plan) ;
  - l'admin (`admFirme` : la firme canonique, puis « FN » ; un nom inconnu comme avant) — les statistiques des firmes publiées
    dans `firmes/_stats` ne mêlent plus deux firmes ; la Communauté (`spFirmesMoi` : une firme une fois, sous son nom officiel ;
    `cmFirmeCle` des payouts certifiés ; `cmBilMois` ; `exFirmeDe` d'Explorer) ; Mes comptes et le calendrier (la recherche lit le
    nom officiel ; Mes comptes trie la colonne « firme » par lui).
  - Non touchés, voulus : le barème des commissions (`tvFirme`, sa lecture large), le Mode Trading (`mtGroupes` rangeait déjà
    par firme du comparateur), le nom d'une firme sur la carte d'un compte et dans le champ d'une ligne (ce que le membre a écrit).
- **Rien n'est réécrit dans les données d'un membre** : `propfirm` / `propFirm` et la clé d'un objectif gardent ce qui a été écrit ;
  on regroupe et on affiche. La liste du formulaire et son rebaptême au chargement (`firmNoms`, une clé exacte seulement) ne
  changent pas.
- Test : `firmes.mjs` (1440 900, 390 844) — sur toutes les firmes du comparateur (77), chaque nom et chaque clé redonne sa firme
  sous son nom officiel, aucune paire de firmes distinctes ne se confond (sauf l'homonyme), les variantes se réunissent (Lucid,
  Apex, Topstep / TopstepX, TradeDay, MFF / MFFU, TPT, FFN, Alpha Capital…), les noms proches restent à part (Funded Next / FFN /
  MFF / Funded Futures Family, Alpha Futures / Alpha Capital, TradeDay / Tradeify / Tradeify 247, The5ers / The5ers Futures, FTMO /
  FTMO Futures, E8…), les noms vagues ne vont à aucune ; puis chaque section sur une comptabilité où « Lucid », « lucid »,
  « Lucid Trading » et « LUCID TRADING » se mêlent (les chiffres de la capture : une carte « Lucid Trading », $3,880 dépensés,
  $4,884 reçus, 3 payouts) et rien n'est réécrit. Les tests qui lisaient l'ancienne orthographe à l'écran (`argent`, `coffre`,
  `demostats`, `pftout`, `reinvest`, `swargent`) lisent le nom officiel.

### Création d'un compte depuis le comparateur (`wcf*`)

L'étape 1 de « + Ajouter compte » propose la prop firm (`#wiz-cf-f`, logos), la
formule (évaluation pour un challenge, financée pour Funded/Live, `#wiz-cf-p`)
et la taille (`.wcf-t`) issues de `cpfFirmes()` ; `wcfChoisir` remplit tout
(objectif, drawdown et son type EOD/trailing/statique, perte max du jour,
contrats, buffer — montré, pas recopié sur le compte : il suit le comparateur, voir « Cycle d'un financé » ; un live n'en
a pas —, objectif du 1er payout, constance/cohérence/partage/payout en règles, prix) et un
récapitulatif `.wcf-recap` l'affiche. En Live, la règle du compte live que décrit le comparateur remplace celle du financé
(le PRO+ de Take Profit Trader, voir « Le compte live de Take Profit Trader »). Le compte garde `acc.cpf={f,p,t,type,formule}` ;
à la validation, `wcfFinChoix` (`wcfFinPour`) trouve la formule financée qui va avec. À la
dernière étape, un interrupteur ajoute l'achat (prix avec code) aux dépenses de
la comptabilité. « Autre prop firm » (`_autre`) = saisie manuelle d'autrefois.


### Propfirms ← comparateur

La page Propfirms (vue `sim`, catalogue `data.catalogue` propre à chaque membre)
reprend les prix du comparateur : une gamme reliée (`cpf:{f,p}`) recopie à
chaque affichage les tailles de la formule (prix avec code officiel, prix
public, activation, objectif, perte max) via `cpfPfSync`, appelé par
`ensureSimShape`. Le reset et le tarif de pack restent saisis par le membre.
`cpf:false` = gamme déliée (prix à la main). Les gammes d'origine se relient
seules (`CPF_PF_LIENS`). Logos des cartes = logos du comparateur.
**Tout le comparateur y est** : chaque formule d'évaluation (prix connus) de
chaque firme publiée a sa gamme reliée (`cpfPfCompleter`, appelé par
`cpfPfSync`), rangée sous la carte de sa firme (une carte par firme, celles qui
manquaient comprises), dans l'ordre du comparateur (`cpfPfRang`) et sous le nom
de la formule. Une gamme retirée ou déliée ne revient pas
(`data.catalogueRetires`, clés « firme/formule »). Au-delà de 3 types de compte
(ou si leurs noms dépassent 30 caractères en tout), le rail des gammes devient
une liste maison (`.pf2-gam.liste`). Plus d'éditeur de catalogue à l'écran :
`cpfPfAjouter`, `cpfPfPerso`, `cpfPfRelier`, `cpfPfDelier` restent dans le code
sans bouton. Facturation au
mois : `CPF_PF_MENSUEL` / `cpfPfMensuel` (Phidias : mensuel sauf « OTP »).
Sources : `outils/comparateur/cpf-pf.js` et `cpf-pf.css` (même injection).
**La page Cycles au style d'Apple** (`outils/cycles/cycles.js` et `cycles.css`, préfixe `cy2-` ; choix de l'utilisateur, 13 octobre 2026 ; avant : la salle de contrôle) : dans le nouveau design, `renderSim` dessine l'en-tête (« Le comparateur » en capsule de verre), **le pupitre** `#cy2-salle` (le verre sombre du site, sans sol, halo, faisceau ni point « en direct » ; le nom du cycle en mot géant, le seul de la page, à une taille qui suit sa longueur `--n` pour tenir ; les cycles en sélecteur segmenté d'Apple — les mêmes `.cyc-tabs .cyc-t`, glisser-déposer, Alt+← →, le cycle choisi sur le pouce gris —, « + Cycle », Renommer et Supprimer en boutons ronds de verre ; ce que coûte le cycle en grand qui compte, ≈ en € ; l'économie des codes promo en vert sur le chiffre seul ; « Ajouter des comptes » en capsule teintée d'or ; la composition : la barre du cycle en segments pleins gris, puis une ligne par firme — son logo tel quel, son nom, sa barre pleine grise (un coût n'est ni un gain ni une perte), sa part ; au survol, les autres barres passent à leur teinte sombre ; « Tout le plan » : une colonne par cycle, une barre pleine grise, le cycle affiché sur le pouce gris ; six instruments à filets, tuiles d'icône grises, remise et activations sur `apProg`), **le panier** `#cy2-pan` (la liste groupée d'iOS : une ligne par achat, colonnes alignées d'une ligne à l'autre par `subgrid` — logo, firme, formule · taille, sa part sur la piste grise, quantité − / +, total et détail, × ; « Vider le panier » en capsule teintée de rouge, `jdConfirmer`) et **les prop firms** (une carte d'Apple neutre par firme : ni liseré, ni lueur, ni rang en filigrane, ni inclinaison — le logo dit la firme ; sans logo, son sigle sur une tuile à sa couleur, grise si la firme est verte ou rouge, `cy2TeinteHex` → `--ft` ; un filet un peu plus clair quand elle est dans le cycle ; ce que tu détiens chez elle en pastilles grises, validés en vert et cramés en rouge sur le mot seul ; formules en sélecteur segmenté jusqu'à trois, au-delà la liste maison au bouton menu d'iOS `.cy2-f-chev` — ses deux chevrons seuls : la flèche de la liste maison (image de fond de `v10.css`, qu'`apple.css` laisse) y est retirée, sinon les deux se brouillaient en un signe cassé (bug du 14 octobre 2026) ; tailles en tuiles grises au prix du comparateur en vert, la choisie sur le pouce gris et son prix en blanc ; code promo en verre doré ; ce que la firme pèse dans le cycle en pastilles grises). Le plan, cycle par cycle (`#sim-recap`) : une ligne de liste par cycle et sa piste pleine grise. L'ancien thème garde l'ancienne page. Injecté par `python3 outils/comparateur/injecte.py` (styles avant `responsive.css`). Test : `cycles.mjs` (et `pfcpf`, `pftout`, `cycdrag`).
**La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 16 octobre 2026 : « la même chose pour la partie cycle », après
l'équation, la Discipline et les Statistiques) : en vue les montants, les états, les graphiques et les gestes ; une phrase qui explique
ou redit passe dans la bulle (`data-tip`) de ce qu'elle explique et reste lue par un lecteur d'écran (`.cy2-sr`, visuellement caché,
défini dans `cycles.css` pour toute la page ; ce qui porte une bulle d'explication a le curseur d'aide, `.cy2-tt`) — la phrase de la
page (bulle du titre « Cycles »), « un clic ouvre un cycle » (bulle des colonnes de « Tout le plan »), ce que montre la liste des prop
firms (bulle de son titre ; « 12 firmes » reste), d'où vient le prix d'une carte (« Prix du comparateur : formule … chez … », bulle du
prix ; la note ne reste en vue que pour une formule sans taille), « Monte la quantité pour ajouter cette taille au cycle » (bulle du +
d'une taille pas encore prise : « Ajoute un compte de cette taille au cycle »), « Aucun compte chez elle » (« 0 compte en cours » le
dit), la phrase du plan cycle par cycle (bulle de son titre) ; pour la cagnotte et les conseils, voir « Réinvestir ses payouts ». Les
états vides (panier vide, cagnotte vide) gardent leurs explications. Texte en vue à 1 440 px : 12 754 → 8 331 caractères, la page de
7 473 à 6 499 px. Ne pas remettre ces phrases en vue. Tests : `cycles.mjs` et `reinvest.mjs` (« la forme simplifiée », MESURE).
La cagnotte des payouts, le plan conseillé et les tranches : voir « Réinvestir ses payouts » plus bas (`reinvest.mjs`).
**La caisse** (d'avant la page Cycles d'aujourd'hui, qui ne la montre plus ; le code reste : `simCaisseHTML`, styles `.spn` en fin de `outils/design/v8.css`) :
en haut de la page, un seul panneau de verre sous le titre « Ton panier » — les cycles en pilules sur une ligne dans un rail en pilule (rayons emboîtés ; `v6.css` impose 28 px aux `.cyc-tabs`, surchargé par `:is(#jd-v12,…)`)
(`simCyclesHTML`, mêmes `.cyc-t` déplaçables, Renommer / Supprimer en icônes), à gauche les lignes
du panier (logo, firme, formule · taille, quantité − / +, total et détail, ×) ou un panier vide
avec « Voir les prop firms », à droite l'addition (total en or, en €, Comptes / Remise / Resets /
Activations / HT / TVA, durée des abonnements − / +, « Vider le panier »), et « Tout le plan » en
pied quand il y a plusieurs cycles. Sur mobile l'addition passe au-dessus. L'ancien rendu
(`sim-tot`, `#sim-panier`) ne sert plus qu'à l'ancien thème (`.sim-v1`).

### Réinvestir ses payouts : la cagnotte, le plan, les tranches (`outils/cycles/reinvest.js` et `reinvest.css`)

Demande de l'utilisateur (13 octobre 2026) : « selon les payouts sortis, des conseils en termes d'investissement et de cycles
à prendre, et décider combien de pourcentage d'un payout est destiné au réinvestissement, pour adapter les cycles, les
subdiviser ». Dans la page Cycles (nouveau design seulement ; l'ancien thème n'a rien), dessiné avec elle par `cy2Rendre` :
`rvHautHTML` avant le pupitre du cycle, `rvTranchesHTML` sous le panier, `rvCouvHTML` dans le pupitre du cycle, `rvLier`
(gestes). Préfixe `rv`, état `RV`. **Au style d'Apple, comme le reste de la page** (verre sombre du site ; ni liseré, ni
sol, ni point « en direct », ni mot géant — le nom du cycle reste le seul de la page ; **aucune couleur d'identité** : le
bleu d'avant est retiré, la cagnotte est grise) : le vert d'Apple pour un gain (payout reçu, la part pour toi, une économie),
le rouge pour une dépense, l'orange pour ce qui dépasse (la cagnotte trop engagée, le symbole d'alerte du pack) ; l'or pour
la seule action principale (« Créer les N tranches ») ; sélecteurs segmentés et pastilles au pouce gris, boutons capsule et
ronds de verre, interrupteur d'iOS (`.rv-sw`, inscrit dans les exceptions des contrôles de `vert.mjs` et `apple.mjs`),
curseur au pouce gris clair (le blanc n'est pas un accent), tuiles d'icône grises, symboles façon SF Symbols (`RV_SF`,
`rvIco`, `rvSym` ; sans le jeu, le tracé au trait `RV_IC`), la date d'une tranche en page de calendrier d'Apple (`.ap-date`,
`rvDateTuile`), pistes et barres pleines et opaques, verdicts et états en pastilles grises (`À privilégier` plus claire).
- **Ta cagnotte** (`#rv-salle`, pupitre, `data-casse="non"`) : **la part de chaque payout réinvestie** — curseur maison
  (`role=slider` : flèches, Maj, PageUp / PageDown, Début / Fin, souris ; enregistré au lâcher), − / +, choix 20 / 30 / 50 /
  75 / 100 % — et **payout par payout** (`rvPayoutsHTML` : un clic sur la part retourne la carte : 0 / 25 / 50 / 75 / 100 %,
  − / +, « Part globale », Échap) ; le disponible en $ et en € (`jdTaux`), sa formule (mis de côté − payé par la cagnotte),
  ce que les tranches en réservent, l'exemple du payout moyen, **le rythme réel** (dépenses ÷ payouts) ; le grand livre mois
  par mois (barres pleines : pour toi vert, mis de côté gris, dépensé en comptes rouge ; la cagnotte en trait gris clair
  façon Bourse, ni aire ni point au bout) ; six
  instruments ; **le grand livre** mouvement par mouvement (`#rv-livre`, « Repartir de zéro » → `jdConfirmer`, « Reprendre
  tout l'historique »).
- **La cagnotte est une enveloppe** (`rvLivre`) : dans l'ordre des dates (un même jour, le payout d'abord), chaque payout du
  registre (`accounting.payouts`, **le reçu**) y verse reçu × part ; chaque dépense de prop firm (compte, reset, activation,
  abonnement : `rvNature`) y puise ; vide, la dépense est avancée « de ta poche » et la cagnotte reste à 0 (elle ne doit
  rien). **Hors cagnotte** : plateformes, données, formation (mots du libellé, ou ligne sans firme ni compte), l'achat payé
  avec le solde d'un financé (`payeSolde`), tout ce qui précède le premier payout (ou la date « repartir de zéro »). Une
  ligne = un mouvement : rien n'est compté deux fois.
- **Les conseils** (`rvHisto`, `rvPlanCalc`, `rvRaisons` — une lecture de l'historique réel, jamais une prédiction ni un %
  de chances) : firme par firme, challenges validés (passés ou devenus financés) / cramés / en cours, délai création →
  verdict, payouts reçus et dépenses ; un score interne (réussite et reçu ÷ dépensé, ramenés vers la moyenne du trader tant
  que l'échantillon est court : (validés + 2 g) / (terminés + 2), (reçu + 300 × son rapport moyen) / (dépensé + 300)) ;
  **verdicts** (`rvVerdict`) : **À privilégier** (un payout et reçu ≥ dépensé, ou ≥ 3 terminés à un taux ≥ max(30 %, sa
  moyenne) — et score ≥ 0,98), **À écarter** (≥ 3 terminés sans validé ni payout, ou taux ≤ max(15 %, moitié de sa moyenne)
  avec reçu < 30 % du dépensé), Peu d'historique (< 3 terminés, aucun payout), Dans ta moyenne, Jamais essayée. **Base
  prudente** tant que l'historique est court (moins de 4 challenges terminés, sauf 1 payout et 2 terminés) : réserve de
  30 %, 50K au plus au meilleur prix pour 1 000 $ de drawdown, 3 comptes au plus par tranche, les firmes où il a réussi
  puis les mieux notées du comparateur qu'il n'a jamais essayées.
- **Le plan proposé** (`#rv-plan`) : libre = disponible − ce que les tranches réservent ; réserve = min(libre, disponible ×
  réserve) (20 % par défaut ; 10 / 20 / 30 %) ; le reste s'engage. Une firme si la somme est courte, une 2ᵉ si elle paie 3
  comptes de la 1ʳᵉ et que son score fait ≥ 70 % du sien, une 3ᵉ si elle en paie 10 ; parts selon le score. Chez chacune
  (`rvChoix`) : sa meilleure taille (≥ 3 terminés, au-dessus de sa moyenne), sinon l'habituelle, sinon le 50K — chez une firme
  où il n'a jamais pris cette taille mais en a validé une autre, celle-là — ramenée plus petite si elle ne tient pas dans la
  somme ; la formule qu'il connaît (`acc.cpf.p`), sinon la moins chère. **Plafonds de comptes du comparateur**
  (`comptesMax` : « 20 PA max », « 5 simultanés »… moins ses comptes actifs `simParc` et ceux déjà réservés ; une firme au
  plafond est laissée de côté et dite). **Tarif de pack** (`prix5` dès `SIM_PACK` comptes d'une taille dans une tranche,
  comme `panierCalc` : le total d'une tranche est celui du cycle créé). Puis **1 à 4 tranches** (3 par défaut) d'un coût
  proche : la première maintenant, les suivantes espacées de **la médiane de ses délais de verdict** (3 au moins, bornée à 5 –
  30 jours ; sinon 14), jamais un samedi ni un dimanche (`rvPlus`) ; un plan récent se poursuit (numérotation, la suite attend
  le verdict de la dernière tranche). « Pourquoi ce plan » : une phrase chiffrée par conseil ; la phrase en tête (`rvPhrase`) ;
  « Et si ton prochain payout était de… » (simulation : rien ne se crée) ; « Créer la tranche N » / « Créer les N tranches »
  (`rvCreer`, `jdConfirmer`) → des cycles comme les autres, plus `rv` (un « Cycle 1 » vide devient la tranche 1). **Ce que tes
  payouts te permettent** (`#rv-perm`) : par firme le verdict, ses faits, son compte et combien la somme en paie (×N) ; les
  firmes jamais essayées repliées. « Pourquoi ce plan » : chaque raison à son symbole gris (une firme : son logo). Le plan se replie en une bande (`RV.plie`, `localStorage` `jd-rv`).
- **Tes tranches** (`#rv-tr`) : les tranches en cartes, sur le remplissage gris (celle du cycle affiché au filet un peu plus
  clair ; Ouvrir, « C'est acheté » → une dépense par compte en comptabilité, marquée `rv`, Clore / Rouvrir) ; une dépense de la même firme, à un prix proche (± 20 % ou le prix public), datée du jour de la tranche ou
  après, vaut un compte acheté (`rvTranchesCalc` : celles marquées pour la tranche d'abord, chaque dépense une seule fois) ;
  ce qui reste à acheter reste **réservé** dans la cagnotte. **Scinder** le cycle affiché en 2 à 4 tranches (aperçu au coût
  réel, avec le surcoût quand le pack ne joue plus), **Fusionner** des cycles (aperçu ; le nom d'avant la scission revient),
  l'interrupteur maison « payé par ta cagnotte » sur n'importe quel cycle.
- **Données** : `data.reinvest = {v:1, pct, parPayout:{id du payout: part}, depuis, reserve, tranches, maj}` — sans réglage
  rien n'est écrit (30 % affiché « part par défaut ») ; un cycle du plan, scindé ou payé par la cagnotte porte `rv = {grp, t,
  quand, cree, cagnotte, fait}` ; une dépense créée par « C'est acheté », `rv` = l'id de son cycle.
- **À valider avec l'utilisateur** (valeurs de départ) : part de 30 %, réserve de 20 % (30 % en base prudente), 3 tranches,
  14 jours sans délai connu (5 – 30), 3 comptes par tranche en base prudente, les seuils des verdicts et du score, `comptesMax`
  lu comme un plafond du plan, les mots qui mettent une dépense hors cagnotte, la tolérance de prix (± 20 %).
- **La forme simplifiée** (16 octobre 2026, avec le reste de la page) : la formule du disponible (mis de côté − payé par la
  cagnotte), « tout est libre » et l'avance de ta poche dans la bulle du chiffre ; l'exemple chiffré de la part (« Sur ton payout moyen
  de … ») dans la bulle de son titre ; le rythme réel dans la bulle de son instrument (`rvReelTxt`) ; « un clic sur la part la règle pour
  ce payout seul » dans celle de « Payout par payout » ; la phrase de « Ce que tes payouts te permettent » dans celle de son titre (« $X à
  engager » reste en vue) et les faits de chaque firme (« 3 validés sur 6 terminés · … ») dans celle de son verdict ; la phrase du plan
  coupée après sa première phrase (la réserve et ce qui reste libre, redits au pied du plan, pour un lecteur d'écran) ; la raison de
  « Base prudente » dans sa pastille ; les phrases du grand livre, de « Tes tranches » et de « payé par ta cagnotte » dans celles de
  leurs titres ; la raison du surcoût d'une scission dans sa bulle (« Scindé, le cycle coûte $X de plus » reste). **« Pourquoi ce
  plan » se replie** (`RV.pq`, `rvPqBascule`, gardé dans `jd-rv` avec le plan replié) : un bouton (« 7 raisons », leurs symboles et
  logos en rang, chevron, `aria-expanded`) ; la liste reste dans la page, `hidden`. Texte en vue de la cagnotte et des conseils :
  5 305 → 3 032 caractères.
Injecté par `python3 outils/comparateur/injecte.py` (juste après `cycles.*`). Test : `reinvest.mjs` (et 390 844, 360 740) — la scission
et la fusion s'y vérifient sur une tranche composée par le test (6 Apex 50K au tarif de pack) : le plan proposé change avec la date
(les promos du comparateur), et le 16 octobre 2026 sa tranche 1 n'avait plus de quoi faire jouer le pack.
