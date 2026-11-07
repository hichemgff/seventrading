---
paths:
  - "outils/dialogue/**"
  - "outils/barre/**"
  - "outils/auth/**"
  - "outils/tests/popups.mjs"
  - "outils/tests/barre.mjs"
  - "outils/tests/notifs.mjs"
  - "outils/tests/notifsuivis.mjs"
  - "outils/tests/acces.mjs"
  - "outils/tests/og.mjs"
---
# Les messages de l'app, la barre du haut, l'avatar, le logo, l'écran d'accès et le préchargeur

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Les messages de l'app (`outils/dialogue/alerte.js` et `alerte.css`)

Plus aucune boîte du navigateur pour un message : `window.alert` passe par
`jdAlerte(msg | {titre, texte, type:'ok'|'err'|'info', liste, apres, ok})` (deux boutons dont un libellé ne tient pas dans sa
moitié — « Refaire mon équation » — passent l'un sous l'autre, l'action en haut, comme une alerte d'iOS : `.jda-b.empile`), une plaque
de verre (icône ronde vert / rouge / dorée, titre, texte, bouton d'or « Compris »,
Entrée/Échap ferment), en file d'attente (une à la fois), au-dessus de tout (z-index 5000).
Ton lu dans un message brut : « ✓ » = c'est fait, « ⚠ » ou un mot d'échec = un souci ;
un premier paragraphe court devient le titre. Pour un nouveau message, appeler `jdAlerte`
avec un vrai titre. **Confirmations et questions** : `confirm`/`prompt` (bloquants) ne
s'utilisent plus — `await jdConfirmer({titre, texte, ok, annuler, danger})` → true/false (bouton
rouge et focus sur « Annuler » si `danger`), `await jdDemander({titre, texte, etiquette, valeur, ph,
long, max, requis, ok, danger})` → texte ou null ; la fonction appelante devient `async`. Cramer un
compte = une seule fenêtre (confirmation + raison, gardée sur le compte : `blownReason`). Seuls restent natifs ceux
de Before 30 et de l'import Notion (espace de Hichem, non modifié). Test : `popups.mjs` (et 390 844). Injecté par `python3 outils/comparateur/injecte.py`. Test : `csvdepot.mjs`.
**CSV Tradovate déposé** : sur la zone de capture d'une séance, il va au carnet de cette
séance (`shotFichier` → `tvFichier(l,i,null,true)` : une séance datée d'un autre jour garde
sa date, le relevé va à la sienne) ; ailleurs sur la fiche, au carnet (`tvEstCsv`, dépôt
sur `document`) ; hors de la fiche, un fichier lâché n'ouvre jamais le navigateur dessus.
Un fichier de plusieurs séances posé sur une séance n'est plus refusé : chacune va à sa
date (`tvImp.plusieurs`, dit dans l'aperçu). Un fichier illisible parmi d'autres : fenêtre
maison qui le nomme, les autres passent.
**Lecture du relevé** (`tvLire`) : séparateur deviné (virgule, point-virgule, tabulation, `|`),
BOM et UTF-16 tolérés, en-tête cherché sur 50 lignes, noms de colonnes ramenés à une clé
(`tvCle`, alias `TV_COLS` : « pnl », « P&L », « P/L », « Buy Price », « bought_timestamp »…),
nombres à l'américaine ou à la française (`tvNum`), heures sur 12 (AM/PM) et dates ISO
(`tvHorodate`). Un fichier refusé montre sa première ligne lue dans le message. Un export vide
(Tradovate n'écrit que « undefined » quand le compte a été cramé : il ne laisse plus télécharger
la journée) → fenêtre « Ce fichier est vide », qui le dit (séance à saisir à la main). Test : `tvformes.mjs`.
**Le barème des commissions vient du comparateur** (demande de l'utilisateur, 14 octobre 2026 : Alpha Futures, Funded
Futures Network et Phidias n'étaient pas au barème et retombaient sur 1,30 $ par contrat) : le CSV ne porte que le brut,
les frais sont les **commissions de la firme dans le comparateur** (Admin → Comparateur, « Commissions » : aller-retour
par contrat, frais de bourse compris), lues par `tvCommissions(f)` classe par classe et **contrat par contrat** — un prix
après un contrat vaut pour lui et ceux qui le précèdent sans prix (« ES, NQ, RTY — YM : $5.76 », « ZT, ZF : $3.32 »,
« QG ($2.52) »), une classe sans liste donne le contrat de son nom (« ZF (5-Year) ») ; une plage (« 6A–6S ») et l'EUREX
(en euros) ne se devinent pas. Standard et micro = la classe qui nomme le NQ et le MNQ, sinon d'après le nom de la classe
(« Contrats Standard / Micro » de TPT). Un trade paie le taux de sa racine (`sgRacine` : MNQZ6 → MNQ), sinon le standard
ou le micro (`tvTauxB`). `tvFirme(nom)` : la firme du comparateur (`cpfPfTrouver` ; une fiche de Firestore sans
commissions prend celles de `CPF_DEPART`), sinon **`TV_BAREME`**, gardé en secours et en mémoire (`tvFirmeAncienne`),
sinon le taux du carnet (`tv.frais`, 1,30 $). Les neuf firmes de l'ancien barème ont les mêmes taux pour le NQ et le MNQ.
La liste des firmes de la fiche (`#modal-propfirm`, `tvFirmeOptions`) est celle du comparateur (noms officiels) ; la
liste des champs à saisir (`#propfirm-list`) reçoit les firmes qui y manquent (`tvListeFirmes`, sans réécrire les
autres : les objectifs se rangent par firme d'après elle). Le détail de la séance et l'aperçu de l'import disent les taux
de ses contrats (`tvBaremeTxt` : « Barème Alpha Futures — $1.32 le MNQ, $4.78 le NQ »).
**Les séances suivent le barème** (`tvBaremeSuivre`, après chaque lecture du comparateur : `cpfCharger` pose `cpf.lu`
et émet `jd-cpf-charge` ; `enterApp` lance la lecture pour tous les membres) : chaque carnet retient les taux qui ont
écrit ses séances (`pd.tv.tx = {racine: taux}`, posé par `tvAppliquer` ; sans `tx`, ceux de l'ancien barème) ; quand
le comparateur dit autre chose, une séance dont le P&L est encore celui de ces taux est réécrite aux nouveaux (statut
compris) — une séance retouchée à la main ou aux frais corrigés (`fraisJour`) ne bouge pas, et rien ne s'écrit quand
rien ne change (écriture muette). Le calendrier compte ses trades gagnants au même barème. Test : `bareme.mjs` (et 390 844).

### La barre du haut : menu du compte et notifications (`outils/barre/`)
Avant eux, **la bascule Scalping · Swing** (`#jdm`, voir « Les deux modes : Scalping et Swing »). Recherche, cloche et photo sont **trois boutons ronds de 36 px** (34 sur mobile ; la recherche n'a plus
de champ « Rechercher… » ni ⌘K visible, bulle `data-tip`) ; le pseudo est en 14,5 px, photo 30 px (choix de
l'utilisateur). **La bande défilante** (`.v2-tick`, `bandeau()` de `v5.js`, styles `v5.css`, 36 px), refaite en **ruban de cotes** (choix de l'utilisateur : plus de pastilles encadrées) : le prolongement de la barre du haut : **aucune démarcation** (choix de l'utilisateur — ni filet entre la barre et la bande, ni filet sous la bande ; même matière que la barre, au repos comme une fois la page défilée `v2-defile`, l'ombre douce passe sous la bande ; règles en fin de bloc « barre haute » de `v6.css`), fenêtre `.v2-tick-f` (fondu aux bords) où tout défile. **Le net réel** est la première cote, dessinée comme les comptes (plus de bloc fixe à gauche, choix de l'utilisateur) : le taureau `#jd-seal` pour logo (`.v2-tk-seau`), **cerclé de vert ou de rouge selon le signe** (or s'il est nul), « Net réel » en blanc comme les autres noms, petite courbe du net cumulé (payouts − dépenses dans l'ordre des dates), ▲/▼ et montant **vert ou rouge selon le signe** ; un clic ouvre la comptabilité (`data-vue`). Puis les comptes actifs, **sans cadre** : logo rond de 22 px cerclé de la couleur de sa phase (`--ph` : or challenge, vert financé, violet live ; sans logo, un point), nom, petite courbe des 15 dernières séances (`.v2-tk-sp`), ▲/▼ et P&L vert / rouge, % ; un petit losange d'or sépare deux comptes ; au survol, nom en or et lueur. **Peu de comptes** (la bande tient dans l'écran) : elle part du bord droit, traverse jusqu'à sortir à gauche et revient par la droite (`tickRegler`, classe `entre`, `--tw` = largeur de la bande, recalculée au redimensionnement) ; sinon deux copies en boucle sans couture. 45 px/s, pause au survol.
**Mon profil** (`profilRendre`, styles en fin de `barre.css`) : fenêtre de 940 px — bandeau (photo 96 px avec
bouton appareil photo, nom, e-mail, badges : membre depuis, Google / e-mail, profil public / privé, Admin),
quatre chiffres cliquables (`profilChiffres` : comptes actifs, payouts, séances, challenges validés), sommaire
à gauche (`profilAller`, suit la lecture) et sections : Identité (+ « Voir ma page Communauté »), Adresse
e-mail (dernière connexion), Mot de passe, **Préférences** (fuseau du relevé Tradovate `profilFuseau` →
`sgChoisirFuseau`, animations `profilAnim` → `jdAnimations`), **Mes données** (copie JSON `profilExporter`,
Déconnexion). Mêmes identifiants qu'avant (`pf-pseudo`, `pf-mdp`… ; test `profil.mjs`).

La photo et le pseudo (`#hud-moi-b`) ouvrent au survol (souris) ou au clic un menu
`#hud-moi-pop` : « Mon profil » (`openSettings`) et « Déconnexion » (`moiSortir`). Le survol ne l'ouvre pas tant que
`window.JD_SURVOL_GELE` n'est pas passé (posé par `dicoFermer` : 700 ms après la fermeture d'une fiche du dictionnaire, dont la croix
est juste au-dessus).
La cloche (`#hud-notif`, **pastille rouge** = non lues : le rouge des badges d'Apple `#FF453A`, chiffre blanc — plus d'or,
choix de l'utilisateur ; `apple.mjs` l'exempte de la règle « le rouge ne dit qu'une perte ») ouvre `#hud-notif-pop` : demandes
d'abonnement (Accepter/Refuser), nouveaux abonnés, likes et commentaires sur mes
posts, signalements pour les admins — calculés depuis `public/`, `posts/`, `reports/`
(`notifRafraichir`, après la connexion puis toutes les 5 min) — et **les annonces économiques** ; l'état vit dans
`users/{uid}.notifs` (le premier relevé ne notifie rien).
**Au style d'Apple** (choix de l'utilisateur, 14 octobre 2026 : « comme sur Apple, regarde la librairie… que ça apparaisse sur
le côté en popup ») : une notification est une carte de verre (`notifItemHTML`, `ntfContenu`) — l'icône de l'app (le taureau
`#jd-seal` sur le carré noir des icônes d'app, `ntfLogo`) ou la photo du trader (son avatar à sa teinte, une silhouette grise
s'il n'a pas de profil public) avec le petit taureau en badge (`ntfIcone`), le titre en gras, l'heure à droite (« maintenant »,
« il y a 5 min »), le texte ; la croix en haut à gauche au survol (`notifRetirer`, toujours là au doigt). Le centre
(`.ntf-tete` « Notifications », « Tout effacer » en capsule) est un verre plus dense (94 %). **Les bulles** (`notifBulles` →
`notifBulle`, conteneur `#ntf-banc`, `role=region`, `aria-live`) : chaque nouvelle notification arrive sur le côté droit, sous la
barre et sa bande défilante (`--ntf-haut`), en glissant depuis le bord (la bannière de macOS ; au téléphone, sur toute la
largeur sous la barre, elle descend comme sur iOS) ; six secondes (`NTF_DUREE`, retenue au survol et au focus), un glissé vers la
droite (vers le haut au téléphone) ou sa croix la renvoie, un clic mène où elle dit ; trois au plus. Aucune bulle
(`notifBullesPossibles`) pendant le Mode Trading, l'équation, le monde, l'onboarding, la visite guidée, une fenêtre ouverte
(visible pour de bon : le centre d'ajout reste dans la page une fois fermé), ni quand le centre est ouvert — elles restent dans la
cloche ; ouvrir la cloche range les bulles. Une demande d'abonnement neuve arrive aussi en bulle (`notif.demVus`).
**Les annonces économiques** (demande de l'utilisateur : « ajouter les annonces, prévenir quand c'est le jour des news ») :
les annonces **américaines à fort impact** de Forex Factory (`/api/agenda`, relu au plus toutes les 30 min, `ntfAgenda`, ou le
cache du Mode Trading ; hors des semaines couvertes, les grandes dates de `MACRO_CAL` à 8 h 30 / 14 h de New York, `ntfNy`),
vérifiées toutes les 30 s (`notifAnnonces`) : **le jour même** (« Jour d'annonces », dès la première visite d'un jour de bourse
s'il reste une annonce au-delà du quart d'heure), **la veille au soir** dès 18 h (« Demain, jour d'annonces », le vendredi
« Lundi… ») et **un quart d'heure avant** chaque annonce (« Annonce à 14:30 », celles d'une même minute ensemble, « Dans N
min. » puis « C'est tombé. »), à l'heure de Paris (`ntfParis`) ; chacune une fois par compte (`notifs.nv` = {clé: instant} ;
ses clés « a: », « j: », « d: » nettoyées après dix jours) ; un clic ouvre le Mode Trading. **Mon profil → Préférences** : interrupteur « Annonces économiques »
(`profilNotifHTML`, `notifAnnoncesBascule` → `notifs.annonces = false`). Dans les tests, `base.mjs` sert un agenda vide par
défaut (sinon le secours MACRO_CAL poserait une bulle sur ce qu'un test clique) ; un test pose sa route. Test : `barre.mjs`
(et 390 844). Sources `barre.js` et
`barre.css`, injectées par `python3 outils/comparateur/injecte.py`. Ne pas mettre
« logout » dans un `onclick` de la barre (l'ancien thème vide ces boutons).
Les écritures de suivi (notifications vues, relevé) passent par `notifSauver` :
`window.jdSauverMuet` fait taire la pastille « Enregistré » des enveloppes de `saveUserData` (v3.js, v5.js).
**Les bugs des notifications corrigés le 31 octobre 2026** (demande de l'utilisateur : « règle tout les bugs concernant les
notifications également » ; un lecteur en avait relevé 18, chacun rejoué par `notifs.mjs`) :
- **Une lecture qui compte vient du serveur** (`ntfLireListe`) : hors ligne, `getDocs` rend le cache (souvent vide,
  `metadata.fromCache`) — un échec, comme une lecture ratée ; `notif.ok` dit ce qui a été lu au serveur (`pub`, `posts`, `mien`,
  `rep`) et le reste n'est ni comparé ni remplacé (une liste d'abonnés vidée faisait revenir chaque abonné en « Nouvel abonné »).
  La photo du premier relevé (`notifs.init`) attend que les abonnés et les publications aient été lus ; celle des signalements,
  leur première lecture.
- **Les likes et les commentaires** : ses propres publications sont lues aussi (`where('uid','==', moi)`, `limit(100)` : la requête
  du mur, sans index composé), avec les 80 dernières de la Communauté ; une publication qu'on ne suivait pas est une photo (ses
  likes d'avant ne s'annoncent pas) ; une publication qu'on publie est suivie aussitôt (`notifPostNeuf`, appelée par `publier.js` et
  `rapPartager`) ; `notifs.posts` perd les publications effacées (quand toutes ont été lues). Un commentaire neuf : les derniers
  sont lus (`ntfComsRecents`, `orderBy('cree','desc')`) et ceux du trader ne lui sont pas annoncés (répondre sous sa propre
  publication) ; les signalements sont retenus par identifiant (`notifs.repv` ; un traité et un nouveau entre deux relevés
  laissaient le nombre égal).
- **Le texte** : jamais l'enveloppe JSON d'une publication (`ntfPropre`, `sfTexte` ; sans texte, « ta séance », « ton payout », « ton
  challenge » ou « ta publication », d'après `cmCat` ; `ntfEx` nettoie celles déjà rangées).
- **Ce qui est vu** : ce que le centre ouvert a montré est vu à sa fermeture (`notif.tsVu` ; la pastille restait allumée) ; le
  niveau du Pass s'y affiche aussitôt ; l'Activité de la Communauté a son propre seuil, pour la vie sociale seule (`notifs.vuAct`,
  `ntfSocial`, `ntfSeuil` : voir « L'Activité »). Une demande traitée ailleurs que dans la cloche (`sfRepondre`) la quitte aussitôt
  (`notifDemRetirer`).
- **Un clic sur un like ou un commentaire** ouvre la publication par `cmPostOuvrir` (dans le fil affiché, on y va ; sinon en grand ;
  pas chargée, elle se lit) : le Fil sur une autre section ou un filtre ne la montrait pas.
- **Les heures** : « hier » seulement pour la veille à Paris (`ntfJours`), sinon « il y a N j » ; celles du centre ouvert avancent
  (`ntfHeures`, toutes les 30 s, `<time data-ts>`) ; une bulle dit l'heure de sa notification (une mention, celle de sa publication).
- **Les bulles** : aucune par-dessus une fenêtre ouverte — toute fenêtre `aria-modal` visible (l'opacité de ses parents comptée,
  `ntfFenetreOuverte`, `ntfBloque`), en plus de la liste d'avant — ni sur un panneau de la Communauté ouvert (`CMX.ouvert`) ; une
  bulle déjà là se range quand l'un d'eux (ou un mode : l'équation, le monde…) s'ouvre (`ntfGuetter`, toutes les 0,4 s tant qu'une
  bulle est là). **Au doigt** : au téléphone la bulle garde le glissé (`touch-action:none` : laissé au navigateur, il défilait la
  page) ; la fin du geste se lit au dernier mouvement (le `pointercancel` de Chrome a des coordonnées à 0 : tout glissé vertical la
  renvoyait, même vers le bas) ; ni le `:hover` collé après un toucher ni le focus qu'un toucher donne au bouton ne la retiennent
  (seul un focus venu du clavier, `ntfClavier`) — elle restait affichée.
- **Les clés « une fois »** (`notifs.nv`) : chacun les siennes — la cloche ne nettoie que « a: », « j: » et « d: » (elle effaçait
  aussi celles des autres modules : un nouveau compte Tradovate, un compte à valider, une position sans stop revenaient dix jours
  après) ; « cv: » (`veille.js`) part avec un compte qui n'est plus en cours ; « db: » (`debrief.js` : une séance déjà notifiée, même
  effacée de la cloche puis la page rechargée) au bout de trois jours ; « sw: » comme avant ; « tvn: » et « tvp: » restent.
- **La vue lecture seule d'un membre (admin)** : rien ne se relève ni ne s'annonce (`ntfVueAdmin` : `notifRafraichir`,
  `notifAnnonces`, `cmnRelever`, `swnVeiller`, `cvlVeiller`, `dbfFin`, `tvnProposer`, `tvpNotifier`, `psNotifier`) ; la cloche montre
  les notifications de l'admin (`ntfD` : `adminVueOriginal.ud`), ses écritures attendent la fin de la vue (`notif.differe`) ; un clic
  sur une notification quitte la vue.
- **Deux appareils** : la pastille et le centre ouvert suivent ce qu'un autre appareil change (`jd-sync-recu`, `jd-notifs-recu`) ;
  le champ `notifs` s'écrit par une transaction qui le fusionne avec celui du serveur (`jdNotifsEcrire`, `ntfFusion` : voir la note
  `sauvegarde`).
- **Le focus du clavier** : la cloche ouverte au clavier le donne à son titre (`#ntf-titre`, `tabindex=-1`, sans contour) ; après
  une croix, « Tout effacer », Accepter ou Refuser, il passe à la carte voisine (`ntfFocus`), plus au haut de la page.
- La synchro Tradovate réservée à Hichem : ses notifications restées chez un autre membre se taisaient déjà (`tvxNotifPropre`,
  `sync.js`) — vérifié, rien à changer. Le mode clair des notifications, et les changements d'heure (Europe le 25 octobre,
  États-Unis le 1er novembre 2026 : `ntfNy`, `ntfParis`) : vérifiés, justes.
**La relecture des correctifs** (même jour, une revue en adversaire ; dix contrôles de plus dans `notifs.mjs`) :
- l'Activité lit aussi l'extrait d'une notification rangée avant le correctif sans son enveloppe (`cmxActEx` → `ntfEx`) ; un extrait
  coupé au milieu de la marque se coupe à son séparateur invisible (`ntfPropre`) ;
- « vu » ne prend jamais une heure d'après maintenant (`notif.tsVu`, `CMX.actTs`, l'heure d'une mention `cmnTs`) : une mention
  porte l'heure de l'horloge de son auteur — en avance, une fois vue, elle faisait passer pour lu tout ce qui arrivait jusque-là ;
- pendant la vue lecture seule d'un membre, un clic sur une carte du centre, Accepter ou Refuser quittent d'abord la vue
  (`ntfSortirVue`, dans le `onclick` de `ntfAllerJS` et dans `notifRepondre`) : une mention, le Pass, le swing et un message sont
  menés par leur module avant `notifAller` ;
- deux appareils qui relèvent le même événement en même temps (chacun son identifiant, l'instant y entre) : la fusion n'en garde
  qu'un (`ntfSig`, `ntfSansDoublon` : un like, un abonné, un commentaire, un signalement, le niveau du Pass — un insigne, une vente ou une offre du marché par son
  identifiant (`ins`, `lid`, `oid` : deux différents ne se confondent plus) —, une position sans stop,
  à un quart d'heure près) — l'écriture d'un bloc d'autrefois n'en laissait qu'un ;
- une position publiée en Swing est suivie aussitôt (`swmPublier` → `notifPostNeuf`) : sans elle, ses premiers likes n'étaient
  qu'une photo.
Test : `notifs.mjs` (1440 900, 390 844, `JD_CLAIR=1` ; ses captures `shots/notifs-*`).

**Les traders que je suis** (7 novembre 2026 : « notifier à chaque fois qu'une personne qu'on suit a posté / commenté ou liké un de
nos posts ; dès que la personne qu'on suit a posté sa séance et qu'elle est disponible dans Comparer les séances ») — `barre.js`,
`ntfSuivisRelever` (mes abonnements : `d.social.suivis`) :
- **Une publication neuve** d'un trader suivi (`t:'sp'`, « Nouvelle publication » : « Eyniss a publié sa séance : « … » », un payout,
  un challenge validé, un repartage, son bilan ; `ntfExAutre`, `ntfSpQuoi`) : lue dans les 80 dernières que la cloche lit déjà (aucune
  lecture de plus) ; jamais une salle (`slEstSalle`), jamais un profil privé qui ne m'a pas accepté ni un profil introuvable
  (`ntfVerrou`), seulement de moins de deux jours, cinq au plus par relevé ; **la photo** : au premier relevé (`notifs.spv` absent) et
  pour un trader que je viens de suivre (`notifs.sps`, mes abonnements au relevé d'avant), rien ne s'annonce. Un clic ouvre la publication.
- **Qui commente** : un commentaire sur ma publication nomme son auteur et cite son début (« SniperNQ a commenté « … » : « … » » ; à
  plusieurs, « LeaScalp et 1 autre ont commenté « … » ») — `uids`, `ps`, `cx` lus avec les derniers commentaires (`ntfComsRecents`, déjà
  lus) ; la photo de qui a commenté sur la carte. Une annotation de revue garde son texte (`cmvNtfTexte`). Les likes étaient déjà nommés.
- **Sa séance arrivée dans « Comparer les séances »** (`t:'cmp'`, « Séance à comparer » : « Eyniss a publié sa séance du jour (2 trades) :
  elle t'attend dans « Comparer les séances » ») : quand sa journée d'aujourd'hui ou d'hier, sur son profil public (`stats.jours`), a
  changé depuis le relevé d'avant (`notifs.cmp` = {'uid|jour': signature}), la cloche lit **son partage, une fois** (`partage/{uid}`,
  `ntfLireDoc`, six au plus par relevé ; jamais au cache) : s'il apparaît dans Comparer (`cmp`) et que la journée a des trades avec leurs
  prix (`ntfTradesCmp`, la règle de `socSourcesCmp`), elle s'annonce **une fois** (`notifs.cmpA`). Un clic (`notifAller('cmp', uid,
  jour)`) ouvre Comparer ce jour-là, sa ligne dépliée (`soc.jourCmp`, `CC.ouv`). Un profil privé accepté n'en a pas (ses journées ne
  sont pas sur le profil public).
- Leurs identifiants disent l'événement (`sp-<pid>`, `cm-<uid>|<jour>` ; `ntfSig` `n|` et `m|`) : deux appareils n'en gardent qu'une.
- **L'Activité de la Communauté** les montre aussi (`CMX_ACT_T` : `sp`, `cmp` ; `cmxActItemHTML` de `plein.js` : la photo, le texte, la
  vignette ; un commentaire nommé montre la pile des photos) ; **« Pour toi » de l'accueil** les compte (« 2 publications de traders
  suivis · 1 séance à comparer », `acmNouveautes`). Test : `notifsuivis.mjs` (et 390 844) ; `notifs.mjs` [3] attend le commentaire nommé.

### L'avatar par défaut

Sans photo, un membre a un avatar à **sa teinte** (`jdAvTeinte(uid)` / `jdAvStyle`, la même partout) :
dégradé profond, reflet, initiales blanches (`.jd-av`, `barre.css`) — barre du haut (`data-ini` sur
`.hud-stat`), menu du compte, Mon profil, Communauté (`sfAvatar`), admin (`adminAvatar`). Plus de disque doré.

### Le logo et le nom

Le symbole `#jd-seal` (webp 512 en `data:`, utilisé par la barre, le préchargeur, l'écran
d'accès, le bilan, l'onboarding) est le **taureau à cornes en or** choisi par l'utilisateur,
**sans aucune mention de sa source** (choix de l'utilisateur) ; favicon et apple-touch-icon en
PNG 180 (carré noir arrondi). Le nom s'écrit **MINOTOR TRADING** dans **la police d'Apple** (choix de l'utilisateur) : `--v-brand` de `v2.css` = `-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter…` — le vrai SF Pro sur Mac / iPhone / iPad, **Inter** ailleurs (chargée dans `#jd-polices` ; SF Pro ne peut pas être hébergée : licence Apple). Même pile pour `.au-mot` (`auth.css`) et la marque des certificats (`VC_MARQUE`, `certificat.js`). **Couleurs : MINOTOR en blanc** (dégradé blanc → ivoire), **TRADING et les filets en or** — pas tout en or (choix de l'utilisateur). MINOTOR en grand (600, espacé), TRADING en petites capitales espacées, lettres en `<i>`, centré entre deux filets d'or (`.au-sous`, `.au-vl-mq-s` du préchargeur). **Partout le même logo** (choix de l'utilisateur) : barre du haut, préchargeur (le nom sous la lentille de verre, `.au-vl-mq`), écran d'accès, onboarding (`.ob-marque`), bilan pour le comptable (`.cpb-marque`, TRADING lettre à lettre en `<em>` entre deux filets), certificats, et l'image de partage `og.png` — régénérée par `node outils/tests/og.mjs` (taureau `#jd-seal` lu dans `index.html`). Michroma reste chargée pour les titres des certificats (PAYOUT, CERTIFICAT). **Espacement des lettres** : la couche `v2zero` d'`injecte.py` le remet à zéro partout ; seul ce que déclarent `v2.css` et `outils/apple/apple.css` passe (couche `v2fort` : les titres serrés d'Apple, le jour de la page de calendrier `.ap-date` en capitales) — un espacement voulu ailleurs (bilan, accès) se déclare donc dans `v2.css` (ou `apple.css`). Logo de la barre : 44 px (36 px sur mobile), **sans filet entre le logo et le nom** (choix de l'utilisateur), animé comme sur l’écran d’accès (`.hud-halo` d’or qui tourne, `.hud-reflet` masqué par `--au-logo`, flottement `hudFlotte` ; rien en mouvement réduit). **La barre du haut ne garde que MINOTOR** (choix de l'utilisateur, 16 octobre 2026 : « enlève le texte trading et laisse juste minotor, bien centré par rapport au logo » ; `.hud-subtitle` caché), rogné à la hauteur de ses capitales (`text-box`) et centré au pixel sur l'encre du taureau (1 px plus bas sur ordinateur : ses cornes montent l'encre du logo ; 3 px de marge dedans, sinon le dégradé coupe le bas des O et des R).

### L'écran d'accès et le préchargeur (`outils/auth/`)

`auth.css` et `auth.js`, injectés par `python3 outils/comparateur/injecte.py`.
**Préchargeur** (`#boot-overlay.au-boot`, actif dès l'ouverture) : **« Verre liquide »**, la proposition C (choix de
l'utilisateur parmi cinq, 15 octobre 2026 : « je suis pas fan de l'animation, on peut faire beaucoup mieux et dans le style
d'Apple » puis « j'aime beaucoup le C » ; planche des cinq : l'artefact AGUsBJkczfo1VxdNoBym5U). Sur un fond noir franc, le nom
(`.au-vl-mq` : MINOTOR blanc, TRADING en or entre deux filets d'or, police d'Apple) sort du flou ; **une lentille de verre**
(`.au-vl-lens`, 140 px : reflet en haut, épaisseur sombre en bas, filet clair) paraît sur le M et le I, **glisse en grossissant
le nom** (dedans, la même scène grossie 1,34 fois, `.au-vl-mag`), puis **monte au-dessus** avec un léger rebond, et **le
taureau** (`--au-logo` en image) y paraît ; tant que le site se charge, **un filet de lumière fait le tour de l'arête** (un
tour en 7 s). Repères : nom à 0,04 s, lentille à 0,16 s, glissé de 0,24 à 1,08 s, montée de 1,02 à 1,6 s, taureau à 1,06 s.
**Rien d'autre que transform, opacity et filter ne bouge** (le navigateur joue tout hors du fil principal : l'intro reste
fluide pendant que la page de plusieurs Mo se charge) : la lentille vient de la gauche par deux enveloppes (`.au-vl-lx`
glisse, `.au-vl-ly` monte, chacune son rythme) et la scène grossie recule d'autant (`.au-vl-mx` / `.au-vl-my`, 1,34 fois le
chemin, même rythme) ; l'arête tourne en `rotate` — **jamais de propriété personnalisée animée** (un `@property` global
comme `--cx` casserait les autres modules), ni boucle image par image (plus de canvas ni de braises). Plus de message ni
de ligne de chargement : `#au-etat` (`role=status`) ne parle qu'au lecteur d'écran (« Chargement de ton espace… », puis
« Bienvenue »). `runBootSequence` le (re)lance (un élément qui réapparaît rejoue ses animations) ; `bootTerminer(fn)`
déclenche la sortie quand l'intro a joué (`AU_MIN` 1,7 s ; 0,2 s en mouvement réduit) : la lentille s'ouvre et se floute
(0,64 s), le nom s'efface (0,42 s), le fond noir s'efface de 0,22 à 0,84 s pendant que la vue se pose (`body.au-arrivee` :
`.view.active` de 0,985 à 1) ; `fn` est appelé à cet instant (l'écran d'accès apparaît alors) ; une fin demandée pendant
la sortie appelle `fn` tout de suite. Rangé (`hidden`) 0,9 s après. Filet à 12 s. Aucun son. Mouvement réduit : la lentille
posée avec le taureau, un fondu à l'arrivée et au départ. L'espacement des lettres du nom est déclaré aussi dans `v2.css`
(`.au-vl-mq-m` et ses lettres, `.au-vl-mq-s` et son `b`), sinon la couche `v2zero` l'effacerait. Le préfixe `au-v-` est
pris par la vitrine de l'écran d'accès : celui du préchargeur est `au-vl-`.
L'alpha du logo `#jd-seal` sert de masque à l'écran d'accès, à la barre et au mode boss (`--au-logo`, posé par un petit
script juste après le préchargeur).
`base.mjs` attend que le préchargeur ait fini avant de rendre la page aux tests.
**Écran d'accès** (`#login-overlay.au-acces`, `data-tab`) : à gauche la marque
(accroche avec « prop firms » en or ; vitrine `#au-vitrine` : carte de compte en verre
inclinée en 3D qui suit la souris `--vx/--vy`, anneau vers l'objectif, chiffres qui
défilent `auCompter`, jauge de drawdown, courbe ; trois pastilles à des profondeurs
différentes ; logos des firmes du comparateur qui défilent `auVitrine`), à
droite la carte de verre (onglets à pastille glissante, « Continuer avec Google »,
champs à icône, œil du mot de passe `auOeil`, jauge `auForce`, bouton d'or à roue
`authOccupe`). Une seule colonne sous 980 px. Les identifiants d'avant restent
(`login-email`, `doLogin`, `doSignup`, `doReset`, `switchAuthTab`…).
**Refait le 1er novembre 2026** (demande de l'utilisateur : « refais la page de connexion, enlève les carrés derrière, la grille
fait site IA, et enlève TRADING du logo », puis « le labyrinthe, rentre-le le plus discrètement et sans qu'il déborde, adapte-le à
la page » et « enlève les halos de la page, ça ne fait pas Apple »).
- **Plus de grille** (`.au-grille` retirée) : à sa place, **le dédale** des pages de vente (`svg.au-laby`, même géométrie :
  `dedale(11, anneaux=5, r0=7, n0=44)` de `outils/vente/pages.py`, chemins écrits dans `index.html`).
  - Murs d'or très pâles (0,12), fil d'Ariane doux (0,45) qui parcourt la solution, rotation en 300 s.
  - **Derrière la carte, qui cache son cœur, et il ne bouge pas** (« on ne doit pas voir le milieu du labyrinthe, il doit être
    caché par la carte connexion / inscription », puis « il peut tourner mais pas bouger de derrière ») : le `svg.au-laby` vit
    dans l'enveloppe de la carte, `#au-carte-zone`, et le CSS le centre sur elle ; il la suit toujours, même quand elle change de
    hauteur avec l'onglet. `auLaby` (`auth.js`) ne règle que sa taille (`--lt`) : son cœur, 7 / 12,8 du rayon, plus petit que la
    carte, et rien ne sort de l'écran. Recalculé à l'affichage et au redimensionnement. Le fil d'Ariane part de l'entrée.
- **Le logo dit MINOTOR seul** : le `.au-sous` (TRADING) de l'écran d'accès est retiré ; dans le préchargeur, `.au-vl-mq-s`
  (TRADING et ses filets) est masqué (`display:none`), son nom dit « Minotor ».
- **Le taureau en or, le même que dans la barre** (« l'icône Minotor en or », puis « je veux le même logo que sur l'app ») :
  `.au-logo` prend l'image du logo elle-même (`--au-logo`), sans le verre transparent qui le rendait gris ; ni arête claire ni
  ombre (`.au-arete`, `.au-ombre` masquées), seulement le reflet qui passe, comme `.hud-seal`. La barre garde sa lueur très
  discrète ; l'écran d'accès n'en a pas (plus de halos).
- **La vitrine montre les vraies cartes de Mes comptes** (« reprends le vrai design des cartes comptes, là ça n'y ressemble
  pas ») : `auCartes` (`auth.js`) les dessine avec `cptCarteHTML` en lecture seule, à partir de deux comptes d'exemple, chacun
  dans sa phase (`currentPhase` posé le temps du dessin, puis rendu) :
  - Apex 50K, un challenge en mode boss ;
  - Lucid 50K, un financé avec son payout n°1.

  Elles sont réduites à 0,55 (`.au-v-c`, `--k`) dans `#au-v-cartes`, les trois pastilles empilées à droite. Une évolution des
  cartes de l'appli passe toute seule dans la vitrine. L'ancienne carte dessinée à la main (avec son « Drawdown restant ») est
  retirée.
- **La bande des prop firms** défile en 96 s (au lieu de 38). Sur les écrans peu hauts, à l'ordinateur, la colonne de gauche se
  resserre (au-dessous de 900 px de haut, la vitrine passe à `zoom:.84` ; au-dessous de 800 px, `.7` et l'accroche en 34 px ;
  au-dessous de 700 px, la vitrine disparaît) : la bande se voit sans défiler, de 1 280 × 720 à 1 880 × 950.
- **Plus de halos** : ni lueurs dorées (`.au-blob`, retirées du balisage), ni auréole du taureau (`.au-logo-w::before`) ; le fond
  est noir franc. L'ombre portée du taureau (`.au-ombre`) reste.
**Google** : `doGoogle` (`GoogleAuthProvider`, fenêtre puis redirection si bloquée,
`getRedirectResult` pour les erreurs) ; un profil vide prend le prénom et le nom du
compte Google (`enterApp`). À activer dans la console Firebase (Authentication →
Sign-in method → Google) avec les domaines autorisés.
**Panne du 1er novembre 2026** : sur `www.minotortrading.com`, Google répondait « Ce site n'est pas encore autorisé pour la
connexion Google » (Firebase : « The current domain is not authorized for OAuth operations »). Le domaine manquait dans
Authentication → Settings → **Domaines autorisés** ; `seventrading.vercel.app` marchait. Il faut y avoir `minotortrading.com` et
`www.minotortrading.com`, ce que seul un propriétaire du projet Firebase peut ajouter.
