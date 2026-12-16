---
paths:
  - "outils/comptes/**"
  - "outils/tests/comptes.mjs"
  - "outils/tests/fichedetail.mjs"
  - "outils/tests/cartes.mjs"
  - "outils/tests/seance.mjs"
  - "outils/tests/video.mjs"
  - "outils/tests/debrief.mjs"
  - "outils/tests/story.mjs"
  - "outils/tests/veille.mjs"
---
# Les comptes : Challenges · Financés · Live, la fiche, la séance (partie 2 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

- **Sous le pupitre** (`detail.js` / `detail.css`) — **le style Apple** (choix de l'utilisateur, 13 octobre 2026) : des **plaques de verre sombre** `.cpd` (matière `--lg-*`, 24 px) **sans liseré, sans lueur, sans sol ni mot géant** (`.cpd-dec` caché), titrées à la manière d'Apple (`cpdTete` : tuile grise de 32 px au symbole blanc `cpdIco` → `jdSF` par `CPD_SF`, titre en 17 px, phrase en gris) ; dedans, des blocs au remplissage gris d'Apple et les composants du socle (`apAnneau`, `apJauge`, `apProg`, `apBarres`, `apSpark`, `.ap-date`, `.ap-badge`, appelés par `cpdAp`). Vert = un gain, rouge = une perte, orange = l'équilibre, le reste aux libellés d'Apple. **Ordre** (`cpdOrdonner`, ne déplace rien si l'ordre est bon ; l'ancien thème retrouve ordre et blocs d'origine par `cpdRestaurer`, appelé depuis `ficheHero`) : pupitre, bande des chiffres, **sommaire collant** `#cpd-nav` (verre flottant, pouce gris qui glisse, suit la lecture ; `cpdAller`), **la courbe du compte** `#cpd-courbe` (remplace `ficheChart` : cumul séance après séance — pour un financé le gain encore dans le compte, qui redescend d'un losange gris à chaque payout —, objectif, mode boss, buffer et payout n°N en pointillés gris, seuil de liquidation en marches rouges à l'essai, plus gros recul `cpdRecul` en zone grise ; le dessin « cours et volume » : échelle à droite, volume en barres pleines, repères en pastilles grises, la dernière valeur en pastille pleine verte / rouge au chiffre blanc, réticule `#5A5A61`, légende `.cpd-tip` (bulle de macOS), au survol les autres barres en teinte pleine sourde ; légende en traits `cpdLgSw` ; clic / Entrée = la séance ; « Tableau » ; cinq instruments), le **prochain payout** (financé, `cpdJaugeHTML` : le reste au cœur de l'anneau d'Activité, progression `apProg`, séances à ton rythme, date sur la page de calendrier `cpdPage`, rythme en `apBarres`), **le calendrier mois par mois** `#cpt-fcal` (`cpdCalHTML` : cases grises d'Apple, le P&L seul en couleur, aujourd'hui en capsule grise, losange gris les jours de payout ; par jour de la semaine et semaine par semaine en barres pleines autour d'un zéro gris), **le carnet** (`tvBandeau`, `tvCadrans`, `tvGrille`, `tvCourbe`, `tvSeancesHTML` enveloppés en v2, aussi pour le carnet d'une séance : net et cascade brut → frais → net, **la réussite dans l'anneau d'Activité** à trois arcs, **le sens des positions en gris** (▲ Long / ▼ Short ne sont ni un gain ni une perte), gain moyen contre perte moyenne, dix mesures, **trade par trade en barres pleines** (`.cpd-tpt`, SVG en pourcentages, quadrillage plein discret, une colonne de survol par trade `.tv-bar.cpd-wf-c` qui garde la bulle du carnet, `cpdViserBarre`) et, pour une séance, **une carte neutre par trade** `.cpd-tr` ; **séance par séance** en liste groupée (code-barres `apBarres` dans une colonne de 120 px, chevron gris)), **le journal des séances** (`jourResume` enveloppé, `cpdResume`) **en liste d'Apple** (page de calendrier, « S3 », le jour — au téléphone le seul nom du jour —, l'état en mot sans point, icônes grises à `data-tip` dont le micro `.dm.vxk` et le **vrai logo YouTube** `CPD_YT`, la petite courbe `apSpark`, **la note en jauge** `apJauge` — vert de 7 à 10, orange de 4 à 6, rouge en dessous —, P&L, cumul, chevron) ; **la séance dépliée en groupes gris** (`cpdSeancesHabiller` après chaque `renderDays` : le résultat — P&L en grand, l'état en **sélecteur segmenté** Positive / Breakeven / Négative —, la date et son relevé, la note — sa jauge, son mot, les dix notes en sélecteur, seule la choisie porte le pouce gris `.cpd-sel` —, horaires et vidéo, notes et vocaux, le graphique de la séance, **le détail de la séance** en groupe repliable — « ✗ Effacer le CSV » en capsule de verre, les frais en ligne d'Apple, « Ta signature » en pastilles grises (tenu en vert, pas tenu en rouge) ; plus d'équation du risque, retirée). **Plus de capture du graphique** (le graphique de la séance la remplace) : le champ reste caché, un CSV lâché sur une séance va dans son carnet. Le total en piste d'Apple (`--pf`), puis **les réglages en liste des Réglages d'iOS** (`cpdReglagesHabiller` : tuile grise `.cpd-tu`, libellé et précision, champ à droite, dessous au téléphone ; l'ancienne ligne « Buffer et payout (Apex) » `#modal-buffer-config` est cachée en v2 — bug du 15 octobre 2026 : une règle de `detail.css` montrait toutes les lignes des réglages, et elle apparaissait sur chaque fiche, un challenge TPT compris, avec 1 100 / 2 100 ; le buffer et le payout visé se règlent dans la plaque Payouts, pour toutes les firmes —), **le reste à faire** (trois chiffres, puis la piste `apProg` avec le repère du mode boss ou du buffer en filet gris : `cpdResteRendre` redessine ce que `cptResteViz` pose ; plus de carte verte ni de piste hachurée), le drawdown d'un challenge, les règles. **Drawdown et retraits** (`ddPanneauHTML` / `retraitsPanneauHTML` enveloppés : `cpdDdHTML`, `cpdRetraitsHTML`, mêmes chiffres et gestes ; classes des tests gardées : `.dd-c` `.dd-l` `.dd-v`, `.dd-seg`, `.dd-saisie`, `.po-l`, `.po-x`). Drawdown : type en sélecteur segmenté, base en champ « $ », le restant en grand (vert, orange sous 50 %, rouge sous 25 %) et son état en pastille grise, **le matelas en piste d'Apple** (filets à 25 et 50 %), quatre instruments, **le matelas séance après séance** (`cpdDdHisto` : barres pleines SVG, seuils légendés dans la marge de droite, une colonne-bouton par séance = la séance), saisie trailing, explication. Retraits : **une ligne de liste par payout** (page de date, n°, séance, montant en vert et « pour toi », croix ronde grise) ; « Payés avec le solde » de même, montant en rouge. **Les règles du compte en liste des Réglages d'iOS** (`cpdReglesRendre`, `cpdReglesHabiller` : une ligne par règle — tuile grise au symbole blanc selon `CPD_RG_SF`, libellé et précision, valeur à droite, croix au survol, toujours là au doigt —, « Ajouter une règle » en dernière ligne ; les champs d'`index.html` restent éditables d'un clic). Les chevrons de repli de la fiche : le chevron gris d'Apple. Sur la page d'un groupe linké, les notes sur 10 du journal en sélecteur segmenté. Chaque plaque se pose une fois quand on la voit (`.vu`, puis `.fini`), rien en mouvement réduit ; `vert.css` ne touche plus ces vues. Test : `fichedetail.mjs` (et 390 844).
Tests : `comptes.mjs` (le module entier), `fichedetail.mjs`, `cartes.mjs`, `cycle.mjs`, `dd.mjs`, `essai.mjs`, `geoo.mjs`,
`seances.mjs`, `lien.mjs` (et 390 844).

## « Nouveau compte » : Retour et Suivant collés en bas (9 novembre 2026)

L'audit des écrans d'ordinateur (note `design`) : sur un écran bas (un 13 pouces, 609 à 660 px de fenêtre utile), la première étape —
le type, la synchronisation automatique de `comptes-sync.js`, la taille — dépasse la fenêtre, qui défile (`.modal`, `max-height`) ;
« Suivant » était tout en bas du défilement. La rangée des deux boutons (`.modal-body>div:has(>#size-picker-confirm)`, `comptes.css`)
est **collante au bas de la fenêtre**, sur une barre de verre plus opaque (`rgba(22,22,26,.94)`, flou 20 px, un filet en haut) ; le
contenu passe dessous. Test : `ecrans.mjs` (l'assistant à chaque taille), `tvcomptes.mjs`, `responsive.mjs`.


## Le relevé de TopStep (16 décembre 2026)

Demande de l'utilisateur, l'export à l'appui : « il faut que tu nous donnes la possibilité de pouvoir importer des CSV provenant de TopStep ;
tu devras pouvoir maintenant lire les CSV de Tradovate et les CSV de TopStep ». **Le même import** (fiche, séance, « Saisir ma séance »,
le dépôt n'importe où sur la fiche) lit les deux : `tvLire` essaie d'abord **`tsLire`** (`index.html`, à côté de `tvLire`).
- **Le format** (TopstepX → onglet Trades → Export) : `Id, ContractName, EnteredAt, ExitedAt, EntryPrice, ExitPrice, Fees, PnL, Size,
  Type, TradeDay, TradeDuration, Commissions` (`TS_COLS`, les noms ramenés par `tvCle` ; reconnu à ses colonnes d'entrée, de sortie,
  de prix, PnL, Size et Type). Une ligne = un trade : le sens est écrit (Long / Short), les prix aussi ; **le PnL est brut** (vérifié
  sur l'export : 10,25 points × 2 $ × 3 MNQ = 61,50). L'identifiant `ts-<Id>` (un fichier redonné ne compte rien deux fois).
- **Les heures portent leur décalage** (« 12/16/2026 17:12:42 +01:00 ») : `tsHorodate` les ramène au fuseau des relevés du trader
  (`data.tvFuseau`, `sgFuseau`), celui où sont lus tous ses trades importés ; sans décalage, l'heure est prise telle quelle. La séance
  = le jour de l'entrée dans ce fuseau (comme Tradovate ; `TradeDay`, le jour de Chicago, n'est pas lu).
- **Les frais du fichier** (`Fees` + `Commissions`, `tf` et `tc` sur chaque trade lu) **remplacent le barème** dans l'aperçu
  (`tvImpFraisAuto` : ceux du relevé pour ses trades, le barème pour les trades déjà au carnet ce jour-là) ; ils ne sont **jamais
  écrits dans le carnet** (`tvFichier` les range dans `tvImp.tf` / `tvImp.tc` et les retire des trades) : la séance garde, comme
  toujours, le total de ses frais (`fraisSeance`). L'aperçu le dit : titre « Les frais, lus dans le relevé TopStep », la note (« dont
  $18.00 de commissions »), « relevé TopStep » sous les frais, la légende (le sens et les prix lus tels quels, les heures ramenées au
  fuseau) ; « corrigé » se compare aux frais du relevé. **À vérifier avec l'utilisateur** : que le net de TopStep = PnL − Fees −
  Commissions (l'export du 16 décembre : 1 014 $ brut, 43,92 $ de frais dont 18 $ de commissions, 970,08 $ net).
- **Les textes** : « Importer des CSV Tradovate ou TopStep », la zone vide du carnet (où trouver l'export TopStep), « Saisir ma
  séance » (« Dépose ici ton relevé Tradovate ou TopStep », un bloc « Où le trouver sur TopStep » en trois étapes), la séance
  dépliée, les messages d'un fichier illisible. Les autres mentions « CSV Tradovate » (Statistiques, accueil, Communauté) restent.
- Test : `tscsv.mjs` (l'export de l'utilisateur : 12 trades, le premier trade, brut et frais, New York, un Short, Tradovate toujours
  lu, l'import sur la fiche d'un challenge — frais 43,92, net 970,08, rien de `tf` au carnet —, « Saisir ma séance »).
