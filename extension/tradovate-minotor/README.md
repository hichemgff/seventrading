# Minotor pour Tradovate — l'extension de navigateur

Elle lit, **en lecture seule**, les trades que Tradovate affiche déjà dans
l'onglet du trader (`trader.tradovate.com`) et les envoie à son journal
**Minotor Trading**, à mesure qu'ils passent. Elle ne voit jamais le mot de
passe ni le jeton Tradovate, n'envoie rien à Tradovate de son fait, ne passe aucun ordre
(la 0.6 et la 0.7 demandaient l'historique d'un compte : retiré en 0.8 ; la 0.9 ouvre le
relevé dans l'appli, comme le trader le ferait — voir plus bas).

C'est la voie « navigateur » étudiée avant de coder : elle contourne le fait que
l'API de Tradovate est fermée aux comptes de prop firms, parce qu'elle n'appelle
pas l'API — elle observe le flux que la page reçoit.

## Comment ça marche

```
trader.tradovate.com                              minotortrading.com
┌──────────────────────────────┐                 ┌──────────────────────────┐
│ hook.js (monde MAIN)          │                 │ minotor.js (isolé)        │
│  écoute la socket (lecture)   │                 │  tire la file quand       │
│  garde le magasin d'entités   │  postMessage    │  « maj » change           │
│  calcule les trades ──────────┼─► bridge.js ──► │ ◄── sw.js (sur le disque) │
│  (parse.js)                   │    (isolé)  sw  │  ──► la page les range    │
└──────────────────────────────┘                 └──────────────────────────┘
```

- **`parse.js`** — le cœur : des trames Tradovate (`'a'`+JSON, `props`,
  l'instantané de `user/syncrequest`) aux trades aller-retour `fillPair`. Pur,
  testé par `outils/tests/tvxparse.mjs`.
- **`hook.js`** (monde principal, `document_start`) — enveloppe `window.WebSocket`
  par un `Proxy` et écoute passivement. Ne touche jamais à ce que l'appli envoie
  (le jeton y passe en clair), ni au `sessionStorage`, ni aux en-têtes. **Le
  magasin des entités vit ici, le temps de la page** : il publie des trades déjà
  calculés (les neufs aussitôt, tout une fois par minute). Il observe **aussi**,
  en lecture seule, la *réponse* du relevé **« Performance »** que le trader ouvre
  dans Tradovate (tout l'historique du compte) et le nom du compte dans les
  *paramètres* de ce relevé — jamais l'en-tête `Authorization` (le jeton), jamais
  une requête de notre fait : le trader reste le seul à demander son relevé (par
  « Télécharger le CSV », ou par « Aller » depuis la 0.8).
- **`bridge.js`** (monde isolé) — relaie du monde principal au service worker
  (la CSP de Tradovate interdit au monde principal d'appeler l'extérieur).
- **`sw.js`** — **sans état en mémoire** (Chrome l'endort après 30 s sans
  activité) : la file des trades, les accusés et les comptes vus vivent sur le
  disque de l'extension (`chrome.storage.local`) ; il change la clé `maj` quand
  un trade attend Minotor.
- **`minotor.js`** (sur les domaines Minotor) — le pont avec la page ; la page
  écrit les trades par son chemin habituel (le même que l'import CSV), puis
  accuse chaque trade rangé.

**Depuis la 0.5** : les **soldes du jour** de chaque compte (le P&L réalisé, le solde
du compte et son heure : Minotor y reconnaît un payout, le solde qui baisse sans
trade) et ses **positions ouvertes** (la position de Tradovate, `netPos` /
`netPrice`, et l'heure où elle s'est ouverte, lue sur les exécutions du jour :
l'horloge de la position du Mode Trading) — toujours lus dans le flux que l'onglet
reçoit déjà, seulement pour les comptes reliés à Minotor.

**Depuis la 0.6 : l'historique d'un compte dès qu'on le relie.** Un compte qui a
déjà du P&L arrive dans Minotor avec ses journées passées, sans rien ouvrir : pour
chaque compte relié à Minotor (et lui seul), une fois, `hook.js` envoie
`cashBalanceLog/deps?masterid=<compte>` sur la socket de trading que l'appli a déjà
ouverte et authentifiée — **sans lire ni porter le jeton** (la socket l'a déjà),
avec un identifiant de requête à part (97…) que l'appli ne connaît pas. La réponse
(les mouvements du solde : les trades payés, les commissions, l'argent sorti) est
réduite par `parse.js` (`journalSolde` : l'heure, la journée, le genre, le montant)
et va à Minotor, qui en fait **une séance par jour de trading** (le P&L du jour,
frais compris) là où il n'en a pas, et propose l'argent sorti d'un financé comme un
payout. Le détail trade par trade (heures, prix) reste au relevé « Performance ».
Le pont (`bridge.js`) donne au crochet les comptes à demander (`envoyer` sans `cbl`
sur le disque) ; un échec est gardé avec son diagnostic (le code, les champs, les
genres vus — jamais un montant) et redemandé après six heures.

**La 0.7 : toutes les sources à la fois.** Le premier essai réel (un compte live
de Take Profit Trader) n'a donné qu'une ligne `NewSession` dans les mouvements du
solde. À la liaison, le crochet demande donc aussi `cashBalance/deps` (les soldes
jour par jour), `order/deps` (les ordres du compte), et une fois par page
`fill/list` et `fillPair/list` (les exécutions et leurs paires), puis
`contract/items` pour les contrats inconnus. Les exécutions passées entrent dans le
magasin comme celles du jour : `rows()` en fait des trades, publiés comme
d'habitude (mêmes identifiants que le relevé) ; le worker garde un trade passé d'un
compte relié tant que Minotor ne l'a pas reçu, et l'accusé reste (republié chaque
minute, il ne repart pas). Minotor reçoit aussi les soldes jour par jour (`cbh`) et
ce que chaque source a donné (`src` : le code, le nombre de lignes du compte, la
première et la dernière journée), que Mon profil affiche.

**La 0.8 : de nouveau passive, et le relevé lu par « Aller ».** Le vrai compte de
l'utilisateur (le live Take Profit Trader, 8 novembre 2026) a tranché : sur la socket
de trading, Tradovate ne donne que la séance en cours (0 exécution, 0 ordre, un solde,
une ligne `NewSession` à 0 $) ; les séances passées ne vivent que dans ses relevés.
La 0.8 retire donc toutes les demandes (plus aucune requête de notre fait) et lit
aussi **la vue « Aller »** du relevé Performance — le geste que fait le trader :
Rapports → la période (une « Plage personnalisée ») → Aller. Elle arrive en HTML :
le crochet en lit les lignes de tableau (`DOMParser`, qui n'exécute rien) et
`parse.js` (`tableauPerf`) en fait le CSV que Minotor sait lire (symbole, quantité,
prix, heures, P&L ; ce relevé ne donne pas les identifiants des exécutions : chaque
ligne reçoit les siens, `v<n>`/`w<n>`). Publié avec `vue: 1` ; Minotor n'en garde que
les journées où le compte n'a encore aucun trade (le direct, un CSV, le relevé
téléchargé gardent les leurs).

**La 0.9 : le relevé ouvert pour toi, et ses frais réels.** Choix de l'utilisateur
(« les deux ») : Minotor reprend tout de suite le gain manquant d'après le solde, et
l'extension ouvre elle-même le relevé (`releve.js`, monde isolé) pour un compte relié
qui n'a pas encore son historique (`releves`, donné par Minotor au `ready`) — quand ce
compte est affiché en haut de Tradovate, qu'aucune position n'est ouverte et que le
trader ne touche à rien (20 s sans geste, ou l'onglet caché). Elle ne clique que sur le
bouton « Rapports » (trouvé par son nom, ou par le chemin retenu quand le trader l'a
ouvert lui-même) puis, dans la fenêtre « Rapports du compte » : « Performance », la
liste « Date » (« Cette année »), « Aller », et la croix en haut à droite de la fenêtre.
Jamais un bouton d'ordre, jamais un autre compte, jamais Échap ; un geste du trader
l'arrête. C'est l'appli qui fait la requête : jamais le jeton. Où elle en est :
`autoHisto` (relu par le worker pour Minotor). Le crochet lit aussi le bloc
« ALL TRADES » du relevé (`resumePerf` : les frais réels, les contrats, le brut, le
net) : Minotor les met à la place du barème du comparateur.

**La 0.10 : la journée en direct, sans passer par Rapports.** Le vrai compte de
l'utilisateur (9 novembre 2026) : « j'ai toujours besoin, même la deuxième fois,
d'aller dans Rapports pour que le P&L se mette à jour » — les trades du jour
n'arrivaient pas. Le préfiltre du crochet n'analysait que les trames contenant
certains mots (`users`, `fills`, `positions`…) ; or l'appli reçoit son instantané
en morceaux (`splitResponses`) et ses contrats un par un (`contract/find`) : le
morceau des ordres (le compte de chaque exécution) et la réponse du contrat (le
symbole) étaient jetés, et aucun trade ne sortait. Désormais : toute trame « props »
ou réponse réussite (`"s":200`) est lue ; une réponse qui porte UNE entité (contrat,
échéance, produit, ordre, exécution, position, solde, compte) est reconnue à ses
champs (un rapport d'exécution n'est jamais pris pour une exécution) ; et quand
Tradovate ne donne pas la paire d'exécutions (l'appli ne s'y abonne pas toujours),
**le secours l'apparie lui-même**, premier entré premier sorti comme Tradovate, à
partir de la position du matin (`prevPos`, refermée d'abord), seulement quand toutes
les exécutions du jour sont là (`bought`/`sold` de la position), 8 s après la sortie
(la vraie paire, si elle vient, a les mêmes identifiants). Le diagnostic (`diag` :
exécutions, paires, trades, ce qui manque — jamais un montant) part avec chaque
publication : le popup et Minotor (Mon profil → Synchro Tradovate) le montrent.

**La 0.10.1 : rien n'est perdu, rien n'est doublé.** Minotor redemande une fois les
trades déjà livrés des dix derniers jours (`relire` : le worker efface leurs accusés,
ils repartent) — il en avait écarté à tort : des morceaux identiques d'un même ordre
(mêmes secondes, mêmes prix) que Tradovate découpe. Il ne garde que ceux qui lui
manquent, par leur identifiant.

**Transport v1 : par l'onglet Minotor ouvert, sans aucun secret.** Les trades
attendent dans l'extension tant qu'aucun onglet Minotor n'est ouvert dans le
même navigateur. Une v2 (dépôt dans le nuage, pour le téléphone) est décrite
dans l'étude.

## L'installer (Chrome, Edge, Brave ou Arc), avant le Chrome Web Store

1. Décompresse le zip et **range le dossier à un endroit où il restera**
   (Documents, par exemple) : le navigateur le relit à chaque démarrage, le
   supprimer retire l'extension.
2. Ouvre `chrome://extensions` (`edge://extensions`, `brave://extensions`,
   `arc://extensions`) et active le **mode développeur**.
3. « **Charger l'extension non empaquetée** » → choisis le dossier qui contient
   `manifest.json`.
4. Épingle l'extension (l'icône puzzle) pour voir son état d'un coup d'œil.
5. Ouvre **trader.tradovate.com** et connecte-toi — un onglet déjà ouvert avant
   l'installation doit être **rechargé**.
6. Dans le même navigateur, ouvre Minotor → **Mon profil → Préférences →
   Synchro Tradovate**, et relie chaque compte Tradovate à son compte Minotor.

Les trades du jour arrivent à la liaison, puis chaque nouveau trade en
quelques secondes, tant que les deux onglets restent ouverts.

**Tout l'historique d'un compte** (ses jours et semaines passés) : le flux en
direct ne porte que la journée en cours, mais il suffit d'**ouvrir une fois ton
relevé « Performance » dans Tradovate** — l'extension en lit la réponse et Minotor
range tous tes trades passés sur la carte, par le même chemin que l'import CSV
(mêmes identifiants de paire d'exécutions → jamais de doublon avec le direct ni
avec un CSV déposé). Concrètement : **Rapports → Performance**, le compte, la période depuis son
ouverture, puis **« Download CSV »** (la vue à l'écran, en HTML, n'est pas lue).
Le relevé CSV déposé à la main reste là en secours.

## La mettre à jour

Remplace les fichiers du dossier, clique sur ⟳ sur la carte de l'extension
dans `chrome://extensions`, puis **recharge l'onglet Tradovate** (et l'onglet
Minotor) : un onglet ouvert avant la mise à jour garde l'ancien code.

## Ce qui reste à faire avant un lancement public

- **Un essai sur un vrai compte de prop firm** : vérifier que les identifiants
  des paires et le brut recalculé collent au relevé « Performance », et ce que
  contient l'instantané (la journée en cours seule ?).
- Écrire à NinjaTrader (accès partenaire en lecture seule), publier la politique
  de confidentialité, préparer la fiche du store.

## Note sur le build de test

Ce manifeste inclut `https://*.vercel.app/*` pour que la synchro marche aussi sur
les **aperçus Vercel** d'une branche (pratique pour tester avant la production).
Pour la publication sur le Chrome Web Store, **retirer ce motif** et ne garder que
`minotortrading.com` et `seventrading.vercel.app` : le store refuse un accès à des
hôtes plus larges que nécessaire.

## Licence

Code sous licence MIT (voir `LICENSE`). « Tradovate » et « NinjaTrader » sont des
marques de leurs propriétaires ; cette extension n'est ni affiliée ni approuvée
par eux.
