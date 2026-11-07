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
# Ma stratégie : la refonte en trois étapes (partie 3)

Demande de l'utilisateur (7 novembre 2026) : « modifier stratégie, c'est compliquée à utiliser et peu pratique et surtout pas
compréhensible pour tout le monde, faut vraiment faire une refonte globale de toute la section (pas du design par contre) ; il faut
qu'un débutant puisse comprendre et l'utiliser facilement et un expérimenté également… je veux voir une réelle différence en terme
d'ergonomie et d'utilisation… simple et efficace mais complet ». Le moteur (lectures, feu, score, fiches, chemin, report, Discipline)
et le design (verre sombre, capsules, gris d'Apple, couleurs d'état) ne changent pas : la page suit maintenant le geste du trader,
dans l'ordre, avec ses mots. Elle remplace, dans les parties 1 et 2, ce qui est dit du haut, du sommaire, de la bascule Tableau /
Le chemin, de « Refaire mon équation » et de la carte d'aide.

## La page, dans l'ordre (`eqRendre`)
`eqGuideHTML()` (seulement s'il est ouvert) → `eqEtape1HTML()` → `eqHautHTML()` → `eqComptesJourHTML()` → `eqVosHTML()` →
`eqAvisHTML()` → `eqHistHTML()`. Trois **étapes**, chacune dans sa carte de verre `.eq-et` (`border-radius:28px`), son en-tête
`eqEtHHTML(n, id, titre, phrase, fait, em, actions)` : le numéro dans un rond gris `.eq-et-n` (#3A3A3C), **✓ quand l'étape est faite**,
le titre `h2` (« Étape n : » pour un lecteur d'écran, `.eq-sr`), sa phrase grise. La numérotation suit la fiche (`eqEtNums`) : sans
forme (une fiche d'avant la forme), « Ton feu » est la 1, « Ton plan » la 2.

1. **Ta forme** (`#eq-e1.eq-et.eq-e1`, `data-nav="eq-e1"`) : « Comment tu te sens aujourd'hui ? Seul toi peux le dire, et elle passe
   avant tout le reste. » et les trois piles (`eqFormeChoixHTML('et')`, `.eq-fq.et`, côte à côte ; au téléphone l'une sous l'autre en
   lignes), chacune avec ce qu'elle fait au feu (« Le feu ne change pas », « Le feu ne dépasse pas Prudence », « Stop : on ne trade
   pas » — en gris ici, la couleur reste au feu). Les piles restent en vue une fois la forme dite (le choix coché, le focus reste dessus).
2. **Ton feu** (`#eq-haut-s.eq-haut.eq-et.eq-e2`, `data-nav="eq-haut-s"`) : « Minotor a lu le marché, l'agenda et tes comptes : voici
   ce qu'il en tire. » ; les trois lampes, le nom du feu (`.eq-titre`, un `p`, `data-f="h-haut"`), sa taille (`.eq-taille2`), **ce
   qu'il veut dire en une phrase, en vue** (`.eq-dit` : `EQ_FEUX[f].phrase`, « Ta forme le limite aujourd'hui ») et, une fois allumé,
   l'anneau du score à droite (`eqScoreAnneauHTML(S, 96)` ; plus d'anneau « 8 sur 9 réglés » avant). Pas allumé : « Pas encore
   allumé · Il s'allume dès que tu as dit ta forme (étape 1) » ; des points notés encore à lire : « Encore N points à lire » et « Les
   régler point par point » (le chemin). Puis **« Ce qui joue aujourd'hui »** (`eqJoueHTML`, `.eq-jq`) : les points notés rangés par ce
   qu'ils font — **Contre toi**, **À surveiller** (une ligne par point : la pastille d'état des voyants, son nom, sa valeur et sa petite
   ligne `eqVoDet`), **Pour toi** (en pastilles courtes) —, dans l'ordre de la page (`eqVoOrdre`) au sein de chaque groupe ; un clic
   ouvre la fiche du point (`eqVoir`). Ni décompte ni seuils : ils restent dans « Comment c'est noté ».
3. **Ton plan, compte par compte** (`#eq-cj-s.eq-cj.eq-et.eq-e3`, `data-nav="eq-cj-s"` ; « Ton plan » seul sans compte actif) :
   « Minotor l'a préparé d'après ta journée. Ajuste avec − et + si tu veux : ça ne vaut que pour aujourd'hui. » ; à droite « Ton
   point de départ » et **« Comptes visés · N »** (autrefois « Reporter sur N comptes ») ; puis la question mini / micro s'il le faut,
   **les quatre réponses** (`eqReponsesHTML`, descendues du haut : **Ta taille**, **Quand entrer** — « de la 2e à la 4e séquence,
   selon le compte · plus tard = plus sûr », ou « après la 2e séquence » —, **Le mouvement à attendre** — « ton amplitude :
   attends-le avant d'entrer » —, **Tes heures**), le tableau (colonnes **Taille du jour · Quand entrer (T1 → T4) · Mouvement à
   attendre · Feu** ; au téléphone Taille · Entrée · Mouvement), et **au bas, `eqFinHTML` (`footer#eq-fin.eq-fin`)** : « Valider mon
   plan » (l'or), « Il ira sur tes 6 comptes et dans ta Discipline · Choisir mes comptes », **« Repartir de zéro »** (autrefois
   « Refaire mon équation » ; la fenêtre de confirmation « Repartir de zéro ? ») ; validé, son état « Validé à 08:42 ».

Ensuite **« Pourquoi ce feu »** (`eqVosHTML` : `section#eq-vos-s` = la bande `eqVosBarreHTML` + les voyants) : le titre (`h2#eq-vos-h`),
« Les points que Minotor a lus. Un clic ouvre la fiche d'un point. », **la légende des pastilles** (`.eq-vos-leg` : pour toi, à
surveiller, contre toi, hors de la note), la stratégie, « Comment c'est noté », **« Me guider point par point »** (le chemin, toujours
là), les sources. Les familles gardent leur section (`#eq-f-…`) mais ne sont plus des étapes du rail (plus de `data-nav`).

## La barre du haut et le rail
- **La barre** (`eqBarreHTML`) : plus de bascule Tableau / Le chemin ; **« Comment ça marche »** (`.eq-aide-b`, `eqGuideBascule`) et
  **« Mes réglages »** (`.eq-strat-b`, autrefois « Ta stratégie » : dans « Ma stratégie », deux fois le même mot ne disait pas ce que
  faisait le bouton) ; en icônes quand la place manque (1 180 px et moins, ou avec la pastille « Stratégie par défaut »).
- **Le rail** (`eqNavHTML`) : **1 Ta forme** (✓ dite) · **2 Ton feu** (son point et son nom) · **3 Ton plan** (✓ validé) ·
  **Pourquoi ce feu** (le score quand le feu est allumé) · L'avis · Historique ; le numéro dans un petit rond `.eq-nv-n`. La première
  étape est `eqNavPremier()` (`eq-e1`, ou `eq-haut-s` sans forme). **« Valider mon plan » collant** à droite tant que le bas de
  « Ton plan » (`#eq-fin`) n'est pas à l'écran (`EQ.finVu`, IntersectionObserver ; caché sous 860 px comme avant).
- **Le chemin** (`eqMode('pas')`) reste entier : « Me guider point par point » (dans « Pourquoi ce feu » et dans « Comment ça
  marche »), « Les régler point par point » (étape 2), « Repartir de zéro ». Sa barre et celle d'une fiche disent **« ‹ Ma stratégie »**
  (autrefois « ‹ L'équation ») et « ‹ Pas à pas » depuis le chemin.

## « Comment ça marche » (`eqGuideHTML`, `section#eq-guide.eq-guide`)
En tête de page, **ouvert de lui-même une fois** (`EQ.guide` à l'ouverture tant que `data.eqProfil.aide` n'est pas écrit — aussi pour
les membres qui avaient déjà une stratégie : il présente la refonte ; la première fois, après les questions de « Mes réglages »), puis
à la demande (la barre du haut). Il remplace la carte d'aide du plan (`eqAideHTML`, « Ton plan est prêt », retirée). Dedans : une
phrase (« Chaque jour avant de trader, Minotor lit le marché, l'agenda et tes comptes, et te prépare un plan. Toi, tu fais trois
choses. »), **les trois étapes** en cartes numérotées (Dis ta forme · Lis ton feu — Vert : ta taille normale, Prudence : demi-taille,
tes setups les plus clairs, Stop : tu ne trades pas · Valide ton plan), puis **« Les mots à connaître »** (`eqMotsListe`, ceux de la
stratégie du jour seulement : le feu, micro / mini avec ce que vaut un point du marché, séquence T1 → T4 et ses règles d'entrée quand la
stratégie a un arbre, amplitude, les règles d'entrée — dynamique, matelas, ou celles d'une autre stratégie —, retracement, volatilité,
prime time, annonce forte et « à plat »), **ouverts sur ordinateur, repliés au téléphone** (`EQ.motsOuv`, `eqMotsBascule`). « Compris »
ou × (`eqGuideFin`) écrit `eqProfil.aide` et rend le focus à la première étape ; « Me guider point par point » ouvre le chemin.

## Les mots, partout dans la section
« L'équation » ne se dit plus à l'écran (les identifiants du code restent `eq*`, `ouvrirRituel`) : « Ton plan disait », « Tes plans
passés », « Ce que Minotor regarde », « Minotor en tire ses seuils », « ton plan reste gardé », l'historique « Tes journées » et
« N plans sur 30 jours », la stratégie d'origine « de Minotor », la règle de Discipline « La taille de ton plan, jamais plus » (les
règles déjà créées gardent leur texte). « Ta stratégie » (le bouton, le titre de la configuration, les messages « gardée dans… »)
devient « Mes réglages » ; la première question reste « Quelle est ta stratégie ? » et la valeur interne `baseSrc` reste
`'Ta stratégie'`.

## Rien ne saute sous le doigt
Un réglage du plan peut changer ce qui joue aujourd'hui, plus haut (un clip trop gros passe « contre toi ») : `eqRendre` garde la
commande touchée à la même place de l'écran (la page se décale d'autant ; si la commande disparaît, comme un ↺, une voisine de sa ligne
sert de repère : `.eq-pl-r`, `.eq-cp`, `.eq-dep-l`, `.eq-rp`).

## Le guidage du jour et la décision expliquée (7 novembre 2026, le même jour)
Demande de l'utilisateur, après la refonte : « en fait il faut que chaque jour, ça guide pas à pas à travers les différentes étapes
selon la stratégie mise en place, et l'avis du jour explique justement la décision finale ».
- **Chaque jour, le pas à pas d'abord** : à l'ouverture (`eqOuvrir`), aujourd'hui, avec une stratégie et un plan pas encore validé,
  Ma stratégie s'ouvre en mode pas à pas sur **l'accueil de ta préparation** (`EQ.chIntro`, `eqChIntroHTML`, `.eq-chp-in.intro`) —
  « Ta préparation d'aujourd'hui », « On prépare ta séance, étape par étape », ta stratégie (« Ta stratégie : Contrarien Minotor »),
  combien de lectures Minotor a déjà prêtes ; à droite **les étapes de ta stratégie par famille** (celles que `eqCheminEtapes` suit :
  ses lectures notées et ses indications, ses règles d'entrée ; un clic mène à la première de la famille) et, au bout, « L'avis du
  jour » ; **« Me guider ainsi chaque jour »** (`button.eq-sw[role=switch]`, l'interrupteur d'iOS, `eqGuidageBascule` →
  `data.eqProfil.guidage`, vrai d'office). Pied : « Voir la page » et **« Commencer »** (Entrée ou →, `eqChCommencer` : ta forme,
  étape 1). Puis les étapes une à une, comme avant (« C'est juste », « Continuer »…). Le plan validé, le guidage éteint, un autre
  jour ou la première fois (avant les questions de « Mes réglages ») : la page, comme avant ; « Me guider point par point » reste à
  un clic. Le guidage tient lieu de « Comment ça marche » (l'explication attend la page). **Les tests le coupent**
  (`window.JD_GUIDE_JOUR = false`, `base.mjs`, comme le moment du certificat) ; `eqjour.mjs` le rallume.
- **La fin du pas à pas = l'avis du jour** (`eqCheminHTML`, `fin`) : « L'avis du jour · La décision du jour », le feu, sa taille, sa
  phrase en vue, le score ; puis **la décision expliquée** (`eqDecision` / `eqDecisionHTML({plan:'cartes'})`, `.eq-dc`) —
  **Pourquoi ce feu** : ta forme (« Tu es en forme : ta forme ne limite pas le feu »), **le score face aux seuils de ta stratégie**
  (« Les 8 points notés font 13 sur 20 : entre 10 et 15, c'est la prudence » ; le stop par les rouges, le vert empêché par un rouge,
  la journée sans la taille, `eqStrat().feuVert / feuStop / feuRV / feuRS`), chaque point contre toi puis à surveiller avec ce que
  Minotor a lu (`eqVoDet` ; un clic ouvre sa fiche, `eqDcVoir` : depuis le pas à pas, « ‹ Pas à pas » y ramène), ce qui est pour toi
  en une ligne, les indications — ; **Ce que tu fais aujourd'hui** : les quatre réponses du plan (cartes) et les règles d'entrée de ta
  stratégie. Le bilan d'avant (`.eq-ch-bil`) ne reste que pour une fiche dont le feu n'est pas allumé. La barre des étapes dit
  « L'avis » au bout. « Valider mon plan » ramène à la page, plan validé.
- **L'avis du jour de la page** l'explique aussi : `eqDecisionHTML({k:'-av'})` sous le verdict (`eqAvisZoneHTML`), avec ce que tu
  fais en lignes (`eqDecision().D` : « Demi-taille : 1 micro au plus par trade, compte par compte », « Quand entrer : T2 sur tes
  challenges, T3 sur ton financé et T4 sur ton live — plus tard, plus sûr », « Le mouvement à attendre : au moins 65 pts (jusqu'à
  75 pts selon le compte) avant d'entrer », tes heures, l'annonce et « à plat », « À chaque entrée : dynamique et matelas, sinon pas
  d'entrée » ; un jour de stop : « Aujourd'hui, tu ne trades pas »). Le texte gardé de l'avis (`eqAvisPropose`) ne change pas.
- Test : `eqjour.mjs` (1440 900, 390 844, 360 740 : l'accueil, ses familles et l'interrupteur, Entrée, la touche 1, → jusqu'au bout,
  la décision et ses raisons, une raison qui ouvre sa fiche et « ‹ Pas à pas », « Valider », la page qui explique la même décision,
  le plan validé qui ouvre la page, le guidage éteint puis rallumé, « Voir la page » ; 40 px au doigt, rien qui déborde).
- **À valider avec l'utilisateur** : le pas à pas chaque matin tant que le plan n'est pas validé (12 étapes pour Contrarien Minotor,
  chacune d'un « C'est juste ») ; l'interrupteur sur l'accueil ; les seuils du feu dits dans l'avis (la page les gardait dans
  « Comment c'est noté ») ; la décision expliquée aussi dans l'avis de la page.

## Tests
`equation.mjs` (le guide ouvert la première fois, « Compris », la barre qui le rouvre ; le rail des étapes ; les trois étapes et leur ✓ ;
« Repartir de zéro » ; la page avec 36 comptes sous 4 800 px sur ordinateur, 10 000 au téléphone (la décision expliquée comprise), sans le guide), `eqplan.mjs` (l'ordre
de la page, les réponses dans l'étape 3, l'ordre du clavier du plan, « Comptes visés · 6 », le guide à la place de la carte d'aide, un +
au téléphone qui ne fait rien sauter même quand « Ce qui joue » change), `strategies.mjs`, `planreel.mjs` ; `apple.mjs` admet les
pastilles d'état de « Ce qui joue », de la légende et du guide.

**À valider avec l'utilisateur** : le guide ouvert une fois pour tous ; « Ce qui joue aujourd'hui » sous le feu (un rappel des voyants,
rangé par effet) ; les réponses descendues dans « Ton plan » ; « Valider mon plan » au bas du plan ; la phrase du feu en vue ; « Mes
réglages » ; « Repartir de zéro » ; la bascule Tableau / Le chemin retirée de la barre ; les mots du guide.

## Dans la page, plus en plein écran (7 novembre 2026)

Demande de l'utilisateur : « la section Ma stratégie ne doit pas être en plein écran ». `#eq` reste un élément fixe (son code, son
défilement, ses écrans intérieurs ne changent pas), mais **sous la barre du haut et sa bande défilante, à côté du menu** :
- **Le cadre** (fin d'`equation.css`, nouveau design seulement ; l'ancien thème garde l'écran entier) : `--eqp-t/l/r/b` sur `html.v2` —
  au-delà de 1 200 px, un panneau de verre aux mêmes marges que le menu qui flotte (12 px sous la bande, `--v-side` + 12 px à gauche,
  12 px à droite et en bas, bordure `--lg-filet`, 20 px de rayon ; menu fermé, `v2-side-off`, 12 px à gauche) ; en dessous, toute la
  largeur sous la barre (le menu y est un tiroir qui s'ouvre par-dessus). **z-index 85** : la barre (100), la bande (99) et le menu
  (90) restent au-dessus et cliquables. Les écrans qui couvraient tout — les questions de départ (`.eq-cfg`), les réglages experts
  (`.eq-st`), le message du bas (`.eq-toast`) — suivent le même cadre.
- **Les seuils larges suivent la section** : `#eq{container:eqp/inline-size}` et les blocs de 1 560, 1 180, 1 100 et 1 000 px
  (`equation.css`, et 1 100 px de `strategies.css`) sont des `@container eqp` ; ceux du téléphone (860 px et moins) restent des
  `@media` (sous 1 200 px, la section a toute la largeur). Un `container-type` ne déplace pas les écrans fixés de l'intérieur (vérifié).
- **Les voyants d'une même rangée ont la même hauteur** : `.eq-vos` en `align-items:stretch`, les familles en `auto 1fr` (plus
  étroite, un nom passait sur deux lignes et sa tuile dépassait celles de la famille voisine).
- **Le menu** : ouverte, « Ma stratégie » s'allume dans le menu et le fil d'Ariane de la barre le dit (`eqNavActif`, puis
  `window.jdNavMaj` de `design/v3.js`, qui replace le repère qui glisse et le fil) ; fermée, l'entrée de la vue d'en dessous revient.
  **Le menu mène ailleurs** : `switchView` est enveloppé — la section se ferme d'abord (ce qui n'était pas enregistré l'est).
  `#eq` est une `region` (plus un `dialog` modal) ; Échap la ferme toujours.
- **Corrigé le même jour** (« gros bug quand j'ouvre ma stratégie » ; « quand j'ouvre le Mode Trading, ma stratégie bug ») :
  la page défilée, `body` en `overflow:hidden` devenait le conteneur de défilement de la barre collante — la barre du haut et sa bande
  sortaient de l'écran, l'accueil paraissait au-dessus de la section : **seul `html` fige la page** (`html.v2.eq-actif body` garde
  `overflow-y:visible`, `overflow-x:clip`) et **la vue d'en dessous se cache** (`.view.active` en `visibility:hidden`). **Le Mode
  Trading** : `assistant.css` pose la section au-dessus de lui (2250) quand il l'ouvre (`mtEquation`) — elle y reprend l'écran entier
  (`html.v2.mt-actif #eq`, inset 0) ; ouvert par le menu, l'accueil, la palette ou une notification pendant que la section est dans la
  page, `mtOuvrir` (enveloppé au `DOMContentLoaded`, après les modules du Mode Trading) la ferme d'abord.
- Tests : `equation.mjs` (« la section s'ouvre dans la page » ; la journée centrée dans la section, les marges de 1 878 px mesurées
  dans la section ; les budgets de hauteur d'un ordinateur ×1 440 / largeur de la section), `eqjour.mjs`, `planreel.mjs`,
  `strategies.mjs`, `adresses.mjs`, `swing.mjs`.
