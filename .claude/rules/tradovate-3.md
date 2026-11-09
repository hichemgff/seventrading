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
