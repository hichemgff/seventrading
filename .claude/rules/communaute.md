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
# La Communauté : socle, Comparer, Classement, Fil, Explorer, profils (partie 1 sur 3)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

## La Communauté (dans `index.html`, hors couche v2)

- `soc*` : socle (publication `socPublier`, classement, Comparer les séances, replay `rp*`).
  **Comparer les séances** et le **Classement** vivent dans un module à part : `outils/communaute/comparer.js`
  et `comparer.css` (préfixe `cc-`, injectés par `python3 outils/comparateur/injecte.py` : CSS juste avant
  `responsive.css`, JS après l'Équation). Il **redéfinit** `socComparerHTML`, `socClassementHTML`, `rpBarre`,
  `rpMaj`, `wowCineOuvrir` / `wowCineFermer`, `scMonter`, `scMaj`, `scMonterTout`, `socMemeBougieHTML` et
  `socConsensusHTML` (une déclaration plus tardive remplace celle d'`index.html` : modifier le module, pas ces
  fonctions-là dans `index.html`). **Au style d'Apple** (choix de l'utilisateur, 13 octobre 2026) : plus de violet d'identité (ni bordure, ni liseré, ni anneau, ni lueur), sélecteurs segmentés au pouce gris, pastilles grises, vert / rouge pleins pour les seuls résultats. **Refait le 19 octobre 2026** (« quelque chose d'exceptionnel », sans rien ajouter). En tête, **une plaque éditoriale** (`.cc-tete` : « Aujourd'hui · Comparer les séances », le jour en titre et l'année en gris, « Jour commun », la pile d'avatars, quatre chiffres à filets — traders, trades, comptes, de … à … ; plus de numéro géant, de sol, de halo ni de point « en direct ») et le **rail de dates maison** (`.cc-j`, plus de `<select>`) : une case par jour, sans boîte (jour, date, pastilles des couleurs de ses traders, bulle `data-tip` des noms), les **jours communs** à deux traders sur une case grise, le jour choisi au pouce gris, aujourd'hui marqué d'un petit point gris, les bords en fondu, interrupteur d'iOS « Seulement les jours communs » (`CC.communs`), flèches ‹ › et défilement horizontal (au doigt sur mobile), flèches du clavier. Puis **une liste groupée d'Apple** (`.cc-liste-g`, conteneur `ccl`) : l'axe commun du jour en tête (`.cc-axe` : « Heure de Paris », les heures, « Net du jour ») et **un menu déroulant par trader** du jour (`.cc-tr`, toi d'abord puis par pseudo) : avatar (`sfAvatar`, sans anneau), **sa couleur** en pastille de légende (`.cc-pt`) devant le pseudo, le contrat en pastille grise (`.cc-ct`, part sous 430 px), dessous « N comptes · N trades · 09:32 → 11:49 » (`.cc-qui-m` ; les heures partent sous 720 px de liste, elles restent dans la bulle de la frise), **frise** de ses trades en barres pleines sur l'axe commun du jour (`.cc-fr`, heure de Paris, `ccBornes`, `ccAxeHTML`), **net du jour publié** (la vraie somme des comptes, vert / rouge plein), chevron (plus de bloc de chiffres `.cc-chif`) ; **replié par défaut**, `aria-expanded`, Entrée / Espace, « Tout déplier ». Déplié (`ccPanneauHTML`, dessiné seulement à l'ouverture) : bascule **Regroupé / Par compte** en sélecteur segmenté (`role=radiogroup`, flèches), **Regroupé par défaut** — `ccRegrouper` réunit les trades copiés d'un compte à l'autre (même entrée, sortie, heures, sens, quantité et contrat ; la k-ième copie d'un compte avec la k-ième des autres), net = somme des copies, marqués « ×N comptes » (`.cc-x`, pastille grise, bulle : les comptes) dans la **liste des trades** sous le graphique (heure de Paris ; Long / Short en pastilles grises ; survoler une ligne allume le trade, `ccSurligne`) — **jamais d'étiquette « ×N » sur les graphiques** (retirée, choix de l'utilisateur) ; un seul graphique (un par contrat si MNQ et MES le même jour). Par compte : un graphique par compte (logo de la firme). Le graphique (`.sg.sg-com`) : sans liseré, réticule gris, son état (« tracé simplifié », « affiché en 5m ») en gris. Le panneau ouvert est aéré, sans boîte dans la boîte : le graphique en écran sombre (`#0E0E10`), le rejeu à plat, les trades en lignes à filets. Les choix (déplié, mode) se gardent par trader pendant la visite (`CC.ouv`, `CC.mode`). Le rejeu est habillé (`rpBarre` : la barre de lecture d'Apple — bouton de verre, piste opaque #3A3A3C, part lue #AEAEB2, pouce blanc —, heure de Paris `E.dec`, net à l'instant, **vitesse** ×1 ×2 ×5 en sélecteur segmenté `ccVitesse` (40 px au doigt : la barre tient sur une ligne à 360 px), Voir tout, Plein écran) ; plein écran `#wow-cine.cc-cine` sur fond noir (avatar, net à l'instant, Fermer, Échap). **Couleurs des traders** `CC_COULEURS` (bleu → magenta et argent ; ni vert, ni rouge, ni or, ni turquoise ; `SOC_COULEURS` reprend la même liste), une par trader et par jour, stable d'un jour à l'autre — **seulement en pastille de légende et sur le graphique**. La même bougie (cartes à deux lignes, 6 puis « Voir les autres ») et le consensus (verdict, barre longs / shorts en gris, 8 niveaux puis la suite), sans plaque autour, partent des trades regroupés. Chargement : un squelette immobile (`ccChargeHTML(txt, 'cmp' | 'cl')`) ; un état vide a son action (`ccVideHTML(ic, titre, texte, action)`, « Régler ma présence » → `ccPresOuvrir`). Mouvement : une arrivée se joue une fois (`ccArrivee(clé, sig)` → `.cc-arrive`), un autre rendu sur place se fond (`.cc-maj`), le même ne bouge pas ; rien en mouvement réduit. Les **vraies bougies** (`sc*` : `scBlocHTML`, `scMonter`, `scMaj`) utilisent les mêmes fonctions que le graphique de la fiche (`sgCharger`, `sgCreer`, `sgTradesPrimitive` ; la légende Achat / Vente garde le bleu et le rouge de ses marques) ; le rejeu (`rpEtat`) n'affiche que les bougies et les trades déjà entrés à l'instant choisi (un trade ouvert n'a que son entrée ; cadrage figé). Ancien partage sans contrat : contrat deviné au niveau des prix (`scRacine` : Nasdaq → MNQ, S&P → MES) ; sinon, ou sans bougies, l'ancien tracé entrées/sorties revient (`.sc-repli`, en traits pleins).
  **Comparer tient toujours dans la page** (bug signalé le 14 octobre 2026 : chaque trader coupé avant son net, la vitesse du rejeu coupée) : les grilles du module ont une colonne `minmax(0,1fr)` et le rail des jours ne compte pas dans la largeur (`contain:inline-size`) — sans cela, un rail d'une vingtaine de jours partagés ou plus élargissait toute la page, que le `body` (`overflow-x:clip`) coupait à droite sans barre de défilement. Garde-fou : `.cc` et `#cm>#soc-host` en `min-width:0;max-width:100%`. Signe d'une page d'avant le correctif (onglet resté ouvert) : le rail commence au premier jour, flèche ‹ éteinte, le jour choisi pas centré.
  Test : `sccmp.mjs` (1440 900, 1280 800, 390 844, 360 740 ; 45 jours partagés : la colonne fait la largeur de la page, chaque trader montre son net et son chevron, la barre du rejeu et le graphique tiennent, aussi après un jour commun et « Seulement les jours communs »).
- **Le Classement** (même module, `socClassementHTML` ; refait le 23 octobre 2026, demande de l'utilisateur, capture du classement de
  Lucid à l'appui : « faire quelque chose comme ce qu'a fait Lucid, ne prends pas leur design, on garde notre design à nous, mais je
  parle de comment les sections sont faites ; un classement par payout, également les challenges validés, par jour, par mois et all
  time » ; l'ancien podium à marches et la bande des jours `ccBandeHTML` sont retirés ; puis, le même jour, « calque-toi sur Lucid
  en gardant notre design » avec le Prop Pass : la Gloire — **l'alpha** depuis le 30 octobre 2026, seuls les intitulés du Pass
  ayant changé — et le podium de cartes, voir plus bas). Un quatrième depuis le 1er novembre 2026, **Discipline** (les ligues de
  discipline et les défis entre amis : note `communaute-ligues`). **Trois classements** : **la Gloire
  de la saison** (le Pass, **par défaut** — `ccClBrd` rend `gloire` tant que le trader n'en a pas choisi un autre ; voir « Le Pass de la
  Communauté »), **les payouts certifiés** (le rang = leur nombre, `stats.jours[…].pn`, un ancien profil sans `pn` compte un payout par jour ; à égalité le
  montant, jamais affiché) et **les challenges validés** (`stats.jours[jour].cv` = les challenges validés ce jour-là, comptes réels
  seulement, au jour de `passedAt`, posé par `socJours` de `publier.js` ; depuis le début, le plus grand de leur somme et de
  `stats.val` ; à égalité, les payouts puis leur montant). **Aucun montant** : des nombres seulement ; profils privés et membres qui
  ne veulent pas apparaître exclus ; seuls les payouts qui ont leur certificat comptent (`cmCertifies`). Un clic ouvre la page profil.
  - **La tête** (`ccClTeteHTML`) : « Classement de l'alpha · Saison 1 · Le Labyrinthe quantique · encore N j » / « des payouts » / « des
    challenges validés », « Qui monte le plus haut » / « Qui encaisse le plus de payouts » / « Qui valide le plus de challenges »,
    « N traders classés à l'alpha / au nombre de … · période » ; à côté **« Ta place »** (`ccClMoiHTML` : ton
    avatar et sa mini-médaille sur le podium, ton rang en grand, « sur N », « Tu es le champion » / « sur le podium », ce qui te classe ; sur la Gloire, ce
    qui te manque pour passer devant celui d'avant, `.cc-moi-ec` : « +3 431 alpha pour passer devant Eyniss » ;
    un clic amène à ta ligne du classement complet, qui s'allume, `ccClVoirMoi` ; sinon la raison, ou « Pas encore classé ») ; dessous
    **trois choix en sélecteurs segmentés** (`role=radiogroup`, ← → Début Fin `ccSegTouche`) : **le classement** (Alpha · Payouts ·
    Challenges validés, `soc.clBoard` = `gloire` | `pay` | `chal`, `CC_BRD`), **la période** (Aujourd'hui · Cette semaine · Ce mois ·
    Depuis le début — « La saison » sur la Gloire —, `soc.periode`, `CC_PER`) et **qui** (Tous les traders · Mes abonnements, `soc.clQui` = `tous` | `abos`, `CC_QUI` : ceux que tu suis
    et toi) ; au téléphone, les noms courts (Payouts · Challenges, Jour · Semaine · Mois · Tout, Tous · Abonnements). Sur les payouts,
    « N payouts sans certificat ne comptent pas · Certifier › » (`.cc-cert` → `cmCertFeuille`).
  - **La période en chiffres** (`ccClSommeHTML`, `.cc-som`) : payouts certifiés, challenges validés, séances vérifiées, traders actifs
    (« dans la Communauté » ou « chez tes abonnements »), le symbole sur sa tuile grise, la bulle dit ce qui est compté ; sur la Gloire
    (« Toute la saison ») : la Gloire gagnée, le niveau moyen, les séances vérifiées, les traders actifs.
  - **Le podium** (`ccPodiumHTML`, `.cc-pod`, une carte `.cc-pod-c.r1` / `.r2` / `.r3` ; à la manière du Prop Pass de Lucid,
    23 octobre 2026 — il remplace la carte du champion et les deux dauphins d'avant : `ccChampionHTML` et `ccDuoHTML` restent, plus
    appelés ; ce n'est pas l'ancien podium à marches) : les trois premiers côte à côte, **le champion au milieu, plus haut** (920 px et
    moins : le champion sur toute la largeur, puis les deux autres ; 520 px et moins, l'un sous l'autre), chaque carte **sur la
    bannière que le trader porte** (`ps-ban ps-b-…` et un voile sombre `::after` ; la bannière du Minotaure, son taureau `psBanX`) :
    « Champion de la saison / du jour… » ou « 2e place », sa photo dans son cadre et la médaille d'or, d'argent ou de bronze, son
    pseudo (« Toi »), son titre (`ccTitreHTML`), sa ligue et son niveau, **le nombre qui le classe en très grand**, trois chiffres
    (`ccClStatsHTML` : sur la Gloire, niveau, ligue, payouts certifiés ; sinon jours de payout, dernier payout, challenges validés,
    séances vérifiées — ou dernier validé, réussite, payouts certifiés, séances vérifiées ; **jamais de jours verts** : choix de
    l'utilisateur du 18 octobre 2026 toujours en vigueur), pour le champion **ses payouts certifiés (ou challenges validés) en barres**
    (`ccClHistoHTML`, `.cc-hb` : jour par jour sur la semaine ou le mois, mois par mois sur 12 mois depuis le début ; rien pour
    aujourd'hui ni sur la Gloire ; un jour avec en vert plein, sans en petit trait gris, `ccClHisto`) et ses prop firms
    (`ccClFirmesHTML`), ses séances vérifiées, « Voir le profil » ; une place libre le dit (« La 2e place est libre · Un peu d'alpha
    / Un payout certifié suffit pour y monter »). En mode clair, les cartes gardent leur sombre (`clair.css`, sous `#soc-host` : la
    carte est un bouton remis à zéro par `all:unset`, qui remettait le schéma de couleurs à clair).
  - **Les ligues de la saison** (l'alpha seulement, `ccLiguesHTML`, `.cc-lg`) : une carte par ligue (Bronze, Argent, Or, Orichalque,
    Adamant, Minotaure ; six colonnes, trois puis deux au téléphone) — son emblème (`.ps-em`) et le niveau où elle commence, « Niveau
    10 à 24 », combien de traders y sont ; la tienne éclairée et marquée « Toi », « Encore 14 niveaux pour la ligue Or » en titre.
  - **Le classement complet** (`ccClTableHTML`, `.cc-cl-tab`, conteneur `cclb`) : un tableau à la Numbers — rang (la médaille pour les
    trois premiers), photo dans son cadre, pseudo (« Toi », le sceau des séances vérifiées, le sceau du niveau du Pass) et
    « certifiés · dernier il y a 2 jours » (sur la Gloire, son titre), puis **cinq colonnes de nombres** (`ccClCols` : Payouts, Jours
    de payout, Challenges, Séances vérifiées, Dernier payout — ou Challenges, Réussite, Payouts, Séances vérifiées, Dernier validé —
    ou, sur la Gloire, Gloire, Niveau (le sceau), Payouts, Challenges, Séances vérifiées), qui partent de la moins utile à 1 000 px (le dernier, déjà dit sous le
    pseudo), 860 et 720 px ; au téléphone (600 px), le rang, la photo, le pseudo et sa ligne, le nombre et son unité ; 20 lignes puis « Afficher les N
    suivants » (`CC.clTout`), ta ligne toujours en vue (après « … »), surlignée en gris. **Les sans-payout** (ou sans challenge validé)
    de la période à part, en pastilles (`ccClSansHTML`).
  - **Les records** (`ccRecordsHTML`, `CC_REC`, `ccClRecords` ; depuis le début, de la Communauté ou de tes abonnements) : six cartes —
    le plus de payouts certifiés, le plus de payouts en un jour (et le jour), le plus de challenges validés, **le challenge validé le
    plus vite** (le moins de séances tradées : `stats.cvSe`, posé par `socStats` de `publier.js`), le plus de mois avec un payout
    certifié, le plus de séances vérifiées — chacune son détenteur (photo, pseudo, « +N » à égalité) ou « À prendre ». Sur la
    Gloire, **les records de la saison** (`ccRecordsGloireHTML`) : le plus haut niveau, le plus grand alpha de la saison, la plus
    grosse semaine, le plus de fils d'Ariane (les bilans de Discipline de la saison).
  - **La médaille** (`ccMedHTML`, `.cc-med.med1` / `med2` / `med3` — jamais `.m3`, classe globale du monde 3D qui la cachait —) :
    frappée d'or, d'argent ou de bronze, l'un des rares ors permis, sans lueur ; `.mini` dans les lignes et « Ta place ».
  - **États vides** (une tuile et une action : « Régler ma présence », « Trouver des traders » pour tes abonnements, « Voir depuis le
    début », « Certifier mes payouts ») ; le chargement, un squelette immobile ; **l'arrivée, une fois** (les cartes montent, la
    médaille se pose, les barres poussent, les lignes en cascade ; rien en mouvement réduit) ; la légende du bas dit ce qui compte
    (certificats, comptes réels, à égalité le montant sans jamais l'afficher, aucun montant montré ; sur l'alpha : « L'alpha de la
    saison récompense les habitudes… Jamais un montant, jamais la prise de risque »).
  Test : `sccl.mjs` (1440 900, 390 844 ; aussi 1280 800, 360 740 : la Gloire par défaut, les trois choix, le podium — le champion et ses
  12 mois, les 2e et 3e et leurs médailles visibles —, le classement complet dans l'ordre, Ta place et sa ligne qui s'allume, la
  période en chiffres, les records ; aucun montant sur 3 classements × 2 portées × 4 périodes ; les challenges validés publiés jour par jour et le plus vite en N
  séances ; Mes abonnements ; le clavier ; « Certifier » qui fait compter un payout ; hors du classement, la raison ; rien de natif,
  rien ne déborde, cibles de 40 px au téléphone).
  - **À valider avec l'utilisateur** : « Depuis le début » ouvert par défaut ; « Mes abonnements » comme troisième choix ; les cinq
    colonnes du tableau et l'ordre où elles partent ; les six records (dont « le challenge validé le plus vite » en séances) ; la
    période en chiffres (traders actifs = ceux qui ont tradé) ; à égalité de challenges validés, les payouts puis leur montant ; la
    Gloire ouverte par défaut, le podium sur les bannières, les quatre records de la saison, les ligues.
- **Les payouts certifiés** (`cmCertifies` de `publier.js`) : un payout de la comptabilité dont **le certificat de la prop firm**
  (sa preuve, PDF ou capture) est dans le coffre-fort — relié au payout (`d.payout`), sinon un justificatif de la même firme au même
  montant (2 % près, reçu ou demandé), le plus proche en date (la règle du sceau de la vitrine). **Seuls eux comptent dans la
  Communauté** : `socStats` / `socJours` (le profil public), le classement, le pouls, les records et les trophées des profils, le rail
  « Payouts certifiés du mois ». Le fichier reste sur l'appareil : la Communauté ne voit que « certifié ». **La feuille des
  certificats** (`cmCertFeuille`, ouverte par « Certifier » du classement, d'un raccourci ou du choix d'un payout) : chaque payout,
  « Certifié » ou « Ajouter le certificat » (`cmCertAjouter` : le fichier choisi entre au coffre-fort relié au payout, le profil
  public se republie et la liste se relit, `socChargerPublic`).
- **Le module de la Communauté** (`outils/communaute/` : `socle.css`, `fil.css`, `fil.js`, puis `publier.js` / `publier.css`
  — ce qu'on publie — et `explorer.js` / `explorer.css` — Explorer —, refonte demandée par l'utilisateur : « un truc
  exceptionnel », au langage de Minotor ; puis, le 18 octobre 2026, « inspire-toi d'Instagram, principalement », montré sur l'aperçu de la
  branche puis en production le même jour) — injecté par
  `python3 outils/comparateur/injecte.py` (styles avant `responsive.css` : socle, fil, comparer, publier, explorer, direct, plein,
  messages, marche, vivant, replays, pass, mentions ; code après l'équation : fil, comparer, publier, explorer, direct, plein, messages,
  marche, vivant, replays, pass-donnees, pass-cosmetiques, pass, mentions — `direct.*`, voir « En direct dans la Communauté » ;
  `plein.*`, `messages.*`, `marche.*`, voir « La Communauté en plein écran » ; `vivant.*` et `replays.*`, voir « L'Instagram du
  trading : les Replays, les sondages, le Fil plus loin » ; `pass*` et `mentions.*`, voir « Le Pass de la Communauté »). Classes préfixées `cm-` ; les fonctions d'`index.html` du même
  nom (`renderCommu`, `socOnglet`, `socProfilHTML`, `sfRendre`, `sfPostHTML`, `spPageHTML`, `spEditer`…) sont remplacées
  par les déclarations plus tardives du module (les anciens styles `sf-` / `sv-` d'`index.html` ne servent plus). Hôte
  `#cm` (`data-casse="non"`) ; `data-onglet` = la rubrique ouverte (plus de `--ct` ni de `CM_TON` : les rubriques n'ont plus de couleur d'identité). **Au style d'Apple** (choix de l'utilisateur, 13 octobre 2026) : verre gris du site, tuiles d'icône grises #3A3A3C au symbole blanc, pastilles grises #2C2C2E, sélecteurs segmentés au pouce gris #5C5C61, interrupteurs et champs d'iOS ; vert / rouge pleins pour les seuls résultats ; l'or pour l'action principale (`cm-btn.cm-dore`, la capsule teintée d'or : Publier, Suivre un profil, Enregistrer) ; rien qui tourne, respire ou balaie. **Refaite une troisième fois le 19 octobre 2026** (demande de l'utilisateur : « améliore globalement l'espace communauté pour faire quelque chose d'exceptionnel, que ce soit la partie mur… ou encore l'explorer, le fil… ; ne rajoute pas de fonctionnalité » ; montrée sur l'aperçu de la branche) : la présentation seule — le contenu d'abord (le média en héros), moins de boîtes dans les boîtes, une typographie d'éditeur (SF Pro Display serrée ; 34 / 28 / 22 / 17 / 15 / 13 / 11 px), **toutes les rubriques à la largeur du pupitre** (le même jour : « que ça prenne la même taille que le haut, pas réduit, et ça pour toutes les sections de communauté » ; le Fil, Explorer et les profils ne sont plus des colonnes centrées de 640 ou 960 px), le mouvement d'Apple (opacité et déplacement, 200 à 360 ms, chaque arrivée une seule fois) ; voir les puces ci-dessous.
- **Le pupitre** (`#cm-seuil`, un seul par page — Classement et Comparer n'en ajoutent pas ; `cmSeuilMaj`, section « LE PUPITRE » de
  `socle.css` ; refait le 19 octobre 2026) : une plaque de verre (plus de liseré, de sol, de halo ni de rayon) **à la manière d'un
  grand titre d'iOS** — la ligne du jour en petites capitales (« En direct · lundi 19 octobre · lu à 14:32 », point gris fixe),
  « Communauté » (SF Pro Display, 34 px), la phrase du jour (`cmSeuilPhrase`), puis **la recherche de traders dessous** (`#sf-q`,
  380 px, `sfChercher`, liste `.cm-res` sous elle : flèches, Entrée, Échap) ; **le jour de la semaine en grand en haut à droite**
  (`#cm-s-mot`, le seul mot géant de la page, immobile, jamais sous la recherche) ; **quatre grands chiffres sur une ligne, sans
  aucun montant** (`cmPouls` → `cmSeuilInstrHTML`, `.cm-s-instr>.cm-in` : le nombre, ce qu'il compte, sa précision — ont tradé
  aujourd'hui et la pile d'avatars sans anneau ; le moral du jour, barre pleine vert / rouge ; posts du jour dont séances ; payouts
  certifiés de la semaine, en nombre ; un profil privé n'y est jamais compté ni montré ; quatre colonnes jusqu'à 820 px de pupitre,
  les libellés passent à la ligne) ; puis **le pouls sur sa propre ligne** (`#cm-pouls`, `cmPoulsMontrer` : un événement des
  7 derniers jours toutes les 5 s — payout, série verte, séance partagée, post — la photo, la phrase, l'heure, qui change en fondu ;
  pause au survol, clic = le profil, la story ou le post ; les points de page au bout, gris #48484A, celui du moment #AEAEB2) ;
  enfin **les six rubriques** en sélecteur segmenté d'Apple — **Le Fil · Explorer · Minotor Pass · Classement · Comparer · Mon profil** (« Le Pass » jusqu'au 7 novembre 2026, note `communaute-pass-5`)
  (`#cm-tabs`, posées par `cmTabsBoutons` : `index.html` ne pose que la piste ; `cmTabsMaj`, `cmPil` : piste grise, pouce #5C5C61 ;
  flèches, Début, Fin ; pastille des demandes d'abonnement sur Mon profil, des récompenses à réclamer sur Le Pass — le rouge des
  badges, « 9+ » ; au téléphone, six colonnes égales au symbole au-dessus d'un nom court — Fil, Explorer, Pass, Podium, Comparer,
  Profil —, le nom entier lu par un lecteur d'écran ; Le Pass le 23 octobre 2026, voir « Le Pass de la Communauté »). Au téléphone : les rubriques
  sous le titre, puis (sur le Fil seulement) le pouls sur deux lignes, trois chiffres et le moral. Piège : la classe `.cm-in` sert
  aussi à l'apparition d'une publication — une règle des instruments se pose sur `.cm-s-instr>.cm-in`, jamais sur `.cm-in` seul.
- **Ta présence** (`#soc-profil`, `socProfilHTML` de `fil.js`, sur Classement et Comparer ; refaite le 19 octobre 2026 — ses styles
  sont dans `comparer.css` sous `#soc-profil`, ceux de `socle.css` restant dessous) : **repliée en une ligne** dès que le pseudo est
  choisi — ton avatar (`sfAvatar` dans `.cm-pres-i`), « Ta présence », les pastilles grises (le pseudo `.nom`, ✓ / × Classement,
  ✓ / × Comparer, Story ; plus de point de couleur) et « Régler » (`cmPresBascule`, `CM.presOuv`) ; **dépliée** : une liste des
  Réglages d'iOS (`.cm-pres-li` : tuile grise `.cm-pres-tu`, libellé `.cm-pres-lb`, contrôle à droite) — Ton pseudo (`#soc-pseudo`),
  Dans le classement (`#soc-visible`), Dans « Comparer les séances » (`#soc-cmp`), Ma story (`#soc-story`, sélecteur segmenté de
  trois choix, champ caché) —, « Replier » et **« Enregistrer » en capsule teintée d'or** (`cm-dore`) en tête, la note dessous ;
  redessinée seulement si ses réglages changent (`dataset.sig`). Profil privé : bandeau `.soc-prive-b` et « Passer en
  public » (`socPasserPublic`, `jdConfirmer`) ; il sort du classement et de « Comparer ». Les séances partagées
  (`socTradesPartages`) restent sous ~850 Ko : au-delà, les jours les plus anciens partent (Firestore refuse un document
  de plus de 1 Mo). Signalements des admins : `#soc-signal` (`socSignauxHTML`). Test : `socprive.mjs` (et 390 844).
