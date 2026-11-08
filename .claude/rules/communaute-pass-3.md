---
paths:
  - "outils/communaute/{pass,pass-donnees,pass-cosmetiques,pass-3d,pass-marche,pass-carte,pass-cles,mentions}.*"
  - "outils/tests/pass.mjs"
  - "outils/tests/passdemo.mjs"
  - "outils/tests/passmarche.mjs"
  - "outils/tests/passcles.mjs"
  - "outils/tests/mentions.mjs"
---
# Le Pass de la Communauté (partie 3) : le trésor en grand, « Ma carte », le marché des traders

Suite de la note `communaute-pass-2` (mêmes chemins ; chaque partie reste sous 40 000 caractères). Le contexte, la demande de
l'utilisateur et les décisions du chef de projet sont en tête de la partie 2 ; la partie 4 garde le lot 5 et l'intégration.

## Lot 3 — Le trésor en grand, les avatars, les typographies, les ambiances et « Ma carte » (31 octobre 2026)

Les ambiances sont **retirées depuis le 8 novembre 2026** (« Enlève les ambiances, ça sert à rien ») : ce qui en est dit ici est
l'historique ; « Ma carte » a neuf sections, le Trésor sept genres — note `communaute-pass-cosmetiques`, « Les ambiances retirées ».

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

Branché à l'intégration (voir « L'intégration des cinq lots », partie 4) : le marché passe par `psmVendreOuvrir(id)`,
`psmPeutVendre(id)`, `psmAnnoncesDe(id)` → `{n, min}` (et non `psmEnVente`, la liste de tes dépôts), `psmTrouver(genre)` (et non
`psmChercher`, la recherche) et `psmDepot(P, id)` ; les insignes, par le modèle du lot 5 (`psInsInfo`, `psInsNom` — les `psInsNom` et
`psInsCouleur` du lot 3 sont retirés : déclarés deux fois, le second écrasait le premier) ; `PS_AMB` et `psAmbDe(uid)` servent l'image
du bilan de saison ; l'onglet `carte` a son adresse (`#communaute/pass/carte`).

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
- L'étape 6 (les adresses des onglets du Pass, `adresses.js`) peut ouvrir une page du marché par `PSU.ag2` et `psmPage(k)` — fait.
- Le lot 3 : « Vendre » depuis le Trésor par `psmVendreOuvrir(id)` ; ses familles entrent d'elles-mêmes dans les genres du marché —
  fait, avec le Trésor qui dit ce que le marché a (voir « L'intégration des cinq lots », partie 4).
