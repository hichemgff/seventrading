---
paths:
  - "outils/communaute/{pass,pass-donnees,pass-cosmetiques,pass-3d,pass-marche,pass-carte,pass-cles,mentions}.*"
  - "outils/tests/pass.mjs"
  - "outils/tests/passdemo.mjs"
  - "outils/tests/passmarche.mjs"
  - "outils/tests/mentions.mjs"
---
# Le Pass de la Communauté (partie 2) : le Pass inspiré du Prop Pass de Lucid

Suite de la note `communaute-pass` (qui approchait 40 000 caractères), mêmes chemins, élargis aux nouveaux fichiers du Pass.

Demande de l'utilisateur, 31 octobre 2026 (cinq captures du Prop Pass de Lucid à l'appui) : « analyse ce que fait Lucid Trading pour
t'inspirer pour le Prop Pass et fais-moi un truc exceptionnel, c'est hyper important ; adapte ça à Minotor Trading, bien évidemment
avec notre design ; ne modifie pas des choses que je ne t'ai pas données à faire ». Le 29 octobre, il avait refusé un nouveau design :
**tout s'ajoute dans le langage d'aujourd'hui** (verre, tuiles grises, la rareté dans son seul point de couleur, une seule capsule
d'or « Tout réclamer », le vocabulaire mythologie × trading × futur, la 3D des coffres) ; rien n'est retiré.

Décisions du chef de projet (elles priment sur la spécification) : **pas de compte à rebours vivant** (« compte à rebours de jours »
est dans ce que l'utilisateur a retiré) — le pupitre garde « encore N jours » et ajoute la date de fin, la plaque dit la date ou
rien ; **pas d'alerte de fin de saison** — **rien ne se perd** : au changement de saison, ce qui restait à réclamer est remis
d'office (`psFinale`, lot 5).

Le travail est découpé en lots : **P1** (les fondations et la saison en grand, ci-dessous), puis P2 (les coffres en grand, le coffre
3D, les clés secrètes), P3 (le trésor en grand, les avatars, typographies et ambiances, « Ma carte »), P4 (le marché des traders),
P5 (les travaux, les insignes, la fin de saison). Chaque lot ajoute sa section ici.

## Lot 1 — Les fondations et la saison en grand (31 octobre 2026)

### Les fondations (`pass-donnees.js`)

- **L'état** (`psEtat`) normalise aussi `mk`, `mkVu` (le marché), `cles` (les clés secrètes), `sai` (les compteurs de la saison),
  `ins`, `insVu` (les insignes) : des objets ; **une clé inconnue n'est jamais effacée** (un appareil plus récent a pu l'écrire).
- **La version 2** (`psDepartV2`, `PS_DEPART2`) : une seule fois, les trois objets de départ qui manquent — `a-taureau` (un avatar),
  `p-systeme` (une typographie), `m-olympe` (une ambiance) —, **jamais portés d'office**, un mouvement au Grand Livre (`k:'depart2'`,
  « De nouveaux objets de départ : un avatar, une typographie, une ambiance »), puis `P.v = 2` et l'écriture. **Tant que le catalogue
  ne les connaît pas** (`psDepart2Prets` : `psObjet` de chacun ; le lot 3 les ajoute à `PS_OBJ`), rien ne se donne et la version
  attend — jamais un objet inconnu. Un Pass neuf naît en version 2, les trois dans le cadeau de bienvenue, sans ce mouvement.
- **`psObjet(id)`** ne rend que les propres clés du catalogue (« constructor », « __proto__ » lus dans le document d'un autre ne
  sont pas des objets).
- **Les compteurs de la saison** (`psSai(P, S)` → `P.sai[saison] = {dj, ds, dm, sw, co, mk, tr:[]}`) : défis du jour, de la semaine,
  du mois réclamés, semaines aux trois défis (quand `tout` de la semaine passe à 1), coffres ouverts (`psCoffreOuvrir`), échanges au
  marché (lot 4), travaux réclamés (lot 5). À vie : `tot.defJ`, `tot.defS`, `tot.defM` (le succès « Le Défieur », lot 5).
- **Posséder** (`psPossede(P, id)`) : dans le trésor, ou déposé au marché (une trace `P.mk` en `k:'v'`, `e` = `envoi` ou `ouvert`,
  `o` = l'objet). Un doublon se compte ainsi partout : `psDonner`, `psCoffreOuvrir`, `psAcheter`, `psAchatBtn` (« À toi ») ;
  `psNbObjets(P)` (le trésor et les dépôts, chacun une fois) fait « Le trésor de Crésus ».
- **`psSauverVite()`** : l'écriture de `psSauver` sans les 1,2 s d'attente (celle qui attendait n'a plus lieu ; même repli sur
  `saveUserData`) — pour un dépôt au marché ou une clé secrète.
- **`psAlphaEntre(de, a)`** : l'alpha gagné entre deux jours compris, jour par jour comme la saison, sans tenir compte d'elle
  (`psAlphaEntre(S.de, aujourd'hui)` redonne l'alpha de la saison) ; `psMoisAvant(iso)` = `{k, de, a}` du mois d'avant. **`psElaguer`
  garde désormais le mois d'avant en entier** (en plus de la saison et de sa semaine d'avant) : son alpha se publie (`mp`).
- **Ce que voient les autres** (`public/{uid}.pass`, version 2) — `psPublic` publie en plus :
  - dans `eq` : `a`, `p`, `m` (avatar, typographie, ambiance : un objet à soi **du bon genre**, `PS_EQ_T`), `in` (trois insignes au plus,
    gagnés), `ch` (quatre chiffres au plus, `PS_CHIFFRES` : pay, chal, fil, sv, dj, su, no, ins ; par défaut `PS_CHIFFRES_DEF`) —
    `psEqPublic(P)` ;
  - `k` : `{dj (défis du jour de la saison), su (paliers de succès pris), no (objets possédés)}` — `psChiffresK` ;
  - `wp` : `{k : le lundi d'avant, g}`, `mp` : `{k : le mois d'avant, g}` (`psAlphaEntre`), `sp` : `{s, n, g, l}` de la saison d'avant
    (`P.hist`, `psSp` ; rien en saison 1) ;
  - `ins` : les 24 derniers insignes (`psInsListe`, au format `PS_INS_RE` : `w1:2026-10-19`, `m3:2026-10`, `s10:S1`, `lg:or:S1`).
  `psLirePublic` relit tout **en le vérifiant** (un objet du mauvais genre ou inconnu, un insigne mal formé, un chiffre inconnu ne
  passent pas ; les nombres bornés, `psEntier`) ; comme `eq`, ces champs restent lisibles d'une saison à l'autre. `psDe(moi)` rend la
  même forme (sans `wp` ni `mp` : `psAlphaEntre`) et la garde tant que le calcul est le même (`PS.deMoi` : elle sert à chaque photo).

### La barre collante : sous la barre de la Communauté, jamais dessous (`pass.js`, `pass.css`)

- **Le bug** (relevé le 31 octobre 2026) : en plein écran, les onglets collants du Pass passaient sous la barre de la Communauté
  (`--cmx-h` n'était défini nulle part ; mesure : des onglets à 8 px sous une barre de 64 px). Désormais **`psCmxH()`** (appelée par
  `psApres`, au redimensionnement — un seul écouteur — et quand la Communauté entre en plein écran ou en sort : `cmxEntrer` /
  `cmxSortir` enveloppées) pose sur `#ps` **`--cmx-h`** = le bas de ce qui est collé en haut de l'écran (`psBarreHaut` : la barre de la
  Communauté ; sinon la barre de l'app et sa bande défilante) et **`--ps-pile`** = le bas de la barre du Pass (la carte du trésor,
  `.ps-col-c`, se colle dessous).
- **`.ps-barre`** (sticky, sous la barre de la Communauté) enveloppe **la plaque** et **les onglets** ; les onglets ne collent plus
  eux-mêmes. La place de la plaque est gardée au-dessus des onglets collés (`--ps-plq-place` : 54 px, 50 au téléphone) : quand elle
  paraît, **rien ne bouge dans la page**. Collée (`#ps.colle`), la barre a **son étagère** (`.ps-barre::before` : le noir de la page —
  `#EBEBF0` en clair —, du bas de la barre de la Communauté au bas des onglets, puis un fondu de 18 px) : la page qui défile s'efface
  dessous, comme sous le bord d'une barre d'iOS ; la plaque et les onglets collés sont sur un verre épais (lisibles même sans flou).

### Ta plaque de trader (la plaque collée en haut du Prop Pass de Lucid)

- **`psPlaqueHTML(C)`** dans `#ps-plq` (`role=region`, « Ta plaque de trader », `hidden` et `inert` tant que le pupitre est là) : ta
  photo dans son cadre (32 px, `cmAv`), ton pseudo (`.ps-plq-ps`, où le lot 3 posera la typographie), « Niv. 11 · Argent » (le point à
  la couleur de la ligue ; « Niveau 11, ligue Argent » pour un lecteur d'écran), la barre vers le niveau suivant (160 px, `role=img` :
  « 1 690 alpha · niveau 12 dans 158 »), « 1 690 α », tes deltas, **la fin de la saison** (« Saison 1 · jusqu'au 31 janv. 2027 » —
  une date, jamais un décompte) et, s'il reste des récompenses, **« Tout réclamer · 39 »** : la seule capsule d'or à l'écran (celle du
  pupitre est partie), `aria-label` « Tout réclamer : 39 récompenses », `psPlqTout` (le même geste ; quand la capsule s'en va, le
  focus va à l'onglet ouvert). Redessinée dans `psMajVue` en comparant les chaînes.
- **Elle paraît quand les onglets se collent** (`psPlqSuivre` : un `IntersectionObserver` sur `#ps-salle`, la ligne = la barre de la
  Communauté + 8 px + la place de la plaque − l'écart du pupitre) et s'en va quand le pupitre revient (`psPlqMontrer` : un fondu de
  200 ms à l'arrivée, 170 ms au départ, rien en mouvement réduit ; le focus ne reste pas dans une plaque qui part).
- **Au téléphone** (640 px et moins) : 44 px, sans pseudo ni date, la barre plus courte (56 px environ), « Tout réclamer » en **rond de
  40 px** (la spécification disait 36 : les cibles au doigt font 40 px dans Minotor). De 641 à 980 px, sans la date.
- **En clair** (`clair.css`) : le verre blanc et un filet ; la photo et son cadre gardent leurs couleurs (`.ps-plq-av` reste sombre).

### Le pupitre, la saison en grand

- **La saison** : « Saison 1 · Le Labyrinthe quantique · encore 93 jours · jusqu'au 31 janvier 2027 » (`<time datetime>` de la fin ;
  au téléphone, la date passe à la ligne). **Jamais un compte à rebours** (décision 1).
- **« Voie d'Ariane ouverte jusqu'au niveau 26 »** (`psArianeHTML`, `.ps-ar` sous la ligue ; l'équivalent du « Premium unlocked » de
  Lucid, gagné par la Discipline, jamais payé) : `psArianeJusqua(fils)` = le plus haut niveau dont la récompense d'Ariane est à
  portée (`psFilRequis(n) ≤ fils`) ; « … jusqu'au bout » à 60 fils, « La voie d'Ariane s'ouvre au premier bilan de Discipline » sans
  bilan ; bulle et lecteur d'écran : « Tes bilans de Discipline ouvrent la voie d'Ariane : 3 bilans pour 5 niveaux ».
- **« Tout réclamer »** (le pupitre et la plaque) porte la bulle **« Rien ne se perd : ce que tu n'as pas réclamé t'est remis à la fin
  de la saison »** (`PS_RIEN_SE_PERD`, décision 2 ; la remise elle-même est `psFinale`, lot 5).

### La piste en grand

- **Des colonnes de 196 px** (168 de 641 à 980 px, 148 au téléphone), trois lignes fixes (variables de `.ps-pw` : `--ps-ra` 236 px,
  `--ps-re` 64, `--ps-rb` 200 ; au téléphone 208, 56, 184) : **la voie du trader** en haut, **l'épine** au milieu (`.ps-ep` : la ligne
  de progression passe en son milieu, `::before`), **la voie d'Ariane** en bas ; les étiquettes des voies (`.ps-pl`) sur les mêmes
  lignes.
- **Le nœud** (`.ps-nd`, 36 px) : passé, plein **à la couleur de la ligue du niveau** (`.ps-col.l-<ligue>` → `--lc` : Bronze du 1 au 9,
  Argent du 10 au 24, Or, Orichalque, Adamant, Minotaure) et coché ; le tien, un anneau de 40 px et son numéro ; à venir, le numéro
  gris et **dessous l'alpha qu'il demande** (`.ps-nd-s` : « 1 848 α » ; « 1 848 alpha de la saison pour le niveau 12 » pour un lecteur
  d'écran).
- **Une carte** : l'aperçu en grand (104 px ; 76 sur la voie d'Ariane ; l'objet `psApercuHTML(id,'m')` agrandi, le coffre par
  **`psCoffreVisuel(t, taille)`** — aujourd'hui le dessin `psCoffreSVG`, le lot 2 y branche le portrait 3D —, la pièce Δ de 64 px),
  **son genre** (`.ps-rc-k` : Cadre, Bannière, Titre, Citation, Certificat, Coffre, Deltas), le nom sur deux lignes, la rareté (son seul
  point de couleur), l'état (Réclamé · Réclamer · 16 / 18 · Niveau 12). Les classes `.ps-col`, `.ps-rc.a/.b`, `.e-pret`, `.ps-recl`, le
  clavier (← → entre les « Réclamer », Début, Fin) et `psPisteCaler` n'ont pas changé.

### Ta récolte d'alpha (l'« Aura Farm » de Lucid)

- Une section entre la piste et « Les grandes récompenses » (`psRecolteHTML`) : « Les défis du jour et tes premiers pas : tout ce que
  tu fais ici compte dans ta saison. » — les trois défis du jour, puis deux premiers pas qui restent (ceux à réclamer d'abord) ; une
  ligne = un rond (coché en vert quand c'est fait : le rond plein des Rappels), le titre (barré en gris une fois réclamé), « Fait ·
  ajouté à ton alpha » / « Fait · à réclamer » / « 1 / 2 » / « À faire », les récompenses, « Réclamer » (`psRkClic` : le focus reste
  dans la récolte) ou « Y aller › ». En pied, « Tous les défis › » et la note « Ce que Minotor lit dans tes données compte quand tu
  ouvres l'app ; tes gestes dans la Communauté comptent tout de suite. »

### Pour les lots suivants

- Lot 2 : remplacer le corps de `psCoffreVisuel` (le portrait 3D) ; les coffres de la piste y passent déjà.
- Lot 3 : ajouter à `PS_OBJ` les objets de `PS_DEPART2` (la version 2 se donnera d'elle-même), les genres `avatar`, `police`,
  `ambiance` (`PS_EQ_T` les attend dans `eq.a`, `eq.p`, `eq.m`), `PS_CHIFFRES` pour « Mes quatre chiffres » ; la typographie du pseudo
  de la plaque (`.ps-plq-ps`) ; une colonne collante sous la barre du Pass : `top: calc(var(--ps-pile) + 14px)`.
- Lot 4 : `P.mk` (les traces) et `psPossede` ; `psSauverVite` ; `psSai(P).mk`.
- Lot 5 : `psAlphaEntre`, `wp`, `mp`, `sp`, `ins` publiés et vérifiés ; `P.ins` / `P.insVu` ; `psSai(P).tr`, `dj`, `sw` ;
  `tot.defJ` ; `PS_RIEN_SE_PERD` (la bulle de « Tout réclamer » annonce `psFinale`).

### Tests (lot 1)

`pass.mjs` (1440 900, 390 844, `JD_CLAIR=1`) : en plus de l'existant — la saison et sa date de fin, rien qui bouge (pas de compte à
rebours), la voie d'Ariane (26 pour 16 fils ; 0, 1, 3, 5, 59, 60, 200 fils), la bulle « Rien ne se perd » ; la piste en grand
(196 / 148 px, l'ordre des voies et le nœud sur la ligne, « 1 848 α » sous le 12 et un seuil sous chaque niveau à venir, l'anneau de
40 px, la couleur de la ligue de chaque niveau, les aperçus de 104 / 76 px, le genre de chaque récompense, les étiquettes alignées,
`psCoffreVisuel`) ; la récolte (les trois défis du jour, deux premiers pas, les états, réclamer et le focus, « Tous les défis ») ; **la
barre collante** (après un défilement de 900 px, `elementFromPoint` au centre des onglets rend un élément des onglets, sous la barre
de la Communauté) et **la plaque** (cachée en haut, visible et non recouverte en bas, une ligne de 48 / 44 px, une seule capsule
d'or à l'écran, son libellé, le niveau, l'alpha, les deltas, la date ; au téléphone le rond de 40 px ; son « Tout réclamer » qui
ramène `psAReclamer().n` à 0 et garde le focus ; partie quand on remonte) ; les compteurs de la saison après « Tout réclamer » et
un coffre ouvert ; **les fondations** (l'état normalisé et une clé inconnue gardée, la version 2 — rien d'inconnu, une seule fois,
rien de porté, un Pass neuf —, `psPossede` et le doublon, `psSauverVite`, `psAlphaEntre` et le mois d'avant gardé, `psPublic` et
`psLirePublic` vérifiés, le Pass de QuantKid). `passdemo.mjs` donne aux traders simulés `wp`, `mp`, `ins` (QuantKid : champion de la
semaine d'avant), `k` et, pour le lot 3, `eq.a`, `eq.p`, `eq.m` (QuantKid : a-cyber, p-cyber, m-cnossos ; SniperNQ : p-inscription —
écartés tant que le catalogue ne les connaît pas).

### À valider avec l'utilisateur (lot 1)

- La plaque collante et son étagère (la page qui s'efface sous la barre du Pass) ; la date de fin à droite de la plaque.
- La piste en grand : colonnes de 196 px, la ligne aux couleurs des ligues, « 1 848 α » sous chaque niveau à venir.
- « Voie d'Ariane ouverte jusqu'au niveau N » ; la récolte d'alpha (trois défis du jour, deux premiers pas) ; la bulle « Rien ne se
  perd » de « Tout réclamer ».
- Au téléphone, « Tout réclamer » en rond de 40 px dans la plaque.

## Lot 3 — Le trésor en grand, les avatars, les typographies, les ambiances et « Ma carte » (31 octobre 2026)

### Les trois nouvelles familles (`pass-cosmetiques.js`)

- **Les avatars** (`t:'avatar'`, emplacement `a` ; `PS_AV` : le glyphe — un symbole blanc de `jdSF`, ou le sceau du taureau — et
  les couleurs du fond pour l'image ; le fond lui-même est en CSS, `.ps-a-…{--av-bg}`), douze : Taureau de Minotor (Mortel, départ,
  le sceau), Sablier de Chronos, Feu de Prométhée (Mortel), Lune d'Artémis, Soleil d'Apollon, Boussole d'Ulysse (Héroïque), Œil
  d'Argus, Foudre de Zeus (Titan), L'Égide, Marteau d'Héphaïstos (Olympien), Oracle de Delphes (Divin), Cyber-Minotaure
  (Primordial : le sceau sur une grille néon). **Un avatar porté remplace la photo partout dans la Communauté** (le Fil, les
  commentaires, le profil, le Classement, Explorer, la liste des @, la plaque, « Côte à côte ») : les enveloppes de `cmAv` et de
  `sfAvatar` passent par **`psHabiller`** (un seul `psEqDe` : l'avatar, `psAvatarForce` — la balise d'origine, image ou initiales,
  devient une pastille aux mêmes classes et aux mêmes attributs, son clic compris : `jd-av ps-avt ps-a-…` —, puis le cadre).
  `psAvBrut` le pose aussi ; **`psAvNu`** donne la photo nue (la carte pose elle-même ce qu'elle montre). « Ta photo » (retirer) la
  rend, ou les initiales. **« Modifier le profil »** montre la vraie photo (celle qu'on change) et une ligne dit que l'avatar du
  Pass la remplace dans la Communauté (`psEditPhoto`, `spEditer` enveloppée).
- **Les typographies** (`t:'police'`, `p` ; `PS_POL` : la famille, la graisse, l'italique, `k` le facteur de taille), neuf :
  Système (Mortel, départ), Hoplite (Oswald 600, Mortel), Terminal (JetBrains Mono 700) et Inscription (Cinzel 700, Héroïque),
  Quantique (Space Grotesk 700) et Néon de Cnossos (Orbitron 700, Titan), Olympe (Playfair Display italique 800, Olympien), Oracle
  (Cinzel Decorative 700, Divin), Cyber-Minotaure (Monoton, Primordial). **Google Fonts à la demande** (`psPoliceCharger` : une
  balise `link[data-ps-pol]` par police, `display=swap`, et une promesse que l'image de la carte attend ; hors ligne : le système).
  **Seulement le pseudo** de la carte de trader (`.ps-tc-ps`), de la plaque (`.ps-plq-ps`), du podium (`.cc-pod-ps`, `comparer.js`,
  `psPolCls`) et de l'en-tête du profil — sans toucher `fil.js` : `psSceauDe(uid)` pose `data-pol` sur le sceau (ou un repère caché
  sans niveau) et `.cm-ig-l1 h2:has(>[data-pol="p-…"])` prend la police (la série garde celle du système) ; **jamais le Fil** (le
  sceau d'un pseudo du Fil, `cls` `mini`, n'en porte pas). Classe `.ps-pol.ps-p-…`, `--pol-k` (une police large se fait plus
  petite). **Piège** : apple.css impose la police système partout (`html.v2 :is(body *, #ap#ap#ap#ap) { font-family … !important }`)
  — les règles des typographies passent donc par `html.v2 :is(…, #ap#ap#ap#ap#ap)` (les citations en Cormorant Garamond, elles,
  s'y perdent depuis toujours : pas touché).
- **Les ambiances** (`t:'ambiance'`, `m` ; `PS_AMB` et les classes `.ps-m-…`, en **triplets r,g,b** que le mode clair ne retouche
  pas : `--amb-a` l'accent, `--amb-l` (et `--amb-l2`) la lueur, `--amb-n1` / `--amb-n2` la nappe), huit : Nuit de l'Olympe (Mortel,
  départ), Aube d'Éos (Mortel), Égée profonde et Marbre du Parthénon (Héroïque), Forge d'Héphaïstos et Pourpre de Tyr (Titan), Or de
  Midas (Olympien), Néon de Cnossos (Divin : bleu électrique et magenta). **Ce qu'elle habille, et seulement cela** : ta carte de
  trader (l'accent de la barre d'alpha et du filet des chiffres, `.ps-tc.ps-amb`), **le haut de TON Pass** (`.ps-salle.ps-amb::before`,
  une nappe sous le mot géant, à .55 ; .22 en clair), **ta plaque** (une lueur à gauche ; `psAmbMaj` suit ce que tu portes) et tes
  images partagées (la carte : la nappe et l'accent ; le bilan de saison du lot 5 : `PS_AMB`, `psAmbDe`). Jamais le vert ni le rouge
  d'Apple, jamais l'or de l'action principale (#F3DC8A, le texte #F1DB94 et le fond de la capsule d'or) ni un écran de l'app : le test
  veut chaque accent et chaque lueur à plus de 40 (distance RVB) de chacun, et les mêmes valeurs dans `PS_AMB` et les classes
  `.ps-m-…`. **Or de Midas** est un or blanc (accent 236,230,212) et un vieil or sourd (lueur 196,160,120) : sa première teinte était
  l'or de la marque, une barre d'or plein à côté de « Tout réclamer » (relecture du 31 octobre 2026).
- `PS_TYPES` a huit genres ; `PS_TYPE_NOM` ; `psRetirer` (a, p, m : plus rien de porté) ; la vitrine de la Néo-Agora se filtre aussi
  par avatar, typographie et ambiance (`PS_AG_F`) ; les familles entrent dans les tirages des coffres et la vitrine (les chances par
  objet baissent un peu ; prix et chances par rareté inchangés). **La version 2 donne désormais les trois objets de départ** (le
  catalogue les connaît : un Pass v1 les reçoit une fois, un Pass neuf naît avec — vérifié par `pass.mjs`). `psObjSource` connaît
  `excl:'T13'` (« Le treizième travail de la saison », lot 5). Le 14e premier pas : **« Personnalise ta carte (avatar ou
  typographie) »** (`pp-carte`, 80 Δ, `aller:'carte'` ; fait quand tu portes un avatar ou une typographie autre que Système).

### La carte de trader, en entier

- Son avatar, la typographie du pseudo, l'accent de l'ambiance, **« Mes quatre chiffres »** (`eq.ch` ; `psChiffresCles` : un à quatre
  parmi `PS_CHIFFRES`, ceux de départ sinon ; `psChiffresVal` : pour soi le calcul d'ici — `socStats` gardé tant que le calcul du Pass
  est le même, `psStatsMoi` —, pour un autre son profil public et `pass.k` ; jamais un montant ; `.ps-tc-k` sur une à quatre
  colonnes) et **ses insignes** (`eq.in`, trois au plus : `.ps-tc-in`, un médaillon gris au symbole blanc et le point d'or, d'argent,
  de bronze ou de la ligue ; `psInsNom` : « Champion de la semaine du 19 oct. », « Podium du mois d'octobre 2026 », « Ligue Or · saison
  1 » — le lot 5 peut les remplacer).
- **`psCarteDe(uid, cls, sur)`** : `sur = {f, id}` montre un objet **sans le porter** (l'aperçu du trésor, le survol de « Ma carte » ;
  `id` vide = sans).
- **L'image** (`psCarteImage`) : l'avatar avec son fond et son glyphe (`psCvAvatar` ; le taureau : son image), le pseudo dans sa
  typographie (attendue), la nappe et l'accent de l'ambiance.

### Le trésor en grand (`psCollectionHTML` de `pass.js` ; l'aperçu dans `pass-carte.js`)

- La grille reste ; en plus, **un filtre de rareté** (`.ps-seg` radiogroup « Toutes · Mortel · … · Primordial », `PSU.rar`), un
  **interrupteur maison « Seulement les miens »** (un bouton `role=switch`, `.ps-sw` au dessin d'iOS : rien de natif, `PSU.miens`)
  et les trois nouveaux genres (« Sans » : « Ta photo » pour un avatar, « Sans ambiance » ; pas de « Sans » pour la typographie,
  Système est sa base). Un filtre ou l'interrupteur qui redessine l'onglet garde le focus (`psOnglet` le rend par l'identifiant).
  **Au-dessus du téléphone (641 px et plus), les genres et les raretés passent à la ligne au lieu de défiler** (ils étaient coupés
  dès 1 280 px, sans barre ni indice, hors d'atteinte d'une molette) : jusqu'à 1 400 px, les huit genres en deux rangées de quatre
  (`#ps-col-seg` en grille) ; jusqu'à 1 300 px, la rareté prend toute la ligne et l'interrupteur passe dessous, à droite ; au
  téléphone, le défilement au doigt reste. La vitrine de la Néo-Agora (neuf filtres) tient à toutes ces largeurs, inchangée.
- **La vignette de chaque carte est un bouton** (« Voir Pourpre de Tyr en grand », `aria-pressed`, `#ps-ob-v-<id>`, `.ps-ob.vu` cerclé
  de gris ; `pscVoir`) ; porter et vendre restent des boutons à part.
- **La colonne « Aperçu »** (`#psc-apc`, collée sous la barre du Pass ; `pscApercuPanneau(id)`, `PSU.vu`) : l'objet **en situation** —
  un cadre sur ta photo de 160 px et dans une ligne du Fil ; une bannière, un titre, une citation, un avatar, une typographie ou une
  ambiance **sur ta carte entière** ; un habillage **sur TON VRAI certificat** (ci-dessous) —, puis la rareté et le genre, le nom en
  grand, « Tu le portes · … » / « À toi · … » / « Pas encore à toi », et les gestes : **Porter** ou **Retirer** (un seul identifiant,
  `psc-ap-g1` : le focus y reste), **« Vendre à la Néo-Agora · Δ 240 »** (`psVendreClic`, inchangé : 40 %), **« Mettre en vente au
  marché »** seulement si `psmVendreOuvrir` existe (lot 4 ; `psmEchangeable` si elle existe, sinon ni départ ni exclusif) ; pour un
  objet qu'on n'a pas, **« Où le trouver »** (`psObjSource`), « À la Néo-Agora aujourd'hui · Δ … › » s'il est dans la vitrine, et
  « N annonces au marché dès Δ … › » si `psmEnVente(id)` existe (lot 4). Un lecteur d'écran entend l'aperçu (`#psc-vif`).
  **Une ambiance se montre dans sa nappe** (`pscAmbEnv` : `.psc-ap-amb.ps-m-…`, la nappe du haut de ton Pass à .55, .22 en clair —
  l'accent seul de la barre d'alpha ne la montrait presque pas ; dans la colonne, la nappe déborde sur les côtés pour que la carte
  garde la largeur des autres aperçus). **« Vendre à la Néo-Agora »** passe par `pscVendre` : le bouton s'en va avec l'objet, le focus
  va au titre de l'aperçu (`#psc-ap-h`, `-sh` dans la feuille ; `tabindex=-1`, sans anneau), sinon à la vignette — jamais au corps de
  la page ; « Garder » le laisse sur le bouton.
- **Jusqu'à 980 px (le téléphone), une feuille du bas** (`pscFeuille`, `cmCalqueOuvrir`) avec le même aperçu ; Échap ou la croix
  rendent le focus à la vignette (`CM.feuilleRetour` recalé après chaque dessin, `pscApres`) ; la feuille suit ce qui change
  (`pscFeuilleMaj`).
- **L'aperçu du vrai certificat** (`pscCertSource`, `pscCertDessiner`, `pscCertPoser`) : `vcDessiner` dessine le certificat de **ton
  dernier payout**, sinon de **ton dernier challenge validé**, sinon **un exemple** (« Exemple » sur l'image — firme, compte et numéro
  « EXEMPLE », jamais un vrai — et dans l'aperçu), `record:false` (l'or du record cacherait l'habillage), l'habillage passé **dans
  `C.psK`** (l'enveloppe de `vcTon` l'accepte même sans le posséder ; un état global aurait habillé un certificat dessiné ailleurs au
  même moment) ; 150 ms d'attente entre deux dessins, les quatre derniers gardés (un canevas 1 080 × 1 350 posé tel quel) ; « Ton
  dernier payout, avec cet habillage. » et « Pour tes prochains certificats : ceux déjà publiés gardent leur habillage. »

### « Ma carte » (`pass-carte.js`, préfixe `psc`, état `PSC` ; huitième onglet, entre Trésor et Succès)

- **À gauche, une liste groupée d'iOS en dix sections** (`PSC_SEC`, `.psc-row` : la tuile, le libellé, ce que tu portes, le chevron,
  `aria-expanded`) : **Pseudo** (« Modifier dans Ta présence » → `psAller('presence')` : le pseudo n'est pas unique dans Minotor),
  **Avatar**, **Cadre**, **Bannière**, **Typographie**, **Titre**, **Citation**, **Ambiance**, **Mes quatre chiffres**, **Insignes** ;
  **une section ouverte à la fois** (Avatar d'office, `PSC.ouv`).
- **Une section d'objets dépliée** : une rangée qui défile (`.psc-opts`), en `radiogroup` — « Sans » s'il a un sens, puis ce que tu
  possèdes de ce genre, du plus rare au moins rare ; **le survol ou le focus montre l'objet sur ta carte sans le porter**
  (`pscSurvol` : « Aperçu · Lune d'Artémis · un clic pour le porter » ; rien pour ce que tu portes déjà) ; ← → ↑ ↓ Début Fin
  parcourent (le focus itinérant), **un clic ou Entrée le porte** (`pscPorter` → `psEquiper` / `psRetirer`, un message le dit ; ce
  que tu portes déjà, même d'office — Système, la bannière de départ —, ne s'écrit ni ne se publie) ; le survol d'une ambiance montre
  sa nappe autour de ta carte (`#psc-carte>.psc-ap-amb`, en marges négatives : la carte garde sa taille et sa place) ; en
  bout de rangée, **« Trouver d'autres avatars › »** (`pscTrouver` : `psmChercher(genre)` si le marché des traders est là, sinon le
  trésor de ce genre, tous ses objets et où les trouver).
- **« Mes quatre chiffres »** : huit bascules (`aria-pressed`, le rang où tu l'as choisi) ; **quatre au plus** (au-delà
  `aria-disabled` et la bulle « Quatre au plus : retire-en un d'abord »), **un au moins** (« Garde au moins un chiffre ») ; `eq.ch`
  dans l'ordre choisi. **Insignes** : ceux que tu as gagnés (`P.ins`), **trois au plus** sur ta carte (`eq.in`) ; sans insigne :
  « Termine une semaine dans le top 10 du Classement de l'alpha pour gagner ton premier insigne. »
- **À droite, ta carte en grand**, collée sous la barre du Pass (`top: calc(var(--ps-pile) + 14px)`), « Partager ma carte » et
  « Télécharger » ; jusqu'à 980 px, la carte en haut (non collée), puis les sections — **porter ou retirer y ramène la carte sous
  la barre du Pass** (`pscMontrer` : `scrollIntoView`, `scroll-margin-top` à la hauteur de la barre ; au téléphone, on portait sans
  voir sa carte). **La consigne suit l'appareil** (`pscConsigne`) : à la souris, « Survole un objet pour le voir sur ta carte, un clic
  pour le porter » ; au doigt (`hover:none`), « Touche un objet pour le porter : ta carte, en haut, le montre » (« en haut »
  seulement jusqu'à 980 px).
- **Le message de « Porter »** (`psToast`) prend la largeur de son texte (`width:max-content`, borné à 92vw et 460 px : placé à
  `left:50%`, il était coincé dans la moitié droite de l'écran, 195 px au téléphone, neuf lignes par-dessus le pupitre) ; la vignette
  d'une typographie y est plus compacte. Au téléphone, le pseudo typographié de la carte suit sa taille (22 px × `--pol-k`, pas 26).

### Pour les lots suivants (lot 3)

- Lot 4 : `psmVendreOuvrir(id)`, `psmEchangeable(id)`, `psmEnVente(id)` → `{n, min}`, `psmChercher(genre)` — chacun pris seulement s'il
  existe.
- Lot 5 : `psInsNom`, `psInsCouleur`, `psInsMiniHTML(id, nu)` ; `PS_AMB` et `psAmbDe(uid)` pour l'image du bilan de saison ;
  `psObjSource` et `T13`.
- Lot 6 (adresses) : l'onglet `carte` attend son adresse (`#communaute/pass/carte`).

### Tests (lot 3)

`pass.mjs` (1440 900, 390 844, `JD_CLAIR=1`), sections « 12 ter » et « 12 quater » : huit genres et 12 / 9 / 8 objets, les trois
objets de départ (v2), le filtre de rareté (et au clavier), « Seulement les miens » (role=switch, le focus reste), la vignette-bouton,
l'aperçu d'une bannière (sur ta carte, « Où le trouver ») et d'un cadre (160 px, la ligne du Fil), « Vendre à la Néo-Agora »,
« Mettre en vente au marché » seulement avec `psmVendreOuvrir`, **l'aperçu du certificat = un canevas de 1 080 × 1 350 dessiné par
`vcDessiner`** (et l'habillage qui le change : Pourpre de Tyr ≠ Labyrinthe vert ; l'exemple sans payout ni challenge), au téléphone
la feuille du bas (Échap rend le focus) ; « Ma carte » : huit onglets dans l'ordre, dix sections, survoler sans porter, porter un
avatar (**le Fil — `#soc-host .ps-avt.ps-a-…` —, ta plaque, ta carte, `psPublic().eq.a`**), au clavier (→, Début, Fin, Entrée), une
section à la fois, **une typographie** (ta carte et ta plaque en Cinzel, la balise Google Fonts, `eq.p` publié), **une ambiance** (ta
carte, le haut du Pass à .55 / .22, ta plaque ; jamais le vert ni le rouge), **quatre chiffres au plus** (un au moins, l'ordre, le
Pass publié), un insigne sur la carte ; jamais de typographie ni d'ambiance dans le Fil ; **le profil de QuantKid** (passdemo :
l'en-tête en Monoton, son avatar Cyber-Minotaure, sa carte des Trophées) ; le podium (sa typographie, son avatar) ; la carte en image ;
le 14e premier pas. Le clic de « Tout réclamer » de la plaque est un vrai clic à l'endroit de la capsule (le « scroll into view » de
Playwright, sur un élément collé, faisait remonter la page : le pupitre revenait, la plaque partait — l'échec venait d'avant ce lot).
`mentions.mjs` et `cminsta.mjs` passent les avatars (`cmAv`, `sfAvatar`). Après la relecture (31 octobre 2026), `pass.mjs` vérifie
aussi : à 1 280 × 800 et 1 024 × 768, chaque genre et chaque rareté du trésor dans la boîte visible de son groupe ; les ambiances à
plus de 40 du vert, du rouge et des ors de l'action, le CSS et `PS_AMB` d'accord ; le message d'un avatar, d'une typographie et d'une
ambiance centré, en trois lignes au plus ; le pseudo typographié de la carte (26 px × k, 22 au téléphone) ; recliquer « Système »
(rien ne s'écrit) ; l'aperçu d'une ambiance dans sa nappe (le trésor) et son survol (la carte garde sa taille) ; vendre depuis
l'aperçu (le focus au titre) ; la consigne au doigt ; au téléphone, la carte qui revient après « Porter ».

### À valider avec l'utilisateur (lot 3)

- Les 29 objets, leurs noms et leurs raretés (l'avatar, la typographie et l'ambiance de départ pour tous) ; les dessins des avatars.
- Les polices chargées chez Google Fonts à la demande (une requête vers Google à la première typographie vue).
- L'avatar qui remplace la photo partout dans la Communauté, et la ligne qui le dit dans « Modifier le profil ».
- La nappe d'une ambiance dans le haut de ton Pass et ta plaque (elle frôle la règle « sans lueur » ; limitée au Pass et à la carte).
- L'onglet « Ma carte » : dix sections, une ouverte à la fois (Avatar d'office), le survol qui montre sans porter ; la feuille du bas
  jusqu'à 980 px ; l'exemple de certificat quand il n'y a ni payout ni challenge validé.
