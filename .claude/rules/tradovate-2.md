---
paths:
  - "outils/tradovate/**"
  - "extension/**"
  - "outils/trading/{horloge,voix}.*"
  - "outils/communaute/direct.*"
  - "outils/tests/tvxparse.mjs"
  - "outils/tests/tvxsw.mjs"
  - "outils/tests/tvsync.mjs"
  - "outils/tests/tvxe2e.mjs"
  - "outils/tests/seancev.mjs"
  - "outils/tests/tvnouveau.mjs"
  - "outils/tests/tvpayout.mjs"
  - "outils/tests/mthorloge.mjs"
  - "outils/tests/mtvoix.mjs"
  - "outils/tests/cmdirect.mjs"
---
# La synchro Tradovate et ce qu'elle nourrit (partie 2 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

1. **Un essai sur un vrai compte de prop firm** (Apex ou Lucid) : les `buyFillId/sellFillId` du relevé « Performance »
   égalent-ils les ids des fills ? Le brut recalculé égale-t-il le `pnl` au centime ? L'instantané couvre-t-il la journée
   en cours seule (d'où les trous quand l'onglet est fermé — le CSV reste le filet) ? `fillFee` est-il rempli sur les
   comptes de démo des firmes ?
2. **Écrire à NinjaTrader** (accès partenaire en lecture seule ; leur appli référence un serveur OAuth `mcp-demo/mcp-live`).
3. **Sortir les carnets du document** `users/{uid}` (1 Mo) avant d'ouvrir la synchro à des comptes copiés, **et** regrouper
   les copies d'un groupe linké par signature dans les Statistiques (chaque compte aura ses propres ids de fill). Non fait
   dans cette première version : limitation à documenter au trader.
4. Politique de confidentialité sur `minotortrading.com`, fiche du Chrome Web Store, déclaration « Limited Use ».

### Tests

Depuis le 31 octobre 2026, le membre de chaque test du côté Minotor de la synchro est Hichem (`hichemgff@gmail.com`, la seule
adresse qui l'a jusqu'au 8 novembre 2026 ; depuis, l'autre admin aussi : `tvsync.mjs` le vérifie sous ses deux écritures) ; chacun refait
aussi le tour avec un autre membre (`t@e.fr`) et avec une adresse voisine de celle d'un admin hors de Gmail (`eyniss.bouzned@outlook.fr`,
autrefois l'autre admin, `eyniss.bouzned@gmail.com`) : rien. `tvxparse` et `tvxsw`, qui ne regardent que l'extension, ne changent pas.

- `node outils/tests/tvxparse.mjs` — le cœur de lecture sur des trames synthétiques (long, short, retournement,
  idempotence, archivage, paire sans contrat qui attend, comptes, soldes ; 0.5 : le solde du compte et son heure, les positions
  ouvertes et leur heure d'ouverture — long, short, à plat, une position d'un autre jour).
- `node outils/tests/tvxsw.mjs` — le service worker dans un bac à sable Node (`chrome.*` simulé) : file, comptes vus,
  `ready`/`envoyer`, origine, l'accusé trade par trade (la course), `maj`, la republication de chaque minute qui n'écrit
  rien, l'élagage à 10 jours, **le redémarrage** (un worker neuf sur le même disque retrouve tout), et **l'historique** (le
  relevé Performance capté : gardé, livré au seul compte relié, accusé par empreinte, pas de remous si on le rouvre, un plus
  complet repart, un compte non relié gardé mais pas livré, survit au redémarrage et s'élague) ; 0.5 : les soldes et les
  positions des seuls comptes reliés, une position qui réveille Minotor puis se redit chaque minute, un solde qui baisse sans
  trade qui le réveille.
- `node outils/tests/tvxe2e.mjs 1440 900` — **la vraie extension chargée dans Chromium** (`--load-extension`, sans
  réseau vers Tradovate : la page `trader.tradovate.com` est simulée avec une CSP comme la vraie, ses sockets vont vers
  127.0.0.1:9, les trames sont posées sur la vraie socket enveloppée ; `minotortrading.com` est routé vers l'index du
  dépôt) : la détection, la socket native intacte, la socket du marché jamais lue, la liaison par la liste de choix maison,
  le trade du jour, un trade en direct (environ 1 s), **le worker arrêté pour de bon** (`ServiceWorker.stopAllWorkers`, un
  marqueur prouve qu'il repart à neuf) puis le trade suivant, la synchro en pause puis reprise, l'onglet Minotor fermé puis
  rouvert, le popup, et **l'historique** (le trader ouvre son relevé Performance — un XHR cross-origin avec un jeton en en-tête
  que le crochet ne lit jamais, servi par Playwright avec CORS — : le worker le capte, les trades passés arrivent sur la carte,
  le trade du jour n'est pas doublé, les séances passées créées, rouvrir ne double rien) ; 0.5 : **une position ouverte** dans
  la page Tradovate jusqu'à l'horloge du Mode Trading de Minotor (puis à plat, elle s'en va) et **le solde d'un financé qui
  baisse de $1,500 sans trade** jusqu'à « Payout détecté ». Sur l'extension 0.1, il échoue dès le trade en direct.
- `node outils/tests/tvsync.mjs 1440 900` (et 390 844) — le côté Minotor de bout en bout, en simulant les messages de
  l'extension : détection, `ready`, un lot avant liaison n'écrit rien, la liaison (sans plancher `depuis`), l'arrivée (mêmes id
  que le CSV, sens et brut, fuseau, bulle, séance créée), dédoublonnage par id et par signature, garde `depuis` (posée à la
  main), contrôle de complétude, fuseau de New York, le panneau Mon profil, et **l'historique** (le relevé Performance d'un
  compte relié importé par `tvLire` — tout le passé sur la carte, sans doubler l'existant ; un relevé d'un compte non relié
  ignoré ; rejoué, aucun doublon) ; **la réservation à Hichem** : un membre et l'autre admin, l'extension présente — ni
  `whois`, ni « ready », ni accusé, plus d'écoute, aucun compte gardé, un lot qui n'écrit rien, aucune position, aucune
  notification de la synchro (celles déjà dans la cloche en partent), relier ne fait rien, ni panneau ni mention dans Mon
  profil ; Hichem sans l'extension a son panneau, son adresse en majuscules et entourée d'espaces suffit, `window.currentUser`
  ne donne rien.
