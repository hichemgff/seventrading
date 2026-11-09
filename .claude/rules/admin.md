---
paths:
  - "outils/admin/**"
  - "api/membre.js"
  - "outils/tests/admin.mjs"
  - "outils/tests/membreapi.mjs"
  - "outils/tests/admintout.mjs"
  - "outils/communaute/pass-admin-tout.*"
---
# L'admin, la modération des membres

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Règle Firestore de la suspension d'un membre (à publier dans la console, 25 octobre 2026)

Sans elle, « Suspendre » et « Supprimer » le disent dans leur feuille (« Firestore refuse : la règle « suspensions » n'est pas encore
publiée ») et rien ne change. **Publier le fichier complet** `outils/tests/regles/firestore.rules` (à copier tel quel) : en plus de la
fonction et du `match` ci-dessous, il ajoute `!suspendu()` à `users/{uid}` (le membre lui-même), à l'écriture de `public` et de
`prive`, à la création des publications, des commentaires, des images, des mentions, du direct, des conversations et des messages ; et
il laisse les admins effacer `prive`, `direct`, `presence`, `monde` et `defis` d'un membre. Passé dans l'émulateur de Google par
`complet.mjs` (131 scénarios : les 50 des conversations, 18 sur les mentions et le Pass publié, 35 sur la suspension, 28 sur les
règles d'avant).

```
function suspendu() {
  return exists(/databases/$(database)/documents/suspensions/$(request.auth.uid))
    && (get(/databases/$(database)/documents/suspensions/$(request.auth.uid)).data.get('fin', 0) == 0
      || get(/databases/$(database)/documents/suspensions/$(request.auth.uid)).data.get('fin', 0) > request.time.toMillis());
}
match /suspensions/{uid} {
  allow read: if connecte() && (request.auth.uid == uid || admin());
  allow create, update: if admin()
    && request.resource.data.keys().hasOnly(['etat','le','par','raison','fin','email','pseudo','prive'])
    && request.resource.data.etat in ['suspendu','supprime']
    && request.resource.data.get('raison', '') is string && request.resource.data.get('raison', '').size() <= 300;
  allow delete: if admin();
}
// et dans match /users/{uid} :
//   allow read, write: if connecte() && ((request.auth.uid == uid && !suspendu()) || admin());
```


## L'admin (menu Admin, réservé aux deux créateurs)

Six onglets : **Vue d'ensemble**, **Membres** (`renderAdmin`, le dossier d'un membre), **Usage** (ce que les membres
utilisent vraiment), **Prop firms** (stats calculées sur les comptes des membres, `admStatsFirmes`, et publication anonyme
dans `firmes/_stats` au-delà d'un seuil d'évaluations terminées → bloc « Chez les membres Minotor » des guides),
**Communauté** (engagement, signalements, posts) et **Comparateur** (à surveiller, éditeur des firmes, intérêt, journal).

**Réorganisé** (demande de l'utilisateur, 15 octobre 2026 : « le réorganiser, le rendre plus utile, ergonomique et
compréhensif, et rajouter des infos qu'on ne voit pas ») — chaque chiffre dit comment il est compté (bulle `data-tip` sur son
libellé, symbole d'information gris `.adm-hm-i` ; `admAideHTML` à côté d'un titre de plaque), chaque bloc dit ce qu'il faut en
retenir (`.adm-box-p`), un nom mène toujours au dossier (`admVoirMembre`) :
- **Vue d'ensemble** (`admPilotage`), rangée par thèmes (`admGroupe` : un titre de 22 px et sa phrase) : le pupitre (Membres,
  Actifs, **Séances saisies**, Payouts déclarés de la période, chaque écart comparé à la période d'avant — en nombre quand il n'y
  avait rien avant, `admEcart`) ; **Aujourd'hui** : « Depuis minuit » (huit cases comparées à hier : membres venus, ouvertures de
  Minotor, inscriptions, séances saisies, comptes ouverts, payouts déclarés, posts, équations posées ; le dernier arrivé et son
  heure, `vuTs`) et **À traiter** (`admATraiter`, plus « document approche 1 Mo ») ; **La croissance** : « Jusqu'où vont les
  membres » (six étapes **cumulées**, `ADM_ETAPES` / `admEtape` : chaque étape suppose les précédentes, « au total » compte ceux qui
  en ont sauté une ; l'étape avant laquelle on perd le plus de monde en orange ; **un clic = les membres arrêtés juste avant**,
  `admVoirEtape` → filtre `etapeN` des Membres, pastille « Arrêtés avant « … » » qui se retire d'un clic) et « Reviennent-ils ? »
  (`admRetentionHTML` : revenus dans la semaine, encore là après un mois, jours de visite par membre actif ; le tableau des
  semaines d'inscription S0 → S7 en gris pleins, plus clairs quand la part est grande) ; **L'activité** : les membres venus chaque
  jour (moyenne, semaine, 30 jours, jours par membre actif), inscriptions et **séances saisies par semaine**, comptes ouverts par
  mois ; **L'argent des membres** : payouts au-dessus et achats en dessous de zéro, mois par mois (`admDiv` : la même échelle,
  chaque moitié à la place de son plus grand mois), et quatre chiffres (payouts, achats, net sur 12 mois, net depuis le début
  avec gagnants et perdants) ; **Ce qui se passe** (18 événements sur deux colonnes, l'onboarding terminé compris) ; **Les
  classements** (meilleurs payouts, ceux qui saisissent le plus, les plus présents, les firmes les plus suivies). Les exports CSV
  vivent dans leur onglet (Membres, Prop firms, Comparateur).
- **Membres** : colonne **Séance** (sa dernière séance saisie, `adminSeanceHTML` : blanc sous 4 jours, orange au-delà de 21) à
  la place des Espaces, tri par dernière séance, filtres « Onboarding en cours » et « Avec un payout » ; l'export CSV dit aussi
  les séances, la dernière, les trades, les fonctions, l'étape du parcours et la taille du document. **Le dossier**
  (`admDossier` + `admDossierPlus` + `admDossierDonnees`) : « Copier l'e-mail » dans le pupitre ; **son parcours** (inscrit,
  onboarding — terminé, ou l'étape où il s'est arrêté —, premier compte, première et dernière séance, visite guidée, dernière
  visite et son heure ; Before 30 s'il en a un) ; **ce qu'il utilise** (les 18 fonctions `ADM_FX`, chacune avec son nombre et sa
  dernière fois) ; **sa présence** sur 13 semaines (une case par jour : visite, séance saisie ; aujourd'hui cerclé) ; **son profil
  de trader** (les réponses de l'onboarding : expérience, styles, marchés, plateformes, firmes ; fuseau ; Communauté, abonnés et
  abonnements, posts) ; **son argent mois par mois** (`admDiv`) ; puis ses comptes et ses dépenses, et **ses données** (taille du
  document sur 1 Mo et la part des carnets, version d'écriture `_v`, e-mail et identifiant à copier).
- **Usage** (`admUsage`, nouvel onglet, pastille = documents qui approchent 1 Mo) : **les pages les plus ouvertes** (30 jours, la
  part des visites ; celles qu'on n'ouvre jamais), **les fonctions qu'ils utilisent** (`ADM_FX` lues par `admLecture` dans chaque
  document, mémorisé par document : membres qui s'en servent et %, ces 30 jours quand la date est connue, en moyenne), **qui sont
  les membres** (les réponses de l'onboarding, `setup`), **leur arrivée** (onboarding terminé / en cours / pas commencé, la moitié le
  termine en N jours, où ils s'arrêtent ; la visite guidée ; fonctions par membre), **appareils et heures**, **la santé des
  données** (`ADM_LIM` = 1 Mio : le plus gros document, la médiane, au-delà de 70 % (orange) et de 90 % (rouge), les plus lourds et la part de
  leurs carnets). Pièces : `admBarListe` (liste groupée d'iOS à barres pleines, `vw` = largeur des valeurs pour que les barres s'alignent),
  `admKv` (liste des Réglages d'iOS).
- **Prop firms** : **le coût d'un financé** (dépenses ÷ évaluations passées : dans le pupitre, en colonne, en tri, dans le CSV) ;
  le détail d'une firme montre aussi les membres qui y tradent (pastilles → dossier).
- **Communauté** : les signalements d'abord, puis **l'engagement** (likes et commentaires par post, posts avec une séance ou
  une image, sans réaction, membres avec un pseudo), **les posts qui marchent** (likes + 2 × commentaires, `admLikes`) et **les plus suivis**
  (`admAbonnes` : les profils publics qui les suivent).
- **Comparateur** (`cpfAdmListe`) : à surveiller d'abord (fiches à revérifier, promos qui finissent, `admSanteComparateur`), puis
  « Les firmes du comparateur » (les outils et la liste réunis ; « 6 formules » et dessous « 20 tailles », `cpfFormulesNb` ; la
  dernière colonne à 100 px dans `responsive.css` — en `auto`, celle de l'en-tête, vide, valait 0 et décalait les titres), puis **de la visite au site d'une firme**
  (`admComparateurInteret` : visites → guides → codes → sites et le taux de chaque étape, puis firme par firme avec « clic /
  guide » ; l'export des clics et des visites) et le journal.

- Sources : `outils/admin/pilotage.js` et `pilotage.css`, injectés avec le
  comparateur par `python3 outils/comparateur/injecte.py`.
- **Centre de pilotage** : en-tête « Centre de pilotage » (grand titre de 32 px) avec l'état des données
  (`#adm-etat`, `admEtatMaj` : heure de lecture en gris, « Actualiser » en capsule de verre) et les onglets `.adm-nav`
  (sélecteur segmenté d'Apple, symboles `ADM_NAV_SF` posés par `admNavIcones`) avec pastilles (`admNbMaj` : total à traiter,
  grises, rouges — le badge d'Apple — pour un signalement ou une règle Firestore manquante ; membres à relancer, promos /
  fiches ; Usage = documents qui approchent 1 Mo) ; au téléphone, le symbole seul sauf l'onglet ouvert, que le rail ramène au
  milieu (`admNavCentrer`). La période de la vue d'ensemble : 7 / 30 / 90 jours (`adm.per`), comparée à la précédente.
  **À traiter** (`admATraiter`) : signalements, promos qui finissent sous 7 j, nouveaux inscrits sans compte, membres qui ne
  reviennent plus, documents qui approchent 1 Mo, fiches à revérifier, comptes sans e-mail, règles Firestore manquantes —
  chacun avec son bouton d'action. **Membres** : dernière visite (en blanc si récente, en orange au-delà de 14 j) et présence
  sur 30 jours (`adminPresenceHTML`, une case grise pleine par jour de visite), tri par dernière visite par défaut, compteurs
  sur les filtres. Test : `admin.mjs`.
- **Au style d'Apple, comme le reste du site** (choix de l'utilisateur, 15 octobre 2026 : « il faut le même design que le
  reste du site » ; la salle de contrôle noir et or d'avant — grille en perspective, faisceau, néon, « En direct », défilé,
  équerres et titres dorés, trait d'or, clignotements — est retirée : ne pas y revenir). Chaque onglet ouvre sur **le pupitre**
  (`admHero` : le verre sombre du site, **le mot géant de la page** — Pilotage, Membres, Firmes, Communauté, Comparateur, Dossier —,
  le seul, immobile, à la taille de sa longueur `--n` ; le titre et sa phrase grise ; quatre chiffres à filets : tuile grise au
  symbole blanc `.adm-ki`, chiffre blanc — vert pour un gain, rouge pour une perte, `t` —, l'écart en capsule grise `.adm-ec` dont
  seul le texte dit le sens — `up` vert, `dn` rouge, `att` orange pour ce qui attend (**jamais la classe `.or`**, prise par une règle
  globale qui force l'or) —, une petite courbe pleine `admSpark` façon Bourse, une piste `apProg` ou l'anneau d'Activité
  `apAnneau`) : vue d'ensemble, `admHeroMembres`, `admHeroFirmes`, `admHeroCommu`, `admHeroComparateur` et **le dossier d'un
  membre** (`admDossier`). Les plaques : le verre du site, 24 px, sans liseré ni lueur, titrées d'une tuile grise au symbole
  blanc (`admBoxH`, `.adm-tu`) ; les symboles façon SF Symbols (`ADM_SF`, `admIco`, tracé au trait d'autrefois en secours).
  **Les listes groupées d'iOS** (remplissage gris, filets fins) : À traiter (le nombre en pastille — rouge pour ce qui est
  urgent, orange pour ce qui attend —, le bouton de verre à droite), le pipeline (étape dans un disque gris, piste grise
  `apProg`), les classements (rang dans un disque gris), les fiches à revérifier, le journal, la liste des firmes du
  comparateur ; les membres et les prop firms en lignes de la liste de macOS (rangées serrées par requête de conteneur `adml`,
  `admsec`). **Les graphiques pleins** (`admBarres`, ton `t` : gris pour un nombre, vert les payouts, rouge les achats ; au
  survol, les autres barres passent à leur teinte pleine plus sombre ; un mois sur trois légendé) ; l'activité en trait plein
  gris (`admAire`), le point de fin cerclé de sombre. Filtres des membres en pastilles d'Apple, tris et périodes en
  sélecteurs segmentés, « Supprimer » en capsule teintée de rouge, l'or pour la seule action principale ; « Signalé » dans la
  pastille rouge des badges ; un code promo dans la liste des firmes en capsule grise (l'or reste au comparateur). Le
  « tout est à jour » : le rond plein des Rappels. Dossier : challenges et financés **repliés par défaut** (`adminPlis`, une
  plaque de verre par phase, actifs / passés / cramés en capsules grises — passés en vert, cramés en rouge, à zéro en gris `z`),
  dépenses limitées aux 8 dernières (`adminDepTout`). L'effet d'apparition au défilement (`jd-rv`) est coupé dans l'admin ;
  une carte de compte incomplète se dessine sur une copie normalisée. `admin.mjs` contrôle le style à chaque onglet (plus
  d'or hors de l'action principale et des codes promo, aucune animation en boucle, aucun dégradé d'or, rien hors de l'écran)
  et `apple.mjs` passe aussi l'admin (seul le mot géant du pupitre reste, comme sur les autres pages).
- Suivi : `presence/{uid}` (`creeLe`, `vuLe`, `vuTs`, `jours`, écrit une fois par jour par `admSuivreConnexion`) et
  `evenements/{AAAA-MM-JJ}` (compteurs anonymes, sans nom ni identifiant, jamais pour un admin ni pendant la lecture seule
  d'un compte : `vue`, `guide`, `code`, `site`, `cmp` du comparateur via `cpfCompter`, et depuis le 15 octobre 2026
  `sessions.n` — une ouverture de Minotor par chargement —, `appareil.tel|tab|ordi`, `heure.hHH` de Paris et `pages.<page>` —
  chaque page ouverte une fois par visite, `admCompterPage` appelé par `switchView`, Challenges / Financés / Live séparés, la
  fiche = `fiche` ; les écrans par-dessus la page (`mtOuvrir`, `eqOuvrir`, `mdOuvrir`, `openSettings`, `sjOuvrir`,
  `cpaOuvrir`, `cpbOuvrir`, `tuOuvrir`, `vcOuvrir`) sont enveloppés une fois par `admSuivreSession` ; les compteurs attendent 2,5 s dans une file et partent en une
  seule écriture, `admCompterTout` → `admCompterEnvoyer`, aussi dès que la page passe en arrière-plan ou se ferme). La règle
  `evenements` publiée suffit. Dans les tests, cette écriture arrive aussi dans le Firestore simulé dès qu'un membre (pas un
  admin) ouvre une page : un test qui lit ses écritures les filtre par chemin (`vocal.mjs` ne regarde que `vocaux/`).
- Règles Firestore (publiées avec le reste) :

```
match /presence/{uid} {
  allow write: if connecte() && request.auth.uid == uid;
  allow read: if admin();
}
match /evenements/{jour} {
  allow read: if admin();
  allow write: if connecte() && jour.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$');
}
```

### Suspendre ou supprimer un membre (`outils/admin/moderation.js` + `moderation.css`, préfixe `amo`, état `AMO`)

Demande de l'utilisateur, 25 octobre 2026 : « dans l'admin il faut donner la possibilité de supprimer des comptes ou de suspendre des
comptes » — les comptes **des membres** (retirer un compte de trading d'un membre existait déjà : « Supprimer ce compte » sur chaque
carte de son dossier). Injecté par `python3 outils/comparateur/injecte.py` juste après `pilotage.*`. **Jamais sur un admin ni sur
soi-même** (`amoCible`) : leur dossier n'a pas les boutons.
- **Le dossier d'un membre** (`admDossier` : `amoActionsHTML(u)` avant « Fermer le dossier ») : **« Suspendre »** (capsule de verre,
  le cadenas) et **« Supprimer »** (capsule teintée de rouge). Suspendu : une plaque sous le pupitre (`amoBandeauHTML` : « Suspendu
  depuis le … · jusqu'au … inclus » ou « sans limite, jusqu'à ce que tu le réactives » · par Hichem / Eyniss · retiré de la Communauté,
  sa raison entre guillemets), **« Modifier »** et **« Réactiver »** (capsule teintée d'or, `jdConfirmer`). Dans « Ses données »,
  la ligne **« Sa connexion »** (`amoConnexionLigne` : ouverte ou bloquée, sa dernière connexion, e-mail / Google — seulement quand
  la fonction Vercel est reliée).
- **La liste des membres** : la pastille « Suspendu » (texte orange sur gris, `adminLigneCompte` enveloppé), la puce de filtre
  **« Suspendus N »** (`adminFiltre === 'suspendus'`, `adminFiltrer` enveloppé ; seulement s'il y en a) ; sous la liste, la plaque
  repliée **« Membres supprimés »** (`amoSupprimesHTML` : l'e-mail, le pseudo, le jour, par qui ; « Retirer de la liste » →
  `amoLeverMarque`, `jdConfirmer` : la marque s'efface, il repart d'un espace vide s'il se reconnecte).
- **La feuille** (`#amo`, une feuille d'Apple : dialogue modal, focus gardé, Échap, ⌘ / Ctrl + Entrée valide ; au téléphone, elle
  monte du bas ; les raccourcis de l'app — `?`, ⌘K — attendent : `amoClavier` écoute `window` en capture, avant l'aide de `v3.js`) :
  - **Suspendre** (`amoSuspendre`) : combien de temps (sélecteur segmenté 7 jours · 30 jours · Sans limite, `AMO_DUREES` ; **Sans
    limite par défaut** ; une fin datée = la fin du jour de Paris, `amoFinJour`), sa raison (facultative, 300 caractères, compteur ;
    il la lit sur son écran), **« Retirer son profil de la Communauté »** (interrupteur d'iOS, allumé par défaut : `public/{uid}`,
    `partage/{uid}` et `direct/{uid}` effacés ; ils reviennent tout seuls à sa prochaine connexion après la levée), « Ce qui se passe »,
    puis « Suspendre Thomas » (capsule teintée de rouge) ;
  - **Modifier** (`amoModifier`) : la durée (« Garder la date » d'abord, puis 7 / 30 jours depuis aujourd'hui, Sans limite) et la
    raison ; la date de début et la Communauté ne bougent pas ;
  - **Supprimer** (`amoSupprimer`) : ce qui est effacé (son espace — comptes, séances, dépenses, payouts comptés —, sa place dans la
    Communauté, sa présence, **ses publications et leurs images** — interrupteur, allumé —, sa connexion si la fonction est reliée),
    ce qui reste (ses commentaires sous les publications des autres, ses messages privés chez ceux à qui il a écrit), et **« Pour
    confirmer, écris SUPPRIMER »** : « Supprimer définitivement » ne s'allume qu'avec le mot.
- **Ce qui est écrit** :
  - suspendre (`amoExecSuspendre`) : **`suspensions/{uid}`** = `{etat:'suspendu', le (ms), par (l'e-mail de l'admin), raison, fin (ms,
    0 = sans fin), email, pseudo, prive (retiré de la Communauté)}` ; refusé (règle pas publiée) : rien d'autre ne part, la feuille le
    dit et « Copier la règle » (`AMO_REGLE`) ; puis la Communauté et la connexion (si reliée) ; ce qui n'a pas suivi est dit
    (`jdAlerte`, une liste) ;
  - réactiver (`amoReactiver`) : `suspensions/{uid}` effacé (et la connexion rouverte) ;
  - supprimer (`amoExecSupprimer`) : **la marque d'abord** (`suspensions/{uid}` = `{etat:'supprime', …}` : un appareil du membre resté
    ouvert ne peut plus réécrire son document), puis `users/{uid}` (refusé : la marque est retirée, rien n'est effacé, la feuille le
    dit), puis `public`, `partage`, `prive`, `direct`, `monde`, `defis`, `presence`, ses publications (`where('uid','==',uid)`), leurs
    images (`postImg/{pid}` et `_2`… jusqu'à `ni`) et les signalements de ces publications, puis la connexion (si reliée). **La marque
    reste** (la plaque « Membres supprimés ») : s'il se reconnecte, il voit que son compte a été supprimé au lieu d'un espace vide.
- **Le membre suspendu** :
  - à la connexion, `enterApp` lit `suspensions/{uid}` **avant ses données** (`amoVerifier` ; jamais pour un admin ; une suspension
    finie ne compte plus) et, suspendu, ne charge rien : **l'écran** (`amoEcran`, `#amo-ecran`, z-index 6000, le reste de la page
    `inert`, `html.amo-bloque`) — le taureau, « Compte suspendu », « Ton compte est suspendu », depuis le … · jusqu'au … inclus (ou
    sans date de fin), **« Le mot de l'équipe Minotor »** (la raison), ses données gardées, « Si tu penses que c'est une erreur,
    contacte l'équipe Minotor », **« Se déconnecter »** (`amoSortir`) ; un compte supprimé : « Ton compte a été supprimé » ;
  - pendant la visite (`amoEcouter`, `onSnapshot` sur sa suspension, aussi au bout d'`enterApp`) : une suspension qui tombe ferme
    l'écran tout de suite (`amoBloquer` : `window.amoBloque`, `JD_SYNC.stop` ; `saveUserData` et `jdSauverChamps` n'écrivent plus
    rien) ; levée — ou sa fin passée (un minuteur quand elle finit sous 24 h) — la page se recharge (`window.amoSansRecharger` pour les
    tests) ;
  - une connexion bloquée par Firebase (`auth/user-disabled`) dit « Ce compte est suspendu… » sur l'écran d'accès.
- **La fonction Vercel `api/membre.js`, optionnelle** (la connexion Firebase du membre) : POST `{action:'etat'|'suspendre'|'reactiver'|
  'supprimer', uid}`, en-tête `Authorization: Bearer <jeton Firebase de l'admin>` (vérifié à la main : signature RS256 des clés de
  Google, projet, émetteur, dates, e-mail dans la liste des admins) ; le compte de service → un jeton d'accès OAuth → l'API
  d'administration de Firebase Authentication (`accounts:lookup`, `accounts:update` — `disableUser` et `validSince` : ses sessions
  coupées —, `accounts:delete`). Jamais sur un admin ni sur soi. Aucune dépendance (`fetch`, `crypto`). **Elle attend
  `FIREBASE_SERVICE_ACCOUNT`** dans les variables d'environnement du projet Vercel (le fichier JSON de la clé d'un compte de service,
  tel quel ou en base64 : Firebase → Paramètres du projet → Comptes de service → « Générer une nouvelle clé privée », puis un
  redéploiement) ; sans elle, elle répond `{pret:false}` et l'admin suspend et supprime **par Firestore seul** : la règle
  « suspensions » coupe l'accès à Minotor, la connexion Firebase reste (il ne voit que son écran) ; la feuille le dit (`amoPret`).
  La clé n'est jamais écrite dans une réponse ni dans un journal.
- **La règle Firestore** : voir « Règle Firestore de la suspension d'un membre ».
- Tests : `admmembres.mjs` (1440 900, 390 844, `JD_CLAIR=1`), `membreapi.mjs` (la fonction, sans réseau), `regles/complet.mjs`.
- **À valider avec l'utilisateur** : les durées (7 jours, 30 jours, sans limite — par défaut) ; la Communauté retirée par défaut ; la
  marque « supprimé » qui reste (et « Retirer de la liste ») ; les commentaires et les messages privés d'un membre supprimé qui restent ;
  aucune adresse de contact sur l'écran du membre (« contacte l'équipe Minotor »).

## Les deux admins ont accès à tout (`outils/admin/tout.js`, préfixe `adt` ; `outils/communaute/pass-admin-tout.*`, préfixe `pat` ; 8 novembre 2026)

Demande de l'utilisateur : « Fais en sorte que hichemgff@gmail.com & eynissbouzned@gmail.com aient accès à tout, comme ça on peut tout
tester ; on est les admins, donc débloque-nous tout ce qu'il y a à débloquer. » **Pour ces deux comptes seulement** ; tout autre membre ne
voit aucune différence. **`ADMIN_EMAILS` et les règles Firestore ne changent pas** (les outils d'admin restent sur l'adresse exacte, que
`admin()` des règles vérifie).
- **Qui** (`adtAdmin(email?)`, sans argument : `currentUser.email`, le `let` d'`index.html`) : `ADT_COMPTES = ['hichemgff@gmail.com',
  'eynissbouzned@gmail.com']`, l'adresse lue par `adtCanon` (minuscules, sans espaces ; une adresse Gmail sans ses points ni sa
  « +étiquette », comme `psaCompte` de la réserve des créateurs) — `eyniss.bouzned@gmail.com` et `eynissbouzned@gmail.com` sont la même
  boîte. La fonction existe dès le début du script (déclarée) ; ses variables, seulement quand `tout.js` a tourné (d'ici là, personne).
- **L'Empire** (fermé pour tous, `EMP_DISPO` reste `false`, note `empire`) — **masqué pour eux aussi depuis le 9 novembre 2026** (« empire
  masque-le même pour les admins ») : `ADT_EMPIRE = false` ; à `true`, `empDispo` enveloppé redevient vrai pour eux, quel que soit
  l'interrupteur ou `window.JD_EMPIRE` des tests : le menu sans la capsule « Bientôt », ⌘K, G puis E, `#empire`, la bascule
  Scalping · Swing, le monde en 3D. `appliquerAccesAdmin` (appelé par `enterApp`) est enveloppé pour rappeler `ebtMaj` (`adtMaj`).
- **Le monde en 3D** : ce que le parcours débloque — les personnages `MD_SKINS`, les montures et chars `MDVH_CAT`, les décors
  `MDD_CAT`, les quartiers `MDD_QUARTIERS` — a son prédicat `ok(F)` enveloppé une fois (vrai pour eux). Rien d'autre n'est écrit (un
  personnage porté, un décor acheté avec l'or du monde se gardent comme d'habitude) ; la page de l'Empire montre aussi leurs personnages
  débloqués.
- **La synchro Tradovate** : `tvxAutorise` de `sync.js` = Hichem (`TVX_EMAILS`) **ou** `adtAdmin` ; le panneau de Mon profil sans
  l'extension aussi (`adtAdmin` à côté d'`adminAutorise`). Tout ce qu'elle nourrit suit (séances vérifiées, direct, horloge, payout
  détecté, nouveau compte, « Séances vérifiées » de la carte du Pass). Les tests qui vérifiaient « l'autre admin : rien » prennent une
  adresse voisine hors de Gmail (`eyniss.bouzned@outlook.fr`) ; `tvsync.mjs` vérifie qu'Eyniss l'a (ses deux écritures).
- **Le Minotor Pass entier, sans rien écrire** (`pass-admin-tout.js`, injecté après les autres modules du Pass ; voir la note
  `communaute-pass-cosmetiques`, « Les admins ») : un déblocage **virtuel**, calculé à l'affichage, jamais dans la vue lecture seule d'un
  membre (`adminVueActive`).
  - **Comment** : `P.inv` n'est jamais remplacé dans les données ; **pendant un dessin du Pass** (des fonctions synchrones, enveloppées
    par `patEnvVue` : `psCollectionHTML`, `pscCarteHTML`, `pcdCodexHTML`, `psInsignesHTML`, `psGrandesHTML`, `pscApercuPanneau`,
    `pscSurvol`, `pscVoir`, `pscInsigne`, `psCarteDe`, `psEquiper`, `vcTon`, `pcdFicheHTML`, `pcdFicheVoisine`, `pcdTuileHTML`), le trésor
    de l'admin est servi par **un Proxy** (`patAvec`) qui ajoute les objets du catalogue **à la lecture** — ses écritures et ses clés
    restent celles du vrai trésor (une copie JSON ou Firestore n'en voit que le vrai) —, puis il reprend sa place (`finally`). **Tout ce
    qui donne, compte ou vend repasse au réel** (`patEnvReel`, `PAT.r`), même appelé pendant un dessin : `psCalc`, `psDe` (le Pass tel
    qu'il se publie : « Les champions de l'alpha » lisent ses vrais insignes), `psChiffresVal`, `pqtOd`, `psStatsMoi`, les succès, les
    défis, les badges, `psPublic`, `psDonner`, `pcdDonner`, `pcdJalons`, `psInsDonner`, les coffres, `psAcheter`, `psVendre`, les
    réclamations, les tâches, les quêtes, la Néo-Agora (`psAgoraHTML`), les coffres (`psCoffresHTML`, `psCofDetailHTML`), « Ce jour dans
    l'histoire » (`pcdCeJourHTML` : le lire donne la vraie carte), `psmVendre`, `psmAcheter`, `psmVendreOuvrir`. Le code asynchrone (le
    marché, les écritures) tourne toujours hors d'un dessin : réel.
  - **Ce qui se voit** : la mention **« Admin · tout débloqué »** sous la saison du pupitre (`patMentionHTML`, la pastille grise
    `.ap-badge` et le cadenas ouvert, sa bulle `data-tip` ; `pass-admin-tout.css`) ; le Trésor entier (chaque genre « N/N », « N objets sur
    N », ni cadenas ni « Pas encore à toi » — `psPossede` virtuel pendant un dessin) ; « Ma carte » (chaque objet de chaque genre,
    les insignes) ; l'aperçu d'un objet virtuel (« Porter », « Débloqué pour les admins · … », jamais « Vendre à la Néo-Agora » ni
    « Mettre en vente au marché » — `psmPeutVendre` enveloppé —, et sa vignette du Trésor sans « Vendre ») ; le Codex complet (`pcdA`,
    `pcdNb` : « 451 sur 451 », la fiche et sa leçon, « Débloquée pour les admins : elle n'est pas encore dans ton vrai Codex » au lieu
    de la date d'arrivée) ; les insignes (`psInsListe` : les 32 des mythes `PQT_INS`, Champion / Podium / Top 10 de la semaine et du
    mois d'avant et de la saison, les reliques des six ligues — `patInsTous`, gardé pour la journée) ; les grandes récompenses de la
    piste « À toi » ; **chaque chapitre du fil de la saison** se lit (`pqtChapitreDuJour` : le chapitre en cours reste le vrai, le
    suivant garde « s'ouvre au niveau N »).
  - **Ce qui se porte et se publie** : `psEquiper` accepte un objet virtuel ; `psEqPublic` (toujours, pas seulement pendant un dessin)
    garde chaque emplacement porté d'un objet du catalogue du bon genre et les insignes portés bien formés — la photo de l'admin dans le
    Fil, sa carte, son profil, le Classement, et `public/{uid}.pass.eq`. C'est **la seule chose virtuelle écrite** (`P.eq`, et la ligne
    « … porté » du Grand Livre), comme demandé.
  - **L'économie reste réelle** : les Mint'or et l'alpha (le test le vérifie), « Tout réclamer » et les pastilles des onglets (le même
    nombre que pour un membre), un objet donné par un coffre ou une récompense (jamais un doublon à cause du virtuel), la Néo-Agora
    (« Acheter » pour ce qui n'est pas vraiment à soi) et le contenu des coffres (« À toi » pour le vrai trésor), le marché des
    traders (la page « Vendre » liste `Object.keys(P.inv)` : le vrai ; `psmVendre` refuse), `psVendre` (refuse : « absent »), le
    premier pas « Porte un cadre » (un cadre virtuel ne le fait pas : `PS_PP`, `pp-cadre` enveloppé ; « Personnalise ta carte » lit
    déjà le vrai trésor), les succès, les quêtes, les jalons du Codex, la série de l'Oracle (sa question du Codex tirée des vraies
    cartes). Le Pass publié garde les vrais nombres (`k.no`, `ins`, `od.cx`, `vx`).
  - **Retirer** : `pass-admin-tout.*` hors des tuples d'`injecte.py` ; ce qui est porté sans l'avoir ne se montre plus (`psEqPublic`
    d'origine le filtre), rien d'autre à défaire.
- **Restent réservés, exprès** : l'import Notion (`NOTION_IMPORT_EMAILS` : Hichem importe ses propres données), le passage automatique
  du compte de Hichem en profil privé (`explorer.js`, `index.html`), la migration de ses comptes Take Profit Trader (`migrTptLive`) et
  l'écriture champ par champ de son document à cause de Before 30 (`B30_DOCS`) — des réglages de ses données, pas des fonctions à tester.
  Les outils d'admin (`adminAutorise`) restent sur `ADMIN_EMAILS` exact : ils dépendent des règles Firestore (`admin()`), qui ne lisent
  que l'adresse exacte. **Ce que le client ne peut pas ouvrir** : ce qu'une règle Firestore pas encore publiée ferme pour tous (le
  marché des traders, les clés secrètes, le direct, la messagerie…) — c'est la console qui l'ouvre.
- **Le risque connu** : la lecture sans points vaut pour Gmail seulement ; un compte e-mail / mot de passe créé à l'adresse
  « hichem.gff@gmail.com » par un autre (Firebase ne la confond pas avec celle de Hichem) aurait ces déblocages — de l'affichage, son
  propre Empire, sa propre synchro, et ce qu'il porte publié. Comme pour la réserve des créateurs (`pass-admin.js`).
- Test : `admintout.mjs` (1440 900, 390 844 ; `JD_DPR=2` pour des captures nettes, `shots/admintout_*`) — un membre, Hichem, Eyniss
  sous trois écritures, la vue lecture seule d'un membre, le membre de nouveau.

