---
paths:
  - "outils/communaute/**"
  - "outils/tests/sfeed.mjs"
  - "outils/tests/cminsta.mjs"
  - "outils/tests/cmune.mjs"
  - "outils/tests/cmcoms.mjs"
  - "outils/tests/svtest.mjs"
  - "outils/tests/svabo.mjs"
  - "outils/tests/svprive.mjs"
  - "outils/tests/sfreg.mjs"
  - "outils/tests/socprive.mjs"
  - "outils/tests/commu.mjs"
  - "outils/tests/sccmp.mjs"
  - "outils/tests/sccl.mjs"
---
# La Communauté : socle, Comparer, Classement, Fil, Explorer, profils (partie 2 sur 3)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

- **Le Fil** (`sf*`, `sfRendre` → `.cm-fil` ; refait le 19 octobre 2026 : Instagram et Threads pour le geste, Apple pour la matière ;
  section « LE FIL, REFAIT » de `fil.css`, `publier.css`, `sw-commu.css`) : **la largeur du pupitre** (ses bords tombent sur ceux
  de `#cm-seuil`, plus de marge de chaque côté) — **la colonne du fil** s'étire (`minmax(0,1fr)`) et **le rail** est collé à sa droite
  dès 870 px de conteneur (300 px ; 330 dès 1 040 ; 360 dès 1 240 ; `cmRailCaler` : plus haut que l'écran, il se colle par le
  bas) ; **sur un conteneur très large (1 480 px et plus, la Communauté en plein écran sur un grand écran), trois colonnes** (demande
  de l'utilisateur, 29 octobre 2026, avec la pleine largeur, voir « Le plein écran ») : **le marché** (`.cmk-rail` : marché, aujourd'hui,
  tendances) à gauche (300 px ; 330 dès 1 760), **le fil** au milieu, **le reste du rail** (`.cm-rail-d`, que rend désormais
  `sfRailHTML` : demandes, ta semaine, payouts du mois, traders à suivre) à droite (340 ; 360) — `.cm-fil-rail` passe en
  `display:contents`, chaque colonne est collante et calée à part par `cmRailCaler` ; en dessous, une seule colonne à droite comme
  avant (`.cm-rail-d` en `display:contents`, les demandes d'abord par `order:-1`, puis le marché) ; au téléphone (640 px et moins), les stories et la liste prennent toute la largeur, une publication n'a plus de plaque, un
  filet la sépare de la suivante, son média touche les bords. **Les stories** (`.cm-st` > `.cm-stories`) : la photo de 64 px (58 au
  téléphone) dans un anneau gris de 2 px à 3 px d'elle (#8E8E93 pas vue, #3A3A3C vue), immobile, le nom en 12 px, le net seulement
  si le trader l'a choisi ; le rail s'efface aux bords (`cmStBords` : `a-g` / `a-d`) et a ses flèches de verre à la souris
  (`cmStDefiler`, cachées à 760 px et moins et au doigt) ; visionneuse `#sf-story.cm-sv` sur #1C1C1E : barres grises, clavier ;
  un trader en direct passe en tête, l'anneau rouge « En direct » à la place de sa story (voir « En direct dans la Communauté »).
  Puis le compositeur, **les sections**, les publications. **Le mouvement** : une publication paraît une fois (fondu et léger
  glissé, `sfAnimer`, `CM.vus`), la liste change de section en fondu (`.cm-change`), une image paraît une fois chargée
  (`img.cm-ok`), le double-tap fait son cœur ; rien en mouvement réduit. **Le rail** : des listes groupées d'Apple (`cmRsHTML` : le
  titre au-dessus et son lien, un seul bloc de verre `.cm-rs-b`) — demandes d'abonnement (`sfDemandesHTML`, `sfRepondre`), Ta
  semaine (barres pleines, sans montant), **Payouts certifiés du mois** (rangs en pastilles grises : le nombre, jamais le montant),
  Traders à suivre (« Explorer »). Le repli de `sfPublier` (republier sans le champ refusé)
  reste. **Firestore refuse un tableau dans un tableau** (« Nested arrays are not supported », bug du 14 octobre 2026) : les derniers
  trades d'une séance (`tr`) partent en objets `{h, s, n}` (`sfPourFirestore`, lus par `sfTrL` sous les deux formes), les trades d'un
  graphique en chaînes ; un refus `invalid-argument` fait partir le tout dans l'enveloppe du texte. Le simulateur des tests
  (`sfmock.mjs`) refuse comme Firestore (`addDoc`, `setDoc`, `updateDoc`) et connaît `where` (le mur d'un profil).
  - **Les sections** (choix de l'utilisateur, 18 octobre 2026 : « compartimenter ») : `.cm-secs`, le sélecteur segmenté **Tout ·
    Séances · Payouts · Analyses** (`sf.sec`, `cmSecChoisir`, `CM_SECS`) ; dans Analyses, **Toutes · Macro · Micro** (`.cm-ana`,
    `sf.ana`) ; à droite, à qui l'on s'intéresse — **Pour toi · Abonnements · Enregistrés · Mes posts** — dans un menu maison
    (`.cm-aud`, `sf.filtre`) ; `#tag` (blanc, gras). Une publication va dans sa section par sa catégorie (`cmCat` : `cat`, sinon
    ce qu'elle porte — payout, challenge, séance ou graphique, annonce —, sinon ses mots, sinon « Analyse » ; `CM_CATS` : Séance,
    Payout, Challenge validé → Payouts ; Analyse macro, Analyse micro, Analyse → Analyses), dite **sous le pseudo, en texte gris**
    (`.cm-cat` dans `.cm-qui-2` : le symbole gris et son nom, plus de pastille). **Le raccourci de la section** (`cmRacHTML`, `.cm-rac`, choix de l'utilisateur :
    « automatiser au maximum, un ou deux clics ») : Séances — « Ta dernière séance · jour, net, trades, compte », telle qu'elle
    partira (le graphique du compte qui a le plus de trades ce jour-là), et « Partager » ; Payouts — ton payout pas encore partagé (Certifié ou non, « Certifier ») et ton dernier challenge validé,
    « Partager » ; Analyses — la prochaine annonce forte américaine de l'agenda (« Commenter ») et « Une news ». Un clic joint ce
    qu'il faut et donne la main au champ (`cmRacSeance`, `cmRacPayout`, `cmRacChal`, `cmRacAnnonce`, `cmRacNews`).
  - **Le compositeur** (`.cm-compo`, `sfComposerHTML`) : **au repos, une ligne** — ta photo, la capsule « Raconte ta séance… » (la
    seule invite) et quatre ronds pour joindre (`.cm-cr` : ta séance, des photos, un payout, une actu ; trois sous 380 px, la photo
    laisse sa place au téléphone) ; il se déplie quand on y entre, qu'on écrit ou qu'on joint (`cmCompoFocus`, `.deplie`) et se
    replie vide quand on le quitte (`cmCompoQuitter`, `CM.compoOuvert`). Déplié, **la barre de saisie d'iMessage** (la carte de
    verre est le champ, `#sf-ta` transparent ; compteur, ⌘ / Ctrl + Entrée ; sans pseudo, une invitation) : le champ ; ce qui est joint (son choix et son aperçu,
    `cmCompoPanneauHTML`) ; les images ; **une ligne des pièces jointes** (`.cm-chips`, un choix à la fois — `cmJoindre`, `sf.att` :
    Séance, Photos · N, Payout, Challenge, Actu macro — plus de « Graphique » : la séance le partage) ; puis **« Dans »** (la section où part la publication : Séance,
    Payout, Analyse macro, Analyse micro, `sf.dans`, posée d'elle-même par ce qui est joint, `cmCatCompo`) et « Publier » (capsule
    d'or). **Un payout** (`cmPayPickHTML`) : la liste de tes payouts (Certifié / Sans certificat, Déjà partagé), un clic le choisit
    et **son certificat Minotor se dessine tout seul** (`cmCertImage` → `vcRendre` de `certificat.js`, sans ouvrir sa fenêtre) en
    première image, le texte prérempli (`C.partage`) ; choisi, la liste se replie sur lui (« Changer », `CM.pkOuvert`). Un payout
    sans certificat se publie, mais ne compte pas (« Ajouter le certificat »). **Un challenge validé** de même (`vcChallenges`).
    **Ta séance** (`cmSeancePickHTML`, choix de l'utilisateur, 18 octobre 2026 : « la section pour partager ta séance doit partager
    un graphique maintenant ») : les séances des 45 derniers jours (`cmSeanceJours` : celles d'un relevé, puis celles saisies à la
    main), le jour (`sf.iso`) et le compte (`sf.gK`, celui qui a le plus de trades, `cmSeancePoser`), l'aperçu en vraies bougies ;
    la publication emporte **le graphique du compte et sa séance** (`cmSeanceCompo` → `g` = `cmGPayload`, `s` = `cmSeanceCompte` :
    les mêmes trades, le même net, ses records) ; une séance saisie sans relevé n'a pas de graphique : sa carte de séance et
    « Importe le relevé de cette séance… » (`.cm-pk-sans`), elle part avec `s` seul. Ancien `sf.att` = `graph` → `seance`.
    **Une actu macro** (`cmMacPickHTML`) : « Annonces de la semaine » (l'agenda, `api/agenda` : les fortes et les
    moyennes américaines, de la veille à huit jours) ou « News » (le fil traduit, `api/fil?fr=1`, l'urgent d'abord),
    chacune avec **son verdict pour le Nasdaq** lu par le moteur des news du Mode Trading (`mtNxLireEvt`, `mtNxLire`). Un partage
    de payout ou de challenge est retenu dans `social.partages` (« Déjà partagé »). Depuis le coffre-fort, « Publier dans la
    communauté » d'un certificat (`vcCommunaute`) ouvre le compositeur dans Payouts, le payout et son certificat joints.
  - **Une publication** (`sfPostHTML`, `article.cm-post#sf-p-<pid>`, `data-cat`) : **l'en-tête** (`.cm-post-h` : la photo de 40 px ;
    le pseudo en 15 px, la série en pastille grise à la flamme — cachée sous 380 px —, l'heure courte `cmQuandHTML` — « 25 min »,
    « 2 h », la phrase entière pour un lecteur d'écran — ; dessous, `.cm-qui-2` / `cmPostSousHTML`, le compte et le logo de sa
    firme, puis la catégorie ; « Suivre » en texte gras `.cm-suivre-t`, le menu maison ⋯ `cmMenu` : copier le résumé, repartager,
    signaler, supprimer) ; le texte en 15 px, quatre lignes puis « plus » ; puis **le média en grand, bord à bord** (`cmMediaHTML`,
    `.cm-media`, `margin:0 -16px` ; les blocs pleine largeur portent `data-carre`, sinon le filet des coins de `v12.js` les
    arrondit) : **la séance au dessin d'une appli de Bourse** — son graphique (`.cm-g`, voir plus bas : le titre et sa ligne, le net
    publié en SF Pro Display 34 px vert ou rouge plein, les bougies ou la courbe sans cadre, trois chiffres sous un filet `.cm-g-k` /
    `.cm-kpis` — le nombre en grand, « trades », « réussite », « durée » dessous —, les records en pastilles) ; sans graphique
    (saisie à la main, ou d'autrefois), la carte de séance au même dessin (`.cm-act`, `sfActiviteHTML`) —, **l'affiche d'une
    annonce ou d'une news** (`.cm-ev` : la ligne de tête en petites capitales et son point orange quand l'impact est fort, le titre
    en français en 30 px, le jour et l'heure de Paris, Prévu / Précédent en chiffres, le verdict pour le Nasdaq `.cm-ev-p` — le
    symbole à sa couleur sur la pastille grise — et le thème ; « jamais une prévision ni un conseil »), **le certificat d'un payout
    et sa bande collée dessous** (`.cm-pb` : logo de la firme, compte, date, le montant en vert, « Certifié » — la pastille grise au
    sceau blanc — ou « Sans certificat »), **le carrousel** sans cadre ; un repartage, l'original en carte compacte grise. Puis
    **les gestes** (symboles de 24 px et leurs nombres : like — double-tap au cœur blanc —, commenter, **repartager**, partager
    ailleurs ; l'enregistrement à droite) ; **la note** d'une séance d'un autre, en une ligne discrète ; « Liké par » et la pile
    des photos ; « Voir les N commentaires » et **les deux derniers commentaires** (`cmApercus` / `cmApercuLire` : lus quand la
    publication paraît — `orderBy('cree','desc')`, `limit(2)`, une lecture par publication commentée —, gardés dans `CM.ap` tant que
    leur nombre ne change pas, cachés quand tous sont ouverts) ; enfin le champ sans cadre (`.cm-ajout`, « Publier » paraît quand on
    écrit, `.plein`).
  - **« Like » partout, plus « respect »** (choix de l'utilisateur, 19 octobre 2026 : « change « respect » par like ») : le bouton
    (« Liker »), « Liké par », les nombres (« 3 likes »), la cloche (« Like », « X a liké « … » »), le pupitre, les cartes d'Explorer,
    l'admin (« Likes et commentaires », « Likes par post »), la visite guidée et les trophées du profil (« Apprécié » : recevoir 25
    likes ; « Mentor » : 100). Les identifiants du code ne changent pas (`.cm-respect`, la notification `t:'respect'`, `votes.l`).
  - **Les commentaires : répondre, liker** (demande de l'utilisateur, 19 octobre 2026 : « pouvoir répondre aux commentaires et
    pouvoir liker les commentaires »), à la manière d'Instagram, dans `fil.js` (`cmComHTML`, `cmComsHTML`, `sfComs`,
    `sfCommenter`, `cmComAimer`, `cmRepondre`, `cmReAnnuler`) : chaque commentaire (et les deux de l'aperçu) a **son cœur** à droite
    (`.cm-c-l`, `aria-pressed`, « Liker le commentaire de X · N likes » ; plein en blanc, il rebondit ; un like refusé par Firestore
    revient et le dit), et dessous l'heure, « N likes », « Liké par l'auteur » quand l'auteur de la publication l'a liké,
    **« Répondre »** et, pour le sien, « Supprimer » (`jdConfirmer` : « Ses N réponses restent visibles »). « Répondre » met
    « @Pseudo » dans le champ (pas pour sa propre réponse), le bandeau « Réponse à @Pseudo » et sa croix au-dessus du champ (Échap
    l'annule sans fermer la publication en grand) ; la réponse se range **sous le commentaire du haut du fil** (une réponse à une
    réponse aussi), en retrait, la photo plus petite ; « Voir les N réponses » / « Masquer les réponses » (`aria-expanded`, le focus
    reste) ; une réponse qu'on vient d'écrire s'allume une fois ; une @mention mène au profil (`.cm-men`, `role=link`). Une
    publication affichée deux fois (le Fil et la publication en grand) : tout se fait sur chacune, le geste sur celle où il a eu
    lieu. Au doigt : des cibles de 40 px. Test : `cmcoms.mjs` (et « strict » : la règle refuse `re`).
  - **Noter une séance** (`cmNoteHTML`, `#sf-nt-<pid>`, choix de l'utilisateur : « noter les sessions des autres ») : « Note cette
    séance » et cinq étoiles (`role=radiogroup`, ← → Début Fin, un clic sur la même retire la note ; au survol, la note qu'on
    donnerait), pleines en blanc, vides en gris (l'or reste à l'action principale) ; la moyenne de la communauté à droite
    (« 4,0 · 3 notes », l'auteur exclu). Sur sa propre séance, la moyenne seule. La note vit dans le vote (`votes.<uid>.n`,
    `cmVoter` : la règle qui laisse liker une publication la laisse passer). Pas de note sur une analyse ni sur un repartage.
  - **Repartager** (`sfRepartager`, la feuille `.cm-sheet-rp` : ton mot, facultatif, et l'original en aperçu) : une publication à soi
    qui porte l'original (`rp`), la catégorie de l'original (elle va dans sa section) ; le vote de l'original le compte (`r`), le
    bouton s'allume (`.cm-rep.on`, la capsule plus claire — le vert dit un gain, pas un état) avec leur nombre ; « Tu as repartagé /
    X a repartagé la publication de Y » au-dessus, l'original dedans (`.cm-emb`, un clic l'ouvre en grand ; s'il n'est pas chargé,
    lu une fois, `cmOrigsCharger` ; supprimé : « n'est plus disponible » ; d'un profil privé : « Elle vient d'un profil privé »).
    « Retirer mon repartage » (`cmRepartageRetirer`). Sur sa propre publication, le nombre seul.
  - **Plusieurs images** (`cmImgs`, `soc.imgs`, six au plus, compressées sous 560 Ko chacune quand il y en a plusieurs, 900 Ko
    seule, `cmCompresser` ; vignettes `.cm-ci` à retirer d'une croix, « + 2 / 6 » ; glissées, collées ou choisies) : **le
    carrousel** (`cmCarrouselHTML`, `.cm-car` : défilement aimanté au doigt, flèches de verre au survol, « 2/3 » en haut à droite,
    les points dessous — #48484A, celui du moment #AEAEB2 —, ← → au clavier ; les images au-delà de la deuxième attendent qu'on y
    aille, `data-tard` ; une image qui n'arrive pas quitte le carrousel). Un clic agrandit l'image (**la visionneuse** `#soc-lb` :
    flèches, « 2 / 3 », ← →, Échap), un double-clic la like (le clic attend 240 ms).
  - **Le graphique relié au compte** (choix de l'utilisateur : « publier son graphique, directement connecté à son compte », « l'agrandir
    car il sera plus petit sur le fil » ; depuis le 18 octobre 2026, c'est ce que publie une séance) : la séance d'un compte (ses
    trades : heures, sens, prix, net — `cmGPayload` sur `cmGListe`, 80 trades au plus, le net `g.net` et le nombre `g.n` de toute la
    séance, que `cmGStats` préfère quand les trades sont coupés ; le contrat lu sur ses trades, sinon deviné au niveau des prix,
    `scRacine`) ; en tête, le titre de la séance (« Séance du jeudi matin », `s.titre`, sinon « Séance du 16 oct. »), la date, le
    contrat, le compte et le net ; dessous trades, réussite, heures, durée et ses records (`s.prs`) ; à l'affichage, **les vraies bougies du contrat continu**
    (`api/bougies`, `sgCharger` / `sgCreer` / `sgTradesPrimitive`, comme le graphique de la séance) avec ses trades posés dessus ;
    **petit et immobile dans le fil** (260 px, 220 au téléphone ; la molette fait défiler la page ; monté quand on le voit,
    `cmGMonterTout`) ; sans bougies, la courbe de la séance et la raison (`cmGRepli`). **« Agrandir »** (le rond de l'en-tête du
    graphique, plus de lien `.cm-g-ag2` ; `cmGOuvrir`, `#cm-gv`,
    le verre épais, plein écran au téléphone) : le graphique en grand, zoom et défilement, les unités de temps en sélecteur segmenté
    (`cmGUnite`), trades, réussite, durée, meilleur et pire, **la liste des trades**, « graphique Minotor » en pied, Échap rend le
    focus au bouton. Le pouls dit « a publié sa séance », les records du profil (« Meilleure séance », « Précision ») comptent
    aussi les publications d'autrefois qui n'avaient que leur graphique.
  - **La séance qui se rejoue** (le graphique publié refait le 23 octobre 2026, demande de l'utilisateur : « quand une personne poste
    son graphique, fais-moi un truc meilleur avec un effet wow » ; `cmGEnrichir`, appelé par `cmGMonter` une fois les bougies
    posées ; section « LA SÉANCE QUI SE REJOUE » de `publier.js`) : sous le titre, **le net en grand et son récit sur la même ligne**
    (`.cm-g-nl` : le net, puis `.cm-g-mo`, le trade qui vient de sortir — « 10:42 Trade 3 sur 7 · +$120 » — ou l'entrée en cours) ;
    **la courbe du P&L de la séance sous les bougies** (une série « baseline » de Lightweight Charts sur sa propre échelle `cmeq`,
    en bas du graphique : verte au-dessus de zéro, rouge en dessous, coupée exactement à zéro, un trait plein sans aire, la ligne de
    zéro en filet `#3A3A3C` ; pour chaque bougie, le réalisé des trades sortis avant sa fin ; l'étiquette « P&L de la séance »
    `.cm-g-bl`) ; **quand la publication paraît** (à moitié dans l'écran, IntersectionObserver), **la séance se rejoue une fois** au
    rythme de ses trades (2,9 à 4,2 s depuis le 2 novembre 2026, la vitesse d'avant : `CM_RJ`, `cmGRjDuree`, `cmGRejouer` ; note
    `communaute-replays`) : les bougies se posent de gauche à droite derrière **une tête
    de lecture et son heure** (une primitive de la série, `cmGTete` : un filet gris plein et l'heure dans une capsule), chaque trade
    entre puis sort à son heure (`G.prim.rejeu`), la courbe monte ou descend marche après marche, le net compte avec elle (il roule,
    il ne saute pas) ; les bougies pas encore « arrivées » restent dans les données, transparentes : **les échelles ne bougent pas**
    pendant le rejeu. Une fois par publication et par visite (`CM.rjVus`) ; **« Rejouer »** (le rond de l'en-tête, `.cm-g-rj` ;
    dans la vue en grand, « Rejouer la séance » sous l'en-tête, qui balaie ce qui est à l'écran après un zoom) le relance
    (`cmGRejouerBtn`). Ensuite, **comme dans l'appli Bourse**, la souris ou le doigt sur le graphique lit le P&L de la séance à cet
    instant (`cmGScrub` : le net de l'instant, « à 10:15 après 2 trades », « avant le premier trade » ; en partant, le net de la
    séance revient). Une publication ouverte en grand (`#cm-pv`) a sa propre clé (`pv:` + pid) : son graphique ne retire pas celui
    de la même publication restée dans la page. Mouvement réduit : rien ne se rejoue, la séance posée telle quelle. Le graphique
    porte `role=img` et sa description (trades, contrat, la courbe dessous). Test : `cminsta.mjs`. À valider avec l'utilisateur :
    le rejeu joué une fois par publication et par visite, sa durée (3 à 20 s), la courbe du P&L sous les bougies (le
    quart bas du graphique), le récit à côté du net.
  - **Une publication en grand** (`cmPostOuvrir(pid, liste)`, `#cm-pv` : depuis un mur, Explorer, un repartage ; une publication
    déjà dans le fil affiché s'éclaire à sa place au lieu de s'ouvrir) : le verre épais, la publication entière et ses gestes —
    sur ordinateur (960 px et plus) et avec un média, **deux colonnes comme sur Instagram** (`sfPostHTML(p, i, {grand:true})`,
    `.cm-pv-c.a-media` : le média à gauche sur fond noir `.cm-pg-m` ; à droite l'en-tête, le texte, la note et les commentaires
    qui défilent `.cm-pg-s`, les gestes et le champ collés en bas `.cm-pg-p`), sinon une colonne dans l'ordre du fil —, **le
    certificat d'un payout ou d'un challenge entier** (bug signalé le 19 octobre 2026 : « la photo où il y a le certificat est coupée
    en bas » — sa bande collée passait dessus) : à 960 px et plus, une image seule ou un carrousel de certificats (`.cm-car-cert`,
    4:5) se pose en entier dans la colonne noire (`.cm-pg-img`, `object-fit:contain`), la bande dessous ;
    « 1 / 10 », ‹ › et ← → d'une publication à la suivante de la liste (`CM.listes`), Échap ; la fermeture redessine le mur (ses
    compteurs) et rend le focus à la tuile de la dernière publication vue ; au téléphone, une feuille qui monte du bas.
  Tests : `sfeed.mjs`, `cminsta.mjs`.
- **Le mur et ses tuiles** (`cmTuileHTML`, `cmMurHTML`, `cmTuilesVoir`, `cmTCourbe` de `fil.js` ; styles à la fin de `fil.css`,
  « LE MUR, EXPLORER ET LES PROFILS, REFAITS », 19 octobre 2026 ; le mur d'un profil, ses Enregistrés et la mosaïque d'Explorer) :
  une tuile = une vignette composée selon ce qu'elle porte, ses tailles suivent la tuile (requête de conteneur `cmt`). Une séance
  (et un graphique relié) : le jour et le contrat, la courbe sur toute la largeur, au milieu (trait plein, ligne de zéro), le net en
  grand (`data-montant="seance"`, arrondi par `cmCourt`), trades et réussite ; une grande tuile y ajoute le titre. Un payout : son
  certificat, sinon une affiche (logo de la firme, montant en vert, « Certifié » / « Sans certificat »). Un challenge validé :
  « Validé » en vert, jamais son montant. **Une tuile est en portrait 4:5** (la grille d'Instagram, demande de l'utilisateur, 23
  octobre 2026, capture à l'appui : « l'image doit se voir intégralement, pas être coupée, fais la même chose qu'Instagram » —
  autrefois carrée, elle coupait le bas des certificats) : **une image se voit toujours en entier** (`object-fit:contain`) — un
  certificat (1 080 × 1 350, le même format) remplit la tuile ; une image d'un autre format se pose entière sur sa propre copie
  floutée et assombrie (`img.cm-t-fd`, `aria-hidden`, comme une photo dans Photos d'Apple) ; elle paraît en fondu une fois chargée.
  **Un sondage** (`.cm-tuile.sd`) : « Sondage », la question, ses trois premières réponses en barres grises pleines et leur part,
  « N votes ». **Une publication épinglée** (voir « L'Instagram du trading ») passe en tête du mur avec l'épingle en haut à gauche
  (`.cms-pin`, « Épinglée · » dans son libellé). Une annonce : l'heure en grand ; une
  news : son titre. Un texte : une citation (plus grande à 72 caractères ou moins). Le symbole du type en haut à droite, le voile au
  survol et au focus avec les likes et les commentaires ; chaque tuile paraît en fondu une seule fois (`CM.tVus`) et reste un
  bouton (`aria-label`) qui ouvre la publication en grand (`cmPostOuvrir`). Trois colonnes à 3 px (quatre dès 1 180 px de conteneur,
  `@container cmpf` / `cmxp` : sur toute la largeur d'un grand écran, les tuiles restent à taille humaine), les coins du conteneur arrondis
  (`data-carre` sur le mur : le filet des coins de `v12.js` ne l'arrondit pas) ; au téléphone, de bord à bord. Squelettes immobiles
  (le `.sq` de `socle.css` palpite ; arrêté dans le mur et Explorer), mur vide illustré.
  **La vignette d'une séance** (23 octobre 2026, capture de l'utilisateur sur « À explorer » : « il faut changer le design ici aussi » ;
  `cmVgVoir`, `cmVgModele`, `cmVgSvg`, `cmVgPoser` de `fil.js`, `.cm-vg`) : une séance publiée avec son graphique (`cmVgG` : ses
  trades et son jour) se montre en petit **telle qu'elle est dans sa publication** — les vraies bougies de son contrat (`sgCharger`,
  l'unité et le cadrage du graphique publié, `sgTfDefaut` ; regroupées par 2, 3… quand la séance est longue, pour garder 5 px par
  bougie), ses entrées et ses sorties (le triangle bleu d'un achat, rouge d'une vente ; le trait vert d'un trade gagnant, rouge d'un
  perdant, sur un liseré sombre), et dessous, dès 170 px de large, **la courbe du P&L de la séance en marches** (verte au-dessus de
  zéro, rouge en dessous) ; un seul SVG d'une dizaine de chemins, aux couleurs des feuilles ; le relevé est lu un peu avant qu'on la
  voie (`rootMargin` 480 px) et gardé (`CM.vgM` : la redessiner, ouvrir la publication ne relit rien), la vignette se dévoile de
  gauche à droite la première fois (rien en mouvement réduit), se redessine quand la tuile change de forme (`ResizeObserver`) ; sans
  bougies (une séance d'autrefois, la source muette), la courbe de la séance revient (`vg-ko`). **Dans Explorer** (`cmTuileHTML(p,
  {auteur:true})` : la mosaïque et la feuille d'une prop firm), une tuile dit **qui l'a publiée** — une séance, l'auteur en tête
  (`cmTQuiHTML` : sa photo dans son cadre et son pseudo), le jour au bout de la ligne du bas (`.cm-t-std`, parti sous 300 px de
  tuile) ; une citation, son auteur au pied et sa catégorie dans le symbole d'en haut ; sur un mur, rien ne change (c'est le sien).
- **Explorer** (`explorer.js`, `exRendre`, `.cm-xp` ; choix de l'utilisateur : « une section en mode explorer comme sur Instagram,
  où seront mis en avant les profils les plus populaires ou performants » et « trouver les personnes selon leur numéro de
  téléphone ou leur emplacement, comme Strava : Trouver vos traders » ; **refait une deuxième fois le 19 octobre 2026** : « améliore
  la partie Explorer, fais quelque chose d'exceptionnel, c'est assez basique ») : à plat sur la page, des titres d'éditeur, toute la
  largeur du pupitre, la matière d'Apple (`#1C1C1E` sur le noir) ; les données une fois par rendu (`exDonnees` : `X` les profils
  publics avec leurs scores, `toi`, `pop`, `perf`, `posts`, `tags`, `firmes`, `une`) ; à l'arrivée, les sections montent en
  cascade une fois (`.cm-xp-arr`).
  - **En tête** (`exTeteHTML`, `.cm-xp-top`) : « Explorer » en grand titre (34 px) et sa phrase, puis **Trouver vos traders**
    (`.cm-xp-tr`, son petit titre gris `.cm-xp-tr-t`) : la grande capsule de recherche `#ex-q` (52 px) et trois choix sobres
    (`.cm-xp-mb` : par numéro, autour de moi, mes contacts ; leur explication en bulle et pour un lecteur d'écran, `.cm-sr` ; trois
    colonnes au téléphone ; le panneau choisi paraît en fondu, `.entre`) — par pseudo, ville ou style (`#ex-q`, le champ garde la
    main, `exChercher`) ; **Par
    numéro** (`exTelHTML` : le numéro d'un trader → son empreinte SHA-256, `exTelNorme` / `exTelHash`, lue dans `annuaire/` ; « Lier mon
    numéro » — seule l'empreinte est écrite, « finissant par 32 » —, « Retirer », `jdConfirmer`) ; **Autour de moi** (`exGeoHTML` :
    « Utiliser ma position » — la position du navigateur arrondie à 0,1°, une dizaine de kilomètres —, les traders qui ont choisi d'y
    apparaître à moins de 150 km, « tout près de toi » / « à ~N km » ; **dans ta ville** — la ville de ton profil — même sans
    position ; l'interrupteur « Apparaître dans Autour de moi », `social.geoOn` / `social.geo` → `public.geo`) ; **Mes contacts** (le
    sélecteur de contacts d'Android avec Chrome, `navigator.contacts` : les numéros ne quittent pas l'appareil, seules leurs
    empreintes sont cherchées ; ailleurs, il le dit et propose le numéro). Sans la règle « annuaire », la recherche et « Lier » le
    disent.
  - **À la une** (`exUneHTML`, `exUneCarteHTML`, `.cm-xp-une`, `aria-roledescription="carrousel"`) : la date du jour en petit, « À la
    une » (28 px), puis **les histoires du jour en grandes cartes** (28 px de rayon, `.cm-une`, à la manière des cartes Aujourd'hui de
    l'App Store) qui défilent, aimantées (`.cm-xp-une-r`), la suivante qui dépasse — le texte à gauche (ce que c'est en petit et son
    symbole, le titre en SF Pro Display 30 px, une phrase, l'auteur, les actions en capsules de verre), l'image à droite sur un
    écran sombre `#0E0E10` (`.cm-une-v`, un clic fait la même chose que l'action) ; au-dessous de 860 px de conteneur, l'image
    au-dessus du texte. Chaque histoire une seule fois (`exUne`, les meilleures des 7 derniers jours, sinon des 30, jamais les
    tiennes ; score = likes × 2 + commentaires × 3 + repartages × 4 + notes × 2) : **en direct** (un trader que tu suis, `cmlListe` :
    sa photo dans l'anneau rouge des badges `.cm-une-lr.cml-live` et « EN DIRECT », « Sa séance avec 5 min de décalage, depuis 15:59 »,
    « Voir sa séance » → `cmlVoir`), **la séance du jour** (refaite le 24 octobre 2026, capture de l'utilisateur : « il faut que tu me changes le
    design de ça » ; `exUneSeanceHTML`, voir plus bas), **le payout de la semaine** et **le challenge validé**
    (leur certificat entier), **le trader de la semaine** (le plus performant : sa photo sur la nappe de sa couverture, ses 4 semaines
    `svCal4HTML`, « Voir le profil » et « Suivre » ; jamais un montant), **l'analyse qui fait parler** (son image ; sans image, depuis le 11 novembre 2026 — l'utilisateur : « il faut changer le design de ça et mettre des vrais visuels » —, **le marché autour de sa publication** : `exUneMkHTML`, `exUneMkPoser`, `exUneMkDessiner` — les bougies d'une heure du marché qu'elle nomme, `exUneMkSym` : $ES, #ES, « l'ES » en capitales, S&P, Dow, Russell, pétrole, or, le Nasdaq sinon —, des cinq jours d'avant jusqu'au lendemain, les jours dessous, la variation de la fenêtre en pastille pleine, le filet et la photo de l'auteur au moment de la publication, « Publiée · mer. 11 nov. · 14:02 » ; le titre de la carte = sa première ligne, sans guillemets ; sans bougies, la citation d'avant ; test : `cminsta.mjs`) —
    six au plus. **La séance du jour** (`exUneSeanceHTML`, `.cm-une.k-seance`) : à gauche la fiche — « La séance du jour · ven
    23 oct », le titre (deux lignes), le trader (sa photo, son niveau `psSceauDe`, « Vérifiée »), son compte et son contrat (le logo
    de la firme), ce qu'il en dit (deux lignes), **quatre chiffres à filets** (`.cm-unes-k` : trades, réussite, meilleur trade —
    `cmCourt`, en vert —, durée ; deux par deux sur une carte étroite), « Voir la séance », **« Rejouer »** (`exUneRejouer`) et ses
    likes et commentaires ; à droite **l'écran** (`.cm-unes-e`) — le net en grand et sa ligne (« 31 trades · 14:02 → 16:46 »),
    **les vraies bougies du contrat avec les entrées et les sorties et la courbe du P&L en marches dessous** (le dessin des vignettes,
    `cmVgSvg(M,w,h,true,{hk:.66,b0:.72})`, le même relevé gardé `cmVgModele`), les heures de Paris dessous (`exUneHM`). **La séance
    se rejoue** quand sa carte est montrée et visible, une fois par visite (`exUneQuand`, `EX_UNE_RJ`) : une tête de lecture et son
    heure balaient l'écran (`exUneJouer`, 3 à 20 s ; le carrousel attend), les bougies prennent leur couleur derrière elle — devant, la séance attend
    en gris plein `#2C2C2E` (le calque `.cm-unes-l.f`, sans trades ni courbe ; `.att` tant qu'elle n'a pas été rejouée) —, chaque
    trade entre puis sort à son heure et **le net suit, marche après marche** (« Trade 16 sur 31 · 15:28 ») ; ensuite **la souris
    lit le P&L à chaque instant** (`exUneSurvol` : « À 15:12 · après 12 trades »), en partant le net revient. Sans bougies (une
    séance saisie sans relevé, une source muette) : la courbe de la séance en marches (`exUneMarchesSvg`), rejouée de même ; sous
    860 px de conteneur, l'écran au-dessus de la fiche. Rien ne bouge en mouvement réduit. Test : `cmune.mjs`. **Le défilement seul** : toutes les 8 s (`EX_UNE_S`), le point du moment (les points de page d'iOS `.cm-xp-une-pt`,
    `aria-current`) s'allonge et se remplit (animation CSS, `animationend` → `exUneAller(1)`) ; il attend au survol, au focus, hors
    de l'écran (`.hors`, IntersectionObserver) et avec le bouton pause (`.cm-xp-une-p`, « Mettre en pause le défilement » /
    « Reprendre ») ; un geste (un point, ‹ ›, le doigt, la molette en largeur, les flèches) prend la main : il s'arrête pour la visite
    (`exUneMain`, `EX.uneArret`). ← → d'une carte à l'autre quand le focus est dans le carrousel (le focus suit). Rien qui bouge en
    mouvement réduit (ni défilement seul, ni tracé). La carte du moment est gardée quand la page se redessine (`EX.une`).
  - **Des traders à découvrir** (`exTradersHTML`, `.cm-xp-trd`) : le sélecteur segmenté **Pour toi · Les plus suivis · Les plus
    performants** (`.cm-xp-seg`, `role=radiogroup`, ← → Début Fin, `exTraders`, `EX.tr` ; Pour toi par défaut quand il a trois
    traders au moins) puis un rail de **cartes à couverture** (`exCarteHTML`, `.cm-xp-pc`, 204 px) : la nappe de la couverture
    choisie par le trader en bandeau (`--hc`, `--sc` de `CM_COUV`), le rang en disque sombre (suivis, performants), la photo qui
    chevauche détourée par la carte (l'anneau gris d'une story, l'anneau rouge du direct de `direct.css`), le pseudo et le sceau
    « vérifié », la ville et le style, **ses 4 dernières semaines en vingt barres pleines** (`exMini4` : les jours de bourse, vert,
    rouge, gris sans séance, un point blanc les jours de payout certifié), **pourquoi lui** (`exRaison` : « Suivi par Eyniss et 2
    autres » et leurs photos, « Trade aussi chez Apex Trader Funding » et son logo, « Scalping, comme toi », « Dans ta ville » ; les
    suivis : abonnés et réactions ; les performants : payouts certifiés, séries vertes), « Suivre ». **Pour toi** (`toi`) : ceux que
    tu ne suis pas encore, notés par ce qui vous rapproche — chaque abonnement à toi qui le suit 4, chaque prop firm commune 2, chaque
    style commun 1,5, la même ville 2, ses abonnés (0,3 chacun, 10 au plus), une séance ces deux semaines 1 — complétés par les plus
    actifs jusqu'à six. **Les plus suivis** : abonnés × 3 + réactions + publications ; **les plus performants** : payouts certifiés du
    mois × 100 + série verte × 6 + jours verts × 2 (jamais un montant).
  - **Par prop firm** (`exFirmesHTML`, `.cm-xp-fm`) : une grille de cartes (`.cm-xp-fc` : le logo sur sa tuile sombre, sinon son
    sigle `exSigle`, « 5 traders · 1 payout partagé · dont toi », les photos) — les firmes des profils publics (`public.firmes`) et
    les tiennes, lues dans le comparateur (`exFirmeDe` → `cpfPfTrouver` : « Apex », « Apex Trader Funding » ne font qu'une), les
    publications des 30 jours qui les nomment (un payout, un challenge, le graphique d'une séance) ; seulement celles où un autre
    trader que toi trade ; 8 puis « Voir les N autres ». Un clic : **la feuille de la firme** (`exFirmeOuvrir`, la feuille de
    `cmCalqueOuvrir`) — trois chiffres (traders, payouts partagés, publications), « Son guide dans le comparateur »
    (`exFirmeGuide` → `cpfAller('guide', id)`), ses traders en liste d'iOS (Suivre), « Ce qu'ils ont partagé » en tuiles (une tuile
    range la feuille et ouvre la publication en grand) ; Échap rend le focus à la carte.
  - **À explorer** (`exMosaiqueHTML`) : **des filtres** en pastilles d'Apple (`.cm-xp-ch`, `role=radiogroup`, ← → Début Fin,
    `exFiltre`, `EX.f`) — Tout, Séances (les positions du Swing comprises), Payouts (et challenges), Analyses, Vérifiées, puis les
    tags du moment (`exTags` : ceux d'au moins deux publications des 30 jours, six au plus, jamais un nombre seul), chacun avec son
    nombre ; puis la mosaïque des publications qui font réagir sur 30 jours (likes, commentaires, repartages, notes ; une grande tuile
    `.cm-tuile.big` tous les six, à gauche puis à droite — `i%12===0|6`, `grid-auto-flow:row dense` ; en quatre colonnes, colonnes
    1-2 puis 3-4 —, aucune sous 5 publications ; vide : une tuile grise et « Aller au Fil ») ; un clic l'ouvre en grand, ‹ ›
    parcourent la mosaïque filtrée. Chaque tuile dit son auteur, une séance montre sa vignette (voir « Le mur et ses tuiles »).
  - Les icônes ajoutées à `CM_IC` (`pause`, `jouer`, `direct`, `tag`) ont leur symbole dans `apple-icones.js`. Test : `cminsta.mjs`
    (et `cmdirect.mjs` pour la carte en direct).
- **Les profils** (`sp*` / `sv*`, `spPageHTML` → `.cm-pf.cm-ig`), **façon Instagram** (choix de l'utilisateur, 18 octobre 2026 ;
  refaits le 19 octobre 2026 ; toute la largeur du pupitre) : l'en-tête (`.cm-ig-h`, le verre du site, une nappe douce de la couverture choisie, `CM_COUV`) **en
  trois colonnes** — **la photo ronde** (`.cm-ro.xl`, 150 px ; l'anneau gris s'il a une story, un clic la montre) ; le pseudo et sa
  série, **Suivre** (capsule d'or) / **Modifier le profil**, partager, **les trois nombres d'Instagram** — publications, abonnés,
  abonnements —, des boutons (les abonnés et les abonnements ouvrent leur liste en feuille, `spListe`, en liste d'iOS ; les
  publications mènent au mur), « Trader vérifié » (seul : « · trades importés » retiré le 7 novembre 2026, « enlève la mention »), privé, ville (« Trade depuis » retiré le même jour : « enlève cette mention aussi » ; `P.depuis` reste calculé), la bio, les tags, ses prop firms (logos),
  « N demandes d'abonnement à accepter » sur le sien ; puis, derrière un filet, **ses 4 dernières semaines** (`svCal4HTML` :
  pastilles pleines vert / rouge toutes de même taille, point blanc les jours de payout certifié, aujourd'hui cerclé de gris). De
  600 à 820 px, les 4 semaines passent dessous ; sous 600 px, l'en-tête d'Instagram (la photo de 86 px à gauche, les nombres à
  droite). **Plus d'onglet Abonnements ni Records** : **les records à la une** (`cmHlHTML`, les bulles rondes des « à la une »
  d'Instagram : meilleure séance publiée — son net —, précision, série verte, semaine record, payouts certifiés, mois record,
  « L'année » — douze barres ; l'histogramme en feuille, `cmAnneeOuvrir` : le total en grand, un mois sur deux quand c'est étroit,
  conteneur `cmhi` — et « Côte à côte » — les deux photos ; toi et lui en barres, la meilleure en blanc, sans un montant,
  `cmCoteOuvrir`). Puis les onglets (sélecteur segmenté) : **Aperçu** = **le mur** de toutes ses publications (voir « Le mur et
  ses tuiles » ; lu par `cmMurCharger` : `where('uid','==',uid)`, 300 au plus, sinon celles du fil ; ses publications épinglées
  d'abord), **Replays** (seulement s'il en a : ses séances publiées avec leur graphique, en grille de trois affiches verticales —
  quatre dès 1 180 px —, comme les Reels d'un profil Instagram ; `sf.svTab = 'replays'`, `cmrGrilleHTML`, voir « L'Instagram du
  trading »), **Trophées** (la vitrine de
  dix, à la manière d'Apple Forme : la médaille dans un anneau qui se remplit en gris, `cmTropheeHTML`) et, sur le sien,
  **Enregistrés** (`cmFavsCharger`). Profil privé non suivi (`svPriveHTML`, `.cm-pf-verrou`) : l'en-tête, puis le cadenas, « Ce
  compte est privé », « Demander à suivre ». **Aucun montant** hors séance publiée (`data-montant="seance"`) et payout partagé : les
  payouts se comptent, jamais en dollars.
- **Modifier le profil** (`spEditer`, feuille de verre `#sf-prof .cm-sheet` sans liseré, en bas d'écran au téléphone) : photo (le brouillon
  survit au recadrage, `CM.brouillon`), ville, bio (160), style (8 tags au pouce gris), couverture, Confidentialité (`#sp-prive`,
  `#sp-cmp`, story) ; Échap ou × avec des changements → `jdConfirmer` (« Abandonner » / « Continuer »).
- Pièges : les classes courtes globales (`.or`, `.rouge`, `.pf`, `html.v2 .up`, `.pos` / `.neg`) — les modificateurs du
  module s'appellent `cm-dore`, `cm-danger`, `cm-mg`, `hausse` / `baisse` ; les champs se surchargent par `#view-commu` /
  `#sf-prof` ; le corps d'une feuille (`.cm-sheet-b`) garde ses blocs à leur hauteur (un interrupteur à hauteur minimale
  s'y laisserait écraser) ; dans le profil, `data-carre` sur l'histogramme ; une règle `… svg{width}` du module ne règle
  que la case d'une icône d'`apple-icones.js` (le symbole intérieur `svg.jd-sfi` porte sa taille en style).
