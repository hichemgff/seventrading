# Le QG Notion (2 novembre 2026)

L'utilisateur a demandé un QG du projet dans Notion, puis : « ce qui serait bien c'est qu'il soit interconnecté avec le projet
Minotor qu'on produit ici ». Claude tient donc le QG à jour **pendant** le travail sur le dépôt, par les outils Notion
(`mcp__Notion__*`, autorisés sans confirmation dans `.claude/settings.json`). Il n'y a pas de synchro automatique côté GitHub :
le lien, c'est Claude.

- Page : [Minotor Trading — QG du projet](https://app.notion.com/p/40cc15af4a3681f9819bd14769d47347), dans l'espace Notion
  « Espace de Ultra Trading » (le compte de l'associé). Icône : `https://www.minotortrading.com/vente/icone.png`.
- **Le design** (même jour : « un design exceptionnel similaire à Minotor Trading ») : chaque base et page a son icône (un symbole
  de l'appli, `outils/apple/symboles.js`, en or sur le noir du logo) et sa bannière (le dédale des pages de vente, tourné et cadré
  autrement pour chacune). `node outils/notion/visuels.mjs` les écrit dans `notion/icones/*.png` et `notion/bannieres/*.jpg` (après
  la conversion en JPG, voir le script), servis par Vercel à `https://www.minotortrading.com/notion/…` : Notion n'accepte qu'une
  adresse publique pour une icône ou une bannière. Titres des bases sans emoji (l'icône d'or suffit) ; l'accueil en trois colonnes
  (Planifier, Exécuter, Mémoire), intitulés en or (`<span color="yellow">`) et sous-titres gris. Le rendu voulu est Notion en mode
  sombre.
- **Les bases sont vides exprès** (même jour : « efface ce que t'as rentré… je pourrais rentrer mes tâches, mes objectifs ») :
  ne jamais les remplir d'exemples, de tâches devinées ni de dates proposées. Claude n'écrit que ce qui se passe vraiment
  (un déploiement, une tâche livrée, un bug corrigé, une décision prise avec l'utilisateur).

## Les bases (le `data_source_id` sert à `notion-create-pages`, parent `data_source_id`)

| Base | data_source_id | Ce qu'on y met |
|---|---|---|
| Sections | `29616a31-52ef-4e3e-9df7-26684cb8c4b3` | une page par section (24, dont « Mode Swing », créée le 3 novembre 2026 à sa demande : `40dc15af4a36810e879cfddadae7c7be`, Ordre 3,5) : Statut (À évaluer, À construire, En pause, En chantier, En finition, Prête), Famille, Ce qu'elle couvre, Note pour Claude, Prochaine étape, Ordre ; Avancement, Tâches restantes, Bugs ouverts et Dernière mise en ligne se calculent |
| 🚀 Journal des déploiements | `1816e8cb-51cf-47a7-92c3-afbe8822f8e2` | une ligne par mise en ligne (rempli par Claude) |
| ✅ Tâches | `83159c0f-ae72-4da3-95b3-0c1597eb19a0` | Statut (À faire, Bloqué, En cours, En test, Déployé, Abandonné), Deadline, Planification (plage), Priorité, Section, Avancement (0 à 1), Jalon, Sprint, Déploiements |
| 🐞 Bugs | `e1fd6d35-c652-49fa-80db-82501d8b7422` | Statut (Signalé, Confirmé, En correction, Corrigé, Non reproductible), État (formule ✅/🔴), Gravité, Section, Appareil, Mode, Capture (fichiers), Ce qu'on voit, Étapes pour reproduire, Réponse de Claude, Signalé le, Corrigé le, Corrigé dans (relation au journal) |
| ⚖️ Journal des décisions | `bfabafa0-db99-491f-bd7b-2fb8af4862ed` | Décision, Date, Catégorie (dont « Retiré de l'appli »), Pourquoi, Statut (Actée…) |
| 💡 Boîte à idées | `1cce8e54-f84c-40a8-874e-d4b2d273df29` | Idée, Statut (Nouvelle…), Section, Impact, Effort, Source (dont « Claude »), Description |
| 🗺️ Feuille de route | `87c5039a-e2a8-43d9-b52b-aa75090246f7` | les jalons ; Progression et Tâches restantes se calculent |
| 🏃 Sprints | `98d46558-9612-4634-b061-80a0f96c395f` | une semaine par sprint |
| 📅 Agenda | `b6a59b70-95b5-4a54-8de1-87c639bba027` | événements de l'équipe ; Section (relation) |
| Ressources pour vibecoder | `9047510f-5a35-4225-b1e5-eef51ac3e448` | vidéos, posts, outils, cours pour construire le SaaS : Lien, Plateforme, Sujet, Statut, Note, Ce qu'on en retient, Section |
| Veille commerciale | `9d80968f-5388-43a0-85b2-b4597910f5b5` | concurrents, prop firms, prix, tendances : Type, Acteur, Lien, Repéré le, Importance, Ce qu'on en retient, Action à prendre, Statut, Capture, Section |
| 🎯 Objectifs du mois | `4353d457-c18c-415e-bc2e-040ea6b61583` | objectifs chiffrés |
| 🗣️ Retours testeurs | `d31add00-1125-47fe-aeab-6139db1c19da` | les vrais retours des proches (jamais le panel simulé) |

Les propriétés de date s'écrivent `date:<Nom>:start` (et `:end` pour une plage) ; une case à cocher `__YES__` ; une relation, une
liste d'identifiants de pages. En cas de doute sur un nom de colonne : `notion-fetch` sur `collection://<id>`.

## Ce que Claude fait, et quand

1. **Au début d'un travail** : si l'utilisateur demande « quoi faire », « où on en est », ou une tâche qu'il a pu noter, lire
   les ✅ Tâches non terminées (`notion-query-data-sources` ou `notion-fetch`). Une tâche du QG qui correspond au travail demandé
   passe à **En cours**.
2. **À chaque déploiement en production** (après la vérification octet pour octet de CLAUDE.md) : une ligne dans 🚀 Journal des
   déploiements :
   - Déploiement : le titre du commit, en français ;
   - Date : `todayISO()` du jour, heure de Paris ;
   - Où : Production ;
   - Commit : le SHA court ;
   - Lien GitHub : `https://github.com/hichemgff/seventrading/commit/<sha>` ;
   - Branche ; Section (la ou les pages de section touchées) ; Ce qui change (deux ou trois phrases, sans jargon de code) ; Tests passés (les tests lancés) ;
   - Vérifié en production : coché seulement si les SHA-256 concordent.
   Les tâches livrées y sont reliées et passent à **Déployé**, Avancement 1.
3. **Une démo** (« montre-moi avant », branche seule) : la même ligne avec Où = « Aperçu (branche) » et le lien de preview dans
   « Ce qui change » ; la tâche passe à **En test**.
4. **Un bug corrigé** qui figure dans 🐞 Bugs : Statut **Corrigé**. Un bug que l'utilisateur signale en séance n'est ajouté que
   s'il le demande.
5. **Une décision prise avec l'utilisateur** (un choix, un retrait, une validation) : une ligne dans ⚖️ Journal des décisions,
   avec ses mots dans « Pourquoi ». C'est en plus de la note de la zone, pas à sa place.
6. **Une idée évoquée sans être demandée** : dans 💡 Boîte à idées, Statut Nouvelle, Source « Claude », si l'utilisateur dit de la
   noter.

Jamais : supprimer une ligne sans demande explicite, changer une deadline, une priorité ou un jalon qu'il a posés, ni créer des
sprints, des objectifs ou des événements d'agenda de soi-même. Le texte du QG suit les règles de CLAUDE.md : en français, et
jamais FinancialJuice, Forex Factory ni TradingView.

Si les outils Notion ne sont pas là (session sans le connecteur), le dire en une ligne à la fin du travail et donner le texte de la
ligne du journal pour qu'il la colle.

## Les sections (même jour : « une page par section pour pouvoir suivre l'avancement par section »)

- Une base **Sections**, une page par section de Minotor (Accueil, Mes comptes, Mode Trading… jusqu'à Marketing et Juridique ;
  « Note pour Claude » donne les notes `.claude/rules/` de chacune). Leur icône et leur bannière : `section-<nom>` dans
  `notion/icones/` et `notion/bannieres/` (`SECTIONS` dans `outils/notion/visuels.mjs`).
- **La relation « Section » remplace l'ancienne propriété « Zone »** dans Tâches, Bugs, Boîte à idées, Retours testeurs et Journal
  des déploiements : c'est elle qui nourrit l'avancement de chaque page (moyenne de « Fait » des tâches liées).
- La page d'une section montre en haut Statut, Avancement, Tâches restantes, Bugs ouverts, Dernière mise en ligne, puis ses tâches,
  bugs, idées, retours et mises en ligne (mise en page de la base, modules `views`).
- Claude relie **toujours** une ligne qu'il écrit (déploiement, tâche passée à Déployé) à sa ou ses sections. Il ne change jamais
  le Statut d'une section ni sa « Prochaine étape » : c'est à l'utilisateur.

## Agenda, bugs et idées par section ; les espaces globaux (3 novembre 2026)

Demande : « pour chaque section, avoir un agenda, lister les bugs avec des captures d'écran et des commentaires et si c'est résolu
ou pas (interconnecté à Claude), une boîte à idées par section ; en global, un truc pour envoyer toutes les idées, un pour tout ce
qu'il faut pour vibecoder le SaaS (vidéos YouTube, Insta…), un pour la veille commerciale, et un agenda de planification global ».
- **Chaque page de section** porte dans son corps trois vues filtrées sur elle : « Agenda de la section » (calendrier),
  « Bugs de la section » (galerie, la capture en vignette, l'État ✅/🔴), « Idées de la section » (tableau par statut). Ses tâches,
  retours et mises en ligne viennent de la mise en page de la base. Une **section nouvelle** n'a pas ces trois vues d'office : les
  poser avec `notion-create-view` (`parent_page_id` = la page, `FILTER "Section" = "<id de la page>"`).
- **Formulaires** : « Envoyer une idée » (Boîte à idées), « Signaler un bug » (Bugs), « Ajouter une ressource ». L'API ne règle pas
  leurs questions (seul le titre y est) : l'utilisateur les ajoute dans Notion.
- **Planning global** (page `40dc15af4a3681b8b10fcb1941ef889f`) : frises des jalons, des sprints, des tâches par section et des bugs
  (du signalement à la correction) ; calendriers de l'agenda, des deadlines et de la veille.

### Les bugs, avec Claude
Quand l'utilisateur demande de corriger les bugs (d'une section ou tous) :
1. lire les bugs non résolus (`notion-query-data-sources` sur Bugs, Statut ni Corrigé ni Non reproductible ; filtrer par Section) ;
2. pour chacun, `notion-fetch` de la page avec `include_discussions` (les commentaires) et récupérer les captures
   (`notion-get-file-download-urls`, puis les regarder) ; passer le bug à **En correction** ;
3. reproduire, corriger, tester et déployer comme d'habitude ;
4. écrire « Réponse de Claude » (la cause, la correction, en deux phrases), Statut **Corrigé**, « Corrigé le » (date de Paris),
   « Corrigé dans » = la ligne du journal ; répondre au fil de commentaires s'il y en a une question (`notion-create-comment`,
   signé comme venant de Claude) ;
5. un bug qu'on ne reproduit pas : **Non reproductible** et pourquoi dans « Réponse de Claude », jamais supprimé.
