---
paths:
  - outils/ecole/**
  - outils/tests/ecole.mjs
---
# L'École (`outils/ecole/`, préfixe `ec`, état `EC`, vue `ecole`, 21 décembre 2026)

Demande de l'utilisateur : « une section dans Minotor pour les écoles, pour qu'elles puissent suivre les progrès de leurs étudiants,
l'avancement de leurs comptes, choisir leurs élèves… une vraie section que je pourrais proposer aux écoles et aux formateurs de trading,
comme support pour le suivi de leurs élèves, y intégrer leurs cours, leurs vidéos, et que chaque école ait sa propre communauté à
l'intérieur ; quelque chose d'exceptionnel avec un vrai effet wow ; tu ne déploies pas, je veux voir ça en test d'abord ».
**Montrée en aperçu (branche seule), pas en production** : attendre son retour avant de déployer.

## Où
- `ecole.js` / `ecole.css`, injectés par `outils/comparateur/injecte.py` après Learning (code après les comptes et la vidéo : il lit
  `cptEtat`, `cptLogo`, `ddEtat`, `vdoInfo`, `vdoHTML`). Base d'`index.html` : `#view-ecole` (`#ec`, `data-casse="non"`), l'entrée
  « École » du menu après Communauté (`data-view="ecole"`, symbole `graduationcap` ajouté à `outils/apple/symboles.js`, tracé dans
  `JD_V2_ICONES`), la branche de `switchView` (`ecRendre`), la palette ⌘K. Le mot géant `ÉCOLE` (`.ec-mot`) a sa matière dans les
  listes des mots géants d'`apple.css` et de `clair.css`.
- **Les adresses** (`adresses.js`) : `#ecole`, `#ecole/eleves`, `#ecole/eleve/<nom en minuscules>`, `#ecole/cours`,
  `#ecole/lecon/<id>`, `#ecole/communaute`, `#ecole/reglages`, `#ecole/partage` (`ecAdr`, `ecAdrVers`, `ecTitre`) ;
  `#ecole/rejoindre/<code>` ouvre la demande d'entrée (le lien direct de « Inviter »). Enveloppées : `ecOnglet`, `ecEleve`,
  `ecLecon`, `ecRole`, `ecDemoOuvrir` ; retours : `ecFermerEleve`, `ecFermerLecon`, `ecQuitterDemo`.

## Ce qu'on voit
- **La porte** (sans école) : « Minotor pour les écoles de trading », trois portes — Je suis formateur (créer, capsule d'or), Je suis
  élève (rejoindre avec un code), Voir la démo — et cinq atouts.
- **La démo** : *Minotor Academy*, 18 élèves fictifs écrits pour raconter une classe (celui qui va passer, celle qui frôle le
  drawdown, celui qui a décroché), 3 demandes en attente, 4 modules et 12 leçons sans vidéo (une affiche), 4 publications ; la
  bascule Formateur · Élève dans le bandeau ; rien n'est écrit dans Firestore ni dans `users/{uid}`.
- **Le formateur** : Vue d'ensemble (six chiffres qui montent ; **la classe** en anneaux d'avancement triée par ce qui demande le
  regard, point rouge qui bat pour un danger ; À surveiller — drawdown < 25 % de la limite, compte perdu, 3 séances perdantes
  d'affilée, 7 jours sans séance, discipline < 55 — ; Les bonnes nouvelles ; **le pouls** : 20 séances × élèves, vert / rouge /
  orange / gris, jamais un montant ; la part d'élèves par module), Élèves (les demandes Accepter / Refuser = choisir ses élèves, la
  recherche, les filtres Tous · À surveiller · En challenge · Financés · Inactifs, les promos, une ligne par élève), la fiche d'un
  élève (ses comptes : objectif ou payout, drawdown restant, le net seulement s'il le partage ; ses 20 séances ; les objectifs fixés ;
  les retours qu'il lit ; ses cours ; les notes privées), Cours (modules, leçons, lien YouTube ou Vimeo, qui a vu quoi), Communauté
  (fil privé, annonce épinglée « Formateur », aimer, répondre, le tableau de la promo — cours vus et discipline, sans argent), Réglages
  (nom, phrase, code et nouveau code, promos, équipe, fermer l'école).
- **L'élève** : Mon école (sa prochaine leçon en grand, ses chiffres, les retours, ses objectifs qu'il coche, les annonces, ses
  séances), Cours (« Reprendre », « Marquer comme vue », « Leçon suivante »), Communauté, **Ce que mon école voit** (l'avancement, les
  séances, les cours : toujours ; les montants : à son choix, interrupteur ; quitter l'école).

## Une vraie école (Firestore, **règles pas encore publiées**)
- `ecoles/{eid}` {nom, slogan, code, proprio, staffIds, staff[{uid,pseudo}], promos, partageMin, cree, ferme?} ; `ecoleCodes/{code}`
  {eid} ; `ecoles/{eid}/membres/{uid}` {pseudo, role, statut attente|accepte|refuse, code, promo, partage{pnl}, vus{leçon:ms},
  objectifs, retours, resume} ; `notes/{uid}` (formateurs seuls) ; `contenu/cours` {modules} ; `posts/{pid}`.
- `d.ecole = {eid, role}` dans `users/{uid}`. **Le résumé** (`ecResume`) se calcule chez l'élève à chaque ouverture : ses comptes réels
  (ni démo ni archivés : avancement, drawdown restant, état ; le net seulement si `partage.pnl`), ses 20 derniers jours ouvrés de
  Paris (signe du P&L du jour), sa dernière séance, ses payouts.
- Les règles : `outils/tests/regles/firestore.rules` (bloc « L'École »), 46 scénarios dans `regles/complet.mjs` (299 en tout, tous
  verts dans l'émulateur). **Tant qu'elles ne sont pas publiées**, créer ou rejoindre une école dit « La base n'accepte pas encore les
  écoles… » et la démo reste ouverte ; une école illisible ramène à la porte avec un message (jamais d'erreur).
- Pas encore fait : la discipline réelle de l'élève dans son résumé (0 pour l'instant), ajouter un co-formateur, les vidéos
  hébergées chez Minotor (seulement YouTube / Vimeo), les notifications d'une demande ou d'un retour.

Test : `ecole.mjs` (1440 900 et 390 844 : 61 contrôles — le menu, la porte, le repli d'une école refusée, la démo de bout en bout,
l'élève, rien ne déborde, rien de natif, aucune bulle `title`, aucun montant sans accord).
