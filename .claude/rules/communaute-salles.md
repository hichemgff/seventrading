---
paths:
  - "outils/communaute/salles.*"
  - "outils/tests/salles.mjs"
---
# Les salles de marché de la Communauté (`outils/communaute/salles.*`, préfixe `sl`, état `SL`)

Demande de l'utilisateur, 1er novembre 2026 : « Les salles de marché en direct autour des annonces fortes (CPI, NFP, FOMC),
avec le compte à rebours, le marché en direct et la discussion. » Construit dans une branche, **pas encore montré à
l'utilisateur ni déployé**. Injecté par `python3 -I outils/comparateur/injecte.py` (ses propres lignes, juste avant les
adresses : styles avant `responsive.css`, code après tous les modules de la Communauté) ; aucune fonction `api/` nouvelle,
**aucune règle Firestore nouvelle**.

## Les salles

- **Une salle par annonce américaine forte de l'agenda de Minotor** (`pays = USD`, `impact = High` ; `slSalles`) : les
  annonces fortes à 45 min ou moins de la première d'une salle la rejoignent (`SL_GROUPE` : le communiqué de la Fed à 20:00 et
  sa conférence à 20:30 font une salle « FOMC ») ; les annonces moyennes n'en ouvrent pas. **Elle s'ouvre 30 min avant**
  (`SL_AVANT`) et **se ferme une heure après la dernière annonce** (`SL_APRES` ; une heure et demie pour la Fed, `SL_APRES_FED`).
  Quatre phases (`slPhase`) : `bientot` (le compte à rebours de l'ouverture, ni discussion ni présence, rien n'est créé), `avant`
  (ouverte, le compte à rebours de l'annonce), `apres` (« Tombée », la mesure), `fermee` (la discussion se relit, ne s'écrit plus).
- **Son nom** : les noms courts de ses annonces (`SL_NOMS` : CPI, PCE, PPI, NFP, Chômage, Salaires, FOMC, PIB, Ventes au détail,
  ISM, JOLTS…) — « Salle du CPI », « Salle du NFP · Chômage ». **Son identifiant** : `salle-AAAA-MM-JJ-HHMM`, le jour et l'heure
  **de Paris** de sa première annonce (`slIdDe`).
- **L'agenda** : celui de la cloche (`NTF_AG`), sinon du compositeur (`CM.mac`), du rail (`CMK.ag`), sinon le sien (`/api/agenda`,
  10 min au plus). Une salle sortie de l'agenda (un vieux lien) se relit d'après son document (`slDepuisDoc` : `salle.ev`).

## Où on y entre

- **« Aujourd'hui » du rail du Fil** (`cmkAnnoncesHTML` enveloppé) : à côté de « Commenter », le bouton de la salle de chaque
  annonce forte (`slAujBouton`) — rond et gris avant l'ouverture et après la fermeture, capsule « Salle » au symbole du direct en
  rouge des badges quand elle est ouverte ; sa bulle et son nom pour un lecteur d'écran (« Entrer dans la salle du CPI »).
- **Le bandeau de la Communauté** (`#sl-bande`, posé dans `#cm` avant `#soc-signal` par `slBandeMaj`, toutes les rubriques sauf
  la salle et les messages, relu toutes les 20 s, `slBandeTic`) : « Salle de marché ouverte », l'impact en barres, « CPI à 14:30 ·
  dans 12 min » (en orange) ou « tombée il y a 3 min », **Entrer** (`cm-btn` gris : l'or reste à « Publier »).
- **La notification d'un quart d'heure avant l'annonce** (`news-avant` de la cloche, `ntfContenu` et `notifAller` enveloppés) : son
  texte finit par « La salle de marché est ouverte. », un clic ouvre la salle (`notifAller('salle', ets)` → `slOuvrirEvt`). La
  notification du jour et celle de la veille mènent toujours au Mode Trading.
- **Son adresse** : `#communaute/salle/2026-11-06-1430` (`adrVue`, `adrVers`, `adrTitre` enveloppés une fois la page lue) ; le
  titre de l'onglet « Salle de marché, CPI à 14:30 — Minotor Trading ». Une rubrique sans onglet (`soc.onglet = 'salle'`, comme les
  messages) : ‹ et Échap (`cmmEchap` enveloppé : le champ se quitte d'abord) reviennent à la rubrique d'avant (`SL.avant`), en
  reculant dans l'historique quand l'entrée d'avant est celle-là (`ADR.retour = 'vue'`).

## Dans la salle (`slRendre`, une charpente gardée `SL.el` : un rendu de la Communauté la repose sans perdre le champ)

- **La tête** (`slTeteMaj`) : « Salle de marché · ouverte » (le point rouge du direct), « Salle du CPI », l'impact en barres de
  niveau du calendrier (`mtImpGlyphe`, variables `--mt-imp-*` reposées sur `.sl`), le jour et **l'heure de Paris**, la glose
  (`mtGlose`) ; à droite **le compte à rebours** (`slCompteMaj`, chaque seconde `slSeconde`) : « 17:53 » **en orange `#FF9F43`**
  (ce qui attend ; « 2 h 05 » ou « 7 jours » loin de l'ouverture), « Tombée » puis « Fermée » en blanc et en gris ;
  `role=timer`, `aria-live=off` et son `aria-label` en mots (« 17 minutes et 53 secondes avant l'annonce de 14:30 ») ; un
  changement de phase se dit une fois (`#sl-annonce`, `role=status`). Toutes les heures par `cmParisJH` (`Europe/Paris`) : le
  fuseau de l'appareil ne compte pas, les changements d'heure non plus (l'agenda donne des instants).
- **Le marché en direct** (`slMarcheMaj`) : NQ · ES en sélecteur segmenté (`role=radiogroup`, ← → Début Fin, `slSym`) ; le
  cours, sa variation **depuis l'annonce** (ou sur la séance avant elle), « lu à 14:46 » ; **la séance à la minute**
  (`api/bougies?tf=1m`, de l'ouverture à maintenant, relue toutes les 30 s ; `slGraphe`) sur un axe qui va de l'ouverture à la
  fermeture : la courbe avance ; grise avant l'annonce, puis verte ou rouge selon le prix face à celui de l'annonce, l'heure de
  l'annonce en filet, les trois mesures en points blancs ; décrite pour un lecteur d'écran. Sans bougies : la séance en clôtures
  de 15 min des cotes, et la raison. Dessous, **les autres cotes de la Communauté** (`CMK_COTES` : la variation pleine verte ou
  rouge, **la volatilité et le taux à 10 ans en gris**, `cmkTonK`), sans lien (on ne quitte pas la salle d'un clic perdu).
- **Le mouvement mesuré** (`slMesure`, `slMesureMaj`) : le prix de l'annonce = l'ouverture de sa minute (sinon la clôture de la
  minute d'avant), puis **la clôture de la minute qui finit à +1, +5 et +15 min** — en %, et en points ; seulement en bougies d'une
  minute (« non mesurable » sinon), « à 14:31 » tant que l'heure n'y est pas, « en attente du cours » tant que le cours n'est pas
  arrivé. **L'attribution, horizon par horizon** (`slGenes`) : « Aucune autre annonce ni nouvelle forte dans la fenêtre », ou
  « Pas attribué au CPI seul : … tombe aussi dans la fenêtre » — une autre annonce de l'agenda (forte ou moyenne, de n'importe quel
  pays) entre +1 min et l'horizon, ou une **nouvelle forte (rouge) du fil Minotor** qui n'est pas le chiffre de la salle ; le chiffre
  reste affiché (c'est ce que le marché a fait), sa case marquée (`.mele`, « pas attribué à la salle seule » pour un lecteur
  d'écran). **Les chiffres publiés à la même minute** (une annonce moyenne avec le CPI, deux pays ensemble) : « Publiés ensemble à
  14:30 : … Minotor ne sépare pas leur effet ». **Jamais une prévision du sens ni un verdict** : aucune lecture des news ici.
- **Les chiffres** (`slChiffresMaj`) : chaque annonce de la salle (et les américaines publiées en même temps) — Précédent, Prévu,
  **Réel** : lu dans le fil comme le Mode Trading (`mtResultat` sur le fil de la salle, `/api/fil` relu toutes les 30 s de 2 min
  avant à 20 min après, puis toutes les 5 min), « à 14:30 » avant, « en attente du chiffre » après ; « le calendrier Minotor ».
- **La discussion** (`slFluxMaj`, `slFormMaj`, `slEnvoyer`) : à droite, collée sous la barre (sur une colonne, sous 1 100 px,
  **juste après le marché**) ; `role=log` (un lecteur d'écran entend les nouveaux messages), focusable au clavier ; la photo, le
  pseudo (« Toi »), l'heure de Paris, le texte (280 caractères, `SL_MAX`) ; les messages d'un même trader à la suite se
  regroupent ; **la ligne « 14:30 · l'annonce »** sépare l'avant de l'après ; « Nouveaux messages » quand on lit plus haut ;
  Entrée envoie, un message par 1,5 s, un envoi refusé revient dans le champ et le dit ; « Retirer » son message (un admin, tous :
  la règle le permet). Sans pseudo : « Choisir mon pseudo » (Ta présence). Les 120 derniers messages (`SL_MSG_N`).
- **Les présents** (`slPresMaj`) : la pile de photos et « 2 traders présents » — ceux dont le signe de vie a moins de 90 s
  (`SL_PRES`) ; le sien toutes les 30 s tant que la page est visible (`slBattre`), tout de suite au retour d'un appareil endormi,
  effacé en quittant la salle, la Communauté ou la page (`pagehide`).
- En pied : « Minotor ne donne ni conseil ni prévision : il mesure ce que le marché a fait. Les messages sont ceux des traders
  présents. » Aucun nom de source à l'écran (« le fil Minotor », « le calendrier Minotor »). Le dictionnaire au survol ne
  souligne ni la tête, ni le marché, ni le tableau (`data-lx="non"`).

## Les données, sans règle nouvelle

- **La salle est une publication d'identifiant fixe** `posts/salle-AAAA-MM-JJ-HHMM` = `{uid (le premier entré), pseudo, texte:'',
  img:false, votes:{}, nCom:0, ouv, salle:{v:1, id, ts, ouvre, fin, nom, ev:[{id, titre, pays, impact, ts, prevu, prec}]}}`,
  **créée par le premier qui entre** dans une transaction qui ne l'écrit que si elle n'existe pas (`slEntrer`, `slTx` : celle du
  vrai SDK, `fbTx`, sinon celle de `fbFns`) — deux traders qui entrent ensemble : la transaction du second est relancée et la trouve.
  **Sans champ `cree`** : Firestore écarte d'une requête triée un document qui n'a pas le champ du tri — le Fil, les cinq
  publications écoutées en direct, le pupitre, les notifications, l'admin ne la reçoivent jamais. **Les lectures par auteur**
  (`where('uid','==',…)` : le mur, les notifications de ses publications) la rendent : la page l'écarte (`slEstSalle`,
  `slSansSalles` dans `renderCommu`, `cmChargerPosts`, `notifLire` et `cmMurCharger` enveloppés).
- **Les messages sont ses commentaires** `posts/{salle}/comments/{id}` = `{uid, pseudo, texte, cree}`, écoutés en direct
  (`onSnapshot`, `orderBy('cree','desc')`, `limit(120)` ; sans `onSnapshot`, relus toutes les 8 s) ; `nCom` n'est pas compté.
- **La présence est le vote du trader** : `votes.<uid> = {s: dernier signe de vie, p: pseudo}` (effacée par `deleteField`) — la
  règle qui laisse liker une publication (une seule clé de `votes`, la sienne) la laisse passer. Aucune notification de like : la
  salle n'est jamais dans les publications lues par la cloche.
- **Les règles publiées le permettent** (`regles/firestore.rules`, inchangé) : 22 scénarios « Les salles de marché » dans
  `regles/complet.mjs` (la créer à son nom sans `cree`, pas par-dessus, pas au nom d'un autre, pas avec des votes, pas suspendu ;
  sa présence, pas celle d'un autre, partir ; les messages ; le Fil trié ne la rend jamais, le mur par auteur si). **253 sur 253 dans l'émulateur v1.19.8** le 1er novembre 2026 (le jar et `@firebase/rules-unit-testing` installés hors du dépôt) : la requête triée par `cree` de l'émulateur n'a pas rendu la salle. Un refus
  (un membre suspendu) : « Firestore refuse d'ouvrir la salle à ton compte : la discussion se lit, elle ne s'écrit pas. »
- Un admin qui supprime un membre (`moderation.js`) efface aussi la salle qu'il a ouverte (une publication à lui) : ses messages
  restent et la salle se recrée au premier qui entre.

## Le style

Les plaques de verre de la Communauté (`--cm-teinte`, `--cm-voile`, `--cm-filet`), les titres en SF Pro Display, le compte à
rebours en orange, le vert et le rouge pour un cours qui monte ou baisse (`.cmk-pct`), le gris pour la volatilité et le taux,
l'impact en barres de niveau rouge / orange / jaune (l'exception voulue du calendrier) ; rien de natif (le champ est une capsule :
le creux des champs du site est retiré, `:is(.sl-champ input,#slc×5)`), aucune bulle `title`. **Le mode clair** : `clair.py` et
`clair.css` (« Les salles de marché » : les barres d'impact claires, l'orange accessible `#C93400`, la courbe et ses points).
Au téléphone (640 px et moins) : la tête sur deux lignes, le compte à rebours dessous, les cotes en une colonne, le tableau serré,
le bouton d'envoi rond, des cibles de 40 px. Mouvement réduit : rien ne bouge (rien n'est animé de toute façon).

## À valider avec l'utilisateur

- 30 min avant, une heure après (une heure et demie pour la Fed) ; les annonces fortes à 45 min l'une de l'autre en une salle ;
  seulement les annonces américaines fortes (pas les moyennes, ni la BCE).
- La notification d'un quart d'heure avant qui mène à la salle (et non plus au Mode Trading).
- Le mouvement mesuré sur le NQ et l'ES seulement, à 1, 5 et 15 min ; le chiffre montré même « pas attribué » (marqué) ; une
  nouvelle rouge du fil suffit à ne pas attribuer.
- Le point rouge du direct dans la tête et sur le bouton « Salle » (le rouge des badges) ; « Entrer » en gris dans le bandeau.
- La discussion ouverte à tous les membres connectés (pas seulement ses abonnés), 280 caractères, 120 messages gardés à l'écran ;
  pas de signalement d'un message (seulement « Retirer » le sien, ou par un admin).

Test : `salles.mjs` (1440 900, 390 844, 360 740, `JD_CLAIR=1`), voir le catalogue (`tests-3`) ; règles : `regles/complet.mjs`.
