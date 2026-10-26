---
paths:
  - "before30/**"
  - "outils/tests/before30.mjs"
  - "outils/tests/b30minotor.mjs"
---
# Before 30, le site à part

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

## Before 30, le site à part (`before30/`, projet Vercel « before30 »)

- **Retiré de Minotor** (choix de l'utilisateur, accord de Hichem) : plus d'entrée de menu, de vue, de fenêtres ni de
  code `before30*` dans `index.html`. Restent : `B30_TAUX_DEFAUT` / `B30_TAUX_MAJ`, `eurC`, `b30CsvParse` (lecture des
  relevés Tradovate) et la mention « Before 30 » du dossier d'un membre dans l'admin (lecture seule, son parcours).
- **Le site** : `before30/index.html` (coquille, Firebase 10.12 en module, même projet `seven-tracking`), `style.css`
  (la matière de Minotor à l'azur : verre liquide, pupitres « salle de contrôle », sol en perspective, mot géant en
  contour ; l'or reste à la pocket Minotor Trading), `js/donnees.js` (données, calculs, import CSV / PDF, démo),
  `js/ui.js` (composants maison : listes, calendrier, fenêtres, bulles `data-tip`, courbes, anneaux — rien de natif),
  `js/vues.js` (Accueil, Pockets en bocaux de verre, Le cap, Objectifs, Calendrier, détail d'une pocket et d'une
  journée), `js/app.js` (connexion, enregistrement, gestes). Pas de build : servi tel quel. Accès réservé à
  `hichemgff@gmail.com` (`B30_EMAILS`, écran « espace privé » pour les autres) ; **démo** à données fictives : `?demo`.
- **Données inchangées** : le champ `before30` de `users/{uid}` (`date`, `taux`, `tauxMaj`, `pockets`, `moves`,
  `goals`), relu tel quel. Le site **n'écrit que ce champ** : `setDoc(ref,{before30},{mergeFields:['before30']})`,
  et suit les écritures d'un autre appareil (`onSnapshot`). Il lit `accounting` pour « Ce que le trading finance ».
- **Minotor ne l'écrase jamais** : pour le document de Hichem (`B30_DOCS`), `saveUserData` passe par `jdEcrireUser` —
  chaque champ de premier niveau remplacé tel quel (`mergeFields` en `FieldPath`), `before30` exclu, un champ retiré
  effacé par `deleteField` (clés suivies dans `window._jdCles`) ; les autres membres s'écrivent comme avant. L'admin qui
  retire un compte n'écrit que `accounts`. **Le taux de change de Minotor** vit dans `data.taux` (`jdTaux`, repris une
  fois de `before30.taux`) : repères de l'accueil, bilan, convertisseur.
- **Adresse : https://before30-seven.vercel.app** (projet Vercel `before30`, `prj_d7BpofIgZyeyd3FYMPtV6hvwz7rb`, dossier
  racine `before30/`, déployé depuis `main` comme Minotor ; `before30.vercel.app` était déjà pris). Le `.vercelignore`
  de la racine s'applique AUSSI à ce projet : ne jamais y mettre `before30`. Côté Minotor, `vercel.json` redirige
  `/before30…` vers le nouveau site. **`before30/vercel.json`** (`git.deploymentEnabled` : `"claude/**": false`) : le projet Before 30 ne
  construit plus les branches de travail de Claude (elles le faisaient échouer tant qu'elles n'avaient pas le dossier :
  « Root Directory "before30" does not exist ») ; `main` et les autres branches se construisent comme avant. Google : ajouter `before30-seven.vercel.app` dans Firebase → Authentication →
  Settings → Authorized domains (sinon le site le dit et propose l'e-mail).
- Tests : `node before30.mjs 1440 900` (et 390 844 : écrans de la démo, payout, pocket, import CSV et doublons,
  journée, objectifs, Firebase simulé — seul `before30` est écrit) et `node b30minotor.mjs` (plus de vue, taux,
  écriture protégée). Vérifier le déploiement comme Minotor : SHA-256 de la page de production contre
  `sha256sum before30/index.html`.
