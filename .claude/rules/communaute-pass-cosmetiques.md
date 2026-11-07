---
paths:
  - "outils/communaute/pass-cosmetiques.*"
  - "outils/communaute/pass-carte.js"
  - "outils/tests/passcos.mjs"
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

## Les bannières : de vraies œuvres en large (`PS_BAN`, `psBanFond`, `psCosStyle`)

- `PS_BAN[id]` = `art` (`/pass-art/cos-b-<id>.webp`, 1 200 × 675 et 600 × 338) et `fx`, `fy` (le point gardé quand elle est rognée), ou
  `deco` (un décor gravé : « Les bougies de Delphes », une colonnade dorique dont les fûts montent et descendent comme des bougies,
  `psBanDecoSVG`). `psCosStyle` écrit `--ps-bg` de chaque bannière (`image-set` : la petite à 1x, la grande à 2x, sur l'onyx) : **la carte,
  l'en-tête du profil (`.sph-ban`, `.cm-ig-h.ps-ban`), le podium du Classement, les aperçus** la prennent d'eux-mêmes. Le taureau en
  filigrane (`psBanX`) ne se pose plus sur une bannière qui a son œuvre.
- **Les quatorze d'avant** : Nuit sur le Nasdaq (Séléné et Endymion), Ardoise du desk (le compte d'une caravane, tablette cunéiforme),
  Crète 3000 (un larnax minoen), Marbre du parquet (les Muses et les Sirènes), Pré-marché sur l'Égée (un navire géométrique), Égée de
  liquidité (une Néréide sur un Triton), Labyrinthe du carnet (un labyrinthe dessiné en micrographie : le texte fait les murs), Méandre de
  néon (les méandres d'un cratère géométrique), Éos (le camée de l'Aurore), Comptoir de Tyr (le cortège de chars d'Amathonte), Feuille d'or
  de Midas (un diadème d'or), Minotaure haussier (Thésée et le Minotaure, Taléidès), Olympe orbital (le Conseil des dieux, Zoboli).
- **Dix de plus** : Le relevé des Egibi (les banquiers de Babylone), Colonnes de Poséidonia (Piranèse) (Mortel) ; La balance du marchand
  (la pesée des marchandises, Taléidès), Le char de Mycènes (Héroïque) ; Course des quadriges (le décadrachme de Syracuse), Le fil d'Ariane
  (Titan) ; L'attelage d'or, Le nœud d'Héraclès (Olympien) ; Le griffon, gardien de l'or (Divin) ; Triomphe de Dionysos (Primordial).

## La carte de trader au niveau des cartes du Codex (`psCarteHTML` → `.ps-tc.ps-tc2`)

- **L'œuvre de la bannière en haut** (`.ps-tc-art`, 16:9 de la largeur, 64 % de la hauteur au plus), **qui s'enfonce dans l'onyx** (un voile
  du haut — pour la saison et la marque — puis du bas) ; **le texte sur l'onyx** `#080706` (la carte reste une matière sombre en clair).
- **Le cadre de la carte selon la rareté la plus haute de ce qu'on porte** (`psCarteRang(eq)` : les objets de départ ne comptent pas ;
  `data-r`, `.r1` → `.r6`) : le fer et deux sillons, le bronze et sa grecque, l'argent, l'or et ses rosettes, l'or ciselé et ses perles,
  la grecque d'or sur l'émail noir — **en neuf parts** (`psTcCadreSVG(r)`, 96 × 96, `border-image` de `.ps-tc-fr`, 22 px ; 17 au téléphone ;
  la grecque se recale le long des bords, `round`) ; **le cabochon de la rareté** au milieu du bas (`.ps-tc-gem`) et, pour le Primordial,
  **la palmette** au milieu du haut (`.ps-tc-pal`) — `psTcOrnHTML`.
- « Saison 1 » en Cinzel en haut à gauche (`.ps-tc-sa`), la marque en haut à droite ; l'avatar (96 px, 78 au téléphone) dans son anneau ;
  le pseudo (sa typographie), le titre, la ligue, l'alpha, les quatre chiffres, **les insignes en médailles frappées avec leur titre et leur
  période** (`psTcInsHTML`, une colonne par insigne), la citation.
- **Les insignes** (`psInsMiniHTML`, `psInsMedHTML` de pass.js) : une médaille (`psInsMedSVG(métal)` : le métal frappé, son grènetis, le champ
  d'onyx, son filet ; `.ps-im-<métal>`, `--ps-im`) et le symbole à la couleur du métal ; le métal (`psInsMetal`) : l'or pour une première
  place, l'argent pour le podium, le bronze pour le top 10 ; la relique, celui de sa ligue (bronze, argent, or, orichalque, adamant, or2) ;
  un insigne des mythes, selon sa rareté. Partout où ils paraissent (la carte, Ma carte, Tes insignes, le Classement, le profil).

## La carte en image (`psCarteImage`, 1 080 × 1 350)

La même composition : l'œuvre en haut et son voile, le cadre en neuf parts (`psCvCadre`), le cabochon et la palmette (`psTcOrnSVG`), « SAISON
1 » et MINOTOR en Cinzel, l'anneau du cadre porté puis la photo (la pièce, la médaille : `psCvAvatar`) par-dessus, le niveau, le pseudo dans
sa typographie, le titre et son point, la ligue, l'alpha, les chiffres sous un filet, les insignes (leur médaille et leur symbole), la
citation, « minotortrading.com ». Les images sont du même site (`/pass-art/`, `data:`) : le canevas n'est jamais souillé.

## « Ma carte » et le Trésor : de grands aperçus

Chaque rangée de « Ma carte » (`.psc-op`, 136 px ; 118 au téléphone) : un cadre ou un avatar sur une photo de 80 px (72), une bannière en
120 × 68, une ambiance de même, une typographie, un titre, une citation sur l'onyx ; sous l'aperçu, **un filet de la couleur de sa rareté**
(en plus de son point). Le Trésor et la Néo-Agora : le cadre et l'avatar à 68 px, la bannière en 124 × 70.

## Les images (`pass-art.py`, `pass-art-oeuvres.json`)

- Deux ajouts au script : **`format: "avatar"`** (320 × 320 et 112 × 112) et **`inv`** (une gravure, un dessin à l'encre, un vase à figures
  noires vu de près : le trait sombre devient l'or, le papier le noir). Mes entrées sont **en tête du tableau, préfixées `cos-`** ; leurs
  `cartes` sont `cos:<objet>` (au registre court `PSA_R` : `cos:a-…`, `L:cos:b-…` pour une bannière, lus par `psCosOeuvre`). `passart.mjs` ne
  les prend pas pour des cartes du Codex (il vérifie qu'elles nomment un objet du Pass).
- **Le Met seulement** (Open Access, `isPublicDomain` vérifié par le script), un titre honnête en français (ce que le musée montre) :
  2021.40.80 (Athènes : Athéna, la chouette), 67.265.31 (Persée de Macédoine : un aigle), 05.44.295 (Syracuse, Euainétos : la nymphe ; le
  quadrige), 2021.40.81 (Philippe II : Zeus), 2021.40.75 (statère d'or : Athéna, Niké), 05.44.430 (Lysimaque : Alexandre), 74.51.3397b
  (gorgonéion d'or), 67.265.30 (Démétrios Poliorcète), 26.59.2 (Lydie, Crésus), 76.12.7 (le peintre de Pan : le Minotaure) ; 47.100.4a, b
  (Séléné et Endymion), 66.245.10 (le compte d'une caravane), 1996.521a, b (larnax minoen), 10.104 (Muses et Sirènes), 34.11.2 (cratère
  géométrique : le navire, les méandres), 1993.11.2 (Néréide et Triton), 2014.96(12) (labyrinthe micrographique), 10.132.2 (camée de
  l'Aurore), 74.51.2453 (sarcophage d'Amathonte), 06.1217.1 (diadème en fronton), 47.11.5 (Taléidès : Thésée et le Minotaure, la pesée),
  2002.540.1 (Zoboli), 79.7.21 (les Egibi), 45.31 (Piranèse, Paestum), 90.12a, b (Thésée et Ariane), 55.11.5 (le triomphe de Dionysos),
  74.51.966 (cratère mycénien), 07.286.84 (cratère des Satyres laineux), 58.11.5 (le nœud d'Héraclès), 24.97.13 (le griffon).
- **Le poids** : `pass-art/` +3,8 Mo (35 images, 70 fichiers ; une bannière de 50 à 190 Ko, un petit avatar de 2 à 4 Ko), chargées à
  l'écran seulement ; `index.html` +67 Ko (du code : `pass-cosmetiques.js`, `pass-cosmetiques.css`, leurs jumelles du clair).

## L'économie et les sauvegardes : rien ne change

Aucun identifiant ancien renommé ni retiré (le test les liste, avec leur genre et leur rareté) ; la piste de la saison inchangée ; **les
nouveaux objets** (12 cadres, 10 bannières, 12 avatars, 5 titres, 4 citations ; sur les six raretés) ne sont ni de départ ni de la piste :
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

## À valider avec l'utilisateur

- Les dessins des cadres et leurs noms nouveaux ; la bande à un dixième du diamètre ; le cristal taillé de « Verre holographique » (le nom
  reste, sans reflet).
- Les douze avatars d'avant en médailles guillochées (plutôt que des pièces : leur symbole n'est pas une œuvre sûre) ; les pièces choisies.
- Les bannières choisies (les tablettes cunéiformes de comptes pour l'Ardoise et les Egibi, Piranèse pour Poséidonia, le labyrinthe en
  micrographie) ; « Les bougies de Delphes » en décor gravé.
- La carte : l'œuvre en haut, le cadre selon l'objet le plus rare porté, « SAISON 1 » en Cinzel ; les insignes en métal selon la place.
