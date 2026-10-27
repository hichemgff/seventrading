---
paths:
  - "outils/empire/**"
  - "outils/tests/empire.mjs"
---
# La page de l'Empire

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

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
