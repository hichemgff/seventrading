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
# Le Mode Trading, son assistant, les news expliquées, la bibliothèque (partie 2 sur 3)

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

**Les news expliquées** (`outils/trading/news.js`, `news.css`, `api/explique.js`) : la partie 3 de cette note (`trading-3.md`).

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
  jour montré (avec le filtre d'impact), **celles de « Monde » comprises** (la liste les montre avec chaque pays, `mtCalGarde` :
  le nombre dit ce que la liste montrera ; un jour de réunion du FMI, aucun pays ne pâlit) ; un pays sans annonce pâlit
  (`.vide`, drapeau à 50 %) et reste cliquable ; le pays et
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
  euro · tous impacts · 8 annonces ce jour-là. » (`mtCalResume`, `mtCalDit`). **L'anneau du focus tient dans la rangée** (qui
  coupe ce qui sort de ses 3 px de marge) : décalage de 1 px, en `!important` sous `html.v2` (la règle globale de la couche v2,
  3 px, le coupait en haut et en bas) ; de même pour les jours (0 px dans leurs 2 px de marge).
- **Une rangée qui ne tient pas défile** au doigt (`scroll-snap` de proximité) ; ce qui dépasse s'efface en fondu (`d-g` /
  `d-d`, `mtCalRailBords`) ; elle **garde sa place** d'un redessin à l'autre (`MT.cal.cpx`, `mtCalRail` ; `mtCalRailsPoser`
  juste après chaque dessin du chrono, puis avec la liste — `mtCalPlacer` — et à son `ResizeObserver` ; une rangée pas encore
  à sa largeur attend). **La première fois, le premier pays choisi se voit**, entier et hors du fondu : la rangée va à la
  première place d'aimantation qui le montre (le début d'une pastille ; une place entre deux, l'aimantation la ramenait sous le
  fondu, à 360 px) ; cette place **n'est gardée qu'une fois l'agenda arrivé** (ou en échec) — la salle qui s'ouvre dessine
  d'abord le calendrier de secours, dont les pastilles n'ont pas encore leurs nombres : la place se recalcule à chaque passage
  (avant, figée trop tôt, elle cachait un pays choisi après GBP, et le restait à chaque réouverture). Jusque-là, un défilement
  ne se garde pas, sauf un geste du trader (`mtCalRailMain` : le doigt ou la souris sur la rangée, le clavier, une flèche de
  verre). **À la souris** (une molette ne fait pas défiler
  en largeur), au survol, une flèche de verre de chaque côté où il reste des pastilles (`.mt-cal-fl`, `mtCalDefiler` : les deux
  tiers de la largeur, sans glisser en mouvement réduit ; ni arrêt de Tab ni lecteur d'écran, le clavier a ses flèches ; rien
  au doigt). Le nom des rangées à gauche dès 520 px de bloc ; tous les pays en vue dès ~950 px ; **sur une seule ligne dès
  1 340 px** (mesuré un jour où chaque pays a ses annonces : 879 px de pays, 7 de plus par nombre à deux chiffres — 900 avec
  trois —, 307 d'impact, leurs noms et l'écart ; avant, la rangée des pays défilerait pour gagner 40 px de haut ; le seuil de
  1 240 px, mesuré sur un jour presque vide, coupait la Nouvelle-Zélande).
- **La liste** : en-tête « Heure · · Pays · Annonce · Réel · Prévu · Préc. » ; chaque ligne, le glyphe de l'impact
  (`.mt-cal-i`), le drapeau et le code (`.mt-cal-d`, son texte reste le code ; une colonne de 56 px, où « Monde » se lit en
  entier à côté du globe ; le drapeau seul sous 440 px de bloc ; au-dessus
  du bouton de la ligne pour que sa bulle — le pays et sa monnaie — se lise, un clic dessus ouvre l'annonce, `mtCalLigne`), et
  pour le lecteur d'écran « · impact fort · États-Unis » à la fin du bouton (`.mt-sr` : « CPI m/m » reste le début de son
  texte). Le titre dit le jour : « Mercredi 14 oct. · 9 annonces » ; « Le calendrier » ne se coupe jamais : quand la place
  manque, le filet cède, puis le jour de la semaine part sous 300 px de bloc (`.mt-cal-sj` ; sa pastille le dit), la date ne se
  coupe qu'en dernier recours. Les annonces passées gardent glyphe et drapeau à 50 %.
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
  moins de trois lignes à la liste (483 / 477 / 454 / 414 px sous 380, 900, 1 340 px et au-delà — dès 1 340 px « Impact »
  partage la ligne de « Pays » et reste), « Pays » quand elle en laisserait moins de deux (367 / 362 / 338), le calendrier quand
  il n'en tient plus une (277 / 272 / 248). Tests : `mtrade.mjs` (et 390 844, `JD_CLAIR=1`), `mtaille.mjs`.
- **À valider avec l'utilisateur** : les barres de niveau plutôt qu'une pastille ronde ; l'orange d'Apple (et non l'orange
  maison) ; « Impact » avec Fort · Moyen · Faible · Férié, « Pays » avec le code et le drapeau (le nom en bulle) ; les États-Unis
  seuls par défaut ; les flèches de verre à la souris ; une seule ligne seulement dès 1 340 px de bloc ; le dessin des drapeaux ;
  un pays qui compte les annonces « Monde ».
