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

## Lot 5 — Les travaux de la saison, les insignes, la fin de saison, les adresses (31 octobre 2026)

### Les travaux de la saison (`pass-donnees.js` : `PS_TRAVAUX`, `PS_TRAVAIL_13`, `psTravaux`, `psTravauxDe(C)`, `psTravailReclamer`)

- **Douze travaux, comme Héraclès**, comptés sur toute la saison — ce que Minotor lit et ce que tu fais (`psSaisonTotaux(C)` : chaque
  source sommée sur la saison, une fois par calcul) ou les compteurs de la saison (`psSai`) : Le fil tendu (40 bilans du soir →
  1 200 α · Δ 500 · Coffre de Ploutos) · L'oracle consulté (30 équations → 1 000 α · Δ 400) · L'Égide levée (20 journées parfaites
  → 1 500 α · Δ 600 · Coffre de Midas) · Pénélope (60 jours de visite → 800 α · Δ 300) · La voix d'Hermès (15 publications → 800 ·
  300) · Le Symposium (60 commentaires → 800 · 300) · Le banquet (200 likes donnés → 600 · 200) · Les juges du Labyrinthe (30
  séances d'autres traders notées → 600 · 200) · L'Argonaute (15 coffres ouverts, `sai.co` → 600 · 300) · Le marchand d'Hermès (3
  échanges au marché des traders, `sai.mk` → 600 · 300 ; **le lot 4 l'incrémente : sans marché, il reste à 0**) · Les travaux
  quotidiens (60 défis du jour relevés, `sai.dj` → 1 500 · 600 · Midas) · Les semaines d'Ulysse (les trois défis de la semaine, 8
  semaines, `sai.sw` → 2 000 · 800 · Coffre du Minotaure). Environ 12 000 α en tout. Jamais un travail qui demande de trader ou de gagner.
- **« Le treizième travail »** (les douze faits) : le titre Primordial **« Héraclès du Labyrinthe »** (`t-heracles`, `excl:'T13'` : ni
  coffre ni Néo-Agora ; `psObjSource` : « Le treizième travail de la saison ») et Δ 1 500 (déjà à toi : 40 % de son prix).
- **Réclamer** (`psTravailReclamer(id)`, `psTravailClic`) : `psDonner` — l'alpha va au jour, c'est l'alpha de la saison — et
  `P.sai[saison].tr` ; compté par `psAReclamer` (dans `def`, et à part dans `tr`) ; **« Tout réclamer » les reprend** (les douze, puis le
  treizième) et **va jusqu'au bout** : `psToutReclamer` tourne par tours (12 au plus), un niveau gagné en route par l'alpha d'un défi ou
  d'un travail est réclamé dans le même geste. Au Grand Livre : « Travail de la saison : L'Argonaute ».
- **`psOuvrir(onglet)`** change d'onglet sur place quand le Pass est déjà à l'écran (la Communauté en plein écran ne redessine pas une
  rubrique déjà ouverte : `psOuvrir('succes')` d'une notification restait sur l'onglet d'avant).
- **La section « Les travaux de la saison »** de l'onglet Défis, juste avant les Premiers pas (`psTravauxHTML`, `.ps-sec-tr`) : « Douze
  travaux, comme Héraclès : ils comptent sur toute la saison Le Labyrinthe quantique. », à droite « 2 sur 12 · jusqu'au 31 janv.
  2027 » (une date, jamais un décompte) ; une ligne des défis par travail (`.ps-trv` : la tuile et son symbole, le titre et ce qu'il
  demande, la barre et « 16 / 40 », les récompenses, « Réclamer » / « Réclamé » / « Y aller › » — Pénélope et les deux travaux des défis
  n'en ont pas) ; le treizième à part, sur sa tuile grise (`.ps-tr13`). `psAller` mène aussi à la Néo-Agora et aux Défis.

### « Le Défieur », le 15e succès

`PS_SUC` : `defieur`, les défis du jour relevés à vie (`tot.defJ`, compté depuis la version 2 du Pass) — 10, 50, 150, 400, 1 000.

### Les insignes du Classement de l'alpha (`PS_INS_T`, `PS_INS_R`, `psInsInfo`, `psInsPalier`, `psInsClasser`, `psInsDonner`, `psInsignesVerifier`)

- **Une place tenue à la clôture** d'une semaine (`w1|w3|w10:<lundi>`), d'un mois (`m…:<AAAA-MM>`), d'une saison (`s…:<saison>`), et
  **la relique de la ligue** où finit une saison (`lg:<ligue>:<saison>`, toujours donnée) — le format `PS_INS_RE` du lot 1.
- **La place** (`psInsClasser`) : parmi les profils classables (ceux du Classement : `visible`, `stats`, pas privés) qui ont de l'alpha dans
  la période, d'après leur Pass publié (`psInsAlphaDe` : `w` si `w.k` est la semaine, sinon `wp` ; `m`, `mp` ; la saison : `g` si `s` est
  la saison, sinon `sp`), et toi (`psAlphaEntre` ; ton bilan pour une saison) si ton profil est dans le Classement. **1er avec 3 traders
  classés au moins → `1` ; sur le podium avec 6 → `3` ; top 10 avec 20 → `10`** (`psInsPalier`) ; un seul insigne par période, le meilleur.
- **Quand** (`psInsignesVerifier`) : à l'arrivée (2,5 s après `enterApp`), après chaque relevé de la cloche (`notifRafraichir`) et à
  l'ouverture du Pass (`psRendre`) ; il attend que les profils soient lus (`soc.public`, sinon `notif.pub`), puis **juge chaque période une
  seule fois** (`P.insVu.w`, `.m`, `.s`).
- **Donner** (`psInsDonner`) : `P.ins[id] = l'instant`, une seule fois ; une ligne au Grand Livre (`k:'insigne'` : « Insigne : Champion de
  la semaine du 19 oct. ») ; **une notification** (`t:'pass'`, `quoi:'insigne'` → « Insigne · Sur le podium de la semaine du 19 oct. dans le
  Classement de l'alpha… » ; un clic : le Pass, onglet Succès — `notifAller('pass', onglet)`) ; avant l'arrivée (`PS.dem`), elle attend
  dans `PS.insFile` (`psInsFlush`).
- **Les noms** (`psInsInfo` : `nom`, `titre`, `per`, `ic`, `c`) : « Champion », « Sur le podium », « Top 10 » + « de la semaine du 19 oct. »,
  « du mois d'octobre 2026 », « de la saison 1 » ; « Relique de la ligue Or · saison 1 ». Le point : semaine Divin / Olympien / Titan,
  mois Primordial / Divin / Olympien, saison Primordial / Primordial / Divin ; la relique, la couleur de sa ligue. Les symboles : la
  rosette, les barres du podium, l'étoile, le bouclier (la relique).
- **L'onglet Succès** : « Tes insignes » (`psInsignesHTML`, entre le haut et « Tous les succès ») — des médaillons gris (`psInsMedHTML` :
  #3A3A3C, le symbole blanc, le point de rareté) avec leur titre et leur période ; vide : « Termine une semaine dans le top 10 du
  Classement de l'alpha pour gagner ton premier insigne. » Publiés : `public.pass.ins` (lot 1) ; trois portés sur la carte (`eq.in`, lot 3).

### Le Classement de l'alpha (`comparer.js`, l'alpha seulement ; styles dans `pass.css`, section « LOT 5 »)

- **Dans chaque ligne**, après le pseudo, ses insignes (`ccClInsHTML` : ceux qu'il montre, `eq.in`, sinon ses trois derniers ; un médaillon
  de 20 px et sa bulle `data-tip` ; au téléphone, le premier seul), dits aussi par le libellé de la ligne (`ccClLib`).
- **« Les champions de l'alpha »** (`ccChampionsHTML`, juste après les ligues) : le champion de la semaine dernière et celui du mois
  dernier (`w1:<lundi d'avant>`, `m1:<mois d'avant>` dans leur Pass publié ; le tien dans ton calcul) ; sa photo dans son cadre et le
  médaillon en pastille, son pseudo, « Champion de la semaine du 19 oct. », un clic : son profil. Rien s'il n'y a personne ; **jamais un
  montant**. **Un seul champion par période** (relecture du lot 5) : chacun se classe seul d'après le dernier Pass publié des autres, et
  une publication en retard (15 s après le dernier changement, rien à la fermeture de la page) peut faire se croire 1er un second
  trader ; parmi les porteurs de l'insigne, seul celui qui a le plus d'alpha sur la période reste (`psInsAlphaDe` de son Pass publié,
  `psAlphaEntre` pour toi) — les ex aequo ensemble, trois au plus.

### La fin de saison : rien ne se perd (`psFinaleAuto`, `psFinale`, `psCalcSaison`, décision 2)

- **Pas d'alerte avant la fin** (ni « Plus que 6 jours », ni notification J−3, ni décompte).
- **Au premier calcul de la nouvelle saison** (`psCalc`, quand `P.vu.s` est une saison d'avant ; avant tout autre calcul, donc avant
  qu'un défi d'aujourd'hui ne réécrive l'état de la veille ; `psElaguer` garde les jours d'une saison pas encore refermée),
  **`psFinale(saison finie)` réclame d'office tout ce qui était réclamable** : la piste (les deux voies, au niveau final), les défis de
  son dernier jour, de sa dernière semaine et de son dernier mois (relus sans rien écrire, `psDefisDe(C, true)` ; jamais par-dessus
  l'état d'un jour plus récent), les premiers pas, les travaux, les succès. **L'alpha de ce qui est remis va au dernier jour de la saison
  finie** (`psDonner(…, {jour, sansTx})`) : il fait son niveau final et peut ouvrir d'autres cases (jusqu'à 16 tours).
- Puis **le bilan** : `P.hist[saison] = {n, g, l, f, r, nb}` et `P.sai[saison].fin = {s, n, g, l, f, r, nb, rem:{n, dr, g, co, o, db, piste,
  def, tr, suc}, ins, ts, vu}` ; **une seule ligne au Grand Livre** (`k:'fin'` : « Remis à la fin de la saison 1 » · « 12 récompenses · 2
  coffres · 1 objet », ou « La saison 1 se referme ») ; la relique de la ligue finale ; l'insigne de la saison si la liste des traders est
  là (sinon `psInsignesVerifier` le donne plus tard et écrit la place dans le bilan). **Une seule fois par saison** ; une erreur se
  réessaie au calcul suivant (le mémo expiré, `PS.ver++`), sans rien donner deux fois (chaque case, défi, travail, succès est marqué au
  fur et à mesure) : tant que `P.sai[saison].fin` n'est pas écrit, **`P.vu` reste sur la saison finie** — `psVerifierNiveau` ne la fait
  plus passer à la nouvelle (relecture du lot 5 : il écrivait `P.hist` et posait `P.vu` sur la nouvelle saison, la fin ne repartait
  jamais et ce qui restait se perdait) — et `psElaguer` garde ses jours. Le niveau de départ de la nouvelle saison ne se notifie pas.
- **La cloche** : la relique de la ligue finale n'est pas une place du Classement — sa notification dit **« Fin de saison · La saison 1
  se referme : ta relique de la ligue Or et ton bilan de saison t'attendent dans le Pass. »** (un clic : le Pass, la saison ; la feuille
  s'y ouvre si elle n'a pas été vue) ; l'insigne de la saison (sa place) garde « … dans le Classement de l'alpha ».
- **La feuille « La saison 1 se referme »** (`#ps-fin.ps-fs`, `psFinOuvrir`, `psFinPeutOuvrir` à la fin de `psRendre` : à la première
  ouverture du Pass ensuite, **une seule fois**, `P.sai[saison].fin.vu`) : une fenêtre de verre (`role=dialog`, `aria-modal`, la page figée
  `html.ps-fin-on`, le focus gardé, Échap ou un clic à côté la ferme et rend le focus ; au téléphone, une feuille du bas) — « Saison 1 · Le
  Labyrinthe quantique », le titre, l'emblème du niveau final, « Niveau 11 » et sa ligue, trois chiffres (l'alpha de la saison, « 12e sur
  64 traders » si on le sait, les fils d'Ariane), **« Rien ne se perd »** (« Ce que tu n'avais pas réclamé t'a été remis : 12 récompenses. »
  et leurs pastilles ; sinon « Tu avais tout réclamé »), ses insignes de la saison, « Ce qui commence : Saison 2 · Opération Toison d'or,
  du 1er février au 30 avril 2027 », **« Partager mon bilan de saison »** et **« Commencer la saison 2 »** (la capsule d'or de la fenêtre,
  le focus ; elle ferme et ramène à la piste). Ni confettis, ni son, rien qui bouge en mouvement réduit. Relecture du lot 5 :
  - **« Ce qui commence » est la saison en cours** (`psSaison()`) : après une absence d'une saison entière ou plus, ce n'est pas celle
    qui suivait (la feuille annonçait une saison 2 déjà passée et « Commencer la saison 2 ») ; seule **la plus récente** saison finie se
    montre d'office (`psFinEnAttente`) — un bilan plus ancien jamais vu ne vient pas après coup ;
  - **aucune bulle de la cloche par-dessus** : celles d'avant s'en vont quand elle s'ouvre (`ntfBulleFermer`, comme à l'ouverture du
    Mode Trading), et `notifBullesPossibles` (enveloppé dans `pass.js`, comme pour la feuille du Swing) n'en laisse pas venir tant que
    `html.ps-fin-on` est posé ; les notifications restent dans la cloche ;
  - **« Revoir le bilan »** (`psFinRevoir`, un lien `.ps-lien` sous la ligne `k:'fin'` du Grand Livre) rouvre la même feuille autant de
    fois qu'on veut — l'image à partager reste à portée ; `fin.vu` n'est écrit qu'à la première ouverture ;
  - **en clair**, le voile des fenêtres de l'app (`rgba(0,0,0,.405)`, `clair.css`) : sa jumelle blanche posait la feuille blanche sur une
    page blanche.
- **Le bilan en image** (`psSaisonImage`, 1 080 × 1 350, `psSaisonPartager` : le partage du téléphone, sinon le téléchargement
  « Minotor-bilan-saison-1.png ») : l'ambiance portée (lot 3, `PS_AMB`), sinon la bannière ; la marque, « La saison 1 se referme »,
  l'emblème du niveau, le pseudo, « NIVEAU 11 · LIGUE ARGENT », l'alpha, la place, les fils d'Ariane, les insignes de la saison (leur
  symbole dessiné par `Path2D`), « minotortrading.com ». **Jamais un montant.**

### Les adresses des onglets du Pass (`outils/adresses/adresses.js`)

`#communaute/pass` (la saison), `/defis`, `/coffres`, `/agora`, `/tresor`, `/succes`, `/grand-livre` ; `/carte` quand l'onglet « Ma carte »
existe (lot 3) ; `/agora/marche`, `/vendre`, `/ventes`, `/offres` quand le marché des traders existe (`PSU.ag2`, lot 4 — `ADR_PS_AG` est à
aligner sur ses identifiants à l'intégration ; la vitrine des dieux garde `/agora`). Voir la note `adresses`.

### Tests (lot 5)

- `pass.mjs`, « 4 bis » (avant les coffres : l'état du Pass est gardé puis rendu, la suite ne voit rien) : les 13 travaux (l'ordre, ce
  que dit chaque ligne, le titre Primordial réservé au treizième, le marchand à 0 sans marché), un travail réclamé (+600 α à la saison,
  +300 Δ, « Réclamé », le Grand Livre), les douze faits puis « Tout réclamer » (les treize, le titre au trésor), 15 succès et « Le
  Défieur », les insignes (sur le podium de la semaine et du mois d'après le Pass publié des autres, une seule fois, la cloche, le Grand
  Livre, publiés ; les paliers ; les noms ; « Tes insignes » et l'état vide), **la fin de saison forcée** (`PS_SAISONS` : la saison 1 finit
  hier ; ce qui attendait remis d'office, rien ne reste à réclamer, `P.hist` et le bilan, la relique, une ligne au Grand Livre, une
  seule fois), **la fin qui échoue en route** (une erreur au premier travail : la saison 1 reste ouverte, `psVerifierNiveau` ne la fait
  pas passer, le calcul suivant la referme ; à l'arrivée, l'état exact d'une fin sans erreur), **la feuille** (dialog, contenu, une
  seule capsule d'or et le focus, aucune bulle par-dessus, la relique « Fin de saison » dans la cloche, Tab gardé, Échap, l'image
  1 080 × 1 350, rien ne déborde, pas deux fois ; « Revoir le bilan » au Grand Livre ; après une absence, « Commencer la saison 3 »).
  Les succès passent à 15.
- **`JD_SANS3D=1 node pass.mjs …`** : sur une machine sans carte graphique et chargée (le rendu logiciel de WebGL y prend plusieurs
  secondes par image : le clic « Ouvrir » y attend plus de 30 s), le coffre s'ouvre sans la 3D et les contrôles propres à la 3D sont
  sautés ; sans la variable, rien ne change.
- `sccl.mjs` : « Les champions de l'alpha » (QuantKid, la semaine dernière, après les ligues ; deux porteurs de `w1` pour la même
  semaine : une seule carte, à égalité les deux), les insignes dans les lignes (et le libellé), rien aux payouts, aucun montant sur
  l'alpha (2 portées × 4 périodes), et les contrôles de la fin aussi sur l'alpha.
  `passDemo(p, {seulPublic:true})` : seulement le Pass publié des autres.
- `adresses.mjs` : le Pass et ses onglets (l'adresse et le titre, le retour, l'avance, une adresse tapée, sans marché ni « Ma carte »),
  un rechargement sur `#communaute/pass/coffres`.

### À valider avec l'utilisateur (lot 5)

- Les douze travaux, leurs seuils et leurs récompenses (environ 12 000 α) ; le treizième et le titre Primordial « Héraclès du Labyrinthe ».
- « Le Défieur » (de 10 à 1 000 défis du jour).
- Les insignes : l'alpha seulement ; les seuils (3, 6, 20 traders classés) ; leurs noms et leurs raretés ; la relique de la ligue à chaque
  fin de saison ; « Les champions de l'alpha » dans le Classement, et les insignes dans les lignes.
- La fin de saison : tout remis d'office, premiers pas et succès compris (ils ne se perdaient pas) ; l'alpha de ce qui est remis compte
  dans le niveau final ; la feuille, ses trois chiffres et l'image partagée.
- Les adresses des onglets du Pass.
