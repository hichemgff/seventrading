---
paths:
  - "vente/**"
  - "outils/vente/**"
  - "outils/tests/vente.mjs"
---
# Les pages de vente (`vente/`)

## Les choix de l'utilisateur

- 1er novembre 2026, « j'aimerais qu'on reprenne la page de vente publique de Minotor » :
  - **une maquette d'abord** : rien ne touche à l'appli ni à la production, on la regarde sur l'aperçu Vercel de la branche. La
    séparation (pages de vente à `/`, appli à `/app`) attend : note `referencement`, « Le plan, à la finalisation » ;
  - **l'offre reste à décider** (avec son associé) : la page Tarifs a trois formules **sans prix** (« Prix à venir », « Bientôt »,
    la formule du milieu marquée « Emplacement ») ; n'y écrire ni prix, ni essai, ni garantie sans lui ;
  - **le design de l'appli** : verre sombre d'Apple, l'or pour la marque et l'action principale seule, le logo MINOTOR TRADING, les
    vraies captures des écrans ;
  - la structure s'inspire des concurrents (« regarde tradezella etc. ») : TradeZella, Edgewonk, Tradervue, TradesViz, PropFirmMap
    lus le 1er novembre 2026. Écarté exprès : la fausse urgence et les chiffres sans méthode ; pas de témoignages (aucun vrai).
- Même jour, après la première maquette (une seule page) :
  - « tu peux mieux faire en terme d'animation, là c'est trop plat » ;
  - « il faudrait plusieurs pages, pas tout sur une même page, regarde TradeZella » ;
  - « le comparateur devrait être comme sur l'app, là ça n'a rien à voir, et il doit avoir sa propre page » ;
  - « inspire-toi des pages produit d'Apple pour les animations ».
- Même jour, après la deuxième maquette : « il y a plein de bugs, le design, les animations, analyse bien en profondeur » et
  « pour les mockups téléphone, prends exemple sur internet du dernier iPhone 18 Pro ».
- Même jour, sur sa capture du haut de l'accueil :
  - « enlève les carrés en fond et remplace-les par un labyrinthe, les carrés comme ça font trop site IA ». **Plus de grille de
    carrés** : le labyrinthe (plus bas) ;
  - « la couleur de l'iPhone, je ne la veux pas en bordeaux ». **Jamais de Dark Cherry** : Silver ou Dark Gray.
- Même jour, ensuite :
  - « le logo doit avoir marqué que MINOTOR, pas TRADING » : la marque des pages de vente dit **MINOTOR** seul ;
  - « un vrai labyrinthe ressemble plutôt à ça » (une image de dédale circulaire), puis « laisse un gros trou au milieu pour
    que le texte rentre » : voir « Le dédale du fond » ;
  - « la page Communauté, tu ne la mets pas assez en avant » ; « il y a Learning aussi, Ma stratégie, Objectifs » ; « il n'y a
    pas assez de contenu, tu n'expliques pas tout de chaque page » ; « on devrait mettre des FAQ dans les pages aussi ». D'où
    neuf pages produit détaillées, chacune avec sa FAQ (`outils/vente/produits.py`). Voir plus bas « L'iPhone 18 Pro »,
  « Les pièges » et « L'audit ».
- **La synchro Tradovate n'est jamais promise** sur les pages de vente : elle est réservée au compte de Hichem (`tvxAutorise`, note
  `tradovate`). Les séances se « saisissent » ; on parle du relevé et des captures seulement là où l'appli les lit vraiment
  (la comptabilité : captures, tableau collé, CSV).
- Le texte ne promet rien que l'appli ne fait pas :
  - le Classement compte les payouts, sans montant ;
  - rien sur l'affiliation aux firmes (inconnue) ;
  - ni FinancialJuice, ni Forex Factory, ni TradingView ;
  - les chiffres d'exemple sont ceux du trader de démonstration, et c'est dit (« Exemple », « Chiffres du trader de démonstration »).

- **En ligne à l'adresse principale** (1er novembre 2026, au soir : « passe-la en live », puis « la page de vente devient l'adresse
  principale ») :
  - `vercel.json` est passé aux **routes** : un fichier présent l'emporte sur une réécriture, donc `/` ne pouvait pas être réécrit
    tant qu'`index.html` était l'appli.
    - `/` sert `vente/index.html` ;
    - `/app` sert l'appli (`index.html`), avec `X-Robots-Tag: noindex` ;
    - `/app/` renvoie en 308 vers `/app`, `/vente/` en 308 vers `/` ;
    - les redirections de Before 30 et les en-têtes d'`ocr/` sont repris en routes ;
    - à la fin, `{"handle":"filesystem"}`.
  - Les autres pages restent sous `/vente/<page>/`, et leur canonical le dit. Des adresses plus courtes (`/comptes/`…) restent à
    décider.
  - **L'appli à `/app`** : ses appels sont en chemins absolus (`/api/...`) et `3d/`, `ocr/` en relatifs, qui se résolvent à la
    racine depuis `/app` ; d'où le renvoi de `/app/` vers `/app`.
    - Elle pose un repère, `localStorage['mn-membre']` : mis à la connexion (`onAuthStateChanged`), retiré à la déconnexion
      (`logout`) et quand personne n'est connecté.
  - **L'accueil** (`tete_avant` de `pages/accueil.html`) envoie tout droit à `/app` un membre qui porte ce repère, et un ancien lien
    de l'appli (`minotortrading.com/#…`, sauf `#haut`). `/?presentation` garde la présentation : c'est le lien du logo de l'écran
    d'accès.
  - Les pages : `APPLI = '/app'` (Se connecter, Créer mon espace), `ACCUEIL = '/'`, **plus de `noindex`**.
- **Validé pour l'instant** (1er novembre 2026, au soir : « je valide pour l'instant, on repassera quand on aura fini toute
  l'appli ») : on n'y touche plus d'ici là. La maquette reste sur la branche, hors de la production. À la reprise :
  - refaire les captures (`extraire.mjs`) ;
  - remettre à jour les pages produit (`produits.py`) avec ce qui aura été ajouté ou ouvert à tous ;
  - puis voir « Ce qui reste ».

## Les pages (servies à `/vente/…`, en `noindex` tant qu'elles sont une maquette)

| Adresse | Source | Ce qu'on y voit |
|---|---|---|
| `/vente/` | `pages/accueil.html` | la promesse, l'écran qui se pose, la bande des firmes, le texte qui s'allume, la galerie, cinq produits vivants et « Et aussi », le récit en trois étapes, les grands chiffres, l'aperçu du comparateur, « Où que tu en sois », la FAQ, le dernier appel |
| `/vente/comptes/` … `/vente/learning/` | `pages/<produit>.html`, **écrites par `produits.py`** | les neuf pages produit : Mes comptes, Comptabilité (et coffre-fort, Cycles, Réinvestir), Statistiques (et calendrier, le marché), Discipline, Objectifs, Ma stratégie, Mode Trading, Communauté (et le Pass), Learning |
| `/vente/comparateur/` | `pages/comparateur.html` | **le comparateur de l'appli lui-même** (plus bas) |
| `/vente/tarifs/` | `pages/tarifs.html` | les formules en attente, la FAQ |

**Les pages produit** : `python3 -I outils/vente/produits.py` les réécrit (puis `pages.py` les construit). **Les modifier dans
`produits.py`**, pas dans `pages/`. Chacune :
- le haut (l'écran qui se redresse, un iPhone à côté pour Mes comptes et la Communauté) ;
- trois ou quatre rangées, texte plus instrument animé ou capture ;
- « Tout ce que fait … » : la grille des fonctions (`.fonctions`, par groupes) ;
- un texte qui s'allume, **sa FAQ** (`.faq-page`, deux colonnes), « Aussi dans Minotor », le dernier appel.

Le contenu vient de l'inventaire des notes de chaque zone, au 1er novembre 2026. **Jamais présenté**, parce que réservé, fermé ou
à l'essai en production :
- la synchro Tradovate et ce qu'elle nourrit : le direct, les séances vérifiées, le payout ou le compte détectés tout seuls ;
- **le drawdown des challenges réels**, à l'essai (`ESSAI_DD`) ; en production, il n'existe que pour les comptes démo et le live
  Take Profit Trader ;
- le marché des traders et les clés secrètes du Pass, fermés ;
- l'Empire, masqué ;
- tout montant au Classement ou sur un profil ;
- tout ce que l'utilisateur a retiré (liste de CLAUDE.md).

- Leur trame : un haut avec l'écran qui se redresse (un téléphone à côté pour Mes comptes et la Communauté) ; des rangées alternées,
  texte plus instrument animé ou capture qui grandit ; le texte qui s'allume ; « Aussi dans Minotor » ; le dernier appel.
- **La barre** (dans le gabarit) : « Produit » ouvre un menu de neuf produits sur trois colonnes, avec le comparateur « Gratuit » en bas ; puis
  Comparateur, Tarifs, Se connecter, « Créer mon espace » en or. Au téléphone, un burger ouvre une feuille.
- Les deux boutons mènent à l'appli (`/`).

## La construction : `python3 -I outils/vente/pages.py`

- `outils/vente/pages/*.html` : la première ligne donne les réglages en JSON dans un commentaire (`chemin`, `titre`, `description`,
  `menu`, et au besoin `html`, `body`, `tete`, `pied`), puis le contenu des sections. Les chemins s'écrivent `/vente/…` ; le
  script les réécrit avec `BASE` le jour où les pages prennent l'accueil (`BASE = '/'`).
- **Le gabarit est dans `pages.py`** : la tête (titre, description, canonical `https://www.minotortrading.com/<chemin>`, Open Graph),
  la barre, le pied et l'avertissement sur les risques. Les liens sont écrits en dur, pour Google.
- `commun.css` et `commun.js` (`outils/vente/`) sont copiés à la racine de `vente/`. **Ne rien éditer dans `vente/`** : tout est
  reconstruit, sauf `img/`, `logos/`, `resume.json`, `taureau.webp`, `icone.png` et `comparateur/app.css`, qui viennent des scripts
  d'extraction.
- **Les remises à zéro du socle sont en `:where()`** (`*`, `img`, `a`, `button`, `section`, les titres) : sur la page du comparateur,
  les règles de l'appli de priorité nulle doivent gagner. Sans ça, les cartes « À la une » perdaient leur verre.

## Le mouvement (`commun.js`, à la manière des pages produit d'Apple ; rien ne bouge en mouvement réduit)

- `[data-anim]` : apparition (montée, flou) ; `--i` décale les éléments. `data-anim="zoom"` : un léger zoom.
- `[data-mots]` : les mots d'un titre montent un par un. `.vivant` : déclenche ses instruments à l'entrée dans l'écran.
- **L'écran qui se pose** (`.pose[data-defil="pose"]`, 200vh, collant ; 130vh au téléphone) : `--q` va de 0 à 1 au défilement.
  - Il commence dès que la section entre à 62 % de l'écran.
  - L'écran de l'ordinateur se relève : couché sur le bureau (`rotateX(34deg)`, 0,88), il finit face à toi.
  - L'iPhone 18 Pro (Silver, Mes comptes) monte se poser devant, en bas à droite.
  - Les notifications arrivent en haut à droite de l'écran, comme celles de macOS. Elles sont masquées sous 1 100 px.
  - Au téléphone, seul l'iPhone reste, et c'est lui qui se relève.
  - Plus de titre ni de voile sur l'écran : ils se lisaient mal sur l'interface.
- **Le texte qui s'allume** (`.allume`) : chaque mot prend `--w` selon le défilement ; l'`<em>` s'allume en or.
- **La galerie** (`[data-galerie]` suivie de `.galerie-pied`) : défilement horizontal aimanté, des pastilles dont la barre se
  remplit, avance seule toutes les 5 s, bouton pause. Dans une diapo, le texte est en haut et l'écran dépasse en bas à droite.
- **Le récit collant** (`.recit`) : l'étape au milieu de l'écran allume son écran, un fil d'or suit la progression. Au téléphone,
  chaque étape a sa capture (`.ecran-mobile`).
- **Les instruments** (des morceaux d'appli en HTML) : l'anneau qui se remplit (`.anneau-g`, `--v`), les jauges, la courbe qui se
  trace (`.courbe .trait`, `pathLength=1`), les barres qui poussent, les compteurs (`data-compte`, `data-pre`, `data-suf`,
  `data-dec`, `data-signe` ; séparateur des milliers en espace fine, virgule décimale), la liste vivante (`[data-vive]`, du HTML
  en JSON), l'horloge de Paris (`[data-horloge]`), les coches qui se cochent en boucle (`.coches`).
- Autour :
  - la lumière qui suit le pointeur (`.lumiere`) et le halo du fond ;
  - l'écran du haut des pages produit, qui se redresse en défilant et penche vers le pointeur ;
  - les transitions entre pages (`@view-transition`) ;
  - le reflet qui passe sur les mots en or et le balayage du bouton or.
- Les couleurs : vert = gain, rouge = perte ou dépense ; les barres d'impact suivent l'exception du calendrier du Mode Trading
  (rouge, orange `#FF9F0A`, jaune `#FFD60A`) ; l'anneau d'un compte et le fil du récit sont en or (la marque).

## L'iPhone 18 Pro (`{{iphone <capture> [gris|cerise|argent] "texte"}}` dans une page, développé par `pages.py`)

- Un cadre dessiné en CSS (`.iphone`, 1 em = 1 % de sa largeur, réglé par `--l`), d'après ce qui a été annoncé de l'iPhone 18 Pro.
  Ce sont surtout des fuites d'avant la sortie, aucune fiche officielle n'a été trouvée :
  - le format du 17 Pro, 71,9 × 150 mm, écran 402 × 874 points ;
  - des bords fins et réguliers et un cadre en aluminium anodisé ;
  - une Dynamic Island environ 35 % plus étroite (environ 20 % de la largeur de l'écran) ;
  - le bouton Action et le volume à gauche ; le bouton latéral et la Camera Control (plate, couleur saphir) à droite ;
  - les couleurs : Dark Gray (`gris`, par défaut) et Silver (`argent`). **Pas de Dark Cherry** : le bordeaux a été refusé par
    l'utilisateur, la variante est retirée.
- L'écran : une barre d'état « 9:41 » (réseau, Wi-Fi, batterie) au-dessus de la capture de l'appli au téléphone
  (`img/tel-*.webp`), la barre d'accueil et un léger reflet.
- Où le trouver :
  - l'écran qui se pose (`argent`) ;
  - le haut de Mes comptes (`gris`) et celui de la Communauté (`argent`), dans un `.duo`.
- Il remplace l'ancien `.telephone`.

## Le dédale du fond (à la place de la grille de carrés)

- C'est **un dédale circulaire**, d'après l'image envoyée par l'utilisateur, et pas le labyrinthe crétois à chemin unique.
  - Des anneaux de cellules, de plus en plus découpés vers l'extérieur.
  - Un arbre couvrant creusé au hasard avec une **graine fixe** (11) : impasses partout, une seule solution, le même dédale à
    chaque construction.
  - Une entrée en haut.
- **Un grand cœur vide**, où se loge le texte du haut de page : `dedale(11, anneaux=5, r0=7, n0=44)`, soit un cœur de rayon 7 sur
  12. Le dédale est centré sur le haut de page et lui fait cadre.
- `pages.py` (`dedale`, `labyrinthe`) écrit `vente/labyrinthe.svg`, environ 16 Ko :
  - `#m` : les murs ;
  - `#s` : la solution, de l'entrée au cœur (`pathLength="1000"`).
- Chaque `<div class="grille"></div>` d'un `.fond` devient un `<svg class="laby">` à deux `<use>` vers ce fichier :
  - `.laby-murs` : des traits d'or pâle (0,26), fins (0,1 couloir) ;
  - `.laby-fil` : **le fil d'Ariane**, qui parcourt la solution en 16 s.
- Le dédale tourne en 300 s. Taille : `min(1760px, 176vw)` ; 276vw au téléphone ; `top` réglé pour que tout le texte tienne dans
  le cœur.
- Essais écartés :
  - le labyrinthe crétois arrondi des certificats : son cœur est déformé, fait pour être caché par la lentille de verre ;
  - le crétois en cercles, refait : vu derrière le texte, il ne restait que des anneaux ;
  - le mélange d'arcs ronds et d'angles vifs.

## Les pièges (trouvés à l'audit du 1er novembre 2026)

- **Le flou d'arrière-plan imbriqué** : un `backdrop-filter` dans un parent qui en a déjà un (la barre) ne voit que ce parent.
  - Le menu Produit a donc un fond plein (`#1C1C1F` sous un dégradé opaque) : avec un simple dégradé translucide, le titre se
    lisait à travers.
  - La barre n'a plus de `view-transition-name`, qui coupait aussi le flou.
- **Un `position:fixed` dans un parent à `backdrop-filter`** se cale sur ce parent. C'est pour ça que la feuille du menu au
  téléphone était tronquée.
  - La feuille est maintenant la **sœur** de la barre (`.nav.ouvert+.feuille`).
- **Le mot en or d'un titre animé** (`[data-mots] em`) : le dégradé est posé sur chaque mot (`.mot>span`), pas sur l'`<em>`. Sous
  des mots qui bougent, `background-clip:text` du parent les rend invisibles (Safari).
- **L'anneau** : le chiffre seul dedans, la légende « de l'objectif » dessous (`.anneau-bloc`). Avant, elle débordait sur le trait.
- **La grille des produits** entre 701 et 1 000 px : la cinquième carte prend toute la ligne. La règle est limitée à cette plage,
  sinon sa priorité casserait la colonne unique du téléphone.
- **Les captures** se prennent avec l'Empire fermé (`JD_EMPIRE=0` dans `extraire.mjs`), comme en production : « Empire · Bientôt ».

## Le comparateur public (`/vente/comparateur/`) : celui de l'appli, pas une copie

- **Le code** : `pages.py` recopie tels quels `outils/comparateur/cpf.js` et `cpf-guide.js` dans `vente/comparateur/cpf.js`.
  - Devant, un adaptateur tient la place de l'appli : `esc`, `todayISO`, `jdMode` (« scalping »), `getUserData`, `sfToast` (une
    bulle maison), `jdFirmeCouleur` (la copie de `v7.js`).
  - Derrière, le démarrage :
    - il charge les données, puis appelle `renderComparateur` ;
    - l'adresse suit la vue (`#guides`, `#guide/apex`) et le retour du navigateur la ramène.
  - `cpf-admin.js` et `cpf-pf.js` ne sont pas repris : admin et page Propfirms.
  - Une évolution du comparateur de l'appli passe à la page publique au prochain `pages.py`.
- **Les données** : `vente/comparateur/firmes.json`, ce sont les données de départ (`outils/comparateur/firmes.json`) avec les logos
  en fichiers (`vente/logos/<id>.png`, `plateforme-<id>`). 2,2 Mo, environ 250 Ko compressés.
  - **Limite connue** : les correctifs faits par l'admin dans Firestore (`firmes/`) n'y sont pas. La règle `firmes` exige
    `connecte()`, donc un visiteur ne peut pas les lire.
  - Les ouvrir au public (règle `allow read: if true` sur `firmes/`) ou publier un instantané est à décider avec l'utilisateur.
- **Les styles** : `vente/comparateur/app.css` (environ 228 Ko, 35 Ko compressés) est extrait de l'appli par
  `cd outils/tests && node ../vente/styles-comparateur.mjs`.
  - Le script ouvre le comparateur de l'appli dans tous ses états : liste, Affiner, fiche, comparaison, taille et préréglage
    choisis, menu de tri, vue en liste, Financé, Tout, guides, un guide.
  - Il garde chaque règle qui touche un de ses éléments, ou html, body et leurs parents, dans l'ordre de la page, avec leurs
    `@media` et leurs `@keyframes`.
  - Les règles `all:unset`, que le navigateur détaille propriété par propriété, sont recompactées à partir de leur texte : les
    raccourcis à `var()` restent entiers.
  - La page reprend les classes de l'appli (`html.v2 v2-refr`, `body.amb-haut jd-pointer`) et l'emboîtement
    `#view-comparateur.view.active > .container > #cpf-host.cpf-zone` (relevé dans `outils/vente/cadre-comparateur.json`).
  - `page-comparateur.css` remplace seulement ce qui entoure : pas de barre latérale, la bulle des copies de code.
  - **À relancer quand le style du comparateur change dans l'appli** ; un état nouveau du comparateur s'ajoute à `etats`.
- Les drapeaux des firmes viennent de jsdelivr (comme dans l'appli). Le banc de test les coupe : le petit carré vide qu'on y voit
  n'existe pas en ligne.

## Les données et les captures : `outils/vente/extraire.mjs`

`cd outils/tests && node ../vente/extraire.mjs` (ou `… donnees` / `… captures`) ouvre l'appli comme les tests et écrit :
- `vente/resume.json` (~400 Ko) : les évaluations de tous les marchés avec leur score. Il nourrit la bande des firmes, l'aperçu de l'accueil
  (`[data-apercu]`) et les nombres du texte (`[data-nb="firmes"|"offres"]`) ;
- `vente/img/*.webp` : les vrais écrans avec Thomas, le trader de démonstration. Les vues : accueil, comptes, stats, compta, commu,
  discipline (vue `risk`), objectifs, comparateur, trading, coffre ; au téléphone, tel-accueil, tel-comptes et tel-commu.
  - Écartée : la comptabilité mois par mois, vide en début de mois.

## Le test : `outils/tests/vente.mjs`

`node vente.mjs 1440 900` et `390 844` parcourent les huit pages. Ils vérifient :
- **sur chaque page** : aucune erreur, aucun 404, pas de débordement, un seul H1, `noindex`, ni `title` ni contrôle natif (hors
  comparateur), les images chargées, les liens `/vente/…` vivants ;
- **sur l'accueil** : six pastilles à la galerie, la bande, cinq lignes d'aperçu, l'écran qui se pose (`--q` de 0 à 1), les mots
  qui s'allument ;
- **sur le comparateur** : les cartes, le verre des cartes « À la une », une taille, la fiche, `#guides`, un guide, le retour.

Les captures sont dans `shots/vente-<page>-<largeur>.png`.

**L'audit** : `node vente-audit.mjs 1440 900 [page]`, aussi en 1024 × 768, 768 × 1024 et 390 × 844.
- Il descend chaque page à petits pas (0,55 écran, 1,1 s d'attente).
- À chaque arrêt, il relève : un élément animé resté caché alors qu'il est à l'écran, ce qui déborde, un texte coupé, deux blocs
  de texte qui se chevauchent (sauf les réponses repliées de la FAQ), une image vide ou déformée.
- Il fait une planche des vues par page : `shots/audit-<page>-<largeur>.jpg`. **Regarder les planches** : les contrôles ne voient
  pas tout (une composition ratée, un vide). `outils/vente/serveur.mjs` sert le dépôt comme Vercel :
`node outils/vente/serveur.mjs 8490`.

## Ce qui reste (à décider avec l'utilisateur)

- L'offre et les prix ; de vrais témoignages.
- Les données du comparateur public : correctifs Firestore lisibles par tous, ou un instantané.
- La séparation public / appli.
- `robots.txt`, `sitemap.xml`, le JSON-LD ; retirer le `noindex` le jour de la mise en ligne.

## Le design de l'appli, tel quel (1er novembre 2026)

Demande de l'utilisateur : « sur la page de vente tu dois reprendre le même design de l'app », « ce genre de card ça fait fade…
nous c'est Apple… c'est pas les mêmes icônes », « même la FAQ c'est basique en design ».
- **Les symboles** : ceux de l'appli (`JD_SF`, `outils/apple/symboles.js`, Framework7, licence MIT gardée en commentaire), lus par
  `pages.py` (`sf()`, `tuile()`, `{{sf nom}}` et `{{tuile nom}}` dans les pages) ; chaque page n'embarque que ceux qu'elle montre
  (`<symbol>` + `<use>`, `sprite()`). Les produits gardent le symbole du menu de l'appli (`PRODUITS`, `SF_PROD`). Plus d'icône au trait.
- **La tuile** grise d'iOS (`.tu`, comme `.ap-tu`) : menu Produit, feuille du téléphone, cartes produit, « Aussi dans Minotor »
  (avec le chevron), « Où que tu en sois » (les symboles des phases), « Tout, en détail ».
- **« Tout, en détail »** (`fonctions()`) : **le sélecteur segmenté de l'appli** (pouce gris `#636366` qui glisse, flèches du clavier ;
  `.seg-z` > `.seg` + `.seg-pan`, fin de `commun.js`) choisit le groupe ; les fonctions en trois colonnes (`.fn-grille` > `.fn`), sans
  boîtes, le symbole au-dessus, un filet entre elles — comme les pages produit d'Apple. Choisi par l'utilisateur le 1er novembre 2026
  parmi quatre maquettes (Bento, Sélecteur segmenté, Chapitres, Galerie) ; il avait écarté la liste groupée d'iOS (« pas fan »).
  Un seul groupe (Discipline, Objectifs…) : pas de sélecteur. Sans JavaScript, tous les groupes s'affichent.
- **La FAQ** (`faq()`, et à la main sur l'accueil et Tarifs) : le titre à gauche (collant), la liste groupée à droite, le chevron dans
  sa pastille qui tourne, la réponse qui s'ouvre en douceur (fin de `commun.js`).
- **Les pièces** : plus d'instrument refait à la main ; de vrais morceaux de l'appli, capturés seuls sur fond transparent en double
  définition : `JD_DPR=2 node ../vente/extraire.mjs pieces` (depuis `outils/tests` ; `JD_DPR` est lu par `base.mjs`) écrit
  `vente/img/piece-*.webp` — les deux cartes de l'écran d'accès (`auCartes`), le bilan, les Statistiques, la Discipline, les Objectifs,
  Ma stratégie, le chrono des news (agenda fictif de la semaine), un post du Fil, les payouts certifiés, un parcours de Learning.
  Une pièce large (`piece(…, large=True)`) prend toute la largeur à sa taille de l'appli (`.rangee.pleine`, le texte au-dessus).

## Le haut de l'accueil : le mur du Codex (8 novembre 2026)

Demande : « refais l'animation de l'hero… reprends le design en animation de ce qu'on a fait avec la Communauté… inspiration art,
mythologie ; plusieurs propositions ». Quatre maquettes montrées en aperçu (la fresque des grandes scènes en fondu, le fil d'Ariane
qui trace le dédale jusqu'à la pièce de Cnossos, le vase qui tourne en 3D, le mur du Codex) ; **choisi : le mur du Codex** (« va pour
la 4 »). `mur_codex()` dans `pages.py` (le repère `<div class="mur-codex"></div>` de l'accueil) : les cartes du Codex du Minotor Pass
(`pass-art/<nom>-p.webp`, 240 × 320, des œuvres antiques du domaine public en or sur noir — note `communaute-pass-art`) en sept
colonnes qui montent et descendent (`.codex-piste`, 70 à 110 s le tour) sur un plan incliné (`.codex-plan`), un voile sombre au centre
(`.codex-voile`) ; le hero tient l'écran (`.hero-codex`, 100svh). Les pages produit gardent le dédale. Mouvement réduit : immobile.
`serveur.mjs` sert aussi `/pass-art/` (comme Vercel).

## L'accueil refait : plus d'info, plus visuel, plus animé (8 novembre 2026)

Demande : « la page d'accueil ne contient pas assez d'info et c'est pas assez visuel, il manque des animations, c'est trop plat…
je suis pas fan de comment ça marche ! tu minimises notre produit… il faut que ça soit beaucoup plus visuel et représentatif ».
Retirés : la galerie « Les points forts », la grille des produits à instruments et **le récit « Comment ça marche » (trois étapes)**.
À la place, dans l'ordre, après le mur du Codex, l'écran qui se pose, la bande et le texte qui s'allume :
- **La visite** (`.visite[data-visite]`, `--n` chapitres) : collante, neuf chapitres (Mes comptes → Learning), chacun son symbole, sa
  phrase et son détail ; l'écran de l'appli change dans une fenêtre (`.fenetre`, barre « minotortrading.com/app ») et se rapproche
  lentement de sa zone utile (`--fx`, `--fy`) ; la carte de compte sort de l'écran au premier chapitre (les autres morceaux doublaient
  ce que l'écran montre : retirés) ; un clic sur un chapitre y mène ; au téléphone, l'écran en haut et le seul chapitre en cours.
- **Les cartes annotées** (`.cartes-ann`) : les deux vraies cartes (challenge en mode boss, financé) et six notes reliées à leurs zones
  (`--y` en % de la carte : 5, 27, 51 à gauche ; 27, 69, 86 à droite) ; les cartes se redressent avec `--p`.
- **Le vrai net** (`.vrai-net`) : le bilan, puis chaque dépense, chaque payout, euros et dollars.
- **La salle de séance** (`.salle`) : le Mode Trading dans sa fenêtre, le chrono qui en sort, quatre faits (l'impact en barres).
- **La Communauté** (`.commu-v`) : l'iPhone, un post du Fil et les payouts certifiés qui glissent avec `--p`, puis le Minotor Pass et un
  éventail de cartes du Codex qui s'ouvre.
- **Tout Minotor** (`.autres.tout`) : les onze pages, symbole et chevron.
`--p` (fin de `commun.js`, `[data-p]`) : 0 quand la section entre par le bas, 1 quand son haut atteint le cinquième de l'écran.
**La capture du Mode Trading** : `JD_DPR=2 node ../vente/extraire.mjs seance` — un jeudi de séance à 15:25 (horloge de Playwright),
cours, fil Minotor, carte thermique (`mt-biblio.json`) et calendrier de démonstration ; sans cela, le serveur des tests montrait
« Source indisponible » et le week-end « Marché fermé ». Tests : `vente.mjs` (la visite, ses neuf chapitres, le clic ; les six notes),
`vente-audit.mjs` (les images tournées ou rognées exprès ignorées).

## Le haut de l'accueil : les écrans de l'appli en 3D et le motion (9 novembre 2026)

Après le mur du Codex (« trop art, pas assez trading ») et un premier jet en WebGL — le taureau du logo extrudé en or au centre d'un
anneau de bougies, montré en vidéo seulement : « ça fait site IA et amateur » —, la demande : « relaisse-moi le style Apple qu'on avait
fait ! Mais il faut que ce soient les screens de nos sections de l'app qui soient 3D et animés », puis « rajoute-moi le motion aussi »
(il avait montré getlayers.ai/templates et prompt-motion.com : la 3D et le mouvement de ces modèles, **avec notre branding**). Écartés :
le fil d'Ariane (« pas fan »), le Codex en haut de page et dans la Communauté, le taureau en WebGL (code retiré). **L'écran qui se pose
(`.pose`) est retiré** : la scène le remplace.
- **Le haut** (`.hero-scene[data-q]`) : le titre centré sur le noir, puis **la scène** (`.scene3d` > `.scene3d-plateau[data-pointeur]`) :
  le tableau de bord au centre, Mes comptes et Statistiques de part et d'autre, Comptabilité et Mode Trading plus loin (`.e3.g1/.d1/.g2/.d2`,
  `--x` en vw, `--z`, `--ry`), l'iPhone (Mes comptes) devant à droite ; reflet au sol (`-webkit-box-reflect`). Les écrans **arrivent du
  fond** à l'ouverture (`.e3-in`, `e3-arrive`, décalés par `--k`), le plateau **suit le pointeur** (`--mx`, `--my`) et **s'ouvre au
  défilement** (`--q` : le centre avance, les côtés reculent et s'effacent). Au téléphone : le centre, deux côtés, l'iPhone.
- **Le motion** (`.demo[data-demo]`, sur l'écran central) : un curseur va cliquer dans le menu de l'appli (Challenges, Statistiques,
  Comptabilité, Mode Trading, puis la croix), une onde marque le clic, l'écran change (fondu et léger recul) ; deux notifications
  façon macOS arrivent (`.fil-notifs`, `data-max="2"`). Les points du menu sont en % de la capture (6,6 % ; 25,6 / 65 / 86,8 / 51,4 %) :
  **à revoir si les captures changent de mise en page**. Le curseur ne bouge que si la scène est à l'écran et l'onglet visible.
- **La 3D ailleurs** : la visite bascule l'écran qui part (`.sort`) et celui qui arrive, et sa fenêtre s'incline au fil des chapitres
  (`--vp`) ; la fenêtre du Mode Trading se relève comme posée sur un bureau ; le Minotor Pass en fenêtre inclinée (`.fenetre-3d`,
  `commu-pass.webp`) ; l'iPhone de la Communauté pivote (`--p`).
- Tests : `vente.mjs` (six écrans en 3D, `--q` de 0 à 1) ; l'audit ignore `.scene3d`.

## Écartés le 9 novembre 2026 : retour à l'accueil Apple en ligne

Trois aperçus de l'accueil (branche seule) ont été refusés puis annulés : les scènes de motion sur des morceaux de l'appli en HTML,
l'appli entière dans une fenêtre de navigateur (« ça beug, c'est toujours la même animation partout… je veux pas de page entière
version navigateur »), puis l'accroche en typographie qui s'empile et la révélation d'un MacBook et d'un iPhone en 3D (three.js) :
« c'est une catastrophe, reviens à la base d'avant qu'on avait en Apple », puis « non, je veux la base qu'on avait avant avec le
labyrinthe qui tourne… sur le hero ». **L'accueil redevient celui du 1er novembre 2026** (`pages/accueil.html` du commit 049e7f8 : le
dédale qui tourne derrière le titre, l'écran qui se pose, la galerie, les produits, le récit, l'aperçu du comparateur) ; le mur du
Codex, la visite et la scène des écrans en 3D (sections plus haut) n'y sont plus, leurs styles restent dans `commun.css`. Ne pas
reproposer ces directions.

**Tous les marchés** (même jour : « on fait pas que du futures, on fait CFD, forex, bitcoin et tout… tu nous fais perdre des clients »)
: les pages ne disent jamais « prop firms de futures » seul ; elles disent futures, forex et CFD, crypto (comme le comparateur).
`extraire.mjs donnees` compte toutes les offres (le champ `m` donne le marché) : 76 firmes, 1 777 offres au 9 novembre 2026.
L'avertissement sur les risques cite les futures, le forex, les CFD et les cryptomonnaies.

## Les écrans de l'appli en vrai HTML, plus de captures (9 novembre 2026)

Demande : « je veux juste que ce soit du vrai HTML, pas des screens… tous les aperçus de l'app, tout doit être en HTML », « les pages
doivent être belles visuellement et avec beaucoup de données dessus », « sur le tableau de bord, la carte avec le profil, tu devrais
mettre une bannière dessus pour montrer le potentiel ».
- **`outils/vente/ecrans.mjs`** (`cd outils/tests && node ../vente/ecrans.mjs [nom…]`) ouvre l'appli avec le trader de démonstration
  et écrit, pour chaque image `img/<nom>.webp` des pages, **une page autonome `vente/ecrans/<nom>.html`** : tout ce qui est visible dans
  la fenêtre (`document.body`, coupé à la hauteur de l'écran), chaque élément avec son style calculé (le photographe : différence avec
  un iframe vierge, tailles exactes, `::before`/`::after` en règles, canvas en image, styles identiques en classes préfixées ; un fixe
  devient absolu, un collant reprend sa place, les titres deviennent des div), **les symboles et dégradés SVG appelés** (`#jd-seal`…)
  recopiés à part, sans commentaires ni script. Les pièces (`piece-*`) : le morceau seul, sur fond transparent. Les écrans du
  téléphone (`tel-*`) : 402 × 786. Le Mode Trading (`trading`, `piece-chrono`) : le jeudi de séance de `demo-seance.mjs`. Les tailles :
  `vente/ecrans/index.json`. `VERIF=<dossier>` enregistre aussi la capture de l'appli, pour comparer.
- **La bannière** : le trader de démonstration porte « La cour des marchands » (`b-beurs`, Olympien) — choisie parmi six bannières de
  Bourse : sur les claires (Brongniart), le texte de la carte du profil ne se lit plus, dans l'appli même. `BANNIERE=<id>` pour essayer.
- **L'affichage** : `pages.py` (`vivants()`) remplace chaque `<img src="/vente/img/<nom>.webp">` qui a son écran par
  `<span class="vif" style="--w;--h"><iframe src="ecrans/<nom>.html" loading="lazy">` ; `commun.js` règle `--k` (largeur de la boîte sur
  `--w`, `ResizeObserver`) et l'iframe, à la taille de l'appli, se met à l'échelle. Chaque emplacement reprend ce que faisait son image
  (`.ecran .vif`, `.ip-ecran .vif`, `.diapo .vif`, `.piece .vif`, `.piece-cartes .vif`). Rien ne s'y clique (`pointer-events:none`).
- **À relancer** quand l'appli change (comme les captures autrefois). Les `img/*.webp` restent pour `og.png` et en repli.

## Repartir sur de bonnes bases : analyse, concurrence et structure (9-10 novembre 2026)

Demande : « analyse notre app en profondeur… la meilleure page de vente possible… la concurrence… une structure pour repartir sur
de bonnes bases ». Rien n'est construit encore : la prochaine étape proposée est **une maquette grise sur l'aperçu de la branche**
(les sections dans l'ordre, le vrai texte, sans animation), puis le design et le dédale. Méthode : message → maquette → texte →
preuves → design → mesure (Vercel Web Analytics, suivi des inscriptions).
- **Ses choix** :
  - « ce serait minimiser Minotor de ne pas expliquer et montrer toutes les pages de notre app » : **toutes les pages restent
    montrées et expliquées**, l'accueil les range en quatre chapitres (Suivre ton parcours : Mes comptes, Objectifs, Comparateur ;
    Compter ton argent : Comptabilité, Statistiques ; Trader avec méthode : Ma stratégie, Mode Trading, Discipline ; Progresser
    ensemble : Communauté, Learning), chacune avec sa promesse, son vrai écran en HTML, trois fonctions et le lien vers sa page
    produit. Les neuf pages produit restent.
  - 10 novembre 2026 : « je ne veux pas fermer le marché aux non-français, le site sera en anglais avant le lancement » : **le français
    et l'euro ne sont pas des arguments de positionnement** ; les pages doivent pouvoir passer en anglais (un texte par langue).
  - Même jour : « la synchro sera faite aussi avant le lancement » : à l'ouverture de la synchro Tradovate à tous, la page la montre
    (les plateformes juste après le haut, comme les concurrents). **D'ici là, la règle plus haut tient** : rien sur la page en ligne.
- **La concurrence** (recherche du 9 novembre 2026) : TradeZella (35 à 99 $/mois ; son « PropFirm Sync » fait déjà dépenses,
  payouts, règles et rentabilité par firme, dépenses lues dans la banque), TradesViz (gratuit, 20 à 30 $ ; règles de 37+ firmes,
  ni frais ni payouts), TraderSync (30 à 80 $), Edgewonk (197 $/an), Tradervue, Trademetria, FX Replay, Tradesyncer (suivi des
  dépenses à la main), PropFirmMap (comparateur de 171 firmes et suivi de challenge, gratuit : le plus proche), PropFirmMatch
  (affiliation, note Trustpilot suspendue). Leurs pages : nombre d'utilisateurs en haut, logos des brokers (l'import), fonctions,
  avis, FAQ. **Donc ne jamais écrire que Minotor est seul à faire le vrai net.** Ce qui le distingue : tout le parcours de prop
  firm dans un outil (« remplace cinq outils »), les règles de 76 firmes déjà remplies, le bilan en plusieurs devises, une
  communauté classée sur des payouts certifiés, le design.
- **La structure proposée de l'accueil** : le haut (la promesse du vrai net, un seul bouton, le vrai bilan visible sans défiler, le
  dédale) → bande de confiance (76 firmes, 1 777 offres, tous les marchés) → le problème et un mini-calculateur du vrai net →
  « Remplace cinq outils » → tout Minotor en quatre chapitres → la saisie du soir (ou la synchro, une fois ouverte) → Où que tu en
  sois → Pourquoi Minotor → FAQ des objections → appel final. Pas encore validée par l'utilisateur.
