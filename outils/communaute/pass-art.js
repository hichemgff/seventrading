/* ══════════════════════════════════════════════════════════════════════
   LES ŒUVRES DU MINOTOR PASS (outils/communaute/pass-art.js, pass-art.css ; préfixe psa, état PSA ; 7 novembre 2026)
   Demande de l'utilisateur : « il faut drastiquement améliorer les graphismes… ça fait très amateur », puis « fais-moi quelque
   chose d'exceptionnel, je veux un vrai effet wow ». La direction artistique du Pass :
   · les œuvres : de vraies œuvres antiques du domaine public (le Metropolitan Museum, Open Access CC0 ; Wikimedia Commons, seulement
     le domaine public ou CC0), une par carte quand le musée identifie vraiment le personnage — jamais un faux ; traitées d'un seul
     style, l'or de Minotor sur le noir (un duotone : le noir d'onyx, le bronze, l'or, le champagne ; le fond du musée effacé),
     servies hors d'index.html (/pass-art/<nom>.webp, deux tailles, chargées à l'écran seulement) ;
   · sans œuvre sûre (une légende du trading sans photo libre, un événement, un mème, un film, un livre, un mythe que nul musée
     ne montre) : une médaille guillochée au même style — le symbole de la carte, son année — jamais un portrait inventé ;
   · les cadres selon la rareté : la grecque gravée, du fer au bronze, à l'argent, à l'or, puis l'or orné et l'or émaillé de noir,
     en SVG (nets à toutes les tailles), le cabochon de la rareté en bas ; aucun reflet holographique (retiré) ;
   · la police gravée (Cinzel, déjà chargée par la page) pour le nom des cartes et des saisons ; celle d'Apple partout ailleurs.
   Une seule entrée : psArtHTML(id, taille) — id : une carte du Codex (« zeus »), « boss:NFP », « saison:<nom ou S1> »,
   « quete:thesee » ; taille : 'vignette' (ronde), 'carte' (l'album), 'fiche', 'boss', 'saison', 'mini' (ronde, plus petite).
   Branchée par de petites enveloppes (pcdMedHTML, pqtQuetesHTML, pqtQueteHTML, pqtChapitreHTML, pcdFicheHTML, pcdCodexHTML,
   psPublic, psLirePublic, profilRendre) : pass-album.js, pass-quetes.js et pass.js ne changent pas. psArtVitrineHTML(uid | données
   publiques, n) : les plus belles cartes d'un trader, en petit (la vitrine de son profil).
   Registre : PSA_R, écrit par outils/communaute/pass-art.py (ne pas l'éditer à la main) ; les sources et licences de chaque image
   sont dans pass-art/registre.json.
   ══════════════════════════════════════════════════════════════════════ */
/*PSA-REGISTRE*/var PSA_R={"cos:a-chouette":["cos-a-chouette","Tétradrachme d’argent d’Athènes (revers) : la chouette d’Athéna","vers 440–404 av. J.-C.","The Met",50,50],"cos:a-aigle":["cos-a-aigle","Tétradrachme d’argent de Persée, roi de Macédoine (revers) : un aigle","vers 178–168 av. J.-C.","The Met",50,50],"cos:a-arethuse":["cos-a-arethuse","Décadrachme d’argent de Syracuse, signé Euainétos : la tête d’une nymphe (Aréthuse) entourée de dauphins","400–390 av. J.-C.","The Met",50,50],"cos:a-zeus":["cos-a-zeus","Tétradrachme d’argent de Philippe II de Macédoine : la tête de Zeus","vers 359–355 av. J.-C.","The Met",50,50],"cos:a-athena":["cos-a-athena","Tétradrachme d’argent d’Athènes : la tête d’Athéna casquée","vers 440–404 av. J.-C.","The Met",50,50],"cos:a-nike":["cos-a-nike","Statère d’or de Macédoine (revers) : Niké, la Victoire","vers 330–320 av. J.-C.","The Met",50,50],"cos:a-alexandre":["cos-a-alexandre","Tétradrachme d’argent de Lysimaque : la tête d’Alexandre le Grand aux cornes d’Ammon","297–281 av. J.-C.","The Met",50,50],"cos:a-meduse":["cos-a-meduse","Pendentif d’or en forme de gorgonéion (le visage de la Gorgone)","vers 450 av. J.-C.","The Met",50,50],"cos:a-athena-or":["cos-a-athena-or","Statère d’or de Macédoine : la tête d’Athéna au casque corinthien","vers 330–320 av. J.-C.","The Met",50,50],"cos:a-demetrios":["cos-a-demetrios","Tétradrachme d’argent de Démétrios Poliorcète : son portrait aux cornes de taureau","vers 289–288 av. J.-C.","The Met",50,50],"cos:a-cresus":["cos-a-cresus","Statère d’or de Lydie, du temps de Crésus : le lion face au taureau","vers 560–546 av. J.-C.","The Met",50,50],"cos:a-minotaure":["cos-a-minotaure","Skyphos attique à figures rouges du peintre de Pan : le Minotaure","vers 470–460 av. J.-C.","The Met",50,50],"L:cos:b-nuit":["cos-b-nuit","Johan Christian Dahl : le port de Copenhague au clair de lune","1846","The Met",45,40],"L:cos:b-ardoise":["cos-b-ardoise","Rowlandson et Pugin : la salle des souscriptions du Lloyd’s (Microcosm of London)","1809","The Met",50,40],"L:cos:b-sable":["cos-b-sable","Rembrandt : l’Enlèvement d’Europe","1632","Getty",40,45],"L:cos:b-egibi":["cos-b-egibi","William Simpson : la tour de Babel (Birs Nimrud) restituée","vers 1885","The Met",40,42],"L:cos:b-poseidonia":["cos-b-poseidonia","Piranèse : les colonnes d’un grand temple de Paestum, l’antique Poséidonia (gravure)","vers 1748","The Met",45,40],"L:cos:b-marbre":["cos-b-marbre","Frederic Edwin Church : le Parthénon","1871","The Met",45,38],"L:cos:b-aube":["cos-b-aube","Ivan Aïvazovski : un navire au clair de lune","non daté (Ivan Aïvazovski, 1817–1900)","The Met",40,35],"L:cos:b-balance":["cos-b-balance","Rowlandson et Pugin : la Bourse aux grains de Mark Lane (Microcosm of London)","1er septembre 1808","The Met",50,40],"L:cos:b-char":["cos-b-char","Luca Cambiaso : Apollon conduisant le char du soleil levant (dessin à la plume)","Luca Cambiaso, 1527–1585","The Met",55,40],"L:cos:b-egee":["cos-b-egee","Frederic Edwin Church : la mer Égée","vers 1877","The Met",62,40],"L:cos:b-quadriges":["cos-b-quadriges","Rosa Bonheur : le Marché aux chevaux","1852–55","The Met",58,48],"L:cos:b-ariane":["cos-b-ariane","John William Waterhouse : Ariane","1898","Wikimedia Commons",60,38],"L:cos:b-labyrinthe":["cos-b-labyrinthe","Piranèse : l’Arc gothique (Prisons imaginaires)","vers 1749–50","The Met",50,40],"L:cos:b-meandre":["cos-b-meandre","Thomas Cole : vue du mont Holyoke après un orage, le méandre de l’Oxbow","1836","The Met",62,48],"L:cos:b-aurore":["cos-b-aurore","Gérard de Lairesse : Apollon et l’Aurore","1671","The Met",60,35],"L:cos:b-attelage":["cos-b-attelage","Giambattista Tiepolo : allégorie des planètes et des continents (Apollon et les chevaux du soleil)","1752","The Met",52,42],"L:cos:b-noeud":["cos-b-noeud","Ugo da Carpi : Hercule et Antée (gravure en camaïeu)","vers 1517–18","The Met",55,35],"L:cos:b-pourpre":["cos-b-pourpre","Claude Lorrain : les Troyennes incendiant leur flotte","vers 1643","The Met",50,40],"L:cos:b-or":["cos-b-or","Nicolas Poussin : Midas et Bacchus","vers 1624–1630","Alte Pinakothek",50,38],"L:cos:b-griffon":["cos-b-griffon","Wenceslaus Hollar : un griffon (eau-forte)","1662–63","The Met",40,40],"L:cos:b-minotaure":["cos-b-minotaure","George Frederic Watts : le Minotaure","1885","Tate",40,40],"L:cos:b-olympe":["cos-b-olympe","John Martin : Josué arrêtant le soleil sur Gabaon (dessin)","vers 1822","The Met",66,34],"L:cos:b-dionysos":["cos-b-dionysos","Titien : Bacchus et Ariane","1520–1523","National Gallery",45,36],"L:cos:b-wallstreet":["cos-b-wallstreet","Wall Street, New York (dessin anonyme)","1848","The Met",42,40],"L:cos:b-douane":["cos-b-douane","Rowlandson et Pugin : la Long Room de la douane de Londres (Microcosm of London)","1er juillet 1808","The Met",50,40],"L:cos:b-greenock":["cos-b-greenock","Robert Salmon : la douane de Greenock, en Écosse","1828","The Met",60,40],"L:cos:b-royal":["cos-b-royal","Wenceslaus Hollar : le Royal Exchange de Londres (eau-forte)","1647","The Met",50,45],"L:cos:b-banque":["cos-b-banque","Rowlandson et Pugin : le grand hall de la Banque d’Angleterre (Microcosm of London)","1er février 1808","The Met",50,40],"L:cos:b-rotonde":["cos-b-rotonde","Thomas Rowlandson : « The Bank », la foule sous la rotonde de la Banque","janvier 1792","The Met",50,45],"L:cos:b-brongniart":["cos-b-brongniart","Édouard Baldus : la Bourse de Paris (photographie)","années 1850–1860","The Met",50,42],"L:cos:b-beurs":["cos-b-beurs","Job Berckheyde : la cour de la Bourse de Hendrick de Keyser, à Amsterdam","vers 1670–1690","Amsterdam Museum",62,40],"L:cos:b-panique":["cos-b-panique","James H. Cafferty : Wall Street, deux heures et demie, le 13 octobre 1857 (la panique)","1857","The Met",50,38],"L:cos:b-oudebeurs":["cos-b-oudebeurs","Job Berckheyde : la cour de la Vieille Bourse d’Amsterdam","vers 1670","Boijmans",55,40],"zeus":["zeus","Tétradrachme d’argent d’Alexandre le Grand : Zeus trônant, l’aigle sur la main","315–308 av. J.-C.","The Met",50,45],"heracles":["heracles","Tétradrachme d’argent d’Alexandre le Grand : Héraclès coiffé de la peau du lion","315–308 av. J.-C.","The Met",52,45],"minotaure":["minotaure","Amphore attique à figures noires : Thésée tue le Minotaure","vers 500 av. J.-C.","The Met",50,50],"athena":["athena","Statuette de bronze : Athéna fait s’envoler sa chouette","vers 460 av. J.-C.","The Met",55,30],"apollon":["apollon","Tête d’Apollon en marbre","vers 27 av. J.-C.–68 apr. J.-C.","The Met",50,45],"hermes":["hermes","Statue d’Hermès en marbre","1er ou 2e siècle apr. J.-C.","The Met",50,25],"dionysos":["dionysos","Statue de Dionysos appuyé sur une figure féminine (le « Dionysos Hope »)","27 av. J.-C.–68 apr. J.-C.","The Met",45,25],"artemis":["artemis","Buste d’Artémis en bronze","première moitié du 1er siècle apr. J.-C.","The Met",50,35],"sphinx":["sphinx","Chapiteau et sphinx de marbre, sommet d’une stèle funéraire attique","vers 530 av. J.-C.","The Met",62,25],"poseidon":["poseidon","Amphore de Nola à figures rouges : Poséidon et son trident","vers 470–465 av. J.-C.","The Met",50,35],"hephaistos":["hephaistos","Œnochoé à figures rouges : Héphaïstos ramené sur l’Olympe, sur son âne","vers 430–420 av. J.-C.","The Met",55,40],"demeter":["demeter","Le grand relief d’Éleusis (copie romaine) : Déméter","vers 27 av. J.-C.–14 apr. J.-C.","The Met",45,30],"aphrodite":["aphrodite","Statuette d’Aphrodite en bronze","fin du 2e ou 1er siècle av. J.-C.","The Met",50,25],"thesee":["thesee","Skyphos à figures rouges : Thésée s’élance contre le Minotaure","vers 470–460 av. J.-C.","The Met",50,30],"persee":["persee","Péliké à figures rouges : Persée tranche la tête de Méduse, sous le regard d’Athéna","vers 450–440 av. J.-C.","The Met",52,40],"jason":["jason","Cratère à colonnettes à figures rouges : Jason et Athéna","vers 470–460 av. J.-C.","The Met",45,35],"ulysse":["ulysse","Tête d’Ulysse du groupe de Polyphème, grotte de Tibère à Sperlonga","1er siècle apr. J.-C.","Musée de Sperlonga",50,40],"orphee":["orphee","Cratère en cloche à figures rouges : Orphée joue de la lyre parmi les Thraces","vers 440 av. J.-C.","The Met",50,40],"pegase":["pegase","Amphore à anse à figures rouges : Pégase","vers 330–310 av. J.-C.","The Met",50,45],"eros":["eros","Statuette de bronze : Éros court","1er–2e siècle apr. J.-C.","The Met",55,40],"meduse":["meduse","Médaillon de terre cuite à la tête de Méduse","2e siècle av. J.-C.","The Met",50,45],"gorgones":["gorgones","Antéfixe peinte en tête de Gorgone (gorgonéion)","vers 540 av. J.-C.","The Met",50,50],"centaures":["centaures","Statuette de centaure en bronze","fin du 6e–début du 5e siècle av. J.-C.","The Met",50,40],"satyres":["satyres","Tête de satyre en marbre","3e–1er siècle av. J.-C.","The Met",50,45],"sirenes":["sirenes","Statuette de sirène en bronze","vers 500 av. J.-C.","The Met",50,35],"griffons":["griffons","Tête de griffon en terre cuite","4e siècle av. J.-C.","The Met",50,45],"pan":["pan","Statue de Pan en marbre","1er siècle apr. J.-C.","The Met",50,25],"tyche":["tyche","Statuette de bronze de Tyché (la Fortune)","vers 1er siècle av. J.-C.–1er siècle apr. J.-C.","The Met",50,25],"hecate":["hecate","Hékataion de marbre : Hécate aux trois corps","1er–2e siècle apr. J.-C.","The Met",50,25],"asclepios":["asclepios","Tête d’une statuette d’Asclépios en marbre","3e–2e siècle av. J.-C.","The Met",50,45],"lion-nemee":["lion-nemee","Statuette : Héraclès étouffe le lion de Némée","","The Met",50,40],"L:S:Le Labyrinthe quantique":["S-labyrinthe","Coupe à yeux à figures noires : Thésée tue le Minotaure","vers 530 av. J.-C.","The Met",50,30],"L:S:L’Odyssée orbitale":["S-odyssee","Relief de Mélos : le retour d’Ulysse auprès de Pénélope","vers 460–450 av. J.-C.","The Met",50,40],"polypheme":["polypheme","Peinture murale de la villa impériale de Boscotrecase : Polyphème, le Cyclope, sur son rocher","dernière décennie du 1er siècle av. J.-C.","The Met",50,30],"L:polypheme":["b-polypheme","Peinture murale de la villa impériale de Boscotrecase : Polyphème et Galatée","dernière décennie du 1er siècle av. J.-C.","The Met",60,40],"typhon":["typhon","Hydrie chalcidienne : Zeus foudroie Typhon (le monstre ailé aux jambes de serpents)","vers 540–530 av. J.-C.","Antikensammlungen de Munich",55,35],"L:typhon":["b-typhon","Hydrie chalcidienne : Zeus foudroie Typhon","vers 540–530 av. J.-C.","Antikensammlungen de Munich",50,40],"chimere":["chimere","Coupe laconienne à figures noires : Bellérophon sur Pégase attaque la Chimère","vers 570–565 av. J.-C.","Getty Museum",50,60],"L:chimere":["b-chimere","Coupe laconienne à figures noires : Bellérophon sur Pégase attaque la Chimère","vers 570–565 av. J.-C.","Getty Museum",50,50],"cerbere":["cerbere","Amphore du peintre d’Andokidès : Cerbère, le chien à deux têtes, devant Héraclès","vers 520–510 av. J.-C.","Louvre",50,35],"hera":["hera","L’« Héra Campana », statue de marbre","2e siècle apr. J.-C.","Louvre",50,30],"hestia":["hestia","L’« Hestia Giustiniani », statue de marbre","copie romaine d’un original grec du 5e siècle av. J.-C.","Collection Torlonia",50,30],"penelope":["penelope","Relief de Mélos : Pénélope reconnaît Ulysse","vers 460–450 av. J.-C.","The Met",45,35],"geryon":["geryon","Statuette chypriote de calcaire : Géryon aux trois corps","probably début du 5e siècle av. J.-C.","The Met",50,40],"eos":["eos","Amphore de Nola à figures rouges : Éos, l’Aurore ailée","vers 480–470 av. J.-C.","The Met",50,40],"caducee":["caducee","Sommet de bronze d’un kérykeion, le bâton du héraut (le caducée)","fin du 6e–début du 5e siècle av. J.-C.","The Met",50,30],"foudre":["foudre","Amulette de calcédoine en forme de foudre","664–334 av. J.-C.","The Met",50,50],"delphes":["delphes","Trépied de bronze, l’emblème de l’oracle d’Apollon à Delphes","vers 525–500 av. J.-C.","The Met",50,30],"persephone":["persephone","Le grand relief d’Éleusis (copie romaine) : Perséphone","vers 27 av. J.-C.–14 apr. J.-C.","The Met",50,30],"nike":["nike","Statuette de terre cuite : Niké en vol","début du 3e siècle av. J.-C.","The Met",50,30],"hydre":["hydre","Hydrie de Caeré, du peintre de l’Aigle : l’Hydre de Lerne et ses têtes de serpents","vers 525 av. J.-C.","Getty Museum",40,45],"L:hydre":["b-hydre","Hydrie de Caeré, du peintre de l’Aigle : Héraclès combat l’Hydre de Lerne","vers 525 av. J.-C.","Getty Museum",50,45],"achille":["achille","Amphore d’Exékias : Achille (casqué) joue aux dés avec Ajax","540–530 av. J.-C.","Musées du Vatican",45,35],"ajax":["ajax","Amphore d’Exékias : Ajax joue aux dés avec Achille","540–530 av. J.-C.","Musées du Vatican",55,35],"atlas":["atlas","Coupe laconienne du peintre d’Arcésilas : Atlas porte le ciel","560–550 av. J.-C.","Musées du Vatican",50,40],"promethee":["promethee","Coupe laconienne du peintre d’Arcésilas : Prométhée enchaîné, l’aigle de Zeus","560–550 av. J.-C.","Musées du Vatican",50,40],"laocoon":["laocoon","Le groupe du Laocoon, marbre","1er siècle av. J.-C. – 1er siècle apr. J.-C.","Musées du Vatican",50,30],"bellerophon":["bellerophon","Coupe laconienne à figures noires : Bellérophon sur Pégase","vers 570–565 av. J.-C.","Getty Museum",50,40],"merssud":["merssud","William Hogarth, « The South Sea Scheme », gravure satirique sur la bulle des mers du Sud","1722","The Met",50,40],"voc":["voc","Assiette de porcelaine d’Arita au monogramme de la Compagnie néerlandaise des Indes orientales (VOC)","vers 1660","The Met",50,50],"livermore":["livermore","Jesse Livermore, photographie d’archives","vers 1923","Wikimedia Commons",50,35],"jeudinoir":["jeudinoir","La foule devant la Bourse de New York pendant le krach d’octobre 1929, photographie d’archives","octobre 1929","Wikimedia Commons",50,40],"tulipes":["tulipes","La tulipe « Semper Augustus », aquarelle du 17e siècle","17e siècle","Wikimedia Commons",50,35],"ares":["ares","Tête de Mars, l’Arès des Romains : fragment de relief en marbre","début du 3e siècle apr. J.-C.","The Met",50,45],"rhea":["rhea","Péliké à figures rouges : Rhéa tend à Cronos la pierre emmaillotée","vers 460–450 av. J.-C.","The Met",50,15],"cronos":["cronos","Péliké à figures rouges : Cronos reçoit de Rhéa la pierre emmaillotée","vers 460–450 av. J.-C.","The Met",50,15],"selene":["selene","Sarcophage de marbre : Séléné descend de son char vers Endymion endormi","début du 3e siècle apr. J.-C.","The Met",45,30],"triton":["triton","Camée de sardonyx : une Néréide portée par Triton","1er siècle av. J.-C.–1er siècle apr. J.-C.","The Met",40,40],"muses":["muses","Sarcophage du concours des Muses et des Sirènes : deux des Muses et leurs lyres","troisième quart du 3e siècle apr. J.-C.","The Met",45,20],"charites":["charites","Miroir de bronze doré : les trois Charites (les Grâces)","milieu du 2e siècle apr. J.-C.","The Met",50,25],"leto":["leto","Cratère en cloche à figures rouges : Léto, son nom inscrit, auprès d’Apollon","vers 460–450 av. J.-C.","The Met",50,20],"helios":["helios","Lécythe à figures noires sur fond blanc : Hélios se lève sur son quadrige, son nom écrit autour du soleil","vers 500 av. J.-C.","The Met",50,45],"nyx":["nyx","Lécythe à figures noires sur fond blanc : Nyx, la Nuit, s’éloigne sur son char quand le Soleil se lève","vers 500 av. J.-C.","The Met",50,15],"hemera":["hemera","Eau-forte de William Young Ottley : la Nuit et ses enfants, l’Éther et le Jour (Héméra), d’après la Théogonie d’Hésiode","1803–1828","The Met",50,25],"ether":["hemera","Eau-forte de William Young Ottley : la Nuit et ses enfants, l’Éther et le Jour (Héméra), d’après la Théogonie d’Hésiode","1803–1828","The Met",50,25],"panique1907":["panique1907","La foule à Wall Street pendant la panique bancaire d’octobre 1907, photographie d’archives","octobre 1907","Wikimedia Commons",50,40],"mardinoir":["mardinoir","La foule à Wall Street après le krach de la fin d’octobre 1929, photographie de presse","fin octobre 1929","Wikimedia Commons",50,40],"panique1873":["panique1873","Wall Street pendant la panique de 1873 : devant les bureaux de Jay Cooke & Company, gravure sur bois","1873","Wikimedia Commons",50,40],"law":["law","La rue Quincampoix en 1720, où s’échangeaient les actions du système de Law, estampe","vers 1720","Wikimedia Commons",50,45],"petrole1973":["petrole1973","« Plus d’essence » : une station-service de l’Oregon pendant la pénurie d’octobre 1973, photographie de David Falconer","octobre 1973","Wikimedia Commons",50,45],"blackfriday1869":["blackfriday1869","Le tableau des cours de la salle de l’or de New York le jour du vendredi noir, 24 septembre 1869, photographie","24 septembre 1869","Wikimedia Commons",50,45],"jpmorgan":["jpmorgan","John Pierpont Morgan, portrait photographique d’Edward Steichen, 1903","1903","Wikimedia Commons",50,30],"keynes":["keynes","John Maynard Keynes, photographie, 1929","1929","Wikimedia Commons",44,27],"volcker":["volcker","Paul Volcker, président de la Fed, dans le Bureau ovale, photographie de la Maison-Blanche, 14 décembre 1981","14 décembre 1981","Wikimedia Commons",46,25],"graham":["graham","Benjamin Graham, portrait photographique, 1950","23 mars 1950","Wikimedia Commons",48,22],"siebert":["siebert","Muriel Siebert dans une publicité de sa maison de courtage, années 1970","années 1970","Wikimedia Commons",38,25],"cbot":["cbot","La corbeille du blé du Chicago Board of Trade, photographie, 1920","1920","Wikimedia Commons",50,45],"brettonwoods":["brettonwoods","Henry Morgenthau prononce le discours d’ouverture de la conférence de Bretton Woods, photographie, juillet 1944","juillet 1944","Wikimedia Commons",50,45],"fed1913":["fed1913","« President’s signature enacts currency law » : la signature du Federal Reserve Act à la une d’un journal du 24 décembre 1913","24 décembre 1913","Wikimedia Commons",50,40],"wsj1889":["wsj1889","La une du premier numéro du Wall Street Journal, 8 juillet 1889","8 juillet 1889","Wikimedia Commons",50,30],"green":["green","Hetty Green, portrait photographique, 1897","1897","Wikimedia Commons",50,26],"phaeton":["phaeton","Hendrick Goltzius, Phaéton précipité du ciel, des « Quatre Disgraciés » (burin)","1588","The Met",50,40],"tantale":["tantale","Hendrick Goltzius, Tantale, des « Quatre Disgraciés » (burin)","1588","The Met",50,45],"midas":["midas","Antonio Tempesta, Bacchus accorde son vœu à Midas (Métamorphoses d’Ovide, planche 101, eau-forte)","1606","The Met",50,25],"deucalion":["deucalion","Stefano della Bella, Deucalion et Pyrrha jetant les pierres derrière eux (Jeu de la mythologie, eau-forte)","1644","The Met",40,30],"dioscures":["dioscures","Gravure anonyme : les statues des Dioscures au Quirinal, à Rome (Speculum Romanae Magnificentiae)","1546","The Met",50,30],"pandore":["pandore","Jacques Callot, Pandore (eau-forte)","vers 1625","The Met",50,55],"antigone":["antigone","Jules-Eugène Lenepveu, Antigone donne une sépulture symbolique à son frère Polynice (aquarelle et plume)","1835–1898","The Met",50,30],"telemaque":["telemaque","Antoine Jean Duclos, « Arrivée de Télémaque dans l’île de Calypso », guidé par Mentor (eau-forte et burin, d’après le Télémaque de Fénelon)","XVIIIe siècle","The Met",50,35],"arachne":["arachne","Otto Henry Bacher, Arachné, la tisserande prise dans une toile d’araignée (eau-forte)","1884","The Met",50,35],"nemesis":["nemesis","Albrecht Dürer, Némésis (« La Grande Fortune », burin)","1501–1502","The Met",50,30],"hebe":["hebe","Gian Giacomo Caraglio, Hébé dans une niche (burin, d’une suite des dieux et déesses)","1526","The Met",50,20],"iris":["iris","Antonio Tempesta, Iris porte au Sommeil l’ordre de Junon (Métamorphoses d’Ovide, planche 109, eau-forte)","1606","The Met",50,30],"morphee":["morphee","Antonio Tempesta, Morphée, sous les traits de Céyx, apparaît à Alcyone (Métamorphoses d’Ovide, planche 110, eau-forte)","1606","The Met",40,30],"moires":["moires","Giorgio Ghisi, les trois Parques — les Moires — Clotho, Lachésis et Atropos (burin)","1558–1559","The Met",50,30],"elpis":["elpis","Anonyme hollandais, l’Espérance — Spes — en prière, l’ancre à ses pieds (burin, copie)","fin du 17e siècle","The Met",50,15],"eole":["eole","Bartolomeo Crivellari, Éole remet à Ulysse les vents enfermés dans une outre (planche 8, eau-forte et burin)","1756","The Met",50,30],"mnemosyne":["mnemosyne","Giulio Bonasone, Jupiter en berger auprès de Mnémosyne (burin, des « Amours, rages et jalousies de Junon »)","1531–76","The Met",50,30],"scylla":["scylla","Antonio Tempesta, Scylla changée en monstre marin par Circé (Métamorphoses d’Ovide, planche 131, eau-forte)","1606","The Met",50,30],"chiron":["chiron","Nicolas Henry Tardieu, Achille et le centaure Chiron (Fables nouvelles, livre III, fable 1, eau-forte et burin)","1719","The Met",50,35],"erinyes":["erinyes","Giulio Bonasone, Junon effrayée par les Furies — les Érinyes — (burin, des « Amours, rages et jalousies de Junon »)","1531–76","The Met",50,30],"phenix":["phenix","Jacques Callot, « Le Phénix se brûlant » (Lux Claustri, planche 7, eau-forte)","1621–35","The Met",50,40],"jarre":["jarre","Giulio Bonasone, Épiméthée ouvrant la « boîte » de Pandore : une jarre marquée SPES, d’où s’échappent les maux (burin)","1531–76","The Met",60,60],"pommes-or":["pommes-or","Diana Scultori, Hercule et les pommes des Hespérides, une statue antique (burin du Speculum Romanae Magnificentiae)","1581","The Met",50,30],"troie":["troie","Giulio Bonasone, les Troyens font entrer le cheval de bois dans Troie (burin)","1545","The Met",50,5],"parnasse":["parnasse","Marcantonio Raimondi, Apollon sur le Parnasse, entouré des Muses et des poètes (burin d’après Raphaël)","vers 1517–20","The Met",50,40],"thebes":["thebes","Maître de l’histoire de Cadmus, Cadmos fondant Thèbes (eau-forte)","vers 1543–44","The Met",50,40],"toison":["toison","Relief de Mélos en terre cuite : Phrixos sur le bélier à la toison d’or","vers 450 av. J.-C.","The Met",55,45],"sanglier":["sanglier","Relief de marbre : Héraclès porte le sanglier d’Érymanthe","27 av. J.-C. – 68 apr. J.-C.","The Met",50,25],"taureau-crete":["taureau-crete","Amphore à col à figures noires : Héraclès et le taureau","vers 520–510 av. J.-C.","The Met",50,45],"python":["python","Plaquette de bronze italienne : Apollon vainqueur du serpent Python","16e siècle","The Met",50,45],"juments":["juments","Pion de jeu en ivoire d’éléphant : Héraclès jette Diomède à ses juments mangeuses d’hommes","vers 1150","The Met",55,40],"biche":["biche","Heinrich Aldegrever, « Héraclès et la biche », gravure de la suite des Travaux d’Héraclès","1550","The Met",50,40],"sanglier-calydon":["sanglier-calydon","Plaquette de bronze italienne du Pseudo-Melioli : Méléagre chasse le sanglier","modèle du début du 16e siècle","The Met",55,55],"stymphale":["stymphale","Amphore attique à figures noires : Héraclès abat à la fronde les oiseaux du lac Stymphale","vers 540 av. J.-C.","British Museum",50,40],"ladon":["ladon","Hydrie du peintre des Hespérides : le serpent enroulé autour de l’arbre aux pommes d’or","début du 4e siècle av. J.-C.","The Met",50,40],"hesperides":["hesperides","Hydrie du peintre des Hespérides : Héraclès au jardin des Hespérides, l’arbre aux pommes d’or et son serpent","début du 4e siècle av. J.-C.","The Met",50,45],"dragon-colchide":["dragon-colchide","J. M. W. Turner, « Jason », planche du Liber Studiorum : Jason s’avance vers le dragon","1807","The Met",45,40],"casque-hades":["casque-hades","Casque corinthien en bronze","fin du 6e siècle av. J.-C.","The Met",50,45],"lyre":["lyre","Lécythe à figures rouges du peintre de Nikon : Apollon et sa lyre","vers 460–450 av. J.-C.","The Met",55,35],"corne":["corne","Octodrachme d’or de Ptolémée II : la double corne d’abondance","vers 261–246 av. J.-C.","The Met",50,45],"trident":["trident","Tétradrachme d’argent de Démétrios Poliorcète : Poséidon appuyé sur son trident","vers 289–288 av. J.-C.","The Met",50,40],"anneau-gyges":["anneau-gyges","Bague en or grecque","4e–3e siècle av. J.-C.","The Met",50,50],"pomme-discorde":["pomme-discorde","Plaquette de bronze du Maître IO. F. F. : le Jugement de Pâris, la pomme tendue aux trois déesses","début du 16e siècle","The Met",35,50],"cheval-troie":["cheval-troie","Le pithos de Mykonos, jarre à reliefs : le cheval de Troie sur ses roues, des guerriers à ses fenêtres","vers 670 av. J.-C.","Musée de Mykonos",60,40],"ailes":["ailes","Franz Xaver Wagenschön, « Dédale façonne en cire les ailes d’Icare », dessin","18e siècle","The Met",55,40],"outre":["outre","Bartolomeo Crivellari d’après Pellegrino Tibaldi : les compagnons d’Ulysse emportent l’outre où Éole a enfermé les vents","1756","The Met",45,50],"labyrinthe":["labyrinthe","Pièce d’argent de Cnossos : le Labyrinthe, et le nom de la cité, « ΚΝΩΣΙΩΝ »","2e–1er siècle av. J.-C.","The Met",50,45],"cnossos":["cnossos","Double hache minoenne en bronze (labrys), le symbole sacré de la Crète de Minos","vers 1700–1450 av. J.-C.","The Met",50,30],"eleusis":["eleusis","Le grand relief d’Éleusis (copie romaine) : Triptolème entre Déméter et Perséphone","vers 27 av. J.-C.–14 apr. J.-C.","The Met",50,30],"epidaure":["epidaure","Fragment de marbre sculpté de la tholos du sanctuaire d’Asclépios à Épidaure","vers 350 av. J.-C.","The Met",50,50],"styx":["styx","Joachim Patinir, « Charon traversant le Styx », huile sur bois","vers 1520–1524","Musée du Prado",50,60],"enfers":["enfers","Joachim Patinir, « Charon traversant le Styx » : la rive des Enfers et sa porte","vers 1520–1524","Musée du Prado",60,50],"atlantide":["atlantide","Athanasius Kircher, « Situs Insulae Atlantidis », la carte de l’Atlantide d’après Platon (le sud en haut)","1678","Wikimedia Commons",50,50],"acropole":["acropole","Frederic Edwin Church, « Le Parthénon », huile sur toile","1871","The Met",50,35],"mycenes":["mycenes","La porte des Lions de Mycènes, gravure du « Mycènes » d’Heinrich Schliemann","1878","The Met",50,35],"colonnes":["colonnes","Le rocher de Gibraltar, l’une des Colonnes d’Héraclès, photographie","années 1880–1890","The Met",50,50],"olympe":["olympe","Edward Lear, « Le mont Olympe vu de Larissa, Thessalie », dessin","1850–85","The Met",50,40],"egee-mer":["egee-mer","Frederic Edwin Church, « La mer Égée », huile sur toile","vers 1877","The Met",50,40],"enee":["enee","Denier d’argent de Jules César : Énée emporte son père Anchise et le Palladion","47–46 av. J.-C.","The Met",50,40],"medee":["medee","Fragment de relief en marbre : la tête de Médée","1er–2e siècle apr. J.-C.","The Met",55,50],"cassandre":["cassandre","Bague d’or : Cassandre au Palladion, intaille gravée à son nom","vers 400–380 av. J.-C.","The Met",50,45],"icare":["icare","Relief de marbre : Dédale et Icare","","The Met",50,30],"dedale":["dedale","Relief de marbre : Dédale façonne les ailes d’Icare","","The Met",45,40],"andromede":["andromede","Peinture murale de la villa impériale de Boscotrecase : Andromède enchaînée au rocher","dernière décennie du 1er siècle av. J.-C.","The Met",50,35],"oedipe":["oedipe","Coupe attique à figures rouges du peintre d’Œdipe : le Sphinx interroge Œdipe","470–460 av. J.-C.","Musées du Vatican",45,45],"hector":["hector","Amphore d’Euthymidès : Hector revêt ses armes entre Priam et Hécube","vers 510 av. J.-C.","Antikensammlungen de Munich",50,30],"sisyphe":["sisyphe","Amphore attique à figures noires du peintre de la Balançoire : Sisyphe roule son rocher aux Enfers, sous le regard de Perséphone","vers 530 av. J.-C.","Antikensammlungen de Munich",50,40],"cadmos":["cadmos","Cratère en calice à figures rouges : Cadmos lève une pierre contre le serpent d’Arès","vers 450 av. J.-C.","The Met",40,40],"philoctete":["philoctete","Lécythe à figures rouges : Philoctète blessé, abandonné sur l’île de Lemnos","vers 420 av. J.-C.","The Met",50,35],"patrocle":["patrocle","Coupe de Sosias : Achille panse le bras de Patrocle, blessé par une flèche","vers 500 av. J.-C.","Antikensammlung de Berlin",35,35],"diomede":["diomede","Le « Diomède de Munich », statue de marbre d’après Crésilas","copie romaine d’un original grec de 440–430 av. J.-C.","Glyptothèque de Munich",40,30],"menelas":["menelas","Hydrie du peintre de Tyszkiewicz : Ménélas reprend Hélène à Troie","vers 480 av. J.-C.","Antikensammlungen de Munich",45,25],"helene":["helene","Hydrie du peintre de Tyszkiewicz : Hélène, reprise par Ménélas à Troie","vers 480 av. J.-C.","Antikensammlungen de Munich",50,25],"egee":["egee","Coupe du peintre de Codros : le roi Égée consulte Thémis, à Delphes","440–430 av. J.-C.","Antikensammlung de Berlin",70,35],"eurydice":["eurydice","Relief d’Orphée, Eurydice et Hermès, au musée de Naples : Eurydice, son nom gravé au-dessus d’elle","copie romaine d’un original grec de vers 420 av. J.-C.","Rijksmuseum (photographie de 1896)",50,35],"ariane":["ariane","Camée de sardoine : Dionysos et Ariane sur leur char","1er siècle av. J.-C.–1er siècle apr. J.-C.","The Met",50,40],"narcisse":["narcisse","Peinture murale de Pompéi : Narcisse, la lance à la main, son visage reflété dans la source","avant 79 apr. J.-C.","Pompéi",72,25],"agamemnon":["agamemnon","Couvercle de lékanis attique, cercle du peintre de Meidias : Agamemnon trône, le sceptre à la main, nommé par l’inscription","410–400 av. J.-C.","Musée archéologique de Tarente",45,25],"pelee":["pelee","Coupe de Douris : Pélée s’empare de Thétis","vers 490 av. J.-C.","Cabinet des médailles (BnF)",52,28],"meleagre":["meleagre","Sarcophage de la chasse de Calydon : Méléagre, au centre, frappe le sanglier de sa lance","époque romaine","Musées du Capitole",40,22],"oreste":["oreste","Giovanni David, Iphigénie, accompagnée de Pylade, reconnaît Oreste (eau-forte)","1776","The Met",50,25],"argos":["argos","Antonio Tempesta, Mercure tue Argos (Métamorphoses d’Ovide, planche 10, eau-forte)","1606","The Met",50,40],"aea":["aea","Antonio Tempesta, Circé change en porcs les compagnons d’Ulysse (Métamorphoses d’Ovide, planche 135, eau-forte)","1606","The Met",50,20],"palladion":["palladion","Pieter Perret, Diomède tenant le Palladion, une statue antique (Speculum Romanae Magnificentiae, burin)","1582","The Met",50,30],"epimethee":["epimethee","Giulio Bonasone, Épiméthée ouvrant la « boîte » de Pandore (burin)","1531–76","The Met",50,20],"ogygie":["ogygie","Antoine Jean Duclos, « Arrivée de Télémaque dans l’île de Calypso », Ogygie (eau-forte et burin, d’après le Télémaque de Fénelon)","XVIIIe siècle","The Met",50,30],"orion":["orion","Étienne Delaune, Diane admet le chasseur Orion dans sa compagnie (eau-forte)","1540–83","The Met",50,20],"minos":["minos","Antonio Tempesta, Scylla regarde Minos depuis les remparts (Métamorphoses d’Ovide, planche 72, eau-forte)","1606","The Met",50,20],"elysees":["elysees","Mathäus Küsel, les Champs Élysées, décor de théâtre pour « La Monarchia Latina Trionfante » (eau-forte)","1678","The Met",50,40]};/*/PSA-REGISTRE*/
var PSA={ctx:'',boss:'',sprite:false};
var PSA_BASE='/pass-art/', PSA_V='1', PSA_VB='2';   // PSA_VB : les bannières du Pass (cos-b-…), refaites le 8 novembre 2026 (le cache d'un mois les garderait)
var PSA_RANG={commun:1,peucommun:2,rare:3,epique:4,legendaire:5,mythique:6};
var PSA_METAL=['','fer','bronze','argent','or','or','or2'], PSA_B=14;   // la largeur de la bande du cadre (sur 300 × 400)
// La carte emblème de chaque famille de l'album (celle qui a l'œuvre la plus parlante).
var PSA_FAM_EMB={pri:'gaia',tit:'promethee',oly:'zeus',die:'nike',her:'heracles',cre:'minotaure',lie:'delphes',obj:'toison',
  leg:'livermore',evt:'jeudinoir',mem:'stonks',ecr:'wallstreet',liv:'reminiscences'};
// Une saison sans bannière ni œuvre pour sa carte : l'œuvre du héros de son mythe.
var PSA_SAI_ART={'Le Labyrinthe quantique':'minotaure','Opération Toison d’or':'jason','L’Odyssée orbitale':'ulysse','Olympe Exchange':'zeus',
  'Les Douze Travaux':'heracles','Argo Prime':'jason','La Pythie quantique':'delphes','Cnossos 3000':'minotaure'};

/* ── Le registre : une œuvre [fichier, titre, date, musée court, focale x, focale y] ; « L:<carte> » une bannière ── */
function psaOeuvre(id){var e=Object.prototype.hasOwnProperty.call(PSA_R,id)?PSA_R[id]:null;return e&&e.length>=4?e:null}
function psaLarge(id){return psaOeuvre('L:'+id)}
function psaA(id){return !!psaOeuvre(id)}
function psaUrl(f,p){return PSA_BASE+encodeURIComponent(f)+(p?'-p':'')+'.webp?v='+(/^cos-b-/.test(f)?PSA_VB:PSA_V)}

/* ── Les définitions partagées (une fois dans la page) : les métaux, la grecque, les cadres, la médaille guillochée ── */
function psaSprite(){
  if(PSA.sprite&&document.getElementById('psa-defs'))return;
  if(!document.body)return;
  var g=function(id,st){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1">'+st.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>'}).join('')+'</linearGradient>'};
  var d=g('psa-g-fer',[[0,'#2b2825'],[.26,'#7a746c'],[.44,'#3b3733'],[.66,'#8a837b'],[.84,'#4a4540'],[1,'#24211e']])
    +g('psa-g-bronze',[[0,'#4a2a12'],[.18,'#d6995f'],[.36,'#7c4a22'],[.54,'#f0bb80'],[.74,'#8e5b2e'],[.9,'#c98b52'],[1,'#3d220d']])
    +g('psa-g-argent',[[0,'#50575f'],[.18,'#eef1f4'],[.36,'#88919b'],[.54,'#fbfcfd'],[.74,'#959ea8'],[.9,'#dfe3e8'],[1,'#454b52']])
    +g('psa-g-or',[[0,'#6b4c1a'],[.17,'#f0d793'],[.33,'#ad8235'],[.5,'#fbedbe'],[.68,'#a87b30'],[.85,'#e8c97f'],[1,'#5f4314']])
    +g('psa-g-or2',[[0,'#563a0d'],[.14,'#ffe7a3'],[.29,'#c18f2e'],[.47,'#fff5d2'],[.63,'#b5832a'],[.8,'#f6d98c'],[1,'#4b320a']])
    +'<radialGradient id="psa-g-gemme" cx=".38" cy=".34" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/></radialGradient>';
  // la grecque : un sillon sombre et son arête claire (gravée dans le métal), ou l'or sur l'émail noir (Primordial)
  var U=PSA_B, z=function(n){return +(n*U/12).toFixed(2)};
  var cle='M'+z(1.6)+' '+z(10.4)+'V'+z(1.6)+'H'+z(9.4)+'V'+z(7.6)+'H'+z(4.6)+'V'+z(4.6)+'H'+z(7)+'M'+z(1.6)+' '+z(10.4)+'H'+z(13.6);
  var motif=function(id,tr,email){return '<pattern id="'+id+'" width="'+U+'" height="'+U+'" patternUnits="userSpaceOnUse" patternTransform="'+tr+'">'
    +(email?'<path d="'+cle+'" fill="none" stroke="#e9c97a" stroke-width="1.5"/>'
      :'<path d="'+cle+'" fill="none" stroke="rgba(255,246,222,.55)" stroke-width="1.1" transform="translate(.55 .55)"/><path d="'+cle+'" fill="none" stroke="rgba(24,14,4,.82)" stroke-width="1.3"/>')
    +'</pattern>'};
  [['c',300,400],['l',640,360],['s',640,270]].forEach(function(F){var k=F[0], W=F[1], H=F[2], a=3, B=PSA_B;
    [['',false],['e',true]].forEach(function(v){var p='psa-m'+v[0]+'-'+k+'-';
      d+=motif(p+'t','translate(0 '+a+')',v[1])+motif(p+'b','translate('+W+' '+(H-a)+') rotate(180)',v[1])
        +motif(p+'l','translate('+(a+B)+' 0) rotate(90)',v[1])+motif(p+'r','translate('+(W-a-B)+' '+H+') rotate(-90)',v[1])})});
  // la médaille guillochée (les cartes sans œuvre) : des ellipses fines qui tournent, comme le fond d'un billet ou d'un cadran
  var gu='', gu2='', perles='', i;
  for(i=0;i<36;i++)gu+='<ellipse cx="100" cy="100" rx="78" ry="30" transform="rotate('+(i*5)+' 100 100)"/>';
  for(i=0;i<24;i++)gu2+='<ellipse cx="100" cy="100" rx="46" ry="17" transform="rotate('+(i*7.5)+' 100 100)"/>';
  for(i=0;i<60;i++){var t=i/60*Math.PI*2;perles+='<circle cx="'+(100+93*Math.cos(t)).toFixed(2)+'" cy="'+(100+93*Math.sin(t)).toFixed(2)+'" r="1.6"/>'}
  var sy='<symbol id="psa-guil" viewBox="0 0 200 200"><g fill="none" stroke="url(#psa-g-or)" stroke-width=".42" opacity=".5">'+gu+'</g>'
    +'<g fill="none" stroke="url(#psa-g-or)" stroke-width=".36" opacity=".38">'+gu2+'</g>'
    +'<circle cx="100" cy="100" r="98" fill="none" stroke="url(#psa-g-or)" stroke-width="1.6"/><circle cx="100" cy="100" r="88.5" fill="none" stroke="url(#psa-g-or)" stroke-width=".9"/>'
    +'<g fill="url(#psa-g-or)">'+perles+'</g></symbol>';
  for(var r=1;r<=6;r++)sy+='<symbol id="psa-c-'+r+'" viewBox="0 0 300 400">'+psaCadre(300,400,r,'c')+'</symbol>'
    +'<symbol id="psa-l-'+r+'" viewBox="0 0 640 360">'+psaCadre(640,360,r,'l')+'</symbol>'
    +(r>=4?'<symbol id="psa-s-'+r+'" viewBox="0 0 640 270">'+psaCadre(640,270,r,'s')+'</symbol>':'')
    +'<symbol id="psa-o-'+r+'" viewBox="0 0 100 100">'+psaAnneau(r)+'</symbol>';
  var s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('id','psa-defs');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');
  s.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden');
  s.innerHTML='<defs>'+d+'</defs>'+sy;
  document.body.appendChild(s);PSA.sprite=true;
}
/* Un cadre de carte (W × H) pour la rareté r : le liseré, la bande de métal et sa grecque, le filet, les coins, les perles, le
   cabochon de la rareté. Mortel : le fer, deux sillons ; Héroïque : le bronze et la grecque ; Titan : l'argent ; Olympien : l'or et
   ses coins à rosace ; Divin : l'or ciselé, les perles ; Primordial : la grecque d'or sur l'émail noir, la palmette. */
function psaCadre(W,H,r,k){
  var M='url(#psa-g-'+PSA_METAL[r]+')', a=3, B=r<=1?7:PSA_B, i1=a+B, s='', f=function(n){return +n.toFixed(2)};
  var rect=function(x,y,w,h,att){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" '+att+'/>'};
  s+=rect(.8,.8,W-1.6,H-1.6,'rx="7" fill="none" stroke="'+M+'" stroke-width="1.6"');
  // la bande (un anneau de métal), puis sa grecque, côté par côté entre les coins
  s+='<path fill-rule="evenodd" fill="'+(r===6?'#0d0905':M)+'" d="M'+a+' '+a+'H'+(W-a)+'V'+(H-a)+'H'+a+'ZM'+i1+' '+i1+'V'+(H-i1)+'H'+(W-i1)+'V'+i1+'Z"/>';
  if(r>=2){var p='url(#psa-m'+(r===6?'e':'')+'-'+k+'-';
    s+=rect(i1,a,W-2*i1,B,'fill="'+p+'t)"')+rect(i1,H-a-B,W-2*i1,B,'fill="'+p+'b)"')+rect(a,i1,B,H-2*i1,'fill="'+p+'l)"')+rect(W-a-B,i1,B,H-2*i1,'fill="'+p+'r)"')}
  else s+=rect(a+B/2,a+B/2,W-2*a-B,H-2*a-B,'fill="none" stroke="rgba(20,14,8,.7)" stroke-width=".9"')+rect(a+B/2+.6,a+B/2+.6,W-2*a-B,H-2*a-B,'fill="none" stroke="rgba(255,250,240,.18)" stroke-width=".6"');
  // les arêtes de la bande (le métal est épais) et le filet intérieur
  s+=rect(a,a,W-2*a,H-2*a,'fill="none" stroke="rgba(0,0,0,.55)" stroke-width=".8"')+rect(i1,i1,W-2*i1,H-2*i1,'fill="none" stroke="rgba(0,0,0,.7)" stroke-width="1.2"');
  if(r===6)s+=rect(a+.6,a+.6,W-2*a-1.2,H-2*a-1.2,'fill="none" stroke="'+M+'" stroke-width="1.1"')+rect(i1-.6,i1-.6,W-2*i1+1.2,H-2*i1+1.2,'fill="none" stroke="'+M+'" stroke-width="1.1"');
  s+=rect(i1+1.8,i1+1.8,W-2*i1-3.6,H-2*i1-3.6,'rx="1.5" fill="none" stroke="'+M+'" stroke-width="'+(r>=4?1.3:1)+'"');
  // les coins : un carré de métal et sa rosace gravée (Olympien et au-dessus), sinon un carré nu
  if(r>=2)[[a,a],[W-a-B,a],[a,H-a-B],[W-a-B,H-a-B]].forEach(function(c){
    s+=rect(c[0],c[1],B,B,'fill="'+(r===6?'#0d0905':M)+'" stroke="rgba(0,0,0,.6)" stroke-width=".7"');
    if(r>=4){var x=c[0]+B/2, y=c[1]+B/2, st=r===6?'#e9c97a':'rgba(24,14,4,.85)';
      s+='<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="none" stroke="'+st+'" stroke-width=".9"/><circle cx="'+x+'" cy="'+y+'" r="1.3" fill="'+st+'"/>'
        +'<path d="M'+(x-3.6)+' '+y+'H'+(x+3.6)+'M'+x+' '+(y-3.6)+'V'+(y+3.6)+'" stroke="'+st+'" stroke-width=".55"/>'}});
  // les perles le long du filet (Divin, Primordial)
  if(r>=5){var e=i1+5.4, pl='', nx=Math.round((W-2*e)/7.2), ny=Math.round((H-2*e)/7.2), j;
    for(j=0;j<=nx;j++){var x=e+(W-2*e)*j/nx;pl+='<circle cx="'+f(x)+'" cy="'+f(e)+'" r="1.05"/><circle cx="'+f(x)+'" cy="'+f(H-e)+'" r="1.05"/>'}
    for(j=1;j<ny;j++){var y=e+(H-2*e)*j/ny;pl+='<circle cx="'+f(e)+'" cy="'+f(y)+'" r="1.05"/><circle cx="'+f(W-e)+'" cy="'+f(y)+'" r="1.05"/>'}
    s+='<g fill="'+(r===6?'#e9c97a':'#d8b36c')+'">'+pl+'</g>'}
  // la palmette au milieu de la bande du haut (Primordial)
  if(r===6){var cx=W/2, cy=a+B/2;
    s+=rect(cx-15,a-.5,30,B+1,'rx="2" fill="#0d0905" stroke="'+M+'" stroke-width="1"')
      +'<g fill="none" stroke="#e9c97a" stroke-width="1" stroke-linecap="round">'
      +[-60,-35,-12,12,35,60].map(function(t){var rd=t*Math.PI/180;return '<path d="M'+cx+' '+(cy+4.6)+'Q'+f(cx+Math.sin(rd)*7)+' '+f(cy+1)+' '+f(cx+Math.sin(rd)*11)+' '+f(cy-3.6+Math.abs(t)/30)+'"/>'}).join('')
      +'</g><circle cx="'+cx+'" cy="'+(cy+4.4)+'" r="1.4" fill="#e9c97a"/>'}
  // le cabochon de la rareté, serti au milieu de la bande du bas
  var rk=['','commun','peucommun','rare','epique','legendaire','mythique'][r], col=(typeof PS_RARE!=='undefined'&&PS_RARE[rk]||{c:'#A1A1A6'}).c, gx=W/2, gy=H-a-B/2;
  s+=rect(gx-11,H-a-B-.5,22,B+1,'rx="2" fill="'+(r===6?'#0d0905':M)+'" stroke="rgba(0,0,0,.55)" stroke-width=".7"')
    +'<circle cx="'+gx+'" cy="'+gy+'" r="'+(B/2-.4)+'" fill="'+M+'" stroke="rgba(0,0,0,.6)" stroke-width=".6"/>'
    +'<circle cx="'+gx+'" cy="'+gy+'" r="'+(B/2-2)+'" fill="'+col+'"/><circle cx="'+gx+'" cy="'+gy+'" r="'+(B/2-2)+'" fill="url(#psa-g-gemme)"/>';
  return s;
}
// L'anneau d'une vignette ronde (le même métal ; des perles gravées dès Olympien ; l'émail noir pour Primordial).
function psaAnneau(r){
  var M='url(#psa-g-'+PSA_METAL[r]+')', s='<circle cx="50" cy="50" r="47.4" fill="none" stroke="'+M+'" stroke-width="'+(r<=1?3.4:5)+'"/>'
    +'<circle cx="50" cy="50" r="44.6" fill="none" stroke="rgba(0,0,0,.6)" stroke-width=".8"/>';
  if(r===6)s+='<circle cx="50" cy="50" r="47.4" fill="none" stroke="#0d0905" stroke-width="2.4"/>';
  if(r>=4){var p='';for(var i=0;i<32;i++){var t=i/32*Math.PI*2;p+='<circle cx="'+(50+47.4*Math.cos(t)).toFixed(2)+'" cy="'+(50+47.4*Math.sin(t)).toFixed(2)+'" r=".9"/>'}
    s+='<g fill="'+(r===6?M:'rgba(24,14,4,.72)')+'">'+p+'</g>'}
  return s+'<circle cx="50" cy="50" r="43.6" fill="none" stroke="'+M+'" stroke-width="1"/>';
}

/* ── Ce qu'un id désigne ── */
function psaRang(c){return c&&PSA_RANG[c.rk]||1}
function psaCarteDe(x){return typeof pcdCarte==='function'?pcdCarte(x):null}
function psaInfo(id){
  id=String(id||'');var i=id.indexOf(':'), k=i>0?id.slice(0,i):'carte', v=i>0?id.slice(i+1):id, c;
  if(k==='carte'){c=psaCarteDe(v);if(!c)return null;
    return {k:k,c:c,rg:psaRang(c),L:null,titre:c.nom,sous:'',art:psaA(c.id)?c.id:''}}
  if(k==='boss'){if(typeof PQT_BOSS==='undefined')return null;
    var B=PQT_BOSS[v]||Object.keys(PQT_BOSS).map(function(z){return PQT_BOSS[z]}).find(function(b){return b.c===v});if(!B)return null;
    c=psaCarteDe(B.c);if(!c)return null;
    return {k:k,c:c,rg:psaRang(c),L:psaLarge(B.c),titre:B.nom,sous:'',art:psaA(c.id)?c.id:''}}
  if(k==='saison'){if(typeof PQT_SAISONS==='undefined')return null;
    var S=typeof PS_SAISONS!=='undefined'?PS_SAISONS.find(function(s){return s.id===v||s.nom===v})||null:null;
    if(!S&&typeof psSaison==='function'){var s0=psSaison();if(s0&&(s0.id===v||s0.nom===v))S=s0}
    if(!S&&PQT_SAISONS[v])S={nom:v,n:0};
    if(!S&&/^S\d+$/.test(v)&&typeof psSaisonId==='function')S=psSaisonId(v);
    var M=S?PQT_SAISONS[S.nom]:null;if(!M)return null;
    c=psaCarteDe(M.c);if(!c)return null;
    var sa=psaA(c.id)?c.id:PSA_SAI_ART[S.nom]&&psaA(PSA_SAI_ART[S.nom])?PSA_SAI_ART[S.nom]:'';
    return {k:k,c:c,rg:6,L:psaLarge('S:'+S.nom)||psaLarge(M.c),titre:S.nom,sous:S.n?'Saison '+S.n:'',art:sa}}
  if(k==='quete'){var q=typeof pqtQuete==='function'?pqtQuete(v):null;if(!q)return null;
    var a=[q.c].concat((q.e||[]).map(function(e){return e[4]})).find(function(x){return psaA(x)&&psaCarteDe(x)});
    c=psaCarteDe(a||q.c);if(!c)return null;
    return {k:k,c:c,rg:psaRang(psaCarteDe(q.c)||c),L:null,titre:q.nom,sous:'',art:a||''}}
  return null;
}

/* ── L'image d'une œuvre (deux tailles, chargée quand elle approche de l'écran) ── */
function psaImg(art,taille,alt){
  var e=psaOeuvre(art);if(!e)return '';
  var sizes=taille==='fiche'?'(max-width:640px) 66vw, 300px':taille==='mini'||taille==='vignette'?'72px':'(max-width:640px) 46vw, 190px';
  return '<img class="psa-i" src="'+psaUrl(e[0],taille!=='fiche')+'" srcset="'+psaUrl(e[0],true)+' 240w, '+psaUrl(e[0])+' 600w" sizes="'+sizes+'" alt="'+esc(alt||'')+'"'
    +' loading="lazy" decoding="async" draggable="false" style="object-position:'+(e[4]|0)+'% '+(e[5]|0)+'%">';
}
function psaImgLarge(L,alt){
  return '<img class="psa-i" src="'+psaUrl(L[0])+'" srcset="'+psaUrl(L[0],true)+' 600w, '+psaUrl(L[0])+' 1200w" sizes="(max-width:640px) 94vw, 720px" alt="'+esc(alt||'')+'"'
    +' loading="lazy" decoding="async" draggable="false" style="object-position:'+(L[4]|0)+'% '+(L[5]|0)+'%">';
}
/* ── La médaille guillochée d'une carte sans œuvre : le symbole de la carte, son année ── */
function psaCompo(c,taille){
  var sym=typeof pcdSym==='function'?pcdSym(c):'', an=c.an&&/^(evt|leg|ecr|liv)$/.test(c.f)?String(c.an):'';
  return '<span class="psa-cp f-'+esc(c.f)+'" aria-hidden="true"><svg class="psa-cp-g" viewBox="0 0 200 200"><use href="#psa-guil"/></svg>'
    +'<span class="psa-cp-s">'+sym+'</span>'+(an&&taille!=='vignette'&&taille!=='mini'?'<b class="psa-cp-a">'+esc(an)+'</b>':'')+'</span>';
}
/* ── psArtHTML : l'œuvre d'une carte du Codex, d'un boss, d'une saison ou d'une quête, dans son cadre ; '' si l'id n'existe pas ── */
function psArtHTML(id,taille){
  try{
    var I=psaInfo(id);if(!I)return '';
    psaSprite();
    taille=taille||'carte';var c=I.c, r=I.rg, alt=I.art?psaAlt(I.art):'';
    if(taille==='boss'||taille==='saison'){
      // une bannière : l'œuvre en large si elle existe, sinon l'œuvre de la carte posée à droite, sur son propre fond assombri
      var fond=I.L?psaImgLarge(I.L,''):I.art?'<span class="psa-l-fd" aria-hidden="true">'+psaImg(I.art,'fiche','')+'</span><span class="psa-l-p">'+psaImg(I.art,'fiche','')+'</span>'
        :'<span class="psa-l-p psa-l-cp">'+psaCompo(c,'fiche')+'</span>';
      if(I.L)alt=I.L[1]+(I.L[2]?', '+I.L[2]:'')+' ('+I.L[3]+')';
      return '<span class="psa psa-l t-'+taille+' r'+r+(I.L?' a-l':I.art?' a-p':' a-cp')+'" data-psa="'+esc(id)+'"'+(alt?' role="img" aria-label="'+esc(alt)+'"':' aria-hidden="true"')+'>'
        +'<span class="psa-f">'+fond+'<span class="psa-l-voile" aria-hidden="true"></span>'
        +(taille==='saison'?'<span class="psa-l-t" aria-hidden="true">'+(I.sous?'<em>'+esc(I.sous)+'</em>':'')+'<b>'+esc(I.titre)+'</b></span>':'')+'</span>'
        +(taille==='saison'?'<svg class="psa-k" viewBox="0 0 640 270" aria-hidden="true" focusable="false"><use href="#psa-s-'+Math.max(4,r)+'"/></svg></span>'
          :'<svg class="psa-k" viewBox="0 0 640 360" aria-hidden="true" focusable="false"><use href="#psa-l-'+r+'"/></svg></span>');
    }
    var dedans=I.art?psaImg(I.art,taille,''):psaCompo(c,taille);
    if(taille==='vignette'||taille==='mini')
      return '<span class="psa psa-o t-'+taille+' r'+r+(I.art?'':' a-cp')+'" data-psa="'+esc(id)+'" aria-hidden="true"><span class="psa-f">'+dedans+'</span>'
        +'<svg class="psa-k" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#psa-o-'+r+'"/></svg></span>';
    return '<span class="psa psa-c t-'+taille+' r'+r+(I.art?'':' a-cp')+'" data-psa="'+esc(id)+'"'+(taille==='fiche'&&alt?' role="img" aria-label="'+esc(alt)+'"':' aria-hidden="true"')+'>'
      +'<span class="psa-f">'+dedans+'</span>'
      +'<svg class="psa-k" viewBox="0 0 300 400" aria-hidden="true" focusable="false"><use href="#psa-c-'+r+'"/></svg></span>';
  }catch(e){console.error('pass, œuvre :',e);return ''}
}
function psaAlt(art){var e=psaOeuvre(art);return e?e[1]+(e[2]?', '+e[2]:'')+' ('+e[3]+')':''}
// La ligne discrète de la fiche : « Œuvre : … · The Met ».
function psaCredit(id){
  var e=psaOeuvre(id);if(!e)return '';
  return '<p class="psa-cr"><span>Œuvre : '+esc(e[1])+(e[2]?', '+esc(e[2]):'')+' · '+esc(e[3])+'</span></p>';
}

/* ── La vitrine d'un trader : ses plus belles cartes, en petit (la plus rare d'abord, une œuvre avant une médaille) ── */
function psaPlusBelles(ids,n){
  var L=(ids||[]).map(psaCarteDe).filter(Boolean);
  L.sort(function(a,b){return psaRang(b)-psaRang(a)||(psaA(b.id)?1:0)-(psaA(a.id)?1:0)});
  return L.slice(0,n).map(function(c){return c.id});
}
function psaVxLire(v){
  if(!Array.isArray(v))return null;
  return v.filter(function(z,i,a){return typeof z==='string'&&z.length<40&&psaCarteDe(z)&&a.indexOf(z)===i}).slice(0,6);
}
function psArtVitrineHTML(x,n){
  try{
    n=Math.max(1,Math.min(12,(n|0)||6));var ids=null, moi=typeof sfMoi==='function'?sfMoi():'';
    if(typeof x==='string'){
      if(x==='moi'||(moi&&x===moi)){var P=typeof psEtat==='function'?psEtat():null;ids=P&&P.cx?psaPlusBelles(Object.keys(P.cx),n):[]}
      else{var D=typeof psDe==='function'?psDe(x):null;ids=D&&D.vx||[]}
    }else if(x&&typeof x==='object'){
      var v=Array.isArray(x.vx)?x.vx:x.pass&&typeof x.pass==='object'&&Array.isArray(x.pass.vx)?x.pass.vx:null;
      ids=psaVxLire(v)||[];
    }
    ids=(ids||[]).slice(0,n);if(!ids.length)return '';
    return '<div class="psa-vit" role="list" aria-label="Ses plus belles cartes du Codex">'+ids.map(function(id){var c=psaCarteDe(id), R=typeof PS_RARE!=='undefined'&&PS_RARE[c.rk]||{nom:''};
      return '<span class="psa-vit-c" role="listitem" data-tip="'+esc(c.nom+' · '+R.nom)+'"><span class="cm-sr">'+esc(c.nom+', '+R.nom)+'</span>'+psArtHTML(id,'carte').replace(' t-carte ',' t-carte t-vit ')+'</span>'}).join('')+'</div>';
  }catch(e){console.error('pass, vitrine :',e);return ''}
}

/* ── Les crédits de Mon profil → Mes données : la ligne des œuvres ── */
function psaCreditsPoser(){
  var b=document.querySelector('#pf-corps .pf-credits>div');if(!b||b.querySelector('.psa-pf-cr'))return;
  var s=document.createElement('span');s.className='psa-pf-cr';
  s.innerHTML='Les œuvres des cartes du Minotor Pass viennent des collections en accès libre du <a href="https://www.metmuseum.org/hubs/open-access" target="_blank" rel="noopener noreferrer">Metropolitan Museum of Art</a> (Open Access, CC0) et de <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> (domaine public) ; chaque carte dit son œuvre et son musée.';
  b.appendChild(s);
}

/* ── Les enveloppes : brancher les œuvres là où une carte, un boss, une quête ou une saison montrait son icône ── */
(function(){
  // la carte du Codex : son médaillon devient son œuvre (l'album, la fiche, « Ce jour », le boss du jour, l'ouverture d'un coffre)
  if(typeof pcdMedHTML==='function'){var bM=pcdMedHTML;pcdMedHTML=function(c,cls){
    if(c&&c.id){var t=PSA.ctx==='boss'&&cls==='xl'?'boss':cls==='xl'?'fiche':cls==='s'||cls==='g'?'vignette':'carte';
      var h=psArtHTML(t==='boss'&&PSA.boss?'boss:'+PSA.boss:c.id,t);
      if(h)return cls&&t==='vignette'?h.replace(' t-vignette ',' t-vignette v-'+cls+' '):h}
    return bM.apply(this,arguments)}}
  // le boss de la semaine en grand (l'onglet des quêtes) : sa bannière ; et le fil de la saison, la sienne
  if(typeof pqtQuetesHTML==='function'){var bQ=pqtQuetesHTML;pqtQuetesHTML=function(C){
    var X=null;try{X=pqtBossDe(C)}catch(e){}
    PSA.ctx='boss';PSA.boss=X&&X.id||'';
    var h;try{h=bQ.apply(this,arguments)}finally{PSA.ctx='';PSA.boss=''}
    try{var S=C&&C.S, b=S?psArtHTML('saison:'+S.nom,'saison'):'';if(b)h=h.replace('<p class="pqt-my">','<div class="psa-saison-q">'+b+'</div><p class="pqt-my">')}catch(e){}
    return h}}
  // une quête : son héros (ou la première carte de ses étapes qui a son œuvre) à la place de l'icône
  if(typeof pqtQueteHTML==='function'){var bQq=pqtQueteHTML;pqtQueteHTML=function(C,q){
    var h=bQq.apply(this,arguments);
    try{var a=q&&psArtHTML('quete:'+q.id,'vignette');if(a)h=h.replace(/<header><span class="ps-tu g">[\s\S]*?<\/svg><\/span>/,'<header>'+a.replace(' t-vignette ',' t-vignette v-q '))}catch(e){}
    return h}}
  // le chapitre de la saison (« Aujourd'hui dans le Minotor Pass ») : la bannière de la saison au-dessus
  if(typeof pqtChapitreHTML==='function'){var bC=pqtChapitreHTML;pqtChapitreHTML=function(C){
    var h=bC.apply(this,arguments);
    try{var S=C&&C.S, b=h&&S?psArtHTML('saison:'+S.nom,'saison'):'';if(b)h=h.replace('<div class="ps-hub-ch">','<div class="ps-hub-ch psa-a">'+b)}catch(e){}
    return h}}
  // la fiche d'une carte : la ligne de l'œuvre (« Œuvre : … · The Met »)
  if(typeof pcdFicheHTML==='function'){var bF=pcdFicheHTML;pcdFicheHTML=function(c){
    var h=bF.apply(this,arguments);
    try{var cr=c&&psaCredit(c.id);if(cr){var i=h.lastIndexOf('<p class="pcd-f-note">');h=i>=0?h.slice(0,i)+cr+h.slice(i):h.replace(/<\/div>$/,cr+'</div>')}}catch(e){}
    return h}}
  // l'album : chaque famille montre l'œuvre de sa carte emblème
  if(typeof pcdCodexHTML==='function'){var bX=pcdCodexHTML;pcdCodexHTML=function(){
    var h=bX.apply(this,arguments);
    try{h=h.replace(/(<button type="button" class="pcd-fm" id="pcd-fm-([a-z]+)"[^>]*>)<span class="ps-tu g">[\s\S]*?<\/svg><\/span>/g,function(m,deb,f){
      var id=PSA_FAM_EMB[f], a=id&&psArtHTML(id,'vignette');return a?deb+a.replace(' t-vignette ',' t-vignette v-fm '):m})}catch(e){}
    return h}}
  // ce que voient les autres : les six plus belles cartes (des identifiants du Codex, jamais un montant)
  if(typeof psPublic==='function'){var bP=psPublic;psPublic=function(){var o=bP.apply(this,arguments);
    try{if(o){var P=psEtat(), v=P&&P.cx?psaPlusBelles(Object.keys(P.cx),6):[];if(v.length)o.vx=v}}catch(e){}return o}}
  if(typeof psLirePublic==='function'){var bL=psLirePublic;psLirePublic=function(x){var o=bL.apply(this,arguments);
    try{if(o){var v=psaVxLire(x&&x.vx);if(v&&v.length)o.vx=v}}catch(e){}return o}}
  // Mon profil → Mes données : la ligne des œuvres dans les crédits
  if(typeof profilRendre==='function'){var bR=profilRendre;profilRendre=function(){var r=bR.apply(this,arguments);try{psaCreditsPoser()}catch(e){}return r}}
})();
