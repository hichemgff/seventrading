---
paths:
  - "outils/apple/clair*"
  - "outils/tests/clair.mjs"
  - "outils/tests/clairswing.mjs"
  - "outils/tests/clairaudit.mjs"
  - "outils/tests/logoclair.mjs"
---
# Le mode clair

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

## Le mode clair (`outils/apple/clair.*`, choix de l'utilisateur, 18 octobre 2026)

« Le site en mode clair pour les gens qui ne sont pas fans du côté sombre, utilise la bibliothèque d'Apple » : tout le
nouveau design existe aussi **en clair, aux couleurs sémantiques du mode clair d'Apple** ; **le sombre reste l'apparence par
défaut et ne change pas d'un pixel** (le test le vérifie). L'ancien thème reste sombre.
- **Le réglage** : **Mon profil → Préférences → « Apparence »** (`jdApparenceHTML`, `#pf-apparence` : Sombre · Clair ·
  Automatique en sélecteur segmenté, `role=radiogroup`, ← → Début Fin ; Automatique suit l'appareil et le dit — « Comme ton
  appareil : en ce moment, clair » —, et suit son changement le soir venu, `JD_APP_MQ`), **la palette ⌘K** (« Passer en mode
  clair / sombre », groupe Aide) et **le menu du compte** (photo de la barre du haut : « Mode clair » / « Mode sombre », juste
  avant la déconnexion, `moiRemplir` enveloppé). `jdApparence('sombre' | 'clair' | 'auto')` : gardée sur l'appareil
  (`localStorage` `jd-apparence`) et sur le compte (`data.apparence`, écriture muette : un autre appareil la reprend à la
  connexion, `jdApparenceCompte`) ; posée **avant le premier dessin** par `clair-tete.js` (bloc `JD-CLAIR-TETE`, juste après la
  balise viewport : pas d'éclair sombre), sur `html.clair` ; `jdClair()` = la page est en clair maintenant (nouveau design
  seulement). Le passage se fait d'un coup (`html.jd-app-bascule` coupe les transitions des modules le temps d'une image),
  la barre du navigateur suit (`theme-color` `#F2F2F7` / `#070605`), l'événement `jd-apparence` le dit aux scripts.
- **Les couleurs : `clair.py` donne à chaque couleur des feuilles sa jumelle claire** (`light-dark(claire, sombre)` posée
  après la déclaration d'origine ; une valeur en `var()` et une propriété personnalisée l'ont dans un bloc `@supports
  (color:light-dark(#000,#fff))` juste après la règle) — ~9 300 déclarations, ~1 500 blocs. `light-dark()` choisit selon
  `color-scheme` : `dark` partout par défaut (`:root`), `light` sous `html.v2.clair` (`clair.css`). Le choix dépend du rôle de
  la propriété (`ROLE` : texte, fond, bord, trait, ombre ; une variable prend le rôle de ceux qui la lisent, sinon celui de
  son nom, `role_du_nom`) : un texte blanc → le libellé d'Apple `#1D1D1F`, un gris de texte → le libellé secondaire
  `rgba(60,60,67,…)` ; le noir de la page → `#F2F2F7` (fond groupé), une carte `#1C1C1E` / `#141416` → blanc, `#2C2C2E` →
  gris 5 `#E5E5EA`, `#3A3A3C` → gris 4 `#D1D1D6`, le pouce `#5C5C61` → blanc (`GRIS`) ; un voile blanc qui éclaircit le noir →
  un voile noir qui assombrit le blanc ; un creux noir (champ, piste) → le remplissage discret d'Apple ; **les couleurs
  système** (`SYS`) prennent leur version claire — marques `#34C759` / `#FF3B30` / `#FF9500`, **texte en variante
  accessible `#248A3D` / `#D70015` / `#C93400`** ; une couleur d'identité pâle (faite pour le noir) est assombrie en OKLCH
  jusqu'à 4,5:1 sur le blanc pour un texte, 3:1 pour un trait ; un texte posé sur un aplat de couleur ne bouge pas. **Une
  variable d'une couleur système que lisent surtout des textes** porte la variante accessible (plus sombre) : un fond, un trait,
  un bord ou une ombre qui la lit prend la marque (`__marque__`, `var_marques` : `background:light-dark(#34C759,var(--green))` —
  les barres « Pour toi » de Cycles sortaient en vert foncé à côté du rouge vif). **La cascade de la règle est gardée** : une
  jumelle posée dans le `@supports` est suivie de ce que la règle déclarait après elle sur les mêmes propriétés (`suite_supports`,
  `famille` : un raccourci et ses détails, `-webkit-` compris) — un `background` reposé après la règle effaçait sinon son
  `background-size`, son `background-clip:text` ou son `background-image`, **en sombre aussi** (le reflet `.jd-sheen`, le voile du
  verre de l'état vide des comptes, de la barre de la fiche et de l'Empire). **Les variables en triplets** lues par
  `rgb(var(--t))` reçoivent une jumelle `--t-clair`. `clair.py` est **idempotent** (il retire
  d'abord les jumelles du passage d'avant : **les sources n'écrivent jamais `light-dark(`**) et tourne **à la fin des deux
  injecteurs** (`outils/design/injecte.py`, `outils/comparateur/injecte.py`) ; seul : `python3 -I outils/apple/clair.py`
  (`--rapport` : les transformations les plus fréquentes).
- **`clair.css`** (écrit à la main, `<style id="jd-clair">` en tout dernier, que `clair.py` ne touche pas) : l'interrupteur
  (`color-scheme`), et ce qui **reste sombre** en clair (`--jd-cs:dark;color-scheme:dark` sur son conteneur) — le monde 3D
  (`#md`), les certificats (`#vc-ov`, des images à partager) et **la vitrine des certificats** (`.a2-ce` de l'accueil et du
  coffre-fort, hors la carte « + N dans la comptabilité » : chaque carte est le certificat lui-même — le noir, la lueur et le liseré
  verts, le record en or, le montant en blanc —, posée sur la plaque blanche avec une ombre douce, l'ombre chaude d'un objet doré
  pour le record, l'anneau de focus du clair ; le rail qui défile gagne en bas la place de cette ombre et la rend par sa marge, la
  page ne bouge pas ; capture de l'utilisateur, 19 octobre 2026 : en clair, le record était un dégradé d'or à moitié blanc au
  montant noir, les autres des cartes blanches), la porte du coffre (`.vt-cf2`), les moments plein écran qu'on
  regarde dans le noir (`#sf-story`, `#wow-cine`, `#mt-cine`) ; **la carte du Nasdaq 100 du Mode Trading**, au design de Minotor
  depuis le 29 octobre 2026, **suit la salle** (elle restait sombre au dessin de TradingView) : ses sept paliers sont ceux de la carte
  des séances en clair (`clair.css`, cases et légende ; le texte noir sur les trois plus pâles, blanc sur les autres — les jumelles
  l'auraient mis en noir partout), la case survolée cerclée de noir ; **le papier du bilan** (`.cpb-doc`, `#cpb-print`) garde ses
  couleurs de page blanche dans les deux apparences (`SANS` : ses règles n'ont pas de jumelle) ; les teintes de blocs du
  Mode Trading mêlées au noir plutôt qu'au blanc (`--mt-ct`, `--mt-ci`) ; les pastilles des jours du calendrier sur le gris 5 ;
  **les logos des prop firms et des plateformes gardent leur tuile sombre** (`#1C1C1E`, comme une icône d'app garde son fond :
  ils sont dessinés pour le noir, souvent en blanc, et disparaissaient sur la tuile devenue blanche — 116 emplacements) —
  `.jd-flogo`, `.cpf-logo`, `.cpf-plat`, `.cpt-lg`, `.v7-firme`, `.cy2-f-lg`, `.vt-cp-lg` qui portent une image, et
  `.obj-c-logo` ; une nouvelle tuile de logo s'ajoute à cette liste (`logoclair.mjs` la trouvera sinon).
  **Une retouche du clair va dans `clair.css`** (sous `html.v2.clair`), jamais en `light-dark()` dans un module.
- **La matière claire** (choix de l'utilisateur, 18 octobre 2026 : « c'est trop clair partout… on dirait que t'as juste fait une
  conversion du sombre », « la clair doit être au même niveau que la sombre ») : les jumelles donnent les couleurs, pas la matière.
  La fin de `clair.css` redéfinit en clair les jetons de la matière (`--lg-*`, `--ap-verre*`, `--ap-arete`, `--ap-plaque*`,
  `--ap-piste`, `--ov-*`, `--v-mesh`), chacun en `light-dark(clair, sombre)` (ce qui reste sombre les lit tels qu'en sombre) :
  - les plaques **blanches, un filet, une ombre douce en deux couches** (`--jd-ombre`, glissée dans `--lg-arete` : elle va d'elle-même
    à chaque plaque qui porte l'arête ; celles qui n'en avaient pas ont leur liste) ; la page `#EBEBF0` (un gris un peu plus soutenu que le fond groupé d'iOS : les
    plaques blanches s'en détachent), sous le Mode Trading aussi ;
  - la barre du haut et le menu en **verre blanc** (le menu flotte avec son ombre ; la loupe et le bouton du menu, masques posés par
    `apple.js`, prennent l'encre du clair) ; les boutons de verre blancs ; menus, fenêtres, alertes et palette en verre épais clair à
    vraie ombre ;
  - **les pouces blancs à l'ombre d'iOS** : sélecteurs segmentés, pastilles et onglets choisis, interrupteurs ;
  - **l'or de l'action principale plus dense** : la capsule teintée, un filet d'or, le texte d'or bruni `#5E4300` (jamais l'or plein) ;
  - les mots géants plus discrets ; **la médaille des comptes** au métal clair (le dégradé du ton vers le blanc, la piste d'une teinte
    pâle du ton, comme les anneaux d'Activité en clair) ;
  - **la porte du coffre** : un cadran noir entier posé comme un objet (sa bague des mois comprise, un peu de marge, un filet d'or, une
    ombre douce), plus la grande ombre noire autour ;
  - le taureau d'or un peu plus profond sur le blanc (barre, équation, Mode Trading), celui du net réel sur sa tuile sombre ;
  - l'écran d'accès (champs et onglets d'Apple en clair, nappes d'or à peine), l'onboarding et le bandeau de Mon profil sans lavis ;
  - les couleurs d'identité posées par script (les points et symboles des catégories du dictionnaire) : leur clarté plafonne,
    `oklch(from var(--c) min(l, .66) c h)` sous `@supports`.
  Les ombres passent par des `!important` à cinq identifiants (`#jdc`), plus forts que la règle qui les retire toutes (`v2.css`) et que
  les `#ap` d'`apple.css`. Le sombre ne change pas d'un pixel.
- **La deuxième passe** (même jour, après « c'est mieux » ; relevée vue par vue à 1 440 et 390 px, puis par un contrôle des cartes
  plus sombres que la page, des tuiles blanches sur blanc et des sélections invisibles) — **deux idiomes de sélection en clair** :
  - **sur une piste** (sélecteur segmenté), le pouce blanc **et l'ombre d'iOS** — y compris les pistes des modules (la feuille
    « Saisir ma séance », la fiche, Mes comptes, Comparer, les stratégies, les niveaux de l'équation, la compta, le bilan, le Swing,
    le sommaire des Statistiques, la bascule Scalping · Swing) ;
  - **hors d'une piste** (une tuile, une pastille, une date : `#5C5C61` devenait blanc sur du blanc), **le libellé d'Apple en plein
    et le texte en blanc**, comme la date choisie du Calendrier d'iOS — le jour d'une séance (`.sj-j`), l'actif et les comptes d'une
    position (`.swf-ti`, `.swf-c`), ta forme et les repères du stress test du Swing (`.sw-fo`, `.sw-pr`), le départ d'une stratégie
    (`.eq-cr-d`), la branche de l'avis (`.eq-avv-br i`), le jour de Comparer (`.cc-j.on`), aujourd'hui dans le calendrier
    (`.kal-j.auj .kal-j-n`) et dans les cinq semaines de la Discipline (`.dsc-mj.auj b`), et dans la Communauté (19 octobre
    2026) « Dans » et les pièces jointes du compositeur (`.cm-compo-dans`, `.cm-chip`), les jours d'une séance (`.cm-jours`),
    ton style (`.cm-e-tags`), les comptes d'un graphique (`.cm-pk-cpts`), les façons de trouver un trader (`.cm-xp-mb`) et les
    filtres d'À explorer (`.cm-xp-ch`) — leur pouce blanc disparaissait sur la carte blanche du compositeur ;
  - **une carte posée sur la page est blanche** et porte l'ombre des plaques (le voile clair du sombre devenait un voile gris plus
    sombre que la page) : le conseil des Statistiques (`#st2-faire .st2-ct`), le mur vide d'un profil, les intentions du
    comparateur, et dans les pages pleines de l'équation ce que Minotor voit (`.eq-lu`), les cartes à choisir (`.eq-fq.ch .eq-fq-b`,
    `.eq-chp .eq-s3` — la choisie cerclée du libellé) et les comptes de la fiche d'un voyant (`.eq-cp`) ; **une tuile dans une plaque
    blanche** prend le gris du fond groupé `#F2F2F7` (la mosaïque d'Explorer) ;
  - le sommaire de la fiche : **la lentille grise** d'iOS (`.cpd-nav-pil`) ; les capsules de verre de l'équation et du Mode Trading
    (« Ta stratégie », « Choisir · 36/36 ») : le bouton blanc et sa petite ombre ; **les curseurs** (la part réinvestie, le stress
    test) : le bouton blanc d'iOS ; **les champs** sans le dégradé du creux (il faisait une bande grise en haut) ; **le score de
    l'équation** (`.eq-sa`, dessiné avec les couleurs du sombre dans ses attributs) : une piste pâle du ton du feu et l'arc des couleurs
    claires ; le mot d'or du titre du comparateur plus profond ; la période affichée des Objectifs et le jour des Statistiques en gris
    visible.
- **Ce qui se dessine en script** : `jdClairCouleur(c, rôle)` (`clair.js`, même lecture que `clair.py` : 'texte', 'trait',
  'bord', 'fond', 'plaque') ; **les graphiques Lightweight Charts** passent par lui d'eux-mêmes (`window.LightweightCharts`
  habillé à son chargement, `jdLcHabiller` : options, séries, données colorées, lignes de prix, marqueurs `setMarkers`) et **se repeignent quand
  l'apparence change** (`jdLcRepeindre`) ; leur fond reste transparent. **Une couleur écrite dans un attribut `style` (le HTML
  d'un module) ou dans un canvas n'a pas de jumelle** : passer par une classe ou une variable de feuille, ou par
  `jdClairCouleur`.
- **Les nouveautés venues de main** (fusion du 19 octobre 2026 : le mode Swing de chaque section, le débrief, la story, le
  direct, les séances vérifiées, l'horloge et la voix du Mode Trading…) prennent leurs jumelles d'elles-mêmes ; la vidéo de la
  story est dessinée en noir dans son canvas (une image à partager, comme un certificat), sa feuille suit l'apparence ;
  `clairswing.mjs` passe aussi les sections Swing de main. En sombre, la fusion a été comparée à `main` au pixel près, vue par
  vue et dans les deux modes, animations arrêtées : identique, à quelques niveaux de tramage près dans les dégradés (invisibles).
  En clair, `cmdirect.mjs` lit le rouge des badges du clair (`#FF3B30`) : il passe dans les deux apparences.
- Tests : `clair.mjs` (le sombre identique par défaut, le réglage à la souris et au clavier, Automatique qui suit l'appareil,
  le choix d'avant le premier dessin, le compte qui le garde ; **en clair, chaque vue lisible** — chaque texte visible face au
  fond qu'on voit derrière lui, aucun bloc resté noir —, ce qui reste sombre (la vitrine des certificats comprise : sa matière, le
  record, l'ombre, la page qui ne bouge pas, la carte « + N » qui suit l'apparence), le papier du bilan identique, les graphiques, la
  palette, le menu du compte, l'ancien thème, le téléphone) et `logoclair.mjs` (chaque logo de prop firm ou de plateforme, dans
  21 vues et les deux apparences, se voit au moins aux trois quarts de ce qu'il montre sur sa tuile sombre) et `clairswing.mjs`
  (le mode Swing et les pages venues avec lui). Un contrôle inactif (`[disabled]`, `.futur` : un jour à venir) est hors du
  contrôle des contrastes, comme le veut le WCAG. **`JD_CLAIR=1`**
  fait tourner n'importe quel test en clair
  (`base.mjs` pose `jd-apparence` avant le chargement) : `JD_CLAIR=1 node comptes.mjs`.

## Piège : un commentaire juste avant une règle @ (relevé le 7 novembre 2026)

`regles()` de `clair.py` reconnaît un groupe (`@media`, `@container`, `@keyframes`, `@supports`, `@layer`…) à son prélude qui commence
par `@` ; **un commentaire posé juste avant** (entre l'accolade d'avant et le `@`) fait partie du prélude : le groupe entier est lu
comme une seule règle, ses règles comme des déclarations coupées aux `;`, et une jumelle claire s'y colle de travers — du texte
recopié en double, une déclaration posée sur le mauvais sélecteur, **dans le sombre aussi**. Exemple : « Voir les N commentaires » de
la Communauté portait la capsule grise de `.cm-ajout .cm-re-x::before` (`fil.css` ; corrigé en rentrant le commentaire dans le groupe,
de même `replays.css`). Le 7 novembre 2026, **184 groupes du site** ont encore ce motif (la plupart sans couleur, donc sans dégât) ;
corriger `regles()` (retirer les commentaires du prélude avant de chercher le `@`) changerait le clair de tous ces groupes : à décider
avec l'utilisateur, une passe à part avec `clair.mjs` et `clairaudit.mjs`. D'ici là : **un commentaire se met dans le groupe**, jamais
juste avant.
