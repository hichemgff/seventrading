# Minotor testé par douze traders simulés — le rapport

> **Ne pas s'en servir pour les priorités** (choix de l'utilisateur, 26 octobre 2026 : « c'est erroné, ne prends pas en compte
> ça ») : ce sont des traders simulés, pas des retours d'utilisateurs. Les vrais retours viennent de l'utilisateur et de ses
> proches qui testent le produit.

Premier tour du panel de testeurs (`/minotor-testeurs`), le mercredi 14 octobre 2026, entre 22 h 30 et 23 h 15 (heure de
Paris, après la clôture de Wall Street). Douze traders simulés ont piloté le vrai Minotor : la page même de la production, sur le
compte de démonstration de Thomas (treize comptes, cinq semaines de trades, huit mois de payouts et de dépenses). Huit
étaient sur ordinateur, quatre sur téléphone, avec cinq profils : trois débutants en challenge, quatre traders
multi-comptes, deux financés expérimentés, deux traders à temps partiel et un scalpeur des annonces.

Chacun a :
- découvert l'app librement ;
- visité deux sections imposées ;
- fait quatre tâches sur sept, vérifiées automatiquement dans la page ;
- rempli un questionnaire.

Les chiffres détaillés sont dans `resultats.md`, chaque geste dans `journaux/`.

## La réponse en trois lignes

1. **Ils comprennent et ils y arrivent** : 46 tâches réussies sur 48, aucune erreur de la page en 600 gestes. Chacun a
   su dire à quoi sert le tableau de bord, une fiche de compte ou la Discipline. Mais ils y arrivent **en fouillant** :
   - l'accueil est jugé trop long par dix testeurs sur douze ;
   - le jargon maison en bloque neuf (mode boss, Empire, Cycles, jalons, buffer, clip size, branche T2) ;
   - huit doutent des chiffres quand deux montants semblent se contredire.
2. **Ce qui leur sert le plus** :
   - **la fiche d'un compte** : utilité 4,75 sur 5, dans le top 3 de neuf testeurs ;
   - **le tableau de bord** : top 3 de sept ;
   - **les Challenges** : 4,44 ;
   - **la comptabilité** : 4,4 ;
   - **les Statistiques** : 4,33 ;
   - **la Discipline** : la plus claire, 4,33 sur 5.

   L'**Équation du risque** est jugée utile (3,83) mais c'est la moins claire (2,33). Le **Mode Trading** est le deuxième
   moins clair (2,5).
   Live, Communauté, Dictionnaire, Empire, Cycles et Coffre-fort ne sont presque jamais ouverts. Leurs noms ne disent pas
   ce qu'il y a dedans, ou la section ne les concerne pas.
3. **Ce qui les ferait lâcher** : saisir ou importer chaque séance à la main (neuf testeurs voudraient que leurs comptes se
   remplissent tout seuls), et ne pas pouvoir se fier à un chiffre. L'écart de 371 $ après l'import d'une séance de 345,58 $
   a inquiété les sept qui l'ont fait.

Recommandation moyenne : **6,9 sur 10** (de 6 à 8). Personne ne la rejette, personne ne la recommanderait les yeux fermés.
La phrase qui revient, presque mot pour mot : *« plus complet et plus beau que mon Excel / mon carnet, mais il en dit
trop à la fois et parle la langue des pros »*.

## Ce qu'ils arrivent à faire

| Tâche | Réussies | Gestes (médiane) | Facile (sur 5) | Où ça coince |
|---|---|---|---|---|
| Trouver son gain du mois | 7 / 7 | 1 | 4,6 | L'accueil s'ouvre sur « Depuis le début » (9 244 $), un piège que sept testeurs signalent. Quatre noms pour des chiffres voisins : Net réel, Bénéfice net global, Argent réel, Bilan net. |
| Le bilan du soir (Discipline) | 6 / 6 | 5 | 4,3 | Pas de bouton « Enregistrer » ni de message : ils remontent vérifier le 5/6. La checklist est sous la ligne de flottaison. « Tout est respecté » en haut et « Tout cocher » en bas se ressemblent. |
| Le prochain payout (Apex 100K PA) | 7 / 7 | 5 | 3,4 | Trois ou quatre montants pour une seule question : 615 $ avant le buffer, 3 315 $ « restant », 0 $ retirable, plafond 2 700 $, minimum 500 $. Aucune phrase « payout possible aujourd'hui : non, il manque 615 $ », que six réclament. Sur la page Financés, « Retirable 624 $ » à côté de « Payouts prêts : 0 ». |
| Le 50K le moins cher | 7 / 7 | 7 | 3,4 | La tuile « Le moins cher » reste sur un 25K même filtré en 50K (sept testeurs). La liste « classée par prix » range l'Apex à 24,90 $ en sixième : elle compte l'activation sans le dire, et quatre ont douté. Les prix datent du 10 octobre. |
| Les conditions du jour (Équation) | 7 / 7 | 4 | 3,0 | Le feu se voit tout de suite, mais la taille par compte est loin dessous. Contradictions détaillées plus bas. |
| Enregistrer sa séance (Topstep 50K) | 7 / 7 | 11 | 3,3 | Aucun bouton de l'accueil n'y mène ; trois sont d'abord allés au Mode Trading ou au Calendrier. Une fois sur la fiche, l'import du relevé est le moment le plus apprécié du test. Mais le solde bouge de 371 $ pour une séance de 345,58 $, sans explication (voir plus bas). |
| Ajouter un challenge Apex 50K | 5 / 7 | 12 | 2,7 | La tâche la plus dure (voir le détail sous ce tableau). |

L'Équation du risque se contredit trois fois :
- 15/20 est affiché « Prudence » alors que l'échelle dit « Feu vert : 15 et plus » (cinq testeurs) ;
- la ligne du Topstep dit « feu vert » sous un titre « Prudence » (quatre) ;
- le Mode Trading annonce « 5 contrats max » pour le même compte quand l'équation conseille 1 micro (deux) ;
- s'y ajoute le jargon : branche T2 → T4, clip size, matelas, dynamique.

L'ajout d'un challenge est la tâche la plus dure :
- « Ajouter un compte » n'est pas sur l'accueil ;
- la « formule d'évaluation » (Intraday, EOD, Sans activation) n'est pas comprise ;
- surtout, **aucun champ pour le prix payé** (sept testeurs) : l'assistant inscrit 24,90 $ (le prix avec code promo) en
  comptabilité au lieu des 167 $ payés. Une testeuse l'a corrigé à la main dans le journal de la comptabilité, deux autres
  l'ont cherché sans trouver ;
- la dernière étape est en anglais (« Rules of engagement », « Clip size », « Daily Loss Limit ») ;
- ouvert depuis la recherche de l'accueil, l'assistant part sur « Funded » ;
- l'échec du pilote (P001) vient en partie de la limite de 12 gestes, passée à 15 ensuite ;
- P006, sur téléphone, n'a pas pu ouvrir la liste des prop firms : c'était une limite de la salle (voir « Les limites »).

**L'écart de 371 $ après l'import** a été vérifié : importer un relevé recalcule les frais de toutes les séances déjà dans
le carnet du compte avec le barème de la firme (0,74 $ l'aller-retour MNQ chez Topstep). Les douze séances précédentes ont
pris environ 25 $ en tout, sans que l'app le dise. Une testeuse a vu sa « pire séance » passer de −5 $ à −2 $ toute seule.
Sur un vrai compte, l'écart dépend des frais d'avant l'import. Dans la démonstration il est grossi, parce que les séances y
étaient comptées à 1,04 $ le contrat. Le mécanisme, lui, est réel et silencieux.

## Section par section

| Section | Visiteurs (dont d'eux-mêmes) | Clarté | Utilité | Ouverte chaque jour ou semaine | Top 3 | Ce qui les perd |
|---|---|---|---|---|---|---|
| Fiche d'un compte | 12 (1) | 3,7 | **4,75** | 100 % | 9 | Trois montants pour « puis-je retirer ? » ; BOSS ; « Payout sorti » pris pour une demande de payout (quatre) ; le haut de la page (dates, Dupliquer) avant les chiffres |
| Tableau de bord | 12 (12) | 3,3 | 4,2 | 100 % | 7 | Trop long (sur téléphone, 23 % après quatre défilements) ; quatre « net » différents ; Le trésor, La vitrine, mode boss, jalons, « Traduire mon net en choses concrètes » (incompris par sept) |
| Challenges | 9 (4) | 3,8 | 4,4 | 100 % | 4 | Mode boss ; « Lier des comptes », Copy Apex, Déployer ; « Challenge passé » pris pour un état ; la marge avant de cramer chaque compte n'est pas visible (six la cherchent) |
| Comptabilité | 5 (1) | 3,4 | 4,4 | 40 % | 2 | « Part des firmes », « 11 à préciser » ; pas de filtre « Ce mois » ; Apex et Apex Trader Funding comptés comme deux firmes (en partie dû à la démonstration, qui écrit les deux noms) |
| Mois par mois | 2 | 4,0 | 4,5 | 0 % | 1 | Le titre de la page est « Comptabilité » : quelle différence avec l'autre entrée ? |
| Statistiques | 3 (2) | 3,7 | 4,3 | 100 % | 2 | Edge, profit factor, espérance, « nouveau · avant — », « À confirmer (6) » ; deux « meilleures » plages horaires différentes |
| Discipline | 6 | **4,3** | 4,0 | 100 % | 3 | Pas de bouton Enregistrer ; Configurer / Régler ; voudraient que « Équation remplie » et « Journal rempli » se cochent tout seuls |
| Comparateur | 8 | 3,9 | 4,0 | 12 % | 1 | Tuile « Le moins cher » hors filtre ; tri qui compte l'activation sans le dire ; EOD, DLL, constance, la note sur 10 non expliquée ; pas de date de fin de promo par offre |
| Équation du risque | 6 (2) | **2,3** | 3,8 | 100 % | 3 | Les contradictions ci-dessus ; « avant la séance » à 23 h ; le nom « fait maths » |
| Mode Trading | 6 (1) | 2,5 | 3,5 | 100 % | 3 | Très dense ; IBL, MOC, Tier 1, VXN, Mur / Colonne ; les bulles « Flat à … » cachent le contenu ; « équation non posée » alors qu'elle avait été lue ; en quittant, le menu du compte s'ouvre (souris posée dessus) |
| Ajouter un compte | 7 | 2,9 | 4,0 | — | 0 | Voir les tâches |
| Financés | 4 | 3,0 | 4,0 | 75 % | 1 | « Retirable 624 $ » face à « Payouts prêts 0 » ; « 100 % payés » avec un compte cramé |
| Calendrier | 3 | 4,0 | 3,3 | 100 % | 0 | Le panneau du jour ne propose que Dépense et Payout, pas « Ajouter ma séance » (deux l'y ont cherché) |
| Cycles | 2 | 3,0 | 3,0 | 0 % | 0 | Le nom ne dit pas « réinvestir mes payouts » ; cagnotte, tranche, grand livre, tarif de pack |
| Empire | 1 | 3,0 | 2,0 | 0 % | 0 | Le vocabulaire du jeu ; « une version sans le jeu » |
| Live | 1 | 2,0 | 1,0 | 0 % | 0 | La différence avec Financés n'est dite nulle part |
| Communauté | 2 | 4,0 | 2,0 | 0 % | 0 | « Respect » ; voudraient savoir si les résultats sont vérifiés |
| Dictionnaire | 1 | 4,0 | 2,0 | 0 % | 0 | Utile pour un débutant, mais trois n'y ont pensé qu'après coup : les définitions manquent à l'endroit du mot |
| Coffre-fort, Objectifs, Mon profil | 1 chacun | 3 à 4 | 2 à 3 | — | 0 | La pastille « 0 » du Coffre-fort ; « Au rythme », « Régler » ; la sécurité des données (où sont-elles, double authentification) |

**Où ils vont d'eux-mêmes** : en découverte, après l'accueil, la première section ouverte est le plus souvent les
Statistiques ou l'Équation (deux fois chacune), puis la recherche, le Mode Trading, les Challenges, une fiche, la
comptabilité ou Mon profil. Sur toute la découverte, les Challenges sont la section la plus visitée d'elle-même (quatre
testeurs). Personne n'est allé spontanément vers Empire, Cycles, Coffre-fort, Live, Communauté ou Dictionnaire.

Pourquoi ces noms ne leur parlent pas :
- « Empire », « Cycles », « Coffre-fort », « Mois par mois » : ne disent pas ce qu'il y a dedans ;
- « Mois par mois » ressemble à la Comptabilité ;
- les pastilles « — » ou « 0 » à côté de Discipline, Objectifs, Mois par mois et Coffre-fort font croire à des sections
  vides (quatre testeurs).

**Débutants et téléphones** : les écarts sont faibles. Les trois débutants ont réussi toutes leurs tâches, mais ce sont eux
qui butent le plus sur les mots (buffer, EOD, Live) et qui demandent un « mode débutant ».

Sur téléphone, plusieurs éléments sont coupés :
- le tableau de l'import ;
- le journal de la comptabilité ;
- les filtres du calendrier ;
- la recherche du Dictionnaire.

## Les mots qui bloquent

Par ordre de fréquence :
- **mode boss** (neuf testeurs) ;
- **Empire** et **Cycles** (sept chacun) ;
- **Traduire mon net en choses concrètes** (sept) ;
- **jalons** (six) ;
- **Part des firmes** (cinq) ;
- **clip size**, **branche de l'arbre / attends T2 → T4** et **Équation du risque** (quatre) ;
- **buffer**, **matelas / dynamique**, **Mur / Colonne**, **Le trésor / La vitrine**, **Lier des comptes / Copy Apex**,
  **À préciser**, **Payout sorti**, **Live**, **EOD / Intraday / Sans activation**, **profit factor**, **nouveau · avant —**.

À part : les libellés en anglais de l'assistant (Funded, Rules of engagement, Daily Loss Limit).

## Ce qu'il faudrait changer, du plus important au moins important

Des propositions, à valider ; rien n'a été modifié.

1. **Un bloc « Aujourd'hui » en tête de l'accueil**, avant la citation et le coffre. Il donnerait :
   - le P&L du jour ;
   - la marge avant de cramer chaque compte ;
   - le feu et la taille du jour ;
   - les payouts possibles.

   Le reste descendrait plus bas. Preuve : onze testeurs le demandent sous une forme ou une autre, dix trouvent l'accueil trop long.
2. **« Saisir ma séance » à portée de main** : un bouton sur l'accueil, sur la carte d'un compte (aujourd'hui dans le menu
   ⋯), dans le panneau du jour du Calendrier et dans la recherche. Preuve : 11 gestes en médiane, trois détours.
3. **Dire ce que fait un import** : « +345,58 $ pour cette séance ; les frais de tes 12 séances précédentes ont été
   recalculés avec le barème Topstep : +25,50 $ ». Ajouter un message « Séance enregistrée ». Preuve : les sept testeurs de
   la tâche ; quatre disent qu'un écart inexpliqué les ferait partir.
4. **Une réponse en une phrase sur chaque financé** : « Payout possible aujourd'hui : non, il manque 615 $ » ou « oui,
   jusqu'à X $ ». La mettre sur la carte, la fiche et la page Financés, et réconcilier « Retirable » avec « Payouts prêts ».
   Renommer « Payout sorti » en « J'ai reçu un payout ». Preuve : six le demandent, quatre ont pris le bouton pour une
   demande.
5. **L'Équation en une ligne d'abord** : « Aujourd'hui : Prudence · Topstep 50K : 1 micro au plus ». Ensuite :
   - expliquer pourquoi 15/20 donne Prudence ;
   - accorder le feu des lignes de comptes avec le titre ;
   - distinguer « taille max de la firme » (Mode Trading) et « taille conseillée du jour » ;
   - définir sur place branche, clip size, matelas et dynamique.

   Preuve : clarté de 2,3 sur 5, la plus basse.
6. **L'assistant d'ajout** :
   - un champ « prix payé » (et la date d'achat) prérempli par le comparateur mais modifiable ;
   - le prix de chaque formule pour la reconnaître ;
   - Challenge par défaut ;
   - tout en français ;
   - le bouton « Ajouter un compte » aussi sur l'accueil.

   Preuve : la tâche la plus dure, et sept testeurs bloqués sur le prix.
7. **Le comparateur** :
   - la tuile « Le moins cher » suit la taille choisie ;
   - le tri dit « tout compris (activation comprise) » ;
   - la date de fin de promo sur chaque offre ;
   - la note sur 10 expliquée.

   Preuve : sept et quatre testeurs.
8. **Les mots** : une définition au survol (ou au toucher) qui renvoie au Dictionnaire, pour mode boss, buffer, EOD, clip
   size, jalons et part des firmes. Rendre les entrées du menu plus parlantes, ou les sous-titrer : « Cycles » → réinvestir
   mes payouts ; « Empire » → le jeu ; « Mois par mois » face à « Comptabilité ». Cacher les pastilles « — » et « 0 ».
9. **Un seul nom pour le net** : aujourd'hui Net réel, Bénéfice net global, Argent réel, Bilan net et P&L en cours. La bande
   défilante montre le P&L total d'un financé (+7 435 $) quand sa carte montre le gain encore dans le compte (+2 485 $).
   Ouvrir l'accueil sur « Ce mois », ou le dire plus fort.
10. **La Discipline** : un « Bilan enregistré » visible, et la checklist plus haut. « Équation du risque remplie » se coche
    déjà toute seule quand on pose l'équation ; il faut le dire dans la carte. Faire de même pour « Journal rempli ».
11. **Le téléphone** : raccourcir l'accueil, et faire tenir les tableaux de l'import et du journal ainsi que les filtres du
    calendrier. La bulle « Demain, jour d'annonces » cache le titre à l'ouverture.
12. **La confiance** : une page « Tes données » (où elles sont, comment elles sont protégées, l'export qui existe déjà dans
    Mon profil, la suppression), et pourquoi pas une double authentification.
13. **La connexion automatique** à Tradovate ou NinjaTrader : c'est le premier frein à l'adoption pour neuf testeurs. C'est
    un chantier à part, hors de ce rapport.

## Les limites

- **Des traders simulés**, pas de vrais traders. Ils trouvent vite ce qui est flou ou caché ; ils ne disent rien de ce que de
  vrais membres utilisent vraiment, au jour le jour. Pour savoir quelle section est vraiment la plus utilisée, il faudrait
  compter les ouvertures de chaque section dans l'admin (on peut l'ajouter).
- **Un compte déjà rempli** : la découverte d'un membre neuf (l'onboarding, l'app vide) n'est pas testée. Deux testeurs ont
  dit craindre justement ce moment.
- **L'heure du test** : entre 22 h 30 et 23 h 15, Wall Street fermé. D'où l'« avant la séance » à 23 h et les bulles « Flat à … ».
- **Des choix du compte de démonstration** :
  - drawdown de 2 500 $ et 4 contrats sur ses Apex 50K, quand le comparateur donne 2 000 $ et 6 pour la formule Intraday
    (relevé par deux testeurs) ;
  - deux noms pour la même firme dans ses dépenses (« Apex » et « Apex Trader Funding ») ;
  - frais de 1,04 $ le contrat, qui grossissent l'écart de l'import.
- **La salle de test** :
  - le pilote a révélé deux défauts, corrigés avant les autres (le menu qui ne remontait pas, la clé du « moins cher » ;
    sa réponse a été revérifiée) ;
  - sur téléphone, la liste des prop firms de l'assistant ne s'ouvrait pas, car la salle « touchait » l'élément au lieu de
    l'endroit : corrigé pour le prochain tour, P006 en a pâti ;
  - les dates au format américain (10/14/2026) et les heures en AM / PM viennent de la langue du navigateur de la salle,
    pas de Minotor ;
  - la carte thermique du Mode Trading (TradingView) ne se charge pas dans la salle.
- **Douze testeurs** : assez pour voir ce qui revient chez la moitié d'entre eux, pas pour départager deux sections à
  quelques dixièmes près.
