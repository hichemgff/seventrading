---
paths:
  - "outils/communaute/pass-cosmetiques.*"
  - "outils/communaute/pass-carte.js"
  - "outils/tests/passcos.mjs"
  - "outils/communaute/pass-admin-tout.*"
---
# Le Minotor Pass : les objets qu'on porte, dessinés (partie 2)

Suite de la note `communaute-pass-cosmetiques` (mêmes chemins), déplacée telle quelle le 8 novembre 2026 : la note dépassait
40 000 caractères (au-delà, seule sa tête est chargée). Rien n'y est changé.

## La vague 4 (8 novembre 2026) : le cadre fondu dans le site, les ambiances, la pièce des Mint’or, les objets du trading

Demande de l'utilisateur, au téléphone, trois captures à l'appui (sa carte en Pourpre de Tyr, le choix des ambiances, l'icône des
Mint’or) : **« Par contre le cadre est trop éloigné de la direction artistique du site : fais en sorte qu'il se fonde plus dans le design
actuel, sans le dénaturer non plus ; retravaille également les ambiances ; ensuite retravaille également le logo des Mint'or ; et ajoute
encore des éléments trading également ! »** Rien de ce qu'il a retiré ne revient (ni reflet holographique, ni confettis, ni son, ni
« or liquide », ni rayons, ni le design « tout trading ») ; aucun identifiant renommé ni retiré.

### Le cadre de la carte : une lunette fine (`psTcCadreSVG`, `psTcGravSVG`, `psTcRR`, `PS_TC_MET`, `PS_TC_B`)

- **Trois variantes essayées côte à côte** au téléphone (une lunette de 6 et un filet intérieur ; un biseau de 8 ; deux filets et la
  grecque entre eux) : **le biseau de 8 est gardé** (la grecque y reste lisible ; deux filets faisaient un double cadre — retiré des
  certificats le 22 octobre).
- **Les coins arrondis des cartes du site** : `--tc-w` = la tranche du cadre **et** le rayon de la carte (28 px ; 24 au téléphone et dans
  la petite carte `.psc-ap-tc`) ; le SVG fait 120 × 120, tranche de 30 = le rayon de ses coins (des arcs concentriques, `psTcRR(d)`).
- **Deux couches en neuf parts** : la bande (`.ps-tc-fr`, `border-image-repeat: stretch` — son dégradé de métal court d'un coin à l'autre
  sans couture : la lumière dans le métal) et la grecque gravée (`.ps-tc-fr::before`, `round` — un sillon sombre et son arête claire,
  neuf motifs par tranche, **seulement le long des bords droits, jamais dans les coins**). `psCosRegle('tc<r>')` écrit les deux règles.
  Piège : le raccourci `border` remet `border-image` à zéro (même en `!important`) : `border-style`, `border-color`, `border-width`.
- **La rareté d'un coup d'œil** : Mortel le fer et un seul sillon (pas de grecque), Héroïque le bronze, Titan l'argent, Olympien l'or,
  Divin l'or ciselé et un filet d'or fin dedans, Primordial la grecque d'or sur l'émail noir et sa palmette ; **le cabochon** : une pierre
  ovale de la couleur de la rareté sertie dans un petit dôme du métal (`psTcGemSVG` ; ses dégradés `ps-cos-m-<métal>`, `ps-cos-gem-<r>`
  dans `#ps-cos-defs`). Plus de coins carrés à rosettes, plus de perles, plus de double filet.
- **L'image partagée** (`psCarteImage`) : la même lunette (`psCvCadre` : la bande étirée, la grecque répétée ; tranche de 80 px), **la carte
  aux coins arrondis posée dans son écrin** — la nappe et la matière de l'ambiance portée (`psCvAmbiance(…, 'nappe')`), sinon le noir —,
  réduite à 92,6 % et centrée ; `psTcOrnSVG` n'existe plus.

### Les ambiances : une lumière et une matière (`PS_AMB`, `psAmbMatSVG`, `psCvAmbiance`, `--amb-x`)

**Retirées le jour même** (« Enlève les ambiances, ça sert à rien ») : ce qui suit est l'historique ; voir « Les ambiances retirées »,
à la fin de la note.

- Plus de dégradés saturés plaqués : **une teinte discrète, une lueur douce et une matière** — Nuit de l'Olympe (les étoiles), Aube d'Éos
  (l'horizon et ses bandes), Égée profonde (des reflets d'eau ondés), Marbre du Parthénon (le veinage), Forge d'Héphaïstos (des braises
  qui montent), Pourpre de Tyr (une soie moirée), Or de Midas (des éclats de feuille d'or), Néon de Cnossos (les murs du labyrinthe en
  deux lueurs). **Mêmes identifiants, mêmes noms, mêmes raretés** ; des couleurs plus sourdes (`n1`, `n2`), un accent pâle (`a`).
- **La matière** : `psAmbMatSVG(id, w, h)`, un SVG de 400 × 300 qui couvre (`slice`), des traits et des points fins tirés d'un hasard fixe
  (la même matière partout) ; écrite au premier besoin dans `--amb-x` (`psCosRegle('amb-<id>')`, appelée par `psAmbClsId` et `pscAmbEnv`).
- **Dans la carte** : `.ps-tc2.ps-amb::after` (en « écran » à 0,62 : la lueur qui monte du bas, un peu de lumière en haut à gauche, la
  matière ; elle éclaire l'onyx et l'œuvre, elle ne couvre rien) ; **la barre d'alpha** prend l'accent pâle, **le filet** des chiffres
  `rgba(accent, .24)` (0,42 avant) — sobres. **Autour** (le haut de ton Pass, la nappe de « Ma carte », ta plaque) : la même lueur plus douce
  (0,36 au lieu de 0,62) et la matière ; les opacités des nappes (0,55, 0,22 en clair) n'ont pas changé.
- **Les aperçus** (`.ps-ap-ambiance`) : un éclat de la matière dans le verre sombre `#0E0E10`, la lueur d'en haut, et en bas la barre
  d'alpha telle qu'elle sera, un filet de 3 px (plus la barre épaisse sur un dégradé).
- **Le bilan de saison en image** (`psSaisonImage`) : l'ambiance passe par `psCvAmbiance` — ses triplets `r,g,b` étaient donnés tels quels à
  `addColorStop`, qui les refuse : l'image échouait dès qu'une ambiance était portée (corrigé en chemin).

### La pièce des Mint’or (`psMintSVG`, `psMintDefs`, `#ps-mintor`, `PS_MINT_M`)

**Remplacée le 9 novembre 2026 par la pièce du Labyrinthe** (« j'aime pas du tout » : la section du même nom, à la fin de la note) ;
ce qui suit est l'historique.

- Une pièce d'or frappée, au langage des médailles du Pass : **la tranche cannelée** (un trait en tirets autour), le listel d'or et son arête
  de lumière en haut à gauche, **le champ d'onyx**, un grènetis, et frappé au milieu **le « M » de Minotor aux jambages recourbés en cornes
  de taureau** (un trait d'or et son ombre). Lisible de 14 à 64 px (vue à 14, 16, 18, 22, 24, 32, 44 et 64).
- **Un seul symbole** (`#ps-mintor` dans `#ps-mint-defs`, posé au premier `psI('drachme')`) : la plaque, le pupitre, la capsule de la barre,
  les tâches, la piste, les coffres et leurs prix, la Néo-Agora, le marché, les messages, le Grand Livre — tout passe par `psI('drachme')`
  (l'identifiant d'avant reste). `psMintSVG(true, w)` le donne autonome (une image).
- **La 3D** : la face (`ps3Delta`, au canevas par `Path2D` : le même dessin) et **la tranche cannelée en relief** (`ps3Cannelure`, un
  `bumpMap` de 128 stries) — le portrait de la piste et les pièces d'un doublon ; les portraits gardés en `sessionStorage` passent en
  `ps3-portrait-v2-` (refaits une fois).
- **Le trait hérité** : `.cmx svg` (socle.css, la Communauté en plein écran — la vue du téléphone) donne à tout SVG `stroke: currentColor`,
  hérité par ce qui n'en dit pas : un liseré blanc autour de l'ancienne pièce (la capture de l'utilisateur), du grènetis et du symbole des
  médailles guillochées, du cabochon. `html svg:is(.ps-avt-m, .ps-dr-ic, .ps-tc-gs) { stroke: none }` (pass-cosmetiques.css). **Reste à
  voir** : les SVG des œuvres du Codex (`.psa`, `psa-cp-g`, `psa-k`) héritent du même trait en plein écran (relevé, pas touché : la note
  `communaute-pass-art`).

### Les objets du trading (trente, sur les six raretés)

Ni de départ ni de la piste : les coffres, la Néo-Agora (jamais un Primordial) et le marché, aux prix de leur rareté — l'économie ne change
pas (les chances par rareté inchangées, celles par objet baissent un peu).

| Genre | Mortel | Héroïque | Titan | Olympien | Divin | Primordial |
|---|---|---|---|---|---|---|
| Cadre | Ruban du téléscripteur (`c-ticker`, l'acier : perforations, cotes et flèches gravées) | Corbeille de Brongniart (`c-corbeille`, le bronze : la balustrade) | Chandeliers gravés (`c-chandeliers`, l'argent : creux quand ça monte, plein quand ça baisse) | Carnet d'ordres d'Hermès (`c-carnet`, l'or : les barres de profondeur) | Cloche de Wall Street (`c-cloche`, l'or ciselé, la grecque, la cloche en haut) | Hausse et baisse de l'Olympe (`c-hausse`, chevrons d'or sur l'émail noir, les cornes, des perles) |
| Avatar (médaille) | Cloche de l'ouverture (`a-cloche`) | Colonnes de la Bourse (`a-colonnes`) | Chandeliers d'Hermès (`a-chandeliers`) | L'Ours de la baisse (`a-ours`) | Le Taureau de la hausse (`a-taureau-hausse`) | Le Taureau et l'Ours (`a-taureau-ours`, sur la grille d'or) |
| Ambiance (retirées) | Brume de Londres (`m-londres`) | Ouverture de New York (`m-newyork` : les fenêtres de Manhattan) | Session de Séléné (`m-asie` : la lune) | Clôture d'Hespéros (`m-cloture` : l'étoile du soir) | Salle des marchés orbitale (`m-salle` : les écrans) | Carnet d'Ouranos (`m-ouranos` : le ciel en carnet d'ordres) |
| Titre | Sonneur de la cloche | Lecteur du carnet | Funambule du spread | Veilleur de la session d'Asie | Dompteur de la volatilité | Survivant des krachs |
| Citation | La tendance est ton amie. | Achète la rumeur, vends la nouvelle. | Coupe tes pertes, laisse courir tes gains. | Le marché monte par l'escalier et descend par l'ascenseur. | Le marché peut rester irrationnel plus longtemps que tu ne restes solvable. | Personne ne sonne la cloche au sommet. |

- **Les avatars** : des médailles guillochées comme les douze d'avant (le Met n'a pas donné en peu de temps de pièce sûre d'un taureau de
  Thourioi ni d'une médaille de Bourse) ; deux symboles de la page (`bell_fill`, `building_columns`) et des glyphes dessinés sur la grille de
  56 (`PS_AV[id].d` l'or, `fr` sa règle, `dk` les détails sombres, `dl` des traits sombres ; `psGlE` une ellipse en courbes, `psGlR` un
  rectangle, `psGlT` un tracé réduit et déplacé) — lus par `psAvGlyphe` et `psCvAvatar` (l'image).
- **Les citations** : des proverbes de marché, sans nom (« Le marché peut rester irrationnel… », souvent prêté à Keynes, n'a pas de source
  sûre). **Pas d'insigne de plus** : un insigne se gagne par un exploit (le Classement, les quêtes, l'Oracle, le Codex) ; en ajouter
  demanderait de nouvelles règles de gain.

### Tests (vague 4)

`passcos.mjs`, « 7 bis » : la lunette (le rayon = la tranche, 28 ou 24 px ; la bande étirée, la grecque répétée), le cabochon de la rareté
sans trait hérité, l'ambiance dans la carte (sa matière en « écran », la barre sobre), quatorze ambiances et leur matière (un SVG valide,
dans l'aperçu), la pièce (un seul symbole, sans trait hérité en plein écran ni sur les médailles), les trente objets du trading (six raretés
par genre, les coffres, le marché, chacun son dessin). **`pass.mjs` compte 30 avatars et 14 ambiances** (24 et 8 avant : un compte, pas un
dessin). La batterie : `passcos`, `passart`, `JD_SANS3D=1 pass`, `passpro`, `minotorpass`, `passmarche`, `sphere`, `geoo`, `sfeed`,
`sources` en 1440 900 et 390 844, `passcos` aussi en `JD_CLAIR=1` — tous verts, sauf un contrôle de `minotorpass` qui échoue **aussi sur le
commit d'avant** (8cde556) : « l'Oracle : aucun montant à l'écran » — la question du dictionnaire tirée pour le 8 novembre 2026 explique
un terme par un exemple chiffré (« Compte 100K, drawdown 6 000 $… »), un contenu qui dépend du jour, pas de cette vague. Les captures (au téléphone en `JD_DPR=2`, et à 1440) : la carte avant et
après (même trader, même rareté, même ambiance), quatre raretés, les quatorze ambiances et cinq sur la carte, la pièce de 14 à 64 px et dans
la plaque, la planche des objets, l'image partagée, le clair.

**Le poids** : `index.html` +31 Ko (16 930 558 → 16 961 653 octets : les matières, la pièce, les trente objets, la lunette) ; aucune
image de plus dans `pass-art/` (tout est dessiné en SVG).

### À valider avec l'utilisateur (vague 4)

- La lunette de 8 (plutôt que 6 et un filet, ou deux filets) ; la grecque seulement sur les bords droits ; les coins à 28 px ; l'écrin de
  l'image partagée (la carte arrondie sur sa nappe ou sur le noir).
- ~~Les quatorze matières et leurs couleurs plus sourdes ; la barre d'alpha pâle ; l'ambiance qui éclaire aussi l'œuvre en « écran ».~~
  Sans objet : les ambiances sont retirées (plus bas).
- ~~La pièce : le « M » aux cornes (plutôt que le sceau du taureau, illisible à 14 px) ; la tranche cannelée.~~ Refusée le 9 novembre
  2026 (« j'aime pas du tout ») : la pièce du Labyrinthe, plus bas.
- Les trente objets du trading, leurs noms et leurs raretés ; les avatars en médailles dessinées (l'ours, le taureau).

## Les ambiances retirées (8 novembre 2026)

Demande de l'utilisateur, au téléphone : **« Enlève les ambiances, ça sert à rien. »** Ajoutées à la liste de ce qu'il a retiré
(CLAUDE.md) : ne jamais les réintroduire. Les autres genres et leurs identifiants n'ont pas bougé ; aucune règle Firestore.
- **Le catalogue** : les quatorze objets `m-…` (`t:'ambiance'`) quittent `PS_OBJ` ; plus de genre « ambiance » (`PS_TYPES`,
  `PS_TYPE_NOM`, `PS_EQ_T`, `PS_AG_F`, `PSM_GENRES`, `PS_SANS`, `PS_PORTE_MSG`) ; « Ma carte » a **neuf sections** (plus de ligne
  « Ambiance », `PSC_SEC`) ; le Trésor **sept genres** ; `PS_DEPART2` = l'avatar et la typographie (le Grand Livre : « De nouveaux
  objets de départ : un avatar, une typographie », aussi pour les lignes d'avant). Les coffres et la Néo-Agora tirent parmi les autres
  objets de la même rareté (chances par rareté et prix inchangés ; la vitrine du jour a changé le 8 novembre). La page de vente de
  la Communauté (`produits.py`, régénérée) ne les nomme plus dans « Le Trésor ».
- **Le code retiré** : `PS_AMB`, `psAmbMatSVG`, `psCvAmbiance`, `psAmbDe`, `psAmbCls(Id)`, `psAmbMaj`, `pscAmbEnv`, la règle `amb-` de
  `psCosRegle`, l'aperçu `.ps-ap-ambiance`, les nappes (`.ps-salle.ps-amb`, `.ps-plq.ps-amb`, `.psc-ap-amb`), `.ps-tc2.ps-amb::after`,
  les classes `.ps-m-…` et leurs jumelles du clair. **La carte** garde la lunette de la vague 4 sur l'onyx, la barre d'alpha `#F2F2F7`
  et le filet `rgba(255,243,212,.16)` ; **l'image partagée** pose la carte sur le noir ; **le bilan de saison** prend sa bannière ;
  `psCarteRang` ne compte plus `m`. `index.html` : −19 Ko (17 034 962 → 17 015 757 octets).
- **Les sauvegardes** (`psRetire(id)`, pass-donnees.js : un `m-…` que le catalogue ne connaît pas) : une ambiance possédée reste dans
  `P.inv` sans rien faire (ni montrée, ni comptée par `psNbObjets` — « Objets du trésor », « Le trésor de Crésus » —, ni vendue) ;
  `eq.m` s'efface à la lecture (`psEtat`) et part à la prochaine écriture normale ; il n'est plus publié ni relu (`PS_EQ_T`), une carte
  qui le porte encore ne prend aucune teinte. **Rien n'est remboursé** (le code n'a aucun mécanisme pour un objet retiré du jeu).
- **Le Grand Livre** (`psTxRetire`) : les lignes d'une ambiance portée, achetée, vendue ou passée au marché se taisent ; un coffre ou
  une récompense qui en avait donné une garde sa ligne, sans son nom.
- **Le marché des traders** : une annonce d'ambiance ne se montre plus (`psmVisible`) ni ne s'achète ; **celle d'un trader lui revient
  comme une annonce retirée** (`psmCourse`, (A) : `psmEtapeRetirer`, l'objet au trésor par `psmRendre`), l'offre reçue pour elle est
  refusée, rien ne s'écrit chez les autres ; la pastille ne compte que les offres d'un objet connu (`psmBadge`).
- Tests : `passcos.mjs` « 7 ter » (plus aucune ambiance au catalogue, dans les genres, les coffres, 90 vitrines, le marché, les clés ;
  une sauvegarde avec `eq.m`, des ambiances au trésor, en vente et au Grand Livre s'ouvre sans erreur ni teinte — le Trésor, la
  Néo-Agora, les coffres, le Grand Livre, Ma carte, l'image, le bilan ; deux captures, `shots/passcos_sansamb-*`) ; `passmarche.mjs`
  (une annonce d'ambiance à soi retirée, l'offre refusée, celle d'un autre intacte et invisible) ; adaptés : `pass.mjs` (deux objets de
  départ, sept genres, neuf sections, l'aperçu et le survol d'une ambiance remplacés par leur absence), `passcos.mjs` (« 7 bis », les
  24 objets du trading), `admintout.mjs` (sept genres portés).

## La pièce du Labyrinthe (9 novembre 2026)

Demande de l'utilisateur : **« Refais-moi les Mint'or, j'aime pas du tout, fais-moi quelque chose d'exceptionnel. »** La pièce de la vague
4 (le « M » aux cornes sur un champ d'onyx, plus haut) est remplacée. Le concept, d'après les statères d'argent de Cnossos (Ve-IVe siècle
av. J.-C. : le Minotaure d'un côté, le labyrinthe de l'autre — la carte « le Labyrinthe » du Codex en montre un) : **un flan d'or épais
frappé au marteau**, un peu irrégulier, le coin frappé un peu de côté, le bord arrondi et un peu écrasé ; **un or vivant** (le relief poli,
la patine sombre dans les creux) ; **l'avers**, la tête du Minotaure de face, ses cornes en croissant et le creux du front dessinent le
« M » de Minotor (une arête polie court sur le bord des cornes et le V du front), la légende **MINT’OR** en capitales de Cinzel et un
grènetis ; **le revers**, le labyrinthe carré de Cnossos (le classique à sept circuits, tous ses demi-tours sur l'axe, l'entrée en haut)
dans un carré creux, et **en son cœur une bougie qui monte** (creuse, comme les chandeliers de l'appli quand ça monte) ; **la tranche
striée**. Jamais un montant, jamais de vert ni de rouge ; ni reflet holographique ni irisé, ni « or liquide », ni son. **Aucun identifiant
d'avant ne change** : `psI('drachme')`, `psMintSVG`, `psMintDefs`, `#ps-mintor`, `psDeltaVisuel`, `ps3Delta`, `ps3PieceDelta`, la clé
`'delta'` des portraits ; `PS_MINT_M` reste tel quel (le monogramme de la malle d'Hermès, `ps3Motif`).

### L'icône (`pass.js` : `PS_MINT`, `psMintTete`, `psMintLettres`, `psMintCorps`, `psMintCorpsP`, `psMintDefs`, `psMintSVG`)

- **Les tracés, sur la grille de 64 de la pièce** (`PS_MINT`) : la tête (`g`, la moitié gauche en courbes de Bézier depuis le creux du
  front `v` — la corne qui monte et se recourbe, la joue, le mufle — ; la droite en miroir, `psMintTete`), l'oreille, l'œil (en amande,
  l'angle du regard sévère), le sourcil, le naseau, le mufle, les anneaux des cornes, les mèches du front, l'arête polie ; le centre du
  coin `c` (32,4 ; 31,7 : frappé un peu de côté), le grènetis `gr`, la légende (`lg`, `lh`). **La légende en Cinzel 900 sans charger de
  police** : les contours des sept lettres tirés de la police (fontTools, capitale = 100, `PS_MINT.gl`), posés sur l'arc du bas, debout,
  le pied vers le bord (`psMintLettres` : le tracé, la place, l'angle) — la même pour le SVG et les canevas.
- **Deux symboles** dans `#ps-mint-defs` : **`#ps-mintor`, la pièce entière** (le flan martelé et son arête de lumière, le champ du coin, le
  grènetis et la légende en relief, la tête en or et son contour de patine, l'ombre portée, l'arête polie du « M ») et **`#ps-mintor-p`,
  la petite** (14 à 24 px : le disque d'or, un liseré sombre, la lumière sur le bord, **la silhouette de la tête cornue** en patine sombre
  — lisible d'un coup d'œil, vue de 14 à 24 px sur le noir, le gris d'une carte, le clair et le blanc, en simple et double densité).
  `psI('drachme')` pose les deux (`use.ps-mint-p`, `use.ps-mint-g`) ; **la feuille de style choisit** (`pass.css`) : la petite partout,
  la grande dans `.ps-ap-dr` (les aperçus de 44 à 64 px : la piste avant le portrait 3D, les messages). `psMintSVG(true, w)` : une image
  autonome, la petite sous 32 px. Chaque forme dit sa couleur (le trait et le remplissage hérités de `.cmx svg` n'y entrent pas).
- **Les couleurs** : l'or seulement (le flan `#FFF2C4` → `#5A3A0A`, le relief `#FFF8DC` → `#A36F1E`, la patine `#3A2306`) ; le mode clair ne
  change rien (l'icône garde ses couleurs, le liseré sombre la détache du blanc).

### La pièce en volume (`pass-3d.js` : `PS3_MINT`, `ps3MintFace`, `ps3MintCartes`, `ps3MintGeo`, `ps3MintTex`, `ps3MintEnv`, `ps3PieceDelta`)

- **Le relief de chaque face** (`ps3MintFace`) : les mêmes tracés dessinés en masques sur un canevas (1 024 px, ou 512), puis **la
  distance de chaque point au bord de sa forme** (`ps3MintDist` : Felzenszwalb et Huttenlocher, exacte, sur le seul rectangle de la forme)
  fait le modelé — une corne ronde, un front et un mufle bombés (adoucis par un flou : la distance seule faisait une arête vive au milieu
  du visage), des lettres biseautées, des perles rondes, les yeux, les naseaux, le pli du mufle et les anneaux creusés ; au revers, le
  carré creux, les murs ronds du labyrinthe (`ps3MintLaby`), la bougie et ses mèches ; partout, le bourrelet du coin, une ondulation douce
  du flan (des sinus) et vingt-quatre coups de marteau (de petites cuvettes lisses, un hasard fixe).
- **Du relief aux cartes** (`ps3MintCartes`) : **la couleur** (l'or, plus clair sur les sommets polis, la patine brune dans les creux et
  autour des reliefs), **l'ORM** (l'occlusion, la rugosité — polie au sommet, mate dans les creux —, le métal — la patine n'en est pas),
  **la carte de normales du détail** (ce que la géométrie ne porte pas) et le relief large réduit à 256 × 256 (`hm`). La tranche
  (`ps3MintTranche`) : 256 cannelures fines un peu inégales, la patine au fond de chacune.
- **La géométrie** (`ps3MintGeo`) : pour chaque angle, un profil continu — l'avers du centre au bord (bombé, **soulevé par le relief
  large** : un vrai relief, pas seulement des normales), la tranche (un arrondi un peu écrasé, son épaisseur et son renflement varient
  autour), le revers ; le flan irrégulier (`ps3MintR`, celui de l'icône un peu plus marqué) ; les normales calculées sur le profil entier
  (rien ne casse d'une matière à l'autre) ; trois groupes et trois matières (l'avers, la tranche, le revers). 320 × 237 sommets (160 × 107
  en léger). L'avers regarde +z, rayon 1 environ, 0,18 d'épaisseur au centre, comme l'ancienne.
- **Le studio de la pièce** (`ps3MintEnv`, posé en `envMap` sur ses trois matières) : de grandes boîtes à lumière chaudes (en haut, des
  deux côtés, devant), un contre-jour froid — celui des coffres (`ps3EnvCoffre`) laissait sa face dans le noir de trois quarts.
- **`ps3PieceDelta(o)`** → `{g, tex}` comme avant ; `o.leger` : les textures de 512 (celles de 1 024 si elles sont déjà là) et la géométrie
  légère — **conseillé pour plusieurs pièces à la fois** (la corne d'abondance de Ploutos) ; d'office en rendu logiciel (sauf
  `JD_PS3_PLEIN`). `ps3Delta(N, revers)` : la couleur d'une face (une texture neuve, comme avant) ; `ps3Cannelure()` : la tranche en
  normales.
- **Dessinée une fois par visite** : les canevas et la géométrie gardés dans `PS3_MINT` ; les textures jetées avec la scène se renvoient
  seules à la carte graphique à la suivante. Le coût : sur la machine des tests (sans carte graphique, chargée), les deux faces de 1 024 px en 1,6 s environ (les masques
  0,15 s, les distances 0,15 s, les flous 0,6 s, les cartes 0,4 s), la géométrie 0,05 s ; quatre fois moins en 512. Il se paie d'ordinaire
  au portrait de la piste (un moment libre, onglet Coffres), sinon à l'ouverture d'un doublon.

### Où elle paraît

- **L'icône** : la plaque, le pupitre, la capsule de la barre de la Communauté, les pastilles de prix (coffres, Néo-Agora, marché), les
  tâches, le Grand Livre, les messages, les clés.
- **Le portrait 3D** (`psDeltaVisuel`, la piste) : plus grand (98 × 82 et 78 × 65 ; 82 × 68 et 66 × 55 au téléphone). **Sa clé est neuve**
  (`ps3PortraitCle(t)` : `'delta'` → `PS3_PIECE_CLE` = `mintor2`, soit `ps3-portrait-v3-mintor2`) : l'ancien portrait gardé en
  `sessionStorage` n'est plus relu. `PS3_PORTRAITS` et `PS3_PORTRAIT_CLE` n'ont pas changé : le chantier des coffres, fait en même temps,
  passe la seconde à `v4`, et deux lignes voisines changées des deux côtés se heurtent à la fusion (essayé : git les met en conflit).
- **Le doublon** (note `communaute-pass-ouverture`) : `ps3PieceDelta({leger})`, la pièce plus grande (0,44 au lieu de 0,34, son centre à
  0,47 : elle se pose sur le socle), qui finit de trois quarts (tournée de 0,3 rad, penchée de 0,07) : la tranche et la lumière.
- **Ce qui ne la dessine pas** : l'image de la carte de trader (`psCarteImage`) et le bilan de saison n'ont pas de pièce.

### Tests et livrables (9 novembre 2026)

- **Les tests** (1440 900 et 390 844) : `geoo` (320 × 599), `sfeed` (sans erreur), `passcos` 56 sur 56 (« la pièce des Mint’or : un seul
  symbole frappé (#ps-mintor), sans trait hérité » vaut toujours : la petite est un second symbole), `passart` 67 sur 67, `pass` 298 sur 298
  et 297 sur 297, `passpro` 61 sur 61 et 64 sur 64, `minotorpass` 91 sur 91 et 90 sur 90, `passmarche` 114 sur 114 aux deux
  tailles, `coffreouv` 169 sur 169 aux deux tailles (le doublon : la pièce plus grande ne fait pas d'aplat d'or — moins de 6 % de l'écran
  dans les ors de la marque). **Adapté** : `pass.mjs` lisait les portraits sous `PS3_PORTRAIT_CLE + t` ; il lit `ps3PortraitCle(t)` (cinq
  portraits gardés) et vérifie en plus que la pièce est sous sa clé neuve (`…mintor2`), jamais sous l'ancienne. Au téléphone, une relance
  sous charge (des captures en même temps) a vu échouer « l'onglet Succès : Tes insignes » (la section lue 0,7 s après l'onglet, pas encore
  là) : rien de la pièce ; seul, il passe.
- **Les livrables** (hors dépôt, dans le dossier de travail de la session) : la pièce en grand (l'avers et le revers de trois quarts et de
  face, 1 600 px), l'icône dessinée en grand, l'icône de 14 à 64 px sur le noir, une carte sombre, le gris clair et le blanc (simple et
  double densité), les captures de l'appli (le haut du Pass, la plaque, le pupitre, les prix des coffres, la Néo-Agora, la piste et son
  portrait 3D, le Grand Livre ; 1 440 et 390 en double densité), le doublon figé (390, double densité : la pièce qui tourne, qui se pose),
  une vidéo H.264 de la pièce qui tourne (960 × 960, 3,6 s, 30 images par seconde, un tour entier, elle boucle).

**Le poids** : `index.html` **+32 Ko** (17 195 078 → 17 227 014 octets : les tracés et la légende de l'icône, la pièce en volume) ; aucune image de
plus (tout est dessiné : les contours de Cinzel sont dans le code).

### À valider avec l'utilisateur

- La tête du Minotaure (les cornes en croissant et le creux du front pour le « M », le regard sévère, les oreilles) ; la petite icône en
  silhouette sombre sur le disque d'or (plutôt qu'une tête d'or sur un champ sombre, trop proche de la pièce refusée).
- La légende MINT’OR en bas (dans l'icône, de 44 à 64 px, elle n'est qu'une texture ; elle se lit sur la 3D).
- Le revers : le labyrinthe carré à sept circuits et la bougie creuse au cœur (plutôt qu'une courbe haussière).
- La matière : les coups de marteau, la patine, le flan irrégulier ; le studio de la pièce (plus clair que celui des coffres).
- La pièce plus grande et de trois quarts à la fin du doublon ; le portrait plus grand sur la piste.

## Le logo de Minotor à la place de la pièce (11 novembre 2026)

Demande de l'utilisateur : **« Pour les Mint'Or, mets le logo de Minotor tout simplement. »** L'icône des Mint’or (à côté de chaque
montant : la plaque de la saison, la Bourse, le marché, les lots, les récompenses…) est désormais **le logo de Minotor, le taureau d'or**
(`#jd-seal`, l'image du sceau du menu). `psMintDefs` pose dans les deux symboles `#ps-mintor` et `#ps-mintor-p` un `<use href="#jd-seal">`
(`psMintLogo`) ; l'image seule (`psMintSVG(true)`, hors de la page) reprend l'image du sceau (`psMintLogoSrc`), sinon la tête dessinée en
secours. Les identifiants ne changent pas (`psI('drachme')`, `psDeltaVisuel`…). **La pièce en volume des ouvertures de coffre**
(`pass-3d.js`, `ps3MintFace`, `ps3PieceDelta`) **n'a pas changé** : à proposer à l'utilisateur s'il la veut aussi au logo. Test : `passcos.mjs`
(« les Mint’or portent le logo de Minotor »).
