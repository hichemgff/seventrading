---
paths:
  - "outils/communaute/revues.*"
  - "outils/tests/revues.mjs"
---
# Les revues annotées de la Communauté (`outils/communaute/revues.*`, préfixe `cmv`, état `CMV`)

Demande de l'utilisateur, 1er novembre 2026 : « Des revues annotées : un trader partage sa séance, un autre la commente sur le
graphique, trade par trade. » (une des « Idées évoquées » de CLAUDE.md). Construit dans sa branche, pas encore montré ni déployé.
Injecté par `python3 -I outils/comparateur/injecte.py` (CSS après `mentions.css`, code après `mentions.js`). Les fichiers partagés
ne sont touchés que par de petits ajouts ; tout le reste passe par des enveloppes de fonction posées au chargement du module.

## Ce que voit le trader

- **Sous une séance publiée qui a son graphique et ses trades** (`cmvOk` : `g.t` non vide, pas un repartage ; `cmGrapheHTML`
  enveloppé, `.cmv-cta`, pas en mini ni dans le compositeur) : « Revue demandée » (pastille grise, symbole crayon) quand l'auteur
  l'a demandée, le nombre d'annotations quand les commentaires sont lus (« 2 annotations sur 2 trades », `[data-cmv-n]`) et
  **« Revoir trade par trade »** (capsule de verre). Le graphique en grand ouvert par « Agrandir » a aussi ce bouton dans sa barre
  (`.cmv-gv-b`, `cmGOuvrir` enveloppé).
- **La revue** (`cmvOuvrir(pid, k, cid)`) : le graphique en grand (`#cm-gv`, `cmGOuvrir`) passe en mode revue (`.cm-gv-c.cmv`,
  `cmvMonter`) — le graphique et **le panneau** côte à côte (`.cmv-corps`, 360 px ; l'un sous l'autre sous 980 px), **la liste
  des trades à choisir** à la place du tableau (`.cmv-l`, `role=listbox`, une option par trade : numéro, heure de Paris, sens en
  pastille grise, entrée → sortie, net vert / rouge / orange, nombre d'annotations ; ↑ ↓ Début Fin) :
  - **les repères numérotés** sur le graphique (`cmvMarques` → `.cmv-mk` dans `.sg-zone` : un bouton rond gris par trade, au-dessus
    de son entrée — au-dessous quand il n'y a pas la place —, en étages quand deux se touchent ; `cmvPlacer` les repose au zoom,
    au défilement, à l'étirement de l'échelle, au redimensionnement ; cachés hors du graphique ; posés par `cmGEnrichir` enveloppé,
    donc aussi après un changement d'unité) ; **la pastille** grise du nombre d'annotations (`.cmv-m-n`) ; ← → Début Fin passent de
    l'un à l'autre (un seul dans l'ordre de tabulation) ; 40 px de cible au doigt (`::before`) ;
  - **choisir un trade** (`cmvChoisir`) : un clic ou Entrée sur un repère ou une ligne — repère et ligne allumés (`aria-pressed`,
    `aria-selected`), le panneau dit le trade (« Trade n°3 · Long 2 », les heures, la durée, les prix, le net ; ‹ › pour le voisin),
    **ses annotations** et leurs réponses, et **le champ** prend la main (« Ton annotation sur le trade n°3… », « Publier » en
    capsule d'or quand on écrit) ; **au doigt**, le trade se choisit sans faire monter le clavier (l'en-tête du trade se montre) ;
    le lecteur d'écran entend « Trade n°3 · Long · 10:10 choisi · 1 annotation. » (`#cmv-dit`, `aria-live`) ;
  - sans trade choisi : « Choisis un trade » ; l'en-tête du panneau dit qui demande la revue et combien d'annotations ; pour
    l'auteur, l'interrupteur « Revue demandée » ; en bas, « Tous les commentaires de la publication » (la revue se ferme, la
    publication montre ses commentaires) ;
  - les commentaires sont relus à chaque ouverture (`cmvCharger(pid, true)` : l'annotation qu'annonce la cloche est là) ;
  - Échap cesse d'abord de répondre, puis ferme ; Tab tourne dans la fenêtre, le champ compris (`cmGTouche` enveloppé) ; le focus
    revient au geste qui l'a ouverte.
- **Une annotation** (`cmvAnnoter`) : un commentaire de la publication ancré au trade ; **dans la liste des commentaires**, la
  pastille « 3 Trade n°3 · Long · 10:10 » au-dessus du texte (`cmComHTML` enveloppé, `.cmv-chip` ; jamais sur une réponse) — un clic
  ouvre la revue sur ce trade, l'annotation éclairée (`.cmv-lit`, 2,4 s) ; dans l'aperçu des deux derniers commentaires, « · Trade
  n°3 » au bout. **Répondre** (`cmvRepondre` : « @Pseudo » dans le champ, le bandeau « Réponse à @Pseudo »), **liker** et **retirer**
  passent par les gestes de `fil.js` (`cmComAimer`, `sfSupprimerCom`) ; `cmComsRendre` et `cmComMaj` enveloppés tiennent la revue à
  jour (pastilles, liste, panneau, en-tête).
- **Demander une revue** : en publiant, l'interrupteur « Demander une revue » sous l'aperçu de la séance du compositeur
  (`cmSeancePickHTML` enveloppé, `CMV.compo`, remis à éteint après la publication) ; après, le menu ⋯ de sa séance (« Demander une
  revue » / « Ne plus demander de revue », `cmvDemander`) ou l'interrupteur de l'en-tête de la revue.
- **Trouver les séances qui attendent une revue** : dans la section Séances du Fil, « Toutes · Revue demandée N » (`.cmv-f`, à la
  manière de Macro · Micro ; `CMV.f`, `cmFiltrerSec` et `cmSecChoisir` enveloppés) ; vide : « Aucune séance n'attend de revue ».
- **La cloche de l'auteur** (la notification de commentaire existante) : « Une nouvelle annotation sur le trade n°3 de « … ». »,
  « 2 commentaires sur « … », dont une annotation sur le trade n°3. » ; un clic ouvre la revue sur ce trade (`notifAller('revue',
  pid, k)` enveloppé) ; l'Activité de la Communauté le dit aussi (`cmxActItemHTML` enveloppé).
- **Les adresses** : `#communaute/revues` (la section Séances sur « Revue demandée ») et `#communaute/revue/<pid>` (la revue
  ouverte) ; le retour du navigateur ferme la revue, l'avance la rouvre, un lien ou un rechargement l'ouvre après la connexion.

## Les données

- **Une annotation** = `posts/{pid}/comments/{cid}` avec **`tr`** = le numéro du trade (1 = le premier du graphique publié `g.t`,
  l'ordre des entrées, celui des Replays) ; une réponse garde `re` (le commentaire du haut du fil) et le trade. La règle des
  commentaires ne limite pas leurs champs (`regles/firestore.rules`) ; si elle venait à refuser, le trade (et `re`) part dans
  l'enveloppe du texte (`SF_MARQUE` puis `{"tr":3}` ou `{"re":"…","tr":3}`), relue par `cmComLire` enveloppé. **La version d'avant**
  (le `cmComLire` de `fil.js`, gardé dans `cmvComLireAvant`) la lit comme un commentaire : elle coupe le texte à la marque et
  ignore `tr`.
- **Revue demandée** = `rv:1` sur la publication quand elle part (`cmvPublierPlus`, appelé par `sfPublier` ; la règle de création
  ne limite pas ses champs, l'enveloppe le garde sinon, `cmEnv` enveloppé le lit au premier niveau) ; **après**, le vote de
  l'auteur sur sa propre publication, `votes.<auteur>.rv` = 1 ou 0 (`cmVoter` : la règle qui laisse chacun écrire sa clé du vote le
  laisse passer — un auteur ne peut pas modifier sa publication) ; le vote l'emporte (`cmvRv`) ; `cmVote` / `cmVoteObj` enveloppés le
  gardent quand le vote change pour autre chose (un like). **Aucune règle Firestore à publier.**
- La cloche : `notifRafraichir` (barre.js) lisait déjà les commentaires neufs des publications du trader ; `cmvNtfTrades` y relève
  les trades annotés par les autres → `tr` (liste) sur la notification `com` ; `ntfContenu` → `cmvNtfTexte`.

## Les petits ajouts aux fichiers partagés

- `publier.js` : une ligne dans `sfPublier` (`cmvPublierPlus(plus, g)`).
- `barre.js` : `mesTr` dans `notifRafraichir` (le `tr` de la notification) et deux lignes dans `ntfContenu`.
- `adresses.js` : deux titres (`ADR_TITRES`), `cmvAdr` dans `adrVue`, `cmvAdrFermer` dans `adrAller`, `cmvAdrVers` dans `adrVers`,
  `cmvOuvrir` dans les enveloppes de navigation, `cmGFermer` dans celles qui ferment par-dessus.
- `injecte.py` : `revues.css`, `revues.js`. `clair.css` : le net d'un trade aux variantes accessibles, la pastille d'un repère.
- Enveloppés par le module : `cmComLire`, `cmComHTML`, `cmComsRendre`, `cmComMaj`, `cmVote`, `cmVoteObj`, `cmEnv`, `cmGrapheHTML`,
  `sfPostHTML`, `cmSeancePickHTML`, `cmApresPublier`, `sfFiltresHTML`, `cmFiltrerSec`, `cmSecChoisir`, `sfRendre`, `cmGOuvrir`,
  `cmGFermer`, `cmGTouche`, `cmGEnrichir`, `notifAller`, `cmxActItemHTML`.

## Le style

Au style d'Apple : repères en capsules grises numérotées (`#2C2C2E`, choisi `#636366` cerclé de `#AEAEB2` — pas de blanc en
accent), pastille d'annotations gris clair ; un long ou un short en pastille grise (`.cm-sens`) ; le vert, le rouge (et l'orange à
zéro) pour le net d'un trade seul (`.cmv-net.hausse/baisse/egal`, jamais `.pos` / `.neg`) ; « Publier » en capsule d'or (l'action
principale) ; aucune couleur dans un attribut `style`. Le mot « Short » de l'en-tête du trade n'est pas souligné par le dictionnaire
(`data-lx="non"`). Mode clair : les jumelles, et `clair.css` (le net en `#248A3D` / `#D70015` / `#C93400`, la pastille d'un repère
`#636366` au chiffre blanc). Mouvement réduit : l'annotation éclairée sans animation. Jamais un conseil rédigé par Minotor : le
champ dit « Ton annotation sur le trade n°3… », ce sont les traders qui écrivent.

## À valider avec l'utilisateur

- la place de « Revoir trade par trade » (sous les chiffres de la séance, à droite) et « Revue demandée » en pastille grise ;
- un trade choisi par un repère numéroté au-dessus de son entrée (pas un repère sur la sortie) ; les étages quand ils se touchent ;
- le panneau à droite (360 px), la liste des trades sous le graphique ; au téléphone, le panneau sous le graphique ;
- tout membre peut annoter (l'auteur aussi, ses propres trades), même sans revue demandée — la demande n'est qu'un signal ;
- la demande après publication dans le vote de l'auteur (aucune règle à publier) ; « Revue demandée » dans la section Séances
  seulement (pas dans Explorer, ni dans le rail) ;
- le texte des notifications ; les adresses `#communaute/revues` et `#communaute/revue/<pid>` (l'identifiant de la publication) ;
- les replays (le lecteur vertical) ne montrent pas les annotations.

## Tests

`revues.mjs` (1440 900, 390 844 — 360 740 pendant le passage au téléphone —, `JD_CLAIR=1`) sur le Firestore simulé de `sfmock.mjs` :
le Fil, la section Séances et son adresse, les repères, choisir et annoter (`tr`), la pastille et le panneau, le clavier (repères,
liste, ‹ ›), répondre (Échap), liker, la pastille de la liste des commentaires qui mène au graphique, retirer, la règle qui refuse
`tr` (l'enveloppe) et la version d'avant, le Tab gardé, demander une revue (menu ⋯, interrupteur, le like qui la garde), en publiant,
la cloche de l'auteur et son clic, le retour et l'avance du navigateur, le doigt, rien qui déborde, des cibles de 40 px, rien de
natif ni de `title`. Captures `shots/revues_*`.
