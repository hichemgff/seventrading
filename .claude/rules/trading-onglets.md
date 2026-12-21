---
paths:
  - "outils/trading/**"
  - "outils/adresses/adresses.js"
  - "outils/tests/mtonglets.mjs"
  - "outils/tests/mtrade.mjs"
---
# Le Mode Trading : les onglets et tes setups (21 décembre 2026)

Demande de l'utilisateur : « dans le mode trading, j'aimerais qu'on puisse enregistrer son setup et également avoir la possibilité
d'avoir plusieurs onglets, par exemple un onglet news, un onglet mes comptes, un onglet macro, etc. ». Déployé directement.
`outils/trading/onglets.js` et `onglets.css` (préfixe `mto`, état `MTO`), injectés après `voix.*`. Le reste du Mode Trading ne
change pas : la disposition de l'onglet ouvert reste dans `P.mur` / `P.colonne`, que tout le code lit.

## Les onglets
- **La rangée** (`nav#mt-ongs.mt-ongs`, posée sous le bandeau des marchés par `mtCharpente` enveloppée ; pas collante) : les onglets en
  sélecteur segmenté d'Apple (`#mto-tabs`, `role=tablist`, piste grise, pouce `#5C5C61`), « + » (`.mto-plus`, « Nouvel onglet ») et
  « ⋯ » (`#mto-pl`, le menu de l'onglet ouvert) en ronds de verre, **« Mes setups »** à droite (`#mto-su` ; l'icône seule sous 560 px).
  En Colonne, la rangée a la largeur de la colonne (560 px). Au téléphone, les onglets défilent au doigt ; cibles de 40 px.
- **D'office** (`MTO_TPL`) : **Ma salle** (la salle d'avant, telle quelle : un membre qui avait rangé sa salle la retrouve), **News**
  (briefing, chrono et son calendrier, fil, salle des traders), **Mes comptes** (comptes, discipline, niveaux, mouvement attendu),
  **Macro** (chrono, Fed, obligations, poids lourds, carte thermique). Chaque onglet a sa disposition en Mur et en Colonne ; dans un
  onglet modèle, le reste est masqué (les pastilles de Personnaliser le rendent).
- **Aller d'un onglet à l'autre** (`mtoChoisir`) : la disposition de l'onglet quitté repart dans `P.onglets`, celle du nouveau est
  posée dans `P.mur` / `P.colonne` (`mtoPropre`), puis `mtGrille`. ← → Début Fin (le focus suit), un clic ; double-clic = renommer.
  Personnaliser, la Bibliothèque et Rétablir agissent sur l'onglet ouvert ; **Rétablir** dans un onglet modèle le rend à son modèle
  (`mtRetablir` enveloppé), ailleurs à la salle par défaut.
- **Un élément de la bibliothèque** n'est que dans l'onglet où on l'a ajouté : `mtoPropre` masque, dans un onglet, les éléments qu'il
  ne connaît pas (et, hors de « Ma salle », un bloc nouveau du Mode Trading). Retiré, il quitte tous les onglets (`mtDispoPropre`).
- **« + »** (`mtoNouveau`) : un nom (`jdDemander`, 24 caractères), l'onglet part de celui qui est ouvert, posé juste après ; **« ⋯ »**
  (`mtoMenu`, `role=menu`, ↑ ↓) : Renommer (`mtoRenommer`), Dupliquer, Supprimer l'onglet (`jdConfirmer` en rouge ; un onglet au
  moins). Dix onglets au plus (`MTO_MAX`). Échap ferme d'abord le menu ou le panneau (`mtBibEchap` enveloppé), puis le Mode Trading.
- **Gardés** dans les réglages de la salle (`jd-mt`) : `P.onglets = [{id, nom, tpl?, mur, colonne}]` (l'onglet ouvert : `mur` et
  `colonne` à `null`, sa disposition est `P.mur` / `P.colonne`), `P.ong` = l'onglet ouvert. `mtoInit` (par `mtPref` enveloppé) crée les
  quatre d'office la première fois et vérifie le reste (identifiants, noms, dix au plus).
- **L'adresse** : `/app/mode-trading/<onglet>` (`mtoSlugActif`, `adrCalcul` ; le premier onglet garde `/app/mode-trading`) ; une
  adresse tapée ouvre l'onglet (`mtoAller`), `/app/mode-trading` revient au premier (`mtoPremier`) ; `mtoChoisir` est dans la liste
  d'`adresses.js`.
- **Le Swing** a sa propre salle (`P.sw`) : pas d'onglets en Swing (`mtoSw` → la rangée se tait ; rien n'y change).

## Tes setups (`data.mtSetups`, sur le compte)
- **« Mes setups »** (`mtoSetups`, `#mto-pan`, `role=dialog`) : « Enregistrer mon setup » (capsule teintée d'or, l'action principale du
  panneau ; `mtoEnregistrer` : un nom, puis `mtoInstantane` — tous les onglets et leurs deux formats, l'onglet ouvert, les éléments de
  la bibliothèque de la salle, pas ceux du Swing), la liste (nom, nombre d'onglets, date de Paris), **Charger** (`mtoCharger`,
  `jdConfirmer` : les onglets actuels laissent la place) et × (`mtoOublier`, en rouge). Douze au plus (`MTO_SETUPS`) ; un nom déjà pris
  remplace l'ancien.
- Écrit par `jdSauverChamps(d, {mtSetups})`, sinon `saveUserData` ; **aucun tableau dans un tableau** (Firestore le refuserait : le test
  le vérifie). Sur tous les appareils du membre ; aucune règle Firestore nouvelle (`users/{uid}` ne limite pas ses champs).
- Une fenêtre de l'app ouverte depuis le panneau (nommer, confirmer) ne le ferme pas.

## À valider avec l'utilisateur
Les quatre onglets d'office et leurs blocs ; « Ma salle » gardée telle quelle ; un nouvel onglet qui part de l'ouvert ; un élément de la
bibliothèque propre à son onglet ; les setups sur le compte (douze), « Charger » qui remplace les onglets ; pas d'onglets en Swing.

Test : `mtonglets.mjs` (1440 900, 390 844 : les onglets d'office et leurs blocs, « Ma salle » rendue telle quelle, le clavier,
l'adresse, une disposition gardée par onglet, la bibliothèque, Rétablir, « + », « ⋯ » et Échap, les réglages relus, enregistrer,
charger et supprimer un setup, l'adresse tapée, le Swing, rien de natif ni de title, 40 px au doigt).
