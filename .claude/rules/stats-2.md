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
