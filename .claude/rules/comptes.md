---
paths:
  - "outils/comptes/**"
  - "outils/tests/comptes.mjs"
  - "outils/tests/fichedetail.mjs"
  - "outils/tests/cartes.mjs"
  - "outils/tests/seance.mjs"
  - "outils/tests/video.mjs"
  - "outils/tests/debrief.mjs"
  - "outils/tests/story.mjs"
  - "outils/tests/veille.mjs"
---
# Les comptes : Challenges · Financés · Live, la fiche, la séance (partie 1 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Les comptes : Challenges · Financés · Live (`outils/comptes/`)

La quatrième section, **Démo**, a les mêmes cartes (320 × 599) et la même fiche, avec ce qui lui est propre (voir « Les comptes
démo »).

Refaits à la demande de l'utilisateur (« refaire le design des comptes en détail », puis « même la page challenge,
financé, live » et « le détail, beaucoup visuel, avec des animations ») ; cartes gardées à 320 × 599 ; **une seule action
visible, le reste dans un menu ⋯**. **Au style d'Apple** depuis le 13 octobre 2026 (chantier du style Apple) : le verre sombre
des cartes, **sans liseré, lueur, bordure verte ni mot géant dans une carte** ; les anneaux, pistes et barres du socle
(`apAnneau`, `apProg`, `apBarres` d'`outils/apple/apple-ui.js`), pleins et opaques ; les états en pastilles `.ap-badge`
(`cptBadge(texte, ton, classe)` : `pos` vert, `neg` rouge, sinon gris) ; **le vert et le rouge ne disent qu'un gain et une
perte — la phase n'est plus une couleur** (Financé n'est plus vert ni Live violet : la pastille grise de la phase suffit) ;
un seul mot géant par pupitre (le nom de la page ; la taille du compte sur la fiche), en lettres pleines discrètes
d'`apple.css`. Plus de sol en perspective, de halo qui suit la souris, de faisceau, de point « en direct » ni de cadran à
graduations (`cptCadranHTML`, `cptPisteHTML`, `cptSalleLier`, `cptFicheLier` retirés). **En mode Swing**, le pupitre, la
carte, la liste, le menu ⋯ et la fiche sont ceux de « Les comptes en mode Swing » (`cptSwing()`, voir « Les deux modes ») ;
ce qui suit décrit le mode Scalping.
Fichiers : `comptes.js` / `comptes.css` (la page, les cartes, la liste, le menu) et `fiche.js` / `fiche.css` (la fiche),
injectés par `python3 outils/comparateur/injecte.py` (styles avant `responsive.css`, code en dernier). Dans le nouveau
design, `renderAccounts` et `carteCompte` d'`index.html` sont remplacés (`cptRendre`, `cptCarteHTML` ; l'ancien thème
garde les siens) ; les piles linkées (`lkBlocHTML`), le glisser-déposer (`.acc-drag-handle`, seulement en « Aucun »)
et l'admin (carte en lecture seule quand `data` n'est pas `getUserData()` : ni menu ni action) appellent toujours
`carteCompte`. `v7.js` ne touche plus aux cartes `.cpt-c` et laisse la liste au module (`cptPrend`, `v7Vue` → `cptVue`).
- **Un compte** (`cptEtat`) : les calculs de la carte d'origine — objectif du challenge, cycle du financé
  (`fundedCycle` : buffer → payout n°N → disponible, la règle de payout de la firme), mode boss (50 % → 100 %, niveaux 1-3, « Payout dans $X »),
  drawdown **seulement à l'essai** (`ESSAI_DD`), carnet (`tvStats`), dernière séance, financé né d'un challenge validé
  (`sourceChallengeName` → « Voir le financé »), ton (`E.ton`, lu sur le grand chiffre : le gain encore dans le compte d'un financé / live, le P&L d'un challenge) :
  vert en gain (`t-pos`, aussi un challenge validé), rouge en perte (`t-neg`), gris cramé (`t-off`), **orange à l'équilibre**
  (`t-nul` : P&L nul après des séances) et **neutre** pour un compte qui n'a pas encore tradé (`t-vide` : chiffre blanc,
  médaille grise ; aussi le pupitre des financés sans payout retiré) ; plus de `t-li` : un live se lit à son gain, comme un
  financé. Le ton ne colore que la médaille, la courbe et les chiffres : la carte reste neutre.
  Classes de signe `hausse` / `baisse` (jamais `.pos` / `.neg` : règles globales en `!important`).
- **La page** : la barre de phase d'avant, puis **le pupitre** `#cpt-salle` (verre du site ; le nom de la page en mot géant,
  le seul de la page ; « Ajouter un compte » en capsule teintée d'or et « Lier des comptes » en verre ; challenges : P&L des
  challenges en cours ; financés / live : payouts retirés ; le grand chiffre en vert / rouge / orange, blanc à zéro ; **la
  course** `cptCourseHTML` — chaque compte en cours posé à son avancement : son logo dans un rond gris (plus de cercle au ton
  du compte ; logo de 20 px, `flex:0 0 20px`), une tige grise, couloirs `cptLargPiste` pour ne pas se chevaucher, piste
  opaque, repères gris 0 / 25 / 50 / 75 % et l'objectif (ou le payout), zone « Mode boss » grise de 50 à 100 % sur sa propre
  rangée, clic = la fiche ; cinq instruments à filets : **Réussite** en `apAnneau` (validés en vert, cramés en rouge) / en
  cours / validés (vert s'il y en a) / cramés (rouge s'il y en a) / reste à faire, ou retirable (vert s'il y en a) / payouts
  prêts / en cours / **payés** en `apAnneau` / cramés) ; sans aucun compte, le pupitre dit quoi faire et la barre se cache.
  **La barre d'outils** `#cpt-bar` (posée une fois : la recherche garde la main) : recherche (nom, firme, « 50K » ; elle part
  de 200 px, la barre tient sur une ligne à 1 440 px), Afficher (Tous, En cours, Validés — challenges seulement —, Cramés,
  Payout), Grouper (Mois, Semaine, Aucun), Cartes / Liste (`CPT.vue`, `localStorage` `jd-cpt-vue`). **Les sections**
  (`.acc-grp.cpt-sec`) : l'en-tête est **une plaque du verre du site**, sans liseré ni lueur (`cptSecTeteHTML`, choix de
  l'utilisateur : « ça faut me le styliser ») — chevron dans un rond gris, nom et « N comptes » (le nombre en pastille),
  **anneau des issues** `apAnneau` (`.cpt-sec-an` : validés en vert, cramés en rouge ; pour un financé, la part des comptes
  payés) et son taux, états en pastilles grises `.ap-badge`, accordés (« 1 cramé » ; « N en mode boss », « à valider » dans
  « En cours »), **la bande des comptes** en `apBarres` (`svg.cpt-sec-b` : une barre pleine par compte, 40 au plus, gain
  au-dessus de zéro, perte en dessous, bulle `data-tip` « nom · P&L », plus larges quand il y a peu de comptes, qui poussent
  à l'arrivée ; cachée sous 640 px), puis son P&L à droite (« P&L du mois », « P&L en cours » ; vert / rouge / orange).
  États vides en français. L'arrivée (`cptAnimer` : médailles, courbes, chiffres) seulement en changeant de page ou de
  phase (`window.cptEntree`), pas à chaque enregistrement, et **une seule fois** : par le menu (`openPhase` = `applyPhase`
  puis `switchView`), `applyPhase` la joue au rendu et `switchView` ne la rejoue pas (`CPT.anime` = le rendu qui l'a jouée) ;
  un second décompte lancé pendant le premier garde sa valeur finale et le remplace (`cptCompter` : `el._cptFin`, le jeton
  `el._cptJ`) — bug du 20 octobre 2026 : sur une phase de peu de comptes (un rendu de moins de 120 ms), l'arrivée rejouée
  prenait « $0 », déjà écrit, pour la valeur finale, et le grand chiffre des cartes et le net du pupitre restaient à $0
  (test : `comptes.mjs`, « arrivée par le menu ») ; le retour d'une fiche ramène à la carte quittée (`CPT.scroll`).
- **Le grand chiffre** (carte, fiche, accueil) : pour un financé / live, **le gain encore dans le compte** (solde −
  départ, `cptPlCadran` = `fundedCycle(…).gain`), la base même du cycle que la médaille et le parcours mesurent — plus le P&L total des séances,
  qui ne disait rien une fois des payouts retirés (choix de l'utilisateur) ; le % à côté du solde aussi (`cptPctSolde`) ; la
  fiche garde « P&L des séances » dans la ligne sous le solde. Pour un challenge, son P&L (le même nombre).
- **La carte** (`.account-card.cpt-c`, 320 × 599, `data-pct`) : le verre du site, **sans liseré, lueur ni mot géant** ;
  bandeau du haut (le **mode boss** `.acc-boss` tel quel — la carte n'a pour autant ni bord vert ni halo —, sinon l'état
  `.cpt-bd` en pastille `.ap-badge` et sa précision en gris : En cours + séance, Prêt, Objectif atteint, Payout n°N
  disponible et son montant en vert, Validé le… · financé créé, Cramé le… et « Pourquoi ? » (bulle de la raison) ;
  « Payé ×N » / « Payout sorti » en pastille à droite), logo (`cptLogo`, un sigle gris sans logo), nom (un vrai bouton :
  le clavier ouvre la fiche par lui), firme · taille, poignée (en « Aucun ») et **⋯** ; **la médaille** (choix de
  l'utilisateur, proposition E parmi cinq, après « le rond dans les cartes fait chronomètre » ; `cptMedailleHTML(E, clé,
  classe)`, `.cpt-md` dans `.cpt-hr`, `--md-w` = 120 px) : un disque au dégradé du ton du compte (vert → noir en gain, rouge
  en perte, orange à l'équilibre, gris pour un compte neuf ou cramé), l'arc d'avancement (`--p`, `@property --md-a`) et ses
  deux capuchons, un reflet qui passe en boucle (décalé d'une carte à l'autre, `--md-d`) et, au centre, **le % qui compte**
  (`cptCompterN`, `.cpt-md-n`) et son mot (`cptMedailleMot` : mode boss, de $3K, buffer, payout n°N, payout prêt, validé,
  cramé ; « — » sans objectif) — **plus de taureau** (l'utilisateur : « ça faut enlever le logo car ça rentre pas ») ; à
  côté, « P&L du challenge » / « Gain dans le compte », **le chiffre en grand qui compte, en blanc** (`.cpt-pl`, plus petit
  au-delà de $99,999) et le solde avec son % ; **le graphique « cours et volume »** (choix de l'utilisateur, proposition 5 ;
  `cptCourbeHTML`, `.cpt-cv5`, 132 px) : le P&L cumulé en ligne pleine découpée au signe (vert au-dessus de zéro, rouge
  dessous), le volume des séances en barres sous la courbe (vert / rouge), une échelle à droite (`cptPasAxe`, `cptKAxe` ;
  une étiquette s'efface près d'une pastille), l'objectif (challenge, ou l'étape du cycle d'un financé) en pointillé avec sa
  pastille sur l'échelle — hors de l'échelle, « Objectif $3K ↑ » épinglé en haut à gauche en **pastille grise** (`.cpt-epi`,
  32 % de marge) —, la dernière valeur en pastille pleine sur l'échelle (`.cpt-tg`, chiffre blanc sur vert / rouge) avec
  son pointillé — quand elle frôle l'objectif, le libellé de l'objectif passe sous son trait (`.cpt-cv-lab.dessous`) et sa
  pastille d'échelle s'efface devant celle de la valeur —, le point de fin sans anneau (`.cpt-cvp.fin`) ; dates de la première et de la dernière séance dessous ;
  arrivée en volet (`cpt-devoile`) ; au survol, le réticule (`.cpt-sk-x`, `.cpt-sk-y`, la valeur sur l'échelle
  `.cpt-sk-v`) et la légende en haut à gauche (`.cpt-sk-b` : « Séance N · date », le résultat, le %) ; clic = agrandir ;
  d'un compte cramé, en gris ; **trois instruments** à filets (`cptKsCellules` ; le drawdown de l'essai en `apProg`, rouge
  sous 25 %, orange sous 50 % ; seul un retirable positif est vert) ; la ligne du cycle (mêmes mots que `cycleLigneCarte`),
  du drawdown ou de la dernière séance (`.cpt-ln` : un montant ne se coupe jamais, la phrase de gauche cède) ; le carnet en
  trois pastilles (`.cpt-tv` : trades, % gagnés en `apAnneau` vert / rouge, longs / shorts en barre fendue pleine grise —
  une direction n'est pas un gain) ou le **code-barres des séances** (`.cpt-cb` : les 36 dernières en `apBarres`, pleines
  autour de zéro, et « N séances ») ; **l'action utile** (`.cpt-act`, capsule de verre d'Apple, `.vif` un peu plus
  claire : Challenge passé `.pass-btn`, Payout sorti `.payout-btn`, Voir le financé, Restaurer `.restore-btn`).
- **Le menu ⋯** (`cptMenu`, `.cpt-menu` posé sur `body`, `role=menu`, flèches / Début / Fin / Échap / Tab) : selon
  l'état — challenge passé, marque payout (`basculerPayout`), payout (`signalerPayout`), compte cramé, dupliquer,
  agrandir la courbe, ouvrir la fiche, supprimer ; validé : voir le financé, annuler la validation, supprimer
  définitivement ; cramé : restaurer, racheter le même compte (`dupliquerCompte`), supprimer définitivement.
- **La liste** (`.cpt-tab`, `cptLigneTabHTML`) : une bande de verre par compte (logo, nom, état en pastille `.ap-badge` —
  Validé, Atteint, Payé ×N en vert, Cramé en rouge, En cours, Mode boss, Payout prêt en gris —, solde, P&L, **avancement en
  `apProg`** — vert, gris pour un cramé — et son %, prochaine étape, séances, dernière séance, ⋯ dans sa colonne `c-act`),
  triable (`cptTrier`, `jd-cpt-tri`) ; un groupe linké y est une plaque grise avec « Ouvrir le groupe ».
  `accVue('vue','liste')` y mène aussi.
- **Saisir ma séance** (`seance.js` / `seance.css`, préfixe `sj`, état `SJ` ; remarque d'un client rapportée par
  l'utilisateur le 14 octobre 2026 : « il ne savait pas comment fonctionnait le détail d'un compte pour rentrer ses trades
  de la journée, il a été obligé de descendre tout en bas pour créer une ligne ») : **l'action principale de la fiche**,
  « Saisir ma séance » en capsule teintée d'or dans le pupitre, **quel que soit l'état du compte** (`cptSaisirHTML` ; un
  challenge validé ou un compte cramé l'a aussi — remarque de l'utilisateur, 15 octobre 2026 : on y saisit encore la séance
  qui l'a validé ou cramé ; au téléphone sur toute la largeur sous l'en-tête, `.sj-cta-m`), « + Séance » dans la barre
  collante une fois le pupitre passé (`.cpd-nav-plus`, hors du sommaire : `cpdNavSuivre` ne compte que
  `.cpd-nav-in>button`), **la première ligne du journal** (« Saisir une séance », `#modal-days>.sj-ajout` posée par
  `sjSeancesBrancher` : une ligne de la liste d'Apple aux colonnes des séances, la tuile teintée d'or au « + », là où la
  séance nouvelle va s'afficher — même remarque : « le bouton séance n'est pas forcément visible » ; elle remplace la
  pastille « + Séance » du titre, cachée en v2 ; pas de ligne quand le journal est vide), le journal vide (« Ta première
  séance » : « Importer mon relevé » / « Saisir à la main ») et le menu ⋯ d'une carte (`sjDepuisCarte` : la fiche, puis la
  feuille ; pas dans le ⋯ de la fiche). `sjOuvrir(mode)` ouvre **une feuille
  d'Apple** (`#sj.sj-ov`, dialogue modal, focus gardé, Échap rend le focus, au téléphone une feuille qui monte du bas) en
  deux modes (sélecteur segmenté) : **« Importer le relevé »** (conseillé ; par défaut, sauf pour un compte qui n'a que
  des saisies à la main) — zone de dépôt, « Choisir le fichier », les trois étapes de Tradovate ; un CSV passe par
  l'aperçu habituel (`tvFichier`), puis la séance s'ouvre et s'allume (`tvImportValider` enveloppé, `SJ.imp`) ; un compte
  linké dit que le relevé ne remplit que lui et mène au groupe (`lkOuvrir`) — et **« Saisir à la main »** : le jour (les
  quatre derniers jours de bourse en tuiles, `sjOuvres` — le week-end, vendredi —, ou « Une autre date » au calendrier
  maison, pas après aujourd'hui), le résultat (Gain / Breakeven / Perte au pouce gris, montant net en $ : vert / rouge
  seulement sur le montant ; « -250 » choisit Perte), la note sur 10, les notes et **la vidéo de la séance** (`#sj-video`,
  `SJ.video` : son lecteur paraît dans la feuille dès que le lien est reconnu, `sjVideoMaj` ; un texte qui n'est pas une
  adresse est refusé, `SJ.msgV`), facultatives. Une séance déjà là ce
  jour-là se reprend et se met à jour (« Séance N déjà là », « Ouvrir ») ; celle d'un relevé garde le P&L de ses trades
  (« Calculé depuis ton relevé ») ; notes et note se recopient dans les comptes linkés (`lkRecopier`). Après
  l'enregistrement, la séance s'ouvre à l'écran (`cptAllerSeance`). Test : `seance.mjs` (1440, 390, 360).
- **La vidéo d'une séance se lit sur le site** (`video.js` / `video.css`, préfixe `vdo`, état `VDO` ; demande de l'utilisateur,
  16 octobre 2026 : « quand je rentre le lien de la vidéo YouTube, la vidéo apparaît sur notre site, pas que ça sort l'user du
  site ») : un lien YouTube (youtu.be, watch, shorts, live, embed ; www., m., music.), Vimeo (public ou non répertorié) ou
  Twitch (une vidéo, un clip) devient un lecteur (`vdoInfo` → `vdoHTML`) dans la séance dépliée (`vdoChamp`, appelé par
  `cpdSeancesHabiller` : sous le champ du lien, le champ sur toute la largeur `.a-vdo` ; l'aperçu suit la saisie, le lien
  s'enregistre au changement comme avant) et dans la feuille « Saisir ma séance ». À la souris, l'affiche (l'image de YouTube —
  `maxresdefault` quand elle existe, sinon `hqdefault`, `vdoImg` —, un voile uni, le bouton de lecture de verre, la marque dans
  une capsule de verre et l'instant du lien « à 1:30 ») puis, au clic, le lecteur qui démarre et prend le focus ; au doigt, le
  lecteur tout de suite, `loading="lazy"` (un seul geste pour lire, sur iPhone aussi). YouTube en confidentialité renforcée
  (`youtube-nocookie.com`, `enablejsapi=1` : il dit où il en est, `VDO.temps` / `VDO.etat`), l'instant du lien respecté
  (`t=1m30s`, `start=`), `referrerpolicy="strict-origin-when-cross-origin"` (sans l'origine, YouTube refuse de lire), nommé par
  `aria-label` (jamais `title`). **Une séance redessinée** (une note, un état) **ne coupe pas la vidéo** (`renderDays` enveloppé :
  `vdoAvant` / `vdoApres` la déplacent sans la recharger, `moveBefore` ; sans lui, elle reprend à son instant, en pause si elle
  l'était) ; une séance repliée ou une fiche quittée la met en pause (`vdoVeiller`, `vdoPause` ; Twitch : l'affiche revient). Le
  lien « Voir sur YouTube » qui sortait du site est caché pour une vidéo qui se lit ici ; un autre lien le dit (« ne se lit pas
  ici ») et reste « Ouvrir le lien ». Test : `video.mjs` (1440, 390).
- **Le débrief qui s'écrit tout seul** (`debrief.js` / `debrief.css`, préfixe `dbf`, état `DBF` ; une des idées de la synchro
  Tradovate choisies par l'utilisateur, 18 octobre 2026) : en tête de la séance dépliée (`dbfPoser`, appelé par
  `cpdSeancesHabiller`), « Le débrief » d'une séance qui a un relevé (`dbfSeance` : ses trades regroupés en positions —
  `dsvPositions` de `verif.js`, une position compte pour un trade —, heures de Paris) : cinq chiffres à filets (trades, et les
  lignes du carnet quand elles diffèrent ; net ; gagnants ; durée moyenne, gagnants et perdants ; taille au plus), **ses règles
  de la Discipline** ce jour-là (`dbfDiscipline` → `dsvLire` : les règles pour tous et celles du compte, tenues ou pas, en
  pastilles), **ton équation** (« Plan tenu », « en partie », « pas tenu », chaque point en pastille : `eqPlanReel`, voir
  « Ton plan face au réel » dans l'équation), **ce qui la distingue de tes habitudes** sur ce compte (`dbfHabitudes` : les médianes des 20 séances d'avant avec
  un relevé, cinq au moins ; `dbfEcarts` : plus ou moins de trades, une taille plus grosse, un début plus tôt ou plus tard, plus
  ou moins de gagnants, ta meilleure ou ta pire séance depuis N séances, les perdants tenus N fois plus longtemps que les
  gagnants — seulement ce qui se remarque ; avant cinq séances, « Encore N séances avec un relevé… »), **le texte prêt**
  (`dbfTexte`) et « Ajouter à mes notes » (capsule teintée d'or, `dbfAjouter` → `updateDay(i,'notes')` ; puis « Dans tes
  notes »), et **ce qu'il te reste** (« Ta note sur 10 » mène aux dix notes, « Ton vocal » lance `vxDemarrer('f', i)` ; tout
  fait : « Séance complète »). Rien n'est écrit sans ton geste : le débrief se recalcule à chaque dessin. **La fin de séance**
  (la synchro Tradovate, `sync.js` → `dbfVeiller` à chaque lot rangé : 20 minutes sans nouveau trade sur ce compte, `DBF_FIN` ;
  pas pour un relevé de plus de deux jours) : une notification « Ta séance est prête » dans la cloche (`t:'debrief'`,
  `ntfContenu` et `notifAller('debrief', compte, jour)` de `barre.js`, une seule par séance, `DBF.vus` et `notifs.nv` — « db: », trois
  jours : effacée de la cloche puis la page rechargée, elle ne revient plus, 31 octobre 2026), dont un clic ouvre la
  fiche, la séance dépliée et son débrief (`dbfOuvrir`). Jamais les classes `.pos` / `.neg` (globales en `!important`) :
  `hausse` / `baisse` / `egal`, `e-ora`. Test : `debrief.mjs` (1440 900, 390 844).
- **Ta séance en story** (`story.js` / `story.css`, préfixe `sty`, état `STY` ; une des idées de la synchro Tradovate choisies
  par l'utilisateur, 18 octobre 2026 : « À la fin de la séance, Minotor fabrique une vidéo verticale de 15 secondes : les bougies
  défilent, tes entrées et tes sorties apparaissent, la courbe se trace, et le net s'affiche à la fin si tu le veux, signé
  minotortrading.com ») : **« Ta story »** au pied du débrief d'une séance qui a ses trades (`dbfHTML` enveloppé ; la
  notification « Ta séance est prête » le dit). **La feuille** (`#sty`, dialogue modal, le verre épais d'Apple, focus gardé,
  Échap rend le focus, au téléphone une feuille qui monte du bas) : **l'aperçu qui se joue en boucle** (le canvas même de la
  vidéo, 1080 × 1920 ; en mouvement réduit, l'image du résultat), trois interrupteurs d'iOS — **Montrer le net** (éteint par
  défaut : sans lui, **aucun montant** — les trades et la courbe en points par contrat, le résultat en « 7 trades · 57 %
  gagnants »), le compte (la prop firm et la taille), ton pseudo —, **« Fabriquer la vidéo »** (capsule teintée d'or) : la
  story se joue une fois sur l'aperçu, enregistrée (`captureStream(30)` + `MediaRecorder`, 6 Mb/s : MP4 — H.264 quand le
  navigateur sait en faire — sinon WebM ; « Fabrication · N s » ; garder l'onglet au premier plan), puis **« Télécharger »**
  (`Minotor-seance-AAAA-MM-JJ.mp4`), **« Partager »** quand le téléphone sait partager un fichier (`navigator.share`), « Refaire ».
  **Le dessin** (`styDessiner(ctx, t, M, o)`, une image à l'instant t ; `styModele` : les trades du carnet, nets du barème, et
  les vraies bougies du contrat — `sgCharger`, l'unité la plus fine qui existe encore pour ce jour (`sgTfFin`, pas l'unité par
  défaut des graphiques, 5 min), plus large au-delà de 110 bougies, `styTf`) : la marque (le taureau, MINOTOR, TRADING en or) et le jour ; « Ma séance », @pseudo · compte · contrat ·
  N trades ; **les bougies qui défilent** jusqu'au curseur du temps (de 0,8 à 10,8 s, la séance entière), **les entrées**
  (triangles bleu achat / rouge vente) **et les sorties** (le trait vert ou rouge du trade) à leur heure, l'étiquette du dernier
  trade sorti ; **la courbe de la séance** qui se trace dessous (en marches, verte au-dessus de zéro, rouge en dessous) ;
  « Trade 3 / 7 » et l'heure ; puis **le résultat** (de 10,8 à 13,8 s, sur un voile noir : le net en grand si tu le veux,
  Trades · Réussite · Meilleur) ; à la fin, le taureau, MINOTOR TRADING et **minotortrading.com**, qui signe aussi chaque
  image. Couleurs pleines : le vert et le rouge d'Apple pour les seuls gains et pertes, l'or pour la seule marque. Test :
  `story.mjs` (1440 900, 390 844 ; une vraie vidéo 1080 × 1920 de 15 s ; `shots/story_t*.png`, quatre images de la story).
- **Le compte qui se met à jour tout seul** (`veille.js` / `veille.css`, préfixe `cvl`, état `CVL` ; une des idées de la synchro
  Tradovate choisies par l'utilisateur, 18 octobre 2026) : Minotor lit les séances (et le relevé, à la seconde) et voit, avec le
  jour et l'heure :
  - **l'objectif d'un challenge atteint** (`cvlObjectif` : le premier jour où `challengeCycle` dit toutes les conditions tenues
    — l'objectif, la constance, les jours de la firme — et l'heure du trade qui a franchi l'objectif ce jour-là) ;
  - **le drawdown touché** (`cvlDrawdown`, EOD, sur le solde ou statique, la base de `ddBase`) : séance après séance, le solde au
    plus bas (trades clôturés, frais déduits, dans l'ordre des sorties ; sans relevé, le résultat de la séance) face au seuil de
    liquidation de ce jour-là (comme `ddEtat`) — même si la clôture est remontée au-dessus ; sur le solde, le seuil monte à
    chaque trade clôturé à un nouveau plus haut, pendant la séance aussi (un trade ne le touche que sous le seuil du moment) ;
    un retrait sort du solde après la clôture du jour (comme `ddEtat`) et ne compte jamais comme une perte — un payout noté sur
    la séance non plus (il comptait autrefois comme une perte de la séance sans relevé). Seulement ce qui est sûr : le latent n'est pas
    connu, un drawdown « trailing » se lit à la main, un compte sans drawdown aussi.
  `cvlLire(k)` rend la proposition (le drawdown d'abord), gardée avec le compte tant que ses séances, son relevé et son état ne
  changent pas (`CVL_MEMO`, une WeakMap : Mes comptes la lit pour chaque carte). **À l'écran** : une plaque en tête du pupitre de
  la fiche (`cvlBandeauHTML`, posée par `cptFicheRendre` ; pas en mode Swing) — « Objectif atteint le vendredi 16 octobre à
  15:53 » et « Valider le challenge » (capsule teintée d'or → `markChallengePassed(k, date)` : la validation garde **le jour
  où l'objectif a été atteint**, `passedAt`, par `validerChallenge(o.date)`) ou « Plus tard » ; « Drawdown touché le jeudi 15
  octobre à 15:51 ? » (au plus bas, le seuil, son type) et « Marquer cramé » (capsule teintée de rouge →
  `markAccountBlown(k, {date, raison})` : la fenêtre a déjà la raison écrite, `blownAt` = ce jour-là) ou « Pas cramé » ;
  `cvlNon` écarte la proposition pour ce jour-là (`acc.veille.non`, elle ne revient plus). **La carte** de Mes comptes le dit
  dans son bandeau (« Drawdown touché ? le 15 oct. à 15:51 », la pastille au texte orange : un avertissement ; toujours 320 ×
  599). **Quand des trades arrivent** (`tvAppliquer` enveloppé → `cvlVeiller`) : une notification par proposition nouvelle
  (`t:'compte'`, « Objectif atteint » / « Drawdown touché ? », une seule par compte et par jour : `notifs.nv`, clés « cv: » que
  la veille retire elle-même quand le compte n'est plus en cours — la cloche les effaçait au bout de dix jours et la proposition
  revenait, bug du 31 octobre 2026 ; rien pendant la vue lecture seule d'un membre), qui ouvre la
  fiche (`notifAller('compte', k)` → `cvlOuvrir`). Test : `veille.mjs` (1440 900, 390 844).
- **La fiche** (`fiche.js`, à la place de `ficheHero` ; même contrat : `#modal-hero`, `#modal-kpi`, puis `ficheChart`) :
  plus de grand panneau ni d'en-tête « CHALLENGE DETAIL » ; **le pupitre** (`cptFicheHeroHTML` : nom, état en pastille ou
  boss, action utile et ⋯ — sans « Ouvrir la fiche » — ; **la médaille de la carte en grand** (`cptMedailleHTML(E, E.n,
  'xl')`, 200 px, 190 au téléphone), à la place du cadran à graduations et bague qui tourne (l'utilisateur : « ça faut
  changer, ça n'a plus de sens ») ; « Solde du compte » (sans point) qui compte, le gain en vert / rouge et son %, le
  départ ; les trois instruments ; **le parcours** `cptParcoursHTML` — départ → mode boss → objectif, ou départ → buffer →
  payout n°N — : une piste `apProg` (verte, grise pour un cramé), un repère gris à chaque étape intermédiaire, « ✓ » devant
  une étape atteinte, « Tu es ici · N % » (« Tombé ici », « Validé ») en pastille `.ap-badge` qui se cale au bord près des
  extrémités ; **aucune étiquette du parcours n'en chevauche une autre** (bug du 20 octobre 2026 : sur l'Apex 100K PA de la
  démo des testeurs, en mode boss, « Buffer » à 86 % s'écrivait sur « Payout n°3 » ; le buffer d'un financé tombe souvent
  entre 70 et 92 % de la piste) — `cptPcPlacer` mesure la piste et chaque étiquette (au sous-pixel, `cptPcLarg`) : les deux
  bouts restent sous la piste ; une étape du milieu reste sous son repère si elle y tient (au besoin un peu décalée, le texte
  calé du côté du repère), sinon passe **au-dessus de la piste, à son repère** (`.haut`, centrée ou en drapeau ; elle paraît
  à 0,95 s, une fois « Tu es ici » arrivé), sans toucher « Tu es ici » (10 px d'écart, 12 entre deux étiquettes), sinon se
  range **sous la piste juste avant sa voisine**, le texte calé vers son repère (`.vg` / `.vd` : le cas du bug, « Tu es ici »
  à 70 % occupant le dessus), et en dernier recours une rangée de plus (`.r2`, `--rg` ; rare : sur un téléphone de 320 px, une
  piste de 246 px, quand les étapes sont cochées et que « Tu es ici » est au bout) ; la piste et « Tu es ici » ne bougent
  jamais. `cptPcSuivre(h)` après chaque dessin du pupitre (`cptFicheRendre`, et `swdCours` du mode Swing), puis un
  ResizeObserver (la fenêtre, la colonne, une police qui arrive) ; test `comptes.mjs` ;
  **la règle de la firme en pastilles** (`cptRegleChHTML`, à la place des trois faits d'autrefois —
  dernière séance, série, retirable — que l'épuration a retirés : objectif, constance et ce qu'elle demande encore, jours
  de trading ; pour un financé, ce qui reste à tenir avant le payout ; « ✓ » quand c'est tenu) ; la taille du compte en
  mot géant, seul décor) ; **la bande des chiffres** `#modal-kpi` (Séances, Moyenne, Meilleure, Pire, Reste à faire) n'est
  plus montrée dans le nouveau design (épuration : le pupitre et l'analyse les disent ; l'ancien thème la garde) ; le reste de la
  fiche, voir « Sous le pupitre » (clic sur une case du calendrier = la séance ouverte et allumée `cptAllerSeance`) ; le
  reste à faire, les règles et le journal : voir « Sous le pupitre » ; titres de section à icône (tuile grise, symbole
  blanc), « Règles du compte », plus d'or. **Animations** (`cptFicheRv`) : chaque bloc paraît au défilement et ce qu'il contient s'anime
  alors (animations en pause tant qu'il n'est pas vu ; barres, anneaux, chiffres `cptCompterTexte`, cascades) ; un bloc
  déjà vu pendant cette ouverture ne rejoue pas quand une saisie le redessine. Pour un financé, **le reste à faire, le
  prochain payout (`jaugeHTML` enveloppé) et les retraits suivent le même cycle que la carte** (buffer + payout visé sur
  le gain encore dans le compte, avec la règle de payout de la firme ; chez Apex, le champ Buffer règle aussi `apexBuffer`). Une action
  lancée depuis la fiche la met à jour, ou la ferme si le compte est supprimé (`cptFicheSuivre`). Rien en mouvement réduit.
- **La fenêtre « agrandir la courbe »** (`renderChartModal` enveloppé à la fin de `detail.js`, classe `.cpg` sur `.chart-modal` ; l'ancien thème retrouve le contenu d'origine), au style Apple : en-tête à logo, la phase en pastille grise `.ap-badge` (sans point), le sélecteur segmenté Courbe / Séances / Répartition (`.chart-tab`, `setChartMode`), sept chiffres à filets (`computeAccountStats`), la courbe du compte de la fiche (`cpdDessiner`, `cpdBrancherPlot` : un clic ferme la fenêtre et ouvre la séance), les séances (`cpgBarres`) et la répartition (`cpgRepart`) en barres pleines SVG tracées en pourcentages, toutes les séances en cartes neutres à page de calendrier d'Apple (le P&L seul en couleur).
- **La barre du haut de la fiche** (`renderAccountLife` enveloppé dans `fiche.js`, choix de l'utilisateur : « ça fait tache ») :
  Retour, le logo de la firme, le nom, la phase en pastille grise (Challenge / Financé / Live) et l'issue en pastille (Validé
  en vert, Cramé en rouge) — séparateurs « — » / « · » cachés (`.cpt-bar-sr`) : le fil d'Ariane lit « Apex 150K — Challenge
  · Cramé » —, la firme · taille si le nom ne la dit pas déjà, « Dupliquer » en verre (bulle `data-tip`). **La vie du
  compte en frise** `.cpt-vie` (Créé le → Passé le → Cramé le, points creux gris qui se remplissent, traits gris qui
  s'allument, mêmes champs `life-in` et `setAccountDate`, la durée ; au téléphone, une étape par ligne) est descendue dans
  « Le compte » (épuration) : la plaque « La vie du compte » `#cpd-vie` (`cpdVie`), où `renderAccountLife` l'écrit
  (`.cpd-vie-c` ; `.cpt-bar-vie0` cache l'ancienne place). Le titre commence toujours par le nom du compte.
- **La fiche épurée** (demande de l'utilisateur, 14 octobre 2026 : « beaucoup trop d'information et de répétition » ; plan
  en six points approuvé, montré sur la branche, en production le 15 octobre 2026) — l'ordre (`cpdOrdonner`) : **le pupitre** (médaille, solde, gain, trois
  instruments, « Saisir ma séance », la règle en pastilles) ; **le sommaire** (`cpdNavItems` : Séances · Payouts (financé) ·
  Analyse · Le compte, et « + Séance ») ; **les séances**, la plus récente en haut (`cpdJournal` : les dix dernières, puis
  « Voir les N séances plus anciennes » `.cpd-jv`, `CPD.jTout` ; les plus anciennes ont `.cpd-jx` ; une séance ouverte
  d'ailleurs se montre toujours ; la numérotation reste S1 = la plus ancienne) ; pour un financé, **Payouts** (voir plus
  bas) ; **l'Analyse** (`#cpd-ana` : un sélecteur segmenté Courbe · Calendrier · Trades, `CPD_ANA`, `cpdAnaChoisir(v)`, une
  section à la fois `.cpd-anx.on`, ← → Début Fin, le choix gardé dans `localStorage` `jd-cpd-ana`) ; puis **« Le compte »**,
  replié (`#cpd-compte`, un bouton `aria-expanded` ; `cpdCompteBasculer(force)`, gardé dans `jd-cpd-compte` = '1' ouvert ;
  `.cpd-cf` sur le corps le replie ; ses membres `.cpd-cmx` : la vie du compte, les réglages, le drawdown d'un challenge,
  les règles ; le sommaire l'ouvre). **Retirés** (`.cpd-cache`) : la bande des chiffres, « Total réalisé » (`.modal-summary`),
  « Reste à faire » (`#modal-remaining`), l'ancienne jauge (`#acc-jauge`) et l'ancien graphique ; le carnet n'a plus sa liste
  « séance par séance » (`tvSeancesHTML` rend '' en v2) et ses mesures disent ce qu'elles comptent (« profit factor des
  séances » sous la courbe, « Profit factor des trades » dans le carnet). **Payouts** (`cpdRetraitsHTML`, le prochain payout et
  les retraits d'autrefois réunis) : Buffer et Payout visé dans l'en-tête ; **le prochain payout** (`cpdProchainHTML` : le
  reste au cœur de l'anneau, puis « Pour demander le payout n°N » `cpdCondsHTML` — une ligne par condition, le rond plein des
  Rappels quand elle est tenue, `.cpd-co-i`, exempté dans `apple.mjs` comme les coches de la Discipline —, et le rythme) ;
  trois chiffres (Solde, Payouts retirés, Retirable — ou « Avant de pouvoir retirer », `cpdManque` : un montant, ou « 3 jours »
  quand il ne manque que des jours) ; **la règle de payout repliée** (`.cpd-prw` > `.cpd-prb` `aria-expanded`, `CPD_PR`,
  `cpdRegleBasculer` ; ouverte d'office quand la formule est à choisir, devinée, absente du comparateur, ou pour un live) ;
  les payouts, les sorties « payés avec le solde », « Signaler un payout », « Payé avec le solde ». La fiche se réutilise d'un
  compte à l'autre : `cpdOrdonner` retire `.cpd-cmx` avant de le reposer (sinon les Payouts d'un financé ouvert après un
  challenge restaient cachés dans « Le compte » replié). **Le pupitre est une plaque entière** (coins et filet du bas,
  26 px, 22 au téléphone ; remarque de l'utilisateur, 15 octobre 2026 : « pourquoi c'est pas arrondi en bas ») : il était
  soudé à la bande des chiffres, que l'épuration retire ; il ne s'y soude encore que si elle est là
  (`#modal-hero.cpt-fh:has(+#modal-kpi:not(.cpd-cache))`). L'ancien thème retrouve tout (`cpdRestaurer`). Tests :
  `fichedetail.mjs`, `comptes.mjs`, `essai.mjs`, `dd.mjs`, `buffers.mjs`.
