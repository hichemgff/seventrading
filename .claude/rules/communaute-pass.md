---
paths:
  - "outils/communaute/{pass,pass-donnees,pass-cosmetiques,mentions}.*"
  - "outils/tests/pass.mjs"
  - "outils/tests/passdemo.mjs"
  - "outils/tests/mentions.mjs"
---
# Le Pass de la Communauté et taguer un trader

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Le Pass de la Communauté : la gamification (`outils/communaute/pass-donnees.js`, `pass-cosmetiques.js`, `pass.js`, `pass.css`)

Demande de l'utilisateur, 23 octobre 2026 (cinq captures du Prop Pass de Lucid à l'appui) : « pour la partie classement de
communauté tu peux faire beaucoup mieux, calque-toi sur Lucid en gardant notre design ; donne la possibilité de taguer des
utilisateurs, que ce soit dans les posts ou dans les commentaires ; et surtout, ce que je veux, c'est vraiment gamifier l'espace
communauté comme l'a fait Lucid avec Prop Pass… l'espace communauté ultime, à mi-chemin entre Instagram, Strava et Lucid en termes
de gamification ; n'enlève rien de ce qu'il y a actuellement, mais améliore, innove ». Déployé directement ; rien n'est retiré.

**Un univers de trading et de finance** (29 octobre 2026 : « c'est top ce que t'as fait mais il faut adapter ça au trading, fais-moi
quelque chose d'exceptionnel, orienté trading et finance ») : le Pass « au fil du mythe » (la Gloire, les drachmes, les coffres,
l'Agora, la voie d'Ariane, la ligue du Minotaure…) est devenu un marché. **Seuls les noms et le dessin ont changé : les
identifiants internes restent** (les données des traders gardent leur sens) — `g` (les points), `dr` (les ticks), `co` et
`PS_COFFRES` (les lots : bronze, argent, or, minotaure), les ligues `bronze` → `minotaure`, les raretés `commun` → `mythique`, les
objets, les onglets `coffres`, `agora`, `collection`, `activite`, l'état de case `ariane`. Les anciens libellés du journal `tx` se
traduisent à l'affichage (`psTxLib`, `PS_TX_ANCIENS`). **Ce qui ne change pas** : jamais la prise de risque, jamais un montant ;
les chiffres, les plafonds, les prix et les chances de tirage sont ceux d'avant.
- **La saison** (`PS_SAISONS`, des saisons de marché ; `psSaison`) : S1 « L'Ouverture » du 1er octobre au 31 janvier 2027 (ce que
  les données disent d'octobre compte déjà ; le mot géant du pupitre : « Ouverture »), S2 « Le Breakout » (février → avril 2027), S3
  « Le Momentum », S4 « Le Bull Run » ; ensuite une saison tous les trois mois (`PS_SAISONS_NOMS` : Le Rallye, Le Squeeze, La
  Tendance, La Clôture). **Les points de la saison** (l'ancienne Gloire ; « pts ») font **le niveau** (1 à 100 ;
  `psSeuil(n) = 120(n−1) + 4(n−1)n` : passer du niveau k au suivant coûte 120 + 8k points ; `psNiveau`) et **la ligue**, par
  capitalisation (`PS_LIGUES` : Micro cap dès le niveau 1, Small cap 10, Mid cap 25, Large cap 45, Mega cap 65, Blue chip 85 ;
  chacune sa couleur et son emblème `.ps-em`, un hexagone frappé ; Mega cap violet, Blue chip bleu roi et or).
- **Les points récompensent les habitudes, jamais la prise de risque** : rien ne demande de trader, de gagner ni de prendre plus de
  positions, jamais un montant. Leurs sources (`PS_SRC`, chacune son plafond par jour) :
  - **lues dans les données** (comptes réels ; `psDonnees`) : la visite du jour 20, le bilan de Discipline 40 (`dscTenu`), une
    journée parfaite 30 (`dscParfait`), l'équation posée 30, une séance notée et commentée 30 (une note sur 10 et des notes ou un
    vocal), une séance vérifiée 25 (`tvvJours`), un payout certifié 300 (`cmCertifies`), un challenge validé 250 ;
  - **comptées quand on les fait** (`psCompter(source, clé, n)` : une clé ne compte qu'une fois par jour) : publier 40 (120 par
    jour au plus), commenter 10 (80), liker 2 (50), noter la séance d'un autre 5 (25), voter à un sondage 5 (25), suivre un nouveau
    trader 10 (30 ; une fois par trader, `P.f`), taguer 5 (15), un like reçu 3 (150), un nouvel abonné 15 (60 ; une fois par
    abonné, `P.ab`), et les bonus des défis (`b`) ;
  - **les crochets** (fin de `pass-donnees.js`) : `cmApresPublier`, `sfCommenter`, `cmVoter` (la publication d'un autre),
    `sfSuivre`, `notifBulles` (les likes reçus et les nouveaux abonnés que voit la cloche), `notifRafraichir` (le plus haut nombre
    d'abonnés, la visite), `enterApp` (la visite, 2,5 s après), `saveUserData` (le calcul se refait quand les données changent).
- **La piste de la saison, à deux voies** (`psRecompense`, `PS_PISTE_A`, `PS_PISTE_B`) : chaque niveau a sa récompense **sur la voie
  évaluation** (des ticks, un lot micro tous les quatre niveaux, un lot mini tous les cinq, un objet de la saison aux niveaux 10,
  20, 25, 30, 40, 50, 60, 70, 75, 80, 90 et 100) **et sur la voie financée**, plus riche (des lots standard et des blocs
  institutionnels, des objets) : **comme chez une prop firm, la voie financée s'ouvre à la constance** — chaque récompense demande
  des bilans de Discipline dans la saison, `psFilRequis(n) = ⌈0,6 n⌉`. Une case : verrouillée, en attente (`ariane` : il manque des
  bilans), prête, réclamée (`psCase`) ; **les grandes récompenses** de la saison en tête (`psGrandesHTML`).
- **Les ticks**, la monnaie du Pass (l'ancienne drachme ; une pastille d'argent frappée d'une coche, `psI('drachme')`,
  `.ps-dr-ic`) : 200 au départ, avec un lot micro et cinq objets de départ (`PS_DEPART`) ; ils viennent des récompenses et achètent
  des lots et des valeurs de la Bourse.
- **La cote** (`psCote`, `psCoteVar`, `psCoteSerie`, `psCotes`, `psIndice`, `psValeur`) : **chaque objet a un cours du jour**, le
  même pour tous, rejouable — une marche aléatoire en logarithme (AR(1), `M[k] = 0,9·M[k−1] + e`, `e` tiré de
  `psHash('cote|'+id+'|'+k)`, ±4,5 % au plus par jour) depuis le 1er septembre 2026 (`PS_COTE_DE`), **bornée à ±25 % du prix de sa
  notation** ; **on achète à la cote, on vend au prix acheteur : 40 % de la cote** (`psRemb` ; un doublon d'un lot, une vente) —
  aucun aller-retour ne gagne. **L'indice de la Bourse** = la moyenne cote ÷ prix des valeurs cotées, × 1 000 (`psIndice`).
- **Les défis** (`psDefis`, tirés par une graine : les mêmes pour tous ; ceux de la semaine changent chaque lundi) : **trois du
  jour** (une habitude — l'équation, le bilan, une journée parfaite — et deux gestes de la Communauté ; 40 points et 60 ticks
  chacun, un lot micro pour les trois, `PS_DEF_R`), **trois de la semaine** (150 points, 200 ticks ; un lot mini pour les trois),
  **le défi du mois** (400 points, 600 ticks et un lot standard ; son anneau, et les traders qui l'ont fini, lus dans
  `public.pass.dm`, `psDefiMoisParticipants` ; « Ta constance, tenue tout le mois. ») et **les premiers pas** (`PS_PP`, treize, une
  fois : le pseudo, la photo, une première publication, suivre trois traders, commenter, liker cinq publications, taguer, le
  premier bilan, la première équation, certifier un payout, relier Tradovate, ouvrir son premier lot, porter un cadre — des ticks).
  Jamais un défi qui demande de trader.
- **Les succès** (`PS_SUC`, 14 échelles de cinq paliers I → V, sur toute l'histoire : La constance, Main de fer, Le plan de trading,
  Le journal, Vérifié, Payday, Financé, L'analyste, Le desk, Le leader, Le mentor, Toujours à l'ouverture, Les exécutions, Le
  portefeuille) : **des ticks et des lots** (`PS_SUC_R` : 100, 250, 600, 1 500, 4 000 ticks ; un lot mini au palier III, standard
  au IV, un bloc institutionnel au V) — **jamais de points**, qui restent ceux de la saison (un trader d'expérience ne prend pas la
  tête de la saison le premier jour).
- **Les lots** (`PS_COFFRES`, les tailles de contrat ; leurs chances dites sur la page, « chances de notation ») : lot micro 300 ticks
  (BB 70 %, BBB 25, A 5), lot mini 800, lot standard 2 000, bloc institutionnel 5 000 (A 40, AA 40, AAA 18, Cygne noir 2) ; dessinés
  en **ticket d'ordre** (`psCoffreSVG` : la bande à la couleur du lot et son nom court, des lignes, des bougies grises, la
  perforation) ; le tirage par `crypto.getRandomValues`. **Ouvrir un lot, c'est un ordre qui s'exécute** (`psOuvrirClic` →
  `#ps-ouv.ps-ouv`, dialogue modal, la page figée, le focus gardé, Échap ; le message de l'écran s'efface pendant l'ouverture) : le
  ticket se pose (`.ps-tk` : « Ordre · Au marché · HH:MM:SS » à l'heure de Paris, « Achat 1 × Lot micro », la notation), sa barre
  d'exécution se remplit (« En attente… » → « Exécuté »), l'objet se retourne sur la lueur de sa notation, « Nouveau dans ton
  portefeuille · cote du jour N ticks » ou « Déjà dans ton portefeuille : vendu au prix acheteur, +N ticks » ; un lecteur d'écran entend « Lot micro
  exécuté : <objet>, Notation BBB, nouveau ».
- **La Bourse** (l'ancienne Agora ; `psAgora`, `psAgoraHTML`) : l'en-tête de **l'indice** (sa valeur, sa variation du jour, sa
  courbe des 30 jours), **l'opportunité du jour** (rare ou plus, à **−20 % de sa cote** : sa courbe, sa variation, la cote barrée,
  le prix) et **la sélection du jour**, six valeurs en lignes de cotation (`ul.ps-wl` : l'aperçu, le nom et la notation, la courbe
  des 30 jours, la cote et sa variation face à la veille, « Acheter ») ; la même pour tous, qui change à minuit (heure de Paris) ;
  jamais un objet de la saison (`excl`) ni un Cygne noir ; acheter à la cote (`psAcheter`, « acheté à la Bourse »).
- **Le portefeuille** (l'ancienne collection ; `pass-cosmetiques.js`, `PS_OBJ`, six notations `PS_RARE` : BB, BBB, A, AA, AAA, Cygne
  noir — hors de l'échelle ; `excl` = seulement sur la piste, `depart` = donné au départ) : **sa valeur à la cote du jour** en tête
  (`psValeur`, sa variation, sa courbe des 30 jours), la cote de chaque objet (`.ps-ob-q`) ;
  - **les cadres** (Graphite, Session de nuit, Marbre de la Bourse, Taureau de bronze, Bleu liquidité, Ruban de cotes, Ligne de
    tendance, Pré-ouverture, Volatilité, Dark pool, Carnet d'ordres, Lingot, Bull market, All-time high…), autour de la photo
    partout où elle paraît (le Fil, les commentaires, le profil, le Classement, Explorer, la liste des @ : `cmAv` et `sfAvatar`
    enveloppés, `psCadrer`) ;
  - **les bannières** (Session de nuit, Or noir, Palais Brongniart, Ouverture de Londres, Liquidité, Bougies japonaises, Carnet
    d'ordres, Ruban de cotes, Réserve d'or, Le Taureau, All-time high… ; motifs du canvas `PS_BAN_CV` : carnet, ruban, zigzag,
    ath) : le fond de la carte de trader, de l'en-tête du profil (`.cm-ig-h.ps-ban`) et de la carte du podium ;
  - **les titres** (Trader en évaluation, Scalpeur, Swing trader, Gardien du plan, Sniper, Lecteur de tape, Trader financé, Maître
    du risque, Pilier du desk, Market maker, Stratège, Stoïque…) et **les citations** (« Je tiens mon plan. », « Le marché sera
    encore là demain. »…) ;
  - **les habillages de certificat** (`PS_SKIN`, `vcTon` enveloppé : Taureau de bronze, Marbre de la Bourse, Bleu liquidité, Dark
    pool, Volatilité, Bull market ; **« Labyrinthe vert » garde son nom** : c'est le dessin des certificats) : la matière des
    certificats que le trader dessine ; **le montant reste vert, le record reste en or** ;
  - porter, retirer (`psEquiper`, `psRetirer`), **vendre au prix acheteur** (`psVendre`, `jdConfirmer` ; « Au prix acheteur : tu
    reçois N ticks (40 % de sa cote du jour, C) » ; ni un objet de départ ni un objet porté) ; **le sceau du niveau** (`psSceauHTML`)
    suit le pseudo dans le Fil et les commentaires (`cmNomLien` enveloppé), le profil et le classement complet.
- **La carte de trader, une fiche de cotation** (`psCarteHTML`, `psCarteDe` ; en tête du Pass, dans le Portefeuille — « telle que
  la voient les autres » — et sur un profil, onglet Trophées) : **son symbole** « $TICKER » (`psTicker` : le pseudo en capitales,
  sans accent, six caractères ; « MNT » à défaut) et MINOTOR, sa bannière, sa photo dans son cadre et le sceau, son pseudo, sa ligue
  et son niveau, son titre ; **son cours** (les points de la saison, « pts »), **sa variation du jour** (`psVarTxt` : « +120 · +10 % »,
  capsule verte quand il monte ; « Inchangé ») et **sa courbe des 30 jours** (`psSparkSVG`, de `h`), la barre vers le niveau
  suivant ; quatre chiffres (payouts certifiés, challenges validés, bilans tenus, séances vérifiées — jamais un montant), sa
  citation ; « Partager ma carte » et la télécharger : une image 1 080 × 1 350 en canvas (`psCarteImage` : le symbole en haut à
  droite, « LIGUE X · NIVEAU n », le cours en grand et sa capsule, la courbe, la barre à la couleur de la ligue ; `psCvEmbleme`,
  `psCvMotif`).
- **La page** (`pass.js`, la rubrique `pass` — `soc.onglet`, `psRendre(h)` — ; préfixe `ps`, état `PSU`) :
  - **la sixième rubrique** de la Communauté (Le Fil · Explorer · **Le Pass** · Classement · Comparer · Mon profil), sa pastille
    rouge des badges dit les récompenses à réclamer (`psTabBadge`) ; dans la barre de la Communauté en plein écran, **la capsule du
    Pass** (`#cmx-b-pass`, `psChipMaj` : le niveau dans son anneau, les ticks, le point rouge ; cachée à 900 px et moins) ;
  - **le bandeau des cotes** en tête (`psTapeHTML`, `psTapeL`) : les traders cotés cette saison et toi, du plus haut cours au plus
    bas (24 au plus) — un losange, « $TICKER », le cours, la variation du jour (`em.hausse` en vert, `em.egal`) ; il défile sans fin
    (le ruban doublé, la copie `aria-hidden` et hors du Tab ; `calc(var(--n)·4,5 s)`), s'arrête au survol et au focus, ne bouge pas
    en mouvement réduit ; chaque cote se lit au lecteur d'écran (« QuantKid : 25 200 points, plus 310 aujourd'hui ») et ouvre le
    profil (`psTapeVoir` → `sfProfil`) ;
  - **le pupitre** (`psHeroHTML`) : ta carte cotée, **ton niveau dans son emblème**, la ligue et la suivante, les points de la
    saison vers le niveau suivant, quatre chiffres (aujourd'hui, cette semaine — ta place de la semaine, un clic : le classement de
    la semaine —, constance, ticks) et **« Tout réclamer »** (la seule action principale, `psToutClic`, `psToutReclamer`) ;
  - **sept onglets** (sélecteur segmenté, ← → Début Fin, le focus reste) : **Saison** (la piste qui défile, puis « D'où viennent
    tes points »), **Défis**, **Lots** (les ouvrir, les acheter), **Bourse**, **Portefeuille** (par type, ta carte), **Succès**,
    **Historique** (« Ta courbe de saison » — `psSaisonCourbeHTML` : quatre chiffres clés, le cumul en ligne à la couleur de la
    ligue et les points de chaque jour en barres grises, le plus fort éclairé, `role=img` « Ta saison : N points en J jours
    actifs… » —, « Tes points, jour par jour », « Tes mouvements » : `tx`, 60 au plus, `psTxLib`) ;
  - un message (`psToast`) dit ce qui arrive ; les chiffres comptent à l'arrivée ; rien ne bouge en mouvement réduit ; **pas de
    confettis** ni de son ; rien de natif, aucun `title`.
  - **Les SVG du Pass** (`.ps-co`, `.ps-dr-ic`, `.ps-sp`, `.ps-cb`, `.ps-crb-g`) échappent au trait hérité de la Communauté
    (`.cm svg{stroke:currentColor}`) : `stroke:none!important` ; sans lui, leurs formes pleines prennent un liseré blanc.
- **Monter de niveau** (`psVerifierNiveau`, seulement après l'arrivée : le premier calcul ne notifie rien) : une notification dans la
  cloche et sa bulle (`t:'pass'` : « Niveau 11 · Tu passes au niveau 11 de la saison L'Ouverture (ligue Small cap). Tes récompenses
  t'attendent dans le Pass. ») ; un clic ouvre le Pass (`notifAller('pass')`).
- **Le Classement de la saison, aux points** : le classement par défaut, son podium sur les bannières, ses ligues, ses records — voir
  « Le Classement ».
- **Les données** : `users/{uid}.pass` = `{v, j:{jour:{source:n}}, jk:{iso, k}, tot:{source:n}, dr, inv:{objet:1}, eq:{c, b, t, q, k},
  co:{lot:n}, rec:{saison:{a:[niveaux], b:[niveaux]}}, def:{j, s, m, pp}, suc:{succès:palier}, f, ab, tx, vu:{s, n, g}, hist}`,
  écrit seul (`jdSauverChamps`, 1,2 s après le dernier geste ; les jours d'avant la saison s'élaguent, `psElaguer`) ;
  **`public/{uid}.pass`** (`psPublic` ; `updateDoc` du seul champ, 15 s après le dernier changement, pas pour un profil privé ;
  `socPublier` le joint aussi au profil publié) = `{s (la saison), n (le niveau), g (les points), l (la ligue), w:{k (lundi), g},
  m:{k (mois), g}, d:{k (jour), g}, f (bilans tenus), eq (ce qui est porté), dm:{k, v, q} (le défi du mois), h (les points de ses
  30 derniers jours, `psHist30`), hk (le jour où `h` a été publié)}`, lu par `psDe(uid)` / `psLirePublic` (une autre saison :
  niveau 0 ; ce qui est porté reste ; `h` décalé des jours passés depuis `hk`, des zéros devant). **Aucune règle Firestore à
  publier pour le Pass** (celle de `public/{uid}` ne limite pas ses champs).
- **Le mode clair** : la carte de trader, les bannières (le profil, le podium), l'emblème d'une ligue, l'aperçu d'un habillage de
  certificat et l'exécution d'un lot gardent leurs couleurs (`clair.css`).
- **À valider avec l'utilisateur** (29 octobre 2026) : les noms du marché (les saisons, les ligues par capitalisation, les notations
  BB → AAA et le Cygne noir, les ticks, les lots aux tailles de contrat, les objets, les succès) ; « points » à la place de la
  Gloire ; la cote (±25 % de la notation, le prix acheteur à 40 %, l'opportunité à −20 %) ; le bandeau des cotes ; la voie financée
  ouverte par la constance (60 % de bilans) ; la carte en fiche de cotation. Valeurs de départ toujours à valider : la saison de
  quatre mois puis trois ; la courbe des niveaux (120 + 8k) et les seuils des ligues ; les points et plafonds de chaque source ; les
  prix des lots et leurs chances, les prix des notations ; les récompenses des défis et des succès ; le Classement ouvert sur les
  points.
- Tests : `pass.mjs` (1440 900, 390 844 ; `passdemo.mjs` : un mois d'octobre de trader et le Pass des autres traders, leurs 30
  jours `h` compris — la saison et le niveau recalculés à part, le bandeau des cotes, la carte cotée, la piste et ses deux voies au
  clavier, réclamer et « Tout réclamer » — les succès sans points, les points des défis attendus lus dans les défis faits (ceux de
  la semaine changent chaque lundi) —, les lots — l'ordre qui s'exécute, Tab gardé, Échap, acheter —, la Bourse — la cote stable et
  bornée sur 90 jours, l'opportunité à 80 %, l'indice —, le portefeuille — sa valeur, porter un cadre (dans le Fil et dans le Pass
  publié), vendre au prix acheteur —, les défis, l'historique et sa courbe, la notification du niveau, la carte en image, le
  Classement de la saison — le podium, les ligues, les records, Ta place, le clavier —, le profil d'un autre, le mouvement réduit ;
  rien de natif, aucun `title`, rien ne déborde ; `JD_CLAIR=1` : en clair).

### Taguer un trader : @Pseudo (`outils/communaute/mentions.js`, `mentions.css`, préfixe `cmn`, état `CMN`)

- **En écrivant** — le compositeur du Fil (`#sf-ta`), un commentaire (`.cm-ajout input`), le mot d'un repartage (`#cm-rp-t`),
  `CMN_CHAMPS` — **« @ » ouvre la liste des traders** (`#cmn-pop`, `role=listbox`, le verre épais d'Apple, posée sous le curseur : un
  miroir du champ dit où il est, `cmnPlacer`) : ceux que tu suis d'abord, puis ceux dont le pseudo commence par ce que tu tapes ;
  leur photo dans son cadre, leur niveau ; ↑ ↓, Entrée ou Tab pour choisir, Échap pour fermer ; au doigt, un toucher (le champ garde
  la main, 48 px par ligne).
- **Dans un texte** (une publication, un commentaire), « @Pseudo » devient un lien vers son profil (`.cm-men`, `role=link`, Entrée).
- **Le trader tagué est prévenu** : la publication et le commentaire portent `men` (leurs identifiants, dix au plus, `cmnUids` ; pas
  soi-même) ; un mot part dans **`mentions/{id}`** (`cmnNotifier` : `{de, a, pid, cid, t ('post' | 'com'), ps, ex (140 caractères),
  cree}`) ; la cloche le relève (`cmnRelever`, à chaque `notifRafraichir`) : « X t'a mentionné » (dans une publication ou un
  commentaire), sa bulle, et l'Activité de la Communauté ; un clic ouvre la publication en grand, le commentaire allumé
  (`cmnVoirCom`, `.cmn-vise`). **Sans la règle « mentions »** (refus `permission-denied` : `CMN.ko = 'regle'`), une publication qui te
  tague se voit quand même (la cloche lit `men` dans les publications qu'elle relève) ; un commentaire, seulement avec la règle.
  Taguer rapporte un peu de Gloire (`tag`).
- Test : `mentions.mjs` (1440 900, 390 844 : la liste — combobox, au clavier, à la souris, Tab, Échap, un pseudo inconnu —, le lien
  vers le profil, `men` et `mentions/` d'une publication et d'un commentaire, la cloche et sa bulle, relire sans doubler, l'Activité,
  un clic qui ouvre la publication, sans la règle ; au téléphone, la liste sur toute la largeur).

### Règle Firestore des mentions (à publier dans la console, 23 octobre 2026)

Sans elle, taguer marche toujours dans une publication (la cloche lit `men`) ; un commentaire qui tague ne prévient personne. Elle
est dans `outils/tests/regles/firestore.rules` (le fichier complet de la console, à copier tel quel) et passée dans l'émulateur de
Google par `complet.mjs` (96 scénarios à l'époque, 131 depuis la règle de la suspension d'un membre).

```
match /mentions/{id} {
  allow create: if connecte() && request.resource.data.de == request.auth.uid
    && request.resource.data.a is string && request.resource.data.a != request.auth.uid
    && request.resource.data.keys().hasOnly(['de','a','pid','cid','t','ps','ex','cree'])
    && request.resource.data.get('ex', '') is string && request.resource.data.get('ex', '').size() <= 200;
  allow read, delete: if connecte() && (resource.data.a == request.auth.uid || resource.data.de == request.auth.uid);
  allow update: if false;
}
```
