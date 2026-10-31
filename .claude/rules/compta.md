---
paths:
  - "outils/compta/**"
  - "outils/ocr/**"
  - "ocr/**"
  - "outils/tests/factices/**"
  - "outils/tests/compta.mjs"
  - "outils/tests/cpaj.mjs"
  - "outils/tests/cpaocr.mjs"
  - "outils/tests/cpahisto.mjs"
  - "outils/tests/cpapay.mjs"
  - "outils/tests/cpstatut.mjs"
  - "outils/tests/bilan.mjs"
---
# La comptabilité, le centre d'ajout, la lecture des captures, le bilan

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### La comptabilité (`outils/compta/compta.js` et `compta.css`)

Les vues `compta-global` et `compta-mensuel` n'ont plus qu'un hôte (`#cp-g`, `#cp-m`) dessiné par `cptaVue(kind)` (appelé par
`renderGlobal` / `renderMonthly`). **Réorganisée deux fois le 16 octobre 2026** : après le retour d'un client rapporté par
l'utilisateur (il ne comprenait pas comment rentrer ses dépenses d'avant ; « enlève la section mois par mois… mettre une vue dans
la comptabilité pour ça »), puis sur la planche « La comptabilité, réorganisée » (choix de l'utilisateur : « A, J1 et le bilan »,
« vasy je valide tes choix »). **Une seule page « Comptabilité »** (le menu n'a plus « Mois par mois » ; `switchView` allume
« Comptabilité » pour les deux vues, `navVue` ; la palette et l'aide disent « Comptabilité, mois par mois ») ; sous le titre,
**la barre** `.cp-barre` : **la vue** en sélecteur segmenté d'Apple (`.cp-vue`, `role=radiogroup` : **Vue d'ensemble · Mois par
mois · Journal**, `cpVue('g' | 'm' | 'j')`, ← → / Début / Fin et le focus qui suit, `cpVueTouche` ; au téléphone « Mois », sans
icônes : les trois tiennent sur une ligne) puis la période (Tout / 12 mois / années, et le mois venu de « Mois par mois ») ou le
mois (‹ « Octobre 2026 » `.cp-mois-l` › et « Ce mois-ci »). La vue d'ensemble et le journal partagent `#cp-g` (`CP.vue` = `g` |
`j`) : le menu et la palette ouvrent toujours la vue d'ensemble (`window.cpEntree`), un choix de la barre garde le journal
(`CP._garder`). En-tête : Bilan, Importer, + Dépense, + Payout (capsule teintée d'or).
- **La vue d'ensemble** (A), dans cet ordre : **« Ajoute tes dépenses passées »** (`cpPasseHTML`, avant le bilan) : la zone de
  dépôt « Dépose une capture de ton historique de commandes » (`label.cp-depot`, `cpPasseFichiers` → le centre d'ajout sur
  Factures, chaque achat devient une ligne), puis trois tuiles — « Depuis tes comptes Minotor » (le nombre de comptes sans ligne
  d'achat, `cpaComptesSansAchat`), « Colle un tableau », « Une par une » ; entier sur une comptabilité vide (avec « comment
  faire » en trois temps), en plus court tant que des comptes n'ont pas leur ligne d'achat ou qu'il y a moins de cinq dépenses,
  × le range (`cpPasseMasquer`, `CP.passeN` gardé dans `jd-cpta` : il revient quand un compte de plus manque) ; **le pupitre**
  (le bilan net et ses cinq instruments) ; puis **côte à côte** (`.cp-duo`, requête de conteneur `cpg`) **Par prop firm**
  (`.cp-duo-f`, une carte par firme : net, balance, ×ROI ; quatre puis « Voir les N autres » `cpFirmesTout` ; un clic ouvre **le
  journal de la firme**, `cpFirme` ; **une firme, un nom** depuis le 31 octobre 2026 : « Lucid » et « Lucid Trading » ne font qu'une
  carte, « Lucid Trading », rangées par la firme canonique `cpFirmeCle` / `cpFirmeNom` — voir « Une prop firm, un nom » dans
  `propfirms-cycles.md`) et **Dernières opérations** (`.cp-duo-o`, `cpOpsHTML` : les six plus récentes, dépenses et
  payouts mêlés, en lignes du journal — une dépense « −$149.00 » —, « et N autres opérations sur cette période », « Tout le
  journal » ; un clic ouvre la feuille par-dessus la page) ; enfin le graphique (« Mois après mois » ; « Jour par jour » pour un
  mois). Au téléphone, les opérations passent avant les firmes, qui défilent en largeur (toutes).
- **Mois par mois** : le rail des mois (une colonne par mois, payouts en haut, dépenses en bas, clic = mois), le pupitre du mois
  (et l'écart avec le mois d'avant), ses prop firms et **« Ce mois-ci »** (huit opérations ; « Tout le mois dans le journal » →
  `cpJournalMois`), le graphique jour par jour (`renderMonthChart(exp, pay, mois, hôte)` d'`index.html`, aussi pour un mois choisi
  dans la vue d'ensemble).
- **Le journal** (J1, façon Wallet : les transactions de l'Apple Card ; `cpJournalPageHTML`, `cpJournal('g')`) : la barre
  (Dépenses / Payouts en sélecteur segmenté avec leur nombre `cpOnglet`, la recherche `cpChercher` qui garde la main — firme,
  compte et son nom, note, date, montant —, « Toutes les firmes » qui ouvre la liste des firmes de la période `cpjFirmeMenu` —
  logos, nombre de lignes ; flèches, Entrée, Échap — et la croix du filtre, CSV `cpCsv`), le sommaire (« 68 dépenses ·
  $9,882.00 · toutes périodes »), puis **une ligne par opération** (`cpjLigneHTML`, un `button.cpj-r` : le logo de la firme, ce
  que c'est — le libellé, ou « Payout · compte » —, dessous le compte et la date, le statut en pastille, le montant à droite — un
  payout en vert, le demandé dessous —, un chevron), **rangées par mois avec leur total** (`.cpj-mb` : « Août 2026 · 3 dépenses ·
  $397.00 »), 25 puis « Afficher 25 de plus » / « Tout afficher » (`cpPlus`). **Un lot** (les achats d'un même lot, ou
  identiques et côte à côte : `cpGroupeCle` → `cpjUnites`, clé `cpLotCle`, `CP_LOTS`) tient en une ligne « ×N » (« 5 comptes ·
  22 sept. », « $149.00 chacun », ses issues en pastilles `cpjPointsHTML`). **Plus aucun champ encadré** : un clic ouvre **la
  feuille « Modifier »** — sur un grand écran dans la colonne de droite du journal (`#cpj-cote`, collée sous la barre, sa hauteur
  suit l'écran `cpjHauteur` ; la ligne choisie s'éclaire, `cpjMarquer` ; sans ligne choisie : « Choisis une opération »),
  ailleurs par-dessus la page (`#cpj-ov`, `role=dialog`, Tab gardé dedans ; au téléphone, une feuille qui monte du bas) ; elle
  passe de l'une à l'autre quand l'écran change de taille. Vide, le journal dit quoi faire (`.cp-j-vide` : « Aucune dépense sur
  cette période », « + Dépense » et « Importer une capture » ; « Aucun payout… » ; une recherche sans résultat : « Effacer la
  recherche » `cpEffacerQ`, « Retirer le filtre »).
- **La feuille** (`cpjOuvrir(t, id)`, `t` = `exp` | `pay` | `lot` ; état `CPJ`) : en tête le logo, le titre, « Dépense du 5 août
  2026 » et × ; des groupes des Réglages d'iOS (`cpjLi` : tuile grise, libellé, champ à droite ; `cpjIn`) — une dépense : Date,
  Prop firm (son logo suit la saisie), Compte, Prix, Libellé, puis **Statut** (`cpjStatutLi` : lu sur le compte — un clic ouvre
  sa fiche, `cpjFiche` —, ou choisi à la main dans le menu de l'issue `cpStatutMenu`, qui propose aussi de relier la ligne à un
  compte suivi, `cpRelier`) et « Fait partie d'un lot de N achats » ; un payout : Date, Prop firm, Compte (« Payout groupé · … »),
  Reçu, Demandé (l'estimation du profit split en indice, « auto »), Profit split, Frais (demandé − reçu, qui suit la saisie,
  `cpjFrais`), Commentaire ; un lot : le prix de chaque achat, le total, ses N dépenses (chacune ouvre sa feuille, ‹ revient au
  lot, `cpjRetour`), « Supprimer le lot ». **On règle une copie** (`CPJ.d`, champs `CPJ_CH`) ; « Enregistrer » (allumé dès qu'un
  champ change ; ⌘ / Ctrl + Entrée) applique tout d'un coup par **`rowAppliquer(kind, id, champ, valeur)`** d'`index.html` (ce
  que faisait `editRow`, conséquences comprises : le demandé estimé, le reçu saisi, le compte financé qui gagne ou perd le
  payout…), puis `persist()` et `afterRowChange()` ; fermer avec des changements (×, Échap, un clic à côté, une autre ligne) →
  `jdConfirmer` (« Abandonner les changements ? ») ; « Supprimer » → `jdConfirmer` puis `delRow` ; le statut agit tout de suite,
  comme avant. Une synchro ou un enregistrement redessine la feuille ouverte sans perdre ce qui est tapé (`cpjMaj`) ; passer à une
  autre vue range la feuille de la colonne (ses changements l'attendent au retour du journal), elle ne ressurgit jamais par-dessus
  la page. **Jamais d'identifiant de compte à l'écran** : une ligne qui garde l'identifiant d'un compte suivi (« APE-18-C », d'un
  ancien import) montre son nom (`cpjCompte`, aussi dans le CSV et dans le champ Compte de la feuille : laissé tel quel, la ligne
  ne change pas ; une saisie écrit ce qui est tapé).
**Bilan net** (net, « pour 1 $ investi », barres encaissé / dépensé, état de rentabilité, petite courbe du net cumulé), cinq
instruments (payouts reçus, dépenses, pour 1 $ investi, **réussite** lue sur les comptes eux-mêmes quand la ligne d'achat les
nomme — validé, cramé, en cours, financé payé — sinon sur le statut choisi, part des firmes = demandé − reçu), le graphique
`renderMoneyChart`. Le CSV (`cpCsv`, « ; ») : ce que montre le journal (onglet, période, firme, recherche). Une dépense
« Activation… » n'est pas un compte acheté (`cpAchat`). État dans `CP` (période et onglets gardés dans `localStorage` `jd-cpta` ;
la vue, non). Les chiffres montent à l'arrivée (`window.cpEntree` posé par `switchView`). Injecté par `python3
outils/comparateur/injecte.py`. Tests : `compta.mjs` (1440 900, 390 844, 360 740), `cpstatut.mjs`, `payreg.mjs`, `paygrp.mjs`,
`cpapay.mjs`, `cpaj.mjs`.
**Au style d'Apple** (choix de l'utilisateur, 13 octobre 2026 : « le vert n'est pas une couleur d'accent ! le vert doit être représenté que pour du gain ou positif ») : le bilan et les tuiles ne font qu'**un pupitre** `.cp-salle` (`.cp-hero`, ton `pos` / `neg` / `nul` / `vide`) dans **le verre sombre du site** (`--lg-*`) — plus de point « en direct », de sol, de halo ni de faisceau ; seul **le mot géant** reste (« Bilan », l'année, « 12 mois » ou le mois, `.cp-s-mot`, le seul de la page). À gauche le net en grand (`.cp-net`, qui compte : vert en gain, rouge en perte, orange à l'équilibre), l'écart avec le mois d'avant en capsule grise (`.cp-cmp`, texte vert / rouge), « pour 1 $ investi », Encaissé / Dépensé en **pistes d'Apple** (`cpPiste` → `apProg` : capsule opaque #2C2C2E, part pleine), l'état de rentabilité en capsule grise (`.cp-etat` : seul son texte est vert, rouge ou orange) ; à droite **la courbe du net cumulé** façon Bourse (`cpSeries` → `cpCourbeHTML` : trait plein vert / rouge selon le net, ligne de zéro en filet plein, ni aire ni point au bout — les points ne servent qu'au viseur gris `.cp-c-x` et à la bulle `.cp-c-tip`) et **le code-barres** (`cpCodeHTML` : barres pleines, payouts au-dessus de zéro, dépenses en dessous ; survol = le point de la courbe ; clic en vue globale = ce mois dans « Mois par mois »). Cinq instruments sans cadre (`data-carre`), icônes en tuiles grises au symbole blanc : payouts reçus et dépenses (12 dernières colonnes en mini-barres pleines `.cp-mb`, **chacune à sa propre échelle**, un mois vide en petit trait gris), **pour 1 $ investi** (piste : la part de tes frais que les payouts couvrent, pleine une fois rentabilisé), **réussite** (`cpAnneau` → l'anneau d'Activité `apAnneau` en deux parts : évaluations validées en vert, cramées en rouge, le taux en blanc au centre), part des firmes (piste du reçu sur le demandé). **Par prop firm** (`.cp-f`) : carte de verre **sans liseré, lueur, rang en filigrane ni inclinaison** — logo, comptes · payouts, ×ROI et % validés / payés en pastilles grises, net en grand vert / rouge qui compte, **balance** `.cp-f-bal` en barres pleines (dépensé en rouge vers la gauche, reçu en vert vers la droite, depuis un axe central). Rail des mois de « Mois par mois » : barres pleines, mois choisi au pouce gris, le mois en cours marqué d'un petit point gris. Graphique `renderMoneyChart` : réticule gris, sans halo. **Le journal** : la liste groupée d'iOS (`.cpj-g` : lignes de 62 px séparées d'un filet, le logo tel quel) ; onglets en sélecteur segmenté, recherche en capsule au symbole loupe ; le statut d'une ligne en capsule grise au symbole façon SF Symbols (`.cpj-st`, `CP_SF`, `cpEtatIco` : horloge, coche, flamme, dollar ; le lien au compte en blanc) — seul le texte dit l'issue : vert pour Validé et Payé ×N, rouge pour Cramé, gris pour En cours et À préciser ; le montant d'un payout en vert, d'une dépense en blanc ; le menu du statut et celui des firmes en verre, coche blanche ; **la feuille** : le verre épais d'Apple, « Enregistrer » en capsule teintée d'or (la seule action principale), « Supprimer » en capsule teintée de rouge (exemptée dans `apple.mjs`, comme les autres boutons qui détruisent). `cpLier` ne relie plus que la courbe et les barres (plus de halo qui suit la souris ni de carte qui s'incline). **Animations** (`cpAnimer`, à l'arrivée, au changement de période ou de mois — pas quand on filtre une firme ou qu'on cherche) : mot qui se resserre, courbe qui se trace, barres et pistes qui poussent, anneau qui se dessine, chiffres qui comptent, instruments, firmes et lignes du journal en cascade ; changer de mois tourne la page (`cp-glisse-d/g`). Rien en mouvement réduit.
**Le centre d'ajout** (`outils/compta/ajout.js` et `ajout.css`, `cpaOuvrir(onglet, kind, mode)`) :
boutons « Importer », « + Dépense » et « + Payout » de l'en-tête. Deux modes (`CPA.mode`, bascule Dépenses / Payouts dans l'en-tête de la
fenêtre). Au style d'Apple (choix de l'utilisateur, 13 octobre 2026) : la bascule Dépenses / Payouts (`.cpa-mode`), les onglets et les choix (`.cpa-seg`) sont des sélecteurs segmentés d'Apple (piste grise, pouce #5C5C61 — ni rouge ni vert) ; firmes en tuiles à logo (anneau gris quand elle est choisie), comptes, groupes, types et quantités en pastilles grises (pouce gris une fois cochées), coche et lien en symboles blancs (`jdSF`) ; récapitulatif du bas (`.cpa-recap`) en verre flouté de barre d'outils ; un montant n'est vert (payout) ou rouge (dépense) que s'il n'est pas nul ; l'orange pour ce qui manque (`.cpa-manque`, fichier illisible) ; zone de dépôt en pointillés neutres, lignes du lot sur remplissage gris, le « + » d'une ligne en bouton de verre (`.cpa-rond`), le message de fin en capsule de verre ; « Chaque mois » au symbole `arrow_2_circlepath` (clé `cycle` de `CPA_ICO` : `rep` est traduit en « divide » par `apple-icones.js`). L'or ne reste qu'à « Enregistrer » (`.cp-btn.cp-or`). **Payouts** : saisie rapide (logos, comptes financés/Live de la firme en
pastilles — `cpaComptesFinances` —, date, **demandé** ou **reçu** : l'autre se calcule avec
`splitDefaut` ; la ligne garde le demandé saisi et sort du compte par
`cptaLigneVersCompte`), reçus & certificats, tableau collé ; pas d'onglet « Depuis mes
comptes ». **Plusieurs comptes** : les pastilles se cochent (`CPA.p.comptes`, noms),
un groupe linké se coche d'un clic (`cpaGroupes`, `cpaPGroupe` → « Montant global du
groupe » par défaut) ; « Même montant pour chaque compte » ou « Montant global »
réparti à parts égales (`CPA.p.rep`, `cpaPParts`) ; une ligne de lot par compte.
**Profit split** saisissable (`CPA.p.split`, sinon `cpaSplit` du comparateur, compte
par compte) : avec un reçu seul, il suit la ligne (`row.split`).
**Payout groupé** (choix de l'utilisateur) : plusieurs comptes cochés = **un seul** payout au lot
et **une seule ligne** en comptabilité (« Payout groupé · nom du groupe », sinon « N comptes » ;
`row.comptes` = noms, `row.groupe` = id du groupe linké). Chaque compte en reçoit sa part
(`cptaGroupeVersComptes` : reçu partagé à parts égales `cptaPart`, demandé de chacun selon son
profit split, ou le demandé saisi partagé ; retraits `groupe:true`, liés par `cpta`, tous
recréés à chaque modification ; `cptaLiensDe` = tous les liens d'une ligne). Le journal le dit
(« N comptes » sous le titre, « Payout groupé · … » dans la feuille) ; changer le compte de la ligne la rend simple ;
la supprimer retire toutes les parts ; sur la fiche, une part s'affiche « Payout groupé » et ne
se retire pas seule (fenêtre qui renvoie au registre). Test : `paygrp.mjs`. **Plus de cases « Validé / Payout »** : un **statut** (`cpjEtat` ; `cpStatutHTML` dans l'ancien thème) — pastille lue
sur le compte que la ligne nomme (`cpIssue` : En cours, Validé, Cramé, **Payé ×N** avec le
nombre et le total des payouts du financé ; lien vers la fiche), ou choisie à la main pour un
ancien compte non suivi (`cpStatutMenu`, champ `statut`, validated/paidOut gardés d'accord),
« À préciser » sinon (hors du taux de réussite) ; le menu propose aussi de **relier** la ligne
à un compte suivi de la même firme sans ligne d'achat (`cpRelier`). Test : `cpstatut.mjs`.
Le commentaire d'une dépense titre sa ligne du journal (son libellé) et son lot ; il reste dans la recherche.
Test : `cpapay.mjs`. Tout arrive dans un **lot** (`CPA.lot`, à droite) qu'on relit, corrige
(crayon), puis « Enregistrer » ; un doublon probable (même jour, montant, firme, ou n°
de facture) arrive décoché. Quatre onglets : **Saisie rapide** (logos du comparateur,
formule, taille avec prix à code, type, quantité ×N, « Chaque mois » jusqu'à un mois),
**Factures & reçus** (PDF par pdf.js 3.11.174 de cdnjs ; photos, captures et PDF scannés lus par PaddleOCR dans un
worker, Tesseract.js en secours — voir « La lecture des captures » plus bas ; `.txt`/`.eml` ; texte d'un mail
collé — `cpaAnalyser` trouve firme, total, date, taille, quantité, type, n° ; en € →
converti au taux (`cpaTaux` → `jdTaux`) ; tout reste dans le navigateur ; les factures vont au
coffre-fort avec `doc:'facture'`, hors « Montant justifié » ; **un historique donne une ligne par achat** (retour d'un
client, 16 octobre 2026 : « sur le screen, ça ne capte qu'un compte alors qu'il y en avait une dizaine » — l'analyse ne
gardait qu'un achat par fichier, et parfois un faux montant : l'année de « Oct 6, 2026 $129.00 », un n° de commande, le salaire
d'un relevé) : `cpaAnalyserTout` → `cpaHistorique` lit chaque ligne qui a sa date et son montant (ou deux lignes voisines, les
cartes d'une appli de téléphone, au même décalage pour toutes) ; une ligne échouée, refusée, annulée ou remboursée est écartée
et dite (`CPA_PAS_PAYE`) ; un relevé de banque (plusieurs firmes, ou des débits et des crédits) ne garde que les lignes d'une
prop firm, ses débits pour des dépenses, ses crédits pour des payouts ; une facture seule (dates et montants sur des lignes
différentes) reste une facture. Les montants (`cpaMontantsSignes`, signés) : le $ après un nombre ne vaut que s'il n'ouvre pas
le montant suivant, une taille de compte n'est pas un prix. Les lignes lues dans une image sont remises à leur hauteur (`cpaOcrLignes`,
`cpaRangees` : une table lue en colonnes redevient une ligne par achat) ; un PDF de même (`cpaPdfLignes`, 12 pages). Dans le lot (`cpaPousserTout`), les
lignes d'un fichier gardent l'ordre de la capture (« · 3/8 »), ne sont jamais « déjà dans le lot » entre elles (`lect`), le
fichier ne rejoint le coffre-fort qu'une fois ; la liste des fichiers lus dit « 8 achats lus · $1,185 · 2 écartées (1 échoué, 1
remboursé) », et quand la firme ne se lit pas (son logo) demande « Ces 3 lignes viennent de quelle prop firm ? » avec les logos
(`cpaFirmeLecture` : un clic pour toutes) ; réimportée, une capture arrive décochée (« déjà enregistrée »). Test : `cpahisto.mjs`
(captures fabriquées par `node factices/fabrique.mjs` : historique sombre, factures claires, relevé de banque, téléphone)) ;
une page copiée telle quelle, chaque champ sur sa ligne (un tableau fait de blocs, une carte d'appli), se lit aussi fiche par
fiche (étape 3 de `cpaHistorique` : une fiche commence à une date seule, ou au n° de commande juste avant, et prend son
premier montant qui n'est pas un total), **Coller un tableau** (`cpaTableau` : Excel, Sheets, Notion, CSV, Markdown ; chaque
en-tête à une seule clé, la première qui va — `CPA_TAB_COLS` : « Date paid » est une date, « Nombre » une quantité,
« Sous-total » ou « TVA » jamais le prix —, sinon le contenu ; la colonne **Statut** écarte ce qui n'a pas été payé, la colonne
**Produit** donne le libellé, la taille et le type, un **n° de commande** va au commentaire ; un montant en euros au taux de
Minotor `cpaTaux`, un débit en positif ; l'ordre jour / mois lu dans la colonne (un « 13 » en second = mois / jour) ou la
langue des en-têtes ; la prop firm qui manque se lit dans la ligne, sinon se choisit d'un clic pour toutes, dans l'onglet
même (`cpaLusHTML`, les lectures marquées `tab`) ; un texte sans colonnes — moins de trois cellules par virgule, des lignes
inégales — n'est pas un tableau : il passe par la lecture d'un historique, `{texte:true}`) et
**Depuis mes comptes** (`cpaComptesSansAchat` : comptes sans ligne d'achat, au prix du
comparateur ; aussi la tuile « Depuis tes comptes Minotor » du panneau des dépenses passées). Un achat ×N donne N lignes
reliées par `lot` ; le journal montre un lot (ou des achats identiques : `cpGroupeCle`)
en une ligne « ×N », dont la feuille règle le prix commun, ouvre chaque achat et supprime le lot. Glisser des fichiers sur la page ouvre l'onglet
Factures. Test : `cpaj.mjs` (factures factices dans `outils/tests/factices/`, CDN
servis par curl ; et 390 844).

**La lecture des captures** (demande de l'utilisateur, 19 octobre 2026 : « la lecture de capture d'écran ne fonctionne
toujours pas… c'est pas professionnel de proposer un outil qui ne fonctionne pas ») : sur 22 vraies formes de captures, l'ancienne
lecture (Tesseract.js et la lecture d'avant) se trompait surtout dans la lecture du texte reconnu, et Tesseract sur les images
abîmées (photo d'un écran, capture minuscule, JPEG de WhatsApp). Refaite des deux côtés :
- **Le moteur : PaddleOCR** (PaddleOCR.js 0.4.2, Apache-2.0 ; le meilleur des moteurs libres essayés sur le banc) dans un worker de
  module, `ocr/1/lecteur.mjs`, servi par Vercel avec ses fichiers : `ort-wasm-simd-threaded.wasm` (ONNX Runtime Web 1.30.0, en
  WebAssembly seul), les modèles `PP-OCRv6_tiny_det.tar` (les lignes) et `latin_PP-OCRv5_mobile_rec.tar` (le texte), `manifeste.json`
  (la barre de préparation) et `LICENCE.txt`. ~34 Mo la première fois, puis gardés dans le cache du navigateur (Cache API
  `minotor-ocr-1`, et `vercel.json` les sert en cache pour de bon, le `.mjs` en `text/javascript`) ; tout reste dans le
  navigateur. **Fabriqué par** `cd outils/ocr && npm install && node fabrique.mjs` (`lecteur.mjs` et `cadre.mjs` d'ici — le
  cadre donne à OpenCV.js, dans le worker, un `document` et des canevas `OffscreenCanvas` —, esbuild, les modèles téléchargés chez
  PaddlePaddle et vérifiés par leur SHA-256, cache dans `outils/ocr/.cache/`, hors git). Changer un fichier = une nouvelle
  version (`VERSION` de `fabrique.mjs` et `CPA_OCR_DIR` d'`ajout.js`) ; le worker efface les caches des versions d'avant.
- `cpaOcr` : PaddleOCR quand le navigateur le peut (`cpaPaddlePossible` : Worker, OffscreenCanvas, createImageBitmap, WebAssembly
  SIMD ; `cpaPaddleLire`, protocole `lire` → `etat` / `fini` / `erreur`), la préparation dite en % (« Préparation du lecteur ·
  42 % ») ; sinon, ou si le worker échoue ou se tait 120 s (`cpaPaddleArret`, `CPA.pwKo`), Tesseract.js 5.1.1 de jsdelivr
  (`cpaOcrTesseract`, image préparée par `cpaOcrPrep`). Une photo HEIC que le navigateur n'ouvre pas le dit (`cpaBitmap` :
  « exporte-la en JPEG ou fais une capture d'écran »). Une capture très haute (défilée sur un téléphone, plus de 2,4 fois sa
  largeur) est lue par tranches qui se chevauchent (`cpaPaddleImage` : une ligne coupée au bord d'une tranche et les doublons
  écartés).
- **La lecture** (`cpaHistorique`, `cpaDates`, `cpaMontantsSignes`), ce qu'elle sait de plus : les dates sans année (« 3 oct. »,
  « Oct 3 ») et relatives (« Aujourd'hui », « Hier », « il y a 2 jours », même un peu mal reconnues, `cpaRelatif`), les jours en
  en-tête au-dessus de leurs lignes (« Lundi 13 octobre », `cpaJourSemaine`) ; les montants sans symbole quand la capture n'en
  montre aucun (en euros si elle dit €) ; les colonnes Débit / Crédit d'un relevé (le signe d'un montant par sa colonne,
  `CPA_COL_DEB` / `CPA_COL_CRE` de `cpaRangees`) et sa colonne de solde, laissée de côté ; deux devises sur une ligne (le dollar
  gardé, l'autre en note « payé … ») ; les cartes côte à côte ; un bloc « Total » quand c'est son seul montant ; le statut écrit
  sous la ligne (« Remboursé ») ; le jour et le mois séparés de PayPal ; un montant seul sur sa ligne rattaché au nom au-dessus.
- **Les applis de banque** (retour de l'utilisateur, même jour, capture à l'appui : une image WhatsApp lue, « Aucun achat de prop
  firm trouvé · 3 écartées (3 pas une prop firm) ») : le nom du marchand sur sa propre ligne, au-dessus de la date et du montant
  (N26 : le nom, « Mastercard · 3 oct. », le montant ; une banque : le nom en titre, puis « 03/10/2026 −167,00 $ ») — une opération
  sans nom (`cpaNom` : rien ne reste une fois retirés la carte, le paiement, le statut, le jour, `CPA_GENERIQUE`) prend la ligne libre
  juste au-dessus d'elle (celle d'en dessous seulement quand aucune ne marche au-dessus : une capture coupée en haut ne décale pas
  tout) ; « Oct 3, 14:32 » sous le nom et le montant débité (Revolut) rejoint sa ligne ; « 03/10 » sans année (« CARTE 03/10 … ») ;
  les libellés de banque (`cpaFirmeTexte` : le site sans son extension — « DAYTRADERS », « THE5ERS » —, le début d'un nom long que
  la banque a coupé — « FUNDED FUTURES NETW », « MYFUNDEDFUT », « TAKE PROFIT TRAD » —, l'intermédiaire collé devant — « PADDLE.NET*
  APEXTRAD » —, des alias de plus). **Un relevé** (seules ses lignes de prop firm restent) = deux firmes ou plus, ou des montants
  signés dont une ligne nomme une firme ; des montants signés **sans aucune firme sur les lignes** (la page d'une firme, son nom dans
  le logo ; un libellé qui ne se lit pas) ne sont plus un relevé : les lignes restent et prennent la firme de l'en-tête, sinon elle
  se choisit d'un clic ; le sens d'un montant signé compte toujours (un crédit n'est pas une dépense). **Ce qui est écarté se voit**
  (`cpaEcartHTML` : « Voir les N lignes écartées » sous la lecture du fichier, `aria-expanded`, chaque ligne lue et sa raison) et
  **s'ajoute quand même** (`cpaEcAjouter` : la ligne rejoint le lot, « Dans le lot », sa prop firm se demande ; « Les N ajouter au
  lot ») : une lecture qui se trompe ne laisse jamais rien d'irrécupérable.
- Test : `cpaocr.mjs` (1440 900 ; le banc `outils/tests/factices/banc/`, 27 captures fabriquées par `node factices/banc/fabrique.mjs`
  — `node factices/banc/fabrique.mjs W X` pour n'en refaire que quelques-unes — avec leur `attendu.json` — historiques de commandes
  clairs et sombres, factures, Stripe, WooCommerce, PayPal, Revolut (en-têtes de jour, ou « Oct 3, 14:32 » sous le nom), Gmail, des
  banques (à Débit / Crédit, N26 et le nom au-dessus de la date par WhatsApp, une banque française au téléphone et ses libellés en
  majuscules), la page d'une firme dont le nom n'est que dans le logo, cartes, téléphone, JPEG de WhatsApp, photo d'un écran, capture
  minuscule, écran entier, capture défilée d'iPhone de 1 170 × 7 668 — : chaque ligne à sa date, à son montant et à sa firme, rien en
  trop, 121 sur 121 ; `cpahisto.mjs` y ajoute dix applis de banque en texte et « Ajouter quand même » ;
  la lecture seule, sur des lignes données ; l'avancement ; la lecture par tranches ; aucune tâche longue ; le cache ; la photo
  HEIC ; Tesseract en secours, le worker absent). Avec Tesseract et la même lecture, ~94 % des lignes.

**Le bilan pour le comptable** (`outils/compta/bilan.js` et `bilan.css`, bouton « Bilan » de l'en-tête, `cpbOuvrir`), **au style
d'Apple** (choix de l'utilisateur, 16 octobre 2026, sur la planche de la comptabilité : « le bilan tel que montré » ; plus de bandeau
noir, de filets d'or, de cartes à liseré ni de Cinzel — ne pas y revenir). **La fenêtre** (`#cpb`, `role=dialog`, focus gardé dedans,
Échap la ferme et rend le focus au bouton « Bilan », `data-lx="non"`) : à gauche les listes des Réglages d'iOS (`.cpb-gr`,
`.cpb-li`, tuile grise `.cpb-tu`) — la période en sélecteur segmenté (`.cpb-seg`, `role=radiogroup` : les années, 12 mois, Tout,
Choisir — de tel mois à tel mois, `cpbPeriode`, ← → / Début / Fin, `cpbSegTouche`), « Sur le document » (Nom, Taux 1 € = … $ —
par défaut `B30_TAUX_DEFAUT`, « Un seul taux, indicatif… »), les six sections en interrupteurs d'iOS (`button.cpb-sec[role=switch]`
et son `.cpa-int[aria-checked]`, vert d'Apple quand c'est activé, `cpbSection`), la note ; en bas « Lignes en CSV » (capsule de
verre) et « Enregistrer en PDF » (capsule teintée d'or, la seule action principale ; « choisis Enregistrer au format PDF » dans sa
bulle et pour un lecteur d'écran). À droite **l'aperçu : de vraies pages A4** (794 × 1123 px) l'une sous l'autre, à la largeur de
la colonne (`cpbEchelle` → `--cpb-k`, une mise à l'échelle par `transform` dans une enveloppe `.cpb-pgw` : un `zoom` recomposait le
texte autrement que la mesure, et une ligne se cachait en bas d'une page au téléphone), avec en haut **« Page N sur M » ‹ ›**
(`.cpb-pgr`, `cpbPage`, le numéro suit la lecture — `cpbSuivre`, IntersectionObserver) et × (opaque : il passe sur le papier).
Le nom se tape et se lit tout de suite dans l'en-tête ; la page se recompose quand on s'arrête (`cpbApercuBientot`). **Le document,
page par page** (`cpbPieces` → `cpbMesurer` → `cpbPaginer` : chaque morceau mesuré hors de l'écran, `.cpb-mesure`) : un titre
n'est jamais seul en bas d'une page (il part avec le début de ce qui le suit), un tableau se coupe entre deux lignes (jamais moins
de deux en bas d'une page ni une seule en haut de la suivante, ses en-têtes repris, « Détail des dépenses · suite » `.cpb-suite`,
le total avec la dernière ligne), et le pied de chaque page dit « page N sur M ». Sur papier blanc (`.cpb-doc`, police d'Apple
`-apple-system` / Inter ; `.cpb-doc` reste hors de la police imposée par `apple.css`) : **l'icône de l'app** (le taureau `#jd-seal`
sur son carré noir), la marque (MINOTOR espacé, TRADING en or réparti lettre à lettre entre deux filets — l'espacement déclaré dans
`v2.css`, sinon la couche `v2zero` l'efface), la période en grand (« Année 2026 », du … au …) ; établi pour (le nom, l'e-mail du
compte), établi le, la devise et le taux ; **la synthèse** sur un panneau gris (résultat net en grand, payouts reçus, dépenses, en
$ et en €), « Pour 1 $ dépensé » en piste pleine, demandé / part des firmes / comptes en tableau léger ; mois par mois (barres pleines
vertes et rouges aux coins du haut arrondis, `cpbGrapheHTML`, puis le tableau et son total), par prop firm (logo sur une tuile
sombre, net vert ou rouge signé), dépenses par nature (`cpbNature` d'après le libellé, la part en piste grise), détail des dépenses
et des payouts (le compte par son nom, `cpbCompte` → `cpjCompte` ; un payout groupé nomme ses comptes), justificatifs du
coffre-fort, note. Vert `#248A3D` et rouge `#D70015` (les nuances lisibles sur papier blanc d'Apple) pour les seuls chiffres ;
les barres au vert et au rouge d'Apple. Tableaux à la Numbers : en-têtes gris, filets fins, total sur fond gris. **« Enregistrer en
PDF »** = l'impression du navigateur sur ces mêmes pages (`cpbImpressionPreparer` : `#cpb-print`, composé à nouveau, `data-casse`
et `data-lx` à `non` ; `html.cpb-imprime`, `@page{size:A4;margin:0}` — ni en-tête ni pied du navigateur —, une page de 296,5 mm par
feuille ; le fond noir du site et la marge du bas de la page, plus forts que l'impression, sont forcés à zéro : ils ajoutaient une
feuille noire ; `cpbImpressionFin`) ; le titre de la page devient « Bilan Minotor — Année 2026 — nom » (le nom du fichier
proposé). « Lignes en CSV » = un fichier daté (« ; », le compte par son nom). `cpbDocHTML()` rend toutes les pages d'un bloc.
Test : `bilan.mjs` (1440 900, 1024 768, 390 844, 360 740 ; le PDF dans `shots/bilan.pdf`, autant de feuilles A4 que de pages dans
l'aperçu).

### Payouts en attente, remboursements, tri des achats « à préciser » (26 octobre 2026)

Demande de l'utilisateur (« ce qui m'intéresse c'est comptabilité ! qu'est-ce qu'on peut ajouter et améliorer pour que ça soit
parfait », puis « ok vasy fais le » sur la liste proposée : les points 1, 3 et 4, « des chiffres justes »). Pas encore faits,
proposés ensuite : le coût d'un compte financé, les dépenses par nature à l'écran, la rentabilité compte par compte, les dépenses
hors prop firms, le plafond de dépenses du mois, la somme à mettre de côté pour les impôts, la facture attachée à chaque dépense,
le montant reçu en euros.
- **Un payout en attente** (`attente:true` sur la ligne de `accounting.payouts`, `cpAttente(r)`) : demandé à la firme, pas encore
  arrivé sur le compte bancaire. **La comptabilité ne l'encaisse qu'une fois reçu** : `cpLignes` rend `pay` (les reçus, ce que
  la page compte : pupitre, tuiles, firmes, graphiques, opérations du mois), `attP` (ceux de la période qui attendent) et `att`
  (tous ceux qui attendent, toutes périodes : l'argent en route, c'est maintenant) ; le rail des mois et l'écart avec le mois
  d'avant l'écartent aussi. Ailleurs, il compte déjà comme un payout (il est sorti du compte : le cycle, les objectifs, la
  Communauté, l'index des comptes « Payé ») — **sauf l'argent réel des Statistiques** (`stats/argent.js` : « dans ta poche »).
  - Le pupitre : la capsule **« En attente · $1,000 · 1 payout »** sous l'état (`.cp-att`, grise au texte orange, `cpAttenteVoir`
    → le journal des payouts) ; les dernières opérations le montrent (« En attente » à l'orange).
  - Le journal, onglet Payouts : le groupe **« En attente »** en tête (`.cpj-mb.cpj-att`), la ligne au statut « En attente » et au
    montant orange (`X.cls='att'`), le sommaire « · 1 en attente · $1,000.00 » ; le compte de l'onglet les inclut.
  - La feuille : **« Arrivé ? Reçu · En attente »** (`cpjAttenteHTML`, `cpjAttente`, champs `attente` et `recuLe` de `CPJ_CH.pay`,
    posés sur la ligne par `cpjEnregistrer` sans passer par `rowAppliquer`) — en tête pour un payout qui attend (`CPJ.o.attente`),
    après les montants sinon ; passer à « Reçu » propose la date du jour (« Reçu le », `recuLe`, facultatif).
  - Le centre d'ajout : « Statut · Reçu sur mon compte · En attente » sous le profit split (`CPA.p.att`, gardé d'un payout à
    l'autre) ; dans le lot « en attente » et le montant orange.
  - **La synchro Tradovate** : un payout détecté (`signalerPayout` avec `pre.tvp`, `index.html`) arrive « En attente » ; la
    fenêtre le dit.
  - Le CSV des payouts : colonnes Statut et Reçu le. Le bilan : hors du résultat, une phrase « En attente de réception : … ».
  - Le module Swing (`sw-argent.js`) compte les payouts en attente parmi les lignes sans mode.
- **Un remboursement** (`rembourse:true`, prix **négatif**, `de` = l'id de la dépense remboursée) : de l'argent qu'une firme rend
  (une évaluation remboursée, des frais rendus avec le premier payout). Il se déduit des dépenses partout (les sommes) ;
  `cpNature` = `rembourse`. Dans la feuille d'une dépense : **« La firme l'a remboursée »** (`cpjRembourser` : le même montant,
  daté du jour, son mode Scalping / Swing, puis sa feuille s'ouvre pour régler montant et date) ; la feuille d'un remboursement
  dit « Remboursé » en positif (le signe se pose à l'enregistrement) et renvoie à sa dépense, la dépense dit « Remboursée :
  +$50.00 le … ». Le journal : « +$50.00 » en vert, la pastille « Remboursement ». La saisie rapide : le type « Remboursement »
  (libellé « Remboursement · Topstep 50K », +$80 en vert, `g.rembourse`). Le bilan : la nature « Remboursements », « en
  déduction ». Les barres et les mini-barres ne descendent jamais sous zéro.
- **La nature d'une dépense** (`cpNature`, `CP_NATURES`) : `achat`, `activation`, `reset`, `abonnement`, `rembourse`, lue sur la
  ligne ou son libellé (« Apex 50K · Reset » de la saisie rapide). **Seul un achat est un compte acheté** (`cpAchat`) : un reset
  ou un abonnement comptait comme un compte de plus, « à préciser » dans la réussite. Leur pastille dit leur nature
  (`CP_NAT_SF`), leur feuille une phrase (`CPJ_NOTE`).
- **Le tri des achats « à préciser »** (`cpq…`, état `CPQ`, fenêtre `#cpq` ; le préfixe `cpt` est celui des comptes) : dans la
  tuile Réussite, « 28 à préciser › » (`.cp-reu-p`) ouvre une feuille, un achat à la fois, du plus récent (ceux de la période) :
  la carte de l'achat (logo, libellé, firme, date, compte, prix, « lot de 5 »), **En cours · Validé · Cramé · Payé** (1 à 4 au
  clavier ; l'issue déjà choisie marquée quand on revient), « Ou relie-le à un compte suivi » (`cpReliables`, la liste de
  `cpRelierHTML` : son issue se lira seule), « Précédent » (←) et « Passer » (→), Échap ferme ; chaque choix s'enregistre tout
  de suite ; au bout « C'est noté » et « Terminé ». La page se redessine à la fermeture, le focus revient à la tuile.
- Test : `cpplus.mjs` (1440 900, 390 844 ; `JD_CLAIR=1`). `compta.mjs` lit les nouveaux champs de la feuille et du CSV.
- **Le lien d'un achat à son compte** (bug rapporté par l'utilisateur, 27 octobre 2026, capture à l'appui : « Achat · Profit
  Trader — TPT 804915491 — À préciser », « ses comptes ont été validés ») : une ligne nommait son compte par son seul nom ;
  **renommer le compte** (le champ du nom de sa fiche, `modal-displayname` d'`index.html`) ne touchait pas la comptabilité, et
  le statut ne se lisait plus. Maintenant :
  - la ligne garde aussi l'**identifiant du compte** (`cle`, jamais à l'écran ; `cpIssue` le lit d'abord) : posé à la création
    (l'assistant de création d'`index.html`, l'onboarding), en reliant (`cpRelier`, `cpqRelier`) et par le **rattrapage**
    `cpRattraperLiens` à chaque rendu de la page (il n'écrit que s'il change quelque chose) : une ligne qui nomme un compte
    reçoit sa clé (le challenge et son financé portent le même nom : l'achat est celui du challenge) ; une ligne qui a sa clé
    reprend le nom du compte (pas celle qui le nomme par son identifiant, d'un ancien import : `compta.mjs` la veut telle
    quelle) ; un achat dont le nom ne correspond plus à aucun compte est relié au compte de la même firme **ouvert le même
    jour** (`createdAt` = la date de la ligne posée par la création), s'il est le seul sans ligne d'achat ;
  - **renommer** un compte (`cptaRenommer(data, cle, avant)`, à chaque touche) fait suivre ses dépenses (par la clé, ou par
    l'ancien nom quand aucun autre compte ne le porte) et ses payouts liés (`cptaLiensDe` : le nom, sa place dans un payout
    groupé) ;
  - **supprimer** un compte (`removeAccount`, `deleteAccountPermanently`, `deletePassedChallenge` — le challenge figé avant que
    son financé parte, pour garder « Payé ») fige l'issue de ses lignes d'achat (`cptaFigerIssue` : validé, cramé ou payé,
    comme choisie à la main ; un compte en cours ne fige rien, un statut déjà choisi reste) ;
  - une ligne qui nomme un compte introuvable le dit (`cpIntrouvable`) : dans la feuille (« « TPT 2 » n'est plus un compte
    suivi : relie-la ») et dans le tri (relier, ou choisir l'issue).
  - **Validé en challenge, cramé en financé** (question de l'utilisateur, même jour) : l'achat reste « Validé » (l'évaluation
    a été réussie ; « Payé » si le financé a versé avant de cramer) ; la réussite le compte validé.
  - Dans la feuille, une ligne dont la valeur est un bouton (le statut, « Arrivé ? ») porte `fixe` : le bouton garde sa taille,
    la phrase passe à la ligne (elle glissait sous la capsule « À préciser », capture de l'utilisateur, même jour) ; une ligne
    sans compte dit « Choisis son issue, ou relie-la à son compte ».
  - Test : `cpplus.mjs`, partie 4 (le renommage, le cas déjà cassé, l'introuvable, le financé cramé, la suppression). ; la capsule ne recouvre jamais sa phrase.
