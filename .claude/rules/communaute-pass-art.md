---
paths:
  - "outils/communaute/pass-art*"
  - "outils/communaute/pass-3d.js"
  - "pass-art/**"
  - "outils/tests/passart.mjs"
---
# Le Minotor Pass : la direction artistique — les œuvres, les cadres, la police gravée, les coffres 3D (7 novembre 2026)

Demande de l'utilisateur, au téléphone : « il faut drastiquement améliorer les graphismes… ça fait très amateur », puis « Lance
tout ! » et « fais-moi quelque chose d'exceptionnel, je veux un vrai effet wow » (Zeus en éclair dans un rond gris, le Cyclope en œil
barré, le coffre aux bords crénelés). Suite des notes `communaute-pass` à `-5` : rien n'y est retiré ; ni reflet holographique, ni
confettis, ni son, ni « or liquide », ni le design « tout trading » (retirés) ne reviennent.

## Le style : l'or de Minotor sur le noir, d'un seul traitement

- **Les œuvres** : de vraies œuvres antiques, **seulement du domaine public** — le Metropolitan Museum (API, `isPublicDomain`, Open
  Access CC0) et Wikimedia Commons (**seulement « Public domain » ou « CC0 »**, vérifié à la source par le script ; photos de Jastrow,
  Bibi Saint-Pol, Daderot, le Getty et le Walters en Open Content). **Une œuvre ne va qu'à la carte que le musée identifie vraiment**
  (son titre, ses étiquettes — `tags` du Met —, l'inscription du vase) ; sans œuvre sûre, rien de faux : la médaille guillochée.
- **Le traitement** (`outils/communaute/pass-art.py`) : un **duotone or sur noir** (le noir d'onyx `#060504`, le bronze, l'or, le
  champagne `#FFF3D4` ; `STOPS`), la lumière de l'œuvre étalée entre ses percentiles, une « clarté » (contraste local) et une netteté
  douces, une courbe en S ; **le fond du musée effacé** (`fond_masque` : le dégradé du fond ajusté par une surface du second degré
  sur le pourtour de la photo entière, la région lisse qui y colle reliée aux bords, les poches fermées, les miettes de l'objet
  retirées ; `fond:"non"` pour une scène à fond perdu, un relief) ; les bords d'une scène qui s'enfoncent dans le noir (`vig`) ;
  un grain d'un pixel (pas de marches dans le webp). **Choisi et tenu** : un seul style, l'or sur le noir (pas de couleurs
  naturelles) — un vase à figures rouges devient des figures d'or sur le noir, un marbre une statue dorée, une pièce d'argent une
  pièce d'or (les Mint'or).
- **Les fichiers** : `pass-art/<nom>.webp` (600 × 800 ; une bannière 1 200 × 675, une saison 1 280 × 540) et `<nom>-p.webp`
  (240 × 320, 600 × 338, 640 × 270), qualité 70, **servis par Vercel à `/pass-art/…`** (le système de fichiers après les routes de
  `/app` ; `vercel.json` : `Cache-Control` d'un mois pour `/pass-art/*.webp` ; `?v=` de `PSA_V` à changer quand une image change),
  **hors d'`index.html`**, chargés quand ils approchent de l'écran (`loading="lazy"`, `srcset` et `sizes`). Le serveur des tests
  (`base.mjs`) les sert aussi.
- **Le registre des sources** : `pass-art/registre.json` (une entrée par image : le musée, le numéro d'objet, le titre et la date de
  la source, la licence, le lien, l'auteur de la photo pour Commons, les cartes illustrées, les fichiers) ; dans la page, le registre
  court `PSA_R` (entre `/*PSA-REGISTRE*/`, écrit par le script : `[fichier, titre, date, musée court, focale x, focale y]`, « L:<carte> »
  ou « L:S:<saison> » pour une bannière). Le choix est dans `outils/communaute/pass-art-oeuvres.json` (une ligne par image : `source`
  met | commons, `oid` et `k` — l'image principale ou une des autres — ou `fichier`, `crop` [x0, y0, x1, y1] en fractions ou
  `"auto"`, `fond`, `vig`, `lo`/`hi`/`gamma`/`clarte`, `fx`/`fy` — le point gardé en vue d'une vignette ronde —, `format`, `cartes`,
  `titre` en français, `date_fr`). **Refaire** : `python3 -I outils/communaute/pass-art.py` (ce qui manque ; `--tout` ; des noms),
  puis `python3 -I outils/comparateur/injecte.py`. Les originaux restent en cache hors du dépôt (`~/.cache/minotor-pass-art` ou
  `PASS_ART_CACHE`). **Commons limite les requêtes** (429) : le script attend (une image toutes les 4 s, des reprises), et une source
  muette laisse l'image d'avant (« ratés (à refaire) »). **Les originaux sont refusés** (429, Retry-After de 600 s : « use thumbnail
  images in sizes listed on https://w.wiki/GHai ») : une image plus étroite que 1 280 px, que l'API rend en original, est prise en
  vignette standard de 960 px, et de 500 px en repli quand l'original de 500 à 960 px est refusé (`commons`, `repli` ; un original
  déjà en cache reste lu, et une image qui n'est pas refaite garde au registre la source d'où elle a été tirée) — c'est ce qui faisait rater la panique de 1907, Hetty Green et la panique de 1873. Une image qu'aucune entrée ne garde est effacée.
- **Les crédits** : la fiche d'une carte dit son œuvre en une ligne discrète (`.psa-cr` : « Œuvre : Tétradrachme d'argent d'Alexandre
  le Grand : Zeus trônant…, 315–308 av. J.-C. · The Met ») ; **Mon profil → Mes données → Crédits** a sa ligne (`.psa-pf-cr`,
  `psaCreditsPoser` après `profilRendre` : « Les œuvres des cartes du Minotor Pass viennent des collections en accès libre du
  Metropolitan Museum of Art (Open Access, CC0) et de Wikimedia Commons (domaine public)… »), sous celle de Lightweight Charts.

## Les cadres selon la rareté (`psaCadre`, `psaAnneau`, en SVG : nets à toutes les tailles)

Une seule feuille de définitions dans la page (`#psa-defs`, `psaSprite`, posée à la première œuvre) : les métaux en dégradés
(`psa-g-fer`, `-bronze`, `-argent`, `-or`, `-or2`), **la grecque** (le méandre) en motifs — un sillon sombre et son arête claire,
gravés dans le métal (`psa-m-<c|l|s>-<t|b|l|r>`), ou l'or sur l'émail noir (`psa-me-…`) —, les cadres en symboles (`psa-c-1…6`
300 × 400, `psa-l-1…6` 640 × 360, `psa-s-4…6` 640 × 270, `psa-o-1…6` l'anneau d'une vignette) et la médaille guillochée
(`psa-guil`). **La rareté se lit d'un coup d'œil** : Mortel le fer et deux sillons, Héroïque le bronze et la grecque, Titan l'argent,
Olympien l'or et ses coins à rosace, Divin l'or ciselé et ses perles, Primordial la grecque d'or sur l'émail noir et sa palmette ;
**le cabochon de la rareté** (sa couleur de `PS_RARE`) serti au milieu de la bande du bas. La bande fait 14 sur 300 (`PSA_B`).
**Aucun reflet holographique, aucune animation** sur une œuvre (le test le vérifie) : la lumière est dans le métal.

## La police gravée

**Cinzel** (Google Fonts, déjà chargée par la page : `#jd-polices`) pour le nom des cartes (l'album, la fiche, « Ce jour »), des
boss (la tuile du jour, l'onglet des quêtes) et des saisons (`.psa-l-t`), l'année d'une médaille ; contre « la police système
partout » d'apple.css par `html.v2 :is(…, #ap#ap#ap#ap#ap)` (comme les typographies du Pass). La police d'Apple partout ailleurs.

## L'entrée unique : `psArtHTML(id, taille)` (`pass-art.js`, préfixe `psa`, état `PSA`)

- `id` : une carte du Codex (« zeus »), `boss:NFP` (ou la carte du monstre), `saison:<nom | S1>`, `quete:<id>` ; `taille` :
  `vignette` (ronde : `v-s` 40 px, `v-g` 68, `v-q` et `v-fm` 46), `mini` (36), `carte` (3:4, l'album), `fiche` (3:4, 250 px au
  plus), `boss` (16:9), `saison` (640 × 270, son nom gravé et « Saison 1 »). **Une chaîne vide si l'id n'existe pas.** Chaque carte du
  Codex a quelque chose : son œuvre, sinon **sa médaille guillochée** (`psaCompo` : un guillochis d'or, le symbole de la carte, son
  année pour un événement, une légende, un film, un livre). Une bannière sans œuvre large prend l'œuvre de la carte posée à droite,
  sur son propre fond flouté et assombri ; une saison sans œuvre, celle du héros de son mythe (`PSA_SAI_ART`).
- **Les enveloppes** (pass-album.js, pass-quetes.js et pass.js ne changent pas) : `pcdMedHTML` (l'album → `carte`, la fiche `xl` →
  `fiche`, `s`/`g` → `vignette` : « Ce jour », le boss du jour, l'ouverture d'un coffre), `pqtQuetesHTML` (le boss en bannière
  `boss:<clé>` par `PSA.ctx`, et la bannière de la saison avant « le fil de la saison »), `pqtQueteHTML` (le héros de la quête à la
  place de l'icône : `quete:<id>`, la première carte de ses étapes qui a son œuvre), `pqtChapitreHTML` (la bannière de la saison en
  tête du chapitre du jour), `pcdFicheHTML` (la ligne de l'œuvre), `pcdCodexHTML` (chaque famille de l'album, l'œuvre de sa carte
  emblème : `PSA_FAM_EMB`), `psPublic` / `psLirePublic` (`vx`), `profilRendre` (les crédits).
- **Pas encore à toi** : l'œuvre dans l'ombre (`grayscale`, sombre), le métal un peu terni, le cadenas et la rareté lisibles.
- **Le mode clair** : l'œuvre et son cadre sont une matière, ils restent sombres (`clair.css` : `.psa` en `color-scheme:dark`) ; le nom
  gravé suit l'apparence.

## La vitrine d'un trader : `psArtVitrineHTML(x, n)`

`x` = un uid (le sien, ou `'moi'` : ses cartes ; un autre : `psDe(uid).vx`) ou des données publiques (`{vx}`, `{pass:{vx}}`) ; `n`
cartes au plus (6 par défaut, 12 au plus), **la plus rare d'abord, une œuvre avant une médaille** (`psaPlusBelles`) ; en petites
cartes (`.psa-vit`, `role=list`, la bulle `data-tip` : le nom et la rareté) ; '' sans rien. **Publié** : `public/{uid}.pass.vx` (six
identifiants du Codex au plus, relus sans doublon ni inconnue, `psaVxLire` ; jamais un montant ; aucune règle Firestore à publier).
L'agent des profils de la Communauté l'appelle s'il existe (`typeof psArtVitrineHTML === 'function'`).

## Les coffres 3D (`pass-3d.js`) : le même modèle, de vraies matières, plus aucun bord en escalier

- **Les matières dessinées une fois** (`ps3Tex`, gardées dans `PS3.tx`, un bruit de valeur `ps3Bruit` et des canevas) : le bois de
  chaque coffre (`ps3TexBois` : quatre planches, leur fil ondé, leurs joints, un nœud — chêne pour Hermès, noyer pour Ploutos, ébène
  pour Midas), l'obsidienne veinée du Minotaure (`ps3TexPierre`), **le cuir des sangles** (`ps3TexCuir` : son grain, ses bords usés,
  une couture à chaque bord — fauve, noir, sang-de-bœuf, noir), le métal martelé (`ps3TexMetal`) ; chacune sa couleur (sRGB) et ses
  données (le relief dans le rouge pour `bumpMap`, la rugosité dans le vert pour `roughnessMap`). `PS3_COF` dit l'essence, les deux
  teintes du bois, le cuir, le métal.
- **Le coffre** (`ps3Coffre`, mêmes pièces animées : `cof`, `piv`, `filet`, `fond`, `fuite`) : le corps de bois aux arêtes arrondies
  (`RoundedBoxGeometry` à 6 segments), **deux sangles de cuir** (à la place des bandes de métal) et leurs filets, les ferrures et les
  montants de métal martelé, **des rivets bombés** (`InstancedMesh` : sur les sangles, la serrure, les montants), le couvercle de
  planches (le fil dans sa longueur) cerclé de cuir, 96 segments ; les cornes d'ivoire vernies du Minotaure (`MeshPhysicalMaterial`,
  `clearcoat`). La vitrine pose ses filets plus doux (0,22 de la couleur de la rareté).
- **La lumière et l'environnement** : la carte graphique garde `RoomEnvironment` en PMREM ; **le rendu logiciel** reçoit un studio
  léger (`ps3EnvLeger` : un cube de six canevas — la boîte à lumière chaude au-dessus, un contre-jour froid, le sol noir — que les
  métaux reflètent sans passes de flou) : plus besoin d'éteindre les métaux (`ps3SansEnv` ne sert plus que sans environnement).
- **L'anticrénelage et la densité de l'écran** : l'ouverture passe par un tampon **multiéchantillonné** (`WebGLMultisampleRenderTarget`,
  4 échantillons, WebGL 2, une carte graphique et `EXT_color_buffer_float` : `PS3.ms`), sinon **un FXAA** dans la passe de sortie
  (`PS3.fxaa`, `PS3.sortie.uniforms.px` recalé par `ps3Cadrer`) — le post-traitement perdait l'anticrénelage du canevas ; la densité
  de l'écran jusqu'à 2 (1,75 avant). La vitrine : le multiéchantillonnage du canevas avec une carte graphique ; **en rendu logiciel,
  dessinée au double et réduite** (`E.ss = 2`, un suréchantillonnage) ; les portraits toujours en double densité. **Le comportement ne
  change pas** (ouvrir, la vitrine qu'on fait tourner, les portraits de la piste, le mouvement réduit).

## Combien de cartes ont leur œuvre

Voir le compte du registre (`node -e` sur `pass-art/registre.json`, ou le test `passart.mjs` qui l'écrit par famille). À la livraison
du 7 novembre 2026 : **57 cartes** ont leur œuvre (et 6 bannières) — Olympiens 13 sur 13 (Arès depuis la suite du
même jour : une tête de Mars, l'Arès des Romains, fragment de relief en marbre du Met, légendée telle quelle), Créatures 25 sur 37 (le Minotaure, Méduse, les Gorgones, l'Hydre, Cerbère, la Chimère, Pégase, le Sphinx, Polyphème,
Typhon, les Sirènes, les Centaures, les Satyres, le lion de Némée, Géryon, les Griffons, puis — suite du même jour — le sanglier
d'Érymanthe et le taureau de Crète portés par Héraclès, Ladon sur l'hydrie du peintre des Hespérides, les oiseaux du Stymphale
(British Museum B 163), le dragon de Colchide — le « Jason » de Turner —, Python et le sanglier de Calydon sur des plaquettes de bronze
de la Renaissance, les juments de Diomède sur un pion d'ivoire de 1150, la biche de Cérynie gravée par Aldegrever ; Scylla — un kylix
d'argent doré du Met, illisible en or sur noir — et Chiron — le reflet du vernis — essayés puis écartés), Héros et mortels 11 sur 50 (Héraclès, Persée,
Thésée, Jason, Achille, Ulysse, Pénélope, Bellérophon, Orphée, Ajax, Laocoon), Autres divinités 9 sur 30 (Perséphone, Hécate, Tyché, Niké,
Pan, Asclépios, puis Triton — un camée de sardonyx —, les Muses — le sarcophage de leur concours avec les Sirènes — et les Charites — un
miroir de bronze doré), Titans 8 sur 21 (Prométhée, Atlas, Éos, puis Cronos et Rhéa — la péliké où elle lui tend la pierre emmaillotée —,
Séléné — le sarcophage d'Endymion —, Léto — son nom inscrit sur un cratère — et Hélios — son nom écrit autour du soleil sur un lécythe à
fond blanc), Divinités primordiales 4 sur 14 (Éros, puis Nyx — sur le lécythe d'Hélios, que le Met nomme — et Héméra et Éther, une même
image : l'eau-forte d'Ottley que le Met titre « la Nuit et ses enfants Aither et Hemera » ; Gaïa, l'emblème, reste en médaille), Lieux 14 sur 32 (Delphes : un trépied de bronze,
l'emblème de l'oracle, légendé tel quel ; puis le Labyrinthe — une pièce d'argent de Cnossos qui le porte avec « ΚΝΩΣΙΩΝ », l'emblème —,
Cnossos — une double hache minoenne —, Éleusis — le grand relief, Triptolème —, Épidaure — un fragment de sa tholos —, le Styx et les
Enfers — les deux rives du Patinir du Prado —, le jardin des Hespérides — l'hydrie —, et des vues anciennes qui nomment le lieu :
l'Acropole — le Parthénon de Church —, Mycènes — la porte des Lions chez Schliemann —, les Colonnes d'Héraclès — le rocher de Gibraltar
vers 1885 —, l'Olympe — Edward Lear —, la mer Égée — Church —, l'Atlantide — la carte de Kircher, 1678), Objets 12 sur 29 (la foudre, le caducée, puis la Toison d'or — l'emblème :
Phrixos sur le bélier, relief de Mélos —, un casque corinthien pour celui d'Hadès, la lyre d'Apollon, la double corne d'abondance d'un
octodrachme d'or, le trident de Poséidon sur un tétradrachme, une bague d'or grecque pour l'anneau de Gygès, la pomme sur une plaquette
du Jugement de Pâris, le cheval de Troie du pithos de Mykonos, les ailes de Dédale — dessin de Wagenschön —, l'outre d'Éole — gravure
d'après Tibaldi ; chacun légendé tel qu'il est), Légendes du trading 7 sur 53 (Jesse Livermore, photographie de
presse vers 1923, puis, à la suite du même jour, de vraies photographies du domaine public que la source nomme : John Pierpont Morgan par
Steichen en 1903, Hetty Green en 1897, Keynes en 1929, Benjamin Graham en 1950, Paul Volcker au Bureau ovale en 1981, Muriel Siebert dans
une publicité de sa maison de courtage des années 1970 ; les vivants, Dow et Bachelier — leur seule photo libre est trop petite — et
Wyckoff — aucun portrait libre — restent en médaille), Grands événements 14 sur 108 (la VOC : une assiette à son monogramme ; la tulipomanie : la « Semper Augustus » ; les mers du Sud :
la gravure de Hogarth ; le Jeudi noir : la foule devant la Bourse en 1929 ; puis le système de Law — la rue Quincampoix en 1720, estampe de
Carnavalet —, le vendredi noir de l'or — le tableau des cours du 24 septembre 1869 —, les paniques de 1873 — les bureaux de Jay Cooke,
gravure — et de 1907 — la foule de Wall Street —, le krach de 1929 — la foule à la fin d'octobre —, le Chicago Board of Trade — sa
corbeille du blé en 1920 —, le premier Wall Street Journal — sa une —, la Fed — la une du 24 décembre 1913 —, Bretton Woods — Morgenthau
ouvre la conférence — et le choc pétrolier — une station de l'Oregon sans essence, octobre 1973 ; Buttonwood — le document de 1792,
`1792 Buttonwood Agreement.jpg` — raté par la limite de Commons, à reprendre ; le reste, sans image libre et sûre, en médaille) ; les mèmes, films et livres : 0 (des médailles, voulu). Les
bannières : la saison 1 (la coupe à yeux, Thésée et le Minotaure), la saison 3 (le relief de Mélos), le Cyclope, Typhon, la Chimère,
l'Hydre ; le Sphinx et les autres saisons prennent l'œuvre de leur carte ou du héros de leur mythe. Ratés par la limite de Commons, à
reprendre : Ariane endormie (`Museo-Vaticano-sculture-02-Arianna.jpg`) ; pour les dieux (la licence
encore à vérifier par le script) : Hypnos et Thanatos (`Euphronios krater side A MET L.2006.10.jpg`, leurs noms inscrits), Éris
(`Eris Antikensammlung Berlin F1775.jpg`), Thémis (`Themis Aigeus Antikensammlung Berlin F2538.jpg`), Gaïa (`Birth Erikhthonios
Staatliche Antikensammlungen 2413.jpg`), Hadès (`Amphora Hades Louvre G209.jpg`), Océan et Téthys (`Okeanos London 1971.11-1.1.jpg`, le
dinos de Sophilos), Thétis (`Thetis Peleus Louvre G65.jpg`). Le reste du Codex a sa médaille guillochée. **À poursuivre** dans cet ordre : les autres
héros (Hector, Pâris, Hélène, Médée, Icare…), les Titans et les primordiaux, les objets et les lieux (des motifs antiques génériques
honnêtement légendés), puis les photos d'archives vraiment libres des légendes du trading (Livermore, Dow, J. P. Morgan — Bain News
Service, Library of Congress) et des événements (la foule de Wall Street en 1929, la tulipomanie) — jamais un portrait inventé, ni
une photo d'une personne vivante sans licence claire ; les mèmes, films et livres restent en médaille (jamais une affiche).

## Le poids

`index.html` : **+55 Ko** (16 661 967 → 16 717 264 octets : `pass-art.js` 33 Ko avec son registre, `pass-art.css` 9 Ko, les matières de
`pass-3d.js`). Le dépôt : `pass-art/` **4,9 Mo** (5 097 637 octets : 126 images webp et `registre.json`), hors d'`index.html`, chargées
à l'écran seulement.

## Tests

`passart.mjs` (1440 900, 390 844 ; `JD_DPR=2` pour des captures nettes, `JD_SANS3D=1` sans la partie 3D, `JD_CLAIR=1`) : le registre
couvre chaque image avec une licence libre et son musée, rien au-delà de 190 Ko, Vercel sert `/pass-art/` ; chaque œuvre de la page
existe et se charge (ses deux tailles) et illustre une carte qui existe ; un cadre par rareté (six dessins, la grecque dès Héroïque,
du fer à l'or, les perles et l'émail), sans reflet ni animation ; la saison et sa bannière, le boss en bannière, chaque quête son
héros, les familles, l'album (le format 3:4, la police gravée, une carte pas encore à toi dans l'ombre), une médaille pour le Jeudi
noir, la fiche et la ligne de l'œuvre, Échap ; la vitrine (`psArtVitrineHTML`, `vx` publié et relu) ; les crédits de Mon profil ; les
coffres 3D (la vitrine dessinée et nette, ses matières, les portraits, l'ouverture adoucie — MSAA ou FXAA — sans erreur) ; rien de
natif, aucun title, rien qui déborde, aucune image refusée, aucune erreur.

## À valider avec l'utilisateur

- Le style unique : l'or sur le noir (duotone) plutôt que les couleurs naturelles ; les œuvres choisies et leurs recadrages (Zeus et
  Héraclès sur les tétradrachmes d'Alexandre, le Cyclope de la fresque de Boscotrecase, Ulysse de Sperlonga…).
- Les cadres : le fer → le bronze → l'argent → l'or → l'or ciselé → l'or émaillé de noir, et le cabochon de la rareté.
- Cinzel pour les noms (cartes, boss, saisons) ; la médaille guillochée pour les cartes sans œuvre.
- Les coffres : le cuir des sangles (à la place des bandes de métal), les essences (chêne, noyer, ébène, obsidienne), les rivets.
- La vitrine du profil : six cartes, la plus rare d'abord.

## Raccord avec le Pass à cinq onglets (fusion du 7 novembre 2026)
- L'album du Pass professionnel met le nom d'une carte dans `.pcd-c-t>b` (plus `.pcd-c>b`) : la police gravée et les tailles visent les deux.
- Une Divine ou une Primordiale de l'album (`.pcd-li.gr`, deux colonnes) appelle `pcdMedHTML(c,'g gc')` : l'enveloppe la dessine en
  **carte** (à gauche, `clamp(124px,36%,176px)`, son nom gravé et son sous-titre à droite) ; `'g'` seul reste la vignette ronde de « Ce jour ».
- La carte qui se retourne quand on la gagne (`.ps-rv-face`, 232 × 322) : l'œuvre à 120 px de large (108 au téléphone), le nom gravé.
- `passpro.mjs` remplace `psArtHTML` le temps d'un contrôle puis la remet (elle existe) ; le Cyclope du NFP : le médaillon sans
  l'œuvre, sa fresque avec. `pass.mjs` lit la bannière d'un profil dans `.sph-ban` (Communauté « dans une autre sphère »).
