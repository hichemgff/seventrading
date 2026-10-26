---
paths:
  - "outils/discipline/**"
  - "outils/tests/disc.mjs"
  - "outils/tests/dscauto.mjs"
---
# La Discipline

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### La Discipline, ex-Risk Management (`outils/discipline/discipline.js` et `discipline.css`)

Le menu « Risk Management » s'appelle **Discipline** (vue `risk`, `#nav-risk`, palette, aide, calendrier :
couche « Discipline »). En mode Swing, « Configurer » montre la bibliothèque du swing et les règles ajoutées en Swing restent
hors de la checklist du Scalping (voir « Les deux modes : Scalping et Swing »). La vue n'a plus qu'un hôte `#dsc`, dessiné par `dscRendre` (appelé par `renderRisk`) :
en haut le jour (‹ › , « Aujourd'hui », `DSC.date`), le titre (« Aujourd'hui, as-tu tenu parole ? », « Le bilan
du… », « Ce qui t'attend demain »), « Configurer » et « Tout est respecté », l'anneau du jour (une case
par règle), trois tuiles (série de jours parfaits — un jour sans bilan ne la casse pas —, moyenne et jours
parfaits sur 30 jours) ; puis une carte **« Pour tous les comptes »** et **une carte par compte** (logo, phase,
mini-anneau, « Tout cocher », « Régler », petite croix en haut à droite `dscEffacerCarte` qui efface les règles
de la carte après confirmation — un compte : ses règles propres, ses horaires et sa taille ; « Pour tous » : les
règles générales) où l'on coche le soir (`dscCocher`, le rond plein des Rappels d'Apple) ; **le mot du soir**
(la conclusion ; plus de boutons de verdict, choix de l'utilisateur : le verdict Respecté / Partiel / Non
respecté suit toujours les cases — `vAuto` — et s'affiche en pastille sous l'anneau) ; les **cinq dernières semaines** (clic = le jour) et **règle par règle** (30 jours,
de la plus difficile). Un jour parfait = toutes les cases, ou jugé « Respecté ». `openRiskDay(k)` ouvre la
Discipline à cette date (`dscOuvrirJour`) ; l'ancienne vue `riskday` n'est plus utilisée.
**Au style d'Apple** (choix de l'utilisateur, 13 octobre 2026 ; avant : la salle de contrôle) : en-tête (le jour ‹ ›, « Aujourd'hui », « Configurer » en capsule teintée d'or, seule action principale) ; **le pupitre** `.dsc-salle` (le verre sombre du site, sans sol, halo, faisceau ni point « en direct » ; le nom du jour en mot géant, le seul de la page ; la question du soir, le score « N / M » qui compte, « Tout est respecté », « Toutes tes règles sont tenues » et le verdict en pastilles `.ap-badge`) ; **l'anneau du jour** (`dscCadranHTML` → `dscCasesHTML` : l'anneau d'Activité découpé en une case par règle, depuis midi, bouts ronds, espacées — tenue en vert plein, pas tenue d'un jour passé en rouge, à cocher #3A3A3C, à venir #2C2C2E ; ni bague, ni point de tête, ni lueur ; au survol d'une case ou de sa règle, les autres passent à leur teinte sombre, jamais d'opacité ; le mini-anneau des cartes `dscMiniHTML` au même dessin) ; les 35 derniers jours : la courbe (trait plein, points pleins dans le SVG) et les barres pleines sur une ligne de zéro pleine (sans bilan : un petit trait gris), légende pleine (`dscLegendeHTML`) ; cinq instruments à filets (série en petits carrés pleins, moyenne sur `apProg`, jours parfaits dans `apAnneau`, règles du jour, comptes suivis). La checklist du soir : une carte de verre par compte (logo, mini-anneau, Tout cocher, Régler, ×), les règles en liste d'Apple avec le rond plein des Rappels (`.dsc-co.dsc-ck`, vert et coche blanche quand c'est tenu) ; le mot du soir (« Enregistré » en gris) ; les cinq dernières semaines (une case par jour : son numéro et la barre pleine de son bilan à la couleur de son état ; le jour affiché plus clair, aujourd'hui sur le pouce gris) et la règle par règle (une ligne de liste et sa piste `apProg`), en plaques qui paraissent au défilement (`.dsc-rv` → `.vu` / `.fini`), sans mot géant, rang ni liseré. Plus aucune matière certificat. Cocher allume la ligne, sa case de l'anneau et le score ; arrivée et changement de jour : l'anneau se trace, les pistes se remplissent ; rien en mouvement réduit.
**La forme simplifiée, sans rien enlever** (choix de l'utilisateur, 15 octobre 2026, après l'équation : « la même chose pour la
section discipline, plus simplifiée, plus claire, mais sans rien enlever ») : en vue, le jour, la question du soir, le score et
l'anneau, « Tout est respecté », la pastille du verdict, les 35 jours, les chiffres des cinq instruments, les cartes à cocher, le mot
du soir, les cinq semaines et la règle par règle. Les phrases qui expliquent ou répètent passent en bulle (`data-tip`) et restent
lues par un lecteur d'écran (`.dsc-sr`, visuellement caché, pour `#dsc` et `#dsc-cfg`) : la phrase d'intro (bulle sur le titre),
l'étiquette du pupitre (« En direct · le bilan du soir ») et le décompte des règles (ils redisent le titre, la pastille et les
instruments), la phrase de chaque instrument (« sur 21 bilans · 30 jours », bulle sur l'instrument), le nombre de bilans et la
moyenne des 35 jours (bulle sur le titre : la moyenne des 30 jours reste en vue dans « Moyenne »), le mode d'emploi de la
checklist, « Tes règles de trader », l'explication d'une règle de taille (la pastille « Taille » reste), la phrase du mot du soir
(le champ dit déjà quoi écrire), « Un clic ouvre le bilan du jour », le bilan d'une semaine (« 0/4 parfaits », bulle sur la
case S…) et la période de la règle par règle (bulles sur leur icône). Dans « Configurer » : la phrase d'en-tête et « Ce que tu
ajoutes vaut pour ces jours. » pour un lecteur d'écran, l'intro de la bibliothèque réduite à sa portée (« Un clic ajoute la
règle à tous tes comptes, tous les jours. ») ; les descriptions des règles de la bibliothèque restent (elles servent à choisir).
Sans aucune règle, l'accueil (« Ta discipline commence ici », « Comment ça marche ») garde ses explications. Au téléphone, le
pupitre n'a plus les rangées de l'étiquette et du décompte. Ne pas remettre ces phrases en vue. Test : `disc.mjs` (« la forme
simplifiée », « rien n'est perdu »).
**Données** (inchangées pour l'historique) : `data.risk.days[iso] = {checks, conclusion, verdict, vAuto}` ;
`data.risk.comptes[n] = {horaires, clip, parJour}` (fenêtres horaires et contrats max d'un compte, exception
par jour de la semaine) ; **`data.risk.regles`** = une seule liste `{id, label, desc, accounts (vide = tous),
jours (vide = tous)}`, reprise une fois des listes par jour de la semaine d'autrefois (`dscRegles`, ids
gardés). `riskItems(k)` → `dscItemsDe` (un compte non actif sort, sauf d'un jour où il a été coché).
**« Configurer »** (`dscCfgOuvrir(mode, sel, onglet)`) : la fenêtre de verre du centre d'ajout (classes
`cpa-*`, `#dsc-cfg`) — bascule **Tous les comptes / Par compte**. Onglets (choix de l'utilisateur) : **Règles**
(la bibliothèque, ouverte par défaut) et **Mes règles** (créer les siennes : libellé, précision, jours L…D sur le pouce gris ; « Ajoutée » en gris, « Réglé » éteint — un choix déjà en vigueur —, la répartition des tailles en barres pleines grises),
les mêmes des deux côtés ; par compte, d'abord **Choix du compte** (pastilles des comptes actifs par phase, groupe
linké d'un clic, « Continuer vers les règles » ; les autres onglets rappellent les comptes choisis `.dsc-pour`,
« Changer »). Plus d'onglet « Horaires & contrats » (choix de l'utilisateur) : les fenêtres et la taille d'un compte
se règlent dans **Règles** (sessions, tes propres horaires, clip size) ; plusieurs comptes reçoivent les mêmes
réglages ; les exceptions par jour d'autrefois (`parJour`) restent appliquées. La bibliothèque **Règles**
(`DSC_BIBLIO`, choix de l'utilisateur), dans cet ordre : **Routine** (seulement « Équation du risque remplie » et
« Journal de trading rempli »), **Horaires** (`DSC_SESSIONS`, heure de Paris : Session Européenne 09:00 → 15:30,
Session US 15:30 → 22:00, Session Asian 00:00 → 09:00, avec la part des trades prise dans chacune — heures d'entrée
des carnets ramenées à Paris — et **« Tes propres horaires »**, saisis à la main : `dscHorairesPersoHTML`, de / à,
« Ajouter », ceux déjà posés en pastilles avec une croix), **Clip size** (un réglage **− / +**, `dscClipHTML`, « Ajouter » / « Mettre à jour » /
« Réglé » ; pour tous les comptes, une seule règle « N contrats au maximum », mise à jour sans doublon ; dessous la
répartition des trades par taille — un clic règle la valeur —, le clip habituel, le plus gros pris et ce qui est déjà
réglé, `dscTrading`), puis **Mental** (seulement « Pas de revenge trading » et « Pas d'overtrading ») ; risque et
exécution retirés. Par compte, un clic règle la fiche des comptes choisis ; pour tous les comptes, il devient une
règle) ; à droite **la checklist du soir** des **jours choisis — plusieurs à la fois** (`DSC.cfg.jours`, pastilles L…D et
Tous / Semaine / Week-end ; tous par défaut) : l'aperçu les réunit (une règle qui ne vaut pas pour tous porte ses
jours en petit) et **tout ce qu'on ajoute vaut pour ces jours** (`dscJoursRegle` ; une même règle déjà là gagne ces
jours ; sessions, tes horaires et clip size d'un compte vont dans les exceptions de ces jours, `dscFichesJours`) ;
« Enregistrer mes règles » ; Échap ou × avec des changements → `jdConfirmer`. Test : `disc.mjs` (et 390 844).

**La Discipline qui se coche toute seule** (`outils/discipline/verif.js` et `verif.css`, préfixe `dsv`, état `DSV` ; une des
idées de la synchro Tradovate choisies par l'utilisateur, 18 octobre 2026) : les règles qui se mesurent sont lues sur les
trades du jour (les carnets, relevé CSV ou synchro Tradovate, en heure de Paris : `st2Paris`) et se cochent seules, avec
leur preuve sous le libellé (`dsvPreuveHTML` : « Vérifiée · 7 trades, 2 contrats au plus », « Pas tenue · 3 contrats à
15:51 » ; le détail dans la bulle) :
- **la taille** (la fiche d'un compte `clip:…`, « N contrats au maximum », « pas plus de N contrats ») : la taille d'une
  **position** (`dsvPositions` : du premier contrat au retour à plat ; une entrée sortie en plusieurs fois et des contrats
  ajoutés en route ne font qu'une position, un trade ; les sorties d'une seconde passent avant ses entrées) ;
- **les horaires** (la fiche `hor:…`, « Trader uniquement de … à … », les sessions) : l'heure d'entrée de chaque trade ; une
  règle générale ne regarde pas un compte qui a sa propre fenêtre (ou sa taille) ce jour-là ;
- **le nombre de trades** (« N trades au maximum par séance ») : les positions d'un compte ce jour-là ;
- **la perte max du jour** (« Daily loss limit… », « perte max du jour ») : le pire point réalisé (trades clôturés, frais du
  barème déduits, `tvNet`) face à `acc.dailyLoss` ; un compte sans perte max ne compte pas pour une règle générale ;
- **les annonces** (« À plat 2 min avant et après les annonces fortes », `DSV_NEWS_LAB` ; « N min » se lit dans le libellé) :
  aucune position ouverte autour des annonces américaines fortes de la cloche (`ntfFortes` : l'agenda, sinon `MACRO_CAL` ;
  l'agenda est demandé s'il manque, la page se relit à son arrivée) ;
- **la routine** : « Équation du risque remplie » = posée (`rituals[jour].posee`) avant le premier trade ; « Journal de
  trading rempli » = une note sur 10 (`score`) et des notes (ou un vocal) sur chaque séance du jour — aujourd'hui, ce qui
  manque attend ce soir (`att` : « À faire ce soir · 2 séances à compléter », ni cochée ni « pas tenue »).
Le mental et tes règles libres restent à la main. Un compte qui n'a pas tradé ce jour-là (quand d'autres l'ont fait) tient ses
règles (« pas de trade sur ce compte ») ; une séance saisie sans relevé ne se lit pas (« À cocher toi-même · séance saisie sans
relevé »). Aujourd'hui, la lecture vaut « pour l'instant » (la bulle le dit). **Les cases** : `days[iso].auto` = ce que la
lecture a posé (`ok` | `ko`), `days[iso].man` = les cases du trader (`dscCocher`, `dscPoser`, `mtCocher`) : une case
touchée n'est plus jamais changée par la lecture, qui s'affiche à côté quand elle dit autre chose (« Ta saisie · Minotor lit :
pas tenue · … ») ; une lecture qui ne tient plus (relevé effacé) retire sa case. **Le bilan** (`dscTenu`, `dscMain`,
`dscComplet` de `discipline.js`) : une journée seulement pré-remplie par ses trades n'est pas un bilan (« Pas de bilan »,
« Tes trades ont coché N règles · le reste attend ton bilan ») et ne casse pas la série ; elle le devient dès que le trader
y met la main, ou quand toutes ses règles ont été lues (un jour parfait, ou non tenu, sans un geste). « Tout est
respecté » / « Tout cocher » ne cochent pas ce que tes trades disent pas tenu ni le journal qui attend (`dscActionnables` ;
« Le reste est respecté »). La checklist porte « N vérifiées par tes trades » (`dsvResume`). **Quand** : à chaque dessin de
la page (`dsvAppliquer`, pour le jour montré), après chaque relevé écrit (`tvAppliquer` enveloppé → `dsvApres` : hier et
aujourd'hui, la page et le Mode Trading suivent), après « Poser » de l'équation (`eqCocherDiscipline` enveloppé) et à
l'arrivée (`enterApp` enveloppé). **Rien d'écrit avant `risk.verifDepuis`** (la veille de la première lecture) : un jour plus
ancien montre « D'après tes trades : tenue / pas tenue » sans rien changer. Rien en mode Swing (les positions n'ont pas de
carnet), rien un jour sans séance, rien un jour à venir. **Le Mode Trading** : sous chaque règle de « Ta discipline », la
preuve en direct (`dsvMtTag`, « Vérifiée · … » en vert, « Pas tenue · … » en ambre). **« Configurer »** : la famille
**« Trades par séance »** (après Clip size ; `dscNbtHTML` : − / +, tes séances rangées par nombre de trades, « Ta séance
type », une règle par jours et par comptes mise à jour sans doublon, `dscCfgNbtAppliquer`), la carte **« Les annonces
fortes »** dans Horaires (`dscCfgAnnonces`), et « Se cochent seules » sur Routine, Horaires, Clip size et Trades par séance
(pas en mode Swing). Au style d'Apple : le libellé de la preuve en gris, son symbole vert (tenue), rouge (pas tenue, et le mot),
orange (ce soir), gris sinon (`.dsv-p`, exempté dans `apple.mjs` comme les coches de la Discipline). Test : `dscauto.mjs`
(1440 900, 390 844).
