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
# La Communauté : socle, Comparer, Classement, Fil, Explorer, profils (partie 3 sur 3)

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

- **Le bilan du mois** (`publier.js` : `cmBilMois`, `cmBilPayload`, `cmBilPickHTML`, `cmBilHTML` ; `publier.css`, « Le bilan du
  mois » ; 30 octobre 2026, demande de l'utilisateur : « dans Communauté, dans payout, donne la possibilité de partager son bilan du
  mois en payout total et en net ») : une pièce jointe de plus du compositeur, **« Bilan du mois »** (`sf.att = 'bilan'`, puce entre
  Payout et Challenge, symbole `histo` ; « Dans : Payout », catégorie `payout`), et une ligne du **raccourci de la section Payouts**
  (« Ton bilan de septembre 2026 · $1,745 de payouts · +$1,745 net », « Partager » → `cmRacBilan`, « déjà partagé » ensuite).
  - **Ce qu'il compte** (`cmBilMois`, la comptabilité de toutes les lignes, réelles par nature : une comptabilité n'a jamais de ligne
    démo ; le mode Swing ne la filtre pas) : par mois, **les payouts reçus** (`amount`, jamais ceux qui attendent, `attente` — la
    règle de la comptabilité), leur nombre, combien sont certifiés (`cmCertifies`), leurs prop firms (de la plus grosse à la plus
    petite) ; **les dépenses** (`price`, un remboursement en moins) ; **le net = payouts − dépenses**. Les 12 derniers mois qui ont une
    ligne ; le mois proposé : celui-ci s'il a déjà un payout, sinon le dernier qui en a un (`cmBilDefaut`).
  - **Le choix** (`cmBilPickHTML`, `.cm-pk-bil`) : les mois en pastilles (« Sept », « Déc 25 » ; « · » et la bulle « Déjà partagé »),
    puis **ce que tu montres** en sélecteur segmenté — **Payouts et net** (par défaut) · **Payouts** · **Net** (`sf.bilVue`, `CM_BIL_VUES`) —,
    l'aperçu et une phrase qui dit ce qui part (« Seul le total de tes payouts part : tes dépenses et ton net restent privés »). Le
    texte se propose tout seul dans un champ vide, ou qui n'a que le texte proposé d'avant (`cmBilRemplir`, `sf.bilTxt` : « Mon bilan
    de septembre 2026 : $1,745 de payouts, +$1,745 net une fois mes dépenses retirées. #payout »).
  - **Ce qui part** (`cmBilPayload`) : **seulement ce qui est montré** — `bil = {m, vue, pay, n, cert, f (4 firmes au plus), dep, net}`
    (« Payouts » : ni `dep` ni `net` ; « Net » : ni `pay` ni `dep`) ; refusé par les règles, il part dans l'enveloppe du texte comme
    les autres champs (`cmEnv` le relit). `social.partages` retient `bil:AAAA-MM`.
  - **La carte** (`cmBilHTML`, `.cm-bil`, dans le média de la publication `.cm-media-bil`, et en petit dans un repartage) : « Bilan du
    mois », le mois en grand, deux chiffres à filets — **les payouts reçus en vert** (« 1 payout · dont 1 certifié ») et **le net en
    vert ou en rouge** (« Dépenses : $0 », ou « payouts moins dépenses » quand les dépenses ne sont pas montrées) —, la barre pleine
    payouts / dépenses (vert, gris #636366) et sa légende (« $8.10 pour 1 $ investi »), les prop firms en pastilles. Les montants
    portent `data-montant="bilan"` (le trader les a choisis). **La tuile du mur** (`cmTuileHTML`, `.cm-tuile.pay.affiche.bil`) : « Bilan
    · Septembre 2026 », le net en grand (ou le total des payouts), « $1,745 de payouts · net ». Le pouls dit « a partagé son bilan du
    mois ». Test : `cminsta.mjs` (le calcul refait à part, le raccourci, le compositeur, « Payouts » et « Net » qui ne laissent partir
    que leur part, la publication, la carte, « déjà partagé », la tuile).
  - **À valider avec l'utilisateur** : les payouts reçus seulement (pas ceux en attente) ; les trois façons de le montrer ; la barre
    payouts / dépenses et « pour 1 $ investi » ; le texte proposé.
- **À valider avec l'utilisateur** (la refonte du 19 octobre 2026) :
  - **le pupitre** : la recherche sous le titre, le jour seul en haut à droite, le pouls sur sa ligne au-dessus des rubriques ;
  - **le compositeur** : replié sur une ligne et ses quatre ronds (trois sous 380 px) ; une seule invite, « Raconte ta séance… » ;
  - **les deux derniers commentaires sous chaque publication** : une lecture Firestore (`limit(2)`) par publication commentée
    quand elle paraît, un coût ;
  - **une publication** : l'heure courte, la série cachée sous 380 px, la catégorie en texte gris, les libellés des trois chiffres
    en minuscules sous le nombre ; « Agrandir » réduit au rond de l'en-tête ; la publication en grand sur deux colonnes dès 960 px ;
  - **le mur** : le challenge validé dit « Validé » sans son P&L ; le net arrondi des tuiles ; la citation plus grande à
    72 caractères ou moins ;
  - **la largeur** : le rail du Fil de 300 à 360 px selon la place, quatre colonnes au mur et à la mosaïque dès 1 180 px de
    conteneur, le podium du Classement resté centré (700 px) dans sa rubrique pleine largeur ;
  - **Explorer** : la grande tuile tous les six (aucune sous 5 publications), les explications des trois façons
    de trouver un trader en bulles, plus de libellé « Payouts certifiés » sur les cartes des plus performants ;
  - **le profil** : les 4 semaines en colonne à droite de l'en-tête ;
  - **le Classement** : les rangs des marches en 68 / 52 / 44 px (hors de l'échelle de 34 px), des marches plus hautes
    (150 / 112 / 86 px), pas de bande des jours au téléphone, la phrase « à égalité, le montant départage » dans la note du bas ;
  - **Comparer** : le bloc de chiffres de droite (`.cc-chif`) retiré, les heures d'un trader parties sous 720 px de liste, le
    contrat sous 430 px ;
  - **Ta présence** : « Enregistrer » en capsule teintée d'or, ton avatar à la place de l'icône ;
  - **les minutages** : les marches en 360 ms, les avatars 180 ms après, 40 ms d'une place à l'autre, une cascade de 30 à
    40 ms.
- **À valider avec l'utilisateur** (les commentaires et Explorer, 19 octobre 2026) :
  - **les commentaires** : une réponse toujours rangée sous le commentaire du haut du fil (un seul niveau, comme Instagram) ;
    « Liké par l'auteur » ; « @Pseudo » mis d'office dans le champ ; les likes de commentaires dans le vote (`votes.<uid>.c`,
    300 au plus) ; le trophée « Respecté » devenu « Apprécié » ;
  - **À la une** : six histoires au plus (en direct, la séance du jour, le payout de la semaine, le trader de la semaine,
    l'analyse qui fait parler, le challenge validé), 8 s par carte, le défilement seul arrêté pour la visite au premier geste ;
  - **Pour toi** : les poids (un abonnement en commun 4, une prop firm 2, un style 1,5, la ville 2, les abonnés 0,3 chacun, une
    séance ces deux semaines 1) ; ceux que tu suis déjà écartés ;
  - **Par prop firm** : seulement les firmes où un autre trader que toi trade ; 8 puis « Voir les N autres » ;
  - **À explorer** : les tags du moment à partir de deux publications, six au plus.
- « Mon profil » (barre du haut) = données personnelles et sécurité (`profil*`),
  distinct de la page profil de la Communauté.
- **Depuis le 7 novembre 2026, une couche par-dessus tout ça** : `sphere.*` (note `communaute-sphere`) — les écrans qui entrent dans
  le sens du geste, les nombres qui défilent, le cœur qui éclot, la présence « Là maintenant », le profil en vitrine (bannière,
  photo qui la chevauche, titre et insignes du Pass, vitrine du Codex, records en tuiles, « Partager le profil » et l'adresse
  `#communaute/trader/<pseudo>`), le Classement qui bouge (▲ ▼ depuis ta dernière visite), le pouce de la barre du téléphone. Ce
  qui est décrit plus haut reste vrai sous elle ; ce qu'elle change d'apparence est dit dans sa note.
