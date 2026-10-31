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
