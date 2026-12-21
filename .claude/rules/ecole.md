---
paths:
  - outils/ecole/**
  - outils/tests/ecole.mjs
---
# L'École (`outils/ecole/`, préfixe `ec`, état `EC`, vue `ecole`, 21 décembre 2026)

Demande de l'utilisateur : « une section dans Minotor pour les écoles, pour qu'elles puissent suivre les progrès de leurs étudiants,
l'avancement de leurs comptes, choisir leurs élèves… une vraie section que je pourrais proposer aux écoles et aux formateurs de trading,
comme support pour le suivi de leurs élèves, y intégrer leurs cours, leurs vidéos, et que chaque école ait sa propre communauté à
l'intérieur ; quelque chose d'exceptionnel avec un vrai effet wow ; tu ne déploies pas, je veux voir ça en test d'abord ». Première
version en aperçu (commit f220e24) ; il a répondu « Retouches d'abord », puis : « un vrai espace pour une école en mixant ce que peut
faire Discord pour la communauté, ce que fait Coursera pour l'import des vidéos et la formation en vidéo à distance, et le suivi des
élèves ». **Deuxième version, en aperçu (branche seule), pas en production** : attendre son retour avant de déployer.

## Où
- `ecole.js` / `ecole.css`, injectés par `outils/comparateur/injecte.py` après Learning (code après les comptes et la vidéo : il lit
  `cptEtat`, `cptLogo`, `ddEtat`, `vdoInfo`, `vdoHTML`, `vdoJouer`). Base d'`index.html` : `#view-ecole` (`#ec`, `data-casse="non"`),
  l'entrée « École » du menu après Communauté (`data-view="ecole"`, symbole `graduationcap`), la branche de `switchView` (`ecRendre`),
  la palette ⌘K. Le mot géant `ÉCOLE` (`.ec-mot`) a sa matière dans `apple.css` et `clair.css`. Pas de `jdToast` : `ecToast`.
- **Les adresses** (`adresses.js`, `ecAdr` / `ecAdrVers` / `ecTitre`) : `#ecole`, `#ecole/eleves`, `#ecole/eleve/<nom>`, `#ecole/cours`,
  `#ecole/cours/<cid>`, `#ecole/lecon/<id>`, `#ecole/devoirs`, `#ecole/lives`, `#ecole/formation`, `#ecole/certificats`,
  `#ecole/salon/<sid>` (`#ecole/communaute` mène à `general`), `#ecole/reglages`, `#ecole/partage`, `#ecole/rejoindre/<code>`.
  Enveloppées : `ecOnglet`, `ecEleve`, `ecCours`, `ecLecon`, `ecSalon`, `ecRole`, `ecDemoOuvrir` ; retours : `ecFermerEleve`,
  `ecFermerCours`, `ecFermerLecon`, `ecQuitterDemo`.

## La forme : un espace à la Discord
- En haut, le bandeau de l'école (mot géant, nom, phrase, bascule Formateur · Élève dans la démo, le code, Quitter la démo) ; dessous,
  `.ec-app` : **la colonne de l'école** (`ecSideHTML`, 252 px, collante) — les rubriques, puis **les salons** par catégorie
  (Informations, Discussions, Trading : `# nom`, cadenas pour ceux où seule l'équipe écrit, point blanc des non-lus, pastille @ d'une
  mention, + pour créer chez le formateur), et en bas soi-même (réglages ou « Ce que mon école voit ») ; à droite la page (`ecBarreHTML`
  puis `#ec-pan`). Sous 980 px la colonne devient un tiroir (bouton ≡ `.ec-burger`, voile `.ec-voile`) ; sous 1 280 px la liste des
  membres d'un salon se cache ; sous 1 600 px la ligne d'un élève et l'en-tête d'un cours se resserrent.
- **Les rubriques du formateur** : Tableau de bord, Élèves (pastille des demandes), Les cours, Devoirs à corriger (pastille), Lives,
  Suivi de la formation. **De l'élève** : Mon parcours, Mes cours, Mes devoirs, Lives, Mes certificats.

## La formation : à la Coursera
- `contenu/cours` = `{cours:[{id, t, s (sous-titre), niv, couleur, prof, appr:[ce qu'on apprend], modules:[{id, t, lecons:[…]}]}]}` ;
  l'ancien `{modules}` se lit comme un seul cours (`ecNormCours`). Une leçon : `{id, t, type: video|quiz|devoir|lecture, d (durée),
  desc, url, chap:[{s, t}], qs:[{q, ch:[…], b (index juste), x (explication)}], consigne, texte}`.
- **Le catalogue** : une carte par cours (couverture colorée `.ec-couv`, initiales, durée, avancement ou réussite), « Reprendre » pour
  l'élève. **La page d'un cours** : en-tête, ce qu'on apprend, le programme (modules et leçons, « 18 / 19 » qui l'ont terminée chez le
  formateur), l'éditeur (cours, module, leçon), supprimer.
- **Une leçon** : le lecteur (YouTube, Vimeo, Twitch par `vdoHTML` ; Loom, Google Drive, un .mp4 direct ; une vidéo importée `mv:<vid>`),
  les chapitres cliquables, le programme du cours à côté (`.ec-plan`), « Marquer comme terminée », « Poser une question » (ouvre
  #questions-cours avec la leçon jointe), mes notes, précédente / suivante. Quiz : seuil 70 % (`EC_SEUIL_QUIZ`), la meilleure note
  gardée, les explications, la réussite par question chez le formateur. Devoir : l'élève rend un texte et un lien ; le formateur valide
  ou demande de refaire, avec un commentaire (`corrections`, que l'élève ne peut pas écrire). Lecture : un texte.
- **Importer une vidéo** : 50 Mo au plus (`EC_VID_MAX`), en morceaux de 720 000 caractères base64 dans `ecoles/{eid}/videos/{vid}` et
  `parts/{i}` (pas de Firebase Storage dans l'appli) ; dans la démo, gardée le temps de la session (`URL.createObjectURL`). Une longue
  vidéo : YouTube non répertoriée ou Vimeo.
- **Les certificats** : un cours dont toutes les leçons sont faites (quiz réussis, devoirs validés) donne un certificat (`.ec-cert`, la
  matière certificat permise ici) avec le nom de l'élève, l'école et le formateur.
- **Les lives** (`ecole.lives`) : le prochain en grand avec son compte à rebours, « Rejoindre » (le lien) quand il est en cours,
  programmer (jour, heure, durée, lien) — l'annonce part dans #annonces —, les passés avec leur replay (une leçon).

## Le suivi
- **Tableau de bord** : six chiffres, trois cartes d'action (devoirs, prochain live, demandes), la classe en anneaux triée par ce qui
  demande le regard, À surveiller (drawdown < 25 % de la limite, compte perdu, 3 séances perdantes d'affilée, 7 jours sans séance,
  discipline < 55, 10 jours sans avancer dans un cours), les bonnes nouvelles (payout, objectif, certificat), le pouls (20 séances ×
  élèves, jamais un montant), la formation par cours.
- **Élèves** : les demandes (Accepter / Refuser = choisir ses élèves), la recherche, les filtres Tous · À surveiller · En challenge ·
  Financés · Inactifs · En retard en cours, les promos. **La fiche** : comptes (le net seulement s'il le partage), 20 séances, sa
  formation leçon par leçon, ses devoirs, objectifs, retours, notes privées.
- **Suivi de la formation** : la matrice élèves × cours, l'activité des 14 derniers jours, ce qui coince (les leçons où l'on bute), à
  relancer.

## La communauté : les salons
- `ecole.salons` = `[{id, t, cat, desc, equipe?}]` et `ecole.equipe` = les identifiants des salons où seule l'équipe écrit (lus par les
  règles ; `ecEquipeIds`). Par défaut : annonces (équipe), general, questions-cours, setups, resultats (`EC_SALONS_BASE`).
- Les messages : `ecoles/{eid}/salons/{sid}/msgs/{mid}` = `{uid, pseudo, role, texte (2 000), cree, reac:{emoji:{uid:1}}, epingle,
  rep:{pseudo, texte}, lecon, img (une image redimensionnée à 1 280 px, JPEG ≤ 850 000 caractères)}` ; écoutés en direct
  (`onSnapshot`, les 100 derniers). Entrée envoie, Maj+Entrée revient à la ligne ; `@` propose les membres ; `**gras**`, les liens
  https, `#salon` ; réagir (six emojis), répondre, épingler (équipe), supprimer (le sien, ou l'équipe), la liste des épinglés, les
  séparateurs de jour, les non-lus (localStorage `ec-lu-<eid>`). La liste des membres : l'équipe, puis par promo, grisés s'ils sont
  inactifs.

## La deuxième couche : `ecole-plus.js` / `ecole-plus.css` (même jour)
Après la deuxième version, l'utilisateur : « on peut encore largement mieux faire, trop simple, pas d'effet wow, va beaucoup plus
loin ». Un module à part, injecté juste après `ecole.js` / `ecole.css` (`injecte.py`) ; il se branche par `ecPlusApres(v)` (appelé
par `ecApres`) et en enveloppant `ecApercuHTML`, `ecMonEcoleHTML`, `ecCatalogueHTML` (affectations, pas des redéclarations : une
déclaration remplacerait l'original avant qu'on le garde). Ses minuteries (`ECP.t`) s'arrêtent à chaque rendu (`ecSimStop`).
- **L'amphi** (`#ecole/amphi`, rubrique « L'amphi » avec la pastille « En direct ») : s'ouvre pendant un live (`ecLiveEtat` =
  direct ; « Rejoindre le direct » et le bandeau y mènent), sinon la salle d'attente et son compte à rebours (« Ouvrir l'amphi
  maintenant » pour le formateur). L'écran : dans la démo un graphique MNQ 1 min dessiné en canvas qui se forme sous les yeux
  (`ecGraphe`, « graphique Minotor », Ouverture et Plus haut du matin en pointillés) ; une vraie école, le lien du live intégré par
  `vdoHTML` (YouTube, Vimeo, Twitch) ou un bouton « Ouvrir le direct ». La bulle de caméra du formateur (anneaux, ondes), les
  spectateurs, la durée, les réactions qui montent sur l'écran (`ecFlot`, rien sous le mouvement réduit), le sondage en direct
  (barres qui bougent, un vote par élève), les mains levées (« Donner la parole ») et le chat du direct. Une vraie école : tout passe
  par les messages du salon `amphi` marqués `live` (`texte`, `vote`+`sid`, `sondage`, `main`, `parole`, `flot`) — les règles des salons
  suffisent ; la démo simule le chat, les votes et les spectateurs.
- **Mon parcours** (`#ecole/parcours`, élève) : le niveau (`ecXP` : leçon 10, quiz réussi 20 ou 30 sans faute, devoir validé 40,
  rendu 10, certificat 100 ; `EC_NIVEAUX` Apprenti → Mentor), la série de jours à apprendre et la semaine en pastilles orange, huit
  badges, **la carte** : un chemin par cours qui serpente (SVG, `viewBox` 600 de large), une étape par leçon (blanche = faite, or =
  la prochaine avec « Reprendre ici », grise = à venir, orange = devoir en correction), le certificat au bout (matière certificat
  quand il est obtenu), la promo classée par points (jamais d'argent). L'accueil de l'élève s'appelle « Accueil ».
- **En ce moment** (haut du tableau de bord et de l'accueil de l'élève) : qui est là et ce qu'il fait (`ecPresents` ; la pastille
  blanche de présence), le fil de l'école (`ecEvenements` ; la démo en ajoute un toutes les 5 s), et la carte « Ta semaine en
  story » (formateur) ou le niveau (élève). Le bandeau montre aussi les présents et le direct.
- **Le bilan de la promo** (`ecStory`) : une story plein écran (barres en haut, 4,8 s par image, flèches et Échap) — leçons de la
  semaine, élèves en séance, certificats (en vert), l'élève de la semaine, ce qui coince — puis « Publier dans #annonces ».
- **À la une** (haut du catalogue) : le cours le plus suivi (formateur) ou celui en cours (élève), en grand.
- **La couleur de l'école** (Réglages, `ecole.couleur`, huit teintes `EC_COULEURS`, ni vert ni rouge) : le bandeau, l'amphi, le
  parcours et la story la prennent (`--ec-k`) ; l'action reste en or.

## Une vraie école (Firestore, **règles pas encore publiées**)
- `ecoles/{eid}` {nom, slogan, code, proprio, staffIds, staff[{uid, pseudo, titre}], promos, partageMin, salons, equipe, lives, cree,
  ferme?} ; `ecoleCodes/{code}` {eid} ; `membres/{uid}` {pseudo, role, statut attente|accepte|refuse, code, promo, partage{pnl}, vus,
  quiz, devoirs, carnet (notes), objectifs, retours, corrections, resume} ; `notes/{uid}` (formateurs seuls) ; `contenu/cours` ;
  `salons/{sid}/msgs` ; `videos/{vid}/parts`. `d.ecole = {eid, role}` dans `users/{uid}`. **Le résumé** (`ecResume`) se calcule chez
  l'élève à chaque ouverture : ses comptes réels, ses 20 derniers jours ouvrés, sa dernière séance, ses payouts.
- Les règles : `outils/tests/regles/firestore.rules` (bloc « L'École »), 68 scénarios dans `regles/complet.mjs` (321 en tout, tous verts
  dans l'émulateur). L'élève écrit `resume, vus, partage, objectifs, pseudo, quiz, devoirs, carnet` ; l'équipe `statut, promo,
  objectifs, retours, corrections`. **Tant qu'elles ne sont pas publiées**, créer ou rejoindre une école le dit et la démo reste
  ouverte ; une école illisible ramène à la porte avec un message.
- Pas encore fait : la discipline réelle de l'élève dans son résumé (0), ajouter un co-formateur, les notifications, les messages
  privés entre élève et formateur, la vidéo en direct dans Minotor (un lien pour l'instant).

## La démo
*Minotor Academy* (code ACAD-7K2Q) : 18 élèves écrits pour raconter une classe, 3 demandes, Karim Belkacem (Fondateur) et Sonia Mercier
(Coach mental), 3 cours (Les fondations… 9 leçons, La stratégie d'ouverture du Nasdaq, Le mental du trader ; 19 leçons, vidéos sans
fichier = une affiche), 7 salons avec leurs messages, 4 lives ; Inès Benali est l'élève (un certificat, sa prochaine leçon « Reconnaître
le tilt »). Rien n'est écrit dans Firestore ni dans `users/{uid}`.

Test : `ecole.mjs` (1440 900 et 390 844 : ~125 contrôles — le menu, la porte, le repli d’une école refusée, la démo de bout en bout, l’amphi, la story, le parcours
côté formateur et côté élève, le tiroir au téléphone, rien ne déborde, rien de natif, aucune bulle `title`, aucun montant sans accord).
