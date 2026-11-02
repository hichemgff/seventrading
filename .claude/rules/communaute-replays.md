---
paths:
  - "outils/communaute/{replays,vivant}.*"
  - "outils/communaute/publier.*"
  - "outils/communaute/explorer.*"
  - "outils/tests/cmreplays.mjs"
  - "outils/tests/cmvivant.mjs"
  - "outils/tests/cmrythme.mjs"
  - "outils/tests/cmune.mjs"
  - "outils/tests/cminsta.mjs"
---
# Les Replays, les sondages, le Fil plus loin

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### L'Instagram du trading : les Replays, les sondages, le Fil plus loin (`outils/communaute/replays.*`, `vivant.*`)

Demande de l'utilisateur, 23 octobre 2026 : « pour la partie le Fil et Explorer, on peut encore améliorer ces sections, faire
quelque chose d'exceptionnel, que ce soit l'Instagram du trading ; tu n'enlèves rien de ce qu'il y a actuellement, c'est très bien,
mais il faut aller plus loin pour avoir un vrai Instagram du trading ». Déployé directement. Rien n'est retiré : tout s'ajoute au
Fil, à Explorer, aux profils et aux stories d'avant.
- **Les Replays, le Reel du trading** (`replays.js` / `replays.css`, préfixe `cmr`, état `CMR`) : chaque séance publiée avec son
  graphique (`g`, pas un repartage ni un profil privé, `cmrOk`) **se rejoue en vertical au rythme de ses trades (15 à 45 s)** (voir « Le
  rythme des rejeux »), dessinée par le moteur de
  « Ta story » (`styDessiner` de `story.js`, 1 080 × 1 920, `cmrModele` : ses trades à l'heure de leur fuseau, les vraies bougies du
  contrat continu — `sgCharger`, l'unité de `styTf` ; sans bougies, la séance sans elles —, la courbe, le net) : les bougies qui
  défilent, ses entrées et ses sorties, la courbe du P&L qui se trace, le résultat. **Rien de nouveau dans Firestore** : un replay
  est une publication qui a son graphique.
  - **Les rangées** (`cmrRangHTML`, `section.cmr-rang`, des affiches verticales 9:16 qui défilent, `.cmr-t` : une image de la séance
    dessinée quand on la voit — `cmrPosters`, à 10,6 s du replay —, le jour, le net, l'avatar et le pseudo ; 12 au plus, « Tout
    voir » ouvre le lecteur) : **dans le Fil, après la deuxième publication** (Tout et Séances ; pas dans Payouts, Analyses,
    Enregistrés ni sur un #tag ; en Swing, dans Tout ; son public — Pour toi, Abonnements —, les plus récentes d'abord) et **dans
    Explorer, sous « À la une »** (celles qui font réagir sur 30 jours : likes × 2 + commentaires × 3 + repartages × 4 + notes × 2,
    puis les plus récentes) ; deux au moins. **L'onglet « Replays » d'un profil** (voir « Les profils »).
  - **Le lecteur** (`cmrOuvrir(pid, ou)`, `#cm-rl`, z-index 2980, `role=dialog`, focus gardé, la page derrière figée) : **une
    séance par écran**, en défilement aimanté vertical (molette, doigt, ↑ ↓, Page ↑ ↓, j / k, Début, Fin ; « 3 / 12 » ; les autres
    écrans `inert`) ; elle **se joue en boucle** (30 images par seconde, `cmrTic`), **un clic la met en pause** (le symbole de
    lecture au tiers haut), **un double-clic la like** (le cœur qui éclate, comme sur Instagram), ← → reculent et avancent de 1,5 s,
    Espace pause, **la barre du bas se fait glisser** (`role=slider`) ; à droite (en bas au téléphone) like, commenter (la
    publication en grand par-dessus, le champ du commentaire prend la main ; Échap la referme et rend le focus à « Commenter »),
    envoyer (en message privé, `cmmPartager`), enregistrer ; en bas l'auteur (un clic : son profil), « Suivre » (« Abonné »), le
    titre de la séance s'il en a un, son texte sur deux lignes, le jour, le contrat, les trades, le compte. Le bas de l'image (« Trade
    N/M », la signature) est caché sous ces informations (`CMR_BAS`). Le lecteur s'arrête quand une feuille, une story ou une
    publication en grand passe par-dessus (`cmrCouvert`) ; Échap le ferme et rend le focus à l'affiche de la dernière séance vue ;
    les lettres ne déclenchent pas les raccourcis de l'app (?, ⌘K). **Mouvement réduit** : rien ne se joue tout seul, l'image du
    résultat ; « Lire » la joue. **En clair**, le lecteur et les affiches restent sombres (des images, comme la story).
- **Les sondages** (`vivant.js`, préfixe `cms`, état `CMS`) : la puce **« Sondage »** du compositeur (une question de 120
  caractères, **deux à quatre réponses** de 40, sans doublon ; Entrée passe au champ suivant et ajoute une réponse au bout ; la
  durée **1 h · 24 h · 3 jours · 7 jours**, 24 h par défaut, en sélecteur segmenté ; trois idées en un clic, `CMS_IDEES` : « Le NQ
  demain ? », « Tu trades l'annonce ? », « Ta séance aujourd'hui ? » ; ce qui manque est dit et le champ fautif secoué). Un
  sondage part dans **Analyse micro** (Analyse macro si on la choisit) ; la publication porte **`sd = {q, o:[…], fin}`** (refusé par
  Firestore, il part dans l'enveloppe du texte, comme le reste ; `cmEnv` le lit). **Voter** d'un clic (`cmsVoter`) : **son vote vit
  dans `votes.<uid>.p`** (l'index de la réponse, à côté du like et de la note : la règle qui laisse liker une publication le laisse
  passer, aucune règle de plus ; `cmVote` / `cmVoteObj` le gardent) ; on **change d'avis tant qu'il court** ; les résultats en
  barres grises pleines (un vote n'est ni un gain ni une perte), la réponse en tête plus claire, la sienne cochée, « 4 votes · Se
  termine dans 20 h · tu peux changer d'avis » ; l'auteur voit les résultats tout de suite ; fini, « Terminé » et plus de vote. Sur
  le mur, sa tuile (voir « Le mur et ses tuiles »).
- **Des traders pour toi, dans le Fil** (`cmsSuggestionsHTML`) : **après la sixième publication**, les cartes « Pour toi »
  d'Explorer (`exDonnees().toi`, `exCarteHTML`) en rangée qui défile, « Tout voir » (Explorer), × écarte une carte le temps de la
  visite (`CMS.sugX`, le focus passe à la voisine) ; deux au moins ; seulement dans les listes rangées par date.
- **« Tu es à jour »** (`cmsAJourHTML`) : après la dernière publication des trois derniers jours (`CMS.aJour`, 72 h) — « Tu as vu les
  publications des trois derniers jours », puis « Publications plus anciennes » ; si tout est récent, « Tu as vu toutes les
  publications » ; pas dans Enregistrés, Mes posts ni sur un #tag. `cmListeHTML` est enveloppé : la rangée des Replays après la
  deuxième publication, les traders pour toi après la sixième, « Tu es à jour » à sa place.
- **Épingler sur son profil** (`cmsEpingler`) : le menu ⋯ d'une de ses publications dit **« Épingler sur mon profil »** (« Retirer
  de mon profil » une fois épinglée ; il se met à jour là où la publication est affichée, `data-cms-pin`) ; **trois au plus**
  (`social.epingles`, la plus récente épinglée d'abord ; au-delà, une fenêtre `jdAlerte` le dit), **publiées dans
  `public.epingles`** (et `prive/{uid}` pour un profil privé ; la règle de `public` ne limite pas ses champs) ; une bulle
  « Épinglée en tête de ton profil » ; sur le mur, elles passent en tête avec l'épingle (`cmMurHTML` et `cmTuileHTML` enveloppés).
- **Répondre à une story** (`cmsStoryReponseHTML`, `cmsStoryRepondre`) : sous la story d'un autre trader, le champ « Répondre à
  X… » (pas sur la sienne) : la story se met en pause tant qu'on y écrit (les flèches restent dans le champ, l'anneau de focus
  blanc, jamais l'or) ; Entrée l'envoie **en message privé** (« En réponse à ta séance d'aujourd'hui / d'hier / du 16 oct. : … »,
  `cmsQuand`), une bulle le dit ; sans la règle des conversations, une fenêtre le dit.
- **Données** : rien de nouveau hors de ce qui est dit (`sd` d'une publication, `votes.<uid>.p`, `social.epingles` →
  `public.epingles`) ; aucune règle Firestore à publier.
- **À valider avec l'utilisateur** : la place des Replays (après la deuxième publication du Fil, sous « À la une » d'Explorer) et
  leur ordre dans Explorer ; la boucle au rythme des trades (15 à 45 s, voir « Le rythme des rejeux ») ; un clic = pause, un double-clic = like ; le net sur les affiches ; le bas de
  l'image caché dans le lecteur ; l'onglet Replays du profil ; les durées des sondages (1 h, 24 h par défaut, 3 j, 7 j), le sondage
  rangé en Analyse micro, les trois idées ; les traders pour toi après la sixième publication ; « Tu es à jour » à 72 h ; trois
  publications épinglées au plus ; le texte d'une réponse à une story.
- Tests : `cmreplays.mjs` (1440 900, 390 844 : la rangée du Fil et ses affiches, les sections, le lecteur — dialogue, focus,
  boucle, pause, ← →, la barre glissée, Espace, double-clic qui like dans Firestore, enregistrer, suivre, commenter par-dessus,
  ↓, molette, Début / Fin, Tab gardé, ? bloqué, Échap —, le profil, l'onglet Replays, Explorer, le mode clair, le mouvement réduit,
  le Swing), `cmvivant.mjs` (1440 900, 390 844, et `strict` : l'enveloppe ; les sondages — afficher, voter, changer, finir, le
  compositeur et ses refus, la publication —, les traders pour toi, « Tu es à jour », épingler et ses limites, le mur, répondre à
  une story) ; le style : `apple.mjs` / `vert.mjs` avec `seul=commu` (« commu replays », « commu sondage », « commu sondage
  compo »).

### Le rythme des rejeux : chaque trade notifié (`publier.js`, `replays.*`, `explorer.*`, 31 octobre 2026)

Demande de l'utilisateur, 31 octobre 2026 : « sur communauté : le replay est trop rapide, le faire plus lent, et également le
problème des chiffres sur le replay : ça le notifie qu'une seule fois, il faut notifier TOUS les trades ». Les trois rejeux de la
Communauté déroulaient la séance à vitesse constante (le lecteur en 10 s d'une boucle de 15 s, le Fil en 2,9 à 4,2 s, Explorer en
2,6 à 4,2 s) : sur une séance de scalpeur, chaque trade passait en 20 à 300 ms, une entrée écrasait la sortie d'avant (6 à 7
trades sur 31 jamais nommés dans le Fil), le récit du Fil ne paraissait qu'une fois (une transition CSS jouée au premier trade
seulement), le numéro du trade du lecteur était dessiné sous le cache du bas (jamais visible) et, au téléphone, le rejeu d'Explorer
s'arrêtait au 3e ou 4e trade (la ligne passait à la ligne, l'écran changeait de hauteur et le ResizeObserver le coupait). Pas le
rejeu de Comparer (`rpJouer`, ×1 ×2 ×5, piloté par le trader) ni « Ta story » (`story.js`), inchangés.
- **Le moteur commun** `cmRythme(T, o)` (section « LE RYTHME D'UN REJEU » de `publier.js`, avant « LA SÉANCE QUI SE REJOUE ») :
  du temps du rejeu τ à l'instant de la séance u, une courbe faite de morceaux droits — les heures creuses passent vite (un écart
  entre deux trades de `gapMin` à `gapMax`), la séance ralentit à chaque entrée (`entree`) et à chaque sortie (`sortie`) sans
  s'arrêter net (`creep`). **Aucun trade n'est sauté** : au-delà de `max`, les écarts au plus court, puis les temps des trades
  jusqu'à leurs planchers (`plancherE`, `plancherS`), puis les sorties seules, puis les sorties regroupées par 2, 3… (« Trades 41 à
  43 », `cmRjGroupe`) ; une courte séance s'étire jusqu'à `min` (jamais plus vite qu'avant). Un trade d'une seconde ou moins n'a
  que sa sortie ; à la même seconde, une sortie passe avant une entrée. Il rend `D`, `ev` (les événements et leur `tau`), `u(τ)`,
  `etat(τ)` (`ev`, `age`, `xj` : la dernière sortie), `avecE`, `mode` (`complet`, `sorties`, `groupes`). `cmRjTon` (hausse /
  baisse / egal, jamais `.pos` / `.neg`). Un trade est numéroté dans l'ordre des entrées (l'ordre du graphique publié) ; « sur N » =
  les trades rejoués (80 au plus).
- **Le Fil revenu à la vitesse d'avant** (2 novembre 2026, demande de l'utilisateur, capture d'une séance partagée à l'appui : « reviens
  à avant quand ça allait plus vite, j'aimais bien ; modifie juste ça, c'est quand les gens partagent leurs sessions, ne modifie rien
  d'autre ») : la séance d'une publication se rejoue en **2,9 s, et 0,12 s de plus par trade au-delà du sixième, 4,2 s au plus**
  (`cmGRjDuree(n)` : la durée d'avant le 31 octobre, `min` = `max` de `cmRythme`), toujours trade par trade (chaque entrée et chaque
  sortie a sa notification, en plus bref : `CM_RJ` = intro et fin 0,3 s, une entrée 0,1 s, une sortie 0,28 s, planchers 0,04 / 0,12 s
  ; au-delà, les sorties seules puis regroupées) ; le récit et la bulle restent 1,6 s après la fin (comme avant). Le lecteur des
  Replays et Explorer ne changent pas. Même jour, un bug de la capture : **les prix de l'axe s'écrivaient à côté de la courbe du
  P&L** (« 29350 », « 29300 » en face d'elle, dans le quart bas du graphique) — sous la plus basse bougie, l'étiquette de l'axe
  reste vide (`priceFormat` `custom` de la série des bougies, posé par `cmGEnrichir` ; la précision du contrat gardée), aussi dans
  la vue en grand. Test : `cmrythme.mjs`.
- **Les réglages** (à valider ; le Fil depuis le 2 novembre 2026 : ci-dessus) : le lecteur `CMR_RY` (la séance de 10 à 40 s, une entrée 0,4 s, une sortie 1,2 s ; avec l'intro
  0,8 s et le résultat 4,2 s de la story : 15 à 45 s — 7 trades étalés 27 s, une rafale de 6 + 1 23 s, 31 trades 45 s) ; le Fil
  `CM_RJ` (3 à 20 s, 0,22 / 0,75 s ; 7 trades 9,5 s ; 31 trades : les sorties seules ; 80 : par trois ; `reste` 2,2 s) ;
  Explorer `EX_UNE_RY` (3 à 20 s, 0,2 / 0,7 s).
- **Le lecteur des Replays** : `CMR.t` est le temps du replay τ, de 0 à `cmrDuree(M)` (`CMR_D` = 15 tant que la séance n'est pas
  lue) ; `cmrTSty` le change en temps de la story pour `styDessiner` (que ce module ne change pas), `cmrImage` dessine l'image et,
  **à la place du titre « Ma séance »** pendant la séance (y 222 → 444, au-dessus du graphique ; la carte suit la mise en page de
  `styDessiner` : si elle change, il faut la déplacer), **la carte du trade** (`cmrRecitDessiner`) : « Trade 3 sur 7 · ▲ Long 1 »
  (le triangle bleu ou rouge du graphique), les heures (« 10:10 → 10:13 »), puis « Entrée · à 21,412.25 » ou **le résultat en
  grand** (`styUsd`, arrondi comme le reste du Reel : « −$26 »), « +5.75 pts · 3 min » ; **une pastille par trade** dessous (à venir
  `#3A3A3C`, en position `#8E8E93`, sortie verte, rouge, orange à zéro ; celle du moment plus haute). Elle paraît en fondu, chaque
  trade monte de 14 px, un résultat grandit un peu ; elle s'efface au résultat, le titre revient ; rien ne bouge en mouvement réduit.
  Les affiches (`cmrPoster`, `CMR_AFF`) et les voisins (`cmrAffiche`) restent dessinés par `cmrDessiner`. L'intro et le résultat
  sont lus dans `story.js` **à l'usage** (`cmrIntro`, `cmrQueue` : `story.js` est chargé après ce module, `STY_T` n'existe pas
  encore à son chargement). Mouvement réduit : l'image du résultat à D − 1,9 s (la même qu'avant), « Lire » repart de zéro.
  **La vitesse** ×0,5 · ×1 · ×2 (à valider) : un sélecteur segmenté `.cmr-vit` dans l'en-tête (`role=radiogroup`, « Vitesse du
  replay », chaque bouton dit « Moitié moins vite », « Vitesse normale », « Deux fois plus vite » ; `ccSegTouche` : ← → Début Fin
  la changent sans déplacer le temps, Tab ne passe que par la vitesse choisie ; `cmrVitesse`), **gardée sur l'appareil**
  (`localStorage` `jd-cmr-vitesse`, une préférence de l'appareil) ; à 640 px et moins plus serré, 40 px au doigt, « 3 / 12 » caché
  sous 370 px. **Pour un lecteur d'écran** : l'image décrite trade par trade (`aria-describedby` → `ol#cmr-tr-<i>.cmr-sr` : « Trade
  1 : long 2, entrée à 09:35, sortie à 09:39, +$2.00 », heures de Paris) ; la barre dit « 12 s sur 27 s · Trade 3 sur 7 » ; la pause
  se dit en entier (`cmrRecitTxt` : « En pause · Trade 3 sur 7 : long 1, sorti à 10:13, +$12 », « entré à 10:10 » pendant une
  entrée) ; chaque trade n'est pas annoncé en lecture (trop bavard). Les mots : « Les séances de la communauté, rejouées trade par
  trade » (la rangée), « Partage ta séance avec son graphique : elle se rejoue ici, trade par trade. » (sa grille vide).
- **Le Fil** (`cmGRejouer(G, depuis)`) : la séance au rythme de ses trades ; **chaque entrée et chaque sortie a sa notification** —
  le récit (`cmGRecit(G, html, clé)` pose **un nœud neuf** `.cm-g-ev` par événement, son animation joue donc à chaque trade :
  « 10:10 Trade 3 sur 7 · entrée long 1 », « 10:13 Trade 3 sur 7 · +$11.50 », le résultat à sa couleur et qui rebondit un peu ; au
  téléphone l'heure est dans la capsule de la tête de lecture, le récit la laisse) et **la bulle du résultat** sur le graphique
  (`cmGRjNotifier` → `G.tete.bulle` : « +$12 », `cmCourt`, posée à la sortie, au prix de sortie, gardée jusqu'à la sortie suivante ;
  pleine au ton du résultat, texte blanc, sous la capsule de l'heure et au-dessus de la courbe du P&L ; en clair, par `jdClair()`, les
  variantes accessibles `#248A3D` / `#D70015` / `#C93400`). **Le rejeu attend** hors de l'écran (moins d'un quart visible : sa
  boucle s'arrête, l'IntersectionObserver `G.rjIO` la relance), quand l'onglet est caché, quand une vue passe par-dessus
  (`cmGCouvert` : publication ou graphique en grand, lecteur, story, feuille, visionneuse, alerte) et **sous la souris** (une souris
  qui bouge, `G.rjSurvol` : le survol lit le P&L ; une page qui défile sous une souris immobile ne l'arrête pas) ; une publication
  redessinée reprend où elle en était (`CM.rjVus[clé]` = l'instant, puis `'fin'`). À la fin, le récit et la bulle restent 2,2 s.
  Dans la vue en grand au téléphone, le récit passe sous l'en-tête (il était caché sous 560 px).
- **Explorer, la séance du jour** (`exUneJouer`) : au rythme de ses trades ; **sa ligne** dit chaque trade (`exUneRecit`, un nœud neuf
  `.cm-unes-ev` par événement : « Avant le premier trade · 13:55 », « Trade 16 sur 31 · 15:26 · entrée long 1 », « Trade 16 sur 31 ·
  15:28 · +$12.00 », « Trades 41 à 43 · 16:02 · +$84.00 » ; sans bougies « Trade 5 sur 12 · 15:12 · +$40.00 » ; la quantité vient du
  modèle des vignettes, `cmVgModele` de `fil.js`) ; **la bulle** `.cm-unes-bu` à la sortie (`exUneGeo` rend aussi `Y`, la géométrie
  de `cmVgSvg` ; sans bougies, sur la marche de la courbe) ; le rejeu attend (onglet caché, section hors de l'écran, carte qui n'est
  plus celle du moment, une vue par-dessus, la souris qui lit l'écran) ; **le carrousel d'« À la une » attend la fin du rejeu**
  (`.rejoue` sur la section : le point se fige, puis reprend où il en était) ; **au téléphone, l'en-tête de l'écran ne change plus
  de hauteur** (le net, puis la ligne dessous, en grille ; la ligne cède par des points de suspension) et `exUnePoser` ne coupe plus
  un rejeu en cours (sa boucle relit calques, bulle et géométrie). En clair, la bulle aux variantes accessibles et son texte blanc
  (`clair.css` : sa jumelle automatique l'aurait mis en noir).
- **Les journaux des tests** : `CMR.vus` (les événements dessinés par le lecteur : `e1`, `x1`… `g41`), `G.rjVus` et `G.rjBulles` (le
  Fil), `e._rjVus` (Explorer), `G.tete.bulleEtat()`.
- **À valider avec l'utilisateur** : les durées (le lecteur 15 à 45 s au lieu de 15 ; le Fil 3 à 20 s au lieu de 3 à 4 ; Explorer 3
  à 20 s ; jamais plus vite qu'avant) ; le temps d'un trade (lecteur 0,4 / 1,2 s, Fil 0,22 / 0,75 s, Explorer 0,2 / 0,7 s) et, au-delà
  du plafond, les sorties seules puis regroupées ; la carte du trade à la place du titre et ses pastilles ; la vitesse ×0,5 · ×1 · ×2
  (gardée sur l'appareil ; elle peut partir sans rien changer au reste) ; la bulle du résultat dans le Fil et Explorer ; la pause
  hors de l'écran et sous la souris ; le carrousel qui attend la fin du rejeu ; la numérotation dans l'ordre des entrées ; les
  entrées notifiées aussi ; les montants (arrondis dans le lecteur et les bulles, au cent près dans les lignes du Fil et
  d'Explorer) ; les nouveaux mots.
- Tests : `cmrythme.mjs` (1440 900, 390 844, `JD_CLAIR=1` : le moteur sur neuf scénarios et les trois réglages ; le lecteur — la
  carte à chaque événement, la durée, la vitesse et le clavier, la pause dite, la liste des trades, le mouvement réduit, l'en-tête
  à 390 et 360 px ; le Fil — chaque entrée et sortie dans l'ordre, un nœud neuf par trade, 600 ms au moins par sortie, la bulle, la
  pause hors de l'écran et sous la souris, la fin, le Fil redessiné, la vue en grand ; Explorer — 31 sorties sur 31, un seul arrêt,
  l'écran de hauteur constante, le carrousel qui attend, la bulle ; en clair, les variantes accessibles) ; `cmreplays.mjs`,
  `cminsta.mjs` et `cmune.mjs` mis à la durée nouvelle (journaux et `waitForFunction`, plus d'attentes fixes ; dans `cminsta.mjs`,
  le défilement seul d'« À la une » attend la fin du rejeu de la séance du jour).
