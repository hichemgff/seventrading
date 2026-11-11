---
paths:
  - "outils/communaute/{plein,messages,marche}.*"
  - "outils/tests/cmplein.mjs"
  - "outils/tests/cmmsg.mjs"
  - "outils/tests/regles/messages.mjs"
---
# La Communauté en plein écran, ses messages et son marché

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### La Communauté en plein écran, ses messages et son marché (`outils/communaute/plein.*`, `messages.*`, `marche.*`)

Demande de l'utilisateur, 19 octobre 2026 : « mets-moi la section communauté en plein écran comme t'as fait sur le Mode Trading
et améliore la communauté pour que ce soit un vrai réseau social de trading ultime ; quelque chose d'exceptionnel, avec un effet
wow ». Déployé directement (sans aperçu). Rien n'a changé dans les rubriques elles-mêmes : la coque les entoure.
- **Le plein écran** (`plein.js` / `plein.css`, préfixe `cmx`, état `CMX`) : dans le nouveau design, la vue `commu` prend tout
  l'écran (`html.cmx`, `cmxSuivre` → `cmxEntrer` / `cmxSortir`, posé après chaque `switchView` et quand une classe de `<html>`
  change) : la barre du haut de l'app, la bande défilante et le menu s'effacent. **Sa barre** `#cmx-barre` (le verre de la barre
  d'outils de macOS 26, collée en haut, un filet une fois la page défilée `cmx-defile`) : à gauche le taureau, « Communauté » et
  ce qui se passe (`cmxSousMaj` : « En direct · 12 traders aujourd'hui », un point gris fixe ; un clic remonte en haut) ; au
  milieu **les rubriques** (la piste `#cm-tabs`, déplacée là le temps du plein écran, `cmxPlacer` / `CMX.place`, rendue à sa
  place en sortant ; leurs libellés partent sous 1 560 px — 1 300 avant la septième rubrique, « La salle », le 6 novembre 2026,
  note `communaute-traders` : elles chevauchaient le titre à 1 440 px —, le symbole reste ; **depuis le 11 novembre 2026, son nom court s'écrit sous le symbole** — Fil, Salle, Explorer, Pass, Podium, Comparer, Profil —, comme la barre d'onglets du téléphone : demande de l'utilisateur, capture des symboles seuls à l'appui, « mets les noms ici » ; `plein.css`, 46 px de haut, 10 px sous 1 240 px ; la pastille sur le coin du symbole ; même jour, « c'est trop arrondi » : sur deux lignes, la piste et le pouce quittent la pilule pour les coins des sélecteurs segmentés de macOS, 13 px dehors et 11 px dedans, puis « un peu plus arrondi sur les extrémités » : 20 px et 18 px — au-delà de 1 560 px, sur une ligne, la pilule reste) ; à droite la bascule Scalping · Swing (`#jdm`, déplacée aussi), **la recherche** (`/` ; le panneau `#cmx-pan`
  sous son bouton, la recherche des traders `#sf-q` dedans et les hashtags du moment, `cmxRechPlus`), **l'Activité** (le cœur),
  **les messages** (l'avion), **« Publier »** (capsule teintée d'or, la seule action principale : le Fil, le compositeur déplié qui
  prend la main, `cmxPublier`), le plein écran du navigateur (`cmxPleinEcran`) et **Quitter** (× ; Échap). Les pastilles des
  nouveautés au rouge des badges d'Apple (`cmxBadges` : `notifNonLues`, `cmmNonLus`). **Au téléphone** (900 px et moins,
  `cmxTel`) : les rubriques dans **la barre d'onglets flottante d'iOS 26** en bas (`#cmx-onglets`, une capsule de verre qui se
  fait petite quand on descend, `cmx-mini`, et revient quand on remonte). Depuis le 7 novembre 2026 (captures du Minotor Pass au
  téléphone, note `communaute-pass-6`) : **le bas de l'écran s'efface sous elle** (`#cmx-fondu`, le bord de défilement d'iOS 26 : plus
  rien de lisible à moitié dessous), son verre plus dense, **les sept noms entiers** (10 px ; 9,5 px et la capsule plus près des bords à
  374 px et moins — « Comparer » était « Comp… ») et **le pouce de la rubrique qui suit la capsule** quand elle change de taille
  (`cmxPilSuivre` ; petite, il restait sous la rubrique voisine). **Le pupitre** `#cm-seuil` ne reste qu'au Fil (sans
  son titre : la barre le dit) ; chaque rubrique garde sa place dans la page (`CMX.scroll`) et toucher la rubrique choisie
  remonte en haut (comme sur iPhone). **L'entrée** : depuis le menu, l'app s'ouvre comme sur iPhone (une View Transition qui
  part de l'entrée du menu, `cmxVT('ouvre')` : un rectangle arrondi qui grandit jusqu'à l'écran ; si le navigateur n'a pas
  photographié l'écran de départ au bout de 700 ms — un appareil lent, le rendu logiciel des tests au téléphone, où il prenait
  4 s —, la transition est sautée, `skipTransition` : on n'attend jamais l'animation) ; **la sortie** (Quitter ou Échap,
  `cmxQuitter`) ramène la vue d'avant (`CMX.avant`) et se referme vers l'entrée du menu, le focus y revient une fois la vue
  changée. **Échap**
  (`cmxClavier`, écouté en capture sur `window`) : un panneau de la barre se ferme ; sinon, rien d'autre d'ouvert (publication
  en grand, feuille, menu, story, liste, fenêtre de l'app, `cmxCouvert`) et pas dans un champ : une conversation se referme, puis
  la rubrique d'avant revient (`cmmEchap`), puis la Communauté se referme. Pas de plein écran pendant la visite guidée ni
  l'onboarding, ni dans l'ancien thème. **Toute la largeur de l'écran** (demande de l'utilisateur, 29 octobre 2026, capture à
  l'appui : « il faut que ça prenne l'ensemble de la page, les bandes noires à droite et à gauche ne servent à rien ») :
  `#view-commu>.container` perd ses 1 400 px (`plein.css`, marges de 16 à 36 px, `clamp(16px,1.7vw,36px)`) ; sur un grand écran le
  Fil passe en trois colonnes (voir « Le Fil » dans `communaute-2`), les autres rubriques s'étirent. Le rail du Fil (ou chacune de
  ses deux colonnes) se colle sous la barre (`cmRailCaler` enveloppé : la hauteur de `#cmx-barre` + 16 px) ; les bulles des
  notifications arrivent sous elle (`ntfBanc` enveloppé). Mouvement réduit : rien ne bouge (ni View Transition, ni arrivée).
- **L'Activité** (le cœur de la barre, `cmxActivite`, comme sur Instagram) : les demandes d'abonnement à traiter (Accepter ·
  Refuser), puis les likes, les commentaires et les nouveaux abonnés (« Suivre en retour »), rangés **Nouveau · Aujourd'hui ·
  Cette semaine · Plus tôt**, la vignette de la publication à droite (son image, sinon la courbe de sa séance, sinon le symbole de
  ce qu'elle est) ; un clic l'ouvre en grand (ou le profil). Les mêmes données que la cloche de l'app (`users/{uid}.notifs`) :
  ouvrir l'Activité, c'est avoir vu ce qu'elle montre (`cmxActOuvrir` : sa pastille s'éteint, les bulles se rangent). Les annonces
  économiques, les débriefs et les comptes restent à la cloche : ici, la vie sociale. **Depuis le 31 octobre 2026** (bug : sa
  pastille comptait les notifications de la cloche qu'elle ne montre pas, et l'ouvrir les marquait lues) : sa pastille ne compte
  que la vie sociale et les demandes (`cmxActNonLues`) ; l'ouvrir pose son propre seuil (`notifs.vuAct`, `cmxActVu`) — les
  annonces, les comptes et les débriefs gardent leur pastille dans la cloche — ; ce qui arrive pendant qu'elle est ouverte est vu à
  sa fermeture (`cmxActFermer`, `CMX.actTs`) ; elle ne se redessine que si elle change et garde la ligne du focus (le clavier, un
  lecteur d'écran) ; aucune bulle tant qu'un panneau de la barre est ouvert (`CMX.ouvert`). Relu le même jour : l'Activité quittée
  pour la recherche (sans la fermer d'abord) compte aussi comme vue ; l'extrait d'un like ou d'un commentaire rangé avant le
  correctif se lit sans son enveloppe (`cmxActEx`). Test : `notifs.mjs`.
- **Les messages privés** (`messages.js` / `messages.css`, préfixe `cmm`, état `CMM`), comme ceux d'Instagram et d'iMessage — la
  rubrique `messages` (`soc.onglet`, pas d'onglet dans la piste : on y entre par l'avion de la barre, « Message » d'un profil ou
  la bulle d'un message reçu) :
  - **la boîte** (`cmmBoiteRendre`) : **Principal · Demandes** en sélecteur segmenté (une conversation acceptée, ou avec un
    trader qu'on suit, est dans Principal ; sinon c'est une demande), la recherche, une ligne par conversation (la photo — l'anneau
    rouge s'il est en direct —, le nom, le dernier message et son heure, le point rouge des badges d'un non-lu), « Nouveau message » ;
  - **une conversation** (`cmmFilRendre`) : les bulles d'iMessage (les miennes à droite), les jours et les heures **de Paris**
    (`cmmHM`), « Vu » (pas pour une demande pas encore acceptée), « écrit… » (`ecrit.<uid>`, six secondes), **le like d'un
    message d'un double-clic** (le cœur blanc sur sa bulle), retirer son message (`cmmRetirer`), une publication envoyée en carte
    (un clic l'ouvre en grand), le brouillon gardé par conversation, Entrée envoie (Maj + Entrée : une ligne ; au doigt, Entrée fait une ligne et le bouton
    envoie), un message qui n'est
    pas parti le dit et se renvoie (`cmmReessayer`) ;
  - **l'envoi, à toute épreuve** (bug du 19 octobre 2026, capture de l'utilisateur : « je vois pas le message envoyé » — la
    conversation dans la boîte, « Toi : Ce premier message est … », le fil vide ; reproduit avec le vrai SDK et les règles dans
    l'émulateur, `regles/messages.mjs`) :
    - **le premier message** crée la conversation (`cmmEcrireConv`) : tant que Firestore ne l'a pas confirmée (`CMM.creation[cid]`),
      personne n'écoute ses messages — la règle de lecture relit la conversation chez Firestore, et l'écoute partait sur l'écho
      local de la conversation (`cmmRecevoir`), avant elle : refusée pour de bon (`permission-denied`), le fil disait « ne se lisent
      pas » ; l'écoute part une fois la conversation confirmée (`cmmEnvoyer`) ;
    - **la file d'attente** (`CMM.pend`) : un message parti d'ici y reste tant que Firestore ne l'a pas confirmé (l'écoute le montre
      déjà, sans doublon, « Envoi… ») ; refusé, il revient **« Non envoyé · Réessayer »** et sa bulle dit pourquoi (`cmmRaison` :
      « Firestore a refusé ce message. Une règle publiée il y a peu met quelques minutes à s'appliquer… ») — avant, l'écho local
      le sortait de la file, puis Firestore le retirait de l'écoute : il disparaissait sans un mot ;
    - **un message perdu** (`cmmPerdu`) : ton dernier message que la boîte annonce (`dernier`) mais que Firestore n'a pas (refusé
      avant le correctif, ou parti d'un appareil fermé trop tôt) revient **« Pas arrivé · Renvoyer »** (`cmmRenvoyer` : tel quel,
      ou son début dans le champ s'il était coupé à 140 caractères) — seulement d'après une réponse de Firestore lui-même
      (`CMM.mServ`, pas le cache), et seulement s'il manque depuis 6 s (`CMM_PERDU_MS` : un autre appareil du même trader reçoit
      la conversation un instant avant le message) ; retirer son dernier message écrit la boîte d'abord (`dernier.r`), puis le
      retire (`CMM.retires`) : jamais « Pas arrivé » ;
    - **l'écoute des conversations** (la boîte, la pastille, les bulles d'un message : `cmmDemarrer`) qui tombe sur une erreur
      passagère repart seule (31 octobre 2026 : `cmmErreur`, 5 s, 15 s, 30 s, puis chaque minute, `CMM.essais`, `CMM.tR`, et
      dès l'événement `online`) — avant, seulement en revenant dans la Communauté ; sans la règle (refus), rien ne repart. Le
      nombre d'essais n'est remis à zéro que par une écoute qui reçoit ou la déconnexion (`cmmArreter`, par où passe chaque nouvel
      essai, le remettait à zéro : le délai restait de 5 s). Test : `notifs.mjs` ;
    - **l'écoute qui échoue repart d'elle-même** (`cmmEcouteEchec`, `CMM_RELANCES` : 0,7 s, 1,8 s, 4,5 s, 10 s, 25 s ; une
      génération `CMM.mGen` écarte les réponses d'une écoute d'avant) : rien pendant la première relance, « Nouvel essai en
      cours… » ensuite, puis **un bandeau sous le fil** (`cmmAlerteHTML`, `.cmm-alerte` : « Ces messages ne se lisent pas pour
      l'instant » ou « Les messages ne se chargent pas », **Réessayer** `cmmRelancer`) — les messages déjà là, le début de la
      conversation et le champ restent (avant, la page « ne se lisent pas » remplaçait tout) ;
    - une règle Firestore publiée met **jusqu'à quelques minutes à s'appliquer partout** (davantage pour les écoutes déjà
      ouvertes) : juste après une publication, une requête peut passer et la suivante être refusée ;
  - **une demande** : « X veut t'envoyer un message », Bloquer (rouge) · Supprimer · **Accepter** (or) ; un trader bloqué ne
    peut plus écrire (la règle le refuse aussi), Débloquer ;
  - **envoyer une publication** (l'avion d'une publication du Fil, `cmmPartager`) : une feuille, « À : » et la recherche, un ou
    plusieurs traders cochés, un message facultatif, « Envoyer » ; « Partager ailleurs » garde l'ancien partage ;
  - **l'écoute en direct** (`cmmDemarrer` à la connexion, `onSnapshot` sur `where('membres','array-contains', moi)` ; la
    conversation ouverte sur ses 60 derniers messages, « Voir les messages plus anciens ») : la pastille de l'avion et de l'entrée
    Communauté du menu, **la bulle d'un message reçu** ailleurs dans l'app (celle des notifications : la photo du trader, son nom,
    le message ; un clic ouvre la conversation, `notifAller('message', cid)`). Sans `onSnapshot`, un relevé toutes les 30 s (8 s
    pour la conversation ouverte). Données et règle : voir les collections et « Règle Firestore des messages privés ».
- **Le réseau de trading** (`marche.js` / `marche.css`, préfixe `cmk`, état `CMK`) — ce qui en fait un réseau de traders :
  - **« Le marché »** dans le rail du Fil (`cmkRailHTML`, posé par `sfRailHTML` enveloppé) : NQ, ES, Dow, Russell, VIX, dollar,
    10 ans, or, pétrole, bitcoin (`CMK_COTES`) — le cours, la séance en petite courbe, la variation dans une pastille pleine
    (verte en hausse, rouge en baisse ; **la volatilité et le taux à 10 ans en gris** : leur hausse n'est ni un gain ni une perte,
    `CMK_NEUTRES`) ; six puis « Voir les 4 autres » ; les cotes différées de `api/marche?q=cotes`, celles du Mode Trading quand
    elles sont plus fraîches ; « Lu à 14:32 » (heure de Paris ; plus de « Différé », 29 octobre 2026). **Au téléphone** (conteneur du Fil sous 870 px), une
    bande qui défile en tête du Fil (`cmkBandeHTML`) ;
  - **« Aujourd'hui »** : les annonces américaines fortes du jour (l'agenda, `cmkAnnonces` ; sinon celles du prochain jour de
    bourse), l'heure de Paris et le compte à rebours en orange, **« Commenter »** qui joint l'annonce au compositeur (bug du 11 novembre 2026, capture de l'utilisateur : « dans 54 h 59 » passait sur le titre — la colonne de l'heure faisait 62 px ; elle prend désormais la largeur de son texte, 62 px au moins ; `cmplein.mjs` le vérifie avec « dans 154 h 59 ») ;
  - **« Tendances »** : les $cashtags et les #hashtags des sept derniers jours et leur nombre de publications (`cmkTendances`) ;
  - **les $cashtags** dans les textes (`$NQ`, `$ES`, `$NVDA`… ; un micro se range sous son contrat, `CMK_CASH` : `$MNQ` → `$NQ`) :
    des liens (`.cmk-cash`, `sfTexteHTML` enveloppé) qui filtrent le Fil (`sf.tag = '$nq'`, `sfFiltrer` enveloppé) et ouvrent
    **sa carte** en tête (`cmkTeteHTML`) : le cours et sa séance, **les traders qui l'ont tradé aujourd'hui** (seulement ceux qui
    apparaissent dans Comparer, `socSourcesCmp` ; le contrat deviné au prix pour un ancien partage), **longs et shorts en gris**
    (une direction n'est ni un gain ni une perte), ses publications, « Publier sur $NQ » (le compositeur, le cashtag écrit) ;
  - **les nouvelles publications en direct** (`cmkEcouter` : `onSnapshot` sur les cinq dernières, `orderBy('cree','desc')`,
    `limit(5)` ; il remplace la relecture de chaque minute, `sfSurveiller` saute, et se tait en quittant la Communauté) : la
    pastille « 3 nouvelles publications » et les photos de leurs auteurs ; un clic les pose en tête du Fil, sans recharger.
  - Jamais un conseil d'achat ou de vente. Le symbole des tags (`cmTagLib` de `fil.js` : `$NQ` en majuscules, `#tag`).
- **Le mode clair** : la coque et ses panneaux suivent (`clair.css` : la variation en vert ou rouge foncés d'Apple au chiffre blanc,
  la neutre sur le gris 5, les longs / shorts, les pastilles).
- **À valider avec l'utilisateur** : l'entrée « comme une app » (la View Transition depuis le menu) ; « Publier » dans la barre ;
  le pupitre seulement au Fil ; Principal · Demandes (une demande = un trader qu'on ne suit pas), « Vu » caché tant qu'une demande
  n'est pas acceptée ; la volatilité et le taux à 10 ans en gris ; six marchés puis « Voir les 4 autres » ; les traders d'un
  $cashtag lus dans Comparer seulement ; cinq publications écoutées en direct.
- Tests : `cmplein.mjs` (le plein écran et le réseau de trading), `cmmsg.mjs` (les messages) — 1440 900 et 390 844 ; le Firestore
  simulé de `sfmock.mjs` (`communaute(p, {dm:true})` : les conversations, `onSnapshot`, `dmKo` pour la règle absente ; comme le
  vrai SDK, `dmCourse` (ms) — la conversation créée se voit tout de suite, Firestore la confirme plus tard, une écoute de ses
  messages partie avant est refusée —, `dmRefusMsg` (avec `window.__dmRefusMsg`) — un message se montre puis disparaît, refusé —
  et `dmLectureKo` (avec `window.__dmLectureKo`) — la lecture des messages refusée ; section 9 de `cmmsg.mjs`, les envois
  difficiles) ; **le vrai SDK** : `regles/messages.mjs` (la page de Minotor, le SDK Firebase 10.12.0 de la production et
  `regles/firestore.rules` dans l'émulateur ; `JD_FIREBASE` = le dossier du paquet npm firebase, installé hors du dépôt ; côté
  Node, l'API REST de l'émulateur ; `LAT=150` ajoute la latence d'un vrai réseau, appliquée par Chromium) ;
  `marcheSimule(p, {agenda})` : les cours et deux annonces fortes) ; `apple.mjs` / `vert.mjs` ont les états « commu messages »,
  « commu conversation », « commu activité », « commu recherche », « commu cashtag ».
