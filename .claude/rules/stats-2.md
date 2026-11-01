---
paths:
  - "outils/stats/**"
  - "outils/tests/stats2.mjs"
---
# Les statistiques (suite)

Suite de la note `stats`, mêmes chemins : elle se charge avec elle. La note `stats` dit la page telle qu'elle est, thème par thème ;
celle-ci garde le détail de chaque pièce, étape par étape de la refonte (cahier des charges en dix étapes, 31 octobre 2026) : les mots
et les couleurs (4), les deux signes et le geste des bulles (5), le filtre (6), le téléphone (7), le Swing et la Démo (9), puis la fin
de la refonte (10) : aucune bulle sans signe, le clair des `@media`, la batterie et le tableau des critères. La finition (1er novembre
2026) : note `stats-3`.

### Les mots et les couleurs (refonte, étape 4 — 31 octobre 2026)

- **Le vocabulaire fixe** : un **jour** = une date, tous tes comptes additionnés ; une **séance** = un compte, un jour ; un
  **trade** = une entrée et sa sortie relevées (copié sur des comptes linkés, il compte une fois). Ne sont plus en vue :
  « journée », « espérance », « plus gros recul », « fuite », « cumul », « médiane », « paliers », « réussite », « échec »,
  « tranche », « clip », « ta meilleure taille », « par journée », « /trade », « /séance » (une bulle peut les garder). « À
  l'équilibre » (un P&L à $0) reste ; l'équilibre du taux de réussite se dit « N % pour ne pas perdre ».
- **Le pupitre** (`st2KLab`, `st2KsHTML`) : « Un trade en moyenne » (« Un jour en moyenne » sans relevé), « Profit factor »,
  « Trades gagnants » (« Jours verts »), « Plus grosse baisse ». Chacun porte **une étiquette** juste sous sa valeur, avant son
  écart (`st2Cel(…, etq)` → `span.st2-k-s.st2-k-e`, que seul « Mes trades » émet ; 32 caractères au plus, sans point final) :
  « ce que te coûte un trade », « $0.53 gagnés pour $1 perdu », « 51 % pour ne pas perdre », « il reste $2,780 à reprendre »
  ou « reprise en 4 jours ». Puis l'écart et « avant : … » ; sans période d'avant, « rien avant » ; sous 10 trades (5 jours) ou
  face à une période d'avant trop courte, l'écart se tait — la pastille « Historique court » (aussi sous 10 trades relevés) le
  dit, la bulle aussi (« Avant : 2 jours seulement, trop peu pour comparer »). La lecture de chaque chiffre est toujours dans
  sa bulle. Le pourcentage des trades gagnants est blanc (l'anneau garde ses couleurs). Les étiquettes aussi sous « Dans ta
  poche » et les chiffres de « Ta semaine ».
- **La règle des écarts** : `st2DeltaHTML(Dl, fmt, mode)`, la flèche dit le sens du chiffre, jamais un jugement ; `'argent'`
  (sans mode, pour `ST2_F.usd`) : la couleur suit le signe (vert ▲ +, rouge ▼ −) ; `'neutre'` (sans mode, le reste) : gris
  `i.st2-ng` (`#8E8E93`). Le Swing la suit (voulu) : dans `sw-stats.js`, `'argent'` pour l'espérance en R (la tuile et le résultat
  de l'équation), `'neutre'` pour les termes de l'équation. La ligne des dépenses d'`argent.js` calcule son écart sur −dep (une
  dépense qui grossit : ▼ rouge ; le Swing la partage, ses mots « avant » sans deux-points restent).
- **Le vert et le rouge ne disent que de l'argent** (hors profit factor et parts d'anneau) : blancs le taux de validation de
  « Ce que deviennent tes comptes », la part des frais, les séries, les points d'un instrument, la durée des perdants, la perte
  max du jour frôlée et sa liste, la règle de constance ; les pastilles de jalons de la carte (« 1 payout », « 1 validé »,
  « 1 cramé ») en gris.
- **Les mots, partie par partie** — Horaires : la pastille « heures de Paris » (la conversion dans sa bulle) ; « Heure par
  heure », son sélecteur « Par heure · Par quart d’heure » (par heure pour un état neuf : `ST2.horl = '60'`), sa conclusion « Ton
  meilleur quart d’heure : … ; le pire : … » (la réponse de la partie dit déjà tes heures ; le détail « Le détail heure par
  heure » montre les mêmes quarts d'heure) ; « Dans tes horaires · 138 trades » / « Hors de tes horaires · 70 trades », « %
  gagnants » ; les jours d'annonce « par jour · 2 verts sur 5 », « CPI −$167 · 1 jour ». Edge : « À l’achat ou à la vente ? »,
  « Longs · 158 trades », « Par instrument ». Erreurs : « Tes erreurs, de la plus chère à la moins chère », « Selon la place du
  trade dans la séance (1er, 2e…) », l'unité sur chaque ligne (« par trade », « par séance », « par jour », « par contrat »),
  « trop peu (4) » (`x.nb` de `st2DvHTML` ; le Swing ne le donne pas), « Juste après une perte (moins de 2 min) », « Après une
  perte, à froid (2 min ou plus) », « Jours parfaits · Bilan fait, pas parfait », « La séance d’après » et « Après une note de
  1 à 3 » ; la perte max du jour : « Arrête ta séance avant 80 % … », sa règle « Arrêter la séance à 80 % de la perte max du
  jour » (`st2RegleDeja` reconnaît aussi l'ancienne, « Couper la journée … »). Tes payouts (« Mes trades » seulement, le Swing
  garde ses mots) : « Rythme : tous les 7 jours » (« entre deux payouts » ou « depuis le début »), « Le dernier : il y a 4
  jours », « Gardé par les firmes · 10 % de ce que tu as demandé ». Comptes : « Un challenge sur deux tombe en 6 séances ou
  moins », la constance compte des séances et parle de « ton meilleur jour ».
- **Les questions** : « Où j’en suis ? » (lue avec le titre du verdict : `aria-labelledby="st2-verdict-q st2-verdict-t"`), « Le
  mot du coach : que faire à ma prochaine séance ? » (son `h2` caché), puis celles des parties (`ST2_RUBS.q`) et de la carte.
- **Le texte partagé** de « Ta semaine » (`rapPartager`, `index.html`, hors des blocs injectés) : « P&L : … sur N jours tradés »,
  « Meilleur jour », « Meilleur quart d’heure », « % gagnants ».
- **Le dictionnaire au survol** (`outils/apprendre/survol.js`) : `LX_FORMES['drawdown-perf']` reconnaît « plus grosse baisse ».
- **Mesure** (données de `stats2.mjs`, rangs fermés) : à 1 440, la page fait 6 943 px (6 920 avant l'étape : les étiquettes du
  pupitre), 13 blocs ouverts, 12 graphiques, 7 899 caractères en vue ; 11 066 px à 390, 11 478 à 360.
- Tests : `stats2.mjs` (« les mots », « les couleurs » et « les étiquettes » à 30 jours, depuis le début, sans relevé, sur 6
  trades et quand tout perd — `__mc`, tous les rangs et détails ouverts puis refermés ; les écarts du pupitre ; la question de
  chaque partie ; le texte partagé), `argent.mjs` (l'écart de « Dans ta poche », les figures de Tes payouts), `swstats.mjs`
  (11 ter : la règle des écarts du Swing, les dépenses sur −dep).

### Les deux signes et le geste des bulles (refonte, étape 5 — 31 octobre 2026)

Cahier §4.4 : **le souligné en pointillés** (`.st2-def`) = « une définition derrière ce mot » ; **le ⓘ** (`st2Pq`, `info_circle`,
gris `#8E8E93`, 15 px, `aria-hidden`) = « une explication derrière ce titre ». Classes que seul `#st2` émet (le Swing les recevra à son
étape 9 : `st2CtFig(c, plus, pq)` ne pose le ⓘ que pour « Mes trades »).
- **`ST2_DEF`** (`stats.js`) : un terme par id — `t` (en gras dans sa bulle), `d` (sa définition, 160 caractères au plus), `lx` (sa fiche
  de `lexique.js`, '' sans fiche : `seance`, `poche`), `f` (ses formes en vue, pour la passe). Les termes du cahier, plus `moyennej`
  (« Un jour en moyenne ») ; `r` attend le Swing. `st2DefLigne(id, nu)` : la ligne de définition d'une bulle (`.st2-tt-d` ; « **Terme**
  : … » quand le titre de la bulle est un autre mot) ; `st2DefFiche`, `st2DefCible(el)` (la première fiche d'une cible).
- **Où va le souligné.** Une cible qui a déjà sa bulle (tuile, ligne, colonne, anneau) : seul son libellé se souligne (`.st2-def`
  sans rôle ni tabindex, `data-def`), sa bulle devient celle de la définition (le terme, sa définition, puis la lecture) —
  `st2Cel(…, def)` (12e paramètre, un id ou une liste : les quatre chiffres du pupitre, « Jours verts » de la carte, « Payouts
  reçus » et « Dans ta poche » + « pour $1 dépensé » d'Argent réel ; au-delà de 280 caractères, ce qui suit la lecture part) ; la
  couverture du pupitre (« séances », « trades relevés », sa bulle les définit en court). Ailleurs, **la passe `st2Souligner`**,
  après chaque rendu (`st2Rendre`, `st2BlocMaj`, `st2RubMaj`, `st2CarteTout`) : dans chaque partie (le mot du coach compte dans
  « L'essentiel », `ST2_DEF_AVEC`), la première occurrence en vue de chaque terme, dans l'ordre de lecture — un span autonome dans
  une réponse ou une conclusion (`st2-def-a`, `role=button`, `tabindex=0`, « Profit factor : définition », sa bulle), ou le libellé
  d'une cible, sa définition fondue sous le titre de sa bulle (`st2DefFondre` ; plus de 280 caractères : l'occurrence suivante). Ce
  qu'un rang fermé ou un détail cache se lit après ce qui est en vue. **Jamais** dans un titre (h1–h6), un bouton, un lien, une
  pastille (`.ap-badge`, `.st2-court`), une case de la carte, un graphique, ce qui ne se lit pas (`aria-hidden`, `.st2-sr`) ni une
  cible d'explication (`.st2-tt-t`) : `ST2_DEF_HORS`. Les pastilles « Solide / À confirmer / À surveiller » (`st2CtFiable`) gardent
  leur forme : leur bulle donne la définition `fiable` et leur fiche (`data-def`).
- **Le ⓘ**, dans le span `.st2-tt-t` qui porte la bulle : le titre d'un bloc qui a une explication (`lecX`), le titre du verdict, le
  chiffre du coach (d'où il vient), le titre d'une erreur du classement (sa preuve) ; un rang garde le sien à côté de son bouton.
- **Le geste** (`st2Brancher`, une seule bulle `#st2-tt`) : à la souris, le survol (`pointermove` de la souris seulement : les
  `mousemove` d'émulation d'un toucher ne déplacent plus la bulle) et un clic sur le mot souligné (ou la pastille) ouvre sa fiche ;
  **au doigt, plus aucune minuterie** — la bulle reste ouverte, se ferme au toucher ailleurs (dans la page ou hors d'elle), au
  défilement ou à Échap ; toucher encore le même élément ouvre sa fiche (ou le jour, pour la carte et le code-barres) ; au clavier,
  le focus ouvre la bulle, Entrée ouvre la fiche (Espace aussi sur un terme autonome), Échap la ferme, Tab passe au suivant. La bulle
  d'un terme qui a sa fiche le dit selon le geste : « Clic sur le mot », « Touche encore », « Entrée : sa fiche du dictionnaire ».
  `dicoOuvrir(lx, el)` : le focus revient à l'élément quand la fiche se ferme. La bulle d'un viseur (la courbe) se ferme aussi au
  défilement, sauf au clavier. Une touche du clavier efface le « dernier toucher » (le focus qui suit n'est pas celui d'un doigt).
- **Aucune bulle de plus de 280 caractères** (`ST2_TIPS`) : la bulle d'un chiffre clé ne redit plus « avant : … » en vue (elle le dit
  quand l'écart se tait, ou en « Depuis le début ») ; « il reste … à reprendre » est l'étiquette de la plus grosse baisse ; la ligne
  d'une prop firm ne redit plus ses comptes ; la règle d'arrêt, plus courte. « 17 financés payés » (le pluriel de l'anneau).
- `outils/apprendre/survol.js` : `LX_HORS` ajoute `[data-def]` — jamais deux soulignés l'un sur l'autre ; le survol garde, à la
  souris, les autres termes du lexique (« challenges », « financés »… : même dessin, même sens).
- **Mesure** (données de `stats2.mjs`, rangs fermés, à 1 440) : 6 943 px, 13 blocs ouverts, 12 graphiques, 7 900 caractères (rien de
  plus en vue) ; 32 termes soulignés, 19 ⓘ ; 31 bulles de lecture restaient sans signe (tuiles, lignes, maillons de « Du brut au net »,
  colonnes) : tranché à l'étape 10, plus bas.
- Tests : `stats2.mjs` (8 ter — à l'arrivée : chaque terme en vue souligné une fois par partie, chaque explication avec son ⓘ, les
  soulignés bien formés, rien de focusable dans un bouton, les bulles ≤ 280 caractères, les quatre libellés du pupitre en pointillés
  calculés, plus de `setTimeout` dans `st2Brancher`, `LX_HORS` ; au doigt : la bulle encore là après 5,2 s, le second toucher →
  `dicoOuvrir('profit-factor')` (un espion), toucher ailleurs, hors de la page, défiler ; au clavier : focus, Échap, Entrée, Espace ;
  la vraie fiche et le focus rendu ; à la souris : la bulle, le curseur d'aide, le clic ; `__signes` dans « les mots et les
  couleurs », à chaque état, tous les rangs ouverts ; `MESURE` : `soulignes`, `pq`, `sansSigne`), `lexique.mjs` (8 bis : aucun
  souligné du survol dans un `[data-def]` de la page des statistiques).

### Le filtre des comptes et le P&L par compte (refonte, étape 6 — 31 octobre 2026)

Cahier §6. Classes que seul `#st2` émet (`st2-cf`, `st2-cf-pil`, `st2-pc-b`, `st2-pc-ok` ; la liste `.st2-cf-pop` vit hors de `#st2`) : le
Swing garde son filtre (`.sws-cf`, le même dessin).
- **Le bouton des comptes** (`#st2-cf`, `st2CfHTML`) : le symbole du choix (une tuile grise — `pile`, `cible`, `argent`, `trade` — ou le
  logo de la firme), son nom (« Tous tes comptes », « Challenges », « Apex Trader Funding · 4 comptes », « Apex 50K #6 »), un chevron ;
  à l'ordinateur en tête de la rangée A de la barre collée (`.st2-dk-a`, qui passe à la ligne quand la place manque), au téléphone
  dans l'en-tête, sur toute la largeur (44 px). ↓ ou ↑ sur lui ouvrent aussi la liste.
- **La liste** (`#st2-cf-pop.st2-cf-pop.jd-cf-pop`, `role=listbox`, « Les comptes de tes statistiques », `data-casse="non"` — jamais
  `#st2-pop` : la fenêtre « Un mois » porte `.st2-pop`) : `st2CfOuvrir(btn)`, `st2CfFermer(sansFocus)`, `st2CfChoisir(k, {depuis,
  haut})` (la page se redessine comme pour une période, `stEntree=2`, puis le focus revient au bouton). Les choix (`st2PorteeOptions(D)`) :
  « Tous tes comptes » (N comptes · P&L), **Par phase** (Challenges · Financés · Live, celles qui ont un compte ou une séance ; N séances
  · P&L), **Par prop firm** (s'il y en a au moins deux ; « Sans prop firm » en dernier ; N comptes · P&L), **Un compte** (sous-titres
  Challenges / Financés / Live ; en cours puis terminés, par nom ; N séances · P&L · validé | cramé) — le P&L de la période (les séances de
  `st2SeanceCompte` : celles du pupitre), sinon « aucune séance sur les 30 derniers jours » ; la coche blanche du choix. À l'ordinateur sous
  le bouton qui l'ouvre, 320 px au plus (elle défile ; un défilement de la page la ferme) ; au téléphone, une feuille au bas de l'écran
  (54 px par choix). ↑ ↓ Début Fin, Entrée, Échap (le focus revient au bouton), Tab (la tabulation repart du bouton) ; un clic dehors et
  tout nouveau rendu (une saisie, un monde qui change : `st2Rendre`) la ferment — `dm-stats.js` n'a pas eu besoin de la fermer lui-même.
- **Les clés et l'état** : `tout`, `ph:challenge`, `ph:funded` (hors Live), `ph:live`, `f:<groupe firmGroupOf>` (`f:—` : sans firme),
  `c:<clé>` ; `ST2.portee` (réel) et `ST2.porteeD` (démo : tous tes comptes démo, ses firmes s'il y en a deux, ses comptes — pas de phase),
  dans `st2Garder` ; `st2Portee(data, monde)` : un choix qui n'existe plus (compte supprimé, firme ou phase sans compte) revient à `tout`
  et le garde (`st2PorteeCles`). Pas d'adresse : le filtre n'est pas un écran.
- **Un seul prédicat**, `st2DansPortee(cle, compte, bloc, p)` : une phase se lit **séance par séance**, comme `kalDansPortee` (le bloc,
  `challenge` | `funded` ; Live = le bloc financé d'un compte `live`, `st2BlocPh`) — les séances de challenge d'un compte devenu financé
  comptent dans « Challenges » ; bloc `null` = une question de compte (sa phase d'aujourd'hui) ; une firme et un compte, compte par
  compte. `D.P` = la portée du rendu. Appliqué à `statsCalc` (`st2Sc(per, monde, flt)`, `st2PorteeFiltre` → `per.dans`, `per.ligne`),
  `D.Tc` (les copies de `st2Trades` gagnent `blk`, leur bloc ; la forme `{Tc, T}` et la clé de mémoire ne changent pas ; un groupe linké
  choisi en partie ne garde que l'argent de ses copies retenues), `st2Issues` / `st2Firmes` (paramètre `P`), `st2Dll`, `st2Constance`,
  `st2SemCalc` (paramètre `P`), `st2Rapproche`, `st2SeancesSaisies`, `st2Arg`. Sous un filtre, **la période par défaut et la page vierge
  se lisent sur tous tes comptes** (`st2JoursTous`) : changer de filtre ne change jamais de période ; un filtre sans séance donne la
  période vide. `D.nTall` : `st2NbDecisions`.
- **`statsCalc(per)`** (`index.html`, code d'origine) : `per.dans(cle, compte, bloc)` — la boucle des comptes saute un compte dont rien
  n'est retenu, puis, bloc par bloc, les séances (notes, `parJour`, `listeSeances`, tailles) ; un jalon compte avec son bloc (cramé : la
  phase du compte ; validé : challenge ; payout sorti : financé) ; la firme et la taille d'un compte retenu sont posées d'emblée, comme
  sans filtre, celles d'un compte dont seuls des blocs comptent à sa première séance ; la boucle des issues et `aPayout` sautent les
  comptes où `per.dans(nom, a, null)` est faux ; `per.ligne(r)` choisit les payouts et les dépenses du registre. **Sans eux, rien ne
  change** : `statsCalc()` et `statsCalc({dans: ()=>true, ligne: ()=>true})` sont profondément égaux (aussi sur une période et en démo) ;
  l'Empire, le monde et la météo l'appellent sans argument.
- **L'argent réel filtré** (`staFiltreComptes(d, portee, f0)`, `argent.js`, à côté de `staFiltreCompte` qui reste au Swing) → `{f, part,
  sans}` : une ligne qui nomme un compte retenu, par sa clé ou son nom (un payout groupé n'en garde que la part de ses comptes retenus) ;
  pour une firme, aussi ses lignes sans compte ; pour une phase, les lignes d'un compte de cette phase (sa phase d'aujourd'hui, comme
  `kalArgentFiltre`). Dans `st2Arg` : une comptabilité qui a des lignes, aucune pour ces comptes, n'est pas « vide » ; `A.horsFiltre` = les
  lignes de la période qui ne nomment aucun compte et que le filtre écarte (pour une firme : celles sans firme non plus) → **une ligne
  grise sous les quatre chiffres** (`p.sta-hors`) : « 3 lignes de ta comptabilité ne nomment aucun compte : elles restent dans « Tous tes
  comptes ». ». « P&L de trading » (ex « Sur tes comptes ») reste le P&L du pupitre.
- **Le pupitre** : la pastille du filtre dans l'étiquette (`st2CfPil` : `button.st2-cf-pil[data-cf]` > `span.st2-court.ap-badge` — une
  capsule de 22 px, une cible de 40 px au doigt ; sa bulle dit ce que lit la page — « tes séances de challenge : celles d'un compte devenu
  financé y comptent aussi » ; un clic ouvre la liste) ; la couverture compte les comptes retenus ; **une période vide sous un filtre** :
  « Aucune séance ni aucun trade sur cette période, pour « Apex 25K #4 ». » et un troisième choix **« Tous tes comptes »**
  (`st2CfToutHTML`, `data-cf-k`, aussi dans `st2VideRub`).
- **Tes comptes, un par un** (cahier §6.6) : chaque ligne `li.st2-pc-r` porte deux boutons côte à côte, jamais l'un dans l'autre —
  `button.st2-pc-b[data-cpt]` (logo, nom et sous-titre, P&L, état ; sa bulle et son libellé : « Voir les statistiques de ce compte ») applique
  `c:<clé>` et remonte en haut de page, le focus sur le bouton des comptes ; la ligne du compte filtré est cochée (`li.on`,
  `aria-pressed`, `i.st2-pc-ok`) et un clic dessus rend tous tes comptes ; puis `button.st2-pc-f` « Fiche » (`st2Fiche`). Au toucher, ni
  la ligne ni le bouton des comptes ne montrent de bulle (ils agissent au premier toucher). Au téléphone : deux rangées (le nom et le P&L ;
  firme · taille · séances et l'état, `.st2-pc-n` en `display:contents`), 56 px au moins, « Fiche » en bouton de 40 × 40.
- **Le reste de l'app** : sous un filtre, la bulle d'une case de la carte dit « Le calendrier montre tous tes comptes. » (« Le calendrier
  garde sa propre portée. » quand `kalPorteeDe` n'est pas `tout`) — `kalDepuisAccueil` ne touche pas `KAL.portee` ; « Partager » (Ta
  semaine) seulement avec « Tous tes comptes » (ce qui se publie est la semaine entière, `rapCalc`) ; « Ajouter à ma Discipline » reste
  global.
- **Performance** (`empireGros`, 95 comptes) : un changement de filtre se redessine en 35 à 80 ms (le rendu, mesuré comme le « gros
  carnet » de `stats2.mjs`) ; la mise en page que fait ensuite le navigateur (300 à 500 ms dans Chromium sans écran, ~2 000 éléments)
  est la même qu'avant l'étape et qu'après un changement de période. `st2Rendre` et la liste mémorisent `firmGroupOf` le temps du
  dessin (`st2AvecCache`) : le filtre d'une firme lit la firme de chaque compte.
- **Mesure** (données de `stats2.mjs`, « Tous tes comptes », rangs fermés) : à 1 440, 6 936 px (6 943 avant l'étape), 7 917 caractères
  en vue (le bouton des comptes), 13 blocs ouverts, 12 graphiques, 32 soulignés, 19 ⓘ ; 10 948 px à 390 (le bouton dans l'en-tête, les
  lignes de « un par un » sur deux rangées), 11 408 à 360.
- Tests : `statsfiltre.mjs` (1440 900, 390 844 — `statsCalc` sans filtre profondément égal ; le prédicat ; le bouton et la liste, son
  ordre et ses groupes, chaque compte et son P&L = `st2Issues`, « Tous » = le pupitre, aucun compte démo ; le clavier, un clic dehors ;
  une phase séance par séance — le compte devenu financé sous « Challenges », Live à part, challenges + financés + Live = tous — ; une firme :
  pupitre = séances de ses comptes = carte = un par un = Par prop firm = « P&L de trading », Tes comptes ne liste qu'elle, son argent
  réel, la ligne grise ; un compte d'un groupe linké, ses seules copies, sa part du payout groupé ; l'état gardé et un compte supprimé ;
  « un par un » — leur somme, la ligne qui filtre et remonte, cochée, Entrée, « Fiche » → `#compte/…` — ; la bulle d'une case et le
  calendrier ; la période vide et « Tous tes comptes » ; rien de natif ; la Démo ; rien qui déborde, pas d'or, cibles de 40 px ; 95 comptes
  en 200 ms au plus) ; `stats2.mjs` (le bouton des comptes dans la barre).

### Le téléphone (refonte, étape 7 — 31 octobre 2026)

Cahier §7. Des classes que seul « Mes trades » émet (`st2-dk-r`, `st2-dk-b`, `st2-dk-somm`, `st2-dk-per`, `st2-dk-i`, `st2-dk-l`,
`st2-cache`, `st2-horl-2`, `st2-eqm-moins|egal|rl|ru` ; les feuilles `#st2-fe` vivent hors de `#st2`) et **l'hôte `#st2.st2-mt`** (posé
par `st2Rendre`) : `swsStyles` recopie pour `#sws` chaque règle qui nomme `#st2`, et `#sws` ne porte jamais `st2-mt` — la typographie
et la mise à plat du téléphone (`#st2.st2-mt …`) ne changent jamais le Swing (il a sa barre à lui, étape 9).
- **La rangée collée** (`st2BarreHTML(D, mob)`) : l'en-tête (le titre, « Mes trades · Le marché », « Réel · Démo », le bouton des
  comptes) défile avec la page ; `div.st2-dock.st2-dk2` > `.st2-barre.st2-dk-r` : `button.st2-dk-somm[data-dk="somm"]` (le symbole et
  le nom de la partie lue, « L’essentiel ▾ » — sous 390 px son nom court, « Carte », `st2DkNom` ; son libellé : « Sommaire des
  statistiques. Partie lue : … (sa réponse courte) », `st2DkSommLab`) et `button.st2-dk-per[data-dk="per"]` (« 30 jours ▾ ») ; 54 px avec
  sa marge ; **plus aucun rail** (ni la période, ni le sommaire). `st2NavMarquer` met le bouton du sommaire à jour ; `st2Suivre` lit la
  place des parties sans leur glissement d'entrée (`st2DocY`).
- **Elle s'efface pour la lecture** (`st2DockEfface`, appelé par `st2Colle` à chaque défilement) : quand la page descend de plus de 8 px
  au-delà de 200 px, `.st2-dk2.st2-cache` (`translateY(-110%)`, opacité 0 — son voile part avec elle) ; elle revient dès qu'on remonte,
  en haut de page, tant qu'une feuille, « Un mois » ou la liste des comptes est ouverte, et quand `st2Aller` mène à une partie (elle
  revient d'abord, la cible se pose dessous, elle reste le temps du défilement doux : `ST2_DKNAV`, `ST2_DKY`) ; en mouvement réduit,
  elle reste en place. Effacée, `st2DockBas` ne la compte plus (le bas de la bande du site).
- **Les feuilles** (`st2FeuilleOuvrir(btn, 'somm' | 'per')`, `st2FeuilleFermer`, `st2FeuilleChoisir` ; `#st2-fe.st2-cf-pop.st2-fe.jd-cf-pop`,
  `role=listbox`, le dessin de la liste des comptes, au bas de l'écran) : **le sommaire** (`st2SommFeuille` : « Aller à », une ligne
  par partie — son symbole, son nom, sa réponse courte, ses montants signés en vert ou en rouge, `st2FeArgent` —, la coche sur la partie
  lue ; un toucher y mène, le focus revient au bouton) ; **la période** (`st2PerFeuille` : les cinq périodes `ST2_PERS` et leurs dates —
  « 2 oct. → 31 oct. », « depuis le 1er nov. 2025 » —, puis « Un mois… », la grille des mois en feuille ; un mois choisi : sa coche et
  son nom). ↑ ↓ Début Fin, Entrée, Échap (le focus revient au bouton), Tab ; un toucher dehors et tout nouveau rendu les ferment ; ↓ ou ↑
  sur un bouton de la rangée l'ouvre. Toutes les feuilles du téléphone (aussi les comptes et « Un mois ») : 15 et 13 px, 56 px par
  ligne, à 8 px des bords. Une liste fermée aussitôt ouverte n'accroche plus son écouteur « dehors » (`pop.isConnected`).
- **« Par heure · Par quart d’heure »** au téléphone aussi : deux boutons sur toute la largeur (`.st2-horl-2`, sans `data-st2-rail`) ;
  le graphique suit `ST2.horl` à toutes les largeurs.
- **L'équation de ton edge** (≤ 860 px) : une addition écrite — une ligne par terme, son signe en tête (rien, `i.st2-eqm-moins`,
  `i.st2-eqm-egal`), son apport à droite, un filet, puis « = un trade en moyenne −$8.11 » (`.st2-eqm-rl`, caché à l'ordinateur ;
  « par trade », `.st2-eqm-ru`, caché au téléphone).
- **La typographie** (≤ 640 px) : les réponses 15 px, les conclusions et les réponses des rangs 14 px ; les libellés des chiffres, leurs
  étiquettes, leurs écarts, les sous-lignes des listes, le nom d'une partie et les titres de groupes 12,5 px, en minuscules (plus de
  capitales de 11 px) ; restent à 11-12 px les axes, les légendes, les pastilles et les montants des cases ; rien sous 11 px (le cœur
  des anneaux, les repères de la perte max du jour, l'axe de l'horloge, les bornes de la légende, les pastilles des jalons de la carte).
- **À plat** (≤ 640 px) : une partie est une seule carte ; ses blocs et ses rangs s'y posent l'un sous l'autre, séparés par un filet
  (plus de carte dans la carte) ; les listes groupées gardent leur fond. La tuile d'icône d'une partie s'efface ; son nom et son geste
  (« Comptabilité », « heures de Paris ») partagent la première ligne de l'en-tête (`.st2-pl-t` en `display:contents`, une grille).
- **Plus serré** : un par un — la sous-ligne ne redit pas ce que le nom dit déjà (« Apex 50K » : ni la firme ni la taille ; le libellé
  accessible garde tout) ; Ta semaine — ‹ › et le partage (son symbole, 40 × 40 ; « Partager » reste son libellé) sur la ligne de son
  nom, le P&L de la semaine sur toute la largeur, ses chiffres en 17 px ; Par prop firm — l'en-tête des deux colonnes revient, chaque
  ligne ne les redit plus (lus par un lecteur d'écran), un logo de 28 px ; des graphiques plus bas (l'horloge 176 px, la perte max du
  jour 84 px, la courbe 124 px, le code-barres 46 px), des anneaux de 80 px, 14 px entre les parties.
- **La carte des séances** (≤ 640 px de carte) : la semaine sur deux lignes (« 28 » puis « sept. ») dans une colonne de 30 px, celle
  des totaux à 56 px au moins : chaque case garde son montant entier (11 px, gras, 40 px de haut ; 38 px de large à 360) ; les nets des
  semaines et des jours de la semaine en 13 px.
- **Les bulles** (`#st2-tt`, ≤ 640 px) : 14 px, `min(320 px, écran − 32 px)`, à 16 px des bords, au-dessus de l'élément touché, dessous
  quand la rangée collée ne lui laisse pas la place (`st2DockBas() + 8`).
- **Le mode clair** : `clair.py` (`regles()`) lit mal un `@media` précédé d'un commentaire (le prélude commence par « /* » : le groupe
  est lu comme une règle, ses jumelles se perdent ou s'égarent — une règle fantôme avait blanchi le montant de l'équation). Les
  commentaires des blocs du téléphone sont donc **à l'intérieur** de leur `@media` ; la règle du mouvement réduit sépare le grand
  commentaire de la section de son premier bloc. (Étape 10 : les autres blocs des statistiques aussi, voir plus bas.)
- **Mesure** (données de `stats2.mjs`, rangs fermés) : à 390, la page passe de 10 948 à 9 959 px, 9,5 % des caractères en vue à 12 px
  ou moins (40,6 % avant), aucun sous 11 px, aucun rail qui défile ; à 360, 10 405 px ; 1 440 inchangé (6 936 px).
- Tests : `stats2.mjs` (`MOB`, `feuille`, `allerPartie`, `choisirPer`, `perOn`, `ouvrirMois` : au téléphone, la rangée collée et ses
  feuilles ; la feuille du sommaire — sept parties, leur réponse courte, la coche, le focus, Échap — et celle des périodes ; le
  sommaire au clavier par sa feuille ; la rangée ≤ 56 px, effacée après 600 px, revenue 50 px plus haut, `st2Aller` depuis la rangée
  effacée, en place en mouvement réduit ; l'addition écrite de l'équation ; les montants entiers de la carte ; la forme de la bulle ;
  `MESURE.page` : `pc12`, `sous11`, `rails` — 10 % au plus et la page ≤ 10 000 px à 390 ; le rendu se mesure sans élément focalisé :
  rendre le focus force la mise en page du navigateur), `argent.mjs` (`__somm` : le sommaire, ses boutons ou sa feuille),
  `demostats.mjs` et `marche.mjs` (« Un mois » et le retour à « Mes trades » au téléphone ; `demostats.mjs` ne compare plus la partie
  lue de la rangée, qui suit la lecture), `coins.mjs` (la rangée collée est une barre, pas une carte).

### Le Swing et la Démo (refonte, étape 9 — 31 octobre 2026)

Cahier §11 : le Swing (`#sws`, `outils/swing/sw-stats.*`) reçoit par ses seules retouches ce que « Mes trades » a reçu — le R
expliqué, les mots, le verdict de `st2Verdict`, le coach qui ne compare qu'avec `st2Tient`, les deux signes, les bulles sans minuterie,
la rangée collée d'une ligne au téléphone (le détail : note `swing-sections`, « Les Statistiques »). Rien de « Mes trades » ne change :
`stats2.mjs` passe sans retouche.
- **Les termes du Swing vivent dans `ST2_DEF`** (posés au chargement par `sw-stats.js`, **sans forme `f`** : la passe de « Mes trades »
  ne les cherche pas — ne pas leur en donner) : `swpnl` (P&L réalisé), `swgag`, `swpnpp`, `swbaisse`, `swedge`, `swlong`, `swshort`,
  `these`, `invalid`, `tenue`, `pointmort` ; `r` sert la tuile « Une position en moyenne ». Leurs formes en vue : `SWS_DEF_F`.
- **Aides de `stats.js` reprises telles quelles** : `st2Tient` (par `swsTient`, `swsTientR`), `st2Passe`, `ST2_NIV`, `st2Cel(…, etq,
  def)`, `st2DefLigne`, `st2DefNom`, `st2DefCible`, `st2TipLong`, `ST2_DEF_HORS`, `ST2_DEF_MAX`, `st2Pq`, `st2CtFig(c, plus, true)`,
  `st2Pastille`. **Le Swing émet désormais** `st2-k-e`, `st2-ve-l`, `st2-cov-av`, `st2-faire-1`, `st2-def`, `st2-pq` (et `st2-tt-k`
  dans sa bulle) : leurs règles en `#st2` valent pour `#sws` (`swsStyles`) — les changer change le Swing.
- `#st2 .st2-eq-o{display:none}` (le §7.4 la retire) : le Swing a désormais la sienne dans `sw-stats.css`.
- **La Démo** : le même code ; `dm-stats.*` n'a rien eu à changer ; `demostats.mjs` passe en Scalping et en Swing.

### La fin de la refonte (étape 10 — 31 octobre et 1er novembre 2026)

- **Aucune bulle sans signe** (cahier §4.4, critère final). La règle : une bulle n'existe que si elle dit autre chose que ce qui est en
  vue ; elle porte alors un signe — **le souligné** si elle définit le mot de son libellé, **le ⓘ** si elle explique un chiffre (sa date
  entière, son échantillon, son calcul). `st2PqI()` : le ⓘ d'un libellé (`svg.st2-pq.st2-pq-i`, 14 px, `#8E8E93`, plus clair au survol ou
  au focus de sa cible) ; `st2DefTip(id, tip)` : la bulle d'une cible dont le libellé se souligne (`st2Def(id, lab, true)` : le titre, la
  définition, puis la lecture — comme `st2Cel(…, def)`). Nouveaux termes de `ST2_DEF`, **sans forme `f`** (la passe ne les cherche pas
  ailleurs) : `lies` (comptes linkés), `depenses`, `rythme`, `frais`, `sansreleve`, `contrats`, `duree`, `arret` (« La règle d'arrêt »),
  `cpi`, `ppi`, `nfp`, `fomc` (leurs fiches du dictionnaire).
  - **Soulignés** : « comptes linkés » de la couverture ; Jour moyen (`moyennej`) ; P&L de trading (`pnl`) et Dépenses ; Rythme (Tes
    payouts) ; les maillons de « Du brut au net » — Brut (`brut`, qui quitte la conclusion « … de ton brut »), Frais, Séances sans relevé,
    P&L de la période (`pnl`) — ; Contrats, Contrats par trade (`taille`) et Durée moyenne (« Tes trades en chiffres ») ; La règle
    d'arrêt ; le sigle de chaque puce des jours d'annonce.
  - **ⓘ** : l'écart du pupitre à la période d'avant ; Meilleur jour, Pire jour ; les trois chiffres de Ta semaine ; chaque ligne de Par prop
    firm (aussi en Démo) ; Le plus gros, Le dernier ; les deux produits de l'équation ; « = … sur tes trades relevés » ; le meilleur et le
    pire trade ; « heures de Paris » ; le meilleur et le pire quart d'heure, Ton premier trade ; les lignes de « combien de temps tient un
    compte » et les puces de « par taille ».
  - **Plus de bulle** (elle redisait la tuile ou la colonne) : Payouts et Moyenne de Tes payouts, Jours tradés, les deux colonnes de tes
    horaires de la Discipline ; plus de focus, et `data-lx="non"` (le dictionnaire au survol ne souligne pas un terme défini juste à côté).
  - **Le Swing** (cahier §11.2) : le ⓘ sur l'écart du pupitre, les tuiles de Résultat, les termes de l'équation et ses deux jauges (gain /
    perte moyens, profit factor), les lignes d'une position, de Par compte et de Par prop firm, les chiffres de son Argent réel et les six
    de Tes payouts (`argent.js`, `pre` ≠ `'st2'`) ; les colonnes d'un duo (`swsDuoHTML`) perdent leur bulle, qui redisait la colonne. Seules
    les colonnes de son histogramme (« Tes positions, en R ») gardent une bulle sans signe : des colonnes de graphique, comme les barres et
    les cases de « Mes trades ». **Au téléphone, rien sous 11 px dans le Swing non plus** (`sw-stats.css`) : ses axes, la légende du
    pupitre, les libellés de Tes payouts et des jauges, les parts de « Où va ton argent ».
- **Le clair des `@media`** : `clair.py` (`regles()`) lit un groupe dont le prélude commence par un commentaire comme une seule règle ; la
  jumelle de la dernière déclaration colorée d'une de ses règles déborde alors sur les règles suivantes (une **règle fantôme**). Corrigé à
  la source dans les feuilles des statistiques, le commentaire passé **dans** le bloc : `stats.css` (`@media (max-width:400px)`,
  `@container st2h`, `@media (min-width:861px)` — « Semaine du … » de Ta semaine n'avait pas de jumelle, gris pâle en clair, et sa couleur
  atterrissait sur `.st2-bl-d`) et `marche-page.css` (le bloc du téléphone : les fonds de `.stm-dk-b`, le chevron, l'anneau du focus ont
  leurs jumelles). **Le sombre ne change pas d'un pixel** : les titres repliés du marché au téléphone (`.stm-rg2-t`) tenaient leur gris de
  la règle fantôme ; il est écrit dans leur bloc. Reste ailleurs, non touché : 170 blocs `@…` du site sont lus ainsi, dont 4 où une
  jumelle déborde (`communaute/fil.css`, `communaute/replays.css`, `design/v6.css` — quatre fois —, `@keyframes eqPlFlash` d'`equation.css`) — corriger
  `regles()` (les commentaires hors du prélude) changerait le clair de tout le site : à décider à part. Une règle : **jamais un commentaire
  juste avant un `@media`** dans une feuille de module.
- **Les tests** : `apple.mjs` ne relève plus le mot géant d'un pupitre (`…-s-mot`, le seul que permet CLAUDE.md) comme filigrane — un second
  dans la même vue l'est ; `coins.mjs` : un cadre est un fond ou une bordure sur trois côtés (un filet seul en haut sépare deux blocs à
  plat : au téléphone, Ta semaine et Tes payouts n'étaient pas des cartes dans des cartes) — à 1 440, il relève encore Tes payouts, dont la
  grille `.st2-mini` (la liste groupée de tous les blocs de chiffres) couvre plus de la moitié du bloc : gardé ; `stats2.mjs` : le 1er du
  mois, « Ce mois » est vide (`st2CarteDonnees` rend `null`) — la suite du test en dépendait ; `argent.mjs` : au téléphone, le sommaire du
  Swing est une feuille (`swsPopOuvrir(b, 'somm')`).
- **Le tableau des critères** (cahier §12, étape 10). Données de `stats2.mjs`, rangs fermés, à la méthode de l'audit
  (`scratchpad/auditeur-stats/commun.mjs`) ; « avant » : la page d'avant la refonte (`c791fa2`) sur les mêmes données (l'audit, sur ses
  données d'alors : 10 317 / 15 984 px, 10 057 caractères, 503 chiffres, ~35 graphiques, 31 blocs, 36 % de petits textes).

| Mesure | Avant | Après | Visé |
|---|---|---|---|
| Hauteur à 1 440 / 390 | 10 271 / 16 117 px | 6 897 / 9 950 px | ≤ 6 500 / ≤ 10 000 |
| Caractères en vue à 1 440 | 10 095 | 7 788 (`MESURE` : 7 904) | ≤ 7 500 |
| Chiffres en vue à 1 440 | 492 | 314 | ≤ 300 |
| Graphiques en vue | 31 | 12 | ≤ 18 |
| Blocs ouverts | 31 | 13 | ≤ 16 |
| Barre collée au téléphone | 114 px | 54 px, effacée en lisant | ≤ 56 px |
| Texte ≤ 12 px au téléphone | 35 % (610 caractères sous 11 px) | 9,5 % (aucun sous 11 px) | ≤ 10 %, rien sous 11 px |
| Bulles sans signe visible | toutes (88 hors cases, boutons, pastilles) | 0 (aussi tous rangs ouverts, à chaque période) | 0 |
| Contradictions (§3.6), conclusions interdites (§5), mots retirés (§4.1) | ≥ 6, 5, — | 0 (contrôles de `stats2.mjs`) | 0 |
| Le marché à 1 440 / 390 | 12 123 / 17 675 px | 5 409 / 7 826 px | ≤ 5 500 / ≤ 8 000 |
| Poids d'`index.html` | 14 857 398 octets | 15 761 482 (la refonte : +204 Ko) | pas plus lourd |

- **Ce qui reste au-dessus des cibles.** À 1 440 : la hauteur (+397 px — Tes comptes 1 331 px pour 1 100 visés : huit lignes de « un par
  un », les issues et la perte max du jour, Par prop firm ; la carte 903 pour 820 ; Edge 921 pour 850 ; Horaires 839 pour 800), les
  caractères (+288) et les chiffres (+14 : les montants de la carte et de sa légende, l'axe de l'horloge). Le poids : la refonte ajoute
  198 Ko aux modules (82 Ko de commentaires, 115 Ko de code et de textes : les bulles, les définitions, les phrases) et 6 Ko de jumelles
  du clair ; le reste de la croissance d'`index.html` vient d'autres chantiers (le Pass, le Mode Trading…). Même sans un commentaire, la
  refonte resterait plus lourde ; les commentaires pèsent 1,9 Mo dans `index.html` (12 %) : les retirer à l'injection ramènerait la page
  sous son poids d'avant la refonte — un choix pour tout le site (note `referencement`), pas pour cette page.
