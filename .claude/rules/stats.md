---
paths:
  - "outils/stats/**"
  - "outils/tests/stats2.mjs"
---
# Les statistiques

Note déplacée de CLAUDE.md le 26 octobre 2026, réécrite le 31 octobre 2026 à la fin de la refonte (cahier des charges en dix étapes,
demande de l'utilisateur : « améliorer considérablement la partie statistiques […] plus digeste, plus intuitive, plus compréhensible
[…] exceptionnelle ») : la page telle qu'elle est, thème par thème. Le détail de chaque pièce (les mots partie par partie, les deux
signes et leur geste, le filtre, le téléphone, le Swing et la Démo, la fin de la refonte et ses mesures) est dans la note `stats-2`,
mêmes chemins ; la finition qui a suivi la critique (1er novembre 2026) dans la note `stats-3` ; « Le marché » dans la note `stats-marche`.

### L'architecture (`outils/stats/stats.js`, `stats.css`, `argent.js`, `argent.css`)

- La vue `stats` a trois hôtes : **`#st2`** « Mes trades » (jamais détruit, `data-casse="non"`), `#sws` le Swing posé après lui (note
  `swing-sections`), `#stm` « Le marché » après les deux. `#st2` est dessiné par `st2Rendre` (appelé par `renderStats`) ; tout son code
  est préfixé `st2` (`sta` pour l'argent réel). Entrées : `renderStats`, `switchView('stats')` et `stEntree` (l'arrivée : cascade,
  tracés, anneaux, chiffres qui montent ; rien en mouvement réduit), `st2Planifier` après `saveUserData` (un rendu sans animation,
  défilement et focus gardés), `JD_MONDE_RENDU.stats`, `kalDepuisAccueil`, `rapCalc` / `rapPartager`, `statsMoisDispos` ; adresses
  `#statistiques` et `#statistiques/marche` (le filtre des comptes n'est pas un écran : pas d'adresse).
- **Tout se calcule une fois par rendu**, `st2Donnees(data)` → `D` : la période `D.B` (`st2Bornes`) et sa **jumelle** (les 30 jours
  d'avant, le mois d'avant à la même date… ; en « Depuis le début », tes 30 derniers jours contre les 30 d'avant : `D.tend`, `st2Base`),
  les séances `D.S` / `D.S0` / `D.Sall`, les jours `D.J` (une date, tous comptes additionnés), les trades `D.Tc` (toutes les copies :
  l'argent) et `D.T` (une décision par trade, `st2Decisions`), l'edge `D.EJ` / `D.ET` (`st2Edge` : réussite, gain et perte moyens,
  ratio, `seuil` = 100 / (1 + ratio), profit factor, espérance, recul, séries, concentration), le rapprochement `D.rap`, les constats
  `D.cts`, les firmes `D.F` (`D.Fall` depuis le début), la portée du filtre `D.P`. Pendant un rendu, `firmGroupOf` est mémorisé
  (`st2AvecCache`). La page tient 95 comptes (`empireGros`) : le « gros carnet » se redessine en moins de 200 ms.
- **`statsCalc(per)`** (code d'origine d'`index.html`, hors des blocs injectés) prend la période (`{de, a}`) et deux prédicats facultatifs,
  `per.dans(cle, compte, bloc)` et `per.ligne(r)` (le filtre) ; sans eux, rien ne change : l'Empire, `mapxAge`, `m3Analyse` et
  `m3MeteoAuto` l'appellent sans argument (toute l'histoire). **`st2Trades(data, monde)`** garde sa sortie `{Tc, T}` et sa mémoire
  `window._st2T` (l'équation du risque et `dm-stats.js` la lisent ; `saveUserData` la vide) ; ses objets ne sont jamais modifiés par la
  page. **Dédoublonnage** : un CSV importé depuis un groupe linké est copié dans chaque compte avec les mêmes `id` — une seule décision,
  jamais entre comptes indépendants (`st2DecCle`). **Heure de Paris** : `st2Paris` convertit l'heure du relevé (`data.tvFuseau`), le
  décalage lu une fois par semaine (`ST2_OFF`), jamais d'`Intl` par trade (`st2Ecart` est ce décalage : le nom est pris).
- **Les aides `st2` partagées** ne sont ni renommées ni retirées : `argent.js` en reprend une trentaine, `sw-stats.js` une quarantaine,
  `marche-page.js` `st2Mobile`, `discipline/verif.js` `st2Paris`. Une option nouvelle s'ajoute en paramètre facultatif ; avant de retirer
  une fonction, `Grep` dans `outils/` et `outils/tests/`.
- **L'état** `ST2` (`localStorage` `jd-st2`) : la période (`per`, ou un mois `AAAA-MM` ; « Un mois » aussi dans `jd-stats-mois`), les
  détails dépliés et les rangs ouverts (`det` : un rang sous son id entier, `'st2-b-nb'`), le filtre (`portee`, `porteeD`), « Voir les
  N autres comptes » (`cptTout`), l'horloge (`horl` : `'60'` par défaut), la carte entière (`carteTout`). `st2Garder` écrit **une liste
  de clés fixe** : une clé nouvelle s'ajoute aux défauts de `ST2` **et** à cette liste.
- Les phrases prennent les formes accordées de la période (`B.sur` « sur les 30 derniers jours », `B.dela`, `B.prec.aux` « aux 30 jours
  d’avant ») : jamais `B.lib` derrière une préposition ; un montant ne se coupe jamais après son signe (`st2Nw`), un pourcentage garde
  son espace insécable ; les dollars au format de l'app (`st2M` : « $1,050 », « $18.67 »), un nombre sans unité à la française
  (« 0,64 »), un coût en négatif (dépenses −$216, frais −$733).
- **Rien de natif** (ni `select`, ni `prompt` / `confirm` / `alert`, ni `title`, ni `canvas`, `input`, `textarea` dans `#view-stats`) ;
  des listes de choix maison (`role=listbox`, `.jd-cf-pop`) ; **jamais un élément interactif dans un autre** (ni terme à définition dans
  un bouton, ni `<p>` dans un `<button>`). Injecté par `python3 -I outils/comparateur/injecte.py`.

### L'ordre et les trois niveaux

**Une seule page qui défile** (choix de l'utilisateur, 25 octobre 2026 : « il faut appuyer sur des flèches pour aller à l'étape
suivante, j'aime pas du tout » — plus d'onglets ni de flèches d'une partie à l'autre : ne pas y revenir). De haut en bas, à toutes les
largeurs : l'en-tête (`header.st2-tete`), la barre collée (`div.st2-dock`), **l'essentiel** (`#st2-verdict`), **le mot du coach**
(`#st2-faire`), **la carte des séances** (`#st2-carte`), puis **Comptes, Argent réel, Edge, Horaires, Erreurs** (`ST2_RUBS`, une question
chacune). « Résultat » n'existe plus (ses chiffres sont au pupitre et dans la carte) ; Argent réel n'est jamais en Démo.
- **Niveau 1 · « Où j'en suis ? »** — l'essentiel et le coach, tout en vue. **Niveau 2 · « Mes jours, mes comptes, mon argent »** — la
  carte, tes comptes, ton argent réel, leurs lectures secondaires repliées. **Niveau 3 · « Pourquoi ? »** — edge, horaires, erreurs :
  chaque lecture garde en vue sa question et sa réponse en une ligne, sa preuve (le graphique, la liste) se déplie d'un geste.
- **Le sommaire** (`ST2_SOMM`, sept parties — six en Démo, `st2SommVu`) : à l'ordinateur, dans la rangée B de la barre (`st2NavHTML`,
  `[data-nav]`, `aria-current`) ; au téléphone, la feuille de la rangée collée. Un choix mène à sa partie (`st2Onglet` → `st2Aller` : la
  page défile jusqu'à elle sous la barre, `st2DocY`), **le pouce suit la lecture** (`st2Suivre` ; le coach compte dans « L'essentiel »,
  `st2SommDeEl` ; après un clic, le pouce reste sur la partie visée le temps du défilement doux, `ST2_NAVV`). Chaque partie dit sa
  réponse courte dans son libellé accessible (`st2RubVerdict(D, id).court`). Un réglage ne redessine que sa rubrique (`st2RubMaj`), un
  bloc que lui-même (`st2BlocMaj`) ; chaque plaque paraît au défilement (`st2Reveler`).
- **Une partie** (`st2Rub` ; `st2SecHTML` pour la plaque) : sa question en titre, son nom au-dessus, **sa réponse en une phrase**
  (`p.st2-rep`), puis des **blocs** (`st2BlocHTML`, `article.st2-bloc`) qui **commencent par leur conclusion** (`p.st2-lec`), avec leur
  pastille d'échantillon (`st2EchHTML`, `ST2_SEUIL` : « N trades · à confirmer » sous 30 trades, 20 jours ou séances ; une ligne sous son
  seuil reste grise, « trop peu (4) »), leur graphique et **le détail qui se déplie** (`st2DetHTML`, `aria-expanded`, `ST2.det`).
- **Le rang replié** (`st2BlocHTML({…, replie:true})` → `st2RangHTML`) : `article.st2-bloc.st2-repli` garde son id ; le titre est un
  bouton (`button.st2-rg-b[data-rang]`, chevron, `aria-expanded`, `aria-controls` vers `#<id>-c`) ; **à côté du bouton, jamais dedans**, le
  ⓘ (`span.st2-tt-t.st2-pq-s`, « … : explication ») et la pastille ; **la réponse** `p.st2-lec` en vue (140 caractères au plus, deux lignes
  à 390 px) ; le corps `div.st2-rg-c` (`hidden` fermé : il reste dans la page). Fermé par défaut, ouvert il le reste après un rendu ;
  `st2RangBascule(id)` (le bouton — souris, Entrée, Espace — ou un clic n'importe où sur le rang fermé), `st2RangOuvrir(id)` (« Voir la
  preuve » ouvre avant d'y descendre et d'allumer, `st2Flash`). Deux par rangée dès 1 100 px (`st2RangsHTML` → `.st2-rgs`) ; un rang
  ouvert reste dans sa colonne (`container: st2rg`). Les rangs : Ta régularité ; la règle de constance (en vue seulement si un compte en
  cours est au-dessus de sa règle ou à moins de 5 points, `st2ConstAlerte`), combien de temps tient un compte, par taille ; jour après
  jour, où va ton argent ; les jours d'annonce ; les sept lectures d'Erreurs.
- **Une lecture vide ne se dessine pas** : le bloc rend `st2Vide(V, nom, pourquoi, geste)` et la partie finit par une ligne grise
  (`st2VidesHTML` → `.st2-vides` : « Pas encore de lecture : la règle de constance (aucun gain à juger), … »), un geste y reste
  (« Régler mes horaires », « Ouvrir la Discipline »). Une période vide (`st2VideRub`, `st2SansTradesHTML`) et la page vierge
  (`#st2-vierge`, avec « Mes trades · Le marché » : le marché se lit sans un trade) gardent leurs explications.
- **La forme simplifiée** (choix de l'utilisateur, 16 octobre 2026 : « maintenant tu vas faire la même chose pour statistiques ») :
  en vue, les chiffres, les états, les graphiques, la réponse de chaque partie, une conclusion courte par bloc et les actions ; **ce qui
  explique reste dans sa bulle** et dans `.st2-sr` (lu par un lecteur d'écran) — la phrase du verdict, la lecture d'un chiffre clé
  (`st2Cel(…, cache)`, `.st2-tt-l`), d'où vient le geste du coach, la preuve d'une erreur, les deux moyennes qu'une conclusion compare
  (`o.lecX` : dans la bulle du titre du bloc ; `o.lecSr` : ce qui redit les chiffres d'à côté, pour un lecteur d'écran seulement). **Ne
  pas remettre ces phrases en vue.** Deux ajouts seulement : sous un chiffre clé, une étiquette de 32 caractères au plus ; et un signe
  visible sur chaque bulle.

### Partie par partie

- **L'en-tête et la barre** (`st2BarreHTML(D, mob)`) : à l'ordinateur, `header.st2-tete.st2-tete-d` (le titre, « Mes trades · Le marché »,
  « Réel · Démo ») et un dock de deux rangées (`.st2-dk2`, 104 px) : rangée A (`.st2-dk-a`) le bouton des comptes, la période (30 jours ·
  Ce mois · 3 mois · Cette année · Depuis le début) et « Un mois » (`.st2-pop`, une case par mois, son net) ; rangée B le sommaire. Au
  téléphone, une seule rangée collée qui s'efface en lisant (`stats-2`, « Le téléphone »). Collé (`#st2.st2-colle`), un voile opaque masque
  ce qui défile derrière ; `st2DockBas` donne son bas.
- **L'essentiel** (`#st2-verdict.st2-salle`, le pupitre ; `st2VerdictHTML`, `st2KsHTML`) : « P&L de trading · 30 derniers jours », le P&L
  de tes séances (`.st2-net`), son écart et sa valeur d'avant (« ▼ −$2,309 face aux 30 jours d'avant (−$401) »), le titre du verdict et
  **« Dans ta poche »** (`button.st2-poche[data-aller="st2-argent"]`, ni en Démo ni sans payout ni dépense) côte à côte, la couverture
  (« 20 jours tradés · 58 séances sur 5 comptes · 291 trades relevés sur 57 séances (44 avant) · comptes linkés » ; sa bulle :
  « Recalculé à chaque saisie · heures de Paris »), **le mot géant** (`.st2-s-mot.bas`, le seul de la page, caché au téléphone), la
  courbe cumulée (la jumelle en tirets, le viseur, **la plus grosse baisse marquée**) et le code-barres des jours ; dessous **quatre
  chiffres clés** : « Un trade en moyenne » (« Un jour en moyenne » sans relevé), « Profit factor », « Trades gagnants » (« Jours
  verts »), « Plus grosse baisse », chacun avec son étiquette, son écart et sa valeur d'avant (sans écart net, celui de la tuile 1 est
  gris, « · pas encore net » ; une baisse partie du 1er jour : « depuis le 1er jour, sans rebond » — note `stats-3`).
- **Le mot du coach** (`#st2-faire`, `st2FaireHTML` ← `st2Coach`) : « À faire » et **la seule action dorée**, « Ajouter à ma
  Discipline », pour une erreur qui passe `st2Tient` (le chiffre, sa pastille « Solide · 79 trades ») ; « À garder » seulement avec une
  force qui passe. Sinon, sans action dorée : ta façon de trader perd nettement (« Voir ton edge ») ; une habitude à surveiller ; aucun
  relevé ; un historique court (« Tes habitudes se liront à 30 trades » et sa piste) ; rien ne se détache. Plus de pastille « Règle : … »
  ni de constat « concentration » ; la revanche se juge aussi face aux trades pris après un gain (note `stats-3`).
- **La carte des séances** (`#st2-carte`, `st2CarteSecHTML`, `st2CarteDonnees` mémorisée dans `D._cd` ; revenue à la demande de
  l'utilisateur : « la meilleure chose des statistiques » — elle garde son nom) : sa réponse (la meilleure et la pire semaine) ; ses
  chiffres (Jours verts, Jour moyen, Meilleur jour, Pire jour) ; une ligne par semaine, une case par jour de bourse (le week-end s'il a une
  séance), son net en couleur pleine — quatre paliers de vert, quatre de rouge (les quartiles des jours non nuls), l'orange d'un jour à
  $0, une case grise sans séance —, un point aux jours de jalon ; au bout de chaque ligne, le total de la semaine, **un bouton**
  (`button.st2-hsem[data-sem]` : il la montre dans Ta semaine) ; « Par jour de la semaine » ; la légende et ses bornes ; un clic sur
  une case (ou Entrée) ouvre le jour dans le calendrier (`data-kal`), les flèches vont de case en case (`st2CarteTouche`, `role=grid`) ;
  au-delà de 30 semaines, les 26 dernières (`ST2.carteTout`). **Ta semaine** (`#st2-semaine`, `st2SemaineBloc`) suit la période et pose
  `rapSem` (« Partager » publie la semaine montrée, seulement avec « Tous tes comptes », ni en Démo ; ‹ › parcourent les semaines qui ont
  une séance) ; **Ta régularité** (`st2ReguBloc`, un rang).
- **Tes comptes** (« Où en sont mes comptes ? », réponse depuis le début puis sur la période) : **un par un** (`st2ParCompteBloc`, huit
  lignes puis « Voir les N autres comptes » ; chaque ligne filtre la page sur son compte, « Fiche » à côté) ; **ce que deviennent tes
  comptes** (anneaux d'Activité ; une période sans compte terminé lit `D.Fall`, pastille « Depuis le début ») et **ta perte max du jour**
  (`st2Dll` : la part du `dailyLoss` prise au pire point réalisé, frôlée dès 80 %), côte à côte ; **par prop firm** (`st2FirmesBloc`, deux
  colonnes : le P&L de trading et l'argent réel, réunis par `firmGroupOf` — le seul bloc par firme de la page ; en Démo
  `st2FirmesDemoBloc`) ; la règle de constance (`st2Constance`, la règle du comparateur `st2RegleConstance`, sinon le repère de 50 %),
  combien de temps tient un compte, par taille (sans compte tombé sur la période : « Depuis le début, … »).
- **Ton argent réel** (`argent.js` → `staCorps(A, {pre:'st2'})` → `staCorpsSt2`, `staVerdictSt2` ; demande de l'utilisateur, 25 octobre
  2026) : **quatre chiffres qui se rejoignent** — P&L de trading (le P&L du pupitre, « pour mémoire · pas dans ta poche »), Payouts
  reçus, Dépenses, Dans ta poche (Payouts − Dépenses, « $X reçus pour $1 dépensé ») — et leur égalité dessous (`.sta-eg`) ; **Tes
  payouts** (`staPayoutsBloc` ; un seul payout : « Ton payout » et « Gardé par les firmes ») ; jour après jour (la courbe recalée, elle part de 0) et
  où va ton argent, en rangs. `staDonnees(d, B, auj, …)` : payouts reçus (`amount`, rien d'attente) et dépenses (`price`), la période et sa
  jumelle, le point mort, les natures, les firmes, le rythme, le dernier. Le mode : le Scalping laisse de côté les lignes du swing
  (`staFiltreMode`). La réponse réconcilie ta poche et tes séances (« Oui : +$984 dans ta poche, même si tes séances perdent sur tes
  comptes. »).
- **Ton edge** (« Ma façon de trader gagne-t-elle ? », par trade dès qu'il y a des relevés, sinon par jour : `st2Unite`) : **l'équation
  écrite en mots** (`st2EquationBloc` : « 36 % de trades gagnants × gain moyen $25.52 » − « 64 % de trades perdants × perte moyenne
  $26.68 » = « un trade en moyenne −$8.02 » ; ses leviers en conclusion : « Pour ne plus perdre : 51 % de trades gagnants avec ces
  montants, ou un gain moyen de $47.97 avec 36 % de gagnants. ») ; long ou short et par instrument, côte à côte (« = −$2,335 sur tes trades
  relevés » quand leur total diffère du P&L) ; **du brut au net** (`st2FraisBloc`, voir « La cohérence des chiffres »), le meilleur et le
  pire trade en vue, « Tes trades en chiffres » en détail.
- **Tes horaires** (heures de Paris ; la pastille « heures de Paris » dit la conversion) : **heure par heure** (`st2HorlogeBloc`, « Par
  heure · Par quart d’heure », la règle d'arrêt `st2Arret`) ; **tes horaires de la Discipline** (`st2HorDsc` : les trades pris dans tes
  fenêtres, dedans face à dehors, « Régler mes horaires ») et les jours d'annonce, côte à côte.
- **Tes erreurs** (« Quelles erreurs me coûtent ? ») : **le classement** (`st2ListeBloc` : les erreurs qui passent, de la plus chère à la
  moins chère, « par trade » ou « par séance » sur chaque ligne, sa preuve dans la bulle de son titre, « Ajouter cette règle », « Voir la
  preuve » ; puis « À surveiller · pas encore net », trois lignes grises au plus ; puis ce qui marche), puis sept rangs : combien de trades
  par séance (`st2Surtrading`) et la place du trade, après une perte, tes perdants durent-ils plus longtemps (`st2Durees`), ta taille
  (`st2Tailles`), quand tu tiens tes règles, ta note, plusieurs comptes le même jour.

### La cohérence des chiffres

- **Un P&L de référence** : la somme de tes séances, tous comptes, jour par jour (`D.EJ.net`, de `statsCalc` → `parJour`). La règle d'une
  séance d'un compte, `st2SeanceCompte(x, B, auj)` (datée, jusqu'à aujourd'hui, dans la période, jamais une séance swing en Scalping),
  sert à `st2Issues`, `st2Dll`, `st2Rapproche`, `st2SeancesSaisies` : le pupitre = la carte = Σ des semaines = « P&L de trading » = Σ de
  « un par un » = la colonne « P&L de trading » de « Par prop firm », à $1 près.
- **Un trade = une décision, son argent = toutes ses copies** (`st2Decisions(Tc, G)` : `net`, `brut`, `frais` des copies, `net1` la
  première, `copies`, `n1` = net / copies, `_sk` sa séance) ; `D.RT` = `st2ChiffresTrades(D.T)` ; `D.R` (les copies, `tvStats`) inchangé.
  Une séance vaut l'argent d'un compte (`Σ net1`) ; la taille se lit par contrat.
- **Le rapprochement** `D.rap = st2Rapproche(D)` → `{ref, trades, sansReleve:{n, net}, ecart}` : « Du brut au net » l'écrit en chaîne —
  Brut (avant frais) → Frais → Tes trades relevés → Écart entre tes séances et tes relevés → Séances sans relevé (N) → P&L de la période
  (les maillons nuls absents ; tout tombe juste). Long + Short = Σ instruments = Σ des heures = « Tes trades relevés ».
- **Les contrôles** (cahier §3.6, dans `stats2.mjs`) : les sommes ci-dessus ; trades relevés + écart + sans relevé = ref ; Payouts reçus −
  Dépenses = Dans ta poche (au pupitre et dans Argent réel) ; une prop firm une seule fois avec un P&L de trading et une fois avec un argent
  réel ; le chiffre de « À faire » = celui de la même erreur dans le classement ; aucun écart en dollars vert avec un −, ni rouge avec un + ;
  chaque chiffre clé comparé à sa propre base (la plus grosse baisse aux jours d'avant, `st2Base(D,'J')`) ; aucune réponse ne redit un
  montant posé dans les chiffres de sa partie.

### Les conclusions qui tiennent (`st2Tient`) et le verdict

- **Une cause ne s'écrit qu'avec un écart qui tient** : `st2Tient(a, b, o)` compare un groupe à sa base valeur par valeur (`o.u` : trade,
  jour, séance, contrat ; `o.k` : parmi combien de groupes il a été choisi) → `{na, nb, ma, mb, d, se, z, seuil, niveau}` ; `z = d / se` ;
  seuil de Bonferroni `st2ZSeuil(k)` (1 → 2 ; 2-3 → 2,4 ; 4-5 → 2,6 ; 6-10 → 2,8 ; 11-24 → 3,1 ; 25-48 → 3,3 ; 49+ → 3,5) ; l'écart minimal
  (max($1 ; 10 %) par trade, $10 par jour ou séance, $0.50 par contrat) ; 10 trades sur 5 séances (8 jours, 8 séances) de chaque côté ; la
  robustesse (sans le cas le plus éloigné, l'écart tient) ; des décisions copiées se testent aussi sur `n1`. `solide` : 30 cas de chaque
  côté et |z| ≥ seuil + 0,5 ; `confirmer` : |z| ≥ seuil ; `surveiller` : |z| ≥ 1 (`st2Passe`, `ST2_NIV`). Sans `solide` ni `confirmer`, la
  phrase décrit, sans verbe de cause (« l'écart n'est pas net », « Tu trades surtout le MNQ (86 %) : son résultat est celui de ton
  trading ») ; plus jamais « c'est la revanche qui coûte », « ta meilleure taille », « te réussissent » sous 8 jours, « Arrête-toi à »
  quand le 1er trade perd. Le chiffre d'une erreur : `Σ a` quand la règle supprime ses trades, sinon l'excès sur la base `(ma − mb) × na` ;
  son rang : |chiffre| × min(1, n / 30). Les critères, conclusion par conclusion : cahier §5.2 (note `stats-2` pour le Swing : `swsTient`).
- **Le verdict** `st2Verdict(D)` se juge sur les chiffres posés sous lui : l'écart du P&L (max($50, 5 %)) et l'écart par trade (`st2Tient`
  entre la période et sa jumelle) → « Tu progresses. », « Tu recules. », « Tu tiens ton niveau. », « Mieux par trade, moins bien au
  total. », « Mieux au total, moins bien par trade. » ; sans jumelle (moins de 5 jours avant) « Tu gagnes. » / « Tu perds. » / « À
  l'équilibre. » et « Rien à comparer » ; en « Depuis le début », la même table sur tes 30 derniers jours (`.st2-ve-l`). Sa phrase (les
  valeurs de la tuile 1 et son « avant », au caractère près, `st2KLab`) et ce qui a le plus bougé : dans sa bulle (ⓘ). Les écarts des
  chiffres se taisent sous 10 trades (5 jours) ou face à une période d'avant trop courte : la pastille « Historique court » le dit.
  Sans écart net par trade, la phrase suit la tuile 1 : « un peu moins qu'avant (…), pas encore assez pour le dire » quand elle bouge,
  « à peu près autant » seulement sous $1 d'écart.

### Les mots, les couleurs, les deux signes (le détail : note `stats-2`)

- **Un vocabulaire fixe** : un **jour** = une date, tous tes comptes additionnés ; une **séance** = un compte, un jour ; un **trade** = une
  entrée et sa sortie relevées (copié sur des comptes linkés, il compte une fois). Le jargon des traders reste (profit factor, drawdown,
  payout, buffer, edge, long, short) ; plus en vue : journée, espérance, plus gros recul, fuite, cumul, médiane, paliers, réussite, échec,
  tranche, clip, « /trade », « /séance » (une bulle peut les garder). Chaque chiffre clé porte une **étiquette** en mots simples sous sa
  valeur (`st2Cel(…, etq)` → `.st2-k-e`, 32 caractères au plus, sans point final).
- **La couleur dit l'argent** : vert un gain, rouge une perte — sur les montants et les écarts en dollars (`st2DeltaHTML(Dl, fmt, mode)` :
  `'argent'` ▲ vert / ▼ rouge, `'neutre'` gris `i.st2-ng`) ; tout le reste en blanc ou en gris ; l'orange pour $0 et l'attente ; l'or pour
  la seule action principale. Une flèche dit le sens du chiffre, jamais un jugement.
- **Deux signes, un sens chacun, sur chaque bulle** : **le souligné en pointillés** (`.st2-def`) = une définition derrière ce mot
  (`ST2_DEF` : le terme, sa définition de 160 caractères au plus, sa fiche de `lexique.js` ; posé par `st2Cel(…, def)`,
  `st2Def(id, lab, true)` et `st2DefTip`, ou par la passe `st2Souligner` — une fois par terme et par partie, jamais dans un titre, un
  bouton, une pastille) ; **le ⓘ** (`st2Pq` dans un titre, `st2PqI` après le libellé d'une tuile, d'une ligne, d'une colonne) = une
  explication derrière. Une bulle qui ne redisait que ce qui est en vue n'existe plus. **Le geste** (`st2Brancher`, une seule bulle
  `#st2-tt`) : à la souris le survol, et un clic sur le mot ouvre sa fiche ; au doigt, la bulle reste ouverte (plus aucune minuterie) et
  un second toucher ouvre la fiche ; au clavier, le focus, Entrée, Échap. Aucune bulle de plus de 280 caractères. Le dictionnaire au
  survol (`survol.js`) ne souligne jamais par-dessus (`LX_HORS` : `[data-def]`, `[data-st]`, `[data-lx="non"]`).

### Le filtre, le téléphone (le détail : note `stats-2`)

- **Le filtre des comptes** (`#st2-cf`, sa liste `#st2-cf-pop`) : tous tes comptes, une phase (lue séance par séance, comme le
  Calendrier : un compte devenu financé compte ses séances de challenge dans « Challenges »), une prop firm, un compte ; un seul prédicat
  (`st2DansPortee`) appliqué à `statsCalc` (`per.dans`, `per.ligne`), aux trades (`blk`), aux issues, à la perte max du jour, à la
  constance, à Ta semaine, au rapprochement et à l'argent réel (`staFiltreComptes`). Gardé dans `ST2.portee` / `ST2.porteeD` ; l'Empire,
  le monde et la météo ne le voient pas ; « Partager » seulement avec tous tes comptes.
- **Le téléphone** (≤ 640 px, l'hôte `#st2.st2-mt`) : une seule rangée collée de 54 px (la partie lue ▾, la période ▾) qui s'efface quand
  on lit vers le bas et revient quand on remonte ; des feuilles au bas de l'écran (le sommaire, la période, « Un mois », les comptes) ;
  plus aucun rail qui défile ; aucun texte sous 11 px ; les parties à plat (une carte, des blocs séparés par un filet) ; l'équation en
  addition écrite ; la carte qui garde ses montants entiers ; des bulles de 14 px qui restent ouvertes.

### Le Swing, la Démo et la règle de `swsStyles`

- **Le Swing** (`#sws`, `outils/swing/sw-stats.*`, note `swing-sections`) reçoit par ses seules retouches ce que « Mes trades » a reçu
  (le R expliqué, les mots, le verdict, le coach qui compare avec `st2Tient`, les deux signes, la rangée collée) ; il ne prend pas la carte
  des séances (sa régularité semaine par semaine en tient lieu) ni la forme d'Argent réel (`staCorps(A, {pre:'sws'})` garde son « Par prop
  firm » ; « Tes positions et ta poche », `staPocheBloc`, n'est plus depuis le 1er novembre 2026 : note `stats-3`). **Un ajout pour le Swing ne change jamais rien au Scalping** : `stats2.mjs` et `statsfiltre.mjs`
  passent sans retouche.
- **La règle de `swsStyles`** : `swsStyles` / `swsCloner` recopient pour `#sws` **chaque règle qui nomme `#st2`**, et le Swing émet les
  mêmes classes (sa barre `st2-dock`, `st2-barre`, `st2-b1`…, son pupitre `st2-s-mot`, `st2-net`, `st2-s-cmp`, `st2-ks`, `st2-k`…, son coach
  `st2-ct…`, ses blocs `st2-bloc`, `st2-lec`, `st2-dv`…, et depuis la refonte `st2-k-e`, `st2-def`, `st2-pq`, `st2-pq-i`). Donc : **une mise
  en page nouvelle de « Mes trades » passe par une classe que seul `#st2` émet** (`st2-dk2`, `st2-s-mot bas`, `st2-repli`, `st2-cf`, …) ou
  par l'hôte `#st2.st2-mt` (que `#sws` ne porte jamais) ; ce que le téléphone ne doit plus montrer, `st2BarreHTML` ne l'émet pas (jamais
  `#st2 .st2-b-r{display:none}`, qui cacherait la période du Swing) ; jamais `#st2` dans un `:not()` ; `swstats.mjs` (1440 900, 390 844,
  360 740) passe à chaque retouche de `stats.js`, `stats.css` ou `argent.js`.
- **La Démo** suit « Mes trades » tout entière (même code, `monde = 'demo'`) : ni Argent réel ni « Dans ta poche », la légende de la carte
  sans payout, « Ce que deviennent tes comptes démo », « Par prop firm » en `st2FirmesDemoBloc`, le filtre des comptes démo
  (`ST2.porteeD`), la pastille « Démo », ni « Partager » ni « Comptabilité » (note `demo`).

### Au style d'Apple

Les règles communes (iOS 26 / macOS 26, 13 octobre 2026) : le pupitre a le verre du site et **son mot géant** (le seul de la page ; `apple.mjs`
ne le relève plus comme filigrane) ; l'écart face à la jumelle en capsule grise ; la courbe en trait plein (la jumelle en tirets gris
`#636366`, le zéro en filet plein `#3A3A3C`, aucun point ; au survol, le viseur), **la plus grosse baisse** : un filet gris au niveau du
sommet (`.st2-co-rec-h`) puis un trait rouge plein jusqu'au creux (`.st2-co-rec`) — dans « Mes trades », depuis le 1er novembre 2026, une
plage grise pleine (`.st2-sc-recz`), le sommet en tirets (`.st2-sc-rech`) et son montant en rouge (`.st2-sc-rec`) ; le Swing garde le trait ; **le code-barres des jours** (barres pleines arrondies,
`--cb`, un jour sans séance = petit trait gris) ; la réussite dans **l'anneau d'Activité** (`st2Anneau` → `apAnneau` : gagnants en vert,
perdants en rouge, à zéro en orange). **Les plaques** (`st2SecHTML`) : le verre du site, sans liseré, lueur ni mot géant, la question à côté
d'une tuile grise `#3A3A3C` au symbole blanc ; **les blocs** et les cartes du coach en gris très léger (`--st2-enc-f` / `--st2-enc-b`),
jamais la matière certificat ; **les grilles de chiffres** (`.st2-mini` : la chaîne, le meilleur et le pire trade, Tes payouts, les détails)
en listes groupées d'Apple, un filet entre les cellules ; les pastilles d'état d'Apple (`.ap-badge`) ; symboles façon SF Symbols (`st2Ico`
par `jdSF`, `ST2_SF`) ; barre collante et sommaire aux gris d'Apple. **Le coach** : cartes neutres, le gros chiffre vert ou rouge seulement
s'il dit un gain ou une perte (`st2CtCls`). **Les listes** (le classement, la constance, les firmes) : des listes groupées, le rang dans un
disque gris. **Les graphiques** pleins, jamais translucides : la perte max du jour en barres pleines (grises, orange dès 80 %, rouges à
100 %) sous deux repères en filets gris ; les divergents (`st2DivHTML`, `st2Echelle` : l'horloge) en barres aux coins de 4 px, sans cercle
autour de la meilleure ou de la pire colonne ; la règle d'arrêt en trait gris `#8E8E93` ; les lignes divergentes en demi-pistes opaques
(`.st2-dv-p`) ; long / short et dans / hors horaires en gris neutres (`#AEAEB2` / `#636366`) ; les durées et la constance en capsules sur des
pistes `#2C2C2E` (la règle de la firme en repère orange) ; les comptes en anneaux d'Activité, la durée de vie en piste de 8 px, la plage
des comptes tombés en capsule rouge, une encoche à la médiane ; les firmes : validés `#248A3D`, payés `#30D158`, cramés `#FF453A`, en cours
`#636366`. « Partager » est une capsule de verre ; la seule action dorée est « Ajouter à ma Discipline ». Les règles d'`or-rare.css` qui
visaient les anciennes formes sont neutralisées dans `stats.css` (bloc « 13 bis »). **En clair** : `clair.py` écrit les jumelles ;
`clair.css` retouche les paliers de la carte (pâles au chiffre noir, forts pleins au chiffre blanc) et le total de la semaine montrée
(capsule `#E5E5EA`). **Un `@media` ne suit jamais un commentaire** dans les feuilles des statistiques : `clair.py` lirait le groupe
comme une seule règle (note `stats-2`, « La fin de la refonte »).

### Les critères de la refonte et les tests

- **La mesure** (données de `stats2.mjs`, rangs fermés, à la méthode de l'audit) : à 1 440, la page passe de 10 271 à 6 897 px, de 10 095
  à 7 788 caractères en vue, de 492 à 314 chiffres, de 31 à 12 graphiques et de 31 à 13 blocs ouverts ; à 390, de 16 117 à 9 950 px, de
  35 % à 9,5 % des caractères à 12 px ou moins (aucun sous 11 px), la barre collée de 114 à 54 px et effacée en lisant ; aucune bulle sans
  signe (88 avant, hors cases, boutons et pastilles). Le tableau complet et ce qui reste au-dessus des cibles : note `stats-2`, « La fin de
  la refonte ». Après la finition (note `stats-3`) : 6 854 px et 7 660 caractères à 1 440 ; 9 761 px et 9,5 % à 390.
- **Tests** : `stats2.mjs` (1440 900, 390 844, 360 740 : le moteur sur des données faites à la main, les contrôles du §3.6, le verdict,
  les phrases interdites, l'ordre et le registre des ids retirés, les rangs, les mots et les couleurs, les deux signes et le geste, le
  téléphone, la ligne `MESURE` ; le détail : note `tests`), `statsfiltre.mjs` (le filtre), `argent.mjs` (Argent réel), `demostats.mjs`
  (la Démo), `swstats.mjs` et `swsections.mjs` (le Swing), `marche.mjs` et `marchestrat.mjs` (le marché), `apple.mjs`, `vert.mjs`,
  `coins.mjs`, `clair.mjs`, `clairswing.mjs`, `lexique.mjs` (le dictionnaire au survol), `empire.mjs` (`statsCalc` sans argument).
