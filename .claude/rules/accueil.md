---
paths:
  - "outils/accueil/**"
  - "outils/tests/accueil.mjs"
  - "outils/tests/accueilcm.mjs"
---
# L'accueil

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### L'accueil (`outils/accueil/accueil.js` et `accueil.css`)

**Ton profil de la Communauté en tête (7 novembre 2026, en ligne : la « version 1 », le voile sur toute la bannière ; la version B, l'ombre seulement derrière le texte, abandonnée — « j'aime pas du tout »)** — demande de l'utilisateur : « mon profil dans Communauté doit
apparaître à la place de ça [le bandeau « Bonjour »], comme ça quand les gens modifient leur profil dans Communauté ils peuvent voir les
changements également sur leur tableau de bord ; par contre tu me mixes ça avec le P&L et la phrase de motivation ainsi que le bouton
Mode Trading ». `accPfRendre` (appelé par `renderHome`) pose `#home-pf` (`.cm.cm-pf.cm-ig.hp`, les styles de la Communauté) juste avant
le bandeau d'avant, qui reste dans la page, caché (`.home-hero.hp-vide`) : **la tête de ton profil** (`cmAccueilProfil` → `spTeteHTML`
de `communaute/fil.js`, la même fonction que la page du profil : ta photo et sa story ou ton direct, ton nom et ton sceau du Pass, ta
série, « Modifier le profil » — la feuille de la Communauté, `spEditer` ; enregistré, l'accueil suit —, partager, tes publications,
abonnés et abonnements — un clic mène à ton profil de la Communauté, `cmAccProfil` —, ton titre, vérifié, ville, ta
bio, ta citation, tes tags, tes prop firms, tes 4 dernières semaines, ta bannière du Pass), puis sous un filet, **à gauche la date, la
phrase du jour et « Mode Trading », à droite le bénéfice net** et ses repères — ces éléments-là sont ceux du bandeau d'avant, déplacés
une fois dans la carte (mêmes identifiants : `a2Phrase`, `homeNetRendre`, `mtOuvrir` les retrouvent). « Bonjour, X » n'est plus en vue
(`#home-hello` reste, caché). Hors de la Communauté, deux chiffres se lisent à part : tes publications (`cmMurCharger`) et tes abonnés
(`cmAccAbonnes` : `public` où `suivis` contient ton uid ; un profil privé, ses abonnés acceptés seulement) — « – » tant qu'ils ne sont
pas lus. En Swing, la carte se cache comme le bandeau d'avant. Sans membre connecté (aucun uid), le bandeau d'avant reste. **La version de base est gardée** (« garde en mémoire la version de base au cas où je veux revenir à avant ») : le bandeau « Bonjour » reste dans la page, caché ; `ACC_PROFIL_TETE = false` (`accueil.js`) le rend tel quel. Dans git, `main` juste avant la carte du profil : `0702dd6`. Test :
`accueil.mjs` (bloc « Ton profil de la Communauté en tête »). **Plus de plaques : la bannière s'assombrit sous le texte** (même jour, après plusieurs essais de plaques de verre — encadrées
« comme le bouton Mode Trading », puis en verre liquide de plus en plus transparent — : « supprime les plaques et assombris la bannière ;
selon les bannières, des fois tu devras faire l'inverse, pour que les textes ressortent bien ») : un voile noir réglé bannière par
bannière (`--hp-voile` dans `accueil.css` : fort sur les bannières à motif — labyrinthe, méandre, pourpre, bougies, Égée —, moyen sur
les claires — or, aurore, aube, marbre, Olympe, sable, Minotaure —, léger sur les sombres — nuit, ardoise), **éclairci d'un quart** une fois en ligne (« t'as un peu trop assombri ») ; dans la Communauté,
l'en-tête du profil a déjà le sien (pass.css, `#view-commu`). **Ta photo garde le contour du Pass que tu portes** (« pourquoi y'a pas
le contour que j'ai mis dans Communauté ? ») : sur l'accueil, `spTeteHTML(…, {accueil:true})` ne pose pas l'anneau de ta story, qui
cachait le cadre (pass.css : dans l'anneau d'une story, le cadre se tait). **Le haut de la carte est à la hauteur du menu** (« le menu et la section mon profil doivent être alignés ») : au-delà de
1 200 px, la page de l'accueil commence à 12 px sous la bande défilante, comme le menu qui flotte (`accueil.css`, `:has(>#home-pf)` ;
ni en Swing, ni le menu fermé). **Validé et en ligne** (« on garde la version 1 et on la déploie ») : la mise en
page (le profil en haut, la journée et le net dessous), « Bonjour » retiré, les chiffres qui mènent au profil.


La bascule Scalping · Swing est dans la barre du haut (`#jdm`) ; en mode Swing, le cockpit swing (`#sw`) remplace le bandeau et
`#acc2` (voir « Les deux modes : Scalping et Swing »). Ce qui suit est l'accueil du mode Scalping, inchangé.
Le bandeau « Bonjour » (`.home-hero` : salut, date, bénéfice net global, « Voir autrement » /
« Repères ») **ne se touche pas** (choix de l'utilisateur), sauf le **bouton « Mode Trading »** (`#mt-lance`, sous la phrase, sans sous-titre) et la **phrase du jour** demandée ensuite
(`#home-quote`, `a2Phrase` : motivation pour la vie en général, pas seulement le trading — `A2_PHRASES`
= [texte, auteur] : citations à l'auteur vérifiable (sinon sans auteur) et phrases sans auteur ; une par jour
de Paris, ordre mélangé, toutes vues avant qu'une revienne ; grand guillemet d'or, Cormorant Garamond
italique — `#jd-police-citation` —, auteur en or, pas de cadre) ; `renderHome` le remplit — le bénéfice net a
son sélecteur **Ce mois · Cette année · Depuis le début** (`homeNetRendre` / `homeNetPer`, `homeFiltre.mode`
= mois / annee / tout, gardé dans `jd-home-filtre` ; seul le bandeau se redessine). **Sous le net** (refait à la demande de l'utilisateur, seule autre partie touchée) : l'opération du net sur une plaque de verre `.hn-eq` (Payouts reçus − Dépenses, puis « Pour 1 $ dépensé : $X reçus », fil vert / rouge de leur part en bas) et la ligne des repères `.ech2` (`echHTML`) : « Ton net te paie : mois de loyer ×35 · Voyage 40 % » (`echFait` : net de la période en € — taux Before 30 ou défaut — ÷ prix du repère ; ×N = N fois, sous une fois la part déjà payée en %, jamais « 0,4 » qui ne se comprend pas) ; chaque repère est un **médaillon** (`echAnneau`, `.ech3`, choix de l'utilisateur) : l'anneau d'Activité de 52 px (piste opaque `#2C2C2E`, arc plein au vert d'un gain) qui se remplit de la part payée à l'arrivée, chiffre au centre, libellé dessous ; plein (×N), le chiffre passe en vert — plus de lueur ni de bague de crans qui tourne (style Apple : dans le bandeau, seuls les verts d'accent sont partis, avec les deux icônes de l'opération du net `.hn-eq-c`, désormais des pastilles grises), « Modifier » → fenêtre maison `echOuvrir` (ton net de la période et son taux, « Comment ça marche », une ligne par repère : nom, prix en €, ce que ton net en paie en direct, ↑ pour le remonter, × ; idées toutes prêtes, éteintes une fois ajoutées ; rien d'enregistré avant « Enregistrer »). **Revue après la remarque d'un client** (15 octobre 2026 : « ça bugue, je ne comprends pas comment l'utiliser ») : un prix se lit à la française (`echPrix` : « 1.200 », « 1 200 », « 1 200,50 € » ; un prix sous 5 € fait demander s'il ne manque pas des zéros, `.ech-av`) — « 1.200 » valait 1,20 € ; **Entrée** passe du nom au prix puis à la ligne suivante, et n'enregistre qu'au dernier champ (⌘ / Ctrl + Entrée partout) — elle fermait la fenêtre ; une ligne à moitié remplie **se signale** (`.ech-msg`, la ligne en orange, le focus dessus) au lieu de disparaître ; fermer avec des changements → `jdConfirmer` (« Abandonner les changements ? ») ; l'accueil montre **les trois premiers** (`ECH_MAX`) et « +N » ouvre les autres — on ne les voyait nulle part ; chaque médaillon est **un bouton** (il ouvre sa ligne, sa bulle `data-tip` dit le calcul, `echBulle` : « Ton net (31 062 €) paie 26 fois « Loyer » (1 200 €) ») ; un multiple énorme s'abrège pour tenir dans l'anneau (`echCourt` : ×1,2 k, ×26 k, ×1,3 M) ; un net qui n'est pas positif sur la période **le dit** (« Ce mois-ci, ton net n'est pas positif : tes 5 repères reviennent dès qu'il l'est », « Voir avec ton net depuis le début » → `homeNetPer('tout')`) au lieu d'effacer les médaillons ; au téléphone, trois médaillons de 62 px et « +N » sur une ligne. Sans repère : « Et en vrai, ton net représente quoi ? » et « Ajouter un repère ». Plus de boutons « Voir autrement » / « Repères » (`echAlt`/`echEdit` retirés). `renderHome` appelle ensuite `acc2Rendre(data)`, qui dessine l'hôte `#acc2`, **au style d'Apple** (13 octobre 2026 : le vert ne dit qu'un gain ; plus de point « en direct », de liseré, de pion cerclé de couleur, de sol, de halo, de faisceau, de projecteur ni d'inclinaison ; les pièces du socle `apple-ui.js`) : **Le trésor** (le bandeau arc-en-ciel « Équation du risque » qui le précédait est retiré, choix de l'utilisateur : l'équation est dans le menu, rubrique Ma journée) — **le même pupitre que le trésor du coffre-fort** (`.a2-tresor.vt-salle`, styles du coffre étendus à `#acc2` dans `coffre.css`) : le mot « Coffre » (le seul mot géant de la page, dans ce pupitre du haut), la porte `vtCadranHTML` à gauche (total au centre, les 12 derniers mois en aiguilles d'or, anneau de l'objectif de payout `homeMilestones.payout` fixé par `a2Objectif` → `jdDemander`), à droite les 12 derniers mois en grand (`.vt-tr-n`, vert plein sans lueur) et **la vitrine** (un certificat par payout, du plus récent, « Record » sur le plus gros, défilement `a2Vitrine`), en bas la bande de cinq instruments du coffre (`.vt-ks` : moyenne, record, le dernier, rythme, pour 1 $ investi — trois puis deux de 641 à 1 180 px, deux par ligne au téléphone, le cinquième sur toute la largeur ; voir « Le coffre-fort ») ; la part de chaque prop firm en barre est retirée (choix de l'utilisateur) ; **Tes comptes en cours** (une carte par compte, `a2CarteHTML` : le verre gris du site, sans liseré ni taille géante en filigrane, logo, nom, la phase en pastille grise `.ap-badge` ; **la médaille** des cartes du tableau de bord (choix de l'utilisateur : `cptMedailleHTML`, réduite à 80 %, dans `.a2-ca-hr` ; sa couleur `--cs` suit le P&L : vert, rouge, orange à l'équilibre, gris avant la première séance — plus de violet pour le live) : le compte est lu comme sur la carte du tableau de bord (`cptEtat`) — **le grand chiffre** (P&L du challenge, ou gain encore dans le compte d'un financé) qui compte (`.a2-nb`), à la couleur de son propre signe (`hausse` / `baisse` / `egal`), sa phrase (`cptSousCadran`) et **le solde** sur une ligne (`.a2-ca-so`, sans son %) ; **le graphique « cours et volume »** (`cptCourbeHTML`, `.cpt-skw`) des cartes du tableau de bord (leurs `div` passées en `span` : un bouton ne contient que des `span`) ; sans le module des comptes, la petite courbe de la Bourse (`apSpark`, `.a2-ca-sk`) ; bande de trois instruments à filets : Reste (challenge) ou Payouts ×N (financé), Drawdown (piste grise `apProg`, rouge sous 25 %) ou part des séances gagnantes (piste verte), Séances ; filtre Tous / Challenges / Financés / Live `a2Filtre` (gardé dans `jd-acc2-f`, caché s'il n'y a qu'une phase) ; 7 cartes puis « + N, voir tous » ; moins de 4 cartes → carte « Ajouter un compte » (rond gris au « + » blanc, même verre que les cartes) ; clic = fiche ; en tête deux capsules grises : % de challenges validés (sur les terminés) et % de financés payés, lus par `cpIndexComptes` — l'ancien entonnoir « De l'achat au payout » est retiré, choix de l'utilisateur) ; **Tes séances** (les 30 dernières, tous comptes confondus) ; **le mois en grand** (`#kal-home`, toute la largeur : `kalAccueil` → `kalMoisHTML(k,{accueil:true})`, le format de la page Calendrier sans relief ni mot géant, un clic sur un jour l'ouvre dans le calendrier) ; **Tes objectifs** seulement s'il y en a (semaine et mois **en cours**, `objCleAuj` ; les cartes-instruments de la page Objectifs, voir plus bas). Bulles maison `.a2-tt` (`data-a2`, survol ou toucher ; un gain en vert, une perte en rouge, l'équilibre en orange). Plus de lingots 3D (`v5.js` ne les pose plus : il lui faut `#h-milestones`, retiré), plus de « Suivi du jour », « Argent réel », « Flux », grille de cartes ni filtre de période. Pas de bento.
**Tes comptes en cours, tes séances, tes objectifs en pupitres** (`vt-salle` + `a2-pu`, le verre du site ; chacun son titre et une phrase grise `.a2-pu-sous` — plus de « En direct » ni de mot géant) : **Comptes** — titre et nombre (`.a2-n`, pastille grise), les taux (`.a2-taux`), le P&L en cours qui compte et ce qui se passe (prêts, mode boss), le filtre de phase, **la course** (`.a2-co` : chaque compte en pion neutre — le logo tel quel sur un disque gris, sans anneau de couleur — à son avancement vers l'objectif ou le prochain payout, lu comme la carte du tableau de bord : un Apex sur tout son palier, `pctTout` ; couloirs dont l'écart suit la largeur, zone « Mode boss » grise et pleine, piste en filet plein, clic = la fiche), cinq instruments à filets (en cours, mode boss, prêts, le plus proche, reste à faire ; tuiles d'icône grises au symbole blanc), puis les cartes (`.a2-cas-w`) ; **Séances** — le net des 30 dernières qui compte, l'anneau d'Activité partagé (`apAnneau` : gagnantes en vert, à l'équilibre en orange, perdantes en rouge ; la part des gagnantes au centre), les barres pleines des séances (`rect.g` / `.r` / `.z` ; au survol, les autres passent à une teinte pleine plus sombre) et la courbe du cumul en trait gris plein, sans point au bout (`.a2-se-cum`), sans cadre autour ; cinq instruments (série et ses pastilles, meilleure, pire, moyenne, gagnantes) ; les cinq dernières sur leur page de calendrier d'Apple (`.ap-date` : jour, date, mois) avec leur résultat en vert / rouge / orange, au gris d'Apple, sans bordure colorée ; **Objectifs** — **les cartes-instruments de la page Objectifs elles-mêmes** (choix de l'utilisateur : `objCarteHTML(objEtat(g))` dans `#obj-acc`, les styles d'`objectifs.css` valent pour `:is(#obj,#obj-acc)` ; sans le module, de petites cartes à l'anneau d'Activité `.a2-gk-*`), « Tout voir », les séances restantes. Rien en mouvement réduit.
Test : `accueil.mjs` (et 390 844).

### La Communauté sur l'accueil (`outils/accueil/communaute.js` et `communaute.css`, préfixe `acm`, état `ACM`)

Demande de l'utilisateur, 7 novembre 2026 : « une section communauté dans le tableau de bord juste en dessous de la section
principale où il y a écrit Bonjour, Hichem ; je veux qu'à chaque fois qu'une personne se connecte elle ait un œil sur la
communauté, les dernières publications, etc. ». Fait dans une copie à part, **pas encore montré ni déployé**. Injecté par
`python3 -I outils/comparateur/injecte.py` (ses propres lignes, après la salle des traders et avant les adresses : styles avant
`responsive.css`, code après tous les modules de la Communauté, dont il lit l'état). Aucune fonction `api/`, aucune règle
Firestore nouvelle. Le bandeau « Bonjour », `#acc2` et le cockpit Swing ne changent pas.
- **La place** : l'hôte `#acm` (`section`, `aria-labelledby="acm-t"`, `data-casse="non"`) est posé par le code (`acmHote`, après
  chaque `renderHome`, enveloppé) **juste après `.home-hero` et avant `#acc2`** ; en mode Swing, **juste après « Ta semaine »
  (`#sw-salle`)** dans `#sw .sw-c` (le pupitre du salut du cockpit ; le même nœud est déplacé, rien ne se relit). Le sélecteur
  « Réel · Démo » reste en tête de `#acc2`, donc sous la section (elle ne dépend pas du monde : la Communauté est toujours réelle).
  **Nouveau design seulement** (`html:not(.v2) #acm` caché : l'ancien thème garde son accueil) ; cachée dans la vue lecture seule
  d'un membre (`adminVueActive`) et sans membre connecté.
- **Le pupitre** (le verre du site `--lg-*`, 22 px de rayon ; en Swing 26 px comme les blocs du cockpit) : **« La Communauté »**
  (20 px, comme les autres pupitres) et sa phrase grise (« Les dernières publications des traders, et ce qui se passe en ce
  moment. » ; « Le pouls de la Communauté arrive… » ; hors ligne, « Hors ligne · les dernières publications lues à 14:32 »), à
  droite **« Ouvrir la Communauté »** — la capsule de verre grise `.a2-btn` de « Ouvrir le coffre-fort » : **pas d'or** (l'accueil le
  garde à son action principale, le pictogramme du bouton Mode Trading). `acmCommu` ouvre le Fil.
- **Ce qui se passe maintenant, en une ligne** (`acmMaintenantHTML`, `.acm-now` : une bande à filets bord à bord, deux gestes au
  plus, l'un sous l'autre sous 640 px de pupitre) : **qui a tradé aujourd'hui** (`acmTradeurs` : la pile de quatre photos, « +N »,
  « 7 traders ont tradé aujourd'hui, toi compris » ; les profils publics dont `stats.jours[aujourd'hui].pnl` n'est pas nul, jamais un
  profil privé verrouillé ; toi par `socJours`, tes comptes réels seulement ; le week-end ou personne, une phrase ; un clic ouvre le
  Fil ; seulement avec les profils publics lus en entier) et **une seule chose de plus, la plus utile** (`acmUrgent`, dans cet
  ordre) : **une salle de marché ouverte** (`slSalles`, `slPhase` : « Salle de marché ouverte · CPI à 14:30 · dans 12 min », le
  compte à rebours **à l'orange de ce qui attend** `#FF9F43`, « tombée il y a 3 min » ; « Entrer » → `slOuvrir`), **un défi reçu**
  (`dfInvitations` : « SniperNQ te lance « 5 jours sans dépasser 3 trades » », « Répondre » → `lgVoir('defis', id)`), **les
  nouveautés qui te concernent** (« Pour toi » : les demandes d'abonnement, likes, commentaires, annotations — `x.tr` d'un
  commentaire —, nouveaux abonnés et mentions de la cloche pas encore vus, `ntfSeuil` ; « Voir » ouvre la cloche, `notifOuvrir`),
  **ta place dans ta ligue de discipline** (`lgClasser` sur ton groupe : « Ligue Stoïque · 3e sur 12 · zone de montée », « Ma
  ligue » ; gardée une minute, `ACM.lg`), sinon **la prochaine annonce forte** dans les 24 h (« CPI demain à 14:30 · salle dès
  14:00 »). L'agenda est celui de la cloche (ou de la Communauté) : la section ne le lit jamais (`acmAgendaPret`). Chaque geste est
  une tuile grise au symbole blanc et un bouton dont `aria-label` dit tout ; rien de vert ni de rouge sur cette ligne.
- **Les dernières publications** (`acmCorpsHTML`, `ul.acm-l` « Les dernières publications ») : **quatre cartes** (trois de 701 à
  1 000 px de pupitre ; **sous 700 px, une ligne par publication**, le média à gauche sur 112 px, trois cartes), les plus récentes
  d'abord. **Comme dans le Fil** : jamais une salle (`slEstSalle`, ni une publication sans `cree`) ; **un profil privé n'apparaît
  qu'à ses abonnés acceptés** (`acmVerrou`, la règle de `sfEstPrive` / `sfAccepte` sur les profils lus ici ; l'original d'un
  repartage verrouillé écarte le repartage ; dans une lecture courte, un auteur dont le profil n'a pas pu être lu ne se montre pas).
  **Une carte = un bouton** (`acmCarteHTML`, `.acm-p-b`, `data-pid` ; son libellé dit tout — « Séance de SniperNQ, il y a 25 min ·
  … : « début du texte » · 3 likes, 2 commentaires. Ouvrir la publication » ; le contenu en `aria-hidden`) : **le média**
  (`acmMediaHTML`, l'ordre des tuiles du mur, 16:10) — une image entière sur sa copie floutée (`object-fit:contain` ; une lecture
  `postImg/{pid}` par carte visible, `IntersectionObserver`, gardée dans `socImgCache` que la Communauté relit) ; **une séance** : son
  titre, **son net publié** (`data-montant="seance"`, vert / rouge / orange plein, `hausse` / `baisse` / `egal`), **sa petite courbe**
  (trait plein, ligne de zéro grise), « 7 trades · 86 % de réussite » ; un payout ou un challenge sans image : une affiche (le logo
  de la firme, « Payout », « Certifié » / « Sans certificat », « Validé ») **sans son montant** ; un bilan : le mois, sans montant ;
  une position du Swing : l'actif, le sens et le R ; un sondage, une annonce, une news : leur titre ; un texte : la citation — puis
  **la photo et le pseudo** (« Toi »), **la catégorie et l'heure** en gris (`CM_CATS`, « Séance · 25 min »), **le début du texte**
  (deux lignes, `data-montant="texte"` : les mots de son auteur, tels qu'il les a publiés) et **les likes et les commentaires**
  (cœur et bulle au trait). **Un clic ouvre la publication en grand dans la Communauté** (`acmOuvrir` : le Fil, puis
  `cmPostOuvrir(pid, liste, {grand:true})` — ce troisième argument, ajouté à `publier.js`, l'ouvre en grand même quand le Fil
  affiché la montre déjà ; la publication lue par la cloche est posée dans `CM.orig` : rien à relire) ; ‹ › passent d'une carte de
  l'accueil à l'autre (celles que l'écran montre) ; fermée, le focus revient à la rubrique du Fil (`CM.pvRetour`).
- **Les données, sans lecture de plus à la connexion** (`acmSource`) : la plus fraîche de **celles de la Communauté** (`soc.posts`,
  `soc.public`, `soc.privs` ; `ACM.tSoc` posé par `sfCharger` et `notifPostNeuf` enveloppés) et **de celles de la cloche**
  (`notif.posts`, `notif.pub` : les 80 dernières publications, les siennes et tous les profils publics, que `notifLire` lit déjà
  2,5 s après la connexion puis toutes les 5 min ; `ACM.tNotif`). **Si la visite n'a encore rien lu, au bout de 0,7 s** (`acmAttendre`, `ACM_ATTENTE` ; elle n'attend plus la
  cloche — 7 novembre 2026, « je comprends pas pourquoi la section met 30 secondes à s'afficher » : la cloche lit tous les profils publics et
  80 publications au milieu de tout ce qui se lit à la connexion) : **une lecture courte** (`acmLire` : les 12 dernières publications, `orderBy('cree','desc')`, puis le
  profil public de leurs auteurs un à un) — sans qui a tradé (il faut tous les profils). **Le souvenir de la visite d'avant** (même jour) : les 8 dernières
  publications dessinées sont gardées sur l'appareil (`acmMemo`, `acmMemoGarder`, `localStorage` `jd-acm-memo-<uid>`, une semaine au plus ;
  des auteurs, seulement le pseudo, la photo et ce qui dit un profil privé ; les votes réduits aux likes ; un Fil vide ne se garde pas) :
  à l'arrivée sur l'accueil, elles paraissent aussitôt (`d:'memo'`, sans qui a tradé), puis la première lecture les remplace ; hors ligne,
  elles restent avec « Hors ligne · les dernières publications lues à … ». `acmVive` = une source lue pendant la visite. `notifLire`, `notifBadge` et
  `notifAnnonces` sont enveloppés : la section suit la cloche, ses nouveautés vues et l'agenda. Le dessin vient **après la première
  image** de l'accueil (`requestAnimationFrame` puis `setTimeout`), en trois parties qui ne se redessinent que si leur HTML change
  (`acmPart`, `ACM.sig` ; le focus reste sur le même geste) ; toutes les 30 s tant que l'accueil est à l'écran (le compte à
  rebours), rien ailleurs.
- **Les états** : **le chargement** (un squelette immobile de quatre cartes, `aria-busy`, « Chargement des dernières
  publications… » pour un lecteur d'écran) ; **vide** (« Le Fil attend sa première publication » et **« Partager ma séance · hier »**
  — la dernière séance d'un compte réel, `cmSeanceJours`, jamais une séance démo ; sinon, et en Swing, « Publier », qui ouvre le Fil,
  le compositeur déplié, `cmxPublier`) ; **hors ligne** (« Hors ligne · La Communauté revient dès que la connexion est rétablie »,
  « Réessayer » ; elle se relit d'elle-même à l'événement `online`) ; **sans la règle** (`permission-denied` : « La Communauté n'est
  pas encore ouverte · Firestore refuse sa lecture : les règles de la Communauté ne sont pas encore publiées dans la console
  Firebase ») ; une autre panne : « La Communauté ne répond pas ».
- **Le style** : les couleurs de CLAUDE.md (le vert et le rouge pleins pour le seul net d'une séance publiée et sa courbe, l'orange
  pour le compte à rebours ; tout le reste aux gris d'Apple) ; les cartes `#1C1C1E` à 18 px de rayon, le média sur l'écran sombre
  `#0E0E10` ; les symboles de `cmI` avec la classe `acm-ic` ; une seule arrivée (les cartes montent en cascade, `.acm-arr`), rien
  en mouvement réduit. **Le mode clair** : les jumelles de `clair.py`, et `clair.css` (« La Communauté sur l'accueil » : le pupitre
  blanc et l'ombre des autres pupitres, les cartes au gris du fond groupé `#F2F2F7` — blanches, elles disparaissaient sur la plaque
  blanche —, leur média `#E5E5EA`). Au téléphone : 14 px de marge, la phrase de la ligne sur deux lignes, les états sur toute la
  largeur, des cibles de 36 px au moins. Les boutons ne sont pas soulignés par le dictionnaire (`LX_HORS`).
- **Pas d'interrupteur pour la masquer** (choix à valider) : la demande est que chaque membre ait un œil sur la Communauté à chaque
  connexion ; un réglage « La Communauté sur l'accueil » dans Mon profil → Préférences s'ajouterait en quelques lignes s'il le veut.
- **À valider avec l'utilisateur** : la place en Swing (sous « Ta semaine ») ; quatre cartes (trois au téléphone) et leur média
  16:10 ; l'ordre de la ligne « maintenant » (salle ouverte, défi reçu, nouveautés, ligue, prochaine annonce) et « qui a tradé » en
  permanence ; le texte d'une publication montré tel que son auteur l'a écrit (avec ses montants), le montant d'un payout jamais
  montré sur la carte ; « Ouvrir la Communauté » en gris ; « Partager ma séance » dans l'état vide ; la publication ouverte en grand
  même quand le Fil la montre.
Test : `accueilcm.mjs` (1440 900, 390 844, 360 740, `JD_CLAIR=1`) ; `apple.mjs` et `vert.mjs` ont l'état « accueil communauté ».
