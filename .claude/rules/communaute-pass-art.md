---
paths:
  - "outils/communaute/pass-art*"
  - "outils/communaute/pass-3d.js"
  - "pass-art/**"
  - "outils/tests/passart.mjs"
---
# Le Minotor Pass : la direction artistique — les œuvres, les cadres, la police gravée (7 novembre 2026 ; les coffres 3D : note `communaute-pass-coffres`)

Demande de l'utilisateur, au téléphone : « il faut drastiquement améliorer les graphismes… ça fait très amateur », puis « Lance
tout ! » et « fais-moi quelque chose d'exceptionnel, je veux un vrai effet wow » (Zeus en éclair dans un rond gris, le Cyclope en œil
barré, le coffre aux bords crénelés). Suite des notes `communaute-pass` à `-5` : rien n'y est retiré ; ni reflet holographique, ni
confettis, ni son, ni « or liquide », ni le design « tout trading » (retirés) ne reviennent.

## Le style : l'or de Minotor sur le noir, d'un seul traitement

- **Les œuvres** : de vraies œuvres antiques, **seulement du domaine public** — le Metropolitan Museum (API, `isPublicDomain`, Open
  Access CC0) et Wikimedia Commons (**seulement « Public domain » ou « CC0 »**, vérifié à la source par le script ; photos de Jastrow,
  Bibi Saint-Pol, Daderot, le Getty et le Walters en Open Content) ; depuis le 9 novembre 2026 (les grands événements), la Library
  of Congress (`source: "loc"`, `lccn`) et la NASA (`source: "nasa"`, voir « Les grands événements des marchés »). **Une œuvre ne va qu'à la carte que le musée identifie vraiment**
  (son titre, ses étiquettes — `tags` du Met —, l'inscription du vase) ; sans œuvre sûre, rien de faux : la médaille guillochée.
- **Le traitement** (`outils/communaute/pass-art.py`) : un **duotone or sur noir** (le noir d'onyx `#060504`, le bronze, l'or, le
  champagne `#FFF3D4` ; `STOPS`), la lumière de l'œuvre étalée entre ses percentiles, une « clarté » (contraste local) et une netteté
  douces, une courbe en S ; **le fond du musée effacé** (`fond_masque` : le dégradé du fond ajusté par une surface du second degré
  sur le pourtour de la photo entière, la région lisse qui y colle reliée aux bords, les poches fermées, les miettes de l'objet
  retirées ; `fond:"non"` pour une scène à fond perdu, un relief) ; les bords d'une scène qui s'enfoncent dans le noir (`vig`) ;
  un grain d'un pixel (pas de marches dans le webp). **Choisi et tenu** : un seul style, l'or sur le noir (pas de couleurs
  naturelles) — un vase à figures rouges devient des figures d'or sur le noir, un marbre une statue dorée, une pièce d'argent une
  pièce d'or (les Mint'or).
- **Les bannières du Pass ont leur propre traitement** (`format: "banniere"`, `traiter_banniere`, 8 novembre 2026 : une scène plein cadre,
  une gravure de luxe — `STOPS_BAN` —, la qualité la plus haute sous 180 Ko ; note `communaute-pass-cosmetiques`) ; les autres images
  (cartes, boss, saisons, avatars) gardent celui-ci, inchangé.
- **Les cartes claires passent en or sur noir** (8 novembre 2026, « Fais tout » de l'utilisateur) : une gravure, une eau-forte, un dessin,
  un vase à fond blanc, une carte ancienne ou un journal donnaient un or pâle — le papier en champagne — au milieu des cartes sombres.
  Des réglages de plus dans `traiter`, **chacun absent par défaut** (les autres images ne changent pas d'un octet) : `plat` (le papier
  ramené à un même blanc, `papier` : un maximum local pris sur une image réduite, puis adouci — les taches, le ton de la plaque, l'ombre
  d'un vase qui tourne s'effacent, le trait reste), `inv` (le trait devient l'or, le papier le noir), `positif` (une photographie dans
  une page inversée garde son sens : le portrait de Wilson dans le journal de 1913), `mix` (le mélange des couches), `plafond` (le
  clair qui reste l'or, sans monter au champagne), `haut` ([force, jusqu'où] : un ciel ou une marge claire du haut qui s'enfonce dans le
  noir). **Le regard de l'utilisateur sur la première passe** : Hélios, Nyx, l'Atlantide, les tulipes, le Wall Street Journal, les
  Colonnes « réussis » ; Héméra et Éther « devenue une bouillie brune » (le trait lissé, `lisse` 7, et passé en clé basse : **ne jamais
  lisser le trait d'une eau-forte**) ; la biche, les ailes, les mers du Sud, l'outre « à peine changées » (une clé basse douce laisse une
  gravure en sépia moyen partout : il faut des noirs francs **et** un or vif). **Trois façons, choisies en regardant** :
  - **le trait d'or net sur le noir** (`inv`, `plat` 0,04, `hi` 96 à 97, `gamma` 0,85 à 1,4, `plafond` 0,92 à 1) pour ce qui est fait de
    traits — un vase à fond blanc (Hélios, Nyx), une carte (l'Atlantide), un journal (le Wall Street Journal, la Fed), un manuscrit
    (l'accord de Buttonwood), et une gravure au trait **recadrée sur son sujet** : Héméra et Éther (l'eau-forte d'Ottley ; « le trait de
    l'eau-forte doit devenir d'or net sur le noir »), la biche (Aldegrever, recadrée sur Héraclès et la biche), les mers du Sud (Hogarth,
    recadrée sur le manège « Whel Ride ») ;
  - **la clé basse par le point noir** (sans `plat`, `lo` 58 à 65 : la moitié sombre de l'œuvre tombe dans le noir, `gamma` 1,25 à 1,3,
    `plafond` 0,92, `vig` jusqu'à 0,95) pour un lavis ou une gravure aux grands corps modelés, que l'inversion change en négatif (des
    figures en rayons X, essayé et écarté) : les ailes de Dédale (Wagenschön, recadré sur Icare), l'outre d'Éole (Crivellari) ; Mycènes,
    Law et la panique de 1873 gardent la clé basse de la première passe (`plat` 0,03, `lo` 30 à 38, `gamma` 1,5 à 2,3) ;
  - **une photographie n'est jamais inversée** : elle garde son modelé, seul son fond s'assombrit (`vig`, `haut`) — Muriel Siebert, la
    pénurie d'essence de 1973, la gravure de presse de la panique de 1873, Gibraltar (les Colonnes) ; l'Olympe de Lear par le rouge
    (`mix` [0,9, 0,3, −0,2], un ciel sombre au-dessus des neiges), la mer Égée de Church (`haut`).
  Les essais écartés : le trait seul (un contour tiré de la gravure, sombre et boueux) et une clé basse par le ton local (des taches,
  plus de gravure). **Une photo de vase à figures rouges qui brille** (le reflet blanc sur le vernis noir) : `mix` [1, 0,2, −0,9] — le
  reflet (clair dans les trois couches) tombe dans le noir, la terre orangée reste l'or : Gaïa, Hadès, Thétis, Hypnos et Thanatos. Les
  reliefs de marbre (Déméter, Perséphone, Éleusis, Icare et Dédale, Cassandre) gardent leur matière de statue dorée. Une image qui
  change : `PSA_V` monte (« 2 » le 8 novembre 2026 : la production était à « 1 »). **Pour une carte claire nouvelle** : essayer hors du
  dépôt (le traitement appelé sur le cache, côte à côte avec des cartes sombres — Zeus, Persée, Hector — **en 3:4 et en vignette ronde**,
  car une gravure fine se lit en ton moyen une fois réduite), et regarder : une inversion qui fait un négatif est écartée.
- **Les fichiers** : `pass-art/<nom>.webp` (600 × 800 ; une bannière 1 200 × 675, une saison 1 280 × 540) et `<nom>-p.webp`
  (240 × 320, 600 × 338, 640 × 270) — et, pour une bannière du Pass, sa version large `<nom>-l.webp` / `-l-p.webp` (2 640 × 440,
  1 320 × 220 : l'en-tête d'un profil, `traiter_large`, `--large`, 9 novembre 2026 ; note `communaute-pass-cosmetiques`) —, qualité 70, **servis par Vercel à `/pass-art/…`** (le système de fichiers après les routes de
  `/app` ; `vercel.json` : `Cache-Control` d'un mois pour `/pass-art/*.webp` ; `?v=` de `PSA_V` à changer quand une image change),
  **hors d'`index.html`**, chargés quand ils approchent de l'écran (`loading="lazy"`, `srcset` et `sizes`). Le serveur des tests
  (`base.mjs`) les sert aussi.
- **Le registre des sources** : `pass-art/registre.json` (une entrée par image : le musée, le numéro d'objet, le titre et la date de
  la source, la licence, le lien, l'auteur de la photo pour Commons, les cartes illustrées, les fichiers) ; dans la page, le registre
  court `PSA_R` (entre `/*PSA-REGISTRE*/`, écrit par le script : `[fichier, titre, date, musée court, focale x, focale y]`, « L:<carte> »
  ou « L:S:<saison> » pour une bannière). Le choix est dans `outils/communaute/pass-art-oeuvres.json` (une ligne par image : `source`
  met | commons | loc (9 novembre 2026), `oid` et `k` — l'image principale ou une des autres — ou `fichier`, `crop` [x0, y0, x1, y1] en fractions ou
  `"auto"`, `fond`, `vig`, `lo`/`hi`/`gamma`/`clarte`, `fx`/`fy` — le point gardé en vue d'une vignette ronde —, `format`, `cartes`,
  `titre` en français, `date_fr`). **Refaire** : `python3 -I outils/communaute/pass-art.py` (ce qui manque ; `--tout` ; des noms),
  puis `python3 -I outils/comparateur/injecte.py`. Les originaux restent en cache hors du dépôt (`~/.cache/minotor-pass-art` ou
  `PASS_ART_CACHE`). **Commons limite les requêtes** (429) : le script attend (une image toutes les 4 s, des reprises ; depuis le
  8 novembre 2026, le temps que dit `Retry-After` quand il est de deux minutes au plus, au-delà il n'insiste pas), et une source
  muette laisse l'image d'avant (« ratés (à refaire) »). **Une adresse d'image qui porte une espace ou un accent** (le Met :
  « …/DP102163 .jpg », le lécythe 251043) est encodée par `get` ; le cache garde le nom tiré de l'adresse telle que la source la donne. **Les originaux sont refusés** (429, Retry-After de 600 s : « use thumbnail
  images in sizes listed on https://w.wiki/GHai ») : une image plus étroite que 1 280 px, que l'API rend en original, est prise en
  vignette standard de 960 px, et de 500 px en repli quand l'original de 500 à 960 px est refusé (`commons`, `repli` ; un original
  déjà en cache reste lu, et une image qui n'est pas refaite garde au registre la source d'où elle a été tirée) — c'est ce qui faisait rater la panique de 1907, Hetty Green et la panique de 1873. Une image qu'aucune entrée ne garde est effacée.
- **Les crédits** : la fiche d'une carte dit son œuvre en une ligne discrète (`.psa-cr` : « Œuvre : Tétradrachme d'argent d'Alexandre
  le Grand : Zeus trônant…, 315–308 av. J.-C. · The Met ») ; **Mon profil → Mes données → Crédits** a sa ligne (`.psa-pf-cr`,
  `psaCreditsPoser` après `profilRendre` : « Les œuvres des cartes du Minotor Pass viennent des collections en accès libre du
  Metropolitan Museum of Art (Open Access, CC0), de Wikimedia Commons (domaine public ou CC0), de la Library of Congress (sans
  restriction connue) et de la NASA (domaine public)… »), sous celle de Lightweight Charts.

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

## Les coffres 3D (`pass-3d.js`)

Les quatre coffres (la malle d'Hermès, le Trésor de Ploutos, la mallette de Midas, la caisse du Minotaure), leurs matières, leur dessin
2D, leur poids et ce qui reste à valider : note `communaute-pass-coffres` (déplacée d'ici le 9 novembre 2026).

## Combien de cartes ont leur œuvre

Le compte exact : le test `passart.mjs` l'écrit par famille (« par famille : … »), ou `PSA_R` de `pass-art.js`. Au soir du 7 novembre
2026, après la deuxième vague (cinq chantiers en parallèle, demande de l'utilisateur : « Continue d'illustrer les cartes qui restent ») :
**183 cartes du Codex sur 451** (57 le matin), 29 bannières et 12 avatars d'objets (`cos:`, note `communaute-pass-cosmetiques`) ; le 8 novembre 2026, les bannières refaites en scènes plein cadre (33 œuvres et le décor des bougies : 34 bannières, dont 10 du trading),
puis **149 cartes** (les cartes claires passées en or sur noir ; Gaïa, Thémis, Hypnos, Thanatos, Éris, Hadès, Thétis, Pâris, Atalante,
Buttonwood).

| Famille | Œuvres | Ce qui les illustre (le détail de chaque image : `pass-art/registre.json`) |
|---|---|---|
| Olympiens | 13 / 13 | les douze du matin, puis Arès (une tête de Mars, « l'Arès des Romains », Met 18.145.49) |
| Divinités primordiales | 5 / 14 | Éros ; Nyx (le lécythe d'Hélios), Héméra et Éther (une même eau-forte d'Ottley, titrée ainsi par le Met) ; Gaïa, l'emblème (le stamnos d'Hermonax : elle sort du sol et tend Érichthonios à Athéna, 8 novembre 2026) |
| Titans | 11 / 21 | Prométhée, Atlas, Éos ; Cronos et Rhéa (la péliké de la pierre emmaillotée), Séléné, Léto, Hélios (leurs noms inscrits) ; **8 novembre (estampes)** : Mnémosyne (Bonasone, Jupiter en berger auprès d'elle), Épiméthée (Bonasone, ouvrant la jarre) ; Thémis (la coupe du peintre de Kodros, dessin de Gerhard) |
| Autres divinités | 20 / 30 | Perséphone, Hécate, Tyché, Niké, Pan, Asclépios ; Triton (camée), les Muses (sarcophage), les Charites (miroir) ; **8 novembre (estampes)** : Némésis (Dürer), Hébé (Caraglio), Iris et Morphée (Tempesta), les Moires (Ghisi), Éole (Crivellari), Elpis (une « Spes » hollandaise) ; Hypnos et Thanatos (le cratère d'Euphronios, une image pour les deux), Hadès (l'amphore du Louvre G 209), Thétis (la péliké du Louvre G 65) — Éris retirée (licence douteuse) |
| Héros et mortels | 47 / 50 | les onze du matin ; Énée, Médée, Cassandre, Icare et Dédale, Andromède, Cadmos, Philoctète, Ariane (l'Ariane endormie du Vatican, à la place du camée), Œdipe, Hector, Sisyphe, Ménélas et Hélène, Patrocle, Égée, Diomède, Eurydice, Narcisse, Agamemnon, Pélée, Méléagre ; **8 novembre (estampes)** : Phaéton et Tantale (Goltzius, les « Disgraciés »), Midas et Minos (Tempesta), Deucalion (della Bella), les Dioscures (le Speculum), Pandore (Callot), Antigone (Lenepveu, une aquarelle), Télémaque (Duclos), Arachné (Bacher), Oreste (Giovanni David), Orion (Delaune) ; Pâris et Atalante (les œuvres que les musées disent eux-mêmes « dites », légendées ainsi) |
| Créatures | 30 / 37 | les seize du matin ; le sanglier d'Érymanthe, le taureau de Crète, Ladon, le dragon de Colchide (Turner), Python, les juments de Diomède, la biche de Cérynie, le sanglier de Calydon, les oiseaux du Stymphale ; **8 novembre (estampes)** : Scylla et Argos (Tempesta), Chiron (Tardieu), les Érinyes (Bonasone), le Phénix (Callot) |
| Lieux | 20 / 32 | Delphes (un trépied) ; le Labyrinthe (la pièce de Cnossos, l'emblème), Cnossos (une labrys), Éleusis, Épidaure, le Styx et les Enfers (Patinir), les Hespérides, et des vues anciennes qui nomment le lieu (l'Acropole, Mycènes, les Colonnes d'Héraclès — Gibraltar —, l'Olympe, la mer Égée, l'Atlantide de Kircher) ; **8 novembre (estampes)** : Troie (Bonasone, le cheval qui entre), Thèbes (le Maître de Cadmus), le Parnasse (Marcantonio), l'île d'Éa (Tempesta, Circé), Ogygie (Duclos, l'île de Calypso), les Champs Élysées (Küsel, un décor de théâtre) |
| Objets | 15 / 29 | la foudre, le caducée ; la Toison d'or (Phrixos sur le bélier, l'emblème), un casque corinthien pour celui d'Hadès, la lyre (Apollon), la corne d'abondance, le trident, une bague grecque pour l'anneau de Gygès, la pomme (le Jugement de Pâris), le cheval de Troie (pithos de Mykonos), les ailes de Dédale, l'outre d'Éole — chacun légendé tel qu'il est ; **8 novembre (estampes)** : la jarre de Pandore (Bonasone, marquée SPES), les pommes d'or (Diana Scultori, l'Hercule du Speculum), le Palladion (Perret, dans la main de Diomède) |
| Légendes du trading | 45 / 53 | Livermore ; J. P. Morgan, Hetty Green, Keynes, Graham, Volcker, Muriel Siebert (de vraies photos du domaine public) ; **jamais une personne vivante** ; **9 novembre 2026, 38 de plus** : le lieu, l'objet ou l'époque de leur légende, légendés tels qu'ils sont (voir « Les légendes du trading » plus bas) |
| Grands événements | 93 / 108 | les quinze d'avant (la VOC, la tulipomanie, les mers du Sud, Law, Buttonwood, le CBOT, le vendredi noir de l'or, les paniques de 1873 et 1907, le premier Wall Street Journal, la Fed, les jeudi et mardi noirs, Bretton Woods, le choc pétrolier) ; **78 de plus le 9 novembre 2026** (voir « Les grands événements des marchés ») ; le Flash Crash reste en médaille (le témoin du test) |
| Mèmes, films, livres | 0 | des médailles, voulu (jamais une affiche ni une couverture) |

**La troisième vague, des estampes (8 novembre 2026)** — l'utilisateur a validé des œuvres non antiques pour les cartes
mythologiques sans œuvre antique sûre (« Fais tout ») : **35 cartes de plus** (139 → 174 au compte de `passart.mjs` ; un autre chantier
fait en parallèle Pâris, Atalante, Ariane, Gaïa, Hadès, Thémis, Éris, Hypnos, Thanatos, Océan, Téthys, Thétis), **toutes du Met**
(`isPublicDomain`, le titre du musée nomme le sujet ; le Met a retiré sa recherche `v1/search` le 1er octobre 2026 : c'est
`v1.1/search`, paginée par `offset` et `limit`). Les Métamorphoses de Tempesta (1606), les « Quatre Disgraciés » de Goltzius, Bonasone
(les « Amours, rages et jalousies de Junon »), Ghisi, Caraglio, Dürer, Callot, le Speculum Romanae Magnificentiae, Crivellari (l'Odyssée
de Tibaldi, 1756), Tardieu (les Fables nouvelles, 1719), Duclos, Delaune, Giovanni David, Küsel ; deux dessins gardés de la vague
précédente (l'Antigone de Lenepveu ; la « Spes » de Degener remplacée par une estampe). Une même estampe sert deux cartes en deux
recadrages : Bonasone pour la jarre et Épiméthée, Duclos pour Télémaque et Ogygie. **Le traitement des estampes** : `inv` (le trait
d'or sur le noir) **seulement pour une eau-forte au trait sur beaucoup de papier blanc** (Phaéton, Pandore, Arachné, Némésis, le Phénix,
les pommes d'or, le Parnasse, Deucalion) ; **un burin modelé n'est pas inversé** (inversé, il devient le négatif d'une photo : des ombres
blanches, des visages noirs — comme les bannières l'avaient montré) : `gamma` 1,5, `s` 0,25, `clarte` 40, `lisse` 3, `lo` 3, `fond:"non"`,
`vig` 0,8 — les tailles serrées donnent le noir, les lumières l'or. **Écartés** (illisibles en petit, ou le sujet n'est pas nommé) : les
Harpies (le dessin de Verdier, retiré), Orion de Bellange, le Tartare et l'Élysée de Barry, Chaos de Bonasone (« Litigium… du corps de
Chaos », une allégorie obscure), la Colchide et l'Argo de Boyvin (le navire invisible dans son cartouche), l'Hippolyte de Tempesta (le
fils de Thésée, pas la reine des Amazones), l'« Iris au bain » de Cars (une bergère galante), les caricatures (Rowlandson, Daumier,
Gillray). **Restent en médaille**, faute d'estampe du Met qui les nomme : dix primordiaux (Chaos, Ouranos, Pontos, Tartare, Érèbe, les
Ourea, Phanès, Ananké, Chronos ; Gaïa à l'autre chantier), onze Titans (Hypérion, Théia, Cœos, Phœbé, Crios, Japet, Ménétios, Astéria ;
Océan, Téthys, Thémis à l'autre chantier), quatorze divinités (Kairos, Ploutos, Protée, Nérée, Maïa, Charon, Até, Phobos et Deimos, Métis ;
Hadès, Éris, Hypnos, Thanatos, Thétis à l'autre chantier), Nestor, Hippolyte, Cécrops (Pâris et Atalante à l'autre chantier), sept
créatures (les Cyclopes, les Hécatonchires, Échidna, Charybde, Talos, les Grées, les Harpies), quatorze objets (l'Égide, les sandales
ailées, le fil d'Ariane, l'arc d'Ulysse, le talon d'Achille, l'ambroisie, le bouclier d'Achille, la harpé, la ceinture d'Hippolyte,
l'omphalos, l'Argo, le lotus, la moly, la kibisis), douze lieux (la Crète, Ithaque, le Léthé, la Colchide, l'Othrys, Sparte, Délos, les
Symplégades, Dodone, Olympie, Mékôné, les écuries d'Augias).

**Les règles tenues par les cinq chantiers** : une œuvre ne va qu'à ce que sa source nomme (une identification douteuse — « so-called »,
l'archer d'Égine « dit Pâris », l'« Atalante » du Vatican — est écartée) ; une image illisible en or sur noir à petite taille est
**Les règles tenues par les cinq chantiers** : une œuvre ne va qu'à ce que sa source nomme ; une identification que le musée donne
lui-même pour « dite » (« so-called ») n'entre que **légendée telle quelle** (8 novembre 2026, « Fais tout » de l'utilisateur :
« L'archer troyen dit « Pâris » », la « Statue dite « Atalante » ») ; une image illisible en or sur noir à petite taille est
rejetée (Scylla sur l'argent doré, Némésis sur une intaille, Nérée, Charon…) ; des œuvres **non antiques** sont admises quand elles
nomment leur sujet (plaquettes de la Renaissance, Turner, Aldegrever, gravures, vues du XIXe siècle), et une même source sert parfois
deux cartes en deux recadrages (le lécythe d'Hélios et de Nyx, la péliké de Cronos et Rhéa, l'hydrie des Hespérides, le Patinir).
**Les cartes claires** : passées en or sur noir le 8 novembre 2026 (voir « Le style »).

**Repris le 8 novembre 2026** (la licence vérifiée par le script, l'image tirée de Commons sans le marteler) : Ariane endormie (la
carte postale ancienne du Vatican, meilleure que le camée), Buttonwood, Hypnos et Thanatos, Éris, Thémis, Gaïa, Hadès, Thétis ; Pâris et
Atalante. **Refusé** : Océan et Téthys (`Okeanos London 1971.11-1.1.jpg`, CC BY-SA 4.0 : la photo du British Museum). **Restaient en médaille** au soir du 7 novembre (la troisième vague, plus haut, en a illustré une partie), faute
d'œuvre sûre et lisible : les Titans et primordiaux sans image antique qui les nomme, les héros sans œuvre antique (Midas, Tantale,
Deucalion, Hippolyte, Télémaque ; Pandore n'a que du CC BY-SA, refusé), douze créatures (les Cyclopes, les Hécatonchires, Échidna,
les Harpies, Charybde, Scylla, Chiron, Talos, Argos, les Grées, le Phénix, les Érinyes), dix-sept objets, dix-huit lieux, les légendes
vivantes ou sans photo libre (Dow et Bachelier : trop petites), et la plupart des événements (récents, ou sans image libre).

## Les légendes du trading (9 novembre 2026)

Demande de l'utilisateur : « pour les cartes du Codex, il faut mettre des visuels pour les cartes trading et culture… fais-moi quelque
chose d'incroyable ». **38 cartes de plus (7 → 45 sur 53)**. Une personne vivante n'a jamais sa photo : à sa place, **le lieu, l'objet
ou l'époque de sa légende**, et une légende qui dit ce que montre l'image. Une nouvelle source, **la Library of Congress** (`source:
"loc"`, `loc` = le numéro LCCN ; `loc()` de `pass-art.py` n'accepte que « No known restrictions on publication » lu sur la notice, ou la
phrase « free to use and reuse » de la division des cartes ; l'image de service de 1 024 px, ou l'original TIFF avec `tif` pour un
recadrage serré — une moitié de stéréographie), `court` « Library of Congress » ; les crédits de Mon profil la nomment.
- **Le lieu** : la Banque d'Angleterre (Soros, 1901 ; Druckenmiller, 1897), le parquet du CBOT photographié par Stanley Kubrick pour
  Look en 1949 (Dennis, Steidlmayer devant le tableau des cours, Donchian — l'année de son fonds), le CBOT en séance (Eckhardt, vers 1905 ;
  Raschke, vers 1900), le CBOT Building (Sandor), la Bourse du coton de New York (Paul Tudor Jones, 1884), la Bourse de Paris en 1900
  (Bachelier), Broad Street et Wall Street en 1892 (Dow), Omaha à vol d'oiseau, 1868 (Buffett), l'inauguration du siège de la Fed en
  1937 (Greenspan), le parquet du NYSE vers 1980 (Schwager), le poste central des téléscripteurs du NYSE, 1922 (Fama), Osaka (Nison),
  des lotissements vus du ciel de Carol M. Highsmith (Burry, Paulson).
- **L'objet** : un téléscripteur de 1926 (Wyckoff), les ordinateurs d'IBM en 1969 (Seykota), un dé romain (Douglas), l'as de pique
  (Thorp), une amphore panathénaïque — le prix d'une course (Williams), un panier d'œufs (Markowitz), un globe de 1828 (Templeton), le
  Penseur de Rodin (Dalio), un masque de théâtre (Satoshi), Daikoku sur une balle de riz (Homma), un navire de la VOC de Hollar (de la
  Vega), un tigre de Barye (Robertson), le cygne noir d'Allen & Ginter (Taleb), la tortue de Hokusai (les Turtles), « le Chat favori » de
  Currier (Gill, « Roaring Kitty »), Europe et le taureau en porcelaine (Draghi, la figure des billets en euros), la médaille de Nelson,
  vainqueur du Nil sur le Vanguard (Bogle), Magellan (Lynch, le fonds Magellan), le monde d'Ortelius (Rogers), l'Arithmétique de
  Sadeler (Simons).
- **Restent en médaille** (rien de libre qui les raconte sans tricher) : Munger, Wilder, Bollinger, Appel, Lane (des indicateurs),
  Melamed (aucune image libre du CME), Black-Scholes-Merton (une formule), Kahneman (sa seule photo libre le montre avec un vivant).
- Les photographies de foule (Kubrick, 1949) gardent des inconnus, jamais la personne de la carte. Commons refusait tout (429) ce jour-là :
  tout vient du Met et de la Library of Congress.
- **Le poids** : `index.html` +5,9 Ko (17 276 779 → 17 282 678 octets : le registre court, les crédits) ; `pass-art/` +3,0 Mo (76
  fichiers webp, 3 056 598 octets) et `registre.json` +30 Ko.

## Les grands événements des marchés (9 novembre 2026)

Demande de l'utilisateur : « pour les cartes du Codex, il faut mettre des visuels pour les cartes trading et culture, il y en a qui ont
seulement un symbole… fais-moi quelque chose d'incroyable » (trois chantiers en parallèle : les légendes, les événements, la culture).
**78 cartes de plus** (15 → 93 sur 108), dans le même traitement, chacune légendée telle qu'elle est :
- **Deux sources de plus dans `pass-art.py`** : `loc` (la notice `/pictures/item/<lccn>/?fo=json`, repli sur `/item/` ; seulement « No known
  restrictions » ou le domaine public — « Rights status not evaluated », « Publication may be restricted » refusés ; une notice « pas
  numérisée » est écartée ; l'image : la grande de 1 024 px, `loc_image`) et `nasa` (images-api.nasa.gov ; refusée si un partenaire est
  nommé — ESA, JAXA, une agence —, comme une vue de l'Europe créditée à la JAXA). Commons (« Public domain » ou CC0) et le Met restent.
- **Les anciens** : gravures, lithographies et photos du domaine public (le Merchants' Exchange de 1837, Wall Street et Broad Street de
  Detroit Publishing, Underwood et Keystone, l'eau-forte de Pennell, les téléscripteurs de 1922, la Bonus Army de 1932, la banque fermée
  de 1933, Steagall, la SEC en 1938, la façade de Rizzuto en 1952) ; **des pièces du Met** (le souverain de George III pour la livre qui
  quitte l'or, le double aigle de Saint-Gaudens pour Nixon, le thaler de Marie-Thérèse pour l'argent, le ducat de Berne pour la BNS, un
  billet gravé par Durand pour les futures sur devises) ; des photochromes (la Banque d'Angleterre, Westminster, le Kremlin, Zurich).
- **Les récents** : les bâtiments (le Trésor, le Capitole, la Fed et sa salle du conseil — photos du Federal Reserve Board —, Fannie
  Mae, le stade d'Enron, Lehman à Montgomery, le 70 Pine Street d'AIG, Amazon, Google, Apple — Carol M. Highsmith, qui a versé ses
  photos dans le domaine public), le coronavirus du CDC, la carte du nickel de la CIA (1947), Koizumi Kishio (la Bourse de Kabutochō,
  1937), la Bourse d'Amsterdam deux jours après le lundi noir (Anefo, CC0) ; **les villes la nuit vues de la Station spatiale**
  (Chicago pour le CME, Tokyo, Shanghai, Bangkok, l'Europe ; la baie de San Francisco, les Bahamas) — un réglage `gamma` 0,75 à 0,8 les
  éclaircit. **Jamais une personne vivante** : des foules anonymes et lointaines seulement ; Madoff (mort en 2021) par sa photo
  d'identité judiciaire du département de la Justice.
- **Restent en médaille** (aucune image libre ne raconte la carte sans logo ni personne vivante) : le Nasdaq en 1971 et le Nasdaq-100,
  Microsoft, Facebook, le Flash Crash (le témoin du test), Knight Capital, le Volmageddon, GameStop, Archegos, Bear Stearns, MF Global,
  LTCM (aucune photo libre de la Fed de New York), le premier bloc de Bitcoin et le Pizza Day, le carry trade du yen (la Banque du Japon
  de la LoC n'est identifiée qu'avec un « ? »).
- **L'outil** : les entrées s'écrivent à la fin de `pass-art-oeuvres.json` ; un recadrage 3:4 se pense en (centre, hauteur), changé en
  `crop` d'après la taille de l'image.

## Le poids

`index.html` : **+55 Ko** (16 661 967 → 16 717 264 octets : `pass-art.js` 33 Ko avec son registre, `pass-art.css` 9 Ko, les matières de
`pass-3d.js`). Le dépôt : `pass-art/` **4,9 Mo** (5 097 637 octets : 126 images webp et `registre.json`), hors d'`index.html`, chargées
à l'écran seulement. Le 8 novembre 2026 (les cartes claires et dix cartes de plus) : `index.html` +1,8 Ko (le registre court) ;
`pass-art/` 19,9 Mo (198 images en deux tailles et `registre.json`, les bannières refaites comprises). Les grands événements
(9 novembre 2026) : 78 images, `pass-art/` +8,2 Mo ; `index.html` +12 Ko (le registre court). Les coffres 3D : note
`communaute-pass-coffres`.

## Tests

`passart.mjs` (1440 900, 390 844 ; `JD_DPR=2` pour des captures nettes, `JD_SANS3D=1` sans la partie 3D, `JD_CLAIR=1`) : le registre
couvre chaque image avec une licence libre et son musée (les versions larges des bannières aussi, `fichiers_l` : 150 et 50 Ko au plus,
leur zone dite, la même dans la page, chacune à sa taille), rien au-delà de 190 Ko, Vercel sert `/pass-art/` ; chaque œuvre de la page
existe et se charge (ses deux tailles) et illustre une carte qui existe ; un cadre par rareté (six dessins, la grecque dès Héroïque,
du fer à l'or, les perles et l'émail), sans reflet ni animation ; la saison et sa bannière, le boss en bannière, chaque quête son
héros, les familles, l'album (le format 3:4, la police gravée, une carte pas encore à toi dans l'ombre), une médaille pour le Flash
Crash (le Black Monday jusqu'au 9 novembre 2026), la fiche et la ligne de l'œuvre, Échap ; la vitrine (`psArtVitrineHTML`, `vx` publié et relu) ; les crédits de Mon profil ; les
coffres 3D (la vitrine dessinée et nette, ses matières — toile et cuir pour Hermès —, les portraits, l'ouverture adoucie — MSAA ou FXAA
— sans erreur ; depuis le 8 novembre 2026, **chacun des quatre coffres** : ses matières dites — toile monogrammée, cuir, bronze ;
marbre veiné, argent poli, frise niellée, pièces (le Trésor de Ploutos : son encombrement, mesuré instance par instance, et son toit accroché
à l'arrière, à la hauteur de la fente) ; laque, or martelé ; titane, blindage, obsidienne —, au moins trois matières dessinées, le studio des
coffres sur toutes, moins de 40 000 triangles, ses pièces animées et le couvercle accroché au corps) ; rien de natif, aucun title, rien
qui déborde, aucune image refusée, aucune erreur.

## À valider avec l'utilisateur

- Le style unique : l'or sur le noir (duotone) plutôt que les couleurs naturelles ; les œuvres choisies et leurs recadrages (Zeus et
  Héraclès sur les tétradrachmes d'Alexandre, le Cyclope de la fresque de Boscotrecase, Ulysse de Sperlonga…).
- Les cadres : le fer → le bronze → l'argent → l'or → l'or ciselé → l'or émaillé de noir, et le cabochon de la rareté.
- Cinzel pour les noms (cartes, boss, saisons) ; la médaille guillochée pour les cartes sans œuvre.
- Les coffres 3D (dont le Trésor de Ploutos, 9 novembre 2026) : note `communaute-pass-coffres`.
- La vitrine du profil : six cartes, la plus rare d'abord.

## Raccord avec le Pass à cinq onglets (fusion du 7 novembre 2026)
- L'album du Pass professionnel met le nom d'une carte dans `.pcd-c-t>b` (plus `.pcd-c>b`) : la police gravée et les tailles visent les deux.
- Une Divine ou une Primordiale de l'album (`.pcd-li.gr`, deux colonnes) appelle `pcdMedHTML(c,'g gc')` : l'enveloppe la dessine en
  **carte** (à gauche, `clamp(124px,36%,176px)`, son nom gravé et son sous-titre à droite) ; `'g'` seul reste la vignette ronde de « Ce jour ».
- La carte qui se retourne quand on la gagne (`.ps-rv-face`, 232 × 322) : l'œuvre à 120 px de large (108 au téléphone), le nom gravé.
- `passpro.mjs` remplace `psArtHTML` le temps d'un contrôle puis la remet (elle existe) ; le Cyclope du NFP : le médaillon sans
  l'œuvre, sa fresque avec. `pass.mjs` lit la bannière d'un profil dans `.sph-ban` (Communauté « dans une autre sphère »).

**Éris retirée à la fusion (8 novembre 2026)** : Commons donne `Eris Antikensammlung Berlin F1775.jpg` en domaine public, mais c'est une
photo d'un vase (un objet en relief, dont la photo a ses propres droits) reprise du site du musée de Berlin — licence douteuse, donc la
médaille reste. Une photo d'objet en trois dimensions n'est admise que si son auteur l'a lui-même versée en domaine public ou en CC0.
