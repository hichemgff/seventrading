---
paths:
  - "outils/communaute/pass-3d.js"
  - "outils/tests/coffreouv.mjs"
---
# Le Minotor Pass : l'ouverture d'un coffre en motion design (8 novembre 2026)

Demande de l'utilisateur : refaire entièrement l'animation de l'ouverture des coffres (Communauté → Minotor Pass → Boutique →
Coffres, `#ps-s-coffres`), d'après un **storyboard qu'il a validé** — inspiré de la vidéo d'ouverture d'un concurrent (découpée image par
image pour le rythme et la lumière), **sans rien en copier** (ni son nom, ni ses textes, ni son coffre, ni ses visages, ni sa marque sur le
socle) : tout est Minotor, la mythologie grecque mêlée au trading et au futur. Elle remplace l'ouverture du 30 octobre 2026 (note
`communaute-pass`, « L'ouverture d'un coffre en 3D » : la relique de cristal, la colonne de lumière, les rayons qui tournaient, le cercle
des runes au sol — tout cela est retiré). Rien d'autre du Pass ne change : ni les chances, ni les prix, ni la vitrine, ni les portraits,
ni le tirage (`psCoffreOuvrir`).

## Ce qui ne change pas

- **Le moteur** : `pass-3d.js`, three.js r128 chargé par `m3Charger` (`ps3Prechauffer`), `EffectComposer`, `UnrealBloomPass`, la passe
  de sortie maison (sRGB, tramage, FXAA) ; **le tampon multiéchantillonné reste retiré** (`var ms=false`) ; **le filet `ps3Noir`** (une
  image toute noire 0,9 s après le départ retire le canevas, `PS3.ko`) ; un seul rendu (`PS3.ren`), une scène par ouverture, jetée par
  `ps3Arreter`. Le bloom serre sa lueur (`bloomFactors` [1, 0,82, 0,52, 0,2, 0,05] : ses niveaux les plus larges voilaient l'écran de gris).
- **Les quatre coffres** (`ps3Coffre`, `PS3_COF`), **refaits le 8 novembre 2026** (« ce qui me dérange, c'est le design des boîtes » :
  note `communaute-pass-coffres`) — la malle de voyage d'Hermès, le Trésor de Ploutos (un temple de marbre et d'argent, son toit pour
  couvercle, depuis le 9 novembre 2026), la mallette noire que l'or gagne de Midas, la caisse blindée du Minotaure — et leurs pièces
  animées (`cof`, `piv`, `filet`, `fond`, `fuite`, plus `yF` : la hauteur de la fente, d'où partent la poussière de lumière et la sphère) ; leur encombrement reste celui des coffres de bois ; la vitrine
  et les portraits. Rien de la chorégraphie, des phases, des durées, du doublon, de « Passer » ni du mouvement réduit ne change.
- **Le tampon de profondeur passe à 24 bits** (`stencilBuffer:true` sur le rendu du post-traitement, 8 novembre 2026) : en 16 bits (le
  défaut de three r128), des surfaces proches se battaient (le dessous d'un couvercle ouvert et sa doublure, les filets gravés).
- **`PS3.tFixe = t`** rejoue la scène de 0 à t par pas de 1/60 s — et, depuis cette refonte, **cale aussi les animations CSS de la
  fenêtre** sur le même instant (`ps3CssCaler` : chaque animation de `#ps-ouv` mise en pause à t, « Passer » caché après le texte) : une
  capture à t montre la scène et la page au même moment. `S.rendu` = le dernier t dessiné (les captures l'attendent). Remis à `null`,
  le temps figé relâche la scène et la page là où elles en étaient (elles repartent de t, ensemble).
- **`--p3-rev` / `--p3-txt`** (`ps3Jouer` → `psOuvrirClic`) : la carte paraît au début de I, le texte et les boutons arrivent à la fin.

## Les phases (`ps3Image(S, t, dt)` : presque tout est une fonction de t — rejouer, passer : la même image)

Le minutage (`ps3Minutage(rar, dbl)` → `S.ph` : chaque phase `[début, fin]`, `rev`, `txt`, `fin`) ; les signes de chaque phase dans
`S.obs` (`y`, `eclats`, `ann`, `hel`, `ste`, `nom`, `couv`, `sat`, `pal`, `col`, `sph`, `piece`, `kf`) et `S.phase` (la lettre), lus par
le test.

- **A. Le faisceau** : le noir ; un cône de lumière (`S.fx`, un `ShaderMaterial` additif, plus dense au milieu, qui ruisselle) **tombe**
  de l'oculus (une lueur ronde en haut de l'image, `S.ocuH`) — il se dessine de haut en bas en 0,2 s ; sa flaque sur le socle, la brume
  éclairée derrière (`S.brume`) et des grains qui flottent dans la lumière (`S.mouches`) ; le coffre **chute dans la lumière** depuis le
  haut de l'image, de plus en plus vite, en se tournant vers nous. **En noir et blanc** : les matières (bois, cuir, ivoire, pierre) passent
  par `ps3MonoPatch` (un `onBeforeCompile` partagé, `uMono`), sauf le métal — **seul l'or des ferrures brille**.
- **B. L'impact** : le coffre frappe **le socle** (`PS3_SOCLE` : 3,15 de rayon, 0,62 de haut, son dessus à y = 0) — **une pierre noire
  polie gravée du labyrinthe de Cnossos** (`ps3TexSocle`, `ps3LabyTracer` : le labyrinthe classique à sept circuits, le chemin
  3-2-1-4-7-6-5 puis le centre, en cercles concentriques, tous ses demi-tours sur l'axe — tourné vers la caméra, devant le coffre ; le
  relief et un masque des sillons), **la grecque sur sa tranche** (la clé du Pass, `ps3Cle` : celle des cadres de `pass-art.js`) et **une
  couronne de 96 petites lumières sur le bord, comme un cadran de marché** (`S.cour` : un repère plus fort toutes les six ; elles
  s'allument en balayant depuis l'avant). Coupe franche de la caméra (plus près, plus haute : le labyrinthe), secousse, **une onde de
  lumière parcourt les sillons** du coffre vers le bord (`S.lab`), **des éclats de pierre** (`InstancedMesh`, un hasard fixe `ps3Alea` :
  36, 14 en rendu léger) volent, tournent, retombent sur le socle ou au sol et restent ; la poussière s'écarte (`ps3Poussiere`).
- **C. Les ondes** (Héroïque et au-dessus) : à chaque battement, **un anneau de grecque gravée** s'élargit derrière le coffre, dans le plan
  vertical (`S.anneaux` : 1, 2, 3, 4, 6 anneaux selon la rareté ; jusqu'au bord de l'écran, `S.rAnn`) ; le coffre tremble de plus en plus,
  son couvercle se soulève à chaque battement, **la lumière fuit par la fente, blanche** ; un repère court sur la couronne de lumières ; des
  grains de lumière tournent vers la fente.
- **D. L'éclair** (Titan et au-dessus) : **le disque d'Hélios** (`S.hel` : un grand disque de lumière, le bord assombri, de fins cercles
  gravés, sa couronne) traverse l'écran derrière le coffre ; à mi-chemin **le couvercle se décroche** (un léger soulèvement qui rebondit)
  dans **un claquement de lumière** (court : la fuite, la lueur, l'exposition).
- **E. Les stèles** (Olympien et au-dessus) : **trois stèles géantes** derrière le coffre (dalle, corniche, fronton, socle ; la pierre
  sombre) **s'allument en vacillant**, l'une après l'autre, et **changent d'image en rythme** (un battement de 0,2 s environ) : **nos œuvres
  or sur noir** — Zeus, le vase du Minotaure, la pièce du labyrinthe (`PS3_OEUVRES` : `pass-art/<carte>-p.webp`, servies à `/pass-art/`,
  chargées pendant la chute, `ps3Oeuvres` ; réduites à 120 × 160 en rendu léger) — et **le trading gravé en or** (`ps3TexChandeliers` : un
  graphique en chandeliers, creux quand ça monte, plein quand ça baisse ; `ps3TexRuban` : un ruban de cotations NQ, ES, YM, GC, CL, 6E — des
  cours, jamais un P&L ; au trait d'une estampe, des hachures fines). Une œuvre pas encore chargée : une gravure à sa place.
- **F. Le nom** : **retour au noir** (les stèles s'éteignent, le faisceau tombe à presque rien) ; Titan et au-dessus, **le nom du coffre
  s'écrit en lettres de lumière gravées** (`ps3TexNom` : Cinzel, « COFFRE DU » en petit, « MINOTAURE » en grand ; le contour allumé, le
  cœur à peine ; il s'écrit de gauche à droite, un trait de lumière en tête) au-dessus du coffre, là où la carte paraîtra ; **le couvercle
  s'ouvre** (un ressort amorti) et **la couleur paraît pour la première fois** : le monde quitte le noir et blanc (`uMono` → 0), le dedans
  s'allume. Mortel et Héroïque : pas de nom écrit en grand.
- **G. La rareté** : derrière le coffre, **son nom empilé en colonne** (`S.colonne` : neuf lignes de lumière, une texture d'une ligne,
  `ps3TexMot` ; elles s'allument du bas vers le haut à chaque palier) **et répété en géant, flou, en travers de l'écran** (`ps3TexGeant`,
  le flou du canevas) ; **la couleur monte de palier en palier, de MORTEL jusqu'à la rareté tirée** (le mot et la couleur changent à
  chaque palier : Mortel #A1A1A6, Héroïque #C98A55, Titan #3A9BFF, Olympien #BF5AF2, Divin #FFC93C, Primordial #FF4FB0 — `PS_RARE[r].c`),
  puis **s'arrête dans une impulsion** (une seconde onde dans le labyrinthe, à sa couleur ; la lueur ; une secousse) ; **une sphère de
  lumière** (`S.sph` : une coquille de Fresnel, plus vive sur son bord, et un cœur, additifs ; sa lumière éclaire le coffre) **sort du
  coffre et flotte** au centre de la future carte (`S.relX`, `S.relY` : le rayon de ce point, vu de la caméra posée). Mortel : le mot seul
  (au-dessus du couvercle ouvert), une petite sphère.
- **H. La sphère grossit et remplit l'écran** (jusqu'à 1,4 fois la demi-diagonale de la vue, `S.rMax`) : une lumière — son cœur blanchit,
  sa couleur reste au bord — jamais un aplat ; la caméra entre dans la lumière.
- **I. La carte** : le HTML de `#ps-ouv` (l'aperçu de l'objet avec son œuvre) paraît (`ps3-obj`) **sur un champ de la couleur de la
  rareté qui part du centre de la carte et se fond dans le noir** (`.ps-ouv-champ` : un dégradé radial, `--ch-y` = la hauteur de la carte,
  `psOuvChamp` ; **jamais un aplat** — l'or du Divin reste une lumière ; aucun vert), la rareté répétée en géant et floue derrière
  (`.ps-ouv-geant`, Cinzel) ; puis le texte et les boutons, au style de l'appli. La scène 3D, couverte, s'endort 0,8 s après la fin
  (`S.dort` : plus aucune image, sauf si la fenêtre change de taille).

## Les durées validées (secondes ; « – » : la phase n'existe pas pour cette rareté — `PS3_PH`)

| Rareté | A | B | C | D | E | F | G | H | I | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| Mortel (commun) | 0,45 | 0,45 | – | – | – | 0,35 | 0,45 | 0,25 | 0,65 | 2,6 |
| Héroïque (peucommun) | 0,5 | 0,55 | 0,5 | – | – | 0,5 | 0,6 | 0,25 | 0,7 | 3,6 |
| Titan (rare) | 0,5 | 0,6 | 0,8 | 0,4 | – | 0,65 | 0,7 | 0,3 | 0,85 | 4,8 |
| Olympien (epique) | 0,55 | 0,7 | 1,0 | 0,45 | 0,8 | 0,7 | 0,75 | 0,3 | 0,75 | 6,0 |
| Divin (legendaire) | 0,55 | 0,75 | 1,4 | 0,5 | 1,1 | 0,8 | 0,85 | 0,35 | 1,0 | 7,3 |
| Primordial (mythique) | 0,55 | 0,75 | 2,0 | 0,55 | 1,35 | 0,9 | 1,0 | 0,4 | 1,2 | 8,7 |

Le total est l'instant où tout est posé : la carte part au début de I (`rev`), le texte et les boutons arrivent à la fin (`txt` = fin −
0,42 s, leur fondu dure 0,42 s), le focus va au premier bouton 0,2 s après le début du texte. Plus la rareté est haute, plus il y a
d'étapes : Mortel sans anneaux, sans nom écrit en grand ni colonne ; Héroïque, un anneau et la colonne ; Titan, l'éclair et le nom ;
Olympien et au-dessus, les stèles ; Primordial, la séquence entière et ses six paliers. La caméra (`ps3CamCles` : des clés aux bornes des
phases présentes, lissées) : large et un peu haute en A, coupe franche à l'impact, elle s'approche en C, recule en E (les stèles), revient
en F, entre dans la lumière en H ; ses secousses sont sans hasard (des sinus), pour que rejouer donne la même image.

## Le doublon (un objet déjà à soi, changé en Mint’or)

Tout pareil jusqu'à G ; puis **la sphère ne remplit pas l'écran** : sa fin (`X`, **1,0 s** au lieu de H + I, `PS3_DBL`) — elle **se
condense** (0,3 s, un éclat) **en une pièce de Mint’or** (`ps3PieceDelta` : depuis le 9 novembre 2026, la pièce du Labyrinthe — note
`communaute-pass-cosmetiques-2`), qui **tourne** (trois tours, de plus en plus lents ; on voit passer le labyrinthe du revers), descend et
**se pose** debout devant le coffre, sa face vers nous (un petit rebond ; depuis la pièce du Labyrinthe, plus grande — 0,44 au lieu de
0,34 — et posée de trois quarts, tournée de 0,3 rad et penchée de 0,07). La carte paraît 0,32 s après le début de X, **plus petite** (`.ps-ouv.dbl .ps-ouv-face` : `scale: .8`), **« Déjà à toi · +X
Mint’or »**, **sur le noir avec une lueur douce de la rareté** (le champ d'un doublon est une lueur, la 3D reste visible ; pas de mot
géant). **Une ombre douce sous le texte** (`.ps-ouv.dbl.p3d .ps-ouv-t::before`, un dégradé radial noir, relecture du 8 novembre
2026) : le socle éclairé derrière rendait « Divin · Cadre » presque illisible, et des éclats tombés passaient sous les lignes. **Les
éclats s'effacent** quand la sphère se condense (`ps3Eclats` : leur taille va à zéro en 0,45 s depuis le début de X) — ils jonchaient
le sol autour du texte, surtout sur ordinateur.

## « Passer », le mouvement réduit, sans WebGL, le rendu léger

- **Aucune carte du Codex ne se retourne par-dessus l'ouverture** (bug signalé le 9 novembre 2026, capture à l'appui : « quand j'achète
  un coffre la carte sort et ensuite elle reste pendant l'animation ») : une carte gagnée juste avant (acheter un coffre coche des
  tâches, leur moisson donne une carte) se retournait encore au milieu de l'écran quand on ouvrait, et la file continuait par-dessus
  le coffre (`.ps-rv`, z-index 5250, au-dessus de `#ps-ouv`). `psOuvrirClic` l'efface et vide la file (`psRvTaire`) ;
  `psCartesReveler` et `psCarteSuivante` se taisent tant qu'une ouverture, la fiche d'une carte ou la fin de saison est à l'écran
  (`psRvCouvert`) — la fenêtre de l'ouverture dit déjà « Et une carte du Codex : … ». `coffreouv.mjs`, section 5, avec le vrai
  retournement (les autres sections le coupent).

- **« Passer »** : une capsule de verre (`.ps-ouv-passer`, un vrai bouton, en haut à droite, le verre de l'appli, aucun `title`) paraît
  après 0,4 s, le temps de la scène 3D ; elle s'ajoute au clic, à Entrée et à Espace (`psOuvPasser` → `ps3Passer`). **Elle va droit à H
  (0,3 s, `PS3_PASSER`)**, puis à la carte (`p3d-vite` : le champ et la carte 0,3 s après, le texte à 0,7 s) ; un doublon va à sa pièce.
  Les éclats, l'onde et les secousses qui n'ont pas eu lieu ne se rattrapent pas (`S.saute`). « Passer » s'en va quand le texte arrive
  (le focus passe au premier bouton) ; le piège du Tab ne compte que les boutons visibles.
- **Le mouvement réduit** (`html.v2-calme`, `prefers-reduced-motion`, `psCalmeU()` → `.ps-ouv.calme`) : ni 3D ni mouvement ; le fondu de
  0,3 s de la fenêtre vers **la carte sur son champ**, **le nom du coffre** (`.ps-ouv-nom` : Cinzel, les lettres de lumière gravées en
  CSS — le contour allumé, le cœur à peine) **et la rareté** (le mot géant flou du champ) **posés** ; ni coffre ni « Passer » ; le texte, les
  boutons et le focus tout de suite.
- **Sans WebGL ou sans three** (`PS3.ko`) : **l'ouverture CSS d'avant** (le coffre se pose, son couvercle se lève, l'objet monte et se
  retourne), **habillée comme la version calme** : le champ de couleur (avec la lumière, à 1,05 s), le nom du coffre, la carte.
- **Le rendu léger** (`S.leger` : le rendu logiciel `ps3Logiciel()`, ou un écran de moins de 560 px de côté — le téléphone) : le même
  storyboard, allégé — 14 éclats au lieu de 36, moins de grains, les sphères et le socle à moins de segments, les images des stèles en
  120 × 160 ; **sans carte graphique**, les canevas à moitié (512), la densité 1 et **la lueur à demi-résolution de plus**
  (`PS3.bloom.setSize` enveloppé). `window.JD_PS3_PLEIN = true` (les captures des tests) force le rendu entier en rendu logiciel.
- **Les dessins sont faits une fois** (`PS3.tx`) : le socle, la case de la grecque, les noms et les gravures — gardés seulement quand
  Cinzel est là (`ps3Police`, chargée d'avance par `ps3Prechauffer`), sinon redessinés à l'ouverture suivante ; ce qui n'est pas gardé
  est jeté avec la scène (`ps3Garde`).

## La page (`pass.js`, `pass.css`)

- `psOuvrirClic` : `#ps-ouv` porte en plus `.ps-ouv-champ` (le champ, `.ps-ouv-geant`), `.ps-ouv-passer`, `.ps-ouv-nom` (dans `.ps-ouv-b`,
  avant la scène) ; les classes `calme` et `dbl` ; **`p3d` est posée avant `ps3Jouer`** (la scène se cale sur la mise en page de la 3D, où
  le nom du coffre n'est pas dans la page) et retirée si la 3D ne part pas. `.ps-ouv-b` est toujours au-dessus du champ (`z-index:1`).
- Le doublon : « <b>Déjà à toi</b> · +N Mint’or » (au lieu de « Déjà dans ton trésor : il devient N Mint’or. ») ; un lecteur d'écran
  entend toujours `#ps-vif`.
- La fenêtre 3D arrive en 0,15 s (le canevas aussi) ; le mouvement réduit garde le fondu de 0,3 s.

## Tests

`coffreouv.mjs` (1440 900, 390 844 ; `JD_PORT` ; `JD_DPR=2` pour des captures nettes, `shots/coffreouv_*`) : pour chaque rareté et un
doublon — le minutage du tableau validé (`PS3_PH`, la fin du doublon 1 s), ni relique ni rayons ni runes, le nombre d'anneaux, de stèles,
de paliers et le nom selon la rareté ; **la scène rejouée par pas de 1/60 s** (comme `PS3.tFixe`, sans dessiner) et le signe de chaque
phase à ± 0,15 s de son début (le faisceau, le coffre posé et les éclats, le premier anneau, Hélios, les stèles, le couvercle et la couleur
et le nom, la rareté et ses paliers dans l'ordre et la sphère, la sphère qui grossit, ou se condense en pièce) ; le noir et blanc avant F ;
la carte (`ps3-obj` à I, le champ 0,06 s avant), le texte et les boutons à la fin (pas encore là au début de I) ; le doublon (« Déjà à
toi · +N Mint’or », `scale` 0,8) ; **des images rendues** (la sphère qui remplit l'écran, la fin) : aucun vert, ni or en aplat (la part
de vert d'Apple, d'or, la plus grande plage d'une même couleur, l'écart de luminance, les coins noirs du champ) ; « Passer » (un bouton,
0,4 s, droit à H puis la carte, le focus) ; le mouvement réduit (ni canevas ni animation, le champ, le nom en Cinzel, la rareté, le fondu
de 0,3 s) ; sans three (le coffre en CSS, le champ, le nom) ; rien de natif, aucun `title`, aucune erreur. Les contrôles de l'ouverture
de `pass.mjs` (la carte à `tRev`, « un clic passe au résultat » → `ps3-obj-v`) et de `passart.mjs` (la scène adoucie, une capture à
2,2 s) valent toujours.

**Mesuré** (`coffreouv.mjs`, 8 novembre 2026, au téléphone comme à l'ordinateur) : le minutage est exactement celui du tableau, et le
premier signe de chaque phase tombe à son début — Primordial : le faisceau à 0,03 s, le coffre posé et les éclats à 0,55, le premier
anneau à 1,42, Hélios à 3,32, les stèles à 3,87, le couvercle, la couleur et le nom à 5,27–5,30, la rareté à 6,12 (six paliers dans
l'ordre), la sphère à 6,67, elle grossit à 7,20 (×14), la carte à 7,50, tout posé à 8,70 ; le doublon (Divin) : la sphère se condense à
6,07, la pièce à 6,17, la carte à 6,27, tout posé à 6,95. **La batterie** (1440 900 et 390 844) : `passart`, `pass` (avec la 3D et
`JD_SANS3D=1`), `passcles`, `geoo`, `sfeed`, `coffreouv` verts ; `pass.mjs` lisait encore les portraits sous l'ancienne clé
(`ps3-portrait-v1-` : ils sont en `PS3_PORTRAIT_CLE`, `v2`, depuis la vague 4) — il lit la clé du moment ; `passpro.mjs` garde son
contrôle instable du compteur (« le compteur a défilé jusqu'au nouveau total », note `communaute-pass-6` : il échoue aussi sur le
commit d'avant, cc1fadb, trois fois sur cinq — le compteur arrive 0,1 à 0,25 s après la lecture du test).

**Avec les quatre nouveaux coffres** (8 novembre 2026, 1440 900 et 390 844) : `coffreouv` 167 sur 167 aux deux tailles (le minutage et
les signes des phases inchangés), `pass` 297 et 296, `pass` sans la 3D 284 et 283, `passart` 67 (dont les quatre coffres), `passcles`
68, `passpro` 61 et 64 (son contrôle instable du compteur est passé), `geoo` (320 × 599), `sfeed` sans erreur.

**Le poids** : `index.html` +47 Ko (17 015 757 → 17 062 311 octets ; `pass-3d.js` de 64 à 104 Ko). Aucune image de plus (tout est dessiné
au canevas ; les œuvres des stèles sont celles de `pass-art/`).

## À valider avec l'utilisateur

- **Les nouveaux coffres dans la scène** (8 novembre 2026) : le noir et blanc où seul le métal brille (le bronze de la malle, l'or de
  Midas), le puits qui s'allume quand le couvercle s'ouvre, le dessous sombre du couvercle derrière la sphère, le labyrinthe et l'écusson
  du Minotaure qui s'allument en blanc puis à la couleur de la rareté.

- Le socle : le labyrinthe classique en cercles concentriques (ses demi-tours devant le coffre) plutôt que le labyrinthe carré de la pièce
  de Cnossos ; la couronne de lumières ; la grecque de la tranche.
- La caméra (la coupe à l'impact, le recul des stèles) ; le claquement de D ; le rythme des stèles (0,2 s) et le choix des images.
- La sphère qui remplit l'écran en lumière (son cœur blanchit) puis le champ ; le mot géant flou derrière la carte.
- Le doublon : la pièce qui se pose debout devant le coffre ; la carte à 80 %.
- « Passer » en haut à droite ; le mouvement réduit (le nom du coffre au-dessus de la carte).
