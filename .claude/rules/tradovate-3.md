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
# La synchro Tradovate et ce qu'elle nourrit (partie 3 sur 3)

Suite des parties 1 et 2 (mêmes chemins). La partie 2 décrit la 0.10 et la 0.10.1 ; ici, la 0.10.2.

### Les relevés relus, gardés à plusieurs, et le tarif réel des frais (0.10.2, 9 novembre 2026)

L'utilisateur, après la 0.10.1 : « toujours la même chose, le chiffre ne colle pas et en plus ça importe que la session
d'aujourd'hui en ne prenant pas en compte les autres sessions !!! ». Deux causes que la 0.10.1 ne couvrait pas :
- **Le relevé de ce matin n'était jamais relu** : l'extension le garde (dix jours), mais il avait été lu et accusé par la version
  d'avant (qui laissait une journée déjà tradée) ; rouvert à l'identique, il ne repart pas (même empreinte). **`histoRelire`** (à
  chaque `ready`, une fois par compte, `tvx.hv` = 3) envoie `histoAck {cle: env|nom et env|id, emp: 'relire-3'}` puis `whois` :
  une extension 0.10.1 ou d'avant redonne son dernier relevé, une 0.10.2 tous — **sans changer d'extension** pour le premier.
- **Un relevé chassait le précédent** : `sw.js` ne gardait que le dernier par compte ; en ouvrant ses rapports, Tradovate charge
  « Aujourd'hui », qui écrasait « Cette année » quand l'onglet Minotor n'était pas là pour le lire. **Extension 0.10.2** :
  `S.histo[clé]` est une liste (six au plus, `HISTO_MAX` ; un objet seul d'un disque d'avant se relit), `S.histoAck[clé]` un
  ensemble d'empreintes (une chaîne d'avant se relit) ; `histoEnAttente` livre chaque relevé non accusé **du plus ancien au plus
  récent** (le plus récent a le dernier mot sur une journée) ; un accusé `relire…` efface ceux du compte. `recevoirHisto` ne
  remplace plus le diagnostic du flux (`sante`).
- **Le tarif réel** : le bloc ALL TRADES d'un relevé donne `tvx.fpc` = frais / contrats (0,64 $ pour le live TPT de l'utilisateur,
  113,92 / 178) ; **`fraisAuTarif`** met les frais d'une séance en direct à ce tarif (`fraisJour` = fpc × contrats des trades de
  Tradovate du jour) — le P&L en direct colle à celui de Tradovate avant même son relevé. La provenance des frais d'une journée
  (`tv.fraisS`) : `r1` un relevé de cette seule journée (exact), `r` un relevé de plusieurs journées (réparti au prorata des
  contrats), `f` le tarif appris ; un relevé de plusieurs journées ne remplace jamais `r1` ; le tarif ne touche ni `r`, ni `r1`, ni
  des frais corrigés à la main (`fraisJour` sans provenance).
- **Mon profil** (`releveLigne`) : « Dernier relevé lu à 10:42 : du 6 novembre 2026 au 9 novembre 2026 · 109 trades sur 2 journées
  · frais réels 0,64 $ par contrat », et pour un relevé d'une seule journée, « Pour tes séances d'avant, ouvre-le sur « Cette
  année » » (`tvx.hder` = `{at, de, a, n, j, fpc}`).
- Tests : `tvxsw.mjs` (86 : un disque d'avant relu, deux relevés livrés dans l'ordre, l'accusé par relevé, `relire`, six au plus),
  `tvsync.mjs` section 16 (le `relire-3` une fois, le tarif appris, une séance en direct à ce tarif, les frais exacts d'une journée
  gardés, le panneau), `tvxe2e.mjs`, `seancev.mjs`, `sallelive.mjs`.

### Les frais réels sans relevé, et le chemin vers Rapports retenu (0.10.3, 9 novembre 2026)

La capture du panneau par l'utilisateur (« le montant n'est toujours pas bon » ; « je veux que les séances s'intègrent sans que
j'aie besoin d'aller dans Rapports ») : « Aujourd'hui, ton onglet Tradovate a lu 105 exécutions → 62 trades » (le direct complet),
la carte à +$642 contre $661.58 chez Tradovate (le « Total » de son tableau des comptes), et « L'extension ne trouve pas le bouton
Rapports de Tradovate ».
- **Les frais** : Minotor comptait le barème du comparateur (0,75 $ par contrat), Tradovate facture 0,64 $. **`fraisDuSolde`** (à
  chaque solde reçu, `fraisSoldeAppliquer` dans la file `TVX.file`, et à chaque lot, avant `fraisAuTarif`) : le P&L réalisé que
  Tradovate donne pour la journée (`cashBalance.realizedPnL`, dans `soldes`) est **net de ses frais** ; les frais réels du jour =
  la somme brute des trades de Tradovate de la journée − ce P&L, **seulement s'ils sont plausibles** (`fraisPlausibles` : entre la
  moitié et 1,6 fois le barème — `baremeJour`, les frais du barème sans `fraisJour` —, de 0,05 à 8 $ par contrat) : un P&L brut, ou
  des trades qui manquent encore, ne donnent rien. Provenance **`s`** (un relevé d'une journée, `r1`, garde le dernier mot ; un
  relevé de plusieurs journées et le tarif appris ne la remplacent pas) ; le tarif par contrat appris au passage (`tvx.fpc`,
  `fpcJ`). Le contrôle de complétude ne dit plus « Écart » pour un écart qui est celui des frais. Mon profil (`fraisLigne`) :
  « Frais réels du jour : $113.92, d'après ton P&L Tradovate » (ou « d'après ton relevé », ou « au tarif réel… »).
  `window.tvxFraisDuSolde`. **À vérifier sur le vrai compte** : que `realizedPnL` est bien net (sinon rien ne change, le barème reste).
- **Le chemin vers Rapports** (`releve.js`) : le chemin n'était **jamais retenu** — l'élément cliqué était décrit 1,5 s après le
  clic, quand le menu qui le portait s'était refermé, et le décrire exigeait qu'il soit encore visible. Désormais chaque vrai clic
  est **décrit à l'instant du clic** (`decrire`) ; quand la fenêtre des rapports paraît (guettée 12 s), le dernier clic est l'étape
  qui l'ouvre et le clic d'avant (s'il a eu lieu dans les 6 s) celle qui a ouvert le menu (`retenir` : `cheminRapports = {v:2, at,
  etapes}`, deux au plus) ; `ouvrirRapports` rejoue (une étape de menu n'est cliquée que si la suivante n'est pas déjà là ;
  `trouver` : l'id, le texte ou le nom, les classes, la place). `boutonRapports` reconnaît aussi un texte « Rapports » posé dans un
  span d'un élément de menu. Un chemin appris après un échec « bouton » relance une tentative tout de suite (au lieu de six heures).
  Extension **0.10.3**.
- Tests : `tvsync.mjs` section 17 (un P&L brut : rien ; un écart absurde : rien ; le P&L net : les frais réels, la séance comme
  Tradovate, le tarif appris, le panneau ; un trade de plus : les frais suivent ; aucune bulle « Écart »), `tvxe2e.mjs` (« Rapports »
  dans un menu ☰ qui se referme : le chemin retenu en deux étapes, puis rejoué seul — menu, Rapports, « Cette année », Aller, la
  fenêtre refermée ; sous charge, « rouvrir la même vue ne double rien » a échoué une fois — passe seul).
