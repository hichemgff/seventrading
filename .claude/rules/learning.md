---
paths:
  - "outils/apprendre/**"
  - "outils/tests/learning.mjs"
  - "outils/tests/dico.mjs"
  - "outils/tests/lexique.mjs"
---
# Learning, le dictionnaire et le survol

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Learning, la bibliothèque du trader (`outils/apprendre/` : `learning.js`, `learning.css`, `lecons-*.js`, et le dictionnaire `lexique.js`, `dico.js`, `dico.css`)

Demande de l'utilisateur (23 octobre 2026) : « refais la section dictionnaire, nomme-la **Learning** et mets le dictionnaire
dedans ; une bibliothèque de connaissances sur le trading » (le nom anglais est son choix). Le menu : **Learning** seule, après
Cycles et avant Communauté (`data-view="learning"`, symbole `book` de `JD_V2_SF`, icône `learning` de `JD_V2_ICONES` ; plus de
titre « Apprendre »). La vue `learning`, un seul hôte `#lrn` (`data-casse="non"`) dans `#view-learning`, dessiné par `lrnRendre`
(préfixe `lrn`, état `LRN = {onglet, page, ray, niv, q, sel, pos, retour, io, qz, lq, ouvertA, _garde, _sync, _cible}`).
**L'ancienne vue `dico` n'existe plus** : `switchView('dico')` ouvre Learning sur son onglet Dictionnaire (un ancien lien, la
palette, G puis D). La palette ⌘K : « Learning » (groupe Aller à) ; quand on cherche, chaque terme (groupe « Lexique »), chaque
leçon et chaque parcours (groupe « Learning », `q:1`). L'aide : G puis L (Learning), G puis D (Learning · Dictionnaire). L'admin
compte la page `learning` (`ADM_PAGES`) et la fonction « Learning (leçons, cartes et quiz) » (`ADM_FX` `dico` : cartes, quiz,
leçons lues, quiz des leçons). Des définitions et des méthodes décrites, **jamais un conseil d'achat ou de vente ni une promesse
de gain** ; une règle de prop firm se dit « selon la firme ».
- **Le pupitre** `.lrn-salle` (le verre du site ; le mot « LEARNING » géant, le seul de la page, `.lrn-s-mot` dans la liste des
  mots géants d'`apple.css`) : « Learning · 63 leçons · 268 termes · 44 annonces », « La bibliothèque du trader » et sa phrase,
  **la recherche de toute la bibliothèque** `#lrn-q` (combobox, jamais redessinée : elle garde la main ; la liste `#lrn-res`,
  options `lrn-r-N` rangées en groupes `.lrn-res-g` — Leçons, Dans le dictionnaire, Prop firms, Parcours — ; sans accents ni
  casse, le titre d'abord, `lrnChercher` / `lrnScoreL` ; flèches, Entrée, Échap ferme puis vide ; dans l'onglet Dictionnaire, elle
  cherche les termes seulement et filtre la liste, `DICO.q`), et **ta progression** (`lrnHautMaj` : leçons lues dans l'anneau
  d'Activité, parcours finis, termes appris, série). Puis **quatre onglets** (`LRN_ONGLETS`, le sélecteur segmenté d'Apple
  `.lrn-tabs`, `role=tablist`, ← → Début Fin : le focus suit et l'onglet s'ouvre, `lrnOnglet(k, {focus, haut})` ; au téléphone,
  leur nom court — Accueil, Leçons, Lexique, Réviser) :
  - **Accueil** (`lrnAccueilHTML`) : « Commence ici » (le parcours « Débuter en prop firm ») ou **« Reprendre »** (la leçon en
    cours, `data.apprendre.der`, et son parcours, `lrnPcEnCours`) ; **les parcours** (`LRN_PARCOURS`, 9 : Débuter en prop firm,
    Maîtriser son risque, Du challenge au payout, Comprendre les futures, Lire le marché, Trader les jours d'annonces, Le mental
    du trader, Mesurer pour progresser, Passer au swing ; chacun son anneau « lues / N ») ; **Aujourd'hui** (la leçon du jour,
    `lrnDuJour` : une par jour de Paris, `(jour × 53 + 11) mod N`, hors stratégies ; le terme du jour du dictionnaire,
    `dicoDuJour`) ; **les rayons** (12 tuiles, `LRN_RAYONS`) ; **réviser** (cartes mémoire, quiz du lexique, quiz des leçons).
  - **Bibliothèque** (`lrnBiblioHTML`) : les rayons en pastilles (Tous, chacun, « Signets » `_sig`) et le niveau en sélecteur
    segmenté (Tous · Débutant · Intermédiaire · Avancé, `role=radiogroup`) ; une carte par leçon (`lrnCarteHTML` : rayon, niveau,
    minutes, état — commencée, lue —, signet) ; **l'annuaire des annonces** (rayon `annonces`, automatique : les 44 indicateurs
    de `MT_NX_IND` du Mode Trading, par famille, impact et verdict pour le Nasdaq, `lrnAnnLigneHTML`) ; **les prop firms, une par
    une** (rayon `firmes`, automatique : les firmes du comparateur, un clic ouvre son guide, `lrnFirmeOuvrir` →
    `cpfAller('guide', id)`).
  - **Dictionnaire** : le lexique de `dico.js` (voir plus bas) sous le titre « Le dictionnaire du trader ».
  - **Entraînement** : six instruments (`lrnKsMaj` : leçons lues, termes appris, à revoir aujourd'hui, série, quiz du lexique,
    quiz des leçons), les cartes mémoire et le quiz du lexique (`dico.js`), puis **le quiz des leçons** (`lrnQzLancer`, `#lrn-qz` :
    dix questions des quiz des leçons, tes leçons lues d'abord, deux au plus par leçon ; touches 1 à 4 ; chaque réponse expliquée et
    « Relire la leçon » ; la correction, erreurs d'abord, chacune avec sa leçon ; le record, `lquiz`).
- **Les leçons** (`window.LRN_LECONS`, un fichier par rayon : `lecons-prop`, `-risque`, `-futures`, `-ordres`, `-marche`,
  `-macro`, `-mental`, `-progres`, `-swing`, `-strategies` ; **63 leçons** — 10, 7, 6, 4, 7, 5, 6, 5, 3, 10 —, 24 pour débuter,
  31 intermédiaires, 8 avancées ; 189 questions, 43 exemples chiffrés, 23 tableaux, 32 schémas). Une leçon : `{i, r (rayon), n
  (niveau 1 à 3), t, s (chapeau), b (blocs), a (à retenir), q (quiz), d (termes du lexique), m (où ça sert dans Minotor), eq (une
  stratégie de l'équation)}`. Les blocs : `['h', titre]`, `['p', texte]`, `['l', [puces]]`, `['o', [étapes]]`, `['x', titre,
  [[libellé, valeur, ton]…], conclusion]` (un exemple chiffré : `ton` = `neg`, `ora`, `tot`…), `['i', type, texte]` (une note :
  savoir, attention, astuce, minotor, idee, origine), `['t', [colonnes], [[cellules]…], légende]` (un tableau), `['s', {t:…}]`
  (un schéma). Dans un texte : `**gras**`, `[[terme|libellé]]` (la fiche du lexique, `a.lrn-tl[data-ouvrir]`),
  `{{leçon|libellé}}` (une autre leçon, `a.lrn-ll[data-lrn-ouvrir]`) ; un quiz : `[question, [réponses], n° de la bonne,
  explication]` (les réponses dans un ordre fixe par leçon, `lrnOrdre`). Les montants « 3 000 $ », les apostrophes
  typographiques. **Les stratégies** (`eq` = un id d'`EQ_STRATS`, `outils/equation/strategies.js`) : la leçon y ajoute la méthode
  pas à pas, ses règles d'entrée, le marché qu'elle aime et ce qui la piège (`lrnStratHTML`). **Une annonce** (`ann-<clé>`,
  `lrnAnnonces` sur `MT_NX_IND`) : ce qu'elle mesure, pourquoi elle compte, pour le Nasdaq d'habitude — un chiffre plus fort, plus
  faible, et leur verdict (`MT_NX_V`) —, quand elle tombe (`LRN_ANN_QUAND`, heure de New York et de Paris), ses termes
  (`LRN_ANN_TERMES`).
- **Une leçon en pleine page** (`lrnOuvrir(id, {par, dePc, depuis})`, `#lrn-page` ; `#lrn-maison`, les onglets, caché) : sa barre
  collée sous la barre du haut (`lrnBarreHTML` : « ‹ Learning » — « ‹ Le parcours » quand on vient d'un parcours —, le rayon ou
  le parcours, « 3 / 10 », le signet, ‹ › vers la leçon voisine, la progression de lecture `#lrn-lb-pr`) ; l'en-tête (rayon,
  niveau, minutes de lecture `lrnMinutes`, état ; les étapes du parcours en traits `.lrn-art-pcs`) ; **le sommaire** à gauche dès
  1 180 px (`.lrn-toc`, la partie lue s'allume, `lrnProgMaj`) ; les blocs ; **À retenir** ; **le quiz de la leçon** (`#lrn-qzl`,
  souris, touches 1 à 4 ou A à D, chaque réponse expliquée, « Recommencer » ; le meilleur score gardé, `lecons[id].q` / `qt`) ;
  **Dans Minotor** (`LRN_MINOTOR` et `DICO_MINOTOR` : un clic mène à l'écran) ; **les termes de cette leçon** (`lrnTermesDe` :
  ceux qu'elle nomme et ceux de son texte ; la fiche du lexique, à son tour, propose « Dans Learning » : `lrnLeconsDuTerme`) ;
  la suite (la leçon suivante du rayon ou du parcours, « Parcours terminé »). **Elle est lue** quand sa fin (`#lrn-fin`) paraît
  (au moins 6 s après l'ouverture, `lrnObsDemarrer`) ou que son quiz est fini (`lrnMarquerLue` ; un lecteur d'écran l'entend,
  `#lrn-vif`). ← → passent à la voisine ; **Échap** (après la fiche d'un terme et la liste de la recherche) ou « ‹ » ramènent à
  l'endroit quitté (`lrnFermerPage` : l'onglet à sa hauteur, `LRN.pos`, le focus sur ce qui l'a ouverte, `LRN.retour` — gardé tant
  qu'on passe d'une page à l'autre ; une leçon ouverte depuis un parcours y revient, le focus sur son étape, `LRN._cible`). **Un
  parcours** (`lrnParcoursOuvrir`) : son anneau, « Commencer » / « Continuer · leçon 3 » / « Revoir depuis le début », ses étapes
  (lue, la suite). Le menu « Learning » ramène toujours aux onglets ; une autre vue range la page (`switchView` enveloppé).
- **Les schémas** (`lrnSchema`, SVG aux classes de la feuille — le mode clair les suit) : `calc` (un calcul posé en cases),
  `dd4` (les quatre drawdowns sur la même semaine), `barres`, `journee` (la journée de Paris, ses bandes et ses repères),
  `courbes`, `bougies`, `profil` (de volume), `ruine` (un tableau : les séries de pertes, `lrnSerieProba`). Largeur `lrnScW` (640 px,
  la largeur de l'écran moins 32 px au téléphone, 288 au moins) ; les étiquettes se placent sans se chevaucher ni sortir
  (`lrnPlacer`, `lrnBoite`, `lrnCoupe`, mesurées par `lrnLarg`). **Les tableaux** de trois colonnes ou plus dont les cases disent
  des phrases deviennent au téléphone une carte par ligne (`.lrn-tbl-c`, sous 620 px : chaque case précédée du nom de sa colonne,
  `data-l`).
- **Les données** (`lrnD`, dans `data.apprendre`, celles du dictionnaire) : `lecons = {id: {vu, lu (dates de Paris), q (meilleur
  score), qt (questions)}}`, `signets = [id]`, `der = {id, at}` (la dernière ouverte, « Reprendre »), `lquiz = {meilleur, faits,
  dernier, der}` ; une leçon lue et un quiz fini comptent dans la série du dictionnaire (`dicoSerieTouche`). Écrites par
  `dicoSauver` (`saveUserData`). **Un autre appareil qui écrit le document** (`jdSyncVue`, enveloppé) : une page ouverte reste
  ouverte (seul son état suit, `lrnEtatMaj`), les onglets se redessinent sans rejouer leur arrivée (`LRN._sync`).
- **Au style d'Apple** : le verre du site, la couleur d'un rayon (`--c`, `LRN_RAYONS[].c` : les teintes du lexique et du Mode
  Trading, ni vert, ni rouge, ni or) seulement dans ses tuiles d'icône ; le vert et le rouge pleins seulement pour juste / faux ;
  l'or pour la seule action principale (« Commencer », « Continuer », `.lrn-or`) ; symboles façon SF Symbols (`LRN_SF`, `lrnIco`).
  **En clair** (`clair.css`) : ce qui est posé à même la page (les blocs d'une leçon, les listes de l'accueil et de la
  bibliothèque) est une plaque blanche à l'ombre douce. Arrivée en cascade (`window.lrnEntree`, `lrnCascade`), rien en mouvement
  réduit ; au téléphone, cibles de 40 px. Injecté par `python3 outils/comparateur/injecte.py` (styles : `dico.css`, `learning.css`,
  `survol.css` avant `responsive.css` ; code : `lexique.js`, les `lecons-*.js`, `dico.js`, `learning.js`, `survol.js`, à la fin).
  **Piège de `clair.py`** : un commentaire posé juste devant un `@media` fait prendre le bloc pour une règle (les règles du bloc
  n'ont plus de jumelle claire : le sommaire de la leçon, blanc sur blanc) — un commentaire se met dans le bloc, après l'accolade.
- **Le dictionnaire, dans Learning** (`lexique.js`, `dico.js`, `dico.css` ; préfixe `dico` / `dc2-` — `dc-` est pris par les
  séances, `.pt` est globale, d'où `.dc2-pt`) : `dicoRendre` ouvre Learning sur son onglet ; le pupitre, la recherche et le terme
  du jour sont ceux de Learning.
  - **Les données** (`lexique.js`) : `DICO_CATS` (9 catégories, chacune à sa couleur d'identité — Prop firms azur `#74B2F8`,
    Risque magenta `#FD6CD4`, Ordres argent `#DCDFE5`, Futures bleu `#4F76E2`, Analyse violet `#A852F1`, Macro orange `#F87103`,
    Statistiques lavande `#C2B5FD`, Psychologie rose `#FDBDD7`, Outils acier `#8990A3`), `DICO_TERMES` (**268 termes** — « Données en différé » retirée le 29 octobre 2026, `{i, t,
    en, c, d, x, l, m, a}` : nom, nom anglais, catégorie, définition en 1 à 3 phrases, exemple chiffré, termes liés, endroit de
    Minotor, mots de recherche) et `DICO_MINOTOR` (clé → [libellé, ouverture]). Chiffres des contrats vérifiés (CME) : NQ 20 $ le
    point / 5 $ le tick de 0,25, MNQ 2 $ / 0,50 $, ES 50 $ / 12,50 $, MES 5 $ / 1,25 $, YM 5 $, RTY 5 $ le tick de 0,10, CL 10 $ le
    tick, GC 10 $ le tick ; heures en New York et Paris. Un terme ajouté : identifiant unique, liens qui existent, apostrophes
    typographiques.
  - **L'onglet** : les catégories en pastilles grises avec leur point et leur nombre (+ Favoris), l'index A → Z sur une piste
    grise (lettres vides éteintes), les cartes `.dc2-c` rangées par lettre (36 puis « Voir les N autres » ; une recherche les range
    par pertinence), l'étoile `dicoFav`. **La fiche** `#dc2-fiche` (la feuille de verre épais, posée sur `body`, z-index 2300,
    panneau à droite, bas d'écran sous 700 px) : catégorie, rang, définition, l'exemple, les termes liés, « Dans Minotor »,
    **« Dans Learning »** (trois leçons qui en parlent), la carte mémoire, Précédent / Suivant (← →), favori ; Échap, piège du
    focus, retour du focus. En se fermant, `dicoFermer` gèle le survol 700 ms (`window.JD_SURVOL_GELE`, 1er novembre 2026) : la souris
    laissée là où était la croix n'ouvre pas le menu de l'avatar de la barre du haut (`barre.js` le lit).
  - **Réviser** : **les cartes mémoire** (`dicoMcPreparer` : 12 par série, les dues d'abord ; la carte se retourne en 3D — Espace /
    clic ; « Je savais » = `n+1`, revient dans `DICO_INTERV[n]` jours — 1, 3, 7, 16, 35, 90 —, « À revoir » = `n=0` ; **apprise**
    à `n ≥ 2`) et **le quiz du lexique** (`dicoQzLancer` : 10 termes, distracteurs de la même catégorie, « quel terme ? » — le terme
    masqué, `dicoMasque` — ou « que veut dire ? » ; touches 1 à 4 ; le score dans l'anneau d'Activité ; la correction, « Revoir mes
    erreurs en cartes »). Vert / rouge pleins seulement pour juste / faux.
  - **Données** : `data.apprendre = {favs:[id], cartes:{id:{n, prochain}}, quiz:{meilleur, faits, dernier, der}, serie:{n, der,
    max}, …}` (`dicoD`) ; la série compte les jours où une carte a été répondue, un quiz fini ou une leçon lue.
- **Le dictionnaire au survol** (`outils/apprendre/survol.js` et `survol.css`, préfixe `lx`, état `LX` ; demande de l'utilisateur,
  16 octobre 2026 : « les termes qu'on retrouve dans Minotor Trading et qui sont dans le dictionnaire : quand il passe sa souris
  dessus, une explication du terme ») : partout dans l'app, un terme du lexique est souligné de pointillés discrets (le gris des
  libellés, `::highlight(jd-lex)` ; plus net sous la souris, `jd-lex-sur`) ; la souris posée dessus (380 ms), une bulle de verre
  (`#lx-bulle`, celle de macOS 26) dit sa catégorie (le point à sa couleur), son nom, son nom anglais et sa définition. **La bulle ne
  prend jamais la souris** (`pointer-events:none` : elle ne cache ni ne vole aucun clic) et se range dès que la souris quitte le terme
  (aussi au défilement, à un bouton enfoncé — rien pendant un glisser —, à Échap). **Un clic sur le mot ouvre sa fiche**
  (`dicoOuvrir`) — seulement là où un clic ne fait rien d'autre (`lxFicheAuClic` : le curseur n'y est pas la main, et rien autour n'a
  son propre clic, `LX_CLIC` : `onclick`…, `label`, `summary`, `tabindex`, `draggable`), et seulement si le texte sous le pointeur est
  dans la cible du clic (bug du 16 octobre 2026 : un bouton qui redessine son module au clic — le « + » de la branche dans la fiche
  d'un voyant de l'équation — laissait sous la souris un texte neuf, qui ouvrait la fiche du dictionnaire ; sa cible est alors sortie
  de la page), jamais pendant une sélection de texte ; la
  bulle le dit (« Clic sur le mot : sa fiche du dictionnaire ») et le curseur y est celui de l'aide (`html.lx-aide`) ; dans une carte
  ou une ligne qui s'ouvre, la bulle vient sans cette phrase et le clic garde son rôle. **Sans toucher au HTML des modules** : les
  surlignages de CSS (`CSS.highlights`, des `StaticRange` : rien n'est inséré, aucun `textContent` ne change — le test compare le
  HTML d'une vue au caractère près) et la position du texte sous le pointeur (`caretPositionFromPoint`, sinon `caretRangeFromPoint`) ;
  un navigateur sans surlignages garde la bulle, sans pointillés. Le texte est relu quand il change (`MutationObserver` sur `body`,
  par tranches de 5 à 14 ms quand le navigateur est libre, `requestIdleCallback`) ; un texte retiré part des surlignages
  (`lxElaguer`). **Les formes** (`LX_FORMES`, par identifiant du lexique ; 248 termes, ~480 formes ; `drawdown-perf` reconnaît « plus
  grosse baisse », le nom des Statistiques depuis leur refonte, à côté de « plus gros recul ») : jamais un mot courant seul
  (point, position, volume, solde, tendance, support, marge, discipline, routine, journal, plan, patience…), les sigles en majuscules
  seulement (`=ES`, `=MES`, `=NQ`, `=CPI`… : « tu es », « mes comptes »), des expressions pour les faux amis (« Take Profit » sans
  « Trader », « le range » / « du range » mais pas « Range ici », « à plat » mais pas « mis à plat », « longs » devant « / shorts »),
  pas « levier » seul (« le levier qui a le plus bougé » des Statistiques), « liquidité » au singulier (pas « les liquidités » de la
  Fed), ni « glissement » (le glisser-déposer), « consensus » (celui de Comparer), « Momentum » (une formule de Bulenox) ou
  « abonnement » seul (les abonnés de la Communauté) ; le pluriel vient seul, la forme la plus longue l'emporte (« drawdown EOD »,
  « perte max du jour »), identifiée à sa place dans le texte (`lxIdDe`, expressions collantes `y`) ; un terme n'est souligné qu'une
  fois dans un même texte (la bulle vient sur chacune de ses occurrences). **Jamais souligné** (`LX_HORS`) : champs, boutons, liens,
  `nav` (le menu), la barre du haut, la bande défilante, la palette, l'aide, les notifications, ce qui a déjà sa bulle (`data-tip`,
  `data-st`, `data-a2`), un terme que les Statistiques soulignent déjà (`data-def`, note `stats-2`), ce qu'une page écarte du survol (`data-lx="non"` :
  les puces du marché qui ont leur bulle, les tuiles et colonnes des Statistiques dont le terme est défini juste à côté), les listes et
  calendriers maison, `aria-hidden` (les mots géants), `inert`, les rôles interactifs, le
  dictionnaire lui-même et Learning (`#view-learning`, `#lrn` : ses leçons lient déjà leurs termes), l'admin, le monde, l'accès,
  le bilan et les certificats. Seulement à la souris (`hover:hover` et
  `pointer:fine`) et dans le nouveau design : rien au doigt, rien dans l'ancien thème. **Mon profil → Préférences** : « Définitions au
  survol » (`lxProfilHTML`, `lxBascule` ; `localStorage` `jdLexique` = `off` les coupe, sur cet appareil). Lire tout ce qu'une session
  de test affiche : ~100 ms en ~35 tranches, la plus longue ~10 ms. Injecté juste après `dico.js`. Test : `lexique.mjs`.
- **Tests** : `learning.mjs` (1440 × 900, puis 390 × 844 et 360 × 740 ; `JD_CLAIR=1` en clair) — le contenu (identifiants, liens qui
  existent, réponses des quiz, jamais un conseil, aucune source interdite), le menu, le pupitre, les onglets au clavier, l'accueil,
  la bibliothèque (rayons, niveau, signets, annonces, prop firms), une leçon en pleine page (sommaire, liens, quiz, lue au
  défilement, signet, ← →, Échap et le focus, un autre appareil qui écrit), une stratégie, une annonce, un parcours, la recherche,
  le quiz des leçons, « Dans Minotor », un ancien lien « dico », les données, les schémas (aucun texte qui en chevauche un autre
  ni qui sort), les tableaux en cartes au téléphone, rien qui déborde, rien de natif, cibles de 40 px, mouvement réduit ; `dico.mjs`
  (le dictionnaire et la révision dans Learning) ; `lexique.mjs` (le survol) ; `sources.mjs` (aucune source interdite dans
  Learning) ; `apple.mjs` / `vert.mjs` / `clair.mjs` / `responsive.mjs` ont les états de Learning.
- **Le Minotor Pass lit Learning** (7 novembre 2026, note `communaute-pass-5`) : une leçon lue (`lecons[id].lu`, 20 alpha), une carte
  mémoire répondue et un quiz fini (`dicoMcAction`, `dicoQzAction`, `lrnQzAction` enveloppées : des tâches du tableau) ; **l'Oracle de
  Delphes** pose chaque jour une question des quiz des leçons et une du dictionnaire, et renvoie à la leçon ou à la fiche ; les
  cartes du Codex mènent à leurs leçons et à leurs termes (`lrnOuvrir`, `dicoOuvrir`).
- **À valider avec l'utilisateur** : le nom des quatre onglets et leurs noms courts au téléphone ; les neuf parcours et leur
  ordre ; une leçon « lue » à la fin de sa page (6 s au moins) ou à la fin de son quiz ; la leçon du jour hors stratégies ; le quiz
  des leçons (tes lectures d'abord, deux questions au plus par leçon) ; les niveaux de chaque leçon ; l'annuaire des annonces et les
  guides des prop firms rangés dans la bibliothèque ; le menu sans titre « Apprendre ».
