---
paths:
  - "outils/communaute/ligues.*"
  - "outils/communaute/defis.*"
  - "outils/tests/ligues.mjs"
---
# Les ligues de discipline et les défis entre amis (Classement → Discipline)

Demande de l'utilisateur, 1er novembre 2026 : « Des ligues de discipline chaque semaine : on monte ou on descend selon le respect
de ses règles, jamais selon le P&L. Cela suit ta règle : aucun montant au Classement. Des défis entre amis : « 5 jours sans dépasser
3 trades », « Respecter sa règle d'arrêt toute la semaine ». » Fait dans une copie à part (pas encore montré ni déployé), pendant que
deux autres chantiers avançaient (les revues annotées, les salles de marché en direct) : tout est dans deux modules neufs et de
petits crochets.

## Où, et pourquoi là

- **Dans le Classement, un quatrième classement « Discipline »** (`CC_BRD` reçoit `['disc','Discipline','Discipline']` ;
  `soc.clBoard = 'disc'`) — Alpha · Payouts · Challenges validés · **Discipline**. C'est un classement de plus, sans montant, comme
  les autres : il y a sa place, et la Communauté garde ses six rubriques (au téléphone, la barre d'onglets reste à six). Dessous, un
  second sélecteur : **Ma ligue · Défis entre amis** (`LG.vue`). Les défis sont là plutôt que dans le Pass : ils mesurent la même
  chose que la ligue (la Discipline), et le Pass a déjà ses « Défis » (ceux du jour, de la semaine, du mois), qui ne se lancent pas
  à un ami.
- `socClassementHTML` est enveloppée (`ligues.js`) : sur `disc`, `lgClassementHTML` ; sinon le Classement d'avant, inchangé.
- **Les adresses** : `#communaute/classement/discipline` et `#communaute/classement/defis` (`lgAdr`, `lgVers`, et `lgVoir` dans la
  liste des enveloppes d'`adresses.js` — trois petites lignes là-bas) ; `#communaute/classement` seul ramène à l'alpha.

## Le score de la semaine (`ligues.js` : `lgJour`, `lgSemaine`)

- **La semaine** : lundi → dimanche, heure de Paris (`todayISO`, `lgLundi`, `lgDec` en UTC : jamais une date seule dans `new Date`).
- **Un jour compte** quand le trader a tradé ce jour-là **sur un compte réel** (des trades au carnet ou une séance saisie :
  `dsvCtx` de `verif.js`, sans les comptes démo) et que la Discipline lui demandait au moins une règle. Ce jour-là : **la part de ses
  règles tenues**, sur 100 — une case touchée par le trader (`man`) dit tout ; une case cochée est tenue ; sinon ce que ses trades
  en disent (`dsvEvaluer` : la taille, les horaires, le nombre de trades, la perte max du jour, les annonces, l'équation, le
  journal) ; ni l'un ni l'autre : pas tenue (pas prouvée). Les règles (`lgItems`) : `dscItemsDe` sur les règles **sans celles du
  swing** (`mode:'swing'`) et seulement les comptes réels (`lgReel` → `estDemo`).
- **Le score** = la moyenne des jours comptés (`sc`, de 0 à 100, `j` les jours comptés). **Aujourd'hui** compte dès que son bilan est
  fait (toutes ses règles lues ou cochées, ou `dscMain`) ; avant, la case dit « Compte dès ton bilan du soir ». **Classé dès deux
  jours comptés** (`LG_MIN_J`).
- **Ne comptent pas** : un jour sans trade (ni bonus ni malus) ; un compte démo, ses trades et ses règles (un jour où seul le démo a
  tradé ne compte pas) ; le mode Swing (ses règles, ses positions `d.sw` : le score est le même quel que soit le mode affiché) ;
  jamais un montant ni un P&L.

## Les ligues (`lgClasser`, `lgZone`, `lgAvancer`, `lgGroupe`)

- **Six paliers** (`LG_PALIERS`, le langage du Pass, distincts de ses ligues Bronze → Minotaure) : **Hoplite** (I, le premier rang
  du Labyrinthe), **Spartiate** (II), **Stoïque** (III), **Argonaute** (IV), **Gardien du Fil** (V), **Thésée** (VI, le maître du
  Labyrinthe) ; tout nouveau commence Hoplite.
- **Les groupes** : environ 30 traders du même palier (`LG_TAILLE`) ; le groupe de la semaine se choisit une fois, au premier
  passage de la semaine, d'après les profils publics lus (le premier groupe du palier qui a de la place, sinon un nouveau).
- **La fin de semaine** (au premier passage d'une semaine nouvelle, profils lus : `lgAvancer`) : la semaine finie se juge — mon
  score d'ici, ceux de mon groupe dans leur profil public (leur semaine, ou `wp`) — et le palier suit. **Monte** : 90 ou plus
  (`LG_HAUT`), ou dans les 20 % premiers du groupe (`LG_PART`, dès 3 classés) avec 70 ou plus (`LG_ZONE`). **Descend** : sous 50
  (`LG_BAS`), ou dans les 20 % derniers (dès 5 classés) avec moins de 70. Le reste se maintient ; au sommet on reste (Thésée), au
  premier palier on ne descend pas ; une semaine non classée ne fait rien bouger. Huit semaines manquées au plus se rattrapent.
- **Les données** : `users/{uid}.ligue` = `{v, s (le lundi en cours), p (0 à 5), g (le groupe ou null), wp, h:{lundi:{p, g, sc, j,
  r, n, res}} (26 semaines), df, dr}` — écrit seul (`jdSauverChamps(d, {ligue})`, sinon `saveUserData`). **`public/{uid}.lg`** =
  `{v, s, p, g, sc, j, wp:{s, p, g, sc, j}, df, dr, maj}` (`lgPublic`, `updateDoc` du seul champ, 8 s après un changement, tout de
  suite après un geste ; `socPublier` enveloppée le remet après chaque profil publié). **Aucune règle Firestore** : celle de
  `public/{uid}` ne limite pas ses champs (un refus → `LG.ko = 'regle'`, rien d'autre ne casse). Un profil privé ne publie rien.
- **Quand** : à l'arrivée (`enterApp`, 3 s après), à chaque relevé de la cloche (`notifRafraichir`), à l'ouverture de la ligue ; le
  score se recalcule après une case cochée ou des trades relus (`dscCocher`, `dsvApres`, `dscPoser` enveloppées → `lgMajBientot`).

## La page « Ma ligue » (`lgClassementHTML`)

La tête du Classement (« Ligues de discipline · semaine du lun 26 au dim 1 nov », « Qui tient le mieux ses règles », « Ligue Stoïque ·
groupe 1 · 4 traders · résultat le lundi 2 novembre » — une date, jamais un compte à rebours) et **« Ta place »** (`lgMoiHTML` : ton
rang, « sur N », ta zone — « Zone de montée », « Tu te maintiens », « Zone de descente », « Au sommet » —, ton score et tes jours, ce
qu'il faut pour monter en points de score ; hors des groupes, la raison) ; les deux sélecteurs ; puis **Ta semaine** (sept cases :
le jour, son score et sa barre grise pleine, « — » s'il ne compte pas et pourquoi dans la bulle ; un clic ouvre la Discipline de ce
jour, `openRiskDay`), **Ton groupe** (une liste groupée d'Apple : la zone de montée, ceux qui se maintiennent, la zone de descente ;
le rang, la photo, le pseudo, les jours comptés, la zone en capsule grise, le score ; un clic ouvre le profil ; « Pas encore
classés » en pastilles), **Les paliers** (six cartes, la tienne éclairée et « Toi », combien de traders y sont), **La semaine
dernière** (ta place, ton score, ce qu'elle a fait de ton palier) et **Ce qui compte** (la règle, en clair).

## Les défis entre amis (`defis.js`, préfixe `df`, état `DF`)

- **Le catalogue** (`DF_CAT`), mesuré tout seul (`dfJour`, `dfMesure`) sur les comptes réels et la checklist du scalping :
  **5 jours sans dépasser 3 trades** (cinq jours tradés, jamais plus de 3 trades sur un compte — `dsvPositions` ; un jour à 4 et
  il est perdu), **Respecter sa règle d'arrêt toute la semaine** (chaque jour tradé, les règles dont le libellé dit l'arrêt — perte
  max, stop du jour, daily loss, « arrêt après… », `DF_ARRET` — tenues ; deux jours au moins ; sans règle d'arrêt, la carte le dit),
  **Bilan du soir rempli 5 soirs**, **Perte max du jour jamais touchée** (`dsvCompte` en `dll`, trois jours au moins), **3 journées
  parfaites**, **Équation du risque posée 5 jours** (pas une équation qui ne vise que des comptes démo). Un défi « à compter » se
  gagne dès l'objectif ; un défi sans écart se perd au premier ; ceux « de toute la semaine » se jugent à la fin.
- **Un défi dure une semaine** (lundi → dimanche) : cette semaine ou la suivante. **Lancer** (`dfLancer` → la feuille
  `cmCalqueOuvrir` : le défi en `radiogroup`, quand, avec qui — les traders que je suis au profil public, huit au plus, des
  `role=checkbox` maison —, « Lancer le défi » en capsule d'or ; Tab gardé, Échap) ; cinq défis lancés en cours au plus. **Depuis
  le profil** d'un autre (`spPageHTML` enveloppée) : « Lancer un défi » à côté de Message (au téléphone, son symbole seul) ; un
  trader que je ne suis pas : une fenêtre de l'app (« Suis d'abord … »).
- **Les données** : le défi dans le profil public de son auteur (`lg.df[id] = {k, a (les invités), deb, fin, cree}`), la réponse
  et la progression de chacun dans le sien (`lg.dr[id] = {e:'ok'|'non', n, q, st}`) — **personne n'écrit chez un autre**. Une
  invitation se découvre en relisant les profils publics (`dfTous` : `soc.public`, sinon `notif.pub`) ; ma copie (`users.ligue.dr`)
  garde un défi accepté si son auteur devient privé. Les défis finis depuis plus d'un mois s'effacent (publiés trois semaines).
- **La page** (`dfSectionHTML`) : « Tes défis » et « Lancer un défi » (la seule capsule d'or), Invitations (Accepter / Refuser),
  En cours, Terminés (« Réussi par Eyniss · pas cette fois pour toi »), Les défis (le catalogue, « Lancer ce défi ») et ce qui
  compte. Une carte : le défi, sa semaine, qui l'a lancé, son état ; chaque participant — sa photo, sa progression (« 3 sur 5 »,
  « 2 jours tenus · aucun écart »), sa barre grise pleine (`role=progressbar`), Réussi / Pas réussi / En cours / Pas encore
  répondu / A refusé. **La progression des autres se relit** toutes les 45 s tant que la page est à l'écran (`dfVeiller`).
- **La cloche** (`t:'defi'`) : **« Défi entre amis »** quand on est invité (« SniperNQ te lance un défi : « … », semaine du … »),
  **« Défi terminé »** à la fin (« tu l'as réussi » / « pas réussi cette fois », et qui l'a réussi) ; une fois chacune
  (`notifs.nv` : `dfi:` + id, `dff:` + id) ; la photo de l'auteur ; un clic ouvre les défis sur la carte (`notifAller('defi', id)`).
  La pastille rouge des badges sur « Défis entre amis » compte les invitations.
- **Un profil privé** : ni groupe, ni défi à lancer ou relever (« Passe ton profil en public… »), rien de publié.

## Le style

Au style d'Apple (`ligues.css`, `defis.css`) : le verre du Classement, les tuiles grises au symbole blanc, les capsules grises.
**Un palier, une place, un score, un défi réussi ne sont pas des gains : rien de vert ni de rouge** (le test le vérifie) ; l'or pour
la seule action principale. Le mode clair : les jumelles de `clair.py` suffisent. Au téléphone (390 et 360) : la semaine en sept
cases serrées, la zone réduite à son symbole, la barre d'un participant sous son nom, 40 px au doigt.

## Tests

`ligues.mjs` (1440 900, 390 844, 360 740, `JD_CLAIR=1`) — voir le catalogue (`tests-3`).

## À valider avec l'utilisateur

- La place (un quatrième classement « Discipline » dans le Classement, Ma ligue · Défis entre amis) et les noms des six paliers.
- Le score : la moyenne des jours tradés ; une règle ni cochée ni lue = pas tenue ; aujourd'hui compté seulement après le bilan ;
  classé dès deux jours ; les seuils (90 / 70 / 50, 20 %), les groupes de 30.
- Les groupes formés au fil des arrivées (le premier qui a de la place) et le résultat tranché par chacun d'après les profils
  publics de la fin de semaine : un trader qui n'ouvre pas Minotor le dimanche soir publie un score qui n'a pas vu son dernier jour.
- Les six défis, leurs seuils (5 jours, 2 et 3 jours au moins), la semaine du lundi au dimanche, huit invités et cinq défis au plus.
- Pas de lien avec l'alpha du Pass pour une montée ou un défi réussi ; depuis le 7 novembre 2026, **relever un défi entre amis**
  (l'accepter, `dfRepondre` enveloppée par `pass-donnees.js`) donne 20 alpha et compte pour une tâche de la semaine du Minotor Pass
  (note `communaute-pass-5`).
