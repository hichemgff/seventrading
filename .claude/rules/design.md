---
paths:
  - "outils/design/**"
  - "outils/boutons/**"
  - "outils/responsive/**"
  - "outils/tests/menus.mjs"
  - "outils/tests/ecrans.mjs"
  - "outils/tests/ecrans-tout.sh"
  - "outils/tests/verre.mjs"
  - "outils/tests/orverre.mjs"
  - "outils/tests/coins.mjs"
  - "outils/tests/carnet.mjs"
  - "outils/tests/responsive.mjs"
  - "outils/tests/logoforme.mjs"
---
# La couche de design v2, le menu, les vestiges, les contrôles maison, le responsive

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

- **Menu de gauche** : la rubrique de Challenges / Financés / Live s'appelle **« Mes comptes »** (anciennement
  « Trading », choix de l'utilisateur). La page `sim` (le panier et les cycles d'achat) s'appelle **« Cycles »** dans le menu, la palette et
  l'aide (anciennement « Propfirms », choix de l'utilisateur). Le « Rituel du matin » (`ouvrirRituel` : le menu, la palette ; le
  bouton `.phase-rit` d'à côté de la bascule de phase est retiré, choix de l'utilisateur, 15 octobre 2026) s'appelle **« Ma stratégie »** (anciennement « Équation du risque », choix de l'utilisateur, 25 octobre 2026 : « l'équation du risque qu'on va renommer en « Ma stratégie » ») : refait en tableau de bord, voir « L'équation du risque » plus bas. **Le nom à l'écran est « Ma stratégie »** (le menu, le titre de la page `.eq-marque`, la palette — « Ta stratégie et ton équation du risque, avant la séance » —, l'aide, la visite guidée, l'onboarding, l'admin `ADM_PAGES` / `ADM_FX`, les leçons et le lexique de Learning, les libellés accessibles) ; **le calcul du jour garde son nom** d'équation du risque (la règle « Équation du risque remplie » de la Discipline et ses lectures, la source « Équation du risque posée » du Pass, « Équations posées » de l'admin, les textes qui parlent de « ton équation ») : aucune donnée à migrer.
  **Le menu est rangé par titres** (choix de l'utilisateur, sans titres repliables ni pastilles en plus) : Tableau de bord ;
  **Mes comptes** (Challenges, Financés, Live, Démo — voir « Les comptes démo ») ; **Ma journée** (Ma stratégie — `data-view="equation"`,
  `closeSidebar();ouvrirRituel()` —, Mode Trading, Discipline) ; **Ma progression** (Statistiques, Calendrier, Objectifs,
  Empire — avec la capsule grise « Bientôt » tant qu'il est fermé, 31 octobre 2026, note `empire`) ;
  **Mon argent** (Comptabilité — la vue `compta-global`, anciennement « Vue globale » ; « Mois par mois »,
  `compta-mensuel`, n'a plus d'entrée de menu : c'est une vue de la page, choix de l'utilisateur, 16 octobre 2026 —,
  Coffre-fort) ; **Prop firms** (Comparateur, Cycles) ; puis **Learning** (`data-view="learning"`, la bibliothèque du trader, le dictionnaire dedans : voir « Learning ») et Communauté, seules, et Admin comme avant (plus d'entrée
  Before 30 : un ancien lien `switchView('before30')` ramène à l'accueil). Icônes du
  nouveau design dans `JD_V2_ICONES` (`v2-body.js`, clé = `data-view`). **« Mode Trading »** (`data-view="trading"`,
  `closeSidebar();mtOuvrir()`, icône écran ; aussi la palette ⌘K — `_mt` — et G puis T dans l'aide) a pris la place de
  **« Macroéconomie »** (choix de l'utilisateur) : la vue `macro` (ses widgets TradingView et ses liens) est **supprimée**
  (18 octobre 2026) ; un ancien lien `switchView('macro')` ramène à l'accueil, comme Before 30 ; `MACRO_CAL` / `macroDe` servent
  toujours au calendrier, à l'équation et au Mode Trading.
  **En mode Swing** (voir « Les deux modes : Scalping et Swing »), `jdModeMenu` change trois choses et les rend telles quelles
  au retour du Scalping : le titre « Ma journée » devient **« Ma semaine »**, « Ma stratégie » devient **« Plan de la
  semaine »** (`swAller('plan')` ; l'équation reste dans la palette et le Mode Trading) et **« Mes positions »**
  (`data-view="positions"`, `data-jdm-ajout`, `swAller('pos')`) s'ajoute dessous.
- **Live** : un compte funded avec `live:true`, montré dans la 3ᵉ section « Live »
  (onglet `#btn-l`, menu `data-phase="live"`). `currentPhase` reste `'funded'` ;
  `vueLive`, `phaseVue()`, `dansVue(a)` séparent Financés et Live.
  Migration ponctuelle `migrTptLive` (dans `enterApp`) : les comptes financés
  Take Profit Trader de hichemgff@gmail.com passent en Live une fois
  (`data.migrations.tptLive`).
- **Démo** : un challenge avec `demo:true` (`estDemo`), montré dans la 4ᵉ section « Démo » (onglet `#btn-d`, menu
  `data-phase="demo"`) ; `currentPhase` reste `'challenge'` ; `vueDemo`, `phaseVue()` (= 'demo'), `dansVue(a)` séparent Démo et
  Challenges. Tout ce qui additionne des comptes lit le réel par défaut ; voir « Les comptes démo ».

## La couche de design v2 (« nouveau design »)

- Le design actuel (style Vercel + verre façon macOS) est injecté dans
  `index.html` entre `<!--JD-V2-->…<!--/JD-V2-->` (CSS) et
  `<!--JD-V2-JS-->…<!--/JD-V2-JS-->` (JS).
- **Sources** : `outils/design/` (`v2.css` … `v13.css`, `v2-body.js` … `v7.js`, `v10.js`, `v11.js`,
  `v2-head.html`). Pour modifier le design : éditer ces fichiers puis lancer
  `python3 outils/design/injecte.py`, qui réécrit les deux blocs. Ne pas éditer
  ces blocs directement dans `index.html` (ils seraient écrasés).
- Tout est scopé sous `html.v2` ; `html.v2-calme` = mouvement réduit.
- `v2-body.js` contient un normaliseur de casse qui passe les textes en
  MAJUSCULES en casse de phrase : exclure un bloc avec `data-casse="non"`.
- Attention aux règles globales existantes : par exemple `.or{color:…!important}`,
  `.pos/.neg` en `!important`, et les champs de `.view` très spécifiques
  (préfixer par `#soc-host` ou un id pour les surcharger). **Toutes les ombres portées sont retirées**
  (`html.v2 :where(body *:not(canvas)){box-shadow:none!important}`, `v2.css`) : un anneau, une coche vide ou un
  liseré indispensable passe par une **bordure** (ou un `box-shadow … !important` sous un sélecteur plus fort).


### La palette (⌘K) et l'aide des raccourcis (?)

La palette de commandes (`ouvrirPalette`, `.jdk`, dans `index.html`) et l'aide des
raccourcis (`.v2-aide`, `outils/design/v3.js` et `v3.css`) sont des plaques de verre
avec des **icônes au trait** (jeu `ICO` / `ICA` : accueil, cible, carte, live,
bouclier, calendrier, drapeau, compta, coffre, stats, firme, comparer, commu, globe,
couronne, soleil, plus, profil…) — avec le style Apple, leurs symboles façon SF Symbols (`ICO_SF` / `ICA_SF`, blancs
sur une tuile grise) —, touches en pastilles de verre, ligne choisie surlignée en gris et « ↵ ». Un compte montre le logo de sa firme. Les destinations de
l'aide (G puis la lettre) se cliquent aussi. Styles de la palette dans `v12.css`.

### Aucun menu déroulant natif (`outils/design/v10.js` et `v10.css`)

**Tous** les `<select>` du site (même dessinés plus tard par `innerHTML`) gardent
leur place, leur valeur et leurs événements, mais prennent l'habit de la maison
(`select.jd-sel`) et ouvrent la liste maison `.jd-cf-pop` : le `mousedown` natif
est bloqué, au doigt (`pointer:coarse`) le select ne prend pas le geste et le
document retrouve celui qui est sous le doigt, au clavier flèches = option
voisine, Espace/Entrée = la liste, Échap = ferme. Un select `data-jd-firme`
montre le logo de la firme (fermé et dans la liste). Les champs `<input list>`
perdent leur `datalist` native au profit de la même liste (logos pour
`propfirm-list`). Écrire un `<select>` normal suffit ; `data-natif` l'exclut.

### Verre liquide : cases à cocher, calendrier, horloge (`outils/design/v11.js` et `v11.css`)

Avec le style Apple, les cases prennent la forme de macOS (carré arrondi gris ; cochée, vert d'Apple et coche blanche).

Toutes les cases à cocher ont l'habit verre liquide (or quand cochées) en CSS
seul ; une case cachée pour un interrupteur maison reste cachée. Tous les champs
`type=date|month|time` gardent leur saisie au clavier mais ouvrent le calendrier,
la grille des mois ou l'horloge maison (`.jd-cal`, lundi en premier, « Aujourd'hui »,
« Effacer » si non requis, `min`/`max` respectés) : souris, doigt, clavier (Espace,
Alt+↓, F4 ; flèches, PageUp/PageDown, Entrée, Échap). La liste de choix (`.jd-cf-pop`)
partage la même matière. `data-natif` exclut un champ.


### Le responsive (`outils/responsive/responsive.css`)

Retouches qui ne tiennent à aucun module, injectées par `python3 outils/comparateur/injecte.py` juste avant
`or-verre.css`, contrôlées par `responsive.mjs` (parcourt les vues, la fiche, l'assistant, Mon profil, la
Communauté, le comparateur — liste, fiche, Affiner, comparaison —, les guides, le centre d'ajout, le bilan, les
fenêtres Configurer, le Mode Trading et l'admin ; signale le défilement horizontal de la page et tout bloc qui
sort de l'écran sans conteneur qui défile ; captures dans `shots/resp/<largeur>/`). Retenu : cartes du tableau
de bord centrées sous 820 px (toujours 320 px), dates de la fiche sur deux colonnes sous 520 px, bénéfice net
de l'accueil aligné à gauche sous 900 px (et, de 1024 à 1440 px, le bloc « Bonjour » se rétrécit pour que le net reste à droite
au lieu de passer dessous), barre de sélection du comparateur sans décalage du menu sous 1200 px
et sur deux lignes en tablette, colonnes de l'admin « Prop firms du comparateur » qui se partagent la place ;
la photo du compte reste dans la barre jusqu'à 860 px (`barre.css`) ; la **vue liste du comparateur suit la
largeur de son conteneur** (`@container cpxl` : 1060 / 880 / 600 px), pas celle de l'écran ; sous 820 px, les choix
de la barre du tableau de bord (Grouper, Afficher, Vue) défilent au doigt au lieu d'être coupés (test `cartes.mjs`).

**Téléphones et tablettes (21 décembre 2026)**. Demande de l'utilisateur : « adapte la version mobile et tablette pour tous les
téléphones et appareils… TU NE TOUCHES PAS À LA VERSION WEB ». **Règle : une retouche mobile ne vaut que sous `(hover:none) and
(pointer:coarse)` (un appareil tactile sans souris) ou sous 1 024 px (520 px pour les fenêtres) ; l'ordinateur ne bouge pas d'un pixel**
(vérifié : 13 écrans à 1 440 × 900, animations figées, identiques au pixel avant / après). Audit : `sh outils/tests/mobile-tout.sh`
(`ecrans.mjs` au doigt, `JD_MOBILE=1` dans `base.mjs` = `isMobile` + `hasTouch`, aux tailles 360 × 780, 375 × 667, 390 × 844, 430 × 932,
768 × 1024, 820 × 1180, 1024 × 1366, 1180 × 820, 1366 × 1024 ; `ecrans.mjs` parcourt aussi le menu ouvert, la palette et l'École).
Retenu : la méta viewport `maximum-scale=1, interactive-widget=resizes-content` (iOS ne grossit plus la page au toucher d'un champ ; le
clavier d'Android redimensionne la page) ; `text-size-adjust`, plus de carré gris au toucher, `overscroll-behavior: contain` dans les
fenêtres et feuilles (la page dessous ne part plus avec le doigt) ; **les bulles `data-tip` à l'appui long** (`outils/responsive/tactile.js`,
injecté en dernier : 0,45 s, au-dessus du doigt, s'efface 1,6 s après ; le clic qui suit n'agit pas ; `html.jd-tactile`) ; les fenêtres
`.modal-overlay` / `.settings-overlay` à 8 px du bord sous 520 px (au lieu de 32) ; la barre d'onglets de la Communauté cachée sous Ma
stratégie (`html.eq-actif`) ; le nom de firme de la comparaison en « … » ; la plaque Synchro Tradovate de Mes comptes **repliée par défaut
au doigt** (l'extension ne s'installe pas sur un téléphone ; `comptes-sync.js`). Test : `tactile.mjs`.

### Les boutons d'or en verre liquide (`outils/boutons/or-verre.css`)

Avec le style Apple (`outils/apple/apple.css`), cette matière devient la capsule « bordered » d'Apple teintée d'or :
un aplat d'or à 20 %, texte or pâle, sans dégradé ni liseré (voir « Le style Apple »).

Choix de l'utilisateur : **plus aucun bouton d'or plein** (dégradé vif, texte sombre) sur tout Minotor Trading. Tous
les boutons dorés sont du **verre teinté d'or, discret** : fond translucide (`--ov-fond` sur `--ov-teinte`), liseré
doré fin, texte or pâle `#F1DB94`, reflet en haut, léger halo au survol ; les onglets, jours et pastilles choisis
prennent la même matière, plus légère. Fichier injecté **en dernier** par `python3 outils/comparateur/injecte.py`
(après tous les modules) ; chaque sélecteur reprend celui d'origine précédé de `html.v2`. Un nouveau bouton doré :
l'ajouter à la liste de ce fichier (ou lui donner directement cette matière) — un bouton dessiné par un pseudo-élément
aussi (le « Ouvrir → » de l'entrée de l'empire est le `::before` de `.m3-entree` ; `orverre.mjs` les regarde). Before 30 n'est pas touché (espace de
Hichem). Les repères de données (cases du calendrier « parfait », cases cochées, compteurs) restent en or. Test :
`orverre.mjs` (parcourt les vues et les fenêtres, liste tout bouton encore en or plein ; « liste » pour le détail ;
et 390 844).


### Les vestiges de l'ancien design (`outils/design/v12.css`)

L'ancien thème « HUD » (cartes en biseau `--chamfer`, angles vifs, pointillés,
barre de couleur à gauche) passe au verre liquide : `html.v2{--chamfer:none}`,
coins arrondis et matière `--lg-*` sur les cartes de Before 30, du total Propfirms, du carnet de trades, de la fiche
compte ; la couleur de chaque carte reste en lueur dans le coin (`--teinte-v12`) ;
les pointillés deviennent des encarts de verre. Polices : avec le nouveau design,
seul Cinzel (le logo) est chargé depuis Google (`#jd-polices`, `data-v1`/`data-v2`
basculés par `jdDesign`) ; Share Tech Mono, Orbitron, Rajdhani et Montserrat
pointent vers Geist (`v2-head.html`), chiffres alignés (`tabular-nums`).
Une nouvelle carte : la mettre dans la liste de `v12.css` (ou utiliser `--lg-*`).
Filet de sécurité `v12.js` : après chaque rendu (et à chaque changement de vue,
sur la vue affichée), tout bloc à fond ou cadre, d'au moins 70 × 26 px, aux
coins < 6 px reçoit `jd-arr` (16 px, 10 px pour les petits ; collé au bord d'une
carte arrondie : seulement les coins communs). Tableaux, champs, graphiques, carte
3D exclus ; `data-carre` exclut un élément. Les petits éléments (14 à 40 px de haut : pastilles,
onglets, petits boutons) deviennent des pilules (`jd-arr-pil`) ou prennent 8 px
(`jd-arr-s`) ; le biseau de l'ancien thème (`clip-path` en polygone) est retiré
(`jd-arr-nc`). Le filet repasse après chaque clic (ce qui s'ouvre sans toucher au
DOM) et reprend un élément dont le code a réécrit la classe. Les pastilles dont la
classe est réécrite à chaque rendu (`rd-tag`, `per-now-tag`, `dc-n`, `dc-sum em`,
`day-st-btn`) ont aussi leur règle explicite dans `v12.css`. Les champs des
registres (`.tbl .cell-in`) ont la matière des autres champs (34 px, coins 10 px).
**Champs nombre sans flèches** (choix de l'utilisateur). Les montants en dollars des registres et du coffre
sont enveloppés dans `span.jd-usd` (le « $ » dans le champ). Les pilules du filet ont
un rayon figé en px (`--jd-arr-r`) ; les bulles (`.ch-tip`, `.tv-tip`) sont hors filet.
Dans les registres, les logos des firmes font 28 px. Les **chevrons de repli**
(`acc-grp-ch`, `dc-ch`, `tv-s-ch`, `tvj-ch`, `drisk-chev`, `hud-moi-ch`) sont des
pastilles de verre rondes au chevron fin, qui pivotent avec un rebond et
s'éclairent d'or au survol.
**Pas de carte derrière les cartes** : une grille de tuiles (`kpi-grid fc-kpi`)
est transparente, et un message vide (`tbl-empty`, `adm-vide`, `st-vide`) posé
dans une carte n'a pas son propre cadre. Le filet ne touche pas aux enfants d'un
parent arrondi qui les découpe (`overflow`). `coins.mjs` vérifie les deux.
Le contour de focus garde la forme de l'élément : son rayon de 4 px ne vaut que pour l'ancien thème (il faisait
d'une pilule qui prend le focus un rectangle, que le filet figeait ensuite à 10 px ; test `csvdepot.mjs`).

### Le carnet de trades et le graphique de la séance (`outils/design/v13.css`)

Le carnet (`#tv-sec` sur la fiche, `.tvj-b` dans une séance) en verre liquide :
tuiles de verre arrondies et espacées (bandeau du net, la première en vedette
dorée ; trois cadrans ; les 12 mesures sur une seule plaque à filets fins ;
P&L cumulé ; séances), libellés en casse de phrase, chiffres Geist alignés.
Anneaux façon iOS (`tvDonut(segs, [valeur, légende])` : arcs arrondis séparés,
chiffre au centre), barres du P&L en dégradé (identifiants uniques `tvCourbeN`).
Le graphique de la séance (`.sg`) est une carte de verre ; unités et fuseaux en
rail à lentille ; légende en pastilles ; Lightweight Charts sans logo
(`attributionLogo:false` ; le pied dit « graphique Minotor », les crédits de la bibliothèque sont dans Mon profil), police
Geist, grille horizontale seule, axes sans filet, réticule d'or, pas de ligne
du dernier prix. Bulles (`.tv-tip`, `.sg-tip`) en verre flouté. Sélecteurs
`:is(#tv-sec,.tvj-b)` : les `.tv-g` des Statistiques et les tableaux de l'admin
ne bougent pas. Sur mobile, la fiche (`#account-page-host .modal-body`) et le
carnet d'une séance rendent de la largeur au graphique.
Sur les **cartes de compte de l'ancien thème** (même fichier ; le nouveau design dessine ses cartes dans
`outils/comptes/`, voir « Les comptes ») : le carnet
(`.acc-tv`) n'est plus qu'une rangée de trois pastilles de verre, sans mention
« Carnet » ni net (choix de l'utilisateur) : nombre de trades (icône dorée), % gagnés
(anneau, pastille verte ≥ 50 %, rouge sinon), longs / shorts (barre fendue verte /
rouge) ; détail dans les bulles `data-tip` ; la petite courbe (`buildEquityChart`) part de 0 $ un pas
avant la première séance, aire en dégradé jusqu'à la ligne de base, verte
au-dessus et rouge en dessous (clipPath), sans étiquettes ni points
intermédiaires, point final seul ; la plaque de la courbe et celle de l'objectif
sont du verre creusé. Au survol d'une séance, l'invite « agrandir » s'efface.

## Les écrans d'ordinateur, du 13 pouces à l'ultra-large (9 novembre 2026)

Demande de l'utilisateur : « adapte le site à tout type d'écran, un portable 13, 14 ou 16 pouces, mais aussi des écrans externes plus
grands ; fais un check complet pour voir s'il y a des bugs d'affichage selon les écrans ». **L'audit** : `outils/tests/ecrans.mjs`
(52 états : les vues, Mes comptes par phase, la fiche, l'assistant, Mon profil, les rubriques de la Communauté, Ma stratégie, le
comparateur et ses fenêtres, la comptabilité, les réglages, le Mode Trading, l'admin) et `ecrans-tout.sh` (douze tailles de fenêtre
utile, la barre du navigateur déduite : 1280×609 — 13" PC à 150 % —, 1366×657, 1440×789 et 1470×845 — MacBook Air 13" —, 1512×871 —
MacBook Pro 14" —, 1536×753, 1536×849, 1728×1006 — MacBook Pro 16" —, 1920×969 — 24" —, 2560×1329 — 27" —, 3440×1329 — 34"
ultra-large —, 3840×2049 — 4K à 100 %). Il relève ce qui déborde en largeur, ce qui est coupé en bas d'une couche fixe sans défilement,
les contrôles qui se chevauchent et le texte coupé net (un texte pour lecteur d'écran, 1 px, est écarté) ; captures et `bilan.json`
dans `shots/ecrans/<l>x<h>/`. Résultat : rien ne déborde à aucune taille ; trois corrections.
- **La colonne des grands écrans** (`v2.css`) : `html.v2 .container` reste à 1 400 px jusqu'au 24 pouces ; **1 680 px dès 2 200 px de
  fenêtre, 1 920 px dès 2 900 px** (elle laissait près de 500 px de vide de chaque côté sur un 27 pouces, 1 000 px sur un ultra-large).
  Mes comptes passe à quatre cartes par ligne (cinq sur l'ultra-large ; toujours 320 × 599), le comparateur à six. La Communauté, elle,
  prend déjà toute la largeur.
- **« Nouveau compte »** (`comptes.css`) : « Retour » et « Suivant » collés au bas de la fenêtre (voir la note `comptes-2`).
- **La salle des traders dans le Mode Trading** (`traders.css`) : la discussion remplit le bloc agrandi (voir la note `communaute-traders`).
- Vu et laissé : la course des comptes (pions) se tasse quand plus de quatre comptes ont le même avancement (quatre couloirs, quelle que
  soit la taille) ; l'écran d'accueil de Ma stratégie empile ses deux boutons du bas sous 1 100 px de section (il défile) ; sur un
  écran bas (609 px), le menu de gauche défile (531 px visibles sur 1 013).

