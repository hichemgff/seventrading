---
paths:
  - "outils/communaute/pass-art*"
  - "outils/communaute/pass-3d.js"
  - "pass-art/**"
  - "outils/tests/passart.mjs"
---
# Le Minotor Pass : les coffres 3D, quatre objets de collection (8 novembre 2026 ; Ploutos refait le 9 novembre 2026)

Section déplacée de la note `communaute-pass-art` le 9 novembre 2026 (elle approchait 40 000 caractères), avec les mêmes chemins. L'ouverture
d'un coffre en motion design : note `communaute-pass-ouverture`. Test : `passart.mjs` (« Tests » de `communaute-pass-art`).

## Les quatre coffres (`pass-3d.js`) : des objets de collection (8 novembre 2026)

Demande de l'utilisateur (8 novembre 2026, la capture de la boutique d'un concurrent à l'appui : une malle monogrammée, une mallette
moulée à l'autocollant, une caisse blindée futuriste) : « L'animation est bien. Ce qui me dérange, c'est le design des boîtes, qui est
moche. J'aimerais des boîtes dans ce style-là, mais adapté à Minotor Trading, donc mythologie grecque mélangée au trading. » **Rien n'en
est copié** (ni nom, ni texte, ni logo, ni motif, ni visage) : le style seul — des objets de collection désirables, des matières
crédibles, des détails, une silhouette par prix. Les coffres de bois à sangles d'avant (chêne, noyer, ébène, obsidienne ; `ps3TexBois`,
`ps3TexPierre`) sont retirés. Noms, prix, chances et identifiants inchangés ; **la valeur monte d'un coffre à l'autre** : la toile et le
cuir, le marbre et l'argent (depuis le 9 novembre 2026), la laque et l'or, le titane et la lumière. `PS3_COF` : la forme, la taille (W, D,
Hb le corps, hL le couvercle), les filets au repos, `mat` (ce que dit `ps3Coffre().mat`).

- **Hermès (`bronze`) — la malle de voyage** (`ps3Malle`) : la toile enduite ton pierre et son **monogramme en bronze sombre**
  (`ps3TexToile`, 512 px, `ps3Motif` : le « M » aux cornes des Mint’or — `PS_MINT_M` —, le caducée, l'aile à cinq plumes, deux bougies
  de chandelier — pleine et creuse —, la petite grecque, en quinconce) ; des bordures de cuir noir sur les vingt-quatre arêtes et deux
  lattes autour du corps (une géométrie fusionnée par pièce, `ps3Fusion`), seize coins et des clous de bronze (`InstancedMesh`), la
  poignée de cuir du couvercle, deux poignées sur les côtés, deux fermoirs, la serrure (le trou de la clé : un filet).
- **Ploutos (`argent`) — le Trésor de Ploutos** (`ps3Tresor`, refait le 9 novembre 2026 : voir plus bas « Le Trésor de Ploutos »).
- **Midas (`or`) — la mallette noire que l'or gagne** (`ps3Midas`) : la laque vernie (`MeshPhysicalMaterial`, `clearcoat`) ; **une seule
  matière pour la laque et l'or** (`ps3MatMidas`, un `onBeforeCompile` ; `PS3_GLSL_BRUIT`) : un masque calculé dans l'espace du coffre
  (continu d'une face à l'autre et du corps au couvercle, `uO`) — la moitié droite en or martelé (le relief seulement sur l'or, `bumpK`),
  la frontière ondulée qui s'avance jusqu'à la main, et **des fêlures d'or d'épaisseur constante** dans la laque autour d'elle (la
  distance à la ligne où le bruit vaut ½, divisée par sa pente : un kintsugi, jamais une coulure) ; **l'empreinte d'une main** d'or
  cerclée de noir sur le devant (`ps3TexMain`, `PS3_MIDAS_MAIN`), là où l'or commence ; la poignée, les fermoirs et les charnières d'or.
  Rien ne coule ni ne bouge (pas d'« or liquide »).
- **Le Minotaure (`minotaure`) — la caisse blindée de l'an 3000** (`ps3Caisse`) : le titane noir brossé, le corps en anneau à facettes
  (les arêtes verticales coupées, `ps3Bloc` `ch`), le couvercle biseauté large ; sur le devant, **le labyrinthe gravé dont les filets
  s'allument** (`ps3LabyRect` : les murs et le chemin du labyrinthe du socle, `ps3LabyTracer`, posés sur des rectangles emboîtés — un
  sillon sombre et le filet de lumière par-dessus, `ps3Traits`) **autour de l'écusson « MINOTOR »** en son centre (le cœur du labyrinthe :
  le Minotaure ; Cinzel, rétroéclairé — sa matière partage la couleur du filet —, sur un verre noir cerclé d'or, `ps3TexEcusson`), quatre
  boulons d'or, deux verrous d'acier à boulons d'or, des filets sur les arêtes coupées, une jupe de blindage et ses aérations ; sur le
  couvercle une visière de lumière, deux plaques et leurs rainures de lumière ; deux poignées d'acier ; **deux cornes d'obsidienne
  polie** intégrées au couvercle, baguées d'or.
- **Les pièces animées ne changent pas** : `{cof, piv, filet, fond, fuite}`, plus `yF` (la fente : la poussière de lumière et la sphère
  partent de là ; `S.yF`). **Le dessus du corps est un puits** : `ps3Ouvert` retire seulement le plat du dessus (les arêtes arrondies
  restent), `ps3Puits` pose le bord, la doublure vue de l'intérieur (sombre : le dessous du couvercle ouvert ne fait pas un panneau clair
  derrière la sphère), son fond qui s'allume (`fond`) et un cadre fin au bord de l'ouverture (`fuite` : on ne le voit que par
  l'interstice quand le couvercle se soulève) ; le couvercle tourne toujours à l'arrière (`piv` ; celui du Trésor, au bord arrière de sa
  corniche). L'encombrement reste celui d'avant (2,4 à 2,7 de large, 1,4 à 1,8 de haut ; les cornes au-dessus).
- **Le studio des coffres** (`ps3EnvCoffre`) : un cube de six canevas de 128 px (de grandes boîtes à lumière au-dessus et en face, des
  bandes sur les côtés, un contre-jour froid, le noir) **posé en `envMap` sur toutes les matières des coffres, partout** — l'ouverture (sa
  scène garde `RoomEnvironment`), la vitrine, les portraits, avec ou sans carte graphique : le même coffre partout (la pièce blanche de
  `RoomEnvironment` pâlissait l'or et grisait le titane ; le studio léger noircissait l'aluminium de la mallette d'avant).
- **Les filets au repos** (`ps3FiletRepos`, `lueurV` / `lueurP`) : dans la vitrine, 0,22 de la couleur de la plus haute rareté du coffre (le
  trou de serrure d'Hermès en bleu Titan, la porte du Trésor de Ploutos en violet Olympien…), **le labyrinthe et l'écusson du Minotaure
  allumés en rose Primordial** (0,9 dans la vitrine, 0,85 sur son portrait) ; les autres portraits, éteints. Jamais de vert.
- **Le noir et blanc avant F** (`ps3MonoPatch`) : la toile, le cuir, le marbre, l'argent satiné, la laque, les cornes passent au gris ;
  le métal brille seul (le bronze d'Hermès, l'argent poli et les pièces d'or de Ploutos, l'or de Midas — sa matière, de métal, garde ses
  couleurs —, les boulons et l'écusson d'or).
- **Le rendu logiciel** : de 3 700 (Midas) à 19 400 triangles (le Trésor ; la malle 13 000), contre 31 600 pour un coffre de bois
  (`RoundedBoxGeometry` à 6 segments) ; 21 à 39 dessins ; les matières dessinées une fois et gardées dans `PS3.tx` (`ps3Tx`).
- **Le tampon de profondeur de l'ouverture passe à 24 bits** (`stencilBuffer:true` sur le rendu du post-traitement : `DEPTH_STENCIL`) : en
  16 bits (`DEPTH_COMPONENT16`, le défaut de three r128), à 15 unités de la caméra, deux surfaces à moins de 4 cm se battaient (le dessous
  du couvercle et sa doublure en tirets, les filets gravés à demi effacés) ; les décors posés à plat ont aussi un décalage de polygone.
- **Les portraits** se rangent sous `ps3-portrait-v4-` (`PS3_PORTRAIT_CLE` : sessionStorage gardait ceux des coffres de bois, `v3`, puis la
  mallette de Ploutos, `v4` le 9 novembre 2026).
- **Le dessin sans 3D** (`psCoffreSVG` de `pass.js` ; sans WebGL, et avant que les portraits soient faits) : les mêmes objets, de face avec
  leur dessus et leur flanc droit, simplifiés et nets de 28 à 180 px — la toile monogrammée (un motif SVG), le Trésor (le socle noir et ses
  cotes, les colonnes, la cella et sa porte, la frise de bougies, le toit d'argent, le fronton, la corne et ses pièces), la moitié d'or et
  la main, la caisse, son labyrinthe rose, son écusson et ses cornes ; mêmes classes (`.ps-co`, `.ps-co-<t>`, `t-<taille>`, le corps
  `.ps-co-c`, le couvercle `.ps-co-l` que l'ouverture sans 3D soulève), mêmes tailles.
- **La lumière et l'environnement** : la carte graphique garde `RoomEnvironment` en PMREM ; **le rendu logiciel** reçoit un studio
  léger (`ps3EnvLeger` : un cube de six canevas — la boîte à lumière chaude au-dessus, un contre-jour froid, le sol noir — que les
  métaux reflètent sans passes de flou) : plus besoin d'éteindre les métaux (`ps3SansEnv` ne sert plus que sans environnement).
- **L'anticrénelage et la densité de l'écran** : l'ouverture passe par un tampon **multiéchantillonné** (`WebGLMultisampleRenderTarget`,
  4 échantillons, WebGL 2, une carte graphique et `EXT_color_buffer_float` : `PS3.ms`), sinon **un FXAA** dans la passe de sortie
  (`PS3.fxaa`, `PS3.sortie.uniforms.px` recalé par `ps3Cadrer`) — le post-traitement perdait l'anticrénelage du canevas ; la densité
  de l'écran jusqu'à 2 (1,75 avant). La vitrine : le multiéchantillonnage du canevas avec une carte graphique ; **en rendu logiciel,
  dessinée au double et réduite** (`E.ss = 2`, un suréchantillonnage) ; les portraits toujours en double densité. **Le comportement ne
  change pas** (ouvrir, la vitrine qu'on fait tourner, les portraits de la piste, le mouvement réduit).

## Le Trésor de Ploutos (`ps3Tresor`, 9 novembre 2026)

Demande de l'utilisateur : « faut me refaire le coffre de Ploutos, on dirait une valise, j'aime pas du tout ; inspire-toi de la mythologie
grecque et du trading ». Le concept validé : **le Trésor de Ploutos** — Ploutos, le dieu de la richesse, celui de la corne d'abondance —
**un petit temple-trésor**, comme ceux de Delphes où les cités déposaient leurs richesses ; ses matières, **le marbre et l'argent**, entre le
bronze et la toile d'Hermès et l'or de Midas. La mallette d'aluminium et ses autocollants sont retirés (`ps3Mallette`, `ps3TexCollant`,
`ps3TexMolettes`, `ps3ImgCorne`, `ps3CorneLa`, l'aluminium strié de `ps3TexBrosse` ; `pass-art/corne-p.webp` n'est plus chargé par la 3D).
`PS3_COF.argent` : `forme:'tresor'`, 2,56 × 1,8, Hb 1,22 (la fente), hL 0,45 ; 2,57 de large et 1,79 de haut, acrotères compris (mesuré
instance par instance : `Box3.setFromObject` ne lit que la géométrie d'un `InstancedMesh`, à son origine — le portrait et la vitrine
cadrent avec elle, d'où les acrotères et la faîtière en géométrie fusionnée, pas instanciés).

- **Les matières** : **le marbre poli et veiné** (`ps3TexMarbre`, tuilable — `ps3BruitT`, des veines où un sinus tordu par le bruit s'annule)
  — blanc pour deux degrés, l'architrave, la frise, la corniche et les frontons ; **noir** pour le premier degré, la cella et le tympan ;
  **l'argent** — poli pour les colonnes, la corne, la faîtière et les clous ; **satiné (`metalness` 0,72) pour les grandes faces** — la
  porte, la frise, le toit : un argent pur ne reflétait que le noir du studio et paraissait noir dans la vitrine ; le nielle (le trait gravé
  et noirci, `PS3_NIELLE`) ; l'or des pièces, des bagues de la corne.
- **Le corps** : le premier degré de marbre noir et **le bandeau des cotes** (`ps3TexCotes` : NQ, ES, YM, GC, CL, 6E — des cours, jamais un
  P&L — en lettres d'argent incrustées, Cinzel ; le portrait attend la police), deux degrés blancs, des filets d'argent poli ; **le dallage
  du stylobate et sa grecque de marbre noir** (`ps3TexDallage`, la clé `ps3Cle`) ; **quatre colonnes ioniques d'argent** aux angles (une
  géométrie instanciée : la base attique, le fût à vingt cannelures et son entasis, le chapiteau, **les volutes niellées**,
  `ps3TexVolute`) ; **la cella de marbre noir et sa porte** (deux vantaux d'argent niellé à caissons et rosaces, `ps3TexVantail`, leurs
  clous, deux anneaux, la serrure) ; **les filets** : la lumière entre les vantaux, sous la porte et par le trou de la serrure ;
  l'architrave et **sa dédicace gravée « ΘΗΣΑΥΡΟΣ · ΠΛΟΥΤΟΥ »** (le trésor de Ploutos, `ps3TexDedicace` : des traits tracés à la main,
  Cinzel n'a pas de grec) ; **la frise d'argent niellée** (`ps3TexFrise` : au rythme d'une frise dorique, entre deux triglyphes, chaque
  métope porte quatre bougies qui montent — creuses à la hausse, pleine à la baisse —). **Le haut de l'architrave et de la frise est le bord
  du puits** (`ps3Puits`, sa doublure entre l'ouverture et le creux de la cella : sur l'un ou l'autre, elles se battaient).
- **Le toit est le couvercle** (`piv`, accroché au bord arrière de la corniche, z = −0,83 : le seul coffre dont la charnière n'est pas à
  −D/2) : la corniche et son filet d'argent, **le toit d'argent à rangs de tuiles gravés** (`ps3TexToit`) et ses nervures de couvrement,
  la faîtière, deux frontons de marbre (leurs rampants en saillie), **les acrotères en palmettes d'argent** (`ps3Palmette`, au faîte et aux
  angles) ; **dans le tympan de marbre noir, la corne d'abondance d'argent en relief** (un tube à six côtes torses, la pointe enroulée,
  une bague et la bouche cerclées d'or) **d'où débordent dix-neuf pièces de Mint’or** qui roulent sur la corniche et s'y amassent (leur
  face : `ps3Delta`, gardée dans `PS3.tx.pieceFronton` — la pièce refaite ailleurs s'y met d'elle-même).
- **Le dessous du toit est un velours noir** (`MeshBasicMaterial`, la doublure du puits sous le toit comprise) : ouvert, grand et plat, une
  doublure éclairée par la sphère et le dedans faisait un écran violet derrière la sphère.
- **Le rendu** : 19 400 triangles (les colonnes instanciées, la corne 2 700, les pièces 1 700) ; les matières dessinées une fois
  (`PS3.tx` ; le bandeau des cotes seulement quand Cinzel est là). Les trois autres coffres sont rendus au pixel près comme avant.

## Le poids

Les quatre coffres du 8 novembre 2026 : `index.html` **+43 Ko** (17 097 161 → 17 141 051 octets : `pass-3d.js` de 104 à 140 Ko — les
modèles, les matières dessinées, le studio, le masque de Midas —, le dessin 2D de `pass.js` +8 Ko) ; aucune image de plus (tout est dessiné
au canevas). Le Trésor de Ploutos (9 novembre 2026) : **+21 Ko** (17 195 078 → 17 216 648 octets) ; aucune image (le marbre, la frise,
les cotes, la dédicace, le dallage, le toit : des canevas).

## À valider avec l'utilisateur

- Les quatre coffres du 8 novembre 2026 : la malle monogrammée (son monogramme — le M aux cornes, le caducée, l'aile, les bougies, la
  grecque — et sa toile ton pierre), la mallette de Midas (la main à gauche du devant, la moitié droite d'or, les fêlures d'or), la caisse
  blindée (le labyrinthe rectangulaire, l'écusson MINOTOR rose, les cornes d'obsidienne baguées d'or) ; leurs dessins 2D ; le studio des
  coffres partout ; le labyrinthe du Minotaure allumé en rose dans la vitrine et sur son portrait.
- **Le Trésor de Ploutos** (9 novembre 2026) : le temple de marbre blanc et noir, le toit d'argent à tuiles (le couvercle) ; la corne et
  ses pièces de Mint’or dans le tympan ; la frise de bougies en métopes ; le bandeau des cotes ; la dédicace en grec ; le dallage à la
  grecque ; les acrotères en palmettes ; l'argent satiné des grandes faces ; le velours noir sous le toit ; son dessin 2D.
