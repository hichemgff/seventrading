---
paths:
  - "outils/communaute/pass-cosmetiques.*"
  - "outils/communaute/pass-carte.js"
  - "outils/tests/passcos.mjs"
  - "outils/communaute/pass-admin-tout.*"
---
# Le Minotor Pass : les objets qu'on porte, dessinés (7 novembre 2026)

Demande de l'utilisateur, au téléphone, après la direction artistique du Pass (note `communaute-pass-art`) : « Faudra aussi refaire et
rajouter tout ce qui est cadre, avatar, bannière, etc. Tout ce qu'on peut avoir pour améliorer sa carte. » (avant : « ça fait très
amateur », « je veux un vrai effet wow »). Puis, capture de « Ma carte » à l'appui : « Je te parle de cette partie » — les tuiles des
cadres montraient toutes la même photo au cadre presque invisible ; la bannière « Labyrinthe du carnet » mangeait le texte de la carte ;
les insignes, deux petits ronds. Suite des notes `communaute-pass` à `-6` et `communaute-pass-art` : rien n'y est retiré ; ni reflet
holographique, ni confettis, ni son, ni « or liquide », ni le design « tout trading » ; aucune animation sur une œuvre.

## Le bug des cadres invisibles

Les cadres se dessinaient par une variable `--ps-a` (pass.css). Le Pass à cinq onglets (`pass-plus.css`) a enregistré **`@property --ps-a`
comme un nombre** (l'anneau d'Activité de la piste) : toute valeur d'image y devenait `0`, et chaque cadre disparaissait depuis. **Les
cadres passent par `--ps-cadre`** (pass.css et la feuille de `psCosStyle`) ; ne jamais réutiliser `--ps-a` pour autre chose qu'un nombre.
Piège voisin : dans un `background` à plusieurs couches, une couleur seule n'est permise qu'à la dernière (`#060504 padding-box, url()
border-box` est invalide en entier : `linear-gradient(#060504,#060504) padding-box`).

## Les cadres : du métal gravé en SVG (`PS_CAD`, `psCadSVG`, `psCadUrl`)

- **Un anneau par cadre**, un SVG autonome de 100 × 100 : la bande de métal de 41,2 à 49,7, l'ornement entre 43,6 et 47,8 dessiné une fois
  en haut puis tourné (des `<use>`), les arêtes (un liseré clair, des filets sombres), un serti sombre dedans ; il est **posé en fond de la
  bordure de la photo** (`--ps-cadre: url(data:…) 0 0/100% 100%`, la photo le couvre au milieu). **La bordure suit la taille de la photo**
  (`clamp(1.5px, .28em, 14px)` : dans la Communauté, chaque photo a sa police à un tiers de sa taille) : la bande fait environ un dixième
  du diamètre, nette de 18 à 150 px.
- `PS_CAD[id]` = `m` le métal (`PS_METAL` : fer, bronze, argent, or, or2 — les mêmes que les cadres des cartes du Codex — et cuivre, acier,
  orichalque, électrum, ivoire, marbre, ardoise, terre cuite, obsidienne, verre, adamant), `e` l'émail de la bande (`PS_EMAIL` : la nuit,
  l'Égée, l'aurore, la pourpre, le lapis, le noir), `o` l'ornement, `h` le haut, `l` le liseré, `p` des perles. **Du Mortel au
  Primordial, comme les cadres des cartes** : la pierre et le fer, le bronze et la grecque, l'argent, l'or, l'or ciselé, la grecque d'or
  sur l'émail noir. **Chacun garde l'idée de son nom** : Verre holographique (un cristal taillé, sans reflet arc-en-ciel), Ardoise (deux
  sillons), Nyx (des étoiles sur l'émail de la nuit), Acier d'Héphaïstos (des rivets), Marbre du parquet (des veines, un liseré de bronze),
  Taureau de bronze (la grecque), Égée liquide (la vague courante sur l'émail bleu), Méandre de néon (la grecque d'argent sur le noir), Fil
  d'or optique (un fil d'or qui court sur l'argent), Éos (les rayons sur l'émail de l'aurore), Pourpre de Tyr (des perles d'or sur la
  pourpre), Obsidienne (le verre noir, des filets et des éclats d'or), Labyrinthe quantique (trois allées et leurs murs), Lingot de Mycènes
  (la spirale courante), Cyber-Minotaure (des pistes d'or sur le noir, les cornes en haut), Olympe Exchange (la grecque d'or sur l'émail
  noir, des perles, la palmette).
- **Douze cadres de plus** : Fer de Sparte, Cuivre de Chypre (Mortel) ; Orichalque de l'Atlantide (la torsade), Vase attique (la grecque
  noire sur la terre cuite) (Héroïque) ; Argent du Laurion (des perles), Lapis de Babylone (des rosettes d'or) (Titan) ; Électrum de Crésus
  (les oves), Ivoire de Cnossos (le labrys) (Olympien) ; Caducée d'Hermès (deux serpents, des ailes), Bouclier d'Achille (des zones, des
  perles, des hachures) (Divin) ; Ouroboros des cycles (les écailles, la tête), Adamant des Titans (la taille de diamant) (Primordial).
- **Écrit au premier besoin** (`psCosRegle(k)` : une règle `insertRule` dans `<style id="ps-cos-css">`, la première fois que le cadre
  paraît — `psCadrer`, `psCadrerForce`) ; les adresses `data:` compactes (`psSvgUri` : guillemets simples, seuls `# < > % { }` encodés).
  Les anciens dégradés de `.ps-c-…` (pass.css) ne servent plus que d'attente.

## Les avatars : des pièces et des têtes antiques, ou des médailles guillochées (`PS_AV`, `psAvGlyphe`, `psCosDefs`)

- **Douze pièces et têtes du Met** (`PS_AV[id].art`, `/pass-art/cos-a-<id>.webp` : 320 × 320 et 112 × 112, quelques Ko, `srcset`) :
  Chouette d'Athènes, Aigle de Macédoine (Mortel) ; Aréthuse de Syracuse, Zeus de Philippe (Héroïque) ; Athéna du Laurion, Niké d'Alexandre
  (Titan) ; Alexandre aux cornes d'Ammon, Gorgone d'or (Olympien) ; Athéna casquée d'or, Démétrios aux cornes de taureau (Divin) ; Lion et
  taureau de Crésus, Minotaure du peintre de Pan (Primordial).
- **Les douze d'avant deviennent des médailles guillochées** (comme les cartes du Codex sans œuvre) : l'onyx, le guillochis d'or, un
  grènetis, **leur symbole en or gravé** (le même `jdSF`), le taureau de Minotor pour « Taureau de Minotor », le Cyber-Minotaure sur sa grille
  d'or. Les définitions une fois dans la page (`#ps-cos-defs` : `ps-cos-onyx`, `ps-cos-or`, `ps-cos-guil`, `ps-cos-grain`, `ps-cos-grille`).
- `psAvatarForce` pose `ps-avt-a` (une pièce) ou `ps-avt-d` (une médaille) ; le fond de l'avatar est l'onyx `#060504` (les `--av-bg` d'avant
  ne servent plus) ; l'avatar porté remplace toujours la photo partout dans la Communauté (rien n'a changé de ce côté).

## Les bannières : des scènes plein cadre (`PS_BAN`, `psBanFond`, `psCosStyle` ; refaites le 8 novembre 2026)

Verdict de l'utilisateur, au téléphone, devant les 24 bannières du 7 novembre : **« Les bannières sont dégueulasses, faut faire beaucoup
mieux. »** C'étaient des photos d'objets de musée (vases, sarcophages, tablettes, plaques) coupés avec leurs bords (demi-cercles, silhouettes
de vase, fonds gris ou blancs dans les coins, papier jauni), des reliefs surchargés devenus une bouillie sépia en bande étroite ; sur la
carte, un fouillis derrière le pseudo. Puis : **« Fais des bannières trading aussi ! »** (dix de plus, plus bas).

- **La règle** : une bannière est **une scène plein cadre, en largeur, sans aucun bord d'objet** — un paysage, une mer, un ciel, une
  architecture, une perspective, une scène peinte ou gravée — tirée d'un vrai tableau, d'une estampe ou d'une photographie du domaine
  public, **cadrée de l'intérieur** (jamais la marge du papier, le bord de la plaque, le liseré de la toile ni le cadre doré). Chacune
  **garde l'idée de son nom** ; **la rareté se voit** (Mortel sobre → Primordial grandiose). Identifiants, noms et raretés inchangés.
- `PS_BAN[id]` = `art` (`/pass-art/cos-b-<id>.webp`, 1 200 × 675 et 600 × 338) ou `deco` (les bougies de Delphes), et **`fx`, `fy` : le
  point focal**, que gardent les recadrages (la bande du profil, le podium : `background-position`). `psCosStyle` écrit `--ps-bg`
  (`image-set` : la petite à 1x, la grande à 2x, sur l'onyx : la carte, le podium, les aperçus) et **`--ps-bg-l`** (`psBanFond(id, true)` :
  la grande dès la simple densité) que prend **l'en-tête du profil** (`.sph-ban`, `.cm-ig-h.ps-ban`) — il fait toute la largeur, la petite y
  était floue. Le taureau en filigrane (`psBanX`) ne se pose pas sur une bannière qui a son œuvre.
- **Le traitement « bannière »** (`format: "banniere"`, `traiter_banniere` de `pass-art.py` ; les autres images gardent le leur) : le
  recadrage reste **dans** l'œuvre (il rétrécit au 16:9 — `ax`, `ay` disent où —, puis une marge de sûreté de 1,5 % de chaque côté,
  `rogne` ; jamais de noir ajouté) ; la luminance (`mix`) étalée entre ses percentiles ; **la clarté** (un contraste local qui sculpte,
  `clarte`, `rayon`), **la netteté fine** (`nettete`), `lisse` (un médian contre la trame d'une toile ou d'un papier) ; **la courbe** : un
  point noir (`noir` : de vrais noirs), le `gamma`, une courbe en S (`s`) ; **le dégradé d'une gravure de luxe** (`STOPS_BAN` : l'onyx, un
  bronze sombre, un or franc au milieu, des lumières champagne — moins de bruns moyens que le duotone des cartes, plus de « vieille photo
  sépia ») ; les bords qui s'apaisent autour du point focal (`vig`) et, au besoin, le bas qui s'enfonce dans le noir (`bas`) ; un grain
  d'argent d'un pixel à la taille finale (`grain`) ; **la qualité webp la plus haute sous 180 Ko** (de `q` jusqu'à 34, `cible`), `doux` (un
  flou d'un demi-pixel) pour une gravure très fouillée.
- **La composition pour le texte** : le sujet dans la moitié haute de l'œuvre — la carte de trader et l'image partagée en montrent le haut,
  l'avatar, le pseudo et les chiffres se posent dessous, sur le fondu.
- **Les 23 œuvres** (le Met d'abord ; Commons seulement en domaine public, vérifié par le script ; numéros d'inventaire) — **Mortel** : Nuit
  sur le Nasdaq (J. C. Dahl, le port de Copenhague au clair de lune, 2019.167.2), Ardoise du desk (Rowlandson et Pugin, la salle des
  souscriptions du Lloyd's, 59.533.1671(29)), Crète 3000 (Rembrandt, l'Enlèvement d'Europe — le taureau qui l'emporte vers la Crète —, Getty
  95.PB.7), Le relevé des Egibi (William Simpson, la tour de Babel restituée, 2023.674), Colonnes de Poséidonia (Piranèse, Paestum, 45.31,
  cadrée dans la plaque) ; **Héroïque** : Marbre du parquet (Church, le Parthénon, 15.30.67), Pré-marché sur l'Égée (Aïvazovski, un navire au
  clair de lune, 1975.280.2), La balance du marchand (la Bourse aux grains de Mark Lane, 59.533.1671(19)), Le char de Mycènes (Cambiaso,
  Apollon conduisant le char du soleil levant, le dessin à la plume en or sur noir, 62.168) ; **Titan** : Égée de liquidité (Church, la mer
  Égée, 02.23), Les bougies de Delphes (le décor gravé), Course des quadriges (Rosa Bonheur, le Marché aux chevaux, 87.25), Le fil d'Ariane
  (Waterhouse, Ariane endormie, le navire de Thésée au loin ; Commons) ; **Olympien** : Labyrinthe du carnet (Piranèse, l’Arc gothique
  des Prisons imaginaires, 37.45.3(30)), Méandre de néon (Thomas Cole, l'Oxbow, 08.228), Éos, l'ouverture (Lairesse, Apollon et l'Aurore,
  43.118), L'attelage d'or (Tiepolo, Apollon et les chevaux du soleil, 1977.1.3), Le nœud d'Héraclès (Ugo da Carpi, Hercule et Antée,
  22.67.80) ; **Divin** : Comptoir de Tyr (Claude Lorrain, les Troyennes incendiant leur flotte, 55.119), Feuille d'or de Midas (Poussin,
  Midas et Bacchus, Alte Pinakothek ; Commons), Le griffon, gardien de l'or (Hollar, un griffon, en or sur noir, 2002.482.9) ; **Primordial** :
  Minotaure haussier (G. F. Watts, le Minotaure, Tate ; Commons), Olympe orbital (John Martin, Josué arrêtant le soleil sur Gabaon,
  1975.131.200), Triomphe de Dionysos (Titien, Bacchus et Ariane, National Gallery ; Commons).
- **Les bougies de Delphes, redessinées** (`psBanDecoSVG`, 1 200 × 675) : la nuit sur le Parnasse, une colonnade dorique dont les fûts
  montent et descendent comme les bougies d'un graphique (une tendance qui monte, des replis), chaque colonne coiffée de sa mèche et de sa
  flamme ; une bougie qui baisse est un fût creux (le métal assombri, un filet d'or), **jamais une couleur** ; le stylobate et sa grecque,
  le reflet dans le marbre poli, quelques étoiles, un grain (`feTurbulence`).
- **Les dix bannières du trading** (8 novembre 2026 ; ni de départ ni de la piste : les coffres, la Néo-Agora — jamais le Primordial —, le
  marché, aux prix de leur rareté) : Le temple de Wall Street (`b-wallstreet`, Mortel : Wall Street en 1848, dessin anonyme, 54.90.6), Le
  péage d'Hermès (`b-douane`, Mortel : la Long Room de la douane de Londres, 59.533.1671(16)), Le quai des Argonautes (`b-greenock`,
  Héroïque : Robert Salmon, la douane de Greenock, 1979.488), L'agora de Londres (`b-royal`, Héroïque : Hollar, le Royal Exchange, l'eau-forte
  en or sur noir, 29.102.128), Le trésor de la Banque (`b-banque`, Titan : le grand hall de la Banque d'Angleterre, 59.533.569), La rotonde
  des agioteurs (`b-rotonde`, Titan : Rowlandson, « The Bank », 59.533.457), Le temple de Brongniart (`b-brongniart`, Olympien : Baldus, la
  Bourse de Paris, 1978.671.9.23), La cour des marchands (`b-beurs`, Olympien : Berckheyde, la cour de la Bourse d'Amsterdam, Amsterdam
  Museum SA 3025 ; Commons), L'heure de Pan (`b-panique`, Divin : Cafferty, Wall Street le 13 octobre 1857, la panique, 54.90.136), La
  première Bourse (`b-oudebeurs`, Primordial : Berckheyde, la Vieille Bourse d'Amsterdam, Boijmans 1043 ; Commons).
- **Écarté en chemin** (à ne pas reprendre) : une gravure qui porte du modelé, inversée (le négatif d'une photo : Claude, Tempesta, les
  Prisons) ; les eaux-fortes trop fouillées pour une petite taille (Callot, Cort, Agostino Veneziano) ; les fonds de papier ou de toile
  clairs (le Paestum de Gérôme, le Liber Studiorum de Turner : la vieille photo) ; un portrait recadré en largeur (Isenbrant, Christus) ;
  le Taureau de Potter (une scène de ferme) ; **Les Taureaux et les Ours de W. H. Beard** (1879) : l'original de 750 px, refusé par Commons
  (429), trop petit de toute façon pour 1 200 px.

## La carte de trader au niveau des cartes du Codex (`psCarteHTML` → `.ps-tc.ps-tc2`)

- **L'œuvre de la bannière en haut** (`.ps-tc-art`, 16:9 de la largeur, 64 % de la hauteur au plus), **qui s'enfonce dans l'onyx** ; **le
  texte sur l'onyx** `#080706` (la carte reste une matière sombre en clair). Depuis le 8 novembre 2026, **la scène se voit** : l'avatar et
  le pseudo descendent (`.ps-tc2>.ps-tc-h` : `clamp(84px, 33%, 150px)`, 25 % avant), le voile ne garde qu'un rien en haut (0,5, pour
  « Saison 1 » et la marque), la scène claire de 16 à 48 %, puis un fondu franc (0,58 à 64 %, 0,9 à 79 %) sous l'avatar et le pseudo ;
  l'image partagée (`psCarteImage`) suit le même voile.
- **Le cadre de la carte selon la rareté la plus haute de ce qu'on porte** (`psCarteRang(eq)` : les objets de départ ne comptent pas ;
  `data-r`, `.r1` → `.r6`) — **refait le 8 novembre 2026 en lunette fine** (vague 4, plus bas : le dessin d'avant, une bande épaisse en
  damier, des coins carrés à rosettes et des perles, est remplacé) ; **le cabochon de la rareté** au milieu du bas (`.ps-tc-gem`) et, pour
  le Primordial, **la palmette** au milieu du haut (`.ps-tc-pal`) — `psTcOrnHTML`.
- « Saison 1 » en Cinzel en haut à gauche (`.ps-tc-sa`), la marque en haut à droite ; l'avatar (96 px, 78 au téléphone) dans son anneau ;
  le pseudo (sa typographie), le titre, la ligue, l'alpha, les quatre chiffres, **les insignes en médailles frappées avec leur titre et leur
  période** (`psTcInsHTML`, une colonne par insigne), la citation.
- **Les insignes** (`psInsMiniHTML`, `psInsMedHTML` de pass.js) : une médaille (`psInsMedSVG(métal)` : le métal frappé, son grènetis, le champ
  d'onyx, son filet ; `.ps-im-<métal>`, `--ps-im`) et le symbole à la couleur du métal ; le métal (`psInsMetal`) : l'or pour une première
  place, l'argent pour le podium, le bronze pour le top 10 ; la relique, celui de sa ligue (bronze, argent, or, orichalque, adamant, or2) ;
  un insigne des mythes, selon sa rareté. Partout où ils paraissent (la carte, Ma carte, Tes insignes, le Classement, le profil).

## La carte en image (`psCarteImage`, 1 080 × 1 350)

La même composition (depuis la vague 4 : la carte aux coins arrondis posée dans son écrin, plus bas) : l'œuvre en haut et son voile, le
cadre en neuf parts (`psCvCadre` : la bande étirée, la grecque répétée), le cabochon et la palmette (`psTcGemSVG(r, true)`, `psTcPalSVG(true)`), « SAISON
1 » et MINOTOR en Cinzel, l'anneau du cadre porté puis la photo (la pièce, la médaille : `psCvAvatar`) par-dessus, le niveau, le pseudo dans
sa typographie, le titre et son point, la ligue, l'alpha, les chiffres sous un filet, les insignes (leur médaille et leur symbole), la
citation, « minotortrading.com ». Les images sont du même site (`/pass-art/`, `data:`) : le canevas n'est jamais souillé.

## « Ma carte » et le Trésor : de grands aperçus

Chaque rangée de « Ma carte » (`.psc-op`, 136 px ; 118 au téléphone) : un cadre ou un avatar sur une photo de 80 px (72), une bannière en
120 × 68, une ambiance de même (retirée le 8 novembre 2026, plus bas), une typographie, un titre, une citation sur l'onyx ; sous l'aperçu, **un filet de la couleur de sa rareté**
(en plus de son point). Le Trésor et la Néo-Agora : le cadre et l'avatar à 68 px, la bannière en 124 × 70.

## Les images (`pass-art.py`, `pass-art-oeuvres.json`)

- Deux ajouts au script : **`format: "avatar"`** (320 × 320 et 112 × 112) et **`inv`** (une gravure, un dessin à l'encre, un vase à figures
  noires vu de près : le trait sombre devient l'or, le papier le noir). Mes entrées sont **en tête du tableau, préfixées `cos-`** ; leurs
  `cartes` sont `cos:<objet>` (au registre court `PSA_R` : `cos:a-…`, `L:cos:b-…` pour une bannière, lus par `psCosOeuvre`). `passart.mjs` ne
  les prend pas pour des cartes du Codex (il vérifie qu'elles nomment un objet du Pass).
- **Les avatars : le Met seulement** (Open Access, `isPublicDomain` vérifié par le script), un titre honnête en français (ce que le musée
  montre) : 2021.40.80 (Athènes : Athéna, la chouette), 67.265.31 (Persée de Macédoine : un aigle), 05.44.295 (Syracuse, Euainétos : la
  nymphe), 2021.40.81 (Philippe II : Zeus), 2021.40.75 (statère d'or : Athéna, Niké), 05.44.430 (Lysimaque : Alexandre), 74.51.3397b
  (gorgonéion d'or), 67.265.30 (Démétrios Poliorcète), 26.59.2 (Lydie, Crésus), 76.12.7 (le peintre de Pan : le Minotaure). **Les
  bannières** (8 novembre 2026) : le Met d'abord, et six tableaux de Commons en domaine public, vérifié par le script (Getty, Alte
  Pinakothek, Tate, National Gallery, Amsterdam Museum, Boijmans, une collection particulière ; `musee`, `court`, `numero` écrits dans
  l'entrée) — la liste plus haut. Les œuvres de bannière d'avant (sarcophages, tablettes, vases, camée, diadèmes, Zoboli) ont quitté
  `pass-art-oeuvres.json` et `pass-art/`.
- **Le cache** : les bannières refaites gardent leur nom de fichier ; `psaUrl` leur donne `?v=` de **`PSA_VB`** (« 2 ») au lieu de `PSA_V`
  (les autres œuvres ne se rechargent pas) — à augmenter si on les refait encore (`Cache-Control` d'un mois sur `/pass-art/*.webp`).
- **Le poids** : `pass-art/` +3,3 Mo le 8 novembre 2026 (les 33 œuvres de bannière : 6,79 Mo, 66 fichiers ; une grande de 140 à 180 Ko,
  une petite de 20 à 70 Ko ; 3,48 Mo avant pour 23), chargées à l'écran seulement ; `index.html` +8 Ko (16 915 112 → 16 922 946 octets : les dix objets, `PS_BAN`, le décor
  des bougies redessiné). Avant : +3,8 Mo et +67 Ko (les objets dessinés du 7 novembre).

## L'économie et les sauvegardes : rien ne change

Aucun identifiant ancien renommé ni retiré (le test les liste, avec leur genre et leur rareté) ; la piste de la saison inchangée ; **les
nouveaux objets** (12 cadres, 10 bannières — et 10 du trading le 8 novembre 2026 —, 12 avatars, 5 titres, 4 citations ; sur les six raretés) ne sont ni de départ ni de la piste :
ils entrent d'eux-mêmes dans les coffres (`psCoffrePool`, les chances par rareté inchangées — celles par objet baissent un peu), la vitrine
de la Néo-Agora (jamais un Primordial) et le marché des traders (`psmEchangeable`), aux prix de leur rareté (`PS_RARE`). **Aucune règle
Firestore** : `public/{uid}` ne limite pas ses champs, et l'objet d'une annonce du marché (`o`, 40 caractères au plus) les accepte ;
`psLirePublic` relit ce qu'un autre porte.

## Tests

`passcos.mjs` (1440 900, 390 844 ; `JD_CLAIR=1` ; `JD_DPR=2`) : le registre des images (licence, musée, numéro, lien ; rien au-delà de
190 Ko ; un petit avatar de quelques Ko) ; aucun identifiant d'avant perdu, la piste inchangée, au moins dix cadres, bannières et avatars
de plus sur les six raretés, dans les coffres et au marché, les chances et les prix inchangés, `psLirePublic` ; chaque cadre son SVG valide,
posé sur une photo de 24 et de 150 px, sa bande pleine à 24 px et des teintes distinctes ; chaque avatar et chaque bannière son image
(chargée, ses deux tailles) ou sa médaille, son décor ; « Ma carte » (de grands aperçus, l'anneau de chaque cadre), la carte (le cadre de la
rareté, la palmette, le cabochon, l'œuvre en haut, la pièce dans son anneau, les insignes en médailles, rien ne bouge) ; la carte en image ;
le Fil (chaque photo encadrée son anneau) ; rien de natif, aucun title, rien ne déborde, aucune erreur. `pass.mjs` compte 24 avatars.
Le 8 novembre 2026 (les bannières refaites, dix de plus) : `passcos`, `passart`, `JD_SANS3D=1 pass`, `sphere`, `geoo`, `sfeed` en 1440 900
et 390 844, `passcos` aussi en `JD_CLAIR=1` ; les bannières vues dans leur contexte (la carte, l'image partagée, l'en-tête du profil, la
rangée de « Ma carte », le Trésor) au téléphone en `JD_DPR=2` et à 1440. Pour en refaire une : un essai hors du dépôt (le traitement
appelé sur le cache, puis la carte simulée, la bande 5:1 du profil et la tuile 120 × 68 côte à côte) évite de régénérer pour rien.

## À valider avec l'utilisateur

- Les dessins des cadres et leurs noms nouveaux ; la bande à un dixième du diamètre ; le cristal taillé de « Verre holographique » (le nom
  reste, sans reflet).
- Les douze avatars d'avant en médailles guillochées (plutôt que des pièces : leur symbole n'est pas une œuvre sûre) ; les pièces choisies.
- **Les bannières refaites (8 novembre 2026)** : les 23 œuvres et leurs recadrages ; quelques lectures libres du nom à confirmer — Crète
  3000 (Europe enlevée vers la Crète, Rembrandt), Le relevé des Egibi (Babel restituée : Babylone, pas un relevé), Course des quadriges (le
  Marché aux chevaux : des chevaux lancés, pas un cirque — les gravures de cirque du Met sont trop fouillées en petit), Le nœud d'Héraclès
  (Hercule et Antée, une lutte, pas le nœud), Olympe orbital (le Josué de John Martin : une cité céleste dans l'orage, pas l'Olympe nommé),
  Minotaure haussier (le Minotaure de Watts, de dos, qui guette la mer) ; Pré-marché sur l'Égée et Nuit sur le Nasdaq, deux nuits de
  lune (un navire, un port) ; « Les bougies de Delphes » redessinées en colonnade-graphique ; la carte où la scène se voit davantage.
- **Les dix bannières du trading** : leurs noms (Le temple de Wall Street, Le péage d'Hermès, Le quai des Argonautes, L'agora de Londres,
  Le trésor de la Banque, La rotonde des agioteurs, Le temple de Brongniart, La cour des marchands, L'heure de Pan, La première Bourse) et
  leurs raretés ; toutes des Bourses, des banques, des douanes et des quais anciens (pas de photo du parquet du NYSE : Commons répondait
  429 ; pas de graphique dessiné en plus des bougies de Delphes).
- La carte : l'œuvre en haut, le cadre selon l'objet le plus rare porté, « SAISON 1 » en Cinzel ; les insignes en métal selon la place.

## La tête de la carte sur une scène claire (8 novembre 2026)
Les bannières du trading en plein jour (la Bourse d'Amsterdam, Brongniart, Wall Street) mangeaient « Saison 1 » et la marque : le voile
du haut de `.ps-tc-art::after` est plus dense (0,82 → 0,5 à 9 % → 0 à 21 %), le texte seul a une ombre portée (`.ps-tc-sa`, `.ps-tc-m` et son
sceau) ; l'image partagée (`psCarteImage`) reprend le même voile et une ombre sur « SAISON » et « MINOTOR ».

## Les admins : tout le Pass débloqué, sans rien écrire (8 novembre 2026)
Pour hichemgff@gmail.com et eyniss.bouzned@gmail.com seulement (`pass-admin-tout.js`, préfixe `pat`, après les autres modules du
Pass) : chaque objet de `PS_OBJ` possédé et portable (le Trésor, « Ma carte », l'aperçu, la carte), le Codex complet, tous les insignes,
chaque chapitre du fil de la saison, et « Admin · tout débloqué » dans le pupitre — **à l'affichage seulement** : `P.inv` est servi par un
Proxy le temps d'un dessin, tout ce qui donne, compte ou vend repasse au réel, seul ce que l'admin porte (`P.eq`) s'écrit et se publie.
**Pour qui touche ce fichier ou `pass-carte.js`** : une nouvelle fonction qui dessine la possession (un `P.inv[id]`, `psPossede`, `pcdA`)
s'ajoute à la liste `patEnvVue` ; une nouvelle fonction qui donne, compte ou vend, à `patEnvReel` ; le lien « Vendre » d'une vignette et
le bouton « Vendre à la Néo-Agora » de l'aperçu sont retirés par motif (`psVendreClic('…')`, `id="psc-ap-ven…"`) : les garder ainsi.
Voir la note `admin`, « Les deux admins ont accès à tout ». Test : `admintout.mjs`.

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
- La pièce : le « M » aux cornes (plutôt que le sceau du taureau, illisible à 14 px) ; la tranche cannelée.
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
