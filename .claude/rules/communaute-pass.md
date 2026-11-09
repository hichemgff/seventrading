---
paths:
  - "outils/communaute/{pass,pass-donnees,pass-cosmetiques,pass-3d,pass-marche,pass-carte,pass-cles,mentions}.*"
  - "outils/tests/pass.mjs"
  - "outils/tests/passdemo.mjs"
  - "outils/tests/passmarche.mjs"
  - "outils/tests/passcles.mjs"
  - "outils/tests/mentions.mjs"
---
# Le Pass de la Communauté et taguer un trader

**Le Pass s'appelle « Minotor Pass » depuis le 7 novembre 2026** (`#communaute/minotor-pass`, l'ancienne adresse y mène) : voir la
partie 5 (`communaute-pass-5`), qui ajoute le tableau des tâches, le Codex, l'Oracle de Delphes, « Ce jour dans l'histoire des
marchés », les quêtes et le boss de la semaine. Les identifiants (`ps*`, `pass`) n'ont pas changé.

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Le Pass de la Communauté : la gamification (`outils/communaute/pass-donnees.js`, `pass-cosmetiques.js`, `pass.js`, `pass.css`)

Demande de l'utilisateur, 23 octobre 2026 (cinq captures du Prop Pass de Lucid à l'appui) : « pour la partie classement de
communauté tu peux faire beaucoup mieux, calque-toi sur Lucid en gardant notre design ; donne la possibilité de taguer des
utilisateurs, que ce soit dans les posts ou dans les commentaires ; et surtout, ce que je veux, c'est vraiment gamifier l'espace
communauté comme l'a fait Lucid avec Prop Pass… l'espace communauté ultime, à mi-chemin entre Instagram, Strava et Lucid en termes
de gamification ; n'enlève rien de ce qu'il y a actuellement, mais améliore, innove ». Déployé directement ; rien n'est retiré.

**Mythologie × trading × futur** (30 octobre 2026). Le 29 octobre, à la demande « adapte ça au trading », le Pass était passé à
un univers tout trading **et à un nouveau design** (bandeau des cotes, carte en fiche de cotation, Bourse en lignes de cotation,
lots en tickets d'ordre, courbe de saison). L'utilisateur l'a refusé le lendemain : « repasse à avant en terme de design… avec les
coffres et tout, c'était mieux ; je parlais des intitulés à changer, pas le design ; je veux un mélange de mythologie et de
trading… un mélange futuriste, mythologie et trading ». **Le design du 23 octobre est revenu tel quel** (les sources d'avant le
commit du 29) ; **seuls les intitulés ont changé** — **changer des intitulés ne change jamais le design**. Le récit : l'an 3000, la
Bourse est un labyrinthe quantique, les dieux de l'Olympe y tradent, le Minotaure en est le taureau. **Les identifiants ne
changent pas** (`g`, `dr`, `co`, les ligues `bronze` → `minotaure`, les raretés `commun` → `mythique`, les objets, les onglets
`coffres`, `agora`, `collection`, `activite`, l'état `ariane`) :
- **l'alpha (α)** remplace la Gloire (« +40 alpha », « Ton vrai alpha, c'est ta discipline ») ; **les deltas (Δ)** remplacent les
  drachmes (la pièce d'or frappée d'un Δ était déjà dessinée : la drachme et le delta des options et de l'order flow) ;
- **les saisons** : S1 « Le Labyrinthe quantique » (le mot géant reste « Labyrinthe »), S2 « Opération Toison d'or », S3
  « L'Odyssée orbitale », S4 « Olympe Exchange », puis Les Douze Travaux, Argo Prime, L'Oracle de Delphes, Cnossos 3000 ;
- **les ligues** : Bronze, Argent, Or (des métaux cotés), **Orichalque** (le métal de l'Atlantide), **Adamant** (celui des
  Titans), Minotaure ; **les raretés** : Mortel, Héroïque, Titan, Olympien, Divin, Primordial ;
- **les coffres** : d'Hermès (le commerce), de Ploutos (la richesse), de Midas (l'or), du Minotaure ; **les onglets** : Saison ·
  Défis · Coffres · **Néo-Agora** (« le marché des dieux ») · **Trésor** (la collection) · Succès · **Grand Livre** (l'activité) ;
- **les objets** : cadres (Verre holographique, Ardoise d'hoplite, Nyx — session de nuit, Acier d'Héphaïstos, Marbre du parquet,
  Taureau de bronze, Égée liquide, Méandre de néon, Fil d'or optique, Éos — pré-ouverture, Pourpre de Tyr, Obsidienne dark pool,
  Labyrinthe quantique, Lingot de Mycènes, Cyber-Minotaure, Olympe Exchange) ; bannières (Nuit sur le Nasdaq, Ardoise du desk,
  Crète 3000, Marbre du parquet, Pré-marché sur l'Égée, Égée de liquidité, Les bougies de Delphes, Labyrinthe du carnet, Méandre
  de néon, Éos — l'ouverture, Comptoir de Tyr, Feuille d'or de Midas, Minotaure haussier, Olympe orbital) ; titres (Apprenti du
  Labyrinthe, Hoplite du carnet, Scalpeur d'Éos, Sentinelle des annonces, Stoïque, Argonaute du Nasdaq, Gardien du fil, Stratège
  quant, Patience d'Ulysse, Main d'Héphaïstos, Oracle de l'order flow, Thésée — tueur de drawdown, Maître du Labyrinthe, Héros de
  la Néo-Agora, Minotaure de Wall Street) ; citations (« Icare n'avait pas de stop. », « Ulysse a attendu dix ans. J'attends mon
  setup. », « Chronos travaille pour le discipliné. », « Le marché se moque de l'ego des dieux. », « Chaque labyrinthe a une
  sortie : mon plan. »…) ; habillages (Labyrinthe vert gardé, Taureau de bronze, Marbre du parquet, Égée liquide, Obsidienne dark
  pool, Pourpre de Tyr, Cyber-Minotaure) ;
- **les succès** : Le fil d'Ariane, L'Égide, L'Oracle quant, Les tablettes de Cnossos, L'œil d'Argus, Le toucher de Midas, Les
  Travaux d'Héraclès, La voix d'Hermès, Le Symposium, Le Colosse de Rhodes, Mentor, Pénélope, L'Argonaute, Le trésor de Crésus ;
- **le Grand Livre** traduit les mouvements déjà écrits (`psTxLib`, `PS_TX_ANCIENS`, `PS_TX_SUC` : les objets et les coffres par
  leur identifiant ; les anciens noms des coffres, des succès et des voies — ceux du mythe d'avant et ceux du marché d'un jour,
  « Lot micro », « Bourse », « voie financée », « Payday »… — deviennent ceux d'aujourd'hui) ;
- **le Classement** : « Classement de l'alpha », « +3 431 alpha pour passer devant Eyniss », la colonne « Alpha », « Le plus grand
  alpha de la saison ».
Les puces ci-dessous décrivent le Pass du 23 octobre avec ses noms d'origine (Gloire = alpha, drachmes = deltas, coffre de bronze =
d'Hermès, d'argent = de Ploutos, d'or = de Midas, Agora = Néo-Agora, collection = trésor, activité = Grand Livre ; Platine =
Orichalque, Diamant = Adamant ; Commun → Primordial comme ci-dessus).
- **La saison** (`PS_SAISONS`, au fil du mythe ; `psSaison`) : S1 « Le Labyrinthe » du 1er octobre au 31 janvier 2027 (ce que les
  données disent d'octobre compte déjà), S2 « La Toison d'or » (février → avril 2027), S3 « L'Odyssée », S4 « L'Olympe » ; ensuite,
  une saison tous les trois mois. **La Gloire de la saison** fait **le niveau** (1 à 100 ; `psSeuil(n) = 120(n−1) + 4(n−1)n` : passer
  du niveau k au suivant coûte 120 + 8k de Gloire ; `psNiveau`) et **la ligue** (`PS_LIGUES` : Bronze dès le niveau 1, Argent 10,
  Or 25, Platine 45, Diamant 65, Minotaure 85 ; chacune sa couleur et son emblème `.ps-em`, un hexagone frappé).
- **La Gloire récompense les habitudes, jamais la prise de risque** : rien ne demande de trader, de gagner ni de prendre plus de
  positions, jamais un montant. Ses sources (`PS_SRC`, chacune son plafond par jour) :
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
  du trader** (des drachmes, un coffre de bronze tous les quatre niveaux, d'argent tous les cinq, un objet de la saison aux niveaux
  10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90 et 100) **et sur la voie d'Ariane**, plus riche (des coffres d'or et du Minotaure, des
  objets), qui demande des bilans de Discipline dans la saison : `psFilRequis(n) = ⌈0,6 n⌉` — **le fil d'Ariane** (choix de
  l'utilisateur d'avant : la Discipline est le fil d'Ariane). Une case : verrouillée, Ariane (il manque des bilans), prête, réclamée
  (`psCase`) ; **les grandes récompenses** de la saison en tête (`psGrandesHTML`).
- **Les drachmes**, la monnaie du Pass (200 au départ, avec un coffre de bronze et cinq objets de départ, `PS_DEPART`) : elles
  viennent des récompenses et achètent des coffres et des objets de l'Agora ; **un objet déjà possédé rend 40 % de son prix**
  (`psRemb` ; un doublon de coffre, une vente).
- **Les défis** (`psDefis`, tirés du jour par une graine : les mêmes pour tous) : **trois du jour** (une habitude — l'équation, le
  bilan, une journée parfaite — et deux gestes de la Communauté ; 40 Gloire et 60 drachmes chacun, un coffre de bronze pour les trois,
  `PS_DEF_R`), **trois de la semaine** (150 Gloire, 200 drachmes ; un coffre d'argent pour les trois), **le défi du mois** (400
  Gloire, 600 drachmes et un coffre d'or ; son anneau, et les traders qui l'ont fini, lus dans `public.pass.dm`,
  `psDefiMoisParticipants`) et **les premiers pas** (`PS_PP`, treize, une fois : le pseudo, la photo, une première publication,
  suivre trois traders, commenter, liker cinq publications, taguer, le premier bilan, la première équation, certifier un payout,
  relier Tradovate, ouvrir un coffre, porter un cadre — des drachmes). Jamais un défi qui demande de trader.
- **Les succès** (`PS_SUC`, 14 échelles de cinq paliers I → V, sur toute l'histoire : Le fil d'Ariane, Main de fer, L'oracle, La
  tablette, Vérifié, La toison d'or, Thésée, La plume, L'agora, Le meneur, Le mentor, Le fidèle, Chasseur de trésors, Le
  collectionneur) : **des drachmes et des coffres** (`PS_SUC_R` : 100, 250, 600, 1 500, 4 000 drachmes ; un coffre d'argent au
  palier III, d'or au IV, du Minotaure au V) — **jamais de Gloire**, qui reste celle de la saison (un trader d'expérience ne prend
  pas la tête de la saison le premier jour ; corrigé pendant les essais : « Tout réclamer » le faisait passer du niveau 11 au 19).
- **Les coffres** (`PS_COFFRES`, leurs chances dites sur la page) : bronze 300 drachmes (commun 70 %, peu commun 25, rare 5), argent
  800, or 2 000, Minotaure 5 000 (rare 40, épique 40, légendaire 18, mythique 2) ; le tirage par `crypto.getRandomValues`. **Ouvrir
  un coffre** (`psOuvrirClic` → `#ps-ouv.ps-ouv`, dialogue modal, la page figée, le focus gardé, Échap ; le message de l'écran
  s'efface pendant l'ouverture) : le coffre s'ouvre, l'objet monte sur la lueur de sa rareté, « Nouveau dans ta collection » ou
  « Doublon : +N drachmes » ; un lecteur d'écran l'entend.
- **L'Agora** (`psAgora`) : la vitrine du jour, la même pour tous, qui change à minuit (heure de Paris) — un objet à la une à −20 %
  (rare ou plus), six autres ; jamais un objet de la saison (`excl`) ni un mythique ; acheter (`psAcheter`).
- **La collection** (`pass-cosmetiques.js`, `PS_OBJ`, six raretés `PS_RARE` : Commun, Peu commun, Rare, Épique, Légendaire,
  Mythique ; `excl` = seulement sur la piste, `depart` = donné au départ) :
  - **les cadres**, autour de la photo partout où elle paraît (le Fil, les commentaires, le profil, le Classement, Explorer, la
    liste des @ : `cmAv` et `sfAvatar` enveloppés, `psCadrer`) ;
  - **les bannières** : le fond de la carte de trader, de l'en-tête du profil (`.cm-ig-h.ps-ban`) et de la carte du podium ;
  - **les titres** (sous le pseudo : le profil, le Classement, la carte) et **les citations** (le profil, la carte) ;
  - **les habillages de certificat** (`PS_SKIN`, `vcTon` enveloppé) : la matière des certificats de payout et de challenge validé
    que le trader dessine — le labyrinthe, la lentille, la lueur ; **le montant reste vert, le record reste en or** ;
  - porter, retirer (`psEquiper`, `psRetirer`), vendre (`psVendre`, `jdConfirmer` ; 40 % du prix ; ni un objet de départ ni un objet
    porté) ; **le sceau du niveau** (`psSceauHTML` : une capsule grise, le point à la couleur de la ligue, le niveau) suit le pseudo
    dans le Fil et les commentaires (`cmNomLien` enveloppé), le profil et le classement complet.
- **La carte de trader** (`psCarteHTML`, `psCarteDe` ; en tête du Pass, dans la Collection — « telle que la voient les autres » — et
  sur un profil, onglet Trophées) : sa bannière, sa photo dans son cadre et le sceau, son pseudo, sa ligue et son niveau, son titre,
  la Gloire de la saison et la barre vers le niveau suivant, quatre chiffres (payouts certifiés, challenges validés, fils d'Ariane,
  séances vérifiées — jamais un montant), sa citation ; « Partager ma carte » et la télécharger : une image 1 080 × 1 350 dessinée en
  canvas (`psCvEmbleme`, `psCvMotif`).
- **La page** (`pass.js`, la rubrique `pass` — `soc.onglet`, `psRendre(h)` — ; préfixe `ps`, état `PSU`) :
  - **la sixième rubrique** de la Communauté (Le Fil · Explorer · **Le Pass** · Classement · Comparer · Mon profil), sa pastille
    rouge des badges dit les récompenses à réclamer (`psTabBadge`) ; dans la barre de la Communauté en plein écran, **la capsule du
    Pass** (`#cmx-b-pass`, `psChipMaj` : le niveau dans son anneau, les drachmes, le point rouge ; cachée à 900 px et moins, où la
    rubrique est dans la barre d'onglets du bas) ;
  - **le pupitre** (`psHeroHTML` ; le mot géant de la saison, « Labyrinthe ») : ta carte de trader, **ton niveau dans son emblème**,
    la ligue et la suivante, la Gloire de la saison vers le niveau suivant, quatre chiffres (aujourd'hui, cette semaine — ta place
    de la semaine, un clic : le classement de la semaine —, fils d'Ariane, drachmes) et **« Tout réclamer »** (la seule action
    principale, `psToutClic`, `psToutReclamer` : la piste, les défis, les succès, d'un geste, et ce qui est arrivé) ;
  - **sept onglets** — **huit depuis le 31 octobre 2026** (« Ma carte », et bien plus : la suite de cette note, parties 2 à 4) —
    (sélecteur segmenté, ← → Début Fin, le focus reste) : **Saison** (la piste qui défile — ‹ ›, flèches, Début /
    Fin —, puis d'où vient la Gloire), **Défis**, **Coffres** (les ouvrir, les acheter), **Agora**, **Collection** (par type, ta carte),
    **Succès**, **Activité** (la Gloire jour par jour depuis le début de la saison, tes mouvements : `tx`, 60 au plus) ;
  - un message (`psToast`) dit ce qui arrive ; les chiffres comptent à l'arrivée ; rien ne bouge en mouvement réduit ; **pas de
    confettis** ni de son ; rien de natif, aucun `title`.
- **L'ouverture d'un coffre en 3D** (`outils/communaute/pass-3d.js`, préfixe `ps3`, état `PS3` ; 30 octobre 2026, demande de
  l'utilisateur : « l'animation de l'ouverture des coffres, fais-moi une vraie animation 3D de qualité, quelque chose avec un vrai
  effet wow ») — **refaite le 8 novembre 2026 en motion design, d'après le storyboard validé par l'utilisateur : note
  `communaute-pass-ouverture`** (le faisceau, le socle gravé du labyrinthe, les ondes, Hélios, les stèles, le nom, la rareté, la sphère,
  la carte sur son champ ; la relique, les rayons et le cercle des runes ci-dessous sont retirés — ce qui suit est l'historique) : une scène three.js r128 (chargée à la demande par `m3Charger` d'`index.html`, comme le monde, puis
  `RoundedBoxGeometry` et `RoomEnvironment` ; `ps3Prechauffer`, appelé par l'onglet des coffres) **derrière la fenêtre**
  `#ps-ouv` (le canevas `.ps3-cv`, `aria-hidden`, plein écran, opaque, noir).
  - **Le coffre en volume** (`ps3Scene`, `PS3_COF`) : le corps (bois sombre ou obsidienne), les ferrures, la serrure, le couvercle
    bombé qui pivote à l'arrière, le dessous du couvercle ; Hermès en bronze, Ploutos en argent, Midas en or, le Minotaure en
    obsidienne avec deux cornes d'ivoire effilées (`TubeGeometry` resserrée) ; des filets lumineux sur les ferrures et la serrure.
    Le sol noir, une ombre de contact douce, **le cercle des runes** (`ps3Runes` : la grecque, l'alphabet grec, un cadran) qui
    s'allume et tourne, la lumière clé, un contre-jour à la couleur de la rareté.
  - **Le minutage** (`ps3Image`, en secondes) : la chute et l'impact (0,55 ; le coffre se tasse, la poussière s'écarte, la caméra
    tremble) ; **l'attente** (de 0,95 s pour Mortel à 2 s pour Primordial, `PS3_R`) — le coffre tremble de plus en plus, la
    lumière fuit par la fente et ses filets s'allument, **un palier de couleur par battement** (Mortel, puis Héroïque, Titan… jusqu'à
    la rareté tirée), le couvercle se soulève à chaque battement, la poussière de lumière tourne vers la fente, la caméra
    s'approche ; **l'ouverture** — le couvercle saute (un ressort amorti), le dedans s'allume, la colonne de lumière et son cœur
    montent (des `ShaderMaterial` additifs qui ruissellent), deux ondes courent au sol, l'éclat (bloom, exposition), la lumière
    jaillit puis monte en continu dans la colonne ; Épique et au-dessus, des rayons qui tournent ; la caméra tourne doucement
    (plus pour les grandes raretés) ; **la relique** (un cristal à facettes de la couleur de la rareté) sort, monte en tournant
    jusqu'au centre de la carte HTML (rayon de la caméra et plan du coffre, `ps3Cadrer`) et éclate ; **la carte de l'objet** (le
    HTML d'avant, sans son dos) paraît à cet instant (`--p3-rev`), le texte et les boutons après (`--p3-txt`), le focus ensuite.
    Un doublon : seize pièces Δ jaillissent, tournent et rebondissent au sol.
  - **Le cadrage** : le coffre se pose au pied de la scène HTML (`setViewOffset` vers le point `.ps-ouv-sc` − 122 px), sa largeur
    suit l'écran (250 px au plus ; 62 % de la scène sous 600 px) ; recadré quand la fenêtre change de taille.
  - **Le rendu** : ACES, `RoomEnvironment` en PMREM pour les métaux, le post-traitement en demi-flottants (`HalfFloatType` : en
    8 bits, la lueur faisait des marches), `UnrealBloomPass`, puis une passe de sortie maison (sRGB et un tramage d'un 255e). Un seul
    rendu pour toutes les ouvertures ; chaque scène est jetée à la fermeture (`ps3Arreter`).
  - **Les gestes** : un clic (ou Entrée, Espace) pendant la scène passe au résultat (`ps3Passer` → `p3d-vite` : la carte en
    0,6 s) ; un clic sur le fond ne ferme pas la fenêtre avant que le texte soit posé ; Échap ferme et arrête tout ; « Ouvrir un
    autre » relance. **Sans WebGL, sans three (hors ligne, `PS3.ko`) ou en mouvement réduit : l'ouverture d'avant, en CSS** ; three
    qui se charge encore à la première ouverture : la fenêtre attend 1,2 s au plus (`p3d-att`). Ni confettis, ni son.
  - Le temps figé pour les captures : `PS3.tFixe = t` rejoue la scène de 0 à `t` par pas de 1/60 s.
  - **À valider avec l'utilisateur** : les durées (l'attente selon la rareté), les paliers de couleur pendant l'attente (un indice
    de ce qui sort), la relique de cristal, les rayons et la caméra qui tourne pour Épique et au-dessus, les pièces Δ d'un doublon,
    le cercle des runes.
- **Monter de niveau** (`psVerifierNiveau`, seulement après l'arrivée : le premier calcul ne notifie rien) : une notification dans la
  cloche et sa bulle (`t:'pass'` : « Niveau 11 · Tu passes au niveau 11 de la saison Le Labyrinthe (ligue Argent). Tes récompenses
  t'attendent dans le Pass. ») ; un clic ouvre le Pass (`notifAller('pass')`).
- **Le Classement de la Gloire** : le classement par défaut, son podium sur les bannières, ses ligues, ses records — voir « Le
  Classement ».
- **Les données** : `users/{uid}.pass` = `{v, j:{jour:{source:n}}, jk:{iso, k}, tot:{source:n}, dr, inv:{objet:1}, eq:{c, b, t, q, k},
  co:{coffre:n}, rec:{saison:{a:[niveaux], b:[niveaux]}}, def:{j, s, m, pp}, suc:{succès:palier}, f, ab, tx, vu:{s, n, g}, hist}`,
  écrit seul (`jdSauverChamps`, 1,2 s après le dernier geste ; les jours d'avant la saison s'élaguent, `psElaguer`) ;
  **`public/{uid}.pass`** (`psPublic` ; `updateDoc` du seul champ, 15 s après le dernier changement, pas pour un profil privé ;
  `socPublier` le joint aussi au profil publié) = `{s (la saison), n (le niveau), g (la Gloire), l (la ligue), w:{k (lundi), g},
  m:{k (mois), g}, d:{k (jour), g}, f (fils d'Ariane), eq (ce qui est porté), dm:{k, v, q} (le défi du mois)}`, lu par `psDe(uid)` /
  `psLirePublic` (une autre saison : niveau 0 ; ce qui est porté reste). **Aucune règle Firestore à publier pour le Pass** (celle de
  `public/{uid}` ne limite pas ses champs).
- **Le mode clair** : la carte de trader, les bannières (le profil, le podium), l'emblème d'une ligue, l'aperçu d'un habillage de
  certificat et l'ouverture d'un coffre gardent leurs couleurs (`clair.css`).
- **À valider avec l'utilisateur** (30 octobre 2026) : les noms du mélange — l'alpha et les deltas, les saisons, Orichalque et
  Adamant, les raretés (Mortel → Primordial), les coffres des dieux, Néo-Agora, Trésor, Grand Livre, les objets, les succès.
- **À valider avec l'utilisateur** (valeurs de départ) : la saison de quatre mois puis trois ; la courbe des niveaux (120 + 8k) et les
  seuils des ligues ; les points et plafonds de chaque source ; la voie d'Ariane à 60 % de bilans ; les prix des coffres et leurs
  chances, les prix des raretés, le remboursement à 40 %, la remise de l'Agora (−20 %) ; les récompenses des défis et des succès ;
  les noms au fil du mythe (saisons, objets, succès) ; le Classement ouvert sur la Gloire.
- Tests : `pass.mjs` (1440 900, 390 844 ; les points des défis attendus lus dans les défis faits — ceux de la semaine changent
  chaque lundi — ; le Grand Livre qui traduit les anciens libellés ; `passdemo.mjs` : un mois d'octobre de trader et le Pass des autres traders — la saison et le
  niveau recalculés à part, la piste et ses deux voies au clavier, réclamer et « Tout réclamer » — les succès sans Gloire —, les
  coffres — ouvrir, Tab gardé, Échap, acheter —, l'Agora, porter un cadre — dans le Fil et dans le Pass publié —, vendre, les défis,
  l'activité, la notification du niveau, la carte en image, le Classement de la Gloire — le podium, les ligues, les records, Ta place,
  le clavier —, le profil d'un autre — sa bannière, son titre, sa citation, sa carte —, le mouvement réduit ; rien de natif, aucun
  `title`, rien ne déborde ; `JD_CLAIR=1` : en clair).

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
  Taguer rapporte un peu de Gloire (`tag`). **Le relevé** (31 octobre 2026, bugs des notifications) : un à la fois (`CMN.vol` ; un
  relevé demandé pendant un autre repart après — deux relevés en même temps posaient la même mention deux fois, en deux bulles),
  les notifications relues après l'attente (un instantané d'un autre appareil a pu les remplacer), jamais deux fois le même
  identifiant ; la photo (`notifs.menInit`) attend que les publications et les mots aient été lus au serveur (ou la règle
  absente) ; les mots, seulement après une première lecture réussie (`notifs.menLu` : une lecture ratée au premier relevé faisait
  arriver d'un coup toutes les mentions du mois) ; un mot déjà retenu depuis un jour s'efface (la lecture, sans ordre, n'en prend
  que 50 : passé 50 mots gardés, une mention neuve pouvait n'être jamais lue) ; le texte cité, sans l'enveloppe d'une publication
  (`cmnTexte`, `cmnPropre`) ; sans la règle, les publications qui te taguent sont cherchées aussi hors des 80 dernières de la
  Communauté (`where('men','array-contains', moi)`, `limit(50)`), leur première lecture une photo (`notifs.menPo`) ; l'heure d'une
  mention, jamais après maintenant (`cmnTs` : l'horloge de son auteur en avance la laissait « non lue », puis, vue, rendait « lu »
  ce qui arrivait jusqu'à son heure). Test : `notifs.mjs`.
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
