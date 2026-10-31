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

## Lot 4 — Le marché des traders dans la Néo-Agora (31 octobre 2026)

`outils/communaute/pass-marche.js` (préfixe `psm`, état `PSM`, injecté après `pass-3d.js`) ; ses styles à la fin de `pass.css`
(« LE MARCHÉ DES TRADERS »). La place de marché entre joueurs du Prop Pass de Lucid, au langage du Pass : le verre, les tuiles
grises, la rareté dans son seul point, des capsules grises (l'or reste à « Tout réclamer ») ; ni ligne de cotation ni ticket d'ordre.

### La sous-navigation de la Néo-Agora
- `psAgoraHTML` enveloppé : `#psm-nav` (`.ps-seg`, `role=tablist`, ← → Début Fin : `psmNavTouche`, `psmPage(k)`, `PSU.ag2`) —
  **La vitrine des dieux** (par défaut : la page d'avant, telle quelle) · **Le marché des traders** · **Vendre** · **Mes ventes** ·
  **Offres** ; au téléphone, les noms courts (Vitrine · Marché · Vendre · Ventes · Offres ; le nom entier en `aria-label`), plus
  serrés à 380 px et moins (à 360 px, la pastille sortait de la bande). La page dans `#psm-page` (`role=tabpanel`).
- La sous-navigation est un `.ps-seg` placé **avant** le filtre de la vitrine : `psSegTouche` (`pass.js`) retrouve un groupe sans id
  par son `aria-label` (plus « le premier `.ps-seg` » : ← → sur le filtre envoyaient le focus sur `body`, relecture du lot 4).
- **La pastille rouge** (`psmBadge`) : les offres reçues ouvertes et tes offres acceptées depuis moins de 24 h — sur « Offres » et
  sur l'onglet Néo-Agora du Pass (`psTabsHTML` : `n.agora`, « Néo-Agora, 2 offres à voir ») ; rien tant que le marché est fermé.

### Les données
- `marche/{lid}` (lid = l'uid sur 12 caractères, l'instant en base 36, 4 caractères au hasard ; `psmId`) = `{v:1, vend, vps, o, t, r,
  px, cree, exp (+7 j), etat:'ouvert'|'vendu'|'retire'}`, puis `ach, aps, vendu, pxv` (la vente), `ra` / `rv` (l'acheteur / le
  vendeur s'est réglé) et `res:{a, px, fin, oid}` (une offre acceptée, 24 h). `marcheOffres/{oid}` = `{de, dps, a, lid, o, px, cree,
  etat:'ouverte'|'acceptee'|'refusee'|'annulee'}`.
- **Des identifiants sûrs** (`psmIdOk`, `PSM_ID_RE` : lettres, chiffres, `-`, `_`) : l'identifiant d'une annonce ou d'une offre est
  choisi par celui qui l'écrit et passe dans un `onclick` (une apostrophe, décodée avant le JavaScript, y exécuterait du code) ; un
  autre n'est jamais lu (`psmLire`, `psmOffreLire`), ni une trace à la clé piégée montrée.
- **La trace** : `users/{uid}.pass.mk[lid]` = `{k:'v'|'a', o, px, ts, e, s, tc, q, n, tf, db}` — `e` : envoi → ouvert → paye → fini
  (une vente), envoi → recu → fini (un achat), rendu (l'objet revenu) ; `s` = la session de son dernier changement (`PSM.sess`, un
  tirage par chargement de page), `tc` son instant, `q` l'autre trader, `n` le net d'une vente. Les traces closes s'élaguent (60 au
  plus, 90 jours, `psmElaguer`). `P.mkVu` (`o:`, `a:`, `r:` + l'offre → l'instant, 30 jours) : une offre ne se dit qu'une fois.
  `tot.ventes`, `tot.achatsM`, `psSai(P).mk`.
- Les constantes : `PSM_ON` (à `false`, le marché quitte l'écran ; le règlement tourne et retire les annonces ouvertes : les objets
  reviennent), `PSM_DIME` 10 % (**la dîme d'Hermès**, brûlée), `PSM_JOURS` 7, `PSM_MAX` 5 annonces, `PSM_OFFRES` 10 offres en
  attente, `PSM_RES` 24 h. `psmBornes(id)` : de 40 à 300 % du prix de référence (`PS_RARE[r].prix`), à 10 près ; `psmEchangeable(id)` :
  ni `depart` ni `excl` (les objets de départ, de la piste et des travaux restent liés au trader).

### Vendre, acheter, retirer : rien ne se perd
- **Vendre** (`psmVendre(id, px)`) — la page : tes objets échangeables (les portés grisés, « Porté »), puis, collé à droite au
  bureau (sous la barre du Pass), le formulaire de l'objet choisi : l'aperçu, « Prix de référence », `#psm-px` (`inputmode=numeric`,
  − et + de 10 %, Référence · +20 % · +50 %), la dîme, « Tu recevras », « Entre Δ 600 et Δ 4 500 » (`role=alert`, en orange),
  « Mettre en vente ». Refusé : porté (« Tu le portes : choisis-en un autre d'abord » et « Le retirer », `psmRetirerPorte`), hors
  bornes, cinq en vente, un profil privé ou sans pseudo (« Passe ton profil en public pour vendre : le marché montre ton pseudo » ; un
  profil privé achète, sous « Un trader »). **Le dépôt d'abord** (l'objet quitte le trésor, sa trace `envoi`, « … mis en vente »,
  `psSauverVite`), **puis l'annonce** (`setDoc`) ; un échec rend l'objet (trace et mouvement retirés) ; un refus des règles →
  `PSM.ko = 'regle'`. Tant qu'il est en vente, l'objet compte comme possédé (`psPossede`, lot 1 : jamais en double).
  **`psmVendreOuvrir(id)`** ouvre « Vendre » sur l'objet (le Trésor, lot 3 ; `psmPeutVendre(id)` dit s'il se vend).
- **Acheter** (`psmAcheterClic` → `jdConfirmer` « Acheter X ? », « Tu paies N deltas à Y. L'objet entre dans ton trésor. »,
  « Acheter » / « Garder mes deltas » → `psmAcheter(L)`) : le prix pour toi (`psmPrixPour` : celui de ton offre acceptée tant que
  l'annonce t'est réservée) ; **la réserve** (les deltas quittent le solde, une trace `envoi`), **puis la transaction** (`psmTx` :
  `fbTx.runTransaction` quand `fbFns` est le vrai SDK, sinon `fbFns.runTransaction`, la simulation des tests ; l'annonce relue :
  ouverte, pas expirée, au même prix) ; reçu (l'objet — déjà à toi : 40 % de son prix —, `recu`, « … acheté à Y ») ou, sur un échec
  certain, les deltas rendus (« Quelqu'un l'a acheté juste avant toi : tes deltas te sont rendus. ») ; une issue incertaine (le
  réseau) garde la trace : le règlement tranche d'après l'annonce. « Il te manque N deltas » : le bouton grisé, sa bulle, un message.
- **Un geste à la fois** (`psmUnGeste`, `PSM.geste` : `l:` + l'annonce pour acheter, faire une offre, retirer ; `o:` + l'offre pour
  accepter, refuser, retirer la sienne), tenu jusqu'à la fin du geste : un double clic n'ouvre pas deux fenêtres (avant, la seconde
  attendait en file et disait « Déjà à toi »). À la fin, le focus revient au bouton du geste s'il est tombé (la fenêtre le rend au
  bouton d'avant, que le direct a pu redessiner pendant qu'elle était ouverte).
- **Retirer** (« Mes ventes », `jdConfirmer`) : `etat:'retire'`, l'objet revient (`rendu`, « … revenu dans ton trésor »), les offres
  reçues pour lui sont refusées, l'annonce s'efface.

### Le règlement idempotent (`psmRegler(force)`, `psmCourse`)
- Une course à la fois ; sans force, 3 min au moins entre deux (30 min tant que les règles manquent) ; lancé à l'arrivée (+2,6 s,
  `enterApp`), par `notifRafraichir`, au rendu du Pass, sur une page du marché (20 s au moins entre deux), après les gestes, et après
  un échec (5 s, puis de plus en plus espacé). Il lit `marche` où `vend` = moi et où `ach` = moi, `marcheOffres` où `a` = moi et où
  `de` = moi (sans index composé).
- **(A) Mes annonces** : ouverte sans trace — l'objet dans le trésor retourne au dépôt, sinon l'annonce se retire ; ouverte expirée
  (ou `PSM_ON` à false) → retirée, l'objet revient ; vendue sans `rv` et trace pas encore `paye` → **+ (pxv − la dîme)** (sans trace :
  l'objet quitte aussi le trésor), `paye`, « … vendu à Y », la notification ; `rv:true` écrit **seulement pour une trace `paye` d'une
  session d'avant** (elle a donc atteint le serveur) ; retirée → l'objet revient s'il était en dépôt, puis l'annonce s'efface ;
  `ra` et `rv` → elle s'efface.
- **(B) Mes achats** (vendus, `ach` = moi, sans `ra`) : sans trace → payé maintenant et reçu ; trace `envoi` → reçu ; `ra:true`
  seulement pour une trace d'une session d'avant.
- **(C) Les traces orphelines** (la lecture n'est pas du cache) : une réserve `envoi` sans achat abouti → remboursée ; un dépôt sans
  annonce → l'objet revient ; `recu` / `paye` dont l'annonce a disparu → `fini`. **Gardes** : une trace en vol (`PSM.enVol`) ou
  changée depuis le début de la lecture (`tc`) attend la course suivante.
- Les cas résiduels (documentés, sans gravité) : deux appareils qui règlent la même vente dans la même seconde (un double crédit) ;
  un appareil resté en retard qui réécrit `pass` après `rv` (un crédit perdu) ; le Pass reste déclaratif (`users/{uid}.pass` est
  écrit par son propriétaire) : le marché garantit l'échange sans perte entre traders honnêtes, pas l'honnêteté des inventaires.
- La page ne se redessine après un règlement que si ce qu'elle montre a changé (la Néo-Agora ouverte, la pastille).

### Les offres
- **Faire une offre** (`psmOffrirClic` → `jdDemander` « Ta proposition pour X », « Le vendeur demande Δ N. S'il accepte, l'objet
  t'est réservé 24 h à ton prix. », « Ton prix en deltas », « Envoyer l'offre » → `psmOffrir`) : moins que le prix affiché, pas sous
  40 % de la référence, pas plus que tes deltas, une par annonce, dix en attente au plus ; aucun delta bloqué. **Pas sur une annonce
  à son prix plancher** (`psmOffrable` : aucune offre n'y est possible — ni le bouton, ni l'offre, `err:'plancher'` ; le geste le dit
  sans fenêtre : « Déjà à son prix le plus bas »).
- **Accepter** (`psmAccepter`, une transaction : l'offre `acceptee`, l'annonce `res` = son auteur, son prix, 24 h) ; les autres
  offres sur elle → `refusee` ; **refuser** ; l'auteur **retire** la sienne (`annulee`). Une offre sur une annonce qui n'est plus en
  vente est refusée par le règlement du vendeur ; les offres closes depuis plus de 7 jours s'effacent.
- **Les notifications** (`psNotifier`, `t:'pass'`, `quoi` ; `ntfContenu` enveloppé) : « Vendu · X est parti à Eyniss : +2 250 deltas
  (après la dîme d'Hermès) », « Nouvelle offre · Eyniss propose Δ 1 200 pour X », « Offre acceptée · SniperNQ te réserve X 24 h à
  Δ 8 000. Achète-le maintenant dans la Néo-Agora. », « Offre refusée · Ton offre de Δ N pour X n'a pas été retenue. » ; un clic
  (`notifAller('pass','agora',page)` enveloppé) ouvre la Néo-Agora sur « Mes ventes » ou « Offres ».

### Les pages
- **Le marché des traders** : la recherche (`#psm-q`, sans accents ni casse : l'objet, le trader, la rareté, le genre ; le champ
  garde la main, seuls les résultats se redessinent, `psmListeMaj`), les genres (ceux du catalogue : avatars, typographies et
  ambiances paraîtront avec le lot 3), le tri (Les plus rares · Les moins chers · Les plus récents ; au téléphone Rares · Moins chers ·
  Récents, le nom entier en `aria-label`), le compte (`role=status`) ; au téléphone, le texte indicatif court « Objet, trader,
  rareté » (choisi au rendu, `matchMedia` 640 px) et, après chaque rendu (`psmApres`, `psMajVue` enveloppé), le genre et le tri
  choisis recentrés dans leur bande (`psmSegCaler`, sans `scrollIntoView`) ;
  **« À la une du marché »** (score = rang × 1 000 + référence / prix × 100, puis la plus récente ; jamais la tienne ni une réservée à
  un autre) : l'aperçu en grand, le nom, « Mis en vente par » sa photo dans son cadre et son pseudo (le profil ; un pseudo de 40
  caractères se coupe d'une ellipse), le prix, « Acheter »
  et « Faire une offre », « Prix à la Néo-Agora », « En vente jusqu'au 5 nov. » ; **« Les meilleures affaires »** (trois, les prix
  les plus bas face à la référence, **seulement sous elle** ; aucune : la section se tait) ; **« Toutes les annonces »** (les cartes
  `.ps-agc.psm-a`, deux colonnes au téléphone). La liste vit en direct (`onSnapshot` des annonces ouvertes, 200 au plus) **seulement
  tant que la page est à l'écran** (`psmEcouter`, `psmTaire`) : `psmSurMarche()` = le marché ouvert, la vue `commu`, la rubrique
  `pass`, l'onglet `agora`, la page `marche` et `#psm-page` — **une vue quittée par le menu reste dans la page, cachée** : sa présence
  ne suffit pas (relecture du lot 4 : l'écoute survivait, lectures facturées et rendus cachés) ; le rappel de l'écoute, `psmApres`,
  `psTicMaj` et `switchView` (enveloppé : quitter la Communauté coupe tout de suite) s'en servent, `logout` aussi. Une annonce ne se
  montre que valide (objet connu et échangeable, prix dans ses bornes, pas expirée).
- **Le focus ne tombe pas** quand un bouton est redessiné (une annonce qui change en direct, `psmListeMaj` ; la vue redessinée,
  `psMajVue` enveloppé ; la fin d'un geste) : `psmFocusLu` retient la section, la carte (`data-lid`, ou `data-oid` pour une offre) et
  le bouton (son `onclick`) ; `psmFocusRendu` rend le même bouton, sinon le premier de la carte, sinon son état (« À toi », qui reçoit
  `tabindex=-1`), sinon la carte venue à sa place — jamais un champ, et rien si le focus est resté ailleurs.
- **Jamais un compte à rebours** (décision 1 ; la spécification disait « Encore 5 j ») : des dates à l'heure de Paris — « En vente
  jusqu'au 5 nov. », « Réservé jusqu'à 14:32 », « réservé pour toi jusqu'à demain à 10:06 ». La fin d'une réservation dit son jour
  quand ce n'est pas aujourd'hui (`psmJusqua` : l'heure seule le jour même, sinon « demain à … » ; la carte, Reçues, Envoyées, Mes
  ventes et les messages — avant, Reçues disait « jusqu'à 15:58 » pour le lendemain).
- **Mes ventes** (chaque ligne dit le genre d'abord : un cadre et un habillage portent le même nom « Marbre du parquet ») : En vente
  (« Retirer », la réservation et les offres), Vendus (« Cadre · Vendu à Eyniss · 31 oct. », +le net), Revenus dans ton trésor, Mes
  achats. **Offres** : Reçues (Accepter / Refuser) et Envoyées (En attente · Retirer ; Acceptée · Acheter maintenant).
- **Le repli sans règle** (un refus `permission-denied` → `PSM.ko = 'regle'`, `PSM.koOff` pour les offres seules) : « Le marché des
  traders n'est pas encore ouvert » (et, pour un admin, « Publie les règles marche, marcheOffres et passCles dans la console ») et
  « La vitrine des dieux » ; vendre rend l'objet tout de suite ; ce qui attendait d'une session d'avant revient (`psmSansRegle`) ; la
  vitrine et tout le reste du Pass marchent.
- **Le Grand Livre** (`psTxLib` enveloppé) : `mk-vente` « … mis en vente », `mk-vendu` « … vendu à Y » (+le net), `mk-achat`
  « … acheté à Y » (−le prix), `mk-retour` « … revenu dans ton trésor ».
- **Le mode clair** : les jumelles de `clair.py` suffisent (les aperçus d'objets gardent leurs couleurs par les règles du lot 1).
- **Le message du Pass** (`psToast`, `.ps-toast`) garde sa largeur (`width:max-content` : avec `left:50%`, il se tassait sur la moitié
  de l'écran, un nom d'objet sur trois lignes au téléphone) et, dans la Communauté en plein écran à 900 px et moins, se pose
  au-dessus de la barre d'onglets du bas. Il porte `data-lx="non"` (le dictionnaire soulignait « Pré-marché » dans un nom d'objet et
  le « ES » de « Marco.ES ») et coupe un pseudo de 40 caractères sans espace (`overflow-wrap:anywhere`).

### Les règles Firestore (à publier)
`marche` et `marcheOffres` sont dans `outils/tests/regles/firestore.rules` (bloc « Pass : le marché des traders », juste après les
conversations) et passées dans l'émulateur par `regles/complet.mjs` : **206 scénarios sur 206** (les 75 du marché, vérifiés par
l'analyste, et les 131 d'avant). **L'utilisateur publie le fichier complet dans la console Firebase** ; d'ici là, le repli.

### Tests (lot 4)
`passmarche.mjs` (1440 900, 390 844, 360 740, `JD_CLAIR=1`) : la sous-navigation et la vitrine inchangée (son filtre au clavier, le
focus suit) ; vendre (les objets liés absents, le
porté et « Le retirer », les bornes, le formulaire, le profil privé, l'annonce et ses dix champs, 7 jours, cinq au plus) ; la vente
réglée (la dîme, la notification, aucun double crédit, `rv` à la session suivante, l'annonce effacée) ; acheter (la fenêtre, la
transaction, `ra` à la session suivante, la course perdue, déjà à toi, les deltas qui manquent) ; la reprise après une coupure ;
retirer, l'annonce expirée, « Mes ventes » ; les offres (faire, refus au prix affiché et en double, acceptée → notifiée, un tiers
refusé, acheter au prix de l'offre, reçues → notifiées une fois, la pastille, accepter, refuser, retirer) ; sans règle ; l'interface
(le clavier, « À la une », la recherche, les genres, le tri, un identifiant piégé jamais lu) ; après la relecture : un double clic
(Acheter, Retirer, Accepter) n'ouvre qu'une fenêtre, l'écoute coupée par le menu et rebranchée au retour, le focus gardé (direct,
redessin, « À toi »), les meilleures affaires sous la référence, le prix plancher, un pseudo de 40 caractères, la bande des genres et
le tri au téléphone, le texte indicatif qui tient, « réservé jusqu'à demain à … », la sous-navigation et sa pastille à 360 px, le
message hors du dictionnaire ; rien de natif, aucun `title`, rien qui
déborde, aucun montant en dollars (le « $ » dessiné dans l'aperçu d'un habillage de certificat n'en est pas un), aucune erreur. Le groupe des clés secrètes de la spécification est au lot 2. `sfmock.mjs` gagne `runTransaction` (bloc « runTransaction
(Pass) » : les écritures après la fonction, tout ou rien, la fonction relancée si un document lu a changé — `window.__txAvant` —, les
règles du marché simulées, `window.__marcheKo`) ; `passdemo.mjs`, `o.marche` (quatre annonces ; « Égée liquide » de la spécification
est un cadre de la piste : la bannière « Égée de liquidité » le remplace).

### À valider avec l'utilisateur (lot 4)
- La dîme d'Hermès à 10 % (brûlée) ; un prix de 40 % à 300 % de la référence ; 7 jours ; cinq annonces ; dix offres en attente.
- Une offre : pas sous 40 % de la référence et pas plus que ses deltas (rien n'est bloqué) ; la réservation de 24 h.
- Des dates au lieu de « Encore 5 j » ; la pastille qui compte aussi tes offres acceptées.
- Un acheteur au profil privé paraît « Un trader » au vendeur.
- Publier les règles `marche` et `marcheOffres` (le fichier complet).

### Pour l'intégration
- L'étape 6 (les adresses des onglets du Pass, `adresses.js`) peut ouvrir une page du marché par `PSU.ag2` et `psmPage(k)`.
- Le lot 3 : « Vendre » depuis le Trésor par `psmVendreOuvrir(id)` ; ses familles entrent d'elles-mêmes dans les genres du marché.
