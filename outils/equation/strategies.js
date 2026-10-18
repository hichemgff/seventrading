/* ══════════════════════════════════════════════════════════════════
   L'ÉQUATION DU RISQUE — LES STRATÉGIES (outils/equation/strategies.js, injecté juste après equation.js)
   Demande de l'utilisateur (16 octobre 2026) : « que l'équation du risque puisse permettre à tout le monde de rentrer sa
   propre stratégie — et cela changerait les paramètres de l'équation selon la stratégie adoptée —, des stratégies de
   trading déjà existantes, et la possibilité de créer une stratégie manuellement ».
   Une stratégie dit à l'équation :
   - ce qu'elle regarde : chaque lecture du marché (amplitude, retracement, volatilité, tendance au carnet, où on se situe,
     contexte macro) est notée, une simple indication, ou ignorée ; ton jour, tes heures et ta taille restent notés ; ta
     forme passe toujours avant le feu ;
   - ce qui est pour toi : l'ordre de ses trois lectures, de la pire à la meilleure (ord : des indices dans l'ordre de
     l'équation d'origine, EQ_ST_LECT) — un retracement net est pour un contrarien, contre une cassure ;
   - ses règles d'entrée (« À chaque entrée » : non négociables, hors de la note ; elles peuvent rejoindre la Discipline) ;
   - si elle entre par séquences (l'arbre T1 → T4 : la branche à attendre, un conseil compte par compte) ;
   - ses réglages conseillés : les heures, les annonces, l'amplitude de base (× celle du marché).
   La bibliothèque (EQ_STRATS) : la stratégie d'origine et neuf stratégies connues ; les tiennes (data.eqStrategies) : créées
   à la main, de zéro ou en partant de l'une d'elles. La stratégie choisie : data.eqProfil.strat (« minotor » par défaut).
   Chaque fiche du jour garde sa stratégie (f.st : son nom, ses notés, ses indications, son ordre, ses règles) : un jour passé
   se relit avec la sienne ; une fiche d'avant (sans st) est celle de la stratégie d'origine. Les globales des familles
   (EQ_FAM[].ids, EQ_ORDRE, EQ_FAM_DE, EQ_LOCK, EQ_INDIC, EQ_CONSEIL, EQ_LOCK_TXT, EQ_META) suivent la fiche affichée
   (eqStAppliquer). Jamais un conseil d'achat ou de vente : une stratégie décrit une méthode, l'équation lit le marché.
   ══════════════════════════════════════════════════════════════════ */

// Les lectures que règle une stratégie, dans l'ordre de l'équation d'origine (index = niveau d'origine : 0 contre, 2 pour).
var EQ_ST_PARAMS=['amplitude','retracement','volatilite','carnet','position','macro'];
var EQ_ST_ORDRE=['amplitude','retracement','jour','heure','volatilite','carnet','clipsize','position','macro'];
var EQ_ST_LECT={
  amplitude:['Insuffisante','Limite','Franche'],
  retracement:['Aucun','Partiel','Net'],
  volatilite:['Extrême','Modérée','Idéale'],
  carnet:['À sens unique','Tendance nette','Équilibré'],
  position:['Milieu de range','Zone correcte','Extrême de zone'],
  macro:['News majeure','Calme relatif','Dégagé']
};
var EQ_ST_LECT_DIT={
  amplitude:['peu de grands mouvements','quelques-uns','des mouvements francs, souvent'],
  retracement:['les mouvements ne reviennent pas','ils reviennent en partie','ils reviennent nettement'],
  volatilite:['la peur flambe','le marché s’endort','ni l’un ni l’autre'],
  carnet:['deux jours forts dans le même sens','une direction, sans excès','pas de direction nette'],
  position:['au milieu du range d’hier','ni au milieu, ni sur un niveau','près d’un niveau majeur'],
  macro:['une annonce forte aujourd’hui','des marchés qui pèsent','rien à l’horizon']
};
var EQ_ST_NOMS={amplitude:'Amplitude',retracement:'Retracement',volatilite:'Volatilité',carnet:'Tendance au carnet',position:'Où on se situe',macro:'Contexte macro'};
var EQ_ST_ROLES={note:'Notée',indic:'Indication',off:'Ignorée'};
var EQ_ST_NIV=['contre toi','à surveiller','pour toi'];
// Les familles de stratégies (un symbole et un nom ; jamais une couleur : les familles de l'équation gardent les leurs).
var EQ_ST_STYLES={
  contrarien:{nom:'Contrarien',i:'retour'},cassure:{nom:'Cassure',i:'cassure'},tendance:{nom:'Tendance',i:'hausse'},
  moyenne:{nom:'Retour à la moyenne',i:'moyenne'},range:{nom:'Range',i:'range'},liquidite:{nom:'Liquidité',i:'cible'},
  scalping:{nom:'Scalping',i:'eclair'},annonces:{nom:'Annonces',i:'cloche'},perso:{nom:'À toi',i:'crayon'}
};
// Quelques symboles de plus pour l'équation (au trait, sur la grille de 24).
EQ_ICO.cassure='<rect x="3.5" y="10" width="11" height="9.5" rx="2"/><path d="M10.5 13.5L19.5 4.5M14.5 4.5h5v5"/>';
EQ_ICO.range='<path d="M3.5 6h17M3.5 18h17"/><path d="M5.5 15.5l3-7 3.5 7 3.5-7 3 7"/>';
EQ_ICO.moyenne='<path d="M3.5 12h17" stroke-dasharray="2.2 2.6"/><path d="M3.5 6.5c3.2 0 4.2 11 8.5 11s5.3-11 8.5-11"/>';
EQ_ICO.livre='<path d="M4.5 5.5c2.6-1 5.2-1 7.5.6 2.3-1.6 4.9-1.6 7.5-.6v13c-2.6-1-5.2-1-7.5.6-2.3-1.6-4.9-1.6-7.5-.6z"/><path d="M12 6.1v13"/>';
EQ_ICO.monter='<path d="M12 19V5M6 11l6-6 6 6"/>';EQ_ICO.descendre='<path d="M12 5v14M6 13l6 6 6-6"/>';
EQ_ICO.corbeille='<path d="M5 7h14M10 7V5h4v2M6.5 7l1 12.5h9l1-12.5"/>';

/* ══════════ La bibliothèque ══════════
   p : {lecture: {r: 'note' | 'indic' | 'off', o: [pire, moyenne, meilleure] (indices de EQ_ST_LECT)}} ; sans p, la lecture
   est notée dans l'ordre d'origine (la tendance au carnet : une indication). entree : les règles (null : dynamique et
   matelas, celles de l'équation d'origine). conseil : {heures, annonces, amp (× l'amplitude conseillée du marché)}.
   Des faits vérifiables seulement (l'origine), et une méthode décrite, jamais un conseil d'achat ou de vente. */
var EQ_STRATS=[
  {id:'minotor',nom:'Contrarien Minotor',court:'Contrarien',style:'contrarien',origine:'La stratégie d’origine de l’équation',
    dit:'Tu entres à contre-courant, après une ou plusieurs séquences amplitude → dynamique → matelas : plus tard l’entrée, plus elle est sûre.',
    etapes:['Le marché fait un mouvement d’au moins ton seuil d’amplitude.','Le mouvement est rapide : la dynamique est là.','Le vendeur corrige et forme le matelas.','Tu entres en contrarien à la branche de ton arbre (T1 à T4).'],
    aime:'Un marché qui va et vient : des retours nets, une volatilité normale, le prix près d’un niveau.',
    evite:'Une tendance à sens unique, qui déborde le contrarien.',
    p:{carnet:{r:'indic'}},arbre:true,entree:null,
    conseil:{heures:{sessions:['ouverture'],perso:[]},annonces:'reduis',amp:1}},
  {id:'orb',nom:'Opening Range Breakout',court:'ORB',style:'cassure',origine:'Toby Crabel, 1990',
    dit:'Tu laisses le marché poser son range d’ouverture (ses 15 ou 30 premières minutes), puis tu suis sa cassure.',
    etapes:['À l’ouverture de New York, tu attends 15 ou 30 minutes sans rien faire.','Le plus haut et le plus bas de ces minutes forment le range d’ouverture.','Une bougie clôture hors du range : l’entrée se prend dans le sens de la cassure.','Le stop se place de l’autre côté du range (ou en son milieu).'],
    aime:'Des journées qui partent fort et ne reviennent pas : une tendance nette, des mouvements qui s’étendent.',
    evite:'Les journées en rotation, où chaque cassure revient dans le range.',
    p:{retracement:{r:'note',o:[2,1,0]},volatilite:{r:'note',o:[1,0,2]},carnet:{r:'note',o:[2,0,1]},position:{r:'indic'}},
    entree:[{id:'e-orb1',nom:'Range posé',regle:'Pas de range d’ouverture, pas d’entrée.',dit:'Les 15 ou 30 premières minutes sont passées : le plus haut et le plus bas sont fixés.',dsc:'Range d’ouverture posé avant d’entrer'},
      {id:'e-orb2',nom:'Clôture hors du range',regle:'Pas de clôture dehors, pas d’entrée.',dit:'Une bougie clôture hors du range ; une mèche seule ne suffit pas.',dsc:'Cassure clôturée hors du range d’ouverture'},
      {id:'e-orb3',nom:'Stop de l’autre côté',regle:'Pas de stop posé, pas d’entrée.',dit:'Le stop est posé avant d’entrer : de l’autre côté du range, ou en son milieu.',dsc:'Stop posé de l’autre côté du range'}],
    conseil:{heures:{sessions:['ouverture'],perso:[]},annonces:'coupe',amp:1}},
  {id:'vwap',nom:'Retour à la VWAP',court:'VWAP',style:'moyenne',origine:'Le prix moyen pondéré par les volumes, repère des desks',
    dit:'Quand le prix s’éloigne trop de la VWAP (sa bande à deux écarts-types), tu joues son retour vers elle.',
    etapes:['La VWAP du jour et ses bandes sont sur ton graphique.','Le prix s’étire jusqu’à la bande extérieure.','Le mouvement s’essouffle : mèches, ralentissement, volume qui retombe.','L’objectif est la VWAP ; le stop, au-delà de l’extrême.'],
    aime:'Un marché équilibré, qui revient sur ses pas : des retours nets, une volatilité normale.',
    evite:'Les jours à sens unique, où le prix longe la bande sans revenir.',
    p:{carnet:{r:'note',o:[0,1,2]}},
    entree:[{id:'e-vw1',nom:'Prix étiré',regle:'Pas d’étirement, pas d’entrée.',dit:'Le prix touche la bande extérieure de la VWAP (deux écarts-types).',dsc:'Prix étiré jusqu’à la bande de la VWAP'},
      {id:'e-vw2',nom:'Essoufflement',regle:'Pas d’essoufflement, pas d’entrée.',dit:'Le mouvement ralentit : mèches, bougies plus petites, volume qui baisse.',dsc:'Essoufflement visible avant d’entrer'},
      {id:'e-vw3',nom:'Place jusqu’à la VWAP',regle:'Pas de place, pas d’entrée.',dit:'Assez de distance jusqu’à la VWAP pour couvrir au moins deux fois ton risque.',dsc:'VWAP à au moins deux fois le risque'}],
    conseil:{heures:{sessions:['seance'],perso:[]},annonces:'coupe',amp:1}},
  {id:'pullback',nom:'Pullback dans la tendance',court:'Pullback',style:'tendance',origine:'Le suivi de tendance classique',
    dit:'Le marché est en tendance : tu attends un repli sur une zone (moyenne mobile, VWAP, ancien niveau) pour entrer dans son sens.',
    etapes:['La tendance est claire : des plus hauts et des plus bas qui montent (ou qui descendent).','Le prix se replie sur une zone : moyenne mobile, VWAP ou ancien niveau.','Le repli s’arrête et le marché repart dans le sens de la tendance.','Le stop se place au-delà de l’extrême du repli.'],
    aime:'Une tendance nette, avec des replis partiels, et une volatilité normale.',
    evite:'Un marché sans direction, où les replis deviennent des retournements.',
    p:{retracement:{r:'note',o:[2,0,1]},volatilite:{r:'note',o:[1,0,2]},carnet:{r:'note',o:[2,0,1]},position:{r:'note',o:[2,0,1]}},
    entree:[{id:'e-pb1',nom:'Tendance confirmée',regle:'Pas de tendance, pas d’entrée.',dit:'Au moins deux plus hauts et deux plus bas dans le même sens.',dsc:'Tendance confirmée avant d’entrer'},
      {id:'e-pb2',nom:'Repli sur une zone',regle:'Pas de zone, pas d’entrée.',dit:'Le prix revient sur une moyenne mobile, la VWAP ou un ancien niveau.',dsc:'Entrée sur une zone de repli'},
      {id:'e-pb3',nom:'Reprise',regle:'Pas de reprise, pas d’entrée.',dit:'Une bougie repart dans le sens de la tendance : le repli est fini.',dsc:'Reprise confirmée dans le sens de la tendance'}],
    conseil:{heures:{sessions:['seance'],perso:[]},annonces:'reduis',amp:1}},
  {id:'silver',nom:'ICT Silver Bullet',court:'Silver Bullet',style:'liquidite',origine:'Les concepts d’ICT (Michael J. Huddleston)',
    dit:'Dans une fenêtre d’une heure (10:00 → 11:00 à New York), tu attends qu’un plus haut ou un plus bas soit balayé, puis tu entres sur le déséquilibre (FVG) laissé par le départ du prix.',
    etapes:['Entre 10:00 et 11:00 à New York.','Un plus haut ou un plus bas évident est balayé : la liquidité est prise.','Le prix repart vite et laisse un FVG (fair value gap) : un trou entre trois bougies.','L’entrée se prend au retour dans le FVG ; l’objectif, la liquidité d’en face.'],
    aime:'Une volatilité normale et des niveaux évidents : plus haut et plus bas de la veille, de la nuit.',
    evite:'Un marché endormi dans la fenêtre, ou une annonce qui tombe dedans.',
    p:{retracement:{r:'note',o:[0,2,1]},volatilite:{r:'note',o:[1,0,2]},carnet:{r:'indic'}},
    entree:[{id:'e-sb1',nom:'Liquidité prise',regle:'Pas de balayage, pas d’entrée.',dit:'Un plus haut ou un plus bas évident (veille, nuit, session) est dépassé puis rejeté.',dsc:'Liquidité prise avant d’entrer'},
      {id:'e-sb2',nom:'Déplacement et FVG',regle:'Pas de FVG, pas d’entrée.',dit:'Le prix repart avec force et laisse un trou entre trois bougies.',dsc:'Déplacement avec un FVG avant d’entrer'},
      {id:'e-sb3',nom:'Dans la fenêtre',regle:'Hors de la fenêtre, pas d’entrée.',dit:'L’entrée se prend entre 10:00 et 11:00 à New York.',dsc:'Entrée dans la fenêtre 10:00 → 11:00 de New York'}],
    conseil:{heures:{sessions:['ny|10:00|11:00'],perso:[]},annonces:'coupe',amp:.75}},
  {id:'asie',nom:'Cassure du range asiatique',court:'Range asiatique',style:'cassure',origine:'La cassure de Londres, classique des devises',
    dit:'La nuit asiatique pose un range étroit ; à l’ouverture de l’Europe, tu suis sa cassure.',
    etapes:['Pendant la nuit (00:00 → 09:00 à Paris), le marché pose un range.','Le plus haut et le plus bas de la nuit sont tes niveaux.','À l’ouverture de Francfort et de Londres, une bougie clôture hors du range.','L’entrée se prend dans le sens de la cassure ; le stop, au milieu du range.'],
    aime:'Une nuit calme et un range étroit, puis une Europe qui démarre fort.',
    evite:'Une nuit déjà agitée : le range est trop large pour être cassé proprement.',
    p:{retracement:{r:'note',o:[2,1,0]},volatilite:{r:'note',o:[1,0,2]},carnet:{r:'note',o:[2,0,1]},position:{r:'indic'}},
    entree:[{id:'e-as1',nom:'Range de la nuit',regle:'Pas de range de nuit, pas d’entrée.',dit:'Le plus haut et le plus bas de la session asiatique sont posés.',dsc:'Range de la nuit posé avant d’entrer'},
      {id:'e-as2',nom:'Clôture hors du range',regle:'Pas de clôture dehors, pas d’entrée.',dit:'Une bougie clôture hors du range de la nuit, après 09:00.',dsc:'Cassure clôturée hors du range de la nuit'},
      {id:'e-as3',nom:'Range étroit',regle:'Range trop large, pas d’entrée.',dit:'Le range de la nuit reste étroit face à ta journée habituelle.',dsc:'Range de nuit étroit avant d’entrer'}],
    conseil:{heures:{sessions:['europe'],perso:[]},annonces:'reduis',amp:.75}},
  {id:'gap',nom:'Comblement du gap',court:'Gap',style:'moyenne',origine:'Un classique des indices américains',
    dit:'Le marché ouvre loin de sa clôture de la veille ; tu joues le retour du prix vers elle.',
    etapes:['À l’ouverture, le prix est loin de la clôture d’hier : c’est le gap.','Les premières minutes ne prolongent pas le gap.','L’entrée se prend vers la clôture d’hier.','L’objectif : la clôture d’hier ; le stop, au-delà de l’extrême de l’ouverture.'],
    aime:'Un marché équilibré, qui revient sur ses pas ; un gap modéré.',
    evite:'Un gap porté par une grosse nouvelle, ou une tendance à sens unique.',
    p:{carnet:{r:'note',o:[0,1,2]},position:{r:'indic'}},
    entree:[{id:'e-gp1',nom:'Gap présent',regle:'Pas de gap, pas d’entrée.',dit:'Le prix ouvre nettement loin de la clôture de la veille.',dsc:'Gap d’ouverture présent avant d’entrer'},
      {id:'e-gp2',nom:'Pas de prolongement',regle:'Le gap s’étend, pas d’entrée.',dit:'Les premières minutes ne font pas de nouvel extrême dans le sens du gap.',dsc:'Pas de prolongement du gap avant d’entrer'},
      {id:'e-gp3',nom:'Pas de grosse nouvelle',regle:'Gap de nouvelle, pas d’entrée.',dit:'Le gap ne vient pas d’une annonce ou d’un résultat qui change la donne.',dsc:'Gap sans grosse nouvelle derrière'}],
    conseil:{heures:{sessions:['ouverture'],perso:[]},annonces:'coupe',amp:1}},
  {id:'scalp',nom:'Scalping au carnet',court:'Scalping',style:'scalping',origine:'La lecture du carnet d’ordres et du footprint',
    dit:'Des entrées courtes sur ce que montre le carnet : absorption, déséquilibre, accélération. Petits objectifs, stops serrés.',
    etapes:['Tu suis le carnet (DOM) ou le footprint sur des niveaux clés.','Un gros volume est absorbé, ou un déséquilibre apparaît.','L’entrée se prend vite, avec un stop de quelques ticks.','La sortie est rapide : quelques points, sans espérer plus.'],
    aime:'Un marché liquide et actif, à l’ouverture surtout ; une volatilité normale.',
    evite:'Les marchés endormis et les moments de panique : le carnet se vide ou s’affole.',
    p:{carnet:{r:'indic'},position:{r:'indic'}},
    entree:[{id:'e-sc1',nom:'Signal au carnet',regle:'Pas de signal, pas d’entrée.',dit:'Absorption, déséquilibre ou accélération visible au carnet.',dsc:'Signal au carnet avant d’entrer'},
      {id:'e-sc2',nom:'Carnet garni',regle:'Carnet vide, pas d’entrée.',dit:'Le carnet est garni : pas de trou de prix autour de toi.',dsc:'Carnet garni avant d’entrer'},
      {id:'e-sc3',nom:'Stop serré posé',regle:'Pas de stop, pas d’entrée.',dit:'Le stop de quelques ticks est posé avant d’entrer.',dsc:'Stop serré posé avant d’entrer'}],
    conseil:{heures:{sessions:['ouverture'],perso:[]},annonces:'coupe',amp:.4}},
  {id:'range',nom:'Range : supports et résistances',court:'Range',style:'range',origine:'Le trading de range classique',
    dit:'Le marché tourne entre un support et une résistance : tu entres au bord du range, vers l’autre bord.',
    etapes:['Le range est clair : au moins deux touches en haut et deux en bas.','Le prix revient au bord du range.','Il est rejeté : mèche, bougie de retournement.','L’objectif est l’autre bord (ou le milieu) ; le stop, juste hors du range.'],
    aime:'Un marché équilibré, des retours nets, le prix au bord de sa zone.',
    evite:'Une tendance nette : le range finit par casser.',
    p:{carnet:{r:'note',o:[0,1,2]}},
    entree:[{id:'e-rg1',nom:'Range défini',regle:'Pas de range, pas d’entrée.',dit:'Au moins deux touches sur chaque bord.',dsc:'Range défini avant d’entrer'},
      {id:'e-rg2',nom:'Rejet au bord',regle:'Pas de rejet, pas d’entrée.',dit:'Une mèche ou une bougie de retournement au bord du range.',dsc:'Rejet visible au bord du range'},
      {id:'e-rg3',nom:'Stop hors du range',regle:'Pas de stop, pas d’entrée.',dit:'Le stop est posé juste de l’autre côté du bord.',dsc:'Stop posé hors du range'}],
    conseil:{heures:{sessions:['seance'],perso:[]},annonces:'coupe',amp:.75}},
  {id:'annonces',nom:'Trading des annonces',court:'Annonces',style:'annonces',origine:'La réaction aux chiffres américains : inflation, emploi, Fed',
    dit:'Tu trades la réaction du marché à un chiffre américain à fort impact, une fois la première bougie passée.',
    etapes:['Le chiffre tombe (8:30 à New York) : tu ne fais rien avant.','La première bougie après le chiffre pose sa direction et son range.','Une cassure de ce range confirme le sens.','L’entrée se prend dans ce sens ; le stop, de l’autre côté de la première bougie.'],
    aime:'Un jour d’annonce à fort impact, une volatilité normale.',
    evite:'Les jours sans chiffre, et les comptes dont la firme interdit les annonces : vérifie sa règle news.',
    p:{retracement:{r:'indic'},volatilite:{r:'note',o:[1,0,2]},carnet:{r:'indic'},position:{r:'indic'},macro:{r:'note',o:[2,1,0]}},
    entree:[{id:'e-an1',nom:'Rien avant le chiffre',regle:'Pas d’ordre avant le chiffre.',dit:'Aucun ordre en attente avant la sortie du chiffre : tu attends la première bougie.',dsc:'Aucun ordre avant le chiffre'},
      {id:'e-an2',nom:'Cassure confirmée',regle:'Pas de cassure, pas d’entrée.',dit:'Le range de la première bougie est cassé.',dsc:'Cassure de la première bougie avant d’entrer'},
      {id:'e-an3',nom:'Règle de la firme',regle:'Annonce interdite, pas d’entrée.',dit:'Ta prop firm autorise le trading des annonces sur ce compte.',dsc:'Règle news de la firme vérifiée'}],
    conseil:{heures:{sessions:['ny|08:25|09:30'],perso:[]},annonces:'trade',amp:1.25}}
];
// Les fenêtres de New York qu'une stratégie peut conseiller (« ny|HH:MM|HH:MM », ramenées chaque jour à l'heure de Paris).
var EQ_NY_NOMS={'ny|10:00|11:00':'Fenêtre Silver Bullet','ny|08:25|09:30':'Les chiffres de 8 h 30','ny|03:00|04:00':'Silver Bullet de Londres'};
// Des règles d'entrée toutes prêtes (l'écran « À chaque entrée » d'une stratégie à toi).
var EQ_ST_SUGG=[
  ['Stop posé avant d’entrer','Le stop est dans la plateforme avant que l’ordre parte.'],
  ['Objectif d’au moins deux fois le risque','La cible couvre au moins deux fois la distance du stop.'],
  ['Bougie de confirmation clôturée','Une bougie clôturée confirme le signal ; une mèche ne suffit pas.'],
  ['Dans le sens de la tendance du jour','Pas d’entrée contre la tendance de la séance.'],
  ['Pas d’entrée juste avant une annonce','Rien dans les minutes qui précèdent une annonce à fort impact.'],
  ['Taille du plan respectée','La taille de l’équation, jamais plus.']
];

/* ══════════ Le moteur ══════════ */
function eqStPermOk(o){return Array.isArray(o)&&o.length===3&&[0,1,2].every(function(i){return o.indexOf(i)>=0})}
// Le rôle d'une lecture : notée, une indication ou ignorée (l'amplitude, au plus une indication : son seuil sert partout).
function eqStRole(st,id){
  if(EQ_ST_PARAMS.indexOf(id)<0)return 'note';
  var x=st&&st.p&&st.p[id],r=x&&EQ_ST_ROLES[x.r]?x.r:(id==='carnet'?'indic':'note');
  return id==='amplitude'&&r==='off'?'indic':r;
}
function eqStOrd(st,id){var x=st&&st.p&&st.p[id];return x&&eqStPermOk(x.o)?x.o.slice():[0,1,2]}
// Ce que la stratégie fait des paramètres : notes (dans l'ordre d'origine), indications, conseils, ignorés, ordre des lectures.
function eqStRoles(st){
  var notes=[],indic=[],off=[],ord={};
  EQ_ST_ORDRE.forEach(function(id){var r=eqStRole(st,id);
    if(r==='note'){notes.push(id);var o=eqStOrd(st,id);if(o.join()!=='0,1,2')ord[id]=o}
    else if(r==='indic')indic.push(id);else off.push(id)});
  if(!st||!st.arbre)off.push('branche');
  return {notes:notes,indic:indic,off:off,ord:ord,conseil:st&&st.arbre?['branche']:[]};
}
// Les stratégies à toi (data.eqStrategies), propres.
function eqStValide(s){return !!(s&&typeof s==='object'&&typeof s.id==='string'&&/^p[\w-]{2,40}$/.test(s.id)&&String(s.nom||'').trim())}
function eqStPersos(d){d=d||getUserData()||{};return Array.isArray(d.eqStrategies)?d.eqStrategies.filter(eqStValide):[]}
// Une stratégie par son id : la bibliothèque, puis les tiennes (pendant « Ta stratégie » : le brouillon EQ.cfg.persos).
function eqStDef(id,d){
  if(!id)return null;
  var x=EQ_STRATS.find(function(s){return s.id===id});if(x)return x;
  var L=EQ.cfg&&Array.isArray(EQ.cfg.persos)?EQ.cfg.persos:eqStPersos(d);
  return L.find(function(s){return s.id===id})||null;
}
function eqStDefSauvee(id,d){return EQ_STRATS.find(function(s){return s.id===id})||eqStPersos(d).find(function(s){return s.id===id})||null}
function eqStActiveId(d){var P=typeof eqProfil==='function'?eqProfil(d):null;return P&&P.strat?P.strat:'minotor'}
function eqStActive(d){return eqStDefSauvee(eqStActiveId(d),d)||EQ_STRATS[0]}
// Les règles d'entrée d'une stratégie : celles de l'origine (dynamique, matelas), sinon les siennes.
function eqStEntree(st){
  if(!st||st.entree==null||st.id==='minotor')return ['dynamique','matelas'].map(function(id){var T=EQ_LOCK_TXT_ORIG[id];return {id:id,nom:(RISK_PARAMS.find(function(p){return p.id===id})||{}).name||id,regle:T.regle,dit:T.dit,dsc:T.dsc}});
  return (st.entree||[]).filter(function(r){return r&&r.id&&String(r.nom||'').trim()}).slice(0,6).map(function(r){
    return {id:String(r.id),nom:String(r.nom).trim().slice(0,60),regle:String(r.regle||'Sans elle, pas d’entrée.').slice(0,120),dit:String(r.dit||'').slice(0,200),dsc:String(r.dsc||r.nom).trim().slice(0,80)}});
}
// Ce que garde une fiche : de quoi la relire sans la bibliothèque (une stratégie à toi peut avoir été retirée depuis).
function eqStSnap(st){
  st=st||EQ_STRATS[0];var R=eqStRoles(st);
  return {id:st.id,nom:String(st.nom||'').slice(0,60),court:String(st.court||st.nom||'').slice(0,24),notes:R.notes,indic:R.indic,conseil:R.conseil,off:R.off,ord:R.ord,entree:eqStEntree(st),arbre:!!st.arbre};
}
var EQ_ST_ORIG=null;
function eqStOrigine(){return EQ_ST_ORIG||(EQ_ST_ORIG=eqStSnap(EQ_STRATS[0]))}
// La stratégie d'une fiche : la sienne (une fiche d'aujourd'hui, v5 et après), sinon celle d'origine.
function eqStFiche(f){f=f===undefined?EQ.f:f;return f&&f.st&&Array.isArray(f.st.notes)&&typeof eqAvecForme==='function'&&eqAvecForme(f)?f.st:eqStOrigine()}
function eqStCanon(id,niv,f){if(niv==null)return null;var o=(eqStFiche(f).ord||{})[id];return o?o[niv]:niv}
function eqStNiv(id,c,f){if(c==null)return null;var o=(eqStFiche(f).ord||{})[id];return o?o.indexOf(c):c}
function eqStVu(id,f){return eqStFiche(f).off.indexOf(id)<0}
function eqStNom(f){return eqStFiche(f).nom}
/* La fiche d'aujourd'hui suit la stratégie choisie. Quand elle change : ce qui n'est plus regardé s'efface de la fiche (niveau,
   texte ; la branche et sa saisie par compte aussi), un niveau saisi à la main garde sa lecture (son niveau suit le nouvel
   ordre), les règles d'entrée d'avant partent (leur note avec). */
function eqStSuivre(f){
  if(!f)return;var s=eqStSnap(eqStActive());
  if(f.st&&JSON.stringify(f.st)===JSON.stringify(s))return;
  var avant=f.st&&Array.isArray(f.st.notes)?f.st:eqStOrigine();
  var ids=function(x){return (x.entree||[]).map(function(r){return r.id}).join()};
  if(avant.id!==s.id||JSON.stringify(avant.ord)!==JSON.stringify(s.ord)||avant.off.join()!==s.off.join()||ids(avant)!==ids(s)){
    var garde={};s.notes.concat(s.indic,s.conseil,s.entree.map(function(r){return r.id})).forEach(function(id){garde[id]=1});
    var vus=EQ_ST_PARAMS.concat(['branche']).concat(avant.entree.map(function(r){return r.id}));
    vus.forEach(function(id){if(garde[id])return;if(f.n)delete f.n[id];if(f.eq)delete f.eq[id]});
    if(!garde.branche)Object.keys(f.cpt||{}).forEach(function(nom){if(f.cpt[nom])delete f.cpt[nom].branche});
    // Un niveau tapé garde sa lecture : « Net » reste « Net », à son nouveau niveau.
    EQ_ST_PARAMS.forEach(function(id){var n=f.n&&f.n[id];if(!n||!n.man||n.niv==null||!garde[id])return;
      var oa=(avant.ord||{})[id]||[0,1,2],on=(s.ord||{})[id]||[0,1,2],c=oa[n.niv];n.niv=on.indexOf(c)});
  }
  f.st=s;
}
// Les globales des familles suivent la fiche affichée (les autres modules et l'équation les lisent au rendu).
var EQ_LOCK_TXT_ORIG={dynamique:EQ_LOCK_TXT.dynamique,matelas:EQ_LOCK_TXT.matelas};
var EQ_FAM_IDS_ORIG={};EQ_FAM.forEach(function(F){EQ_FAM_IDS_ORIG[F.id]=F.ids.slice()});
var EQ_ST_APPL='';
function eqStAppliquer(f){
  f=f===undefined?EQ.f:f;
  var s=eqStFiche(f),cle=JSON.stringify([s.id,s.notes,s.indic,s.off,s.conseil,s.entree]);
  if(cle===EQ_ST_APPL)return s;EQ_ST_APPL=cle;
  var vu=function(id){return s.off.indexOf(id)<0},R=s.entree.map(function(r){return r.id});
  EQ_FAM.forEach(function(F){
    if(F.id==='entree')F.ids=R.slice();
    else F.ids=(EQ_FAM_IDS_ORIG[F.id]||F.ids).filter(vu);
  });
  EQ_ORDRE.length=0;Object.keys(EQ_FAM_DE).forEach(function(k){delete EQ_FAM_DE[k]});
  EQ_FAM.forEach(function(F){(EQ_FAM_IDS_ORIG[F.id]||[]).forEach(function(id){EQ_FAM_DE[id]=F});F.ids.forEach(function(id){EQ_ORDRE.push(id);EQ_FAM_DE[id]=F})});
  var FE=EQ_FAM.find(function(F){return F.id==='entree'});if(FE)EQ_FAM_DE.entree=FE;
  EQ_LOCK.length=0;R.forEach(function(id){EQ_LOCK.push(id)});
  EQ_INDIC.length=0;s.indic.forEach(function(id){EQ_INDIC.push(id)});
  EQ_CONSEIL.length=0;s.conseil.forEach(function(id){EQ_CONSEIL.push(id)});
  s.entree.forEach(function(r){
    if(EQ_LOCK_TXT_ORIG[r.id]){EQ_LOCK_TXT[r.id]=EQ_LOCK_TXT_ORIG[r.id];return}
    EQ_LOCK_TXT[r.id]={regle:r.regle,exige:'Obligatoire à chaque entrée',dsc:r.dsc,dit:r.dit,mot:'Obligatoire'};
    if(!EQ_META[r.id])EQ_META[r.id]={i:'cadenas'};
  });
  return s;
}
// Le paramètre d'une règle d'entrée (son nom, ce qu'elle veut dire) ; d'une lecture réordonnée (ses trois mots dans l'ordre).
var EQ_ST_PAR={};
function eqStPar(id,f,p){
  var s=eqStFiche(f);
  var r=s.entree.find(function(x){return x.id===id});
  if(r&&!p)return {id:id,name:r.nom,hint:r.dit||r.regle,opts:['—','—','—']};
  if(!p)return null;
  var o=s.ord[id],note=s.notes.indexOf(id)>=0&&id==='carnet';
  if(!o&&!note)return null;
  var k=id+'|'+(o||[0,1,2]).join('')+'|'+(note?1:0);
  if(!EQ_ST_PAR[k]){var L=EQ_ST_LECT[id]||p.opts;EQ_ST_PAR[k]=Object.assign({},p,{opts:(o||[0,1,2]).map(function(c){return L[c]})},
    id==='carnet'?{hint:'La tendance des deux derniers jours, lue sans sens : marché équilibré, tendance nette ou à sens unique.'}:{})}
  return EQ_ST_PAR[k];
}
// Ce qu'une lecture vaut pour la stratégie : « pour toi », « à surveiller », « contre toi ».
function eqStPour(id,c,f){var n=eqStNiv(id,c,f);return n==null?'':EQ_ST_NIV[n]}
// L'amplitude conseillée d'une stratégie sur un marché : la base du marché × son facteur, au pas du marché.
function eqStAmpReco(P){
  var M=eqMarche(P&&P.marche),st=eqStDef(P&&P.strat)||EQ_STRATS[0],f=st.conseil&&Number(st.conseil.amp)>0?Number(st.conseil.amp):1;
  return eqArr(eqBorne(Math.round(M.amp*f/M.pas)*M.pas,M.min,M.max),M.tick);
}
function eqStConseil(P){var st=eqStDef(P&&P.strat)||EQ_STRATS[0];return st.conseil||EQ_STRATS[0].conseil}
// Une fenêtre de New York (« ny|10:00|11:00 ») : son nom.
function eqNyNom(id){var q=String(id).split('|');return EQ_NY_NOMS[id]||('New York '+q[1]+' → '+q[2])}

/* ══════════ Ta stratégie : la première question (la bibliothèque, les tiennes, la fiche de celle choisie) ══════════ */
function eqStIco(st){return eqIco((EQ_ST_STYLES[st&&st.style]||EQ_ST_STYLES.perso).i)}
function eqStStyleNom(st){return (EQ_ST_STYLES[st&&st.style]||EQ_ST_STYLES.perso).nom}
// Les heures conseillées en mots (« Ouverture US », « Fenêtre Silver Bullet »).
function eqStHeuresTxt(st,P){var c=st.conseil||{},M=eqMarche(P&&P.marche);return eqHeuresNom(c.heures||{sessions:['ouverture']},M,eqAuj())}
function eqCfgE_strategie(P){
  var c=EQ.cfg,persos=(c&&c.persos)||[],sel=eqStDef(P.strat)||EQ_STRATS[0];
  var carte=function(st){
    var pl=st.id==='minotor'?'<em class="eq-reco">D’origine</em>':st.perso?'<em class="eq-reco perso">À toi</em>':'';
    return eqCfgCarte({k:'strat',v:st.id,on:(P.strat||'minotor')===st.id,ico:eqStIco(st),cls:'stc',titre:eqE(st.nom),
      desc:'<span class="eq-stc-s">'+eqE(eqStStyleNom(st))+'</span>'+eqE(eqStHeuresTxt(st,P)),plus:pl})};
  var g='<div class="eq-cg g2 stg" role="radiogroup" aria-label="Ta stratégie">'+EQ_STRATS.map(carte).join('')
    +(persos.length?'<p class="eq-cfg-sous eq-stg-t" role="presentation">Tes stratégies</p>'+persos.map(carte).join(''):'')+'</div>'
    +'<button type="button" class="eq-st-cree" data-f="st-cree" onclick="eqStCreer()">'+eqIco('plus')+'<span><b>Créer ma stratégie</b><small>De zéro, ou en partant de l’une d’elles</small></span></button>';
  return '<div class="eq-stl"><div class="eq-stl-g">'+g+'</div><aside class="eq-std" aria-label="'+eqE('La stratégie choisie : '+sel.nom)+'">'+eqStDetailHTML(sel,P)+'</aside></div>';
}
// La fiche d'une stratégie : ce qu'elle fait, comment, ce que l'équation regarde pour elle, ses règles, ses réglages conseillés.
function eqStDetailHTML(st,P){
  var R=eqStRoles(st),M=eqMarche(P&&P.marche),cs=st.conseil||{},A=EQ_ANN[cs.annonces]||EQ_ANN.reduis;
  var lignes=EQ_ST_PARAMS.map(function(id){
    var r=eqStRole(st,id),o=eqStOrd(st,id),F=eqFam(id),L=EQ_ST_LECT[id];
    // Ce qui est pour toi, puis ce qui est contre toi, l'un sous l'autre.
    var ln=function(cl,t,m){return '<span class="eq-std-l"><span class="'+cl+'">'+eqE(t)+'</span> '+m+'</span>'};
    var v=r==='note'?(id==='amplitude'?ln('eq-std-pour',L[2],'pour toi')
      :ln('eq-std-pour',L[o[2]],'pour toi')+ln('eq-std-contre',L[o[0]],'contre toi'))
      :r==='indic'?'lue, sans compter':'ne compte pas';
    return '<li class="r-'+r+'"><span class="eq-std-pi" style="--eq-c:'+F.c+'" aria-hidden="true">'+eqIco((EQ_META[id]||{}).i||'cible')+'</span><b>'+eqE(EQ_ST_NOMS[id])+'</b>'
      +'<em class="eq-std-r">'+eqE(EQ_ST_ROLES[r])+'</em><span class="eq-std-v">'+v+'</span></li>'}).join('');
  var regles=eqStEntree(st);
  var reg=[['horloge','Heures',eqStHeuresTxt(st,P)],['cloche','Annonces',A.nom],['amplitude','Amplitude de base',eqPts(eqStAmpReco({marche:M.id,strat:st.id}),M)+' sur le '+M.id],
    ['branche','Arbre T1 → T4',st.arbre?'oui : la branche à attendre, compte par compte':'non']];
  return '<div class="eq-std-h"><span class="eq-std-i" aria-hidden="true">'+eqStIco(st)+'</span><div><b>'+eqE(st.nom)+'</b><small>'+eqE(eqStStyleNom(st)+(st.origine?' · '+st.origine:''))+'</small></div></div>'
    +(st.dit?'<p class="eq-std-dit">'+eqE(st.dit)+'</p>':'')
    +(st.etapes&&st.etapes.length?'<div class="eq-std-s"><h4>Comment elle marche</h4><ol class="eq-std-et">'+st.etapes.map(function(t){return '<li>'+eqE(t)+'</li>'}).join('')+'</ol></div>':'')
    +'<div class="eq-std-s"><h4>Ce que l’équation regarde</h4><ul class="eq-std-p">'+lignes+'</ul>'
      +'<p class="eq-std-n">Toujours notés : ton jour, tes heures, ta taille. Ta forme passe avant le feu.</p></div>'
    +'<div class="eq-std-s"><h4>À chaque entrée</h4>'+(regles.length?'<ul class="eq-std-rg">'+regles.map(function(r){return '<li><span aria-hidden="true">'+eqIco('cadenas')+'</span><div><b>'+eqE(r.nom)+'</b>'+(r.dit?'<small>'+eqE(r.dit)+'</small>':'')+'</div></li>'}).join('')+'</ul>':'<p class="eq-std-n">Aucune règle d’entrée.</p>')+'</div>'
    +'<div class="eq-std-s"><h4>Ses réglages conseillés</h4><ul class="eq-std-c">'+reg.map(function(x){return '<li><span aria-hidden="true">'+eqIco(x[0])+'</span><em>'+eqE(x[1])+'</em><b>'+eqE(x[2])+'</b></li>'}).join('')+'</ul>'
      +'<p class="eq-std-n">Choisir la stratégie les pose ; tu les ajustes aux questions suivantes.</p></div>'
    +(st.aime||st.evite?'<div class="eq-std-s eq-std-2">'+(st.aime?'<div><h4>Quand elle marche</h4><p>'+eqE(st.aime)+'</p></div>':'')+(st.evite?'<div><h4>À éviter</h4><p>'+eqE(st.evite)+'</p></div>':'')+'</div>':'')
    +(st.perso?'<div class="eq-std-act"><button type="button" class="eq-pil" data-f="st-mod" onclick="eqStModifier(\''+st.id+'\')">'+eqIco('crayon')+'<span>Modifier ma stratégie</span></button>'
      +'<button type="button" class="eq-pil eq-std-sup" data-f="st-sup" onclick="eqStSupprimer(\''+st.id+'\')">'+eqIco('corbeille')+'<span>Supprimer</span></button></div>':'');
}
/* Choisir une stratégie : ses réglages conseillés se posent (heures, annonces, amplitude de base) — seulement quand elle
   change ; les questions suivantes les montrent, marqués « Conseillé ». */
function eqStChoisir(id){
  var c=EQ.cfg;if(!c)return;var P=c.P,st=eqStDef(id);if(!st)return;
  if((P.strat||'minotor')!==id){
    P.strat=id;var cs=st.conseil||EQ_STRATS[0].conseil;
    P.heures=eqHeuresNet(JSON.parse(JSON.stringify(cs.heures||{sessions:['ouverture'],perso:[]})));
    P.annonces=EQ_ANN[cs.annonces]?cs.annonces:'reduis';
    P.ampMin=eqStAmpReco(P);
    if(st.arbre&&!P.arbre)P.arbre=Object.assign({},EQ_ARBRE_DEF);
    eqCfgSync(P);
  }
  eqCfgMaj();
}
// Le résumé de la stratégie dans le récapitulatif : ses lectures notées (et ce qui est pour toi), ses indications, ses règles.
function eqStRecapLigne(P){
  var st=eqStDef(P.strat)||EQ_STRATS[0],R=eqStRoles(st),reg=eqStEntree(st);
  var n=R.notes.filter(function(id){return EQ_ST_PARAMS.indexOf(id)>=0}).map(function(id){var o=eqStOrd(st,id);return id==='amplitude'?'amplitude':EQ_ST_NOMS[id].toLowerCase()+' ('+EQ_ST_LECT[id][o[2]].toLowerCase()+' pour toi)'});
  return [st.nom,'Notés : '+n.join(', ')+'.'+(R.indic.length?' Indications : '+R.indic.map(function(id){return EQ_ST_NOMS[id].toLowerCase()}).join(', ')+'.':'')
    +(reg.length?' À chaque entrée : '+reg.map(function(r){return eqMin1(r.nom)}).join(', ')+'.':'')];
}

/* ══════════ Créer ma stratégie (ou la modifier) : trois écrans dans « Ta stratégie » ══════════
   EQ.cfg.cree = {etape (0 : son nom et d'où elle part ; 1 : ce qu'elle attend du marché ; 2 : à chaque entrée), S (le
   brouillon), neuf (une nouvelle), depuis (la stratégie d'où elle part), retour ('lib' : la bibliothèque ; 'rec' : le
   récapitulatif), sig (pour savoir s'il y a des changements)}. Rien n'est écrit avant « Enregistrer ma stratégie ». */
var EQ_ST_CR=[{id:'idee',nom:'Ton idée',q:'Ta stratégie, à toi'},{id:'marche',nom:'Le marché',q:'Ce qu’elle attend du marché'},{id:'entree',nom:'À chaque entrée',q:'Tes règles d’entrée'}];
function eqStId(){return 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function eqStRid(){return 'e-'+Math.random().toString(36).slice(2,9)}
function eqStCopie(x){return JSON.parse(JSON.stringify(x||{}))}
// Partir d'une stratégie : sa logique (ses lectures, ses règles, l'arbre) et ses réglages conseillés ; de zéro, tout est noté
// dans l'ordre d'origine, la tendance en indication, sans règle.
function eqStDepuis(S,id){
  var T=id&&id!=='zero'?eqStDef(id):null;
  S.depuis=id||'zero';S.style=T?T.style:'perso';
  S.p=T?eqStCopie(T.p||{}):{carnet:{r:'indic'}};
  EQ_ST_PARAMS.forEach(function(x){if(!S.p[x])S.p[x]={r:eqStRole(T,x)};if(!S.p[x].o)S.p[x].o=eqStOrd(T,x)});
  S.entree=T?eqStEntree(T).map(function(r){return {id:eqStRid(),nom:r.nom,dit:r.dit||''}}):[];
  S.arbre=!!(T&&T.arbre);
  S.conseil=eqStCopie((T||EQ_STRATS[0]).conseil);
}
function eqStCreer(){
  var c=EQ.cfg;if(!c)return;
  var S={id:eqStId(),nom:'',dit:'',perso:true};eqStDepuis(S,'zero');
  c.cree={etape:0,S:S,neuf:true,retour:c.etape>=EQ_CFG_RECAP?'rec':'lib',sig:''};c.cree.sig=JSON.stringify(c.cree.S);
  c.anim=true;eqCfgMaj();eqCfgFocus();
}
function eqStModifier(id){
  var c=EQ.cfg;if(!c)return;var st=(c.persos||[]).find(function(s){return s.id===id});if(!st)return;
  var S=eqStCopie(st);EQ_ST_PARAMS.forEach(function(x){if(!S.p)S.p={};if(!S.p[x])S.p[x]={r:eqStRole(st,x)};if(!eqStPermOk(S.p[x].o))S.p[x].o=eqStOrd(st,x)});
  S.entree=eqStEntree(st).map(function(r){return {id:r.id,nom:r.nom,dit:r.dit||''}});
  c.cree={etape:0,S:S,neuf:false,retour:c.etape>=EQ_CFG_RECAP?'rec':'lib',sig:''};c.cree.sig=JSON.stringify(c.cree.S);
  c.anim=true;eqCfgMaj();eqCfgFocus();
}
async function eqStSupprimer(id){
  var c=EQ.cfg;if(!c||EQ._stEnCours)return;var st=(c.persos||[]).find(function(s){return s.id===id});if(!st)return;
  var ok=true;
  if(typeof jdConfirmer==='function'){EQ._stEnCours=1;try{ok=await jdConfirmer({titre:'Supprimer « '+st.nom+' » ?',texte:'Tes équations passées gardent son nom et ses réglages. Rien n’est retiré avant « Enregistrer ma stratégie ».',ok:'Supprimer',annuler:'Garder',danger:true})}finally{EQ._stEnCours=0}}
  if(!ok||!EQ.cfg)return;
  c.persos=c.persos.filter(function(s){return s.id!==id});
  if((c.P.strat||'minotor')===id)eqStChoisir('minotor');else eqCfgMaj();
  setTimeout(function(){var b=document.querySelector('#eq-cfg .eq-cc.on')||document.querySelector('#eq-cfg [data-f="st-cree"]');if(b)try{b.focus({preventScroll:true})}catch(_){}},40);
  eqToast('« '+st.nom+' » sera supprimée à l’enregistrement');
}
function eqStCrMaj(){eqCfgMaj()}
function eqStCrAller(e){var x=EQ.cfg&&EQ.cfg.cree;if(!x)return;x.etape=Math.max(0,Math.min(EQ_ST_CR.length-1,e));EQ.cfg.anim=true;var z=document.getElementById('eq-cfg');if(z)z.scrollTop=0;eqCfgMaj();eqCfgFocus()}
function eqStCrNom(v){var x=EQ.cfg&&EQ.cfg.cree;if(!x)return;x.S.nom=String(v||'').slice(0,40);x.msg='';var b=document.querySelector('#eq-cfg .eq-stb-msg');if(b)b.remove()}
function eqStCrDit(v){var x=EQ.cfg&&EQ.cfg.cree;if(x)x.S.dit=String(v||'').slice(0,200)}
function eqStCrDepuis(id){var x=EQ.cfg&&EQ.cfg.cree;if(!x||!x.neuf)return;eqStDepuis(x.S,id);eqCfgMaj()}
function eqStCrRole(id,r){var x=EQ.cfg&&EQ.cfg.cree;if(!x||!EQ_ST_ROLES[r])return;if(id==='amplitude'&&r==='off')return;(x.S.p[id]||(x.S.p[id]={o:[0,1,2]})).r=r;eqCfgMaj()}
// Monter ou descendre une lecture (d = -1 : vers « pour toi »). L'ordre se lit de la meilleure à la pire.
function eqStCrOrdre(id,c,d){
  var x=EQ.cfg&&EQ.cfg.cree;if(!x)return;var p=x.S.p[id]||(x.S.p[id]={r:'note',o:[0,1,2]}),o=eqStPermOk(p.o)?p.o.slice():[0,1,2];
  var B=o.slice().reverse(),i=B.indexOf(+c),j=i+d;if(i<0||j<0||j>2)return;var t=B[i];B[i]=B[j];B[j]=t;p.o=B.reverse();
  eqCfgMaj();
  // Le focus suit la lecture déplacée : le même bouton, sinon l'autre (arrivée en haut ou en bas, il est éteint).
  setTimeout(function(){var q=function(s){return document.querySelector('#eq-cfg [data-f="cr-o-'+id+'-'+c+'-'+s+'"]')},b=q(d<0?'m':'d');
    if(!b||b.disabled)b=q(d<0?'d':'m');if(b)try{b.focus({preventScroll:true})}catch(_){}},20);
}
function eqStCrRegle(i,k,v){var x=EQ.cfg&&EQ.cfg.cree;if(!x)return;var r=x.S.entree[i];if(!r)return;r[k==='dit'?'dit':'nom']=String(v||'').slice(0,k==='dit'?200:60)}
function eqStCrAjout(nom,dit){
  var x=EQ.cfg&&EQ.cfg.cree;if(!x)return;var L=x.S.entree;
  if(L.length>=6){eqToast('Six règles au plus : garde l’essentiel');return}
  if(nom&&L.some(function(r){return eqNorm(r.nom)===eqNorm(nom)}))return;
  L.push({id:eqStRid(),nom:nom||'',dit:dit||''});eqCfgMaj();
  setTimeout(function(){var b=document.querySelector('#eq-cfg [data-f="cr-r-'+(L.length-1)+'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}},30);
}
function eqStCrSugg(i){var s=EQ_ST_SUGG[i];if(s)eqStCrAjout(s[0],s[1])}
function eqStCrRetirer(i){
  var x=EQ.cfg&&EQ.cfg.cree;if(!x)return;x.S.entree.splice(i,1);eqCfgMaj();
  setTimeout(function(){var b=document.querySelector('#eq-cfg [data-f="cr-x-'+Math.max(0,i-1)+'"]')||document.querySelector('#eq-cfg [data-f="cr-plus"]');if(b)try{b.focus({preventScroll:true})}catch(_){}},30);
}
function eqStCrArbre(){var x=EQ.cfg&&EQ.cfg.cree;if(!x)return;x.S.arbre=!x.S.arbre;eqCfgMaj()}
// Entrée dans un champ : le champ suivant de l'écran ; au dernier, l'écran suivant.
function eqStCrEntree(t){
  var z=document.getElementById('eq-cfg');if(!z)return;var I=[].slice.call(z.querySelectorAll('.eq-stb input,.eq-stb textarea')),i=I.indexOf(t);
  if(t&&t.blur)try{t.blur()}catch(_){}
  if(i>=0&&i<I.length-1){try{I[i+1].focus()}catch(_){}return}
  eqStCrSuivant();
}
function eqStCrSuivant(){
  var x=EQ.cfg&&EQ.cfg.cree;if(!x)return;
  if(x.etape===0&&!String(x.S.nom||'').trim()){x.msg='Donne un nom à ta stratégie.';eqCfgMaj();var i=document.querySelector('#eq-cfg [data-f="cr-nom"]');if(i)try{i.focus()}catch(_){}return}
  if(x.etape<EQ_ST_CR.length-1){eqStCrAller(x.etape+1);return}
  eqStCrFinir();
}
async function eqStCrRetour(){
  var c=EQ.cfg,x=c&&c.cree;if(!x)return;
  if(x.etape>0){eqStCrAller(x.etape-1);return}
  if(JSON.stringify(x.S)!==x.sig&&String(x.S.nom||'').trim()&&typeof jdConfirmer==='function'){
    if(EQ._stEnCours)return;EQ._stEnCours=1;var ok=false;
    try{ok=await jdConfirmer({titre:x.neuf?'Abandonner cette stratégie ?':'Abandonner les changements ?',texte:x.neuf?'Elle ne sera pas créée.':'Ta stratégie reste celle d’avant.',ok:'Abandonner',annuler:'Continuer',danger:true})}finally{EQ._stEnCours=0}
    if(!ok)return;
  }
  c.cree=null;c.anim=true;eqCfgMaj();eqCfgFocus();
}
// La fin : la stratégie rejoint les tiennes (le brouillon de « Ta stratégie ») et devient celle choisie.
function eqStCrFinir(){
  var c=EQ.cfg,x=c&&c.cree;if(!x)return;var S=x.S;
  S.nom=String(S.nom||'').trim().slice(0,40);if(!S.nom){x.etape=0;x.msg='Donne un nom à ta stratégie.';eqCfgMaj();return}
  S.dit=String(S.dit||'').trim().slice(0,200);S.perso=true;S.court=S.nom.slice(0,24);S.maj=new Date().toISOString();
  S.entree=(S.entree||[]).filter(function(r){return String(r.nom||'').trim()}).slice(0,6).map(function(r){var n=String(r.nom).trim();
    return {id:/^e-[\w-]{3,20}$/.test(r.id||'')?r.id:eqStRid(),nom:n.slice(0,60),regle:'Sans elle, pas d’entrée.',dit:String(r.dit||'').trim().slice(0,200),dsc:n.slice(0,80)}});
  EQ_ST_PARAMS.forEach(function(id){var p=S.p[id]||(S.p[id]={});if(!EQ_ST_ROLES[p.r])p.r=eqStRole(null,id);if(!eqStPermOk(p.o))p.o=[0,1,2]});
  if(!c.persos)c.persos=[];
  var i=c.persos.findIndex(function(s){return s.id===S.id});
  if(i>=0)c.persos[i]=S;else{if(c.persos.length>=12){eqToast('Douze stratégies à toi au plus : supprimes-en une d’abord');return}c.persos.push(S)}
  var avant=c.P.strat||'minotor';
  if(avant!==S.id)eqStChoisir(S.id);else eqCfgSync(c.P);
  if(!x.neuf&&avant===S.id&&S.arbre&&!c.P.arbre)c.P.arbre=Object.assign({},EQ_ARBRE_DEF);
  c.cree=null;
  var j=EQ_CFG.findIndex(function(E){return E.id==='marche'});
  // Ouverte depuis le récapitulatif, ou depuis « Modifier » de sa ligne : retour au récapitulatif (la modification est faite).
  if(x.retour==='rec'||c.mod!=null||!c.suite){c.mod=null;c.avant=c.avantPersos=null;eqCfgAller(EQ_CFG_RECAP)}
  else eqCfgAller(j>=0?j:1);
  eqToast('« '+S.nom+' » est prête · enregistre ta stratégie pour la garder');
}
// Les écrans.
function eqStCrIdee(x){
  var S=x.S,dep=x.neuf?'<p class="eq-cfg-sous" id="eq-cr-dep">Elle part de…</p><div class="eq-cr-dep" role="radiogroup" aria-labelledby="eq-cr-dep">'
    +[{id:'zero',nom:'De zéro',style:'perso'}].concat(EQ_STRATS).map(function(t){var on=S.depuis===t.id;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="eq-cr-d'+(on?' on':'')+'" data-f="cr-d-'+t.id+'" onclick="eqStCrDepuis(\''+t.id+'\')">'
        +'<span aria-hidden="true">'+eqStIco(t)+'</span>'+eqE(t.id==='zero'?'De zéro':t.court||t.nom)+'</button>'}).join('')+'</div>'
    +'<p class="eq-cfg-n">'+eqIco('info')+eqE(S.depuis==='zero'?'De zéro : tout est noté dans l’ordre d’origine, la tendance en indication, sans règle d’entrée.':'Tu pars de « '+((eqStDef(S.depuis)||{}).nom||'')+' » : ses lectures, ses règles et ses réglages conseillés. Tu les changes aux écrans suivants.')+'</p>':'';
  return '<div class="eq-stb">'
    +'<label class="eq-stb-f"><span>Son nom</span><input type="text" data-f="cr-nom" maxlength="40" value="'+eqE(S.nom)+'" placeholder="Ex. : Ma cassure de 15:30" oninput="eqStCrNom(this.value)" autocomplete="off"/></label>'
    +(x.msg?'<p class="eq-stb-msg" role="alert">'+eqIco('alerte')+eqE(x.msg)+'</p>':'')
    +'<label class="eq-stb-f"><span>En une phrase, ce que tu fais <small>facultatif</small></span><textarea data-f="cr-dit" maxlength="200" rows="2" placeholder="Ex. : J’attends la cassure du range de 15 minutes, puis je suis le mouvement." oninput="eqStCrDit(this.value)">'+eqE(S.dit)+'</textarea></label>'
    +dep+'</div>';
}
function eqStCrMarche(x){
  var S=x.S;
  return '<div class="eq-stb"><ul class="eq-cr-ps">'+EQ_ST_PARAMS.map(function(id){
    var p=S.p[id]||{r:'note',o:[0,1,2]},r=EQ_ST_ROLES[p.r]?p.r:'note',o=eqStPermOk(p.o)?p.o:[0,1,2],F=eqFam(id),L=EQ_ST_LECT[id],D=EQ_ST_LECT_DIT[id];
    var roles=(id==='amplitude'?['note','indic']:['note','indic','off']).map(function(k){var on=r===k;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-f="cr-r-'+id+'-'+k+'" onclick="eqStCrRole(\''+id+'\',\''+k+'\')">'+eqE(EQ_ST_ROLES[k])+'</button>'}).join('');
    var ordre='';
    if(r==='note'&&id!=='amplitude'){var B=o.slice().reverse();
      ordre='<ol class="eq-cr-o" aria-label="'+eqE('Ses trois lectures, de la meilleure à la pire')+'">'+B.map(function(c,j){var lv=2-j;
        return '<li class="n'+lv+'"><i class="eq-cr-nv" aria-hidden="true"></i><span class="eq-cr-lv">'+eqE(eqMaj1(EQ_ST_NIV[lv]))+'</span><b>'+eqE(L[c])+'</b><small>'+eqE(D[c])+'</small>'
          +'<span class="eq-cr-ob"><button type="button" class="eq-rond" data-f="cr-o-'+id+'-'+c+'-m" onclick="eqStCrOrdre(\''+id+'\','+c+',-1)" aria-label="'+eqE('Monter « '+L[c]+' »')+'"'+(j===0?' disabled':'')+'>'+eqIco('monter')+'</button>'
          +'<button type="button" class="eq-rond" data-f="cr-o-'+id+'-'+c+'-d" onclick="eqStCrOrdre(\''+id+'\','+c+',1)" aria-label="'+eqE('Descendre « '+L[c]+' »')+'"'+(j===2?' disabled':'')+'>'+eqIco('descendre')+'</button></span></li>'}).join('')+'</ol>'}
    else if(r==='note')ordre='<p class="eq-cr-a">'+eqE('Plus il y a de grands mouvements, mieux c’est : franche pour toi, insuffisante contre toi.')+'</p>';
    return '<li class="eq-cr-p r-'+r+'"><div class="eq-cr-ph"><span class="eq-std-pi" style="--eq-c:'+F.c+'" aria-hidden="true">'+eqIco((EQ_META[id]||{}).i||'cible')+'</span>'
      +'<div><b>'+eqE(EQ_ST_NOMS[id])+'</b><small>'+eqE(r==='indic'?'Lue et montrée, sans compter dans la note.':r==='off'?'L’équation ne la regarde pas.':'Elle compte dans la note : range ses lectures.')+'</small></div>'
      +'<div class="eq-cr-seg" role="radiogroup" aria-label="'+eqE(EQ_ST_NOMS[id]+' : notée, indication ou ignorée')+'">'+roles+'</div></div>'+ordre+'</li>'}).join('')+'</ul>'
    +'<p class="eq-cfg-n">'+eqIco('info')+'Toujours notés : ton jour, tes heures, ta taille (le clip size). Ta forme passe avant le feu.</p></div>';
}
function eqStCrEntreeHTML(x){
  var S=x.S,L=S.entree||[];
  return '<div class="eq-stb">'
    +(L.length?'<ul class="eq-cr-rs">'+L.map(function(r,i){
      return '<li><span class="eq-cr-ri" aria-hidden="true">'+eqIco('cadenas')+'</span><div class="eq-cr-rf">'
        +'<input type="text" data-f="cr-r-'+i+'" maxlength="60" value="'+eqE(r.nom)+'" placeholder="La règle (ex. : Stop posé avant d’entrer)" oninput="eqStCrRegle('+i+',\'nom\',this.value)" aria-label="'+eqE('Règle '+(i+1))+'" autocomplete="off"/>'
        +'<input type="text" class="d" data-f="cr-rd-'+i+'" maxlength="200" value="'+eqE(r.dit||'')+'" placeholder="Ce qu’elle veut dire (facultatif)" oninput="eqStCrRegle('+i+',\'dit\',this.value)" aria-label="'+eqE('Ce que veut dire la règle '+(i+1))+'" autocomplete="off"/></div>'
        +'<button type="button" class="eq-rond" data-f="cr-x-'+i+'" onclick="eqStCrRetirer('+i+')" aria-label="'+eqE('Retirer la règle '+(r.nom||(i+1)))+'">'+eqIco('x')+'</button></li>'}).join('')+'</ul>'
      :'<p class="eq-cr-vide">'+eqIco('cadenas')+'Pas encore de règle : ajoute celles sans lesquelles tu n’entres pas.</p>')
    +'<button type="button" class="eq-pil eq-cr-plus" data-f="cr-plus" onclick="eqStCrAjout()"'+(L.length>=6?' disabled':'')+'>'+eqIco('plus')+'Ajouter une règle</button>'
    +'<p class="eq-cfg-sous">Des idées</p><div class="eq-cr-sg">'+EQ_ST_SUGG.map(function(s,i){var deja=L.some(function(r){return eqNorm(r.nom)===eqNorm(s[0])});
      return '<button type="button" class="eq-pil" data-f="cr-s-'+i+'" onclick="eqStCrSugg('+i+')" data-tip="'+eqE(s[1])+'"'+(deja||L.length>=6?' disabled':'')+'>'+eqIco(deja?'ok':'plus')+eqE(s[0])+'</button>'}).join('')+'</div>'
    +'<p class="eq-cfg-sous">Et l’arbre ?</p>'
    +'<div class="eq-cg" role="group">'+eqCfgCarte({k:'cr-arbre',v:'1',on:!!S.arbre,multi:true,ico:eqIco('branche'),titre:'J’entre par séquences (l’arbre T1 → T4)',
        desc:'Chaque matin, l’équation te conseille la branche à attendre, compte par compte : après la 1re, 2e, 3e ou 4e séquence.'}).replace('onclick="eqCfgChoisir(this.dataset.k,this.dataset.v)"','onclick="eqStCrArbre()"')+'</div></div>';
}
var EQ_ST_CR_DIT={
  idee:'Donne-lui un nom et pars d’une stratégie proche : tu ajustes ensuite ce qu’elle attend du marché et tes règles d’entrée.',
  marche:'Pour chaque lecture de l’équation : notée, une simple indication, ou ignorée. Notée, range ses trois lectures, de la meilleure à la pire pour ta stratégie.',
  entree:'Tes règles non négociables : sans elles, pas d’entrée. Elles ne comptent pas de points ; chacune peut rejoindre ta Discipline.'
};
function eqStCreerHTML(){
  var c=EQ.cfg,x=c.cree,e=x.etape,E=EQ_ST_CR[e],anim=c.anim&&!eqCalme(),fin=e===EQ_ST_CR.length-1;
  c.anim=false;
  var prog='<ol class="eq-cfg-prog" aria-label="Les écrans de ta stratégie">'+EQ_ST_CR.map(function(y,i){
      return '<li class="'+(i<e?'fait':i===e?'cours':'')+'"><span>'+(i<e?eqIco('ok'):'')+eqE(y.nom)+'</span><i></i></li>'}).join('')+'</ol>';
  var corps=e===0?eqStCrIdee(x):e===1?eqStCrMarche(x):eqStCrEntreeHTML(x);
  var titre=x.neuf?E.q:(e===0?'Modifier ta stratégie':E.q);
  return '<div class="eq-cfg eq-cfg-cr'+(anim?' entre':'')+'" id="eq-cfg" role="dialog" aria-modal="true" aria-labelledby="eq-cfg-h">'
    +'<header class="eq-cfg-top"><div class="eq-marque"><span class="eq-logo">'+eqIco('crayon')+'</span><div><b>'+eqE(x.neuf?'Créer ma stratégie':'Ma stratégie')+'</b><small>'+eqE(String(x.S.nom||'').trim()||'Trois écrans')+'</small></div></div>'
      +prog
      +'<div class="eq-cfg-act"><button type="button" class="eq-rond eq-cfg-x" data-f="cr-ferme" onclick="EQ.cfg.cree.etape=0;eqStCrRetour()" aria-label="Revenir aux stratégies">'+eqIco('x')+'</button></div></header>'
    +'<div class="eq-cfg-main"><section class="eq-cfg-sc st cr">'
      +'<p class="eq-cfg-sur"><span class="eq-cfg-si">'+eqIco(e===0?'crayon':e===1?'bougies':'cadenas')+'</span>'+eqE('Écran '+(e+1)+' sur '+EQ_ST_CR.length+' · '+E.nom)+'</p>'
      +'<h2 id="eq-cfg-h" tabindex="-1" data-f="cfg-h">'+eqE(titre)+'</h2><p class="eq-cfg-dit">'+eqE(EQ_ST_CR_DIT[E.id])+'</p>'
      +'<div class="eq-cfg-corps">'+corps+'</div></section></div>'
    +'<footer class="eq-cfg-pied"><div><button type="button" class="eq-pil" data-f="cfg-retour" onclick="eqStCrRetour()">'+eqIco('retourG')+(e>0?'Retour':'Les stratégies')+'</button></div>'
      +'<span class="eq-cfg-k"><span><kbd>Entrée</kbd>'+(fin?'garder':'continuer')+'</span><span><kbd>Échap</kbd>revenir</span></span>'
      +'<div class="eq-cfg-pd"><button type="button" class="eq-pil or eq-cfg-go" data-f="cfg-go" onclick="eqStCrSuivant()">'+(fin?eqIco('ok')+'<span>Utiliser cette stratégie</span>':'<span>Continuer</span>'+eqIco('fleche'))+'</button></div></footer>'
  +'</div>';
}

/* ══════════ Dans l'équation : la stratégie du jour, ses règles d'entrée, le pas à pas de sa méthode ══════════ */
// La pastille du haut : la stratégie de la fiche (un clic ouvre Ta stratégie, aujourd'hui seulement).
function eqStPastilleHTML(){
  var s=eqStFiche(),auj=EQ.k>=eqAuj();
  return '<button type="button" class="eq-stp" data-f="h-strat" onclick="eqStratOuvrir()" data-tip="'+eqE((auj?'Ta stratégie : ':'La stratégie de ce jour-là : ')+s.nom+(auj?'. Un clic pour la changer.':''))+'"'+(auj?'':' disabled')+'>'
    +eqIco('livre')+'<span>'+eqE(s.court||s.nom)+'</span><span class="eq-sr"> — '+eqE(s.nom)+'</span></button>';
}
// Où se lisent les règles d'entrée : l'arbre (la stratégie d'origine), sinon les étapes de la méthode.
function eqStEntreeVueHTML(){
  var s=eqStFiche();
  if(s.arbre&&s.entree.some(function(r){return r.id==='dynamique'}))return '<p class="eq-lu-t">Où elles se lisent : à chaque séquence</p>'+eqArbreHTML((eqProfilEff()||{}).arbre||{},{});
  var st=eqStDefSauvee(s.id),E=st&&st.etapes&&st.etapes.length?st.etapes:null;
  if(E)return '<p class="eq-lu-t">'+eqE(s.nom)+', pas à pas</p><ol class="eq-st-et">'+E.map(function(t){return '<li>'+eqE(t)+'</li>'}).join('')+'</ol>';
  return '<p class="eq-lu-t">'+eqE(s.nom)+'</p><ul class="eq-st-et l">'+s.entree.map(function(r){return '<li><b>'+eqE(r.nom)+'</b>'+(r.dit?' — '+eqE(r.dit):'')+'</li>'}).join('')+'</ul>';
}
