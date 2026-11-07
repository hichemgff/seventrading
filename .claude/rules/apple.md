---
paths:
  - "outils/apple/**"
  - "outils/couleurs/**"
  - "outils/boutons/**"
  - "outils/tests/apple.mjs"
  - "outils/tests/vert.mjs"
  - "outils/tests/orplein.mjs"
  - "outils/tests/outil.mjs"
  - "outils/tests/ordose.mjs"
  - "outils/tests/champs.mjs"
---
# Le style Apple et les couleurs (vert, rouge, or)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

## Le style Apple (`outils/apple/`, choix de l'utilisateur, 13 octobre 2026)

« Prends tout ce qu'il y a dans developer.apple.com/design et applique-le au site », puis « regarde la librairie entière
d'Apple, tu as tous les éléments possibles » et « j'aime pas le gris des cartes ». Les composants d'iOS 26 et de macOS 26
(Liquid Glass), à leurs mesures (relevées dans Framework7 v9, licence MIT). Trois parties :
- **`apple.css`**, injecté **en tout dernier** par `outils/comparateur/injecte.py` (après `vert.css`) ; chaque règle est
  forcée par `html.v2 :is(<sélecteurs>,#ap#ap#ap#ap)` (comme le `#vc` de `vert.css`). Le monde (`#md`), la citation du jour,
  le bilan, le code et Before 30 gardent leur police ; l'admin est au même style que le reste du site depuis le 15 octobre 2026.
  - **La police d'Apple partout** (`--ap-font` : `-apple-system`, le vrai SF Pro sur Mac, iPhone et iPad, Inter ailleurs ; SF
    Pro et les SF Symbols ne peuvent pas être servis par un site) ; les grands titres en SF Pro Display gras, approche serrée.
    Geist ne sert plus que là où `apple.css` ne passe pas.
  - **Les couleurs sémantiques du mode sombre** (`--ap-*` : libellés, séparateurs, remplissages, couleurs système) ; `--v-*` et
    `--bg` ramenés à Apple (noirs francs, filet `rgba(84,84,88,.34)`, texte secondaire `rgba(235,235,245,.62)`).
  - **Le fond noir franc** (plus de grille dorée ni d'aurore : `body::before/::after`, `.v2-aurore`, `.jd-aurora`, et `.v2-grille` de `v4.js` — la grille de points d'or qui s'allumait autour de la souris, oubliée jusqu'au 16 octobre 2026) et **aucun
    décor** (choix de l'utilisateur : « les retirer ») : ni sol en perspective, ni halo qui suit la souris, ni rayon, ni
    projecteur, ni inclinaison des cartes. **Les mots géants restent** (« pas si dégueu, mais à adapter au style Apple ») :
    lettres pleines très discrètes (dégradé `rgba(235,235,245,.085)` → `.012`), SF Pro Display 800, approche −0,055 em ; les
    rangs en filigrane de même.
  - **Les cartes : le verre sombre**, plus le gris plein `#1C1C1E` (essayé puis refusé : « j'aime pas le gris des cartes ») —
    `--lg-teinte` `rgba(20,20,22,.6)`, voile clair en haut, filet `rgba(255,255,255,.085)`, arête de lumière en haut, pas
    d'ombre portée.
  - **La barre du haut** (et sa bande) : le verre noir flouté de la barre d'outils de macOS 26 ; recherche, cloche, menu et
    compte en **boutons de verre** ronds ou en capsule. **Le menu** : la barre latérale flottante de macOS 26 (verre, 24 px de
    rayon à partir de 1 200 px), sélection grise de 10 px de rayon (plus de trait d'or : `::before` / `::after` de
    `.nav-item`), titres de groupe en 11,5 px gras gris.
  - **Les boutons** : l'action principale est **la capsule « bordered » d'Apple teintée d'or** (`--ov-*` redéfinis : aplat or à
    20 %, texte or pâle, ni dégradé ni liseré ; les listes d'`or-verre.css`, plus `.obj-btn.dore` et `.cpt-b1`) ; les autres,
    **la capsule de verre d'iOS 26** (verre clair `rgba(255,255,255,.075)`, arête de lumière, libellé blanc en 600, ressort au
    clic) ; détruire, la capsule teintée de rouge ; **les boutons ronds** (⋯, ‹ ›, ×, étoile, − +, fermer) : le bouton de verre
    circulaire ; un choix déjà en vigueur (« Aujourd'hui ») est éteint.
  - **Les sélecteurs segmentés** (les rails de période, de phase, de vue… : la liste `acc-seg` … `sp-e-seg`) : la piste grise
    d'Apple (`rgba(118,118,128,.24)`) et le pouce gris `#5C5C61` (`--nr-on` : les onglets choisis d'`or-rare.css` aussi) ; les
    rails d'onglets d'une fenêtre (`.cpa-tabs`, `.cpf-ptabs`, `.pf-nav`) : les onglets seuls. **Les pastilles de filtre**
    (couches du calendrier, catégories du dictionnaire, jours…) : capsules grises, pouce gris quand elles sont choisies.
  - **Les interrupteurs d'iOS 26** : piste `#39393D`, **pouce blanc en capsule**, vert d'Apple quand c'est activé, pour toutes
    les formes de la maison (`.pf-sw`, `.cpa-int`, `.ob-sw`, `.cm-sw-t`, `.cc-sw`, `.cpf-sw`, `.cpf-tgl`), plus larges qu'avant
    (52 × 26 pour la plupart).
  - **Les champs** : un remplissage gris discret, sans creux ni filet, un anneau clair au focus ; les listes de choix maison
    (`select.jd-sel`) en capsule de verre ; **les recherches** en capsule grise — le champ d'une capsule à icône (`.cpt-q`,
    `.cpf-search`) reste transparent et prend toute la capsule (règle à cinq identifiants : celle des champs en a quatre et ses
    `:not()` la faisaient passer devant, un rectangle gris derrière « Une firme, une formule… », bug du 14 octobre 2026) ; une
    liste de choix à logo (`select.jd-sel-logo`, la prop firm de la fiche) garde ses 38 px à gauche ; un texte éditable d'une
    liste (règles de la fiche) n'a qu'un léger fond qui épouse le texte, sans anneau. Test : `champs.mjs`. **Les cases à cocher de macOS** : carré arrondi
    gris ; cochée, vert d'Apple et coche **blanche** ; les coches de la Discipline : le rond plein des Rappels.
  - **Menus et popovers** (`.jd-cf-pop`, `.cpt-menu`, menus de la barre, calendrier maison, `.st2-pop`, `.cm-menu`, `.cpf-pop`…) :
    le verre épais (`--ap-plaque`, flou de 36 px), 18 px de rayon, lignes surlignées en gris. **Les alertes d'iOS 26**
    (`jdAlerte`, `jdConfirmer`, `jdDemander`) : plaque de verre de 34 px de rayon, texte à gauche (titre 17 px, texte 15 px gris),
    deux boutons capsule de 48 px côte à côte. **Les grandes fenêtres et les feuilles** (centre d'ajout, Configurer, fenêtre de la
    courbe, feuille de la Communauté…) : verre épais, 32 px de rayon. La palette et l'aide : verre épais, le symbole blanc sur une
    tuile grise (plus d'or). **Les bulles d'aide** (`.cpf-tip` et celles des graphiques) : celles de macOS 26.
  - Les tableaux en listes de macOS, des barres de défilement fines, **l'anneau de focus clair** (`outline-color`, plus l'or).
- **`symboles.js`** — **les icônes façon SF Symbols** : `JD_SF` (145 tracés pleins sur la grille 56 × 56 de Framework7 Icons
  5.0.5, licence MIT recopiée en tête du fichier) et `jdSF(nom, classe)`. Fabriqué par
  `python3 -I outils/apple/symboles.py <dossier svg de framework7-icons>` (la liste `NOMS`, tracés à deux décimales ; le `transform="translate(…)"` d'un tracé ou de son `<g>` est appliqué aux coordonnées — sinon une quinzaine de symboles, `money_dollar_circle`, `building_2`, `layers`… sortaient décalés en haut à gauche). Injecté
  **en tête** du bloc `JD-V2-JS` (`outils/design/injecte.py`) : le menu latéral (`JD_V2_SF` de `v2-body.js`), la palette
  (`ICO_SF` d'`index.html`) et l'aide (`ICA_SF` de `v3.js`) s'en servent d'eux-mêmes.
- **`apple.js`** puis **`apple-icones.js`**, à la fin du bloc `JD-V2-JS` (le dernier de la page, après tous les modules) : la
  recherche et le bouton du menu (masques), la cloche et `BARRE_IC` ; puis **les 22 jeux d'icônes des modules** (`A2_ICO`,
  `CPT_IC`, `EQ_ICO`, `MT_ICO`… ; table `C` des noms qui reviennent, `P` de ceux propres à un module) : chaque entrée reçoit
  son symbole dans le `<svg>` du module (un `<svg class="jd-sfi">` intérieur à 88 % de la case, `path.jd-sfp` plein), qui
  garde sa classe et sa taille ; une entrée sans équivalent garde son tracé ; l'admin a les siens (`ADM_SF` de `pilotage.js`) et le monde garde les siens. Une
  nouvelle icône : un nom de `JD_SF` dans la table (et dans `NOMS`, puis relancer `symboles.py`, s'il manque).
- **Les vrais SF Symbols** (demandés par l'utilisateur) : **impossibles sur un site**. La licence d'Apple les réserve aux apps
  de ses plateformes (images « fournies par le système » des accords Xcode et SDK d'Apple ; un site n'y entre pas), et ce sont
  des caractères privés que seule la police SF des développeurs sait dessiner : ni Windows, ni Android, ni même un Mac ou un
  iPhone ordinaire ne les afficherait (des carrés vides). Le jeu de Framework7 (MIT, dessiné pour leur ressembler) reste.
- **`apple-ui.js`, le socle** (deuxième passe du 13 octobre 2026, captures à l'appui : « le vert n'est pas une couleur
  d'accent ! le vert doit être représenté que pour du gain ou positif », « la matière certificat, à laisser que pour les cards
  challenge certificat, ça fait trop sinon », « je veux pas de transparent sur les bougies ou barres de progression », les
  ronds à crans, les frises et les cartes à liseré « pas au style d'Apple »). Injecté **en tête** du bloc `CPF-JS`
  (`outils/comparateur/injecte.py`) ; styles `.ap-*` à la fin d'`apple.css` :
  - `apAnneau(p, {t, ep, w, c, tip, lib})` — **l'anneau d'Activité** : trait épais, bouts ronds, départ à midi, piste opaque
    `#2C2C2E`, couleur pleine, il se trace à l'arrivée ; `apAnneau([{v, t}, …])` = l'anneau partagé (gagnés / perdus) façon
    Swift Charts. **Plus aucun anneau à crans, graduations, aiguille, bouton au bout de l'arc, lueur ni bague qui tourne.**
  - `apJauge(v, max, {note})` (une note sur 10 dans un petit anneau : vert de 7 à 10, orange de 4 à 6, rouge en dessous),
    `apProg(p, {t, h})` (la piste d'Apple : capsule opaque, part faite pleine), `apBarres(L, {w, h, gap, max, r})` (barres pleines
    aux coins arrondis autour d'une ligne de zéro en filet plein ; un zéro = un petit trait orange), `apSpark(L, {w, h, base})`
    (la petite courbe de la Bourse : trait plein, ligne de départ en filet), `apTon(x)`.
  - Tons : `.ap-t-pos` (un gain, `#30D158`), `.ap-t-neg` (une perte, `#FF453A`), `.ap-t-ora` (équilibre, retard, `#FF9F43`),
    `.ap-t-neu` (ni gain ni perte, le gris d'Apple `#8E8E93`), `.ap-t-bl`.
  - **La liste des Réglages d'iOS** : `.ap-gr` > `.ap-gr-t` (titre), `.ap-gr-b` (le bloc) > `.ap-li` (`.ap-tu` tuile grise de
    30 px au symbole blanc, `.ap-li-t` avec `<b>` / `<em>`, `.ap-li-v` la valeur, `.ap-li-ch` le chevron ; séparateur fin à 60 px),
    `.ap-gr-p` (la note) ; **la pastille** `.ap-badge` (capsule `#2C2C2E`) ; **la page de calendrier** `.ap-date`.
- **Les règles du style Apple** (elles priment sur les choix plus anciens qui les contredisent, ci-dessous) :
  - **Le vert `#30D158` ne dit qu'un gain ou une valeur positive** (montant, %, barre, point, courbe d'un gain ; la progression
    d'un compte en gain ou d'un objectif atteint ; « Validé », « Payé ») — **jamais un accent** : ni point d'état (« en direct »,
    « à jour »), ni icône, ni bordure, liseré, lueur, anneau autour d'un logo, tuile d'icône, fond de pastille / case / carte, ni
    couleur de phase (Financé n'est plus vert, Live plus violet en accent). Le rouge `#FF453A` de même pour une perte ;
    l'orange pour l'équilibre et le retard ; l'or pour la marque et l'action principale ; **tout le reste aux couleurs de libellé
    d'Apple** (blanc, `rgba(235,235,245,.6)`, gris opaques `#1C1C1E` / `#2C2C2E` / `#3A3A3C`, gris système `#8E8E93`).
    Une couleur d'identité (rubrique, firme) ne va plus sur une bordure : au plus dans une tuile d'icône.
  - **Les cartes** : le verre sombre, sans liseré coloré, sans lueur de coin, sans bordure verte / rouge, **sans mot géant ni
    numéro en filigrane à l'intérieur** (le mot géant reste permis une fois par page, dans le pupitre du haut), sans pointillés
    (sauf une zone de dépôt), sans hachures, sans décor qui tourne, respire ou balaie.
  - **La matière certificat** (fond noir, lueur verte dans le coin, liseré vert) : **seulement** les cartes certificat de la
    vitrine (`.a2-ce`) et la fenêtre du certificat (`#vc-ov`). `apple.css` rend neutres `--vc-f`, `--vc-b`, `--rc-*`, `--cg-*`,
    `--cr-*` partout ailleurs, `--ve` / `--ve-t` (liserés, bords) = filet blanc à 10 %, `--ve-p` (points, icônes) = `#8E8E93`,
    `--ve-an` / `--re-an` (anneaux) = le vert / le rouge pleins ; le mode boss (`.acc-boss`) garde son vert.
  - **Graphiques et jauges pleins, jamais translucides** : barres, bougies, pistes, anneaux, traits ; pistes opaques `#2C2C2E` ;
    « rien » = pas de barre (ou un trait gris), jamais une barre vide en contour ou en pointillés.
  - **La bande défilante** façon Bourse : logos sans anneau de couleur, petites courbes pleines, séparateur gris.
  - Restent tels quels (choix de l'utilisateur) : la médaille E des comptes (sans le taureau), la porte du coffre, la vitrine des
    certificats, le graphique « cours et volume », le mode boss, les interrupteurs verts d'iOS, la coche verte d'une règle tenue.
  - **Le contrôle `apple.mjs`** (`node apple.mjs 1440 900 [seul=vue,…] [cat=…] [detail]`) : vue par vue, ce qui sort encore du
    style — `accent` (vert / rouge hors d'un gain / d'une perte), `certificat` (lueur), `liseré`, `crans`, `translucide`,
    `filigrane`, `icone` (icône au trait qui n'est pas un symbole) ; détail dans `shots/apple.json`.


### Le vert et le rouge d'Apple (choix de l'utilisateur, définitif)

« Le vert et le rouge d'Apple » (couleurs système du mode sombre) : **un seul vert `#30D158`** et **un seul rouge `#FF453A`**,
partout où il y avait du vert ou du rouge — marques des graphiques (barres, capsules, jauges, code-barres : `--ch-v` / `--ch-r`),
traits et points des courbes (`--ch-lv` / `--ch-lr`), chiffres et texte (`--v-txt` / `--r-txt`), matière translucide du
certificat (`--ve`, `--ve-p`, `--rc-*`…), anneaux. Les trois verts d'avant (barres `#22A55C`, traits `#2FCB6E`, texte `#4BE08A`)
et les trois rouges (`#E0474E`, `#F2555A`, texte `#FF8A8E`, avec `#E5484D`) ne font plus qu'un ; structure, opacités et règles
inchangées. Nuances : vert foncé `#248A3D`, pâles `#8DE6A3`, `#C1F1CD`, `#E0F8E6`, rouge pâle `#FFB5B0` ; anneaux (voir plus bas) ;
teintes pleines de survol des barres `#18692C` / `#7C221C`. Toute autre nuance de vert ou de rouge prend la teinte d'Apple à la
même clarté. Gardent leurs couleurs : la carte du Nasdaq 100 du Mode Trading (les sept crans de TradingView, choix de l'utilisateur), les marques (Google, YouTube, Trustpilot, le rouge de FinancialJuice `#B4232A` et son éclair),
les firmes (`#1D7443`, palette de `v7.js`), les avatars, les identités (Mode Trading, lexique), le monde (`outils/monde/`),
Before 30, et la palette néon de l'ancien thème (`#00FF88`, `#FF3040`…), invisible dans le nouveau design. Ne pas réintroduire
les anciens verts et rouges.

### Jamais de dégradé sur le vert ou le rouge (choix de l'utilisateur)

« Quand tu mets les couleurs rouge ou vert, je ne veux pas de dégradé, ça fait moche » : un montant, une barre, une
jauge, une case ou une aire en vert / rouge est d'**une seule couleur pleine** (le vert `#30D158`, le rouge `#FF453A` d'Apple,
voir plus bas) — plus de texte en dégradé (`background-clip:text`), plus de barre en dégradé. Fait
dans la comptabilité, le calendrier (cases, code-barres, instruments, tours du relief) et le graphique « Mois par mois »
(`renderMoneyChart`). Un nouveau bloc : couleur pleine.

### Les graphiques en couleurs pleines (choix de l'utilisateur, octobre 2026)

« J'aime pas l'effet transparent vert et rouge » sur les barres, curseurs et courbes, « la courbe doit être beaucoup plus
visible et plus design », « je veux plus d'effet transparent sur les curseurs, courbes, graphiques » : **les marques des
graphiques sont pleines**, à la manière d'Apple — barres, capsules, jauges, code-barres, barres fendues en `#30D158` / `#FF453A`
(le vert et le rouge d'Apple, ceux des bougies du graphique de la séance ; `--ch-v` / `--ch-r` de `vert.css`, `--vb-f` / `--rb-f` y
renvoient, sans trait autour), traits et points des courbes des mêmes couleurs (`--ch-lv` / `--ch-lr`), l'équilibre en orange plein ;
**plus d'aire** sous les courbes, un trait plein et épais (2,6 à 3 px), les points pleins cerclés de la couleur de la plaque
(`#141416`), le dernier plus gros ; au survol, les autres barres passent à une teinte **pleine plus sombre** (`#18692C` / `#7C221C`, jamais d'opacité) ;
le viseur gris plein `#5A5A61` ; l'étiquette de la dernière valeur en pastille pleine (texte blanc). **Le découpage vert / rouge
d'une courbe** passe par `jdDecoupeSigne` (`comptes.js`, aussi utilisé par la fiche et les Statistiques) : chaque tronçon prend
la couleur de son signe, seul l'endroit où la courbe croise zéro change de couleur à la hauteur du zéro (un découpage à la hauteur
du zéro teintait des deux couleurs un tronçon qui longe zéro). Restent translucides : les lisérés et la matière du certificat,
les points « en direct » et les pastilles d'état. Les chiffres prennent le même vert, plein.
Tests : `vert.mjs` (les couleurs pleines des graphiques passent, `PLEINS`), la palette de `stats2.mjs` (un vert translucide sur
une barre ou un point est signalé).

### Un seul vert (choix de l'utilisateur)

Le turquoise d'autrefois (`#14B8A6`, `#2DD4BF`, `#5EEAD4`, `#0D9488`, « tire sur le cyan ») est remplacé **partout** par le
même vert que les gains, celui d'Apple : `#30D158` (base et chiffres, `--v-green`), `#8DE6A3` (pâle), `#248A3D` (foncé),
`#C1F1CD` / `#E0F8E6` (très pâles), dans tous les modules (`outils/*`), la couche v2 et les parties d'origine
d'`index.html` (objectifs d'autrefois, jalons, cycles, graphique « Mois par mois » `CH_IN`). La phase **Financé** prend
ce vert. Seul Before 30 (espace de Hichem) garde ses couleurs. Ne plus introduire de turquoise.

### Le vert du certificat, partout (`outils/couleurs/vert.css`)

**Remplacé en partie par le style Apple (13 octobre 2026, voir « Le style Apple ») :** la matière certificat ne reste qu'aux cartes
certificat (`.a2-ce`, `#vc-ov`) et le vert ne dit plus qu'un gain — `apple.css` neutralise les variables de ce fichier partout
ailleurs. Ce qui suit décrit `vert.css` tel qu'il est écrit (ses sélecteurs servent encore à forcer les couleurs pleines).

Choix de l'utilisateur, en trois temps (« remplace tout le vert du site que j'aime pas, laisse que les chiffres dans cette
couleur, le reste avec le vert que j'aime », puis « le vert pâle c'est que pour les chiffres, pas les autres éléments » et
« arrête de mettre en accent le blanc… breakeven orange… le rond en vert comme j'aime ») :
- **Le vert plein ne sert qu'aux chiffres et au texte** (montants, pourcentages, « Payé », « Validé ») : `#30D158`, le vert d'Apple
  (autrefois un vert pâle à part, `#4BE08A`).
- **Tout élément** — anneau, arc, crans, liseré, bord, icône — prend **le vert sombre du
  liseré de la carte certificat** (les graphiques — barres, courbes, points, curseurs — sont pleins, voir plus haut) (troisième demande, « même ça c'est le vert que j'aime pas », sur des anneaux à 62 % et
  des points à 85 %) : `#30D158` en transparence, **jamais plus vif que le liseré** (`--ve` et `--ve-t` .45 pour les
  lisérés, bords, anneaux, crans, traits et courbes ; `--ve-p` .55 pour les points et les icônes ; `--ve-l` lueur .22) —
  règle chiffrée : canal vert × opacité ≤ 124 (`#30D158` jusqu'à 59 %) ; jamais de `#30D158` plein ni d'aplat vert. Matières : la carte
  certificat (fond noir, lueur verte dans le coin, liseré `--ve` : `--vc-f` / `--vc-b`) et la barre au trait (un trait net
  `--vb-t` autour d'un fond à peine teinté `--vb-f`) ; rouge `--rc-*` / `--rb-*` (`#FF453A` : en transparence sur les éléments, plein en texte).
- Un module dont le ton colore ses chiffres (`--t`, pâle) a un second ton pour ses éléments (`--te`, profond) : il n'en reste
  qu'aux Statistiques (`#st2`) ; les comptes et la comptabilité n'en ont plus (style Apple).
- **Sur un fond vert sombre, le contenu est blanc** (quatrième demande : « quand il y a le fond vert sombre, pas besoin de
  mettre le texte ou l'icône en vert aussi — mets-le en blanc pour que ça ressorte mieux, sinon ça fait trop de vert ») :
  pastilles et étiquettes du certificat, tuiles d'icône, certificats de la vitrine, boutons d'action « vifs », statuts « Payé », tuiles de l'Empire et du guide —
  texte, chiffres et icônes en blanc `#F2F2F4` ; le vert reste au liseré, à la lueur et aux petits points d'état. Même règle
  pour le rouge (section 11 de `vert.css`). Les chiffres gardent leur vert / rouge sur le verre gris neutre (cartes, pupitres).
  **Jamais de noir sur du vert** (choix de l'utilisateur : « jamais de noir sur du vert, toujours du blanc ») : sur un fond vert ou
  rouge, même plein, le texte et les icônes sont blancs `#F2F2F4` (étiquette du dernier point de la courbe de la fiche et de la
  fenêtre « agrandir » — à la matière du certificat —, coches de la Discipline, sceau du coffre, pastilles du monde…). Test : `vert.mjs noir`.
- **Les anneaux : le dégradé vert → noir, en plein, de la carte « Challenge validé »** (choix de l'utilisateur : « je veux pas voir
  ce vert [translucide] dans les anneaux nulle part ») : dégradés SVG communs `#jd-an-v` / `#jd-an-r` (posés par `v12.js`),
  `--ve-an` / `--re-an` dans `vert.css` (`url(#jd-an-v) #1C7B34` : une couleur pleine de secours ; vert `#26A746` → `#18692C` →
  `#08240F`, rouge `#CC372E` → `#80231D` → `#2E0C0A`, secours `#9E2B24`) — cadrans des comptes, de
  l'accueil, de la fiche, anneaux des pages ; un seul trait, **sans lueur ni double cercle** — l'effet « tube » (liseré +
  cœur sombre) a été essayé puis refusé (« flou », « horrible ») : ne pas y revenir. Les pastilles d'état (« Financé », « Au-dessus
  de la base ») : texte blanc.
- **Le blanc n'est pas une couleur d'accent** : anneau, barre, point, onglet ou repère allumé ne sont jamais blancs (vert
  profond, couleur de famille ou gris discret) ; le texte courant reste blanc / gris ; le point final d'une courbe a un
  anneau sombre, pas blanc.
- **L'équilibre (zéro, breakeven) est orange** `#FF9F43` (texte `#FFB66B`) : case, semaine, mois (pupitre `eq`) ou année du
  calendrier tradés à 0 $, barre nulle du code-barres, carte, fiche, pupitre ou en-tête de section au P&L nul (`t-nul`, `.nul`),
  arc « moyen ». Ce qui n'a pas encore été tradé n'est pas un équilibre : chiffre neutre (`t-vide`, `vide`), éléments au vert profond.
- Take Profit Trader, Lucid et deux teintes de la palette des firmes (`v7.js`) ont un vert forêt `#1D7443` (un vert de firme
  qui reste sous l'éclat du liseré), comme la première formule des guides (`CPX_PC`) ; les « + » de Cycles prennent la
  matière du certificat à la couleur de leur firme.
- L'anneau du score de l'équation (`eqScoreAnneauHTML`, depuis le 16 octobre 2026 ; plus d'anneaux par famille) : la couleur
  pleine du feu (vert, ambre, rouge, gris) sur une piste sombre du même ton ; les points d'état de l'équation (pastilles des
  voyants, niveaux, lampes du feu, sources) gardent leur rouge / ambre / vert pleins ; « Conseil » et « Indication » ont un
  point gris ; la tuile du cadenas (`.eq-lock-i`) garde l'argent de sa famille « À chaque entrée » (une identité en argent,
  pas un blanc d'accent).
- La tuile « Rythme » (coffre et accueil, `vtRythmeHTML`) : au style d'Apple, le chiffre et les écarts entre les derniers payouts en barres grises pleines (`apBarres`) ; plus de frise (« pas Apple »).
Injecté **en tout dernier** par `python3 outils/comparateur/injecte.py` (après `or-rare.css`) ; chaque règle est forcée par
`html.v2 :is(<sélecteurs>,#vc#vc#vc#vc)` (quatre identifiants : elle passe devant les règles des modules, même en
`!important`), un pseudo-élément après la parenthèse (`:is(…)::before`). Le monde (`#md`), l'écran d'accès, le bilan,
Before 30 et les avatars ne sont pas touchés. Un nouveau bloc vert : chiffre en vert plein `#30D158`, le reste en vert profond (le même,
en transparence).
Test : `vert.mjs` — fonds délavés (sans option), `rouge`, `traits` (anneaux et arcs épais en vert pâle ou plein), `pale`
(un vert plus pâle que `#30D158` sur un élément), `vif` (un élément plus vif que le liseré du certificat : canal vert × opacité > 124),
`surfond` (un texte, un chiffre ou une icône verts sur un fond vert sombre — ou rouges sur rouge), `noir` (un texte ou une
icône sombres sur un fond vert ou rouge), `blanc` (le blanc en accent) ; `seul=vue,…` ; et 390 844.

### L'or rare (`outils/boutons/or-rare.css`)

Choix de l'utilisateur : « de l'or un peu trop partout, ça fait pas classe — rare, léger, équilibré ». L'or ne reste
que pour **la marque** (logo, MINOTOR TRADING), **l'action principale** d'un écran (boutons de verre doré
d'`or-verre.css`) et **un seul repère par section** (le cadran du coffre, le record — certificat `.a2-ce.rec` ; la tuile « Record » du trésor et le meilleur mois du coffre n'en ont plus, style Apple —, la médaille du classement, le mode boss, le code promo, la note
Minotor, la carte de l'Empire, les jauges de la phase challenge). Tout le reste est neutre : **chiffres en blanc**
(trésor, vitrine, compartiments, tuiles, objectifs, verdict, cartes de compte), étiquettes au-dessus des titres en
gris, **onglets et périodes choisis en verre clair** (plus de pastille dorée), icônes dans des tuiles à filet
blanc, cadres en filet blanc, compteurs en pastille neutre ; dans `#acc2`, `#vt-host`, `#st2`, l'accent
`--a2-or-l` devient un ivoire discret (`#E6E1D3`). Fichier injecté **en tout dernier** (après `or-verre.css`).
**Deuxième passe** (« plein de choses encore en or : mets du vert, du rouge ou du blanc ») : l'or des **données**
disparaît aussi — les variables d'or de chaque module (`--a2-or`, `--k-or`, `--cp-or`, `--d-or`, `--o-or`, `--mt-or`,
`--c-gold` du comparateur) deviennent l'argent `#D6D6DB` / `#F2F2F4`. **Vert** = ce qui réussit (jours tenus de la Discipline,
« Payé »), **rouge** = ce qui coûte, **blanc** = le neutre (jauges et cartes de challenge,
anneaux « en cours », « Sommet » de la courbe, radar, long, annonces du calendrier, aujourd'hui en disque blanc,
« moyen » des jauges et des notes, frise / horloge / barres du guide, meilleure tranche de l'horloge des stats
cerclée de blanc). L'écran d'accès, le bilan et Before 30 ne sont pas touchés (l'admin est au style d'Apple, voir « L'admin »).
**Troisième passe, page par page avec l'utilisateur** : **plus aucun or plein nulle part** (« c'est horrible ») — les
ronds « + » (Ajouter un compte, photo de profil, centre d'ajout), compteurs et étiquettes en verre clair ou disque blanc ;
**un gain en vert** (la vitrine : chaque certificat a un **liseré vert et le montant vert** ; **le record est une carte d'or brillante** — fond d'or, liseré d'or clair, reflet qui passe en boucle `a2Brille`, étiquette « Record » en or, montant en blanc —, payout du calendrier, « Payé », meilleur mois du coffre, médaillons des
repères de l'accueil) ; **un compte en gain en vert** — même vert que le financé, challenge compris — et **en perte
en rouge** (cartes « Tes comptes en cours », `.a2-ca.neg`) ; **les annonces CPI / PPI / NFP / FOMC en rouge** (c'est
important) ; ce qui est activé (cases cochées, interrupteurs, coches de la Discipline) en vert ; bouton Mode Trading :
texte et flèche blancs, seul le pictogramme reste doré. Test : `orplein.mjs` (tout fond d'or opaque visible).
**Ne pas abuser du blanc non plus** (choix de l'utilisateur : « le blanc, faut pas en abuser ») : dans le comparateur,
**le prix des offres est en vert** (cartes `.cpx-px b`, liste `.cpx-l-p b.px`), **le code promo en or** (verre doré
`.cpf-code`, jamais d'or plein) et **les notes moyennes en ambre** (`--c-amber` `#F0B44C` : anneau d'une note de 7,
jauge « moyen » de la lecture Minotor) — vert pour le haut, rouge pour le bas. Un nouveau bloc : pas d'or par défaut. Test : `ordose.mjs` (compte l'or par vue, page entière ; « detail » pour les sélecteurs).

## Le convertisseur et la calculatrice (⌘D / ⌘E, 7 novembre 2026)

Demande : « modifie la calculatrice et le convertisseur pour l'adapter au design actuel du site, il est encore sur l'ancien design ».
Le code reste celui d'`index.html` (`outilOuvrir`, `outilRendre`, `#outil-overlay`) ; le style est à la fin d'`apple.css` (« LE
CONVERTISSEUR ET LA CALCULATRICE ») : la plaque de verre des alertes (30 px d'arrondi, `--ap-flou`, `--ap-plaque-arete`, le voile
noir flou), la police d'Apple partout (plus de chasse fixe ni de majuscules espacées), des champs remplis au gris tertiaire d'iOS
sans liseré et l'anneau gris au focus, « $ » et « € » en gris ; le pavé en capsules grises (les opérations un cran plus clair,
← et C plus discrets), **« = » seul teinté d'or** (`--ov-fond`, l'action principale) ; un calcul illisible en gris (plus en
rouge) ; le filet vide sous le convertisseur parti (`.cv-rap:empty`). **Le taux** est un champ maison (`.cv-taux-in`, texte,
`inputmode=decimal`) : plus le champ numérique du navigateur et ses flèches ; il s'écrit à la française (« 1,13345 »), lit la
virgule (`outilSetTaux` → `outilNombre`), Entrée l'enregistre, hors de 0,1 à 10 le taux d'avant revient. Le mode clair suit par
les jumelles de `clair.py`. Test : `outil.mjs` (1440 900, 390 844, `JD_CLAIR=1`).

