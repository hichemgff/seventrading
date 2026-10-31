---
paths:
  - "outils/stats/**"
  - "outils/tests/stats2.mjs"
---
# Les statistiques

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Les statistiques (`outils/stats/stats.js` et `stats.css`)

« Le cockpit », **refait pour l'ergonomie et la lisibilité** (choix de l'utilisateur, 13 octobre 2026 : « c'est trop fouillis »,
« des statistiques hyper pertinentes pour le trading » — l'organisation), **au style d'Apple** (la matière, voir plus bas). La vue
`stats` n'a qu'un hôte `#st2` (`data-casse="non"`), dessiné par `st2Rendre` (appelé par `renderStats`) ; tout le code est préfixé
`st2`. Les calculs passent une fois par rendu par `st2Donnees(data)` (`D`) : période `D.B` (`st2Bornes`), séances `D.S` / `D.S0` /
`D.Sall`, journées `D.J` (tous comptes additionnés à une date), trades `D.Tc` (toutes les copies : l'argent) et `D.T` (une décision
par trade, `st2Decisions` : des objets légers neufs à chaque rendu, dont l'argent additionne les copies — voir « Des chiffres qui
se rejoignent » ; rang et revanche marqués par `st2Marquer`, `D.mq`), edge `D.EJ` / `D.ET` (`st2Edge` : réussite,
échec `tauxP`, gain et perte moyens, ratio, **équilibre** `seuil` = 100 / (1 + ratio), profit factor, espérance, recul, séries,
concentration `top1` / `top3` / `n80`), constats `D.cts`, firmes `D.F`. **La période pilote toute la page** (rail 30 jours · Ce mois ·
3 mois · Cette année · Depuis le début, et « Un mois » : fenêtre maison `.st2-pop`, une case grise par mois, son net en vert ou en
rouge) et se compare à sa **période jumelle** (les 30 jours d'avant, le mois d'avant à la même date… ; en « Depuis le début », tes 30
derniers jours contre les 30 d'avant : `D.tend`, `st2Base`). État dans `ST2` (`localStorage` `jd-st2` : période, rubrique ouverte
`rub`, détails dépliés `det`, pas de la courbe…).
**Une seule page qui défile** (choix de l'utilisateur, 25 octobre 2026 : « on n'y comprend rien, il faut appuyer sur des
flèches pour aller à l'étape suivante, j'aime pas du tout ; se rapprocher de la section statistiques d'avant le changement, en
améliorant la navigation » — **plus d'onglets ni de flèches d'une rubrique à l'autre** : ne pas y revenir). De haut en bas : la
barre collante (le titre, **« Mes trades · Le marché »** — voir « Le marché, dans les Statistiques » —, la période et **le
sommaire**), **l'essentiel**, **le mot du coach**, **la carte des séances**, puis **les six rubriques l'une sous l'autre**.
- **Le sommaire** (`ST2_SOMM` : L'essentiel, Carte des séances, puis les six rubriques — Argent réel seulement hors de la vue
  Démo, `st2SommVu` ; `st2NavHTML`, dans le sélecteur
  segmenté d'Apple, `[data-nav]`, `aria-current`) : **un clic mène à sa partie** (`st2Onglet` → `st2Aller` : la page défile
  jusqu'à elle sous la barre, `st2DocY` — sa place sans ses décalages d'entrée ; une plaque pas encore parue paraît d'emblée),
  et **le pouce suit la lecture** (`st2Suivre`, au défilement : la dernière partie dont le haut est passé sous la barre ; en bas
  de page, la dernière ; le mot du coach compte dans « L'essentiel », `st2SommDeEl`) ; après un clic, le pouce reste sur la partie
  visée le temps du défilement doux (`ST2_NAVV`, lu sur `performance.now()` : l'horloge figée des tests ne le bloque pas). La
  réponse de chaque rubrique (`st2RubVerdict`) se lit dans son libellé accessible (« Edge : négatif, −$5.31 par trade ») et en tête
  de la rubrique ; son ton (`t-pos`, `t-neg`, `t-nul`, `t-vide`) reste sur la plaque. Un réglage ne redessine que sa rubrique
  (`st2RubMaj`), un bloc que lui-même (`st2BlocMaj`). Au téléphone : le nom court (`.st2-nav-c` : Essentiel, Carte, Résultat…),
  le rail défile, la partie lue au milieu.
- **La carte des séances** (`#st2-carte`, `st2CarteSecHTML`, `st2CarteDonnees` ; la carte thermique d'avant le cockpit, **revenue
  à la demande de l'utilisateur** : « tu as enlevé la carte thermique qui était la meilleure chose des statistiques, remets-la ») :
  sa réponse (les semaines, les journées vertes et rouges, la meilleure et la pire semaine, ton meilleur jour), puis **une ligne par
  semaine** (le lundi qui l'ouvre, le nom du mois quand il change), **une case par jour de bourse** (le samedi et le dimanche
  seulement s'ils ont une séance), **son net** (tous comptes additionnés) en couleur pleine — quatre paliers de vert (`g1`…`g4`),
  quatre de rouge (`p1`…`p4`), tirés des quartiles des journées non nulles de la période (une journée énorme n'écrase pas les
  autres), l'orange d'une journée à l'équilibre (`z`), une case grise sans séance —, un petit point aux jours de jalon (payout,
  validé, cramé) ; au bout de chaque ligne, le net de la semaine et ses jalons en pastilles ; en bas, **jour par jour**, les
  journées vertes et rouges et leur net ; la légende (les paliers et leurs montants, « 1 payout · 1 validé · 1 cramé »). La bulle
  d'une case : le jour, son net, ses séances, ses trades, ses comptes, ses jalons. **Un clic (ou Entrée) ouvre le jour dans le
  calendrier** (`data-kal`) ; les flèches vont d'une case à l'autre (`st2CarteTouche`, `role=grid`, tabindex itinérant : ← → dans
  l'ordre de lecture, ↑ ↓ la même colonne, Début, Fin). Au-delà de 30 semaines, les 26 dernières et « Voir les N semaines
  d'avant » (`ST2.carteTout`, `st2CarteTout`). Au téléphone, la lettre du jour (`ST2_JC`), les montants courts, des cases de 40 px.
- **L'essentiel** (`#st2-verdict.st2-salle`, le pupitre) : le net qui compte, son écart à la jumelle, le titre du verdict
  (`st2Verdict`, voir « Des chiffres qui se rejoignent » ; sa phrase et ce qui a le plus bougé : dans sa bulle), la couverture, la courbe du cumul (jumelle en fantôme, viseur) et le code-barres
  des journées ; dessous **quatre chiffres clés** (`st2KsHTML`, par trade dès qu'il y a des relevés, sinon par journée) :
  **l'espérance**, **le profit factor** (« Pour 1 $ perdu, tu gagnes $X »), **les trades gagnants face à l'équilibre** que demande
  ton ratio gain / perte (dans l'anneau d'Activité), **le plus gros recul** et le temps pour le rattraper (`st2Recul`) — chacun
  avec son écart à la jumelle, sa phrase dans sa bulle ; sous le seuil d'échantillon, la phrase reste en vue et dit « à
  confirmer », sans couleur. Au téléphone : le net et son verdict, les quatre chiffres, puis la courbe.
- **Le mot du coach** (`#st2-faire`, `st2FaireHTML`) : **À faire à ta prochaine séance** — seulement pour une erreur qui passe
  `st2Tient` (sa pastille « Solide · 79 trades » / « À confirmer · 14 jours », le geste, son chiffre et ce à quoi il se compare —
  d'où il vient : dans la bulle du chiffre —, sa règle, « Ajouter à ma Discipline » → `st2Regle` → `jdConfirmer`, la règle rejoint
  `risk.regles` — la seule action dorée —, « Voir la preuve ») ; sinon, sans action dorée, les états de « Des chiffres qui se
  rejoignent » ; **À garder** (la force n°1, seulement si elle passe ; sinon la carte disparaît et « À faire » prend toute la
  largeur, `.st2-faire-1`). `st2CoachMaj` les redessine après un ajout. « Garde ta recette » (la signature des meilleures séances,
  `st2Sig`, `st2Signature`) est retirée : une sélection sur le résultat.
- **Une rubrique** (`st2Rub`) : « Rubrique N sur 6 » (pour un lecteur d'écran), la question en titre, **la réponse en une phrase** (`p.st2-rep`), des **blocs**
  (`st2BlocHTML`, `article.st2-bloc`) qui **commencent par leur conclusion** (`p.st2-lec`), avec leur échantillon (« N trades · à
  confirmer » sous 30 trades, 20 journées ou séances : `st2EchHTML`, `ST2_SEUIL` ; une ligne sous son seuil reste grise, « trop
  peu »), leur graphique, et **le détail qui se déplie** (`st2DetHTML`, `aria-expanded`, gardé dans `ST2.det`).
  - **Résultat** : journées vertes, journée moyenne et médiane, meilleure, pire ; ta courbe (cumul, journées, semaines, mois) ;
    **ton plus gros recul** (du sommet au creux, rattrapé en N journées ou ce qu'il reste à reprendre, la courbe sous l'eau) ;
    **ta régularité** (une journée sur deux entre Q1 et Q3, la médiane, l'écart-type : `st2Quart` ; ce que pèse la meilleure
    journée ; les séries) ; le rapport de la semaine (indépendant de la période, `rapSem`, Partager → `rapPartager`).
  - **Argent réel** (`outils/stats/argent.js` et `argent.css`, préfixe `sta` ; demande de l'utilisateur, 25 octobre 2026 : « ça serait
    bien d'intégrer sur la partie mes trades une partie sur l'argent réel aussi ») — « Est-ce que le trading me rapporte vraiment ? » :
    l'argent qui est vraiment entré et sorti de ta poche sur la période, **payouts reçus − dépenses** de la comptabilité (le reçu
    `amount` des payouts, le prix `price` des dépenses ; rien au-delà d'aujourd'hui), face à sa jumelle. `staDonnees(d, B, auj, {f,
    part, trading, quoi})` : la période et sa jumelle, ce qui précède la période (`avant`), le net depuis le début (`tot`), chaque jour
    et son cumul, **le point mort** (`pm` : le dernier jour où ton argent réel est repassé au-dessus de zéro, ou ce qu'il manque),
    les natures des dépenses (`cpbNature` du bilan : comptes, resets, activations…), `cpStats` de la comptabilité (achats, validés,
    payés, cramés ; demandé, frais des firmes), les prop firms (reçu et dépensé, rangées par net), le payout moyen et le plus gros,
    le rythme (l'écart médian entre deux payouts), le dernier. **La réponse** (`staVerdict`) : « Oui : +$X dans ta poche sur les 30
    derniers jours ($Y reçus, $Z dépensés) », « Pas encore : tes dépenses dépassent tes payouts de $X », « À l'équilibre », la
    comptabilité vide ou une période sans mouvement (et le net depuis le début). **Quatre chiffres** (Dans ta poche, Payouts reçus,
    Dépenses, Pour 1 $ dépensé et sa piste) puis **cinq blocs** : **ta rentabilité, jour après jour** (`staCourbeHTML` : la courbe en
    marches de l'argent réel cumulé depuis le début, découpée au signe — verte au-dessus de zéro, rouge en dessous, `jdDecoupeSigne` —,
    les barres pleines du net de chaque jour, un viseur à la souris et au clavier — ← → Début Fin, `staLier` — dont la bulle dit le jour,
    chaque payout et chaque dépense par son libellé, `staLib`, jamais un identifiant de compte, et la rentabilité à cet instant),
    **ton trading et ta poche** (le net des séances — des positions en Swing — face aux payouts, aux dépenses et à ce qui reste
    vraiment), **tes payouts** (nombre, moyenne, le plus gros, rythme, le dernier, la part des firmes = demandé − reçu), **où va ton
    argent** (les dépenses par nature et leur part, en pistes rouges pleines), **par prop firm** (logo, reçu face à dépensé en balance,
    six puis « Les N autres prop firms »). « Comptabilité » à côté du titre ouvre la comptabilité. **Le mode** : la page du Scalping
    d'un membre qui a le swing laisse de côté les lignes du swing (`staFiltreMode(d,'scalping')` : une ligne d'aucun mode reste) ;
    absente en vue **Démo** (pas d'argent : `st2SommVu`, `st2Arg` rend null). À valider avec l'utilisateur : la place (juste après
    Résultat), le point mort lu sur l'argent réel depuis le début, la jumelle de « Depuis le début » (les 30 derniers jours face aux 30
    d'avant), six firmes puis le reste replié. Un payout **en attente** (`attente`, demandé mais pas encore arrivé, note `compta`) n'y compte pas : il n'est pas encore dans ta poche (26 octobre 2026). Test : `argent.mjs` (1440 900, 390 844).
  - **Edge** : **l'équation de ton edge** (réussite × gain moyen − échec × perte moyenne = espérance ; le levier qui a le plus bougé ;
    l'équilibre en trois jauges — réussite, ratio, profit factor — par trade ou par journée) ; long ou short ; par instrument ; du
    brut au net (frais ; le détail : tes trades en chiffres).
  - **Horaires** (heure de Paris) : l'horloge de tes gains (15 min / 1 h, règle d'arrêt `st2Arret`) ; **tes horaires de la
    Discipline** (`st2HorDsc` : les trades pris dans tes fenêtres — la fiche du compte, sinon les règles « Trader uniquement de …
    à … » —, dedans face à dehors ; « Régler mes horaires ») ; les jours de la semaine ; les jours d'annonce face aux jours calmes.
  - **Erreurs** : **le classement** (`st2ListeBloc` : fuites et pistes de la plus chère à la moins chère, preuve, geste, « Ajouter
    cette règle », « Voir la preuve » qui mène au bloc du constat et l'allume, `st2Flash` ; puis ce qui marche, à
    garder) ; **combien de trades par séance** (`st2Surtrading` : le résultat d'une séance selon son nombre de trades — 1, 2 à 3,
    4 à 6, 7 à 10, plus de 10, huit séances au moins par groupe, la pire face à la meilleure par `st2Tient` — et le rang du trade) ; après une perte (revanche, à froid,
    lendemain d'une journée rouge) ; **tes perdants durent-ils plus longtemps** (`st2Durees`) ; **ta taille** (`st2Tailles` : par
    nombre de contrats, et la taille qui grossit juste après une perte) ; **ta perte max du jour** (`st2Dll` : la part du
    `dailyLoss` du compte prise au pire point réalisé de chaque séance, frôlée dès 80 %, atteinte à 100 %) ; quand tu tiens tes
    règles ; ta note ; plusieurs comptes le même jour.
  - **Comptes** : ce que deviennent tes comptes (anneaux d'Activité Challenge / Financé / Live : taux sur les comptes terminés,
    sinon « N en cours ») ; **la règle de constance** (`st2Constance` : la part de la meilleure journée dans le gain de chaque
    compte en cours de la période, depuis l'ouverture pour un challenge, depuis le dernier payout pour un financé ; la règle lue
    dans le comparateur, `st2RegleConstance` — constance d'une évaluation, cohérence d'un financé —, sinon les repères usuels
    30 / 40 / 50 % « selon la firme ») ; combien de temps tient un compte ; par taille ; par prop firm.
- **Le coach** (`st2Coach`) : des constats chiffrés (fuite, force, piste), chacun avec sa rubrique et son bloc (`rub`, `bloc`), son
  niveau (`niveau` : `solide`, `confirmer`, `surveiller` — `st2Tient`, voir « Des chiffres qui se rejoignent »), son nombre de cas
  et leur unité (`n`, `u`) ; `D.cts` = `{fuites, forces, pistes, surv, tous}`, `D.lec` garde chaque comparaison pour les blocs. Le
  gros chiffre d'un constat dit la même chose que son titre (`fig`). Rien de prédit (ni Monte Carlo, ni chances de passer), aucun
  conseil d'achat ou de vente, pas d'entonnoir, plus de section « Ton profil ».
**La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 16 octobre 2026, après l'équation et la Discipline :
« maintenant tu vas faire la même chose pour statistiques ») : en vue, les chiffres, les états, les graphiques, une conclusion
courte par bloc et les actions ; ce qui explique ou redit passe dans une **bulle** (`st2Tip` → `data-st` : au survol, au toucher —
au-dessus de l'élément, 3,2 s — et au clavier : l'élément est focusable, `.st2-tt-t`) et reste lu par un lecteur d'écran
(`.st2-sr`). La couverture de la barre (« 21 journées · 208 trades · heures de Paris ») dans la bulle « À jour » ; la phrase du
verdict dans la bulle du verdict ; la lecture de chaque chiffre clé dans sa bulle, sous son titre (`st2Cel(…, cache)`,
`.st2-tt-l`) ; dans « À faire », **le chiffre de la fuite** (`st2CtFig(f, [d'où il vient])` : « −$1,042 au-delà du 1er trade »)
remplace la phrase « Elle vise ta fuite n°1 … », passée dans sa bulle ; dans « À garder », ce que mesure le chiffre et sa preuve
dans la bulle du chiffre ; « N autres sont classées ci-dessous » pour un lecteur d'écran. **Les blocs** (`st2BlocHTML` : `o.lecX` =
ce qui explique — comment c'est compté, comment le lire, ce qui a bougé —, dans la bulle du titre du bloc et lu par un lecteur
d'écran ; `o.lecSr` = ce qui redit les chiffres posés juste dessous, pour un lecteur d'écran seulement) : la courbe en barres
(« Chaque barre est … »), le recul (« −$1,612 · Pas encore rattrapé : il reste … » ; d'où à où et la descente dans la bulle), la
régularité (ce que pèsent les plus grosses journées : en tête de son détail), le rapport de la semaine (la semaine en vue ;
« quelle que soit la période » dans la bulle), l'équation de ton edge (« Il te manque 11 points pour être à l'équilibre (61 %) » ;
le raisonnement et le levier qui a bougé dans la bulle), long ou short, l'horloge (la règle d'arrêt), tes horaires, les jours de
la semaine (sous chaque barre, le jour et son net ; la part de vertes dans la bulle de la colonne), les annonces (le compte cramé
dans la bulle de la colonne), le classement des erreurs (son mode d'emploi dans la bulle du titre, **la preuve de chaque erreur
dans la bulle de son titre** ; le geste « À faire », le chiffre, les badges et les actions restent), le sur-trading (la moyenne
de trades par séance), la revanche (sa définition), les durées, la perte max du jour, la Discipline (la date du relevé), la note,
la constance, les tailles, les prop firms (« aucune dépense ni payout »). **Les listes divergentes** (`st2DvHTML`) : le libellé, la
barre et la valeur ; l'échantillon de chaque ligne (« 6 séances · 17 % vertes ») dans sa bulle, « trop peu » en vue. Les états
vides (`st2VideRub`, `st2SansTradesHTML`, la page vierge) gardent leurs explications. Texte en vue à 1 440 px (essentiel et coach
compris) : Résultat 2 970 → 2 066 caractères, Edge 2 699 → 1 809, Horaires 2 763 → 1 890, Erreurs 5 984 → 3 898, Comptes
2 482 → 1 698. Ne pas remettre ces phrases en vue. Test : `stats2.mjs` (« la forme simplifiée », « rien n'est perdu », « restent
en vue », la bulle d'un titre au clavier et au toucher, ligne `MESURE`).
**Au style d'Apple** (13 octobre 2026, règles communes du chantier iOS 26 / macOS 26 ; il remplace la « salle de contrôle »
d'avant) : le pupitre `#st2-verdict.st2-salle` a le verre du site et **le mot géant de la période** (`.st2-s-mot`, le seul de la
page), plus de sol, de halo, de faisceau ni de point « en direct » ; l'écart face à la jumelle en capsule grise ; la courbe du
cumul en trait plein (la jumelle en tirets gris `#636366`, ligne de zéro en filet plein `#3A3A3C`, aucun point : au survol, le
viseur — trait gris plein `#5A5A61` et point plein au signe du jour) ; **le code-barres des journées** (barres pleines arrondies,
`--cb` ; la ligne de zéro en filet plein posée par `.st2-cb::before` ; un jour sans séance = petit trait gris ; au survol, les
autres barres passent à leur teinte pleine plus sombre) ; la réussite dans **l'anneau d'Activité** (`st2Anneau` → `apAnneau` :
gagnants en vert, perdants en rouge, à zéro en orange ; l'équilibre est dit à côté du chiffre et dans la phrase — plus de cran).
**La couleur ne reste qu'aux montants** (le vert d'un gain, le rouge d'une perte, l'orange de l'équilibre) : les phrases (réponses
des rubriques, conclusions des blocs, bulles) mettent en gras blanc ce qui n'est pas un chiffre (« **Oui** : **+$1,234** »,
« Ta meilleure heure : **15:30 – 16:30** (+$420) ») ; un écart « ▲ +$12 » reste d'un bloc avec sa couleur (`st2Nw`). **Les
plaques** (`st2SecHTML`) : le verre du site, **sans liseré, lueur ni mot géant**, la question à côté d'une tuile grise `#3A3A3C` au
symbole blanc ; **les blocs** et les cartes du coach en gris très léger (`--st2-enc-f` / `--st2-enc-b`), jamais la matière
certificat ; les pastilles d'état sont celles d'Apple (`.ap-badge` : « À jour » sans point vert, « Échantillon court », « N trades
· à confirmer », « Solide » / « À confirmer (N) ») ; symboles façon SF Symbols (`st2Ico` passe par `jdSF` pour `ratio`, `esper`,
`brut`, `import`, `regu`, `serie`, `taille`, `stop`, `nombre`, `instr` — `ST2_SF` ; `#st2 svg>svg.jd-sfi` garde 88 % de la case) ;
barre collante et sommaire aux gris d'Apple (piste `rgba(118,118,128,.24)`, pouce `#5C5C61`). **Le coach** : cartes neutres, tuile
d'icône grise, le gros chiffre vert ou rouge **seulement** s'il dit un gain (+$…) ou une perte (−$…), blanc sinon (`st2CtCls`) ;
**une seule action dorée**, « Ajouter à ma Discipline » de la carte « À faire » ; dans le classement des erreurs, « Ajouter cette
règle » est une capsule de verre. **Les listes** (le classement des erreurs, la règle de constance, les prop firms) : **des listes
groupées d'Apple** (un bloc arrondi, des lignes séparées par un filet), le rang dans un disque gris. **Les graphiques** : le plus
gros recul de la courbe = un filet gris au niveau du sommet (`.st2-co-rec-h`) puis un trait rouge plein jusqu'au creux
(`.st2-co-rec`), son montant en capsule grise ; sous l'eau, des barres rouges pleines ; la régularité en traits pleins (un par
journée) sur une bande grise, la moitié centrale en capsule `#2C2C2E`, la médiane ; la perte max du jour en barres pleines (grises,
orange dès 80 %, rouges à 100 %) sous deux repères en filets gris pleins (plus de pointillés colorés) ; **les graphiques
divergents** (`st2DivHTML`, `st2Echelle` : horloge, jours de la semaine, rapport de la semaine) en barres pleines aux coins de 4 px
(1,5 px contre le zéro), **ni cercle d'or sur la meilleure colonne, ni cercle rouge sur la pire** (son jour en gras blanc), rien
pour une colonne vide, aujourd'hui à peine éclairé ; l'horloge : la règle d'arrêt en trait gris plein `#8E8E93` et pastille grise ;
les lignes divergentes en demi-pistes opaques autour du centre (`.st2-dv-p` > `.cg` les pertes, `.cd` les gains ; une ligne
« trop peu » en gris `#636366`) ; long / short (et dans / hors horaires) en gris neutres (`#AEAEB2` / `#636366` : ni un gain ni
une perte) ; les durées et la règle de constance en capsules pleines sur des pistes `#2C2C2E` (la règle de la firme en repère
orange). **Tes comptes** : **anneaux d'Activité** (`st2AnneauHTML` → `apAnneau` : réussis en vert, cramés en rouge, le taux au
centre en blanc ; sans compte terminé, la piste seule et « N en cours » ; sans compte, « Aucun … ») ; la durée de vie en piste de
8 px, la plage des comptes tombés en capsule rouge pleine (6 % au moins), une encoche à la médiane ; « où tombe un challenge » en
piste d'Apple neutre (`apProg`, `.st2-pos-pg`) ; les firmes : validés `#248A3D` / payés `#30D158` / cramés `#FF453A` / en cours
`#636366`. « Partager » (rapport de la semaine) est une capsule de verre. Page vierge : le fantôme en gris. Les règles
d'`or-rare.css` qui visaient les anciennes formes sont neutralisées dans `stats.css` (bloc « 13 bis », `html.v2 #st2[data-casse] …`).
`statsCalc(per)` prend la période en argument (`{de,a}`) ; **l'Empire l'appelle sans argument** (toute l'histoire). **Dédoublonnage**
(`st2Trades`, mémorisé ; `saveUserData` vide la mémoire, `window._st2T=null`) : un CSV importé depuis un groupe linké est copié dans
chaque compte avec les mêmes `id` — une seule décision, jamais entre comptes indépendants. **Heure de Paris** : `st2Paris` convertit
l'heure du relevé (`data.tvFuseau`), décalage lu une fois par semaine dans le cache `ST2_OFF`, jamais d'`Intl` par trade. Pendant un
rendu, `firmGroupOf` est mémorisé (`st2AvecCache`). La barre collante vit dans un dock `.st2-dock` collé sous la bande défilante ;
collée (`#st2.st2-colle`), un voile opaque masque ce qui défile derrière. Bulles maison `st2Tip` (`data-st`, une seule `#st2-tt`) ; au
clavier, la bulle suit l'élément quand la page défile pour le montrer. Chaque plaque paraît au défilement (`st2Reveler`). Arrivée
(`stEntree` posé par `switchView`) : cascade, tracés, anneaux qui se tracent, chiffres qui montent ; `saveUserData` → `st2Planifier`
(un rendu sans animation, défilement et focus gardés). Les phrases prennent les formes accordées de la période (`B.sur` « sur les 30
derniers jours » / « en octobre 2026 » / « sur toute ton histoire », `B.dela`, `B.prec.aux` « aux 30 jours d’avant ») : ne jamais
coller `B.lib` derrière une préposition ; un montant ne se coupe jamais après son signe (`st2Nw`), un pourcentage garde son espace
insécable. Le cœur des anneaux d'issue reste dans le disque libre sous l'arc (contrôlé par le test). Compte neuf : page vierge
`#st2-vierge` (avec « Mes trades · Le marché » : le marché se lit même sans un trade). **En clair** (`clair.css`), les paliers de la
carte : les pâles au chiffre noir, les forts pleins au chiffre blanc (`#2DA44E`, `#1F7A35` ; `#FF3B30`, `#D70015`). Rien en
mouvement réduit. Injecté par `python3 outils/comparateur/injecte.py`. Test : `stats2.mjs` (1440 900, 390 844, 360 740).

### Des chiffres qui se rejoignent et des conclusions qui tiennent (refonte, étape 1 — 31 octobre 2026)

Demande de l'utilisateur : « améliorer considérablement la partie statistiques […] plus digeste, plus intuitive, plus
compréhensible […] exceptionnelle ». Le cahier des charges de la refonte (dix étapes) ; l'étape 1 change le moteur et les phrases,
pas l'ordre ni les blocs.
- **Un P&L de référence** : la somme de tes séances, tous comptes, jour par jour (`D.EJ.net`, de `statsCalc` → `parJour`). La règle
  de comptage d'une séance d'un compte, `st2SeanceCompte(x, B, auj)` (datée, jusqu'à aujourd'hui, dans la période, jamais une séance
  swing en Scalping), sert à `st2Issues` (Tes comptes et Par prop firm : leur somme = le pupitre), `st2Dll`, `st2Rapproche` et
  `st2SeancesSaisies`.
- **Un trade = une décision, son argent = toutes ses copies** : `st2DecCle(t, G)` (la clé, extraite de `st2Trades` qui l'utilise),
  `st2Decisions(Tc, G)` → des objets légers (`net`, `brut`, `frais` de toutes les copies, `net1` la première, `copies`, `n1` = net /
  copies, `_sk` la séance) ; `D.T`, `D.T0`, `D.Tall` (à la demande ; le rapport de la semaine lit ses deux semaines, `D.TcAll`) ;
  **la mémoire de `st2Trades` (`window._st2T`) n'est plus jamais modifiée**. `D.RT` = `st2ChiffresTrades(D.T)` (sur `net` et `qty`) ;
  `D.R` (les copies, `tvStats`) inchangé. Une séance (`st2Seances`) vaut l'argent d'un compte (`Σ net1`) ; la taille se lit par
  contrat (`net1 / qty`). `D.G` : les groupes linkés (`st2Groupes`).
- **Le rapprochement** `D.rap = st2Rapproche(D)` : `{ref, trades, sansReleve:{n, net}, ecart}` — ref = tes trades relevés + l'écart
  entre tes séances et leurs relevés + les séances sans relevé (lues dans les jours des comptes). « Du brut au net » l'écrit en chaîne
  (Brut (avant frais) → Frais → Tes trades relevés → Écart… → Séances sans relevé (N) → P&L de la période, les maillons nuls absents) ;
  long ou short et par instrument finissent par « = −$X sur tes trades relevés » (`st2TotalTradesHTML`) quand leur total diffère.
- **Les conclusions qui tiennent** : `st2Tient(a, b, o)` compare un groupe à sa base valeur par valeur (`o.u` : trade, jour, séance,
  contrat ; `o.k` : parmi combien de groupes il a été choisi ; `o.v` : la valeur) → `{na, nb, ma, mb, d, se, z, seuil, niveau}` ;
  `z = d / se` (variances d'échantillon, `se` ≥ 0,01 ; sans base, face à zéro) ; seuil de Bonferroni `st2ZSeuil(k)` (1 → 2 ; 2-3 → 2,4 ;
  4-5 → 2,6 ; 6-10 → 2,8 ; 11-24 → 3,1 ; 25-48 → 3,3 ; 49+ → 3,5) ; l'écart minimal (max($1 ; 10 %) par trade, $10 par jour ou séance,
  $0.50 par contrat) ; 10 trades sur 5 séances (8 jours, 8 séances) dans chaque groupe ; la robustesse (sans le cas le plus éloigné de
  la base, l'écart tient) ; des décisions copiées se testent aussi sur `n1` (le niveau le plus faible reste). `solide` : 30 cas de chaque
  côté et |z| ≥ seuil + 0,5 ; `confirmer` : |z| ≥ seuil ; `surveiller` : |z| ≥ 1. **Sans `solide` ni `confirmer`, aucune cause** : la
  phrase décrit (« Juste après une perte : … ; l'écart n'est pas net », « Tu trades surtout le MNQ (86 %) : son résultat est celui de ton
  trading », « Par contrat, ta taille ne change pas nettement ton résultat », « Sur tes 5 jours d'annonce : … ») ; plus jamais « c'est la
  revanche qui coûte », « ta meilleure taille », « te réussissent » sous 8 jours, « Arrête-toi à » quand le 1er trade perd, « Le MNQ te
  coûte » à plus de 80 %. Les critères, conclusion par conclusion (revanche face aux trades à froid ; place du trade k = 1 à 5 ;
  instrument ; taille et taille qui grossit par contrat ; annonces ; jour de la semaine, k = les jours présents ; hors horaires ; règle
  d'arrêt, k = ses heures essayées, `st2Arret().kc` ; meilleure fenêtre d'une heure ; trades par séance, k = les paires de tranches ;
  lendemain d'un jour rouge ; jours parfaits ; ta note ; plusieurs comptes le même jour, séance par séance ; long ou short) : §5.2 du
  cahier. Le chiffre d'une erreur : `Σ a` quand la règle supprime ses trades (après le k-ième, après l'heure d'arrêt, hors horaires),
  sinon l'excès sur la base `(ma − mb) × na` (« −$991 · de plus que tes trades à froid ») ; le rang : |chiffre| × min(1, n / 30).
- **Le classement** (`st2ListeBloc`) : les seules erreurs qui passent, puis « À surveiller · pas encore net » (trois lignes grises au plus,
  sans règle), puis ce qui marche. **Le mot du coach sans erreur qui passe**, dans cet ordre : ta façon de trader perd nettement
  (`D.lec.edge`, 30 trades, z ≥ 2 : « c'est l'ensemble de ta façon de trader qui perd » et « Voir ton edge ») ; une habitude à surveiller
  (son chiffre « · pas encore net ») ; aucun relevé (« Ouvrir mes comptes ») ; un historique court (« Tes habitudes se liront à 30
  trades » et sa piste `apProg`, ou 20 jours) ; rien ne se détache.
- **Le verdict** `st2Verdict(D)` se juge sur les chiffres posés sous lui, dans l'unité des tuiles : l'écart du P&L (un fait, max($50,
  5 %)) et l'écart par trade (une affirmation : `st2Tient` entre la période et sa jumelle) → « Tu progresses. », « Tu recules. », « Tu
  tiens ton niveau. », « Mieux par trade, moins bien au total. », « Mieux au total, moins bien par trade. » ; sans jumelle (ou moins de 5
  jours avant) « Tu gagnes. » / « Tu perds. » / « À l'équilibre. » et la pastille « Rien à comparer » ; en « Depuis le début », la même
  table sur tes 30 derniers jours (la ligne grise « Sur tes 30 derniers jours », `.st2-ve-l`). Sa phrase (les valeurs de la tuile 1 et
  son « avant », au caractère près) et ce qui a le plus bougé (aux libellés des tuiles, `st2KLab`) : dans sa bulle. La couverture :
  « 21 jours tradés · 50 séances sur 4 comptes · 208 trades relevés sur 42 séances (39 avant) ». La plus grosse baisse se compare aux
  jours d'avant (`st2Base(D,'J')`) ; sa bulle : d'où à où, les jours sous ton plus haut, le sommet, ce qu'il reste à reprendre.
- Les réponses de Edge (« Pas encore : un trade te coûte $5.39 en moyenne. »), Horaires (la meilleure et la pire heure de 10 trades au
  moins, ou la règle d'arrêt qui passe), Erreurs (« Ton erreur la plus chère : … (−$991). ») et Comptes (depuis le début, puis la
  période, `D.Fall`) ; leurs questions : « Ma façon de trader gagne-t-elle ? », « Quelles erreurs me coûtent ? », « Où en sont mes
  comptes ? ».
- Tests (`stats2.mjs`) : `st2Tient` sur des listes faites à la main, chaque critère sur un D construit, `st2Decisions` face à
  `st2Trades` et la mémoire intacte, les contrôles 1 à 5, 7 et 9 du cahier, le verdict (deux jeux construits), les phrases interdites
  (aussi à chaque période), un motif qui passe (40 trades de revanche à −$25, sur 8 séances : le compte `ST-E-C`, une firme hors du
  barème), une séance swing et une séance sans relevé dans les données ; un second jeu où tout perd également.

