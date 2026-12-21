# Minotor Trading — notes pour Claude

Application web de suivi pour traders de **prop firms** (futures) : challenges,
comptes financés, payouts, dépenses, risk management,
le Mode Trading (salle de séance), et une **Communauté** façon Strava × Instagram.
Production : https://seventrading.vercel.app (Vercel, déployé depuis `main`). **Depuis le 1er novembre 2026, l'adresse principale
(`/`) sert la page de vente (`vente/`) et l'appli vit à `/app`** (`vercel.json` en routes ; note `vente`).
**Le domaine à afficher est minotortrading.com** (images partagées, bilan, liens) — jamais l'adresse vercel.app ; l'adresse de
référence pour Google est `https://www.minotortrading.com/` (le canonical ; `minotortrading.com` y renvoie).
En-tête : titre « Minotor Trading — Le cockpit des traders de prop firms », meta description, canonical, Open
Graph et Twitter (image de partage `og.png` 1200 × 630 à la racine, servie par Vercel).

## Règles de travail avec l'utilisateur

- **Toujours répondre en français.**
- Branche de travail : `claude/seven-trading-improvement-1s1mpy`. Pousser la
  branche, puis déployer avec `git push origin HEAD:main` (Vercel déploie `main`).
- Quand l'utilisateur dit « montre-moi avant », « en démo », « ne déploie pas » :
  pousser **seulement la branche** et donner le lien de preview Vercel de la
  branche. Sinon, il préfère qu'on déploie directement.
- **Pousser `main` avant la branche** : Vercel ne construit qu'une fois par commit ;
  si la branche part la première, la poussée sur `main` du même commit ne donne
  qu'un aperçu et la production ne change pas (un aperçu ne peut pas être promu). Si la branche est partie
  la première par erreur, déployer avec un nouveau commit (poussé d'abord sur `main`).
- **Vérifier chaque déploiement octet pour octet** : récupérer l'appli en
  production, `https://www.minotortrading.com/app` (par `curl` : à 16 Mo, elle est trop lourde pour l'outil Vercel
  `web_fetch_vercel_url` ; équipe `team_IEYGI51dAmZCmW56KDYqRwM2`, projet `prj_6En0um5KuFQSjmpAIyTV03Pqi2Fr`), et comparer
  son SHA-256 avec `sha256sum index.html`.
- Les cartes de compte du tableau de bord doivent rester à **320 × 599 px**
  (test `outils/tests/geoo.mjs`) — **toutes**, depuis la refonte des comptes : mode boss et carnet
  compris (le carnet prend la place du code-barres des séances ; plus de 661 ni de 635).
- Pas de PR sauf demande explicite.
- **Le QG Notion est relié au projet** (2 novembre 2026) : à chaque déploiement, une ligne dans « 🚀 Journal des déploiements » et les
  tâches livrées passent à Déployé ; une décision prise avec lui va au journal des décisions. Les bases restent vides de tout
  exemple : Claude n'y écrit que ce qui se passe vraiment — note `notion` (à lire avant de déployer, elle ne se charge pas seule).
- **Public ou payant** (26 octobre 2026) : seuls **le comparateur et les guides des prop firms** seront publics, avec la page de vente à venir ; tout le reste
  demandera une inscription ou un abonnement (pas encore construit). La page de vente est l'adresse principale
  depuis le 1er novembre 2026 (sa demande) ; le reste du référencement se décide avec l'utilisateur, jamais seul — note `referencement`. **L'offre** (ce qui
  est gratuit ou payant, le prix) se décide après la finalisation du produit, par l'utilisateur et son associé : ne pas la
  relancer d'ici là.
- Terminer chaque commit par les lignes d'attribution fournies par la session.

### Ce que l'utilisateur a retiré — ne jamais le réintroduire

Morph carte → fiche, célébrations/confettis, iris, Parcours, cartes
holographiques, transition « or liquide », courbe de carrière, ancienne médaille
de payout et son son, accueil en bento et « À faire aujourd'hui », onglets et
sparkline de la fiche, assistant « Jours d'objectif » (et son étape
d'onboarding), règle « Objectif atteint = STOP », **sons et vibrations**,
barres de trades par compte et bloc « Comptes » du profil, Réglages (remplacés
par « Mon profil »), bloc « Pilote du challenge » de la fiche compte (chances de
passer, durée probable, stop du jour conseillé), compte à rebours de jours,
sections « Ce que ton historique en dit » et « Le catalogue » de la page
Propfirms (les prix viennent du comparateur), le multivers, la constellation, le mur
des cicatrices (et l'autopsie) et la section « Ton profil » (radar et signature) de Statistiques, le bandeau arc-en-ciel « Équation du risque » de l'accueil, le bouton « Équation du risque » à côté de la bascule de phase de Mes comptes (`.phase-rit`, 15 octobre 2026), le préchargeur d'autrefois (braises d'or, taureau de verre en 3D, ondes, rayons, messages et ligne de chargement ; remplacé par « Verre liquide », 15 octobre 2026), la section « Équation du risque » du détail d'une séance et son losange ◆ dans la ligne de la séance (15 octobre 2026 : « elle n'a plus lieu d'être » ; le report de l'équation reste écrit dans `jour.risk`, le Mode Trading y lit l'heure du plan), les onglets « Abonnements » et « Records » du profil de la Communauté (18 octobre 2026 : les abonnés et abonnements deviennent des nombres façon Instagram, les records passent « à la une » de l'Aperçu), le critère « Jours verts » du Classement (« laisser seulement les payouts ») et le compte d'un payout sans son certificat dans la Communauté, la puce « Graphique » du compositeur de la Communauté (18 octobre 2026 : partager sa séance, c'est partager son graphique), toute mention de FinancialJuice, de Forex Factory et de TradingView à l'écran (même jour : « tu mets Minotor à chaque fois » ; leurs liens, le widget de la carte thermique, la fiche « TradingView » du dictionnaire), la page Macroéconomie (vue `macro`), et la médaille à rubans des certificats avec leurs rayons, leur double cadre, leurs équerres, leurs crochets et leurs filets (22 octobre 2026 : « un labyrinthe à la place des lignes », « mieux qu'une médaille » ; le labyrinthe entier et la lentille de verre les remplacent) — et la couronne de laurier proposée à sa place (« je veux pas de la couronne de laurier »), la mention « différé » à l'écran (29 octobre 2026 : « enlève la mention différé de partout sur le site » ; le direct de la Communauté dit « décalage ») le dessin de TradingView de la carte du Nasdaq 100 (même jour : « notre design à nous »), et le design « tout trading » du Pass (30 octobre 2026 : « repasse à avant en terme de design… je parlais des intitulés » ; le bandeau des cotes, la carte en fiche de cotation, la Bourse en lignes de cotation, les lots en tickets d'ordre, la courbe de saison : le design du 23 octobre est revenu, les intitulés mêlent mythologie, trading et futur — note `communaute-pass`), et le pied du menu « Minotor trading · Discipline · stratégie · Exécution · persévérance » (`.nav-foot`, 7 novembre 2026 : « enlève ça »), et les ambiances du Minotor Pass (8 novembre 2026 : « Enlève les ambiances, ça sert à rien »).

### Préférences de contenu

- **Aucun montant de P&L** dans le Classement ni sur les profils (couleurs et
  nombres de jours seulement). Seules les séances qu'un trader publie lui-même
  montrent un net.
- **Rien de natif du navigateur** dans les écrans : pas de `prompt`/`confirm`/`alert`
  (utiliser les fenêtres `modal-overlay` de l'app, cf. `cpfDialogue`), pas de `<select>`
  ni de case à cocher visibles (listes de choix et interrupteurs maison), pas de bulles
  `title` (bulles `data-tip` ; filet de sécurité dans `v11.js` : tout `title`, même posé plus tard,
  devient un `data-tip`). Les écrans d'admin reprennent les composants de « Mon
  profil » (`settings-section`, `pf-champ`, `settings-btn`).
- **Libellés en français** (le jargon des traders reste : drawdown, payout, buffer, profit factor…) : plus de « Accounts
  Tracking » (la page des comptes s'appelle « Mes comptes »), « EQUITY DETAILS », « Win Rate », « FUNDED PAYOUT » ; une
  phase s'écrit Challenge / Financé / Live (`estLive`). La palette (⌘K) et l'aide (?) nomment les vues **comme le menu**
  (« Comptabilité », « Comptabilité, mois par mois »).
- **Jamais FinancialJuice, Forex Factory ni TradingView à l'écran** (choix de l'utilisateur, 18 octobre 2026 : « tu mets
  Minotor à chaque fois, que ce soit dans le Mode Trading ou ailleurs ») : le fil s'appelle **« Le fil Minotor »**, le
  calendrier **« le calendrier Minotor »** (« Calendrier complet indisponible » quand l'agenda se tait), la carte thermique du
  Nasdaq 100 est dessinée par Minotor (à son design depuis le 29 octobre 2026 : voir le Mode Trading), un graphique dit
  « graphique Minotor » ; **retirer une mention ne change jamais le design** (choix de l'utilisateur, 18 octobre 2026 : « ne
  change pas le design, juste t'enlèves les mentions à d'autres sites ») ; aucun lien vers leurs sites (l'explication d'une
  news n'a plus « Lire sur… »), aucun widget, aucune fiche « TradingView » au dictionnaire ; l'IA des news ne nomme pas la
  source (`api/explique`, consigne et `valider`). **Une seule exception** : la ligne « Crédits » de Mon profil → Mes données
  (`.pf-credits`), que demande la licence Apache 2.0 de Lightweight Charts (son avis et un lien vers tradingview.com sur une
  page du site) ; ne pas la retirer sans changer de bibliothèque. `index.html` étant public, ses commentaires ne les nomment
  pas non plus ; les fonctions Vercel (`api/`), CLAUDE.md et les tests gardent les vrais noms des sources. Test : `sources.mjs`.
  Les logos des entreprises (carte thermique) passent par Minotor (`/api/marche?q=logo`), sans nommer de source (note `trading-cartes`).
- **Le sens d'une news ne s'affiche que là où il a été mesuré juste** (31 octobre 2026, sans IA : « je n'utiliserai pas l'API de Claude pour les news ») : jeu scellé `outils/tests/mt-news-scelle.json` (200 cas écrits à l'aveugle) — **ne jamais régler le moteur des news sur ses cas ni les verser dans `mt-news-cas.json`** ; ailleurs « Non tranché » (la lecture de Minotor n'est pas assez sûre, jamais « le titre est ambigu »), aussi dans la Communauté ; garde-fou `mtnewsaff.mjs` — note `trading-3`.
- **Changer des intitulés ne change jamais le design** (choix de l'utilisateur, 30 octobre 2026, après le Pass : « je parlais des
  intitulés moi à changer, pas le design ») : une demande de vocabulaire ou d'univers garde les écrans tels quels.
- **Le panel de testeurs simulés** (`founder/testeurs/`, 14 octobre 2026) ne compte pas comme des retours d'utilisateurs : ne pas
  s'en servir pour fixer les priorités ni le citer comme tel (choix de l'utilisateur, 26 octobre 2026 : « c'est erroné, ne prends
  pas en compte ça »). Les vrais retours viennent de lui et de ses proches qui testent.
- **L'Empire est masqué, pas retiré** (31 octobre 2026 : « masque empire pour l'instant mais ne l'efface surtout pas ») : capsule
  grise « Bientôt » au menu, panneau « Bientôt disponible » par toutes les portes (menu, ⌘K, G puis E, `#empire`, le monde 3D) ; ne
  rien en effacer ni le rouvrir sans l'utilisateur ; un seul interrupteur, `EMP_DISPO` (`outils/empire/bientot.js`) — note `empire`.
  **Les deux admins ont accès à tout pour tester** (8 novembre 2026, sa demande) — sauf l'Empire, masqué pour eux aussi depuis le 9 novembre (`ADT_EMPIRE`) : le Minotor Pass entier
  sans rien écrire ni rien rendre vendable (`outils/admin/tout.js`, `pass-admin-tout.js`) — note `admin`. **La synchro Tradovate est ouverte à tous les membres** depuis le 11 novembre 2026 (`TVX_POUR_TOUS`, note `tradovate-3`).
- Taux de change par défaut : 1 € = 1,13345 $US (`B30_TAUX_DEFAUT`).
- Heure de référence : **Paris** (`parisNow()`, `todayISO()`). Une date seule (`AAAA-MM-JJ`) ne passe jamais telle
  quelle à `new Date()` (lue en UTC, elle recule d'un jour à l'ouest de Greenwich) ; les dates écrites
  (`createdAt`, `passedAt`…) viennent de `todayISO()`, pas de `toISOString()`. Test : `fuseau.mjs`.
- Admins (les deux créateurs) : `hichemgff@gmail.com` et `eyniss.bouzned@gmail.com`
  (`ADMIN_EMAILS`, et `admin()` dans les règles Firestore). Seul le compte de Hichem
  passe tout seul en **profil privé** ; l'import Notion reste à lui seul (l'utilisateur de ces sessions est son associé).
  **Before 30 a quitté Minotor** (11 octobre 2026, demande de l'utilisateur, avec l'accord de Hichem) : c'est
  maintenant un site à part, `before30/` (voir « Before 30, le site à part » plus bas).

## Où sont les notes détaillées

Ce fichier ne garde que l'essentiel : il est envoyé avec **chaque** requête (Anthropic recommande moins de 200 lignes). Tout le
reste — 45 notes, rien de supprimé, déplacées telles quelles le 26 octobre 2026 pour économiser les tokens — est dans
`.claude/rules/`. **Chaque note se charge seule quand Claude lit ou modifie un fichier de ses chemins** (`paths` en tête de la
note : `outils/<zone>/**` et les tests de la zone).
- Avant de travailler sur une zone, **lis sa note si elle n'est pas déjà dans le contexte** — surtout quand le travail ne touche
  qu'`index.html` (il ne déclenche aucune note), pour répondre à une question sur une zone, ou pour choisir un test.
- Un renvoi « voir « … » » d'une note désigne souvent une section d'une autre note : la retrouver par `Grep` dans `.claude/rules/`.
- **Une nouveauté se documente dans la note de sa zone**, jamais ici (ou dans une nouvelle note, avec ses `paths`). Une note reste
  sous 40 000 caractères (au-delà, seule sa tête est chargée) : sinon une partie de plus (`zone-2.md`, mêmes `paths`).
- Ici, seulement ce qui vaut pour tout le site, en une ligne : un choix de l'utilisateur, ce qu'il a retiré, une règle de style.

| Note (`.claude/rules/`) | Sujet |
|---|---|
| `sauvegarde` | `users/{uid}`, l'écriture dans Firestore (transaction, fusion), plusieurs appareils, la sauvegarde, les carnets compressés |
| `comptes-regles` | drawdown, payouts et cycle d'un financé, règles de payout des firmes, live TPT, challenges, séances, vocaux, comptes linkés |
| `comptes`, `-2` | Mes comptes : cartes 320 × 599, liste, menu ⋯, la fiche, « Saisir ma séance », vidéo, débrief, story, veille |
| `swing`, `swing-sections`, `-2` | les deux modes Scalping / Swing, le cockpit, les comptes en Swing, chaque section en Swing |
| `demo` | les comptes démo (rien ne se mêle au réel) |
| `communaute`, `-2`, `-3` | la Communauté : socle, Comparer, Classement, Fil, Explorer, profils, mur |
| `communaute-revues` | les revues annotées : une séance publiée revue trade par trade, la demande de revue |
| `communaute-salles` | les salles de marché en direct autour des annonces fortes (compte à rebours, marché, discussion) |
| `communaute-traders` | la salle des traders, ouverte en permanence : la discussion en direct (photos, vidéos, capture et écran filmé), la rubrique « La salle » et le bloc du Mode Trading |
| `communaute-ligues` | les ligues de discipline et les défis entre amis (Classement → Discipline) |
| `communaute-sphere` | la Communauté « dans une autre sphère » (7 novembre 2026) : les écrans qui entrent dans le sens du geste, les nombres qui défilent, le cœur qui éclot, la présence (« Là maintenant »), le profil en vitrine et son adresse `#communaute/trader/<pseudo>`, le Classement qui bouge |
| `communaute-donnees` | collections Firestore de la Communauté et règles publiées (privé, annuaire, vocaux, direct, conversations ; le marché des traders et les clés du Pass) |
| `communaute-plein`, `communaute-replays`, `communaute-pass`, `-2`, `-3`, `-4`, `-5`, `-6`, `communaute-pass-art`, `-art-2`, `communaute-pass-coffres`, `communaute-pass-cosmetiques`, `-cosmetiques-2`, `communaute-pass-ouverture` | plein écran, messages, marché ; Replays, sondages, le rythme des rejeux ; le **Minotor Pass** (« Le Pass » jusqu'au 7 novembre 2026, `#communaute/minotor-pass` ; sa monnaie, les **Mint’or**, ex-deltas) et @mentions — plaque, piste, coffres 3D et clés secrètes, Trésor, « Ma carte », marché des traders, travaux, insignes, fin de saison ; partie 5 : le tableau des tâches (cochées toutes seules, le trading des comptes réels sans montant), le Codex (451 cartes), l'Oracle de Delphes, « Ce jour dans l'histoire des marchés », les quêtes, le boss de la semaine ; partie 6 : cinq onglets, une pastille, les animations de récompense ; `-art` : la direction artistique — les œuvres du domaine public (or sur noir, `pass-art/`), les cadres de rareté, la police gravée (`-art-2` : les légendes du trading, les grands événements et la culture illustrés) ; `-coffres` : les quatre coffres 3D (la malle d'Hermès, le Trésor de Ploutos — un temple de marbre et d'argent —, la mallette de Midas, la caisse du Minotaure), leurs matières et leur dessin 2D ; `-cosmetiques` : les objets qu’on porte dessinés — les cadres en métal gravé (SVG), les avatars en pièces antiques ou médailles guillochées, les bannières en œuvres, la carte de trader encadrée selon sa rareté, les insignes en médailles (`-2` : la vague 4, la pièce des Mint’or, les ambiances retirées) ; `-ouverture` : l'ouverture d'un coffre en motion design (le storyboard validé, phases A à I, durées par rareté, le doublon, « Passer », le mouvement réduit) |
| `comparateur`, `-2` | le comparateur de prop firms, ses données, guides, correctifs Firestore, marchés, popularité |
| `propfirms-cycles` | logos des firmes, création d'un compte depuis le comparateur, Cycles, Réinvestir |
| `trading`, `-2`, `-3`, `-4`, `trading-cartes` | le Mode Trading, l'assistant, les news expliquées (le sens mesuré, les red teams), la bibliothèque, les fonctions `api/` du marché ; la carte thermique (le Nasdaq 100 et six autres marchés, les logos des entreprises) |
| `equation`, `-2`, `-3` | Ma stratégie (l'équation du risque) et ses stratégies ; la refonte en trois étapes du 7 novembre 2026 (`-3`) |
| `tradovate`, `-2` | la synchro Tradovate (extension), séances vérifiées, nouveau compte, payout détecté, horloge, voix, direct |
| `compta` | la comptabilité, le centre d'ajout, la lecture des captures (OCR), le bilan |
| `stats`, `stats-marche` | les Statistiques (une seule page, l'argent réel) ; « Le marché » et le marché lu pour ta stratégie |
| `coffre`, `calendrier`, `objectifs`, `discipline`, `accueil` | chaque section, une note |
| `empire`, `monde` | la page de l'Empire (fermée pour l'instant : « Bientôt disponible », `EMP_DISPO`) ; le monde 3D grec |
| `learning` | Learning, le dictionnaire, le survol des termes |
| `ecole` | l'École (21 décembre 2026, en aperçu) : le suivi des élèves d'une école de trading, ses cours en vidéo, sa communauté ; la démo Minotor Academy ; Firestore `ecoles/` (règles à publier) |
| `admin` | l'admin, le suivi (`presence/`, `evenements/`), suspendre ou supprimer un membre (`api/membre.js`) |
| `barre-acces`, `onboarding` | messages maison, barre du haut, notifications, logo, accès, préchargeur ; onboarding, visite guidée |
| `design`, `apple`, `clair` | couche v2, menu, contrôles maison, responsive ; le style Apple et les couleurs ; le mode clair |
| `adresses` | l'adresse de chaque écran après le `#`, le retour du navigateur, les liens et le rechargement |
| `referencement` | ce que Google voit du site, ce qui sera public (le comparateur et ses guides, la page de vente), le poids d'`index.html` |
| `vente` | les pages de vente (`vente/`, maquette de novembre 2026, `noindex`, construites par `outils/vente/pages.py`) : accueil, neuf pages produit avec leur FAQ (`produits.py`), le comparateur public (le vrai code et les vrais styles de l'appli), tarifs en attente ; le mouvement à la Apple, le dédale du fond |
| `before30`, `founder`, `tests`, `-2`, `-3`, `tests-cartes`, `tests-trading` | le site Before 30 ; le pack Founder et le panel de testeurs ; le catalogue des tests |
| `notion` | le QG du projet dans Notion : les bases et leurs identifiants, ce que Claude y écrit à chaque déploiement |

## L'essentiel de l'architecture

- **Un seul fichier** `index.html` (~15,9 Mo : HTML, CSS, JS), servi tel quel par Vercel à **`/app`** (en `noindex`), sans build ; identifiants et commentaires
  en français. Il dépasse les 15 Mo que lit Googlebot (15,6 Mo le 31 octobre 2026, avec le Pass) : c'est accepté jusqu'à la
  finalisation du SaaS (seuls des proches testent), puis public et appli se séparent avec la page de vente (note `referencement`). **Ne jamais le lire en entier** : `Grep`, puis une lecture par morceaux.
- **Les modules** vivent dans `outils/<zone>/` et sont injectés dans `index.html` : `python3 -I outils/comparateur/injecte.py`
  (presque tout) et `python3 -I outils/design/injecte.py` (la couche v2, `outils/design/`) ; les deux finissent par
  `outils/apple/clair.py`. **Ne jamais éditer un bloc injecté à la main.** Une fonction d'`index.html` qu'un module redéclare se
  modifie dans le module.
- **Firebase** 10.12 (`window.fbAuth`, `fbDb`, `fbFns`, `fbTx`), auth e-mail / Google. Un membre = un document `users/{uid}`, lu
  par `getUserData()`, écrit par `saveUserData(d)` (transaction et fusion à trois voies, carnets compressés au-delà de 450 Ko,
  copie de secours) — note `sauvegarde` ; **ne jamais revenir à une base des fusions copiée après un `await`**.
- Si les règles Firestore refusent un champ nouveau, le code **republie sans ce champ** (`socPublier`, `sfPublier`) : ne pas
  casser ce repli. Le fichier complet des règles de la console : `outils/tests/regles/firestore.rules` (une règle nouvelle s'y
  ajoute, avec ses scénarios dans `regles/complet.mjs`).
- **Fonctions Vercel** dans `api/` (bougies, fil, agenda, taux, marche, serie, macro, explique, equation, meteo). La clé
  `ANTHROPIC_API_KEY` n'est jamais écrite nulle part. **Vercel Hobby : 12 fonctions au plus, le projet en a 11** : un service nouveau
  va dans une fonction existante, jamais dans un nouveau fichier d'`api/` (les cartes des autres marchés et les logos : `api/marche`).
- **Chaque écran a son adresse après le `#`** (`#statistiques`, `#compte/apex-50k`, `#guides/apex` ; `outils/adresses/adresses.js`,
  26 octobre 2026) : le retour du navigateur revient à l'écran d'avant. **Une nouvelle vue ou rubrique reçoit son adresse** — note
  `adresses`.
- **Les phases** : Challenge, Financé, Live (`live:true`), Démo (`demo:true`, jamais mêlée au réel). **Les modes** Scalping /
  Swing (`data.mode`, `html.jd-swing`) : un ajout pour le Swing ne change jamais rien au Scalping.
- Admins : `hichemgff@gmail.com` et `eyniss.bouzned@gmail.com` (`ADMIN_EMAILS`, `admin()` dans les règles Firestore).

## Le style, partout

- Le nouveau design est scopé sous `html.v2` (`html.v2-calme` = mouvement réduit), **au style d'Apple** (iOS 26 / macOS 26 :
  verre sombre, police d'Apple, sélecteurs segmentés au pouce gris, capsules de verre, interrupteurs d'iOS ; `apple.css` injecté
  en dernier). L'ancien thème garde son rendu.
- **Les couleurs** : un seul vert `#30D158` = un gain ou une valeur positive, **jamais un accent** ; un seul rouge `#FF453A` = une
  perte (sauf la pastille rouge des badges) ; l'orange `#FF9F43` = l'équilibre ou ce qui attend ; **l'or = la marque et l'action
  principale seule** (capsule teintée d'or, jamais d'or plein) ; tout le reste aux gris d'Apple. **Jamais de dégradé sur le vert ou
  le rouge**, graphiques et jauges **pleins, jamais translucides**, jamais de noir sur du vert, le blanc n'est pas un accent. La
  matière certificat (lueur verte) seulement pour les certificats (`.a2-ce`, `#vc-ov`).
- **Exception voulue aux couleurs** (31 octobre 2026 : « le niveau d'importance rouge, orange ou jaune ») : l'impact des annonces du
  calendrier du Mode Trading en barres de niveau — rouge `#FF453A` fort (3 barres), orange `#FF9F0A` moyen (2), jaune `#FFD60A` faible
  (1 ; jamais l'or de la marque), le férié en gris ; en clair `#FF3B30` / `#FF9500` / `#FFCC00` (note `trading-2`).
- Un seul mot géant par page (dans le pupitre du haut) ; les cartes en verre sombre, sans liseré coloré, lueur ni filigrane.
  Aucune ombre portée (`v2.css` les retire) : un anneau passe par une bordure.
- **Pièges** : les classes globales `.or`, `.pos` / `.neg` (en `!important`), `.rouge`, `.m3` — utiliser `hausse` / `baisse` /
  `egal` ; le normaliseur de casse de `v2-body.js` s'évite par `data-casse="non"`.
- **Le mode clair** : les jumelles `light-dark()` sont écrites par `clair.py` ; **les sources n'écrivent jamais `light-dark(`** ;
  une retouche du clair va dans `outils/apple/clair.css`. Le sombre ne change jamais d'un pixel.

## Les tests

- Playwright dans `outils/tests/` (Chromium déjà là : `/opt/pw-browsers/chromium`) :
  `cd outils/tests && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install`, puis `node <test>.mjs 1440 900` (et `390 844` au téléphone ;
  `JD_CLAIR=1` devant pour le mode clair). Captures dans `outils/tests/shots/` (ignoré par git).
- **Avant de déployer** : `geoo.mjs`, `sfeed.mjs` et **le test de la zone touchée** (cité dans sa note ; le catalogue complet :
  notes `tests`). La batterie entière seulement quand un changement touche tout le site.
- **Économiser les tokens** : des sorties courtes (`2>&1 | tail -30`, les échecs seulement), une capture regardée seulement quand
  le visuel est en jeu, la page de production hachée sans être affichée, pas de grosse page web dans le contexte, peu de
  sous-agents (chacun repart de zéro avec ce fichier).
- `base.mjs` sert la page avec des données fictives, attend le préchargeur, coupe le moment du certificat (`JD_MOMENT=false`), garde
  l'Empire ouvert (`JD_EMPIRE=0` : fermé comme en production, `empbientot.mjs`) et sert un agenda vide. Deux files de tests lancées en même temps se décalent par `JD_PORT` d'au moins 1 000.
- `seance.mjs` et `obj.mjs` supposent un jour de semaine ; sous charge, un échec d'horloge se relance seul avant d'être cru.
  Jamais `pkill -f` pour arrêter un serveur ou un émulateur : son numéro de processus.

## Compact instructions

Au résumé, garder : la dernière demande de l'utilisateur mot pour mot, la branche et ce qui est commité, poussé et déployé, les
fichiers modifiés, les décisions prises avec lui, ce qui reste à faire. Pas les sorties des tests ni le contenu des fichiers.

## Idées évoquées, pas encore demandées

Ligues hebdomadaires de discipline, radar des prop firms (délais de payout,
codes promo), salle de marché en direct, badge « Vérifié », revues annotées,
messages privés, débriefs vocaux ; côté outil : probabilité de réussite d'un
challenge (Monte Carlo), rentabilité par firme, gardien des règles, planificateur
de payouts, détecteur de tilt, dossier fiscal annuel.
