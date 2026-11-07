/* ══════════════════════════════════════════════════════════════════════
   LES MYTHES DU MINOTOR PASS : LES DONNÉES (outils/communaute/pass-mythes.js ; préfixe pqt)
   7 novembre 2026. Chaque saison a son mythe et son fil narratif (un chapitre s'ouvre à chaque ligue, puis au niveau 100) ; des
   quêtes en chaînes racontées comme des mythes (chaque étape une habitude à tenir, une carte du Codex à la clé ; au bout, un titre
   et un insigne) ; un boss par semaine, lié à l'annonce forte de l'agenda ; les insignes et les titres des mythes et des légendes.
   L'univers reste celui du Pass : l'an 3000, la Bourse est un labyrinthe quantique, les dieux de l'Olympe y tradent, le Minotaure en
   est le taureau. Rien ne demande de risquer plus : on tient ses règles, on apprend, on partage.
   ══════════════════════════════════════════════════════════════════════ */

/* ═══ LES SAISONS : LEUR MYTHE, LEURS CHAPITRES ═══
   Un chapitre s'ouvre au niveau dit (les seuils des ligues : 1, 10, 25, 45, 65, 85, puis 100). */
var PQT_CH_NIV=[1,10,25,45,65,85,100];
var PQT_SAISONS={
  'Le Labyrinthe quantique':{c:'fil-ariane',mythe:'Thésée entre dans le Labyrinthe de Dédale avec le fil d’Ariane. En l’an 3000, le Labyrinthe est la Bourse elle-même : des couloirs de prix qui se recomposent à chaque tick, et au centre le Minotaure, le taureau du marché. Ton fil, c’est ta Discipline.',ch:[
    ['L’entrée','Les portes du Labyrinthe quantique s’ouvrent sur une salle de cotation sans fin. Ariane te tend une pelote de fil lumineux : chaque bilan du soir en noue un brin.'],
    ['Les couloirs de Dédale','Les couloirs bougent à chaque annonce. Tu comprends que les murs ne se déplacent pas au hasard : ils suivent le calendrier.'],
    ['La salle des miroirs','Chaque bougie y a son reflet trompeur, la fausse cassure. Ceux qui courent après les reflets se perdent ; toi, tu attends le retest.'],
    ['La forge d’Orichalque','Héphaïstos forge des armures d’orichalque pour ceux qui tiennent leurs règles. La tienne a la forme de ton stop.'],
    ['Le pont d’Adamant','Le pont ne porte que ceux dont la taille est juste. Trop lourds, ils tombent dans le Tartare des comptes cramés.'],
    ['Le cœur du Labyrinthe','Le souffle du Minotaure fait trembler les écrans. Tu ne le combats pas : tu le lis, tu attends, tu entres quand ton plan le dit.'],
    ['La sortie','Le fil d’Ariane te ramène à la lumière. Le Minotaure n’est pas mort, il t’attendra la saison prochaine ; mais toi, tu sais sortir.']]},
  'Opération Toison d’or':{c:'toison',mythe:'Jason réunit les Argonautes pour rapporter la Toison d’or de Colchide. En l’an 3000, l’Argo est un vaisseau de données et la Toison, le compte financé qu’on ramène à bon port, étape après étape.',ch:[
    ['L’équipage','Cinquante héros montent à bord de l’Argo. Les tiens sont dans la Communauté : ceux qui relisent tes séances et te disent la vérité.'],
    ['Les Harpies des frais','Elles fondent sur chaque repas de Phinée. À chaque aller-retour inutile, les frais en prennent un morceau : moins de trades, mieux choisis.'],
    ['Les Symplégades','Les roches de l’annonce se referment sur qui passe trop tôt. Tu lâches la colombe, tu attends la réaction, tu passes.'],
    ['Les taureaux d’airain','Éétès exige qu’on attelle ses taureaux qui crachent le feu. Le marché te demande la même chose : le tenir sans te brûler.'],
    ['Médée et le dragon','Le dragon ne dort jamais : c’est la règle de ta firme. Médée ne l’endort pas pour toi ; tu apprends à passer à côté de lui sans le réveiller.'],
    ['La Toison','Elle brille au bout de la branche, à portée de main. Tu la prends sans courir : un objectif atteint se garde, il ne se rejoue pas.'],
    ['Le retour d’Argo','L’Argo rentre à Iolcos. Le voyage compte plus que la Toison : tu rapportes surtout une méthode.']]},
  'L’Odyssée orbitale':{c:'ithaque',mythe:'Ulysse met dix ans à rentrer de Troie à Ithaque. En l’an 3000, son voyage passe d’orbite en orbite, et chaque escale est une tentation : le trade de trop, l’annonce mal lue, le compte qu’on ne quitte plus.',ch:[
    ['Le départ de Troie','La ville est tombée, il faut rentrer. Ton Ithaque, c’est un payout encaissé, pas un gain sur l’écran.'],
    ['Les Lotophages','Ceux qui goûtent le lotus oublient le retour. L’écran hypnotise aussi : tu fixes ta fin de séance.'],
    ['Le Cyclope','Personne ne crève l’œil de Polyphème : petite taille, pas d’ego, et tu sors de la caverne.'],
    ['Circé','Sur l’île d’Éa, quelques gains faciles changent les marins en joueurs. Ta moly, c’est ta checklist.'],
    ['Les Sirènes','Leur chant, c’est le FOMO. Tu te fais attacher au mât : la règle écrite d’avance tient pour toi.'],
    ['Charybde et Scylla','Entre deux monstres, tu prends la petite perte connue. Le stop, c’est six marins plutôt que tout le navire.'],
    ['Ithaque','Tu tends l’arc que personne ne tend. Pénélope t’attendait : la constance finit toujours par rentrer.']]},
  'Olympe Exchange':{c:'olympe',mythe:'Sur l’Olympe, les dieux ont ouvert leur propre Bourse. Chacun y trade à sa façon : Hermès le commerce, Athéna la stratégie, Arès la colère, Zeus la patience des rois.',ch:[
    ['Le parquet des dieux','Les douze se retrouvent sur le parquet de marbre. Tu y entres en mortel : tes règles sont ton seul laissez-passer.'],
    ['Hermès ouvre la séance','Le dieu du commerce tient aussi celui des voleurs. Chaque trade paie son passage : tu comptes tes frais.'],
    ['La stratégie d’Athéna','Elle ne frappe jamais au hasard. Un plan, une invalidation, une sortie : la sagesse avant la vitesse.'],
    ['La colère d’Arès','Le dieu de la guerre charge après chaque perte et finit blessé. Tu reconnais sa colère en toi, et tu fermes la plateforme.'],
    ['Le trident de Poséidon','La terre tremble à l’heure de l’annonce. Tu es à plat, ou protégé : les secousses passent sur toi.'],
    ['La foudre de Zeus','Le roi des dieux attend son heure pour frapper. Toi aussi : le meilleur trade est souvent celui qu’on a attendu.'],
    ['Le conseil de l’Olympe','Les dieux t’accordent une place à leur table. Pas pour un coup d’éclat : pour une saison tenue.']]},
  'Les Douze Travaux':{c:'heracles',mythe:'Héraclès accomplit douze travaux pour expier sa faute. Chaque saison des travaux rejoue l’un d’eux sur le marché : la force sert moins que la constance.',ch:[
    ['Le lion de Némée','Aucune arme ne perce sa peau : tu changes d’approche plutôt que de frapper plus fort.'],
    ['L’Hydre de Lerne','Deux têtes repoussent pour chaque tête tranchée. Tu ne moyennes plus une perte : tu la coupes.'],
    ['La biche de Cérynie','Un an de poursuite pour une biche : la régularité bat la vitesse.'],
    ['Les écuries d’Augias','Des années de désordre lavées en un jour. Ton journal, tenu chaque soir, n’a jamais besoin d’un fleuve.'],
    ['Le taureau de Crète','Tu ne combats pas la tendance : tu l’accompagnes, et tu la ramènes vivante.'],
    ['Les pommes des Hespérides','Le fruit d’or se cueille à maturité : ton objectif, ni avant, ni après.'],
    ['Cerbère','Le dernier travail ramène le chien des Enfers à la lumière : tu sais maintenant garder les trois portes de ton compte.']]},
  'Argo Prime':{c:'argo',mythe:'Une génération après Jason, l’Argo Prime reprend la mer des données avec un nouvel équipage. Le but n’est plus la Toison : c’est de durer, de port en port.',ch:[
    ['Le chantier','Athéna aide à bâtir le navire. Tu vérifies ta plateforme, tes règles, ta taille : on ne lève pas l’ancre sans checklist.'],
    ['La proue qui parle','La proue taillée dans le chêne de Dodone prévient du danger. Ta proue, c’est le calendrier des annonces.'],
    ['Les vents d’Éole','Les vents contraires sont dans l’outre : tu ne l’ouvres pas par curiosité.'],
    ['L’île des Harpies','Le bruit des réseaux vole ton attention : tu coupes, tu traces.'],
    ['Le détroit','Le passage est étroit, la liquidité aussi : tu entres petit.'],
    ['La tempête','Tu réduis la voile : la taille se règle sur la mer, pas sur l’envie.'],
    ['Le port','Tu rentres avec l’équipage entier. Une saison sans compte cramé est une victoire.']]},
  'La Pythie quantique':{c:'delphes',mythe:'À Delphes, la Pythie parle au nom d’Apollon, et ses oracles ont deux sens. En l’an 3000, elle lit des milliards de données : elle ne dit jamais l’avenir, seulement les probabilités.',ch:[
    ['Le parvis','« Connais-toi toi-même », dit l’inscription. Tu commences par tes chiffres.'],
    ['L’omphalos','Le centre du monde, c’est ton prix de référence : tout se mesure à partir de lui.'],
    ['Les deux sens de l’oracle','Crésus apprend qu’il détruira un grand empire ; c’est le sien. Une prévision a toujours deux lectures : tu poses ton invalidation.'],
    ['Le laurier','La Pythie mâche le laurier ; toi, tu relis tes leçons. La certitude ne vient pas, la méthode si.'],
    ['Le trépied','Trois pieds pour tenir : ton plan, ta taille, ton stop.'],
    ['La fumée','Le bruit monte des failles du rocher. Tu ne trades pas la fumée : tu attends que l’air soit clair.'],
    ['Le dernier oracle','Elle te dit enfin ce qu’elle dit à tous : rien n’est sûr, sauf ce que tu contrôles.']]},
  'Cnossos 3000':{c:'cnossos',mythe:'Sous le palais de Minos, à Cnossos, dort encore le Labyrinthe. En l’an 3000, la cité est devenue la plus grande salle de marché du monde, et ses couloirs sont plus profonds que jamais.',ch:[
    ['Le palais','Mille salles, une seule sortie. Tu dessines ton plan avant d’entrer.'],
    ['Les fresques','Les murs racontent les saisons d’avant : tu relis ton journal.'],
    ['Le taureau de Minos','Le roi n’a pas rendu le taureau promis : tu honores tes règles même quand le marché t’offre un cadeau.'],
    ['Les ateliers de Dédale','Les ailes, le Labyrinthe, les automates : l’outil ne remplace jamais la décision.'],
    ['Talos','Le géant de bronze fait le tour de l’île trois fois par jour. Ta routine aussi : préparation, séance, bilan.'],
    ['Le cœur','Le Minotaure est plus vieux que jamais. Tu le connais : tu ne le provoques plus.'],
    ['Le fil','Ariane te tend le fil, comme à chaque saison. Tu n’en as presque plus besoin : tu l’as en toi.']]}
};
function pqtSaison(S){S=S||(typeof psSaison==='function'?psSaison():null);return S&&PQT_SAISONS[S.nom]||null}

/* ═══ LES QUÊTES ═══
   Chaque étape : [titre, récit, source, nombre, carte du Codex]. La progression d'une étape se compte depuis qu'elle a commencé
   (pqtVie : toute l'histoire, comptes réels). Au bout : un titre (excl Q), un insigne, une carte de plus. */
var PQT_PAS={g:60,dr:80};
var PQT_FIN={g:400,dr:500};
var PQT_QUETES=[
  {id:'thesee',nom:'Thésée et le Minotaure',sous:'Le Labyrinthe, la marque de Minotor',ic:'link',o:'t-q-thesee',ins:'o:thesee',c:'thesee',
   intro:'Athènes doit livrer chaque année sept jeunes gens et sept jeunes filles au Minotaure. Thésée se porte volontaire.',e:[
    ['Le tribut d’Athènes','Égée apprend que son fils partira pour la Crète. Avant de partir, on prépare le voyage.','eq',2,'egee'],
    ['La voile noire','Le navire quitte le Pirée sous une voile noire ; Égée fait promettre la voile blanche au retour.','dsc',3,'egee-mer'],
    ['Ariane','À Cnossos, la fille de Minos s’éprend de Thésée et lui offre une pelote de fil.','lec',2,'ariane'],
    ['Le fil tendu','Thésée attache le fil à l’entrée et le déroule dans les couloirs.','dp',2,'fil-ariane'],
    ['Le Labyrinthe','Chaque tournant ressemble au précédent : seule la réflexion juste fait avancer.','orc',6,'labyrinthe'],
    ['Le Minotaure','Au cœur du dédale, le monstre attend. Thésée le terrasse.','boss',1,'minotaure'],
    ['La sortie','Le fil le ramène à la lumière. Il oubliera la voile blanche : toi, tu tiens ta routine jusqu’au bout.','dsc',5,'dedale']]},
  {id:'toison',nom:'La Toison d’or',sous:'Jason et les Argonautes',ic:'flag',o:'t-q-toison',ins:'o:toison',c:'toison',
   intro:'Pélias a pris le trône de Jason. Il lui promet de le rendre s’il rapporte la Toison d’or de Colchide.',e:[
    ['La sandale perdue','Jason arrive à Iolcos un seul pied chaussé, comme l’oracle l’avait annoncé : il annonce sa quête à tous.','pub',1,'jason'],
    ['L’équipage de l’Argo','Héraclès, Orphée, les Dioscures montent à bord : Jason réunit son équipage.','suiv',3,'argo'],
    ['Les Harpies','Les Argonautes délivrent Phinée des Harpies qui volent ses repas.','com',5,'harpies'],
    ['Les Symplégades','Une colombe lâchée devant les roches leur montre le moment de passer.','eq',3,'symplegades'],
    ['Médée','En Colchide, la fille du roi décide d’aider Jason.','lec',3,'medee'],
    ['Le dragon','Médée endort le dragon qui ne dort jamais.','dp',3,'dragon-colchide'],
    ['La Toison','Jason décroche la Toison du chêne sacré et reprend la mer.','ord',7,'colchide']]},
  {id:'travaux',nom:'Les Douze Travaux d’Héraclès',sous:'Douze épreuves, une seule constance',ic:'rosette',o:'t-q-travaux',ins:'o:travaux',c:'heracles',
   intro:'Pour expier un crime commis dans la folie, Héraclès sert douze ans le roi Eurysthée et accomplit douze travaux.',e:[
    ['Le lion de Némée','Aucune arme ne perce sa peau : Héraclès l’étouffe à mains nues.','dsc',3,'lion-nemee'],
    ['L’Hydre de Lerne','Pour chaque tête tranchée, deux repoussent : Iolaos brûle chaque cou.','dp',2,'hydre'],
    ['La biche de Cérynie','Il la poursuit un an entier.','vis',10,'biche'],
    ['Le sanglier d’Érymanthe','Il l’épuise dans la neige et le ramène vivant.','eq',3,'sanglier'],
    ['Les écuries d’Augias','Il détourne deux fleuves pour les laver en un jour.','jr',3,'augias'],
    ['Les oiseaux du Stymphale','Le bruit des crotales de bronze les fait s’envoler.','lk',15,'stymphale'],
    ['Le taureau de Crète','Il capture le taureau furieux de Minos.','mem',20,'taureau-crete'],
    ['Les juments de Diomède','Il dompte les juments qui mangeaient les hommes.','com',8,'juments'],
    ['La ceinture d’Hippolyte','Il rapporte la ceinture de la reine des Amazones.','orc',9,'ceinture'],
    ['Les bœufs de Géryon','Il va jusqu’au bout du monde chercher les bœufs du géant.','lec',4,'geryon'],
    ['Les pommes d’or','Il rapporte les fruits du jardin des Hespérides.','qz',3,'pommes-or'],
    ['Cerbère','Il ramène le chien des Enfers à la lumière.','boss',2,'cerbere']]},
  {id:'ulysse',nom:'Le Voyage d’Ulysse',sous:'Dix ans pour rentrer à Ithaque',ic:'compass',o:'t-q-ulysse',ins:'o:ulysse',c:'ulysse',
   intro:'Troie est tombée. Ulysse reprend la mer vers Ithaque ; il lui faudra dix ans.',e:[
    ['Le cheval de bois','La ruse d’Ulysse ouvre les portes de Troie : il raconte sa victoire.','pub',1,'cheval-troie'],
    ['Les Lotophages','Ceux qui ont goûté le lotus oublient le retour ; Ulysse les ramène de force.','dsc',3,'lotus'],
    ['Le Cyclope','« Personne » aveugle Polyphème et sort de la caverne.','dp',2,'polypheme'],
    ['L’outre d’Éole','En vue d’Ithaque, les compagnons ouvrent l’outre des vents.','eq',3,'outre'],
    ['Circé','La moly d’Hermès protège Ulysse des charmes de la magicienne.','lec',2,'aea'],
    ['Les Enfers','Ulysse interroge l’ombre du devin Tirésias.','orc',6,'enfers'],
    ['Les Sirènes','Attaché au mât, il écoute leur chant sans chavirer.','dsc',5,'sirenes'],
    ['Charybde et Scylla','Il choisit de perdre six marins plutôt que le navire.','dp',3,'scylla'],
    ['Calypso','Sept ans sur Ogygie ; il refuse l’immortalité pour rentrer.','ord',7,'ogygie'],
    ['Ithaque','Il tend l’arc que nul ne tend et retrouve Pénélope.','boss',1,'ithaque']]},
  {id:'troie',nom:'La guerre de Troie',sous:'Dix ans de siège, une nuit pour tomber',ic:'shield_lefthalf_fill',o:'t-q-troie',ins:'o:troie',c:'troie',
   intro:'Aux noces de Pélée et de Thétis, Éris jette une pomme d’or. Il en sortira la plus célèbre des guerres.',e:[
    ['La pomme de discorde','« À la plus belle » : trois déesses se la disputent.','com',3,'pomme-discorde'],
    ['Le jugement de Pâris','Le prince troyen doit juger : il choisit la promesse la plus séduisante.','nt',3,'paris'],
    ['Mille navires','Les Grecs se rassemblent pour reprendre Hélène.','suiv',3,'helene'],
    ['La colère d’Achille','Le meilleur guerrier se retire sous sa tente ; les Grecs souffrent.','dsc',5,'achille'],
    ['Hector','Le rempart de Troie combat jusqu’au bout.','dp',3,'hector'],
    ['Laocoon','« Je crains les Grecs, même quand ils font des présents. »','lec',3,'laocoon'],
    ['La chute','Le cheval entre dans la ville ; la nuit, Troie tombe.','boss',1,'cheval-troie']]},
  {id:'titans',nom:'La Titanomachie',sous:'La guerre des dieux et des Titans',ic:'bolt',o:'t-q-titans',ins:'o:titans',c:'zeus',
   intro:'Cronos dévore ses enfants pour garder son trône. Le dernier, Zeus, grandit en secret en Crète.',e:[
    ['Cronos','Le Titan avale ses enfants un à un.','eq',2,'cronos'],
    ['La pierre de Rhéa','Rhéa donne à Cronos une pierre emmaillotée à la place de Zeus.','dsc',3,'rhea'],
    ['Métis','La Ruse fait boire à Cronos une potion : il rend ses enfants.','lec',2,'metis'],
    ['Les Cyclopes','Délivrés par Zeus, ils lui forgent la foudre.','orc',6,'cyclopes'],
    ['Les Hécatonchires','Les géants aux cent bras se rangent aux côtés de Zeus.','com',5,'hecatonchires'],
    ['Le Tartare','Les Titans vaincus sont enfermés dans l’abîme.','boss',1,'tartare']]},
  {id:'persee',nom:'Persée et Méduse',sous:'Le regard qui pétrifie',ic:'eye',o:'t-q-persee',ins:'o:persee',c:'persee',
   intro:'Le roi Polydecte exige de Persée la tête de Méduse, la Gorgone dont le regard change en pierre.',e:[
    ['La besace','Les nymphes lui confient la kibisis, la besace magique.','pub',1,'kibisis'],
    ['Les Grées','Il vole l’œil unique des trois sœurs pour apprendre le chemin.','lec',2,'graees'],
    ['Les sandales ailées','Hermès lui prête ses sandales.','eq',3,'sandales'],
    ['Le bouclier','Athéna lui donne un bouclier poli comme un miroir.','dp',2,'egide'],
    ['Méduse','Il la regarde dans le reflet et tranche sa tête.','orc',6,'meduse'],
    ['Andromède','Sur le chemin du retour, il délivre Andromède enchaînée au rocher.','boss',1,'andromede']]},
  {id:'orphee',nom:'Orphée et Eurydice',sous:'Ne te retourne pas',ic:'waveform',o:'t-q-orphee',ins:'o:orphee',c:'orphee',
   intro:'Eurydice meurt d’une morsure de serpent. Orphée descend aux Enfers la chercher, sa lyre à la main.',e:[
    ['La lyre','Son chant charme les bêtes, les arbres et les pierres.','lk',10,'lyre'],
    ['Charon','Le passeur accepte de le faire traverser.','qz',2,'charon'],
    ['Hadès','Le maître des morts se laisse émouvoir.','dsc',3,'hades'],
    ['Perséphone','La reine des Enfers rend Eurydice, à une condition : ne pas se retourner.','dp',2,'persephone'],
    ['La remontée','Il ne doit pas regarder derrière lui. Toi, tu ne regardes pas le trade d’hier.','dp',4,'eurydice']]},
  {id:'promethee',nom:'Prométhée',sous:'Le feu volé aux dieux',ic:'flame',o:'t-q-promethee',ins:'o:promethee',c:'promethee',
   intro:'À Mékôné, Prométhée trompe Zeus au partage des sacrifices. Puis il vole le feu pour le donner aux hommes.',e:[
    ['Mékôné','Il fait choisir à Zeus les os couverts de graisse.','lec',2,'mekone'],
    ['Le feu','Il cache le feu dans une tige de férule et le rapporte aux hommes.','eq',3,'hephaistos'],
    ['Pandore','Zeus envoie aux hommes la première femme et sa jarre.','dsc',4,'pandore'],
    ['La jarre','Les maux s’échappent ; l’Espérance reste au fond.','orc',6,'jarre'],
    ['Le Caucase','Enchaîné, il voit chaque jour l’aigle revenir.','dp',3,'elpis'],
    ['La délivrance','Héraclès abat l’aigle et libère le Titan.','boss',1,'heracles']]}
];
// La carte d'Eurydice (l'étape finale d'Orphée) : une héroïne de plus au Codex.
pcdAj('her',[
['eurydice',3,'Eurydice','Celle qu’on ne regarde pas','moon','Eurydice, l’épouse d’Orphée, meurt d’une morsure de serpent. Orphée obtient d’Hadès de la ramener, à condition de ne pas se retourner avant la sortie ; il se retourne, et elle disparaît.','Ce qui est derrière toi (le trade d’hier) ne revient pas parce que tu le regardes : avance.','t:couts-irrecuperables l:me-tilt','']
]);

/* ═══ LE BOSS DE LA SEMAINE ═══
   L'annonce forte de la semaine (le calendrier tenu à la main, MACRO_CAL ; sinon l'agenda) : le NFP, puis la Fed, le CPI, le PPI.
   Le vaincre : le jour de l'annonce, ton bilan du soir fait et toutes tes règles tenues (une journée parfaite). Sans annonce forte,
   le Sphinx : trois journées parfaites dans la semaine. */
var PQT_BOSS={
  NFP:{nom:'Le Cyclope du NFP',c:'polypheme',ic:'eye_slash',an:'NFP',quoi:'l’emploi américain',
    txt:'Le premier vendredi du mois, le Cyclope de l’emploi ouvre son œil unique : le NFP fait bondir le Nasdaq en une seconde. Comme Ulysse, on le vainc en restant « Personne » — petite taille, aucune entrée sur le chiffre.'},
  FOMC:{nom:'Le Typhon de la Fed',c:'typhon',ic:'waveform',an:'FOMC',quoi:'la Fed',
    txt:'Le Typhon aux cent têtes se lève quand la Fed parle : décision, conférence ou compte rendu, le marché change de visage en quelques minutes. Zeus l’a vaincu en tenant bon.'},
  CPI:{nom:'L’Hydre du CPI',c:'hydre',ic:'arrow_branch',an:'CPI',quoi:'l’inflation',
    txt:'L’Hydre de l’inflation : pour chaque tête tranchée, deux repoussent. Le CPI fait repousser les mouvements dans tous les sens ; on ne la combat pas en ajoutant des contrats.'},
  PPI:{nom:'La Chimère du PPI',c:'chimere',ic:'flame',an:'PPI',quoi:'les prix à la production',
    txt:'Lion, chèvre et serpent : le PPI mêle trois lectures qui se contredisent. Bellérophon l’a vaincue d’en haut ; toi, depuis ton plan.'},
  SPHINX:{nom:'Le Sphinx de la semaine',c:'sphinx',ic:'question_circle',an:'',quoi:'',
    txt:'Pas d’annonce forte cette semaine : le Sphinx pose son énigme à tous les traders. Sa réponse, comme celle d’Œdipe, tient en un mot : la discipline.'}
};
var PQT_BOSS_ORDRE=['NFP','FOMC','CPI','PPI'];
var PQT_BOSS_R={g:150,dr:250};

/* ═══ LES INSIGNES DES MYTHES ET DES LÉGENDES ═══ (au format o:… de PS_INS_RE) */
var PQT_INS={};
PQT_QUETES.forEach(function(q){PQT_INS[q.ins]={nom:'',per:'Quête',ic:q.ic,r:'legendaire',pour:'la quête « '+q.nom+' » terminée',q:q.id}});
PQT_INS['o:thesee'].nom='Vainqueur du Minotaure';PQT_INS['o:toison'].nom='Porteur de la Toison';PQT_INS['o:travaux'].nom='Les Douze Travaux';
PQT_INS['o:ulysse'].nom='Rentré à Ithaque';PQT_INS['o:troie'].nom='Le cheval de bois';PQT_INS['o:titans'].nom='Vainqueur des Titans';
PQT_INS['o:persee'].nom='Le reflet de Méduse';PQT_INS['o:orphee'].nom='Le regard d’Orphée';PQT_INS['o:promethee'].nom='Le feu de Prométhée';
PQT_INS['o:travaux'].r='mythique';PQT_INS['o:titans'].r='mythique';
[[7,'Initié de Delphes','rare'],[30,'Pythie des marchés','legendaire'],[100,'Voix de l’Oracle','mythique']].forEach(function(x){
  PQT_INS['o:or'+x[0]]={nom:x[1],per:'L’Oracle de Delphes',ic:'oracle',r:x[2],pour:x[0]+' jours d’Oracle d’affilée',or:x[0]}});
[[1,'Premier monstre vaincu','rare'],[5,'Tueur de Cyclopes','epique'],[20,'Fléau des monstres','legendaire']].forEach(function(x){
  PQT_INS['o:bo'+x[0]]={nom:x[1],per:'Le boss de la semaine',ic:'relique',r:x[2],pour:(x[0]>1?x[0]+' boss de la semaine vaincus':'un premier boss de la semaine vaincu'),bo:x[0]}});
[[50,'Lecteur du Codex','rare'],[150,'Archiviste du Codex','epique'],[300,'Bibliothécaire d’Alexandrie','legendaire']].forEach(function(x){
  PQT_INS['o:cx'+x[0]]={nom:x[1],per:'Le Codex',ic:'collection',r:x[2],pour:x[0]+' cartes du Codex',cx:x[0]}});
PQT_INS['o:cxall']={nom:'Gardien du Codex',per:'Le Codex',ic:'collection',r:'mythique',pour:'toutes les cartes du Codex',cx:-1};
[['pri','Témoin de Chaos'],['tit','Mémoire des Titans'],['oly','Familier de l’Olympe'],['die','Ami des dieux'],['her','Compagnon des héros'],
 ['cre','Dompteur de monstres'],['lie','Cartographe du mythe'],['obj','Gardien des reliques'],['leg','Héritier des légendes'],
 ['evt','Archiviste des krachs'],['mem','Langue des salles de marché'],['ecr','Cinéphile de Wall Street'],['liv','Bibliothèque du trader']].forEach(function(x){
  PQT_INS['o:cx-'+x[0]]={nom:x[1],per:'Le Codex',ic:'collection',r:'epique',pour:'toute la famille « '+PCD_FAM.find(function(f){return f[0]===x[0]})[1]+' »',fam:x[0]}});
function pqtInsInfo(id){
  var I=PQT_INS[id];if(!I)return null;var R=PS_RARE[I.r]||PS_RARE.rare;
  return {id:id,k:'o',t:'',nom:I.nom,titre:I.nom,per:I.per,ic:I.ic,r:I.r,c:R.c,pour:I.pour};
}

/* ═══ LES TITRES DES MYTHES ET DES LÉGENDES ═══ (le trésor : des titres, montrés sous le pseudo, jamais dans un coffre ni à la
   Néo-Agora ni au marché — excl) */
(function(){
  if(typeof PS_OBJ==='undefined')return;
  var T=[
    ['t-q-thesee','Vainqueur du Minotaure','legendaire','Q:thesee'],['t-q-toison','Porteur de la Toison d’or','legendaire','Q:toison'],
    ['t-q-travaux','Tueur de l’Hydre','mythique','Q:travaux'],['t-q-ulysse','Rentré à Ithaque','legendaire','Q:ulysse'],
    ['t-q-troie','Bâtisseur du cheval de bois','epique','Q:troie'],['t-q-titans','Vainqueur des Titans','mythique','Q:titans'],
    ['t-q-persee','Tueur de Gorgone','epique','Q:persee'],['t-q-orphee','Qui ne se retourne pas','epique','Q:orphee'],
    ['t-q-promethee','Porteur du feu','legendaire','Q:promethee'],
    ['t-o-7','Initié de Delphes','rare','O:7'],['t-o-30','Pythie des marchés','legendaire','O:30'],['t-o-100','Voix de l’Oracle','mythique','O:100'],
    ['t-b-5','Tueur de Cyclopes','epique','B:5'],['t-b-20','Fléau des monstres','legendaire','B:20'],
    ['t-c-150','Archiviste du Codex','epique','C:150'],['t-c-all','Gardien du Codex','mythique','C:all'],
    ['t-c-myt','Mémoire de l’Olympe','legendaire','C:myt'],['t-c-tra','Historien des krachs','legendaire','C:tra'],['t-c-cul','Culture de desk','epique','C:cul']
  ];
  T.forEach(function(x){PS_OBJ[x[0]]={t:'titre',nom:x[1],r:x[2],excl:x[3]}});
})();
// Où se trouve un titre des mythes (le trésor, « Où le trouver ») ; les autres objets, comme avant.
(function(){
  if(typeof psObjSource!=='function')return;
  var b=psObjSource;psObjSource=function(id){
    var o=psObjet(id);if(!o||typeof o.excl!=='string'||!/^[QOBC]:/.test(o.excl))return b.apply(this,arguments);
    var v=o.excl.slice(2), k=o.excl.charAt(0);
    if(k==='Q'){var q=PQT_QUETES.find(function(z){return z.id===v});return 'La quête « '+(q?q.nom:v)+' »'}
    if(k==='O')return v+' jours d’Oracle de Delphes d’affilée';
    if(k==='B')return v+' boss de la semaine vaincus';
    if(v==='all')return 'Toutes les cartes du Codex';
    if(v==='myt')return 'Toute la mythologie du Codex';
    if(v==='tra')return 'Les légendes et les événements du Codex';
    if(v==='cul')return 'Toute la culture des traders du Codex';
    return v+' cartes du Codex';
  };
})();
