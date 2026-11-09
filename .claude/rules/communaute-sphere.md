---
paths:
  - "outils/communaute/sphere.*"
  - "outils/communaute/fil.*"
  - "outils/communaute/traders.js"
  - "outils/tests/sphere.mjs"
---
# La Communauté, une autre sphère (`outils/communaute/sphere.*`, préfixe `sph`, état `SPH` ; 7 novembre 2026)

Demande de l'utilisateur, au téléphone, mot pour mot : « Aller fais moi quelque chose d'exceptionnel, je veux un vrai effet wow il
faut passer un vrai cap grâce à la communauté, ça ferais passer minotor trading dans une autre sphère ! » (après « ça fait très
amateur »). **Hors du Minotor Pass** (aucun fichier `pass*` touché ; le Pass est refait à part, en même temps). Une couche posée sur
les modules de la Communauté : injectée par `python3 -I outils/comparateur/injecte.py` **après la salle des traders** (`traders.*`)
et **avant la Communauté de l'accueil et les adresses** (styles avant `responsive.css`). Elle enveloppe `renderCommu`, `spPageHTML`,
`spPartager`, `sfAimer`, `sfProfil`, `sfProfilRetour`, `sdtPresMaj`. **Aucune règle Firestore ni fonction `api/` nouvelle, aucun
montant nouveau.** Pas encore montré à l'utilisateur.

## Le diagnostic (ce qui faisait amateur, au téléphone d'abord)

- La barre d'onglets du bas : un pouce gris opaque en rond, resté à son ancienne place quand la barre se fait petite (décalé, plus
  grand qu'elle), « Comp… » coupé.
- « Voir les N commentaires » dans une capsule grise (un bogue de `clair.py`, voir plus bas), la note d'une séance sur deux lignes,
  la capsule du compositeur coupée (« Raconte ta séanc »), les sections du Fil qui débordent (« Analyses » coupé).
- Le profil : une carte de verre sans relief (les initiales sur une nappe), le Pass absent de la tête (ni bannière, ni titre, ni
  insignes), des bulles de records grises et vides, aucun lien à partager.
- Rien ne disait que la Communauté vit : personne « là », les écrans qui se remplacent d'un coup, les nombres qui sautent.
- Le Classement : la tête « Ta présence » (ses réglages en pastilles) avant le classement au téléphone, rien ne bouge d'une visite à
  l'autre.

## Ce qu'elle fait

- **Les écrans qui entrent dans le sens du geste** (`sphCle`, `sphSens`, `sphEntrer`, `renderCommu` enveloppé) : la clé de l'écran
  (la rubrique, et le trader pour un profil) change → `#soc-host` entre : un profil qu'on ouvre **de la droite** (une page d'iPhone,
  `sph-in-av`), le retour **de la gauche** (`sph-in-ar`), une rubrique du côté où elle est dans la barre (`SPH_ORDRE` : `sph-in-d` /
  `sph-in-g`, 16 px), sinon un fondu (`sph-in-f`) ; opacité et léger glissé, 340 à 440 ms, un **ressort doux** (`--sph-ressort` :
  `linear()` d'un ressort à 2 % de dépassement, `cubic-bezier` sinon). Pas à l'arrivée dans la Communauté (plein.js a son entrée),
  jamais un morph carte → fiche. La barre, le pupitre et les rubriques ne bougent pas.
- **Les nombres qui défilent** (`sphRouler(el, de, a)`) : le nouveau entre par le bas (par le haut s'il baisse), l'ancien sort de
  l'autre côté, 0,5 s ; **le texte de l'élément est toujours le nouveau nombre** (l'ancien est dessiné par `::before{content:attr()}`,
  un lecteur d'écran et `innerText` ne lisent que lui), redevenu du texte simple après 0,7 s. Sur les likes (`sfAimer` enveloppé),
  les commentaires (`cmComNombre` enveloppé) et les trois nombres d'un profil la première fois qu'on l'ouvre (`sphPfNombres`, depuis zéro).
- **Le double toucher** : le cœur blanc **éclot** là où l'on a tapé (`sph-eclot` sur `.cm-eclat svg` : il passe sa taille, revient,
  se pose, puis monte et s'efface, 0,82 s), le cœur des gestes rebondit (`sph-pop`) ; une micro-interaction, pas une célébration (ni
  confettis, ni son, ni vibration).
- **La présence : qui est là maintenant** — les signes de vie de la salle des traders (`posts/salle-des-traders`, `votes.<uid> = {s,
  p, o}`, que `traders.js` écoute tant que la Communauté est ouverte) : `o = 'c'` la salle, `'m'` le Mode Trading, **`'f'` la
  Communauté ailleurs** (nouveau : `sphPresBattre`, toutes les 15 s, écrit toutes les 30 s tant qu'une rubrique est à l'écran et la
  page visible, hors de la salle ; effacé en quittant la Communauté, en cachant la page, à `pagehide`) ; **la salle ne
  compte toujours que `'c'` et `'m'`** (`sdtPresents` de `traders.js` écarte `'f'` : « Connecté » = la salle sous les yeux, comme
  avant) ; plus le direct de ceux que tu suis (`cmlListe`). Connecté = un signe de vie de moins de 90 s (`SPH_PRES`). **Jamais pour un
  profil privé**, ni pour qui l'a coupé : l'interrupteur **« Montrer quand je suis là »** (`social.presence = false`,
  `sphPresChoisir`) ; un profil privé qu'on ne suit pas n'est jamais montré (`sfPrive`).
  - **La ligne du Fil** (`#sph-la-z` en tête de `.cm-fil-main`, `sphLaHTML`) : « 3 traders là maintenant », dessous « 2 traders dans
    la salle » (ou « en direct », « dans la Communauté »), leurs photos qui se posent une à une, un chevron ; rien quand tu es seul ;
    elle arrive en douceur (`sph-arrive`). Un clic : **la feuille « Là maintenant »** (`sphLaOuvrir`, `cmFeuilleSimple`) — qui, où
    (« Dans la salle des traders », « Dans le Mode Trading », « Dans la Communauté », « En direct »), « Rejoindre » la salle, « Voir »
    un direct, et l'interrupteur.
  - **La pastille blanche** (`.sph-pip`, `sphPresMaj` : après chaque rendu et à chaque signe de vie, `sdtPresMaj` enveloppé) sur les
    stories, l'en-tête d'une publication et les cartes des traders à découvrir d'Explorer (`.cm-xp-pc[data-uid]`, posé par
    `exCarteHTML`) de qui est là, retirée quand il part ; **sur un profil**, « Là maintenant · dans la salle des traders »
    (`.sph-la-pf`). Ni vert (ce n'est pas un gain) ni pulsation (rien ne respire) : un point blanc.
- **Le profil en vitrine** (`spPageHTML` enveloppé, `.cm-pf.sph-pf` ; la tête de l'accueil, `spTeteHTML(…, {accueil:true})`, ne change
  pas) :
  - **la bannière** en tête de l'en-tête (`sphBanHTML`, `.sph-ban`) : celle du Pass qu'il porte (`psBanDe` → `ps-ban ps-b-…`, le
    taureau `psBanX` du Minotaure) — le Pass ne peint plus tout l'en-tête, qui reste du verre du site —, sinon **sa couverture**
    (`--hc`, `--sc` de `CM_COUV`) sur le dédale de Minotor en filigrane (`.sph-ban-c`) ; 124 px au téléphone, 150 à 214 px ailleurs
    (`--sph-ban-h`) ; **depuis le 9 novembre 2026, la version large de la bannière** (`sph-ban-l`, `--ps-bg-w` : la scène entière au
    milieu d'une image de 6:1, calée à droite de la photo quand la bande est étroite — `--sph-av-d` ; note `communaute-pass-cosmetiques`,
    « La version large des bannières ») : la 16:9 y était rognée, son sujet coupé ;
  - **l'arrivée** (`cm-entre` de `fil.js`, une fois par profil) : la bannière se pose (un léger zoom qui revient), la photo monte
    sur elle, puis le nom, ce qui le suit, les nombres, la bio et les actions en cascade de 40 ms ;
  - **la photo chevauche la bannière** (la moitié de sa hauteur), cerclée de la couleur de la carte (`--sph-carte`), dans son cadre du
    Pass — **toujours, story ou non** (9 novembre 2026 : « pourquoi on ne voit pas l'anneau autour de ma photo de
    profil » : la bordure couleur carte peignait le fond de `.cm-ig-av`, l'anneau gris de la story disparaissait, et le cadre, qui se
    tait dans l'anneau d'une story, avec lui ; ici l'anneau de la story se voit et le cadre reste) ;
  - **sous le nom** (`.sph-sous`) : son titre du Pass (`psTitreDe`, sorti de la bio), « Là maintenant », ses insignes du Pass
    (`sphInsHTML` : `psEqDe(uid).in`, trois au plus, `psInsMiniHTML`) ;
  - la mise en page : à l'ordinateur, la photo, le nom et les actions sur une ligne, les trois nombres, la bio, les 4 semaines à
    droite ; au téléphone, la photo et les trois nombres côte à côte (comme Instagram), le nom, la bio, les actions sur toute la
    largeur (Suivre, Message, le défi en rond, partager), les 4 semaines ;
  - **la vitrine du Codex** (`sphVitrineHTML` : `psArtVitrineHTML(uid, 'pf')` **seulement si le Pass la donne**, vide ou en erreur :
    rien) avant les records ;
  - **les records en étagère** (« Ses records » / « Tes records », `.sph-hl-t`) : une tuile de verre par record (le symbole, le
    chiffre en 24 px, le nom) ; ceux qui manquent, plus pâles, disent « À venir » ;
  - **« Partager le profil »** (`spPartager` remplacé ; l'ancien partage de texte n'est plus appelé) : la feuille — sa carte de trader
    du Pass (`psCarteDe`, si le Pass la donne), **le lien `minotortrading.com/app#communaute/trader/<pseudo>`** et « Copier le lien »,
    « Partager » (la feuille du système, sinon le lien copié ; capsule d'or, l'action principale), « Enregistrer la carte »
    (`psCarteTelecharger`) ; « Le lien s'ouvre dans Minotor Trading, après la connexion. Aucun montant n'y figure. » ;
  - **son adresse** : `#communaute/trader/<pseudo>` (`sphAdr`, `sphAdrVers`, `adresses.js` les appelle ; titre « Communauté,
    SniperNQ — Minotor Trading ») ; ton propre profil reste `#communaute/profil`. Un lien tapé avant que les profils publics soient
    lus attend leur lecture (10 s au plus), sinon le Fil.
- **Le Classement mis en scène** (`SPH_TABLES` : le Classement — alpha, payouts, challenges — et ton groupe de la ligue de
  Discipline de la semaine) :
  - **depuis ta dernière visite** (`sphClMouvements`) : la place de chaque trader de chaque tableau (clé : le classement, la période
    et la portée ; la ligue, son groupe et la semaine) est gardée **sur l'appareil** (`localStorage` `jd-sph-rangs`, 24 tableaux au
    plus : une commodité, elle peut manquer) ; à la visite suivante, ce qui a bougé le dit à côté du pseudo — **▲ 2** (blanc),
    **▼ 1** (gris), **« Nouveau »** — et au lecteur d'écran (le nom du bouton de la ligne : « monte de 2 places depuis ta dernière
    visite ») ; une place n'est ni verte ni rouge (pas un gain) ; les classes s'appellent `monte` / `descend` / `neuf` (jamais `.up`,
    classe globale verte) ;
  - **les places qui bougent** (`sphFlipPrendre`, `sphFlipJouer`) : changer de classement, de période ou de portée — chaque ligne
    et chaque carte du podium part de son ancienne place et glisse jusqu'à la nouvelle (0,56 s, ressort doux) ; une ligne nouvelle
    paraît en fondu.
- **La barre d'onglets du téléphone** : un pouce de verre clair (`rgba(255,255,255,.15)`, celui d'iOS 26) qui **suit la rubrique
  quand la barre change de taille** (`sphTabsSuivre` : un `ResizeObserver` sur la piste replace le pouce, `cmPil`) ; les noms en
  10 px serrés (« Comparer » tient à 390 et 360 px).
- **Le Fil au cordeau** : « Voir les N commentaires » en texte gris ; la note d'une séance sur une ligne au téléphone (« Pas encore
  notée » se tait sur la séance d'un autre) ; trois ronds au compositeur replié sous 460 px de Fil (l'actu macro part), les sections
  sans symbole sous 460 px ; les stories pas vues dans un anneau d'argent (un dégradé gris) ; la pastille « nouvelles publications »
  qui tombe en douceur ; **les chargements en squelettes immobiles** (rien ne palpite dans la Communauté). Le mot géant du pupitre
  part au téléphone (il était coupé). Au Classement, au téléphone, « Ta présence » repliée tient sur une ligne (ses pastilles
  reviennent quand on la règle).

## Mouvement réduit, clavier, lecteur d'écran, mode clair

- `html.v2-calme` (et `prefers-reduced-motion`) : aucune entrée d'écran, aucun nombre qui défile (`sphRouler` ne fait rien), ni
  cœur qui éclot, ni ligne qui glisse, ni chip qui se pose.
- La ligne « Là maintenant » est un bouton nommé (« 3 traders là maintenant, 2 traders dans la salle : voir qui ») ; la feuille, un
  dialogue (Échap rend le focus) ; le pseudo de chaque ligne y mène au profil (Entrée).
- Le mode clair : les jumelles de `clair.py` et `clair.css` (« La Communauté, une autre sphère » : la pastille noire sur le blanc,
  la photo cerclée de blanc, la bannière qui garde son sombre comme une image).

## Pièges

- **Un commentaire juste avant une règle @ (`@media`, `@container`, `@keyframes`…) : `clair.py` prend le groupe entier pour une
  règle** (son prélude commence par `/*`) et colle une jumelle claire de travers — c'est ce qui posait la capsule grise de « Voir les N
  commentaires » (le fond de `.cm-re-x::before` collé à `.cm-voir,.cm-lire`). Dans la Communauté, `fil.css` et `replays.css` ont leur
  commentaire rentré dans le groupe ; 184 groupes du site ont encore ce motif (voir la note `clair`). Dans `sphere.css`, aucun
  commentaire juste avant une règle @.
- Le Firestore simulé des tests (`sfmock.mjs`) écarte désormais, comme Firestore, les documents qui n'ont pas le champ d'un
  `orderBy` (la salle des traders, sans `cree`, n'est dans aucune liste) : sans cela, un signe de vie dans la salle passait pour
  « 1 nouvelle publication ».

## À valider avec l'utilisateur

- La présence montrée par défaut (comme Instagram), « Montrer quand je suis là » pour la couper ; jamais pour un profil privé ; la
  pastille blanche ; la ligne « Là maintenant » en tête du Fil (rien quand on est seul) ; les écritures en plus (un signe de vie
  toutes les 30 s par trader qui a la Communauté ouverte).
- Le profil : la bannière en tête plutôt que sur tout l'en-tête, la photo qui la chevauche, le titre et les insignes sous le nom,
  les records en tuiles (« À venir » pour ceux qui manquent), la vitrine du Codex avant les records.
- Le lien de profil `minotortrading.com/app#communaute/trader/<pseudo>` (le pseudo dans l'adresse) ; « Partager » en or dans la
  feuille ; l'ancien partage de texte remplacé.
- Le Classement : ▲ / ▼ / « Nouveau » depuis la dernière visite (gardé sur l'appareil, pas sur le compte).
- Les écrans qui glissent (16 à 28 px) ; le pouce de verre clair de la barre du téléphone ; l'anneau d'argent des stories.

Test : `sphere.mjs` (1440 900, 390 844, 360 740).
