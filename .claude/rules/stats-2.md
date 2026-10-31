---
paths:
  - "outils/stats/**"
  - "outils/tests/stats2.mjs"
---
# Les statistiques (suite)

Suite de la note `stats` (pleine : 40 000 caractères), mêmes chemins : elle se charge avec elle. La refonte de « Mes trades »
(cahier des charges en dix étapes) continue ici à partir de l'étape 4.

### Les mots et les couleurs (refonte, étape 4 — 31 octobre 2026)

- **Le vocabulaire fixe** : un **jour** = une date, tous tes comptes additionnés ; une **séance** = un compte, un jour ; un
  **trade** = une entrée et sa sortie relevées (copié sur des comptes linkés, il compte une fois). Ne sont plus en vue :
  « journée », « espérance », « plus gros recul », « fuite », « cumul », « médiane », « paliers », « réussite », « échec »,
  « tranche », « clip », « ta meilleure taille », « par journée », « /trade », « /séance » (une bulle peut les garder). « À
  l'équilibre » (un P&L à $0) reste ; l'équilibre du taux de réussite se dit « N % pour ne pas perdre ».
- **Le pupitre** (`st2KLab`, `st2KsHTML`) : « Un trade en moyenne » (« Un jour en moyenne » sans relevé), « Profit factor »,
  « Trades gagnants » (« Jours verts »), « Plus grosse baisse ». Chacun porte **une étiquette** juste sous sa valeur, avant son
  écart (`st2Cel(…, etq)` → `span.st2-k-s.st2-k-e`, que seul « Mes trades » émet ; 32 caractères au plus, sans point final) :
  « ce que te coûte un trade », « $0.53 gagnés pour 1 $ perdu », « 51 % pour ne pas perdre », « il reste $2,780 à reprendre »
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
  reçus » et « Dans ta poche » + « pour 1 $ dépensé » d'Argent réel ; au-delà de 280 caractères, ce qui suit la lecture part) ; la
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
  plus en vue) ; 32 termes soulignés, 19 ⓘ ; 31 bulles de lecture restent sans signe (tuiles, lignes, maillons de « Du brut au net »,
  colonnes : le critère final du cahier, « aucune bulle sans signe », est à trancher à l'étape 10).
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
  comptes ». ». « Sur tes comptes » reste le P&L du pupitre.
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
  pupitre = séances de ses comptes = carte = un par un = Par prop firm = « Sur tes comptes », Tes comptes ne liste qu'elle, son argent
  réel, la ligne grise ; un compte d'un groupe linké, ses seules copies, sa part du payout groupé ; l'état gardé et un compte supprimé ;
  « un par un » — leur somme, la ligne qui filtre et remonte, cochée, Entrée, « Fiche » → `#compte/…` — ; la bulle d'une case et le
  calendrier ; la période vide et « Tous tes comptes » ; rien de natif ; la Démo ; rien qui déborde, pas d'or, cibles de 40 px ; 95 comptes
  en 200 ms au plus) ; `stats2.mjs` (le bouton des comptes dans la barre).
