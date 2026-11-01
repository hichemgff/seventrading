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
  - "outils/tests/mtnewsaff.mjs"
  - "outils/tests/mt-news*.json"
---
# Le Mode Trading : les news expliquées (partie 3 sur 4)

Déplacée de la partie 2 (`trading-2.md`) le 31 octobre 2026, telle quelle, pour que chaque partie reste sous 40 000 caractères.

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
  la pastille. **Les négations** (`mtNxTon(T, txt)` → `{p, n, neg, contraste, cond}`) se comptent dans la proposition qui précède le
  signal (`mtNxPortee`, `mtNxNegs`) : voir « La red team n° 1 » (note `trading-4`) ; après « but / however / although » les signaux comptent double ; une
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
  holding rates steady », « positioned to wait », « keep inflation elevated » (garder les taux, une pause, attendre — des signaux faibles, `MT_NX_FAIBLE`,
  quand ils sont seuls — suivent le contexte de la Fed : faucon quand le marché attend des baisses ou ne sait pas, neutre quand il attend un statu quo,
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
  compté en remontant depuis un signal de `MT_NX_LEVE_OBJ` (frappes, interdiction, droits de douane, QT, baisses,
  trêve… ; `mtNxLeves`, voir « La red team n° 1 ») le renverse ; le passif aussi ; un apaisement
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
- **Les red teams n° 1 et n° 2** (31 octobre 2026 : les négations comptées, les reculs en chaîne, les mots masqués, la fiabilité
  resserrée, leurs mesures et leurs limites) : la partie 4 de cette note (`trading-4.md`).
- **Tests** : `mtnews.mjs` (sans navigateur : la batterie `mt-news-cas.json` — 1 601 titres, 34 annonces, écrits à la main, 100 % des
  attentes, aucun verdict à l'envers —, les 32 cas du contexte de la Fed, 12 tournures de la Fed, la pression politique, la menace
  écartée, une nomination, les unités, 9 formats de résultats, l'anglais seul = avec la traduction (411 titres), les textes des red
  teams n° 1 et n° 2 (liquidités, adjudication, grève, acteur sous-entendu des droits de douane, coûts, barre, « mais » non lu ;
  jamais « Lecture sûre » avec plus d'un mot de contenu non lu), la cohérence des textes sur 1 995 lectures — dont un chiffre tombé
  jamais lu comme des résultats —, les vrais titres de `mt-news.json`, les champs de Learning, la réaction observée sur des bougies
  fabriquées) ; `mtrade.mjs` (la plaque v2, « Comprendre ce chiffre » et son mécanisme, l'IA v2
  simulée, `api/explique` v2 sans réseau).
- **Choix validés par le chef de projet le 31 octobre 2026** (à confirmer avec l'utilisateur) : le verdict d'un chiffre d'activité
  selon le contexte de la Fed (« Lecture probable · selon le contexte de la Fed » ; inconnu ou statu quo : « À double tranchant ») ;
  inscriptions et JOLTS à double tranchant ; les seuils de surprise en écarts habituels et la table des `sd` ; le ton sur l'anglais
  seul ; la plaque v2 ; l'IA v2 écrite et prête (activer : poser la clé) ; la réaction observée ; les nouveaux indicateurs hors de
  Learning (`MT_NX_IND2`) ; « Ce qu'en dit le fil ». **Restent à valider avec l'utilisateur** : la table des indicateurs (sens,
  ampleurs, écarts habituels), le lexique (mots, poids, seuil d'« Important »), l'activation de l'IA (la clé, son coût) ; les
  conditions d'usage du RSS de FinancialJuice et de Google Traduction avant d'ouvrir à tous.

**Le sens calibré et le marché qui tranche** (`outils/trading/news-affiche.js` et `news-affiche.css`, injectés juste après
`news.*` ; préfixe `mtNxA`, réglages `MT_NX_A` ; demande de l'utilisateur, 31 octobre 2026 : « je n'utiliserai pas l'API de Claude
pour les news, mais améliore ça quand même, trouve un moyen ») — sans IA ni service payant, deux garde-fous posés sur l'affichage ;
le moteur (`mtNxLire`, `mtNxLireEvt`, `mtNxLecture`) ne change pas. Les fonctions d'affichage de `news.js` sont enveloppées, chacune
appelle l'ancienne une seule fois : `mtNxPilHTML`, `mtNxMetaHTML`, `mtNxContenu`, `mtNxHTML`, `mtNxDire`, `mtNxMaj`. Deuxième
version (31 octobre au soir), après une relecture indépendante qui avait refusé la première (`news-v3-revue.json`).
- **Le jeu scellé et sa règle d'or** : `outils/tests/mt-news-scelle.json`, 200 titres et annonces écrits et étiquetés **à l'aveugle**
  par une équipe rouge indépendante (point de vue d'un trader macro, contexte de la Fed inconnu ; inflation jugée contre le consensus,
  jamais contre le précédent). **Ne jamais régler le moteur (`news.js`, ses lexiques) sur ces cas, ni les verser dans
  `mt-news-cas.json`** : ils ne servent qu'à mesurer. Une étiquette se conteste dans un rapport, jamais dans le fichier (son empreinte
  est figée). Trois cas (sc002, sc006, sc168) sont identiques à des cas de la batterie écrits avant lui (H6-79, H10-21, Q18) : hors de
  la mesure, qui compte **197 cas**. Aucun de ses titres ailleurs : ni témoin d'un test, ni donnée, ni note (le contrôle lit tous les
  fichiers d'`outils/tests` et des notes, sans la ponctuation ni la casse). Un cas décrit hors du jeu (un rapport, une relecture) entre
  dans `reveles` de `mt-news-neufs.json` : compté tant que `news.js` garde son empreinte, **hors de la mesure dès qu'il change** (24 le
  31 octobre). À un ingénieur des règles, ne donner que des comptes par catégorie.
- **Le sens mesuré** : un verdict (▲ ▼ ● ◆) ne s'affiche que dans une catégorie qui, sur le jeu scellé, a **au moins 15 cas, au moins
  95 % de lectures acceptables et aucun sens à l'envers** (`MT_NX_A.regle`, `juste`, `minCas`). Catégorie = la nature du titre telle que
  le moteur la voit (`mtNxANature`, la liste de la relecture : `chiffre` — un chiffre américain publié « Actual … (Forecast …) » —,
  `annonce` (du calendrier, américaine), `fed-decision` (décision, communiqué, compte rendu), `fed` (propos de la Fed et autour : paris,
  pression politique, nomination), `resultats` (chiffrés), `entreprises`, `etranger` (un chiffre ou une annonce hors des États-Unis),
  `etranger-prose` (un titre que le moteur dit hors des États-Unis, sauf douane et géopolitique : séparés à la relecture finale —
  réunis, ils passaient la règle sans qu'aucun n'ait ses 15 cas), `commerce`, `geo`, `macro` (l'économie américaine en
  prose), `marche`, `budget-ia`, `bruit`) ; puis la sous-catégorie nature|fiabilité (`haute` « Lecture sûre », `moyenne`, `basse`). Une
  nature ouverte montre toutes ses lectures. **`contexte`** : un chiffre dont le contexte de la Fed a décidé le sens (`L.pen`) n'a
  jamais été mesuré (le jeu le suppose inconnu) → toujours fermé ; sous un contexte imposé, ces lectures contrediraient les étiquettes
  2 fois sur 12 (« inflation ») et 8 fois sur 12 (« croissance »). Restent hors de la règle : les scénarios du compte à rebours, une
  annonce avant son chiffre (« Selon le chiffre », « Selon le ton ») et une lecture de l'IA (inactive, jamais mesurée).
- **La mesure du 31 octobre** (moteur fusionné d'`integ-news`, `news.js` 0972de0d… ; `outils/tests/mt-news-neufs.json`, recopiée dans
  `MT_NX_A.mesure` que la plaque affiche) — [acceptables/cas, à l'envers] : **ouvertes** `annonce` 15/15 (haute 11/11, moyenne 4/4),
  `chiffre` 28/29 (haute 15/15, moyenne 12/13, basse 1/1) ; **fermées** `fed` 32/38, 3 à l'envers (moyenne 21/27) ; `resultats` 14/22,
  2 à l'envers ; `fed-decision` 10/13, 1 à l'envers ; `commerce` 12/13, 1 à l'envers ; `etranger-prose` 13/13 ; `macro` 9/12 ;
  `marche` 10/11 ; `entreprises` 6/9 ; `geo` 7/8 ; `budget-ia` 4/5 ; `bruit` 4/5 ; `etranger` 4/4. Au total 44 sens affichés sur 197 :
  43 acceptables, **aucun à l'envers** ; 153 « Non tranché », dont 7 qui auraient été à l'envers. Vrais titres du fil
  (`mt-news.json`) : 49 « Non tranché » sur 51 titres à pastille (96 %). Contrôle secondaire, les 109 titres neufs de la relecture
  finale (hors du dépôt) : 35 sens affichés, 34 acceptables, 0 à l'envers (avant la séparation, « etranger » en montrait 3 à
  l'envers : des détentes avec la Chine lues ▼). Ces chiffres sont une mesure, pas une promesse : 28 sur 29 ne garantit pas 95 %. La
  mesure d'avant (150 cas, moteur bd258f5) ne vaut plus : ses cas sont dans la batterie.
- **Le garde-fou** (`mtnewsaff.mjs`, à chaque lancement) : refait la mesure avec le moteur du moment et **échoue** si une catégorie
  ouverte passe sous la règle, si la mesure n'est plus celle de `mt-news-neufs.json` ni de `MT_NX_A.mesure`, si le jeu scellé a changé
  (empreinte), ou si un de ses titres apparaît ailleurs (tests, données, notes). Changer le moteur : refaire la mesure, la figer aux deux endroits,
  revoir la règle — et ne jamais regarder le jeu scellé pour corriger. Rouvrir une catégorie fermée : le décider avec l'utilisateur ;
  « etranger » demanderait d'abord un nouveau lot scellé d'au moins 15 chiffres et annonces hors des États-Unis (des décisions
  surprises de la Banque du Japon, de la BCE, de la Banque d'Angleterre, de la BNS, le taux de référence chinois).
- **« Non tranché »** (pas « Sens incertain » : c'est la lecture de Minotor qui n'est pas assez sûre, **jamais le titre qui serait
  ambigu** — jamais « ce titre peut se lire dans les deux sens ») : la pastille d'Apple, le ⇕ gris (`#AEAEB2`, `MT_NX_A.glyphe`, ni le
  ● ni le ◆), le texte blanc ; sa bulle « Pour le Nasdaq : non tranché par Minotor (propos de la Fed : sa lecture n'y est pas assez
  sûre) · … » ; le lecteur d'écran « Explication : non tranché par Minotor pour le Nasdaq (…) ; le marché l'a lu : …, NQ −0,60 % … ».
  Partout où passe la pastille (le fil, le briefing, le titre en grand, « Ce qu'en dit le fil », la plaque).
- **La plaque d'un titre non tranché** : la carte « Non tranché », puis **pourquoi, en clair** (`MT_NX_A.sous`, par nature : « Minotor
  ne tranche pas le ton de la Fed : sa lecture n'y est pas assez sûre. », « … la prévision et la réaction de l'action décident
  d'habitude. » ; « Minotor ne tranche pas ; le marché, lui, a tranché. ») et **ce qui a été mesuré**, lisible sans survol
  (`.mt-nx-cf` : « Propos de la Fed · 32 bien lus sur 38 titres d'essai, 3 à l'envers » ; sa bulle dit la règle et les catégories
  ouvertes) ; d'un sens affiché, la bulle de « Lecture sûre » dit aussi sa mesure. **Aucun mécanisme** ; « Ce qui s'est passé » dit
  le sujet sans le ton (`mtNxASujet` ; des résultats gardent leurs chiffres ; « Le communiqué de la Fed : ce qu'elle dit de la suite de
  sa politique. ») ; « La réaction habituelle » : « Selon la façon dont le marché le lit… » et **les deux lectures** (`mtNxALectures`,
  `MT_NX_A.deux` ; des résultats chiffrés : « Si le marché salue la publication » / « S'il la sanctionne » ; un chiffre selon le
  contexte : « S'il rassure sur l'économie » / « S'il fait craindre l'inflation », ou « S'il éloigne une hausse de taux » / « S'il fait
  craindre un ralentissement », les textes de `MT_NX_PEN`, le contexte gardé sans son penchant, la carte « ce chiffre pèse sur le
  Nasdaq ou le soutient ») ; un chiffre ou une annonce d'un autre pays : la phrase du moteur (« Un chiffre publié pour le Japon. »),
  aucune lecture, la décision d'une banque centrale « D'habitude, une décision attendue… bouge peu le Nasdaq ; une surprise peut le
  secouer… comme la Banque du Japon à l'été 2024. » (`MT_NX_A.etrBc`), jamais « aucun lien direct » ; partent les nuances qui lisent un sens
  (« réagit à l'inverse », « la tournure compte », « une barre à franchir », « garder les taux inchangés »). « Le titre ne nomme pas les
  États-Unis. » sans rien ajouter (le moteur le devine).
- **Le marché tranche** (`mtNxATranche` = `mtNxAMarche`, gardée par instant, + `mtNxAMelee`) : la réaction du NQ dans le quart d'heure
  qui suit un titre, une annonce tombée ou une annonce de la Fed passée — **une seule série** de bougies de 5 min pour tout le fil
  (`MTNX.rx['NQ=F']`, celle de la réaction observée), demandée toutes les deux minutes au plus. La fenêtre part du début de la bougie
  du titre, **ou de la suivante s'il tombe après sa 3e minute** ; nette au-delà de max(0,20 %, 2,5 × σ × √3), σ le plus grand de
  l'écart habituel des 3 heures d'avant et de celui de **la même heure de New York** (± 30 min, `mtNxANy` : le décalage gardé par heure,
  juste la semaine du changement d'heure). **Mesuré** sur le NQ du 14 au 19 octobre 2026 : 3 % des quarts d'heure ordinaires paraissent
  nets (5 % en séance). Rien pendant 3 minutes, après 24 h, marché fermé, source muette. **Jamais le mouvement d'une autre nouvelle** :
  une grande annonce américaine (impact fort, ou de la Fed) entre 15 minutes avant le titre et la fin de la fenêtre (exclue), une
  annonce d'une grande banque centrale étrangère (impact fort : décision, communiqué, conférence ; `MT_NX_A.banques`, `bc` ; la BCE de
  14:15 et sa conférence de 14:45 ne se mêlent pas aux chiffres américains de 14:30) ou un autre titre urgent du fil (ou un chiffre,
  des résultats importants, une décision de taux étrangère même sans niveau) entre 5 minutes avant et la fin ; pas
  **la même publication** (`mtNxAPub`, `MT_NX_A.publi` : le rapport sur l'emploi — NFP, chômage, salaire horaire —, le PIB, son prix et
  le PCE du trimestre, l'ISM et ses prix payés, le PCE avec les dépenses et les revenus, le Michigan ; sinon la famille ; à 2 minutes
  près : le CPI du fil et celui du calendrier), pas la même banque centrale (dans toute la fenêtre : son heure est approximative au
  calendrier), pas le même orateur. Alors : aucune marque, aucune lecture retenue, et en tête de la plaque « **Impossible d'isoler ce
  titre** · le marché a bougé avec l'annonce « Inflation (CPI) » de 14:30 · NQ … » (« … l'annonce « BoJ Policy Rate » », « … la
  décision de taux de la Banque du Japon de 04:00 »).
  Sinon : « Le marché l'a lu : ▼ plutôt défavorable · NQ −0,60 % dans le quart d'heure après 15:35 », « … à l'inverse », « Le marché
  n'a pas tranché · …, dans son bruit habituel » ; le fil : la capsule « ▼ Marché » après « Non tranché » (sa réaction entière dans
  `.mt-sr` et sa bulle). **Un sens affiché que le quart d'heure a suivi** : « Le marché réagit à l'inverse de l'habitude » devient
  « Depuis, le marché est reparti dans l'autre sens. » (`mtNxAAccord`). Jamais « différé » ni « retard », jamais un conseil.
- **Tests** : `mtnewsaff.mjs` (le garde-fou, la mesure, le contrôle des fuites et les cas révélés, le contexte, les deux natures
  étrangères — la Banque du Japon, une détente avec la Chine —, la pastille et ses mots, les deux lectures sur ~450 titres, le marché
  sur des bougies fabriquées — horloge figée au 14 octobre 15:00 UTC : seuil, fenêtre d'un titre en fin de bougie, CPI à 14:30 et titre
  à 14:31, le rapport sur l'emploi, le PIB et l'ISM qui ne se mêlent pas à eux-mêmes, la Banque du Japon à 14:30 et Logan à 14:31,
  l'heure de New York le 2 novembre ; puis la page : Bowman une minute après l'ISM des services, sans marque) ;
  `mtrade.mjs` lit « Non tranché » et la ligne mesurée sur la plaque de Trump.
- **À valider avec l'utilisateur** : la règle et le taux de « Non tranché » (96 % des titres à pastille du vrai fil, 86 % avant la
  relecture finale) ; les natures ouvertes (les chiffres américains et les annonces du calendrier seulement) ; le contexte de la Fed
  fermé ; « Non tranché » et la ligne mesurée sur la plaque ; « Impossible d'isoler » ; le seuil du marché ; l'IA hors de la règle ; la
  Communauté (`cmMacNews`, `publier.js`) montre encore le verdict brut du moteur. **Pour le moteur** (sans le jeu scellé) : une
  détente avec la Chine (« China ends military exercises around Taiwan ») lue comme des tensions ; tout chiffre étranger lu ● en
  « Lecture sûre », même une décision de banque centrale qui surprend (la Banque du Japon à 0,75 % contre 0,50 %).
- **La Communauté suit la même règle** (`outils/communaute/publier.js`, `cmVerdictDe(A)` → `'inc'` quand `mtNxAIncertain(A)` ; `cmVerdictHTML('inc')` = « Pour le Nasdaq : Non tranché », le glyphe `MT_NX_A.glyphe`, le gris du neutre) : une news ou une annonce jointe à une publication, et la liste où on la choisit ; une publication garde le sens écrit au moment où elle a été publiée. Test : `mtnewsaff.mjs`.
