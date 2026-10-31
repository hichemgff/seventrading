---
paths:
  - "outils/onboarding/**"
  - "outils/tutoriel/**"
  - "outils/tests/onboarding.mjs"
  - "outils/tests/tutoriel.mjs"
---
# L'onboarding et la visite guidée

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### L'onboarding et la visite guidée (`outils/onboarding/`, `outils/tutoriel/`)

**L'onboarding** (`onboarding.js` et `onboarding.css`, préfixe `ob`, état `OB`) remplace l'ancien `#onb-overlay` :
`enterApp` → `startOnboarding()` → `obOuvrir()` pour un compte neuf (`data.onboarded` faux) ; un compte installé ne le
revoit jamais (`obOuvrir({force:true})` seulement pour un essai). Plein écran `#ob` (z-index 2300, `data-casse="non"`,
dialogue modal, l'app derrière `inert`, page figée `html.ob-actif`) ; sous le préchargeur il attend que celui-ci ait cédé
la place (`.attend`). Verre gris du site, marque comme partout (taureau, MINOTOR blanc, TRADING en or), or rare : seul
« Continuer » est en verre doré ; un choix s'éclaire en verre clair avec une coche verte, un interrupteur actif est vert plein.
**Le parcours** — une idée par écran, quatre chapitres en haut (barre de progression par chapitre, « Étape N sur M ») :
**Bienvenue** (le logo en verre, « Ton cockpit de trader de prop firms. », trois idées illustrées par les scènes de la visite,
« Commencer ») → **Toi** : *Comment on t'appelle ?* (pseudo vérifié comme dans Mon profil — 3 à 20 caractères sans accent —,
photo recadrée 256 / 96 px, prénom), *Comment tu trades ?* (expérience en quatre cartes à barres, style Scalping / Day trading /
Swing), *Ce que tu trades* (NQ, ES, YM, RTY, CL, GC avec leur micro, plateformes du comparateur avec logos, fuseau du relevé
Tradovate) → **Tes comptes** : *Où en es-tu ?* (seule étape exigée : « Je débute », « Je viens d'acheter », « J'ai déjà des
comptes » ; « Je débute » saute les deux suivantes), *Chez qui tu trades ?* (logos du comparateur, « dès $X », « Une autre »),
*Tes comptes* (une carte par firme choisie — elles suivent l'étape d'avant, `obSemer` : une firme cochée en revenant reçoit sa
carte, une firme décochée emporte sa carte encore vide, un compte rempli ou une carte retirée à la main ne bougent plus —, une
seule ouverte à la fois : phase Challenge / Financé / Live, formule et taille du
comparateur — `wcfReglages` remplit objectif, drawdown et son type, perte max, contrats, buffer, prix avec code —, « Ajuster »,
nombre de comptes identiques et « Les lier ensemble », achat en comptabilité ; en cours : date d'ouverture et « Déjà réalisé » ;
« Autre » = saisie à la main) → **Tes règles** (routine, session ou horaires à soi, clip size − / +, mental : les textes de
`DSC_BIBLIO`) → **Communauté** (public / privé, classement, « Comparer les séances », story) → **Récapitulatif** (« Modifier » /
« Compléter » par section, « Créer mon espace ») → **l'arrivée** (« Bienvenue à bord, pseudo. », comptes créés, règles,
achats, profil ; « Lancer la visite guidée » ou « Explorer par moi-même »). Sur grand écran, **l'aperçu** « Ton espace se
construit » suit chaque choix (`obApercu`). Tout se passe (« Plus tard » : l'étape n'est pas appliquée) sauf la situation ;
« Passer la configuration » (confirmation `jdConfirmer`) crée tout de suite ce qui est saisi. Clavier : Entrée continue (sur une
carte : la choisit, puis continue ; Espace bascule), Échap revient, ← → entre les étapes hors d'un champ, flèches dans un groupe
de choix ; ⌘K et les raccourcis attendent. Un redessin qui suit un clic attend sa fin (`obApresClic`). Un message d'erreur
(`.ob-msg`, « Compte n°2 : choisis sa formule. ») s'efface dès que ce qu'il nommait est réglé.
**Le brouillon** (`OB.s`, version `OB_V`) est gardé à chaque geste dans `localStorage` `jd-ob:<uid>` et dans
`users/{uid}.obBrouillon` (écriture muette) : on reprend à la même étape, choix intacts (« On reprend là où tu t'étais arrêté »,
« Recommencer »). **Les données écrites** (`obEcrire`, en partant des données déjà là — l'ancien `finishOnboarding` repartait
de zéro —, sur une copie posée d'un coup à la fin : une erreur en route ne laisse rien à moitié écrit) : `profil.prenom` / `photo` / `mini`,
`social.pseudo`, `social.tags` (style et contrats, s'ils sont vides), `social.prive` / `visible` / `cmp` / `story` ;
`setup = {instrument, clipSize, experience, styles, instruments, plateformes, firmes}`, `tvFuseau` ; les comptes (`ACC-NN-C` /
`-F`, forme de `createAccountFromWizard` : `cpf`, `rules`, `drawdown`, `ddType`, `dailyLoss`, `clipSize`, `buffer`, `live`, noms
par `assurerNoms`, « Déjà réalisé » = première séance « Reporté à la création du compte »), leurs achats dans
`accounting.expenses` (reliés par `lot`), les comptes identiques liés dans `data.liens` ; les règles dans `risk.regles` (comme
la Discipline les écrit : `{id, label, desc, accounts:[], jours:[]}`) et l'ancienne liste `data.rules` gardée d'accord ;
`hasChallenge`, `hasFunded`, `onboarded=true`, `onboardedAt` ; `mode` et `modes` d'après le style (`jdModesDeStyles` : Swing
seul → Swing, avec un style de la journée → les deux ; dit sous « Ton style » par `obModeNote` et à l'arrivée) et le mode
de chaque compte créé (`acc.mode` : `'swing'` pour qui ne fait que du swing, `'deux'` avec un style de la journée, rien sinon) ; le brouillon
effacé ; `socPublier()`. Règles passées : la Discipline garde ses règles de départ. Test : `onboarding.mjs`.

**La visite guidée** (`tutoriel.js` et `tutoriel.css`, préfixe `tu`, état `TU`) : `tuOuvrir()` — après l'onboarding
(« Lancer la visite guidée »), puis depuis **Mon profil → Préférences** (« Revoir la visite » / « Reprendre la visite »,
`profilVisiteHTML`), **la palette ⌘K** (« Visite guidée ») et **l'aide ?** (« Revoir la visite guidée », `v3.js`). Un projecteur :
`.tu-trou` (son ombre fait le voile, la découpe arrondie glisse d'une cible à l'autre, une grande cible n'en montre que le haut),
`.tu-lien` éclaire l'entrée du menu de la page montrée ; une bulle de verre (`.tu-bulle`, dialogue modal, focus gardé dedans,
l'app `inert`) avec une petite scène animée par étape (`tuIllu`, aussi utilisées par la bienvenue de l'onboarding), titre, texte,
progression, Précédent / Suivant, « Passer la visite ». Vingt et une étapes (`tuEtapes`) : bienvenue, le menu, Tableau de bord, Mes
comptes (puis une carte de compte, ou « Ajouter compte »), Ma journée (puis la Discipline), Ma progression (sa ligne « Empire » dit
« bientôt disponible » tant que l'Empire est fermé, 31 octobre 2026, note `empire` ; puis le calendrier),
Mon argent (puis la comptabilité), Prop firms (puis le comparateur), Communauté (l'entrée du menu, puis **le pupitre en direct** `#cm-seuil` de la vue ouverte : instruments sans montant et les quatre rubriques), la recherche ⌘K,
les notifications, le menu du compte, la bande défilante (ou ce qu'elle montrera), les raccourcis, la fin (« Ajouter mon premier
compte », « Poser l'équation du risque », « Ouvrir le comparateur », « Régler ma Discipline »). Elle ouvre la vue à montrer et
ramène à celle de départ (le menu replié le redevient). La vue montrée est posée tout de suite sous le voile (`tuPoser` termine
ses animations d'arrivée : sinon la cible, encore en train de glisser, serait cadrée trop haut, sous la bande défilante ;
`tuPosee` attend aussi celle qui ne démarre qu'après le défilement — l'apparition au défilement des cartes de comptes —, puis
`tuCadrer` recadre une cible qui finirait sous la bande) ; une
cible redessinée (un enregistrement) est reprise par le suivi ; sur un écran peu haut, la bulle d'une grande cible laisse son
illustration (`.compacte`) avant que le projecteur ne coupe la cible. Sur téléphone (< 760 px) le menu latéral s'ouvre pour les
étapes du menu et la bulle se pose en bas (sans son illustration si elle couperait la cible). Clavier : ← → (Entrée), Échap ; les raccourcis de l'app attendent. **`data.tutoriel`** =
`{v, etat ('en-cours' | 'interrompu' | 'plus-tard' | 'termine'), etape, vues, debut, maj, fin, n, rappel}` (écritures muettes) :
une visite interrompue reprend à son étape (« Reprendre · chapitre N/21 » ou « Recommencer ») ; une visite en pause ou remise à
plus tard se rappelle une fois, discrètement (`tuRappel`, appelé par `enterApp`). Test : `tutoriel.mjs`.
