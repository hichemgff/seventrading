---
paths:
  - "outils/trading/**"
  - "api/{fil,agenda,taux,marche,serie,macro,explique}.js"
  - "outils/tests/mtrade.mjs"
  - "outils/tests/mtaille.mjs"
  - "outils/tests/mtbiblio.mjs"
  - "outils/tests/mtdonnees.mjs"
  - "outils/tests/mtfab.mjs"
---
# Le Mode Trading, son assistant, les news expliquées, la bibliothèque (partie 1 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Le Mode Trading (`outils/trading/trading.js` et `trading.css`, son assistant `assistant.js` et `assistant.css`)

L'écran qu'on garde ouvert pendant la séance (sur un deuxième écran ou à côté de la plateforme). Le
bouton **« Mode Trading »** du bandeau « Bonjour » (`#mt-lance` : petite plaque aux coins de 16 px et au liseré de la grande carte, voile de verre teinté d'or, fil d'or au pied, reflet au survol ; pour tous, sans sous-titre — choix de
l'utilisateur) ouvre `mtOuvrir` : `#mt`, une salle plein écran au-dessus de l'app (z-index 2200, sous les
fenêtres `cpa-ov` et `jda-ov`), page derrière figée (`html.mt-actif`). Barre du haut : heures de Paris et de
New York, état du marché (`mtMarche` : avant l'ouverture US, séance, pause des futures, fermé, férié lu dans
l'agenda), formats **Mur** (grille de 12 colonnes) / **Colonne** (une colonne de 560 px). **L'état du marché ne passe jamais sous
les boutons** (bug signalé par l'utilisateur, capture à l'appui, 23 octobre 2026 : « Avant l'ouverture US » écrit sous « Mur ») :
quand la place manque, les libellés partent du plus long au plus court — « · écran toujours allumé » sous 1 600 px (`.mt-wake`, la
bulle de « En direct » le dit), « Bibliothèque » et « Personnaliser » sous 1 400 px (leurs icônes restent), tous sous 1 280 px —,
entre 861 et 1 080 px l'état passe sur une deuxième rangée de la barre (104 px, la bande des marchés dessous) ; en dernier recours
il se coupe en « … » et sa bulle (`data-tip`) le dit en entier. **Les blocs se posent librement** (choix de l'utilisateur) : on les attrape par leur titre (ou la poignée qui apparaît en haut au survol) et on les pose où l'on veut — une ombre à la couleur du bloc tenu montre la place, les voisins se poussent et tout se tasse vers le haut (`mtTasser`) ; **les quatre bords et les quatre coins les redimensionnent** (`.mt-rz` n, s, e, w, ne, nw, se, sw ; rangées de 8 px, `MT_U` ; demande de l'utilisateur, 15 octobre 2026 : « agrandir ou réduire une section à gauche et en haut également ») — par la droite ou le bas comme avant ; **par la gauche, le bord droit reste** ; **le bord gauche ou droit est une séparation, comme une vue partagée d'Arc** (demande de l'utilisateur, 15 octobre 2026 : « quand y'a deux éléments côte à côte, l'élément qui s'agrandit fait réduire celui qui est collé et inversement ») : les blocs côte à côte (leurs rangées se font face sur plus que l'espace entre deux blocs, `mtFace`, `MT_FACE` = 2 rangées) **rétrécissent au lieu de descendre** ; un voisin à sa largeur minimale (3 colonnes) glisse et fait rétrécir les siens, en cascade ; quand toute la chaîne est au minimum, le bord s'arrête ; le bord qui recule, le voisin collé le suit et grandit, aussi loin que la place libérée est libre sur toute sa hauteur (sinon un vide reste, rien ne descend) ; **tiré par-dessus tout un voisin, celui-ci passe dessous** comme autrefois (sa largeur de départ, rangé après le bloc tenu) ; pendant le geste, les voisins suivent la séparation au pixel près, sans transition sur leur position (`.mt-suit`), puis se calent sur la grille au lâcher (`mtPartage(o, D, côté, bord, bord pour passer, n, forcer)` → `{e, pos, passes}`, calculé deux fois : en colonnes pour la grille, en fractions pour l'image `gl.vue` ; un voisin à hauteur libre se remesure pendant le geste) ; au clavier, Maj / Alt + Maj + ← → partagent aussi (`mtLargeurClavier`) et, bloqué, un appui de plus fait passer le voisin collé dessous ; **par le haut, le bas reste** et les blocs juste au-dessus, dans ses colonnes, raccourcissent d'autant (jamais sous leur hauteur minimale) ou rallongent quand on le repousse (`mtHaut`, `mtHautMin`, `mtDessus` lit les blocs à leur place du moment ; ils deviennent de hauteur fixe) ; un coin du haut fait rétrécir le voisin côte à côte et céder le bloc du dessus ; seul un bloc à peine plus haut, qui ne lui fait pas face, le fait passer sous lui ; le bord du haut est une bande fine au-dessus du titre, dont la poignée de déplacement garde le milieu ; le geste suit le pointeur même si la salle défile ; double-clic sur un bord ou un coin = la hauteur suit de nouveau le contenu (`auto`, remesurée par `mtSuivre` et un `ResizeObserver`) ; au clavier, la poignée : flèches = déplacer, Maj + flèches = taille par la droite et le bas, Alt + Maj + flèches = par la gauche et le haut ; Échap pendant un geste annule ; en Colonne, seuls le haut et le bas. Disposition par format `{blocs:[{b,x,y,w,h,auto}], caches}` (`mtDispoPropre` reprend l'ancienne en colonnes), positions écrites par `mtDisposer`. Sous 860 px, les blocs s'empilent. **Personnaliser** : masquer (les masqués attendent en pastilles à point de couleur), Verrouiller la disposition, bandeau des marchés, Rétablir ; sur mobile, monter / descendre. Plein écran (`requestFullscreen` sur la page entière, pour garder les fenêtres de l'app), Quitter
(Échap). L'écran ne se met pas en veille (Wake Lock). **Alertes visuelles seulement** (pas de son) : cadre ambre
à 5 min d'une annonce à fort impact (`html.mt-alerte-5`), rouge à 1 min (`mt-alerte-1`), compte à rebours dans
le titre de l'onglet. Bandeau des marchés (NQ, ES, YM, RTY, VIX, dollar, 10 ans, or, pétrole, BTC ; quelques minutes de retard, que l'écran ne dit plus).
**Plus de « différé » à l'écran** (demande de l'utilisateur, 29 octobre 2026 : « enlève la mention différé de partout sur le site ») :
ni pastille « Différé ~N min » (niveaux, obligations, bibliothèque : hors séance « Marché fermé · … » ou « Clôture du Trésor du… »
restent, en séance « À 14:32 » ; une série de moins de 45 min n'a plus de pastille), ni « cours différé » au pied des blocs, dans
les cassures de l'assistant, le Swing ou la fiche du dictionnaire (`donnees-differees` retirée : 268 termes) ; le bandeau ne dit
plus que « Direct estimé » (`mtTkDif`, caché hors séance). Le retard des données reste le même ; seul l'écran se tait. Le direct
de la Communauté dit « décalage » (voir `tradovate`).
**Le direct estimé** (demande de l'utilisateur : « les indices Nasdaq, ES en direct, pas en différé ») : les futures du CME
n'arrivent gratuitement qu'avec 10 min de retard, et les montrer en direct aux membres demanderait la licence de diffusion du
CME (~29 000 $ par an, plus un forfait par membre) — un abonnement TradingView est personnel et leurs conditions interdisent
d'en tirer les cours. Pendant la séance de Wall Street (`mtMarche` = `us`), **NQ, ES et Dow sont donc estimés d'après leur
indice, qui est en direct** (Nasdaq 100, S&P 500, Dow ; le Russell est en retard chez Yahoo : pas de RTY) : indice maintenant +
l'écart future − indice des cinq dernières minutes communes (`api/marche` `q=direct`, `directCalc`), arrondi au tick ;
relevé sur cinq séances : 1,75 pt d'écart habituel avec le vrai NQ (9 fois sur 10 sous 5 pts), 0,3 pt sur l'ES, contre 16 et
2,25 pts pour le cours différé. `mtDirect` le relit toutes les 5 s (rien hors séance), `mtEst(k)` le rend s'il a moins de 30 s
(sinon le cours différé revient), `mtPrixEst(k, différé)`. Partout il est **dit** : « ≈ » devant la cote et « Direct estimé »
au bout du bandeau (cotes mises à jour à leur place, `mtBandeauMaj` : le défilement ne repart pas), pastille « Estimé en
direct » (point à la couleur du bloc, `.mt-pil-dir`) et « Cours estimé en direct » dans les niveaux (les niveaux eux-mêmes
restent tirés du future différé), le mouvement attendu (l'amplitude du jour s'étend au prix estimé), le briefing, les
cassures de niveaux (« cours estimé en direct d'après le Nasdaq 100 » ; passer du différé à l'estimé n'est pas une cassure,
`MTA.src`). Hors séance (nuit, session asiatique), le cours différé reste, sans plus le dire. Ce n'est jamais un prix pour
passer un ordre. La bibliothèque et l'équation gardent le cours différé.
**Une couleur par bloc** (choix de l'utilisateur, « comme les firmes dans Cycles ») : `MT_BLOCS[b].c` (teinte) et `.cp`
(force du contour), posés en `--mt-c` / `--mt-cp` par `mtCouleur(b)` sur le bloc, l'ombre de dépôt, la pastille d'un
masqué et la ligne du briefing qui y mène ; tout en découle (`--mt-ct` texte teinté, `--mt-ci` icône) : contour
`color-mix(in srgb, --mt-c --mt-cp, blanc 12 %)` (plus fort au survol, au focus et pendant un geste), liseré lumineux du
haut, lueur dans le coin, tuile de l'icône, titres des sous-parties, poignée, coins de redimensionnement, barre de
défilement, pointillés de Personnaliser, onglet choisi dans l'en-tête. Palette : **briefing argent `#DCDFE5`** (30 %),
**chrono violet `#A852F1`** (68 %), **comptes magenta `#FD6CD4`** (47 %), **discipline lavande `#C2B5FD`** (37 %), **fil
orange `#F87103`** (52 %), **niveaux azur `#74B2F8`** (42 %), **mouvement rose `#FDBDD7`** (33 %), **la Fed vieux rose
framboise `#A96A82`** (68 %, la teinte des taux d'autrefois), **les obligations US sépia `#9E7E60`** (60 % ; le papier des
titres du Trésor, la seule teinte encore libre hors des verts et des cyans : ΔE ≥ 20,7 avec tous les blocs et les états,
OKLab 0,086 avec la Fed, contour 3,06:1), **poids lourds bleu
`#4F76E2`** (68 %), **carte acier `#8990A3`** (54 %) — CIEDE2000 ≥ 18 entre deux blocs (OKLab ≥ 0,08), aucun voisin de la
disposition par défaut sous 18 ; ni vert des gains, ni rouge des pertes, ni ambre / or, ni turquoise ; teintes à ≥ 4,5:1
sur la plaque, contours réglés bloc par bloc à ~3,1:1. Le texte courant reste blanc / gris ; les états gardent leurs
couleurs (ambre / rouge des alertes, chiffre qui tombe ambre au-dessus / bleu clair en dessous, vert / rouge des P&L) ;
**exception voulue** (31 octobre 2026) : l'impact des annonces du calendrier en rouge `#FF453A` / orange `#FF9F0A` / jaune
`#FFD60A`, en barres de niveau (« Le calendrier : les pays et l'impact », `trading-2`) ; le fond de la salle est neutre. Plus d'or que la marque et l'action principale (« Terminé », « Poser mes règles »).
**Mise en page** : en-tête identique partout (tuile d'icône colorée de 34 px, titre 15 px qui garde sa ligne — la pastille
passe dessous plutôt que de le couper —, sous-titre 12 px, **une seule** pastille d'état à droite `.mt-b-x` : « dans
03:56 » ambre / rouge selon la phase, « Choisir · 3/39 », « 1/6 », filtre du fil, « Estimé en direct », « 5 sur 8 en
hausse ») ; corps 13,5, méta 12, étiquettes 11,5, chiffres Geist alignés, espacements de 4 en 4 ; sous-parties
`.mt-st` titrées dans la couleur du bloc avec un filet, séparées par des filets fins (plus de cartes dans les cartes) ;
chaque bloc est un conteneur (`container-type`, `mtb`) : son contenu suit **sa** largeur (comptes en 2 × 2 sous 440 px,
niveaux côte à côte dès 600, colonnes du tableau qui se retirent). Disposition par défaut (`MT_DEF`, Rétablir) : Mur =
le briefing en bandeau sur toute la largeur, puis chrono (et son calendrier) + niveaux + mouvement | comptes + discipline +
poids lourds + carte | fil + obligations + Fed ; Colonne = chrono, briefing, comptes, discipline, fil, obligations, Fed,
niveaux, mouvement (poids lourds et carte masqués). Une ancienne disposition avec « Les taux » (`taux`) devient la Fed à sa
place et les obligations juste dessous (masqué : les deux, `mtDispoPropre`). **Piège** : la couche v2 neutralise les `box-shadow` dans la salle (`none` partout) — un repère
visuel (barre, anneau, cadre) passe par une bordure ou un pseudo-élément, jamais par une ombre.
**Le contenu suit la taille du bloc** (demande de l'utilisateur, 14 octobre 2026 : « quand on agrandit ou réduit une section, adapter le contenu à l'intérieur » ; essayé sur l'aperçu de la branche puis validé : « c'est bon » ; fin de `trading.css` et de `biblio.css`, test `mtaille.mjs`) : un bloc posé à la main (`.fixe`, hors pile) devient un conteneur à deux dimensions (`container-type:size`, nom `mtb` ; ses hauteurs se lisent sur la boîte de contenu, la hauteur du bloc moins 38 px). **Agrandi**, l'élément principal prend la place libre : le compte à rebours du chrono grossit (`cqi` / `cqh`) et le calendrier prend le reste en défilant seul (`.mt-cal ul`) ; **les niveaux s'étagent comme sur une échelle de prix** (entre deux lignes, un `li.mt-niv-e` aria-hidden dont la part de la place libre suit l'écart de prix `--g`, qui dit « 297 pts » s'il fait au moins 22 px — requête sur le conteneur `mtne`) ; les jauges et les chiffres du mouvement grossissent ; les huit lignes des poids lourds et les lignes du briefing se partagent la hauteur ; la trajectoire de la Fed, le graphique et la courbe des obligations, la carte, le fil et les graphiques de la bibliothèque s'étirent. **Réduit**, les détails partent dans l'ordre de leur importance avant tout défilement — chrono : le calendrier (sous 820 px, 900 dans un bloc de moins de 400 px de large), les prévisions, « Comprendre » et la glose, les règles des firmes, la pastille de l'en-tête (le compte à rebours et l'annonce restent toujours) ; la carte réduite d'une annonce lointaine, elle, garde le calendrier bien plus longtemps (son titre et la rangée « Impact » partent d'abord, quand ils laisseraient moins de trois lignes à la liste, puis la rangée « Pays » — moins de deux —, puis le calendrier, quand il n'en tiendrait plus une — la carte remplit alors le bloc —, puis la deuxième ligne de la carte : seuils mesurés sur la boîte du conteneur, en-tête du bloc compris, 48 px) ; ailleurs la source, les phrases, le tableau des réunions, la distribution, les pentes puis la courbe des taux… ; un en-tête court garde sa pastille sur sa ligne (le titre se coupe) ; les comptes et la discipline gardent leurs lignes du haut (premier flat, frise) et leur liste défile seule (`.mt-cpt-l`, `.mt-dsc-l`). **Large** (règles de largeur, valables aussi pour un bloc à la hauteur de son contenu) : la carte du chrono en paysage dès 860 px (`.mt-ch-g` l'annonce et le compte à rebours, `.mt-ch-d` les prévisions ou les chiffres tombés et les règles des firmes ; `display:contents` en portrait), NQ et ES côte à côte dès 640 (`.mt-mvs`), la Fed en deux moitiés dès 780 (`.mt-fed-a` / `.mt-fed-b`), la discipline frise à gauche et règles à droite dès 900 (`.mt-dsc-v` / `.mt-dsc-l`), les poids lourds sur deux colonnes dès 920, les groupes et les comptes seuls dès 1 000 ; large et bas, les niveaux sur deux colonnes. Les règles qui cachent passent par `#mt` (celles des modules sont plus fortes) ; un élément qui s'étire a `flex-basis` 0 et une hauteur minimale ; **la racine d'un graphique Lightweight Charts (et le tracé SVG de secours) est posée en absolu dans `.mt-g-c`** : sinon un graphique agrandi ne pourrait plus rapetisser. Le titre d'un bloc ne passe jamais sous son icône (`max-width` : il se coupe).
Blocs (`MT_BLOCS`, fonctions `mtB_*`) : **le briefing** — une vraie synthèse : une phrase-titre neutre (le jour, les
annonces fortes, le mouvement attendu) puis les **cinq choses qui comptent maintenant** (`mtB_briefing`, de la plus
pressante à la moins pressante — chrono, comptes à mettre à plat / drawdown le plus court / flat proche, discipline
(fenêtre, règles cochées), dernier titre urgent du fil — sinon le dernier important — avec la pastille de son verdict pour le
Nasdaq, NQ face aux niveaux voisins, part du mouvement faite, résultats
d'un poids lourd), chacune marquée de la couleur de son bloc ; un clic (`mtAller`) fait défiler jusqu'au bloc, l'allume
dans sa couleur (`.mt-eclaire`, éclat fixe en mouvement réduit) et lui donne le focus ; un bloc masqué garde sa ligne,
sans lien ; **le chrono des news** (`mtProchaine` : calme, proche,
imminent, tombé ; plusieurs annonces de la même minute ensemble ; glose française `mtGlose`) : la pièce maîtresse —
l'annonce, le compte à rebours géant (blanc, ambre, rouge ; taille en `cqi`), les prévisions en petit tableau, **la règle
news de chaque firme** pour les comptes en séance (`mtNewsDe` lit le `news` du comparateur, « sois flat de 14:28 à 14:32
(±2 min) ») ; **le chiffre qui tombe** lu dans le fil (`mtResultat` : « Actual … (Forecast …, Previous …) », au-dessus /
en dessous / conforme ; le titre commence par le pays de la devise, `MT_PAYS` : « US », « UK », « Canada »…) et
**« Comprendre ce chiffre »** (« Comprendre l'annonce » avant qu'il tombe ; `mtNxChrono` : l'explication des annonces de la
minute, ‹ › de l'une à l'autre) ; **loin de l'annonce, la carte se fait petite** (demande de l'utilisateur, 15 octobre 2026 : « la
grosse annonce de demain en plus petit, qu'on voie mieux le calendrier », puis « encore plus petit, comme ça j'ai une bonne vision
de tout ») : plus de 8 h avant (`MT_CH_LOIN`, `mtChReduit` ; toujours la veille au soir), `.mt-ch.reduit`, **une carte de deux
lignes** (72 px, plus l'étiquette « Prochaine annonce à fort impact » : elle n'est lue que par un lecteur d'écran, `.mt-sr`) —
l'annonce (un point à la couleur du bloc) et son compte à rebours en petit (`.mt-ch-c`, « dans 14:44:10 ») ; puis son jour en
court (`mtChQuand(ts, now, true)` : « Demain à 14:30 », « Aujourd'hui à 20:00 » ; la forme longue « Demain, jeudi 15 oct. à
14:30 » et ce qu'elle est dans la bulle de la ligne `.mt-ch-m`), les comptes à mettre à plat (`.mt-ch-z`, « 2 comptes à mettre à
plat », leurs règles en bulle ; sous 420 px de large « 2 comptes », la suite lue par un lecteur d'écran) et sa glose, la ligne
coupée en « … », avec au bout « Comprendre » (l'icône seule sous 600 px de large) et « Détails » (son chevron seul sous 420 px ;
`mtChDetails` : les prévisions et les règles des firmes, dépliées pour une annonce, `MT.chDet` = sa clé). **Dans un bloc large
(≥ 900 px), une seule ligne** (49 px) : l'annonce, son jour et le reste, les boutons, le compte à rebours au bout. Sous 380 px
de large, la deuxième ligne passe sur deux (78 px ; « Demain à 14:30 » et « 2 comptes » jamais coupés) et la pastille de
l'en-tête du bloc, qui redirait le compte à rebours, laisse sa place (`.mt-b-chrono:has(>.mt-ch-red)`). Au téléphone, mêmes
lignes, boutons de 40 px. Le calendrier, juste dessous, devient l'élément principal : posé à la main, il reste en vue dès 336 px
de haut (304 dans un bloc large), là où la grande carte le cachait sous 920 px (`#mt-c-chrono.mt-ch-red`, qui écarte aussi les
règles de taille de la grande carte). **Sa liste s'ouvre sur ce qui arrive** quand elle défile (bloc posé à la main,
`mtCalPlacer` : la ligne « Maintenant », l'annonce d'avant au-dessus, et elle la suit d'un redessin à l'autre ; un
`ResizeObserver` la recale quand le bloc change de taille) ; **dès que le trader la fait défiler, elle reste où il l'a mise**
pour ce jour-là (`mtCalDefile`, `MT.cal.pos` / `MT.cal.posJ`, oubliés à l'ouverture de la salle : avant, le redessin du fil,
toutes les 30 s, la remontait en haut) ; ce qui dépasse en haut ou en bas s'efface en fondu (`mtCalBords`, classes `d-h` /
`d-b`, le bord de défilement d'iOS 26). La grande carte revient d'elle-même à 8 h de l'annonce ; à minuit (Paris), « demain »
devient « aujourd'hui » et le calendrier passe au jour nouveau (`mtSeconde` compare `MT.chRed` et `MT.chJour`) ; puis
**le calendrier Forex Factory complet, jour par jour** (demande de l'utilisateur ; `mtCalHTML`, il remplace « Aujourd'hui »
et « Ensuite ») : toutes devises, tous impacts (fort, moyen, faible, férié) de la semaine — et de la suivante quand Forex
Factory la publie ; au-delà, les quinze jours suivants qui ont une grande annonce de `MACRO_CAL` (« calendrier Minotor ») ;
les jours de la semaine choisie en pastilles L M M J V avec la date (`mtCalJours` : un samedi / dimanche seulement s'il a
des annonces avec tes filtres), un point rouge par annonce forte, aujourd'hui par défaut (`MT.cal.jour`, remis à zéro à
l'ouverture), ‹ › et le clavier (← →, Début, Fin ; `role=tablist`) ; **les rangées « Pays » et « Impact », toujours visibles**
(31 octobre 2026 : « Le calendrier : les pays et l'impact », `trading-2`) ; la liste en tableau aligné (chaque ligne est un bouton qui ouvre l'explication de
l'annonce, `.mt-cal-t` → `mtNxCal`, ‹ › entre les annonces du jour montré ; heure de Paris, l'impact en barres rouge / orange / jaune, le drapeau et le code du pays, annonce et glose
française — `MT_GLOSE` couvre aussi les annonces faibles et les autres banques centrales —, Réel / Prévu / Préc. ; Réel
seulement quand un chiffre est tombé ou qu'une annonce de la dernière demi-heure attend le sien), le filet **« Maintenant »**
entre le passé (éteint) et le reste, la **prochaine annonce** (et celles de la même minute) en avant avec son compte à
rebours sur la première ligne ; jour vide : « N annonces masquées par tes filtres · Tout afficher », « Voir lundi ». Un bloc
redessiné rend le focus à l'élément qu'il avait (`data-mf`). **Tes comptes en séance** (choisis par le trader,
`pref.comptes`, tous les actifs par défaut : premier flat et comptes à mettre à plat en deux lignes `.mt-ln`) **en menus
déroulants par groupe** (demande de l'utilisateur ; `mtGroupes` : les groupes linkés `data.liens` d'abord, puis les autres
comptes réunis par prop firm ; un compte seul de sa firme reste à part, « À part ») : en-tête `button.mt-gr-h`
(`aria-expanded`, `aria-controls`, Entrée / Espace) avec les logos empilés, le nom (chaîne pour un groupe linké), le
nombre de comptes et la phase, et **le résumé qui sert en séance** (`mtResumeG` : drawdown le plus court avec sa barre,
flat le plus proche et son compte à rebours, règle news la plus stricte, perte max la plus basse, taille) ; déplié, **une
ligne compacte par compte** (`mtCompteHTML` : nom, phase, heure de flat de la firme `mtFlat` ramenée à New York, puis
drawdown restant `ddEtat`, perte max, taille max, news — le détail en bulle `data-tip` —, règle de scalping, « Ton plan ») ;
ouvert / fermé gardé dans `pref.ouv` (`c|lk:id`, `c|f:apex` ; sans réglage, ouverts quand le bloc en a deux au plus),
« Tout déplier / replier ». **Ta discipline** (`mtDscEtat`, partagé avec le briefing : les règles du jour de la Discipline,
`riskItems`, cochées ici → `mtCocher` → bilan du soir ; frise des sessions en gris et des horaires du trader dans la
couleur du bloc, avec « maintenant ») : « Pour tous les comptes » comme avant, puis **un menu déroulant par groupe de
comptes** (mêmes groupes, `pref.ouv` `d|…`) où la même règle des comptes du groupe ne fait qu'une ligne « ×N » (bulle :
les comptes) : un clic la coche sur tous (`mtCocher([clés])`), à moitié cochée = `aria-checked="mixed"` ; les comptes seuls
gardent leur liste titrée ; **le fil Minotor** (`fil` ; à l'écran ni le nom de sa source, FinancialJuice, ni de lien vers elle :
« Le fil Minotor · mis à jour … », la légende « Urgent : une news critique », un titre en grand signé « Le fil Minotor » ;
Tout / Important / Mes mots, `pref.mots` surlignés dans l'orange du fil ;
**deux niveaux** (demande de l'utilisateur, 13 octobre 2026 : « les news importantes également mais pas urgentes ») —
**urgent = le rouge de FinancialJuice, et seulement lui** : `api/fil` lit leur niveau (`r:1`), la ligne prend un **fond rouge
plein** `li.fj-rouge` (#B4232A, texte blanc ; pas la classe globale `.rouge`), gardé par titre dans `MT.fil.rouges` ;
**important (pas urgent) = lu par le lexique de Minotor** (`li.nx-imp` : le filet à l'orange du fil, la pastille
« Important » ; voir « Les news expliquées » plus bas) ; le filtre « Important » montre les deux, l'interrupteur « Urgent
seulement » (`.mt-fil-urg`, `mtFilUrg`, `pref.filUrg`) les seuls rouges ; une légende sous la liste ; trait blanc et « Donnée
US » = chiffre américain, nouveau titre qui s'allume ; **chaque titre est un bouton** (`.mt-fil-t`, `mtNxFil`, la ligne
entière) qui ouvre son explication, et sous un titre urgent ou important, **la pastille du verdict pour le Nasdaq** ; **en français à la demande** (demande de l'utilisateur) : l'interrupteur « Traduire en français » en tête de la
liste (`.mt-fil-lang`, `mtFilFr`, `pref.filFr`, anglais par défaut ; l'en-tête du bloc garde sa seule ligne) relit le fil par
`api/fil?fr=1` — chaque titre montré en français (`mtFilTexte`, `lang="fr"`), **l'original en bulle** (« VO : … »), les
traductions gardées par titre (`MT.fil.fr`) ; le briefing et les titres en grand de l'assistant suivent ; « Mes mots » cherche
dans l'original et la traduction (`mtFilMot`) ; le chiffre qui tombe (`mtResultat`) lit toujours l'anglais ; service muet
(`tr:0`) : le fil reste en anglais et le pied le dit) ; **les niveaux du jour** du **NQ seul** (choix de l'utilisateur : plus l'ES ; veille, nuit, ouverture, 30
premières minutes, en échelle autour du prix, retard affiché ; les cassures de niveaux de l'assistant aussi) ; **le
mouvement attendu** (VXN pour NQ, VIX pour ES : un écart-type sur la journée, part déjà faite) ; **les poids lourds du
Nasdaq** (8 valeurs, résultats à venir) ; **la carte thermique du Nasdaq 100, au design de Minotor** (`mtB_carte` ; demande de l'utilisateur, 29 octobre 2026 : « refais-moi
la carte thermique du Nasdaq sur Mode Trading en t'appuyant sur notre design à nous » — elle remplace le dessin de TradingView sans
leur logo, choisi le 18 octobre ; ni logo, ni lien, ni widget d'un autre site) : `api/marche q=ndx` relu chaque minute par `mtNdx`,
rien quand la carte est masquée ; **posée à même le bloc**, sans cadre (la carte est à bords arrondis de 12 px, rien d'autre) ;
**en tête, la largeur du marché** (`.mt-hm-larg`, `mtHmLargHTML` : « 46 en hausse · 54 en baisse », les nombres en vert et en rouge,
puis leur **poids** — la part de la capitalisation en hausse, stable et en baisse — en barre pleine de 120 px, la bulle le dit en
pour cent ; celle du secteur ouvert quand il l'est) ; **les secteurs** (`MT_HM_SECT`, la classification relevée chez TradingView,
noms français : Technologie électronique, Services technologiques, Commerce de détail, Communications… ; `MT_HM_VAL` : le secteur
de chaque valeur — une valeur inconnue, un nouvel entrant, va dans « Divers » ; Alphabet une seule fois, GOOGL, `mtHmValeurs`) ;
le pavage « squarified » `mtPaver`, d'abord les secteurs (à 3 px du bord et 6 px l'un de l'autre : la place de l'anneau du
survol) puis leurs valeurs ; chaque secteur sous son **en-tête** de 22 px « Technologie électronique › » (12 px demi-gras, le gris
secondaire d'Apple `#98989D`, blanc au survol ; coupé en « Commerce de... › » puis « ... › », la place gardée sans nom quand il est
trop étroit ; un secteur trop bas n'en a pas) ; **des cases arrondies** (6 px, 3 px sous 36 px de côté, 1,5 px sous 12) à 2 px
l'une de l'autre ; **sept paliers pleins, ceux de la carte des séances des Statistiques** (`.c0` … `.c6`, pour les cases et la
légende : `#FF453A` `#BB3932` `#5C2826`, l'équilibre au gris d'Apple `#3A3A3C` de −0,5 à +0,5 %, `#224F2E` `#2A9B47` `#30D158` ; le
gris plutôt que l'orange : ±0,5 % n'est pas un zéro, et l'orange dit ce qui attend dans la salle) au pas `mtHmPas` (le plus petit
de 0,5 / 1 / 1,5 / 2 / 2,5 / 3… qui couvre 95 % des variations du jour : −6,75 % … 6,75 % un jour agité, `mtHmCran`) ; **le symbole
en demi-gras blanc et la variation dessous** (500, 0,86 em, blanc à 84 %), police de 24 / 18 / 14 / 12 / 11 px selon la taille de
la case (« NVDA », « −1,43% », la variation coupée en « −5,0... » au besoin, mesurée au canevas à sa graisse, `mtHmCoupe`), une
petite case garde le symbole seul — pas les petits logos des entreprises ; **la légende** en bas (`mtHmLegendeRendre`) : **une
capsule de sept segments** à la couleur de leur palier, le libellé dedans (« −4,25% » … « 4,25% »), sept boutons `aria-pressed`,
l'intervalle dans la bulle `data-tip` ; un clic **masque un palier** (le segment se vide, filet gris ; la carte se repave sans ses
valeurs, `mtHmLegende`, `MT.carteV.cache`) ; **au survol**, la case cerclée de blanc (2 px), son secteur d'un anneau clair, et **la
bulle de verre du bas** (`mtHmBulle`, le verre d'Apple : flou de 24 px, 16 px de rayon) : le symbole et le nom (« NVDA · NVIDIA »),
puis, libellés en gris, « Variation −1,29% » (en vert ou en rouge), « Prix 226,32 $ », « Capitalisation 5 454 Md$ » (`mtHmCap` :
en milliards de dollars) ; au doigt, la case touchée ; **un clic sur un en-tête (ou sur une case) ouvre le secteur en grand**
(`mtHmOuvrir` : en tête « ‹ Tous » — une capsule grise — et le nom du secteur, sa largeur à côté ; ses seules valeurs ; « Tous » ou
Échap, `mtHmEchap`, y ramènent, le focus revenant à l'en-tête) ; **+ / − / recadrer** à droite au survol, en capsules de verre (pas
au doigt, `mtHmZoomer`) et ⌘ ou Ctrl + molette (le pincement d'un pavé tactile, `mtHmZoom` autour du pointeur, × 8 au plus)
agrandissent la carte, qu'on fait glisser à la souris (la molette seule fait défiler la salle) ; état `MT.carteV = {sect, k, ox,
oy, cache}`, remis à zéro à l'ouverture de la salle ; dessous « Carte Minotor · taille = capitalisation · couleur = variation du
jour · mis à jour à … » ; `role=group` et un résumé pour un lecteur d'écran (valeurs, hausses, baisses, plus forte hausse et
baisse ; les cases `aria-hidden`, les en-têtes des boutons) ; redessinée quand le bloc change de taille, `ResizeObserver` ;
réduit, la source puis la légende et la largeur partent ; **en clair**, elle suit la salle : les paliers clairs de la carte des
séances (`clair.css` : `#D70015` `#FF3B30` `#FBDCD9`, `#E5E5EA`, `#D6F3DF` `#2DA44E` `#1F7A35` ; les plus pâles en texte noir) ; **la Fed** et **les obligations US**, deux blocs à part (demande de l'utilisateur : « pour les obligations
US fais-moi une section à part ») —
**la Fed** (`mtB_fed`, framboise ; `mtFedProbaHTML` et `mtFedTrajHTML`, repris par la bibliothèque) : fourchette actuelle et taux effectif, la prochaine réunion (décision à 14 h à New York, « avec projections »),
l'issue la plus probable en grand et hier, baisse / statu quo / hausse en barre neutre (gris bleuté, blanc, couleur du bloc :
une baisse n'est ni un gain ni une perte), la distribution par fourchette (« actuelle » marquée, écart avec hier en points),
**la trajectoire attendue** (marches du taux implicite sur la bande de la fourchette, puis réunion par réunion : taux
attendu, écart depuis aujourd'hui en pb, issue la plus probable), et la mention **« Estimation Minotor d'après les contrats
fed funds (méthode FedWatch) »** — pas l'outil du CME ; pastille : « Fed 28 oct. · 14 j 5 h ». **Les obligations US**
(`mtB_oblig`, sépia ; côte à côte dès 720 px de bloc) : **3 mois, 2, 5, 10 et 30 ans** — niveau, variation en points de
base depuis la clôture d'avant (▲ / ▼, jamais vert ni rouge : un taux qui monte n'est ni un gain ni une perte), courbe du
jour au pas de 15 min avec la clôture d'avant en pointillé ; chaque ligne est un bouton radio (`mtOblChoisir`, flèches) qui
met l'échéance dans **le graphique d'historique** (Lightweight Charts, à la couleur du bloc, réticule, légende sous le
réticule ; **l'unité de temps** en sélecteur segmenté, 5 min par défaut — voir « Les unités de temps » plus bas : 5 min à
4 h par `api/taux` `q=serie`, Jour et Semaine = les clôtures du Trésor prolongées par la séance en cours ; l'en-tête dit la
variation du jour, ou celle des bougies affichées en Jour et en Semaine ; `pref.obl = {k, u}`) ; **la courbe des taux** de 3
mois à 30 ans (`mtOblCourbeHTML` : la dernière clôture publiée en blanc, un mois plus tôt en tirets sépia, un an plus tôt en
pointillés gris, les cinq échéances en séance en ronds creux ; au survol, les valeurs de l'échéance, `mtCbSurvol`) ; **les
pentes** 2 – 10, 10 – 30 et 3 mois – 10 ans (niveau, « se pentifie » / « s'aplatit », historique d'un an en SVG maison avec
le zéro, la part sous zéro éclairée d'ambre ; **courbe inversée** en ambre) ; état dit en pastille (« À 14:32 » en séance,
« Marché fermé · mar. 13 oct. », « Clôture du Trésor du 9 oct. ») et en pied (sources, dernière séance publiée). Redessiné
seulement quand une donnée change (`MT.oblSig` : le graphique garde son réticule). Le briefing cite la Fed quand la réunion
approche (`mtFedBrief`), le 10 ans quand il bouge et l'inversion (`mtOblBrief`), chacun dans sa couleur. Réglages dans `localStorage` `jd-mt`. Au doigt (sous 860 px) : cibles d'au moins 40 px ; focus clavier
visible partout ; mouvement réduit : rien ne bouge.
**Données** (fonctions Vercel) : `api/fil.js` (RSS public de FinancialJuice, CDN 15 s — la source refuse par moments les
serveurs de Vercel : un second essai (pas après un 429 « trop de demandes »), puis le dernier flux reçu de moins de 15 min, `vieux:true`, et la cause dans les journaux — non documenté
officiellement : vérifier leurs conditions avant d'ouvrir à tous, sinon leur widget ; **le rouge** : leur page d'accueil
donne un jeton `info`, gardé 20 min, puis `live.financialjuice.com/FJService.asmx/Startup` rend leurs 20 derniers titres avec
`Level` (`active` / `active-critical` = le fond #b80101 de leur site) et `Breaking` → `r:1`, `rg` = rouge lu ; le RSS ne le
dit pas ; `?fr=1` : chaque titre avec sa traduction `f`, par le service public de Google Traduction — `translate_a/t`, client
`gtx`, sans clé, non documenté : vérifier ses conditions avant d'ouvrir à tous —, par lots de 50 en POST, gardée tant que
l'instance vit (`TRAD`) et derrière le cache CDN du fil ; `tr` = la traduction a répondu), `api/agenda.js`
(calendriers JSON de la semaine et de la suivante de Forex Factory — la suivante n'existe qu'en fin de semaine, sinon 404 ;
`evts` = fort, moyen, fériés de toutes les devises, comme avant pour le chrono, l'assistant et l'équation ; `faibles` = le
reste ; `sem` = les semaines couvertes ; Forex Factory ne donne pas le réel ; CDN 30 min ; secours : `MACRO_CAL` à 8 h 30 /
14 h de New York), `api/taux.js` (`q=fed`, CDN 5 min : quinze contrats fed funds `ZQ…CBT` de Yahoo, taux implicite = 100 −
prix, la fourchette et le taux effectif de la Fed de New York (sinon FRED), les dates du FOMC lues sur sa page officielle
— gardées un jour, secours `FOMC_SECOURS` relu le 12 octobre 2026 — ; méthode FedWatch : un mois sans réunion donne le
taux de départ et d'arrivée, un mois de réunion (décision le jour d) : taux du mois = d/N × départ + (N − d)/N × arrivée,
l'arrivée = le mois suivant s'il n'a pas de réunion, puis l'arbre en crans de 25 pb (`fedwatch`, `chaine`, `arbre`), la
veille avec les clôtures d'avant ; `q=oblig`, CDN 60 s : les séries des graphiques de MarketWatch (3 mois, 2, 5, 10, 30 ans ;
`s` la séance, `s5` cinq séances) — non documentées, jeton
public de leurs pages : vérifier leurs conditions avant d'ouvrir à tous —, séance close à 17 h à New York ; sinon Yahoo
`^IRX` / `^FVX` / `^TNX` / `^TYX` et la courbe du Trésor pour le 2 ans ; en dernier recours la courbe du Trésor (clôtures) ;
`q=serie&k=3m|2|5|10|30&i=5m|15m|1h|4h`, CDN de l'unité : une échéance en bougies (Yahoo `^IRX` / `^FVX` / `^TNX` / `^TYX`
sur leur séance de Chicago, par `api/serie.js` ; MarketWatch pour le 2 ans, cinq séances, et en secours ; `pc`, `j` : la
variation du jour) ; `q=histo&p=1M|6M|1A|2A|5A|10A`, CDN 3 h : la courbe du Trésor (un CSV par année, l'année close gardée
un jour ; 2A en séances — l'unité Jour —, 5A et 10A en semaines — l'unité Semaine —)
et la courbe entière à la dernière séance, un mois et un an plus tôt (`histoLire`) ; CNBC refuse les appels serveur (403)),
`api/marche.js` (`q=cotes` 30 s, `q=niveaux` 2 min — même source que `api/bougies.js`, ~10 min de retard sur les
futures —, `q=direct` 5 s : le direct estimé, ci-dessus — le « spark » 1 min de Yahoo pour les trois futures et leurs indices,
celui de cinq jours dans les dix premières minutes de la séance, quand l'écart vient de la veille —, `q=resultats` 6 h, calendrier de Nasdaq ; `q=ndx` 60 s : le Nasdaq 100 entier de l'API publique de Nasdaq,
non documentée — noms courts `nomCourt` — ; `q=resultats100` 6 h : les publications des 100 sur dix séances), `api/serie.js`
et `api/macro.js` (la bibliothèque, ci-dessous), `api/explique.js` (l'explication d'un titre par Claude, optionnelle : voir
« Les news expliquées »). Injecté par `python3 outils/comparateur/injecte.py`
(lignes à part, après tous les modules : `trading.*`, `assistant.*`, `biblio.*`, `news.*`, puis `horloge.*` et `voix.*` — l'horloge de ta
position et ta voix au moment du trade, voir « La synchro Tradovate »). Test : `mtrade.mjs` (et 390 844), qui fait d'abord tourner `api/agenda.js` et
`api/taux.js` sur des relevés réels sans réseau (`mtdonnees.mjs` : `mt-releve.json` — semaine Forex Factory, Fed de New
York, quinze contrats fed funds, séries MarketWatch, courbe du Trésor, 12 octobre 2026 — et `mt-fomc.htm`, les panneaux
2026 et 2027 de la page du FOMC).
**L'assistant** (`outils/trading/assistant.js` et `assistant.css`, injectés juste après `trading.*` ; état `MTA` ; chaque
seconde `mtSeconde` → `mtVeiller`) — demande de l'utilisateur : « l'assistant personnel numéro 1 des traders », un effet
wow, **tout visuel** (ni son ni vibration) :
- **Le compte à rebours plein écran** (`#mt-cine`, `mtCine*`) : avant une annonce à fort impact (`mtProchaine`, les annonces
  de la même minute ensemble ; seulement une fois l'agenda arrivé, pas sur le secours d'avant), au délai réglé (30 s par
  défaut ; 15 s, 45 s, 1 min, 2 min), la salle s'assombrit (voile flou, deux bandes de cinéma, trait de lumière) et un cadran
  géant prend le centre : les secondes (un battement par seconde, rouge sous 10 s, plus fort sous 3), un anneau qui se vide
  et 60 crans qui s'éteignent (ambre au-delà d'une minute), l'annonce et sa glose, **ce qu'elle fait d'habitude au Nasdaq**
  (`mtNxCineNqHTML` : « Pour le Nasdaq · au-dessus des attentes ▼ plutôt défavorable · en dessous ▲ plutôt favorable »),
  prévu / précédent, la règle news des
  firmes des comptes en séance (`mtZones`, `mtZoneRegle` : « Alpha Zero 50K : sois flat de 14:28 à 14:32 (±2 min) ») et
  **ta stratégie** de l'équation pour les annonces (`mtStrategie` : tu coupes autour, flat de … à … / taille réduite /
  prudence) ; à zéro « C'est tombé » (éclair blanc), le fil relu toutes les 5 s (`mtCinePoll`) jusqu'au chiffre
  (`mtResultat`), montré en grand une douzaine de secondes (au-dessus des attentes en ambre, en dessous en bleu clair,
  conforme en blanc ; **son verdict pour le Nasdaq** `mtNxCineVerdictHTML` ; les autres chiffres du groupe en cartes ;
  **« Comprendre ce chiffre »** — `mtCineComprendre` : le compte à rebours se ferme et l'explication du chiffre s'ouvre — au-dessus
  de « La salle revient dans 12 s »), puis la salle revient ;
  sans chiffre au bout de 90 s, elle revient aussi. **Échap, un clic ou « Fermer »** : il ne revient plus pour cette
  annonce (`MTA.faits`). Il suit les cadres ambre / rouge (`mt-alerte-5` / `mt-alerte-1`, le cadre reste par-dessus), le
  titre de l'onglet (« ⏱ 00:27 · CPI », puis « C'est tombé · CPI »), rend la salle `inert`, passe par-dessus la pause et
  par-dessus l'équation ouverte depuis la salle (`html.mt-cine-on`, l'Échap de l'équation lui cède la touche) ; un bloc
  tenu à la main le fait attendre. Quand la place manque (au téléphone), la scène défile : ses parties ne se tassent jamais
  l'une sur l'autre (`.mtc-scene>*{flex-shrink:0}` ; une fois le chiffre tombé, la lecture « au-dessus / en dessous » s'efface au
  téléphone, son verdict suffit).
