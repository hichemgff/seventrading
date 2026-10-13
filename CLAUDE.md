# Minotor Trading — notes pour Claude

Application web de suivi pour traders de **prop firms** (futures) : challenges,
comptes financés, payouts, dépenses, risk management,
le Mode Trading (salle de séance), et une **Communauté** façon Strava × Instagram.
Production : https://seventrading.vercel.app (Vercel, déployé depuis `main`).
**Le domaine à afficher est minotortrading.com** (images partagées, bilan, liens) — jamais l'adresse vercel.app.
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
- **Vérifier chaque déploiement octet pour octet** : récupérer la page de
  production (outil Vercel `web_fetch_vercel_url`, équipe `team_IEYGI51dAmZCmW56KDYqRwM2`,
  projet `prj_6En0um5KuFQSjmpAIyTV03Pqi2Fr`) et comparer le SHA-256 du texte
  renvoyé avec `sha256sum index.html`.
- Les cartes de compte du tableau de bord doivent rester à **320 × 599 px**
  (test `outils/tests/geoo.mjs`). Exception déjà présente : une carte dont le
  carnet de trades est rempli (pastilles du carnet) mesure 320 × 661.
- Pas de PR sauf demande explicite.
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
des cicatrices (et l'autopsie) et la section « Ton profil » (radar et signature) de Statistiques, le bandeau arc-en-ciel « Équation du risque » de l'accueil.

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
  (« Comptabilité », « Mois par mois »).
- Taux de change par défaut : 1 € = 1,13345 $US (`B30_TAUX_DEFAUT`).
- Heure de référence : **Paris** (`parisNow()`, `todayISO()`). Une date seule (`AAAA-MM-JJ`) ne passe jamais telle
  quelle à `new Date()` (lue en UTC, elle recule d'un jour à l'ouest de Greenwich) ; les dates écrites
  (`createdAt`, `passedAt`…) viennent de `todayISO()`, pas de `toISOString()`. Test : `fuseau.mjs`.
- Admins (les deux créateurs) : `hichemgff@gmail.com` et `eyniss.bouzned@gmail.com`
  (`ADMIN_EMAILS`, et `admin()` dans les règles Firestore). Seul le compte de Hichem
  passe tout seul en **profil privé** ; l'import Notion reste à lui seul (l'utilisateur de ces sessions est son associé).
  **Before 30 a quitté Minotor** (11 octobre 2026, demande de l'utilisateur, avec l'accord de Hichem) : c'est
  maintenant un site à part, `before30/` (voir « Before 30, le site à part » plus bas).

## Architecture

- **Un seul fichier** : `index.html` (~2 Mo) — HTML, CSS et JS ensemble,
  identifiants et commentaires **en français**. Pas de build : ce fichier est
  servi tel quel par Vercel.
- **Firebase** (SDK modulaire 10.12, chargé en module en tête de page) :
  `window.fbAuth`, `window.fbDb`, `window.fbFns`. Auth e-mail/mot de passe.
- Données d'un utilisateur : `users/{uid}` (un seul document), lu dans
  `userDataCache` via `getUserData()`, écrit par `saveUserData(d)` (anti-rebond).
  L'écriture part 400 ms après l'appel : si Firestore la refuse, `saveUserData` émet `jd-ecriture-echec`
  et l'île (`v5.js`) comme la pastille (`v3.js`) disent « Échec de l'enregistrement » (test `barre.mjs`). L'écriture
  retenue part tout de suite (`saveVider`) quand la page passe en arrière-plan ou se ferme, et avant une déconnexion.
  Un document plafonne à 1 Mo : les carnets (`pd.tv.trades`, ~160 octets par trade, copiés dans chaque
  compte d'un groupe linké) y vivent aussi.
- **Menu de gauche** : la rubrique de Challenges / Financés / Live s'appelle **« Mes comptes »** (anciennement
  « Trading », choix de l'utilisateur). La page `sim` (le panier et les cycles d'achat) s'appelle **« Cycles »** dans le menu, la palette et
  l'aide (anciennement « Propfirms », choix de l'utilisateur). Le « Rituel du matin » (`ouvrirRituel`, bouton `.phase-rit` à côté de la
  bascule de phase, palette) s'appelle **« Équation du risque »** (choix de l'utilisateur) : refait en tableau de bord, voir « L'équation du risque » plus bas.
  **Le menu est rangé par titres** (choix de l'utilisateur, sans titres repliables ni pastilles en plus) : Tableau de bord ;
  **Mes comptes** (Challenges, Financés, Live) ; **Ma journée** (Équation du risque — `data-view="equation"`,
  `closeSidebar();ouvrirRituel()` —, Mode Trading, Discipline) ; **Ma progression** (Statistiques, Calendrier, Objectifs,
  Empire) ; **Mon argent** (Comptabilité — la vue `compta-global`, anciennement « Vue globale » —, Mois par mois,
  Coffre-fort) ; **Prop firms** (Comparateur, Cycles) ; puis Communauté seule, et Admin comme avant (plus d'entrée
  Before 30 : un ancien lien `switchView('before30')` ramène à l'accueil). Icônes du
  nouveau design dans `JD_V2_ICONES` (`v2-body.js`, clé = `data-view`). **« Mode Trading »** (`data-view="trading"`,
  `closeSidebar();mtOuvrir()`, icône écran ; aussi la palette ⌘K — `_mt` — et G puis T dans l'aide) a pris la place de
  **« Macroéconomie »** (choix de l'utilisateur) : la vue `macro` reste dans le code mais n'est plus proposée nulle part ;
  `MACRO_CAL` / `macroDe` servent toujours au calendrier, à l'équation et au Mode Trading.
- **Live** : un compte funded avec `live:true`, montré dans la 3ᵉ section « Live »
  (onglet `#btn-l`, menu `data-phase="live"`). `currentPhase` reste `'funded'` ;
  `vueLive`, `phaseVue()`, `dansVue(a)` séparent Financés et Live.
  Migration ponctuelle `migrTptLive` (dans `enterApp`) : les comptes financés
  Take Profit Trader de hichemgff@gmail.com passent en Live une fois
  (`data.migrations.tptLive`).
- **Drawdown** (`ddEtat`) : `acc.drawdown` (base) et `acc.ddType` (`eod` par
  défaut ou `trailing`). EOD : seuil = plus haut solde de clôture − base,
  recalculé à minuit (Paris), plafonné au solde de départ ; le P&L du jour
  s'ajoute au restant. Trailing : `d.ddReste` saisi après chaque séance.
  Affiché sur les cartes challenge (ligne du bas du bloc d'objectif) et dans
  la fiche (`ddPanneauHTML`).
- **Payouts** : par séance (`d.payout`) ou sur le compte (`pd.retraits`,
  `signalerPayout` depuis le bouton « $ Payout sorti » d'une carte financée/live
  ou le panneau Retraits) ; ils sortent du solde (`payoutsTotal`) ;
  `acc.buffer` = marge avant retrait (`retraitsPanneauHTML`).
  **Cycle d'un financé / live** (`fundedCycle(acc,pd,total)`, carte, vue liste `v7.js`, accueil) : sur
  le gain encore dans le compte (solde − départ, payouts retirés déduits) — étape **buffer** **seulement si
  un buffer est saisi** sur le compte (`acc.buffer` ; sinon aucune étape ni mention « Buffer », choix de
  l'utilisateur ; Apex : son palier) → **payout n°N** (buffer + payout visé : `acc.payoutVise`
  saisi dans le panneau Retraits, sinon le dernier payout retiré, sinon le buffer, sinon l'objectif du financé) → **payout disponible**
  (anneau ✓) ; après un retrait le solde redescend et le cycle repart vers le payout suivant. La carte
  montre « Buffer » / « Payout n°N » en objectif et `cycleLigneCarte` en bas. **Mode boss** : seulement
  de 50 % à l'objectif de l'étape (jamais « 0 % restants »), en dollars (« Payout dans $720 »). Son bandeau (`.acc-boss`,
  `outils/design/v4.css`), **refait** (choix de l'utilisateur : « beaucoup mieux », animations, belle icône, ni or ni
  ambre ni braise, pas de dégradé) : pilule de 28 px (la carte boss reste à 635 px) en **verre gris du site** au filet
  blanc, un **trait de lumière verte** qui en fait le tour (`.ab-run`), le **taureau Minotor** (`--au-logo`, le boss
  c'est le Minotaure) dans un disque noir qui respire, un arc vert qui tourne autour (`.ab-ring`), « BOSS » en blanc,
  la **barre de la dernière ligne droite** (`.ab-hp`, `--pr` = avancement, vert plein, crans de 10 %, point de tête qui
  pulse) avec **le coup de la dernière séance** (`--coup`, vert pâle qui flashe), le reste en vert ; carte au liseré
  vert et au halo qui respire, anneau de la carte en vert ; le niveau (50 / 75 / 90 %, `niv-N`, I à III dans la
  bulle) accélère tout (`--ab-t`). Test : `cycle.mjs`. Chaque payout
  signalé rejoint **la comptabilité** (`cptaPayoutSync`) : ligne de
  `accounting.payouts` = part du trader après le profit split (`splitDefaut` :
  split saisi `acc.split`, sinon celui du comparateur pour la formule ou la
  firme, « 100 % puis 90/10 » selon le rang ; 100 % si inconnu), donc trésor de
  l'accueil et stats. Lien par `cpta` (retrait) / `payoutCpta` + `payoutSplit`
  (séance) ; retirer ou vider le payout efface la ligne ; la ligne d'achat du
  compte passe en « payout ».
  **Dans l'autre sens** (`cptaLigneVersCompte`) : une ligne du registre des payouts
  qui nomme un compte financé/Live (`cptaCompteDe`) en sort aussi — elle devient un
  retrait `manuel` lié par `cpta`. Le registre a deux montants : **Demandé**
  (`row.brut`, ce qui sort du compte, frais non déduits) et **Reçu** (`row.amount`,
  ce qui arrive vraiment : la comptabilité ne compte que lui) ; colonne **Frais** =
  demandé − reçu. Sans demandé saisi, il est **rempli d'après le profit split du
  comparateur** (`cptaBrutEstime`, `brutAuto`, petit « auto » doré et bulle) : il suit
  le reçu, le compte et la date ; un demandé tapé par le trader n'est plus jamais
  touché, l'effacer fait revenir l'estimation. Colonne **Profit split** : tapé
  (`row.split`, en or), il remplace celui du comparateur et recalcule le demandé
  depuis le reçu ; sinon il est lu dans demandé / reçu (en gris) ; un demandé tapé
  efface `row.split`. Un reçu saisi à la main (`recuSaisi`) n'est plus recalculé depuis
  le compte. Modifier/vider/supprimer la ligne ou changer de compte met le compte à
  jour (`cptaDelier`). Au chargement, `cptaVersComptes` rattrape les lignes
  d'autrefois (relie un payout du compte équivalent plutôt que de doubler, ne défait
  jamais un lien). Test : `payreg.mjs`.
- Les séances du carnet de trades (`tvSeancesHTML`) sont **repliées par défaut**
  (`tvPlis` = séances dépliées).
- **À l'essai** (`ESSAI_DD`, vrai sur toute adresse d'aperçu `*.vercel.app` hors
  production, en local, ou après `?essai=1` / `localStorage.jdEssai='1'`) : drawdown des challenges, type EOD /
  trailing dans l'assistant, fenêtre de validation Financé / Live + buffer.
  En production : validation par simple confirmation (cpfDialogue).
- **Graphique de la séance** (`sg*`, en production) : dans le carnet d'une
  séance, les bougies du contrat continu (fonction Vercel `api/bougies.js`,
  source Yahoo ; 1 min sur 30 jours, 5 min sur 60, 1 h au-delà, repli
  automatique) et les trades du CSV (flèche à l'entrée, point à la sortie,
  pointillé). Bibliothèque Lightweight Charts 4.2.3 (unpkg), heures de Paris :
  réglage « Heure du relevé Tradovate » (`data.tvFuseau`, Paris par défaut).
  Les trades sont dessinés au prix et à la seconde exacts (`sgTradesPrimitive` :
  triangle bleu achat / rouge vente, ligne verte gagnant / rouge perdant).
  L'ancien « Entrées et sorties de la séance » (`rpBloc` du carnet) est retiré.
  La validation d'un challenge passe par la fenêtre `val-overlay`
  (Financé ou Live, buffer ou non) puis `validerChallenge`.
  **Frais d'activation du financé** : les deux chemins (confirmation en production,
  `val-overlay` à l'essai) ont un champ prérempli d'après le comparateur
  (`activationDe` : formule et taille du challenge ; vide si la formule ne demande
  rien ou si on ne sait pas), modifiable ; un montant > 0 devient une dépense
  « Activation du compte financé » (`validerChallenge`, `o.activation`). Test : `activ.mjs`.
- **Jamais d'identifiant interne affiché** (ACC-88-F) : `nomCompte(a)` /
  `nomDe(id)` ; chaque compte reçoit un nom lisible s'il n'en a pas
  (`assurerNoms`, « Apex 50K », numéroté « #2 » en cas de doublon ; de même le financé né d'une
  validation, si un autre financé porte déjà le nom du challenge).
- **Pas de notion de jour** pour challenges et financés : un compte n'a que les
  séances tradées (`pd.days`, créées par l'import CSV ou « + Séance »), aucune
  case prévue d'avance, pas de « Jours restants » ; les cases vides d'autrefois
  sont effacées au chargement (`jourVide`, dans `ensureAccountingShape`) — mais pas
  une séance ajoutée à la main (« + Séance » : `ajoutee:true`), qui attend son CSV
  (bouton « CSV de la séance ») ou sa saisie. Test : `csvjour.mjs`.
  Libellés « Séance N » / « S1 ». Ne pas réintroduire de compte à rebours de jours.
  **Pas de séance le samedi ni le dimanche** (demande de l'utilisateur) : le report de l'équation du risque
  (`eqJourDuCompte`) ne crée plus de séance un jour de week-end (`jourWeekend`, date lue telle quelle), il ne
  s'écrit que dans une séance déjà là ; au chargement, une séance du week-end qui ne porte que ce report
  (« À saisir », seulement ◆ — `jourEquationSeule` : ni P&L, ni trades ce jour-là, ni note, ni capture, ni vocal,
  ni payout) s'efface. Test : `seances.mjs`.
- **Les vocaux des notes de session** (`outils/vocal/vocal.js` et `vocal.css`, préfixe `vx`, état `VX` ; demande de
  l'utilisateur : « pouvoir faire des vocaux pour la description de notre session ») : sous le champ « Notes de
  session » d'une séance (`vxHTML('f', index)` dans `renderDays`) et dans le journal d'un groupe linké
  (`vxHTML('g', date)` dans `lkSeanceHTML`, pour tous ses comptes), « Enregistrer un vocal » (`vxDemarrer`) :
  micro du navigateur (`getUserMedia` + `MediaRecorder`, opus 16 kb/s, **5 min au plus**), point rouge, minuteur,
  niveau de la voix, et **ce qui est dit s'écrit en direct** (`SpeechRecognition`, `fr-FR` ; Chrome, Edge, Safari —
  sinon le vocal est gardé tel quel et le bouton le dit). « Terminer » (`vxTerminer`) : le texte (majuscule, point)
  s'ajoute aux notes (`vxNotes`, recopié dans les comptes linkés de même date), le son va dans la réserve IndexedDB
  du coffre-fort (`vaultPut`, comme les captures : un document Firestore plafonne à 1 Mo) et sa fiche dans la séance :
  `d.vocaux = [{id, ms, at ('AAAA-MM-JJ HH:MM' de Paris), type, size, pk (onde : 40 chiffres 0-9), tx (texte écrit),
  sync}]` ; marque micro dans le résumé de la séance (`.dm.vxk`). « Annuler » ne garde rien ; un flux muet (micro pris
  par la retranscription sur certains téléphones) ne garde que le texte ; la fiche fermée en route termine et garde le
  vocal sur le bon compte. **Lecteur maison** (rien de natif) : lecture / pause, onde qu'on touche ou qu'on règle au
  clavier pour avancer (`vxAller`, `vxTouche`), durée, vitesse ×1 / ×1,5 / ×2, suppression (`vxSupprimer`,
  `jdConfirmer` : le son part, le texte des notes reste). **Copie dans Firestore** (`vocaux/{uid}_{id}`, son en base64,
  ≤ 640 Ko) pour l'écouter sur un autre appareil (`vxRapatrier`) ; tant que la règle ci-dessous n'est pas publiée,
  l'écriture est refusée sans bruit et le vocal reste écoutable sur l'appareil où il a été enregistré (ailleurs : bouton
  éteint, « sur l'appareil où il a été enregistré »). Micro refusé ou absent : fenêtre `jdAlerte`. Test : `vocal.mjs`
  (micro et retranscription simulés ; 1440, 390, 360).
- **Comptes linkés** (`lk*`) : `data.liens = [{id, nom, comptes:[…]}]`, des
  comptes d'une même phase tradés ensemble. Chaque compte garde ses journées et
  son carnet ; un CSV importé **depuis la page du groupe** `view-lien` (`tvImp.lien`)
  va dans chacun (`tvImportValider`, `tvCtxDe`) ; importé depuis la fiche d'un
  membre (ou une de ses séances), il ne touche **que ce compte** (choix de
  l'utilisateur ; l'aperçu le dit). Test : `lienfiche.mjs`. **Effacer les CSV du groupe** (page du groupe) : « ✗ Effacer
  le CSV » sur chaque séance du journal (`lkJourVider` : les trades de cette date quittent chaque
  compte, P&L de la journée à zéro, notes et note sur 10 gardées) et « Vider les carnets du
  groupe » (`lkVider` : trades effacés, P&L inscrit gardé, comme « Vider le carnet » d'une fiche) ;
  fenêtres `jdConfirmer`. Test : `lkvider.mjs` (et 390 844). la note et la note
  sur 10 d'une journée datée se recopient (`lkRecopier`), la page du groupe
  trace une seule équity (somme par date). Un compte n'est que dans un groupe.
  L'assistant « + Ajouter compte » propose de lier les comptes créés
  (`wizLienHTML` : nouveau groupe si N ≥ 2, ou un groupe existant de la phase ;
  une duplication présélectionne le groupe du compte d'origine).
  Sur le tableau de bord, groupés par mois ou semaine, les comptes actifs sont
  dans « En cours » et les validés/cramés au mois de leur issue ; un groupe se
  range de même (« En cours » si un compte est actif, sinon sa dernière issue),
  en tête de sa section, sans espace à part. Replié, c'est une **pile** de
  cartes (cartouche : Déployer, Ouvrir le groupe) ; un clic
  les distribue (`lkDeployer` : onde, vol en 3D) et
  les ramasse (`lkReplier`, bouton « Regrouper » ou en-tête). État gardé dans `localStorage` `jd-lk-deplie` ;
  `html.v2-calme` ou « mouvement réduit » = bascule sans animation.
- Collections de la Communauté :
  - `public/{uid}` — pseudo, avatar 96 px (`av`), stats par jour (`stats.jours`
    : `pay`, `pnl`), bio, ville, tags, couverture, firmes, `suivis` ; pour un
    profil privé : `prive:true`, `autorises` (abonnés acceptés), rien d'autre.
  - `partage/{uid}` — trades par jour (chaînes `t0|t1|ent|sor|sens|qty|net|sec|compte|contrat|fuseau`,
    contrat = racine `sgRacine` (MNQ…), fuseau du relevé du trader `P`/`NY`/`C`/`U` ;
    les deux derniers champs manquent dans les anciens partages)
    + réglages `cmp` (apparaître dans Comparer) et `story` (`res`/`masque`/`non`).
  - `prive/{uid}` — profil complet d'un compte privé, lisible par ses abonnés acceptés.
  - `posts/{pid}`, `posts/{pid}/comments/{cid}`, `postImg/{pid}`, `reports/{rid}`.
  - Si les règles Firestore refusent un champ nouveau, le code **republie
    sans ce champ** (voir `socPublier`, `sfPublier`) : ne pas casser ce repli.

### Règle Firestore attendue pour les profils privés

```
match /prive/{uid} {
  allow write: if request.auth != null && request.auth.uid == uid;
  allow read: if request.auth != null && (request.auth.uid == uid
    || request.auth.uid in get(/databases/$(database)/documents/public/$(uid)).data.autorises);
}
```

### Règle Firestore attendue pour les vocaux (à publier)

```
match /vocaux/{id} {
  allow read, delete: if connecte() && resource.data.uid == request.auth.uid;
  allow create, update: if connecte() && request.resource.data.uid == request.auth.uid;
}
```

## Before 30, le site à part (`before30/`, projet Vercel « before30 »)

- **Retiré de Minotor** (choix de l'utilisateur, accord de Hichem) : plus d'entrée de menu, de vue, de fenêtres ni de
  code `before30*` dans `index.html`. Restent : `B30_TAUX_DEFAUT` / `B30_TAUX_MAJ`, `eurC`, `b30CsvParse` (lecture des
  relevés Tradovate) et la mention « Before 30 » des stats de l'admin (lecture seule).
- **Le site** : `before30/index.html` (coquille, Firebase 10.12 en module, même projet `seven-tracking`), `style.css`
  (la matière de Minotor à l'azur : verre liquide, pupitres « salle de contrôle », sol en perspective, mot géant en
  contour ; l'or reste à la pocket Minotor Trading), `js/donnees.js` (données, calculs, import CSV / PDF, démo),
  `js/ui.js` (composants maison : listes, calendrier, fenêtres, bulles `data-tip`, courbes, anneaux — rien de natif),
  `js/vues.js` (Accueil, Pockets en bocaux de verre, Le cap, Objectifs, Calendrier, détail d'une pocket et d'une
  journée), `js/app.js` (connexion, enregistrement, gestes). Pas de build : servi tel quel. Accès réservé à
  `hichemgff@gmail.com` (`B30_EMAILS`, écran « espace privé » pour les autres) ; **démo** à données fictives : `?demo`.
- **Données inchangées** : le champ `before30` de `users/{uid}` (`date`, `taux`, `tauxMaj`, `pockets`, `moves`,
  `goals`), relu tel quel. Le site **n'écrit que ce champ** : `setDoc(ref,{before30},{mergeFields:['before30']})`,
  et suit les écritures d'un autre appareil (`onSnapshot`). Il lit `accounting` pour « Ce que le trading finance ».
- **Minotor ne l'écrase jamais** : pour le document de Hichem (`B30_DOCS`), `saveUserData` passe par `jdEcrireUser` —
  chaque champ de premier niveau remplacé tel quel (`mergeFields` en `FieldPath`), `before30` exclu, un champ retiré
  effacé par `deleteField` (clés suivies dans `window._jdCles`) ; les autres membres s'écrivent comme avant. L'admin qui
  retire un compte n'écrit que `accounts`. **Le taux de change de Minotor** vit dans `data.taux` (`jdTaux`, repris une
  fois de `before30.taux`) : repères de l'accueil, bilan, convertisseur.
- **Adresse : https://before30-seven.vercel.app** (projet Vercel `before30`, `prj_d7BpofIgZyeyd3FYMPtV6hvwz7rb`, dossier
  racine `before30/`, déployé depuis `main` comme Minotor ; `before30.vercel.app` était déjà pris). Le `.vercelignore`
  de la racine s'applique AUSSI à ce projet : ne jamais y mettre `before30`. Côté Minotor, `vercel.json` redirige
  `/before30…` vers le nouveau site. **`before30/vercel.json`** (`git.deploymentEnabled` : `"claude/**": false`) : le projet Before 30 ne
  construit plus les branches de travail de Claude (elles le faisaient échouer tant qu'elles n'avaient pas le dossier :
  « Root Directory "before30" does not exist ») ; `main` et les autres branches se construisent comme avant. Google : ajouter `before30-seven.vercel.app` dans Firebase → Authentication →
  Settings → Authorized domains (sinon le site le dit et propose l'e-mail).
- Tests : `node before30.mjs 1440 900` (et 390 844 : écrans de la démo, payout, pocket, import CSV et doublons,
  journée, objectifs, Firebase simulé — seul `before30` est écrit) et `node b30minotor.mjs` (plus de vue, taux,
  écriture protégée). Vérifier le déploiement comme Minotor : SHA-256 de la page de production contre
  `sha256sum before30/index.html`.

## La couche de design v2 (« nouveau design »)

- Le design actuel (style Vercel + verre façon macOS) est injecté dans
  `index.html` entre `<!--JD-V2-->…<!--/JD-V2-->` (CSS) et
  `<!--JD-V2-JS-->…<!--/JD-V2-JS-->` (JS).
- **Sources** : `outils/design/` (`v2.css` … `v13.css`, `v2-body.js` … `v7.js`, `v10.js`, `v11.js`,
  `v2-head.html`). Pour modifier le design : éditer ces fichiers puis lancer
  `python3 outils/design/injecte.py`, qui réécrit les deux blocs. Ne pas éditer
  ces blocs directement dans `index.html` (ils seraient écrasés).
- Tout est scopé sous `html.v2` ; `html.v2-calme` = mouvement réduit.
- `v2-body.js` contient un normaliseur de casse qui passe les textes en
  MAJUSCULES en casse de phrase : exclure un bloc avec `data-casse="non"`.
- Attention aux règles globales existantes : par exemple `.or{color:…!important}`,
  `.pos/.neg` en `!important`, et les champs de `.view` très spécifiques
  (préfixer par `#soc-host` ou un id pour les surcharger).

## La Communauté (dans `index.html`, hors couche v2)

- `soc*` : socle (publication `socPublier`, classement, Comparer les séances, replay `rp*`).
  **Comparer les séances** et le **Classement** vivent dans un module à part : `outils/communaute/comparer.js`
  et `comparer.css` (préfixe `cc-`, injectés par `python3 outils/comparateur/injecte.py` : CSS juste avant
  `responsive.css`, JS après l'Équation). Il **redéfinit** `socComparerHTML`, `socClassementHTML`, `rpBarre`,
  `rpMaj`, `wowCineOuvrir` / `wowCineFermer`, `scMonter`, `scMaj`, `scMonterTout`, `socMemeBougieHTML` et
  `socConsensusHTML` (une déclaration plus tardive remplace celle d'`index.html` : modifier le module, pas ces
  fonctions-là dans `index.html`). Comparer a pour identité le violet `#A852F1`. En tête, **un pupitre**
  (`.cc-tete` : le jour, ses chiffres — traders, trades, comptes, de … à … —, le numéro du jour géant en
  contour, sol et halo) et le **rail de dates maison** (`.cc-j`, plus de `<select>`) : une puce par jour
  (jour, date, pastilles des couleurs de ses traders, bulle `data-tip` des noms), les **jours communs** à
  deux traders en violet, interrupteur « Seulement les jours communs » (`CC.communs`), flèches ‹ › et
  défilement horizontal (au doigt sur mobile), flèches du clavier. Puis **un menu déroulant par trader**
  du jour (`.cc-tr`, toi d'abord puis par pseudo) : avatar (`sfAvatar`) cerclé de **sa couleur**, pseudo,
  comptes, trades, **net du jour publié** (la vraie somme des comptes, vert / rouge plein), **frise** de
  ses trades sur l'axe commun du jour (heure de Paris, `ccBornes`, `ccAxeHTML` éclairci par requête de
  conteneur), chevron ; **replié par défaut**, `aria-expanded`, Entrée / Espace, « Tout déplier ». Déplié
  (`ccPanneauHTML`, dessiné seulement à l'ouverture) : bascule maison **Regroupé / Par compte**
  (`role=radiogroup`, flèches), **Regroupé par défaut** — `ccRegrouper` réunit les trades copiés d'un
  compte à l'autre (même entrée, sortie, heures, sens, quantité et contrat ; la k-ième copie d'un compte
  avec la k-ième des autres), net = somme des copies, marqués « ×N comptes » (`.cc-x`, bulle : les
  comptes) dans la **liste des trades** sous le graphique (heure de Paris ; survoler une ligne allume le
  trade, `ccSurligne`) et en étiquette « ×N » sur les bougies (`ccCopiesPrimitive`) ; un seul graphique
  (un par contrat si MNQ et MES le même jour). Par compte : un graphique par compte (logo de la firme).
  Les choix (déplié, mode) se gardent par trader pendant la visite (`CC.ouv`, `CC.mode`). Le rejeu est
  habillé (`rpBarre` : bouton violet, piste maison, heure de Paris `E.dec`, net à l'instant, **vitesse en
  pastilles** ×1 ×2 ×5 `ccVitesse`, Voir tout, Plein écran) ; plein écran `#wow-cine.cc-cine` (avatar,
  net à l'instant, Fermer, Échap). **Couleurs des traders** `CC_COULEURS` (bleu → magenta et argent ;
  ni vert, ni rouge, ni or, ni turquoise ; `SOC_COULEURS` reprend la même liste), une par trader et par
  jour, stable d'un jour à l'autre. La même bougie (cartes à deux lignes, 6 puis « Voir les autres ») et
  le consensus (verdict, barre longs / shorts, 8 niveaux puis la suite) partent des trades regroupés.
  Les **vraies bougies** (`sc*` : `scBlocHTML`, `scMonter`, `scMaj`) utilisent les mêmes fonctions que le
  graphique de la fiche (`sgCharger`, `sgCreer`, `sgTradesPrimitive`) ; le rejeu (`rpEtat`) n'affiche
  que les bougies et les trades déjà entrés à l'instant choisi (un trade ouvert n'a que son entrée ;
  cadrage figé). Ancien partage sans contrat : contrat deviné au niveau des prix (`scRacine` : Nasdaq →
  MNQ, S&P → MES) ; sinon, ou sans bougies, l'ancien tracé entrées/sorties revient (`.sc-repli`).
  Test : `sccmp.mjs` (1440 900, 1280 800, 390 844, 360 740).
- **Le Classement** (même module, `socClassementHTML`, identité lavande `#C2B5FD`) : un pupitre (titre
  selon le critère, **« Ta place »** `ccClMoiHTML` — rang, « sur N », un clic amène à ta ligne qui
  s'allume `ccClVoirMoi` ; sinon la raison : profil privé, pas de pseudo, case décochée), la période
  (Aujourd'hui · Cette semaine · Ce mois · Depuis le début, `soc.periode`) et le critère en pastilles :
  **Payouts** (au nombre de payouts, à égalité au montant — jamais affiché —, puis aux jours verts) ou
  **Jours verts** (`CC.critere`). **Podium** 2-1-3 (médailles d'or, d'argent, de bronze `.cc-med` — l'un
  des rares ors permis —, marches de verre), puis la suite (`.cc-cl-l` : rang, avatar, valeur, jours
  verts, **bande des jours** vert / rouge / vide avec un point blanc les jours de payout, série verte)
  et les non classés de la période. **Aucun montant** : couleurs et nombres seulement ; profils privés
  et membres qui ne veulent pas apparaître exclus. Un clic ouvre la page profil. Test : `sccl.mjs`.
- **Le module de la Communauté** (`outils/communaute/` : `socle.css`, `fil.css`, `fil.js`, refonte demandée par
  l'utilisateur : « un truc exceptionnel », au langage de Minotor) — injecté par `python3 outils/comparateur/injecte.py`
  (styles avant `responsive.css`, code après l'équation). Classes préfixées `cm-` ; les fonctions d'`index.html` du même
  nom (`renderCommu`, `socOnglet`, `socProfilHTML`, `sfRendre`, `sfPostHTML`, `spPageHTML`, `spEditer`…) sont remplacées
  par les déclarations plus tardives du module (les anciens styles `sf-` / `sv-` d'`index.html` ne servent plus). Hôte
  `#cm` (`data-casse="non"`) ; `--ct` et `data-onglet` = la rubrique ouverte.
- **Le pupitre** (`#cm-seuil`, un seul par page — Classement et Comparer n'en ajoutent pas) : « En direct », date et
  heure de lecture, la phrase du jour (`cmSeuilPhrase`), le jour de la semaine géant en contour, la recherche de traders
  (`#sf-q`, `sfChercher`, liste `.cm-res` : flèches, Entrée, Échap), **quatre instruments sans aucun montant**
  (`cmPouls` → `cmSeuilInstrHTML` : ont tradé aujourd'hui, pile d'avatars cerclés vert / rouge ; le moral du jour, barre
  pleine vert / rouge ; posts du jour dont séances ; payouts de la semaine, en nombre — un profil privé n'y est jamais
  compté ni montré), puis **les rubriques** en rail à pastille glissante (`#cm-tabs`, `cmTabsMaj`, `cmPil` ; flèches,
  Début, Fin), chacune à sa couleur d'identité (`CM_TON` : Le Fil azur `#4D9DFF`, Mon profil magenta `#F26BC9`,
  Classement lavande `#C2B5FD`, Comparer violet `#A852F1` ; pastille des demandes d'abonnement sur Mon profil), et **le
  pouls** (`#cm-pouls` : un événement des 7 derniers jours toutes les 5 s — payout, série verte, séance partagée, post —,
  pause au survol, clic = le profil, la story ou le post). Au téléphone : rubriques sous le titre, instruments et pouls
  sur le Fil seulement, heure de l'événement sous sa phrase.
- **Ta présence** (`#soc-profil`, `socProfilHTML`, sur Classement et Comparer, à la couleur de la rubrique) : **repliée en une
  ligne de résumé** dès que le pseudo est choisi (pseudo, Classement, Comparer, story en pastilles ; « Régler » la déplie, «
  Replier » / « Enregistrer » la replie, `cmPresBascule`, `CM.presOuv`) ; dépliée : pseudo,
  interrupteurs maison `#soc-visible` / `#soc-cmp`, « Ma story » en trois choix (`#soc-story`, champ caché), Enregistrer ;
  redessinée seulement si ses réglages changent (`dataset.sig`). Profil privé : bandeau `.soc-prive-b` et « Passer en
  public » (`socPasserPublic`, `jdConfirmer`) ; il sort du classement et de « Comparer ». Les séances partagées
  (`socTradesPartages`) restent sous ~850 Ko : au-delà, les jours les plus anciens partent (Firestore refuse un document
  de plus de 1 Mo). Signalements des admins : `#soc-signal` (`socSignauxHTML`). Test : `socprive.mjs` (et 390 844).
- **Le Fil** (`sf*`, `sfRendre` → `.cm-fil`, azur ; rail à droite dès 870 px de conteneur) : stories (anneau azur qui
  tourne tant qu'elle n'est pas vue ; visionneuse `#sf-story.cm-sv` : barres, clavier, net seulement si le trader l'a
  choisi), compositeur `.cm-compo` (compteur, ⌘ / Ctrl + Entrée, séance jointe en aperçu, graphique, « Publier » en verre
  doré ; sans pseudo, une invitation), filtres Pour toi / Abonnements / Enregistrés / Mes posts et `#tag`, nouveaux posts
  `#sf-neuf`, posts `article.cm-post#sf-p-<pid>` (série, Suivre, menu maison `cmMenu` : partager, signaler, supprimer ;
  « Lire la suite » ; séance jointe `.cm-act` : net publié, trades, réussite, durée, courbe pleine vert / rouge, records ;
  respect au double-tap avec éclat azur, commentaires, enregistrer). Apparition au défilement (`sfAnimer` : le post dès
  que son haut entre, la courbe quand on la voit ; une fois par post, `CM.vus`). Rail : demandes d'abonnement
  (`sfDemandesHTML`, `sfRepondre`), Ta semaine (barres, sans montant), Payouts du mois (lavande : le **nombre** de payouts du
  mois, jamais le montant, comme le Classement), Traders à suivre. Le repli de `sfPublier` (republier sans le champ refusé) reste.
- **Les profils** (`sp*` / `sv*`, `spPageHTML` → `.cm-pf`, magenta) : bandeau — **couverture** à la teinte choisie
  (`CM_COUV`, 8 teintes) sur laquelle se posent ses séances publiées et ses graphiques (`svMosaiqueHTML`), blason
  (`svBouclier`, anneau azur s'il a une story), « Trader vérifié », privé, ville, « Trade depuis », bio, tags, Suivre /
  Modifier le profil, partager ; posts, abonnés, abonnements, respects ; **4 dernières semaines** en pastilles vert / rouge.
  Onglets Aperçu, Trophées n/10, Abonnements, Records, Posts. Aperçu : trophées, exploits, cette semaine (barres, ses
  graphiques), l'année de trading (séances / jours verts / payouts, par semaine ou par mois), activités façon Strava
  (séance publiée : net, trades, réussite, durée, records s'il y en a, courbe) ; à droite ses prop firms et **Côte à
  côte** (4 semaines, records, par année). Profil privé non suivi : `.cm-pf-verrou` (le nom, les nombres, « Demander à
  suivre »). **Aucun montant** hors séance publiée (`data-montant="seance"`) : les payouts se comptent, jamais en dollars (Payouts du
  mois, Records « Payouts encaissés »).
- **Modifier le profil** (`spEditer`, feuille `#sf-prof .cm-sheet`, en bas d'écran au téléphone) : photo (le brouillon
  survit au recadrage, `CM.brouillon`), ville, bio (160), style (8 tags), couverture, Confidentialité (`#sp-prive`,
  `#sp-cmp`, story) ; Échap ou × avec des changements → `jdConfirmer` (« Abandonner » / « Continuer »).
- Pièges : les classes courtes globales (`.or`, `.rouge`, `.pf`, `html.v2 .up`, `.pos` / `.neg`) — les modificateurs du
  module s'appellent `cm-dore`, `cm-danger`, `cm-mg`, `hausse` / `baisse` ; les champs se surchargent par `#view-commu` /
  `#sf-prof` ; le corps d'une feuille (`.cm-sheet-b`) garde ses blocs à leur hauteur (un interrupteur à hauteur minimale
  s'y laisserait écraser) ; dans le profil, `data-carre` sur l'histogramme.
- « Mon profil » (barre du haut) = données personnelles et sécurité (`profil*`),
  distinct de la page profil de la Communauté.

## Le comparateur de prop firms (menu Trading → Comparateur)

- **Refait pour ne plus ressembler à mapropfirm.fr** (choix de l'utilisateur ; styles `outils/comparateur/cpx.css`, injecté après `cpf-pf.css`). Vue `comparateur` (`cpfListeHTML`) : bandeau « Trouve le compte qui te ressemble » et, en éval, **À la une** (le moins cher, la plus forte remise, le mieux noté ; en financé trois repères chiffrés) ; **intentions** (`CPF_PRESETS` + `CPX_INTENTS` : Petit budget, Les mieux notés, Sans constance, Pour débuter) ; **barre collante** `.cpx-bar` (Évaluation / Financé, rail des tailles `cpxTaille`, recherche, tri en liste maison `CPX_TRIS` dont « Objectif / drawdown », **Affiner**, cartes / liste `cpf.vueL`) — pas collante sur mobile ; ligne du nombre de comptes et des **filtres actifs** en pastilles retirables (`cpxActifsHTML`). Les offres en **cartes** (`cpxCarte`, 24 puis « Afficher plus », `cpf.nb`) : logo, formule, note, taille, prix et remise, objectif / drawdown / activation, et **la lecture Minotor** (`cpxLectureHTML` : objectif = N× le drawdown avec jauge verte / or / rouge, coût pour 1 000 $ de drawdown), code, « + Comparer » (`cpxSel`, A-D, barre de sélection puis **la fenêtre de comparaison** `cpfModalHTML`, « Face à face », refaite une deuxième fois à la demande de l'utilisateur : largeur selon le nombre de comptes, **notre choix** en tête (`.cpx-cw-ver` : médaille, compte meilleur sur le plus de critères — à égalité le moins cher, « Au coude à coude » —, ce qu'il gagne en mots), une **carte par compte** au dessin des offres (médaille du rang, lettre A-D, « Notre choix », logo, taille, prix et remise, « Meilleur sur N / M » en crans d'or, Voir la fiche, retirer `cpxRetirerCmp`), un rappel des comptes collé en haut une fois les cartes passées (`.cpx-cw-pin`, `cpxCwPin`), puis les critères par thème dans des **plaques de verre** à icône (Le prix, Les règles, La lecture Minotor, Le compte) : libellé au-dessus, un chiffre a sa **barre** (le meilleur en or avec ✓, « le plus bas / haut l'emporte »), une ligne identique pour tous tient en une valeur « pareil pour les N » ; « Seulement les différences » ; plein écran opaque et défilement horizontal à libellés fixes sur mobile ; `data-carre`) ; **le classement** : chaque carte porte son numéro dans le tri choisi (`cpxRangHTML`) — une **médaille ronde** frappée d'or / d'argent / de bronze sur le podium (anneau gravé, reflet), de verre sombre ensuite, posée sur le bord de la carte — aussi en première colonne de la liste ; en financé : profit split, drawdown, cohérence, news, fréquence, cap. Vue **liste** (`cpxLigne`, refaite) : une **bande de verre par offre**, comme une carte couchée (médaille, logo, formule et firme, tuile de taille, prix et remise, objectif, drawdown, activation, objectif / DD avec jauge, note, Comparer), lueur or / argent / bronze du podium, sur mobile médaille, nom · taille, prix et +. Un clic ouvre **la fiche** en panneau latéral (`cpfFicheHTML`, bas d'écran sur mobile) ; **Affiner** (`cpfAffinerHTML`) : tous les filtres de `cpfDefs` en pastilles avec leur nombre, budget max. Plus de tableau à colonnes ni de menus de filtres. **Guides** (`cpfGuidesHTML`) : bibliothèque, cartes à la couleur de la firme (`jdFirmeCouleur`, logo en filigrane), son meilleur point, Dès / Formules / note, filtres (`CPF_GFILTRES` : promo, EOD, sans activation, directs) et tri (A → Z, prix, note `cpfNoteFirme`). **Page d'un guide** (`cpfGuideHTML`), refaite une deuxième fois, **plus visuelle et animée** (choix de l'utilisateur ; styles `outils/comparateur/cpx-guide.css`, injecté après `cpx.css`) : bandeau vivant à la couleur de la firme (aurore qui dérive et suit la souris `--mx/--my`, grille en perspective, logo cerclé d'un anneau qui tourne `.cpx-gh-logo`, note Minotor en anneau qui se remplit, **ticket du code promo** à encoches avec reflet `.cpx-tk`), **l'essentiel** en six tuiles à icône (`CPX_GI`, `cpxGI`), navigation à icônes collante qui suit la lecture, sections numérotées « 01 »… (`cpfSec`, titres en noms : En bref, Les formules, Les règles, Styles de trading, Plateformes, Frais et contrats, Le compte financé, Notre avis, Bon à savoir, Questions) : En bref = texte, tailles et **carte d'identité** (`.cpx-id`) ; Les formules = **une carte par formule** qui la choisit (`.cpx-fm`, dès / à, plage de prix, DD, constance, activation, note) puis **une tuile par taille** (`.cpx-tl` : prix, barres objectif / drawdown, ×, contrats, DLL) et le tableau complet replié (`.cpx-det`) ; Les règles = **le drawdown dessiné** (`cpxDDGraphe` : solde sur 4 séances et seuil de liquidation EOD en marches / trailing / statique, tracé animé), objectif / DD par formule, constance en anneaux, news / **horloge de clôture** (`.cpx-hor`) / comptes ; Styles = barre autorisés / sous condition / interdits et tuiles à pastille ; Plateformes en tuiles à logo ; contrats par taille en barres ; Le compte financé = **frise** à 4 étapes qui s'allument (`.cpx-fr`) et tuiles à icône ; Notre avis = points forts / faibles, pour qui, notes en anneaux ; Bon à savoir = promo, inactivité, support, pays ; FAQ en accordéon. **Animations** : chaque bloc `.cpx-rv` paraît au défilement (`cpxGuideAnim` : IntersectionObserver → `cpxVoir` → `.vu`), enfants en cascade (`.cpx-st`, `--i`), barres `.cpx-bw` et anneaux `.cpx-ar` qui se dessinent, chiffres qui montent (`cpxCpt` / `cpxCompter`) ; `cpfGuideMaj` (changement de formule) redessine sans fondu (`.deja`) ; sans `.cpx-anim` (mouvement réduit, aperçu de l'admin) tout est en place. Seuls les intitulés de la FAQ restent des questions.
- Cartes en **verre liquide** comme le reste de la maison (variables `--lg-*` de
  `outils/design/v6.css`) ; projecteur d'or au survol des cartes de guides (`SPOT` de `v3.js`).
- Admin → onglet **« Prop firms du comparateur »** : liste, fiche éditable
  (infos, promo & liens, règles & styles, textes du guide, grilles des
  formules d'évaluation et financées, historique), import/export JSON.
- Données : `firmes/{id}` (une fiche par firme : `evals[]` et `finances[]`,
  chacune avec `tailles[]`), `firmes/_meta` (plateformes), `firmesHisto/{auto}`
  (copie à chaque enregistrement). Tant que Firestore est vide ou refuse la
  lecture, le comparateur affiche les données de départ intégrées (`CPF_DEPART`).
  Le premier enregistrement admin publie d'abord toutes les données de départ.
- Prix : `prix` = prix public, `promo` = prix avec un **code officiel** de la
  firme (`code`, `remise`, `fin` jj/mm ; une promo échue disparaît seule). Jamais
  le code d'affiliation « ANT » de mapropfirm ni leurs liens d'affiliation : quand
  leur remise passe par ANT, on garde le **prix remisé** sans le code
  (`codeCache:true`, affiché « Code à venir ») — choix de l'utilisateur, pour avoir
  exactement les prix de mapropfirm. Un nouveau relevé (`releveV` de `firmes.json`
  plus grand que `firmes/_meta.releveV`) se propose dans Admin → Comparateur
  (« Mettre à jour les prix ») et garde les promos à code saisi dans l'admin.
  **Dernier relevé : 10 octobre 2026** (`releveV` 7) — Funded Next : formule Legacy retirée, **Direct** ajoutée
  (50K, code officiel `FNDIRECT`), buffer sur le financé Rapid Daily, plus de jours minimum sur Flex, inactivité
  30 jours en évaluation comme en financé ; avis Trustpilot à jour (Phidias : Trustpilot ne montre plus la note,
  `trust.note` nul, lien et nombre d'avis gardés — `releve_guides.py` le lit). Sources : `propfirms-data.csv` et
  `funded-data.csv` à la racine de mapropfirm.fr, `SANS_PROMO` de `/js/index.min.js`, codes de `/js/promos.js`,
  pages `/guides/<id>`.
  Notes /10 : reprises de mapropfirm comme point de départ (note par formule,
  `note` d'une taille seulement si elle diffère), à ajuster dans l'admin.
- **Sources** : `outils/comparateur/` (`cpf.css`, `cpf.js`, `cpf-guide.js`,
  `cpf-admin.js`, `firmes.json`). Après modification :
  `python3 outils/comparateur/injecte.py` (réécrit `<!--CPF-->…` et `<!--CPF-JS-->…`
  dans `index.html` ; ne pas éditer ces blocs à la main). `convertir.py`
  régénère `firmes.json` depuis un relevé de mapropfirm.fr (CSV publics +
  `releve_guides.py` pour les faits des guides).
- Règles Firestore (publiées le 6 octobre 2026 avec celles de `prive/`, dans le
  fichier de règles complet qui utilise les fonctions `connecte()` et `admin()`) :

```
function admin() { return connecte() && request.auth.token.email in
  ['hichemgff@gmail.com', 'eyniss.bouzned@gmail.com']; }
match /firmes/{id} { allow read: if connecte(); allow write: if admin(); }
match /firmesHisto/{id} { allow read, write: if admin(); }
```

## L'admin (menu Admin, réservé aux deux créateurs)

Cinq onglets : **Pilotage** (KPI membres / trading déclaré / communauté,
graphiques en barres SVG maison avec tableau, « À relancer », « Les plus
engagés », exports CSV), **Membres** (`renderAdmin`, fiche complète), **Prop
firms** (stats calculées sur les comptes des membres, `admStatsFirmes`, et
publication anonyme dans `firmes/_stats` au-delà d'un seuil d'évaluations
terminées → bloc « Chez les membres Minotor » des guides), **Communauté**
(posts récents, signalements, suppression) et **Comparateur** (éditeur des
firmes + santé : fiches à revérifier, promos qui finissent, intérêt, journal).

- Sources : `outils/admin/pilotage.js` et `pilotage.css`, injectés avec le
  comparateur par `python3 outils/comparateur/injecte.py`.
- **Centre de pilotage** (nouveau design) : en-tête « Centre de pilotage » avec l'état des données
  (`#adm-etat`, `admEtatMaj` : point vert, heure de lecture, Actualiser) et onglets à icônes `.adm-nav`
  avec pastilles (`admNbMaj` : total à traiter, signalements en rouge, membres à relancer, promos / fiches).
  **Vue d'ensemble** (`admPilotage`) : période 7 / 30 / 90 jours (`adm.per`) comparée à la précédente
  (`admEcart`), exports CSV ; quatre tuiles à mini-barres (nouveaux membres, actifs, payouts déclarés,
  posts) ; **À traiter** (`admATraiter` : signalements, promos qui finissent sous 7 j, nouveaux inscrits
  sans compte, membres qui ne reviennent plus, fiches à revérifier, comptes sans e-mail, règles Firestore
  manquantes — chacun avec son bouton d'action) ; **Activation des membres** (inscrits → onboarding →
  un compte → une séance → un challenge validé → un payout, % et part de l'étape d'avant) ; graphiques ;
  **Ce qui se passe** (fil des derniers événements : inscriptions, comptes ouverts, validés, cramés,
  payouts, posts ; clic = fiche du membre) ; meilleurs payouts, plus présents, firmes les plus suivies.
  **Membres** : dernière visite (verte si récente, rouge au-delà de 14 j) et présence sur 30 jours
  (`adminPresenceHTML`), tri par dernière visite par défaut, compteurs sur les filtres. Les autres
  onglets reprennent la même matière (tuiles, sections, chiffres en Geist). Test : `admin.mjs`.
- **Salle de contrôle** (style de l'admin, choix de l'utilisateur) : chaque onglet ouvre sur un **bandeau
  en direct** (`admHero` : fond noir et or animé — grille en perspective, faisceau, lueur —, « En direct »,
  quatre chiffres géants qui montent `admCompter`, écart, courbe néon `admSpark` ou jauge, défilé
  d'événements) : vue d'ensemble, `admHeroMembres`, `admHeroFirmes`, `admHeroCommu`, `admHeroComparateur`,
  et le **dossier d'un membre** (`admDossier`). Panneaux de cockpit partout (fond noir, liseré et équerres
  d'or qui suivent l'arrondi, titres en petites capitales dorées), lignes à trait d'or au survol,
  pipeline des membres, courbe d'activité néon (`admAire`), posts en cartes (halo rouge si signalé).
  Dossier : challenges et financés **repliés par défaut** (`adminPlis`, résumé actifs / passés / cramés),
  dépenses limitées aux 8 dernières (`adminDepTout`). L'effet d'apparition au défilement (`jd-rv`) est
  coupé dans l'admin ; une carte de compte incomplète se dessine sur une copie normalisée.
- Suivi : `presence/{uid}` (`creeLe`, `vuLe`, `jours`, écrit une fois par jour
  par `admSuivreConnexion`) et `evenements/{AAAA-MM-JJ}` (compteurs `vue`,
  `guide`, `code`, `site`, `cmp` via `cpfCompter`, jamais pour les admins).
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

### Les logos des prop firms partout

`jdFirmeLogo(nom)` / `jdLogoHTML(nom,cls)` / `jdNomFirme(nom)` (dans `cpf-pf.js`)
trouvent le logo du comparateur pour un nom saisi n'importe comment (un `.jd-flogo` ne s'étire jamais : `flex-grow/shrink:0 !important`) ; dans
`index.html`, passer par `fNom()` / `fLogo()` (texte seul si le module n'est pas
chargé). La pastille `jdFirme` de `outils/design/v7.js` (barre défilante,
cartes, vue liste, fiche) affiche le logo.

### Création d'un compte depuis le comparateur (`wcf*`)

L'étape 1 de « + Ajouter compte » propose la prop firm (`#wiz-cf-f`, logos), la
formule (évaluation pour un challenge, financée pour Funded/Live, `#wiz-cf-p`)
et la taille (`.wcf-t`) issues de `cpfFirmes()` ; `wcfChoisir` remplit tout
(objectif, drawdown et son type EOD/trailing/statique, perte max du jour,
contrats, buffer, constance/cohérence/partage/payout en règles, prix) et un
récapitulatif `.wcf-recap` l'affiche. Le compte garde `acc.cpf={f,p,t,type,formule}` ;
à la validation, `wcfFinPour` trouve la formule financée qui va avec. À la
dernière étape, un interrupteur ajoute l'achat (prix avec code) aux dépenses de
la comptabilité. « Autre prop firm » (`_autre`) = saisie manuelle d'autrefois.

### La palette (⌘K) et l'aide des raccourcis (?)

La palette de commandes (`ouvrirPalette`, `.jdk`, dans `index.html`) et l'aide des
raccourcis (`.v2-aide`, `outils/design/v3.js` et `v3.css`) sont des plaques de verre
avec des **icônes au trait** (jeu `ICO` / `ICA` : accueil, cible, carte, live,
bouclier, calendrier, drapeau, compta, coffre, stats, firme, comparer, commu, globe,
couronne, soleil, plus, profil…), touches en pastilles de verre, ligne choisie avec
icône dorée et « ↵ ». Un compte montre le logo de sa firme. Les destinations de
l'aide (G puis la lettre) se cliquent aussi. Styles de la palette dans `v12.css`.

### Aucun menu déroulant natif (`outils/design/v10.js` et `v10.css`)

**Tous** les `<select>` du site (même dessinés plus tard par `innerHTML`) gardent
leur place, leur valeur et leurs événements, mais prennent l'habit de la maison
(`select.jd-sel`) et ouvrent la liste maison `.jd-cf-pop` : le `mousedown` natif
est bloqué, au doigt (`pointer:coarse`) le select ne prend pas le geste et le
document retrouve celui qui est sous le doigt, au clavier flèches = option
voisine, Espace/Entrée = la liste, Échap = ferme. Un select `data-jd-firme`
montre le logo de la firme (fermé et dans la liste). Les champs `<input list>`
perdent leur `datalist` native au profit de la même liste (logos pour
`propfirm-list`). Écrire un `<select>` normal suffit ; `data-natif` l'exclut.

### Verre liquide : cases à cocher, calendrier, horloge (`outils/design/v11.js` et `v11.css`)

Toutes les cases à cocher ont l'habit verre liquide (or quand cochées) en CSS
seul ; une case cachée pour un interrupteur maison reste cachée. Tous les champs
`type=date|month|time` gardent leur saisie au clavier mais ouvrent le calendrier,
la grille des mois ou l'horloge maison (`.jd-cal`, lundi en premier, « Aujourd'hui »,
« Effacer » si non requis, `min`/`max` respectés) : souris, doigt, clavier (Espace,
Alt+↓, F4 ; flèches, PageUp/PageDown, Entrée, Échap). La liste de choix (`.jd-cf-pop`)
partage la même matière. `data-natif` exclut un champ.

### Les messages de l'app (`outils/dialogue/alerte.js` et `alerte.css`)

Plus aucune boîte du navigateur pour un message : `window.alert` passe par
`jdAlerte(msg | {titre, texte, type:'ok'|'err'|'info', liste, apres, ok})`, une plaque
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

### La barre du haut : menu du compte et notifications (`outils/barre/`)
Recherche, cloche et photo sont **trois boutons ronds de 36 px** (34 sur mobile ; la recherche n'a plus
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
`#hud-moi-pop` : « Mon profil » (`openSettings`) et « Déconnexion » (`moiSortir`).
La cloche (`#hud-notif`, pastille d'or = non lues) ouvre `#hud-notif-pop` : demandes
d'abonnement (Accepter/Refuser), nouveaux abonnés, respects et commentaires sur mes
posts, signalements pour les admins — calculés depuis `public/`, `posts/`, `reports/`
(`notifRafraichir`, après la connexion puis toutes les 5 min) ; l'état vit dans
`users/{uid}.notifs` (le premier relevé ne notifie rien). Sources `barre.js` et
`barre.css`, injectées par `python3 outils/comparateur/injecte.py`. Ne pas mettre
« logout » dans un `onclick` de la barre (l'ancien thème vide ces boutons).
Les écritures de suivi (notifications vues, relevé) passent par `notifSauver` :
`window.jdSauverMuet` fait taire la pastille « Enregistré » des enveloppes de `saveUserData` (v3.js, v5.js).

### L'avatar par défaut

Sans photo, un membre a un avatar à **sa teinte** (`jdAvTeinte(uid)` / `jdAvStyle`, la même partout) :
dégradé profond, reflet, initiales blanches (`.jd-av`, `barre.css`) — barre du haut (`data-ini` sur
`.hud-stat`), menu du compte, Mon profil, Communauté (`sfAvatar`), admin (`adminAvatar`). Plus de disque doré.

### Le logo et le nom

Le symbole `#jd-seal` (webp 512 en `data:`, utilisé par la barre, le préchargeur, l'écran
d'accès, le bilan, l'onboarding) est le **taureau à cornes en or** choisi par l'utilisateur,
**sans aucune mention de sa source** (choix de l'utilisateur) ; favicon et apple-touch-icon en
PNG 180 (carré noir arrondi). Le nom s'écrit **MINOTOR TRADING** dans **la police d'Apple** (choix de l'utilisateur) : `--v-brand` de `v2.css` = `-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter…` — le vrai SF Pro sur Mac / iPhone / iPad, **Inter** ailleurs (chargée dans `#jd-polices` ; SF Pro ne peut pas être hébergée : licence Apple). Même pile pour `.au-mot` (`auth.css`) et la marque des certificats (`VC_MARQUE`, `certificat.js`). **Couleurs : MINOTOR en blanc** (dégradé blanc → ivoire), **TRADING et les filets en or** — pas tout en or (choix de l'utilisateur). MINOTOR en grand (600, espacé), TRADING en petites capitales espacées, lettres en `<i>`, centré entre deux filets d'or (`.hud-subtitle`, `.au-sous`, `.au-sous-b` dans `.au-nom-b`). **Partout le même logo** (choix de l'utilisateur) : barre du haut, préchargeur (MINOTOR blanc que balaie un reflet d'or, `.au-mot-b`), écran d'accès, onboarding (`.ob-marque`), bilan pour le comptable (`.cpb-marque`, TRADING lettre à lettre en `<i>`), certificats, et l'image de partage `og.png` — régénérée par `node outils/tests/og.mjs` (taureau `#jd-seal` lu dans `index.html`). Michroma reste chargée pour les titres des certificats (PAYOUT, CERTIFICAT). **Espacement des lettres** : la couche `v2zero` d'`injecte.py` le remet à zéro partout ; seul ce que déclare `v2.css` passe (couche `v2fort`) — un espacement voulu ailleurs (bilan, accès) se déclare donc dans `v2.css`. Logo de la barre : 44 px (36 px sur mobile), **sans filet entre le logo et le nom** (choix de l'utilisateur), animé comme sur l’écran d’accès (`.hud-halo` d’or qui tourne, `.hud-reflet` masqué par `--au-logo`, flottement `hudFlotte` ; rien en mouvement réduit). Sur mobile la barre ne garde que MINOTOR.

### L'écran d'accès et le préchargeur (`outils/auth/`)

`auth.css` et `auth.js`, injectés par `python3 outils/comparateur/injecte.py`.
**Préchargeur** (`#boot-overlay.au-boot`, actif dès l'ouverture) : une intro en motion
design pilotée par une seule boucle `auBoucle` (requestAnimationFrame) — braises d'or
sur canvas (`#au-braises` : convergence en spirale, éclats, braises qui montent),
taureau en **verre 3D** (`.au-l3` : le logo empilé en tranches le long de Z sur
24 px — dos translucide, 16 parois creuses dont seule l'arête est éclairée, or en
fusion au cœur, face givrée dont la lumière suit la rotation `--au-ryn`, liseré,
reflet, halo loin derrière, ombre au sol `.au-l3-sol`) qui surgit en 3D
(`.au-scene3d`, sans filtre ni opacité < 1 au repos : ils aplatiraient la 3D), déformé
par un filtre SVG (`#au-liquide`, `feDisplacementMap`, sur les tranches visibles) qui
se fige ; l'or monte aux deux tiers avec le chargement (`--au-p`) et remplit tout à la sortie, ondes de choc, trait de lumière,
rayons qui tournent, lettres de MINOTOR qui montent de leur fente puis balayées d'or,
message et fine ligne de chargement en bas (pas de compteur en pourcentage, choix de
l'utilisateur) ; au repos le logo tourne doucement (et suit la
souris), le reflet suit sa rotation. L'alpha du logo `#jd-seal` sert de masque
(`--au-logo`, posé par un petit script juste après le préchargeur).
`runBootSequence` le (re)lance ; `bootTerminer(fn)` déclenche la sortie quand l'intro
a joué (2,4 s au moins) et que le chargement a filé à 100 % : éclair, onde, éclat,
le logo plonge, et le site arrive en fondu (`body.au-arrivee` : barre, menu, vue ;
opacité et glissement seulement) ; `fn` est appelé à cet instant (l'écran d'accès
apparaît alors). Filet à 12 s. Aucun son. Mouvement réduit : un fondu.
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
**Google** : `doGoogle` (`GoogleAuthProvider`, fenêtre puis redirection si bloquée,
`getRedirectResult` pour les erreurs) ; un profil vide prend le prénom et le nom du
compte Google (`enterApp`). À activer dans la console Firebase (Authentication →
Sign-in method → Google) avec les domaines autorisés.

### L'onboarding et la visite guidée (`outils/onboarding/`, `outils/tutoriel/`)

**L'onboarding** (`onboarding.js` et `onboarding.css`, préfixe `ob`, état `OB`) remplace l'ancien `#onb-overlay` :
`enterApp` → `startOnboarding()` → `obOuvrir()` pour un compte neuf (`data.onboarded` faux) ; un compte installé ne le
revoit jamais (`obOuvrir({force:true})` seulement pour un essai). Plein écran `#ob` (z-index 2300, `data-casse="non"`,
dialogue modal, l'app derrière `inert`, page figée `html.ob-actif`) ; sous le préchargeur il attend que celui-ci ait cédé
la place (`.attend`). Verre gris du site, marque comme partout (taureau, MINOTOR blanc, TRADING en or), or rare : seul
« Continuer » est en verre doré ; un choix s'éclaire en verre clair avec une coche verte, un interrupteur actif est vert plein.
**Le parcours** — une idée par écran, quatre chapitres en haut (barre de progression par chapitre, « Étape N sur M ») :
**Bienvenue** (le logo en verre, « Ton cockpit de trader de prop firms. », trois idées illustrées par les scènes de la visite,
« Commencer ») → **Toi** : *Comment on t'appelle ?* (pseudo vérifié comme dans Mon profil — 3 à 20 caractères sans accent —,
photo recadrée 256 / 96 px, prénom), *Comment tu trades ?* (expérience en quatre cartes à barres, style Scalping / Day trading /
Swing), *Ce que tu trades* (NQ, ES, YM, RTY, CL, GC avec leur micro, plateformes du comparateur avec logos, fuseau du relevé
Tradovate) → **Tes comptes** : *Où en es-tu ?* (seule étape exigée : « Je débute », « Je viens d'acheter », « J'ai déjà des
comptes » ; « Je débute » saute les deux suivantes), *Chez qui tu trades ?* (logos du comparateur, « dès $X », « Une autre »),
*Tes comptes* (une carte par firme choisie — elles suivent l'étape d'avant, `obSemer` : une firme cochée en revenant reçoit sa
carte, une firme décochée emporte sa carte encore vide, un compte rempli ou une carte retirée à la main ne bougent plus —, une
seule ouverte à la fois : phase Challenge / Financé / Live, formule et taille du
comparateur — `wcfReglages` remplit objectif, drawdown et son type, perte max, contrats, buffer, prix avec code —, « Ajuster »,
nombre de comptes identiques et « Les lier ensemble », achat en comptabilité ; en cours : date d'ouverture et « Déjà réalisé » ;
« Autre » = saisie à la main) → **Tes règles** (routine, session ou horaires à soi, clip size − / +, mental : les textes de
`DSC_BIBLIO`) → **Communauté** (public / privé, classement, « Comparer les séances », story) → **Récapitulatif** (« Modifier » /
« Compléter » par section, « Créer mon espace ») → **l'arrivée** (« Bienvenue à bord, pseudo. », comptes créés, règles,
achats, profil ; « Lancer la visite guidée » ou « Explorer par moi-même »). Sur grand écran, **l'aperçu** « Ton espace se
construit » suit chaque choix (`obApercu`). Tout se passe (« Plus tard » : l'étape n'est pas appliquée) sauf la situation ;
« Passer la configuration » (confirmation `jdConfirmer`) crée tout de suite ce qui est saisi. Clavier : Entrée continue (sur une
carte : la choisit, puis continue ; Espace bascule), Échap revient, ← → entre les étapes hors d'un champ, flèches dans un groupe
de choix ; ⌘K et les raccourcis attendent. Un redessin qui suit un clic attend sa fin (`obApresClic`). Un message d'erreur
(`.ob-msg`, « Compte n°2 : choisis sa formule. ») s'efface dès que ce qu'il nommait est réglé.
**Le brouillon** (`OB.s`, version `OB_V`) est gardé à chaque geste dans `localStorage` `jd-ob:<uid>` et dans
`users/{uid}.obBrouillon` (écriture muette) : on reprend à la même étape, choix intacts (« On reprend là où tu t'étais arrêté »,
« Recommencer »). **Les données écrites** (`obEcrire`, en partant des données déjà là — l'ancien `finishOnboarding` repartait
de zéro —, sur une copie posée d'un coup à la fin : une erreur en route ne laisse rien à moitié écrit) : `profil.prenom` / `photo` / `mini`,
`social.pseudo`, `social.tags` (style et contrats, s'ils sont vides), `social.prive` / `visible` / `cmp` / `story` ;
`setup = {instrument, clipSize, experience, styles, instruments, plateformes, firmes}`, `tvFuseau` ; les comptes (`ACC-NN-C` /
`-F`, forme de `createAccountFromWizard` : `cpf`, `rules`, `drawdown`, `ddType`, `dailyLoss`, `clipSize`, `buffer`, `live`, noms
par `assurerNoms`, « Déjà réalisé » = première séance « Reporté à la création du compte »), leurs achats dans
`accounting.expenses` (reliés par `lot`), les comptes identiques liés dans `data.liens` ; les règles dans `risk.regles` (comme
la Discipline les écrit : `{id, label, desc, accounts:[], jours:[]}`) et l'ancienne liste `data.rules` gardée d'accord ;
`hasChallenge`, `hasFunded`, `onboarded=true`, `onboardedAt` ; le brouillon effacé ; `socPublier()`. Règles passées : la
Discipline garde ses règles de départ. Test : `onboarding.mjs`.

**La visite guidée** (`tutoriel.js` et `tutoriel.css`, préfixe `tu`, état `TU`) : `tuOuvrir()` — après l'onboarding
(« Lancer la visite guidée »), puis depuis **Mon profil → Préférences** (« Revoir la visite » / « Reprendre la visite »,
`profilVisiteHTML`), **la palette ⌘K** (« Visite guidée ») et **l'aide ?** (« Revoir la visite guidée », `v3.js`). Un projecteur :
`.tu-trou` (son ombre fait le voile, la découpe arrondie glisse d'une cible à l'autre, une grande cible n'en montre que le haut),
`.tu-lien` éclaire l'entrée du menu de la page montrée ; une bulle de verre (`.tu-bulle`, dialogue modal, focus gardé dedans,
l'app `inert`) avec une petite scène animée par étape (`tuIllu`, aussi utilisées par la bienvenue de l'onboarding), titre, texte,
progression, Précédent / Suivant, « Passer la visite ». Vingt et une étapes (`tuEtapes`) : bienvenue, le menu, Tableau de bord, Mes
comptes (puis une carte de compte, ou « Ajouter compte »), Ma journée (puis la Discipline), Ma progression (puis le calendrier),
Mon argent (puis la comptabilité), Prop firms (puis le comparateur), Communauté (l'entrée du menu, puis **le pupitre en direct** `#cm-seuil` de la vue ouverte : instruments sans montant et les quatre rubriques), la recherche ⌘K,
les notifications, le menu du compte, la bande défilante (ou ce qu'elle montrera), les raccourcis, la fin (« Ajouter mon premier
compte », « Poser l'équation du risque », « Ouvrir le comparateur », « Régler ma Discipline »). Elle ouvre la vue à montrer et
ramène à celle de départ (le menu replié le redevient). La vue montrée est posée tout de suite sous le voile (`tuPoser` termine
ses animations d'arrivée : sinon la cible, encore en train de glisser, serait cadrée trop haut, sous la bande défilante) ; une
cible redessinée (un enregistrement) est reprise par le suivi ; sur un écran peu haut, la bulle d'une grande cible laisse son
illustration (`.compacte`) avant que le projecteur ne coupe la cible. Sur téléphone (< 760 px) le menu latéral s'ouvre pour les
étapes du menu et la bulle se pose en bas (sans son illustration si elle couperait la cible). Clavier : ← → (Entrée), Échap ; les raccourcis de l'app attendent. **`data.tutoriel`** =
`{v, etat ('en-cours' | 'interrompu' | 'plus-tard' | 'termine'), etape, vues, debut, maj, fin, n, rappel}` (écritures muettes) :
une visite interrompue reprend à son étape (« Reprendre · chapitre N/21 » ou « Recommencer ») ; une visite en pause ou remise à
plus tard se rappelle une fois, discrètement (`tuRappel`, appelé par `enterApp`). Test : `tutoriel.mjs`.

### La comptabilité (`outils/compta/compta.js` et `compta.css`)

Les vues `compta-global` (« Vue globale ») et `compta-mensuel` (« Mois par mois »)
n'ont plus qu'un hôte (`#cp-g`, `#cp-m`) dessiné par `cptaVue(kind)` (appelé par
`renderGlobal` / `renderMonthly`) : en-tête (période Tout / 12 mois / années, ou
‹ mois › et « Ce mois-ci », boutons + Dépense / + Payout), rail des mois (une
colonne par mois, payouts en haut, dépenses en bas, clic = mois), **bilan net**
(net, « pour 1 $ investi », barres encaissé / dépensé, état de rentabilité, petite
courbe du net cumulé, écart avec le mois d'avant), quatre tuiles (payouts reçus,
dépenses, **réussite** lue sur les comptes eux-mêmes quand la ligne d'achat les
nomme — validé, cramé, en cours, financé payé — sinon sur les cases, part des
firmes = demandé − reçu), le graphique `renderMoneyChart`, une carte par prop
firm (net, barres, ×ROI ; un clic filtre le journal), puis le **journal** :
onglets Dépenses / Payouts, recherche, filtre de firme, CSV (`cpCsv`, « ; »), du
plus récent au plus ancien, rangé par mois (`registreLignes`), 25 lignes puis
« Afficher plus ». Les lignes restent celles d'`expensesTableHTML` /
`payoutsTableHTML` (`data-id` sur chaque `tr`). Une dépense « Activation… »
n'est pas un compte acheté (`cpAchat`). État dans `CP` (période et onglets gardés
dans `localStorage` `jd-cpta`). Les chiffres montent à l'arrivée (`window.cpEntree`
posé par `switchView`). Injecté par `python3 outils/comparateur/injecte.py`.
Test : `compta.mjs` (et 390 844).
**Refaite façon salle de contrôle** (choix de l'utilisateur : « beaucoup mieux visuellement, des animations ») :
le bilan et les tuiles ne font plus qu'**un pupitre** `.cp-salle` (`.cp-hero`, `pos` / `neg` / `nul` → `--t`, blanc
quand le net est nul) — **même verre gris que les cartes du reste du site** (`--lg-*`, comme la grille du calendrier, les cartes des firmes, le graphique et le journal ; pas de noir plein, choix de l'utilisateur), sol en perspective qui défile, halo qui suit la souris, faisceau, **mot géant** en
contour (« Bilan », l'année, « 12 mois » ou le mois), point « en direct » ; à gauche le net en grand (`.cp-net`, qui
compte), « pour 1 $ investi », barres Encaissé / Dépensé, état de rentabilité ; à droite **la courbe du net cumulé**
(`cpSeries` → `cpCourbeHTML` : un point par mois — ou par jour en « Mois par mois » — qui a bougé, viseur `.cp-c-x` et
bulle `.cp-c-tip`) et **le code-barres** (`cpCodeHTML` : payouts au-dessus de zéro, dépenses en dessous ; survol =
le point de la courbe ; clic en vue globale = ce mois dans « Mois par mois »). Cinq instruments sans cadre (`data-carre`) :
payouts reçus et dépenses (12 dernières colonnes en mini-barres `.cp-mb`), **pour 1 $ investi** (jauge et trait du
seuil de rentabilité `.cp-jg`), réussite (anneau), part des firmes. **Par prop firm** : carte de verre au liseré du haut
vert / rouge, rang en filigrane (`.cp-f-rg`), logo, comptes · payouts, ×ROI, net en grand qui compte, **balance**
`.cp-f-bal` (dépensé en rouge vers la gauche, reçu en vert vers la droite, depuis un axe central), % validés et
payés ; elle s'incline vers la souris avec un projecteur (`cpLier`). **Animations** (`cpAnimer`, à l'arrivée, au
changement de période ou de mois — pas quand on filtre une firme ou qu'on cherche) : mot qui se resserre, sol qui
se pose, courbe qui se trace, barres qui poussent, chiffres qui comptent, instruments, firmes et lignes du journal
en cascade ; changer de mois tourne la page (`cp-glisse-d/g`). Rien en mouvement réduit.
**Le centre d'ajout** (`outils/compta/ajout.js` et `ajout.css`, `cpaOuvrir(onglet, kind, mode)`) :
boutons « Importer », « + Dépense » et « + Payout » de l'en-tête (« + Ligne » du journal = ligne vide
d'autrefois). Deux modes (`CPA.mode`, bascule Dépenses / Payouts dans l'en-tête de la
fenêtre). **Payouts** : saisie rapide (logos, comptes financés/Live de la firme en
pastilles — `cpaComptesFinances` —, date, **demandé** ou **reçu** : l'autre se calcule avec
`splitDefaut` ; la ligne garde le demandé saisi et sort du compte par
`cptaLigneVersCompte`), reçus & certificats, tableau collé ; pas d'onglet « Depuis mes
comptes ». **Plusieurs comptes** : les pastilles se cochent (`CPA.p.comptes`, noms),
un groupe linké se coche d'un clic (`cpaGroupes`, `cpaPGroupe` → « Montant global du
groupe » par défaut) ; « Même montant pour chaque compte » ou « Montant global »
réparti à parts égales (`CPA.p.rep`, `cpaPParts`) ; une ligne de lot par compte.
**Profit split** saisissable (`CPA.p.split`, sinon `cpaSplit` du comparateur, compte
par compte) : avec un reçu seul, il suit la ligne (`row.split`).
**Payout groupé** (choix de l'utilisateur) : plusieurs comptes cochés = **un seul** payout au lot
et **une seule ligne** en comptabilité (« Payout groupé · nom du groupe », sinon « N comptes » ;
`row.comptes` = noms, `row.groupe` = id du groupe linké). Chaque compte en reçoit sa part
(`cptaGroupeVersComptes` : reçu partagé à parts égales `cptaPart`, demandé de chacun selon son
profit split, ou le demandé saisi partagé ; retraits `groupe:true`, liés par `cpta`, tous
recréés à chaque modification ; `cptaLiensDe` = tous les liens d'une ligne). Le registre montre
une pastille « 🔗 N » (bulle : les comptes) ; changer le compte de la ligne la rend simple ;
la supprimer retire toutes les parts ; sur la fiche, une part s'affiche « Payout groupé » et ne
se retire pas seule (fenêtre qui renvoie au registre). Test : `paygrp.mjs`. **Plus de cases « Validé / Payout »** : une colonne **Statut** (`cpStatutHTML`) — pastille lue
sur le compte que la ligne nomme (`cpIssue` : En cours, Validé, Cramé, **Payé ×N** avec le
nombre et le total des payouts du financé ; lien vers la fiche), ou choisie à la main pour un
ancien compte non suivi (`cpStatutMenu`, champ `statut`, validated/paidOut gardés d'accord),
« À préciser » sinon (hors du taux de réussite) ; le menu propose aussi de **relier** la ligne
à un compte suivi de la même firme sans ligne d'achat (`cpRelier`). Test : `cpstatut.mjs`.
Le journal n'a plus de colonne Commentaire (le commentaire reste dans les
données et la recherche ; il titre un lot). Test : `cpapay.mjs`. Tout arrive dans un **lot** (`CPA.lot`, à droite) qu'on relit, corrige
(crayon), puis « Enregistrer » ; un doublon probable (même jour, montant, firme, ou n°
de facture) arrive décoché. Quatre onglets : **Saisie rapide** (logos du comparateur,
formule, taille avec prix à code, type, quantité ×N, « Chaque mois » jusqu'à un mois),
**Factures & reçus** (PDF par pdf.js 3.11.174 de cdnjs, photos et PDF scannés par
Tesseract.js 5.1.1 de jsdelivr, chargés à la demande ; `.txt`/`.eml` ; texte d'un mail
collé — `cpaAnalyser` trouve firme, total, date, taille, quantité, type, n° ; en € →
converti au taux par défaut ; tout reste dans le navigateur ; les factures vont au
coffre-fort avec `doc:'facture'`, hors « Montant justifié »), **Coller un tableau**
(Excel, Sheets, Notion, CSV ; colonnes reconnues par l'en-tête ou le contenu) et
**Depuis mes comptes** (`cpaComptesSansAchat` : comptes sans ligne d'achat, au prix du
comparateur ; aussi proposé par un bandeau doré sur la page). Un achat ×N donne N lignes
reliées par `lot` ; le journal montre un lot (ou des achats identiques : `cpGroupeCle`)
en une ligne « ×N » repliée (`cpLotEntete`, `cpLotBasculer`), avec un prix commun
(`cpLotPrix`) et la suppression du lot. Glisser des fichiers sur la page ouvre l'onglet
Factures. Test : `cpaj.mjs` (factures factices dans `outils/tests/factices/`, CDN
servis par curl ; et 390 844).

**Le bilan pour le comptable** (`outils/compta/bilan.js` et `bilan.css`, bouton « Bilan » de
l'en-tête, `cpbOuvrir`) : réglages à gauche (période : années, 12 mois, tout, ou de tel mois à
tel mois ; nom ; taux 1 € = … $, par défaut `B30_TAUX_DEFAUT` ; sections en interrupteurs ;
note), aperçu A4 à droite. Le document (`cpbDocHTML`) : bandeau noir et or (logo `#jd-seal`,
MINOTOR en Cinzel), papier clair, synthèse en $ et en €, demandé / part des firmes, mois par
mois (barres + tableau), par prop firm, dépenses par nature (`cpbNature` d'après le libellé),
détail des dépenses et des payouts, justificatifs du coffre-fort, note. « Enregistrer en PDF »
= impression du navigateur sur `#cpb-print` seul (`html.cpb-imprime`, `@page` A4, numéros de
page, `color-scheme:light`) ; « Lignes en CSV » = un fichier daté. Test : `bilan.mjs`
(PDF dans `shots/bilan.pdf`).

### L'accueil (`outils/accueil/accueil.js` et `accueil.css`)

Le bandeau « Bonjour » (`.home-hero` : salut, date, bénéfice net global, « Voir autrement » /
« Repères ») **ne se touche pas** (choix de l'utilisateur), sauf le **bouton « Mode Trading »** (`#mt-lance`, sous la phrase, sans sous-titre) et la **phrase du jour** demandée ensuite
(`#home-quote`, `a2Phrase` : motivation pour la vie en général, pas seulement le trading — `A2_PHRASES`
= [texte, auteur] : citations à l'auteur vérifiable (sinon sans auteur) et phrases sans auteur ; une par jour
de Paris, ordre mélangé, toutes vues avant qu'une revienne ; grand guillemet d'or, Cormorant Garamond
italique — `#jd-police-citation` —, auteur en or, pas de cadre) ; `renderHome` le remplit — le bénéfice net a
son sélecteur **Ce mois · Cette année · Depuis le début** (`homeNetRendre` / `homeNetPer`, `homeFiltre.mode`
= mois / annee / tout, gardé dans `jd-home-filtre` ; seul le bandeau se redessine). **Sous le net** (refait à la demande de l'utilisateur, seule autre partie touchée) : l'opération du net sur une plaque de verre `.hn-eq` (Payouts reçus − Dépenses, puis « Pour 1 $ dépensé : $X reçus », fil vert / rouge de leur part en bas) et la ligne des repères `.ech2` (`echHTML`) : « Ton net te paie : mois de loyer ×35 · Voyage 40 % » (`echFait` : net de la période en € — taux Before 30 ou défaut — ÷ prix du repère ; ×N = N fois, sous une fois la part déjà payée en %, jamais « 0,4 » qui ne se comprend pas) ; chaque repère est un **médaillon** (`echAnneau`, `.ech3`, choix de l'utilisateur) : anneau d'or de 52 px qui se remplit de la part payée à l'arrivée, chiffre au centre, libellé dessous ; plein (×N), il brille et sa bague de crans tourne (rien en mouvement réduit), crayon → fenêtre maison `echOuvrir` (libellé, prix en €, « Ton net paie » en direct, phrase qui explique le calcul, idées toutes prêtes, rien d'enregistré avant « Enregistrer ») ; sans repère : bouton « Traduire mon net en choses concrètes ». Plus de boutons « Voir autrement » / « Repères » (`echAlt`/`echEdit` retirés). `renderHome` appelle ensuite `acc2Rendre(data)`, qui dessine l'hôte
`#acc2` : **Le trésor** (le bandeau arc-en-ciel « Équation du risque » qui le précédait est retiré, choix de
l'utilisateur : l'équation est dans le menu, rubrique Ma journée) — **même pupitre que le trésor du coffre-fort** (choix de l'utilisateur : `.a2-tresor.vt-salle`, sol en perspective,
halo `vtLier`, mot « Coffre » ; la porte `vtCadranHTML` à gauche, à droite les 12 derniers mois en grand `.vt-tr-n` et la vitrine,
en bas la bande de cinq instruments `.vt-ks` — moyenne, record, le dernier, rythme, pour 1 $ investi ; styles du coffre étendus
à `#acc2` dans `coffre.css`) — le coffre (cadran SVG : total au centre, les 12 derniers mois en
aiguilles d'or, anneau de l'objectif de payout `homeMilestones.payout` fixé par `a2Objectif` →
`jdDemander`), quatre **tuiles vivantes** (`.a2-tk`, choix de l'utilisateur : « trop plat ») — icône teintée qui respire, couleur par sens (vert = ce qui rentre, bleu = la moyenne, vert / rouge selon la rentabilité), montants qui comptent à l'arrivée (`vt-compte`), et un petit graphique : 12 derniers mois en barres, moyenne et dernier en jauge sur le record, « pour 1 $ investi » en jauge avec le seuil de rentabilité —, **la vitrine** (un
certificat gravé par payout, du plus récent, « Record » sur le plus gros, défilement `a2Vitrine`),
(la part de chaque prop firm en barre est retirée, choix de l'utilisateur) ; **Tes comptes en cours** (une
carte par compte, `a2CarteHTML`, **en instrument de bord** (choix de l'utilisateur : plus de demi-cercle) : verre gris
du site, liseré du haut vert en gain / rouge en perte / violet live, taille géante en contour (`.a2-ca-mot`), logo, nom,
phase ; **cadran** (`.a2-an`) : 48 crans qui s'allument jusqu'à l'avancement vers `objectifGlobal`, anneau complet et
point de tête qui respire, drawdown restant `ddEtat` en fin anneau intérieur (rouge sous 25 %) ; P&L au centre qui
compte (`.a2-nb`) ; **courbe du compte** (`.a2-ca-sk`, P&L cumulé par séance, `c.serie`) ; bande de trois instruments
à filets : Reste (challenge) ou Payouts ×N (financé), Drawdown (sinon % de séances gagnantes), Séances ; inclinaison et
projecteur au survol (`a2LierCartes`) ; filtre Tous / Challenges /
Financés / Live `a2Filtre` (gardé dans `jd-acc2-f`, caché s'il n'y a qu'une phase) ; 7 cartes puis
« + N, voir tous » ; moins de 4 cartes → carte « Ajouter un compte » ; clic = fiche ; en tête deux pastilles :
% de challenges validés (sur les terminés) et % de financés payés, lus par `cpIndexComptes` — l'ancien
entonnoir « De l'achat au payout » est retiré, choix de l'utilisateur) ; **Tes séances** (30
dernières tous comptes confondus, **en cinq cartes vivantes** `.a2-st` : Gagnantes en anneau, Net qui compte avec sa
courbe, Série en cours en pastilles, Meilleure, Pire ; barres vert / rouge qui poussent dans une carte de verre et les
5 dernières en petites cartes à liseré vert / rouge, en cascade) ; **le mois en grand** (`#kal-home`, toute la largeur :
`kalAccueil` → `kalMoisHTML(k,{accueil:true})`, le format de la page Calendrier sans relief, un clic
sur un jour l'ouvre dans le calendrier) ; **Tes objectifs** seulement s'il y en a (semaine et mois **en cours**,
`objCleAuj`), **refait au niveau du reste** (choix de l'utilisateur : « un truc exceptionnel » ; `a2ObjectifsHTML` →
section `.a2o`, `data-carre`, plus de `hobjBloc` ni de `#h-objw` — `renderHomeGoals` est redéclaré par le module et
redessine le bloc seul) : un **pupitre** comme le trésor (`.a2o-haut` : sol en perspective teinté par l'ensemble — vert si
tout est gagné ou en avance, rouge s'il y a du retard, blanc sinon —, halo qui suit la souris, mot « Objectifs » géant en
contour), en-tête « Tes objectifs » + nombre + phrase (« Tu tiens le cap : 2 atteints sur 6, aucun en retard. », « 1
atteint sur 6 · 2 en retard sur le rythme · 1 plafond dépassé. »), « Tout voir » ; puis **une plaque par période** sans
cadre (`a2oPlaqueHTML`, bande à filets, liseré du haut à la couleur de l'état) : cadran à 48 crans qui s'allument jusqu'à
l'avancement (`objBilan().prog`) et **anneau intérieur du temps écoulé** (séances passées / séances de la période), le %
qui compte, « Cette semaine » + S42 / « Ce mois-ci » + Octobre, dates, état en pastille (Semaine gagnée, En avance, En
bonne voie, À rattraper ; période close : Partielle / Manquée), **les séances de la période en crans** (passées, aujourd'hui
cerclé, à venir ; lettres L M M J V pour la semaine, un écart à chaque lundi pour le mois) et **la série** (`objSerie`,
« 2 semaines gagnées », et les huit dernières périodes en pastilles vert / argent / rouge, la courante cerclée ; flamme
verte quand la série vit) ; une période sans objectif = plaque d'invitation « Fixer le cap du mois » ; puis, par période,
**une carte-instrument par objectif** (`a2oCarteHTML`, au dessin des cartes de compte : liseré, logo de la firme `fLogo`
ou icône de la mesure `OBJ_SRC_ICO`, nom sur deux lignes au plus, portée sans répéter la mesure, état en pastille et %,
cadran à 48 crans avec **le repère du rythme** — trait blanc là où il faudrait en être aujourd'hui, ce qu'un plafond
autorise à ce jour —, valeur / cible qui comptent, une valeur négative en rouge, période en contour « S42 » / « OCT »,
**courbe du cumul** jour par jour avec la ligne du rythme en tirets, la cible en pointillés et aujourd'hui ; une mesure
comptée à l'instant a des crans ou une barre ; **bande de deux instruments** : Reste / Marge / Au-delà / Dépassé de, puis
Par séance (un montant, ou une saisie libre d'au moins 1), Au rythme actuel, Atteint le, ou Échéance) ; ceux qui demandent
un geste d'abord (en retard, puis en cours, en avance, atteints) ; 7 cartes puis « + N » ; « Ajouter un objectif »
(`a2oAjouter` : la bibliothèque de la période) **seulement pour compléter une rangée** (`a2oAjoutRegler`, au
redimensionnement : jamais seul, jamais au téléphone). Couleurs (`a2oEtat`) : **vert** atteint / plafond tenu / en avance,
**rouge** en retard / manqué / plafond dépassé, **argent** en cours (dans le rythme, dans les clous, cible à fixer) — pleines,
**pas d'or** (contour de focus et survol de « Tout voir » blancs). Un clic sur une carte = l'objectif dans la page Objectifs
(`objAller(per, k, id)` : sa carte vient au milieu et s'allume) ; sur une plaque = la période ; « Tout voir » = la semaine
(le mois s'il n'y a rien cette semaine). **L'arrivée** (`a2oLier`) : à chaque venue sur l'accueil (`window.a2oEntree`, posé
par `switchView`, et au premier rendu), chaque morceau (`.a2o-u` : le haut, chaque carte) paraît quand on le voit — ce qui
est à l'écran tout de suite, le reste caché (`.a2o-att`) jusqu'à ce que l'IntersectionObserver le montre (`.a2o-in`) : le
haut se pose, le sol s'incline, le mot se forme, crans un à un, anneaux qui se tracent, point de tête qui se pose, séances
et série qui paraissent, courbe qui se dessine, chiffres qui montent (`a2oCompter`) ; pas à chaque enregistrement ;
inclinaison et projecteur au survol, halo du pupitre. Rien en mouvement réduit (rien n'attend). Au téléphone (≤ 640 px)
la carte se **couche** (cadran et valeur à gauche, courbe à droite) ; cibles d'au moins 40 px (≤ 860 px ou au doigt).
Sous le nouveau design, les ombres et le contour de focus passent en `!important` sous `#acc2` (la couche v2 les retire,
`html.v2 :where(body *:not(canvas)){box-shadow:none!important}`). Bulles maison `.a2-tt` (`data-a2`, survol ou toucher). Plus de
lingots 3D (`v5.js` ne les pose plus : il lui faut `#h-milestones`, retiré), plus de « Suivi du
jour », « Argent réel », « Flux », grille de cartes ni filtre de période. Pas de bento.
Test : `accueil.mjs` (et 390 844).

### La Discipline, ex-Risk Management (`outils/discipline/discipline.js` et `discipline.css`)

Le menu « Risk Management » s'appelle **Discipline** (vue `risk`, `#nav-risk`, palette, aide, calendrier :
couche « Discipline »). La vue n'a plus qu'un hôte `#dsc`, dessiné par `dscRendre` (appelé par `renderRisk`) :
en haut le jour (‹ › , « Aujourd'hui », `DSC.date`), le titre (« Aujourd'hui, as-tu tenu parole ? », « Le bilan
du… », « Ce qui t'attend demain »), « Configurer » et « Tout est respecté », l'anneau du jour (vert si
parfait), trois tuiles (série de jours parfaits — un jour sans bilan ne la casse pas —, moyenne et jours
parfaits sur 30 jours) ; puis une carte **« Pour tous les comptes »** et **une carte par compte** (logo, phase,
mini-anneau, « Tout cocher », « Régler », petite croix en haut à droite `dscEffacerCarte` qui efface les règles
de la carte après confirmation — un compte : ses règles propres, ses horaires et sa taille ; « Pour tous » : les
règles générales) où l'on coche le soir (`dscCocher`, cases d'or) ; **le mot du soir**
(la conclusion ; plus de boutons de verdict, choix de l'utilisateur : le verdict Respecté / Partiel / Non
respecté suit toujours les cases — `vAuto` — et s'affiche en pastille sous l'anneau) ; les **cinq dernières semaines** (clic = le jour) et **règle par règle** (30 jours,
de la plus difficile). Un jour parfait = toutes les cases, ou jugé « Respecté ». `openRiskDay(k)` ouvre la
Discipline à cette date (`dscOuvrirJour`) ; l'ancienne vue `riskday` n'est plus utilisée.
**Données** (inchangées pour l'historique) : `data.risk.days[iso] = {checks, conclusion, verdict, vAuto}` ;
`data.risk.comptes[n] = {horaires, clip, parJour}` (fenêtres horaires et contrats max d'un compte, exception
par jour de la semaine) ; **`data.risk.regles`** = une seule liste `{id, label, desc, accounts (vide = tous),
jours (vide = tous)}`, reprise une fois des listes par jour de la semaine d'autrefois (`dscRegles`, ids
gardés). `riskItems(k)` → `dscItemsDe` (un compte non actif sort, sauf d'un jour où il a été coché).
**« Configurer »** (`dscCfgOuvrir(mode, sel, onglet)`) : la fenêtre de verre du centre d'ajout (classes
`cpa-*`, `#dsc-cfg`) — bascule **Tous les comptes / Par compte**. Onglets (choix de l'utilisateur) : **Règles**
(la bibliothèque, ouverte par défaut) et **Mes règles** (créer les siennes : libellé, précision, jours L…D en or),
les mêmes des deux côtés ; par compte, d'abord **Choix du compte** (pastilles des comptes actifs par phase, groupe
linké d'un clic, « Continuer vers les règles » ; les autres onglets rappellent les comptes choisis `.dsc-pour`,
« Changer »). Plus d'onglet « Horaires & contrats » (choix de l'utilisateur) : les fenêtres et la taille d'un compte
se règlent dans **Règles** (sessions, tes propres horaires, clip size) ; plusieurs comptes reçoivent les mêmes
réglages ; les exceptions par jour d'autrefois (`parJour`) restent appliquées. La bibliothèque **Règles**
(`DSC_BIBLIO`, choix de l'utilisateur), dans cet ordre : **Routine** (seulement « Équation du risque remplie » et
« Journal de trading rempli »), **Horaires** (`DSC_SESSIONS`, heure de Paris : Session Européenne 09:00 → 15:30,
Session US 15:30 → 22:00, Session Asian 00:00 → 09:00, avec la part des trades prise dans chacune — heures d'entrée
des carnets ramenées à Paris — et **« Tes propres horaires »**, saisis à la main : `dscHorairesPersoHTML`, de / à,
« Ajouter », ceux déjà posés en pastilles avec une croix), **Clip size** (un réglage **− / +**, `dscClipHTML`, « Ajouter » / « Mettre à jour » /
« Réglé » ; pour tous les comptes, une seule règle « N contrats au maximum », mise à jour sans doublon ; dessous la
répartition des trades par taille — un clic règle la valeur —, le clip habituel, le plus gros pris et ce qui est déjà
réglé, `dscTrading`), puis **Mental** (seulement « Pas de revenge trading » et « Pas d'overtrading ») ; risque et
exécution retirés. Par compte, un clic règle la fiche des comptes choisis ; pour tous les comptes, il devient une
règle) ; à droite **la checklist du soir** des **jours choisis — plusieurs à la fois** (`DSC.cfg.jours`, pastilles L…D et
Tous / Semaine / Week-end ; tous par défaut) : l'aperçu les réunit (une règle qui ne vaut pas pour tous porte ses
jours en petit) et **tout ce qu'on ajoute vaut pour ces jours** (`dscJoursRegle` ; une même règle déjà là gagne ces
jours ; sessions, tes horaires et clip size d'un compte vont dans les exceptions de ces jours, `dscFichesJours`) ;
« Enregistrer mes règles » ; Échap ou × avec des changements → `jdConfirmer`. Test : `disc.mjs` (et 390 844).

### Le Mode Trading (`outils/trading/trading.js` et `trading.css`, son assistant `assistant.js` et `assistant.css`)

L'écran qu'on garde ouvert pendant la séance (sur un deuxième écran ou à côté de la plateforme). Le
bouton **« Mode Trading »** du bandeau « Bonjour » (`#mt-lance` : petite plaque aux coins de 16 px et au liseré de la grande carte, voile de verre teinté d'or, fil d'or au pied, reflet au survol ; pour tous, sans sous-titre — choix de
l'utilisateur) ouvre `mtOuvrir` : `#mt`, une salle plein écran au-dessus de l'app (z-index 2200, sous les
fenêtres `cpa-ov` et `jda-ov`), page derrière figée (`html.mt-actif`). Barre du haut : heures de Paris et de
New York, état du marché (`mtMarche` : avant l'ouverture US, séance, pause des futures, fermé, férié lu dans
l'agenda), formats **Mur** (grille de 12 colonnes) / **Colonne** (une colonne de 560 px). **Les blocs se posent librement** (choix de l'utilisateur) : on les attrape par leur titre (ou la poignée qui apparaît en haut au survol) et on les pose où l'on veut — une ombre à la couleur du bloc tenu montre la place, les voisins se poussent et tout se tasse vers le haut (`mtTasser`) ; le coin et les bords les redimensionnent (`.mt-rz`, rangées de 8 px, `MT_U`) ; double-clic sur le coin = la hauteur suit de nouveau le contenu (`auto`, remesurée par `mtSuivre` et un `ResizeObserver`) ; au clavier, la poignée : flèches = déplacer, Maj + flèches = taille ; Échap pendant un geste annule. Disposition par format `{blocs:[{b,x,y,w,h,auto}], caches}` (`mtDispoPropre` reprend l'ancienne en colonnes), positions écrites par `mtDisposer`. Sous 860 px, les blocs s'empilent. **Personnaliser** : masquer (les masqués attendent en pastilles à point de couleur), Verrouiller la disposition, bandeau des marchés, Rétablir ; sur mobile, monter / descendre. Plein écran (`requestFullscreen` sur la page entière, pour garder les fenêtres de l'app), Quitter
(Échap). L'écran ne se met pas en veille (Wake Lock). **Alertes visuelles seulement** (pas de son) : cadre ambre
à 5 min d'une annonce à fort impact (`html.mt-alerte-5`), rouge à 1 min (`mt-alerte-1`), compte à rebours dans
le titre de l'onglet. Bandeau des marchés (NQ, ES, YM, RTY, VIX, dollar, 10 ans, or, pétrole, BTC, différés).
**Une couleur par bloc** (choix de l'utilisateur, « comme les firmes dans Cycles ») : `MT_BLOCS[b].c` (teinte) et `.cp`
(force du contour), posés en `--mt-c` / `--mt-cp` par `mtCouleur(b)` sur le bloc, l'ombre de dépôt, la pastille d'un
masqué et la ligne du briefing qui y mène ; tout en découle (`--mt-ct` texte teinté, `--mt-ci` icône) : contour
`color-mix(in srgb, --mt-c --mt-cp, blanc 12 %)` (plus fort au survol, au focus et pendant un geste), liseré lumineux du
haut, lueur dans le coin, tuile de l'icône, titres des sous-parties, poignée, coins de redimensionnement, barre de
défilement, pointillés de Personnaliser, onglet choisi dans l'en-tête. Palette : **briefing argent `#DCDFE5`** (30 %),
**chrono violet `#A852F1`** (68 %), **comptes magenta `#FD6CD4`** (47 %), **discipline lavande `#C2B5FD`** (37 %), **fil
orange `#F87103`** (52 %), **niveaux azur `#74B2F8`** (42 %), **mouvement rose `#FDBDD7`** (33 %), **la Fed vieux rose
framboise `#A96A82`** (68 %, la teinte des taux d'autrefois), **les obligations US sépia `#9E7E60`** (60 % ; le papier des
titres du Trésor, la seule teinte encore libre hors des verts et des cyans : ΔE ≥ 20,7 avec tous les blocs et les états,
OKLab 0,086 avec la Fed, contour 3,06:1), **poids lourds bleu
`#4F76E2`** (68 %), **carte acier `#8990A3`** (54 %) — CIEDE2000 ≥ 18 entre deux blocs (OKLab ≥ 0,08), aucun voisin de la
disposition par défaut sous 18 ; ni vert des gains, ni rouge des pertes, ni ambre / or, ni turquoise ; teintes à ≥ 4,5:1
sur la plaque, contours réglés bloc par bloc à ~3,1:1. Le texte courant reste blanc / gris ; les états gardent leurs
couleurs (ambre / rouge des alertes, chiffre qui tombe ambre au-dessus / bleu clair en dessous, vert / rouge des P&L) ;
le fond de la salle est neutre. Plus d'or que la marque et l'action principale (« Terminé », « Poser mes règles »).
**Mise en page** : en-tête identique partout (tuile d'icône colorée de 34 px, titre 15 px qui garde sa ligne — la pastille
passe dessous plutôt que de le couper —, sous-titre 12 px, **une seule** pastille d'état à droite `.mt-b-x` : « dans
03:56 » ambre / rouge selon la phase, « Choisir · 3/39 », « 1/6 », filtre du fil, « Différé ~13 min », « 5 sur 8 en
hausse ») ; corps 13,5, méta 12, étiquettes 11,5, chiffres Geist alignés, espacements de 4 en 4 ; sous-parties
`.mt-st` titrées dans la couleur du bloc avec un filet, séparées par des filets fins (plus de cartes dans les cartes) ;
chaque bloc est un conteneur (`container-type`, `mtb`) : son contenu suit **sa** largeur (comptes en 2 × 2 sous 440 px,
niveaux côte à côte dès 600, colonnes du tableau qui se retirent). Disposition par défaut (`MT_DEF`, Rétablir) : Mur =
le briefing en bandeau sur toute la largeur, puis chrono (et son calendrier) + niveaux + mouvement | comptes + discipline +
poids lourds + carte | fil + obligations + Fed ; Colonne = chrono, briefing, comptes, discipline, fil, obligations, Fed,
niveaux, mouvement (poids lourds et carte masqués). Une ancienne disposition avec « Les taux » (`taux`) devient la Fed à sa
place et les obligations juste dessous (masqué : les deux, `mtDispoPropre`). **Piège** : la couche v2 neutralise les `box-shadow` dans la salle (`none` partout) — un repère
visuel (barre, anneau, cadre) passe par une bordure ou un pseudo-élément, jamais par une ombre.
Blocs (`MT_BLOCS`, fonctions `mtB_*`) : **le briefing** — une vraie synthèse : une phrase-titre neutre (le jour, les
annonces fortes, le mouvement attendu) puis les **cinq choses qui comptent maintenant** (`mtB_briefing`, de la plus
pressante à la moins pressante — chrono, comptes à mettre à plat / drawdown le plus court / flat proche, discipline
(fenêtre, règles cochées), dernier titre important du fil, NQ face aux niveaux voisins, part du mouvement faite, résultats
d'un poids lourd), chacune marquée de la couleur de son bloc ; un clic (`mtAller`) fait défiler jusqu'au bloc, l'allume
dans sa couleur (`.mt-eclaire`, éclat fixe en mouvement réduit) et lui donne le focus ; un bloc masqué garde sa ligne,
sans lien ; **le chrono des news** (`mtProchaine` : calme, proche,
imminent, tombé ; plusieurs annonces de la même minute ensemble ; glose française `mtGlose`) : la pièce maîtresse —
l'annonce, le compte à rebours géant (blanc, ambre, rouge ; taille en `cqi`), les prévisions en petit tableau, **la règle
news de chaque firme** pour les comptes en séance (`mtNewsDe` lit le `news` du comparateur, « sois flat de 14:28 à 14:32
(±2 min) ») ; **le chiffre qui tombe** lu dans le fil (`mtResultat` : « Actual … (Forecast …, Previous …) », au-dessus /
en dessous / conforme ; le titre commence par le pays de la devise, `MT_PAYS` : « US », « UK », « Canada »…) ; puis
**le calendrier Forex Factory complet, jour par jour** (demande de l'utilisateur ; `mtCalHTML`, il remplace « Aujourd'hui »
et « Ensuite ») : toutes devises, tous impacts (fort, moyen, faible, férié) de la semaine — et de la suivante quand Forex
Factory la publie ; au-delà, les quinze jours suivants qui ont une grande annonce de `MACRO_CAL` (« calendrier Minotor ») ;
les jours de la semaine choisie en pastilles L M M J V avec la date (`mtCalJours` : un samedi / dimanche seulement s'il a
des annonces avec tes filtres), un point rouge par annonce forte, aujourd'hui par défaut (`MT.cal.jour`, remis à zéro à
l'ouverture), ‹ › et le clavier (← →, Début, Fin ; `role=tablist`) ; **Filtres** (bouton qui résume « USD · tous impacts »,
panneau de pastilles Impact et Devises — USD par défaut, « Toutes », la dernière retirée = toutes ; `pref.cal = {dev, imp}`,
`mtCalPropre` ; Échap le ferme) ; la liste en tableau aligné (heure de Paris, impact, devise en code, annonce et glose
française — `MT_GLOSE` couvre aussi les annonces faibles et les autres banques centrales —, Réel / Prévu / Préc. ; Réel
seulement quand un chiffre est tombé ou qu'une annonce de la dernière demi-heure attend le sien), le filet **« Maintenant »**
entre le passé (éteint) et le reste, la **prochaine annonce** (et celles de la même minute) en avant avec son compte à
rebours sur la première ligne ; jour vide : « N annonces masquées par tes filtres · Tout afficher », « Voir lundi ». Un bloc
redessiné rend le focus à l'élément qu'il avait (`data-mf`). **Tes comptes en séance** (choisis par le trader,
`pref.comptes`, tous les actifs par défaut : premier flat et comptes à mettre à plat en deux lignes `.mt-ln`) **en menus
déroulants par groupe** (demande de l'utilisateur ; `mtGroupes` : les groupes linkés `data.liens` d'abord, puis les autres
comptes réunis par prop firm ; un compte seul de sa firme reste à part, « À part ») : en-tête `button.mt-gr-h`
(`aria-expanded`, `aria-controls`, Entrée / Espace) avec les logos empilés, le nom (chaîne pour un groupe linké), le
nombre de comptes et la phase, et **le résumé qui sert en séance** (`mtResumeG` : drawdown le plus court avec sa barre,
flat le plus proche et son compte à rebours, règle news la plus stricte, perte max la plus basse, taille) ; déplié, **une
ligne compacte par compte** (`mtCompteHTML` : nom, phase, heure de flat de la firme `mtFlat` ramenée à New York, puis
drawdown restant `ddEtat`, perte max, taille max, news — le détail en bulle `data-tip` —, règle de scalping, « Ton plan ») ;
ouvert / fermé gardé dans `pref.ouv` (`c|lk:id`, `c|f:apex` ; sans réglage, ouverts quand le bloc en a deux au plus),
« Tout déplier / replier ». **Ta discipline** (`mtDscEtat`, partagé avec le briefing : les règles du jour de la Discipline,
`riskItems`, cochées ici → `mtCocher` → bilan du soir ; frise des sessions en gris et des horaires du trader dans la
couleur du bloc, avec « maintenant ») : « Pour tous les comptes » comme avant, puis **un menu déroulant par groupe de
comptes** (mêmes groupes, `pref.ouv` `d|…`) où la même règle des comptes du groupe ne fait qu'une ligne « ×N » (bulle :
les comptes) : un clic la coche sur tous (`mtCocher([clés])`), à moitié cochée = `aria-checked="mixed"` ; les comptes seuls
gardent leur liste titrée ; **le fil FinancialJuice** (Tout / Important / Mes mots, `pref.mots` surlignés dans l'orange du fil ;
**important = rouge chez FinancialJuice, et seulement lui** (choix de l'utilisateur : plus de mots-clés devinés) — `api/fil`
lit leur niveau (`r:1`), la ligne prend un **fond rouge plein** `li.fj-rouge` (#B4232A, texte blanc ; pas la classe globale
`.rouge`), gardé par titre dans `MT.fil.rouges` ; trait blanc et « Donnée US » = chiffre américain, nouveau titre qui
s'allume) ; **les niveaux du jour** du **NQ seul** (choix de l'utilisateur : plus l'ES ; veille, nuit, ouverture, 30
premières minutes, en échelle autour du prix, retard affiché ; les cassures de niveaux de l'assistant aussi) ; **le
mouvement attendu** (VXN pour NQ, VIX pour ES : un écart-type sur la journée, part déjà faite) ; **les poids lourds du
Nasdaq** (8 valeurs, résultats à venir) ; **la carte thermique du Nasdaq 100** (widget TradingView, dataSource
`NASDAQ100`) ; **la Fed** et **les obligations US**, deux blocs à part (demande de l'utilisateur : « pour les obligations
US fais-moi une section à part ») —
**la Fed** (`mtB_fed`, framboise ; `mtFedProbaHTML` et `mtFedTrajHTML`, repris par la bibliothèque) : fourchette actuelle et taux effectif, la prochaine réunion (décision à 14 h à New York, « avec projections »),
l'issue la plus probable en grand et hier, baisse / statu quo / hausse en barre neutre (gris bleuté, blanc, couleur du bloc :
une baisse n'est ni un gain ni une perte), la distribution par fourchette (« actuelle » marquée, écart avec hier en points),
**la trajectoire attendue** (marches du taux implicite sur la bande de la fourchette, puis réunion par réunion : taux
attendu, écart depuis aujourd'hui en pb, issue la plus probable), et la mention **« Estimation Minotor d'après les contrats
fed funds (méthode FedWatch) »** — pas l'outil du CME ; pastille : « Fed 28 oct. · 14 j 5 h ». **Les obligations US**
(`mtB_oblig`, sépia ; côte à côte dès 720 px de bloc) : **3 mois, 2, 5, 10 et 30 ans** — niveau, variation en points de
base depuis la clôture d'avant (▲ / ▼, jamais vert ni rouge : un taux qui monte n'est ni un gain ni une perte), courbe du
jour au pas de 15 min avec la clôture d'avant en pointillé ; chaque ligne est un bouton radio (`mtOblChoisir`, flèches) qui
met l'échéance dans **le graphique d'historique** (Lightweight Charts, à la couleur du bloc, réticule, légende sous le
réticule ; périodes **1 J / 5 J** — la séance et cinq séances, MarketWatch — puis **1 M / 6 M / 1 A / 5 A** — clôtures du
Trésor, cinq ans en semaines, prolongées par la séance en cours ; `pref.obl = {k, per}`) ; **la courbe des taux** de 3 mois à
30 ans (`mtOblCourbeHTML` : la dernière clôture publiée en blanc, un mois plus tôt en tirets sépia, un an plus tôt en
pointillés gris, les cinq échéances en séance en ronds creux ; au survol, les valeurs de l'échéance, `mtCbSurvol`) ; **les
pentes** 2 – 10, 10 – 30 et 3 mois – 10 ans (niveau, « se pentifie » / « s'aplatit », historique d'un an en SVG maison avec
le zéro, la part sous zéro éclairée d'ambre ; **courbe inversée** en ambre) ; retard dit en pastille (« Différé ~N min »,
« Marché fermé · mar. 13 oct. », « Clôture du Trésor du 9 oct. ») et en pied (sources, dernière séance publiée). Redessiné
seulement quand une donnée change (`MT.oblSig` : le graphique garde son réticule). Le briefing cite la Fed quand la réunion
approche (`mtFedBrief`), le 10 ans quand il bouge et l'inversion (`mtOblBrief`), chacun dans sa couleur. Réglages dans `localStorage` `jd-mt`. Au doigt (sous 860 px) : cibles d'au moins 40 px ; focus clavier
visible partout ; mouvement réduit : rien ne bouge.
**Données** (fonctions Vercel) : `api/fil.js` (RSS public de FinancialJuice, CDN 15 s — non documenté
officiellement : vérifier leurs conditions avant d'ouvrir à tous, sinon leur widget ; **le rouge** : leur page d'accueil
donne un jeton `info`, gardé 20 min, puis `live.financialjuice.com/FJService.asmx/Startup` rend leurs 20 derniers titres avec
`Level` (`active` / `active-critical` = le fond #b80101 de leur site) et `Breaking` → `r:1`, `rg` = rouge lu ; le RSS ne le
dit pas), `api/agenda.js`
(calendriers JSON de la semaine et de la suivante de Forex Factory — la suivante n'existe qu'en fin de semaine, sinon 404 ;
`evts` = fort, moyen, fériés de toutes les devises, comme avant pour le chrono, l'assistant et l'équation ; `faibles` = le
reste ; `sem` = les semaines couvertes ; Forex Factory ne donne pas le réel ; CDN 30 min ; secours : `MACRO_CAL` à 8 h 30 /
14 h de New York), `api/taux.js` (`q=fed`, CDN 5 min : quinze contrats fed funds `ZQ…CBT` de Yahoo, taux implicite = 100 −
prix, la fourchette et le taux effectif de la Fed de New York (sinon FRED), les dates du FOMC lues sur sa page officielle
— gardées un jour, secours `FOMC_SECOURS` relu le 12 octobre 2026 — ; méthode FedWatch : un mois sans réunion donne le
taux de départ et d'arrivée, un mois de réunion (décision le jour d) : taux du mois = d/N × départ + (N − d)/N × arrivée,
l'arrivée = le mois suivant s'il n'a pas de réunion, puis l'arbre en crans de 25 pb (`fedwatch`, `chaine`, `arbre`), la
veille avec les clôtures d'avant ; `q=oblig`, CDN 60 s : les séries des graphiques de MarketWatch (3 mois, 2, 5, 10, 30 ans ;
`s` la séance, `s5` cinq séances) — non documentées, jeton
public de leurs pages : vérifier leurs conditions avant d'ouvrir à tous —, séance close à 17 h à New York ; sinon Yahoo
`^IRX` / `^FVX` / `^TNX` / `^TYX` et la courbe du Trésor pour le 2 ans ; en dernier recours la courbe du Trésor (clôtures) ;
`q=histo&p=1A|5A`, CDN 3 h : la courbe du Trésor (un CSV par année, l'année close gardée un jour ; cinq ans en semaines)
et la courbe entière à la dernière séance, un mois et un an plus tôt (`histoLire`) ; CNBC refuse les appels serveur (403)),
`api/marche.js` (`q=cotes` 30 s, `q=niveaux` 2 min — même source que `api/bougies.js`, ~10 min de retard sur les
futures —, `q=resultats` 6 h, calendrier de Nasdaq ; `q=ndx` 60 s : le Nasdaq 100 entier de l'API publique de Nasdaq,
non documentée — noms courts `nomCourt` — ; `q=resultats100` 6 h : les publications des 100 sur dix séances), `api/serie.js`
et `api/macro.js` (la bibliothèque, ci-dessous). Injecté par `python3 outils/comparateur/injecte.py`
(lignes à part, après tous les modules : `trading.*`, `assistant.*`, `biblio.*`). Test : `mtrade.mjs` (et 390 844), qui fait d'abord tourner `api/agenda.js` et
`api/taux.js` sur des relevés réels sans réseau (`mtdonnees.mjs` : `mt-releve.json` — semaine Forex Factory, Fed de New
York, quinze contrats fed funds, séries MarketWatch, courbe du Trésor, 12 octobre 2026 — et `mt-fomc.htm`, les panneaux
2026 et 2027 de la page du FOMC).
**L'assistant** (`outils/trading/assistant.js` et `assistant.css`, injectés juste après `trading.*` ; état `MTA` ; chaque
seconde `mtSeconde` → `mtVeiller`) — demande de l'utilisateur : « l'assistant personnel numéro 1 des traders », un effet
wow, **tout visuel** (ni son ni vibration) :
- **Le compte à rebours plein écran** (`#mt-cine`, `mtCine*`) : avant une annonce à fort impact (`mtProchaine`, les annonces
  de la même minute ensemble ; seulement une fois l'agenda arrivé, pas sur le secours d'avant), au délai réglé (30 s par
  défaut ; 15 s, 45 s, 1 min, 2 min), la salle s'assombrit (voile flou, deux bandes de cinéma, trait de lumière) et un cadran
  géant prend le centre : les secondes (un battement par seconde, rouge sous 10 s, plus fort sous 3), un anneau qui se vide
  et 60 crans qui s'éteignent (ambre au-delà d'une minute), l'annonce et sa glose, prévu / précédent, la règle news des
  firmes des comptes en séance (`mtZones`, `mtZoneRegle` : « Alpha Zero 50K : sois flat de 14:28 à 14:32 (±2 min) ») et
  **ta stratégie** de l'équation pour les annonces (`mtStrategie` : tu coupes autour, flat de … à … / taille réduite /
  prudence) ; à zéro « C'est tombé » (éclair blanc), le fil relu toutes les 5 s (`mtCinePoll`) jusqu'au chiffre
  (`mtResultat`), montré en grand une douzaine de secondes (au-dessus des attentes en ambre, en dessous en bleu clair,
  conforme en blanc ; les autres chiffres du groupe en cartes ; « La salle revient dans 12 s »), puis la salle revient ;
  sans chiffre au bout de 90 s, elle revient aussi. **Échap, un clic ou « Fermer »** : il ne revient plus pour cette
  annonce (`MTA.faits`). Il suit les cadres ambre / rouge (`mt-alerte-5` / `mt-alerte-1`, le cadre reste par-dessus), le
  titre de l'onglet (« ⏱ 00:27 · CPI », puis « C'est tombé · CPI »), rend la salle `inert`, passe par-dessus la pause et
  par-dessus l'équation ouverte depuis la salle (`html.mt-cine-on`, l'Échap de l'équation lui cède la touche) ; un bloc
  tenu à la main le fait attendre.
- **Les titres importants en grand** (`#mt-flash`, `mtFlash*`) : un **nouveau** titre rouge du fil (`mtImportant` = `cle`)
  ou qui contient les mots du trader (« Tes mots », dans l'orange du fil ; jamais une donnée US, le chrono s'en charge)
  s'affiche en grand quelques secondes (8 s par défaut ; 5, 12, 20 s) ; un clic le ferme et il **rejoint le fil** (la plaque
  vole jusqu'à sa ligne, qui s'allume : `li.flashe`, `MT.fil.flashes`, `data-id`) ; file d'attente (« +N à suivre »,
  « Tout fermer », Échap = toute la file), jamais par-dessus le compte à rebours, la pause ou l'équation. **Aucun titre déjà
  là à l'ouverture** : le premier relevé après `mtOuvrir` sert d'amorce (`MT.fil.amorce`) et un titre de plus de 10 min
  ne s'affiche jamais.
- **Les bulles** (`#mt-bulles`, `mtAlerter` → `mtBulle*` ; une alerte ne passe qu'une fois, `MTA.vus` ; trois à la fois, deux
  sous 860 px, une sous 520 ; couleur du bloc d'où elles viennent, état ambre / rouge, compte à rebours vivant, un clic mène
  au bloc) : l'annonce forte à 5 min (« CPI et 2 autres à 14:30 », comptes à mettre à plat, ta stratégie), le début de la
  zone news d'une firme (« À plat maintenant », rouge), **l'heure de flat** de chaque firme à 15, 5 (ambre) et 1 min (rouge,
  « Mets-toi à plat », jusqu'au flat) — `mtFlatVeille`, seule l'étape en cours passe —, **les jalons** (`mtJalons`, heure de
  New York : Wall Street ouvre à … (5 min avant), ouvre, range d'ouverture posé, dernière heure, ferme à …, a fermé, pause
  des futures ou week-end, reprise ; les annonces à impact moyen 2 min avant) et **les cassures de niveaux** (`mtNivCroise`,
  à chaque relevé des cours : PDH / PDL / PDC / ouverture ; ONH / ONL seulement pendant la séance US ; IBH / IBL une fois
  complets ; « cours différé d'environ 10 min »). Pendant le compte à rebours ou l'équation elles attendent ; pendant la
  pause, seules les critiques (flat, zone news, annonce) passent.
- **Le journal du jour** : la pastille « N alertes » de l'en-tête du briefing (`mtJournalPil`) déplie la liste
  (`mtJournalHTML`, de la plus récente ; un clic = le bloc ; Échap la replie).
- **La pause anti-revanche** (bouton « Pause » de la barre, `mtPause*`, `#mt-pause`) : compte à rebours (5 min par défaut ;
  2, 3, 10), respiration guidée (inspire 5 s, expire 5 s ; cercle lavande, la couleur de la Discipline), les règles
  « revenge / overtrading » du jour et le plan ; « + 1 min » ; la finir plus tôt → `jdConfirmer` (« Continuer ma pause ») ;
  à la fin « Pause terminée. » et « Reprendre » (verre doré). Ce qui a attendu passe ensuite.
- **La salle selon le moment** (`mtMoment`, heure de New York : session asiatique, européenne, pré-ouverture, ouverture,
  cœur de séance, dernière heure, après la clôture, pause des futures, marché fermé, jour férié) : `#mt[data-moment]` règle
  la lueur du haut (`--mt-amb`, `@property`, transition de 3 s), les blocs mis en avant (`.avant` : halo à leur couleur,
  `mtMiseEnAvant`), la pastille et la phrase du briefing ; un trait de lumière traverse la salle quand le moment change
  (`mtBalai`).
- **Le plan du jour** (`mtPlan`, `data.rituals[aujourd'hui]`) : dans le briefing (`mtPlanHTML`) le feu et la taille
  (`EQ_FEUX`), le score affiché sur 20 (`eqScoreFiche` → `aff`), l'heure où l'équation a été posée, clip, **branche à
  attendre** (un conseil, comme l'équation v3 : « attends T2 → T3 », `T4+` au-delà ; `mtPlanBranche` / `mtPlanBrN`),
  amplitude et heure de tes comptes ; sur chaque compte de « Tes comptes » une ligne « Ton plan » (`mtPlanCompteHTML` :
  « 2 contrats max · attends T2 · amplitude ≥ 65 pts · Prime time · 15:30 → 17:30 » ; une fiche v2 garde la branche
  choisie, « branche T2 (conseil : attends T3) » ; journée au stop : « aucune entrée aujourd'hui ») ; sinon « Poser mon
  équation » (ou « La terminer », verre doré),
  qui ouvre l'équation **par-dessus la salle** (`mtEquation`, `html.mt-actif #eq{z-index:2250}`), relue à sa fermeture
  (`mtEqVeille`). Rien le week-end.
- **Personnaliser → Ton assistant** (`mtAsEditHTML`, `pref.as` = `{cine, delai, flash, duree, flat, jalons, niv, pause}`,
  `mtAsPropre`) : interrupteurs et pastilles, et **Essayer** (`mtEssaiCine` : un compte à rebours de 10 s puis un faux chiffre ;
  `mtEssaiFlash`), marqués « Essai ».
- Le focus clavier de la salle est blanc (ou à la couleur du bloc), plus l'or de l'app ; une plaque qui s'ouvre prend le
  focus sans anneau. Lecteurs d'écran : `#mt-vif` (assertif) et `#mt-vif-p`. Mouvement réduit : toutes les informations,
  sans animation. Dans les tests, l'horloge de Playwright (`p.clock.pauseAt` / `runFor`) mène aussi les animations CSS.
- **À valider avec l'utilisateur** (valeurs de départ) : 30 s avant l'annonce, chiffre montré 12 s, salle rendue au bout de
  90 s sans chiffre, titres 8 s, pause 5 min, respiration 5 s / 5 s ; fermer le compte à rebours l'annule pour toute
  l'annonce ; titres en grand = « importants » du fil et « Tes mots » (ni données US, ni titres de plus de 10 min) ;
  cassures de niveaux sur des cours différés (~10 min, désactivables) ; ambiances et blocs mis en avant par moment
  (`MT_MOMENTS`) ; le fil FinancialJuice relu toutes les 5 s pendant l'attente d'un chiffre (vérifier leurs conditions).
- Couleurs : le plan du jour (vert / ambre / rouge) et le filet du titre en grand sont en **couleur pleine** (jamais de
  dégradé sur le vert ou le rouge) ; seuls le voile du compte à rebours et les halos d'ambiance restent en lumière diffuse.

**La bibliothèque** (`outils/trading/biblio.js` et `biblio.css`, préfixe `mtBib`, état `MTB` ; demande de l'utilisateur :
« une bibliothèque ultra complète sur l'ensemble du trading… des graphiques ») — le bouton « Bibliothèque » de la barre (à
côté de Personnaliser ; le plein écran se cache sous 520 px) ouvre `#mt-bib` (`mtBibOuvrir`, plaque de verre, plein écran
sous 860 px, la salle `inert`, focus gardé dedans, Échap ferme et rend le focus au dernier bloc ajouté — sinon au bouton) :
recherche sans accents (« cpi », « 10 ans »), **rail des catégories** (flèches, Début, Fin ; « Macro US » a ses sous-rubriques
Inflation, Emploi, Croissance, Immobilier, Confiance), puis **une carte par élément** (`mtBibCarte` : icône et liseré à la
couleur de sa catégorie, nom, phrase en français, **aperçu vivant** — mini-courbe, ou barres autour de zéro pour une série macro,
chargé quand la carte paraît, `mtBibObserver` —, dernier chiffre et variation, « Ajouter » / « Ajouter encore », « Déjà dans ta
salle ×N », « Voir »). **116 éléments** (`MT_BIB`, `mtBibDef`) en 11 catégories (`MT_CATS`, chacune la couleur d'un bloc fixe de
même nature : Indices US 8 azur des niveaux, Taux 14 sépia, La Fed 5 framboise, Volatilité et sentiment 14 rose
du mouvement, Macro US 28 violet du chrono, Actions et secteurs 14 bleu des poids lourds, Matières premières 7 orange, Devises 8
argent, Crypto 3 magenta, Monde 10 acier, Outils et comparaisons 5 lavande). Types (`MT_BT` → `mtBib*`) : **actif** (Lightweight
Charts, ligne ou bougies, 1 J → 5 A, dernier cours, variation, réticule ; le graphique libre et « Un actif au choix » prennent
un symbole Yahoo, `mtSymNorme` : « es » → `ES=F`, « nvda » → `NVDA`), **rendement**, **courbe**, **pente**, **Fed**
(probabilités, trajectoire), **macro** (`mtBibMacroBloc` : niveau, variation sur un mois ou un an selon la série, Dernière /
Précédente / Sur un an / **Prochaine** — lue dans l'agenda Forex Factory par l'expression `ff` de l'élément —, « Pour le NQ » :
ce qu'un chiffre fort ou faible fait d'habitude, jamais un conseil ; barres neutres, jamais vert / rouge), put / call du CBOE,
peur et avidité de CNN (`mtBibFg`), structure par terme du VIX, Nasdaq 100 (plus fortes hausses et baisses, largeur, résultats
à venir), secteurs, monde, **performance relative** (base 100), **corrélation glissante** du NQ (20 / 60 séances, une clôture par
jour), liste de cotes. Les prix seuls sont vert / rouge plein ; un taux, un indice de sentiment ou un chiffre macro est neutre ou
à la couleur du bloc ; aucune flèche « acheter / vendre ». **Chaque ajout est un bloc de la grille** comme les autres (bougé,
redimensionné, masqué — pastille à sa couleur —, et **retiré** : « Retirer de ma salle » dans Personnaliser ou ses réglages,
`mtBibRetirer` → `jdConfirmer`), posé en bas de la colonne la plus courte ; **plusieurs fois le même avec d'autres réglages** :
`pref.biblio = {'bib-xxxxxxx': {e (l'élément), r (réglages : per, style, sym, vue, syms, avec, fen), n}}` (`mtBibPropre`,
`mtBibReglages`), dans `jd-mt`. Réglages par la roue de l'en-tête du bloc (`.mt-bb-r`, `mtBibReglages_`) ; les périodes en
rail sous le titre. `mtBlocInfo(b)` = `MT_BLOCS[b]` ou l'instance (`mtBibInfo`). Rendu détaché puis posé, redessiné seulement
si la donnée a changé (signature) : le réticule reste ; relu chaque minute (`mtBibMinute`). Graphiques : `mtGraphe` (Lightweight
Charts par `sgLib`, Geist, réticule blanc, molette laissée à la page, heure de Paris ; SVG en secours) et `mtSvgLigne` (SVG maison,
survol). **Une source muette ne casse jamais un bloc** : « Source indisponible · HH:MM » en pastille, le reste du bloc tient.
**Données** : `api/serie.js` (Yahoo `v8/chart` — `?s=SYM&p=1J…10A`, bougies — et `spark` — `?l=` jusqu'à 20 symboles, clôtures
—, CDN de 60 s à 6 h selon la période ; non documenté), `api/macro.js` (`?id=` / `?l=` jusqu'à 12 ; `M` = 33 séries : BLS —
les pages `data.bls.gov/timeseries`, l'API v1 sans clé en secours, quota bas —, DBnomics pour le BEA et la Fed (PCE, PIB,
revenus, production industrielle, M2, bilan de la Fed), Census (ventes au détail, mises en chantier, permis, ventes et prix des
maisons neuves : zip des séries, lu sans bibliothèque), DOL (inscriptions au chômage), université du Michigan (CSV), Fed de New
York (Empire State — l'ISM n'est pas public —, taux effectif), CBOE (put / call, fichiers de leur CDN, non documentés), CNN
(peur et avidité, non documenté) ; caches mémoire 1 à 3 h, CDN 1 à 6 h), `api/taux.js` `q=histo`, `api/marche.js` `q=ndx` /
`q=resultats100` (API publique de Nasdaq, non documentée). Muets ou refusés au relevé : FRED (depuis Vercel), les fichiers
de téléchargement du BLS (403), le BLS de DBnomics (arrêté à janvier 2025), l'ISM, la NAR et la FHFA, l'API du Census (clé),
le RVX et le MOVE de Yahoo. Test : `mtbiblio.mjs` (sources sur relevés réels `mt-biblio.json` du 13 octobre 2026, les deux
blocs des taux, la bibliothèque, les 36 types dans la salle, réglages, sources muettes, clavier, mobile).

### L'équation du risque (`outils/equation/equation.js` et `equation.css`, données `api/equation.js`)

À valider avec l'utilisateur : tous les seuils sont des valeurs de départ ; les admins les règlent dans « Réglages experts ».
Choix à confirmer : le feu retenu n'est jamais plus clément que celui des huit paramètres notés sans le clip ; les bases
d'amplitude par marché (l'ES à 10 pts d'après le range quotidien, pas 15 au rapport des prix) ; **le plancher du seuil
d'amplitude : jamais sous 80 % de la base** (plafond 200 %) ; le facteur de la semaine (moyenne géométrique ATR / indice,
borné 0,85 – 1,3 ; « calme » sous 0,95, « agitée » au-delà de 1,1) ; « bien à l'aise » (× 0,9 : challenge au drawdown
restant ≥ 90 % et sous 25 % de l'objectif ; financé / live au gain ≥ 150 % de son buffer, payout pas encore disponible ;
drawdown inconnu = pas à l'aise pour un challenge) ; les heures de la stratégie ne règlent que l'Heure (l'amplitude et le
retracement gardent la fenêtre de la Discipline, sinon la séance du marché) ; deux tranches bout à bout restent deux
(chacune son prime time) et tes heures déclarées ne sont jamais « hors zone » ; avec l'« Ouverture US » conseillée, un
compte sans horaires et sans 20 trades passe en prime time (fenêtre = ouverture) ; « Passer » garde les réponses déjà
données ; les fenêtres autour d'une annonce ; les poids de la macro par marché ; le Russell lit le VIX (Yahoo ne sert plus
le RVX).

L'ancien « Rituel du matin » est un **tableau de bord plein écran** `#eq` (z-index 2150, `data-casse="non"`, page derrière
figée `html.eq-actif`), même matière que la Discipline et le Mode Trading. Points d'entrée : `ouvrirRituel(jour)` /
`fermerRituel()` (bouton `.phase-rit`, palette ⌘K). Tout le code est préfixé `eq` (état `EQ`). **v2 « le fond »** : les
12 paramètres (`RISK_PARAMS`, inchangés ; l'équation retouche deux libellés, `EQ_PAR_V2` : la branche — un conseil
aujourd'hui ; une fiche v2 la notait « Trop tôt / Un cran tôt / Bonne branche » —, la tendance se lit sans sens — une fiche
d'avant garde les mots d'autrefois, `eqP(id, f)`)
se remplissent seuls — niveau, valeur clé et surtout **le pourquoi** (chiffres lus, source, heure de la donnée) — et
restent modifiables d'un clic ; une saisie (`man`) n'est plus jamais écrasée, « Ta saisie ↺ » (`eqRetour`) rend
l'automatique. Aujourd'hui l'automatique suit les sources ; un autre jour, ce qui a été enregistré reste. Une lecture des
données, jamais une prédiction (aucune chance de réussite), **jamais un conseil d'achat ou de vente**.
- **Neuf paramètres notés** (`EQ_NOTES`, 0 / 1 / 2 sur 18, **ramenés sur 20** : le feu se décide sur la valeur exacte
  `s20` — 10 sur 18 = 11,1 —, l'écran affiche l'arrondi `aff` / `affMax`, `eqSur20` ; `f.score` garde l'affiché). **La
  branche est un conseil** (`EQ_CONSEIL`, `eqEstConseil` : ni niveau ni choix, hors du score ; choix de l'utilisateur, voir
  plus bas). Les fiches d'avant gardent leur notation : sans `v`, douze paramètres sur 24 (`eqAncienne`) ; **v2**, dix
  paramètres dont la branche, sur 20 (`EQ_NOTES_V2`, `eqFicheV2`, `eqNotes(f)`) — un jour passé reste en v2, la fiche du
  jour (ou d'un jour à venir) passe en v3 dès qu'elle est ouverte (`eqFicheDe` : l'ancien niveau de la branche s'efface,
  sa note reste). **Dynamique et matelas
  ne se notent pas** : la
  famille « À chaque entrée », une **bande de rappel sobre** (`EQ_LOCK`, « Pas de dynamique, pas d'entrée. », segments
  blancs au cadenas dans la roue, reportés « Exigée à chaque entrée »), avec « Ajouter à ma Discipline » (`eqDscAjouter`, `jdConfirmer`).
- **Quatre paramètres par compte** (`EQ_CPT` : amplitude, heure, clip size, branche) : une ligne par compte visé (logo,
  phase, conseil, saisie ; **3** puis « + N comptes · dont N au rouge », `eqPlusComptes` — clip size et branche, côte à côte sur une même rangée, se déplient et se replient **ensemble** ; sur une tuile large, en cartes
  côte à côte), la tuile prend **le plus faible** (la branche : de « Attends T2 » à « Attends T2 → T4 »), chaque compte a
  **son feu** (`eqFeuCompte`, sur les paramètres notés de la fiche). Beaucoup de comptes : jamais plus de quatre noms dans une phrase (`eqParConseil`, `eqNoms` :
  « A, B, C et N autres »), conseils identiques réunis (« 1 contrat pour tes 36 comptes »).
- **La semaine de référence** = les cinq dernières séances terminées avant le jour de l'équation (date de New York),
  pondérées 1, 1, 1, P, P (P = 2), sur **le marché de ta stratégie** (sa séance principale). Repli : le NQ lu sur l'ES
  (base × 0,25), sinon un autre marché à l'échelle des bases conseillées ; « données ES (repli) ».

**« Ta stratégie »** (`EQ_CFG`, `eqCfg*`, `#eq-cfg` par-dessus l'équation rendue inerte) — la première ouverture sans
`data.eqProfil` pose d'abord **cinq questions**, une par écran, dans l'esprit de l'onboarding (grandes cartes, le choix
conseillé posé et marqué « Conseillé », progression, Retour / Continuer, « Passer » ; chaque écran dit en une phrase ce que
la réponse change, `EQ_CFG_DIT`) : **le marché** (les six de l'onboarding avec leur micro, leur indice et leur ouverture
à Paris ; conseillé = le premier de `setup.instruments`, sinon NQ, `eqMarcheConseille`), **ton amplitude de base**
(« Quelle amplitude attends-tu ? » ; choix de l'utilisateur : « l'amplitude attendue est la base ; après, selon les comptes,
selon leur avancement, elle peut être plus ou moins grande » — − / + au pas du marché, champ — sans équivalent en dollars,
retiré à la demande de l'utilisateur —, « Revenir au conseil », et « Aujourd'hui, pour un compte sans rien à protéger » :
le seuil du jour par type de compte avec son calcul, la semaine passée et les facteurs d'avancement, `eqCfgApercu`),
**les heures** (« Quand trades-tu ? » : des **cases** qui se cochent une à une, plusieurs à la fois — ouverture et ses
120 premières minutes, conseillée ; toute la séance ; session européenne ; **Session Asian** 00:00 → 09:00, celle de la
Discipline, `DSC_SESSIONS` / `eqAsie` — et **Tes horaires** : autant de tranches de … à … qu'il en faut (« Ajouter une
tranche » part de la fin de la dernière, × en retire une ; décoché, « Tes horaires » garde ses tranches de côté) — champs de
136 px, où une heure sur 12 h « 03:00 PM » tient aussi ; au moins une session ou une tranche, une tranche sans durée bloque
« Continuer » ; ← → d'une case à l'autre, Espace coche, Entrée continue ; frise avec la réunion des tranches et le prime
time de chacune ; `eqCfgHeure`, `eqCfgTrancheAjouter`, `eqCfgTrancheRetirer`), **l'arbre** (l'image de
la séquence amplitude → dynamique → matelas répétée quatre fois, `eqArbreHTML`, et T1 à T4 par type de compte ;
conseillé : challenge T1, financé T2, live T3, `EQ_ARBRE_DEF`), **les annonces** (je coupe autour · je réduis ma taille —
conseillé — · je les trade, `EQ_ANN`) ; puis **le récapitulatif** (une ligne par réponse et ce qu'elle règle — « Ouverture
US + Session Asian · 2 tranches à toi », « Ta fenêtre : 14:00 → 17:30 · 22:30 → 09:00 », le prime time de chaque tranche —,
« Modifier » → la question seule, « Valider » / « Annuler »), « Enregistrer ma stratégie » → l'équation se recalcule (les
saisies restent, un jour passé garde ce qui a été enregistré). « Passer » enregistre la stratégie conseillée (avec les
réponses déjà données) marquée `passe:true` : elle ne revient plus d'elle-même, une pastille « Stratégie par défaut ·
Régler » reste dans l'en-tête (`eqDefautHTML`). Ensuite le bouton **« Ta stratégie »** (`eqStratOuvrir`) ouvre le
récapitulatif ; **les deux admins** (`adminAutorise()`) y ont **« Réglages experts »** (`eqExpertsOuvrir`, `.eq-st` : 69
seuils en 12 groupes rangés par famille, `EQ_STRAT_DEF`, chacun expliqué, montrés tels que la stratégie les règle, dans
l'unité du marché ; une surcharge s'écrit dans `data.eqStrat` avec `_marche` — un seuil en points ou d'indice de
volatilité ne vaut que pour ce marché — et se marque « Ta stratégie : … » ; « Rétablir ta stratégie » les efface). Un
membre ne voit pas ces réglages et ses anciennes surcharges sont ignorées (un ancien minimum d'amplitude est repris comme
base conseillée). Clavier : Entrée continue (sur une carte : la choisit), flèches dans un groupe, Échap revient d'un
écran (au premier écran de la première fois : l'équation se ferme sans rien écrire ; au récapitulatif ouvert ensuite :
retour à l'équation, `jdConfirmer` s'il y a des changements) ; ⌘K, le pas à pas et les raccourcis de l'app attendent.
**`data.eqProfil`** = `{v:1, marche, ampMin (la base, en unités de prix), heures:{sessions:['ouverture'|'seance'|'europe'|'asie'…],
perso:[{de, a}…]}, arbre:{challenge, funded, live}, annonces:'coupe'|'reduis'|'trade', maj, passe}` ; l'ancienne forme des
heures `{type, de, a}` se relit (`eqHeuresNet` : sessions rangées sans doublon, tranches invalides écartées, l'ouverture si
rien).
**Les seuils en coulisse** (`eqStrat()` = `eqStratDe(eqProfilEff(d), surcharges des admins seulement)`) : les valeurs
d'avant la stratégie (celles du NQ, `eqStratDefaut`) → le marché (seuils en points ramenés à son échelle, son indice de
volatilité) → les réponses (base, heures, arbre, annonces : une annonce forte pèse `mxNews` 90 / 60 / 15 min ; « je les
trade » ôte au Jour son cran d'annonce) → les surcharges. Sans stratégie, ou avec la stratégie conseillée sur le NQ :
exactement les seuils d'avant.

**Les marchés** (`EQ_MARCHES`, `EQ_VOLX` ; seuils de volatilité aux mêmes rangs que VXN 30 / 16 sur cinq ans de clôtures ;
bases à la même part du range quotidien que 60 pts sur le NQ ; séance de New York ramenée à Paris en suivant les
changements d'heure, `eqNyVersParis`) :

| Marché | Yahoo | Indice (extrême / endormi) | Base conseillée | Repli compté · chiffres ronds | Séance (New York) | Macro |
|---|---|---|---|---|---|---|
| NQ / MNQ | `NQ=F` | VXN 30 / 16, sinon VIX 26 / 13 | 60 pts (1 200 $ / 120 $) | 5 pts · 100 | 9:30 → 16:00 | tout |
| ES / MES | `ES=F` | VIX 26 / 13, sinon VXN | 10 pts (500 $ / 50 $) | 1 pt · 25 | 9:30 → 16:00 | poids lourds × 0,75, semis × 0,5 |
| YM / MYM | `YM=F` | VXD 22,5 / 11,5, sinon VIX | 75 pts | 6 pts · 100 | 9:30 → 16:00 | × 0,35, × 0,2 |
| RTY / M2K | `RTY=F` | RVX 34 / 17 (absent : VIX) | 6 pts | 0,5 pt · 10 | 9:30 → 16:00 | × 0,25, × 0,25 |
| CL / MCL | `CL=F` | OVX 54 / 27 | 50 ticks = 0,50 $ (500 $ / 50 $) | 4 ticks · 1 $ | 9:00 → 14:30 | sans pétrole ni tech ; stocks de pétrole = annonce forte |
| GC / MGC | `GC=F` | GVZ 25 / 12 | 12 pts (1 200 $ / 120 $) | 1 pt · 25 | 8:20 → 13:30 | sans tech, pétrole × 0,5 |

Une composante pondérée pèse au seuil ÷ poids (S&P : poids lourds dès −1,33 %, semis dès −4 %). Unités : `eqPts` (points,
ticks pour le pétrole), `eqPx` (prix au centime sous 10 000).

**Les sources** (`eqSources` ; pastilles Marché · Agenda macro · Le fil · Tes carnets · Ta discipline ; relues toutes les
2 min tant que l'équation du jour est ouverte ; caches frais partagés avec le Mode Trading `MT`) :
**`api/equation.js`** (fonction Vercel, un seul appel, CDN 120 s ; `?ref=NQ|ES|YM|RTY|CL|GC`, sans paramètre le NQ,
`out.ref`) — Yahoo : le contrat du marché (sinon son micro, sinon un voisin : NQ ↔ ES, YM et RTY → ES) en séances sur 3 mois et en barres de 5 min
sur 10 jours (24 h, prix au tick), ses indices de volatilité sur 3 mois, pétrole `CL=F`, SOX, 10 ans `^TNX`,
3 mois `^IRX`, dollar, la nuit asiatique (Nikkei, Hang Seng, Kospi, Taïwan), MSCI AC Far East, les huit poids lourds ;
la fourchette de la Fed (API de la Fed de New York, `markets.newyorkfed.org`, sinon FRED — muet depuis Vercel ; gardée 6 h en mémoire) ; fed funds des six prochains mois (`ZQ…CBT`, taux = 100 − prix) ;
un morceau manquant est nommé dans `manque`, 502 seulement si tout manque. Le client garde une réponse par marché
(`EQ.src.marche` + `EQ.src.mk`) et ne lit une donnée que si son `ref` est celui de la stratégie. Repli : `api/marche`
(cotes et niveaux : volatilité et position seulement). Puis `api/agenda` (sinon `MACRO_CAL`), `api/fil` (chiffre tombé :
`mtResultat`) et l'app (séances, carnets `st2Trades`, Discipline, `ddEtat`, `objectifGlobal`, `fundedCycle`, règles news
`mtNewsDe`). Relevés réels : `outils/tests/eqmarche.json` (NQ, 10 octobre 2026), `eqmarche-cl.json` (pétrole, 11 octobre).

**Les formules par défaut** (moteur pur `eqCalc*`, testé directement ; valeurs du NQ, ramenées au marché) :
- **Amplitude** (par compte, `eqCalcSeuil`) : seuil = **ta base** (Ta stratégie) × **la semaine** (`eqFacteurSemaine` :
  moyenne géométrique de l'ATR pondéré ÷ ATR 20 j et de l'indice ÷ sa moyenne 20 j, bornée 0,85 – 1,3) × **le type**
  (challenge 1, financé 1,1, live 1,2) × **l'avancement** (`eqCalcAvancement`, sur la logique de protection de l'arbre :
  drawdown restant sous `brDd1` 50 % × 1,15 `ampDd1`, sous `brDd2` 25 % × 1,3 `ampDd2` ; challenge à `brObj` 80 % de
  l'objectif ou financé / live au palier de payout × 1,15 `ampAcquis` ; **bien à l'aise** × 0,9 `ampAise` — challenge au
  drawdown restant ≥ 90 % `ampAiseDd` et sous 25 % de l'objectif `ampAiseObj`, financé / live au-delà de son buffer d'au
  moins 50 % `ampAiseBuf`, payout pas encore disponible) : les facteurs se multiplient, bornés à **80 % de la base au
  moins** (`ampPlancher`) et 200 % au plus (`ampPlafond`), arrondi au pas du marché (5 pts NQ, 1 pt ES, 5 ticks CL). La
  part de l'ATR d'autrefois (`ampPart`) n'existe plus. En mots (`eqSeuilTxt`) : « base 100 × live 1,2 × drawdown 40 % 1,15
  × semaine calme 0,9 → 125 pts » — chaque ligne de compte de la tuile montre son seuil et ce calcul, le pourquoi la base,
  la semaine et les seuils par conseil (« 65 pts : Apex · 70 pts : Alpha »), le détail le calcul de chaque compte. Ou le
  seuil tapé (gardé, « plus bas que le conseil » et en alerte) ; puis les mouvements d'au moins ce seuil (zigzag) par
  séance dans la fenêtre du compte (Discipline, sinon la séance du marché), en moyenne pondérée : ≥ 4 Franche, ≥ 2 Limite,
  sinon Insuffisante (sans barres de 5 min : ATR × volatilité ÷ seuil, 5 et 3,5).
- **Retracement** : sur les cinq séances (fenêtre commune, seuil du challenge), après une montée (une baisse) d'au moins
  le seuil, la part reprise (médiane pondérée, repli compté dès 5 pts sur le NQ) et l'efficacité |clôture − ouverture| ÷
  chemin : ≥ 45 % et efficacité ≤ 0,35 Net ; < 25 % ou efficacité ≥ 0,45 Aucun ; sinon Partiel. Moins de 4 retours : la
  séance la plus récente (« échantillon court »).
- **Jour** : tes journées (comptes additionnés) du même jour de semaine, 3 au moins : P&L moyen > 0 et ≥ 55 % gagnantes
  Favorable, < 0 et ≤ 45 % Défavorable, sinon Neutre ; un cran de moins si les cramages s'y concentrent (≥ 2 et ≥ 35 %)
  ou si ≥ 40 % de ses séances ont été compliquées (perte ≥ 60 % de la perte max du jour, sinon 2 × le P&L moyen, ou
  Discipline non respectée), un de moins un jour d'annonce à fort impact (pas si tu les trades) ; week-end Défavorable.
- **Heure** (par compte) : fenêtres de la Discipline (`data.risk.comptes[nom].horaires` et exceptions du jour, règles
  « Trader uniquement de … à … » ; sinon **les heures de ta stratégie**, `eqHeuresFen` : la réunion `eqUnion` des sessions
  cochées et de tes tranches — celles qui se chevauchent ne font qu'une, deux bout à bout restent deux, une tranche qui
  passe minuit compte, `eqSegs` / `eqDans`). Avec 20 trades ou plus : part de la fenêtre sur des heures gagnantes
  (tranches d'1 h calées sur :30, heure de Paris) ≥ 60 % Prime time, sur des heures perdantes ≥ 60 % Hors zone ; sinon les
  120 premières minutes de **chaque** tranche font le prime time (`eqPrimes`, `primeDuree`), et hors zone = hors de 09:00 →
  22:00 et de tes heures déclarées (la nuit asiatique cochée n'est jamais hors zone). Une plage ajoutée depuis la tuile va
  dans la Discipline ; une annonce forte dans la fenêtre est signalée.
- **Volatilité** : l'indice du marché (sinon le second) du moment — d'un jour passé, la clôture de la veille — et ATR
  pondéré ÷ ATR 20 j : Extrême à son seuil extrême (VXN 30) ou ATR × 1,6 ; Modérée (marché endormi) sous son seuil endormi
  (VXN 16) et ATR < 0,9 × ; sinon Idéale.
- **Tendance au carnet**, **lue sans sens** (la stratégie est contrarienne ; plus de sens du jour, `eqSensHTML` / `f.sens`
  retirés — une fiche d'avant qui en a un se relit) : les deux dernières séances (24 h), moyenne de la variation et de la
  pente (régression des clôtures) en ATR ; |score| < 0,35 (`tendSeuil`) marché équilibré = Pour moi (la contrepartie est
  là), ≥ 0,35 tendance nette = Neutre, ≥ 0,7 (`tendFort`) à sens unique = Contre moi ; structure des plus hauts / bas.
- **Clip size** (par compte) : base (clip de la Discipline, règle « N contrats au maximum », `acc.clipSize`, clip habituel
  des carnets, sinon 1) × financé 0,8 / live 0,6 × 0,5 si drawdown restant < 35 % ou challenge à 80 % de l'objectif × 0,5
  un jour de prudence × 0,67 en volatilité extrême, arrondi en dessous, au moins 1 (0 un jour de stop). Au conseil ou
  dessous Prudent, un contrat (ou 25 %) de plus Standard, au-delà Trop gros.
- **Où on se situe** (aujourd'hui seulement) : le prix face à la veille (plus haut, plus bas, clôture), la nuit,
  l'ouverture, la semaine, les chiffres ronds du marché (échelle `.eq-ech`) : à moins de 0,08 × ATR d'un niveau majeur
  Extrême de zone, entre 35 et 65 % du range de la veille Milieu de range, sinon Zone correcte.
- **Branche** (par compte, `eqCalcBranche`) : **Tn = entrer en contrarien après la n-ième séquence amplitude → dynamique →
  matelas ; plus tard = plus sûr.** **Un conseil, sans choix ni note** (choix de l'utilisateur : « juste conseiller selon
  les comptes et selon l'environnement global de la journée quelle branche attendre ») : **la branche à attendre
  aujourd'hui** = l'arbre de ta stratégie pour ce type de compte (T1 / T2 / T3), + 1 cran si le drawdown restant < 50 %
  (`brDd1`), + 2 sous 25 % (`brDd2`), + 1 pour un challenge à 80 % de l'objectif (`brObj`) ou un financé / live au palier
  de payout, + 1 un jour de prudence (pré-feu) ou de volatilité extrême ; au-delà de T4 « T4 ou au-delà » ; un jour de
  stop, aucune entrée (`eqBrConseil`, `eqBrAttends`, `eqBrCourt`). **Modifiable compte par compte** (choix de l'utilisateur, ensuite : « les branches doivent être modifiables ») :
  − / + autour de la pastille (`eqBrPas`, de T1 à « T4 ou au-delà » = 5), ↺ rend le conseil (`eqCptRetour`) ; la saisie est
  gardée dans `cpt[nom].branche = {c (le conseil), au, man:true, t}`, appliquée dans `eqAutoBranche` (le conseil reste dans
  `R.cons`, dit à côté : « ta saisie · conseil T2 ») ; un jour de stop, aucune entrée quoi qu'il arrive ; **toujours hors du
  score**. Le Mode Trading lit la branche choisie (« attends T3 (ton choix · conseil T2) », `mtPlanBranche`). La tuile : « Attends T2 → T4 », une pastille neutre
  « Conseil » au lieu des trois niveaux ; chaque compte « Attends T2 » (`.eq-cp-att`) et ses raisons en court (« arbre T1 ·
  prudence : +1 ») ; le détail : l'image de l'arbre et les raisons compte par compte. La roue la montre en segment neutre
  (blanc, `.eq-seg.conseil`, avec son icône) dans « Tes comptes », que le sommaire note sur le clip seul (« 2/2 ») ; l'avis
  dit « attends T2 », le report « Attends T2 » (« Aucune entrée · journée au stop »), le pas à pas la rappelle (1 2 3 sans
  effet). Plus de pastilles T1 – T4 ni d'alerte de branche.
- **Contexte macro** (`eqCalcMacro`, composantes en couleurs pleines) : annonces du jour (chiffre tombé), pétrole (± 3 %
  pèse), poids lourds (poids approximatifs NVDA 9, MSFT 8, AAPL 8, AMZN 5, META 4, GOOGL 4, AVGO 4, TSLA 3 ; −1 %), Asie
  pondérée et MSCI (−1,5 %), semis (SOX −2 %), Fed et taux (attente des fed funds ; 10 ans +8 pb), fil (mots du marché) ;
  pondérées par marché (tableau ci-dessus). News majeure = une annonce forte pas encore tombée (ou depuis moins de 90 / 60
  / 15 min selon ta réponse) ; Calme relatif = deux composantes pesantes ; sinon Dégagé. Les marchés ne comptent que pour
  aujourd'hui et demain. Par annonce forte (réunies par heure, `R.plans`) : je coupe → « tu coupes autour, flat de … à … »
  (5 min avant, 15 après, élargi à la règle news la plus large de tes firmes) ; je réduis → « taille réduite de … à … »
  (15 min avant et après) ; je les trade → « prudence au moment où elle tombe » ; puis les règles news des firmes
  (`mtNewsDe`), seulement pour une annonce à fort impact de l'agenda.

**Le feu** (`eqCalcFeu`) : vert dès 15 / 20 avec moins de 3 rouges, stop sous 10 ou dès 5 rouges, prudence entre les deux.
Il se calcule d'abord sans le clip (`eqPreFeu`, huit paramètres ramenés sur 20 : il règle les conseils du clip et de la
branche), puis avec ; **le feu retenu est le plus sévère des deux** (`eqCalcFeuJour`, `.eq-retenu` l'explique : 9 sur 18 =
10 / 20 en prudence, mais 7 sur 16 sans le clip → stop). Les fiches d'avant gardent leur règle : sur 24 (`eqFeu24`), ou
dix paramètres dont la branche (v2). **L'avis** (`eqAvisPropose`) : le feu et la taille ; le marché en six lignes ; tes comptes —
les comptes visés seulement s'il y en a, une ligne chacun jusqu'à 4, au-delà regroupés par conseil identique
(`eqGroupesAvis` : logos empilés, « 17 challenges ») et « Voir compte par compte (N) » (`eqAvisComptesBascule`) ; les
alertes ; le rappel (dynamique et matelas). Modifiable (Modifier / Terminé), `avisAuto`, « Reprendre la proposition ».

**L'écran (v3 « la forme »)** — les douze paramètres en **quatre familles** (`EQ_FAM`), chacune une section à sa
**couleur d'identité** (`--eq-c`) : **Le marché** `#4D9DFF` azur (amplitude, retracement, volatilité, tendance au carnet,
où on se situe), **Le moment** `#A98BFF` violet (jour, contexte macro, heure), **Tes comptes** `#F26BC9` magenta (clip
size, branche), **À chaque entrée** `#C5CBD5` argent (dynamique, matelas, non notés). Teintes vérifiées (CIEDE2000 ≥ 19 entre
familles, ≥ 20 face au rouge et au cyan ; icônes ≥ 6:1 sur le fond des tuiles, contours ≥ 3:1 ; « Le moment » est le violet de la phase Live du reste du site, que l'équation ne montre qu'en pastille « Live » titrée). **Ne jamais mélanger identité et
état** : la famille va au contour (`color-mix` 52 %), au liseré du haut, à la lueur du coin, à l'icône, à l'en-tête de
section (icône, titre, sous-score), au sommaire, à l'anneau de la roue, aux noms des paramètres dans l'avis, au pas à pas ;
le **niveau** reste en rouge / ambre / vert (pastille d'état mot + point à côté de la valeur, trois niveaux, segments de
la roue, feu). Pas de vert, de rouge, d'ambre, d'or ni de turquoise comme couleur de famille. **Un seul ordre partout**
(`EQ_ORDRE`) : la roue (depuis midi), les sections, le sommaire, « ce qui pèse », l'avis, le pas à pas (`EQ.pas` indexe
`EQ_ORDRE` ; dynamique et matelas en dernier, avant l'avis), les réglages experts (groupes rangés par famille).
- **La tête collante** `.eq-tete` : la barre (journée ‹ › au milieu — colonne de droite `minmax(max-content,1fr)` : les actions
  gardent leur ligne, jamais par-dessus la journée ; avec la pastille « Stratégie par défaut », Tableau / Pas à pas / Ta stratégie
  passent en icônes sous 1 560 px, et la pastille se réduit à « Régler » sous 1 180 px ; sur téléphone, sous 860 px, la journée descend au
  début de la page `.eq-jour-m` ; « Ta stratégie » à droite) et **le sommaire** `.eq-nav` : le feu (score, retour en haut),
  L'avis, une pastille par famille à sa couleur avec son sous-score (« 7/10 ») et ses niveaux (`eqLvHTML`), Historique.
  Clic → `eqSection` (défilement, focus sur le titre de la section) ; la pastille de la section lue s'allume
  (IntersectionObserver sur `#eq`, `eqNavSuivre`, `eqNavMaj` ; après un clic, `EQ.navLock` tient la pastille jusqu'au
  prochain geste du trader ; en bas de page, l'historique). Le haut passé, « Poser l'équation » reste à droite du sommaire
  (`.eq-nav-d`). Sur téléphone, rail qui défile (fondus). Survoler une famille du sommaire éclaire ses segments sur la roue.
- **Le haut** `#eq-haut-s` : la roue (segments au niveau avec l'icône de leur tuile ; anneau fin découpé par famille
  `.eq-fa` et noms `.eq-fl` ; score à l'intérieur ; clic sur un segment = `eqVers` : la tuile vient et s'allume dans la
  couleur de sa famille `.vise` ; clic sur l'anneau = la section), le feu en grand, « Demi-taille. » et sa phrase, les trois
  feux, le décompte et « Comment c'est noté » (bulle), **ce qui pèse** (pastilles à la couleur de famille, niveau en couleur
  d'état), puis Reporter sur et la seule action principale, **« Poser l'équation »**.
- **L'avis** : la carte du verdict, trois colonnes à filets (Le marché — lignes regroupées par famille, la macro sous « Le
  moment » —, Tes comptes — puces à la couleur de la famille qui les donne, `eqPuceHTML` —, Alertes et Rappel).
- **Les tuiles**, même anatomie partout : en-tête (icône à la couleur de famille, nom, badge source / « Ta saisie ↺ » /
  « Relu »), valeur clé et **pastille d'état** (`.eq-etat`), les trois niveaux (côte à côte avec la valeur sur une tuile
  large, requête de conteneur `eqt`), **deux lignes de pourquoi** (`.eq-pq` : une tuile étirée par sa rangée en montre
  autant que la place libre, coupé à la ligne entière par `eqPqAjuste` — le texte mesuré à sa hauteur naturelle (`.eq-pq-mesure`), jamais plus de lignes qu'il n'en a : la place qui reste va sous le contenu, pas dans un grand vide sous le pourquoi ; en entier dans « Détail »), ce qui lui est propre
  (comptes, la branche à attendre, range, composantes macro), puis le pied : heure de la donnée, « Note » (le champ s'ouvre à la
  demande, `eqNoteOuvre`), **« Détail »** (`eqDetail` : barres ATR, jauges du retour, courbe de l'indice, deux jours,
  échelle des niveaux, jours de la semaine, P&L par heure, liste macro, le calcul du seuil de chaque compte, l'image de
  l'arbre avec la branche à attendre de chaque type). Grille de 12 : amplitude et heure en pleine largeur (comptes en cartes), quatre tuiles du marché sur une rangée,
  jour + macro, clip + branche ; 2 colonnes sous 1 320 px, 1 sous 700 px.
- **Animations** : apparition au défilement (`animation-timeline: view()` — opacité seule, rien ne bouge sous le doigt ;
  liseré et filet qui se tirent), allumage d'une tuile réglée (`.allume`), roue qui se dessine à l'ouverture, l'arbre de
  la stratégie qui se trace (`eqArTrace`) ; rien en mouvement réduit. Sur téléphone et au doigt : cibles d'au moins 40 px
  (la stratégie comprise).
Report, « Poser » (`eqPoser`, règle « Équation du risque » de la Discipline cochée `eqCocherDiscipline`), pas à pas (la
carte à la couleur de la famille, points rangés par famille ; les verrouillées rappelées, 1 2 3 sans effet sur elles),
historique (scores ramenés sur 20) : comme avant. Échap : réglages experts → stratégie (un écran en arrière) → plage en
cours → pas à pas → l'équation ; ⌘K et les raccourcis de l'app sont tenus derrière.
**Données** : `data.rituals[iso] = {v:3, marche, eq:{id:texte, avis}, accs, n:{id:{niv, val, note, auto, man, nivMan, src,
pq}}, cpt:{nom:{amplitude:{val, man, c}, clipsize:{val, man, c}, branche:{c, au}}}, avisAuto, posee, poseeDsc, score,
feu}` (`branche.c` = la branche conseillée, `au` au-delà de T4, `eq.branche` = « Attends T2 → T4 » ; `score` = l'affiché sur
20 ; une fiche v2 garde `branche:{t, man, c}` et son niveau, l'ancien `{niv}` se relit, `eqBrT`) ; `pq` = le pourquoi
enregistré (relire un jour passé sans les sources) ; `eqReporter` écrit dans `jour.risk` de chaque compte visé **son** texte
pour amplitude, heure, clip et branche (« Franche · 65 pts », « Prime time · 15:30 → 17:30 », « Prudent · 3 contrats »,
« Attends T2 »). Les fiches d'avant (sans `v`, sur 24) restent lisibles (`eqLire` avec leurs mots d'alors, « Relu »), leur
`sens` et leur branche « T2 – T3 » compris, et gardent leur score et leur note libre. Ouvrir sans rien toucher n'écrit
rien (`_neuf`). Mouvement réduit : rien ne bouge. Injecté par `python3 outils/comparateur/injecte.py` (CSS avant
`responsive.css` / `or-verre.css`, JS après le Mode Trading). Test : `equation.mjs` (moteur sur données synthétiques — NQ,
ES et pétrole : seuils par avancement, plancher et plafond, heures en plusieurs tranches, branche en conseil, neuf
paramètres ramenés sur 20 —, relevés réels, stratégie, écran, fiches v1 / v2 / v3, `empireGros` à 36 comptes ; 1440 900,
1280 800, 390 844, 360 740).

### Les objectifs (`outils/objectifs/objectifs.js` et `objectifs.css`)

La vue `goals` (« Objectifs ») n'a plus qu'un hôte `#obj` (`data-casse="non"`), dessiné par `objRendre`
(appelé par `renderGoals`, qui garde la migration des objectifs d'autrefois et la pastille `#nav-goals` —
semaine et mois **en cours**). Même matière que la Discipline. **Données inchangées** : `data.goals =
[{id, period:'week'|'month', periodKey, label, source, firm, size, dir, target, current, log}]`, mesures par
`goalValue` / `goalSeries` / `goalPace` / `goalSplit` / `goalHint` d'`index.html` (`GOAL_SOURCES`) ; un objectif
vaut pour **une seule période**. En haut : bascule **Semaine / Mois** (`OBJ.per`, `objMode`), ‹ › (`objDecaler`),
calendrier maison (`#gl-week-pick` / `#gl-month-pick` sous l'icône), « Cette semaine » / « Ce mois », titre selon
l'état, **anneau** de la période (`objBilan` : moyenne des avancements — un plafond tenu compte la part de la période
déjà passée), quatre tuiles (atteints, en bonne voie, en retard / manqués, **série** de périodes gagnées d'affilée
`objSerie` — une période sans objectif ne la casse pas), « Configurer », « + Objectif », « Reprendre la semaine
d'avant » (`objReprendre`, `objAReprendre` : même mesure, portée et sens). **Une carte par objectif**
(`objCarteHTML`, état `objEtat` : atteint · en avance / dans le rythme · en retard sur le rythme · manqué · plafond
tenu / dépassé · à venir ; vert gagné, rouge perdu, or en cours) : logo de la firme (`fLogo`) ou icône de la
mesure, portée en pastilles, anneau, valeur / cible, **courbe du cumul jour par jour** avec la ligne du rythme et la
cible (`objCourbeHTML`), reste et « par séance » (montants et saisie libre seulement, `objParSeance`), « au rythme
actuel », détail par prop firm ; saisie manuelle : une pastille par séance → `jdDemander` (`objSaisir` →
`setGoalDay`). Clic sur la carte ou « Régler » = ses réglages ; × → `jdConfirmer` (`objSupprimer`). Dessous : la
**mosaïque** des 16 semaines / 12 mois (gagnée, partielle, manquée, sans objectif ; clic = la période,
`objAller`) et la **mesure par mesure** (périodes closes, un objectif libre sous son nom). Période vide : **trois
objectifs suggérés** d'après les données du membre (`objSuggestions`, cibles `objPropose` tirées de la moyenne des
6 périodes closes), « Ajouter les trois », la bibliothèque, « Reprendre » ; période passée vide : retour à la
période en cours. **« Configurer »** (`objCfgOuvrir({per, ong, id})`, `#obj-cfg`, classes `cpa-*` du centre
d'ajout) : bascule Semaine / Mois et ‹ › de la période, onglets **Bibliothèque** (`OBJ_BIBLIO` : Argent, Comptes,
Discipline, Libre ; valeur actuelle et cible proposée ; « Déjà là · régler »), **Mes objectifs** (liste,
Reprendre), **Réglages** (nom, mesure en pastilles, sens, prop firm en logos + « Une autre prop firm… », taille,
cible − / + `objCfgPas` et « Proposé »), à droite l'**aperçu** de la carte avec la valeur de la période et la
liste de la période ; tout se fait sur une copie (`OBJ.cfg.B`), « Enregistrer mes objectifs » écrit `data.goals` ;
Échap ou × avec des changements → `jdConfirmer`. `addGoal(period)` (palette) ouvre la bibliothèque ; `jumpWeek`
(colonne Semaine du calendrier) et la palette posent `OBJ.per`. Le bloc « Tes objectifs » de l'accueil est dessiné
par le module de l'accueil avec ce moteur (`objEtat`, `objBilan`, `objSerie` ; voir « L'accueil ») ; venu d'une de ses
cartes, `objAller(per, k, id)` ouvre la période et **la carte de l'objectif vient au milieu de l'écran et s'allume**
(`objViser`, `.obj-carte.vise::before` : anneau blanc qui respire deux fois ; fixe en mouvement réduit). Mouvement réduit :
rien ne bouge. Injecté par `python3 outils/comparateur/injecte.py`
(CSS avant `or-verre.css`). Test : `obj.mjs` (1440, puis 390, 360, 1280).

### Le coffre-fort (`outils/coffre/coffre.js` et `coffre.css`)

La vue `payout` (« Coffre-fort ») n'a plus qu'un hôte `#vt-host` dessiné par `vtRendre` (appelé par
`renderVault` avec le nouveau design ; l'ancien rendu reste en `.vt-v1` pour l'ancien thème). Données
de `vtDonnees` (= `a2Donnees` du tableau de bord, plus les preuves et les firmes). Trois sections :
**Le trésor** (le cadran du tableau de bord en plus grand, dégradés `vt-cf-*` à part ; tuiles : 12 mois,
ce mois-ci et l'écart, moyenne, record, le dernier, rythme entre deux payouts, pour 1 $ investi,
justifiés x / y, part des firmes ; **la courbe du trésor** cumulée, un point par payout ; **la vitrine**
avec un **sceau d'or** quand le payout a sa preuve — clic = visionneuse —, sinon un trombone
`vtPreuve` qui range le fichier relié, `d.payout`) ; **Les compartiments** (un coffre par prop firm,
couleur `jdFirmeCouleur` : n°, part du trésor, total, 12 mois en barres, record, moyenne, dépensé chez
elle, net, ×ROI, part retenue (demandé − reçu) ou comptes payés, comptes en pastilles, anneau des
justifiés) ; **Les justificatifs** (rangés par mois, tuile de dépôt en tête, cartes avec aperçu — PDF
rendus par pdf.js 3.11.174 de cdnjs, cache `VT_TH` —, étiquette Justificatif / Preuve / Facture, firme,
montant, date modifiables via `editDoc`, actions en icônes : ouvrir, `docToPayout`, `delDoc`). Une
preuve se relie au payout par `d.payout`, sinon toute seule : même firme, même montant (reçu ou demandé,
2 % près), la plus proche en date. Visionneuse maison `vtOuvrir` (Télécharger, Échap). Un fichier lâché
n'importe où sur la vue entre au coffre. Le trésor du tableau de bord a un bouton « Ouvrir le
coffre-fort ». Injecté par `python3 outils/comparateur/injecte.py`. Test : `coffre.mjs` (et 390 844).
**Le cadran** (`vtCadranHTML(D, tipFn)`, partagé avec le trésor du tableau de bord) : une porte de coffre
vivante — 12 segments d'or (un par mois, plus clairs quand le mois a rapporté, vides discrets, repère du
mois en cours), une bague de crans qui tourne (90 s), un reflet qui fait le tour (7 s), l'objectif en
anneau, le total qui monte de 0 (`vtCompter`) et brille ; les segments se dessinent à l'arrivée
(`vt-entree` / `a2-entree`, rejouée si on revient après 4 s, `VT_DER`). **Mois par mois** (`vtMoisHTML`, sous les huit tuiles 4 × 2 — 2 × 4 par requête de conteneur quand c'est
étroit) : au style du rail des mois de la comptabilité, 12 colonnes `.vt-mb` (fines barres d'or, montant
au-dessus, mois en cours en or, meilleur mois encadré), un clic ouvre le mois dans la comptabilité.
**Retirés, choix de l'utilisateur : la courbe du trésor et le « chemin des paliers »** (styles qui
n'allaient pas avec le site — ne pas les remettre). Le cadran prend des identifiants de dégradés uniques
(`VT_UID`) : celui du tableau de bord, caché plus haut dans la page, captait sinon les `url(#…)` et
le segment d'or ne s'affichait pas. **Refait façon salle de contrôle** (choix de l'utilisateur) : le trésor est un **pupitre** `.vt-salle`
(verre gris du site, sol en perspective, halo qui suit la souris `vtLier`, mot « Coffre » géant en contour) — à gauche **la porte
du coffre** (`vtCadranHTML`, `.vt-cf2`, aussi sur l'accueil), à droite les 12 derniers mois en grand (vert, qui comptent,
`.vt-tr-n`), ce mois-ci et l'écart, puis mois par mois **sans cadre** (barres vert plein, meilleur mois plus clair) ; en bas
**six instruments en bande à filets** (moyenne, record — seul repère d'or : filet d'or en haut —, le dernier, rythme avec ses
barres d'écart `.vt-ry`, pour 1 $ investi avec jauge et seuil `.vt-jg`, justifiés en jauge). **La porte** (choix de l'utilisateur : « remets la couleur en or, le fond noir était mieux ») : les mois en
**éventails de cinq fines aiguilles d'or** (plus longues au centre, longueur selon le montant, or plein, pointe claire
`.vt-sg-pt` ; `.vt-sg-v` = une aiguille ; plus de lingots rectangulaires, « la forme fait moche », choix de l'utilisateur), liseré moleté
d'or qui tourne lentement, **porte noire** à bord d'or (dégradés `fond` / `bord` / `coeur` propres à chaque cadran), huit
verrous d'or qui se ferment à l'arrivée (`.vt-cf-vb`), métal brossé, rivets, disque à combinaison qui tourne puis s'arrête
(`.vt-cf-crans`, index doré), objectif en anneau ; **le mois en cours** = son nom dans une capsule d'or (`.vt-sg-cap`) et une
petite aiguille (`.vt-cf-aig`) — plus de triangle flou (« horrible »). Une version en verre gris et lingots verts a été
essayée puis refusée : ne pas y revenir. **Le survol d'un mois** (choix de l'utilisateur : « tout s'éclaire, ça rend pas bien ») : ses aiguilles
restent fines et passent en ivoire, ses crans vides s'allument, les autres mois s'estompent (`.vt-cf2:has(.vt-sg:hover)`) —
jamais de trait épaissi ni de grand halo. **La vitrine** : présentoir, chaque certificat se reflète (`-webkit-box-reflect`), s'incline
vers la souris avec un projecteur, arrive en se retournant. **Les compartiments** : liseré du haut à la couleur de la firme,
rang en filigrane (`.vt-cp-rg`), petite roue de porte qui tourne au survol (`.vt-cp-porte`), total en vert qui compte, barres
pleines à la couleur de la firme, inclinaison et projecteur. **Les justificatifs** : la fente du coffre (`.vt-fente`, une
feuille y glisse en boucle). **La vitrine** est une section à part (`vtVitrineHTML`), onglets **Payouts** / **Challenges validés**
(`VT_VIT`, gardé dans `jd-vt-vit` ; challenges = comptes `state:'passed'`, date `passedAt`, `vcChallenges`).
**Les certificats** (`outils/coffre/certificat.js`, `vcOuvrir('pay', id du payout)` ou
`vcOuvrir('chal', clé du compte)`, aussi depuis la vitrine du tableau de bord) : inspirés des vrais
certificats des prop firms, au dessin de Minotor, **dessinés en canvas** (`vcDessiner`, 1080 × 1350 ;
story 9:16 `vcStory`, 1080 × 1920) — l'aperçu est l'image exportée. Contenu : marque, logo de la firme,
« PAYOUT » + « CERTIFICAT » (ou « CHALLENGE » + « VALIDÉ ») entre équerres d'or, « Décerné à » (pseudo,
sinon prénom nom, modifiable dans la fenêtre), montant, médaille au taureau, six informations
(`vcDonnees`), « Vérifié par Minotor Trading » et un n° `MT-AAAA-P…`/`C…`. Fenêtre `#vc-ov` : format,
nom, **Télécharger** (PNG nommé), **Partager** (`navigator.share` avec le fichier, si le téléphone le
permet), **Publier dans la communauté** (`soc.img` compressé par `socCompresser`, texte prérempli dans
le compositeur du Fil). Un dessin par tour (`VC.tour`), polices attendues une fois. Dans la fenêtre, le certificat entre en se retournant, flotte, suit la souris en 3D (`--rx/--ry`) et un reflet le traverse (`.vc-eclat`). La story porte « minotortrading.com ». Test : `certificat.mjs`
(et 390 844).

### Le calendrier (`outils/calendrier/calendrier.js` et `calendrier.css`)

La vue `calendar` n'a plus qu'un hôte `#kal`, dessiné par `kalRendre` (appelé par
`renderCalendar` ; `calRendre('hcal')` d'autrefois reste pour l'accueil). Centré sur le
**P&L de trading** : chaque case = somme des séances (`pd.days` de tous les comptes) en carte de
chaleur vert / rouge (intensité `--i` = |P&L| / plus gros jour), nombre de trades et % gagnants
(carnet `pd.tv.trades`), puis pastilles : payout, dépense, validé, cramé, note ; point de la
Discipline ; annonces macro (`macroDe` : CPI, PPI, NFP, FOMC ; `MACRO_CAL` tenu jusqu'au 31 décembre 2026, d'après le BLS et la Fed). Colonne **Semaine** (total, jours,
verts ; clic = objectifs de la semaine). Chiffres du mois : P&L, jours gagnants (anneau), meilleur et
pire jour, série verte, argent réel, jalons. **Portée** : tous, Challenges, Financés, Live ou un compte (bouton du rail → liste maison `kalCompteMenu`, recherche, logos, par phase) ;
**couches** (Argent, Jalons, Discipline, Annonces, Notes) ; vue **Année** (12 mosaïques, meilleur / pire
mois). Un clic sur un jour ouvre le **panneau du jour** `#kal-p` (séances par compte → fiche, argent,
jalons, Discipline → `jourVersRisk`, **note du jour** et étiquettes Repos / Jour de news / Revue / Absent dans
`data.calNotes[iso]`, « + Dépense » / « + Payout » datés → centre d'ajout). Clavier : ← / → (mois, ou
jour quand le panneau est ouvert), Échap. État dans `KAL` (`localStorage` `jd-kal`). **Relief 3D** (bouton de l'en-tête, `KAL.relief`, `kalRelief`) : le mois incliné
(`.kal-scene.relief`), chaque jour tradé monte en tour `.kal-tour` (hauteur selon |P&L|). Le même
dessin sert aussi à **l'accueil** (`#kal-home`, `kalAccueil` via `renderHomeCal` : en grand, toute la
largeur, format `accueil` sans relief ; un clic ouvre le jour dans le calendrier). **Before 30 n'est pas touché** : c'est
l'espace de Hichem (l'associé), son calendrier reste celui d'origine. Test : `kal.mjs` (et 390 844).
**Refait façon salle de contrôle** (choix de l'utilisateur : « un design plus poussé », « il manque d'animation ») :
en haut **un seul pupitre** `.kal-salle` (le bandeau `.kal-k.vedette` + cinq instruments sans cadre, séparés par des
filets, `data-carre`) — **même verre gris que les cartes du reste du site** (`--lg-*` ; pas de noir plein, choix de l'utilisateur), sol en perspective qui défile (`.kal-s-fond .sol`), halo qui suit la souris
(`--mx/--my`), faisceau, **nom du mois géant** en contour (`.kal-s-mot`), point « en direct », P&L du mois en grand
(vert ou rouge, `--t`) qui compte (`.kal-nb[data-v]`, `data-c` = format court) ; à droite **la courbe du cumul**
(`kalCourbeHTML` : viseur `.kal-v-x` et bulle `.kal-v-tip` au survol, clic = le jour) et **le code-barres des jours**
(`kalCodeHTML`, une barre par jour autour de zéro). Instruments : anneau des jours gagnants, meilleur / pire jour en
barres, série verte (flamme qui vacille, pastilles des 10 dernières séances), argent réel (barre reçu / dépensé),
jalons. **Les liens** (`kalLier`) : survoler la courbe, une barre ou une case allume le même jour partout (`.lie`,
`data-iso`) ; la case s'incline vers la souris (`--rx/--ry`) avec un projecteur (`--spot`). Cases : grand numéro fin,
P&L, anneau de réussite des trades (`.kal-j-r`), lueur qui monte du bas (`.kal-j-niv`, reflet sur les jours forts
`.fort`), aujourd'hui = liseré blanc qui tourne (`--kal-a`). Semaines : sept petites barres (`.kal-sem-b`).
**Animations** (`kalAnimer`, seulement à l'arrivée `window.kalEntree`, au changement de mois `window.kalDir` ou de
vue — pas quand on change de portée ou de couche) : mot du mois qui se resserre, sol qui se pose, courbe qui se trace,
barres qui poussent, cases qui s'allument en diagonale (`--r`, `--c`), faisceau qui balaie la grille, page qui se
retourne dans le sens du mois choisi (`kal-glisse-d/g`), mois de l'année en cascade. Rien en mouvement réduit.
Plus d'or dans le calendrier : aujourd'hui et la sélection en blanc, annonces en rouge, payouts en vert. Le même
pupitre s'affiche sur l'accueil (`#kal-home`).

### Le responsive (`outils/responsive/responsive.css`)

Retouches qui ne tiennent à aucun module, injectées par `python3 outils/comparateur/injecte.py` juste avant
`or-verre.css`, contrôlées par `responsive.mjs` (parcourt les vues, la fiche, l'assistant, Mon profil, la
Communauté, le comparateur — liste, fiche, Affiner, comparaison —, les guides, le centre d'ajout, le bilan, les
fenêtres Configurer, le Mode Trading et l'admin ; signale le défilement horizontal de la page et tout bloc qui
sort de l'écran sans conteneur qui défile ; captures dans `shots/resp/<largeur>/`). Retenu : cartes du tableau
de bord centrées sous 820 px (toujours 320 px), dates de la fiche sur deux colonnes sous 520 px, bénéfice net
de l'accueil aligné à gauche sous 900 px (et, de 1024 à 1440 px, le bloc « Bonjour » se rétrécit pour que le net reste à droite
au lieu de passer dessous), barre de sélection du comparateur sans décalage du menu sous 1200 px
et sur deux lignes en tablette, colonnes de l'admin « Prop firms du comparateur » qui se partagent la place ;
la photo du compte reste dans la barre jusqu'à 860 px (`barre.css`) ; la **vue liste du comparateur suit la
largeur de son conteneur** (`@container cpxl` : 1060 / 880 / 600 px), pas celle de l'écran ; sous 820 px, les choix
de la barre du tableau de bord (Grouper, Afficher, Vue) défilent au doigt au lieu d'être coupés (test `cartes.mjs`).

### Les boutons d'or en verre liquide (`outils/boutons/or-verre.css`)

Choix de l'utilisateur : **plus aucun bouton d'or plein** (dégradé vif, texte sombre) sur tout Minotor Trading. Tous
les boutons dorés sont du **verre teinté d'or, discret** : fond translucide (`--ov-fond` sur `--ov-teinte`), liseré
doré fin, texte or pâle `#F1DB94`, reflet en haut, léger halo au survol ; les onglets, jours et pastilles choisis
prennent la même matière, plus légère. Fichier injecté **en dernier** par `python3 outils/comparateur/injecte.py`
(après tous les modules) ; chaque sélecteur reprend celui d'origine précédé de `html.v2`. Un nouveau bouton doré :
l'ajouter à la liste de ce fichier (ou lui donner directement cette matière) — un bouton dessiné par un pseudo-élément
aussi (le « Ouvrir → » de l'entrée de l'empire est le `::before` de `.m3-entree` ; `orverre.mjs` les regarde). Before 30 n'est pas touché (espace de
Hichem). Les repères de données (cases du calendrier « parfait », cases cochées, compteurs) restent en or. Test :
`orverre.mjs` (parcourt les vues et les fenêtres, liste tout bouton encore en or plein ; « liste » pour le détail ;
et 390 844).

### Jamais de dégradé sur le vert ou le rouge (choix de l'utilisateur)

« Quand tu mets les couleurs rouge ou vert, je ne veux pas de dégradé, ça fait moche » : un montant, une barre, une
jauge, une case ou une aire en vert / rouge est d'**une seule couleur pleine** (`#2FCB6E` / `#4BE08A` en texte,
`#F2555A` / `#FF8A8E` en texte) — plus de texte en dégradé (`background-clip:text`), plus de barre en dégradé. Fait
dans la comptabilité, le calendrier (cases, code-barres, instruments, tours du relief) et le graphique « Mois par mois »
(`renderMoneyChart`). Un nouveau bloc : couleur pleine.

### Un seul vert (choix de l'utilisateur)

Le turquoise d'autrefois (`#14B8A6`, `#2DD4BF`, `#5EEAD4`, `#0D9488`, « tire sur le cyan ») est remplacé **partout** par le
même vert que les gains : `#2FCB6E` (base, `--v-green`), `#4BE08A` (clair), `#7DEBA8` (pâle), `#1C9E5A` (foncé),
`#B5F7CF` / `#D9FBE7` (très pâles), dans tous les modules (`outils/*`), la couche v2 et les parties d'origine
d'`index.html` (objectifs d'autrefois, jalons, cycles, graphique « Mois par mois » `CH_IN`). La phase **Financé** prend
ce vert. Seul Before 30 (espace de Hichem) garde ses couleurs. Ne plus introduire de turquoise.

### L'or rare (`outils/boutons/or-rare.css`)

Choix de l'utilisateur : « de l'or un peu trop partout, ça fait pas classe — rare, léger, équilibré ». L'or ne reste
que pour **la marque** (logo, MINOTOR TRADING), **l'action principale** d'un écran (boutons de verre doré
d'`or-verre.css`) et **un seul repère par section** (le cadran du coffre, le record — certificat `.a2-ce.rec`,
tuile `.vt-k.rec`, meilleur mois `.vt-mb.top` —, la médaille du classement, le mode boss, le code promo, la note
Minotor, la carte de l'Empire, les jauges de la phase challenge). Tout le reste est neutre : **chiffres en blanc**
(trésor, vitrine, compartiments, tuiles, objectifs, verdict, cartes de compte), étiquettes au-dessus des titres en
gris, **onglets et périodes choisis en verre clair** (plus de pastille dorée), icônes dans des tuiles à filet
blanc, cadres en filet blanc, compteurs en pastille neutre ; dans `#acc2`, `#vt-host`, `#st2`, l'accent
`--a2-or-l` devient un ivoire discret (`#E6E1D3`). Fichier injecté **en tout dernier** (après `or-verre.css`).
**Deuxième passe** (« plein de choses encore en or : mets du vert, du rouge ou du blanc ») : l'or des **données**
disparaît aussi — les variables d'or de chaque module (`--a2-or`, `--k-or`, `--cp-or`, `--d-or`, `--o-or`, `--mt-or`,
`--c-gold` du comparateur) deviennent l'argent `#D6D6DB` / `#F2F2F4`. **Vert** = ce qui réussit (jours tenus de la Discipline,
« Payé », sceau d'un payout justifié), **rouge** = ce qui coûte, **blanc** = le neutre (jauges et cartes de challenge,
anneaux « en cours », « Sommet » de la courbe, radar, long, annonces du calendrier, aujourd'hui en disque blanc,
« moyen » des jauges et des notes, frise / horloge / barres du guide, meilleure tranche de l'horloge des stats
cerclée de blanc). L'admin (salle de contrôle noir et or), l'écran d'accès, le bilan et Before 30 ne sont pas touchés.
**Troisième passe, page par page avec l'utilisateur** : **plus aucun or plein nulle part** (« c'est horrible ») — les
ronds « + » (Ajouter un compte, photo de profil, centre d'ajout), compteurs et étiquettes en verre clair ou disque blanc ;
**un gain en vert** (la vitrine : chaque certificat a un **liseré vert et le montant vert** ; **le record est une carte d'or brillante** — fond d'or, liseré d'or clair, reflet qui passe en boucle `a2Brille`, étiquette « Record » en or, montant en blanc —, payout du calendrier, « Payé », meilleur mois du coffre, médaillons des
repères de l'accueil) ; **un compte en gain en vert** — même vert que le financé, challenge compris — et **en perte
en rouge** (cartes « Tes comptes en cours », `.a2-ca.neg`) ; **les annonces CPI / PPI / NFP / FOMC en rouge** (c'est
important) ; ce qui est activé (cases cochées, interrupteurs, coches de la Discipline) en vert ; bouton Mode Trading :
texte et flèche blancs, seul le pictogramme reste doré. Test : `orplein.mjs` (tout fond d'or opaque visible).
**Ne pas abuser du blanc non plus** (choix de l'utilisateur : « le blanc, faut pas en abuser ») : dans le comparateur,
**le prix des offres est en vert** (cartes `.cpx-px b`, liste `.cpx-l-p b.px`), **le code promo en or** (verre doré
`.cpf-code`, jamais d'or plein) et **les notes moyennes en ambre** (`--c-amber` `#F0B44C` : anneau d'une note de 7,
jauge « moyen » de la lecture Minotor) — vert pour le haut, rouge pour le bas. Un nouveau bloc : pas d'or par défaut. Test : `ordose.mjs` (compte l'or par vue, page entière ; « detail » pour les sélecteurs).

### Les statistiques (`outils/stats/stats.js` et `stats.css`)

« Le cockpit ». La vue `stats` n'a plus qu'un hôte `#st2` (`data-casse="non"`), dessiné par
`st2Rendre` (appelé par `renderStats`) ; tout le code est préfixé `st2`. Les calculs passent une fois
par rendu par `st2Donnees(data)` (`D`) : période `D.B` (`st2Bornes`), séances `D.S` / `D.S0` / `D.Sall`,
journées `D.J` (tous comptes additionnés à une date), trades `D.Tc` (toutes les copies : l'argent) et
`D.T` (une décision par trade : les comportements), edge `D.EJ` / `D.ET` (`st2Edge`), constats `D.cts`,
firmes `D.F`. **La période pilote toute la page** (rail 30 jours · Ce mois · 3 mois · Cette année ·
Depuis le début, et « Un mois » : fenêtre maison `.st2-pop`, mois teintés par leur net) et se compare
toujours à sa **période jumelle** (les 30 jours d'avant, le mois d'avant à la même date… ; en « Depuis le
début », la tendance 30 j contre les 30 d'avant). État dans `ST2` (`localStorage` `jd-st2`).
`statsCalc(per)` prend la période en argument (`{de,a}`) ; **l'Empire l'appelle sans argument** (toute
l'histoire, plus de filtre global `statsMois`). **Dédoublonnage** (`st2Trades`, mémorisé) : un CSV importé
depuis un groupe linké est copié dans chaque compte avec les mêmes `id` — une seule décision, jamais
entre comptes indépendants. **Heure de Paris** : `st2Paris` convertit l'heure du relevé (`data.tvFuseau`),
décalage lu une fois par semaine (heure par heure la semaine d'un passage à l'heure d'été) dans le cache
`ST2_OFF`, jamais d'`Intl` par trade. Pendant un rendu, `firmGroupOf` est mémorisé (`st2AvecCache`).
Les neuf plaques, après la barre collante (titre, période, sommaire `.st2-nav` qui suit la lecture) :
**le verdict** (cadran des journées, phrase « Tu progresses / recules / tiens ton niveau », 4 tuiles avec
delta), **le mot du coach** (`st2Coach` : constats chiffrés — fuite, force, à faire — avec seuil
d'échantillon ; « Ajouter à ma Discipline » `st2Regle` → `jdConfirmer`, la règle rejoint `risk.regles`),
**la courbe** (cumul, période d'avant en fantôme, creux, jalons, viseur ; barres journées / semaines /
mois), **ton edge** (six jauges, par trade ou par journée, seuil d'équilibre), **le rapport de la semaine**
(indépendant de la période, `rapSem`, seule sa plaque se redessine, Partager → `rapPartager`), **quand tu
gagnes** (horloge 15 min / 1 h en heure de Paris, règle d'arrêt, jours de la semaine, jours d'annonce),
**ta manière** (long/short, instrument, durée, rang, après une perte, discipline, note, comptes en
parallèle), **la synthèse des trades**
(cascade brut → frais → net, 9 tuiles ; sans trades : « Tes trades n'ont pas encore parlé ») et **tes
comptes** (anneaux Challenge / Financé / Live, durée de vie, par prop firm, par taille). Compte neuf :
page vierge `#st2-vierge`. La barre collante vit dans un dock `.st2-dock` collé juste sous la bande défilante ; collée (`#st2.st2-colle`, `st2Colle`), un voile opaque masque ce qui défile derrière. Graphiques divergents communs (`st2DivHTML`, `st2Echelle` : zéro net, graduations, meilleure colonne cerclée d'or, pire de rouge) pour l'horloge, les jours de la semaine et le rapport de la semaine. Chaque constat du coach a un gros chiffre qui dit la même chose que son titre (`fig`), « À faire » rappelle la fuite visée et un second geste. Anneaux de « Tes comptes » : taux sur les comptes terminés, sinon « N en cours » en pointillé, sinon « Aucun… ». Bulles maison `st2Tip` (`data-st`, une seule `#st2-tt`). Arrivée (`stEntree` posé
par `switchView`) : cascade, tracés, chiffres qui montent ; `saveUserData` → `st2Planifier` (un rendu, sans
animation, défilement gardé, focus clavier rendu à son équivalent). `saveUserData` vide la mémoire de `st2Trades` (`window._st2T=null`). Les phrases prennent les formes accordées de la période (`B.sur` « sur les 30 derniers jours » / « en octobre 2026 » / « sur toute ton histoire », `B.dela`, `B.prec.aux` « aux 30 jours d’avant ») : ne jamais coller `B.lib` derrière une préposition. Le cœur du cadran reste dans le disque libre sous l'arc de réussite (contrôlé par le test). Rien de prédit (pas de Monte Carlo, pas de chances de passer), pas
d'entonnoir. Injecté par `python3 outils/comparateur/injecte.py`. Test : `stats2.mjs` (et 390 844).

### Les vestiges de l'ancien design (`outils/design/v12.css`)

L'ancien thème « HUD » (cartes en biseau `--chamfer`, angles vifs, pointillés,
barre de couleur à gauche) passe au verre liquide : `html.v2{--chamfer:none}`,
coins arrondis et matière `--lg-*` sur les cartes de Before 30, du total Propfirms, du carnet de trades, de la fiche
compte ; la couleur de chaque carte reste en lueur dans le coin (`--teinte-v12`) ;
les pointillés deviennent des encarts de verre. Polices : avec le nouveau design,
seul Cinzel (le logo) est chargé depuis Google (`#jd-polices`, `data-v1`/`data-v2`
basculés par `jdDesign`) ; Share Tech Mono, Orbitron, Rajdhani et Montserrat
pointent vers Geist (`v2-head.html`), chiffres alignés (`tabular-nums`).
Une nouvelle carte : la mettre dans la liste de `v12.css` (ou utiliser `--lg-*`).
Filet de sécurité `v12.js` : après chaque rendu (et à chaque changement de vue,
sur la vue affichée), tout bloc à fond ou cadre, d'au moins 70 × 26 px, aux
coins < 6 px reçoit `jd-arr` (16 px, 10 px pour les petits ; collé au bord d'une
carte arrondie : seulement les coins communs). Tableaux, champs, graphiques, carte
3D exclus ; `data-carre` exclut un élément. Les petits éléments (14 à 40 px de haut : pastilles,
onglets, petits boutons) deviennent des pilules (`jd-arr-pil`) ou prennent 8 px
(`jd-arr-s`) ; le biseau de l'ancien thème (`clip-path` en polygone) est retiré
(`jd-arr-nc`). Le filet repasse après chaque clic (ce qui s'ouvre sans toucher au
DOM) et reprend un élément dont le code a réécrit la classe. Les pastilles dont la
classe est réécrite à chaque rendu (`rd-tag`, `per-now-tag`, `dc-n`, `dc-sum em`,
`day-st-btn`) ont aussi leur règle explicite dans `v12.css`. Les champs des
registres (`.tbl .cell-in`) ont la matière des autres champs (34 px, coins 10 px).
**Champs nombre sans flèches** (choix de l'utilisateur). Les montants en dollars des registres et du coffre
sont enveloppés dans `span.jd-usd` (le « $ » dans le champ). Les pilules du filet ont
un rayon figé en px (`--jd-arr-r`) ; les bulles (`.ch-tip`, `.tv-tip`) sont hors filet.
Dans les registres, les logos des firmes font 28 px. Les **chevrons de repli**
(`acc-grp-ch`, `dc-ch`, `tv-s-ch`, `tvj-ch`, `drisk-chev`, `hud-moi-ch`) sont des
pastilles de verre rondes au chevron fin, qui pivotent avec un rebond et
s'éclairent d'or au survol.
**Pas de carte derrière les cartes** : une grille de tuiles (`kpi-grid fc-kpi`)
est transparente, et un message vide (`tbl-empty`, `adm-vide`, `st-vide`) posé
dans une carte n'a pas son propre cadre. Le filet ne touche pas aux enfants d'un
parent arrondi qui les découpe (`overflow`). `coins.mjs` vérifie les deux.
Le contour de focus garde la forme de l'élément : son rayon de 4 px ne vaut que pour l'ancien thème (il faisait
d'une pilule qui prend le focus un rectangle, que le filet figeait ensuite à 10 px ; test `csvdepot.mjs`).

### Le carnet de trades et le graphique de la séance (`outils/design/v13.css`)

Le carnet (`#tv-sec` sur la fiche, `.tvj-b` dans une séance) en verre liquide :
tuiles de verre arrondies et espacées (bandeau du net, la première en vedette
dorée ; trois cadrans ; les 12 mesures sur une seule plaque à filets fins ;
P&L cumulé ; séances), libellés en casse de phrase, chiffres Geist alignés.
Anneaux façon iOS (`tvDonut(segs, [valeur, légende])` : arcs arrondis séparés,
chiffre au centre), barres du P&L en dégradé (identifiants uniques `tvCourbeN`).
Le graphique de la séance (`.sg`) est une carte de verre ; unités et fuseaux en
rail à lentille ; légende en pastilles ; Lightweight Charts sans logo
(`attributionLogo:false`, attribution TradingView en lien dans le pied), police
Geist, grille horizontale seule, axes sans filet, réticule d'or, pas de ligne
du dernier prix. Bulles (`.tv-tip`, `.sg-tip`) en verre flouté. Sélecteurs
`:is(#tv-sec,.tvj-b)` : les `.tv-g` des Statistiques et les tableaux de l'admin
ne bougent pas. Sur mobile, la fiche (`#account-page-host .modal-body`) et le
carnet d'une séance rendent de la largeur au graphique.
Sur les **cartes de compte** (même fichier, mêmes hauteurs 599 / 661) : le carnet
(`.acc-tv`) n'est plus qu'une rangée de trois pastilles de verre, sans mention
« Carnet » ni net (choix de l'utilisateur) : nombre de trades (icône dorée), % gagnés
(anneau, pastille verte ≥ 50 %, rouge sinon), longs / shorts (barre fendue verte /
rouge) ; détail dans les bulles `data-tip` ; la petite courbe (`buildEquityChart`) part de 0 $ un pas
avant la première séance, aire en dégradé jusqu'à la ligne de base, verte
au-dessus et rouge en dessous (clipPath), sans étiquettes ni points
intermédiaires, point final seul ; la plaque de la courbe et celle de l'objectif
sont du verre creusé. Au survol d'une séance, l'invite « agrandir » s'efface.

### Propfirms ← comparateur

La page Propfirms (vue `sim`, catalogue `data.catalogue` propre à chaque membre)
reprend les prix du comparateur : une gamme reliée (`cpf:{f,p}`) recopie à
chaque affichage les tailles de la formule (prix avec code officiel, prix
public, activation, objectif, perte max) via `cpfPfSync`, appelé par
`ensureSimShape`. Le reset et le tarif de pack restent saisis par le membre.
`cpf:false` = gamme déliée (prix à la main). Les gammes d'origine se relient
seules (`CPF_PF_LIENS`). Logos des cartes = logos du comparateur.
**Tout le comparateur y est** : chaque formule d'évaluation (prix connus) de
chaque firme publiée a sa gamme reliée (`cpfPfCompleter`, appelé par
`cpfPfSync`), rangée sous la carte de sa firme (une carte par firme, celles qui
manquaient comprises), dans l'ordre du comparateur (`cpfPfRang`) et sous le nom
de la formule. Une gamme retirée ou déliée ne revient pas
(`data.catalogueRetires`, clés « firme/formule »). Au-delà de 3 types de compte
(ou si leurs noms dépassent 30 caractères en tout), le rail des gammes devient
une liste maison (`.pf2-gam.liste`). Plus d'éditeur de catalogue à l'écran :
`cpfPfAjouter`, `cpfPfPerso`, `cpfPfRelier`, `cpfPfDelier` restent dans le code
sans bouton. Facturation au
mois : `CPF_PF_MENSUEL` / `cpfPfMensuel` (Phidias : mensuel sauf « OTP »).
Sources : `outils/comparateur/cpf-pf.js` et `cpf-pf.css` (même injection).
**La caisse** (nouveau design, `simCaisseHTML`, styles `.spn` en fin de `outils/design/v8.css`) :
en haut de la page, un seul panneau de verre sous le titre « Ton panier » — les cycles en pilules sur une ligne dans un rail en pilule (rayons emboîtés ; `v6.css` impose 28 px aux `.cyc-tabs`, surchargé par `:is(#jd-v12,…)`)
(`simCyclesHTML`, mêmes `.cyc-t` déplaçables, Renommer / Supprimer en icônes), à gauche les lignes
du panier (logo, firme, formule · taille, quantité − / +, total et détail, ×) ou un panier vide
avec « Voir les prop firms », à droite l'addition (total en or, en €, Comptes / Remise / Resets /
Activations / HT / TVA, durée des abonnements − / +, « Vider le panier »), et « Tout le plan » en
pied quand il y a plusieurs cycles. Sur mobile l'addition passe au-dessus. L'ancien rendu
(`sim-tot`, `#sim-panier`) ne sert plus qu'à l'ancien thème (`.sim-v1`).

## Tests

Tests navigateur Playwright dans `outils/tests/` (Chromium déjà présent dans
les environnements Claude Code web : `/opt/pw-browsers/chromium`).

```
cd outils/tests && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install
node geoo.mjs            # cartes 320×599
node sfeed.mjs 1440 900  # le Fil : stories, compositeur, posts, respects, commentaires (et 390 844, « strict » pour des règles strictes)
node svtest.mjs 1440 900 # la page profil : bandeau, 4 semaines, onglets, côte à côte (et 390 844)
node svabo.mjs           # profils privés, demandes d'abonnement
node svprive.mjs         # passage en privé
node sfreg.mjs           # réglages Comparer / story, recherche
node socprive.mjs        # profil privé : bandeau du classement / Comparer, « Passer en public », taille du partage
node commu.mjs 1440 900   # Communauté : rubriques et couleurs, pupitre sans montant, pouls, Fil, profils sans montant, feuille d'édition, Ta présence ; à chaque étape rien ne déborde, aucun libellé hors de son bouton, aucune étiquette qui en chevauche une autre, aucun bloc écrasé, rien de natif, cibles de 40 px (et 1280 800, 390 844, 360 740)
node profil.mjs          # Mon profil
node cycdrag.mjs         # pastilles de cycle déplaçables (Propfirms)
node lien.mjs            # comptes linkés : groupe, CSV commun, notes, groupe Live titré « Live » (et 390 844)
node lienfiche.mjs        # CSV : la page du groupe → tous ses comptes, la fiche d'un compte → lui seul
node lkvider.mjs          # effacer les CSV de tout un groupe : une séance ou tous les carnets (et 390 844)
node lienwiz.mjs         # lier des comptes dès leur création (assistant)
node seances.mjs         # pas de jours : séances seules, fiche « Reste à faire », pas de séance le week-end
node vocal.mjs 1440 900  # vocaux des notes de session : enregistrer, texte dans les notes, lecteur, annuler, supprimer, sans retranscription, micro refusé, fiche fermée, groupe linké, copie Firestore (et 390 844, 360 740)
node dd.mjs              # drawdown EOD/trailing, validation Financé/Live + buffer, payouts (le dernier effacé retire « Payout sorti »), Live dans la liste des comptes
node essai.mjs           # production : fonctions à l'essai éteintes, payouts et Live actifs
node sccmp.mjs 1440 900  # Communauté → Comparer : un menu déroulant par trader (replié), Regroupé par défaut (« ×N comptes ») / Par compte, rail de dates, bougies, rejeu, plein écran, repli, couleurs, rien ne déborde (et 1280 800, 390 844, 360 740)
node sccl.mjs 1440 900   # Communauté → Classement : podium, ta place, périodes et critères, aucun montant, profils privés exclus (et 1280 800, 390 844, 360 740)
node graphe.mjs          # graphique de la séance (bougies simulées), 1440 900 et 390 844
node comparateur.mjs     # comparateur, guides, admin Firmes (et 390 844 pour mobile)
node pftout.mjs           # Propfirms : toutes les formules et firmes du comparateur
node pfcpf.mjs           # Propfirms ← comparateur : logos, prix reliés
node logos.mjs           # logos des firmes : cartes, barre défilante, menus, compta, stats
node logoforme.mjs       # aucun logo de firme étiré (toutes les vues, fenêtres et listes ; mesurés au repos, animations d'entrée finies ; et 390 844)
node menus.mjs           # aucun menu natif : souris, clavier, doigt, suggestions
node verre.mjs           # cases à cocher, calendrier, mois, horloge en verre liquide
node orverre.mjs          # aucun bouton d'or plein : tous en verre doré discret (vues et fenêtres, pseudo-éléments compris ; et 390 844)
node coins.mjs           # aucune carte à coins carrés (vues, fenêtres, onglets ; 390 844 pour mobile)
node carnet.mjs           # carnet de trades et graphique de séance : captures, rien ne déborde (et 390 844)
node cartes.mjs           # cartes : ligne du carnet, petite courbe, tailles 599 / 661, P&L négatif « -$670 » (carte, fiche, fenêtre du graphique, repères sans chevauchement), saisies échappées, choix de la barre qui défilent au téléphone (et 390 844)
node cptapay.mjs          # payouts → comptabilité (profit split), séances du carnet repliées
node paygrp.mjs           # payouts : plusieurs comptes / groupe linké, montant global, profit split saisi (et 390 844)
node payreg.mjs           # registre des payouts : demandé / reçu / frais, liaison registre ↔ compte
node cycle.mjs            # financé : buffer → payout n°N → dispo, après retrait le cycle repart ; mode boss en dollars
node activ.mjs            # frais d'activation du financé à la validation d'un challenge ; financé numéroté si son nom est pris
node compta.mjs           # comptabilité : bilan, prop firms, journal, mois par mois (et 390 844)
node cpaj.mjs             # centre d'ajout : saisie groupée, factures lues, tableau collé, comptes sans achat, lots
node cpapay.mjs           # centre d'ajout en mode payout : compte financé, demandé → reçu, lien au compte
node cpstatut.mjs         # statut des achats : lu sur le compte (payé ×N), à la main, relier à un compte suivi
node bilan.mjs            # bilan pour le comptable : périodes, €, sections, PDF A4, CSV
node disc.mjs             # Discipline : reprise des règles, bilan du soir par compte, Configurer (et 390 844)
node obj.mjs              # Objectifs : semaine / mois, cartes, historique, Configurer (bibliothèque, portée, cible), suppression, suggestions (et 390 844)
node stats2.mjs 1440 900   # Statistiques : période et jumelle, comptes linkés, heure de Paris, coach, états vides (et 390 844)

node coffre.mjs           # coffre-fort : trésor, courbe, vitrine et sceaux, compartiments par firme, justificatifs, dépôt (et 390 844)
node certificat.mjs       # certificats payout / challenge validé : image 1080×1350, story, nom, téléchargement, communauté (et 390 844)
node kal.mjs              # calendrier : P&L par jour, semaines, portée, couches, année, panneau du jour (et 390 844)
node csvjour.mjs          # CSV Tradovate sur une séance ajoutée avec « + Séance » ; frais corrigés dans l'aperçu → P&L de la séance
node fuseau.mjs           # dates au jour de Paris sur un appareil à l'ouest de Greenwich (TZ=America/Martinique par défaut) : fiche, création, validation ; palette le 31 (douze mois)
node csvdepot.mjs         # CSV déposé n'importe où sur la fiche, messages en fenêtre maison (et 390 844)
node tvformes.mjs         # relevé Tradovate sous toutes ses formes (P&L, PM, Excel FR, tabulations, ISO)
node popups.mjs           # confirmations et questions en fenêtre maison, aucune boîte native ; « Garder » garde la date de validation, restaurer efface la raison du cramage ; aucun title (bulles maison) (et 390 844)
node mtrade.mjs 1440 900  # Mode Trading : fonctions Vercel sur relevés réels (Forex Factory, méthode FedWatch, rendements, secours), calendrier jour par jour (jours, clavier, filtres gardés, maintenant, prochaine, réel, semaine suivante de Minotor, Forex Factory muet), comptes et discipline en menus déroulants par groupe (résumé, aria-expanded, clavier, état gardé, règle ×N cochée d'un coup, mixed), la Fed et les obligations US en deux blocs (Fed, trajectoire ; 3 mois → 30 ans, graphique, courbe des taux, pentes, inversion, sources muettes ; ancienne disposition « taux » reprise), aucun title ; une couleur par bloc (10 teintes distinctes, contours teintés ≥ 3:1, ombre de dépôt et masqués à la couleur du bloc), en-têtes identiques, briefing en lignes qui mènent au bloc, chrono des news, chiffre qui tombe, règles des firmes, discipline, fil, niveaux, grille libre, cibles de 40 px au doigt, mouvement réduit ; l'assistant, à l'heure simulée (p.clock) : compte à rebours plein écran à 30 s (assombrissement, règles des firmes, stratégie, « C'est tombé », chiffre en grand, la salle revient), titres rouges en grand et leur file (jamais par-dessus le compte à rebours ni la pause, aucun titre déjà là à l'ouverture), bulles (annonce, zone news, flat 15 / 5 / 1 min, jalons, cassures de niveaux), journal, pause, lumière du moment, plan du jour, équation par-dessus la salle, Essayer, réglages, fermeture à la main, rien qui déborde (et 390 844)
node mtbiblio.mjs 1440 900 # Mode Trading → la bibliothèque : api/serie, api/macro, api/taux q=histo, api/marche q=ndx sur relevés réels (mt-biblio.json) ; la Fed et les obligations (5 échéances, choix de l'échéance à la souris et au clavier, périodes gardées, graphique, courbe des taux au survol, pentes, inversion, briefing) ; la bibliothèque (ouverture, focus, recherche, catégories et couleurs, aperçus, ajouter deux fois, Échap → le nouveau bloc), 36 types posés dans la salle, réglages, sources muettes, retirer, masquer, rouvrir ; rien de natif, aucun title, 40 px au doigt, mouvement réduit (et 390 844)
node equation.mjs 1440 900 # équation du risque : moteur eqCalc* (synthétique NQ, ES et pétrole ; relevés réels eqmarche.json et eqmarche-cl.json), seuil d'amplitude = base × semaine × type × avancement (à l'aise, drawdown faible, objectif proche, palier, live ; plancher 80 %, plafond 200 % ; le calcul en mots), « Ta stratégie » (première ouverture, cinq questions, clavier, Échap, l'amplitude de base, les heures en cases — plusieurs sessions, la session asiatique, tes tranches ajoutées / retirées, chevauchements réunis, minuit, ancienne forme relue, au moins une exigée —, récapitulatif, Modifier, Passer, seuils en coulisse identiques sur le NQ, réglages experts des seuls admins), la branche en conseil (« Attends T2 », sans niveau, réglable d'un cran − / + et ↺, jamais notée, segment neutre de la roue, avis, report, pas à pas), tendance sans sens (aucun achat ni vente), 9 tuiles notées ramenées sur 20 (feu sur la valeur exacte, fiches v2 à dix paramètres gardées) + la bande « à chaque entrée », familles et couleurs (distinctes, aucune d'état, contrastes ≥ 3:1, niveau lisible sans elles), roue par famille, sommaire (clic → section, suit la lecture), par compte, saisie jamais écrasée, feu, avis, report, Discipline, historique, pas à pas, ES et pétrole à l'écran (?ref=), sans API, 36 comptes regroupés (clip et branche dépliés / repliés ensemble, jamais de vide sous le pourquoi d'une tuile étirée), barre du haut avec « Stratégie par défaut » (rien sur la journée, boutons sur une ligne, journée au milieu), cibles de 40 px au doigt (et 1280 800, 390 844, 360 740)
node accueil.mjs          # accueil : bandeau intact, plus de bandeau arc-en-ciel, coffre, vitrine, comptes et taux, séances, mois en grand, « Tes objectifs » (seulement avec des objectifs ; attente du défilement puis apparition ; une carte par objectif ; états et valeurs du moteur de la page ; couleurs ; pas d'or ; clic → l'objectif allumé dans Objectifs ; plaque → la période ; « Ajouter » jamais seul ; « + N » ; période vide ; objectif d'autrefois ; rien ne déborde, aucun libellé coupé, 40 px au doigt ; mouvement réduit) (et 390 844, 360 740, 768 1024, 1024 768, 1280 800)
node cpfwiz.mjs           # création d'un compte depuis le comparateur (et 390 844)
node barre.mjs           # menu du compte et notifications ; une écriture refusée par Firestore se voit, la dernière saisie part quand la page se ferme (et 390 844)
node acces.mjs           # écran d'accès, préchargeur, Google (et 390 844)
node onboarding.mjs       # onboarding d'un compte neuf : les trois chemins, passer / revenir / reprendre, données écrites, clavier, rien qui déborde (1440, 390, 360)
node tutoriel.mjs         # visite guidée : après l'onboarding, chaque étape posée sur un élément visible (jamais sous la barre du haut, la Communauté ouverte sur son pupitre), bulle dans l'écran (sans illustration au téléphone si elle couperait la cible), clavier, téléphone, relance (Mon profil, palette, aide), reprise, rappel (1440, 1280, 390, 360)
node admin.mjs           # admin : Pilotage, Membres, Prop firms, Communauté (et 390 844)
node before30.mjs 1440 900 # Before 30, le site à part : démo, gestes, import, Firebase simulé (n'écrit que before30) (et 390 844)
node b30minotor.mjs       # Minotor sans Before 30 : plus de vue, taux propre, before30 jamais écrasé
node og.mjs              # régénère og.png (image de partage 1200 × 630) avec le logo du site
node orplein.mjs           # plus aucun or plein (rond, pastille, étiquette) sur les vues et fenêtres
node ordose.mjs            # la dose d'or par vue (texte, icônes, fonds ; « detail » pour les sélecteurs) : l'or reste rare
node responsive.mjs 390 844  # rien ne sort de l'écran : vues, fiches, fenêtres, comparateur, guides (aussi 360 740, 768 1024, 1024 768, 1280 800)
```

`base.mjs` sert la page (port décalé par `JD_PORT` : deux copies du dépôt, ou deux tailles du même test lancées en même
temps, prennent chacune un `JD_PORT` différent) et injecte des données fictives (`empireGros`) ; `objectifsDuJour(p)` / `OBJECTIFS_JS` y ajoute
des objectifs de la semaine et du mois en cours (et `OBJECTIFS_VOIR_JS` fait paraître le bloc de l'accueil sans défiler) :
`orplein`, `ordose`, `coins`, `responsive` et `orverre` finissent par l'état « accueil objectifs » ;
`sfmock.mjs` simule Firestore et une communauté de traders. Les captures vont
dans `outils/tests/shots/` (ignoré par git). Avant de déployer : relancer au
moins `geoo`, `sfeed` et le test de la zone modifiée, et regarder les captures.

## Idées évoquées, pas encore demandées

Ligues hebdomadaires de discipline, radar des prop firms (délais de payout,
codes promo), salle de marché en direct, badge « Vérifié », revues annotées,
messages privés, débriefs vocaux ; côté outil : probabilité de réussite d'un
challenge (Monte Carlo), rentabilité par firme, gardien des règles, planificateur
de payouts, détecteur de tilt, dossier fiscal annuel.
