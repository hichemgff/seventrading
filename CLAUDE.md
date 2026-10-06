# Minotor Trading — notes pour Claude

Application web de suivi pour traders de **prop firms** (futures) : challenges,
comptes financés, payouts, dépenses, risk management, budget « Before 30 »,
macroéconomie, et une **Communauté** façon Strava × Instagram.
Production : https://seventrading.vercel.app (Vercel, déployé depuis `main`).

## Règles de travail avec l'utilisateur

- **Toujours répondre en français.**
- Branche de travail : `claude/seven-trading-improvement-1s1mpy`. Pousser la
  branche, puis déployer avec `git push origin HEAD:main` (Vercel déploie `main`).
- Quand l'utilisateur dit « montre-moi avant », « en démo », « ne déploie pas » :
  pousser **seulement la branche** et donner le lien de preview Vercel de la
  branche. Sinon, il préfère qu'on déploie directement.
- **Vérifier chaque déploiement octet pour octet** : récupérer la page de
  production (outil Vercel `web_fetch_vercel_url`, équipe `team_IEYGI51dAmZCmW56KDYqRwM2`,
  projet `prj_6En0um5KuFQSjmpAIyTV03Pqi2Fr`) et comparer le SHA-256 du texte
  renvoyé avec `sha256sum index.html`.
- Les cartes de compte du tableau de bord doivent rester à **320 × 599 px**
  (test `outils/tests/geoo.mjs`). Exception déjà présente : une carte dont le
  carnet de trades est rempli (ligne « CARNET ») mesure 320 × 661.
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
passer, durée probable, stop du jour conseillé), compte à rebours de jours.

### Préférences de contenu

- **Aucun montant de P&L** dans le Classement ni sur les profils (couleurs et
  nombres de jours seulement). Seules les séances qu'un trader publie lui-même
  montrent un net.
- Taux de change par défaut : 1 € = 1,13345 $US (`B30_TAUX_DEFAUT`).
- Heure de référence : **Paris** (`parisNow()`, `todayISO()`).
- Admin : `hichemgff@gmail.com` (`ADMIN_EMAILS`). Son compte est en **profil privé**.

## Architecture

- **Un seul fichier** : `index.html` (~2 Mo) — HTML, CSS et JS ensemble,
  identifiants et commentaires **en français**. Pas de build : ce fichier est
  servi tel quel par Vercel.
- **Firebase** (SDK modulaire 10.12, chargé en module en tête de page) :
  `window.fbAuth`, `window.fbDb`, `window.fbFns`. Auth e-mail/mot de passe.
- Données d'un utilisateur : `users/{uid}` (un seul document), lu dans
  `userDataCache` via `getUserData()`, écrit par `saveUserData(d)` (anti-rebond).
- **Pas de notion de jour** pour challenges et financés : un compte n'a que les
  séances tradées (`pd.days`, créées par l'import CSV ou « + Séance »), aucune
  case prévue d'avance, pas de « Jours restants » ; les cases vides d'autrefois
  sont effacées au chargement (`jourVide`, dans `ensureAccountingShape`).
  Libellés « Séance N » / « S1 ». Ne pas réintroduire de compte à rebours de jours.
- **Comptes linkés** (`lk*`) : `data.liens = [{id, nom, comptes:[…]}]`, des
  comptes d'une même phase tradés ensemble. Chaque compte garde ses journées et
  son carnet ; un CSV importé (depuis la page du groupe `view-lien` ou la fiche
  d'un membre) va dans chacun (`tvImportValider`, `tvCtxDe`), la note et la note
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
  - `partage/{uid}` — trades par jour (chaînes `t0|t1|ent|sor|sens|qty|net|sec|compte`)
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

## La couche de design v2 (« nouveau design »)

- Le design actuel (style Vercel + verre façon macOS) est injecté dans
  `index.html` entre `<!--JD-V2-->…<!--/JD-V2-->` (CSS) et
  `<!--JD-V2-JS-->…<!--/JD-V2-JS-->` (JS).
- **Sources** : `outils/design/` (`v2.css` … `v9.css`, `v2-body.js` … `v7.js`,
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
- `sf*` : **Le Fil** — stories, compositeur avec séance jointe, posts façon
  Strava, respects (double-tap), commentaires, abonnements, recherche de traders
  (`sfChercher`), profils privés (`sfPrive`, `sfDemandes`, `sfRepondre`).
- `sp*` / `sv*` : **page profil** façon Strava (`spPageHTML`, mosaïque,
  blason, 4 dernières semaines, histogramme, trophées, comparaison côte à côte,
  édition `spEditer` avec la section Confidentialité).
- « Mon profil » (barre du haut) = données personnelles et sécurité (`profil*`),
  distinct de la page profil de la Communauté.

## Tests

Tests navigateur Playwright dans `outils/tests/` (Chromium déjà présent dans
les environnements Claude Code web : `/opt/pw-browsers/chromium`).

```
cd outils/tests && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install
node geoo.mjs            # cartes 320×599
node sfeed.mjs 1440 900  # le fil (et 390 844 pour mobile, « strict » pour des règles strictes)
node svtest.mjs 1440 900 # la page profil
node svabo.mjs           # profils privés, demandes d'abonnement
node svprive.mjs         # passage en privé
node sfreg.mjs           # réglages Comparer / story, recherche
node profil.mjs          # Mon profil
node cycdrag.mjs         # pastilles de cycle déplaçables (Propfirms)
node lien.mjs            # comptes linkés : groupe, CSV commun, notes (et 390 844)
node lienwiz.mjs         # lier des comptes dès leur création (assistant)
node seances.mjs         # pas de jours : séances seules, fiche « Reste à faire »
```

`base.mjs` sert la page et injecte des données fictives (`empireGros`) ;
`sfmock.mjs` simule Firestore et une communauté de traders. Les captures vont
dans `outils/tests/shots/` (ignoré par git). Avant de déployer : relancer au
moins `geoo`, `sfeed` et le test de la zone modifiée, et regarder les captures.

## Idées évoquées, pas encore demandées

Ligues hebdomadaires de discipline, radar des prop firms (délais de payout,
codes promo), salle de marché en direct, badge « Vérifié », revues annotées,
messages privés, débriefs vocaux ; côté outil : probabilité de réussite d'un
challenge (Monte Carlo), rentabilité par firme, gardien des règles, planificateur
de payouts, détecteur de tilt, dossier fiscal annuel.
