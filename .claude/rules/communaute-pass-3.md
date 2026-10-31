---
paths:
  - "outils/communaute/{pass,pass-donnees,pass-cosmetiques,pass-3d,pass-marche,pass-carte,pass-cles,mentions}.*"
  - "outils/tests/pass.mjs"
  - "outils/tests/passdemo.mjs"
  - "outils/tests/passmarche.mjs"
  - "outils/tests/mentions.mjs"
---
# Le Pass de la Communauté (partie 3) : le Pass inspiré du Prop Pass de Lucid, suite

Suite de la note `communaute-pass-2` (mêmes chemins) : chaque partie reste sous 40 000 caractères. Le contexte, la demande de
l'utilisateur et les décisions du chef de projet sont en tête de la partie 2.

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
