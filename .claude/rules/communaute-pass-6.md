---
paths:
  - "outils/communaute/{pass,pass-donnees,pass-album,pass-quetes,pass-mythes,pass-codex,pass-plus,plein}.*"
  - "outils/tests/passpro.mjs"
  - "outils/tests/minotorpass.mjs"
  - "outils/tests/pass.mjs"
---
# Le Minotor Pass (partie 6) : rendu professionnel — cinq onglets, le ⓘ, la hiérarchie, le mouvement des récompenses (7 novembre 2026)

Suite des notes `communaute-pass` à `communaute-pass-5` (tout ce qu'elles décrivent reste : la piste, les tâches, les quêtes, l'Oracle,
le Codex, les coffres, la Néo-Agora et le marché, le Trésor, Ma carte, les succès, le Grand Livre).

## La demande (7 novembre 2026, au téléphone)

« Il faut drastiquement améliorer les graphismes et les animations… ça fait très amateur », puis « Lance tout ! », puis « fais-moi
quelque chose d'exceptionnel, je veux un vrai effet wow ». Par le chef de projet : la clarté (cinq onglets, une seule pastille, les
explications derrière un ⓘ, une hiérarchie des cartes), les animations de récompense au style d'Apple (ressorts doux et courts, rien
en mouvement réduit ; **ni confettis, ni célébrations, ni son, ni vibration, ni carte holographique, ni « or liquide », ni iris, ni
morph** ; le design « tout trading » reste retiré), les défauts visibles des captures au téléphone. **Les intitulés et les données ne
changent pas** ; aucune règle Firestore. Une autre partie du chantier (en parallèle) fait les œuvres des cartes et les coffres 3D
(`pass-art.*`, `pass-3d.js`) : elle se branche par `psArtHTML` (plus bas).

## Cinq onglets, chacun ses pages (`pass.js` : `PS_GROUPES`, `psGroupe`, `psTabsHTML`, `psSousHTML`, `psCorpsHTML`)

- **Saison** (**la piste d'abord** — la saison, c'est elle —, puis la récolte du jour, « Aujourd'hui dans le Minotor Pass », les
  grandes récompenses, d'où vient l'alpha) ·
  **Défis** (Tâches · Quêtes · Oracle) · **Collection** (Codex · Trésor) · **Boutique** (Coffres · Néo-Agora) · **Profil** (Ma carte ·
  Succès · Grand Livre). L'Oracle du jour, « Ce jour dans l'histoire » et le boss restent aussi en tuiles en tête de la Saison.
- **Les onze pages d'avant ne changent pas** : `PS_ONGLETS`, `PSU.onglet` (la page), `psOnglet(page)`, `psOuvrir(page)`, `psAller`,
  `notifAller('pass', page)`, la palette — tout y mène toujours. Un onglet (`#ps-t-<groupe>`, `role=tab`) ouvre **sa dernière page vue**
  (`PSU.sous[groupe]`), sinon la première ; **toucher l'onglet ouvert revient à sa première page** (comme une barre d'onglets d'iOS).
  Un groupe de plusieurs pages a **sa barre de pages** en tête du contenu (`#ps-sous.ps-sous`, `role=tablist`, `#ps-s-<page>`, ← → Début
  Fin `psSousTouche`, le focus suit) ; `#ps-corps` est nommé par la page (`psCorpsLab`). `#ps[data-o]` = la page, `data-g` = le groupe.
- **Les adresses** : chaque page garde la sienne (`#communaute/minotor-pass/quetes`, `/tresor`, `/grand-livre`… et les anciennes
  `#communaute/pass/…`) ; **en plus**, `/collection`, `/boutique`, `/profil` (`ADR_PS_GR` d'`adresses.js`) ouvrent la page de l'onglet
  et leur adresse est remplacée par celle de la page.
- **Le pouce** (`.ps-tabs-ind`, `psIndPoser`) : une pastille sous les boutons des deux barres, qui **glisse d'un onglet à l'autre sur un
  ressort court** (0,5 s, `cubic-bezier(.32,1.24,.48,1)`), au lieu de sauter ; sa place d'avant est gardée (`PSU.ind`) pour partir de là
  quand la barre est redessinée ; un `ResizeObserver` le replace quand la barre prend sa taille (dessinée cachée). `psTabsMaj` ne
  redessine les cinq onglets que s'ils changent.
- **La page glisse dans le sens du geste** (`.ps-gl-d` / `.ps-gl-g`, 0,38 s ; la page d'après arrive de la droite) ; la barre des pages
  reste en place, un filtre qui redessine la même page ne glisse pas ; le temps du glissé, `overflow-x:clip` (rien ne dépasse de
  l'écran). La barre collée en haut : la nouvelle page commence sous elle. **Au doigt**, un glissé franc sur le contenu passe à la page
  voisine dans l'ordre des onglets (`psGesteBrancher` ; jamais depuis ce qui défile en largeur — la piste, les rangées, les bandes de
  choix —, un champ, la vitrine 3D, ni le bord de l'écran).
- **Au téléphone** (640 px et moins) : les cinq noms seuls (13 px ; 12,5 sous 370) tiennent sur la largeur ; la barre des pages prend
  toute la largeur ; **le pupitre ne garde que la saison** — ton niveau, l'alpha, quatre chiffres sur une ligne, « Tout réclamer » —,
  **ta carte de trader est dans Profil → Ma carte** (`.ps-h-g` caché au téléphone) : les onglets sont dans le premier écran.

## Une seule pastille par onglet, seulement quand un geste attend (`psBadges`, `PS_BADGE_DIT`)

- Saison : les cases de la piste à réclamer ; Défis : les premiers pas et les travaux à réclamer ; Boutique : les coffres à ouvrir et les
  offres à voir (`psmBadge`) ; Profil : les paliers de succès à réclamer. **Plus de compteur de nouveautés** (les questions de l'Oracle
  pas répondues, les cartes pas encore vues : « Nouvelle » reste sur la carte, en gris). **L'onglet ouvert n'en porte pas** (sa page le
  montre) ; dans un groupe, la page qui attend porte la sienne dans la barre des pages. Le nombre et ce qu'il compte sont dans
  l'`aria-label` (« Boutique, 1 coffre à ouvrir, 2 offres à voir ») ; **au téléphone, la pastille est un point** (les noms tiennent).
- **Le Pass ouvert, sa pastille de la barre de la Communauté se tait** (`psTabBadge`) ; le ×N d'un coffre et « Nouvelle » d'une carte en
  gris ; **plus de point rouge sur chaque case prête de la piste** (son fond et « Réclamer » le disent).

## L'explication derrière un ⓘ (`psSec`, `psSousCoupe`, `psInfo`, `psInfoAppliquer`)

Comme les Statistiques : sous un titre, **une réponse ou un chiffre** (« Niveau 14 · le 15 dans 227 α », « 1 sur 6 faites aujourd'hui »,
« Aujourd'hui : 1 sur 6 », « 10 objets sur 111 », « 0 sur 9 terminées ») ; **l'explication derrière un ⓘ** (un bouton dans le titre,
`aria-expanded`, `aria-controls`, « Comment ça marche : … » ; il déplie le texte sous le titre, gardé pendant la visite, `PSU.info`).
`psSec(t, sous, …)` : `sous` court (52 caractères au plus, `PS_SOUS_MAX`) reste en vue ; long, il passe derrière le ⓘ ; « 10 objets sur
111 · ce que tu portes… » garde le chiffre en vue et met le reste derrière ; ou `{r, i}`. Toutes les plaques du Pass (et des modules :
quêtes, Oracle, Codex, marché…) passent par là. La note de la récolte (`PS_RK_NOTE`) est dans son ⓘ.

## La hiérarchie des cartes et des objets ; le crochet des œuvres

- **Le Codex** (`pcdFiltre`) : les plus rares d'abord (les tiennes avant à rareté égale ; l'album, la fiche et ‹ › suivent le même
  ordre) ; **une Divine ou une Primordiale en grand** (`.pcd-li.gr` : deux colonnes, le médaillon de 76 px, son nom en 18 px et son
  sous-titre), une Olympienne un cran au-dessus (`.ol`). **Le Trésor** : les tiens d'abord, les plus rares en tête ; un objet Divin ou
  Primordial sur deux colonnes, son aperçu agrandi.
- **Les œuvres** (l'autre partie du chantier) : **`pcdMedHTML(c, taille)` est le seul point où se dessine le visuel d'une carte** —
  l'album, la fiche, « Ce jour », le boss de la semaine (la carte de son monstre), la carte qui se retourne. Si `psArtHTML(id, taille)`
  existe et rend quelque chose, c'est l'œuvre ; sinon le médaillon d'aujourd'hui. Tailles : `'s'` 34 px, `''` → `'m'` 52 (l'album),
  `'g'` 60 (« Ce jour » ; 76 pour une grande carte de l'album), `'xl'` 96 (la fiche, le boss), `'rv'` 132 (la carte qui se retourne).
- **Le Cyclope du NFP** (et la carte Polyphème) : son œil unique dessiné sur la grille des symboles (`PS_CYCLOPE`, `psI('cyclope')`,
  `pcdSym`) — plus l'« œil barré » (`eye_slash`, qui veut dire « masquer ») ; Até, Œdipe et le casque d'Hadès le gardent (l'aveuglement,
  l'invisibilité).

## Le mouvement des récompenses (`psVuLire`, `psVuNoter`, `psVuAnimer` à la fin de `psMajVue`)

Tout part d'une comparaison entre ce que la page montrait avant un dessin et ce qu'elle montre après : chaque ligne porte `data-k`
(`t:<colonne>:<tâche>`, `m:<moisson>`, `pp:`, `tr:`, `c:<voie>:<niveau>`, `s:<succès>`) et `data-f` (0 à faire, 1 fait, 2 réclamé ; un
succès : ses paliers pris) ; `PSU.vu0` garde l'alpha, le niveau, les Mint’or et les cartes. Rien ne s'anime au premier dessin
(`psRendre` note l'état), ni hors de l'écran, ni en mouvement réduit.
- **Une tâche faite** (cochée seule ou réclamée) : **le rond se remplit d'un ressort** (`ps-rond`), **la coche se trace**, **le titre se
  barre en se dessinant** (`.ps-rk-x` : un trait de 1,5 px qui court de gauche à droite), son état se pose ; **« +40 α » file en arc
  vers le solde** de l'en-tête (`psVoler`, une animation Web : la plaque collée, sinon le pupitre, sinon la capsule de la barre en plein
  écran — `psCible`) et **le compteur défile** jusqu'au nouveau total quand elle arrive (`psRouler`, `psCompterEl`, une courbe qui
  ralentit, jamais de dépassement), en se gonflant un instant (`.ps-recoit`). Six au plus en vol, 90 ms l'une après l'autre.
- **« Tout réclamer »** : les lignes et les cases à l'écran se cochent **l'une après l'autre** (70 ms, `--ps-i`) ; le message pose **ce
  qui arrive en pastilles, une à une** (`psToast({pile})` : l'alpha, les Mint’or, chaque coffre, chaque objet ; le texte entier pour un
  lecteur d'écran).
- **Les Mint’or** gagnés ou dépensés (une case de la piste, un coffre acheté, une vente) : le compteur défile (le pupitre et la plaque).
- **Un niveau gagné** (`psNiveauMonte`) : la barre va au bout puis repart du début vers le nouvel alpha (le pupitre et la plaque),
  **l'emblème monte et prend son nouveau chiffre** (`ps-em-monte`, `ps-chiffre`), **la piste se remplit de niveau en niveau** (l'épine
  de chaque colonne, 110 ms l'une après l'autre, le nœud qui s'allume) et vient au niveau atteint ; un message « Niveau 15 · Un niveau
  de plus · ligue Argent » (après celui de la tâche s'il y en a un ; « Tout réclamer » garde le sien).
- **Ton niveau sur la piste est un anneau d'Activité** : son nœud (`.ps-col.ici .ps-nd`, `--p`) montre l'alpha vers le niveau suivant,
  plein, à la couleur de la ligue, sur sa piste opaque ; il se trace à l'arrivée et à chaque niveau gagné (`@property --ps-a`).
  **L'arrivée se joue une fois** : `#ps.ps-arrive` part 2,6 s après le premier dessin (avant, la barre d'alpha se retraçait à chaque
  dessin du pupitre).
- **Une carte du Codex gagnée** (`psCartesReveler`, `psCarteSuivante`, `.ps-rv`) : au milieu de l'écran, **son dos** (frappé du taureau,
  le dédale en filigrane) **se retourne** sur sa face (le médaillon ou l'œuvre, la rareté, le nom, le sous-titre ; un retournement 3D net,
  une petite surcourse, sans reflet), elle se tient un instant (un peu plus pour une rare), puis **file vers l'onglet Collection** en se
  faisant toute petite, et l'onglet se gonfle. Elle ne prend pas la main (`pointer-events:none`, `aria-hidden`) ; un lecteur d'écran
  l'entend (`#ps-rv-sr`). Trois au plus d'affilée, puis un message ; rien pendant l'ouverture d'un coffre, la fiche d'une carte ou la
  fin de saison (elles la montrent déjà).
- **Une ligne redessinée en pleine animation** (un autre dessin juste après) reprend là où elle en était (`PSU.anims`, `--ps-dt`).
- **Mouvement réduit** (`html.v2-calme`, `prefers-reduced-motion`) : rien ne file, rien ne se retourne, rien ne monte ni ne glisse, le
  pouce saute, les chiffres sont posés tels quels.

## Les défauts relevés au téléphone

- **La barre collée** (« Tout réclamer » et le pupitre transparaissaient au-dessus des onglets) : « collée » se lit à chaque défilement,
  là où est la barre (`psPlqEtat`, une image au plus par défilement ; plus d'observateur qui l'estimait d'après le pupitre) ; **l'étagère
  monte jusqu'en haut de l'écran** (derrière la barre de la Communauté aussi), paraît d'un coup et **ne laisse pas toucher ce qu'elle
  cache** (`pointer-events:auto` une fois collée).
- **La barre d'onglets de la Communauté en bas** (`plein.css`, `plein.js` — pour toute la Communauté) : **le bas de l'écran s'efface
  dans le noir sous elle** (`#cmx-fondu`, le bord de défilement d'iOS 26 ; `#EBEBF0` en clair), la capsule en verre plus dense ; **les sept
  noms entiers** (10 px, 9,5 à 374 px et moins, la capsule plus près des bords : plus de « Comp… ») ; **le pouce de la rubrique suit la
  capsule** quand elle se fait petite ou grande (`cmxPilSuivre` : il restait sous la rubrique voisine).
- L'icône du Cyclope, les pastilles rouges : plus haut.

## Le mode clair (`clair.css`)

Le pouce des deux barres blanc à l'ombre d'iOS (et le nom choisi en noir) ; « +40 α » et les pastilles de « Tout réclamer » en verre
blanc ; l'explication du ⓘ sur le gris du fond groupé ; la carte qui se retourne reste un objet sombre ; le fondu du bas dans le gris de
la page.

## Le poids

`index.html` : +54 Ko (16 661 967 → 16 716 326 octets), jumelles du clair comprises.

## Piège relevé en chemin

Un commentaire CSS juste avant une règle `@` (`@media`, `@property`…) trompe `clair.py` (note `clair`) : dans `pass-plus.css` et
`plein.css`, les commentaires de ce chantier sont **dans** leur groupe, ou après lui.

## Tests

`passpro.mjs` (1440 900, 390 844, 360 740 ; `JD_CLAIR=1` ; `JD_DPR=2` pour des captures nettes, `shots/passpro_*`) : les cinq onglets et
leurs pages, les onze pages d'avant, un groupe qui rouvre sa dernière page, les adresses (anciennes et `/boutique`, `/collection`), une
seule pastille par onglet et seulement un geste qui attend, la pastille de la barre de la Communauté qui se tait, le ⓘ (replié, déplié,
gardé), le pouce et le glissé (dans les deux sens, une page du même onglet, un filtre qui ne glisse pas, le doigt), le clavier, la
hiérarchie du Codex, `psArtHTML`, le Cyclope, la barre collée (l'étagère jusqu'en haut, rien du pupitre au-dessus des onglets, collée
et étagère ensemble à chaque hauteur), au téléphone le fondu du bas, les noms entiers et le pouce de la capsule petite ; les
animations (une tâche, « +40 α », le compteur, les Mint’or, un niveau, une carte, « Tout réclamer ») puis leur absence en mouvement
réduit ; des captures de chaque page. Adaptés aux cinq onglets : `minotorpass.mjs`, `pass.mjs` (`ong(page)` : l'onglet puis la page),
`passmarche.mjs` (la pastille de la Boutique), `adresses.mjs` (`#ps-s-coffres`).
**Relevé le 8 novembre 2026** (au retrait des ambiances, sans lien avec lui) : « le compteur a défilé jusqu'au nouveau total (1 740) »
échoue en 1440 900 et 390 844, **aussi sur le commit d'avant** (8c31a32) — la réclamation d'une tâche fige la page environ 1,3 s, le
compteur ne part qu'à 2,2 s et le test le lit à 2,05 s (1 714). À regarder : le temps du dessin après une réclamation, ou l'attente
du test. Revu le même jour (l'ouverture des coffres, note `communaute-pass-ouverture`) : instable, sur cc1fadb aussi (trois
échecs sur cinq) — le compteur lu à 1 710 ou 1 715 au lieu de 1 740, il y arrive 0,1 à 0,25 s plus tard.

## À valider avec l'utilisateur

- Les cinq onglets et ce qu'ils rangent (les Quêtes et l'Oracle dans Défis, le Codex dans Collection, la Néo-Agora dans Boutique,
  Ma carte et le Grand Livre dans Profil) ; toucher l'onglet ouvert qui revient à sa première page ; le glissé au doigt.
- Au téléphone : la carte de trader hors du pupitre (dans Profil → Ma carte) ; la pastille en point.
- Le ⓘ à la place des phrases d'explication ; les chiffres choisis sous les titres.
- Les durées : la pastille qui file (0,6 à 0,8 s), la carte qui se retourne (1,2 s, tenue 1,6 à 2 s), le pouce (0,5 s), le glissé (0,38 s).
- Les Divines et Primordiales en grand dans l'album et le Trésor.
- Le fondu du bas de l'écran sous la barre d'onglets de la Communauté (toutes ses rubriques).
