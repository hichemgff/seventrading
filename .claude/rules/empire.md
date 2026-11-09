---
paths:
  - "outils/empire/**"
  - "outils/tests/empire.mjs"
  - "outils/tests/empbientot.mjs"
---
# La page de l'Empire

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### L'Empire fermé : « Bientôt disponible » (`outils/empire/bientot.js` et `bientot.css`, 31 octobre 2026)

Demande de l'utilisateur (31 octobre 2026) : « masque empire pour l'instant mais ne l'efface surtout pas mais masque-la ou sinon
quand on clique dessus mets un truc du style ça arrive prochainement ». **Rien n'est effacé** : la page (`empire.js`,
`sw-empire.js`), le monde (`outils/monde/`), la carte et le 3D de l'ancien thème (`mapx*`, `m3*`) et les données
(`users/{uid}.monde`) restent tels quels ; une porte est seulement posée devant. **Ne pas rouvrir ni effacer sans l'utilisateur.**
- **Un seul interrupteur** : `EMP_DISPO=false` en tête de `bientot.js`, lu par `empDispo()` (`window.JD_EMPIRE` passe devant : les
  tests, ou un essai dans la console — `window.JD_EMPIRE=true;ebtMaj()`, puis `false;ebtMaj()`). `true` et les deux injecteurs
  relancés : la capsule, la palette, l'aide, la visite guidée, la page et le monde reviennent d'eux-mêmes. Pour retirer la porte
  pour de bon : `bientot.css` et `bientot.js` hors des deux tuples d'`injecte.py` (injectés juste après `empire.js`, dont ils
  enveloppent `renderEmpire` ; rien ne les enveloppe après), la ligne de `tutoriel.js` est gardée par `typeof empDispo`.
- **Fermé** (`html.emp-ferme`) : l'entrée du menu reste, avec **la capsule grise « Bientôt »** (`.nav-badge.ebt-nav` : le gris des
  pastilles du menu d'`apple.css`, en police de texte ; dans l'ancien thème, la pastille dorée d'autrefois). **Toutes les portes**
  — le menu, ⌘K, l'aide (G puis E), l'adresse `#empire`, la bascule Scalping · Swing, l'ancien thème, `m3Ouvrir` et `mdOuvrir` —
  mènent au **panneau** `#emp-bientot` (`ebtRendre` : `data-casse="non"`, en fin de `#view-empire .container`, le reste de la vue
  caché). `renderEmpire` **et** `empRendre` sont enveloppés (les crochets d'`empire.js` — changement de design, sortie du monde,
  redimensionnement — appellent `empRendre` sans passer par `renderEmpire`) ; `#emp` et `#emp-host` vidés, la carte d'autrefois
  arrêtée (`mapxStop`) ; le monde ne s'ouvre pas.
- **Le panneau**, au style d'Apple (préfixe `ebt-`, requêtes de conteneur `ebtc`) : l'en-tête de la page (« Empire », « Ton parcours
  de trader, bâti pierre par pierre. ») ; une carte de verre — la tuile grise du symbole `building_columns`, la pastille grise
  « Bientôt disponible » (son marteau), **« On bâtit ton Empire »**, « Il arrive prochainement : chaque compte y deviendra un
  édifice, chaque payout rentrera au Trésor, et ta cité se visitera en 3D. », « Rien à faire de ton côté : il se bâtira avec ce
  que tu suis déjà dans Minotor. » — et ses deux actions, **« Revenir au tableau de bord »** (capsule teintée d'or, l'action
  principale) et « Voir mes statistiques » (capsule de verre `emp-b2`) ; puis la liste groupée **« Ce qui t'attend »** (Tes
  comptes, en édifices ; Une terre par prop firm ; Ta cité en 3D). Ni vert ni rouge, aucune lueur, aucun liseré, pas de mot géant ;
  760 px : les actions sous le texte, côte à côte ; 520 px : une colonne, les actions empilées (`flex:0 0 auto` : une base nulle
  les écrasait à 20 px dans l'ancien thème ; 44 px au moins, plus hautes si leur libellé passe à la ligne) ; 300 px (un téléphone
  de 320) : le libellé tient sur une ligne ; les lignes de la liste passent à la ligne au lieu d'être coupées ; l'ancien thème a ses règles `html:not(.v2)` ; en clair, la carte prend l'ombre douce des plaques (règle à
  part en fin de `clair.css`), le reste vient des jumelles. Lecteur d'écran : la carte nommée par son titre (`aria-labelledby`),
  « Ce qui t'attend » en intertitre et en liste, les icônes muettes. Redessiné seulement s'il a changé (`h._ebt`) : un nouveau
  passage ne fait pas perdre le focus. Aucune animation à lui (l'entrée de vue de `v3.js`) ; aucun focus pris en arrivant. Le
  survol du dictionnaire y souligne payout, challenge, financé, prop firm, comme partout.
- **La palette** (⌘K) : sa liste est redessinée à chaque frappe par une fermeture d'`index.html` ; un `MutationObserver` sur
  `#jdk-l` ajoute `<em class="ebt-pal">Bientôt disponible</em>` à la ligne au libellé exact « Empire » sans détail (comptes, leçons,
  termes en ont tous un). **L'aide** (?) : `<em class="ebt-aide">Bientôt</em>` dans la tuile `.v2-aide-t[data-k="e"]`. **La visite
  guidée** : la ligne « Empire » de « Ta progression » dit « bientôt disponible » (`tutoriel.js`).
- `ebtMaj()` (au `DOMContentLoaded` ; à rappeler après avoir changé l'interrupteur à chaud) : la classe, la capsule du menu, celle de
  l'aide, l'observateur de la palette, la vue redessinée si on y est.
- **Masqué pour les admins aussi depuis le 9 novembre 2026** (« empire masque-le même pour les admins ») : `ADT_EMPIRE = false` dans
  `outils/admin/tout.js` — le repasser à `true` le leur rouvre (rien n'est effacé ; le test `admintout.mjs` le vérifie). Avant :
- **Les deux admins voyaient l'Empire ouvert** du 8 au 9 novembre 2026 (« aient accès à tout, comme ça on peut tout tester ») :
  `empDispo` enveloppé par `outils/admin/tout.js` (`adtAdmin`, l'adresse Gmail lue sans points) — vrai pour eux quel que soit
  `EMP_DISPO` ou `window.JD_EMPIRE` ; `ebtMaj` rappelé à la connexion (`appliquerAccesAdmin`) ; dans le monde, les personnages, montures,
  décors et quartiers ouverts ; tout autre membre garde « Bientôt disponible ». Note `admin`, test `admintout.mjs`. L'admin compte ses visites sous « Empire ». Pendant la fermeture, les Travaux du monde ne
  rapportent ni XP ni or (ils se reçoivent dans le monde) ; édifices, payouts, terres et chronique se recalculent sur l'historique.
- **Les tests** : `base.mjs` garde l'Empire **ouvert** (`window.JD_EMPIRE=true`) pour que les tests de la page et du monde restent
  tels quels (`swsections.mjs` exige une page qui change en Swing) ; **`JD_EMPIRE=0`** montre la production. `empbientot.mjs`
  (1440 900, 390 844, 360 740, et `JD_CLAIR=1`) ; aussi `JD_EMPIRE=0 node adresses.mjs 1440 900`, `JD_EMPIRE=0 node tutoriel.mjs`,
  `JD_EMPIRE=0 JD_PORT=1000 node apple.mjs 1440 900 seul=empire` (apple.mjs décale déjà le port : un `JD_PORT` de 1 000 à 20 000).
- **À valider avec l'utilisateur** (proposé par le chef de projet) : la capsule plutôt que l'entrée retirée du menu ; les textes et
  la liste « Ce qui t'attend » (à retirer si l'Empire doit changer avant de rouvrir) ; « Voir mes statistiques » (ou « Mes
  comptes ») ; le gris plutôt que l'orange ; les admins comme tout le monde ; l'ancien thème fermé aussi ; les Travaux sans XP ni
  or pendant la fermeture ; le soulignement du dictionnaire dans le panneau (`data-lx="non"` sur `#emp-bientot` l'enlèverait).

### La page de l'Empire (`outils/empire/empire.js` et `empire.css`)

Refaite une deuxième fois, **au style d'Apple** (choix de l'utilisateur, 13 octobre 2026 : « Empire, faut me refaire toute la
page », « c'est pas dans l'esprit du site » ; la salle de contrôle d'avant — pupitre, sol, halo, mot géant, matière certificat,
édifices à fenêtres, ruines déchiquetées — est retirée : ne pas y revenir). Avec le nouveau design, `renderEmpire` dessine l'hôte
`#emp` (`data-casse="non"`, `empRendre`) ; l'ancien thème garde la carte d'autrefois (`mapx*`, `#emp-host`, arrêtée et vidée en
v2). Préfixe `emp-`, état `EMP` (`chron`, `terres`, `ouv` = listes dépliées, `cap`). Les pièces du socle (`apAnneau`, `apProg`,
`.ap-gr` / `.ap-li` / `.ap-tu`, `.ap-badge`, `.ap-date`), le verre sombre du site, les symboles `JD_SF` par `empSF` (`EMP_SFX`,
vide : `symboles.py` place déjà chaque tracé sur la grille 56 × 56) ; mise en page par requêtes de conteneur `emp`. Le vert ne dit qu'un
gain (payouts, net positif, validé ou payé), le rouge une perte ou une ruine, l'or seulement l'action principale ; le reste blanc
ou gris.
- **L'en-tête** : « Empire » en grand titre, sa phrase grise.
- **La carte héros** `#emp-salle.emp-hero` (zones : l'anneau, le titre, l'âge, les actions) : le **niveau** dans l'anneau d'XP
  (`apAnneau(N.p)`, gris neutre, « Niveau » et le chiffre au centre), le **titre** (le plus haut personnage débloqué de
  `MD_SKINS`), « 10 059 XP · encore 601 XP avant le niveau 14 » (`mdNiveau`), l'âge de l'empire (`empAge`, la règle de
  `mapxAge`) en `.ap-badge` grise puis sa phrase (seul son montant en vert / rouge), l'action principale **« Entrer dans
  l'empire en 3D »** (`.emp-b1`, capsule teintée d'or `--ov-*` ; `m3Ouvrir` → `mdOuvrir`) et « Mes comptes » (`.emp-b2`, capsule
  de verre d'`apple.css`).
- **Cinq tuiles neutres** `.emp-k` (chiffre `.emp-k-v` blanc) : édifices, payouts (le reçu du registre, en vert, « $ pour 1 $
  investi »), séances (`statsCalc()` **sans argument**), conquête (validés / challenges terminés, l'anneau partagé validés vert /
  tombés rouge), or (`mdOr`, sinon le net réel).
- **Ce qui se construit** `#emp-cite` : **la ligne d'horizon** (`empHorizonHTML`, `.emp-bat`) — une barre pleine par compte, du
  premier au dernier, autant que la largeur en permet (`empCap` : 3 px au moins, 2 px entre deux, 140 au plus ; « les N derniers
  sur M » ; redessinée quand la largeur change), haute comme la taille du compte : chantier = piste `#2C2C2E` et sa part bâtie
  `#636366` à la hauteur de son avancement, financé en cours gris `#8E8E93`, validé ou payé vert, ruine rouge et basse ; au survol
  les autres passent à une teinte pleine plus sombre (jamais d'opacité), bulle `data-tip`, clic = la fiche. Puis quatre listes
  groupées (2 × 2, une colonne sous 700 px) : chantiers (avancement `apProg` gris, %), validés (date, P&L du challenge), financés
  (payouts du registre rattachés par `mapxDonnees`, en vert), ruines (raison, date) ; 4 lignes puis « Afficher les N autres » /
  « Réduire » (`EMP.ouv`, le focus reste sur la ligne) ; une ligne = la fiche (`empOuvrir`).
- **Les missions du jour** `#emp-mis` (`mdmListe`, jour et semaine seulement) : à faire, la ligne entière mène (« Y aller › » →
  `empAller` ; au téléphone le chevron seul, le libellé reste lu) ; faite / remplie / pas de séance / pas cette fois en
  `.ap-badge` ; progression `apProg` et « 0 / 3 » ; dans l'en-tête l'anneau du jour (vert seulement quand tout est fait).
- **Tes terres** `#emp-terres` : une ligne par prop firm (`mapxDonnees().terrs`, du meilleur net au moins bon) — logo, comptes ·
  debout · payouts, reçu (vert) au-dessus de dépensé (rouge) en barres pleines à la même échelle (sous le nom quand la page fait
  moins de 780 px), le net vert / rouge, « % validés · ×ROI » ; 6 puis « Voir les N terres ».
- **À débloquer** `#emp-deb` : les personnages en tuiles (le symbole de ce qui les débloque, cadenas sinon), les trois plus
  proches (`apProg`), d'où vient ton XP (la part de chaque fait lue sur `mdNiveau` lui-même).
- **La chronique** `#emp-chron` : les 12 derniers mois en barres pleines (victoires vertes au-dessus, chutes rouges en dessous,
  chaque moitié haute comme son plus grand mois), **les temps forts** (premier édifice, meilleur mois, plus gros payout, mois le
  plus dur), puis les événements (`mapxDonnees().evts`, 8 puis 60), chacun sur sa page de calendrier `.ap-date` (le jour écrit
  en capitales), un payout en vert, clic = la fiche.
- **Compte neuf** : la carte héros (« Ajouter un compte » en action principale, le 3D à côté), « Comment l'empire grandit » en
  quatre lignes (`.emp-pa`), les personnages à débloquer. Sans le monde chargé, niveau, or, personnages et missions s'effacent
  sans rien casser.
- **Arrivée** (`window.empEntree` posé par `switchView`, classe `emp-entree` 2,6 s) : cartes en fondu qui monte, anneaux qui se
  tracent, pistes qui se remplissent, barres qui poussent, chiffres qui comptent ; un redessin (liste dépliée) ne rejoue rien ;
  rien en mouvement réduit. En sortant du monde, la page se redessine (crochet `MD_CROCHETS.fermer`). Injecté par
  `python3 outils/comparateur/injecte.py` (styles avant `responsive.css`, code après les comptes). Test : `empire.mjs` (1440 900,
  1280 800, 390 844, 360 740) ; `apple.mjs seul=empire` : rien.
