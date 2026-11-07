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
# L'équation du risque et ses stratégies (partie 2 sur 2)

**Depuis le 7 novembre 2026, la page suit trois étapes (ta forme, ton feu, ton plan compte par compte) : voir la partie 3,
`equation-3.md`, qui remplace ce qui est dit ici du haut, du sommaire, de la bascule Tableau / Le chemin, de « Refaire mon équation »
et de la carte d'aide.**

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

- **La tête collante** `.eq-tete` : la barre (à gauche **le taureau de Minotor** `.eq-sceau`, comme dans le Mode Trading
  `.mt-sceau` — remarque de l'utilisateur, 15 octobre 2026 : « pourquoi dans la page équation du risque le logo disparaît »,
  puis « fais comme ce que t'as fait sur Mode Trading » ; il reste au téléphone —, « Ma stratégie » (le nom de la page depuis le 25 octobre 2026) et l'heure de Paris ;
  journée ‹ › au milieu — sous 420 px la date en court, « ven. 16 oct. » (`.eq-dc`) ; colonne de droite
  `minmax(max-content,1fr)` : les actions gardent leur ligne, jamais par-dessus la journée ; avec la pastille « Stratégie par
  défaut », les boutons passent en icônes sous 1 560 px, et la pastille se réduit à « Régler » sous 1 180 px ; sur téléphone,
  sous 860 px, la journée descend au début de la page `.eq-jour-m` ; à droite « Ta stratégie » et **Tableau · Le chemin**
  `.eq-rail`, `eqMode`) et **le sommaire** `.eq-nav` : le feu (score, retour en haut), une pastille par famille (son point,
  son sous-score — « avant le feu » pour Toi, un cadenas pour « À chaque entrée » — et ses niveaux, `eqLvHTML`), L'avis,
  Historique. Clic → `eqSection` (défilement, focus sur le titre de la section ; depuis une fiche ou le chemin, l'équation
  revient d'abord) ; la pastille de la section lue s'allume (IntersectionObserver sur `#eq`, `eqNavSuivre`, `eqNavMaj` ; après
  un clic, `EQ.navLock` tient la pastille jusqu'au prochain geste du trader ; en bas de page, l'historique). Le haut passé,
  « Valider mon plan » reste à droite du sommaire (`.eq-nav-d`, tant qu'il n'est pas validé). Sur téléphone, rail qui
  défile (fondus).
- **Le haut** `#eq-haut-s` (`eqHautHTML`) : à gauche **le feu en trois lampes** (`eqFeu3HTML`, `.eq-feu3` : rouge, ambre,
  vert, celle du jour allumée), « Ton plan du jour » (« de demain », « du » et la date), le feu en titre (« Prudence » ; « Ta forme d'abord » tant qu'elle n'est
  pas dite, « Encore N à régler », « Pose ton équation »), la taille (« Demi-taille » ; sa phrase en bulle), puis **la question
  de ta forme** tant qu'elle n'est pas dite (`eqFormeChoixHTML`), puis, sur toute la largeur, **les quatre réponses du plan** (`eqReponsesHTML`, voir « Ton plan du
  jour » plus bas ; les pastilles d'avant, `eqHautPucesHTML` / `.eq-hpp`, sont retirées) et, quand ta forme ou la
  journée seule a retenu le feu, sa phrase (`.eq-retenu`, `.forme`) ; à droite **le score dans l'anneau d'Activité**
  (`eqScoreAnneauHTML`, `.eq-sa` : à la couleur du feu, `EQ_AN` ; tant qu'il manque des paramètres, combien sont réglés, en
  gris), **« Valider mon plan »** (la seule action principale), « Il ira sur tes N comptes et dans ta Discipline » et « Choisir
  mes comptes » (`eqHdTexteHTML` ; `eqRepVoir` : la page va à « Ton plan, compte par compte » et déplie le choix), et **« Refaire
  mon équation »** (`.eq-refaire`, capsule de verre). Dans « Pourquoi ce feu », au-dessus des voyants depuis le 31 octobre 2026
  (`eqVosBarreHTML`) : la pastille de la stratégie, « Comment c'est noté » (`.eq-info`, `eqRegleBascule`,
  `EQ.regleOuv`, `aria-expanded` → `#eq-regle` : les trois feux et leurs seuils, le décompte, la règle, ta forme comprise),
  « Régler pas à pas » (le chemin) tant que des paramètres attendent, et les sources (pastilles : l'heure en vue, la source en
  bulle ; une source muette en orange).
- **Les voyants** (`eqVoyantsHTML`) : une section par famille (`section.eq-fv#eq-f-<famille>`, côte à côte tant qu'elles
  tiennent : son icône — sa phrase `eqFamDit` en bulle —, son nom, ses points « 6/10 points », « avant le feu », « hors de la
  note »), **un voyant par paramètre** (`button.eq-vo#eq-vo-<id>`, `eqVoyantHTML` ; état `e-n0` / `e-n1` / `e-n2`, `e-x` à
  régler, `e-l` non négociable, `e-i` un conseil ou une indication) : le symbole sur la tuile de sa famille (ta forme : sa
  pile), la pastille d'état au coin (`.eq-vo-e` : ✓ vert, ! orange, × rouge, un cadenas, « i »), son nom, son mot en grand
  (« Limite », « 1 micro », « À dire »), une petite ligne (`eqVoDet` : « seuil 65 pts », « ta saisie », ce que dit ta
  forme…) ; « Nouveau » sur ta forme tant qu'elle n'a jamais été dite ; son libellé accessible dit tout (« Amplitude : Limite
  (seuil 65 pts) — à surveiller, 1 point sur 2. Ouvrir sa fiche »). Deux par ligne sous 860 px. Un clic = sa fiche.
- **La fiche d'un voyant, en pleine page** (`eqVoir(id)` → `main#eq-vf.eq-vfp`, `eqVfHTML` ; remarque de l'utilisateur, 16
  octobre 2026 : « je pense que c'était mieux en pleine page » — la feuille par-dessus l'équation « sautait » d'un paramètre à
  l'autre, recentrée sur sa nouvelle hauteur ; ne pas revenir aux fenêtres) : elle prend la place du tableau, sous la barre du
  haut ; **sa barre** (`eqVfNavHTML`, `.eq-chn.eq-vfn`) : « ‹ L'équation » (`[data-f=vf-x]`, « ‹ Le chemin » quand on vient du
  chemin, `EQ.voirRetour`), les treize voyants en traits rangés par famille à la couleur de leur état (`[data-f=vfp-<id>]`,
  `eqVoirAller`), la famille et son rang (« 2 sur 5 »), ‹ › (← →, `eqVoirDe`) ; Échap ou « ‹ » ramènent au tableau à l'endroit
  quitté (`EQ.scTab`), le focus sur le voyant. Dedans **la tuile** (`eqTuileHTML(id, i, page)`, la même anatomie pour tous ; en
  pleine page `.eq-t.page` : `.eq-t-top` en deux colonnes — à gauche `.eq-t-a`, le nom, la valeur et les niveaux ; à droite
  `.eq-t-b`, ce que Minotor voit ; ta forme : ce qu'elle fait au feu, `eqFormeEffetHTML` ; dessous, sur toute la largeur, les
  comptes, « Note » et « Détail » ; une colonne sous 860 px) : l'en-tête (icône, nom, badge source / « Ta saisie ↺ » `eqRetour` /
  « Relu » — sa bulle dit d'où vient la donnée et son heure), la valeur en grand et sa pastille d'état (« Conseil »,
  « Indication » pour ce qui ne se note pas) ; **« Lu pour toi »** (`.eq-lu`, `eqLuTitre` — « Ta saisie · Minotor lisait
  … », « Ce que Minotor voit » — : **l'instrument du cockpit**, `eqInstr` → `figure.eq-ins.i-<id>` : pistes d'Apple
  `eqPisteHTML` à repères, la journée de 8 h à 22 h `eqJourneeHTML` avec tes fenêtres, ton prime time et les annonces…, et la
  phrase qui le lit) ; **les trois niveaux en sélecteur segmenté d'Apple** (`.eq-seg3` > `.eq-s3.n{0,1,2}`, `role=radiogroup`,
  `eqNivChoisir` ; ← → d'un niveau à l'autre sans changer de paramètre ; « Retirer ton niveau » `.eq-n-x` pour un niveau tapé
  sans lecture automatique) ; ce qui lui est propre (les comptes et leurs réglages, les comptes linkés, la macro composante
  par composante — leur phrase en bulle) ; puis « Note » (le champ s'ouvre à la demande, `eqNoteOuvre`) et **« Détail »**
  (`eqDetail`, `#eq-det-<id>` toujours dans la page, `hidden` replié : **le pourquoi en entier** `.eq-pq`, d'où vient la donnée
  et son heure `.eq-t-src`, puis barres ATR, jauges du retour, courbe de l'indice, deux jours, échelle des niveaux, jours de la
  semaine, P&L par heure, liste macro, le calcul du seuil de chaque compte, l'image de l'arbre). Une tuile sans lecture
  automatique garde sa consigne en vue (`.eq-pq.vide`). **Les lignes par compte** : le calcul (« base 60 × live 1,2 × … ») en
  bulle sur le nom ; en vue seulement ce qui demande l'attention (une saisie face au conseil, une annonce forte dans la
  fenêtre, `.eq-cp-s.al`) ; un groupe linké, sa phrase en bulle. Ta forme : ses trois piles ; un conseil ou une indication :
  la pastille, sans choix ; dynamique et matelas : leur règle et, à droite, leur séquence (`eqLockHTML(id, page)`, `.eq-lock`,
  `.eq-lock-v`, l'image de l'arbre).
- **Le chemin, en pleine page** (`eqMode('pas')` → `main.eq-chm.eq-chp`, `eqCheminHTML` ; choix de l'utilisateur : « il faut que
  je puisse refaire le chemin de l'équation du risque », puis, 16 octobre 2026 : « il y a des bugs sur le popup de l'équation, ça
  saute quand je change d'étape » et « c'était mieux en pleine page ») : il prend la place du tableau ; **rien ne saute d'une
  étape à l'autre** — la page part de son haut, la barre des étapes reste sous la barre du haut, la question au même endroit,
  la barre d'action collée en bas de l'écran (`.eq-chp-pied`, sticky : « Précédent » à gauche, les touches au milieu, l'action
  à droite) ; une étape nouvelle paraît en fondu (`.neuf`, l'opacité seule ; `eqRendre` compare la vue `EQ.vueR`) ; aucune
  fenêtre ne rejoue son entrée. **Une question par écran**, dans l'ordre de la page (`eqCheminEtapes` : ta forme, les cinq du
  marché, les trois du moment, le clip et la branche, puis « À chaque entrée » — dynamique et matelas ensemble —, douze
  étapes) ; **la barre des étapes** (`eqChNavHTML`, `.eq-chn` : « ‹ L'équation » `[data-f=ch-x]`, puis une suite de traits par
  famille, son nom au-dessus avec son point, l'étape montrée plus haute et cerclée de blanc, une étape réglée à la couleur de
  son niveau, « Ton feu » au bout ; un clic y va, `eqPasAller` ; au téléphone, le rail défile, la famille montrée au milieu,
  `eqChnCentrer`) ; **à gauche la question** (`.eq-chp-q` : la famille et « étape 3 sur 12 »), **à droite ce que Minotor voit**
  (`.eq-chp-v` : l'instrument ; ta forme : ce qu'elle fait au feu ; dynamique et matelas : leur séquence) ; au téléphone l'un
  sous l'autre, ce que Minotor voit juste sous la question (avant les niveaux ; ta forme garde ses cartes d'abord) ; la question (« Comment tu te sens aujourd'hui ? » pour ta forme), ce qu'elle veut dire
  (`EQ_CH_DIT`), **ce que Minotor lit** (« Minotor lit : Limite », `.eq-ch-lit`), **les trois niveaux en grandes cartes**
  (`eqSeg3HTML(…, 'ch')` : la touche 1 2 3, le symbole de l'état dans son disque, le niveau et ce qu'il veut dire — « contre
  toi », « à surveiller », « pour toi » ; ta forme en grandes cartes, 1 = en forme), les comptes regroupés par conseil
  (`.eq-ch-cpt`) et « Régler compte par compte » (`eqChVoir` : la fiche du voyant, « ‹ Le chemin » ramène à l'étape) ; dynamique et matelas : leur règle et « Ajouter à ma Discipline » (`.eq-ch-lk`).
  L'action : **« C'est juste »** confirme une lecture automatique, « Continuer » un niveau choisi, « Passer » laisse à régler,
  « Compris » pour un conseil, une indication ou les règles d'entrée ; « Précédent ». Un niveau choisi passe à l'étape
  suivante (260 ms, pas en mouvement réduit) ; → ou Entrée la suivante, ← la précédente, Échap l'équation. Il s'ouvre sur le
  premier paramètre noté encore à régler (ta forme d'abord), sinon sur ton feu. **La fin** : ton feu (lampes, titre, taille,
  anneau), le bilan en lignes (`.eq-ch-bil` : pour toi, à surveiller, contre toi, à régler, hors de la note — chaque groupe avec
  les symboles de ses paramètres dans les tuiles de leur famille, `.eq-ch-ics`), **« Valider
  mon plan »** (`eqChPoser` : le tableau revient, le plan validé ; une fois validé, « Voir mon plan » ; dessus, les quatre
  réponses du plan) et **« Revoir une étape »**
  (`eqChRevoir`, `EQ.chRev` : chaque étape et son état, un clic y retourne). Un lecteur d'écran entend chaque étape
  (`eqChAnnonce` → `#eq-vif`) ; le focus va au titre de l'étape (`eqChFocus`).
- **Refaire mon équation** (`eqRefaire`, à la place de « Repartir de zéro » ; remarques de l'utilisateur : « quand j'appuie
  sur le bouton poser à nouveau il se passe rien, je peux pas repartir de zéro », 15 octobre 2026, puis « je peux toujours pas
  refaire mon équation », 16 octobre) : `jdConfirmer` en rouge, puis `eqEffacerFiche` — la fiche du jour s'efface (ta forme,
  les niveaux, les notes, les réglages par compte, l'avis), ce qu'elle avait reporté sur les séances aussi quand la séance le
  dit encore (`eqDereporter` ; une séance que le report avait créée et qui ne porte plus rien s'efface), la case « Équation du
  risque » de la Discipline se décoche si la pose l'avait cochée (`eqDecocherDiscipline`) ; les comptes visés restent choisis,
  Minotor relit le marché et **le chemin repart de ta forme**. Une équation pas encore commencée : le chemin, directement.
  **Validé** (dès lors, chaque réglage s'enregistre et se reporte sur les comptes visés, `eqToucher` → `eqEcrire` →
  `eqReporter` ; avant, rien ne part) : « Valider mon plan » laisse la place à son état (`eqPoseeHTML` : « Validé à 09:12 »,
  « Reporté sur 3 comptes · Discipline cochée » ; « Tes changements s'enregistrent d'eux-mêmes » en bulle).
- **Tes comptes aujourd'hui** (`eqComptesJourHTML`, `#eq-cj-s`) est devenu le 31 octobre 2026 **« Ton plan, compte par
  compte »**, sous le haut (voir « Ton plan du jour » plus bas ; les pastilles d'avant, `eqCjVals`, sont retirées). Restent :
  une ligne par compte visé (un groupe linké en une ligne), 6 puis « N autres » (`eqCjBascule`, `EQ.cjOuv`), **« Reporter sur
  N comptes »** (`[data-f=cj-rep]`, `aria-expanded`) qui déplie le choix des comptes (`eqReportHTML` : par phase, les groupes
  linkés d'un clic, au-delà de huit comptes les visés seulement).
- **Ton plan face au réel** (`eqPlanReel(k)`, `eqPlanReelLigne` ; une des idées de la synchro Tradovate choisies par
  l'utilisateur, 18 octobre 2026 : « l'Équation du risque compare aussi ton plan au réel : Plan tenu : taille ✓, horaires ✓, 1
  trade hors fenêtre ») : ce que l'équation de ce jour-là a dit, face aux trades du jour (les carnets, relevé ou synchro ;
  heure de Paris ; une position compte pour un trade, `dsvPositions` de `verif.js`), pour chaque compte visé qui a tradé
  (sinon ceux qui ont tradé) — **la taille** (la valeur posée dans la fiche, `f.cpt[nom].clipsize.val` : ta saisie, sinon le
  conseil ; dans le contrat de ta stratégie, un mini vaut dix micros ; une journée au stop — le feu, ou une taille à 0 —
  « journée au stop · N trades », et rien d'autre ne se lit), **les horaires** (la fenêtre du compte dans la Discipline,
  sinon les heures de ta stratégie ; l'heure d'entrée de chaque position), **les annonces fortes** (de l'agenda,
  `dsvAnnonces` ; tu coupes : à plat de 5 min avant à 15 min après, élargi à la règle news de la firme ; tu réduis : la
  moitié de ta taille au plus de 15 min avant à 15 min après ; tu les trades : rien). « Plan tenu » (le vert d'une règle
  tenue), « Plan tenu en partie » (orange), « Plan pas tenu » (rouge), puis chaque point en pastille grise — la coche verte
  s'il est tenu (« taille », « horaires », « à plat pendant CPI »), la croix rouge sinon (« 3 micros à 15:51 », « 1 trade hors
  fenêtre », « position ouverte pendant CPI ») —, le détail dans sa bulle (au clavier aussi), « pour l'instant » aujourd'hui.
  **Où** : sous chaque compte de « Ton plan, compte par compte » (un groupe linké : le moins tenu de ses comptes, « selon le
  compte » s'ils diffèrent) et son décompte (« 3 comptes · plan tenu sur 1 / 3 pour l'instant ») ; **le débrief** de la
  séance (« Ton équation », et son texte prêt : « Ton équation : plan tenu en partie — tenu : … ; pas tenu : … ») ; **le Mode
  Trading** (sous « Ton plan » de chaque compte, `PL.reel` lu une fois par `mtB_comptes`). Rien n'est écrit. Styles `.eq-pr`
  d'`equation.css`, hors de `#eq` (le débrief et la salle les reprennent). À valider avec l'utilisateur : « je réduis » lu
  comme la moitié de la taille du jour au plus. Test : `planreel.mjs` (1440 900, 390 844).
- **La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 15 octobre 2026 : « simplifie sans rien enlever… dans le
  fond c'est super bien, mais dans la forme c'est encore un peu trop confus, il y a un peu trop d'explications ») : la page
  montre les voyants (le mot et l'état) ; chaque explication reste à un clic (la fiche, « Comment c'est noté », « Détail »)
  ou dans une bulle (`data-tip`) doublée d'un texte pour lecteur d'écran (`.eq-sr`, visuellement
  caché ; `#eq [hidden]` cache vraiment). Ne pas remettre en vue les trois feux et leurs seuils, le décompte, les pourquoi, les
  calculs par compte ni les phrases des familles. Test : bloc « La forme simplifiée » d'`equation.mjs` (rien de tout cela en
  vue à l'ouverture, chaque chose retrouvée à sa place, ligne `MESURE` : texte visible et hauteurs).
- **L'avis du jour, en images** (`eqAvisHTML` → `eqAvisZoneHTML`, que reprend aussi `eqMajAvis` quand une note change ; les
  colonnes de texte d'avant, `eqAvisCorpsHTML` et « Lire les explications », sont retirées ; remarque de l'utilisateur, 16 octobre 2026, capture des trois colonnes de texte
  d'avant à l'appui : « ça n'a rien changé, je t'avais demandé de rendre ça plus visuel » ; ne pas revenir aux colonnes de
  texte) : **le verdict** (`eqAvvVerdictHTML`, `.eq-avv-v` : le feu en trois lampes côte à côte, son nom et le score ; « Ta
  taille » en quatre crans — taille normale les quatre en vert, demi-taille deux en ambre, aucun un jour de stop —, la phrase
  du stop ; « Ta forme le limite aujourd'hui ») ; puis trois cartes (`.eq-avv-g` : ta lecture et ta journée côte à côte, tes
  comptes dessous ; une colonne sous 860 px) — **Ta lecture du jour** (`eqAvvLectureHTML` : les paramètres notés en traits à la
  couleur de leur état dans l'ordre de la page, « 4 pour toi · 2 à surveiller · 2 contre toi », ta forme et la tendance — une
  indication — en pastilles, puis **contre toi** et **à surveiller** en lignes (la tuile de la famille, le nom, sa petite ligne
  `eqVoDet`, le niveau en pastille d'état) et **pour toi** en pastilles ; la phrase entière de chaque paramètre dans la bulle,
  `eqLigneParam` ; un clic ouvre sa fiche), **Tes comptes** (`eqAvvComptesHTML` : une carte par compte — au-delà de quatre, une
  par conseil identique, « Voir compte par compte (N) » déplie tout dans une liste qui défile, `.eq-avv-as.long` — avec quatre
  pictogrammes : la taille en carrés (`.eq-avv-sq`, au vert jusqu'au conseil), la branche à attendre sur T1 → T4
  (`.eq-avv-br`, un conseil), le seuil d'amplitude, les heures sur la journée ; le point de son feu), **Ta journée**
  (`eqAvvJourneeHTML` : la frise de 8 h à 22 h en grand — tes heures, ton prime time, « à plat » en rouge sombre plein et
  « taille réduite » en ambre sombre plein autour d'une annonce, l'annonce forte et son heure, maintenant —, sa légende, les
  alertes — l'heure de chaque annonce forte en pastille, ce que tu fais autour, les règles news des firmes ; les autres alertes,
  `eqAlertes({sansPlans:true})` — et le rappel des deux règles d'entrée, en pastilles). Le texte proposé (`eqAvisPropose`)
  reste celui qu'enregistre la fiche et que « Modifier » réécrit ; un avis écrit par le trader s'affiche en tête, tel quel
  (`eqAvvMotHTML`, « Ton avis »), les images dessous ; pas encore d'avis : ce qui manque en tuiles (un clic ouvre la fiche) et
  la piste de ce qui est réglé (`eqAvvAttenteHTML`). La phase d'un compte n'est plus une couleur : Financé et Live en pastille
  grise (`.eq-ph`).
- **Au style d'Apple** : la capsule teintée d'or d'Apple pour l'action principale (`.eq-go`, `.eq-nav-go`, `.eq-ch-b.or`,
  `.eq-pil.or` : « Valider mon plan », « C'est juste », « Continuer »…), les autres en capsules et boutons ronds de verre ;
  pistes, anneaux et lampes pleins ; dans « Ta stratégie », la progression en gris et les tuiles d'icône sans bordure ; sous
  380 px, les trois niveaux l'un sous l'autre. `apple.mjs` et `vert.mjs` passent la page, une fiche, ta forme, le chemin et sa
  fin (vues « équation page », « fiche », « forme », « chemin », « fin ») ; les points d'état de l'équation y sont des contrôles
  (`.eq-vo-e`, `.eq-feu3`, `.eq-sa`, `.eq-cj-f`, `.eq-s3>i`, `.eq-etat>i`, `.eq-lv`, `.eq-ch-prog`, `.eq-ch-g`, `.eq-nv-f`,
  `.eq-cp-d`).
- **Animations** : apparition au défilement (`animation-timeline: view()` — opacité seule, rien ne bouge sous le doigt), voyant
  réglé qui s'allume (`.allume`), l'anneau du score qui se trace, une page nouvelle (le chemin, une étape, une fiche, le retour
  au tableau) en fondu, l'arbre de la stratégie qui se trace (`eqArTrace`) ; rien en mouvement réduit. Sur téléphone et au doigt : cibles d'au moins 40 px (la stratégie
  comprise).
Report, « Valider mon plan » (`eqPoser`, règle « Équation du risque » de la Discipline cochée `eqCocherDiscipline`), historique (scores
ramenés sur 20) : comme avant. Échap : réglages experts → stratégie (un écran en arrière) → plage en cours → la fiche d'un
voyant → le chemin → l'équation ; ⌘K et les raccourcis de l'app sont tenus derrière.
**Données** : `data.rituals[iso] = {v:5, marche, eq:{id:texte, avis}, accs, n:{id:{niv, val, note, auto, man, nivMan, src,
pq}} (ta forme : `n.forme.niv`, 0 pas en état, 1 pas au top, 2 en forme), cpt:{nom:{amplitude:{val, man, c}, clipsize:{val, man, c}, branche:{c, au}}}, avisAuto, posee, poseeDsc, score,
feu}` (`branche.c` = la branche conseillée — 0 un jour de stop —, `au` au-delà de T4, `t` et `man:true` la branche choisie
par le trader, `eq.branche` = « Attends T2 → T4 » ; `score` = l'affiché sur
20 ; une fiche v2 garde `branche:{t, man, c}` et son niveau, l'ancien `{niv}` se relit, `eqBrT`) ; `pq` = le pourquoi
enregistré (relire un jour passé sans les sources) ; `eqReporter` écrit dans `jour.risk` de chaque compte visé **son** texte
pour amplitude, heure, clip et branche (« Franche · 65 pts », « Prime time · 15:30 → 17:30 », « Prudent · 3 contrats »
— « 2 micros » dans le contrat de ta stratégie, « Aucune entrée · journée au stop » —, « Attends T2 »). Les fiches d'avant (sans `v`, sur 24) restent lisibles (`eqLire` avec leurs mots d'alors, « Relu »), leur
`sens` et leur branche « T2 – T3 » compris, et gardent leur score et leur note libre. Ouvrir sans rien toucher n'écrit
rien (`_neuf`). Mouvement réduit : rien ne bouge. Injecté par `python3 outils/comparateur/injecte.py` (CSS avant
`responsive.css` / `or-verre.css`, JS après le Mode Trading). Test : `equation.mjs` (moteur sur données synthétiques — NQ,
ES et pétrole : seuils par avancement, plancher et plafond, heures en plusieurs tranches, branche en conseil, huit
paramètres ramenés sur 20, ta forme qui passe avant le feu —, relevés réels, stratégie, écran (voyants, fiches, chemin, Refaire
mon équation), fiches v1 / v2 / v3 / v4, `empireGros` à 36 comptes ; 1440 900, 1280 800, 390 844, 360 740).

### Ton plan du jour (31 octobre 2026)

Demande de l'utilisateur, 31 octobre 2026 : « rendre plus visible le fait de pouvoir modifier le clipsize ainsi que les T2, T3…
l'équation du risque n'est pas assez bonne, j'ai eu de mauvais retours de mes users… plus intuitif, plus visible… personne ne
l'utilise ». La page se lit maintenant comme **un plan** — ce que tu fais aujourd'hui, réglable sur place — et le calcul passe
dessous. **Le calcul ne change pas** (feu, score, paramètres) ; au fond, deux choses seulement : la taille normale (avant le clip
du compte) et le report, qui attend « Valider mon plan ». Décisions validées : les mots, les réponses du haut, le
plan compte par compte, le point de départ, l'accueil et la carte d'aide, les − / + ronds partout, « 2 $ le point » ; ni montant
risqué, ni stop conseillé, ni chances de réussite.
- **Les mots** : « Poser l'équation » → **« Valider mon plan »** (`.eq-go`, `.eq-nav-go`, `[data-f=ch-poser]`), « Posée à » →
  « Validé à », « Reportée sur » → « Reporté sur », le message « Prudence · Plan validé · reporté sur 3 comptes · Discipline
  cochée », « Voir mon équation » → « Voir mon plan » ; le haut s'appelle « Ton plan du jour ». « Refaire mon équation » reste.
- **L'ordre de la page** (`eqRendre`) : le haut, **« Ton plan, compte par compte »**, **« Pourquoi ce feu »** (`.eq-vos-bar` : la
  stratégie, « Comment c'est noté », « Régler pas à pas », les sources — sortis du bas du haut ; les sources sur leur ligne, à
  droite : quand elles arrivent, la bande garde sa hauteur et la page ne saute pas), les voyants, l'avis, l'historique.
  Le plan porte `data-nav="eq-haut-s"` : le lire allume la pastille du feu (la pastille « Tes comptes » mène aux voyants).
- **Les quatre réponses** (`eqReponsesHTML(S, mode)`, `.eq-rps` > `button.eq-rp[data-k]`, sous le feu, aussi à la fin du chemin
  `.eq-rps.fin`) : **Ta taille** (« 1 micro au plus » ; « conseil du jour · 6 comptes · 2 $ le point » — `eqClipVautTxt`, quand
  toutes les tailles sont égales et le contrat dit —, « ta saisie », « dis si tu trades le mini ou le micro », un jour de stop
  « Aucune entrée · + pour choisir quand même »), **Ton entrée** (« Attends T2 → T4 » — jamais coupé autour d'une flèche —, la piste T1 T4 en gris `.eq-rp-br`, « selon
  le compte · plus tard = plus sûr » ; seulement pour une stratégie à arbre), **Ton amplitude** (« 65 → 75 pts » ou « ≥ 65 pts »),
  **Ta fenêtre** (la plus fréquente des comptes, « selon le compte » ou « tes heures », la prochaine annonce forte « CPI et Core CPI
  14:30 · à plat 14:25 → 14:45 », sinon « pas d'annonce forte aujourd'hui » — « demain », « hier », « ce jour-là » : `eqCeJour`, comme
  tout ce que le plan dit de sa journée ; « Voir » ouvre la fiche Contexte macro, sinon Heure). Taille, entrée, amplitude : « Régler »
  → `eqPlanVoir(col)` (le plan sous la barre, le focus sur la case de la première ligne — au doigt, `eqDoigt` (`pointer: coarse`),
  sur son premier − / + : le clavier du téléphone ne s'ouvre pas, idem `eqDepartVoir` —, la colonne qui s'éclaire 1,2 s,
  `eq-pl-flash-<col>`, pas en mouvement réduit) ; depuis la fin du chemin, `eqPlanDepuisFin`. Tant que ta forme n'est pas dite,
  elles sont là avec « Avant ta forme : ton plan peut encore se réduire. » (`.eq-rps-att`) ; sans compte actif, « Aucun compte
  actif ». Leur libellé accessible dit tout. Pas de − / + dans le haut (un seul contrôle par réglage : les `data-f` restent uniques).
  Dans la page, elles viennent **avant** le score et les actions (l'ordre du clavier et d'un lecteur d'écran : ta forme, les
  réponses, « Valider mon plan », « Choisir mes comptes », « Refaire ») ; sur ordinateur la grille les met dessous (`'hv hd' 'rp
  rp'`), sous 1 180 px elles passent avant le score (`'hv' 'rp' 'hd'`), comme au téléphone.
- **Où va le plan** (`eqHdTexteHTML`, sous « Valider mon plan ») : « Il ira sur tes 6 comptes et dans ta Discipline. » (tous tes
  comptes réels actifs), « Il ira sur 3 comptes… », « Aucun compte visé : il reste gardé pour la journée. », puis « Choisir mes
  comptes » ; sans compte actif, « Il reste gardé pour la journée. ». **Visés d'office : tous les comptes réels actifs**
  (`eqReelsActifs`, jamais un démo ; `eqFicheDe` les pose sur une fiche nouvelle, `eqCibles` aussi) ; **rien ne part avant
  « Valider mon plan »** (`eqEcrire` ne reporte qu'une fiche `posee` ; `eqPoser` prend `eqVises()`, les visés encore actifs).
- **« Ton plan, compte par compte »** (`eqComptesJourHTML`, `#eq-cj-s.eq-pl`) : l'en-tête (« 6 comptes », le décompte du plan
  face au réel, « · aucun visé » ; le premier `em` reste celui-là), **« Ton point de départ »** (`.eq-pl-dep`, aujourd'hui et
  après) et « Reporter sur N comptes » / « Choisir mes comptes » (`eqReportHTML`, comme avant) ; la carte d'aide ; la question du
  contrat (`eqCtQHTML`) ; puis **un tableau plat** (`.eq-pl-tab`, `--nc`) : Compte · Taille du jour · Entrée (T1 → T4) ·
  Amplitude · Feu (`EQ_PL_COL`, une bulle sur chaque titre), **la ligne « Tous tes comptes »** (dès deux comptes) et une ligne par
  compte (`eqPlLigneHTML` ; 6 puis « N autres », 4 sous 860 px ; les démo sous leur séparateur). Chaque case : − · champ · + ·
  unité · ↺ (`eqCtlCompteHTML(id, info, q, 'pl')`, `data-f` `pl-cl-<q>`, `pl-br-<q>-m`… ; les libellés disent la valeur visée,
  « Un micro de plus : 2 micros », « Plus tôt : T2 ») ; l'entrée en capsule grise « Attends T2 » (`.eq-pl-att`, cerclée quand
  elle est à toi `.man`, « Aucune entrée » `.stop`) ; dessous, seulement ce qui demande l'attention (`eqPlIndice`,
  `.eq-pl-cons` : « trop gros · conseil 1 micro » en rouge, « au-dessus du conseil (…) » ou « plus bas que le conseil (70
  pts) » en orange, « conseil T2 » en gris pour une saisie) ; le calcul dans la bulle de la case (`eqPlCalc`) ; le feu du
  compte ; « ton plan face au réel » sous la ligne. Un groupe linké : une ligne, ses réglages alignent ses comptes (`eqGrCtl`),
  son nom déplie ses comptes dans la ligne (`eqGrBascule('plan', …)`, `.eq-pl-gm`). Au clavier : ↑ ↓ dans un champ font − / +
  (`eqFleche`) ; chaque changement s'entend (`eqDireReglage` → `#eq-vif`) ; le focus reste (`data-f`). Sous 1 100 px, chaque
  ligne devient une carte : le titre de la colonne à gauche (`.eq-pl-l`, 72 px), les réglages tous alignés juste après (les −
  l'un sous l'autre ; le ↺ d'un compte paraît après le contrôle touché, à la ligne s'il manque de place : rien ne bouge sous le
  doigt), ce qui demande l'attention dessous. **La ligne Tous garde la place de son ↺** (`EQ_RV`, un bouton fantôme invisible,
  `.eq-cp-rv`, aussi aux groupes du chemin et au point de départ) : un réglage sur un compte ne la fait jamais grandir ; sous
  430 px, ses unités et « Attends » se taisent (`.eq-pl-attm`) pour qu'elle tienne sur une ligne ; sous 355 px, le titre de chaque
  réglage passe au-dessus et les réglages prennent toute la carte (remarque de la revue, 31 octobre 2026 : la première saisie
  faisait sauter toute la liste de 46 px sous le doigt). Test : les + d'Apex immobiles à 390 et 360.
- **Une valeur tapée, puis Tab ou un clic ailleurs** : le change part pendant que le focus s'en va (le navigateur l'a déjà rendu à
  `<body>`) ; rendre à cet instant remplaçait le contrôle visé — le focus tombait sur la page, le clic sur un autre − / + (ou sur
  « Valider mon plan », « Continuer » de Ta stratégie) était perdu. La saisie s'écrit tout de suite, **le rendu attend la fin du
  geste** (`EQ_GESTE`, `eqRendreTenu` dans `eqRendre` et `eqCfgMaj`, `eqRendreDiff`) : la souris relevée (`pointerup`, après son
  clic), sinon la fin de la tâche (Tab : le focus est arrivé, `eqRendre` le retrouve par son `data-f` ; un doigt : son clic part
  avec le mousedown). Entrée garde le focus dans le champ : rendu aussitôt.
- **La ligne « Tous tes comptes »** (`eqLotLigneHTML`, `eqLotCtlHTML(id, 'tous', 'pl')`, `EQ.lots.tous`) : − / + décalent chaque
  compte d'un cran **à partir de sa valeur** (`eqLotPas` : un live reste plus petit qu'un challenge ; un jour de stop, « − »
  choisit quand même la branche), une valeur tapée pose **la même pour tous** (`eqLotVal` ; vide = ↺), ↺ rend son conseil à
  chacun (`eqLotRetour`) ; des valeurs différentes se lisent « 65–75 » en indication. Toujours des saisies par compte
  (`eqCptSetChacun`). Un groupe linké, lui, aligne ses comptes (choix du 14 octobre) : la petite ligne de la rangée le dit.
- **Ton point de départ** (`eqDepartHTML`, `#eq-dep`, `EQ.depOuv` ; `eqDepartVoir` depuis la fiche du clip size ou de la branche,
  `[data-f=vf-dep]`, et depuis le chemin, `[data-f=ch-dep]`) : ce dont Minotor part chaque matin, **gardé dans Ta stratégie**
  (`eqProfilEcrire`). **Ta taille normale**, compte par compte (`data.eqProfil.taille = {[compte]: {n, ct}}` ; `eqTailleSet`,
  `eqTaillePas`, `eqTailleVal` ; d'où vient la taille : « réglée ici », « ton compte », « ton carnet », « tes carnets », « par
  défaut » ; 8 puis « + N comptes » ; un compte dont la Discipline fixe la taille, en lecture seule : « 2 micros · fixée par ta
  Discipline ») — **elle passe avant le clip du compte** (`eqInfoCompte` : la Discipline, puis la taille normale — ramenée au
  contrat, un mini = dix micros, `eqTailleNormale` —, puis `acc.clipSize`, puis le carnet ; `baseSrc` « Ta stratégie », dite
  « ta taille normale » dans le calcul). **Ton arbre** (`eqArbreChoixHTML(…, 'dep', 'eqArbreChoisir')`, les types de comptes
  présents ; « Les autres types : dans Ta stratégie » ; sans arbre — ORB… —, la taille seule sur une colonne, `.eq-dep-g.seul`).
  Une colonne sous 1 000 px, les noms passent à la ligne plutôt que d'être coupés. Messages : « Taille normale d'Apex 50K : 3 micros
  · gardée dans Ta stratégie » (« de », « d' » devant une voyelle ou un h : `eqDe` — plan, fiches, point de départ, groupes,
  horaires), « Ton arbre : challenge en T2 · gardé dans Ta stratégie ». Les − / + du plan ne valent que pour sa journée.
- **La carte d'aide**, une seule fois (`eqAideHTML`, aujourd'hui, avec des comptes actifs ; `data.eqProfil.guide` = l'heure de
  « Compris », `eqAideFin` ; « Valider mon plan » la pose aussi) : « Ton plan est prêt. Règle ta taille et ton entrée ici avec −
  et + : ça vaut pour aujourd'hui. Pour les jours suivants, règle ton point de départ (taille normale, arbre). »
- **Ta stratégie, la première fois** (`EQ.cfg.intro`, `eqCfgIntroHTML`) : un accueil avant les six questions — « Bienvenue dans
  Ma stratégie », « Ton plan de risque, prêt chaque matin », trois lignes (le feu, ta taille, les annonces), **« Régler en une
  minute »** (Entrée) et « Commencer avec la stratégie conseillée » (= « Passer ») ; Échap ferme sans rien écrire ; Retour ou
  Échap à la première question ramène à l'accueil.
- **Les fiches et le chemin** : dans la fiche du clip size, « La note de ta taille » (les trois niveaux, « Calculée d'après ta
  taille face au conseil ; à corriger si besoin. ») passe sous les comptes ; clip size et branche montrent 6 comptes, puis « + N
  comptes » (3 ailleurs) ; « Ton point de départ : taille normale et arbre ». Au chemin, chaque groupe de conseil du clip size, de
  la branche et de l'amplitude a ses − / + (`eqLotCtlHTML(id, 'ch-'+j, 'ch')`, sans champ : Entrée passe à l'étape ; ← → dans une case y
  restent ; ↺ garde sa place : les − / + des groupes restent alignés, le + touché ne glisse pas). Les petites lignes des voyants (`eqVoDet`) : le jour « +$273 en moyenne · −1 : CPI », le retracement « marché
  directionnel », « en rotation » ou « mixte ».
- **Le style** : les − / + ronds de verre partout (`.eq-cp-v button`, champs aux gris d'Apple) ; la capsule de la branche
  (`.eq-cp-att`, `.eq-pl-att`) et les lignes du récapitulatif de Ta stratégie en gris, sans contour à la couleur de la famille ;
  les réponses en tuiles de verre, la valeur en grand ; « Valider mon plan », seule capsule d'or. Le clair dans `clair.css`
  (tuiles `#F2F2F7`, boutons blancs, la capsule à toi cerclée de noir). Au doigt, 40 px.

À valider avec l'utilisateur : la taille normale avant le clip du compte (elle change le conseil des membres qui la règlent) ;
le décalage de la ligne « Tous » face à l'alignement d'un groupe linké ; tous les comptes réels visés d'office et plus de report
avant « Valider mon plan » ; l'écran d'accueil. Test : `eqplan.mjs` (1440 900, 1280 800, 390 844, 360 740 ; `JD_CLAIR=1` 1440 900
et 390 844) ; dans `equation.mjs`, la page à 36 comptes reste sous 3 800 px (8 000 au téléphone ; le plan en ajoute environ 500,
1 000 à 360 px de large, quel que soit le nombre de comptes).
