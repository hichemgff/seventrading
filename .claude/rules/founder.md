---
paths:
  - ".claude/skills/**"
  - "founder/**"
  - "outils/tests/testeurs*"
---
# Le pack Founder et le panel de testeurs

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

## Le pack Founder (`.claude/skills/founder-*`, demande de l'utilisateur, 14 octobre 2026)

« J'aimerais intégrer ce skill » : les onze skills de [Jakeschincariol/founder-skill](https://github.com/Jakeschincariol/founder-skill)
(licence MIT, commit fd9385b du 6 octobre 2026), recopiés tels quels, chacun avec son `LICENSE` et, en fin de `SKILL.md`, une section
ajoutée « Règles propres à ce projet (seventrading) » : réponses et documents en français (les clés des JSON, les colonnes des CSV et
les briefs des acheteurs restent en anglais : les outils les lisent), rien d'écrit hors de `founder/`, rien d'inventé sur Minotor (prix,
budget, chiffres : on les demande), aucune promesse de gain ni conseil d'achat ou de vente, montants en dollars (un montant en euros
converti au taux de Minotor). Ils testent une idée d'entreprise (ou Minotor lui-même) avant d'y mettre de l'argent, dans cet ordre —
chacun peut aussi tourner seul et lit ce qui est déjà dans `founder/` :
`/founder-board` (le conseil : trois sous-agents, une lentille chacun — l'offre, le monopole, le produit —, score et vote) →
`/founder-competitors` (concurrents et créneau libre, sources publiques) → `/founder-consumer` (le panel : 100 acheteurs simulés, un
sous-agent chacun, par vagues de 10 ; `--quick` = 20, à proposer avant) → `/founder-pricing` (Van Westendorp sur les réponses du
panel) → `/founder-offer` → `/founder-cfo` (`founder/numbers.json` : marge, point mort, année 1, trésorerie) → `/founder-marketing` →
`/founder-brand` → `/founder-ops` → `/founder-launch` → `/founder-plan` (`business-plan.md`, verdict calculé sur les chiffres :
Profitable / Not yet / Incomplete).
- **`founder/`** (à la racine) reçoit tout : **jamais servi par Vercel** (`founder` dans `.vercelignore`) et suivi par git (le dépôt est
  privé) pour survivre à la session ; `founder/LISEZMOI.md` le dit.
- **Les outils** (Python 3.8+, bibliothèque standard, sans réseau) : `founder-cfo/unit_economics.py`, `founder-consumer/panel.py`,
  `founder-pricing/van_westendorp.py`, `founder-plan/compile.py`. Ils se lisent entre voisins (`../founder-cfo/unit_economics.py`,
  `../founder-board/lenses.md`) : garder les onze dossiers côte à côte. `.claude/skills/.gitignore` écarte leur `__pycache__`.
- **Mettre à jour** : recopier les dossiers `skills/founder-*` d'un nouveau commit en gardant le `LICENSE` et la section ajoutée de
  chacun, puis relancer leurs tests sur un miroir (`tests/`, `.claude-plugin/`, `README.md`, `LICENSE` du clone, et `skills/` = nos
  copies) : `python3 -I -m unittest discover -s <miroir>/tests -t <miroir>/tests` (29 tests ; l'un refuse tout tiret cadratin dans
  les skills, nos ajouts compris).
- Les acheteurs simulés disent oui trop facilement (le skill le dit) : une piste, jamais une preuve ; confirmer avec de vrais traders.

### Le panel de testeurs (`.claude/skills/minotor-testeurs`, demande de l'utilisateur, 14 octobre 2026)

« Qu'il teste Minotor Trading comme si c'était des traders, pour voir s'ils arrivent à tout comprendre, si ça leur est
utile, quelle section est plus utilisée qu'une autre », puis « qu'il se balade sur le site directement » :
`/minotor-testeurs` (notre skill, pas celui du pack). Des traders simulés pilotent **le vrai Minotor** et rendent un
questionnaire ; chaque geste est noté.
- **La salle de test** (`outils/tests/testeurs-salle.mjs`, ports 8790 pour la page et 8791 pour les commandes) :
  `index.html` servi en local, un onglet Playwright par testeur (1440 × 900, ou 390 × 844 au doigt), mouvement réduit,
  heure de Paris. Les données du marché viennent de l'API de la production (gardées 15 s à 5 min, partagées) ;
  Firebase, les autres sites et l'IA des news (`api/explique`) sont coupés, un lien vers un autre site est arrêté et dit.
  **Le trader de démonstration** (`testeurs-demo.mjs`) :
  - Thomas (ThomasNQ), treize comptes :
    - challenges : trois Apex 50K copiés en groupe « Copy Apex », un Topstep 50K en mode boss (`TOP-21-C`), un Tradeify 50K dans le rouge ;
    - deux validés, trois cramés ;
    - financés : l'Apex 100K PA (`APX-05-F`) et un Lucid avec leurs payouts, un Topstep XFA cramé ;
    - un TPT PRO+ live.
  - Autour des comptes :
    - un carnet de trades MNQ sur cinq semaines, dépenses et payouts sur huit mois ;
    - six règles de Discipline, les objectifs de `OBJECTIFS_JS`, la stratégie de l'équation (micro, NQ) ;
    - la Communauté simulée de `sfmock.mjs`.
  - Et encore :
    - `ESSAI_DD` éteint comme en production ;
    - le relevé `releve-du-jour.csv` du jour (`releveDuJour`).
  **Ce que voit un testeur** (`testeurs-observer.js`, injecté dans la page) :
  - l'écran (les écrans connus par sélecteur ; une fenêtre inconnue, devinée par ce qui couvre le milieu de l'écran, prend son titre ; sinon la vue) ;
  - le texte visible ;
  - les éléments numérotés (`data-tst`), rangés Barre du haut / Menu / Bande défilante / Page / Fenêtre / Par-dessus, libellés par `aria-label`, texte ou `data-tip`, avec leur état ;
  - une capture (`founder/testeurs/captures/<id>/`).

  **Les commandes** (`testeurs-nav.mjs <id> <commande>`) : ouvrir, regarder, clic (n° ou texte), survoler, ecrire, touche, defiler (`defiler menu` / `defiler menu haut` pour le menu de gauche, qui défile seul), fichier, tache, bilan, fermer.

  **Le journal** (`founder/testeurs/journaux/<id>.jsonl`) : vues, gestes, clics sans effet, erreurs de la page, tâches.
  Ne jamais arrêter la salle par `pkill -f` (le motif tue le shell qui le lance) : `kill $(cat founder/testeurs/salle.pid)`.
- **Les testeurs** (`traders.json` : cinq segments, débutant en challenge, multi-comptes, financé expérimenté, temps
  partiel, scalpeur des annonces ; 65 % sur ordinateur) sont des sous-agents **`Explore`** en `sonnet` : un
  `general-purpose` reçoit CLAUDE.md, qui lui dirait tout de Minotor, et ne testerait plus rien. Explore n'écrit pas de
  fichier : le questionnaire revient en message final, rangé par `testeurs.py save <id>`. Chacun : une dizaine de gestes de
  découverte, deux sections imposées (`A_VOIR`, pour couvrir le menu), quatre tâches sur sept (15 gestes au plus
  chacune), puis le questionnaire (par section vue : ce qu'il comprend, clarté, utilité, fréquence, ce qui le perd ; mots
  flous, top 3, la moins utile, frein, manque, recommandation sur 10).
- **Les tâches** (`taches.json`, chacune vérifiée dans la page à sa fin, champ `verif`, réponse comparée à la vérité) :
  ajouter un challenge Apex 50K, le gain du mois (payouts − dépenses), le feu du jour et la taille sur le Topstep, enregistrer
  sa séance du Topstep (saisie ou relevé), le prochain payout de l'Apex 100K PA, le bilan du soir (cinq règles sur six),
  le 50K le moins cher (tout compris, activation comprise, ou au prix d'achat seul : les deux comptent).
- **`testeurs.py`** (`init`, `briefs`, `check`, `save`, `tally` → `resultats.md` / `resultats.json`) et le rapport
  `founder/testeurs/rapport.md` ; `sections.json` dit ce que chaque section fait vraiment. Captures, relevé et journal de
  la salle hors de git (`founder/testeurs/.gitignore`).
- **Le premier tour (14 octobre 2026, douze testeurs)** : `founder/testeurs/rapport.md` (et `resultats.md`). 46 tâches
  réussies sur 48, recommandation 6,9 / 10, aucune erreur de la page en 600 gestes ; la fiche d'un compte et le tableau de
  bord sont les plus utiles, l'Équation du risque la moins claire (2,3 / 5). Ce qui revient : un bloc « Aujourd'hui » en tête
  de l'accueil (onze sur douze), l'accueil trop long, « Saisir ma séance » à portée de main, une phrase « payout possible
  aujourd'hui », un champ « prix payé » dans l'assistant, moins de jargon (mode boss, Empire, Cycles, jalons). L'import d'un
  relevé recalcule sans le dire les frais des séances déjà dans le carnet (barème de la firme) : le solde bouge plus que la
  séance. Rien n'a été changé dans Minotor : le rapport propose, l'utilisateur choisit. Le pilote a révélé deux défauts de la
  salle, corrigés avant les autres (le menu qui ne remontait pas, la clé du « moins cher » ; sa réponse revérifiée) ; au
  téléphone, la salle touche maintenant l'endroit de l'élément (`touchscreen.tap`) : une liste de choix de la maison ne
  prend pas le geste elle-même, P006 n'avait pas pu l'ouvrir.
- Test : `python3 -I outils/tests/testeurs_outil_test.py`.
