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
