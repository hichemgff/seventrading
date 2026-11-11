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
**La page Cycles au style d'Apple** (`outils/cycles/cycles.js` et `cycles.css`, préfixe `cy2-` ; choix de l'utilisateur, 13 octobre 2026 ; avant : la salle de contrôle) : dans le nouveau design, `renderSim` dessine l'en-tête (« Le comparateur » en capsule de verre), **le pupitre** `#cy2-salle` (le verre sombre du site, sans sol, halo, faisceau ni point « en direct » ; le nom du cycle en mot géant, le seul de la page, à une taille qui suit sa longueur `--n` pour tenir ; les cycles en sélecteur segmenté d'Apple — les mêmes `.cyc-tabs .cyc-t`, glisser-déposer, Alt+← →, le cycle choisi sur le pouce gris ; **le numéro suit la place** depuis le 11 novembre 2026 (« quand j'interchange les cycles, il faut changer le numéro ») : déplacé ou après une suppression, un cycle au nom d'office « Cycle N » prend le numéro de sa place, un nom choisi à la main ne change pas, `simCyclesNumeroter` d'`index.html` —, « + Cycle », Renommer et Supprimer en boutons ronds de verre ; ce que coûte le cycle en grand qui compte, ≈ en € ; l'économie des codes promo en vert sur le chiffre seul ; « Ajouter des comptes » en capsule teintée d'or ; « Qui le paie », « Où va l'argent » et « L'addition » : voir « La page digeste » plus bas — la composition en lignes, « Tout le plan » en colonnes et les six instruments d'avant sont retirés), **le panier** `#cy2-pan` (la liste groupée d'iOS : une ligne par achat, colonnes alignées d'une ligne à l'autre par `subgrid` — logo, firme, formule · taille, sa part sur la piste grise, quantité − / +, total et détail, × ; « Vider le panier » en capsule teintée de rouge, `jdConfirmer`) et **les prop firms** (une carte d'Apple neutre par firme : ni liseré, ni lueur, ni rang en filigrane, ni inclinaison — le logo dit la firme ; sans logo, son sigle sur une tuile à sa couleur, grise si la firme est verte ou rouge, `cy2TeinteHex` → `--ft` ; un filet un peu plus clair quand elle est dans le cycle ; ce que tu détiens chez elle en pastilles grises, validés en vert et cramés en rouge sur le mot seul ; formules en sélecteur segmenté jusqu'à trois, au-delà la liste maison au bouton menu d'iOS `.cy2-f-chev` — ses deux chevrons seuls : la flèche de la liste maison (image de fond de `v10.css`, qu'`apple.css` laisse) y est retirée, sinon les deux se brouillaient en un signe cassé (bug du 14 octobre 2026) ; tailles en tuiles grises au prix du comparateur en vert, la choisie sur le pouce gris et son prix en blanc ; code promo en verre doré ; ce que la firme pèse dans le cycle en pastilles grises). « Tous tes cycles » (`#cy2-plan`, dans `#sim-recap` ; l'ancien « Le plan, cycle par cycle ») : une ligne de liste par cycle et sa piste pleine grise. L'ancien thème garde l'ancienne page. Injecté par `python3 outils/comparateur/injecte.py` (styles avant `responsive.css`). Test : `cycles.mjs` (et `pfcpf`, `pftout`, `cycdrag`).
**La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 16 octobre 2026 : « la même chose pour la partie cycle », après
l'équation, la Discipline et les Statistiques) : en vue les montants, les états, les graphiques et les gestes ; une phrase qui explique
ou redit passe dans la bulle (`data-tip`) de ce qu'elle explique et reste lue par un lecteur d'écran (`.cy2-sr`, visuellement caché,
défini dans `cycles.css` pour toute la page ; ce qui porte une bulle d'explication a le curseur d'aide, `.cy2-tt`) — la phrase de la
page (bulle du titre « Cycles »), « un clic ouvre un cycle » (bulle des colonnes de « Tout le plan », parties avec elles le 31 octobre), ce que montre la liste des prop
firms (bulle de son titre ; « 12 firmes » reste), d'où vient le prix d'une carte (« Prix du comparateur : formule … chez … », bulle du
prix ; la note ne reste en vue que pour une formule sans taille), « Monte la quantité pour ajouter cette taille au cycle » (bulle du +
d'une taille pas encore prise : « Ajoute un compte de cette taille au cycle »), « Aucun compte chez elle » (« 0 compte en cours » le
dit), la phrase de « Tous tes cycles » (bulle de son titre) ; pour la cagnotte et les conseils, voir « Réinvestir ses payouts ». Les
états vides (panier vide, cagnotte vide) gardent leurs explications. Texte en vue à 1 440 px : 12 754 → 8 331 caractères, la page de
7 473 à 6 499 px. Ne pas remettre ces phrases en vue. Tests : `cycles.mjs` et `reinvest.mjs` (« la forme simplifiée », MESURE).
La cagnotte des payouts, le plan conseillé et les tranches : voir « Réinvestir ses payouts » plus bas (`reinvest.mjs`).
**La page digeste** (choix de l'utilisateur, 31 octobre 2026 : « la partie cycle est pas mal mais rends-la plus simple d'utilisation
et plus digeste ») : rien n'est retiré, tout est réorganisé ; rien de ce qui est rangé dans les bulles le 16 octobre ne revient en vue
(on n'ajoute en vue que des étiquettes et des chiffres). **Deux chapitres** : le cycle (`#cy2-salle`), le panier, « Scinder ou
fusionner », les prop firms (`#cy2-pf-h`, `#sim-cartes`) — composer ; puis la cagnotte, le grand livre, le plan proposé et « Où
réinvestir » (`#rv`, rendus dans `#sim-recap` ; `rvLier(recap)`) et « Tous tes cycles » (`#cy2-plan`) — financer, étaler.
- **La barre collante** `#cy2-dock`, posée dans `#sim-hero` juste après l'en-tête : `#sim-hero` passe en `display:contents` sous
  `.cy2-on` pour qu'elle colle sur toute la page — **ne jamais lire la boîte de `#sim-hero` (0 × 0) ni lui donner fond, marge ou
  padding** ; l'ancien thème le retrouve (`cy2Nettoyer`). Le verre de la barre des Statistiques ; collée, un voile opaque
  (`.cy2-colle`). Le sommaire `CY2_PARTIES` « Ton cycle · Prop firms · Ta cagnotte · Tous tes cycles » (« Tous » avec deux cycles ou
  plus ; au téléphone les noms courts « Cycle · Firmes · Cagnotte · Tous » ; **le nom de chaque partie est le libellé qu'on voit** —
  ni `aria-label` ni libellé caché aux lecteurs d'écran : « Firmes » ne se lisait pas dans « Prop firms », WCAG 2.5.3, revue du 31
  octobre 2026) : le pouce gris suit la lecture comme celui des Statistiques (`cy2Suivre`, `cy2SommMarquer`, `aria-current`), un clic
  y mène (`cy2Aller` : la partie marquée tout de suite, le défilement s'arrête sous la barre). Le total du cycle (`.cy2-dock-tot` : nom,
  comptes, montant en blanc, jamais d'or ; **à 900 px et moins, son montant seul**, son `aria-label` dit le reste — de 641 à ~780 px, le
  total entier coupait « Tous tes cycles » dans le sommaire, que `cycles.mjs` mesure de 641 à 1 024 px) compte et s'allume quand il
  change ; il **se range** (`.cy2-tot-vu`) tant que le grand total du pupitre se voit : jamais deux fois à l'écran. Les parties visées s'arrêtent sous la barre (`scroll-margin-top`, aussi pour les `scrollIntoView` d'ailleurs).
  Pas d'adresse nouvelle (`#cycles` reste). Un lecteur d'écran entend le total qui change (`#cy2-annonce`) et le nombre de prop firms
  trouvées (`#cy2-pf-n`) : deux régions polies posées une fois dans `#view-sim`, hors des hôtes redessinés.
- **Le pupitre répond d'abord** : le total, ≈ en € et la durée des abonnements − / + à côté (« · sur 2 mois »), « N comptes chez M
  prop firms », l'économie des codes, « Ajouter des comptes » ; les pastilles des cycles gardent leur seul montant. À droite **« Qui le
  paie »** (`rvCouvHTML`, une carte grise : la barre pleine — ce que la cagnotte libre couvre en gris, ce qui sort de ta poche en
  orange — et sa légende chiffrée : « Ta cagnotte le paie en entier » (« il en prendrait 52 % · $X restent libres »), « Ta cagnotte $X
  · De ta poche $Y », « Ta cagnotte est à sec », « Ta cagnotte est déjà réservée » (de l'argent dedans, tout réservé pour des
  tranches), « Pas encore de cagnotte » (`rvSecTxt`) ; pour une tranche (un cycle réservé dans la cagnotte), « Réservé dans ta
  cagnotte », « Tranche 1 · maintenant · 0 sur 4 acheté », « $X réservés », son état et ses gestes `cv:fa:<id>` / `cv:fc:<id>` —
  préfixe `cv:` pour ne pas doubler ceux de « Tous tes cycles ». **« Réservé » ne vaut que pour ce que la cagnotte couvre vraiment**
  (revue du 31 octobre 2026 : une tranche disait « Réservé dans ta cagnotte · $254.70 réservés » avec une cagnotte à 0 $) : `rvCalc`
  pose sur chaque tranche `o.couvert` et `o.poche` — la cagnotte les paie dans l'ordre des tranches, la plus proche d'abord ; la somme
  des parts couvertes fait min(disponible, réservé) ; ce qu'elle ne couvre pas passe dans la même barre et la même légende que pour un
  cycle simple (« Ta cagnotte $X · De ta poche $Y » ; titre « Ta cagnotte est à sec », « … est déjà réservée » ou « Pas encore de
  cagnotte » quand elle ne couvre rien), et la ligne de la tranche dans « Tous tes cycles » le dit aussi (« $X réservés dans ta
  cagnotte · $Y de ta poche »). Au pied, l'interrupteur **« Réserver dans ta cagnotte »** `rv:cag` (venu de « Tes tranches » ;
  « Payé par ta cagnotte » jusqu'à la revue : éteint, il contredisait « Ta cagnotte le paie en entier » juste au-dessus — il ne décide
  pas qui paie, toute dépense de prop firm puise déjà dans la cagnotte, `rvLivre` ; il réserve), puis
  **« Où va l'argent »** (`cy2CompoHTML` : la barre des firmes en segments pleins gris, une puce par firme — logo, nom, part —, six au
  plus puis « +N autres firmes » ; le détail dans la bulle et pour un lecteur d'écran ; au survol, son segment s'allume). En bas,
  **« L'addition »** (ligne repliable `dis:add`, `cy2AdditionHTML`) : un ticket qui tombe juste, en `dl` — les comptes (au prix public
  moins les codes promo, l'économie en vert, insécable : « −$989.70 » ne se coupe jamais entre le signe et le montant), la remise, les resets, les activations (« 1 sur 5 » et sa piste), hors taxes et TVA, le
  total (brut − remise + resets + activations + TVA = net) ; ce qui vaut zéro en une ligne grise. `cy2KsHTML`, `cy2ColonnesHTML` et
  leurs règles sont retirés du code : **ne pas remettre en vue « Tout le plan » ni les six instruments**.
- **Les prop firms** : **« Tes prop firms »** ouvertes (`cy2TesDe` : celles du cycle affiché, celles où le membre a des comptes
  réels, celles du plan proposé quand il propose des tranches — sans cagnotte, `P.choix` garde une firme en vue sans rien proposer :
  elle ne compte pas ; un membre neuf, **« Les mieux notées »**, les trois meilleures notes du comparateur), **figées pendant
  la visite** (`CY2.tes`, clé = la visite, le cycle affiché, le mode : une firme ne saute jamais d'un groupe à l'autre sous le doigt ;
  recalculées à l'arrivée, au changement de cycle ou de mode) ; **« Les autres prop firms »** repliées derrière une bande de verre
  (`pf:autres`, quelques logos en avant-goût) ; chaque groupe dans l'ordre de `simGroupes`. **La recherche** « Rechercher une prop
  firm » (une capsule comme celle du comparateur : `cy2Cherche` / `cy2Filtrer`, le nom et les formules — `data-cy-g` — sans accents ;
  rien n'est redessiné ; Échap et × l'effacent ; pendant une recherche les deux groupes montrent leurs cartes trouvées et leurs
  titres disent « N trouvées » ; rien →
  « Aucune prop firm ne s'appelle « … » » et « Le comparateur », qui reprend la recherche). **Toutes les cartes restent dans la page**
  (un groupe replié n'est que `hidden` : `pftout`, `pfcpf`, `swfirmes`, `demoargent` les lisent, la lecture Swing reste dans chaque
  carte) ; `:is(.cy2-f,.cy2-pf-g,.cy2-dis,…)[hidden]{display:none!important}`, sans quoi les `display` de la page battent le `hidden`.
  « Ajouter des comptes » et « Voir les prop firms » mènent au titre (`cy2AllerFirmes`), sans donner le focus au champ (au téléphone,
  le clavier s'ouvrirait).
- **Les lignes repliables** (« L'addition », « Les autres prop firms », « Scinder ou fusionner », « Payout par payout », « Les
  chiffres », « Régler le plan ») : de vrais boutons (`cy2DisHTML`, `rvDisHTML` : `aria-expanded`, `aria-controls`, contenu `hidden`,
  une tuile d'icône grise, ce qu'elles cachent en chiffres, un chevron ; la consigne dans la bulle et `aria-describedby` ; le focus
  revient au bouton après le redessin), **gardées sur l'appareil** : `jd-cy2` {add, autres}, `jd-rv` {outils, po, ks, reg} (avec plie
  et pq). Fermées par défaut, sauf « Les autres » quand « Tes prop firms » est vide et « Régler le plan » sans cagnotte ou pendant une
  simulation.
- **Tous tes cycles** (deux cycles ou plus) : **le seul tableau des cycles** — une ligne par cycle (Affiché / Ouvrir `pl:<id>`, logos
  ×N, comptes, remise, piste, total ; le pied « Total » fait la somme — « Tous tes cycles » y redisait le titre et passait sur deux
  lignes au téléphone ; sous 390 px, il devient une ligne de liste d'iOS : « Total » et le montant, les cycles et les comptes dessous)
  et, sous chaque tranche, son état (`rvTrancheLigneHTML(o,X)` : sa page de calendrier, `RV_STAT`, ce qui en est acheté, ce qui reste
  réservé — ce que la cagnotte couvre, le reste « de ta poche » —, « C'est acheté » `rv:fa:<id>`, Clore / Rouvrir `rv:fc:<id>`).
- **Les mots** (un par chose) : **Coussin** (l'ancienne « Réserve » du plan, qui se confondait avec « Réservé » des tranches ; les
  valeurs, `rvReserve` et `data.reinvest.reserve` ne changent pas), **Où réinvestir** (« Ce que tes payouts te permettent » ; ×N
  « possibles », la bulle dit que c'est ce que paierait toute la somme et que le plan, lui, répartit), **Tes achats** (« Ton rythme
  réel », sa bulle `rvReelTxt` reste), **Tous tes cycles**, **Créer** (un par tranche, à partir de deux ; « Créer la tranche 1 » est
  retiré — le « Créer » de la tranche 1 fait la même chose : un seul « Créer » doré au pied du plan) ; nouveaux intitulés « Qui le
  paie », « Où va l'argent », « L'addition », « Régler le plan », « Les chiffres ». « Le plan proposé » est le seul « plan » de la page.
- Le graphique « mois par mois » part du mois de naissance de la cagnotte (`rvSerie`, 3 mois au moins au lieu de 6). Les puces de
  l'aperçu d'une scission passent à la ligne au lieu de couper leur taille (`.rv-sc-gl i`). Clair : la barre en plaque blanche et le
  pouce du sommaire blanc (`outils/apple/clair.css`, à côté de `.st2-barre` et `#st2 .st2-nav-pil`).
- **Mesuré** (31 octobre 2026, les données de la maquette de l'analyste : 13 challenges Apex / Topstep / Bulenox, 1 financé, 3 payouts,
  3 cycles dont « Cycle 1 » à 8 comptes chez 4 firmes ; « Tes prop firms » : Apex, Bulenox, Lucid, Take Profit Trader, Topstep, 24
  autres repliées) : la page passe de 10 349 à 4 434 px à 1 440 et de 23 556 à 8 094 px à 390 ; le pupitre du cycle de 1 843 à 281 px
  du haut (de 3 221 à 319 au téléphone), « Ajouter des comptes » de 2 161 à 575 px (651 au téléphone) ; au premier écran à 1 440, 15
  chiffres dans le pupitre (28 avec le haut du panier ; 30 avant, tous sur la cagnotte) ; la barre collante, 54 px (56 au téléphone) ;
  le texte en vue de la cagnotte et des conseils, de 3 032 à 1 216 caractères. Sur les données de `cycles.mjs` (`empireGros`, 7 de
  tes prop firms) : 5 101 px à 1 440, 9 566 à 390 (9 551 après la revue : le pied « Total » tient sur une ligne).
- Garder les points d'accroche du module Swing (`sw-firmes.js`) : `cy2CartesHTML(D)`, `cy2CarteHTML(g,i,C,PARC)`, les chaînes
  `<div class="cy2-f-of">`, `<div class="cy2-f-vide">`, « compte(s) en cours</span> », et le premier `</h2>` du plan et de « Où
  réinvestir ». Tests : `cycles.mjs` (1440 900, 1280 800, 390 844, 360 740, `JD_CLAIR=1`) et `reinvest.mjs`. Sur une machine très
  chargée (31 octobre 2026, charge 48 sur 4 cœurs), un rendu de la page a pris 12 s et le défilement doux du sommaire n'a pas démarré
  avant 2 s (sonde : un seul `scrollTo` demandé, aucun défilement concurrent) : `cycles.mjs` attend l'état voulu (10 s au plus) plutôt
  qu'un délai fixe, et la capture de la page entière n'y est plus fatale.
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
`rvHautHTML` au second chapitre (`#sim-recap`, après les prop firms ; avant le 31 octobre, en haut de la page),
`rvTranchesHTML` (« Scinder ou fusionner ») sous le panier, `rvCouvHTML` (« Qui le paie ») dans le pupitre du cycle, `rvLier`
(gestes, sur `#sim-recap`) ; voir « La page digeste » plus haut. Préfixe `rv`, état `RV`. **Au style d'Apple, comme le reste de la page** (verre sombre du site ; ni liseré, ni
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
  75 / 100 % — et **payout par payout** (ligne repliable `rv:dis:po`, « 3 payouts · part globale » ; `rvPayoutsHTML` : un clic sur la part retourne la carte : 0 / 25 / 50 / 75 / 100 %,
  − / +, « Part globale », Échap) ; le disponible en $ et en € (`jdTaux`), sa formule (mis de côté − payé par la cagnotte),
  ce que les tranches en réservent, l'exemple du payout moyen, **« Tes achats »** (l'ancien rythme réel : dépenses ÷ payouts) ; le grand livre mois
  par mois (barres pleines : pour toi vert, mis de côté gris, dépensé en comptes rouge ; la cagnotte en trait gris clair
  façon Bourse, ni aire ni point au bout ; il part du mois de naissance de la cagnotte, 3 mois au moins) ; six
  instruments (ligne repliable « Les chiffres » `rv:dis:ks`, « $2,700 reçus · $1,890 pour toi ») ; **le grand livre** mouvement par mouvement (`#rv-livre`, « Repartir de zéro » → `jdConfirmer`, « Reprendre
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
  30 % (le coussin), 50K au plus au meilleur prix pour 1 000 $ de drawdown, 3 comptes au plus par tranche, les firmes où il a réussi
  puis les mieux notées du comparateur qu'il n'a jamais essayées.
- **Le plan proposé** (`#rv-plan`) : libre = disponible − ce que les tranches réservent ; **coussin** (l'ancienne réserve, 31
  octobre 2026) = min(libre, disponible × coussin) (20 % par défaut ; 10 / 20 / 30 % ; dans « Régler le plan », ligne repliable
  `rv:dis:reg`, avec le nombre de tranches et la simulation) ; le reste s'engage. Une firme si la somme est courte, une 2ᵉ si elle paie 3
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
  « Et si ton prochain payout était de… » (simulation : rien ne se crée) ; « Créer » sur une tranche (à partir de deux,
  `rv:cr:<i>`) / « Créer les N tranches » (`rv:crt`, la seule action dorée ; `rvCreer`, `jdConfirmer`) → des cycles comme les autres, plus `rv` (un « Cycle 1 » vide devient la tranche 1). **Où réinvestir**
  (`#rv-perm`, l'ancien « Ce que tes payouts te permettent ») : par firme le verdict, ses faits, son compte et combien la somme en
  paie (×N « possibles ») ; les
  firmes jamais essayées repliées. « Pourquoi ce plan » : chaque raison à son symbole gris (une firme : son logo). Le plan se replie en une bande (`RV.plie`, `localStorage` `jd-rv`).
- **Les tranches** (avant le 31 octobre, « Tes tranches » `#rv-tr` en cartes ; `#rv-tr` n'est plus que « Scinder ou fusionner »,
  replié `rv:outils`, s'il y a deux comptes dans le cycle affiché ou deux cycles) : l'état de chaque tranche sous la ligne de son
  cycle dans « Tous tes cycles » et dans le pupitre d'une tranche (« C'est acheté » → une dépense par compte en comptabilité,
  marquée `rv`, Clore / Rouvrir ; Ouvrir = le bouton de la ligne) ; une dépense de la même firme, à un prix proche (± 20 % ou le prix public), datée du jour de la tranche ou
  après, vaut un compte acheté (`rvTranchesCalc` : celles marquées pour la tranche d'abord, chaque dépense une seule fois) ;
  ce qui reste à acheter reste **réservé** dans la cagnotte. **Scinder** le cycle affiché en 2 à 4 tranches (aperçu au coût
  réel, avec le surcoût quand le pack ne joue plus), **Fusionner** des cycles (aperçu ; le nom d'avant la scission revient),
  l'interrupteur maison « Réserver dans ta cagnotte » sur n'importe quel cycle (au pied de « Qui le paie » ; « Payé par ta cagnotte »
  jusqu'au 31 octobre 2026).
- **Données** : `data.reinvest = {v:1, pct, parPayout:{id du payout: part}, depuis, reserve, tranches, maj}` — sans réglage
  rien n'est écrit (30 % affiché « part par défaut ») ; un cycle du plan, scindé ou payé par la cagnotte porte `rv = {grp, t,
  quand, cree, cagnotte, fait}` ; une dépense créée par « C'est acheté », `rv` = l'id de son cycle.
- **À valider avec l'utilisateur** (valeurs de départ) : part de 30 %, coussin de 20 % (30 % en base prudente), 3 tranches,
  14 jours sans délai connu (5 – 30), 3 comptes par tranche en base prudente, les seuils des verdicts et du score, `comptesMax`
  lu comme un plafond du plan, les mots qui mettent une dépense hors cagnotte, la tolérance de prix (± 20 %).
- **La forme simplifiée** (16 octobre 2026, avec le reste de la page) : la formule du disponible (mis de côté − payé par la
  cagnotte), « tout est libre » et l'avance de ta poche dans la bulle du chiffre ; l'exemple chiffré de la part (« Sur ton payout moyen
  de … ») dans la bulle de son titre ; le rythme réel dans la bulle de son instrument (`rvReelTxt`) ; « un clic sur la part la règle pour
  ce payout seul » dans celle de « Payout par payout » ; la phrase de « Où réinvestir » dans celle de son titre (« $X à
  engager » reste en vue) et les faits de chaque firme (« 3 validés sur 6 terminés · … ») dans celle de son verdict ; la phrase du plan
  coupée après sa première phrase (la réserve et ce qui reste libre, redits au pied du plan, pour un lecteur d'écran) ; la raison de
  « Base prudente » dans sa pastille ; les phrases du grand livre, de « Tes tranches » (aujourd'hui dans la bulle de « Scinder ou
  fusionner ») et de « Réserver dans ta cagnotte » (au pied de « Qui le paie ») dans celles de leurs titres ; la raison du surcoût d'une scission dans sa bulle (« Scindé, le cycle coûte $X de plus » reste). **« Pourquoi ce
  plan » se replie** (`RV.pq`, `rvPqBascule`, gardé dans `jd-rv` avec le plan replié) : un bouton (« 7 raisons », leurs symboles et
  logos en rang, chevron, `aria-expanded`) ; la liste reste dans la page, `hidden`. Texte en vue de la cagnotte et des conseils :
  5 305 → 3 032 caractères.
Injecté par `python3 outils/comparateur/injecte.py` (juste après `cycles.*`). Test : `reinvest.mjs` (et 390 844, 360 740) — la scission
et la fusion s'y vérifient sur une tranche composée par le test (6 Apex 50K au tarif de pack) : le plan proposé change avec la date
(les promos du comparateur), et le 16 octobre 2026 sa tranche 1 n'avait plus de quoi faire jouer le pack.
