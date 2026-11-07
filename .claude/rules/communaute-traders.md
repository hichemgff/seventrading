---
paths:
  - "outils/communaute/traders.*"
  - "outils/tests/traders.mjs"
---
# La salle des traders (`outils/communaute/traders.*`, préfixe `sdt`, état `SDT`)

Demande de l'utilisateur, 6 novembre 2026 : « intègre-moi dans Communauté une salle de trading, mais constante, où on peut discuter
entre traders connectés, et également intégrer ce module au Mode Trading ; je veux un espèce de chat en direct où on peut discuter
du marché, envoyer des photos, des vidéos pendant qu'on trade ». Une seule salle, **ouverte en permanence** — à la différence des
salles de marché des annonces (`salles.*`, note `communaute-salles`), qui ouvrent 30 min avant une annonce forte. Injecté par
`python3 -I outils/comparateur/injecte.py` juste après `salles.*` (styles avant `responsive.css`, code après tous les modules de la
Communauté) ; **aucune fonction `api/` nouvelle, aucune règle Firestore nouvelle**.

## Où elle est

- **La rubrique « La salle »** de la Communauté : **la septième, juste après le Fil** (`cmTabsBoutons` enveloppé ; `data-t="traders"`,
  `soc.onglet = 'traders'`, le symbole de la bulle, « Salle » au téléphone) ; son adresse `#communaute/salle-des-traders` (`ADR_CM`
  et `ADR_TITRES` d'`adresses.js` : « Communauté, la salle des traders — Minotor Trading ») ; `renderCommu` enveloppé comme pour les
  salles de marché (le Classement de la rubrique inconnue n'est pas dessiné, la salle se pose dans `#soc-host`). **Les non lus** :
  le nombre de messages des autres arrivés depuis la dernière lecture (`jd-sdt-vu` dans `localStorage`), en pastille sur l'onglet
  (`.cm-tab-n`, « 9+ » ; « La salle des traders, 2 messages non lus » pour un lecteur d'écran), tant que la Communauté est ouverte.
  En plein écran, les sept rubriques ne tiennent avec leurs libellés que dès 1 560 px (`plein.css` : les libellés partaient sous
  1 300 px, sous 1 560 px depuis).
- **Le bloc « La salle des traders » du Mode Trading** (`MT_BLOCS.salle`, `mtB_salle` défini ici ; `trading.js` le rend comme les
  autres) : **indigo `#9888FC`** (OKLab ≥ 0,11 de tous les blocs, contour 3,1:1 à 50 %), le symbole de la bulle ; **en bas de la
  première colonne** du Mur (après le mouvement), **juste après le fil** en Colonne, **à hauteur fixe** (66 rangées, 528 px : le champ
  reste en bas, la liste défile) ; une disposition d'avant le reçoit en bas de sa colonne à cette hauteur (`mtDispoPropre` prend la
  hauteur et `auto` de `MT_DEF` pour un bloc qui manque). Dans son en-tête, **la pastille des connectés** (`.sdt-x` : la pile des photos
  et « 2 connectés » ; un clic ouvre la salle dans la Communauté, le Mode Trading se ferme). Échap dans son champ quitte le champ, le
  Mode Trading reste ouvert (`keydown` sur `window` en capture, avant le clavier du Mode Trading).
- **La même discussion** dans les deux (`w = 'c'` ou `'m'` : des identifiants `sdt-c-…` et `sdt-m-…`) ; **la charpente est gardée**
  (`SDT.els`) : un rendu de la Communauté (qui vide `#soc-host`) ou du bloc la repose telle quelle — le message en cours, la pièce
  jointe, une vidéo lancée.

## La discussion

- **La rubrique** : en tête une plaque (« Ouverte en permanence » et le point rouge du direct, « La salle des traders », sa phrase,
  « Ouvrir le Mode Trading ») ; puis la discussion (la plaque collée sous la barre, haute comme l'écran, 460 à 920 px) et, à droite,
  **les connectés** (`.sdt-cote` : photo, pseudo — « Toi » —, « Dans la Communauté » ou « Dans le Mode Trading ») ; sous 1 000 px, une
  colonne (la liste part, la pile et « 2 traders connectés » restent en tête de la discussion).
- **Les messages** (`sdtFluxMaj`) : `role=log`, la photo, le pseudo, l'heure de Paris, le texte (500 caractères, `SDT_MAX`, les
  lignes gardées) ; les messages d'un même trader à moins de 5 min se suivent sans en-tête ; un séparateur par jour (« Aujourd'hui »,
  « Hier », « jeudi 5 novembre ») ; **un message déjà là ne se redessine pas** (rangés par identifiant, `data-k` : une vidéo lancée
  continue quand un message arrive) ; « Nouveaux messages » quand on lit plus haut ; les 150 derniers (`SDT_N`). Le dictionnaire au
  survol ne souligne rien (`data-lx="non"`). **La molette passe à la page** : la liste défile, puis la page une fois au bout (bug signalé le 7 novembre
  2026 : « quand je veux scroller mais que ma souris est sur la discussion, ça ne marche pas » — `overscroll-behavior:contain`
  gardait la molette, même quand il n'y avait rien à faire défiler ; retiré, ne pas le remettre). « Retirer » son message (un admin, tous) : la confirmation maison (`jdConfirmer`), le
  message et son média partent.
- **Le champ** (`sdtFormMaj`) : une capsule — **une photo ou une vidéo** (le sélecteur du système, `accept="image/*,video/*"`),
  **« Capturer mon écran »** (une image de l'écran, de la fenêtre ou de l'onglet choisi : `getDisplayMedia`, une seule image prise,
  PNG puis compressée) et **« Filmer mon écran »** (`MediaRecorder` en WebM, 1,2 Mbit/s, **30 s au plus**, `SDT_ECRAN_S` : le point
  rouge et « 0:12 sur 0:30 », « Arrêter », ou l'arrêt du partage par le navigateur) — ces deux-là seulement à la souris (`pointer:
  coarse` sans `pointer:fine` : un téléphone ne les a pas) ; le texte (Entrée envoie, Maj + Entrée passe à la ligne, 120 px au plus) ;
  « Envoyer » en capsule teintée d'or. **Une image collée** (Ctrl + V d'une capture) ou **glissée** sur la discussion devient la pièce
  jointe. La pièce jointe en vignette au-dessus du champ (« Photo · 1600 × 900 », « Vidéo · 0:12 · 2,1 Mo », la croix), puis la
  progression de l'envoi. Un message par 1,2 s (`SDT_PAUSE`) ; un envoi refusé revient dans le champ et le dit. Sans pseudo :
  « Choisir mon pseudo » (Ta présence) ; un compte que Firestore refuse (suspendu) lit sans écrire.
- **Une photo** (`cmCompresser`, 900 000 caractères au plus) s'affiche à sa proportion (380 px de large, 300 de haut au plus), lue
  quand son message paraît (une lecture par photo, gardée le temps de la visite) ; un clic **la montre en grand** (`#sdt-lb`, au-dessus
  du Mode Trading : son auteur et l'heure, Échap ou « Fermer » rend le focus à la photo).
- **Une vidéo** (10 Mo et une minute au plus, `SDT_VID_MAX`, `SDT_VID_S`) : son **aperçu** (la première image, 480 px, moins de
  60 000 caractères) et sa durée dans le message ; **rien n'est lu avant qu'on la lance** ; un clic lit ses morceaux (« 40 % »), puis
  le lecteur du navigateur (lire, le son, le plein écran). Une vidéo d'iPhone en HEVC (.mov) ne se lit pas dans Chrome sous Windows :
  l'écran filmé (WebM) se lit partout.

## Les données, sans règle nouvelle

- **La salle** = la publication d'identifiant fixe `posts/salle-des-traders` = `{uid (le premier entré), pseudo, texte:'', img:false,
  votes:{}, nCom:0, ouv, salle:{v:1, id, perm:1, nom}}`, **créée par le premier qui entre** (une transaction qui ne l'écrit que si
  elle n'existe pas), **sans champ `cree`** : elle n'est dans aucun fil ni aucune liste ; son identifiant commence par `salle-`, et
  `slEstSalle` (salles.js) l'écarte des lectures par auteur (le mur, les notifications).
- **Les messages** = ses commentaires `posts/salle-des-traders/comments/{id}` = `{uid, pseudo, texte, cree, m}`, écoutés en direct
  (`onSnapshot`, `orderBy('cree','desc')`, `limit(150)`) **tant que la Communauté est ouverte ou que le bloc est à l'écran** ;
  `m` = `{t:'img', k, w, h}` ou `{t:'vid', k, n, w, h, d, mime, o, ap}`.
- **Les médias** dans `postImg` (comme les images des publications : à son nom, `data` de moins d'un million de caractères) : une
  photo, `postImg/sdt-<clé>` = `{uid, data}` ; une vidéo, `postImg/sdt-<clé>-v0`, `-v1`… = `{uid, data (base64), i, n}`, 720 000 octets
  par morceau (`SDT_MORCEAU`). Un envoi qui échoue efface ce qui était parti ; « Retirer » efface le message et ses médias.
- **La présence** = le vote du trader : `votes.<uid> = {s: dernier signe de vie, p: pseudo, o: 'c' | 'm'}`, toutes les 30 s tant que
  la salle est à l'écran (la rubrique ou le bloc) et la page visible, tout de suite au retour ; effacée (`deleteField`) en quittant
  la rubrique, le Mode Trading ou la page (`pagehide`) ; **connecté** = un signe de vie de moins de 90 s (`SDT_PRES`).
- **Les règles publiées le permettent** (`regles/firestore.rules`, inchangé) : créer la publication à son nom (votes vides, `nCom`
  à 0), modifier sa seule clé de `votes`, écrire et effacer ses commentaires, écrire et effacer ses `postImg` ; un admin efface tout.
- **Coûts** (le plan gratuit de Firestore) : une lecture par message reçu et par trader qui a la Communauté ouverte ; une par photo
  affichée ; une par morceau d'une vidéo lancée (jusqu'à 15 pour 10 Mo). À surveiller si la salle grandit : **Firebase Storage**
  (le seau `seven-tracking.firebasestorage.app` est déclaré dans la configuration, son SDK n'est pas chargé, ses règles ne sont pas
  publiées) serait l'étape suivante pour les vidéos.

## Le style

Les plaques de verre de la Communauté (`--cm-teinte`, `--cm-voile`, `--cm-filet`), la police d'Apple, les gris d'Apple ; l'or pour
« Envoyer » seul ; le point rouge du direct (le rouge des badges) et celui de l'écran filmé ; les champs du site sans leur creux
(`:is(.sdt-champ textarea,#sdtc×5)`), le champ entier qui s'allume au focus ; l'anneau du focus de la liste à l'intérieur (le bloc
du Mode Trading le couperait) ; `data-carre` sur la liste. Rien ne bouge. Au téléphone (640 px et moins) : la discussion haute comme
l'écran, des cibles de 40 px.

## À valider avec l'utilisateur

- La septième rubrique « La salle », juste après le Fil ; les non lus en pastille.
- Le bloc dans le Mode Trading en bas de la première colonne (Mur), juste après le fil (Colonne), à hauteur fixe ; indigo.
- La salle ouverte à tous les membres connectés ; 500 caractères ; 150 messages gardés à l'écran ; « Retirer » le sien (pas de
  signalement d'un message : les admins retirent).
- Les vidéos : 10 Mo, une minute ; l'écran filmé 30 s ; la capture et l'écran filmé à l'ordinateur seulement.
- « Connecté » = la salle sous les yeux (la rubrique ou le bloc), pas seulement l'appli ouverte.

Test : `traders.mjs` (1440 900, 1600 900, 1280 800, 390 844 ; `JD_CLAIR=1`), la molette sur la discussion qui fait défiler la page, deux traders dans deux navigateurs sur un Firestore
commun qui applique les règles publiées : l'onglet, une seule salle créée, les connectés et la colonne, un message d'une page à
l'autre, Entrée et Maj + Entrée, deux messages trop vite, une photo choisie (son document, sa proportion, chez l'autre, en grand,
Échap), une photo collée, la capture de l'écran (`getDisplayMedia` simulé par une toile qui bouge), l'écran filmé (en morceaux,
l'aperçu, la durée, rien de lu avant le clic, chaque morceau lu une fois, la vidéo lancée qui reste quand un message arrive),
« Retirer » (le sien seulement, la confirmation maison, le média effacé), les non lus, la présence qui s'efface, le bloc du Mode
Trading (la même discussion, écrire depuis le bloc, « Dans le Mode Trading », Échap dans le champ, fermé), sans pseudo, jamais dans
le Fil, en plein écran les sept rubriques dans la barre, aucune écriture refusée, rien de natif, aucun title, rien qui déborde.

## La présence de la Communauté (7 novembre 2026, `sphere.js`)

Le même vote porte aussi **`o = 'f'`** : un trader qui parcourt la Communauté hors de la salle (« Là maintenant » du Fil, la pastille
blanche ; voir la note `communaute-sphere`). **`sdtPresents` l'écarte** : la salle ne compte toujours que ceux qui l'ont sous les
yeux (`'c'`, `'m'`). En entrant dans la salle, `sdtBattre` réécrit `'c'` tout de suite ; en la quittant, `sdtPresence(false)` efface
le vote, puis le signe de vie de la Communauté revient dans les 15 s.
