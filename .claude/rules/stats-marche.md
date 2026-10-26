---
paths:
  - "outils/stats/marche-*"
  - "outils/stats/argent.*"
  - "outils/tests/marche.mjs"
  - "outils/tests/marchefab.mjs"
  - "outils/tests/marchestrat.mjs"
  - "outils/tests/stats2.mjs"
---
# Le marché, dans les Statistiques et pour ta stratégie

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Le marché, dans les Statistiques (`outils/stats/marche-moteur.js`, `marche-page.js`, `marche-page.css`)

Demande de l'utilisateur (25 octobre 2026) : « rajouter une partie à l'intérieur des statistiques, des statistiques de marché sur le
Nasdaq, le S&P 500, le Dow Jones, l'or… dans le temps, depuis 1 an, 2 ans, 5 ans, 10 ans, 20 ans : comment il s'est comporté, les
mois compliqués ou pas, les jours qui sont directionnels ou qui ont du retracement et bien d'autres choses ; fais-moi quelque chose
d'exceptionnel ». Déployé directement. **Une lecture du passé, jamais une prévision ni un conseil** (le pied de la page le dit ; aucun
« acheter », « vendre », « tu devrais »). Aucune source n'est nommée à l'écran.
- **L'entrée** : en tête des Statistiques, à côté du titre, le sélecteur segmenté **« Mes trades · Le marché »** (« Mes positions ·
  Le marché » en mode Swing ; `stmVueSegHTML`, `.stm-vue`, `role=radiogroup`, ← → Début Fin) — posé par `stats.js` et `sw-stats.js`,
  aussi sur leurs pages vierges (le marché se lit sans un trade). `stmVue('marche' | 'trades')` : « Le marché » prend la place de la
  page (l'hôte `#stm`, posé après `#st2` et `#sws`, qui se cachent sans être détruits) ; le choix, le marché et la période sont gardés
  (`localStorage` `jd-stm`). Seulement dans le nouveau design.
- **Les dix marchés** (`STM_INSTR`, `stmInstr`) : Nasdaq 100 (`^NDX`), S&P 500, Dow Jones, Russell 2000 (les indices de la séance de
  Wall Street), l'or (`GC=F`) et le pétrole WTI (`CL=F`), le DAX et le CAC 40 (leur séance de 9:00 à 17:30), le bitcoin (sept jours
  sur sept) et l'euro face au dollar (`6E=F`) ; chacun sa séance (`sess` : `us`, `eu`, `24`, `7j` — pas de gap d'ouverture pour ce
  qui traite presque 24 h sur 24), son unité de mouvement (points, dollars, pips : `stmMv`) et ses seuils de « séance qui bouge »
  (`ech`). Le marché se choisit dans **la liste** de la barre (`stmPopOuvrir`, `#stm-pop`, `role=listbox`, rangée par groupes
  `STM_GROUPES` — indices américains, Europe, matières premières, devises et crypto ; flèches, Entrée, Échap) ou **ses tuiles** en tête
  du bilan (le sigle, le nom, la performance de la période quand son historique est là).
- **Les périodes** (`STM_PER`, sélecteur segmenté) : **1 an · 2 ans · 5 ans · 10 ans** (par défaut) **· 20 ans · 30 ans · Tout** — des
  mois entiers (10 ans = les 120 derniers mois, le mois en cours compris) ; une période plus longue que l'historique du marché est
  éteinte (`stmPerOk` ; l'or et le pétrole commencent en 2000, le bitcoin en 2014) et se lit comme « Tout » (`stmPerEff`).
- **La page** : une seule page qui défile, comme « Mes trades » — la barre collante (`.stm-dock` : le titre, « Mes trades · Le
  marché », le marché, la période ; puis **le sommaire** `STM_SOMM`, `.stm-nav` : un clic mène à sa partie, `stmAller` ; le pouce
  suit la lecture, `stmSuivre`, `STM.lock` sur `performance.now()`) ; dix parties, et « Pour ta stratégie » juste après le bilan (voir « Le marché, lu pour ta stratégie ») (`stmSecHTML` : un petit titre, la question, **la
  réponse en une phrase**, puis des blocs `.stm-bl` qui commencent par leur conclusion `.stm-lec`), chacune paraît au défilement
  (`.stm-rv`) :
  1. **Le bilan** (`stmSalleHTML`, le pupitre `.stm-salle` et le sigle en mot géant, le seul de la page) : le dernier cours et sa
     variation, **la performance de la période en grand** et par an (`cagr`), « du … au … · N séances » ; **le cours** sur la période
     en échelle logarithmique (`stmCourbeHTML` : trait plein vert ou rouge selon la période, le viseur et sa bulle au survol, les
     années en bas) et **sous l'eau** dessous (l'écart au plus haut, en rouge plein) ; six chiffres : volatilité annualisée, plus
     forte baisse (et le jour où le plus haut a été repris), séances en hausse (l'anneau d'Activité), amplitude d'une séance (en % et
     en unités du marché), l'écart au plus haut historique, meilleure · pire année.
  2. **Les mois** : **la carte des mois** (`stmMoisHTML`, la carte thermique année × mois, chaque case la performance du mois — quatre
     paliers de vert, quatre de rouge, l'orange à l'équilibre —, la colonne de l'année, le mois en cours cerclé ; une bulle par case,
     les flèches d'une case à l'autre `stmGrilleTouche`, `role=grid` ; la plus récente en haut ; au-delà de 30 années, les 30
     dernières et « Voir les N années d'avant » `STM.ansTout`) ; **chaque mois en moyenne** (barres pleines autour de zéro, la part de mois en hausse) ; **les mois
     compliqués** (ceux qui baissent le plus souvent ou le plus fort, `stmCompliques`) et **les plus porteurs** ; **novembre → avril
     ou mai → octobre** (`stmSemestres`).
  3. **Les jours** : **les jours particuliers** (`stmSpeciaux` : premier et dernier jour du mois, les échéances d'options du troisième
     vendredi, les « quatre sorcières », la veille et le lendemain d'un jour férié — face à une séance ordinaire) et **les jours de la
     semaine** (performance moyenne, part en hausse, amplitude).
  4. **La nature des séances** (`stmNature`) : **directionnelle** (le corps — ouverture → clôture — fait au moins 60 % du chemin de la
     séance, `STM_DIR`), **de retracement** (au plus 30 %, `STM_RET` : allée loin, revenue près de son ouverture — en orange),
     **mixte** entre les deux ; la barre des parts (haussières en vert, baissières en rouge, mixtes en gris, retracement en orange) ;
     **où se pose la clôture** (cinq tranches de l'amplitude) ; **ce qu'une séance rend** (la part de la montée perdue avant la
     clôture, et de la descente reprise) ; **et le lendemain ?** (la matrice : la sorte de la séance suivante, face à d'habitude) ;
     **les séances qui se resserrent** (incluses, englobantes, après une NR7) ; **année par année**.
  5. **L'amplitude** (`stmAmplitude`) : la répartition des séances (en %, et en unités du marché), **aujourd'hui face au passé**, les
     séances qui bougent (au-delà des seuils `ech`), année par année.
  6. **Les gaps** (`stmGaps`, seulement les marchés qui ont une vraie séance d'ouverture — les indices américains et européens ; pas
     l'or, le pétrole, l'euro ni le bitcoin) : leur taille,
     **comblés, selon leur taille**, dans la séance.
  7. **Les heures** (`stmHeures`, sur les bougies d'une heure des deux dernières années, lues quand on arrive à la partie,
     `stmChargerHH`) : **heure par heure** (amplitude, mouvement moyen, part en hausse ; l'heure du plus haut et du plus bas de la
     séance) et **la première heure** face à toute la séance ; la séance de la place (Wall Street : 7 tranches depuis 9:30 à New
     York, changements d'heure suivis ; Francfort et Paris : 9 tranches ; le reste en heures de Paris).
  8. **Séries et réactions** (`stmSeries`) : **après une série** de séances en hausse ou en baisse, **après une grosse séance**.
  9. **Les records** (`stmRecords`) : les meilleures et les pires séances, semaines, mois et années, **les plus fortes baisses** (du
     plus haut au plus bas, le temps de la reprise).
  10. **Comparer les marchés** (`stmComparerHTML`, lus trois à la fois quand on le demande, `stmComparerCharger`) : **les dix marchés**
      dans un tableau trié d'un clic sur un titre (`STM_COLS` : performance, par an, volatilité, plus forte baisse, en hausse, amplitude,
      directionnelles, retracement ; meilleur · pire mois ; un clic sur un marché l'ouvre) et **qui bouge avec qui** (la corrélation
      des variations quotidiennes, `stmCorr`, une case grise d'autant plus claire que la corrélation est forte).
- **Le moteur** (`marche-moteur.js`, sans page ni réseau) : `stmPrep` (les séances en objets, datées sans `Date` par `stmCivil`),
  `stmPeriode`, `stmCalcul(D, per, I, HH)` → `{P, bilan, mois, jours, nature, ampl, gaps, series, records, speciaux…}`, `stmResume`
  (une ligne de « Comparer ») ; mémorisé par marché et par période (`STM.calc`, `STM.res`, `STM.hcalc`). **Les années sans vraies
  ouvertures ou sans vrais extrêmes** (la source les remplace par la clôture : les indices américains d'avant 2001 ou 2007, l'or
  d'avant 2012) sont écartées de ce qui en a besoin (la nature, l'amplitude, les gaps), et la page le dit.
- **Les données** (`api/serie.js`, aucune nouvelle fonction Vercel) : **`?s=SYM&h=1`** = tout l'historique quotidien, une séance par
  jour de bourse (`{hist:1, d0, j, o, h, l, c}` : `j` = les jours depuis `d0`, des tableaux — quarante ans en quelques centaines de
  kilo-octets ; `enHistorique`), cache 6 h ; **`?s=SYM&hh=1`** = les bougies d'une heure des deux dernières années (`{hh:1, b:[[s, o,
  h, l, c]…]}`), cache 1 h ; `vercel.json` donne 30 s à `api/serie.js`. Lues à la demande (`stmCharger`, `STM.src` : `att`, `D`,
  `err`) et gardées le temps de la visite. **Une source muette** : un message et « Réessayer », le reste de la page tient.
- **Au style d'Apple** : le vert d'un gain, le rouge d'une perte, l'orange de l'équilibre et du retracement, le reste en gris (barres
  et repères neutres `#AEAEB2`, `#636366`) ; des graphiques pleins ; ni liseré ni lueur. Bulles maison (`stmTip`, `data-sm`, une seule
  `#stm-tt` : survol, clavier, toucher). Au téléphone : les noms courts, les cibles de 40 px, les tableaux qui défilent. **En clair**
  (`clair.css`) : les paliers de la carte des mois comme ceux de la carte des séances, les sélecteurs au pouce blanc. Rien en
  mouvement réduit.
- Tests : `marche.mjs` (1440 900, 390 844 ; les séances fabriquées de `marchefab.mjs` — une marche au hasard à graine fixe pour chaque
  marché, au format exact de `api/serie.js`, et les bougies d'une heure du Nasdaq 100 sur deux ans —, le moteur recalculé à part, le
  sélecteur, chaque partie, les périodes, la carte des mois au clavier, la liste des marchés, Comparer et son tri, une source muette
  et « Réessayer », jamais un conseil ni une source nommée, rien de natif ni qui déborde, le mode Swing) ; `apple.mjs` / `vert.mjs`
  (états « stats marché », « stats marché or », « stats marché comparer ») et `clair.mjs` (la page en clair).
- **À valider avec l'utilisateur** : les seuils d'une séance directionnelle (60 %) et de retracement (30 %), les dix marchés et leurs
  seuils de « séance qui bouge », 10 ans par défaut, les jours particuliers retenus, la corrélation en cases grises.

### Le marché, lu pour ta stratégie (`outils/stats/marche-strategie.js` et `marche-strategie.css`, préfixe `sts`)

Demande de l'utilisateur (25 octobre 2026) : « adapter selon la stratégie qu'utilise l'user, qu'il aura au préalable rentrée dans
l'équation du risque qu'on va renommer en « Ma stratégie » : adapter les statistiques de marché — même si on doit garder des
statistiques généralistes bien sûr —, personnalisées selon la stratégie utilisée par l'user ». Déployé directement. **Les dix
parties générales du Marché restent toutes** ; une onzième s'ajoute, **« Pour ta stratégie »** (`#stm-strat`, `STM_SOMM` : juste
après le bilan, « Ta stratégie » au sommaire), qui lit le marché avec ce que le trader a dit dans Ma stratégie — `data.eqProfil`
(sa stratégie, son marché, son contrat, son amplitude de base, ses heures, ses annonces : `eqProfilEff`) et la stratégie elle-même
(`eqStActive` : une des dix de `EQ_STRATS`, ou une des siennes, `data.eqStrategies`). Une lecture du passé, jamais une prévision ni
un conseil d'achat ou de vente ; aucune source nommée à l'écran.
- **Le contexte** (`stsCtx` : `{P, st, M (eqMarche), mk (STS_MK : l'indice ou le future du marché et son future — NQ → ^NDX et
  NQ=F), I, h (eqHeuresNet), amp (la base de Ma stratégie, sinon celle du marché), ann, defaut (pas encore de stratégie), sig}`).
  **Le marché ouvert** : celui de ta stratégie tant que le trader n'en a pas choisi un autre dans la page (`stsMarcheDefaut`,
  `STM.kc` gardé dans `jd-stm` ; `stmChoisir` le pose) ; sur un autre marché, la partie le dit et propose d'y aller (`.sts-autre`,
  « Voir le Nasdaq 100 », `data-stm-k`).
- **En tête** : la stratégie (« Ta stratégie · Contrarien », ou « Stratégie conseillée » tant qu'elle n'est pas réglée), son symbole
  sur sa tuile grise (`STS_STYLE_SF`), ses réglages en pastilles (le marché, ta fenêtre à Paris aujourd'hui — `eqHeuresFen`, la
  bulle dit tes heures —, ta base, les annonces) et **« Ouvrir Ma stratégie »** (« Régler Ma stratégie » sans stratégie,
  `data-stm-act="strat"` → `ouvrirRituel`) ; en refermant Ma stratégie, la partie se relit (`stsApresStrategie`, appelé par
  `eqFermer`). **La réponse** : « Dans ta fenêtre (15:30 → 17:30), le Nasdaq 100 a fait au moins ta base de 60 pts 64 % des jours ;
  après un tel mouvement, le prix en a repris au moins la moitié avant la fin de ta fenêtre 41 % du temps » (`stsRepFam`).
- **Ce que ta stratégie demande au marché** (`stsDemandeHTML`) : ses lectures notées et leur meilleure lecture (`stsMeilleure` :
  `eqStRole`, `eqStOrd`), et combien de jours l'ont offerte — ta base atteinte dans ta fenêtre (deux ans), des retours nets
  (retracement « Net » pour elle) ou des mouvements qui ne reviennent pas (« Aucun »), un marché équilibré ou une tendance qui dure
  (le carnet), des matins de gros chiffre (la news majeure) — en lignes de liste, une piste grise et la part.
- **Ta fenêtre** (`stsFenetres`, `stsFenetre`) : tes tranches de Paris, jour par jour, **les changements d'heure suivis** (`stsFen` :
  `eqHeuresFen` du jour, mémorisé par écart New York − Paris) ; une bougie compte quand la moitié de son heure tombe dans la tranche ;
  un jour de semaine sans les trois quarts de ses bougies n'est pas lu ; douze jours au moins pour dire un chiffre (`STS_MIN`). Quatre
  chiffres (l'amplitude de ta fenêtre, ta base atteinte et sur les 20 derniers jours, la part de l'amplitude du jour qui s'y fait, le
  plus haut ou le plus bas du jour qui s'y forme), **heure par heure** (`.sts-hr` : l'amplitude moyenne de chaque heure de ta fenêtre,
  barres pleines grises, la plus vive plus claire ; rangées par tranche et par place dans la tranche, `parH` — une heure d'été et une
  d'hiver ne font qu'une —, dites à l'heure de Paris d'aujourd'hui, `stsHeureLib`) et **ta base, jour par jour** (`.sts-jr`).
- **Les familles** (`STS_FAM` ; une stratégie à soi : d'après ses lectures, `stsFamilles` — un retracement « Net » pour elle : les
  retours ; « Aucun » : la cassure ; une tendance : la tendance ; la news majeure : les annonces) — un bloc chacune (`stsFamHTML`) :
  - **retour** (Contrarien Minotor, VWAP, Range) : `stsRetour` — une fenêtre d'au moins ta base, son mouvement du premier extrême au
    second, ce que le prix en reprend avant la fin de ta fenêtre et de la journée (moitié ou plus, médiane, quatre tranches en barre de
    parts grises) ;
  - **cassure** (Opening Range Breakout) : `stsCassure` sur la première bougie de ta fenêtre face au reste de la séance — le range
    cassé (par le haut), la sortie qui tient jusqu'à la clôture, le retour dans le range (orange : un retracement), l'autre côté,
    l'extension en tailles du range, sa taille, étroit face à large ;
  - **nuit** (Cassure du range asiatique) : la même lecture sur le range de 00:00 à 09:00 à Paris, cassé après 09:00 ;
  - **tendance** (Pullback) : `stsTendance` — la fenêtre qui avance (60 % de son amplitude d'ouverture à clôture), son repli médian,
    les replis d'un tiers au plus, les séances directionnelles et leur suite ;
  - **balayage** (ICT Silver Bullet) : `stsBalayage` — le plus haut ou le plus bas du jour (depuis minuit à Paris) dépassé dans ta
    fenêtre, puis rejeté à sa fin et à la clôture ;
  - **gap** (Comblement du gap) : `stsGap` sur les bougies de l'indice — comblé dans la première heure, deux heures, la séance, par
    taille (0,1 à 0,3 %, 0,3 à 0,6 %, plus de 0,6 %) ;
  - **moyenne** (Retour à la VWAP) : `stsMoyenne` — faute de volumes, le prix moyen = la moyenne des prix typiques depuis l'ouverture ;
    le retour à lui après la première heure, les passages, la clôture près de lui ;
  - **veille** (Range) : `stsVeille` sur les séances de la période — dans le range de la veille, les faux départs (par le haut, le bas) ;
  - **annonce** (Trading des annonces) : `stsAnnonce` — la bougie de 8 h à New York face aux autres heures de 7 h à 12 h, les matins de
    gros chiffre (deux fois plus agitée), la séance qui continue ou se retourne ;
  - **heures** (Scalping au carnet) : l'heure la plus vive et la plus calme de ta fenêtre.
- **Les heures lues** : les bougies d'une heure des deux dernières années (`api/serie?s=…&hh=1`, aucune nouvelle fonction) — celles de
  **l'indice** (sa séance de Wall Street, une bougie toutes les heures depuis 9 h 30, `STM.hh`) quand ta fenêtre tombe dans sa séance et
  s'y cale au moins aussi bien, sinon celles **du future** (`NQ=F`…, sur l'heure, presque 24 h sur 24, `STM.hf`) — `stsSourceFen` ;
  la nuit, le balayage et la bougie de 8 h lisent le future ; le gap et le prix moyen, l'indice (`stsBesoins`). Lues quand la partie
  paraît (`stsCharger`), une fois par visite ; les calculs gardés tant que la stratégie et les séries ne changent pas (`STM.stc`,
  `stsCalcHeures`). Pendant la lecture, un squelette ; une source muette : « Réessayer » (`data-stm-act="strat-hh"`) ; la note du pied
  dit les bougies lues (« du future NQ » ou « de l'indice »), les jours lus et ta fenêtre telle qu'elle a été lue à Paris (`stsLue`).
- **Dans les parties générales** : « La nature des séances » dit en plus ce que ta stratégie y cherche (`stsNatureMot`) ; **« Les
  heures » éclaire les heures de ta fenêtre** (`stsHeureFen` : la colonne `.stm-hr-c.fen` et sa légende « Ta fenêtre », la bulle
  « Dans ta fenêtre (Ma stratégie). »).
- **Au style d'Apple** : le verre de la page, des tuiles grises au symbole blanc, des pistes et des barres pleines grises (une amplitude
  ou une part de jours n'est ni un gain ni une perte), l'orange d'un retour dans le range, jamais le vert ni le rouge hors d'un gain ou
  d'une perte ; au téléphone, l'action sur toute la largeur, cibles de 40 px.
- Test : `marchestrat.mjs` (1440 900, 390 844 ; les séances de `marchefab.mjs`, dont `fabFutur` — le future presque 24 h sur 24, à
  l'heure de New York, les changements d'heure compris) : chaque calcul refait à part en Node (la fenêtre, les retours, la cassure du
  range d'ouverture, le gap, la fenêtre et le balayage de la Silver Bullet, la bougie de 8 h), le marché ouvert par défaut, la place
  et le sommaire, les pastilles, ce que demande la stratégie, les blocs de chaque famille, les heures dites à Paris, la nature des
  séances, « Les heures » éclairées, les heures de l'indice lues une fois ; une stratégie à soi ; un autre marché et le choix gardé ;
  Ma stratégie ouverte puis refermée (Pullback) ; la stratégie par défaut ; une source muette et « Réessayer » ; jamais un conseil ni
  une source nommée, rien de natif ni qui déborde, cibles de 40 px au téléphone.
- **À valider avec l'utilisateur** : la place de la partie (juste après le bilan) ; le marché de ta stratégie ouvert par défaut ; les
  familles de chaque stratégie de la bibliothèque et celles d'une stratégie à soi ; la première bougie de ta fenêtre comme range
  d'ouverture ; la moitié d'une heure dans la fenêtre pour qu'une bougie compte ; le prix moyen sans volumes ; la bougie de 8 h pour
  les annonces ; douze jours au moins pour un chiffre.
