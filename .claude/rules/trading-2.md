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
# Le Mode Trading, son assistant, les news expliquées, la bibliothèque (partie 2 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

- **Les titres urgents en grand** (`#mt-flash`, `mtFlash*`, étiquette « Urgent ») : un **nouveau** titre rouge du fil (`mtImportant` = `cle`)
  ou qui contient les mots du trader (« Tes mots », dans l'orange du fil ; jamais une donnée US, le chrono s'en charge)
  s'affiche en grand quelques secondes (8 s par défaut ; 5, 12, 20 s) ; un clic le ferme et il **rejoint le fil** (la plaque
  vole jusqu'à sa ligne, qui s'allume : `li.flashe`, `MT.fil.flashes`, `data-id`) ; file d'attente (« +N à suivre »,
  « Tout fermer », Échap = toute la file), jamais par-dessus le compte à rebours, la pause, l'équation ni l'explication ; la
  pastille de son verdict dans l'en-tête et **« Comprendre »** (`mtFlashComprendre` : le titre rejoint le fil et son
  explication s'ouvre ; pas sur un essai). **Aucun titre déjà
  là à l'ouverture** : le premier relevé après `mtOuvrir` sert d'amorce (`MT.fil.amorce`) et un titre de plus de 10 min
  ne s'affiche jamais.
- **Les bulles** (`#mt-bulles`, `mtAlerter` → `mtBulle*` ; une alerte ne passe qu'une fois, `MTA.vus` ; trois à la fois, deux
  sous 860 px, une sous 520 ; couleur du bloc d'où elles viennent, état ambre / rouge, compte à rebours vivant, un clic mène
  au bloc) : l'annonce forte à 5 min (« CPI et 2 autres à 14:30 », comptes à mettre à plat, ta stratégie), le début de la
  zone news d'une firme (« À plat maintenant », rouge), **l'heure de flat** de chaque firme à 15, 5 (ambre) et 1 min (rouge,
  « Mets-toi à plat », jusqu'au flat) — `mtFlatVeille`, seule l'étape en cours passe —, **les jalons** (`mtJalons`, heure de
  New York : Wall Street ouvre à … (5 min avant), ouvre, range d'ouverture posé, dernière heure, ferme à …, a fermé, pause
  des futures ou week-end, reprise ; les annonces à impact moyen 2 min avant) et **les cassures de niveaux** (`mtNivCroise`,
  à chaque relevé des cours : PDH / PDL / PDC / ouverture ; ONH / ONL seulement pendant la séance US ; IBH / IBL une fois
  complets ; « cours estimé en direct » pendant la séance, rien d'autre sur le cours — plus de « cours différé », 29 octobre 2026). Pendant le compte à rebours ou l'équation elles attendent ; pendant la
  pause, seules les critiques (flat, zone news, annonce) passent.
- **Le journal du jour** : la pastille « N alertes » de l'en-tête du briefing (`mtJournalPil`) déplie la liste
  (`mtJournalHTML`, de la plus récente ; un clic = le bloc ; Échap la replie).
- **La pause anti-revanche** (bouton « Pause » de la barre, `mtPause*`, `#mt-pause`) : compte à rebours (5 min par défaut ;
  2, 3, 10), respiration guidée (inspire 5 s, expire 5 s ; cercle lavande, la couleur de la Discipline), les règles
  « revenge / overtrading » du jour et le plan ; « + 1 min » ; la finir plus tôt → `jdConfirmer` (« Continuer ma pause ») ;
  à la fin « Pause terminée. » et « Reprendre » (verre doré). Ce qui a attendu passe ensuite.
- **La salle selon le moment** (`mtMoment`, heure de New York : session asiatique, européenne, pré-ouverture, ouverture,
  cœur de séance, dernière heure, après la clôture, pause des futures, marché fermé, jour férié) : `#mt[data-moment]` règle
  la lueur du haut (`--mt-amb`, `@property`, transition de 3 s), les blocs mis en avant (`.avant` : halo à leur couleur,
  `mtMiseEnAvant`), la pastille et la phrase du briefing ; un trait de lumière traverse la salle quand le moment change
  (`mtBalai`).
- **Le plan du jour** (`mtPlan`, `data.rituals[aujourd'hui]`) : dans le briefing (`mtPlanHTML`) le feu et la taille
  (`EQ_FEUX`), le score affiché sur 20 (`eqScoreFiche` → `aff`), l'heure où l'équation a été posée, clip, **branche à
  attendre** (un conseil, comme l'équation v3 : « attends T2 → T3 », `T4+` au-delà ; `mtPlanBranche` / `mtPlanBrN`),
  amplitude et heure de tes comptes ; sur chaque compte de « Tes comptes » une ligne « Ton plan » (`mtPlanCompteHTML` :
  « 2 contrats max · attends T2 · amplitude ≥ 65 pts · Prime time · 15:30 → 17:30 » ; une fiche v2 garde la branche
  choisie, « branche T2 (conseil : attends T3) » ; journée au stop : « aucune entrée aujourd'hui ») ; sinon « Poser mon
  équation » (ou « La terminer », verre doré),
  qui ouvre l'équation **par-dessus la salle** (`mtEquation`, `html.mt-actif #eq{z-index:2250}`), relue à sa fermeture
  (`mtEqVeille`). Rien le week-end.
- **Personnaliser → Ton assistant** (`mtAsEditHTML`, `pref.as` = `{cine, delai, flash, duree, flat, jalons, niv, pause}`,
  `mtAsPropre`) : interrupteurs et pastilles, et **Essayer** (`mtEssaiCine` : un compte à rebours de 10 s puis un faux chiffre ;
  `mtEssaiFlash`), marqués « Essai ».
- Le focus clavier de la salle est blanc (ou à la couleur du bloc), plus l'or de l'app ; une plaque qui s'ouvre prend le
  focus sans anneau. Lecteurs d'écran : `#mt-vif` (assertif) et `#mt-vif-p`. Mouvement réduit : toutes les informations,
  sans animation. Dans les tests, l'horloge de Playwright (`p.clock.pauseAt` / `runFor`) mène aussi les animations CSS.
- **À valider avec l'utilisateur** (valeurs de départ) : 30 s avant l'annonce, chiffre montré 12 s, salle rendue au bout de
  90 s sans chiffre, titres 8 s, pause 5 min, respiration 5 s / 5 s ; fermer le compte à rebours l'annule pour toute
  l'annonce ; titres en grand = « urgents » du fil (le rouge de FinancialJuice) et « Tes mots » (ni données US, ni titres de
  plus de 10 min) ;
  cassures de niveaux sur des cours différés (~10 min, désactivables) ; ambiances et blocs mis en avant par moment
  (`MT_MOMENTS`) ; le fil FinancialJuice relu toutes les 5 s pendant l'attente d'un chiffre (vérifier leurs conditions).
- Couleurs : le plan du jour (vert / ambre / rouge) et le filet du titre en grand sont en **couleur pleine** (jamais de
  dégradé sur le vert ou le rouge) ; seuls le voile du compte à rebours et les halos d'ambiance restent en lumière diffuse.

**Les news expliquées** (`outils/trading/news.js` et `news.css`, injectés après `biblio.*` ; préfixe `mtNx`, état `MTNX` ;
demande de l'utilisateur, 13 octobre 2026 : « expliquer les news importantes quand elles sortent, qu'on puisse cliquer dessus et
avoir une explication et également savoir si c'est positif ou négatif pour le Nasdaq, et les news importantes également mais pas
urgentes ») — **une lecture des réactions habituelles du marché, jamais une prévision ni un conseil d'achat ou de vente** (la
plaque le dit en pied ; jamais « achète » ni « vends »). **Le moteur v2** (demande de l'utilisateur, 31 octobre 2026 : « il faut
améliorer CONSIDÉRABLEMENT les explications concernant les news, beaucoup d'erreurs beaucoup de choses qui ne sont pas bonnes il
faut être très bon là-dessus car c'est quelque chose qui est très utilisé par les users ») : l'analyse du jour avait trouvé 47
lectures fausses sur 107 cas réalistes (dont 10 verdicts à l'envers : « Fed's Logan: would find it difficult to support another
rate cut » lu « colombe », « Supreme Court strikes down Trump's tariffs » lu comme une frappe, 275 000 inscriptions au chômage
« favorables »…) ; **l'IA n'est pas active en production** (aucune `ANTHROPIC_API_KEY` sur Vercel, relevé le 31 octobre 2026 :
`api/explique` répond `{ia:false, raison:'cle'}`) — tous les membres voient la lecture à règles, d'où la refonte :
- **Le lexique** `MT_NX_THEMES` — 19 thèmes (la Fed, taux et obligations, inflation, emploi, croissance et consommation, droits de
  douane, Chine, géopolitique, poids lourds du Nasdaq, semi-conducteurs, résultats d'entreprises, pétrole et énergie, dollar, le
  marché, budget américain, banques et crédit, intelligence artificielle, immobilier, actualité), chacun avec ses mots anglais et
  français (mots entiers, sans casse ni accents, `mtNxRe`), son poids, sa couleur (celle d'un bloc de la salle), son ampleur
  habituelle, ses signaux de ton (`plus` / `moins`), ce qui l'affaiblit (`contre`) et ses mouvements (`MT_NX_MV`) ;
  `MT_NX_EXCL` (jamais importants : échéances d'options, fixing du yuan, fins de discours, récapitulatifs…) ; `MT_NX_AMORTIS`
  (avis de banques, agences de notation, sources étrangères : comptent moins). **Important = score ≥ 3**, jamais un titre exclu ;
  un rouge de la source reste **urgent** quoi qu'il arrive. Ajouts v2 : les formules de la Fed (« justify a cut », « labor market is
  weak », « downside risks to employment », « room for a further adjustment », « bets on a cut », « front-load » ; côté faucon
  « cutting rates could cause persistent inflation », « not yet time to declare victory », « signals a pause », « fewer cuts »,
  « … down from two », « fire Powell », « pare cut bets », « policy should stay restrictive », « remains elevated », « pausing rate
  cuts », « inflation risks tilted to the upside » ; côté colombe aussi « favored further cuts », « signals two cuts », « downside
  risks have risen », « supported the cut », « wants lower interest rates ») ; les droits de douane annulés (« strikes down »,
  « rules against », « unlawful », « tariffs … come down » ; la géopolitique ne lit plus « strikes down » comme une frappe), relevés
  (« will go to 50% »), les représailles (« countermeasures ») ; les licences d'exportation de puces ; « above 0.3% forecast » /
  « cooler than expected » ; les adjudications (« 10-year auction », « stops through » / « tails ») ; les pertes sur prêts des
  banques régionales et le VIX au-dessus d'un seuil (importants) ; l'or, le pétrole, la crypto ou une devise à un record ne sont pas
  « le marché » des actions (`contre`).
- **L'anglais d'abord** : le ton se lit sur le titre original seul (`mtNxLireTheme`) ; la traduction ne sert qu'à trouver un thème
  quand l'anglais n'en donne aucun, jamais pour un chiffre — un mot perdu ou ajouté par la traduction automatique ne change plus
  la pastille. **Les négations** (`mtNxTon(T, txt)` → `{p, n, neg, contraste, cond}`) : un signal précédé, dans les sept mots
  avant lui coupés au dernier « : », « ; » ou « , », d'une négation (`MT_NX_NEG` : not, don't, never, without, against, oppose,
  difficult, hard, reluctant, uneasy, premature, limited, « bar for »…) change de sens ; une double négation (`MT_NX_NEG2` : « not
  opposed », « wouldn't rule out », « open to »…) le garde ; après « but / however / although » les signaux comptent double ; une
  condition (« if », « unless ») baisse l'ampleur d'un cran. La tournure lue est gardée (`A.lec.neg`) et dite par la plaque.
- **Les formules lues en entier** : la décision de la Fed (`MT_NX_DECISION`) « comme prévu » (ou à plus de 70 % la veille d'après
  les contrats, `mtNxVeille`) → neutre, déjà dans les prix, ampleur forte, toujours importante ; une baisse « but signals a pause »
  → faucon ; **celui qui parle** (`mtNxQui` : le début du titre avant les deux-points, sans « Fed's », « Fed Chair »… — « Fed's
  Logan: » → Logan, « Trump: » → Trump, ou « X says … ») : un responsable de la Fed qui prend nettement position est important, le
  président de la Fed monte l'ampleur ; **l'indépendance de la Fed** mise en cause (« fire Powell », « fires Fed Governor Cook »)
  → défavorable et important, la menace écartée (« no plans to fire Powell », « won't fire » ; « don't rule out » la garde) →
  favorable, « Menace sur la Fed écartée › Taux longs ▼ › Nasdaq ▲ » ; **un responsable politique** en tête du titre (Trump, Bessent, Hassett, la Maison-Blanche… `MT_NX_POL`) qui parle des taux ou de
  la Fed → une pression, pas le ton de la Fed : neutre, ampleur faible, jamais important (« Trump presse la Fed de baisser ses
  taux : ce n'est pas la Fed qui parle, et c'est elle qui décide. ») ; une nomination à la Fed (`MT_NX_NOMME`) garde sa lecture
  (« Une nomination à la Fed : le marché la lit selon le profil du candidat… ») ; **les paris
  du marché** (« traders raise bets on a December cut ») → thème Fed, importants ; les droits de douane entre deux autres pays →
  ampleur faible, jamais importants ; les récapitulatifs (« steady ahead of Powell's speech ») jamais importants ; un titre
  d'inflation américaine au signal net, important. **Les résultats d'entreprises** (`mtNxResultats`) : « Revenue $57.01B vs. Est.
  $54.92B », « versus consensus », « v. Exp. », « (est. …) », plusieurs métriques (la prévision l'emporte, puis le chiffre d'affaires ;
  deux sens opposés → à double tranchant) ; en ligne sous la moitié du seuil (1 % du chiffre d'affaires, 2 % du bénéfice par
  action) ; ampleur selon le poids dans le Nasdaq 100 (`MT_NX_SOC`). **Les investissements d'un géant** (capex relevé) : à double
  tranchant. `A.qui` = celui qui parle (un membre du gouvernement, `MT_NX_GOUV`, est nommé dans un titre de droits de douane :
  « Trump évoque de nouveaux droits de douane… » ; ces noms comptent aussi pour les États-Unis, `MT_NX_US`), `A.soc` = l'entreprise
  (sa cote dans « À surveiller »). **Piège** : `A.res` est le chiffre publié d'une annonce (`kind:'cal'`) ou les résultats lus dans
  un titre ; les résultats se testent par `A.lec.res`, jamais par `A.res` (sinon un CPI tombé avait le mécanisme « Résultats
  décevants › L'action › Nasdaq », corrigé le 31 octobre 2026, test `mtnews.mjs`).
- **La sonde de fin de chantier** (31 octobre 2026 : 123 titres et 79 annonces jamais vus passés dans le moteur ; chaque erreur
  est devenue un cas `S1`–`S22` ou `C18` de la batterie) : une négation **après** le signal (« rate cuts won't fix… », « further
  easing would not be appropriate », « a further reduction is far from assured ») → faucon, comme « only one cut », « favored
  holding rates steady », « positioned to wait », « keep inflation elevated » (garder les taux, une pause, attendre — `MT_NX_TIENT` —
  suivent le contexte de la Fed : faucon quand le marché attend des baisses ou ne sait pas, neutre quand il attend un statu quo,
  **colombe quand la Fed penche vers une hausse** — « Hausse de taux moins probable › Rendement à 2 ans ▼ › Nasdaq ▲ », lecture
  probable selon le contexte de la Fed) ; « risks to employment have shifted to the
  downside », « not worried about inflation », « rates can come down » → colombe ; **une décision qui surprend**
  (`MT_NX_SURPRISE` : « unexpectedly », « more than expected ») → lecture sûre, « La Fed relève ses taux, contre toute attente :
  une surprise « faucon » » (toute décision : ampleur forte) ; « FOMC Minutes: », « Fed Statement: » nommés en français
  (`MT_NX_INST` : « Le compte rendu de la Fed… ») ; **la Banque du Japon** qui monte ses taux (« Bank of Japan raises rates », « BoJ's
  Ueda: will raise rates ») → défavorable (yen ▲, carry trade dénoué) ; **la prévision d'une entreprise** « Sees Q4 Revenue $65.00B,
  Plus or Minus 2%, Est. $61.98B » (troisième forme de `MT_NX_RES` ; « sees / guides » = la guidance) ; des résultats en ligne
  ont leur réaction (« bougent peu l'action ») ; des droits de douane **entre deux autres pays → neutre** ; des droits sur un
  produit ou par décret (« chip tariffs », « executive order on … tariffs ») → défavorable (« executive order » n'est plus une
  commande de puces) ; le vice-président de la Fed (supervision) n'a pas l'ampleur du président. Sur les 261 titres de
  `mt-news.json`, un seul change (la Banque du Japon, ampleur moyenne).
- **La revue du 31 octobre** (cas `V1`–`V101` ; quatre jeux de titres neufs `H1`–`H4` écrits **avant** de passer dans le moteur ;
  justes / à l'envers, base d81b127 → v2 → maintenant, mesurés avant correction :
  H2 59/13 → 72/8 → 84/5 sur 100, H3 32/10 → 38/9 → 41/8 sur 62, H4 31/8 → 35/7 → 42/3 sur 63 ; le reste, surtout des « neutre »).
  **Les verbes qui renversent le sens** : un verbe qui lève (`MT_NX_LEVE` : halts, lifts, ends, eases…)
  dans les 3 mots avant un signal de `MT_NX_LEVE_OBJ` (frappes, interdiction, droits de douane, QT, baisses,
  trêve…) le renverse, sauf un verbe de `MT_NX_LEVE_STOP` entre eux ; le passif aussi ; un apaisement
  suivi d'un échec (« talks collapse », `MT_NX_ECHEC`) ; une négation et un renversement s'annulent ; jamais un point de marché.
  `A.lec.inv` : « Lecture probable · tournure lue ». Un prix se lit dans la
  proposition principale (`MT_NX_SUB`) ; le VIX qui monte pèse ; une décision suivie d'un message suit le message ;
  « restrictive » nu n'est plus faucon ; un renvoi à la Fed bloqué par la justice rassure ; un verdict lu dans un thème
  secondaire n'est jamais « sûr » ; la tuile du chiffre est à la française (`mtNxFrT`). Test : `mtnews.mjs`.
- **Les chiffres américains** (« Actual … (Forecast …, Previous …[, Revision …]) », `mtNxChiffre`, révision gardée) passent par **la
  table des indicateurs** `MT_NX_IND` (44, les fiches « Annonces » de Learning : `k`, `n`, `quoi`, `pq`, `fam`, `haut`, `bas`,
  `tH`, `tB`, `amp` gardés) et, avant elle, **`MT_NX_IND2`** (huit nouveaux, hors de Learning sans accord : coûts salariaux
  unitaires, inscriptions continues, emplois d'un secteur, dépenses et revenus des ménages, commandes à l'industrie, dépenses de
  construction, enquêtes régionales) ; le NFP n'attrape plus la productivité. Chaque indicateur a un **type** (`prix` : CPI, PCE,
  PPI, salaires, ECI, prix payés, attentes d'inflation, prix à l'import, prix du PIB, ULC ; `activite` : emploi et croissance ;
  `fed` : la décision ; `fed_evt` : la Fed parle ; `taux` : une adjudication ; `neutre` : stocks de pétrole, balance commerciale,
  stocks, budget, TIC, livre beige, productivité) et **un écart habituel** `sd` (valeurs de départ, à valider : CPI et sous-jacent
  0,1 pt, PPI 0,25, PCE 0,08, salaires 0,1, NFP 60 000, ADP 45 000, chômage 0,1, inscriptions 12 000, continues 30 000, JOLTS
  400 000, ventes au détail 0,5, PIB 0,6, ISM 1,5 / 2, Michigan 2,5, pétrole 3,5 M…). **La surprise** (`mtNxSurprise`) se compte
  en écarts habituels, dans les unités du chiffre (% en points, nombres en valeurs : 1.97M contre 1.93M = +40 000) : **conforme
  sous 0,3** (« dans le bruit habituel » : neutre), légère sous 0,8, nette sous 1,5, forte au-delà ; **seuils critiques** (une
  surprise forte quel que soit l'écart) : un PIB ou des créations d'emplois négatifs, un chômage en hausse de 0,2 point sur le mois
  d'avant, 300 000 inscriptions ou plus. **Le verdict** (`mtNxVerdictChiffre` → `{v, amp, conf, pen}`) : prix, Fed, taux → plus
  haut = plutôt défavorable ; neutre → neutre ; un indicateur d'ampleur faible reste neutre sur une surprise légère ;
  **l'activité suit le contexte de la Fed** (`mtNxRegime` → `{k, txt, cle}`, lu dans les contrats fed funds du bloc de la Fed :
  une Fed qui penche vers une hausse — ≥ 30 % et plus probable qu'une baisse — → un chiffre fort pèse, un faible rassure sauf s'il
  s'effondre ; une baisse attendue — ≥ 50 % — → un chiffre solide rassure, un très faible inquiète ; un statu quo → à double
  tranchant, sauf un chiffre bien plus fort ; contexte inconnu — la Communauté, le test sans page — → **à double tranchant**) ;
  **les inscriptions au chômage et JOLTS sont à double tranchant comme le NFP et le chômage** (fin de « plus d'inscriptions =
  favorable »). Une donnée US est « Importante » si son ampleur n'est pas faible ou sa surprise forte (jamais un indicateur neutre),
  sinon « Donnée US ». La signature du cache de `mtNxAnalyse` porte la clé du contexte : une pastille peut changer quand les
  données de la Fed arrivent.
- **Les annonces du calendrier** (`mtNxLireEvt(e, r)`) : avant le chiffre, **deux scénarios** (`mtNxScenarios` : un prix au-dessus
  des attentes plutôt défavorable / en dessous plutôt favorable ; l'activité selon le contexte de la Fed, « · selon le contexte de la
  Fed ») — « Selon le chiffre » quand ils diffèrent ; **une annonce de la Fed** (communiqué, projections, conférence, compte rendu,
  discours) se lit **« Selon le ton »** (verdict neutre : la Communauté garde ses quatre valeurs ; ampleur forte pour le communiqué,
  les projections, la conférence et le président, moyenne pour le compte rendu et un membre ; ton ferme ▼ / accommodant ▲ ; « le
  premier mouvement suit le communiqué (son heure de Paris), un second, parfois inverse, suit la conférence de presse ») ; le discours du
  président américain (ampleur moyenne : droits de douane, la Fed, la géopolitique) et du secrétaire au Trésor (faible) ont leurs
  textes ; hors des États-Unis l'ampleur est faible (sauf une décision de la Banque du Japon) et « Pourquoi ça compte » dépend de la
  devise.
- **Les textes, cohérents par construction** (`mtNxLecture(A, o)`, sans rien de la page : le test la fait tourner) : la réaction
  habituelle vient du verdict (`MT_NX_TX[thème].nq[verdict]`, et pour un chiffre `tH` / `tB` ou, quand le contexte de la Fed a
  tranché, `MT_NX_PEN`) — elle ne peut plus contredire la pastille ; « peu d'effet » seulement avec une ampleur faible ou moyenne ;
  **le titre d'un chiffre en français** (`mtNxTitreChiffre` : « Inflation (CPI) : 0,4 % sur un mois, au-dessus des attentes
  (0,3 %) », nombres à la française `mtNxFr` — 275K → 275 000, 57.01B → 57,01 Md —, la période, le nom précis d'une série de
  l'immobilier ; un chiffre étranger connu de la table : « Allemagne · Inflation (CPI) : … ») et **ce qui s'est passé**
  (`mtNxPasse` : « Les inscriptions au chômage à 275 000 (bien au-dessus des attentes) : le marché du travail se détend plus vite que
  prévu », puis « Ce que c'est : … ») ; un titre sans chiffre nomme son sujet (« Logan se montre plutôt « faucon » … », « Un tribunal
  annule des droits de douane américains », « Nvidia publie un chiffre d'affaires de 57,01 Md $ contre 54,92 Md $ attendus
  (+3,8 %) », « La Fed baisse ses taux, comme prévu »…) ; **le mécanisme** (`MT_NX_CH`, `mtNxChaine` : 2 à 4 étapes, la dernière
  toujours « Nasdaq » dans le sens du verdict — « Inflation ▲ › Fed plus ferme › Rendements ▲ › Nasdaq ▼ », « Baisses de taux moins
  probables › Rendement à 2 ans ▲ › Nasdaq ▼ » ; aucun pour un verdict neutre, sauf une décision attendue) ; **la fiabilité**
  (`mtNxFiab`, à la place de « Lu dans le ton … ») : « Lecture sûre » (une formule nette, un prix avec sa prévision, une décision
  attendue, des résultats lus), « Lecture probable » (une négation, un « mais », une condition, le contexte de la Fed, un seul
  signal), « Lecture incertaine — lis le titre en entier » (aucun signal), suivie de « · selon le contexte de la Fed », « · tournure
  négative lue », « · résultats lus dans le titre » ; **ce qui peut changer la donne** (`mtNxNuances`, trois lignes au plus, par
  priorité : le marché qui réagit à l'inverse, déjà dans les prix, la tournure, le « mais », la condition, la phrase du contexte de la
  Fed, une surprise légère, les chiffres sortis à la même minute — « le marché regarde d'abord l'inflation sous-jacente » —, une
  révision, une source amortie, le piège de l'indicateur `I.piege`, les résultats, le thème `MT_NX_TH_PG`).
- **Le verdict pour le Nasdaq** (`MT_NX_V`) : **plutôt favorable** (▲, le vert d'Apple : positif), **plutôt défavorable** (▼,
  rouge), **neutre** (●, gris d'Apple), **à double tranchant** (◆, orange). **La pastille** `.mt-nx-v` (`mtNxPilHTML`) : la
  pastille d'Apple (capsule `#2C2C2E`, sans bordure), le symbole à la couleur du verdict, le texte blanc, la bulle « Pour le
  Nasdaq : … » ; dans le fil, le briefing, le titre en grand, le compte à rebours (`mtNxCineNqHTML` : « au-dessus des attentes ▼ ·
  en dessous ▲ » et « aujourd'hui » quand le contexte de la Fed a tranché ; « ton ferme ▼ · ton accommodant ▲ » pour la Fed).
- **La plaque d'explication** (`#mt-nx`, z-index 29 dans `#mt` : sous les bulles, les titres en grand, la pause et le compte à
  rebours ; `mtNxOuvrir`, `mtNxFermer`, `mtNxRendre`) — ouverte par un titre du fil, une annonce du calendrier, « Comprendre ce
  chiffre » du chrono, « Comprendre » d'un titre en grand ou du compte à rebours : dialogue modal (la salle `inert`, le focus gardé
  dedans, Échap ferme et rend le focus à ce qui l'a ouverte, ← → ou ‹ › passent au titre ou à l'annonce voisins, « 3 / 11 »), voile
  flou ; **au style d'Apple** : la feuille de verre épais (flou de 36 px, 32 px de rayon, filet clair, aucune bordure ni lueur de
  couleur), la couleur du thème seulement dans les tuiles d'icône ; **au téléphone, une feuille en bas d'écran** (cibles de 40 px).
  **La plaque v2**, de haut en bas : l'en-tête (le niveau — Urgent, Important, Donnée US, ou l'annonce et **ses barres d'impact
  rouge / orange / jaune** du calendrier, `mtImpGlyphe(mtImpK(e))` s'il existe, sinon le point d'avant —, le thème, l'heure) ; le
  titre en français (une annonce de la Fed : son nom précis, « Communiqué de la Fed », « Compte rendu de la Fed »…) et la VO ; **la carte du verdict** (glyphe, « Pour le Nasdaq », le verdict ou « Selon le chiffre » / « Selon le
  ton », la fiabilité `.mt-nx-cf`, l'ampleur) ; **le mécanisme en capsules** (`<ol class="mt-nx-mc" aria-label="Le mécanisme
  habituel">`, une étape par capsule grise, un chevron caché aux lecteurs d'écran entre deux (dessiné dans la marge de la capsule d'avant : il reste au bout de la ligne quand elles passent à la ligne), ▲ ▼ ● gris — un taux qui monte n'est
  ni un gain ni une perte —, « en hausse / en baisse / stable » pour un lecteur d'écran, la capsule « Nasdaq » à la couleur et au
  glyphe du verdict (● neutre, ◆ à double tranchant ; `MT_NX_DG`) ; une
  ligne à 1 440, deux à 390, rien ne déborde) ; la tuile du chiffre (réel / prévu / précédent, la surprise dans ses unités) ; les
  sections **Ce qui s'est passé** (« Ce que c'est » pour une annonce à venir), **Pourquoi ça compte**, **La réaction habituelle**
  (avec les scénarios, les forces d'un chiffre à double tranchant ou « Selon le ton »), **Ce qui peut changer la donne** (puces),
  **Ce qu'en dit le fil** (sous une annonce passée : jusqu'à quatre titres du fil de la même famille, de 1 min avant à 1 h 30 après,
  chacun un bouton — heure, titre, pastille, `data-nx="rl0…"` — qui ouvre son explication dans la même plaque, ‹ › de l'un à l'autre,
  `mtNxLies`, `mtNxLie`) et **À surveiller ensuite** (`mtNxSurv`, qui mène aux blocs, `mtNxAller`) ; en pied, d'où vient la lecture
  (bulle : « Le moteur de Minotor lit le titre original (thèmes, négations, chiffres, résultats) avec la table des indicateurs et le
  contexte de la Fed… ») et l'avertissement. Un lecteur d'écran entend « Explication : plutôt défavorable pour le Nasdaq, lecture
  sûre. » (`mtNxDire`). Le contenu se redessine quand le fil, la traduction, l'IA, les cours ou la réaction changent, sans toucher au
  focus ni au défilement. Le mode clair : `clair.css` (capsules grises au texte noir, ▲ ▼ ● gris foncés, la fiabilité et les nuances
  à l'encre du clair) ; les barres d'impact gardent le style de `mtImpGlyphe` (trading.js), la plaque ne fait que les poser.
- **La réaction observée** (phase 2, validée le 31 octobre 2026 ; `mtNxReaction`, sans fonction serveur nouvelle) : pour un titre ou
  une annonce passée de moins de 6 h, en tête de « À surveiller ensuite » — « Depuis le titre (14:32) : Nasdaq 100 +0,42 % · 10 ans
  ▲ +3 pb · à 14:47 » (le Nasdaq 100 pendant la séance de Wall Street, sinon le NQ ; `api/serie?s=^NDX|NQ=F&i=5m`, gardé 60 s dans
  `MTNX.rx` ; de la bougie de 5 min qui contient l'instant au dernier cours ; le 10 ans du bloc des obligations) ; la variation du
  prix en vert ou rouge pleins, le taux en gris ; trop tôt : « Réaction pas encore mesurable : reviens dans quelques minutes. » ;
  source muette ou marché fermé : rien ; **jamais « différé » ni « retard »**. Un Nasdaq qui a bougé de plus de 0,3 % à l'inverse du
  verdict ajoute la nuance « Le marché réagit à l'inverse de l'habitude : d'autres nouvelles comptent peut-être davantage. »
- **L'IA v2, prête, inactive tant que la clé manque** (`api/explique.js`, `mtNxIA`) : seulement si **`ANTHROPIC_API_KEY`** est posée
  dans les variables d'environnement du projet Vercel (Settings → Environment Variables, puis un redéploiement) ; la salle demande
  `/api/explique?id=…&reg=inflation|croissance|equilibre` (le contexte de la Fed ; validé, sinon 400) **au clic seulement**, abandonne
  à 28 s ; le serveur relit le titre, son détail et **les titres juste avant** (six au plus sur 30 min, du plus récent au plus ancien)
  dans le flux — personne ne peut lui faire expliquer autre chose. Le modèle par défaut est écrit dans `api/explique.js` (`MINOTOR_IA_MODELE` pour un autre), effort `medium`
  (`MINOTOR_IA_EFFORT`), 6 000 jetons au plus (la réflexion comprise), 25 s au plus (`vercel.json` : 30 s), **la consigne figée mise
  en cache** (`system` en tableau avec `cache_control`, plus de 512 jetons, sans heure ; les mêmes conventions de sens que le moteur),
  `fallbacks: "default"` (en-tête `server-side-fallback-2026-07-01`, pas pour Haiku), `anthropic-version: 2023-06-01`, appel HTTP
  direct (aucune dépendance npm). **Le schéma v2** (12 champs requis, `additionalProperties:false`) : `titre_fr`, `theme`, `verdict`,
  `confiance`, `ampleur`, `en_bref`, `mecanisme` [{etape, sens}], `pourquoi`, `reaction`, `nuance`, `surveiller`,
  `deja_dans_les_prix`. **Relue** (`valider`) : champs et valeurs, apostrophes ’, longueurs, « D'habitude, » ajouté au besoin, le
  mécanisme de 2 à 4 étapes qui finit sur « Nasdaq » (ajouté s'il manque ; à l'envers du verdict → `incoherent`), un texte qui
  contredit le verdict → `incoherent`, **un nombre (%, pb, Md, M, K, milliards, millions) absent du titre, du détail et du contexte →
  `chiffre`** (sauf 2 %, 25 pb, 50 pb), un conseil (« achète », « entre short », « place ton stop », « sors de ta position »…) →
  `conseil` ; un refus est gardé une heure. Mémoire par titre et par contexte (24 h, 500 au plus) et CDN (`s-maxage=86400`, l'adresse
  porte le contexte). La salle lit les deux formes (v1 : `sens` → `en_bref`, `raisonnement` → `reaction` ; `mtNxIANorme`) ; l'IA
  remplace le verdict, l'ampleur, le thème, la fiabilité, le mécanisme et les textes, sa nuance en tête (« déjà dans les prix » si elle
  le dit) ; les chiffres restent ceux du fil. Sans clé : `{ia:false, raison:'cle'}`, plus rien n'est demandé de la séance
  (`MTNX.iaKo`). La clé n'est jamais écrite dans une réponse ni dans un journal. **Coût estimé** (à valider) : 0,02 à 0,045 $ par titre
  expliqué (une fois pour tous les membres pendant 24 h) ; leviers : effort `low`, un modèle plus léger, l’IA seulement quand la
  lecture à règles n'est pas « sûre ».
- **Tests** : `mtnews.mjs` (sans navigateur : la batterie `mt-news-cas.json` — 633 titres, 18 annonces, écrits à la main, 100 % des
  attentes, aucun verdict à l'envers —, les 22 cas du contexte de la Fed, 12 tournures de la Fed, la pression politique, la menace
  écartée, une nomination, les unités, 9 formats de résultats, l'anglais seul = avec la traduction, la cohérence des textes sur ~500
  lectures — dont un chiffre tombé jamais lu comme des résultats —, les vrais titres de `mt-news.json`, les champs de Learning, la
  réaction observée sur des bougies fabriquées) ; `mtrade.mjs` (la plaque v2, « Comprendre ce chiffre » et son mécanisme, l'IA v2
  simulée, `api/explique` v2 sans réseau).
- **Choix validés par le chef de projet le 31 octobre 2026** (à confirmer avec l'utilisateur) : le verdict d'un chiffre d'activité
  selon le contexte de la Fed (« Lecture probable · selon le contexte de la Fed » ; inconnu ou statu quo : « À double tranchant ») ;
  inscriptions et JOLTS à double tranchant ; les seuils de surprise en écarts habituels et la table des `sd` ; le ton sur l'anglais
  seul ; la plaque v2 ; l'IA v2 écrite et prête (activer : poser la clé) ; la réaction observée ; les nouveaux indicateurs hors de
  Learning (`MT_NX_IND2`) ; « Ce qu'en dit le fil ». **Restent à valider avec l'utilisateur** : la table des indicateurs (sens,
  ampleurs, écarts habituels), le lexique (mots, poids, seuil d'« Important »), l'activation de l'IA (la clé, son coût) ; les
  conditions d'usage du RSS de FinancialJuice et de Google Traduction avant d'ouvrir à tous.

**La bibliothèque** (`outils/trading/biblio.js` et `biblio.css`, préfixe `mtBib`, état `MTB` ; demande de l'utilisateur :
« une bibliothèque ultra complète sur l'ensemble du trading… des graphiques ») — le bouton « Bibliothèque » de la barre (à
côté de Personnaliser ; le plein écran se cache sous 520 px) ouvre `#mt-bib` (`mtBibOuvrir`, plaque de verre, plein écran
sous 860 px, la salle `inert`, focus gardé dedans, Échap ferme et rend le focus au dernier bloc ajouté — sinon au bouton) :
recherche sans accents (« cpi », « 10 ans »), **rail des catégories** (flèches, Début, Fin ; « Macro US » a ses sous-rubriques
Inflation, Emploi, Croissance, Immobilier, Confiance), puis **une carte par élément** (`mtBibCarte` : icône et liseré à la
couleur de sa catégorie, nom, phrase en français, **aperçu vivant** — mini-courbe, ou barres autour de zéro pour une série macro,
chargé quand la carte paraît, `mtBibObserver` —, dernier chiffre et variation, « Ajouter » / « Ajouter encore », « Déjà dans ta
salle ×N », « Voir »). **116 éléments** (`MT_BIB`, `mtBibDef`) en 11 catégories (`MT_CATS`, chacune la couleur d'un bloc fixe de
même nature : Indices US 8 azur des niveaux, Taux 14 sépia, La Fed 5 framboise, Volatilité et sentiment 14 rose
du mouvement, Macro US 28 violet du chrono, Actions et secteurs 14 bleu des poids lourds, Matières premières 7 orange, Devises 8
argent, Crypto 3 magenta, Monde 10 acier, Outils et comparaisons 5 lavande). Types (`MT_BT` → `mtBib*`) : **actif** (Lightweight
Charts, ligne ou bougies, à l'unité de temps — 5 min par défaut —, dernier cours, variation, réticule ; le graphique libre et
« Un actif au choix » prennent un symbole Yahoo, `mtSymNorme` : « es » → `ES=F`, « nvda » → `NVDA`), **rendement**, **courbe**, **pente**, **Fed**
(probabilités, trajectoire), **macro** (`mtBibMacroBloc` : niveau, variation sur un mois ou un an selon la série, Dernière /
Précédente / Sur un an / **Prochaine** — lue dans l'agenda Forex Factory par l'expression `ff` de l'élément —, « Pour le NQ » :
ce qu'un chiffre fort ou faible fait d'habitude, jamais un conseil ; barres neutres, jamais vert / rouge), put / call du CBOE,
peur et avidité de CNN (`mtBibFg`), structure par terme du VIX, Nasdaq 100 (plus fortes hausses et baisses, largeur, résultats
à venir), secteurs, monde, **performance relative** (en % depuis la première bougie affichée, qui suit le glisser ; 1 h par
défaut, comme un **rendement**), **corrélation glissante** du NQ (20 / 60 séances, une clôture par
jour), liste de cotes. Les prix seuls sont vert / rouge plein ; un taux, un indice de sentiment ou un chiffre macro est neutre ou
à la couleur du bloc ; aucune flèche « acheter / vendre ». **Chaque ajout est un bloc de la grille** comme les autres (bougé,
redimensionné, masqué — pastille à sa couleur —, et **retiré** : « Retirer de ma salle » dans Personnaliser ou ses réglages,
`mtBibRetirer` → `jdConfirmer`), posé en bas de la colonne la plus courte ; **plusieurs fois le même avec d'autres réglages** :
`pref.biblio = {'bib-xxxxxxx': {e (l'élément), r (réglages : u, per, style, sym, vue, syms, avec, fen), n}}` (`mtBibPropre`,
`mtBibReglages`), dans `jd-mt`. Réglages par la roue de l'en-tête du bloc (`.mt-bb-r`, `mtBibReglages_`) ; l'unité de temps (ou
la période) en sélecteur segmenté d'Apple sous le titre. `mtBlocInfo(b)` = `MT_BLOCS[b]` ou l'instance (`mtBibInfo`). Rendu
détaché puis posé, redessiné seulement si la donnée a changé (signature) : le réticule reste ; relu chaque minute (`mtBibMinute`). Graphiques : `mtGraphe` (Lightweight
Charts par `sgLib`, Geist, réticule blanc, molette laissée à la page, heure de Paris ; SVG en secours) et `mtSvgLigne` (SVG maison,
survol). **Une source muette ne casse jamais un bloc** : « Source indisponible · HH:MM » en pastille, le reste du bloc tient.
**Les unités de temps** (demande de l'utilisateur, 19 octobre 2026 : « le graphique du Nasdaq et tous les autres graphiques
avec du 5 minutes, 15 minutes, 1 heure et 4 heures ») : le graphique des obligations US, chaque **actif**, chaque **rendement**
et la **performance relative** ont, à la place des périodes, le sélecteur **5 min · 15 min · 1 h · 4 h · Jour · Semaine**
(`mtUniRail`, le sélecteur segmenté d'Apple, ← → Début Fin, `mtRailTouche`) — 5 min sur cinq jours, 15 min sur un mois, 1 h
sur trois mois, 4 h sur un an, Jour sur deux ans, Semaine sur dix ans. Le graphique s'ouvre sur ses 100 à 200 dernières
bougies (`mtUniN`) ; **on remonte le temps en le faisant glisser** (au doigt à l'horizontale ; la molette fait toujours
défiler la salle) ; sa place est gardée le temps de la visite (`MTG.vues`) ; au bord où il continue, les heures de l'axe
s'effacent en fondu (`mt-g-ga` / `mt-g-gd`). **Le 4 h** est réuni dans `api/serie.js` (`agreger4h`, `ancreDe`) à l'heure de
la place, changements d'heure compris : un future du CME sur la journée de New York (18:00, 22:00, 02:00… ; la dernière
s'arrête à 17:00), une action ou un indice sur sa séance (9:30, 13:30), la crypto sur minuit UTC, le reste sur 18:00 à New
York. **La variation** : de 5 min à 4 h, la séance face à la clôture d'avant ; en Jour et en Semaine, les bougies affichées
(« sur les 100 séances affichées », « du 1 avr. 2026 au 17 août 2026 »), qui suivent le glisser. Réglages `r.u` et
`pref.obl.u`, les anciennes périodes reprises (`MT_PER_UNI`). Restent en périodes (des clôtures ou des tableaux) : les pentes,
les séries macro, la corrélation, les secteurs, le monde, la liste de cotes, la structure du VIX, le put / call, la peur et
l'avidité, la Fed, la courbe des taux, le Nasdaq 100 ; les petites courbes gardent la leur. **Choix validés par l'utilisateur**
(19 octobre 2026 : « Je valide tes choix, c'est parfait ») : 5 min par défaut (1 h pour un rendement et la performance
relative), la performance relative en % depuis la première bougie affichée (plus la base 100), l'ouverture sur les 100 à 200
dernières bougies, le fondu des heures de l'axe, les rendements de 5 min à 4 h seulement pendant leur séance de Chicago (rien
la nuit sur le 3 mois, le 5, le 10 et le 30 ans) et le 2 ans sur cinq séances au plus, le 4 h calé sur la journée du CME.
**Données** : `api/serie.js` (Yahoo `v8/chart` — `?s=SYM&i=5m|15m|1h|4h|1d|1wk`, bougies à l'unité ; l'ancienne forme
`?p=1J…10A` gardée pour le cockpit Swing et la Communauté — et `spark` — `?l=` jusqu'à 20 symboles, clôtures, `&i=` ou `&p=`
—, CDN de 60 s à 6 h selon l'unité ; non documenté), `api/macro.js` (`?id=` / `?l=` jusqu'à 12 ; `M` = 33 séries : BLS —
les pages `data.bls.gov/timeseries`, l'API v1 sans clé en secours, quota bas —, DBnomics pour le BEA et la Fed (PCE, PIB,
revenus, production industrielle, M2, bilan de la Fed), Census (ventes au détail, mises en chantier, permis, ventes et prix des
maisons neuves : zip des séries, lu sans bibliothèque), DOL (inscriptions au chômage), université du Michigan (CSV), Fed de New
York (Empire State — l'ISM n'est pas public —, taux effectif), CBOE (put / call, fichiers de leur CDN, non documentés), CNN
(peur et avidité, non documenté) ; caches mémoire 1 à 3 h, CDN 1 à 6 h), `api/taux.js` `q=histo`, `api/marche.js` `q=ndx` /
`q=resultats100` (API publique de Nasdaq, non documentée). Muets ou refusés au relevé : FRED (depuis Vercel), les fichiers
de téléchargement du BLS (403), le BLS de DBnomics (arrêté à janvier 2025), l'ISM, la NAR et la FHFA, l'API du Census (clé),
le RVX et le MOVE de Yahoo. Test : `mtbiblio.mjs` (sources sur relevés réels `mt-biblio.json` du 13 octobre 2026, les unités
de temps sur des bougies fabriquées `mtfab.mjs` — séances, week-ends, changements d'heure —, les deux blocs des taux, la
bibliothèque, les 36 types dans la salle, réglages, sources muettes, clavier, mobile).

**Le calendrier : les pays et l'impact** (le calendrier du chrono, partie 1 ; `mtCalFltHTML`, `mtImpGlyphe`, `trading.css`,
`clair.css` ; demande de l'utilisateur, 31 octobre 2026 : « améliorer le filtrage par pays qu'il soit plus visible, modifier
également pour le calendrier des annonces de mettre comme sur forex factory le niveau d'importance rouge orange ou jaune ») :
- **Deux rangées toujours visibles** sous les jours ; plus de bouton « Filtres » ni de panneau (`.mt-cf*`, `mtCalFiltres`, sa
  clause d'Échap et `MT.cal.filtres` retirés). **« Pays »** (`.mt-cal-pays`) : « Tous » (le globe, `MT_ICO.globe`), puis neuf
  pays dans l'ordre de `MT_PAYS_CAL` (`[devise, pays, monnaie, drapeau]` : USD, EUR, GBP, JPY, CNY, CAD, CHF, AUD, NZD ;
  `MT_DEVISES` en découle, `pref.cal` inchangé, aucune migration), chacun son drapeau, son code et le nombre de ses annonces du
  jour montré (avec le filtre d'impact) ; un pays sans annonce pâlit (`.vide`, drapeau à 50 %) et reste cliquable ; le pays et
  sa monnaie en bulle (« États-Unis · dollar »), « États-Unis (USD) : 7 annonces ce jour-là » lu. **« Impact »**
  (`.mt-cal-imp`) : Fort · Moyen · Faible · Férié, chacun son glyphe, sa couleur dite en bulle (« Rouge : fort impact, les
  annonces qui font le plus bouger le marché », « Orange : impact moyen », « Jaune : impact faible », « Gris : jour férié »),
  lu « Impact fort »… Les États-Unis seuls par défaut, comme avant ; « Tous » ; le dernier pays retiré = tous ; le dernier
  impact reste. Gardé dans `pref.cal = {dev, imp}` (`jd-mt`, `mtCalPropre` : une devise inconnue tombe, une liste vide = tous).
- **Les drapeaux**, dessinés par Minotor (18 × 12, simplifiés pour se lire de 16 à 20 px, aucune image d'un autre site), en
  `<img class="mt-drap" alt="">` d'une adresse `data:` calculée une fois (`MT_DRAP_URI`, `mtDrapeau`) : jamais un emoji (Windows
  ne les dessine pas), une image que les gardes du style laissent (`v12.js`, `vert.mjs`, `orplein.mjs`) ; une devise inconnue a
  un drapeau gris ; « Monde » (`pays` = `All`, les réunions du FMI) a le globe (`mtCalMarque`, `mtPaysNom`).
- **Une barre d'outils par rangée** (`role=toolbar`) : un seul arrêt de Tab (le dernier bouton de la rangée qui a eu le focus,
  `MT.cal.pf.p` / `.i`, oublié à l'ouverture de la salle ; sinon le premier choisi) ; ← → Début Fin passent d'un bouton à
  l'autre sans rien choisir (`mtCalBarreTouche` ; le bouton se montre hors du fondu, `scroll-padding`), Espace ou Entrée
  choisit, le focus reste après le redessin (`data-mf`) ; après un choix, `#mt-vif-p` dit « Calendrier : États-Unis et zone
  euro · tous impacts · 8 annonces ce jour-là. » (`mtCalResume`, `mtCalDit`).
- **Une rangée qui ne tient pas défile** au doigt (`scroll-snap` de proximité) ; ce qui dépasse s'efface en fondu (`d-g` /
  `d-d`, `mtCalRailBords`) ; elle **garde sa place** d'un redessin à l'autre (`MT.cal.cpx`, `mtCalRail` ; `mtCalRailsPoser`
  juste après chaque dessin du chrono, puis avec la liste — `mtCalPlacer` — et à son `ResizeObserver` ; la première fois, le
  premier pays choisi se voit ; une rangée pas encore à sa largeur attend). **À la souris** (une molette ne fait pas défiler
  en largeur), au survol, une flèche de verre de chaque côté où il reste des pastilles (`.mt-cal-fl`, `mtCalDefiler` : les deux
  tiers de la largeur, sans glisser en mouvement réduit ; ni arrêt de Tab ni lecteur d'écran, le clavier a ses flèches ; rien
  au doigt). Le nom des rangées à gauche dès 520 px de bloc ; tous les pays en vue dès ~860 px ; **sur une seule ligne dès
  1 240 px** (mesuré : 793 px de pays, 308 d'impact ; avant, la rangée des pays aurait défilé pour gagner 40 px de haut).
- **La liste** : en-tête « Heure · · Pays · Annonce · Réel · Prévu · Préc. » ; chaque ligne, le glyphe de l'impact
  (`.mt-cal-i`), le drapeau et le code (`.mt-cal-d`, son texte reste le code ; une colonne de 56 px, où « Monde » se lit en
  entier à côté du globe ; le drapeau seul sous 440 px de bloc ; au-dessus
  du bouton de la ligne pour que sa bulle — le pays et sa monnaie — se lise, un clic dessus ouvre l'annonce, `mtCalLigne`), et
  pour le lecteur d'écran « · impact fort · États-Unis » à la fin du bouton (`.mt-sr` : « CPI m/m » reste le début de son
  texte). Le titre dit le jour : « Mercredi 14 oct. · 9 annonces ». Les annonces passées gardent glyphe et drapeau à 50 %.
- **L'impact en rouge, orange et jaune, une exception voulue aux couleurs de l'app** : rouge `#FF453A` (fort, le rouge des
  pertes, comme avant), orange `#FF9F0A` (moyen : l'orange d'Apple, pas l'orange maison `#FF9F43` qui dit l'attente), jaune
  `#FFD60A` (faible, jamais l'or de la marque), férié gris ; en clair `#FF3B30` / `#FF9500` / `#FFCC00`, le jaune cerné d'un
  filet (`clair.css`) ; variables `--mt-imp-*` sur `#mt`. **En barres de niveau** (`mtImpGlyphe(k)`, `k` = `mtImpK(e)` : 3
  barres rouges, 2 orange, 1 jaune, comme un signal ; le férié, une page de calendrier grise) : lisible sans les couleurs ; le
  lecteur d'écran entend `mtImpMot` (« impact fort »… « jour férié »). En `<svg>` (`orplein.mjs` laisse les svg ; `.mt-chip
  svg` le cernait de blanc : `stroke:none`). La plaque d'explication d'une annonce (`news.js`) peut le poser aussi (garde
  `typeof mtImpGlyphe`). Jamais le nom du site d'origine de cette convention à l'écran ni dans `index.html`.
- **Le filtre ne vaut que pour la liste** : le chrono, le compte à rebours plein écran, le briefing et les bulles restent sur
  les annonces américaines (`mtEvts`) ; les jours gardent un point rouge par annonce forte (`--mt-imp-fort`).
- **La carte réduite** (seuils mesurés sur le conteneur, `trading.css`) : le titre et « Impact » partent quand ils laisseraient
  moins de trois lignes à la liste (483 / 477 / 454 / 414 px sous 380, 900, 1 240 px et au-delà — dès 1 240 px « Impact »
  partage la ligne de « Pays » et reste), « Pays » quand elle en laisserait moins de deux (367 / 362 / 338), le calendrier quand
  il n'en tient plus une (277 / 272 / 248). Tests : `mtrade.mjs` (et 390 844, `JD_CLAIR=1`), `mtaille.mjs`.
- **À valider avec l'utilisateur** : les barres de niveau plutôt qu'une pastille ronde ; l'orange d'Apple (et non l'orange
  maison) ; « Impact » avec Fort · Moyen · Faible · Férié, « Pays » avec le code et le drapeau (le nom en bulle) ; les États-Unis
  seuls par défaut ; les flèches de verre à la souris ; une seule ligne seulement dès 1 240 px de bloc ; le dessin des drapeaux.
