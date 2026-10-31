---
paths:
  - "outils/stats/**"
  - "outils/tests/stats2.mjs"
---
# Les statistiques

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.
La suite (la refonte, à partir de l'étape 4 : les mots et les couleurs) est dans la note `stats-2`, mêmes chemins.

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
`rub`, détails dépliés et rangs ouverts `det`, pas de la courbe…).
**Une seule page qui défile** (choix de l'utilisateur, 25 octobre 2026 : « on n'y comprend rien, il faut appuyer sur des
flèches pour aller à l'étape suivante, j'aime pas du tout ; se rapprocher de la section statistiques d'avant le changement, en
améliorant la navigation » — **plus d'onglets ni de flèches d'une rubrique à l'autre** : ne pas y revenir). **La nouvelle
ordonnance** (refonte, étape 2, 31 octobre 2026 — voir plus bas) : de haut en bas, à toutes les largeurs, l'en-tête (`st2-tete`),
la barre collée (`st2-dock`), **l'essentiel**, **le mot du coach**, **la carte des séances**, puis **les cinq rubriques** l'une sous
l'autre — Comptes, Argent réel, Edge, Horaires, Erreurs (`ST2_RUBS`). « Résultat » n'existe plus : ses chiffres sont au pupitre et
dans la carte.
- **Le sommaire** (`ST2_SOMM`, sept parties : L'essentiel, Carte des séances, Comptes, Argent réel, Edge, Horaires, Erreurs — six
  en Démo, sans Argent réel, `st2SommVu` ; `st2NavHTML`, dans le sélecteur segmenté d'Apple, `[data-nav]`, `aria-current`) : **un
  clic mène à sa partie** (`st2Onglet` → `st2Aller` : la page défile jusqu'à elle sous la barre, `st2DocY` — sa place sans ses
  décalages d'entrée ; une plaque pas encore parue paraît d'emblée), et **le pouce suit la lecture** (`st2Suivre`, au défilement :
  la dernière partie dont le haut est passé sous la barre ; en bas de page, la dernière ; le mot du coach compte dans
  « L'essentiel », `st2SommDeEl`) ; après un clic, le pouce reste sur la partie visée le temps du défilement doux (`ST2_NAVV`, lu
  sur `performance.now()`). Chaque partie dit sa réponse courte dans son libellé accessible (`st2RubVerdict(D, id).court` — aussi
  pour `verdict` : « −$2,780 · tu recules », et `carte` : « pire semaine −$1,026 ») et sa réponse en tête de la partie ; son ton
  (`t-pos`, `t-neg`, `t-nul`, `t-vide`) reste sur la plaque. Un réglage ne redessine que sa rubrique (`st2RubMaj`), un bloc que
  lui-même (`st2BlocMaj`). Au téléphone : le nom court (`.st2-nav-c`), le rail défile, la partie lue au milieu.
- **La carte des séances** (`#st2-carte`, `st2CarteSecHTML`, `st2CarteDonnees` mémorisée dans `D._cd` ; la carte thermique d'avant
  le cockpit, **revenue à la demande de l'utilisateur** : « tu as enlevé la carte thermique qui était la meilleure chose des
  statistiques, remets-la ») : son nom en titre, sa question au-dessus (« Comment se passent mes jours ? »), sa réponse (la
  meilleure et la pire semaine ; le jour de la semaine seulement s'il passe, `jour+`) ; **ses chiffres** (repris de Résultat : Jours
  verts, Jour moyen, Meilleur jour, Pire jour — sans relevé, seulement le meilleur et le pire jour : le pupitre lit déjà les jours) ;
  **une ligne par semaine** (le lundi qui l'ouvre, le nom du mois quand il change), **une case par jour de bourse** (le samedi et le
  dimanche seulement s'ils ont une séance), **son net** (tous comptes additionnés) en couleur pleine et son montant court, au
  téléphone aussi — quatre paliers de vert (`g1`…`g4`), quatre de rouge (`p1`…`p4`), tirés des quartiles des journées non nulles,
  l'orange d'une journée à l'équilibre (`z`), une case grise sans séance —, un petit point aux jours de jalon ; au bout de chaque
  ligne, **le total de la semaine, un bouton** (`button.st2-hsem[data-sem]`, dans la navigation de la grille au clavier : il la
  montre dans « Ta semaine », sa ligne s'éclaire, `.st2-hr.on`) et ses jalons en pastilles ; **« Par jour de la semaine »** (une
  rangée nommée : le net de chaque colonne et « 0 vert · 4 rouges » ; au téléphone, le net seul) ; la légende (neuf pastilles et
  leurs bornes en clair ; « • un payout, un compte validé ou cramé ce jour-là » une fois, s'il y a des jalons) ; **Ta semaine** ;
  **Ta régularité**. Un clic sur une case (ou Entrée) ouvre le jour dans le calendrier (`data-kal`) ; les flèches vont d'une case à
  l'autre (`st2CarteTouche`, `role=grid`, tabindex itinérant). Au-delà de 30 semaines, les 26 dernières et « Voir les N semaines
  d'avant » (`ST2.carteTout`, `st2CarteTout`).
- **L'essentiel** (`#st2-verdict.st2-salle`, le pupitre) : l'étiquette « P&L de trading · 30 derniers jours », le P&L de tes
  séances, son écart à la jumelle et sa valeur d'avant (« ▼ −$2,450 face aux 30 jours d'avant (−$330) »), le titre du verdict et
  **« Dans ta poche »** côte à côte, la couverture (sa bulle : « Recalculé à chaque saisie · heures de Paris »), le mot géant ; la
  courbe du cumul (jumelle en fantôme, viseur, **la plus grosse baisse marquée**) et le code-barres des journées ; dessous **quatre
  chiffres clés** (`st2KsHTML`, voir « Des chiffres qui se rejoignent »). Au téléphone : le P&L et son verdict, les quatre chiffres,
  puis la courbe.
- **Le mot du coach** (`#st2-faire`, `st2FaireHTML`) : voir « Des chiffres qui se rejoignent ».
- **Une rubrique** (`st2Rub`) : la question en titre, son nom au-dessus, **la réponse en une phrase** (`p.st2-rep`), des **blocs**
  (`st2BlocHTML`, `article.st2-bloc`) qui **commencent par leur conclusion** (`p.st2-lec`), avec leur échantillon (« N trades · à
  confirmer » sous 30 trades, 20 journées ou séances : `st2EchHTML`, `ST2_SEUIL` ; une ligne sous son seuil reste grise, « trop
  peu »), leur graphique, et **le détail qui se déplie** (`st2DetHTML`, `aria-expanded`, gardé dans `ST2.det`) ; les lectures
  secondaires et celles du « Pourquoi ? » en **rangs repliés** (voir « Les trois niveaux »).
  - **Comptes** (« Où en sont mes comptes ? ») : tes comptes un par un ; ce que deviennent tes comptes (anneaux d'Activité) et ta
    perte max du jour, côte à côte ; par prop firm ; **la règle de constance** (`st2Constance` : la part de la meilleure journée
    dans le gain de chaque compte en cours, depuis l'ouverture pour un challenge, depuis le dernier payout pour un financé ; la règle
    du comparateur, `st2RegleConstance`, sinon les repères 30 / 40 / 50 % « selon la firme ») ; combien de temps tient un compte et
    par taille, côte à côte. **Ta perte max du jour** (`st2Dll`) : la part du `dailyLoss` du compte prise au pire point réalisé de
    chaque séance, frôlée dès 80 %, atteinte à 100 %.
  - **Argent réel** (`outils/stats/argent.js` et `argent.css`, préfixe `sta` ; demande de l'utilisateur, 25 octobre 2026 : « ça serait
    bien d'intégrer sur la partie mes trades une partie sur l'argent réel aussi ») — « Qu'est-ce qui arrive vraiment dans ma poche ? » :
    l'argent qui est vraiment entré et sorti de ta poche sur la période, **payouts reçus − dépenses** de la comptabilité (le reçu
    `amount` des payouts, le prix `price` des dépenses ; rien au-delà d'aujourd'hui), face à sa jumelle. `staDonnees(d, B, auj, {f,
    part, trading, quoi})` : la période et sa jumelle, ce qui précède la période (`avant`), le net depuis le début (`tot`), chaque jour
    et son cumul, **le point mort** (`pm`), les natures des dépenses (`cpbNature`), `cpStats` de la comptabilité, les prop firms (reçu
    et dépensé), le payout moyen et le plus gros, le rythme, le dernier. Dans « Mes trades » (`staCorps(A, {pre:'st2'})` →
    `staCorpsSt2`) : **quatre chiffres qui se rejoignent** — Sur tes comptes (le P&L du pupitre, « reste sur tes comptes »), Payouts
    reçus, Dépenses, Dans ta poche (son écart, « $X reçus pour 1 $ dépensé ») —, **tes payouts**, **jour après jour** (la courbe
    **recalée sur la période** : elle part de 0, son viseur dit « Depuis le 2 oct. : +$515 », `STA_LAB`), **où va ton argent**.
    **La réponse** (`staVerdict(A, {pre:'st2'})` → `staVerdictSt2`) réconcilie ta poche et tes séances en peu de mots (« Oui : +$984
    dans ta poche, même si tes séances perdent sur tes comptes. ») ; la phrase entière, avec ses montants, pour un lecteur d'écran.
    « Ton trading et ta poche » et le « Par prop firm » de l'argent (`#st2-b-poche`, `#st2-b-firmes-a`) ne sont plus dans « Mes
    trades » : **le Swing (`#sws`) garde la forme d'avant** (`staCorps(A, {pre:'sws'})`, `staVerdict(A)`). Le mode : la page du
    Scalping d'un membre qui a le swing laisse de côté les lignes du swing (`staFiltreMode(d,'scalping')`) ; absente en vue **Démo**
    (`st2SommVu`, `st2Arg` rend null). Un payout **en attente** (`attente`) n'y compte pas. Test : `argent.mjs` (1440 900, 390 844).
  - **Edge** (« Ma façon de trader gagne-t-elle ? ») : **l'équation de ton edge écrite en mots** ; long ou short et par instrument,
    côte à côte ; du brut au net (le rapprochement, le meilleur et le pire trade en vue ; le détail : tes trades en chiffres). L'edge se
    lit par trade dès qu'il y a des relevés, sinon par jour (`st2Unite`) : plus de sélecteur.
  - **Horaires** (heure de Paris) : l'horloge de tes gains (15 min / 1 h, règle d'arrêt `st2Arret`) ; **tes horaires de la
    Discipline** (`st2HorDsc` : les trades pris dans tes fenêtres — la fiche du compte, sinon les règles « Trader uniquement de …
    à … » —, dedans face à dehors ; « Régler mes horaires ») et les jours d'annonce face aux jours calmes, côte à côte. Les jours de
    la semaine sont la rangée « Par jour de la semaine » de la carte (`st2JoursLots` reste : le constat `jour` et la réponse sans
    relevé s'en servent).
  - **Erreurs** (« Quelles erreurs me coûtent ? ») : **le classement** (`st2ListeBloc` : les erreurs qui passent, de la plus chère à
    la moins chère, preuve, geste, « Ajouter cette règle », « Voir la preuve » qui mène au bloc du constat et l'allume, `st2Flash` ;
    « À surveiller » ; ce qui marche, à garder) ; **combien de trades par séance** (`st2Surtrading`) et la place du trade ; après une
    perte (revanche, à froid, lendemain d'un jour rouge) ; **tes perdants durent-ils plus longtemps** (`st2Durees`) ; **ta taille**
    (`st2Tailles`) ; quand tu tiens tes règles ; ta note ; plusieurs comptes le même jour.
- **Le coach** (`st2Coach`) : des constats chiffrés (fuite, force, piste), chacun avec sa rubrique et son bloc (`rub`, `bloc` : `jour`,
  `jour+` → la carte ; `concentration` → `st2-b-regu` ; `dll` → Comptes), son niveau (`st2Tient`), son nombre de cas et leur unité ;
  `D.cts` = `{fuites, forces, pistes, surv, tous}`, `D.lec` garde chaque comparaison pour les blocs. Rien de prédit, aucun conseil
  d'achat ou de vente, plus de section « Ton profil ».
**La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 16 octobre 2026, après l'équation et la Discipline :
« maintenant tu vas faire la même chose pour statistiques ») : en vue, les chiffres, les états, les graphiques, une conclusion
courte par bloc et les actions ; ce qui explique ou redit passe dans une **bulle** (`st2Tip` → `data-st` : au survol, au toucher —
au-dessus de l'élément, sans minuterie (étape 5, note `stats-2`) — et au clavier : l'élément est focusable, `.st2-tt-t`) et reste lu par un lecteur d'écran
(`.st2-sr`). « Recalculé à chaque saisie · heures de Paris » dans la bulle de la couverture du pupitre (la pastille « À jour » n'est
plus) ; la phrase du verdict dans la bulle du verdict ; la lecture de chaque chiffre clé dans sa bulle, sous son titre (`st2Cel(…, cache)`,
`.st2-tt-l`) ; dans « À faire », **le chiffre de la fuite** (`st2CtFig(f, [d'où il vient])` : « −$1,042 au-delà du 1er trade »)
remplace la phrase « Elle vise ta fuite n°1 … », passée dans sa bulle ; dans « À garder », ce que mesure le chiffre et sa preuve
dans la bulle du chiffre ; « N autres sont classées ci-dessous » pour un lecteur d'écran. **Les blocs** (`st2BlocHTML` : `o.lecX` =
ce qui explique — comment c'est compté, comment le lire, ce qui a bougé —, dans la bulle du titre du bloc et lu par un lecteur
d'écran ; `o.lecSr` = ce qui redit les chiffres posés juste dessous, pour un lecteur d'écran seulement) : la courbe en barres
(« Chaque barre est … »), la régularité (le jour moyen et l'écart-type dans la bulle), ta semaine (la semaine en vue ; ses dates
et comment elle suit la période dans la bulle), l'équation de ton edge (les leviers en vue ; le ratio et le levier qui a bougé dans
la bulle), long ou short, l'horloge (la règle d'arrêt), tes horaires, « Par jour de la semaine » (ses jours verts et rouges aussi
dans la bulle de chaque colonne), les annonces (le compte cramé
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
grosse baisse sur la courbe du pupitre = un filet gris au niveau du sommet (`.st2-co-rec-h`) puis un trait rouge plein jusqu'au
creux (`.st2-co-rec`) ; la perte max du jour en barres pleines (grises,
orange dès 80 %, rouges à 100 %) sous deux repères en filets gris pleins (plus de pointillés colorés) ; **les graphiques
divergents** (`st2DivHTML`, `st2Echelle` : l'horloge) en barres pleines aux coins de 4 px
(1,5 px contre le zéro), **ni cercle d'or sur la meilleure colonne, ni cercle rouge sur la pire** (son jour en gras blanc), rien
pour une colonne vide, aujourd'hui à peine éclairé ; l'horloge : la règle d'arrêt en trait gris plein `#8E8E93` et pastille grise ;
les lignes divergentes en demi-pistes opaques autour du centre (`.st2-dv-p` > `.cg` les pertes, `.cd` les gains ; une ligne
« trop peu » en gris `#636366`) ; long / short (et dans / hors horaires) en gris neutres (`#AEAEB2` / `#636366` : ni un gain ni
une perte) ; les durées et la règle de constance en capsules pleines sur des pistes `#2C2C2E` (la règle de la firme en repère
orange). **Tes comptes** : **anneaux d'Activité** (`st2AnneauHTML` → `apAnneau` : réussis en vert, cramés en rouge, le taux au
centre en blanc ; sans compte terminé, la piste seule et « N en cours » ; sans compte, « Aucun … ») ; la durée de vie en piste de
8 px, la plage des comptes tombés en capsule rouge pleine (6 % au moins), une encoche à la médiane ; « où tombe un challenge » en
piste d'Apple neutre (`apProg`, `.st2-pos-pg`) ; les firmes : validés `#248A3D` / payés `#30D158` / cramés `#FF453A` / en cours
`#636366`. « Partager » (Ta semaine) est une capsule de verre. Page vierge : le fantôme en gris. Les règles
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


### La nouvelle ordonnance (refonte, étape 2 — 31 octobre 2026)

L'ordre du cahier (§2.0), sans les rangs repliés (étape 3), les mots écrits directement à ceux du cahier pour ce qui est créé ou
déplacé. Les classes nouvelles ne sont émises que par « Mes trades » (`st2-tete-d`, `st2-dk2`, `st2-dk-a`, `st2-s-mot.bas`,
`st2-poche`, `st2-ve-r`, `st2-hsem`, `st2-hpt`, `st2-hleg-c|p|b|pt`, `st2-se-k2`, `st2-rg-l`, `st2-pc-…`, `st2-iss-per`, `st2-pf2-…`,
`st2-eqm…`, `st2-fr-bp`) : `swstats.mjs` passe sans retouche, le Swing ne change pas.
- **L'en-tête et la barre** (`st2BarreHTML`) : à l'ordinateur, `header.st2-tete.st2-tete-d` (le titre, « Mes trades · Le marché »,
  « Réel · Démo » à droite ; il ne colle pas) et `div.st2-dock.st2-dk2` (rangée A `.st2-dk-a` : la période et « Un mois » ; rangée B :
  le sommaire ; 104 px collée). Au téléphone, l'en-tête d'avant (sans « À jour ») et le dock à deux rails (l'étape 7 le refait).
  **« À jour » n'est plus** : « Recalculé à chaque saisie · heures de Paris » dans la bulle de la couverture.
- **Le pupitre** : « P&L de trading · 30 derniers jours », l'écart et sa valeur d'avant ; le verdict et **« Dans ta poche »**
  (`button.st2-poche[data-aller="st2-argent"]`, `st2Arg(D).net` ; ni en Démo, ni sans comptabilité, ni sans payout ni dépense sur
  la période) côte à côte (`.st2-ve-r`) ; **le mot géant `.bas`** dans `.st2-s-c`, en bas de la colonne de gauche, coupé par le bord
  (sa taille suit `--n`, son nombre de lettres ; caché au téléphone et dans un pupitre d'une colonne) ; **la plus grosse baisse
  marquée sur la courbe** (`st2SalleCourbeHTML` : jour par jour, celle de `st2Recul` ; par semaine ou par mois, celle de la courbe
  dessinée ; `D._recM`) et sa légende ; la légende « Les 30 derniers jours, cumulés ».
- **La carte** (voir plus haut) : `st2RubVerdict(D,'carte')` (les semaines), les chiffres de Résultat, le total des semaines en
  boutons, « Par jour de la semaine », les bornes de la légende, **Ta semaine** (`#st2-semaine`, `st2SemaineBloc` : `st2SemListe` —
  les lundis des semaines de la période qui ont une séance —, `st2SemLundi` — la dernière par défaut, ou celle choisie, `ST2_SEM`,
  tant que la période ne change pas —, `st2Sem(±1)`, `st2SemChoisir(lundi)` ; elle pose **`rapSem`** (`st2SemDec`), que lit
  `rapPartager` ; « Partager » ni en Démo ; plus de barres jour par jour ni de « Cette semaine ») et **Ta régularité**
  (`st2ReguBloc` : « La moitié de tes jours finit entre … », la médiane en mots, les séries, la concentration ; plus de bande).
  En clair, le total de la semaine montrée est une capsule `#E5E5EA` (`clair.css` : sur le gris 4, son vert tombait à 2,9:1).
- **Tes comptes** (après la carte) : **un par un** (`st2ParCompteBloc`, `#st2-b-parcompte` : les comptes de `D.F` — les séances de
  `st2SeanceCompte`, leur somme = le pupitre —, par phase puis par P&L, huit puis « Voir les N autres comptes », `ST2.cptTout` ;
  « Fiche » → `st2Fiche` : `applyPhase(jdSectionDe(a))`, `openAccountPage`) ; **ce que deviennent tes comptes** (`st2IssuesBloc` :
  une période sans compte terminé lit `D.Fall` — la pastille « Depuis le début », la ligne de la période `.st2-iss-per`) **et ta
  perte max du jour**, côte à côte ; **par prop firm** (`st2FirmesBloc`, deux colonnes : le P&L de trading de `D.F.firmes` et
  l'argent réel de `st2Arg(D).firmes` réunis par `firmGroupOf` — une firme qui n'a que de l'argent a sa ligne — ; le seul bloc par
  firme de la page ; en Démo, `st2FirmesDemoBloc`) ; la constance ; la durée de vie et par taille.
- **Argent réel** : voir plus haut (`staCorpsSt2`, `staVerdictSt2`, la courbe recalée ; « Jour après jour » plus basse à côté de
  « Où va ton argent »).
- **Edge** : `st2EquationBloc(D)` (plus de `mode` ni de jauges : « 35 % de trades gagnants × gain moyen $25.73 » (+$9.13) − « 65 %
  de trades perdants × perte moyenne $26.72 » (−$17.24) = −$8.11 par trade ; l'apport perdant se déduit des deux autres tels qu'ils
  s'affichent ; en colonne sous 861 px) ; ses leviers en conclusion (« Pour ne plus perdre : 51 % de trades gagnants avec ces
  montants, ou un gain moyen de $48.60 avec 35 % de gagnants. » ; un edge positif : « Ta marge : N points au-dessus des X % qu'il
  te faut. ») ; le ratio et le levier qui a bougé dans la bulle. **Du brut au net** : le meilleur et le pire trade en vue
  (`dl.st2-fr-bp`) ; « Tes trades en chiffres » : jours tradés, contrats, contrats par trade, durée, séries, la dispersion de tes
  trades et ce qui fait tes gains. La chaîne tient sur une ligne dès 1 181 px.
- **Horaires** sans « Les jours de la semaine » ; **Erreurs** sans la perte max du jour. Les constats repointés (cahier §5.4).
- Retirés (après `Grep`) : `st2RubGain`, `st2CourbeBloc`, `st2CumulHTML`, `st2BarresHTML`, `st2Viseurs`, `st2Equity`,
  `st2ReculBloc`, `st2JoursBloc`, `st2EdgeMode`, `st2Pas` (et `ST2.pas`, `ST2.edge`). `st2JaugeHTML` reste (le Swing). Leur CSS
  aussi (22 classes qu'aucun module n'émet plus : le recul `st2-uw…`, la bande de régularité `st2-rg-z|q|m|0|ax`, l'ancienne
  semaine `st2-se`, `st2-se-t|c|gr`, `st2-se7`, les jalons `st2-jal`, `st2-jals`, `st2-k-pips`, `st2-rp`, `st2-rub-pied`, `st2-hpv`,
  `st2-part-w`, `st2-co-gh`) ; les variables `--st2-rp` et `--st2-rg` restent.
- Tests : `stats2.mjs` (l'ordre unique, le registre des ids retirés, le sommaire de sept parties, le pupitre complété, la carte et
  Ta semaine — `rapSem`, ‹ ›, le total d'une semaine au clic et au clavier —, Tes comptes, les contrôles 1, 5 et 6 à l'écran, la
  ligne `MESURE` partie par partie et pour la page), `argent.mjs`, `demostats.mjs`.

### Les trois niveaux : les rangs repliés et les vides (refonte, étape 3 — 31 octobre 2026)

En vue, ce qu'on regarde chaque jour (l'essentiel, le coach) et chaque semaine (la carte, tes comptes, ton argent réel) ; le
« Pourquoi ? » garde sa question et sa réponse en vue, sa preuve se déplie d'un geste. Les classes sont propres à `#st2`
(`st2-repli`, `st2-rg-*`, `st2-rgs`, `st2-pq-s`, `st2-vides`, `st2-duo-rg`) : le Swing (`swsBlocHTML`) n'a aucun rang.
- **Le rang replié** (`st2BlocHTML({…, replie:true})` → `st2RangHTML`) : `article.st2-bloc.st2-repli` garde son id ; `div.st2-bl-h` >
  `h3 > button.st2-rg-b[data-rang]` (l'icône, le titre, le chevron `.st2-rg-ch` ; `aria-expanded`, `aria-controls` vers `#<id>-c`) ;
  **à côté du bouton, jamais dedans**, le ⓘ (`span.st2-tt-t.st2-pq-s`, `role=img`, « … : explication », la bulle de `lecX` ;
  `st2Pq`, `info_circle`, `#8E8E93`) et la pastille d'échantillon ; **la réponse** `p.st2-lec`, enfant direct, en vue (140 caractères
  au plus : les deux moyennes comparées passent dans la bulle du ⓘ et dans `.st2-sr`) ; le corps `div.st2-rg-c` (`hidden` fermé, il
  reste dans la page : rien n'est perdu ; `o.droite` et le détail y vont, sans second repli, `.st2-rg-det`). Fermé par défaut ;
  ouvert, gardé dans `ST2.det` sous **l'id entier** (`'st2-b-nb'` ; les détails gardent leurs clés courtes), donc après
  `renderStats`, `st2BlocMaj` et `st2RubMaj`. `st2RangBascule(id)` : le bouton (souris, Entrée, Espace) ou un clic n'importe où sur
  le rang fermé (hors du ⓘ, de la pastille et de ce qui se clique) ; `st2RangOuvrir(id)` : **« Voir la preuve »** (`st2Flash`)
  ouvre le rang visé avant d'y descendre et de l'allumer. Le bouton s'étend sur la rangée de l'en-tête (`::after`) sous le ⓘ et
  la pastille ; fermé, le rang s'éclaire au survol ; ouvert à la main, son corps paraît en fondu (rien en mouvement réduit). Le
  focus revient au bouton après un rendu (`st2FocusCle`, `data-rang`).
- **Deux par rangée dès 1 100 px** (`st2RangsHTML` → `.st2-rgs`, une colonne en dessous ; même hauteur par rangée tant qu'aucun
  n'est ouvert, `:has(>.ouv)`) ; un rang ouvert reste dans sa colonne (`container: st2rg` : les deux listes de « Combien de trades
  par séance ? » passent l'une sous l'autre). Horaires : les jours d'annonce à côté de tes horaires (`.st2-duo.st2-duo-rg`, alignés
  en haut ; une colonne sous 1 100 px). Au doigt, le bouton et le ⓘ font 40 px ; au téléphone, le rang fait 56 px au moins et sa
  réponse (13 px) tient en deux lignes à 390 px (à 360, « Jour après jour » en prend trois).
- **Les rangs** : la carte — Ta régularité ; Comptes — la règle de constance (**en vue** seulement si un compte en cours est
  au-dessus de sa règle ou à moins de 5 points, `st2ConstAlerte` : « Apex 50K : ton meilleur jour pèse 27 % de ton gain (règle
  Apex : 30 %). » ; repliée : « Aucun compte en cours au-dessus de sa règle. »),
  combien de temps tient un compte, par taille ; Argent réel — jour après jour, où va ton argent (`staCorpsSt2` ; la courbe à
  184 px dans sa colonne) ; Horaires — les jours d'annonce ; Erreurs — les sept lectures (nombre de trades, après une perte,
  durées, taille, règles tenues, note, plusieurs comptes).
- **Les lectures vides** (cahier §9.1) ne se dessinent plus : le bloc rend `st2Vide(V, nom, pourquoi, geste)` dans la liste `V` de sa
  partie, et la partie finit par **une ligne grise** (`st2VidesHTML(V)` → `.st2-vides`) : « Pas encore de lecture : la règle de
  constance (aucun gain à juger), combien de temps tient un compte (aucun compte tombé), tes comptes par taille (une seule
  taille). » ; un geste y reste (« Régler mes horaires », « Ouvrir la Discipline »). Vides : la régularité (moins de 5 jours),
  la perte max du jour (aucune réglée, ou aucune séance sur un compte qui en a une ; « Ce que deviennent tes comptes » prend alors
  la largeur), la constance (aucun gain à juger, aucun compte en cours), la durée de vie (aucun compte tombé), par taille (aucune
  ou une seule), tes horaires de la Discipline (aucun réglé), les jours d'annonce (aucun sur la période), après une perte (ni
  trade ni lendemain), tes règles (moins de 3 bilans du soir), ta note (moins de 5 séances notées), plusieurs comptes (jamais
  deux le même jour, s'il y en a plusieurs ; sinon rien), où va ton argent (aucune dépense).
- **Plus serré** pour tenir la page : **Ta semaine** en bande à l'ordinateur (l'en-tête en `display:contents` dans la grille du
  bloc : son nom, « Semaine du … », ‹ › et « Partager » sur une ligne, ses trois chiffres dessous ; sans carte autour) ; le
  classement des erreurs, la valeur et son unité à droite des deux rangées (`"n c v" "n b v"`) ; les lignes de « un par un » à
  46 px ; la plaque de la carte sans la marge de sa grille (`section.st2-carte`). `.st2-grille` n'est plus.
- **Mesure** (données de `stats2.mjs`, rangs fermés) : à 1 440, la page passe de 8 785 à 6 940 px, 13 blocs ouverts, 12 graphiques
  en vue, 7 845 caractères (9 993) ; au téléphone, 11 105 px à 390. Le cahier vise 6 500 à 1 440 à la fin de la refonte.
- Tests : `stats2.mjs` (`RANGS`, `VIDES`, `__ouvrir(id, ferme)` qui ouvre les rangs de la partie, `__fermer()` ; chaque rang — son
  bouton, sa réponse en vue, son corps caché, rien de focusable dans le bouton, son ⓘ à côté —, deux par rangée, le clic, le
  clavier, l'état gardé, « Voir la preuve » qui ouvre et allume, aucun texte de bloc vide, la ligne grise ; la bulle d'un titre lue
  par `:scope>.st2-bl-h .st2-tt-t` ; `MESURE` avec `ouverts` et `graphiques` : 7 000 px, 16 blocs ouverts et 18 graphiques au plus
  à 1 440), `argent.mjs` (les deux rangs ; la courbe ouverte avant son viseur), `apple.mjs`, `vert.mjs` et `coins.mjs` (l'état
  « stats rangs » : tous les rangs ouverts), `clair.mjs` (« stats-rangs »).
