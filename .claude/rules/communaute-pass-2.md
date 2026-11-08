---
paths:
  - "outils/communaute/{pass,pass-donnees,pass-cosmetiques,pass-3d,pass-marche,pass-carte,pass-cles,mentions}.*"
  - "outils/tests/pass.mjs"
  - "outils/tests/passdemo.mjs"
  - "outils/tests/passmarche.mjs"
  - "outils/tests/passcles.mjs"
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
- **La version 2** (`psDepartV2`, `PS_DEPART2` ; **deux objets depuis le 8 novembre 2026** : l'ambiance `m-olympe` est retirée avec
  les autres, le Grand Livre dit « un avatar, une typographie » — note `communaute-pass-cosmetiques`, « Les ambiances retirées ») :
  une seule fois, les trois objets de départ qui manquent — `a-taureau` (un avatar),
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
  - dans `eq` : `a`, `p`, `m` (avatar, typographie, ambiance — `m` ni publié ni relu depuis le 8 novembre 2026, les ambiances
    retirées — : un objet à soi **du bon genre**, `PS_EQ_T`), `in` (trois insignes au plus,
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

Tout est branché depuis l'intégration du 31 octobre 2026 (voir « L'intégration des cinq lots », partie 4) ; la liste d'origine :

- Lot 2 : fait (ci-dessous).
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

## Lot 2 — Les coffres en grand, le coffre 3D, la clé secrète (31 octobre 2026)

### La page des coffres (`pass.js` : `psCoffresHTML`, `psCofDetailHTML`, `psCofChoisir`, `psCofTouche`, `psCofApres`)

- **La rangée** (`#ps-cofr`, `role=radiogroup` « Choisir un coffre » ; quatre `.ps-cofc` `role=radio`, focus itinérant, ← → ↑ ↓ Début
  Fin) : le portrait du coffre, son nom, son dieu, **la pastille de prix** en haut à droite (`psDr`), le **×N rouge** (le rouge des
  badges) en haut à gauche. Au téléphone, elle défile (cartes de 150 px aimantées ; le coffre choisi vient dans l'écran, `psCofVoir`).
  `PSU.cof` = le coffre choisi ; d'abord le premier possédé, sinon Hermès (`psCofCourant`). Choisir ne redessine que le panneau.
- **« Une clé secrète ? »** à droite de la rangée (dessous à 980 px et moins) : voir « Les clés secrètes ».
- **Le panneau** (`#ps-cofd`, deux colonnes dès 981 px) : à gauche **la vitrine** (`#ps-cofd-v`, `role=img` ; la 3D posée, « Le coffre
  d'Hermès en 3D », `tabindex=0`, décrite par « Glisse, ou utilise ← et →, pour le faire tourner », la main ; sans 3D, un dessin qui
  ne promet rien — voir « La vitrine et les portraits 3D »), le dieu en `.ps-sur` (`PS_COF_DIEU` : « Hermès ·
  le dieu du commerce », « Ploutos · le dieu de la richesse », « Midas · le roi qui changeait tout en or », « Le Minotaure · le
  gardien du Labyrinthe »), le nom (`h3`, `aria-live`), **la phrase** du coffre, « Ouvrir · ×N » (`ps-recl`, `psOuvrirClic` inchangé,
  s'il y en a) et « Acheter · Δ 300 » (`aria-disabled`, « Il te manque N deltas »). À droite, **« Ce qu'il peut contenir »** : une ligne
  par rareté (point coloré, nom, barre grise #8E8E93 sur #2C2C2E, « 70 % »), puis par rareté « 70 % · 4 objets · 17,5 % chacun » et
  **chaque objet en tuile** (l'aperçu `psApercuHTML(id,'s')`, un titre ou une citation par son symbole, `psCofApHTML` ; son genre, sa
  chance ; « À toi » coché, sinon atténué avec le cadenas) ; la note « Un objet que tu as déjà se change en deltas (40 % de son prix). ».
  **Pas de « ? » comme chez Lucid : Minotor montre tout.** « Où les gagner » reste (et nomme la clé secrète).
- **Les chances** : celles des raretés, `PS_COFFRES[t].tir` (inchangées, 100 % par coffre) ; celle d'un objet = la chance de sa rareté ÷
  le nombre d'objets de **`psCoffrePool(r)`** (`pass-donnees.js`, sortie de `psCoffreOuvrir` : **le tirage et la page lisent la même
  liste** — ni les objets de la piste, `excl`, ni ceux de départ). Format `psPct` (« 70 % », « 3,1 % », « 0,42 % »). Les familles du
  lot 3 s'y ajoutent d'elles-mêmes (les chances par objet baissent).

### La vitrine et les portraits 3D (`pass-3d.js`)

- **`ps3Coffre(T, M, col)`** : le coffre en volume, sorti de `ps3Scene` (→ `{cof, piv, filet, fond, fuite}`) ; **l'ouverture n'a pas
  changé** (même coffre, même scène, même minutage ; `pass.mjs` vérifie `tRev`, `p3d`, `ps3-obj`).
- **La vitrine** (`ps3Vitrine(hôte, t)` → `{t, ang, tourner(da), aller(a), montrer(h), detruire()}`, `PS3.vit`) : le coffre choisi dans
  une scène sombre (#0E0E10, sombre aussi en clair), la lumière de studio (`ps3Studio` : celle de l'ouverture, sans sa couleur), ses
  filets doux à la couleur de la plus haute rareté qu'il peut donner (`ps3Meilleure`), une ombre de contact ; la caméra cadre le
  cylindre qui tient le coffre sous tous ses angles (`ps3Cadre`). **Rien ne tourne seul** : le doigt ou la souris (pointer events,
  `touch-action:pan-y` : la page défile toujours au doigt), ← → de 15° (180 ms), Début = de face ; l'élan d'un geste s'éteint en une
  seconde, **aucun en mouvement réduit**. **Une image n'est dessinée que quand l'angle, la taille ou l'hôte changent**
  (`V.rendre(force)`). Un seul rendu (`PS3.vr`, `ps3VitMoteur` et son `RoomEnvironment`) : un autre coffre refait la scène, la page
  redessinée garde le canevas (`montrer(h)`), **quitter l'onglet** — un autre onglet, une autre rubrique, une autre vue — jette la
  vitrine et son rendu (`ps3VitrineFin` par `psCofQuitter` : `psCofApres` hors de l'onglet, `psTicMaj` quand le Pass n'est plus là).
  Un contexte WebGL perdu : la vitrine rend la main au dessin.
- **L'hôte ne promet de tourner qu'avec la 3D** (relecture du lot 2 : sans 3D, l'aide, la main, `tabindex` et « en 3D » restaient) :
  la page l'écrit en dessin (`aria-label` « Le coffre d'Hermès », `data-l2d`, `data-l3d`, `data-aide`) ; **`V.montrer`** lui pose
  `tabindex=0`, `aria-describedby` (l'aide) et « … en 3D », **`V.delier`** les retire. La main (`cursor:grab`) et `touch-action:pan-y`
  seulement sous `.v3d` ; l'aide cachée (`visibility:hidden`, sans décaler la page) tant que la 3D n'est pas posée, et pas écrite
  du tout quand elle ne viendra pas (`PS3.ko`, `PS3.gl === false`).
- **Un geste coupé** (la page redessinée pendant qu'on glisse : la capture du pointeur part avec l'ancien hôte, sa fin n'arrive
  jamais) : `V.delier` remet le geste à zéro et arrête l'élan ; `lostpointercapture` finit un geste comme `pointerup` ; une souris
  sans son bouton n'entraîne rien (relecture du lot 2 : le coffre tournait ensuite au simple survol).
- **Sans WebGL ou sans three (`PS3.ko`) : le portrait, sinon le dessin** (`.ps-cofd-r`, caché quand la 3D est posée, `.v3d`). three se
  charge à l'onglet Coffres (`psCofApres` → `ps3Prechauffer`), même en mouvement réduit (la vitrine ne bouge pas seule) ; l'ouverture,
  elle, reste en CSS en mouvement réduit.
- **Les portraits** (`ps3Portraits` → `ps3Portrait(t, E)`) : les quatre coffres fermés et la pièce Δ (`ps3PieceDelta`, la face de
  `ps3Delta(512)`), de trois quarts (az 0,6, él. 0,32), filets éteints, fond transparent, **dans le rendu de la vitrine** (360 × 300 en
  double densité, lus dans la même tâche ; la vitrine reprend sa taille) — un seul contexte WebGL, un seul environnement. Un par moment
  libre (`requestIdleCallback`) quand l'onglet Coffres s'ouvre ; gardés dans `PS3.portraits` (des adresses `blob:` courtes) et
  **`sessionStorage`** (`ps3-portrait-v1-<t>`, l'image webp ; **jamais `localStorage`**, qui garde les copies de secours de la
  sauvegarde) ; faits, **ils se posent à la place des dessins, sans redessiner la page** (`psPortraitsPoser` : les `svg.ps-co-<t>` de
  `#ps` et la pièce Δ des `.ps-ap-dr` ; la même substitution dans les empreintes `dataset.h` de `#ps-salle`, `#ps-plq` et `#ps-corps`,
  pour que le prochain `psMajVue` ne refasse rien pour eux). Relecture du lot 2 : le `psMajVue` d'avant, à leur arrivée — quelques
  secondes après l'ouverture de l'onglet, quand on recopie la clé d'un live —, refaisait le champ de la clé (le curseur revenait au
  début : « ARIA » puis « NE-7KQ2X » donnaient « NE-7KQ2XARIA ») et coupait le geste sur la vitrine.
- **`psMajVue` garde le curseur** d'un champ qu'il refait (la clé, les champs de l'admin ; une synchro, minuit) : `selectionStart`,
  `selectionEnd` et `selectionDirection` notés avant, remis après le focus.
- **`psCoffreVisuel(t, taille)`** pose le portrait (`img.ps-co.ps-co-<t>.ps-co-3d`, aux tailles du dessin) partout où un coffre se
  montre — la piste, la rangée et le panneau, les messages (`psToast`), le Grand Livre, les bonus des défis — ; sinon `psCoffreSVG`.
  **`psDeltaVisuel()`** de même pour la pièce Δ de la piste. L'ouverture d'avant (en CSS) garde son dessin animé.
- **Rendu logiciel** (SwiftShader, llvmpipe : `PS3.logiciel`, lu par `ps3Webgl`) : la vitrine sans multiéchantillonnage, en simple
  densité et sans l'environnement préfiltré (`RoomEnvironment` en PMREM : ses passes de flou bloquaient la page des dizaines de
  secondes sans carte graphique ; un ciel plus clair le remplace dans `ps3Studio`, et les métaux gardent un peu de couleur diffuse,
  `ps3SansEnv`, sinon ils paraîtraient noirs), les portraits en simple densité (faits en 9 s au lieu de 110 sur la machine de
  test chargée). L'ouverture n'a pas changé (son rendu garde son environnement).

### Les clés secrètes (`outils/communaute/pass-cles.js`, préfixe `psk`, état `PSK` ; injecté après `pass-3d.js`)

- Le « Have a secret key? » de Lucid : **« Une clé secrète ? »** (`#ps-cle` : `<label for>`, `#ps-cle-in` — `autocomplete=off`,
  `autocapitalize=characters`, `spellcheck=false`, 16 caractères, « ARIANE-7KQ2X » —, « Déverrouiller », le message `role=status`). Le
  code (`pskNorme`) : 6 à 16 lettres et chiffres, tirets et espaces retirés, en capitales ; à l'écran « MOT-XXXXX » (`pskAffiche`).
- **`pskCle(code)`** : déjà dans ton Pass (`P.cles[code]`) → « Tu as déjà utilisé cette clé. », sans rien lire ; sinon **une
  transaction** sur `passCles/{code}` (`pskRun` : celle de `fbTx` quand `fbFns.doc === fbTx.doc`, sinon `fbFns.runTransaction`, le
  simulateur) — inexistante (ou mal formée, sans lecture) → « Cette clé n'existe pas. Vérifie les lettres. » ; **déjà prise par toi au
  serveur** mais inconnue de ton Pass (une écriture perdue) → **sa récompense t'est rendue**, sans usage de plus ; finie → « Cette clé a
  expiré le 12 novembre. » (Paris) ; épuisée → « Cette clé a déjà servi à tout le monde. » ; sinon `n + 1` et `pris.<moi>`. Puis, **le
  Pass relu après l'attente** : `P.cles[code] = ms`, `psDonner(P, récompense, 'Clé secrète MOT-XXXXX', 'cle')`, `psChange(true)`,
  **`psSauverVite()`**. `permission-denied` → « Les clés secrètes ne sont pas encore ouvertes. » ; le réseau → « La clé n'a pas pu
  être vérifiée. Réessaie dans un instant. »
- **La récompense assainie** (`pskRecompense`) : des deltas (20 000 au plus), des coffres connus (5 au plus), un objet **échangeable**
  (`pskObjetOk` : ni de départ, ni de la piste, ni du treizième travail — le panneau d'admin ne propose que ceux-là, relecture de
  l'intégration) ; **jamais d'alpha** ; rien de valable → « Cette clé n'ouvre plus rien. »
- Réussie : « Clé déverrouillée · Coffre de Midas » (le message et `psToast`) ; **un coffre reçu** : « Ouvrir maintenant » et le
  panneau passe à ce coffre. Les messages ne sont ni rouges ni verts (une coche ou une croix grise).
- **Au doigt** (640 px et moins) : le champ et « Déverrouiller » à 44 px, le texte du champ en 16 px (iOS n'agrandit pas la page),
  « Ouvrir maintenant » à 40 px (36 sur ordinateur). « Où les gagner » écrit « dans « Une clé secrète ? » » avec des espaces
  insécables (le « » » ne part plus seul à la ligne).
- **Le panneau d'admin** (`pskAdminHTML`, seulement si `adminAutorise()`, en bas de l'onglet ; les composants de Mon profil :
  `settings-section`, `pf-champ`, `settings-btn` — aucun or : « Tout réclamer » reste la seule capsule d'or) : « Les clés secrètes ·
  admin », **« Ce qu'elle donne »** (Deltas · Coffre · Objet ; le champ des deltas, le coffre et combien, ou l'objet — une liste maison
  `role=radiogroup` filtrée par « Chercher un objet »), « Combien de traders » (1 à 10 000), « Valable » (1 · 7 · 30 · 90 jours depuis
  la création ; pas de champ date), « Note » (80 caractères), « Créer la clé » (`pskCreer` : un mot de `PSK_MOTS` — ARIANE, HERMES,
  MIDAS, ICARE, THESEE, ARGOS, DELPHES, OLYMPE, CNOSSOS, PLOUTOS — et cinq caractères de `PSK_ALPHA` tirés par `crypto` ; un `getDoc`
  d'abord, pour ne jamais écraser une clé ; `{r, max, n: 0, fin, pris: {}, cree, par: l'e-mail, note}`), la clé créée et « Copier » ;
  **la liste** (`list` réservé aux admins : « MIDAS-AAAAA · Coffre de Midas · 4 / 50 · jusqu'au 30 nov. », sa note, « Copier »,
  « Supprimer » par `jdConfirmer`). Sans la règle, la liste et la création le disent. **Une liste qui n'a pas pu se lire** (le
  réseau, la règle) se relit à la visite suivante, une minute après (`PSK.koT`), ou tout de suite par « Réessayer » (`pskAdmRelire`,
  le focus reste dans le panneau) — avant, il fallait recharger la page.
- **La règle `passCles`** (relecture du 31 octobre 2026) : un membre doit s'y inscrire — sa clé dans `pris`, et seulement elle
  (`affectedKeys() == [request.auth.uid].toSet()`), avec une heure (`is int`). Sans cela, n'importe quel membre comptait des usages
  sans s'inscrire (`{n: n + 1}` seul, trois fois) et épuisait la clé d'un live, ou remplissait le document d'une chaîne d'un
  mégaoctet (plus personne ne s'y inscrivait).

### Tests (lot 2)

- `pass.mjs` (1440 900, 390 844, `JD_CLAIR=1`), en plus : la rangée (radiogroup, prix, ×N, un seul arrêt du clavier, → Fin Début et le
  panneau qui suit), le dieu, la phrase, « Ouvrir · ×N », **les chances de chaque rareté font 100 % et celle de chaque objet est celle
  du tirage** (les quatre coffres ; un hasard figé à 0 tire le premier objet de `psCoffrePool`), la note du doublon, **la vitrine** (le
  canevas, ← 15°, Début, glisser, plus aucune image après le geste, un autre coffre, partie avec l'onglet) **ou son repli** sans three,
  **les portraits** (la rangée, sessionStorage, jamais localStorage), l'ouverture en 3D inchangée — le geste qui ouvre passe par
  `click()` dans la page (il prépare la scène 3D : sur une machine très chargée, plus que les 30 s d'un clic de Playwright). Sur une
  machine très chargée, une capture qui dépasse 30 s (la scène 3D en cours) est dite et le test continue (`shot`), et « Tout
  réclamer » de la plaque se touche là où elle est (`mouse.click` : un clic de Playwright faisait d'abord défiler la page jusqu'à la
  place d'origine de la barre collante, le pupitre revenait et la plaque partait).
- `pass.mjs`, depuis la relecture : la vitrine en 3D (`tabindex`, « en 3D », l'aide, la main) ou le dessin qui ne promet rien ; un
  geste coupé par la page redessinée et relâché hors de la vitrine, puis un survol sans bouton qui ne fait plus tourner le coffre ;
  sans three, la vitrine sans `tabindex`, sans aide, sans « en 3D ».
- `passcles.mjs` (1440 900, 390 844, `JD_CLAIR=1` ; la 3D coupée, `PS3.ko`) : la vitrine en dessin (rien de promis), **la page
  redessinée pendant qu'on écrit** (le curseur reste au bout, au milieu du mot, et dans un champ de l'admin), **les portraits
  posés pendant qu'on écrit** (le même champ, l'empreinte qui suit), les cibles au doigt (44 et 40 px, 16 px de texte), le champ,
  les cinq cas, une clé mal formée, un coffre (`n + 1`, `pris.moi`, `P.cles`, `psSauverVite`, « Ouvrir maintenant », le panneau),
  déjà utilisée (aucune transaction), déjà prise au serveur (rendue, une fois), assainie (20 000, 5, jamais d'alpha), un objet et le Grand Livre, sans la règle puis avec ; l'admin
  (seulement pour un admin, créer — le code, le document conforme à la règle —, le clavier, 30 000 deltas refusés, 7 jours, un objet
  cherché, copier, supprimer par la fenêtre de l'app, sans la règle, « Réessayer » une fois la règle publiée).
- `sfmock.mjs` : le bloc « // runTransaction (Pass) » (une transaction en mémoire ; `window.__passClesKo`). La règle `passCles` et ses
  23 scénarios : `regles/firestore.rules` et `regles/complet.mjs`, blocs « // Pass : les clés secrètes » (154 sur 154 dans l'émulateur
  v1.22.0, le 31 octobre 2026 ; « compter un usage sans s'inscrire » et « s'inscrire avec autre chose qu'une heure » échouent avec
  la règle d'avant).

### À valider avec l'utilisateur (lot 2)

- La page des coffres : la rangée, le panneau à deux colonnes, **tout le contenu montré** (chaque objet et sa chance) au lieu des « ? ».
- La vitrine qu'on fait tourner (ses filets à la couleur de la plus haute rareté du coffre) ; les portraits 3D partout.
- Les clés secrètes : créées par les deux admins ; 20 000 deltas, 5 coffres ou un objet au plus, jamais d'alpha ; le format
  « ARIANE-7KQ2X » ; la durée comptée depuis la création ; une clé déjà prise au serveur et perdue dans le Pass, rendue.
- **La règle `passCles` à publier dans la console** (le fichier complet `outils/tests/regles/firestore.rules`) : sans elle, « Les clés
  secrètes ne sont pas encore ouvertes. » et le panneau d'admin le dit.
