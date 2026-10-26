---
paths:
  - "outils/communaute/{pass,pass-donnees,pass-cosmetiques,mentions}.*"
  - "outils/tests/pass.mjs"
  - "outils/tests/passdemo.mjs"
  - "outils/tests/mentions.mjs"
---
# Le Pass de la Communauté et taguer un trader

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

### Le Pass de la Communauté : la gamification (`outils/communaute/pass-donnees.js`, `pass-cosmetiques.js`, `pass.js`, `pass.css`)

Demande de l'utilisateur, 23 octobre 2026 (cinq captures du Prop Pass de Lucid à l'appui) : « pour la partie classement de
communauté tu peux faire beaucoup mieux, calque-toi sur Lucid en gardant notre design ; donne la possibilité de taguer des
utilisateurs, que ce soit dans les posts ou dans les commentaires ; et surtout, ce que je veux, c'est vraiment gamifier l'espace
communauté comme l'a fait Lucid avec Prop Pass… l'espace communauté ultime, à mi-chemin entre Instagram, Strava et Lucid en termes
de gamification ; n'enlève rien de ce qu'il y a actuellement, mais améliore, innove ». Déployé directement ; rien n'est retiré.
- **La saison** (`PS_SAISONS`, au fil du mythe ; `psSaison`) : S1 « Le Labyrinthe » du 1er octobre au 31 janvier 2027 (ce que les
  données disent d'octobre compte déjà), S2 « La Toison d'or » (février → avril 2027), S3 « L'Odyssée », S4 « L'Olympe » ; ensuite,
  une saison tous les trois mois. **La Gloire de la saison** fait **le niveau** (1 à 100 ; `psSeuil(n) = 120(n−1) + 4(n−1)n` : passer
  du niveau k au suivant coûte 120 + 8k de Gloire ; `psNiveau`) et **la ligue** (`PS_LIGUES` : Bronze dès le niveau 1, Argent 10,
  Or 25, Platine 45, Diamant 65, Minotaure 85 ; chacune sa couleur et son emblème `.ps-em`, un hexagone frappé).
- **La Gloire récompense les habitudes, jamais la prise de risque** : rien ne demande de trader, de gagner ni de prendre plus de
  positions, jamais un montant. Ses sources (`PS_SRC`, chacune son plafond par jour) :
  - **lues dans les données** (comptes réels ; `psDonnees`) : la visite du jour 20, le bilan de Discipline 40 (`dscTenu`), une
    journée parfaite 30 (`dscParfait`), l'équation posée 30, une séance notée et commentée 30 (une note sur 10 et des notes ou un
    vocal), une séance vérifiée 25 (`tvvJours`), un payout certifié 300 (`cmCertifies`), un challenge validé 250 ;
  - **comptées quand on les fait** (`psCompter(source, clé, n)` : une clé ne compte qu'une fois par jour) : publier 40 (120 par
    jour au plus), commenter 10 (80), liker 2 (50), noter la séance d'un autre 5 (25), voter à un sondage 5 (25), suivre un nouveau
    trader 10 (30 ; une fois par trader, `P.f`), taguer 5 (15), un like reçu 3 (150), un nouvel abonné 15 (60 ; une fois par
    abonné, `P.ab`), et les bonus des défis (`b`) ;
  - **les crochets** (fin de `pass-donnees.js`) : `cmApresPublier`, `sfCommenter`, `cmVoter` (la publication d'un autre),
    `sfSuivre`, `notifBulles` (les likes reçus et les nouveaux abonnés que voit la cloche), `notifRafraichir` (le plus haut nombre
    d'abonnés, la visite), `enterApp` (la visite, 2,5 s après), `saveUserData` (le calcul se refait quand les données changent).
- **La piste de la saison, à deux voies** (`psRecompense`, `PS_PISTE_A`, `PS_PISTE_B`) : chaque niveau a sa récompense **sur la voie
  du trader** (des drachmes, un coffre de bronze tous les quatre niveaux, d'argent tous les cinq, un objet de la saison aux niveaux
  10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90 et 100) **et sur la voie d'Ariane**, plus riche (des coffres d'or et du Minotaure, des
  objets), qui demande des bilans de Discipline dans la saison : `psFilRequis(n) = ⌈0,6 n⌉` — **le fil d'Ariane** (choix de
  l'utilisateur d'avant : la Discipline est le fil d'Ariane). Une case : verrouillée, Ariane (il manque des bilans), prête, réclamée
  (`psCase`) ; **les grandes récompenses** de la saison en tête (`psGrandesHTML`).
- **Les drachmes**, la monnaie du Pass (200 au départ, avec un coffre de bronze et cinq objets de départ, `PS_DEPART`) : elles
  viennent des récompenses et achètent des coffres et des objets de l'Agora ; **un objet déjà possédé rend 40 % de son prix**
  (`psRemb` ; un doublon de coffre, une vente).
- **Les défis** (`psDefis`, tirés du jour par une graine : les mêmes pour tous) : **trois du jour** (une habitude — l'équation, le
  bilan, une journée parfaite — et deux gestes de la Communauté ; 40 Gloire et 60 drachmes chacun, un coffre de bronze pour les trois,
  `PS_DEF_R`), **trois de la semaine** (150 Gloire, 200 drachmes ; un coffre d'argent pour les trois), **le défi du mois** (400
  Gloire, 600 drachmes et un coffre d'or ; son anneau, et les traders qui l'ont fini, lus dans `public.pass.dm`,
  `psDefiMoisParticipants`) et **les premiers pas** (`PS_PP`, treize, une fois : le pseudo, la photo, une première publication,
  suivre trois traders, commenter, liker cinq publications, taguer, le premier bilan, la première équation, certifier un payout,
  relier Tradovate, ouvrir un coffre, porter un cadre — des drachmes). Jamais un défi qui demande de trader.
- **Les succès** (`PS_SUC`, 14 échelles de cinq paliers I → V, sur toute l'histoire : Le fil d'Ariane, Main de fer, L'oracle, La
  tablette, Vérifié, La toison d'or, Thésée, La plume, L'agora, Le meneur, Le mentor, Le fidèle, Chasseur de trésors, Le
  collectionneur) : **des drachmes et des coffres** (`PS_SUC_R` : 100, 250, 600, 1 500, 4 000 drachmes ; un coffre d'argent au
  palier III, d'or au IV, du Minotaure au V) — **jamais de Gloire**, qui reste celle de la saison (un trader d'expérience ne prend
  pas la tête de la saison le premier jour ; corrigé pendant les essais : « Tout réclamer » le faisait passer du niveau 11 au 19).
- **Les coffres** (`PS_COFFRES`, leurs chances dites sur la page) : bronze 300 drachmes (commun 70 %, peu commun 25, rare 5), argent
  800, or 2 000, Minotaure 5 000 (rare 40, épique 40, légendaire 18, mythique 2) ; le tirage par `crypto.getRandomValues`. **Ouvrir
  un coffre** (`psOuvrirClic` → `#ps-ouv.ps-ouv`, dialogue modal, la page figée, le focus gardé, Échap ; le message de l'écran
  s'efface pendant l'ouverture) : le coffre s'ouvre, l'objet monte sur la lueur de sa rareté, « Nouveau dans ta collection » ou
  « Doublon : +N drachmes » ; un lecteur d'écran l'entend.
- **L'Agora** (`psAgora`) : la vitrine du jour, la même pour tous, qui change à minuit (heure de Paris) — un objet à la une à −20 %
  (rare ou plus), six autres ; jamais un objet de la saison (`excl`) ni un mythique ; acheter (`psAcheter`).
- **La collection** (`pass-cosmetiques.js`, `PS_OBJ`, six raretés `PS_RARE` : Commun, Peu commun, Rare, Épique, Légendaire,
  Mythique ; `excl` = seulement sur la piste, `depart` = donné au départ) :
  - **les cadres**, autour de la photo partout où elle paraît (le Fil, les commentaires, le profil, le Classement, Explorer, la
    liste des @ : `cmAv` et `sfAvatar` enveloppés, `psCadrer`) ;
  - **les bannières** : le fond de la carte de trader, de l'en-tête du profil (`.cm-ig-h.ps-ban`) et de la carte du podium ;
  - **les titres** (sous le pseudo : le profil, le Classement, la carte) et **les citations** (le profil, la carte) ;
  - **les habillages de certificat** (`PS_SKIN`, `vcTon` enveloppé) : la matière des certificats de payout et de challenge validé
    que le trader dessine — le labyrinthe, la lentille, la lueur ; **le montant reste vert, le record reste en or** ;
  - porter, retirer (`psEquiper`, `psRetirer`), vendre (`psVendre`, `jdConfirmer` ; 40 % du prix ; ni un objet de départ ni un objet
    porté) ; **le sceau du niveau** (`psSceauHTML` : une capsule grise, le point à la couleur de la ligue, le niveau) suit le pseudo
    dans le Fil et les commentaires (`cmNomLien` enveloppé), le profil et le classement complet.
- **La carte de trader** (`psCarteHTML`, `psCarteDe` ; en tête du Pass, dans la Collection — « telle que la voient les autres » — et
  sur un profil, onglet Trophées) : sa bannière, sa photo dans son cadre et le sceau, son pseudo, sa ligue et son niveau, son titre,
  la Gloire de la saison et la barre vers le niveau suivant, quatre chiffres (payouts certifiés, challenges validés, fils d'Ariane,
  séances vérifiées — jamais un montant), sa citation ; « Partager ma carte » et la télécharger : une image 1 080 × 1 350 dessinée en
  canvas (`psCvEmbleme`, `psCvMotif`).
- **La page** (`pass.js`, la rubrique `pass` — `soc.onglet`, `psRendre(h)` — ; préfixe `ps`, état `PSU`) :
  - **la sixième rubrique** de la Communauté (Le Fil · Explorer · **Le Pass** · Classement · Comparer · Mon profil), sa pastille
    rouge des badges dit les récompenses à réclamer (`psTabBadge`) ; dans la barre de la Communauté en plein écran, **la capsule du
    Pass** (`#cmx-b-pass`, `psChipMaj` : le niveau dans son anneau, les drachmes, le point rouge ; cachée à 900 px et moins, où la
    rubrique est dans la barre d'onglets du bas) ;
  - **le pupitre** (`psHeroHTML` ; le mot géant de la saison, « Labyrinthe ») : ta carte de trader, **ton niveau dans son emblème**,
    la ligue et la suivante, la Gloire de la saison vers le niveau suivant, quatre chiffres (aujourd'hui, cette semaine — ta place
    de la semaine, un clic : le classement de la semaine —, fils d'Ariane, drachmes) et **« Tout réclamer »** (la seule action
    principale, `psToutClic`, `psToutReclamer` : la piste, les défis, les succès, d'un geste, et ce qui est arrivé) ;
  - **sept onglets** (sélecteur segmenté, ← → Début Fin, le focus reste) : **Saison** (la piste qui défile — ‹ ›, flèches, Début /
    Fin —, puis d'où vient la Gloire), **Défis**, **Coffres** (les ouvrir, les acheter), **Agora**, **Collection** (par type, ta carte),
    **Succès**, **Activité** (la Gloire jour par jour depuis le début de la saison, tes mouvements : `tx`, 60 au plus) ;
  - un message (`psToast`) dit ce qui arrive ; les chiffres comptent à l'arrivée ; rien ne bouge en mouvement réduit ; **pas de
    confettis** ni de son ; rien de natif, aucun `title`.
- **Monter de niveau** (`psVerifierNiveau`, seulement après l'arrivée : le premier calcul ne notifie rien) : une notification dans la
  cloche et sa bulle (`t:'pass'` : « Niveau 11 · Tu passes au niveau 11 de la saison Le Labyrinthe (ligue Argent). Tes récompenses
  t'attendent dans le Pass. ») ; un clic ouvre le Pass (`notifAller('pass')`).
- **Le Classement de la Gloire** : le classement par défaut, son podium sur les bannières, ses ligues, ses records — voir « Le
  Classement ».
- **Les données** : `users/{uid}.pass` = `{v, j:{jour:{source:n}}, jk:{iso, k}, tot:{source:n}, dr, inv:{objet:1}, eq:{c, b, t, q, k},
  co:{coffre:n}, rec:{saison:{a:[niveaux], b:[niveaux]}}, def:{j, s, m, pp}, suc:{succès:palier}, f, ab, tx, vu:{s, n, g}, hist}`,
  écrit seul (`jdSauverChamps`, 1,2 s après le dernier geste ; les jours d'avant la saison s'élaguent, `psElaguer`) ;
  **`public/{uid}.pass`** (`psPublic` ; `updateDoc` du seul champ, 15 s après le dernier changement, pas pour un profil privé ;
  `socPublier` le joint aussi au profil publié) = `{s (la saison), n (le niveau), g (la Gloire), l (la ligue), w:{k (lundi), g},
  m:{k (mois), g}, d:{k (jour), g}, f (fils d'Ariane), eq (ce qui est porté), dm:{k, v, q} (le défi du mois)}`, lu par `psDe(uid)` /
  `psLirePublic` (une autre saison : niveau 0 ; ce qui est porté reste). **Aucune règle Firestore à publier pour le Pass** (celle de
  `public/{uid}` ne limite pas ses champs).
- **Le mode clair** : la carte de trader, les bannières (le profil, le podium), l'emblème d'une ligue, l'aperçu d'un habillage de
  certificat et l'ouverture d'un coffre gardent leurs couleurs (`clair.css`).
- **À valider avec l'utilisateur** (valeurs de départ) : la saison de quatre mois puis trois ; la courbe des niveaux (120 + 8k) et les
  seuils des ligues ; les points et plafonds de chaque source ; la voie d'Ariane à 60 % de bilans ; les prix des coffres et leurs
  chances, les prix des raretés, le remboursement à 40 %, la remise de l'Agora (−20 %) ; les récompenses des défis et des succès ;
  les noms au fil du mythe (saisons, objets, succès) ; le Classement ouvert sur la Gloire.
- Tests : `pass.mjs` (1440 900, 390 844 ; `passdemo.mjs` : un mois d'octobre de trader et le Pass des autres traders — la saison et le
  niveau recalculés à part, la piste et ses deux voies au clavier, réclamer et « Tout réclamer » — les succès sans Gloire —, les
  coffres — ouvrir, Tab gardé, Échap, acheter —, l'Agora, porter un cadre — dans le Fil et dans le Pass publié —, vendre, les défis,
  l'activité, la notification du niveau, la carte en image, le Classement de la Gloire — le podium, les ligues, les records, Ta place,
  le clavier —, le profil d'un autre — sa bannière, son titre, sa citation, sa carte —, le mouvement réduit ; rien de natif, aucun
  `title`, rien ne déborde ; `JD_CLAIR=1` : en clair).

### Taguer un trader : @Pseudo (`outils/communaute/mentions.js`, `mentions.css`, préfixe `cmn`, état `CMN`)

- **En écrivant** — le compositeur du Fil (`#sf-ta`), un commentaire (`.cm-ajout input`), le mot d'un repartage (`#cm-rp-t`),
  `CMN_CHAMPS` — **« @ » ouvre la liste des traders** (`#cmn-pop`, `role=listbox`, le verre épais d'Apple, posée sous le curseur : un
  miroir du champ dit où il est, `cmnPlacer`) : ceux que tu suis d'abord, puis ceux dont le pseudo commence par ce que tu tapes ;
  leur photo dans son cadre, leur niveau ; ↑ ↓, Entrée ou Tab pour choisir, Échap pour fermer ; au doigt, un toucher (le champ garde
  la main, 48 px par ligne).
- **Dans un texte** (une publication, un commentaire), « @Pseudo » devient un lien vers son profil (`.cm-men`, `role=link`, Entrée).
- **Le trader tagué est prévenu** : la publication et le commentaire portent `men` (leurs identifiants, dix au plus, `cmnUids` ; pas
  soi-même) ; un mot part dans **`mentions/{id}`** (`cmnNotifier` : `{de, a, pid, cid, t ('post' | 'com'), ps, ex (140 caractères),
  cree}`) ; la cloche le relève (`cmnRelever`, à chaque `notifRafraichir`) : « X t'a mentionné » (dans une publication ou un
  commentaire), sa bulle, et l'Activité de la Communauté ; un clic ouvre la publication en grand, le commentaire allumé
  (`cmnVoirCom`, `.cmn-vise`). **Sans la règle « mentions »** (refus `permission-denied` : `CMN.ko = 'regle'`), une publication qui te
  tague se voit quand même (la cloche lit `men` dans les publications qu'elle relève) ; un commentaire, seulement avec la règle.
  Taguer rapporte un peu de Gloire (`tag`).
- Test : `mentions.mjs` (1440 900, 390 844 : la liste — combobox, au clavier, à la souris, Tab, Échap, un pseudo inconnu —, le lien
  vers le profil, `men` et `mentions/` d'une publication et d'un commentaire, la cloche et sa bulle, relire sans doubler, l'Activité,
  un clic qui ouvre la publication, sans la règle ; au téléphone, la liste sur toute la largeur).

### Règle Firestore des mentions (à publier dans la console, 23 octobre 2026)

Sans elle, taguer marche toujours dans une publication (la cloche lit `men`) ; un commentaire qui tague ne prévient personne. Elle
est dans `outils/tests/regles/firestore.rules` (le fichier complet de la console, à copier tel quel) et passée dans l'émulateur de
Google par `complet.mjs` (96 scénarios à l'époque, 131 depuis la règle de la suspension d'un membre).

```
match /mentions/{id} {
  allow create: if connecte() && request.resource.data.de == request.auth.uid
    && request.resource.data.a is string && request.resource.data.a != request.auth.uid
    && request.resource.data.keys().hasOnly(['de','a','pid','cid','t','ps','ex','cree'])
    && request.resource.data.get('ex', '') is string && request.resource.data.get('ex', '').size() <= 200;
  allow read, delete: if connecte() && (resource.data.a == request.auth.uid || resource.data.de == request.auth.uid);
  allow update: if false;
}
```
