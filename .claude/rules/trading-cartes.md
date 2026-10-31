---
paths:
  - "outils/trading/**"
  - "api/marche.js"
  - "outils/tests/mtrade.mjs"
  - "outils/tests/mtaille.mjs"
  - "outils/tests/mtbiblio.mjs"
  - "outils/tests/mtdonnees.mjs"
  - "outils/tests/mtlogo.mjs"
  - "outils/tests/mtcartes.mjs"
---
# Le Mode Trading : la carte thermique — le Nasdaq 100, les autres marchés, les logos des entreprises

Le bloc `carte` de la salle (`mtB_carte`, `trading.js` et `trading.css`) ; le reste du Mode Trading est dans les notes `trading`
et `trading-2`. Le paragraphe de la carte y était (note `trading`, 29 octobre 2026) : il est ici depuis le 31 octobre 2026, avec
ce qui a changé ce jour-là (la note `trading` passait les 40 000 caractères).

### La carte du Nasdaq 100, au design de Minotor (29 octobre 2026)
Demande de l'utilisateur, 29 octobre 2026 : « refais-moi la carte thermique du Nasdaq sur Mode Trading en t'appuyant sur notre
design à nous » — elle remplace le dessin de TradingView sans leur logo, choisi le 18 octobre ; ni lien ni widget d'un autre site.
`api/marche q=ndx` relu chaque minute par `mtNdx`, rien quand la carte est masquée (seul le marché montré : ci-dessous) ; **posée
à même le bloc**, sans cadre (la carte est à bords arrondis de 12 px, rien d'autre) ; **en tête, la largeur du marché**
(`.mt-hm-larg`, `mtHmLargHTML` : « 46 en hausse · 54 en baisse », les nombres en vert et en rouge, puis leur **poids** — la part
de la capitalisation en hausse, stable et en baisse — en barre pleine de 120 px, la bulle le dit en pour cent ; celle du secteur
ouvert quand il l'est) ; **les secteurs** (`MT_HM_SECT`, la classification relevée chez TradingView, noms français : Technologie
électronique, Services technologiques, Commerce de détail, Communications… ; `MT_HM_VAL` : le secteur de chaque valeur — une
valeur inconnue, un nouvel entrant, va dans « Divers » ; Alphabet une seule fois, GOOGL, `mtHmValeurs`) ; le pavage « squarified »
`mtPaver`, d'abord les secteurs (à 3 px du bord et 6 px l'un de l'autre : la place de l'anneau du survol) puis leurs valeurs ;
chaque secteur sous son **en-tête** de 22 px « Technologie électronique › » (12 px demi-gras, le gris secondaire d'Apple
`#98989D`, blanc au survol ; coupé en « Commerce de... › » puis « ... › », la place gardée sans nom quand il est trop étroit ; un
secteur trop bas n'en a pas) ; **des cases arrondies** (6 px, 3 px sous 36 px de côté, 1,5 px sous 12) à 2 px l'une de l'autre ;
**sept paliers pleins, ceux de la carte des séances des Statistiques** (`.c0` … `.c6`, pour les cases et la légende : `#FF453A`
`#BB3932` `#5C2826`, l'équilibre au gris d'Apple `#3A3A3C` de −0,5 à +0,5 %, `#224F2E` `#2A9B47` `#30D158` ; le gris plutôt que
l'orange : ±0,5 % n'est pas un zéro, et l'orange dit ce qui attend dans la salle) au pas `mtHmPas` (le plus petit de 0,5 / 1 /
1,5 / 2 / 2,5 / 3… qui couvre 95 % des variations du jour : −6,75 % … 6,75 % un jour agité, `mtHmCran`) ; **le symbole en
demi-gras blanc et la variation dessous** (500, 0,86 em, blanc à 84 %), police de 24 / 18 / 14 / 12 / 11 px selon la taille de la
case (« NVDA », « −1,43% », la variation coupée en « −5,0... » au besoin, mesurée au canevas à sa graisse, `mtHmCoupe`), une
petite case garde le symbole seul (et son logo : ci-dessous) ; **la légende** en bas (`mtHmLegendeRendre`) : **une capsule de
sept segments** à la couleur de leur palier, le libellé dedans (« −4,25% » … « 4,25% »), sept boutons `aria-pressed`,
l'intervalle dans la bulle `data-tip` ; un clic **masque un palier** (le segment se vide, filet gris ; la carte se repave sans ses
valeurs, `mtHmLegende`, `MT.carteV.cache`) ; **au survol**, la case cerclée de blanc (2 px), son secteur d'un anneau clair, et
**la bulle de verre du bas** (`mtHmBulle`, le verre d'Apple : flou de 24 px, 16 px de rayon) : le logo, le symbole et le nom
(« NVDA · NVIDIA »), puis, libellés en gris, « Variation −1,29% » (en vert ou en rouge), « Prix 226,32 $ », « Capitalisation
5 454 Md$ » (`mtHmCap` : en milliards, dans la monnaie du marché) ; au doigt, la case touchée ; **un clic sur un en-tête (ou sur
une case) ouvre le secteur en grand** (`mtHmOuvrir` : en tête « ‹ Tous » — une capsule grise — et le nom du secteur, sa largeur à
côté ; ses seules valeurs ; « Tous » ou Échap, `mtHmEchap`, y ramènent, le focus revenant à l'en-tête) ; **+ / − / recadrer** à
droite au survol, en capsules de verre (pas au doigt, `mtHmZoomer`) et ⌘ ou Ctrl + molette (le pincement d'un pavé tactile,
`mtHmZoom` autour du pointeur, × 8 au plus) agrandissent la carte, qu'on fait glisser à la souris (la molette seule fait défiler
la salle) ; état `MT.carteV = {sect, k, ox, oy, cache}`, remis à zéro à l'ouverture de la salle et au changement de marché ;
dessous, la séance de la place (ci-dessous) puis « Carte Minotor · taille = capitalisation · couleur = variation du jour · mis à
jour à … » (« de la dernière séance » quand la place est fermée) ; `role=group` et un résumé pour un lecteur d'écran (valeurs,
hausses, baisses, plus forte hausse et baisse, la séance ; les cases `aria-hidden`, les en-têtes des boutons) ; redessinée quand
le bloc change de taille, `ResizeObserver` ; réduit, la source (sous 420 px de haut), le sélecteur des marchés (sous 300), puis
la légende et la largeur (sous 280) partent ; **en clair**, elle suit la salle : les paliers clairs de la carte des séances
(`clair.css` : `#D70015` `#FF3B30` `#FBDCD9`, `#E5E5EA`, `#D6F3DF` `#2DA44E` `#1F7A35` ; les plus pâles en texte noir).

### Les logos et les autres marchés (31 octobre 2026)
Demande de l'utilisateur : « ajouter les logos sur les cartes thermiques, que ce soit le Nasdaq, le Kospi et autre ». La salle
n'avait qu'une carte thermique d'actions, celle du Nasdaq 100 : elle gagne **les logos des entreprises** et **le choix du
marché**. Rien d'autre ne change à son dessin (pavage, paliers, légende, secteur ouvert, zoom).

### Les marchés (`MT_HM_MK`, `trading.js`)
- **Nasdaq 100** par défaut (sa source `api/marche q=ndx` et son dessin ne changent pas), **S&P 500** (ses 80 plus grosses
  valeurs), **Dow Jones** (les 30), **Kospi** et **Nikkei 225** (leurs 40 plus grosses), **DAX** et **CAC 40** (les 40) :
  `api/marche q=carte&m=sp500|dow|kospi|nikkei|dax|cac`, la même forme que `q=ndx` (`mtCarteDessiner` sert tel quel).
- **Le sélecteur**, en tête de la carte (`.mt-hm-mk-w` > `.mt-rail.petit.mt-hm-mk`, `mtHmMkHTML`) : le sélecteur segmenté
  d'Apple (piste grise, pouce gris `#5C5C61`, comme les unités de temps de la bibliothèque ; en clair le pouce blanc à l'ombre
  d'iOS), `role=radiogroup`, sept `role=radio` à tabindex mobile, ← → Début Fin choisissent et le focus suit (`mtRailTouche`) ;
  le nom court dans un bloc étroit (« Nasdaq · S&P · Dow · Kospi · Nikkei · DAX · CAC »), le nom entier dès 560 px de bloc, la
  place en bulle ; posé une fois puis mis à jour sur place (`mtHmMkMaj` : son défilement reste) ; quand la place manque il défile
  au doigt, le marché choisi en vue **dès le premier affichage** (`mtHmMkPoser` : sa place se mesure dans le sélecteur, son
  `offsetParent` — `position:relative` —, rien pendant la passe de mesure de la grille, où le bloc n'a que quelques pixels ; un
  seul `ResizeObserver`, `MT.mkRo`, le repose quand sa largeur change — grille posée, bloc redimensionné, fenêtre —, débranché à
  la fermeture ; relecture du 31 octobre 2026 : à 1280 × 800, disposition par défaut, « Nasdaq » était rogné sous le fondu), les
  bords qui cachent un marché en fondu (`d-g` / `d-d`) ; au doigt des cibles de 40 px (serrées : les sept tiennent à 390 px) ;
  parti dans un bloc posé de moins de 300 px de haut (le titre dit le marché). Le choix est gardé dans les réglages de la salle (`pref.carteM`, `jd-mt` ; `mtHmMkCle` le lit sans jamais nettoyer
  les réglages avant les autres modules).
- **Le titre suit** (« La carte thermique du Kospi ») : `MT_BLOCS.carte.t` est un accesseur ; `mtHmTitre` met à jour l'en-tête,
  l'`aria-label` du bloc et les libellés qui le citent (poignée, Personnaliser). Un lecteur d'écran entend le marché choisi
  (`mtVif`).
- **Les données** : le Nasdaq 100 garde `MT.ndx` ; les autres `MT.hmM[k]` (`mtHmSrc`), gardées le temps de la page ; `mtNdx`
  relit chaque minute **le seul marché montré** (rien quand la carte est masquée) ; un marché déjà lu revient aussitôt. Choisir un
  marché (`mtHmMarche`) remet l'état de la carte à zéro (`MT.carteV` : secteur ouvert, agrandissement, paliers masqués). En
  attendant : « La carte arrive… Les quarante plus grosses valeurs du Kospi… » ; une source muette : « Carte du Kospi
  indisponible pour l'instant » — **le sélecteur reste**, et les deux messages gardent la hauteur de la carte
  (`.mt-carte.mt-carte-att`, `role=status`) : la salle ne saute pas quand on passe d'un marché à un marché muet. Une clé gardée
  qui n'est pas un marché (« constructor »…) ramène au Nasdaq 100 (`MT_HM_MK_DE` sans prototype).
- **Les cases** : l'étiquette `a` (le symbole sans sa place — SAP, MC, BRK.B — ou, à Séoul et à Tokyo où le symbole n'est qu'un
  numéro, le nom court : Samsung, Toyota) ; le secteur `sec` vient avec chaque valeur, aux clés de `MT_HM_SECT` (`mtHmSecteur`) ;
  un secteur trop petit pour ses marges garde ses cases, sans cadre. **La bulle** : le prix dans la monnaie du marché (« 71 200 ₩ »,
  « 2 850 ¥ », « 182,40 € », `MT_HM_DEV`), la capitalisation **approchée** hors du Nasdaq 100 (« ≈ 425 000 Md₩ » : cours ×
  actions de la table) ; elle prend la largeur de son contenu (les noms longs ne se coupent plus).

### La séance de la place, à l'heure de Paris
`mtHmSeance(M, now, D)` (le fuseau et les séances de la place, `M.s` en minutes locales ; Tokyo s'arrête de 11:30 à 12:30) →
ouverte, en pause, avant l'ouverture, fermée, fériée ; un jour férié américain se lit dans la table de la bourse puis l'agenda (`mtFerieUS`) et se dit de
minuit à la clôture, heures de New York — à Paris, c'est le même jour : « Séance de New York fermée aujourd'hui (jour férié) ·
rouvre demain à 15:30 » ; le soir, la séance est simplement fermée —, ailleurs, cinq minutes après l'ouverture, quand la séance du
moment de la source (`reg`, Yahoo `currentTradingPeriod.regular`) n'est pas celle du jour. Dit **en tête de la carte** (la capsule grise `.mt-hm-st` « Ouvert » / « En pause » / « Fermé » — des mots courts : au téléphone, elle tient sur la ligne de la largeur du marché —, sa phrase en bulle) et
**dans la légende** (`.mt-hm-se` : « Séance de Séoul fermée · rouvre lundi à 01:00 », « Séance de Tokyo en pause · reprend à
05:30 », « Séance de Paris ouverte · ferme à 17:30 » ; puis la source `.mt-hm-sl`, « couleur = variation du jour » pendant la
séance, « de la dernière séance » hors séance) ; et dans le résumé du lecteur d'écran. Toutes les heures à Paris (`mtHmQuand` :
« à 15:30 », « demain à 02:00 », « lundi à 01:00 »).

### Les logos des entreprises (`mtLogoEnt`, `trading.js` ; `.mt-hm-lgo`, `trading.css`)
- **Une pastille ronde blanche**, le logo dedans (à 8 % du bord) ; dans une case : **au-dessus du symbole** quand la case est
  grande, **à sa gauche** (`.mt-hm-l1`) dans une case large et basse, **seul** dans une petite case (20 px au moins) qui n'a plus
  de texte, sinon rien (le texte d'abord) ; de 14 à 40 px selon la case ; **dans la bulle** (32 px, 28 sous 600 px de carte, 26 en
  grille, caché sous 300) ; dans **« Les dix plus grosses valeurs »** de la bibliothèque (20 px, `mtBibNdxLg` ; elles restent
  celles du Nasdaq 100). **Un logo qui manque** : un monogramme gris (l'initiale, `mtLogoEntMono`), et la page ne le redemande
  plus pendant 15 min (`MT.logosEntKo`) ; un logo déjà chargé paraît d'emblée (`MT.logosEnt` : pas de fondu à chaque redessin) ;
  la première fois, un fondu de 0,2 s (coupé en mouvement réduit). Alphabet n'a qu'un logo (GOOG → GOOGL). Les images ont
  `alt=""` : **le texte des cases et de la bulle ne change pas**. En clair, la pastille reste blanche, cernée d'un filet
  (`clair.css`).
- Ce sont des `<img>` (les garde-fous des coins, de l'or et du vert ignorent les images) ; leur adresse est celle de Minotor
  (`/api/marche?q=logo&s=NVDA&v=1`) : **la page ne nomme aucune source** (`sources.mjs`).

### Les données (`api/marche.js` — aucune nouvelle fonction Vercel : le plan Hobby en permet 12, le projet en a 11)
- **`q=carte&m=…`** : des tables écrites dans le fichier (`US` — nom, secteur, actions, site — pour le S&P 500 et le Dow ;
  `MARCHES` : fuseau, monnaie, nombre gardé, valeurs `[symbole de la source, étiquette, nom, secteur, actions en millions, site]`) ;
  les cours par le « spark » de Yahoo, 20 symboles par requête (comme `api/serie.js`), puis le graphe v8 de chaque symbole qui
  manque, dix à la fois, le tout en moins de 8 s ; capitalisation = cours × actions (dans la monnaie du marché : seules les
  proportions comptent) ; les plus grosses gardées (80, 40, 30 ; le S&P 500 a 137 candidates pour ses 80 places — relecture du
  31 octobre 2026 : Intuit, Adobe, Blackstone, AppLovin, Medtronic, Robinhood, CME, ICE, Marsh McLennan, Honeywell et d'autres
  manquaient ; une grande valeur absente des candidates ne paraît jamais ; les candidates en plus ne coûtent que deux lots de
  « spark », lus en même temps que les autres) ; une valeur sans cours retirée ; moins de 60 % des valeurs :
  502 (« Source indisponible »). Rend `{t, m, dev, date, h, reg, n, hausse, baisse, inch, rows:[{s, a, n, sec, cap, p, pct}]}` ;
  mémoire 60 s (deux demandes ensemble : une seule lecture), `s-maxage=60, stale-while-revalidate=300` ; `m` doit être une clé
  de la table (`hasOwnProperty` : « constructor », « __proto__ » → 400). **Les tables** (fin octobre 2026 ; les actions des
  valeurs du Nasdaq 100 tirées du relevé du 12 octobre 2026 — Honeywell compris, 317 millions —, les autres de 2025) **sont à
  revoir à chaque changement d'un indice et après une division d'actions** (une division non reportée rapetisse la case
  d'autant).
- **`q=logo&s=SYMBOLE`** (le `v` ignoré) : le symbole en capitales, `/^[A-Z0-9][A-Z0-9.\-]{0,14}$/` (sinon 400 ; 005930.KS
  passe) ; GOOG → GOOGL ; les sources dans l'ordre — logo.dev par symbole (seulement si `LOGO_DEV_TOKEN` est posé dans les
  variables d'environnement Vercel ; le jeton n'est jamais renvoyé ni écrit dans un journal), les banques d'images de Financial
  Modeling Prep et de Parqet, logo.dev par site (avec le jeton), puis l'icône du site de l'entreprise (le service d'icônes de
  Google ; `LOGO_DOM` : quelques valeurs du Nasdaq 100 et toutes celles des tables) ; chaque source 2,5 s, le tout en 7 s ;
  **seuls PNG, JPEG et WebP**, reconnus à leurs premiers octets (jamais un SVG : servi depuis notre domaine, il pourrait porter un
  script), un PNG d'au moins 32 px (IHDR), un JPEG ou un WebP d'au moins 600 octets, moins de 400 Ko ; l'image « par défaut »
  d'une source reconnue à son empreinte (SHA-1 d'un symbole qui n'existe pas, lu une fois par instance). 200 : le binaire,
  `max-age=604800, s-maxage=2592000, stale-while-revalidate=31536000`, `nosniff`, CSP `default-src 'none'; sandbox`, ACAO `*` ;
  404 `{erreur:'Logo introuvable'}` (7 jours au CDN) ; 502 `{erreur:'Source indisponible'}` quand une source n'a pas répondu,
  sature ou refuse (erreur réseau, 5xx, 429, 408, 401, 403 — un pare-feu qui bloque les adresses de Vercel répond 403 :
  5 min, on réessaiera ; jamais un « introuvable » gardé une semaine). Mémoire de 400 logos.
- **À vérifier sur un aperçu Vercel** (ce conteneur n'a pas internet) : `/api/marche?q=logo&s=NVDA&v=1`, `AAPL`, `GOOG`,
  `SPCX`, `HONA`, `005930.KS`, `7203.T`, `SAP.DE`, `MC.PA` (attendu : 200 image/png ; noter ceux qui tombent en monogramme et
  compléter `LOGO_DOM` — **puis passer `MT_LOGO_ENT_V` à 2** (`trading.js`) : les 404 restent 7 jours au CDN et un jour au
  navigateur, une nouvelle adresse les contourne) ; `/api/marche?q=carte&m=sp500`, `dow`, `kospi`, `nikkei`, `dax`, `cac`
  (attendu : 200, 80 / 30 / 40 valeurs, des capitalisations plausibles ; pour le S&P 500, comparer ses 80 avec une carte du
  S&P de référence — Marvell, 233 Md$ au relevé, n'est pas candidate : vérifier s'il est entré dans l'indice).
- **Un jour férié de l'agenda qui n'en est pas un pour la bourse** (corrigé le 31 octobre 2026 ; `mtFerieUS`, partagé avec la barre de
  la salle, `mtMarche`) : l'agenda donne « Bank Holiday » USD à Columbus Day (2e lundi d'octobre, relevé `mt-releve.json` du 12 octobre
  2026) et au Veterans Day (11 novembre, ou le jour chômé), jours où Wall Street et les futures du CME tradent : `mtFerieBanques(iso)`
  les écarte. `mtFerieUS` dit d'abord la table de la bourse américaine (`SW_FERIES`, `swing.js` : Vendredi saint compris), puis
  l'agenda ; la salle et la carte ne les disent plus fériés.

### Tests
`mtlogo.mjs` (Node seul, sans réseau : le pipeline des logos — PNG, en-têtes, GOOG, refus d'un 16 px, d'une page HTML, d'un SVG,
de plus de 400 Ko, JPEG et WebP, l'image par défaut, l'icône d'un site, une valeur de Séoul, 502 / 404 / 400, la mémoire, une
source muette coupée à 2,5 s, des sources qui refusent (403, 401 → 502), `LOGO_DEV_TOKEN` jamais écrit — et les cartes — la
forme, le tri, le « spark » par 20, le graphe pour ce qui manque, une valeur retirée, trop peu de valeurs, la mémoire, chaque
marché, les noms du prototype (400), les tables et leurs secteurs, les candidates du S&P 500, un « spark » muet ; 48
contrôles) ; `mtcartes.mjs` (le sélecteur, chaque marché, la séance à l'heure de Paris — ouverte, à midi, avant l'ouverture,
fermée, férié à Séoul et à New York —, la bulle en wons, les logos de Séoul, le clavier, seul le marché montré relu, une source
muette qui garde la hauteur de la carte, le réglage gardé ; au bureau, à 1280 × 800, le marché choisi en vue dès le premier
affichage, la source tenue en attente ; 1440 900, 390 844, `JD_CLAIR=1`) ; `mtrade.mjs` (les logos dans la carte du Nasdaq 100 : les huit plus grosses, alt,
pastille, placement, rien sous 20 px, le texte inchangé, SPCX en monogramme jamais redemandé, la bulle, le secteur ouvert,
×1,5 ; la séance en légende) ; `mtaille.mjs` (la carte à quatre tailles : les logos dans leurs cases, le sélecteur dans le bloc
ou parti) ; `mtbiblio.mjs` (les dix plus grosses valeurs et leurs logos) ; `clair.mjs` (la pastille et le pouce en clair).
`base.mjs` répond 404 à `q=logo` et 502 à `q=carte` par défaut (sinon le serveur des tests rendrait la page entière, 14 Mo, à
chaque logo) ; `mtdonnees.mjs` : `pngPlein`, `apiMarche`, `muette`.

### À valider avec l'utilisateur
Les marchés et leur nombre de valeurs ; le sélecteur en tête de la carte (noms courts, défilement au doigt) ; les étiquettes à
Séoul et à Tokyo (noms courts plutôt que numéros) ; la capitalisation approchée (≈) et dans la monnaie du marché ; la capsule de
la séance (« Fermé ») ; les logos (pastille blanche, placement, monogramme) et leurs sources (banques d'images publiques non
documentées — vérifier leurs conditions avant d'ouvrir à tous — ou logo.dev, payant, avec `LOGO_DEV_TOKEN`) ; une ligne
« Logos des entreprises : marques de leurs propriétaires » aux Crédits de Mon profil (hors de cette zone).
