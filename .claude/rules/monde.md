---
paths:
  - "outils/monde/**"
  - "3d/**"
  - "api/meteo.js"
  - "outils/tests/monde.mjs"
  - "outils/tests/monde-sens.mjs"
  - "outils/tests/monde-grec.mjs"
---
# Le monde Minotor, le jeu de l'Empire

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

**Fermé pour l'instant, rien d'effacé** (demande de l'utilisateur, 31 octobre 2026) : tant qu'`EMP_DISPO` est faux
(`outils/empire/bientot.js`, note `empire`), `m3Ouvrir` et `mdOuvrir` n'ouvrent pas le monde (on arrive sur le panneau « Bientôt
disponible » de la vue Empire) ; ses tests tournent avec l'Empire ouvert (`base.mjs` pose `window.JD_EMPIRE=true`).

### Le monde Minotor, le jeu de l'Empire (`outils/monde/`)

Avec le nouveau design, « Entrer dans l'empire en 3D » (`m3Ouvrir`) ouvre **un nouveau monde** (`mdOuvrir`, `#md`, z-index 2150) ;
l'ancien monde 3D (`m3*`) ne sert plus qu'à l'ancien thème. Choix de l'utilisateur : « un vrai jeu, parfait », **réaliste** (« va loin
dans le détail » : constructions, eau, ciel, temps, sol), des constructions **logiques** (jamais sur une pente), **nager**, une **nuit où
l'on voit bien** (« on voit pas bien »), un **open world** où les traders se croisent, des **skins débloqués par le niveau** ; puis un **sol
sans défaut**, **les logos des firmes partout**, et du sens (missions liées au trading, ton empire raconté, embellir sa cité, défis entre
traders). Le 11 octobre 2026, l'utilisateur a choisi **la Grèce antique**, dans l'univers de la marque (le Minotaure) : la ville moderne,
les voitures et les yachts d'avant sont remplacés par **une cité antique** (maisons blanches et ocre à tuiles, palais minoens, stoas,
temples, agora, théâtres, voies dallées, braseros, ponts de pierre en arches, port antique), **Cnossos et le Labyrinthe du Minotaure**,
**le temple de chaque firme** (logo au fronton), **des chevaux et des chars**, **des trières, des galères et des barques**, **des skins de
héros**, des textes au fil du mythe (le challenge = ton Labyrinthe, la Discipline = ton fil d'Ariane), **les Travaux** (missions) et
**les Jeux** (défis) ; puis (« va sur Internet pour être le plus performant en design et en jeu », 14 octobre 2026) **de vraies
statues grecques** (les moulages scannés du musée national du Danemark, domaine public), **le fil d'Ariane** (le jour où ton bilan de
Discipline est fait, un fil rouge te guide dans le Labyrinthe), **des cyprès**, la frise et la double hache de Cnossos. Aucun son,
aucun confetti. Fichiers (injectés après le Mode Trading par `python3 outils/comparateur/injecte.py`,
dans l'ordre terre, bati, ville, rue, montures, sol, nature, eau, mer, ciel, perso, jeu, reseau, enseignes, missions, empire, deco,
defis, statues, ariane). **La page de l'Empire** (`outils/empire/`) lit `MD_SKINS`, `mdFaits`, `mdNiveau`, `mdOr`, `mdmEtat`, `mdmListe`, `mdmDuMonde`,
`MD_CROCHETS.fermer` : garder ces noms et leurs signatures.
- `monde-terre.js` — **un archipel identique pour tous** (`mdPlanMonde`) : **Cnossos** au centre (`W.hub`, `MD_HUB_R` 140 m), une île par
  prop firm du comparateur (rangées par identifiant, `MD_ILE_R` 110 m, anneau `MD_ANNEAU` 465 m), un pont de la cité à chaque île, des
  passerelles entre voisines, trois pontons au port de Cnossos (34 m). **Urbanisme** : Cnossos **en étoile** (`MD_ETOILE` : l'agora et le
  Labyrinthe au centre, deux boulevards circulaires, une avenue par pont, des îlots de palais, un quai à pic) ; chaque île **en damier**
  (`mdUrbanisme` : pas de 35 m = îlot de 27 m + rue de 8 m, trottoirs de 2,5 m à 15 cm de haut `MD_TROT_H`, le temple de la firme sur sa
  place, une avenue vers le pont), la nature autour (plage, talus, colline). Les parcelles (`lots`, quatre de 11 × 11 m par îlot, 36 à 44
  par île, 72 à Cnossos) sont aplanies (`mdHaut` : fondations exactement de niveau) ; `mdSolMarche` (le trottoir compris) pour la marche.
  `mdPeupler` : les comptes du trader sur l'île de leur firme (`cpfPfTrouver`) ; île pleine = les plus vieilles ruines déblayées,
  comptées par **le mémorial** de la place (`W.memoriaux`). **Les trottoirs du bord de la ville** (`U.bandes`, rectangles en (u, v)) :
  une rue sans îlot d'un côté a quand même son trottoir à bordure, les carrefours du bord sont bordés et leurs angles refermés ; rien ne
  se chevauche ; `mdTrottoir` et `mdDistVille` les connaissent.
- `monde-ville.js` — **la cité, faite en code** (plus aucun kit d'immeubles) : des pièces (`MdbP` : listes `tj` toujours, `pr` de près,
  `lo` de loin ; formes `mdvGeo`) posées en instances (`MdInst`, par groupes de distance, `MDV_PRES` 52 m). **Les maisons** (`mdbMaison` :
  enduit blanc ou ocre `MDV_ENDUITS`, toit de tuiles à quatre pans, volets peints, parfois un portique, une échoppe à auvent, un balcon de
  bois) ; à Cnossos **les palais minoens** (`mdbMinoen` : colonnes rouges évasées vers le haut — en enduit mat, comme celles de la colonnade
  de l'agora : peintes en marbre, elles brillaient comme du plastique —, toits plats, terrasses à pergola) ; au
  premier rang des îles, **des stoas** (`mdbStoa` : portique dorique, boutiques sous le portique, deux hermès aux bustes d'Homère et de
  Socrate — `monde-statues.js` —) ; sur chaque île (si un îlot entier y est libre), **un théâtre** sur un
  îlot entier loin de la place (`mdvTheatreIle`, `mdbTheatre` : cavea de neuf gradins de pierre blanche `MDV_TH`, murs de soutènement,
  orchestra et son autel, proskénion à colonnes, skéné tournée vers la place ; on entre dans l'orchestra par les parodoi) ; **le temple de
  chaque firme** sur sa place (`mdvTempleFirme` : périptère dorique 6 × 9, frise à triglyphes, logo au fronton `mdvLogoFronton`, lumineux la
  nuit) ; **Cnossos** (`mdvCnossos`) : **le Labyrinthe** (`MD_LAB`, `mdLabPlan` : sept anneaux de murs, un seul chemin de l'entrée à la salle
  du centre, `S.labyrinthe`), **le Minotaure de bronze** au centre (`mdMinotaure`), les braseros du feu sacré, les tas d'or du trésor, la
  colonnade circulaire de l'agora (coupée au droit des avenues). **Un compte = un édifice** (`mdSpecCompte`) : challenge en cours = chantier
  (les colonnes montent tambour par tambour avec la progression, échafaudage, chèvre à poulie, roue à cage, blocs à terre), validé = temple
  achevé et son étendard vert, financé = temple à quatre colonnes, financé qui a payé = **temple doré** (chapiteaux, acrotères, boucliers et
  étendard d'or), live = **tholos de porphyre**, cramé = **colonnes tombées**. `S.edifices` (une ligne par édifice, sa `sorte`, `n` parcelles).
  **Les matières** (`mdVilleMats`, clés de shader regroupées : peu de programmes) : textures Poly Haven (enduit, tuiles, pierre de taille,
  pierre blanche, maçonnerie, bois, voie, dallage) plaquées en coordonnées locales (`mdvTexMat`, nuances, pied des murs sali), marbre aux
  veines discrètes (`mdvMarbre`) et **fûts cannelés** (vingt cannelures en relief calculé, effacées au loin et quand elles ne couvrent plus
  quatre pixels : sinon elles moirent), bronze patiné, porphyre, fenêtres qui luisent la nuit ; uniformes `MDV_U` (nuit, temps, pluie qui
  mouille `mdvMouille`). Les flammes (`feu`, `feuSacre` qui brûle aussi le jour) : mélange normal, jamais additif (elles blanchissaient).
  **Piège de three r128** : une matière qui prend une teinte par exemplaire (`MDV_TEINTE` : `instanceColor`) ne se partage jamais avec
  des instances sans couleur — three ne recompile pas pour elles, la première dessinée impose son programme à l'autre (les colonnes
  rouges de l'agora devenaient blanches) : leur donner leur matière, ou une couleur d'instance à 1.
- `monde-rue.js` — **les voies dallées** de basalte (`voie`), trottoirs à bordure, places et quai dallés, **ponts de pierre en arches**
  (`mdPonts`), **les braseros** sur colonne de bronze à la place des lampadaires (`mdLampadaire`, `S.lumieres` : ils éclairent la nuit ;
  près de 1 800 dans l'archipel : au loin, vasque et flamme à six pans et sans ombre, `mdvTLoin` — une instance qui porte ombre est
  dessinée une seconde fois dans la carte des ombres, où qu'elle soit), les
  arbres d'alignement, bancs, fontaines ; les bornes où sont attachées les montures (`mdBordRue` → `mdvhGarer`) ; **la circulation**
  (`MdTrafic` : cavaliers et chars **à droite**, ils tournent aux carrefours, s'arrêtent devant le joueur et derrière une monture laissée
  sur la chaussée — `laisse`, `mdvhDemiL` : jamais l'un dans l'autre —, puis la **doublent par la gauche** quand la voie d'en face est libre
  sur 42 m, `c.dep`, `c.decC` ; un coincé loin de tout regard passe). Les braseros d'une avenue qui mène à une firme sont notés dans
  `S.lampesBan` pour ses bannières.
- `monde-montures.js` — **les chevaux et les chars** (choix de l'utilisateur : « on remplacera les véhicules par des chevaux, des
  chars ») : le cheval de `3d/ville/cheval.glb` (« Horse » de Nicole Harris, **CC BY 4.0, crédits obligatoires**), que le jeu anime lui-même :
  le pas, le trot, le galop, la course et l'arrêt (`MDCH_ALLURES`, `mdchCuire` : calculés sur ses 36 os puis **cuits en poses** dans une
  texture, lue par le shader — un dessin pour tous les chevaux, `MdChevaux` : près, loin, tapis, ailes), l'allure suit la vitesse
  (`MDCH_SEUILS`, `mdchAvancer`), les sabots restent au sol ; les robes (`MDCH_ROBES` : bai, alezan, noir, gris pommelé, isabelle, blanc,
  pie, Pégase) et les tapis de selle (`MDCH_TAPIS`, teintures antiques) peints par le shader ; **les ailes de Pégase** (`mdchAiles` : plumes
  dessinées une à une, rémiges écartées au bout) ; **les chars** faits en code (`MDCH_CHARS`, `MdChars` : char de course, bige, char de
  guerre, quadrige, char d'apparat ; caisse, roues qui tournent, timon, joug, chevaux attelés `D.xs`). Le catalogue `MDVH_CAT` (débloqué par
  les faits du trader comme les skins : bai, alezan et bige d'emblée ; noir et char de course à 10 séances ; gris et char de guerre au premier
  challenge validé ; isabelle et quadrige au premier financé ; blanc au premier payout ; pie à 5 journées vertes ; char d'apparat à 5
  payouts ; **Pégase** au premier live), `MDVH` (`mdVehiculesCharger`, `mdvhIds`). Attachées le long des trottoirs (une borne, un obstacle
  `mdvhObstacle`) ; `E` à côté (`mdvhProche`, `mdvhMonter`) ou « Mes montures » (`mdVehiculesOuvrir`, `#md-b-vh`, `mdVehiculeAppeler`).
  **Mener** (`mdConduire`) : Z / S presser et retenir, Q / D tourner (un cheval pivote à l'arrêt, un char tourne large), Maj au galop, Espace
  halte ; jamais dans l'eau ni sur un ponton, un char pas sur une passerelle (`mdvhSol`) ; chocs contre édifices, arbres, braseros,
  montures ; le cavalier assis sur le dos qui monte et descend (`mdvhSiege`, geste `moto` de `mdPoseConduite` : mains aux rênes
  `mdvhPoignees`, jambes le long des flancs), le cocher debout dans la caisse (geste `char`) ; plaque `#md-vh` (allure, km/h) ; `E` descend
  (`mdvhSortir`), la monture reste là ; la nuit, ta monture porte une lanterne (`C.phares` de `monde-ciel.js`). **Les PNJ** (`mdPnjInit`,
  `mdPnjFrame`) : 10 cavaliers et cochers (6 au doigt) aux tenues variées sur les montures de la circulation les plus proches ; au-delà,
  **des cavaliers figés** cuits en statues (`mdcavCuire`, `mdcavFrame`) : jamais une monture sans personne.
- `monde-sol.js` — le relief texturé (Poly Haven, CC0, `mdSolMat`) : sable mouillé au bord de l'eau, herbe et prairie mêlées, roche sur
  les pentes (projetée sur trois axes), neige ; le quai de pierre (`mdQuai`, la pierre de la cité), le fond de la mer. **Sans répétition ni
  flou** : chaque texture est lue deux fois (tournée, à une autre échelle) et mêlée par un bruit lent (`mdAT`, normales ramenées `mdATn`),
  le détail fin reprend de près (`prS`, moins de 24 m), les UV du relief sont les coordonnées du monde ; le reflet du ciel y est plus fort
  (`envMapIntensity` 1,5) ; un sommet plat reste en herbe. Le fond de la mer (−14,3 m) a la teinte du sable profond des pentes.
- `monde-nature.js` — les arbres du kit Stylized Nature (CC0) en trois niveaux (`MdForet` : le modèle complet à moins de 32 m, allégé
  à moins de 95 m, au loin un portrait peint au chargement `mdnPortraits`, toujours tourné vers la caméra), buissons, rochers ; l'herbe et
  les fleurs autour du joueur (`MdHerbe`). **Bien posés** (`mdSolMin`, centre et six points). **Les feuilles mortes** (`mdFeuilles`) sous les
  platanes, selon le mois (`MDN_SAISON`). `MdForet` garde de la place pour les arbres plantés en embellissant (`MDD_RESERVE`). **Le
  cyprès de Méditerranée** (`mdnCypresPreparer`, fait en code, aucun kit libre n'en a : une flamme vert sombre en touffes — creux plus
  sombres peints dans les sommets, relief calculé de près, matière `cypres` —, un tronc court ; « Cypres » et « Cypres_loin » rejoignent
  `MDV.pieces` et `MDN_TYPES`, son portrait lointain compris — le shader des portraits compte les essences) : un arbre de rue sur deux
  (`mdArbreVille`), toute l'allée du pont, les quatre angles de la place du temple (il l'encadre sans le cacher), des bosquets sur le
  plateau, le cyprès de la boutique. **Le pin parasol** (« PinParasol », même fabrique : un long fût nu qui penche, une branche vers chaque
  touffe du tour, la couronne plate en nuage de sept touffes — une au milieu, six autour, bombées dessus, presque plates dessous) : la
  promenade du quai de Cnossos et des bosquets du plateau. Aperçu rapide d'une essence faite en code, sans tout le monde : charger
  `three.min.js` et `monde-nature.js` (avec `var MDV={pieces:{}}`) dans une page vide, `mdnCypresPreparer()`, rendre `MDV.pieces[…]`.
- `monde-eau.js` — la mer : carte des fonds photographiée d'en haut au chargement (`mdEauFonds`), turquoise sur les hauts-fonds, bleu
  nuit au large, écume au bord, trois houles portées par le vent réel, reflet du ciel selon Fresnel, ronds de pluie ; profondeur lissée
  (`mdProf`), écume continue (`mdEn`), **le trajet du regard** (`chem` : l'eau s'opacifie selon la longueur d'eau traversée), l'eau
  s'efface au ras du sable (`rive`).
- `monde-mer.js` — **nager et tenir la barre** (choix de l'utilisateur). Le sol sous les pieds : `mdSolPied`. **Nager** : depuis une plage
  (on marche tant qu'on a pied, `P.mouille` ; on nage au-delà de `MD_NAGE_PROF` 1,15 m) ou d'un quai, d'un ponton (éclaboussure
  `mdEclabousser`) — jamais par-dessus le garde-corps d'un pont ; en surface (`MD_NAGE_Y` −1,05 m, `MD_NAGE_Y_PLACE` −1,32 m sur place), 2 m/s
  (3,2 avec Maj), sous les ponts, jusqu'au large (`mdNageR`) ; on ressort sur une plage ou un ponton (moins de 1,35 m) ; les coques
  repoussent le nageur (`mdBateauxRepousse`). **La barre** : `E` à côté d'un navire du port (`mdBateauProche`, `mdBarrePrendre`), debout au
  poste du timonier entre les deux rames-gouvernails (`mdBarrePoste`, donné par le navire) ; `mdPiloter` : rameurs et marche arrière,
  barre qui ne mord qu'en avançant, dérive, assiette, houle, sillage ; les rames battent selon la vitesse ; `mdBateauBloque` : ni haut-fond
  (tirant d'eau du navire, `mdBateauC`), ni pont, ni ponton, ni autre navire, ni le large ; plaque en nœuds. `E` lâche la barre
  (`mdBarreQuitter`) : sur un ponton ou un quai bas, sinon on plonge ; le navire dérive jusqu'à s'arrêter (`mdBateauxLibres`).
- `monde-ciel.js` — **le ciel de Paris** : soleil et lune à leur vraie place à l'heure de Paris (éphémérides), ciel physique (three.js
  Sky), nuages qui passent avec le vent, étoiles, lune et sa phase ; **la météo réelle** (`api/meteo.js` : MET Norway, secours Open-Meteo,
  cache 10 min) — pluie, neige, orage et éclairs, brouillard ; le sol se mouille, la cité s'allume la nuit. **Le reflet du ciel**
  (`C.envSc` → PMREM) est **un seul shader opaque** (encodé en RGBE : un objet transparent y écraserait l'exposant — n'y jamais mettre de
  transparent). **L'ombre du jour** : la clarté du ciel (`C.hemi`) éclaire ce qui est à l'ombre. **La nuit lisible** (choix de
  l'utilisateur) : la lune, sinon la clarté du ciel nocturne (`C.cielHaut`), une ambiance bleutée, le sol des rues qui renvoie une lumière
  chaude (`C.solNuit`), **la lueur de la cité** dans le ciel (`C.cielU`, `uCielNH`, `uCielNZ`) et dans le reflet (`uNuitH`, `uNuitZ`) ; **les
  lampes vraies** (`mdcLampes*`) : les 6 braseros les plus proches (4 au doigt) éclairent pour de bon (des `PointLight` qui passent d'un
  brasero à l'autre en fondu) et **la lanterne** de ta monture (`C.phares`, une `SpotLight` chaude) — elles n'existent que la nuit (les
  ajouter recompile les matières, une fois au crépuscule) ; les halos au sol (`l.halo`) sont hors du tone mapping. Réglages (puce de la
  barre du haut, `mdCielOuvrir`) : Heure de Paris / Toujours le jour, Météo de Paris / un temps choisi (`localStorage` `jd-monde-ciel`).
- `monde-bati.js` — **les navires de l'Antiquité, faits en code** (`MDNAV_TYPES`
  — `MDN_TYPES` est pris par la nature —, `mdnFaire`, `mdNaviresFaire` → `MDB`) : la **trière** (36 m, trois rangs de rames, éperon de bronze, yeux peints, acrostole, aphlaste,
  ornements d'or : une par payout, 9 au plus), la **galère** (24 m, un rang), le **navire marchand** (17 m, sous voile, cou de cygne,
  amphores sur le pont), la **barque** (7 m) ; la coque lissée station par station (`mdnForme`, `mdnCoqueGeo` : poix noire, bande peinte,
  tonture), la voile de lin au taureau de Minotor (`mdnVoileTex`), **les rames qui battent** (`M.rame` : pivot `aPiv`, `aRame` par navire,
  `mdnRame`). Dessinés en instances (`mdFlotteInstances`, `mdFlotteSync`) avec leurs matières à eux (`mdnMats`), un pavillon en tête
  de mât qui flotte au vent de Paris.
  Placement (`mdFlotte` de `monde-jeu.js`) : galères et barques à couple des pontons, puis une baie par navire entre deux ponts.
- `monde-perso.js` — **de vrais personnages** (choix de l'utilisateur) : modèles animés CC0 de Quaternius (`3d/persos/`), un squelette de
  65 os, visage, yeux, cheveux, tenues texturées, animations re-ciblées au chargement (`mdCibler`) ; `mdPerso(skin, app)` (le bonhomme
  d'autrefois `mdPersoSimple` en secours) ; jamais détruire ses géométries ni ses matières partagées (`mdPersoJeter`). **Allures**
  (`mdAnimerReel`) : repos, marche, jogging, sprint (les pieds ne glissent pas, `MD_ALLURE`), envol, air, réception ; immobile 9 s : bras
  croisés, téléphone ou discussion. **Gestes** : saluer (`mdSaluer`), bravo, danser ; en selle (`mdPoseConduite`), debout dans un char.
  **12 skins de héros** (`MD_SKINS` : `id` inchangés — recrue, apprenti, conquerant, finance, premier, serie5, marchand, serie10, live,
  chevalier, roi, minotaure — ; noms affichés : Citoyen, Éphèbe, Hoplite, Stratège, Thésée, Coureur d'Olympie, Armateur, Achille, Pythie
  de Delphes, Héraclès, Minos roi de Crète, Minotaure) ; leurs attributs faits en code : **casque corinthien** à cimier (`mdCasque`),
  **couronne de laurier** (`mdLaurier`), **bouclier rond et lance** dans le dos (`mdBouclier`), **peau du lion de Némée** et massue
  (`mdLion`), cape (`mdCape`), couronne (`mdCouronne`), cornes (`mdCornes`), aura, teintures (`mdTeinter`). **L'apparence** : corps Homme /
  Femme et 4 teints (`MD_TEINTS`), gardés dans `users/{uid}.monde` (`skin`, `corps`, `teint`). **Les faits** du trader (`mdFaits`) et **le
  niveau** (`mdNiveau`). « Ton personnage » montre un **portrait 3D** de chaque skin (`mdPortraits`).
- `monde-jeu.js` — la construction (`mdConstruire`, `renderer.compile` pendant le chargement), le rendu (ACES, soleil et ombres qui
  suivent le joueur, résolution qui s'adapte `mdQualite`), **marcher** (ZQSD / WASD / flèches, Maj, Espace, souris, pad au doigt ;
  `mdMarche` : ni dans un mur, ni sur une pente trop raide, glisse le long des obstacles, entre dans l'eau et nage ; 4,8 m/s, 7,6 avec Maj ;
  caméra commune `mdCamSuivre`) ; `mdFrame` : en selle `mdConduire`, à la barre `mdPiloter`, sinon `mdMarche` ; `E` (`mdInteragir`) :
  descendre, lâcher la barre, monter, prendre la barre, la fiche ; **la vue du ciel** (clic sur une île, « Marcher ici » `mdDescendre`,
  arrivée au pied du pont `mdArrivee`) ; **étiquettes** (`mdEtiquettesFrame` : aucune ne se chevauche, cachées derrière le relief ou un mur,
  jamais sous l'interface — `mdZonesUI`) ; mini-carte (le logo de chaque firme sur son temple) ; « Ton personnage » (`mdSkinsOuvrir`), « Les
  traders dans le monde » (`mdJoueursOuvrir`) ; « Les commandes » (`mdAideBascule`) porte **les crédits** (Quaternius et Poly Haven CC0 ; le
  cheval CC BY 4.0 ; météo MET Norway) et « Revoir le guide ». **Les crochets des modules** (`MD_CROCHETS`, `mdCrochets`) : `construit`,
  `pret`, `image`, `touche`, `echap`, `fermer`. Échap ne se lit qu'à l'appui.
- Le relief : une grille par île, à la taille de **toute sa pente sous-marine**, à la hauteur de cette île seule (`mdHautIle`), sans les
  carrés posés sur le fond (un plan à −14,3 m). Tout le décor reflète le ciel (`S.env`, refait quand le soleil a bougé ou que les nuages
  ont changé).
- `monde-reseau.js` — **l'open world** : présence dans `monde/{uid}` (`p` pseudo, « Un trader » pour un profil privé, `s` skin, corps et
  teint en un seul champ `mdSkinCode` « roi.f2 », `x y z r` — en selle ou à la barre, la place et le cap de la monture ou du navire —, `g`
  geste, ou `v:<monture>.<couleur>.<vitesse>` en selle (`mdvhCode`, `mdvhAutre` : la monture dessinée, le personnage dessus),
  `b:<navire>.<vitesse>` à la barre (`mdBarreCode`, `mdBarreAutre` : chez les autres, ce navire du port quitte son quai et suit), `nage` /
  `flotte` dans l'eau ; `t`, `v`), une écriture par seconde au plus en mouvement, un battement toutes les 12 s, effacée en quittant ;
  écoute de la collection (`onSnapshot`) ; plus de 45 s sans nouvelles = parti ; animés à plein régime de près, pas hors de l'écran ni
  au-delà de 260 m. Sans la règle, le monde reste jouable seul (`reseauKo` : « La salle commune n'est pas encore ouverte »). **Règle Firestore
  (publiée le 14 octobre 2026)** :

```
match /monde/{uid} {
  allow read: if connecte();
  allow write: if connecte() && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['p','s','x','y','z','r','g','t','v']);
  allow delete: if connecte() && request.auth.uid == uid;
}
```
- `monde-enseignes.js` — **les logos des firmes dans le monde** (choix de l'utilisateur) : chaque île porte les couleurs de sa firme
  (`jdFirmeCouleur`) — à Cnossos, au départ de chaque avenue, une **stèle « Avenue … »** (`totems`) ; des **bannières** aux braseros de
  cette avenue, du pont et de l'avenue de l'île (`S.lampesBan` : étendards de laine à grecque crème et frange, deux faces, une potence) ;
  sur le pylône de chaque pont, le **médaillon** de la firme ; au bout du pont, **les propylées** au-dessus de l'avenue (« Bienvenue chez … »
  côté pont, « À bientôt » côté ville ; `portiques`), posées là où leurs colonnes tombent sur les trottoirs (`mdeLibre`, `mdeArbre`) ; sur la
  place, le logo en **mosaïque** devant le temple. Propylées, stèles et médaillons s'éclairent la nuit (`uNuit`). Les logos du comparateur
  sont posés sur une tuile sombre comme sur le site (`mdeTuile`) ; chaque sorte d'enseigne = un atlas et un seul dessin pour toutes les
  firmes (`mdeAtlas`, `mdeMatiere`, case par exemplaire `aCase` ; atlas plus légers au doigt, `MDE_K`). `S.enseignes` : `portiques`,
  `totems`, `medaillons`, `mosaiques`, `cases`, `matBan` (les étendards d'embellissement la reprennent).
- `monde-missions.js` — **les Travaux** (les missions ; choix de l'utilisateur : « liées au trading »). Ils récompensent les **bonnes
  habitudes, jamais la prise de risque** : rien ne demande de trader, de gagner ni de prendre plus de positions ; un Travail « si tu
  trades » ne compte que les jours tradés. Chaque jour (`MDM_DEF`, lus dans les données — `mdmContexte`) : « Consulte l'oracle » (l'équation
  du risque, `rituals[jour].posee`), « Suis le fil d'Ariane » (le bilan de Discipline, `dscTenu`), « Ne lâche jamais le fil » (toutes les
  règles, `dscParfait`), si tu trades : « Hors de portée du Minotaure » (sous la perte max du jour, aucun compte cramé) et « Grave ta
  séance » (la note), « Écris sur la tablette » (le mot du jour) ; chaque semaine : trois oracles, quatre soirs au fil, **le repos du héros**
  (étiquette « Repos »), le conseil des sages (« Revue »), en bonus la toison d'or (un payout reçu) ; **deux Travaux du monde** par jour, les
  mêmes pour tous (`mdmDuMonde`) : trois propylées, 2 km à cheval ou en char, 150 m à la nage, la barre d'une galère, 3 îles, les trois
  gestes, le tour du Labyrinthe, **la traversée du Labyrinthe** jusqu'au Minotaure (`c.lab`), une épreuve des Jeux — comptés à chaque image
  (`mdmFrame`). Ils rapportent **de l'XP** (`mdFaits` → `xpM`, ajouté par `mdNiveau`) et **de l'or** (`mdOr` : 1 pour 25 $ de payouts reçus,
  plus celui des Travaux, moins ce que coûte la cité) ; bandeau sobre `#md-toast` (« Travail accompli », « Niveau N »). Le **suivi** en
  haut à gauche (`#md-mis`, replié sous 720 px, `localStorage` `jd-monde-mis`) ; « Y aller » (`mdmAller`). Données :
  `users/{uid}.monde.mis` = `{j, f, s, fs, c}`, `monde.xp`, `monde.or`.
- `monde-empire.js` — **ton empire raconté, au fil du mythe** : le **guide d'arrivée** (la première fois, `monde.guide`) — six étapes,
  la caméra vole vers ce qu'elles racontent (Cnossos et le Labyrinthe ; une île = une prop firm, ses propylées et son temple ; un compte =
  un édifice : le challenge est ton Labyrinthe ; une trière = un payout ; le mémorial ; les Travaux, l'or et les Jeux, la Discipline ton fil
  d'Ariane). Le **panneau « Ton empire »** (`#md-b-empire`, `mdEmpireOuvrir(onglet)`) : **Empire** (quatre chiffres, la légende de la cité,
  tes comptes île par île, « Y aller » devant l'édifice `mdEmpireAller`, la fiche), **Les Travaux**, **Embellir**, **Les Jeux**.
- `monde-deco.js` — **embellir sa cité** avec l'or : la boutique antique (`MDD_CAT`, `mddPiece` pour les pièces faites en code) — massif,
  buisson, jarre fleurie, amphores, rocaille, platane, cyprès, banc de marbre, brasero (il éclaire la nuit), hermès, étendard de la firme,
  autel des offrandes (son feu sacré), fontaine, colonne votive, le sceau Minotor, **ta statue de bronze** (`mdStatue`) ; les plus beaux
  s'ouvrent avec les réussites. **Les quartiers** (`MDD_QUARTIERS`) : les rues de tes îles d'emblée, leur nature dès un challenge validé,
  Cnossos dès le premier payout. **Placer** (`mddChoisir`, `mddZone` : jamais sur la chaussée, dans l'eau, sur la plage, en pente, ni sur
  un autre objet), R pour tourner, Entrée pour poser, Échap pour annuler ; **ranger** rend l'or. Données : `users/{uid}.monde.deco` =
  `[{t, x, z, r}]` (80 au plus, `MDD_MAX` ; les identifiants d'avant restent valables).
- `monde-defis.js` — **les Jeux** : cinq épreuves contre la montre (`MDF_DEFIS`, identifiants d'avant gardés), **la même monture pour
  tous** : la course de chars (`cite-auto`, en char de course autour du grand boulevard de Cnossos), la course à cheval (`cite-moto`, sur un
  cheval bai), le sprint du pont (en char, de l'agora aux propylées d'une île), la régate du port (à la barre d'une galère, six bouées), la
  traversée à la nage. Des portes balisent le parcours (`mdfPortesPoser`) ; le chrono part à la première, quitter sa monture, la vue du ciel
  ou Échap abandonne ; un temps trop court n'est pas retenu (`min`). Records dans `users/{uid}.monde.rec` (et `recM`), publiés dans
  `defis/{uid}` (`mdfPublier`) ; le classement du mois dans l'onglet Les Jeux ; **le meilleur temps du mois de chaque épreuve a sa statue
  de bronze** dans l'allée des champions, au bord du port (`mdfStatues`). **Le départ des Jeux** (`mdfDecor`, crochet `construit`, à la
  première porte de la course de chars, `S.jeuxDepart`) : la ligne de départ de marbre en travers du grand boulevard, les bornes de
  virage (trois cônes sur un socle) de part et d'autre, le trépied de bronze promis au vainqueur. Sans la règle, les records restent à soi. **Règle Firestore
  (publiée le 14 octobre 2026)** :

```
match /defis/{uid} {
  allow read: if connecte();
  allow write: if connecte() && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['p','s','t','m','tm','u']);
}
```
- `monde-statues.js` — **les statues de la cité** (demande de l'utilisateur : être « le plus performant en design ») : treize moulages
  d'œuvres grecques du musée national du Danemark (SMK, collection royale des moulages, scannés et versés au domaine public), allégés
  par `outils/monde/antique/statues.mjs` (`3d/ville/statues.glb`, ≈ 620 Ko : de 3 000 à 9 000 triangles chacune et une version
  lointaine) ; `mdStatuesCharger` (au chargement du monde : sans elles, la cité n'en a pas) les remet en flottants (`mdstAplatir` : r128
  ne dénormalise pas) et les range dans `MDV_GEOS` (« st-<id> », « st-<id>-loin ») ; `MDST_DEF` = leur matière (le bronze pour celles qui
  en étaient : Poséidon, le Discobole, le Doryphore, Athéna ; le marbre pour les autres), leur nom et leur plaque. `mdstPoser` : un
  socle de marbre gris de l'Hymette, plus sourd que la statue (plinthe, dé, corniche ; un gradin de plus au-delà de 2 m), la statue de
  près (ombre comprise) et de loin, un obstacle. Les bancs et les socles des braseros : un marbre chaud un peu patiné (pas de blanc pur,
  qui sortait blanc comme neige au soleil).
  `mdStatuesPoser` (crochet `construit`) : **douze dieux et héros** entre les avenues de l'agora de Cnossos (Athéna, Apollon du
  Belvédère, Aphrodite de Milo, Héraclès, la Korè, le Doryphore — chacun deux fois, face à face —, tournés vers ceux qui arrivent),
  **deux lions couchés** à l'entrée du Labyrinthe, **Poséidon du cap Artémision** colossal (×2,4, 5 m) en bronze sur un haut socle au
  bord du quai du port, qui lance son trident vers le large, **le Discobole** à l'allée des champions (les Jeux), **deux statues
  devant le temple** de chaque île (de part et d'autre de la mosaïque, paires `paires` : Apollon et Athéna, Héraclès et Aphrodite, les
  deux cariatides de l'Érechthéion, les guerriers d'Égine…), les bustes d'Homère et de Socrate sur les hermès des stoas et sur l'hermès
  de la boutique (`mddPoser`). Chaque place est vérifiée libre (`mdeLibre`, `mdeArbre`). **Près d'une statue** (`mdstFrame`, crochet
  `image`) : l'invite dit son nom et son histoire (`S.sculptures` — `S.statues` est pris par les cavaliers figés de `monde-montures.js`
  —, une entrée peut porter sa propre invite `html()`), seulement si ni édifice, ni monture, ni navire n'est à portée.
- `monde-ariane.js` — **le fil d'Ariane** (choix de l'utilisateur : « la discipline = le fil d'Ariane ») : le jour où le bilan de
  Discipline est fait (`mdmContexte().tenu`, relu toutes les 10 s, `mdArianeLire`), un fil de laine rouge (tube `md-ariane`, il luit
  doucement la nuit) se déroule de la pelote, à l'entrée du Labyrinthe, jusqu'au Minotaure : chaque couloir parcouru le long (le mur en
  travers ferme le raccourci), le seul chemin (`mdArianeChemin`, lu sur `mdLabPlan`) ; sans bilan, la pelote attend et son invite dit
  comment l'obtenir (« Y aller » → `mdmAller('dsc')`), et entrer dans le Labyrinthe sans le fil le dit une fois (`mdmToast`). **L'entrée** :
  les piliers en enduit rouge minoen et leur chapiteau noir, **les cornes de consécration** de Cnossos dessus, **la double hache d'or**
  (le labrys, qui a donné son nom au Labyrinthe : forme `labrys`) sur leur face ; **la frise minoenne** du mur d'enceinte (spirales
  courantes blanches sur fond bleu entre deux filets rouges, `mdArianeFriseTex`, sauf à l'entrée) et sa plinthe rouge ; **les pithoi**
  (`mdCnossosPithoi` : les grandes jarres à cordons des magasins du palais, par trois contre le rang extérieur de la colonnade de
  l'agora, forme `pithos`).
- `monde.css` — l'interface au style du site (verre gris, icônes au trait, pas d'or plein). Tests : `monde.mjs` et `monde-sens.mjs` (et
  390 844) ; captures de travail : `monde-grec.mjs [960 600] [vues]` (ciel, cite, labyrinthe, minotaure, ile, temple, rue, maison, theatre,
  theatre2, orchestra, stoa, colonnes, compte, chantier, ruine, attaches, cavaliers, chars, monte, mener, pont, arches, port, triere,
  galere, barque, barre, nuit, arrivee, lions, dieu, poseidon, place, hermes, pins, jeux — les statues, les pins parasols et le départ des Jeux, à hauteur d'homme
  (`mvOeil`) —, galerie —
  les douze héros côte à côte —, heros — le panneau « Ton personnage » ; `MV_OUT` = dossier des
  images, à mettre dans le bloc-notes de la session ; SwiftShader : une première image en ~90 s, puis une minute par vue).
- **Les fichiers des personnages** : `3d/persos/` à la racine (servi par Vercel ; `outils/` ne l'est pas) — `persos-h.glb`, `persos-f.glb`,
  `anims.glb` (glTF compressés meshopt, lus avec `GLTFLoader` et `meshopt_decoder.js` de three r128 chargés à la demande), `tx/*.jpg`,
  `LICENCE.txt` (CC0). Ils se refabriquent avec `outils/monde/persos/` (`LISEZMOI.md`). `base.mjs` sert `/3d/` aux tests.
- **Le décor** : `3d/ville/` — `nature.glb` (arbres, buissons, rochers ; leur version `_loin`), `cheval.glb` (le cheval, **CC BY 4.0**),
  `statues.glb` (les treize statues, moulages du SMK, domaine public — crédit de courtoisie dans « Les commandes » et `LICENCE.txt`),
  `tx/` (textures JPEG / WebP : la cité, le sol, la nature), `LICENCE.txt` (sources et crédits ; ceux du cheval sont obligatoires, rappelés
  dans « Les commandes » avec un lien vers ce fichier). La nature se refabrique avec `outils/monde/ville/` ; les textures de la cité et le
  cheval avec `outils/monde/antique/` (`phdl.py`, `textures.py`, `cheval.mjs`, `inspecter.mjs`, `statues.mjs` ; marche à suivre dans
  `LISEZMOI.md`).
