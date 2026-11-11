---
paths:
  - "outils/equation/**"
  - "api/equation.js"
  - "outils/tests/equation.mjs"
  - "outils/tests/strategies.mjs"
  - "outils/tests/planreel.mjs"
  - "outils/tests/eqplan.mjs"
  - "outils/tests/eqjour.mjs"
---
# L'équation du risque et ses stratégies (partie 1 sur 2)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### L'équation du risque (`outils/equation/equation.js` et `equation.css`, données `api/equation.js`)

À l'écran, la page s'appelle **« Ma stratégie »** depuis le 25 octobre 2026 (voir « Menu de gauche ») ; le calcul du jour reste
l'équation du risque. Ce que le trader y dit (sa stratégie, son marché, ses heures, son amplitude, ses annonces) personnalise
aussi Statistiques → Le marché (voir « Le marché, lu pour ta stratégie »).

À valider avec l'utilisateur : tous les seuils sont des valeurs de départ ; les admins les règlent dans « Réglages experts ».
Choix à confirmer : **ta forme passe avant le feu, sans points** (16 octobre 2026 ; la planche la notait en points : en verrou,
« En forme » ne change jamais le feu — pas au top, Prudence au plus ; pas en état, Stop) ; le feu retenu n'est jamais plus clément que celui des sept paramètres notés sans le clip ; les bases
d'amplitude par marché (l'ES à 10 pts d'après le range quotidien, pas 15 au rapport des prix) ; **le plancher du seuil
d'amplitude : jamais sous 80 % de la base** (plafond 200 %) ; le facteur de la semaine (moyenne géométrique ATR / indice,
borné 0,85 – 1,3 ; « calme » sous 0,95, « agitée » au-delà de 1,1) ; « bien à l'aise » (× 0,9 : challenge au drawdown
restant ≥ 90 % et sous 25 % de l'objectif ; financé / live au gain ≥ 150 % de son buffer, payout pas encore disponible ;
drawdown inconnu = pas à l'aise pour un challenge) ; les heures de la stratégie ne règlent que l'Heure (l'amplitude et le
retracement gardent la fenêtre de la Discipline, sinon la séance du marché) ; deux tranches bout à bout restent deux
(chacune son prime time) et tes heures déclarées ne sont jamais « hors zone » ; avec l'« Ouverture US » conseillée, un
compte sans horaires et sans 20 trades passe en prime time (fenêtre = ouverture) ; « Passer » garde les réponses déjà
données ; les fenêtres autour d'une annonce ; les poids de la macro par marché ; le Russell lit le VIX (Yahoo ne sert plus
le RVX).

L'ancien « Rituel du matin » est un **tableau de bord** `#eq` (plein écran jusqu'au 7 novembre 2026, **depuis dans la page, sous la barre et à côté du menu** : voir `equation-3.md` ; z-index 2150 pour l'ancien thème, `data-casse="non"`, page derrière
figée `html.eq-actif`), même matière que la Discipline et le Mode Trading. **Toute la largeur de l'écran** (remarque de l'utilisateur, 15 octobre 2026 : « le
contenu ne prend pas toute la page, il y a du vide à gauche et à droite ») : `.eq-top`, `.eq-nav` et `.eq-main` n'ont plus de largeur
maximale (1 400 px autrefois) ; la marge suit l'écran (`--eq-gout` : `clamp(28px, 2.6vw, 56px)`, 16 px sous 860 px). Points d'entrée : `ouvrirRituel(jour)` /
`fermerRituel()` (le menu — Ma journée —, la palette ⌘K, le Mode Trading ; plus de bouton à côté de la bascule de phase ; à la
fermeture, le focus revient à ce qui l'a ouverte, `EQ.avant`). Tout le code est préfixé `eq` (état `EQ`). **v2 « le fond »** : les
12 paramètres (`RISK_PARAMS`, inchangés ; l'équation retouche deux libellés, `EQ_PAR_V2` : la branche — un conseil
aujourd'hui ; une fiche v2 la notait « Trop tôt / Un cran tôt / Bonne branche » —, la tendance se lit sans sens — une fiche
d'avant garde les mots d'autrefois, `eqP(id, f)`)
se remplissent seuls — niveau, valeur clé et surtout **le pourquoi** (chiffres lus, source, heure de la donnée) — et
restent modifiables d'un clic ; une saisie (`man`) n'est plus jamais écrasée, « Ta saisie ↺ » (`eqRetour`) rend
l'automatique. Aujourd'hui l'automatique suit les sources ; un autre jour, ce qui a été enregistré reste. Une lecture des
données, jamais une prédiction (aucune chance de réussite), **jamais un conseil d'achat ou de vente**.
- **Ta forme** (`EQ_FORME_P`, id `forme`, famille « Toi » ; choix de l'utilisateur, 16 octobre 2026 : « il manque une donnée à
  choisir dans l'équation, c'est la fatigue, malade ») : le seul paramètre que personne ne lit pour toi — **En forme** (reposé,
  concentré : le feu ne change pas), **Pas au top** (fatigué, stressé, mal dormi : le feu ne dépasse pas la prudence,
  demi-taille au plus), **Pas en état** (malade, épuisé, contrarié : stop, aucune entrée) ; `EQ_FORME_DIT`, trois piles
  (`eqBattHTML`) dans un groupe de boutons radio (`eqFormeChoixHTML` : dans le haut tant qu'elle n'est pas dite, dans sa fiche,
  en tête du chemin avec les touches 1 2 3). **Elle ne compte pas de points** (`eqFeuForme`) : hors du score, elle passe avant le
  feu, qui ne s'allume pas tant qu'elle n'est pas dite (« Ta forme d'abord ») ; elle n'est pas reportée sur les séances (le feu
  l'est). « Nouveau » sur son voyant tant qu'elle n'a jamais été dite. Fiches **v5** (`eqAvecForme`) ; une v4 n'en a pas.
- **Huit paramètres notés** (`EQ_NOTES`, 0 / 1 / 2 sur 16, **ramenés sur 20** : le feu se décide sur la valeur exacte
  `s20` — 11 sur 16 = 13,75 —, l'écran affiche l'arrondi `aff` / `affMax`, `eqSur20` ; `f.score` garde l'affiché). **La
  branche est un conseil** (`EQ_CONSEIL`, `eqEstConseil` : ni niveau ni choix, hors du score ; choix de l'utilisateur, voir
  plus bas) ; **la tendance au carnet, une indication** (`EQ_INDIC`, `eqEstIndic` ; choix de l'utilisateur, 14 octobre
  2026 : « la tendance au carnet est seulement une indication, pas un souci potentiel » ; voir plus bas). Les fiches
  d'avant gardent leur notation : sans `v`, douze paramètres sur 24 (`eqAncienne`) ; **v2**, dix paramètres dont la
  branche, sur 20 (`EQ_NOTES_V2`, `eqFicheV2`, `eqNotes(f)`) ; **v3**, neuf dont la tendance (`EQ_NOTES_V3`, `eqFicheV3`) —
  **v4**, les huit d'aujourd'hui sans ta forme (`eqFicheV4` : son feu ne l'attend pas) — un jour passé garde sa version, la
  fiche du jour (ou d'un jour à venir) passe en v5 dès qu'elle est ouverte (`eqFicheDe` → `eqFicheMaj` : l'ancien niveau de la
  branche, puis celui de la tendance, s'effacent ; leur note reste ; une v4 du jour gagne ta forme, et son feu l'attend).
  **Dynamique et matelas ne se notent pas** : la famille « À chaque entrée », deux voyants au cadenas (« Exigée · à chaque
  entrée »), hors de la note ; leur fiche dit la règle (`EQ_LOCK`, « Pas de dynamique, pas d'entrée. », ce qu'elle veut dire
  dans la bulle de son icône, reportés « Exigée à chaque entrée »), avec « Ajouter à ma Discipline » (`eqDscAjouter`, `jdConfirmer`).
- **Quatre paramètres par compte** (`EQ_CPT` : amplitude, heure, clip size, branche) : dans la fiche du voyant, une ligne par compte visé (logo,
  phase, conseil, saisie ; **3** puis « + N comptes · dont N au rouge », `eqPlusComptes` — clip size et branche, côte à côte sur une même rangée, se déplient et se replient **ensemble** ; sur une tuile large, en cartes
  côte à côte), la tuile prend **le plus faible** (la branche : de « Attends T2 » à « Attends T2 → T4 »), chaque compte a
  **son feu** (`eqFeuCompte`, sur les paramètres notés de la fiche). Beaucoup de comptes : jamais plus de quatre noms dans une phrase (`eqParConseil`, `eqNoms` :
  « A, B, C et N autres »), conseils identiques réunis (« 1 contrat pour tes 36 comptes »).
- **Les comptes linkés, réglés d'un coup** (choix de l'utilisateur, 14 octobre 2026 : « quand j'ai des comptes linkés, avoir
  la possibilité de changer des paramètres du risque pour un groupe directement ») : dans ces quatre tuiles, un groupe linké
  (`data.liens`, deux comptes visés au moins, `eqGroupesLk`) passe **en tête**, en **une ligne de groupe** (`eqGrLigneHTML`,
  `.eq-cp.grp`, sur toute la largeur) : un bouton (logos empilés, nom du groupe qui passe à la ligne plutôt que d'être coupé,
  « N comptes », chevron ; `aria-expanded`) qui **déplie ses comptes** dessous en lignes à filets, chacun réglable à part
  (repliés par défaut ; clip size et branche se déplient ensemble, `EQ.grOuv`, `eqGrCle`), puis **le réglage du groupe**
  (`eqGrCtl`) et sa phrase (« Pour ses 2 comptes · conseils de 65 à 70 pts »). Des comptes tradés ensemble prennent **la même
  valeur** : − / + (`eqGrPas`) partent de la valeur commune, sinon de **la plus prudente** de ses comptes (la plus petite
  taille, le plus grand seuil, la branche la plus tardive) et règlent tous ses comptes sur la même ; une valeur tapée
  (`eqGrVal`) de même ; ↺ (`eqGrRetour`) rend à chacun son conseil ; des valeurs différentes se lisent « 65–70 » dans le champ
  (« − / + les alignent »). L'heure (`eqGrHeureCtl`) : les mêmes fenêtres pour tous (× les retire de chacun), sinon celles
  qu'ils ont en commun et « Selon le compte » (bulle : compte par compte) ; « + » (`eqGrHeureOuvre`, `eqGrHeureAjout`) en
  ajoute une à chacun, dans la Discipline. Ce sont des **saisies par compte** (`eqCptSetTous`) : la fiche ne change pas de
  forme, report, avis et Mode Trading les lisent comme avant ; le point du groupe = le plus faible de ses comptes ; « + N
  comptes » compte les comptes des groupes cachés ; l'avis nomme le groupe quand tous ses comptes partagent un conseil
  (`eqLabelGroupe` : « Apex ×5 · 5 challenges »). Les − / + des lignes gardent le focus (`data-f`).
- **La semaine de référence** = les cinq dernières séances terminées avant le jour de l'équation (date de New York),
  pondérées 1, 1, 1, P, P (P = 2), sur **le marché de ta stratégie** (sa séance principale). Repli : le NQ lu sur l'ES
  (base × 0,25), sinon un autre marché à l'échelle des bases conseillées ; « données ES (repli) ».

**« Ta stratégie »** (`EQ_CFG`, `eqCfg*`, `#eq-cfg` par-dessus l'équation rendue inerte) — la première ouverture sans
`data.eqProfil` pose d'abord **six questions** (cinq pour une stratégie sans arbre), une par écran, dans l'esprit de
l'onboarding (grandes cartes, le choix conseillé posé et marqué « Conseillé », progression, Retour / Continuer, « Passer » ;
chaque écran dit en une phrase ce que la réponse change, `EQ_CFG_DIT`) : **ta stratégie** (la bibliothèque et les tiennes,
voir « Les stratégies » plus bas ; ses réglages conseillés se posent dans les questions suivantes), **le marché** (les six de l'onboarding avec leur micro, leur indice et leur ouverture
à Paris ; conseillé = le premier de `setup.instruments`, sinon NQ, `eqMarcheConseille` ; dessous, **le contrat** — « Tu trades
le mini ou le micro ? », aucun choisi d'office, ce que vaut un point de chacun : NQ 20 $, MNQ 2 $… ; choix de l'utilisateur,
14 octobre 2026 : « il faut demander si c'est du micro Nasdaq ou du mini »), **ton amplitude de base**
(« Quelle amplitude attends-tu ? » ; choix de l'utilisateur : « l'amplitude attendue est la base ; après, selon les comptes,
selon leur avancement, elle peut être plus ou moins grande » — − / + au pas du marché, champ — sans équivalent en dollars,
retiré à la demande de l'utilisateur —, « Revenir au conseil », et « Aujourd'hui, pour un compte sans rien à protéger » :
le seuil du jour par type de compte avec son calcul, la semaine passée et les facteurs d'avancement, `eqCfgApercu`),
**les heures** (« Quand trades-tu ? » : des **cases** qui se cochent une à une, plusieurs à la fois — ouverture et ses
120 premières minutes, conseillée ; toute la séance ; session européenne ; **Session Asian** 00:00 → 09:00, celle de la
Discipline, `DSC_SESSIONS` / `eqAsie` — et **Tes horaires** : autant de tranches de … à … qu'il en faut (« Ajouter une
tranche » part de la fin de la dernière, × en retire une ; décoché, « Tes horaires » garde ses tranches de côté) — champs de
136 px, où une heure sur 12 h « 03:00 PM » tient aussi ; au moins une session ou une tranche, une tranche sans durée bloque
« Continuer » ; ← → d'une case à l'autre, Espace coche, Entrée continue ; frise avec la réunion des tranches et le prime
time de chacune ; `eqCfgHeure`, `eqCfgTrancheAjouter`, `eqCfgTrancheRetirer` ; une fenêtre de New York conseillée par la
stratégie a sa carte, à l'heure de Paris du jour), **l'arbre** (seulement pour une stratégie qui entre par séquences ; l'image de
la séquence amplitude → dynamique → matelas répétée quatre fois, `eqArbreHTML`, et T1 à T4 par type de compte ;
conseillé : challenge T1, financé T2, live T3, `EQ_ARBRE_DEF`), **les annonces** (je coupe autour · je réduis ma taille —
conseillé — · je les trade, `EQ_ANN`) ; puis **le récapitulatif** (une ligne par réponse et ce qu'elle règle — « Ouverture
US + Session Asian · 2 tranches à toi », « Ta fenêtre : 14:00 → 17:30 · 22:30 → 09:00 », le prime time de chaque tranche —,
« Modifier » → la question seule, « Valider » / « Annuler »), « Enregistrer ma stratégie » → l'équation se recalcule (les
saisies restent, un jour passé garde ce qui a été enregistré). « Passer » enregistre la stratégie conseillée (avec les
réponses déjà données) marquée `passe:true` : elle ne revient plus d'elle-même, une pastille « Stratégie par défaut ·
Régler » reste dans l'en-tête (`eqDefautHTML`). Ensuite le bouton **« Ta stratégie »** (`eqStratOuvrir`) ouvre le
récapitulatif ; **les deux admins** (`adminAutorise()`) y ont **« Réglages experts »** (`eqExpertsOuvrir`, `.eq-st` : 69
seuils en 12 groupes rangés par famille, `EQ_STRAT_DEF`, chacun expliqué, montrés tels que la stratégie les règle, dans
l'unité du marché ; une surcharge s'écrit dans `data.eqStrat` avec `_marche` — un seuil en points ou d'indice de
volatilité ne vaut que pour ce marché — et se marque « Ta stratégie : … » ; « Rétablir ta stratégie » les efface). Un
membre ne voit pas ces réglages et ses anciennes surcharges sont ignorées (un ancien minimum d'amplitude est repris comme
base conseillée). Clavier : Entrée continue (sur une carte : la choisit), flèches dans un groupe, Échap revient d'un
écran (au premier écran de la première fois : l'équation se ferme sans rien écrire ; au récapitulatif ouvert ensuite :
retour à l'équation, `jdConfirmer` s'il y a des changements) ; ⌘K, le chemin et les raccourcis de l'app attendent.
**`data.eqProfil`** = `{v:1, strat (la stratégie choisie : 'minotor' par défaut, ou l'id d'une des tiennes), marche, contrat ('mini' | 'micro' ; absent = pas encore dit), ampMin (la base, en unités de prix), heures:{sessions:['ouverture'|'seance'|'europe'|'asie'|'ny|HH:MM|HH:MM'…],
perso:[{de, a}…]}, arbre:{challenge, funded, live}, annonces:'coupe'|'reduis'|'trade', maj, passe}` ; l'ancienne forme des
heures `{type, de, a}` se relit (`eqHeuresNet` : sessions rangées sans doublon, tranches invalides écartées, l'ouverture si
rien).
**Les seuils en coulisse** (`eqStrat()` = `eqStratDe(eqProfilEff(d), surcharges des admins seulement)`) : les valeurs
d'avant la stratégie (celles du NQ, `eqStratDefaut`) → le marché (seuils en points ramenés à son échelle, son indice de
volatilité) → les réponses (base, heures, arbre, annonces : une annonce forte pèse `mxNews` 90 / 60 / 15 min ; « je les
trade » ôte au Jour son cran d'annonce) → les surcharges. Sans stratégie, ou avec la stratégie conseillée sur le NQ :
exactement les seuils d'avant.

**Les stratégies** (`outils/equation/strategies.js` et `strategies.css`, injectés juste après `equation.*` ; préfixe `eqSt` ;
demande de l'utilisateur, 16 octobre 2026 : « que l'équation du risque puisse permettre à tout le monde de rentrer sa propre
stratégie, et cela changerait les paramètres de l'équation selon la stratégie adoptée ; des stratégies de trading déjà
existantes, et la possibilité de créer une stratégie manuellement »). Une stratégie dit à l'équation :
- **ce qu'elle regarde** : chacune des six lectures du marché (`EQ_ST_PARAMS` : amplitude, retracement, volatilité, tendance
  au carnet, où on se situe, contexte macro) est **notée**, **une indication** (lue et montrée, hors de la note) ou **ignorée**
  (ni tuile, ni ligne d'avis ; l'amplitude ne s'ignore jamais : son seuil sert partout) ; le jour, l'heure et le clip size
  restent notés, ta forme passe toujours avant le feu ;
- **ce qui est pour elle** : l'ordre de ses trois lectures, de la pire à la meilleure (`o`, des indices de `EQ_ST_LECT` dans
  l'ordre d'origine : un retracement net est pour un contrarien, contre une cassure) ;
- **ses règles d'entrée** (la famille « À chaque entrée » : non négociables, hors de la note, chacune peut rejoindre la
  Discipline ; `{id 'e-…', nom, regle, dit, dsc}`) ;
- **l'arbre** (T1 → T4 : la branche à attendre, compte par compte) — sans arbre, pas de branche ;
- **ses réglages conseillés** (`conseil` : les heures — dont des **fenêtres de New York** `ny|HH:MM|HH:MM`, ramenées chaque jour
  à Paris en suivant les changements d'heure, `eqSessNy`, `EQ_NY_NOMS` —, les annonces, l'amplitude × la base du marché,
  `eqStAmpReco`).

**La bibliothèque** (`EQ_STRATS`) : **Contrarien Minotor** (l'origine : exactement l'équation d'avant — la tendance en
indication, l'arbre, la dynamique et le matelas), **Opening Range Breakout** (Toby Crabel), **Retour à la VWAP**, **Pullback
dans la tendance**, **ICT Silver Bullet** (10:00 → 11:00 à New York, amplitude × 0,75), **Cassure du range asiatique** (la
session européenne), **Comblement du gap**, **Scalping au carnet** (× 0,4), **Range : supports et résistances**, **Trading des
annonces** (8:25 → 9:30 à New York, « je les trade », × 1,25, la news majeure pour elle). Chacune : sa famille (`EQ_ST_STYLES`,
un symbole, jamais une couleur), son origine (des faits vérifiables), sa phrase, quatre étapes, quand elle marche, quoi éviter,
trois règles. Une méthode décrite, **jamais un conseil d'achat ou de vente** (le test le vérifie).

**La première question de « Ta stratégie »** (`eqCfgE_strategie`) : dix cartes (`.eq-cc.stc` ; l'origine marquée « D'origine » — un badge dans le flux de la carte, entre le titre et la coche : posé en absolu, il passait sur « Contrarien Minotor », bug du 11 novembre 2026, `strategies.mjs` le vérifie —,
les tiennes « À toi » sous « Tes stratégies ») et, collée à droite, **la fiche de celle choisie** (`eqStDetailHTML`,
`aside.eq-std` : comment elle marche, ce que l'équation regarde — chaque lecture notée, en indication ou ignorée, ce qui est
**pour toi** puis **contre toi**, l'un sous l'autre —, à chaque entrée, ses réglages conseillés, quand elle marche, à éviter ;
pour une des tiennes, « Modifier ma stratégie » et « Supprimer »), puis « Créer ma stratégie » (`.eq-st-cree`). Choisir une
stratégie (`eqStChoisir`) pose ses réglages conseillés — seulement quand elle change : heures, annonces, amplitude, l'arbre par
défaut —, que les questions suivantes marquent « Conseillé ». Les questions suivent la stratégie (`EQ_CFG_TOUS`, `EQ_CFG`
mutable, `eqCfgSync`, `EQ_CFG_RECAP` = sa longueur : la question de l'arbre seulement pour une stratégie à arbre). Le
récapitulatif commence par elle (`eqStRecapLigne` : ses notés et ce qui est pour toi, ses indications, ses règles).

**Créer ma stratégie** (`eqStCreer`, `eqStModifier` ; `EQ.cfg.cree`, trois écrans `EQ_ST_CR` dans la même fenêtre) : **ton
idée** (son nom — exigé : « Donne un nom à ta stratégie. » —, sa phrase, « Elle part de… » : de zéro ou d'une des dix,
`eqStDepuis`, qui copie ses lectures, ses règles et ses réglages), **le marché** (chaque lecture en sélecteur segmenté Notée ·
Indication · Ignorée ; notée, ses trois lectures rangées de la meilleure à la pire, ↑ ↓, le focus suit, `eqStCrOrdre`), **à
chaque entrée** (ses règles en champs — son nom, ce qu'elle veut dire —, × en retire une, « Ajouter une règle », six idées
`EQ_ST_SUGG`, six règles au plus ; la carte « J'entre par séquences (l'arbre T1 → T4) »). Entrée dans un champ passe au suivant
(au dernier, l'écran suivant, `eqStCrEntree`) ; Retour et Échap reviennent d'un écran ; quitter avec des changements →
`jdConfirmer`. « Utiliser cette stratégie » (`eqStCrFinir`) la range dans le brouillon (`EQ.cfg.persos`) et la choisit :
ouverte depuis le récapitulatif ou depuis « Modifier » de sa ligne, retour au récapitulatif ; sinon, la question suivante.
Rien n'est écrit avant « Enregistrer ma stratégie » (`data.eqStrategies`, douze au plus) ; supprimer (`eqStSupprimer`,
`jdConfirmer` en rouge) rend la main à l'origine.

**Dans l'équation** : chaque fiche garde sa stratégie (`f.st` = `eqStSnap` : `{id, nom, court, notes, indic, conseil, off,
ord, entree, arbre}`, de quoi la relire sans la bibliothèque — une stratégie supprimée depuis garde son nom et ses règles —,
sans tableau dans un tableau), sur une fiche v5 seulement (`eqAvecForme`) ; une fiche d'avant (sans `st`) = l'origine. La
fiche d'aujourd'hui (et d'après) suit la stratégie choisie (`eqStSuivre`, appelé par `eqFicheDe` et `eqCalculerAutos`) :
quand elle change, ce qui n'est plus regardé s'efface (niveau, texte ; la branche et sa saisie par compte ; les règles
d'avant), un niveau tapé garde **sa lecture** (« Net » reste « Net », à son nouveau rang). `eqStAppliquer` règle les globales
des familles d'après la fiche affichée (`EQ_FAM[].ids`, `EQ_ORDRE`, `EQ_FAM_DE`, `EQ_LOCK`, `EQ_INDIC`, `EQ_CONSEIL`,
`EQ_LOCK_TXT`, `EQ_META` : une règle = un paramètre, « Obligatoire à chaque entrée ») ; `eqNotes`, `eqEstConseil`,
`eqEstIndic` lisent la fiche (les listes d'origine, `EQ_CONSEIL_ORIG` / `EQ_INDIC_ORIG`, pour une fiche d'avant). **Les
niveaux** : le moteur lit toujours la lecture d'origine (`A[id].nivO`) ; le niveau affiché est son rang dans la stratégie
(`niv = ord.indexOf(nivO)`, `eqStNiv` / `eqStCanon` ; `eqRegime` lit la lecture d'origine) ; les trois mots d'un paramètre
suivent son ordre (`eqStPar`, appelé par `eqP`). Suivent aussi : la pastille du haut (`.eq-stp`, `eqStPastilleHTML` : son nom
court, un clic ouvre « Ta stratégie » ; éteinte un jour passé), l'avis (« Ta stratégie : … » ; son rappel nomme ses règles, les
sigles gardés, `eqMin1`), le chemin (l'étape « À chaque entrée » : ses règles et sa méthode pas à pas, `eqStEntreeVueHTML`),
la fiche d'une règle (sa règle, « Ajouter à ma Discipline » avec sa ligne `dsc`), `eqEcrire` (`f.eq['e-…']` = « Obligatoire à
chaque entrée » ; rien pour ce qu'elle ignore), le report et le Mode Trading (pas de branche sans arbre). Une famille d'une
seule tuile garde son titre sur une ligne (`.eq-fv{min-width:min-content}`, l'en-tête en `min-width:auto`).

**À valider avec l'utilisateur** : les dix stratégies telles qu'écrites (leurs lectures notées, leurs ordres — « où on se
situe » en indication pour les cassures, la volatilité endormie contre elles et contre la Silver Bullet, la news majeure pour
le trading des annonces —, leurs règles, leurs heures, leurs annonces, leurs facteurs d'amplitude). Test : `strategies.mjs`.

**Les marchés** (`EQ_MARCHES`, `EQ_VOLX` ; seuils de volatilité aux mêmes rangs que VXN 30 / 16 sur cinq ans de clôtures ;
bases à la même part du range quotidien que 60 pts sur le NQ ; séance de New York ramenée à Paris en suivant les
changements d'heure, `eqNyVersParis`) :

| Marché | Yahoo | Indice (extrême / endormi) | Base conseillée | Repli compté · chiffres ronds | Séance (New York) | Macro |
|---|---|---|---|---|---|---|
| NQ / MNQ | `NQ=F` | VXN 30 / 16, sinon VIX 26 / 13 | 60 pts (1 200 $ / 120 $) | 5 pts · 100 | 9:30 → 16:00 | tout |
| ES / MES | `ES=F` | VIX 26 / 13, sinon VXN | 10 pts (500 $ / 50 $) | 1 pt · 25 | 9:30 → 16:00 | poids lourds × 0,75, semis × 0,5 |
| YM / MYM | `YM=F` | VXD 22,5 / 11,5, sinon VIX | 75 pts | 6 pts · 100 | 9:30 → 16:00 | × 0,35, × 0,2 |
| RTY / M2K | `RTY=F` | RVX 34 / 17 (absent : VIX) | 6 pts | 0,5 pt · 10 | 9:30 → 16:00 | × 0,25, × 0,25 |
| CL / MCL | `CL=F` | OVX 54 / 27 | 50 ticks = 0,50 $ (500 $ / 50 $) | 4 ticks · 1 $ | 9:00 → 14:30 | sans pétrole ni tech ; stocks de pétrole = annonce forte |
| GC / MGC | `GC=F` | GVZ 25 / 12 | 12 pts (1 200 $ / 120 $) | 1 pt · 25 | 8:20 → 13:30 | sans tech, pétrole × 0,5 |

Une composante pondérée pèse au seuil ÷ poids (S&P : poids lourds dès −1,33 %, semis dès −4 %). Unités : `eqPts` (points,
ticks pour le pétrole), `eqPx` (prix au centime sous 10 000).

**Les sources** (`eqSources` ; pastilles Marché · Agenda macro · Le fil · Tes carnets · Ta discipline ; relues toutes les
2 min tant que l'équation du jour est ouverte ; caches frais partagés avec le Mode Trading `MT`) :
**`api/equation.js`** (fonction Vercel, un seul appel, CDN 120 s ; `?ref=NQ|ES|YM|RTY|CL|GC`, sans paramètre le NQ,
`out.ref`) — Yahoo : le contrat du marché (sinon son micro, sinon un voisin : NQ ↔ ES, YM et RTY → ES) en séances sur 3 mois et en barres de 5 min
sur 10 jours (24 h, prix au tick), ses indices de volatilité sur 3 mois, pétrole `CL=F`, SOX, 10 ans `^TNX`,
3 mois `^IRX`, dollar, la nuit asiatique (Nikkei, Hang Seng, Kospi, Taïwan), MSCI AC Far East, les huit poids lourds ;
la fourchette de la Fed (API de la Fed de New York, `markets.newyorkfed.org`, sinon FRED — muet depuis Vercel ; gardée 6 h en mémoire) ; fed funds des six prochains mois (`ZQ…CBT`, taux = 100 − prix) ;
un morceau manquant est nommé dans `manque`, 502 seulement si tout manque. Le client garde une réponse par marché
(`EQ.src.marche` + `EQ.src.mk`) et ne lit une donnée que si son `ref` est celui de la stratégie. Repli : `api/marche`
(cotes et niveaux : volatilité et position seulement). Puis `api/agenda` (sinon `MACRO_CAL`), `api/fil` (chiffre tombé :
`mtResultat`) et l'app (séances, carnets `st2Trades`, Discipline, `ddEtat`, `objectifGlobal`, `fundedCycle`, règles news
`mtNewsDe`). Relevés réels : `outils/tests/eqmarche.json` (NQ, 10 octobre 2026), `eqmarche-cl.json` (pétrole, 11 octobre).

**Les formules par défaut** (moteur pur `eqCalc*`, testé directement ; valeurs du NQ, ramenées au marché) :
- **Amplitude** (par compte, `eqCalcSeuil`) : seuil = **ta base** (Ta stratégie) × **la semaine** (`eqFacteurSemaine` :
  moyenne géométrique de l'ATR pondéré ÷ ATR 20 j et de l'indice ÷ sa moyenne 20 j, bornée 0,85 – 1,3) × **le type**
  (challenge 1, financé 1,1, live 1,2) × **l'avancement** (`eqCalcAvancement`, sur la logique de protection de l'arbre :
  drawdown restant sous `brDd1` 50 % × 1,15 `ampDd1`, sous `brDd2` 25 % × 1,3 `ampDd2` ; challenge à `brObj` 80 % de
  l'objectif ou financé / live au palier de payout × 1,15 `ampAcquis` ; **bien à l'aise** × 0,9 `ampAise` — challenge au
  drawdown restant ≥ 90 % `ampAiseDd` et sous 25 % de l'objectif `ampAiseObj`, financé / live au-delà de son buffer d'au
  moins 50 % `ampAiseBuf`, payout pas encore disponible) : les facteurs se multiplient, bornés à **80 % de la base au
  moins** (`ampPlancher`) et 200 % au plus (`ampPlafond`), arrondi au pas du marché (5 pts NQ, 1 pt ES, 5 ticks CL). La
  part de l'ATR d'autrefois (`ampPart`) n'existe plus. En mots (`eqSeuilTxt`) : « base 100 × live 1,2 × drawdown 40 % 1,15
  × semaine calme 0,9 → 125 pts » — chaque ligne de compte de la tuile montre son seuil et ce calcul, le pourquoi la base,
  la semaine et les seuils par conseil (« 65 pts : Apex · 70 pts : Alpha »), le détail le calcul de chaque compte. Ou le
  seuil tapé (gardé, « plus bas que le conseil » et en alerte) ; puis les mouvements d'au moins ce seuil (zigzag) par
  séance dans la fenêtre du compte (Discipline, sinon la séance du marché), en moyenne pondérée : ≥ 4 Franche, ≥ 2 Limite,
  sinon Insuffisante (sans barres de 5 min : ATR × volatilité ÷ seuil, 5 et 3,5).
- **Retracement** : sur les cinq séances (fenêtre commune, seuil du challenge), après une montée (une baisse) d'au moins
  le seuil, la part reprise (médiane pondérée, repli compté dès 5 pts sur le NQ) et l'efficacité |clôture − ouverture| ÷
  chemin : ≥ 45 % et efficacité ≤ 0,35 Net ; < 25 % ou efficacité ≥ 0,45 Aucun ; sinon Partiel. Moins de 4 retours : la
  séance la plus récente (« échantillon court »).
- **Jour** : tes journées (comptes additionnés) du même jour de semaine, 3 au moins : P&L moyen > 0 et ≥ 55 % gagnantes
  Favorable, < 0 et ≤ 45 % Défavorable, sinon Neutre ; un cran de moins si les cramages s'y concentrent (≥ 2 et ≥ 35 %)
  ou si ≥ 40 % de ses séances ont été compliquées (perte ≥ 60 % de la perte max du jour, sinon 2 × le P&L moyen, ou
  Discipline non respectée), un de moins un jour d'annonce à fort impact (pas si tu les trades) ; week-end Défavorable.
- **Heure** (par compte) : fenêtres de la Discipline (`data.risk.comptes[nom].horaires` et exceptions du jour, règles
  « Trader uniquement de … à … » ; sinon **les heures de ta stratégie**, `eqHeuresFen` : la réunion `eqUnion` des sessions
  cochées et de tes tranches — celles qui se chevauchent ne font qu'une, deux bout à bout restent deux, une tranche qui
  passe minuit compte, `eqSegs` / `eqDans`). Avec 20 trades ou plus : part de la fenêtre sur des heures gagnantes
  (tranches d'1 h calées sur :30, heure de Paris) ≥ 60 % Prime time, sur des heures perdantes ≥ 60 % Hors zone ; sinon les
  120 premières minutes de **chaque** tranche font le prime time (`eqPrimes`, `primeDuree`), et hors zone = hors de 09:00 →
  22:00 et de tes heures déclarées (la nuit asiatique cochée n'est jamais hors zone). Une plage ajoutée depuis la tuile va
  dans la Discipline ; une annonce forte dans la fenêtre est signalée.
- **Volatilité** : l'indice du marché (sinon le second) du moment — d'un jour passé, la clôture de la veille — et ATR
  pondéré ÷ ATR 20 j : Extrême à son seuil extrême (VXN 30) ou ATR × 1,6 ; Modérée (marché endormi) sous son seuil endormi
  (VXN 16) et ATR < 0,9 × ; sinon Idéale.
- **Tendance au carnet**, **lue sans sens** (la stratégie est contrarienne ; plus de sens du jour, `eqSensHTML` / `f.sens`
  retirés — une fiche d'avant qui en a un se relit) : les deux dernières séances (24 h), moyenne de la variation et de la
  pente (régression des clôtures) en ATR : |score| < 0,35 (`tendSeuil`) marché équilibré, ≥ 0,35 tendance nette, ≥ 0,7
  (`tendFort`) à sens unique ; structure des plus hauts / bas. **Une indication, sans niveau** (fiches v4 et v5) : une pastille
  neutre « Indication » à la place des trois niveaux, hors du score et du feu, son voyant marqué « i » (« une indication »),
  une ligne « — une indication, hors de la note » dans l'avis, sa seule lecture
  (« Baissière ») dans le report et dans `n.carnet.val` ; une fiche v3 la notait encore Contre moi / Neutre / Pour moi.
- **Clip size** (par compte) : base (clip de la Discipline, règle « N contrats au maximum », `acc.clipSize`, clip habituel
  des carnets, sinon 1) × financé 0,8 / live 0,6 × 0,5 si drawdown restant < 35 % ou challenge à 80 % de l'objectif × 0,5
  un jour de prudence × 0,67 en volatilité extrême, arrondi en dessous, au moins 1 (un jour de stop : « Aucune entrée »,
  plus « 0 contrat »). Au conseil ou dessous Prudent, un contrat (ou 25 %) de plus Standard, au-delà Trop gros. **Le contrat**
  (`eqContrat`, `eqProfil.contrat`) : tant qu'il n'est pas dit, la tuile le demande (`.eq-ct-q`, « Tu trades le mini ou le
  micro ? », `eqContratChoisir` l'écrit dans Ta stratégie) ; la taille se dit dans ce contrat (`eqClipU` / `eqClipMot` /
  `eqClipConseil` : « 1 micro », « 3 minis », sinon « contrats » ; le report, l'avis, le Mode Trading `mtPlanClipU`) et le
  clip habituel des carnets y est ramené (1 mini = 10 micros, racine `sgRacine`). **En micro, le plus petit contrat n'est
  jamais trop gros** : un jour de stop, 1 micro reste Standard (2 micros ou plus, Trop gros ; en mini, 1 contrat un jour de
  stop reste Trop gros). En mini, un conseil sous un mini se dit aussi en micros (« moins d'un mini : en micro, 6 MNQ »).
- **Où on se situe** (aujourd'hui seulement) : le prix face à la veille (plus haut, plus bas, clôture), la nuit,
  l'ouverture, la semaine, les chiffres ronds du marché (échelle `.eq-ech`) : à moins de 0,08 × ATR d'un niveau majeur
  Extrême de zone, entre 35 et 65 % du range de la veille Milieu de range, sinon Zone correcte.
- **Branche** (par compte, `eqCalcBranche`) : **Tn = entrer en contrarien après la n-ième séquence amplitude → dynamique →
  matelas ; plus tard = plus sûr.** **Un conseil, sans choix ni note** (choix de l'utilisateur : « juste conseiller selon
  les comptes et selon l'environnement global de la journée quelle branche attendre ») : **la branche à attendre
  aujourd'hui** = l'arbre de ta stratégie pour ce type de compte (T1 / T2 / T3), + 1 cran si le drawdown restant < 50 %
  (`brDd1`), + 2 sous 25 % (`brDd2`), + 1 pour un challenge à 80 % de l'objectif (`brObj`) ou un financé / live au palier
  de payout, + 1 un jour de prudence (pré-feu) ou de volatilité extrême ; au-delà de T4 « T4 ou au-delà » ; un jour de
  stop, aucune entrée (`eqBrConseil`, `eqBrAttends`, `eqBrCourt`). **Modifiable compte par compte** (choix de l'utilisateur, ensuite : « les branches doivent être modifiables ») :
  − / + autour de la pastille (`eqBrPas`, de T1 à « T4 ou au-delà » = 5), ↺ rend le conseil (`eqCptRetour`) ; la saisie est
  gardée dans `cpt[nom].branche = {c (le conseil), au, man:true, t}`, appliquée dans `eqAutoBranche` (le conseil reste dans
  `R.cons`, dit à côté : « ta saisie · conseil T2 ») ; **un jour de stop aussi** (choix de l'utilisateur, 14 octobre 2026 :
  « je ne comprends pas pourquoi je ne peux pas rentrer des branches manuellement ») : « − » (« Choisir quand même une
  branche ») part de la branche qu'aurait conseillée la journée sans le stop, « + » reste éteint ; le conseil « aucune
  entrée » reste (`R.cons.stop`, fiche `branche:{c:0, t, man:true}`), le report dit « Attends T2 · ta saisie, journée au
  stop », ↺ rend « Aucune entrée » ; **toujours hors du score**. Le Mode Trading lit la branche choisie (« attends T3 (ton choix · conseil T2) », `mtPlanBranche` ; un jour de stop :
  « journée au stop · 1 micro max (conseil : aucune entrée) · attends T2 (ton choix · conseil : aucune entrée) »). La tuile : « Attends T2 → T4 », une pastille neutre
  « Conseil » au lieu des trois niveaux ; chaque compte « Attends T2 » (`.eq-cp-att`) et ses raisons en court (« arbre T1 ·
  prudence : +1 ») ; le détail : l'image de l'arbre et les raisons compte par compte. Son voyant est marqué « i » (« un
  conseil », jamais une couleur de niveau) ; le haut la montre dans « Ton entrée » (« Attends T2 → T4 », `.eq-rp`) ; le sommaire
  note « Tes comptes » sur le clip seul (« 2/2 ») ; l'avis dit « attends T2 », le report « Attends T2 » (« Aucune entrée ·
  journée au stop »), le chemin la rappelle (« Compris », 1 2 3 sans effet). Plus de pastilles T1 – T4 ni d'alerte de branche.
- **Contexte macro** (`eqCalcMacro`, composantes en couleurs pleines) : annonces du jour (chiffre tombé), pétrole (± 3 %
  pèse), poids lourds (poids approximatifs NVDA 9, MSFT 8, AAPL 8, AMZN 5, META 4, GOOGL 4, AVGO 4, TSLA 3 ; −1 %), Asie
  pondérée et MSCI (−1,5 %), semis (SOX −2 %), Fed et taux (attente des fed funds ; 10 ans +8 pb), fil (mots du marché) ;
  pondérées par marché (tableau ci-dessus). News majeure = une annonce forte pas encore tombée (ou depuis moins de 90 / 60
  / 15 min selon ta réponse) ; Calme relatif = deux composantes pesantes ; sinon Dégagé. Les marchés ne comptent que pour
  aujourd'hui et demain. Par annonce forte (réunies par heure, `R.plans`) : je coupe → « tu coupes autour, flat de … à … »
  (5 min avant, 15 après, élargi à la règle news la plus large de tes firmes) ; je réduis → « taille réduite de … à … »
  (15 min avant et après) ; je les trade → « prudence au moment où elle tombe » ; puis les règles news des firmes
  (`mtNewsDe`), seulement pour une annonce à fort impact de l'agenda.

**Le feu** (`eqCalcFeu`) : vert dès 15 / 20 avec moins de 3 rouges, stop sous 10 ou dès 5 rouges, prudence entre les deux.
Il se calcule d'abord sans le clip (`eqPreFeu`, sept paramètres ramenés sur 20 : il règle les conseils du clip et de la
branche), puis avec ; **le feu retenu est le plus sévère des deux** (`eqCalcFeuJour`, `.eq-retenu` l'explique : 8 sur 16 =
10 / 20 en prudence, mais 6 sur 14 sans le clip → stop). Puis **ta forme** (`eqFeuParts` → `{brut, jour, feu, fo}`,
`eqFeuForme`) : en forme, rien ne change ; pas au top, le feu ne dépasse pas la prudence ; pas en état, stop (`S.parForme`
quand elle l'a abaissé : `.eq-retenu.forme` le dit, « Ta forme le limite aujourd'hui ») ; le pré-feu (clip, branche) et le
feu de chaque compte (`eqFeuCompte`) la prennent aussi. Les fiches d'avant gardent leur règle : sur 24 (`eqFeu24`), dix
paramètres dont la branche (v2), neuf dont la tendance (v3), ou les huit sans ta forme (v4). **L'avis** (`eqAvisPropose`) : le feu et la taille ; le marché en six lignes ; tes comptes —
les comptes visés seulement s'il y en a, une ligne chacun jusqu'à 4, au-delà regroupés par conseil identique
(`eqGroupesAvis` : logos empilés, « 17 challenges ») et « Voir compte par compte (N) » (`eqAvisComptesBascule`) ; les
alertes ; le rappel (dynamique et matelas). Modifiable (Modifier / Terminé), `avisAuto`, « Reprendre la proposition ».

**L'écran (16 octobre 2026, « une image vaut mille mots »)** — choix de l'utilisateur sur la planche « L'équation du risque, en
images » (« dans equation faut me refaire ça… c'est trop complexe… il faut que ça soit plus visuel », « réorganise toute la page
dans le style Apple », puis « vas-y avec ta recommandation ») : **un voyant par paramètre**, qui ouvre **sa fiche**, et **le
chemin** pour la faire et la refaire, une question par écran. Plus de roue ni d'anneaux par famille, de lignes de familles à
pastilles, de grille de tuiles dans la page, de menu des niveaux ni de pas à pas d'autrefois : ne pas y revenir. Les douze
paramètres et ta forme en **cinq familles** (`EQ_FAM`) : **Toi** `#FFB89C` pêche abricot (ta forme), **Le marché** `#4D9DFF`
azur (amplitude, retracement, volatilité, tendance au carnet, où on se situe), **Le moment** `#A98BFF` violet (jour, contexte
macro, heure), **Tes comptes** `#F26BC9` magenta (clip size, branche), **À chaque entrée** `#C5CBD5` argent (dynamique,
matelas). Teintes vérifiées (CIEDE2000 ≥ 19 entre familles, ≥ 20 face au rouge, à l'ambre et au cyan ; icônes ≥ 6:1 sur leur
tuile ; la pêche : 20,1 de l'ambre, 23,8 du rouge, 7,1:1 — la planche montrait un havane, trop près de l'ambre et de l'or, et
`#FFB4A2` se lisait comme un rouge clair). **La couleur d'une famille ne va qu'à ses tuiles d'icône** (ni contour, ni liseré, ni
lueur) ; **l'état** (vert pour toi, orange à surveiller, rouge contre toi, gris pour ce qui ne se note pas) va aux pastilles des
voyants, au sélecteur des niveaux, aux lampes du feu et à l'anneau du score. Pas de vert, de rouge, d'ambre, d'or ni de turquoise
comme couleur de famille. **Un seul ordre partout** (`EQ_ORDRE`) : les voyants, le sommaire, ‹ › d'une fiche, le chemin, l'avis,
les réglages experts (groupes rangés par famille).
