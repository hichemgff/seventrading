---
name: minotor-testeurs
description: >-
  Le panel de testeurs de Minotor Trading. Des traders simulés (des sous-agents aux profils variés : débutant en
  challenge, multi-comptes, financé expérimenté, temps partiel, scalpeur des annonces ; sur ordinateur ou sur
  téléphone) se baladent dans le vrai Minotor — la page même de la production, ouverte dans une salle de test sur le
  compte d'un trader de démonstration —, cliquent, font défiler, remplissent, font des tâches (ajouter un compte,
  trouver son gain du mois, lire l'équation du risque, enregistrer sa séance, son prochain payout, son bilan du soir,
  le challenge le moins cher), puis disent ce qu'ils comprennent, ce qui leur sert et ce qu'ils utiliseraient le plus.
  Chaque geste est noté. Utiliser quand l'utilisateur veut « faire tester Minotor par des traders », savoir si l'app
  est claire et utile, quelle section sert le plus, où les gens se perdent, ou vérifier une refonte avant de déployer.
argument-hint: "[--n 12] [--seed 7]"
---

# minotor-testeurs

Un test d'utilisabilité, avec des traders simulés à la place des vrais. Chaque testeur est un sous-agent qui pilote
le vrai Minotor dans une salle de test et rend un questionnaire. Tu es le modérateur : tu ne réponds jamais à la
place d'un testeur et tu ne l'aides pas à trouver.

Ce que l'utilisateur a tapé après `/minotor-testeurs` : `$ARGUMENTS`

## Les pièces

- **La salle de test** `outils/tests/testeurs-salle.mjs` : sert `index.html` (la page même de la production) et
  ouvre un onglet par testeur sur le trader de démonstration (`outils/tests/testeurs-demo.mjs` : Thomas, treize
  comptes dans toutes les phases, un groupe linké, un carnet de trades, des payouts, des dépenses, une Discipline, des
  objectifs, la stratégie de l'équation, une Communauté simulée). Les données du marché viennent de l'API de la
  production ; Firebase, les autres sites et l'IA des news sont coupés : rien n'est écrit ailleurs que dans
  `founder/testeurs/`. Les testeurs la pilotent avec `outils/tests/testeurs-nav.mjs` ; ce qu'ils voient (l'écran, son
  texte, ses éléments numérotés, une capture) vient de `outils/tests/testeurs-observer.js`. Au téléphone, un clic est un
  vrai toucher à l'endroit de l'élément (une liste de choix de la maison ne prend pas le geste elle-même).
- **Le catalogue** dans ce dossier : `traders.json` (les profils), `taches.json` (les tâches, leur consigne et leur
  vérification, lue dans la page à la fin de chaque tâche), `sections.json` (les sections et ce qu'elles font
  vraiment : la vérité contre laquelle tu lis ce que les testeurs ont compris).
- **L'outil** `testeurs.py` (Python 3.8+, bibliothèque standard) : `init`, `briefs`, `check`, `save`, `tally`.

Plus bas, `PANEL` veut dire `python3 "${CLAUDE_SKILL_DIR}/testeurs.py"` (si le chemin n'est pas remplacé, prends le
dossier que Claude Code a donné pour ce skill), lancé depuis la racine du dépôt.

## Étape 1 : la salle

```bash
nohup node outils/tests/testeurs-salle.mjs > founder/testeurs/salle.log 2>&1 & echo $! > founder/testeurs/salle.pid
```

(Créer `founder/testeurs/` avant si besoin.) Elle écoute sur les ports 8790 (la page) et 8791 (les commandes) ;
`curl -s localhost:8791` liste les sessions ouvertes. Essaie-la une fois toi-même avant de lancer les testeurs :
`node outils/tests/testeurs-nav.mjs P000 ouvrir ordinateur`, un clic, puis `… P000 fermer`. Ne fais jamais
`pkill -f testeurs-salle` (le motif tue aussi ton propre shell) : `kill $(cat founder/testeurs/salle.pid)`.

## Étape 2 : les testeurs

```bash
PANEL init --n 12        # 12 par défaut ; la même graine donne les mêmes profils
PANEL briefs             # une consigne par testeur, en vagues de 6
```

Avant de lancer, dis à l'utilisateur combien de sous-agents tourneront (un par testeur, chacun 50 à 80 gestes et une
vingtaine de captures) et propose un premier tour de 6 s'il veut voir avant.

Pour chaque vague, UN message avec un appel de l'outil Agent par testeur :

- `subagent_type` : **`Explore`** — il n'a pas les instructions du projet (CLAUDE.md décrit tout Minotor : un testeur
  qui l'aurait lu ne testerait plus rien). Il n'écrit pas de fichier : il rend son questionnaire en message final.
- `model` : `sonnet` (assez fin pour jouer un trader, plus rapide).
- `description` : `testeur <id>`
- `prompt` : `Lis <chemin de la consigne> et suis-la exactement, du début à la fin. C'est toute ta mission.`

Attends toute la vague avant la suivante (la salle tient six onglets à la fois sans ralentir). À chaque retour, range
la réponse : `PANEL save <id>` avec le message final du testeur sur l'entrée standard (`save` refuse ce qui n'est
pas un questionnaire complet ; s'il manque un morceau, relance le testeur avec SendMessage pour qu'il le complète).
Un testeur qui n'a pas joué le jeu (il a lu le code, il a inventé ce qu'il n'a pas vu) est écarté et le rapport le dit.

```bash
PANEL check      # réponses manquantes ou mal formées, journaux absents
PANEL tally      # founder/testeurs/resultats.md et resultats.json
kill $(cat founder/testeurs/salle.pid)
```

## Étape 3 : le rapport

Écris `founder/testeurs/rapport.md`, en français, pour quelqu'un qui n'a pas suivi le test :

1. **La réponse en trois lignes** : est-ce qu'ils comprennent, est-ce que ça leur sert, ce qu'ils utiliseraient le plus.
2. **Ce qu'ils arrivent à faire** : chaque tâche, réussie / à moitié / ratée, et où ceux qui ont échoué se sont perdus
   (les sections traversées, les clics sans effet du journal).
3. **Section par section** : où ils vont d'eux-mêmes, ce qu'ils ont compris face à ce que la section fait vraiment
   (`sections.json`), clarté, utilité, fréquence, ce qui les perd, avec une citation chacun.
4. **Les mots qui bloquent** (jargon, libellés en anglais, noms de sections qui ne disent rien).
5. **Ce qu'il faudrait changer**, du plus important au moins important : une ligne par changement, la preuve (combien
   de testeurs, quelle tâche), la section concernée. Des propositions, pas de changement fait sans l'accord de
   l'utilisateur.
6. **Les limites**, une fois : des traders simulés trouvent vite ce qui est flou ou caché, ils ne disent rien de ce que
   de vrais membres utilisent vraiment (pour ça : compter les ouvertures de chaque section dans l'admin) ; la salle
   montre un compte déjà rempli, pas l'arrivée d'un membre neuf (l'onboarding n'est pas testé) ; la carte thermique
   du Mode Trading (TradingView) ne charge pas dans la salle.

Les chiffres viennent de `resultats.md` ; ne cite jamais un testeur pour un témoignage de client. Puis dis à
l'utilisateur, en quelques lignes, les trois découvertes qui comptent le plus et propose la suite.

## Règles

- Ne touche pas à Minotor pendant le test ; une correction se propose après le rapport.
- Ne réécris jamais la consigne d'un seul testeur ; une consigne qui pose problème se corrige dans `testeurs.py` pour
  le tour suivant.
- Une tâche se vérifie dans la page (`taches.json`, champ `verif`) : si l'app change (un identifiant de compte de la
  démonstration, une fonction), mets à jour la vérification et `testeurs-demo.mjs` ensemble.
- `founder/testeurs/` : `captures/` et `fichiers/` restent hors de git (`founder/testeurs/.gitignore`) ; les
  consignes, journaux, réponses, résultats et le rapport se committent (le dépôt est privé, et Vercel ne sert
  jamais `founder/`).
