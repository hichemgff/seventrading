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
  marché », le marché, la période ; puis **le sommaire** `STM_SOMM`, `.stm-nav`, **ses onze noms courts partout** — Bilan · Stratégie
  · Mois · Jours · Nature · Mouvement · Gaps · Heures · Séries · Records · Comparer —, le nom long dans le libellé accessible : ils
  tiennent à 1 440 ; un clic mène à sa partie, `stmAller`, qui **la déplie d'abord** ; le pouce suit la lecture, `stmSuivre`,
  `STM.lock` sur `performance.now()`) ; dix parties, et « Pour ta stratégie » juste après le bilan (voir « Le marché, lu pour ta
  stratégie ») (`stmSecHTML(id, kick, ico, titre, rep, corps, o)` : un petit titre, la question, **la réponse en une phrase**, puis
  des blocs `.stm-bl` qui commencent par leur conclusion `.stm-lec`), chacune paraît au défilement (`.stm-rv`). **Trois niveaux,
  comme « Mes trades »** (la refonte du 31 octobre 2026, voir plus bas) : restent ouverts le bilan, « Pour ta stratégie », les mois
  et la nature des séances (la demande du 25 octobre) ; **les sept autres se replient** (`STM_REPLIE`, `o.replie`) :
  1. **Le bilan** (`stmSalleHTML`, le pupitre `.stm-salle` et le sigle en mot géant, le seul de la page) : le dernier cours et sa
     variation, **la performance de la période en grand** et par an (`cagr`), « du … au … · N séances » ; **le cours** sur la période
     (`stmCourbeHTML` : en échelle logarithmique, dite dans la bulle du ⓘ de « Le cours » ; trait plein vert ou rouge selon la
     période, le viseur et sa bulle au survol, les années en bas) et **« Sous son plus haut · −76 % au pire »** dessous (l'écart au
     plus haut, en rouge plein) ; six chiffres : volatilité (« l'agitation du prix, sur un an », soulignée : sa définition et sa
     fiche), plus forte baisse (et le jour où le plus haut a été repris), séances en hausse (l'anneau d'Activité), mouvement d'une
     séance (« du plus haut au plus bas · ≈ 437 pts »), sous son plus haut historique, meilleure · pire année.
  2. **Les mois** (ouverte) : **la carte des mois** (`stmMoisHTML`, la carte thermique année × mois, chaque case la performance du mois
     — quatre paliers de vert, quatre de rouge, l'orange à l'équilibre, leurs seuils dans la bulle du ⓘ —, la colonne de l'année, le
     mois en cours cerclé ; une bulle par case, les flèches d'une case à l'autre `stmGrilleTouche`, `role=grid` ; la plus récente en
     haut ; au-delà de 30 années, les 30 dernières et « Voir les N années d'avant » `STM.ansTout` ; plus de rangées « Moyenne » ni
     « En hausse » : le bloc d'après les dessine, et sa conclusion dit le mois moyen et la part de mois en hausse) ; **chaque mois en
     moyenne** (barres pleines autour de zéro, les années en hausse ; « un mois de … sur deux fait mieux que … » dans la bulle) ;
     **les mois compliqués** (ceux qui baissent le plus souvent ou le plus fort, `stmCompliques` ; en vue leur moyenne et leurs
     années en hausse, l'étiquette « plus agité » ou « plus de retracements ») et **les plus porteurs** ; **novembre → avril ou mai →
     octobre** (`stmSemestres`), replié dans la partie, sa réponse en vue (l'adage « Sell in May » dans la bulle).
  3. **Les jours** (repliée) : **les jours particuliers** (`stmSpeciaux` : premier et dernier jour du mois, « le 3e vendredi du mois
     (échéance des options) », « les 3es vendredis de mars, juin, septembre et décembre » — les quatre sorcières, dans leur bulle —,
     la veille et le lendemain d'un jour férié — face à une séance ordinaire : « plus haut / plus bas / comme d'habitude ») et **les
     jours de la semaine** (performance moyenne, part en hausse, mouvement).
  4. **La nature des séances** (`stmNature`, ouverte) : **directionnelle** (le corps — ouverture → clôture — fait au moins 60 % du
     chemin de la séance, `STM_DIR`), **de retracement** (au plus 30 %, `STM_RET` : allée loin, revenue près de son ouverture — en
     orange), **mixte** entre les deux — les mots de l'utilisateur, soulignés ; la réponse en mots (« près d'une séance sur deux est
     directionnelle », `stmSur` : les parts exactes sont juste dessous) ; la barre des parts (haussières en vert, baissières en rouge,
     mixtes en gris, retracement en orange) et, dessous, les trois sortes, leur part et leur étiquette (« va dans un sens et y
     reste » · « entre les deux » · « part loin puis revient près de son ouverture » ; la règle du corps dans les bulles) ; puis
     **cinq lectures repliées dans la partie**, chacune sa conclusion en vue : **où se pose la clôture** (cinq parts du mouvement) ;
     **ce qu'une séance rend** ; **et le lendemain ?** (la matrice ; en vue, l'écart le plus net face à d'habitude) ; **les séances qui
     se resserrent** (« dans les limites de la veille », « plus large que la veille des deux côtés », « après la séance la plus calme
     des 7 dernières ») ; **année par année**.
  5. **Le mouvement d'une séance** (`stmAmplitude`, repliée, « Combien bouge une séance ? », id `ampl`) : la répartition des séances
     (en %, et en unités du marché ; « une séance sur deux » plutôt que la médiane), **aujourd'hui face au passé**, les séances qui
     bougent (au-delà des seuils `ech`), année par année.
  6. **Les gaps** (`stmGaps`, repliée, seulement les marchés qui ont une vraie séance d'ouverture — les indices américains et
     européens ; pas l'or, le pétrole, l'euro ni le bitcoin) : leur taille, **refermés, selon leur taille**, dans la séance (« gap »
     souligné dans la réponse : « le prix revient au niveau de la veille »).
  7. **Les heures** (`stmHeures`, repliée, sur les bougies d'une heure des deux dernières années, **lues à l'ouverture de la partie**,
     `stmChargerHH` ; « Pour ta stratégie » garde ses lectures, `stsCharger`, et les partage) : **heure par heure** (mouvement, mouvement
     moyen, part en hausse ; l'heure du plus haut et du plus bas de la séance) et **la première heure** face à toute la séance ; la
     séance de la place (Wall Street : 7 tranches depuis 9:30 à New York, changements d'heure suivis ; Francfort et Paris : 9
     tranches ; le reste en heures de Paris).
  8. **Séries et réactions** (`stmSeries`, repliée) : **après une série** de séances en hausse ou en baisse, **après une grosse séance**.
  9. **Les records** (`stmRecords`, repliée, « Quels ont été les extrêmes ? ») : les meilleures et les pires séances, semaines, mois et
     années, **les plus fortes baisses** (du plus haut au plus bas, le temps de la reprise).
  10. **Comparer les marchés** (`stmComparerHTML`, repliée ; les dix lus trois à la fois quand la partie approche, pour sa réponse,
      `stmComparerCharger`) : **les dix marchés** dans un tableau de **neuf colonnes** trié d'un clic sur un titre (`STM_COLS` : sur la
      période, par an, volatilité, plus forte baisse, séances en hausse, mouvement moyen, directionnelles, retracement ; le meilleur et
      le pire mois dans la bulle de la ligne ; un clic sur un marché l'ouvre ; entier à 1 440, il défile dans son cadre au téléphone)
      et **qui bouge avec qui**, replié (la corrélation des variations quotidiennes, `stmCorr`, une case grise d'autant plus claire que
      le lien est fort ; en vue, la paire la plus liée — ou « aucune paire ne bouge vraiment ensemble » sous 0,15 — et la légende « 1 :
      ensemble · 0 : sans lien · −1 : à l'inverse » ; sa fiche `correlation` au ⓘ).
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
  `#stm-tt` : survol, clavier, toucher ; un élément qui a sa bulle porte `data-lx="non"` : pas de souligné du dictionnaire au survol
  par-dessus). Au téléphone : les cibles de 40 px, les tableaux qui défilent dans leur cadre. **En clair** (`clair.css`) : les
  paliers de la carte des mois comme ceux de la carte des séances, les sélecteurs au pouce blanc. Rien en mouvement réduit.
- Tests : `marche.mjs` (1440 900, 390 844 ; les séances fabriquées de `marchefab.mjs` — une marche au hasard à graine fixe pour chaque
  marché, au format exact de `api/serie.js`, et les bougies d'une heure du Nasdaq 100 sur deux ans, celles d'un future par
  `fabFutur` —, le moteur recalculé à part, le sélecteur, chaque partie, les périodes, la carte des mois au clavier, la liste des
  marchés, Comparer et son tri, une source muette et « Réessayer », jamais un conseil ni une source nommée, rien de natif ni qui
  déborde, le mode Swing ; et la refonte du 31 octobre, voir plus bas) ; `apple.mjs` / `vert.mjs` (états « stats marché » — il
  déplie toutes les parties et leurs lectures, `STM.ouv` —, « stats marché or », « stats marché comparer ») et `clair.mjs` (la page
  en clair ; « Les heures » et « Comparer » ouvertes par `stmAller`).
- **À valider avec l'utilisateur** : les seuils d'une séance directionnelle (60 %) et de retracement (30 %), les dix marchés et leurs
  seuils de « séance qui bouge », 10 ans par défaut, les jours particuliers retenus, la corrélation en cases grises.

### La refonte du 31 octobre 2026 (étape 8 du cahier des Statistiques : « la même méthode, plus courte, avec les mots de l'utilisateur »)

Demande de l'utilisateur, pour toute la section Statistiques : « plus digeste, plus intuitive et plus compréhensible […]
compréhensive pour tout le monde et exceptionnelle ». Le moteur (`marche-moteur.js`) ne change pas ; aucune fonction Vercel.
- **Trois niveaux** : en vue la question et la réponse de chaque partie ; le corps d'une partie repliée **ne se dessine pas** tant
  qu'elle est fermée. `stmSecHTML(…, o)` avec `o.replie` : l'en-tête (`.stm-rp-h`, `data-lx="non"`) porte un **bouton** (`.stm-rp-b` :
  le petit titre, la question, le chevron ; `aria-expanded`, `aria-controls` vers `.stm-rp-c`) qui s'étend à toute la rangée par un
  `::after` ; **la réponse reste hors du bouton** (`p.stm-rep.stm-rp-r`). Les lectures repliées **dans** une partie (`stmRangHTML(id,
  titre, lec, corps(), o)` : `mois-sem`, `nature-clv`, `nature-rend`, `nature-lend`, `nature-ser`, `nature-ans`, `comparer-co`) : une
  liste groupée d'Apple (`.stm-rgl` > `.stm-rg2`), le titre en bouton, son ⓘ à côté (`stmPqSeul`, jamais dedans), sa conclusion en vue
  (`.stm-lec`), le corps dessiné seulement déplié. `stmBascule(id, on)` ouvre ou ferme (le bouton reste à sa place à l'écran, le
  focus y revient, la partie est redessinée par `stmSectionMaj`, qui sait maintenant dessiner chaque partie : `stmSecF`) ; **l'état est
  gardé** (`STM.ouv`, dans `jd-stm`) ; `stmAller` déplie la partie visée avant d'y descendre (le focus va à sa question).
- **La page tient** (§10.6, données de `stats2.mjs`, parties fermées) : 5 441 px à 1 440 (12 123 avant), 7 894 au téléphone (17 675),
  6 734 caractères et 377 chiffres en vue (15 256 et 1 017), la plus longue bulle 193 caractères (280 au plus), aucun texte sous
  11 px. Une conclusion ne
  redit plus un chiffre posé juste dessous (la nature, les retours de « Pour ta stratégie »).
- **Les deux signes** (le dessin de « Mes trades », §4.4) : le **souligné en pointillés** `.stm-def` = une définition (`STM_DEF` :
  directionnelle, mixte, retracement, volatilité, gap, échéance des options, quatre sorcières, range ; `stmDef` pour un terme
  autonome — focusable, `role=button`, `aria-label` « … : définition » — ; `stmDefL` pour le libellé d'un élément qui a déjà sa
  bulle, sa bulle devient la définition puis la lecture, `stmDefTip`) ; le **ⓘ** `.stm-pq` (`info_circle`, gris `#8E8E93`, 15 px) =
  une explication, posé dans le titre qui porte la bulle (`stmTitre` → `.stm-tt-t`). Ce que disaient les lignes `.stm-lec` qui
  expliquaient (comment lire, comment c'est compté) est passé dans la bulle du ⓘ.
- **La bulle** (`stmBrancher`) : plus de minuterie au doigt ; toucher ailleurs (même hors de la page), défiler ou Échap la ferme. Un
  terme qui a sa fiche (`data-fiche`, l'id de `lexique.js` : `retracement`, `gap`, `volatilite`, `opex`, `triple-witching`,
  `range`, `correlation`) l'ouvre au clic de la souris, au **second toucher** (« Touche encore : sa fiche du dictionnaire ») et à
  Entrée (`dicoOuvrir(id, el)`). Au téléphone, 14 px, `min(320 px, écran − 32 px)`.
- **Les mots** (§10.3) : « Le cours » (l'échelle dans sa bulle), « Sous son plus haut · … au pire », « Volatilité » + « l'agitation du
  prix, sur un an », « Mouvement d'une séance » + « du plus haut au plus bas · ≈ … pts », « Sous son plus haut historique », « Combien
  bouge une séance ? » et « mouvement » partout pour l'amplitude, les sortes de séances gardées (les mots de l'utilisateur) avec leurs
  étiquettes, « Dans les limites de la veille · Plus large que la veille des deux côtés · Après la séance la plus calme des 7
  dernières », « le 3e vendredi du mois (échéance des options) », « refermé » pour un gap, « l'heure » pour une bougie d'une heure,
  « un … sur deux » pour une médiane, « Qui bouge avec qui ». Jamais en vue : échelle log, sous l'eau, amplitude, incluses,
  englobantes, NR7, quatre sorcières, comblé, bougie, médiane, Sell in May, corrélation, ta fenêtre, ta base, (Net).
- **Au téléphone** (≤ 640 px, la forme de « Mes trades », classes `stm-` : `#stm` n'est pas recopié pour le Swing) : l'en-tête
  `.stm-tete` (le titre, « Mes trades · Le marché » et le marché — « NQ Nasdaq 100 ▾ » — sur toute la largeur) défile avec la page ;
  **une seule rangée collée** `.stm-dk2` (56 px avec ses marges) : `.stm-dk-somm` (la partie lue ▾ : **la feuille du sommaire**, chaque
  partie, sa réponse courte `STM.court`, une coche) et `.stm-dk-per` (la période ▾ : **la feuille des périodes**, celles qu'éteint un
  historique plus court) — des listes maison `.jd-cf-pop` au bas de l'écran (`stmPopOuvrir(btn, 'somm' | 'per' | 'marches')`,
  `stmPopChoix`). Elle **s'efface quand on lit vers le bas** (8 px au-delà de 200 px : `.stm-cache`, `stmDockSuivre`), revient dès
  qu'on remonte, en haut de page, quand une feuille est ouverte et quand le sommaire mène à une partie (elle reste visible pendant
  tout le défilement doux, `STM.navY` ; `stmDockBas` ne la compte plus cachée) ; elle reste en mouvement réduit. La tuile d'icône des parties s'efface (la réponse prend la largeur) ; aucun texte
  sous 11 px.
- Test : `marche.mjs` — les onze noms courts dans la barre à 1 440 (le nom long dans le libellé), les parties repliées par défaut et
  leur réponse en vue hors du bouton, les lectures repliées dans les mois et la nature, le sommaire qui déplie et descend, un clic
  qui replie (le bouton reste en place) et Entrée qui déplie, les heures de l'or lues seulement à l'ouverture de leur partie,
  Comparer en neuf colonnes entier à 1 440, le meilleur et le pire mois dans la bulle de la ligne, « Qui bouge avec qui » replié avec
  sa légende, toutes les parties dépliées sans aucun mot retiré en vue, « directionnelle » et « retracement » soulignés, le ⓘ, la
  bulle encore ouverte au doigt après 5,2 s puis la fiche au second toucher (espion sur `dicoOuvrir`), au clavier Entrée → fiche,
  aucune bulle de plus de 280 caractères ; au téléphone, l'en-tête, la rangée collée (≤ 56 px) qui s'efface et revient, les deux
  feuilles, le sommaire depuis la rangée effacée.
- **Étape 10 (la fin de la refonte)** : le commentaire du bloc du téléphone de `marche-page.css` est passé **dans** son `@media` —
  précédé d'un commentaire, le bloc était lu comme une seule règle par `clair.py` : les fonds de la rangée collée (`.stm-dk-b`), son
  chevron et l'anneau du focus n'avaient pas de jumelle en clair, et une règle fantôme donnait leur gris aux titres repliés
  (`.stm-rg2-t`) ; ce gris est maintenant écrit dans le bloc : le sombre ne change pas d'un pixel. `apple.mjs` ne relève plus le mot
  géant du bilan (`.stm-s-mot`, celui du pupitre) comme filigrane. Les mesures du §10.6 restent celles de l'étape 8 (5 441 / 7 894 px).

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
