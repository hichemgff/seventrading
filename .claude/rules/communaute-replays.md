---
paths:
  - "outils/communaute/{replays,vivant}.*"
  - "outils/tests/cmreplays.mjs"
  - "outils/tests/cmvivant.mjs"
---
# Les Replays, les sondages, le Fil plus loin

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### L'Instagram du trading : les Replays, les sondages, le Fil plus loin (`outils/communaute/replays.*`, `vivant.*`)

Demande de l'utilisateur, 23 octobre 2026 : « pour la partie le Fil et Explorer, on peut encore améliorer ces sections, faire
quelque chose d'exceptionnel, que ce soit l'Instagram du trading ; tu n'enlèves rien de ce qu'il y a actuellement, c'est très bien,
mais il faut aller plus loin pour avoir un vrai Instagram du trading ». Déployé directement. Rien n'est retiré : tout s'ajoute au
Fil, à Explorer, aux profils et aux stories d'avant.
- **Les Replays, le Reel du trading** (`replays.js` / `replays.css`, préfixe `cmr`, état `CMR`) : chaque séance publiée avec son
  graphique (`g`, pas un repartage ni un profil privé, `cmrOk`) **se rejoue en vertical en 15 secondes**, dessinée par le moteur de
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
  leur ordre dans Explorer ; la boucle de 15 s ; un clic = pause, un double-clic = like ; le net sur les affiches ; le bas de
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
