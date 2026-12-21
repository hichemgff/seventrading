---
paths:
  - "outils/adresses/**"
  - "outils/tests/adresses.mjs"
---
# Les adresses des sections (`outils/adresses/adresses.js`, préfixe `adr`, état `ADR`)

Demande de l'utilisateur, 26 octobre 2026 : « je pense qu'on devrait donner une adresse à chaque section, c'est important ».
Avant, l'adresse ne changeait jamais : le bouton retour du navigateur (ou le geste retour du téléphone) sortait du site, et on
ne pouvait ni partager ni garder en favori une section. Injecté par `python3 -I outils/comparateur/injecte.py`, en tout dernier
(il enveloppe la navigation de tous les modules).

## Ce que fait le module

- **De vraies adresses** (21 décembre 2026, demande : « fais moi un vrai site map comme les SAAS professionnelle », choix
  « Vraies adresses par page ») : sous `/app`, chaque écran a son chemin (`https://www.minotortrading.com/app/statistiques`,
  `/app/compte/apex-50k`). Vercel sert `index.html` à `/app/(.*)`, en `X-Robots-Tag: noindex`, et `robots.txt` ferme `/app`.
  - `adrLire` lit le chemin après `ADR_BASE` (`/app`) ; `adrEnc` écrit `/app/<adresse>`.
  - **Un ancien lien en `#`** (`/app#statistiques`, ou un `#` tapé) s'ouvre puis prend son chemin, sur la même entrée
    (`adrDieseEnTrop` dans `adrSuivre`) ; le `#` l'emporte sur le chemin tant qu'il est dans la barre.
  - Hors de `/app` (la page ouverte ailleurs, les tests sans `JD_CHEMIN=1`), l'adresse reste après le `#`, comme avant.
  - Les liens partagés écrivent le chemin : `sphLien` (`/app/communaute/trader/<pseudo>`), le lien d'une école
    (`/app/ecole/rejoindre/<code>`). Les fichiers chargés par la page s'écrivent en absolu (`/3d/ville/`, `/3d/persos/`,
    `/ocr/`, `/pass-art/`) : en relatif, ils partiraient de `/app/compte/…`.
  - Dans le tableau ci-dessous, `#statistiques` se lit `/app/statistiques`.
- **Le retour revient à l'écran d'avant**, l'avance y retourne, une adresse tapée à la main s'ouvre.
- **Un lien ou un rechargement rouvre la section, après la connexion** :
  - avant la connexion, rien ne bouge (l'adresse attend, le titre reste celui de Google) ;
  - `enterApp` enveloppé → `adrDemarrer` → `adrAller` ;
  - un membre suspendu reste sur son écran ;
  - un compte neuf passe d'abord par l'onboarding.
- **Le titre de l'onglet** dit la section (« Statistiques — Minotor Trading », le nom d'un compte, d'une firme, d'une leçon),
  seulement une fois connecté, et jamais pendant le Mode Trading (il tient son propre titre, le compte à rebours d'une annonce).

## Les adresses

| Écran | Adresse |
|---|---|
| Tableau de bord | `#tableau-de-bord` |
| Mes comptes | `#challenges`, `#finances`, `#live`, `#demo` (selon `phaseVue()`) |
| La fiche d'un compte | `#compte/apex-50k` : le nom du compte (`nomCompte`) en minuscules sans accents, unique (`-2`, `-3`…) — **jamais l'identifiant interne** |
| Un groupe linké | `#groupe/copy-apex` |
| Discipline, Calendrier, Objectifs, Empire, Coffre-fort, Cycles, Admin | `#discipline`, `#calendrier`, `#objectifs`, `#empire`, `#coffre-fort`, `#cycles`, `#admin` |
| Statistiques | `#statistiques`, `#statistiques/marche` (`STM.vue`) |
| Comptabilité | `#comptabilite`, `#comptabilite/journal` (`CP.vue`), `#comptabilite/mois` |
| Comparateur | `#comparateur`, `#guides`, `#guides/<id de la firme>` (`cpf.vue`, `cpf.guide`) |
| Learning | `#learning`, `#learning/bibliotheque`, `#learning/dictionnaire`, `#learning/entrainement`, `#learning/lecon/<id>`, `#learning/parcours/<id>` |
| Communauté | `#communaute` (le Fil), `#communaute/salle-des-traders` (la salle des traders, note `communaute-traders`), `#communaute/explorer`, `/pass`, `/classement`, `/comparer`, `/profil`, `/messages` (`soc.onglet`) |
| Le profil d'un autre trader | `#communaute/trader/<pseudo>` (`sphAdr`, `sphAdrVers` de `sphere.js`, 7 novembre 2026 : le lien de « Partager le profil » ; titre « Communauté, <pseudo> » ; son propre profil reste `#communaute/profil` ; note `communaute-sphere`) |
| Classement → Discipline | `#communaute/classement/discipline` (les ligues), `/classement/defis` (les défis entre amis) : `lgAdr`, `lgVers`, `lgVoir` de `ligues.js` (note `communaute-ligues`) |
| Le Minotor Pass (« Le Pass » jusqu'au 7 novembre 2026 : `#communaute/pass/…` y mène toujours, remplacée) | `#communaute/minotor-pass` (la saison), `/minotor-pass/quetes`, `/minotor-pass/oracle`, `/minotor-pass/codex` ; avant le renommage : `/pass/defis`, `/pass/coffres`, `/pass/agora`, `/pass/tresor`, `/pass/succes`, `/pass/grand-livre` (`PSU.onglet`, `ADR_PS`) ; `/pass/carte` (« Ma carte ») ; `/pass/agora/marche`, `/vendre`, `/ventes`, `/offres` (le marché des traders : `PSU.ag2`, `ADR_PS_AG`, ouvertes par `psmPage` ; la vitrine des dieux et un marché coupé, `PSM_ON` à false, gardent `/pass/agora`). Depuis les cinq onglets (7 novembre 2026, note `communaute-pass-6`), chaque page garde son adresse ; `/minotor-pass/collection`, `/boutique`, `/profil` (`ADR_PS_GR`) ouvrent la page de l'onglet et prennent son adresse |
| Par-dessus la vue | `#mode-trading`, `#ma-strategie` (aussi par-dessus le Mode Trading), `#mon-profil` |

- Une adresse inconnue laisse l'écran tel quel : l'adresse redevient celle de l'écran.
- Un compte qui n'existe plus, ou `#admin` pour un membre, mène au tableau de bord.
- `#empire` montre le panneau « Bientôt disponible » tant que l'Empire est fermé (31 octobre 2026, note `empire`) : même adresse,
  même titre, le retour du navigateur inchangé (`JD_EMPIRE=0 node adresses.mjs 1440 900`).

## Comment

- **L'adresse suit l'écran** : chaque fonction de navigation est enveloppée (`env`) et demande une relecture (`adrPlanifier`,
  une seule par tour). `adrSuivre` calcule l'adresse de ce qui est à l'écran (`adrCalcul` : Ma stratégie, puis Mon profil, puis
  le Mode Trading, sinon `adrVue`).
  - La vue lue est celle que montre la page (`.view.active`) : au chargement, `currentView` dit « dashboard » alors que
    l'accueil est à l'écran.
  - Si l'adresse a changé, `adrSuivre` la pose : `history.pushState({adr:n})`, chaque entrée numérotée, et `ADR.pile[n]` garde
    son adresse.
- **Les fonctions enveloppées** :
  - la navigation : `switchView`, `applyPhase`, `openAccountPage`, `lkOuvrir`, `socOnglet`, `renderCommu`, `lrnOnglet`,
    `lrnOuvrir`, `lrnParcoursOuvrir`, `lrnRendre`, `cpVue`, `cpfAller`, `renderComparateur`, `stmVue`, `mtOuvrir`, `eqOuvrir`,
    `openSettings`, `psOnglet` et `psmPage` (les onglets du Pass et les pages du marché des traders, 31 octobre 2026 : `adrPass` dit
    l'adresse, `adrVersPass` y va — avant d'ouvrir le Pass, ou sur place) ;
  - les retours (`'vue'`) : `closeAccountPage`, `lkFermer`, `lrnFermerPage`, `cmxQuitter` ;
  - ce qui se ferme par-dessus (`'ov'`) : `mtFermer`, `eqFermer`, `closeSettings`.
- **Revenir** (un « Retour », Échap qui ferme le Mode Trading…) : quand l'entrée d'avant a déjà cette adresse, `history.back()`
  (`ADR.recule` jusqu'au `popstate`, 900 ms au plus). Sinon :
  - après un retour de vue, une entrée de plus ;
  - après une fermeture par-dessus, la même entrée remplacée.
- **Le retour du navigateur** (`popstate`, et `hashchange` pour une adresse tapée) → `adrSurNav` → `adrAller` :
  - ferme ce qui est par-dessus et que l'adresse ne demande pas ;
  - puis pose l'écran : `adrVers`. Pour une fiche, `applyPhase(jdSectionDe(compte))` d'abord (`openModal` lit `acc[currentPhase]`),
    puis `openAccountPage`.
  - Idempotent : rien ne bouge si l'écran a déjà cette adresse. Le guide d'une firme rouvert par le retour ne recompte pas la
    visite (`cpfCompter`).
- **La visite guidée et l'onboarding** (`html.tu-actif`, `html.ob-actif`) changent de vue tout seuls : l'adresse ne bouge pas
  pendant qu'ils tournent (`ADR.gele`), puis se remet à l'écran sur place, sans entrée de plus.
- **Une nouvelle vue** (`view-xxx`) ou une nouvelle rubrique se donne une adresse ici :
  - `ADR_VUES` (et son titre dans `ADR_TITRES`) ;
  - son sous-état dans `adrVue` et `adrVers` ;
  - sa fonction de navigation dans la liste des enveloppes ;
  - `adresses.mjs` la vérifie.

## Pas encore fait (à voir avec l'utilisateur)

- **Ce qui s'ouvre par-dessus sans adresse** (une feuille, une fenêtre `jdAlerte`, la publication en grand de la Communauté, le
  lecteur des Replays) : le retour du navigateur change l'écran dessous sans les fermer.
- **Les sous-états fins n'ont pas d'adresse** :
  - la période des Statistiques, le mois du Calendrier, une conversation des messages, le profil d'un autre trader ;
  - les onglets de l'admin et la vue en 3D de l'Empire ;
  - dans Mode Trading et Ma stratégie, leurs écrans intérieurs (le chemin, la fiche d'un voyant).

Test : `adresses.mjs` (1440 900, 390 844 ; `JD_CHEMIN=1` sert la page à `/app` et vérifie les chemins, un `#` resté dans la
barre échoue), avec un Firestore simulé, connexion par le vrai `enterApp` :
- l'adresse qui attend la connexion, puis la section ouverte et son titre ;
- le menu, le retour et l'avance sur toute la tournée ;
- les quatre phases ;
- la fiche : son nom lisible, « Retour » qui recule, une adresse tapée (un autre compte, un live, un compte démo, un compte qui
  n'existe pas) ;
- un groupe linké ;
- le Mode Trading (Échap, avance, retour), Ma stratégie par-dessus lui puis seule, Mon profil ;
- les rubriques : le marché, la comptabilité, les guides, une leçon, la Communauté et sa sortie ;
- le Pass et ses onglets (l'adresse et le titre, le retour, l'avance, une adresse tapée), les pages du marché des traders (vendre, les
  offres, le retour de page en page, la vitrine, le retour du Trésor), un rechargement sur `#communaute/pass/coffres` et sur
  `#communaute/pass/agora/marche` ;
- une adresse inconnue, `#admin` pour un membre ;
- la visite guidée (aucune entrée de plus) ;
- un rechargement ;
- un compte neuf (l'onboarding d'abord).
