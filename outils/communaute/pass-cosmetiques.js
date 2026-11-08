/* ══════════════════════════════════════════════════════════════════════
   LE PASS : LES OBJETS ET LA CARTE DE TRADER (outils/communaute/pass-cosmetiques.js)
   Ce qu'on gagne sur la piste, dans les coffres et à la Néo-Agora, et qu'on porte dans la Communauté (mythologie × trading × futur) :
   · les cadres, autour de la photo, partout où elle paraît (le Fil, les commentaires, le profil, le Classement, Explorer) ;
   · les bannières, le fond de la carte de trader et de l'en-tête du profil ;
   · les titres, sous le pseudo (le profil, le Classement, la carte) ; les citations, sur le profil et la carte ;
   · les habillages de certificat : la matière des certificats de payout et de challenge validé que le trader dessine
     (le labyrinthe, la lentille et la lueur ; le montant reste vert, le record reste en or) ;
   · (lot 3, 31 octobre 2026) les avatars, à la place de la photo partout dans la Communauté ; les typographies, celle du pseudo de
     la carte, de la plaque, du podium et de l'en-tête du profil (jamais le Fil) ; les ambiances, la teinte de la carte, du haut de
     ton Pass, de ta plaque et de tes images partagées (jamais le vert, le rouge ni l'or de l'action).
   Six raretés (PS_RARE : Mortel, Héroïque, Titan, Olympien, Divin, Primordial) ; excl = seulement sur la piste de la saison ; depart = donnés au départ. Le sceau du niveau
   (une capsule grise, le point à la couleur de la ligue, le niveau) suit le pseudo dans le Fil et le Classement.
   ══════════════════════════════════════════════════════════════════════ */
var PS_OBJ={
  // Les cadres
  'c-verre':{t:'cadre',nom:'Verre holographique',r:'commun',depart:1},
  'c-ardoise':{t:'cadre',nom:'Ardoise d’hoplite',r:'commun',excl:'A10'},
  'c-nuit':{t:'cadre',nom:'Nyx, session de nuit',r:'commun'},
  'c-acier':{t:'cadre',nom:'Acier d’Héphaïstos',r:'peucommun',excl:'A40'},
  'c-marbre':{t:'cadre',nom:'Marbre du parquet',r:'peucommun'},
  'c-bronze':{t:'cadre',nom:'Taureau de bronze',r:'peucommun'},
  'c-egee':{t:'cadre',nom:'Égée liquide',r:'rare',excl:'A80'},
  'c-meandre':{t:'cadre',nom:'Méandre de néon',r:'rare'},
  'c-fil':{t:'cadre',nom:'Fil d’or optique',r:'rare',excl:'B10'},
  'c-aurore':{t:'cadre',nom:'Éos, pré-ouverture',r:'epique'},
  'c-pourpre':{t:'cadre',nom:'Pourpre de Tyr',r:'epique'},
  'c-obsidienne':{t:'cadre',nom:'Obsidienne dark pool',r:'epique'},
  'c-labyrinthe':{t:'cadre',nom:'Labyrinthe quantique',r:'legendaire',excl:'A50'},
  'c-or':{t:'cadre',nom:'Lingot de Mycènes',r:'legendaire'},
  'c-minotaure':{t:'cadre',nom:'Cyber-Minotaure',r:'mythique',excl:'A100'},
  'c-olympe':{t:'cadre',nom:'Olympe Exchange',r:'mythique'},
  // Les bannières
  'b-nuit':{t:'banniere',nom:'Nuit sur le Nasdaq',r:'commun',depart:1},
  'b-ardoise':{t:'banniere',nom:'Ardoise du desk',r:'commun'},
  'b-sable':{t:'banniere',nom:'Crète 3000',r:'commun'},
  'b-marbre':{t:'banniere',nom:'Marbre du parquet',r:'peucommun',excl:'A70'},
  'b-aube':{t:'banniere',nom:'Pré-marché sur l’Égée',r:'peucommun'},
  'b-egee':{t:'banniere',nom:'Égée de liquidité',r:'rare'},
  'b-bougies':{t:'banniere',nom:'Les bougies de Delphes',r:'rare'},
  'b-labyrinthe':{t:'banniere',nom:'Labyrinthe du carnet',r:'epique',excl:'A25'},
  'b-meandre':{t:'banniere',nom:'Méandre de néon',r:'epique',excl:'B30'},
  'b-aurore':{t:'banniere',nom:'Éos, l’ouverture',r:'epique'},
  'b-pourpre':{t:'banniere',nom:'Comptoir de Tyr',r:'legendaire'},
  'b-or':{t:'banniere',nom:'Feuille d’or de Midas',r:'legendaire',excl:'B70'},
  'b-minotaure':{t:'banniere',nom:'Minotaure haussier',r:'mythique',excl:'B100'},
  'b-olympe':{t:'banniere',nom:'Olympe orbital',r:'mythique'},
  // Les titres
  't-apprenti':{t:'titre',nom:'Apprenti du Labyrinthe',r:'commun',depart:1},
  't-hoplite':{t:'titre',nom:'Hoplite du carnet',r:'commun',excl:'A30'},
  't-scalpeur':{t:'titre',nom:'Scalpeur d’Éos',r:'peucommun'},
  't-veilleur':{t:'titre',nom:'Sentinelle des annonces',r:'peucommun'},
  't-stoique':{t:'titre',nom:'Stoïque',r:'peucommun'},
  't-argonaute':{t:'titre',nom:'Argonaute du Nasdaq',r:'rare'},
  't-gardien':{t:'titre',nom:'Gardien du fil',r:'rare'},
  't-stratege':{t:'titre',nom:'Stratège quant',r:'rare',excl:'A90'},
  't-patient':{t:'titre',nom:'Patience d’Ulysse',r:'rare'},
  't-discipline':{t:'titre',nom:'Main d’Héphaïstos',r:'epique'},
  't-oracle':{t:'titre',nom:'Oracle de l’order flow',r:'epique'},
  't-thesee':{t:'titre',nom:'Thésée, tueur de drawdown',r:'legendaire',excl:'B50'},
  't-maitre':{t:'titre',nom:'Maître du Labyrinthe',r:'legendaire',excl:'A75'},
  't-heros':{t:'titre',nom:'Héros de la Néo-Agora',r:'legendaire'},
  't-minotaure':{t:'titre',nom:'Minotaure de Wall Street',r:'mythique'},
  // le titre du treizième travail de la saison (les douze faits) : ni coffre, ni Néo-Agora
  't-heracles':{t:'titre',nom:'Héraclès du Labyrinthe',r:'mythique',excl:'T13'},
  // Les citations
  'q-plan':{t:'citation',nom:'Le plan d’abord, le trade ensuite.',r:'commun',depart:1},
  'q-trade':{t:'citation',nom:'Un trade à la fois.',r:'commun',excl:'A20'},
  'q-stop':{t:'citation',nom:'Mon stop est ma liberté.',r:'commun'},
  'q-ego':{t:'citation',nom:'Le marché se moque de l’ego des dieux.',r:'peucommun',excl:'A60'},
  'q-patience':{t:'citation',nom:'Ulysse a attendu dix ans. J’attends mon setup.',r:'peucommun'},
  'q-fil':{t:'citation',nom:'Je tiens le fil.',r:'rare'},
  'q-calme':{t:'citation',nom:'Icare n’avait pas de stop.',r:'rare'},
  'q-process':{t:'citation',nom:'Je juge mon process, pas mon P&L.',r:'epique'},
  'q-temps':{t:'citation',nom:'Chronos travaille pour le discipliné.',r:'epique'},
  'q-labyrinthe':{t:'citation',nom:'Chaque labyrinthe a une sortie : mon plan.',r:'legendaire',excl:'B90'},
  // Les habillages de certificat
  'k-labyrinthe':{t:'cert',nom:'Labyrinthe vert',r:'commun',depart:1},
  'k-bronze':{t:'cert',nom:'Taureau de bronze',r:'peucommun'},
  'k-marbre':{t:'cert',nom:'Marbre du parquet',r:'rare'},
  'k-egee':{t:'cert',nom:'Égée liquide',r:'rare'},
  'k-obsidienne':{t:'cert',nom:'Obsidienne dark pool',r:'epique'},
  'k-pourpre':{t:'cert',nom:'Pourpre de Tyr',r:'epique',excl:'B40'},
  'k-minotaure':{t:'cert',nom:'Cyber-Minotaure',r:'legendaire'},
  // Les avatars (lot 3, 31 octobre 2026) : un fond et un glyphe, à la place de la photo partout dans la Communauté
  'a-taureau':{t:'avatar',nom:'Taureau de Minotor',r:'commun',depart:1},
  'a-sablier':{t:'avatar',nom:'Sablier de Chronos',r:'commun'},
  'a-flamme':{t:'avatar',nom:'Feu de Prométhée',r:'commun'},
  'a-lune':{t:'avatar',nom:'Lune d’Artémis',r:'peucommun'},
  'a-soleil':{t:'avatar',nom:'Soleil d’Apollon',r:'peucommun'},
  'a-boussole':{t:'avatar',nom:'Boussole d’Ulysse',r:'peucommun'},
  'a-oeil':{t:'avatar',nom:'Œil d’Argus',r:'rare'},
  'a-foudre':{t:'avatar',nom:'Foudre de Zeus',r:'rare'},
  'a-egide':{t:'avatar',nom:'L’Égide',r:'epique'},
  'a-marteau':{t:'avatar',nom:'Marteau d’Héphaïstos',r:'epique'},
  'a-oracle':{t:'avatar',nom:'Oracle de Delphes',r:'legendaire'},
  'a-cyber':{t:'avatar',nom:'Cyber-Minotaure',r:'mythique'},
  // Les typographies : la police du pseudo (la carte, la plaque, le podium, l'en-tête du profil ; jamais le Fil)
  'p-systeme':{t:'police',nom:'Système',r:'commun',depart:1},
  'p-hoplite':{t:'police',nom:'Hoplite',r:'commun'},
  'p-terminal':{t:'police',nom:'Terminal',r:'peucommun'},
  'p-inscription':{t:'police',nom:'Inscription',r:'peucommun'},
  'p-quantique':{t:'police',nom:'Quantique',r:'rare'},
  'p-neon':{t:'police',nom:'Néon de Cnossos',r:'rare'},
  'p-olympe':{t:'police',nom:'Olympe',r:'epique'},
  'p-oracle':{t:'police',nom:'Oracle',r:'legendaire'},
  'p-cyber':{t:'police',nom:'Cyber-Minotaure',r:'mythique'},
  // Les ambiances : la teinte de ta carte, du haut de ton Pass, de ta plaque et de tes images partagées
  'm-olympe':{t:'ambiance',nom:'Nuit de l’Olympe',r:'commun',depart:1},
  'm-eos':{t:'ambiance',nom:'Aube d’Éos',r:'commun'},
  'm-egee':{t:'ambiance',nom:'Égée profonde',r:'peucommun'},
  'm-marbre':{t:'ambiance',nom:'Marbre du Parthénon',r:'peucommun'},
  'm-forge':{t:'ambiance',nom:'Forge d’Héphaïstos',r:'rare'},
  'm-tyr':{t:'ambiance',nom:'Pourpre de Tyr',r:'rare'},
  'm-midas':{t:'ambiance',nom:'Or de Midas',r:'epique'},
  'm-cnossos':{t:'ambiance',nom:'Néon de Cnossos',r:'legendaire'},
  /* Les objets du 7 novembre 2026 (la direction artistique des objets : pass-cosmetiques.css, note communaute-pass-cosmetiques) :
     des cadres de métal gravé, des bannières d'œuvres antiques, des avatars de pièces et de têtes antiques. Jamais un identifiant
     ancien renommé ni retiré : seulement des ajouts (ils entrent d'eux-mêmes dans les coffres, la Néo-Agora et le marché). */
  'c-fer':{t:'cadre',nom:'Fer de Sparte',r:'commun'},
  'c-cuivre':{t:'cadre',nom:'Cuivre de Chypre',r:'commun'},
  'c-orichalque':{t:'cadre',nom:'Orichalque de l’Atlantide',r:'peucommun'},
  'c-attique':{t:'cadre',nom:'Vase attique',r:'peucommun'},
  'c-laurion':{t:'cadre',nom:'Argent du Laurion',r:'rare'},
  'c-lapis':{t:'cadre',nom:'Lapis de Babylone',r:'rare'},
  'c-electrum':{t:'cadre',nom:'Électrum de Crésus',r:'epique'},
  'c-ivoire':{t:'cadre',nom:'Ivoire de Cnossos',r:'epique'},
  'c-caducee':{t:'cadre',nom:'Caducée d’Hermès',r:'legendaire'},
  'c-achille':{t:'cadre',nom:'Bouclier d’Achille',r:'legendaire'},
  'c-ouroboros':{t:'cadre',nom:'Ouroboros des cycles',r:'mythique'},
  'c-adamant':{t:'cadre',nom:'Adamant des Titans',r:'mythique'},
  'b-egibi':{t:'banniere',nom:'Le relevé des Egibi',r:'commun'},
  'b-poseidonia':{t:'banniere',nom:'Colonnes de Poséidonia',r:'commun'},
  'b-balance':{t:'banniere',nom:'La balance du marchand',r:'peucommun'},
  'b-char':{t:'banniere',nom:'Le char de Mycènes',r:'peucommun'},
  'b-quadriges':{t:'banniere',nom:'Course des quadriges',r:'rare'},
  'b-ariane':{t:'banniere',nom:'Le fil d’Ariane',r:'rare'},
  'b-attelage':{t:'banniere',nom:'L’attelage d’or',r:'epique'},
  'b-noeud':{t:'banniere',nom:'Le nœud d’Héraclès',r:'epique'},
  'b-griffon':{t:'banniere',nom:'Le griffon, gardien de l’or',r:'legendaire'},
  'b-dionysos':{t:'banniere',nom:'Triomphe de Dionysos',r:'mythique'},
  // les bannières du trading (8 novembre 2026 : « Fais des bannières trading aussi ! ») : les Bourses, les banques, les quais, la panique
  'b-wallstreet':{t:'banniere',nom:'Le temple de Wall Street',r:'commun'},
  'b-douane':{t:'banniere',nom:'Le péage d’Hermès',r:'commun'},
  'b-greenock':{t:'banniere',nom:'Le quai des Argonautes',r:'peucommun'},
  'b-royal':{t:'banniere',nom:'L’agora de Londres',r:'peucommun'},
  'b-banque':{t:'banniere',nom:'Le trésor de la Banque',r:'rare'},
  'b-rotonde':{t:'banniere',nom:'La rotonde des agioteurs',r:'rare'},
  'b-brongniart':{t:'banniere',nom:'Le temple de Brongniart',r:'epique'},
  'b-beurs':{t:'banniere',nom:'La cour des marchands',r:'epique'},
  'b-panique':{t:'banniere',nom:'L’heure de Pan',r:'legendaire'},
  'b-oudebeurs':{t:'banniere',nom:'La première Bourse',r:'mythique'},
  'a-chouette':{t:'avatar',nom:'Chouette d’Athènes',r:'commun'},
  'a-aigle':{t:'avatar',nom:'Aigle de Macédoine',r:'commun'},
  'a-arethuse':{t:'avatar',nom:'Aréthuse de Syracuse',r:'peucommun'},
  'a-zeus':{t:'avatar',nom:'Zeus de Philippe',r:'peucommun'},
  'a-athena':{t:'avatar',nom:'Athéna du Laurion',r:'rare'},
  'a-nike':{t:'avatar',nom:'Niké d’Alexandre',r:'rare'},
  'a-alexandre':{t:'avatar',nom:'Alexandre aux cornes d’Ammon',r:'epique'},
  'a-meduse':{t:'avatar',nom:'Gorgone d’or',r:'epique'},
  'a-athena-or':{t:'avatar',nom:'Athéna casquée d’or',r:'legendaire'},
  'a-demetrios':{t:'avatar',nom:'Démétrios aux cornes de taureau',r:'legendaire'},
  'a-cresus':{t:'avatar',nom:'Lion et taureau de Crésus',r:'mythique'},
  'a-minotaure':{t:'avatar',nom:'Minotaure du peintre de Pan',r:'mythique'},
  't-chouette':{t:'titre',nom:'Gardien de la chouette',r:'commun'},
  't-pesee':{t:'titre',nom:'Maître de la balance',r:'peucommun'},
  't-cycles':{t:'titre',nom:'Lecteur des cycles',r:'rare'},
  't-argo':{t:'titre',nom:'Pilote de l’Argo',r:'epique'},
  't-cresus':{t:'titre',nom:'Héritier de Crésus',r:'legendaire'},
  'q-balance':{t:'citation',nom:'La balance ne ment jamais.',r:'commun'},
  'q-ariane':{t:'citation',nom:'Mon fil, c’est mon plan.',r:'peucommun'},
  'q-cycles':{t:'citation',nom:'Tout cycle revient : je l’attends.',r:'rare'},
  'q-oracle':{t:'citation',nom:'L’Oracle parle, le marché tranche.',r:'epique'},
  /* Les objets du trading (vague 4, 8 novembre 2026 : « ajoute encore des éléments trading ») — six cadres, six avatars, six
     ambiances, six titres, six citations, sur les six raretés ; ni de départ ni de la piste : les coffres, la Néo-Agora (jamais un
     Primordial) et le marché, aux prix de leur rareté. Les citations sont des proverbes de marché, sans nom (« Le marché peut rester
     irrationnel… », souvent prêté à Keynes, n'a pas de source sûre : il reste un proverbe). */
  'c-ticker':{t:'cadre',nom:'Ruban du téléscripteur',r:'commun'},
  'c-corbeille':{t:'cadre',nom:'Corbeille de Brongniart',r:'peucommun'},
  'c-chandeliers':{t:'cadre',nom:'Chandeliers gravés',r:'rare'},
  'c-carnet':{t:'cadre',nom:'Carnet d’ordres d’Hermès',r:'epique'},
  'c-cloche':{t:'cadre',nom:'Cloche de Wall Street',r:'legendaire'},
  'c-hausse':{t:'cadre',nom:'Hausse et baisse de l’Olympe',r:'mythique'},
  'a-cloche':{t:'avatar',nom:'Cloche de l’ouverture',r:'commun'},
  'a-colonnes':{t:'avatar',nom:'Colonnes de la Bourse',r:'peucommun'},
  'a-chandeliers':{t:'avatar',nom:'Chandeliers d’Hermès',r:'rare'},
  'a-ours':{t:'avatar',nom:'L’Ours de la baisse',r:'epique'},
  'a-taureau-hausse':{t:'avatar',nom:'Le Taureau de la hausse',r:'legendaire'},
  'a-taureau-ours':{t:'avatar',nom:'Le Taureau et l’Ours',r:'mythique'},
  'm-londres':{t:'ambiance',nom:'Brume de Londres',r:'commun'},
  'm-newyork':{t:'ambiance',nom:'Ouverture de New York',r:'peucommun'},
  'm-asie':{t:'ambiance',nom:'Session de Séléné',r:'rare'},
  'm-cloture':{t:'ambiance',nom:'Clôture d’Hespéros',r:'epique'},
  'm-salle':{t:'ambiance',nom:'Salle des marchés orbitale',r:'legendaire'},
  'm-ouranos':{t:'ambiance',nom:'Carnet d’Ouranos',r:'mythique'},
  't-cloche':{t:'titre',nom:'Sonneur de la cloche',r:'commun'},
  't-carnet':{t:'titre',nom:'Lecteur du carnet',r:'peucommun'},
  't-spread':{t:'titre',nom:'Funambule du spread',r:'rare'},
  't-asie':{t:'titre',nom:'Veilleur de la session d’Asie',r:'epique'},
  't-volatilite':{t:'titre',nom:'Dompteur de la volatilité',r:'legendaire'},
  't-krach':{t:'titre',nom:'Survivant des krachs',r:'mythique'},
  'q-tendance':{t:'citation',nom:'La tendance est ton amie.',r:'commun'},
  'q-rumeur':{t:'citation',nom:'Achète la rumeur, vends la nouvelle.',r:'peucommun'},
  'q-pertes':{t:'citation',nom:'Coupe tes pertes, laisse courir tes gains.',r:'rare'},
  'q-escalier':{t:'citation',nom:'Le marché monte par l’escalier et descend par l’ascenseur.',r:'epique'},
  'q-solvable':{t:'citation',nom:'Le marché peut rester irrationnel plus longtemps que tu ne restes solvable.',r:'legendaire'},
  'q-cloche':{t:'citation',nom:'Personne ne sonne la cloche au sommet.',r:'mythique'}
};
var PS_TYPE_NOM={cadre:'Cadre',banniere:'Bannière',titre:'Titre',citation:'Citation',cert:'Certificat',avatar:'Avatar',police:'Typographie',ambiance:'Ambiance'};
// D'où vient un objet de la saison (la piste) ; les autres : les coffres et la Néo-Agora.
function psObjSource(id){
  var o=psObjet(id);if(!o)return '';
  if(o.depart)return 'Donné au départ';
  if(o.excl==='T13')return 'Le treizième travail de la saison';
  if(o.excl){var v=o.excl.charAt(0),n=o.excl.slice(1);return 'Piste de la saison · niveau '+n+(v==='B'?', voie d’Ariane':'')}
  if(o.r==='mythique')return 'Coffre du Minotaure';
  return 'Coffres et Néo-Agora';
}
// Les couleurs d'un cadre (le dessin de la carte de trader en image).
var PS_CADRE_CV={
  'c-verre':['#FFFFFF','#9a9aa0','#FFFFFF'],'c-ardoise':['#C7C7CC','#636366','#AEAEB2'],'c-nuit':['#6E7BFF','#1B235E','#4F5BD5'],
  'c-acier':['#F2F2F7','#636366','#E5E5EA','#48484A'],'c-marbre':['#FBFAF7','#CFCAC0','#FFFFFF','#B9B3A8'],'c-bronze':['#F0B985','#8A5428','#E2A26C','#6B3F1C'],
  'c-egee':['#8FD0FF','#0A5CC2','#C9E8FF','#0B4FA8'],'c-meandre':['#EBDDB0','#2A2418','#EBDDB0','#2A2418'],'c-fil':['#F6E3A0','#B9892C','#F6E3A0','#B9892C'],
  'c-aurore':['#FF9F6B','#FFD6A8','#C77DFF','#7A6BFF'],'c-pourpre':['#E2A6FF','#5B1E8C','#C77DFF','#3D1060'],'c-obsidienne':['#636366','#000000','#AEAEB2','#0b0b0d'],
  'c-labyrinthe':['#F3DC8A','#3A2A08','#E7C25A','#2A1E06'],'c-or':['#FFF3C2','#C9971F','#FFE38A','#8A6512'],'c-minotaure':['#FF4FB0','#FFC93C','#FF8AD0','#7A1F52'],
  'c-olympe':['#FFFFFF','#BDE3FF','#FFE38A','#E2A6FF']
};
// Les bannières en image : le fond, la lueur, le motif (lignes du labyrinthe, méandre, bougies, taureau).
var PS_BAN_CV={
  'b-nuit':{f:['#141833','#07080f'],l:'rgba(110,123,255,.35)'},
  'b-ardoise':{f:['#2C2C2E','#0E0E10'],l:'rgba(255,255,255,.08)'},
  'b-sable':{f:['#3a2c1c','#120d08'],l:'rgba(240,205,150,.32)'},
  'b-marbre':{f:['#4a4844','#1f1e1c'],l:'rgba(255,255,255,.2)',m:'veines'},
  'b-aube':{f:['#1a1430','#a8603f'],l:'rgba(242,184,128,.35)'},
  'b-egee':{f:['#06294f','#021428'],l:'rgba(143,208,255,.35)',m:'vagues'},
  'b-bougies':{f:['#1c1c1f','#0a0a0c'],l:'rgba(255,255,255,.08)',m:'bougies'},
  'b-labyrinthe':{f:['#17120a','#050403'],l:'rgba(231,194,90,.28)',m:'labyrinthe'},
  'b-meandre':{f:['#1d1709','#070604'],l:'rgba(231,194,90,.26)',m:'meandre'},
  'b-aurore':{f:['#2a145a','#d9734a'],l:'rgba(242,192,122,.35)'},
  'b-pourpre':{f:['#3D1060','#12041F'],l:'rgba(226,166,255,.32)',m:'meandre'},
  'b-or':{f:['#3a2a08','#c9971f'],l:'rgba(255,240,184,.45)'},
  'b-minotaure':{f:['#4a0f33','#120309'],l:'rgba(255,79,176,.4)',m:'taureau'},
  'b-olympe':{f:['#25324a','#0b1120'],l:'rgba(255,255,255,.4)',m:'nuages'}
};
// Les habillages de certificat : la matière (le labyrinthe, la lentille, la lueur) ; le montant reste vert, le record en or.
var PS_SKIN={
  'k-bronze':{c:'#D39360',l:'211,147,96',verre:['#2a1a0c','#080503','#120b05'],fond:'#0a0806'},
  'k-marbre':{c:'#ECE8DE',l:'236,232,222',verre:['#26262a','#060607','#0f0f11'],fond:'#0a0a0b'},
  'k-egee':{c:'#5AB0FF',l:'90,176,255',verre:['#0b2140','#020610','#06101f'],fond:'#05080d'},
  'k-obsidienne':{c:'#AEAEB2',l:'174,174,178',verre:['#1e1e21','#020203','#0a0a0b'],fond:'#040405'},
  'k-pourpre':{c:'#C77DFF',l:'199,125,255',verre:['#25103a','#06020b','#100519'],fond:'#08050c'},
  'k-minotaure':{c:'#FF6FC0',l:'255,111,192',verre:['#3a0f2a','#0a0207','#160510'],fond:'#0a0508',or:'#FFC93C'}
};
/* Les avatars : leur glyphe (un symbole de jdSF en blanc ; le sceau pour le taureau) et, pour l'image de la carte, les couleurs
   de leur fond (le même dégradé que pass.css, .ps-a-…). g:'sceau' = le taureau de Minotor (son image), grille = la grille néon. */
var PS_AV={
  'a-taureau':{g:'sceau',cv:['#56565D','#1C1C1E','#08080A']},
  'a-sablier':{g:'hourglass',cv:['#E2C08A','#9C6E33','#3E2A12']},
  'a-flamme':{g:'flame',cv:['#FFB067','#D9582A','#4E160A']},
  'a-lune':{g:'moon',cv:['#9AA6D6','#3B4677','#121730']},
  'a-soleil':{g:'sun_max',cv:['#FFE9A6','#EFAE38','#8A4F10']},
  'a-boussole':{g:'compass',cv:['#74C8FF','#1E6FD0','#0A2753']},
  'a-oeil':{g:'eye',cv:['#6F98FF','#3B2A9E','#150A36']},
  'a-foudre':{g:'bolt',cv:['#A3ACFF','#4B55D9','#121845']},
  'a-egide':{g:'shield_lefthalf_fill',cv:['#FFE7A0','#C99A2E','#4E370C']},
  'a-marteau':{g:'hammer',cv:['#FFA474','#8A3A14','#250C04']},
  'a-oracle':{g:'wand_stars',cv:['#EBC6FF','#9B4DDB','#260D44']},
  'a-cyber':{g:'sceau',grille:1,cv:['#3A0B4E','#12031F','#050109']}
};
/* Les typographies (Google Fonts, chargées à la demande : psPoliceCharger) : la famille, la graisse, l'italique, et k, le
   facteur de taille (une police large, Monoton ou Orbitron, se fait plus petite pour garder la même place). */
var PS_POL={
  'p-systeme':{fam:'',w:800,k:1},
  'p-hoplite':{fam:'Oswald',w:600,k:1.06,q:'Oswald:wght@600'},
  'p-terminal':{fam:'JetBrains Mono',w:700,k:.86,q:'JetBrains+Mono:wght@700'},
  'p-inscription':{fam:'Cinzel',w:700,k:.9,q:'Cinzel:wght@700'},
  'p-quantique':{fam:'Space Grotesk',w:700,k:1,q:'Space+Grotesk:wght@700'},
  'p-neon':{fam:'Orbitron',w:700,k:.8,q:'Orbitron:wght@700'},
  'p-olympe':{fam:'Playfair Display',w:800,i:1,k:1.04,q:'Playfair+Display:ital,wght@1,800'},
  'p-oracle':{fam:'Cinzel Decorative',w:700,k:.82,q:'Cinzel+Decorative:wght@700'},
  'p-cyber':{fam:'Monoton',w:400,k:.8,q:'Monoton'}
};
/* Les ambiances (en triplets r,g,b : le mode clair ne les retouche pas) : a l'accent (la barre d'alpha et le filet de la carte : pâle et
   sobre), l la lueur (l2 une seconde), n1 et n2 la nappe sombre, x la matière (psAmbMatSVG). Jamais le vert ni le rouge d'Apple, jamais
   l'or de l'action principale. Refaites le 8 novembre 2026 (vague 4 : « retravaille également les ambiances ») : une lumière d'ambiance
   et une matière au lieu des dégradés saturés ; mêmes identifiants, mêmes noms ; six de plus, du trading (Londres, New York, l'Asie,
   la clôture, la salle des marchés, le carnet d'ordres). */
var PS_AMB={
  'm-olympe':{a:'196,206,236',l:'120,140,220',n1:'22,27,46',n2:'8,9,16',x:'etoiles'},
  'm-eos':{a:'240,206,190',l:'232,150,128',n1:'52,30,42',n2:'16,10,14',x:'aube'},
  'm-egee':{a:'178,212,236',l:'70,140,210',n1:'8,34,58',n2:'3,12,22',x:'vagues'},
  'm-marbre':{a:'228,222,210',l:'232,226,214',n1:'52,50,47',n2:'20,19,18',x:'veines'},
  'm-forge':{a:'234,180,170',l:'236,118,52',n1:'48,22,10',n2:'14,7,4',x:'braises'},
  'm-tyr':{a:'214,196,232',l:'150,80,200',n1:'46,16,64',n2:'14,5,20',x:'pourpre'},
  'm-midas':{a:'236,230,212',l:'196,160,120',n1:'46,36,16',n2:'14,11,5',x:'feuilles'},   // or blanc et vieil or sourd : jamais l'or de l'action
  'm-cnossos':{a:'196,214,255',l:'220,90,200',l2:'80,150,255',n1:'14,22,70',n2:'24,8,36',x:'labyrinthe'},
  // le trading (vague 4) : la brume de Londres à l'ouverture de l'Europe, les fenêtres de Manhattan à 15 h 30, la lune de la session
  // d'Asie, l'étoile du soir à la clôture, les écrans de la salle des marchés, le ciel en carnet d'ordres
  'm-londres':{a:'210,216,222',l:'150,165,185',n1:'30,34,40',n2:'11,12,14',x:'brume'},
  'm-newyork':{a:'226,212,196',l:'255,150,96',l2:'90,130,200',n1:'20,26,40',n2:'8,9,14',x:'fenetres'},
  'm-asie':{a:'214,220,236',l:'170,186,230',n1:'16,20,40',n2:'6,7,14',x:'lune'},
  'm-cloture':{a:'232,210,214',l:'214,120,150',l2:'120,96,190',n1:'40,20,44',n2:'12,7,14',x:'hesperos'},
  'm-salle':{a:'200,228,240',l:'80,190,230',n1:'8,28,40',n2:'4,9,14',x:'ecrans'},
  'm-ouranos':{a:'222,214,250',l:'160,140,255',l2:'110,200,255',n1:'24,16,52',n2:'7,5,16',x:'carnet'}
};
/* La matière d'une ambiance : un SVG de 400 × 300 (couvrant : preserveAspectRatio slice), transparent, des traits et des points fins et
   peu opaques, tirés d'un hasard fixe (la même matière partout : la carte, la nappe, l'aperçu, l'image partagée). w, h : la taille de
   l'image (un canevas) ; sinon 400 × 300. Jamais d'animation : une matière, pas un décor qui bouge. */
var PS_AMB_MAT={};
function psAmbMatSVG(id,w,h){
  var A=PS_AMB[id];if(!A)return '';
  var k=id+'|'+(w||'')+'|'+(h||'');if(PS_AMB_MAT[k])return PS_AMB_MAT[k];
  var g=0;for(var i=0;i<id.length;i++)g=(g*31+id.charCodeAt(i))>>>0;
  var rnd=function(){g=(g*1664525+1013904223)>>>0;return g/4294967296}, f=function(n){return +(+n).toFixed(1)};
  var L=A.l, L2=A.l2||A.l, C=A.a, s='', d='', j, x, y;
  var rgba=function(c,o){return 'rgba('+c+','+o+')'};
  var halo=function(cx,cy,r,c,o){return '<circle cx="'+f(cx)+'" cy="'+f(cy)+'" r="'+f(r)+'" fill="'+rgba(c,o)+'"/>'};
  if(A.x==='etoiles'||A.x==='lune'||A.x==='carnet'||A.x==='hesperos'){
    // un ciel : des étoiles fines, quelques-unes plus vives
    for(j=0;j<(A.x==='etoiles'?110:60);j++){x=rnd()*400;y=rnd()*(A.x==='hesperos'?190:300);var r=rnd()<.9?.35+rnd()*.5:.9+rnd()*.5;s+=halo(x,y,r,rnd()<.5?C:'255,255,255',(.25+rnd()*.55).toFixed(2))}
  }
  if(A.x==='lune'){s+='<defs><radialGradient id="h"><stop offset="0" stop-color="'+rgba(L,.5)+'"/><stop offset=".22" stop-color="'+rgba(L,.18)+'"/><stop offset="1" stop-color="'+rgba(L,0)+'"/></radialGradient></defs>'
    +'<circle cx="320" cy="62" r="120" fill="url(#h)"/><circle cx="320" cy="62" r="17" fill="'+rgba(C,.5)+'"/><circle cx="314" cy="58" r="15.5" fill="'+rgba(A.n2,.3)+'"/>'}
  if(A.x==='hesperos'){
    // l'étoile du soir au-dessus de l'horizon, les bandes du couchant
    s+='<defs><radialGradient id="h"><stop offset="0" stop-color="'+rgba(C,.9)+'"/><stop offset=".12" stop-color="'+rgba(L,.4)+'"/><stop offset="1" stop-color="'+rgba(L,0)+'"/></radialGradient></defs><circle cx="96" cy="70" r="44" fill="url(#h)"/>';
    for(j=0;j<7;j++){y=205+j*13;d+='M0 '+f(y)+'C120 '+f(y-6-j)+' 280 '+f(y+6)+' 400 '+f(y-4)}
    s+='<path d="'+d+'" fill="none" stroke="'+rgba(L,.22)+'" stroke-width=".7"/>';d='';
  }
  if(A.x==='carnet'){
    // le ciel en carnet d'ordres : de part et d'autre du milieu, des rangées d'étoiles plus ou moins longues (les acheteurs à gauche,
    // les vendeurs à droite), qui pâlissent en s'éloignant du prix
    for(j=0;j<12;j++){y=40+j*19;var nl=Math.round(4+rnd()*14), nr=Math.round(4+rnd()*14), o=(.75-j*.045).toFixed(2);
      for(var q=0;q<nl;q++)s+=halo(192-q*7,y,.9,L,o);for(q=0;q<nr;q++)s+=halo(208+q*7,y,.9,L2,o)}
    s+='<path d="M200 28V270" stroke="'+rgba(C,.28)+'" stroke-width=".6" stroke-dasharray="1 4"/>';
  }
  if(A.x==='aube'){
    s+='<defs><radialGradient id="h" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="'+rgba(L,.42)+'"/><stop offset="1" stop-color="'+rgba(L,0)+'"/></radialGradient></defs><rect width="400" height="300" fill="url(#h)"/>';
    for(j=0;j<9;j++){y=180+j*13;d+='M0 '+f(y)+'C100 '+f(y-8)+' 300 '+f(y+8)+' 400 '+f(y)}
    s+='<path d="'+d+'" fill="none" stroke="'+rgba(C,.2)+'" stroke-width=".6"/>';
  }
  if(A.x==='vagues'){
    // des reflets de l'eau : des lignes ondées, serrées, irrégulières
    for(j=0;j<22;j++){y=8+j*13.5+rnd()*4;var a=2+rnd()*5, p=50+rnd()*60, ph=rnd()*p;d='M-20 '+f(y);for(x=-20;x<=420;x+=p/2)d+='Q'+f(x+p/4)+' '+f(y+(((x+ph)/(p/2))%2<1?-a:a))+' '+f(x+p/2)+' '+f(y);
      s+='<path d="'+d+'" fill="none" stroke="'+rgba(j%3?L:C,(.08+rnd()*.14).toFixed(2))+'" stroke-width="'+(.4+rnd()*.5).toFixed(2)+'"/>'}
  }
  if(A.x==='veines'){
    // le veinage du marbre : de longues veines fines qui se divisent
    for(j=0;j<7;j++){x=-30;y=rnd()*300;d='M'+f(x)+' '+f(y);var cy=y;
      for(var t=0;t<5;t++){var nx=x+90+rnd()*40, ny=cy+(rnd()-.45)*80;d+='C'+f(x+30)+' '+f(cy+(rnd()-.5)*50)+' '+f(nx-30)+' '+f(ny+(rnd()-.5)*50)+' '+f(nx)+' '+f(ny);x=nx;cy=ny}
      s+='<path d="'+d+'" fill="none" stroke="'+rgba(j%2?C:'255,255,255',(.1+rnd()*.14).toFixed(2))+'" stroke-width="'+(.4+rnd()*1.1).toFixed(2)+'"/>'}
  }
  if(A.x==='braises'){
    // des braises qui montent de la forge : plus denses et plus vives en bas
    s+='<defs><radialGradient id="h"><stop offset="0" stop-color="'+rgba(L,.9)+'"/><stop offset="1" stop-color="'+rgba(L,0)+'"/></radialGradient></defs>';
    for(j=0;j<70;j++){x=rnd()*400;y=300-Math.pow(rnd(),1.8)*300;var rr=.4+rnd()*1.2;
      s+=rnd()<.18?'<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(rr*4)+'" fill="url(#h)" opacity="'+(.3+y/600).toFixed(2)+'"/>':halo(x,y,rr,rnd()<.4?C:L,(.25+y/500).toFixed(2))}
  }
  if(A.x==='pourpre'){
    // le pourpre profond : une soie moirée, deux familles de courbes fines presque parallèles
    for(j=0;j<40;j++){y=-40+j*9;d+='M-10 '+f(y)+'C130 '+f(y+40)+' 270 '+f(y-20)+' 410 '+f(y+50)}
    s+='<path d="'+d+'" fill="none" stroke="'+rgba(L,.1)+'" stroke-width=".5"/>';d='';
    for(j=0;j<40;j++){y=-40+j*9.4;d+='M-10 '+f(y+14)+'C130 '+f(y+44)+' 270 '+f(y-6)+' 410 '+f(y+52)}
    s+='<path d="'+d+'" fill="none" stroke="'+rgba(C,.06)+'" stroke-width=".45"/>';
  }
  if(A.x==='feuilles'){
    // des éclats de feuille d'or, épars
    for(j=0;j<30;j++){x=rnd()*400;y=rnd()*300;var e=2+rnd()*5, an=rnd()*6.28;var pts=[];for(var v=0;v<4;v++){var b=an+v*1.57+(rnd()-.5)*.6, rv=e*(.6+rnd()*.6);pts.push(f(x+Math.cos(b)*rv)+','+f(y+Math.sin(b)*rv))}
      s+='<polygon points="'+pts.join(' ')+'" fill="'+rgba(rnd()<.5?C:L,(.18+rnd()*.3).toFixed(2))+'"/>'}
  }
  if(A.x==='labyrinthe'){
    // les murs du labyrinthe de Cnossos, en deux lueurs
    for(j=0;j<6;j++){var m=18+j*22, ga=(j*53)%(400-2*m);d='M'+f(m+ga)+' '+m+'H'+(400-m)+'V'+(300-m)+'H'+m+'V'+m+'H'+f(m+ga-14);
      s+='<path d="'+d+'" fill="none" stroke="'+rgba(j%2?L:L2,(.2-j*.02).toFixed(2))+'" stroke-width=".7"/>'}
  }
  if(A.x==='brume'){
    // la brume de Londres : de grandes nappes horizontales, douces
    s+='<defs><radialGradient id="h"><stop offset="0" stop-color="'+rgba(L,.3)+'"/><stop offset="1" stop-color="'+rgba(L,0)+'"/></radialGradient></defs>';
    for(j=0;j<9;j++)s+='<ellipse cx="'+f(rnd()*400)+'" cy="'+f(60+rnd()*240)+'" rx="'+f(120+rnd()*120)+'" ry="'+f(10+rnd()*18)+'" fill="url(#h)"/>';
  }
  if(A.x==='fenetres'){
    // Manhattan à l'ouverture : des tours et leurs fenêtres allumées, en bas ; le ciel encore bleu au-dessus
    x=0;while(x<400){var bw=22+rnd()*34, bh=60+rnd()*120, top=300-bh;
      s+='<rect x="'+f(x)+'" y="'+f(top)+'" width="'+f(bw-3)+'" height="'+f(bh)+'" fill="'+rgba(A.n2,.5)+'"/>';
      for(y=top+6;y<298;y+=7)for(var wx=x+3;wx<x+bw-6;wx+=5)if(rnd()<.26)s+='<rect x="'+f(wx)+'" y="'+f(y)+'" width="2.2" height="3" fill="'+rgba(rnd()<.8?L:C,(.18+rnd()*.34).toFixed(2))+'"/>';
      x+=bw}
  }
  if(A.x==='ecrans'){
    // la salle des marchés : des rangées d'écrans, chacun sa petite courbe
    for(j=0;j<4;j++)for(var c=0;c<8;c++){x=10+c*49;y=170+j*30;var sw=42-j*2, sh=22;
      s+='<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(sw)+'" height="'+sh+'" rx="2" fill="none" stroke="'+rgba(L,(.32-j*.06).toFixed(2))+'" stroke-width=".6"/>';
      var pl='M'+f(x+3)+' '+f(y+sh-5);for(var u=1;u<=8;u++)pl+='L'+f(x+3+u*(sw-6)/8)+' '+f(y+4+rnd()*(sh-9));
      s+='<path d="'+pl+'" fill="none" stroke="'+rgba(C,(.3-j*.05).toFixed(2))+'" stroke-width=".55"/>'}
    for(j=0;j<40;j++)s+=halo(rnd()*400,rnd()*150,.5,L,(.2+rnd()*.3).toFixed(2));
  }
  return PS_AMB_MAT[k]='<svg xmlns="http://www.w3.org/2000/svg"'+(w?' width="'+Math.round(w)+'" height="'+Math.round(h)+'"':'')+' viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">'+s+'</svg>';
}
/* Une ambiance dans un canevas (la carte en image, le bilan de saison). mode 'nappe' : ce qui entoure (la nappe sombre, la lueur, la
   matière) ; 'carte' : dans la carte, en « écran » (la lueur du bas, la matière). */
async function psCvAmbiance(x,id,X,Y,W,H,mode){
  var A=PS_AMB[id];if(!A)return;
  var g, mat=await psCvImg(psSvgUri(psAmbMatSVG(id,W,H)));
  x.save();
  if(mode==='carte'){x.globalCompositeOperation='screen';x.globalAlpha=.62;
    g=x.createRadialGradient(X+W/2,Y+H*1.08,10,X+W/2,Y+H*1.08,W*.75);g.addColorStop(0,'rgba('+A.l+',.36)');g.addColorStop(1,'rgba('+A.l+',0)');x.fillStyle=g;x.fillRect(X,Y,W,H);
    g=x.createRadialGradient(X,Y,10,X,Y,W*.7);g.addColorStop(0,'rgba('+(A.l2||A.l)+',.16)');g.addColorStop(1,'rgba('+(A.l2||A.l)+',0)');x.fillStyle=g;x.fillRect(X,Y,W,H)}
  else{g=x.createLinearGradient(X,Y,X+W*.45,Y+H);g.addColorStop(0,'rgb('+A.n1+')');g.addColorStop(.78,'rgb('+A.n2+')');g.addColorStop(1,'rgb('+A.n2+')');x.fillStyle=g;x.fillRect(X,Y,W,H);
    g=x.createRadialGradient(X+W*.1,Y,10,X+W*.1,Y,W*.95);g.addColorStop(0,'rgba('+A.l+',.4)');g.addColorStop(1,'rgba('+A.l+',0)');x.fillStyle=g;x.fillRect(X,Y,W,H);
    g=x.createRadialGradient(X+W,Y+H,10,X+W,Y+H,W*.8);g.addColorStop(0,'rgba('+(A.l2||A.l)+',.18)');g.addColorStop(1,'rgba('+(A.l2||A.l)+',0)');x.fillStyle=g;x.fillRect(X,Y,W,H)}
  if(mat)x.drawImage(mat,X,Y,W,H);
  x.restore();
}

/* ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
   LES OBJETS DESSINÉS (7 novembre 2026) — au niveau des cartes illustrées du Codex (note communaute-pass-cosmetiques)
   Demande de l'utilisateur : « refaire et rajouter tout ce qui est cadre, avatar, bannière… tout ce qu'on peut avoir pour
   améliorer sa carte » (après « ça fait très amateur », « je veux un vrai effet wow »).
   · les cadres : un anneau de métal gravé en SVG (PS_CAD : le métal, l'émail de la bande, l'ornement — la grecque, les perles,
     les oves, les vagues, la torsade… —, le haut — les cornes, la palmette, la tête de l'ouroboros), posé en fond de la bordure de
     la photo (une image data: par cadre, écrite une fois dans <style id="ps-cos-css"> : nette à toute taille, de 18 à 150 px) ;
   · les avatars : de vraies pièces et têtes antiques (le Met, l'or sur le noir de pass-art.py : /pass-art/cos-a-….webp) ; les douze
     d'avant deviennent des médailles guillochées (le symbole en or sur l'onyx, comme les cartes du Codex sans œuvre) ;
   · les bannières : de vraies œuvres en large (frises, reliefs, vases, gravures : /pass-art/cos-b-….webp), sinon un décor gravé ;
   · la carte de trader : l'œuvre en haut, le texte sur l'onyx, le cadre de la carte selon la rareté de ce qu'on porte (psaCadre).
   ═══════════════════════════════════════════════════════════════════════════════════════════════════════════ */
// Les métaux (un dégradé en biais : la lumière vient d'en haut à gauche), les mêmes ors que les cadres du Codex (psaSprite).
var PS_METAL={
  fer:[[0,'#2b2825'],[.26,'#7a746c'],[.44,'#3b3733'],[.66,'#8a837b'],[.84,'#4a4540'],[1,'#24211e']],
  bronze:[[0,'#4a2a12'],[.18,'#d6995f'],[.36,'#7c4a22'],[.54,'#f0bb80'],[.74,'#8e5b2e'],[.9,'#c98b52'],[1,'#3d220d']],
  argent:[[0,'#50575f'],[.18,'#eef1f4'],[.36,'#88919b'],[.54,'#fbfcfd'],[.74,'#959ea8'],[.9,'#dfe3e8'],[1,'#454b52']],
  or:[[0,'#6b4c1a'],[.17,'#f0d793'],[.33,'#ad8235'],[.5,'#fbedbe'],[.68,'#a87b30'],[.85,'#e8c97f'],[1,'#5f4314']],
  or2:[[0,'#563a0d'],[.14,'#ffe7a3'],[.29,'#c18f2e'],[.47,'#fff5d2'],[.63,'#b5832a'],[.8,'#f6d98c'],[1,'#4b320a']],
  cuivre:[[0,'#4a1f0e'],[.18,'#e9946a'],[.36,'#8c3f20'],[.54,'#f6b48e'],[.74,'#9a4a26'],[.9,'#d98058'],[1,'#3d180a']],
  acier:[[0,'#2e353d'],[.2,'#d5dde6'],[.38,'#6d7884'],[.55,'#f1f5f9'],[.74,'#7a8692'],[.9,'#c3ccd6'],[1,'#262c33']],
  orichalque:[[0,'#5a2a0c'],[.18,'#f2b06a'],[.36,'#a35a22'],[.54,'#ffd09a'],[.74,'#9c5420'],[.9,'#e6a060'],[1,'#4a220a']],
  electrum:[[0,'#5e5638'],[.18,'#f4ecca'],[.36,'#a89c6c'],[.54,'#fffbea'],[.74,'#a59866'],[.9,'#e8dfb6'],[1,'#4c452c']],
  ivoire:[[0,'#7a6a4a'],[.2,'#f7eedb'],[.4,'#cdbb94'],[.56,'#fffaf0'],[.76,'#c9b48a'],[1,'#6e5e40']],
  marbre:[[0,'#a39d93'],[.2,'#fbfaf7'],[.45,'#d9d4cb'],[.6,'#ffffff'],[.8,'#d2ccc1'],[1,'#958f85']],
  ardoise:[[0,'#1e2226'],[.22,'#6f7983'],[.4,'#353b42'],[.58,'#8b959f'],[.78,'#3e454c'],[1,'#1a1d21']],
  terre:[[0,'#5a2410'],[.2,'#e08a4c'],[.4,'#a8521f'],[.58,'#f0a066'],[.8,'#a24c1c'],[1,'#4a1c0a']],
  obsidienne:[[0,'#030304'],[.22,'#3a3a42'],[.38,'#0b0b0d'],[.55,'#55555e'],[.72,'#0d0d10'],[1,'#020203']],
  verre:[[0,'#7d858e'],[.25,'#f4f7fa'],[.45,'#a9b1ba'],[.6,'#ffffff'],[.8,'#9aa3ad'],[1,'#d9dfe6']],
  adamant:[[0,'#15181c'],[.2,'#9aa6b4'],[.36,'#2a3038'],[.52,'#dfe7f0'],[.7,'#323a44'],[.88,'#8a96a4'],[1,'#101317']]
};
// Les émaux de la bande (la nuit, l'Égée, l'aurore, la pourpre, le lapis, le noir).
var PS_EMAIL={nuit:['#16235e','#070b22'],egee:['#155a9e','#06213f'],aurore:['#8a3550','#c97a3c'],pourpre:['#5a1784','#22063a'],
  lapis:['#2848b0','#0d1d5c'],noir:['#16110a','#050403'],neon:['#0b0b0d','#020203']};
/* Chaque cadre : m le métal, e l'émail de la bande, o l'ornement, h le haut, l le liseré (un autre métal aux bords), p des perles en
   plus. Du Mortel au Primordial, comme les cadres des cartes : le fer et la pierre, le bronze, l'argent, l'or, l'or ciselé, l'or sur
   l'émail noir. Chacun garde l'idée de son nom (l'Égée a ses vagues, Tyr sa pourpre, Nyx ses étoiles, Mycènes ses spirales…). */
var PS_CAD={
  'c-verre':{m:'verre',o:'facettes'},
  'c-ardoise':{m:'ardoise',o:'sillons'},
  'c-nuit':{m:'fer',e:'nuit',o:'etoiles'},
  'c-fer':{m:'fer',o:'martele'},
  'c-cuivre':{m:'cuivre',o:'points'},
  'c-acier':{m:'acier',o:'rivets'},
  'c-marbre':{m:'marbre',o:'veines',l:'bronze'},
  'c-bronze':{m:'bronze',o:'grecque'},
  'c-orichalque':{m:'orichalque',o:'torsade'},
  'c-attique':{m:'terre',o:'grecque',noir:1},
  'c-egee':{m:'argent',e:'egee',o:'vagues'},
  'c-meandre':{m:'argent',e:'neon',o:'grecque'},
  'c-fil':{m:'argent',o:'fil',l:'or'},
  'c-laurion':{m:'argent',o:'perles'},
  'c-lapis':{m:'or',e:'lapis',o:'rosettes'},
  'c-aurore':{m:'or',e:'aurore',o:'rayons'},
  'c-pourpre':{m:'or',e:'pourpre',o:'perles'},
  'c-obsidienne':{m:'obsidienne',o:'filets',l:'or'},
  'c-electrum':{m:'electrum',o:'oves'},
  'c-ivoire':{m:'ivoire',o:'labrys',l:'or'},
  'c-labyrinthe':{m:'or2',o:'labyrinthe'},
  'c-or':{m:'or2',o:'spirales'},
  'c-caducee':{m:'or2',o:'caducee',h:'ailes'},
  'c-achille':{m:'or2',o:'bouclier'},
  'c-minotaure':{m:'or2',e:'noir',o:'circuit',h:'cornes'},
  'c-olympe':{m:'or2',e:'noir',o:'grecque',h:'palmette',p:1},
  'c-ouroboros':{m:'or2',e:'noir',o:'ecailles',h:'tete'},
  'c-adamant':{m:'adamant',o:'diamant',l:'or2'},
  // le trading (vague 4) : le ruban du téléscripteur, la balustrade de la corbeille, des chandeliers, le carnet d'ordres, la cloche,
  // la hausse et la baisse
  'c-ticker':{m:'acier',o:'ticker'},
  'c-corbeille':{m:'bronze',o:'corbeille'},
  'c-chandeliers':{m:'argent',o:'chandeliers'},
  'c-carnet':{m:'or',o:'carnet'},
  'c-cloche':{m:'or2',o:'grecque',h:'cloche'},
  'c-hausse':{m:'or2',e:'noir',o:'hausse',h:'cornes',p:1}
};
/* L'anneau d'un cadre, en SVG autonome (viewBox 100 × 100 ; il est posé en fond de la bordure, que la photo laisse voir) : la bande
   de métal de 41,2 à 49,7 ; l'ornement entre 43,6 et 47,8, dessiné une fois en haut puis tourné (des <use>, petits) ; les arêtes du
   métal (un liseré clair, des filets sombres) ; le haut (les cornes, la palmette, la tête) par-dessus. */
var PS_CAD_SVG={};
function psCadSVG(id){
  if(PS_CAD_SVG[id])return PS_CAD_SVG[id];
  var D=PS_CAD[id];if(!D)return '';
  var f=function(n){return +(+n).toFixed(2)}, B0=47.8, B1=43.6, H=B0-B1, Y0=50-B0, Y1=50-B1, YM=(Y0+Y1)/2, RM=(B0+B1)/2;
  var grad=function(gid,st,u){return '<linearGradient id="'+gid+'"'+(u?' gradientUnits="userSpaceOnUse" x1="8" y1="4" x2="92" y2="96"':' x1="0" y1="0" x2="1" y2="1"')+'>'
    +st.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>'}).join('')+'</linearGradient>'};
  var cercle=function(r,att){return '<circle cx="50" cy="50" r="'+f(r)+'" fill="none" '+att+'/>'};
  var anneau=function(r1,r2){var c=function(r){return 'M'+f(50-r)+' 50a'+f(r)+' '+f(r)+' 0 1 0 '+f(2*r)+' 0a'+f(r)+' '+f(r)+' 0 1 0 '+f(-2*r)+' 0'};return c(r1)+c(r2)};
  // un motif dessiné en haut (x autour de 50, y de Y0 à Y1), répété n fois autour (décalé d'un demi-pas si dec)
  var tour=function(gid,n,att,dec){var s='';for(var i=0;i<n;i++)s+='<use href="#'+gid+'" transform="rotate('+f((i+(dec?.5:0))*360/n)+' 50 50)"/>';return '<g '+att+'>'+s+'</g>'};
  var M=PS_METAL[D.m]||PS_METAL.or, emailC=D.e?PS_EMAIL[D.e]:null, clair=/^(argent|marbre|verre|ivoire|electrum|acier)$/.test(D.m);
  var defs=grad('m',M,1)+grad('mt',M)+(D.l?grad('l',PS_METAL[D.l],1)+grad('lt',PS_METAL[D.l]):'')
    +'<radialGradient id="p" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset=".35" stop-color="'+M[3][1]+'"/><stop offset="1" stop-color="'+M[2][1]+'"/></radialGradient>'
    +(emailC?'<radialGradient id="e" cx=".5" cy=".5" r=".5"><stop offset=".84" stop-color="'+emailC[1]+'"/><stop offset=".92" stop-color="'+emailC[0]+'"/><stop offset="1" stop-color="'+emailC[1]+'"/></radialGradient>':'');
  var orn=D.e||D.noir?'url(#'+(D.l?'lt':'mt')+')':'', S='', o=D.o, w;
  // le sillon gravé : un trait sombre et son arête claire (la lumière d'en haut à gauche)
  var grave=function(gid,n,ep,dec){return tour(gid,n,'fill="none" stroke="rgba(255,246,222,'+(clair?.75:.5)+')" stroke-width="'+f(ep*.8)+'" transform="translate(.3 .3)"',dec)
    +tour(gid,n,'fill="none" stroke="rgba(22,13,4,'+(clair?.6:.82)+')" stroke-width="'+ep+'" stroke-linecap="round" stroke-linejoin="round"',dec)};
  var trace=function(gid,n,ep,coul,dec){return tour(gid,n,'fill="none" stroke="'+coul+'" stroke-width="'+ep+'" stroke-linecap="round" stroke-linejoin="round"',dec)};
  var plein=function(gid,n,coul,dec,extra){return tour(gid,n,'fill="'+coul+'"'+(extra||''),dec)};
  // une suite de motifs différents, posés à tour de rôle (n en tout)
  var serie=function(ids,n,att){var s='';for(var i=0;i<n;i++)s+='<use href="#'+ids[i%ids.length]+'" transform="rotate('+f(i*360/n)+' 50 50)"/>';return '<g '+att+'>'+s+'</g>'};
  var sym='';
  // la bande : le métal, puis l'émail entre les deux filets
  S+='<path fill-rule="evenodd" fill="#0a0806" d="'+anneau(41.6,37)+'"/><path fill-rule="evenodd" fill="url(#m)" d="'+anneau(49.7,41.2)+'"/>';
  if(emailC)S+='<path fill-rule="evenodd" fill="url(#e)" d="'+anneau(B0+.15,B1-.15)+'"/>';
  if(o==='sillons'){S+=cercle(46.5,'stroke="rgba(22,13,4,.8)" stroke-width=".7"')+cercle(46.2,'stroke="rgba(255,246,222,.45)" stroke-width=".4"')
    +cercle(44.6,'stroke="rgba(22,13,4,.8)" stroke-width=".7"')+cercle(44.3,'stroke="rgba(255,246,222,.45)" stroke-width=".4"')}
  else if(o==='facettes'){ // le cristal taillé : des facettes claires et sombres
    w=2*Math.PI*49.7/24;
    sym+='<path id="fa" d="M50 0.3L'+f(50+w/2)+' 0.3L50 8.8Z"/><path id="fb" d="M50 0.3L'+f(50-w/2)+' 0.3L50 8.8Z"/>';
    S+=plein('fa',24,'rgba(255,255,255,.55)')+plein('fb',24,'rgba(40,50,60,.35)');
    S+=cercle(45.4,'stroke="rgba(255,255,255,.7)" stroke-width=".5"')}
  else if(o==='etoiles'){ // Nyx : des étoiles à quatre branches et des points d'argent sur l'émail de la nuit
    sym+='<path id="et" d="M50 '+f(YM-1.9)+'L'+f(50+.45)+' '+f(YM-.45)+'L'+f(50+1.9)+' '+f(YM)+'L'+f(50+.45)+' '+f(YM+.45)+'L50 '+f(YM+1.9)+'L'+f(50-.45)+' '+f(YM+.45)+'L'+f(50-1.9)+' '+f(YM)+'L'+f(50-.45)+' '+f(YM-.45)+'Z"/>'
      +'<circle id="pt" cx="50" cy="'+f(YM+.9)+'" r=".42"/>';
    S+=plein('et',14,'#dfe3ea')+plein('pt',14,'#9aa6c4',1)}
  else if(o==='martele'){ // le fer martelé : des coups de marteau, deux sillons, quatre clous
    var mt='';for(var i=0;i<38;i++){var a=i*9.47*Math.PI/180, rr=RM+((i*7)%5-2)*.55;mt+='<ellipse cx="'+f(50+rr*Math.cos(a))+'" cy="'+f(50+rr*Math.sin(a))+'" rx="1.25" ry=".75" transform="rotate('+f(i*9.47+90)+' '+f(50+rr*Math.cos(a))+' '+f(50+rr*Math.sin(a))+')"/>'}
    S+='<g fill="rgba(0,0,0,.28)">'+mt+'</g><g fill="rgba(255,240,220,.12)" transform="translate(-.25 -.25)">'+mt+'</g>';
    sym+='<circle id="cl" cx="50" cy="'+f(YM)+'" r="1.45"/>';S+=plein('cl',4,'url(#p)','',' stroke="rgba(0,0,0,.6)" stroke-width=".35"')}
  else if(o==='points'){ // le cuivre : un pointillé repoussé entre deux sillons
    sym+='<circle id="po" cx="50" cy="'+f(YM)+'" r=".62"/>';
    S+=cercle(47.2,'stroke="rgba(22,13,4,.7)" stroke-width=".55"')+cercle(44.2,'stroke="rgba(22,13,4,.7)" stroke-width=".55"')+plein('po',56,'url(#p)','',' stroke="rgba(40,14,4,.55)" stroke-width=".25"')}
  else if(o==='rivets'){ // l'acier d'Héphaïstos : des rivets bombés, deux sillons
    sym+='<circle id="ri" cx="50" cy="'+f(YM)+'" r="1.35"/>';
    S+=cercle(47.4,'stroke="rgba(10,14,18,.65)" stroke-width=".5"')+cercle(44,'stroke="rgba(10,14,18,.65)" stroke-width=".5"')
      +plein('ri',16,'url(#p)','',' stroke="rgba(10,14,18,.7)" stroke-width=".35"')}
  else if(o==='veines'){ // le marbre : des veines grises qui ondulent
    [[3,0,.8,'rgba(90,86,80,.55)'],[5,1.3,.55,'rgba(120,114,104,.5)'],[2,2.6,.45,'rgba(150,140,128,.45)']].forEach(function(v){
      var d='';for(var t=0;t<=360;t+=6){var a=t*Math.PI/180, r=RM+1.7*Math.sin(a*v[0]+v[1])+.6*Math.sin(a*11+v[1]*2);d+=(t?'L':'M')+f(50+r*Math.cos(a))+' '+f(50+r*Math.sin(a))}
      S+='<path d="'+d+'Z" fill="none" stroke="'+v[3]+'" stroke-width="'+v[2]+'"/>'})}
  else if(o==='grecque'){ // la grecque (le méandre), gravée dans le métal, ou en or sur l'émail
    var n=D.e||D.noir?30:34;w=2*Math.PI*RM/n;var X=function(u){return f(50-w/2+u*w)}, Yv=function(v){return f(Y0+.45+v*(H-.9))};
    sym+='<path id="gr" d="M'+X(.08)+' '+Yv(1)+'V'+Yv(0)+'H'+X(.78)+'V'+Yv(.72)+'H'+X(.36)+'V'+Yv(.38)+'H'+X(.56)+'M'+X(.08)+' '+Yv(1)+'H'+X(1.08)+'"/>';
    S+=D.noir?trace('gr',n,.85,'#1a0d06'):orn?trace('gr',n,.8,orn):grave('gr',n,.75)}
  else if(o==='vagues'){ // l'Égée : la vague courante (le « chien courant »), l'argent sur l'émail de la mer
    var n2=18;w=2*Math.PI*RM/n2;var X2=function(u){return f(50-w/2+u*w)}, Y2=function(v){return f(Y0+.4+v*(H-.8))};
    sym+='<path id="va" d="M'+X2(0)+' '+Y2(1)+'C'+X2(.3)+' '+Y2(1)+' '+X2(.38)+' '+Y2(.05)+' '+X2(.66)+' '+Y2(.05)+'C'+X2(.92)+' '+Y2(.05)+' '+X2(.92)+' '+Y2(.62)+' '+X2(.7)+' '+Y2(.62)
      +'C'+X2(.55)+' '+Y2(.62)+' '+X2(.55)+' '+Y2(.38)+' '+X2(.68)+' '+Y2(.36)+'M'+X2(.66)+' '+Y2(1)+'H'+X2(1)+'"/>';
    S+=trace('va',n2,.75,orn)}
  else if(o==='fil'){ // le fil d'or optique : un fil d'or qui court sur l'argent, et son reflet
    var d1='', d2='';for(var t2=0;t2<=360;t2+=2.5){var a2=t2*Math.PI/180, r1=RM+1.55*Math.sin(a2*20), r2=RM-1.55*Math.sin(a2*20);
      d1+=(t2?'L':'M')+f(50+r1*Math.cos(a2))+' '+f(50+r1*Math.sin(a2));d2+=(t2?'L':'M')+f(50+r2*Math.cos(a2))+' '+f(50+r2*Math.sin(a2))}
    S+='<path d="'+d2+'Z" fill="none" stroke="rgba(30,34,40,.45)" stroke-width=".55"/><path d="'+d1+'Z" fill="none" stroke="rgba(60,40,8,.6)" stroke-width="1.25"/><path d="'+d1+'Z" fill="none" stroke="url(#l)" stroke-width=".85"/>'}
  else if(o==='perles'){ // les perles (Laurion : l'argent ; Tyr : l'or sur la pourpre)
    sym+='<circle id="pe" cx="50" cy="'+f(YM)+'" r="1.18"/>';
    S+=(emailC?'':cercle(47.75,'stroke="rgba(22,13,4,.55)" stroke-width=".4"')+cercle(43.65,'stroke="rgba(22,13,4,.55)" stroke-width=".4"'))
      +plein('pe',44,'url(#p)','',' stroke="rgba(30,18,4,.55)" stroke-width=".25"')}
  else if(o==='rosettes'){ // le lapis de Babylone : des rosettes d'or sur l'émail bleu
    var pet='';for(var j=0;j<8;j++){var aj=j*Math.PI/4;pet+='<circle cx="'+f(50+1.05*Math.cos(aj))+'" cy="'+f(YM+1.05*Math.sin(aj))+'" r=".62"/>'}
    sym+='<g id="ro">'+pet+'<circle cx="50" cy="'+f(YM)+'" r=".55" fill="#2848b0"/></g><circle id="rp" cx="50" cy="'+f(YM)+'" r=".38"/>';
    S+=plein('ro',16,'url(#mt)')+plein('rp',16,'url(#mt)',1)}
  else if(o==='rayons'){ // Éos : les rayons de l'aurore, longs et courts, sur l'émail rose et ambre
    sym+='<path id="ry" d="M50 '+f(Y0+.3)+'V'+f(Y1-.3)+'"/><path id="rc" d="M50 '+f(Y0+.3)+'V'+f(YM)+'"/>';
    S+=trace('ry',24,1.05,'url(#mt)')+trace('rc',24,.75,'url(#mt)',1)}
  else if(o==='filets'){ // l'obsidienne : le verre noir, deux filets d'or et des éclats
    S+=cercle(47.5,'stroke="url(#l)" stroke-width=".45"')+cercle(43.9,'stroke="url(#l)" stroke-width=".45"');
    sym+='<path id="ec" d="M50 '+f(YM-1)+'L'+f(50.6)+' '+f(YM)+'L50 '+f(YM+1)+'L'+f(49.4)+' '+f(YM)+'Z"/>';S+=plein('ec',9,'url(#lt)')}
  else if(o==='torsade'){ // l'orichalque : la torsade (une corde de métal)
    var n3=40;w=2*Math.PI*RM/n3;
    sym+='<path id="to" d="M'+f(50-w*.62)+' '+f(Y1-.2)+'C'+f(50-w*.2)+' '+f(Y1-.4)+' '+f(50+w*.1)+' '+f(Y0+.2)+' '+f(50+w*.62)+' '+f(Y0+.2)+'"/>';
    S+=tour('to',n3,'fill="none" stroke="rgba(255,236,200,.6)" stroke-width="'+f(w*.32)+'" transform="translate(-.2 -.2)"')+tour('to',n3,'fill="none" stroke="rgba(40,16,2,.75)" stroke-width=".45"')}
  else if(o==='oves'){ // l'électrum : les oves et les dards
    var n4=26;w=2*Math.PI*RM/n4;
    sym+='<ellipse id="ov" cx="50" cy="'+f(YM)+'" rx="'+f(w*.3)+'" ry="'+f(H*.4)+'"/><path id="da" d="M'+f(50+w/2)+' '+f(Y0+.4)+'V'+f(Y1-.6)+'"/>';
    S+=tour('ov',n4,'fill="url(#p)" stroke="rgba(40,32,10,.65)" stroke-width=".35"')+trace('da',n4,.45,'rgba(40,32,10,.7)')}
  else if(o==='labrys'){ // l'ivoire de Cnossos : la double hache (le labrys) en or
    sym+='<path id="lb" d="M50 '+f(Y0+.3)+'V'+f(Y1-.3)+'M'+f(50-2.3)+' '+f(YM-1.75)+'Q50 '+f(YM)+' '+f(50-2.3)+' '+f(YM+1.75)+'Q'+f(50-1.2)+' '+f(YM)+' '+f(50-2.3)+' '+f(YM-1.75)
      +'M'+f(50+2.3)+' '+f(YM-1.75)+'Q50 '+f(YM)+' '+f(50+2.3)+' '+f(YM+1.75)+'Q'+f(50+1.2)+' '+f(YM)+' '+f(50+2.3)+' '+f(YM-1.75)+'"/>';
    S+=tour('lb',16,'fill="url(#lt)" stroke="url(#lt)" stroke-width=".45" stroke-linejoin="round"')}
  else if(o==='labyrinthe'){ // le labyrinthe : trois allées concentriques, leurs passages et leurs murs
    var murs=function(r,gaps){var d='';for(var g=0;g<gaps.length;g++){var a1=(gaps[g]+7)*Math.PI/180, a2=(gaps[(g+1)%gaps.length]-7+(g+1===gaps.length?360:0))*Math.PI/180;
      d+='M'+f(50+r*Math.cos(a1))+' '+f(50+r*Math.sin(a1))+'A'+r+' '+r+' 0 '+((a2-a1)>Math.PI?1:0)+' 1 '+f(50+r*Math.cos(a2))+' '+f(50+r*Math.sin(a2))}return d};
    var rad=function(a,r1,r2){a=a*Math.PI/180;return 'M'+f(50+r1*Math.cos(a))+' '+f(50+r1*Math.sin(a))+'L'+f(50+r2*Math.cos(a))+' '+f(50+r2*Math.sin(a))};
    var dl=murs(47.6,[-90,30,150])+murs(45.7,[-30,90,210])+murs(43.8,[-90,30,150]);
    [-60,0,60,120,180,240].forEach(function(a,k){dl+=rad(a,k%2?43.8:45.7,k%2?45.7:47.6)});
    sym+='<path id="la" d="'+dl+'"/>';S+=grave('la',1,1.05)}
  else if(o==='spirales'){ // l'or de Mycènes : la spirale courante, repoussée
    var n5=16;w=2*Math.PI*RM/n5;var sp='';for(var q=0;q<=16;q++){var aq=q*.62, rq=.25+q*.11;sp+=(q?'L':'M')+f(50+rq*Math.cos(aq))+' '+f(YM+rq*Math.sin(aq))}
    sym+='<path id="sp" d="'+sp+'M'+f(50+.25+16*.11)+' '+f(YM)+'C'+f(50+w*.35)+' '+f(YM-1.8)+' '+f(50+w*.62)+' '+f(YM+1.8)+' '+f(50+w-1.9)+' '+f(YM)+'"/>';
    S+=grave('sp',n5,.65)}
  else if(o==='caducee'){ // le caducée : deux serpents qui s'enlacent (l'or et le bronze)
    var d3='', d4='';for(var t3=0;t3<=360;t3+=2.5){var a3=t3*Math.PI/180, s3=Math.sin(a3*16);
      d3+=(t3?'L':'M')+f(50+(RM+1.6*s3)*Math.cos(a3))+' '+f(50+(RM+1.6*s3)*Math.sin(a3));d4+=(t3?'L':'M')+f(50+(RM-1.6*s3)*Math.cos(a3))+' '+f(50+(RM-1.6*s3)*Math.sin(a3))}
    S+='<path d="'+d4+'Z" fill="none" stroke="rgba(40,24,4,.7)" stroke-width="1.35"/><path d="'+d4+'Z" fill="none" stroke="#b07a32" stroke-width=".85"/>'
      +'<path d="'+d3+'Z" fill="none" stroke="rgba(40,24,4,.7)" stroke-width="1.35"/><path d="'+d3+'Z" fill="none" stroke="#fff0c0" stroke-width=".85"/>'}
  else if(o==='bouclier'){ // le bouclier d'Achille : des zones concentriques, des perles, des hachures
    sym+='<circle id="bp" cx="50" cy="'+f(YM+.15)+'" r=".55"/><path id="bh" d="M50 '+f(Y0+.2)+'V'+f(Y0+1.2)+'"/>';
    S+=cercle(46.55,'stroke="rgba(40,24,4,.7)" stroke-width=".45"')+cercle(44.45,'stroke="rgba(40,24,4,.7)" stroke-width=".45"')
      +plein('bp',48,'url(#p)')+trace('bh',72,.35,'rgba(40,24,4,.7)')}
  else if(o==='circuit'){ // le Cyber-Minotaure : des pistes d'or sur l'émail noir, leurs nœuds
    var n6=12;w=2*Math.PI*RM/n6;
    sym+='<path id="ci" d="M'+f(50-w/2)+' '+f(YM)+'H'+f(50-w*.15)+'L'+f(50+w*.05)+' '+f(Y0+.8)+'H'+f(50+w*.3)+'M'+f(50+w*.12)+' '+f(Y1-.8)+'H'+f(50+w/2)+'"/>'
      +'<g id="cn"><circle cx="'+f(50+w*.3)+'" cy="'+f(Y0+.8)+'" r=".85"/><circle cx="'+f(50+w*.12)+'" cy="'+f(Y1-.8)+'" r=".85"/></g>';
    S+=trace('ci',n6,.85,'url(#mt)')+plein('cn',n6,'url(#mt)')}
  else if(o==='ecailles'){ // l'Ouroboros : les écailles du serpent, l'or sur le noir
    var n7=40;w=2*Math.PI*RM/n7;
    sym+='<path id="ea" d="M'+f(50-w/2)+' '+f(Y0+.35)+'A'+f(w/2)+' '+f(w/2)+' 0 0 0 '+f(50+w/2)+' '+f(Y0+.35)+'"/><path id="eb" d="M'+f(50-w/2)+' '+f(YM)+'A'+f(w/2)+' '+f(w/2)+' 0 0 0 '+f(50+w/2)+' '+f(YM)+'"/>';
    S+=trace('ea',n7,.55,'url(#mt)')+trace('eb',n7,.55,'url(#mt)',1)}
  else if(o==='diamant'){ // l'adamant : une taille de diamant, des facettes claires et sombres
    var n8=28;w=2*Math.PI*RM/n8;
    sym+='<path id="da1" d="M'+f(50-w/2)+' '+f(Y0)+'L50 '+f(YM)+'L'+f(50+w/2)+' '+f(Y0)+'Z"/><path id="da2" d="M'+f(50-w/2)+' '+f(Y1)+'L50 '+f(YM)+'L'+f(50+w/2)+' '+f(Y1)+'Z"/>';
    S+=plein('da1',n8,'rgba(230,238,248,.42)')+plein('da2',n8,'rgba(0,0,0,.38)')+cercle(B0,'stroke="url(#l)" stroke-width=".5"')+cercle(B1,'stroke="url(#l)" stroke-width=".5"')}
  // le trading (vague 4)
  else if(o==='ticker'){ // le ruban du téléscripteur : ses perforations sur les deux bords, les cotes qui défilent (des traits et des flèches gravés)
    sym+='<circle id="tp" cx="50" cy="'+f(Y0+.55)+'" r=".34"/><circle id="tq" cx="50" cy="'+f(Y1-.55)+'" r=".34"/>'
      +'<path id="tm" d="M49.15 '+f(YM+.85)+'L50 '+f(YM-.85)+'L50.85 '+f(YM+.85)+'Z"/><path id="tn" d="M49.15 '+f(YM-.85)+'L50 '+f(YM+.85)+'L50.85 '+f(YM-.85)+'Z"/>'
      +'<path id="tl" d="M49.3 '+f(YM)+'H50.7"/>';
    S+=plein('tp',72,'rgba(10,14,18,.7)')+plein('tq',72,'rgba(10,14,18,.7)',1)
      +serie(['tm','tl','tl','tn','tl','tm','tm','tl'],40,'fill="rgba(10,14,18,.72)" stroke="rgba(10,14,18,.72)" stroke-width=".4"')}
  else if(o==='corbeille'){ // la corbeille de la Bourse : sa balustrade, deux mains courantes et des balustres
    var yb0=Y0+.55, yb1=Y1-.55, ym2=yb0+(yb1-yb0)*.62;
    sym+='<path id="bl" d="M49.55 '+f(yb0)+'H50.45V'+f(yb0+.45)+'Q51.15 '+f(ym2)+' 50.45 '+f(yb1-.3)+'V'+f(yb1)+'H49.55V'+f(yb1-.3)+'Q48.85 '+f(ym2)+' 49.55 '+f(yb0+.45)+'Z"/>';
    S+=cercle(B0-.35,'stroke="rgba(30,16,4,.75)" stroke-width=".6"')+cercle(B0-.8,'stroke="rgba(255,236,206,.4)" stroke-width=".35"')
      +cercle(B1+.35,'stroke="rgba(30,16,4,.75)" stroke-width=".6"')+plein('bl',30,'url(#p)','',' stroke="rgba(30,16,4,.6)" stroke-width=".25"')}
  else if(o==='chandeliers'){ // des chandeliers gravés : une mèche et un corps, creux quand ça monte, plein quand ça baisse — jamais une couleur
    var KC=[[.08,.78,.22,.6,0],[.15,.94,.32,.76,1],[.04,.7,.16,.5,0],[0,.62,.08,.42,0]], idc=[];
    KC.forEach(function(k,i){var yy=function(q){return f(Y0+.3+q*(H-.6))};
      sym+='<g id="cd'+i+'"><path d="M50 '+yy(k[0])+'V'+yy(k[2])+'M50 '+yy(k[3])+'V'+yy(k[1])+'"/><rect x="49.45" y="'+yy(k[2])+'" width="1.1" height="'+f((k[3]-k[2])*(H-.6))+'"'+(k[4]?'':' fill="none"')+'/></g>';idc.push('cd'+i)});
    S+=serie(idc,36,'fill="rgba(20,24,30,.8)" stroke="rgba(20,24,30,.8)" stroke-width=".32"')}
  else if(o==='carnet'){ // le carnet d'ordres : des barres de profondeur gravées, longues près du prix, plus courtes au loin
    var LG=[1,.82,.64,.5,.38,.28,.38,.5,.64,.82], idb=[];
    LG.forEach(function(l,i){sym+='<path id="cb'+i+'" d="M50 '+f(Y1-.45)+'V'+f(Y1-.45-l*(H-.9))+'"/>';idb.push('cb'+i)});
    S+=serie(idb,60,'fill="none" stroke="rgba(255,246,222,.45)" stroke-width=".4" transform="translate(.25 .25)"')
      +serie(idb,60,'fill="none" stroke="rgba(22,13,4,.8)" stroke-width=".62" stroke-linecap="round"')}
  else if(o==='hausse'){ // la hausse et la baisse : des chevrons d'or qui montent et qui descendent sur l'émail noir — jamais une couleur
    sym+='<path id="hu" d="M48.9 '+f(YM+.85)+'L50 '+f(YM-.85)+'L51.1 '+f(YM+.85)+'"/><path id="hd" d="M48.9 '+f(YM-.85)+'L50 '+f(YM+.85)+'L51.1 '+f(YM-.85)+'"/>';
    S+=serie(['hu','hu','hd','hu','hd','hd'],36,'fill="none" stroke="url(#mt)" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"')}
  // des perles en plus (Primordial : la grecque d'or et ses perles), juste sous le bord
  if(D.p){sym+='<circle id="pp" cx="50" cy="'+f(Y0-1.05)+'" r=".5"/>';S+=plein('pp',64,'url(#mt)')}
  // les arêtes : le liseré extérieur (le métal du cadre ou son liseré), les filets sombres, l'arête claire, le liseré intérieur
  var L=D.l?'url(#l)':'url(#m)';
  S+=cercle(49.05,'stroke="'+L+'" stroke-width="1.3"')+cercle(49.68,'stroke="rgba(0,0,0,.75)" stroke-width=".6"')+cercle(48.35,'stroke="rgba(255,250,232,.32)" stroke-width=".35"')
    +cercle(B0+.25,'stroke="rgba(0,0,0,.5)" stroke-width=".45"')+cercle(B1-.3,'stroke="rgba(0,0,0,.5)" stroke-width=".45"')
    +cercle(42.35,'stroke="'+L+'" stroke-width="1.15"')+cercle(41.45,'stroke="rgba(0,0,0,.85)" stroke-width=".9"');
  // le haut : les cornes du Minotaure, la palmette de l'Olympe, la tête de l'Ouroboros, les ailes du caducée
  if(D.h==='cornes')S+='<g transform="translate(50 4.6) scale(1.22) translate(-50 -4.6)"><path d="M41.2 6.4C41.6 3.3 44.4 1.6 46.2 1.4C44.6 2.6 44 4.2 45.2 5.6C46.6 4.7 48.2 4.4 50 4.4C51.8 4.4 53.4 4.7 54.8 5.6C56 4.2 55.4 2.6 53.8 1.4C55.6 1.6 58.4 3.3 58.8 6.4C56.6 7.4 53.4 7.9 50 7.9C46.6 7.9 43.4 7.4 41.2 6.4Z" fill="url(#mt)" stroke="#120a03" stroke-width=".45"/>'
    +'<circle cx="47.6" cy="6.1" r=".42" fill="#120a03"/><circle cx="52.4" cy="6.1" r=".42" fill="#120a03"/></g>';
  if(D.h==='palmette'){S+='<path d="M44.6 7.9H55.4V1.2H44.6Z" fill="'+PS_EMAIL.noir[0]+'" stroke="url(#mt)" stroke-width=".5"/><g fill="none" stroke="url(#mt)" stroke-width=".55" stroke-linecap="round">'
    +[-62,-36,-12,12,36,62].map(function(t){var rd=t*Math.PI/180;return '<path d="M50 7.1Q'+f(50+Math.sin(rd)*2.6)+' 5.6 '+f(50+Math.sin(rd)*4.2)+' '+f(3.4+Math.abs(t)/40)+'"/>'}).join('')+'</g><circle cx="50" cy="7" r=".6" fill="url(#mt)"/>'}
  if(D.h==='tete')S+='<path d="M45.6 4.6C46.4 1.8 50.6 1.2 53.4 2.6C55.4 3.6 55.6 5.6 54.2 6.8C52.2 8.2 48 8 46.4 6.6C45.9 6.1 45.5 5.4 45.6 4.6Z" fill="url(#mt)" stroke="#120a03" stroke-width=".45"/>'
    +'<circle cx="52.3" cy="4.3" r=".55" fill="#120a03"/><path d="M54.3 5.6L56.4 5.2M54.3 5.6L56.2 6.3" stroke="#120a03" stroke-width=".35" stroke-linecap="round"/>';
  if(D.h==='ailes')S+='<g fill="url(#mt)" stroke="#2a1a04" stroke-width=".3"><path d="M49 5.2C47.2 3.4 44.2 2.6 41.8 3.2C43.4 3.8 44.2 4.4 44.6 5.2C43.4 5.1 42.4 5.3 41.6 5.9C43.6 6.4 46.6 6.4 49 5.2Z"/>'
    +'<path d="M51 5.2C52.8 3.4 55.8 2.6 58.2 3.2C56.6 3.8 55.8 4.4 55.4 5.2C56.6 5.1 57.6 5.3 58.4 5.9C56.4 6.4 53.4 6.4 51 5.2Z"/></g><circle cx="50" cy="5.2" r="1.05" fill="url(#mt)" stroke="#2a1a04" stroke-width=".3"/>';
  // la cloche de Wall Street (vague 4), en haut
  if(D.h==='cloche')S+='<path d="M46.4 7.9C46.6 5.6 47.4 3.3 50 3.3C52.6 3.3 53.4 5.6 53.6 7.9L54.6 8.6H45.4Z" fill="url(#mt)" stroke="#2a1a04" stroke-width=".4" stroke-linejoin="round"/>'
    +'<path d="M48.9 3.4Q50 1.2 51.1 3.4" fill="none" stroke="url(#mt)" stroke-width=".7"/><circle cx="50" cy="9.2" r=".75" fill="url(#mt)" stroke="#2a1a04" stroke-width=".3"/>';
  return PS_CAD_SVG[id]='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>'+defs+sym+'</defs>'+S+'</svg>';
}
function psCadUrl(id){var s=psCadSVG(id);return s?psSvgUri(s):''}

/* Les avatars : une pièce ou une tête antique (art : /pass-art/<art>.webp, l'or sur le noir) ou une médaille guillochée (g : le symbole
   de jdSF en or sur l'onyx ; « sceau » : le taureau de Minotor). cv : les couleurs d'avant (l'image de la carte n'en a plus besoin). */
PS_AV['a-chouette']={art:'cos-a-chouette'};PS_AV['a-aigle']={art:'cos-a-aigle'};PS_AV['a-arethuse']={art:'cos-a-arethuse'};
PS_AV['a-zeus']={art:'cos-a-zeus'};PS_AV['a-athena']={art:'cos-a-athena'};PS_AV['a-nike']={art:'cos-a-nike'};
PS_AV['a-alexandre']={art:'cos-a-alexandre'};PS_AV['a-meduse']={art:'cos-a-meduse'};PS_AV['a-athena-or']={art:'cos-a-athena-or'};
PS_AV['a-demetrios']={art:'cos-a-demetrios'};PS_AV['a-cresus']={art:'cos-a-cresus'};PS_AV['a-minotaure']={art:'cos-a-minotaure'};
/* Les avatars du trading (vague 4) : des médailles guillochées comme les douze d'avant, leur symbole frappé en or — la cloche de
   l'ouverture et les colonnes de la Bourse (des symboles de la page), et des glyphes dessinés ici sur la même grille de 56 : des
   chandeliers (creux quand ça monte, plein quand ça baisse), l'ours, le taureau, le taureau et l'ours face à face. d : l'or (fr : sa
   règle de remplissage), dk : les détails sombres frappés dedans (les yeux, les naseaux), dl : des traits sombres. */
function psGlE(cx,cy,rx,ry){var k=.5523,f=function(n){return +(+n).toFixed(2)};
  return 'M'+f(cx-rx)+' '+f(cy)+'C'+f(cx-rx)+' '+f(cy-ry*k)+' '+f(cx-rx*k)+' '+f(cy-ry)+' '+f(cx)+' '+f(cy-ry)+'C'+f(cx+rx*k)+' '+f(cy-ry)+' '+f(cx+rx)+' '+f(cy-ry*k)+' '+f(cx+rx)+' '+f(cy)
    +'C'+f(cx+rx)+' '+f(cy+ry*k)+' '+f(cx+rx*k)+' '+f(cy+ry)+' '+f(cx)+' '+f(cy+ry)+'C'+f(cx-rx*k)+' '+f(cy+ry)+' '+f(cx-rx)+' '+f(cy+ry*k)+' '+f(cx-rx)+' '+f(cy)+'Z'}
function psGlR(x0,y0,x1,y1){return 'M'+x0+' '+y0+'L'+x1+' '+y0+'L'+x1+' '+y1+'L'+x0+' '+y1+'Z'}
// un tracé (M, L, C, Z seulement) réduit et déplacé : chaque paire de nombres (x, y) → (x s + tx, y s + ty)
function psGlT(d,s,tx,ty){var i=0;return d.replace(/-?\d*\.?\d+/g,function(n){var v=+n, r=(i++%2)?v*s+ty:v*s+tx;return String(+r.toFixed(2))})}
var PS_GL_TAUREAU={
  d:'M20 15C14 15 8 12 7 5C10 9 15 11.5 21 11.5Z'+'M35 11.5C41 11.5 46 9 49 5C48 12 42 15 36 15Z'
    +'M19 21C16 22 12 22 9 21C11 18 15 17 19 18Z'+'M37 18C41 17 45 18 47 21C44 22 40 22 37 21Z'
    +'M20 12C24 10.5 32 10.5 36 12C38.5 13.5 39 17 38 21C37 27 35.5 33 34 37L22 37C20.5 33 19 27 18 21C17 17 17.5 13.5 20 12Z'
    +psGlE(28,41,8.5,6),
  dk:psGlE(23.2,23,1.8,1.4)+psGlE(32.8,23,1.8,1.4)+psGlE(24.8,41.4,1.7,2.1)+psGlE(31.2,41.4,1.7,2.1)
};
var PS_GL_OURS={
  d:psGlE(16.5,12.5,6.6,6.4)+psGlE(39.5,12.5,6.6,6.4)+psGlE(28,29,17,16),
  dk:psGlE(16.5,12.8,3.1,3)+psGlE(39.5,12.8,3.1,3)+psGlE(21.5,26,1.7,1.9)+psGlE(34.5,26,1.7,1.9)+'M24.4 33.2C25.8 32.2 30.2 32.2 31.6 33.2C31.4 35.4 29.6 37 28 37C26.4 37 24.6 35.4 24.4 33.2Z',
  dl:'M28 37L28 39.6M24.8 40.4C26.2 41.6 29.8 41.6 31.2 40.4M20.6 36.6C21.8 31.4 34.2 31.4 35.4 36.6'
};
var PS_GL_CHAND=psGlR(15.2,10,16.8,18)+psGlR(11.5,18,20.5,34)+psGlR(13.6,20.1,18.4,31.9)+psGlR(15.2,34,16.8,44)
  +psGlR(27.2,14,28.8,22)+psGlR(23.5,22,32.5,40)+psGlR(27.2,40,28.8,48)
  +psGlR(39.2,5,40.8,12)+psGlR(35.5,12,44.5,28)+psGlR(37.6,14.1,42.4,25.9)+psGlR(39.2,28,40.8,36);
PS_AV['a-cloche']={g:'bell_fill'};
PS_AV['a-colonnes']={g:'building_columns'};
PS_AV['a-chandeliers']={d:PS_GL_CHAND,fr:'evenodd'};
PS_AV['a-ours']={d:PS_GL_OURS.d,dk:PS_GL_OURS.dk,dl:PS_GL_OURS.dl};
PS_AV['a-taureau-hausse']={d:PS_GL_TAUREAU.d,dk:PS_GL_TAUREAU.dk};
// le taureau et l'ours face à face, chacun aux deux tiers ; sur la grille d'or des Primordiaux
PS_AV['a-taureau-ours']={grille:1,d:psGlT(PS_GL_TAUREAU.d,.6,-.6,11)+psGlT(PS_GL_OURS.d,.6,22.4,10.6),dk:psGlT(PS_GL_TAUREAU.dk,.6,-.6,11)+psGlT(PS_GL_OURS.dk,.6,22.4,10.6),dl:psGlT(PS_GL_OURS.dl,.6,22.4,10.6)};
/* Les bannières (refaites le 8 novembre 2026 : « Les bannières sont dégueulasses, faut faire beaucoup mieux ») : une scène plein cadre
   (art : un tableau, une gravure, une photographie du domaine public, cadrés de l'intérieur — jamais le bord d'un objet), ou un décor
   gravé (deco : les bougies de Delphes) ; fx, fy : le point focal, gardé en vue quand la bannière est rognée (la bande du profil, le
   podium : background-position) — le sujet est dans la moitié haute, le texte se pose sur le bas qui s'enfonce dans le noir. */
var PS_BAN={
  'b-nuit':{art:'cos-b-nuit',fx:45,fy:40},'b-ardoise':{art:'cos-b-ardoise',fx:50,fy:40},'b-sable':{art:'cos-b-sable',fx:40,fy:45},
  'b-egibi':{art:'cos-b-egibi',fx:40,fy:42},'b-poseidonia':{art:'cos-b-poseidonia',fx:45,fy:40},
  'b-marbre':{art:'cos-b-marbre',fx:45,fy:38},'b-aube':{art:'cos-b-aube',fx:40,fy:35},'b-balance':{art:'cos-b-balance',fx:50,fy:40},
  'b-char':{art:'cos-b-char',fx:55,fy:40},
  'b-egee':{art:'cos-b-egee',fx:62,fy:40},'b-bougies':{deco:'bougies',fx:60,fy:40},'b-quadriges':{art:'cos-b-quadriges',fx:58,fy:48},
  'b-ariane':{art:'cos-b-ariane',fx:60,fy:38},
  'b-labyrinthe':{art:'cos-b-labyrinthe',fx:50,fy:40},'b-meandre':{art:'cos-b-meandre',fx:62,fy:48},'b-aurore':{art:'cos-b-aurore',fx:60,fy:35},
  'b-attelage':{art:'cos-b-attelage',fx:52,fy:42},'b-noeud':{art:'cos-b-noeud',fx:55,fy:35},
  'b-pourpre':{art:'cos-b-pourpre',fx:50,fy:40},'b-or':{art:'cos-b-or',fx:50,fy:38},'b-griffon':{art:'cos-b-griffon',fx:40,fy:40},
  'b-minotaure':{art:'cos-b-minotaure',fx:40,fy:40},'b-olympe':{art:'cos-b-olympe',fx:66,fy:34},'b-dionysos':{art:'cos-b-dionysos',fx:45,fy:36},
  // le trading
  'b-wallstreet':{art:'cos-b-wallstreet',fx:42,fy:40},'b-douane':{art:'cos-b-douane',fx:50,fy:40},
  'b-greenock':{art:'cos-b-greenock',fx:60,fy:40},'b-royal':{art:'cos-b-royal',fx:50,fy:45},
  'b-banque':{art:'cos-b-banque',fx:50,fy:40},'b-rotonde':{art:'cos-b-rotonde',fx:50,fy:45},
  'b-brongniart':{art:'cos-b-brongniart',fx:50,fy:42},'b-beurs':{art:'cos-b-beurs',fx:62,fy:40},
  'b-panique':{art:'cos-b-panique',fx:50,fy:38},'b-oudebeurs':{art:'cos-b-oudebeurs',fx:55,fy:40}
};
// L'œuvre d'un objet au registre des images (pass-art.py : « cos:<id> », « L:cos:<id> » pour une bannière) : [fichier, titre, date, musée].
function psCosOeuvre(id){
  if(typeof PSA_R==='undefined')return null;var k=(PS_BAN[id]?'L:':'')+'cos:'+id;
  var e=Object.prototype.hasOwnProperty.call(PSA_R,k)?PSA_R[k]:null;return e&&e.length>=4?e:null;
}
function psCosUrl(f,p){return (typeof psaUrl==='function'?psaUrl(f,p):'/pass-art/'+encodeURIComponent(f)+(p?'-p':'')+'.webp')}
/* Le décor gravé des bougies de Delphes (redessiné le 8 novembre 2026) : la nuit sur le Parnasse, une colonnade dorique dont les fûts
   montent et descendent comme les bougies d'un graphique — une tendance qui monte, des replis —, chaque colonne coiffée de sa mèche et
   de sa flamme. Une bougie qui baisse est un fût creux (le métal assombri, un filet), jamais une couleur : l'or seul, sur l'onyx ; le
   marbre poli du stylobate reflète la colonnade ; une grecque court sur la marche ; un grain d'argent. 1 200 × 675, comme les œuvres. */
function psBanDecoSVG(k){
  if(k!=='bougies')return '';
  var f=function(n){return +n.toFixed(1)}, C=[.30,.37,.33,.42,.48,.44,.53,.50,.59,.66,.61,.70,.77,.73,.86], N=C.length, sol=560, Hm=430;
  var col='', fl='', gq='', x0=74, pas=(1200-2*x0)/(N-1), w=34;
  for(var i=0;i<N;i++){var cx=x0+i*pas, x=cx-w/2, h=C[i]*Hm, y=sol-h, creux=i>0&&C[i]<C[i-1], m=18+((i*37)%5)*9;
    // le fût et ses cannelures, la hachure du burin par-dessus (un fût creux : un filet d'or) ; l'échine et l'abaque ; la base
    col+='<g opacity="'+(creux?.8:1)+'"><rect x="'+f(x)+'" y="'+f(y)+'" width="'+w+'" height="'+f(h)+'" fill="url(#'+(creux?'fc':'fp')+')"/>'
      +'<path d="M'+f(x+5.5)+' '+f(y+4)+'V'+f(sol-3)+'M'+f(x+11.5)+' '+f(y+4)+'V'+f(sol-3)+'M'+f(x+17)+' '+f(y+4)+'V'+f(sol-3)+'M'+f(x+22.5)+' '+f(y+4)+'V'+f(sol-3)+'M'+f(x+28.5)+' '+f(y+4)+'V'+f(sol-3)+'" stroke="#1a1006" stroke-opacity=".42" stroke-width="1.1"/>'
      +'<rect x="'+f(x)+'" y="'+f(y)+'" width="'+w+'" height="'+f(h)+'" fill="url(#hb)"/>'
      +(creux?'<rect x="'+f(x+.6)+'" y="'+f(y+.6)+'" width="'+(w-1.2)+'" height="'+f(h-1.2)+'" fill="none" stroke="#e8c983" stroke-opacity=".55" stroke-width="1.2"/>':'')
      +'<path d="M'+f(x-1)+' '+f(y)+'Q'+f(cx)+' '+f(y+2)+' '+f(x+w+1)+' '+f(y)+'L'+f(x+w+7)+' '+f(y-8)+'H'+f(x-7)+'Z" fill="url(#or)"/>'
      +'<rect x="'+f(x-9)+'" y="'+f(y-15)+'" width="'+(w+18)+'" height="7" fill="url(#or)"/>'
      +'<path d="M'+f(x-9)+' '+f(y-14.4)+'H'+f(x+w+9)+'" stroke="#fff6dc" stroke-opacity=".7" stroke-width=".8"/>'
      +'<rect x="'+f(x-5)+'" y="'+f(sol-6)+'" width="'+(w+10)+'" height="6" fill="url(#or)"/></g>';
    // la mèche et la flamme : la bougie du graphique, allumée
    var ym=y-15, yt=ym-m;
    fl+='<path d="M'+f(cx)+' '+f(ym)+'V'+f(yt+6)+'" stroke="url(#me)" stroke-width="1.6"/>'
      +'<circle cx="'+f(cx)+'" cy="'+f(yt)+'" r="22" fill="url(#ha)"/>'
      +'<ellipse cx="'+f(cx)+'" cy="'+f(yt)+'" rx="3.6" ry="7.5" fill="url(#fm)"/>'}
  // la grecque sur la marche du bas
  for(var j=0;j<60;j++){var X=6+j*20;gq+='M'+X+' 600V588H'+(X+15)+'V597H'+(X+5)+'V592H'+(X+10)}
  // quelques étoiles, toujours au même endroit
  var st='', r=7;for(var q=0;q<46;q++){r=(r*16807)%2147483647;var sx=r%1200;r=(r*16807)%2147483647;var sy=r%300;r=(r*16807)%2147483647;
    st+='<circle cx="'+sx+'" cy="'+sy+'" r="'+(r%3===0?1.1:.7)+'" fill="#fff3d4" fill-opacity="'+(.18+(r%5)*.08).toFixed(2)+'"/>'}
  var or=PS_METAL.or.map(function(z){return '<stop offset="'+z[0]+'" stop-color="'+z[1]+'"/>'}).join('');
  var crete='M0 512L70 486L150 498L240 452L310 470L392 430L470 462L560 418L640 446L716 404L802 440L884 396L960 428L1046 386L1130 420L1200 402';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs>'
    +'<linearGradient id="or" x1="0" y1="0" x2="1" y2="1">'+or+'</linearGradient>'
    +'<linearGradient id="ci" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040302"/><stop offset=".5" stop-color="#0d0905"/><stop offset=".8" stop-color="#21160a"/><stop offset=".83" stop-color="#090604"/><stop offset="1" stop-color="#040302"/></linearGradient>'
    +'<radialGradient id="lu" cx=".66" cy=".62" r=".6"><stop offset="0" stop-color="#e9be6e" stop-opacity=".34"/><stop offset=".42" stop-color="#9a6b26" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'
    +'<linearGradient id="fp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c1307"/><stop offset=".12" stop-color="#5e4217"/><stop offset=".3" stop-color="#d6b062"/><stop offset=".42" stop-color="#fff0c4"/><stop offset=".55" stop-color="#e2bf74"/><stop offset=".78" stop-color="#77521e"/><stop offset="1" stop-color="#1e1408"/></linearGradient>'
    +'<linearGradient id="fc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0804"/><stop offset=".3" stop-color="#3e2b10"/><stop offset=".44" stop-color="#7c5b25"/><stop offset=".58" stop-color="#3a280e"/><stop offset="1" stop-color="#0c0804"/></linearGradient>'
    +'<pattern id="hb" width="5" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5H5" stroke="#0a0602" stroke-opacity=".22" stroke-width=".7"/></pattern>'
    +'<linearGradient id="me" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffe7a8" stop-opacity=".25"/></linearGradient>'
    +'<radialGradient id="fm"><stop offset="0" stop-color="#fffdf6"/><stop offset=".45" stop-color="#ffe6a6"/><stop offset="1" stop-color="#e6a94c" stop-opacity="0"/></radialGradient>'
    +'<radialGradient id="ha"><stop offset="0" stop-color="#ffd98c" stop-opacity=".32"/><stop offset="1" stop-color="#ffd98c" stop-opacity="0"/></radialGradient>'
    +'<linearGradient id="ms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    +'<mask id="mr" maskUnits="userSpaceOnUse" x="0" y="604" width="1200" height="71"><rect x="0" y="604" width="1200" height="71" fill="url(#ms)"/></mask>'
    +'<filter id="gr" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .7  0 0 0 .07 0"/></filter>'
    +'</defs>'
    +'<rect width="1200" height="675" fill="url(#ci)"/><rect width="1200" height="675" fill="url(#lu)"/>'+st
    // le Parnasse à l'horizon, son arête dans la lumière
    +'<path d="'+crete+'V560H0Z" fill="#160f07"/><path d="'+crete+'" fill="none" stroke="#c99b4c" stroke-opacity=".35" stroke-width="1"/>'
    +col+fl
    // le stylobate : trois marches, leurs arêtes qui prennent la lumière, la grecque
    +'<rect x="26" y="560" width="1148" height="12" fill="#2a1d0b"/><rect x="14" y="572" width="1172" height="14" fill="#1f1508"/><rect x="2" y="586" width="1196" height="18" fill="#170f06"/>'
    +'<path d="M26 560.6H1174M14 572.6H1186M2 586.6H1198" stroke="#f3dc9e" stroke-opacity=".75" stroke-width="1.1"/>'
    +'<path d="'+gq+'" fill="none" stroke="url(#or)" stroke-width="1.5" opacity=".8"/>'
    // le reflet dans le marbre poli
    +'<g mask="url(#mr)"><g transform="translate(0 1164) scale(1 -1)" opacity=".5">'+col+'</g></g>'
    +'<rect width="1200" height="675" filter="url(#gr)"/></svg>';
}
/* Le fond d'une bannière en CSS (--ps-bg) : l'œuvre, couverte et cadrée sur son point (image-set : la petite à 1x, la grande à 2x),
   sur l'onyx ; ou le décor gravé. '' : la bannière garde son dégradé d'avant (pass.css). */
function psBanFond(id,grand){
  var B=PS_BAN[id];if(!B)return '';
  var pos=(B.fx!=null?B.fx:50)+'% '+(B.fy!=null?B.fy:50)+'%';
  if(B.deco)return grand?'':'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(psBanDecoSVG(B.deco))+'") '+pos+'/cover no-repeat,#060504';
  var e=psCosOeuvre(id);if(!e)return '';
  // grand : la grande image dès la simple densité (l'en-tête d'un profil fait toute la largeur : la petite y serait floue)
  if(grand)return 'url("'+psCosUrl(e[0])+'") '+pos+'/cover no-repeat,#060504';
  return 'image-set(url("'+psCosUrl(e[0],true)+'") 1x,url("'+psCosUrl(e[0])+'") 2x) '+pos+'/cover no-repeat,#060504';
}
/* Une seule feuille de style écrite au premier besoin : chaque cadre (--ps-a : son anneau) et chaque bannière (--ps-bg : son œuvre).
   Elle passe après pass.css (dans <head>, à la fin) : ses règles de même poids l'emportent sur les dégradés d'avant. */
var PS_COS_ST=false, PS_COS_R={};
// Une image SVG en adresse data: (compacte : les guillemets simples, seuls # < > % { } encodés).
function psSvgUri(x){return 'data:image/svg+xml,'+x.replace(/"/g,"'").replace(/\s+/g,' ').replace(/[#<>%{}]/g,function(c){return '%'+c.charCodeAt(0).toString(16).toUpperCase()})}
function psCosStyle(){
  if(PS_COS_ST||typeof document==='undefined'||!document.head||typeof PSA_R==='undefined')return;
  PS_COS_ST=true;if(document.getElementById('ps-cos-css'))return;
  // les bannières tout de suite (de courtes adresses d'images) ; les cadres, les médailles et les cadres de carte au premier besoin (psCosRegle)
  var css='';
  Object.keys(PS_BAN).forEach(function(id){var b=psBanFond(id), l=psBanFond(id,true);if(b)css+='.ps-'+id+'{--ps-bg:'+b+(l?';--ps-bg-l:'+l:'')+'}\n'});
  var st=document.createElement('style');st.id='ps-cos-css';st.textContent=css;document.head.appendChild(st);
}
/* La règle d'un dessin, écrite la première fois qu'il paraît : un cadre (c-…), une médaille (im-<métal>), le cadre d'une carte (tc<r>). */
function psCosRegle(k){
  if(PS_COS_R[k])return;if(!PS_COS_ST)psCosStyle();
  var st=document.getElementById('ps-cos-css');if(!st||!st.sheet)return;
  var r='';
  if(PS_CAD[k])r='.ps-'+k+'{--ps-cadre:url("'+psCadUrl(k)+'") 0 0/100% 100% no-repeat}';
  else if(/^im-/.test(k)){var m=k.slice(3);if(PS_METAL[m])r='.ps-'+k+'{--ps-im:url("'+psSvgUri(psInsMedSVG(m))+'");--ps-im-c:'+PS_METAL[m][m==="adamant"?3:1][1]+'}'}
  else if(/^tc[1-6]$/.test(k)){var rg=+k.slice(2), gv=psTcGravSVG(rg);r=['.ps-tc2.r'+rg+'>.ps-tc-fr{border-image-source:url("'+psSvgUri(psTcCadreSVG(rg))+'")}'];
    if(gv)r.push('.ps-tc2.r'+rg+'>.ps-tc-fr::before{border-image-source:url("'+psSvgUri(gv)+'")}')}
  else if(/^amb-m-/.test(k)&&typeof PS_AMB!=='undefined'&&PS_AMB[k.slice(4)])r='.ps-'+k.slice(4)+'{--amb-x:url("'+psSvgUri(psAmbMatSVG(k.slice(4)))+'")}';
  if(!r)return;
  try{(Array.isArray(r)?r:[r]).forEach(function(x){st.sheet.insertRule(x,st.sheet.cssRules.length)});PS_COS_R[k]=1}catch(e){}
}
// La rareté la plus haute de ce qu'on porte (le cadre de la carte de trader, comme celui d'une carte du Codex) : 1 à 6.
function psCarteRang(eq){
  var r=1;['c','b','a','t','q','p','m','k'].forEach(function(f){var o=eq&&psObjet(eq[f]);if(o&&!o.depart&&PS_RARE[o.r])r=Math.max(r,PS_RARE[o.r].rang)});
  return r;
}

/* ═══ CE QUE PORTE UN TRADER ═══ */
function psEqDe(uid){var p=typeof psDe==='function'?psDe(uid):null;return (p&&p.eq)||{}}
function psCadreDe(uid){var c=psEqDe(uid).c;return c&&PS_OBJ[c]&&PS_OBJ[c].t==='cadre'?c:''}
function psRareC(id){var o=psObjet(id);return o&&PS_RARE[o.r]?PS_RARE[o.r].c:'#8E8E93'}
function psRareNom(id){var o=psObjet(id);return o&&PS_RARE[o.r]?PS_RARE[o.r].nom:''}
// L'avatar, la typographie et l'ambiance que porte un trader (un objet du bon genre, sinon rien).
function psEqT(uid,f,t){var id=psEqDe(uid)[f], o=psObjet(id);return o&&o.t===t?id:''}
function psAvDe(uid){var a=psEqT(uid,'a','avatar');return a&&PS_AV[a]?a:''}
function psPolDe(uid){var p=psEqT(uid,'p','police');return p&&PS_POL[p]&&PS_POL[p].fam?p:''}
function psAmbDe(uid){var m=psEqT(uid,'m','ambiance');return m&&PS_AMB[m]?m:''}
/* La typographie d'un pseudo : sa classe (et sa police chargée à la demande). Seulement la carte de trader, la plaque, le podium et
   l'en-tête du profil (par le sceau, data-pol) ; jamais le Fil. */
function psPolClsId(id){if(!id||!PS_POL[id]||!PS_POL[id].fam)return '';psPoliceCharger(id);return ' ps-pol ps-'+id}
function psPolCls(uid){return psPolClsId(psPolDe(uid))}
// L'ambiance d'un trader : la classe qui pose ses couleurs (--amb-a, --amb-l, --amb-n1, --amb-n2).
function psAmbClsId(id){if(!id||!PS_AMB[id])return '';psCosRegle('amb-'+id);return ' ps-amb ps-'+id}
function psAmbCls(uid){return psAmbClsId(psAmbDe(uid))}
/* Google Fonts, à la demande : une seule balise par police (display=swap : le pseudo s'écrit tout de suite dans la police du
   système, puis la sienne) ; la promesse dit quand elle est prête (l'image de la carte l'attend). Hors ligne : le système. */
var PS_POL_URL='https://fonts.googleapis.com/css2?family=';
function psPoliceCharger(id){
  var F=PS_POL[id];if(!F||!F.q)return Promise.resolve(false);
  PS.polCh=PS.polCh||{};if(PS.polCh[id])return PS.polCh[id];
  var l=document.querySelector('link[data-ps-pol="'+id+'"]');
  if(!l){l=document.createElement('link');l.rel='stylesheet';l.href=PS_POL_URL+F.q+'&display=swap';l.setAttribute('data-ps-pol',id);document.head.appendChild(l)}
  var pret=new Promise(function(ok){var fait=false, f=function(){if(!fait){fait=true;ok()}};l.addEventListener('load',f);l.addEventListener('error',f);setTimeout(f,5000)});
  return PS.polCh[id]=pret.then(function(){
    if(!document.fonts||!document.fonts.load)return false;
    return Promise.race([document.fonts.load((F.i?'italic ':'')+F.w+' 40px "'+F.fam+'"'),new Promise(function(ok){setTimeout(ok,4000)})]).then(function(){return true},function(){return false});
  });
}
/* Le dedans d'un avatar : la pièce ou la tête antique (son image, la petite jusqu'à 56 px, la grande au-delà : srcset), sinon la
   médaille guillochée — l'onyx, le guillochis d'or des cartes du Codex, un grènetis, le symbole en or gravé (ou le taureau de Minotor ;
   le Cyber-Minotaure sur sa grille d'or). */
function psAvGlyphe(id){
  var A=PS_AV[id];if(!A)return '';
  psCosDefs();
  if(A.art){var e=typeof PSA_R!=='undefined'&&PSA_R['cos:'+id]?PSA_R['cos:'+id]:null, f=e?e[0]:A.art;
    return '<img class="ps-avt-i" src="'+psCosUrl(f,true)+'" srcset="'+psCosUrl(f,true)+' 112w, '+psCosUrl(f)+' 320w" sizes="(min-width:1px) 56px" alt="" loading="lazy" decoding="async" draggable="false">'}
  var gd=A.d||(typeof JD_SF!=='undefined'&&JD_SF[A.g]), fr=A.fr?' fill-rule="'+A.fr+'"':'';
  var g=A.g==='sceau'?'<image href="'+psSceauHref()+'" x="20" y="20" width="60" height="60"/>'
    :(gd?'<g transform="translate(23 23) scale(.964)"><path d="'+gd+'" fill="rgba(0,0,0,.7)" transform="translate(.9 .9)"'+fr+'/><path d="'+gd+'" fill="url(#ps-cos-or)"'+fr+'/>'
      +(A.dk?'<path d="'+A.dk+'" fill="#0b0805"/>':'')+(A.dl?'<path d="'+A.dl+'" fill="none" stroke="#0b0805" stroke-width="1.4" stroke-linecap="round"/>':'')+'</g>':'');
  return '<svg class="ps-avt-m" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="50" fill="url(#ps-cos-onyx)"/>'
    +'<use href="#ps-cos-guil" width="100" height="100" opacity="'+(A.grille?.35:.6)+'"/>'+(A.grille?'<use href="#ps-cos-grille" width="100" height="100"/>':'')
    +'<use href="#ps-cos-grain" width="100" height="100"/>'+g+'</svg>';
}
// L'image du taureau de Minotor (le sceau de la page), pour une médaille.
function psSceauHref(){var i=document.querySelector('#jd-seal image');return i?i.getAttribute('href'):''}
/* Les définitions des médailles (une fois dans la page, comme celles du Codex) : l'onyx, l'or, le guillochis, le grènetis, la grille. */
function psCosDefs(){
  if(document.getElementById('ps-cos-defs')||!document.body)return;
  psCosStyle();
  var gu='', gu2='', gr='', i;
  for(i=0;i<30;i++)gu+='<ellipse cx="50" cy="50" rx="40" ry="15" transform="rotate('+(i*6)+' 50 50)"/>';
  for(i=0;i<20;i++)gu2+='<ellipse cx="50" cy="50" rx="24" ry="9" transform="rotate('+(i*9)+' 50 50)"/>';
  for(i=0;i<56;i++){var t=i/56*Math.PI*2;gr+='<circle cx="'+(50+45.6*Math.cos(t)).toFixed(2)+'" cy="'+(50+45.6*Math.sin(t)).toFixed(2)+'" r="1.05"/>'}
  var gl='';for(i=1;i<10;i++)gl+='M'+(i*10)+' 4V96M4 '+(i*10)+'H96';
  var s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('id','ps-cos-defs');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');s.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden');
  s.innerHTML='<defs><radialGradient id="ps-cos-onyx" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#2a2014"/><stop offset=".6" stop-color="#110d08"/><stop offset="1" stop-color="#050403"/></radialGradient>'
    +'<linearGradient id="ps-cos-or" x1="0" y1="0" x2="1" y2="1">'+PS_METAL.or2.map(function(z){return '<stop offset="'+z[0]+'" stop-color="'+z[1]+'"/>'}).join('')+'</linearGradient>'
    // les métaux et les pierres des cabochons de la carte de trader (psTcGemSVG)
    +['fer','bronze','argent','or','or2'].map(function(m){return '<linearGradient id="ps-cos-m-'+m+'" x1="0" y1="0" x2="1" y2="1">'+PS_METAL[m].map(function(z){return '<stop offset="'+z[0]+'" stop-color="'+z[1]+'"/>'}).join('')+'</linearGradient>'}).join('')
    +[1,2,3,4,5,6].map(function(r){return psTcGemDefs(r,'','ps-cos-gem-'+r)}).join('')+'</defs>'
    +'<symbol id="ps-cos-guil" viewBox="0 0 100 100"><g fill="none" stroke="url(#ps-cos-or)" stroke-width=".32" opacity=".55">'+gu+'</g><g fill="none" stroke="url(#ps-cos-or)" stroke-width=".28" opacity=".4">'+gu2+'</g>'
      +'<circle cx="50" cy="50" r="48.6" fill="none" stroke="url(#ps-cos-or)" stroke-width=".9" opacity=".8"/></symbol>'
    +'<symbol id="ps-cos-grain" viewBox="0 0 100 100"><g fill="url(#ps-cos-or)" opacity=".75">'+gr+'</g></symbol>'
    +'<symbol id="ps-cos-grille" viewBox="0 0 100 100"><path d="'+gl+'" fill="none" stroke="url(#ps-cos-or)" stroke-width=".5" opacity=".5"/></symbol>';
  document.body.appendChild(s);
}
/* Un avatar à la place de la photo : la balise d'origine (une image ou les initiales) devient une pastille aux mêmes classes et aux
   mêmes attributs (son clic, aria-hidden…), son fond et son glyphe ; un cadre se pose ensuite dessus (psCadrer). */
function psAvatarForce(h,id){
  if(!h||!PS_AV[id])return h;
  var m=/^<(img|span)\b([^>]*?)\s*\/?>/.exec(h);if(!m)return h;
  var at=m[2], cls=(/\bclass="([^"]*)"/.exec(at)||[0,''])[1];
  at=at.replace(/\s(?:class|src|alt)="[^"]*"/g,'');
  var fin=m[0].length;
  if(m[1]==='span'){var i=h.indexOf('</span>',fin);fin=i<0?h.length:i+7}
  if(!/(^|\s)jd-av(\s|$)/.test(cls))cls+=' jd-av';
  return '<span class="'+cls.trim()+' ps-avt '+(PS_AV[id].art?'ps-avt-a':'ps-avt-d')+' ps-'+id+'"'+at+'>'+psAvGlyphe(id)+'</span>'+h.slice(fin);
}
function psAvatarAppliquer(h,uid){if(!h||!uid)return h;var a=psAvDe(uid);return a?psAvatarForce(h,a):h}
// Une photo de la Communauté habillée de ce que porte le trader : son avatar, puis son cadre (un seul calcul de ce qu'il porte).
function psHabiller(h,uid){
  if(!h||!uid)return h;
  var eq=psEqDe(uid), oa=psObjet(eq.a), oc=psObjet(eq.c);
  if(oa&&oa.t==='avatar'&&PS_AV[eq.a])h=psAvatarForce(h,eq.a);
  if(oc&&oc.t==='cadre')h=psCadrerForce(h,eq.c);
  return h;
}
// Le sceau du niveau : une capsule grise, le point à la couleur de la ligue, le niveau ; data-pol = la typographie du trader, que
// l'en-tête de son profil reprend pour son pseudo (pass.css : .cm-ig-l1 h2:has(>[data-pol])).
function psSceauHTML(n,cls,pol){
  n=n|0;if(!n)return '';
  var L=psLigue(n);
  return '<span class="ps-lv'+(cls?' '+cls:'')+'" role="img" aria-label="Niveau '+n+', ligue '+L.nom+'" data-tip="Niveau '+n+' · ligue '+L.nom+'"'+(pol?' data-pol="'+pol+'"':'')+'><i style="--c:'+L.c+'" aria-hidden="true"></i><b aria-hidden="true">'+n+'</b></span>';
}
function psSceauDe(uid,cls){
  // le sceau d'un pseudo du Fil ou d'un commentaire (cls 'mini') ne porte pas la typographie : elle n'y paraît jamais
  var p=typeof psDe==='function'?psDe(uid):null, pol=cls?'':psPolDe(uid);
  if(pol)psPoliceCharger(pol);
  if(p&&p.n)return psSceauHTML(p.n,cls,pol);
  // pas encore de niveau cette saison : la typographie suit quand même (un repère caché)
  return pol?'<i class="ps-pol-m" data-pol="'+pol+'" hidden></i>':'';
}
function psTitreDe(uid,cls){
  var t=psEqDe(uid).t, o=t&&PS_OBJ[t];if(!o||o.t!=='titre')return '';
  return '<span class="ps-titre'+(cls?' '+cls:'')+'" data-r="'+o.r+'"><i style="--c:'+PS_RARE[o.r].c+'" aria-hidden="true"></i>'+esc(o.nom)+'</span>';
}
function psCitationDe(uid,cls){
  var q=psEqDe(uid).q, o=q&&PS_OBJ[q];if(!o||o.t!=='citation')return '';
  return '<q class="ps-cit'+(cls?' '+cls:'')+'">'+esc(o.nom)+'</q>';
}
function psBanDe(uid){if(!PS_COS_ST)psCosStyle();var b=psEqDe(uid).b;return b&&PS_OBJ[b]&&PS_OBJ[b].t==='banniere'?b:''}
// Le cadre posé sur un avatar (une image ou les initiales) : sa classe, que pass.css dessine.
function psCadrer(h,uid){
  if(!h||!uid)return h;
  var c=psCadreDe(uid);if(!c)return h;
  psCosRegle(c);return h.replace('class="','class="ps-cad ps-'+c+' ');
}

/* ═══ L'APERÇU D'UN OBJET (le trésor, la Néo-Agora, la piste, un coffre ouvert) ═══ */
function psAvMoi(cls){
  var moi=typeof sfMoi==='function'?sfMoi():'';
  var P=typeof socProfil==='function'?socProfil():{};
  try{if(typeof sfIndexer==='function'&&!(sf.noms&&sf.noms[moi]))sfIndexer()}catch(e){}
  return psAvBrut(moi,P.pseudo||'Moi',cls||'l');
}
// L'avatar sans le cadre qu'il porte (pour poser celui qu'on montre) ; l'avatar du Pass qu'il porte, oui : il remplace sa photo.
function psAvBrut(uid,nom,t){return psAvatarAppliquer(psAvNu(uid,nom,t),uid)}
// La photo nue, ni avatar ni cadre (la carte pose elle-même ce qu'elle montre).
function psAvNu(uid,nom,t){var f=PS.cmAv0||(typeof cmAv==='function'?cmAv:null);return f?f(uid,nom,t,false):''}
function psPseudoMoi(){var P=typeof socProfil==='function'?socProfil():{};return P.pseudo||'Ton pseudo'}
function psApercuHTML(id,taille){
  var o=psObjet(id);if(!o)return '';
  var t=taille||'m', cls='ps-ap ps-ap-'+o.t+' t-'+t;
  if(o.t==='cadre')return '<span class="'+cls+'" aria-hidden="true">'+psCadrerForce(psAvMoi(t==='s'?'m':'l'),id)+'</span>';
  if(o.t==='avatar'){var moi=typeof sfMoi==='function'?sfMoi():'';return '<span class="'+cls+'" aria-hidden="true">'+psAvatarForce(psAvNu(moi,psPseudoMoi(),t==='s'?'m':'l'),id)+'</span>'}
  if(o.t==='police')return '<span class="'+cls+'" aria-hidden="true"><b class="ps-ap-pol'+(PS_POL[id]&&PS_POL[id].fam?psPolClsId(id):' ps-pol ps-p-systeme')+'">'+esc(psPseudoMoi())+'</b><em>Aa · 123</em></span>';
  if(o.t==='ambiance')return '<span class="'+cls+psAmbClsId(id)+'" aria-hidden="true"><i class="ps-ap-amb-n"></i><i class="ps-ap-amb-b"><i></i></i></span>';
  if(o.t==='banniere')return '<span class="'+cls+' ps-ban ps-'+id+'" aria-hidden="true">'+psBanX(id)+'<span class="ps-ap-ban-av">'+psAvMoi('s')+'</span></span>';
  if(o.t==='titre')return '<span class="'+cls+'" aria-hidden="true"><span class="ps-titre" data-r="'+o.r+'"><i style="--c:'+PS_RARE[o.r].c+'"></i>'+esc(o.nom)+'</span></span>';
  if(o.t==='citation')return '<span class="'+cls+'" aria-hidden="true"><q class="ps-cit">'+esc(o.nom)+'</q></span>';
  if(o.t==='cert'){var S=PS_SKIN[id]||{c:'#30D158',l:'48,209,88'};
    return '<span class="'+cls+'" aria-hidden="true" style="--kc:'+S.c+';--kl:'+S.l+'"><span class="ps-ap-k"><svg viewBox="0 0 100 100" class="ps-ap-lab"><use href="#ps-lab"/></svg><span class="ps-ap-k-v"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span><b>$</b></span></span>'}
  return '';
}
function psCadrerForce(h,id){psCosRegle(id);return h.replace('class="','class="ps-cad ps-'+id+' ')}
// Le taureau en filigrane de la bannière du Minotaure.
function psBanX(id){return id==='b-minotaure'&&!psBanFond(id)?'<span class="ps-ban-x" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span>':''}
// Le labyrinthe crétois des aperçus de certificat (un symbole SVG posé une fois dans la page).
function psSymboles(){
  if(document.getElementById('ps-sym'))return;
  var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='ps-sym';s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  var d='';
  if(typeof VC_LAB!=='undefined'&&typeof vcLabPoint==='function'){
    VC_LAB.forEach(function(L){d+=L.map(function(p,i){var q=vcLabPoint(p[0],p[1],5.81);return (i?'L':'M')+(50+q[0]*3.6).toFixed(1)+' '+(50-q[1]*3.6).toFixed(1)}).join(' ')+' '});
  }
  s.innerHTML='<symbol id="ps-lab" viewBox="0 0 100 100"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>';
  document.body.appendChild(s);
}

/* ═══ LA CARTE DE TRADER ═══
   o : {uid, pseudo, n, l, g, eq, k:[[libellé, valeur]], moi, cls}. La bannière en fond, la photo (ou l'avatar) dans son cadre et
   le sceau du niveau, le pseudo dans sa typographie, le titre, la ligue et la saison ; l'alpha vers le niveau suivant ; ses quatre
   chiffres ; ses insignes ; la citation. L'ambiance (eq.m) donne l'accent de la barre d'alpha et du filet (rien d'autre). */
/* Le cadre de la carte (refait le 8 novembre 2026, vague 4 : « le cadre est trop éloigné de la direction artistique du site : fais en
   sorte qu'il se fonde plus dans le design actuel, sans le dénaturer ») : une lunette de métal fine aux coins arrondis comme les cartes
   du site, la lumière dans le métal plutôt qu'un motif chargé — selon la rareté la plus haute de ce qu'on porte : le fer et son sillon,
   le bronze, l'argent, l'or, l'or ciselé (la grecque gravée dans le métal), la grecque d'or sur l'émail noir du Primordial.
   Deux couches en neuf parts (border-image, tranche de 30 sur 120 = le rayon des coins) : la bande (psTcCadreSVG, étirée : son dégradé
   de métal court d'un coin à l'autre sans couture) et la grecque gravée (psTcGravSVG, répétée : elle se recale le long des bords droits,
   jamais dans les coins) ; le cabochon de la rareté serti au milieu du bas, la palmette du Primordial au milieu du haut (psTcOrnHTML).
   Trois variantes essayées côte à côte (une lunette de 6 et un filet intérieur, ce biseau de 8, deux filets et la grecque entre eux) :
   le biseau garde la grecque lisible sans double cadre. */
var PS_TC_CAD={}, PS_TC_GRAV={}, PS_TC_MET={1:'fer',2:'bronze',3:'argent',4:'or',5:'or2',6:'or2'}, PS_TC_B=8;
var PS_TC_RG=['','commun','peucommun','rare','epique','legendaire','mythique'];
// un rectangle aux coins arrondis, à d du bord (les arcs concentriques des coins : centre à 30, 30)
function psTcRR(d){var r=30-d, f=function(n){return +(+n).toFixed(2)}, R=f(r)+' '+f(r)+' 0 0 1 ';
  return 'M30 '+f(d)+'H90A'+R+f(120-d)+' 30V90A'+R+'90 '+f(120-d)+'H30A'+R+f(d)+' 90V30A'+R+'30 '+f(d)+'Z'}
function psTcCadreSVG(r){
  if(PS_TC_CAD[r])return PS_TC_CAD[r];
  var M=PS_METAL[PS_TC_MET[r]||'fer'], noir=r===6, B=PS_TC_B, s='';
  // la bande (l'émail noir du Primordial), ses arêtes : l'arête claire dehors, la gorge sombre dedans, le biseau
  s+='<path fill-rule="evenodd" fill="'+(noir?'#0b0805':'url(#m)')+'" d="'+psTcRR(0)+psTcRR(B)+'"/>';
  if(noir)s+='<path fill="none" stroke="url(#m)" stroke-width="1.1" d="'+psTcRR(.55)+'"/><path fill="none" stroke="url(#m)" stroke-width="1.1" d="'+psTcRR(B-.55)+'"/>';
  else s+='<path fill="none" stroke="rgba(255,250,236,.62)" stroke-width=".6" d="'+psTcRR(.3)+'"/><path fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".6" d="'+psTcRR(1.2)+'"/>'
    +'<path fill="none" stroke="rgba(255,250,236,.3)" stroke-width=".5" d="'+psTcRR(B-1.1)+'"/><path fill="none" stroke="rgba(0,0,0,.62)" stroke-width=".7" d="'+psTcRR(B-.35)+'"/>';
  // l'or ciselé du Divin : un filet d'or fin, juste dedans
  if(r===5)s+='<path fill="none" stroke="url(#m)" stroke-opacity=".55" stroke-width=".5" d="'+psTcRR(B+2.2)+'"/>';
  // le Mortel : un seul sillon au milieu de la bande
  if(r===1)s+='<path fill="none" stroke="rgba(0,0,0,.5)" stroke-width=".55" d="'+psTcRR(B/2-.2)+'"/><path fill="none" stroke="rgba(255,255,255,.2)" stroke-width=".45" d="'+psTcRR(B/2+.35)+'"/>';
  return PS_TC_CAD[r]='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="m" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="120">'
    +M.map(function(z){return '<stop offset="'+z[0]+'" stop-color="'+z[1]+'"/>'}).join('')+'</linearGradient></defs>'+s+'</svg>';
}
// La grecque des bords droits (les tranches du milieu de 30 à 90, répétées) : gravée dans le métal (un sillon et son arête claire), ou
// l'or sur l'émail noir ; rien pour le Mortel. Neuf motifs par tranche.
function psTcGravSVG(r){
  if(r<2)return '';if(PS_TC_GRAV[r])return PS_TC_GRAV[r];
  var f=function(n){return +(+n).toFixed(2)}, B=PS_TC_B, y0=1.25, h=B-2.5, k=9, U=60/k, t='';
  for(var i=0;i<k;i++){var x=30+i*U, X=function(u){return f(x+u*U)}, Y=function(q){return f(y0+q*h)};
    t+='M'+X(0)+' '+Y(1)+'V'+Y(0)+'H'+X(.78)+'V'+Y(.72)+'H'+X(.36)+'V'+Y(.38)+'H'+X(.56)+'M'+X(0)+' '+Y(1)+'H'+X(1)}
  var g=function(st){return '<g fill="none" stroke-linecap="square" '+st+'><path d="'+t+'"/><path d="'+t+'" transform="rotate(90 60 60)"/><path d="'+t+'" transform="rotate(180 60 60)"/><path d="'+t+'" transform="rotate(270 60 60)"/></g>'};
  var s=r===6?g('stroke="#e6c97c" stroke-width=".67"'):g('stroke="rgba(255,248,226,.42)" stroke-width=".54" transform="translate(.3 .3)"')+g('stroke="rgba(18,10,2,.62)" stroke-width=".62"');
  return PS_TC_GRAV[r]='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">'+s+'</svg>';
}
/* Le cabochon de la rareté (une pierre ovale sertie dans un petit dôme du métal, au milieu du bas) et la palmette du Primordial (gravée
   en or sur l'émail, au milieu du haut). seul : un SVG autonome (l'image de la carte), sinon les dégradés de #ps-cos-defs. */
function psTcGemSVG(r,seul){
  var gm=seul?'m':'ps-cos-m-'+(PS_TC_MET[r]||'fer'), gp=seul?'p':'ps-cos-gem-'+r;
  return '<svg class="ps-tc-gs"'+(seul?' xmlns="http://www.w3.org/2000/svg"':'')+' viewBox="0 0 34 15">'+(seul?'<defs>'+psTcGemDefs(r,'m','p')+'</defs>':'')
    +'<path d="M3 15C3 8 7.5 2 17 2S31 8 31 15Z" fill="'+(r===6?'#0b0805':'url(#'+gm+')')+'" stroke="'+(r===6?'url(#'+gm+')':'rgba(0,0,0,.55)')+'" stroke-width=".7"/>'
    +'<ellipse cx="17" cy="9.4" rx="6.6" ry="4.1" fill="#050403"/><ellipse cx="17" cy="9.4" rx="5.7" ry="3.4" fill="url(#'+gp+')"/><ellipse cx="17" cy="9.4" rx="6.6" ry="4.1" fill="none" stroke="url(#'+gm+')" stroke-width=".6"/></svg>';
}
function psTcPalSVG(seul){
  var p='';[-58,-34,-12,12,34,58].forEach(function(t){var rd=t*Math.PI/180;p+='<path d="M17 12Q'+(17+Math.sin(rd)*5).toFixed(1)+' 8.4 '+(17+Math.sin(rd)*8.6).toFixed(1)+' '+(4.4+Math.abs(t)/34).toFixed(1)+'"/>'});
  var gm=seul?'m':'ps-cos-m-or2';
  return '<svg class="ps-tc-gs"'+(seul?' xmlns="http://www.w3.org/2000/svg"':'')+' viewBox="0 0 34 15">'+(seul?'<defs>'+psTcGemDefs(6,'m','p')+'</defs>':'')
    +'<path d="M3 0C3 7 7.5 13 17 13S31 7 31 0Z" fill="#0b0805" stroke="url(#'+gm+')" stroke-width=".7"/><g fill="none" stroke="#e6c97c" stroke-width=".8" stroke-linecap="round">'+p+'</g><circle cx="17" cy="11.6" r="1" fill="#e6c97c"/></svg>';
}
// les dégradés d'un cabochon : le métal de la rareté (im), la pierre (ip : sa couleur, un point de lumière en haut à gauche)
function psTcGemDefs(r,im,ip){
  var C=PS_RARE[PS_TC_RG[r]]||PS_RARE.commun, M=PS_METAL[PS_TC_MET[r]||'fer'];
  return (im?'<linearGradient id="'+im+'" x1="0" y1="0" x2="1" y2="1">'+M.map(function(z){return '<stop offset="'+z[0]+'" stop-color="'+z[1]+'"/>'}).join('')+'</linearGradient>':'')
    +'<radialGradient id="'+ip+'" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".28" stop-color="'+C.c+'"/><stop offset="1" stop-color="'+C.c+'" stop-opacity=".55"/></radialGradient>';
}
function psTcOrnHTML(r){
  var gem='<span class="ps-tc-gem" aria-hidden="true">'+psTcGemSVG(r)+'</span>';
  return r===6?gem+'<span class="ps-tc-pal" aria-hidden="true">'+psTcPalSVG()+'</span>':gem;
}
function psCarteHTML(o){
  o=o||{};var eq=o.eq||{}, n=o.n|0, L=n?psLigue(n):null, ban=eq.b&&PS_OBJ[eq.b]?eq.b:'b-nuit', S=psSaison();
  psCosDefs();
  var av=psAvNu(o.uid,o.pseudo||'?','xl');
  if(eq.a&&PS_AV[eq.a])av=psAvatarForce(av,eq.a);
  if(eq.c&&PS_OBJ[eq.c])av=psCadrerForce(av,eq.c);
  var N=o.N||(o.g!=null?psNiveau(o.g):null), tq=eq.t&&PS_OBJ[eq.t], qq=eq.q&&PS_OBJ[eq.q], rg=psCarteRang(eq);
  psCosRegle('tc'+rg);
  var pol=eq.p&&PS_POL[eq.p]&&PS_POL[eq.p].fam?psPolClsId(eq.p):'', amb=eq.m&&PS_AMB[eq.m]?psAmbClsId(eq.m):'';
  var K=o.k||[], ins=Array.isArray(eq.in)?eq.in.filter(function(x){return typeof psInsOk!=='function'||psInsOk(x)}).slice(0,3):[];
  return '<div class="ps-tc ps-tc2 r'+rg+' ps-ban ps-'+ban+amb+(o.cls?' '+o.cls:'')+'" data-carre data-lx="non" data-casse="non" data-r="'+rg+'">'
    +'<span class="ps-tc-art" aria-hidden="true"></span><span class="ps-tc-fr" aria-hidden="true"></span>'+psTcOrnHTML(rg)
    +'<span class="ps-tc-sa" aria-hidden="true">Saison '+(S.n||1)+'</span>'
    +'<div class="ps-tc-h">'
      +'<span class="ps-tc-av">'+av+(n?'<span class="ps-tc-em l-'+L.id+'" aria-hidden="true"><b>'+n+'</b></span>':'')+'</span>'
      +'<span class="ps-tc-id"><b class="ps-tc-ps'+pol+'">'+esc(o.pseudo||'Trader')+'</b>'
        +(tq?'<span class="ps-titre" data-r="'+tq.r+'"><i style="--c:'+PS_RARE[tq.r].c+'"></i>'+esc(tq.nom)+'</span>':'')
        +(n?'<span class="ps-tc-lg"><i style="--c:'+L.c+'"></i>Ligue '+L.nom+' · Niveau '+n+'</span>':'<span class="ps-tc-lg">Pas encore dans la saison</span>')+'</span>'
    +'</div>'
    +(N?'<div class="ps-tc-xp"><span class="ps-tc-xp-t"><b>'+psNb(N.g)+'</b> alpha · '+esc(S.nom)+'</span>'
      +'<span class="ps-tc-xp-p" role="img" aria-label="'+(N.max?'Niveau maximal':'Niveau '+(N.n+1)+' dans '+psNb(N.reste)+' alpha')+'"><i style="--p:'+N.p.toFixed(3)+'"></i></span>'
      +'<span class="ps-tc-xp-s">'+(N.max?'Niveau maximal':'Niveau '+(N.n+1)+' dans '+psNb(N.reste))+'</span></div>':'')
    +(K.length?'<div class="ps-tc-k'+(K.length===3?' k3':'')+'" style="--n:'+K.length+'">'+K.map(function(x){return '<span><b>'+esc(String(x[1]))+'</b><em>'+esc(x[0])+'</em></span>'}).join('')+'</div>':'')
    +(ins.length?'<div class="ps-tc-in" role="list" aria-label="Insignes" style="--ni:'+ins.length+'">'+ins.map(function(id){return psTcInsHTML(id)}).join('')+'</div>':'')
    +(qq?'<q class="ps-cit ps-tc-q">'+esc(qq.nom)+'</q>':'')
    +'<span class="ps-tc-m" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg>MINOTOR</span>'
  +'</div>';
}
function psNb(n){return Math.round(Number(n)||0).toLocaleString('fr-FR')}
// Les séances vérifiées (la synchro Tradovate) : seulement pour qui l'a (Hichem, psSynchro de pass-donnees.js). Pour tout autre
// membre, ni dans « Mes quatre chiffres », ni sur aucune carte qu'il regarde, la sienne ou celle d'un autre (rien ne dit qu'il y a
// une synchro) : la carte de départ garde alors trois chiffres (.ps-tc-k.k3).
function psSynchroCarte(){return typeof psSynchro==='function'&&psSynchro()}
function psChVu(k){return psChOk(k)&&(psSynchroCarte()||!(typeof PS_SYNCHRO!=='undefined'&&PS_SYNCHRO[k]))}
/* Un insigne du Classement de l'alpha sur la carte (son nom, son symbole et sa couleur : psInsInfo, pass-donnees.js — les mêmes que
   dans « Tes insignes » et le Classement) : un disque sombre, le symbole blanc, le point de sa rareté (de sa ligue, pour une
   relique). nu : sans nom ni bulle (la bascule de « Ma carte » le dit à côté). */
function psInsMiniHTML(id,nu){
  var I=typeof psInsInfo==='function'?psInsInfo(id):null;if(!I)return '';
  var met=psInsMetal(I);psCosRegle('im-'+met);
  return '<span class="ps-tc-ins ps-im-'+met+(I.k==='lg'?' lg':'')+'"'+(nu?' aria-hidden="true"':' role="listitem" aria-label="'+esc(I.nom)+'" data-tip="'+esc(I.nom)+'"')+'>'+psI(I.ic)+'<i style="--c:'+I.c+'" aria-hidden="true"></i></span>';
}
/* Le métal d'un insigne (une médaille frappée, comme une pièce) : l'or pour une première place, l'argent pour le podium, le bronze
   pour le top 10 ; la relique, le métal de sa ligue (l'orichalque, l'adamant…) ; un insigne des mythes, selon sa rareté. */
function psInsMetal(I){
  if(!I)return 'bronze';
  if(I.k==='lg')return {bronze:'bronze',argent:'argent',or:'or',platine:'orichalque',diamant:'adamant',minotaure:'or2'}[I.lg]||'bronze';
  if(I.t==='1')return 'or';if(I.t==='3')return 'argent';if(I.t==='10')return 'bronze';
  var rg=PS_RARE[I.r]?PS_RARE[I.r].rang:2;return rg>=6?'or2':rg>=4?'or':rg>=3?'argent':'bronze';
}
// Un insigne sur la carte : la médaille, son titre et sa période (deux lignes).
function psTcInsHTML(id){
  var I=typeof psInsInfo==='function'?psInsInfo(id):null;if(!I)return '';
  return '<span class="ps-tc-iw" role="none">'+psInsMiniHTML(id)+'<span class="ps-tc-iw-t" aria-hidden="true"><b>'+esc(I.titre)+'</b><em>'+esc(I.per)+'</em></span></span>';
}
// La médaille d'un insigne, en image (le fond de .ps-im-<métal>) : le métal frappé, son grènetis, le champ d'onyx et son filet.
function psInsMedSVG(met){
  var M=PS_METAL[met]||PS_METAL.bronze, g='';
  for(var i=0;i<36;i++){var t=i/36*Math.PI*2;g+='<circle cx="'+(20+17.1*Math.cos(t)).toFixed(2)+'" cy="'+(20+17.1*Math.sin(t)).toFixed(2)+'" r=".62"/>'}
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1">'+M.map(function(z){return '<stop offset="'+z[0]+'" stop-color="'+z[1]+'"/>'}).join('')+'</linearGradient>'
    +'<radialGradient id="o" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#2a2014"/><stop offset="1" stop-color="#070605"/></radialGradient></defs>'
    +'<circle cx="20" cy="20" r="19.6" fill="url(#m)"/><circle cx="20" cy="20" r="19.5" fill="none" stroke="rgba(0,0,0,.6)" stroke-width=".6"/><g fill="rgba(30,18,4,.6)">'+g+'</g>'
    +'<circle cx="20" cy="20" r="15.2" fill="url(#o)"/><circle cx="20" cy="20" r="15.2" fill="none" stroke="rgba(0,0,0,.8)" stroke-width="1"/><circle cx="20" cy="20" r="14.1" fill="none" stroke="url(#m)" stroke-width=".55"/></svg>';
}
/* « Mes quatre chiffres » (eq.ch, quatre au plus, parmi PS_CHIFFRES ; ceux de départ sinon) et leur valeur : pour soi, le calcul
   d'ici ; pour un autre, son profil public (stats) et son Pass publié (k, f, ins). Jamais un montant. */
function psChiffresCles(eq){
  var ch=eq&&Array.isArray(eq.ch)?eq.ch.filter(function(k,i,a){return psChVu(k)&&a.indexOf(k)===i}).slice(0,4):[];
  return ch.length?ch:PS_CHIFFRES_DEF.filter(psChVu);
}
// socStats (le profil public) se calcule une fois par état du Pass : la carte se redessine souvent (un survol de « Ma carte »).
function psStatsMoi(){
  var C=typeof psCalc==='function'?psCalc():null;
  if(PS.stC&&PS.stC===C&&PS.st)return PS.st;
  PS.stC=C;return PS.st=typeof socStats==='function'?(socStats(getUserData()||{})||{}):{};
}
function psChiffresVal(uid,p,st){
  if(p&&p.moi&&typeof psCalc==='function'){
    var C=psCalc(), P=C.P, s=psStatsMoi(), K=psChiffresK(P,C.S);
    return {pay:s.nPay||0,chal:s.val||0,fil:C.fils,sv:C.D.vie.verif,dj:K.dj,su:K.su,no:K.no,ins:psInsListe(P,999).length};
  }
  st=st||{};var sv=0;Object.keys(st.jours||{}).forEach(function(i){if(Number((st.jours[i]||{}).sv)>0)sv++});
  var k=(p&&p.k)||{};
  return {pay:Number(st.nPay)||0,chal:Number(st.val)||0,fil:p?p.f||0:0,sv:sv,dj:k.dj||0,su:k.su||0,no:k.no||0,ins:p&&Array.isArray(p.ins)?p.ins.length:0};
}
/* La carte d'un trader, d'après ce qu'on sait de lui (soi : le calcul d'ici ; les autres : leur profil public).
   sur : {f, id} — montrer un objet sans le porter (l'aperçu du trésor, le survol de « Ma carte ») ; id vide = sans. */
function psCarteDe(uid,cls,sur){
  var p=typeof psDe==='function'?psDe(uid):null, u=((typeof soc!=='undefined'&&soc.public)||[]).find(function(x){return x&&x.uid===uid})||{};
  var nom=(typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])||u.pseudo||'Trader';
  var eq=Object.assign({},(p&&p.eq)||{});
  if(sur&&sur.f){if(sur.id)eq[sur.f]=sur.id;else delete eq[sur.f]}
  var V=psChiffresVal(uid,p,u.stats), k=psChiffresCles(eq).map(function(c){return [PS_CHIFFRES[c],V[c]||0]});
  if(p&&p.moi&&typeof psCalc==='function'){
    var C=psCalc();
    return psCarteHTML({uid:uid,pseudo:nom,n:C.N.n,N:C.N,eq:eq,k:k,moi:1,cls:cls});
  }
  return psCarteHTML({uid:uid,pseudo:nom,n:p?p.n:0,g:p&&p.n?p.g:null,eq:eq,k:k,cls:cls});
}

/* ═══ LA CARTE EN IMAGE (1080 × 1350) : la télécharger, la partager ═══
   La même carte que dans la page (psCarteHTML) : l'œuvre de la bannière en haut qui s'enfonce dans l'onyx, le cadre de la carte selon
   la rareté de ce qu'on porte (ses neuf parts), le cabochon et la palmette, la photo (ou la pièce, la médaille) dans son anneau de
   métal, le niveau, le pseudo dans sa typographie, le titre, la ligue, l'alpha, les chiffres, les insignes, la citation. */
function psCvImg(src){return typeof vcImage==='function'?vcImage(src):new Promise(function(ok){if(!src)return ok(null);var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=src})}
// Une image SVG à une taille donnée (son width / height posés : nette quand on la dessine).
function psCvSvg(svg,w,h){return psCvImg(psSvgUri(svg.replace('<svg xmlns="http://www.w3.org/2000/svg"','<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(w)+'" height="'+Math.round(h)+'"')))}
// Le cadre de la carte en neuf parts : les coins à leur taille, les bords répétés (la grecque se recale, comme border-image: round).
async function psCvCadre(x,r,W,H,cs){
  // les deux couches de la page : la bande étirée (son métal d'un coin à l'autre), la grecque répétée sur les bords droits
  var T=Math.round(120*cs/30), taille=function(s){return s.replace('width="120" height="120"','width="'+T+'" height="'+T+'"')};
  var bande=await psCvImg(psSvgUri(taille(psTcCadreSVG(r)))), gv=psTcGravSVG(r), grav=gv?await psCvImg(psSvgUri(taille(gv))):null;
  var S=T/4, Mi=T/2, L=W-2*cs, Hh=H-2*cs;
  if(bande){
    x.drawImage(bande,0,0,S,S,0,0,cs,cs);x.drawImage(bande,T-S,0,S,S,W-cs,0,cs,cs);x.drawImage(bande,0,T-S,S,S,0,H-cs,cs,cs);x.drawImage(bande,T-S,T-S,S,S,W-cs,H-cs,cs,cs);
    x.drawImage(bande,S,0,Mi,S,cs,0,L,cs);x.drawImage(bande,S,T-S,Mi,S,cs,H-cs,L,cs);
    x.drawImage(bande,0,S,S,Mi,0,cs,cs,Hh);x.drawImage(bande,T-S,S,S,Mi,W-cs,cs,cs,Hh)}
  if(grav){var n=Math.max(1,Math.round(L/(2*cs))), tw=L/n, m=Math.max(1,Math.round(Hh/(2*cs))), th=Hh/m, i;
    for(i=0;i<n;i++){x.drawImage(grav,S,0,Mi,S,cs+i*tw,0,tw,cs);x.drawImage(grav,S,T-S,Mi,S,cs+i*tw,H-cs,tw,cs)}
    for(i=0;i<m;i++){x.drawImage(grav,0,S,S,Mi,0,cs+i*th,cs,th);x.drawImage(grav,T-S,S,S,Mi,W-cs,cs+i*th,cs,th)}}
}
async function psCarteImage(uid){
  uid=uid||(typeof sfMoi==='function'?sfMoi():'');
  if(typeof vcPolices==='function')try{await vcPolices()}catch(e){}
  try{if(document.fonts&&document.fonts.load)await Promise.race([document.fonts.load('600 30px Cinzel'),new Promise(function(r){setTimeout(r,1500)})])}catch(e){}
  psCosDefs();
  var p=psDe(uid)||{n:0,eq:{}}, eq=p.eq||{}, nom=(sf.noms&&sf.noms[uid])||'Trader', C=p.moi&&typeof psCalc==='function'?psCalc():null;
  var N=C?C.N:(p.n?psNiveau(p.g||psSeuil(p.n)):null), L=p.n?psLigue(p.n):null, S=psSaison(), rg=psCarteRang(eq);
  var ban=eq.b&&PS_OBJ[eq.b]?eq.b:'b-nuit', BA=PS_BAN[ban]||{}, M=eq.m&&PS_AMB[eq.m];
  var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d'), g;
  /* l'écrin (vague 4) : la carte, aux coins arrondis comme dans la page, posée sur ce qui l'entoure — la nappe et la matière de
     l'ambiance portée, sinon le noir ; dessinée ensuite à la taille de l'image, réduite d'un rien et centrée */
  var MG=40, ech=(W-2*MG)/W, oy=(H-H*ech)/2, RC=80;
  x.fillStyle='#000';x.fillRect(0,0,W,H);
  if(M)await psCvAmbiance(x,eq.m,0,0,W,H,'nappe');
  x.save();x.translate(MG,oy);x.scale(ech,ech);psCvRR(x,0,0,W,H,RC);x.clip();
  x.fillStyle='#080706';x.fillRect(0,0,W,H);
  // l'œuvre de la bannière en haut (couverte, cadrée sur son point), sinon son décor gravé, sinon son dégradé d'avant
  var AH=Math.round(W*9/16), oe=psCosOeuvre(ban), art=oe?await psCvImg(psCosUrl(oe[0])):(BA.deco?await psCvSvg(psBanDecoSVG(BA.deco),1200,675):null);
  if(art){var sc=Math.max(W/art.width,AH/art.height), dw=art.width*sc, dh=art.height*sc, fx=(BA.fx!=null?BA.fx:50)/100, fy=(BA.fy!=null?BA.fy:50)/100;
    x.drawImage(art,Math.min(0,Math.max(W-dw,W/2-dw*fx)),Math.min(0,Math.max(AH-dh,AH/2-dh*fy)),dw,dh)}
  else{var B=PS_BAN_CV[ban]||PS_BAN_CV['b-nuit'];g=x.createLinearGradient(0,0,W*.4,AH);g.addColorStop(0,B.f[0]);g.addColorStop(1,B.f[1]);x.fillStyle=g;x.fillRect(0,0,W,AH)}
  g=x.createLinearGradient(0,0,0,AH);[[0,.82],[.09,.5],[.21,0],[.42,0],[.6,.55],[.76,.9],[1,1]].forEach(function(z){g.addColorStop(z[0],'rgba(8,7,6,'+z[1]+')')});
  x.fillStyle=g;x.fillRect(0,0,W,AH+1);
  // l'ambiance dans la carte : sa lueur et sa matière, en « écran » (comme .ps-tc2.ps-amb::after) ; son accent sur la barre d'alpha, plus bas
  if(M)await psCvAmbiance(x,eq.m,0,0,W,H,'carte');
  // la typographie du pseudo (chargée avant de dessiner)
  var F=eq.p&&PS_POL[eq.p]&&PS_POL[eq.p].fam?PS_POL[eq.p]:null;
  if(F)try{await psPoliceCharger(eq.p)}catch(e){}
  // le cadre de la carte (sa tranche = le rayon des coins), le cabochon, la palmette
  var CS=RC;await psCvCadre(x,rg,W,H,CS);
  var gi=await psCvSvg(psTcGemSVG(rg,true),96,42);if(gi)x.drawImage(gi,W/2-48,H-42,96,42);
  if(rg===6){var pi=await psCvSvg(psTcPalSVG(true),96,42);if(pi)x.drawImage(pi,W/2-48,0,96,42)}
  // la saison, la marque
  var seal=document.querySelector('#jd-seal image'), bull=await psCvImg(seal?seal.getAttribute('href'):'');
  x.textBaseline='alphabetic';x.fillStyle='rgba(255,243,212,.82)';x.font='600 26px Cinzel, Georgia, serif';
  x.save();x.shadowColor='rgba(0,0,0,.85)';x.shadowBlur=10;if(x.letterSpacing!==undefined)x.letterSpacing='5px';x.fillText('SAISON '+(S.n||1),88,118);
  x.textAlign='right';x.fillText('MINOTOR',W-88,118);var mw=x.measureText('MINOTOR').width;x.restore();if(x.letterSpacing!==undefined)x.letterSpacing='0px';
  if(bull)x.drawImage(bull,W-88-mw-56,82,46,46);
  x.textAlign='left';
  // la photo dans son anneau de métal : l'anneau (le cadre porté) puis la photo par-dessus, comme dans la page
  var cx=W/2, cy=488, T=160, R=Math.round(T*.815);
  if(eq.c&&PS_CAD[eq.c]){var ri=await psCvSvg(psCadSVG(eq.c),2*T,2*T);if(ri)x.drawImage(ri,cx-T,cy-T,2*T,2*T)}
  else{x.fillStyle='rgba(255,243,212,.16)';x.beginPath();x.arc(cx,cy,R+5,0,Math.PI*2);x.fill()}
  var A=eq.a&&PS_AV[eq.a];
  var src=!A&&typeof sf!=='undefined'&&sf.av&&sf.av[uid], img=src?await psCvImg(src):null, aart=A&&A.art?await psCvImg(psCosUrl(A.art)):null;
  x.save();x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.clip();
  if(aart)x.drawImage(aart,cx-R,cy-R,2*R,2*R);
  else if(A)psCvAvatar(x,A,cx,cy,R,bull);
  else if(img)x.drawImage(img,cx-R,cy-R,2*R,2*R);
  else{var h=typeof sfHue==='function'?sfHue(uid):40;var gg=x.createLinearGradient(cx-R,cy-R,cx+R,cy+R);gg.addColorStop(0,'hsl('+h+',70%,55%)');gg.addColorStop(1,'hsl('+(h+40)+',60%,22%)');x.fillStyle=gg;x.fillRect(cx-R,cy-R,2*R,2*R);
    x.fillStyle='#fff';x.font='700 120px -apple-system, Inter, sans-serif';x.textAlign='center';x.fillText((typeof sfIni==='function'?sfIni(nom):nom.slice(0,2)).toUpperCase(),cx,cy+42);x.textAlign='left'}
  x.restore();
  if(L)psCvEmbleme(x,cx+T*.76,cy+T*.74,50,L,p.n);
  // le pseudo, le titre, la ligue
  var y=cy+T+84;
  x.textAlign='center';x.fillStyle='#FFFFFF';x.font=F?(F.i?'italic ':'')+F.w+' '+Math.round(74*F.k)+'px "'+F.fam+'", -apple-system, Inter, sans-serif':'800 74px -apple-system, Inter, sans-serif';
  var t=nom;while(x.measureText(t).width>W-200&&t.length>3)t=t.slice(0,-1);x.fillText(t,cx,y);
  var tq=eq.t&&PS_OBJ[eq.t];
  if(tq){y+=48;x.font='600 32px -apple-system, Inter, sans-serif';x.fillStyle='rgba(235,235,245,.82)';var tw2=x.measureText(tq.nom).width;x.fillText(tq.nom,cx+10,y);
    x.fillStyle=PS_RARE[tq.r].c;x.beginPath();x.arc(cx-tw2/2-12,y-11,7,0,Math.PI*2);x.fill()}
  y+=42;x.font='600 25px -apple-system, Inter, sans-serif';x.fillStyle='rgba(235,235,245,.66)';
  x.fillText(L?'Ligue '+L.nom+' · Niveau '+p.n:'Pas encore dans la saison',cx,y);
  // l'alpha vers le niveau suivant
  if(N){y+=34;var bx=150,bw=W-300;x.fillStyle='rgba(255,255,255,.1)';psCvRR(x,bx,y,bw,12,6);x.fill();x.fillStyle=M?'rgb('+M.a+')':'#F2F2F7';psCvRR(x,bx,y,Math.max(12,bw*N.p),12,6);x.fill();
    y+=44;x.font='600 23px -apple-system, Inter, sans-serif';x.fillStyle='rgba(235,235,245,.66)';x.fillText(psNb(N.g)+' alpha · '+(N.max?'niveau maximal':'niveau '+(N.n+1)+' dans '+psNb(N.reste)),cx,y)}
  // les chiffres (jamais un montant) sous un filet
  var V=psChiffresVal(uid,p,(((typeof soc!=='undefined'&&soc.public)||[]).find(function(u){return u&&u.uid===uid})||{}).stats), K=psChiffresCles(eq);
  if(K.length){y+=32;x.fillStyle=M?'rgba('+M.a+',.24)':'rgba(255,243,212,.16)';x.fillRect(120,y,W-240,2);
    var cw=(W-240)/K.length;K.forEach(function(k,i){var X=120+cw*i+cw/2;x.fillStyle='#fff';x.font='750 50px -apple-system, Inter, sans-serif';x.fillText(psNb(V[k]||0),X,y+64);
      x.fillStyle='rgba(235,235,245,.6)';x.font='500 21px -apple-system, Inter, sans-serif';x.fillText(PS_CHIFFRES[k],X,y+94)});y+=94}
  // les insignes : la médaille frappée, son titre
  var ins=Array.isArray(eq.in)?eq.in.filter(function(z){return typeof psInsOk!=='function'||psInsOk(z)}).slice(0,3):[];
  if(ins.length){y+=28;var iw=(W-240)/ins.length;
    for(var q=0;q<ins.length;q++){var I=psInsInfo(ins[q]);if(!I)continue;var met=psInsMetal(I), X0=120+iw*q+iw/2, mi=await psCvSvg(psInsMedSVG(met),64,64);
      if(mi)x.drawImage(mi,X0-32,y,64,64);
      var nm=typeof PS_SF!=='undefined'&&PS_SF[I.ic]||I.ic, dd=typeof JD_SF!=='undefined'&&JD_SF[nm];
      if(dd&&typeof Path2D==='function'){x.save();x.translate(X0-15,y+17);x.scale(30/56,30/56);x.fillStyle=PS_METAL[met][met==='adamant'?3:1][1];x.fill(new Path2D(dd));x.restore()}
      x.fillStyle='#fff';x.font='650 21px -apple-system, Inter, sans-serif';var it=I.titre;while(x.measureText(it).width>iw-20&&it.length>3)it=it.slice(0,-1);x.fillText(it,X0,y+92);
      x.fillStyle='rgba(235,235,245,.58)';x.font='500 19px -apple-system, Inter, sans-serif';x.fillText(I.per,X0,y+118)}
    y+=118}
  // la citation, l'adresse
  var qq=eq.q&&PS_OBJ[eq.q];
  if(qq&&y<H-140){x.font='italic 500 38px "Cormorant Garamond", Georgia, serif';x.fillStyle='rgba(255,243,212,.88)';var qt='« '+qq.nom+' »';while(x.measureText(qt).width>W-220&&qt.length>8)qt=qt.slice(0,-3)+'… »';x.fillText(qt,cx,Math.min(H-128,Math.max(y+62,H-190)))}
  x.font='600 21px -apple-system, Inter, sans-serif';x.fillStyle='rgba(255,243,212,.5)';x.fillText('minotortrading.com',cx,H-82);
  x.textAlign='left';x.restore();
  return cv;
}
// Un avatar dans l'image (le cercle est déjà découpé) : la médaille guillochée — l'onyx, le guillochis d'or, le grènetis, le symbole en
// or (ou le taureau de Minotor, le Cyber-Minotaure sur sa grille d'or).
function psCvAvatar(x,A,cx,cy,R,bull){
  var g=x.createRadialGradient(cx-R*.16,cy-R*.28,R*.05,cx,cy,R*1.05);g.addColorStop(0,'#2a2014');g.addColorStop(.6,'#110d08');g.addColorStop(1,'#050403');
  x.fillStyle=g;x.fillRect(cx-R,cy-R,2*R,2*R);
  var or=x.createLinearGradient(cx-R,cy-R,cx+R,cy+R);PS_METAL.or2.forEach(function(z){or.addColorStop(z[0],z[1])});
  x.save();x.strokeStyle=or;x.globalAlpha=A.grille?.2:.32;x.lineWidth=R*.0065;
  for(var i=0;i<30;i++){x.beginPath();x.ellipse(cx,cy,R*.8,R*.3,i*Math.PI/30,0,Math.PI*2);x.stroke()}
  x.globalAlpha=A.grille?.5:.75;x.fillStyle=or;for(var j=0;j<56;j++){var t=j/56*Math.PI*2;x.beginPath();x.arc(cx+R*.912*Math.cos(t),cy+R*.912*Math.sin(t),R*.021,0,Math.PI*2);x.fill()}
  if(A.grille){x.globalAlpha=.5;x.lineWidth=R*.01;for(var k=-4;k<=4;k++){x.beginPath();x.moveTo(cx+k*R/5,cy-R);x.lineTo(cx+k*R/5,cy+R);x.moveTo(cx-R,cy+k*R/5);x.lineTo(cx+R,cy+k*R/5);x.stroke()}}
  x.restore();
  if(A.g==='sceau'){if(bull){var s=R*1.2;x.drawImage(bull,cx-s/2,cy-s/2,s,s)}return}
  var d=A.d||(typeof JD_SF!=='undefined'&&JD_SF[A.g]);if(!d||typeof Path2D!=='function')return;
  var tt=R*1.12, fr=A.fr||'nonzero';x.save();x.translate(cx-tt/2,cy-tt/2);x.scale(tt/56,tt/56);var P=new Path2D(d);
  x.save();x.translate(.9,.9);x.fillStyle='rgba(0,0,0,.7)';x.fill(P,fr);x.restore();
  var go=x.createLinearGradient(0,0,56,56);PS_METAL.or2.forEach(function(z){go.addColorStop(z[0],z[1])});x.fillStyle=go;x.fill(P,fr);
  if(A.dk){x.fillStyle='#0b0805';x.fill(new Path2D(A.dk))}
  if(A.dl){x.strokeStyle='#0b0805';x.lineWidth=1.4;x.lineCap='round';x.stroke(new Path2D(A.dl))}
  x.restore();
}
function psCvRR(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function psCvEmbleme(x,cx,cy,r,L,n){
  x.save();x.beginPath();for(var i=0;i<6;i++){var a=Math.PI/6+i*Math.PI/3;x[i?'lineTo':'moveTo'](cx+r*Math.cos(a),cy+r*Math.sin(a))}x.closePath();
  var g=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,'#FFFFFF');g.addColorStop(.35,L.c);g.addColorStop(1,'#1C1C1E');x.fillStyle=g;x.fill();
  x.lineWidth=5;x.strokeStyle='#000';x.stroke();
  x.fillStyle='#0b0b0d';x.font='800 '+(n>=100?36:44)+'px -apple-system, Inter, sans-serif';x.textAlign='center';x.fillText(String(n),cx,cy+15);x.restore();
}
function psCvMotif(x,m,W,H,bull){
  if(!m)return;x.save();
  if(m==='labyrinthe'||m==='meandre'){x.strokeStyle='rgba(231,194,90,.22)';x.lineWidth=3;var s=m==='meandre'?60:96;
    for(var yy=0;yy<H;yy+=s)for(var xx=0;xx<W;xx+=s){x.beginPath();if(m==='meandre'){x.moveTo(xx,yy+s-8);x.lineTo(xx+s-8,yy+s-8);x.lineTo(xx+s-8,yy+8);x.lineTo(xx+12,yy+8);x.lineTo(xx+12,yy+s-24);x.lineTo(xx+s-24,yy+s-24);x.lineTo(xx+s-24,yy+24)}
      else{x.strokeRect(xx+8,yy+8,s-16,s-16);x.strokeRect(xx+24,yy+24,s-48,s-48);x.moveTo(xx+s/2,yy+8);x.lineTo(xx+s/2,yy+24)}x.stroke()}}
  else if(m==='bougies'){for(var i=0;i<26;i++){var bx=i*44+10, h=60+((i*37)%90), by=150+((i*53)%300);x.fillStyle='rgba(142,142,147,.22)';x.fillRect(bx,by,16,h);x.fillRect(bx+7,by-24,2,h+48)}}
  else if(m==='vagues'){x.strokeStyle='rgba(143,208,255,.14)';x.lineWidth=2;for(var r=40;r<W*1.4;r+=26){x.beginPath();x.arc(W/2,H*1.15,r,Math.PI,2*Math.PI);x.stroke()}}
  else if(m==='veines'){x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;for(var k=0;k<7;k++){x.beginPath();x.moveTo(-50,k*200);x.bezierCurveTo(300,k*200+120,700,k*200-140,W+50,k*200+60);x.stroke()}}
  else if(m==='nuages'){for(var c=0;c<9;c++){var gx=x.createRadialGradient((c*173)%W,(c*251)%H*.6,10,(c*173)%W,(c*251)%H*.6,220);gx.addColorStop(0,'rgba(255,255,255,.14)');gx.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gx;x.fillRect(0,0,W,H)}}
  else if(m==='taureau'&&bull){x.globalAlpha=.16;x.drawImage(bull,W*.18,H*.06,W*.64,W*.64)}
  x.restore();
}
async function psCarteTelecharger(uid){
  var cv=await psCarteImage(uid);
  cv.toBlob(function(b){if(!b)return;var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='Minotor-carte-de-trader.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)},'image/png');
}
async function psCartePartager(uid){
  var cv=await psCarteImage(uid);
  cv.toBlob(async function(b){
    if(!b)return;var f=new File([b],'Minotor-carte-de-trader.png',{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Ma carte de trader',text:'Ma carte de trader Minotor · minotortrading.com'});return}}catch(e){if(e&&e.name==='AbortError')return}
    psCarteTelecharger(uid);
  },'image/png');
}

// « Modifier le profil » : la photo qu'on change, pas l'avatar du Pass ; une ligne dit que l'avatar la remplace dans la Communauté.
function psEditPhoto(){
  var moi=typeof sfMoi==='function'?sfMoi():'', a=psAvDe(moi), el=document.querySelector('#sf-prof .cm-e-photo .cm-ro');
  if(!el||!a)return;
  el.innerHTML=psCadrer(psAvNu(moi,psPseudoMoi(),''),moi);
  var t=document.querySelector('#sf-prof .cm-e-photo span');
  if(t&&!t.querySelector('.ps-e-av'))t.insertAdjacentHTML('beforeend','<em class="ps-e-av">Dans la Communauté, ton avatar du Minotor Pass ('+esc(psObjet(a).nom)+') la remplace : tu le changes dans « Ma carte ».</em>');
}
/* ═══ LES CROCHETS : l'avatar et le cadre sur chaque photo, le sceau après chaque pseudo, l'habillage des certificats ═══ */
(function(){
  // La feuille des cadres, des bannières et des médailles : une fois tout le script lu (le registre des œuvres, PSA_R, vient après).
  setTimeout(function(){try{psCosStyle()}catch(e){}},0);
  // L'avatar du Pass remplace la photo (puis le cadre se pose dessus), partout où cmAv et sfAvatar la dessinent.
  if(typeof cmAv==='function'){var bA=cmAv;PS.cmAv0=bA;cmAv=function(uid){var h=bA.apply(this,arguments);try{return psHabiller(h,uid)}catch(e){return h}}}
  if(typeof sfAvatar==='function'){var bS=sfAvatar;sfAvatar=function(uid){var h=bS.apply(this,arguments);try{return psHabiller(h,uid)}catch(e){return h}}}
  // « Modifier le profil » montre ta vraie photo (celle que tu changes), et dit que ton avatar la remplace dans la Communauté.
  if(typeof spEditer==='function'){var bE=spEditer;spEditer=function(){var r=bE.apply(this,arguments);try{psEditPhoto()}catch(e){}return r}}
  // Le pseudo d'une publication, d'un commentaire : le sceau du niveau juste après.
  if(typeof cmNomLien==='function'){var bN=cmNomLien;cmNomLien=function(uid){var h=bN.apply(this,arguments);try{return h+psSceauDe(uid,'mini')}catch(e){return h}}}
  // L'habillage des certificats que le trader dessine (pas le record : il reste en or). L'aperçu du trésor passe le sien dans
  // C.psK (le vrai certificat dessiné avec cet habillage, même sans le posséder) : un certificat dessiné ailleurs au même moment
  // garde celui que le trader porte.
  if(typeof vcTon==='function'){var bT=vcTon;vcTon=function(C){
    var P=bT.apply(this,arguments);
    try{
      if(!C||C.record||typeof psEtat!=='function'||!psPeut())return P;
      var ap=C.psK&&PS_OBJ[C.psK]&&PS_OBJ[C.psK].t==='cert'?C.psK:'';
      var k=ap||(psEtat().eq||{}).k, S=k&&k!=='k-labyrinthe'&&(ap||psEtat().inv[k])?PS_SKIN[k]:null;if(!S)return P;
      var a=function(o){return 'rgba('+S.l+','+o+')'};
      return Object.assign({},P,{fond:S.fond,l1:[a(.2),a(.05),a(0)],l2:[a(.07),a(0)],tuile:a(.45),mur:function(){return S.c},lueurMur:a(.85),verre:S.verre,bord:a(.15),
        story:a(.16),skin:k});
    }catch(e){return P}
  }}
})();
