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
