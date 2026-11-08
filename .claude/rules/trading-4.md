---
paths:
  - "outils/trading/**"
  - "api/{fil,agenda,taux,marche,serie,macro,explique}.js"
  - "outils/tests/mtrade.mjs"
  - "outils/tests/mtaille.mjs"
  - "outils/tests/mtbiblio.mjs"
  - "outils/tests/mtdonnees.mjs"
  - "outils/tests/mtfab.mjs"
  - "outils/tests/mtnews.mjs"
  - "outils/tests/mt-news*.json"
---
# Le Mode Trading : les news expliquées, les red teams (partie 4 sur 4)

Suite de la partie 3 (`trading-3.md`, mêmes chemins) : les deux tours d'une équipe rouge indépendante du 31 octobre 2026 (des titres
neufs, étiquetés avant de passer dans le moteur), et les règles générales qui en sont sorties. Depuis le 31 octobre au soir, le sens
affiché est calibré par la mesure (partie 3, « Le sens calibré et le marché qui tranche ») : ces mesures en sont la raison. Leurs
cas sont depuis dans la batterie de réglage : ils ne mesurent plus rien ; la mesure qui compte est celle du jeu scellé
(`mt-news-scelle.json`, partie 3), jamais utilisé pour régler le moteur.

- **La red team n° 1** (31 octobre 2026) : 80 titres et annonces neufs `RT1-01`–`RT1-80`, étiquetés avant de passer dans le moteur ; 40 paraphrases de ses motifs `RT1-M01`–`M40` ; puis quatre jeux neufs `H5`–`H8` écrits avant de passer dans le moteur. Mesure de départ : 58/80 justes, 7 à l'envers, dont un « Lecture sûre » (« Haven't seen enough inflation progress yet to back another cut » lu « colombe ») ; les paraphrases à 6/40. Corrigé par des règles générales (commit 7cf3ea7) :
  - **La portée d'une négation** (`mtNxPortee`) : la proposition avant le signal, 12 mots au plus. Elle est coupée à la ponctuation, aux conjonctions (`MT_NX_BORNE` : but, if, and, as, after, because, unless, until…) et aux verbes qui supposent le fait acquis (« warned of », « comment on », « say about »).
  - **Les négations s'y comptent** (`mtNxNegs`, `MT_NX_NEG_S`) : impair, le sens change ; pair, il reste (« no reason not to cut », « not opposed », « can't rule out a hike », « don't doubt inflation will stay elevated »).
    - Négateurs : not, no, never, nowhere, nor, neither, les formes en n't (haven't, hasn't…), against, deny, reject, refuse, decline to, fail to, too … to, oppose, object to, discourage, difficult, hard, reluctant, hesitant, premature, limited, unlikely, unwise, unnecessary, unreasonable, doubt, rule out, exclude, dismiss, off the table, out of the question, far from, rather than, instead of, less likely…
    - Ne nient rien : « not only », « wouldn't be surprised » (`MT_NX_NEG0`).
    - « lack of », « insufficient » et « little » ne portent que jusqu'à un « to » (`MT_NX_NEGNP`).
    - « wait too long » devant « to cut » est lu comme favorable aux baisses.
    - « I'd be surprised if we cut » nie (`MT_NX_SURPRIS`).
    - Un « no » qui nie un autre signal s'arrête à sa préposition (« no deal yet on chip tariffs »).
  - **Après le signal**, quand il est le sujet (`mtNxNegsApres`, `MT_NX_AUX`, un complément admis avant le verbe), jusqu'au signal suivant : « rate hikes are off the table », « another cut isn't off the table ».
    - « … is not enough » ne nie rien.
    - Si le prédicat est un signal de l'autre sens, c'est lui qui compte (« a further reduction … is not a foregone conclusion »).
    - Une chance qui recule renverse le signal (`MT_NX_DECLIN`, `MT_NX_PROBA` : « the case for a cut has weakened », « deal hopes fade »).
    - Dans le lexique, « ~ » = un caractère hors négation et ponctuation : « inflation isn't coming down » n'est plus lu « coming down ».
  - **Les reculs en chaîne** (`mtNxLeves`) : comptés en remontant depuis le signal à travers les mots transparents (`MT_NX_TRANSP` : articles, « to », « of », pledge, promise, plan, threat, offer…).
    - Verbes (`MT_NX_LEVE_S`) : halt, lift, end, ease, drop, withdraw, block, back away from, walk back, soften, tone down, abandon, shelve, retract, reverse course on, climb down, pull back, pull out of, walk away from, renege on, break off, call off, terminate, revoke, overturn, wind down, exit…
    - Noms : « reprieve on », « relief from », « suspension of », « lifting of ».
    - Deux reculs s'annulent (« backs away from pledge to halt strikes », « reneges on pledge to lift curbs » : `A.lec.renie`, « Un apaisement promis est abandonné… »).
    - Objets (`MT_NX_LEVE_OBJ`) : aussi threat, warning, ultimatum, closure, licensing, purchases, imports, exports, shipments, sales, deliveries, flows, transit, operations.
    - Négations et reculs se comptent ensemble (« tariffs won't be lifted », « talks didn't collapse »).
    - L'échec d'une négociation : aussi « end without agreement ».
  - **Le « mais » et les conditions**
    - Une clause sans signal après « but » renverse ce qui précède (`MT_NX_FREIN`, `A.lec.frein` : « the bar is high », « we're not there yet », « too early to commit », « not a done deal »).
    - Un signal dans une condition (if, unless, until, once) ne compte que s'il est seul.
    - Un signal débattu (« divided over a December cut ») compte des deux côtés.
    - De deux signaux qui se chevauchent, le plus long l'emporte ; du même sens, il ne compte qu'une fois.
  - **Signaux faibles et axe des taux**
    - Garder les taux, attendre, la patience (`MT_NX_FAIBLE`) cèdent devant un signal net sur les taux (« we can afford to be patient, no need to raise rates » : colombe). Seuls, ils suivent le contexte de la Fed (règle k, `D.faible`).
    - L'axe (`MT_NX_AXE_H` / `MT_NX_AXE_B`, `A.lec.axe`, `mtNxAxe`) choisit le texte et le mécanisme : « une hausse de taux s'éloigne » / « devient possible » (« Hausse de taux moins / plus probable › Rendement à 2 ans ») ; « les baisses de taux s'éloignent ».
    - Sans axe lu, quand le contexte de la Fed est « inflation », on prend l'axe des hausses.
  - **Le lexique de la Fed**
    - Hausses et baisses, en verbes et en noms : raise / hike / tighten / increase rates, rate increase, increase in rates, 25bp hike, quarter-point ; cut / lower / trim / ease further, to cut, cut twice, rate reductions, a December rate reduction, « cuts are possible ».
    - L'inflation qui repart ou ralentit : keeps rising, heating up, isn't coming down, cools, close to 2 %, nowhere near 2 %.
    - Autres tournures : « source of inflationary pressure », « behind the curve on jobs / on inflation », « the fight is (not) over », « neutral rate far below », « temporary price increases », « remove policy restraint », « far too restrictive », « less than one cut », « labor market fragility », « further cuts would not be inflationary ».
    - Les décisions (`MT_NX_DECISION`) : delivers, trims, slashes, opts to keep, votes to hold, stands pat, lifts. Le type se lit dans le verbe ou dans le nom ; « expected quarter-point cut » = attendue.
    - Une décision sans message : « Une baisse soutient d'habitude le Nasdaq… » (`A.lec.msg` quand un message suit).
    - Les paris : « money markets price in ».
  - **Les États-Unis** (`MT_NX_US`) : aussi FOMC, CBP, USTR, Commerce (Dept., Secretary, ou en tête de titre), BIS, Entity List, OFAC, Section 232 / 301, « reciprocal tariffs / duties », la Chambre, le plafond de la dette. Un poids lourd du Nasdaq compte pour les États-Unis.
    - Droits de douane entre deux autres pays : neutres ; lecture probable si un pays est nommé (`MT_NX_AILLEURS`), incertaine sinon.
    - Une enquête commerciale (Section 232 / 301, anti-dumping) : défavorable, « Une enquête commerciale américaine (Section 232), qui précède souvent de nouveaux droits de douane. »
    - Lus aussi : un tribunal qui bloque ou qui maintient (« upholds », « reinstates ») ; « tariff relief », « cut tariffs on autos », « will not be lowered », « raised to 30 % ».
  - **Chine, géopolitique, marché, pétrole**
    - Chine : terres rares (aussi avec trait d'union), licences d'exportation, acheter des produits américains.
    - Reprendre, prolonger, rouvrir (`MT_NX_REPRISE`, commun à la Chine et à la géopolitique) : « resume rare earth shipments », « extend the truce », « reopen Hormuz ».
    - La banque centrale chinoise qui assouplit (PBoC, RRR, LPR) : `A.lec.relance`, plutôt favorable, ampleur faible, « La Chine soutient son économie… », mécanisme « Économie chinoise › Appétit pour le risque ».
    - Géopolitique : fermer un détroit (« shut »).
    - Marché : « worst / best week since », « steepest drop », « weekly loss », « slip », « edge higher » ; « AI trade » n'est pas le commerce.
    - « ahead of Nvidia earnings » n'est pas une nouvelle de Nvidia (`MT_NX_AVANT_RES`, « Un point de séance avant un rendez-vous »).
    - Le plafond de la dette (« extraordinary measures », « exhaust »).
    - Pétrole : « hike / ramp up output ». Rendements : « tops 5 % ».
  - **Résultats et investissements**
    - Les métriques en % se comptent en points (croissance d'Azure, marge brute) : en ligne sous 0,25 point, légère sous 1, nette sous 3.
    - Formats lus en plus : les fourchettes (leur milieu), « below / above Est. of », « short of est. », « vs 3.67 est. ».
    - Le nom de ce qui est mesuré : « une croissance d'Azure », « une marge brute de l'automobile », « ses nouveaux abonnés ».
    - Une métrique en ligne laisse parler les autres (« EPS beat, revenue in line » : favorable).
    - « above estimates », « growth slows », « reaccelerates » (`MT_NX_ENT`, commun aux trois thèmes d'entreprises).
    - Des investissements d'IA freinés (`MT_NX_CAPEX_BAS` : cut capex, slow or pause data center projects, trim AI spending) : défavorable, « moins de commandes pour les fabricants de puces », mécanisme « Dépenses d'IA ▼ › Fournisseurs de puces ▼ ».
  - **Les rendez-vous et les en-têtes de résultats**
    - Les rendez-vous (`MT_NX_AGENDA` : « to speak at 12:30 ET », « to deliver remarks », « earnings due after the bell ») et les en-têtes de résultats sans chiffre (`MT_NX_ENTETE` : « $AAPL Apple Q4 Earnings ») sont neutres, en lecture sûre, jamais importants.
    - Un rouge reste urgent et garde son ampleur.
    - Textes : « Powell doit s'exprimer : rien n'est encore dit… », « Les résultats d'Apple tombent : le titre n'a pas encore les chiffres. »
  - **La fiabilité**
    - « Lecture sûre » seulement si le moteur n'a lu ni négation, ni renversement, ni frein, ni débat, ni « mais », ni condition, ni signal faible.
    - Et si aucun mot qui peut changer le sens ne reste hors de ce que le moteur a lu (`R.zones`, `MT_NX_RISQUE` : négateurs, verbes de recul, less, fewer, than, only, enough, could, may, might, risk, warn, fear, odds, hopes, bets, case for, weaken, fade…).
    - Un seul signal dans un titre de plus de 14 mots : probable. Une question : incertaine.
  - **Mesures** (justes, avec entre parenthèses le nombre à l'envers ; chaque jeu mesuré avant ses corrections) :
    - red team : 58 (7) → 80/80 (0) ; ses paraphrases : 6 (10) → 40/40 ;
    - H5 (105) : 46 (27) → 101 (1) ;
    - H6 (105) : 95 (1) → 96 (0) ;
    - H7 (110) : 81 (5) → 88 (6, dont 1 « sûre ») ;
    - H8 (70, mesure finale) : 52 (4, dont 2 « sûres ») → 57 (3, dont 1 « sûre ») ;
    - tous à 100 % après correction.
    - **La généralisation reste le point faible** : sur un jeu neuf, à la première mesure, environ 80 % de justes et environ 4 % à l'envers ; « Lecture sûre » juste à environ 92 % (12/13 sur H8).
    - Aucun des 261 titres de `mt-news.json` ne change de verdict, de niveau ni de thème.
    - Coût : environ 1 ms par titre (0,3 ms avant) ; `news.js` passe de 224 à 257 Ko.
- **La red team n° 2** (31 octobre 2026 ; cas `RT2-` : 59 titres, 5 annonces, 6 cas du contexte de la Fed ; `RT2-M` : 45 paraphrases de ses motifs ; `RT2-G` : 9 garde-fous ; mesurée avant correction : 49/70 justes, 10 à l'envers dont 3 en « Lecture sûre » ; paraphrases 18/45, 14 à l'envers), corrigée par des règles générales :
  - **Les mots masqués avant la lecture** (`MT_NX_MASQUE`, `mtNxMasque`, à longueur égale : les positions restent) :
    - une grève, la foudre, une tempête ou un séisme qui « frappe », un accord conclu (« strikes a deal ») ;
    - une guerre qui date (« since the war began », « killed in the war », « price war ») ;
    - « ease strains in money markets », « ease capital rules » ;
    - un rassemblement (« families … rally ») ;
    - un titre compris en masquant un mot ne repasse pas par sa traduction.
  - **Les négations nouvelles** (`MT_NX_NEG_S`) :
    - ce qui rabaisse son objet (« pours cold water on », « dampens », « plays down », « tempers ») ;
    - ce qui le dit excessif (« overstates », « overdone », « overblown », « too / overly optimistic », « getting ahead of themselves », « jumping the gun ») ;
    - ce qui le repousse (« take time », « take longer ») ;
    - ce qui le dit improbable (« elusive », « a long shot ») ;
    - ce qui l'a évité (« averting default » ; « to avoid », une intention, seulement hors de la Fed).
  - **Après le signal** :
    - un nom de probabilité ou de négociation avant l'auxiliaire (« Rate-cut expectations look overdone », « peace deal is not close », « relief … is only temporary ») ;
    - un attribut (« judged a December cut unlikely to be appropriate ») ;
    - jamais après une relative (« Countries that retaliate will not… »).
  - **D'autres règles de négation** :
    - une négation suivie d'un signal plus proche et d'une préposition est à lui (« avoid default with a deal ») ;
    - « too long / slow / late to cut » veut la baisse (« should not wait too long to cut ») ;
    - un jugement d'excès (« too many cuts », « cutting too quickly ») ne se renverse pas ;
    - « little room / scope / need ».
  - **Les tournures repoussées** :
    - un signal après « before », quand la proposition d'avant attend ou exige (« Patience is warranted before any further easing », `MT_NX_DIFFERE`) ;
    - une condition exigeante (`MT_NX_BARRE` : « only if », « not unless ») est une barre, pas une ouverture (nuance « La condition est exigeante… ») ;
    - « (shouldn't) wait for X » : X est une condition, attendre est le signal ;
    - revenir sur des propos renverse la relative (« walks back remarks that had fueled bets on a December cut », `MT_NX_RETRAIT`) ;
    - rejeter une menace ne l'écarte pas (« dismisses Trump's ultimatum », `MT_NX_REJET`).
  - **Le « mais »** :
    - les deux mandats de la Fed (`MT_NX_EMP`, `MT_NX_PRIX`, `MT_NX_SOUCI` : « the bigger worry now is the job market », « labor market risks now dominate », « risks to employment now outweigh inflation risks », « I remain focused on inflation », « price stability is still the priority », « the labor market is no longer the main risk ») ;
    - ce qui suit le « mais » n'est pas lu → **à double tranchant, lecture incertaine**, et la nuance « Minotor ne lit pas ce qui suit le « mais » » (`A.lec.inconnu`).
  - **La Fed** :
    - la fin du cycle (« close to done cutting », « insurance cuts, not the start of an easing cycle ») ;
    - « don't need to [cut] right now » ;
    - le rythme (« slowing the pace of cuts » / « a faster pace ») ;
    - une pause (« a December pause », « no change in rates » : selon le contexte) ;
    - « rates are likely to come down », « risks tilted toward higher unemployment » ;
    - un effet de droits de douane qui s'efface ;
    - **des liquidités** (achats de bons du Trésor, pensions, `MT_NX_LIQ`) : « La Fed ajoute des liquidités (…) : un soutien pour les marchés, sans baisser ses taux », « Liquidités ▲ › Appétit pour le risque ▲ › Nasdaq ▲ » ;
    - la Fed sujet du titre donne le ton (« Fed must cut now to avoid a recession, Waller says ») ;
    - un membre cité sans deux-points est nommé (« Fed's Hammack throws cold water… » → Hammack) ;
    - un membre qui commente le dot plot parle pour lui.
  - **Les droits de douane** :
    - l'exemption est un signal qu'une négation renverse (« won't be spared », « no exemptions », « no country will escape », « a pass on ») ;
    - « doubled to 50% », « 25% duty », des droits relevés, supprimés ou divisés par deux ;
    - **un acteur sous-entendu est américain** (`mtNxActeurEtr` : « Tariffs on Indian goods doubled », « Brazilian goods hit with 50% tariff », « Duties on Indian textiles halved ») ; « entre deux autres pays » seulement quand un pays étranger les impose (« EU slaps tariffs on Chinese EVs ») ;
    - **une dépêche sans pays parle des États-Unis** (`L.horsUS` exige un pays étranger nommé, `MT_NX_AILLEURS` élargi) ;
    - l'économie d'un autre pays : ampleur faible, neutre hors des grandes économies (`MT_NX_GRANDES`) ;
    - « Une détente sur les droits de douane est écartée ou limitée : la menace demeure » ;
    - un tribunal qui dit que le président a excédé ses pouvoirs.
  - **La géopolitique** :
    - une paix en suspens ou dans l'impasse (« on hold », « deadlocked », « hit an impasse », « in jeopardy », « on the brink of collapse », « stalled peace talks ») ;
    - l'ultimatum ;
    - des sanctions sur le pétrole d'un pays.
  - **Les entreprises** :
    - les coûts et les pertes se lisent à l'envers (« Total Costs and Expenses », « Operating Expenses » ; « Cost of Revenue » n'est plus un chiffre d'affaires) ;
    - un capex au-dessus des attentes est à double tranchant ;
    - une entreprise hors des poids lourds est nommée (« Intel publie… ») ;
    - un géant qui renonce à des centres de données (« walks away from », « backs out of », « pulls the plug on », « puts … on hold ») ;
    - les achats de puces d'un géant, qu'un « halt », un « stop » ou une interdiction renverse (« told to halt purchases of Nvidia's RTX », « stop buying Nvidia's H20 chips »), sauf après un verbe qui restreint (« restrict Nvidia chip sales ») ;
    - « orders » verbe n'est plus une commande.
  - **Le marché** :
    - les rebonds (« bounces back », « claw back », « recovers », « regains ») et remonter d'un creux (« bounces back from its worst week ») ;
    - les craintes qui s'apaisent ou grandissent, communes à tous les thèmes (`MT_NX_GEN`) ;
    - un rallye qui s'essouffle ;
    - le VIX qui rebondit pèse ;
    - un point de séance qui attend (« as investors await ») ;
    - le pétrole, le dollar et les taux se lisent dans la proposition principale ;
    - deux thèmes à égalité dont le premier n'a pas de ton : celui qui a le ton décrit le titre (sauf la Fed et la géopolitique).
  - **Le budget et l'adjudication** :
    - « clears Senate », « bill ending the shutdown », la note des États-Unis abaissée au passif ;
    - **l'adjudication lue en chiffres** (`mtNxAdj` : « High Yield 4.680% vs. WI 4.650% » = une queue de 3 pb, « tails / stops through by … », la couverture) → « Adjudication de dette américaine à 20 ans : rendement 3 pb au-dessus du marché avant l'adjudication (une « queue »)… », « Demande pour la dette ▼ › Rendements ▲ › Nasdaq ▼ », lecture probable.
  - **La fiabilité** :
    - « Lecture sûre » seulement si au plus un mot de contenu n'a pas été lu (hors des signaux, de celui qui parle et des mots outils : `mtNxReste`, `MT_NX_OUTIL`) ;
    - 77 lectures de la batterie et des vrais titres passent de sûre à probable ;
    - un « mais » non lu : incertaine.
  - **Mesures** (justes / à l'envers / à l'envers en « sûre », chaque jeu avant ses propres corrections) :
    - la red team : 49/70 (10, 3) → 70/70 ; ses paraphrases : 18/45 (14, 5) → 45/45 ;
    - **H10, scellé et écrit avant tout changement** : 65/80 (8, 3) → 74/80 (4, 0) une fois les autres corrections faites → 79/80 ;
    - H9 : 34/79 (27, 8) ;
    - H11, H12, H13 : 61/72 (4, 0), 66/70 (0, 0), 52/60 (3, 0) ; le moteur d'avant : 38/72 (13), 63/70 (1), 46/60 (3).
  - **Limites** :
    - ces jeux sont écrits par l'auteur des règles : une red team indépendante trouvera d'autres tournures ;
    - reste lu à l'envers (probable), hors de la batterie : « Fed's Schmid: Labor market cooling largely reflects lower immigration, not weak demand » ;
    - sur les 211 vrais titres de `mt-news.json`, aucun thème ni niveau ne change ; 4 verdicts changent, tous de sources étrangères (BCE, RBA, un responsable allemand) ;
    - le moteur pèse 292 Ko (+34 Ko).
  - Test : `mtnews.mjs`.

## Le fil Minotor, 8 novembre 2026

Demande de l'utilisateur : « il faut vraiment améliorer tes analyses sur le fil Minotor, beaucoup d'erreurs, que ce soit quand tu mets
favorable ou défavorable, mais également les explications : il faut être plus précis et surtout plus juste, améliore ça au maximum ».
Sans IA (son choix du 31 octobre). Le jeu scellé n'a servi qu'à mesurer, une fois à la fin (des comptes par catégorie, jamais un cas).
- **Le constat** : le fil réel du 7 et du 8 novembre (la confrontation entre les États-Unis et l'Iran, les Houthis contre l'Arabie
  saoudite, l'Ukraine) passé dans le moteur — une enquête du ministère de la Justice lue comme une menace militaire, les réserves d'or de
  la Chine lues comme « des tensions avec la Chine » (le lexique comptait `ban@`, qui attrapait « bank » ; `miss@` attrapait « missile »),
  « Polls close… results expected » lu comme des résultats d'entreprise, une attaque revendiquée contre Aramco laissée neutre, un appel
  du Qatar à éviter l'escalade lu comme une escalade, un démenti lu comme ce qu'il dément ; partout « Une tension géopolitique : attaque,
  menace ou escalade » ; pour un titre « Non tranché », « Waller, de la Fed, s'exprime sur la suite de sa politique ».
- **La géopolitique, événement par événement** (`mtNxGeoEvt`, `mtNxGeoApplique`, `mtNxGeoSens`, `mtNxGeoPq`, `mtNxGeoNq` ; anglais et
  français) : la sorte (`L.geo.k` : `petrole` — une attaque contre des installations ou des pétroliers —, `navire`, `frappe`, `intercepte`,
  `alerte`, `fin` — fin d'alerte, exercice prévu, exercices terminés —, `explosions`, `dementi`, `appel` — un pays tiers appelle au calme —,
  `nego`, `blocus` — dont la fermeture d'un détroit —, `menace`, `manoeuvres`, `routine` — « 32 avions détectés autour de Taïwan » —,
  `diplo`, `politique`), la cible (« des sites pétroliers d'Aramco », « des pétroliers », « un aéroport »…), l'acteur (« les Houthis du
  Yémen », « la défense civile saoudienne »… ; `partie` = une partie au conflit, `attaquant`), la source (« selon les médias d'État
  iraniens », « l'agence semi-officielle Tasnim », Xinhua, Reuters…), la revendication (`revX` explicite « revendiquée », sinon
  « annoncée »), ce qui n'est pas confirmé (`nc`, « l'Arabie saoudite ne l'a pas confirmée »), ce qui rassure (`rassure` : exportations
  intactes, équipage sain et sauf), une frappe envisagée (`envisage`), un incident sans attaque (`incident` : un cargo en feu → neutre),
  la guerre en Ukraine (`ukr` : ampleur faible). Le verdict, l'ampleur, l'importance et la fiabilité suivent la sorte ; un renversement ou
  une négation lus par le moteur (« halts strikes », « will not close the Strait », « rejects offer to resume talks ») gardent la lecture
  du moteur. Le thème géopolitique a besoin d'un ancrage (`MT_NX_GEO_ANCRE`). « Ce qui s'est passé » d'un titre non tranché dit
  l'événement (`mtNxASujet`, `case 'geo'`) ; les nuances disent la source partie au conflit, l'information non confirmée, le baril.
- **Ailleurs** : les réserves de change ou d'or (`L.reserves`, neutre), un rapport de positions CFTC (`L.positions`, neutre), Pékin qui
  s'oppose et promet des mesures (`L.oppose`, défavorable s'il annonce une riposte), « constructive, but no agreement yet » (neutre),
  « tariffs won't come down » (défavorable), « refrain from strikes » (renverse), un déstockage de pétrole (AIE, réserve stratégique :
  favorable), « take a December cut off the table » (`mtNxNegsApres` : « off the table » juste après le signal nie), les pourparlers qui
  échouent même sans détente lue avant. **Les résultats** (`mtNxResultats`) : dits en mots (« Revenue Beats », « Expense Outlook Well Above
  Estimates », « Guidance Falls Short » — seulement dans un titre de résultats), la réaction de l'action écrite dans le titre (« Shares
  Down 8% After Hours » : `R.rx`, c'est elle qui tranche), deux écarts légers opposés sans prévision → neutre ; la phrase les dit tous
  (`mtNxResMots`, `mtNxResRx`).
- **Les sujets précis d'un titre non tranché** (`news-affiche.js`) : la Fed (`mtNxAFedSujets` : « Waller, de la Fed, parle d'une baisse
  de taux en décembre et du marché du travail » ; Powell et les membres connus), les droits de douane (`mtNxADouaneSujet` : « Trump annonce
  des droits de douane de 100 % sur la Chine, à partir du 1er novembre »), des résultats avec leurs chiffres (le `res` gardé).
- **Le marché qui tranche** : seulement sur un titre qui compte (`mtNxACompte` : important, urgent, chiffre, résultats, annonce) ; tout
  autre titre important dans la fenêtre rend l'attribution impossible (« Impossible d'isoler ce titre »), plus seulement un urgent.
- **La mesure du 8 novembre** (jeu scellé, 173 cas — les 24 révélés sortent, le moteur ayant changé ; `mt-news-neufs.json`,
  `MT_NX_A.mesure`) : 41 sens affichés, 41 acceptables, **aucune lecture à l'envers sur les 173**, ni affichée ni « Non tranché » (avant :
  7, dans fed, resultats, commerce, fed-decision) ; chiffre 26/26, annonce 15/15, commerce 12/12, fed 32/35, geo 7/8, resultats 14/18,
  macro 9/12. Aucune autre catégorie n'atteint ses 15 cas à 95 % : les catégories ouvertes ne changent pas (annonce, chiffre).
  **Le jeu à l'aveugle du 8 novembre** (un trader macro indépendant, sans accès au dépôt, étiquetant 100 titres du fil réel et 160 titres
  neufs avant tout passage dans le moteur) : moteur d'avant 134/160 justes, 8 à l'envers → 153/160, aucun à l'envers ; le fil réel 89/100
  → 100/100. Ces 250 cas sont depuis dans la batterie (`N8F-`, `N8N-`) ; ils ne mesurent plus rien. Les 7 où l'étiquette et le moteur
  divergent encore sont dans `ecarts` (`mt-news-cas.json`), hors du compte : un mouvement du marché décrit (le VIX, une clôture record, un
  avis de banque) que l'étiquette dit neutre et le moteur lit dans son sens, « CPI cools but core services re-accelerates », un « unless »
  qui donne un double tranchant, une offre sous condition des Houthis, un propos de Daly.
- Tests : `mtnews.mjs` (1 885 cas, 100 %), `mtnewsaff.mjs` (le garde-fou, la nouvelle mesure, un titre anodin sans lecture du marché, les
  sujets précis de Logan et de Trump), `mtrade.mjs` (l'anglais et sa traduction disent la même chose : 2 écarts tolérés, le Kazakhstan et
  le MI5).

